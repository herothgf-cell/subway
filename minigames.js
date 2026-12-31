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
  ding:()=>[523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.2,"sine",.09),i*110)),   // ding: 종점 방송의 맞는 말
  bang:()=>beep(240,.35,"sawtooth",.08,40),yum:()=>beep(420,.09,"triangle",.1,700)};   // v1.51 10 둘째 묶음: 콧방울이 터짐·틈에 걸림·샘(bang), 한 입(yum). 시안 소리 그대로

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
const pickN=(a,n)=>a[((n%a.length)+a.length)%a.length];
function sock(a,b,k){x.save();x.translate(a,b-8);x.scale(k||1,k||1);x.fillStyle="#fff";x.strokeStyle=I;x.lineWidth=5;x.lineJoin="round";x.beginPath();x.moveTo(-20,-66);x.lineTo(12,-66);x.lineTo(12,-30);x.quadraticCurveTo(14,-20,34,-14);x.quadraticCurveTo(48,-6,38,6);x.lineTo(-6,6);x.quadraticCurveTo(-20,4,-20,-14);x.closePath();x.fill();x.stroke();x.fillStyle="#e5484d";x.fillRect(-18,-58,28,7);x.fillRect(-18,-46,28,7);x.restore();}
function cup(a,b,up){x.save();x.translate(a,b-up);if(up)x.rotate(up/130*-.18);x.fillStyle="#e5484d";x.strokeStyle=I;x.lineWidth=6;x.lineJoin="round";x.beginPath();x.moveTo(-46,-112);x.lineTo(46,-112);x.lineTo(66,0);x.lineTo(-66,0);x.closePath();x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.moveTo(-53,-74);x.lineTo(53,-74);x.lineTo(59,-40);x.lineTo(-59,-40);x.closePath();x.fill();x.stroke();x.restore();}
function arm(a,b,c,d,col,z){x.lineCap="round";for(const [w,q] of[[z||46,I],[(z||46)-12,col||"#4a4f57"]]){x.lineWidth=w;x.strokeStyle=q;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+c)/2,Math.min(b,d)-30,c,d-6);x.stroke();}}
function mitt(a,b,k,col){k=k||1;x.fillStyle=col||SK;x.strokeStyle=I;x.lineWidth=6;x.beginPath();x.ellipse(a,b,34*k,26*k,0,0,TAU);x.fill();x.stroke();}
function piece(a,b,r){x.fillStyle="#22332a";x.strokeStyle=I;x.lineWidth=4;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.arc(a,b,r*.74,0,TAU);x.fill();x.fillStyle="#f2b705";x.fillRect(a-r*.4,b-r*.25,r*.36,r*.36);x.fillStyle="#e8622c";x.fillRect(a+r*.05,b-r*.3,r*.34,r*.34);x.fillStyle="#2fb36a";x.fillRect(a-r*.2,b+r*.12,r*.4,r*.24);}   // 김밥 한 알 (몰래 한 입)
function kimbap(a,b,n){x.fillStyle="#d9d2c0";x.strokeStyle=I;x.lineWidth=5;rr(a-20,b-14,220,44,10);x.fill();x.stroke();for(let i=0;i<n;i++)piece(a+200-18-i*26,b-8,17);}
function rainbow(P,w,sp){if(P.length<2)return;const C0=["#ff6b6b","#ffa94d","#ffe066","#69db7c","#4dabf7","#b197fc"];x.save();x.lineCap="round";x.lineJoin="round";x.lineWidth=w*6+8;x.strokeStyle=I;x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();C0.forEach((c,j)=>{x.strokeStyle=c;x.lineWidth=w+1.5;x.beginPath();P.forEach((p,i)=>{const a=p[0]+(j-2.5)*w*(sp?.9:0),b=p[1]+(j-2.5)*w*(sp?.45:.95);i?x.lineTo(a,b):x.moveTo(a,b);});x.stroke();});const q=P[P.length-1];for(let i=0;i<3;i++){const s=8+6*Math.sin(T*9+i*2);star(q[0]+Math.cos(i*2.1+T*2)*w*5,q[1]+Math.sin(i*2.1+T*2)*w*4,Math.max(3,s));}x.restore();}   // 새는 것은 무지개 (볼 눌러 넣기)
function star(a,b,r){x.fillStyle="#fff";x.beginPath();for(let i=0;i<8;i++){const q=i/8*TAU,k=i%2?r*.35:r;x.lineTo(a+Math.cos(q)*k,b+Math.sin(q)*k);}x.fill();}
/* 승객 벽 (틈새 자세): 내 자세 모양으로 구멍을 뚫는다 (시안 wall 그대로. 벽 그림은 그 칸의 실제 승객들, mpPrep의 crowd) */
const WL=document.createElement("canvas");WL.width=1160;WL.height=900;let WLk="";
function wall(p){const S=sprOf("crowd"),Q0=sprOf("p"+p),key=(CF&&CF.id)+":"+p+":"+!!S+":"+!!Q0;if(key===WLk)return;WLk=key;   // 한 번만 (그림이 아직 없으면 그림이 생긴 뒤 다시)
 const w=WL.getContext("2d"),m=300,ox=580,oy=840;w.setTransform(1,0,0,1,0,0);w.globalCompositeOperation="source-over";w.clearRect(0,0,1160,900);if(!S)return;const cr=S.cv,s=S.s,k=m/s[2];
 w.save();w.translate(ox,oy);w.scale(1.12,1.12);w.drawImage(cr,-s[0]*k,-s[1]*k,cr.width*k,cr.height*k);w.restore();if(!Q0)return;
 const q=Q0.s,im=Q0.cv,e=m/q[2],put=(c,r)=>{for(let i=0;i<20;i++)c.drawImage(im,ox-q[0]*e+Math.cos(i/20*TAU)*r,oy-q[1]*e+Math.sin(i/20*TAU)*r,im.width*e,im.height*e);};
 const o=document.createElement("canvas");o.width=1160;o.height=900;const c=o.getContext("2d");put(c,27);c.globalCompositeOperation="source-in";c.fillStyle=Y;c.fillRect(0,0,1160,900);w.drawImage(o,0,0);w.globalCompositeOperation="destination-out";put(w,16);w.globalCompositeOperation="source-over";}

/* ---------- 박자 놀이의 틀 (시안 fun_mock5.js 그대로. 더한 것: 소리 시계, 끊김) ----------
   한 시계: 놀이 시각 d.t는 소리 시계(AudioContext)가 흐른 만큼 간다(mpTick·mpKeyDown의 beatDt). 소리는 그 시각에 90ms 앞서 예약하고, 그림과 판정도 같은 d.t를 본다. 소리 시계를 못 쓰면(막힘·멈춤) 화면 시계로.
   끊김: 이어질 때 그 마디(d.bars [때, 한 박])의 처음부터, 앞에 예비 박 "하나, 둘"(beatBack). 그 마디에서 친 것과 틀린 수는 되돌린다.
   note: {t 때, d 길게 누르는 시간, st 0 아직 · 1 딱 · 2 좋아 · 3 누르는 중 · 9 놓침} */
let BO=null,NB=null;
function beatOut(){if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();if(!BO){BO=AC.createGain();BO.connect(sfxOut());}return BO;}
function noiBuf(){if(!NB){NB=AC.createBuffer(1,AC.sampleRate*.3,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}return NB;}
function tone(f,d,ty,v,w,f2){try{const O=beatOut(),o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+Math.max(0,w||0);o.type=ty;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0004,s+d);o.connect(g);g.connect(O);o.start(s);o.stop(s+d);}catch(e){}}
function noi(d,v,hp,w){try{const O=beatOut(),b=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain(),s=AC.currentTime+Math.max(0,w||0);b.buffer=noiBuf();q.type="highpass";q.frequency.value=hp;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0004,s+d);b.connect(q);q.connect(g);g.connect(O);b.start(s);b.stop(s+d);}catch(e){}}
const kick=w=>tone(140,.16,"sine",.26,w,45),hat=w=>noi(.04,.05,7000,w),clapS=w=>{noi(.1,.2,1400,w);noi(.05,.12,2400,(w||0)+.012);},bass=(f,w)=>tone(f,.2,"triangle",.13,w),mel=(f,w,d)=>tone(f,d||.14,"square",.035,w);
function hushAt(v,w){if(!BO||!AC)return;try{const t0=AC.currentTime+(w||0);BO.gain.cancelScheduledValues(0);BO.gain.setValueAtTime(v,t0);}catch(e){}}   // 이미 예약한 소리를 끊거나(0) 다시 냄(1)
let DK=null;function duck(v){const a=typeof annAudio!=="undefined"?annAudio:null;if(DK&&(!v||DK.a!==a)){try{DK.a.volume=DK.v;}catch(e){}DK=null;}if(v&&a&&!DK){DK={a,v:a.volume};a.volume=a.volume*.25;}}   // 놀이 동안 안내방송·도착 음악을 작게, 끝나거나 끊기면 되돌림
const PF=.06,OK=.14;   // 딱, 좋아 (초)
const beatInit=(g,mx)=>{g.nt=[];g.ev=[];g.ei=0;g.miss=0;g.mx=mx;g.pf=0;g.h=0;g.lr=null;g.lt=9;g.cb=0;g.bars=[];g.ml=[];g.cin=-9;g.ci=0;hushAt(1);};
const beatReady=g=>{g.nt.sort((a,b)=>a.t-b.t);g.ev.sort((a,b)=>a[0]-b[0]);};
function beatDt(d,rdt){const a=AC&&AC.state==="running"&&!window.__mp.frame?AC.currentTime:null,l=d.ca;d.ca=a;if(a==null||l==null)return rdt;   // 지난번부터 흐른 소리 시계
 const q=Math.max(0,a-l);if(q>0){d.cz=0;if(q>1){d.pz=1;return 0;}return q;}d.cz=(d.cz||0)+rdt;return d.cz>.3?rdt:0;}   // 1초 넘게 벌어졌으면(창을 내려 둠) 끊긴 것으로. 소리 시계가 멈춰 있으면 화면 시계로
function beatBack(d){d.pz=0;d.ca=null;if(!d.bars||!d.bars.length)return;const at=Math.max(d.t,d.cin);let i=0;d.bars.forEach((q,j)=>{if(q[0]<=at+.001)i=j;});const [b,B]=d.bars[i];   // 그 마디의 처음부터, 두 박 앞에서
 for(const n of d.nt){if(n.t>=b-.001){n.st=0;n.q=0;}else if(n.st===3)n.st=n.q;}d.ml=d.ml.filter(q=>q<b-.001);d.miss=d.ml.length;d.cb=0;d.lt=9;d.h=0;d.ei=d.ev.findIndex(e=>e[0]>=b-.001);if(d.ei<0)d.ei=d.ev.length;
 d.cin=b;d.ci=i;d.cB=B;d.t=b-2*B-.15;hushAt(1,.1);for(const j of[0,1])tone(j?1175:880,.12,"square",.07,.15+j*B);}
function countIn(d){if(!(d.t<d.cin)||d.t<d.cin-2*d.cB)return;const n=d.t<d.cin-d.cB?0:1,u=(d.t-(d.cin-(2-n)*d.cB))/.14,k=1+.8*Math.pow(1-cl(u,0,1),2);x.save();x.translate(640,360);x.scale(k,k);t(n?"둘":"하나",0,0,120,Y,{st:24,w:900});x.restore();}   // 예비 박
function hit(g,X,Q){g.h=.14;if(g.t<g.cin-OK)return null;const n=g.nt.find(q=>!q.st&&Math.abs(g.t-q.t)<=OK);if(n){const d=Math.abs(g.t-n.t),p=d<=PF;if(p)g.pf++;g.cb++;n.st=n.d?3:p?1:2;n.q=p?1:2;g.lr=p?1:2;g.lt=0;g.ls=p?"딱!":"좋아";return n;}   // 예비 박 동안 누른 것은 안 셈
 const e=g.nt.find(q=>!q.st&&q.t>g.t&&q.t-g.t<.32);if(e)e.st=9;miss(g,e?"빨라":"헛손질",g.t);return null;}
function miss(g,s,at){if(g.t<(g.tp||0)){g.lr=9;g.lt=0;g.ls=s;return;}   // g.tp까지는 연습: 틀려도 안 셈
 g.miss++;g.ml.push(at);g.cb=0;g.lr=9;g.lt=0;g.ls=s;tone(120,.18,"sawtooth",.07,0,70);}
function run(g,dt){g.h-=dt;g.lt+=dt;while(g.ei<g.ev.length&&g.ev[g.ei][0]<g.t+.09){const e=g.ev[g.ei++];e[1](e[0]-g.t);}
 for(const n of g.nt){if(!n.st&&g.t>n.t+OK){n.st=9;miss(g,"늦어",n.t);}else if(n.st===3){if(g.t>=n.t+n.d-.02){n.st=n.q;g.lr=2;g.lt=0;g.ls="버텼다!";}else if(!MK.Space){if(g.t>n.t+n.d-.2)n.st=n.q;else{n.st=9;miss(g,"일찍 놓음",n.t);}}}}
 return g.miss>g.mx;}
function judge(g,X,Q){if(g.lt>.5||!g.ls)return;const k=1+.5*Math.pow(1-cl(g.lt/.12,0,1),2);x.save();x.translate(X,Q-g.lt*40);x.scale(k,k);x.globalAlpha=cl((.5-g.lt)/.2,0,1);t(g.ls,0,0,g.lr===1?54:42,g.lr===1?Y:g.lr===2?GR:RD,{st:12,w:900});x.restore();}   // 판정 글자: 마지막 하나만
const rank=g=>{const N=g.nt.filter(n=>n.t>=(g.tp||0)),n=N.length;return "딱 맞은 것 "+N.filter(q=>q.q===1).length+" / "+n+(g.miss?", 놓친 것 "+g.miss:". 하나도 안 놓쳤다!");};
const dotC=n=>n.st===1?Y:n.st===2?GR:n.st===9?RR:"#fff";
function groove(g,t0,b,n,o){o=o||{};for(let i=0;i<n;i++){const s=t0+i*b;g.ev.push([s,w=>{kick(w);if(o.bs)bass(o.bs[i%o.bs.length],w);}]);g.ev.push([s+b/2,hat]);if(i%2&&o.sn)g.ev.push([s,w=>noi(.09,.08,1800,w)]);}}   // 북과 하이햇
/* ---------- 단계·패턴·퇴치의 그림 (시안 fun_mock3.js·fun_mock6.js. 규칙은 index.html lvOf·lvPat·lvOut·mpDefeat) ---------- */
const RR="#e5484d",lv=(g,a)=>a[(g.lv||1)-1];   // 단계마다 다른 값
function pat(g,k,L){const r=lvPat(k,L,!!(CF&&CF.p&&CF.p.mpDev));g.pn=r[0];return r[1];}   // 패턴 [이름, 값] 가운데 하나
const starS=n=>"★".repeat(n)+"☆".repeat(3-n);
function stars(d,k){if(!d.lv)return;const s=starS(d.lv),p=d.pn||"";x.save();x.translate(640,330);x.scale(k,k);F_(28,900);const a=x.measureText(s).width,b=p?x.measureText(p).width+22:0,w=a+b+48;x.fillStyle=I;x.strokeStyle=Y;x.lineWidth=4;rr(-w/2,-200,w,54,27);x.fill();x.stroke();t(s,-w/2+24,-163,28,Y,{al:"left",w:900});if(p)t(p,-w/2+24+a+22,-163,28,"#fff",{al:"left",w:900});x.restore();}   // 시작 알림 위: 별과 패턴 이름
function stamp(at,f){const u=cl((f-.45)/.16,0,1);if(u<=0)return;x.save();x.translate(at[0],at[1]);x.rotate(-.2);const q=1+2.2*(1-u)*(1-u);x.scale(q,q);x.globalAlpha=.25+.75*u;x.lineWidth=11;x.strokeStyle="#fff";rr(-122,-62,244,124,18);x.stroke();x.fillStyle="rgba(255,255,255,.9)";x.fill();x.lineWidth=9;x.strokeStyle=RR;rr(-114,-54,228,108,14);x.stroke();t("퇴치!",0,25,74,RR,{w:900});x.restore();}
function nextLv(F){if(!F.nl||F.nl===F.lv||F.t<.9)return;x.fillStyle="rgba(20,26,34,.92)";rr(24,24,256,50,25);x.fill();t("다음에는 "+starS(F.nl),152,58,24,F.nl>F.lv?Y:"#c9d2da",{w:900});}
const joy=(a,s)=>spr("cheer",a,650,s||300,{sy:1+Math.sin(T*14)*.03}),tag=(s,a,b,c,z)=>t(s,a,b,z||30,c||"#fff",{st:9,w:900});
function heart(a,b,s,c){x.save();x.translate(a,b);x.scale(s,s);x.beginPath();x.moveTo(0,9);x.bezierCurveTo(-22,-6,-12,-22,0,-11);x.bezierCurveTo(12,-22,22,-6,0,9);x.closePath();x.lineWidth=5;x.strokeStyle=I;x.stroke();x.fillStyle=c;x.fill();x.restore();}
function lives(n,N,a,b){a=a==null?640:a;b=b==null?44:b;x.fillStyle="rgba(20,26,34,.82)";rr(a-N*21-14,b-30,N*42+28,54,27);x.fill();for(let i=0;i<N;i++)heart(a+(i-(N-1)/2)*42,b,1.25,i<n?"#ff5a6e":"#4a5264");}   // 남은 기회
function feather(a,b,c){x.save();x.translate(a,b);x.fillStyle=c;x.strokeStyle=I;x.lineWidth=5;x.beginPath();x.arc(0,0,28,0,TAU);x.fill();x.stroke();x.rotate(.7);x.fillStyle="#fff";x.lineWidth=3;x.beginPath();x.ellipse(0,-4,8,17,0,0,TAU);x.fill();x.stroke();x.beginPath();x.moveTo(0,-14);x.lineTo(0,21);x.stroke();x.restore();}
const tall=()=>CF&&CF.p&&lookOf(CF.p).o.h||1;   // 그 승객의 키 (매달린 손이 봉에 닿게)

/* ---------- 놀이 (시안 fun_mock.js 그대로. 바꾼 곳: end()의 값 칸은 실제로 적용된 값(index.html mpOut), 승객 이름표는 그 승객의 이름, 판매원의 팔 색은 그 승객의 소매 색, 좌석에 누운 승객은 좌석 위에) ---------- */
const kA={k:"A",c:"KeyA"},kD={k:"D",c:"KeyD"},kS={k:"S",c:"KeyS"},kSp={k:"Space",c:"Space"},kW={k:"W",c:"KeyW"},kE={k:"E",c:"KeyE"};
function end(ok,msg,sub,why){if(!CF||CF.ph!=="play")return;FX.length=0;mpOut(CG,CF,ok,msg,sub,why||(ok?"ok":"bad"));(ok?SFX.ok:SFX.bad)();}   // 결과: 값은 그 승객의 지금 값 (index.html)
const who=()=>CF&&typeof fbNm==="function"?fbNm(CF.t0)||"":"";
const MG={
/* 10-1 굴려서 치우기 (통로 바닥에 누운 승객) */
roll:{name:"굴려서 치우기",say:"코를 골며 통로를 막고 있다",cmd:"굴려라!",keys:[kA,kD,{t:"번갈아 빨리"}],lim:7,
 start(g){g.x=430;g.v=0;g.last=null;g.idle=0;g.f=0;g.mum=null;g.mt=0;g.turn=0;},
 key(g,c){if(c!=="KeyA"&&c!=="KeyD")return;if(c===g.last)return;g.last=c;g.v=Math.min(g.v+42,240);g.idle=0;g.f^=1;SFX.step();},
 tick(g,dt){g.idle+=dt;g.v*=Math.pow(g.idle>.3?.02:.12,dt);g.x+=g.v*dt-(g.idle>.45?26*dt:0);g.x=Math.max(430,g.x);const n=Math.floor((g.x-430)/105);if(n>g.turn){g.turn=n;pop(pick(["데굴","데구르르","데굴!"]),g.x+rnd(40,130),590-(g.x-430)*.12,"#fff",38);if(n%2===1){g.mum=pick(["음냐…","5분만…","엄마…","여기 우리 집인데…"]);g.mt=1.1;}}g.mt-=dt;
  if(g.x>=1010){g.x=1010;return end(1,"구석으로 치웠다!","길이 뚫렸다");}if(g.t>this.lim)return end(0,"굴리다 깨웠다!","일어나 취객으로 붙는다");},
 draw(g){bg(0);x.save();x.setLineDash([14,10]);x.lineWidth=6;x.strokeStyle=Y;x.fillStyle="rgba(242,183,5,.25)";x.beginPath();x.moveTo(870,372);x.lineTo(1090,372);x.lineTo(1165,520);x.lineTo(920,520);x.closePath();x.fill();x.stroke();x.restore();t("구석",985,362,28,"#fff",{st:8});
  const a=(g.x-430)/26,i=((Math.floor(a)%8)+8)%8,hop=Math.abs(Math.sin(a*PI))*8,f=(g.x-430)/580,px=410+f*580,py=530-f*96,m=262-f*34;
  x.fillStyle="rgba(20,40,34,.22)";x.beginPath();x.ellipse(px-10,py+12,m*.62,m*.3,.5,0,TAU);x.fill();cloud(px-150,py+34,15,g.v>40?.75:0);spr("roll"+i,px,py-hop,m);spr("push"+(g.f||0),px-m*.86,py+m*.38,m);
  pill("나",px-m*.66,py-m*1.16,1);if(g.mt>0)bub(g.mum,px+90,py-m*.62,{d:-70});else if(g.v<30)t("드르렁~",px+40,py-m*.62+Math.sin(T*4)*8,36,"#fff",{st:9});box(this,(g.x-430)/580,"#4fb6ff");clock(1-g.t/this.lim);},
 res(ok){if(ok){spr("cheer",470,640,300,{sy:1+Math.sin(T*14)*.03});spr("roll0",900,420,300);bub("음냐… 편하다…",900,200,{d:-30});}else{spr("floorup",820,650,300,{rot:Math.sin(T*30)*.03});spr("oops",430,650,300);bub("누구야!!",830,120,{z:34});}}},
/* 10-2 컵 섞기 (통로 판매) */
cups:{name:"컵 섞기",say:"양말을 컵에 넣고 섞는다",cmd:"어디 있게?",keys:[kA,kS,kD,{t:"왼쪽 · 가운데 · 오른쪽"}],lim:99,
 start(g){g.pos=[0,1,2];g.at=pick([0,1,2]);g.st="show";g.s=0;g.n=0;g.sw=null;g.pickd=-1;},
 key(g,c){const i={KeyA:0,KeyS:1,KeyD:2}[c];if(i==null||g.st!=="ask")return;g.pickd=i;g.st="open";g.s=0;SFX.pop();},
 tick(g,dt){g.s+=dt;if(g.st==="show"&&g.s>1.5){g.st="mix";g.s=0;}
  if(g.st==="mix"){if(!g.sw){if(g.n>=7){g.st="ask";g.s=0;SFX.go();return;}const a=pick([[0,1],[1,2],[0,2]]);g.sw={a,d:cl(.46-g.n*.045,.2,.5)};g.s=0;SFX.tick();}else if(g.s>=g.sw.d){const [a,b]=g.sw.a,q=g.pos[a];g.pos[a]=g.pos[b];g.pos[b]=q;g.sw=null;g.n++;}}
  if(g.st==="ask"&&g.s>5){g.pickd=pick([0,1,2].filter(i=>g.pos[i]!==g.at));g.st="open";g.s=0;}
  if(g.st==="open"&&g.s>1.1){const ok=g.pos[g.pickd]===g.at;return ok?end(1,"찾았다!","양말은 덤으로 받았다"):end(0,"꽝! 휴지였다","밀치고 지나갔다");}},
 cx(g,i){let a=420+i*220,b=0,z=0;if(g.st==="mix"&&g.sw){const [p,q]=g.sw.a,k=ez(g.s/g.sw.d),h=Math.sin(k*PI);if(i===p){a=420+(p+(q-p)*k)*220;b=h*44;z=1;}else if(i===q){a=420+(q+(p-q)*k)*220;b=-h*34;z=-1;}}return [a,b,z];},
 draw(g){bg(.28);spr(g.st==="open"&&g.s>.35?(g.pos[g.pickd]===g.at?"vend2":"vend1"):"vend0",640,745,330,{rot:Math.sin(T*3)*.03,sy:1+Math.sin(T*6)*.012});
  x.fillStyle="#a8743f";x.strokeStyle=I;x.lineWidth=6;rr(250,470,780,300,14);x.fill();x.stroke();x.fillStyle="#c9945a";rr(250,452,780,46,14);x.fill();x.stroke();
  const L=[0,1,2].map(i=>[i,...this.cx(g,i)]).sort((a,b)=>a[3]-b[3]),VC=vendC();
  for(const [i,a,b,z] of L){let up=0;const has=g.pos[i]===g.at;if(g.st==="show")up=has?Math.sin(cl(g.s/1.3,0,1)*PI)*120:0;if(g.st==="open"){up=i===g.pickd?ez(g.s/.3)*130:(g.s>.6&&has?ez((g.s-.6)/.25)*130:0);}
   if(up>4){if(has)sock(a,478);else{t("꽝",a,476,40,"#e5484d",{st:8,sc:"#fff",w:900});}}
   if(g.st==="mix"&&g.sw&&z){arm(z>0?560:720,410,a,400+b,VC.arm);}
   cup(a,484+b,up);if(g.st==="mix"&&g.sw&&z)mitt(a,384+b,1,VC.hand);
   if(g.st==="ask"){const by=Math.sin(T*8+i)*5;key(["A","S","D"][i],a-26,320+by,0,28);}}
  pill(who()||"통로 판매",640,58);bub(g.st==="show"?"여기 양말 들어갑니다~":g.st==="mix"?pick2(g,["자, 돌아갑니다~","눈 크게 뜨시고~","빙글빙글~"]):g.st==="ask"?"자, 어디 있게요?":(g.pos[g.pickd]===g.at?"어, 어떻게 아셨지?!":"아이고~ 아쉽네~"),930,190,{d:-110,dx:-30});
  box(this,g.st==="ask"?1-g.s/5:1,Y,g.st==="ask"?"고르기까지":"잘 보기");},
 res(ok){if(ok){spr("cheer",460,650,300,{sy:1+Math.sin(T*14)*.03});spr("vend2",860,650,300);sock(640,330,1.5);}else{spr("sad",440,650,300);spr("vend1",840,650,310,{rot:Math.sin(T*8)*.05});bub("하하하! 다음 분~",860,120,{z:28});}}},
/* 10-7 종점 방송 흉내 (누운 승객: 통로 바닥·좌석). 말이 적힌 판이 돌고, 맞는 말에서 멈춘다 */
cast:{name:"종점 방송 흉내",say:"종점인 줄 알면 벌떡 일어난다",cmd:"방송을 흉내 내라!",keys:[kSp,{t:"맞는 말에서 멈추기"}],lim:16,
 Q:[["종점",["냉장고","김치찌개","월요일","우리 집","엄마"],w=>["이번 역은",w+",",w+"역입니다"]],["내려",["누워","춤춰","업어","안아","뛰어"],w=>["모두",w,"주시기 바랍니다"]],["가십시오",["주무십시오","구르십시오","드십시오","씻으십시오","참으십시오"],w=>["안녕히",w,""]]],
 V:[.4,.56,.72],C:["#fff","#ffe066","#bfe3ff","#fff","#ffd0d6","#c9f2d6"],
 start(g){g.i=0;g.bad=0;g.left=this.lim;this.deal(g);},
 deal(g){const [a,b]=this.Q[g.i],o=b.slice().sort(()=>Math.random()-.5);o.splice(Math.random()*6|0,0,a);g.o=o;g.a=Math.random();if(o[this.at(g)]===a)g.a+=.5;g.st="spin";g.s=0;},
 at(g){return ((Math.round(-g.a*6)%6)+6)%6;},
 key(g,c){if(c!=="Space"||g.st!=="spin"||g.s<.25)return;g.w=g.o[this.at(g)];g.ok=g.w===this.Q[g.i][0];g.st="stop";g.s=0;if(g.ok)SFX.ding();else{g.bad++;shake=.2;SFX.bad();}},
 tick(g,dt){g.s+=dt;if(g.st==="spin"){const o=this.at(g);g.a+=this.V[g.i]*dt;if(this.at(g)!==o)SFX.tick();g.left-=dt;if(g.left<=0)return end(0,"방송이 끊겼다!","승객은 그대로 잔다","time");}
  else if(g.s>1.35){if(g.ok){g.i++;if(g.i>=3)return end(1,"벌떡 일어나 내렸다!","2호선은 빙빙 도는데도 믿었다");this.deal(g);}else if(g.bad>=2)return end(0,"가짜인 걸 들켰다!",g.seat?"\"뭐예요!\" 그대로 누워 있다":"일어나 취객으로 붙는다");else{g.st="spin";g.s=0;}}},
 draw(g){bg(.12);const st=g.st==="stop",L=g.seat&&CF&&CF.bgL,nm=who()||"누운 승객";spr("mic",190,560,265,{rot:st?Math.sin(T*22)*.02:0});pill("나",190,84,1);
  const r0=g.i+(st&&g.ok?1:0)>1?7:0,rot=st&&!g.ok?Math.sin(T*40)*.05:0,zz=st?(g.ok?["음…? 종점…?","내려야 되나…","종점?!"][g.i]:"음냐… 뭐라고…?"):["드르렁~","음냐…","으응…?"][g.i];
  if(L){spr("lieS"+r0,L.x,L.y,L.m,{rot});pill(nm,L.x,Math.max(70,L.y-L.m*1.31));t(zz,L.x,Math.max(150,L.y-L.m*.85)+Math.sin(T*5)*6,32,"#fff",{st:9});}   // 좌석에 누운 승객: 그 자리 좌석 위에
  else{spr("roll"+r0,1060,452,215,{rot});pill(nm,1070,170);t(zz,1070,270+Math.sin(T*5)*6,32,"#fff",{st:9});}
  const cx=620,cy=282,r=206;x.save();x.translate(cx,cy);x.fillStyle=I;x.beginPath();x.arc(0,0,r+14,0,TAU);x.fill();const n=this.at(g);
  for(let i=0;i<6;i++){x.save();x.rotate((i/6+g.a)*TAU);x.fillStyle=st&&i===n?(g.ok?"#7be0a4":"#ff8a8d"):this.C[i];x.beginPath();x.moveTo(0,0);x.arc(0,0,r,-PI/2-TAU/12,-PI/2+TAU/12);x.closePath();x.fill();x.lineWidth=4;x.strokeStyle=I;x.stroke();const w=g.o[i];t(w,0,-r*.66,w.length>4?25:w.length>3?29:36,I,{w:900});x.restore();}
  x.fillStyle=I;x.beginPath();x.arc(0,0,34,0,TAU);x.fill();x.fillStyle=Y;x.beginPath();x.arc(0,0,22,0,TAU);x.fill();x.fillStyle="#e5484d";x.strokeStyle="#fff";x.lineWidth=5;x.lineJoin="round";x.beginPath();x.moveTo(-24,-r-34);x.lineTo(24,-r-34);x.lineTo(0,-r+20);x.closePath();x.stroke();x.fill();x.restore();
  const P=this.Q[g.i][2](st?g.w:g.o[n]).filter(Boolean);x.fillStyle="#1d2320";rr(130,514,1020,68,10);x.fill();x.strokeStyle="#fff";x.lineWidth=3;x.stroke();F_(34);const ws=P.map(p=>x.measureText(p).width),tot=ws.reduce((a,b)=>a+b,0)+12*(P.length-1);let a=640-tot/2;P.forEach((p,i)=>{t(p,a,560,34,i===0||i===2&&g.i===1?"#ffb35c":st?(g.ok?GR:RD):"#fff",{al:"left"});a+=ws[i]+12;});
  x.save();for(let i=0;i<3;i++){x.fillStyle=i<g.i||(i===g.i&&st&&g.ok)?"#2fb36a":"rgba(20,26,34,.85)";x.beginPath();x.arc(900+i*42,40,15,0,TAU);x.fill();x.lineWidth=3;x.strokeStyle="#fff";x.stroke();}x.restore();
  box(this,g.left/this.lim,g.left<4?"#e5484d":Y,g.bad?"한 번 더 틀리면 들킴":"한 번은 틀려도 됨");},
 res(ok,g,why){const S0=g&&g.seat?"lieS0":"roll0";if(ok){spr("cheer",440,650,300,{sy:1+Math.sin(T*14)*.03});spr("floorup",860,650,300,{sy:1+Math.abs(Math.sin(T*9))*.05});bub("종점?! 내려야 해!!",860,110,{z:32});}else if(why==="time"){spr("sad",440,650,300);spr(S0,890,430,300);t("드르렁~",990,200,40,"#fff",{st:10});}else{spr("floorup",840,650,300,{rot:Math.sin(T*30)*.03});spr("sad",430,650,300);bub("너 기관사 아니지!!",850,110,{z:32});}}},
/* ----- v1.51 10 둘째 묶음 (기획자 승인 2026-12-28 "새로 만든 게임 모두 OK"): 시안 fun_mock.js의 G.snot·G.bite·G.gap·G.puff 그대로.
   빠르기·횟수·버티는 수는 놀이마다 V 한곳에 모음(나중에 난이도 단계를 붙이기 쉽게. 값은 시안 그대로). 바꾼 곳: 값 칸은 실제로 적용된 값, 이름표는 그 승객의 이름, 2D 팔·손은 내 차림의 색 ----- */
/* 10-3 콧방울 불기 (호통치는 어르신, 내 자리 앞) */
snot:{name:"콧방울 불기",say:"자는지 얼굴을 들이민다",cmd:"자는 척!",keys:[kSp,{t:"누르면 커지고 떼면 작아짐"}],lim:11,
 V:{r0:26,up:92,dn:74,min:12,w:22,mid:70,amp:24,hz:1.15,grace:.6,okIn:.35,susOut:.42,pop:62,popMax:150,need:4},   // 처음 크기, 커지고·작아지는 빠르기(px/초), 가장 작게, 초록 폭, 초록 가운데·흔들림·빠르기, 처음 쉬는 초, 의심 줄고·차는 빠르기, 펑 (초록+62 또는 150), 모을 초
 start(g){g.r=this.V.r0;g.ok=0;g.sus=0;g.z=0;},key(){},
 tick(g,dt){const v=this.V;g.r+=(MK.Space?v.up:-v.dn)*dt;g.r=Math.max(v.min,g.r);const c=this.mid(g);g.inn=Math.abs(g.r-c)<v.w;if(g.t>v.grace){if(g.inn){g.ok+=dt;g.sus=Math.max(0,g.sus-dt*v.okIn);}else g.sus+=dt*v.susOut;}
  if(g.r>c+v.pop||g.r>v.popMax){SFX.bang();return end(0,"펑! 콧방울이 터졌다","눈이 마주쳤다");}
  if(g.sus>=1)return end(0,"자는 척이 들켰다!","콧방울이 안 자랐다");
  if(g.ok>=v.need)return end(1,"코까지 골며 속였다!","어르신이 혀를 차며 갔다");},
 mid(g){const v=this.V;return v.mid+Math.sin(g.t*v.hz)*v.amp;},
 draw(g){bg(.1);const by=655,m=330,v=this.V;spr("eld"+(g.sus>.45?1:0),900-g.sus*70,by+20,350);const n=Math.sin(T*2.4)*.02;spr("nap",500,by-28,m,{rot:n});
  const S=sprOf("nap"),s=S&&S.s,k=s?m/s[2]:1,nx=s?500+(s[3]-s[0])*k:520,ny=s?by-28+(s[4]-s[1])*k:by-300,c=this.mid(g);const bx=nx+g.r*.75,byy=ny+g.r*.62;   // 콧방울은 내 코끝에서 (그림의 코끝 자리)
  x.save();x.lineWidth=16;x.strokeStyle="rgba(123,224,164,.55)";x.beginPath();x.arc(bx,byy,c,0,TAU);x.stroke();x.lineWidth=3;x.strokeStyle="#2fb36a";for(const q of[c-v.w+2,c+v.w-2]){x.beginPath();x.arc(bx,byy,Math.max(4,q),0,TAU);x.stroke();}
  x.fillStyle="rgba(190,232,255,.72)";x.strokeStyle=g.r>c+34?"#e5484d":I;x.lineWidth=5;const wb=1+Math.sin(T*18)*(g.r>c+30?.05:.012);x.beginPath();x.ellipse(bx,byy,g.r*wb,g.r/wb,0,0,TAU);x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.ellipse(bx-g.r*.35,byy-g.r*.4,g.r*.2,g.r*.12,-.6,0,TAU);x.fill();x.restore();
  t(MK.Space?"쿠우우…":"드르렁…",330,250+Math.sin(T*5)*8,36,"#fff",{st:9});pill("나",470,130,1);pill(who()||"호통치는 어르신",930,150);bub(g.sus>.6?"수상한데…?":g.inn?"정말 자는 건가…":"흐음…?",930,110,{nt:1});
  box(this,g.ok/v.need,"#7be0a4","초록 크기로 "+v.need+"초");if(g.sus>.05){t("의심",1040,560,20,"#fff",{st:6,al:"right"});bar(1050,546,170,16,g.sus,"#e5484d");}},
 res(ok){if(ok){spr("nap",460,640,320);spr("eld3",880,650,330,{rot:Math.sin(T*6)*.02});bub("젊은 사람이 피곤했구먼… 쯧쯧",850,150,{z:26});t("(찡긋)",500,150,34,"#fff",{st:9});}else{spr("wake",440,640,320,{rot:Math.sin(T*34)*.02});spr("eld2",860,660,360);bub("안 자는구먼!!!",860,120,{z:34});}}},
/* 10-4 몰래 한 입 (음식 먹는 승객, 덜컹할 때 두 칸 안) */
bite:{name:"몰래 한 입",say:"옆자리에서 김밥을 먹는다",cmd:"몰래 먹어라!",keys:[kE,{t:"안 볼 때 한 입"}],lim:12,
 V:{N:5,eat0:[1.1,1.7],warn:.42,fake:.22,fakeEat:[.5,1],look:[.7,1.25],eat:[.8,1.9],bite:.34},   // 먹을 개수, 처음 먹는 동안, 멈칫("음…"), 멈칫하고 안 돌아볼 몫·그 뒤 먹는 동안, 돌아보는 동안, 다시 먹는 동안, 한 입에 걸리는 초 (절반에 먹음)
 start(g){const v=this.V;g.n=0;g.st="eat";g.s=0;g.d=rnd(v.eat0[0],v.eat0[1]);g.b=0;},
 key(g,c){if(c!=="KeyE"||g.b>0)return;g.b=this.V.bite;},
 tick(g,dt){const v=this.V;g.s+=dt;if(g.s>g.d){g.s=0;if(g.st==="eat"){g.st="warn";g.d=v.warn;}else if(g.st==="warn"){if(Math.random()<v.fake){g.st="eat";g.d=rnd(v.fakeEat[0],v.fakeEat[1]);}else{g.st="look";g.d=rnd(v.look[0],v.look[1]);SFX.tick();}}else{g.st="eat";g.d=rnd(v.eat[0],v.eat[1]);}}
  if(g.b>0){if(g.st==="look")return end(0,"눈이 딱 마주쳤다!","국물이 날아왔다");const o=g.b;g.b-=dt;if(o>v.bite/2&&g.b<=v.bite/2){g.n++;pop(pick(["냠!","쏙!","옴뇸!"]),rnd(560,640),330,Y,50);SFX.yum();if(g.n>=v.N)return end(1,"다섯 개를 몰래 먹었다!","아무도 못 봤다");}}
  if(g.t>this.lim)return end(0,"다 못 먹었다!","도시락 뚜껑이 닫혔다","time");},
 draw(g){bg(.08);const by=628,m=330,lk=g.st==="look",v=this.V;spr(g.b>0?"bite":"innocent",470,by,m,{rot:g.b>0?.05:0});spr(lk?"eatlook":g.st==="warn"?"eat1":(Math.floor(T*4)%2?"eat0":"eat1"),790,by,m,{sy:g.st==="eat"?1+Math.sin(T*16)*.008:1});
  kimbap(700,by-150,v.N+3-g.n);if(g.b>0)piece(630,by-190-Math.sin(g.b*9)*30,20);
  pill("나",450,170,1);pill(who()||"음식 먹는 승객",820,132);if(lk)bub("…?",820,92,{z:32,nt:1});else if(g.st==="warn")bub("음…",820,92,{nt:1});else t("쩝쩝",930,250+Math.sin(T*9)*6,32,"#fff",{st:8});
  if(lk&&!g.b)t("♪~",350,260+Math.sin(T*7)*6,40,"#fff",{st:9});box(this,g.n/v.N,Y,"먹은 김밥 "+g.n+" / "+v.N);clock(1-g.t/this.lim);},
 res(ok,g,why){if(ok){spr("cheer",460,650,300,{sy:1+Math.sin(T*14)*.03});spr("eat1",840,640,310);bub("어… 내 김밥이 왜 이거밖에…?",840,130,{z:26});}else if(why==="time"){spr("sad",460,650,300);spr("eat0",840,640,310);bub("잘 먹었습니다~",850,130,{z:28});}else{spr("caught",430,640,310);spr("eatmad",820,640,330,{rot:Math.sin(T*30)*.03});bub("내 김밥!!!",830,110,{z:38});}}},
/* 10-5 틈새 자세 (문 앞에서 안 비키는 승객, 내릴 역에 닿기 2초 전) */
gap:{name:"틈새 자세",say:"내릴 문을 막고 섰다",cmd:"틈에 맞춰라!",keys:[kW,{t:"만세"},kA,kD,{t:"기울기"},kS,{t:"쪼그리기"}],lim:99,
 V:{N:3,d:[2.5,1.95,1.55],gone:.5},   // 벽 수, 벽이 다가오는 초(세 번), 빠져나간 뒤 쉬는 초
 start(g){g.n=0;g.p="0";g.L=[];let l=null;for(let i=0;i<this.V.N;i++){let q;do q=pick(["w","a","d","s"]);while(q===l);g.L.push(q);l=q;}g.w=0;g.d=this.V.d[0];g.gone=0;},
 key(g,c){const p={KeyW:"w",KeyA:"a",KeyD:"d",KeyS:"s"}[c];if(p){if(p!==g.p)SFX.tick();g.p=p;}},
 tick(g,dt){const v=this.V;if(g.gone>0){g.gone-=dt;if(g.gone<=0){if(g.n>=v.N)return end(1,"셋 다 빠져나왔다!","제때 내렸다");g.w=0;g.d=v.d[g.n];}return;}
  g.w+=dt/g.d;if(g.w>=1){if(g.p===g.L[g.n]){g.n++;g.gone=v.gone;pop("쏙!",640,250,Y,90);SFX.pop();}else{shake=.5;SFX.bang();return end(0,"퍽! 틈에 걸렸다","도착이 늦었다");}}},
 arr(g){return g.n>0?[1,"틈으로 빠져나왔다!","벽 "+g.n+"개를 지나 문이 열리자 내렸다"]:[0,"문이 열려 버렸다!","한 번도 못 빠져나왔다"];},   // 닿을 때까지 못 끝냄: 틀리지 않고 하나라도 빠져나왔으면 성공
 draw(g){const v=this.V;bg(.12);if(g.n<v.N)wall(g.L[g.n]);const y0=300,k=g.gone>0?1+(v.gone-g.gone)*1.6:.16+.84*Math.pow(cl(g.w,0,1),1.9),gy=y0+(662-y0)*k;
  const dw=()=>{x.save();if(g.gone>0)x.globalAlpha=cl(g.gone/v.gone,0,1);x.translate(640+(g.gone>0?0:Math.sin(T*9)*4),gy);x.scale(k,k);x.drawImage(WL,-WL.width/2,-WL.height+60);x.restore();};
  const j=g.gone>0?1:ez((g.w-.84)/.14),mx=250+390*j,my=690-28*j-Math.sin(j*PI)*70;if(g.gone<=0)dw();spr("p"+g.p,mx,my,270+30*j);if(g.gone>0)dw();if(j<.5)pill("나",mx,my-520,1);
  x.save();for(let i=0;i<v.N;i++){x.fillStyle=i<g.n?"#2fb36a":"rgba(20,26,34,.85)";x.beginPath();x.arc(590+i*50,50,18,0,TAU);x.fill();x.lineWidth=3;x.strokeStyle="#fff";x.stroke();if(i<g.n)t("✓",590+i*50,59,24,"#fff");}x.restore();
  box(this,g.w,"#4fb6ff");},
 res(ok){if(ok){spr("cheer",640,650,310,{sy:1+Math.sin(T*14)*.03});}else{const S=sprOf("crowd");if(S&&S.bb){const b=S.bb;x.drawImage(S.cv,b[0],b[1],b[2],b[3],250,60,780,780*b[3]/b[2]);}spr("pw",640,640,300,{sx:1.5,sy:.72});t("찌부…",980,210,60,"#fff",{st:11});}}},
/* 10-6 볼 눌러 넣기 (토하는 취객, "우욱…" 할 때). 준비물(비닐봉지 kit)은 다음 묶음: 이번에는 샌 것 셋이면 끝 */
puff:{name:"볼 눌러 넣기",say:"\"우욱…\" 다음 역까지만 버티면 된다",cmd:"틀어막아!",keys:[kA,{t:"왼쪽 볼"},kS,{t:"입"},kD,{t:"오른쪽 볼"}],lim:9,
 V:{d0:1.08,dK:.05,dMin:.62,gap0:.8,gapK:.05,gapMin:.36,stopB:.7,wrong:.15,fall:7,leak:3,leakKit:5},   // 부푸는 데 걸리는 초(처음, 초마다 줄어듦, 가장 짧게), 새로 부푸는 사이(처음, 줄어듦, 가장 짧게), 끝나기 몇 초 전부터 안 부풂, 안 부푼 곳을 누르면 더 부풂, 놓으면 줄어드는 빠르기, 샌 것 몇이면 끝(봉투 있으면)
 start(g){g.P=[0,0,0];g.on=[0,0,0];g.h=[0,0,0];g.s=.3;g.n=0;g.m=0;g.l=[];g.last=-1;},
 key(g,c){const i={KeyA:0,KeyS:1,KeyD:2}[c];if(i==null)return;g.h[i]=.2;if(g.on[i]){g.on[i]=0;g.n++;pop(pick(["꾹!","쏙!","꿀꺽!"]),[330,640,950][i],[250,560,250][i],GR,50);SFX.pop();}else{for(let j=0;j<3;j++)if(g.on[j])g.P[j]+=this.V.wrong;SFX.tick();}},
 tick(g,dt){const v=this.V,d=Math.max(v.dMin,v.d0-g.t*v.dK),L=g.kit?v.leakKit:v.leak;g.s+=dt;for(let i=0;i<3;i++){g.h[i]=Math.max(0,g.h[i]-dt);if(g.on[i]){g.P[i]+=dt/d;if(g.P[i]>=1){g.on[i]=0;g.P[i]=0;g.m++;shake=.3;SFX.bang();g.l.push({i,t:0});pop("푸웃!",[300,640,980][i],[330,600,330][i],"#fff",58);if(g.m>=L)return end(0,"무지개가 쏟아졌다!","새 신발이었는데");}}else g.P[i]=Math.max(0,g.P[i]-dt*v.fall);}
  for(const q of g.l)q.t+=dt;if(g.s>Math.max(v.gapMin,v.gap0-g.t*v.gapK)&&g.t<this.lim-v.stopB){const F=[0,1,2].filter(i=>!g.on[i]&&i!==g.last);if(F.length){g.s=0;const i=pick(F);g.on[i]=1;g.last=i;SFX.step();}}
  if(g.t>this.lim)return end(1,"다음 역까지 버텼다!","문이 열리자마자 뛰어내렸다");},
 draw(g){const v=this.V;bg(.32);const h1=g.l.some(e=>e.t<.45)&&!!sprOf("face1"),fn=h1?"face1":"face0",S=sprOf(fn),s=S&&S.s,k=1.02,mx=640,my=392,j=Math.max(...g.P),q=Math.sin(T*38)*j*5;   // 샌 순간은 눈을 질끈 감은 얼굴
  x.save();x.translate(q,0);if(s)spr(fn,mx+(s[0]-s[7])*k,my+(s[1]-s[8])*k,s[2]*k);   // 취객 얼굴이 화면 가득 (입이 가운데)
  const SKN="#fbffd5",SH="#f3f0bf";x.fillStyle=SKN;rr(mx-40,my-62,80,46,18);x.fill();const ly=my-34;
  for(const i of[0,2]){const P=ez(g.P[i])*(g.on[i]?1:.8),d=i?1:-1;if(P<.02)continue;const a=mx+d*(150+P*62),b=my-8,r=62+P*78;x.fillStyle=SH;x.strokeStyle=I;x.lineWidth=8;x.beginPath();x.ellipse(a,b,r*(1+Math.sin(T*30+i)*.02*P),r*.94,0,0,TAU);x.fill();x.stroke();x.fillStyle=SKN;x.beginPath();x.ellipse(a-d*6,b-8,r*.84,r*.76,0,0,TAU);x.fill();x.fillStyle="rgba(255,120,130,"+(.35+.4*P)+")";x.beginPath();x.ellipse(a+d*r*.1,b+r*.1,r*.5,r*.4,0,0,TAU);x.fill();}
  {const P=ez(g.P[1]);if(P<.05){x.strokeStyle=I;x.lineWidth=8;x.lineCap="round";x.beginPath();for(let i=0;i<=8;i++){const a=mx-34+i*8.5,b=ly+Math.sin(i*1.5+T*12)*5;i?x.lineTo(a,b):x.moveTo(a,b);}x.stroke();}else{const r=26+P*66;x.fillStyle="#e98a8f";x.strokeStyle=I;x.lineWidth=8;x.beginPath();x.ellipse(mx,ly+P*44,r,r*.82,0,0,TAU);x.fill();x.stroke();["#ff6b6b","#ffe066","#69db7c","#4dabf7"].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.ellipse(mx,ly+P*44,r*(.62-i*.14),r*(.46-i*.1),0,0,TAU);x.fill();});}}
  x.fillStyle="#8fd3ff";x.strokeStyle=I;x.lineWidth=4;for(const d of[-1,1]){const b=my-250+((T*60+d*30)%70);x.beginPath();x.moveTo(mx+d*196,b-20);x.quadraticCurveTo(mx+d*196+16,b+8,mx+d*196,b+12);x.quadraticCurveTo(mx+d*196-16,b+8,mx+d*196,b-20);x.fill();x.stroke();}
  x.restore();
  for(const e of g.l)if(e.t<.8){const f=ez(e.t/.25),b=my,P=[];for(let i=0;i<=8;i++){const u=i/8*f;P.push(e.i===1?[mx+Math.sin(u*5)*14,b+30+u*260]:[mx+(e.i?1:-1)*(170+u*400),b-10-Math.sin(u*2.4)*110+u*u*170]);}rainbow(P,7,1);}
  const MC=meCol(),hx=[mx-(g.h[0]>0?212:360),mx,mx+(g.h[2]>0?212:360)],hy=[my-4,g.h[1]>0?my+44:my+176,my-4];arm(-60,470,hx[0],hy[0]+10,MC.arm,84);mitt(hx[0],hy[0],1.9,MC.hand);arm(1340,470,hx[2],hy[2]+10,MC.arm,84);mitt(hx[2],hy[2],1.9,MC.hand);if(g.h[1]>0||g.on[1])mitt(mx,hy[1],1.7,MC.hand);   // 내 팔 (내 차림의 소매 색, 내 피부색)
  [["A",0],["S",1],["D",2]].forEach(([n,i])=>{if(g.on[i]&&g.P[i]>.12)key(n,[hx[0]-28,mx+86,hx[2]-28][i],[my-160,my+90,my-160][i]+Math.sin(T*20)*4,0,30);});
  pill(who()||"토하는 취객",640,52);box(this,g.t/this.lim,"#4fb6ff","샌 것 "+g.m+" / "+(g.kit?v.leakKit:v.leak)+"이면 끝");t("다음 역",1000,592,18,"#fff",{st:6,al:"right"});},
 res(ok){if(ok){spr("cheer",400,650,300,{sy:1+Math.sin(T*14)*.03});spr("run",860,640+Math.abs(Math.sin(T*12))*-14,300);bub("살았다…!",880,110,{z:32});}else{rainbow([[300,640],[420,652],[560,640]],14);spr("sad",430,650,300);spr("dr2",860,650,300);bub("개운하다~!",860,120,{z:30});}}},
/* ----- 2026-12-31 박자 놀이 셋 (기획서 11의 4장, 12의 3·4·5장): 시안 fun_mock5.js의 G.echo·G.cue, fun_mock6.js의 G.lane 그대로. 바꾼 곳: 이름표는 그 승객의 이름, 값 칸은 실제로 적용된 값, 준비물(비닐봉지)은 뺌, 마디(g.bars) ----- */
/* 메아리 토닥이기 (토하는 취객): 우욱 한 박자를 듣고 그대로 토닥인다 */
echo:{beat:1,name:"메아리 토닥이기",say:"우욱 하는 박자 그대로 등을 토닥인다",cmd:"따라 토닥여라!",keys:[kSp,{t:"들은 박자 그대로"}],
 PT:{a:[[[0,1,2],[0,2,3]],[[0,1,2,3],[0,1,2,2.5]],[[0,1,2,2.5,3],[0,.5,1,2,3]],[[0,.5,1,2,2.5,3],[0,1,1.5,2,2.5,3]]],b:[[[0,1.5],[0,1.5,3]],[[0,1.5,2.5],[0,.5,1.5]],[[0,.5,1.5,2,3],[0,1,1.5,2.5,3]],[[0,.75,1.5,2,2.5,3],[0,.5,1.5,2,2.5,3]]],c:[[[0,.5],[0,.5,2]],[[0,.5,1,2.5],[0,1,1.5,2]],[[0,.5,1,2,2.5],[0,.5,1.5,2,2.5]],[[0,.5,1,1.5,2.5,3],[0,.5,1,2,2.5,3]]]},
 start(g){beatInit(g,3);const B=g.B=lv(g,[.56,.5,.45]),P=this.PT[pat(g,"echo",[["또박또박","a"],["딸꾹 엇박","b"],["몰아서 우욱","c"]])];g.t0=.9;const v=Math.random()*2|0;g.R=lv(g,[[0,0,1,1],[0,1,2,3],[1,2,3,3]]).map((q,i)=>P[q][(v+i)%2]);g.R.forEach((p,i)=>{const s=g.t0+i*8*B;for(const b of p){g.ev.push([s+b*B,w=>{tone(190,.16,"sawtooth",.11,w,95);tone(150,.12,"square",.05,w,80);}]);g.nt.push({t:s+(4+b)*B,b,i,st:0});}});for(let i=0;i<4;i++)g.bars.push([g.t0+i*8*B,B]);groove(g,g.t0,B,32,{bs:[65,65,98,65,73,73,110,98]});beatReady(g);},
 key(g,c){if(c!=="Space")return;hit(g,560,150);noi(.07,.16,900,0);tone(260,.08,"triangle",.12,0,170);},
 tick(g,dt){if(run(g,dt,560,150))return end(0,"박자가 엉켜 터졌다!",rank(g));if(g.t>g.t0+32*g.B+.1)return end(1,"속이 가라앉았다!",rank(g));},
 draw(g){const B=g.B,u=(g.t-g.t0)/B,i=g.t<g.cin?g.ci:cl(Math.floor(u/8),0,3),b=u-i*8,call=b<4,p=g.R[i],e=call&&p.some(q=>b>=q&&b<q+.32);bg(.14);const bob=Math.abs(Math.sin(u*Math.PI))*6,sick=g.miss/(g.mx+1);
  spr(e?"dr0":"dr1",735,642+(e?6:0),292,{rot:e?.08:Math.sin(T*26)*.008*(1+sick*4),sy:1-(e?.05:0)});spr(g.h>0?"mpat1":"mpat0",598,652-bob*.6,292);pill("나",556,132-bob,1);pill(who()||"토하는 취객",780,118);judge(g,400,330);
  if(sick>.2)for(let k=0;k<3;k++)cloud(850+k*30+Math.sin(T*2+k)*12,300-((T*50+k*30)%90),14,sick*.8,"#a9d36a");
  if(e)bub(pickN(["욱!","우욱!","꺽!"],Math.floor(b*2)),960,230,{z:46,d:-90,dx:-30,rot:Math.sin(T*40)*.03});else if(!call&&g.h>0)tag("톡!",470,240,"#fff",40);
  const X=320,Wd=640,y1=458,y2=532,px=q=>X+50+q/4*(Wd-40);x.fillStyle="rgba(20,26,34,.94)";rr(X-70,y1-38,Wd+140,150,22);x.fill();x.lineWidth=4;x.strokeStyle=call?"#ff8f5c":GR;x.stroke();
  for(const [y,s,o] of[[y1,"취객",call],[y2,"나",!call]]){t(s,X-18,y+8,22,o?"#fff":"#7d8894",{w:900});x.strokeStyle=o?"#6d7a8c":"#3a4553";x.lineWidth=6;x.beginPath();x.moveTo(px(0),y);x.lineTo(px(3.6),y);x.stroke();for(let q=0;q<4;q++){x.fillStyle=o?"#6d7a8c":"#3a4553";x.fillRect(px(q)-3,y-16,6,32);}}
  for(const q of p){const s=b>=q;if(s||!call){x.fillStyle=call&&b<q+.3?Y:"#ff8f5c";x.strokeStyle=I;x.lineWidth=5;x.beginPath();x.arc(px(q),y1,call&&b<q+.3?25:19,0,TAU);x.fill();x.stroke();}}
  if(b>=3.4||!call)for(const n of g.nt)if(n.i===i){const c=b-4>=n.b-.3&&!n.st;x.fillStyle=n.st?dotC(n):"rgba(255,255,255,.14)";x.strokeStyle=n.st?I:"#fff";x.lineWidth=5;x.beginPath();x.arc(px(n.b),y2,n.st&&n.st<9?22:18,0,TAU);x.fill();x.stroke();}
  const hx=px(cl(call?b:b-4,-.2,3.8)),hy=call?y1:y2;x.fillStyle=call?"#ff8f5c":GR;x.beginPath();x.moveTo(hx-13,hy-46);x.lineTo(hx+13,hy-46);x.lineTo(hx,hy-26);x.closePath();x.fill();
  if(u<0)tag("먼저 듣기",940,350,"#fff",44);else if(call)tag(i===3?"마지막! 잘 듣기":"듣기",980,390,"#ffb38a",36);else tag("따라 토닥이기!",980,390,GR,38);
  lives(g.mx+1-g.miss,g.mx+1);box(this,cl(u/32,0,1),"#4fb6ff",(i+1)+" / 4마디");},
 res(ok){if(ok){joy(430);spr("dr2",830,650,300);bub("후우… 박자 덕분에 살았어요",850,110,{z:26});}else{rainbow([[640,430],[600,540],[520,640],[400,650]],14);spr("sad",430,650,300);spr("dr0",760,650,300);}}},
/* 춤추는 대로 박수 (구경거리 승객): 춤 동작마다 정해진 박수. 1·2단계는 동작마다 연습 한 번(틀려도 안 셈)부터 */
cue:{beat:1,name:"춤추는 대로 박수",say:"폴짝 뛰면 한 번, 빙그르르 돌면 두 번",cmd:"박수 쳐라!",keys:[kSp,{t:"고리가 손에 닿을 때 박수"}],
 C:{jump:{n:"폴짝",h:"내려올 때 한 번",c:[1]},spin:{n:"빙그르르",h:"돌고 나서 두 번",c:[1,2]},wave:{n:"흔들흔들",h:"세 번",c:[1,1.5,2]},stop:{n:"멈칫",h:"치지 않기",c:[]}},
 cs(g,k){return k==="spin"&&g.lv===3?[1,1.5]:this.C[k].c;},   // 3단계는 돌고 나서 빠르게 두 번
 start(g){beatInit(g,lv(g,[4,3,3]));const B=g.B=lv(g,[.6,.54,.47]),l=g.lv||2,L=["jump","spin","wave"].slice(0,l===1?2:3),fast=l===3;g.t0=.9;g.q=[];let b=0;const add=(k,n,pr)=>{g.q.push({k,b,L:n,pr});b+=n;};if(!fast)for(const k of L)add(k,4,1);g.tp=fast?0:g.t0+b*B-.3;
  const P=pat(g,"cue",[["번갈아","r"],["같은 춤 두 번씩","p"],["제멋대로","x"]]),n=lv(g,[6,7,10]);let last=null,k=null;for(let i=0;i<n;i++){if(P==="p"&&i%2===1);else if(P==="r")k=L[i%L.length];else do k=pick(L);while(k===last&&(P==="p"||Math.random()<.6));last=k;const s=fast&&i>2&&i<n-1&&Math.random()<.24;add(s?"stop":k,fast&&k!=="wave"&&i>3?2:4);}
  if(fast&&!g.q.some(e=>e.k==="stop")){const e=g.q[4];e.k="stop";}
  g.nb=b;for(const e of g.q){const s=g.t0+e.b*B;for(const c of this.cs(g,e.k))g.nt.push({t:s+c*B,st:0,e});const f={jump:[523,784],spin:[659,988],wave:[587,698],stop:[294,0]}[e.k];g.ev.push([s,w=>{mel(f[0],w,.12);if(f[1])mel(f[1],w+B*.25,.16);}]);if(e.pr)for(const c of this.cs(g,e.k))g.ev.push([s+c*B,w=>noi(.08,.1,1600,w)]);}
  for(const e of g.q)g.bars.push([g.t0+e.b*B,B]);groove(g,g.t0,B,b,{sn:1,bs:[98,98,131,98,87,87,117,131]});beatReady(g);},
 key(g,c){if(c!=="Space")return;hit(g,330,170);clapS(0);},
 tick(g,dt){if(run(g,dt,330,170))return end(0,"박수가 엇나갔다!",rank(g)+". 잃는 것은 없음");if(g.t>g.t0+g.nb*g.B+.15)return end(1,"완벽한 관객!",rank(g));},
 draw(g){const B=g.B,u=(g.t-g.t0)/B;let e=g.q[0];for(const q of g.q)if(u>=q.b)e=q;const nx=g.q[g.q.indexOf(e)+1],b=u-e.b,c=this.C[e.k],pr=e.pr;bg(.1);x.save();x.globalAlpha=.16;for(let i=0;i<4;i++){x.fillStyle=["#ff6b9d","#ffe066","#4dabf7","#69db7c"][(i+Math.floor(Math.max(0,u)))%4];x.beginPath();x.moveTo(800,-40);x.lineTo(500+i*170,720);x.lineTo(650+i*170,720);x.fill();}x.restore();
  let n="dn"+(Math.floor(Math.max(0,u))%2),yy=0,sx=1,ro=0;if(u>=0){if(e.k==="jump"){if(b<1){yy=Math.sin(b*Math.PI)*130;n="dn2";}else n=b<1.4?"dn2":n;}if(e.k==="spin"){if(b<1){sx=Math.cos(b*TAU*1.5);if(Math.abs(sx)<.12)sx=.12;n="dn1";}else n=b<2?"dn0":"dn1";}if(e.k==="wave"){const f=b<1?Math.sin(b*TAU):Math.sin((b-1)*TAU);ro=(b<2.4?f:0)*.2;n=b>=1&&b<2.4?(Math.floor((b-1)*2)%2?"dn1":"dn0"):b<1?"dn2":n;}if(e.k==="stop"){n="dn0";ro=Math.sin(T*50)*.01;}}
  x.fillStyle="rgba(20,24,40,.25)";x.beginPath();x.ellipse(800,566,100-yy*.2,20,0,0,TAU);x.fill();spr(n,800,560-yy,250,{sx,rot:ro});if(!yy)pill(who()||"구경거리 승객",800,92);if(u>=0&&b<1.1)bub(c.n+(e.k==="stop"?"…?":"!"),1050,190,{z:42,d:-90,dx:-20});for(let i=0;i<3;i++)tag(i%2?"♪":"♬",[590,1010,1090][i],[190,330,420][i]+Math.sin(T*5+i)*14,Y,46);
  const bob=Math.abs(Math.sin(u*Math.PI))*7,hy=240;spr(g.h>0?"mcl1":"mcl0",330,560-bob,250);pill("나",330,110-bob,1);
  /* 조여드는 고리: 손에 닿으면 박수 */
  x.lineWidth=6;x.strokeStyle=g.h>0?Y:"rgba(255,255,255,.9)";x.beginPath();x.arc(330,hy,46,0,TAU);x.stroke();for(const q of g.nt){const d=(q.t-g.t)/B;if(q.st||d<-.15||d>1.05)continue;x.lineWidth=9;x.strokeStyle=I;x.beginPath();x.arc(330,hy,46+Math.max(0,d)*120,0,TAU);x.stroke();x.lineWidth=5;x.strokeStyle=d<.2?Y:"#4fd1ff";x.stroke();}if(g.h>0)tag("짝!",450,330,"#fff",40);judge(g,520,250);
  /* 지금 동작 하나만: 네 박자 줄에 박수 자리를 미리 */
  if(u>=-.6){x.fillStyle="rgba(20,26,34,.95)";rr(250,450,780,138,18);x.fill();x.lineWidth=5;x.strokeStyle=pr?"#4fd1ff":Y;x.stroke();t(c.n,372,512,40,pr?"#4fd1ff":Y,{w:900});t(c.h,372,552,22,"#fff",{w:800});const px=q=>520+q*92,yy2=520,L=Math.max(3,e.L);x.lineWidth=6;x.strokeStyle="#4a5667";x.beginPath();x.moveTo(px(0),yy2);x.lineTo(px(3),yy2);x.stroke();for(let i=0;i<4;i++){x.fillStyle="#4a5667";x.fillRect(px(i)-3,yy2-14,6,28);}
   for(const q of g.nt)if(q.e===e){const v=(q.t-g.t0)/B-e.b;x.fillStyle=q.st?dotC(q):"rgba(255,255,255,.18)";x.strokeStyle=q.st?I:"#fff";x.lineWidth=5;x.beginPath();x.arc(px(v),yy2,21,0,TAU);x.fill();x.stroke();if(!q.st)t("짝",px(v),yy2+8,20,"#fff",{w:900});}if(!c.c.length)t("쉿, 가만히",px(1.5),yy2-28,24,RD,{w:900});
   const a=px(cl(b,0,3.1));x.fillStyle=pr?"#4fd1ff":Y;x.beginPath();x.moveTo(a-13,yy2-54);x.lineTo(a+13,yy2-54);x.lineTo(a,yy2-32);x.closePath();x.fill();if(nx){t("다음",940,496,18,"#c9d2da",{w:700});t(this.C[nx.k].n,940,528,24,"#fff",{w:900});if(pr&&!nx.pr)t("여기부터 진짜",940,558,18,Y,{w:800});}}
  if(pr&&u>=0){x.save();x.translate(540,42);x.fillStyle="#4fd1ff";x.strokeStyle=I;x.lineWidth=5;rr(-190,-34,380,64,32);x.fill();x.stroke();t("따라 해 보기 (연습)",0,9,30,I,{w:900});x.restore();}else{if(u<0)tag("동작을 잘 보기",640,330,"#fff",44);lives(g.mx+1-g.miss,g.mx+1,550);}
  box(this,cl(u/g.nb,0,1),"#4fb6ff",pr?"연습은 틀려도 괜찮음":g.cb>3?"이어서 "+g.cb+"번!":"노래 끝까지");},
 res(ok){if(ok){spr("mcl"+(Math.floor(T*7)%2),430,650,300);spr("dn"+(Math.floor(T*4)%3),860,650-Math.abs(Math.sin(T*6))*40,300);bub("최고의 관객이십니다!",860,96,{z:28});for(let i=0;i<4;i++)tag(i%2?"♪":"♬",[640,700,1040,1090][i],[200,300,240,340][i]+Math.sin(T*5+i)*12,Y,56);}else{spr("sad",430,650,300);spr("dn0",860,650,300);bub("아… 박치시구나…",860,110,{z:30});}}},
/* 겨드랑이 간지럼 (손잡이에서 운동하는 승객, 퇴치): 흘러오는 악보. 노래 셋 */
lane:{beat:1,out:[640,300],name:"겨드랑이 간지럼",say:"봉에 매달려 안 내려온다. 깃털로 박자 맞춰 간질인다",cmd:"간질여라!",keys:[kSp,{t:"고리에 겹칠 때 간질. 긴 것은 누르고 있기"}],V:430,HX:300,HY:548,
 /* [노래 이름, 한 마디 박 수, 단계마다 여덟~열 마디]. [시작, 길이]는 누르고 있기 */
 S:{m:[4,[82,82,123,110],[[[0,2],[0,1,2],[0,2],[[0,1.5],2],[0,1,2],[0,1,2,3],[0,1,2],[0,1,2]],[[0,1,2],[0,1,1.5,2],[[0,1.5],2,3],[0,1,2,3],[0,1,1.5,2],[[0,1.5],[2,1.5]],[0,.5,1,2,3],[0,1,2]],[[0,.5,1,2,3],[0,1,1.5,2,3],[[0,1.5],2,2.5,3],[0,.5,1,1.5,2,3],[[0,1.5],[2,1.5]],[0,.5,1,2,2.5,3],[[0,2.5],3],[0,.5,1,1.5,2,3]]]],
  w:[3,[73,110,110],[[[0],[0,1,2],[0],[0,2],[[0,1.5]],[0,1,2],[0,2],[0,1,2],[0,1,2],[0]],[[0,1,2],[0,2],[0,1,2],[[0,1.5],2],[0,1,1.5,2],[0,2],[[0,1.5],2],[0,1,2],[0,1,1.5,2],[[0,2]]],[[0,1,2],[0,.5,1,2],[[0,1.5],2],[0,1,1.5,2,2.5],[0,1,2],[[0,1.5],2,2.5],[0,.5,1,1.5,2],[[0,2]],[0,1,1.5,2,2.5],[0,.5,1,[2,.8]]]]],
  p:[4,[65,98,65,98],[[[0,1.5],[0,1.5,3],[0,1.5],[0,2],[[0,1.5],3],[0,1.5,3],[0,1.5],[0,1.5,3]],[[0,1.5,3],[.5,1.5,3],[0,1.5,2.5],[[0,1.5],2.5],[.5,1.5,2.5],[0,1.5,2,3],[[0,1.5],[2,1.5]],[.5,1.5,2.5]],[[.5,1.5,2.5,3.5],[0,1.5,2,2.5],[.5,1.5,2,3],[[.5,1.5],2.5,3.5],[0,.5,1.5,2.5,3],[.5,1.5,2.5,3.5],[[0,1.5],[2.5,1]],[.5,1.5,2,2.5,3.5]]]]},
 start(g){beatInit(g,lv(g,[5,4,4]));const k=pat(g,"lane",[["씩씩한 행진곡","m"],["빙글빙글 왈츠","w"],["쿵짝쿵짝 뽕짝","p"]]),[N,bs,L]=this.S[k],bars=L[(g.lv||2)-1],bpm=lv(g,[96,116,134])*(k==="w"?1.12:1);g.k=k;g.bt=[];let s=1.15;const hf=bars.length*.75;
  bars.forEach((r,i)=>{const B=60/bpm/(i>=hf?1.1:1);g.bars.push([s,B]);if(i===hf)g.fs=s;for(const e of r){const a=Array.isArray(e)?e[0]:e,d=Array.isArray(e)?e[1]*B:0,q=s+a*B;g.nt.push({t:q,d,st:0});g.ev.push([q,w=>mel(d?392:523,w,d||.12)]);}for(let b=0;b<N;b++){const q=s+b*B;g.bt.push([q,b]);g.ev.push([q,w=>{if(b===0){tone(140,.16,"sine",.26,w,45);tone(bs[i%2*(bs.length-2)|0],.2,"triangle",.13,w);}else{noi(.05,k==="p"?.02:.07,2200,w);if(k==="w")tone(bs[1]*2,.1,"triangle",.07,w);}}]);if(k==="p")g.ev.push([q+B/2,w=>{noi(.07,.11,1700,w);tone(196,.09,"triangle",.07,w);}]);else if(k==="m")g.ev.push([q+B/2,w=>noi(.04,.05,7000,w)]);}s+=N*B;});g.T=s;beatReady(g);},
 key(g,c){if(c!=="Space")return;const n=hit(g,420,150);if(n){g.hs=(g.hs||0)+1;tone(700+rnd(-60,90),.07,"triangle",.09,0,980);}},
 tick(g,dt){if(run(g,dt,420,150))return end(0,"다리에 걷어차였다!",rank(g));if(g.t>g.T+.1)return end(1,"웃다가 떨어졌다!",rank(g));},
 draw(g){bg(.1);const by=40,m=212,mh=g.nt.some(n=>n.st===3),tk=g.h>0||mh,bad2=g.lr===9&&g.lt<.45,fun=cl(g.nt.filter(n=>n.st===1||n.st===2).length/g.nt.length,0,1);
  x.lineCap="round";for(const [w,c] of[[24,I],[14,"#dfe6ee"]]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();x.moveTo(430,by);x.lineTo(1080,by);x.stroke();}
  const px=700+(bad2?-60*Math.sin(g.lt/.45*Math.PI):0),fy=by+1.88*m,sw=Math.floor(T*(tk?16:2.4))%2;spr(tk||fun>.75?"pul"+sw:"pu0",px,fy,m/tall(),{rot:bad2?.45*Math.sin(g.lt/.45*Math.PI):tk?Math.sin(T*46)*.05:Math.sin(T*2)*.03*(1+fun*2)});
  spr("mtk"+(tk?Math.floor(T*22)%2:0),505,622,m,{rot:tk?Math.sin(T*40)*.02:-.04});pill("나",470,248,1);pill(who()||"운동하는 승객",880,120);
  if(tk)for(let i=0;i<3;i++)tag(pickN(["푸흡","큭큭","히힉","아하하"],i+Math.floor(T*4)),[840,880,850][i]+Math.sin(T*30+i)*4,[180,235,290][i],"#fff",[28,36,30][i]);else if(!bad2)tag(fun<.3?"17개… 18개…":fun<.65?"크흡… 19개…":"그, 그마안…",905,235,"#fff",30);if(bad2)tag("퍽!",560,240,RD,70);
  /* 웃음 참기 */
  x.fillStyle="rgba(20,26,34,.9)";rr(990,270,230,62,16);x.fill();t("웃음",1012,309,22,Y,{al:"left",w:900});x.fillStyle="#3a4766";rr(1068,290,136,22,11);x.fill();x.fillStyle="#ff8fc7";rr(1068,290,Math.max(22,136*fun),22,11);x.fill();
  const {V,HX,HY}=this;x.fillStyle="rgba(20,26,34,.95)";rr(150,HY-46,980,92,20);x.fill();x.lineWidth=4;x.strokeStyle={m:"#4fb6ff",w:"#c79bff",p:"#ffb35c"}[g.k];x.stroke();x.save();rr(152,HY-44,976,88,18);x.clip();
  for(const [s,b] of g.bt){const a=HX+(s-g.t)*V;if(a>140&&a<1140){x.fillStyle=b?"#2e3947":"#66778e";x.fillRect(a-2,HY-44,b?4:5,88);}}
  for(const n of g.nt.slice().reverse()){const a=HX+(n.t-g.t)*V,e=n.d*V;if(a>1200||a+e<100||!n.d&&(n.st===1||n.st===2))continue;x.globalAlpha=n.st===9?.35:1;if(n.d){const s=n.st===3?HX:a;if(a+e>s){x.fillStyle=n.st===9?"#7d8894":"#ff8fc7";x.strokeStyle=I;x.lineWidth=5;rr(s-26,HY-26,a+e-s+52,52,26);x.fill();x.stroke();t("간질간질",Math.max(s+70,(s+a+e)/2),HY+9,22,I,{w:900});}if(n.st&&n.st!==3)continue;}if(n.st!==3)feather(a,HY,n.d?"#ff6bb0":"#4fb6ff");x.globalAlpha=1;}
  x.restore();x.lineWidth=7;x.strokeStyle=g.h>0?Y:"#fff";x.beginPath();x.arc(HX,HY,34+(g.h>0?6:0),0,TAU);x.stroke();if(g.t<1.1)tag("여기에 겹칠 때!",HX+30,HY-62,"#fff",30);else judge(g,HX-60,HY-66);
  if(g.fs&&g.t>g.fs-.3&&g.t<g.fs+1.3)tag("더 빨리!",1000,440,Y,46);
  lives(g.mx+1-g.miss,g.mx+1,190,150);box(this,cl((g.t-1.15)/(g.T-1.15),0,1),"#4fb6ff",g.pn||"노래 끝까지");},
 res(ok){if(ok){joy(400);spr("puf",860,560+Math.abs(Math.sin(T*12))*-10,300,{rot:Math.sin(T*24)*.04});for(let i=0;i<3;i++)tag("하하",[700,1040,1060][i],[260,250,360][i]+Math.sin(T*12+i*2)*10,"#fff",[34,42,30][i]);bub("항복! 내릴게요, 내릴게요!",860,130,{z:30});}else{spr("oops",400,650,300,{rot:-.35});for(let i=0;i<4;i++)star(400+Math.cos(T*3+i*1.6)*110,170+Math.sin(T*3+i*1.6)*36,20);spr("pu1",870,650,300);bub("간지럼 안 탑니다! 스물!",880,86,{z:30});}}}
};
const mgOf=k=>MG[k==="castL"?"cast":k];

/* ---------- 놀이의 차례 (index.html fcTick·mpKey가 부름) ---------- */
window.mpInit=function(g,F){const d=F.d={t:0,seat:F.k==="castL",lv:F.lv||0};CG=g;CF=F;FX.length=0;shake=0;mgOf(F.k).start(d);SFX.go();};   // 장면을 열 때 (시안 begin)
window.mpTick=function(g,F,rdt){const d=F.d;if(!d)return;CG=g;CF=F;const M=mgOf(F.k);if(M.beat){duck(true);let q=beatDt(d,rdt);if(d.pz){beatBack(d);q=0;}rdt=q;}d.t+=rdt;M.tick(d,rdt);};   // 하는 동안 (끊긴 동안·시작 알림·한마디 명령·결과 동안은 부르지 않음)
window.mpKeyDown=function(g,F,code){MK[code]=true;const d=F.d;if(!d)return;CG=g;CF=F;const M=mgOf(F.k);if(M.beat){const q=beatDt(d,0);if(d.pz)return;d.t+=q;}M.key(d,code);};   // 박자 놀이는 누른 바로 그 순간의 소리 시계로 판정
window.mpArrEnd=function(g,F){FX.length=0;const M=mgOf(F.k),r=M.arr?M.arr(F.d):[0,"도착했다!",""];(r[0]?SFX.ok:SFX.bad)();return r;};   // 내릴 역에 닿음 (index.html mpArrive)
window.mpHush=function(){hushAt(0);duck(false);};window.mpResume=function(g,F){if(F.d)F.d.pz=1;};   // 끊김 (index.html fcTick·fcResume)
addEventListener("keyup",e=>{MK[e.code]=false;});addEventListener("blur",()=>{for(const k in MK)MK[k]=false;});
addEventListener("keydown",e=>{if(!e.repeat&&e.code==="Space")MK.Space=true;},true);   // v1.51 10-3 콧방울 불기는 Space를 누르고 있는지를 본다: 명령이 뜨기 전부터 누르고 있던 것도 (게임의 keys는 놀이 키를 받지 않음)
window.MPG={roll:1,cups:1,cast:1,snot:1,bite:1,gap:1,puff:1,echo:{lv:1},cue:{lv:1},lane:{lv:1}};   // 그릴 수 있는 새 놀이 (index.html mpHas). lv: 단계와 패턴이 있는 놀이 (index.html lvGame). 다음 묶음은 여기와 MG에 놀이를 하나씩 더한다

/* ---------- 한 프레임 (game3d.js draw3D 끝) ---------- */
window.mpDraw=function(g,dt){const F=g&&g.fc,on=!!F&&!!FC_G[F.k]&&!!FC_G[F.k].two&&mode==="play"&&(!paused||typeof SHOT!=="undefined"&&SHOT.busy)&&fcVis(g);   // F2 스크린샷을 찍는 동안(잠깐 멈춤)에도 그림
  sprWork(g,on?F:null);if(!(on&&F.ph==="play"))duck(false);if(!on&&F&&F.ph==="play"&&F.d&&F.d.bars&&!F.d.pz){F.d.pz=1;hushAt(0);}   // 박자 놀이가 가려짐(일시정지, 끊김): 소리를 끊고, 보이면 예비 박부터
  if(!canvas())return;
  if(!on){if(cv.style.display!=="none")cv.style.display="none";return;}
  if(cv.style.display==="none")cv.style.display="block";
  T+=dt;CG=g;CF=F;const M=mgOf(F.k),d=F.d||{t:0};
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.save();if(shake>0){shake-=dt;if(!calm)x.translate(rnd(-12,12)*shake*2,rnd(-12,12)*shake*2);}
  if(F.ph==="start"){M.draw(d);x.fillStyle="rgba(12,16,24,.55)";x.fillRect(0,0,W,H);card(M,who(),back(F.t/.25));stars(d,back(F.t/.25));}   // 시작 알림 1.2초 (FC.startT)
  else if(F.ph==="cmd"){M.draw(d);const k=F.t;rays("#ffd43b","#ffec99",.5*cl(1-k/.7,0,1)+.2);x.save();x.translate(640,340);x.rotate(-.06);const q=1+3*Math.pow(1-cl(k/.16,0,1),2);x.scale(q,q);t(M.cmd,0,30,120,"#fff",{st:26,w:900});x.restore();}   // 한마디 명령 0.7초 (MP.cmdT)
  else if(F.ph==="play"){M.draw(d);if(d.bars)countIn(d);}
  else if(F.ph==="res"&&F.res){const R0=F.res,ok=R0.ok,c=ok?["#ffd43b","#ffec99"]:["#5b6b8c","#46546f"];x.fillStyle=c[0];x.fillRect(0,0,W,H);rays(c[0],c[1]);M.res(ok,d,R0.why);   // 빛살 결과 1.5초 (FC.resT): 성공 노랑, 실패 남색
    const k=back(F.t/.25);x.save();x.translate(640,520);x.scale(k,k);x.rotate(-.03);t(R0.txt,0,0,70,ok?GR:RD,{st:18,w:900});x.restore();
    const L=(R0.c||[]).map(q=>[q.t,q.c==="pt"?Y:q.c==="lv"?"#ffb35c":q.c==="bad"?"#e5484d":"#18b25a"]);if(L.length)chips(L,552);if(R0.sub)t(R0.sub,640,642,24,"#fff",{st:7});if(R0.out)stamp(M.out||[640,300],F.t);nextLv(F);}   // 값은 실제로 적용된 것 (fcResult)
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
function shot(grp,cam,w,h,pts,into){   // 투명 바탕에 한 장 (newgames-cut.js shot과 같은 빛·카메라 [거리, 높이, 보는 높이, 시야]). pts: 그림 위의 자리를 더 잴 점들 (콧방울의 코끝, 얼굴의 볼·입). into: 새 캔버스 대신 이 캔버스 위에 겹쳐 그림 (승객 벽)
  if(!RN){const c=document.createElement("canvas");RN=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});RN.setClearColor(0,0);RN.setPixelRatio(1);}
  RN.setSize(w,h,false);const sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xffffff,.7));const dl=new THREE.DirectionalLight(0xffffff,.45);dl.position.set(1.2,3,2.5);sc.add(dl);sc.add(grp);
  const c=new THREE.PerspectiveCamera(cam[3]||26,w/h,.1,40);c.position.set(cam[4]||0,cam[1],cam[0]);c.lookAt(cam[5]||0,cam[2],0);RN.render(sc,c);
  c.updateMatrixWorld(true);grp.updateMatrixWorld(true);const pj=v=>{const q=v.clone().project(c);return [(q.x*.5+.5)*w,(-q.y*.5+.5)*h];},O=pj(V(0,0,0)),L=pj(V(-.5,0,0)),K=pj(V(.5,0,0)),E0=[];for(const f of pts||[])E0.push(...pj(f()));
  const out=into||document.createElement("canvas");if(!into){out.width=w;out.height=h;}out.getContext("2d").drawImage(RN.domElement,0,0);
  grp.traverse(m=>{if(!m.isMesh)return;if(m.geometry)m.geometry.dispose();const mt=m.material;if(mt&&mt!==C.OM&&mt!==C.OM2){if(mt.map)mt.map.dispose();mt.dispose();}});   // 찍은 뒤 모델은 버림 (함께 쓰는 외곽선 재질은 그대로)
  return {cv:out,s:[O[0],O[1],K[0]-L[0],...E0]};}
const PC=[4.4,1.15,1.0,30];   // 내 자세 카메라 (newgames-cut.js pose)
const ME_POSE={   // 내 자세: newgames-cut.js의 값 그대로
  cheer:()=>{const p=me();p.eyes("closed");R(p,1,[.3,.85,.05]);R(p,-1,[-.3,.85,.05]);p.legs[0].th.rotation.x=-.5;p.legs[0].shn.rotation.x=.9;return shot(st(p,.15),PC,640,720);},
  sad:()=>{const p=me();p.eyes("closed");p.torso.rotation.x=.45;p.neck.rotation.x=.45;R(p,1,[.12,-.05,.2]);R(p,-1,[-.12,-.05,.2]);return shot(st(p,.3),PC,640,720);},
  mic:()=>{const p=me();p.eyes("closed");R(p,1,[.1,.52,.26]);R(p,-1,[-.1,.52,.26]);p.neck.rotation.x=-.2;p.torso.rotation.x=-.12;return shot(st(p,.5),PC,640,720);},
  oops:()=>{const p=me();p.eyes("wide");R(p,1,[.12,.5,.24]);R(p,-1,[-.12,.5,.24]);p.torso.rotation.x=-.12;p.neck.rotation.set(-.05,.35,0);return shot(st(p,.45),PC,640,720);},
  push0:()=>mePush(0),push1:()=>mePush(1),
  // v1.51 10 둘째 묶음: 앉은 나 (newgames-cut.js nap·eat), 뒤에서 본 선 나 (pose)
  nap:()=>{const p=me();p.eyes("closed");p.neck.rotation.set(.12,.15,-.12);R(p,1,[.12,.02,.34]);R(p,-1,[-.12,.02,.34]);return shot(si(p,.35),PS,600,720,[()=>p.neck.localToWorld(V(0,.115,.15))]);},   // 코끝 자리를 함께 잼 (콧방울)
  wake:()=>{const p=me();p.eyes("wide");R(p,1,[.34,.72,.16]);R(p,-1,[-.34,.72,.16]);p.neck.rotation.x=-.1;return shot(si(p,.35),PS,600,720);},
  innocent:()=>{const p=me();p.neck.rotation.set(-.12,-.55,0);R(p,1,[.12,.02,.34]);R(p,-1,[-.12,.02,.34]);return shot(si(p,0),PS,600,720);},
  bite:()=>{const p=me();p.eyes("closed");p.torso.rotation.set(.32,.2,-.38);p.neck.rotation.set(.1,.5,-.15);R(p,1,[.32,.2,.34]);R(p,-1,[-.12,.02,.34]);return shot(si(p,0),PS,600,720);},
  caught:()=>{const p=me();p.eyes("wide");p.neck.rotation.set(0,.6,0);R(p,1,[.1,.52,.24]);R(p,-1,[-.1,.52,.24]);return shot(si(p,0),PS,600,720);},
  pw:()=>{const p=me();R(p,1,[.2,.9,0]);R(p,-1,[-.2,.9,0]);return shot(st(p,PI),PC,640,720);},
  pd:()=>{const p=me();const g=st(p,PI);p.torso.rotation.z=.75;p.neck.rotation.z=.2;R(p,1,[.5,.75,0]);R(p,-1,[-.35,.75,0]);p.legs[1].th.rotation.z=.12;p.legs[0].th.rotation.z=-.12;return shot(g,PC,640,720);},
  pa:()=>{const p=me();const g=st(p,PI);p.torso.rotation.z=-.75;p.neck.rotation.z=-.2;R(p,1,[.35,.75,0]);R(p,-1,[-.5,.75,0]);p.legs[1].th.rotation.z=.12;p.legs[0].th.rotation.z=-.12;return shot(g,PC,640,720);},
  ps:()=>{const p=me();const g=st(p,PI);legs(p,[-1.9,2.3],[-1.9,2.3]);p.legs[0].th.rotation.z=-.5;p.legs[1].th.rotation.z=.5;p.root.position.y=.42;p.torso.rotation.x=.3;R(p,1,[.2,.2,.35]);R(p,-1,[-.2,.2,.35]);return shot(g,PC,640,720);},
  p0:()=>{const p=me();C.hang(p,1);C.hang(p,-1);return shot(st(p,PI),PC,640,720);}};
const F2=(p,a)=>{R(p,1,a);R(p,-1,[-a[0],a[1],a[2]]);},MYAW=PI/2-.35;   // 두 팔을 똑같이 (cut.js F)
function meTk(i){const q=me();q.eyes(i?"closed":"open");R(q,1,i?[.44,.82,.12]:[.38,.74,.2]);C.hang(q,-1);q.torso.rotation.z=-.12;q.neck.rotation.set(-.15,.3,0);const f=G3();f.add(C.cyl(.008,.34,"#e8e2d0"));const v=C.sph(.05,"#ff8fc0");v.scale.set(.75,2.6,.3);v.position.y=.2;f.add(v);f.position.set(i?.52:.44,i?1.02:.9,.14);f.rotation.z=i?-.5:-.15;q.torso.add(f);legs(q,[-.1,.1],[.1,.05]);return shot(st(q,.35),PC,700,720);}   // 깃털을 든 나
Object.assign(ME_POSE,{   // 2026-12-31 박자 놀이 셋 (노트 remake-tools/cut.js의 값)
  mpat0:()=>{const p=me();p.torso.rotation.x=.2;C.hang(p,-1);R(p,1,[.12,.42,.42]);return shot(st(p,MYAW),PC,700,720);},
  mpat1:()=>{const p=me();p.torso.rotation.x=.12;C.hang(p,-1);R(p,1,[.16,.62,.28]);return shot(st(p,MYAW),PC,700,720);},
  mcl0:()=>{const p=me();F2(p,[.24,.4,.32]);return shot(st(p,.5),PC,700,720);},
  mcl1:()=>{const p=me();p.eyes("closed");F2(p,[.035,.42,.36]);return shot(st(p,.5),PC,700,720);},
  mtk0:()=>meTk(0),mtk1:()=>meTk(1)});
function pDr(p,i){const q=pas(p,{blush:true,skin:"#d9e6b8",brow:"sad"});if(i){q.eyes("wide");F2(q,[.08,.5,.24]);q.neck.rotation.z=.1;}else{q.torso.rotation.x=.55;q.neck.rotation.x=.1;q.eyes("closed");F2(q,[.14,.2,.24]);}return shot(st(q,0),[4.2,1.35,.95,29],540,760);}   // 토하는 취객: 우욱(0), 참음(1)
function pDn(p,i){const q=pas(p,{mouth:"smile"}),g=st(q,[.25,-.25,0][i]);if(i===2){q.root.position.y=.9;q.eyes("closed");F2(q,[.34,.9,.1]);legs(q,[-.5,.9],[-.5,.9]);}
  else{const s=i?-1:1;R(q,s,[s*.38,.86,.1]);R(q,-s,[-s*.42,.12,.1]);q.torso.rotation.z=s*.18;if(i)legs(q,[0,0],[-.35,.6]);else legs(q,[-.35,.6],[0,0]);}return shot(g,PC,700,720);}   // 구경거리 승객의 춤
function pPu(p,k){const q=pas(p,k<2?{brow:"angry"}:null),h=q.o.h||1,ha=v=>{const m=C.sph(.036,"#7a1f2b");m.scale.set(v[0],v[1],.5);m.position.set(0,.078,.121);q.neck.add(m);};   // 운동하는 승객: 매달림(0), 올라감(1), 간지러움(2·3), 떨어져 항복(4)
  if(k<2){q.eyes(k?"closed":"open");F2(q,k?[.26,.62,.12]:[.26,1.0,.02]);legs(q,k?[-1.3,1.7]:[-.25,.9],k?[-1.1,1.7]:[-.1,.9]);return shot(st(q,0),PC,640,720);}
  q.eyes("closed");if(k<4){const i=k-2;ha([1.7,1.5]);F2(q,[.26,1.0,.02]);q.torso.rotation.z=i?.16:-.16;q.neck.rotation.z=i?-.3:.3;legs(q,i?[-1.2,1.6]:[-.2,.8],i?[-.2,.8]:[-1.2,1.6]);return shot(st(q,0),PC,640,720);}
  ha([1.8,1.7]);const g=G3();C.setSit(q,true);q.root.position.y=.13*h;q.root.rotation.y=.25;F2(q,[.12,.12,.28]);q.neck.rotation.x=-.3;q.torso.rotation.x=-.1;legs(q,[-1.5,.15],[-1.5,.4]);g.add(q.root);return shot(g,PC,640,720);}
const si=(p,yaw)=>{const g=G3();C.setSit(p,true);p.root.position.y=.53;p.root.rotation.y=yaw||0;g.add(p.root);return g;};   // 앉은 자세 (newgames-cut.js si)
const PS=[3.6,1.3,.68,28];   // 앉은 사람 카메라 (newgames-cut.js nap·eat)
function pEld(p,i){const q=pas(p);   // 어르신: 들이밂(0), 더 들이밂(1, 의심), 호통(2), 지나감(3). newgames-cut.js eldF·oops의 값
  if(i===0){q.torso.rotation.x=.62;q.neck.rotation.set(-.5,.35,0);R(q,1,[.1,.02,.4]);R(q,-1,[-.1,.02,.4]);}
  else if(i===1){q.eyes("wide");q.torso.rotation.x=.8;q.neck.rotation.set(-.62,.35,0);R(q,1,[.1,.02,.4]);R(q,-1,[-.1,.02,.4]);}
  else if(i===2){q.eyes("wide");q.torso.rotation.x=.25;R(q,1,[.2,.66,.32]);R(q,-1,[-.26,.02,.1]);q.neck.rotation.set(-.2,.2,0);return shot(st(q,-.9),[3.8,1.4,.9,30],600,720);}
  else{q.torso.rotation.x=.2;C.hang(q,1);R(q,-1,[-.1,0,-.2]);return shot(st(q,1.3),[3.8,1.4,.86,31.5],640,780);}
  return shot(st(q,-1.15),[3.8,1.4,.86,31.5],640,780);}
function pEat(p,i){const q=pas(p);   // 음식 먹는 승객 (앉음): 먹음(0·1), 돌아봄(2), 화냄(3). newgames-cut.js eat
  if(i<2){q.eyes("closed");q.neck.rotation.set(i?.18:.02,-.12,0);R(q,1,i?[.08,.22,.34]:[.05,.5,.26]);R(q,-1,[-.12,.14,.36]);}
  else if(i===2){q.eyes("wide");q.neck.rotation.set(0,-1.05,0);R(q,1,[.08,.22,.34]);R(q,-1,[-.12,.14,.36]);}
  else{q.eyes("wide");q.neck.rotation.set(-.1,-.9,0);R(q,1,[.3,.72,.15]);R(q,-1,[-.3,.6,.3]);}
  return shot(si(q,0),PS,600,720);}
function pFace(p,i){const q=pas(p,{blush:true,skin:"#d9e6b8",brow:"sad"}),h=q.o.h||1;q.eyes(i?"closed":"wide");q.arms[1].sh.visible=q.arms[-1].sh.visible=false;   // 토하는 취객의 얼굴 (시안처럼 창백한 초록 얼굴): 눈 뜸(0)·질끈 감음(1). 볼·입·코의 자리를 함께 잼
  return shot(st(q,0),[2.4,1.66*h,1.62*h,16],900,900,[()=>q.neck.localToWorld(V(-.105,.085,.09)),()=>q.neck.localToWorld(V(.105,.085,.09)),()=>q.neck.localToWorld(V(0,.075,.13)),()=>q.neck.localToWorld(V(0,.14,.13))]);}
function pDr2(p){const q=pas(p,{blush:true,mouth:"smile"});q.eyes("closed");R(q,1,[.25,-.05,.05]);R(q,-1,[-.2,.8,.1]);q.neck.rotation.z=-.15;return shot(st(q,0),[4.2,1.35,.95,29],540,760);}   // 다 쏟고 개운한 취객
function pRun(p){const q=pas(p,{blush:true});q.eyes("closed");q.torso.rotation.x=.4;q.neck.rotation.x=-.3;R(q,1,[.06,.52,.26]);R(q,-1,[-.24,.1,-.25]);legs(q,[-1.2,1.0],[.7,1.0]);return shot(st(q,PI/2-.2),[4.4,1.15,1.0,30],700,720);}   // 문이 열리자마자 뛰어내리는 취객
/* 승객 벽 (틈새 자세): 시안 crowd와 같은 세 줄 스무 명(newgames-cut.js crowd의 자리·카메라). 사람은 그 칸의 실제 승객: 가운데 앞은 문 앞 승객, 나머지는 그에게서 가까운 서 있는 승객 (모자라면 시안의 유형으로).
   한 장에 스무 명을 찍으면 한 프레임이 길어져, 한 사람씩 뒷줄부터 같은 카메라로 찍어 한 캔버스에 겹친다 (한 프레임에 한 사람) */
const CRW={w:1240,h:1000,cam:[6.4,1.3,1.22,26],rows:[[7,0,0],[6,-.3,0],[7,-.6,.02]],fill:[["office",0],["hiker",0],["shopper",0],["transfer",0],["plain",0],["lawyer",0],["student",1],["sleeper",0],["office",1],["student",0],["hiker",1],["transfer",1],["shopper",1],["student",1],["lawyer",1],["sleeper",1],["teen",0],["office",0],["hiker",0],["transfer",0]]};   // 줄마다 [사람 수, 깊이 z, 옆으로 밀기]
function crowdPlan(g,p){const L=[p];if(g&&g.ps){const c=g.ps.filter(q=>q!==p&&q.state==="standing"&&!q.stkOn&&!q.lie&&q.delay==null).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));for(const q of c){if(L.length>=20)break;L.push(q);}}
  for(let i=0;L.length<20;i++){const [k,v]=CRW.fill[i%CRW.fill.length];L.push({arch:k,id:v+1+i*3});}   // 모자라면 시안의 유형 (lookOf의 변형 = id%3)
  const seat=[];for(let r=0;r<3;r++){const [cnt,z,dx]=CRW.rows[r];for(let i=0;i<cnt;i++)seat.push({r,i,cnt,z,dx});}
  const front=seat.filter(s=>s.r===0),mid=front.find(s=>s.i===3),order=[mid,...front.filter(s=>s!==mid),...seat.filter(s=>s.r>0)];   // 문 앞 승객은 앞줄 가운데, 가까운 승객부터 앞줄
  return order.map((s,k)=>({s,q:L[k]})).sort((a,b)=>a.s.z-b.s.z||a.s.i-b.s.i);}   // 뒷줄부터 찍는다
function crowd1(J,acc){const {s,q}=J,P=pas(q,{brow:"angry"}),T0=lookOf(q).T0;try{if(T0.stand)T0.stand(P,s.i);}catch(e){}   // 한 사람 (시안 crowd의 자세: 그 유형의 선 자세, 눈 번갈아, 고개 갸웃)
  P.eyes(s.i%2?"wide":"open");P.neck.rotation.set(0,0,(s.i%3-1)*.12);P.torso.rotation.x=0;const h=G3();P.root.position.y=.86*(P.o.h||1);h.add(P.root);h.position.set((s.i-(s.cnt-1)/2)*.44+s.dx,-s.z*1.25,s.z);
  return shot(h,CRW.cam,CRW.w,CRW.h,null,acc);}
function crowdBox(cv){try{const d=cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data,W0=cv.width;let x0=W0,y0=cv.height,x1=0,y1=0;for(let y=0;y<cv.height;y+=2)for(let x2=0;x2<W0;x2+=2)if(d[(y*W0+x2)*4+3]>8){if(x2<x0)x0=x2;if(x2>x1)x1=x2;if(y<y0)y0=y;if(y>y1)y1=y;}return x1>x0?[x0,y0,x1-x0+2,y1-y0+2]:[0,0,cv.width,cv.height];}catch(e){return [0,0,cv.width,cv.height];}}   // 그린 곳의 테두리 (실패 그림에 시안처럼 사람만)
function meCol(){const lk=meLook();return {arm:lk.sleeve||lk.shirt||"#a9cdf5",hand:lk.skin||SK};}   // 볼 눌러 넣기의 내 팔·손 색 (고른 캐릭터의 차림)
function mePush(i){const p=me();p.torso.rotation.x=.95;p.neck.rotation.x=-.6;R(p,1,[.13,i?.3:.36,.45]);R(p,-1,[-.13,i?.36:.3,.45]);legs(p,i?[-1.0,1.2]:[.35,.5],i?[.35,.5]:[-1.0,1.2]);const g=st(p,PI/2+.5);p.root.position.y=.74;return shot(g,[3.6,2.9,.5,34],600,700);}
function pRoll(p,i,drunk,yaw,cam){const q=pas(p,drunk?{blush:true}:null);q.eyes("closed");R(q,1,[.26,-.03,.06]);R(q,-1,[-.26,-.03,.06]);q.neck.rotation.z=.12;q.root.rotation.y=i*PI/4;const a=G3();a.add(q.root);a.rotation.x=-PI/2;a.position.set(0,.2,.08);const y=G3();y.add(a);y.rotation.y=yaw;return shot(y,cam,640,560);}   // 누워서 구르는 몸 (i: 몸을 굴린 정도 ×45도)
function pUp(p,drunk){const q=pas(p,drunk?{blush:true,brow:"angry"}:{brow:"angry"});q.eyes("wide");R(q,1,[.36,.72,.1]);R(q,-1,[-.36,.72,.1]);return shot(st(q,0),[4.2,1.7,1.1,30],520,680);}   // 벌떡 일어남
function pVend(p,i){const q=pas(p,{mouth:"smile"});if(i<2){q.arms[1].sh.visible=q.arms[-1].sh.visible=false;}   // 판매원 (손은 2D로 그림)
  if(i===0)q.neck.rotation.x=.12;else if(i===1){q.eyes("closed");q.neck.rotation.set(-.35,0,.15);q.torso.rotation.x=-.12;}else{q.eyes("wide");R(q,1,[.3,.82,.12]);R(q,-1,[-.3,.82,.12]);}return shot(st(q,0),[4.2,1.6,.93,28],560,760);}
const P_POSE={   // 그 승객의 그림: 놀이(장면 키)마다
  cups:{vend0:p=>pVend(p,0),vend1:p=>pVend(p,1),vend2:p=>pVend(p,2)},
  roll:Object.assign({floorup:p=>pUp(p,1)},...[0,1,2,3,4,5,6,7].map(i=>({["roll"+i]:p=>pRoll(p,i,1,.66,[3.6,2.9,.12,32])}))),
  cast:{roll0:p=>pRoll(p,0,1,.66,[3.6,2.9,.12,32]),roll7:p=>pRoll(p,7,1,.66,[3.6,2.9,.12,32]),floorup:p=>pUp(p,1)},
  castL:{lieS0:p=>pRoll(p,0,0,PI/2,[3.4,1.9,.3,32]),lieS7:p=>pRoll(p,7,0,PI/2,[3.4,1.9,.3,32]),floorup:p=>pUp(p,0)},   // 좌석에 누운 승객: 몸이 좌석을 따라 눕게(옆으로), 좌석을 보는 카메라 높이로. 취객이 아니라 붉은 뺨 없음
  snot:{eld0:p=>pEld(p,0),eld1:p=>pEld(p,1),eld2:p=>pEld(p,2),eld3:p=>pEld(p,3)},
  bite:{eat0:p=>pEat(p,0),eat1:p=>pEat(p,1),eatlook:p=>pEat(p,2),eatmad:p=>pEat(p,3)},
  gap:{},   // 승객 벽은 mpPrep에서 한 사람씩 (crowdPlan)
  puff:{face0:p=>pFace(p,0),face1:p=>pFace(p,1),dr2:pDr2,run:pRun},
  echo:{dr0:p=>pDr(p,0),dr1:p=>pDr(p,1),dr2:pDr2},cue:{dn0:p=>pDn(p,0),dn1:p=>pDn(p,1),dn2:p=>pDn(p,2)},lane:{pu0:p=>pPu(p,0),pu1:p=>pPu(p,1),pul0:p=>pPu(p,2),pul1:p=>pPu(p,3),puf:p=>pPu(p,4)}};
const ME_OF={cups:["cheer","sad"],roll:["push0","push1","cheer","oops"],cast:["mic","cheer","sad"],castL:["mic","cheer","sad"],
  snot:["nap","wake"],bite:["innocent","bite","caught","cheer","sad"],gap:["pw","pd","pa","ps","p0","cheer"],puff:["cheer","sad"],echo:["mpat0","mpat1","cheer","sad"],cue:["mcl0","mcl1","sad"],lane:["mtk0","mtk1","cheer","oops"]};
const SPR={},Q=[];let SG=null;
function sprOf(n){if(!CF)return null;return SPR[(ME_POSE[n]?meKey():"p"+(CF.p&&CF.p.id))+":"+n]||null;}
function want(k,f,arg){if(SPR[k]||Q.some(j=>j.k===k))return;Q.push({k,f,arg});}
window.mpPrep=function(g,p,kind){if(!p)return;const mk=meKey();   // 그 승객이 칸에 나타날 때(놀이가 정해질 때): 찍을 그림을 줄 세움
  for(const n of ME_OF[kind]||[])want(mk+":"+n,ME_POSE[n]);const P0=P_POSE[kind]||{};for(const n in P0)want("p"+p.id+":"+n,P0[n],p);
  if(kind==="cups"){const L=lookOf(p).o;VCOL[p.id]={arm:L.sleeve||L.shirt||"#4a4f57",hand:L.skin||SK};}
  const ck="p"+p.id+":crowd";if(kind==="gap"&&!SPR[ck]&&!Q.some(j=>j.k.startsWith(ck))){const acc=document.createElement("canvas");acc.width=CRW.w;acc.height=CRW.h;const L=crowdPlan(g,p);   // 틈새 자세의 승객 벽: 한 사람씩 줄 세움 (마지막에 한 장으로)
    L.forEach((J,i)=>want(ck+"~"+i,()=>{const r=crowd1(J,acc);if(i===L.length-1){r.bb=crowdBox(acc);SPR[ck]=r;}return 1;}));}};
const VCOL={};const vendC=()=>VCOL[CF&&CF.p&&CF.p.id]||{arm:"#4a4f57",hand:SK};   // 판매원의 팔(소매)·손 색
function run1(j){try{SPR[j.k]=j.f(j.arg);}catch(e){SPR[j.k]=null;if(DEBUG)console.warn("[mp] 그림을 못 찍음",j.k,e);}}
function sprWork(g,F){if(g!==SG){SG=g;const live=new Set(((g&&g.ps)||[]).map(p=>"p"+p.id+":")),gone=k=>k[0]==="p"&&!live.has(k.slice(0,k.indexOf(":")+1));for(const k in SPR)if(gone(k))delete SPR[k];for(let i=Q.length-1;i>=0;i--)if(gone(Q[i].k))Q.splice(i,1);}   // 새 통근: 그 칸에 없는 승객의 그림은 버림 (내 그림은 캐릭터마다 남김). 승객 번호는 통근이 바뀌어도 이어지므로, 새 칸의 승객 것은 남긴다 (통근 밖에서 개발용 탭으로 부르면 그 프레임에 줄 세운 그림이 지워지던 것)
  if(F){const need=Q.filter(j=>F.p&&(j.k.startsWith("p"+F.p.id+":")||j.k.startsWith(meKey()+":")));for(const j of need){Q.splice(Q.indexOf(j),1);run1(j);}}   // 장면이 보이는데 아직 없는 그림은 바로
  if(Q.length)run1(Q.shift());}   // 평소에는 한 프레임에 한 장씩 (한 장에 15~30ms쯤이라 두 장이면 끊김이 보였다)

/* ---------- 배경 (지금 칸, 서 있는 사람 없이) ---------- */
const S3=1/58,X3=v=>(v-640)*S3,Z3=v=>(v-370)*S3;
const BGC={floor:{cy:2.0,cz:2.95,ty:.55,tz:.9,fov:72},seat:{cy:1.2,cz:2.9,ty:.85,tz:.3,fov:60},   // 시안 bg_floor(통로에서 내려다본 좌석 줄과 바닥)·bg_seatp(좌석 높이에서 본 좌석 줄)에 겹쳐 맞춘 값. 높이 cy·보는 높이 ty(m), cz: 좌석 줄에서 카메라까지(통로 쪽), tz: 좌석 줄에서 보는 곳까지, 시야 fov(도)
  aisle:{cy:1.45,ty:1.3,fov:64,off:.35},door:{cy:1.3,cz:3.3,ty:1.05,fov:64}};   // v1.51 10 둘째 묶음: 시안 bg_aisle(문 앞에서 통로를 따라 칸 안쪽으로)·bg_door(문을 건너편에서)에 겹쳐 맞춘 값. aisle off: 문 가운데에서 뒤로 물린 거리, door cz: 문이 있는 벽에서 카메라까지
function bench(x0){let b=null,bd=1e9;for(const s of SEAT_SECS){if(s.elder)continue;const d=Math.abs(s.x+s.w/2-x0);if(d<bd){bd=d;b=s;}}return b;}
const BG_KIND={cups:"seat",snot:"seat",bite:"seat",gap:"aisle",puff:"door",echo:"door",cue:"aisle",lane:"door"};   // 놀이마다 배경 카메라 (없으면 바닥형)
function bgShot(g,F,R3){const P=g.pl,r=R3.renderer,k=BG_KIND[F.k]||"floor",c0=BGC[k],cam=new THREE.PerspectiveCamera(c0.fov,W/H,.05,60);
  let lie=null,clr=null;
  if(k==="aisle"||k==="door"){const px=P.seat?P.seat.fx:P.x;let d=DOORS[0];for(const o of DOORS)if(Math.abs(o.cx-px)<Math.abs(d.cx-px))d=o;const dx=X3(d.cx);   // 가까운 문
    if(k==="aisle"){const dir=d.cx<CAR.x+CAR.w/2?1:-1,z0=Z3(MID_Y);cam.position.set(dx-dir*c0.off,c0.cy,z0);cam.lookAt(dx+dir*20,c0.ty,z0);}   // 문 앞에서 칸 안쪽(긴 쪽)으로 통로를 따라
    else{const tp=P.y<MID_Y,wz=Z3(tp?CAR.y:CAR.y+CAR.h),sg=tp?1:-1;cam.position.set(dx,c0.cy,wz+sg*c0.cz);cam.lookAt(dx,c0.ty,wz);}}   // 내 쪽 벽의 문을 건너편에서
  else{let bx,top;
    if(F.k==="castL"){const L=g.lie,s=L&&L.s;if(!s)return {cv:null};lie=s;top=s.side==="top";bx=s.x;}   // 그 승객이 누운 좌석 줄
    else if(F.k==="snot"||F.k==="bite"){const s=F.k==="snot"?P.seat:g.food&&g.food.s;if(!s)return {cv:null};const b=bench(s.x);bx=b.x+b.w/2;top=s.side==="top";clr={top,x0:b.x-2,x1:b.x+b.w+2};}   // 나(콧방울)·그 승객(몰래 한 입)이 앉은 7인석. 그림 속 크게 앉은 두 사람과 겹치지 않게 그 줄의 앉은 승객은 비움 (시안처럼 거의 빈 좌석)
    else{const ex=F.k==="cups"?P.x:(g.flr?g.flr.x:P.x),b=bench(ex);bx=b.x+b.w/2;top=F.k==="cups"?Math.sin(P.gaze)<0:P.y>=MID_Y;}   // 가까운 7인석 (판매원은 내가 보는 쪽 줄, 바닥은 내 쪽에서 건너편 줄)
    const sz=Z3(top?TOP_Y:BOT_Y),sg=top?1:-1,cz=sz+sg*c0.cz,tz=sz+sg*c0.tz;let cx=X3(bx);   // sg: 좌석 줄에서 통로 쪽
    if(lie){const ht=Math.tan(c0.fov/2*PI/180)*W/H;cx-=sg*(1000-640)/640*ht*Math.abs(cz-sz);}   // 누운 좌석이 오른쪽(시안의 누운 승객 자리)에 오게
    cam.position.set(cx,c0.cy,cz);cam.lookAt(cx,c0.ty,tz);}
  cam.updateMatrixWorld(true);
  const inClr=p=>!!(clr&&p.seat&&(p.seat.side==="top")===clr.top&&p.seat.x>=clr.x0&&p.seat.x<=clr.x1);
  const hid=[],on=[];for(const [id,u] of R3.units){const p=g.ps.find(q=>q.id===id);if(!u.hold.visible)continue;if(!(p&&p.state==="seated"&&p!==F.p&&!p.lie&&!inClr(p))){u.hold.visible=false;hid.push(u.hold);continue;}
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
