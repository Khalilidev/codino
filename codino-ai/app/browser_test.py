"""Optional isolated end-to-end browser smoke test. Never talks to live APIs."""
from playwright.sync_api import sync_playwright,expect
from fastapi.testclient import TestClient
from tempfile import TemporaryDirectory
from pathlib import Path
import os
from . import db,main,provider

def test():
    with TemporaryDirectory() as folder:
        root=Path(folder)
        db.DATA=root/'data'
        db.ENV=provider.ENV=root/'.env'
        provider.ROOT=root
        db.URL=''
        db.PROD=main.PROD=False
        main.COOKIE='demo'
        with db.db(True) as q:
            for stmt in db.SCHEMA.split(';'):q(stmt)
            q('INSERT INTO users(id,username,secret,admin) VALUES(?,?,?,1)',db.uid(),db.ADMIN,db.password('123456789'))
        with TestClient(main.app,base_url='http://localhost') as client,sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH') or None)
            p=browser.new_page(viewport={'width':1370,'height':840})
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            def intercept(route):
                req=route.request
                if not req.url.startswith('http://localhost/'):
                    return route.abort()
                r=client.request(req.method,req.url,headers=req.all_headers(),content=req.post_data_buffer)
                route.fulfill(status=r.status_code,headers=dict(r.headers),body=r.content)
            p.route('**/*',intercept)
            def go(path):p.goto('http://localhost'+path)
            go('/')
            expect(p.locator("#view")).not_to_be_empty()
            go("/#/path")
            expect(p.locator("#view")).to_contain_text("فلوچارت")
            go("/#/problem/dt-01")
            expect(p.locator("#view")).to_contain_text("سن به روز")
            result=p.evaluate("""async()=>await CodinoCode.runCode('py','print(int(input())+1)','4')""")
            assert result["stdout"].strip()=="5",result
            go("/admin")
            p.fill("#admin-login-form [name=login]",db.ADMIN)
            p.fill("#admin-login-form [name=password]","123456789")
            p.click("#admin-login-btn")
            p.click("[data-atab=questions]")
            expect(p.locator("#aq-list")).not_to_be_empty()
            p.click("#adm-logout")
            expect(p.locator("#admin-login-form")).to_be_visible()
            browser.close()
            assert not errors,errors

if __name__=="__main__":test()
