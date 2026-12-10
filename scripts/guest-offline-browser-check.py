#!/usr/bin/env python3
"""Verify the built Guest PWA with an actual browser offline context."""
import argparse
from playwright.sync_api import sync_playwright, expect
p=argparse.ArgumentParser();p.add_argument('--engine',choices=['chromium','webkit'],default='chromium');p.add_argument('--server-loss',action='store_true');a=p.parse_args()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']) if a.engine=='chromium' else pw.webkit.launch()
    ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page=ctx.new_page()
    if a.server_loss:
        from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
        from pathlib import Path
        from threading import Thread
        class Handler(SimpleHTTPRequestHandler):
            def __init__(self,*args,**kwargs):
                super().__init__(*args,directory=str(Path(__file__).resolve().parents[1]/'apps/guest/dist'),**kwargs)
            def do_GET(self):
                if self.path.startswith('/m/'): self.path='/index.html'
                super().do_GET()
            def log_message(self,*args): pass
        server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
        thread=Thread(target=server.serve_forever,daemon=True);thread.start()
        url=f'http://127.0.0.1:{server.server_port}/m/demo'
    else: url='http://127.0.0.1:5184/m/demo'
    page.goto(url)
    expect(page.get_by_role('heading',name='Sahil Demo')).to_be_visible()
    page.wait_for_function('navigator.serviceWorker.controller !== null',timeout=20000)
    page.reload()
    expect(page.get_by_role('heading',name='Sahil Demo')).to_be_visible()
    page.wait_for_function("async () => (await caches.keys()).some(k=>k.includes('precache'))")
    if a.server_loss:
        server.shutdown();server.server_close();thread.join()
    else:
        ctx.set_offline(True)
        assert page.evaluate('navigator.onLine') is False
    page.reload(wait_until='domcontentloaded')
    expect(page.get_by_text('Sucuklu Tost')).to_be_visible()
    expect(page.get_by_text('Limonata')).to_be_visible()
    page.get_by_role('button',name='İçecek',exact=True).click()
    expect(page.get_by_role('heading',name='İçecek',exact=True)).to_be_in_viewport()
    if not a.server_loss:
        ctx.set_offline(False)
        page.wait_for_function('navigator.onLine === true')
    expect(page.get_by_role('heading',name='Sahil Demo')).to_be_visible()
    b.close()
print(a.engine,'GEÇ: service worker, offline reload, category', '(server unavailable)' if a.server_loss else '(browser network off/on)')
