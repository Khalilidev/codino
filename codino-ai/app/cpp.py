"""Optional trusted grading with an external Judge0 CE-compatible service."""
import base64
import json
import math
import re
import time
from typing import Literal
from urllib.parse import urlsplit
import httpx
from fastapi import HTTPException
from .engine import BaseModel
from pydantic import Field
from .db import db, setting, event
from .vault import lock,unlock
from .provider import validate_url

class Config(BaseModel):
    base:str=Field(default='',max_length=450)
    token:str=Field(default='',max_length=512)
    language:int=Field(default=54,ge=1,le=100000)
    auth:Literal['none','token','rapid']='none'
    clear:bool=False

class Submission(BaseModel):
    lang:Literal["cpp","py"]="cpp"
    revision:int=Field(ge=1)
    code:str=Field(min_length=1,max_length=24000)
    stdin:str=Field(default='',max_length=8000)

def config(q):
    rows=q("SELECT val FROM meta WHERE keyname='judge0'")
    c=Config.model_validate_json(rows[0]['val']) if rows else Config()
    c.token=unlock(c.token)
    return c

def public(c):
    return dict(base=c.base,auth=c.auth,language=c.language,has_token=bool(c.token))

def update(c):
    c.base=c.base.strip().rstrip('/')
    if not c.clear:
        validate_url(c.base)
        if not re.fullmatch(r'https://[a-zA-Z0-9.-]+(?::[0-9]+)?(?:/[a-zA-Z0-9._~-]+)*',c.base):
            raise HTTPException(422,'نشانی پایهٔ HTTPS بدون پارامتر وارد کنید.')
    with db(True) as q:
        old=config(q)
        if c.clear:
            c=Config()
        elif c.auth=='none':
            c.token=''
        else:
            if not c.token and old.base==c.base and old.auth==c.auth:
                c.token=old.token
            if not re.fullmatch(r'[!-~]+',c.token):
                raise HTTPException(422,'کلید سرویس را وارد کنید. برای تغییر آدرس باید کلید را دوباره بنویسید.')
        q("INSERT INTO meta VALUES('judge0',?) ON CONFLICT(keyname) DO UPDATE SET val=excluded.val",c.model_copy(update={'token':lock(c.token) if c.token else ''}).model_dump_json())
    return public(c)

def number(x):
    return str(int(x)) if isinstance(x,float) and x.is_integer() else str(x)

def matches(actual,expected):
    a=actual.split()
    b=[t for x in expected for t in (x.split() if isinstance(x,str) else [x])]
    if len(a)!=len(b):
        return False
    for word,target in zip(a,b):
        if isinstance(target,str):
            if word!=target:
                return False
        else:
            try:
                if not math.isclose(float(word),target,abs_tol=1e-6,rel_tol=1e-9):
                    return False
            except ValueError:
                return False
    return True

def encoded(t):
    return base64.b64encode(t.encode()).decode()

def decoded(t):
    return base64.b64decode(t or '').decode('utf8','replace')[:16000]

def request(client,method,path,**kw):
    with client.stream(method,path,**kw) as r:
        if r.status_code not in (200,201,202):
            reason={401:'کلید اشتباه است.',403:'مجوز کافی نیست.',404:'مسیر سرویس را بررسی کنید.',
                    422:'شناسه زبان یا محدودیت‌های سرویس را بررسی کنید.',429:'سقف مصرف سرویس پر شده است.'}
            raise HTTPException(502,f"Judge0 · {r.status_code} "+reason.get(r.status_code,'خطای سرویس کامپایل'))
        body=bytearray()
        for part in r.iter_bytes():
            body.extend(part)
            if len(body)>256000:
                raise HTTPException(502,'پاسخ سرویس بیش از حد بزرگ است.')
        return json.loads(body)

def execute(c,code,inputs,grading):
    headers={}
    if c.auth=='token':
        headers['X-Auth-Token']=c.token
    if c.auth=='rapid':
        headers.update({'X-RapidAPI-Key':c.token,'X-RapidAPI-Host':urlsplit(c.base).hostname})
    try:
        validate_url(c.base,resolve=True)
        with httpx.Client(base_url=c.base+'/',headers=headers,timeout=10,trust_env=False) as client:
            deadline=time.monotonic()+135
            for index,(stdin,expected) in enumerate(inputs):
                if time.monotonic()>deadline:
                    raise httpx.TimeoutException('timeout')
                r=request(client,'POST','submissions?base64_encoded=true&wait=false',json={
                    'source_code':encoded(code),'stdin':encoded(stdin),'language_id':c.language,
                    'cpu_time_limit':2,'wall_time_limit':5,'enable_network':False,'max_file_size':64})
                token=r['token']
                if not re.fullmatch('[a-zA-Z0-9_-]{1,128}',token):
                    raise ValueError
                for _ in range(50):
                    time.sleep(.45)
                    if time.monotonic()>deadline:
                        raise httpx.TimeoutException('timeout')
                    r=request(client,'GET','submissions/'+token+'?base64_encoded=true&fields=status,stdout,stderr,compile_output')
                    status=r['status']['id']
                    if status not in (1,2):break
                else:
                    raise httpx.TimeoutException('timeout')
                if status==6:
                    return dict(ok=False,index=index,status='CE',error='خطای کامپایل',diagnostic=decoded(r.get('compile_output')))
                if status!=3:
                    return dict(ok=False,index=index,status=classify(status,decoded(r.get('stderr'))),error='مهلت اجرا تمام شد.' if status==5 else 'اجرا ناموفق بود. کد و تنظیمات سرویس را بررسی کنید.',
                                diagnostic='' if grading else decoded(r.get('stderr')))
                out=decoded(r.get('stdout'))
                if not grading:
                    return dict(ok=True,status='AC',stdout=out,diagnostic=decoded(r.get('stderr')))
                if len(out)>=16000 or not (out.strip().replace('\r','')==expected.strip().replace('\r','') if isinstance(expected,str) else matches(out,expected)):
                    return dict(ok=False,index=index,status='WA',error='پاسخ در همهٔ آزمون‌ها درست نبود. حالت‌های مرزی و قالب چاپ را بررسی کنید.')
            return dict(ok=True,status='AC',passed=True)
    except httpx.TimeoutException:
        raise HTTPException(504,'مهلت دریافت نتیجه از کامپایلر تمام شد.')
    except (httpx.HTTPError,OSError,ValueError,KeyError,TypeError,AttributeError):
        raise HTTPException(502,'ارتباط یا پاسخ کامپایلر معتبر نیست. نشانی و سازگاری با Judge0 را بررسی کنید.')

def perform(job,owner,item,mode,c,payload,claim=None):
    try:
        grading=mode=='submit'
        inputs=[(' '.join(map(number,t['inputs']))+'\n',t['outputs']) for t in json.loads(item['cases'])] if grading else [(payload.stdin,None)]
        if payload.lang=='py':c.language=int(setting('CODINO_PYTHON_ID','71'))
        result=execute(c,payload.code,inputs,grading)
        with db(True) as q:
            from .tasks import current
            if claim and not current(q,claim):return
            q("UPDATE task SET payload='' WHERE id=?",job)
            if not result.get('ok'):event('compiler',result.get('status','IE'))
            if result.get('passed'):
                from .db import is_flow
                if not q('SELECT id FROM users WHERE id=? AND active=1',owner) or not q(
                  'SELECT id FROM questions WHERE id=? AND revision=? AND live=1 AND category=? AND deleted=0',
                  item['id'],item['revision'],item['category']) or is_flow(q,item['category']):
                    raise HTTPException(409,'تمرین تغییر کرده است. صفحه را تازه کنید.')
                q('INSERT INTO solved VALUES(?,?,?) ON CONFLICT DO NOTHING',owner,item['id'],int(time.time()))
            q("UPDATE jobs SET status='cpp_done',detail=? WHERE id=?",json.dumps(result),job)
    except Exception as exc:
        event('judge',type(exc).__name__)
        msg=exc.detail if isinstance(exc,HTTPException) else 'ثبت نتیجه انجام نشد.'
        with db(True) as q:
            from .tasks import current
            if claim and not current(q,claim):return
            q("UPDATE task SET payload='' WHERE id=?",job)
            q("UPDATE jobs SET status='cpp_done',detail=? WHERE id=?",json.dumps(dict(ok=False,status='IE',error=msg)),job)

def classify(status,diagnostic):
    if status==5:return 'TLE'
    if status==13:return 'IE'
    if status==4:return 'WA'
    if any(s in diagnostic.lower() for s in ('memoryerror','bad_alloc','memory limit','out of memory')):return 'MLE'
    return 'RE'
