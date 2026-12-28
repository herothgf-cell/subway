/* v1.51 미니게임 다시 짜기(11 문서)의 해 보기 셋째: 박자 셋. 따라 하기(메아리), 몸짓 신호 보고 치기, 흘러오는 악보 */
(()=>{
"use strict";
const {G,K,M,end,H:h}=window.FUN,{x,W,H,SP,IM,I,Y,GR,RD,TAU,rnd,pick,cl,ez,F,rr,bg,spr,t,pill,bub,key,cloud,pop,box,star,rainbow,kSp}=h,{joy,heart,lives,tag,arrow,T,Sh,R,P5,bad}=window.FUN3;
/* ---------- 소리: 박자는 소리 시계에 맞춰 조금 앞서 예약한다 ---------- */
let AC=null,NB=null;const on=()=>document.getElementById("fsnd").checked;
const ac=()=>{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(!NB){NB=AC.createBuffer(1,AC.sampleRate*.3,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}return AC;};
function tone(f,d,ty,v,w,f2){if(!on())return;try{const A=ac(),o=A.createOscillator(),g=A.createGain(),s=A.currentTime+Math.max(0,w||0);o.type=ty;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0004,s+d);o.connect(g);g.connect(A.destination);o.start(s);o.stop(s+d);}catch(e){}}
function noi(d,v,hp,w){if(!on())return;try{const A=ac(),b=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain(),s=A.currentTime+Math.max(0,w||0);b.buffer=NB;q.type="highpass";q.frequency.value=hp;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0004,s+d);b.connect(q);q.connect(g);g.connect(A.destination);b.start(s);b.stop(s+d);}catch(e){}}
const kick=w=>tone(140,.16,"sine",.26,w,45),hat=w=>noi(.04,.05,7000,w),clapS=w=>{noi(.1,.2,1400,w);noi(.05,.12,2400,(w||0)+.012);},bass=(f,w)=>tone(f,.2,"triangle",.13,w),mel=(f,w,d)=>tone(f,d||.14,"square",.035,w);
/* ---------- 박자 틀 ----------
   note: {t 때, d 길게 누르는 시간, st 0 아직 · 1 딱 · 2 좋아 · 3 누르는 중 · 9 놓침} */
const PF=.06,OK=.14;
const beatInit=(g,mx)=>{g.nt=[];g.ev=[];g.ei=0;g.miss=0;g.mx=mx;g.pf=0;g.h=0;g.lr=null;g.lt=9;g.cb=0;};
const beatReady=g=>{g.nt.sort((a,b)=>a.t-b.t);g.ev.sort((a,b)=>a[0]-b[0]);};
function hit(g,X,Q){const n=g.nt.find(q=>!q.st&&Math.abs(g.t-q.t)<=OK);g.h=.14;if(n){const d=Math.abs(g.t-n.t),p=d<=PF;if(p)g.pf++;g.cb++;n.st=n.d?3:p?1:2;n.q=p?1:2;g.lr=p?1:2;g.lt=0;g.ls=p?"딱!":"좋아";return n;}
 const e=g.nt.find(q=>!q.st&&q.t>g.t&&q.t-g.t<.32);if(e)e.st=9;miss(g,e?"빨라":"헛손질",X,Q);return null;}
function miss(g,s,X,Q){g.miss++;g.cb=0;g.lr=9;g.lt=0;g.ls=s;tone(120,.18,"sawtooth",.07,0,70);}
function run(g,dt,X,Q){g.h-=dt;g.lt+=dt;while(g.ei<g.ev.length&&g.ev[g.ei][0]<g.t+.09){const e=g.ev[g.ei++];e[1](e[0]-g.t);}
 for(const n of g.nt){if(!n.st&&g.t>n.t+OK){n.st=9;miss(g,"늦어",X,Q);}else if(n.st===3){if(g.t>=n.t+n.d-.02){n.st=n.q;g.lr=2;g.lt=0;g.ls="버텼다!";}else if(!K.Space){if(g.t>n.t+n.d-.2)n.st=n.q;else{n.st=9;miss(g,"일찍 놓음",X,Q);}}}}
 return g.miss>g.mx;}
/* 판정 글자: 마지막 하나만 */
function judge(g,X,Q){if(g.lt>.5||!g.ls)return;const k=1+.5*Math.pow(1-cl(g.lt/.12,0,1),2);x.save();x.translate(X,Q-g.lt*40);x.scale(k,k);x.globalAlpha=cl((.5-g.lt)/.2,0,1);t(g.ls,0,0,g.lr===1?54:42,g.lr===1?Y:g.lr===2?GR:RD,{st:12,w:900});x.restore();}
const rank=g=>{const n=g.nt.length,q=(n-g.miss)/n;return "딱 맞은 것 "+g.pf+" / "+n+(g.miss?", 놓친 것 "+g.miss:". 하나도 안 놓쳤다!");};
const dotC=n=>n.st===1?Y:n.st===2?GR:n.st===9?R:"#fff";
/* 북과 하이햇을 a박부터 n박 동안 */
function groove(g,t0,b,n,o){o=o||{};for(let i=0;i<n;i++){const s=t0+i*b;g.ev.push([s,w=>{kick(w);if(o.bs)bass(o.bs[i%o.bs.length],w);}]);g.ev.push([s+b/2,hat]);if(i%2&&o.sn)g.ev.push([s,w=>noi(.09,.08,1800,w)]);}}

Object.assign(G,{
/* 11. 메아리 토닥이기: 우욱 한 박자를 듣고 그대로 토닥인다 */
echo:{re:1,name:"메아리 토닥이기",who:"토하는 취객",say:"우욱 하는 박자 그대로 등을 토닥인다",cmd:"따라 토닥여라!",keys:[kSp,{t:"들은 박자 그대로"}],kit:["비닐봉지","틀려도 되는 수 3 → 6"],B:.5,
 PT:[[[0,1,2],[0,1,1.5],[0,.5,1.5]],[[0,.5,1,2],[0,1,1.5,2.5],[0,.5,1.5,2]],[[0,.5,1.5,2,3],[0,.75,1.5,2,3],[0,.5,1,2,2.5]],[[0,.75,1.5,2,2.5,3],[0,.5,1,1.5,2.25,3],[0,.5,1.5,2,2.5,3]]],
 start(g){beatInit(g,g.kit?6:3);const B=this.B;g.t0=.9;g.R=this.PT.map(p=>pick(p));g.R.forEach((p,i)=>{const s=g.t0+i*8*B;for(const b of p){g.ev.push([s+b*B,w=>{tone(190,.16,"sawtooth",.11,w,95);tone(150,.12,"square",.05,w,80);}]);g.nt.push({t:s+(4+b)*B,b,i,st:0});}});groove(g,g.t0,B,32,{bs:[65,65,98,65,73,73,110,98]});beatReady(g);},
 key(g,c){if(c!=="Space")return;hit(g,560,150);noi(.07,.16,900,0);tone(260,.08,"triangle",.12,0,170);},
 tick(g,dt){if(run(g,dt,560,150))return end(0,"박자가 엉켜 터졌다!",bad("체력 -12"),rank(g));if(g.t>g.t0+32*this.B+.1)return end(1,"속이 가라앉았다!",P5,rank(g));},
 draw(g){const B=this.B,u=(g.t-g.t0)/B,i=cl(Math.floor(u/8),0,3),b=u-i*8,call=b<4,p=g.R[i],e=call&&p.some(q=>b>=q&&b<q+.32);bg("bg_door",.14);const bob=Math.abs(Math.sin(u*Math.PI))*6,sick=g.miss/(g.mx+1);
  spr(e?"dr0":"dr1",735,642+(e?6:0),292,{rot:e?.08:Math.sin(T()*26)*.008*(1+sick*4),sy:1-(e?.05:0)});spr(g.h>0?"mpat1":"mpat0",598,652-bob*.6,292);pill("나",556,132-bob,1);pill("토하는 취객",780,118);judge(g,400,330);
  if(sick>.2)for(let k=0;k<3;k++)cloud(850+k*30+Math.sin(T()*2+k)*12,300-((T()*50+k*30)%90),14,sick*.8,"#a9d36a");
  if(e)bub(pick2(["욱!","우욱!","꺽!"],Math.floor(b*2)),960,230,{z:46,d:-90,dx:-30,rot:Math.sin(T()*40)*.03});else if(!call&&g.h>0)tag("톡!",470,240,"#fff",40);
  const X=320,Wd=640,y1=458,y2=532,px=q=>X+50+q/4*(Wd-40);x.fillStyle="rgba(20,26,34,.94)";rr(X-70,y1-38,Wd+140,150,22);x.fill();x.lineWidth=4;x.strokeStyle=call?"#ff8f5c":GR;x.stroke();
  for(const [y,s,o] of[[y1,"취객",call],[y2,"나",!call]]){t(s,X-18,y+8,22,o?"#fff":"#7d8894",{w:900});x.strokeStyle=o?"#6d7a8c":"#3a4553";x.lineWidth=6;x.beginPath();x.moveTo(px(0),y);x.lineTo(px(3.6),y);x.stroke();for(let q=0;q<4;q++){x.fillStyle=o?"#6d7a8c":"#3a4553";x.fillRect(px(q)-3,y-16,6,32);}}
  for(const q of p){const s=b>=q;if(s||!call){x.fillStyle=call&&b<q+.3?Y:"#ff8f5c";x.strokeStyle=I;x.lineWidth=5;x.beginPath();x.arc(px(q),y1,call&&b<q+.3?25:19,0,TAU);x.fill();x.stroke();}}
  if(b>=3.4||!call)for(const n of g.nt)if(n.i===i){const c=b-4>=n.b-.3&&!n.st;x.fillStyle=n.st?dotC(n):"rgba(255,255,255,.14)";x.strokeStyle=n.st?I:"#fff";x.lineWidth=5;x.beginPath();x.arc(px(n.b),y2,n.st&&n.st<9?22:18,0,TAU);x.fill();x.stroke();}
  const hx=px(cl(call?b:b-4,-.2,3.8)),hy=call?y1:y2;x.fillStyle=call?"#ff8f5c":GR;x.beginPath();x.moveTo(hx-13,hy-46);x.lineTo(hx+13,hy-46);x.lineTo(hx,hy-26);x.closePath();x.fill();
  if(u<0)tag("먼저 듣기",940,350,"#fff",44);else if(call)tag(i===3?"마지막! 잘 듣기":"듣기",980,390,"#ffb38a",36);else tag("따라 토닥이기!",980,390,GR,38);
  lives(g.mx+1-g.miss,g.mx+1);box(this,cl(u/32,0,1),"#4fb6ff",(i+1)+" / 4마디");},
 res(ok){if(ok){joy(430);spr("dr2",830,650,300);bub("후우… 박자 덕분에 살았어요",850,110,{z:26});}else{rainbow([[640,430],[600,540],[520,640],[400,650]],14);spr("sad",430,650,300);spr("dr0",760,650,300);if(window.FUN.S.d.kit)tag("봉지도 못 막았다…",1010,250,"#fff",30);}}},

/* 12. 몸짓 박수: 춤 동작마다 정해진 박수 */
cue:{re:1,name:"춤추는 대로 박수",who:"구경거리 승객",say:"춤 동작마다 박수가 다르다",cmd:"박수 쳐라!",keys:[kSp,{t:"뛰면 한 번, 돌면 두 번, 흔들면 세 번"}],B:.47,
 C:{jump:{n:"폴짝",L:2,c:[1]},spin:{n:"빙그르르",L:2,c:[1,1.5]},wave:{n:"흔들흔들",L:4,c:[1,1.5,2]},stop:{n:"멈칫",L:2,c:[]}},
 start(g){beatInit(g,3);const B=this.B;g.t0=.9;g.q=[];let b=0;const add=(k,L)=>{g.q.push({k,b,L:L||this.C[k].L});b+=L||this.C[k].L;};for(const k of["jump","spin","wave","jump"].sort((a,c)=>a==="jump"?-1:c==="jump"?1:Math.random()-.5))add(k,4);
  const z=["jump","spin","stop",pick(["jump","spin"])].sort(()=>Math.random()-.5);if(z[0]==="stop")z.push(z.shift());add(z[0],2);add(z[1],2);add("wave",4);add(z[2],2);add(z[3],2);add("wave",4);add("jump",2);add("spin",2);
  g.nb=b;for(const e of g.q){const s=g.t0+e.b*B;for(const c of this.C[e.k].c)g.nt.push({t:s+c*B,st:0,e});const f={jump:[523,784],spin:[659,988],wave:[587,698],stop:[294,0]}[e.k];g.ev.push([s,w=>{mel(f[0],w,.12);if(f[1])mel(f[1],w+B*.25,.16);}]);}
  groove(g,g.t0,B,b,{sn:1,bs:[98,98,131,98,87,87,117,131]});beatReady(g);},
 key(g,c){if(c!=="Space")return;hit(g,330,170);clapS(0);},
 tick(g,dt){if(run(g,dt,330,170))return end(0,"박수가 엇나갔다!",[],rank(g)+". 잃는 것은 없음");if(g.t>g.t0+g.nb*this.B+.15)return end(1,"완벽한 관객!",P5,rank(g));},
 draw(g){const B=this.B,u=(g.t-g.t0)/B;let e=g.q[0];for(const q of g.q)if(u>=q.b)e=q;const b=u-e.b,c=this.C[e.k];bg("bg_aisle",.1);x.save();x.globalAlpha=.16;for(let i=0;i<4;i++){x.fillStyle=["#ff6b9d","#ffe066","#4dabf7","#69db7c"][(i+Math.floor(Math.max(0,u)))%4];x.beginPath();x.moveTo(800,-40);x.lineTo(500+i*170,720);x.lineTo(650+i*170,720);x.fill();}x.restore();
  let n="dn"+(Math.floor(Math.max(0,u))%2),yy=0,sx=1,ro=0;if(u>=0){if(e.k==="jump"){if(b<1){yy=Math.sin(b*Math.PI)*130;n="dn2";}else n=b<1.4?"dn2":n;}if(e.k==="spin"){if(b<1){sx=Math.cos(b*TAU*1.5);if(Math.abs(sx)<.12)sx=.12;n="dn1";}else n=b<1.5?"dn0":"dn1";}if(e.k==="wave"){const f=b<1?Math.sin(b*TAU):Math.sin((b-1)*TAU);ro=(b<2.4?f:0)*.2;n=b>=1&&b<2.4?(Math.floor((b-1)*2)%2?"dn1":"dn0"):b<1?"dn2":n;}if(e.k==="stop"){n="dn0";ro=Math.sin(T()*50)*.01;}}
  x.fillStyle="rgba(20,24,40,.25)";x.beginPath();x.ellipse(800,656,100-yy*.2,20,0,0,TAU);x.fill();spr(n,800,648-yy,285,{sx,rot:ro});if(!yy)pill("구경거리 승객",800,112);judge(g,520,300);if(u>=0&&b<1.1)bub(c.n+(e.k==="stop"?"…?":"!"),1050,210,{z:42,d:-90,dx:-20});for(let i=0;i<3;i++)tag(i%2?"♪":"♬",[590,1010,1090][i],[190,330,420][i]+Math.sin(T()*5+i)*14,Y,46);
  const bob=Math.abs(Math.sin(u*Math.PI))*7;spr(g.h>0?"mcl1":"mcl0",330,650-bob,290);pill("나",330,136-bob,1);if(g.h>0){x.strokeStyle="#fff";x.lineWidth=7;for(let i=0;i<6;i++){const a=i/6*TAU;x.beginPath();x.moveTo(330+Math.cos(a)*56,410+Math.sin(a)*46);x.lineTo(330+Math.cos(a)*92,410+Math.sin(a)*76);x.stroke();}}
  const L=["jump","spin","wave","stop"];L.forEach((k,i)=>{const a=196+i*226,o=u>=0&&e.k===k,q=this.C[k];x.fillStyle=o?Y:"rgba(20,26,34,.92)";x.strokeStyle=o?I:"#fff";x.lineWidth=4;rr(a,506,212,82,14);x.fill();x.stroke();t(q.n,a+106,536,24,o?I:"#fff",{w:900});if(!q.c.length)t("치지 않기",a+106,572,22,o?I:"#c9d2da",{w:800});q.c.forEach((v,j)=>{const nn=g.nt.find(z=>z.e===e&&Math.abs(z.t-(g.t0+(e.b+v)*B))<.01),w=o&&b>=v-.12&&b<v+.2;x.fillStyle=o&&nn&&nn.st?dotC(nn):w?"#fff":o?I:"#fff";x.beginPath();x.arc(a+106+(j-(q.c.length-1)/2)*42,565,w?15:11,0,TAU);x.fill();if(o){x.lineWidth=3;x.strokeStyle=I;x.stroke();}});});
  if(u<0)tag("동작을 잘 보기",640,330,"#fff",44);lives(g.mx+1-g.miss,g.mx+1);box(this,cl(u/g.nb,0,1),"#4fb6ff",g.cb>3?"이어서 "+g.cb+"번!":"노래 끝까지");},
 res(ok){if(ok){spr("mcl"+(Math.floor(T()*7)%2),430,650,300);spr("dn"+(Math.floor(T()*4)%3),860,650-Math.abs(Math.sin(T()*6))*40,300);bub("최고의 관객이십니다!",860,96,{z:28});for(let i=0;i<4;i++)tag(i%2?"♪":"♬",[640,700,1040,1090][i],[200,300,240,340][i]+Math.sin(T()*5+i)*12,Y,56);}else{spr("sad",430,650,300);spr("dn0",860,650,300);bub("아… 박치시구나…",860,110,{z:30});}}},

/* 13. 나란히 턱걸이: 흘러오는 악보. 길게 버티기와 빨라지는 박자 */
lane:{re:1,name:"나란히 턱걸이",who:"손잡이에서 운동하는 승객",say:"박자가 어긋나면 다리에 맞는다. 옆에서 같이 한다",cmd:"같이 당겨라!",keys:[kSp,{t:"당기기. 긴 것은 누르고 버티기"}],
 S:[[104,[[0,1,2],[0,1,1.5,2]],"하나, 둘, 셋!"],[116,[[[0,1.5],2,3],[[0,2],3]],"버텨어~!"],[130,[[0,.5,1,2,3],[0,1,1.5,2,3]],"두 배로!"],[146,[[0,.5,1,1.5,2,3],[[0,2.5],3]],"마지막 불태워!!"]],V:430,HX:300,HY:548,
 start(g){beatInit(g,4);let s=1.15;g.sec=[];for(const [bpm,bars,say] of this.S){const B=60/bpm;g.sec.push({s,B,say});bars.forEach((r,i)=>{for(const e of r){const a=Array.isArray(e)?e[0]:e,d=Array.isArray(e)?e[1]*B:0,q=s+(i*4+a)*B;g.nt.push({t:q,d,st:0});g.ev.push([q,w=>{mel(d?330:440,w,d||.12);}]);}for(let b=0;b<4;b++)g.ev.push([s+(i*4+b)*B,w=>{if(b===3)noi(.09,.07,1800,w);}]);});groove(g,s,B,8,{bs:[82,82,123,110]});s+=8*B;}g.T=s;beatReady(g);},
 key(g,c){if(c!=="Space")return;hit(g,420,170);tone(330,.07,"triangle",.08,0,440);},
 tick(g,dt){if(run(g,dt,420,170))return end(0,"다리에 걷어차였다!",bad("체력 -3"),rank(g));if(g.t>g.T+.1)return end(1,"나란히 완주!",P5,rank(g));},
 draw(g){bg("bg_door",.1);let q=g.sec[0];for(const z of g.sec)if(g.t>=z.s-.1)q=z;const up=g.nt.some(n=>g.t>n.t-.07&&g.t<n.t+(n.d||.13)),hold=g.nt.some(n=>n.d&&g.t>n.t&&g.t<n.t+n.d),mh=g.nt.some(n=>n.st===3),mu=g.h>0||mh,bad2=g.lr===9&&g.lt<.45,by=46;
  x.lineCap="round";for(const [w,c] of[[24,I],[14,"#dfe6ee"]]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();x.moveTo(230,by);x.lineTo(1080,by);x.stroke();}
  const L=1.95*230,m=230;spr(up?"pu1":"pu0",860,by+L-(up?92:0),m,{rot:bad2?-.55*Math.sin(g.lt/.45*Math.PI):hold?Math.sin(T()*50)*.02:0});spr(mu?"mh1":"mh0",430,by+L-(mu?92:0),m,{rot:bad2?.5*Math.sin(g.lt/.45*Math.PI):mh?Math.sin(T()*50)*.03:0});pill("나",260,150,1);pill("운동하는 승객",1060,150);if(mh)for(const d of[-1,1])tag("부들",430+d*110,250+Math.sin(T()*40+d)*4,"#fff",26);if(bad2)tag("퍽!",640,280,RD,70);
  const k=g.sec.indexOf(q);if(g.t-q.s<1.4&&g.t>q.s-.1)bub(q.say,1010,250,{z:32,d:-100,dx:-30});else tag(["17","18","19","20"][k]+"개째",1060,270,"#fff",30);
  const {V,HX,HY}=this;x.fillStyle="rgba(20,26,34,.95)";rr(150,HY-46,980,92,20);x.fill();x.lineWidth=4;x.strokeStyle=["#4fb6ff","#ffb35c","#ff8a8d","#c79bff"][k];x.stroke();x.save();rr(152,HY-44,976,88,18);x.clip();
  for(const z of g.sec)for(let b=0;b<8;b++){const a=HX+(z.s+b*z.B-g.t)*V;if(a>140&&a<1140){x.fillStyle=b%4?"#2e3947":"#56657a";x.fillRect(a-2,HY-44,4,88);}}
  for(const n of g.nt.slice().reverse()){const a=HX+(n.t-g.t)*V,e=n.d*V;if(a>1200||a+e<100||n.st===1&&!n.d||n.st===2&&!n.d)continue;x.globalAlpha=n.st===9?.35:1;if(n.d){const s=n.st===3?HX:a;if(a+e>s){x.fillStyle=n.st===9?"#7d8894":"#ffb35c";x.strokeStyle=I;x.lineWidth=5;rr(s-26,HY-26,a+e-s+52,52,26);x.fill();x.stroke();t("버티기",Math.max(s+60,(s+a+e)/2),HY+9,22,I,{w:900});}if(n.st&&n.st!==3)continue;}if(n.st!==3){x.fillStyle=n.d?"#ff8a3c":"#4fb6ff";x.strokeStyle=I;x.lineWidth=5;x.beginPath();x.arc(a,HY,28,0,TAU);x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.arc(a-8,HY-9,7,0,TAU);x.fill();}x.globalAlpha=1;}
  x.restore();x.lineWidth=7;x.strokeStyle=g.h>0?Y:"#fff";x.beginPath();x.arc(HX,HY,34+(g.h>0?6:0),0,TAU);x.stroke();if(g.t<1.1)tag("여기에 겹칠 때!",HX+30,HY-62,"#fff",30);else judge(g,HX,HY-66);
  lives(g.mx+1-g.miss,g.mx+1,645,112);box(this,cl((g.t-1.15)/(g.T-1.15),0,1),"#4fb6ff",g.cb>4?"이어서 "+g.cb+"번!":"스무 개까지");},
 res(ok){if(ok){const u=Math.floor(T()*3)%2;x.lineCap="round";for(const [w,c] of[[24,I],[14,"#dfe6ee"]]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();x.moveTo(250,60);x.lineTo(1050,60);x.stroke();}spr(u?"mh1":"mh0",450,60+1.95*220-(u?88:0),220);spr(u?"pu1":"pu0",830,60+1.95*220-(u?88:0),220);bub("형제여!!",1020,190,{z:34,d:-70});}else{spr("oops",400,650,300,{rot:-.35});for(let i=0;i<4;i++)star(400+Math.cos(T()*3+i*1.6)*110,170+Math.sin(T()*3+i*1.6)*36,20);spr("pu1",870,610,300);bub("박자! 박자!",880,110,{z:32});}}}
});
const pick2=(a,n)=>a[((n%a.length)+a.length)%a.length];
})();
