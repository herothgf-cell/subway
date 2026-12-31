// 개발용 설정 툴 (추가 기획서 19, 1·2단계): ?dev=1로 열었을 때 ` 키로 여는 게임 안 패널. (예전 주소 ?debug=1은 ?dev=1로 고쳐서 연다)
// 조정값(TUNE)과 개발용 저장(DEV)은 index.html의 게임 스크립트에 있고, 이 파일은 패널 화면만 맡는다. 시뮬레이터는 이 파일을 읽지 않는다.
"use strict";
(function(){
if(typeof DEBUG==="undefined"||!DEBUG)return;   // 평소 주소로 열면 아무것도 하지 않는다
const frame=document.getElementById("frame");if(!frame)return;

const st=document.createElement("style");
st.textContent=`
#devpanel{position:absolute;top:0;right:0;bottom:0;width:360px;z-index:40;display:none;flex-direction:column;background:#fbfaf6;color:#14181c;border-left:3px solid #14181c;box-shadow:-8px 0 24px rgba(0,0,0,.35);font:13px/1.45 var(--font);text-align:left}
#devpanel.on{display:flex}
#devpanel .dvhd{display:flex;align-items:center;gap:8px;padding:10px 10px 10px 14px;border-bottom:2px solid #14181c;background:#F3F0E8}
#devpanel .dvhd>b{font-size:14px;font-weight:900}
#devpanel .dvtabs{display:flex;gap:4px;margin-left:auto}
#devpanel button{font:800 12.5px var(--font);color:#14181c;border:2px solid #14181c;background:#fff;border-radius:8px;padding:2px 9px;cursor:pointer}
#devpanel button:disabled{opacity:.4;cursor:default}
#devpanel .dvtab{border-radius:999px}
#devpanel .dvtab.on{background:#14181c;color:#fff}
#devpanel .dvtab i{font-style:normal;color:#E5484D;margin-left:3px}
#devpanel .dvtab.on i{color:#F2B705}
#devpanel .dvx{border:none;background:none;font-size:18px;line-height:1;padding:0 4px}
#devpanel .dvbody{flex:1;overflow-y:auto;padding:10px 14px 18px}
#devpanel .dvnote{color:#7b8187;font-size:12px;margin:6px 0}
#devpanel h4{margin:12px 0 6px;font-size:13px;font-weight:900}#devpanel h4:first-child{margin-top:2px}
#devpanel .dvg{border:2px solid #14181c;border-radius:10px;margin:0 0 8px;background:#fff;overflow:hidden}
#devpanel .dvgh{display:flex;align-items:center;justify-content:space-between;padding:4px 6px;background:#F3F0E8}
#devpanel .dvgh .dvfold{border:none;background:none;font-size:13px;font-weight:900;padding:2px 4px}
#devpanel .dvgh i,#devpanel .dvn i{font-style:normal;color:#E5484D}
#devpanel .dvr{display:flex;align-items:center;gap:6px;padding:5px 8px;border-top:1px solid #e3e0d6}
#devpanel .dvr.ch{background:#fff4f4}
#devpanel .dvn{flex:1;min-width:0;font-weight:700;font-size:12.5px;line-height:1.3}
#devpanel .dvn small{display:block;font-weight:600;font-size:11px;color:#7b8187}
#devpanel .dvv{display:flex;align-items:center;gap:3px;flex:none}
#devpanel .dvv button{padding:0 6px;min-width:24px}
#devpanel .dvv input{width:58px;font:800 12.5px var(--font);text-align:right;border:2px solid #14181c;border-radius:6px;padding:1px 5px;user-select:text}
#devpanel .dvft{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;margin-top:4px}
#devpanel .dvseg{display:inline-flex;gap:3px}#devpanel .dvseg button.on{background:#14181c;color:#fff}
#devpanel h4 small{font-weight:600;font-size:11px;color:#7b8187;margin-left:6px}
#devpanel .dvcp{user-select:text;word-break:break-all;background:#fff;border:2px dashed #E5484D;border-radius:8px;padding:6px 8px;color:#14181c}
#devpanel .dvck{display:block;margin:6px 0;font-weight:800;cursor:pointer}
#devpanel .dvck small{display:block;margin-left:22px;font-weight:600;font-size:11px;color:#7b8187}
#devpanel .dvbtns{display:flex;flex-wrap:wrap;gap:6px}
#devpanel .dvrow{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-weight:700}
#devpanel .dvmg{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center;margin:6px 0}#devpanel .dvmg b{font-size:13px}#devpanel .dvmg small{display:block;font-weight:600;font-size:11px;color:#7b8187}#devpanel .dvmg .off{opacity:.45}   /* v1.51 2026-12-28 미니게임 탭 */
#devpanel select,#devpanel .dvrow input{font:700 12.5px var(--font);border:2px solid #14181c;border-radius:6px;padding:1px 4px;background:#fff;user-select:text}
#devpanel .dvpre{display:flex;align-items:stretch;gap:4px;margin:0 0 5px}
#devpanel .dvpre .dvpb{flex:1;text-align:left;padding:4px 9px;line-height:1.3}
#devpanel .dvpre .dvpb small{display:block;font-weight:600;font-size:11px;color:#7b8187}
#devpanel .dvgo{background:#00A84D;color:#fff;font-size:13.5px;padding:6px 12px}
#devpanel .dvf{display:flex;align-items:center;gap:6px;padding:4px 8px;border-top:1px solid #e3e0d6;font-weight:700;font-size:12.5px}
#devpanel .dvf:first-child{border-top:0}
#devpanel .dvf>span{flex:none;width:76px}
#devpanel .dvf>div{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px}
#devpanel .dvf input[type=text]{width:58px;font:700 12.5px var(--font);border:2px solid #14181c;border-radius:6px;padding:1px 5px;user-select:text}
#devpanel .dvf label{font-weight:600;white-space:nowrap;cursor:pointer}
#devpanel .dvf small{font-weight:600;font-size:11px;color:#7b8187}
#devpanel .dvsv{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0 2px}
#devpanel .dvsv input[type=text]{flex:1;min-width:90px;font:700 12.5px var(--font);border:2px solid #14181c;border-radius:6px;padding:2px 6px;user-select:text}
#devchip{position:absolute;right:6px;top:2px;z-index:41;font:800 11px var(--font);color:#fff;background:rgba(20,24,28,.82);border:0;border-radius:999px;padding:2px 9px;cursor:pointer}   /* 2026-12-01: 패널을 여는 버튼을 늘 보이게 (백틱 키를 몰라도) */
#devnum{position:absolute;right:24px;top:140px;z-index:39;display:none;pointer-events:none;background:rgba(20,24,28,.8);color:#f3f5f6;font:700 12px/1.55 var(--font);padding:6px 10px;border-radius:8px;white-space:pre;font-variant-numeric:tabular-nums}   /* 19 3-A 수치 보기 */
#devmsg{position:absolute;right:0;bottom:0;width:360px;z-index:42;display:none;pointer-events:none;background:#14181c;color:#fff;font:700 12.5px/1.45 var(--font);padding:8px 12px;border-top:3px solid #F2B705;white-space:pre-wrap;text-align:left}#devmsg.bad{border-top-color:#E5484D}
#devbadge{position:absolute;right:104px;top:2px;z-index:40;display:none;pointer-events:none;background:rgba(229,72,77,.92);color:#fff;font:800 11px var(--font);padding:2px 9px;border-radius:999px;white-space:nowrap}
`;
document.head.appendChild(st);
const panel=document.createElement("div");panel.id="devpanel";
const badge=document.createElement("div");badge.id="devbadge";
const chip=document.createElement("button");chip.id="devchip";chip.textContent="개발용 설정 `";chip.title="개발용 패널 열기·닫기 (` 키)";
const nums=document.createElement("div");nums.id="devnum";
const msg=document.createElement("div");msg.id="devmsg";frame.appendChild(msg);let msgT=0;
function devToast(t,c){   // 패널 알림은 패널 아래쪽에 띄운다: 게임 알림은 타이틀·카드·주간 일정 같은 화면에서는 가려져 보이지 않았다 (1단계에서 미룬 점)
  msg.textContent=t;msg.className=c==="bad"?"bad":"";msg.style.display="block";clearTimeout(msgT);msgT=setTimeout(()=>{msg.style.display="none";},4500);}
frame.appendChild(panel);frame.appendChild(badge);frame.appendChild(chip);frame.appendChild(nums);
for(const ev of ["mousedown","mouseup","contextmenu"])chip.addEventListener(ev,e=>e.stopPropagation());   // 누른 것이 게임(마우스 잠금)으로 가지 않게
chip.addEventListener("click",e=>{e.stopPropagation();toggle();});

const TABS=[["scene","상황"],["tune","수치"],["show","표시"]].concat(typeof MGT_LIST!=="undefined"?[["mg","미니게임"]]:[]);   // v1.51 2026-12-28 미니게임 탭 (index.html MGT)
const tabs={};   // 탭 내용: tabs.scene / tabs.tune / tabs.show = el => void (Task 4에서 등록)
let isOpen=false,pausedByPanel=false;

function headHtml(){const c=devChanged();
  return TABS.map(([k,n])=>{const cnt=k==="tune"?c.tune:k==="show"?c.show+c.rt:0;return `<button class="dvtab${DEV.ui.tab===k?" on":""}" data-tab="${k}">${n}${cnt?`<i>${cnt}</i>`:""}</button>`;}).join("");}
function render(){
  const ob=panel.querySelector(".dvbody"),keep=ob&&panel.dataset.tab===DEV.ui.tab?ob.scrollTop:0;   // 같은 탭을 다시 그리면 스크롤 위치를 지킨다 (3-A에서 미룬 점: 버튼을 누른 뒤 맨 위로 튐)
  panel.innerHTML=`<div class="dvhd"><b>개발용</b><span class="dvtabs">${headHtml()}</span><button class="dvx" title="닫기 (\` 또는 Esc)">×</button></div><div class="dvbody"></div>`;
  panel.dataset.tab=DEV.ui.tab;
  const body=panel.querySelector(".dvbody"),f=tabs[DEV.ui.tab];
  if(f)f(body);else body.innerHTML=`<p class="dvnote">준비 중</p>`;
  body.scrollTop=keep;
}
function refresh(){   // 탭 머리의 개수와 구석 표시를 다시 그린다 (값이 바뀔 때마다)
  const t=panel.querySelector(".dvtabs");if(t)t.innerHTML=headHtml();
  badgeDraw();
}
let badgeTxt=null;
function badgeDraw(){   // 구석 표시: 바뀐 값 개수, 개발용 슬롯에서 하는 중인지, 켜 둔 체력 고정·배속 (슬롯 1~3의 런과 헷갈리지 않게, 켜 둔 것을 잊지 않게)
  const n=devChanged().total,t=[SLOT===0?"개발용 슬롯":"",SLOT===0&&run&&run.devSeed?"배치 고정 #"+run.devSeed:"",n?`개발용 값 ${n}개`:"",DEV_RT.staLock?"체력 고정":"",DEV_RT.speed!==1?"배속 ×"+DEV_RT.speed:""].filter(Boolean).join(" · ");
  const k=(isOpen?"open|":"")+t;if(k===badgeTxt)return;badgeTxt=k;badge.textContent=t;badge.style.display=t&&!isOpen?"block":"none";   // 패널이 열려 있으면 숨긴다 (탭 머리의 개수와 겹치고 탭 버튼을 가린다)
}
let tuneAtOpen="";
function open(){
  if(isOpen)return;isOpen=true;tuneAtOpen=JSON.stringify(DEV.tune);
  if(mode==="play"&&!paused){paused=true;annPause(true);pausedByPanel=true;}   // 잠금 해제보다 먼저 멈춰야 일시정지 화면이 뜨지 않는다
  for(const k in keys)keys[k]=false;   // 누르고 있던 이동·손잡이 키가 닫은 뒤에 남지 않게
  if(document.pointerLockElement)document.exitPointerLock();
  wasPlay=showKey();render();panel.classList.add("on");refresh();chip.style.display="none";   // 열린 동안에는 탭을 가리지 않게
}
function close(){
  if(!isOpen)return;isOpen=false;
  if(document.activeElement&&panel.contains(document.activeElement))document.activeElement.blur();
  panel.classList.remove("on");panel.innerHTML="";chip.style.display="";
  if(mode==="card"&&JSON.stringify(DEV.tune)!==tuneAtOpen)showCard();   // 카드 화면에서 수치를 바꿨으면 카드의 체력 숫자를 다시 그린다 (1단계에서 미룬 점: 예전 숫자가 남았다. 고른 카드들은 그대로)
  if(pausedByPanel){pausedByPanel=false;if(paused){paused=false;annPause(false);}}   // 패널이 건 멈춤은 그사이 화면이 바뀌었어도(다음 역으로 도중 쓸려 내려 문 고르기 등) 푼다. 열기 전부터 떠 있던 일시정지 화면은 그대로 둔다
}
const toggle=()=>isOpen?close():open();
let wasPlay="";
const SE_BTNS=[["se_peek","내 화면 흘끗","03-4 휴대폰 보기로 바꾸고 옆자리 승객이 내 화면을 흘끗거린다"],["se_video","소리 켠 영상","03-5 옆자리 승객이 이어폰 없이 영상을 튼다 (이어폰을 끼면 안 됨)"],["se_talk","말 거는 어르신","03-7 옆자리에 어르신을 앉히고 말을 건다"],["se_elbow","화장 팔꿈치","03-8 옆자리에 화장하는 승객을 앉히고 1초 뒤 덜컹한다"],["se_lean","기대어 잠든 승객","03-6 옆자리 승객이 졸다가 내 쪽으로 기댄다. 두 역 뒤에 내린다"],["se_pet","이동장 옆자리","03-9 옆자리 승객이 이동장을 안고, 내 자리가 좁은 자리가 된다"],["se_sick","아픈 날 켜고 끄기","03-10 몸살 상태(run.sick)를 켠다. 노약자석에 앉아 있으면 곧 핀잔이 온다"],["se_work","미리 일하기 끝내기","03-1 휴대폰 보기로 바꾸고 일을 바로 끝낸다 (출근이면 회사 카드 +1장, 퇴근이면 다음 출근 여유 +1대)"],["se_napGo","눈 붙이기 시작","03-2 지금 눈을 붙인다 (한 통근 한 번 제한을 건너뜀). E로 눈을 뜬다"],["se_napDeep","깊은 잠으로","03-2 눈을 붙인 중이면 지금 깊은 잠에 빠진다 (정거장이 훅 지나가고 소리가 먹먹해진다)"]];   // v1.5 03 앉아서 생기는 일
const showKey=()=>{const play=mode==="play"&&!!G;return play?"play|"+["jolt","next","yield","se_peek","carL","carIn","win_opp","win_brake"].map(devCan).join():"";};   // 표시 탭 버튼의 켜짐 상태
let numsTxt=null;
function numsDraw(){   // 수치 보기 (19 6장, 3-A): 체력·민폐의 게임 초당 변화, 보고 있는 승객의 시선 게이지, 구간 시간
  const on=DEV.show.nums&&mode==="play"&&!!G;let t="";
  if(on){const g=G,r=g.devRate,f=v=>v==null?"-":(v>=0?"+":"−")+Math.abs(v).toFixed(2),fo=typeof focus!=="undefined"&&focus&&g.ps.includes(focus)?focus:null;
    t=`체력 ${g.stamina.toFixed(1)} / ${maxSta()} · 게임 초당 ${f(r&&r.sta)}${DEV_RT.staLock?" (고정)":""}\n민폐 ${g.nuis.toFixed(1)} · 게임 초당 ${f(r&&r.nuis)}\n시선(보는 승객) ${fo?fo.gz.toFixed(1):"-"} · 3 눈 마주침 · 4.5 예민\n눈치 순간 이번 통근 ${g.soN||0}회${g.soCd>0?" · 다음까지 "+g.soCd.toFixed(1)+"초":""}\n구간 ${g.st}/${g.N} · ${g.phase==="run"?`달리는 중 ${g.t.toFixed(1)} / ${runT().toFixed(1)}초`:`정차 중 ${g.t.toFixed(1)}초`}${DEV_RT.speed!==1?" · 배속 ×"+DEV_RT.speed+(DEV_RT.speed>1&&DEV_RT.eff!=null&&DEV_RT.effFor===DEV_RT.speed&&DEV_RT.eff<DEV_RT.speed-.1?" (실제 ×"+DEV_RT.eff.toFixed(1)+")":""):""}`;}
  if(t===numsTxt)return;numsTxt=t;nums.textContent=t;nums.style.display=t?"block":"none";}
function tick(){   // 매 프레임: 패널이 열린 채 통근이 시작되거나 이어지면(문 고르기, 계속하기 등) 바로 멈춘다. 패널이 열린 동안 게임은 진행되지 않는다
  badgeDraw();numsDraw();
  if(!isOpen)return;
  if(mode==="play"&&!paused){paused=true;annPause(true);pausedByPanel=true;for(const k in keys)keys[k]=false;if(document.pointerLockElement)document.exitPointerLock();}
  const k=showKey();if(k!==wasPlay&&DEV.ui.tab==="show")render();   // 시험 버튼·지금 일으키기 버튼을 켜고 끈다 (통근 시작·끝, 정차·달림, 앉음)
  wasPlay=k;
}
(function watch(){tick();requestAnimationFrame(watch);})();

panel.addEventListener("click",e=>{
  const tb=e.target.closest(".dvtab");if(tb){DEV.ui.tab=tb.dataset.tab;devSave();render();return;}
  if(e.target.closest(".dvx"))close();
});
for(const ev of ["mousedown","mouseup","click","dblclick","contextmenu","wheel"])   // 패널을 누른 것이 게임(마우스 잠금, 탑뷰 좌석 클릭)으로 가지 않게
  panel.addEventListener(ev,e=>{e.stopPropagation();if(ev==="contextmenu")e.preventDefault();});
addEventListener("keydown",e=>{   // 캡처 단계: 게임의 키 처리보다 먼저 받는다
  if(e.code==="Backquote"||e.key==="`"){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)toggle();return;}   // 키 코드가 비어 오는 환경도 있어 글자로도 받는다
  if(!isOpen)return;
  if(typeof G!=="undefined"&&G&&G.nap&&typeof NAP_KEYS!=="undefined"&&NAP_KEYS.includes(e.code)&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")){e.preventDefault();e.stopImmediatePropagation();close();napWakeTry();return;}   // 2026-12-14 오류 수정(E 눈 뜨기가 안 눌림): 패널이 열려 있으면 게임이 멈추고 키도 막혔다. 눈을 붙인 동안 눈 뜨기 키를 누르면 패널을 닫고 눈을 뜬다 (입력 칸에 글자를 칠 때는 빼고)
  if(typeof G!=="undefined"&&G&&G.so&&(["KeyE","KeyS","Digit1","Digit2","Numpad1","Numpad2"].includes(e.code)||typeof FB_ON!=="undefined"&&FB_ON&&["KeyA","KeyD","Space"].includes(e.code))&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")){close();return;}   // 2026-12-14: 눈치 순간 키를 누르면 패널을 닫고 그 키는 게임으로 (패널이 열려 있으면 게임이 멈춘다)
  if(e.code==="Escape"){e.preventDefault();e.stopImmediatePropagation();close();return;}
  e.stopImmediatePropagation();   // 패널이 열려 있는 동안 키는 게임으로 보내지 않는다 (입력 칸의 글자는 그대로 들어간다)
},true);

/* ---------- 수치 탭: 조정값(TUNE_DEF)을 묶음별로. 바꾸면 바로 TUNE에 들어가고 브라우저에 저장된다 ---------- */
const tuneName=(d,ch)=>`${ch?"<i>●</i> ":""}${d.n}<small>${TUNE_WHEN[d.when]}${d.doc!=="-"?" · 문서 "+d.doc:""}${ch?` · 기본 ${d.v}`:""}</small>`;
function rowSync(row,d){   // 줄을 바꿔 끼우지 않고 그 자리에서 고친다: 입력 직후 같은 줄의 −/+를 눌러도 그 버튼이 남아 있어 클릭이 들어간다 (3-A에서 미룬 점)
  const ch=TUNE[d.k]!==d.v,re=row.querySelector(".dvre");
  row.classList.toggle("ch",ch);row.querySelector(".dvn").innerHTML=tuneName(d,ch);row.querySelector(".dvi").value=TUNE[d.k];
  re.style.visibility=ch?"":"hidden";}   // ↺는 늘 자리를 차지하고 보이기만 바꾼다: 새로 생기거나 사라지면 −/+가 옆으로 밀려 누르던 클릭이 다른 데 떨어진다 (3-B 검토)
function tuneRow(d){const ch=TUNE[d.k]!==d.v;
  return `<div class="dvr${ch?" ch":""}" data-k="${d.k}"><div class="dvn">${tuneName(d,ch)}</div>
   <div class="dvv"><button class="dvm" title="${d.step}만큼 내리기">−</button><input class="dvi" value="${TUNE[d.k]}" inputmode="decimal"><button class="dvp" title="${d.step}만큼 올리기">+</button><button class="dvre" title="기본값 ${d.v}으로"${ch?"":' style="visibility:hidden"'}>↺</button></div></div>`;}
function groupHead(g){const ch=TUNE_DEF.filter(d=>d.g===g&&TUNE[d.k]!==d.v).length,fold=!!DEV.ui.fold[g];
  return `<button class="dvfold">${fold?"▸":"▾"} ${g}${ch?` <i>${ch}</i>`:""}</button><button class="dvgr"${ch?"":" disabled"}>기본값</button>`;}
function copyText(t){   // 클립보드에 넣는다. 되면 true. 클립보드를 못 쓰는 주소(보안 연결이 아님)나 권한 거부면 숨긴 글 상자로 한 번 더
  const old=()=>{try{const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;left:-9999px;top:0";document.body.appendChild(a);a.select();const ok=document.execCommand("copy");a.remove();return !!ok;}catch(e){return false;}};
  if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t).then(()=>true,()=>old());
  return Promise.resolve(old());}
function download(name,text){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);}
tabs.tune=el=>{
  const groups=[...new Set(TUNE_DEF.map(d=>d.g))],n=devChanged().tune;
  el.innerHTML=groups.map(g=>`<section class="dvg" data-g="${g}"><div class="dvgh">${groupHead(g)}</div>${DEV.ui.fold[g]?"":TUNE_DEF.filter(d=>d.g===g).map(tuneRow).join("")}</section>`).join("")
   +`<div class="dvft"><button class="dvcopy"${n?"":" disabled"} title="'집 기준 회복 35 → 30' 같은 문장으로 복사 (의견·결정 요청에 붙이기)">바뀐 값 복사</button><button class="dvexp" title="바뀐 수치와 내 프리셋을 JSON 파일로. 시뮬레이터 --tune=도 이 파일을 읽는다">내보내기</button><button class="dvimp" title="내보낸 JSON 파일을 불러온다. 수치는 파일 값으로 통째로 바뀐다">불러오기</button><button class="dvall"${n?"":" disabled"}>전체 기본값</button></div>
   <p class="dvnote dvcp" style="display:none"></p><input type="file" class="dvfile" accept=".json,application/json" style="display:none">`;
  const again=()=>{tabs.tune(el);refresh();};
  el.onclick=e=>{const b=e.target.closest("button");if(!b)return;
    const sec=b.closest(".dvg"),g=sec&&sec.dataset.g,r=b.closest(".dvr"),k=r&&r.dataset.k,d=k&&TUNE_DEF.find(x=>x.k===k);
    if(b.classList.contains("dvfold")){DEV.ui.fold[g]=!DEV.ui.fold[g];devSave();again();}
    else if(b.classList.contains("dvgr"))tuneResetGroup(g),again();
    else if(b.classList.contains("dvall"))tuneResetAll(),again();
    else if(d&&b.classList.contains("dvm"))tuneSet(k,TUNE[k]-d.step),again();
    else if(d&&b.classList.contains("dvp"))tuneSet(k,TUNE[k]+d.step),again();
    else if(d&&b.classList.contains("dvre"))tuneReset(k),again();
    else if(b.classList.contains("dvcopy")){const t=devChangedText(),cnt=devChanged().tune,box=el.querySelector(".dvcp");if(!t)return;
      copyText(t).then(ok=>{if(ok){box.style.display="none";devToast("[개발] 바뀐 값 "+cnt+"개를 복사했습니다.");}
        else{box.style.display="block";box.textContent="복사하지 못했습니다(브라우저가 막음). 아래 글을 직접 골라 복사하세요: "+t;}});}
    else if(b.classList.contains("dvexp")){const o=devExport();download("plan-line2-dev-"+o.at.slice(0,10).replace(/-/g,"")+"-"+o.at.slice(11).replace(":","")+".json",JSON.stringify(o,null,1));
      devToast("[개발] 내보냈습니다: 수치 "+Object.keys(o.tune).length+"개, 내 프리셋 "+o.presets.length+"개");}
    else if(b.classList.contains("dvimp"))el.querySelector(".dvfile").click();};
  el.onchange=e=>{const t=e.target;
    if(t.classList.contains("dvfile")){const f=t.files&&t.files[0];t.value="";if(!f)return;   // 같은 파일을 다시 고를 수 있게 비운다
      if(f.size>1e6){devToast("[개발] 1MB가 넘는 파일은 불러오지 않습니다.","bad");return;}
      f.text().then(s=>{let o;try{o=JSON.parse(s);}catch(x){devToast("[개발] JSON 파일이 아닙니다: "+f.name,"bad");return;}
        const r=devImport(o);devToast("[개발] "+r.msg,r.ok?undefined:"bad");if(r.ok)again();});return;}
    const i=t.closest(".dvi");if(!i)return;const row=i.closest(".dvr"),sec=row.closest(".dvg"),d=tuneDef(row.dataset.k);
    tuneSet(d.k,i.value);   // 잘못된 값이면 지금 값으로 돌아간다
    // 그 줄과 묶음 머리, 아래 버튼만 고친다. 탭 전체나 줄을 다시 그리면 입력 직후 누른 −/+가 사라져 눌리지 않는다 (1단계·3-A에서 미룬 점)
    rowSync(row,d);
    sec.querySelector(".dvgh").innerHTML=groupHead(sec.dataset.g);
    const has=!!devChanged().tune;el.querySelector(".dvall").disabled=!has;el.querySelector(".dvcopy").disabled=!has;
    refresh();};
};

/* ---------- 표시 탭: 화면 표시와 시험 버튼 ---------- */
tabs.show=el=>{const on=mode==="play"&&!!G,mk=k=>DEV.show[k]!==DEV_SHOW_DEF[k]?"<i>●</i> ":"";
  el.innerHTML=`<h4>화면 표시</h4>
   <label class="dvck"><input type="checkbox" data-s="zones"${DEV.show.zones?" checked":""}> ${mk("zones")}손잡이 영역<small>켜면 바닥의 초록 영역을 진하게, 왼쪽 아래에 "영역 안/밖". 끄면 본 게임의 옅은 바닥도 끈다(개발용 주소에서는 일시정지 설정보다 이 칸이 우선). 튜토리얼 손잡이 단계와 손잡이 키를 누르는 동안에는 늘 보인다</small></label>
   <label class="dvck"><input type="checkbox" data-s="skills"${DEV.show.skills?" checked":""}> ${mk("skills")}스킬 전부 켜기<small>${typeof EXC_ON!=="undefined"&&EXC_ON?"모든 스킬을 최대 단계로 찍은 것으로 시험한다. 저장 데이터의 스킬과 포인트는 그대로. Q 잠시만요는 v1.51 dev에서 스킬이 아니라 아래 단추로":"모든 스킬을 최대 단계로 찍은 것으로 시험한다(Q 잠시만요 등). 저장 데이터의 스킬과 포인트는 그대로"}</small></label>
   ${typeof EXC_ON!=="undefined"&&EXC_ON?`<div class="dvrow">Q 잠시만요: <b>${excS().got?"얻음":"안 얻음"}</b> <button data-a="exc_toggle">${excS().got?"안 얻음으로":"얻음으로"}</button> <small style="font-weight:400">v1.51 07-35 · 처음 탈락하면 얻음 · 이 슬롯의 dev 전용 저장 · 만원인 날과 문 앞 승객은 얻기 전에도 됨</small></div>`:""}
   <label class="dvck"><input type="checkbox" data-s="ghost"${DEV.show.ghost?" checked":""}> ${mk("ghost")}가까운 캐릭터 투명 처리<small>카메라와 나 사이를 가리는 승객을 선만 남기고, 좌석 쪽을 볼 때 내 몸을 반투명하게</small></label>
   <label class="dvck"><input type="checkbox" data-pv="fpView"${fpView()?" checked":""}> 1인칭 시점 (V 키)<small>게임의 V 키와 같은 값(슬롯에 기억). 서 있을 때도 내 눈높이에서 본다. 내 몸은 그리지 않는다</small></label>
   <label class="dvck"><input type="checkbox" data-s="dest"${DEV.show.dest?" checked":""}> ${mk("dest")}하차역 보기<small>앉은 승객 머리 위에 내릴 역(정답)과 남은 정거장. 다음 역에서 내리는 사람은 노랑</small></label>
   <label class="dvck"><input type="checkbox" data-s="nums"${DEV.show.nums?" checked":""}> ${mk("nums")}수치 보기<small>오른쪽 위 점수판 아래에 체력·민폐의 게임 초당 변화, 보고 있는 승객의 시선 게이지, 구간 시간</small></label>
   <h4>시간·체력<small>저장하지 않음 · 새로고침하면 꺼진다</small></h4>
   <div class="dvrow">${DEV_RT.speed!==1?"<i style='font-style:normal;color:#E5484D'>●</i> ":""}배속 <span class="dvseg">${[.5,1,2,4].map(v=>`<button data-sp="${v}"${DEV_RT.speed===v?' class="on"':""}>×${v}</button>`).join("")}</span></div>
   <p class="dvnote">시간을 키우지 않고 한 화면에 게임 계산을 여러 번 돌린다(×2는 2번, ×4는 4번). 앉은 채 건너뛰기(X)와 겹치면 곱해진다.</p>
   <label class="dvck"><input type="checkbox" data-rt="staLock"${DEV_RT.staLock?" checked":""}> ${DEV_RT.staLock?"<i style='font-style:normal;color:#E5484D'>●</i> ":""}체력 고정<small>통근 중 체력이 줄지 않는다(늘어나는 것은 그대로). 배치·연출 확인용. 시험 버튼 "체력 -20"은 들어간다</small></label>
   ${trialHtml()}${crushHtml()}${ctlHtml()}${stickHtml()}
   <h4>시험 버튼</h4><p class="dvnote">${on?"패널을 닫으면 바뀐 상태로 이어집니다. 붕괴·체력 -20·민폐는 키 1·2·3과 같습니다.":"통근 중에만 쓸 수 있습니다."}</p>
   <div class="dvbtns">${[["collapse","붕괴 스택 +1"],["sta","체력 -20"],...(typeof STA_ON!=="undefined"&&STA_ON?[["sta50","체력 50"],["sta25","체력 25"],["sta10","체력 10"],["sta_melt","멘붕 일으키기"]]:[]),["nuis","민폐 +20"],["full","체력 가득"]].map(([a,n])=>`<button data-a="${a}"${on?"":" disabled"}>${n}</button>`).join("")}</div>
   ${typeof MIX_ON!=="undefined"&&MIX_ON?`<h4>05 첫 묶음<small>v1.51 dev · 본 것 기록은 v1.51 dev 전용 저장</small></h4><div class="dvbtns"><button data-a="mix_clear">본 것 지우기</button></div><p class="dvnote">${mixDevLine()}</p>`:""}
   <h4>지금 일으키기</h4>
   <div class="dvbtns">${[["jolt","급정거","1초 뒤에 흔들린다. 달리는 중에만 (도착 직전 제외)"],["next","다음 역으로","화면 없이 게임 계산을 다음 역 도착까지 빨리 감는다. 체력·피로·계획표·타고 내림이 평소대로 일어난다"],["yield","다음 역에서 어르신 양보","앉아 있을 때만 (배려석 제외). 다음 역에서 어르신이 탄다"],["so_good","눈치 순간 (유리)","가까운 좌석을 비우고 정면 칸에서, 소심한 상대와. 서 있을 때만"],["so_bad","눈치 순간 (불리)","가까운 좌석을 비우고 사이 칸에서, 뻔뻔한 상대와. 서 있을 때만"]].map(([a,n,t])=>`<button data-a="${a}" title="${t}"${devCan(a)?"":" disabled"}>${n}</button>`).join("")}</div>
   ${typeof FB_ON!=="undefined"&&FB_ON?`<div class="dvrow">맞수 놀이 <select data-rvpick="1">${[["","무작위"],["bar","타이밍 바"],[rvHas("sumo"),RV_NM[rvHas("sumo")]],["first","먼저 움직이기"]].map(([v,n])=>`<option value="${v}"${RV.pick===v?" selected":""}>${n}</option>`).join("")}</select> <small style="font-weight:400">v1.51 08-13 · 다음 눈치 순간부터(위 두 단추도) · 무작위는 바로 앞에 나온 것을 빼고 · 저장하지 않음</small></div>`:""}
   <h4>칸 이동<small>v1.5 07</small></h4>
   <div class="dvbtns">${[["carL","왼쪽 연결문 앞으로","서 있을 때. 왼쪽 끝 연결문 앞으로 옮기고 그 문을 본다. E로 옆 칸"],["carR","오른쪽 연결문 앞으로","서 있을 때. 오른쪽 끝 연결문 앞으로"],["carIn","옆 칸 승객 들어옴","옆 칸에서 승객 한 명이 연결문으로 들어온다 (자리를 찾는 경쟁자)"],["carOut","승객 옆 칸으로 나감","서 있던 승객 한 명이 연결문으로 나간다"]].map(([a,n,t])=>`<button data-a="${a}" title="${t}"${devCan(a)?"":" disabled"}>${n}</button>`).join("")}</div>
   <h4>창밖<small>v1.5 08</small></h4>
   <div class="dvbtns">${[["win_opp","반대편 열차","지금 반대편 열차가 맞은편(-z) 창밖을 스친다. 정차 중이면 그대로 지나간다"],["win_brake","역 진입 보기","도착 6초 전으로 건너뛴다. 승강장 불빛·스크린도어·역명판이 들어와 멈추는 것을 본다 (건너뛴 흔들림은 일어나지 않음)"],["win_tod","시간대 바꾸기","창밖만 아침 → 낮 → 노을 → 밤 → 통근에 맞춤 차례로 바꾼다"],["win_rain","비 켜고 끄기","창밖과 창의 물방울만 바꾼다. 비 규칙은 그대로"]].map(([a,n,t])=>`<button data-a="${a}" title="${t}"${devCan(a)?"":" disabled"}>${n}</button>`).join("")}</div>
   <p class="dvnote">한강 철교는 상황 탭의 외근(신림 → 홍대입구 같은 거래처)이나 잠실 ↔ 시청 통근으로. 지상 구간은 신림 → 신대방부터.</p>
   <h4>앉아서 생기는 일<small>v1.5 03 · 앉아 있을 때만</small></h4>
   <div class="dvbtns">${SE_BTNS.map(([a,n,t])=>`<button data-a="${a}" title="${t}"${devCan(a)?"":" disabled"}>${n}</button>`).join("")}</div>
   <p class="dvnote">앉아서 할 일은 앉을 때 게임 화면의 띠에서 번호로 고릅니다. 노약자석 핀잔은 "아픈 날"을 켜고 노약자석에 앉아 있으면 옵니다. 같은 사건은 하루 한 번이지만 이 버튼은 그 제한을 건너뜁니다.</p>
   <p class="dvnote">${on?"다음 역으로는 순간이동이 아니라 빨리 감기입니다(서 있으면 체력이 줄고 피로가 쌓입니다). 어르신 양보는 앉아 있을 때만 켜집니다.":"통근 중에만 쓸 수 있습니다."}</p>`;
  el.onchange=e=>{const t=e.target,s=t.dataset.s;
    if(t.dataset.ctl){const k=t.dataset.ctl;let v=t.type==="checkbox"?(t.checked?1:0):t.value;if(k!=="camFx"&&k!=="pickMode"&&t.type!=="checkbox"){v=parseFloat(v);if(!isFinite(v))return;if(k==="sensK")v=Math.min(2,Math.max(.5,v));else v=Math.max(0,v);}CTL[k]=v;tabs.show(el);refresh();return;}   // 조작 개선 시험 (v1.51 01): 저장하지 않음
    if(t.dataset.trial){const k=t.dataset.trial,v=parseFloat(t.value);if(isFinite(v))TRIAL[k]=Math.min(1,Math.max(0,v));tabs.show(el);refresh();return;}   // 시험판 공통 (v1.51 2차): 저장하지 않음
    if(t.dataset.stk){const k=t.dataset.stk,v=parseFloat(t.value);if(isFinite(v))STICK[k]=Math.max(k==="warn"?0:1,v);tabs.show(el);refresh();return;}   // 특수 승객 시험 (v1.51 05-13): 저장하지 않음
    if(t.dataset.stb){const k=t.dataset.stb,v=parseFloat(t.value);if(isFinite(v))STICK[k]=["bpPre","bpPost","vgFol","mgLong","mgShort"].includes(k)?Math.max(0,Math.round(v)):k==="ynN"||k==="nlWin"?Math.max(1,Math.round(v)):k==="fwT"?Math.max(.1,v):k==="mgSlow"?Math.max(1,v):k==="thrP"||k==="mgLongP"?Math.min(1,Math.max(0,v)):Math.max(0,v);tabs.show(el);refresh();return;}   // 백팩 숙여서 피하기·나머지 붙는 승객 (v1.51 07): 저장하지 않음. 2026-12-24 07-28·07-30 비율은 0~1
    if(t.dataset.stbc){STICK[t.dataset.stbc]=t.checked?1:0;tabs.show(el);refresh();return;}
    if(t.dataset.stkk){STK_K=t.value;tabs.show(el);refresh();return;}
    if(t.dataset.rvpick){RV.pick=t.value;tabs.show(el);refresh();return;}   // v1.51 08-13 맞수 놀이 고르기 (저장하지 않음)
    if(t.dataset.crm){CRUSH.mode=t.value;tabs.show(el);refresh();return;}   // 만원 지하철 켜는 날: 다음에 시작하는 통근부터 (startLeg에서 g.cruDay를 정할 때 읽는다)
    if(t.dataset.cr){const k=t.dataset.cr,v=t.type==="checkbox"?(t.checked?1:0):parseFloat(t.value);if(isFinite(v))CRUSH[k]=Math.max(0,v);tabs.show(el);refresh();return;}   // 만원 지하철 시험판 (v1.51 90-1): 저장하지 않음
    if(t.dataset.rt==="staLock"){DEV_RT.staLock=t.checked;if(G)G.devSta=G.stamina;tabs.show(el);refresh();return;}   // 켠 때의 체력에서 멈춘다
    if(t.dataset.pv){profile.fpView=t.checked;saveProfile();tabs.show(el);refresh();return;}   // 1인칭 시점: 게임의 V 키와 같은 슬롯 설정
    if(!s)return;devShowSet(s,t.checked);tabs.show(el);refresh();};
  el.onclick=e=>{const sp=e.target.closest("button[data-sp]");if(sp){DEV_RT.speed=+sp.dataset.sp;tabs.show(el);refresh();return;}
    const b=e.target.closest("button[data-a]");if(b){const ok=devAct(b.dataset.a);if(ok&&(["se_napGo","se_napDeep","so_good","so_bad"].includes(b.dataset.a)||b.dataset.a.startsWith("stick_"))&&isOpen){close();return;}if(isOpen){render();wasPlay=showKey();}refresh();}};   // 2026-12-14: 눈 붙이기 시작·깊은 잠으로는 패널을 닫는다 (패널이 열려 있으면 게임이 멈춰 시간이 흐르지 않고 E도 먹지 않았다)   // render()가 스크롤을 지킨다. 다음 프레임에 tick()이 다시 그리지 않게 버튼 상태를 맞춰 둔다   // 누른 뒤 버튼 상태(정차·앉음 등)가 바뀔 수 있어 다시 그린다. 다음 역으로가 통근을 끝내면 정산 화면 위에 패널이 그대로 열려 있다
};

/* 시험판 공통 (v1.51 시험판 2차, 2026-12-18): 시험판 스위치가 하나라도 켜져 있을 때(?dev=1. ?dev=1&base=1이면 crush·ctl·stick=1로 켠 것). 손잡이가 내 밀림을 막는 비율. 저장하지 않음 */
const TRIAL_DEF={};
function trialHtml(){
  if(typeof TRIAL_ON==="undefined"||!TRIAL_ON)return "";
  for(const k in TRIAL)if(!(k in TRIAL_DEF))TRIAL_DEF[k]=TRIAL[k];
  const mk=k=>TRIAL[k]!==TRIAL_DEF[k]?"<i style='font-style:normal;color:#E5484D'>●</i> ":"";
  return `<h4>v1.51 공통<small>v1.51 2차 · 저장하지 않음</small></h4>
   <div class="dvrow">${mk("hold")}손잡이가 밀림을 막는 비율 <input data-trial="hold" type="number" step="0.05" min="0" max="1" value="${TRIAL.hold}" style="width:72px"> <small style="font-weight:400">바로 · 본편 0.5 · 기본 ${TRIAL_DEF.hold} · 휴대용 손잡이는 그 절반, 문 옆 기둥은 그대로</small></div>`;}

/* 만원 지하철 시험판 (v1.51 90-1): ?dev=1일 때(2차부터. ?dev=1&base=1이면 &crush=1로) 표시 탭에 CRUSH 값 몇 개. 바로 들어가고 저장하지 않는다(새로고침하면 기본값) */
const CRUSH_UI=[["mul","서 있는 승객 배수","다음 통근부터. 최소 min·상한 cap 사이",.1],["min","서 있는 승객 최소","다음 통근부터",1],["cd","잠시만요 대기 (초)","다음 Q부터",.5],["squeeze","잠시만요 비집기 (초)","다음 Q부터",.5],["outPush","내리는 물결 힘 (px/초)","바로",10],["inPush","타는 물결 힘 (px/초)","바로",10],["nuisK","몸이 닿는 민폐 배수","바로. 밀어냄·붙어 밀기·길 막기·기둥 버티기·캐리어·백팩 (부딪힘은 아래 배수)",.1],["waveCap","한 정차 물결 속 민폐 상한","바로. 배수를 곱한 뒤",1],["bumpK","부딪혔을 때 민폐 배수","바로. 내가 승객과 부딪힌 민폐(본편 7·세게 10)에만. 닿기·짐·문 막기는 위 배수",.05]];
const CRUSH_DEF={};
function crushHtml(){
  if(typeof CRUSH_ON==="undefined"||!CRUSH_ON)return "";
  for(const k in CRUSH)if(!(k in CRUSH_DEF))CRUSH_DEF[k]=CRUSH[k];
  const mk=k=>CRUSH[k]!==CRUSH_DEF[k]?"<i style='font-style:normal;color:#E5484D'>●</i> ":"";
  const md=[["day","그런 날에만"],["always","늘"],["off","끔"]];   // 2026-12-18 기획자 승인 "만원인 날에만": 켜는 날을 고르는 칸 (기본 그런 날에만)
  return `<h4>만원 지하철<small>v1.51 90-1 · 가정값 · 저장하지 않음</small></h4>
   <div class="dvrow">${mk("mode")}켜는 날 <select data-crm="1">${md.map(([v,n])=>`<option value="${v}"${CRUSH.mode===v?" selected":""}>${n}</option>`).join("")}</select> <small style="font-weight:400">다음에 시작하는 통근부터 · 그런 날: “오늘은 이런 날”에 만원이 뜬 통근${typeof MIX_ON!=="undefined"&&MIX_ON?"":" (오늘의 변화가 꺼져 있어 지금은 늘과 같음)"} · 기본 그런 날에만${typeof G!=="undefined"&&G?" · 이번 통근: "+(crushOn(G)?"켜짐":"꺼짐"):""}</small></div>
   ${CRUSH_UI.map(([k,n,w,st])=>`<div class="dvrow">${mk(k)}${n} <input data-cr="${k}" type="number" step="${st}" min="0" value="${CRUSH[k]}" style="width:72px"> <small style="font-weight:400">${w} · 기본 ${CRUSH_DEF[k]}</small></div>`).join("")}
   <label class="dvck"><input type="checkbox" data-cr="offboard"${CRUSH.offboard?" checked":""}> ${mk("offboard")}모든 역에서 승강장으로 내려짐<small>문턱까지 밀리면 내려진다. 끄면 S등급 환승역만 본편대로</small></label>`;}

/* 특수 승객 시험 (v1.51 05-13 가안 "따라붙는 시간", 05-16 가방 던지는 승객·냄새나는 승객): ?dev=1일 때(2차부터. ?dev=1&base=1이면 &stick=1로). 붙는 시간·예고 시간·"지금 붙이기"(유형을 골라 바로). 저장하지 않는다 */
let STK_K="backpack";
const STK_DEF={};
function stickHtml(){
  if(typeof STICK_ON==="undefined"||!STICK_ON)return "";
  for(const k of["dur","warn"])if(!(k in STK_DEF))STK_DEF[k]=STICK[k];
  const mk=k=>STICK[k]!==STK_DEF[k]?"<i style='font-style:normal;color:#E5484D'>●</i> ":"",on=typeof devCan==="function"&&devCan("stick_"+STK_K),
    num=(k,n,st,w)=>`<div class="dvrow">${mk(k)}${n} <input data-stk="${k}" type="number" step="${st}" min="0" value="${STICK[k]}" style="width:72px"> <small style="font-weight:400">${w} · 기본 ${STK_DEF[k]}</small></div>`;
  return `<h4>특수 승객<small>v1.51 05-13·05-16 · 저장하지 않음</small></h4>
   ${num("dur","붙는 시간 (초)","1","다음에 붙을 때부터. 통로 판매는 길어야 "+STICK.vendDur+"초")}
   ${num("warn","예고 시간 (초)","0.5","다음에 붙을 때부터")}
   ${bpHtml()}
   ${attHtml()}
   ${mgDevHtml()}
   <div class="dvrow">지금 붙이기 <select data-stkk="1">${[["backpack","백팩"],["drunk","취객"],["vendor","통로 판매"],["smell","냄새나는 승객"],["thrower","가방 던지는 승객"],["stain","이유 있는 빈자리"],["lie","좌석에 누운 승객"],["floor","통로 바닥에 누운 승객"],["vomit","토하는 취객"],["loud","큰 소리 승객"],["show","구경거리 승객"],["brawl","다투는 승객"],["elder","호통치는 어르신"],["bike","자전거 승객"],["nail","손발톱 깎는 승객"],["pullup","손잡이에서 운동하는 승객"],["food","음식 먹는 승객"],["speaker","스피커로 영상 보는 승객"],["door","문 앞에서 안 비키는 승객"]].map(([v,n])=>`<option value="${v}"${STK_K===v?" selected":""}>${n}</option>`).join("")}</select> <button data-a="stick_${STK_K}"${on?"":" disabled"}>지금 붙이기</button></div>
   ${typeof FB_ON!=="undefined"&&FB_ON?`<div class="dvrow">소개 장면 기록: <b>${Object.keys(fbS().seen).length}유형 봄</b> <button data-a="fb_clear">소개 장면 기록 지우기</button> <small style="font-weight:400">v1.51 08-1 · 처음 만난 유형은 시간이 멈추고 소개 장면, 그 뒤로는 작은 칸 · 이 슬롯의 dev 전용 저장</small></div>`:""}
   <p class="dvnote">서 있을 때만. 통근마다 한 번 제한을 건너뜁니다. 가방 던지는 승객은 가방을 들릴 승객을 정하고, 내 둘레 세 칸의 앉은 승객 하나를 일으켜 빈자리를 냅니다. 이유 있는 빈자리·좌석에 누운 승객(3차)은 내 둘레 좌석에 바로 놓습니다. 통로 바닥에 누운 승객(4차)은 내 앞 통로 바닥에 눕히고, 토하는 취객은 취객을 붙이되 반드시 토하게 합니다(곁에 붙은 10~18초 사이). 2026-12-21 남은 여섯은 내 둘레에 바로 놓습니다(자전거는 문을 기다리지 않음).</p>`;}

/* 백팩 "숙여서 피하기" (v1.51 2026-12-24 07 문서 4장, 기획자가 해 보며 조정): 차례 수·예고 시간·초록·숙임 길이·속임과 연달아·해 보고 정할 둘. 바로 들어가고(다음 차례부터) 저장하지 않는다 */
const BP_UI=[["bpPre","정차 앞 차례 수","0 = 제한 없음 · 느리게 · 보통 · 그 뒤는 보통",1],["bpPost","정차 뒤 차례 수","0 = 제한 없음 · 빠르게 · 속임 · 두 번 연달아 · 그 뒤는 빠르게",1],["bpGap","차례 사이 (초)","적어도. 0~"+(typeof STICK!=="undefined"?STICK.bpJit:.3)+"초를 무작위로 더함",.1],
  ["bpL1","예고: 첫째 (초)","예고에서 가방이 지나가기까지",.1],["bpL2","예고: 둘째 (초)","정차 앞의 둘째부터",.1],["bpL3","예고: 정차 뒤 (초)","속임 뒤의 진짜, 두 번 연달아도",.1],
  ["bpGreen","초록 (초)","지나가기 이만큼 전부터 초록",.05],["bpDuck","숙임 한 번 (초)","이보다 오래 누르면 일어섬",.1],["bpCool","다시 숙이기까지 (초)","일어난 뒤 못 숙이는 시간",.1],["bpDblGap","두 번 연달아 사이 (초)","",.1]];
const BP_CK=[["bpFeint","속임 (정차 뒤 한 번)"],["bpDbl","두 번 연달아 (정차 뒤 한 번)"],["bpDark","숙이는 동안 화면 위쪽이 어두워짐 (07-13)"],["bpRing","가운데 점 둘레의 예고 고리 (07-14)"]];
function bpHtml(){
  for(const [k] of BP_UI.concat(BP_CK))if(!(k in STK_DEF))STK_DEF[k]=STICK[k];
  const mk=k=>STICK[k]!==STK_DEF[k]?"<i style='font-style:normal;color:#E5484D'>●</i> ":"";
  return `<div class="dvrow" style="font-weight:800;margin-top:6px">백팩 숙여서 피하기 <small style="font-weight:400">v1.51 07 · 다음 차례부터 · 붙는 시간은 위 칸</small></div>
   ${BP_UI.map(([k,n,w,st])=>`<div class="dvrow">${mk(k)}${n} <input data-stb="${k}" type="number" step="${st}" min="0" value="${STICK[k]}" style="width:72px"> <small style="font-weight:400">${w?w+" · ":""}기본 ${STK_DEF[k]}</small></div>`).join("")}
   ${BP_CK.map(([k,n])=>`<label class="dvck"><input type="checkbox" data-stbc="${k}"${STICK[k]?" checked":""}> ${mk(k)}${n}</label>`).join("")}`;}

/* 나머지 붙는 승객 (v1.51 2026-12-24 07 문서 둘째 묶음, 기획자가 해 보며 조정): 큰 소리 승객 "네, 아니요"(07-33, 말끝 맞장구를 갈아 끼움), 통로 판매 시선 돌리기, 취객 균형 잡기. 셋째 묶음의 통로 바닥에 누운 승객 걷다 멈추기도 여기에. 바로 들어가고(다음 질문·다음 판·다음 뒤척임부터) 저장하지 않는다 */
const ATT_UI=[["큰 소리 승객 네, 아니요",[["ynT0","대답할 시간: 첫 질문 (초)","처음 만난 유형이면 ×처음 만남 배수",.05],["ynDec","질문마다 줄어드는 폭 (초)","",.05],["ynMin","대답할 시간: 가장 짧게 (초)","",.05],["ynGap","다음 질문까지 (초)","답한 뒤 · 늦은 뒤는 "+(typeof STICK!=="undefined"?STICK.ynLate:.9)+"초",.05],["ynN","맞출 수","모두 합쳐 · 1 이상",1]]],
  ["통로 판매 시선 돌리기",[["vgFol","물건이 따라 들어오는 횟수","",1],["vgOff","이어서 떼는 시간 (초)","",.1]]],
  ["취객 균형 잡기",[["blIn","가운데에 머물 시간 (초)","합쳐서 · 제한 "+(typeof STICK!=="undefined"?STICK.blT:5)+"초",.1]]],
  ["통로 바닥에 누운 승객 걷다 멈추기",[["fwMin","뒤척이는 간격: 짧게 (초)","노랑이 뜨는 때와 때 사이 · 이 사이에서 무작위",.1],["fwMax","뒤척이는 간격: 길게 (초)","",.1],["fwY","노랑 (초)","“으음…” · 걸어도 됨",.05],["fwR","빨강 (초)","걷고 있으면 밟음",.05],["fwT","파란 줄이 차는 시간 (초)","걷기만 하면",.1]]]];   // 2026-12-24 07-19 (셋째 묶음)
function attHtml(){
  for(const [,ls] of ATT_UI)for(const [k] of ls)if(!(k in STK_DEF))STK_DEF[k]=STICK[k];
  const mk=k=>STICK[k]!==STK_DEF[k]?"<i style='font-style:normal;color:#E5484D'>●</i> ":"";
  return ATT_UI.map(([h,ls])=>`<div class="dvrow" style="font-weight:800;margin-top:6px">${h} <small style="font-weight:400">v1.51 07</small></div>
   ${ls.map(([k,n,w,st])=>`<div class="dvrow">${mk(k)}${n} <input data-stb="${k}" type="number" step="${st}" min="0" value="${STICK[k]}" style="width:72px"> <small style="font-weight:400">${w?w+" · ":""}기본 ${STK_DEF[k]}</small></div>`).join("")}`).join("");}

/* 한 통근의 만남·처음 만난 유형·손발톱 (v1.51 2026-12-24 07 문서 넷째 묶음, 07-8·07-9·07-25): 바로 들어가고(다음 만남·다음 차례부터) 저장하지 않는다. "지금 붙이기"는 이 제한과 상관없음. 처음 만남 기록만 v1.51 전용 저장 */
const MG_UI=[["mgLong","한 통근의 만남: 긴 것","0 = 제한 없음 · 백팩·취객·냄새·큰 소리",1],["mgShort","한 통근의 만남: 짧은 것","다음 통근부터 · 통근을 시작할 때 뽑힌 것 가운데 이만큼 · 0 = 모두",1],["mgGap","만남 사이 (초)","붙는 승객·놀이 창이 없는 시간",1],
  ["mgLongP","긴 것이 있는 통근 (비율)","다음 통근부터 · 0~1 · 있으면 넷 가운데 같은 확률로 하나",.05],["thrP","가방 던지기 후보 (비율)","다음 통근부터 · 0~1 · 후보가 되면 짧은 것을 고르는 뽑기에",.05],   // 2026-12-24 07-30·07-28
  ["mgSlow","처음 만난 유형: 예고 배수","첫 차례만 · 1 = 끔",.1],["nlWin","손발톱: 이어서 피할 수","이만큼 이어서 피하면 그만 깎음 · 1 이상",1]];
const MG_KN={backpack:"백팩",drunk:"취객",vendor:"통로 판매",smell:"냄새",loud:"큰 소리",thrower:"가방 던지기",stain:"이유 있는 빈자리",lie:"좌석에 누운 승객",floor:"바닥에 누운 승객",show:"구경거리",brawl:"다툼",elder:"어르신",bike:"자전거",nail:"손발톱",pullup:"손잡이 운동",food:"음식",speaker:"스피커",door:"문 앞"};
function mgDevHtml(){
  for(const [k] of MG_UI)if(!(k in STK_DEF))STK_DEF[k]=STICK[k];
  const mk=k=>STICK[k]!==STK_DEF[k]?"<i style='font-style:normal;color:#E5484D'>●</i> ":"",Q=typeof G!=="undefined"&&G&&G.mgQ,Pl=Q&&G.mgPlan;
  return `<div class="dvrow" style="font-weight:800;margin-top:6px">한 통근의 만남 · 처음 만난 유형 <small style="font-weight:400">v1.51 07 · 다음 만남부터 · 지금 붙이기는 세지도 막지도 않음</small></div>
   ${MG_UI.map(([k,n,w,st])=>`<div class="dvrow">${mk(k)}${n} <input data-stb="${k}" type="number" step="${st}" min="0" value="${STICK[k]}" style="width:72px"> <small style="font-weight:400">${w?w+" · ":""}기본 ${STK_DEF[k]}</small></div>`).join("")}
   <div class="dvrow"><button data-a="stk_metClear">처음 만남 기록 지우기</button> <small style="font-weight:400">${Q?"이번 통근 "+(Q.ks.length?Q.ks.map(k=>MG_KN[k]||k).join(", "):"아직 없음")+" (긴 것 "+Q.L+" · 짧은 것 "+Q.S+")":"통근 중이면 이번 통근에 센 만남"}</small></div>
   ${Pl?`<div class="dvrow"><small style="font-weight:400">통근을 시작할 때 정한 것: 긴 것 ${Pl.L?MG_KN[Pl.L]||Pl.L:"없음"} · 짧은 것 ${Pl.S.length?Pl.S.map(k=>MG_KN[k]||k).join(", "):"없음"} (뽑힌 것 ${Pl.c.length?Pl.c.map(k=>MG_KN[k]||k).join(", "):"없음"})</small></div>`:""}`;}   // 2026-12-24 07-28~07-30

/* 조작 개선 시험 (v1.51 01-1~01-3, 01-5~01-8을 시험판에만): ?dev=1일 때(2차부터. ?dev=1&base=1이면 &ctl=1 또는 &crush=1로). 바로 들어가고 저장하지 않는다(새로고침하면 기본값). 일시정지 화면 설정과 슬롯 저장은 건드리지 않는다 */
const CTL_DEF={};
function ctlHtml(){
  if(typeof CTL_ON==="undefined"||!CTL_ON)return "";
  for(const k in CTL)if(!(k in CTL_DEF))CTL_DEF[k]=CTL[k];
  const mk=k=>CTL[k]!==CTL_DEF[k]?"<i style='font-style:normal;color:#E5484D'>●</i> ":"",opt=(k,list)=>`<select data-ctl="${k}">${list.map(([v,n])=>`<option value="${v}"${String(CTL[k])===String(v)?" selected":""}>${n}</option>`).join("")}</select>`,
    num=(k,n,st,w)=>`<div class="dvrow">${mk(k)}${n} <input data-ctl="${k}" type="number" step="${st}" min="0" value="${CTL[k]}" style="width:72px"> <small style="font-weight:400">${w} · 기본 ${CTL_DEF[k]}</small></div>`;
  return `<h4>조작 개선<small>v1.51 01 · v1.51 dev에만 · 저장하지 않음</small></h4>
   <label class="dvck"><input type="checkbox" data-ctl="pick"${CTL.pick?" checked":""}> ${mk("pick")}가운데 점으로 보는 승객 고르기<small>카메라에서 화면 가운데 점으로 쏜 선이 닿는 승객. 끄면 예전처럼 내 위치와 시선 각도로</small></label>
   <div class="dvrow">${mk("pickMode")}점 아래에 겹치면 ${opt("pickMode",[["front","맨 앞사람"],["seated","앉은 승객 먼저"]])}</div>
   ${num("pickR","점 아래에 없을 때 고르는 거리 (px)","5","1280×720 화면 기준")}
   <label class="dvck"><input type="checkbox" data-ctl="dotRing"${CTL.dotRing?" checked":""}> ${mk("dotRing")}가운데 점선 원<small>점으로 고를 때는 뜻이 없어 기본 끔</small></label>
   <label class="dvck"><input type="checkbox" data-ctl="tag"${CTL.tag?" checked":""}> ${mk("tag")}흘끗 이름표<small>머리 위 차림새 이름 · F 찜. 기본 끔 (차림새 이름은 자세히 볼 때의 카드에서)</small></label>
   <label class="dvck"><input type="checkbox" data-ctl="eye"${CTL.eye?" checked":""}> ${mk("eye")}눈 표시<small>고개를 든 승객 머리 위 (흰색·노랑·빨강). 기본 끔: 색은 테두리가, 눈 마주침까지 남은 정도는 게이지 고리가 보여 준다</small></label>
   <label class="dvck"><input type="checkbox" data-ctl="outline"${CTL.outline?" checked":""}> ${mk("outline")}보고 있는 승객 테두리<small>가운데에 둔 승객의 몸 윤곽. 가려진 부분은 옅게 비친다. 색은 눈 표시와 같음(흰색·노랑·빨강). 켜면 모서리 괄호는 그리지 않는다</small></label>
   ${num("olPx","테두리 굵기 (px)","1","자세히 보는 동안은 아래 값")}
   ${num("olLook","자세히 볼 때 테두리 굵기 (px)","1","")}
   <p class="dvnote">흘끗 상한·묶음 배수: 쓰지 않음 (2026-12-18 기획자 승인으로 v1.5처럼 가운데에 두기만 해도 누구나 초당 1로 눈 마주침까지 오른다)</p>
   ${num("sensK","마우스 감도 배수","0.1","0.5~2 · 기본 감도 0.0018rad/px에 곱함. 좌우 방향키에도")}
   <div class="dvrow">${mk("camFx")}카메라 연출 ${opt("camFx",[["normal","보통"],["reduce","줄임"]])}</div>
   <div class="dvrow">${mk("shake")}화면 흔들림 ${opt("shake",[[1,"보통"],[.4,"약하게"],[0,"끔"]])}</div>
   ${num("lookFov","자세히 보기 시야각 (°)","1","보통 74°. 카메라 연출 줄임이면 당기지 않음")}
   ${num("camBack","어깨 너머 카메라 뒤 거리 (m)","0.05","01-9 열어 두기만. 지금 값")}
   ${num("camSide","어깨 너머 카메라 오른쪽 거리 (m)","0.02","01-9 열어 두기만. 지금 값")}
   <p class="dvnote">자세히 보기: 화면을 클릭해 마우스를 잠근 뒤 좌클릭을 누르고 있는 동안. 카드 전체·당겨 보기·화면 엿보기만 하고, 눈 마주침과는 상관없다(가운데에 두면 오른다).</p>`;}

/* ---------- 상황 탭 (19 5장, 2단계): 프리셋, 상황 칸, 이 상황으로 시작, 지금 상황 가져오기, 달력 ---------- */
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const sel=(f,opts,cur)=>`<select data-f="${f}">${opts.map(([v,n])=>`<option value="${v}"${String(v)===String(cur)?" selected":""}>${esc(n)}</option>`).join("")}</select>`;
/* v1.51 2026-12-28 기획자 지시: 미니게임을 종류별로 바로 해 보기 (index.html MGT_LIST·mgtGo). [해 보기]를 누르면 패널이 닫히고 조건을 대신 만들어 시작한다 */
tabs.mg=el=>{const job=typeof MGT!=="undefined"&&MGT.job;
  el.innerHTML=`<h4>미니게임<small>v1.51 dev · 스물두 가지 · 조건을 대신 만들어 바로 시작</small></h4>
   <label class="dvck"><input type="checkbox" data-mgtfirst="1"${MGT.first?" checked":""}> 처음 만났을 때처럼<small>켜면 소개 장면(08-1)과 첫 차례의 느린 예고(07-9)까지. 끄면 알림 없이 바로. 어느 쪽이든 실제 만남 기록은 그대로 (그 통근에서 부른 유형에만)</small></label>
   ${typeof MP_ON!=="undefined"&&MP_ON?`<div class="dvck" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span>단계</span>${[1,2,3].map(v=>`<button data-mgtlv="${v}"${MGT.lv===v&&!Object.keys(MGT.lvs).length?' class="on" style="outline:2px solid #F2B705"':""}>${v}단계</button>`).join("")}<label><input type="checkbox" data-mgtauto="1"${MGT.auto?" checked":""}> 성공하면 위로, 실패하면 아래로</label><small>별이 붙은 놀이에만. 여기서 부른 놀이의 단계는 저장하지 않음</small></div>`:""}
   <div class="dvmg">${MGT_LIST.map(([k,n,w,key])=>{const off=mgtOff(k),lk=MP_ON&&k==="so_sumo"?"sumo":MP_ON&&MGT_MP[k]?MGT_MP[k][1]:null,st=lk&&lvGame(lk)?" "+"★".repeat(lvOf(lk,true))+"☆".repeat(3-lvOf(lk,true)):"";return `<div class="${off?"off":""}"><b>${n}${st}</b><small>${w} · ${key}${off?" · "+off:MGT_WHY[k]?" · "+MGT_WHY[k]:""}</small></div><button data-mgt="${k}"${off?" disabled":""}>해 보기</button>`;}).join("")}</div>
   <p class="dvnote">통근 중이 아니면 상황 탭의 장면을 열고 이어서 시작합니다. 칸에 있는 특수 승객(앞서 부른 것과 저절로 나온 것)과 놀이 창은 치우고, 결과(포인트·체력·민폐)는 게임 그대로입니다. 한 통근의 만남 수에는 세지 않습니다. 맞수 셋은 유리한 눈치 순간으로 엽니다.${job?" · 지금 준비 중: "+MGT_LIST.find(r=>r[0]===job.k)[1]:""}</p>`;
  el.onchange=e=>{if(e.target.dataset.mgtfirst){MGT.first=e.target.checked;tabs.mg(el);}if(e.target.dataset.mgtauto)MGT.auto=e.target.checked;};
  el.onclick=e=>{const l=e.target.closest("button[data-mgtlv]");if(l){MGT.lv=+l.dataset.mgtlv;MGT.lvs={};tabs.mg(el);return;}
    const b=e.target.closest("button[data-mgt]");if(!b||b.disabled)return;close();if(mgtGo(b.dataset.mgt))mgtLock();};};   // 2026-12-28 ⓪-3: 누른 그 순간 마우스를 잡는다 (화면을 한 번 더 누르지 않아도 시선 떼기·노려보기를 바로)
const SP_OPT=[["auto","확률대로"],["force","반드시"],["off","안 나옴"]],SP_DRUNK=[["auto","확률대로 (퇴근길)"],["force","반드시"],["sit","반드시 (앉아서)"],["stand","반드시 (서서)"],["off","안 나옴"]];
tabs.scene=el=>{
  if(!DEV.scene.press){DEV.scene.press=devPressFor(DEV.scene.week);devSave();}   // 압박 칸은 늘 숫자로 보인다. 5주차부터의 무작위 겹은 칸을 채울 때 뽑는다
  const sc=DEV.scene,real=devRealProfile(),cur=CHARS.find(c=>c.k===real.char)||CHARS[0];
  const skMode=typeof sc.skills==="object"?"custom":sc.skills,plMode=Array.isArray(sc.plan)?"custom":sc.plan,custom=sc.items==="custom",e=sc.equip||real.equip;
  const row=(n,h)=>`<div class="dvf"><span>${n}</span><div>${h}</div></div>`,num=(a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push([i,i]);return o;};
  const slotSel=(slot,v)=>sel("eq."+slot,ITEMS.filter(i=>i.slot===slot).map(i=>[i.k,i.n]),v);
  const pres=DEV_PRESETS.map((p,i)=>`<div class="dvpre"><button class="dvpb" data-pre="b${i}">${esc(p.n)}<small>${esc(p.d)}</small></button></div>`).join("")
    +DEV.presets.map((p,i)=>`<div class="dvpre"><button class="dvpb" data-pre="u${i}">${esc(p.n)}<small>내가 저장${p.tune?" · 수치 "+Object.keys(p.tune).length+"개 포함":""}</small></button><button data-del="${i}" title="이 프리셋 지우기">×</button></div>`).join("");
  const top=el.scrollTop;
  el.innerHTML=`<h4>프리셋</h4><p class="dvnote">누르면 아래 칸을 채웁니다. 시작은 [이 상황으로 시작].</p>${pres}
   <div class="dvsv"><input type="text" class="dvpn" placeholder="지금 칸을 저장할 이름" maxlength="24"><label><input type="checkbox" class="dvpt"> 수치도 함께</label><button class="dvps">저장</button></div>
   <h4>상황</h4>
   <div class="dvbtns"><button class="dvgo">이 상황으로 시작</button><button class="dvfrom"${run?"":" disabled"}>지금 상황 가져오기</button></div>
   <p class="dvnote">개발용 슬롯에서 새 런으로 시작합니다. 슬롯 1~3의 기록과 저장은 바뀌지 않습니다${SLOT!==0&&run?". 지금 하던 통근은 마지막 저장 지점(승강장)에서 다시 불러올 수 있습니다":""}.</p>
   <section class="dvg">
   ${row("캐릭터",sel("char",[["","지금 캐릭터 ("+cur.n+")"]].concat(CHARS.map(c=>[c.k,c.n+" · "+c.home+"↔"+c.work])),sc.char||""))}
   ${row("주차·요일",sel("week",num(1,12).map(([v])=>[v,v+"주차"]),sc.week)+sel("day",DAYS.slice(0,5).map((d,i)=>[i,d]),sc.day)+sel("leg",[["am","출근"],["pm","퇴근"]],sc.leg))}
   ${row("그날",sel("mod",Object.entries(DEV_MODS),sc.mod))}
   ${row("외근",(()=>{const ch=CHARS.find(c=>c.k===sc.char)||cur,cl=fieldClients(ch),odd=sc.field&&sc.field!=="auto"&&!cl.includes(sc.field);   // v1.5 04 외근 통근으로 바로 시작
     return sel("field",[["","없음 (평소 통근)"],["auto","거래처 무작위"]].concat(cl.map(st=>[st,st+" · "+fieldLen(ch,st)+"정거장"]),odd?[[sc.field,sc.field+" (이 캐릭터의 거래처 아님)"]]:[]),sc.field)
       +(sc.field?sel("fvisit",[1,2,3,4,5].map(v=>[v,v+"번째 방문"+(v>=(typeof FLD_ON!=="undefined"&&FLD_ON?FLD.knowN:TUNE.fieldKnowN)?" (카드 범위 보임)":"")]),sc.fvisit)+(sc.leg==="pm"?sel("fpm",[["early","오후 4시 (일찍 끝남)"],["late","늦은 열차 (저녁 접대)"]],sc.fpm):""):"")
       +`<small>${sc.field?"그날을 외근 날로 바꿔 시작합니다. 퇴근이면 고른 열차로":"출근은 집 → 거래처, 퇴근은 거래처 → 집"}</small>`;})())}
   ${typeof EVE_ON!=="undefined"&&EVE_ON?row("퇴근 목적지",(()=>{const ch=CHARS.find(c=>c.k===sc.char)||cur,A=eveApptList(ch),D=eveDineList(ch),S=typeof stopList==="function"?stopList(ch):[],cur0=sc.eve||"",ls=[["","없음 (평소 퇴근)"]]   // v1.51 05-7 저녁 약속·회식 장소로 바로 시작
       .concat(A.map(st=>["appt:"+st,"약속 "+st+" ("+eveLen(st,ch)+"정거장)"]),A.map(st=>["ask:"+st,"제안 "+st+" ("+eveLen(st,ch)+"정거장)"]),A.map(st=>["ot:"+st,"야근 겹침 "+st]),D.map(st=>["dine:"+st,"회식 "+st+" ("+eveDineLen(st,ch)+"정거장"+(EVE.dineDrunk.includes(st)?", 취객":"")+")"]),S.map(st=>["stop:"+st,"들르기 "+st+" ("+eveLen(st,ch)+"정거장)"]),S.map(st=>["sask:"+st,"들르기 연락 "+st]));   // v1.51 05-7 들렀다 가기: 미리 / 회사 카드 화면에서 연락   // 칸 폭에 맞게 짧게. 뜻은 아래 작은 글
     if(cur0&&!ls.some(o=>o[0]===cur0))ls.push([cur0,cur0.replace(/^\w+:/,"")+" (이 캐릭터의 장소 아님)"]);
     return sel("eve",ls,cur0)+`<small>${sc.field?"외근 날에는 쓰지 않습니다":/^dine:/.test(cur0)?"회식 카드를 고른 퇴근으로 시작 (회식한 곳 → 집)":/^ask:/.test(cur0)?(sc.leg==="pm"?"회사 카드 화면부터 \u201C오늘 저녁 어때?\u201D. 받으면 회사 → 약속 장소, 거절하면 평소 퇴근":"출근을 마치면 회사 카드에 \u201C오늘 저녁 어때?\u201D"):/^appt:/.test(cur0)?"그날 일정에 미리 잡힌 저녁 약속. 회사 → 약속 장소, 귀가는 건너뜀":/^ot:/.test(cur0)?"미리 잡힌 약속 날에 야근이 정해짐(팀장과 엘리베이터 다음 날). 회사 카드 화면부터: 다시 잡기 / 그냥 취소":/^stop:/.test(cur0)?"그날 일정에 미리 나온 들렀다 가기 (볼일은 무작위). 퇴근길 그 역에서 문 앞에 서 있으면 내림":/^sask:/.test(cur0)?(sc.leg==="pm"?"회사 카드 화면부터 \u201C집에서 온 연락\u201D. 퇴근길 그 역에서 문 앞에 서 있으면 내림":"출근을 마치면 회사 카드 화면에 \u201C집에서 온 연락\u201D"):"약속·제안·들르기: 회사에서 정거장 수. 회식: 집까지"}</small>`;})()):""}
   ${/* v1.51 05-9 나의 오늘의 사정으로 바로 시작 */typeof MY_ON!=="undefined"&&MY_ON?row("오늘의 사정",sel("my",[["","없음"],["pres","발표 날"],["cake","케이크 상자"],["cold","감기"]],sc.my||"")+`<small>${sc.field&&/^(pres|cake)$/.test(sc.my||"")?"외근 날에는 쓰지 않습니다":sc.my==="pres"?(sc.leg==="am"?"그날을 발표 날로: 출근 동안 왼손에 자료 봉투, 충돌 수로 결과":"발표 날은 출근에만 (퇴근으로 시작하면 결과 없이)"):sc.my==="cake"?(sc.leg==="pm"?"회사 카드 화면부터 (거기서 케이크 상자를 안다). 퇴근 동안 두 손이 묶임":"그날 퇴근에 케이크 상자 (출근을 마치면 회사 카드 화면에서 안다)"):sc.my==="cold"?"몸살 날 = 감기 날: 최대 체력 -10, 20초에 한 번쯤 기침 (예고 때 Space로 참기)":"그 주에 무작위로 뽑힌 것은 그대로"}</small>`):""}
   ${row("압박",Object.keys(PRESS).map(k=>`<label>${PRESS[k].n.replace(" 주간","")} ${sel("press."+k,num(0,3),sc.press[k])}</label>`).join("")+`<button class="dvpress" title="이 주차까지의 압박으로 다시 채운다 (5주차부터는 다시 뽑는다)">주차대로</button>`)}
   ${row("체력",`<input type="text" data-f="sta" value="${sc.sta==="full"?"":sc.sta}" placeholder="가득" inputmode="numeric"><small>비우면 가득</small>`)}
   ${row("누적 피로",`<input type="text" data-f="fat" value="${sc.fat}" inputmode="numeric"><small>${FAT_STAGE[fatStage(sc.fat)]}</small>`)}
   ${row("포인트",`<input type="text" data-f="pts" value="${sc.pts}" inputmode="numeric">`)}
   ${row("스킬",sel("skmode",[["none","없음"],["all","전부"],["profile","지금 프로필"],["custom","직접"]],skMode)+(skMode==="custom"?SKILLS.map(s=>`<label>${esc(s.n)} ${sel("sk."+s.k,num(0,s.cost.length),sc.skills[s.k]||0)}</label>`).join(""):""))}
   ${row("아이템",sel("itmode",[["profile","지금 장착"],["custom","직접"]],sc.items)+(custom?slotSel("bag",e.bag)+slotSel("cloth",e.cloth)+slotSel("shoe",e.shoe)
     +`<small>소지품 ${e.kit.length}/${IT(e.bag).cap}칸</small>`+ITEMS.filter(i=>i.slot==="kit").map(i=>`<label><input type="checkbox" data-kit="${i.k}"${e.kit.includes(i.k)?" checked":e.kit.length>=IT(e.bag).cap?" disabled":""}> ${i.n}</label>`).join(""):`<small>${[e.bag,e.cloth,e.shoe].concat(e.kit).map(k=>IT(k)?IT(k).n:k).join(", ")}</small>`))}
   ${row("특수 승객",DEV_SP.map(k=>`<label>${SP_INFO[k].n} ${sel("sp."+k,k==="drunk"?SP_DRUNK:SP_OPT,sc.sp[k])}</label>`).join(""))}
   ${row("계획표",sel("plmode",[["none","비움"],["auto","자동 3개"],["custom","직접 3개"]],plMode)+(plMode==="custom"?[0,1,2].map(i=>sel("pl."+i,[["","(없음)"]].concat(DPLANS.map(d=>[d.k,"★".repeat(d.star)+" "+d.n])),sc.plan[i]||"")).join("")+`<small>그 통근에서 쓸 수 없는 계획은 빠집니다</small>`:""))}
   ${row("탈 문",sel("door",[[-1,"승강장에서 고르기"]].concat([0,1,2,3].map(i=>[i,(i+1)+"번 문 (바로 탑승)"])),sc.door))}
   ${row("배치 고정",sel("fixon",[["0","끔"],["1","켬"]],sc.fix?1:0)+(sc.fix?`시드 <input type="text" data-f="fix" value="${sc.fix}" inputmode="numeric" maxlength="5">`:"")+`<small>${sc.fix?"같은 시드면 승강장 혼잡도, 승객 배치·하차역, 역마다 처음 타는 승객이 같다 (내 움직임에 따른 반응은 다를 수 있다)":"끄면 그때그때 다르게 뽑는다"}</small>`)}
   </section>
   <h4>달력</h4>
   <div class="dvrow"><label>연도 <select class="dvY">${(()=>{const ys=[];for(let y=2025;y<=2030;y++)ys.push(y);if(!ys.includes(CAL_YEAR))ys.push(CAL_YEAR);return ys;})().map(y=>`<option${y===CAL_YEAR?" selected":""}>${y}</option>`).join("")}</select></label>
   <label>1주차 시작 <input class="dvS" value="${CAL_START||""}" placeholder="오늘" maxlength="5" size="6"></label><button class="dvT">오늘로</button></div>
   <p class="dvnote dvN"></p>`;
  el.scrollTop=top;
  const again=()=>{DEV.scene=devSceneFix(DEV.scene);devSave();tabs.scene(el);refresh();};
  el.onchange=ev=>{const t=ev.target,f=t.dataset.f,v=t.value,s=DEV.scene;
    if(t.dataset.kit){const k=t.dataset.kit,kit=s.equip.kit;if(t.checked)kit.push(k);else kit.splice(kit.indexOf(k),1);again();return;}
    if(!f)return;
    if(t.type==="text"&&["sta","fat","pts","fix"].includes(f)){   // 글자 칸은 탭을 다시 그리지 않고 그 자리에서 고친다: 적은 직후 [이 상황으로 시작] 등을 눌러도 그 버튼이 남아 클릭이 들어간다 (3-B에서 미룬 점)
      s[f]=v;DEV.scene=devSceneFix(DEV.scene);devSave();const sc=DEV.scene;
      t.value=f==="sta"?(sc.sta==="full"?"":sc.sta):sc[f];   // 맞춘 값 (범위 밖이면 끝으로, 숫자가 아니면 기본)
      if(f==="fat"){const sm=t.parentNode.querySelector("small");if(sm)sm.textContent=FAT_STAGE[fatStage(sc.fat)];}
      if(f==="fix"&&!sc.fix)again();   // 0을 적으면 끔: 칸 모양이 바뀐다
      else refresh();return;}
    if(f==="char")s.char=v||null;
    else if(f==="week"){s.week=+v;s.press=devPressFor(s.week);}
    else if(f==="day"||f==="door")s[f]=+v;
    else if(f==="leg"){s.leg=v;if(v==="am"&&s.mod==="event")s.mod="normal";}
    else if(f==="mod"||f==="sta"||f==="fat"||f==="pts"||f==="fix")s[f]=v;
    else if(f==="field"||f==="fpm")s[f]=v;else if(f==="fvisit")s.fvisit=+v;   // v1.5 04 외근
    else if(f==="eve")s.eve=v;   // v1.51 05-7 퇴근 목적지
    else if(f==="my")s.my=v;   // v1.51 05-9 오늘의 사정
    else if(f==="fixon")s.fix=v==="1"?(s.fix||1):0;   // 켜면 시드 1부터 (0은 끔)
    else if(f.startsWith("press."))s.press[f.slice(6)]=+v;
    else if(f==="skmode")s.skills=v==="custom"?Object.assign({},real.skills):v;
    else if(f.startsWith("sk."))s.skills[f.slice(3)]=+v;
    else if(f==="itmode"){s.items=v;if(v==="custom")s.equip={bag:real.equip.bag,cloth:real.equip.cloth,shoe:real.equip.shoe,kit:real.equip.kit.slice()};}
    else if(f.startsWith("eq."))s.equip[f.slice(3)]=v;
    else if(f.startsWith("sp."))s.sp[f.slice(3)]=v;
    else if(f==="plmode")s.plan=v==="custom"?[]:v;
    else if(f.startsWith("pl.")){const a=[0,1,2].map(i=>{const q=el.querySelector(`[data-f="pl.${i}"]`);return q?q.value:"";});s.plan=a.filter(Boolean);}
    again();};
  el.onclick=ev=>{const b=ev.target.closest("button");if(!b)return;
    if(b.dataset.pre){const u=b.dataset.pre[0]==="u",p=(u?DEV.presets:DEV_PRESETS)[+b.dataset.pre.slice(1)];if(!p)return;devPresetApply(p);devToast("[개발] 프리셋 ‘"+p.n+"’을 칸에 채웠습니다."+(p.tune?" 수치도 바꿨습니다.":""));again();}
    else if(b.dataset.del!=null){const p=DEV.presets[+b.dataset.del];if(p){devPresetDel(p.n);again();}}
    else if(b.classList.contains("dvps")){const n=el.querySelector(".dvpn").value;if(devPresetSave(n,el.querySelector(".dvpt").checked)){devToast("[개발] 프리셋 ‘"+n.trim()+"’을 저장했습니다.");again();}else devToast("프리셋 이름을 적어 주세요.");}
    else if(b.classList.contains("dvpress")){DEV.scene.press=devPressFor(DEV.scene.week);again();}
    else if(b.classList.contains("dvfrom")){if(devSceneFromRun()){devToast("[개발] 지금 상황을 칸에 채웠습니다.");again();}}
    else if(b.classList.contains("dvgo")){const s=DEV.scene;close();devStartScene(s);badgeDraw();}};
  const note=()=>{el.querySelector(".dvN").textContent=`1주차 ${ymd(calStart()).slice(5)} (월)부터${LUNAR[CAL_YEAR]?"":" · 음력 공휴일 표 없음"} · 새 런부터 적용. 주소에 남아 새로고침해도 유지됩니다`;};
  const sync=()=>{try{const u=new URL(location.href);u.searchParams.set("year",CAL_YEAR);if(CAL_START)u.searchParams.set("start",CAL_START);else u.searchParams.delete("start");history.replaceState(null,"",u);}catch(e){}note();};
  note();
  el.querySelector(".dvY").onchange=e=>{e.stopPropagation();CAL_YEAR=+e.target.value;sync();};
  el.querySelector(".dvS").onchange=e=>{e.stopPropagation();const v=e.target.value.trim();if(!v)CAL_START=null;else if(/^\d{1,2}-\d{1,2}$/.test(v))CAL_START=v;else{e.target.value=CAL_START||"";devToast("시작 날짜는 05-04처럼 월-일로 적습니다.");return;}sync();};
  el.querySelector(".dvT").onclick=e=>{e.stopPropagation();CAL_START=null;el.querySelector(".dvS").value="";sync();};
};

window.devPanel={open,close,toggle,isOpen:()=>isOpen,refresh,render,tick,tabs};
refresh();   // 저장해 둔 바뀐 값이 있으면 처음부터 구석에 보인다
})();
