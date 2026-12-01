// 개발용 설정 툴 시험 (19, 1단계). index.html의 게임 스크립트를 화면 없이 돌려 조정값(TUNE)과 개발용 저장(DEV)을 확인한다.
// 사용: node tools/test-dev.js   (실패가 있으면 종료 코드 1)
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm");
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const SCRIPT=(html.match(/<script>\s*([\s\S]*?)<\/script>/)||[])[1];
if(!SCRIPT){console.error("게임 스크립트를 찾지 못했습니다.");process.exit(1);}

// 화면 요소는 무엇을 해도 받아 주는 빈 객체로 대신한다 (tools/sim.js와 같은 방식)
function load({search="",store={}}={}){
  const hole=new Proxy(function(){},{
    get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==="then")return undefined;if(k==="length"||k==="offsetHeight")return 0;if(k==="children")return{length:0};return hole;},
    set(){return true;},apply(){return hole;},construct(){return hole;}});
  const mem=Object.assign({},store);
  const ctx={console,document:{getElementById:()=>hole,querySelectorAll:()=>[],createElement:()=>hole,body:hole,addEventListener(){},pointerLockElement:null},
    addEventListener(){},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},innerWidth:1280,innerHeight:720,performance:{now:()=>0},
    localStorage:{getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v);},removeItem:k=>{delete mem[k];}},Audio:function(){return hole;},
    location:{search}};
  ctx.window=ctx;
  vm.createContext(ctx);
  vm.runInContext(SCRIPT,ctx,{filename:"index.html(script)"});
  return ctx;
}
const run=(c,s)=>vm.runInContext(s,c);
let pass=0,fail=0;
function eq(a,b,label){if(!Object.is(a,b))throw new Error((label?label+": ":"")+"기대 "+JSON.stringify(b)+", 실제 "+JSON.stringify(a));}
function test(name,fn){try{fn();pass++;console.log("  통과  "+name);}catch(e){fail++;console.log("  실패  "+name+" — "+e.message);}}

const WANT={standBase:.22,standNear:.015,seatRec:.8,endRec:1.3,leanK:.6,workBase:0,homeBase:35,
  fatPer:3,fatFloor:60,fatRest:15,fatStep:20,fatS1:.1,fatS2:.2,fatS3:.3,fatWalk:.05,crowdBase:46,crowdLv:3.2,crowdPm:6,capNormal:104,capPacked:128,pressCrowd:.08,
  pCarrier:.3,pCall:.35,pDrunk:.4,drunkDrain:.5,drunkR:58,pRain:.2,pQuiet:.25,pPacked:.15,pEvent:.1,
  bonusDay:15,bonusWk:.1,rerollP:20,tRun:14,tDwell:7.5,seatSpeed:3};
const saved=c=>JSON.parse(run(c,"localStorage.getItem('plan-line2-dev')"));

test("defaults_match_old_constants",()=>{const c=load();
  eq(run(c,"JSON.stringify(TUNE)"),JSON.stringify(WANT));   // 키 36개(2026-12-01: 피로 단계 5개, 앉았을 때 배속 추가), 표 순서, 옛 상수 값
  eq(run(c,"TUNE_DEF.every(d=>d.min<=d.v&&d.v<=d.max&&d.step>0&&tuneClamp(d,d.v)===d.v&&d.when in TUNE_WHEN&&!!d.g&&!!d.n&&!!d.doc)"),true);});
test("stored_ignored_without_debug",()=>{const c=load({store:{"plan-line2-dev":JSON.stringify({v:2,tune:{seatRec:.5},show:{ghost:true}})}});
  eq(run(c,"TUNE.seatRec"),.8);eq(run(c,"DEV.show.ghost"),false);
  run(c,"devSave()");eq(saved(c).tune.seatRec,.5);});   // 디버그가 아닌 세션은 저장값을 덮지 않는다
test("stored_applied_with_debug",()=>{const c=load({search:"?debug=1",store:{"plan-line2-dev":JSON.stringify({v:2,tune:{seatRec:.5},show:{ghost:true}})}});
  eq(run(c,"TUNE.seatRec"),.5);eq(run(c,"DEV.show.ghost"),true);eq(run(c,"DEV.show.zones"),true);});
test("old_format_migrates",()=>{const c=load({search:"?debug=1",store:{"plan-line2-dev":JSON.stringify({ghost:true,homeBase:30})}});
  eq(run(c,"TUNE.homeBase"),30);eq(run(c,"DEV.show.ghost"),true);
  run(c,"devSave()");const s=saved(c);eq(s.v,2);eq(s.tune.homeBase,30);eq("ghost" in s,false);});
test("bad_stored_values",()=>{const c=load({search:"?debug=1",store:{"plan-line2-dev":JSON.stringify({v:2,tune:{seatRec:99,fatPer:"abc",nope:5}})}});
  eq(run(c,"TUNE.seatRec"),2);eq(run(c,"TUNE.fatPer"),3);eq(run(c,"'nope' in TUNE"),false);
  const d=load({search:"?debug=1",store:{"plan-line2-dev":"{"}});eq(run(d,"JSON.stringify(TUNE)"),JSON.stringify(WANT));});
test("tuneSet_snaps_and_saves",()=>{const c=load({search:"?debug=1"});
  eq(run(c,"tuneSet('seatRec',.83)"),.85);eq(run(c,"TUNE.seatRec"),.85);
  eq(saved(c).tune.seatRec,.85);
  eq(run(c,"tuneSet('seatRec',.8)"),.8);eq("seatRec" in saved(c).tune,false);});
test("tuneSet_invalid",()=>{const c=load({search:"?debug=1"});
  eq(run(c,"tuneSet('seatRec','')"),.8);eq(run(c,"tuneSet('seatRec','  ')"),.8);eq(run(c,"tuneSet('seatRec','abc')"),.8);eq(run(c,"tuneSet('seatRec',null)"),.8);
  eq(run(c,"tuneSet('seatRec',-5)"),.2);
  eq(run(c,"tuneSet('nope',1)"),undefined);eq(run(c,"'nope' in TUNE"),false);});
test("devChanged_counts",()=>{const c=load({search:"?debug=1"});
  run(c,"tuneSet('seatRec',1);tuneSet('pRain',.5);devShowSet('ghost',true)");
  eq(run(c,"JSON.stringify(devChanged())"),JSON.stringify({tune:2,show:1,total:3}));
  run(c,"tuneResetGroup('일정')");eq(run(c,"devChanged().tune"),1);
  run(c,"tuneResetAll()");eq(run(c,"devChanged().tune"),0);});
test("card_base_reads_tune",()=>{const c=load({search:"?debug=1"});
  run(c,"tuneSet('homeBase',40);tuneSet('workBase',25)");eq(run(c,"CARD_BASE.home"),40);eq(run(c,"CARD_BASE.work"),25);});

test("old_constant_names_gone",()=>{const src=SCRIPT;   // 상수 30개를 조정값으로 옮긴 뒤에는 옛 이름과 옛 식이 남지 않는다 (주석 포함)
  for(const n of ["SEAT_REC","END_REC","LEAN_K","REROLL_P","EVENT_P","DRUNK_R","T_RUN","T_DWELL","DEVOPT","DEV_DEF"])
    eq(new RegExp("\\b"+n+"\\b").test(src),false,n);
  for(const s of [".22+.015*","?128:104",".08*Math.max","46+3.2*L"])eq(src.includes(s),false,s);});
test("getters_follow_tune",()=>{const c=load({search:"?debug=1"});
  run(c,"tuneSet('fatRest',20);tuneSet('bonusDay',30)");eq(run(c,"FAT.restDay"),20);eq(run(c,"DAY_BONUS.day"),30);});

test("devAct_test_buttons",()=>{const c=load({search:"?debug=1"});   // 표시 탭의 시험 버튼과 키 1·2·3이 같은 동작을 쓴다
  run(c,"devAct('sta')");eq(run(c,"G"),null);   // 통근 중이 아니면 아무것도 하지 않는다
  run(c,"startRun();G={stamina:50,nuis:10,collapse:0,meltUsed:false,melt:0,fx:[],pl:{x:0,y:0}};mode='play'");
  run(c,"devAct('sta')");eq(run(c,"G.stamina"),30);
  run(c,"devAct('nuis')");eq(run(c,"G.nuis"),30);
  run(c,"devAct('full')");eq(run(c,"G.stamina"),run(c,"maxSta()"));
  run(c,"G.stamina=10;devAct('sta')");eq(run(c,"G.stamina"),1);   // 체력은 1 밑으로 내려가지 않는다 (지금 시험 키와 같다)
  run(c,"mode='menu';G.stamina=50;devAct('sta')");eq(run(c,"G.stamina"),50);});

console.log(`통과 ${pass} / 실패 ${fail}`);
process.exit(fail?1:0);
