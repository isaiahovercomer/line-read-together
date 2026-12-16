/* ======== LIFF 建好之後填入 LIFF ID（後端是同一個網站的 /api，Cloudflare Pages Functions＋D1） ======== */
var LIFF_ID = '2012412693-N5PzMPFM';
var API_URL = '/api';
/* ======================================================================================== */

var APP_NAME = '聖經書報共同追求打卡平台';
/** 更新紀錄：新的放最上面；版本號顯示在每頁最下面 */
var CHANGELOG = [
  ['1.2.1', '2026/12/16', '加上分享連結的預覽縮圖（LINE、FB 貼網址會顯示圖卡）'],
  ['1.2.0', '2026/12/16', '快速建立：貼一段文字、網址或上傳圖片，AI 自動辨識範圍、日期、遍數、篇目，填好表單再自己調整'],
  ['1.1.1', '2026/12/16', '填入 LIFF ID，正式上線'],
  ['1.1.0', '2026/12/16', '放上 Cloudflare：後端改用 Cloudflare Pages Functions＋D1 資料庫（更快、不用 Apps Script）'],
  ['1.0.1', '2026/12/16', '平台改名為「聖經書報共同追求打卡平台」'],
  ['1.0.0', '2026/12/16', '第一版：建立共同追求／讀書報計畫（範圍、遍數、期間、休息日）、邀請圖卡、每日打卡與補讀、群組進度卡、本週進度表、日程、成員；可從 full-time-growing 邀請與打卡'],
];
var APP_VERSION = CHANGELOG[0][0];
var TOUR_VERSION = 2;
var TOUR_STEPS = [
  { since: 1, ill: '📖', t: '建立一個共同追求計畫', d: '選聖經範圍（或書報篇目、自訂每天內容）、要讀幾遍、從哪天到哪天，平台自動排好每天的進度。' },
  { since: 1, ill: '💌', t: '發邀請圖卡到群組', d: '按「邀請大家一起讀」，選 LINE 群組或朋友；大家點圖卡上的「一起讀」就加入了。' },
  { since: 1, ill: '✅', t: '每天讀完按一下', d: '讀完按「我讀完了」。在群組裡打開的話，最新進度卡會發回群組，大家互相激勵。漏掉的日子可以補讀。' },
  { since: 2, ill: '✨', t: '快速建立', d: '建立計畫時，貼一段通知文字、書報目錄網址，或上傳進度表的照片，按「自動辨識」就幫你填好範圍、日期和遍數，再自己調整。' },
  { since: 1, ill: '🔥', t: '一起看進度', d: '看今天誰讀完了、這週的打卡表、全員連續到齊天數。也可以在 full-time-growing 首頁直接打卡。' },
];

var PARAMS = new URLSearchParams(location.search);
var DEMO = LIFF_ID.indexOf('請填') === 0 || PARAMS.has('demo');
var DEMO_MODE = PARAMS.get('demo') || '';

var THEMES = {
  brick:  { name: '磚紅', c: '#B5563C', soft: '#F6EDE3' },
  navy:   { name: '海軍藍', c: '#2F3343', soft: '#ECEDF1' },
  green:  { name: '福音綠', c: '#2C5B47', soft: '#E7F0EB' },
  gold:   { name: '禾場金', c: '#9A6B22', soft: '#F6EEDD' },
  purple: { name: '青年紫', c: '#5E3D8F', soft: '#EFEAF6' },
  sky:    { name: '晴空藍', c: '#2B5C8A', soft: '#E6EFF7' },
};
function themeOf(p) { return THEMES[p && p.theme] || THEMES.brick; }

var $app = document.getElementById('app');
function $(id) { return document.getElementById(id); }
function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var toastTimer;
function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600); }
function loading() { return '<div class="loading" role="status"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>'; }
function view(html) { $app.oninput = null; $app.innerHTML = html + footer(); window.scrollTo(0, 0); bindFooter(); }
function setBrand(p) { var th = themeOf(p); document.documentElement.style.setProperty('--brand', p ? th.c : '#B5563C'); document.documentElement.style.setProperty('--soft', p ? th.soft : '#F6EDE3'); }
function footer() { return '<div class="app-ver">' + APP_NAME + ' <button type="button" id="ver">v' + APP_VERSION + '（' + CHANGELOG[0][1] + '）</button> · <a href="https://isaiah-hub.pages.dev/" style="color:inherit">網頁總覽</a></div>'; }
function bindFooter() {
  var b = $('ver'); if (!b) return;
  b.onclick = function () {
    modal('<h2>更新紀錄</h2>' + CHANGELOG.map(function (c) { return '<p><b>v' + c[0] + '</b>（' + c[1] + '）<br><span class="muted">' + esc(c[2]) + '</span></p>'; }).join('') +
      '<button class="ghost" data-close>關閉</button>');
  };
}
function modal(html) {
  var m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = '<div class="panel">' + html + '</div>';
  document.body.appendChild(m);
  m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-close]')) m.remove(); });
  return m;
}
function confirmBox(title, text, ok) {
  return new Promise(function (res) {
    var m = modal('<h2>' + esc(title) + '</h2>' + (text ? '<p class="muted">' + esc(text) + '</p>' : '') +
      '<div class="two"><button class="plain" data-r="0">取消</button><button class="big" style="margin-top:9px;font-size:16px;padding:12px" data-r="1">' + esc(ok || '確定') + '</button></div>');
    m.addEventListener('click', function (e) { var b = e.target.closest('[data-r]'); if (b) { m.remove(); res(b.dataset.r === '1'); } else if (e.target === m) res(false); });
  });
}
function wdLabel(s) { return rtMd(s) + '（' + rtWdName(s) + '）'; }
function liffUrl(q) { return 'https://liff.line.me/' + LIFF_ID + (q ? '?' + q : ''); }
function go(q) {
  try { history.pushState(null, '', q ? '?' + q : location.pathname); PARAMS = new URLSearchParams(location.search); }
  catch (e) { PARAMS = new URLSearchParams(q || ''); } // 在不能改網址的框架裡（例如預覽頁）就只換畫面
  route();
}
window.onpopstate = function () { PARAMS = new URLSearchParams(location.search); route(); };

/* ================= 後端 ================= */
var SESSION_KEY = 'rt.session';
function getSession() { try { var s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); return s && s.token && s.expires > Date.now() + 60000 ? s : null; } catch (e) { return null; } }
function setSession(s) { try { if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s)); else localStorage.removeItem(SESSION_KEY); } catch (e) { } }
function post(body) {
  return fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
    .then(function (r) { return r.json(); });
}
function login(ho) {
  var idToken = liff.getIDToken();
  if (!idToken) { liff.login({ redirectUri: location.href }); return new Promise(function () { }); }
  return post({ action: 'session', idToken: idToken, ho: ho || '' }).then(function (j) {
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
  }).then(function (j) { if (!j.ok) throw new Error(j.error || '發生錯誤'); return j; });
}

/* ================= 路由 ================= */
var S = null;        // 目前這個計畫的狀態
var justDone = false;
var weekCursor = null;
function route() {
  if (PARAMS.get('ho')) return renderLinked();
  if (PARAMS.get('page') === 'mydata') return renderMyData();
  if (PARAMS.has('new')) return renderEdit(null);
  var pid = PARAMS.get('p');
  if (pid) return loadPlan(pid);
  return renderHome();
}
function fail(e) {
  view('<div class="card center"><h2>出了點狀況</h2><p class="muted">' + esc((e && e.message) || e) + '</p><button class="ghost" onclick="location.reload()">重新整理</button><button class="plain" id="toHome">回首頁</button></div>');
  if ($('toHome')) $('toHome').onclick = function () { go(''); };
}

/* ================= 首頁：我的計畫 ================= */
function topBar(opts) {
  opts = opts || {};
  if (opts.back) return '<div class="top"><button class="back" id="back" aria-label="返回">‹</button><div class="grow"><div class="t">' + esc(opts.title) + '</div>' + (opts.sub ? '<div class="s">' + esc(opts.sub) + '</div>' : '') + '</div>' + (opts.right || '') + '</div>';
  return '<div class="top"><img class="logo" src="icons/icon-192.png" alt=""><div class="grow"><div class="t">' + APP_NAME + '</div><div class="s">在 LINE 裡一起讀經、讀書報，每天打卡互相激勵</div></div></div>';
}
function bindBack(to) { if ($('back')) $('back').onclick = function () { if (history.length > 1 && !to) history.back(); else go(to || ''); }; }
function renderHome() {
  setBrand(null);
  view(topBar() + loading());
  api('home').then(function (j) {
    var html = topBar();
    if (!j.plans.length) {
      html += '<div class="card empty"><div class="e">📖</div><h2>還沒有共同追求計畫</h2><p class="muted">建立一個，發邀請圖卡到 LINE 群組，大家就能一起讀、一起打卡。</p></div>';
    } else {
      html += j.plans.map(planCard).join('');
    }
    html += '<button class="big" id="new">＋ 建立共同追求計畫</button>';
    if (j.all && j.all.length) {
      html += '<details class="card" style="margin-top:14px"><summary><b>平台上所有計畫（' + j.all.length + '）</b><span class="muted">・平台管理員</span></summary>' +
        j.all.map(function (p) { return '<div class="row"><div><b>' + esc(p.title) + '</b><div class="muted small">' + esc([p.tag, p.creator, rtMd(p.start) + '～' + rtMd(p.end), p.members + ' 人', p.open ? '' : '已關閉'].filter(Boolean).join('・')) + '</div></div><button class="mini" data-open="' + esc(p.id) + '">開啟</button></div>'; }).join('') + '</details>';
    }
    html += '<button class="link" id="mydata">我的個人資料</button><button class="link" id="tour">使用說明</button>';
    view(html);
    $('new').onclick = function () { go('new=1'); };
    $('mydata').onclick = function () { go('page=mydata'); };
    $('tour').onclick = function () { showTour(0); };
    $$('[data-open]').forEach(function (b) { b.onclick = function () { go('p=' + b.dataset.open); }; });
    maybeTour();
  }).catch(fail);
}
function planCard(p) {
  var th = themeOf(p), st;
  if (p.ended) st = '<span class="chip gray">已結束</span>';
  else if (!p.today) st = p.next && p.next.date > p.start ? '<span class="chip gray">今天休息</span>' : '<span class="chip gray">' + (p.next ? rtMd(p.next.date) + ' 開始' : '') + '</span>';
  else st = p.today.done ? '<span class="chip ok">✅ 今天讀完了</span>' : '<span class="chip">今天還沒讀</span>';
  var today = p.today ? '今天讀 ' + esc(p.today.label) : p.next ? '下次 ' + rtMd(p.next.date) + '：' + esc(p.next.label) : '';
  return '<button class="plan" style="--pc:' + th.c + '" onclick="go(\'p=' + esc(p.id) + '\')">' +
    '<div class="ps">' + esc([p.tag, rtMd(p.start) + '～' + rtMd(p.end), p.members + ' 人'].filter(Boolean).join(' · ')) + '</div>' +
    '<div class="pt">' + esc(p.title) + '</div>' +
    '<div class="today"><b>' + today + '</b>' + st + '</div>' +
    '<div class="bar"><i style="width:' + p.pct + '%"></i></div>' +
    '<div class="ps" style="margin-top:6px">我的進度 ' + p.pct + '%' + (p.streak ? '・連續 ' + p.streak + ' 天 🔥' : '') + (p.today ? '・今天 ' + p.doneToday + ' / ' + p.members + ' 人讀完' : '') + '</div></button>';
}

/* ================= 計畫頁 ================= */
function loadPlan(pid) {
  if (!S || S.plan.id !== pid) view(loading());
  else render();
  api('plan', { planId: pid }).then(function (j) { S = j; S.sched = buildSchedule(S.plan); render(); }).catch(fail);
}
function render() {
  setBrand(S.plan);
  if (!S.me.joined) return renderJoin();
  var pg = PARAMS.get('page') || 'today';
  if (pg === 'week') return renderWeek();
  if (pg === 'sched') return renderSched();
  if (pg === 'members') return renderMembers();
  if (pg === 'edit') return S.me.canManage ? renderEdit(S.plan) : renderToday();
  renderToday();
}
function planTop() {
  var right = S.me.canManage ? '<button class="mini" id="toEdit">設定</button>' : '';
  return topBar({ back: true, title: S.plan.title, sub: [S.plan.tag, planScope(S.plan)].filter(Boolean).join(' · '), right: right });
}
function planTabs(on) {
  var t = [['today', '今天'], ['week', '本週'], ['sched', '日程'], ['members', '成員 ' + S.members.length]];
  return '<div class="tabs">' + t.map(function (x) { return '<button data-tab="' + x[0] + '" class="' + (x[0] === on ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
}
function bindPlanChrome() {
  bindBack('');
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { weekCursor = null; go('p=' + S.plan.id + (b.dataset.tab === 'today' ? '' : '&page=' + b.dataset.tab)); }; });
  if ($('toEdit')) $('toEdit').onclick = function () { go('p=' + S.plan.id + '&page=edit'); };
}
function minutesText() { return S.plan.minutes ? '約 ' + S.plan.minutes : ''; }
function readingLinks(day) {
  var links = (day && day.links || []).slice(0, 6).map(function (l) { return '<a href="' + esc(l.u) + '" target="_blank" rel="noopener">📄 ' + esc(l.t) + '</a>'; });
  if (S.plan.cfg.link) links.push('<a href="' + esc(S.plan.cfg.link) + '" target="_blank" rel="noopener">🔗 打開讀的內容</a>');
  return links.length ? '<div class="reading-links">' + links.join('') + '</div>' : '';
}
function renderToday() {
  var today = S.today, me = personalStats(S.plan, S.sched, S.checks, S.me.userId, today);
  var b = todayBoard(S.plan, S.sched, S.checks, S.members, today);
  var first = S.sched[0], last = S.sched[S.sched.length - 1];
  var nextDay = S.sched.filter(function (d) { return d.date > today; })[0];
  var html = planTop() + planTabs('today');

  html += '<div class="card">';
  if (me.todayDay) {
    var day = me.todayDay;
    html += '<div class="muted">' + esc(S.plan.tag ? S.plan.tag + ' · ' : '') + wdLabel(today) + '</div><h1>今天讀 ' + esc(day.label) + '</h1>' +
      '<div class="pass">' + esc([passLabel(day, S.plan), minutesText()].filter(Boolean).join(' · ')) + '</div>' + readingLinks(day);
    if (me.todayDone) {
      if (justDone) html += '<div class="confetti">🎉</div>';
      html += '<div class="done-banner">✅ 今天讀完了' + (me.streak >= 2 ? '，連續 ' + me.streak + ' 天 🔥' : '！') + '</div>' +
        '<button class="ghost" id="share">把今天的進度卡發到群組</button>' +
        '<button class="link" id="undo">按錯了，取消今天的打卡</button>';
    } else {
      html += '<button class="big" id="done">✅ 我讀完了</button>';
      if (me.streak >= 1) html += '<p class="muted center" style="margin:8px 0 0">已經連續 ' + me.streak + ' 天，今天讀完就變 ' + (me.streak + 1) + ' 天 🔥</p>';
    }
  } else if (first && today < first.date) {
    html += '<div class="muted">' + wdLabel(today) + '</div><h1>還沒開始</h1><div class="pass">' + rtDiff(today, first.date) + ' 天後（' + wdLabel(first.date) + '）開始</div>' +
      '<div class="info-banner">第一天讀 ' + esc(first.label) + '</div>';
  } else if (last && today > last.date) {
    html += '<h1>計畫已經結束</h1><div class="done-banner">一起讀完了，感謝主！🙏</div>' + (me.missed.length ? '<p class="muted center">還有 ' + me.missed.length + ' 天可以補讀</p>' : '');
  } else {
    html += '<div class="muted">' + wdLabel(today) + '</div><h1>今天是休息日 ☕</h1>' + (nextDay ? '<div class="info-banner">下次 ' + wdLabel(nextDay.date) + '：' + esc(nextDay.label) + '</div>' : '');
  }
  html += '</div>';

  if (b.day) {
    html += '<div class="card board"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2>今天 ' + b.done.length + ' / ' + b.total + ' 人讀完</h2><span class="muted small">' + (b.groupStreak ? '🔥 全員連續 ' + b.groupStreak + ' 天' : '全員到齊開始連續') + '</span></div>' +
      '<div class="bar" style="margin:0 0 10px"><i style="width:' + (b.total ? Math.round(b.done.length / b.total * 100) : 0) + '%"></i></div>';
    if (b.done.length) html += b.done.map(function (m, i) { return '<div class="who"><span>' + (i + 1) + '. ' + esc(m.name) + (i === 0 ? ' 🥇' : '') + (m.userId === S.me.userId ? '（我）' : '') + '</span><span class="ck">✓</span></div>'; }).join('');
    if (b.left.length) html += '<div style="margin-top:10px;font-weight:700">⏳ 還在路上 <span class="muted">' + b.left.length + ' 人</span></div><div class="left">' + b.left.map(function (m) { return esc(m.name); }).join('、') + '</div>' +
      '<div class="cheer">再 ' + b.left.length + ' 人，今天就全員到齊 💪</div>';
    else if (b.total) html += '<div class="cheer">🎉 今天全員到齊！</div>';
    html += '</div>';
  }

  html += '<div class="card"><h2>我的進度</h2><div class="stats">' +
    '<div><b>' + me.streak + '</b>連續天數 🔥</div><div><b>' + me.done + '</b>已讀 / ' + me.days + ' 天</div>' +
    (me.passTotal > 1 ? '<div><b>' + me.passes + '</b>讀完遍數 / ' + me.passTotal + '</div>' : '<div><b>' + me.pct + '%</b>完成度</div>') + '</div>';
  if (me.passTotal > 1 && me.passTotal <= 20) html += '<div class="dots">' + Array.apply(null, Array(me.passTotal)).map(function (_, i) { return '<span class="' + (i < me.passes ? 'on' : '') + '"></span>'; }).join('') + '</div><div class="muted small">' + me.passTotal + ' 遍的進度（每讀完一遍亮一格）</div>';
  else html += '<div class="bar"><i style="width:' + me.pct + '%"></i></div>';
  html += '<div class="badges">' + me.badges.map(function (x) { return '<div class="badge ' + (x.got ? '' : 'off') + '"><i>' + x.icon + '</i>' + x.name + '</div>'; }).join('') + '</div></div>';

  if (me.missed.length) {
    html += '<div class="card"><h2>補讀（' + me.missed.length + ' 天）</h2><p class="muted" style="margin-top:-4px">補讀會算進遍數，連續天數只算當天讀完的。</p>';
    me.missed.slice(-7).reverse().forEach(function (s) { html += '<div class="row"><span>' + rtMd(s.date) + ' · ' + esc(s.label) + '</span><button class="mini" data-d="' + s.date + '">補讀完了</button></div>'; });
    if (me.missed.length > 7) html += '<p class="muted small">更早的 ' + (me.missed.length - 7) + ' 天在「日程」裡也可以補讀</p>';
    html += '</div>';
  }

  html += '<button class="ghost" id="invite">💌 邀請大家一起讀（發邀請圖卡）</button>' +
    '<button class="plain" id="pickShare">把進度卡發到其他群組或朋友</button>' +
    '<button class="plain" id="install">📲 把這個計畫加到手機主畫面</button>';
  view(html);
  bindPlanChrome();

  if ($('done')) $('done').onclick = function () {
    var btn = this; btn.disabled = true; btn.textContent = '記錄中…';
    api('report', { planId: S.plan.id, date: today }).then(function (j) {
      keep(j); justDone = true; renderToday(); afterReport();
    }).catch(function (e) { btn.disabled = false; btn.textContent = '✅ 我讀完了'; toast(e.message); });
  };
  if ($('share')) $('share').onclick = function () { shareProgress(); };
  if ($('undo')) $('undo').onclick = function () {
    confirmBox('取消今天的打卡？', '', '取消打卡').then(function (ok) {
      if (!ok) return;
      api('unreport', { planId: S.plan.id, date: today }).then(function (j) { keep(j); justDone = false; renderToday(); toast('已取消'); }).catch(function (e) { toast(e.message); });
    });
  };
  $$('[data-d]').forEach(function (bt) {
    bt.onclick = function () { bt.disabled = true; api('report', { planId: S.plan.id, date: bt.dataset.d }).then(function (j) { keep(j); renderToday(); toast('補讀記下來了 👍'); }).catch(function (e) { bt.disabled = false; toast(e.message); }); };
  });
  $('invite').onclick = function () { shareInvite(); };
  $('pickShare').onclick = function () { pick(progressCard(), false); };
  $('install').onclick = installHelp;
  if (PARAMS.get('invite')) { PARAMS.delete('invite'); try { history.replaceState(null, '', '?' + PARAMS.toString()); } catch (e) { } inviteNudge(); }
}
function keep(j) { S = j; S.sched = buildSchedule(S.plan); }
function inviteNudge() {
  var m = modal('<div class="tour-ill">💌</div><h2 class="center">計畫建立好了！</h2><p class="muted center">發邀請圖卡到 LINE 群組或朋友，大家點「一起讀」就加入了。</p><button class="big" id="nInv">發邀請圖卡</button><button class="link" data-close>等一下再發</button>');
  m.querySelector('#nInv').onclick = function () { m.remove(); shareInvite(); };
}

/* ---------- 加入 ---------- */
function renderJoin() {
  var p = S.plan, sched = S.sched, n = sched.length;
  var head = '<div class="muted">' + esc([p.tag, rtMd(p.start) + '–' + rtMd(scheduleEnd(sched, p))].filter(Boolean).join(' · ')) + '</div>' +
    '<h1>' + esc(p.title) + '</h1><p class="muted" style="margin:4px 0 0">' + esc(planScope(p)) + (passesOf(p) > 1 ? '・讀 ' + passesOf(p) + ' 遍' : '') + '・共 ' + n + ' 天' + (p.minutes ? '・每天約 ' + esc(p.minutes) : '') + '</p>' +
    (p.desc ? '<p style="white-space:pre-wrap">' + esc(p.desc) + '</p>' : '') +
    '<p class="muted small">已有 ' + S.members.length + ' 人加入' + (S.members.length ? '：' + esc(S.members.slice(0, 12).map(function (m) { return m.name; }).join('、')) + (S.members.length > 12 ? '…' : '') : '') + '</p>';
  if (!p.open && !S.me.canManage) { view(topBar({ back: true, title: '共同追求' }) + '<div class="card">' + head + '<div class="info-banner">這個計畫已經關閉加入</div></div>'); bindBack(''); return; }
  if (S.unclaimed.length && !renderJoin.typing) {
    view(topBar({ back: true, title: '加入共同追求' }) + '<div class="card">' + head + '<h2 style="margin-top:16px">歡迎加入 👋 請點選你的名字</h2>' +
      S.unclaimed.map(function (u) { return '<button class="ghost pick" data-slot="' + esc(u.slot) + '">' + esc(u.name) + '</button>'; }).join('') +
      '<button class="link" id="other">名單上沒有我</button></div>');
    bindBack('');
    $$('.pick').forEach(function (b) {
      b.onclick = function () {
        confirmBox('你是「' + b.textContent + '」嗎？', '', '是我').then(function (ok) {
          if (!ok) return;
          $$('.pick').forEach(function (x) { x.disabled = true; });
          api('join', { planId: p.id, slot: b.dataset.slot }).then(function (j) { keep(j); render(); toast('加入了，一起讀吧！'); }).catch(function (e) { $$('.pick').forEach(function (x) { x.disabled = false; }); toast(e.message); });
        });
      };
    });
    $('other').onclick = function () { renderJoin.typing = true; renderJoin(); };
    return;
  }
  view(topBar({ back: true, title: '加入共同追求' }) + '<div class="card">' + head + '<h1 style="margin-top:16px">歡迎加入 👋</h1>' +
    '<h2 style="margin-top:14px">你想在卡片上顯示的名字</h2><input id="nm" maxlength="20" value="' + esc(S.me.name || S.me.lineName) + '">' +
    '<button class="big" id="go">開始</button></div>');
  bindBack('');
  $('go').onclick = function () {
    var b = this, nm = $('nm').value.trim();
    if (!nm) { toast('請輸入名字'); return; }
    b.disabled = true;
    api('join', { planId: p.id, name: nm }).then(function (j) { keep(j); render(); toast('加入了，一起讀吧！'); }).catch(function (e) { b.disabled = false; toast(e.message); });
  };
}

/* ---------- 本週 ---------- */
function renderWeek() {
  var g = weekGrid(S.plan, S.sched, S.checks, S.members, weekCursor || S.today, S.today);
  var icon = { done: '✅', late: '☑️', missing: '·', today: '⏳', future: '', rest: '<span class="muted small">休</span>' };
  var html = planTop() + planTabs('week') + '<div class="card"><div class="weeknav"><button id="prev" ' + (g.hasPrev ? '' : 'disabled') + '>‹</button>' +
    '<div class="center"><b>' + rtMd(g.from) + ' – ' + rtMd(g.to) + '</b></div><button id="next" ' + (g.hasNext ? '' : 'disabled') + '>›</button></div>';
  html += '<table><tr><th></th>' + g.days.map(function (d) { return '<th class="' + (d === S.today ? 'today' : '') + '">' + rtMd(d) + '<br>' + rtWdName(d) + '</th>'; }).join('') + '</tr>';
  g.rows.forEach(function (r) {
    html += '<tr><td class="name">' + esc(r.name) + (r.userId === S.me.userId ? '（我）' : '') + '</td>' + r.cells.map(function (c, i) { return '<td class="' + (g.days[i] === S.today ? 'today' : '') + '">' + icon[c] + '</td>'; }).join('') + '</tr>';
  });
  html += '</table><p class="muted small">✅ 當天讀完　☑️ 補讀　⏳ 今天還在路上</p></div>';
  var b = todayBoard(S.plan, S.sched, S.checks, S.members, S.today);
  html += '<div class="card"><h2>今天 ' + b.done.length + ' / ' + b.total + ' 人讀完</h2><p class="muted">' + (b.groupStreak > 0 ? '🔥 全員已經連續 ' + b.groupStreak + ' 天到齊！' : '大家都在當天讀完，全員連續天數就會開始累積。') + '</p>' +
    '<button class="ghost" id="share">把今天的進度卡發到群組</button></div>';
  view(html);
  bindPlanChrome();
  $('prev').onclick = function () { weekCursor = rtAdd(g.from, -7); renderWeek(); };
  $('next').onclick = function () { weekCursor = rtAdd(g.from, 7); renderWeek(); };
  $('share').onclick = function () { shareProgress(); };
}

/* ---------- 日程 ---------- */
function renderSched() {
  var mine = S.checks[S.me.userId] || {};
  var html = planTop() + planTabs('sched') + '<div class="card sched"><h2>全部日程（' + S.sched.length + ' 天）</h2>';
  html += S.sched.map(function (d) {
    var c = mine[d.date], cls = d.date < S.today ? 'past' : d.date === S.today ? 'now' : '';
    var st = c ? (c.late ? '☑️' : '✅') : d.date <= S.today ? '<button class="mini" data-d="' + d.date + '">' + (d.date === S.today ? '讀完了' : '補讀') + '</button>' : '';
    return '<div class="row ' + cls + '" ' + (d.date === S.today ? 'id="nowRow"' : '') + '><span class="d">' + wdLabel(d.date) + '</span><span class="lbl">' + esc(d.label) + (passLabel(d, S.plan) ? ' <span class="muted small">' + passLabel(d, S.plan) + '</span>' : '') + '</span><span>' + st + '</span></div>';
  }).join('');
  html += '</div>';
  view(html);
  bindPlanChrome();
  if ($('nowRow')) $('nowRow').scrollIntoView({ block: 'center' });
  $$('[data-d]').forEach(function (bt) {
    bt.onclick = function () { bt.disabled = true; api('report', { planId: S.plan.id, date: bt.dataset.d }).then(function (j) { keep(j); renderSched(); toast('記下來了 👍'); }).catch(function (e) { bt.disabled = false; toast(e.message); }); };
  });
}

/* ---------- 成員 ---------- */
function renderMembers() {
  var rows = S.members.map(function (m) { var st = personalStats(S.plan, S.sched, S.checks, m.userId, S.today); return { m: m, st: st }; })
    .sort(function (a, b) { return b.st.done - a.st.done || b.st.streak - a.st.streak; });
  var html = planTop() + planTabs('members') + '<div class="card"><h2>成員（' + S.members.length + ' 人）</h2>';
  html += rows.map(function (x) {
    return '<div class="row"><div><b>' + esc(x.m.name) + (x.m.userId === S.me.userId ? '（我）' : '') + '</b><div class="muted small">已讀 ' + x.st.done + ' 天・' + x.st.pct + '%' + (x.st.passTotal > 1 ? '・' + x.st.passes + ' 遍' : '') + (x.st.streak ? '・連續 ' + x.st.streak + ' 天 🔥' : '') + '</div></div>' +
      (x.m.userId === S.me.userId ? '<button class="mini" id="rename">改名字</button>' : S.me.canManage ? '<button class="mini danger" data-rm="' + esc(x.m.userId) + '" data-n="' + esc(x.m.name) + '">移除</button>' : '') + '</div>';
  }).join('');
  html += '</div><button class="ghost" id="invite">💌 邀請更多人一起讀</button>';
  if (S.plan.creatorId !== S.me.userId) html += '<button class="link danger" id="leave">退出這個計畫</button>';
  view(html);
  bindPlanChrome();
  $('invite').onclick = function () { shareInvite(); };
  if ($('rename')) $('rename').onclick = function () {
    var m = modal('<h2>卡片上顯示的名字</h2><input id="rn" maxlength="20" value="' + esc(S.me.name) + '"><button class="big" id="rnGo">儲存</button><button class="link" data-close>取消</button>');
    m.querySelector('#rnGo').onclick = function () { var v = m.querySelector('#rn').value.trim(); if (!v) return; m.remove(); api('rename', { planId: S.plan.id, name: v }).then(function (j) { keep(j); renderMembers(); toast('改好了'); }).catch(function (e) { toast(e.message); }); };
  };
  $$('[data-rm]').forEach(function (b) {
    b.onclick = function () {
      confirmBox('移除「' + b.dataset.n + '」？', '他的打卡紀錄也會一起刪除。', '移除').then(function (ok) {
        if (ok) api('removeMember', { planId: S.plan.id, userId: b.dataset.rm }).then(function (j) { keep(j); renderMembers(); toast('已移除'); }).catch(function (e) { toast(e.message); });
      });
    };
  });
  if ($('leave')) $('leave').onclick = function () {
    confirmBox('退出這個計畫？', '你的打卡紀錄會一起刪除。', '退出').then(function (ok) {
      if (ok) api('leave', { planId: S.plan.id }).then(function () { S = null; go(''); toast('已退出'); }).catch(function (e) { toast(e.message); });
    });
  };
}

/* ================= 建立／修改計畫 ================= */
var PRESETS = [
  ['彼得前後書', [[59, 1, 60, 3]]], ['新約', [[39, 1, 65, 22]]], ['舊約', [[0, 1, 38, 4]]], ['全本聖經', [[0, 1, 65, 22]]],
  ['四福音', [[39, 1, 42, 21]]], ['保羅書信', [[44, 1, 56, 1]]], ['詩篇', [[18, 1, 18, 150]]], ['箴言', [[19, 1, 19, 31]]],
];
function bookOptions(sel) { return BOOKS.map(function (b, i) { return (i === 0 ? '<optgroup label="舊約">' : i === NT_START ? '</optgroup><optgroup label="新約">' : '') + '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + b[0] + '</option>'; }).join('') + '</optgroup>'; }
function chapterOptions(b, sel) { var o = ''; for (var c = 1; c <= BOOKS[b][2]; c++) o += '<option value="' + c + '"' + (c === sel ? ' selected' : '') + '>' + c + ' 章</option>'; return o; }
var F = null; // 表單資料
function prefillFromUrl() {
  var q = PARAMS, kind = q.get('kind') || 'bible', f = blankForm();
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
  return { title: '', tag: '', kind: 'bible', start: t, end: rtAdd(t, 29), minutes: '3–5 分鐘', desc: '', theme: 'brick',
    cfg: { ranges: [{ from: [59, 1], to: [60, 3] }], passes: 1, pace: 'period', perDay: 1, rest: [], items: [], days: [], book: '', link: '', roster: [], autoPost: 'smart' } };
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
  if (!F || F._for !== (plan ? plan.id : 'new')) { F = editing ? formFromPlan(plan) : prefillFromUrl(); F._for = plan ? plan.id : 'new'; }
  var f = F, c = f.cfg;
  var html = topBar({ back: true, title: editing ? '計畫設定' : '建立共同追求計畫', sub: editing ? plan.title : '' });
  if (!editing) html += '<div class="card quick"><h2>✨ 快速建立</h2><p class="muted small" style="margin:-4px 0 8px">貼一段文字或網址、或上傳圖片（例如進度表、通知截圖），自動辨識範圍、日期、遍數，填進下面的表單；再自己打字調整。</p>' +
    '<textarea id="qText" rows="3" placeholder="例：高中弟兄之家，12/12 到 1/29 把彼得前後書讀十遍，每天約 3–5 分鐘&#10;或貼書報目錄網址 https://…">' + esc(F._quick || '') + '</textarea>' +
    '<div id="qImg" class="qimg"' + (F._img ? '' : ' hidden') + '>' + (F._img ? '<img src="' + F._img + '" alt=""><span>已選圖片</span><button type="button" id="qImgX">✕</button>' : '') + '</div>' +
    '<div class="two" style="margin-top:8px"><label class="plain qpick">📷 上傳圖片<input id="qFile" type="file" accept="image/*" hidden></label><button type="button" class="big" id="qGo" style="margin-top:9px;padding:11px;font-size:16px">自動辨識</button></div>' +
    (F._note ? '<div class="hint">' + esc(F._note) + '</div>' : '') + '</div>';
  html += '<div class="card">';
  html += '<label class="f">要讀什麼</label><div class="seg" id="kind">' + [['bible', '聖經'], ['book', '書報'], ['custom', '自訂每天內容']].map(function (k) { return '<button type="button" data-k="' + k[0] + '" class="' + (f.kind === k[0] ? 'on' : '') + '">' + k[1] + '</button>'; }).join('') + '</div>';
  if (f.kind === 'bible') {
    html += '<label class="f">聖經範圍</label><div class="chips" style="margin-bottom:8px">' + PRESETS.map(function (p, i) { return '<button type="button" data-pre="' + i + '">' + p[0] + '</button>'; }).join('') + '</div>';
    html += c.ranges.map(function (r, i) {
      return '<div class="range">' + (c.ranges.length > 1 ? '<button type="button" class="x" data-rx="' + i + '">✕ 移除</button>' : '') +
        '<div class="line"><span class="lab">從</span><select data-r="' + i + '" data-w="fb">' + bookOptions(r.from[0]) + '</select><select data-r="' + i + '" data-w="fc">' + chapterOptions(r.from[0], r.from[1]) + '</select></div>' +
        '<div class="line"><span class="lab">到</span><select data-r="' + i + '" data-w="tb">' + bookOptions(r.to[0]) + '</select><select data-r="' + i + '" data-w="tc">' + chapterOptions(r.to[0], r.to[1]) + '</select></div></div>';
    }).join('') + '<button type="button" class="plain" id="addRange">＋ 再加一段範圍</button>';
  } else if (f.kind === 'book') {
    html += '<label class="f">書報名稱</label><input id="book" maxlength="80" placeholder="例：神話語的職事" value="' + esc(c.book) + '">' +
      '<label class="f">篇目 <span class="muted">一行一篇，後面可以接網址</span></label><textarea id="items" rows="7" placeholder="第一篇 神的經綸 https://…&#10;第二篇 …">' + esc(itemsToText(c.items)) + '</textarea>' +
      '<div class="hint">從 full-time-growing 的書報計畫邀請時，篇目和網址會自動帶入。</div>';
  } else {
    html += '<label class="f">每天的內容 <span class="muted">一行一天，依序排進日程</span></label><textarea id="days" rows="8" placeholder="創 1-3&#10;創 4-6&#10;詩 1、23">' + esc((c.days || []).join('\n')) + '</textarea>';
  }
  if (f.kind !== 'custom') {
    html += '<label class="f">讀幾遍</label><input id="passes" type="number" inputmode="numeric" min="1" max="100" value="' + c.passes + '">' +
      '<label class="f">進度安排</label><div class="seg" id="pace"><button type="button" data-v="period" class="' + (c.pace !== 'perDay' ? 'on' : '') + '">在一段期間內讀完</button><button type="button" data-v="perDay" class="' + (c.pace === 'perDay' ? 'on' : '') + '">每天固定讀' + (f.kind === 'book' ? '幾篇' : '幾章') + '</button></div>';
  }
  html += '<div class="two"><div><label class="f">開始日</label><input id="start" type="date" value="' + esc(f.start) + '"></div>' +
    (f.kind !== 'custom' && c.pace !== 'perDay' ? '<div><label class="f">結束日</label><input id="end" type="date" value="' + esc(f.end) + '"></div>' :
      f.kind !== 'custom' ? '<div><label class="f">每天' + (f.kind === 'book' ? '篇數' : '章數') + '</label><input id="perDay" type="number" inputmode="numeric" min="1" max="200" value="' + c.perDay + '"></div>' : '<div></div>') + '</div>';
  html += '<label class="f">休息日 <span class="muted">這幾天不排進度</span></label><div class="chips" id="rest">' + '日一二三四五六'.split('').map(function (w, i) { return '<button type="button" data-w="' + i + '" class="' + (c.rest.indexOf(i) >= 0 ? 'on' : '') + '">' + (i === 0 ? '主日' : '週' + w) + '</button>'; }).join('') + '</div>';
  html += '<div class="preview" id="preview"></div></div>';

  html += '<div class="card"><label class="f" style="margin-top:0">計畫名稱</label><input id="title" maxlength="40" placeholder="例：彼得書信讀十遍" value="' + esc(f.title) + '">' +
    '<label class="f">群組名稱 <span class="muted">顯示在圖卡上，選填</span></label><input id="tag" maxlength="30" placeholder="例：高中弟兄之家" value="' + esc(f.tag) + '">' +
    '<label class="f">每天大約要多久 <span class="muted">選填</span></label><input id="minutes" maxlength="20" placeholder="例：3–5 分鐘" value="' + esc(f.minutes) + '">' +
    '<label class="f">說明 <span class="muted">選填，顯示在邀請頁</span></label><textarea id="desc" rows="3" placeholder="例：一起在 1/30 特會前把彼得前後書讀十遍！">' + esc(f.desc) + '</textarea>' +
    '<label class="f">讀的內容網址 <span class="muted">選填，每天的卡片上會有連結</span></label><input id="link" inputmode="url" placeholder="https://…" value="' + esc(c.link) + '">' +
    '<label class="f">色調</label><div class="chips" id="theme">' + Object.keys(THEMES).map(function (k) { return '<button type="button" class="swatch ' + (f.theme === k ? 'on' : '') + '" data-t="' + k + '" title="' + THEMES[k].name + '" style="background:' + THEMES[k].c + '"></button>'; }).join('') + '</div>' +
    '<label class="f">預先名單 <span class="muted">選填，一行一個名字；加入時點自己的名字就好</span></label><textarea id="roster" rows="4" placeholder="黃王享&#10;孫學暐">' + esc((c.roster || []).join('\n')) + '</textarea>' +
    '<label class="f">打卡後自動發進度卡到群組</label><select id="autoPost"><option value="smart"' + (c.autoPost === 'smart' ? ' selected' : '') + '>第一個讀完和全員到齊時才發（不洗版）</option><option value="always"' + (c.autoPost === 'always' ? ' selected' : '') + '>每個人讀完都發</option><option value="off"' + (c.autoPost === 'off' ? ' selected' : '') + '>不自動發，自己按才發</option></select>' +
    '</div>';
  html += '<div class="sticky-go"><button class="big" id="save" style="margin-top:0">' + (editing ? '儲存' : '建立並邀請大家') + '</button></div>';
  if (editing) html += '<button class="plain" id="toggleOpen">' + (plan.open ? '關閉加入（不再讓新的人加入）' : '重新開放加入') + '</button><button class="link danger" id="del">刪除這個計畫</button>';
  view(html);
  bindBack(editing ? 'p=' + plan.id : '');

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
    if (!s.length) { el.innerHTML = '<b>還排不出日程</b><div class="muted small">請選範圍、輸入篇目或每天的內容，並設定日期。</div>'; return s; }
    var per = '';
    if (f.kind !== 'custom') { var tot = s.reduce(function (a, d) { return a + d.n; }, 0); per = '，平均每天 ' + (Math.round(tot / s.length * 10) / 10) + (f.kind === 'book' ? ' 篇' : ' 章'); }
    el.innerHTML = '<b>共 ' + s.length + ' 天</b>（' + wdLabel(s[0].date) + '～' + wdLabel(s[s.length - 1].date) + '）' + per +
      '<ol>' + s.slice(0, 3).map(function (d) { return '<li>' + rtMd(d.date) + '　' + esc(d.label) + (passLabel(d, p) ? ' <span class="muted small">' + passLabel(d, p) + '</span>' : '') + '</li>'; }).join('') + '</ol>' +
      (s.length > 3 ? '<div class="muted small" style="margin-top:4px">…最後一天 ' + rtMd(s[s.length - 1].date) + '　' + esc(s[s.length - 1].label) + '</div>' : '');
    return s;
  }
  preview();
  $app.oninput = function (e) { if (e.target.matches('input,textarea')) preview(); };
  $$('#kind [data-k]').forEach(function (b) { b.onclick = function () { collect(); f.kind = b.dataset.k; renderEdit(plan); }; });
  $$('#pace [data-v]').forEach(function (b) { b.onclick = function () { collect(); c.pace = b.dataset.v; renderEdit(plan); }; });
  $$('#rest [data-w]').forEach(function (b) { b.onclick = function () { var w = +b.dataset.w, i = c.rest.indexOf(w); if (i >= 0) c.rest.splice(i, 1); else c.rest.push(w); b.classList.toggle('on'); preview(); }; });
  $$('#theme [data-t]').forEach(function (b) { b.onclick = function () { f.theme = b.dataset.t; $$('#theme .swatch').forEach(function (x) { x.classList.toggle('on', x === b); }); setBrand({ theme: f.theme }); }; });
  $$('[data-pre]').forEach(function (b) { b.onclick = function () { collect(); var p = PRESETS[+b.dataset.pre]; c.ranges = p[1].map(function (x) { return { from: [x[0], x[1]], to: [x[2], x[3]] }; }); if (!f.title) f.title = p[0]; renderEdit(plan); }; });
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
    shrinkImage(file, 1280).then(function (url) { collect(); F._quick = $('qText').value; F._img = url; renderEdit(plan); }).catch(function () { toast('讀不到這張圖片'); });
  };
  if ($('qImgX')) $('qImgX').onclick = function () { collect(); F._quick = $('qText').value; F._img = ''; renderEdit(plan); };
  if ($('qGo')) $('qGo').onclick = function () {
    var text = $('qText').value.trim(), btn = this;
    if (!text && !F._img) { toast('請貼上文字、網址，或上傳圖片'); return; }
    collect(); F._quick = text;
    btn.disabled = true; btn.textContent = '辨識中…';
    api('aiParse', { text: text, image: F._img || '' }).then(function (j) {
      var n = applyDraft(F, j.draft || {});
      F._note = n ? '已填好 ' + n + ' 項，請確認下面的內容' + (j.note ? '（' + j.note + '）' : '') : '沒有辨識到讀經資訊' + (j.note ? '（' + j.note + '）' : '') + '，請自己填寫下面的表單';
      renderEdit(plan);
      var pv = $('preview'); if (pv && n) pv.scrollIntoView({ block: 'center', behavior: 'smooth' });
      toast(n ? '已自動填好，請確認' : '沒有辨識到讀經資訊');
    }).catch(function (e) { btn.disabled = false; btn.textContent = '自動辨識'; toast(e.message); });
  };
  if ($('addRange')) $('addRange').onclick = function () { collect(); var l = c.ranges[c.ranges.length - 1], b = l ? Math.min(65, l.to[0] + 1) : 0; c.ranges.push({ from: [b, 1], to: [b, BOOKS[b][2]] }); renderEdit(plan); };
  $('save').onclick = function () {
    var s = preview();
    if (!s.length) { toast('還排不出日程，請檢查範圍和日期'); return; }
    var btn = this; btn.disabled = true; btn.textContent = '儲存中…';
    var body = { title: f.title.trim(), tag: f.tag.trim(), kind: f.kind, start: f.start, end: c.pace === 'perDay' ? '' : f.end, minutes: f.minutes.trim(), desc: f.desc.trim(), theme: f.theme, cfg: c };
    var p = editing ? api('updatePlan', { planId: plan.id, plan: body }) : api('createPlan', { plan: body });
    p.then(function (j) {
      F = null;
      if (editing) { keep(j); go('p=' + plan.id); toast('已儲存'); }
      else { S = null; go('p=' + j.planId + '&invite=1'); }
    }).catch(function (e) { btn.disabled = false; btn.textContent = editing ? '儲存' : '建立並邀請大家'; toast(e.message); });
  };
  if ($('toggleOpen')) $('toggleOpen').onclick = function () { api('setOpen', { planId: plan.id, open: !plan.open }).then(function (j) { keep(j); F = null; renderEdit(S.plan); toast(S.plan.open ? '已開放加入' : '已關閉加入'); }).catch(function (e) { toast(e.message); }); };
  if ($('del')) $('del').onclick = function () {
    confirmBox('刪除「' + plan.title + '」？', '所有成員和打卡紀錄都會一起刪除，不能復原。', '刪除').then(function (ok) {
      if (ok) api('deletePlan', { planId: plan.id }).then(function () { S = null; F = null; go(''); toast('已刪除'); }).catch(function (e) { toast(e.message); });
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
function T(text, o) { var x = { type: 'text', text: String(text), wrap: true }; for (var k in o || {}) x[k] = o[k]; return x; }
function progressCard(reporterName) {
  var p = S.plan, th = themeOf(p), today = S.today;
  var b = todayBoard(p, S.sched, S.checks, S.members, today);
  var day = b.day || S.sched.filter(function (d) { return d.date >= today; })[0] || S.sched[S.sched.length - 1];
  var pct = b.total ? Math.max(2, Math.round(b.done.length / b.total * 100)) : 2;
  var body = [
    T([p.tag, rtMd(today) + '（' + rtWdName(today) + '）'].filter(Boolean).join(' · '), { size: 'sm', color: '#8A7A70' }),
    T((b.day ? '今天讀 ' : '下次讀 ') + day.label, { weight: 'bold', size: 'xl', color: '#3B2A22', margin: 'sm' }),
  ];
  var sub = [passLabel(day, p), p.minutes ? '約 ' + p.minutes : ''].filter(Boolean).join(' · ');
  if (sub) body.push(T(sub, { size: 'sm', color: th.c, weight: 'bold', margin: 'sm' }));
  if (b.day) {
    body.push({ type: 'box', layout: 'horizontal', margin: 'lg', contents: [T('今天 ' + b.done.length + ' / ' + b.total + ' 人讀完', { weight: 'bold', size: 'md', flex: 6, color: '#3B2A22' }), T(b.groupStreak ? '全員連續 ' + b.groupStreak + ' 天 🔥' : '全員到齊開始連續', { size: 'xs', color: '#8A7A70', align: 'end', flex: 5, gravity: 'center' })] });
    body.push({ type: 'box', layout: 'vertical', margin: 'md', height: '8px', cornerRadius: '4px', backgroundColor: '#E8DCCF', contents: [{ type: 'box', layout: 'vertical', width: pct + '%', height: '8px', cornerRadius: '4px', backgroundColor: th.c, contents: [] }] });
    body.push({ type: 'separator', margin: 'lg', color: '#E8DCCF' });
    if (b.done.length) {
      body.push(T('✅ 讀完了', { weight: 'bold', color: '#2F7D4F', margin: 'lg' }));
      var max = 25;
      b.done.slice(0, max).forEach(function (m, i) {
        body.push({ type: 'box', layout: 'horizontal', margin: 'sm', contents: [T((i + 1) + '. ' + m.name + (i === 0 ? ' 🥇' : ''), { size: 'md', color: '#3B2A22', flex: 8 }), T('✓', { size: 'md', color: '#2F7D4F', align: 'end', flex: 1 })] });
      });
      if (b.done.length > max) body.push(T('…還有 ' + (b.done.length - max) + ' 人', { size: 'sm', color: '#8A7A70', margin: 'sm' }));
    }
    if (b.left.length) {
      body.push({ type: 'separator', margin: 'lg', color: '#E8DCCF' });
      body.push({ type: 'box', layout: 'horizontal', margin: 'lg', contents: [T('⏳ 還在路上', { weight: 'bold', color: '#3B2A22', flex: 5 }), T(b.left.length + ' 人', { color: '#8A7A70', align: 'end', flex: 2 })] });
      var names = b.left.map(function (m) { return m.name; }).join('、');
      body.push(T(names.length > 220 ? names.slice(0, 220) + '…' : names, { size: 'sm', color: '#8A7A70', margin: 'sm' }));
      body.push(T('再 ' + b.left.length + ' 人，今天就全員到齊 💪', { size: 'md', color: th.c, margin: 'lg' }));
    } else if (b.total) {
      body.push(T('🎉 今天全員到齊！感謝主', { size: 'md', weight: 'bold', color: th.c, margin: 'lg' }));
    }
  }
  return {
    type: 'flex',
    altText: (reporterName ? reporterName + ' 讀完了・' : '') + p.title + (b.day ? '：今天 ' + b.done.length + '/' + b.total + ' 人讀完' : ''),
    contents: {
      type: 'bubble', size: 'giga',
      body: { type: 'box', layout: 'vertical', paddingAll: '20px', backgroundColor: '#FFFDF9', contents: body },
      footer: {
        type: 'box', layout: 'vertical', spacing: 'sm', paddingAll: '14px', backgroundColor: '#FFFDF9', contents: [
          { type: 'button', style: 'primary', color: th.c, height: 'md', action: { type: 'uri', label: b.day ? '我也讀完了' : '打開讀經計畫', uri: liffUrl('p=' + p.id) } },
          { type: 'button', style: 'link', height: 'sm', color: '#8A7A70', action: { type: 'uri', label: '看這週大家的進度', uri: liffUrl('p=' + p.id + '&page=week') } },
        ]
      }
    }
  };
}
function inviteCard() {
  var p = S.plan, th = themeOf(p), s = S.sched, n = s.length;
  var names = S.members.map(function (m) { return m.name; });
  var info = [planScope(p), passesOf(p) > 1 ? '讀 ' + passesOf(p) + ' 遍' : '', '共 ' + n + ' 天'].filter(Boolean).join(' · ');
  var body = [
    T('共同追求・邀請你一起讀', { size: 'xs', color: '#FFFFFFCC' }),
    T(p.title, { weight: 'bold', size: 'xl', color: '#FFFFFF', margin: 'sm' }),
    T(info, { size: 'sm', color: '#FFFFFFE6', margin: 'sm' }),
  ];
  var main = [
    { type: 'box', layout: 'baseline', contents: [T('📅', { size: 'sm', flex: 0 }), T(wdLabel(s[0].date) + '～' + wdLabel(s[n - 1].date), { size: 'sm', color: '#3B2A22', margin: 'md' })] },
  ];
  if (p.minutes) main.push({ type: 'box', layout: 'baseline', margin: 'sm', contents: [T('⏱', { size: 'sm', flex: 0 }), T('每天約 ' + p.minutes, { size: 'sm', color: '#3B2A22', margin: 'md' })] });
  if (p.tag) main.push({ type: 'box', layout: 'baseline', margin: 'sm', contents: [T('👥', { size: 'sm', flex: 0 }), T(p.tag, { size: 'sm', color: '#3B2A22', margin: 'md' })] });
  if (p.desc) main.push(T(p.desc.length > 160 ? p.desc.slice(0, 160) + '…' : p.desc, { size: 'sm', color: '#5B4A40', margin: 'lg' }));
  main.push(T('第一天讀 ' + s[0].label, { size: 'sm', color: th.c, weight: 'bold', margin: 'lg' }));
  if (names.length) main.push(T('已有 ' + names.length + ' 人加入：' + (names.slice(0, 10).join('、') + (names.length > 10 ? '…' : '')), { size: 'xs', color: '#8A7A70', margin: 'md' }));
  return {
    type: 'flex', altText: '邀請你一起讀：' + p.title,
    contents: {
      type: 'bubble', size: 'mega',
      header: { type: 'box', layout: 'vertical', paddingAll: '18px', backgroundColor: th.c, contents: body },
      body: { type: 'box', layout: 'vertical', paddingAll: '18px', backgroundColor: '#FFFDF9', contents: main },
      footer: { type: 'box', layout: 'vertical', paddingAll: '14px', backgroundColor: '#FFFDF9', contents: [{ type: 'button', style: 'primary', color: th.c, action: { type: 'uri', label: '一起讀 🙌', uri: liffUrl('p=' + p.id) } }] }
    }
  };
}
function inChat() {
  if (DEMO || !window.liff || !liff.isInClient()) return false;
  var ctx = liff.getContext ? liff.getContext() : null;
  return !!(ctx && /^(group|room|utou|square_chat)$/.test(ctx.type));
}
function sendHere(msg) {
  return liff.sendMessages([msg]).then(function () { toast('已經發到聊天室了 🙌'); }).catch(function (e) { toast('發送失敗，改用選擇群組'); return pick(msg, false); });
}
function pick(msg, closeAfter) {
  if (DEMO) { console.log(JSON.stringify(msg)); toast('（預覽模式）圖卡已產生'); return Promise.resolve(); }
  if (!liff.isApiAvailable('shareTargetPicker')) { toast('請在 LINE 裡打開，才能選擇群組'); return Promise.resolve(); }
  return liff.shareTargetPicker([msg], { isMultiple: true }).then(function (res) {
    if (res) { toast('分享出去了 🙌'); if (closeAfter && liff.isInClient()) setTimeout(function () { liff.closeWindow(); }, 1200); }
  }).catch(function (e) { toast('分享失敗：' + e.message); });
}
function shareProgress() { var msg = progressCard(); return inChat() ? sendHere(msg) : pick(msg, false); }
function shareInvite() { var msg = inviteCard(); return inChat() ? sendHere(msg) : pick(msg, false); }
function afterReport() {
  var mode = S.plan.cfg.autoPost || 'smart', b = todayBoard(S.plan, S.sched, S.checks, S.members, S.today);
  var me = S.members.filter(function (m) { return m.userId === S.me.userId; })[0];
  if (!inChat() || mode === 'off') { toast('記下來了 🙌'); return; }
  var shouldPost = mode === 'always' || b.done.length === 1 || b.done.length === b.total;
  if (!shouldPost) { toast('記下來了 🙌 想更新群組裡的卡片，按「把今天的進度卡發到群組」'); return; }
  liff.sendMessages([progressCard(me && me.name)]).then(function () {
    toast(b.done.length === b.total ? '全員到齊！已發到群組 🎉' : '已經把進度卡發到群組了 🙌');
  }).catch(function () { toast('記下來了 🙌'); });
}
function installHelp() {
  var ua = navigator.userAgent, url = location.origin + location.pathname + '?p=' + S.plan.id + '&install=1&n=' + encodeURIComponent(S.plan.title);
  var how = /iPhone|iPad/.test(ua) ? '用 Safari 打開下面的網址，按下方「分享」→「加入主畫面」。' : '用 Chrome 打開下面的網址，按右上角「⋮」→「加到主畫面」（或「安裝應用程式」）。';
  var m = modal('<h2>加到手機主畫面</h2><p class="muted">' + how + '之後點圖示就直接打開「' + esc(S.plan.title) + '」。</p><input readonly value="' + esc(url) + '" id="instUrl"><button class="big" id="instCopy">複製網址</button><button class="link" data-close>關閉</button>');
  m.querySelector('#instCopy').onclick = function () { var i = m.querySelector('#instUrl'); i.select(); try { navigator.clipboard.writeText(url).then(function () { toast('已複製'); }, function () { document.execCommand('copy'); toast('已複製'); }); } catch (e) { document.execCommand('copy'); toast('已複製'); } };
  if (!DEMO && liff.isInClient()) m.querySelector('#instCopy').insertAdjacentHTML('afterend', '<button class="plain" id="instOpen">用手機瀏覽器打開</button>'), m.querySelector('#instOpen').onclick = function () { liff.openWindow({ url: url, external: true }); };
}

/* ================= full-time-growing 連結（交接登入） ================= */
function renderLinked() {
  view('<div class="linked">' + loading() + '</div>');
  var ho = PARAMS.get('ho');
  (DEMO ? Promise.resolve() : login(ho)).then(function () {
    view('<div class="card linked"><div class="e">🔗</div><h2>已連結 full-time-growing</h2><p class="muted">回到 full-time-growing 就能看到共同追求的進度，也可以直接在那裡打卡。</p><button class="big" id="close">好</button><button class="plain" id="home">看我的共同追求計畫</button></div>');
    $('close').onclick = function () { if (!DEMO && liff.isInClient()) liff.closeWindow(); else history.back(); };
    $('home').onclick = function () { go(''); };
  }).catch(fail);
}

/* ================= 我的個人資料 ================= */
function renderMyData() {
  view(topBar({ back: true, title: '我的個人資料' }) + loading());
  bindBack('');
  api('myData').then(function (j) {
    view(topBar({ back: true, title: '我的個人資料' }) + '<div class="card"><p>LINE 名稱：' + esc(j.lineName) + '<br>平台上的名字：' + esc(j.name || '（未設定）') + '<br>打卡紀錄：' + j.checks + ' 筆</p>' +
      '<h2>加入的計畫</h2>' + (j.joined.length ? j.joined.map(function (x) { return '<div class="row"><span>' + esc(x.plan) + '</span><span class="muted">' + esc(x.name) + '</span></div>'; }).join('') : '<p class="muted">沒有</p>') +
      (j.created.length ? '<h2 style="margin-top:14px">我建立的計畫</h2><p class="muted">' + esc(j.created.join('、')) + '</p>' : '') +
      '<p class="muted small">刪除後，你的打卡紀錄、加入的計畫和登入通行證都會刪除；你建立的計畫要在計畫設定裡刪除。</p><button class="plain danger" id="delAll">刪除我的資料</button></div>');
    bindBack('');
    $('delAll').onclick = function () {
      confirmBox('刪除我的資料？', '打卡紀錄會全部刪除，不能復原。', '刪除').then(function (ok) {
        if (ok) api('deleteMyData').then(function () { setSession(null); toast('已刪除'); go(''); }).catch(function (e) { toast(e.message); });
      });
    };
  }).catch(fail);
}

/* ================= 使用說明 ================= */
function maybeTour() {
  var seen = 0; try { seen = +localStorage.getItem('rt.tour') || 0; } catch (e) { }
  if (PARAMS.has('notour') || seen >= TOUR_VERSION) return;
  var steps = seen ? TOUR_STEPS.filter(function (s) { return s.since > seen; }) : TOUR_STEPS;
  if (steps.length) showTour(0, steps, !!seen);
}
function showTour(i, steps, isNew) {
  steps = steps || TOUR_STEPS;
  var s = steps[i], m = modal('<div class="tour-ill">' + s.ill + '</div>' + (isNew ? '<div class="center"><span class="chip">新功能</span></div>' : '') + '<h2 class="center">' + esc(s.t) + '</h2><p class="muted center">' + esc(s.d) + '</p>' +
    '<div class="tour-dots">' + steps.map(function (_, k) { return '<span class="' + (k === i ? 'on' : '') + '"></span>'; }).join('') + '</div>' +
    '<button class="big" id="tNext">' + (i < steps.length - 1 ? '下一步' : '開始使用') + '</button>' + (i < steps.length - 1 ? '<button class="link" id="tSkip">略過</button>' : ''));
  var done = function () { try { localStorage.setItem('rt.tour', TOUR_VERSION); } catch (e) { } m.remove(); };
  m.querySelector('#tNext').onclick = function () { m.remove(); if (i < steps.length - 1) showTour(i + 1, steps, isNew); else done(); };
  if (m.querySelector('#tSkip')) m.querySelector('#tSkip').onclick = done;
}

/* ================= 啟動 ================= */
function boot() {
  if (DEMO) { demoInit(); route(); return; }
  liff.init({ liffId: LIFF_ID }).then(function () {
    if (!liff.isLoggedIn()) { liff.login({ redirectUri: location.href }); return; }
    PARAMS = new URLSearchParams(location.search);
    var s = getSession(), dec = liff.getDecodedIDToken ? liff.getDecodedIDToken() : null;
    if (s && dec && s.uid && s.uid !== dec.sub) setSession(null); // 換了 LINE 帳號
    route();
  }).catch(fail);
}
if ('serviceWorker' in navigator && !DEMO) navigator.serviceWorker.register('sw.js').catch(function () { });
