/* ================= 預覽模式（?demo）：用範例資料跑畫面，不連 LINE 和後端 =================
   ?demo（首頁）、?demo=plan（今天，還沒讀）、?demo=done（今天讀完）、?demo=join（加入）、?demo=roster（點名單加入）
   ?demo=week、?demo=sched、?demo=members、?demo=new（建立）、?demo=edit（設定）、?demo=mydata、?demo=linked；加 &notour 跳過教學 */
var DEMO_TODAY = '2026-12-15';
var DEMO_DB = null;
function demoInit() {
  var names = ['黃王享', '孫學暐', '陳炫仁', '張錫安', '陳品旭', '黃牧群', '游晨恩', '余常恩', '李瑞勳', '唐岳廷', '黃稟澄', '楊沂信', '蔣慕言', '蔣慕晨', '楊恩典', '許祐耘', '周碩', '王道恩'];
  var members = names.map(function (n, i) { return { userId: 'U' + i, name: n, joined: '2026-12-12' }; });
  members.push({ userId: 'Ume', name: '簡晨光', joined: '2026-12-12' });
  var checks = {};
  members.forEach(function (m, i) {
    checks[m.userId] = {};
    ['2026-12-12', '2026-12-13', '2026-12-14'].forEach(function (d, k) { if ((i + k) % 5 !== 3 || m.userId === 'Ume') checks[m.userId][d] = { at: d + ' 07:0' + (i % 9), late: false }; });
    if (i < 9) checks[m.userId]['2026-12-15'] = { at: '2026/12/15 06:' + (10 + i * 3), late: false };
    if (i === 0) checks[m.userId]['2026-12-15'].note = '我們是蒙揀選的寄居者，盼望是活的！';
    if (i === 2) checks[m.userId]['2026-12-15'].note = '神的大能保守我們';
  });
  checks.U9['2026-12-13'] = { at: '2026/12/15 21:00', late: true };
  var peter = { id: 'rdemo1', title: '彼得書信讀十遍', tag: '高中弟兄之家', kind: 'bible', start: '2026-12-12', end: '2027-01-29', minutes: '3–5 分鐘', desc: '每天約 3–5 分鐘，一起在 1/30 特會前把彼得前後書讀十遍！', theme: 'brick', open: true, creator: '簡晨光', creatorId: 'Ume', created: '',
    cfg: { ranges: [{ from: [59, 1], to: [60, 3] }], passes: 10, pace: 'period', perDay: 1, rest: [], link: '', roster: [], autoPost: 'smart' } };
  var book = { id: 'rdemo2', title: '神話語的職事', tag: '九、十會所', kind: 'book', start: '2026-12-14', end: '2026-12-20', minutes: '15 分鐘', desc: '', theme: 'green', open: true, creator: '簡晨光', creatorId: 'Ume', created: '',
    cfg: { book: '神話語的職事', items: [{ t: '第一篇', u: 'https://www.lsmchinese.org/' }, { t: '第二篇', u: '' }, { t: '第三篇', u: '' }, { t: '第四篇', u: '' }, { t: '第五篇', u: '' }, { t: '第六篇', u: '' }, { t: '第七篇', u: '' }], passes: 1, pace: 'perDay', perDay: 1, rest: [0], link: '', roster: ['簡晨光', '王弟兄', '李弟兄', '陳弟兄'], autoPost: 'smart' } };
  var bc = { Ume: { '2026-12-14': { at: '2026/12/14 22:00', late: false } } };
  DEMO_DB = { plans: { rdemo1: { plan: peter, members: members, checks: checks }, rdemo2: { plan: book, members: [{ userId: 'Ume', name: '簡晨光', joined: '2026-12-14' }, { userId: 'U1', name: '王弟兄', joined: '2026-12-14' }], checks: bc } } };
  if (DEMO_MODE === 'done') checks.Ume['2026-12-15'] = { at: '2026/12/15 07:50', late: false };
  if (DEMO_MODE === 'join' || DEMO_MODE === 'roster') {
    var pl = DEMO_MODE === 'roster' ? DEMO_DB.plans.rdemo2 : DEMO_DB.plans.rdemo1;
    pl.members = pl.members.filter(function (m) { return m.userId !== 'Ume'; }); delete pl.checks.Ume;
  }
  var q = { admin: 'page=admin', install: 'install=1&p=rdemo1&n=彼得書信讀十遍', plan: 'p=rdemo1', done: 'p=rdemo1', join: 'p=rdemo1', roster: 'p=rdemo2', week: 'p=rdemo1&page=week', sched: 'p=rdemo1&page=sched', members: 'p=rdemo1&page=members', 'new': 'new=1', edit: 'p=rdemo1&page=edit', mydata: 'page=mydata', linked: 'ho=demo' }[DEMO_MODE];
  if (q) { var keep = PARAMS.has('notour') ? '&notour' : ''; try { history.replaceState(null, '', '?demo=' + DEMO_MODE + keep + '&' + q); PARAMS = new URLSearchParams(location.search); } catch (e) { PARAMS = new URLSearchParams(q + keep); } }
}
function demoState(pid) {
  var x = DEMO_DB.plans[pid]; if (!x) throw new Error('找不到這個讀經計畫');
  var me = x.members.filter(function (m) { return m.userId === 'Ume'; })[0], taken = x.members.map(function (m) { return m.name; });
  return JSON.parse(JSON.stringify({ ok: true, today: DEMO_TODAY, plan: x.plan, members: x.members, checks: x.checks,
    me: { userId: 'Ume', lineName: '簡晨光 Isaiah Chien', name: me ? me.name : '簡晨光 Isaiah Chien', joined: !!me, canManage: x.plan.creatorId === 'Ume', isAdmin: true },
    unclaimed: (x.plan.cfg.roster || []).map(function (n, i) { return { slot: String(i), name: n }; }).filter(function (r) { return taken.indexOf(r.name) < 0; }) }));
}
function demoSummary(x) {
  var p = x.plan, s = buildSchedule(p), st = personalStats(p, s, x.checks, 'Ume', DEMO_TODAY), b = todayBoard(p, s, x.checks, x.members, DEMO_TODAY);
  var next = s.filter(function (d) { return d.date >= DEMO_TODAY; })[0];
  return { id: p.id, title: p.title, tag: p.tag, kind: p.kind, scope: planScope(p), start: p.start, end: scheduleEnd(s, p), theme: p.theme, minutes: p.minutes, members: x.members.length, joined: true, mine: true,
    today: st.todayDay ? { date: st.todayDay.date, label: st.todayDay.label, pass: passLabel(st.todayDay, p), p1: st.todayDay.pass, p2: st.todayDay.pass2, bc: st.todayDay.bc, done: st.todayDone } : null, next: next ? { date: next.date, label: next.label, bc: next.bc } : null,
    doneToday: b.done.length, groupStreak: b.groupStreak, streak: st.streak, pct: st.pct, passes: st.passes, passTotal: st.passTotal, missed: st.missed.length, ended: DEMO_TODAY > scheduleEnd(s, p) };
}
function demoApi(action, x) {
  return new Promise(function (res, rej) {
    setTimeout(function () {
      try {
        var P = x.planId && DEMO_DB.plans[x.planId];
        switch (action) {
          case 'home': case 'myPlans':
            return res({ ok: true, me: { userId: 'Ume', name: '簡晨光' }, plans: Object.keys(DEMO_DB.plans).map(function (k) { return demoSummary(DEMO_DB.plans[k]); }), all: Object.keys(DEMO_DB.plans).map(function (k) { var p = DEMO_DB.plans[k].plan; return { id: p.id, title: p.title, tag: p.tag, creator: p.creator, start: p.start, end: p.end, members: DEMO_DB.plans[k].members.length, open: p.open }; }) });
          case 'plan': return res(demoState(x.planId));
          case 'report': var cc = (P.checks.Ume = P.checks.Ume || {}); cc[x.date] = cc[x.date] || { at: '2026/12/15 08:' + String(new Date().getSeconds()).padStart(2, '0'), late: x.date < DEMO_TODAY }; if (x.note) cc[x.date].note = x.note; return res(demoState(x.planId));
          case 'unreport': delete P.checks.Ume[x.date]; return res(demoState(x.planId));
          case 'join': P.members.push({ userId: 'Ume', name: x.slot ? P.plan.cfg.roster[+x.slot] : x.name, joined: DEMO_TODAY }); return res(demoState(x.planId));
          case 'rename': P.members.forEach(function (m) { if (m.userId === 'Ume') m.name = x.name; }); return res(demoState(x.planId));
          case 'removeMember': P.members = P.members.filter(function (m) { return m.userId !== x.userId; }); return res(demoState(x.planId));
          case 'leave': return res({ ok: true });
          case 'createPlan': var id = 'rnew' + Date.now(); DEMO_DB.plans[id] = { plan: Object.assign({ id: id, open: true, creator: '簡晨光', creatorId: 'Ume' }, x.plan), members: [{ userId: 'Ume', name: '簡晨光', joined: DEMO_TODAY }], checks: {} }; return res({ ok: true, planId: id });
          case 'updatePlan': Object.assign(P.plan, x.plan); return res(demoState(x.planId));
          case 'setOpen': P.plan.open = x.open; return res(demoState(x.planId));
          case 'setCover': P.plan._coverData = x.image || ''; P.plan.coverV = x.image ? Date.now() : 0; return res(demoState(x.planId));
          case 'deletePlan': delete DEMO_DB.plans[x.planId]; return res({ ok: true });
          case 'aiParse': return res({ ok: true, draft: parsePlanText(x.text || '', DEMO_TODAY), ai: false, note: x.image ? '預覽模式不辨識圖片' : '預覽模式用文字規則辨識' });
          case 'adminPlans': return res({ ok: true, admin: true, today: DEMO_TODAY, stats: { plans: 2, active: 2, users: 21, checks: 80, today: 10, week: 60, weekUsers: 19 }, plans: Object.keys(DEMO_DB.plans).map(function (k) { var x = DEMO_DB.plans[k], p = x.plan, sm = demoSummary(x); return { id: p.id, title: p.title, tag: p.tag, kind: p.kind, scope: sm.scope, creator: p.creator, creatorId: p.creatorId, start: p.start, end: sm.end, open: p.open !== false, theme: p.theme, members: x.members.length, checks: 40, today: sm.doneToday, todayScheduled: !!sm.today, days: 49, pct: sm.pct, status: p.open === false ? 'closed' : 'active', lastAt: '' }; }) });
          case 'adminBatch': x.ids.forEach(function (id) { var pl = DEMO_DB.plans[id]; if (!pl) return; if (x.op === 'delete') delete DEMO_DB.plans[id]; else pl.plan.open = x.op === 'open'; }); return res({ ok: true, done: x.ids.length });
          case 'adminUsers': case 'setAdmin': return res({ ok: true, me: 'Ume', users: DEMO_DB.plans.rdemo1.members.map(function (m, i) { return { userId: m.userId, name: m.name, lineName: m.name, plans: 1, checks: 4, created: m.userId === 'Ume' ? 2 : 0, lastAt: '2026/12/15 07:0' + (i % 9), admin: m.userId === 'Ume' || (x.on && m.userId === x.userId), fixedAdmin: m.userId === 'Ume' }; }) });
          case 'myData': return res({ ok: true, lineName: '簡晨光 Isaiah Chien', name: '簡晨光', joined: [{ plan: '彼得書信讀十遍', name: '簡晨光' }], checks: 4, created: ['彼得書信讀十遍', '神話語的職事'] });
          case 'deleteMyData': return res({ ok: true });
        }
        rej(new Error('預覽模式沒有這個動作'));
      } catch (e) { rej(e); }
    }, 120);
  });
}
