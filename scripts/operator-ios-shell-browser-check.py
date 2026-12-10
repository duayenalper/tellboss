#!/usr/bin/env python3
"""Check the synced native web shell in Linux browsers, not in an iOS WebView."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect

p = argparse.ArgumentParser()
p.add_argument('--engine', choices=['chromium','webkit'], default='chromium')
p.add_argument('--origin', default='', help='Explicit expected staging origin; empty for offline shell')
a = p.parse_args()
root = Path(__file__).resolve().parents[1] / 'apps/operator/ios/App/App/public'
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(root)))
thread = Thread(target=server.serve_forever, daemon=True)
thread.start()
base = f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox']) if a.engine == 'chromium' else pw.webkit.launch()
        ctx = b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
        page = ctx.new_page()
        unexpected = []
        def check_request(request):
            if not request.url.startswith(base + '/') or '/v1/' in request.url or request.method != 'GET':
                unexpected.append(request.url)
        page.on('request', check_request)
        # Prevent accidental outbound connection by the test browser.
        ctx.route('**/*', lambda route: route.continue_() if route.request.url.startswith(base + '/') else route.abort())
        page.goto(base)
        expect(page.get_by_role('heading', name='Operator')).to_be_visible()
        expect(page.get_by_text('iOS geliştirme önizlemesi')).to_be_visible()
        expect(page.get_by_text('Cihazda güvenli oturum bağlantısı doğrulanana kadar giriş kapalıdır.')).to_be_visible()
        if a.origin:
            expect(page.get_by_text(a.origin, exact=True)).to_be_visible()
            expect(page.get_by_text('HTTPS staging adresi yapılandırıldı.')).to_be_visible()
        else:
            expect(page.get_by_text('Çevrimdışı uygulama iskeleti hazır.')).to_be_visible()
        expect(page.locator('input, form')).to_have_count(0)
        page.wait_for_timeout(300)
        assert not unexpected, 'Unexpected network request'
        width = page.evaluate('document.documentElement.scrollWidth')
        assert width <= 390
        b.close()
finally:
    server.shutdown()
    server.server_close()
    thread.join()
print(a.engine, 'GEÇ', 'staging-configured shell' if a.origin else 'offline shell', 'no credentials or external API requests')
