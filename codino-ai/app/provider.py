"""OpenAI-compatible chat completions. Read a fresh snapshot for each request."""
import ipaddress, json, os, re, socket, tempfile
from urllib.parse import urlsplit
import httpx
from dotenv import dotenv_values
from dotenv.parser import parse_stream
from fastapi import HTTPException
from .engine import BaseModel
from pydantic import Field, ValidationError
from .vault import lock,unlock
from .db import ENV,ROOT,REMOTE,db,uid,flow_name
from .engine import Question

class Profile(BaseModel):
    id: str = Field(default='',pattern='^[a-f0-9]{0,24}$')
    name: str = Field(min_length=1,max_length=60)
    key: str = Field(default='',max_length=1024)
    model: str = Field(min_length=1,max_length=160)
    base: str = Field(min_length=1,max_length=512)

class Settings(BaseModel):
    profiles: list[Profile] = Field(max_length=24)
    proxy: str = Field(default='',max_length=512)
    clear_proxy: bool=False

FALLBACK=('API_KEY','BASE_URL','QUESTION_GENERATOR_MODEL','PROXY_URL')

def stored(q):
    rows=q("SELECT val FROM meta WHERE keyname='ai'")
    return json.loads(rows[0]['val']) if rows else {}

def read(q=None):
    if REMOTE:
        if q is None:
            with db() as q2:
                env=stored(q2)
        else:
            env=stored(q)
        if 'CODINO_PROFILES' not in env:
            env={**{k:os.environ[k] for k in FALLBACK if os.environ.get(k)},**env}
    else:
        env=dotenv_values(ENV,interpolate=False)
    if 'CODINO_PROFILES' in env:
        items=json.loads(env['CODINO_PROFILES'])
    elif env.get('API_KEY'):
        items=[dict(id='0',name='اصلی',key=env['API_KEY'],base=env.get('BASE_URL') or 'https://api.openai.com/v1',model=env.get('QUESTION_GENERATOR_MODEL') or '')]
    else:
        items=[]
    for item in items:item['key']=unlock(item['key'])
    return items,unlock(env.get('PROXY_URL') or '')

def public():
    items,proxy=read()
    return dict(profiles=[{k:v for k,v in x.items() if k!='key'} for x in items],has_proxy=bool(proxy))

def validate_url(url,proxy=False,resolve=False):
    try:
        u=urlsplit(url)
        port=u.port
        if not u.hostname or u.query or u.fragment or any(c in url for c in " \t\n\r\\'#$"):
            raise ValueError
        if proxy:
            if u.scheme not in ('http','https') or not port or u.path not in ('','/'):
                raise ValueError
        elif u.scheme!='https' or u.username is not None or not u.hostname.isascii():
            raise ValueError
        elif resolve:
            for info in socket.getaddrinfo(u.hostname,port or 443):
                if not ipaddress.ip_address(info[4][0]).is_global:
                    raise ValueError
    except ValueError:
        raise HTTPException(422,'آدرس سرویس باید HTTPS عمومی و پراکسی مانند http://host:8080 باشد.')

def save(settings):
    with db(True) as q:
        items,proxy=read(q)
        old={x['id']:x for x in items}
        proxy='' if settings.clear_proxy else settings.proxy or proxy
        if proxy:
            validate_url(proxy,True)
        profiles=[]
        for p in settings.profiles:
            validate_url(p.base)
            if not p.name.strip() or not p.model.strip():raise HTTPException(422,'نام یا مدل خالی است.')
            if any(ord(c)<32 or c=='$' for c in p.name+p.model):
                raise HTTPException(422,'نام سرویس و مدل باید تک‌خطی باشند.')
            prev=old.get(p.id,{})
            if not p.key and prev.get('base')==p.base:
                p.key=prev.get('key','')
            if not re.fullmatch(r'[A-Za-z0-9._~+/=:-]{1,1024}',p.key):
                raise HTTPException(422,'برای سرویس جدید یا تغییر آدرس، کلید معتبر وارد کنید.')
            p.id=p.id or uid()
            profiles.append(p.model_dump())
        if len({p['id'] for p in profiles})!=len(profiles):
            raise HTTPException(422,'شناسهٔ تکراری')
        for item in profiles:item['key']=lock(item['key'])
        proxy=lock(proxy) if proxy else ''
        first=profiles[0] if profiles else {}
        updates={'CODINO_PROFILES':json.dumps(profiles,ensure_ascii=False),'PROXY_URL':proxy,
                 'API_KEY':first.get('key',''),'BASE_URL':first.get('base',''),
                 'QUESTION_GENERATOR_MODEL':first.get('model','')}
        if REMOTE:
            q("INSERT INTO meta VALUES('ai',?) ON CONFLICT(keyname) DO UPDATE SET val=excluded.val",json.dumps(updates,ensure_ascii=False))
            return dict(profiles=[{k:v for k,v in x.items() if k!='key'} for x in profiles],has_proxy=bool(proxy))
        keep=''
        if ENV.is_symlink():
            raise HTTPException(409,'فایل تنظیمات نباید پیوند باشد.')
        if ENV.exists():
            with ENV.open(encoding='utf8') as stream:
                for binding in parse_stream(stream):
                    if binding.error:
                        raise HTTPException(409,'ساختار فایل .env نیاز به اصلاح دارد.')
                    if binding.key not in updates:
                        keep+=binding.original.string
        def quote(v):
            return "'"+v.replace('\\','\\\\').replace("'","\\'")+"'"
        with tempfile.NamedTemporaryFile('w',dir=ROOT,delete=False,encoding='utf8') as f:
            tmp=f.name
            try:
                f.write(keep.rstrip('\n')+'\n')
                for k,v in updates.items():
                    f.write(k+'='+quote(v)+'\n')
                f.flush()
                os.fsync(f.fileno())
            except Exception:
                f.close()
                os.unlink(tmp)
                raise
        try:
            os.replace(tmp,ENV)
        finally:
            if os.path.exists(tmp):
                os.unlink(tmp)
    return public()

class Generate(BaseModel):
    profile: str=Field(pattern='^[a-f0-9]{1,24}$')
    query: str=Field(min_length=3,max_length=1600)
    category: str=Field(max_length=64)
    count: int=Field(ge=1,le=8)
    scenario: bool=False

PROMPT="""Write Persian flowchart exercises. Return JSON only: {"questions":[{"title":"...","body":"...","level":"easy","cases":[{"inputs":[2,3],"outputs":[5]}]}]}.
Each question must have 5 to 12 distinct test inputs including boundaries. First case is public. Other cases are private. Check expected answers. Level easy, medium or hard. Use finite numeric inputs only, output numbers or short strings, no markup. State input order, bounds and exact output in Persian. Only scalar arithmetic, if, loops, one assignment per block, <=1500 executed nodes, <=32 outputs. No arrays or functions. Never include solutions."""

STORY_PROMPT="""
SCENARIO MODE: Every question must have an additional "scenario" string in Persian.
Write a distinct realistic mini-story in 2-4 sentences for each exercise. Name a person
or team, their setting, their concrete goal, and the decision they need the algorithm
to make. Use meaningful quantities, units, and constraints tied to the problem.
In "body", refer to that goal and give unambiguous input order, rules, boundaries,
and exact output format, consistent with the story and tests. Do not repeat the story.
Use natural Persian prose, no headings, no solution. Do not omit the scenario field.
"""

def generated_question(row,g):
    data={**row,'category':g.category}
    if g.scenario:
        story=data.get('scenario')
        body=data.get('body')
        if (not isinstance(story,str) or not 40<=len(story.strip())<=1600
                or not re.search(r'[آ-ی]',story) or not isinstance(body,str)
                or len(body.strip())<8 or story.strip()==body.strip()):
            raise HTTPException(502,'مدل برای همهٔ سؤال‌ها سناریوی فارسی و صورت سؤال جداگانه نداد. دوباره تلاش کنید یا مدل را تغییر دهید.')
        data['body']=story.strip()+'\n\n'+body.strip()
    data.pop('scenario',None)
    return Question(**data)

CPP_PROMPT="""Write self-contained C++ programming exercises in Persian for the specified chapter.
Return only JSON: {"questions":[{"title":"...","body":"...","level":"easy","cases":[{"inputs":[2,3],"outputs":[5]}]}]}.
Produce 5-12 distinct tests including boundaries. Use level easy, medium or hard.
Require a C++ program using stdin/stdout, never request a diagram. Prefer basic standard
iostream, loops, functions and fixed arrays. Avoid STL, files, external dependencies and interactive prompts.
State ordering, units, constraints, exact output, and rounding. Inputs are flat ordered arrays of up to 100 numbers or short words,
joined with spaces on one line. Include any array length explicitly. Outputs are 1-32 numbers or short strings.
First test public, remaining tests private. Verify answers. No solutions or markdown."""

def generate(g,probe=False,tag='فلوچارت',flow=None,usage=None):
    items,proxy=read()
    p=next((x for x in items if x['id']==g.profile),None)
    if not p:
        raise HTTPException(422,'ابتدا یک سرویس را ذخیره کنید.')
    try:
        validate_url(p['base'],resolve=True)
        if proxy:
            validate_url(proxy,True)
        messages=[dict(role='system',content='Return OK' if probe else (PROMPT if (flow_name(tag) if flow is None else flow) else CPP_PROMPT)+(STORY_PROMPT if g.scenario else '')),
                  dict(role='user',content='OK?' if probe else f'Chapter: {tag}\nCount={g.count}\n{g.query}')]
        with httpx.Client(proxy=proxy or None,timeout=httpx.Timeout(90,connect=10),trust_env=False) as client:
            with client.stream('POST',p['base'].rstrip('/')+'/chat/completions',
                    headers={'Authorization':'Bearer '+p['key']},
                    json=dict(model=p['model'],messages=messages)) as r:
                if r.status_code!=200:
                    errors={401:'کلید نامعتبر است.',403:'دسترسی سرویس یا مدل مجاز نیست.',404:'مدل یا نشانی پایه را بررسی کنید.',
                            429:'سقف مصرف یا تعداد درخواست پر شده است.',402:'اعتبار کافی نیست.',407:'احراز هویت پراکسی ناموفق بود.',
                            400:'پارامترها یا مدل با Chat Completions سازگار نیست.'}
                    raise HTTPException(502,f"HTTP {r.status_code} — "+errors.get(r.status_code,'سرویس پاسخ معتبر نداد.'))
                raw=bytearray()
                for chunk in r.iter_bytes():
                    raw.extend(chunk)
                    if len(raw)>1000000:
                        raise ValueError
        response=json.loads(raw)
        if usage is not None:usage.append(int((response.get('usage') or {}).get('total_tokens') or 0))
        content=response['choices'][0]['message']['content'].strip()
        if not content:
            raise ValueError
        if probe:
            if content.strip().upper()!='OK':raise ValueError
            return []
        rows=json.loads(content.removeprefix('```json').removeprefix('```').removesuffix('```'))['questions']
        if not isinstance(rows,list):raise ValueError
        valid=[]
        for row in rows[:g.count]:
            try:
                item=generated_question(row,g)
                if flow and any(isinstance(v,str) for case in item.cases for v in case.inputs):continue
                valid.append(item)
            except (ValueError,TypeError,HTTPException):continue
        if not valid:raise ValueError
        return valid
    except httpx.TimeoutException:
        raise HTTPException(504,'مهلت اتصال یا تولید پایان یافت. تعداد را کمتر و پراکسی را بررسی کنید.')
    except (httpx.HTTPError,OSError):
        raise HTTPException(502,'اتصال برقرار نشد. شبکه، DNS، گواهی و در صورت نیاز PROXY_URL را بررسی کنید.')
    except (ValueError,KeyError,TypeError,IndexError,AttributeError,RecursionError):
        raise HTTPException(502,'ساختار پاسخ، تعداد سؤال یا آزمون‌ها معتبر نبود. مدل یا درخواست را عوض کنید.')
