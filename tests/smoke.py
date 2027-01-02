from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    options = {'executable_path': os.environ['CHROMIUM_PATH']} if 'CHROMIUM_PATH' in os.environ else {}
    browser = p.chromium.launch(**options)
    page = browser.new_page()
    errors, external, failed = [], [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: external.append(r.url) if r.url.startswith(('http:', 'https:')) and not r.url.startswith('http://gpu-lab.test/') else None)
    page.on('requestfailed', lambda r: failed.append(r.url))
    if os.environ.get('MOCK_FILE_ORIGIN') == '1':
        # Reassemble local assets for a browser sandbox that blocks navigation.
        import re
        html = (root / 'static/index.html').read_text()
        html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>'+ (root/'static'/m[1]).read_text()+'</script>', html)
        html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>'+ (root/'static'/m[1]).read_text()+'</style>', html)
        page.evaluate("""() => { const m=new Map(); Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()}}); }""")
        page.set_content(html)
    else:
        page.goto((root / 'static/index.html').as_uri())
    page.wait_for_timeout(500)
    counts = page.evaluate('''() => [examChallenges.length, aioAdditionalChallenges.length, blindChallenges.length]''')
    assert counts == [56,24,17], counts
    assert page.evaluate('''() => aioAdditionalChallenges.map(q=>q.id).join(',')''') == ','.join(f'AX{i:02}' for i in range(1,25))
    driver = page.evaluate("""() => {
        const q=examChallenges.find(q=>q.id==='A20');
        const m=window.aioExamEngine(q);
        m.run('ssh node04');
        const early=m.run('modprobe nvidia');
        const premature=m.run('nvidia-smi');
        const before=m.checks();
        for (const step of q.steps) m.run(step.cmd);
        const final=m.checks();
        const fresh=window.aioExamEngine(q);
        return {section:q.section, early:early.error && early.out.includes('Module nvidia not found'), premature:premature.error, before, final, reset:fresh.checks()};
    }""")
    assert driver == {'section':0,'early':True,'premature':True,'before':[False]*5,'final':[True]*5,'reset':[False]*5}, driver
    assert not errors, errors
    assert not external, external
    assert not failed, failed
    print('PASS: startup, 97 scenarios, AX ordering, A20 state transitions, no external requests or browser errors')
    browser.close()
