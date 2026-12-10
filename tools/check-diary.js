// 출근 일기 문장 확인 (14의 12장 검수 반영, 2026-12-07).
// index.html의 일기 코드(DIARY ~ makeDiary)를 그대로 떼어 와서, 조건마다 일기를 여러 번 만들어 보고
// 그날의 사실과 어긋나는 문장(1줄 계획, 충돌 1회, 다음 날이 쉬는 날, 지상 구간, 기본값 유형, 좁은 자리를 떠난 날 등)이 나오지 않는지 본다.
// 사용: node tools/check-diary.js   (어긋난 곳이 있으면 종료 코드 1)
"use strict";
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const a = src.indexOf("const DIARY_ARCH"), b = src.indexOf("const MOD_ICON");
const code = src.slice(a, b), memoCode = src.slice(src.indexOf("function obsMemo"), src.indexOf("/* ========== 회사·집"));
const SP_KEYS = [...src.slice(src.indexOf("const SP_INFO"), src.indexOf("const DRUNK_LINES")).matchAll(/^ (\w+):\{n:/gm)].map(m => m[1]);   // 관찰 메모의 유형 순서
const make = new Function("pick", `let G=null,run=null;const profile={};const saveProfile=()=>{};const DAYS=["월요일","화요일","수요일","목요일","금요일","토요일","일요일"];
  const isOffDay=d=>d>=5||!!(run.sched&&run.sched[d]&&run.sched[d].hol);const dayDate=()=>null;const runT=()=>1;
  ${code}
  const SP_INFO=Object.fromEntries(${JSON.stringify(SP_KEYS)}.map(k=>[k,{n:k}])),SP_GROUP={hikers:1,field:1};
  ${memoCode}
  return {set:(g,r)=>{G=g;run=r;profile.diaryRecent={};},makeDiary,DIARY,DIARY_TAIL,DIARY_HEAD,DIARY_ARCH,obsMemo:typeof obsMemo==="function"?obsMemo:null};`);
const D = make(arr => arr[Math.floor(Math.random() * arr.length)]);

const ROUTE = ["신림", "봉천", "서울대입구", "낙성대", "사당", "방배", "서초", "교대", "강남"];
function diary(o) {   // o: {log, route, bumps, dp, day, sched, seat, fail, legKey}
  const route = o.route || ROUTE;
  const g = { log: (o.log || []).map(e => Object.assign({ st: route[1], time: "07:20" }, e)), route, N: route.length - 1, st: route.length - 1, phase: "arrive", t: 0, legKey: o.legKey || "pm",
    everSat: o.everSat !== false, bumps: o.bumps || 0, bump1: route[2], dp: o.dp || [], mod: null, meltdowns: 0, gold: false, pl: { seat: o.seat || null }, late: !!o.late, cfx: {}, fw: o.fw || null, clock0: o.clock0 };
  const r = { day: o.day == null ? 0 : o.day, week: 1, combo: 0, appt: null, sched: o.sched || null, trains: o.trains || 0 };
  D.set(g, r);
  return D.makeDiary(o.fail);
}
const N = 400, errors = [];
function every(name, o, test) {   // 여러 번 만들어 모든 문장에 대해 test(줄들) → 어긋난 줄 또는 null
  const seen = new Set();
  for (let i = 0; i < N; i++) { const d = diary(o); const all = [d.head].concat(d.lines, [d.tail]); for (const l of all) seen.add(l); const bad = test(d, all); if (bad) { errors.push(name + ": " + bad); return seen; } }
  return seen;
}
function some(name, seen, re) { if (![...seen].some(l => re.test(l))) errors.push(name + ": 나와야 할 문장이 한 번도 안 나옴 " + re); }
const dp = (n, done) => Array.from({ length: n }, (_, i) => ({ n: "계획" + (i + 1), status: i < done ? "done" : "fail" }));

// 2번: 계획 1줄 전부 실패
let s = every("2번 1줄", { dp: dp(1, 0) }, d => d.lines.find(l => /1줄에/.test(l)));
some("2번 1줄", s, /계획표 한 줄에 줄을 그었다/);
s = every("2번 3줄", { dp: dp(3, 0) }, () => null); some("2번 3줄", s, /적은 3줄에 모두 줄을 그었다/);
// 3번: 충돌 1회
s = every("3번 충돌 1회", { bumps: 1 }, d => d.lines.find(l => /처음 부딪혔다/.test(l)));
s = every("3번 충돌 2회", { bumps: 2 }, () => null); some("3번 충돌 2회", s, /처음 부딪혔다/);
// 6번: 정확히 절반일 때만 "절반쯤"
for (const [n, k] of [[3, 1], [3, 2]]) every("6번 " + n + "줄 중 " + k, { dp: dp(n, k) }, d => d.lines.find(l => /절반쯤/.test(l)));
s = every("6번 2줄 중 1", { dp: dp(2, 1) }, () => null); some("6번 2줄 중 1", s, /절반쯤/);
// 7번: "개"가 아니라 "줄"
every("7번", { dp: dp(3, 1) }, d => d.lines.find(l => /3개 중/.test(l)));
// 8번: 다음 날이 쉬는 날 (금요일, 공휴일 전날)이면 "내일" 맺음말과 "내일의 나에게"가 안 나온다
const offTest = d => [d.tail].concat(d.lines).find(l => /내일/.test(l));
every("8번 금요일 퇴근", { day: 4, dp: dp(3, 1), bumps: 3, everSat: false }, offTest);
every("8번 금요일 퇴근(잘 풀린 날)", { day: 4, dp: dp(2, 2) }, offTest);
every("8번 공휴일 전날", { day: 1, sched: [{}, {}, { hol: "개천절" }, {}, {}, {}, {}], dp: dp(3, 1), bumps: 4 }, offTest);
s = every("8번 토요일 약속", { day: 5, legKey: "we", dp: dp(3, 1), log: [{ k: "stolen" }] }, offTest); some("8번 토요일 약속", s, /^다음 출근에는/);
s = every("8번 월요일", { day: 0, dp: dp(3, 1), log: [{ k: "stolen" }] }, () => null); some("8번 월요일", s, /^내일은/);
s = every("8번 일요일 약속(다음 날 월요일)", { day: 6, legKey: "we", log: [{ k: "stolen" }] }, () => null); some("8번 일요일 약속", s, /^내일은/);
// 9번: 멘붕 맺음말
s = every("9번 멘붕", { log: [{ k: "melt" }] }, d => /지킬 만큼만/.test(d.tail) ? d.tail : null); some("9번 멘붕", s, /숨부터 고른다/);
// 12번: 잠든 승객 → 졸던 승객
every("12번", { log: [{ k: "tell", arch: "sleeper" }] }, d => d.lines.find(l => /잠든 승객/.test(l)));
// 13번: 유형을 모르면 {arch}가 든 틀을 고르지 않는다
for (const k of ["planned", "tell", "fake", "eye", "caught"]) for (const arch of [undefined, "mom", "nosuch"])
  every("13번 " + k + " " + arch, { log: [{ k, arch }] }, d => d.lines.find(l => /승객/.test(l)));
s = every("13번 과잠", { log: [{ k: "planned", arch: "student" }] }, () => null); some("13번 과잠", s, /과잠은 역시/);
// 15번: 페이크 2번의 주어
s = every("15번", { log: [{ k: "fake", arch: "office", st: "사당" }] }, () => null); some("15번", s, /정장은 내리지 않았다/);
// 16번: 지상 구간에서는 "지하였다"를 고르지 않는다
const R2 = ["홍대입구", "합정", "당산", "영등포구청", "문래", "신도림"];
for (const st of ["합정", "당산"]) every("16번 " + st, { route: R2, log: [{ k: "eye", arch: "office", st }] }, d => d.lines.find(l => /지하였다/.test(l)));
s = every("16번 지하", { log: [{ k: "eye", arch: "office", st: "서초" }] }, () => null); some("16번 지하", s, /지하였다/);
// 19번: 좁은 자리를 떠난 날
every("19번 떠남", { log: [{ k: "roomNo" }], seat: null }, d => d.lines.find(l => /끝까지 앉아|그대로 앉아/.test(l)));
s = every("19번 그대로", { log: [{ k: "roomNo" }], seat: { narrow: { asked: true } } }, () => null); some("19번 그대로", s, /그대로 앉아 있었다/);
// 20번: 지각 사건과 맺음말. 지각한 날은 잘 풀린 날의 맺음말("오늘도 계획대로" 등)로 끝내지 않는다
s = every("20번 지각", { late: true, trains: 3, log: [{ k: "planned", arch: "student" }] }, d => D.DIARY_TAIL.good.includes(d.tail) ? d.tail : null);
some("20번 지각", s, /지각/); some("20번 지각 맺음말", s, /보낼 열차 수/); some("20번 지각 대수", s, /열차 3대/);
every("20번 지각 아님", { late: false }, d => d.lines.find(l => /지각/.test(l)));
for (const k of ["met_carrier", "met_call", "met_drunk", "carrierHit", "carrierOk", "drunkHit"]) {
  if (!D.DIARY[k] || D.DIARY[k].t.length !== 3) { errors.push("20번 " + k + ": 문장 3개가 없다"); continue; }
  s = every("20번 " + k, { log: [{ k }] }, () => null); some("20번 " + k, s, new RegExp(D.DIARY[k].t[0].replace(/\{\w+\}/g, ".*").replace(/[.()?]/g, m => m === ".*" ? m : "\\" + m).slice(0, 12)));
}
// 모든 문장: 채우지 못한 {…}가 남지 않고, 느낌표가 없다(4장 톤 규칙)
const keys = Object.keys(D.DIARY);
for (const k of keys) every("채움 " + k, { log: [{ k, arch: "student", n: 2, total: 3, done: 1, fail: 2, doneName: "가", failName: "나", st: "사당", c0: 3, c1: 4 }], dp: dp(3, 1), bumps: 2 },
  d => d.lines.concat(d.head, d.tail).find(l => /[{}!]/.test(l)));

// 23번: 유모차·휠체어는 그날 만난 쪽으로 적는다
every("23번 휠체어", { log: [{ k: "met_stroller", who: "휠체어를 탄 승객" }, { k: "strollOk", what: "휠체어" }] }, d => d.lines.find(l => /유모차(?!·)/.test(l)));
every("23번 유모차", { log: [{ k: "met_stroller", who: "유모차를 끄는 승객" }, { k: "strollOk", what: "유모차" }] }, d => d.lines.find(l => /(?<!·)휠체어/.test(l)));
// v1.5 04 외근: 머리말에 거래처와 방문 차례가 맞게 적히고, "늘 타던 열차" 같은 평소 줄이 나오지 않는다
const FR = ["신림", "신대방", "구로디지털단지", "대림", "신도림", "문래", "영등포구청", "당산", "합정", "홍대입구"];
s = every("외근 첫 방문", { legKey: "am", route: FR, clock0: 9 * 60 + 30, fw: { st: "홍대입구", t: "10:00", visit: 1, un: true } }, d => /늘 타던|두 번째|몇 번 와 본|눈에 익었다/.test(d.head) ? d.head : !/^월요일 홍대입구 외근\. 09:30 신림 출발\. /.test(d.head) ? d.head : null);
some("외근 첫 방문", s, /처음 내려 보는 역이다/);
every("외근 두 번째", { legKey: "am", route: FR, fw: { st: "홍대입구", t: "10:00", visit: 2, un: true } }, d => /처음|늘 타던|몇 번 와 본/.test(d.head) ? d.head : null);
every("외근 익숙함", { legKey: "am", route: FR, fw: { st: "홍대입구", t: "10:00", visit: 3, un: false } }, d => /처음|늘 타던|두 번째/.test(d.head) ? d.head : null);
const FB = FR.slice().reverse();
s = every("현지 퇴근 오후", { legKey: "pm", route: FB, clock0: 16 * 60 + 4, fw: { st: "홍대입구", visit: 1, un: true, late: false } }, d => /접대|늦은|늘 타던/.test(d.head) || !/^월요일 현지 퇴근\. 16:04 홍대입구 출발\. /.test(d.head) ? d.head : null);
some("현지 퇴근 오후", s, /홍대입구에서 (바로|곧장) 집으로/);
s = every("현지 퇴근 접대", { legKey: "pm", route: FB, clock0: 22 * 60 + 12, fw: { st: "홍대입구", visit: 1, un: true, late: true } }, d => /오후|일찍|늘 타던/.test(d.head) ? d.head : null);
some("현지 퇴근 접대", s, /접대|저녁을 먹고/);
// 22번: 관찰 메모. 그 주에 없던 대응을 했다고 적지 않는다
if (D.obsMemo) {
  const memo = (sp, ev) => D.obsMemo({ legs: 3, sp, ev }).join(" ");
  const m0 = memo({ runner: 1, vendor: 1, field: 1, badge: 1 }, {});
  for (const re of [/밀린 사람은 내가 아니었다/, /비켜섰다/, /기다렸다/, /더 빨리 일어난다/]) if (re.test(m0)) errors.push("22번 대응 없음: " + re + " → " + m0);
  const m1 = memo({ runner: 1, vendor: 1, field: 1 }, { runnerOk: 2, vendorOk: 1, fieldOk: 1 });
  for (const re of [/문 앞을 2번 비웠다/, /1번 비켜섰다/, /1번 기다렸다/]) if (!re.test(m1)) errors.push("22번 대응 있음: " + re + " → " + m1);
} else errors.push("obsMemo를 못 찾음");
if (errors.length) { console.log("어긋난 곳 " + errors.length + "건"); for (const e of errors) console.log(" - " + e); process.exit(1); }
console.log("일기 문장: 어긋난 곳 없음 (사건 " + keys.length + "종)");
