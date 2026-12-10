#!/usr/bin/env python3
"""Local synthetic Guest flows with controlled transport loss; no screenshots."""
import argparse,json,pathlib,time,re,uuid
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser()
p.add_argument('--fixtures',required=True);p.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
p.add_argument('--output',required=True);p.add_argument('--mail-log',required=True)
p.add_argument('--base',default='http://127.0.0.1:5174')
a=p.parse_args()
assert a.base.startswith('http://127.0.0.1:')
f=json.loads(pathlib.Path(a.fixtures).read_text());results=[]
tag='M02B-'+uuid.uuid4().hex[:10]
def url(k,route='',point=None):
    sp=next(x['id'] for x in f[k]['servicePoints'] if x['label']==point)
    return f'{a.base}/m/{f[k]["slug"]}{route}?sp={sp}'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']) if a.engine=='chromium' else pw.webkit.launch()
    def run(name,fn):
        ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        g=ctx.new_page();g.set_default_timeout(10000)
        try: fn(g,ctx); status='GEÇ'; detail=''
        except Exception as e: status='BAŞARISIZ';detail=str(e)[:420]
        finally: ctx.close()
        results.append(dict(case=name,status=status,detail=detail));print(name,status,detail,flush=True)
    def recover(g,pattern,dest,failed,ready):
        g.route(pattern,lambda r:r.abort())
        g.goto(dest);expect(failed).to_be_visible()
        g.unroute(pattern);g.evaluate("window.dispatchEvent(new Event('online'))")
        expect(ready).to_be_visible();assert g.url==dest
    def profile(g,c):
        dest=url('cafe',point='T1')
        recover(g,'**/profile*',dest,g.get_by_text('Menemen',exact=True),g.get_by_role('button',name='EN',exact=True))
        g.get_by_role('button',name='EN',exact=True).click()
        expect(g.get_by_role('heading',name='Cart')).to_be_visible()
        g.reload();expect(g.get_by_role('heading',name='Cart')).to_be_visible()
        assert g.url==dest
    def portal(g,c):
        recover(g,'**/capabilities',url('hotel','/portal','2101'),g.get_by_role('heading',name='Portal bulunamadı'),g.get_by_role('link',name='Oda servisi',exact=True))
        g.get_by_role('link',name='Oda servisi',exact=True).click()
        expect(g.get_by_role('heading',name='Oda servisi')).to_be_visible()
        assert g.url==url('hotel','/room-service','2101')
    def snapshot(g,c):
        recover(g,'**/manifest.json',a.base+'/m/demo',g.get_by_role('heading',name='Menü bulunamadı'),g.get_by_role('heading',name='Sahil Demo'))
    def retry(g,pattern,button,success,field=None,value=None):
        keys=[]
        def fail(r):
            keys.append(r.request.headers.get('idempotency-key'));r.abort()
        g.route(pattern,fail);button.click()
        expect(g.get_by_role('alert')).to_be_visible()
        if field is not None: expect(field).to_have_value(value)
        g.unroute(pattern)
        def send(r):
            keys.append(r.request.headers.get('idempotency-key'));r.continue_()
        g.route(pattern,send);button.click();expect(success).to_be_visible()
        assert len(keys)==2 and (keys[0] is None or keys[0]==keys[1])
    def order(g,c,room=False):
        g.goto(url('hotel','/room-service','2101') if room else url('cafe',point='T1'))
        g.get_by_role('button',name='TR',exact=True).click()
        g.locator('.guest__body li').filter(has_text='Espresso' if room else 'Menemen').get_by_role('button',name='Ekle' if room else 'Sepete ekle').click()
        note=g.get_by_label('Not (isteğe bağlı)');note.fill(tag)
        g.evaluate("window.dispatchEvent(new Event('online'))")
        expect(note).to_have_value(tag)
        retry(g,'**/orders',g.get_by_role('button',name='Odaya sipariş gönder' if room else 'Sipariş gönder'),g.get_by_role('heading',name='Sipariş alındı'),note,tag)
        expect(g.locator('.guest-order-code')).not_to_be_empty()
    def request(g,c):
        g.goto(url('hotel','/request','2101'));g.get_by_label('Tür').select_option('maintenance')
        field=g.get_by_label('Mesaj');field.fill(tag)
        retry(g,'**/requests',g.get_by_role('button',name='Gönder',exact=True),g.get_by_role('heading',name='İstek alındı'),field,tag)
    def feedback(g,c):
        g.goto(url('hotel','/feedback','2101'));field=g.locator('textarea');field.fill(tag)
        g.get_by_role('button',name='5',exact=True).click()
        retry(g,'**/feedback',g.get_by_role('button',name='Gönder',exact=True),g.get_by_role('heading',name='Teşekkürler'),field,tag)
    def loyalty(g,c):
        dest=url('hotel','/sadakat','2101')
        g.route('**/loyalty/me',lambda r:r.abort());g.goto(dest)
        expect(g.get_by_text('Kod gönder',exact=True)).not_to_be_visible()
        g.wait_for_timeout(700);g.unroute('**/loyalty/me');g.evaluate("window.dispatchEvent(new Event('online'))")
        expect(g.get_by_role('button',name='Kod gönder')).to_be_visible()
        recipient=tag.lower()+'@example.invalid';g.get_by_label('E-posta').fill(recipient)
        log=pathlib.Path(a.mail_log);start=log.stat().st_size
        g.get_by_role('button',name='Kod gönder').click();expect(g.get_by_label('6 haneli kod')).to_be_visible()
        code=None
        for _ in range(40):
            with log.open() as fp:
                fp.seek(start)
                for line in fp:
                    try: x=json.loads(line)
                    except ValueError: continue
                    if x.get('mail')=='console' and x.get('to')==recipient:
                        m=re.search(r'kodunuz: (\d{6})',x.get('textPreview',''))
                        if m: code=m.group(1)
            if code: break
            time.sleep(.1)
        assert code,'Local console OTP not found'
        g.get_by_label('6 haneli kod').fill(code);g.get_by_role('button',name='Doğrula').click()
        expect(g.get_by_role('button',name='Çıkış yap')).to_be_visible()
        g.reload();expect(g.get_by_role('button',name='Çıkış yap')).to_be_visible()
        g.get_by_role('button',name='Çıkış yap').click();expect(g.get_by_role('button',name='Kod gönder')).to_be_visible()
        assert g.url==dest
    for name,fn in [('Profil + QR + TR/EN',profile),('Portal + QR',portal),('Snapshot ağ dönüşü',snapshot),('Cafe sepet ve tekrar',order),('Oda servisi tekrar',lambda g,c:order(g,c,True)),('Oda isteği tekrar',request),('Feedback tekrar',feedback),('OTP oturum dönüşü',loyalty)]:run(name,fn)
    b.close()
pathlib.Path(a.output).write_text(json.dumps(results,ensure_ascii=False,indent=2))
if any(r['status']!='GEÇ' for r in results):raise SystemExit(1)
