import asyncio, json, sys, time
from playwright.async_api import async_playwright
BASE = 'http://localhost:8790/'
P1, P3 = sys.argv[1], sys.argv[2]
SHOT = '/tmp/ui/'
log = []
async def persona(b, tok, uid, steps, tag):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1.5, locale='zh-TW')
    async def route(r):
        if r.request.url.startswith('http://localhost:8790'): await r.continue_()
        else: await r.abort()
    await ctx.route('**/*', route)
    exp = int(time.time() * 1000) + 86400000 * 20
    await ctx.add_init_script(f"localStorage.setItem('rt.session', JSON.stringify({{token:'{tok}',expires:{exp},uid:'{uid}'}})); localStorage.setItem('rt.tour2.home','9');localStorage.setItem('rt.tour2.plan','9');localStorage.setItem('rt.tour2.edit','9');")
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)))
    pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' and 'net::' not in m.text and 'Failed to load resource' not in m.text else None)
    for i, (kind, arg) in enumerate(steps):
        try:
            if kind == 'goto': await pg.goto(BASE + arg); await pg.wait_for_timeout(900)
            elif kind == 'click': await pg.click(arg, timeout=4000); await pg.wait_for_timeout(700)
            elif kind == 'fill': await pg.fill(arg[0], arg[1])
            elif kind == 'shot': await pg.screenshot(path=SHOT + tag + '-' + arg + '.png', full_page=True)
            elif kind == 'text':
                t = await pg.inner_text('#app'); ok = arg in t
                log.append(('PASS ' if ok else 'FAIL ') + tag + ' 看得到「' + arg + '」' + ('' if ok else '  → ' + t[:600].replace('\n', ' / ')))
            elif kind == 'notext':
                t = await pg.inner_text('#app'); ok = arg not in t
                log.append(('PASS ' if ok else 'FAIL ') + tag + ' 不該出現「' + arg + '」' + ('' if ok else '  → ' + t[:600].replace('\n', ' / ')))
            elif kind == 'toast':
                t = await pg.inner_text('#toast'); log.append('  ' + tag + ' toast: ' + t)
            elif kind == 'wait': await pg.wait_for_timeout(arg)
        except Exception as e:
            log.append('FAIL ' + tag + ' 步驟 ' + str(i) + ' ' + kind + ' ' + str(arg) + ' → ' + str(e).split('\n')[0])
    for e in errs: log.append('ERR  ' + tag + ' ' + e[:200])
    await ctx.close()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await persona(b, 'tA', 'Uaaa', [
            ('goto', ''), ('shot', 'home'), ('text', '彼得書信讀三遍'),
            ('goto', '?p=' + P1), ('shot', 'today'), ('click', '#done'), ('wait', 800), ('text', '今天讀完了'),
            ('fill', ('#note', '主的話是燈')), ('click', '#saveNote'), ('wait', 600), ('text', '主的話是燈'), ('shot', 'done'),
            ('click', '[data-tab=week]'), ('shot', 'week'), ('click', '[data-tab=sched]'), ('shot', 'sched'),
            ('click', '[data-tab=members]'), ('shot', 'members'), ('notext', '退出這個計畫'),
            ('click', '#toEdit'), ('shot', 'edit'), ('fill', ('#title', '彼得書信讀三遍（改）')), ('click', '#save'), ('wait', 1000), ('text', '彼得書信讀三遍（改）'),
            ('goto', '?page=admin'), ('shot', 'admin'), ('text', '彼得書信讀三遍（改）'),
            ('goto', '?page=mydata'), ('shot', 'mydata'), ('text', '打卡紀錄'),
            ('goto', '?new=1'), ('fill', ('#qText', '腓立比書讀三遍 1/5 到 1/31，主日休息')), ('click', '#qGo'), ('wait', 1200), ('shot', 'quick'), ('text', '腓'),
            ('click', '[data-k=book]'), ('fill', ('#book', '彼得前書生命讀經')), ('wait', 1500), ('shot', 'book'),
        ], 'amy')
        await persona(b, 'tC', 'Uccc', [
            ('goto', '?p=' + P1), ('shot', 'join'), ('text', '歡迎加入'), ('fill', ('#nm', '貓咪')), ('click', '#go'), ('wait', 900), ('text', '我讀完了'), ('shot', 'joined'),
            ('click', '#done'), ('wait', 900), ('click', '[data-tab=members]'), ('text', '退出這個計畫'), ('notext', '移除'),
            ('goto', '?p=' + P1 + '&page=edit'), ('notext', '儲存'),
            ('goto', ''), ('text', '彼得書信讀三遍'), ('notext', '後台管理'),
        ], 'cat')
        await persona(b, 'tM', 'Uadm', [
            ('goto', '?page=admin'), ('shot', 'admin'), ('text', '平台管理員'),
            ('goto', '?p=' + P1 + '&page=edit'), ('shot', 'edit-notmember'), ('text', '計畫設定'),
            ('goto', '?p=' + P1 + '&page=members'), ('shot', 'members-notmember'),
            ('goto', ''), ('shot', 'home'), ('text', '平台上所有計畫'),
        ], 'adm')
        await persona(b, 'tX', 'Uxxx', [
            ('goto', '?p=' + P3), ('shot', 'closed'), ('text', '已經關閉加入'),
            ('goto', '?p=rnotexist'), ('shot', 'missing'), ('text', '找不到'),
        ], 'x')
        await b.close()
    print('\n'.join(log))
asyncio.run(main())
