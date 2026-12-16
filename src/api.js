/* ============================================================
   聖經書報共同追求打卡平台 — Cloudflare Pages Function 後端（/api）
   build.sh 把 src/shared.js＋這個檔案組成 functions/api.js；資料存在 D1（綁定名稱 DB，結構見 migrations/）
   AI 綁定：AI（Workers AI，快速建立用；沒有也能用，只是改用文字規則辨識）
   環境變數：LINE_CHANNEL_ID（預設 2012412693）、ADMIN_LINE_USER_IDS（逗號分隔，平台管理員）、ALLOWED_ORIGINS（額外允許跨站呼叫的網址）
   ============================================================ */
var KINDS = ['bible', 'book', 'custom'];
var THEME_KEYS = ['brick', 'navy', 'green', 'gold', 'purple', 'sky'];
var SESSION_DAYS = 60;
var BASE_ORIGINS = ['https://full-time-growing.pages.dev', 'https://line-read-together.pages.dev', 'https://isaiahovercomer.github.io', 'http://localhost:5173'];

function taipeiNow() { return new Date(Date.now() + 8 * 3600e3); }
function todayStr() { return taipeiNow().toISOString().slice(0, 10); }
function stamp() { return taipeiNow().toISOString().replace('T', ' ').slice(0, 19).replace(/-/g, '/'); }
function str(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n || 200); }
function ymdOf(v) { var s = str(v, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; }
function cleanUrl(v) { var u = str(v, 600); return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : ''; }
function parseJson(s, fb) { try { return JSON.parse(s); } catch (e) { return fb; } }
function randId(n, chars) { var a = new Uint8Array(n); crypto.getRandomValues(a); chars = chars || 'abcdefghjkmnpqrstuvwxyz23456789'; var s = ''; for (var i = 0; i < n; i++) s += chars[a[i] % chars.length]; return s; }
function bad(msg) { var e = new Error(msg); e.expose = true; return e; }

/* ---------- 身分 ---------- */
async function verifyIdToken(env, idToken) {
  if (!idToken) throw bad('缺少登入資訊，請在 LINE 中重新開啟');
  var res = await fetch('https://api.line.me/oauth2/v2.1/verify', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ id_token: idToken, client_id: env.LINE_CHANNEL_ID || '2012412693' }) });
  var d = await res.json().catch(function () { return {}; });
  if (!res.ok) { var m = d.error_description || '驗證失敗'; throw bad(/expired/i.test(m) ? 'TOKEN_EXPIRED' : 'LINE 身分驗證失敗：' + m); }
  return { userId: d.sub, displayName: d.name || '' };
}
async function createSession(env, user, ho) {
  var token = randId(48, 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'), now = Date.now(), exp = now + SESSION_DAYS * 864e5;
  var stmts = [
    env.DB.prepare('DELETE FROM sessions WHERE expires < ?').bind(now),
    env.DB.prepare('INSERT INTO sessions (token, uid, line_name, expires, created) VALUES (?,?,?,?,?)').bind(token, user.userId, user.displayName, exp, now),
    env.DB.prepare('INSERT INTO people (uid, name, line_name, updated) VALUES (?, \'\', ?, ?) ON CONFLICT(uid) DO UPDATE SET line_name = excluded.line_name, updated = excluded.updated').bind(user.userId, user.displayName, stamp()),
  ];
  if (/^[A-Za-z0-9]{16,40}$/.test(String(ho || ''))) {
    stmts.push(env.DB.prepare('DELETE FROM handoffs WHERE created < ?').bind(now - 15 * 60e3));
    stmts.push(env.DB.prepare('INSERT OR REPLACE INTO handoffs (ho, token, expires, uid, line_name, created) VALUES (?,?,?,?,?,?)').bind(String(ho), token, exp, user.userId, user.displayName, now));
  }
  await env.DB.batch(stmts);
  return { session: token, expires: exp };
}
/** full-time-growing 輪詢：拿到一次就作廢 */
async function takeHandoff(env, id) {
  if (!/^[A-Za-z0-9]{16,40}$/.test(String(id || ''))) return { session: null };
  var r = await env.DB.prepare('SELECT * FROM handoffs WHERE ho = ? AND created > ?').bind(String(id), Date.now() - 15 * 60e3).first();
  if (!r) return { session: null };
  await env.DB.prepare('DELETE FROM handoffs WHERE ho = ?').bind(String(id)).run();
  return { session: { token: r.token, expires: r.expires, userId: r.uid, displayName: r.line_name } };
}
async function userFromSession(env, token) {
  var r = await env.DB.prepare('SELECT uid, line_name FROM sessions WHERE token = ? AND expires > ?').bind(String(token || ''), Date.now()).first();
  if (!r) throw bad('SESSION_EXPIRED');
  return { userId: r.uid, displayName: r.line_name || '' };
}
var ADMIN_CACHE = {};
async function isAdmin(env, uid) {
  var hit = ADMIN_CACHE[uid];
  if (hit && hit.t > Date.now() - 60e3) return hit.v;
  var v = await isAdminRaw(env, uid);
  ADMIN_CACHE[uid] = { v: v, t: Date.now() };
  return v;
}
async function isAdminRaw(env, uid) {
  var list = String(env.ADMIN_LINE_USER_IDS || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
  if (list.indexOf(uid) >= 0) return true;
  return !!(await env.DB.prepare('SELECT 1 FROM admins WHERE uid = ?').bind(uid).first());
}
async function nameOf(env, uid) { var r = await env.DB.prepare('SELECT name FROM people WHERE uid = ?').bind(uid).first(); return r ? r.name || '' : ''; }
async function meOf(env, user) { return { userId: user.userId, displayName: user.displayName, name: await nameOf(env, user.userId), isAdmin: await isAdmin(env, user.userId) }; }

/* ---------- 計畫 ---------- */
function cleanCfg(kind, c) {
  c = c || {};
  var out = { passes: Math.max(1, Math.min(100, parseInt(c.passes, 10) || 1)), pace: c.pace === 'perDay' ? 'perDay' : 'period', perDay: Math.max(1, Math.min(200, parseInt(c.perDay, 10) || 1)) };
  out.rest = (Array.isArray(c.rest) ? c.rest : []).map(Number).filter(function (x, i, a) { return x >= 0 && x <= 6 && a.indexOf(x) === i; });
  if (out.rest.length >= 7) out.rest = [];
  if (kind === 'bible') {
    out.ranges = (Array.isArray(c.ranges) ? c.ranges : []).slice(0, 20).map(function (r) {
      return {
        from: [Math.max(0, Math.min(65, parseInt(r && r.from && r.from[0], 10) || 0)), Math.max(1, parseInt(r && r.from && r.from[1], 10) || 1)],
        to: [Math.max(0, Math.min(65, parseInt(r && r.to && r.to[0], 10) || 0)), Math.max(1, parseInt(r && r.to && r.to[1], 10) || 1)],
      };
    });
    if (!bibleUnits(out.ranges).length) throw bad('請選擇要讀的聖經範圍');
  } else if (kind === 'book') {
    out.book = str(c.book, 80);
    out.items = (Array.isArray(c.items) ? c.items : []).slice(0, 500).map(function (it) { return { t: str(it && it.t, 120), u: cleanUrl(it && it.u) }; }).filter(function (it) { return it.t || it.u; });
    out.items.forEach(function (it, i) { if (!it.t) it.t = '第 ' + (i + 1) + ' 篇'; });
    if (!out.items.length) throw bad('請輸入書報的篇目（一行一篇）');
  } else {
    out.days = (Array.isArray(c.days) ? c.days : []).slice(0, 400).map(function (x) { return str(x, 200); }).filter(Boolean);
    if (!out.days.length) throw bad('請輸入每天的內容（一行一天）');
  }
  out.link = cleanUrl(c.link);
  out.roster = (Array.isArray(c.roster) ? c.roster : []).map(function (x) { return str(x, 20); }).filter(Boolean).slice(0, 200);
  out.autoPost = ['firstLast', 'off'].indexOf(c.autoPost) >= 0 ? c.autoPost : 'always'; // 預設：每個人讀完都發最新進度卡
  out.src = str(c.src, 40);
  return out;
}
function planValues(input) {
  var kind = KINDS.indexOf(input.kind) >= 0 ? input.kind : 'bible';
  var cfg = cleanCfg(kind, input.cfg);
  var start = ymdOf(input.start) || todayStr(), end = ymdOf(input.end);
  if (cfg.pace === 'perDay' || kind === 'custom') end = '';
  if (end && end < start) throw bad('結束日不能早於開始日');
  var plan = { kind: kind, cfg: cfg, start: start, end: end }, sched = buildSchedule(plan);
  if (!sched.length) throw bad('排不出日程，請檢查範圍和日期');
  if (sched.length > 1100) throw bad('日程太長（超過 3 年），請縮短');
  return { title: str(input.title, 40) || planScope(plan) || '共同追求', tag: str(input.tag, 30), kind: kind, cfg: cfg, start: start, end: end || scheduleEnd(sched, plan), minutes: str(input.minutes, 20), desc: str(input.desc, 300), theme: THEME_KEYS.indexOf(input.theme) >= 0 ? input.theme : 'brick' };
}
function rowToPlan(r) {
  return { id: r.id, title: r.title, tag: r.tag || '', kind: KINDS.indexOf(r.kind) >= 0 ? r.kind : 'bible', cfg: parseJson(r.cfg, {}), start: r.start, end: r.end_date, minutes: r.minutes || '', desc: r.descr || '', theme: r.theme || 'brick', coverV: r.cover_v || 0, open: !!r.open, creator: r.creator || '', creatorId: r.creator_id || '', created: r.created || '' };
}
async function findPlan(env, id) {
  if (!id) throw bad('缺少計畫代碼');
  var r = await env.DB.prepare('SELECT * FROM plans WHERE id = ?').bind(String(id)).first();
  if (!r) throw bad('找不到這個計畫，可能已經被刪除');
  return rowToPlan(r);
}
async function canManage(env, user, plan) { return plan.creatorId === user.userId || await isAdmin(env, user.userId); }
async function needManage(env, user, plan) { if (!(await canManage(env, user, plan))) throw bad('只有建立這個計畫的人可以修改'); }
async function createPlan(env, user, input, myName) {
  var v = planValues(input), id = 'r' + randId(8), now = stamp();
  var name = str(myName, 20) || await nameOf(env, user.userId) || user.displayName || '我';
  var stmts = [env.DB.prepare('INSERT INTO plans (id, title, tag, kind, cfg, start, end_date, minutes, descr, theme, open, creator, creator_id, created, updated) VALUES (?,?,?,?,?,?,?,?,?,?,1,?,?,?,?)')
    .bind(id, v.title, v.tag, v.kind, JSON.stringify(v.cfg), v.start, v.end, v.minutes, v.desc, v.theme, name, user.userId, now, now)];
  if (input.join !== false) stmts.push(env.DB.prepare('INSERT OR IGNORE INTO members (plan_id, uid, name, joined, slot) VALUES (?,?,?,?,\'\')').bind(id, user.userId, name, todayStr()));
  stmts.push(env.DB.prepare('UPDATE people SET name = ? WHERE uid = ? AND (name IS NULL OR name = \'\')').bind(name, user.userId));
  await env.DB.batch(stmts);
  return id;
}
async function updatePlan(env, id, input) {
  var v = planValues(input);
  await env.DB.prepare('UPDATE plans SET title=?, tag=?, kind=?, cfg=?, start=?, end_date=?, minutes=?, descr=?, theme=?, updated=? WHERE id=?')
    .bind(v.title, v.tag, v.kind, JSON.stringify(v.cfg), v.start, v.end, v.minutes, v.desc, v.theme, stamp(), id).run();
}

/** 封面圖：存 D1（base64），/cover?p= 讀出；空字串＝改回預設圖 */
async function setCover(env, pid, image) {
  image = String(image || '');
  if (!image) { await env.DB.batch([env.DB.prepare('DELETE FROM covers WHERE plan_id = ?').bind(pid), env.DB.prepare('UPDATE plans SET cover_v = 0 WHERE id = ?').bind(pid)]); return; }
  var m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(image);
  if (!m) throw bad('圖片格式不對');
  if (m[2].length > 1400000) throw bad('圖片太大，請換小一點的圖');
  var v = Date.now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO covers (plan_id, mime, data, updated) VALUES (?,?,?,?) ON CONFLICT(plan_id) DO UPDATE SET mime = excluded.mime, data = excluded.data, updated = excluded.updated').bind(pid, m[1], m[2], v),
    env.DB.prepare('UPDATE plans SET cover_v = ? WHERE id = ?').bind(v, pid),
  ]);
}

/* ---------- 成員、打卡 ---------- */
function checkMap(rows) {
  var out = {};
  (rows || []).forEach(function (c) { var x = { at: c.at || '', late: !!c.late }; if (c.note) x.note = c.note; (out[c.uid] = out[c.uid] || {})[c.date] = x; });
  return out;
}
function memberList(rows) { return (rows || []).map(function (m) { return { userId: m.uid, name: m.name, joined: m.joined || '', slot: m.slot == null ? '' : String(m.slot) }; }); }
async function joinPlan(env, user, plan, name, slot) {
  if (!plan.open && !(await canManage(env, user, plan))) throw bad('這個計畫已經關閉加入');
  var roster = (plan.cfg && plan.cfg.roster) || [], nm = str(name, 20), sl = '';
  if (slot !== undefined && slot !== null && slot !== '') {
    var k = parseInt(slot, 10);
    if (!(k >= 0 && k < roster.length)) throw bad('名單上沒有這個名字');
    var taken = await env.DB.prepare('SELECT uid FROM members WHERE plan_id = ? AND (slot = ? OR name = ?) AND uid != ?').bind(plan.id, String(k), roster[k], user.userId).first();
    if (taken) throw bad('這個名字已經有人選了');
    sl = String(k); nm = roster[k];
  }
  if (!nm) throw bad('請輸入名字');
  await env.DB.batch([
    env.DB.prepare('INSERT INTO members (plan_id, uid, name, joined, slot) VALUES (?,?,?,?,?) ON CONFLICT(plan_id, uid) DO UPDATE SET name = excluded.name, slot = excluded.slot').bind(plan.id, user.userId, nm, todayStr(), sl),
    env.DB.prepare('UPDATE people SET name = ? WHERE uid = ? AND (name IS NULL OR name = \'\')').bind(nm, user.userId),
  ]);
}
async function report(env, user, plan, date, req_note) {
  var today = todayStr(), d = ymdOf(date) || today;
  if (d > today) throw bad('還沒到這一天');
  if (!buildSchedule(plan).some(function (x) { return x.date === d; })) throw bad('這一天沒有安排');
  var m = await env.DB.prepare('SELECT 1 FROM members WHERE plan_id = ? AND uid = ?').bind(plan.id, user.userId).first();
  if (!m) throw bad('請先加入這個計畫');
  var note = str(req_note, 100);
  await env.DB.prepare('INSERT INTO checks (plan_id, uid, date, at, late, note) VALUES (?,?,?,?,?,?) ON CONFLICT(plan_id, uid, date) DO UPDATE SET note = CASE WHEN excluded.note != \'\' THEN excluded.note ELSE checks.note END')
    .bind(plan.id, user.userId, d, stamp(), d < today ? 1 : 0, note).run();
}

/* ---------- 回傳給前端 ---------- */
async function planState(env, user, plan) {
  // 一次往返拿齊：成員、打卡、我的名字
  var rs = await env.DB.batch([
    env.DB.prepare('SELECT uid, name, joined, slot FROM members WHERE plan_id = ? ORDER BY rowid').bind(plan.id),
    env.DB.prepare('SELECT uid, date, at, late, note FROM checks WHERE plan_id = ?').bind(plan.id),
    env.DB.prepare('SELECT name FROM people WHERE uid = ?').bind(user.userId),
  ]);
  var members = memberList(rs[0].results), checks = checkMap(rs[1].results), myName = rs[2].results && rs[2].results[0] ? rs[2].results[0].name || '' : '';
  var me = members.filter(function (m) { return m.userId === user.userId; })[0];
  var taken = members.map(function (m) { return m.slot; }).filter(function (s) { return s !== ''; });
  var usedNames = members.filter(function (m) { return m.userId !== user.userId; }).map(function (m) { return m.name; });
  var admin = await isAdmin(env, user.userId);
  return {
    today: todayStr(), plan: plan, checks: checks,
    members: members.map(function (m) { return { userId: m.userId, name: m.name, joined: m.joined }; }),
    me: { userId: user.userId, lineName: user.displayName, name: me ? me.name : (myName || user.displayName), joined: !!me, canManage: plan.creatorId === user.userId || admin, isAdmin: admin },
    unclaimed: ((plan.cfg && plan.cfg.roster) || []).map(function (n, i) { return { slot: String(i), name: n }; }).filter(function (x) { return taken.indexOf(x.slot) < 0 && usedNames.indexOf(x.name) < 0; }),
  };
}
function summary(user, plan, members, checks, today) {
  var sched = buildSchedule(plan), st = personalStats(plan, sched, checks, user.userId, today), b = todayBoard(plan, sched, checks, members, today);
  var next = sched.filter(function (d) { return d.date >= today; })[0] || null, end = scheduleEnd(sched, plan);
  return {
    id: plan.id, title: plan.title, tag: plan.tag, kind: plan.kind, scope: planScope(plan), start: plan.start, end: end, theme: plan.theme, minutes: plan.minutes,
    members: members.length, joined: members.some(function (m) { return m.userId === user.userId; }), mine: plan.creatorId === user.userId,
    today: st.todayDay ? { date: st.todayDay.date, label: st.todayDay.label, pass: passLabel(st.todayDay, plan), p1: st.todayDay.pass, p2: st.todayDay.pass2, bc: st.todayDay.bc, done: st.todayDone } : null,
    next: next ? { date: next.date, label: next.label, bc: next.bc } : null,
    doneToday: b.done.length, groupStreak: b.groupStreak, streak: st.streak, pct: st.pct, passes: st.passes, passTotal: st.passTotal, missed: st.missed.length, ended: today > end,
  };
}
async function myPlans(env, user) {
  var today = todayStr();
  var sub = 'SELECT id FROM plans WHERE creator_id = ?1 OR id IN (SELECT plan_id FROM members WHERE uid = ?1)';
  var rs = await env.DB.batch([
    env.DB.prepare('SELECT * FROM plans WHERE id IN (' + sub + ')').bind(user.userId),
    env.DB.prepare('SELECT plan_id, uid, name, joined, slot FROM members WHERE plan_id IN (' + sub + ') ORDER BY rowid').bind(user.userId),
    env.DB.prepare('SELECT plan_id, uid, date, at, late, note FROM checks WHERE plan_id IN (' + sub + ')').bind(user.userId),
  ]);
  var byPlanM = {}, byPlanC = {};
  (rs[1].results || []).forEach(function (m) { (byPlanM[m.plan_id] = byPlanM[m.plan_id] || []).push(m); });
  (rs[2].results || []).forEach(function (c) { (byPlanC[c.plan_id] = byPlanC[c.plan_id] || []).push(c); });
  var out = (rs[0].results || []).map(rowToPlan).map(function (p) { return summary(user, p, memberList(byPlanM[p.id]), checkMap(byPlanC[p.id]), today); });
  return out.sort(function (a, b) { return (a.ended - b.ended) || String(b.start).localeCompare(String(a.start)); });
}
async function allPlans(env) {
  var r = await env.DB.prepare('SELECT p.*, (SELECT COUNT(*) FROM members m WHERE m.plan_id = p.id) AS cnt FROM plans p ORDER BY p.created DESC').all();
  return (r.results || []).map(function (x) { var p = rowToPlan(x); return { id: p.id, title: p.title, tag: p.tag, creator: p.creator, start: p.start, end: p.end, members: x.cnt || 0, open: p.open }; });
}
async function myData(env, user) {
  var uid = user.userId;
  var j = await env.DB.prepare('SELECT p.title AS plan, m.name FROM members m LEFT JOIN plans p ON p.id = m.plan_id WHERE m.uid = ?').bind(uid).all();
  var c = await env.DB.prepare('SELECT COUNT(*) AS n FROM checks WHERE uid = ?').bind(uid).first();
  var cr = await env.DB.prepare('SELECT title FROM plans WHERE creator_id = ?').bind(uid).all();
  return { userId: uid, lineName: user.displayName, name: await nameOf(env, uid), joined: j.results || [], checks: c ? c.n : 0, created: (cr.results || []).map(function (x) { return x.title; }) };
}


/* ---------- 快速建立：貼文字、網址或圖片，AI 辨識讀經資訊（Workers AI，綁定 AI；沒有綁定就只用文字規則） ---------- */
var AI_MODEL = '@cf/meta/llama-4-scout-17b-16e-instruct';
function htmlToText(h) {
  return String(h || '').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, ' ').replace(/<br\s*\/?>|<\/(p|div|li|h\d|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t\r\f\v]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}
async function readPage(url) {
  var res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; ReadTogetherBot/1.0)', 'accept-language': 'zh-TW,zh;q=0.9' }, redirect: 'follow', signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw bad('打不開這個網址（' + res.status + '）');
  var html = (await res.text()).slice(0, 800000);
  var title = htmlToText((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || '');
  var links = [], seen = {}, re = /<a\b[^>]*href\s*=\s*["']([^"'#][^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi, m;
  while ((m = re.exec(html)) && links.length < 400) {
    var t = htmlToText(m[2]).replace(/\s+/g, ' ').slice(0, 120), u;
    try { u = new URL(m[1], res.url || url).href; } catch (e) { continue; }
    if (!t || !/^https:/.test(u) || seen[u]) continue;
    seen[u] = 1; links.push({ t: t, u: u });
  }
  return { title: title, text: htmlToText(html).slice(0, 8000), links: links };
}
/** 目錄頁：連結文字像「第一篇」「第3章」「1. 」的，直接當篇目（網址最可靠） */
function tocFromLinks(links) {
  var items = links.filter(function (l) { return /第\s*[一二三四五六七八九十百零〇\d]+\s*[篇章講課週]|^\s*\d+\s*[.、．]/.test(l.t); });
  return items.length >= 3 ? items.slice(0, 500) : [];
}
function pickJson(s) {
  if (s && typeof s === 'object') return s;
  s = String(s || ''); var a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
}
function normalizeDraft(o) {
  var d = { cfg: {} }; if (!o || typeof o !== 'object') return d;
  if (KINDS.indexOf(o.kind) >= 0) d.kind = o.kind;
  ['title', 'tag', 'minutes', 'desc'].forEach(function (k) { var v = str(o[k], k === 'desc' ? 300 : 40); if (v && v !== 'null') d[k] = v; });
  if (ymdOf(o.start)) d.start = ymdOf(o.start);
  if (ymdOf(o.end)) d.end = ymdOf(o.end);
  var ranges = (Array.isArray(o.ranges) ? o.ranges : []).map(function (r) {
    var b1 = bookIndexOfName(r && (r.from_book || r.book)), b2 = bookIndexOfName(r && (r.to_book || r.from_book || r.book));
    if (b1 < 0) return null; if (b2 < 0) b2 = b1;
    var c1 = parseInt(r.from_chapter, 10) || 1, c2 = parseInt(r.to_chapter, 10) || (r.to_book && b2 !== b1 ? BOOKS[b2][2] : (parseInt(r.from_chapter, 10) ? c1 : BOOKS[b1][2]));
    return { from: [b1, Math.max(1, Math.min(c1, BOOKS[b1][2]))], to: [b2, Math.max(1, Math.min(c2, BOOKS[b2][2]))] };
  }).filter(Boolean);
  if (ranges.length) { d.cfg.ranges = ranges; d.kind = d.kind || 'bible'; }
  var items = (Array.isArray(o.items) ? o.items : []).map(function (it) { return typeof it === 'string' ? { t: str(it, 120), u: '' } : { t: str(it && it.t, 120), u: cleanUrl(it && it.u) }; }).filter(function (it) { return it.t || it.u; }).slice(0, 500);
  if (items.length) d.cfg.items = items;
  var days = (Array.isArray(o.days) ? o.days : []).map(function (x) { return str(x, 200); }).filter(Boolean).slice(0, 400);
  if (days.length) d.cfg.days = days;
  if (str(o.book, 80) && str(o.book, 80) !== 'null') d.cfg.book = str(o.book, 80);
  var p = parseInt(o.passes, 10); if (p >= 1 && p <= 100) d.cfg.passes = p;
  var pd = parseInt(o.per_day, 10); if (pd >= 1 && pd <= 200) { d.cfg.pace = 'perDay'; d.cfg.perDay = pd; }
  var rest = (Array.isArray(o.rest) ? o.rest : []).map(Number).filter(function (x, i, a) { return x >= 0 && x <= 6 && a.indexOf(x) === i; });
  if (rest.length && rest.length < 7) d.cfg.rest = rest;
  var roster = (Array.isArray(o.roster) ? o.roster : []).map(function (x) { return str(x, 20); }).filter(Boolean).slice(0, 200);
  if (roster.length) d.cfg.roster = roster;
  return d;
}
function fillDraft(d, extra) {
  if (!extra) return d;
  ['kind', 'title', 'tag', 'start', 'end', 'minutes', 'desc'].forEach(function (k) { if (!d[k] && extra[k]) d[k] = extra[k]; });
  Object.keys(extra.cfg || {}).forEach(function (k) { if (d.cfg[k] == null) d.cfg[k] = extra.cfg[k]; });
  return d;
}
var AI_PROMPT = '你是召會「共同讀經／讀書報打卡計畫」的建立助手。從下面的內容辨識建立計畫需要的資訊，只回傳一個 JSON 物件，不要其他文字。\n' +
  '欄位：title（計畫名稱，20 字內）、tag（群組或團體名稱，例：高中弟兄之家）、kind（"bible" 讀聖經、"book" 讀職事書報、"custom" 已經排好每天內容的日程表）、' +
  'ranges（聖經範圍陣列，每項 {from_book, from_chapter, to_book, to_chapter}，書卷用中文全名，例：彼得前書）、book（書報名稱）、items（書報篇目陣列 {t: 篇名, u: 網址}）、' +
  'days（custom 時每天的內容，一天一項）、passes（讀幾遍，數字）、start、end（YYYY-MM-DD）、per_day（每天固定讀幾章或幾篇，沒說就 null）、' +
  'rest（不讀的星期幾陣列，0=主日、1=週一…6=週六）、minutes（每天大約多久，例：3–5 分鐘）、desc（一句說明）、roster（參加的人名陣列）。沒提到的欄位給 null。日期沒寫年份時，選最接近今天的那一年。內容可能是中文或英文；書卷名稱一律回傳中文全名，其他文字照原文的語言。';
async function aiParse(env, req) {
  var today = todayStr(), raw = String(req.text || '').slice(0, 8000).trim(), image = String(req.image || '');
  var url = cleanUrl(req.url) || (/^https?:\/\/\S+$/.test(raw) ? cleanUrl(raw.replace(/^http:/, 'https:')) : '');
  if (image && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image)) throw bad('圖片格式不對');
  if (image.length > 2400000) throw bad('圖片太大，請換小一點的圖');
  if (!raw && !image && !url) throw bad('請貼上文字、網址，或上傳圖片');
  var page = null, toc = [], note = [];
  if (url) { page = await readPage(url); toc = tocFromLinks(page.links); }
  var local = parsePlanText([url ? '' : raw, page ? page.title + '\n' + page.text.slice(0, 1500) : ''].join('\n'), today);
  if (toc.length) { local.kind = local.cfg.ranges ? local.kind : 'book'; local.cfg.items = toc.map(function (l) { return { t: l.t, u: l.u }; }); local.cfg.book = local.cfg.book || (page.title || '').split(/[|｜\-–]/)[0].trim().slice(0, 80); }
  if (page && !local.title && page.title) local.title = page.title.split(/[|｜\-–]/)[0].trim().slice(0, 40);
  if (!env.AI) return { draft: local, ai: false, note: '目前用文字規則辨識（AI 還沒開啟）' };
  var content = '今天是 ' + today + '（台北）。\n';
  if (raw && !url) content += '使用者貼的內容：\n' + raw + '\n';
  if (page) content += '網址：' + url + '\n網頁標題：' + page.title + '\n網頁內容（節錄）：\n' + page.text.slice(0, 5000) + '\n' + (page.links.length ? '網頁連結（文字 | 網址，節錄）：\n' + page.links.slice(0, 120).map(function (l) { return l.t + ' | ' + l.u; }).join('\n') + '\n' : '');
  if (image) content += '（另附一張圖片，請一起辨識圖片裡的讀經進度、日期、篇目或名單）\n';
  var msgs = [{ role: 'system', content: AI_PROMPT }, { role: 'user', content: image ? [{ type: 'text', text: content }, { type: 'image_url', image_url: { url: image } }] : content }];
  var draft;
  try {
    var r = await env.AI.run(AI_MODEL, { messages: msgs, max_tokens: 2500, temperature: 0.1 });
    draft = normalizeDraft(pickJson(r && (r.response !== undefined ? r.response : r)));
  } catch (e) {
    note.push('AI 暫時無法使用，改用文字規則辨識');
    draft = { cfg: {} };
  }
  if (toc.length && (!draft.cfg.items || draft.cfg.items.length < toc.length)) { draft.cfg.items = local.cfg.items; draft.kind = draft.kind || 'book'; }
  fillDraft(draft, local);
  return { draft: draft, ai: true, note: note.join('；') };
}

/* ---------- 入口 ---------- */
function corsHeaders(request, env) {
  var origin = request.headers.get('Origin') || '';
  var allow = BASE_ORIGINS.concat(String(env.ALLOWED_ORIGINS || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean));
  var h = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
  if (origin && (allow.indexOf(origin) >= 0 || /^https:\/\/[a-z0-9-]+\.line-read-together\.pages\.dev$/.test(origin))) {
    h['Access-Control-Allow-Origin'] = origin; h['Vary'] = 'Origin'; h['Access-Control-Allow-Methods'] = 'POST, OPTIONS'; h['Access-Control-Allow-Headers'] = 'Content-Type';
  }
  return h;
}
export async function onRequestOptions(ctx) { return new Response(null, { status: 204, headers: corsHeaders(ctx.request, ctx.env) }); }
export async function onRequestGet(ctx) { return new Response(JSON.stringify({ ok: true, msg: '聖經書報共同追求打卡平台運作中' }), { headers: corsHeaders(ctx.request, ctx.env) }); }
export async function onRequestPost(ctx) {
  var env = ctx.env, out;
  try {
    if (!env.DB) throw bad('後端資料庫還沒設定（D1 綁定 DB）');
    var req = await ctx.request.json().catch(function () { return {}; });
    if (req.action === 'handoff') out = Object.assign({ ok: true }, await takeHandoff(env, req.id));
    else {
      var user = req.session && req.action !== 'session' ? await userFromSession(env, req.session) : await verifyIdToken(env, req.idToken);
      var P = function () { return findPlan(env, req.planId); }, plan;
      switch (req.action) {
        case 'session': out = Object.assign({ ok: true }, await createSession(env, user, req.ho), { me: await meOf(env, user) }); break;
        case 'home': out = { ok: true, me: await meOf(env, user), plans: await myPlans(env, user), all: (await isAdmin(env, user.userId)) ? await allPlans(env) : null }; break;
        case 'myPlans': out = { ok: true, me: await meOf(env, user), plans: await myPlans(env, user) }; break;
        case 'plan': out = Object.assign({ ok: true }, await planState(env, user, await P())); break;
        case 'createPlan': out = { ok: true, planId: await createPlan(env, user, req.plan || {}, req.name) }; break;
        case 'updatePlan': plan = await P(); await needManage(env, user, plan); await updatePlan(env, plan.id, req.plan || {}); out = Object.assign({ ok: true }, await planState(env, user, await P())); break;
        case 'setOpen': plan = await P(); await needManage(env, user, plan); await env.DB.prepare('UPDATE plans SET open = ? WHERE id = ?').bind(req.open ? 1 : 0, plan.id).run(); out = Object.assign({ ok: true }, await planState(env, user, await P())); break;
        case 'setCover': plan = await P(); await needManage(env, user, plan); await setCover(env, plan.id, req.image); out = Object.assign({ ok: true }, await planState(env, user, await P())); break;
        case 'deletePlan': plan = await P(); await needManage(env, user, plan);
          await env.DB.batch([env.DB.prepare('DELETE FROM covers WHERE plan_id = ?').bind(plan.id), env.DB.prepare('DELETE FROM checks WHERE plan_id = ?').bind(plan.id), env.DB.prepare('DELETE FROM members WHERE plan_id = ?').bind(plan.id), env.DB.prepare('DELETE FROM plans WHERE id = ?').bind(plan.id)]);
          out = { ok: true }; break;
        case 'join': plan = await P(); await joinPlan(env, user, plan, req.name, req.slot); out = Object.assign({ ok: true }, await planState(env, user, plan)); break;
        case 'rename': plan = await P(); var nm = str(req.name, 20); if (!nm) throw bad('請輸入名字');
          await env.DB.prepare('UPDATE members SET name = ? WHERE plan_id = ? AND uid = ?').bind(nm, plan.id, user.userId).run(); out = Object.assign({ ok: true }, await planState(env, user, plan)); break;
        case 'leave': plan = await P();
          await env.DB.batch([env.DB.prepare('DELETE FROM members WHERE plan_id = ? AND uid = ?').bind(plan.id, user.userId), env.DB.prepare('DELETE FROM checks WHERE plan_id = ? AND uid = ?').bind(plan.id, user.userId)]);
          out = { ok: true }; break;
        case 'removeMember': plan = await P(); await needManage(env, user, plan);
          await env.DB.batch([env.DB.prepare('DELETE FROM members WHERE plan_id = ? AND uid = ?').bind(plan.id, String(req.userId)), env.DB.prepare('DELETE FROM checks WHERE plan_id = ? AND uid = ?').bind(plan.id, String(req.userId))]);
          out = Object.assign({ ok: true }, await planState(env, user, plan)); break;
        case 'report': plan = await P(); await report(env, user, plan, req.date, req.note); out = Object.assign({ ok: true }, await planState(env, user, plan)); break;
        case 'unreport': plan = await P(); var d = ymdOf(req.date); if (!d) throw bad('日期不對');
          await env.DB.prepare('DELETE FROM checks WHERE plan_id = ? AND uid = ? AND date = ?').bind(plan.id, user.userId, d).run(); out = Object.assign({ ok: true }, await planState(env, user, plan)); break;
        case 'aiParse': out = Object.assign({ ok: true }, await aiParse(env, req)); break;
        case 'myData': out = Object.assign({ ok: true }, await myData(env, user)); break;
        case 'deleteMyData': var u = user.userId;
          await env.DB.batch(['checks', 'members', 'people', 'sessions', 'handoffs'].map(function (t) { return env.DB.prepare('DELETE FROM ' + t + ' WHERE uid = ?').bind(u); }));
          out = { ok: true }; break;
        default: throw bad('未知的動作');
      }
    }
  } catch (err) {
    out = { ok: false, error: err && err.expose ? err.message : '伺服器錯誤：' + String((err && err.message) || err) };
  }
  return new Response(JSON.stringify(out), { headers: corsHeaders(ctx.request, env) });
}
