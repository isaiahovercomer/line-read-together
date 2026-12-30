/* ======== LIFF 建好之後填入 LIFF ID（後端是同一個網站的 /api，Cloudflare Pages Functions＋D1） ======== */
var LIFF_ID = '2012412693-N5PzMPFM';
var API_URL = '/api';
/* ======================================================================================== */

/** 更新紀錄：新的放最上面；版本號顯示在每頁最下面。[版本, 日期, 中文, English] */
var CHANGELOG = [
  ['1.7.0', '2026/12/30', '「自訂每天內容」裏寫了經文的日子（例如「彼前1–3、彼後1」），打卡頁和群組卡片會自動附上當天經文的連結', 'Custom daily readings: days that name Bible chapters (e.g. “1 Pet. 1–3”) now get links to those chapters'],
  ['1.6.3', '2026/12/26', '加強安全標頭與快取更新，改善手機操作及文字對比。', 'Strengthened security headers and cache updates, and improved mobile controls and text contrast.'],
  ['1.6.2', '2026/12/24', '體檢修正：「讀完遍數」改成每一遍各自算；在群組裏太快按「我讀完了」也會自動發進度卡；名單上的名字不會被別人打字搶走；期間全是休息日、沒選結束日時會提醒；已經有人打卡後改日程會先確認；已刪除的計畫不會再從暫存顯示；推薦連結排版', 'Fixes: passes are counted one by one; the progress card is posted even when you check in right away; roster names cannot be taken by typing; clearer checks for rest-day-only periods, missing end dates and schedule changes after check-ins; deleted plans no longer show from cache'],
  ['1.6.1', '2026/12/20', '群組裏的進度卡、邀請卡、提醒卡改成較小的尺寸，不再佔滿整個畫面', 'Cards in LINE chats are now a smaller size instead of full width'],
  ['1.6.0', '2026/12/17', '安裝到手機主畫面（整個平台或單一計畫）；進度存成圖片；QR 碼邀請；投影今天的進度；有新版本會提醒更新；聚焦式使用教學；書報輸入名稱自動推薦網上連結，生命讀經每一篇自動連結', 'Install to home screen; save progress as a picture; QR invitation; project today’s progress; update notice; spotlight guide; ministry books get suggested links automatically'],
  ['1.5.0', '2026/12/17', '參考連結：建立計畫時勾選聖經恢復本、生命讀經、英文恢復本＋註解、原文聖經或書報網站，每天的打卡頁和群組進度卡自動連到當天的書卷章節；已經建立的聖經計畫自動補上恢復本、生命讀經、原文聖經', 'Reference links: choose Recovery Version, Life-study, English RV with footnotes, the original-language Bible or ministry sites; each day’s page and the group card link to that day’s chapters. Existing Bible plans get the default links automatically.'],
  ['1.4.0', '2026/12/16', '每個人讀完都自動把最新進度卡發回群組（預設，可在設定改）；群組進度卡改成精簡版：上方封面圖、讀完的人排成一行並標🔥、還在路上只列前幾位、「看完整名單」按鈕；建立計畫時可上傳封面圖', 'After each check-in the latest progress card goes back to the group (default; changeable in settings); compact progress card with a cover picture, readers in one line with 🔥, and a “Full list” button; upload a cover picture for each plan'],
  ['1.3.0', '2026/12/16', '英文介面（右上角切換）；開啟更快（先顯示上次的畫面、背景再更新，打卡立刻生效）；打卡可留一句今天的享受；提醒還在路上的人；讀經文連結（原文聖經）；複製文字版進度；用舊計畫當範本再建一個；全部讀完的慶祝卡', 'English interface (switch at top right); faster opening (shows the last screen at once and refreshes in the background; check-ins take effect instantly); add a one-line note when checking in; remind those still reading; links to the Bible text; copy the progress as text; reuse a plan as a template; a celebration card when you finish'],
  ['1.2.1', '2026/12/16', '加上分享連結的預覽縮圖（LINE、FB 貼網址會顯示圖卡）', 'Link preview image for sharing'],
  ['1.2.0', '2026/12/16', '快速建立：貼一段文字、網址或上傳圖片，AI 自動辨識範圍、日期、遍數、篇目，填好表單再自己調整', 'Quick setup: paste text or a link, or upload a picture, and AI fills in the plan'],
  ['1.1.1', '2026/12/16', '填入 LIFF ID，正式上線', 'Launched'],
  ['1.1.0', '2026/12/16', '放上 Cloudflare：後端改用 Cloudflare Pages Functions＋D1 資料庫（更快、不用 Apps Script）', 'Moved to Cloudflare'],
  ['1.0.1', '2026/12/16', '平台改名為「聖經書報共同追求打卡平台」', 'Renamed'],
  ['1.0.0', '2026/12/16', '第一版：建立共同追求／讀書報計畫（範圍、遍數、期間、休息日）、邀請圖卡、每日打卡與補讀、群組進度卡、本週進度表、日程、成員；可從 full-time-growing 邀請與打卡', 'First release'],
];
var APP_VERSION = CHANGELOG[0][0];

var PARAMS = readParams();
var DEMO = LIFF_ID.indexOf('請填') === 0 || PARAMS.has('demo');
var DEMO_MODE = PARAMS.get('demo') || '';

/* ================= 語言 ================= */
var LANG = (function () {
  var q = PARAMS.get('lang'); if (q === 'en' || q === 'zh') return q;
  try { var s = localStorage.getItem('rt.lang'); if (s === 'en' || s === 'zh') return s; } catch (e) { }
  var ls = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'zh'];
  return ls.some(function (l) { return /^zh(?:-|$)/i.test(l); }) ? 'zh' : 'en';
})();
RT_LANG = LANG;
/** 介面文字：中文就是鍵，英文查 EN（找不到就顯示中文）；{x} 換成參數 */
function T(zh, a) {
  var s = LANG === 'en' && EN[zh] != null ? EN[zh] : zh;
  return a ? s.replace(/\{(\w+)\}/g, function (_, k) { return a[k] == null ? '' : a[k]; }) : s;
}
function appName() { return T('聖經書報共同追求打卡平台'); }
function setLang(l) {
  LANG = RT_LANG = l;
  try { localStorage.setItem('rt.lang', l); } catch (e) { }
  document.documentElement.lang = l === 'en' ? 'en' : 'zh-Hant';
  document.title = appName();
  if (S) S.sched = buildSchedule(S.plan);
  route();
}
document.documentElement.lang = LANG === 'en' ? 'en' : 'zh-Hant';

var TOUR_VERSION = 6;

var THEMES = {
  brick:  { zh: '磚紅', en: 'Brick red', c: '#B5563C', soft: '#F6EDE3' },
  navy:   { zh: '海軍藍', en: 'Navy', c: '#2F3343', soft: '#ECEDF1' },
  green:  { zh: '福音綠', en: 'Gospel green', c: '#2C5B47', soft: '#E7F0EB' },
  gold:   { zh: '禾場金', en: 'Harvest gold', c: '#9A6B22', soft: '#F6EEDD' },
  purple: { zh: '青年紫', en: 'Youth purple', c: '#5E3D8F', soft: '#EFEAF6' },
  sky:    { zh: '晴空藍', en: 'Sky blue', c: '#2B5C8A', soft: '#E6EFF7' },
};
function themeOf(p) { return THEMES[p && p.theme] || THEMES.brick; }

var $app = document.getElementById('app');
function $(id) { return document.getElementById(id); }
function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var toastTimer;
function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600); }
function loading() { return '<div class="loading" role="status" aria-label="' + T('載入中') + '"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>'; }
function view(html, keepScroll) { var y = window.scrollY; $app.oninput = null; $app.innerHTML = html + footer(); if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0); bindFooter(); }
function setBrand(p) { var th = themeOf(p); document.documentElement.style.setProperty('--brand', p ? th.c : '#B5563C'); document.documentElement.style.setProperty('--soft', p ? th.soft : '#F6EDE3'); }
function footer() { return '<div class="app-ver">' + esc(appName()) + ' <button type="button" id="ver">v' + APP_VERSION + '（' + CHANGELOG[0][1] + '）</button> · <a href="https://isaiah-hub.pages.dev/" style="color:inherit">' + T('網頁總覽') + '</a></div>'; }
function bindFooter() {
  var b = $('ver'); if (!b) return;
  b.onclick = function () {
    modal('<h2>' + T('更新紀錄') + '</h2>' + CHANGELOG.map(function (c) { return '<p><b>v' + c[0] + '</b>（' + c[1] + '）<br><span class="muted">' + esc(LANG === 'en' ? c[3] : c[2]) + '</span></p>'; }).join('') +
      '<button class="ghost" data-close>' + T('關閉') + '</button>');
  };
}
function modal(html) {
  var m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = '<div class="panel" role="dialog" aria-modal="true">' + html + '</div>';
  document.body.appendChild(m);
  m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-close]')) m.remove(); });
  return m;
}
function confirmBox(title, text, ok) {
  return new Promise(function (res) {
    var m = modal('<h2>' + esc(title) + '</h2>' + (text ? '<p class="muted">' + esc(text) + '</p>' : '') +
      '<div class="two"><button class="plain" data-r="0">' + T('取消') + '</button><button class="big" style="margin-top:9px;font-size:16px;padding:12px" data-r="1">' + esc(ok || T('確定')) + '</button></div>');
    m.addEventListener('click', function (e) { var b = e.target.closest('[data-r]'); if (b) { m.remove(); res(b.dataset.r === '1'); } else if (e.target === m) res(false); });
  });
}
function wdLabel(s) { return LANG === 'en' ? rtWdName(s) + ' ' + rtMd(s) : rtMd(s) + '（' + rtWdName(s) + '）'; }
function liffUrl(q) { return 'https://liff.line.me/' + LIFF_ID + (q ? '?' + q : ''); }
/** LINE 從 liff.line.me 打開時，參數放在 liff.state 裏：先拆出來，不用等 LIFF 載入就能顯示畫面 */
function readParams() {
  var q = new URLSearchParams(location.search), st = q.get('liff.state');
  if (st) { try { var s2 = decodeURIComponent(st); var i = s2.indexOf('?'); new URLSearchParams(i >= 0 ? s2.slice(i + 1) : s2).forEach(function (v, k) { q.set(k, v); }); } catch (e) { } q.delete('liff.state'); }
  return q;
}
function go(q) {
  try { history.pushState(null, '', q ? '?' + q : location.pathname); PARAMS = readParams(); }
  catch (e) { PARAMS = new URLSearchParams(q || ''); } // 在不能改網址的框架裏（例如預覽頁）就只換畫面
  route();
}
window.onpopstate = function () { PARAMS = readParams(); route(); };
function copyText(text) {
  var done = function () { toast(T('已複製，可以貼到 LINE')); };
  var fallback = function () { var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast(T('複製失敗')); } ta.remove(); };
  try { navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
}

/* ================= 快取：先顯示上次的畫面，背景再更新 ================= */
function cacheGet(k) { try { var v = JSON.parse(localStorage.getItem('rt.c.' + k) || 'null'); return v && v.t > Date.now() - 14 * 864e5 ? v.d : null; } catch (e) { return null; } }
function cachePut(k, d) { try { localStorage.setItem('rt.c.' + k, JSON.stringify({ t: Date.now(), d: d })); } catch (e) { try { Object.keys(localStorage).filter(function (x) { return x.indexOf('rt.c.') === 0; }).forEach(function (x) { localStorage.removeItem(x); }); } catch (e2) { } } }
function cacheDrop(k) { try { localStorage.removeItem('rt.c.' + k); } catch (e) { } }

/* ================= LIFF（背景載入：有通行證就不用等它） ================= */
var liffReady = null;
function loadLiff() {
  if (DEMO) return Promise.resolve(false);
  if (liffReady) return liffReady;
  liffReady = new Promise(function (res, rej) {
    if (window.liff) return res();
    var s = document.createElement('script'); s.src = 'https://static.line-scdn.net/liff/edge/2/sdk.js'; s.charset = 'utf-8';
    s.onload = res; s.onerror = function () { rej(new Error(T('LINE 元件載入失敗，請檢查網路'))); };
    document.head.appendChild(s);
  }).then(function () { return liff.init({ liffId: LIFF_ID }); }).then(function () {
    var s = getSession(), dec = liff.isLoggedIn() && liff.getDecodedIDToken ? liff.getDecodedIDToken() : null;
    if (s && dec && s.uid && s.uid !== dec.sub) { setSession(null); location.reload(); } // 換了 LINE 帳號
    return true;
  });
  return liffReady;
}

/* ================= 後端 ================= */
var SESSION_KEY = 'rt.session';
function getSession() { try { var s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); return s && s.token && s.expires > Date.now() + 60000 ? s : null; } catch (e) { return null; } }
function setSession(s) { try { if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s)); else localStorage.removeItem(SESSION_KEY); } catch (e) { } }
function post(body) {
  return fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
    .then(function (r) { return r.json(); });
}
function login(ho) {
  return loadLiff().then(function () {
    if (!liff.isLoggedIn()) { liff.login({ redirectUri: location.href }); return new Promise(function () { }); }
    var idToken = liff.getIDToken();
    if (!idToken) { liff.login({ redirectUri: location.href }); return new Promise(function () { }); }
    return post({ action: 'session', idToken: idToken, ho: ho || '' });
  }).then(function (j) {
    if (!j.ok) { if (j.error === 'TOKEN_EXPIRED') { liff.logout(); liff.login({ redirectUri: location.href }); return new Promise(function () { }); } throw new Error(j.error); }
    var p = liff.getDecodedIDToken ? liff.getDecodedIDToken() : null;
    setSession({ token: j.session, expires: j.expires, uid: p && p.sub });
    return j;
  });
}
function api(action, extra) {
  if (DEMO) return demoApi(action, extra || {});
  var s = getSession();
  var run = function (tok) {
    var body = { action: action, session: tok };
    for (var k in extra || {}) body[k] = extra[k];
    return post(body);
  };
  var p = s ? run(s.token) : login().then(function (j) { return run(j.session); });
  return p.then(function (j) {
    if (!j.ok && j.error === 'SESSION_EXPIRED') { setSession(null); return login().then(function (k) { return run(k.session); }); }
    return j;
  }).then(function (j) { if (!j.ok) throw new Error(T(j.error || '發生錯誤')); return j; });
}

/* ================= 路由 ================= */
var S = null;        // 目前這個計畫的狀態
var justDone = false;
var weekCursor = null;
function route() {
  if (TOUR) endTour();
  if (PARAMS.has('install')) return renderInstall();
  if (PARAMS.get('ho')) return renderLinked();
  if (PARAMS.get('page') === 'admin') return renderAdmin();
  if (PARAMS.get('page') === 'mydata') return renderMyData();
  if (PARAMS.has('new')) return renderEdit(null);
  var pid = PARAMS.get('p');
  if (pid) return loadPlan(pid);
  return renderHome();
}
function fail(e) {
  view('<div class="card center"><h2>' + T('出了點狀況') + '</h2><p class="muted">' + esc((e && e.message) || e) + '</p><button class="ghost" onclick="location.reload()">' + T('重新整理') + '</button><button class="plain" id="toHome">' + T('回首頁') + '</button></div>');
  if ($('toHome')) $('toHome').onclick = function () { go(''); };
}

/* ================= 首頁：我的計畫 ================= */
function langBtn() { return '<button class="lang" id="lang" aria-label="' + T('切換語言') + '">' + (LANG === 'en' ? '中文' : 'EN') + '</button>'; }
function topBar(opts) {
  opts = opts || {};
  if (opts.back) return '<div class="top"><button class="back" id="back" aria-label="' + T('返回') + '">‹</button><div class="grow"><div class="t">' + esc(opts.title) + '</div>' + (opts.sub ? '<div class="s">' + esc(opts.sub) + '</div>' : '') + '</div>' + (opts.right || '') + langBtn() + '</div>';
  return '<div class="top"><img class="logo" src="icons/icon-192.png" alt=""><div class="grow"><div class="t">' + esc(appName()) + '</div><div class="s">' + T('在 LINE 裏一起讀經、讀書報，每天打卡互相激勵') + '</div></div>' + langBtn() + '</div>';
}
function bindTop(to) {
  if ($('back')) $('back').onclick = function () { if (history.length > 1 && !to) history.back(); else go(to || ''); };
  if ($('lang')) $('lang').onclick = function () { setLang(LANG === 'en' ? 'zh' : 'en'); };
}
function renderHome() {
  setBrand(null);
  var cached = cacheGet('home');
  if (cached) homeView(cached); else { view(topBar() + loading()); bindTop(''); }
  api('home').then(function (j) {
    cachePut('home', j);
    if (PARAMS.get('p') || PARAMS.has('new') || PARAMS.get('page')) return; // 已經換頁了
    if (!cached || JSON.stringify(cached) !== JSON.stringify(j)) homeView(j, !!cached);
    prefetch(j.plans);
  }).catch(function (e) { if (!cached) fail(e); else toast(e.message); });
}
/** 背景先抓前幾個計畫，點進去就不用等 */
function prefetch(plans) {
  if (DEMO) return;
  (plans || []).filter(function (p) { return !p.ended; }).slice(0, 4).forEach(function (p, i) {
    setTimeout(function () { api('plan', { planId: p.id }).then(function (j) { cachePut('plan.' + p.id, j); }).catch(function () { }); }, 300 + i * 250);
  });
}
function homeView(j, keepScroll) {
  var html = topBar();
  if (!j.plans.length) html += '<div class="card empty"><div class="e">📖</div><h2>' + T('還沒有共同追求計畫') + '</h2><p class="muted">' + T('建立一個，發邀請圖卡到 LINE 群組，大家就能一起讀、一起打卡。') + '</p></div>';
  else html += j.plans.map(planCard).join('');
  html += '<button class="big" id="new">' + T('＋ 建立共同追求計畫') + '</button>';
  if (j.all && j.all.length) {
    html += '<details class="card" style="margin-top:14px"><summary><b>' + T('平台上所有計畫（{n}）', { n: j.all.length }) + '</b><span class="muted">' + T('・平台管理員') + '</span></summary>' +
      j.all.map(function (p) { return '<div class="row"><div><b>' + esc(p.title) + '</b><div class="muted small">' + esc([p.tag, p.creator, rtMd(p.start) + '～' + rtMd(p.end), T('{n} 人', { n: p.members }), p.open ? '' : T('已關閉')].filter(Boolean).join('・')) + '</div></div><button class="mini" data-open="' + esc(p.id) + '">' + T('開啟') + '</button></div>'; }).join('') + '</details>';
  }
  var canAdmin = (j.me && j.me.isAdmin) || j.plans.some(function (p) { return p.mine; });
  html += '<div class="two" style="margin-top:4px">' + (canAdmin ? '<button class="plain" id="admin">' + T('🛠 後台管理') + '</button>' : '<span></span>') + (isStandalone() ? '<span></span>' : '<button class="plain" id="installApp">' + T('📲 安裝到主畫面') + '</button>') + '</div>';
  html += '<button class="link" id="mydata">' + T('我的個人資料') + '</button><button class="link" id="tour">' + T('使用說明') + '</button>';
  view(html, keepScroll);
  bindTop('');
  $('new').onclick = function () { go('new=1'); };
  $('mydata').onclick = function () { go('page=mydata'); };
  $('tour').onclick = tourHere;
  if ($('admin')) $('admin').onclick = function () { go('page=admin'); };
  if ($('installApp')) $('installApp').onclick = function () { startInstall(null); };
  $$('[data-open]').forEach(function (b) { b.onclick = function () { go('p=' + b.dataset.open); }; });
  $$('[data-plan]').forEach(function (b) { b.onclick = function () { go('p=' + b.dataset.plan); }; });
  autoTour('home');
}
/** 首頁摘要的標題是後端算的中文；聖經計畫用章節資料依目前語言重組 */
function dayLabel(x) { return x.bc && x.bc.length && LANG === 'en' ? sliceLabel('bible', x.bc.map(function (y) { return { b: y[0], c: y[1] }; })) : x.label; }
function localToday() { return DEMO ? DEMO_TODAY : rtS(new Date(Date.now() + 8 * 3600e3)); }
function planCard(p) {
  var th = themeOf(p), st;
  if (p.ended) st = '<span class="chip gray">' + T('已結束') + '</span>';
  else if (!p.today) st = p.next && localToday() >= p.start ? '<span class="chip gray">' + T('今天休息') + '</span>' : '<span class="chip gray">' + (p.next ? T('{d} 開始', { d: rtMd(p.next.date) }) : '') + '</span>';
  else st = p.today.done ? '<span class="chip ok">' + T('✅ 今天讀完了') + '</span>' : '<span class="chip">' + T('今天還沒讀') + '</span>';
  var today = p.today ? T('今天讀 {x}', { x: esc(dayLabel(p.today)) }) : p.next ? T('下次 {d}：{x}', { d: rtMd(p.next.date), x: esc(dayLabel(p.next)) }) : '';
  return '<button class="plan" style="--pc:' + th.c + '" data-plan="' + esc(p.id) + '">' +
    '<div class="ps">' + esc([p.tag, rtMd(p.start) + '～' + rtMd(p.end), T('{n} 人', { n: p.members })].filter(Boolean).join(' · ')) + '</div>' +
    '<div class="pt">' + esc(p.title) + '</div>' +
    '<div class="today"><b>' + today + '</b>' + st + '</div>' +
    '<div class="bar"><i style="width:' + p.pct + '%"></i></div>' +
    '<div class="ps" style="margin-top:6px">' + T('我的進度 {p}%', { p: p.pct }) + (p.streak ? T('・連續 {n} 天 🔥', { n: p.streak }) : '') + (p.today ? T('・今天 {d} / {n} 人讀完', { d: p.doneToday, n: p.members }) : '') + '</div></button>';
}

/* ================= 計畫頁 ================= */
function loadPlan(pid) {
  var cached = cacheGet('plan.' + pid), shown = false;
  if (S && S.plan.id === pid) { render(); shown = true; }
  else if (cached) { keep(cached); render(); shown = true; }
  else view(loading());
  api('plan', { planId: pid }).then(function (j) {
    cachePut('plan.' + pid, j);
    if (PARAMS.get('p') !== pid) return;
    var changed = !S || S.plan.id !== pid || JSON.stringify(stripLocal(S)) !== JSON.stringify(j);
    keep(j);
    if (!shown || (changed && !editingNow())) render(shown);
  }).catch(function (e) {
    if (/找不到這個計畫|not found/i.test(e.message)) { cacheDrop('plan.' + pid); cacheDrop('home'); if (S && S.plan.id === pid) S = null; return fail(e); }
    if (!S || S.plan.id !== pid) fail(e); else toast(e.message);
  });
}
function stripLocal(s) { var o = {}; for (var k in s) if (k !== 'sched') o[k] = s[k]; return o; }
function editingNow() { var a = document.activeElement; return (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) || PARAMS.get('page') === 'edit'; }
function keep(j) { S = j; S.sched = buildSchedule(S.plan); }
function render(keepScroll) {
  setBrand(S.plan);
  var pg = PARAMS.get('page') || 'today';
  // 建立者或平台管理員還沒加入：設定、本週、成員照樣能看能管；今天、日程要先加入才能打卡
  if (!S.me.joined && !(S.me.canManage && /^(edit|week|members)$/.test(pg))) return renderJoin();
  if (pg === 'week') return renderWeek(keepScroll);
  if (pg === 'sched') return renderSched(keepScroll);
  if (pg === 'members') return renderMembers(keepScroll);
  if (pg === 'edit') return S.me.canManage ? renderEdit(S.plan) : renderToday(keepScroll);
  renderToday(keepScroll);
}
function planTop() {
  var right = S.me.canManage ? '<button class="mini" id="toEdit">' + T('設定') + '</button>' : '';
  return topBar({ back: true, title: S.plan.title, sub: [S.plan.tag, planScope(S.plan)].filter(Boolean).join(' · '), right: right });
}
function planTabs(on) {
  var t = [['today', T('今天')], ['week', T('本週')], ['sched', T('日程')], ['members', T('成員 {n}', { n: S.members.length })]];
  return '<div class="tabs" role="tablist">' + t.map(function (x) { return '<button role="tab" data-tab="' + x[0] + '" class="' + (x[0] === on ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
}
function bindPlanChrome() {
  bindTop('');
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { weekCursor = null; go('p=' + S.plan.id + (b.dataset.tab === 'today' ? '' : '&page=' + b.dataset.tab)); }; });
  if ($('toEdit')) $('toEdit').onclick = function () { go('p=' + S.plan.id + '&page=edit'); };
}
function minutesText() { return S.plan.minutes ? T('約 {m}', { m: S.plan.minutes }) : ''; }
function readingLinks(day) {
  var rows = [], groups = {};
  dayLinks(S.plan, day).forEach(function (l) { (groups[l.src.id] = groups[l.src.id] || { src: l.src, items: [] }).items.push(l); });
  Object.keys(groups).forEach(function (k) {
    var g = groups[k], name = g.src.icon + ' ' + (LANG === 'en' ? g.src.en : g.src.zh);
    if (g.src.per === 'site') rows.push('<a class="src-site" href="' + esc(g.items[0].url) + '" target="_blank" rel="noopener">' + esc(name) + '</a>');
    else rows.push('<div class="src-row"><span class="src-name">' + esc(name) + '</span>' + g.items.map(function (l) { return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>'; }).join('') + '</div>');
  });
  var extra = [];
  (day && day.links || []).slice(0, 6).forEach(function (l) { extra.push('<a href="' + esc(l.u) + '" target="_blank" rel="noopener">📄 ' + esc(l.t) + '</a>'); });
  if (S.plan.cfg.link) extra.push('<a href="' + esc(S.plan.cfg.link) + '" target="_blank" rel="noopener">🔗 ' + T('打開讀的內容') + '</a>');
  var sites = rows.filter(function (r) { return r.indexOf('src-site') >= 0; }), chRows = rows.filter(function (r) { return r.indexOf('src-site') < 0; });
  if (!chRows.length && !sites.length && !extra.length) return '';
  return '<div class="reading-links">' + chRows.join('') + (extra.length || sites.length ? '<div class="src-row">' + extra.join('') + sites.join('') + '</div>' : '') + '</div>';
}
function myCheck(date) { var m = S.checks[S.me.userId]; return m && m[date]; }
function renderToday(keepScroll) {
  var today = S.today, me = personalStats(S.plan, S.sched, S.checks, S.me.userId, today);
  var b = todayBoard(S.plan, S.sched, S.checks, S.members, today);
  var first = S.sched[0], last = S.sched[S.sched.length - 1];
  var nextDay = S.sched.filter(function (d) { return d.date > today; })[0];
  var html = planTop() + planTabs('today');

  if (me.done >= me.days && me.days) html += '<div class="card trophy"><div class="tour-ill">🏆</div><h2 class="center">' + T('全部讀完了！感謝主') + '</h2><p class="muted center">' + T('{d} 天、{p} 遍，一起跑完了這段路。', { d: me.days, p: me.passTotal }) + '</p><button class="ghost" id="shareDone">' + T('分享讀完了的喜樂') + '</button></div>';

  html += '<div class="card">';
  if (me.todayDay) {
    var day = me.todayDay, mine = myCheck(today);
    html += '<div class="muted">' + esc(S.plan.tag ? S.plan.tag + ' · ' : '') + wdLabel(today) + '</div><h1>' + T('今天讀 {x}', { x: esc(day.label) }) + '</h1>' +
      '<div class="pass">' + esc([passLabel(day, S.plan), minutesText()].filter(Boolean).join(' · ')) + '</div>' + readingLinks(day);
    if (me.todayDone) {
      if (justDone) html += '<div class="confetti">🎉</div>';
      html += '<div class="done-banner">' + (me.streak >= 2 ? T('✅ 今天讀完了，連續 {n} 天 🔥', { n: me.streak }) : T('✅ 今天讀完了！')) + '</div>';
      html += mine && mine.note ? '<div class="note-show">💬 ' + esc(mine.note) + ' <button class="link" id="editNote" style="display:inline;padding:0 0 0 6px">' + T('修改') + '</button></div>' :
        '<div class="note-box"><input id="note" maxlength="100" placeholder="' + T('留一句今天的享受（選填）') + '"><button class="mini" id="saveNote">' + T('送出') + '</button></div>';
      html += '<button class="ghost" id="share">' + T('把今天的進度卡發到群組') + '</button>' +
        '<button class="link" id="undo">' + T('按錯了，取消今天的打卡') + '</button>';
    } else {
      html += '<button class="big" id="done">' + T('✅ 我讀完了') + '</button>';
      if (me.streak >= 1) html += '<p class="muted center" style="margin:8px 0 0">' + T('已經連續 {n} 天，今天讀完就變 {m} 天 🔥', { n: me.streak, m: me.streak + 1 }) + '</p>';
    }
  } else if (first && today < first.date) {
    html += '<div class="muted">' + wdLabel(today) + '</div><h1>' + T('還沒開始') + '</h1><div class="pass">' + T('{n} 天後（{d}）開始', { n: rtDiff(today, first.date), d: wdLabel(first.date) }) + '</div>' +
      '<div class="info-banner">' + T('第一天讀 {x}', { x: esc(first.label) }) + '</div>';
  } else if (last && today > last.date) {
    html += '<h1>' + T('計畫已經結束') + '</h1><div class="done-banner">' + T('一起讀完了，感謝主！🙏') + '</div>' + (me.missed.length ? '<p class="muted center">' + T('還有 {n} 天可以補讀', { n: me.missed.length }) + '</p>' : '') +
      (S.me.canManage ? '<button class="ghost" id="again">' + T('用這個計畫再建一個') + '</button>' : '');
  } else {
    html += '<div class="muted">' + wdLabel(today) + '</div><h1>' + T('今天是休息日 ☕') + '</h1>' + (nextDay ? '<div class="info-banner">' + T('下次 {d}：{x}', { d: wdLabel(nextDay.date), x: esc(nextDay.label) }) + '</div>' : '');
  }
  html += '</div>';

  if (b.day) {
    html += '<div class="card board"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><h2>' + T('今天 {d} / {n} 人讀完', { d: b.done.length, n: b.total }) + '</h2><span class="muted small">' + (b.groupStreak ? T('🔥 全員連續 {n} 天', { n: b.groupStreak }) : T('全員到齊開始連續')) + '</span></div>' +
      '<div class="bar" style="margin:0 0 10px"><i style="width:' + (b.total ? Math.round(b.done.length / b.total * 100) : 0) + '%"></i></div>';
    if (b.done.length) html += b.done.map(function (m, i) {
      var c = S.checks[m.userId] && S.checks[m.userId][today];
      return '<div class="who"><span>' + (i + 1) + '. ' + esc(m.name) + (i === 0 ? ' 🥇' : '') + (m.userId === S.me.userId ? T('（我）') : '') + (c && c.note ? '<small class="wn">💬 ' + esc(c.note) + '</small>' : '') + '</span><span class="ck">✓</span></div>';
    }).join('');
    if (b.left.length) html += '<div style="margin-top:10px;font-weight:700">' + T('⏳ 還在路上') + ' <span class="muted">' + T('{n} 人', { n: b.left.length }) + '</span></div><div class="left">' + b.left.map(function (m) { return esc(m.name); }).join(T('、')) + '</div>' +
      '<div class="cheer">' + T('再 {n} 人，今天就全員到齊 💪', { n: b.left.length }) + '</div>';
    else if (b.total) html += '<div class="cheer">' + T('🎉 今天全員到齊！') + '</div>';
    html += '<div class="board-tools no-shot">' + (b.left.length ? '<button class="plain" id="remind">' + T('📣 提醒大家') + '</button>' : '') + '<button class="plain" id="copyBoard">' + T('📋 複製文字') + '</button><button class="plain" id="shotBoard">' + T('🖼 存成圖片') + '</button><button class="plain" id="projBoard">' + T('📺 投影') + '</button></div></div>';
  }

  html += '<div class="card"><h2>' + T('我的進度') + '</h2><div class="stats">' +
    '<div><b>' + me.streak + '</b>' + T('連續天數 🔥') + '</div><div><b>' + me.done + '</b>' + T('已讀 / {n} 天', { n: me.days }) + '</div>' +
    (me.passTotal > 1 ? '<div><b>' + me.passes + '</b>' + T('讀完遍數 / {n}', { n: me.passTotal }) + '</div>' : '<div><b>' + me.pct + '%</b>' + T('完成度') + '</div>') + '</div>';
  if (me.passTotal > 1 && me.passTotal <= 20) html += '<div class="dots">' + Array.apply(null, Array(me.passTotal)).map(function (_, i) { return '<span class="' + (i < me.passes ? 'on' : '') + '"></span>'; }).join('') + '</div><div class="muted small">' + T('{n} 遍的進度（每讀完一遍亮一格）', { n: me.passTotal }) + '</div>';
  else html += '<div class="bar"><i style="width:' + me.pct + '%"></i></div>';
  html += '<div class="badges">' + me.badges.map(function (x) { return '<div class="badge ' + (x.got ? '' : 'off') + '"><i>' + x.icon + '</i>' + x.name + '</div>'; }).join('') + '</div></div>';

  if (me.missed.length) {
    html += '<div class="card"><h2>' + T('補讀（{n} 天）', { n: me.missed.length }) + '</h2><p class="muted" style="margin-top:-4px">' + T('補讀會算進遍數，連續天數只算當天讀完的。') + '</p>';
    me.missed.slice(-7).reverse().forEach(function (s) { html += '<div class="row"><span>' + rtMd(s.date) + ' · ' + esc(s.label) + '</span><button class="mini" data-d="' + s.date + '">' + T('補讀完了') + '</button></div>'; });
    if (me.missed.length > 7) html += '<p class="muted small">' + T('更早的 {n} 天在「日程」裏也可以補讀', { n: me.missed.length - 7 }) + '</p>';
    html += '</div>';
  }

  html += '<button class="ghost" id="invite">' + T('💌 邀請大家一起讀（發邀請圖卡）') + '</button>' +
    '<button class="plain" id="qrInvite">' + T('📱 QR 碼當面邀請') + '</button>' +
    '<button class="plain" id="pickShare">' + T('把進度卡發到其他群組或朋友') + '</button>' +
    '<button class="plain" id="install">' + T('📲 把這個計畫加到手機主畫面') + '</button>';
  view(html, keepScroll);
  bindPlanChrome();

  if ($('done')) $('done').onclick = function () { checkIn(today); };
  if ($('share')) $('share').onclick = function () { shareProgress(); };
  if ($('saveNote')) {
    var sendNote = function () { var v = $('note').value.trim(); if (!v) { toast(T('請輸入一句話')); return; } saveNote(today, v); };
    $('saveNote').onclick = sendNote;
    $('note').onkeydown = function (e) { if (e.key === 'Enter') sendNote(); };
  }
  if ($('editNote')) $('editNote').onclick = function () {
    var cur = (myCheck(today) || {}).note || '';
    var m = modal('<h2>' + T('今天的享受') + '</h2><input id="nEd" maxlength="100" value="' + esc(cur) + '"><button class="big" id="nGo">' + T('儲存') + '</button><button class="link" data-close>' + T('取消') + '</button>');
    m.querySelector('#nGo').onclick = function () { var v = m.querySelector('#nEd').value.trim(); m.remove(); if (v) saveNote(today, v); };
  };
  if ($('undo')) $('undo').onclick = function () {
    confirmBox(T('取消今天的打卡？'), '', T('取消打卡')).then(function (ok) {
      if (!ok) return;
      var prev = myCheck(today); delete S.checks[S.me.userId][today]; justDone = false; renderToday(true);
      api('unreport', { planId: S.plan.id, date: today }).then(function (j) { keep(j); cachePut('plan.' + S.plan.id, j); cacheDrop('home'); toast(T('已取消')); })
        .catch(function (e) { S.checks[S.me.userId][today] = prev; renderToday(true); toast(e.message); });
    });
  };
  $$('[data-d]').forEach(function (bt) { bt.onclick = function () { checkIn(bt.dataset.d, true); }; });
  if ($('remind')) $('remind').onclick = function () { send(reminderCard()); };
  if ($('copyBoard')) $('copyBoard').onclick = function () { copyText(boardText()); };
  if ($('shotBoard')) $('shotBoard').onclick = function () { saveImage(document.querySelector('.board'), S.plan.title); };
  if ($('projBoard')) $('projBoard').onclick = projectBoard;
  $('qrInvite').onclick = showQr;
  if ($('shareDone')) $('shareDone').onclick = function () { send(finishCard()); };
  if ($('again')) $('again').onclick = function () { F = null; go('new=1&from=' + S.plan.id); };
  $('invite').onclick = function () { shareInvite(); };
  $('pickShare').onclick = function () { pick(progressCard(), false); };
  $('install').onclick = function () { startInstall(S.plan); };
  if (PARAMS.get('invite')) { PARAMS.delete('invite'); try { history.replaceState(null, '', '?' + PARAMS.toString()); } catch (e) { } inviteNudge(); }
  else autoTour('plan');
}
/** 打卡：畫面先變（樂觀更新），背景再存；失敗就還原 */
function checkIn(date, isMakeUp) {
  var uid = S.me.userId, pid = S.plan.id;
  if (myCheck(date)) return;
  (S.checks[uid] = S.checks[uid] || {})[date] = { at: '9999', late: date < S.today, pending: true };
  if (!isMakeUp) justDone = true;
  render(true);
  api('report', { planId: pid, date: date }).then(function (j) {
    keep(j); cachePut('plan.' + pid, j); cacheDrop('home');
    if (S.plan.id === pid) render(true);
    if (isMakeUp) toast(T('補讀記下來了 👍')); else afterReport();
  }).catch(function (e) {
    if (S.checks[uid]) delete S.checks[uid][date];
    justDone = false; render(true); toast(e.message);
  });
}
function saveNote(date, note) {
  var c = myCheck(date); if (c) c.note = note;
  render(true);
  api('report', { planId: S.plan.id, date: date, note: note }).then(function (j) {
    keep(j); cachePut('plan.' + S.plan.id, j); render(true);
    if (inChat()) {
      var m = modal('<div class="tour-ill">💬</div><h2 class="center">' + T('也發到群組嗎？') + '</h2><p class="muted center">' + esc(note) + '</p><button class="big" id="nSend">' + T('發到群組') + '</button><button class="link" data-close>' + T('不用') + '</button>');
      m.querySelector('#nSend').onclick = function () { m.remove(); sendHere(noteCard(note)); };
    } else toast(T('已儲存'));
  }).catch(function (e) { toast(e.message); });
}
function inviteNudge() {
  var m = modal('<div class="tour-ill">💌</div><h2 class="center">' + T('計畫建立好了！') + '</h2><p class="muted center">' + T('發邀請圖卡到 LINE 群組或朋友，大家點「一起讀」就加入了。') + '</p><button class="big" id="nInv">' + T('發邀請圖卡') + '</button><button class="link" data-close>' + T('等一下再發') + '</button>');
  m.querySelector('#nInv').onclick = function () { m.remove(); shareInvite(); };
}
function boardText() {
  var b = todayBoard(S.plan, S.sched, S.checks, S.members, S.today), day = b.day;
  var lines = [S.plan.title + ' ' + wdLabel(S.today)];
  if (day) lines.push(T('今天讀 {x}', { x: day.label }) + (passLabel(day, S.plan) ? (LANG === 'en' ? ' (' + passLabel(day, S.plan) + ')' : '（' + passLabel(day, S.plan) + '）') : ''));
  lines.push(T('✅ 讀完了 {d}/{n}', { d: b.done.length, n: b.total }));
  b.done.forEach(function (m, i) { var c = S.checks[m.userId][S.today]; lines.push((i + 1) + '. ' + m.name + (c && c.note ? '：' + c.note : '')); });
  if (b.left.length) lines.push(T('⏳ 還在路上：{x}', { x: b.left.map(function (m) { return m.name; }).join(T('、')) }));
  lines.push(liffUrl('p=' + S.plan.id));
  return lines.join('\n');
}

/* ---------- 加入 ---------- */
function renderJoin() {
  var p = S.plan, sched = S.sched, n = sched.length;
  var head = '<div class="muted">' + esc([p.tag, rtMd(p.start) + '–' + rtMd(scheduleEnd(sched, p))].filter(Boolean).join(' · ')) + '</div>' +
    '<h1>' + esc(p.title) + '</h1><p class="muted" style="margin:4px 0 0">' + esc(planScope(p)) + (passesOf(p) > 1 ? T('・讀 {n} 遍', { n: passesOf(p) }) : '') + T('・共 {n} 天', { n: n }) + (p.minutes ? T('・每天約 {m}', { m: esc(p.minutes) }) : '') + '</p>' +
    (p.desc ? '<p style="white-space:pre-wrap">' + esc(p.desc) + '</p>' : '') +
    '<p class="muted small">' + T('已有 {n} 人加入', { n: S.members.length }) + (S.members.length ? '：' + esc(S.members.slice(0, 12).map(function (m) { return m.name; }).join(T('、'))) + (S.members.length > 12 ? '…' : '') : '') + '</p>';
  if (!p.open && !S.me.canManage) { view(topBar({ back: true, title: T('共同追求') }) + '<div class="card">' + head + '<div class="info-banner">' + T('這個計畫已經關閉加入') + '</div></div>'); bindTop(''); return; }
  if (renderJoin.typing && renderJoin.typing !== p.id) renderJoin.typing = false;
  if (S.unclaimed.length && !renderJoin.typing) {
    view(topBar({ back: true, title: T('加入共同追求') }) + '<div class="card">' + head + '<h2 style="margin-top:16px">' + T('歡迎加入 👋 請點選你的名字') + '</h2>' +
      S.unclaimed.map(function (u) { return '<button class="ghost pick" data-slot="' + esc(u.slot) + '">' + esc(u.name) + '</button>'; }).join('') +
      '<button class="link" id="other">' + T('名單上沒有我') + '</button></div>');
    bindTop('');
    $$('.pick').forEach(function (b) {
      b.onclick = function () {
        confirmBox(T('你是「{n}」嗎？', { n: b.textContent }), '', T('是我')).then(function (ok) {
          if (!ok) return;
          $$('.pick').forEach(function (x) { x.disabled = true; });
          api('join', { planId: p.id, slot: b.dataset.slot }).then(function (j) { keep(j); cacheDrop('home'); render(); toast(T('加入了，一起讀吧！')); }).catch(function (e) { $$('.pick').forEach(function (x) { x.disabled = false; }); toast(e.message); });
        });
      };
    });
    $('other').onclick = function () { renderJoin.typing = p.id; renderJoin(); };
    return;
  }
  view(topBar({ back: true, title: T('加入共同追求') }) + '<div class="card">' + head + '<h1 style="margin-top:16px">' + T('歡迎加入 👋') + '</h1>' +
    '<h2 style="margin-top:14px">' + T('你想在卡片上顯示的名字') + '</h2><input id="nm" maxlength="20" value="' + esc(S.me.name || S.me.lineName) + '" aria-label="' + T('你想在卡片上顯示的名字') + '">' +
    '<button class="big" id="go">' + T('開始') + '</button>' +
    (S.me.canManage ? '<div class="two" style="margin-top:8px"><button class="plain" id="mgEdit">' + T('⚙️ 計畫設定') + '</button><button class="plain" id="mgMembers">' + T('👥 看成員進度') + '</button></div><p class="muted small center">' + T('你可以管理這個計畫；不加入也能修改設定、看成員進度。') + '</p>' : '') + '</div>');
  bindTop('');
  if ($('mgEdit')) $('mgEdit').onclick = function () { go('p=' + p.id + '&page=edit'); };
  if ($('mgMembers')) $('mgMembers').onclick = function () { go('p=' + p.id + '&page=members'); };
  $('go').onclick = function () {
    var b = this, nm = $('nm').value.trim();
    if (!nm) { toast(T('請輸入名字')); return; }
    b.disabled = true;
    api('join', { planId: p.id, name: nm }).then(function (j) { keep(j); cacheDrop('home'); render(); toast(T('加入了，一起讀吧！')); }).catch(function (e) { b.disabled = false; toast(e.message); });
  };
}

/* ---------- 本週 ---------- */
function renderWeek(keepScroll) {
  var g = weekGrid(S.plan, S.sched, S.checks, S.members, weekCursor || S.today, S.today);
  var icon = { done: '✅', late: '☑️', missing: '·', today: '⏳', future: '', rest: '<span class="muted small">' + T('休') + '</span>' };
  var html = planTop() + planTabs('week') + '<div class="card"><div class="weeknav"><button id="prev" aria-label="' + T('上一週') + '" ' + (g.hasPrev ? '' : 'disabled') + '>‹</button>' +
    '<div class="center"><b>' + rtMd(g.from) + ' – ' + rtMd(g.to) + '</b></div><button id="next" aria-label="' + T('下一週') + '" ' + (g.hasNext ? '' : 'disabled') + '>›</button></div>';
  html += '<div class="scroll"><table><tr><th></th>' + g.days.map(function (d) { return '<th class="' + (d === S.today ? 'today' : '') + '">' + rtMd(d) + '<br>' + rtWdName(d) + '</th>'; }).join('') + '</tr>';
  g.rows.forEach(function (r) {
    html += '<tr><td class="name">' + esc(r.name) + (r.userId === S.me.userId ? T('（我）') : '') + '</td>' + r.cells.map(function (c, i) { return '<td class="' + (g.days[i] === S.today ? 'today' : '') + '">' + icon[c] + '</td>'; }).join('') + '</tr>';
  });
  html += '</table></div><p class="muted small">' + T('✅ 當天讀完　☑️ 補讀　⏳ 今天還在路上') + '</p></div>';
  var b = todayBoard(S.plan, S.sched, S.checks, S.members, S.today);
  html += '<div class="card"><h2>' + T('今天 {d} / {n} 人讀完', { d: b.done.length, n: b.total }) + '</h2><p class="muted">' + (b.groupStreak > 0 ? T('🔥 全員已經連續 {n} 天到齊！', { n: b.groupStreak }) : T('大家都在當天讀完，全員連續天數就會開始累積。')) + '</p>' +
    '<button class="ghost" id="share">' + T('把今天的進度卡發到群組') + '</button></div>';
  view(html, keepScroll);
  bindPlanChrome();
  $('prev').onclick = function () { weekCursor = rtAdd(g.from, -7); renderWeek(); };
  $('next').onclick = function () { weekCursor = rtAdd(g.from, 7); renderWeek(); };
  $('share').onclick = function () { shareProgress(); };
}

/* ---------- 日程 ---------- */
function renderSched(keepScroll) {
  var mine = S.checks[S.me.userId] || {};
  var html = planTop() + planTabs('sched') + '<div class="card sched"><h2>' + T('全部日程（{n} 天）', { n: S.sched.length }) + '</h2>';
  html += S.sched.map(function (d) {
    var c = mine[d.date], cls = d.date < S.today ? 'past' : d.date === S.today ? 'now' : '';
    var st = c ? (c.late ? '☑️' : '✅') : d.date <= S.today ? '<button class="mini" data-d="' + d.date + '">' + (d.date === S.today ? T('讀完了') : T('補讀')) + '</button>' : '';
    var mu = mainLink(S.plan, d), link = mu ? ' <a class="vlink" href="' + esc(mu) + '" target="_blank" rel="noopener" aria-label="' + T('讀經文') + '">' + (d.bc && d.bc.length ? '📖' : '📄') + '</a>' : '';
    return '<div class="row ' + cls + '" ' + (d.date === S.today ? 'id="nowRow"' : '') + '><span class="d">' + wdLabel(d.date) + '</span><span class="lbl">' + esc(d.label) + (passLabel(d, S.plan) ? ' <span class="muted small">' + passLabel(d, S.plan) + '</span>' : '') + link + '</span><span>' + st + '</span></div>';
  }).join('');
  html += '</div>';
  view(html, keepScroll);
  bindPlanChrome();
  if ($('nowRow') && !keepScroll) $('nowRow').scrollIntoView({ block: 'center' });
  $$('[data-d]').forEach(function (bt) { bt.onclick = function () { checkIn(bt.dataset.d, bt.dataset.d < S.today); }; });
}

/* ---------- 成員 ---------- */
function renderMembers(keepScroll) {
  var rows = S.members.map(function (m) { var st = personalStats(S.plan, S.sched, S.checks, m.userId, S.today); return { m: m, st: st }; })
    .sort(function (a, b) { return b.st.done - a.st.done || b.st.streak - a.st.streak; });
  var html = planTop() + planTabs('members') + '<div class="card members-card"><h2>' + T('成員（{n} 人）', { n: S.members.length }) + '</h2>';
  html += rows.map(function (x) {
    return '<div class="row"><div><b>' + esc(x.m.name) + (x.m.userId === S.me.userId ? T('（我）') : '') + '</b><div class="muted small">' + T('已讀 {d} 天・{p}%', { d: x.st.done, p: x.st.pct }) + (x.st.passTotal > 1 ? T('・{n} 遍', { n: x.st.passes }) : '') + (x.st.streak ? T('・連續 {n} 天 🔥', { n: x.st.streak }) : '') + '</div></div>' +
      (x.m.userId === S.me.userId ? '<button class="mini" id="rename">' + T('改名字') + '</button>' : S.me.canManage ? '<button class="mini danger" data-rm="' + esc(x.m.userId) + '" data-n="' + esc(x.m.name) + '">' + T('移除') + '</button>' : '') + '</div>';
  }).join('');
  html += '<div class="two no-shot"><button class="plain" id="copyAll">' + T('📋 複製全部進度') + '</button><button class="plain" id="shotAll">' + T('🖼 存成圖片') + '</button></div></div><button class="ghost" id="invite">' + T('💌 邀請更多人一起讀') + '</button>';
  if (S.plan.creatorId !== S.me.userId && S.me.joined) html += '<button class="link danger" id="leave">' + T('退出這個計畫') + '</button>';
  view(html, keepScroll);
  bindPlanChrome();
  $('invite').onclick = function () { shareInvite(); };
  $('shotAll').onclick = function () { saveImage(document.querySelector('.members-card'), S.plan.title + '-' + T('成員')); };
  $('copyAll').onclick = function () {
    copyText([S.plan.title + ' ' + wdLabel(S.today)].concat(rows.map(function (x, i) { return (i + 1) + '. ' + x.m.name + ' ' + T('已讀 {d} 天・{p}%', { d: x.st.done, p: x.st.pct }) + (x.st.streak ? T('・連續 {n} 天 🔥', { n: x.st.streak }) : ''); })).join('\n'));
  };
  if ($('rename')) $('rename').onclick = function () {
    var m = modal('<h2>' + T('卡片上顯示的名字') + '</h2><input id="rn" maxlength="20" value="' + esc(S.me.name) + '"><button class="big" id="rnGo">' + T('儲存') + '</button><button class="link" data-close>' + T('取消') + '</button>');
    m.querySelector('#rnGo').onclick = function () { var v = m.querySelector('#rn').value.trim(); if (!v) return; m.remove(); api('rename', { planId: S.plan.id, name: v }).then(function (j) { keep(j); renderMembers(); toast(T('改好了')); }).catch(function (e) { toast(e.message); }); };
  };
  $$('[data-rm]').forEach(function (b) {
    b.onclick = function () {
      confirmBox(T('移除「{n}」？', { n: b.dataset.n }), T('他的打卡紀錄也會一起刪除。'), T('移除')).then(function (ok) {
        if (ok) api('removeMember', { planId: S.plan.id, userId: b.dataset.rm }).then(function (j) { keep(j); renderMembers(); toast(T('已移除')); }).catch(function (e) { toast(e.message); });
      });
    };
  });
  if ($('leave')) $('leave').onclick = function () {
    confirmBox(T('退出這個計畫？'), T('你的打卡紀錄會一起刪除。'), T('退出')).then(function (ok) {
      if (ok) api('leave', { planId: S.plan.id }).then(function () { cacheDrop('plan.' + S.plan.id); cacheDrop('home'); S = null; go(''); toast(T('已退出')); }).catch(function (e) { toast(e.message); });
    });
  };
}

/* ================= 建立／修改計畫 ================= */
var PRESETS = [
  ['彼得前後書', [[59, 1, 60, 3]]], ['新約', [[39, 1, 65, 22]]], ['舊約', [[0, 1, 38, 4]]], ['全本聖經', [[0, 1, 65, 22]]],
  ['四福音', [[39, 1, 42, 21]]], ['保羅書信', [[44, 1, 56, 1]]], ['詩篇', [[18, 1, 18, 150]]], ['箴言', [[19, 1, 19, 31]]],
];
function bookOptions(sel) { return BOOKS.map(function (b, i) { return (i === 0 ? '<optgroup label="' + T('舊約') + '">' : i === NT_START ? '</optgroup><optgroup label="' + T('新約') + '">' : '') + '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + esc(bookFull(i)) + '</option>'; }).join('') + '</optgroup>'; }
function chapterOptions(b, sel) { var o = ''; for (var c = 1; c <= BOOKS[b][2]; c++) o += '<option value="' + c + '"' + (c === sel ? ' selected' : '') + '>' + T('{n} 章', { n: c }) + '</option>'; return o; }
var F = null; // 表單資料
function prefillFromUrl() {
  var q = PARAMS, kind = q.get('kind') || 'bible', f = blankForm();
  var from = q.get('from') && S && S.plan.id === q.get('from') ? S.plan : null;
  if (from) { // 用舊計畫當範本：內容一樣，日期從今天開始
    var t = f.today; f = formFromPlan(from);
    var len = Math.max(0, rtDiff(from.start, from.end || from.start));
    f.start = t; f.end = rtAdd(t, len);
    return f;
  }
  f.kind = ['bible', 'book', 'custom'].indexOf(kind) >= 0 ? kind : 'bible';
  if (q.get('title')) f.title = q.get('title').slice(0, 40);
  if (q.get('tag')) f.tag = q.get('tag').slice(0, 30);
  if (q.get('passes')) f.cfg.passes = Math.max(1, Math.min(100, +q.get('passes') || 1));
  if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('start') || '')) f.start = q.get('start');
  if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('end') || '')) f.end = q.get('end');
  // r=59:1-60:3,49:1-49:4（書:章-書:章，書從 0 開始）
  var r = (q.get('r') || '').split(',').map(function (s) { var m = /^(\d+):(\d+)-(\d+):(\d+)$/.exec(s); return m ? { from: [+m[1], +m[2]], to: [+m[3], +m[4]] } : null; }).filter(Boolean);
  if (r.length) f.cfg.ranges = r;
  else if (q.get('b')) { var bi = Math.max(0, Math.min(65, +q.get('b') || 0)); f.cfg.ranges = [{ from: [bi, 1], to: [bi, BOOKS[bi][2]] }]; }
  if (q.get('book')) f.cfg.book = q.get('book').slice(0, 80);
  if (q.get('src')) f.cfg.src = q.get('src').slice(0, 40);
  return f;
}
function blankForm() {
  var t = DEMO ? DEMO_TODAY : rtS(new Date(Date.now() + 8 * 3600e3));
  return { today: t, title: '', tag: '', kind: 'bible', start: t, end: rtAdd(t, 29), minutes: T('3–5 分鐘'), desc: '', theme: 'brick',
    cfg: { ranges: [{ from: [59, 1], to: [60, 3] }], passes: 1, pace: 'period', perDay: 1, rest: [], items: [], days: [], book: '', link: '', roster: [], autoPost: 'always' } };
}
function formFromPlan(p) {
  var f = blankForm();
  f.title = p.title; f.tag = p.tag; f.kind = p.kind; f.start = p.start; f.end = p.end; f.minutes = p.minutes; f.desc = p.desc; f.theme = p.theme;
  for (var k in p.cfg) f.cfg[k] = JSON.parse(JSON.stringify(p.cfg[k]));
  if (!f.cfg.ranges || !f.cfg.ranges.length) f.cfg.ranges = [{ from: [59, 1], to: [60, 3] }];
  return f;
}
function itemsToText(items) { return (items || []).map(function (it) { return it.t + (it.u ? ' ' + it.u : ''); }).join('\n'); }
function textToItems(s) {
  return s.split('\n').map(function (l) { l = l.trim(); if (!l) return null; var m = /(https:\/\/\S+)\s*$/.exec(l); return { t: m ? l.slice(0, m.index).trim() : l, u: m ? m[1] : '' }; }).filter(Boolean);
}
function renderEdit(plan) {
  var editing = !!plan;
  setBrand(plan);
  var key = plan ? plan.id : 'new' + (PARAMS.get('from') || '');
  if (!F || F._for !== key) { F = editing ? formFromPlan(plan) : prefillFromUrl(); F._for = key; }
  var f = F, c = f.cfg, unit = f.kind === 'book' ? T('篇') : T('章');
  var html = topBar({ back: true, title: editing ? T('計畫設定') : T('建立共同追求計畫'), sub: editing ? plan.title : '' });
  if (!editing) html += '<div class="card quick"><h2>' + T('✨ 快速建立') + '</h2><p class="muted small" style="margin:-4px 0 8px">' + T('貼一段文字或網址、或上傳圖片（例如進度表、通知截圖），自動辨識範圍、日期、遍數，填進下面的表單；再自己打字調整。') + '</p>' +
    '<textarea id="qText" rows="3" aria-label="' + T('✨ 快速建立') + '" placeholder="' + esc(T('例：高中弟兄之家，12/12 到 1/29 把彼得前後書讀十遍，每天約 3–5 分鐘\n或貼書報目錄網址 https://…')) + '">' + esc(F._quick || '') + '</textarea>' +
    '<div id="qImg" class="qimg"' + (F._img ? '' : ' hidden') + '>' + (F._img ? '<img src="' + F._img + '" alt=""><span>' + T('已選圖片') + '</span><button type="button" id="qImgX" aria-label="' + T('移除圖片') + '">✕</button>' : '') + '</div>' +
    '<div class="two" style="margin-top:8px"><label class="plain qpick">' + T('📷 上傳圖片') + '<input id="qFile" type="file" accept="image/*" hidden></label><button type="button" class="big" id="qGo" style="margin-top:9px;padding:11px;font-size:16px">' + T('自動辨識') + '</button></div>' +
    (F._note ? '<div class="hint">' + esc(F._note) + '</div>' : '') + '</div>';
  html += '<div class="card">';
  html += '<label class="f">' + T('要讀甚麼') + '</label><div class="seg" id="kind">' + [['bible', T('聖經')], ['book', T('書報')], ['custom', T('自訂每天內容')]].map(function (k) { return '<button type="button" data-k="' + k[0] + '" class="' + (f.kind === k[0] ? 'on' : '') + '">' + k[1] + '</button>'; }).join('') + '</div>';
  if (f.kind === 'bible') {
    html += '<label class="f">' + T('聖經範圍') + '</label><div class="chips" style="margin-bottom:8px">' + PRESETS.map(function (p, i) { return '<button type="button" data-pre="' + i + '">' + T(p[0]) + '</button>'; }).join('') + '</div>';
    html += c.ranges.map(function (r, i) {
      return '<div class="range">' + (c.ranges.length > 1 ? '<button type="button" class="x" data-rx="' + i + '">' + T('✕ 移除') + '</button>' : '') +
        '<div class="line"><span class="lab">' + T('從') + '</span><select data-r="' + i + '" data-w="fb" aria-label="' + T('從哪一卷') + '">' + bookOptions(r.from[0]) + '</select><select data-r="' + i + '" data-w="fc" aria-label="' + T('從哪一章') + '">' + chapterOptions(r.from[0], r.from[1]) + '</select></div>' +
        '<div class="line"><span class="lab">' + T('到') + '</span><select data-r="' + i + '" data-w="tb" aria-label="' + T('到哪一卷') + '">' + bookOptions(r.to[0]) + '</select><select data-r="' + i + '" data-w="tc" aria-label="' + T('到哪一章') + '">' + chapterOptions(r.to[0], r.to[1]) + '</select></div></div>';
    }).join('') + '<button type="button" class="plain" id="addRange">' + T('＋ 再加一段範圍') + '</button>';
  } else if (f.kind === 'book') {
    html += '<label class="f" for="book">' + T('書報名稱') + ' <span class="muted">' + T('輸入名稱會自動找網上連結') + '</span></label><input id="book" maxlength="80" placeholder="' + T('例：彼得前書生命讀經') + '" value="' + esc(c.book) + '"><div id="sugBox">' + suggestHtml() + '</div>' +
      '<label class="f" for="items">' + T('篇目') + ' <span class="muted">' + T('一行一篇，後面可以接網址') + '</span></label><textarea id="items" rows="7" placeholder="' + esc(T('第一篇 神的經綸 https://…\n第二篇 …')) + '">' + esc(itemsToText(c.items)) + '</textarea>' +
      '<div class="hint">' + T('從 full-time-growing 的書報計畫邀請時，篇目和網址會自動帶入。') + '</div>';
  } else {
    html += '<label class="f" for="days">' + T('每天的內容') + ' <span class="muted">' + T('一行一天，依序排進日程') + '</span></label><textarea id="days" rows="8" placeholder="' + esc(T('創 1-3\n創 4-6\n詩 1、23')) + '">' + esc((c.days || []).join('\n')) + '</textarea>';
  }
  if (f.kind !== 'custom') {
    html += '<label class="f" for="passes">' + T('讀幾遍') + '</label><input id="passes" type="number" inputmode="numeric" min="1" max="100" value="' + c.passes + '">' +
      '<label class="f">' + T('進度安排') + '</label><div class="seg" id="pace"><button type="button" data-v="period" class="' + (c.pace !== 'perDay' ? 'on' : '') + '">' + T('在一段期間內讀完') + '</button><button type="button" data-v="perDay" class="' + (c.pace === 'perDay' ? 'on' : '') + '">' + T('每天固定讀幾{u}', { u: unit }) + '</button></div>';
  }
  html += '<div class="two"><div><label class="f" for="start">' + T('開始日') + '</label><input id="start" type="date" value="' + esc(f.start) + '"></div>' +
    (f.kind !== 'custom' && c.pace !== 'perDay' ? '<div><label class="f" for="end">' + T('結束日') + '</label><input id="end" type="date" value="' + esc(f.end) + '"></div>' :
      f.kind !== 'custom' ? '<div><label class="f" for="perDay">' + T('每天{u}數', { u: unit }) + '</label><input id="perDay" type="number" inputmode="numeric" min="1" max="200" value="' + c.perDay + '"></div>' : '<div></div>') + '</div>';
  html += '<label class="f">' + T('休息日') + ' <span class="muted">' + T('這幾天不排進度') + '</span></label><div class="chips" id="rest">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<button type="button" data-w="' + i + '" class="' + (c.rest.indexOf(i) >= 0 ? 'on' : '') + '">' + (LANG === 'en' ? (i === 0 ? "Lord's Day" : RT_WD_EN[i]) : (i === 0 ? '主日' : '週' + RT_WD.charAt(i))) + '</button>'; }).join('') + '</div>';
  var srcOpts = SOURCES.filter(function (x) { return sourceFits(x, f.kind); }), srcSel = Array.isArray(c.sources) ? c.sources : defaultSources(f.kind);
  if (srcOpts.length && f.kind !== 'custom') html += '<label class="f">' + T('📚 參考連結') + ' <span class="muted">' + T('勾選的連結會放在每天的打卡頁和群組卡片，自動指到當天的書卷章節') + '</span></label><div class="srcs" id="srcs">' +
    srcOpts.map(function (x) { return '<button type="button" data-src="' + x.id + '" class="' + (srcSel.indexOf(x.id) >= 0 ? 'on' : '') + '"><b>' + x.icon + ' ' + esc(LANG === 'en' ? x.en : x.zh) + '</b><small>' + esc(x.site) + ' · ' + (x.per === 'chapter' ? T('到當天的章') : x.per === 'book' ? T('到當天的書卷') : T('網站首頁')) + '</small></button>'; }).join('') + '</div>';
  html += '<div class="preview" id="preview" aria-live="polite"></div></div>';

  html += '<div class="card"><label class="f" style="margin-top:0" for="title">' + T('計畫名稱') + '</label><input id="title" maxlength="40" placeholder="' + T('例：彼得書信讀十遍') + '" value="' + esc(f.title) + '">' +
    '<label class="f" for="tag">' + T('群組名稱') + ' <span class="muted">' + T('顯示在圖卡上，選填') + '</span></label><input id="tag" maxlength="30" placeholder="' + T('例：高中弟兄之家') + '" value="' + esc(f.tag) + '">' +
    '<label class="f" for="minutes">' + T('每天大約要多久') + ' <span class="muted">' + T('選填') + '</span></label><input id="minutes" maxlength="20" placeholder="' + T('例：3–5 分鐘') + '" value="' + esc(f.minutes) + '">' +
    '<label class="f" for="desc">' + T('說明') + ' <span class="muted">' + T('選填，顯示在邀請頁') + '</span></label><textarea id="desc" rows="3" placeholder="' + T('例：一起在 1/30 特會前把彼得前後書讀十遍！') + '">' + esc(f.desc) + '</textarea>' +
    '<label class="f" for="link">' + T('讀的內容網址') + ' <span class="muted">' + T('選填，每天的卡片上會有連結') + '</span></label><input id="link" inputmode="url" placeholder="https://…" value="' + esc(c.link) + '">' +
    '<label class="f">' + T('色調') + '</label><div class="chips" id="theme">' + Object.keys(THEMES).map(function (k) { return '<button type="button" class="swatch ' + (f.theme === k ? 'on' : '') + '" data-t="' + k + '" title="' + THEMES[k][LANG] + '" aria-label="' + THEMES[k][LANG] + '" style="background:' + THEMES[k].c + '"></button>'; }).join('') + '</div>' +
    '<label class="f">' + T('封面圖') + ' <span class="muted">' + T('放在群組進度卡最上面；沒上傳就用預設圖') + '</span></label><div class="cover-pick"><img loading="lazy" decoding="async" id="coverImg" src="' + esc(F._cover !== undefined ? (F._cover || defaultCover(f.theme)) : coverUrl(plan || { theme: f.theme })) + '" alt=""><div><label class="plain qpick" style="margin-top:0">' + T('🖼️ 上傳封面圖') + '<input id="coverFile" type="file" accept="image/*" hidden></label><button type="button" class="link" id="coverReset">' + T('用預設圖') + '</button></div></div>' +
    '<label class="f" for="roster">' + T('預先名單') + ' <span class="muted">' + T('選填，一行一個名字；加入時點自己的名字就好') + '</span></label><textarea id="roster" rows="4" placeholder="' + esc(T('黃弟兄\n陳弟兄')) + '">' + esc((c.roster || []).join('\n')) + '</textarea>' +
    '<label class="f" for="autoPost">' + T('打卡後自動發進度卡到群組') + '</label><select id="autoPost"><option value="always"' + (postMode(c) === 'always' ? ' selected' : '') + '>' + T('每個人讀完都發最新進度卡') + '</option><option value="firstLast"' + (postMode(c) === 'firstLast' ? ' selected' : '') + '>' + T('第一個讀完和全員到齊時才發') + '</option><option value="off"' + (postMode(c) === 'off' ? ' selected' : '') + '>' + T('不自動發，自己按才發') + '</option></select>' +
    '</div>';
  html += '<div class="sticky-go"><button class="big" id="save" style="margin-top:0">' + (editing ? T('儲存') : T('建立並邀請大家')) + '</button></div>';
  if (editing) html += '<button class="plain" id="toggleOpen">' + (plan.open ? T('關閉加入（不再讓新的人加入）') : T('重新開放加入')) + '</button><button class="plain" id="again">' + T('用這個計畫再建一個') + '</button><button class="link danger" id="del">' + T('刪除這個計畫') + '</button>';
  view(html);
  bindTop(editing ? 'p=' + plan.id : '');

  function collect() {
    var g = function (id) { var e = $(id); return e ? e.value : null; };
    if (g('title') !== null) f.title = g('title');
    if (g('tag') !== null) f.tag = g('tag');
    if (g('minutes') !== null) f.minutes = g('minutes');
    if (g('desc') !== null) f.desc = g('desc');
    if (g('link') !== null) c.link = g('link').trim();
    if (g('start')) f.start = g('start');
    if (g('end')) f.end = g('end');
    if (g('passes') !== null) c.passes = Math.max(1, Math.min(100, parseInt(g('passes'), 10) || 1));
    if (g('perDay') !== null) c.perDay = Math.max(1, Math.min(200, parseInt(g('perDay'), 10) || 1));
    if (g('book') !== null) c.book = g('book').trim();
    if (g('items') !== null) c.items = textToItems(g('items'));
    if (g('days') !== null) c.days = g('days').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    if (g('roster') !== null) c.roster = g('roster').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    if (g('autoPost') !== null) c.autoPost = g('autoPost');
  }
  function preview() {
    collect();
    var p = { kind: f.kind, cfg: c, start: f.start, end: c.pace === 'perDay' ? '' : f.end }, s = buildSchedule(p), el = $('preview');
    if (!s.length) { el.innerHTML = '<b>' + T('還排不出日程') + '</b><div class="muted small">' + T('請選範圍、輸入篇目或每天的內容，並設定日期。') + '</div>'; return s; }
    var per = '';
    if (f.kind !== 'custom') { var tot = s.reduce(function (a, d) { return a + d.n; }, 0); per = T('，平均每天 {n} {u}', { n: Math.round(tot / s.length * 10) / 10, u: unit }); }
    el.innerHTML = '<b>' + T('共 {n} 天', { n: s.length }) + '</b>（' + wdLabel(s[0].date) + ' – ' + wdLabel(s[s.length - 1].date) + '）' + per +
      '<ol>' + s.slice(0, 3).map(function (d) { return '<li>' + rtMd(d.date) + '　' + esc(d.label) + (passLabel(d, p) ? ' <span class="muted small">' + passLabel(d, p) + '</span>' : '') + '</li>'; }).join('') + '</ol>' +
      (s.length > 3 ? '<div class="muted small" style="margin-top:4px">' + T('…最後一天 {d}　{x}', { d: rtMd(s[s.length - 1].date), x: esc(s[s.length - 1].label) }) + '</div>' : '');
    return s;
  }
  preview();
  var bindSug = function () {
    $$('[data-sug]').forEach(function (b) { b.onclick = function () { collect(); c.link = SUG.list[+b.dataset.sug].url; var li = $('link'); if (li) li.value = c.link; toast(T('已設為讀的內容網址')); }; });
    $$('[data-sug-ls]').forEach(function (b) { b.onclick = function () { collect(); applyLifeStudy(c); renderEdit(plan); toast(T('每一篇都連到網上生命讀經了')); }; });
  };
  var reSug = function () { var box = $('sugBox'); if (box) { box.innerHTML = suggestHtml(); bindSug(); } };
  bindSug();
  if ($('book') && c.book && !SUG.list && !SUG.busy) suggestFor(c.book, reSug);
  $app.oninput = function (e) { if (e.target.id === 'book') suggestFor(e.target.value, reSug); if (e.target.matches('input,textarea') && e.target.id !== 'qText') preview(); };
  $$('#kind [data-k]').forEach(function (b) { b.onclick = function () { collect(); if (f.kind !== b.dataset.k) delete c.sources; f.kind = b.dataset.k; renderEdit(plan); }; });
  $$('#pace [data-v]').forEach(function (b) { b.onclick = function () { collect(); c.pace = b.dataset.v; renderEdit(plan); }; });
  $$('#srcs [data-src]').forEach(function (b) { b.onclick = function () { var cur = Array.isArray(c.sources) ? c.sources.slice() : defaultSources(f.kind), id = b.dataset.src, i = cur.indexOf(id); if (i >= 0) cur.splice(i, 1); else cur.push(id); c.sources = SOURCE_IDS.filter(function (x) { return cur.indexOf(x) >= 0; }); b.classList.toggle('on'); }; });
  $$('#rest [data-w]').forEach(function (b) { b.onclick = function () { var w = +b.dataset.w, i = c.rest.indexOf(w); if (i >= 0) c.rest.splice(i, 1); else c.rest.push(w); b.classList.toggle('on'); preview(); }; });
  $$('#theme [data-t]').forEach(function (b) { b.onclick = function () { f.theme = b.dataset.t; $$('#theme .swatch').forEach(function (x) { x.classList.toggle('on', x === b); }); setBrand({ theme: f.theme }); var ci = $('coverImg'); if (ci && (F._cover === '' || (F._cover === undefined && !(plan && plan.coverV)))) ci.src = defaultCover(f.theme); }; });
  $$('[data-pre]').forEach(function (b) { b.onclick = function () { collect(); var p = PRESETS[+b.dataset.pre]; c.ranges = p[1].map(function (x) { return { from: [x[0], x[1]], to: [x[2], x[3]] }; }); if (!f.title) f.title = T(p[0]); renderEdit(plan); }; });
  $$('[data-rx]').forEach(function (b) { b.onclick = function () { collect(); c.ranges.splice(+b.dataset.rx, 1); renderEdit(plan); }; });
  $$('select[data-r]').forEach(function (s) {
    s.onchange = function () {
      collect();
      var r = c.ranges[+s.dataset.r], v = +s.value;
      if (s.dataset.w === 'fb') { r.from = [v, 1]; if (r.to[0] < v) r.to = [v, BOOKS[v][2]]; }
      if (s.dataset.w === 'fc') r.from[1] = v;
      if (s.dataset.w === 'tb') r.to = [v, BOOKS[v][2]];
      if (s.dataset.w === 'tc') r.to[1] = v;
      renderEdit(plan);
    };
  });
  if ($('qFile')) $('qFile').onchange = function () {
    var file = this.files && this.files[0]; if (!file) return;
    shrinkImage(file, 1280).then(function (url) { collect(); F._quick = $('qText').value; F._img = url; renderEdit(plan); }).catch(function () { toast(T('讀不到這張圖片')); });
  };
  if ($('coverFile')) $('coverFile').onchange = function () {
    var file = this.files && this.files[0]; if (!file) return;
    shrinkImage(file, 1040).then(function (url) { F._cover = url; $('coverImg').src = url; }).catch(function () { toast(T('讀不到這張圖片')); });
  };
  if ($('coverReset')) $('coverReset').onclick = function () { F._cover = ''; $('coverImg').src = defaultCover(f.theme); };
  if ($('qImgX')) $('qImgX').onclick = function () { collect(); F._quick = $('qText').value; F._img = ''; renderEdit(plan); };
  if ($('qGo')) $('qGo').onclick = function () {
    var text = $('qText').value.trim(), btn = this;
    if (!text && !F._img) { toast(T('請貼上文字、網址，或上傳圖片')); return; }
    collect(); F._quick = text;
    btn.disabled = true; btn.textContent = T('辨識中…');
    api('aiParse', { text: text, image: F._img || '' }).then(function (j) {
      var n = applyDraft(F, j.draft || {});
      F._note = n ? T('已填好 {n} 項，請確認下面的內容', { n: n }) + (j.note ? '（' + j.note + '）' : '') : T('沒有辨識到讀經資訊') + (j.note ? '（' + j.note + '）' : '') + T('，請自己填寫下面的表單');
      renderEdit(plan);
      var pv = $('preview'); if (pv && n) pv.scrollIntoView({ block: 'center', behavior: 'smooth' });
      toast(n ? T('已自動填好，請確認') : T('沒有辨識到讀經資訊'));
    }).catch(function (e) { btn.disabled = false; btn.textContent = T('自動辨識'); toast(e.message); });
  };
  if ($('addRange')) $('addRange').onclick = function () { collect(); var l = c.ranges[c.ranges.length - 1], b = l ? Math.min(65, l.to[0] + 1) : 0; c.ranges.push({ from: [b, 1], to: [b, BOOKS[b][2]] }); renderEdit(plan); };
  $('save').onclick = function () {
    var s = preview();
    if (!s.length) { toast(T('還排不出日程，請檢查範圍和日期')); return; }
    if (f.kind !== 'custom' && c.pace !== 'perDay' && f.end < f.start) { toast(T('結束日不能早於開始日')); return; }
    var btn = this;
    // 已經有人打卡，又改了日程：打卡是照日期記的，會對到新的進度，先確認
    var hasChecks = editing && S && S.checks && Object.keys(S.checks).some(function (u) { return Object.keys(S.checks[u] || {}).length; });
    var oldSched = editing ? buildSchedule(plan) : [];
    var moved = hasChecks && JSON.stringify(oldSched.map(function (d) { return d.date + d.label; })) !== JSON.stringify(s.map(function (d) { return d.date + d.label; }));
    (moved ? confirmBox(T('改了日程？'), T('已經有人打卡。打卡是照日期記的，改了以後，每一天的打卡會對到新的進度。'), T('照樣儲存')) : Promise.resolve(true)).then(function (ok) { if (ok) doSave(btn); });
  };
  function doSave(btn) {
    btn.disabled = true; btn.textContent = T('儲存中…');
    var body = { title: f.title.trim(), tag: f.tag.trim(), kind: f.kind, start: f.start, end: c.pace === 'perDay' ? '' : f.end, minutes: f.minutes.trim(), desc: f.desc.trim(), theme: f.theme, cfg: c };
    var cover = F._cover;
    var p = (editing ? api('updatePlan', { planId: plan.id, plan: body }) : api('createPlan', { plan: body })).then(function (j) {
      if (cover === undefined || (cover === '' && !editing)) return j;
      var pid = editing ? plan.id : j.planId;
      btn.textContent = T('上傳封面圖中…');
      return api('setCover', { planId: pid, image: cover }).then(function (k) { return editing ? k : j; }).catch(function (e) { toast(e.message); return j; });
    });
    p.then(function (j) {
      F = null; cacheDrop('home');
      if (editing) { keep(j); cachePut('plan.' + plan.id, j); go('p=' + plan.id); toast(T('已儲存')); }
      else { S = null; go('p=' + j.planId + '&invite=1'); }
    }).catch(function (e) { btn.disabled = false; btn.textContent = editing ? T('儲存') : T('建立並邀請大家'); toast(e.message); });
  }
  setTimeout(function () { autoTour('edit'); }, 300);
  if ($('toggleOpen')) $('toggleOpen').onclick = function () { api('setOpen', { planId: plan.id, open: !plan.open }).then(function (j) { keep(j); F = null; renderEdit(S.plan); toast(S.plan.open ? T('已開放加入') : T('已關閉加入')); }).catch(function (e) { toast(e.message); }); };
  if ($('again')) $('again').onclick = function () { F = null; go('new=1&from=' + plan.id); };
  if ($('del')) $('del').onclick = function () {
    confirmBox(T('刪除「{n}」？', { n: plan.title }), T('所有成員和打卡紀錄都會一起刪除，不能復原。'), T('刪除')).then(function (ok) {
      if (ok) api('deletePlan', { planId: plan.id }).then(function () { cacheDrop('plan.' + plan.id); cacheDrop('home'); S = null; F = null; go(''); toast(T('已刪除')); }).catch(function (e) { toast(e.message); });
    });
  };
}
/** 把辨識結果填進表單，回傳填了幾項 */
function applyDraft(f, d) {
  var n = 0, c = f.cfg, dc = d.cfg || {};
  if (d.kind && ['bible', 'book', 'custom'].indexOf(d.kind) >= 0 && d.kind !== f.kind) { f.kind = d.kind; }
  ['title', 'tag', 'start', 'end', 'minutes', 'desc'].forEach(function (k) { if (d[k]) { f[k] = d[k]; n++; } });
  if (dc.ranges && dc.ranges.length) { c.ranges = dc.ranges; n++; if (!d.kind) f.kind = 'bible'; }
  if (dc.items && dc.items.length) { c.items = dc.items; n++; if (!d.kind && !dc.ranges) f.kind = 'book'; }
  if (dc.days && dc.days.length) { c.days = dc.days; n++; if (!d.kind) f.kind = 'custom'; }
  ['book', 'passes', 'pace', 'perDay', 'rest', 'roster'].forEach(function (k) { if (dc[k] != null && !(Array.isArray(dc[k]) && !dc[k].length)) { c[k] = dc[k]; n++; } });
  if (dc.pace !== 'perDay' && d.start && !d.end && f.end < f.start) f.end = rtAdd(f.start, 29);
  if (d.end && !dc.pace) c.pace = 'period';
  return n;
}
/** 圖片縮小成最長邊 max 的 JPEG（上傳辨識用） */
function shrinkImage(file, max) {
  return new Promise(function (res, rej) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var k = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('bad image')); };
    img.src = url;
  });
}

/* ================= LINE 圖卡 ================= */
function TX(text, o) { var x = { type: 'text', text: String(text), wrap: true }; for (var k in o || {}) x[k] = o[k]; return x; }
function cardDay() { var b = todayBoard(S.plan, S.sched, S.checks, S.members, S.today); return b.day || S.sched.filter(function (d) { return d.date >= S.today; })[0] || S.sched[S.sched.length - 1]; }
function readBtn(day, color) {
  var u = day && mainLink(S.plan, day);
  if (!u) return null;
  var chap = dayLinks(S.plan, day).some(function (x) { return x.src.per === 'chapter'; });
  return { type: 'button', style: 'link', height: 'sm', color: color, action: { type: 'uri', label: chap ? T('📖 讀今天的經文') : T('📄 打開今天的內容'), uri: u } };
}
function bubble(body, buttons, size) {
  return { type: 'bubble', size: size || 'mega', body: { type: 'box', layout: 'vertical', paddingAll: '20px', backgroundColor: '#FFFDF9', contents: body },
    footer: { type: 'box', layout: 'vertical', spacing: 'sm', paddingAll: '14px', backgroundColor: '#FFFDF9', contents: buttons.filter(Boolean) } };
}
function defaultCover(theme) { return location.origin + '/img/cover-' + (THEMES[theme] ? theme : 'brick') + '.jpg'; }
function coverUrl(p) {
  if (DEMO && p._coverData) return p._coverData;
  return p && p.coverV ? location.origin + '/cover?p=' + encodeURIComponent(p.id) + '&v=' + p.coverV : defaultCover(p && p.theme);
}
/** 打卡後自動發卡的方式（舊的 smart 也當作每次都發） */
function postMode(cfg) { var m = cfg && cfg.autoPost; return m === 'firstLast' || m === 'off' ? m : 'always'; }
function shortNames(list, max) {
  var names = list.slice(0, max).join(T('、'));
  return list.length > max ? names + T(' …等 {n} 人', { n: list.length }) : names;
}
/** 群組進度卡（精簡版）：封面圖、今天讀甚麼、幾人讀完、讀完的人一行（🔥＝連續 2 天以上）、還在路上前幾位 */
function progressCard(reporterName) {
  var p = S.plan, th = themeOf(p), today = S.today;
  var b = todayBoard(p, S.sched, S.checks, S.members, today), day = cardDay();
  var pct = b.total ? Math.max(3, Math.round(b.done.length / b.total * 100)) : 3;
  var pass = [passLabel(day, p)].filter(Boolean).join('');
  var body = [
    TX([p.tag, wdLabel(today)].filter(Boolean).join(' · '), { size: 'sm', color: '#8A7A70' }),
    { type: 'box', layout: 'baseline', margin: 'sm', contents: [
      TX(b.day ? T('今天讀 {x}', { x: day.label }) : today > day.date ? T('計畫已經結束') : T('下次讀 {x}', { x: day.label }), { weight: 'bold', size: 'xl', color: '#3B2A22', flex: 5 }),
      pass ? TX(pass, { size: 'sm', color: th.c, align: 'end', flex: 2 }) : null,
    ].filter(Boolean) },
  ];
  if (b.day) {
    body.push(TX(T('今天 {d} / {n} 人讀完', { d: b.done.length, n: b.total }), { weight: 'bold', size: 'md', color: '#3B2A22', margin: 'lg' }));
    body.push({ type: 'box', layout: 'vertical', margin: 'md', height: '10px', cornerRadius: '5px', backgroundColor: '#ECE2D6', contents: [{ type: 'box', layout: 'vertical', width: pct + '%', height: '10px', cornerRadius: '5px', backgroundColor: th.c, contents: [] }] });
    if (b.done.length) {
      var doneNames = b.done.map(function (m) { return m.name + (personalStats(p, S.sched, S.checks, m.userId, today).streak >= 2 ? '🔥' : ''); });
      body.push(TX('✅ ' + shortNames(doneNames, 30), { size: 'md', color: '#3B2A22', margin: 'lg' }));
    }
    if (b.left.length) body.push(TX('⏳ ' + shortNames(b.left.map(function (m) { return m.name; }), 8), { size: 'md', color: '#8A7A70', margin: 'sm' }));
    else if (b.total) body.push(TX(T('🎉 今天全員到齊！感謝主'), { size: 'md', weight: 'bold', color: th.c, margin: 'sm' }));
    var noted = b.done.filter(function (m) { var c = S.checks[m.userId][today]; return c && c.note; }).sort(function (x, y) { return String(S.checks[y.userId][today].at).localeCompare(String(S.checks[x.userId][today].at)); })[0];
    if (noted) body.push(TX('💬 ' + noted.name + '：' + (function (n) { return n.length > 36 ? n.slice(0, 36) + '…' : n; })(S.checks[noted.userId][today].note), { size: 'sm', color: '#8A7A70', margin: 'md' }));
    if (b.groupStreak >= 2) body.push(TX(T('🔥 全員連續 {n} 天', { n: b.groupStreak }), { size: 'sm', color: th.c, margin: 'sm', weight: 'bold' }));
  }
  var btnBox = { type: 'box', layout: 'horizontal', spacing: 'md', contents: [
    { type: 'button', style: 'primary', color: th.c, height: 'md', action: { type: 'uri', label: b.day ? T('我也讀完了') : T('打開讀經計畫'), uri: liffUrl('p=' + p.id) } },
    { type: 'button', style: 'secondary', color: '#F3EADF', height: 'md', action: { type: 'uri', label: T('看完整名單'), uri: liffUrl('p=' + p.id) } },
  ] };
  var foot = [btnBox], rb = readBtn(day, th.c);
  if (rb) foot.push(rb);
  return {
    type: 'flex',
    altText: (reporterName ? T('{n} 讀完了・', { n: reporterName }) : '') + p.title + (b.day ? T('：今天 {d}/{n} 人讀完', { d: b.done.length, n: b.total }) : ''),
    contents: {
      type: 'bubble', size: 'mega',
      hero: { type: 'image', url: coverUrl(p), size: 'full', aspectRatio: '20:13', aspectMode: 'cover', action: { type: 'uri', label: 'open', uri: liffUrl('p=' + p.id) } },
      body: { type: 'box', layout: 'vertical', paddingAll: '20px', paddingBottom: '8px', backgroundColor: '#FFFDF9', contents: body },
      footer: { type: 'box', layout: 'vertical', spacing: 'sm', paddingAll: '14px', paddingTop: '6px', backgroundColor: '#FFFDF9', contents: foot },
    }
  };
}
function reminderCard() {
  var p = S.plan, th = themeOf(p), b = todayBoard(p, S.sched, S.checks, S.members, S.today), day = cardDay();
  var names = b.left.map(function (m) { return m.name; }).join(T('、'));
  return {
    type: 'flex', altText: T('⏰ 提醒：今天讀 {x}', { x: day.label }),
    contents: bubble([
      TX(T('⏰ 一起讀完今天的'), { size: 'sm', color: th.c, weight: 'bold' }),
      TX(T('今天讀 {x}', { x: day.label }), { weight: 'bold', size: 'xl', color: '#3B2A22', margin: 'sm' }),
      TX([p.title, passLabel(day, p), p.minutes ? T('約 {m}', { m: p.minutes }) : ''].filter(Boolean).join(' · '), { size: 'sm', color: '#8A7A70', margin: 'sm' }),
      TX(T('已經 {d} / {n} 人讀完，還在路上：', { d: b.done.length, n: b.total }), { size: 'sm', color: '#3B2A22', margin: 'lg' }),
      TX(names.length > 240 ? names.slice(0, 240) + '…' : names || '—', { size: 'sm', color: '#8A7A70', margin: 'sm' }),
      TX(T('等你一起，今天就全員到齊 💪'), { size: 'md', color: th.c, margin: 'lg' }),
    ], [
      { type: 'button', style: 'primary', color: th.c, action: { type: 'uri', label: T('我現在就讀'), uri: liffUrl('p=' + p.id) } },
      readBtn(day, th.c),
    ], 'mega')
  };
}
function noteCard(note) {
  var p = S.plan, th = themeOf(p), day = cardDay();
  return {
    type: 'flex', altText: T('{n} 的享受：{x}', { n: S.me.name, x: note }),
    contents: bubble([
      TX(T('💬 {n} 今天的享受', { n: S.me.name }), { size: 'sm', color: th.c, weight: 'bold' }),
      TX('「' + note + '」', { size: 'lg', color: '#3B2A22', margin: 'md', weight: 'bold' }),
      TX([p.title, T('今天讀 {x}', { x: day.label })].join(' · '), { size: 'xs', color: '#8A7A70', margin: 'lg' }),
    ], [{ type: 'button', style: 'primary', color: th.c, height: 'sm', action: { type: 'uri', label: T('我也讀完了'), uri: liffUrl('p=' + p.id) } }], 'kilo')
  };
}
function finishCard() {
  var p = S.plan, th = themeOf(p), me = personalStats(p, S.sched, S.checks, S.me.userId, S.today);
  return {
    type: 'flex', altText: T('🏆 {n} 讀完了 {t}', { n: S.me.name, t: p.title }),
    contents: bubble([
      TX('🏆', { size: '4xl', align: 'center' }),
      TX(T('{n} 讀完了！', { n: S.me.name }), { weight: 'bold', size: 'xl', color: '#3B2A22', align: 'center', margin: 'md' }),
      TX(p.title, { size: 'md', color: th.c, align: 'center', weight: 'bold', margin: 'sm' }),
      TX(T('{d} 天・{p} 遍・最長連續 {s} 天', { d: me.days, p: me.passTotal, s: me.best }), { size: 'sm', color: '#8A7A70', align: 'center', margin: 'md' }),
    ], [{ type: 'button', style: 'primary', color: th.c, action: { type: 'uri', label: T('一起來讀'), uri: liffUrl('p=' + p.id) } }], 'mega')
  };
}
function inviteCard() {
  var p = S.plan, th = themeOf(p), s = S.sched, n = s.length;
  var names = S.members.map(function (m) { return m.name; });
  var info = [planScope(p), passesOf(p) > 1 ? T('讀 {n} 遍', { n: passesOf(p) }) : '', T('共 {n} 天', { n: n })].filter(Boolean).join(' · ');
  var head = [
    TX(T('共同追求・邀請你一起讀'), { size: 'xs', color: '#FFFFFFCC' }),
    TX(p.title, { weight: 'bold', size: 'xl', color: '#FFFFFF', margin: 'sm' }),
    TX(info, { size: 'sm', color: '#FFFFFFE6', margin: 'sm' }),
  ];
  var main = [{ type: 'box', layout: 'baseline', contents: [TX('📅', { size: 'sm', flex: 0 }), TX(wdLabel(s[0].date) + ' – ' + wdLabel(s[n - 1].date), { size: 'sm', color: '#3B2A22', margin: 'md' })] }];
  if (p.minutes) main.push({ type: 'box', layout: 'baseline', margin: 'sm', contents: [TX('⏱', { size: 'sm', flex: 0 }), TX(T('每天約 {m}', { m: p.minutes }), { size: 'sm', color: '#3B2A22', margin: 'md' })] });
  if (p.tag) main.push({ type: 'box', layout: 'baseline', margin: 'sm', contents: [TX('👥', { size: 'sm', flex: 0 }), TX(p.tag, { size: 'sm', color: '#3B2A22', margin: 'md' })] });
  if (p.desc) main.push(TX(p.desc.length > 160 ? p.desc.slice(0, 160) + '…' : p.desc, { size: 'sm', color: '#5B4A40', margin: 'lg' }));
  main.push(TX(T('第一天讀 {x}', { x: s[0].label }), { size: 'sm', color: th.c, weight: 'bold', margin: 'lg' }));
  if (names.length) main.push(TX(T('已有 {n} 人加入：', { n: names.length }) + names.slice(0, 10).join(T('、')) + (names.length > 10 ? '…' : ''), { size: 'xs', color: '#8A7A70', margin: 'md' }));
  return {
    type: 'flex', altText: T('邀請你一起讀：{t}', { t: p.title }),
    contents: {
      type: 'bubble', size: 'mega',
      hero: { type: 'image', url: coverUrl(p), size: 'full', aspectRatio: '20:13', aspectMode: 'cover' },
      header: { type: 'box', layout: 'vertical', paddingAll: '18px', backgroundColor: th.c, contents: head },
      body: { type: 'box', layout: 'vertical', paddingAll: '18px', backgroundColor: '#FFFDF9', contents: main },
      footer: { type: 'box', layout: 'vertical', paddingAll: '14px', backgroundColor: '#FFFDF9', contents: [{ type: 'button', style: 'primary', color: th.c, action: { type: 'uri', label: T('一起讀 🙌'), uri: liffUrl('p=' + p.id) } }] }
    }
  };
}
function inChat() {
  if (DEMO || !window.liff || !liff.isInClient || !liff.isInClient()) return false;
  var ctx = liff.getContext ? liff.getContext() : null;
  return !!(ctx && /^(group|room|utou|square_chat)$/.test(ctx.type));
}
function sendHere(msg) {
  return loadLiff().then(function () { return liff.sendMessages([msg]); }).then(function () { toast(T('已經發到聊天室了 🙌')); })
    .catch(function () { toast(T('發送失敗，改用選擇群組')); return pick(msg, false); });
}
function pick(msg, closeAfter) {
  if (DEMO) { console.log(JSON.stringify(msg)); toast(T('（預覽模式）圖卡已產生')); return Promise.resolve(); }
  return loadLiff().then(function () {
    if (!liff.isApiAvailable('shareTargetPicker')) { toast(T('請在 LINE 裏打開，才能選擇群組')); return; }
    return liff.shareTargetPicker([msg], { isMultiple: true }).then(function (res) {
      if (res) { toast(T('分享出去了 🙌')); if (closeAfter && liff.isInClient()) setTimeout(function () { liff.closeWindow(); }, 1200); }
    });
  }).catch(function (e) { toast(T('分享失敗：') + e.message); });
}
/** 在聊天室裏打開就直接發到那裏，不然選群組 */
function send(msg) { return inChat() ? sendHere(msg) : pick(msg, false); }
function shareProgress() { return send(progressCard()); }
function shareInvite() { return send(inviteCard()); }
function afterReport() {
  var mode = postMode(S.plan.cfg), b = todayBoard(S.plan, S.sched, S.checks, S.members, S.today);
  var me = S.members.filter(function (m) { return m.userId === S.me.userId; })[0];
  var st = personalStats(S.plan, S.sched, S.checks, S.me.userId, S.today);
  if (st.done >= st.days && st.days) setTimeout(function () { var m = modal('<div class="tour-ill">🏆</div><h2 class="center">' + T('全部讀完了！感謝主') + '</h2><button class="big" id="fShare">' + T('分享讀完了的喜樂') + '</button><button class="link" data-close>' + T('關閉') + '</button>'); m.querySelector('#fShare').onclick = function () { m.remove(); send(finishCard()); }; }, 600);
  if (mode === 'off') { toast(T('記下來了 🙌')); return; }
  // 有通行證時 LINE 元件在背景載入：等它好了再判斷是不是在聊天室裏，免得太快按就沒發卡
  loadLiff().catch(function () { }).then(function () { postAfterReport(mode, b, me); });
}
function postAfterReport(mode, b, me) {
  if (!inChat()) { toast(T('記下來了 🙌')); return; }
  var shouldPost = mode === 'always' || b.done.length === 1 || b.done.length === b.total;
  if (!shouldPost) { toast(T('記下來了 🙌 想更新群組裏的卡片，按「把今天的進度卡發到群組」')); return; }
  liff.sendMessages([progressCard(me && me.name)]).then(function () {
    toast(b.done.length === b.total ? T('全員到齊！已發到群組 🎉') : T('已經把進度卡發到群組了 🙌'));
  }).catch(function () { toast(T('記下來了 🙌')); });
}
/* ================= full-time-growing 連結（交接登入） ================= */
function renderLinked() {
  view('<div class="linked">' + loading() + '</div>');
  var ho = PARAMS.get('ho');
  (DEMO ? Promise.resolve() : login(ho)).then(function () {
    view('<div class="card linked"><div class="e">🔗</div><h2>' + T('已連結 full-time-growing') + '</h2><p class="muted">' + T('回到 full-time-growing 就能看到共同追求的進度，也可以直接在那裏打卡。') + '</p><button class="big" id="close">' + T('好') + '</button><button class="plain" id="home">' + T('看我的共同追求計畫') + '</button></div>');
    $('close').onclick = function () { if (!DEMO && liff.isInClient()) liff.closeWindow(); else history.back(); };
    $('home').onclick = function () { go(''); };
  }).catch(fail);
}

/* ================= 我的個人資料 ================= */
function renderMyData() {
  view(topBar({ back: true, title: T('我的個人資料') }) + loading());
  bindTop('');
  api('myData').then(function (j) {
    view(topBar({ back: true, title: T('我的個人資料') }) + '<div class="card"><p>' + T('LINE 名稱：') + esc(j.lineName) + '<br>' + T('平台上的名字：') + esc(j.name || T('（未設定）')) + '<br>' + T('打卡紀錄：{n} 筆', { n: j.checks }) + '</p>' +
      '<h2>' + T('加入的計畫') + '</h2>' + (j.joined.length ? j.joined.map(function (x) { return '<div class="row"><span>' + esc(x.plan) + '</span><span class="muted">' + esc(x.name) + '</span></div>'; }).join('') : '<p class="muted">' + T('沒有') + '</p>') +
      (j.created.length ? '<h2 style="margin-top:14px">' + T('我建立的計畫') + '</h2><p class="muted">' + esc(j.created.join(T('、'))) + '</p>' : '') +
      '<p class="muted small">' + T('刪除後，你的打卡紀錄、加入的計畫和登入通行證都會刪除；你建立的計畫要在計畫設定裏刪除。') + '</p><button class="plain danger" id="delAll">' + T('刪除我的資料') + '</button></div>');
    bindTop('');
    $('delAll').onclick = function () {
      confirmBox(T('刪除我的資料？'), T('打卡紀錄會全部刪除，不能復原。'), T('刪除')).then(function (ok) {
        if (ok) api('deleteMyData').then(function () { setSession(null); try { Object.keys(localStorage).filter(function (x) { return x.indexOf('rt.c.') === 0; }).forEach(function (x) { localStorage.removeItem(x); }); } catch (e) { } toast(T('已刪除')); go(''); }).catch(function (e) { toast(e.message); });
      });
    };
  }).catch(fail);
}

/* ================= 啟動 ================= */
function boot() {
  document.title = appName();
  if (DEMO) { demoInit(); route(); return; }
  if (PARAMS.get('ho')) { route(); return; } // 交接要先登入
  setTimeout(checkUpdate, 4000);
  if (PARAMS.has('install')) { route(); return; } // 安裝頁不用登入
  if (getSession()) { route(); loadLiff().catch(function () { }); return; } // 有通行證：馬上顯示，LIFF 背景載入
  loadLiff().then(function () {
    if (!liff.isLoggedIn()) { liff.login({ redirectUri: location.href }); return; }
    PARAMS = readParams();
    route();
  }).catch(fail);
}
if ('serviceWorker' in navigator && !DEMO) navigator.serviceWorker.register('sw.js').catch(function () { });
