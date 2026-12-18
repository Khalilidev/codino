"""SQLite-backed work queue. Claims expire on crashes, commits are fenced by attempt."""
import json,time,threading
from fastapi import HTTPException
from .db import db,category_name,is_flow,add,event
from . import provider,cpp
from .vault import lock,unlock

def put(q,id,user,status,data,fp):
    q('INSERT INTO jobs VALUES(?,?,?,?,?)',id,user,int(time.time()),status,'')
    q('INSERT INTO task(id,fingerprint,payload) VALUES(?,?,?)',id,fp,lock(json.dumps(data)))

def finish(q,j,status,detail,tokens=0):
    q('UPDATE jobs SET status=?,detail=? WHERE id=?',status,detail,j['id'])
    q("UPDATE task SET payload='',tokens=? WHERE id=?",tokens,j['id'])

def current(q,j):
    return q("SELECT id FROM jobs JOIN task USING(id) WHERE id=? AND tries=? AND status=?",j['id'],j['tries'],j['status'])

def process(j):
    ai=j['status']=='pending'
    usage=[]
    try:
        if j['tries']>2:raise ValueError('retry limit')
        data=json.loads(unlock(j['payload']))
        with db() as q:
            if not q('SELECT id FROM users WHERE id=? AND active=1 AND admin=?',j['owner'],int(ai)):raise ValueError()
            if not ai:
                cfg=cpp.config(q)
                if not cfg.base:raise ValueError()
                if 'edu' not in data:
                    item=q('SELECT * FROM questions WHERE id=? AND live=1 AND deleted=0 AND revision=?',data['id'],data['submission']['revision'])[0]
                    if is_flow(q,item['category']):raise ValueError()
        if not ai and 'edu' not in data:
            cpp.perform(j['id'],j['owner'],item,data['mode'],cfg,cpp.Submission(**data['submission']),j)
            return
        if ai:
            x=provider.Generate(**data['x'])
            rows=provider.generate(x,tag=data['tag'],flow=data['flow'],usage=usage)
        else:
            from .learning import evaluate
            result=evaluate(cfg,data)
            if result['status']!='AC':event('compiler',result['status'])
        with db(True) as q:
            if not current(q,j):return
            if not q('SELECT id FROM users WHERE id=? AND active=1 AND admin=?',j['owner'],int(ai)):raise ValueError()
            if ai:
                if category_name(q,x.category)!=data['tag'] or is_flow(q,x.category)!=data['flow']:raise ValueError()
                ids=[add(q,item,'ai') for item in rows]
                finish(q,j,'ready',json.dumps(ids),sum(usage))
            else:
                from .learning import check,save
                check(q,data['edu'],data['revision'])
                if result['status']=='AC':save(q,j['owner'],'solved:'+data['edu'],int(time.time()))
                finish(q,j,'cpp_done',json.dumps(result))
    except Exception as exc:
        event('generation' if ai else 'compiler',type(exc).__name__)
        msg=exc.detail if isinstance(exc,HTTPException) else 'پردازش ناموفق بود. نسخه یا تنظیمات سرویس را بررسی کنید.'
        with db(True) as q:
            if current(q,j):finish(q,j,'failed' if ai else 'cpp_done',msg if ai else json.dumps(dict(ok=False,status='IE',error=msg)),sum(usage))

def run_now(job):
    with db(True) as q:
        rows=q("SELECT * FROM jobs JOIN task USING(id) WHERE id=? AND status IN ('pending','cpp_pending')",job)
        if not rows or not current(q,rows[0]):return
        j=rows[0]
        j['tries']+=1
        q('UPDATE task SET tries=? WHERE id=?',j['tries'],j['id'])
        q('UPDATE jobs SET detail=? WHERE id=?',str(int(time.time())+185),j['id'])
    process(j)

def start():
    stop=threading.Event()
    with db(True) as q:
        q("UPDATE jobs SET status='failed',detail='Interrupted' WHERE status='pending' AND id NOT IN (SELECT id FROM task)")
        q("""UPDATE jobs SET status='cpp_done',detail='{"status":"IE","error":"Interrupted"}' WHERE status='cpp_pending' AND id NOT IN (SELECT id FROM task)""")
    def loop():
        while not stop.is_set():
            try:
                now=int(time.time())
                with db() as q:
                    rows=q("SELECT * FROM jobs JOIN task USING(id) WHERE status IN ('pending','cpp_pending') AND (detail='' OR CAST(detail AS INTEGER)<?) ORDER BY created LIMIT 1",now)
                if not rows:
                    stop.wait(.4)
                    continue
                j=rows[0]
                with db(True) as q:
                    if not current(q,j):continue
                    j['tries']+=1
                    q('UPDATE task SET tries=? WHERE id=?',j['tries'],j['id'])
                    q('UPDATE jobs SET detail=? WHERE id=?',str(now+185),j['id'])
                process(j)
            except Exception as exc:
                event('queue',type(exc).__name__)
                stop.wait(1)
    workers=[threading.Thread(target=loop,daemon=True) for _ in range(3)]
    for t in workers:t.start()
    def close():
        stop.set()
        for t in workers:t.join(1)
    return close
