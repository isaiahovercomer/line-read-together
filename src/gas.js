/**
 * 聖經書報共同追求打卡平台 — Google Apps Script 後端（由 build.sh 產生 Code.gs，請改 src/gas.js、src/shared.js）
 * 貼到 Google 試算表的「擴充功能 → Apps Script」。第一次和每次更新程式後執行一次 setup()，再「部署 → 管理部署作業 → 建立新版本」。
 */

const CONFIG = {
  CHANNEL_ID: '2012412693',   // LINE Login channel「活動報名」（和 full-time-growing、其他 LINE 平台同一個，LINE userId 才會一樣）
  TZ: 'Asia/Taipei',
  LIFF_URL: 'https://liff.line.me/請填LIFF_ID',
};

const SH = { PEOPLE: '使用者', PLANS: '計畫', MEMBERS: '成員', CHECKS: '打卡', ADMINS: '管理員' };
const HEADERS = {
  '使用者': ['LINE userId', '姓名', 'LINE名稱', '更新時間'],
  '計畫': ['計畫代碼', '名稱', '群組名稱', '種類', '設定', '開始日', '結束日', '每天約', '說明', '色調', '開放加入', '建立者', '建立者 userId', '建立時間', '更新時間'],
  '成員': ['計畫代碼', 'LINE userId', '顯示名稱', '加入日', '名單位置'],
  '打卡': ['計畫代碼', 'LINE userId', '日期', '打卡時間', '補讀'],
  '管理員': ['LINE userId', '名稱'],
};
const PL = { ID: 0, TITLE: 1, TAG: 2, KIND: 3, CFG: 4, START: 5, END: 6, MIN: 7, DESC: 8, THEME: 9, OPEN: 10, CREATOR: 11, CUID: 12, CREATED: 13, UPDATED: 14 };
const MB = { PID: 0, UID: 1, NAME: 2, JOINED: 3, SLOT: 4 };
const CK_ = { PID: 0, UID: 1, DATE: 2, AT: 3, LATE: 4 };
const KINDS = ['bible', 'book', 'custom'];
const THEMES = ['brick', 'navy', 'green', 'gold', 'purple', 'sky'];

function setup() {
  const ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone(CONFIG.TZ);
  Object.keys(HEADERS).forEach(name => {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    const h = HEADERS[name];
    sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
  ['F:F', 'G:G'].forEach(c => ss.getSheetByName(SH.PLANS).getRange(c).setNumberFormat('@'));
  ss.getSheetByName(SH.MEMBERS).getRange('D:D').setNumberFormat('@');
  ['C:C', 'D:D'].forEach(c => ss.getSheetByName(SH.CHECKS).getRange(c).setNumberFormat('@'));
  const def = ss.getSheetByName('工作表1') || ss.getSheetByName('Sheet1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
  sessionSheet();
  bumpVersions(CACHED_TABLES);
  try { addFirstAdmin(); } catch (e) { Logger.log(e.message); }
}

function doGet() { return json({ ok: true, msg: '聖經書報共同追求打卡平台運作中' }); }

function doPost(e) {
  let out;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (req.action === 'handoff') return json(Object.assign({ ok: true }, takeHandoff(req.id)));
    const user = req.session && req.action !== 'session' ? userFromSession(req.session) : verifyIdToken(req.idToken);
    const P = () => findPlan(req.planId);
    switch (req.action) {
      case 'session':      out = Object.assign({ ok: true }, createSession(user, req.ho), { me: meOf(user) }); break;
      case 'home':         out = { ok: true, me: meOf(user), plans: myPlans(user), all: isAdmin(user.userId) ? allPlans() : null }; break;
      case 'myPlans':      out = { ok: true, me: meOf(user), plans: myPlans(user), liff: CONFIG.LIFF_URL }; break;
      case 'plan':         out = Object.assign({ ok: true }, planState(user, P())); break;
      case 'createPlan':   out = { ok: true, planId: createPlan(user, req.plan || {}, req.name) }; break;
      case 'updatePlan':   needManage(user, P()); updatePlan(req.planId, req.plan || {}); out = Object.assign({ ok: true }, planState(user, findPlan(req.planId))); break;
      case 'setOpen':      needManage(user, P()); setOpen(req.planId, !!req.open); out = Object.assign({ ok: true }, planState(user, findPlan(req.planId))); break;
      case 'deletePlan':   needManage(user, P()); deletePlan(req.planId); out = { ok: true }; break;
      case 'join':         joinPlan(user, P(), req.name, req.slot); out = Object.assign({ ok: true }, planState(user, findPlan(req.planId))); break;
      case 'rename':       renameMember(user, P(), req.name); out = Object.assign({ ok: true }, planState(user, findPlan(req.planId))); break;
      case 'leave':        removeMember(req.planId, user.userId); out = { ok: true }; break;
      case 'removeMember': needManage(user, P()); removeMember(req.planId, req.userId); out = Object.assign({ ok: true }, planState(user, findPlan(req.planId))); break;
      case 'report':       report(user, P(), req.date); out = Object.assign({ ok: true }, planState(user, findPlan(req.planId))); break;
      case 'unreport':     unreport(user, P(), req.date); out = Object.assign({ ok: true }, planState(user, findPlan(req.planId))); break;
      case 'myData':       out = Object.assign({ ok: true }, myData(user)); break;
      case 'deleteMyData': deleteMyData(user); out = { ok: true }; break;
      default: throw new Error('未知的動作');
    }
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return json(out);
}
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- 平台通行證：登入一次 60 天；full-time-growing 用 ho（一次性交接碼）取得同一張通行證 ---------- */
const SESSION_SHEET = '登入';
const SESSION_DAYS = 60;
function sessionSheet() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SESSION_SHEET);
  if (!sh) { sh = ss.insertSheet(SESSION_SHEET); sh.appendRow(['通行證', 'LINE userId', 'LINE名稱', '到期', '建立', '交接碼']); sh.setFrozenRows(1); sh.hideSheet(); }
  return sh;
}
function createSession(user, ho) {
  const token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  const now = new Date(), exp = new Date(now.getTime() + SESSION_DAYS * 864e5);
  const cleanHo = /^[A-Za-z0-9]{16,40}$/.test(String(ho || '')) ? String(ho) : '';
  withLock(() => {
    const sh = sessionSheet(), data = sh.getDataRange().getValues();
    for (let i = data.length - 1; i >= 1; i--) if (data[i][3] instanceof Date && data[i][3] < now) sh.deleteRow(i + 1);
    sh.appendRow([token, user.userId, user.displayName, exp, now, cleanHo]);
    savePerson(user);
  });
  if (cleanHo) CacheService.getScriptCache().put('ho:' + cleanHo, JSON.stringify({ token: token, expires: exp.getTime(), userId: user.userId, displayName: user.displayName }), 900);
  return { session: token, expires: exp.getTime() };
}
/** full-time-growing 輪詢：拿到一次就作廢 */
function takeHandoff(id) {
  if (!/^[A-Za-z0-9]{16,40}$/.test(String(id || ''))) return { session: null };
  const cache = CacheService.getScriptCache(), hit = cache.get('ho:' + id);
  if (!hit) return { session: null };
  cache.remove('ho:' + id);
  const s = JSON.parse(hit);
  return { session: { token: s.token, expires: s.expires, userId: s.userId, displayName: s.displayName } };
}
function userFromSession(token) {
  const cache = CacheService.getScriptCache(), key = 'ss:' + String(token).slice(0, 64);
  const hit = cache.get(key);
  if (hit) { const u = JSON.parse(hit); if (u.exp > Date.now()) return { userId: u.userId, displayName: u.displayName }; }
  const data = sessionSheet().getDataRange().getValues(), now = new Date();
  for (let i = 1; i < data.length; i++) if (data[i][0] === token && data[i][3] instanceof Date && data[i][3] > now) {
    const u = { userId: String(data[i][1]), displayName: String(data[i][2]) };
    cache.put(key, JSON.stringify(Object.assign({ exp: data[i][3].getTime() }, u)), 21600);
    return u;
  }
  throw new Error('SESSION_EXPIRED');
}
function deleteSessionsOf(uid) {
  const sh = sessionSheet(), data = sh.getDataRange().getValues(), cache = CacheService.getScriptCache();
  for (let i = data.length - 1; i >= 1; i--) if (String(data[i][1]) === uid) { cache.remove('ss:' + String(data[i][0]).slice(0, 64)); sh.deleteRow(i + 1); }
}
function verifyIdToken(idToken) {
  if (!idToken) throw new Error('缺少登入資訊，請在 LINE 中重新開啟');
  const res = UrlFetchApp.fetch('https://api.line.me/oauth2/v2.1/verify', { method: 'post', payload: { id_token: idToken, client_id: CONFIG.CHANNEL_ID }, muteHttpExceptions: true });
  const d = JSON.parse(res.getContentText());
  if (res.getResponseCode() !== 200) {
    const m = d.error_description || '驗證失敗';
    throw new Error(/expired/i.test(m) ? 'TOKEN_EXPIRED' : 'LINE 身分驗證失敗：' + m);
  }
  return { userId: d.sub, displayName: d.name || '' };
}

/* ---------- 資料表快取（讀試算表每張約 0.5 秒，快取約 0.05 秒；寫過就換版本號讓快取作廢） ---------- */
let MEMO = {}, IN_LOCK = false, DIRTY = {}, VERS = null, SS_ = null;
const CACHED_TABLES = ['使用者', '計畫', '成員', '打卡', '管理員'];
const CK = 'rt:t:', CHUNK = 90000, CACHE_TTL = 21600;
function ssObj() { return SS_ || (SS_ = SpreadsheetApp.getActive()); }
function sheet(name) { if (IN_LOCK) DIRTY[name] = 1; return ssObj().getSheetByName(name); }
function vers() {
  if (VERS) return VERS;
  try { VERS = JSON.parse(PropertiesService.getScriptProperties().getProperty('tableVers') || '{}'); } catch (e) { VERS = {}; }
  return VERS;
}
function packCells(v) { return v.map(r => r.map(c => c instanceof Date ? { $d: c.getTime() } : c)); }
function unpackCells(v) { return v.map(r => r.map(c => c && typeof c === 'object' && '$d' in c ? new Date(c.$d) : c)); }
function cacheGet(name) {
  const ver = vers()[name]; if (!ver) return null;
  const cache = CacheService.getScriptCache(), meta = cache.get(CK + name);
  if (!meta) return null;
  try {
    const m = JSON.parse(meta); if (m.v !== ver) return null;
    let text = m.d;
    if (m.n) { const keys = []; for (let i = 0; i < m.n; i++) keys.push(CK + name + ':' + ver + ':' + i); const got = cache.getAll(keys); if (keys.some(k => got[k] == null)) return null; text = keys.map(k => got[k]).join(''); }
    return unpackCells(JSON.parse(text));
  } catch (e) { return null; }
}
function cachePut(name, values) {
  const ver = vers()[name]; if (!ver) return;
  try {
    const text = JSON.stringify(packCells(values)), cache = CacheService.getScriptCache();
    if (text.length <= CHUNK) { cache.put(CK + name, JSON.stringify({ v: ver, n: 0, d: text }), CACHE_TTL); return; }
    const parts = {}; let n = 0;
    for (let i = 0; i < text.length; i += CHUNK) parts[CK + name + ':' + ver + ':' + (n++)] = text.slice(i, i + CHUNK);
    if (n > 40) return;
    cache.putAll(parts, CACHE_TTL);
    cache.put(CK + name, JSON.stringify({ v: ver, n: n }), CACHE_TTL);
  } catch (e) { }
}
function onEdit(e) { try { bumpVersions([e.range.getSheet().getName()]); } catch (err) { } }
function bumpVersions(names) {
  if (!names.length) return;
  const p = PropertiesService.getScriptProperties();
  let v; try { v = JSON.parse(p.getProperty('tableVers') || '{}'); } catch (e) { v = {}; }
  names.forEach(n => { v[n] = Utilities.getUuid().slice(0, 8); });
  p.setProperty('tableVers', JSON.stringify(v));
  VERS = v;
}
function data(name) {
  if (MEMO[name]) return MEMO[name];
  const useCache = !IN_LOCK && CACHED_TABLES.indexOf(name) >= 0;
  if (useCache) { const c = cacheGet(name); if (c) return (MEMO[name] = c); }
  const v = ssObj().getSheetByName(name).getDataRange().getValues();
  if (useCache) cachePut(name, v);
  return (MEMO[name] = v);
}
function rows(name) { return data(name).slice(1); }
function withLock(fn) {
  if (IN_LOCK) return fn();
  const l = LockService.getScriptLock(); l.waitLock(15000);
  IN_LOCK = true; DIRTY = {}; MEMO = {};
  try { return fn(); }
  finally {
    try { bumpVersions(Object.keys(DIRTY).filter(n => CACHED_TABLES.indexOf(n) >= 0)); } catch (e) { }
    IN_LOCK = false; DIRTY = {}; MEMO = {}; ADMIN_IDS = null; l.releaseLock();
  }
}

/* ---------- 工具 ---------- */
function fmt(d, p) { return Utilities.formatDate(d, CONFIG.TZ, p || 'yyyy/MM/dd HH:mm'); }
function todayStr() { return fmt(new Date(), 'yyyy-MM-dd'); }
function parseJson(s, fb) { try { return JSON.parse(s); } catch (e) { return fb; } }
function isTrue(v) { return v === true || String(v).toUpperCase() === 'TRUE'; }
function str(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n || 200); }
function ymdOf(v) { if (v instanceof Date) return fmt(v, 'yyyy-MM-dd'); const s = str(v, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; }
function atOf(v) { return v instanceof Date ? fmt(v, 'yyyy/MM/dd HH:mm:ss') : String(v || ''); }
function newId() { const c = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; for (let i = 0; i < 8; i++) s += c.charAt(Math.floor(Math.random() * c.length)); return 'r' + s; }
function deleteRowsWhere(name, test) {
  const sh = sheet(name), v = sh.getDataRange().getValues();
  let n = 0;
  for (let i = v.length - 1; i >= 1; i--) if (test(v[i])) { sh.deleteRow(i + 1); n++; }
  return n;
}
function cleanUrl(v) { const u = str(v, 600); return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : ''; }

let ADMIN_IDS = null;
function isAdmin(uid) { if (!ADMIN_IDS) ADMIN_IDS = rows(SH.ADMINS).map(r => String(r[0]).trim()); return ADMIN_IDS.indexOf(uid) >= 0; }

/* ---------- 使用者 ---------- */
function savePerson(user, name) {
  const sh = sheet(SH.PEOPLE), v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === user.userId) {
    sh.getRange(i + 1, 3, 1, 2).setValues([[user.displayName, new Date()]]);
    if (name) sh.getRange(i + 1, 2).setValue(name);
    return;
  }
  sh.appendRow([user.userId, name || '', user.displayName, new Date()]);
}
function nameOf(uid) { const r = rows(SH.PEOPLE).filter(x => String(x[0]) === uid)[0]; return r ? String(r[1] || '') : ''; }
function meOf(user) { return { userId: user.userId, displayName: user.displayName, name: nameOf(user.userId), isAdmin: isAdmin(user.userId) }; }

/* ---------- 計畫 ---------- */
function cleanCfg(kind, c) {
  c = c || {};
  const out = { passes: Math.max(1, Math.min(100, parseInt(c.passes, 10) || 1)), pace: c.pace === 'perDay' ? 'perDay' : 'period', perDay: Math.max(1, Math.min(200, parseInt(c.perDay, 10) || 1)) };
  out.rest = (Array.isArray(c.rest) ? c.rest : []).map(Number).filter((x, i, a) => x >= 0 && x <= 6 && a.indexOf(x) === i);
  if (out.rest.length >= 7) out.rest = [];
  if (kind === 'bible') {
    out.ranges = (Array.isArray(c.ranges) ? c.ranges : []).slice(0, 20).map(r => ({
      from: [Math.max(0, Math.min(65, parseInt(r && r.from && r.from[0], 10) || 0)), Math.max(1, parseInt(r && r.from && r.from[1], 10) || 1)],
      to: [Math.max(0, Math.min(65, parseInt(r && r.to && r.to[0], 10) || 0)), Math.max(1, parseInt(r && r.to && r.to[1], 10) || 1)],
    }));
    if (!bibleUnits(out.ranges).length) throw new Error('請選擇要讀的聖經範圍');
  } else if (kind === 'book') {
    out.book = str(c.book, 80);
    out.items = (Array.isArray(c.items) ? c.items : []).slice(0, 500).map(it => ({ t: str(it && it.t, 120), u: cleanUrl(it && it.u) })).filter(it => it.t || it.u);
    out.items.forEach((it, i) => { if (!it.t) it.t = '第 ' + (i + 1) + ' 篇'; });
    if (!out.items.length) throw new Error('請輸入書報的篇目（一行一篇）');
  } else {
    out.days = (Array.isArray(c.days) ? c.days : []).slice(0, 400).map(x => str(x, 200)).filter(Boolean);
    if (!out.days.length) throw new Error('請輸入每天的內容（一行一天）');
  }
  out.link = cleanUrl(c.link);
  out.roster = (Array.isArray(c.roster) ? c.roster : []).map(x => str(x, 20)).filter(Boolean).slice(0, 200);
  out.autoPost = ['smart', 'always', 'off'].indexOf(c.autoPost) >= 0 ? c.autoPost : 'smart';
  out.src = str(c.src, 40); // 從哪裡建立（例如 ftg）
  return out;
}
function planValues(input) {
  const kind = KINDS.indexOf(input.kind) >= 0 ? input.kind : 'bible';
  const cfg = cleanCfg(kind, input.cfg);
  const start = ymdOf(input.start) || todayStr();
  let end = ymdOf(input.end);
  if (cfg.pace === 'perDay' || kind === 'custom') end = '';
  if (end && end < start) throw new Error('結束日不能早於開始日');
  const plan = { kind: kind, cfg: cfg, start: start, end: end };
  const sched = buildSchedule(plan);
  if (!sched.length) throw new Error('排不出日程，請檢查範圍和日期');
  if (sched.length > 1100) throw new Error('日程太長（超過 3 年），請縮短');
  const title = str(input.title, 40) || planScope(plan) || '共同追求';
  return { title: title, tag: str(input.tag, 30), kind: kind, cfg: cfg, start: start, end: end || scheduleEnd(sched, plan), minutes: str(input.minutes, 20), desc: str(input.desc, 300), theme: THEMES.indexOf(input.theme) >= 0 ? input.theme : 'brick' };
}
function rowToPlan(r) {
  const kind = KINDS.indexOf(String(r[PL.KIND])) >= 0 ? String(r[PL.KIND]) : 'bible';
  return {
    id: String(r[PL.ID]), title: String(r[PL.TITLE]), tag: String(r[PL.TAG] || ''), kind: kind, cfg: parseJson(r[PL.CFG], {}),
    start: ymdOf(r[PL.START]), end: ymdOf(r[PL.END]), minutes: String(r[PL.MIN] || ''), desc: String(r[PL.DESC] || ''),
    theme: String(r[PL.THEME] || 'brick'), open: isTrue(r[PL.OPEN]), creator: String(r[PL.CREATOR] || '').replace(/\s*\(U[0-9a-f]+\)\s*$/, ''),
    creatorId: String(r[PL.CUID] || ''), created: atOf(r[PL.CREATED]),
  };
}
function findPlan(id) {
  if (!id) throw new Error('缺少計畫代碼');
  const r = rows(SH.PLANS).filter(x => String(x[PL.ID]) === String(id))[0];
  if (!r) throw new Error('找不到這個讀經計畫，可能已經被刪除');
  return rowToPlan(r);
}
function canManage(user, plan) { return plan.creatorId === user.userId || isAdmin(user.userId); }
function needManage(user, plan) { if (!canManage(user, plan)) throw new Error('只有建立這個計畫的人可以修改'); }

function createPlan(user, input, myName) {
  const v = planValues(input), id = newId(), now = new Date();
  const name = str(myName, 20) || nameOf(user.userId) || user.displayName || '我';
  withLock(() => {
    sheet(SH.PLANS).appendRow([id, v.title, v.tag, v.kind, JSON.stringify(v.cfg), v.start, v.end, v.minutes, v.desc, v.theme, true, name + ' (' + user.userId + ')', user.userId, now, now]);
    if (input.join !== false) sheet(SH.MEMBERS).appendRow([id, user.userId, name, todayStr(), '']);
    if (!nameOf(user.userId)) savePerson(user, name);
  });
  return id;
}
function planRowIndex(id) {
  const sh = sheet(SH.PLANS), v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][PL.ID]) === String(id)) return { sh: sh, row: i + 1, r: v[i] };
  throw new Error('找不到這個讀經計畫');
}
function updatePlan(id, input) {
  const v = planValues(input);
  withLock(() => {
    const f = planRowIndex(id);
    f.sh.getRange(f.row, PL.TITLE + 1, 1, PL.THEME - PL.TITLE + 1).setValues([[v.title, v.tag, v.kind, JSON.stringify(v.cfg), v.start, v.end, v.minutes, v.desc, v.theme]]);
    f.sh.getRange(f.row, PL.UPDATED + 1).setValue(new Date());
  });
}
function setOpen(id, open) { withLock(() => { const f = planRowIndex(id); f.sh.getRange(f.row, PL.OPEN + 1).setValue(open); }); }
function deletePlan(id) {
  withLock(() => {
    deleteRowsWhere(SH.CHECKS, r => String(r[CK_.PID]) === id);
    deleteRowsWhere(SH.MEMBERS, r => String(r[MB.PID]) === id);
    deleteRowsWhere(SH.PLANS, r => String(r[PL.ID]) === id);
  });
}

/* ---------- 成員 ---------- */
function membersOf(pid) {
  return rows(SH.MEMBERS).filter(r => String(r[MB.PID]) === pid).map(r => ({ userId: String(r[MB.UID]), name: String(r[MB.NAME]), joined: ymdOf(r[MB.JOINED]), slot: r[MB.SLOT] === '' ? '' : String(r[MB.SLOT]) }));
}
function joinPlan(user, plan, name, slot) {
  if (!plan.open && !canManage(user, plan)) throw new Error('這個計畫已經關閉加入');
  const roster = (plan.cfg && plan.cfg.roster) || [];
  let nm = str(name, 20);
  let sl = '';
  if (slot !== undefined && slot !== null && slot !== '') {
    const k = parseInt(slot, 10);
    if (!(k >= 0 && k < roster.length)) throw new Error('名單上沒有這個名字');
    if (membersOf(plan.id).some(m => m.slot === String(k) && m.userId !== user.userId)) throw new Error('這個名字已經有人選了');
    sl = String(k); nm = roster[k];
  }
  if (!nm) throw new Error('請輸入名字');
  withLock(() => {
    const sh = sheet(SH.MEMBERS), v = sh.getDataRange().getValues();
    for (let i = 1; i < v.length; i++) if (String(v[i][MB.PID]) === plan.id && String(v[i][MB.UID]) === user.userId) {
      sh.getRange(i + 1, MB.NAME + 1).setValue(nm); sh.getRange(i + 1, MB.SLOT + 1).setValue(sl); return;
    }
    sh.appendRow([plan.id, user.userId, nm, todayStr(), sl]);
    if (!nameOf(user.userId)) savePerson(user, nm);
  });
}
function renameMember(user, plan, name) {
  const nm = str(name, 20); if (!nm) throw new Error('請輸入名字');
  withLock(() => {
    const sh = sheet(SH.MEMBERS), v = sh.getDataRange().getValues();
    for (let i = 1; i < v.length; i++) if (String(v[i][MB.PID]) === plan.id && String(v[i][MB.UID]) === user.userId) { sh.getRange(i + 1, MB.NAME + 1).setValue(nm); return; }
    throw new Error('你還沒有加入這個計畫');
  });
}
function removeMember(pid, uid) {
  withLock(() => {
    deleteRowsWhere(SH.MEMBERS, r => String(r[MB.PID]) === pid && String(r[MB.UID]) === uid);
    deleteRowsWhere(SH.CHECKS, r => String(r[CK_.PID]) === pid && String(r[CK_.UID]) === uid);
  });
}

/* ---------- 打卡 ---------- */
function checksOf(pid) {
  const out = {};
  rows(SH.CHECKS).forEach(r => {
    if (String(r[CK_.PID]) !== pid) return;
    const u = String(r[CK_.UID]), d = ymdOf(r[CK_.DATE]);
    if (!d) return;
    (out[u] = out[u] || {})[d] = { at: atOf(r[CK_.AT]), late: isTrue(r[CK_.LATE]) };
  });
  return out;
}
function report(user, plan, date) {
  const today = todayStr(), d = ymdOf(date) || today;
  if (d > today) throw new Error('還沒到這一天');
  if (!buildSchedule(plan).some(x => x.date === d)) throw new Error('這一天沒有安排讀經');
  if (!membersOf(plan.id).some(m => m.userId === user.userId)) throw new Error('請先加入這個計畫');
  withLock(() => {
    const sh = sheet(SH.CHECKS), v = sh.getDataRange().getValues();
    for (let i = 1; i < v.length; i++) if (String(v[i][CK_.PID]) === plan.id && String(v[i][CK_.UID]) === user.userId && ymdOf(v[i][CK_.DATE]) === d) return;
    sh.appendRow([plan.id, user.userId, d, fmt(new Date(), 'yyyy/MM/dd HH:mm:ss'), d < today]);
  });
}
function unreport(user, plan, date) {
  const d = ymdOf(date); if (!d) throw new Error('日期不對');
  withLock(() => deleteRowsWhere(SH.CHECKS, r => String(r[CK_.PID]) === plan.id && String(r[CK_.UID]) === user.userId && ymdOf(r[CK_.DATE]) === d));
}

/* ---------- 回傳給前端 ---------- */
function planState(user, plan) {
  const members = membersOf(plan.id), me = members.filter(m => m.userId === user.userId)[0];
  const taken = members.map(m => m.slot).filter(s => s !== '');
  const roster = (plan.cfg.roster || []).map((n, i) => ({ slot: String(i), name: n })).filter(x => taken.indexOf(x.slot) < 0);
  return {
    today: todayStr(), plan: plan, members: members.map(m => ({ userId: m.userId, name: m.name, joined: m.joined })), checks: checksOf(plan.id),
    me: { userId: user.userId, lineName: user.displayName, name: me ? me.name : (nameOf(user.userId) || user.displayName), joined: !!me, canManage: canManage(user, plan), isAdmin: isAdmin(user.userId) },
    unclaimed: roster,
  };
}
function summary(user, plan, today) {
  const sched = buildSchedule(plan), members = membersOf(plan.id), checks = checksOf(plan.id);
  const st = personalStats(plan, sched, checks, user.userId, today), b = todayBoard(plan, sched, checks, members, today);
  const next = sched.filter(d => d.date >= today)[0] || null;
  return {
    id: plan.id, title: plan.title, tag: plan.tag, kind: plan.kind, scope: planScope(plan), start: plan.start, end: scheduleEnd(sched, plan), theme: plan.theme,
    minutes: plan.minutes, members: members.length, joined: members.some(m => m.userId === user.userId), mine: plan.creatorId === user.userId,
    today: st.todayDay ? { date: st.todayDay.date, label: st.todayDay.label, pass: passLabel(st.todayDay, plan), done: st.todayDone } : null,
    next: next ? { date: next.date, label: next.label } : null,
    doneToday: b.done.length, groupStreak: b.groupStreak, streak: st.streak, pct: st.pct, passes: st.passes, passTotal: st.passTotal, missed: st.missed.length,
    ended: today > scheduleEnd(sched, plan),
  };
}
function myPlans(user) {
  const today = todayStr(), mine = {};
  rows(SH.MEMBERS).forEach(r => { if (String(r[MB.UID]) === user.userId) mine[String(r[MB.PID])] = 1; });
  return rows(SH.PLANS).map(rowToPlan).filter(p => mine[p.id] || p.creatorId === user.userId)
    .map(p => summary(user, p, today))
    .sort((a, b) => (a.ended - b.ended) || String(b.start).localeCompare(String(a.start)));
}
function allPlans() {
  const cnt = {};
  rows(SH.MEMBERS).forEach(r => { const k = String(r[MB.PID]); cnt[k] = (cnt[k] || 0) + 1; });
  return rows(SH.PLANS).map(rowToPlan).map(p => ({ id: p.id, title: p.title, tag: p.tag, creator: p.creator, start: p.start, end: p.end, members: cnt[p.id] || 0, open: p.open }));
}

/* ---------- 我的個人資料 ---------- */
function myData(user) {
  const uid = user.userId, plans = {};
  rows(SH.PLANS).forEach(r => { plans[String(r[PL.ID])] = String(r[PL.TITLE]); });
  const joined = rows(SH.MEMBERS).filter(r => String(r[MB.UID]) === uid).map(r => ({ plan: plans[String(r[MB.PID])] || '', name: String(r[MB.NAME]) }));
  const checks = rows(SH.CHECKS).filter(r => String(r[CK_.UID]) === uid).length;
  const created = rows(SH.PLANS).filter(r => String(r[PL.CUID]) === uid).map(r => String(r[PL.TITLE]));
  return { userId: uid, lineName: user.displayName, name: nameOf(uid), joined: joined, checks: checks, created: created };
}
function deleteMyData(user) {
  const uid = user.userId;
  withLock(() => {
    deleteRowsWhere(SH.CHECKS, r => String(r[CK_.UID]) === uid);
    deleteRowsWhere(SH.MEMBERS, r => String(r[MB.UID]) === uid);
    deleteRowsWhere(SH.PEOPLE, r => String(r[0]) === uid);
    deleteSessionsOf(uid);
  });
}

/** 第一次：從 LINE 打開平台登入一次後，在編輯器執行這個，把自己設為平台管理員 */
function addFirstAdmin() {
  const adm = ssObj().getSheetByName(SH.ADMINS);
  if (adm.getLastRow() > 1) { Logger.log('已經有管理員了'); return; }
  const s = sessionSheet().getDataRange().getValues()[1];
  if (!s) throw new Error('還沒有人登入過平台，請先從 LINE 打開平台一次');
  adm.appendRow([String(s[1]), String(s[2])]);
  bumpVersions([SH.ADMINS]);
  Logger.log('已把 ' + s[2] + ' 設為平台管理員');
}
