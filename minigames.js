/* v1.51 10 새 미니게임 첫 묶음 (index.html MP_ON, 기획자 승인 2026-12-28 "새로 만든 게임 모두 OK"): 놀이 그리는 틀과 굴려서 치우기·컵 섞기·종점 방송 흉내.
   규칙·빠르기·그림·글·웃음 포인트는 기획자가 직접 눌러 보고 OK한 시안 plan/v1.51/fun_mock.js의 G.roll·G.cups·G.cast 그대로 옮김 (MG).
   장면의 차례(시작 알림 → 한마디 명령 → 하는 동안 → 결과)·끊김·받는 키·값은 index.html의 09 틀(FC_*)과 mp* 함수가 정한다. 여기는 놀이의 규칙과 화면 전체 2D 그림.
   사람 그림: 시안은 미리 찍은 그림이라 늘 같은 사람이었다. 게임에서는 고른 캐릭터와 그 승객의 실제 차림(game3d.js unitFor와 같은 방법)을
     시안의 자세(노트 newgames-cut.js의 값)로 투명 바탕에 찍어 캔버스에 옮겨 둔다. 그 승객이 칸에 나타날 때 한 프레임에 한 장씩 (놀이가 시작될 때 멈칫하지 않게).
   배경: 시안의 bg_floor·bg_seatp를 찍은 것과 같은 꼴의 카메라로, 장면이 처음 보일 때 지금 칸을 서 있는 사람 없이 한 번 그린다 (game3d.js가 본 장면을 그리기 바로 앞에 mpPre3D).
   소리: 게임의 sfx(tick·good·bad·soGo)를 쓰고, 맞는 것이 없는 셋(발소리·컵 여는 소리·맞았을 때의 세 음)은 시안의 소리를 게임 소리 출력(sfxOut)으로 */
"use strict";
(function(){
if(typeof MP_ON==="undefined"||!MP_ON||!window.THREE||!window.Chars)return;   // 본편·base=1이면 아무것도 하지 않는다
const C=window.Chars,V=C.V,PI=Math.PI,W=1280,H=720;
const I="#1d2320",Y="#F2B705",GR="#7be0a4",RD="#ff8a8d",SK="#ffe9cf";
const FN='"Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=PI*2;
const ez=t=>t<0?0:t>1?1:t*t*(3-2*t),back=t=>{t=cl(t,0,1);const c=2.2;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};
const calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches);

/* ---------- 소리 ---------- */
function beep(f,d,ty,v,f2){try{if(typeof G!=="undefined"&&G&&G.nap)return;if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();   // 시안의 beep을 게임 소리 출력으로
  const o=AC.createOscillator(),gn=AC.createGain(),t=AC.currentTime;o.type=ty||"square";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);gn.gain.setValueAtTime(v||.05,t);gn.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(gn);gn.connect(sfxOut());o.start(t);o.stop(t+d);}catch(e){}}
const SFX={tick:()=>sfx("tick"),step:()=>beep(180,.07,"triangle",.09,120),pop:()=>beep(300,.12,"square",.06,900),ok:()=>sfx("good"),bad:()=>sfx("bad"),go:()=>sfx("soGo"),
  ding:()=>[523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.2,"sine",.09),i*110))};   // ding: 종점 방송의 맞는 말

/* ---------- 그리기 (시안 그대로) ---------- */
let cv=null,x=null,T=0,shake=0;
function canvas(){if(cv)return true;const fr=document.getElementById("frame");if(!fr)return false;cv=document.createElement("canvas");cv.id="mpcv";cv.width=W;cv.height=H;cv.style.zIndex="7";cv.style.pointerEvents="none";cv.style.display="none";fr.appendChild(cv);x=cv.getContext("2d");return true;}   // HUD 위 (소개 장면 #fbcv 8 아래)
const F_=(s,w)=>{x.font=(w||800)+" "+s+"px "+FN;};
const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);};
let CG=null,CF=null;   // 지금 그리는·돌리는 장면 (g, g.fc)
function bg(dim){const B=CF&&CF.bg;if(B&&B.cv)x.drawImage(B.cv,0,0,W,H);else{x.fillStyle="#3a4250";x.fillRect(0,0,W,H);}if(dim){x.fillStyle="rgba(12,16,24,"+dim+")";x.fillRect(0,0,W,H);}}
function spr(n,px,py,m,o){const S=sprOf(n);if(!S)return;o=o||{};const s=S.s,im=S.cv,k=m/s[2];x.save();x.translate(px,py);if(o.rot)x.rotate(o.rot);x.scale((o.flip?-1:1)*(o.sx||1),o.sy||1);if(o.a!=null)x.globalAlpha=o.a;x.drawImage(im,-s[0]*k,-s[1]*k,im.width*k,im.height*k);x.restore();}   // 그림 하나: 발이 닿는 자리 (px,py), m = 1m가 몇 px인지
function t(s,a,b,z,c,o){o=o||{};F_(z,o.w);x.textAlign=o.al||"center";x.lineJoin="round";if(o.st){x.lineWidth=o.st;x.strokeStyle=o.sc||I;x.strokeText(s,a,b);}x.fillStyle=c||"#fff";x.fillText(s,a,b);return x.measureText(s).width;}
function pill(s,a,b,me){F_(18);const w=x.measureText(s).width+26;x.fillStyle=me?"#2e6bd6":Y;rr(a-w/2,b-32,w,32,16);x.fill();x.lineWidth=2.5;x.strokeStyle=I;x.stroke();x.fillStyle=me?"#fff":I;x.textAlign="center";x.fillText(s,a,b-10);}
function bub(s,a,b,o){o=o||{};const z=o.z||24;F_(z);const w=x.measureText(s).width+34,h=z+24;x.save();x.translate(a,b);if(o.rot)x.rotate(o.rot);x.fillStyle="#fff";x.strokeStyle=I;x.lineWidth=4;rr(-w/2,-h,w,h,18);x.fill();x.stroke();if(!o.nt){const d=o.d||0;x.beginPath();x.moveTo(d-12,-2);x.lineTo(d+(o.dx||0),18);x.lineTo(d+12,-2);x.closePath();x.fill();x.beginPath();x.moveTo(d-12,0);x.lineTo(d+(o.dx||0),18);x.lineTo(d+12,0);x.stroke();}x.fillStyle=o.c||I;x.textAlign="center";x.fillText(s,0,-h/2+z*.35);x.restore();}
function key(k,a,b,on,z){z=z||20;F_(z,900);const w=Math.max(z*1.9,x.measureText(k).width+z);if(!on){x.fillStyle="#8b949c";rr(a,b+4,w,z*1.8,8);x.fill();}x.fillStyle=on?Y:"#fff";rr(a,b+(on?4:0),w,z*1.8,8);x.fill();x.fillStyle=I;x.textAlign="center";x.fillText(k,a+w/2,b+(on?4:0)+z*1.25);return w;}
const MK={};const held=c=>c&&[].concat(c).some(q=>MK[q]);   // 놀이의 키를 누르고 있나 (키 그림이 노랗게)
function acts(L,a,b,z){for(const e of L){if(e.k)a+=key(e.k,a,b,held(e.c),z)+8;else{F_(z||20);x.textAlign="left";x.fillStyle="#fff";x.fillText(e.t,a,b+(z||20)*1.25);a+=x.measureText(e.t).width+18;}}return a;}
const actW=(L,z)=>{let w=0;for(const e of L){if(e.k){F_(z,900);w+=Math.max(z*1.9,x.measureText(e.k).width+z)+8;}else{F_(z);w+=x.measureText(e.t).width+18;}}return w-18;};
function bar(a,b,w,h,f,c,b2){x.fillStyle=b2||"#3a4766";rr(a,b,w,h,h/2);x.fill();x.save();rr(a,b,w,h,h/2);x.clip();x.fillStyle=c||"#4fb6ff";x.fillRect(a,b,w*cl(f,0,1),h);x.restore();}
function rays(c1,c2,a){x.save();x.globalAlpha=a==null?1:a;x.translate(W/2,H*.52);x.rotate(calm?0:T*.35);for(let i=0;i<24;i++){x.fillStyle=i%2?c1:c2;x.beginPath();x.moveTo(0,0);x.arc(0,0,900,i/24*TAU,(i+1)/24*TAU);x.fill();}x.restore();}
function cloud(a,b,r,al,c){x.save();x.globalAlpha=al;x.fillStyle=c||"#fff";for(const [dx,dy,k] of[[0,0,1],[-.8,.2,.7],[.8,.15,.75],[.2,-.5,.7]]){x.beginPath();x.arc(a+dx*r,b+dy*r,r*k,0,TAU);x.fill();}x.restore();}
const FX=[];const pop=(s,a,b,c,z)=>FX.push({s,a,b,c:c||"#fff",z:z||44,t:0,r:rnd(-.18,.18)});
function fx(dt){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;if(f.t>.9){FX.splice(i,1);continue;}const k=back(f.t/.18);x.save();x.translate(f.a,f.b-f.t*50);x.rotate(f.r);x.scale(k,k);x.globalAlpha=cl((.9-f.t)/.3,0,1);t(f.s,0,0,f.z,f.c,{st:10,w:900});x.restore();}}
function box(g,f,c,note){x.fillStyle="rgba(20,26,34,.95)";rr(250,600,780,100,14);x.fill();x.lineWidth=3;x.strokeStyle=Y;x.stroke();t(g.name,276,640,26,Y,{al:"left",w:900});const w=actW(g.keys,20);acts(g.keys,1006-w,612);if(note)t(note,276,682,17,"#c9d2da",{al:"left",w:600});if(f!=null)bar(note?560:276,668,note?446:730,16,f,c);}   // 놀이 창: 이름, 키, 막대. 이것 말고는 아무 표시도 없다
function clock(f){x.save();x.translate(1210,70);x.fillStyle="rgba(20,26,34,.95)";x.beginPath();x.arc(0,0,38,0,TAU);x.fill();x.fillStyle=f<.3?"#e5484d":Y;x.beginPath();x.moveTo(0,0);x.arc(0,0,31,-PI/2,-PI/2+TAU*cl(f,0,1));x.closePath();x.fill();x.restore();}
function chips(L,y){F_(26,900);const ws=L.map(q=>x.measureText(q[0]).width+44);let a=640-(ws.reduce((p,q)=>p+q,0)+14*(L.length-1))/2;L.forEach((q,i)=>{x.fillStyle=q[1];rr(a,y,ws[i],48,24);x.fill();x.lineWidth=4;x.strokeStyle=I;x.stroke();t(q[0],a+ws[i]/2,y+34,26,q[1]===Y?I:"#fff",{w:900});a+=ws[i]+14;});}
function card(g,who,k){x.save();x.translate(640,330);x.scale(k,k);x.fillStyle="rgba(20,26,34,.96)";rr(-370,-130,740,250,18);x.fill();x.lineWidth=4;x.strokeStyle=Y;x.stroke();t(who,0,-68,46,Y,{w:900});t(g.say,0,-20,24,"#c9d2da",{w:600});const w=actW(g.keys,24);acts(g.keys,-w/2,34,24);x.restore();}   // 시작 알림 (who: 그 승객의 이름)
/* 소품 */
const pick2=(g,a)=>a[g.n%a.length];
function sock(a,b,k){x.save();x.translate(a,b-8);x.scale(k||1,k||1);x.fillStyle="#fff";x.strokeStyle=I;x.lineWidth=5;x.lineJoin="round";x.beginPath();x.moveTo(-20,-66);x.lineTo(12,-66);x.lineTo(12,-30);x.quadraticCurveTo(14,-20,34,-14);x.quadraticCurveTo(48,-6,38,6);x.lineTo(-6,6);x.quadraticCurveTo(-20,4,-20,-14);x.closePath();x.fill();x.stroke();x.fillStyle="#e5484d";x.fillRect(-18,-58,28,7);x.fillRect(-18,-46,28,7);x.restore();}
function cup(a,b,up){x.save();x.translate(a,b-up);if(up)x.rotate(up/130*-.18);x.fillStyle="#e5484d";x.strokeStyle=I;x.lineWidth=6;x.lineJoin="round";x.beginPath();x.moveTo(-46,-112);x.lineTo(46,-112);x.lineTo(66,0);x.lineTo(-66,0);x.closePath();x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.moveTo(-53,-74);x.lineTo(53,-74);x.lineTo(59,-40);x.lineTo(-59,-40);x.closePath();x.fill();x.stroke();x.restore();}
function arm(a,b,c,d,col,z){x.lineCap="round";for(const [w,q] of[[z||46,I],[(z||46)-12,col||"#4a4f57"]]){x.lineWidth=w;x.strokeStyle=q;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+c)/2,Math.min(b,d)-30,c,d-6);x.stroke();}}
function mitt(a,b,k,col){k=k||1;x.fillStyle=col||SK;x.strokeStyle=I;x.lineWidth=6;x.beginPath();x.ellipse(a,b,34*k,26*k,0,0,TAU);x.fill();x.stroke();}

/* ---------- 놀이: MG에 놀이마다 하나씩 (start·key·tick·draw·res, 시안 fun_mock.js의 G와 같은 꼴). end()로 결과 ---------- */
function end(ok,msg,sub,why){if(!CF||CF.ph!=="play")return;FX.length=0;mpOut(CG,CF,ok,msg,sub,why||(ok?"ok":"bad"));(ok?SFX.ok:SFX.bad)();}   // 결과: 값은 그 승객의 지금 값 (index.html)
const who=()=>CF&&typeof fbNm==="function"?fbNm(CF.t0)||"":"";
const MG={};
const mgOf=k=>MG[k==="castL"?"cast":k];

/* ---------- 놀이의 차례 (index.html fcTick·mpKey가 부름) ---------- */
window.mpInit=function(g,F){const d=F.d={t:0,seat:F.k==="castL"};CG=g;CF=F;FX.length=0;shake=0;mgOf(F.k).start(d);SFX.go();};   // 장면을 열 때 (시안 begin)
window.mpTick=function(g,F,rdt){const d=F.d;if(!d)return;CG=g;CF=F;d.t+=rdt;mgOf(F.k).tick(d,rdt);};   // 하는 동안 (끊긴 동안·시작 알림·한마디 명령·결과 동안은 부르지 않음)
window.mpKeyDown=function(g,F,code){MK[code]=true;const d=F.d;if(!d)return;CG=g;CF=F;mgOf(F.k).key(d,code);};
addEventListener("keyup",e=>{MK[e.code]=false;});addEventListener("blur",()=>{for(const k in MK)MK[k]=false;});
window.MPG={};   // 그릴 수 있는 새 놀이 (index.html mpHas). 놀이를 MG에 더하면 여기에도

/* ---------- 한 프레임 (game3d.js draw3D 끝) ---------- */
window.mpDraw=function(g,dt){const F=g&&g.fc,on=!!F&&!!FC_G[F.k]&&!!FC_G[F.k].two&&mode==="play"&&(!paused||typeof SHOT!=="undefined"&&SHOT.busy)&&fcVis(g);   // F2 스크린샷을 찍는 동안(잠깐 멈춤)에도 그림
  sprWork(g,on?F:null);if(!canvas())return;
  if(!on){if(cv.style.display!=="none")cv.style.display="none";return;}
  if(cv.style.display==="none")cv.style.display="block";
  T+=dt;CG=g;CF=F;const M=mgOf(F.k),d=F.d||{t:0};
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.save();if(shake>0){shake-=dt;if(!calm)x.translate(rnd(-12,12)*shake*2,rnd(-12,12)*shake*2);}
  if(F.ph==="start"){M.draw(d);x.fillStyle="rgba(12,16,24,.55)";x.fillRect(0,0,W,H);card(M,who(),back(F.t/.25));}   // 시작 알림 1.2초 (FC.startT)
  else if(F.ph==="cmd"){M.draw(d);const k=F.t;rays("#ffd43b","#ffec99",.5*cl(1-k/.7,0,1)+.2);x.save();x.translate(640,340);x.rotate(-.06);const q=1+3*Math.pow(1-cl(k/.16,0,1),2);x.scale(q,q);t(M.cmd,0,30,120,"#fff",{st:26,w:900});x.restore();}   // 한마디 명령 0.7초 (MP.cmdT)
  else if(F.ph==="play")M.draw(d);
  else if(F.ph==="res"&&F.res){const R0=F.res,ok=R0.ok,c=ok?["#ffd43b","#ffec99"]:["#5b6b8c","#46546f"];x.fillStyle=c[0];x.fillRect(0,0,W,H);rays(c[0],c[1]);M.res(ok,d,R0.why);   // 빛살 결과 1.5초 (FC.resT): 성공 노랑, 실패 남색
    const k=back(F.t/.25);x.save();x.translate(640,520);x.scale(k,k);x.rotate(-.03);t(R0.txt,0,0,70,ok?GR:RD,{st:18,w:900});x.restore();
    const L=(R0.c||[]).map(q=>[q.t,q.c==="pt"?Y:q.c==="bad"?"#e5484d":"#18b25a"]);if(L.length)chips(L,552);if(R0.sub)t(R0.sub,640,642,24,"#fff",{st:7});}   // 값은 실제로 적용된 것 (fcResult)
  fx(dt);x.restore();};

/* ---------- 사람 그림 (게임의 렌더러로 작은 그림을 찍어 캔버스에 둔다) ---------- */
const TYPE={};for(const q of C.TYPES)TYPE[q.key]=q;
const R=C.R,G3=()=>new THREE.Group();
const legs=(p,a,b)=>{p.legs[0].th.rotation.x=a[0];p.legs[0].shn.rotation.x=a[1];p.legs[1].th.rotation.x=b[0];p.legs[1].shn.rotation.x=b[1];};
const st=(p,yaw)=>{const g=G3();p.root.position.y=.86*(p.o.h||1);p.root.rotation.y=yaw||0;g.add(p.root);return g;};
function lookOf(p){const A=!TYPE[p.arch]&&typeof ARCH!=="undefined"&&ARCH[p.arch]||null,T0=TYPE[p.arch]||A&&TYPE[A.look]||TYPE.plain,v=p.id%3;return {T0,o:Object.assign({},T0.o,v?T0.vars[v-1]:{},A&&A.o||{},p.showO||{})};}   // game3d.js unitFor와 같은 차림
function pas(p,o){const L=lookOf(p),q=C.person(Object.assign({},L.o,o||{}));L.T0.build(q);for(const k in q.prop)q.prop[k].visible=false;if(!q.o)q.o={};return q;}   // 그 승객 (든 물건은 숨김, 시안과 같게)
function meLook(){return (typeof CH==="function"&&CH()&&CH().look)||{shirt:"#a9c8e8",hair:"#1d1b1a",hairStyle:"side",h:1};}
function me(){const lk=meLook(),q=typeof makeMeLook==="function"?makeMeLook(lk):C.person(lk);if(!q.o)q.o={};return q;}   // 고른 캐릭터의 차림 (game3d.js makeMeLook)
const meKey=()=>"me:"+(typeof CH==="function"&&CH()?CH().k:"x");
let RN=null;
function shot(grp,cam,w,h){   // 투명 바탕에 한 장 (newgames-cut.js shot과 같은 빛·카메라 [거리, 높이, 보는 높이, 시야])
  if(!RN){const c=document.createElement("canvas");RN=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});RN.setClearColor(0,0);RN.setPixelRatio(1);}
  RN.setSize(w,h,false);const sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xffffff,.7));const dl=new THREE.DirectionalLight(0xffffff,.45);dl.position.set(1.2,3,2.5);sc.add(dl);sc.add(grp);
  const c=new THREE.PerspectiveCamera(cam[3]||26,w/h,.1,40);c.position.set(cam[4]||0,cam[1],cam[0]);c.lookAt(cam[5]||0,cam[2],0);RN.render(sc,c);
  c.updateMatrixWorld(true);const pj=v=>{const q=v.clone().project(c);return [(q.x*.5+.5)*w,(-q.y*.5+.5)*h];},O=pj(V(0,0,0)),L=pj(V(-.5,0,0)),K=pj(V(.5,0,0));
  const out=document.createElement("canvas");out.width=w;out.height=h;out.getContext("2d").drawImage(RN.domElement,0,0);
  grp.traverse(m=>{if(!m.isMesh)return;if(m.geometry)m.geometry.dispose();const mt=m.material;if(mt&&mt!==C.OM&&mt!==C.OM2){if(mt.map)mt.map.dispose();mt.dispose();}});   // 찍은 뒤 모델은 버림 (함께 쓰는 외곽선 재질은 그대로)
  return {cv:out,s:[O[0],O[1],K[0]-L[0]]};}
const ME_POSE={},P_POSE={},ME_OF={};   // 놀이마다 찍을 그림: 내 자세(이름 → 찍는 함수), 그 승객의 자세(놀이 → {이름 → 함수}), 놀이에 쓰는 내 그림 이름
const SPR={},Q=[];let SG=null;
function sprOf(n){if(!CF)return null;return SPR[(ME_POSE[n]?meKey():"p"+(CF.p&&CF.p.id))+":"+n]||null;}
function want(k,f,arg){if(SPR[k]||Q.some(j=>j.k===k))return;Q.push({k,f,arg});}
window.mpPrep=function(g,p,kind){if(!p)return;const mk=meKey();   // 그 승객이 칸에 나타날 때(놀이가 정해질 때): 찍을 그림을 줄 세움
  for(const n of ME_OF[kind]||[])want(mk+":"+n,ME_POSE[n]);const P0=P_POSE[kind]||{};for(const n in P0)want("p"+p.id+":"+n,P0[n],p);
  if(kind==="cups"){const L=lookOf(p).o;VCOL[p.id]={arm:L.sleeve||L.shirt||"#4a4f57",hand:L.skin||SK};}};
const VCOL={};const vendC=()=>VCOL[CF&&CF.p&&CF.p.id]||{arm:"#4a4f57",hand:SK};   // 판매원의 팔(소매)·손 색
function run1(j){try{SPR[j.k]=j.f(j.arg);}catch(e){SPR[j.k]=null;if(DEBUG)console.warn("[mp] 그림을 못 찍음",j.k,e);}}
function sprWork(g,F){if(g!==SG){SG=g;for(const k in SPR)if(k[0]==="p")delete SPR[k];for(let i=Q.length-1;i>=0;i--)if(Q[i].k[0]==="p")Q.splice(i,1);}   // 새 통근: 승객 그림은 버림 (내 그림은 캐릭터마다 남김)
  if(F){const need=Q.filter(j=>F.p&&(j.k.startsWith("p"+F.p.id+":")||j.k.startsWith(meKey()+":")));for(const j of need){Q.splice(Q.indexOf(j),1);run1(j);}}   // 장면이 보이는데 아직 없는 그림은 바로
  if(Q.length)run1(Q.shift());}   // 평소에는 한 프레임에 한 장씩 (한 장에 15~30ms쯤이라 두 장이면 끊김이 보였다)

/* ---------- 배경 (지금 칸, 서 있는 사람 없이) ---------- */
const S3=1/58,X3=v=>(v-640)*S3,Z3=v=>(v-370)*S3;
const BGC={floor:{cy:2.0,cz:2.95,ty:.55,tz:.9,fov:72},seat:{cy:1.2,cz:2.9,ty:.85,tz:.3,fov:60}};   // 시안 bg_floor(통로에서 내려다본 좌석 줄과 바닥)·bg_seatp(좌석 높이에서 본 좌석 줄)에 겹쳐 맞춘 값. 높이 cy·보는 높이 ty(m), cz: 좌석 줄에서 카메라까지(통로 쪽), tz: 좌석 줄에서 보는 곳까지, 시야 fov(도)
function bench(x0){let b=null,bd=1e9;for(const s of SEAT_SECS){if(s.elder)continue;const d=Math.abs(s.x+s.w/2-x0);if(d<bd){bd=d;b=s;}}return b;}
function bgShot(g,F,R3){const P=g.pl,r=R3.renderer,k=F.k==="cups"?"seat":"floor",c0=BGC[k];
  let bx,top,lie=null;
  if(F.k==="castL"){const L=g.lie,s=L&&L.s;if(!s)return {cv:null};lie=s;top=s.side==="top";bx=s.x;}   // 그 승객이 누운 좌석 줄
  else{const ex=F.k==="cups"?P.x:(g.flr?g.flr.x:P.x),b=bench(ex);bx=b.x+b.w/2;top=F.k==="cups"?Math.sin(P.gaze)<0:P.y>=MID_Y;}   // 가까운 7인석 (판매원은 내가 보는 쪽 줄, 바닥은 내 쪽에서 건너편 줄)
  const sz=Z3(top?TOP_Y:BOT_Y),sg=top?1:-1,cz=sz+sg*c0.cz,tz=sz+sg*c0.tz;   // sg: 좌석 줄에서 통로 쪽
  const cam=new THREE.PerspectiveCamera(c0.fov,W/H,.05,60);let cx=X3(bx);
  if(lie){const ht=Math.tan(c0.fov/2*PI/180)*W/H;cx-=sg*(1000-640)/640*ht*Math.abs(cz-sz);}   // 누운 좌석이 오른쪽(시안의 누운 승객 자리)에 오게
  cam.position.set(cx,c0.cy,cz);cam.lookAt(cx,c0.ty,tz);cam.updateMatrixWorld(true);
  const hid=[],on=[];for(const [id,u] of R3.units){const p=g.ps.find(q=>q.id===id);if(!u.hold.visible)continue;if(!(p&&p.state==="seated"&&p!==F.p&&!p.lie)){u.hold.visible=false;hid.push(u.hold);continue;}
    for(const L of[u.d1,u.d2,u.outl])if(L)for(const o of L)if(!o.visible){o.visible=true;on.push(o);}}   // 앉은 승객만 (가까운 모습으로). 누운 승객은 숨김
  if(R3.me&&R3.me.hold&&R3.me.hold.visible){R3.me.hold.visible=false;hid.push(R3.me.hold);}
  for(const q of R3.poles||[]){const dx=q.position.x-cam.position.x,dz=q.position.z-cam.position.z;if(q.visible&&dx*dx+dz*dz<.5){q.visible=false;hid.push(q);}}   // 카메라 바로 앞의 봉
  r.render(R3.scene,cam);const out=document.createElement("canvas");out.width=W;out.height=H;out.getContext("2d").drawImage(r.domElement,0,0,W,H);
  for(const h of hid)h.visible=true;for(const o of on)o.visible=false;
  let bgL=null;if(lie){const pj=v=>{const q=v.clone().project(cam);return [(q.x*.5+.5)*W,(-q.y*.5+.5)*H];},cy=.36,a=pj(V(X3(lie.x),cy,Z3(lie.y))),l=pj(V(X3(lie.x)-.5,cy,Z3(lie.y))),rr2=pj(V(X3(lie.x)+.5,cy,Z3(lie.y)));bgL={x:a[0],y:a[1],m:Math.abs(rr2[0]-l[0])};}   // 누운 승객을 그릴 자리 (좌석 방석 높이)
  return {cv:out,bgL};}
window.mpPre3D=function(g,R3){const F=g&&g.fc;if(!F||!FC_G[F.k]||!FC_G[F.k].two||F.bg||mode!=="play"||!fcVis(g))return;try{const B=bgShot(g,F,R3);F.bg=B;F.bgL=B.bgL||null;}catch(e){F.bg={cv:null};if(DEBUG)console.warn("[mp] 배경",e);}};   // 장면이 처음 보이는 프레임에 한 번
window.__mp={MG,SPR,Q,BGC,bgShot,get T(){return T;}};   // 확인용 (개발용 주소에서만 쓰는 이 파일 안)
})();
