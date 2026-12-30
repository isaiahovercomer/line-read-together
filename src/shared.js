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
