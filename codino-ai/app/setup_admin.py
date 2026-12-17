from getpass import getpass
import sys
from .db import ADMIN, db, password, strong, uid, SCHEMA, PROD, init

def setup(demo=False,ensure=False):
    if demo and PROD:
        raise SystemExit('Local demo only.')
    with db(True) as q:
        for stmt in SCHEMA.split(';'):
            q(stmt)
        exists=bool(q('SELECT id FROM users WHERE admin=1 AND username=?',ADMIN))
    if ensure and exists:
        init()
        return
    if demo and exists:
        raise SystemExit('Demo reset refused.')
    raw='123456789' if demo else getpass('New owner password (12-128 characters): ')
    if not demo and (not strong(raw,admin=True) or raw!=getpass('Repeat: ')):
        raise SystemExit('Weak or mismatched password')
    with db(True) as q:
        if exists:
            q('UPDATE users SET secret=?,active=1 WHERE admin=1 AND username=?',password(raw),ADMIN)
            q('DELETE FROM sessions WHERE owner IN (SELECT id FROM users WHERE username=?)',ADMIN)
        else:
            q('INSERT INTO users(id,username,secret,admin) VALUES(?,?,?,1)',uid(),ADMIN,password(raw))
    init()
    print('Ready: /admin')

if __name__=='__main__':
    setup(ensure='--ensure' in sys.argv)
