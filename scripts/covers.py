# 產生預設封面圖 img/cover-<色調>.jpg（1040×676，LINE 圖卡上方的大圖）：python3 scripts/covers.py
import asyncio, os
from playwright.async_api import async_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THEMES = {'brick': ('#B5563C', '#F3E3D3'), 'navy': ('#2F3343', '#E4E6EE'), 'green': ('#2C5B47', '#E2EEE6'),
          'gold': ('#9A6B22', '#F4E9D2'), 'purple': ('#5E3D8F', '#ECE6F5'), 'sky': ('#2B5C8A', '#E1ECF6')}
def html(c, soft):
    return f'''<html><body style="margin:0;width:1040px;height:676px;overflow:hidden;background:
radial-gradient(circle at 78% 18%, rgba(255,255,255,.75), transparent 42%),
linear-gradient(160deg, {soft} 0%, #FBF6EC 55%, {soft} 100%);font-family:'Noto Serif CJK TC','Noto Sans CJK TC',serif">
<div style="position:absolute;left:0;right:0;bottom:0;height:210px;background:linear-gradient(180deg,{c}22,{c}55)"></div>
<svg width="1040" height="676" viewBox="0 0 1040 676" style="position:absolute;inset:0">
 <defs><filter id="sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#3b2a22" flood-opacity=".28"/></filter></defs>
 <g filter="url(#sh)" transform="translate(70,120) scale(.8)">
  <path d="M300 60 C220 10 110 0 0 18 V400 C110 382 220 392 300 440 Z" fill="#FFFDF7"/>
  <path d="M300 60 C380 10 490 0 600 18 V400 C490 382 380 392 300 440 Z" fill="#F6EEDF"/>
  <path d="M300 60 V440" stroke="{c}" stroke-width="5" opacity=".7"/>
  <g stroke="#D9C9B2" stroke-width="7" stroke-linecap="round" fill="none">
   <path d="M48 90 C120 80 190 86 250 108"/><path d="M48 140 C120 130 190 136 250 158"/><path d="M48 190 C120 180 190 186 250 208"/><path d="M48 240 C120 230 190 236 250 258"/><path d="M48 290 C120 280 190 286 250 308"/>
   <path d="M350 108 C410 86 480 80 552 90"/><path d="M350 158 C410 136 480 130 552 140"/><path d="M350 208 C410 186 480 180 552 190"/><path d="M350 258 C410 236 480 230 552 240"/>
  </g>
  <path d="M300 440 L318 520 L300 506 L282 520 Z" fill="{c}"/>
 </g>
 <g transform="translate(860,70) scale(.8)" stroke="{c}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".55">
  <path d="M0 260 C10 170 30 90 70 0"/><path d="M14 190 C-40 170 -60 130 -58 100 C-20 110 8 140 14 190Z" fill="{c}" fill-opacity=".35"/>
  <path d="M30 120 C70 90 100 90 118 100 C100 140 70 150 30 120Z" fill="{c}" fill-opacity=".35"/><path d="M48 60 C10 40 0 10 4 -10 C36 0 50 30 48 60Z" fill="{c}" fill-opacity=".35"/>
 </g>
</svg>
<div style="position:absolute;right:64px;top:300px;text-align:right;color:{c}">
 <div style="font-size:22px;letter-spacing:6px;opacity:.75;font-family:sans-serif">PURSUING TOGETHER</div>
 <div style="font-size:64px;font-weight:900;letter-spacing:8px;margin-top:6px">共同追求</div>
</div></body></html>'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1040, 'height': 676})
        for k, (c, soft) in THEMES.items():
            await pg.set_content(html(c, soft)); await pg.wait_for_timeout(150)
            await pg.screenshot(path=os.path.join(root, f'img/cover-{k}.jpg'), type='jpeg', quality=82)
        await b.close()
asyncio.run(main())
