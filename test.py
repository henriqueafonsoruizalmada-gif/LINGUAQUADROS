"""Run against the local server or set URL to the published Pages address."""
import os
from playwright.sync_api import sync_playwright
from build import compile_catalog, validate

books=compile_catalog()
validate(books)
url=os.getenv('URL','http://localhost:8071/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=browser.new_page(viewport={'width':390,'height':844})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.set_default_timeout(6000)
    p.goto(url,timeout=60000)
    p.wait_for_selector('.card')
    def level(key):
        p.click(f'[data-level={key}]')
    def verify(prefix):
        ids=p.locator('.card').evaluate_all('(nodes)=>nodes.map(n=>+n.dataset.book)')
        expected={i for i,b in enumerate(books) if b[4].startswith(prefix)}
        assert len(ids)==len(expected) and set(ids)==expected
        assert int(p.locator('.hero a').get_attribute('href').split('/')[1]) in expected
        assert p.evaluate('document.body.scrollWidth<=innerWidth')
    verify('')
    assert p.locator('.rail').count()==8
    assert p.locator('.rail').evaluate_all('(ns)=>ns.every(n=>n.querySelectorAll(".card").length===20)')
    search=p.locator('#search')
    search.fill('  SKY   library ')
    assert p.locator('.card:visible').count()==1
    assert p.is_visible('[data-book="1"]')
    p.click('#lang')
    search.fill('biblioteca do CEU')
    assert p.is_visible('[data-book="1"]')
    assert 'A biblioteca do céu' in p.inner_text('.card:visible')
    level('advanced')
    assert p.is_visible('#empty')
    level('all')
    assert p.is_visible('[data-book="1"]')
    p.locator('.card:visible').click()
    p.click('.reader a.btn')
    p.wait_for_selector('#search')
    assert search.input_value()=='biblioteca do CEU'
    p.click('#clear')
    assert p.locator('.card:visible').count()==160
    p.click('#lang')
    p.locator('[data-dir="1"]').first.click()
    p.wait_for_function("document.querySelector('.shelf').scrollLeft>1")
    p.click('[data-f=manga]')
    assert p.locator('.card').count()==80
    level('all')
    verify('')
    for key,prefix in [('basic','A'),('middle','B'),('advanced','C')]:
        level(key)
        verify(prefix)
        p.click('[data-f=genre4]')
        assert p.locator('.rail').count()==1
        assert p.locator('.card').count()>=6
        p.click('[data-f=all]')
        p.reload()
        p.wait_for_selector('.card')
        verify(prefix)
    p.screenshot(path='/tmp/advanced.png')
    p.click('#lang')
    verify('C')
    p.locator('.card').last.click()
    p.wait_for_selector('.caption')
    p.click('#continuous summary')
    p.wait_for_selector('.passage')
    assert p.locator('.passage').count()==len(books[-1])-5
    p.click('[data-mode=en]')
    p.wait_for_selector('.passage')
    assert not p.locator('.passage .second').count()
    p.click('.story a.solid')
    for step in range(3):p.click(f'[data-x="{step}"]')
    next_id=int(p.locator('.quiz a').get_attribute('href').split('/')[1])
    assert books[next_id][4][0]=='C'
    p.click('.reader > a')
    p.wait_for_selector('.card')
    verify('C')
    level('all')
    p.click('#lang')
    p.screenshot(path='/tmp/lq-home.png')
    p.goto(url+'#read/0/0')
    p.wait_for_selector('.magazine')
    assert p.locator('.leaf').count()==1 and p.is_disabled('#prev')
    p.click('#next')
    p.wait_for_selector('[data-page="1"]')
    p.set_viewport_size({'width':844,'height':390})
    p.wait_for_selector('[data-page="0"]')
    assert p.locator('.leaf').count()==2 and p.is_visible('[data-page="1"]')
    p.click('#next')
    p.wait_for_selector('[data-page="2"]')
    assert p.is_visible('[data-page="3"]')
    p.click('#prev')
    p.wait_for_selector('[data-page="0"]')
    p.focus('#scale')
    p.keyboard.press('End')
    assert p.locator('#prev').bounding_box()['height']==64
    p.reload()
    p.wait_for_selector('#scale')
    assert p.input_value('#scale')=='64'
    p.goto(url+'#read/0/6')
    p.wait_for_selector('.reply')
    assert p.locator('.bubble').count()>=4
    p.click('#next')
    p.wait_for_selector('.endpaper')
    assert p.is_visible('[data-page="8"]')
    p.set_viewport_size({'width':320,'height':640})
    p.wait_for_selector('.endpaper',state='detached')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.click('.leave')
    p.wait_for_selector('.card')
    p.set_viewport_size({'width':390,'height':844})
    # All 160 reader routes, every bilingual passage and final panel
    p.evaluate('''async (lengths)=>{
      const navigate=async hash=>{
        const changed=new Promise(done=>addEventListener('hashchange',done,{once:true}))
        location.hash=hash
        await changed
      }
      for (let [i,count] of lengths.entries()){
        await navigate('read/'+i+'/0')
        if(document.querySelectorAll('.passage').length!==count)throw Error('length '+i)
        await navigate('read/'+i+'/'+(count-1))
        if(!document.querySelector('#next').textContent.includes('Revisar')) throw Error('last '+i)
      }
    }''',[len(b)-5 for b in books])
    p.click('[data-mode=pt]')
    assert p.locator('.caption').get_attribute('lang')=='pt-BR'
    p.click('#show')
    assert p.is_visible('#translation') or p.is_visible('.gloss')
    p.click('[data-mode=both]')
    assert p.is_visible('#translation') or p.is_visible('.gloss')
    p.click('#save')
    p.reload()
    p.wait_for_selector('#save')
    assert 'Salvo' in p.inner_text('#save')
    p.evaluate("""localStorage.setItem('lq1',JSON.stringify({lang:0,mode:'both',words:['0-1','2-2'],progress:{0:1,2:3},last:0}))""")
    p.goto(url)
    p.reload()
    p.wait_for_selector('.card')
    assert p.locator('.hero a').get_attribute('href')=='#read/0/3'
    assert 'asleep' in p.locator('#words').text_content() and 'fade' in p.locator('#words').text_content()
    assert not errors,errors
    browser.close()
    print('All routes, levels, filters, navigation, captions, quizzes, migration and saved words OK')
