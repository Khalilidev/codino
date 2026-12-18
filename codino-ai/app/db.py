import hashlib, hmac, json, os, secrets, sqlite3, time
from contextlib import contextmanager
from pathlib import Path
from dotenv import dotenv_values
from fastapi import HTTPException
from .engine import Question
from . import turso

SERVERLESS=bool(os.environ.get('VERCEL'))
REMOTE=turso.REMOTE
PROJECT=Path(__file__).resolve().parents[2]
ROOT=Path(os.environ.get('CODINO_HOME') or ('/tmp/codino' if SERVERLESS else PROJECT)).resolve()
ROOT.mkdir(parents=True,exist_ok=True)
ENV=ROOT/'.env'
DATA=ROOT/'.codino'
def setting(name,default=''):
    return os.getenv(name) or dotenv_values(ENV,interpolate=False).get(name) or default

URL=''
PROD=setting('CODINO_MODE','production')!='local'
ADMIN='narges-aliasghar'
def uid():
    return secrets.token_hex(12)

def password(raw,salt=None):
    salt=salt or secrets.token_hex(16)
    return salt+':'+hashlib.pbkdf2_hmac('sha256',raw.encode(),bytes.fromhex(salt),600000).hex()

def verify(raw,stored):
    return hmac.compare_digest(password(raw,stored.split(':')[0]),stored)

@contextmanager
def remote(write=False):
    conn=turso.Connection(write)
    def sql(query,*params):
        return conn.query(query,params)
    try:
        yield sql
        conn.commit()
    except BaseException:
        conn.rollback()
        raise

@contextmanager
def db(write=False):
    if REMOTE:
        with remote(write) as sql:
            yield sql
        return
    DATA.mkdir(mode=0o700,parents=True,exist_ok=True)
    conn=sqlite3.connect(DATA/'codino.db',timeout=10)
    conn.row_factory=sqlite3.Row
    conn.execute('PRAGMA foreign_keys=ON')
    conn.execute('BEGIN IMMEDIATE' if write else 'BEGIN')
    def sql(query,*params):
        cursor=conn.execute(query,params)
        return [dict(x) for x in cursor.fetchall()] if cursor.description else []
    try:
        yield sql
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

CATEGORIES=['فلوچارت','انواع داده','ورودی و خروجی','دستورات شرطی','دستورات حلقه','آرایه','توابع','ارسال داده به توابع','توابع بازگشتی','اشاره‌گرها','ساختارها']
SCHEMA="""
CREATE TABLE IF NOT EXISTS meta (keyname TEXT PRIMARY KEY,val TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL,email TEXT UNIQUE, secret TEXT NOT NULL,admin INTEGER DEFAULT 0,active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY,owner TEXT REFERENCES users(id) ON DELETE CASCADE,created BIGINT,status TEXT,detail TEXT);
CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, owner TEXT REFERENCES users(id) ON DELETE CASCADE, expires BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS attempts (bucket TEXT PRIMARY KEY, hits INTEGER, expires BIGINT);
CREATE TABLE IF NOT EXISTS categories (id TEXT PRIMARY KEY,name TEXT UNIQUE NOT NULL, position INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS questions (id TEXT PRIMARY KEY,title TEXT NOT NULL,body TEXT NOT NULL,level TEXT,category TEXT REFERENCES categories(id),cases TEXT NOT NULL,created BIGINT,origin TEXT,live INTEGER DEFAULT 0,revision INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS solved (owner TEXT REFERENCES users(id) ON DELETE CASCADE,question TEXT REFERENCES questions(id) ON DELETE CASCADE,stamp BIGINT,PRIMARY KEY(owner,question));
CREATE INDEX IF NOT EXISTS solved_q ON solved(question);
CREATE INDEX IF NOT EXISTS questions_cat ON questions(category);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(owner)
"""
def check_category(q,c):
    if not q('SELECT id FROM categories WHERE id=?',c):
        raise HTTPException(409,'دسته وجود ندارد.')

def add(q,item,origin):
    check_category(q,item.category)
    key=uid()
    q('INSERT INTO questions(id,title,body,level,category,cases,created,origin) VALUES(?,?,?,?,?,?,?,?)',
      key,item.title,item.body,item.level,item.category,json.dumps(item.model_dump()['cases']),int(time.time()),origin)
    return key

SCHEMA_VERSION='19'

def create_owner(q):
    raw=os.getenv('CODINO_OWNER_PASSWORD','')
    if not raw:
        raise RuntimeError('Set CODINO_OWNER_PASSWORD (12-128 characters) before the first start')
    if not strong(raw,admin=True):
        raise RuntimeError('CODINO_OWNER_PASSWORD is too weak or shorter than 12 characters')
    q('INSERT INTO users(id,username,secret,admin) VALUES(?,?,?,1)',uid(),ADMIN,password(raw))

def init():
    DATA.mkdir(mode=0o700,parents=True,exist_ok=True)
    for path in DATA.glob('events-????-??-??.log'):
        try:
            if path.stat().st_mtime<time.time()-30*86400:path.unlink()
        except OSError:pass
    if REMOTE:
        if not os.getenv('TURSO_AUTH_TOKEN'):
            raise RuntimeError('Set TURSO_AUTH_TOKEN')
        if not os.getenv('CODINO_MASTER_KEY'):
            raise RuntimeError('Set CODINO_MASTER_KEY')
        try:
            with db() as q:
                marker=q("SELECT val FROM meta WHERE keyname='ready'")
        except turso.TursoError:
            marker=[]
        if marker and marker[0]['val']==SCHEMA_VERSION:
            return
    else:
        conn=sqlite3.connect(DATA/'codino.db',timeout=10)
        try:
            conn.execute('PRAGMA journal_mode=WAL')
        finally:
            conn.close()
    if REMOTE:
        turso.script([x for x in SCHEMA.split(';')])
    with db(True) as q:
        if not REMOTE:
            for stmt in SCHEMA.split(';'):
                q(stmt)
        version=q("SELECT val FROM meta WHERE keyname='schema'")
        if not version:
            q("INSERT INTO meta VALUES('schema','1')")
            for i,name in enumerate(CATEGORIES):
                q('INSERT INTO categories VALUES(?,?,?)','c'+str(i),name,i)
            for item in json.loads(Path(__file__).with_name('seed.json').read_text('utf8')):
                add(q,Question(**item),'seed')
        elif version[0]['val']!='1':
            raise RuntimeError('Unsupported database schema')
        upgrade(q)
        admins=q('SELECT secret FROM users WHERE admin=1 AND username=? AND active=1',ADMIN)
        if not admins and REMOTE:
            create_owner(q)
            admins=q('SELECT secret FROM users WHERE admin=1 AND username=? AND active=1',ADMIN)
        if not admins:
            raise RuntimeError('Run python -m app.setup_admin first')
        if PROD and verify('123456789',admins[0]['secret']):
            raise RuntimeError('Replace demo password before production')
        if REMOTE:
            q("INSERT INTO meta VALUES('ready',?) ON CONFLICT(keyname) DO UPDATE SET val=excluded.val",SCHEMA_VERSION)

def strong(s, *, admin=False):
    minimum=12 if admin else 8
    common={'12345678','123456789','1234567890','123456789012','123456789012345',
            'password','password1','password123','password123456789','qwertyui','qwerty123','narges-aliasghar'}
    return minimum<=len(s)<=128 and len(set(s.strip()))>1 and s.strip().casefold() not in common

def limit(bucket,maximum,seconds):
    now=int(time.time())
    with db(True) as q:
        q('DELETE FROM attempts WHERE expires<=?',now)
        row=q('SELECT hits FROM attempts WHERE bucket=?',bucket)
        if row and row[0]['hits']>=maximum:
            raise HTTPException(429,'تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.')
        q('INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=attempts.hits+1',bucket,now+seconds)

def flow_name(name):
    normalized=''.join(c for c in name.lower() if c.isalnum())
    return 'فلوچارت' in normalized or 'flowchart' in normalized

def category_name(q,id):
    rows=q('SELECT name FROM categories WHERE id=?',id)
    if not rows:
        raise HTTPException(409,'دسته پیدا نشد.')
    return rows[0]['name']

def is_flow(q,id):
    check_category(q,id)
    return q('SELECT mode FROM categories WHERE id=?',id)[0]['mode']=='flow'

def event(action,kind):
    import logging
    logging.getLogger('uvicorn.error').warning('codino action=%s status=%s',action,kind)
    try:
        stamp=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())
        path=DATA/('events-'+stamp[:10]+'.log')
        if DATA.exists() and not path.is_symlink() and (not path.exists() or path.stat().st_size<4194304):
            with path.open('a',encoding='utf8') as f:
                f.write(json.dumps(dict(time=stamp,action=action,status=kind))+'\n')
    except OSError:pass

def upgrade(q):
    if not any(x['name']=='mode' for x in q('PRAGMA table_info(categories)')):
        q("ALTER TABLE categories ADD COLUMN mode TEXT DEFAULT 'cpp'")
        for c in q('SELECT * FROM categories'):
            if flow_name(c['name']):q("UPDATE categories SET mode='flow' WHERE id=?",c['id'])
        q('ALTER TABLE questions ADD COLUMN deleted INTEGER DEFAULT 0')
        q('ALTER TABLE questions ADD COLUMN version INTEGER DEFAULT 1')
    for sql in """
    CREATE TABLE IF NOT EXISTS catalog(id TEXT PRIMARY KEY, payload TEXT, patch TEXT DEFAULT '{}', hidden INTEGER DEFAULT 0, deleted INTEGER DEFAULT 0, version INTEGER DEFAULT 1);
    CREATE TABLE IF NOT EXISTS history(id TEXT,version INTEGER,stamp INTEGER,snapshot TEXT,PRIMARY KEY(id,version));
    CREATE TABLE IF NOT EXISTS progress(owner TEXT REFERENCES users(id) ON DELETE CASCADE, key TEXT,value TEXT,PRIMARY KEY(owner,key));
    CREATE TABLE IF NOT EXISTS task(id TEXT PRIMARY KEY REFERENCES jobs(id) ON DELETE CASCADE, fingerprint TEXT, payload TEXT, tries INTEGER DEFAULT 0,tokens INTEGER DEFAULT 0);
    CREATE INDEX IF NOT EXISTS task_fp ON task(fingerprint);
    CREATE TABLE IF NOT EXISTS receipts(owner TEXT REFERENCES users(id) ON DELETE CASCADE,key TEXT,stamp INTEGER,result TEXT,PRIMARY KEY(owner,key))
    """.split(';'):
        if sql.strip():q(sql)
    if not q('SELECT id FROM catalog LIMIT 1'):
        for x in json.loads(Path(__file__).with_name('catalog.json').read_text('utf8')):
            q('INSERT INTO catalog(id,payload) VALUES(?,?)',x['id'],json.dumps(x,ensure_ascii=False))
    q('DELETE FROM sessions WHERE expires<=?',int(time.time()))

def archive(q,table,row):
    q('INSERT INTO history VALUES(?,?,?,?)',row['id'],row['version'],int(time.time()),json.dumps(row,ensure_ascii=False))
    q('UPDATE '+table+' SET version=version+1 WHERE id=?',row['id'])
