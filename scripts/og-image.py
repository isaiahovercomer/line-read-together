# 產生連結預覽縮圖 img/og-image.png（1200×630）：python3 scripts/og-image.py
import asyncio, os
from playwright.async_api import async_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
icon = open(os.path.join(root, 'icons/icon.svg')).read().replace('<svg ', '<svg width="150" height="150" style="display:block;border-radius:34px;box-shadow:0 0 0 5px rgba(255,253,249,.92),0 12px 26px -8px rgba(0,0,0,.35)" ')
html = '''<html><head><style>
body{margin:0;width:1200px;height:630px;background:#FAF6EE;font-family:"Noto Sans CJK TC","Noto Sans TC","PingFang TC",sans-serif;overflow:hidden;position:relative}
.band{position:absolute;left:0;top:0;bottom:0;width:640px;background:#B5563C;color:#FFFDF9;padding:70px 60px;box-sizing:border-box}
.band h1{font-size:64px;line-height:1.18;margin:34px 0 18px;font-weight:900;letter-spacing:2px}
.band p{font-size:28px;line-height:1.5;margin:0;opacity:.92}
.card{position:absolute;right:56px;top:56px;width:470px;background:#FFFDF9;border:2px solid #E8DCCF;border-radius:28px;padding:30px 32px;box-sizing:border-box;box-shadow:0 18px 40px -18px rgba(60,30,20,.35);color:#3B2A22}
.sub{color:#8A7A70;font-size:20px}.t{font-size:36px;font-weight:900;margin:6px 0 4px}.pass{color:#B5563C;font-size:20px;font-weight:700}
.row{display:flex;justify-content:space-between;font-size:22px;margin-top:20px;font-weight:700}.row span{color:#8A7A70;font-weight:400;font-size:18px}
.bar{height:12px;background:#E8DCCF;border-radius:6px;margin:12px 0 16px;overflow:hidden}.bar i{display:block;width:62%;height:100%;background:#B5563C;border-radius:6px}
.who{display:flex;justify-content:space-between;font-size:22px;padding:5px 0}.who b{color:#2F7D4F}
.btn{margin-top:18px;background:#B5563C;color:#fff;text-align:center;font-size:24px;font-weight:800;border-radius:16px;padding:14px}
</style></head><body>
<div class="band">ICON<h1>聖經書報<br>共同追求打卡</h1><p>在 LINE 群組一起讀經、讀書報<br>每天按一下「我讀完了」互相激勵</p></div>
<div class="card"><div class="sub">高中弟兄之家 · 12/16（三）</div><div class="t">今天讀 彼前 1</div><div class="pass">第 2 遍 · 約 3–5 分鐘</div>
<div class="row">今天 11 / 18 人讀完<span>🔥 全員連續 3 天</span></div><div class="bar"><i></i></div>
<div class="who">1. 黃弟兄 🥇<b>✓</b></div><div class="who">2. 陳弟兄<b>✓</b></div><div class="who">3. 李弟兄<b>✓</b></div>
<div class="btn">我也讀完了</div></div></body></html>'''.replace('ICON', icon)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1200, 'height': 630})
        await pg.set_content(html); await pg.wait_for_timeout(300)
        await pg.screenshot(path=os.path.join(root, 'img/og-image.png')); await b.close()
asyncio.run(main())
