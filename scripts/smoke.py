"""Browser smoke test. Serve the build on port 4173 first."""
from playwright.sync_api import sync_playwright

def check(name, *values):
    assert all(values), f"{name} failed: {values}"
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':375,'height':800}); err=[]; wide=[]
    g.on('console',lambda m: m.type in('error','warning') and err.append(m.text)); g.on('pageerror',lambda e: err.append(str(e)))
    g.route('**/fonts.g*/**',lambda r: r.fulfill(body='',content_type='text/css'))
    for h in ['','subnet','practice','exam','glossary','labs','ios','pcap','playground']+[f'module/{i}' for i in range(1,42)]:
        g.goto(f'http://localhost:4173/#/{h}'); g.wait_for_timeout(120)
        if g.evaluate('document.documentElement.scrollWidth')>375: wide.append(h)
    g.goto('http://localhost:4173/#/practice'); g.get_by_label('Command').fill('ip a'); g.keyboard.press('Enter'); check('term', '192.168.1.100' in g.inner_text('.term'))
    g.goto('http://localhost:4173/#/exam'); g.get_by_text('Start exam').click(); g.get_by_text('Submit answers').click(); check('exam', g.get_by_text('Score:').count())
    g.goto('http://localhost:4173/#/glossary'); g.get_by_role('button',name='Flashcards').click(); g.locator('.flash').click(); check('card', 'logical address' in g.inner_text('.flash'))
    g.goto('http://localhost:4173/#/practice'); g.get_by_role('button',name='Ticket 4').click(); g.get_by_role('button',name='Firewall blocking TCP 80').click(); check('ticket', g.locator('.ok').count())
    g.goto('http://localhost:4173/#/'); g.keyboard.press('/'); g.get_by_label('Search',exact=True).fill('topologies'); g.locator('dialog a').first.click(); g.wait_for_timeout(1200); check('search', g.evaluate('document.activeElement.querySelector("h2")?.textContent'))
    g.goto('http://localhost:4173/#/tools')
    for t in ['Route summary','ACL tester','Subnet drill','VLSM planner']: g.get_by_role('button',name=t).click(); g.wait_for_timeout(100); check(t, g.evaluate('document.documentElement.scrollWidth<=375'))
    t=b.new_page(); t.clock.install(); t.on('pageerror',lambda e: err.append(str(e))); t.goto('http://localhost:4173/#/exam'); t.get_by_label('Timed').check(); t.get_by_text('Start exam').click(); t.clock.run_for(601000); check('timeout', t.get_by_text('Score:').count())
    g.goto('http://localhost:4173/#/labs'); [g.locator('summary',has_text=x).click() for x in ['Static routes','Solution']if x=='Static routes']; check('labs', g.locator('main details > summary .pill').count(), g.evaluate('document.documentElement.scrollWidth<=375'))
    g.goto('http://localhost:4173/#/ios'); g.get_by_label('IOS command').fill('enable'); g.keyboard.press('Enter'); check('ios', 'Router#' in g.inner_text('.term'))
    g.goto('http://localhost:4173/#/pcap'); g.get_by_role('button',name='Retransmission').click(); g.get_by_label('Display filter').fill('tcp.analysis.retransmission'); check('pcap', g.locator('.packets tr').count(), g.request.get('http://localhost:4173/pcaps/retx.pcap').status)
    g.goto('http://localhost:4173/#/playground'); g.get_by_role('button',name='Send ping').click(); a=g.get_by_text('Ping succeeded').count(); g.get_by_role('button',name='Break something').click(); check('play', a, g.get_by_text('One fault was added').count(), g.evaluate('document.documentElement.scrollWidth<=375'))
    assert not err and not wide, (err[:5], wide)
    print('All browser checks passed')
