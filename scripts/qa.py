"""Load every page at phone and desktop width, in both themes. Needs the preview server on 4173."""
import sys
from playwright.sync_api import sync_playwright

ROUTES = ['', 'subnet', 'playground', 'ios', 'pcap', 'labs', 'exam', 'practice', 'tools', 'glossary'] + [f'module/{n}' for n in range(1, 42)]
problems, loads = [], 0
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (375, 1280):
        for theme in ('dark', 'light'):
            page = browser.new_page(viewport={'width': width, 'height': 800})
            page.add_init_script(f"try {{ localStorage.setItem('netacademy:theme', '{theme}') }} catch {{}}")
            page.route(lambda u: not u.startswith(('http://localhost', 'about:')), lambda r: r.fulfill(body=''))
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
            for route in ROUTES:
                errors.clear()
                page.goto('about:blank')
                page.goto(f'http://localhost:4173/#/{route}')
                page.wait_for_selector('h1')
                page.evaluate("document.querySelectorAll('img').forEach(i => i.loading = 'eager')")
                page.wait_for_load_state('networkidle')
                where = f'{route or "roadmap"} {width}px {theme}'
                loads += 1
                if page.evaluate('document.documentElement.scrollWidth > innerWidth'):
                    problems.append(f'{where}: sideways scroll')
                if page.evaluate("[...document.images].some(i => !i.closest('dialog') && !i.naturalWidth)"):
                    problems.append(f'{where}: broken image')
                if route.startswith('module/') and page.locator('.visual').count() < 3:
                    problems.append(f'{where}: fewer than 3 visuals')
                problems += [f'{where}: {e}' for e in errors]
            page.close()
    page = browser.new_page()
    page.goto('http://localhost:4173/#/module/18')
    button = page.get_by_role('button', name='Next step').first
    button.click()
    button.click()
    if not page.get_by_text('Step 2 of 4: Offer').is_visible():
        problems.append('module/18: step-through does not advance')
    browser.close()
print(f'{loads} page loads, {len(problems)} problems')
print('\n'.join(problems[:20]))
sys.exit(1 if problems else 0)
