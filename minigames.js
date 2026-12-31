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
/* 2026-12-31 자리에서 하는 놀이 다섯의 소품 (시안 fun_mock3.js·fun_mock4.js 그대로) */
function sit(n,a,b,m,rot,lift){x.save();x.translate(a,b-.5*m-(lift||0));x.rotate(rot||0);spr(n,0,.5*m,m);x.restore();}
function spiky(a,b,w,h2,n,c,sw){x.beginPath();for(let i=0;i<n*2;i++){const q=i/(n*2)*TAU,k=i%2?.8:1.12;x.lineTo(a+Math.cos(q)*w*k,b+Math.sin(q)*h2*k);}x.closePath();x.fillStyle=c;x.fill();x.lineWidth=sw||5;x.strokeStyle=I;x.stroke();}
function arrow(a,b,d,c,k){x.save();x.translate(a,b);x.rotate(d);x.scale(k||1,k||1);x.fillStyle=c||Y;x.strokeStyle=I;x.lineWidth=5;x.lineJoin="round";x.beginPath();x.moveTo(-34,-12);x.lineTo(6,-12);x.lineTo(6,-30);x.lineTo(40,0);x.lineTo(6,30);x.lineTo(6,12);x.lineTo(-34,12);x.closePath();x.stroke();x.fill();x.restore();}
function bum(a,b,r,c,sq){sq=sq||0;x.fillStyle=c;x.strokeStyle=I;x.lineWidth=8;for(const d of[-1,1]){x.beginPath();x.ellipse(a+d*r*.56*(1-sq*.2),b,r*.66*(1-sq*.16),r*.72*(1+sq*.14),d*.1,0,TAU);x.fill();x.stroke();}x.save();x.beginPath();x.ellipse(a,b-r*.3,r*.9,r*.5,0,0,TAU);x.clip();x.fillStyle=c;x.fillRect(a-r*1.3,b-r*1.2,r*2.6,r*.98);x.restore();x.lineWidth=7;x.beginPath();x.moveTo(a,b-r*.24);x.quadraticCurveTo(a+3,b+r*.2,a,b+r*.52);x.stroke();}
function cupUp(a,b){x.save();x.translate(a,b);x.lineJoin="round";x.strokeStyle=I;x.lineWidth=6;x.fillStyle="#fff";x.beginPath();x.moveTo(-28,-44);x.lineTo(28,-44);x.lineTo(20,36);x.lineTo(-20,36);x.closePath();x.fill();x.stroke();x.fillStyle="#2fb36a";x.fillRect(-23,-18,46,26);x.fillStyle="#8a5a2b";rr(-32,-56,64,14,6);x.fill();x.stroke();x.restore();}
function cupLie(a,b,r){x.save();x.translate(a,b);x.rotate(Math.PI/2+Math.sin(r)*.5);x.lineJoin="round";x.strokeStyle=I;x.lineWidth=6;x.fillStyle="#fff";x.beginPath();x.moveTo(-26,-38);x.lineTo(26,-38);x.lineTo(19,36);x.lineTo(-19,36);x.closePath();x.fill();x.stroke();x.fillStyle="#2fb36a";x.fillRect(-21,-14,42,24);x.fillStyle="#6b3f1a";x.beginPath();x.ellipse(0,-38,26,9,0,0,TAU);x.fill();x.stroke();x.restore();}
function bowl(a,b,sl){x.save();x.translate(a,b);x.lineJoin="round";x.fillStyle="#e5484d";x.strokeStyle=I;x.lineWidth=6;x.beginPath();x.moveTo(-58,-6);x.lineTo(58,-6);x.lineTo(40,52);x.lineTo(-40,52);x.closePath();x.fill();x.stroke();x.fillStyle="#fff";x.font="900 24px sans-serif";x.textAlign="center";x.fillText("컵라면",0,34);x.fillStyle="#d8621e";x.beginPath();x.ellipse(0,-8,58,15,0,0,TAU);x.fill();x.stroke();for(let i=0;i<3;i++)cloud(-30+i*30+Math.sin(T*3+i)*8,-46-((T*40+i*20)%40),9,.6);x.restore();}
const DC=document.createElement("canvas");DC.width=144;DC.height=68;   // 얼룩 그림 (구석구석 닦기)
const ax=()=>(MK.KeyD?1:0)-(MK.KeyA?1:0),ay=()=>(MK.KeyS?1:0)-(MK.KeyW?1:0),DIR={KeyA:"a",KeyD:"d",KeyS:"s",KeyW:"w"},DN={a:"A",d:"D",s:"S",w:"W"};
const RAIN_P=[["나만 따라오는 국물","c"],["빈틈 찾기 소나기","g"],["면발 채찍 연타","w"]];   // 국물 폭우의 패턴 (12-27, 기획자가 아직 안 정함). 빼려면 여기서 하나를 지움
const tall=()=>CF&&CF.p&&lookOf(CF.p).o.h||1;   // 그 승객의 키 (매달린 손이 봉에 닿게)

/* ---------- 놀이 (시안 fun_mock.js 그대로. 바꾼 곳: end()의 값 칸은 실제로 적용된 값(index.html mpOut), 승객 이름표는 그 승객의 이름, 판매원의 팔 색은 그 승객의 소매 색, 좌석에 누운 승객은 좌석 위에) ---------- */
const kA={k:"A",c:"KeyA"},kD={k:"D",c:"KeyD"},kS={k:"S",c:"KeyS"},kSp={k:"Space",c:"Space"},kW={k:"W",c:"KeyW"},kE={k:"E",c:"KeyE"};
function end(ok,msg,sub,why){if(!CF||CF.ph!=="play")return;FX.length=0;mpOut(CG,CF,ok,msg,sub,why||(ok?"ok":"bad"));(ok?SFX.ok:SFX.bad)();}   // 결과: 값은 그 승객의 지금 값 (index.html)
const who=()=>CF&&CF.k==="sumo"?"맞수":CF&&typeof fbNm==="function"?fbNm(CF.t0)||"":"";
/* 2026-12-31 서서 하는 놀이 다섯 (시안 fun_mock4.js·fun_mock6.js 그대로): 패턴 [이름, 값]. 빼려면 그 묶음을 지운다 */
const RIDE_P=[["지그재그","z"],["두 줄 막힘","t"],["끼어들기","m"]];   // 자전거 내보내기
const CROSS_P=[["줄마다 엇갈려","z"],["한쪽으로 우르르","o"],["밀려왔다 밀려가는 물결","w"]];   // 승객 건너기
const ROPE_P=[["통화하다 휙 돌아서기","t"],["끈이 흘러내리는 가방","s"],["멈췄다 몰아치기","b"]];   // 가방 줄넘기 (12-28)
const LOOK_P=[["졸졸 따라오다 와락","c"],["불쑥불쑥 두더지","m"],["골키퍼처럼 막아서기","k"]];   // 딴 데 보기 (12-29)
const SUMO_P=[["힘 모아 한 방","h"],["따닥따닥 연타","r"],["밀다가 쏙 빼기","p"]];   // 엉덩이 스모 (12-30)
/* 2026-12-31 퇴치 놀이 넷의 패턴 (시안 fun_mock6.js). 한 줄에서 빼고 넣음 */
const SHUSH_P=[["차례대로","r"],["갔다가 되돌아오기","b"],["두 명씩 빠르게","p"]];   // 다 같이 쉿!
const PLUG_P=[["왔다 갔다","h"],["빙빙","o"],["8자 그리기","8"],["덜컹덜컹","j"]];   // 이어폰 꽂기
const BAG_P=[["한 방향으로 묵직하게","1"],["한 번 돌아섬","2"],["두 번 돌아섬","3"]];   // 가방 앞으로
const REPORT_P=[["힐끔힐끔","q"],["빤히 한참","l"],["보는 척만","f"]];   // 몰래 신고하기
const LK={KeyW:"W",KeyA:"A",KeyS:"S",KeyD:"D"},LC={W:"KeyW",A:"KeyA",S:"KeyS",D:"KeyD"};
function cap(s,a,b,z,on,dim){x.save();x.globalAlpha=dim?.45:1;x.fillStyle=on?Y:"#fff";x.strokeStyle=I;x.lineWidth=4;rr(a-z,b-z,z*2,z*2,z*.32);x.fill();x.stroke();t(s,a,b+z*.42,z*1.2,I,{w:900});x.restore();}   // 글자판 한 칸
const LOOK={v:[.8,1,1.1],n:[5,6,7],see:.42};   // 딴 데 보기의 값 셋 (단계마다): v 쫓아오는 빠르기, n 볼 것의 수, see 하나를 보는 데 걸리는 시간(초)
function bpLose(n){const s=CG&&CG.stick,r=typeof bumpDmg==="function"?bumpDmg()/3:1;return Math.round(Math.max(0,Math.min(STICK.bpDmg*r,STICK.bpCap*r-(s&&s.lost||0)-STICK.bpDmg*r*(n-1))));}   // 가방 줄넘기의 n번째 맞음에 잃는 체력 (index.html ropeHurt와 같은 값)
function bike(a,b,k,roll){x.save();x.translate(a,b);x.scale(k,k);x.lineCap="round";x.lineJoin="round";for(const w of[-78,78]){x.lineWidth=12;x.strokeStyle=I;x.beginPath();x.arc(w,-52,48,0,TAU);x.stroke();x.lineWidth=3;x.strokeStyle="#8b949c";for(let i=0;i<4;i++){const q=roll+i*TAU/8;x.beginPath();x.moveTo(w-Math.cos(q)*42,-52-Math.sin(q)*42);x.lineTo(w+Math.cos(q)*42,-52+Math.sin(q)*42);x.stroke();}}for(const [lw,c] of[[20,I],[11,"#2fb36a"]]){x.lineWidth=lw;x.strokeStyle=c;x.beginPath();x.moveTo(-78,-52);x.lineTo(-26,-120);x.lineTo(6,-52);x.lineTo(56,-124);x.lineTo(-26,-120);x.moveTo(-78,-52);x.lineTo(6,-52);x.moveTo(78,-52);x.lineTo(50,-150);x.stroke();}x.lineWidth=12;x.strokeStyle=I;x.beginPath();x.moveTo(50,-150);x.lineTo(84,-158);x.moveTo(-44,-130);x.lineTo(-8,-130);x.stroke();x.restore();}   // 자전거 (자전거 내보내기의 결과)
const EY=document.createElement("canvas");EY.width=W;EY.height=H;   // 딴 데 보기의 어두운 칸 (보는 곳만 뚫림)
function thing(a,b,k,n){x.save();x.translate(a,b);x.lineJoin="round";x.strokeStyle=I;x.lineWidth=6;if(k===0||k===1||k===3){x.fillStyle=["#fff","#ffd9e6","","#bfe6ff"][k];rr(-84,-54,168,108,10);x.fill();x.stroke();if(k===0){x.strokeStyle="#2fb36a";x.lineWidth=13;x.beginPath();x.ellipse(0,0,54,30,0,0,TAU);x.stroke();for(let i=0;i<8;i++){x.fillStyle="#fff";x.beginPath();x.arc(Math.cos(i*TAU/8)*54,Math.sin(i*TAU/8)*30,7,0,TAU);x.fill();x.lineWidth=3;x.strokeStyle=I;x.stroke();}}else if(k===1){t("월요병엔",0,-8,30,"#c02a5c",{w:900});t("착석",0,34,40,"#c02a5c",{w:900});}else{x.fillStyle="#4a90d9";x.fillRect(-81,10,162,41);x.fillStyle="#8fa0bd";for(const [q,w2,h2] of[[-66,26,40],[-30,20,62],[2,34,34],[48,22,52]])x.fillRect(q,10-h2,w2,h2);}}
 else if(k===2){x.fillStyle="#15151c";rr(-38,-66,76,132,14);x.fill();x.stroke();x.fillStyle="#9fd8ff";x.fillRect(-29,-54,58,100);t("ㅋㅋ",0,4,28,I,{w:900});}
 else if(k===4){for(const d of[-1,1]){x.fillStyle="#5a3d2b";x.beginPath();x.ellipse(d*38,8,30,52,d*.12,0,TAU);x.fill();x.stroke();x.fillStyle="#fff";x.fillRect(d*38-14,-14,28,6);x.fillRect(d*38-14,0,28,6);}}
 else{x.fillStyle="#fff";rr(-50,-60,100,120,14);x.fill();x.stroke();x.fillStyle="#e5484d";x.beginPath();x.arc(0,-4,32,0,TAU);x.fill();x.stroke();t("비상",0,50,20,I,{w:900});}x.restore();}   // 볼 것 여섯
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
 res(ok){if(ok){joy(400);spr("puf",860,560+Math.abs(Math.sin(T*12))*-10,300,{rot:Math.sin(T*24)*.04});for(let i=0;i<3;i++)tag("하하",[700,1040,1060][i],[260,250,360][i]+Math.sin(T*12+i*2)*10,"#fff",[34,42,30][i]);bub("항복! 내릴게요, 내릴게요!",860,130,{z:30});}else{spr("oops",400,650,300,{rot:-.35});for(let i=0;i<4;i++)star(400+Math.cos(T*3+i*1.6)*110,170+Math.sin(T*3+i*1.6)*36,20);spr("pu1",870,650,300);bub("간지럼 안 탑니다! 스물!",880,86,{z:30});}}},
/* 2026-12-31 자리에서 하는 놀이 다섯 (11의 4장, 12의 3·5장. 시안 fun_mock3.js·fun_mock4.js·fun_mock6.js 그대로, 준비물은 뒤 묶음) */
nod:{name:"줄줄이 졸기",say:"누가 안 자는지 한 명씩 살핀다",cmd:"같이 졸아라!",keys:[kA,kD,{t:"옆으로"},kS,{t:"푹"},kW,{t:"뒤로"}],N:12,
 X:j=>104+j*148,L:["sl2","sl0","sl3","sl1","sl4","slm","sl0"],
 start(g){g.mx=3;g.w=[];g.N=lv(g,[9,12,15]);const P=pat(g,"nod",[["제멋대로 졸기","r"],["양옆으로 출렁","z"],["둘씩 짝지어","p"]]),k=lv(g,[1.16,1,.9]);let s=.5,l=null,l2=null;for(let i=0;i<g.N;i++){let d;if(P==="p"&&i%2)d=l;else if(P==="z"&&i%4<3)d=i%2?"d":"a";else do d=pick(["a","d","s","w"]);while(d===l&&(i<4||d===l2||P==="p"));l2=l;l=d;const p=(.33-.0125*Math.min(i,12))*k;g.w.push({s,p,d,T:s+5*p,st:0});s+=Math.max(.62,1.5-.095*i)*k;}g.bad=0;g.mp=null;g.mt=9;g.e=9;},
 key(g,c){const d=DIR[c];if(!d)return;g.mp=d;g.mt=0;SFX.step();let b=null;for(const w of g.w)if(!w.st&&Math.abs(g.t-w.T)<.3&&(!b||Math.abs(g.t-w.T)<Math.abs(g.t-b.T)))b=w;if(!b)return;if(b.d===d){b.st=1;pop(pick(["꾸벅","쿨…","음냐"]),this.X(5),210,GR,38);}else{b.st=2;this.miss(g,"반대로 졸았다");}},
 miss(g,s){g.bad++;g.e=0;SFX.bad();pop(s,this.X(5),210,RD,34);if(g.bad>=g.mx)end(0,"혼자만 안 졸았다!","어르신과 눈이 마주쳤다");},
 tick(g,dt){g.mt+=dt;g.e+=dt;for(const w of g.w)if(!w.st&&g.t>w.T+.3){w.st=2;this.miss(g,"안 졸았다");if(CF.ph!=="play")return;}const z=g.w[g.w.length-1];if(z.st&&g.t>z.T+.75)return end(1,"다 같이 푹 잤다!","어르신이 혀를 차며 갔다");},
 pose(g,j){if(j===5)return g.mt<.32?g.mp:null;for(const w of g.w){const u=g.t-(w.s+j*w.p);if(u>=0&&u<Math.max(.26,w.p*.95)&&(j<5||w.st===1))return w.d;}return null;},
 draw(g){bg(.05);x.fillStyle="#7fb6ea";x.fillRect(0,468,W,170);x.fillStyle="#a5d8ff";x.fillRect(0,452,W,34);x.fillStyle=I;x.fillRect(0,448,W,5);x.fillStyle="rgba(255,240,150,.34)";x.beginPath();x.ellipse(this.X(5),590,92,34,0,0,TAU);x.fill();
  for(let j=0;j<7;j++){const d=this.pose(g,j),n=this.L[j],a=this.X(j);sit(n+(d==="s"?"f":d==="w"?"b":"n"),a,618+(d==="s"?6:0),262,(d==="a"?-.42:d==="d"?.42:0)+Math.sin(T*2+j)*.012);if(d&&j<5)tag("꾸벅",a+(d==="a"?-34:d==="d"?34:0),182,"#fff",24);}
  let nx=null;for(const w of g.w)if(!w.st&&g.t>w.s&&(!nx||w.T<nx.T))nx=w;const a=this.X(5);pill("나",a,g.mt<.32?150:166,1);
  if(nx&&g.w.indexOf(nx)<3){const u=cl((g.t-nx.s)/(nx.T-nx.s),0,1);x.lineWidth=7;x.strokeStyle="#fff";x.beginPath();x.arc(a,250,30+(1-u)*70,0,TAU);x.stroke();key(DN[nx.d],a-24,226,u>.9,26);}
  const s=cl(g.bad/g.mx,0,1),lk=g.e<1.1;spr(lk?"eld1":"eld0",1186-s*24+(lk?Math.sin(T*40)*3:0),646,300);if(lk)bub(pickN(["음?!","거기 자네!","안 자지?"],g.bad),1150,96,{z:26,d:30});else tag("흐음…",1180,150,"#fff",26);
  lives(g.mx-g.bad,g.mx);box(this,g.w.filter(w=>w.st).length/g.N,"#7be0a4","옆에서 오는 대로");},
 res(ok){if(ok){for(let j=0;j<4;j++){const u=(T*1.6+j*.25)%2;sit(["sl2","sl3","slm","sl4"][j]+(u<.5?"b":"n"),190+j*170,640,270,Math.sin(T*2.2+j*.8)*.16);tag("Z",230+j*170+Math.sin(T*3+j)*8,150-((T*40+j*30)%60),"#fff",38);}spr("eld3",1010,650,300,{rot:Math.sin(T*6)*.02});bub("다들 고생이 많구먼…",1000,120,{z:26});}else{sit("sl2n",170,640,280,.1);sit("sl3f",330,640,280,0);sit("wake",560,640,290,Math.sin(T*34)*.03);spr("eld2",920,650,340);bub("자네만 안 졸잖아!!!",900,110,{z:34});}}},
rub:{name:"구석구석 닦기",say:"커피가 쏟아져 있다. 누가 앉으려 한다",cmd:"문질러라!",keys:[kW,kA,kS,kD,{t:"또는 마우스로 문지르기"}],lim:13,GW:144,GH:68,X0:280,Y0:236,C:5,
 start(g){g.D=new Float32Array(this.GW*this.GH);g.sum=0;g.x=640;g.y=430;g.vx=g.vy=0;g.r=58;g.ax=g.x;g.ay=g.y;g.mm=0;g.cup=null;g.cn=0;g.up=0;g.lim=lv(g,[15,13,11.5]);g.cm=lv(g,[1,2,3]);const P=pat(g,"rub",[["커피 웅덩이","p"],["점점이 튄 커피","d"],["길게 흐른 커피","l"]]);if(P==="p"){for(const [a,b,r] of[[150,110,74],[rnd(300,420),rnd(200,250),80],[570,rnd(90,150),70],[rnd(440,520),285,46],[rnd(210,260),285,44]])this.spill(g,a,b,r,1);}else if(P==="d"){for(let i=0;i<13;i++)this.spill(g,70+(i%5)*145+rnd(-34,34),60+(i/5|0)*108+rnd(-26,26),rnd(26,40),1);}else{const u=rnd(0,6);for(let i=0;i<22;i++)this.spill(g,40+i*31,170+Math.sin(i*.42+u)*104,30,1);}for(let i=0;i<7;i++)this.spill(g,rnd(40,680),rnd(30,310),rnd(12,24),1);g.sum=this.left(g);g.f=0;},
 spill(g,a,b,r,k){const C=this.C;for(let j=0;j<this.GH;j++)for(let i=0;i<this.GW;i++){const X=i*C+C/2,Q=j*C+C/2,q=Math.atan2(Q-b,X-a),d=Math.hypot(X-a,Q-b),e=r*(1+.17*Math.sin(q*3+a)+.1*Math.sin(q*5+b));if(d<e)g.D[j*this.GW+i]=Math.max(g.D[j*this.GW+i],k*(d<e*.55?1.7:1));}},
 left(g){let s=0;for(const v of g.D)s+=v>.08?1:0;return s;},key(){},
 mouse(g,dx,dy){if(MK.KeyA||MK.KeyD||MK.KeyW||MK.KeyS)return;g.ax=cl(g.ax+dx,290,990);g.ay=cl(g.ay+dy,244,572);g.mm=.5;},   // 마우스를 움직인 만큼 손이 따라감 (시안의 커서 자리 대신. 빠르기는 시안과 같은 1500)
 tick(g,dt){let a=ax(),b=ay();const q=Math.hypot(a,b)||1;g.vx+=(a/q*760-g.vx)*Math.min(1,dt*13);g.vy+=(b/q*620-g.vy)*Math.min(1,dt*13);let dx=g.vx*dt,dy=g.vy*dt;if(a||b)g.mm=0;if(!a&&!b&&(g.mm-=dt)>0){const ex=g.ax-g.x,ey=g.ay-g.y,l=Math.hypot(ex,ey),s=Math.min(l,1500*dt);if(l>1){dx=ex/l*s;dy=ey/l*s;}}
  const ox=g.x,oy=g.y;g.x=cl(g.x+dx,290,990);g.y=cl(g.y+dy,244,572);if(!(g.mm>0)){g.ax=g.x;g.ay=g.y;}const mv=Math.hypot(g.x-ox,g.y-oy),C=this.C;g.w=(g.w||0)+mv;if(g.w>150){g.w=0;pop(pick(["쓱","싹","뽀득"]),g.x+rnd(-30,30),g.y-60,"#fff",30);SFX.step();}
  if(mv>.5){const n=Math.ceil(mv/14);for(let k=1;k<=n;k++){const X=ox+(g.x-ox)*k/n-this.X0,Q=oy+(g.y-oy)*k/n-this.Y0,dec=mv/n/g.r*1.2;for(let j=Math.max(0,(Q-g.r)/C|0);j<Math.min(this.GH,(Q+g.r)/C+1);j++)for(let i=Math.max(0,(X-g.r)/C|0);i<Math.min(this.GW,(X+g.r)/C+1);i++){const d=Math.hypot(i*C+C/2-X,j*C+C/2-Q);if(d<g.r){const e=j*this.GW+i;if(g.D[e]>0)g.D[e]-=dec;}}}}
  if(!g.cup&&g.cn<g.cm&&g.t>[2.1,5.6,8.4][g.cn]){g.cn++;const d=pick([-1,1]);g.cup={x:d>0?300:980,y:rnd(320,520),v:d*rnd(150,190),r:0,t:0};SFX.tick();pop("덜컹!",640,220,"#fff",46);shake=.2;}
  if(g.cup){const c=g.cup;c.t+=dt;c.x+=c.v*dt;c.y+=Math.sin(c.t*3)*60*dt;c.r+=c.v*dt*.03;this.spill(g,c.x-this.X0,c.y-this.Y0,20,1);if(Math.hypot(c.x-g.x,c.y-g.y)<g.r*.55+30){g.cup=null;g.up=1;pop("컵을 세웠다!",c.x,c.y-70,GR,38);SFX.pop();}else if(c.x<270||c.x>1010)g.cup=null;}
  g.n=this.left(g);if(g.n<g.sum*.03)return end(1,"반짝반짝!","내가 먼저 앉았다");if(g.t>g.lim)return end(0,"철퍽!","남은 얼룩이 다 튀었다");},
 draw(g){bg(.45);const X=this.X0,Q=this.Y0,w=this.GW*this.C,hh=this.GH*this.C;x.fillStyle=I;rr(X-24,Q-24,w+48,hh+48,46);x.fill();x.fillStyle="#7fb6ea";rr(X-16,Q-16,w+32,hh+32,40);x.fill();x.fillStyle="#a5d8ff";rr(X,Q,w,hh,30);x.fill();x.strokeStyle="rgba(29,35,32,.16)";x.lineWidth=4;for(const a of[.333,.666]){x.beginPath();x.moveTo(X+w*a,Q+8);x.lineTo(X+w*a,Q+hh-8);x.stroke();}
  const c=DC.getContext("2d"),im=c.createImageData(this.GW,this.GH);for(let i=0;i<g.D.length;i++){const v=g.D[i];if(v>.08){im.data[i*4]=v>1?92:128;im.data[i*4+1]=v>1?54:82;im.data[i*4+2]=v>1?24:38;im.data[i*4+3]=255*cl(v*.95,0,.95);}}c.putImageData(im,0,0);x.save();rr(X,Q,w,hh,30);x.clip();x.imageSmoothingEnabled=true;x.drawImage(DC,X,Q,w,hh);x.restore();
  const f=cl(g.t/g.lim,0,1),by=-150+300*f*f+Math.sin(T*5)*6;x.fillStyle="rgba(20,24,40,"+(.08+.3*f)+")";x.beginPath();x.ellipse(640,406,150+170*f,60+70*f,0,0,TAU);x.fill();
  if(g.up)cupUp(1040,300);if(g.cup)cupLie(g.cup.x,g.cup.y,g.cup.r);
  arm(640,770,g.x,g.y+26,meCol().arm,78);x.fillStyle="#dfeafa";x.strokeStyle=I;x.lineWidth=5;x.save();x.translate(g.x,g.y);x.rotate(cl(g.vx/2600,-.3,.3));rr(-g.r*.95,-g.r*.62,g.r*1.9,g.r*1.24,16);x.fill();x.stroke();x.restore();mitt(g.x,g.y+4,1.25,meCol().hand);
  x.save();x.translate(0,by);x.fillStyle="#4a4f8a";x.strokeStyle=I;x.lineWidth=8;x.fillRect(480,-260,320,330);x.strokeRect(480,-260,320,330);bum(640,90,180,"#4a4f8a");x.restore();if(f>.12)bub(f>.7?"앉는다~!":"어이구, 자리 났네~",930,112+f*40,{z:26,d:-120,dx:-40});
  box(this,1-(g.n==null?g.sum:g.n)/g.sum,"#7be0a4","닦은 만큼");clock(1-f);},
 res(ok){if(ok){joy(400);x.fillStyle="#a5d8ff";x.strokeStyle=I;x.lineWidth=8;rr(620,430,480,150,30);x.fill();x.stroke();for(let i=0;i<5;i++)star(680+i*90,470+(i%2)*60,14+10*Math.sin(T*6+i));bub("어라, 벌써 임자가…",860,250,{z:28});}else{spr("sad",300,650,300);x.fillStyle="#a5d8ff";x.strokeStyle=I;x.lineWidth=8;rr(520,470,560,130,30);x.fill();x.stroke();const s=Math.abs(Math.sin(T*9))*10;for(let i=0;i<9;i++){x.fillStyle="#80522a";x.beginPath();x.ellipse(800+Math.cos(i*.7)*(230+s*2),500-Math.abs(Math.sin(i*1.3))*120,18,13,i,0,TAU);x.fill();x.stroke();}x.fillStyle="#4a4f8a";x.fillRect(690,60,220,240);x.strokeRect(690,60,220,240);bum(800,390+s,170,"#4a4f8a",.4);bub("뭐, 뭐야! 축축해!!",960,150,{z:32,d:-80});}}},
words:{name:"욕은 막고 사과는 보내고",say:"사과가 다섯 번 건너가면 화해한다",cmd:"말을 가려라!",keys:[kA,{t:"왼쪽 막기"},kD,{t:"오른쪽 막기"}],lim:26,N:5,
 BD:["야!!","뭐요?!","밀었잖아!","어딜 봐!","#@!%","미안하면 다냐!","너 몇 살이야!","비켜!"],GD:["죄송해요…","제가 좀…","미안합니다","제 탓이에요","괜찮으세요?"],
 start(g){g.N=lv(g,[4,5,6]);this.say="사과가 "+lv(g,["네","다섯","여섯"])+" 번 건너가면 화해한다";g.vk=lv(g,[.86,1,1.14]);g.fk=lv(g,[0,.45,.6]);g.P=pat(g,"words",[["서로 제멋대로","r"],["한쪽이 몰아붙임","b"],["주거니 받거니","z"]]);g.bs=pick([-1,1]);g.B=[];g.ok=0;g.rage=0;g.nx=.4;g.n=0;g.side=0;g.fl=[9,9];g.lk=[0,0];g.lg=0;},
 key(g,c){if(c==="KeyA")g.side=-1;else if(c==="KeyD")g.side=1;},
 tick(g,dt){for(let i=0;i<2;i++){g.fl[i]+=dt;}if(g.side===-1&&!MK.KeyA)g.side=MK.KeyD?1:0;if(g.side===1&&!MK.KeyD)g.side=MK.KeyA?-1:0;if(!g.side)g.side=MK.KeyA?-1:MK.KeyD?1:0;
  g.nx-=dt;if(g.nx<=0){const sp=Math.min(1,g.n/14),v=(370+250*sp)*g.vk,good=g.n>1&&(g.lg>=2||Math.random()<.42)&&g.lg>-1;let d=g.P==="z"?(g.n%2?1:-1):g.P==="b"?(Math.random()<.78?g.bs:-g.bs):pick([-1,1]);if(g.P==="b"&&g.n%7===6)g.bs*=-1;const l=g.B[g.B.length-1];g.lg=good?0:g.lg+1;const o={d,good,v:v*rnd(.92,1.1),x:d<0?250:1030,y:250+rnd(-26,70),s:good?pick(this.GD):pick(this.BD),r:rnd(-.08,.08)};if(l&&l.d!==d&&l.good===o.good&&!good&&Math.abs((640-Math.abs(o.x-640))/o.v-(Math.abs(l.x-640))/l.v)<.3)o.d=d,o.v*=.8;if(good&&g.n>6&&Math.random()<g.fk){o.fp=1;o.s="죄송한데…";o.v*=.82;}g.B.push(o);g.fl[d<0?0:1]=0;g.lk[d<0?0:1]=good?1:0;g.n++;g.nx=rnd(.88,1.05)-.42*sp;good?beep(620,.1,"triangle",.07,820):beep(200,.12,"sawtooth",.05,130);}
  for(let i=g.B.length-1;i>=0;i--){const b=g.B[i],o=b.x;b.x-=b.d*b.v*dt;if(b.fp&&Math.abs(b.x-640)<310){b.fp=0;b.good=false;b.s="네가 먼저 쳤잖아!";pop("돌변!",b.x,b.y-60,RD,36);SFX.tick();}const gate=640+b.d*120;if((o-gate)*(b.x-gate)<=0&&!b.p){b.p=1;if(g.side===b.d){if(b.good){pop("앗, 사과였는데!",gate,170,RD,34);SFX.bad();b.dead=1;}else{pop(pick(["탁!","철벽!","막았다!"]),gate,190,GR,44);SFX.pop();b.dead=1;shake=.08;}}}
   if(!b.dead&&(b.d<0&&b.x>1030||b.d>0&&b.x<250)){b.dead=1;if(b.good){g.ok++;pop("훈훈",b.x,180,GR,46);SFX.yum();if(g.ok>=g.N)return end(1,"극적으로 화해했다!","둘이 어깨동무하고 내렸다");}else{g.rage++;pop("발끈!",b.x,180,RD,50);SFX.bang();shake=.3;if(g.rage>=3)return end(0,"싸움에 휘말렸다!","욕이 세 번이나 건너갔다");}}
   if(b.dead)g.B.splice(i,1);}
  if(g.t>this.lim)return end(0,"싸움에 휘말렸다!","끝내 화해하지 못했다");},
 draw(g){bg(.12);const q=Math.floor(T*5)%2,a=g.rage/3,jx=Math.sin(T*40)*a*5;spr(g.lk[0]&&g.fl[0]<.6?"fa2":g.fl[0]<.4?"fa1":"fa"+(a>.4?q:0),150+a*70+jx,668,315);spr(g.lk[1]&&g.fl[1]<.6?"fb2":g.fl[1]<.4?"fb1":"fb"+(a>.4?1-q:0),1130-a*70-jx,668,315);if(a>.2)for(const s of[-1,1])for(let i=0;i<3;i++)cloud(640+s*(490-a*70)+Math.sin(T*3+i)*30,110-((T*70+i*40)%80),16,.7*a);
  spr(g.side?"mblk":"mblk0",640,676,315,{flip:g.side<0});pill("나",640,118,1);
  for(const b of g.B){F_(26,900);const w=x.measureText(b.s).width/2+26;if(b.good){x.fillStyle="#d8f7e2";x.strokeStyle=I;x.lineWidth=5;rr(b.x-w,b.y-30,w*2,60,30);x.fill();x.stroke();t(b.s,b.x,b.y+10,26,"#1a7f47",{w:900});heart(b.x+w-4,b.y-30,1,"#ff8fa3");}else{x.save();x.translate(b.x,b.y);x.rotate(b.r+Math.sin(T*30)*.03);spiky(0,0,w*1.12,44,11,"#ff5a5f");t(b.s,0,10,26,"#fff",{w:900,st:6});x.restore();}}
  for(const s of[-1,1])if(g.side===s){x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=8;x.beginPath();x.arc(640+s*70,300,130,s>0?-.7:Math.PI-.7,s>0?.7:Math.PI+.7);x.stroke();}
  lives(3-g.rage,3);box(this,g.ok/g.N,"#7be0a4","건너간 사과 "+g.ok+" / "+g.N);},
 res(ok){if(ok){spr("fa2",440,650,300,{rot:.06});spr("fb2",620,650,300,{rot:-.06});heart(530,150+Math.sin(T*5)*10,3,"#ff5a6e");joy(960);bub("형님이라고 불러도 됩니까!",470,80,{z:26});}else{for(let i=0;i<7;i++)cloud(640+Math.cos(T*3+i)*170,400+Math.sin(T*4+i*2)*90,80,.95,"#e9e4d8");spr("oops",640,560,240,{rot:T*2});for(let i=0;i<5;i++)star(640+Math.cos(T*2+i*1.3)*260,380+Math.sin(T*2+i*1.3)*150,26);bub("#@!!",420,170,{z:34,nt:1});bub("@#%!",880,180,{z:34,nt:1});}}},
rain:{name:"국물 폭우",say:"덜컹거릴 때마다 라면 국물이 솟구친다",cmd:"옷을 지켜라!",keys:[kA,kD,{t:"달리기"},kS,{t:"면발은 숙이기"}],lim:12.6,
 SAY:{c:"달리는 쪽으로 따라온다. 앞질러 떨어지기도 한다",g:"한꺼번에 쏟아진다. 빈 곳은 한 군데뿐",w:"면발이 양쪽에서 연달아 날아온다"},
 /* 나오는 것: d 나를 겨눔 · l 달리는 앞을 겨눔 · f 한 군데만 비우고 쏟아짐 · a 정한 자리 · w 면발 */
 start(g){g.x=640;g.v=0;g.hit=0;g.mx=3;g.inv=0;g.D=[];g.W=[];g.f=1;g.L=[];g.i=0;const P=g.P=pat(g,"rain",RAIN_P);this.say=this.SAY[P];
  const d2=pick([-1,1]),one=(s,o,d)=>g.L.push([s,"d",o||0,d||.95]),chase=(s,n,e)=>{for(let i=0;i<n;i++)one(s+i*e);},ahead=s=>g.L.push([s,"l",0,.95]),fan=s=>g.L.push([s,"f",0,1.1]),whip=(s,d)=>g.L.push([s,"w",d]),sweep=(s,d)=>{for(let i=0;i<8;i++)g.L.push([s+i*.13,"a",d>0?120+i*120:1160-i*120,.95]);};
  if(P==="c"){chase(.5,4,.42);ahead(2.5);ahead(3.1);whip(3.9,d2);chase(5,5,.36);ahead(7);one(7.6,-130);one(7.6,130);whip(8.2,-d2);chase(9.2,5,.33);ahead(11.1);}
  else if(P==="g"){fan(.5);one(1.8);fan(2.4);one(3.7);whip(4.1,d2);fan(5.5);fan(6.9);one(8.1);sweep(8.5,d2);fan(10.3);}
  else{whip(.5,d2);whip(1.25,-d2);one(2.3);one(2.65);whip(3.3,-d2);whip(3.95,d2);whip(4.6,-d2);one(5.8);one(5.8,120);one(6.5);whip(6.95,d2);one(8);whip(8.45,-d2);whip(9.1,d2);one(10.2);one(10.55);one(10.9);}
  const k=lv(g,[1.16,1,.91]),q=lv(g,[1.12,1,1]);for(const e of g.L){e[0]*=k;if(e[1]!=="w")e[3]*=q;}g.lim=lv(g,[13.6,12.6,11.6]);g.L.sort((a,b)=>a[0]-b[0]);},
 /* 빈틈: 지금 자리에서 달려야 닿는 곳에 */
 gap(g){const c=[2,3,4,5].map(i=>[i,Math.abs(150+(i+.5)*140-g.x)]),o=c.filter(e=>e[1]>170&&e[1]<400);return pick(o.length?o:c.filter(e=>e[1]<400))[0];},
 key(){},ow(g,s){g.hit++;g.inv=.9;SFX.bad();shake=.25;pop(s,g.x,330,RD,48);if(g.hit>=g.mx)end(0,"옷이 라면이 됐다!","회사까지 국물 냄새가 따라온다");},
 tick(g,dt){g.inv-=dt;g.dk=!!MK.KeyS;const a=g.dk?0:ax();if(a)g.f=a;g.v+=(a*520-g.v)*Math.min(1,dt*14);g.x=cl(g.x+g.v*dt,110,1170);
  while(g.i<g.L.length&&g.L[g.i][0]<g.t){const e=g.L[g.i++],y=e[1];if(y==="w"){g.W.push({d:e[2],t:0});SFX.tick();continue;}const h2=y==="f"?this.gap(g):0,X=y==="f"?[0,1,2,3,4,5,6,7].filter(i=>i!==h2&&i!==h2+1).map(i=>150+i*140):[y==="d"?g.x+e[2]+g.v*.25:y==="l"?g.x+g.v*e[3]*.95:e[2]];
   for(const a2 of X)g.D.push({x0:640+rnd(-20,20),tx:cl(a2,110,1170),t:0,d:e[3],h:rnd(210,290),r:rnd(15,24)});g.sl=.25;SFX.step();}
  g.sl=(g.sl||0)-dt;for(const q of g.D){q.t+=dt;if(q.t>=q.d&&!q.p){q.p=1;if(Math.abs(q.tx-g.x)<q.r+30&&g.inv<=0){this.ow(g,"앗 뜨거!");if(CF.ph!=="play")return;}}}g.D=g.D.filter(q=>q.t<q.d+.3);
  for(const w of g.W){w.t+=dt;const u=w.t-.85;if(u>0&&u<.34){const a2=w.d>0?-60+u/.34*1400:1340-u/.34*1400;if(Math.abs(a2-g.x)<70&&!g.dk&&g.inv<=0){this.ow(g,"찰싹!");if(CF.ph!=="play")return;}}}g.W=g.W.filter(w=>w.t<1.25);
  if(g.t>g.lim)return end(1,"한 방울도… 거의 안 튀었다!","면치기의 달인에게서 살아남았다");},
 draw(g){bg(.16);const sl=g.sl>0,j=sl?Math.sin(T*40)*4:0;x.fillStyle="rgba(20,24,40,.22)";x.beginPath();x.ellipse(640,462,105,22,0,0,TAU);x.fill();spr(sl?"eat1":Math.floor(T*5)%2?"eat0":"eat1",640+j,470,262);bowl(640+j,278,sl);pill(who()||"음식 먹는 승객",640,66);tag(sl?"후루룩!!":"후룩…",800,170,"#fff",32);
  for(const q of g.D){const u=cl(q.t/q.d,0,1);x.save();x.lineWidth=5;x.strokeStyle=RR;x.fillStyle="rgba(229,72,77,"+(.12+.3*u)+")";x.beginPath();x.ellipse(q.tx,582,(q.r+26)*(.35+.65*u),15*(.35+.65*u),0,0,TAU);x.fill();x.stroke();x.restore();}
  const run=Math.abs(g.v)>60,b=584;x.save();if(g.inv>0&&Math.floor(T*14)%2)x.globalAlpha=.45;spr(g.dk?"mduck":run?(Math.floor(T*10)%2?"mrun":"mrunb"):"mblk0",g.x,b,g.dk?196:186,{flip:g.dk||run?g.f<0:false});x.restore();for(let i=0;i<g.hit;i++){x.fillStyle="#d8621e";x.beginPath();x.ellipse(g.x+[-14,16,2,-20,20][i],b-(g.dk?100:172)+[0,28,50,36,-6][i],13,10,i,0,TAU);x.fill();}pill("나",g.x,b-(g.dk?230:342),1);
  for(const q of g.D){const u=q.t/q.d;if(u<=1){const a=q.x0+(q.tx-q.x0)*u,c=266+(562-266)*u-Math.sin(u*Math.PI)*q.h;x.fillStyle="#d8621e";x.strokeStyle=I;x.lineWidth=4;x.beginPath();x.arc(a,c,q.r,0,TAU);x.fill();x.stroke();x.fillStyle="#ffb36b";x.beginPath();x.arc(a-q.r*.3,c-q.r*.3,q.r*.3,0,TAU);x.fill();}else{const v=(u-1)*q.d/.3;x.save();x.globalAlpha=1-v;x.fillStyle="#d8621e";for(let i=0;i<5;i++){x.beginPath();x.arc(q.tx+Math.cos(i*1.26)*50*v,578-Math.abs(Math.sin(i*1.26))*40*v,8,0,TAU);x.fill();}x.restore();}}
  for(const w of g.W){const u=w.t-.85,yy=b-250;if(u<0){x.save();x.globalAlpha=.35+.3*Math.sin(T*26);x.fillStyle=RR;x.fillRect(0,yy-26,W,52);x.restore();arrow(w.d>0?90:1190,yy,w.d>0?0:Math.PI,Y,1.4);tag("숙여!",w.d>0?230:1050,yy+14,"#fff",44);}else{const a=w.d>0?-60+u/.34*1400:1340-u/.34*1400;x.lineCap="round";for(let i=0;i<4;i++){for(const [w2,c] of[[16,I],[9,"#ffe08a"]]){x.lineWidth=w2;x.strokeStyle=c;x.beginPath();for(let k=0;k<=14;k++){const X=a-w.d*k*62,Q=yy+(i-1.5)*14+Math.sin(k*.9+T*20+i)*16;k?x.lineTo(X,Q):x.moveTo(X,Q);}x.stroke();}}}}
  lives(g.mx-g.hit,g.mx,1090);box(this,g.t/g.lim,"#4fb6ff","다 먹을 때까지");},
 res(ok){if(ok){joy(420);spr("eat1",860,640,310);bub("캬~ 잘 먹었다!",860,130,{z:30});}else{spr("sad",420,650,300);for(let i=0;i<9;i++){x.fillStyle="#d8621e";x.beginPath();x.ellipse(370+(i%3)*48,320+(i/3|0)*52,18,13,i,0,TAU);x.fill();}for(const s of[-1,1]){x.lineCap="round";for(const [w,c] of[[14,I],[8,"#ffe08a"]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(430,170);x.quadraticCurveTo(430+s*70,150,430+s*74,270);x.stroke();}}spr("eatlook",860,640,310);bub("어머, 국물 아까워라",860,120,{z:28});}}},
kimbap:{out:[570,300],name:"겉옷 김밥",say:"세 자리를 차지하고 잔다. 겉옷으로 돌돌 말아 한 자리로",cmd:"말아 버려라!",keys:[kD,{t:"누르고 말기"},kS,{t:"토닥토닥"},kSp,{t:"알람 끄기"}],
 start(g){g.lim=lv(g,[17,15,14.5]);g.p=0;g.a=.1;g.ro=0;g.c3=0;g.ev=[];g.al=null;g.an=0;g.tw=null;g.ps=9;g.hd=0;const l=g.lv||2,P=pat(g,"kimbap",[["알람이 울리는 날","al"],["안내 방송이 긴 날","an"],["잠꼬대가 심한 날","tw"]]);
  const at=[[3,8],[2.6,6.2,9.8],[2.2,4.8,7.4,10]][l-1];at.forEach((s,i)=>g.ev.push([s+rnd(-.3,.5),l===3&&i===2||l===2&&i===1&&Math.random()<.5?pick(["al","an","tw"].filter(q=>q!==P)):P]));},
 key(g,c){if(c==="Space"){if(g.al){g.al=null;pop("알람 끔!",330,170,GR,44);SFX.pop();}else{g.a+=.05;pop("톡?",330,220,"#fff",26);}}else if(c==="KeyS")SFX.step();},
 tick(g,dt){const s=!!MK.KeyS,d=!!MK.KeyD&&!s;g.dn=d;g.sn=s;
  while(g.ev.length&&g.ev[0][0]<g.t){const e=g.ev.shift()[1];if(e==="al")g.al={t:0};else if(e==="an"){g.an=2.8;beep(660,.25,"sine",.08);setTimeout(()=>beep(520,.4,"sine",.08),250);}else g.tw={t:0};}
  if(g.al){g.al.t+=dt;g.a+=dt*.13;if(Math.floor(g.al.t*7)!==Math.floor((g.al.t-dt)*7))beep(g.al.t*7%2<1?1200:950,.06,"square",.04);if(g.al.t>lv(g,[2,1.6,1.3])){g.al=null;g.a+=.4;pop("삐비비빅!!",330,170,RD,52);shake=.3;}}
  g.an-=dt;
  if(g.tw){const w=lv(g,[.95,.75,.62]),u=g.tw.t;g.tw.t+=dt;if(u<w&&g.tw.t>=w){if(d){g.p=Math.max(0,g.p-.16);g.a+=.24;pop("풀렸다!",700,250,RD,50);shake=.25;SFX.bad();g.tw.bad=1;}else if(s){g.a=Math.max(0,g.a-.12);pop("쓰담쓰담",700,250,GR,40);}}if(g.tw.t>w+.6)g.tw=null;}
  if(d){g.hd+=dt;const o=g.p;g.p+=dt*lv(g,[.118,.125,.132]);g.ro+=dt*8.5;g.a+=dt*lv(g,[.15,.19,.23])*(1+Math.min(g.hd,2)*.35)*(g.an>0?2.3:1);if(Math.floor(o*14)!==Math.floor(g.p*14)){SFX.step();if(Math.random()<.5)pop(pick(["돌돌","데굴","꽁꽁"]),rnd(560,760),300,"#fff",30);}
   const n=Math.floor(g.p*3+.001);if(n>g.c3){g.c3=n;if(n<3){pop("한 자리 확보!",[0,1000,790][n],380,GR,46);SFX.yum();}}}else{g.hd=Math.max(0,g.hd-dt*3);g.a-=dt*(s?lv(g,[.62,.55,.52]):.07);}
  g.a=Math.max(0,g.a);
  if(g.p>=1)return end(1,"김밥 한 줄 완성!","두 자리가 바로 비었다. 다음 역에서 말린 채로 내린다");if(g.a>=1)return end(0,"깨 버렸다!","겉옷에 말린 채로 눈을 떴다");if(g.t>g.lim)return end(0,"덜 말렸는데 깼다!","다음 역 안내에 눈을 떴다");},
 draw(g){bg(.18);const by=505,m=330,P=g.p,X0=[330,600,850],st=Math.min(2,Math.floor(P*3+.001));
  for(let i=0;i<3;i++){const fr=i>0&&st>=3-i;x.fillStyle=fr?"rgba(123,224,164,.55)":"rgba(229,72,77,.16)";x.strokeStyle=fr?GR:"rgba(255,255,255,.8)";x.lineWidth=5;x.setLineDash(fr?[]:[14,10]);rr(238+i*250,by-74,238,84,16);x.fill();x.stroke();x.setLineDash([]);if(fr)tag("빈자리",357+i*250,by-22,"#fff",30);}
  /* 누운 사람: 마는 만큼 겉옷이 감기고, 한 자리 비울 때마다 몸이 선다 */
  const an=[0,.5,1.02][st]+(P*3-st)*.06,dn=[0,24,96][st],wob=g.tw?Math.sin(T*38)*(g.tw.t<.95?5:1):0,bx=600+[0,-100,-190][st],q=((Math.floor(g.ro)%8)+8)%8;
  x.save();x.translate(bx+wob,by+4+dn-Math.sin(an)*250);x.rotate(an);const hop=g.dn?Math.abs(Math.sin(g.ro*Math.PI))*9:0;spr("kl"+q,0,-hop,m);
  const x1=300,x0=300-P*500,hh=.44*m;if(P>.02){x.save();x.translate(0,-hop);x.fillStyle="#31533f";x.strokeStyle=I;x.lineWidth=7;rr(x0,-hh-16,x1-x0-40,hh+26,20);x.fill();x.stroke();x.clip();x.lineWidth=7;x.strokeStyle="#4c7a5e";const o=(g.ro*22)%64;for(let i=-3;i<14;i++){x.beginPath();x.moveTo(x0+i*64+o,14);x.lineTo(x0+i*64+o+46,-hh-22);x.stroke();}x.fillStyle="#fff";x.fillRect(x0,-hh-16,12,hh+26);x.restore();}x.restore();
  /* 나 */
  const ma=1130,push=g.dn?Math.sin(T*16)*8:0,tx=bx+Math.cos(an)*150,ty=by+dn-Math.sin(an)*100-70;arm(980,780,g.sn?bx-60:tx-50,g.sn?ty-60+Math.sin(T*18)*16:ty+push,meCol().arm,70);mitt(g.sn?bx-60:tx-50,g.sn?ty-60+Math.sin(T*18)*16:ty+push,1.25,meCol().hand);arm(1120,780,tx+80,ty+20-push,meCol().arm,70);mitt(tx+80,ty+20-push,1.25,meCol().hand);
  /* 잠 깊이 */
  const a=g.a;x.fillStyle="rgba(20,26,34,.95)";rr(360,24,560,64,18);x.fill();x.lineWidth=4;x.strokeStyle=a>.7?RR:"#fff";x.stroke();t("쿨쿨",412,65,24,"#9fd8ff",{w:900});t("번쩍",868,65,24,a>.7?RD:"#fff",{w:900});x.fillStyle="#3a4766";rr(460,44,360,24,12);x.fill();x.fillStyle=a<.45?"#4fb6ff":a<.7?Y:RR;rr(460,44,Math.max(24,360*cl(a,0,1)),24,12);x.fill();
  if(a>.7)tag("으음…?",bx-160+Math.sin(T*30)*3,Math.max(190,by-230-Math.sin(an)*140),RD,40);else for(let i=0;i<3;i++)tag("Z",bx-290+i*34+Math.sin(an)*170,Math.max(120,by-150-Math.sin(an)*160)-i*42+dn-((T*24)%20),"#fff",26+i*8);
  if(g.an>0){x.fillStyle="#1c2f58";x.strokeStyle="#fff";x.lineWidth=4;rr(230,108,820,58,12);x.fill();x.stroke();t("♪ 이번 역은… 내리실 문은…  (소리에 잠이 얕아짐)",640,147,26,"#ffe066",{w:900});}
  if(g.al){const j=Math.sin(T*60)*7;x.save();x.translate(330+j,250);x.rotate(j*.02);x.fillStyle="#15151c";x.strokeStyle="#fff";x.lineWidth=5;rr(-44,-74,88,148,16);x.fill();x.stroke();x.fillStyle=Math.floor(T*8)%2?RR:Y;rr(-34,-60,68,116,8);x.fill();t("알람",0,8,28,"#fff",{w:900,st:6});x.restore();key("Space",410,216+Math.sin(T*20)*5,0,32);tag("꺼!",470,200,"#fff",34);}
  if(g.tw&&!g.tw.bad&&g.tw.t<.95){bub(pickN(["엄마… 김밥…","내 돈가스…","부장님 싫어…"],g.ev.length),bx+120,by-250-Math.sin(an)*60,{z:30,d:-60});tag("뒤척!  말기 멈춰!",bx+150,by-320-Math.sin(an)*60,Y,36);}
  box(this,P,"#7be0a4","말린 만큼");clock(1-g.t/g.lim);},
 res(ok){if(ok){joy(270);for(const [n,a] of[["sh1n",1150],["sh0n",1010]])spr(n,a,640,260);spr("kst0",845,640+Math.sin(T*3)*2,250,{rot:Math.sin(T*2)*.05});tag("쿨…",990,215+Math.sin(T*3)*8,"#fff",38);bub("음냐… 따뜻해…",845,150,{z:26});}else{spr("oops",430,650,300);spr("kst1",850+Math.sin(T*36)*5,650,300,{rot:Math.sin(T*36)*.03});bub("뭐, 뭐예요?!",850,110,{z:36});}}},
ride:{out:[500,290],name:"자전거 내보내기",say:"통로를 막은 자전거를 문밖으로 몰고 간다. 주인이 쫓아온다",cmd:"문밖으로 보내라!",keys:[kA,kD,{t:"피하기. 끝에서는 열린 문에 맞추기"}],
 start(g){g.N=lv(g,[9,12,15]);g.x=0;g.vx=0;g.sp=lv(g,[5.6,7,8]);g.mxs=lv(g,[9.3,12.6,14.8]);g.ch=.2;g.hh=lv(g,[.27,.3,.34]);g.gp=lv(g,[1.12,.96,.88]);g.hit=0;g.inv=0;g.d=0;g.O=[];g.nr=0;g.rz=22;g.free=0;g.zd=1;g.ph="run";g.P=pat(g,"ride",RIDE_P);g.dw=lv(g,[.42,.36,.31]);},key(){},
 row(g,z){const P=g.P,add=(l,to)=>g.O.push({z,x:l*.78,l,n:"cf"+(Math.random()*5|0),mv:to==null?0:Math.sign(to-l),to:to==null?l:to});let f;
  if(P==="z"){if(Math.abs(g.free+g.zd)>1)g.zd*=-1;f=g.free+g.zd;for(const l of[-1,0,1])if(l!==f&&(l===g.free||g.nr>2))add(l);}
  else if(P==="t"){f=cl(g.free+pick([-1,0,1,1,-1]),-1,1);if(g.nr%4===2)f=g.free;for(const l of[-1,0,1])if(l!==f)add(l);}
  else{f=cl(g.free+pick([-1,1]),-1,1);const o=[-1,0,1].filter(i=>i!==f);if(g.nr<2||Math.random()<.25){for(const l of o)add(l);}else{const to=o.includes(0)?0:pick(o),fr=to===0?-f||pick([-1,1]):0;add(fr,to);if(o.length>1&&fr!==f&&g.nr>5&&Math.random()<.5&&o.find(q=>q!==to&&q!==fr)!=null)add(o.find(q=>q!==to&&q!==fr));}}
  g.free=f;g.nr++;},
 tick(g,dt){g.inv-=dt;g.sp=Math.min(g.mxs,g.sp+dt*.42);g.vx+=(ax()*2.5-g.vx)*Math.min(1,dt*9);g.x+=g.vx*dt;if(Math.abs(g.x)>1.02){g.x=cl(g.x,-1.02,1.02);g.vx=0;}const s=g.sp*dt;g.d+=s;g.rz-=s;g.ch=Math.max(.08,g.ch-dt*.018);
  if(g.ph==="run"&&g.rz<=26){if(g.nr<g.N){this.row(g,g.rz);g.rz+=Math.max(7.6,g.sp*.86)*g.gp;}else if(!g.O.length){g.ph="door";g.wall=26;let q;do q=pick([-.74,0,.74]);while(Math.abs(q-g.x)<.45);g.dx=q;SFX.go();}}
  for(const o of g.O){o.z-=s;if(o.mv&&o.z<18&&o.z>7)o.x+=(o.to*.78-o.x)*Math.min(1,dt*3.4);if(o.z<2.7&&!o.p){o.p=1;if(Math.abs(o.x-g.x)<.44&&g.inv<=0){g.hit++;g.inv=.7;g.sp*=.74;g.ch+=g.hh;SFX.bang();shake=.45;pop(pick(["퍽!","꺅!","으악!"]),640,300,RD,70);if(g.ch>=1)return end(0,"주인에게 잡혔다!",g.hit+"번 부딪히는 사이에 따라잡혔다");}else pop("휙",o.x>g.x?1000:280,320,"#fff",36);}}
  g.O=g.O.filter(o=>o.z>1.2);
  if(g.ph==="door"){g.wall-=s;if(g.wall<=2.5){if(Math.abs(g.x-g.dx)<g.dw)return end(1,"문밖으로 나갔다!","주인도 자전거를 따라 내렸다");return end(0,"꽝! 닫힌 문이었다","열린 문을 비껴갔다");}}},
 pr(g,o,z){const s=700/z;return [632+(o-g.x)*s,300+1.5*s,s];},
 draw(g){const k=(g.d/9)%1,B=CF.bg&&CF.bg.cv,z=v=>{if(!B)return;const s=Math.pow(1.3,v);x.drawImage(B,632-(632+g.x*40)*s,290-290*s,W*s,H*s);};bg();x.save();z(k);x.globalAlpha=1-cl((k-.62)/.38,0,1);z(k+1);x.restore();x.fillStyle="rgba(12,16,24,.1)";x.fillRect(0,0,W,H);
  x.save();for(let i=0;i<14;i++){const q=2.4+((i*2.2-g.d%2.2)+2.2);const [a,b,s]=this.pr(g,-.16,q);x.globalAlpha=cl((26-q)/12,0,.8);x.fillStyle="#fff";x.beginPath();x.moveTo(a,b);x.lineTo(a+.32*s,b);const [c,d,e]=this.pr(g,.12,q+.8);x.lineTo(c,d);x.lineTo(c-.24*e,d);x.closePath();x.fill();}x.restore();
  if(g.ph==="door"){const [a,b,s]=this.pr(g,0,Math.max(2.4,g.wall));x.strokeStyle=I;x.lineWidth=Math.max(3,s*.03);x.fillStyle="#cfd8ea";x.fillRect(a-1.6*s,b-2.4*s,3.2*s,2.4*s);x.strokeRect(a-1.6*s,b-2.4*s,3.2*s,2.4*s);for(const q of[-.74,0,.74]){const o=q===g.dx,c=a+q*s,w=.31*s,hh=1.95*s;x.fillStyle=o?"#ffe9b0":"#8fa0bd";x.fillRect(c-w,b-hh,w*2,hh);if(o){x.fillStyle="#2fb36a";x.fillRect(c-w,b-.16*s,w*2,.16*s);x.lineWidth=Math.max(4,s*.05);x.strokeStyle=GR;x.strokeRect(c-w,b-hh,w*2,hh);x.strokeStyle=I;x.lineWidth=Math.max(3,s*.03);}else{x.strokeRect(c-w,b-hh,w*2,hh);x.fillStyle="#26314a";x.fillRect(c-w*.7,b-hh*.88,w*1.4,hh*.4);}t(o?"나가는 문":"닫힘",c,b-hh-s*.07,Math.max(12,s*.13),o?"#fff":"#c9d2da",{st:Math.max(4,s*.04),w:900});}
   const e=g.dx-g.x;if(Math.abs(e)>g.dw*.7)arrow(640+Math.sign(e)*180,400,e>0?0:Math.PI,Y,1.6+Math.sin(T*16)*.15);else tag("그대로!",640,480,GR,60);}
  for(const o of g.O.slice().sort((a,b)=>b.z-a.z)){const [a,b,s]=this.pr(g,o.x,o.z);x.save();x.globalAlpha=o.z<2.4?.35:cl((27-o.z)/3,0,1);if(o.mv&&o.z<20&&o.z>8)arrow(a+o.mv*.62*s,b-.9*s,o.mv>0?0:Math.PI,Y,s/190);spr(o.n,a,b,s,{rot:Math.sin(T*22+o.z)*.03});x.restore();}
  const sp=cl((g.sp-6)/7,0,1);x.save();x.strokeStyle="rgba(255,255,255,"+(.25+.4*sp)+")";x.lineWidth=5;for(let i=0;i<16;i++){const a=i/16*TAU+.2,r=430+((T*900+i*97)%260);x.beginPath();x.moveTo(640+Math.cos(a)*r,330+Math.sin(a)*r*.7);x.lineTo(640+Math.cos(a)*(r+90),330+Math.sin(a)*(r+90)*.7);x.stroke();}x.restore();
  x.save();x.translate(640,640+Math.sin(T*40)*3*sp);x.rotate(g.vx*.12);x.strokeStyle=I;x.lineCap="round";x.lineWidth=54;x.beginPath();x.moveTo(0,-90);x.lineTo(0,40);x.stroke();x.strokeStyle="#4a5264";x.lineWidth=36;x.setLineDash([12,14]);x.lineDashOffset=-g.d*60;x.beginPath();x.moveTo(0,-90);x.lineTo(0,40);x.stroke();x.setLineDash([]);for(const [w,c] of[[34,I],[20,"#2fb36a"]]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();x.moveTo(-250,-120);x.quadraticCurveTo(-150,-60,0,-70);x.quadraticCurveTo(150,-60,250,-120);x.stroke();}
  x.fillStyle="#c9d2da";x.strokeStyle=I;x.lineWidth=6;x.beginPath();x.arc(-90,-92,22,0,TAU);x.fill();x.stroke();arm(-420,120,-250,-108,meCol().arm,66);arm(420,120,250,-108,meCol().arm,66);mitt(-250,-118,1.35,meCol().hand);mitt(250,-118,1.35,meCol().hand);x.restore();
  /* 뒤를 보는 거울: 주인이 커질수록 가깝다 */
  const c=cl(g.ch,0,1),mx=640,my=88;x.save();x.fillStyle=I;rr(mx-172,my-78,344,156,34);x.fill();rr(mx-160,my-66,320,132,26);x.clip();x.fillStyle="#b9c9dc";x.fillRect(mx-160,my-66,320,132);x.fillStyle="#d8d5c6";x.beginPath();x.moveTo(mx-30,my-10);x.lineTo(mx+30,my-10);x.lineTo(mx+170,my+70);x.lineTo(mx-170,my+70);x.fill();const om=40+118*c*c+26*c;spr("own"+(Math.floor(T*9)%2),mx+Math.sin(T*9)*8*c,my-50+1.8*om,om);x.restore();x.lineWidth=5;x.strokeStyle=c>.65&&Math.floor(T*8)%2?RR:"#fff";rr(mx-166,my-72,332,144,30);x.stroke();tag("뒤쫓는 주인",mx-262,my-26,c>.65?RD:"#fff",24);tag(c>.65?"바로 뒤!":c>.4?"가까움":"멀리",mx-262,my+10,c>.65?RD:GR,30);
  if(g.t<2||c>.65&&Math.floor(T/1.2)%2)bub("내 자전거~!!",960,130,{z:28,d:-90,dx:-40});box(this,g.ph==="door"?1:g.nr/(g.N+1),"#4fb6ff","문까지");},
 res(ok){if(ok){const u=Math.min(1,CF.t/1.1);x.fillStyle="#ffe9b0";x.strokeStyle=I;x.lineWidth=8;x.fillRect(860,70,300,570);x.strokeRect(860,70,300,570);x.fillStyle="#2fb36a";x.fillRect(864,606,292,30);tag("나가는 문",1010,56,"#fff",30);joy(260);bike(720+300*u,636,.8,T*12);spr("own"+(Math.floor(T*9)%2),560+230*u,650,270);bub("내 자전거~!!",640+200*u,130,{z:32});}else{bike(700,640,1.15,0);spr("oops",430,650,300,{rot:.5+Math.sin(T*8)*.05});for(let i=0;i<4;i++)star(430+Math.cos(T*3+i*1.6)*110,180+Math.sin(T*3+i*1.6)*36,20);spr("own0",950,650,300,{rot:Math.sin(T*20)*.03});bub("어디 가져가요!!",950,80,{z:32});}}},
cross:{name:"승객 건너기",say:"다들 폰만 보며 오간다. 가다가 멈칫하기도 한다",cmd:"문까지 뚫어라!",keys:[kW,kS,{t:"한 줄 앞뒤"},kA,kD,{t:"옆으로"}],
 start(g){g.N=lv(g,[4,5,5]);g.lim=lv(g,[15,14,14]);const N=g.N,k=lv(g,[1.06,1.2,1.3]);g.P=pat(g,"cross",CROSS_P);
  g.Y=[676];for(let i=1;i<=N;i++)g.Y.push(676-(676-312)/N*i);g.Y.push(226);g.m=N>4?104:114;g.x=640;g.r=0;g.py=676;g.hit=0;g.inv=0;g.stun=0;g.hop=9;g.L=[];let d=pick([-1,1]);
  for(let i=0;i<N;i++){const S=[268,250,262,240,256][i],n=Math.ceil(1500/S)+1,v=d*[95,130,120,165,140][i]*k,w2=g.lv===3&&i%2===1;g.L.push({v,S,n,o:rnd(0,S),ph:rnd(0,9),k:Array.from({length:n},()=>Math.random()*6|0),st:Array.from({length:n},()=>g.lv!==1&&Math.random()<.4?rnd(0,5):-1),wd:Array.from({length:n},(_,j)=>w2&&j%4===(i+3)%4),gap:Array.from({length:n},(_,j)=>j%4===(i+1)%4)});if(g.P!=="o")d=-d;}},
 /* 부딪히면 한 줄 뒤로 밀리고 0.5초 못 움직임, 다시 안 부딪히는 시간도 그 0.5초뿐 (W만 연타해 이기던 것을 막음. 2026-12-31) */
 /* 멈칫: 0.6초 섰다가 0.6초에 따라잡는다 */
 lag(L,j,t){if(L.st[j]<0)return 0;const u=((t+L.st[j])%4.4);return u<.6?-L.v*u:u<1.2?-L.v*(1.2-u):0;},
 at(g,i,dt){const L=g.L[i],w=L.n*L.S,o=[],t=g.t+(dt||0);for(let j=0;j<L.n;j++){if(L.gap[j])continue;const q=L.o+(dt||0)*L.v,a=((q+j*L.S)%w+w)%w-150+this.lag(L,j,t);o.push([a,L.k[j],L.wd[j],L.st[j]>=0&&(t+L.st[j])%4.4<.6]);}return o;},
 hw(g,o){return (g.N>4?57:62)+(o[2]?36:0);},
 key(g,c){if(g.hop<.12||g.stun>0)return;if(c==="KeyW"&&g.r<=g.N){if(g.r===g.N&&Math.abs(g.x-640)>112){pop("문은 가운데!",g.x,g.Y[g.N]-150,"#fff",32);return;}g.r++;g.hop=0;SFX.step();}else if(c==="KeyS"&&g.r>0){g.r--;g.hop=0;SFX.step();}},
 tick(g,dt){const N=g.N;g.inv-=dt;g.stun-=dt;g.hop+=dt;for(const L of g.L)L.o+=L.v*dt*(g.P==="w"?1+.55*Math.sin(g.t*1.9+L.ph):1);if(g.stun<=0)g.x=cl(g.x+ax()*360*dt,90,1190);g.py+=(g.Y[g.r]-g.py)*Math.min(1,dt*18);
  if(g.r===N+1&&g.hop>.22)return end(1,"제때 내렸다!","문이 닫히기 직전에 빠져나왔다");
  if(g.r>0&&g.r<=N&&g.inv<=0&&g.hop>.06){for(const o of this.at(g,g.r-1))if(Math.abs(o[0]-g.x)<this.hw(g,o)){g.hit++;g.inv=g.stun=.5;SFX.bang();shake=.25;pop(pick(["아야!","밀지 마요!","어머!"]),o[0],g.Y[g.r]-170,RD,38);if(g.hit>=3)return end(0,"승객들에게 떠밀렸다!","세 번 부딪혔다");g.r=Math.max(0,g.r-1);g.hop=0;break;}}
  if(g.t>g.lim)return end(0,"문이 닫혔다!","한 정거장 더 가야 한다");},
 draw(g){const N=g.N,Y=g.Y,m=g.m;x.fillStyle="#dcd9cb";x.fillRect(0,0,W,H);for(let i=0;i<=N;i++){x.fillStyle=i%2?"#cfeadb":"#d8d5c6";x.fillRect(0,Y[i+1]+6,W,Y[i]-Y[i+1]);}x.fillStyle="rgba(47,179,106,.28)";x.fillRect(528,Y[N]-8,224,108);
  const B=CF.bg&&CF.bg.cv;if(B){x.drawImage(B,640,200,640,345,640,-60,640,288);x.save();x.translate(640,0);x.scale(-1,1);x.drawImage(B,640,200,640,345,0,-60,640,288);x.restore();}const f=g.t/g.lim,o=1-ez(cl((f-.62)/.38,0,1));x.fillStyle="#26314a";x.fillRect(480,-60,320,286);x.fillStyle="#ffe9b0";x.fillRect(490,-60,300,286);x.fillStyle="rgba(47,179,106,.55)";x.fillRect(490,180,300,46);tag("나가는 곳",640,54,"#fff",30);x.fillStyle="#e8edf7";x.strokeStyle=I;x.lineWidth=5;const w=150*(1-o);if(w>1){x.fillRect(490,-60,w,286);x.strokeRect(490,-60,w,286);x.fillRect(790-w,-60,w,286);x.strokeRect(790-w,-60,w,286);}
  const me=()=>{const hp=Math.sin(cl(g.hop/.2,0,1)*Math.PI)*26;x.save();if(g.inv>0&&Math.floor(T*14)%2)x.globalAlpha=.5;x.fillStyle="rgba(242,183,5,.5)";x.beginPath();x.ellipse(g.x,g.py,44,14,0,0,TAU);x.fill();spr(Math.floor(T*(ax()?9:3))%2?"mbk0":"mbk1",g.x,g.py-hp,m-2);x.restore();pill("나",g.x,g.py-m*1.84-hp,1);};
  for(let i=N;i>=1;i--){if(g.r===N+1&&i===N)me();for(const [a,k,wd,st] of this.at(g,i-1)){x.save();if(i<g.r&&Math.abs(a-g.x)<110)x.globalAlpha=.55;for(const [q,c] of wd?[[-40,k],[40,(k+2)%6]]:[[0,k]]){x.fillStyle="rgba(20,24,40,.18)";x.beginPath();x.ellipse(a+q,Y[i],42,12,0,0,TAU);x.fill();const s=st?0:Math.sin(T*7+(a+q)*.02);spr("cb"+c,a+q,Y[i]-Math.abs(s)*7,m,{rot:s*.05});}x.restore();if(st)tag("멈칫",a,Y[i]-m*1.95,"#fff",22);}if(g.r===i)me();}if(g.r===0)me();
  if(f>.6)tag("문이 닫힙니다!",1040,60,Math.floor(T*6)%2?RD:"#fff",34);lives(3-g.hit,3,150);box(this,g.r/(N+1),"#4fb6ff","문까지 "+(N+1-g.r)+"줄");clock(1-f);},
 res(ok){if(ok){joy(430);spr("db1",880,650,280);bub("언제 지나갔지…?",880,90,{z:28});}else{const S=sprOf("crowd");if(S&&S.bb){const b=S.bb;x.drawImage(S.cv,b[0],b[1],b[2],b[3],250,60,780,780*b[3]/b[2]);}spr("pw",640,640,300,{sx:1.5,sy:.72});t("찌부…",980,210,60,"#fff",{st:11});}}},
rope:{name:"가방 줄넘기",say:"통화하며 빙글빙글 돈다. 가방도 같이 돈다",cmd:"넘고 숙여라!",keys:[kW,{t:"낮으면 뛰기"},kS,{t:"높으면 숙이기"}],N:14,
 SAY:{t:"통화하다 자꾸 돌아선다. 돌아서는 척도 한다",s:"가방끈이 흘러내린다. 끝까지 봐야 한다",b:"멈췄다가 세 번 몰아친다. 차례를 미리 볼 것"},
 start(g){g.N=lv(g,[11,14,16]);g.wx=lv(g,[4.8,5.9,6.5]);g.a=Math.PI;g.w=lv(g,[2.9,3.3,3.6]);g.d=1;g.n=0;g.hit=0;g.jy=0;g.jv=0;g.on=1;g.inv=0;g.B=[{o:0,h:0,y:0}];g.st=0;g.say="";const P=g.P=pat(g,"rope",ROPE_P);this.say=this.SAY[P];
  g.H=[];for(let i=0;i<g.N+4;i++)g.H.push(i>1&&g.H[i-1]===g.H[i-2]&&Math.random()<.7?1-g.H[i-1]:Math.random()<.5?0:1);g.tn=2;g.tb=1;g.pd=0;g.bs=0;g.ps=null;if(P==="b"){g.st=1.2;g.say="이따 전화할게~";}},
 key(g,c){if(c==="KeyW"&&g.on&&!MK.KeyS){g.jv=860;g.on=0;SFX.step();}},
 ang(g,b){return ((g.a+b.o)%TAU+TAU)%TAU;},
 rem(g,b){const a=this.ang(g,b);return g.d>0?TAU-a:a;},   // 나에게 올 때까지 남은 각도
 tick(g,dt){g.inv-=dt;if(!g.on){g.jv-=2900*dt;g.jy+=g.jv*dt;if(g.jy<=0){g.jy=0;g.on=1;}}g.dk=!!MK.KeyS&&g.on;for(const b of g.B)b.y+=(b.h-b.y)*Math.min(1,dt*15);
  if(g.st>0){g.st-=dt;if(g.pd&&g.st<.35){if(g.pd===g.d)g.say="아, 아니에요~";else{g.d=g.pd;g.say="네? 어디라고요?";for(const b of g.B)if(this.rem(g,b)<=Math.PI)b.go=1;}g.pd=0;g.sy=1.1;SFX.pop();}if(g.st<=0&&!(g.sy>0))g.say="";return;}
  const wv=g.P==="b"?Math.min(g.wx,g.w*1.25):g.w,da=wv*g.d*dt;for(const b of g.B){const o=this.ang(g,b),n=o+da;const cr=(v)=>da>0?(o<=v&&n>v)||(o<=v+TAU&&n>v+TAU):(o>=v&&n<v)||(o>=v-TAU&&n<v-TAU);if(cr(Math.PI)){const h2=g.H[Math.min(g.H.length-1,g.n+g.B.filter(e=>e!==b&&e.go).length)];b.go=1;b.sw=g.P==="s"&&g.n>0&&Math.random()<lv(g,[.4,.5,.55]);b.h=b.sw?1-h2:h2;}
   if(b.sw&&this.rem(g,b)/wv<Math.min(lv(g,[.7,.56,.5]),.85*Math.PI/wv)){b.sw=0;b.h=1-b.h;pop(b.h?"으쌰!":"스르륵~",530,150,"#fff",40);SFX.tick();}
   if(cr(0)&&b.go){b.go=0;const ok=b.h?g.dk:g.jy>46;g.n++;if(ok){pop(b.h?"휙!":"폴짝!",870,b.h?190:470,GR,44);SFX.pop();}else if(g.inv<=0){g.hit++;g.inv=.5;SFX.bang();shake=.35;pop("퍽! 체력 -"+bpLose(g.hit),870,240,RD,48);if(g.hit>=3)return end(0,"가방에 떡이 됐다!","그제야 알아채고 사과한다");}g.w=Math.min(g.wx,g.w+lv(g,[.16,.2,.22]));if(g.P==="b"&&g.n%3===0)g.ps=b;
    if(g.n>=g.N)return end(1,"가방 줄넘기 "+g.N+"번!","옆 승객들이 박수를 친다");
    if(g.lv!==1&&g.n===7&&g.B.length===1){g.B.push({o:Math.PI,h:0,y:0,go:0});g.w=lv(g,[3.4,3.7,4]);g.say="친구 가방도 내가 들었어~";g.sy=2;}}}
  g.a+=da;const s0=Math.sin(this.ang(g,g.B[0]));if(g.P==="t"&&g.n>=g.tn&&Math.abs(s0)>.92&&s0<0===!!g.tb){g.pd=g.n>2&&Math.random()<.28?g.d:-g.d;g.st=.75;g.say="어? 여보세요?!";g.tn=g.n+(Math.random()<.5?2:3);g.tb=Math.random()<.5;SFX.tick();}
  if(g.ps&&Math.sin(this.ang(g,g.ps))>.75){g.ps=null;g.bs=g.n;g.st=lv(g,[1.15,.95,.8]);g.say=pick(["잠깐만요, 메모 좀","네네, 듣고 있어요","그래서요?"]);SFX.tick();}
  if(g.sy>0){g.sy-=dt;if(g.sy<=0)g.say="";}},
 draw(g){bg(.14);const cx=530,cy=560,a0=this.ang(g,g.B[0]),R1=330,m=252,mx=870;
  const bagAt=b=>{const a=this.ang(g,b),z=Math.sin(a),k=1+.2*z;return {a,z,k,X:cx+Math.cos(a)*R1,Y:cy-(.3+1.28*b.y)*m*(1+.06*z)+z*46,b};},L=g.B.map(bagAt);
  const sh=q=>{x.fillStyle=q.b.h?"rgba(20,24,40,.16)":"rgba(229,72,77,.4)";x.beginPath();x.ellipse(q.X,cy+10+q.z*44,64*q.k,18*q.k,0,0,TAU);x.fill();};
  x.save();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=5;x.setLineDash([16,14]);x.beginPath();x.ellipse(cx,cy+10,R1,44,0,0,TAU);x.stroke();x.restore();for(const q of L)sh(q);
  const dr=q=>{const sx=cx+Math.cos(q.a)*40,sy=cy-1.25*m;for(const [w,c] of[[15,I],[8,"#d06a1c"]]){x.lineWidth=w;x.strokeStyle=c;x.lineCap="round";x.beginPath();x.moveTo(sx,sy);x.quadraticCurveTo((sx+q.X)/2,(sy+q.Y)/2-40,q.X,q.Y-30);x.stroke();}x.save();x.translate(q.X,q.Y);x.scale(q.k*.56,q.k*.56);x.rotate(-Math.sin(q.a)*.25*g.d+(q.b.sw?Math.sin(T*38)*.22:0));x.fillStyle=q.b===g.B[0]?"#ef8a34":"#6a8fe0";x.strokeStyle=I;x.lineWidth=11;x.lineJoin="round";rr(-96,-104,192,208,42);x.fill();x.stroke();x.fillStyle=q.b===g.B[0]?"#d06a1c":"#4669b8";rr(-66,-6,132,84,20);x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.arc(0,-50,13,0,TAU);x.fill();x.restore();};
  const back=L.filter(q=>q.z<0),front=L.filter(q=>q.z>=0);back.forEach(dr);const f=Math.cos(a0),zz=Math.sin(a0),n=Math.abs(f)>.75?"wbs":zz>0?"wbk":"wbf";spr(g.st>0?"wbo":n,cx,cy,m,{flip:n==="wbs"&&f>0});pill(who()||"백팩 승객",cx,92);if(g.say)bub(g.say,cx-210,190,{z:26,d:70,dx:30});else tag("빙글빙글",cx-190,250+Math.sin(T*6)*8,"#fff",26);
  const me=()=>{x.save();if(g.inv>0&&Math.floor(T*16)%2)x.globalAlpha=.5;x.fillStyle="rgba(20,24,40,.25)";x.beginPath();x.ellipse(mx,cy+12,60,15,0,0,TAU);x.fill();spr(g.dk?"mduck":g.on?"ms":"mjump",mx,cy+10-g.jy,m,{flip:1});x.restore();pill("나",mx,g.dk?cy-1.2*m:cy-1.86*m-g.jy,1);};
  me();front.forEach(dr);
  for(const q of L){const u=g.d>0?(TAU-q.a)/Math.PI:q.a/Math.PI;if(u<1&&u>0&&q.b.go&&q.b.sw)key("?",mx+130,cy-1*m,0,34);else if(u<1&&u>0&&q.b.go&&g.n<6)key(q.b.h?"S":"W",mx+130,q.b.h?cy-1.7*m:cy-60,(q.b.h?MK.KeyS:MK.KeyW),34);}
  if(g.P==="t"&&(g.st>0?!g.pd:g.sy>0)&&g.say[0]!=="친")arrow(cx,cy-84,g.d>0?Math.PI:0,Y,1.5);
  if(g.P==="b"){t("다음 셋",1075,74,24,"#fff",{st:7,w:900});for(let i=0;i<3&&g.bs+i<g.N;i++){const n=g.bs+i,X=1010+i*66,nx=n===g.n;x.save();x.globalAlpha=n<g.n?.25:1;key(g.H[n]?"S":"W",X-(nx?4:0),nx?92:96,nx,nx?34:28);x.restore();}}
  lives(3-g.hit,3,700,40);box(this,g.n/g.N,"#7be0a4",g.n+" / "+g.N+"번");},
 res(ok){if(ok){joy(420);spr("wbo",860,650,300);bub("어머! 죄송해요, 몰랐어요!",860,110,{z:28});for(let i=0;i<3;i++)tag("짝짝",150+i*60,240+Math.sin(T*9+i)*14,Y,28);}else{spr("oops",430,650,300,{rot:Math.sin(T*8)*.06});for(let i=0;i<4;i++)star(430+Math.cos(T*3+i*1.6)*110,150+Math.sin(T*3+i*1.6)*36,20);spr("wbo",860,650,300);bub("거기 언제 계셨어요?",860,110,{z:28});}}},
look:{name:"딴 데 보기",say:"눈이 마주치면 말을 건다",cmd:"눈을 피해라!",keys:[kW,kA,kS,kD,{t:"또는 마우스로 시선 옮기기"}],lim:22,
 TG:[["노선도",0],["광고판",1],["내 폰",2],["창밖 한강",3],["내 신발",4],["비상 버튼",5]],
 SAY:{c:"졸졸 따라오다 와락 달려든다",m:"사라졌다가 엉뚱한 데서 불쑥 나온다",k:"볼 것 앞을 막아선다. 달려들게 하고 돌아갈 것"},
 start(g){g.N=lv(g,LOOK.n);g.vk=lv(g,LOOK.v);g.two=lv(g,[99,3,2]);g.x=640;g.y=560;g.n=0;g.m=0;const P=g.P=pat(g,"look",LOOK_P);this.say=this.SAY[P];g.F=[{x:640,y:-60,vx:0,vy:0,n:"ldh",s:.9,st:0,w:P==="m"?.5:P==="k"?.8:2,ph:0,up:0}];g.ax=g.x;g.ay=g.y;g.mm=0;this.next(g);},
 /* 두더지: 숨음 → 나올 자리가 흔들림 → 불쑥. 볼 것 위와 내 눈 자리에 번갈아 */
 mole(g,f,dt){f.w-=dt;f.vx=f.vy=0;f.up=cl(f.up+(f.ph===2?dt*8:-dt*8),0,1);if(f.ph===0&&f.w<=0){f.tg=!f.tg;const at=q=>q?[g.o.x+rnd(-40,40),g.o.y+rnd(-30,30)]:[g.x,g.y];let p=at(f.tg);const o=g.F.find(e=>e!==f&&e.ph);if(o&&Math.hypot(o.x-p[0],o.y-p[1])<200){f.tg=!f.tg;p=at(f.tg);}f.x=cl(p[0],120,1160);f.y=cl(p[1],100,500);f.ph=1;f.w=.8/g.vk;SFX.tick();}
  else if(f.ph===1&&f.w<=0){f.ph=2;f.w=rnd(1.2,1.7);f.say=pick(["까꿍!","여기지~","찾았다!","어딜 봐요?"]);SFX.pop();}
  else if(f.ph===2){const l=Math.hypot(g.x-f.x,g.y-f.y)||1,sp=(90+g.n*10)*g.vk;f.vx=(g.x-f.x)/l*sp;f.vy=(g.y-f.y)/l*sp;f.x+=f.vx*dt;f.y=Math.min(520,f.y+f.vy*dt);if(f.w<=0){f.ph=0;f.w=rnd(.45,.8)/g.vk;f.say="";}}
  f.near=f.ph===2&&Math.hypot(f.x-g.x,f.y-g.y)<132;return f.near;},
 next(g){let a,b,i=0;do{a=rnd(170,1110);b=rnd(120,520);}while(++i<60&&(Math.hypot(a-g.x,b-g.y)<(g.P==="k"?430:330)||g.F.some(f=>Math.hypot(a-f.x,b-f.y)<230)));let k;do k=Math.random()*6|0;while(g.o&&g.o.k===k);g.o={x:a,y:b,k,f:0};},key(){},
 mouse(g,dx,dy){if(MK.KeyA||MK.KeyD||MK.KeyW||MK.KeyS)return;g.ax=cl(g.ax+dx,90,1190);g.ay=cl(g.ay+dy,80,560);g.mm=.6;},   // 마우스를 움직인 만큼 시선이 따라감 (시안의 커서 자리 대신. 빠르기는 시안과 같은 760)
 tick(g,dt){const a=ax(),b=ay(),q=Math.hypot(a,b)||1;if(a||b){g.mm=0;g.x+=a/q*520*dt;g.y+=b/q*520*dt;}else if((g.mm-=dt)>0){const ex=g.ax-g.x,ey=g.ay-g.y,l=Math.hypot(ex,ey),s=Math.min(l,760*dt);if(l>1){g.x+=ex/l*s;g.y+=ey/l*s;}}g.x=cl(g.x,90,1190);g.y=cl(g.y,80,560);if(!(g.mm>0)){g.ax=g.x;g.ay=g.y;}
  let c=0;g.F.forEach((f,i)=>{if(g.P==="m"){if(this.mole(g,f,dt))c=1;return;}const gk=g.P==="k"&&!i;if(!gk||f.st||Math.hypot(g.x-g.o.x,g.y-g.o.y)<440)f.w-=dt;let sp=(125+g.n*12)*g.vk*(g.P==="k"?.6:1);if(f.st===0&&f.w<=0){f.st=1;f.w=.5;f.say=pick(["저기요!","이봐요~","나 좀 봐요!","어디 봐요?"]);SFX.tick();}else if(f.st===1&&f.w<=0){f.st=2;f.w=.42;const l=Math.hypot(g.x-f.x,g.y-f.y)||1;f.dx=(g.x-f.x)/l;f.dy=(g.y-f.y)/l;}else if(f.st===2&&f.w<=0){f.st=gk?3:0;f.w=gk?lv(g,[.75,.5,.4]):rnd(1.9,3);f.say=gk?"어이쿠":"";}else if(f.st===3&&f.w<=0){f.st=0;f.w=rnd(.5,.9);f.say="";}
    let vx,vy;if(f.st===2){vx=f.dx*550*g.vk;vy=f.dy*550*g.vk;}else if(f.st===3)vx=vy=0;else if(gk&&!f.st){const l=Math.hypot(g.x-g.o.x,g.y-g.o.y)||1,ex=g.o.x+(g.x-g.o.x)/l*90-f.x,ey=g.o.y+(g.y-g.o.y)/l*90-f.y,e=Math.hypot(ex,ey)||1,v=Math.min(e*7,(e>200?390:270)*g.vk);vx=ex/e*v;vy=ey/e*v;}else{const l=Math.hypot(g.x-f.x,g.y-f.y)||1;if(f.st===1)sp=20;vx=(g.x-f.x)/l*sp;vy=(g.y-f.y)/l*sp;if(g.F.length>1){const o=g.F[1-i],l2=Math.hypot(o.x-f.x,o.y-f.y)||1;if(l2<260){vx-=(o.x-f.x)/l2*170;vy-=(o.y-f.y)/l2*170;}}}
    f.vx+=(vx-f.vx)*Math.min(1,dt*(f.st===2?16:5));f.vy+=(vy-f.vy)*Math.min(1,dt*(f.st===2?16:5));f.x=cl(f.x+f.vx*dt,60,1220);f.y=cl(f.y+f.vy*dt,-60,520);f.near=Math.hypot(f.x-g.x,f.y-g.y)<132;if(f.near)c=1;});
  g.c=c;g.m=cl(g.m+(c?dt:-dt*.3),0,1);if(c&&!g.wc)SFX.bad();g.wc=c;if(g.m>=1)return end(0,"눈이 딱 마주쳤다!","내릴 때까지 왕년 이야기를 들었다");
  if(Math.hypot(g.o.x-g.x,g.o.y-g.y)<100&&!c){g.o.f+=dt/LOOK.see;if(g.o.f>=1){g.n++;pop(pick(["볼만하네","오호~","흠흠"]),g.o.x,g.o.y-60,GR,34);SFX.pop();if(g.n>=g.N)return end(1,"끝까지 눈을 피했다!","다른 승객에게 말을 걸러 갔다");this.next(g);if(g.n===g.two)g.F.push({x:g.x>640?-40:1320,y:120,vx:0,vy:0,n:"frh",st:0,w:1.4,ph:0,up:0});}}else g.o.f=Math.max(0,g.o.f-dt*.8);
  if(g.t>this.lim)return end(0,"딴청이 어색했다!","볼 것을 다 못 봤다");},
 draw(g){bg();const D=EY.getContext("2d");D.globalCompositeOperation="source-over";D.clearRect(0,0,W,H);D.fillStyle="rgba(10,14,26,.72)";D.fillRect(0,0,W,H);D.globalCompositeOperation="destination-out";const gr=D.createRadialGradient(g.x,g.y,70,g.x,g.y,165);gr.addColorStop(0,"#000");gr.addColorStop(.8,"rgba(0,0,0,.9)");gr.addColorStop(1,"rgba(0,0,0,0)");D.fillStyle=gr;D.beginPath();D.arc(g.x,g.y,168,0,TAU);D.fill();thing(g.o.x,g.o.y,g.o.k,this.TG[g.o.k][0],g.o.f);x.drawImage(EY,0,0);
  x.save();x.globalAlpha=.75;x.lineWidth=6;x.strokeStyle="#fff";x.setLineDash([12,10]);x.beginPath();x.arc(g.o.x,g.o.y,98+Math.sin(T*6)*5,0,TAU);x.stroke();x.restore();if(g.o.f>0){x.lineWidth=12;x.strokeStyle=GR;x.beginPath();x.arc(g.o.x,g.o.y,98,-Math.PI/2,-Math.PI/2+TAU*cl(g.o.f,0,1));x.stroke();}tag(this.TG[g.o.k][0],g.o.x,g.o.y+96,Y,26);
  for(const f of g.F){if(g.P==="m"){if(f.ph===1){const q=Math.sin(T*46)*5;x.save();x.lineWidth=7;x.setLineDash([16,12]);x.strokeStyle=RR;x.fillStyle="rgba(229,72,77,.2)";x.beginPath();x.arc(f.x,f.y,120,0,TAU);x.fill();x.stroke();x.restore();cloud(f.x+q,f.y+46,34,.85,"#e9e4d8");tag("들썩",f.x+q,f.y+4,"#fff",40);continue;}if(f.up<=.02)continue;}
   const op=f.st>0||f.near||f.ph===2,k=.62*(g.P==="m"?ez(f.up):1),j=f.st===1?Math.sin(T*50)*5:0,S=sprOf(f.n+(op?1:0));if(S){x.save();x.translate(f.x+j,f.y);x.rotate(cl(f.vx/2600,-.2,.2));const b=S.bb||(S.bb=crowdBox(S.cv)),q=k*714/S.s[2],w=b[2]*q,h2=b[3]*q;x.drawImage(S.cv,b[0],b[1],b[2],b[3],-w/2,-h2*.46,w,h2);x.restore();}if(f.say&&(f.st||f.ph===2))bub(f.say,cl(f.x,150,1130),Math.max(56,f.y-150),{z:28});}
  for(const d of[-1,1]){x.fillStyle="#fff";x.strokeStyle=I;x.lineWidth=5;x.beginPath();x.ellipse(g.x+d*24,g.y,18,24,0,0,TAU);x.fill();x.stroke();const q=g.F[0],l=Math.hypot(g.o.x-g.x,g.o.y-g.y)||1;x.fillStyle=I;x.beginPath();x.arc(g.x+d*24+(g.o.x-g.x)/l*8,g.y+(g.o.y-g.y)/l*10,9,0,TAU);x.fill();}pill("내 눈",g.x,g.y-34,1);
  if(g.m>0){x.save();x.globalAlpha=g.c?1:.8;x.fillStyle="#3a4766";rr(440,24,400,26,13);x.fill();x.fillStyle=RR;rr(440,24,Math.max(26,400*g.m),26,13);x.fill();x.restore();tag("눈 마주침",640,82,g.c?RD:"#fff",26);}
  box(this,g.n/g.N,"#7be0a4","본 것 "+g.n+" / "+g.N);clock(1-g.t/this.lim);},
 res(ok){if(ok){spr("ms",380,650,300,{flip:1});tag("휘~ ♪",300,170+Math.sin(T*6)*8,"#fff",40);spr("ld1",870,650,300,{flip:1});bub("거참, 사람들이 정이 없어!",870,110,{z:26});}else{spr("oops",400,650,300);spr("ld0",820,650,340);spr("ld2",1080,650,300);bub("내가 왕년에 말이야!!!",830,80,{z:34});}}},
sumo:{name:"엉덩이 스모",say:"빈자리 하나에 엉덩이 둘",cmd:"밀어내라!",keys:[kA,kD,{t:"번갈아 밀기"},kW,{t:"돌진하면 들기"}],lim:13,
 SAY:{h:"힘을 모아 한 번에 크게 부딪친다",r:"두세 번 연달아 부딪친다",p:"밀다가 쏙 뺀다. 빼는 동안은 손을 뗄 것"},
 start(g){{const so=CG&&CG.so;g.dr=lv(g,[.22,.3,.36])/(so?rvK(CG,so):1);}g.fk=lv(g,[0,.34,.45]);g.wk=lv(g,[1.25,1,.88]);g.p=0;g.v=0;g.l=0;g.st="push";g.s=0;g.w=1.3;g.lf=0;g.cd=0;g.k=0;g.sq=0;g.last=null;g.j=0;g.cb=0;g.np=0;const P=g.P=pat(g,"sumo",SUMO_P);this.say=this.SAY[P];},
 key(g,c){if(c==="KeyW"){if(g.cd<=0&&g.lf<=0){g.lf=.5;g.cd=g.P==="r"?.62:.95;SFX.pop();}return;}if(c!=="KeyA"&&c!=="KeyD")return;
  if(g.st==="gone"){if(g.s>lv(g,[.35,.25,.2])){g.st="hit";g.s=0;g.sl=0;g.j=1;g.v=0;g.p-=.28;pop("휘청~!",640,300,RD,70);SFX.bang();shake=.35;}return;}
  if(c===g.last||g.lf>0)return;g.last=c;g.v+=.21;g.sq=.12;SFX.step();},
 tick(g,dt){g.s+=dt;g.lf-=dt;g.cd-=dt;g.sq-=dt;g.v*=Math.pow(.03,dt);g.p+=(g.v-(g.dr+.028*g.t))*dt*(g.lf>0||g.st==="gone"?0:1);g.j*=Math.pow(.02,dt);
  /* 쏙 빼기: 움츠림(shr) → 빠짐(gone). 빠진 동안 밀면 휘청 */
  if(g.st==="push"&&g.s>g.w&&g.P==="p"&&(!g.k||Math.random()<.65)){g.st="shr";g.s=0;g.fq=g.k>1&&Math.random()<g.fk;g.L=Math.max(.5,.8-.06*g.k++)*g.wk;g.np++;SFX.tick();}
  else if(g.st==="shr"&&g.s>g.L){g.s=0;if(g.fq){g.st="push";g.w=rnd(.4,.8);pop("빼는 척~",890,220,"#fff",32);}else{g.st="gone";g.v=0;SFX.pop();}}
  else if(g.st==="gone"&&g.s>.8){g.st="hit";g.s=0;g.sl=1;g.p+=.42;pop("엉덩방아!",900,250,GR,56);SFX.bang();}
  else if(g.st==="push"&&g.s>g.w&&g.P==="r"){g.st="warn";g.s=0;g.cb=g.k>1&&Math.random()<.6?3:2;g.c0=g.cb;g.L=Math.max(.52,.85-.07*g.k++)*g.wk;SFX.tick();}
  else if(g.st==="push"&&g.s>g.w){g.st=g.k>1&&Math.random()<g.fk?"fake":"warn";g.s=0;g.L=Math.max(.52,.85-.07*g.k++)*g.wk;SFX.tick();}
  else if(g.st==="fake"&&g.s>g.L*.8){g.st="push";g.s=0;g.w=rnd(.4,.8);pop("후~ 힘들다",890,220,"#fff",32);}
  else if(g.st==="warn"&&g.s>g.L){g.st="hit";g.s=0;g.cb--;if(g.lf>0){g.p+=g.P==="r"?.21:.42;g.sl=1;pop("미끌~!",900,250,GR,60);SFX.pop();}else{g.p-=g.P==="r"?.2:.44;g.sl=0;g.j=1;pop("쿵!!",640,300,RD,76);SFX.bang();shake=.45;}g.v=0;}
  /* 연타: 0.2초 뒤에 바로 다음 것. 마지막은 한 박자 늦게 오기도 */
  else if(g.st==="hit"&&g.cb>0&&g.s>.2){g.st="warn";g.s=0;g.L=.78*g.wk*(g.cb===1&&Math.random()<g.fk?1.5:1)-.2;SFX.tick();}
  else if(g.st==="hit"&&g.s>.45){g.st="push";g.s=0;g.w=rnd(.9,1.6);}
  if(g.p>=1)return end(1,"엉덩이로 이겼다!","맞수가 통로로 굴러떨어졌다");if(g.p<=-1)return end(0,"튕겨 나갔다!","맞수가 앉았다");if(g.t>this.lim)return g.p>0?end(1,"판정승!","조금 더 차지했다"):end(0,"판정패!","맞수가 앉았다");},
 draw(g){bg(.3);const m=300,c=640+g.p*250,w=g.st==="warn"||g.st==="fake",sh=g.st==="shr",gn=g.st==="gone",ch=w||sh?cl(g.s/g.L,0,1):0,by=470,lf=g.lf>0?Math.sin(cl(g.lf/.5,0,1)*Math.PI)*70:0,hit=g.st==="hit"&&g.s<.3,ox=c+128+(w?ch*46:sh?ch*26:gn?26+190*ez(g.s/.15):0)+(hit?(g.sl?-150*Math.sin(g.s/.3*Math.PI):-60*Math.sin(g.s/.3*Math.PI)):0),mx=c-128-(g.j*60);
  x.fillStyle="#5d9bd8";x.strokeStyle=I;x.lineWidth=8;const seat=()=>{rr(290,by+48,700,104,16);x.fillStyle="#5d9bd8";x.fill();x.stroke();rr(278,by+26,724,54,22);x.fillStyle="#a5d8ff";x.fill();x.stroke();};
  const up=(n,a,l,r,j)=>{x.save();x.beginPath();x.rect(0,0,W,by+30-l);x.clip();spr(n,a+(j||0),by+.42*m-l,m,{rot:r});x.restore();};
  up("sbo",ox,0,w?.1:gn?.34:sh?-.1:hit?-.2:Math.sin(T*8)*.02,w?Math.sin(T*50)*5:0);up("sbm",mx,lf,g.sq>0?.07:-.02);
  bum(ox,by+6,96*(sh?1-ch*.2:1+ch*.34),"#4a3f5c",hit?.6:0);bum(mx,by+6-lf,96,"#3a4a63",g.sq>0?.5:0);seat();bum(ox,by+6,96*(sh?1-ch*.2:1+ch*.34),"#4a3f5c",hit?.6:0);bum(mx,by+6-lf,96,"#3a4a63",g.sq>0?.5:0);
  if(lf>8){tag("읏차",mx-120,by-60-lf,"#fff",30);}if(g.sq>0)tag("끙!",mx-120,by-200,"#fff",40);pill("나",mx,86-lf,1);pill("맞수",ox,86);
  if(w){tag("흐읍…!",ox+60,150,Y,44);x.save();x.lineWidth=12;x.strokeStyle=ch>.55?RR:Y;x.beginPath();x.arc(ox,by,140,-Math.PI/2,-Math.PI/2+TAU*ch);x.stroke();x.restore();if(g.k<3&&g.st==="warn")key("W",mx-30,by-250+Math.sin(T*20)*5,g.lf>0,34);}
  if(w&&g.P==="r")for(let i=0;i<g.c0;i++){x.fillStyle=i<g.c0-g.cb?"#4a5264":RR;x.strokeStyle=I;x.lineWidth=5;x.beginPath();x.arc(ox+168,190+i*42,15,0,TAU);x.fill();x.stroke();}
  if(sh){tag("스윽…",ox+60,150,"#4fd1ff",44);x.save();x.lineWidth=12;x.strokeStyle="#4fd1ff";x.beginPath();x.arc(ox,by,140,-Math.PI/2,-Math.PI/2+TAU*ch);x.stroke();x.restore();}
  if(gn)tag("쏙!",ox,150,"#4fd1ff",60);if((sh||gn)&&(gn||g.np<3))tag("손 떼!",mx-30,by-250+Math.sin(T*20)*5,gn?RD:"#fff",gn?56:40);
  const a=290,ww=700;x.save();rr(a,by+92,ww,26,13);x.clip();x.fillStyle="#d93a7c";x.fillRect(a,by+92,ww,26);x.fillStyle="#2f6fdb";x.fillRect(a,by+92,ww*(g.p+1)/2,26);x.restore();
  box({name:this.name,keys:this.keys},1-g.t/this.lim,Y,"남은 시간");},
 res(ok){if(ok){spr("cheer",430,650,300,{sy:1+Math.sin(T*14)*.03});spr("roll"+(Math.floor(T*9)%8),880,440,300);bub("내 엉덩이가아~!",900,170,{z:30});}else{spr("oops",380,650,300,{rot:-.5});x.save();x.fillStyle="#a5d8ff";x.strokeStyle=I;x.lineWidth=8;rr(700,540,360,90,24);x.fill();x.stroke();x.restore();spr("sbo",880,690,340);bum(880,540,130,"#4a3f5c",.3);bub("여기가 명당이네~",880,100,{z:28});}}},
shush:{out:[880,330],name:"다 같이 쉿!",say:"옆 승객들과 눈이 맞았다. 눈짓한 차례대로 한꺼번에 쉿!",cmd:"차례를 외워라!",keys:[kA,kS,kD,{t:"눈짓한 차례대로 쉿 시키기"}],X:[430,665,900,1120],KN:["A","S","D","Space"],KC:{KeyA:0,KeyS:1,KeyD:2,Space:3},NT:[523,659,784,988],
 start(g){g.n4=g.lv===3?4:3;g.LN=lv(g,[[3,3,4],[3,4,5],[4,5,6]]);g.sp=lv(g,[.74,.56,.46]);g.P=pat(g,"shush",SHUSH_P);g.rd=0;g.vol=1;g.ms=0;g.sh=[9,9,9,9];this.mk(g,.5);},
 mk(g,w){const n=g.LN[g.rd],q=[];let o;while(q.length<n){do o=Math.random()*g.n4|0;while(q.length&&o===q[q.length-1]);q.push(o);}if(g.P==="b"){for(let i=0;i<n/2|0;i++)q[n-1-i]=q[i];if(n%2===0){q[n/2]=pick([0,1,2].filter(v=>v!==q[n/2-1]&&v!==q[n/2+1]));}for(let i=1;i<n;i++)if(q[i]===q[i-1])return this.mk(g,w);}g.q=q;g.ph="show";g.s=-w;g.i=0;g.tm=q.map((_,i)=>g.P==="p"?(i>>1)*g.sp*1.75+(i%2)*g.sp*.55:i*g.sp);g.on=-1;},
 key(g,c){const i=this.KC[c];if(i==null||i>=g.n4)return;if(g.ph!=="ask"){if(g.ph==="show")pop("아직 보는 중!",640,250,"#fff",32);return;}if(g.q[g.i]===i){g.sh[i]=0;g.i++;g.s=0;noi(.22,.16,3000);tone(this.NT[i],.12,"triangle",.06);pop("쉿!",this.X[i],240,GR,40);if(g.i>=g.q.length){g.vol=Math.max(.15,g.vol-.29);g.rd++;g.ph="ok";g.s=0;SFX.yum();}}else this.no(g,"차례가 틀렸다");},
 no(g,s){g.ms++;g.vol=Math.min(1.35,g.vol+.18);g.ph="no";g.s=0;SFX.bad();shake=.3;pop(s,640,250,RD,44);},
 tick(g,dt){for(let i=0;i<4;i++)g.sh[i]+=dt;g.s+=dt;
  if(g.ph==="show"){let o=-1;g.tm.forEach((s,i)=>{if(g.s>=s&&g.s<s+Math.min(.42,g.sp*(g.P==="p"?.48:.8)))o=i;});if(o>=0&&o!==g.on){tone(this.NT[g.q[o]],.16,"triangle",.1);}g.on=o;if(g.s>g.tm[g.tm.length-1]+g.sp+.12){g.ph="ask";g.s=0;g.i=0;SFX.go();}}
  else if(g.ph==="ask"){if(g.s>lv(g,[3,2.2,1.7]))this.no(g,"머뭇거렸다");}
  else if(g.ph==="ok"&&g.s>.8){if(g.rd>=3)return end(1,"칸이 조용해졌다!","머쓱해져서 다음 역에 내린다");this.mk(g,.35);}
  else if(g.ph==="no"&&g.s>.9){if(g.ms>=3)return end(0,"목소리가 더 커졌다!","옆 승객들도 고개를 돌렸다");this.mk(g,.35);}},
 draw(g){bg(.34);const v=g.vol,j=Math.sin(T*34)*4*v;x.save();x.globalAlpha=.16*v;x.fillStyle="#ff5a5f";for(let i=0;i<5;i++){const a=-.55+i*.26;x.beginPath();x.moveTo(230,300);x.lineTo(230+Math.cos(a)*1200,300+Math.sin(a)*1200);x.lineTo(230+Math.cos(a+.13)*1200,300+Math.sin(a+.13)*1200);x.fill();}x.restore();
  const lm=150+130*Math.min(1.15,v);spr(g.ph==="ok"?"ld1":Math.floor(T*6)%2?"ld0":"ld2",165+j,628,lm,{flip:1});const z=Math.min(32,14+18*v);bub(g.ph==="ok"?["어, 음…","크흠…","……"][cl(g.rd-1,0,2)]:pickN(["내가 왕년에 말이야!!","여보세요? 어! 어!!","요즘 젊은 것들은!!"],g.rd+g.ms),cl(110+z*3,150,225),110+(1-Math.min(1,v))*170,{z,d:-20,rot:Math.sin(T*20)*.02*v});
  const m=245;for(let i=0;i<g.n4;i++){const a=this.X[i],on=g.ph==="show"&&g.on>=0&&g.q[g.on]===i,sh=g.sh[i]<.5||g.ph==="ok",hop=on?Math.sin(cl((g.s-g.tm[g.on])/.3,0,1)*Math.PI)*16:0;if(on){x.fillStyle="rgba(255,224,102,.5)";x.beginPath();x.ellipse(a,410,120,190,0,0,TAU);x.fill();}if(i<3)spr("sh"+i+(sh?"s":on?"g":"n"),a,622-hop,m);else spr(sh?"msh":on?"mblk":"mblk0",a,612-hop,230);if(on){tag("찡긋!",a,190,Y,38);star(a+50,262,22);}if(sh&&g.sh[i]<.5)tag("쉿!",a+62,300,"#fff",36);cap(this.KN[i]==="Space"?"␣":this.KN[i],a,566,24,on||g.ph==="ask"&&g.sh[i]<.2);if(i===3){pill("나",a,150,1);t("Space",a,534,16,"#fff",{st:5});}}
  /* 몇 번째까지 했나 */
  const n=g.q.length;x.fillStyle="rgba(20,26,34,.95)";rr(740-n*27-20,24,n*54+40,60,30);x.fill();x.lineWidth=4;x.strokeStyle=g.ph==="ask"?GR:"#ffb38a";x.stroke();for(let i=0;i<n;i++){const d=g.ph==="ok"||g.ph==="ask"&&i<g.i||g.ph==="show"&&i<=g.on;x.fillStyle=d?(g.ph==="show"?"#ffb38a":GR):"#3a4766";x.beginPath();x.arc(740+(i-(n-1)/2)*54,54,16,0,TAU);x.fill();}
  tag(g.ph==="show"?"눈짓을 보기":g.ph==="ask"?"그대로 쉿!":g.ph==="ok"?"좋아!":"다시!",740,128,g.ph==="show"?"#ffb38a":g.ph==="no"?RD:GR,36);
  if(g.ph==="ask"){const f=1-g.s/lv(g,[3,2.2,1.7]);x.fillStyle="#3a4766";rr(640,142,200,10,5);x.fill();x.fillStyle=f<.35?RR:GR;rr(640,142,Math.max(10,200*f),10,5);x.fill();}
  lives(3-g.ms,3,1170);box(g.n4>3?{name:this.name,keys:[kA,kS,kD,kSp,{t:"눈짓한 차례대로 쉿 시키기"}]}:this,g.rd/3,"#7be0a4","조용해진 만큼 "+g.rd+" / 3");},
 res(ok){if(ok){for(let i=0;i<3;i++)spr("sh"+i+"s",130+i*165,640,260);spr("msh",660,650,265);spr("ld1",1130,650,230);bub("…실례했습니다",1120,170,{z:20});tag("쉿!!!",400,130,"#fff",70);}else{spr("oops",400,650,300);spr("ld0",830,650,300);spr("ld2",1100,650,300);bub("왜 다들 나만 갖고 그래!!!",830,86,{z:34});}}},
plug:{out:[590,300],name:"이어폰 꽂기",say:"줄이 빠진 줄도 모르고 온 칸에 다 들리게 본다",cmd:"꽂아라!",keys:[kW,kA,kS,kD,{t:"또는 마우스"},kSp,{t:"고리가 차면"}],
 TG:[["소리 줄이기 단추",-104,-60],["멈춤 단추",0,-20],["이어폰 구멍",0,172]],
 start(g){g.lim=lv(g,[18,15,13.5]);g.x=640;g.y=560;g.n=0;g.no=0;g.mxn=lv(g,[5,4,4]);g.rs=lv(g,[[50,46,38],[40,38,31],[36,34,29]]);g.w=lv(g,[.95,1.35,1.55]);g.ct=lv(g,[.45,.7,.8]);g.cg=0;g.P=pat(g,"plug",PLUG_P);g.f=rnd(0,TAU);g.j=[0,0];g.jt=[0,0];g.jn=1.2;g.st=9;g.c=.4;g.lk=0;g.ax=g.x;g.ay=g.y;g.mm=0;this.mv(g,0);},
 mv(g,dt){g.f+=dt*g.w*(1+.12*g.n);const f=g.f;let a=0,b=0;if(g.P==="h"){a=Math.sin(f)*270;b=Math.sin(f*2.3)*18;}else if(g.P==="o"){a=Math.cos(f)*200;b=Math.sin(f)*92;}else if(g.P==="8"){a=Math.sin(f*.8)*250;b=Math.sin(f*1.6)*86;}else{a=Math.sin(f*.55)*130;b=Math.sin(f*.8)*30;g.jn-=dt;if(g.jn<=0){g.jn=rnd(.9,1.5)/Math.sqrt(g.w);g.jt=[rnd(-190,190),rnd(-70,60)];shake=.12;SFX.step();}g.j[0]+=(g.jt[0]-g.j[0])*Math.min(1,dt*9);g.j[1]+=(g.jt[1]-g.j[1])*Math.min(1,dt*9);}g.hx=640+a+g.j[0];g.hy=300+b+g.j[1];g.ro=Math.sin(f*1.3)*.05;},
 tp(g){const q=this.TG[Math.min(2,g.n)];return [g.hx+q[1]*Math.cos(g.ro)-q[2]*Math.sin(g.ro),g.hy+q[2]*Math.cos(g.ro)+q[1]*Math.sin(g.ro)];},
 stab(g){if(g.lk>0||g.n>2)return;g.lk=.32;g.st=0;const [a,b]=this.tp(g),d=Math.hypot(a-g.x,b-g.y),q=g.rs[g.n];if(d<q*1.3&&g.cg>=1){g.cg=0;pop(["소리 줄었다!","멈췄다!","쏙!"][g.n],a,b-70,GR,52);SFX.yum();g.n++;if(g.n>2){g.dn=.35;}}else{g.no++;pop(d<q*1.3?"덜 겨눴다!":d<q*2?"아깝다!":"헛손질!",g.x,g.y-60,RD,44);g.cg=0;SFX.bad();shake=.22;if(g.no>=g.mxn)return end(0,"소리만 더 커졌다!","노래방이 됐다. 잃는 것은 없음");}},
 key(g,c){if(c==="Space")this.stab(g);},click(g){this.stab(g);},
 mouse(g,dx,dy){if(MK.KeyA||MK.KeyD||MK.KeyW||MK.KeyS)return;g.ax=cl(g.ax+dx,120,1160);g.ay=cl(g.ay+dy,60,585);g.mm=.6;},   // 마우스를 움직인 만큼 손끝이 따라감 (시안의 커서 자리 대신. 빠르기는 시안과 같은 820)
 tick(g,dt){g.lk-=dt;g.st+=dt;if(g.dn){g.dn-=dt;if(g.dn<=0)return end(1,"칸이 조용해졌다!","줄이 빠진 줄 몰랐다며 다음 역에 내렸다");return;}this.mv(g,dt);const a=ax(),b=ay(),q=Math.hypot(a,b)||1;if(a||b){g.x+=a/q*470*dt;g.y+=b/q*470*dt;g.mm=0;}else if((g.mm-=dt)>0){const ex=g.ax-g.x,ey=g.ay-g.y,l=Math.hypot(ex,ey),s=Math.min(l,820*dt);if(l>1){g.x+=ex/l*s;g.y+=ey/l*s;}}g.x=cl(g.x,120,1160);g.y=cl(g.y,60,585);if(!(g.mm>0)){g.ax=g.x;g.ay=g.y;}{const [a2,b2]=this.tp(g),ok=Math.hypot(a2-g.x,b2-g.y)<g.rs[g.n],o=g.cg;g.cg=cl(g.cg+(ok?dt/g.ct:-dt*1.1),0,1);if(o<1&&g.cg>=1)SFX.go();}if(Math.floor(g.t*3)!==Math.floor((g.t-dt)*3)&&g.n<2)mel([523,587,659,784,659,587][Math.floor(g.t*3)%6],0,.1);if(g.t>g.lim)return end(0,"내릴 때까지 다 들었다!","끝내 못 꽂았다. 잃는 것은 없음");},
 draw(g){bg(.5);spr(g.n>=2?"sph1":"sph0",640,1540,800,{rot:Math.sin(T*6)*.02,a:1});x.fillStyle="rgba(12,16,24,.3)";x.fillRect(0,0,W,H);
  const n=Math.min(2,g.n);x.save();x.translate(g.hx,g.hy);x.rotate(g.ro);x.lineJoin="round";for(const d of[-1,1]){mitt(d*108,110,1.3,vendC().hand);}x.fillStyle="#15151c";x.strokeStyle=I;x.lineWidth=8;rr(-98,-176,196,352,28);x.fill();x.stroke();x.lineWidth=3;x.strokeStyle="#5d6b80";rr(-94,-172,188,344,25);x.stroke();x.fillStyle=g.n>=2?"#39455c":"#ffd9e6";rr(-80,-150,160,290,12);x.fill();
  if(g.n<2){x.save();rr(-80,-150,160,290,12);x.clip();spr("dn"+(Math.floor(T*6)%3),0,120,122);x.restore();tag("♬",-48,-96+Math.sin(T*8)*8,Y,34);tag("♪",50,-110+Math.sin(T*8+2)*8,Y,34);}else{t("멈춤",0,-60,30,"#fff",{w:900});}
  x.fillStyle="rgba(20,26,34,.78)";x.beginPath();x.arc(0,-20,30,0,TAU);x.fill();x.fillStyle="#fff";if(g.n<2){x.fillRect(-12,-34,9,28);x.fillRect(4,-34,9,28);}else{x.beginPath();x.moveTo(-9,-36);x.lineTo(17,-20);x.lineTo(-9,-4);x.fill();}
  x.fillStyle="#7d8894";x.strokeStyle=I;x.lineWidth=5;rr(-112,-92,18,64,8);x.fill();x.stroke();x.fillStyle="#000";x.strokeStyle="#c9d2da";x.lineWidth=5;x.beginPath();x.arc(0,166,11,0,TAU);x.fill();x.stroke();x.restore();
  if(g.n<3){const [a,b]=this.tp(g),q=g.rs[n],on=g.cg>=1;x.lineWidth=9;x.strokeStyle=I;x.beginPath();x.arc(a,b,q+4,0,TAU);x.stroke();x.lineWidth=5;x.strokeStyle=on?GR:Y;x.setLineDash([12,8]);x.lineDashOffset=-T*40;x.stroke();x.setLineDash([]);if(g.cg>0){x.lineCap="round";for(const [w,c] of[[20,I],[12,on?GR:"#4fd1ff"]]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();x.arc(a,b,q+16,-Math.PI/2,-Math.PI/2+TAU*g.cg);x.stroke();}}t((n+1)+". "+this.TG[n][0],cl(a,200,1080),b-q-36,26,on?GR:Y,{st:9,w:900});if(on)key("Space",cl(g.x+60,60,1100),g.y-70+Math.sin(T*20)*4,0,28);}
  /* 손끝, 마지막에는 이어폰 끝 */
  const u=g.st<.16?Math.sin(g.st/.16*Math.PI)*18:0;if(n===2){for(const [w,c] of[[14,I],[7,"#fff"]]){x.lineWidth=w;x.strokeStyle=c;x.lineCap="round";x.beginPath();x.moveTo(g.x,g.y+80-u);x.quadraticCurveTo(g.x+60,g.y+190,1010,760);x.stroke();}x.save();x.translate(g.x,g.y-u);x.strokeStyle=I;x.lineWidth=5;x.fillStyle=Y;rr(-7,0,14,34,4);x.fill();x.stroke();x.fillStyle="#fff";rr(-17,32,34,50,9);x.fill();x.stroke();x.restore();mitt(g.x+16,g.y+92-u,1.15,meCol().hand);}else{arm(cl(g.x+220,500,1240),790,g.x+10,g.y+60-u,meCol().arm,62);x.fillStyle=meCol().hand;x.strokeStyle=I;x.lineWidth=6;rr(g.x-14,g.y-6-u,28,66,14);x.fill();x.stroke();mitt(g.x+10,g.y+62-u,1.2,meCol().hand);}
  /* 새는 소리: 빗나갈수록 화면을 가린다 */
  const c=g.n>=2?0:g.no*3+3-g.n*2+(g.n<2?1:0);for(let i=0;i<c;i++){const p=(T*.32+i*.137)%1,a=i*2.4;x.save();x.globalAlpha=Math.min(.95,2*(1-p));t(i%2?"♪":"♬",g.hx+Math.cos(a)*(90+p*520),g.hy+Math.sin(a)*(60+p*320),44+g.no*16,["#ff6b9d","#ffe066","#7be0a4","#9fd8ff"][i%4],{st:10,w:900});x.restore();}
  lives(g.mxn-g.no,g.mxn,190);box(this,g.n/3,"#7be0a4",g.n>2?"다 됐다":"할 것 "+(g.n+1)+" / 3");clock(1-g.t/g.lim);},
 res(ok){if(ok){joy(300);spr("sph1",900,1407,640);bub("어… 고마워요?",900,190,{z:32});tag("(몰랐음)",1140,330,"#fff",28);}else{spr("sad",330,650,300);spr("sph0",900,1407,640,{rot:Math.sin(T*8)*.02});for(let i=0;i<9;i++)t(i%2?"♪":"♬",520+(i*83)%680,140+(i*127)%330+Math.sin(T*7+i)*18,60,["#ff6b9d","#ffe066","#7be0a4"][i%3],{st:12,w:900});}}},
bag:{out:[640,300],name:"가방 앞으로",say:"통화하느라 등 뒤의 가방이 다 치는 줄 모른다",cmd:"빙글 돌려라!",keys:[kW,kD,kS,kA,{t:"시계 방향으로 차례대로"}],O:["W","D","S","A"],
 start(g){g.lim=lv(g,[13,11.5,10]);g.p=0;g.d=1;g.i=0;g.sl=lv(g,[.03,.06,.085]);g.stp=1/lv(g,[16,24,30]);g.P=pat(g,"bag",BAG_P);g.fp=g.P==="1"?[]:g.P==="2"?[rnd(.4,.6)]:[rnd(.25,.38),rnd(.6,.75)];if(g.P==="1"){g.stp*=.84;g.sl*=1.15;}g.w=0;g.fl=0;g.bad=9;g.say="";g.vp=0;g.q=0;},
 key(g,c){const k=LK[c];if(!k||g.fl>0)return;if(k===this.O[g.i]){g.i=(g.i+g.d+4)%4;const o=g.p;g.p=Math.min(1,g.p+g.stp);g.q=0;SFX.step();if(Math.floor(o*6)!==Math.floor(g.p*6)){pop(pick(["빙글","스윽","휙"]),430+rnd(-120,120),200,"#fff",36);}if(g.fp.length&&g.p>=g.fp[0]){g.fp.shift();g.fl=.7;g.d*=-1;g.i=(this.O.indexOf(k)+g.d+4)%4;g.say=pick(["어? 뭐라고?!","잠깐, 안 들려!","진짜? 대박!"]);SFX.tick();shake=.15;}}else{g.p=Math.max(0,g.p-.07);g.bad=0;SFX.bad();pop("미끌!",560,300,RD,44);}},
 tick(g,dt){g.bad+=dt;g.q+=dt;if(g.fl>0){g.fl-=dt;if(g.fl<=0)g.say="";}else if(g.q>.32)g.p=Math.max(0,g.p-g.sl*dt*(g.q>.8?2.4:1));g.vp+=(g.p-g.vp)*Math.min(1,dt*14);if(g.p>=1)return end(1,"가방이 앞으로 왔다!","이제 아무도 안 맞는다. 다음 역에서 내렸다");if(g.t>g.lim)return end(0,"통화가 끝나 돌아섰다!","휙 도는 가방에 맞았다");},
 fr(g){const f=g.vp*6;return Math.round(g.d>0?f:12-f)%12;},
 draw(g){bg(.16);const m=300,cx=380,u=g.fl>0?Math.cos(cl(1-g.fl/.7,0,1)*Math.PI):0;x.fillStyle="rgba(20,24,40,.25)";x.beginPath();x.ellipse(cx,592,110,22,0,0,TAU);x.fill();
  spr("wm"+this.fr(g),cx,590,m,{sx:g.fl>.35?Math.max(.15,Math.abs(u)):g.fl>0?Math.max(.15,Math.abs(u)):1,rot:g.bad<.25?Math.sin(T*50)*.04:0});pill(who()||"백팩 승객",cx,64);if(g.say)bub(g.say,cx+190,120,{z:32,d:-90,dx:-30});else tag(pickN(["아니 글쎄~","응응, 그래서?","ㅋㅋㅋㅋ"],Math.floor(T/1.6)),cx+180,120,"#fff",28);
  /* 손 둘이 가방을 돌린다 */
  const th=(this.fr(g)/12)*TAU,ha=cx-Math.sin(th)*150,hb=330+Math.cos(th)*-14;arm(cx-250,760,ha-40,hb+10,meCol().arm,56);mitt(ha-40,hb+10,1.1,meCol().hand);arm(cx+270,760,ha+44,hb+40,meCol().arm,56);mitt(ha+44,hb+40,1.1,meCol().hand);
  /* 둥글게 놓인 글자판 */
  const kx=930,ky=310,r=138,P=[[0,-r],[r,0],[0,r],[-r,0]];x.fillStyle="rgba(20,26,34,.9)";x.beginPath();x.arc(kx,ky,226,0,TAU);x.fill();x.lineWidth=5;x.strokeStyle=g.fl>0?RR:Y;x.stroke();const sp=T*g.d*3;x.lineWidth=16;x.strokeStyle=g.fl>0?RD:"#4fb6ff";x.lineCap="round";for(let i=0;i<2;i++){const a=sp+i*Math.PI;x.beginPath();x.arc(kx,ky,66,a,a+2,false);x.stroke();const e=g.d>0?a+2:a;x.save();x.translate(kx+Math.cos(e)*66,ky+Math.sin(e)*66);x.rotate(e+(g.d>0?Math.PI/2:-Math.PI/2));x.fillStyle=x.strokeStyle;x.beginPath();x.moveTo(26,0);x.lineTo(-8,-22);x.lineTo(-8,22);x.closePath();x.fill();x.restore();}
  this.O.forEach((k,i)=>{const on=i===g.i&&g.fl<=0,n2=i===(g.i+g.d+4)%4&&g.fl<=0;cap(k,kx+P[i][0],ky+P[i][1],on?48+Math.sin(T*14)*3:36,on||MK[LC[k]],!on&&!n2);});
  if(g.fl>0)tag("반대로 돌아섰다!",kx,54,RD,44);else tag(g.d>0?"시계 방향":"시계 반대 방향",kx,54,g.d>0?"#fff":RD,34);
  box({name:this.name,keys:g.d>0?this.keys:[kW,kA,kS,kD,{t:"시계 반대 방향으로"}]},g.p,"#7be0a4","돌린 만큼");clock(1-g.t/g.lim);},
 res(ok){if(ok){joy(400);spr("wmh",860,650,300);bub("어머, 죄송해요!",860,110,{z:32});}else{spr("oops",430,650,300,{rot:Math.sin(T*8)*.06});for(let i=0;i<4;i++)star(430+Math.cos(T*3+i*1.6)*110,150+Math.sin(T*3+i*1.6)*36,20);spr("wm"+(Math.floor(T*10)%12),860,650,300);bub("어, 나 이제 내려~",860,100,{z:28});}}},
report:{out:[640,330],name:"몰래 신고하기",say:"지하철 보안관에게 몰래 문자를 보낸다. 눈이 마주치면 끝",cmd:"몰래 쳐라!",keys:[kW,kA,kS,kD,{t:"뜬 글자 치기"},kSp,{t:"누르고 숨기기"}],
 MS:["보안관님여기손톱깎는분이있어요","삼호차에서발톱이날아다녀요빨리요","또각또각소리에잠을못자요살려주세요"],
 start(g){g.lim=lv(g,[25,24,24]);const n=lv(g,[14,21,24]);g.s=(pick(this.MS)+"제발지금바로와주세요부탁드려요정말").slice(0,n);let l=null;g.q=[...g.s].map((_,i)=>{let k;do k=pick(["W","A","S","D"]);while(k===l&&Math.random()<.7);l=k;return k;});g.i=0;g.lk=0;g.st="cut";g.w=rnd(1.4,2);g.life=lv(g,[2,1,1]);g.hid=0;g.P=pat(g,"report",REPORT_P);g.c=0;g.cs=0;},
 nx(g){const l=lv(g,[1.25,1,.9]);return (g.P==="q"?rnd(.9,1.7):g.P==="l"?rnd(2,3.1):rnd(1.1,2.1))*l;},
 key(g,c){const k=LK[c];if(!k||g.hid||g.lk>0)return;if(k===g.q[g.i]){g.i++;beep(700+g.i*12,.04,"square",.03);if(g.i>=g.q.length)return end(1,"보안관이 왔다!","문자 한 통에 바로 출동. 다음 역에서 같이 내렸다");}else{g.lk=.28;g.i=Math.max(0,g.i-1);pop("오타!",930,150,RD,38);SFX.bad();}},
 tick(g,dt){g.lk-=dt;g.w-=dt;g.hid=!!MK.Space;g.cs+=dt;const wn=lv(g,[.8,.58,.46]);
  if(g.st==="cut"){if(g.cs>.55){g.cs=0;noi(.03,.08,4000);}if(g.w<=0){g.st="warn";g.w=wn;g.fk=g.P==="f"&&g.c>0&&Math.random()<.45;g.c++;SFX.tick();}}
  else if(g.st==="warn"&&g.w<=0){if(g.fk){g.st="cut";g.w=rnd(.35,.9);pop("재채기였다",390,130,"#fff",30);}else{g.st="look";g.lt=0;g.w=(g.P==="q"?rnd(.55,.8):g.P==="l"?rnd(1.5,2.3):rnd(.8,1.2));g.sn=0;}}
  else if(g.st==="look"){g.lt+=dt;if(!g.hid&&g.lt>.1&&!g.sn){g.sn=1;g.life--;shake=.35;SFX.bang();if(g.life<=0)return end(0,"딱 걸렸다!","손톱이 이쪽으로 날아온다");pop("지금 뭐 해요?",390,130,RD,46);g.i=Math.max(0,g.i-3);}if(g.w<=0){g.st="cut";g.w=this.nx(g);}}
  if(g.t>g.lim)return end(0,"내릴 역이 됐다!","끝내 다 못 보냈다");},
 draw(g){bg(.3);const lo=g.st==="look",wa=g.st==="warn";if(lo){x.save();x.globalAlpha=.34;x.fillStyle=RR;x.beginPath();x.moveTo(400,265);x.lineTo(1280,-60);x.lineTo(1280,720);x.closePath();x.fill();x.restore();}
  spr(lo?"nlk":"nl"+(Math.floor(g.cs/.28)%2),340,640,365,{flip:lo,rot:wa?Math.sin(T*40)*.012:0});pill(who()||"손발톱 깎는 승객",340,74);if(!lo)tag("또각",470,430+Math.sin(T*9)*8,"#fff",30);if(wa){t("!",490,230,130,Y,{st:22,w:900});tag("Space로 숨겨!",560,110,Y,38);}if(lo)tag(g.hid?"…":"지긋이",470,190,g.hid?"#fff":RD,44);
  /* 휴대폰: 숨기면 아래로 내려간다 */
  g.hy=(g.hy||0)+((g.hid?1:0)-(g.hy||0))*.35;const px=900,py=300+g.hy*380;x.save();x.translate(px,py);x.fillStyle="#15151c";x.strokeStyle=I;x.lineWidth=8;rr(-190,-262,380,560,40);x.fill();x.stroke();x.lineWidth=3;x.strokeStyle="#5d6b80";rr(-185,-257,370,550,36);x.stroke();x.fillStyle="#dfe8f2";rr(-168,-232,336,500,20);x.fill();x.fillStyle="#1c2f58";rr(-168,-232,336,50,20);x.fill();t("지하철 보안관에게 문자",0,-198,21,"#fff",{w:900});
  const n=g.i,PL=11,rows=Math.ceil(g.s.length/PL);x.fillStyle="#fff";x.strokeStyle="#9fb2c9";x.lineWidth=3;rr(-154,-166,308,rows*34+22,14);x.fill();x.stroke();F_(25,800);x.textAlign="center";[...g.s].forEach((c,i)=>{x.fillStyle=i<n?I:"#c3ccd8";x.fillText(c,-133+(i%PL)*26.5,-128+(i/PL|0)*34);});
  if(g.lk>0)t("오타",0,24,30,RR,{w:900,st:7,sc:"#fff"});
  for(let j=3;j>=0;j--){const k=g.q[n+j];if(k)cap(k,-104+j*(j?74:0)+(j?22:0),110,j?28:46,!j&&g.lk<=0,j>0);}t("이 글자를 치기",-60,196,20,"#5d6862",{w:800});x.restore();if(g.hy<.5){mitt(px-204,py+218,1.4,meCol().hand);mitt(px+204,py+218,1.4,meCol().hand);}else tag(lo?"안 들켰다…":"숨기는 중",900,340,lo?GR:"#fff",40);
  if((g.life||0)>1||g.lv===1)lives(g.life,2,1190);box(this,n/g.q.length,"#7be0a4","보낸 글자 "+n+" / "+g.q.length);t("남은 시간 "+Math.max(0,Math.ceil(g.lim-g.t))+"초",1120,650,22,"#fff",{st:7,w:900});},
 res(ok){if(ok){joy(240);spr("gd0",560,650,290);spr("nlc",850,650,290,{rot:Math.sin(T*20)*.02});spr("gd1",1090,650,290);bub("저, 저요?!",850,130,{z:30});bub("신고 감사합니다!",540,76,{z:24});}else{spr("oops",380,650,300);spr("nlk",850,660,370,{flip:1});for(let i=0;i<6;i++){const u=(T*1.3+i*.17)%1;x.save();x.translate(760-u*330,360-Math.sin(u*Math.PI)*90+i*14);x.rotate(T*12+i);x.strokeStyle=I;x.lineWidth=13;x.lineCap="round";x.beginPath();x.arc(0,0,16,.3,2.6);x.stroke();x.strokeStyle="#ffe9cf";x.lineWidth=7;x.stroke();x.restore();}bub("지금 저 찍었어요?",880,96,{z:32});}}}
};
const mgOf=k=>MG[k==="castL"?"cast":k];

/* ---------- 놀이의 차례 (index.html fcTick·mpKey가 부름) ---------- */
window.mpInit=function(g,F){const d=F.d={t:0,seat:F.k==="castL",lv:F.lv||0};CG=g;CF=F;FX.length=0;shake=0;if(F.k==="nod")mpPrep(g,F.p,"nod");mgOf(F.k).start(d);SFX.go();};   // 장면을 열 때 (시안 begin)
window.mpTick=function(g,F,rdt){const d=F.d;if(!d)return;CG=g;CF=F;const M=mgOf(F.k);if(M.beat){let q=beatDt(d,rdt);if(d.pz){beatBack(d);q=0;}rdt=q;}d.t+=rdt;M.tick(d,rdt);};   // 하는 동안 (끊긴 동안·시작 알림·한마디 명령·결과 동안은 부르지 않음)
window.mpKeyDown=function(g,F,code){MK[code]=true;const d=F.d;if(!d)return;CG=g;CF=F;const M=mgOf(F.k);if(M.beat){const q=beatDt(d,0);if(d.pz)return;d.t+=q;}M.key(d,code);};   // 박자 놀이는 누른 바로 그 순간의 소리 시계로 판정
window.mpMouse=function(g,F,dx,dy){const M=mgOf(F.k),k=W/(document.getElementById("frame").clientWidth||W);if(F.ph==="play"&&F.d&&M.mouse)M.mouse(F.d,dx*k,dy*k);};   // 마우스로 하는 놀이 (구석구석 닦기): 움직인 만큼 (index.html mousemove)
window.mpClick=function(g,F){const M=mgOf(F.k);if(F.ph==="play"&&F.d&&M.click&&!(F.rdy>0)){CG=g;CF=F;M.click(F.d);}};   // 마우스 왼쪽 단추 (이어폰 꽂기. index.html mousedown)
window.mpHush=function(){hushAt(0);};window.mpResume=function(g,F){if(F.d)F.d.pz=1;};   // 끊김 (index.html fcTick·fcResume)
addEventListener("keyup",e=>{MK[e.code]=false;});addEventListener("blur",()=>{for(const k in MK)MK[k]=false;});
addEventListener("keydown",e=>{if(!e.repeat&&["Space","KeyW","KeyA","KeyS","KeyD"].includes(e.code))MK[e.code]=true;},true);   // v1.51 10-3 콧방울 불기는 Space를 누르고 있는지를 본다: 명령이 뜨기 전부터 누르고 있던 것도. 달리기·문지르기·막기·말기의 W A S D도 같음 (게임의 keys는 놀이 키를 받지 않음)
window.MPG={roll:1,cups:1,cast:1,snot:1,bite:1,gap:1,puff:1,echo:{lv:1},cue:{lv:1},lane:{lv:1},nod:{lv:1},rub:{lv:1},words:{lv:1},rain:{lv:1},kimbap:{lv:1},ride:{lv:1},cross:{lv:1},rope:{lv:1},look:{lv:1},sumo:{lv:1},shush:{lv:1},plug:{lv:1},bag:{lv:1},report:{lv:1}};   // 그릴 수 있는 새 놀이 (index.html mpHas). lv: 단계와 패턴이 있는 놀이 (index.html lvGame). 다음 묶음은 여기와 MG에 놀이를 하나씩 더한다

/* ---------- 한 프레임 (game3d.js draw3D 끝) ---------- */
window.mpDraw=function(g,dt){const F=g&&g.fc,on=!!F&&!!FC_G[F.k]&&!!FC_G[F.k].two&&mode==="play"&&(!paused||typeof SHOT!=="undefined"&&SHOT.busy)&&fcVis(g);   // F2 스크린샷을 찍는 동안(잠깐 멈춤)에도 그림
  sprWork(g,on?F:null);if(!on&&F&&F.ph==="play"&&F.d&&F.d.bars&&!F.d.pz){F.d.pz=1;hushAt(0);}   // 박자 놀이가 가려짐(일시정지, 끊김): 소리를 끊고, 보이면 예비 박부터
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
function meSl(q){const p=me();return slp(p,q);}
function slp(p,q){p.eyes("closed");R(p,1,[.1,.02,.34]);R(p,-1,[-.1,.02,.34]);if(q==="n")p.neck.rotation.set(.2,0,0);else if(q==="f"){p.torso.rotation.x=.42;p.neck.rotation.set(.62,0,0);}else{p.torso.rotation.x=-.1;p.neck.rotation.set(-.62,0,0);mouth(p,1.7);}return shot(si(p,0),PS,480,576);}   // 줄줄이 졸기의 앉아 조는 사람: 바로(n), 앞으로 푹(f), 뒤로(b)
function mouth(p,s){const m=C.sph(.036,"#7a1f2b");m.scale.set(1.1,s,.5);m.position.set(0,.078,.121);p.neck.add(m);}
function meRun(i){const p=me();p.eyes("wide");p.torso.rotation.x=.35;p.neck.rotation.x=-.25;const s=i?-1:1;R(p,s,[s*.2,.3,.36]);R(p,-s,[-s*.24,.1,-.2]);if(i)legs(p,[.6,.9],[-1.1,1.0]);else legs(p,[-1.1,1.0],[.6,.9]);return shot(st(p,MYAW),PC,700,720);}
Object.assign(ME_POSE,{   // 2026-12-31 자리에서 하는 놀이 다섯 (노트 remake-tools/cut.js의 값)
  slmn:()=>meSl("n"),slmf:()=>meSl("f"),slmb:()=>meSl("b"),mrun:()=>meRun(0),mrunb:()=>meRun(1),
  mblk:()=>{const p=me();p.eyes("wide");R(p,1,[.62,.5,.1]);C.hang(p,-1);p.torso.rotation.z=-.08;return shot(st(p,0),PC,640,720);},
  mblk0:()=>{const p=me();p.eyes("wide");F2(p,[.2,.36,.3]);return shot(st(p,0),PC,640,720);},
  mduck:()=>{const p=me(),g=st(p,MYAW);p.eyes("closed");p.torso.rotation.x=.75;p.neck.rotation.x=.25;F2(p,[.12,.72,.16]);legs(p,[-1.25,1.5],[-.9,1.5]);p.root.position.y=.6;return shot(g,PC,700,720);}});
function pFight(p,b,i){const q=pas(p,{brow:i<2?"angry":undefined});if(i===2){q.eyes("closed");q.neck.rotation.set(.3,b?.3:-.3,0);F2(q,[.1,.02,.25]);return shot(st(q,b?.5:-.5),PC,700,720);}   // 다투는 두 사람 (b: 오른쪽): 삿대질(0·1), 머쓱해 고개 숙임(2)
  const j=b?1-i:i;mouth(q,1+.7*j);q.eyes("wide");q.torso.rotation.x=.15;R(q,1,[.2,j?.75:.55,j?.2:.42]);R(q,-1,b?[-.2,j?.5:.75,j?.42:.2]:[-.2,j?.4:.7,j?.44:.2]);if(b)R(q,1,[.2,j?.75:.45,j?.2:.44]);return shot(st(q,b?-PI/2+.35:PI/2-.3),PC,700,720);}
function pKl(p,i){const q=pas(p);q.eyes("closed");R(q,1,[.2,-.05,.05]);R(q,-1,[-.2,-.05,.05]);q.root.rotation.y=i*PI/4;const a=G3();a.add(q.root);a.rotation.z=PI/2;a.position.set(.12,.24,0);return shot(a,[4.4,.9,.35,30],900,520);}   // 좌석에 누워 구르는 몸 (겉옷 김밥)
function pKst(p,i){const q=pas(p,i?{brow:"sad"}:null);q.eyes(i?"wide":"closed");q.arms[1].sh.visible=q.arms[-1].sh.visible=false;const g=st(q,.12),k=C.cyl(.3,1.18,"#2c4a3a"),r=C.cyl(.285,.05,"#fffdf5");k.position.y=.62;g.add(k);r.position.y=1.225;g.add(r);   // 김밥이 되어 선 승객: 잠(0), 깸(1)
  for(const [a,b,c] of[[0,.2,"#f2b705"],[.16,.12,"#e8622c"],[-.16,.12,"#2fb36a"]]){const e=C.cyl(.045,.06,c);e.position.set(a,1.25,b);g.add(e);}q.legs.forEach(l=>{l.th.visible=false;});q.root.position.y=.62;return shot(g,PC,640,720);}
const pSh=i=>()=>{const q=pas(i?{arch:"shopper",id:2}:{arch:"office",id:1},{brow:"angry"});R(q,1,[.1,.02,.34]);R(q,-1,[-.1,.02,.34]);q.neck.rotation.set(0,0,0);return shot(si(q,0),PS,480,620);};   // 옆에 앉은 두 사람 (겉옷 김밥 성공)
/* 줄줄이 졸기의 옆자리 다섯: 내 자리에서 가까운 앉은 승객의 차림. 모자라면 시안의 보통 승객 */
const NOD={j:[4,1,3,0,2],fill:[["office",2],["hiker",1],["shopper",2],["student",2],["plain",0]]},NODK={};   // j: 가까운 승객부터 놓는 그림 번호 (내 바로 왼쪽이 sl4)
function nodPlan(g,p){const s=g.pl.seat||g.eld&&g.eld.s,L=!s?[]:g.ps.filter(q=>q!==p&&q.state==="seated"&&q.seat&&q.seat.side===s.side&&!q.lie&&!q.kid&&!q.pet&&Math.abs(q.seat.x-s.x)<260).sort((a,b)=>Math.abs(a.seat.x-s.x)-Math.abs(b.seat.x-s.x)).slice(0,5),out=[];
  NOD.j.forEach((n,i)=>{const f=NOD.fill[n];out[n]=L[i]||{arch:f[0],id:f[1]};});return out;}
function nodPrep(g,p){const L=nodPlan(g,p),h="p"+p.id+":sl",k=L.map(q=>q.arch+q.id).join();if(NODK[p.id]!==k){NODK[p.id]=k;for(const s in SPR)if(s.startsWith(h))delete SPR[s];for(let i=Q.length-1;i>=0;i--)if(Q[i].k.startsWith(h))Q.splice(i,1);}   // 자리를 옮겨 옆 사람이 바뀌었으면 다시 찍음
  L.forEach((q,i)=>{for(const e of["n","f","b"])want(h+i+e,o=>slp(pas(o),e),q);});}
/* 2026-12-31 서서 하는 놀이 다섯의 사람 그림 (노트 remake-tools/cut.js의 값) */
function meBk(i){const p=me();C.hang(p,1);C.hang(p,-1);if(i)legs(p,[.3,.3],[-.35,.5]);else legs(p,[-.35,.5],[.3,.3]);return shot(st(p,PI),PC,640,720);}   // 뒤에서 본 걷는 나
Object.assign(ME_POSE,{mbk0:()=>meBk(0),mbk1:()=>meBk(1),
  ms:()=>{const p=me();C.hang(p,1);C.hang(p,-1);return shot(st(p,MYAW),PC,700,720);},
  mjump:()=>{const p=me();p.eyes("closed");F2(p,[.3,.85,.05]);legs(p,[-1.5,1.9],[-1.2,1.9]);return shot(st(p,PI/2-.5),PC,640,720);},
  sbm:()=>{const p=me();C.hang(p,1);C.hang(p,-1);return shot(si(p,PI),PS,600,720);}});
function mouthW(p,s,w){const m=C.sph(.036,"#7a1f2b");m.scale.set(w,s,.5);m.position.set(0,.078,.121);p.neck.add(m);}
function pOwn(p,i){const q=pas(p,{brow:"angry"});mouthW(q,1.5,1.3);q.eyes("wide");R(q,1,[.22,i?.75:.5,.3]);R(q,-1,[-.22,i?.5:.75,.3]);q.torso.rotation.x=.2;legs(q,i?[-1.1,1.4]:[.4,.7],i?[.4,.7]:[-1.1,1.4]);return shot(st(q,0),PC,640,720);}   // 달려오는 자전거 주인
const CF5=[["office",2],["hiker",1],["student",1],["transfer",1],["shopper",2]],CB6=[["office",1],["hiker",2],["student",1],["transfer",2],["shopper",1],["sleeper",2]];   // 통로에서 부딪힐 뻔한 다섯(앞모습), 문 앞을 오가는 여섯(뒷모습): 시안의 유형
const pCf=i=>()=>{const q=pas({arch:CF5[i][0],id:CF5[i][1]});q.eyes("wide");F2(q,[.3,.74,.14]);mouth(q,1.4);legs(q,[-.12,.2],[.1,.1]);return shot(st(q,(i%3-1)*.2),PC,640,720);};
const pCb=i=>()=>{const q=pas({arch:CB6[i][0],id:CB6[i][1]});C.hang(q,1);C.hang(q,-1);return shot(st(q,PI+(i%3-1)*.22),PC,640,720);};
function pDb(p){const q=pas(p);q.eyes("wide");F2(q,[.24,.7,.2]);q.torso.rotation.z=.2;return shot(st(q,-.3),PC,700,720);}   // 문 앞 승객 (놀람)
function pWb(p,n){const q=pas(p);if(n==="o"){q.eyes("wide");F2(q,[.2,.5,.3]);}else{const h=C.box(.05,.16,.08,"#15151c");h.position.set(.17,.62,.08);q.torso.add(h);R(q,1,[.2,.6,.12]);C.hang(q,-1);}return shot(st(q,{f:0,s:PI/2,k:PI,o:.3}[n]),PC,640,720);}   // 통화하는 백팩 승객: 앞(f) 옆(s) 뒤(k), 알아챔(o). 가방은 놀이가 그림
function pHd(q,i){q.eyes(i?"wide":"open");if(i)mouth(q,1.6);q.arms[1].sh.visible=q.arms[-1].sh.visible=false;const g=st(q,0),y=.86*(q.o.h||1)+.76;q.legs.forEach(l=>l.th.visible=false);return shot(g,[2.6,y-.02,y-.06,17],560,560);}   // 얼굴 (딴 데 보기)
function pLd(p,i){const q=pas(p,{brow:"angry"});if(i===0){mouth(q,1.7);q.eyes("wide");q.torso.rotation.x=.22;R(q,1,[.32,.8,.12]);R(q,-1,[-.1,.42,.42]);}else if(i===1){q.neck.rotation.x=-.1;F2(q,[.22,.06,.2]);}else{mouth(q,.7);q.eyes("closed");R(q,1,[.12,.45,.4]);R(q,-1,[-.2,.02,.1]);}return shot(st(q,-PI/2+.55),PC,700,720);}   // 큰 소리 승객: 삿대질(0), 시무룩(1), 왕년 이야기(2)
function pSb(p){const q=pas(p);C.hang(q,1);C.hang(q,-1);return shot(si(q,PI),PS,600,720);}   // 맞수의 앉은 뒷모습
/* 2026-12-31 퇴치 놀이 넷의 사람 그림 (노트 remake-tools/cut.js의 값) */
ME_POSE.msh=()=>{const p=me();p.eyes("closed");R(p,1,[.04,.53,.28]);C.hang(p,-1);p.torso.rotation.x=.12;return shot(st(p,.55),PC,640,720);};   // 쉿 하는 나
const SH3=[["office",1],["shopper",2],["teen",2]];   // 눈짓하는 옆 승객 셋: 시안의 유형
const pNb=(i,k)=>()=>{const q=pas({arch:SH3[i][0],id:SH3[i][1]},{brow:"angry"});R(q,1,[.1,.02,.34]);R(q,-1,[-.1,.02,.34]);q.neck.rotation.set(0,k==="n"?0:.45,0);
  if(k==="s"){q.eyes("closed");R(q,1,[.05,.52,.27]);q.torso.rotation.x=.14;}else if(k==="g"){q.eyes("wide");q.neck.rotation.z=-.12;}return shot(si(q,0),PS,480,620);};   // 가만히(n), 쉿(s), 눈짓(g)
function pSph(p,i){const q=pas(p);q.eyes(i?"wide":"closed");q.arms[1].sh.visible=q.arms[-1].sh.visible=false;if(i)q.neck.rotation.x=.12;const g=st(q,0),y=.86*(q.o.h||1)+.76;q.legs.forEach(l=>l.th.visible=false);return shot(g,[2.6,y-.02,y-.06,17],560,560);}   // 영상에 빠진 얼굴(0), 알아챔(1)
const DN1={arch:"teen",id:1,showO:{shirt:"#f2b705",hairStyle:"messy"}};   // 휴대폰 속에서 춤추는 사람 (시안의 차림)
function pWm(p,i){const q=pas(p),g=G3(),h=G3(),k=C.box(.36,.26,.1,"#d06a1c");g.add(C.box(.5,.6,.28,"#ef8a34"));k.position.set(0,-.12,.17);g.add(k);g.position.z=.36;h.add(g);h.position.y=.26;q.torso.add(h);   // 가방을 멘 승객: 가방이 등(0)에서 한 바퀴를 열둘로 나눠 돎, 앞으로 온 것(-1)
  if(i<0){q.eyes("wide");F2(q,[.2,.2,.62]);return shot(st(q,.15),PC,640,720);}
  h.rotation.y=PI+i*PI/6;const f=C.box(.05,.16,.08,"#15151c");f.position.set(.17,.62,.08);q.torso.add(f);R(q,1,[.2,.6,.12]);C.hang(q,-1);q.eyes("closed");return shot(st(q,0),PC,640,720);}
function pNl(p,k){const q=pas(p,k==="k"?{brow:"angry"}:k==="c"?{brow:"sad"}:null);if(k==="c"){q.eyes("wide");F2(q,[.36,.5,.05]);legs(q,[-.7,1.2],[-.3,1.0]);return shot(st(q,0),PC,640,720);}   // 손발톱 깎는 승객: 깎음(0·1), 이쪽을 노려봄(k), 잡혀감(c)
  R(q,1,[.03,.3,.34]);R(q,-1,[-.05,k===1?.27:.31,.36]);if(k==="k"){q.eyes("wide");q.neck.rotation.set(0,-.95,0);}else{q.eyes(k?"closed":"open");q.torso.rotation.x=.3;q.neck.rotation.set(.35,-.1,0);}return shot(si(q,0),PS,600,720);}
const pGd=i=>()=>{const q=C.person({shirt:"#26365c",pants:"#1d2743",hair:"#15151c",hairStyle:"short",hat:"flat",hatC:"#1d2743",shoe:"#15151c",wx:1.12,h:1.05,brow:"angry",collar:"shirt",collarC:"#26365c",   // 지하철 보안관: 경례(0), 데려감(1)
    cloth:(c,F)=>{c.fillStyle="#F2B705";c.fillRect(F-120,30,72,230);c.fillRect(F+48,30,72,230);c.fillStyle="#fff";c.fillRect(F-120,150,72,22);c.fillRect(F+48,150,72,22);c.fillStyle="#2fb36a";c.beginPath();c.arc(F+84,96,18,0,7);c.fill();}});
  if(!q.o)q.o={h:1.05};if(i){F2(q,[.16,.5,.42]);q.torso.rotation.x=.1;}else{R(q,1,[.2,.76,.18]);C.hang(q,-1);}return shot(st(q,i?-PI/2+.5:.2),PC,640,720);};
const P_POSE={   // 그 승객의 그림: 놀이(장면 키)마다
  cups:{vend0:p=>pVend(p,0),vend1:p=>pVend(p,1),vend2:p=>pVend(p,2)},
  roll:Object.assign({floorup:p=>pUp(p,1)},...[0,1,2,3,4,5,6,7].map(i=>({["roll"+i]:p=>pRoll(p,i,1,.66,[3.6,2.9,.12,32])}))),
  cast:{roll0:p=>pRoll(p,0,1,.66,[3.6,2.9,.12,32]),roll7:p=>pRoll(p,7,1,.66,[3.6,2.9,.12,32]),floorup:p=>pUp(p,1)},
  castL:{lieS0:p=>pRoll(p,0,0,PI/2,[3.4,1.9,.3,32]),lieS7:p=>pRoll(p,7,0,PI/2,[3.4,1.9,.3,32]),floorup:p=>pUp(p,0)},   // 좌석에 누운 승객: 몸이 좌석을 따라 눕게(옆으로), 좌석을 보는 카메라 높이로. 취객이 아니라 붉은 뺨 없음
  snot:{eld0:p=>pEld(p,0),eld1:p=>pEld(p,1),eld2:p=>pEld(p,2),eld3:p=>pEld(p,3)},
  bite:{eat0:p=>pEat(p,0),eat1:p=>pEat(p,1),eatlook:p=>pEat(p,2),eatmad:p=>pEat(p,3)},
  gap:{},   // 승객 벽은 mpPrep에서 한 사람씩 (crowdPlan)
  puff:{face0:p=>pFace(p,0),face1:p=>pFace(p,1),dr2:pDr2,run:pRun},
  echo:{dr0:p=>pDr(p,0),dr1:p=>pDr(p,1),dr2:pDr2},cue:{dn0:p=>pDn(p,0),dn1:p=>pDn(p,1),dn2:p=>pDn(p,2)},lane:{pu0:p=>pPu(p,0),pu1:p=>pPu(p,1),pul0:p=>pPu(p,2),pul1:p=>pPu(p,3),puf:p=>pPu(p,4)},
  nod:{eld0:p=>pEld(p,0),eld1:p=>pEld(p,1),eld2:p=>pEld(p,2),eld3:p=>pEld(p,3)},rub:{},   // 옆자리 다섯은 mpPrep에서 (nodPrep)
  words:{fa0:p=>pFight(p,0,0),fa1:p=>pFight(p,0,1),fa2:p=>pFight(p,0,2)},   // 둘째 승객도 mpPrep에서
  rain:{eat0:p=>pEat(p,0),eat1:p=>pEat(p,1),eatlook:p=>pEat(p,2)},
  kimbap:Object.assign({kst0:p=>pKst(p,0),kst1:p=>pKst(p,1),sh0n:pSh(0),sh1n:pSh(1)},...[0,1,2,3,4,5,6,7].map(i=>({["kl"+i]:p=>pKl(p,i)}))),
  ride:Object.assign({own0:p=>pOwn(p,0),own1:p=>pOwn(p,1)},...[0,1,2,3,4].map(i=>({["cf"+i]:pCf(i)}))),
  cross:Object.assign({db1:pDb},...[0,1,2,3,4,5].map(i=>({["cb"+i]:pCb(i)}))),   // 실패 화면의 승객 벽은 틈새 자세와 같음 (mpPrep)
  rope:{wbf:p=>pWb(p,"f"),wbs:p=>pWb(p,"s"),wbk:p=>pWb(p,"k"),wbo:p=>pWb(p,"o")},
  look:Object.assign({ld0:p=>pLd(p,0),ld1:p=>pLd(p,1),ld2:p=>pLd(p,2)},...[0,1].map(i=>({["ldh"+i]:p=>pHd(pas(p,{brow:"angry"}),i),["frh"+i]:()=>pHd(pas({arch:"hiker",id:2},{shirt:"#6a4fa3"}),i)}))),
  shush:Object.assign({ld0:p=>pLd(p,0),ld1:p=>pLd(p,1),ld2:p=>pLd(p,2)},...[0,1,2].map(i=>({["sh"+i+"n"]:pNb(i,"n"),["sh"+i+"s"]:pNb(i,"s"),["sh"+i+"g"]:pNb(i,"g")}))),
  plug:Object.assign({sph0:p=>pSph(p,0),sph1:p=>pSph(p,1)},...[0,1,2].map(i=>({["dn"+i]:()=>pDn(DN1,i)}))),
  bag:Object.assign({wmh:p=>pWm(p,-1)},...[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>({["wm"+i]:p=>pWm(p,i)}))),
  report:{nl0:p=>pNl(p,0),nl1:p=>pNl(p,1),nlk:p=>pNl(p,"k"),nlc:p=>pNl(p,"c"),gd0:pGd(0),gd1:pGd(1)},
  sumo:Object.assign({sbo:pSb},...[0,1,2,3,4,5,6,7].map(i=>({["roll"+i]:p=>pRoll(p,i,0,.66,[3.6,2.9,.12,32])})))};
const ME_OF={cups:["cheer","sad"],roll:["push0","push1","cheer","oops"],cast:["mic","cheer","sad"],castL:["mic","cheer","sad"],
  snot:["nap","wake"],bite:["innocent","bite","caught","cheer","sad"],gap:["pw","pd","pa","ps","p0","cheer"],puff:["cheer","sad"],echo:["mpat0","mpat1","cheer","sad"],cue:["mcl0","mcl1","sad"],lane:["mtk0","mtk1","cheer","oops"],
  nod:["slmn","slmf","slmb","wake"],rub:["cheer","sad"],words:["mblk","mblk0","cheer","oops"],rain:["mblk0","mrun","mrunb","mduck","cheer","sad"],kimbap:["cheer","oops"],
  ride:["oops","cheer"],cross:["mbk0","mbk1","pw","cheer"],rope:["ms","mjump","mduck","oops","cheer"],look:["ms","oops"],sumo:["sbm","cheer","oops"],
  shush:["msh","mblk","mblk0","oops"],plug:["cheer","sad"],bag:["cheer","oops"],report:["cheer","oops"]};
const SPR={},Q=[];let SG=null;
function sprOf(n){if(!CF)return null;return SPR[(ME_POSE[n]?meKey():"p"+(CF.p&&CF.p.id))+":"+n]||null;}
function want(k,f,arg){if(SPR[k]||Q.some(j=>j.k===k))return;Q.push({k,f,arg});}
window.mpPrep=function(g,p,kind){if(!p)return;const mk=meKey();   // 그 승객이 칸에 나타날 때(놀이가 정해질 때): 찍을 그림을 줄 세움
  for(const n of ME_OF[kind]||[])want(mk+":"+n,ME_POSE[n]);const P0=P_POSE[kind]||{};for(const n in P0)want("p"+p.id+":"+n,P0[n],p);
  if(kind==="nod")nodPrep(g,p);if(kind==="words"){const b=g.brawl&&g.brawl.b;if(b)for(const i of[0,1,2])want("p"+p.id+":fb"+i,q=>pFight(q,1,i),b);}
  if(kind==="cups"||kind==="plug"){const L=lookOf(p).o;VCOL[p.id]={arm:L.sleeve||L.shirt||"#4a4f57",hand:L.skin||SK};}
  const ck="p"+p.id+":crowd";if((kind==="gap"||kind==="cross")&&!SPR[ck]&&!Q.some(j=>j.k.startsWith(ck))){const acc=document.createElement("canvas");acc.width=CRW.w;acc.height=CRW.h;const L=crowdPlan(g,p);   // 틈새 자세의 승객 벽: 한 사람씩 줄 세움 (마지막에 한 장으로)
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
const BG_KIND={cups:"seat",snot:"seat",bite:"seat",gap:"aisle",puff:"door",echo:"door",cue:"aisle",lane:"door",nod:"seat",rub:"seat",kimbap:"seat",words:"aisle",ride:"aisle",cross:"door",rope:"aisle",look:"aisle",sumo:"aisle",shush:"seat",plug:"seat",bag:"aisle",report:"seat"};   // 놀이마다 배경 카메라 (없으면 바닥형)
const BG_SEAT={snot:g=>g.pl.seat,nod:g=>g.pl.seat,bite:g=>g.food&&g.food.s,rain:g=>g.food&&g.food.s,rub:g=>g.stain&&g.stain.s,kimbap:g=>g.lie&&g.lie.s,plug:g=>g.spk&&g.spk.s,report:g=>g.nail&&g.nail.s,shush:g=>({x:g.pl.seat?g.pl.seat.x:g.pl.x,side:g.pl.y>=MID_Y?"top":"bot"})};   // 그 좌석이 있는 7인석을 찍고 그 줄의 앉은 승객은 비움
function bgShot(g,F,R3){const P=g.pl,r=R3.renderer,k=BG_KIND[F.k]||"floor",c0=BGC[k],cam=new THREE.PerspectiveCamera(c0.fov,W/H,.05,60);
  let lie=null,clr=null;
  if(k==="aisle"||k==="door"){const px=P.seat?P.seat.fx:P.x;let d=DOORS[0];for(const o of DOORS)if(Math.abs(o.cx-px)<Math.abs(d.cx-px))d=o;const dx=X3(d.cx);   // 가까운 문
    if(k==="aisle"){const dir=d.cx<CAR.x+CAR.w/2?1:-1,z0=Z3(MID_Y);cam.position.set(dx-dir*c0.off,c0.cy,z0);cam.lookAt(dx+dir*20,c0.ty,z0);}   // 문 앞에서 칸 안쪽(긴 쪽)으로 통로를 따라
    else{const tp=P.y<MID_Y,wz=Z3(tp?CAR.y:CAR.y+CAR.h),sg=tp?1:-1;cam.position.set(dx,c0.cy,wz+sg*c0.cz);cam.lookAt(dx,c0.ty,wz);}}   // 내 쪽 벽의 문을 건너편에서
  else{let bx,top;
    if(F.k==="castL"){const L=g.lie,s=L&&L.s;if(!s)return {cv:null};lie=s;top=s.side==="top";bx=s.x;}   // 그 승객이 누운 좌석 줄
    else if(BG_SEAT[F.k]){const s=BG_SEAT[F.k](g);if(!s)return {cv:null};const b=bench(s.x);bx=b.x+b.w/2;top=s.side==="top";clr={top,x0:b.x-2,x1:b.x+b.w+2};}   // 나(콧방울)·그 승객(몰래 한 입)이 앉은 7인석. 그림 속 크게 앉은 두 사람과 겹치지 않게 그 줄의 앉은 승객은 비움 (시안처럼 거의 빈 좌석)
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
