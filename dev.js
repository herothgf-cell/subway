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
#devbadge{position:absolute;left:24px;bottom:46px;z-index:40;display:none;pointer-events:none;background:rgba(229,72,77,.92);color:#fff;font:800 12px var(--font);padding:3px 10px;border-radius:999px}
`;
document.head.appendChild(st);
const panel=document.createElement("div");panel.id="devpanel";
const badge=document.createElement("div");badge.id="devbadge";
frame.appendChild(panel);frame.appendChild(badge);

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
  render();panel.classList.add("on");refresh();
}
function close(){
  if(!isOpen)return;isOpen=false;
  if(document.activeElement&&panel.contains(document.activeElement))document.activeElement.blur();
  panel.classList.remove("on");panel.innerHTML="";
  if(pausedByPanel){pausedByPanel=false;if(mode==="play"&&paused){paused=false;annPause(false);}}   // 열기 전부터 떠 있던 일시정지 화면은 그대로 둔다
}
const toggle=()=>isOpen?close():open();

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

window.devPanel={open,close,toggle,isOpen:()=>isOpen,refresh,render,tabs};
refresh();   // 저장해 둔 바뀐 값이 있으면 처음부터 구석에 보인다
})();
