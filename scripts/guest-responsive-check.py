#!/usr/bin/env python3
"""Local Guest responsive checks; requires Python Playwright and synthetic fixture IDs.
No screenshots, no production access, no submission of real orders/feedback.
"""
import argparse,json,pathlib
from playwright.sync_api import sync_playwright,expect

ap=argparse.ArgumentParser();ap.add_argument('--fixtures',required=True);ap.add_argument('--engine',choices=['chromium','webkit'],default='chromium');ap.add_argument('--output',required=True);ap.add_argument('--chromium-path',default='/usr/bin/chromium');args=ap.parse_args()
f=json.loads(pathlib.Path(args.fixtures).read_text());results=[]
def url(k,route='',point=None):
    sp=next(x['id'] for x in f[k]['servicePoints'] if x['label']==point)
    return f'http://127.0.0.1:5174/m/{f[k]["slug"]}{route}?sp={sp}'
def check(pg):
    # Only actual rendered non-honeypot user controls; disabled controls still need usable dimensions.
    return pg.evaluate("""() => {
      const problems=[]; const view=document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth>view+1) problems.push('horizontal overflow '+document.documentElement.scrollWidth+'/'+view);
      for(const e of document.querySelectorAll('.guest button,.guest a[href],.guest input,.guest textarea,.guest select')){
        const r=e.getBoundingClientRect(),s=getComputedStyle(e);
        if(!r.width||!r.height||e.closest('[aria-hidden=true]')||s.visibility==='hidden'||s.display==='none')continue;
        const label=(e.getAttribute('aria-label')||e.textContent||e.tagName).trim().slice(0,45);
        if(r.width<43.9||r.height<43.9)problems.push('target '+label+' '+Math.round(r.width)+'x'+Math.round(r.height));
        if(e.matches('input,textarea,select')&&parseFloat(s.fontSize)<16)problems.push('form font '+label+' '+s.fontSize);
      }
      return problems;
    }""")
with sync_playwright() as p:
    b=(p.chromium.launch(executable_path=args.chromium_path,args=['--no-sandbox']) if args.engine=='chromium' else p.webkit.launch())
    for width,height in [(320,568),(375,667),(390,844),(430,932)]:
        ctx=b.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,device_scale_factor=2,reduced_motion='reduce')
        g=ctx.new_page();g.set_default_timeout(10000)
        def run(name,fn):
            try:
                fn();issues=check(g);status='GEÇTİ' if not issues else 'BAŞARISIZ'
            except Exception as e:issues=[str(e)[:450]];status='BAŞARISIZ'
            results.append({'width':width,'case':name,'status':status,'issues':issues});print(width,name,status,'; '.join(issues[:10]),flush=True)
        def standard():
            g.goto('http://127.0.0.1:5174/m/demo');expect(g.get_by_role('heading',name='Sahil Demo')).to_be_visible()
            cat=g.get_by_role('button',name='İçecek',exact=True);cat.tap();expect(cat).to_have_class('is-active');expect(g.get_by_role('heading',name='İçecek',exact=True)).to_be_in_viewport()
        def keyboard():
            g.goto('http://127.0.0.1:5174/m/demo');expect(g.get_by_role('heading',name='Sahil Demo')).to_be_visible()
            meta=g.locator('meta[name=viewport]').get_attribute('content');assert 'viewport-fit=cover' in meta and 'user-scalable=no' not in meta
            first=g.get_by_role('button',name='Yiyecek',exact=True);second=g.get_by_role('button',name='İçecek',exact=True)
            first.focus();g.keyboard.press('Tab');expect(second).to_be_focused()
            assert second.evaluate("e=>getComputedStyle(e).outlineStyle !== 'none'")
            g.keyboard.press('Enter');expect(second).to_have_attribute('aria-pressed','true')
            assert g.locator('.guest').evaluate("e=>getComputedStyle(e).animationName === 'none'")
        def cafe():
            g.goto(url('cafe',point='T1'));g.get_by_role('button',name='TR',exact=True).tap();item=g.locator('.guest__body li').filter(has_text='Menemen');item.get_by_role('button',name='Sepete ekle').tap()
            line=g.locator('.guest-cart__line').filter(has_text='Menemen');line.get_by_role('button',name='Artır').tap();expect(g.locator('.guest-cart__total')).to_contain_text('320')
            line.get_by_role('button',name='Azalt').tap();expect(g.locator('.guest-cart__total')).to_contain_text('160')
            note=g.get_by_label('Not (isteğe bağlı)');note.tap();note.fill('Sentetik telefon testi');expect(note).to_be_focused();expect(note).to_have_value('Sentetik telefon testi');note.blur()
            g.get_by_role('button',name='EN',exact=True).tap();expect(g.get_by_role('heading',name='Cart')).to_be_visible();expect(g.get_by_role('button',name='Send order')).to_be_enabled()
        def hotelportal():
            g.goto(url('hotel','/portal','2101'));g.get_by_role('button',name='TR',exact=True).tap()
            for n in ['Oda servisi','Menü','Oda isteği','Geri bildirim','Sadakat']:expect(g.get_by_role('link',name=n,exact=True)).to_be_visible()
        def roomservice():
            g.get_by_role('link',name='Oda servisi',exact=True).tap();expect(g.get_by_role('heading',name='Oda servisi')).to_be_visible()
            g.locator('.guest__body li').filter(has_text='Espresso').get_by_role('button',name='Ekle').tap();expect(g.locator('.guest-cart__total')).to_contain_text('80');expect(g.get_by_role('button',name='Odaya sipariş gönder')).to_be_enabled()
        def request():
            g.get_by_role('link',name='Portala dön').tap();g.get_by_role('link',name='Oda isteği',exact=True).tap();expect(g.get_by_role('heading',name='Oda isteği')).to_be_visible();g.get_by_label('Tür').select_option('maintenance');g.get_by_label('Mesaj').tap();g.get_by_label('Mesaj').fill('Sentetik telefon testi');expect(g.get_by_label('Mesaj')).to_be_focused();g.get_by_label('Mesaj').blur()
        def feedback():
            g.get_by_role('link',name='Portala dön').tap();g.get_by_role('link',name='Geri bildirim',exact=True).tap();expect(g.get_by_role('heading',name='Geri bildirim')).to_be_visible()
            for n in ['1','2','3','4','5']:
                g.get_by_role('button',name=n,exact=True).tap();expect(g.get_by_role('button',name=n,exact=True)).to_have_attribute('aria-pressed','true')
            g.get_by_label('E-posta (isteğe bağlı)').tap();g.get_by_label('E-posta (isteğe bağlı)').fill('test@example.invalid');expect(g.get_by_label('E-posta (isteğe bağlı)')).to_be_focused();g.get_by_label('E-posta (isteğe bağlı)').blur()
        def loyalty():
            g.goto(url('hotel','/sadakat','2101'));expect(g.get_by_role('button',name='Kod gönder')).to_be_visible();g.get_by_label('E-posta').tap();g.get_by_label('E-posta').fill('test@example.invalid');expect(g.get_by_label('E-posta')).to_be_focused();g.get_by_label('E-posta').blur()
        for name,fn in [('Standart QR kategori',standard),('Klavye odağı, zoom ve azaltılmış hareket',keyboard),('Premium Cafe sepet/TR-EN',cafe),('Premium Hotel portal',hotelportal),('Oda servisi',roomservice),('Oda isteği',request),('Geri bildirim',feedback),('Sadakat giriş',loyalty)]:run(name,fn)
        ctx.close()
    b.close()
pathlib.Path(args.output).write_text(json.dumps(results,ensure_ascii=False,indent=2));print('TOTAL',sum(r['status']=='GEÇTİ' for r in results),len(results))
if any(r['status']!='GEÇTİ' for r in results):raise SystemExit(1)
