import os
import uvicorn
if __name__=='__main__':
    os.environ['CODINO_MODE']='local'
    from . import db
    db.DATA=db.ROOT/'.codino'/'demo'
    from .setup_admin import setup
    setup(demo=True,ensure=True)
    from .main import app
    uvicorn.run(app,host='127.0.0.1',port=8000,proxy_headers=False)
