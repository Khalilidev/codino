"""Run against a disposable database and simulated provider, never production data."""
import os, tempfile, json, unittest, sys
from pathlib import Path
from unittest.mock import patch
from fastapi.testclient import TestClient
import httpx
from . import db, provider, main
from .engine import Diagram, Program

def graph(rows,edges=None):
    return dict(revision=1,nodes=[dict(id=str(i),type=t,text=s) for i,(t,s) in enumerate(rows)],
        edges=[{'from':str(a),'to':str(b),'label':l} for a,b,l in (edges or [(i,i+1,'') for i in range(len(rows)-1)])])

class EngineTests(unittest.TestCase):
    def test_loop(self):
        g=graph([('start',''),('io','input n'),('process','s = 0'),('decision','n > 0'),
                 ('process','s = s+n'),('process','n = n-1'),('io','print s'),('end','')],
                 [(0,1,''),(1,2,''),(2,3,''),(3,4,'بله'),(3,6,'خیر'),(4,5,''),(5,3,''),(6,7,'')])
        code=Program(Diagram(**g))
        self.assertEqual(code.run([10])['outputs'],[55])
        self.assertEqual(code.run([0])['outputs'],[0])
        with self.assertRaises(ValueError):code.run([10000])
        with self.assertRaises(ValueError):code.run([])
        g['edges'][4]['label']='بله'
        with self.assertRaises(ValueError):Program(Diagram(**g))

    def test_expressions(self):
        for expr in ('1/0','foo','abs(1)','2**50','[0]','"s"*10000','x.y'):
            with self.assertRaises(ValueError):
                Program(Diagram(**graph([('start',''),('io','print '+expr),('end','')]))).run([])
        p=Program(Diagram(**graph([('start',''),('io','print "زوج"'),('end','')])))
        self.assertEqual(p.run([])['outputs'],['زوج'])

class ServiceTests(unittest.TestCase):
    def setUp(self):
        d=tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        root=Path(d.name)
        for module,attrs in [(db,dict(URL='',DATA=root/'db',PROD=False,ENV=root/'.env')),
                             (main,dict(PROD=False,COOKIE='test')),
                             (provider,dict(ROOT=root,ENV=root/'.env'))]:
            patcher=patch.multiple(module,**attrs)
            patcher.start()
            self.addCleanup(patcher.stop)
        with db.db(True) as q:
            for stmt in db.SCHEMA.split(';'):q(stmt)
            q('INSERT INTO users(id,username,secret,admin) VALUES(?,?,?,1)',db.uid(),db.ADMIN,db.password('123456789'))
        self.client=TestClient(main.app)
        self.client.__enter__()
        self.addCleanup(self.client.__exit__,None,None,None)
        self.client.headers.update({'X-Codino':'1'})
        self.auth={'login':db.ADMIN,'password':'123456789'}

    def post(self,path,data):
        r=self.client.post('/api/'+path,json=data)
        self.assertEqual(r.status_code,200,r.text[:240])
        return r.json()

    def test_student_admin(self):
        c=self.client
        self.assertEqual(c.get('/api/admin').status_code,403)
        self.assertEqual(c.get('/api/state').json()['items'],[])
        self.assertEqual(c.post('/api/auth/login',json=self.auth).status_code,401)
        self.post('auth/admin',self.auth)
        items=c.get('/api/admin').json()['items']
        self.assertEqual(len(items),7)
        item=next(i for i in items if i['title']=='جمع دو عدد')
        self.post('admin/category/new',{'name':'فلوچارت آزمایش'})
        cat=c.get('/api/admin').json()['cats'][-1]['id']
        bulk={'ids':[i['id'] for i in items],'action':'publish','category':cat}
        self.post('admin/bulk',bulk)
        self.assertEqual(c.delete('/api/admin/category/'+cat).status_code,409)
        self.post('logout',{})
        login=dict(login='test-user',password='An unusual passphrase 8404',email='test@example.com')
        for bad in [dict(password='123'),dict(login='۱۲۳'),dict(email='wrong'),dict(login=db.ADMIN)]:
            self.assertEqual(c.post('/api/auth/register',json=login|bad).status_code,422)
        self.post('auth/register',login)
        self.assertEqual(c.get('/api/admin/settings').status_code,403)
        state=c.get('/api/state').json()
        self.assertEqual(len(state['items']),7)
        self.assertEqual(state['solved'],[])
        self.assertNotIn('cases',state['items'][0])
        path='exercise/'+item['id']
        self.assertNotIn('cases',c.get('/api/'+path).json())
        g=graph([('start',''),('io','input a'),('io','input b'),('io','print 5'),('end','')])
        self.assertFalse(self.post(path+'/submit',g)['passed'])
        g['nodes'][3]['text']='print a+b'
        self.assertEqual(self.post(path+'/run',g|{'inputs':[2,7]})['outputs'],[9])
        self.assertEqual(c.get('/api/state').json()['solved'],[])
        for i in range(2): self.assertTrue(self.post(path+'/submit',g)['passed'])
        for name in (login['email'],login['login']):
            self.post('logout',{})
            self.post('auth/login',dict(login=name,password=login['password']))
            self.assertEqual(c.get('/api/state').json()['solved'],[item['id']])
        self.post('auth/admin',self.auth)
        self.post('admin/question/'+item['id'],item|dict(body='صورت سؤال ویرایش شده'))
        self.assertEqual(c.get('/api/admin').json()['users'][0]['done'],0)
        self.post('admin/user/'+state['user']['id']+'/toggle',{})
        self.assertEqual(c.post('/api/auth/login',json=login).status_code,401)
        self.post('admin/bulk',bulk|dict(action='delete'))
        self.assertEqual(c.delete('/api/admin/category/'+cat).status_code,200)

    def test_password_lengths(self):
        student=dict(login='silver89',email='silver@example.org',password='Oak#82Go')
        c=self.client
        for bad in ('Oak#82G','12345678','password','x'*129):
            self.assertEqual(c.post('/api/auth/register',json=student|{'password':bad}).status_code,422)
        self.post('auth/register',student)
        self.post('logout',{})
        self.post('auth/login',student)
        self.post('auth/admin',self.auth)
        manager=dict(login='violet',password='NiceRose#563')
        self.assertEqual(c.post('/api/admin/managers',json=manager|{'password':'NiceRose#56'}).status_code,422)
        self.post('admin/managers',manager)
        self.post('auth/admin',manager)
        self.post('admin/password',{'current':manager['password'],'new':'MarineDay#71'})
        self.post('auth/admin',manager|{'password':'MarineDay#71'})

    def test_managers(self):
        c=self.client
        self.post('auth/admin',self.auth)
        login=dict(login='new-admin',password='my new manager phrase 123')
        self.post('admin/managers',login)
        mid=c.get('/api/admin').json()['managers'][0]['id']
        self.post('auth/admin',login)
        self.assertFalse(c.get('/api/admin').json()['owner'])
        self.assertEqual(c.post('/api/admin/managers',json=login).status_code,403)
        self.assertEqual(c.post('/api/admin/settings',json={'profiles':[]}).status_code,403)
        self.post('admin/password',{'current':login['password'],'new':'a replacement phrase 42'})
        self.assertEqual(c.get('/api/admin').status_code,403)
        login['password']='a replacement phrase 42'
        self.post('auth/admin',login)
        self.post('auth/admin',self.auth)
        self.post('admin/managers/'+mid+'/toggle',{})
        self.assertEqual(c.post('/api/auth/admin',json=login).status_code,401)
        self.post('admin/managers/'+mid+'/delete',{})
        self.assertFalse(c.get('/api/admin').json()['managers'])

    def test_scenario_and_compact_list(self):
        c=self.client
        self.post('auth/admin',self.auth)
        summary=c.get('/api/admin?compact=true').json()['items'][0]
        self.assertNotIn('cases',summary)
        self.assertNotIn('body',summary)
        self.assertEqual(set(c.get('/api/state?session_only=true').json()),{'user'})
        path='/api/admin/question/'+summary['id']
        item=c.get(path).json()
        profiles=self.post('admin/settings',{'profiles':[dict(name='example',key='test',base='https://example.org/v1',model='mock')]})
        params=dict(profile=profiles['profiles'][0]['id'],query='شرط و حلقه',category='c0',count=1)
        story='مسئول یک کتابخانه می‌خواهد با بررسی داده‌های امانت دربارهٔ تعداد کتاب‌های مورد نیاز تصمیم بگیرد.'
        with patch.object(provider,'validate_url'),patch.object(httpx.Client,'stream') as stream:
            reply=stream.return_value.__enter__.return_value
            reply.status_code=200
            def batch(x,rows):
                raw=json.dumps({'questions':rows})
                reply.iter_bytes.return_value=[json.dumps({'choices':[{'message':{'content':raw}}]}).encode()]
                job=self.post('admin/ai/generate',x)['job']
                return c.get('/api/admin/jobs/'+job).json()['status']
            self.assertEqual(batch(params,[item]),'ready')
            self.assertNotIn('SCENARIO MODE',stream.call_args.kwargs['json']['messages'][0]['content'])
            self.assertEqual(batch(params|dict(scenario=True),[item|dict(scenario=story)]),'ready')
            self.assertIn('SCENARIO MODE',stream.call_args.kwargs['json']['messages'][0]['content'])
            self.assertEqual(batch(params|dict(scenario=True,count=2),[item|dict(scenario=story),item]),'failed')
            created=[x for x in c.get('/api/admin').json()['items'] if x['origin']=='ai']
            self.assertEqual(len(created),2)
            self.assertTrue(any(x['body'].startswith(story) for x in created))
            self.assertFalse(any(x['live'] for x in created))
        self.post('logout',{})
        self.assertEqual(c.get(path).status_code,403)

    def test_cpp_workshop(self):
        from . import cpp
        c=self.client
        self.post('auth/admin',self.auth)
        self.assertTrue(db.flow_name('فلو چارت مقدماتی'))
        self.assertTrue(db.flow_name('Flowchart'))
        self.assertFalse(db.flow_name('آرایه'))
        item=next(i for i in c.get('/api/admin').json()['items'] if i['title']=='جمع دو عدد')
        ident=item['id']
        self.post('admin/bulk',dict(action='publish',category='c5',ids=[ident]))
        login=dict(login='cpp-student',email='code@example.com',password='Example test password 893')
        self.post('auth/register',login)
        path='/api/exercise/'+ident
        self.assertEqual(c.get(path).json()['mode'],'cpp')
        self.assertFalse(c.get(path).json()['remote'])
        self.assertEqual(c.get('/api/admin/compiler').status_code,403)
        self.assertEqual(c.post(path+'/submit',json=graph([('start',''),('end','')])).status_code,409)
        code=dict(revision=item['revision'],code='int main(){}',stdin='2 3')
        self.assertEqual(c.post('/api/cpp/'+ident+'/run',json=code).status_code,409)
        self.post('auth/admin',self.auth)
        settings=dict(base='https://example.org/v1',auth='token',token='secret-example')
        self.assertNotIn(settings['token'],str(self.post('admin/compiler',settings)))
        self.assertNotIn(settings['token'],c.get('/api/admin/compiler').text)
        self.post('auth/login',login)
        self.assertTrue(c.get(path).json()['remote'])
        def execute(mode):
            job=self.post('cpp/'+ident+'/'+mode,code)['job']
            return c.get('/api/cpp-result/'+job).json()
        with patch.object(cpp,'validate_url'),patch.object(cpp.time,'sleep'),patch.object(cpp,'request') as req:
            def response(val):
                return [{'token':'abc'},{'status':{'id':3},'stdout':cpp.encoded(str(val))}]
            req.side_effect=response(5)
            self.assertEqual(execute('run')['stdout'],'5')
            self.assertFalse(c.get('/api/state').json()['solved'])
            req.side_effect=response(1000)
            self.assertFalse(execute('submit')['ok'])
            self.assertFalse(c.get('/api/state').json()['solved'])
            req.side_effect=[part for case in item['cases'] for part in response(case['outputs'][0])]
            self.assertTrue(execute('submit')['passed'])
            self.assertEqual(c.get('/api/state').json()['solved'],[ident])
        self.post('auth/admin',self.auth)
        self.post('admin/compiler',{'clear':True})
        self.post('admin/bulk',dict(action='move',category='c0',ids=[ident]))
        self.post('auth/login',login)
        self.assertEqual(c.get(path).json()['mode'],'flow')
        self.assertEqual(c.post('/api/cpp/'+ident+'/submit',json=code).status_code,409)

    def test_cpp_prompt(self):
        g=provider.Generate(profile='1',query='تمرین',category='c5',count=1,scenario=True)
        with patch.object(provider,'read',return_value=([dict(id='1',base='https://example.org',model='test',key='demo')],'')),patch.object(provider,'validate_url'),patch.object(httpx.Client,'stream') as stream:
            stream.return_value.__enter__.return_value.status_code=429
            with self.assertRaises(main.HTTPException):
                provider.generate(g,tag='آرایه')
            messages=stream.call_args.kwargs['json']['messages']
            self.assertIn('C++',messages[0]['content'])
            self.assertIn('SCENARIO MODE',messages[0]['content'])
            self.assertIn('آرایه',messages[1]['content'])

    def test_provider(self):
        self.post('auth/admin',self.auth)
        data=dict(profiles=[dict(name='test',key='test-key',base='https://example.com/v1',model='some-model')])
        r=self.post('admin/settings',data)
        self.assertNotIn('test-key',str(r))
        self.assertTrue(db.ENV.exists())
        with db.ENV.open('a') as f:f.write('OTHER=ok\n')
        self.post('admin/settings',r|dict(proxy='http://localhost:9000'))
        self.assertEqual(provider.read()[0][0]['key'],'test-key')
        self.assertEqual(provider.read()[1],'http://localhost:9000')
        x=dict(profile=r['profiles'][0]['id'],query='test',category='c0',count=1)
        sample=self.client.get('/api/admin').json()['items'][0]
        raw=json.dumps({'questions':[sample]})
        with patch.object(provider,'validate_url'),patch.object(httpx.Client,'stream') as stream:
            reply=stream.return_value.__enter__.return_value
            reply.status_code=200
            reply.iter_bytes.return_value=[json.dumps({'choices':[{'message':{'content':raw}}]}).encode()]
            job=self.post('admin/ai/generate',x)['job']
            self.assertEqual(self.client.get('/api/admin/jobs/'+job).json()['status'],'ready')
            self.assertFalse(self.client.get('/api/state').json()['items'])
            for code in [401,429,503]:
                reply.status_code=code
                self.assertIn(str(code),self.client.post('/api/admin/ai/test',json=x).text)
            stream.side_effect=httpx.ReadTimeout('timeout')
            self.assertEqual(self.client.post('/api/admin/ai/test',json=x).status_code,504)
        self.post('admin/settings',dict(profiles=[],clear_proxy=True))
        self.assertNotIn('test-key',db.ENV.read_text())
        self.assertIn('OTHER=ok',db.ENV.read_text())

if __name__=='__main__':
    unittest.main(verbosity=2)
