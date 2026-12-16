/* ============================================================
   共用：書卷、日程分段、進度統計（前端與 Cloudflare 後端共用同一份）
   build.sh 會把這個檔案同時放進 index.html 和 functions/api.js
   ============================================================ */

/** 聖經書卷：[全名, 恢復本簡稱, 章數] */
var BOOKS = [
  ['創世記', '創', 50], ['出埃及記', '出', 40], ['利未記', '利', 27], ['民數記', '民', 36], ['申命記', '申', 34],
  ['約書亞記', '書', 24], ['士師記', '士', 21], ['路得記', '得', 4], ['撒母耳記上', '撒上', 31], ['撒母耳記下', '撒下', 24],
  ['列王紀上', '王上', 22], ['列王紀下', '王下', 25], ['歷代志上', '代上', 29], ['歷代志下', '代下', 36], ['以斯拉記', '拉', 10],
  ['尼希米記', '尼', 13], ['以斯帖記', '斯', 10], ['約伯記', '伯', 42], ['詩篇', '詩', 150], ['箴言', '箴', 31],
  ['傳道書', '傳', 12], ['雅歌', '歌', 8], ['以賽亞書', '賽', 66], ['耶利米書', '耶', 52], ['耶利米哀歌', '哀', 5],
  ['以西結書', '結', 48], ['但以理書', '但', 12], ['何西阿書', '何', 14], ['約珥書', '珥', 3], ['阿摩司書', '摩', 9],
  ['俄巴底亞書', '俄', 1], ['約拿書', '拿', 4], ['彌迦書', '彌', 7], ['那鴻書', '鴻', 3], ['哈巴谷書', '哈', 3],
  ['西番雅書', '番', 3], ['哈該書', '該', 2], ['撒迦利亞書', '亞', 14], ['瑪拉基書', '瑪', 4],
  ['馬太福音', '太', 28], ['馬可福音', '可', 16], ['路加福音', '路', 24], ['約翰福音', '約', 21], ['使徒行傳', '徒', 28],
  ['羅馬書', '羅', 16], ['哥林多前書', '林前', 16], ['哥林多後書', '林後', 13], ['加拉太書', '加', 6], ['以弗所書', '弗', 6],
  ['腓立比書', '腓', 4], ['歌羅西書', '西', 4], ['帖撒羅尼迦前書', '帖前', 5], ['帖撒羅尼迦後書', '帖後', 3], ['提摩太前書', '提前', 6],
  ['提摩太後書', '提後', 4], ['提多書', '多', 3], ['腓利門書', '門', 1], ['希伯來書', '來', 13], ['雅各書', '雅', 5],
  ['彼得前書', '彼前', 5], ['彼得後書', '彼後', 3], ['約翰一書', '約壹', 5], ['約翰二書', '約貳', 1], ['約翰三書', '約參', 1],
  ['猶大書', '猶', 1], ['啟示錄', '啟', 22]
];
var NT_START = 39;

/* ---------- 日期（一律用 yyyy-MM-dd 字串，避免時區問題） ---------- */
function rtD(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; }
function rtS(d) { return d.toISOString().slice(0, 10); }
function rtAdd(s, n) { var d = rtD(s); d.setUTCDate(d.getUTCDate() + n); return rtS(d); }
function rtDiff(a, b) { return Math.round((rtD(b) - rtD(a)) / 864e5); }
function rtWd(s) { return rtD(s).getUTCDay(); }
function rtMd(s) { var d = rtD(s); return d ? (d.getUTCMonth() + 1) + '/' + d.getUTCDate() : ''; }
var RT_WD = '日一二三四五六';
function rtWdName(s) { return RT_WD.charAt(rtWd(s)); }

/* ---------- 讀的單位：聖經一章、書報一篇、自訂一天 ---------- */
/** 聖經範圍 ranges: [{ from:[書, 章], to:[書, 章] }]（書從 0 開始，章從 1 開始） */
function bibleUnits(ranges) {
  var out = [];
  (ranges || []).forEach(function (r) {
    if (!r || !r.from || !r.to) return;
    var b = +r.from[0], c = +r.from[1], b2 = +r.to[0], c2 = +r.to[1];
    if (!(b >= 0 && b < 66 && b2 >= 0 && b2 < 66)) return;
    if (b2 < b || (b2 === b && c2 < c)) { var tb = b, tc = c; b = b2; c = c2; b2 = tb; c2 = tc; }
    c = Math.max(1, Math.min(c, BOOKS[b][2])); c2 = Math.max(1, Math.min(c2, BOOKS[b2][2]));
    for (var x = b; x <= b2; x++) {
      var s = x === b ? c : 1, e = x === b2 ? c2 : BOOKS[x][2];
      for (var y = s; y <= e; y++) out.push({ b: x, c: y });
    }
  });
  return out;
}
function rangeLabel(r) {
  if (!r || !r.from || !r.to) return '';
  var b = +r.from[0], c = +r.from[1], b2 = +r.to[0], c2 = +r.to[1];
  if (b === b2) {
    if (c === 1 && c2 === BOOKS[b][2]) return BOOKS[b][0];
    return BOOKS[b][1] + ' ' + (c === c2 ? c : c + '–' + c2);
  }
  var whole = c === 1 && c2 === BOOKS[b2][2];
  if (whole) return BOOKS[b][1] + '～' + BOOKS[b2][1];
  return BOOKS[b][1] + ' ' + c + '～' + BOOKS[b2][1] + ' ' + c2;
}
function planScope(plan) {
  var cfg = plan.cfg || {};
  if (plan.kind === 'bible') return (cfg.ranges || []).map(rangeLabel).join('、');
  if (plan.kind === 'book') return cfg.book || (cfg.items || []).length + ' 篇';
  return (cfg.days || []).length + ' 天的內容';
}
function unitList(plan) {
  var cfg = plan.cfg || {};
  if (plan.kind === 'bible') return bibleUnits(cfg.ranges);
  if (plan.kind === 'book') return (cfg.items || []).map(function (it, i) { return { i: i, t: it.t || ('第 ' + (i + 1) + ' 篇'), u: it.u || '' }; });
  return (cfg.days || []).map(function (t, i) { return { i: i, t: String(t || '') }; });
}
function passesOf(plan) { return plan.kind === 'custom' ? 1 : Math.max(1, Math.min(100, +((plan.cfg || {}).passes) || 1)); }

/** 讀經的日子（跳過休息日） */
function readingDates(start, end, rest, limit) {
  var out = [], d = start, guard = 0;
  rest = rest || [];
  while (guard++ < 3700) {
    if (end && d > end) break;
    if (rest.indexOf(rtWd(d)) < 0) out.push(d);
    if (limit && out.length >= limit) break;
    d = rtAdd(d, 1);
  }
  return out;
}

/** 一天的標題：聖經「彼後 1-2」、跨書卷「彼前 5、彼後 1」；書報列出篇名 */
function sliceLabel(kind, units) {
  if (!units.length) return '';
  if (kind === 'bible') {
    var parts = [], cur = null;
    units.forEach(function (u) {
      if (cur && cur.b === u.b && u.c === cur.e + 1) cur.e = u.c;
      else { cur = { b: u.b, s: u.c, e: u.c }; parts.push(cur); }
    });
    return parts.map(function (p) { return BOOKS[p.b][1] + ' ' + (p.s === p.e ? p.s : p.s + '-' + p.e); }).join('、');
  }
  var t = units.map(function (u) { return u.t; });
  return t.length > 3 ? t.slice(0, 2).join('、') + ' 等 ' + t.length + ' 篇' : t.join('、');
}

/**
 * 產生日程：[{ i, date, label, pass, pass2, n, links }]
 * pace = 'period'（開始～結束日平均分配）或 'perDay'（每天固定讀幾章／幾篇，結束日自動算）
 */
function buildSchedule(plan) {
  var cfg = plan.cfg || {}, kind = plan.kind, rest = cfg.rest || [];
  if (!plan.start) return [];
  if (kind === 'custom') {
    var lines = (cfg.days || []).filter(function (x) { return String(x).trim(); });
    var dd = readingDates(plan.start, '', rest, lines.length);
    return dd.map(function (date, i) { return { i: i, date: date, label: String(lines[i]).trim(), pass: 1, pass2: 1, n: 1, links: [] }; });
  }
  var base = unitList(plan), P = passesOf(plan), units = [];
  for (var p = 1; p <= P; p++) base.forEach(function (u) { var x = {}; for (var k in u) x[k] = u[k]; x.p = p; units.push(x); });
  var U = units.length;
  if (!U) return [];
  var dates;
  if (cfg.pace === 'perDay') {
    var per = Math.max(1, Math.min(200, +cfg.perDay || 1));
    dates = readingDates(plan.start, '', rest, Math.ceil(U / per));
  } else {
    dates = plan.end && plan.end >= plan.start ? readingDates(plan.start, plan.end, rest) : [plan.start];
  }
  var D = dates.length || 1, out = [], slices = [];
  if (cfg.pace === 'perDay') {
    var pd = Math.max(1, +cfg.perDay || 1);
    for (var i = 0; i < D; i++) slices.push({ s: units.slice(i * pd, Math.min(U, i * pd + pd)), n: 0 });
  } else if (P > 1 && D >= P) {
    // 遍數多時，每一遍分到整數天，讓每天只讀同一遍（「第 3 遍」比「第 2–3 遍」清楚）
    var B = base.length;
    for (var k = 0; k < P; k++) {
      var dk = Math.floor((k + 1) * D / P) - Math.floor(k * D / P), pu = units.slice(k * B, (k + 1) * B);
      for (var j = 0; j < dk; j++) {
        if (B >= dk) slices.push({ s: pu.slice(Math.floor(j * B / dk), Math.floor((j + 1) * B / dk)), n: 0 });
        else slices.push({ s: [pu[Math.floor(j * B / dk)]], n: B / dk });
      }
    }
  } else {
    for (var i2 = 0; i2 < D; i2++) {
      if (U >= D) slices.push({ s: units.slice(Math.floor(i2 * U / D), Math.floor((i2 + 1) * U / D)), n: 0 });
      else slices.push({ s: [units[Math.floor(i2 * U / D)]], n: U / D });
    }
  }
  slices.forEach(function (x, i) {
    var sl = x.s;
    if (!sl.length) return;
    out.push({
      i: out.length, date: dates[i], label: sliceLabel(kind, sl), pass: sl[0].p, pass2: sl[sl.length - 1].p,
      n: x.n || sl.length,
      links: kind === 'book' ? sl.filter(function (u) { return u.u; }).map(function (u) { return { t: u.t, u: u.u }; }) : []
    });
  });
  return out;
}
function passLabel(day, plan) {
  if (!day || passesOf(plan) <= 1) return '';
  return day.pass === day.pass2 ? '第 ' + day.pass + ' 遍' : '第 ' + day.pass + '–' + day.pass2 + ' 遍';
}
function scheduleEnd(sched, plan) { return sched.length ? sched[sched.length - 1].date : plan.end || plan.start; }

/* ---------- 進度 ---------- */
/**
 * checks: { userId: { 'yyyy-MM-dd': { late: bool, at: '時間' } } }
 * 回傳我的進度：連續天數、已讀天數、讀完遍數、補讀清單、徽章
 */
function personalStats(plan, sched, checks, uid, today) {
  var mine = (checks && checks[uid]) || {}, P = passesOf(plan);
  var total = 0, doneUnits = 0, done = 0, missed = [], todayDay = null;
  sched.forEach(function (d) {
    total += d.n;
    if (mine[d.date]) { done++; doneUnits += d.n; }
    else if (d.date < today) missed.push(d);
    if (d.date === today) todayDay = d;
  });
  var streak = 0, best = 0, run = 0;
  sched.forEach(function (d) {
    if (d.date > today) return;
    var c = mine[d.date];
    if (c && !c.late) { run++; if (run > best) best = run; }
    else if (d.date < today) run = 0;
  });
  // 目前連續：從今天（今天還沒讀就從前一天）往回數
  for (var i = sched.length - 1; i >= 0; i--) {
    var d2 = sched[i];
    if (d2.date > today) continue;
    var c2 = mine[d2.date];
    if (d2.date === today && !c2) continue;
    if (c2 && !c2.late) streak++; else break;
  }
  var perPass = total / P;
  var passes = perPass ? Math.min(P, Math.floor((doneUnits + 1e-6) / perPass)) : 0;
  var pct = total ? Math.round(doneUnits / total * 100) : 0;
  var badges = [
    { icon: '🌱', name: '第一次打卡', got: done >= 1 },
    { icon: '🔥', name: '連續 7 天', got: best >= 7 },
    { icon: '⭐', name: '連續 21 天', got: best >= 21 },
    { icon: '📖', name: P > 1 ? '讀完第 1 遍' : '讀完一半', got: P > 1 ? passes >= 1 : pct >= 50 },
    { icon: '🏔️', name: P > 1 ? '讀完一半遍數' : '讀完 80%', got: P > 1 ? passes >= Math.ceil(P / 2) : pct >= 80 },
    { icon: '🏆', name: '全部讀完', got: done >= sched.length && sched.length > 0 }
  ];
  return { todayDay: todayDay, todayDone: !!(todayDay && mine[todayDay.date]), done: done, days: sched.length, streak: streak, best: best, passes: passes, passTotal: P, pct: pct, missed: missed, badges: badges };
}

/**
 * 群組今天的情形：誰讀完了（依打卡先後）、誰還在路上、全員連續到齊天數
 * members: [{ userId, name, joined:'yyyy-MM-dd' }]
 */
function todayBoard(plan, sched, checks, members, today) {
  var day = null;
  sched.forEach(function (d) { if (d.date === today) day = d; });
  var done = [], left = [];
  members.forEach(function (m) {
    var c = checks[m.userId] && day && checks[m.userId][day.date];
    if (c) done.push({ userId: m.userId, name: m.name, at: c.at || '' }); else left.push({ userId: m.userId, name: m.name });
  });
  done.sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); });
  var groupStreak = 0;
  if (members.length) {
    for (var i = sched.length - 1; i >= 0; i--) {
      var d = sched[i];
      if (d.date > today) continue;
      var who = members.filter(function (m) { return !m.joined || m.joined <= d.date; });
      if (!who.length) break;
      var all = who.every(function (m) { var c = checks[m.userId] && checks[m.userId][d.date]; return c && !c.late; });
      if (d.date === today && !all) continue;
      if (all) groupStreak++; else break;
    }
  }
  return { day: day, done: done, left: left, total: members.length, groupStreak: groupStreak };
}

/** 一週（週一～主日）表格 */
function weekGrid(plan, sched, checks, members, cursor, today) {
  var wd = rtWd(cursor), from = rtAdd(cursor, -((wd + 6) % 7)), days = [];
  for (var i = 0; i < 7; i++) days.push(rtAdd(from, i));
  var byDate = {};
  sched.forEach(function (d) { byDate[d.date] = d; });
  var rows = members.map(function (m) {
    var mine = checks[m.userId] || {};
    return {
      userId: m.userId, name: m.name, cells: days.map(function (date) {
        if (!byDate[date]) return 'rest';
        var c = mine[date];
        if (c) return c.late ? 'late' : 'done';
        if (date < today) return 'missing';
        if (date === today) return 'today';
        return 'future';
      })
    };
  });
  var first = sched.length ? sched[0].date : today, last = sched.length ? sched[sched.length - 1].date : today;
  return { from: from, to: days[6], days: days, rows: rows, hasPrev: from > first, hasNext: days[6] < last, byDate: byDate };
}
