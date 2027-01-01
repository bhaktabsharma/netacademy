"""Regenerate README screenshots. Needs `npx vite preview --port 4173` running, and Playwright."""
from playwright.sync_api import sync_playwright

PAGES = {'roadmap': '', 'lesson': 'module/9', 'subnet': 'subnet', 'playground': 'playground', 'cisco-cli': 'ios',
         'captures': 'pcap', 'labs': 'labs', 'exam': 'exam', 'terminal': 'practice'}
TYPED = {'cisco-cli': ('IOS command', ['enable', 'show ip interface brief']), 'terminal': ('Command', ['ip a'])}

with sync_playwright() as p:
    browser = p.chromium.launch()
    for name, route in PAGES.items():
        page = browser.new_page(viewport={'width': 1280, 'height': 800}, color_scheme='dark')
        page.goto(f'http://localhost:4173/#/{route}')
        page.wait_for_selector('h1')
        if name in TYPED:
            label, commands = TYPED[name]
            box = page.get_by_label(label, exact=True)
            for command in commands:
                box.fill(command)
                box.press('Enter')
        if name == 'labs':
            page.locator('summary').first.click()
        page.wait_for_timeout(500)
        page.screenshot(path=f'docs/screenshots/{name}.png')
        page.close()
    browser.close()
