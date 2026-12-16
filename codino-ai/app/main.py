import hashlib, json, re, secrets, time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal
from fastapi import BackgroundTasks, FastAPI, Request, Response, HTTPException, Depends
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse,FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel,Field
from .db import ADMIN,PROD,db,init,uid,password,verify,strong,limit,check_category,add,setting
from .engine import Question, Case, Diagram, Program
from . import provider, cpp
from .db import category_name,flow_name,is_flow

WEB=Path(__file__).resolve().parents[2]/'Codino'
COOKIE='__Host-codino' if PROD else 'codino_local'
ORIGIN=setting('CODINO_ORIGIN').rstrip('/')

@asynccontextmanager
async def startup(app):
    if PROD and not re.fullmatch(r'https://[a-zA-Z0-9.-]+(?::[0-9]+)?',ORIGIN):
        raise RuntimeError('Set CODINO_ORIGIN=https://your-domain')
    init()
    yield

app=FastAPI(lifespan=startup,docs_url=None,redoc_url=None,openapi_url=None)
for prefix in ('js','css','assets'):
    if (WEB/prefix).is_dir():
        app.mount('/'+prefix,StaticFiles(directory=WEB/prefix),name=prefix)

@app.middleware('http')
async def protect(request: Request,call_next):
    if not PROD and request.headers.get('host','').split(':')[0].lower() not in ('localhost','127.0.0.1','testserver'):
        return JSONResponse({'detail':'Local mode only'},403)
    if request.method not in ('GET','HEAD'):
        if request.headers.get('x-codino')!='1' or (PROD and request.headers.get('origin')!=ORIGIN):
            return JSONResponse({'detail':'درخواست مجاز نیست.'},403)
        size=request.headers.get('content-length','0' if request.method=='DELETE' else '')
        if not size.isdigit() or len(size)>8 or int(size)>256000:
            return JSONResponse({'detail':'اندازه درخواست مجاز نیست.'},413)
    response=await call_next(request)
    response.headers.update({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
        'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'",
        'Referrer-Policy':'same-origin'})
    if request.url.path.startswith(('/assets/','/css/','/js/')) and response.status_code in (200,304):
        response.headers['Cache-Control']='public, max-age=86400' if request.url.path.endswith('.woff2') else 'public, no-cache'
    return response

@app.exception_handler(RequestValidationError)
async def invalid(req,exc):
    field='.'.join(str(x) for x in exc.errors()[0]['loc'][1:])
    return JSONResponse({'detail':f'مقدار نامعتبر است ({field}). برای سؤال حداقل سه آزمون با ورودی متفاوت لازم است.' if 'cases' in field or not field else f'مقدار {field} معتبر نیست.'},422)

@app.get('/')
@app.get('/admin')
def home():
    return FileResponse(WEB/'index.html')

@app.get('/health')
def health():
    with db() as q:
        q('SELECT id FROM users LIMIT 1')
    return {'status':'ok'}

def digest(s):
    return hashlib.sha256(s.encode()).hexdigest()

def current(request:Request):
    with db() as q:
        rows=q('SELECT id,username,admin FROM users JOIN sessions ON owner=id WHERE active=1 AND digest=? AND expires>?',
               digest(request.cookies.get(COOKIE,'')),int(time.time()))
    return rows[0] if rows else None

def student(u=Depends(current)):
    if not u or u['admin']:
        raise HTTPException(401,'ابتدا با حساب دانشجو وارد شوید.')
    return u

def admin(u=Depends(current)):
    if not u or not u['admin']:
        raise HTTPException(403,'ورود مدیر لازم است.')
    return u

def owner(u=Depends(admin)):
    if u['username']!=ADMIN:
        raise HTTPException(403,'فقط مدیر اصلی مجاز است.')
    return u

class Login(BaseModel):
    login:str=Field(min_length=1,max_length=254)
    password:str=Field(min_length=1,max_length=128)
    email:str=Field(default='',max_length=254)

@app.post('/api/auth/{mode}')
def auth(mode:Literal['register','login','admin'],x:Login,request:Request,response:Response):
    name=x.login.strip().lower()
    email=x.email.strip().lower()
    limit('ip:'+request.client.host,40,300)
    limit('login:'+digest(request.client.host+'|'+name),12,300)
    if mode=='register':
        if name==ADMIN or not re.fullmatch('[a-z][a-z0-9_-]{2,29}',name):
            raise HTTPException(422,'نام کاربری مجاز نیست. با حرف انگلیسی شروع کنید.')
        if not re.fullmatch(r"[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}",email) or len(email.split('@')[0])>64:
            raise HTTPException(422,'ایمیل معتبر وارد کنید.')
        if not strong(x.password) or x.password.lower() in (name,email):
            raise HTTPException(422,'رمز غیرقابل حدس و متفاوت از مشخصات حساب، ۸ تا ۱۲۸ نویسه وارد کنید.')
        secret=password(x.password)
        owner=uid()
    else:
        with db() as q:
            rows=q('SELECT id,secret FROM users WHERE (username=? OR email=?) AND active=1 AND admin=?',name,name,int(mode=='admin'))
        if not verify(x.password,rows[0]['secret'] if rows else '00'*16+':'+'0'*64) or not rows:
            raise HTTPException(401,'اطلاعات ورود صحیح نیست یا حساب غیرفعال است.')
        owner=rows[0]['id']
    token=secrets.token_urlsafe(32)
    now=int(time.time())
    with db(True) as q:
        if mode=='register':
            if q('SELECT id FROM users WHERE username=? OR email=?',name,email):
                raise HTTPException(409,'نام کاربری یا ایمیل قبلاً استفاده شده است.')
            q('INSERT INTO users(id,username,email,secret) VALUES(?,?,?,?)',owner,name,email,secret)
        elif not q('SELECT id FROM users WHERE id=? AND active=1 AND secret=?',owner,rows[0]['secret']):
            raise HTTPException(401,'دوباره وارد شوید.')
        q('DELETE FROM sessions WHERE expires<=? OR digest=?',now,digest(request.cookies.get(COOKIE,'')))
        q('INSERT INTO sessions VALUES(?,?,?)',digest(token),owner,now+28800)
    response.set_cookie(COOKIE,token,max_age=28800,httponly=True,secure=PROD,samesite='lax')
    return {'ok':True}

@app.post('/api/logout')
def logout(request:Request,response:Response):
    with db(True) as q:
        q('DELETE FROM sessions WHERE digest=?',digest(request.cookies.get(COOKIE,'')))
    response.delete_cookie(COOKIE,secure=PROD,httponly=True)
    return {}

@app.get('/api/state')
def state(u=Depends(current),session_only:bool=False):
    if session_only:
        return {'user':u}
    with db() as q:
        items=q('SELECT id,title,category,level,revision FROM questions WHERE live=1 ORDER BY created,id')
        solved=[x['question'] for x in q('SELECT question FROM solved JOIN questions ON question=id WHERE live=1 AND owner=?',u['id'])] if u else []
        cats=q('SELECT * FROM categories WHERE id IN (SELECT category FROM questions WHERE live=1) ORDER BY position')
    modes={c['id']:'flow' if flow_name(c['name']) else 'cpp' for c in cats}
    for item in items:
        item['mode']=modes[item['category']]
    return dict(user=u,items=items,solved=solved,cats=cats)

def find(q,id):
    rows=q('SELECT * FROM questions WHERE id=? AND live=1',id)
    if not rows:
        raise HTTPException(404,'تمرین در دسترس نیست.')
    return rows[0]

@app.get('/studio/{id}')
def studio(id:str,u=Depends(student)):
    with db() as q:
        find(q,id)
    return FileResponse(WEB/'studio.html')

@app.get('/api/exercise/{id}')
def exercise(id:str,u=Depends(student)):
    with db() as q:
        item=find(q,id)
        tag=category_name(q,item['category'])
        remote=bool(cpp.config(q).base) if not flow_name(tag) else False
    return dict(category=tag,mode='flow' if flow_name(tag) else 'cpp',remote=remote,title=item['title'],body=item['body'],sample=json.loads(item['cases'])[0],owner=u['id'],revision=item['revision'])

@app.post('/api/exercise/{id}/{mode}')
def judge(id:str,mode:Literal['run','submit'],g:Diagram,u=Depends(student)):
    limit('run:'+u['id'],60,60)
    with db() as q:
        item=find(q,id)
        if not is_flow(q,item['category']):
            raise HTTPException(409,'این تمرین به کد C++ نیاز دارد.')
    if item['revision']!=g.revision:
        raise HTTPException(409,'سؤال تغییر کرده است. صفحه را تازه کنید.')
    try:
        code=Program(g)
        if mode=='run':
            return code.run(g.inputs,True)
        cases=[Case(**case) for case in json.loads(item['cases'])]
        if not code.passes(cases):
            return {'passed':False}
    except ValueError as e:
        raise HTTPException(422,str(e))
    with db(True) as q:
        if find(q,id)['revision']!=g.revision or not is_flow(q,find(q,id)['category']):
            raise HTTPException(409,'نسخهٔ سؤال تغییر کرد.')
        q('INSERT INTO solved VALUES(?,?,?) ON CONFLICT DO NOTHING',u['id'],id,int(time.time()))
    return {'passed':True}

@app.get('/api/admin')
def panel(u=Depends(admin),compact:bool=False):
    with db() as q:
        if compact:
            items=q('SELECT id,title,category,created,origin,live FROM questions ORDER BY created DESC,id')
        else:
            items=q('SELECT * FROM questions ORDER BY created DESC,id')
            for x in items:
                x['cases']=json.loads(x['cases'])
        users=q('SELECT id,username,email,active,(SELECT count(*) FROM solved JOIN questions ON question=questions.id WHERE owner=users.id AND live=1) AS done FROM users WHERE admin=0 ORDER BY username')
        cats=q('SELECT * FROM categories ORDER BY position')
        managers=q('SELECT id,username,active FROM users WHERE admin=1 AND username<>? ORDER BY username',ADMIN) if u['username']==ADMIN else []
    for c in cats:
        c['mode']='flow' if flow_name(c['name']) else 'cpp'
    return dict(items=items,users=users,cats=cats,managers=managers,owner=u['username']==ADMIN)

@app.get('/api/admin/question/{id}')
def question_detail(id:str,u=Depends(admin)):
    with db() as q:
        rows=q('SELECT * FROM questions WHERE id=?',id)
    if not rows:
        raise HTTPException(404,'سؤال پیدا نشد. فهرست را تازه کنید.')
    item=rows[0]
    item['cases']=json.loads(item['cases'])
    return item

class Category(BaseModel):
    name:str=Field(min_length=1,max_length=64)

@app.post('/api/admin/category/{id}')
def category(id:str,x:Category,u=Depends(admin)):
    name=x.name.strip()
    with db(True) as q:
        if not name or q('SELECT id FROM categories WHERE name=?',name):
            raise HTTPException(409,'نام خالی یا تکراری است.')
        if id=='new':
            q('INSERT INTO categories SELECT ?,?,COALESCE(MAX(position),-1)+1 FROM categories',uid(),name)
        else:
            check_category(q,id)
            if flow_name(name) and not is_flow(q,id):
                for row in q('SELECT cases FROM questions WHERE category=?',id):
                    ensure_numeric(json.loads(row['cases']))
            q('UPDATE categories SET name=? WHERE id=?',name,id)
    return {}

@app.delete('/api/admin/category/{id}')
def remove(id:str,u=Depends(admin)):
    with db(True) as q:
        if q('SELECT id FROM questions WHERE category=?',id):
            raise HTTPException(409,'ابتدا سؤال‌ها و پیش‌نویس‌ها را به دستهٔ دیگری منتقل کنید.')
        q('DELETE FROM categories WHERE id=?',id)
    return {}

def ensure_numeric(cases):
    if any(isinstance(v,str) for t in cases for v in t['inputs']):
        raise HTTPException(422,'تمرین با ورودی متنی را نمی‌توان به فلوچارت منتقل کرد.')

@app.post('/api/admin/question/{id}')
def edit(id:str,x:Question,u=Depends(admin)):
    with db(True) as q:
        if is_flow(q,x.category):
            ensure_numeric(x.model_dump()['cases'])
        if id=='new':
            add(q,x,'manual')
        else:
            check_category(q,x.category)
            prev=q('SELECT cases,body FROM questions WHERE id=?',id)
            if not prev:
                raise HTTPException(404,'سؤال پیدا نشد.')
            cases=json.dumps(x.model_dump()['cases'])
            changed=int(prev[0]['cases']!=cases or prev[0]['body']!=x.body)
            if changed:
                q('DELETE FROM solved WHERE question=?',id)
            q('UPDATE questions SET title=?,body=?,level=?,category=?,cases=?,revision=revision+?,live=CASE WHEN ?=1 THEN 0 ELSE live END WHERE id=?',
              x.title,x.body,x.level,x.category,cases,changed,changed,id)
    return {}

class Bulk(BaseModel):
    ids:list[str]=Field(min_length=1,max_length=500)
    action:Literal['move','publish','hide','delete']
    category:str=''

@app.post('/api/admin/bulk')
def bulk(x:Bulk,u=Depends(admin)):
    with db(True) as q:
        if x.action in ('move','publish'):
            check_category(q,x.category)
        for id in set(x.ids):
            selected=q('SELECT cases FROM questions WHERE id=?',id)
            if not selected:
                raise HTTPException(409,'فهرست تغییر کرده است.')
            if x.action=='delete':
                q('DELETE FROM questions WHERE id=?',id)
            elif x.action=='hide':
                q('UPDATE questions SET live=0 WHERE id=?',id)
            else:
                if is_flow(q,x.category):
                    ensure_numeric(json.loads(selected[0]['cases']))
                q('UPDATE questions SET category=?,live=CASE WHEN ?=1 THEN 1 ELSE live END WHERE id=?',x.category,int(x.action=='publish'),id)
    return {}

@app.post('/api/admin/user/{id}/{action}')
def manage(id:str,action:Literal['toggle','delete','reset'],u=Depends(admin)):
    with db(True) as q:
        if not q('SELECT id FROM users WHERE id=? AND admin=0',id):
            raise HTTPException(404,'کاربر پیدا نشد.')
        if action=='reset':
            q('DELETE FROM solved WHERE owner=?',id)
        else:
            q('DELETE FROM sessions WHERE owner=?',id)
            q('DELETE FROM users WHERE id=?' if action=='delete' else 'UPDATE users SET active=1-active WHERE id=?',id)
    return {}

@app.get('/api/admin/settings')
def settings(u=Depends(admin)):
    data=provider.public()
    if u['username']!=ADMIN:
        return {'profiles':[{'id':p['id'],'name':p['name']} for p in data['profiles']]}
    return data

@app.post('/api/admin/settings')
def save(x:provider.Settings,u=Depends(owner)):
    try:
        return provider.save(x)
    except OSError:
        raise HTTPException(503,'اجازهٔ نوشتن در ریشهٔ پروژه یا فضای دیسک را بررسی کنید.')

@app.post('/api/admin/ai/test')
def probe(x:provider.Generate,u=Depends(owner)):
    limit('ai:'+u['id'],12,60)
    provider.generate(x,True)
    return {'ok':True}

@app.post('/api/admin/managers')
def new_manager(x:Login,u=Depends(owner)):
    name=x.login.strip().lower()
    if not re.fullmatch('[a-z][a-z0-9_-]{2,29}',name) or not strong(x.password,admin=True) or x.password.lower()==name:
        raise HTTPException(422,'نام کاربری انگلیسی ۳ تا ۳۰ نویسه و رمز یکتای ۱۲ تا ۱۲۸ نویسه لازم است.')
    secret=password(x.password)
    with db(True) as q:
        if q('SELECT id FROM users WHERE username=?',name):
            raise HTTPException(409,'نام کاربری قبلاً استفاده شده است.')
        q('INSERT INTO users(id,username,secret,admin) VALUES(?,?,?,1)',uid(),name,secret)
    return {}

@app.post('/api/admin/managers/{id}/{action}')
def manager(id:str,action:Literal['toggle','delete'],u=Depends(owner)):
    with db(True) as q:
        if not q('SELECT id FROM users WHERE admin=1 AND username<>? AND id=?',ADMIN,id):
            raise HTTPException(403,'این حساب قابل تغییر نیست.')
        q('DELETE FROM sessions WHERE owner=?',id)
        q('DELETE FROM users WHERE id=?' if action=='delete' else 'UPDATE users SET active=1-active WHERE id=?',id)
    return {}

class Change(BaseModel):
    current:str=Field(min_length=1,max_length=128)
    new:str=Field(min_length=12,max_length=128)

@app.post('/api/admin/password')
def change(x:Change,u=Depends(admin)):
    limit('pwd:'+u['id'],6,300)
    with db() as q:
        old=q('SELECT secret FROM users WHERE id=?',u['id'])[0]['secret']
    if not verify(x.current,old) or x.new==x.current or not strong(x.new,admin=True) or x.new.lower()==u['username']:
        raise HTTPException(422,'رمز فعلی درست نیست یا رمز جدید مناسب نیست.')
    secret=password(x.new)
    with db(True) as q:
        if not q('SELECT id FROM users WHERE id=? AND secret=?',u['id'],old):
            raise HTTPException(409,'وضعیت حساب تغییر کرد.')
        q('UPDATE users SET secret=? WHERE id=?',secret,u['id'])
        q('DELETE FROM sessions WHERE owner=?',u['id'])
    return {}

def generate_batch(job,user,x,tag):
    try:
        rows=provider.generate(x,tag=tag)
        with db(True) as q:
            if not q('SELECT id FROM users WHERE id=? AND admin=1 AND active=1',user):
                raise HTTPException(403,'حساب فعال نیست.')
            if category_name(q,x.category)!=tag:
                raise HTTPException(409,'دسته در حین تولید تغییر کرده است.')
            for item in rows:
                if flow_name(tag):
                    ensure_numeric(item.model_dump()['cases'])
                add(q,item,'ai')
            q("UPDATE jobs SET status='ready',detail=? WHERE id=?",str(len(rows)),job)
        return
    except HTTPException as e:
        message=str(e.detail)
    except Exception:
        message='تولید کامل نشد. تنظیمات و گزارش سرور را بررسی کنید.'
    with db(True) as q:
        q("UPDATE jobs SET status='failed',detail=? WHERE id=?",message,job)

@app.post('/api/admin/ai/generate')
def enqueue(x:provider.Generate,tasks:BackgroundTasks,u=Depends(admin)):
    limit('ai:'+u['id'],12,60)
    job=uid()
    now=int(time.time())
    with db(True) as q:
        tag=category_name(q,x.category)
        q('DELETE FROM jobs WHERE created<?',now-86400)
        if len(q("SELECT id FROM jobs WHERE status='pending' AND created>?",now-240))>=3:
            raise HTTPException(429,'سه درخواست در حال اجراست. کمی صبر کنید.')
        q("INSERT INTO jobs VALUES(?,?,?,'pending','')",job,u['id'],now)
    tasks.add_task(generate_batch,job,u['id'],x,tag)
    return {'job':job}

@app.get('/api/admin/jobs/{job}')
def job_status(job:str,u=Depends(admin)):
    with db() as q:
        rows=q('SELECT status,detail,created FROM jobs WHERE id=? AND owner=?',job,u['id'])
    if not rows:
        raise HTTPException(404,'درخواست پیدا نشد.')
    return rows[0]

@app.get('/api/admin/compiler')
def compiler_get(u=Depends(owner)):
    with db() as q:
        return cpp.public(cpp.config(q))

@app.post('/api/admin/compiler')
def compiler_save(x:cpp.Config,u=Depends(owner)):
    return cpp.update(x)

@app.post('/api/admin/compiler/test')
def compiler_test(u=Depends(owner)):
    limit('compiler:'+u['id'],6,60)
    with db() as q:
        cfg=cpp.config(q)
    if not cfg.base:
        raise HTTPException(422,'ابتدا نشانی را ذخیره کنید.')
    result=cpp.execute(cfg,'#include <iostream>\nint main(){std::cout<<42;return 0;}',[('',[42])],True)
    if not result.get('passed'):
        raise HTTPException(502,result.get('error','شناسه زبان را بررسی کنید.'))
    return {'ok':True}

@app.post('/api/cpp/{id}/{mode}')
def run_cpp(id:str,mode:Literal['run','submit'],x:cpp.Submission,tasks:BackgroundTasks,u=Depends(student)):
    limit('cpp:'+u['id'],8,60)
    now=int(time.time())
    job=uid()
    with db(True) as q:
        item=find(q,id)
        if is_flow(q,item['category']) or item['revision']!=x.revision:
            raise HTTPException(409,'نوع یا نسخهٔ تمرین تغییر کرده است. صفحه را تازه کنید.')
        cfg=cpp.config(q)
        if not cfg.base:
            raise HTTPException(409,'کامپایلر آنلاین تنظیم نشده است.')
        q("DELETE FROM jobs WHERE status LIKE 'cpp_%' AND created<?",now-1800)
        active=q("SELECT owner FROM jobs WHERE status='cpp_pending' AND created>?",now-170)
        if len(active)>=5 or any(row['owner']==u['id'] for row in active):
            raise HTTPException(429,'اجرا در صف است. کمی بعد دوباره تلاش کنید.')
        q("INSERT INTO jobs VALUES(?,?,?,'cpp_pending','')",job,u['id'],now)
    tasks.add_task(cpp.perform,job,u['id'],item,mode,cfg,x)
    return dict(job=job)

@app.get('/api/cpp-result/{job}')
def cpp_result(job:str,u=Depends(student)):
    with db() as q:
        rows=q("SELECT status,detail FROM jobs WHERE owner=? AND id=? AND status IN ('cpp_pending','cpp_done')",u['id'],job)
    if not rows:
        raise HTTPException(404,'نتیجه پیدا نشد.')
    return {'pending':True} if rows[0]['status']=='cpp_pending' else json.loads(rows[0]['detail'])
