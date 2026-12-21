// 개발용 설정 툴 시험 (19, 1·2단계). index.html의 게임 스크립트를 화면 없이 돌려 조정값(TUNE)과 개발용 저장(DEV)을 확인한다.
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
  const mem=Object.assign({},store),L={};   // L: window에 단 이벤트 처리 (키 이벤트를 진짜 경로로 보내는 시험용)
  const ctx={console,document:{getElementById:()=>hole,querySelectorAll:()=>[],createElement:()=>hole,body:hole,addEventListener(){},pointerLockElement:null},
    addEventListener(t,f){(L[t]=L[t]||[]).push(f);},__L:L,requestAnimationFrame(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},innerWidth:1280,innerHeight:720,performance:{now:()=>0},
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

const WANT={standBase:.22,standNear:.015,seatRec:.8,seatCap:1,endRec:1.3,leanK:.6,workBase:0,homeBase:35,
  fatPer:3,fatFloor:60,fatRest:15,fatStep:20,fatS1:.1,fatS2:.2,fatS3:.3,fatWalk:.05,crowdBase:52,crowdLv:3.2,crowdPm:6,capNormal:104,capPacked:128,pressCrowd:.08,hardCurve:0,jamFeel:0,hardCap:170,
  pCarrier:.3,pCall:.35,pRunner:.2,pHikers:.4,pField:.4,pLeaner:.4,pBadge:.15,pStroller:.15,pHurt:.15,pVendor:.4,pDrunk:.4,drunkDrain:.5,drunkR:58,spMax:3,spOff:.25,spMonMax:1,spMonK:.6,spBusyK:1.4,spZoneK:1.5,bSindorim:1.5,bGangnamPm:1.4,bHongdae:1.5,bDosim:1.2,gapDosim:.75,pZoneArch:.25,pGame:.4,xferApp:.4,xferAppFake:.2,rushFast:.5,rushSeat:.15,pRain:.2,pQuiet:.25,pPacked:.15,pEvent:.1,
  bonusDay:15,bonusWk:.1,paydayPts:30,rerollP:20,tRun:14,tDwell:7.5,seatSpeed:3,
  gapStep:1,gapEnd:0,frontAdv:.3,rivalR:72,rivalMeR:50,rivalFar:280,perBold:.15,perNorm:.45,perShy:.2,perKind:.1,perTired:.1,tiredT:45,aimP:.6,aimAdv:.15,soOn:1,soGap:6,soReach:50,soWalkT:.4,soSlow:.25,soLook:1,soIntroCam:.8,soIntroEye:1,soIntroHold:.8,soIntroReady:.4,soIntro2:1.8,soChoose:4,soPrevW:120,soGauge:.9,soBoldFast:.85,soShySlow:1.1,soSelfW:.03,soSelfT:.1,soRollT:.15,soReact:.25,soCMax:.78,soNear:.09,soGreen:.09,soGreenMin:.05,soGreenMax:.3,soGreenFront:.08,soGreenBack:.04,soGreenPlan:.05,soGreenShy:.06,soGreenBold:.06,soGreenHip:.03,soGreenXfer:.05,soGreenFat:.02,soGreenLook:.08,soGreenDist:.05,soDistRef:30,soEarlyNuis:6,soGrabNuis:8,soGrabNuisK:2,soBackPts:8,   // v1.5 01 자리 경쟁 (2026-12-10)
  claimR:52,endSlide:.35,snatchP:.6,snatchAt:.8,snatchPtsK:.4,
  topCap:.45,pErrand:.3,errBoost:14,pAct:.65,pSettle:.45,pCard:.35,talkR:95,talkGap:9,flowFri:.35,flowRain:.4,flowVac:.5,flowNoise:.3,flowShow:.6,hubPre:2,hopK:2.2,fakeMove:.25,dozeMiss:.3,pPair:.12,pairSplit:.55,   // v1.5 02 단서와 읽기 (2026-12-10)
  seOn:1,seP:.45,seMax:2,seGap:2,seDur:7,seLook:1,seWeekK:.35,seSayNuis:3,seBoldSay:.4,seEndureK:.7,napRec:1.6,napLate:2,napLightMin:2,napLightMax:5,napDeepMin:1,napDeepMax:3.5,napDeepStMin:1,napDeepStMax:4,napLightSpdMin:.5,napLightSpdMax:1.5,napFirstMin:.5,napFirstMax:3,napClueP:.33,napAnnP:.7,napAmbVol:.1,napHumVol:.01,napAnnBell:.5,napFadeT:3.5,napAnnMin:.15,napAnnMax:.3,napAnnDropW:.5,napAnnVol:.7,napDeep0:.4,napDeepUp:.15,napDeepCap:.85,napEase:1.2,napSpdEase:4,napWakeMin:.6,napWakeMax:1.5,napDeepRec:2,napMissSta:30,napMissSlack:1,workSt:3,workRec:.5,slackCap:3,napMissFat:8,
  vidT:40,vidRec:.7,leanPts:12,talkLong:12,talkSight:.6,candySta:5,elbowP:.6,elbowSta:2,pPet:.3,petK:1.5,petSta:3,scoldT:15,pScold:.7,scoldNuis:6,fakeR:150,fakeCatch:.7,fakeNuis:20,   // v1.5 03 앉아 있을 때 (2026-12-10)
  fieldWk0:2,fieldTries:2,pFieldWk:.6,fieldFirstSure:1,pFieldJung:.75,fieldMinN:3,fieldMaxN:15,fieldKnowN:3,fieldSlack:1,fieldPts:20,fieldPtsPer:4,fieldFatFull:1,fieldWinPts:25,fieldEarlyCrowd:.6,fieldLateCrowd:1,fieldLateDrunk:2,   // v1.5 04 외근 (2026-12-10)
  carMoveMax:2,carPassT:1.6,carGangSta:5,carPeekR:230,carEndCrowd:.92,carXferCrowd:1.35,carXferShare:.3,carNoise:.1,carDef:4,carFarN:4,carFarSec:40,carHeadSec:150,carBlindT:5,carBagNuis:8,carBusyN:60,carNpcIn:.3,carNpcOut:.2,winLamp:8,winSpeed:18,winVmax:26,winBlur:1.2,winOpp:.5,winOppDwell:.5,winOppSpd:22,winOppVol:.06,winOppShake:1,winLead:.3,winTint:1,winRain:1,winRefl:1,winReflA:.5};   // v1.5 07 칸 이동 (2026-12-10), v1.5 08 창밖 (2026-12-14)
const saved=c=>JSON.parse(run(c,"localStorage.getItem('plan-line2-dev')"));

test("defaults_match_old_constants",()=>{const c=load();
  eq(run(c,"JSON.stringify(TUNE)"),JSON.stringify(WANT));   // 키 36개(2026-12-01: 피로 단계 5개, 앉았을 때 배속 추가), 표 순서, 옛 상수 값
  eq(run(c,"TUNE_DEF.every(d=>d.min<=d.v&&d.v<=d.max&&d.step>0&&tuneClamp(d,d.v)===d.v&&d.when in TUNE_WHEN&&!!d.g&&!!d.n&&!!d.doc)"),true);});
test("stored_ignored_without_debug",()=>{const c=load({store:{"plan-line2-dev":JSON.stringify({v:2,tune:{seatRec:.5},show:{ghost:true}})}});
  eq(run(c,"TUNE.seatRec"),.8);eq(run(c,"DEV.show.ghost"),false);
  run(c,"devSave()");eq(saved(c).tune.seatRec,.5);});   // 디버그가 아닌 세션은 저장값을 덮지 않는다
test("stored_applied_with_debug",()=>{const c=load({search:"?dev=1&base=1",store:{"plan-line2-dev":JSON.stringify({v:2,tune:{seatRec:.5},show:{ghost:true}})}});
  eq(run(c,"TUNE.seatRec"),.5);eq(run(c,"DEV.show.ghost"),true);eq(run(c,"DEV.show.zones"),true);});
test("old_format_migrates",()=>{const c=load({search:"?dev=1&base=1",store:{"plan-line2-dev":JSON.stringify({ghost:true,homeBase:30})}});
  eq(run(c,"TUNE.homeBase"),30);eq(run(c,"DEV.show.ghost"),true);
  run(c,"devSave()");const s=saved(c);eq(s.v,2);eq(s.tune.homeBase,30);eq("ghost" in s,false);});
test("bad_stored_values",()=>{const c=load({search:"?dev=1&base=1",store:{"plan-line2-dev":JSON.stringify({v:2,tune:{seatRec:99,fatPer:"abc",nope:5}})}});
  eq(run(c,"TUNE.seatRec"),2);eq(run(c,"TUNE.fatPer"),3);eq(run(c,"'nope' in TUNE"),false);
  const d=load({search:"?dev=1&base=1",store:{"plan-line2-dev":"{"}});eq(run(d,"JSON.stringify(TUNE)"),JSON.stringify(WANT));});
test("tuneSet_snaps_and_saves",()=>{const c=load({search:"?dev=1&base=1"});
  eq(run(c,"tuneSet('seatRec',.83)"),.85);eq(run(c,"TUNE.seatRec"),.85);
  eq(saved(c).tune.seatRec,.85);
  eq(run(c,"tuneSet('seatRec',.8)"),.8);eq("seatRec" in saved(c).tune,false);});
test("tuneSet_invalid",()=>{const c=load({search:"?dev=1&base=1"});
  eq(run(c,"tuneSet('seatRec','')"),.8);eq(run(c,"tuneSet('seatRec','  ')"),.8);eq(run(c,"tuneSet('seatRec','abc')"),.8);eq(run(c,"tuneSet('seatRec',null)"),.8);
  eq(run(c,"tuneSet('seatRec',-5)"),.2);
  eq(run(c,"tuneSet('nope',1)"),undefined);eq(run(c,"'nope' in TUNE"),false);});
test("devChanged_counts",()=>{const c=load({search:"?dev=1&base=1"});
  run(c,"tuneSet('seatRec',1);tuneSet('pRain',.5);devShowSet('ghost',true)");
  eq(run(c,"JSON.stringify(devChanged())"),JSON.stringify({tune:2,show:1,rt:0,total:3}));
  run(c,"tuneResetGroup('일정')");eq(run(c,"devChanged().tune"),1);
  run(c,"tuneResetAll()");eq(run(c,"devChanged().tune"),0);});
test("card_base_reads_tune",()=>{const c=load({search:"?dev=1&base=1"});
  run(c,"tuneSet('homeBase',40);tuneSet('workBase',25)");eq(run(c,"CARD_BASE.home"),40);eq(run(c,"CARD_BASE.work"),25);});

test("old_constant_names_gone",()=>{const src=SCRIPT;   // 상수 30개를 조정값으로 옮긴 뒤에는 옛 이름과 옛 식이 남지 않는다 (주석 포함)
  for(const n of ["SEAT_REC","END_REC","LEAN_K","REROLL_P","EVENT_P","DRUNK_R","T_RUN","T_DWELL","DEVOPT","DEV_DEF"])
    eq(new RegExp("\\b"+n+"\\b").test(src),false,n);
  for(const s of [".22+.015*","?128:104",".08*Math.max","46+3.2*L"])eq(src.includes(s),false,s);});
test("getters_follow_tune",()=>{const c=load({search:"?dev=1&base=1"});
  run(c,"tuneSet('fatRest',20);tuneSet('bonusDay',30)");eq(run(c,"FAT.restDay"),20);eq(run(c,"DAY_BONUS.day"),30);});

test("devAct_test_buttons",()=>{const c=load({search:"?dev=1&base=1"});   // 표시 탭의 시험 버튼과 키 1·2·3이 같은 동작을 쓴다
  run(c,"devAct('sta')");eq(run(c,"G"),null);   // 통근 중이 아니면 아무것도 하지 않는다
  run(c,"startRun();G={stamina:50,nuis:10,collapse:0,meltUsed:false,melt:0,fx:[],pl:{x:0,y:0}};mode='play'");
  run(c,"devAct('sta')");eq(run(c,"G.stamina"),30);
  run(c,"devAct('nuis')");eq(run(c,"G.nuis"),30);
  run(c,"devAct('full')");eq(run(c,"G.stamina"),run(c,"maxSta()"));
  run(c,"G.stamina=10;devAct('sta')");eq(run(c,"G.stamina"),1);   // 체력은 1 밑으로 내려가지 않는다 (지금 시험 키와 같다)
  run(c,"mode='menu';G.stamina=50;devAct('sta')");eq(run(c,"G.stamina"),50);});


/* ---------- 2단계: 개발용 주소 하나(?dev=1), 상황 바로 가기, 개발용 슬롯, 프리셋 6개 ---------- */
test("dev_flag_single",()=>{   // 개발용 주소는 ?dev=1 하나. 예전 ?debug=1도 같은 개발용으로 열린다
  eq(run(load({search:"?dev=1"}),"DEBUG"),true);eq(run(load({search:"?year=2027&dev=1"}),"DEBUG"),true);
  eq(run(load({search:"?debug=1"}),"DEBUG"),true);
  eq(run(load(),"DEBUG"),false);eq(run(load({search:"?dev=10"}),"DEBUG"),false);eq(run(load({search:"?xdev=1"}),"DEBUG"),false);});
const SLOT1={points:321,skills:{obs:1},bestWeek:2,best:{han:2},runs:5,seenHelp:true,seenIntro:true,spent:40,char:"han",dex:{drunk:{met:1,ok:0}},
  items:["bare","cross","shirt","sneaker","pack"],equip:{bag:"pack",cloth:"shirt",shoe:"sneaker",kit:["coffee"]},stock:["suit","hood","eco","boots"]};
const realStore=()=>({"plan-line2-slot":"1","plan-line2-v1":JSON.stringify(SLOT1),"plan-line2-v1-run":JSON.stringify({week:3,day:2,leg:"am",sched:[1],char:"han",at:"platform"}),
  "plan-line2-v1-s2":JSON.stringify(Object.assign({},SLOT1,{points:7,runs:1}))});
const REAL_KEYS=["plan-line2-slot","plan-line2-v1","plan-line2-v1-run","plan-line2-v1-s2","plan-line2-v1-s2-run","plan-line2-v1-s3","plan-line2-v1-s3-run"];
const snap=c=>JSON.stringify(REAL_KEYS.map(k=>run(c,"localStorage.getItem('"+k+"')")));
test("so_timing_judge",()=>{const c=load();   // v1.5 01-4 눈치 순간 타이밍 (2026-12-10): 구역 판정
  const j=(u,w)=>run(c,"soJudge("+u+","+w+")");const C=run(c,"SO_C"),n=run(c,"TUNE.soNear");
  eq(j(C,.18),"green","가운데는 초록");eq(j(C-.09+.001,.18),"green","초록 왼쪽 끝 안");eq(j(C-.09-.01,.18),"early","초록 바로 앞은 이름");eq(j(C+.09+.01,.18),"late","초록 바로 뒤는 늦음");
  eq(j(C-.09-n-.02,.18),"tooEarly","더 앞은 너무 이름");eq(j(C+.09+n+.02,.18),"miss","더 뒤는 놓침");eq(j(1,.18),"miss","끝까지 = 놓침");eq(j(0,.18),"tooEarly","처음 = 너무 이름");});
test("so_green_place",()=>{const c=load();   // 2026-12-15 플레이 의견: 초록 자리가 눈치 순간마다 다르고, 바늘 출발 뒤 사람이 반응할 시간(soReact)보다 앞에는 오지 않는다
  run(c,"window.__pl=(cr,w,T)=>{const so={u0:.05,T,cr};const C=soC(so,w),z=soZones(w,C);return {C,gs:z.gs,l1:z.l1,t:(z.gs-so.u0)*T};}");
  const r=run(c,"TUNE.soReact"),mx=run(c,"TUNE.soCMax");
  for(const w of[.05,.09,.3])for(const T of[.7,.9,1.2]){const a=run(c,"__pl(0,"+w+","+T+")"),b=run(c,"__pl(1,"+w+","+T+")");
    eq(Math.abs(a.t-r)<1e-9,true,"가장 왼쪽은 바늘 출발 "+r+"초 뒤에 초록 시작 (w "+w+", T "+T+")");eq(b.C<=mx+1e-9&&b.l1<=1,true,"가장 오른쪽도 늦음 구역이 게이지 안");eq(a.C<b.C,true,"범위가 있다");}
  eq(run(c,"__pl(0,.09,.9).C")<.45,true,"기본값이면 가운데보다 왼쪽에도 놓인다");
  eq(run(c,"soC({u0:0,T:.9,cr:0,tut:true},.3)"),run(c,"SO_C"),"튜토리얼 연습은 늘 같은 자리");
  eq(run(c,"soJudge(.4,.09,.4)"),"green","판정도 그 자리 기준");eq(run(c,"soJudge(.6,.09,.4)"),"miss");});
test("so_green_dist",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});run(c,"devStartScene({week:1,day:1,leg:'am'})");   // 2026-12-15 플레이 의견: 빈자리까지 내가 상대보다 가까우면 초록이 넓고, 멀면 좁다
  run(c,"window.__o={per:'shy',gz:0,soSelf:{w:0,t:0}};window.__w=dd=>soGreenW({plans:[]},{s:{},opp:__o,look:0,front:true,xf:false,dd})");
  const w=e=>run(c,e),d=w("TUNE.soGreenDist"),r=w("TUNE.soDistRef");
  eq(w("__w(20)")>w("__w(0)"),true,"내가 더 가까우면 넓다");eq(w("__w(-20)")<w("__w(0)"),true,"내가 더 멀면 좁다");
  eq(Math.abs(w("__w("+r*5+")")-w("__w(0)")-d)<1e-9,true,"아무리 가까워도 soGreenDist까지");eq(Math.abs(w("__w(0)")-w("__w(-"+r*5+")")-d)<1e-9,true,"아무리 멀어도 soGreenDist까지");
  eq(w("__w(undefined)"),w("__w(0)"),"거리를 모르면 보정 없음");
  w("devStartScene({week:1,day:1,leg:'am',door:-1})");w("startLeg(1)");w("G.so=null;G.soCd=0;devAct('so_good')");eq(w("typeof G.so.dd"),"number","실제 눈치 순간은 뜨는 순간의 거리 차이를 잰다");eq(w("G.so.dd>0"),true,"유리한 시험 장면은 내가 좌석 앞");});
test("so_far_reach",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});const w=e=>run(c,e);   // 2026-12-18 기획자 승인: 맞수 도전 거리 50px, 사이에 선 사람 너머로는 도전 못 함, 이기면 걸어가 앉는다
  w("devStartScene({week:1,day:1,leg:'am',door:-1})");w("startLeg(1)");w("G.so=null;G.ps=[];window.__s=G.seats.find(s=>typeof s.zone==='number'&&s.k===3&&!s.pink&&!s.elder);__s.occ=null;__s.rival='player';G.pl.seat=null;window.__at=(x,y)=>{G.pl.x=__s.fx+x;G.pl.y=__s.fy+y;}");
  eq(w("TUNE.rivalMeR"),50,"내 도전 거리");eq(w("TUNE.rivalR"),72,"봇 맞수 거리는 그대로");
  eq(w("__at(0,45);meChal(__s)"),true,"45px 뒤에서는 도전");eq(w("__at(0,60);meChal(__s)"),false,"60px 뒤에서는 못 함");eq(w("canReach(__s)"),false,"60px 뒤에서는 앉지도 못함");
  w("G.ps=[{state:'standing',x:__s.fx,y:__s.fy}]");eq(w("__at(0,40);meChal(__s)"),false,"앞사람 바로 뒤에서는 도전 못 함");eq(w("canReach(__s)"),false,"앞사람 너머로 앉지 못함");
  eq(w("__at(34,0);seatBlocked(__s)"),false,"옆 좌석 앞에서 나란히는 막히지 않음");
  eq(w("const q=G.gaps.find(q=>gapOn(q.ring)&&q.seats.includes(__s));q?(G.pl.x=q.fx,G.pl.y=q.fy,seatBlocked(__s)):false"),false,"사이 칸에서는 앞사람과 다툰다");
  w("G.ps=[];__at(0,40);soWalkTo(__s)");eq(w("!!G.soWalk&&!G.pl.seat&&__s.yg===true&&!seatFree(__s)"),true,"앞줄이 아니면 걸어가고 그동안 자리는 내 것");
  w("trySit(null)");eq(w("!G.pl.seat"),true,"걸어가는 동안 E는 받지 않음");w("soWalkTick(.2)");eq(w("!G.pl.seat"),true,"0.2초에는 아직 걷는 중");w("soWalkTick(.25)");eq(w("G.pl.seat===__s&&!__s.yg&&!G.soWalk"),true,"0.4초 뒤 앉음");
  w("G.pl.seat=null;__s.occ=null;__at(5,0);soWalkTo(__s)");eq(w("G.pl.seat===__s&&!G.soWalk"),true,"앞줄이면 바로 앉음");});
test("so_green_width",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});run(c,"devStartScene({week:1,day:1,leg:'am'})");   // 초록 너비: 넓히는 조건·좁히는 조건·상한·하한
  run(c,"window.__o={per:'norm',gz:0,soSelf:{w:0,t:0}};window.__w=o=>soGreenW({plans:[]},Object.assign({s:{},opp:__o,look:0,front:false,xf:false},o||{}))");
  const w=e=>run(c,e),base=w("__w()");
  eq(w("__w({front:true})")>base,true,"정면 칸이면 넓다");eq(w("__o.per='shy';__w()")>base,true,"소심한 상대면 넓다");eq(w("__o.per='bold';__w({front:true})")<w("__o.per='norm';__w({front:true})"),true,"뻔뻔한 상대면 좁다 (정면 칸 기준: 뒤에서 도전하면 보통 상대도 하한이다)");
  eq(w("__o.per='shy';__w({look:99})")>w("__o.per='shy';__w()"),true,"눈짓 준비를 하면 넓다");eq(w("__o.per='bold';__w({look:99})"),w("__o.per='bold';__w()"),"뻔뻔한 상대에게 눈짓은 소용없다");
  w("TUNE.soGreen=5");eq(w("__o.per='norm';__w()"),w("TUNE.soGreenMax"),"상한");w("TUNE.soGreen=-5");eq(w("__w()"),w("TUNE.soGreenMin"),"하한");});
test("so_self_diff",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});run(c,"devStartScene({week:1,day:1,leg:'am'})");   // 2026-12-14 승객마다 타고난 초록 너비 차이: 같은 승객은 늘 같고, 승객끼리는 다르다
  run(c,"window.__w=o=>soGreenW({plans:[]},{s:{},opp:o,look:0,front:true,xf:false})");
  eq(run(c,"(()=>{const o={per:'norm',gz:0};return __w(o)===__w(o);})()"),true,"같은 승객은 같은 너비");
  eq(run(c,"(()=>{const a={per:'norm',gz:0,soSelf:{w:1,t:0}},b={per:'norm',gz:0,soSelf:{w:-1,t:0}};return Math.abs(__w(a)-__w(b)-2*TUNE.soSelfW)<1e-9;})()"),true,"승객끼리 ±soSelfW만큼 다르다");});
test("scene_needs_dev",()=>{const c=load({store:realStore()});eq(run(c,"devStartScene({week:3})"),false);eq(run(c,"SLOT"),1);eq(run(c,"run"),null);});
test("presets_all_start",()=>{   // 프리셋 10개(v1.5 04 외근 4개 더함)가 모두 그 상황으로 시작된다 (19 8장 2단계 확인)
  eq(run(load(),"DEV_PRESETS.length"),10);
  const want=[
    {w:1,d:3,leg:"pm",chk:"G.ps.some(p=>p.sp==='drunk'&&p.state==='standing')"},
    {w:1,d:1,leg:"am",chk:"G.ps.some(p=>p.sp==='carrier')&&!!G.carrier&&G.ps.some(p=>p.sp==='call')"},
    {w:1,d:2,leg:"am",chk:"isRain()&&eq('umbrella')"},
    {w:2,d:2,leg:"pm",chk:"!!G.evSt&&G.route.includes(G.evSt)"},
    {w:1,d:1,leg:"am",chk:"CH().k==='han'&&G.route.includes('사당')&&!!G.mod.packed&&eq('grip')"},
    {w:6,d:4,leg:"pm",chk:"JSON.stringify(pressCount())===JSON.stringify({special:2,event:2,rival:2})&&SKILLS.every(s=>sk(s.k)===s.cost.length)"},
    {w:2,d:2,leg:"am",chk:"CH().k==='han'&&G.route[0]==='신림'&&G.route[G.N]==='홍대입구'&&G.fw.visit===1&&G.fw.un&&!G.known.has('홍대입구')&&G.known.has('강남')&&slackN()===TUNE.fieldSlack&&sk('obs')===1"},   // v1.5 04
    {w:2,d:2,leg:"am",chk:"G.route[G.N]==='홍대입구'&&G.fw.visit===3&&!G.fw.un&&G.known.has('홍대입구')"},
    {w:3,d:1,leg:"pm",chk:"CH().k==='jung'&&G.route[G.N]==='잠실'&&run.fx.fieldPm==='early'&&G.N>=3&&G.N<=15&&G.route[0]!=='시청'"},
    {w:2,d:3,leg:"pm",chk:"G.route[0]==='잠실'&&G.route[G.N]==='신림'&&run.fx.fieldPm==='late'&&run.fx.drunk===TUNE.fieldLateDrunk&&G.ps.some(p=>p.sp==='drunk')"}];
  for(let i=0;i<want.length;i++)for(let rep=0;rep<8;rep++){const c=load({search:"?dev=1&base=1",store:realStore()}),before=snap(c),lab="프리셋 "+(i+1)+" ";
    eq(run(c,"devPresetApply(DEV_PRESETS["+i+"]);DEV.scene.door="+(rep%4)+";devStartScene(DEV.scene)"),true,lab+"시작");
    eq(run(c,"mode"),"play",lab+"화면");eq(run(c,"SLOT"),0,lab+"슬롯");
    eq(run(c,"run.week"),want[i].w,lab+"주차");eq(run(c,"run.day"),want[i].d,lab+"요일");eq(run(c,"G.legKey"),want[i].leg,lab+"출퇴근");
    eq(run(c,"!!G.tut"),false,lab+"튜토리얼");eq(run(c,want[i].chk),true,lab+"상황");
    eq(snap(c),before,lab+"슬롯 1~3 저장");}});
test("scene_cells_apply",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});
  run(c,"devStartScene({char:'jung',week:4,day:4,leg:'pm',mod:'delay',press:{special:0,event:3,rival:1},sta:55,fat:45,pts:777,skills:{bal:2,zzz:9},items:'custom',equip:{bag:'bare',kit:['coffee','book']},sp:{backpack:'off',sprawl:'off',carrier:'off',call:'off',drunk:'sit',vendor:'off',runner:'off',hikers:'off',field:'off',leaner:'off',badge:'off',stroller:'off',hurt:'off'},plan:['stamina','quiet','nope'],door:-1})");
  eq(run(c,"mode"),"platform");eq(run(c,"CH().k"),"jung");eq(run(c,"run.mod===MODS[3]"),true,"지연");
  eq(run(c,"JSON.stringify(pressCount())"),JSON.stringify({special:0,event:3,rival:1}));
  eq(run(c,"run.fatigue"),45);eq(run(c,"run.stamina"),55);eq(run(c,"profile.points"),777);
  eq(run(c,"JSON.stringify(profile.skills)"),JSON.stringify({bal:2}));eq(run(c,"JSON.stringify(profile.equip.kit)"),JSON.stringify(["coffee"]),"맨몸은 소지품 1칸");
  eq(run(c,"JSON.stringify(run.picks)"),JSON.stringify(["stamina","quiet"]));
  run(c,"startLeg(2)");
  eq(run(c,"G.ps.filter(p=>p.sp).map(p=>p.sp+':'+p.state).join()"),"drunk:seated");eq(run(c,"G.carrier||null"),null);eq(run(c,"G.dp.length"),2);
  eq(run(c,"run.dev1"),null);   // 특수 승객 고정은 그 통근 한 번만
  eq(run(c,"pressLine().length>0&&pressList().length>0"),true);});
test("scene_defaults_follow_profile",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});   // 캐릭터·장착은 쓰던 슬롯 것, 스킬은 없음, 체력 가득
  run(c,"profile.char='oh';devStartScene({})");
  eq(run(c,"CH().k"),"oh");eq(run(c,"profile.equip.bag"),"pack");eq(run(c,"JSON.stringify(profile.skills)"),"{}");eq(run(c,"run.stamina"),run(c,"maxSta()"));
  run(c,"devStartScene({skills:'profile'})");eq(run(c,"profile.skills.obs"),1,"개발용 슬롯에서 다시 시작해도 쓰던 슬롯의 스킬");eq(run(c,"profile.points"),0);});
test("dev_slot_keeps_real_slots",()=>{const c=load({search:"?dev=1&base=1",store:realStore()}),before=snap(c);   // 슬롯 1~3의 기록이 바뀌지 않는다 (19 8장 2단계 확인)
  run(c,"devStartScene({week:2,day:4,leg:'pm',door:0,pts:50})");
  run(c,"G.pts=30;G.stamina=40;endLeg(false)");eq(run(c,"mode"),"result");eq(run(c,"profile.points>50"),true);eq(snap(c),before,"통근 정산 뒤");
  run(c,"showWeekend();restDay()");eq(snap(c),before,"주말 뒤");
  run(c,"finishRun('quit',null,0)");eq(run(c,"mode"),"over");eq(snap(c),before,"런 종료 뒤");
  eq(run(c,"devAgainBtn().includes('같은 상황 다시')"),true);
  run(c,"devStartScene(DEV.last)");eq(run(c,"run.week"),2);eq(run(c,"mode"),"play");
  run(c,"showMenu()");eq(run(c,"SLOT"),1);eq(run(c,"profile.points"),321);eq(run(c,"profile.runs"),5);eq(run(c,"devAgainBtn()"),"");eq(snap(c),before,"타이틀로 돌아온 뒤");
  eq(run(c,"[1,2,3].map(n=>slotInfo(n).used).join()"),"true,true,false","불러오기 목록에 개발용 슬롯은 없다");
  eq(run(c,"loadRun().week"),3,"쓰던 슬롯의 런은 그대로");});
test("scene_from_run_and_user_preset",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});
  run(c,"startRun();run.week=3;run.day=2;run.leg='pm';run.fatigue=12;run.stamina=64;devSceneFromRun()");
  eq(run(c,"[DEV.scene.char,DEV.scene.week,DEV.scene.day,DEV.scene.leg,DEV.scene.sta,DEV.scene.fat,DEV.scene.equip.bag,DEV.scene.skills.obs].join()"),"han,3,2,pm,64,12,pack,1");
  run(c,"tuneSet('seatRec',.5);devPresetSave(' 내 상황 ',true);tuneResetAll();DEV.scene=devSceneFix({});devPresetApply(DEV.presets[0])");
  eq(run(c,"DEV.presets.length+':'+DEV.presets[0].n+':'+DEV.scene.week+':'+TUNE.seatRec"),"1:내 상황:3:0.5");
  const d=load({search:"?dev=1&base=1",store:{"plan-line2-dev":run(c,"localStorage.getItem('plan-line2-dev')")}});   // 새로고침해도 칸과 프리셋이 남는다
  eq(run(d,"DEV.presets[0].n+':'+DEV.presets[0].tune.seatRec+':'+DEV.scene.week+':'+DEV.scene.leg"),"내 상황:0.5:3:pm");
  run(d,"devPresetDel('내 상황')");eq(run(d,"DEV.presets.length"),0);
  eq(run(load({store:{"plan-line2-dev":run(c,"localStorage.getItem('plan-line2-dev')")}}),"DEV.presets.length+':'+DEV.scene.week"),"0:1","평소 주소에서는 읽지 않는다");});

/* ---------- 3-A단계: 바뀐 값 복사, 내보내기·불러오기, 시뮬레이터 --tune=, 배속·체력 고정, 지금 일으키기, 하차역·수치 보기 ---------- */
test("tune_load_resets_and_reports",()=>{const c=load({search:"?dev=1&base=1"});   // 파일·프리셋의 수치를 통째로: 적히지 않은 값은 기본값
  run(c,"tuneSet('pRain',.5)");
  const r=JSON.parse(run(c,"JSON.stringify(tuneLoad({seatRec:.83,homeBase:99,nope:1,fatPer:'x'}))"));
  eq(JSON.stringify(r.set),JSON.stringify({seatRec:.85,homeBase:60}));eq(r.unknown.join(),"nope");eq(r.bad.join(),"fatPer");
  eq(run(c,"TUNE.pRain"),.2,"적히지 않은 값은 기본값");eq(saved(c).tune.homeBase,60);eq("pRain" in saved(c).tune,false);});
test("export_import_round_trip",()=>{const c=load({search:"?dev=1&base=1"});
  run(c,"tuneSet('seatRec',.7);devPresetSave('비 퇴근',true)");
  const file=run(c,"JSON.stringify(devExport())"),o=JSON.parse(file);
  eq(o.kind,"plan-line2-dev");eq(o.v,1);eq(o.tune.seatRec,.7);eq(o.presets[0].n,"비 퇴근");eq(/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(o.at),true,"내보낸 때");
  const d=load({search:"?dev=1&base=1"}),r=JSON.parse(run(d,"JSON.stringify(devImport("+file+"))"));
  eq(r.ok,true);eq(r.tune,1);eq(r.presets,1);eq(run(d,"TUNE.seatRec"),.7);eq(run(d,"DEV.presets[0].tune.seatRec"),.7);
  eq(saved(d).tune.seatRec,.7,"불러온 값은 저장된다");});
test("import_rejects_bad",()=>{const c=load({search:"?dev=1&base=1"});run(c,"tuneSet('seatRec',.7)");
  for(const bad of ["null","5","'abc'","({foo:1})","[]","({tune:5})","({presets:'x'})"]){eq(run(c,"devImport("+bad+").ok"),false,bad);eq(run(c,"TUNE.seatRec"),.7,bad+" 수치 그대로");eq(run(c,"DEV.presets.length"),0,bad+" 프리셋 그대로");}});
test("import_presets_merge_cap",()=>{const c=load({search:"?dev=1&base=1"});
  run(c,"for(let i=0;i<29;i++)devPresetSave('p'+i,false)");
  const r=JSON.parse(run(c,"JSON.stringify(devImport({presets:[{n:'p0',sc:{week:5}},{n:'새1',sc:{}},{n:'새2',sc:{}},{n:'',sc:{}}]}))"));
  eq(r.ok,true);eq(r.tune,null);eq(r.presets,2);eq(r.dropped,1);
  eq(run(c,"DEV.presets.length"),30);eq(run(c,"DEV.presets.find(p=>p.n==='p0').sc.week"),5,"같은 이름은 바꾼다");
  eq(run(c,"DEV.presets.some(p=>p.n==='새2')"),false,"30개를 넘는 것은 버린다");});
test("changed_text",()=>{const c=load({search:"?dev=1&base=1"});eq(run(c,"devChangedText()"),"");
  run(c,"tuneSet('homeBase',30);tuneSet('seatRec',.7)");
  eq(run(c,"devChangedText()"),"앉은 회복 (초당) 0.8 → 0.7, 집 기준 회복 35 → 30");});
test("dev_ticks_speed",()=>{const c=load({search:"?dev=1&base=1"});   // 배속: 시간을 키우지 않고 한 화면에 계산을 여러 번 (×0.5만 시간 절반)
  eq(run(c,"JSON.stringify(devTicks(.02,false))"),JSON.stringify({n:1,dt:.02}));eq(run(c,"devTicks(.02,true).n"),6,"앉은 채 건너뛰기는 지금처럼 6번");
  run(c,"DEV_RT.speed=4");eq(run(c,"devTicks(.02,false).n"),4);eq(run(c,"devTicks(.02,false).dt"),.02);eq(run(c,"devTicks(.02,true).n"),24);
  run(c,"DEV_RT.speed=.5");eq(run(c,"JSON.stringify(devTicks(.02,false))"),JSON.stringify({n:1,dt:.01}));
  const p=load();run(p,"DEV_RT.speed=4");eq(run(p,"JSON.stringify(devTicks(.02,false))"),JSON.stringify({n:1,dt:.02}),"평소 주소에서는 배속 없음");});
test("rt_counts_not_saved",()=>{const c=load({search:"?dev=1&base=1"});   // 체력 고정·배속은 저장하지 않고 구석 표시에 센다 (2026-12-04 결정)
  run(c,"DEV_RT.speed=2;DEV_RT.staLock=true;tuneSet('seatRec',.7)");
  eq(run(c,"JSON.stringify(devChanged())"),JSON.stringify({tune:1,show:0,rt:2,total:3}));
  const s=saved(c);eq(JSON.stringify(s).includes("staLock")||JSON.stringify(s).includes("speed"),false,"저장하지 않는다");
  eq(run(load({search:"?dev=1&base=1",store:{"plan-line2-dev":JSON.stringify(s)}}),"DEV_RT.speed+':'+DEV_RT.staLock"),"1:false","새로고침하면 꺼진다");});
test("sta_lock_holds",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});   // 체력 고정: 통근 중 체력이 줄지 않는다. 늘어나는 것은 그대로, 시험 버튼 -20은 들어간다
  run(c,"devStartScene({week:3,day:1,leg:'am',door:0,sta:60,sp:Object.fromEntries(DEV_SP.map(k=>[k,'off']))});for(let i=0;i<400&&G.phase!=='run';i++)update(1/30)");
  eq(run(c,"G.phase"),"run");
  const s0=run(c,"G.stamina");run(c,"for(let i=0;i<150;i++)update(1/30)");
  eq(run(c,"G.stamina<"+s0),true,"끄면 서서 줄어든다");eq(run(c,"G.devRate.sta<0"),true,"게임 초당 체력 변화");
  run(c,"DEV_RT.staLock=true");const s1=run(c,"G.stamina");run(c,"for(let i=0;i<150;i++)update(1/30)");
  eq(run(c,"G.stamina>="+s1),true,"켜면 줄지 않는다");eq(run(c,"G.devRate.sta<0"),true,"초당 변화는 고정 전 값으로 보인다");
  run(c,"devAct('sta')");run(c,"update(1/30)");eq(run(c,"G.stamina<="+s1+"-19"),true,"시험 버튼 체력 -20은 그대로 들어간다");
  run(c,"DEV_RT.staLock=false");const s2=run(c,"G.stamina");run(c,"for(let i=0;i<150;i++)update(1/30)");eq(run(c,"G.stamina<"+s2),true,"끄면 다시 줄어든다");});
const SP_OFF="Object.fromEntries(DEV_SP.map(k=>[k,'off']))";   // 상황 탭이 다루는 특수 승객 모두 안 나옴 (유형이 늘어도 따라간다)
test("act_jolt",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});   // 지금 일으키기: 급정거 (1초 뒤, 달리는 중에만)
  run(c,"devStartScene({week:1,day:1,leg:'am',door:0,sp:"+SP_OFF+"})");eq(run(c,"G.phase==='run'"),false);eq(run(c,"devAct('jolt')"),false,"정차 중에는 안 됨");
  run(c,"for(let i=0;i<400&&G.phase!=='run';i++)update(1/30)");
  const n=run(c,"G.jolts.length");eq(run(c,"devAct('jolt')"),true);eq(run(c,"G.jolts.length"),n+1);
  eq(run(c,"Math.abs(G.jolts[G.jolts.length-1].at-G.t-1)<1e-9"),true,"1초 뒤");
  run(c,"for(let i=0;i<36;i++)update(1/30)");eq(run(c,"G.jolts[G.jolts.length-1].done"),true);});
test("act_next",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});   // 다음 역으로: 빨리 감기 (화면 없이 계산을 도착까지)
  run(c,"devStartScene({week:1,day:1,leg:'am',door:0,sp:"+SP_OFF+"})");const st=run(c,"G.st"),s=run(c,"G.stamina");
  eq(run(c,"devAct('next')"),true);eq(run(c,"G.st"),st+1);eq(run(c,"G.phase"),"dwell");eq(run(c,"G.stamina<"+s),true,"서서 지나면 체력이 준다");
  eq(run(c,"devAct('next')"),true);eq(run(c,"G.st"),st+2,"정차 중에 누르면 출발해서 그다음 역까지");
  run(c,"G.tut={}");eq(run(c,"devAct('next')"),false,"튜토리얼에서는 안 됨");
  run(c,"G.tut=null;G.ending=1");eq(run(c,"devAct('next')"),false,"도착 연출 중에는 안 됨");
  run(c,"G.ending=null;G.st=G.N");eq(run(c,"devAct('next')"),false,"종점에서는 안 됨");});
test("act_yield",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});   // 다음 역에서 어르신 양보: 앉아 있을 때만. 그 통근에 이미 양보가 있었어도
  run(c,"devStartScene({week:1,day:1,leg:'am',door:0,sp:"+SP_OFF+"})");
  eq(run(c,"devAct('yield')"),false,"서 있으면 안 됨");
  run(c,"{let s=G.seats.find(x=>!x.occ&&!x.pink&&!x.exiting);if(!s){s=G.seats.find(x=>!x.pink&&x.occ&&x.occ!=='player');const q=s.occ;G.ps=G.ps.filter(p=>p!==q);s.occ=null;}G.pl.x=s.fx;G.pl.y=s.fy;trySit(s);}");   // 출근길 첫 역의 빈자리는 대개 배려석·노약자석뿐이고 가끔 그마저 없다 (양보는 배려석만 뺀다). 없으면 한 자리를 비운다
  eq(run(c,"!!G.pl.seat"),true,"앉음");
  eq(run(c,"devAct('yield')"),true);run(c,"G.yieldDone=true;devAct('next')");
  eq(run(c,"!!G.yieldEv&&G.yieldEv.p.arch==='elder'"),true,"다음 역에서 어르신이 탄다");eq(run(c,"G.devYield"),false,"한 번만");
  eq(run(c,"devAct('yield')"),false,"양보 사건이 있는 동안은 안 됨");});
test("act_next_swept",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});   // 최종 검토 1: 빨리 감는 도중 환승역에서 쓸려 내리면 그렇게 알린다 (통근이 끝났다고 하지 않는다)
  run(c,"devStartScene({week:1,day:1,leg:'am',door:0,sp:"+SP_OFF+"});var __t=[];toast=function(m){__t.push(String(m));};G.sweptNow=true");
  eq(run(c,"devAct('next')"),true);eq(run(c,"mode"),"reboard");
  eq(run(c,"__t.some(m=>m.includes('쓸려 내렸습니다'))"),true,"쓸려 내림 알림");eq(run(c,"__t.some(m=>m.includes('통근이 끝났습니다'))"),false,"통근이 끝났다고 하지 않는다");});
test("show_dest_nums",()=>{const c=load({search:"?dev=1&base=1"});   // 하차역 보기·수치 보기: 기본은 끔, 켜면 저장되고 표시 탭 개수에 센다
  eq(run(c,"DEV.show.dest+':'+DEV.show.nums"),"false:false");
  run(c,"devShowSet('dest',true);devShowSet('nums',true)");eq(run(c,"devChanged().show"),2);
  eq(run(load({search:"?dev=1&base=1",store:{"plan-line2-dev":JSON.stringify(saved(c))}}),"DEV.show.dest+':'+DEV.show.nums"),"true:true","새로고침해도 남는다");
  eq(run(load({store:{"plan-line2-dev":JSON.stringify(saved(c))}}),"DEV.show.dest"),false,"평소 주소에서는 읽지 않는다");});

test("zone_display_setting",()=>{   // 손잡이 영역 표시 (20, 7단계): 본 게임은 늘 옅게(1), 일시정지 설정으로 끔(0, 슬롯 프로필에 저장). 키·예고·튜토리얼은 진하게(2). 개발용 주소에서는 표시 탭 칸이 우선
  const c=load();eq(run(c,"zoneMode({})"),1,"기본 켬");eq(run(c,"zoneMode({zoneShow:true})"),2,"손잡이 키");eq(run(c,"zoneMode({tut:{zones:true}})"),2,"튜토리얼");
  run(c,"profile.zones=false;saveProfile()");eq(run(c,"zoneMode({})"),0,"끔");eq(run(c,"zoneMode({zoneShow:true})"),2,"꺼도 키를 누르면 보인다");
  eq(run(load({store:{"plan-line2-v1":run(c,"localStorage.getItem('plan-line2-v1')")}}),"zoneMode({})"),0,"새로고침해도 끔");
  const d=load({search:"?dev=1&base=1"});eq(run(d,"zoneMode({})"),2,"개발용 칸 켬(기본): 진하게");
  run(d,"devShowSet('zones',false)");eq(run(d,"zoneMode({})"),0,"개발용 칸 끔: 옅은 바닥도 끔");eq(run(d,"zoneMode({zoneShow:true})"),2);});

test("import_message_details",()=>{const c=load({search:"?dev=1&base=1"});   // 불러오기 알림: 못 읽은 프리셋 수, 범위에 맞춘 수치, 목록에 없는 이름은 5개까지 (3-A에서 미룬 점)
  const r=JSON.parse(run(c,"JSON.stringify(devImport({tune:{homeBase:99,seatRec:.7,a1:1,a2:1,a3:1,a4:1,a5:1,a6:1,a7:1},presets:[{n:'좋음',sc:{}},{nope:1},5,{n:''}]}))"));
  eq(r.ok,true);eq(r.presets,1);eq(r.skipped,3,"못 읽은 프리셋");
  eq(r.msg.includes("못 읽은 프리셋 3개"),true,r.msg);eq(r.msg.includes("범위에 맞춘 수치 1개 (집 기준 회복 60)"),true,r.msg);
  eq(r.msg.includes("a1, a2, a3, a4, a5 외 2개"),true,r.msg);eq(r.msg.includes("a6"),false,"6번째 이름부터는 적지 않는다");});
/* ---------- 3-B단계: 승객 배치 고정 (같은 시드면 승강장 혼잡도, 시작 때 배치·하차역·특수 승객, 역마다 처음 타는 승객이 같다) ---------- */
const FIX_SNAP="JSON.stringify({crowd:run.crowd.map(c=>+c.w.toFixed(6)),mod:MODS.indexOf(run.mod),ps:G.ps.map(p=>[p.arch,p.state,Math.round(p.x),Math.round(p.y),p.dest,p.sp||'',p.seat?G.seats.indexOf(p.seat):-1].join()).join(';')})";
const fixStart=(seed,skew)=>{const c=load({search:"?dev=1&base=1",store:realStore()});   // skew: 시작 전에 무작위를 몇 번 더 뽑아, 두 실행의 무작위 흐름을 어긋나게 한다
  run(c,"for(let i=0;i<"+(skew||0)+";i++)Math.random()");run(c,"devStartScene({week:3,day:2,leg:'pm',door:1,fix:"+seed+"})");return c;};
test("fix_scene_field",()=>{const c=load({search:"?dev=1&base=1"});
  eq(run(c,"devSceneFix({fix:'42'}).fix"),42);eq(run(c,"devSceneFix({fix:-3}).fix"),0);eq(run(c,"devSceneFix({fix:'abc'}).fix"),0);
  eq(run(c,"devSceneFix({}).fix"),0,"기본은 끔");eq(run(c,"devSceneFix({fix:123456}).fix"),99999);
  run(c,"DEV.scene=devSceneFix({fix:7});devPresetSave('고정',false)");eq(run(c,"DEV.presets[0].sc.fix"),7,"프리셋에 남는다");});
test("fix_same_seed_same_start",()=>{const a=fixStart(42,0),b=fixStart(42,37);
  eq(run(a,"run.devSeed"),42);eq(run(a,"mode"),"play");eq(run(b,"mode"),"play");
  eq(run(a,FIX_SNAP),run(b,FIX_SNAP),"같은 시드면 승강장 혼잡도·지연, 시작 때 승객 배치·하차역·특수 승객이 같다");});
test("fix_seed_matters",()=>{
  eq(run(fixStart(42,0),FIX_SNAP)!==run(fixStart(43,0),FIX_SNAP),true,"시드가 다르면 다르다");
  eq(run(fixStart(0,0),FIX_SNAP)!==run(fixStart(0,37),FIX_SNAP),true,"끄면 지금처럼 그때그때 다르다");
  eq(run(fixStart(0,0),"run.devSeed"),0);});
test("fix_station_boarders",()=>{   // 역마다 처음 타는 승객: 서 있는 사람 수에 따라 타는 수는 한두 명 달라질 수 있어 짧은 쪽 길이까지 견준다
  const board=c=>{run(c,"var __ids=new Set(G.ps.map(p=>p.id));for(let i=0;i<3000&&G.st<1&&mode==='play';i++)update(1/30)");
    return JSON.parse(run(c,"JSON.stringify(G.ps.filter(p=>p.state==='boarding'&&!__ids.has(p.id)).map(p=>[p.arch,p.dest,p.door.i].join()))"));};
  const a=board(fixStart(42,0)),b=board(fixStart(42,37)),n=Math.min(a.length,b.length);
  eq(n>=1,true,"1번째 역에서 탄 사람이 있다");eq(JSON.stringify(a.slice(0,n)),JSON.stringify(b.slice(0,n)));});
test("fix_later_stations",()=>{   // 최종 검토 1: 2번째 역부터도 처음 타는 승객과 덜컹 시각이 같다 (아무것도 하지 않아도 앉는 승객이 하차역을 다시 뽑는 등 앞선 뽑기 횟수가 달라지던 것)
  const trace=skew=>{const c=fixStart(42,skew);
    run(c,"{let s=G.seats.find(x=>!x.occ&&!x.pink&&!x.elder&&!x.exiting);if(!s){s=G.seats.find(x=>!x.pink&&!x.elder&&x.occ&&x.occ!=='player');const q=s.occ;G.ps=G.ps.filter(p=>p!==q);s.occ=null;}G.pl.x=s.fx;G.pl.y=s.fy;trySit(s);}");   // 일반석에 앉아 있으면 쓸려 내리지 않고 민폐도 오르지 않는다
    return JSON.parse(run(c,"(()=>{const out=[],known=new Set(G.ps.map(p=>p.id));let st=G.st,ph=G.phase;for(let i=0;i<20000&&G.st<5&&mode==='play';i++){update(1/30);"
      +"if(G.phase==='run'&&ph!=='run')out.push('j'+G.st+':'+G.jolts.map(j=>j.at.toFixed(3)).join('/'));ph=G.phase;"
      +"if(G.st!==st){st=G.st;const nb=G.ps.filter(p=>p.state==='boarding'&&!known.has(p.id));out.push('b'+st+':'+(nb[0]?[nb[0].arch,nb[0].dest,nb[0].door.i].join():'-'));for(const p of G.ps)known.add(p.id);}}return JSON.stringify(out);})()"));};
  const a=trace(0),b=trace(37);eq(a.length>=9,true,"5개 역까지 갔다 ("+a.length+")");eq(JSON.stringify(a),JSON.stringify(b));});
test("fix_week_and_preset",()=>{   // 최종 검토 3·4: 시작 때 만드는 주간 일정도 같고, 기본 프리셋을 눌러도 시드가 꺼지지 않는다
  const wk=c=>run(c,"JSON.stringify(run.sched.map(o=>[!!o.rain,!!o.quiet,!!o.packed,o.event?o.event.st:'',o.hol||''].join()))");
  eq(wk(fixStart(42,0)),wk(fixStart(42,37)),"그 주의 일정이 같다");
  const c=load({search:"?dev=1&base=1"});run(c,"DEV.scene=devSceneFix({fix:42});devPresetApply(DEV_PRESETS[0])");eq(run(c,"DEV.scene.fix"),42,"기본 프리셋은 시드를 그대로 둔다");
  run(c,"devPresetApply({n:'내것',sc:{fix:7}})");eq(run(c,"DEV.scene.fix"),7,"시드를 적은 프리셋은 그 시드로");
  run(c,"devPresetApply({n:'끔',sc:{fix:0}})");eq(run(c,"DEV.scene.fix"),0,"끔으로 저장한 프리셋은 끈다");});
test("fix_skip_train_and_again",()=>{   // 열차 한 대 보내기 뒤에도, 같은 상황 다시도 같다
  const viaSkip=skew=>{const c=load({search:"?dev=1&base=1",store:realStore()});run(c,"for(let i=0;i<"+skew+";i++)Math.random()");
    run(c,"devStartScene({week:3,day:2,leg:'pm',door:-1,fix:42});skipTrain();startLeg(1)");return run(c,FIX_SNAP);};
  const s1=viaSkip(0);eq(s1,viaSkip(37),"보낸 다음 열차도 같다");eq(s1!==run(fixStart(42,0),FIX_SNAP),true,"보낸 열차는 처음 열차와 다르다");
  const c=fixStart(42,0),first=run(c,FIX_SNAP);for(let k=0;k<3;k++){run(c,"for(let i=0;i<50;i++)Math.random();PID+="+k+";devStartScene(DEV.last)");eq(run(c,FIX_SNAP),first,"같은 상황 다시 (앞에서 승객을 "+k+"명 더 만들었어도)");}   /* 2026-12-21: 승객 번호의 나머지가 달라도 같다 (날짜에 따라 앞 장면의 승객 수가 달라 실패하던 것) */});
test("fix_random_restored",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});   // 고정 구역을 나오면 원래 무작위로 돌아온다
  run(c,"var __o=Math.random;devStartScene({week:3,day:2,leg:'pm',door:1,fix:42})");eq(run(c,"Math.random===__o"),true,"시작 뒤");
  run(c,"for(let i=0;i<3000&&G.st<2&&mode==='play';i++)update(1/30)");eq(run(c,"Math.random===__o"),true,"출발·도착 뒤");
  run(c,"run.devSeed=0");eq(run(c,"devFixWrap('s',()=>{throw 1})"),false,"시드가 없으면 아무것도 하지 않는다");
  run(c,"run.devSeed=5;try{devFixWrap('t',()=>{throw new Error('x')})}catch(e){}");eq(run(c,"Math.random===__o"),true,"예외가 나도 돌아온다");});

/* ---------- v1.5 04 외근 (2026-12-10) ---------- */
test("field_clients_in_range",()=>{const c=load();   // 04-2·04-4: 캐릭터 넷 모두 거래처가 집에서 3~15정거장, 집·회사 역은 빠진다
  for(const k of["han","oh","yu","jung"]){const r=JSON.parse(run(c,"(()=>{const ch=CHARS.find(x=>x.k==='"+k+"');const cl=fieldClients(ch);return JSON.stringify({n:cl.length,lens:cl.map(st=>fieldLen(ch,st)),bad:cl.filter(st=>st===ch.home||st===ch.work)})})()"));
    eq(r.n>0,true,k+" 거래처 있음");eq(r.lens.every(n=>n>=3&&n<=15),true,k+" 3~15정거장 "+r.lens.join(","));eq(r.bad.length,0,k+" 집·회사 제외");}
  eq(run(c,"fieldClients(CHARS[0]).join()"),"홍대입구,삼성,잠실","한계획 거래처 셋");
  eq(run(c,"fieldClients(CHARS[3]).length>=20"),true,"정부장은 15정거장 안 모든 역");});
test("field_week_schedule",()=>{const c=load();   // 04-1: 1주차에는 없고, 2주차부터 평일에만, 0~fieldTries회
  run(c,"profile.char='jung';run=newRun();run.tut=false;");let n1=0,n2=0,max=0,we=0;
  for(let i=0;i<60;i++){run(c,"run.week=1;run.sched=null;makeWeek()");n1+=run(c,"run.sched.filter(o=>o.field).length");
    run(c,"run.week=2+("+i+"%5);run.sched=null;makeWeek()");const k=run(c,"run.sched.filter(o=>o.field).length");n2+=k;max=Math.max(max,k);we+=run(c,"run.sched.filter(o=>o.field&&(o.d>=5||o.hol)).length");}
  eq(n1,0,"1주차 외근 없음");eq(n2>0,true,"2주차부터 외근 있음");eq(max<=2,true,"주 2회까지");eq(we,0,"평일에만");
  let lo=9,z3=0;run(c,"profile.char='han';run=newRun();run.tut=false;TUNE.pFieldWk=0");   // 2026-12-15 기획자 결정: 외근이 나오기 시작하는 주(2주차)에는 반드시 한 번
  for(let i=0;i<20;i++){run(c,"run.week=2;run.sched=null;makeWeek()");lo=Math.min(lo,run(c,"run.sched.filter(o=>o.field).length"));run(c,"run.week=3;run.sched=null;makeWeek()");z3+=run(c,"run.sched.filter(o=>o.field).length");}
  eq(lo,1,"확률이 0이어도 2주차에는 한 번");eq(z3,0,"3주차부터는 확률대로");run(c,"TUNE.fieldFirstSure=0;run.week=2;run.sched=null;makeWeek()");eq(run(c,"run.sched.filter(o=>o.field).length"),0,"끄면 보장 없음");});
test("field_day_flow",()=>{const c=load({store:{}});   // 외근 날: 경로, 여유, 회사 카드(외근 성과·저녁 접대·기준 카드), 지각이면 한 장 줄어듦, 퇴근 열차
  run(c,"profile.char='han';run=newRun();run.tut=false;run.week=2;run.day=1;run.leg='am';run.sched=null;makeWeek();for(const o of run.sched)delete o.field;run.sched[1].field={st:'홍대입구',t:'10:00'}");
  eq(run(c,"legRoute().join('>')"),"신림>신대방>구로디지털단지>대림>신도림>문래>영등포구청>당산>합정>홍대입구","출근: 집 → 거래처");
  eq(run(c,"slackN()"),1,"여유 1대");eq(run(c,"goalName()"),"거래처");
  run(c,"run.leg='pm';run.lateAm=false;run.cardOpts=null;cardDraw()");const o=run(c,"run.cardOpts.join()");
  eq(/fieldWin/.test(o)&&/entertain/.test(o)&&/fieldEarly/.test(o),true,"외근 성과·저녁 접대·현지 퇴근: "+o);
  eq(run(c,"run.cardOpts.some(k=>cardDef(k).office)"),false,"사무실 카드 없음");eq(run(c,"run.cardOpts.length"),4,"3장 + 기준");
  run(c,"run.lateAm=true;run.cardOpts=null;cardDraw()");eq(run(c,"run.cardOpts.length"),3,"늦으면 2장 + 기준");eq(run(c,"run.cardOpts.includes('fieldWin')"),false,"늦으면 외근 성과 없음");eq(run(c,"run.cardEv"),"fieldLate");
  eq(run(c,"legRoute()[0]+'>'+legRoute().slice(-1)[0]"),"홍대입구>신림","퇴근: 거래처 → 집");
  run(c,"run.fx={};chooseCard('entertain')");eq(run(c,"run.fx.fieldPm+','+run.fx.drunk"),"late,2","저녁 접대는 늦은 열차");
  run(c,"run.leg='pm';run.day=1;run.fx={};run.cardOpts=null;run.lateAm=false;cardDraw();chooseCard('fieldEarly')");eq(run(c,"run.fx.fieldPm+','+run.fx.crowd"),"early,0.6","기준 카드는 오후 4시 한산한 열차");
  run(c,"run.leg='pm';run.day=2;run.sched[2].field=null;run.sched[3].field=null;run.cardOpts=null;run.lateAm=false;cardDraw()");eq(run(c,"run.cardOpts.some(k=>cardDef(k).field)"),false,"평소 날에는 외근 카드 없음");
  eq(run(c,"(()=>{run.sched[3].hol=null;run.sched[3].event=null;const k=fieldNextOk();chooseCard('fieldNext');return k&&!!run.sched[3].field&&!!run.sched[3].field.card})()"),true,"회사 카드 ‘내일 외근’이 내일을 외근으로");});
test("field_save_and_old_save",()=>{   // 외근 날 저장·불러오기, 외근이 없던 예전 저장
  const c=load({store:{}});run(c,"profile.char='oh';run=newRun();run.tut=false;run.week=3;run.sched=null;makeWeek();run.sched[0].hol=null;run.sched[0].field={st:'시청',t:'09:30'};profile.fieldSeen={oh:{'시청':2}};saveProfile();saveRun('platform')");
  run(c,"run=null;run=loadRun()");eq(run(c,"run.sched[0].field.st+'|'+legRoute()[legRoute().length-1]+'|'+fieldVisit()"),"시청|시청|3","불러온 외근 날");
  const old=load({store:{"plan-line2-v1":JSON.stringify({points:10,skills:{},char:"han"}),"plan-line2-v1-run":JSON.stringify({week:4,day:1,leg:"am",stamina:80,sched:[{d:0},{d:1},{d:2},{d:3},{d:4},{d:5},{d:6}],char:"han",at:"platform",hist:{work:[],home:[]},cardLog:[],fx:{},dayFx:{}})}});
  eq(run(old,"run=loadRun();(fieldNow()===null)+'|'+legRoute().slice(-1)[0]+'|'+fieldSeen('삼성')"),"true|강남|0","예전 저장은 평소 통근");});
test("field_known_card",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});   // 04-3: 낯선 역이 범위에 걸치면 카드가 가려지고, 세 번째 방문부터 열린다
  run(c,"devStartScene({char:'han',week:2,day:2,leg:'am',field:'잠실',fvisit:1,skills:{obs:1},door:1})");
  eq(run(c,"G.known.has('사당')&&!G.known.has('삼성')"),true,"평소 구간은 안다, 처음 가는 역은 모른다");
  const r=run(c,"(()=>{let h=0,k=0;for(const p of G.ps){if(p.state!=='seated')continue;const l=likelyStops(p);if(l===false)h++;else k++;}return h+'/'+k;})()");eq(/^[1-9]/.test(r),true,"가려진 카드가 있다 "+r);
  run(c,"devStartScene({char:'han',week:2,day:2,leg:'am',field:'잠실',fvisit:3,skills:{obs:1},door:1})");
  eq(run(c,"G.ps.filter(p=>p.state==='seated').every(p=>likelyStops(p)!==false)"),true,"세 번째 방문은 다 보인다");});

/* ---------- 미룬 점: 배속의 한 화면 계산 시간 한도 ---------- */
test("dev_speed_budget",()=>{const c=load({search:"?dev=1&base=1"});   // 배속으로 더 돌리는 계산이 한 화면 12ms를 넘으면 그 화면에서는 멈춘다. 기본 횟수(1, 앉은 채 건너뛰기 6)는 늘 다 돈다
  run(c,"var __n=0;var __clk=0;var step=()=>{__n++;return true;};var slow=()=>(__clk+=5);var fast=()=>0");
  eq(run(c,"__n=0;__clk=0;devRunTicks({n:24},false,step,slow)"),3,"5ms씩 걸리면 3번에서 멈춘다");
  eq(run(c,"__n=0;devRunTicks({n:24},false,step,fast)"),24,"빠르면 다 돈다");
  eq(run(c,"__n=0;__clk=0;devRunTicks({n:24},true,step,()=>(__clk+=50))"),6,"아주 느려도 앉은 채 건너뛰기 6번은 늘 다 돈다");
  eq(run(c,"__n=0;__clk=0;devRunTicks({n:24},false,step,()=>(__clk+=50))"),1,"아주 느려도 기본 1번은 돈다");
  eq(run(c,"var k=0;devRunTicks({n:24},false,()=>++k<3,fast)"),2,"통근이 끝나면 멈춘다");
  run(c,"DEV_RT.speed=4;devSpeedEff(2,false)");eq(run(c,"DEV_RT.eff"),2,"실제 배속");run(c,"devSpeedEff(4,false)");eq(run(c,"DEV_RT.eff>2&&DEV_RT.eff<4"),true,"부드럽게 따라간다");});

// v1.5 07 칸 이동 (2026-12-10): 옮긴 뒤 통근 상태가 이어지는지, 끝 칸에서 한쪽만 되는지, 횟수 상한, 미리 보기와 같은 붐빔, 계단에서 먼 칸의 지각
const carGo=(c,dir)=>run(c,`(()=>{const g=G,P=g.pl;if(P.seat){P.seat.occ=null;P.seat=null;}P.x=${dir}<0?CAR.x+24:CAR.x+CAR.w-24;P.y=MID_Y;g.so=null;const r=carTry();for(let i=0;i<200&&g.pass;i++)update(1/30);return r;})()`);
const carStart=(c,car)=>{run(c,"devStartScene({week:2,day:1,leg:'am',door:-1})");if(car)run(c,"carPick("+car+")");run(c,"startLeg(1)");};
test("car_move_keeps_state",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});carStart(c);
  eq(run(c,"G.car"),4,"기본 칸");eq(run(c,"G.carMoves"),0);
  run(c,"G.pl.packFront=true;G.stamina=60;G.nuis=10;G.pts=33;G.log.push({k:'sat',st:G.route[0]});const s=G.seats.find(s=>s.occ&&s.occ!=='player'&&!spSeat(s));togglePlan(s);globalThis.__ids=new Set(G.ps.map(p=>p.id));globalThis.__r=G.route.join();globalThis.__n=carNb(G,1).n");
  eq(run(c,"G.plans.length"),1,"찜 하나");
  run(c,"G.napUsed=true;G.work=1.5;G.workDone=false");
  eq(carGo(c,1),true,"E가 먹힘");
  eq(run(c,"G.napUsed===true&&G.work===1.5&&G.workDone===false"),true,"눈 붙이기를 쓴 것·미리 일하기 진행은 이어진다");
  eq(run(c,"G.car"),5,"옆 칸");eq(run(c,"G.carMoves"),1);eq(run(c,"G.pass"),null,"통로를 다 지남");
  eq(run(c,"G.plans.length+G.claims.length"),0,"찜은 풀린다");
  eq(run(c,"G.route.join()===__r&&G.st===0&&G.pts===33&&G.log.some(e=>e.k==='sat')&&G.log.some(e=>e.k==='carMove'&&e.c0===4&&e.c1===5)"),true,"통근 상태와 기록");
  eq(run(c,"G.stamina>50&&G.stamina<=60&&G.nuis<=10"),true,"체력·민폐 이어짐");
  eq(run(c,"G.ps.some(p=>__ids.has(p.id))"),false,"떠난 칸 승객은 없다");
  eq(run(c,"G.ps.every(p=>p.dest===99||p.dest>G.st)"),true,"남은 구간에서 내린다");
  eq(run(c,"G.target===__n"),true,"미리 보기와 같은 붐빔");
  eq(run(c,"G.pl.x<CAR.x+60&&!G.pl.seat"),true,"반대쪽 끝으로 들어옴");
  eq(run(c,"G.carBlind>0&&hint(G.ps.find(p=>p.state==='seated'))===NOH"),true,"둘러보는 동안 낌새가 안 보임");
  run(c,"G.pl.packFront=false;G.nuis=0;TUNE.carBusyN=1");eq(carGo(c,-1),true);eq(run(c,"G.car"),4,"되돌아가면 다시 만든다");
  eq(run(c,"eq('pack')?G.nuis>TUNE.carBagNuis*.5:true"),true,"백팩을 뒤로 멘 채 붐비는 칸을 지나면 민폐");
  eq(run(c,"G.ps.some(p=>__ids.has(p.id))"),false,"되돌아간 칸도 새로");});
test("car_end_one_side_and_cap",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});carStart(c,10);
  eq(run(c,"G.car"),10);eq(run(c,"carHasDoor(G,1)"),false,"맨 끝 칸 바깥쪽");eq(run(c,"carHasDoor(G,-1)"),true);
  carGo(c,1);eq(run(c,"G.car"),10,"승무원실 쪽으로는 못 감");eq(run(c,"G.carMoves"),0);
  carGo(c,-1);carGo(c,-1);eq(run(c,"G.car"),8);eq(run(c,"G.carMoves"),2);
  carGo(c,-1);eq(run(c,"G.car"),8,"상한 "+run(c,"TUNE.carMoveMax")+"번");});
test("car_far_stair_late",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});carStart(c);
  run(c,"run.stairCar=2;G.car=9;run.trains=slackN();endLeg(null)");eq(run(c,"G.late"),true,"여유를 다 쓴 날 먼 칸이면 지각");
  carStart(c);run(c,"run.stairCar=2;G.car=9;run.trains=0;endLeg(null)");eq(run(c,"G.late"),false,"여유가 있으면 지각 아님");
  carStart(c);run(c,"run.stairCar=2;G.car=3;run.trains=slackN();endLeg(null)");eq(run(c,"G.late"),false,"가까운 칸");});
// 2026-12-14 기획자 결정: 지각했거나 내릴 역을 지나친 통근은 착석·찜·양보의 70%만 받는다 (도착·무충돌·남은 체력·계획·약속 보너스 없음, 콤보는 늘지도 끊기지도 않음)
test("late_settle_seat_only",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});
  const go=pre=>{carStart(c);run(c,"run.stairCar=0;G.pts=100;G.bumps=0;G.stamina=80;G.dp=[];run.combo=2;"+pre+";__p0=profile.points;endLeg(null)");return run(c,"profile.points-__p0");};
  eq(go("run.trains=0"),100+10+15+8,"제시간: 착석 + 도착 + 무충돌 + 남은 체력");eq(run(c,"!!G.pen"),false,"제시간은 벌점 없음");
  eq(go("run.trains=slackN()+1"),70,"지각: 착석·찜·양보의 70%만");eq(run(c,"G.late&&G.pen"),true,"지각 표시");
  eq(go("run.trains=0;G.napMissed=true"),70,"역을 지나침: 지각이 아니어도 70%만");eq(run(c,"!G.late&&G.pen"),true,"지각은 아니지만 벌점");
  const plan="G.dp=[{k:'a',n:'계획 가',p:20,status:'done'},{k:'b',n:'계획 나',p:20,status:'done'}];";
  go(plan+"run.trains=0");eq(run(c,"run.combo"),3,"제시간에 계획을 다 지키면 콤보 +1");eq(run(c,"G.planPts>0"),true,"계획 보상");
  eq(go(plan+"run.trains=slackN()+1"),70,"지각이면 계획 보상 없음");eq(run(c,"run.combo"),2,"콤보는 늘지도 끊기지도 않는다");eq(run(c,"G.planPts||0"),0,"계획 포인트 0");
  go("G.dp=[{k:'a',n:'계획 가',p:20,status:'fail'},{k:'b',n:'계획 나',p:20,status:'fail'}];run.trains=slackN()+1");eq(run(c,"run.combo"),0,"계획이 모두 틀어지면 지각이어도 콤보 초기화(전과 같음)");});
test("car_tut_and_platform",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});carStart(c);
  eq(run(c,"run.cars.length"),11);eq(run(c,"run.cars[1].end&&run.cars[10].end&&run.cars[1].k<1"),true,"끝 칸은 한산");
  eq(run(c,"carStripHtml().includes('pcar')"),true,"칸 고르기 띠");
  run(c,"G.tut={i:99};G.pl.x=CAR.x+24;G.pl.y=MID_Y");eq(run(c,"carDoorAt(G)"),0,"튜토리얼은 연결문을 쓰지 않는다");
  run(c,"G.tut=null;G.pl.seat=null");eq(run(c,"carNpcIn(G,-1,true)!=null&&G.ps.some(p=>p.carIn)"),true,"옆 칸 승객이 들어온다");});

// v1.5 03-2 눈 붙이기 (2026-12-14 다시 만듦): 얕은 잠·깊은 잠의 불규칙한 시간, 눈 뜨기 판정(주사위 없음), 통근당 한 번
const napScene=c=>{run(c,"devStartScene({week:1,day:1,leg:'am',door:-1})");run(c,"startLeg(1)");
  run(c,"(()=>{const s=G.seats.find(s=>!spSeat(s)&&!isEndSeat(s));if(s.occ&&s.occ!=='player'){const q=s.occ;G.ps.splice(G.ps.indexOf(q),1);}s.occ='player';G.pl.seat=s;G.pl.x=s.x;G.pl.y=s.y;G.saPick=null;G.sa='look';})()");};
test("nap_irregular_time",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});napScene(c);
  eq(run(c,"napOk()"),true,"앉아서 2정거장 넘게 남으면 고를 수 있다");run(c,"saPick('nap')");
  eq(run(c,"!!G.nap&&G.nap.ph"),"light","얕은 잠으로 시작");eq(run(c,"napOk()"),false,"두 번째는 못 고른다");
  eq(run(c,"napShare({t:0})"),run(c,"TUNE.napDeep0"),"깊은 잠 비중 처음");eq(run(c,"Math.abs(napShare({t:20})-(TUNE.napDeep0+2*TUNE.napDeepUp))<1e-9"),true,"10초마다 napDeepUp씩");eq(run(c,"napShare({t:999})"),run(c,"TUNE.napDeepCap"),"상한");
  run(c,"globalThis.__r=Math.random;Math.random=()=>0;napNext(G.nap);Math.random=__r");
  eq(run(c,"G.nap.ph"),"deep","비중만큼의 확률로 깊은 잠");eq(run(c,"G.nap.tgt>2"),true,"깊은 잠은 몇 배 빠르다");
  run(c,"Math.random=()=>.999;G.nap.t=0;napNext(G.nap);Math.random=__r");eq(run(c,"G.nap.ph==='light'&&G.nap.tgt>=TUNE.napLightSpdMin&&G.nap.tgt<=TUNE.napLightSpdMax"),true,"얕은 잠은 앉은 기본 배속의 0.5~1.5배");
  run(c,"G.nap.ph='deep';G.nap.tgt=4;G.nap.phT=99;napLoop(1/30)");eq(run(c,"G.nap.spd>1&&G.nap.spd<1.5&&G.nap.aw<1&&G.nap.aw>.9"),true,"빠르기와 들리는 정도는 서서히 바뀐다");
  run(c,"G.ff=true;DEV_RT.speed=8;profile.seatSpeed=8");const st=run(c,"G.st");for(let i=0;i<30;i++)run(c,"napLoop(1/30)");
  eq(run(c,"G.st-"+st+"<=1"),true,"X 건너뛰기·배속을 받지 않는다");});
test("nap_quiet_and_cut",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});napScene(c);   // 2026-12-14 플레이 의견: 눈을 감은 동안 안내 음성·신호음·도착 음악을 틀지 않고, 깊은 잠 동안 지나간 역은 단서가 없다
  run(c,"globalThis.__say=0;globalThis.__au=0;window.speechSynthesis={speak(){__say++;},cancel(){},pause(){},resume(){},getVoices(){return [];}};annSay=function(){__say++;return true;};Audio=function(){__au++;return {play(){return {catch(){}};},pause(){},load(){}};};profile.voice=true");
  run(c,"announceNext('사당',false)");eq(run(c,"__say"),1,"평소에는 안내 음성이 나온다");
  run(c,"__say=0;__au=0;saPick('nap');announceNext('사당',false);bell();playArriveMusic()");eq(run(c,"__say+'/'+__au"),"0/0","눈을 감은 동안 안내 음성·신호음·도착 음악을 틀지 않는다");
  run(c,"G.nap.ph='light';G.nap.phT=99;G.nap.tgt=1");for(let i=0;i<900&&run(c,"!!G.nap&&G.st<G.N-1");i++)run(c,"napLoop(1/30)");eq(run(c,"__say"),0,"역을 지나도 온전한 안내 음성은 없다 (끊기는 방송은 조각으로만)");
  eq(run(c,"(()=>{for(let i=0;i<300;i++){const P=napAnnPlan('서울대입구');if(P.every(q=>q.on))return false;}return true;})()"),true,"끊기는 방송은 늘 어딘가 끊긴다");
  const ratio=run(c,"(()=>{let on=0,n=0;for(let i=0;i<400;i++)for(const q of napAnnPlan('사당'))if(q.k==='n'){n++;if(q.on)on++;}return on/n;})()");eq(ratio>.18&&ratio<.42,true,"역 이름 음절은 셋에 하나쯤 들린다 ("+ratio.toFixed(2)+")");
  eq(run(c,"napAnnSub([{t:'이번',k:'w',on:true},{t:'역은',k:'w',on:true},{t:'사',k:'n',on:false},{t:'당',k:'n',on:true},{t:'역입니다',k:'w',on:true}])"),"이번 역은 …당 역입니다","자막은 들린 조각만");
  run(c,"G.nap.ph='deep';G.nap.clue={}");eq(run(c,"napClue(G.nap,99)"),null,"깊은 잠 동안 지나간 역은 단서가 없다");
  run(c,"G.nap.ph='light';G.nap.aw=1;globalThis.__r=Math.random;Math.random=()=>.99");eq(run(c,"napClue(G.nap,98)"),null,"얕은 잠이어도 단서가 없는 역이 많다");
  run(c,"Math.random=()=>0");eq(run(c,"napClue(G.nap,97)"),"bright","단서는 한 가지");eq(run(c,"G.nap.ann={};napAnnRoll(G.nap,'a96')"),true,"얕은 잠의 역 방송은 대개 들린다");run(c,"G.nap.ph='deep'");eq(run(c,"napAnnRoll(G.nap,'a95')"),false,"깊은 잠으로 건너뛴 역은 방송이 없다");run(c,"G.nap.ph='light'");run(c,"Math.random=__r");
});
test("stand_phone_toggle",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});napScene(c);   // 2026-12-15 기획자 의견: 서 있을 때 R은 누를 때마다 휴대폰을 켜고 끈다 (누르고 있지 않아도 유지)
  run(c,"globalThis.__key=k=>{const e={code:k,key:k,repeat:false,preventDefault(){},stopPropagation(){},stopImmediatePropagation(){}};for(const f of __L.keydown||[])f(e);for(const f of __L.keyup||[])f(e);}");
  run(c,"G.pl.seat.occ=null;G.pl.seat=null;G.pl.y=MID_Y;profile.equip.bag=null;__key('KeyR');for(let i=0;i<30;i++)update(1/30)");eq(run(c,"!!G.pl.phone&&!keys.KeyR"),true,"한 번 누르고 떼도 휴대폰을 계속 본다");
  run(c,"__key('KeyR');update(1/30)");eq(run(c,"!!G.pl.phone"),false,"다시 누르면 넣는다");
  run(c,"__key('KeyR');update(1/30);const s=G.seats.find(s=>!s.occ);trySit(s);update(1/30)");eq(run(c,"!G.pl.seat||G.pl.phoneOn===false"),true,"앉으면 서서 보던 휴대폰은 꺼진다");
  eq(run(c,"'phone' in SA_TIP"),false,"휴대폰 보기 처음 안내 글은 없다 (2026-12-15 기획자 의견)");});
test("doze_stare_no_nuis",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});napScene(c);   // 2026-12-15 기획자 의견: 꾸벅꾸벅 조는 승객은 쳐다봐도 눈이 마주치지 않는다 (깨면 평소대로)
  run(c,"G.pl.seat.occ=null;G.pl.seat=null;G.pl.y=MID_Y;globalThis.__p=G.ps.find(p=>p.state==='seated');__p.act='doze';__p.settle=null;__p.cardHold=false;__p.wakeT=null;__p.sens='edgy';__p.gz=0;__p.caught=0;__p.vis=1;G.pl.x=__p.x;G.pl.gaze=Math.atan2(__p.y-G.pl.y,__p.x-G.pl.x);focus=__p;globalThis.__n0=G.nuis");
  eq(run(c,"stareCenter(__p)"),true,"정면으로 보고 있다");
  for(let i=0;i<30;i++)run(c,"focus=__p;updateStare(.2)");eq(run(c,"__p.gz===0&&G.nuis===__n0"),true,"조는 동안은 6초를 봐도 게이지·민폐 그대로");
  run(c,"__p.act=null");for(let i=0;i<30;i++)run(c,"focus=__p;updateStare(.2)");eq(run(c,"__p.gz>0&&G.nuis>__n0"),true,"깨어 있으면 평소대로 눈이 마주친다");});
test("nap_wake_key_event",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});   // 2026-12-14 오류(E 눈 뜨기가 안 눌림): 눈을 감은 상태에서 진짜 keydown 처리로 E·Space·1을 보내면 눈이 떠진다
  run(c,"globalThis.__key=k=>{const e={code:k,key:k,repeat:false,preventDefault(){},stopPropagation(){},stopImmediatePropagation(){}};for(const f of __L.keydown||[])f(e);}");
  napScene(c);run(c,"saPick('nap')");eq(run(c,"!!G.nap&&G.nap.t===0"),true,"잠드는 페이드가 막 시작됨");run(c,"__key('KeyE')");eq(run(c,"G.nap"),null,"페이드 중·얕은 잠: E로 바로 떠진다");
  napScene(c);run(c,"devSE('napGo');G.nap.aw=.15;G.nap.ph='deep';__key('KeyE')");eq(run(c,"!!G.nap&&G.nap.wake>0&&G.nap.press>0"),true,"깊은 잠: E가 받아들여지고 눌림이 보인다");
  for(let i=0;i<60&&run(c,"!!G.nap");i++)run(c,"napLoop(1/30)");eq(run(c,"G.nap"),null,"한 번 누르면 반드시 떠진다");
  napScene(c);run(c,"devSE('napGo');__key('Space')");eq(run(c,"G.nap"),null,"Space로도");
  napScene(c);run(c,"devSE('napGo');G.yieldEv={active:true,t:0,p:{}};__key('Digit1')");eq(run(c,"!!G.nap&&G.nap.wake==null&&!!G.yieldEv"),true,"1은 눈을 뜨지도 띠를 고르지도 않는다 (2026-12-15: E·Space만)");
  eq(run(c,"napFx.toString().includes('<kbd>E</kbd><kbd>Space</kbd>')&&!napFx.toString().includes('· 1')"),true,"안내는 E·Space 키 모양");});
test("so_two_stage_keys",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});   // 2026-12-14 두 단계: 도입 → 고르기(앉기·물러서기, 안 고르면 머뭇거림) → 준비 → 바늘. 진짜 keydown·keyup 경로로
  run(c,"globalThis.__ev=(t,k)=>{const e={code:k,key:k,repeat:false,preventDefault(){},stopPropagation(){},stopImmediatePropagation(){}};for(const f of __L[t]||[])f(e);};globalThis.__to=st=>{for(let i=0;i<900&&G.so&&G.so.stage!==st;i++)update(1/30);return G.so&&G.so.stage;}");
  const start=()=>{run(c,"devStartScene({week:1,day:1,leg:'am',door:-1})");run(c,"startLeg(1)");run(c,"for(let i=0;i<60;i++)update(1/30)");run(c,"G.soCd=0;G.so=null;devAct('so_bad')");return run(c,"!!G.so&&G.so.stage");};
  eq(start(),"intro","도입부터");run(c,"__ev('keydown','KeyE');__ev('keyup','KeyE')");eq(run(c,"G.so.stage"),"intro","도입 중 E는 받지 않는다");
  eq(run(c,"__to('choose')"),"choose","도입이 끝나면 고르는 단계");eq(run(c,"(choiceOpts(G)||[]).map(o=>o.t).join()"),"앉기,물러서기","고르는 단계의 선택지");
  run(c,"__ev('keydown','KeyE')");eq(run(c,"G.so.stage"),"ready","E = 앉기 → 준비");eq(run(c,"__to('run')"),"run","준비 뒤 바늘 출발");
  run(c,"__ev('keydown','KeyE')");eq(run(c,"!!G.so&&G.so.stage"),"run","E를 뗀 적이 없으면(꾹 누름) 바늘 누르기는 헛눌림 없이 무시");
  run(c,"__ev('keydown','KeyS')");eq(run(c,"!!G.so"),true,"앉기로 정한 뒤 S(물러서기)는 받지 않는다");
  run(c,"__ev('keyup','KeyE');update(1/30);__ev('keydown','KeyE')");eq(run(c,"G.so===null&&['green','early','late','tooEarly','miss'].includes(G.soLast.z)"),true,"뗐다 다시 누르면 판정");
  start();run(c,"__to('choose');__ev('keyup','KeyE');__ev('keydown','Digit2')");eq(run(c,"G.so===null&&G.soLast.z"),"back","고르는 단계의 2 = 물러서기");
  start();run(c,"__to('choose')");run(c,"for(let i=0;i<300&&G.so;i++)update(1/30)");eq(run(c,"G.soLast&&G.soLast.z"),"hesi","안 고르면 머뭇거림으로 상대가 앉는다");eq(run(c,"G.soRes&&G.soRes.txt"),"머뭇거리는 사이 자리를 내줬다");});
test("so_gap_after_resolve",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});   // 2026-12-15 오류 수정: 눈치 순간이 끝나면 다음까지 간격(soGap)이 걸리고, 같은 자리는 같은 구간에서 다시 뜨지 않는다 (502de67부터 이 줄이 주석에 묻혀 있었다)
  for(const ch of["back","press"]){run(c,"devStartScene({week:1,day:1,leg:'am',door:-1})");run(c,"startLeg(1)");run(c,"for(let i=0;i<60;i++)update(1/30)");run(c,"G.soCd=0;G.so=null;devAct('so_bad')");
    run(c,"for(let i=0;i<900&&G.so&&G.so.stage!=='choose';i++)update(1/30);globalThis.__s=G.so.s");eq(run(c,"G.so.stage"),"choose");
    run(c,ch==="back"?"soResolve('back')":"soResolve('press');soResolve('press','green')");
    eq(run(c,"G.so"),null,ch+": 끝남");eq(run(c,"G.soCd"),run(c,"TUNE.soGap"),ch+": 다음 눈치 순간까지 간격");eq(run(c,"__s.soDone===G.st"),true,ch+": 같은 자리는 이 구간에서 한 번");
    run(c,"__s.occ=null;__s.exiting=null;soMaybe(__s,null)");eq(run(c,"G.so"),null,ch+": 간격 동안·같은 구간에는 다시 뜨지 않는다");}});
test("nap_wake_judge",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});napScene(c);run(c,"saPick('nap');G.nap.aw=1;napWakeTry()");
  eq(run(c,"G.nap"),null,"얕은 잠에서는 바로 떠진다");eq(run(c,"G.log.some(e=>e.k==='napWake')"),true,"눈을 뜬 기록");eq(run(c,"!!G.napMissed"),false,"내릴 역 전이면 성공");eq(run(c,"napOk()"),false,"한 번 뜨면 끝");
  napScene(c);run(c,"devSE('napGo');G.nap.aw=.15;G.nap.ph='deep';napWakeTry()");const w=run(c,"G.nap&&G.nap.wake");
  eq(w>=run(c,"TUNE.napWakeMin")&&w<=run(c,"TUNE.napWakeMax"),true,"깊은 잠에서는 늦게 떠진다");run(c,"napWakeTry()");eq(run(c,"G.nap.wake"),w,"다시 눌러도 그대로");
  for(let i=0;i<60&&run(c,"!!G.nap");i++)run(c,"napLoop(1/30)");eq(run(c,"G.nap"),null,"늦게라도 떠진다");
  napScene(c);run(c,"G.stamina=60;devSE('napGo');globalThis.__s0=run.trains||0;globalThis.__st0=G.nap.sta0;globalThis.__top=0");for(let i=0;i<6000&&run(c,"!!G.nap");i++)run(c,"__top=Math.max(__top,G.stamina);napLoop(1/30)");
  eq(run(c,"!!G.napMissed&&G.log.some(e=>e.k==='napMiss')"),true,"끝까지 안 뜨면 내릴 역을 지나친다");eq(run(c,"run.trains-__s0"),run(c,"TUNE.napMissSlack"),"여유 1대");
  eq(run(c,"__top>__st0+5"),true,"자는 동안 체력이 올랐다");eq(run(c,"run.trains<=slackN()"),true,"여유가 남아 지각은 아니다");   // 2026-12-15 기획자 결정: 지나치면 지각이 아니어도 잠으로 얻은 회복 무효
  eq(run(c,"Math.abs(G.stamina-(__st0-TUNE.napMissSta))<2"),true,"지나치면 잠들기 전 체력 - 30 (잠으로 얻은 회복 무효)");});
// v1.5 09 튜토리얼과 처음 안내 (2026-12-15). 튜토리얼은 화면 없이 단계마다 그 조작을 대신 해 주는 운전으로 끝까지 돌린다
const TUT_DRIVE=`function tutDrive(pick){const log=[],seen=new Set(),R={log:"",so:{}};let backDone=false,missDone=false,waited=false;
  const look=o=>{const P=G.pl,a=Math.atan2(o.y-P.y,o.x-P.x);P.gaze=P.gazeT=a;P.gazeHold=2;focus=o;focusT=1;};
  for(let i=0;i<40000&&mode==="play"&&G.tut;i++){const g=G,t=g.tut,P=g.pl,S=TUTS[t.i],k=S?S.k:"done";
    if(!seen.has(k)){seen.add(k);log.push(k);if(k==="so")R.rv=!!t.rv&&!!t.gap2&&hyp(t.rv.x-t.gap2.fx,t.rv.y-t.gap2.fy)<12&&t.gap2.seats.includes(t.seat2)&&t.rv.aim===t.seat2;}
    if(k==="look"){P.gaze+=.3;P.gazeT=P.gaze;P.gazeHold=2;}
    else if((k==="move"||k==="front")&&t.mark){P.x=t.mark.x;P.y=t.mark.y;P.vx=P.vy=0;}
    else if(k==="brace")keys.ShiftLeft=true;
    else if(k==="look3"){keys.ShiftLeft=false;const p=g.ps.find(q=>q.state==="seated"&&!t.seen.has(q.id));if(p){focus=p;focusT=1;}}
    else if(k==="plan"){if(!g.plans.some(p=>p.seat===t.seat))togglePlan(t.seat);}
    else if(k==="giveway"){if(t.seat.exiting===t.stu&&!P.turn)turnBody(t.seat,1);}
    else if(k==="sit"){if(!P.seat&&tutCanSit())trySit(null);}
    else if(k==="yield"){if(g.yieldEv&&g.yieldEv.active)trySit(null);}
    else if(k==="rival"){if(t.rv)look(t.rv);}
    else if(k==="so"){if(t.mark&&!P.seat&&!g.so){P.x=t.mark.x;P.y=t.mark.y;P.vx=P.vy=0;}
      if(g.so){const so=g.so;R.so.tut=!!so.tut;if(R.so.nuis0==null){R.so.nuis0=g.nuis;R.so.pts0=g.pts;R.so.sta0=g.stamina;}if(t.rv)look(t.rv);
        if(so.stage==="choose"){if(!waited){waited=true;for(let n=0;n<450;n++)update(1/30);R.so.waitStage=G.so&&G.so.stage;continue;}
          if(!backDone){backDone=true;soResolve("back");R.so.back=G.so&&G.so.tMsg;R.so.backStage=G.so&&G.so.stage;}else soResolve("press");}
        else if(so.stage==="run"&&so.armed){const z=soZones(soGreenW(g,so)),u=soU(so);R.so.w=soGreenW(g,so);
          if(!missDone&&u<z.e0){missDone=true;soResolve("press");R.so.miss=G.so&&G.so.tMsg;R.so.missStage=G.so&&G.so.stage;}
          else if(missDone&&u>z.gs+.01&&u<z.ge-.01)soResolve("press");}}}
    else if(k==="sa"){if(R.so.nuis1==null){R.so.nuis1=g.nuis;R.so.pts1=g.pts;R.so.seat=P.seat===t.seat2;}if(!g.saPick)saPick(pick);}
    else if(k==="finish"){if(!g.nap&&t.tab===t.tab0)t.tab++;if(g.nap)R.napInFinish=true;}
    if(g.nap)napLoop(1/30);else update(1/30);}
  R.log=log.join(" ");R.mode=mode;R.napMissed=!!G.napMissed;R.saPick=G.saPick;R.soLast=G.soLast&&G.soLast.z;return R;}`;
const tutStart=(ch,store)=>{const c=load({store:store||{}});run(c,"profile.char='"+(ch||"han")+"';profile.seenHelp=false;startRun();startLeg(1);"+TUT_DRIVE);return c;};
test("tut_14_steps",()=>{const c=tutStart("han");   // 09-1·09-2·09-3: 12 → 14단계 (문 → 보기 → 걷기 → 손잡이 → 승객 → 찜 → 자리 앞 → 길 터 줌 → 앉기 → 양보 → 맞수 → 눈치 → 할 일 → 계획표)
  eq(run(c,"TUT_TOTAL"),14);eq(run(c,"TUTS.filter(s=>s.k!=='end').length+1"),14,"승강장의 문 고르기 + 열차 안 13단계");
  eq(run(c,"TUTS.map(s=>s.k).join()"),"look,move,brace,look3,plan,front,giveway,sit,yield,rival,so,sa,finish,end");
  eq(run(c,"!TUTS.some(s=>s.k==='resit')"),true,"다시 앉기 단계는 눈치 순간 연습으로 바뀜");
  const r=run(c,"tutDrive('look')");
  eq(r.log,"look move brace look3 plan front giveway sit yield rival so sa finish end done","단계 순서대로 끝까지");
  eq(r.rv,true,"맞수가 둘째 자리 옆 사이 칸에 서서 그 자리를 노린다(01-2 낌새)");eq(r.soLast,"green","초록에서 앉음");eq(r.saPick,"look");
  eq(r.mode,"result","튜토리얼 통근이 끝나 정산으로");eq(run(c,"profile.seenHelp"),true,"보상: 튜토리얼을 마친 슬롯");
  for(const ch of["oh","jung"]){const r2=run(tutStart(ch),"tutDrive('phone')");eq(r2.log.endsWith("sa finish end done"),true,ch+" 끝까지");}});
test("tut_so_practice_no_penalty",()=>{const c=tutStart("han"),r=run(c,"tutDrive('look')");   // 09-2: 시간 제한 없음, 물러서기는 알려 주고 다시, 놓쳐도 바늘이 다시 돈다, 벌 없음
  eq(r.so.tut,true,"튜토리얼 눈치 순간");eq(r.so.waitStage,"choose","고르는 단계에서 15초를 기다려도 머뭇거림으로 끝나지 않는다");
  eq(r.so.back,"back","2 물러서기: 알려 주기만");eq(r.so.backStage,"choose","다시 고르게 한다");
  eq(r.so.miss,"tooEarly","너무 일찍 누르면 알려 주고");eq(r.so.missStage,"ready","바늘이 다시 돈다");
  eq(r.so.w>=run(c,"TUT_SO_W"),true,"초록은 넓게");eq(r.so.seat,true,"맞히면 둘째 자리에 앉는다");
  eq(r.so.nuis1<=r.so.nuis0,true,"민폐가 오르지 않는다");eq(run(c,"G.log.filter(e=>/^so/.test(e.k)).map(e=>e.k).join()"),"soClean","기록에는 깔끔히 앉은 것 하나만 (물러서기 포인트·밀치기·너무 이름·놓침 없음)");
  eq(run(c,"soMaybe.toString().includes('g.tut')&&soScan.toString().includes('g.tut')"),true,"튜토리얼의 다른 눈치 순간은 그대로 꺼짐");
  const k=tutStart("han");for(let i=0;i<40000&&!run(k,"!!G.so");i++){run(k,"(()=>{const g=G,t=g.tut,P=g.pl,S=TUTS[t.i],q=S&&S.k;if(q==='look'){P.gaze+=.3;P.gazeT=P.gaze;P.gazeHold=2;}else if((q==='move'||q==='front'||q==='so')&&t.mark&&!P.seat){P.x=t.mark.x;P.y=t.mark.y;P.vx=P.vy=0;}else if(q==='brace')keys.ShiftLeft=true;else if(q==='look3'){keys.ShiftLeft=false;const p=g.ps.find(o=>o.state==='seated'&&!t.seen.has(o.id));if(p){focus=p;focusT=1;}}else if(q==='plan'){if(!g.plans.some(p=>p.seat===t.seat))togglePlan(t.seat);}else if(q==='giveway'){if(t.seat.exiting===t.stu&&!P.turn)turnBody(t.seat,1);}else if(q==='sit'){if(!P.seat&&tutCanSit())trySit(null);}else if(q==='yield'){if(g.yieldEv&&g.yieldEv.active)trySit(null);}else if(q==='rival'&&t.rv){focus=t.rv;focusT=1;}update(1/30);})()");}
  eq(run(k,"!!(G.so&&G.so.tut)"),true,"연습 눈치 순간까지 감");run(k,"G.tut.skip=true;update(1/30)");eq(run(k,"G.so===null&&!G.tut.rv.fixed&&!G.tut.rv.tutRv"),true,"건너뛰면 연습을 닫고 맞수를 놓아준다");});
test("tut_sa_nap_wakes",()=>{const c=tutStart("han"),r=run(c,"tutDrive('nap')");   // 09-3: 무엇을 골라도 통과, 눈 붙이기는 내릴 역 전에 깨운다
  eq(r.saPick,"nap");eq(r.napInFinish,true,"눈을 감은 채 다음 단계(계획표)에서 기다린다");eq(r.napMissed,false,"튜토리얼은 내릴 역을 지나치지 않는다");eq(r.mode,"result");
  eq(run(c,"JSON.stringify(profile.saTips)"),"{}","처음 안내(휴대폰·눈 붙이기)는 실제 통근에서 처음 고를 때 뜨도록 남겨 둔다");
  eq(run(c,"saOn({tut:{}})"),false,"09-3 단계 전에는 앉아서 할 일이 없다");eq(run(c,"saOn({tut:{sa:true}})"),true);eq(run(c,"saOn({})"),true);});
test("first_tips_once",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});carStart(c);   // 09-6: 처음 한 번만 뜨고 슬롯에 남는다. 예전 슬롯(값 없음)도 오류 없이
  eq(run(c,"profile.tips==null||typeof profile.tips==='object'"),true);eq(run(c,"!!(profile.tips&&profile.tips.carStrip)"),false,"승강장 10칸 띠 안내는 뺐다 (2026-12-17)");
  run(c,"G.pl.seat=null;G.pl.x=CAR.x+24;G.pl.y=MID_Y;carTick(G,1/30)");eq(run(c,"!!profile.tips.carDoor"),true,"연결문 가까이");eq(run(c,"tipOnce('carDoor')"),false,"두 번째는 안 뜬다");
  run(c,"G.nap={};");eq(run(c,"tipOnce('carFar')"),false,"눈을 감은 동안은 안 띄우고");eq(run(c,"!!profile.tips.carFar"),false,"본 것으로 치지 않는다");run(c,"G.nap=null;G.tut={};");eq(run(c,"tipOnce('carFar')"),false,"튜토리얼 통근에서는 안 뜬다");
  run(c,"G.tut=null");eq(run(c,"tipOnce('carFar')"),true);eq(run(c,"JSON.parse(localStorage.getItem(KEY)).tips.carFar"),1,"슬롯에 저장");
  eq(run(c,"TIP_TXT.carDoor().includes(TUNE.carMoveMax+'번')&&TIP_TXT.carFar().includes(TUNE.carFarSec+'초')"),true,"횟수·시간은 지금 조정값");
  const t=tutStart("han");run(t,"G.pl.x=CAR.x+24;G.pl.y=MID_Y;carTick(G,1/30)");eq(run(t,"!!(profile.tips&&profile.tips.carDoor)"),false,"튜토리얼에서는 연결문 안내 없음");});
test("nap_clear_first_time",()=>{const c=load({search:"?dev=1&base=1",store:realStore()});napScene(c);   // 09-7: 처음 눈을 붙인 통근에서만 내릴 역 한 정거장 전 방송을 또렷하게
  run(c,"delete profile.saTips;globalThis.__tw=[];const _t=toast;toast=(m,...a)=>{__tw.push(m);return _t(m,...a);};saPick('nap');toast=_t");eq(run(c,"G.nap.clear"),true,"처음 눈 붙이기");eq(run(c,"__tw.length"),0,"설명 알림이 뜨지 않는다");eq(run(c,"!!profile.saTips.nap"),true);
  run(c,"G.st=G.N-1;G.nap.ph='deep';G.nap.aw=.15;napHear('ann',G.route[G.N])");eq(run(c,"G.nap.clearDone&&G.nap.ph==='light'&&G.nap.aw===1"),true,"깊은 잠이어도 또렷하게 들린다");
  eq(run(c,"G.nap.sub.txt.includes('…')"),false,"끊긴 조각 없음");eq(run(c,"G.nap.sub.txt.includes(G.route[G.N])"),true,"역 이름이 그대로");
  run(c,"G.nap.sub=null;napHear('ann',G.route[G.N])");eq(run(c,"!!(G.nap.sub&&G.nap.sub.a===1)"),false,"한 번만");
  run(c,"napWake();G.saPick=null;G.napUsed=false;G.st=0;saPick('nap')");eq(run(c,"!!G.nap&&G.nap.clear"),false,"두 번째부터는 평소 규칙");
  eq(run(c,"'nap' in SA_TIP"),false,"눈 붙이기 처음 안내 글은 없다 (2026-12-15 기획자 의견)");
  eq(run(c,"trySit.toString().includes('R로 바꿉니다')"),false,"낡은 문구(R로 바꿉니다)가 없다");});
test("guide_v15_items",()=>{const c=load();   // 09-9: 새 항목과 조작, 수치는 지금 조정값
  const names=run(c,"GUIDE.map(g=>g[0]).join()");for(const n of["조작","눈치 순간과 맞수","앉아 있을 때","칸 옮기기","외근"])eq(names.split(",").includes(n),true,n);
  eq(run(c,"GUIDE.every(([t,d])=>{const s=typeof d==='function'?d():d;return typeof s==='string'&&s.length>20&&!/undefined|NaN/.test(s);})"),true,"모든 항목이 글로 읽힌다");
  const tx=k=>run(c,"(d=>typeof d==='function'?d():d)(GUIDE.find(g=>g[0]==='"+k+"')[1])");
  eq(/1\(또는 E\) 앉기 · 2\(또는 S\) 물러서기/.test(tx("조작"))&&tx("조작").includes("연결문")&&tx("조작").includes("V는 1인칭"),true,"조작: 눈치 순간·연결문·1인칭");
  run(c,"TUNE.fieldSlack=2;TUNE.carMoveMax=3");eq(tx("외근").includes("열차 여유는 2대"),true,"외근: 조정값을 따른다");eq(tx("칸 옮기기").includes("한 통근에 3번"),true);
  eq(tx("앉아 있을 때").includes("또렷하게"),true,"처음 안내 글도 가이드에서");});
console.log(`통과 ${pass} / 실패 ${fail}`);
process.exit(fail?1:0);
