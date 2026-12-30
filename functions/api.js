/* 由 build.sh 產生：請改 src/shared.js、src/api.js */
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
/** 英文：[OSIS 代碼（原文聖經網頁用）, 全名, 恢復本英文簡稱] */
var BOOKS_EN = [
  ['Gen', 'Genesis', 'Gen.'],
  ['Exod', 'Exodus', 'Exo.'],
  ['Lev', 'Leviticus', 'Lev.'],
  ['Num', 'Numbers', 'Num.'],
  ['Deut', 'Deuteronomy', 'Deut.'],
  ['Josh', 'Joshua', 'Josh.'],
  ['Judg', 'Judges', 'Judg.'],
  ['Ruth', 'Ruth', 'Ruth'],
  ['1Sam', '1 Samuel', '1 Sam.'],
  ['2Sam', '2 Samuel', '2 Sam.'],
  ['1Kgs', '1 Kings', '1 Kings'],
  ['2Kgs', '2 Kings', '2 Kings'],
  ['1Chr', '1 Chronicles', '1 Chron.'],
  ['2Chr', '2 Chronicles', '2 Chron.'],
  ['Ezra', 'Ezra', 'Ezra'],
  ['Neh', 'Nehemiah', 'Neh.'],
  ['Esth', 'Esther', 'Esth.'],
  ['Job', 'Job', 'Job'],
  ['Ps', 'Psalms', 'Psa.'],
  ['Prov', 'Proverbs', 'Prov.'],
  ['Eccl', 'Ecclesiastes', 'Eccl.'],
  ['Song', 'Song of Songs', 'S.S.'],
  ['Isa', 'Isaiah', 'Isa.'],
  ['Jer', 'Jeremiah', 'Jer.'],
  ['Lam', 'Lamentations', 'Lam.'],
  ['Ezek', 'Ezekiel', 'Ezek.'],
  ['Dan', 'Daniel', 'Dan.'],
  ['Hos', 'Hosea', 'Hosea'],
  ['Joel', 'Joel', 'Joel'],
  ['Amos', 'Amos', 'Amos'],
  ['Obad', 'Obadiah', 'Obad.'],
  ['Jonah', 'Jonah', 'Jonah'],
  ['Mic', 'Micah', 'Micah'],
  ['Nah', 'Nahum', 'Nahum'],
  ['Hab', 'Habakkuk', 'Hab.'],
  ['Zeph', 'Zephaniah', 'Zeph.'],
  ['Hag', 'Haggai', 'Hag.'],
  ['Zech', 'Zechariah', 'Zech.'],
  ['Mal', 'Malachi', 'Mal.'],
  ['Matt', 'Matthew', 'Matt.'],
  ['Mark', 'Mark', 'Mark'],
  ['Luke', 'Luke', 'Luke'],
  ['John', 'John', 'John'],
  ['Acts', 'Acts', 'Acts'],
  ['Rom', 'Romans', 'Rom.'],
  ['1Cor', '1 Corinthians', '1 Cor.'],
  ['2Cor', '2 Corinthians', '2 Cor.'],
  ['Gal', 'Galatians', 'Gal.'],
  ['Eph', 'Ephesians', 'Eph.'],
  ['Phil', 'Philippians', 'Phil.'],
  ['Col', 'Colossians', 'Col.'],
  ['1Thess', '1 Thessalonians', '1 Thes.'],
  ['2Thess', '2 Thessalonians', '2 Thes.'],
  ['1Tim', '1 Timothy', '1 Tim.'],
  ['2Tim', '2 Timothy', '2 Tim.'],
  ['Titus', 'Titus', 'Titus'],
  ['Phlm', 'Philemon', 'Philem.'],
  ['Heb', 'Hebrews', 'Heb.'],
  ['Jas', 'James', 'James'],
  ['1Pet', '1 Peter', '1 Pet.'],
  ['2Pet', '2 Peter', '2 Pet.'],
  ['1John', '1 John', '1 John'],
  ['2John', '2 John', '2 John'],
  ['3John', '3 John', '3 John'],
  ['Jude', 'Jude', 'Jude'],
  ['Rev', 'Revelation', 'Rev.']
];

/* ---------- 語言：前端依使用者切換（RT_LANG = 'en'），後端一律中文 ---------- */
var RT_LANG = 'zh';
function rtL(zh, en) { return RT_LANG === 'en' ? en : zh; }
function bookShort(i) { return RT_LANG === 'en' ? BOOKS_EN[i][2] : BOOKS[i][1]; }
function bookFull(i) { return RT_LANG === 'en' ? BOOKS_EN[i][1] : BOOKS[i][0]; }
/** 原文聖經網頁的經文連結 */
function bibleLink(b, c) { return 'https://interlinear-bible-bcq.pages.dev/#' + BOOKS_EN[b][0] + '.' + c; }

/* ---------- 日期（一律用 yyyy-MM-dd 字串，避免時區問題） ---------- */
function rtD(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; }
function rtS(d) { return d.toISOString().slice(0, 10); }
function rtAdd(s, n) { var d = rtD(s); d.setUTCDate(d.getUTCDate() + n); return rtS(d); }
function rtDiff(a, b) { return Math.round((rtD(b) - rtD(a)) / 864e5); }
function rtWd(s) { return rtD(s).getUTCDay(); }
function rtMd(s) { var d = rtD(s); return d ? (d.getUTCMonth() + 1) + '/' + d.getUTCDate() : ''; }
var RT_WD = '日一二三四五六', RT_WD_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function rtWdName(s) { return RT_LANG === 'en' ? RT_WD_EN[rtWd(s)] : RT_WD.charAt(rtWd(s)); }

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
    if (c === 1 && c2 === BOOKS[b][2]) return bookFull(b);
    return bookShort(b) + ' ' + (c === c2 ? c : c + '–' + c2);
  }
  var whole = c === 1 && c2 === BOOKS[b2][2];
  if (whole) return bookShort(b) + rtL('～', ' – ') + bookShort(b2);
  return bookShort(b) + ' ' + c + rtL('～', ' – ') + bookShort(b2) + ' ' + c2;
}
function planScope(plan) {
  var cfg = plan.cfg || {};
  if (plan.kind === 'bible') return (cfg.ranges || []).map(rangeLabel).join(rtL('、', '; '));
  if (plan.kind === 'book') return cfg.book || (cfg.items || []).length + rtL(' 篇', ' readings');
  return (cfg.days || []).length + rtL(' 天的內容', ' days of readings');
}
function unitList(plan) {
  var cfg = plan.cfg || {};
  if (plan.kind === 'bible') return bibleUnits(cfg.ranges);
  if (plan.kind === 'book') return (cfg.items || []).map(function (it, i) { return { i: i, t: it.t || rtL('第 ' + (i + 1) + ' 篇', 'Reading ' + (i + 1)), u: it.u || '' }; });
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
    return parts.map(function (p) { return bookShort(p.b) + ' ' + (p.s === p.e ? p.s : p.s + '-' + p.e); }).join(rtL('、', '; '));
  }
  var t = units.map(function (u) { return u.t; });
  return t.length > 3 ? t.slice(0, 2).join(rtL('、', '; ')) + rtL(' 等 ' + t.length + ' 篇', ' and ' + (t.length - 2) + ' more') : t.join(rtL('、', '; '));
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
    // 每天的內容裏寫了經文（例如「彼前1–3、彼後1」）：認出章節，當天就能直接連到那幾章
    return dd.map(function (date, i) { var t = String(lines[i]).trim(); return { i: i, date: date, label: t, pass: 1, pass2: 1, n: 1, links: [], bc: textChapters(t) }; });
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
    dates = plan.end && plan.end >= plan.start ? readingDates(plan.start, plan.end, rest) : readingDates(plan.start, '', rest, 1);
  }
  if (!dates.length) return []; // 期間裡每天都是休息日
  var D = dates.length, out = [], slices = [];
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
      links: kind === 'book' ? sl.filter(function (u) { return u.u; }).map(function (u) { return { t: u.t, u: u.u }; }) : [],
      bc: kind === 'bible' ? sl.slice(0, 40).map(function (u) { return [u.b, u.c]; }) : [],
      ti: kind === 'book' ? sl.slice(0, 20).map(function (u) { return [u.i, u.t, u.u || '']; }) : []
    });
  });
  return out;
}
function passLabel(day, plan) {
  if (!day || passesOf(plan) <= 1) return '';
  return day.pass === day.pass2 ? rtL('第 ' + day.pass + ' 遍', 'Pass ' + day.pass) : rtL('第 ' + day.pass + '–' + day.pass2 + ' 遍', 'Passes ' + day.pass + '–' + day.pass2);
}
function scheduleEnd(sched, plan) { return sched.length ? sched[sched.length - 1].date : plan.end || plan.start; }

/* ---------- 進度 ---------- */
/**
 * checks: { userId: { 'yyyy-MM-dd': { late: bool, at: '時間' } } }
 * 回傳我的進度：連續天數、已讀天數、讀完遍數、補讀清單、徽章
 */
function personalStats(plan, sched, checks, uid, today) {
  var mine = (checks && checks[uid]) || {}, P = passesOf(plan);
  var total = 0, doneUnits = 0, done = 0, missed = [], todayDay = null, passTot = [], passDone = [];
  sched.forEach(function (d) {
    total += d.n;
    // 每一遍各自算：只讀了第 2 遍的日子，不會被當成讀完第 1 遍
    var span = (d.pass2 || d.pass || 1) - (d.pass || 1) + 1;
    for (var q = d.pass || 1; q <= (d.pass2 || d.pass || 1); q++) { passTot[q] = (passTot[q] || 0) + d.n / span; if (mine[d.date]) passDone[q] = (passDone[q] || 0) + d.n / span; }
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
  var passes = 0;
  for (var q2 = 1; q2 <= P; q2++) if (passTot[q2] && (passDone[q2] || 0) >= passTot[q2] - 1e-6) passes++;
  var pct = total ? Math.round(doneUnits / total * 100) : 0;
  var badges = [
    { icon: '🌱', name: rtL('第一次打卡', 'First check-in'), got: done >= 1 },
    { icon: '🔥', name: rtL('連續 7 天', '7-day streak'), got: best >= 7 },
    { icon: '⭐', name: rtL('連續 21 天', '21-day streak'), got: best >= 21 },
    { icon: '📖', name: P > 1 ? rtL('讀完第 1 遍', 'First pass done') : rtL('讀完一半', 'Halfway'), got: P > 1 ? passes >= 1 : pct >= 50 },
    { icon: '🏔️', name: P > 1 ? rtL('讀完一半遍數', 'Half the passes') : rtL('讀完 80%', '80% done'), got: P > 1 ? passes >= Math.ceil(P / 2) : pct >= 80 },
    { icon: '🏆', name: rtL('全部讀完', 'All finished'), got: done >= sched.length && sched.length > 0 }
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

/* ---------- 快速建立：從一段文字辨識讀經資訊（不用 AI 的部分；AI 辨識不到的也用這個補） ---------- */
var CN_NUM = { '零': 0, '〇': 0, '一': 1, '二': 2, '兩': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
function cnToNum(s) {
  s = String(s || '').trim();
  if (/^\d+$/.test(s)) return +s;
  var n = 0, cur = 0, any = false;
  for (var i = 0; i < s.length; i++) {
    var ch = s.charAt(i);
    if (ch in CN_NUM) { cur = CN_NUM[ch]; any = true; }
    else if (ch === '十') { n += (cur || 1) * 10; cur = 0; any = true; }
    else if (ch === '百') { n += (cur || 1) * 100; cur = 0; any = true; }
    else return NaN;
  }
  return any ? n + cur : NaN;
}
/** 書卷名稱（全名、簡稱、常見寫法）→ 索引 */
function bookIndexOfName(name) {
  name = String(name || '').replace(/\s/g, '');
  if (!name) return -1;
  var alias = { '彼得前': 59, '彼得後': 60, '約翰一': 61, '約翰二': 62, '約翰三': 63, '約一': 61, '約二': 62, '約三': 63, '帖前': 51, '帖後': 52, '詩': 18, '詩篇': 18, '啟示': 65 };
  if (name in alias) return alias[name];
  for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i][0] === name || BOOKS[i][1] === name) return i;
  for (var j = 0; j < BOOKS.length; j++) if (BOOKS[j][0].replace(/[書記篇言歌音傳]$/, '') === name) return j;
  var low = name.toLowerCase().replace(/\./g, '');
  for (var k = 0; k < BOOKS_EN.length; k++) {
    var e = BOOKS_EN[k];
    if (e[0].toLowerCase() === low || e[1].toLowerCase().replace(/\s/g, '') === low || e[2].toLowerCase().replace(/[\s.]/g, '') === low) return k;
  }
  if (low === 'psalm' || low === 'ps') return 18;
  return -1;
}
var RT_NUM = '(\\d+|[一二三四五六七八九十百兩〇零]+)';
/** 找出文字裡的聖經範圍：全名任何地方都算；一個字的簡稱要接著數字才算（避免「書報」「可以」被當成書卷） */
function textChapters(text) {
  var out = [];
  findBibleRanges(text).forEach(function (r) {
    var a = r.from, b = r.to;
    if (b[0] < a[0] || (b[0] === a[0] && b[1] < a[1])) { var x = a; a = b; b = x; }
    for (var bk = a[0]; bk <= b[0] && out.length < 30; bk++) for (var c = bk === a[0] ? a[1] : 1; c <= (bk === b[0] ? b[1] : BOOKS[bk][2]) && out.length < 30; c++) out.push([bk, c]);
  });
  return out;
}
function findBibleRanges(text) {
  var t = String(text || '').replace(/[：:]\s*\d+/g, ''), out = [];
  var specials = [
    [/彼得前後書|彼前後/, [[59, 1, 60, 3]]], [/約翰[一二三壹貳參]{2,3}書|約翰書信/, [[61, 1, 63, 1]]], [/帖撒羅尼迦前後書|帖前後/, [[51, 1, 52, 3]]],
    [/提摩太前後書|提前後/, [[53, 1, 54, 4]]], [/哥林多前後書|林前後/, [[45, 1, 46, 13]]], [/撒母耳記上下/, [[8, 1, 9, 24]]], [/列王紀上下/, [[10, 1, 11, 25]]], [/歷代志上下/, [[12, 1, 13, 36]]],
    [/四福音/, [[39, 1, 42, 21]]], [/保羅書信/, [[44, 1, 56, 1]]], [/全本聖經|整本聖經|全聖經/, [[0, 1, 65, 22]]], [/(?:^|[^約])新約(?!聖經的)/, [[39, 1, 65, 22]]], [/舊約/, [[0, 1, 38, 4]]],
  ];
  specials.forEach(function (sp) { if (sp[0].test(t)) { sp[1].forEach(function (r) { out.push({ from: [r[0], r[1]], to: [r[2], r[3]] }); }); t = t.replace(sp[0], ' '); } });
  var names = [];
  BOOKS.forEach(function (b, i) { names.push([b[0], i, true]); if (b[1].length >= 2) names.push([b[1], i, true]); else names.push([b[1], i, false]); });
  var amb = ['Job', 'Mark', 'Luke', 'John', 'Acts', 'Amos', 'Jude', 'Ruth', 'Joel', 'James', 'Titus', 'Numbers', 'Judges', 'Ezra', 'Daniel', 'Micah', 'Jonah', 'Hosea', 'Nahum', 'Esther'];
  BOOKS_EN.forEach(function (e, i) { names.push([e[1], i, amb.indexOf(e[1]) < 0]); if (e[2] !== e[1]) names.push([e[2], i, false]); });
  names.sort(function (a, b) { return b[0].length - a[0].length; });
  var alt = names.map(function (n) { return n[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|');
  var re = new RegExp('(?<![A-Za-z])(' + alt + ')\\s*(?:第\\s*)?' + RT_NUM + '?\\s*(?:章)?(?:\\s*[-–—～~至到]\\s*(' + alt + ')?\\s*(?:第\\s*)?' + RT_NUM + '?\\s*章?)?(?![A-Za-z])', 'gi');
  var m;
  while ((m = re.exec(t))) {
    var n1 = names.filter(function (n) { return n[0].toLowerCase() === m[1].toLowerCase(); })[0], b1 = n1[1];
    if (!n1[2] && !m[2]) continue; // 一個字的簡稱沒接數字：不算
    var c1 = m[2] ? cnToNum(m[2]) : 1, b2 = m[3] ? bookIndexOfName(m[3]) : b1, c2;
    if (m[4]) c2 = cnToNum(m[4]); else if (m[3]) c2 = BOOKS[b2][2]; else c2 = m[2] ? c1 : BOOKS[b1][2];
    if (!(c1 >= 1)) c1 = 1; if (!(c2 >= 1)) c2 = BOOKS[b2][2];
    out.push({ from: [b1, Math.min(c1, BOOKS[b1][2])], to: [b2, Math.min(c2, BOOKS[b2][2])] });
  }
  return out;
}
/** 日期：12/12、12月12日、2027/1/29；沒寫年份就用最接近今天的那一年 */
function findDates(text, today) {
  var out = [], re = /(?:(\d{4})\s*[\/.年-]\s*)?(\d{1,2})\s*[\/.月]\s*(\d{1,2})\s*(?:日|號)?/g, m, y0 = +today.slice(0, 4);
  while ((m = re.exec(String(text || '')))) {
    var mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) continue;
    var y = m[1] ? +m[1] : y0, s = y + '-' + (mo < 10 ? '0' : '') + mo + '-' + (d < 10 ? '0' : '') + d;
    if (!m[1] && rtDiff(today, s) < -180) s = (y + 1) + s.slice(4);
    if (out.length && !m[1] && s < out[out.length - 1]) s = (+s.slice(0, 4) + 1) + s.slice(4);
    out.push(s);
  }
  return out;
}
/** 回傳表單用的草稿（只放辨識到的欄位） */
function parsePlanText(text, today) {
  var t = String(text || ''), d = { cfg: {} };
  // 先拿掉時間和日期，免得「約 3-5 分鐘」被當成約翰福音 3-5 章
  var clean = t.replace(/(?:每天|每日)?\s*(?:約|大約)?\s*\d+\s*(?:[-–~～至]\s*\d+\s*)?(?:分鐘|min(?:ute)?s?\b)/gi, ' ').replace(/\d+\s*(?:chapters?|readings?|messages?)\s*(?:a|per|each)\s*day/gi, ' ').replace(/(?:\d{4}\s*[\/.年-]\s*)?\d{1,2}\s*[\/.月]\s*\d{1,2}\s*(?:日|號)?/g, ' ');
  var ranges = findBibleRanges(clean);
  if (ranges.length) { d.kind = 'bible'; d.cfg.ranges = ranges; }
  var pm = new RegExp(RT_NUM + '\\s*[遍次]').exec(t) || /(\d+)\s*(?:times|passes)\b/i.exec(t);
  if (pm) { var p = cnToNum(pm[1]); if (p >= 1 && p <= 100) d.cfg.passes = p; }
  else if (/\b(twice)\b/i.test(t)) d.cfg.passes = 2;
  var per = new RegExp('每(?:天|日)\\s*(?:讀)?\\s*' + RT_NUM + '\\s*([章篇])').exec(t);
  var perEn = /(\d+)\s*(chapters?|readings?|messages?)\s*(?:a|per|each)\s*day/i.exec(t);
  if (!per && perEn) per = [perEn[0], perEn[1], /^ch/i.test(perEn[2]) ? '章' : '篇'];
  if (per) { d.cfg.pace = 'perDay'; d.cfg.perDay = cnToNum(per[1]) || 1; if (per[2] === '篇' && !ranges.length) d.kind = 'book'; }
  var ds = findDates(t, today);
  if (ds[0]) d.start = ds[0];
  if (ds[1]) d.end = ds[1];
  var rest = [], wd = { '日': 0, '天': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6 };
  var rr = /(主日|週[日一二三四五六]|星期[日天一二三四五六]|禮拜[日天一二三四五六])\s*(?:休息|不讀|停)/g, mm;
  while ((mm = rr.exec(t))) rest.push(mm[1] === '主日' ? 0 : wd[mm[1].slice(-1)]);
  if (/(?:rest|no reading|off)\s+on\s+(?:the\s+)?(?:sundays?|lord'?s\s*days?)/i.test(t)) rest.push(0);
  if (/(?:rest|no reading|off)\s+on\s+saturdays?/i.test(t)) rest.push(6);
  if (rest.length) d.cfg.rest = rest;
  var mn = /(?:每天|每日)?\s*(?:約|大約)?\s*(\d+\s*(?:[-–~～至]\s*\d+\s*)?分鐘)/.exec(t); if (mn) d.minutes = mn[1].replace(/\s/g, '').replace(/[-~～至]/, '–');
  var mnEn = /(\d+\s*(?:[-–~]\s*\d+\s*)?)(?:min(?:ute)?s?)\b/i.exec(t); if (!mn && mnEn) d.minutes = mnEn[1].replace(/\s/g, '').replace(/[-~]/, '–') + ' min';
  return d;
}

/* ---------- 參考連結：建立者勾選，每天的打卡頁自動指向當天的進度 ---------- */
/** bibleread.online（英文恢復本＋註解）的書卷網址代稱 */
var RV_SLUGS = 'genesis,exodus,leviticus,numbers,deuteronomy,joshua,judges,ruth,first-samuel,second-samuel,first-kings,second-kings,first-chronicles,second-chronicles,ezra,nehemiah,esther,job,psalms,proverbs,ecclesiastes,song-of-songs,isaiah,jeremiah,lamentations,ezekiel,daniel,hosea,joel,amos,obadiah,jonah,micah,nahum,habakkuk,zephaniah,haggai,zechariah,malachi,the-gospel-according-to-matthew,the-gospel-according-to-mark,the-gospel-according-to-luke,the-gospel-according-to-john,the-acts-of-the-apostles,the-epistle-of-paul-to-the-romans,the-first-epistle-of-paul-to-the-corinthians,the-second-epistle-of-paul-to-the-corinthians,the-epistle-of-paul-to-the-galatians,the-epistle-of-paul-to-the-ephesians,the-epistle-of-paul-to-the-philippians,the-epistle-of-paul-to-the-colossians,the-first-epistle-of-paul-to-the-thessalonians,the-second-epistle-of-paul-to-the-thessalonians,the-first-epistle-of-paul-to-timothy,the-second-epistle-of-paul-to-timothy,the-epistle-of-paul-to-titus,the-epistle-of-paul-to-philemon,the-epistle-to-the-hebrews,the-epistle-of-james,the-first-epistle-of-peter,the-second-epistle-of-peter,the-first-epistle-of-john,the-second-epistle-of-john,the-third-epistle-of-john,the-epistle-of-jude,revelation'.split(',');
function pad2(n) { return (n < 10 ? '0' : '') + n; }
/**
 * per：chapter＝每一章一個連結（指到當天的章）、book＝每卷書一個連結、site＝固定網址
 * for：bible 聖經計畫可選、book 書報計畫可選、all 都可選
 */
var SOURCES = [
  { id: 'twgbr', per: 'chapter', for: 'bible', icon: '📖', zh: '聖經恢復本', en: 'Recovery Version (Chinese)', site: 'line.twgbr.org',
    url: function (b, c) { return 'https://line.twgbr.org/recoveryversion/bible/' + pad2(b + 1) + '.html#C' + c + BOOKS_EN[b][0]; } },
  { id: 'lifestudy', per: 'book', for: 'bible', icon: '📗', zh: '生命讀經', en: 'Life-study (Chinese)', site: 'line.twgbr.org/life-study',
    url: function (b) { return 'https://line.twgbr.org/life-study/' + (b + 1) + '.html'; } },
  { id: 'rven', per: 'chapter', for: 'bible', icon: '📘', zh: '英文恢復本＋註解', en: 'Recovery Version + footnotes', site: 'bibleread.online',
    url: function (b, c) { return 'https://bibleread.online/bible/' + RV_SLUGS[b] + '/' + c + '/'; } },
  { id: 'interlinear', per: 'chapter', for: 'bible', icon: '🔤', zh: '原文聖經', en: 'Original-language Bible', site: 'interlinear-bible-bcq.pages.dev',
    url: function (b, c) { return bibleLink(b, c); } },
  { id: 'rvtw', per: 'site', for: 'bible', icon: '🌐', zh: '網上聖經恢復本', en: 'Online Recovery Version', site: 'recoveryversion.com.tw', url: function () { return 'https://recoveryversion.com.tw/'; } },
  { id: 'lsmlife', per: 'site', for: 'all', icon: '📚', zh: '網上生命讀經', en: 'Online Life-study', site: 'lsmchinese.org', url: function () { return 'https://lsmchinese.org/lifestudy/index.html'; } },
  { id: 'lsmbooks', per: 'site', for: 'book', icon: '📚', zh: '網上圖書', en: 'Online ministry books', site: 'lsmchinese.org', url: function () { return 'https://lsmchinese.org/books/index.html'; } },
  { id: 'crystal', per: 'site', for: 'book', icon: '💎', zh: '結晶讀經', en: 'Crystallization-study', site: 'lsmchinese.org', url: function () { return 'https://lsmchinese.org/crystal/index.html'; } },
  { id: 'digest', per: 'site', for: 'book', icon: '🎧', zh: '職事文摘多媒體資源', en: 'Ministry Digest media', site: 'ministrydigest.twgbr.org', url: function () { return 'https://ministrydigest.twgbr.org/'; } },
  { id: 'mbooks', per: 'site', for: 'all', icon: '📕', zh: 'Ministry Books（英文書報）', en: 'Ministry Books (English)', site: 'ministrybooks.org', url: function () { return 'https://www.ministrybooks.org/'; } },
];
var SOURCE_IDS = SOURCES.map(function (s) { return s.id; });
/** 沒設定過的計畫（包括以前建立的）自動用這組 */
function defaultSources(kind) { return kind === 'bible' || kind === 'custom' ? ['twgbr', 'lifestudy', 'interlinear'] : []; }
/** 自訂每天內容也能用聖經的連結（只有寫了經文的日子才會出現） */
function sourceFits(x, kind) { return x.for === 'all' || x.for === kind || (kind === 'custom' && x.for === 'bible'); }
function planSources(plan) {
  var s = plan && plan.cfg && plan.cfg.sources;
  var ids = Array.isArray(s) ? s : defaultSources(plan && plan.kind);
  return SOURCES.filter(function (x) { return ids.indexOf(x.id) >= 0 && sourceFits(x, plan.kind); });
}
/** 一天的參考連結：[{ src, label, url }]，聖經按章、生命讀經按書卷、網站只放一次 */
function dayLinks(plan, day) {
  var out = [], bc = (day && day.bc) || [], books = [];
  bc.forEach(function (x) { if (books.indexOf(x[0]) < 0) books.push(x[0]); });
  var lsb = plan.kind === 'book' ? lifeStudyBook(plan) : -1;
  if (lsb >= 0) {
    var ls = SOURCES.filter(function (x) { return x.id === 'lifestudy'; })[0];
    ((day && day.ti) || []).filter(function (x) { return !x[2]; }).slice(0, 8).forEach(function (x) { out.push({ src: ls, label: x[1], url: lifeStudyMsgUrl(lsb, messageNo(x[1], x[0])) }); });
  }
  planSources(plan).forEach(function (s) {
    if (s.per === 'chapter') bc.slice(0, 8).forEach(function (x) { out.push({ src: s, label: bookShort(x[0]) + ' ' + x[1], url: s.url(x[0], x[1]) }); });
    else if (s.per === 'book') books.slice(0, 4).forEach(function (b) { out.push({ src: s, label: bookFull(b), url: s.url(b) }); });
    else out.push({ src: s, label: '', url: s.url() });
  });
  return out;
}
/** 當天最主要的一個連結（給圖卡按鈕、日程小圖示用） */
function mainLink(plan, day) {
  var l = dayLinks(plan, day).filter(function (x) { return x.src.per === 'chapter' || (plan.kind === 'book' && x.src.id === 'lifestudy'); })[0];
  if (l) return l.url;
  if (day && day.links && day.links[0]) return day.links[0].u;
  if (plan.cfg && plan.cfg.link) return plan.cfg.link;
  var any = dayLinks(plan, day)[0];
  return any ? any.url : '';
}

/* ---------- 生命讀經書報：自動連到臺灣福音書房網上生命讀經的每一篇 ---------- */
/** 書報名稱像「彼得前書生命讀經」→ 書卷索引；不是就回傳 -1 */
function lifeStudyBook(plan) {
  var name = String((plan.cfg && plan.cfg.book) || plan.title || '');
  var m = /(.+?)\s*生命讀經/.exec(name) || /Life-?study of\s+(.+)/i.exec(name);
  if (!m) return -1;
  var n = m[1].replace(/[《》〈〉「」\s]/g, '');
  var b = bookIndexOfName(n);
  if (b < 0) for (var i = 0; i < BOOKS.length; i++) if (n.indexOf(BOOKS[i][0]) >= 0) { b = i; break; }
  return b;
}
/** 篇名裡的第幾篇；找不到用順序 */
function messageNo(title, idx) {
  var m = /第\s*([一二三四五六七八九十百零〇兩\d]+)\s*篇/.exec(title || '') || /^\s*(\d+)/.exec(title || '') || /message\s*(\d+)/i.exec(title || '');
  var n = m ? cnToNum(m[1]) : NaN;
  return n >= 1 ? n : idx + 1;
}
function lifeStudyMsgUrl(b, n) { return 'https://line.twgbr.org/life-study/' + (b + 1) + (n > 1 ? '_' + n : '') + '.html'; }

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
  if (Array.isArray(c.sources)) out.sources = SOURCE_IDS.filter(function (x) { return c.sources.indexOf(x) >= 0; }); // 沒設定就用預設（以前建立的計畫也一樣）
  out.autoPost = ['firstLast', 'off'].indexOf(c.autoPost) >= 0 ? c.autoPost : 'always'; // 預設：每個人讀完都發最新進度卡
  out.src = str(c.src, 40);
  return out;
}
function planValues(input) {
  var kind = KINDS.indexOf(input.kind) >= 0 ? input.kind : 'bible';
  var cfg = cleanCfg(kind, input.cfg);
  var start = ymdOf(input.start) || todayStr(), end = ymdOf(input.end);
  if (cfg.pace === 'perDay' || kind === 'custom') end = '';
  else if (!end) throw bad('請選擇結束日（或改成「每天固定讀幾章」）');
  if (end && end < start) throw bad('結束日不能早於開始日');
  var plan = { kind: kind, cfg: cfg, start: start, end: end }, sched = buildSchedule(plan);
  if (!sched.length) throw bad('排不出日程，請檢查範圍和日期');
  if (sched.length > 1100) throw bad('日程太長（超過 3 年），請縮短');
  if (!sched.every(function (d) { return d.date; })) throw bad('排不出日程，請檢查休息日');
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
  // 打字的名字剛好是名單上的名字：當作點選那個名字（已經被別人選走就擋下）
  if ((slot === undefined || slot === null || slot === '') && nm && roster.indexOf(nm) >= 0) slot = roster.indexOf(nm);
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



/* ---------- 後台管理：建立者管自己建立的計畫；平台管理員管全部 ---------- */
async function adminPlans(env, user) {
  var admin = await isAdmin(env, user.userId), today = todayStr(), week = taipeiDate(-6);
  var sel = 'SELECT p.*, (SELECT COUNT(*) FROM members m WHERE m.plan_id = p.id) AS mcount, (SELECT COUNT(*) FROM checks c WHERE c.plan_id = p.id) AS ccount, ' +
    '(SELECT COUNT(*) FROM checks c WHERE c.plan_id = p.id AND c.date = ?) AS tcount, (SELECT MAX(at) FROM checks c WHERE c.plan_id = p.id) AS last_at FROM plans p';
  var r = admin ? await env.DB.prepare(sel + ' ORDER BY p.created DESC').bind(today).all()
    : await env.DB.prepare(sel + ' WHERE p.creator_id = ? ORDER BY p.created DESC').bind(today, user.userId).all();
  var plans = (r.results || []).map(function (x) {
    var p = rowToPlan(x), sched = buildSchedule(p), end = scheduleEnd(sched, p), days = sched.length, m = x.mcount || 0;
    var status = !p.open ? 'closed' : today < p.start ? 'upcoming' : today > end ? 'ended' : 'active';
    return { id: p.id, title: p.title, tag: p.tag, kind: p.kind, scope: planScope(p), creator: p.creator, creatorId: p.creatorId, start: p.start, end: end, open: p.open, theme: p.theme,
      members: m, checks: x.ccount || 0, today: x.tcount || 0, todayScheduled: sched.some(function (d) { return d.date === today; }), days: days,
      pct: m && days ? Math.min(100, Math.round((x.ccount || 0) / (m * days) * 100)) : 0, lastAt: x.last_at || '', status: status, created: p.created };
  });
  var stats = null;
  if (admin) {
    var rs = await env.DB.batch([
      env.DB.prepare('SELECT COUNT(*) AS n FROM people'),
      env.DB.prepare('SELECT COUNT(*) AS n FROM checks'),
      env.DB.prepare('SELECT COUNT(*) AS n FROM checks WHERE date = ?').bind(today),
      env.DB.prepare('SELECT COUNT(*) AS n FROM checks WHERE date >= ?').bind(week),
      env.DB.prepare('SELECT COUNT(DISTINCT uid) AS n FROM checks WHERE date >= ?').bind(week),
    ]);
    var n = function (i) { return rs[i].results && rs[i].results[0] ? rs[i].results[0].n : 0; };
    stats = { plans: plans.length, active: plans.filter(function (p) { return p.status === 'active'; }).length, users: n(0), checks: n(1), today: n(2), week: n(3), weekUsers: n(4) };
  }
  return { admin: admin, plans: plans, stats: stats, today: today };
}
function taipeiDate(offsetDays) { return new Date(Date.now() + 8 * 3600e3 + (offsetDays || 0) * 864e5).toISOString().slice(0, 10); }
async function adminBatch(env, user, ids, op) {
  if (!Array.isArray(ids) || !ids.length) throw bad('請先勾選計畫');
  if (['open', 'close', 'delete'].indexOf(op) < 0) throw bad('未知的動作');
  var done = 0;
  for (var i = 0; i < Math.min(ids.length, 200); i++) {
    var plan = await findPlan(env, ids[i]).catch(function () { return null; });
    if (!plan) continue; // 別人剛刪掉的就跳過
    await needManage(env, user, plan);
    if (op === 'delete') await env.DB.batch(['covers', 'checks', 'members'].map(function (t) { return env.DB.prepare('DELETE FROM ' + t + ' WHERE plan_id = ?').bind(plan.id); }).concat([env.DB.prepare('DELETE FROM plans WHERE id = ?').bind(plan.id)]));
    else await env.DB.prepare('UPDATE plans SET open = ? WHERE id = ?').bind(op === 'open' ? 1 : 0, plan.id).run();
    done++;
  }
  return done;
}
function envAdmins(env) { return String(env.ADMIN_LINE_USER_IDS || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
async function adminUsers(env, user) {
  if (!(await isAdmin(env, user.userId))) throw bad('只有平台管理員可以看');
  var rs = await env.DB.batch([
    env.DB.prepare('SELECT p.uid, p.name, p.line_name, p.updated, (SELECT COUNT(*) FROM members m WHERE m.uid = p.uid) AS plans, (SELECT COUNT(*) FROM checks c WHERE c.uid = p.uid) AS checks, (SELECT MAX(at) FROM checks c WHERE c.uid = p.uid) AS last_at, (SELECT COUNT(*) FROM plans x WHERE x.creator_id = p.uid) AS created FROM people p ORDER BY last_at DESC'),
    env.DB.prepare('SELECT uid FROM admins'),
  ]);
  var table = (rs[1].results || []).map(function (x) { return x.uid; }), fixed = envAdmins(env);
  return { me: user.userId, users: (rs[0].results || []).map(function (x) {
    return { userId: x.uid, name: x.name || '', lineName: x.line_name || '', plans: x.plans || 0, checks: x.checks || 0, created: x.created || 0, lastAt: x.last_at || '', seen: x.updated || '',
      admin: fixed.indexOf(x.uid) >= 0 || table.indexOf(x.uid) >= 0, fixedAdmin: fixed.indexOf(x.uid) >= 0 };
  }) };
}
async function setAdmin(env, user, uid, on) {
  if (!(await isAdmin(env, user.userId))) throw bad('只有平台管理員可以設定');
  uid = str(uid, 60);
  if (!uid) throw bad('缺少使用者');
  if (!on && envAdmins(env).indexOf(uid) >= 0) throw bad('這位管理員寫在網站設定裡，要在 Cloudflare 改');
  if (!on && uid === user.userId) throw bad('不能取消自己的管理員');
  if (on) {
    var p = await env.DB.prepare('SELECT name, line_name FROM people WHERE uid = ?').bind(uid).first();
    if (!p) throw bad('找不到這位使用者');
    await env.DB.prepare('INSERT OR REPLACE INTO admins (uid, name) VALUES (?, ?)').bind(uid, p.name || p.line_name || '').run();
  } else await env.DB.prepare('DELETE FROM admins WHERE uid = ?').bind(uid).run();
  ADMIN_CACHE = {};
}


/* ---------- 書報：依名稱自動找網上連結（網上生命讀經、lsmchinese 網上圖書） ---------- */
async function cachedText(url) {
  var cache = typeof caches !== 'undefined' ? caches.default : null, key = new Request(url);
  if (cache) { var hit = await cache.match(key); if (hit) return hit.text(); }
  var res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; ReadTogetherBot/1.0)' }, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error('fetch ' + res.status);
  var text = await res.text();
  if (cache) await cache.put(key, new Response(text, { headers: { 'cache-control': 'public, max-age=86400', 'content-type': 'text/html; charset=utf-8' } }));
  return text;
}
function anchors(html, base) {
  var out = [], re = /<a\b[^>]*href\s*=\s*["']([^"'#][^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi, m;
  while ((m = re.exec(html))) { var t = htmlToText(m[2]).replace(/\s+/g, ''); try { if (t) out.push({ t: t, u: new URL(m[1], base).href }); } catch (e) { } }
  return out;
}
function normTitle(s) { return String(s || '').replace(/[《》〈〉「」『』\s·・:：,，.。()（）\-—]/g, '').toLowerCase(); }
async function suggestLinks(env, title) {
  title = str(title, 80);
  if (title.length < 2) return { suggestions: [], lifeStudy: null };
  var out = [], key = normTitle(title), lifeStudy = null;
  var b = lifeStudyBook({ cfg: { book: title } });
  if (b >= 0) {
    var count = 0;
    try { var h = await cachedText('https://line.twgbr.org/life-study/' + (b + 1) + '.html'), re = new RegExp('/life-study/' + (b + 1) + '_(\\d+)\\.html', 'g'), m; while ((m = re.exec(h))) count = Math.max(count, +m[1]); } catch (e) { }
    lifeStudy = { book: b, name: BOOKS[b][0] + '生命讀經', count: count };
    out.push({ title: BOOKS[b][0] + '生命讀經', url: 'https://line.twgbr.org/life-study/' + (b + 1) + '.html', site: 'line.twgbr.org', perMessage: true });
    try {
      var li = anchors(await cachedText('https://lsmchinese.org/lifestudy/index.html'), 'https://lsmchinese.org/lifestudy/index.html');
      var hit = li.filter(function (a) { return a.t === BOOKS[b][0] && /-idx\.html$/.test(a.u); })[0];
      if (hit) out.push({ title: BOOKS[b][0] + '生命讀經（網上生命讀經）', url: hit.u, site: 'lsmchinese.org' });
    } catch (e) { }
  }
  try {
    var books = anchors(await cachedText('https://lsmchinese.org/books/index.html'), 'https://lsmchinese.org/books/index.html').filter(function (a) { return /\/books\/[\d-]+\.html$/.test(a.u); });
    var scored = books.map(function (a) {
      var t = normTitle(a.t), sc = t === key ? 100 : t.indexOf(key) >= 0 ? 70 - (t.length - key.length) : key.indexOf(t) >= 0 && t.length >= 3 ? 50 - (key.length - t.length) : 0;
      return { a: a, sc: sc };
    }).filter(function (x) { return x.sc > 0; }).sort(function (x, y) { return y.sc - x.sc; }).slice(0, 5);
    scored.forEach(function (x) { out.push({ title: x.a.t, url: x.a.u, site: 'lsmchinese.org' }); });
  } catch (e) { }
  return { suggestions: out, lifeStudy: lifeStudy };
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
        case 'adminPlans': out = Object.assign({ ok: true }, await adminPlans(env, user)); break;
        case 'adminBatch': out = { ok: true, done: await adminBatch(env, user, req.ids, req.op) }; break;
        case 'adminUsers': out = Object.assign({ ok: true }, await adminUsers(env, user)); break;
        case 'setAdmin': await setAdmin(env, user, req.userId, !!req.on); out = Object.assign({ ok: true }, await adminUsers(env, user)); break;
        case 'suggestLinks': out = Object.assign({ ok: true }, await suggestLinks(env, req.title)); break;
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
