/* ============================================================
   v1.6：後台管理、安裝到手機主畫面、存成圖片、QR 碼邀請、新版提醒、聚焦式使用教學、書報自動找連結
   （比照其他 LINE 平台）
   ============================================================ */

/* ================= 後台管理 ================= */
var ADM = { tab: 'plans', q: '', filter: 'all', sel: {}, data: null, users: null, uq: '' };
function renderAdmin() {
  setBrand(null);
  view(topBar({ back: true, title: T('後台管理') }) + loading());
  bindTop('');
  api('adminPlans').then(function (j) { ADM.data = j; ADM.sel = {}; adminView(); }).catch(fail);
}
function adminView(keepScroll) {
  var j = ADM.data, html = topBar({ back: true, title: T('後台管理'), sub: j.admin ? T('平台管理員：可以管理所有計畫') : T('管理你建立的計畫') });
  if (j.stats) {
    var st = j.stats;
    html += '<div class="adm-stats">' + [[st.plans, T('計畫')], [st.active, T('進行中')], [st.users, T('使用者')], [st.today, T('今天打卡')], [st.week, T('近 7 天打卡')], [st.weekUsers, T('近 7 天有讀的人')]]
      .map(function (x) { return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div>';
  }
  if (j.admin) html += '<div class="tabs" role="tablist"><button data-at="plans" class="' + (ADM.tab === 'plans' ? 'on' : '') + '">' + T('計畫') + '</button><button data-at="users" class="' + (ADM.tab === 'users' ? 'on' : '') + '">' + T('使用者與管理員') + '</button></div>';
  html += ADM.tab === 'users' && j.admin ? adminUsersHtml() : adminPlansHtml();
  view(html, keepScroll);
  bindTop('');
  $$('[data-at]').forEach(function (b) {
    b.onclick = function () {
      ADM.tab = b.dataset.at;
      if (ADM.tab === 'users' && !ADM.users) { api('adminUsers').then(function (u) { ADM.users = u; adminView(); }).catch(function (e) { toast(e.message); }); }
      adminView();
    };
  });
  if (ADM.tab === 'users' && j.admin) bindAdminUsers(); else bindAdminPlans();
}
var STATUS = function () { return { active: T('進行中'), upcoming: T('還沒開始'), ended: T('已結束'), closed: T('已關閉加入') }; };
function adminList() {
  var q = normQ(ADM.q);
  return ADM.data.plans.filter(function (p) {
    if (ADM.filter !== 'all' && p.status !== ADM.filter) return false;
    return !q || normQ([p.title, p.tag, p.creator, p.scope].join(' ')).indexOf(q) >= 0;
  });
}
function normQ(s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); }
function adminPlansHtml() {
  var list = adminList(), st = STATUS(), selN = Object.keys(ADM.sel).length;
  var html = '<div class="card adm"><div class="adm-tools"><input id="admQ" type="search" placeholder="' + T('搜尋計畫名稱、群組、建立者') + '" value="' + esc(ADM.q) + '" aria-label="' + T('搜尋') + '">' +
    '<div class="chips" id="admF">' + [['all', T('全部')], ['active', st.active], ['upcoming', st.upcoming], ['ended', st.ended], ['closed', st.closed]].map(function (f) {
      var n = f[0] === 'all' ? ADM.data.plans.length : ADM.data.plans.filter(function (p) { return p.status === f[0]; }).length;
      return '<button type="button" data-f="' + f[0] + '" class="' + (ADM.filter === f[0] ? 'on' : '') + '">' + f[1] + ' ' + n + '</button>';
    }).join('') + '</div></div>';
  if (!list.length) html += '<p class="muted center">' + T('沒有符合的計畫') + '</p>';
  else html += '<label class="adm-all"><input type="checkbox" id="admAll"' + (list.every(function (p) { return ADM.sel[p.id]; }) ? ' checked' : '') + '> ' + T('全選（{n}）', { n: list.length }) + '</label>';
  html += list.map(function (p) {
    var th = themeOf(p);
    return '<div class="adm-row" style="--pc:' + th.c + '"><input type="checkbox" data-sel="' + esc(p.id) + '"' + (ADM.sel[p.id] ? ' checked' : '') + ' aria-label="' + esc(p.title) + '">' +
      '<div class="adm-main"><button class="adm-title" data-go="' + esc(p.id) + '">' + esc(p.title) + '</button>' +
      '<div class="muted small">' + esc([p.tag, p.creator, rtMd(p.start) + '～' + rtMd(p.end), p.scope].filter(Boolean).join(' · ')) + '</div>' +
      '<div class="adm-meta"><span class="chip ' + (p.status === 'active' ? 'ok' : 'gray') + '">' + st[p.status] + '</span><span>' + T('{n} 人', { n: p.members }) + '</span>' +
      (p.todayScheduled ? '<span>' + T('今天 {d}/{n}', { d: p.today, n: p.members }) + '</span>' : '') + '<span>' + T('完成 {p}%', { p: p.pct }) + '</span><span>' + T('打卡 {n} 次', { n: p.checks }) + '</span></div>' +
      '<div class="adm-acts"><button class="mini" data-go="' + esc(p.id) + '">' + T('開啟') + '</button><button class="mini" data-edit="' + esc(p.id) + '">' + T('修改') + '</button>' +
      '<button class="mini" data-copy="' + esc(p.id) + '">' + T('當範本') + '</button><button class="mini" data-one="' + (p.open ? 'close' : 'open') + '" data-id="' + esc(p.id) + '">' + (p.open ? T('關閉加入') : T('開放加入')) + '</button>' +
      '<button class="mini danger" data-one="delete" data-id="' + esc(p.id) + '" data-n="' + esc(p.title) + '">' + T('刪除') + '</button></div></div></div>';
  }).join('');
  html += '<button class="plain" id="admCopy">' + T('📋 複製計畫清單（可貼到試算表）') + '</button></div>';
  if (selN) html += '<div class="adm-bar"><b>' + T('已選 {n} 個', { n: selN }) + '</b><button data-b="open">' + T('開放加入') + '</button><button data-b="close">' + T('關閉加入') + '</button><button data-b="delete" class="danger">' + T('刪除') + '</button><button data-b="clear">' + T('取消選取') + '</button></div>';
  return html;
}
function bindAdminPlans() {
  var q = $('admQ');
  if (q) q.oninput = function () { ADM.q = q.value; var pos = q.selectionStart; adminView(true); var q2 = $('admQ'); q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (e) { } };
  $$('#admF [data-f]').forEach(function (b) { b.onclick = function () { ADM.filter = b.dataset.f; adminView(true); }; });
  if ($('admAll')) $('admAll').onchange = function () { var on = this.checked; adminList().forEach(function (p) { if (on) ADM.sel[p.id] = 1; else delete ADM.sel[p.id]; }); adminView(true); };
  $$('[data-sel]').forEach(function (c) { c.onchange = function () { if (c.checked) ADM.sel[c.dataset.sel] = 1; else delete ADM.sel[c.dataset.sel]; adminView(true); }; });
  $$('[data-go]').forEach(function (b) { b.onclick = function () { S = null; go('p=' + b.dataset.go); }; });
  $$('[data-edit]').forEach(function (b) { b.onclick = function () { S = null; F = null; go('p=' + b.dataset.edit + '&page=edit'); }; });
  $$('[data-copy]').forEach(function (b) { b.onclick = function () { api('plan', { planId: b.dataset.copy }).then(function (j) { keep(j); F = null; go('new=1&from=' + b.dataset.copy); }).catch(function (e) { toast(e.message); }); }; });
  $$('[data-one]').forEach(function (b) { b.onclick = function () { adminDo([b.dataset.id], b.dataset.one, b.dataset.n); }; });
  $$('[data-b]').forEach(function (b) {
    b.onclick = function () { if (b.dataset.b === 'clear') { ADM.sel = {}; adminView(true); } else adminDo(Object.keys(ADM.sel), b.dataset.b); };
  });
  if ($('admCopy')) $('admCopy').onclick = function () {
    var st = STATUS(), rows = [[T('計畫名稱'), T('群組名稱'), T('建立者'), T('開始日'), T('結束日'), T('狀態'), T('成員'), T('完成度'), T('打卡次數'), T('網址')].join('\t')];
    adminList().forEach(function (p) { rows.push([p.title, p.tag, p.creator, p.start, p.end, st[p.status], p.members, p.pct + '%', p.checks, liffUrl('p=' + p.id)].join('\t')); });
    copyText(rows.join('\n'));
  };
}
function adminDo(ids, op, name) {
  if (!ids.length) return;
  var title = op === 'delete' ? (ids.length === 1 && name ? T('刪除「{n}」？', { n: name }) : T('刪除選取的 {n} 個計畫？', { n: ids.length })) : op === 'close' ? T('關閉 {n} 個計畫的加入？', { n: ids.length }) : T('開放 {n} 個計畫的加入？', { n: ids.length });
  confirmBox(title, op === 'delete' ? T('所有成員和打卡紀錄都會一起刪除，不能復原。') : '', op === 'delete' ? T('刪除') : T('確定')).then(function (ok) {
    if (!ok) return;
    api('adminBatch', { ids: ids, op: op }).then(function (r) {
      toast(T('完成 {n} 個', { n: r.done })); cacheDrop('home'); ids.forEach(function (id) { cacheDrop('plan.' + id); });
      return api('adminPlans');
    }).then(function (j) { ADM.data = j; ADM.sel = {}; adminView(true); }).catch(function (e) { toast(e.message); });
  });
}
function adminUsersHtml() {
  if (!ADM.users) return loading();
  var q = normQ(ADM.uq), list = ADM.users.users.filter(function (u) { return !q || normQ(u.name + ' ' + u.lineName).indexOf(q) >= 0; });
  return '<div class="card adm"><input id="admUQ" type="search" placeholder="' + T('搜尋名字') + '" value="' + esc(ADM.uq) + '" aria-label="' + T('搜尋') + '">' +
    '<p class="muted small">' + T('共 {n} 位使用者；管理員可以看到、修改、刪除所有計畫。', { n: ADM.users.users.length }) + '</p>' +
    list.map(function (u) {
      return '<div class="row"><div><b>' + esc(u.name || u.lineName || '—') + '</b>' + (u.admin ? ' <span class="chip">' + T('管理員') + '</span>' : '') +
        '<div class="muted small">' + esc([u.name && u.lineName && u.name !== u.lineName ? 'LINE：' + u.lineName : '', T('加入 {n} 個', { n: u.plans }), T('建立 {n} 個', { n: u.created }), T('打卡 {n} 次', { n: u.checks }), u.lastAt ? T('最近 {d}', { d: String(u.lastAt).slice(5, 16) }) : ''].filter(Boolean).join(' · ')) + '</div></div>' +
        (u.fixedAdmin ? '<span class="muted small">' + T('網站設定') + '</span>' : u.userId === ADM.users.me ? '' : '<button class="mini" data-adm="' + esc(u.userId) + '" data-on="' + (u.admin ? 0 : 1) + '" data-n="' + esc(u.name || u.lineName) + '">' + (u.admin ? T('取消管理員') : T('設為管理員')) + '</button>') + '</div>';
    }).join('') + '</div>';
}
function bindAdminUsers() {
  var q = $('admUQ');
  if (q) q.oninput = function () { ADM.uq = q.value; var pos = q.selectionStart; adminView(true); var q2 = $('admUQ'); q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (e) { } };
  $$('[data-adm]').forEach(function (b) {
    b.onclick = function () {
      var on = b.dataset.on === '1';
      confirmBox(on ? T('把「{n}」設為平台管理員？', { n: b.dataset.n }) : T('取消「{n}」的管理員？', { n: b.dataset.n }), on ? T('管理員可以看到、修改、刪除所有計畫。') : '', T('確定')).then(function (ok) {
        if (ok) api('setAdmin', { userId: b.dataset.adm, on: on }).then(function (u) { ADM.users = u; adminView(true); toast(T('已更新')); }).catch(function (e) { toast(e.message); });
      });
    };
  });
}

/* ================= 安裝到手機主畫面 ================= */
var installPrompt = null;
addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installPrompt = e; });
function isStandalone() { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function installUrl(p) { return location.origin + location.pathname + '?install=1' + (p ? '&p=' + encodeURIComponent(p.id) + '&n=' + encodeURIComponent(String(p.title || '').slice(0, 40)) : ''); }
/** LINE 裡不能安裝：用手機瀏覽器打開安裝頁 */
function startInstall(p) {
  var url = installUrl(p);
  if (DEMO) { go(url.split('?')[1] + '&demo'); return; }
  loadLiff().then(function () { if (liff.isInClient()) liff.openWindow({ url: url, external: true }); else location.href = url; }).catch(function () { location.href = url; });
}
function renderInstall() {
  var pid = PARAMS.get('p'), name = (PARAMS.get('n') || '').slice(0, 40);
  if (pid && isStandalone()) { location.replace(location.pathname + '?p=' + encodeURIComponent(pid) + '&pwa=1'); return; }
  setBrand(null);
  document.title = pid ? name || appName() : appName();
  var steps = isIOS() ? [T('用 Safari 打開這一頁'), T('按下方的「分享」按鈕'), T('選「加入主畫面」，再按「新增」')] : [T('按下面的「安裝」'), T('沒有出現「安裝」時：按右上角「⋮」→「加到主畫面」或「安裝應用程式」')];
  view('<section class="card install center"><img src="icons/icon-192.png" alt="" width="88" height="88" style="border-radius:22px"><h1>' + esc(pid ? name || T('共同追求') : appName()) + '</h1>' +
    '<p class="muted">' + (pid ? T('把「{t}」加到手機主畫面，點圖示就直接打開這個計畫打卡。', { t: esc(name) }) : T('把平台加到手機主畫面，點圖示就打開，像 App 一樣。')) + '</p>' +
    (isStandalone() ? '<div class="done-banner">' + T('已經安裝好了 👍') + '</div>' : (isIOS() ? '' : '<button class="big" id="doInstall">' + T('📲 安裝') + '</button>') + '<ol class="install-steps">' + steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>') +
    '<p class="muted small">' + T('第一次打開會請你用 LINE 登入一次。') + '</p><button class="plain" id="goIn">' + (pid ? T('進入這個計畫') : T('進入平台')) + '</button></section>');
  if ($('doInstall')) $('doInstall').onclick = function () {
    if (!installPrompt) { toast(T('請按右上角「⋮」→「加到主畫面」')); return; }
    installPrompt.prompt();
    installPrompt.userChoice.then(function (r) { installPrompt = null; toast(r && r.outcome === 'accepted' ? T('安裝好了，可以從主畫面打開') : T('已取消')); }).catch(function () { });
  };
  $('goIn').onclick = function () { location.href = location.pathname + (pid ? '?p=' + encodeURIComponent(pid) + '&pwa=1' : '?pwa=1') + (DEMO ? '&demo' : ''); };
}

/* ================= 存成圖片 ================= */
var SHOT_LIB = null;
function loadShotLib() {
  if (window.modernScreenshot) return Promise.resolve(window.modernScreenshot);
  return SHOT_LIB || (SHOT_LIB = new Promise(function (res, rej) {
    var s = document.createElement('script'); s.src = 'lib/modern-screenshot.js';
    s.onload = function () { window.modernScreenshot ? res(window.modernScreenshot) : rej(new Error(T('截圖工具載入失敗'))); };
    s.onerror = function () { SHOT_LIB = null; rej(new Error(T('截圖工具載入失敗，請再試一次'))); };
    document.head.appendChild(s);
  }));
}
function saveImage(el, name) {
  if (!el) return;
  toast(T('產生圖片中…'));
  loadShotLib().then(function (ms) {
    el.classList.add('shooting');
    return ms.domToBlob(el, { scale: Math.min(3, Math.max(2, window.devicePixelRatio || 2)), type: 'image/png', font: false, timeout: 15000, backgroundColor: '#FFFDF9',
      filter: function (n) { return !(n.classList && n.classList.contains('no-shot')); } }).finally(function () { el.classList.remove('shooting'); });
  }).then(function (blob) { saveBlob(blob, String(name || '共同追求').replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 40) + '-' + (S ? S.today : '') + '.png'); })
    .catch(function (e) { toast(e.message); });
}
function saveBlob(blob, filename) {
  var mobile = /Android|iPhone|iPad|iPod|Line\//i.test(navigator.userAgent);
  if (!mobile) { var url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 30000); toast(T('已下載圖片')); return; }
  var r = new FileReader();
  r.onload = function () {
    var file = new File([blob], filename, { type: 'image/png' }), canShare = false;
    try { canShare = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [file] })); } catch (e) { }
    var m = modal('<p class="muted center small">' + T('長按圖片可以存到相簿') + '</p><img class="shot-img" src="' + r.result + '" alt="">' +
      (canShare ? '<button class="big" id="shShare">' + T('分享或儲存') + '</button>' : '') + '<button class="link" data-close>' + T('關閉') + '</button>');
    if (canShare) m.querySelector('#shShare').onclick = function () { navigator.share({ files: [file], title: filename }).then(function () { m.remove(); }).catch(function () { }); };
  };
  r.readAsDataURL(blob);
}

/* ================= QR 碼邀請 ================= */
var QR_LIB = null;
function loadQrLib() {
  if (window.qrcode) return Promise.resolve(window.qrcode);
  return QR_LIB || (QR_LIB = new Promise(function (res, rej) {
    var s = document.createElement('script'); s.src = 'lib/qrcode-generator.js';
    s.onload = function () { window.qrcode ? res(window.qrcode) : rej(new Error('QR')); };
    s.onerror = function () { QR_LIB = null; rej(new Error(T('QR 碼工具載入失敗'))); };
    document.head.appendChild(s);
  }));
}
function showQr() {
  var url = liffUrl('p=' + S.plan.id);
  loadQrLib().then(function (qrcode) {
    var q = qrcode(0, 'M'); q.addData(url); q.make();
    var m = modal('<div id="qrBox" class="qr-box center"><div class="muted small">' + esc(S.plan.tag || '') + '</div><h2>' + esc(S.plan.title) + '</h2>' +
      '<div class="qr">' + q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }) + '</div><p class="muted small">' + T('用手機相機或 LINE 掃描，加入一起讀') + '</p></div>' +
      '<div class="two"><button class="plain" id="qrCopy">' + T('複製連結') + '</button><button class="plain" id="qrSave">' + T('存成圖片') + '</button></div><button class="link" data-close>' + T('關閉') + '</button>');
    m.querySelector('#qrCopy').onclick = function () { copyText(url); };
    m.querySelector('#qrSave').onclick = function () { saveImage(m.querySelector('#qrBox'), S.plan.title + '-QR'); };
  }).catch(function (e) { toast(e.message); });
}

/* ================= 有新版本時提醒更新 ================= */
function checkUpdate() {
  if (DEMO) return;
  fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
    if (j && j.v && j.v.replace(/^v/, '') !== APP_VERSION) notice(T('有新版本 v{v}', { v: j.v.replace(/^v/, '') }), T('更新'), function () { location.reload(); });
  }).catch(function () { });
}
function notice(text, action, fn) {
  var old = document.querySelector('.notice'); if (old) old.remove();
  var n = document.createElement('div'); n.className = 'notice'; n.setAttribute('role', 'status');
  n.innerHTML = '<span>' + esc(text) + '</span><button class="mini" id="nGo">' + esc(action) + '</button><button class="nx" aria-label="' + T('關閉') + '">✕</button>';
  document.body.appendChild(n);
  n.querySelector('#nGo').onclick = function () { n.remove(); fn(); };
  n.querySelector('.nx').onclick = function () { n.remove(); };
  setTimeout(function () { if (n.parentNode) n.remove(); }, 15000);
}

/* ================= 使用教學：變暗＋金框圈出功能＋說明泡泡（比照其他平台） ================= */
/** where：home 首頁、plan 計畫的「今天」、edit 建立計畫；since：第幾版加的（老用戶只看新的） */
function tourDefs() {
  return [
    { where: 'home', since: 1, sel: '.plan', t: T('你的共同追求計畫'), d: T('每個計畫一張卡：今天讀什麼、你的進度、今天幾個人讀完。點進去打卡。') },
    { where: 'home', since: 1, sel: '#new', t: T('建立共同追求計畫'), d: T('選聖經範圍或書報篇目、讀幾遍、期間，平台自動排好每天的進度。') },
    { where: 'home', since: 6, sel: '#admin', t: T('後台管理'), d: T('看你建立的所有計畫：搜尋、勾選多個、修改、開放／關閉加入、刪除。平台管理員可以管理全部和使用者。') },
    { where: 'home', since: 6, sel: '#installApp', t: T('安裝到手機主畫面'), d: T('像 App 一樣從主畫面打開，不用每次從 LINE 找。') },
    { where: 'home', since: 3, sel: '#lang', t: T('中文／English'), d: T('切換介面語言。') },
    { where: 'plan', since: 1, sel: '#done', t: T('每天讀完按一下'), d: T('按「我讀完了」就打卡。在群組裡打開的話，最新進度卡會自動發回群組。') },
    { where: 'plan', since: 5, sel: '.reading-links', t: T('當天的經文和書報連結'), d: T('直接打開今天要讀的書卷章節：聖經恢復本、生命讀經、原文聖經等。') },
    { where: 'plan', since: 3, sel: '.board', t: T('今天誰讀完了'), d: T('讀完的人、還在路上的人；可以發提醒卡、複製文字、存成圖片、投影。') },
    { where: 'plan', since: 1, sel: '.tabs', t: T('本週、日程、成員'), d: T('看這週的打卡表、全部日程（可以補讀）、每個人的進度。') },
    { where: 'plan', since: 6, sel: '#qrInvite', t: T('邀請大家一起讀'), d: T('發邀請圖卡到群組或朋友，或用 QR 碼當面邀請。') },
    { where: 'plan', since: 6, sel: '#install', t: T('把這個計畫放到主畫面'), d: T('點圖示直接打開這個計畫打卡。') },
    { where: 'edit', since: 2, sel: '.quick', t: T('✨ 快速建立'), d: T('貼一段通知文字、網址，或上傳進度表照片，自動填好範圍、日期和遍數。') },
    { where: 'edit', since: 1, sel: '#kind', t: T('要讀什麼'), d: T('聖經、書報或自訂每天的內容。書報輸入名稱會自動找網上的連結。') },
    { where: 'edit', since: 5, sel: '#srcs', t: T('📚 參考連結'), d: T('勾選的連結會放在每天的打卡頁和群組卡片，自動指到當天的書卷章節。') },
    { where: 'edit', since: 4, sel: '.cover-pick', t: T('封面圖'), d: T('放在群組進度卡最上面；沒上傳就用預設圖。') },
  ];
}
var TOUR_KEY = 'rt.tour2.';
function tourSeen(w) { try { return +localStorage.getItem(TOUR_KEY + w) || 0; } catch (e) { return TOUR_VERSION; } }
function markTour(w) { try { localStorage.setItem(TOUR_KEY + w, String(TOUR_VERSION)); } catch (e) { } }
var TOUR = null;
/** 每個畫面第一次打開時自動播放；老用戶只提示新功能 */
function autoTour(w) {
  if (PARAMS.has('notour') || TOUR) return;
  var seen = tourSeen(w), steps = tourDefs().filter(function (s) { return s.where === w && document.querySelector(s.sel); });
  if (!steps.length) return;
  if (!seen) { setTimeout(function () { startTour(steps, w); }, 400); return; }
  if (seen >= TOUR_VERSION) return;
  var fresh = steps.filter(function (s) { return s.since > seen; });
  markTour(w);
  if (fresh.length) notice(T('新功能：{x}', { x: fresh.map(function (s) { return s.t; }).join('、') }), T('看介紹'), function () { startTour(fresh, w); });
}
function tourHere() {
  var w = PARAMS.has('new') || PARAMS.get('page') === 'edit' ? 'edit' : PARAMS.get('p') ? 'plan' : 'home';
  var steps = tourDefs().filter(function (s) { return s.where === w && document.querySelector(s.sel); });
  if (steps.length) startTour(steps, w);
}
function startTour(steps, w) {
  if (TOUR || !steps.length) return;
  markTour(w);
  var el = document.createElement('div'); el.className = 'tour';
  el.innerHTML = '<div class="tour-catch"></div><div class="tour-hole" aria-hidden="true"></div><div class="tour-bubble" role="dialog" aria-modal="true" aria-labelledby="tourT">' +
    '<div class="tour-head"><h2 id="tourT"></h2><span class="tour-count"></span></div><p id="tourD"></p><div class="tour-btns"><button type="button" class="tour-skip">' + T('略過') + '</button><button type="button" class="tour-prev">' + T('上一步') + '</button><button type="button" class="tour-next"></button></div></div>';
  document.body.appendChild(el);
  TOUR = { el: el, steps: steps, i: -1 };
  el.querySelector('.tour-catch').addEventListener('click', function (e) { e.stopPropagation(); });
  el.querySelector('.tour-skip').onclick = endTour;
  el.querySelector('.tour-prev').onclick = function () { tourGo(TOUR.i - 1); };
  el.querySelector('.tour-next').onclick = function () { tourGo(TOUR.i + 1); };
  addEventListener('keydown', tourKey, true); addEventListener('resize', placeTour); addEventListener('scroll', placeTour, true);
  requestAnimationFrame(function () { el.classList.add('on'); });
  tourGo(0);
}
function tourKey(e) { if (TOUR && e.key === 'Escape') { e.preventDefault(); endTour(); } }
function tourGo(i) {
  var t = TOUR; if (!t || i < 0) return;
  if (i >= t.steps.length) return endTour();
  var s = t.steps[i], target = document.querySelector(s.sel);
  if (!target) return tourGo(i + 1);
  t.i = i; t.target = target;
  var tall = target.getBoundingClientRect().height > innerHeight * 0.45;
  target.scrollIntoView({ block: tall ? 'start' : 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  t.el.querySelector('#tourT').textContent = s.t;
  t.el.querySelector('#tourD').textContent = s.d;
  t.el.querySelector('.tour-count').textContent = (i + 1) + ' / ' + t.steps.length;
  t.el.querySelector('.tour-prev').disabled = i === 0;
  t.el.querySelector('.tour-next').textContent = i === t.steps.length - 1 ? T('開始使用') : T('下一步');
  placeTour(); setTimeout(placeTour, 380);
  t.el.querySelector('.tour-next').focus({ preventScroll: true });
}
function placeTour() {
  var t = TOUR; if (!t || !t.target) return;
  var PAD = 6, GAP = 14, EDGE = 12, r = t.target.getBoundingClientRect();
  var x = Math.max(r.left - PAD, 4), y = Math.max(r.top - PAD, 4), w = Math.min(r.right + PAD, innerWidth - 4) - x;
  var h = Math.min(Math.min(r.bottom + PAD, innerHeight - 4) - y, Math.round(innerHeight * 0.45));
  var hole = t.el.querySelector('.tour-hole');
  hole.style.width = Math.max(0, w) + 'px'; hole.style.height = Math.max(0, h) + 'px'; hole.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  var b = t.el.querySelector('.tour-bubble'), bw = b.offsetWidth, bh = b.offsetHeight, by;
  if (innerHeight - (y + h) - GAP - EDGE >= bh) by = y + h + GAP; else if (y - GAP - EDGE >= bh) by = y - GAP - bh; else by = innerHeight - EDGE - bh;
  var bx = Math.min(Math.max(x + w / 2 - bw / 2, EDGE), innerWidth - EDGE - bw);
  b.style.transform = 'translate(' + bx + 'px,' + Math.max(EDGE, by) + 'px)';
}
function endTour() {
  var t = TOUR; if (!t) return;
  TOUR = null;
  removeEventListener('keydown', tourKey, true); removeEventListener('resize', placeTour); removeEventListener('scroll', placeTour, true);
  t.el.classList.remove('on'); setTimeout(function () { t.el.remove(); }, 220);
}

/* ================= 投影今天的進度（聚會時放大給大家看） ================= */
function projectBoard() {
  var p = S.plan, b = todayBoard(p, S.sched, S.checks, S.members, S.today), day = cardDay();
  var el = document.createElement('div'); el.className = 'project';
  el.innerHTML = '<button class="nx" aria-label="' + T('關閉') + '">✕</button><div class="pj-tag">' + esc([p.tag, wdLabel(S.today)].filter(Boolean).join(' · ')) + '</div>' +
    '<h1>' + esc(p.title) + '</h1><div class="pj-today">' + T('今天讀 {x}', { x: esc(day.label) }) + ' <span>' + esc(passLabel(day, p)) + '</span></div>' +
    '<div class="pj-count">' + T('今天 {d} / {n} 人讀完', { d: b.done.length, n: b.total }) + '</div><div class="bar"><i style="width:' + (b.total ? Math.round(b.done.length / b.total * 100) : 0) + '%"></i></div>' +
    '<div class="pj-names">' + b.done.map(function (m) { return '<span>✅ ' + esc(m.name) + '</span>'; }).join('') + b.left.map(function (m) { return '<span class="l">⏳ ' + esc(m.name) + '</span>'; }).join('') + '</div>';
  document.body.appendChild(el);
  var close = function () { try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { } el.remove(); };
  el.querySelector('.nx').onclick = close;
  try { if (el.requestFullscreen) el.requestFullscreen().catch(function () { }); } catch (e) { }
}

/* ================= 書報：依名稱自動找連結 ================= */
var SUG = { key: '', list: null, ls: null, busy: false };
function suggestHtml() {
  if (SUG.busy) return '<div class="sug muted small">' + T('🔎 搜尋網上連結中…') + '</div>';
  if (!SUG.list) return '';
  if (!SUG.list.length) return '<div class="sug muted small">' + T('沒有找到符合的網上書報，可以自己貼網址') + '</div>';
  return '<div class="sug"><div class="muted small" style="font-weight:700">' + T('🔎 推薦連結') + '</div>' + SUG.list.map(function (s, i) {
    return '<div class="sug-row"><div><b>' + esc(s.title) + '</b><div class="muted small">' + esc(s.site) + '</div></div><div class="sug-acts">' +
      (s.perMessage ? '<button type="button" class="mini" data-sug-ls="' + i + '">' + T('每一篇自動連結') + '</button>' : '') +
      '<button type="button" class="mini" data-sug="' + i + '">' + T('設為讀的內容') + '</button><a class="mini" href="' + esc(s.url) + '" target="_blank" rel="noopener">' + T('看看') + '</a></div></div>';
  }).join('') + '</div>';
}
var sugTimer = null;
function suggestFor(title, rerender) {
  var key = String(title || '').trim();
  if (key.length < 2 || key === SUG.key) return;
  clearTimeout(sugTimer);
  sugTimer = setTimeout(function () {
    SUG = { key: key, list: null, ls: null, busy: true }; rerender();
    var p = DEMO ? Promise.resolve(demoSuggest(key)) : api('suggestLinks', { title: key });
    p.then(function (j) { if (SUG.key !== key) return; SUG.busy = false; SUG.list = j.suggestions || []; SUG.ls = j.lifeStudy; rerender(); })
      .catch(function () { SUG.busy = false; SUG.list = []; rerender(); });
  }, 700);
}
function demoSuggest(key) {
  var b = lifeStudyBook({ cfg: { book: key } });
  return b >= 0 ? { suggestions: [{ title: BOOKS[b][0] + '生命讀經', url: 'https://line.twgbr.org/life-study/' + (b + 1) + '.html', site: 'line.twgbr.org', perMessage: true }], lifeStudy: { book: b, count: 34 } } : { suggestions: [], lifeStudy: null };
}
/** 生命讀經：沒有篇目就照網站的篇數產生，每一篇都連到網上生命讀經 */
function applyLifeStudy(c) {
  var ls = SUG.ls; if (!ls) return;
  if (!c.items || !c.items.length) { c.items = []; for (var n = 1; n <= (ls.count || 1); n++) c.items.push({ t: T('第 {n} 篇', { n: n }), u: '' }); }
  c.items = c.items.map(function (it, i) { return { t: it.t, u: it.u || lifeStudyMsgUrl(ls.book, messageNo(it.t, i)) }; });
}
