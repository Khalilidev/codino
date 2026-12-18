"""Codino operations, run in the project root. Requires only Python's standard library."""
import argparse, json, os, re, shutil, sqlite3, subprocess, sys, tempfile, venv
from pathlib import Path
from datetime import datetime

ROOT=Path(__file__).resolve().parent
SERVICE=ROOT/'codino-ai'
CONF=ROOT/'codino-deploy.conf'
DOCKER=['docker','compose','--project-name','codino','--env-file',str(CONF),'-f','compose.codino.yaml']

def write(path,data):
    if path.is_symlink():
        raise SystemExit(f'Refusing symlink {path}')
    with tempfile.NamedTemporaryFile('w',dir=path.parent,encoding='utf8',delete=False) as f:
        f.write(data)
    os.replace(f.name,path)

def domain(value):
    value=value.strip().lower().removeprefix('https://').rstrip('/')
    if not re.fullmatch(r'(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}',value):
        raise SystemExit('Use an HTTPS hostname without a path, e.g. learn.example.org')
    return value

def configure(site,api=None):
    site=domain(site)
    host=domain(api) if api else site
    if api and host==site:
        raise SystemExit('For a single host omit --api')
    rules=[{'source':'/admin','destination':'/index.html'},
           {'source':'/studio/:id','destination':'/studio.html'}]
    if api:
        rules.insert(0,{'source':'/api/:path*','destination':'https://'+host+'/api/:path*'})
    headers=[{'source':'/((?!js/python-worker.js).*)','headers':[
        {'key':'X-Content-Type-Options','value':'nosniff'},
        {'key':'Referrer-Policy','value':'same-origin'},
        {'key':'Content-Security-Policy','value':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'"}]},
        {'source':'/js/python-worker.js','headers':[{'key':'Content-Security-Policy','value':"default-src 'none'; script-src 'self' 'unsafe-eval'; connect-src 'none'"}]},
        {'source':'/api/:path*','headers':[{'key':'Cache-Control','value':'private, no-store'}]}]
    config={'$schema':'https://openapi.vercel.sh/vercel.json','outputDirectory':'Codino','rewrites':rules,'headers':headers}
    write(ROOT/'vercel.json',json.dumps(config,indent=2)+'\n')
    write(CONF,f'CODINO_SITE=https://{site}\nCODINO_HOST={host}\n')
    print(f'Site: https://{site}  API: https://{host}  Admin: https://{site}/admin')

def compose(*args,**kw):
    return subprocess.run(DOCKER+list(args),cwd=ROOT,check=True,**kw)

def local(mode):
    base=ROOT/'.venv-codino'
    python=base/('Scripts/python.exe' if os.name=='nt' else 'bin/python')
    if not python.is_file():
        venv.create(base,with_pip=True)
    req=SERVICE/'requirements.txt'
    installed=base/'codino-installed.txt'
    if not installed.exists() or installed.read_bytes()!=req.read_bytes():
        subprocess.run([str(python),'-m','pip','install','-r',str(req)],check=True)
        installed.write_bytes(req.read_bytes())
    if mode=='serve':
        config=dict(line.split('=',1) for line in CONF.read_text().splitlines() if '=' in line)
        env=dict(os.environ,CODINO_MODE='production',CODINO_ORIGIN=config['CODINO_SITE'])
        subprocess.run([str(python),'-m','app.setup_admin','--ensure'],cwd=SERVICE,env=env,check=True)
        subprocess.run([str(python),'-m','uvicorn','app.main:app','--host','127.0.0.1','--port','8000','--workers','1'],cwd=SERVICE,env=env,check=True)
    else:
        subprocess.run([str(python),'-m','app.'+mode],cwd=SERVICE,check=True)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command',choices=['configure','serve','local','test','up','status','logs','stop','backup','reset-owner'])
    parser.add_argument('--site')
    parser.add_argument('--api')
    a=parser.parse_args()
    if a.command=='configure':
        return configure(a.site or input('Public site hostname: '),a.api)
    if a.command in ('local','test'):
        return local('local' if a.command=='local' else 'selftest')
    if not CONF.exists():
        raise SystemExit('Run python codino.py configure --site SITE [--api BACKEND] first.')
    if a.command=='serve':return local('serve')
    if not shutil.which('docker'):
        raise SystemExit('Install Docker with Compose v2 first.')
    if a.command=='up':
        compose('config','--quiet')
        compose('build','app')
        env=ROOT/'.env'
        raw=env.read_bytes() if env.exists() else b'PROXY_URL=\n'
        compose('run','--rm','-T','--no-deps','app','python','-m','app.ops','seed',input=raw)
        compose('run','--rm','--no-deps','app','python','-m','app.setup_admin','--ensure')
        compose('up','-d','--wait','--wait-timeout','150')
        compose('ps')
    elif a.command=='reset-owner':
        compose('run','--rm','--no-deps','app','python','-m','app.setup_admin')
    elif a.command=='status':
        compose('ps')
    elif a.command=='logs':
        compose('logs','--tail','100')
    elif a.command=='stop':
        compose('stop')
    elif a.command=='backup':
        folder=ROOT/'.codino-backups'
        folder.mkdir(mode=0o700,exist_ok=True)
        dest=folder/('sqlite-'+datetime.now().strftime('%Y%m%d-%H%M%S-%f')+'.db')
        with tempfile.NamedTemporaryFile(dir=folder,delete=False) as f:
            compose('exec','-T','app','python','-m','app.ops','backup',stdout=f)
        conn=sqlite3.connect(f.name)
        try:
            if conn.execute('PRAGMA integrity_check').fetchone()[0]!='ok' or not conn.execute('SELECT count(*) FROM users').fetchone()[0]:
                raise SystemExit('Backup failed')
        finally:
            conn.close()
        os.replace(f.name,dest)
        print(dest)

if __name__=='__main__':
    try:main()
    except subprocess.CalledProcessError as exc:sys.exit(exc.returncode)
