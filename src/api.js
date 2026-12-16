/* ============================================================
   聖經書報共同追求打卡平台 — Cloudflare Pages Function 後端（/api）
   build.sh 把 src/shared.js＋這個檔案組成 functions/api.js；資料存在 D1（綁定名稱 DB，結構見 migrations/）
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
async function isAdmin(env, uid) {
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
  out.autoPost = ['smart', 'always', 'off'].indexOf(c.autoPost) >= 0 ? c.autoPost : 'smart';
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
  return { id: r.id, title: r.title, tag: r.tag || '', kind: KINDS.indexOf(r.kind) >= 0 ? r.kind : 'bible', cfg: parseJson(r.cfg, {}), start: r.start, end: r.end_date, minutes: r.minutes || '', desc: r.descr || '', theme: r.theme || 'brick', open: !!r.open, creator: r.creator || '', creatorId: r.creator_id || '', created: r.created || '' };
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

/* ---------- 成員、打卡 ---------- */
async function membersOf(env, pid) {
  var r = await env.DB.prepare('SELECT uid, name, joined, slot FROM members WHERE plan_id = ? ORDER BY rowid').bind(pid).all();
  return (r.results || []).map(function (m) { return { userId: m.uid, name: m.name, joined: m.joined || '', slot: m.slot == null ? '' : String(m.slot) }; });
}
async function checksOf(env, pid) {
  var r = await env.DB.prepare('SELECT uid, date, at, late FROM checks WHERE plan_id = ?').bind(pid).all(), out = {};
  (r.results || []).forEach(function (c) { (out[c.uid] = out[c.uid] || {})[c.date] = { at: c.at || '', late: !!c.late }; });
  return out;
}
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
async function report(env, user, plan, date) {
  var today = todayStr(), d = ymdOf(date) || today;
  if (d > today) throw bad('還沒到這一天');
  if (!buildSchedule(plan).some(function (x) { return x.date === d; })) throw bad('這一天沒有安排');
  var m = await env.DB.prepare('SELECT 1 FROM members WHERE plan_id = ? AND uid = ?').bind(plan.id, user.userId).first();
  if (!m) throw bad('請先加入這個計畫');
  await env.DB.prepare('INSERT OR IGNORE INTO checks (plan_id, uid, date, at, late) VALUES (?,?,?,?,?)').bind(plan.id, user.userId, d, stamp(), d < today ? 1 : 0).run();
}

/* ---------- 回傳給前端 ---------- */
async function planState(env, user, plan) {
  var members = await membersOf(env, plan.id), checks = await checksOf(env, plan.id);
  var me = members.filter(function (m) { return m.userId === user.userId; })[0];
  var taken = members.map(function (m) { return m.slot; }).filter(function (s) { return s !== ''; });
  var usedNames = members.filter(function (m) { return m.userId !== user.userId; }).map(function (m) { return m.name; });
  var admin = await isAdmin(env, user.userId);
  return {
    today: todayStr(), plan: plan, checks: checks,
    members: members.map(function (m) { return { userId: m.userId, name: m.name, joined: m.joined }; }),
    me: { userId: user.userId, lineName: user.displayName, name: me ? me.name : (await nameOf(env, user.userId) || user.displayName), joined: !!me, canManage: plan.creatorId === user.userId || admin, isAdmin: admin },
    unclaimed: ((plan.cfg && plan.cfg.roster) || []).map(function (n, i) { return { slot: String(i), name: n }; }).filter(function (x) { return taken.indexOf(x.slot) < 0 && usedNames.indexOf(x.name) < 0; }),
  };
}
function summary(user, plan, members, checks, today) {
  var sched = buildSchedule(plan), st = personalStats(plan, sched, checks, user.userId, today), b = todayBoard(plan, sched, checks, members, today);
  var next = sched.filter(function (d) { return d.date >= today; })[0] || null, end = scheduleEnd(sched, plan);
  return {
    id: plan.id, title: plan.title, tag: plan.tag, kind: plan.kind, scope: planScope(plan), start: plan.start, end: end, theme: plan.theme, minutes: plan.minutes,
    members: members.length, joined: members.some(function (m) { return m.userId === user.userId; }), mine: plan.creatorId === user.userId,
    today: st.todayDay ? { date: st.todayDay.date, label: st.todayDay.label, pass: passLabel(st.todayDay, plan), done: st.todayDone } : null,
    next: next ? { date: next.date, label: next.label } : null,
    doneToday: b.done.length, groupStreak: b.groupStreak, streak: st.streak, pct: st.pct, passes: st.passes, passTotal: st.passTotal, missed: st.missed.length, ended: today > end,
  };
}
async function myPlans(env, user) {
  var today = todayStr();
  var r = await env.DB.prepare('SELECT * FROM plans WHERE creator_id = ? OR id IN (SELECT plan_id FROM members WHERE uid = ?)').bind(user.userId, user.userId).all();
  var plans = (r.results || []).map(rowToPlan), out = [];
  for (var i = 0; i < plans.length; i++) out.push(summary(user, plans[i], await membersOf(env, plans[i].id), await checksOf(env, plans[i].id), today));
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
        case 'deletePlan': plan = await P(); await needManage(env, user, plan);
          await env.DB.batch([env.DB.prepare('DELETE FROM checks WHERE plan_id = ?').bind(plan.id), env.DB.prepare('DELETE FROM members WHERE plan_id = ?').bind(plan.id), env.DB.prepare('DELETE FROM plans WHERE id = ?').bind(plan.id)]);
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
        case 'report': plan = await P(); await report(env, user, plan, req.date); out = Object.assign({ ok: true }, await planState(env, user, plan)); break;
        case 'unreport': plan = await P(); var d = ymdOf(req.date); if (!d) throw bad('日期不對');
          await env.DB.prepare('DELETE FROM checks WHERE plan_id = ? AND uid = ? AND date = ?').bind(plan.id, user.userId, d).run(); out = Object.assign({ ok: true }, await planState(env, user, plan)); break;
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
