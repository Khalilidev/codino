"""Central library, server-side rubric and private test grading."""
import json,time
from typing import Literal,Annotated
from pydantic import Field
from fastapi import HTTPException,Depends
from .engine import BaseModel,Diagram,branch
from .db import db,uid,archive,limit,setting
from . import cpp
from .tasks import put
ID=Annotated[str,Field(pattern=r'^[a-zA-Z0-9_-]{1,64}$')]

def save(q,user,key,value):
    q('INSERT INTO progress VALUES(?,?,?) ON CONFLICT(owner,key) DO UPDATE SET value=excluded.value',user,key,json.dumps(value,ensure_ascii=False))

def snapshot(u):
    admin=u and u['admin']
    catalog=dict(problems=[],flows=[],problemDetails={},solutions={},counts={})
    overrides=dict(deleted=[],hidden=[],edited={})
    d=dict(eduSolved={},flowProgress={},flowAttempts={})
    with db() as q:
        for row in q('SELECT * FROM catalog'):
            k=row['id']
            if row['deleted']:
                if admin:overrides['deleted'].append(k)
                continue
            if row['hidden']:
                if not admin:continue
                overrides['hidden'].append(k)
            item=json.loads(row['payload'])
            if row['patch']!='{}':overrides['edited'][k]=json.loads(row['patch'])
            info=item['info']
            info['version']=row['version']
            if 'tests' in item:
                catalog['problems'].append(info)
                catalog['problemDetails'][k]=item['detail']
                catalog['solutions'][k]=item['solution']
                catalog['counts'][k]=len(item['tests'])
            else:catalog['flows'].append(info)
        if u and not admin:
            for r in q('SELECT key,value FROM progress WHERE owner=?',u['id']):
                key=r['key']
                v=json.loads(r['value'])
                if key=='profile':d.update(v)
                elif key.startswith('solved:'):d['eduSolved'][key[7:]]=v
                elif key.startswith('flow:'):
                    d['flowProgress'][key[5:]]=v['progress']
                    d['flowAttempts'][key[5:]]=v['attempts']
    return dict(catalog=catalog,overrides=overrides,progress=d)

def check(q,k,version):
    rows=q('SELECT * FROM catalog WHERE id=? AND hidden=0 AND deleted=0 AND version=?',k,version)
    if not rows:raise HTTPException(409,'تمرین تغییر کرد. صفحه را تازه کنید.')
    return json.loads(rows[0]['payload']),json.loads(rows[0]['patch'])

class Edit(BaseModel):
    title:str=Field(min_length=2,max_length=140)
    statement:str=Field(min_length=1,max_length=12000)
    difficulty:Literal['easy','medium','hard','advanced','final']
    points:int=Field(ge=5,le=200)

class Update(BaseModel):
    action:Literal['hide','publish','edit','delete','restore']
    ids:list[ID]=Field(min_length=1,max_length=500)
    patch:Edit|None=None

class Attempt(BaseModel):
    problem_id:ID
    title:str=Field(max_length=200)
    language:Literal['cpp','py']
    verdict:str=Field(max_length=32)
    passed:int=Field(ge=0,le=500)
    total:int=Field(ge=0,le=500)
    time_ms:int=Field(ge=0,le=10000000)
    created_at:int=Field(ge=0,le=9999999999)

class Activity(BaseModel):
    kind:str=Field(max_length=32)
    problem_id:ID|None=None
    detail:str=Field(max_length=500)
    created_at:int=Field(ge=0,le=9999999999)

class Position(BaseModel):
    problem_id:ID|None=None
    chapter_id:ID|None=None
    title:str=Field(max_length=200)
    at:int=Field(ge=0,le=9999999999999)

class Profile(BaseModel):
    bookmarks:list[ID]=Field(max_length=2000)
    activity:list[Activity]=Field(max_length=60)
    submissions:list[Attempt]=Field(max_length=60)
    lastPosition:Position|None=None
    version:int=Field(ge=0)
    owner:ID

def grade(g,info):
    nodes={n.id:n for n in g.nodes}
    if len(nodes)!=len(g.nodes):raise HTTPException(422,'شناسه تکراری است.')
    out={k:[] for k in nodes}
    for e in g.edges:
        if e.source not in nodes or e.to not in nodes:raise HTTPException(422,'اتصال نامعتبر')
        out[e.source].append(e)
    def reach(k):
        todo=[e.to for e in out[k]]
        seen=set()
        while todo:
            a=todo.pop()
            if a not in seen:
                seen.add(a)
                todo.extend(e.to for e in out[a])
        return seen
    paths={k:reach(k) for k in nodes}
    def ids(t):return {k for k,n in nodes.items() if n.type==t}
    start,end,dec=map(ids,['start','end','decision'])
    connected=len(start)==1 and bool(end) and all((paths[k]&end or k in end) and not paths[k]&start for k in nodes) and paths[next(iter(start))]|start==set(nodes)
    branches=all(len(out[k])==(2 if k in dec else 0 if k in end else 1) for k in nodes)
    labels=all({branch(e.label) for e in out[k]}=={'بله','خیر'} for k in dec)
    words=' '.join(n.text.lower() for n in nodes.values())
    results=[]
    for c in info['spec']['criteria']:
        p=c.get('params',{})
        ok={'start_end':len(start)==1 and bool(end),'connectivity':connected and branches,
            'path_start_end':connected,'all_branches_end':connected,'decision_labels':labels,
            'decision_branches':branches,'has_cycle':any(k in paths[k] for k in nodes),
            'min_nodes':len(nodes)>=p.get('count',0),'keywords':any(w in words for w in p.get('any',[])),
            'node_text':all(n.text.strip() for n in nodes.values() if n.type not in ('start','end')),
            'required_types':all(len(ids(k))>=v for k,v in p.items() if k in ('io','decision','process'))}[c['type']]
        results.append(dict(**c,passed=bool(ok),message='' if ok else c['label']))
    total=sum(x['weight'] for x in results)
    earned=sum(x['weight'] for x in results if x['passed'])
    pct=round(100*earned/total,1)
    threshold=info['spec']['pass_score']
    return dict(score=int(info['points']*earned/total+.5),max_score=info['points'],percent=pct,
                passed=bool(connected and branches and labels and pct>=threshold),pass_score=threshold,
                errors=[x['message'] for x in results if not x['passed']],criteria=results)

def evaluate(cfg,data):
    with db() as q:item,_=check(q,data['edu'],data['revision'])
    if data['lang']=='py':cfg.language=int(setting('CODINO_PYTHON_ID','71'))
    tests=item['tests']
    begin=time.monotonic()
    result=cpp.execute(cfg,data['code'],[(x['input'],x['output']) for x in tests],True)
    status=result['status']
    verdict={'AC':'accepted','WA':'wrong_answer','CE':'compile_error','RE':'runtime_error','TLE':'time_limit','MLE':'memory_limit','IE':'internal_error'}[status]
    passed=len(tests) if status=='AC' else result.get('index',0)
    return dict(status=status,verdict=verdict,passed=passed,total=len(tests),time_ms=int(1000*(time.monotonic()-begin)),
                compile_message=result.get('diagnostic',''),message=result.get('error','تمام آزمون‌ها پذیرفته شدند.'),
                results=[dict(index=i,status='accepted' if i<passed else verdict if i==passed else 'skipped',sample=t['sample'],time_ms=0) for i,t in enumerate(tests)])

def mount(app,admin,student):
    @app.post('/api/admin/catalog')
    def change(x:Update,u=Depends(admin)):
        with db(True) as q:
            for k in set(x.ids):
                rows=q('SELECT * FROM catalog WHERE id=?',k)
                if not rows or (rows[0]['deleted'] and x.action!='restore'):raise HTTPException(409,'فهرست تغییر کرده است.')
                archive(q,'catalog',rows[0])
                if x.action=='edit':
                    if not x.patch:raise HTTPException(422,'ویرایش ناقص')
                    q('UPDATE catalog SET patch=? WHERE id=?',x.patch.model_dump_json(),k)
                elif x.action in ('delete','restore'):
                    q('UPDATE catalog SET deleted=? WHERE id=?',int(x.action=='delete'),k)
                else:q('UPDATE catalog SET hidden=? WHERE id=?',int(x.action=='hide'),k)
        return {}

    @app.post('/api/progress')
    def write(x:Profile,u=Depends(student)):
        limit('profile:'+u['id'],120,60)
        if x.owner!=u['id']:raise HTTPException(409,'حساب تغییر کرده است.')
        with db(True) as q:
            rows=q("SELECT value FROM progress WHERE owner=? AND key='profile'",u['id'])
            if x.version!=(json.loads(rows[0]['value'])['version'] if rows else 0):raise HTTPException(409,'پیشرفت در دستگاه دیگری تغییر کرد. دوباره بارگیری کنید.')
            x.version+=1
            save(q,u['id'],'profile',x.model_dump())
        return {'version':x.version}

    @app.post('/api/learning/{id}/flow')
    def flow(id:ID,g:Diagram,u=Depends(student)):
        limit('diagram:'+u['id'],40,60)
        with db(True) as q:
            item,patch=check(q,id,g.revision)
            if 'tests' in item:raise HTTPException(409,'نوع نامعتبر')
            r=grade(g,{**item['info'],**patch})
            key='flow:'+id
            rows=q('SELECT value FROM progress WHERE owner=? AND key=?',u['id'],key)
            old=json.loads(rows[0]['value']) if rows else {'progress':{},'attempts':[]}
            prev=old['progress']
            now=int(time.time())
            n=prev.get('attempts',0)+1
            prog=dict(exercise_id=id,best_score=max(prev.get('best_score',0),r['score']),max_score=r['max_score'],
                      percent=max(prev.get('percent',0),r['percent']),attempts=n,updated_at=now,
                      solved_at=prev.get('solved_at') or (now if r['passed'] else None))
            save(q,u['id'],key,dict(progress=prog,attempts=[dict(r,id=n,exercise_id=id,created_at=now)]+old['attempts'][:19]))
            return r

    @app.post('/api/learning/{id}/submit')
    def submit(id:ID,x:cpp.Submission,u=Depends(student)):
        limit('cpp:'+u['id'],8,60)
        with db(True) as q:
            item,_=check(q,id,x.revision)
            if not item.get('tests') or x.lang not in item['info']['languages']:raise HTTPException(422,'زبان نامعتبر')
            if not cpp.config(q).base:raise HTTPException(409,'برای ثبت نمره، مدیر باید Judge0 را تنظیم کند.')
            q("DELETE FROM jobs WHERE status='cpp_done' AND created<?",int(time.time())-1800)
            active=q("SELECT owner FROM jobs WHERE status='cpp_pending'")
            if len(active)>=5 or any(x['owner']==u['id'] for x in active):raise HTTPException(429,'در حال داوری')
            job=uid()
            put(q,job,u['id'],'cpp_pending',dict(edu=id,**x.model_dump()),'')
        from .main import finish_now
        finish_now(job)
        return {'job':job}
