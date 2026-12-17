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
            expect(p.locator('.character .m-book')).to_be_visible()
            expect(p.locator('.demo-out b')).to_have_text('Codino',timeout=9000)
            p.click('#numberDemo')
            expect(p.locator('.demo-out b')).to_have_text('Odd',timeout=9000)
            p.fill('#demoN','8')
            expect(p.locator('.demo-out b')).to_have_text('Even')
            go('/admin')
            p.fill('[name=login]',db.ADMIN)
            p.fill('[name=password]','123456789')
            p.click('#login .btn-primary')
            p.on('dialog',lambda dialog:dialog.accept())
            p.check('#all')
            p.click('#publish')
            expect(p.locator('#groups .chip').first).to_have_text('منتشرشده')
            p.locator('#groups .box').filter(has_text='زوج یا فرد').locator('input').check()
            p.select_option('#destination','c5')
            p.click('#move')
            expect(p.locator('#groups h2').last).to_have_text('آرایه')
            p.click('a[href="#/compiler"]')
            expect(p.locator('#compilerForm')).to_be_visible()
            p.click('a[href="#/settings"]')
            p.click('#add')
            expect(p.locator('input[name=base]')).to_be_visible()
            p.click('#logout')
            p.wait_for_selector('#login')
            go('/#/register')
            p.fill('[name=login]','test-user')
            p.fill('[name=email]','example@example.org')
            p.fill('[name=password]','Oak#82Go')
            p.click('#login .btn-primary')
            p.wait_for_selector('.summary')
            p.click('a[data-nav=problems]')
            p.get_by_text('جمع دو عدد',exact=True).first.click()
            expect(p.locator('#title')).to_have_text('جمع دو عدد')
            for j,t in enumerate(['start','io','io','io','end']):
                p.click('[data-add='+t+']')
                if j==2:p.fill('textarea','input y')
                if j==3:p.fill('textarea','print x+y')
            for i in range(4):
                p.locator('.flow-node').nth(i).click()
                p.click('#btnConnectMode')
                p.locator('.flow-node').nth(i+1).click()
            p.click('#btnCheckRun')
            expect(p.locator('#result')).to_contain_text('5')
            p.click('#next')
            p.click('#submit')
            expect(p.locator('#result')).to_contain_text('ثبت شد')
            p.click('.back')
            expect(p.locator('.summary')).to_contain_text('۱ از ۷')
            p.click('a[data-nav=problems]')
            p.get_by_text('زوج یا فرد',exact=True).first.click()
            program='#include <iostream>\nusing namespace std;\nint main(){int n;cin>>n;cout<<n%2;return 0;}'
            p.fill('#source',program)
            p.fill('#inputCpp','11')
            p.click('#runCpp')
            expect(p.locator('#outputCpp')).to_have_text('1',timeout=8000)
            p.reload()
            expect(p.locator('#source')).to_have_value(program)
            p.set_viewport_size({'width':390,'height':844})
            go('/')
            p.wait_for_selector('#kodi')
            assert p.evaluate('document.body.scrollWidth')<=390
            assert not errors,errors
            browser.close()
            print('Browser smoke test OK')

if __name__=='__main__':
    test()
