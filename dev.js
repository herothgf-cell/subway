// 개발용 설정 툴 (추가 기획서 19, 1단계): ?debug=1로 열었을 때 ` 키로 여는 게임 안 패널.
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
#devpanel .dvft{display:flex;justify-content:flex-end;margin-top:4px}
#devpanel .dvck{display:block;margin:6px 0;font-weight:800;cursor:pointer}
#devpanel .dvck small{display:block;margin-left:22px;font-weight:600;font-size:11px;color:#7b8187}
#devpanel .dvbtns{display:flex;flex-wrap:wrap;gap:6px}
#devpanel .dvrow{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-weight:700}
#devpanel select,#devpanel .dvrow input{font:700 12.5px var(--font);border:2px solid #14181c;border-radius:6px;padding:1px 4px;background:#fff;user-select:text}
#devchip{position:absolute;right:6px;top:2px;z-index:41;font:800 11px var(--font);color:#fff;background:rgba(20,24,28,.82);border:0;border-radius:999px;padding:2px 9px;cursor:pointer}   /* 2026-12-01: 패널을 여는 버튼을 늘 보이게 (백틱 키를 몰라도) */
#devbadge{position:absolute;left:112px;bottom:64px;z-index:40;display:none;pointer-events:none;background:rgba(229,72,77,.92);color:#fff;font:800 12px var(--font);padding:3px 10px;border-radius:999px}
`;
document.head.appendChild(st);
const panel=document.createElement("div");panel.id="devpanel";
const badge=document.createElement("div");badge.id="devbadge";
const chip=document.createElement("button");chip.id="devchip";chip.textContent="개발용 설정 `";chip.title="개발용 패널 열기·닫기 (` 키)";
frame.appendChild(panel);frame.appendChild(badge);frame.appendChild(chip);
for(const ev of ["mousedown","mouseup","contextmenu"])chip.addEventListener(ev,e=>e.stopPropagation());   // 누른 것이 게임(마우스 잠금)으로 가지 않게
chip.addEventListener("click",e=>{e.stopPropagation();toggle();});

const TABS=[["scene","상황"],["tune","수치"],["show","표시"]];
const tabs={};   // 탭 내용: tabs.scene / tabs.tune / tabs.show = el => void (Task 4에서 등록)
let isOpen=false,pausedByPanel=false;

function headHtml(){const c=devChanged();
  return TABS.map(([k,n])=>{const cnt=k==="tune"?c.tune:k==="show"?c.show:0;return `<button class="dvtab${DEV.ui.tab===k?" on":""}" data-tab="${k}">${n}${cnt?`<i>${cnt}</i>`:""}</button>`;}).join("");}
function render(){
  panel.innerHTML=`<div class="dvhd"><b>개발용</b><span class="dvtabs">${headHtml()}</span><button class="dvx" title="닫기 (\` 또는 Esc)">×</button></div><div class="dvbody"></div>`;
  const body=panel.querySelector(".dvbody"),f=tabs[DEV.ui.tab];
  if(f)f(body);else body.innerHTML=`<p class="dvnote">준비 중</p>`;
}
function refresh(){   // 탭 머리의 개수와 구석 표시를 다시 그린다 (값이 바뀔 때마다)
  const t=panel.querySelector(".dvtabs");if(t)t.innerHTML=headHtml();
  const n=devChanged().total;badge.textContent=n?`개발용 값 ${n}개`:"";badge.style.display=n?"block":"none";
}
function open(){
  if(isOpen)return;isOpen=true;
  if(mode==="play"&&!paused){paused=true;annPause(true);pausedByPanel=true;}   // 잠금 해제보다 먼저 멈춰야 일시정지 화면이 뜨지 않는다
  for(const k in keys)keys[k]=false;   // 누르고 있던 이동·손잡이 키가 닫은 뒤에 남지 않게
  if(document.pointerLockElement)document.exitPointerLock();
  wasPlay=mode==="play"&&!!G;render();panel.classList.add("on");refresh();
}
function close(){
  if(!isOpen)return;isOpen=false;
  if(document.activeElement&&panel.contains(document.activeElement))document.activeElement.blur();
  panel.classList.remove("on");panel.innerHTML="";
  if(pausedByPanel){pausedByPanel=false;if(mode==="play"&&paused){paused=false;annPause(false);}}   // 열기 전부터 떠 있던 일시정지 화면은 그대로 둔다
}
const toggle=()=>isOpen?close():open();
let wasPlay=false;
function tick(){   // 매 프레임: 패널이 열린 채 통근이 시작되거나 이어지면(문 고르기, 계속하기 등) 바로 멈춘다. 패널이 열린 동안 게임은 진행되지 않는다
  if(!isOpen)return;
  if(mode==="play"&&!paused){paused=true;annPause(true);pausedByPanel=true;for(const k in keys)keys[k]=false;if(document.pointerLockElement)document.exitPointerLock();}
  const play=mode==="play"&&!!G;if(play!==wasPlay&&DEV.ui.tab==="show")render();   // 시험 버튼을 켜고 끈다
  wasPlay=play;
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
  if(e.code==="Escape"){e.preventDefault();e.stopImmediatePropagation();close();return;}
  e.stopImmediatePropagation();   // 패널이 열려 있는 동안 키는 게임으로 보내지 않는다 (입력 칸의 글자는 그대로 들어간다)
},true);

/* ---------- 수치 탭: 조정값(TUNE_DEF)을 묶음별로. 바꾸면 바로 TUNE에 들어가고 브라우저에 저장된다 ---------- */
function tuneRow(d){const ch=TUNE[d.k]!==d.v;
  return `<div class="dvr${ch?" ch":""}" data-k="${d.k}"><div class="dvn">${ch?"<i>●</i> ":""}${d.n}<small>${TUNE_WHEN[d.when]}${d.doc!=="-"?" · 문서 "+d.doc:""}${ch?` · 기본 ${d.v}`:""}</small></div>
   <div class="dvv"><button class="dvm" title="${d.step}만큼 내리기">−</button><input class="dvi" value="${TUNE[d.k]}" inputmode="decimal"><button class="dvp" title="${d.step}만큼 올리기">+</button>${ch?`<button class="dvre" title="기본값 ${d.v}으로">↺</button>`:""}</div></div>`;}
tabs.tune=el=>{
  const groups=[...new Set(TUNE_DEF.map(d=>d.g))];
  el.innerHTML=groups.map(g=>{const ds=TUNE_DEF.filter(d=>d.g===g),ch=ds.filter(d=>TUNE[d.k]!==d.v).length,fold=!!DEV.ui.fold[g];
    return `<section class="dvg" data-g="${g}"><div class="dvgh"><button class="dvfold">${fold?"▸":"▾"} ${g}${ch?` <i>${ch}</i>`:""}</button><button class="dvgr"${ch?"":" disabled"}>기본값</button></div>${fold?"":ds.map(tuneRow).join("")}</section>`;}).join("")
   +`<div class="dvft"><button class="dvall"${devChanged().tune?"":" disabled"}>전체 기본값</button></div>`;
  const again=()=>{tabs.tune(el);refresh();};
  el.onclick=e=>{const b=e.target.closest("button");if(!b)return;
    const sec=b.closest(".dvg"),g=sec&&sec.dataset.g,r=b.closest(".dvr"),k=r&&r.dataset.k,d=k&&TUNE_DEF.find(x=>x.k===k);
    if(b.classList.contains("dvfold")){DEV.ui.fold[g]=!DEV.ui.fold[g];devSave();again();}
    else if(b.classList.contains("dvgr"))tuneResetGroup(g),again();
    else if(b.classList.contains("dvall"))tuneResetAll(),again();
    else if(d&&b.classList.contains("dvm"))tuneSet(k,TUNE[k]-d.step),again();
    else if(d&&b.classList.contains("dvp"))tuneSet(k,TUNE[k]+d.step),again();
    else if(d&&b.classList.contains("dvre"))tuneReset(k),again();};
  el.onchange=e=>{const i=e.target.closest(".dvi");if(!i)return;tuneSet(i.closest(".dvr").dataset.k,i.value);again();};   // 잘못된 값이면 지금 값으로 돌아간다
};

/* ---------- 표시 탭: 화면 표시와 시험 버튼 ---------- */
tabs.show=el=>{const on=mode==="play"&&!!G,mk=k=>DEV.show[k]!==DEV_SHOW_DEF[k]?"<i>●</i> ":"";
  el.innerHTML=`<h4>화면 표시</h4>
   <label class="dvck"><input type="checkbox" data-s="zones"${DEV.show.zones?" checked":""}> ${mk("zones")}손잡이 영역<small>바닥의 초록 영역과 왼쪽 아래 "영역 안/밖". 튜토리얼 손잡이 단계와 손잡이 키를 누르는 동안에는 늘 보인다</small></label>
   <label class="dvck"><input type="checkbox" data-s="skills"${DEV.show.skills?" checked":""}> ${mk("skills")}스킬 전부 켜기<small>모든 스킬을 최대 단계로 찍은 것으로 시험한다(Q 잠시만요 등). 저장 데이터의 스킬과 포인트는 그대로</small></label>
   <label class="dvck"><input type="checkbox" data-s="ghost"${DEV.show.ghost?" checked":""}> ${mk("ghost")}가까운 캐릭터 투명 처리<small>카메라와 나 사이를 가리는 승객을 선만 남기고, 좌석 쪽을 볼 때 내 몸을 반투명하게</small></label>
   <h4>시험 버튼</h4><p class="dvnote">${on?"패널을 닫으면 바뀐 상태로 이어집니다. 키 1·2·3과 같습니다.":"통근 중에만 쓸 수 있습니다."}</p>
   <div class="dvbtns">${[["collapse","붕괴 스택 +1"],["sta","체력 -20"],["nuis","민폐 +20"],["full","체력 가득"]].map(([a,n])=>`<button data-a="${a}"${on?"":" disabled"}>${n}</button>`).join("")}</div>`;
  el.onchange=e=>{const s=e.target.dataset.s;if(!s)return;devShowSet(s,e.target.checked);tabs.show(el);refresh();};
  el.onclick=e=>{const b=e.target.closest("button[data-a]");if(b)devAct(b.dataset.a);};
};

/* ---------- 상황 탭: 1단계는 달력만 (지금까지 타이틀 화면에 있던 개발용 달력) ---------- */
tabs.scene=el=>{
  const ys=[];for(let y=2025;y<=2030;y++)ys.push(y);if(!ys.includes(CAL_YEAR))ys.push(CAL_YEAR);
  el.innerHTML=`<h4>달력</h4>
   <div class="dvrow"><label>연도 <select class="dvY">${ys.map(y=>`<option${y===CAL_YEAR?" selected":""}>${y}</option>`).join("")}</select></label>
   <label>1주차 시작 <input class="dvS" value="${CAL_START||""}" placeholder="오늘" maxlength="5" size="6"></label><button class="dvT">오늘로</button></div>
   <p class="dvnote dvN"></p>
   <p class="dvnote">나머지 상황 칸(캐릭터, 주차, 출퇴근, 특수 승객, 스킬, 아이템)과 프리셋은 2단계에서 넣습니다.</p>`;
  const note=()=>{el.querySelector(".dvN").textContent=`1주차 ${ymd(calStart()).slice(5)} (월)부터${LUNAR[CAL_YEAR]?"":" · 음력 공휴일 표 없음"} · 새 런부터 적용. 주소에 남아 새로고침해도 유지됩니다`;};
  const sync=()=>{try{const u=new URL(location.href);u.searchParams.set("year",CAL_YEAR);if(CAL_START)u.searchParams.set("start",CAL_START);else u.searchParams.delete("start");history.replaceState(null,"",u);}catch(e){}note();};
  note();
  el.querySelector(".dvY").onchange=e=>{CAL_YEAR=+e.target.value;sync();};
  el.querySelector(".dvS").onchange=e=>{const v=e.target.value.trim();if(!v)CAL_START=null;else if(/^\d{1,2}-\d{1,2}$/.test(v))CAL_START=v;else{e.target.value=CAL_START||"";toast("시작 날짜는 05-04처럼 월-일로 적습니다.");return;}sync();};
  el.querySelector(".dvT").onclick=()=>{CAL_START=null;el.querySelector(".dvS").value="";sync();};
};

window.devPanel={open,close,toggle,isOpen:()=>isOpen,refresh,render,tick,tabs};
refresh();   // 저장해 둔 바뀐 값이 있으면 처음부터 구석에 보인다
})();
