"""Maintenance utilities for the persistent state volume."""
from pathlib import Path
import os, sqlite3, sys, tempfile, shutil
from .db import DATA, ENV, ROOT
from dotenv import dotenv_values

def seed():
    if ENV.is_file():
        print('Existing runtime .env preserved.')
        return
    raw=sys.stdin.buffer.read() or b'PROXY_URL=\n'
    if b'PROXY_URL' not in raw:
        raw+=b'\nPROXY_URL=\n'
    raw.decode('utf-8')
    os.umask(0o077)
    with ENV.open('xb') as f:
        f.write(raw)
    print('Initial .env created.')

def backup():
    src=DATA/'codino.db'
    if not src.exists():
        raise SystemExit('No production database')
    with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
        dest=Path(tmp)/'backup.db'
        a=sqlite3.connect(src)
        b=sqlite3.connect(dest)
        try:
            a.backup(b)
            if b.execute('PRAGMA integrity_check').fetchone()[0]!='ok':
                raise RuntimeError('SQLite check failed')
        finally:
            b.close()
            a.close()
        with dest.open('rb') as f:
            shutil.copyfileobj(f,sys.stdout.buffer)

if __name__=='__main__':
    {'seed':seed,'backup':backup}[sys.argv[1]]()
