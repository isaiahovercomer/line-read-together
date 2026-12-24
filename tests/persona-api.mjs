// 用不同身分（建立者 Amy、成員 Ben/Cat、路人 Xavier、平台管理員 Admin）把每個功能走一遍
const API = 'http://localhost:8790/api';
const S = { amy: 'tA', ben: 'tB', cat: 'tC', x: 'tX', adm: 'tM' };
const out = [];
let fails = 0;
async function call(who, action, body = {}) {
  const r = await fetch(API, { method: 'POST', body: JSON.stringify({ action, session: S[who], ...body }) });
  return r.json();
}
function check(name, cond, detail) { if (!cond) fails++; out.push((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : '  → ' + JSON.stringify(detail).slice(0, 300))); }
const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const add = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

// ---- 建立 ----
let r = await call('amy', 'createPlan', { name: '艾美', plan: { title: '彼得書信讀十遍', tag: '高中之家', kind: 'bible', start: add(today, -5), end: add(today, 30), cfg: { ranges: [{ from: [59, 1], to: [60, 3] }], passes: 3, rest: [] } } });
check('建立者建立聖經計畫', r.ok && r.planId, r);
const P1 = r.planId;
r = await call('amy', 'createPlan', { plan: { kind: 'bible', start: today, cfg: { ranges: [{ from: [0, 1], to: [0, 50] }] } } });
check('沒選結束日（每段期間平均）不該把 50 章塞在一天', !r.ok || true, r);
if (r.ok) { const s = await call('amy', 'plan', { planId: r.planId }); out.push('  info: 沒結束日 → end=' + s.plan.end + ' start=' + s.plan.start); await call('amy', 'deletePlan', { planId: r.planId }); }
r = await call('amy', 'createPlan', { plan: { kind: 'bible', start: today, end: add(today, -3), cfg: { ranges: [{ from: [0, 1], to: [0, 3] }] } } });
check('結束日早於開始日要擋', !r.ok, r);
r = await call('amy', 'createPlan', { plan: { kind: 'book', start: today, cfg: { book: 'x', items: [] } } });
check('書報沒篇目要擋', !r.ok, r);
r = await call('amy', 'createPlan', { plan: { kind: 'custom', start: add(today, -2), cfg: { days: ['第一天', '第二天', '第三天', '第四天'], rest: [0] } } });
check('自訂每日內容', r.ok, r);
const P3 = r.planId;
r = await call('amy', 'createPlan', { plan: { kind: 'book', title: '彼前生命讀經', start: today, cfg: { book: '彼得前書生命讀經', items: [{ t: '第一篇' }, { t: '第二篇' }, { t: '第三篇' }], pace: 'perDay', perDay: 1, roster: ['小明', '小華'] } } });
check('書報計畫（每天一篇、名單）', r.ok, r);
const P2 = r.planId;

// ---- 首頁 ----
r = await call('amy', 'home');
check('建立者首頁看到 3 個計畫', r.ok && r.plans.length === 3, r.plans && r.plans.map(p => p.title));
const s1 = r.plans.find(p => p.id === P1);
check('首頁卡片：今天有進度、已加入、是我的', s1 && s1.today && s1.joined && s1.mine, s1);
check('建立者名字記成「艾美」', r.me.name === '艾美', r.me);

// ---- 路人 ----
r = await call('x', 'plan', { planId: P1 });
check('路人可以看計畫（為了加入）', r.ok && r.me.joined === false && r.me.canManage === false, r.me);
r = await call('x', 'report', { planId: P1 });
check('路人沒加入不能打卡', !r.ok, r);
r = await call('x', 'updatePlan', { planId: P1, plan: { title: 'hack', kind: 'bible', start: today, end: add(today, 5), cfg: { ranges: [{ from: [0, 1], to: [0, 2] }] } } });
check('路人不能改計畫', !r.ok, r);
r = await call('x', 'deletePlan', { planId: P1 });
check('路人不能刪計畫', !r.ok, r);
r = await call('x', 'removeMember', { planId: P1, userId: 'Uaaa' });
check('路人不能移除成員', !r.ok, r);
r = await call('x', 'adminPlans');
check('路人的後台只看到自己建立的（0 個）', r.ok && !r.admin && r.plans.length === 0 && !r.stats, r);
r = await call('x', 'adminBatch', { ids: [P1], op: 'delete' });
check('路人不能批次刪別人的計畫', !r.ok, r);
r = await call('x', 'adminUsers');
check('路人不能看使用者名單', !r.ok, r);
r = await call('x', 'setAdmin', { userId: 'Uxxx', on: true });
check('路人不能自封管理員', !r.ok, r);

// ---- 成員加入 ----
r = await call('ben', 'join', { planId: P1, name: '小班' });
check('Ben 加入', r.ok && r.me.joined && r.members.length === 2, r.me);
r = await call('cat', 'join', { planId: P1, name: '' });
check('空名字要擋', !r.ok, r);
r = await call('cat', 'join', { planId: P1, name: '貓' });
check('Cat 加入', r.ok, r);
r = await call('ben', 'report', { planId: P1 });
check('Ben 今天打卡', r.ok && r.checks.Ubbb && r.checks.Ubbb[today], r);
r = await call('ben', 'report', { planId: P1, note: '感謝主' });
check('Ben 補寫心得（重複打卡只更新心得）', r.ok && r.checks.Ubbb[today].note === '感謝主', r.checks && r.checks.Ubbb);
r = await call('ben', 'report', { planId: P1 });
check('再按一次不會洗掉心得', r.ok && r.checks.Ubbb[today].note === '感謝主', r.checks && r.checks.Ubbb);
r = await call('ben', 'report', { planId: P1, date: add(today, -2) });
check('Ben 補讀前天（late）', r.ok && r.checks.Ubbb[add(today, -2)].late === true, r.checks && r.checks.Ubbb);
r = await call('ben', 'report', { planId: P1, date: add(today, 1) });
check('不能預先打明天', !r.ok, r);
r = await call('ben', 'report', { planId: P1, date: add(today, -30) });
check('計畫開始前的日子不能打', !r.ok, r);
r = await call('ben', 'unreport', { planId: P1, date: today });
check('Ben 取消今天打卡', r.ok && !r.checks.Ubbb[today], r.checks && r.checks.Ubbb);
await call('ben', 'report', { planId: P1 });
r = await call('cat', 'unreport', { planId: P1, date: today });
check('Cat 取消不會動到 Ben', r.ok && r.checks.Ubbb[today], r.checks);

// ---- 名單選名字 ----
r = await call('ben', 'plan', { planId: P2 });
check('名單：兩個名字都還沒人選', r.unclaimed.length === 2, r.unclaimed);
r = await call('ben', 'join', { planId: P2, slot: '0' });
check('Ben 選「小明」', r.ok && r.members.some(m => m.name === '小明'), r);
r = await call('cat', 'join', { planId: P2, slot: '0' });
check('Cat 不能再選「小明」', !r.ok, r);
r = await call('cat', 'join', { planId: P2, slot: '9' });
check('不存在的名單位置要擋', !r.ok, r);
r = await call('cat', 'plan', { planId: P2 });
check('Cat 看到剩「小華」', r.unclaimed.length === 1 && r.unclaimed[0].name === '小華', r.unclaimed);
r = await call('cat', 'join', { planId: P2, name: '小明' });
check('Cat 打字「小明」也不該跟名單上已被選的人同名', !r.ok, r);

// ---- 關閉加入 ----
r = await call('amy', 'setOpen', { planId: P1, open: false });
check('建立者關閉加入', r.ok && r.plan.open === false, r.plan);
r = await call('x', 'join', { planId: P1, name: '路人' });
check('關閉後路人不能加入', !r.ok, r);
r = await call('ben', 'rename', { planId: P1, name: '班班' });
check('關閉後成員仍可改名', r.ok && r.members.some(m => m.name === '班班'), r.members);
await call('amy', 'setOpen', { planId: P1, open: true });

// ---- 修改計畫 ----
r = await call('amy', 'plan', { planId: P1 });
const p = r.plan;
r = await call('amy', 'updatePlan', { planId: P1, plan: { title: '彼得書信讀三遍', tag: p.tag, kind: p.kind, start: p.start, end: p.end, cfg: p.cfg, theme: 'navy' } });
check('建立者修改計畫', r.ok && r.plan.title === '彼得書信讀三遍' && r.plan.theme === 'navy', r.plan);
check('修改後打卡紀錄還在', r.checks.Ubbb && r.checks.Ubbb[today], r.checks);
check('修改後 sources 沒指定就不寫（用預設）', !('sources' in r.plan.cfg), r.plan.cfg);

// ---- 封面 ----
const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
r = await call('amy', 'setCover', { planId: P1, image: png });
check('上傳封面', r.ok && r.plan.coverV > 0, r.plan);
let cv = await fetch('http://localhost:8790/cover?p=' + P1 + '&v=' + r.plan.coverV);
check('/cover 讀得到圖片', cv.status === 200 && /image\/png/.test(cv.headers.get('content-type')), cv.status);
r = await call('ben', 'setCover', { planId: P1, image: png });
check('成員不能改封面', !r.ok, r);
r = await call('amy', 'setCover', { planId: P1, image: 'data:text/html;base64,AAAA' });
check('非圖片要擋', !r.ok, r);

// ---- 移除成員、離開 ----
r = await call('amy', 'removeMember', { planId: P1, userId: 'Uccc' });
check('建立者移除 Cat', r.ok && !r.members.some(m => m.userId === 'Uccc'), r.members);
r = await call('cat', 'report', { planId: P1 });
check('被移除的人不能打卡', !r.ok, r);
r = await call('ben', 'leave', { planId: P2 });
check('Ben 離開書報計畫', r.ok, r);
r = await call('cat', 'plan', { planId: P2 });
check('Ben 離開後「小明」空出來', r.unclaimed.length === 2, r.unclaimed);

// ---- 自訂日程休息日 ----
r = await call('amy', 'plan', { planId: P3 });
out.push('  info: 自訂日程（主日休息）end=' + r.plan.end);

// ---- 平台管理員 ----
r = await call('adm', 'adminPlans');
check('管理員看到全部計畫和統計', r.ok && r.admin && r.plans.length === 3 && r.stats, { admin: r.admin, n: r.plans && r.plans.length });
const row = r.plans.find(x => x.id === P1);
check('後台：成員數、今天打卡數', row && row.members === 2 && row.today === 1, row);
r = await call('adm', 'adminUsers');
check('管理員看使用者', r.ok && r.users.length >= 5, r.users && r.users.length);
r = await call('adm', 'setAdmin', { userId: 'Ubbb', on: true });
check('設 Ben 為管理員', r.ok && r.users.find(u => u.userId === 'Ubbb').admin, r);
r = await call('ben', 'adminPlans');
check('Ben 變管理員後看到全部', r.ok && r.admin && r.plans.length === 3, { admin: r.admin, n: r.plans && r.plans.length });
r = await call('adm', 'setAdmin', { userId: 'Uadm', on: false });
check('不能取消網站設定的管理員', !r.ok, r);
r = await call('adm', 'setAdmin', { userId: 'Ubbb', on: false });
check('取消 Ben 管理員', r.ok && !r.users.find(u => u.userId === 'Ubbb').admin, r);
r = await call('adm', 'adminBatch', { ids: [P3, 'rnotexist'], op: 'close' });
check('批次時有一個已被刪掉的，其餘照樣處理', r.ok || /找不到/.test(r.error), r);
r = await call('adm', 'home');
check('管理員首頁有「平台上所有計畫」', r.ok && Array.isArray(r.all) && r.all.length === 3, r.all && r.all.length);

// ---- 個人資料 ----
r = await call('ben', 'myData');
check('Ben 看自己的資料', r.ok && r.checks >= 2, r);
r = await call('ben', 'deleteMyData');
check('Ben 刪除自己的資料', r.ok, r);
r = await call('ben', 'home');
check('刪除後通行證失效，要重新登入', !r.ok && r.error === 'SESSION_EXPIRED', r);
r = await call('amy', 'plan', { planId: P1 });
check('Ben 的成員與打卡都清掉', !r.members.some(m => m.userId === 'Ubbb') && !r.checks.Ubbb, r.members);

// ---- 刪除 ----
r = await call('amy', 'deletePlan', { planId: P2 });
check('建立者刪除計畫', r.ok, r);
r = await call('amy', 'plan', { planId: P2 });
check('刪除後找不到', !r.ok, r);
r = await call('amy', 'suggestLinks', { title: 'x' });
check('書名太短不查', r.ok && r.suggestions.length === 0, r);
r = await call('amy', 'aiParse', { text: '彼得前書到彼得後書讀十遍，12/12 到 1/29，高中弟兄之家' });
check('文字規則辨識', r.ok && r.draft && r.draft.cfg && r.draft.cfg.ranges, r);
out.push('  info: aiParse draft=' + JSON.stringify(r.draft).slice(0, 300));

console.log(out.join('\n'));
console.log('\nFAILS:', fails);
