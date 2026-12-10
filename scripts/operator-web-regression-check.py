#!/usr/bin/env python3
"""Synthetic local staff browser acceptance against the built Operator web bundle."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

p = argparse.ArgumentParser()
p.add_argument('--fixtures', required=True)
p.add_argument('--engine', choices=['chromium', 'webkit'], default='chromium')
p.add_argument('--output', required=True)
p.add_argument('--port', type=int, default=5185)
a = p.parse_args()
fixtures = json.loads(Path(a.fixtures).read_text())
base = f'http://127.0.0.1:{a.port}'
results = []
routes = ['Mutfak tahtası', 'İstekler', 'Geri bildirimler', 'Tükendi', 'Günün fırsatı', 'Marka & sezon', 'Abonelik / plan']
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox']) if a.engine == 'chromium' else pw.webkit.launch()
    for venue in ('cafe', 'hotel'):
        ctx = b.new_context(viewport={'width':390, 'height':844}, is_mobile=True, has_touch=True)
        g = ctx.new_page()
        g.set_default_timeout(15000)
        def run(name, fn):
            try:
                fn()
                results.append({'venue': venue, 'case': name, 'status': 'GEÇ'})
            except Exception as exc:
                # Never serialize fixture email/password or form input values.
                results.append({'venue': venue, 'case': name, 'status': 'BAŞARISIZ', 'errorType': type(exc).__name__})
            print(venue, name, results[-1]['status'], flush=True)
        def login():
            g.goto(base + '/login')
            g.get_by_label('E-posta').fill(fixtures[venue]['ownerEmail'])
            g.get_by_label('Şifre').fill(fixtures[venue]['ownerPassword'])
            g.get_by_role('button', name='Giriş yap').click()
            expect(g.get_by_role('link', name='Mutfak tahtası')).to_be_visible()
        def visit(name):
            g.goto(base + '/home')
            expect(g.get_by_role('link', name='Mutfak tahtası')).to_be_visible()
            if venue == 'hotel' and name in ('Tükendi', 'Günün fırsatı'):
                # The existing product matrix intentionally limits these to Premium Cafe.
                expect(g.get_by_role('link', name=name, exact=True)).to_have_count(0)
                return
            g.get_by_role('link', name=name, exact=True).click()
            expect(g.get_by_role('heading', name=name, exact=True)).to_be_visible()
            if name == 'Mutfak tahtası':
                expect(g.locator('.op-live')).to_have_text('canlı', timeout=20000)
            if name == 'İstekler':
                expect(g.locator('.op-live')).to_have_text('poll 12s')
            expect(g.locator('.op-error')).to_have_count(0)
        def logout():
            g.goto(base + '/home')
            expect(g.get_by_role('link', name='Mutfak tahtası')).to_be_visible()
            g.get_by_role('button', name='Çıkış').click()
            expect(g.get_by_role('button', name='Giriş yap')).to_be_visible()
            g.goto(base + '/home')
            expect(g.get_by_role('button', name='Giriş yap')).to_be_visible()
        run('Giriş', login)
        for name in routes:
            run(name, lambda name=name: visit(name))
        run('Çıkış', logout)
        ctx.close()
    b.close()
Path(a.output).write_text(json.dumps(results, ensure_ascii=False, indent=2))
if any(r['status'] != 'GEÇ' for r in results): raise SystemExit(1)
