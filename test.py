import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844})
 p.set_default_timeout(5000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(os.getenv('URL','http://localhost:8071/'),timeout=30000)
 p.wait_for_selector('.card')
 p.screenshot(path='/tmp/lq.png')
 assert p.locator('.card').count()==8
 p.click('#next')
 p.wait_for_function("document.querySelector('.shelf').scrollLeft>1")
 p.click('[data-f=manga]')
 assert p.locator('.card').count()==4
 p.click('[data-f=all]')
 p.click('#lang')
 assert p.locator('html').get_attribute('lang')=='en'
 for i in range(8):
  p.locator('.card').nth(i).click()
  for j in range(3):
   p.wait_for_url(f'**/#read/{i}/{j}')
   p.wait_for_selector('.caption')
   assert p.evaluate('document.body.scrollWidth<=innerWidth')
   if j==0:
    if i:
     assert p.is_visible('[data-mode=en][aria-pressed=true]')
    for mode in ['pt','both','en']:
     p.click('[data-mode='+mode+']')
     assert p.locator('.caption').get_attribute('lang')==('pt-BR' if mode=='pt' else 'en')
     assert p.is_visible('#translation')==(mode=='both')
    if not i:
     p.reload()
     p.wait_for_selector('[data-mode=en][aria-pressed=true]')
    p.click('#show')
    assert p.is_visible('#translation')
    p.click('#show')
    assert not p.is_visible('#translation')
    p.click('#save')
   p.click('#next')
  p.wait_for_selector('.quiz')
  for step in range(3):p.click(f'[data-x="{step}"]')
  p.click('.reader > a')
  p.wait_for_selector('.card')
 p.reload()
 p.wait_for_selector('.card')
 assert '8' in p.locator('summary').first.inner_text()
 assert not errors,errors
 print('8 books, 24 panels, quizzes, language, carousel, bookmarks OK')
