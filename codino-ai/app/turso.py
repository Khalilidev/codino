import base64, os
import httpx

URL=os.getenv('TURSO_DATABASE_URL','').strip()
TOKEN=os.getenv('TURSO_AUTH_TOKEN','').strip()
REMOTE=bool(URL)

class TursoError(Exception):
    pass

def endpoint(url):
    url=url.strip().rstrip('/')
    for old in ('libsql://','wss://','ws://'):
        if url.startswith(old):
            return 'https://'+url[len(old):]
    return url

_client=None
def client():
    global _client
    if _client is None:
        _client=httpx.Client(timeout=httpx.Timeout(30,connect=10),limits=httpx.Limits(max_connections=20,max_keepalive_connections=10))
    return _client

def encode(v):
    if v is None:
        return {'type':'null'}
    if isinstance(v,bool):
        return {'type':'integer','value':str(int(v))}
    if isinstance(v,int):
        return {'type':'integer','value':str(v)}
    if isinstance(v,float):
        return {'type':'float','value':v}
    if isinstance(v,(bytes,bytearray)):
        return {'type':'blob','base64':base64.b64encode(bytes(v)).decode()}
    return {'type':'text','value':str(v)}

def decode(cell):
    kind=cell.get('type')
    if kind=='null':
        return None
    if kind=='integer':
        return int(cell['value'])
    if kind=='float':
        return float(cell['value'])
    if kind=='blob':
        return base64.b64decode(cell.get('base64','')+'=' * (-len(cell.get('base64',''))%4))
    return cell.get('value')

def statement(sql,params=()):
    return {'type':'execute','stmt':{'sql':sql,'args':[encode(p) for p in params]}}

def rows(result):
    names=[c.get('name') for c in result.get('cols',[])]
    return [dict(zip(names,[decode(c) for c in row])) for row in result.get('rows',[])]

class Stream:
    def __init__(self):
        self.base=endpoint(URL)
        self.baton=None
        self.headers={'Authorization':'Bearer '+TOKEN,'Content-Type':'application/json'}

    def send(self,requests):
        try:
            r=client().post(self.base+'/v2/pipeline',json={'baton':self.baton,'requests':requests},headers=self.headers)
        except httpx.HTTPError as exc:
            raise TursoError('Database connection failed: '+type(exc).__name__)
        if r.status_code==401 or r.status_code==403:
            raise TursoError('Database rejected the token')
        if r.status_code!=200:
            raise TursoError('Database error HTTP %d'%r.status_code)
        data=r.json()
        self.baton=data.get('baton')
        if data.get('base_url'):
            self.base=endpoint(data['base_url'])
        out=[]
        for item in data.get('results',[]):
            if item.get('type')=='error':
                raise TursoError(item.get('error',{}).get('message','SQL error'))
            out.append(item.get('response',{}))
        return out

    def run(self,sql,params=(),extra=(),close=False):
        requests=[statement(s) for s in extra]+[statement(sql,params)]
        if close:
            requests.append({'type':'close'})
        results=self.send(requests)
        index=len(extra)
        result=results[index].get('result',{}) if len(results)>index else {}
        return rows(result)

def script(statements):
    stream=Stream()
    requests=[statement(s) for s in statements if s.strip()]
    if requests:
        requests.append({'type':'close'})
        stream.send(requests)

class Connection:
    def __init__(self,write):
        self.write=write
        self.stream=Stream()
        self.open=False

    def query(self,sql,params=()):
        if not self.write:
            return Stream().run(sql,params,close=True)
        if not self.open:
            self.open=True
            return self.stream.run(sql,params,extra=('PRAGMA foreign_keys=ON','BEGIN IMMEDIATE'))
        return self.stream.run(sql,params)

    def commit(self):
        if self.open:
            self.open=False
            self.stream.send([statement('COMMIT'),{'type':'close'}])

    def rollback(self):
        if self.open:
            self.open=False
            try:
                self.stream.send([statement('ROLLBACK'),{'type':'close'}])
            except TursoError:
                pass
