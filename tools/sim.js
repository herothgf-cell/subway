// 헤드리스 난이도 시뮬레이션.
// index.html의 게임 스크립트를 화면 없이 그대로 실행하고, 봇이 여러 주를 통근한 결과를 집계한다.
// 사용: node tools/sim.js [런 수=40] [최대 주차=2] [시드=1] [--plans] [--allskills] [--char=han|oh|yu|jung] [--bots=고수,숙련] [--json 파일] [--sub=바꿀값.json] [--tune=수치.json]
//   --tune=: 개발용 패널(?dev=1, 수치 탭)에서 내보낸 파일 또는 {"조정값 키": 값} 파일. 적히지 않은 조정값은 기본값 (19 7장)
const fs=require("fs"),path=require("path"),vm=require("vm");
const args=process.argv.slice(2),flags=args.filter(a=>a.startsWith("--")),nums=args.filter(a=>/^\d+$/.test(a)).map(Number);
const RUNS=nums[0]||40,WEEKS=nums[1]||2,SEED=nums[2]||1;
const jsonAt=args.indexOf("--json"),jsonOut=jsonAt>=0?args[jsonAt+1]:null;
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const m=html.match(/<script>\s*([\s\S]*?)<\/script>/);
if(!m){console.error("게임 스크립트를 찾지 못했습니다.");process.exit(1);}
{const subAt=args.find(a=>a.startsWith("--sub="));   // 수치 비교용: --sub=파일.json ([["바꿀 글","바꿀 값"], ...])로 게임 코드의 글을 바꿔 돌린다
  if(subAt){const subs=JSON.parse(fs.readFileSync(subAt.slice(6),"utf8"));for(const [a,b] of subs){if(!m[1].includes(a)){console.error("--sub: 찾지 못함: "+a);process.exit(1);}m[1]=m[1].split(a).join(b);}console.log("수치 바꿈 "+subs.length+"건: "+subAt.slice(6));}}
let TUNE_IN=null;   // --tune=파일.json: 개발용 패널에서 내보낸 수치 (devExport() 형식이면 그 안의 tune, 아니면 {키:값} 그대로). 게임의 tuneLoad로 넣는다
{const tAt=args.find(a=>a.startsWith("--tune="));
  if(tAt){const f=tAt.slice(7);let o;try{o=JSON.parse(fs.readFileSync(f,"utf8").replace(/^﻿/,""));}catch(e){console.error("--tune: 읽지 못함: "+f+" ("+e.message+")");process.exit(1);}
    if(o&&typeof o==="object"&&!Array.isArray(o)&&(o.kind==="plan-line2-dev"||"tune" in o))o=o.tune||{};
    if(!o||typeof o!=="object"||Array.isArray(o)){console.error("--tune: 수치를 찾지 못함: "+f);process.exit(1);}
    TUNE_IN=o;}}

function makeContext(seed){
  // 화면 요소는 무엇을 해도 받아 주는 빈 객체로 대신한다
  const hole=new Proxy(function(){},{
    get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==="then")return undefined;if(k==="length"||k==="offsetHeight")return 0;if(k==="children")return{length:0};return hole;},
    set(){return true;},apply(){return hole;},construct(){return hole;}});
  let a=seed>>>0;
  const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const store={};
  const ctx={console,document:{getElementById:()=>hole,querySelectorAll:()=>[],createElement:()=>hole,body:hole,addEventListener(){},pointerLockElement:null},
    addEventListener(){},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},innerWidth:1280,innerHeight:720,performance:{now:()=>0},
    localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v;}},Audio:function(){return hole;}};
  ctx.window=ctx;
  vm.createContext(ctx);
  vm.runInContext("Math.random=__r;",Object.assign(ctx,{__r:rnd}));
  vm.runInContext(m[1],ctx,{filename:"index.html(script)"});
  if(TUNE_IN)ctx.__tuneRes=vm.runInContext("tuneLoad("+JSON.stringify(TUNE_IN)+")",ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname,"sim-bot.js"),"utf8"),ctx,{filename:"sim-bot.js"});
  return ctx;
}

const PLAN=flags.includes("--plans");
const CARD=(flags.find(f=>f.startsWith("--cards="))||"--cards=base").split("=")[1];   // base(기준 선택만) | rest(회복 우선) | smart(17 이전 규칙) | smart2(체력 - 피로×2가 가장 좋은 카드, 회사 카드 개편 뒤) | smart3(smart2에 포인트·다음 통근 효과를 체력으로 환산해 더함, 정보 카드 0. 8단계부터 기본 측정용) | quiet(한산한 쪽) | random
const BOTS={
  "숙련":{asksRoom:true,stare:.8,avoidDoor:true,patience:2.5,react:.25,scan:.3,brace:.9,braceDepart:.8,archRead:true,readsBoard:true,yields:true,planPolicy:PLAN?"smart":null,planLikes:["scan","sitarrive","stamina","giveway","firm","asplanned","early","yield","quiet","eye","nofake","end"]},
  "보통":{asksRoom:true,stare:1.4,avoidDoor:true,patience:1.5,react:.5,scan:.4,brace:.6,braceDepart:.3,archRead:false,readsBoard:true,yields:true,planPolicy:PLAN?"smart":null,planLikes:["scan","sitarrive","stamina","early","giveway","yield","quiet","firm","asplanned"]},
  "고수":{asksRoom:true,stare:.5,avoidDoor:true,patience:3,react:.15,scan:.25,brace:1,braceDepart:1,archRead:true,lookAhead:2,readsBoard:true,yields:true,planPolicy:PLAN?"smart":null,planLikes:["scan","sitarrive","stamina","giveway","firm","asplanned","early","yield","quiet","eye","nofake","end"]},   // 사람처럼 잘 앉는 봇 (2026-11-26, 다음 구현 순서 2단계)
  "초보":{stare:2.4,patience:.7,react:.9,scan:.6,brace:.3,braceDepart:0,archRead:false,readsBoard:false,yields:false,planPolicy:PLAN?"random":null},
};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,f1=v=>v.toFixed(1),pct=v=>Math.round(v*100)+"%";
const out={runs:RUNS,weeks:WEEKS,seed:SEED,plans:PLAN,bots:{}};
const t0=Date.now();
const ONLY=(flags.find(f=>f.startsWith("--bots="))||"").split("=")[1];   // --bots=고수,숙련 처럼 일부만
console.log(`런 ${RUNS}회 × 봇 ${ONLY||"전체"}, 최대 ${WEEKS}주, 시드 ${SEED}${PLAN?", 계획표 사용":""}, 카드 정책 ${CARD}`);
for(const name in BOTS){if(ONLY&&!ONLY.split(",").includes(name))continue;
  const ctx=makeContext(SEED*1000+Object.keys(out.bots).length);BOTS[name].cardPolicy=CARD;
  if(TUNE_IN&&!out.tune){const r=ctx.__tuneRes,n=Object.keys(r.set).length;out.tune=Object.assign({},r.set);   // 처음 한 번만 알린다 (봇마다 같은 값)
    console.log("수치 바꿈(--tune) "+n+"개"+(n?": "+vm.runInContext("devChangedText()",ctx):" (모두 기본값)"));
    if(r.unknown.length)console.error("--tune: 목록에 없음: "+r.unknown.join(", "));if(r.bad.length)console.error("--tune: 숫자가 아님: "+r.bad.join(", "));}{const ch=(flags.find(f=>f.startsWith("--char="))||"").split("=")[1];if(ch)vm.runInContext("profile.char="+JSON.stringify(ch)+";",ctx);}   // 캐릭터 (02)
  {const sk=(flags.find(f=>f.startsWith("--skip="))||"").split("=")[1];if(sk)BOTS[name].skip=+sk;}   // 밸런스 측정(2026-12-14): --skip=N 통근마다 열차를 N대 보낸다
  if(flags.includes("--lv1"))BOTS[name].skills=vm.runInContext("Object.fromEntries(SKILLS.map(s=>[s.k,1]))",ctx);   // --lv1: 모든 스킬 1단계만
  if(flags.includes("--allskills"))BOTS[name].skills=vm.runInContext("Object.fromEntries(SKILLS.map(s=>[s.k,s.cost.length]))",ctx);   // 모든 스킬 최대 단계
  {const one=(flags.find(f=>f.startsWith("--skills="))||"").split("=")[1];   // 스킬별 측정(2026-12-14): --skills=sta:4,bal:3 (단계를 안 적으면 최대 단계), --minus=sta (--allskills에서 하나를 뺀다)
    if(one){const mx=vm.runInContext("Object.fromEntries(SKILLS.map(s=>[s.k,s.cost.length]))",ctx);BOTS[name].skills={};for(const p of one.split(",")){const [k,n]=p.split(":");if(!(k in mx)){console.error("--skills: 없는 스킬 "+k);process.exit(1);}BOTS[name].skills[k]=n?Math.min(+n,mx[k]):mx[k];}}
    const mi=(flags.find(f=>f.startsWith("--minus="))||"").split("=")[1];if(mi&&BOTS[name].skills)for(const k of mi.split(",")){if(!(k in BOTS[name].skills)){console.error("--minus: 없는 스킬 "+k);process.exit(1);}delete BOTS[name].skills[k];}}
  if(flags.includes("--nogaze"))vm.runInContext("GAZE=false;",ctx);if(flags.includes("--nospecial"))vm.runInContext("SPECIALS=false;",ctx);
  const runs=[];for(let i=0;i<RUNS;i++)runs.push(ctx.__bot.runOne(BOTS[name],WEEKS));
  const legs=runs.flat(),done=legs.filter(l=>!l.fail);
  const weekDone=w=>runs.filter(r=>r.filter(l=>l.week===w&&!l.fail).length===10).length/RUNS;
  const wk1pts=runs.map(r=>r.filter(l=>l.week===1).reduce((s,l)=>s+(l.gained||0),0));
  const fails={};for(const l of legs)if(l.fail)fails[l.fail]=(fails[l.fail]||0)+1;
  const byDay=[0,1,2,3,4].map(d=>{const a=legs.filter(l=>l.week===1&&l.day===d);return a.length?pct(a.filter(l=>!l.fail).length/a.length):"-";});
  const r={
    "1주 개근":pct(weekDone(1)),"2주 개근":WEEKS>=2?pct(weekDone(2)):"-",
    "런당 편도 수":f1(avg(runs.map(r=>r.length))),
    "탈락 사유":Object.keys(fails).map(k=>k+" "+fails[k]).join(", ")||"없음",
    "1주차 요일별 편도 완주율":byDay.join(" / "),
    "편도당 포인트(완주)":f1(avg(done.map(l=>l.gained))),
    "1주차 획득 포인트(런 평균)":f1(avg(wk1pts)),
    "1주 개근 런의 1주차 포인트":f1(avg(runs.filter(r=>r.filter(l=>l.week===1&&!l.fail).length===10).map(r=>r.filter(l=>l.week===1).reduce((s,l)=>s+l.gained,0)))),
    "앉아서 지난 역/편도":f1(avg(done.map(l=>l.seatStops))),
    "계획대로·눈치 착석/편도":f1(avg(done.map(l=>l.planHits))),
    "충돌/편도":f1(avg(done.map(l=>l.bumps))),
    "도착 체력(완주)":f1(avg(done.map(l=>l.stamina))),
    "도착 민폐(완주)":f1(avg(done.map(l=>l.nuis))),
    "출발 체력(편도 평균)":f1(avg(legs.map(l=>l.start))),
    "가방에 밀림/편도":avg(legs.map(l=>l.packHits||0)).toFixed(2),
    "좁은 자리 착석/편도":avg(legs.map(l=>l.narrowSat||0)).toFixed(2),
    "눈 마주침/편도":avg(legs.map(l=>l.eyeN||0)).toFixed(2),
    "눈치 순간/편도 (그 가운데 깔끔)":avg(legs.map(l=>l.soN||0)).toFixed(2)+" ("+avg(legs.map(l=>l.soClean||0)).toFixed(2)+")",   // v1.5 01-4 (2026-12-10): 자주 뜨면 피곤하다는 걱정을 보며 맞춘다
    "쓸려 내림/편도":avg(legs.map(l=>l.sweeps||0)).toFixed(2),
    // 2026-11-26 (다음 구현 순서 2단계): 주차별 곡선과 편도 한 번의 체력
    "주차별 생존(그 주를 다 버틴 런)":Array.from({length:WEEKS},(_,i)=>pct(runs.filter(r=>r.some(l=>l.week===i+1&&l.wkDone)).length/RUNS)).join(" / "),
    "탈락 주차 평균":f1(avg(runs.map(r=>{const f=r.find(l=>l.fail);return f?f.week:WEEKS+1;}))),
    "편도 체력 변화(완주, 시작→도착)":f1(avg(done.map(l=>l.start)))+" → "+f1(avg(done.map(l=>l.stamina))),
    "도착 체력 분포(완주) 0-29/30-69/70-99/100":(()=>{const a=done.map(l=>l.stamina),n=a.length||1;return [a.filter(v=>v<30).length,a.filter(v=>v>=30&&v<70).length,a.filter(v=>v>=70&&v<99.5).length,a.filter(v=>v>=99.5).length].map(v=>pct(v/n)).join(" / ");})(),
    "끝까지 못 앉은 편도":pct(legs.filter(l=>!l.seatStops).length/(legs.length||1)),
    // 밸런스 측정(2026-12-14): 지각과 포인트 구성
    "지각한 편도(완주 가운데)":pct(done.filter(l=>l.late).length/(done.length||1)),
    "보낸 열차/편도":avg(legs.map(l=>l.trains||0)).toFixed(2),
    "착석·찜·양보 포인트/편도(완주)":f1(avg(done.map(l=>l.seatPts||0))),
    "무충돌 편도(완주 가운데)":pct(done.filter(l=>!l.bumps).length/(done.length||1)),
    "지각 편도의 포인트 / 제시간 편도의 포인트":f1(avg(done.filter(l=>l.late).map(l=>l.gained||0)))+" / "+f1(avg(done.filter(l=>!l.late).map(l=>l.gained||0))),
    "탈락 주차 분포(1주차부터)":Array.from({length:WEEKS+1},(_,i)=>runs.filter(r=>{const f=r.find(l=>l.fail);return (f?f.week:WEEKS+1)===i+1;}).length).join(" / "),
    "편도 수(전체/탈락/한 번도 못 앉음)":legs.length+" / "+legs.filter(l=>l.fail).length+" / "+legs.filter(l=>!l.seatStops).length,
    "버틴 편도 수 평균":f1(avg(runs.map(r=>r.filter(l=>!l.fail).length))),
    "버틴 편도 수 중앙값":(()=>{const a=runs.map(r=>r.filter(l=>!l.fail).length).sort((x,y)=>x-y);return a[Math.floor(a.length/2)];})(),
    "월요일 출근 체력(2주차부터 평균)":f1(avg(legs.filter(l=>l.day===0&&l.leg==="am"&&l.week>1).map(l=>l.start))),
  };
  if(PLAN){
    const pl=legs.filter(l=>l.planN>0);
    r["계획표 포인트/편도"]=f1(avg(legs.map(l=>l.planPts)));
    r["계획 달성률"]=pl.length?pct(pl.reduce((s,l)=>s+l.planDone,0)/pl.reduce((s,l)=>s+l.planN,0)):"-";
    const per={};for(const l of legs)for(const[k,stt]of l.dp||[]){const o=per[k]||(per[k]={n:0,done:0,void:0});o.n++;if(stt==="done")o.done++;if(stt==="void")o.void++;}
    r["계획별 달성(달성/적음, 무효)"]=Object.keys(per).map(k=>k+" "+per[k].done+"/"+per[k].n+(per[k].void?"("+per[k].void+")":"")).join(", ");
    r["멘붕/편도"]=(avg(legs.map(l=>l.meltdowns))).toFixed(2);
    r["평균 콤보(편도 종료 시)"]=f1(avg(legs.map(l=>l.combo)));
  }
  {const fw=legs.filter(l=>l.field);r["외근 편도(전체/탈락)"]=fw.length+"/"+fw.filter(l=>l.fail).length+(fw.length?" · "+[...new Set(fw.map(l=>l.field))].join("·"):"");}   // v1.5 04 외근이 실제로 도는지
  r["탈락한 편도"]=legs.filter(l=>l.fail).map(l=>({week:l.week,day:l.day,leg:l.leg,mod:l.mod,start:Math.round(l.start),max:l.max,fat:Math.round(l.fat),seatStops:l.seatStops,bumps:l.bumps}));   // 어떤 날에 탈락하는지 (2026-12-01)
  r["날 종류별 편도(전체/탈락)"]=(()=>{const m={};for(const l of legs){const o=m[l.mod]||(m[l.mod]=[0,0]);o[0]++;if(l.fail)o[1]++;}return Object.keys(m).map(k=>k+" "+m[k][0]+"/"+m[k][1]).join(", ");})();
  r["런당 포인트(끝난 뒤 지갑)"]=f1(avg(runs.map(r=>r.wallet||0)));r["런당 포인트 최소/중앙/최대"]=(()=>{const a=runs.map(r=>r.wallet||0).sort((x,y)=>x-y);return a[0]+" / "+a[Math.floor(a.length/2)]+" / "+a[a.length-1];})();   // 8단계 (2026-12-07): 스킬을 다 찍기까지 런 수 어림
  r["고른 카드(회수)"]=(()=>{const m={};for(const l of legs)if(l.card)m[l.card]=(m[l.card]||0)+1;return Object.keys(m).sort((a,b)=>m[b]-m[a]).map(k=>k+" "+m[k]).join(", ");})();   // 8단계 (2026-12-07): 봇의 카드 규칙 비교용
  out.bots[name]=r;
  console.log("\n["+name+"]");for(const k in r)if(typeof r[k]!=="object")console.log("  "+k+": "+r[k]);
}
console.log(`\n소요 ${((Date.now()-t0)/1000).toFixed(1)}초`);
if(jsonOut)fs.writeFileSync(jsonOut,JSON.stringify(out,null,1));
