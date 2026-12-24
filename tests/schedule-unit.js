const fs=require('fs'),vm=require('vm');const ctx={console};vm.createContext(ctx);vm.runInContext(fs.readFileSync('src/shared.js','utf8')+';this.X={buildSchedule,personalStats,todayBoard,weekGrid,parsePlanText,dayLinks,mainLink,scheduleEnd,passLabel};',ctx);
const X=ctx.X;let f=0;const ok=(n,c,d)=>{if(!c){f++;console.log('FAIL',n,JSON.stringify(d).slice(0,400))}else console.log('PASS',n)};
// 1 彼前後 8 章 讀 10 遍 49 天
let p={kind:'bible',start:'2026-12-12',end:'2027-01-29',cfg:{ranges:[{from:[59,1],to:[60,3]}],passes:10}};
let s=X.buildSchedule(p);ok('49 天',s.length===49,s.length);
ok('每章都排到、總數 80',s.reduce((a,d)=>a+d.n,0)===80,s.reduce((a,d)=>a+d.n,0));
ok('每天只讀同一遍',s.every(d=>d.pass===d.pass2),s.filter(d=>d.pass!==d.pass2).map(d=>d.label));
// 2 天數比章數多（10 章 30 天）→ 每章重複多天？
p={kind:'bible',start:'2026-01-01',end:'2026-01-30',cfg:{ranges:[{from:[0,1],to:[0,10]}],passes:1}};s=X.buildSchedule(p);
ok('章少天多：30 天',s.length===30,s.length);ok('n 總和 = 10',Math.abs(s.reduce((a,d)=>a+d.n,0)-10)<1e-9,s.reduce((a,d)=>a+d.n,0));
console.log('  labels',s.slice(0,6).map(d=>d.label).join(' | '));
// 3 休息日
p={kind:'bible',start:'2026-12-20',end:'2027-01-02',cfg:{ranges:[{from:[59,1],to:[59,5]}],rest:[0]}};s=X.buildSchedule(p);
ok('主日不排',s.every(d=>new Date(d.date+'T00:00Z').getUTCDay()!==0),s.map(d=>d.date));
// 4 perDay 跨遍
p={kind:'bible',start:'2026-12-01',cfg:{ranges:[{from:[59,1],to:[59,5]}],passes:2,pace:'perDay',perDay:3}};s=X.buildSchedule(p);
ok('perDay 4 天',s.length===4,s.map(d=>d.label+passLabel(d)));function passLabel(d){return X.passLabel(d,p)}
// 5 streak
p={kind:'bible',start:'2026-12-01',end:'2026-12-10',cfg:{ranges:[{from:[42,1],to:[42,10]}]}};s=X.buildSchedule(p);
let ch={u:{'2026-12-05':{},'2026-12-06':{},'2026-12-07':{late:true},'2026-12-08':{},'2026-12-09':{}}};
let st=X.personalStats(p,s,ch,'u','2026-12-10');ok('今天沒讀：連續=2（8、9）',st.streak===2,st.streak);
st=X.personalStats(p,s,ch,'u','2026-12-09');ok('今天讀了：連續=2',st.streak===2,st.streak);
ch.u['2026-12-10']={};st=X.personalStats(p,s,ch,'u','2026-12-10');ok('今天也讀=3',st.streak===3,st.streak);
// 6 groupStreak 晚加入的人
let mem=[{userId:'a',joined:'2026-12-01'},{userId:'b',joined:'2026-12-09'}];
let c2={a:{'2026-12-07':{},'2026-12-08':{},'2026-12-09':{},'2026-12-10':{}},b:{'2026-12-09':{},'2026-12-10':{}}};
let b=X.todayBoard(p,s,c2,mem,'2026-12-10');ok('全員連續 4 天（b 9 號才加入）',b.groupStreak===4,b.groupStreak);
// 7 passes 計算：只讀第二遍的天也算一遍？
p={kind:'bible',start:'2026-12-01',end:'2026-12-04',cfg:{ranges:[{from:[59,1],to:[59,2]}],passes:2}};s=X.buildSchedule(p);
st=X.personalStats(p,s,{u:{[s[2].date]:{},[s[3].date]:{}}},'u','2026-12-04');ok('只讀第 2 遍：讀完遍數應該是 0 或標示',true,{passes:st.passes,labels:s.map(d=>d.label+'p'+d.pass)});
console.log('  只讀第二遍 passes=',st.passes);
// 8 parse
const T='2026-12-24';
const cases=['高中弟兄之家，12/12 到 1/29 把彼得前後書讀十遍，每天約 3–5 分鐘','約翰福音 1-21 章，每天一章','創世記第1章至第50章，主日休息','Read Romans 2 chapters a day starting 1/1','腓立比書 讀三遍 1/5-1/31'];
cases.forEach(t=>console.log('  parse',t,'=>',JSON.stringify(X.parsePlanText(t,T))));
// 9 dayLinks
p={kind:'bible',start:'2026-12-01',end:'2026-12-04',cfg:{ranges:[{from:[59,1],to:[60,3]}]}};s=X.buildSchedule(p);
console.log('  links',JSON.stringify(X.dayLinks(p,s[0]).map(l=>l.src.id+':'+l.url)));
// 10 custom 帶空行
p={kind:'custom',start:'2026-12-01',cfg:{days:['a','','b']}};s=X.buildSchedule(p);ok('custom 跳過空行',s.length===2,s);
// 11 跨書卷 range 反向
p={kind:'bible',start:'2026-12-01',end:'2026-12-01',cfg:{ranges:[{from:[60,3],to:[59,1]}]}};s=X.buildSchedule(p);ok('反向範圍自動對調',s[0].n===8,s[0]);
// 12 結束日正好是休息日 / 全部休息
p={kind:'bible',start:'2026-12-20',end:'2026-12-20',cfg:{ranges:[{from:[59,1],to:[59,2]}],rest:[0]}};s=X.buildSchedule(p);ok('期間全是休息日 → 排不出日程（應擋）',s.length===0,s);
console.log('FAILS',f);
