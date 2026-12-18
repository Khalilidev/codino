import os
from cryptography.fernet import Fernet
from .db import ROOT,REMOTE

def cipher():
    key=os.getenv('CODINO_MASTER_KEY')
    if key:return Fernet(key.encode())
    if REMOTE:raise RuntimeError('CODINO_MASTER_KEY is required')
    path=ROOT/'.codino'/'vault.key'
    path.parent.mkdir(mode=0o700,exist_ok=True)
    if path.is_symlink():raise RuntimeError('Invalid key path')
    if not path.exists():
        try:
            with os.fdopen(os.open(path,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600),'wb') as file:
                file.write(Fernet.generate_key())
        except FileExistsError:pass
    return Fernet(path.read_bytes())

def lock(s):return 'enc:v1:'+cipher().encrypt(s.encode()).decode()
def unlock(s):return cipher().decrypt(s[7:].encode()).decode() if s.startswith('enc:v1:') else s
