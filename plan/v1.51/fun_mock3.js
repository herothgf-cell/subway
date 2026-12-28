/* v1.51 미니게임 다시 짜기(11 문서)의 해 보기: "너무 간단하다"는 놀이 열의 새 방식. 박자 셋은 fun_mock4.js. 그림은 모두 게임의 캐릭터를 찍은 것 */
(()=>{
"use strict";
const {G,K,M,end,H:h}=window.FUN,{x,W,H,SP,IM,I,Y,GR,RD,SK,TAU,rnd,pick,cl,ez,back,SFX,beep,F,rr,bg,spr,t,pill,bub,key,cloud,pop,box,clock,arm,mitt,star,rainbow,kA,kD,kW,kS,kE,kSp}=h;
const T=()=>window.FUN.T,Sh=v=>{window.FUN.shake=v;},R="#e5484d",P5=[["+5P",Y]],P10=[["+10P",Y]],bad=(...a)=>a.map(s=>[s,R]);
const joy=(a,s)=>spr("cheer",a,650,s||300,{sy:1+Math.sin(T()*14)*.03}),ax=()=>(K.KeyD?1:0)-(K.KeyA?1:0),ay=()=>(K.KeyS?1:0)-(K.KeyW?1:0);
/* 남은 기회: 화면 위 가운데 하트 */
function heart(a,b,s,c){x.save();x.translate(a,b);x.scale(s,s);x.beginPath();x.moveTo(0,9);x.bezierCurveTo(-22,-6,-12,-22,0,-11);x.bezierCurveTo(12,-22,22,-6,0,9);x.closePath();x.lineWidth=5;x.strokeStyle=I;x.stroke();x.fillStyle=c;x.fill();x.restore();}
function lives(n,N,a,b){a=a==null?640:a;b=b==null?44:b;x.fillStyle="rgba(20,26,34,.82)";rr(a-N*21-14,b-30,N*42+28,54,27);x.fill();for(let i=0;i<N;i++)heart(a+(i-(N-1)/2)*42,b,1.25,i<n?"#ff5a6e":"#4a5264");}
/* 정수리 가운데를 축으로 기우는 앉은 사람 */
function sit(n,a,b,m,rot,lift){x.save();x.translate(a,b-.5*m-(lift||0));x.rotate(rot||0);spr(n,0,.5*m,m);x.restore();}
function tag(s,a,b,c,z){t(s,a,b,z||30,c||"#fff",{st:9,w:900});}
function spiky(a,b,w,h2,n,c,sw){x.beginPath();for(let i=0;i<n*2;i++){const q=i/(n*2)*TAU,k=i%2?.8:1.12;x.lineTo(a+Math.cos(q)*w*k,b+Math.sin(q)*h2*k);}x.closePath();x.fillStyle=c;x.fill();x.lineWidth=sw||5;x.strokeStyle=I;x.stroke();}
function arrow(a,b,d,c,k){x.save();x.translate(a,b);x.rotate(d);x.scale(k||1,k||1);x.fillStyle=c||Y;x.strokeStyle=I;x.lineWidth=5;x.lineJoin="round";x.beginPath();x.moveTo(-34,-12);x.lineTo(6,-12);x.lineTo(6,-30);x.lineTo(40,0);x.lineTo(6,30);x.lineTo(6,12);x.lineTo(-34,12);x.closePath();x.stroke();x.fill();x.restore();}
const DIR={KeyA:"a",KeyD:"d",KeyS:"s",KeyW:"w"},DN={a:"A",d:"D",s:"S",w:"W"};
/* 겉옷 */
function coat(a,b,k,rot,fl){x.save();x.translate(a,b);x.rotate(rot||0);x.scale(k,k);x.lineJoin="round";x.fillStyle="#8a6a4a";x.strokeStyle=I;x.lineWidth=8;const w=fl||0;x.beginPath();x.moveTo(-90,-46);x.lineTo(-170,6+w*18);x.lineTo(-146,42+w*18);x.lineTo(-98,8);x.quadraticCurveTo(-104,60,-112,92+w*10);x.quadraticCurveTo(-50,108-w*14,0,92+w*12);x.quadraticCurveTo(50,76-w*14,112,92-w*10);x.quadraticCurveTo(104,60,98,8);x.lineTo(146,42-w*18);x.lineTo(170,6-w*18);x.lineTo(90,-46);x.quadraticCurveTo(0,-74,-90,-46);x.closePath();x.fill();x.stroke();x.lineWidth=5;x.beginPath();x.moveTo(0,-54);x.lineTo(0,92+w*8);x.stroke();x.fillStyle="#6f5238";x.beginPath();x.moveTo(-34,-60);x.lineTo(0,-18);x.lineTo(34,-60);x.closePath();x.fill();x.stroke();x.fillStyle="#fff";for(const q of[8,44]){x.beginPath();x.arc(16,q,6,0,TAU);x.fill();x.stroke();}x.restore();}
/* 커다란 엉덩이 */
function bum(a,b,r,c,sq){sq=sq||0;x.fillStyle=c;x.strokeStyle=I;x.lineWidth=8;for(const d of[-1,1]){x.beginPath();x.ellipse(a+d*r*.56*(1-sq*.2),b,r*.66*(1-sq*.16),r*.72*(1+sq*.14),d*.1,0,TAU);x.fill();x.stroke();}x.save();x.beginPath();x.ellipse(a,b-r*.3,r*.9,r*.5,0,0,TAU);x.clip();x.fillStyle=c;x.fillRect(a-r*1.3,b-r*1.2,r*2.6,r*.98);x.restore();x.lineWidth=7;x.beginPath();x.moveTo(a,b-r*.24);x.quadraticCurveTo(a+3,b+r*.2,a,b+r*.52);x.stroke();}

Object.assign(G,{
/* 1. 줄줄이 졸기: 옆 승객이 꾸벅이는 쪽이 파도처럼 내 차례로 온다 */
nod:{re:1,name:"줄줄이 졸기",who:"호통치는 어르신",say:"누가 안 자는지 한 명씩 살핀다",cmd:"같이 졸아라!",keys:[kA,kD,{t:"옆으로"},kS,{t:"푹"},kW,{t:"뒤로"}],kit:["목베개","틀려도 되는 수 2 → 4"],N:12,
 X:j=>104+j*148,L:["sl2","sl0","sl3","sl1","sl4","slm","sl0"],
 start(g){g.mx=g.kit?5:3;g.w=[];let s=.5,l=null,l2=null;for(let i=0;i<this.N;i++){let d;do d=pick(["a","d","s","w"]);while(d===l&&(i<4||d===l2));l2=l;l=d;const p=.33-.0125*i;g.w.push({s,p,d,T:s+5*p,st:0});s+=Math.max(.62,1.5-.095*i);}g.bad=0;g.mp=null;g.mt=9;g.e=9;},
 key(g,c){const d=DIR[c];if(!d)return;g.mp=d;g.mt=0;SFX.step();let b=null;for(const w of g.w)if(!w.st&&Math.abs(g.t-w.T)<.3&&(!b||Math.abs(g.t-w.T)<Math.abs(g.t-b.T)))b=w;if(!b)return;if(b.d===d){b.st=1;pop(pick(["꾸벅","쿨…","음냐"]),this.X(5),210,GR,38);}else{b.st=2;this.miss(g,"반대로 졸았다");}},
 miss(g,s){g.bad++;g.e=0;SFX.bad();pop(s,this.X(5),210,RD,34);if(g.bad>=g.mx)end(0,"혼자만 안 졸았다!",bad("민폐 +18","체력 -5"),"어르신과 눈이 마주쳤다");},
 tick(g,dt){g.mt+=dt;g.e+=dt;for(const w of g.w)if(!w.st&&g.t>w.T+.3){w.st=2;this.miss(g,"안 졸았다");if(window.FUN.S.ph!=="play")return;}const z=g.w[g.w.length-1];if(z.st&&g.t>z.T+.75)return end(1,"다 같이 푹 잤다!",P10,"어르신이 혀를 차며 갔다");},
 pose(g,j){if(j===5)return g.mt<.32?g.mp:null;for(const w of g.w){const u=g.t-(w.s+j*w.p);if(u>=0&&u<Math.max(.26,w.p*.95)&&(j<5||w.st===1))return w.d;}return null;},
 draw(g){bg("bg_seatp",.05);x.fillStyle="#7fb6ea";x.fillRect(0,468,W,170);x.fillStyle="#a5d8ff";x.fillRect(0,452,W,34);x.fillStyle=I;x.fillRect(0,448,W,5);x.fillStyle="rgba(255,240,150,.34)";x.beginPath();x.ellipse(this.X(5),590,92,34,0,0,TAU);x.fill();
  for(let j=0;j<7;j++){const d=this.pose(g,j),n=this.L[j],a=this.X(j);sit(n+(d==="s"?"f":d==="w"?"b":"n"),a,618+(d==="s"?6:0),262,(d==="a"?-.42:d==="d"?.42:0)+Math.sin(T()*2+j)*.012);if(d&&j<5)tag("꾸벅",a+(d==="a"?-34:d==="d"?34:0),182,"#fff",24);}
  let nx=null;for(const w of g.w)if(!w.st&&g.t>w.s&&(!nx||w.T<nx.T))nx=w;const a=this.X(5);pill("나",a,g.mt<.32?150:166,1);
  if(nx&&g.w.indexOf(nx)<3){const u=cl((g.t-nx.s)/(nx.T-nx.s),0,1);x.lineWidth=7;x.strokeStyle="#fff";x.beginPath();x.arc(a,250,30+(1-u)*70,0,TAU);x.stroke();key(DN[nx.d],a-24,226,u>.9,26);}
  const s=cl(g.bad/g.mx,0,1),lk=g.e<1.1;spr(lk?"eld1":"eld0",1186-s*24+(lk?Math.sin(T()*40)*3:0),646,300);if(lk)bub(pick2(["음?!","거기 자네!","안 자지?"],g.bad),1150,96,{z:26,d:30});else tag("흐음…",1180,150,"#fff",26);
  lives(g.mx-g.bad,g.mx);box(this,g.w.filter(w=>w.st).length/this.N,"#7be0a4","옆에서 오는 대로");},
 res(ok){if(ok){for(let j=0;j<4;j++){const u=(T()*1.6+j*.25)%2;sit(["sl2","sl3","slm","sl4"][j]+(u<.5?"b":"n"),190+j*170,640,270,Math.sin(T()*2.2+j*.8)*.16);tag("Z",230+j*170+Math.sin(T()*3+j)*8,150-((T()*40+j*30)%60),"#fff",38);}spr("eld3",1010,650,300,{rot:Math.sin(T()*6)*.02});bub("다들 고생이 많구먼…",1000,120,{z:26});}else{sit("sl2n",170,640,280,.1);sit("sl3f",330,640,280,0);sit("wake",560,640,290,Math.sin(T()*34)*.03);spr("eld2",920,650,340);bub("자네만 안 졸잖아!!!",900,110,{z:34});}}},

/* 2. 구석구석 닦기: 문질러 지운다. 굴러다니는 컵, 내려오는 엉덩이 */
rub:{re:1,name:"구석구석 닦기",who:"이유 있는 빈자리",say:"커피가 쏟아져 있다. 누가 앉으려 한다",cmd:"문질러라!",keys:[kW,kA,kS,kD,{t:"또는 마우스로 문지르기"}],mouse:1,kit:["물티슈","휴지가 1.6배 큼"],lim:13,GW:144,GH:68,X0:280,Y0:236,C:5,
 start(g){g.D=new Float32Array(this.GW*this.GH);g.sum=0;g.x=640;g.y=430;g.vx=g.vy=0;g.r=g.kit?92:58;g.mx=M.x;g.my=M.y;g.cup=null;g.cn=0;g.up=0;for(const [a,b,r] of[[150,110,74],[rnd(300,420),rnd(200,250),80],[570,rnd(90,150),70],[rnd(440,520),285,46],[rnd(210,260),285,44]])this.spill(g,a,b,r,1);for(let i=0;i<7;i++)this.spill(g,rnd(40,680),rnd(30,310),rnd(12,24),1);g.sum=this.left(g);g.f=0;},
 spill(g,a,b,r,k){const C=this.C;for(let j=0;j<this.GH;j++)for(let i=0;i<this.GW;i++){const X=i*C+C/2,Q=j*C+C/2,q=Math.atan2(Q-b,X-a),d=Math.hypot(X-a,Q-b),e=r*(1+.17*Math.sin(q*3+a)+.1*Math.sin(q*5+b));if(d<e)g.D[j*this.GW+i]=Math.max(g.D[j*this.GW+i],k*(d<e*.55?1.7:1));}},
 left(g){let s=0;for(const v of g.D)s+=v>.08?1:0;return s;},key(){},
 tick(g,dt){let a=ax(),b=ay();const q=Math.hypot(a,b)||1;g.vx+=(a/q*760-g.vx)*Math.min(1,dt*13);g.vy+=(b/q*620-g.vy)*Math.min(1,dt*13);let dx=g.vx*dt,dy=g.vy*dt;if(Math.hypot(M.x-g.mx,M.y-g.my)>2)g.mm=.5;g.mx=M.x;g.my=M.y;if(!a&&!b&&(g.mm=(g.mm||0)-dt)>0){const ex=M.x-g.x,ey=M.y-g.y,l=Math.hypot(ex,ey),s=Math.min(l,1500*dt);if(l>1){dx=ex/l*s;dy=ey/l*s;}}
  const ox=g.x,oy=g.y;g.x=cl(g.x+dx,290,990);g.y=cl(g.y+dy,244,572);const mv=Math.hypot(g.x-ox,g.y-oy),C=this.C;g.w=(g.w||0)+mv;if(g.w>150){g.w=0;pop(pick(["쓱","싹","뽀득"]),g.x+rnd(-30,30),g.y-60,"#fff",30);SFX.step();}
  if(mv>.5){const n=Math.ceil(mv/14);for(let k=1;k<=n;k++){const X=ox+(g.x-ox)*k/n-this.X0,Q=oy+(g.y-oy)*k/n-this.Y0,dec=mv/n/g.r*1.2;for(let j=Math.max(0,(Q-g.r)/C|0);j<Math.min(this.GH,(Q+g.r)/C+1);j++)for(let i=Math.max(0,(X-g.r)/C|0);i<Math.min(this.GW,(X+g.r)/C+1);i++){const d=Math.hypot(i*C+C/2-X,j*C+C/2-Q);if(d<g.r){const e=j*this.GW+i;if(g.D[e]>0)g.D[e]-=dec;}}}}
  if(!g.cup&&(g.cn===0&&g.t>2.1||g.cn===1&&g.t>6)){g.cn++;const d=pick([-1,1]);g.cup={x:d>0?300:980,y:rnd(320,520),v:d*rnd(150,190),r:0,t:0};SFX.tick();pop("덜컹!",640,220,"#fff",46);Sh(.2);}
  if(g.cup){const c=g.cup;c.t+=dt;c.x+=c.v*dt;c.y+=Math.sin(c.t*3)*60*dt;c.r+=c.v*dt*.03;this.spill(g,c.x-this.X0,c.y-this.Y0,20,1);if(Math.hypot(c.x-g.x,c.y-g.y)<g.r*.55+30){g.cup=null;g.up=1;pop("컵을 세웠다!",c.x,c.y-70,GR,38);SFX.pop();}else if(c.x<270||c.x>1010)g.cup=null;}
  g.n=this.left(g);if(g.n<g.sum*.03)return end(1,"반짝반짝!",P10,"내가 먼저 앉았다");if(g.t>this.lim)return end(0,"철퍽!",bad("체력 -12","민폐 +8"),"남은 얼룩이 다 튀었다");},
 draw(g){bg("bg_seatp",.45);const X=this.X0,Q=this.Y0,w=this.GW*this.C,hh=this.GH*this.C;x.fillStyle=I;rr(X-24,Q-24,w+48,hh+48,46);x.fill();x.fillStyle="#7fb6ea";rr(X-16,Q-16,w+32,hh+32,40);x.fill();x.fillStyle="#a5d8ff";rr(X,Q,w,hh,30);x.fill();x.strokeStyle="rgba(29,35,32,.16)";x.lineWidth=4;for(const a of[.333,.666]){x.beginPath();x.moveTo(X+w*a,Q+8);x.lineTo(X+w*a,Q+hh-8);x.stroke();}
  const c=DC.getContext("2d"),im=c.createImageData(this.GW,this.GH);for(let i=0;i<g.D.length;i++){const v=g.D[i];if(v>.08){im.data[i*4]=v>1?92:128;im.data[i*4+1]=v>1?54:82;im.data[i*4+2]=v>1?24:38;im.data[i*4+3]=255*cl(v*.95,0,.95);}}c.putImageData(im,0,0);x.save();rr(X,Q,w,hh,30);x.clip();x.imageSmoothingEnabled=true;x.drawImage(DC,X,Q,w,hh);x.restore();
  const f=cl(g.t/this.lim,0,1),by=-150+300*f*f+Math.sin(T()*5)*6;x.fillStyle="rgba(20,24,40,"+(.08+.3*f)+")";x.beginPath();x.ellipse(640,406,150+170*f,60+70*f,0,0,TAU);x.fill();
  if(g.up)cupUp(1040,300);if(g.cup)cupLie(g.cup.x,g.cup.y,g.cup.r);
  arm(640,770,g.x,g.y+26,"#a9cdf5",78);x.fillStyle=g.kit?"#fff":"#dfeafa";x.strokeStyle=I;x.lineWidth=5;x.save();x.translate(g.x,g.y);x.rotate(cl(g.vx/2600,-.3,.3));rr(-g.r*.95,-g.r*.62,g.r*1.9,g.r*1.24,16);x.fill();x.stroke();if(g.kit){x.strokeStyle="#bcd3ea";x.lineWidth=3;for(const a of[-.4,0,.4]){x.beginPath();x.moveTo(-g.r*.7,a*g.r);x.lineTo(g.r*.7,a*g.r);x.stroke();}}x.restore();mitt(g.x,g.y+4,1.25);
  x.save();x.translate(0,by);x.fillStyle="#4a4f8a";x.strokeStyle=I;x.lineWidth=8;x.fillRect(480,-260,320,330);x.strokeRect(480,-260,320,330);bum(640,90,180,"#4a4f8a");x.restore();if(f>.12)bub(f>.7?"앉는다~!":"어이구, 자리 났네~",930,112+f*40,{z:26,d:-120,dx:-40});
  box(this,1-(g.n==null?g.sum:g.n)/g.sum,"#7be0a4","닦은 만큼");clock(1-f);},
 res(ok){if(ok){joy(400);x.fillStyle="#a5d8ff";x.strokeStyle=I;x.lineWidth=8;rr(620,430,480,150,30);x.fill();x.stroke();for(let i=0;i<5;i++)star(680+i*90,470+(i%2)*60,14+10*Math.sin(T()*6+i));bub("어라, 벌써 임자가…",860,250,{z:28});}else{spr("sad",300,650,300);x.fillStyle="#a5d8ff";x.strokeStyle=I;x.lineWidth=8;rr(520,470,560,130,30);x.fill();x.stroke();const s=Math.abs(Math.sin(T()*9))*10;for(let i=0;i<9;i++){x.fillStyle="#80522a";x.beginPath();x.ellipse(800+Math.cos(i*.7)*(230+s*2),500-Math.abs(Math.sin(i*1.3))*120,18,13,i,0,TAU);x.fill();x.stroke();}x.fillStyle="#4a4f8a";x.fillRect(690,60,220,240);x.strokeRect(690,60,220,240);bum(800,390+s,170,"#4a4f8a",.4);bub("뭐, 뭐야! 축축해!!",960,150,{z:32,d:-80});}}},

/* 3. 겉옷 낙하산: 바람과 손잡이 사이로 몰아 내려놓는다 */
fall:{re:1,name:"겉옷 낙하산",who:"좌석에 누운 승객",say:"배를 내놓고 잔다. 선반에서 겉옷을 떨군다",cmd:"살포시 덮어라!",keys:[kA,kD,{t:"몰기"},kS,{t:"빨리"}],HH:2760,TX:640,
 start(g){g.x=640;g.y=190;g.vx=0;g.hit=0;g.st=0;g.inv=0;g.cam=0;g.rows=[];let l=640;for(let i=0;i<5;i++){const w=300-i*16;let c;do c=rnd(290,990);while(Math.abs(c-l)<170||Math.abs(c-l)>470);l=c;g.rows.push({y:620+i*350,c,w,p:rnd(0,6)});}g.wd=[];let d=pick([-1,1]);for(let i=0;i<5;i++){g.wd.push(d);d=Math.random()<.75?-d:d;}},
 key(){},wind(g){const i=Math.floor((g.y-440)/350);return i<0||i>4?0:g.wd[i]*(230+i*45);},
 rings(r){const L=[];for(let a=60;a<1240;a+=92)if(Math.abs(a-r.c)>r.w/2)L.push(a+Math.sin(T()*1.7+r.p+a)*10);return L;},
 tick(g,dt){g.inv-=dt;if(g.st>0){g.st-=dt;if(g.st<=0)g.inv=1.1;return;}const w=this.wind(g);g.vx+=(ax()*1500+w)*dt;g.vx*=Math.pow(.09,dt);g.x+=g.vx*dt;if(g.x<120||g.x>1160){g.x=cl(g.x,120,1160);g.vx=0;}g.y+=(K.KeyS?400:235)*dt;g.cam=cl(g.y-250,0,this.HH-H);
  if(g.inv<=0)for(const r of g.rows)if(Math.abs(g.y-(r.y+14))<44&&this.rings(r).some(a=>Math.abs(a-g.x)<84)){g.hit++;SFX.bang();Sh(.25);pop("걸렸다!",g.x,g.y-g.cam-90,RD,48);if(g.hit>=3)return end(0,"북~! 찢어졌다",bad("민폐 +8"),"세 번이나 손잡이에 걸렸다");g.st=.75;g.vx=0;return;}
  if(g.y>this.HH-266){const d=g.x-this.TX;return Math.abs(d)<95?end(1,"포근하게 덮였다!",P10,"머쓱해하며 자리를 비켰다"):end(0,d<0?"얼굴을 덮어 버렸다!":"발만 덮었다!",bad("민폐 +8"),d<0?"읍, 읍! 하고 깼다":"배가 시려서 깼다");}},
 draw(g){const c=g.cam;x.fillStyle="#e6e6da";x.fillRect(0,0,W,H);x.strokeStyle="#d3d8d6";x.lineWidth=3;for(let a=0;a<W;a+=80){x.beginPath();x.moveTo(a,0);x.lineTo(a,H);x.stroke();}for(let b=-(c%80);b<H;b+=80){x.beginPath();x.moveTo(0,b);x.lineTo(W,b);x.stroke();}
  if(c<420){x.fillStyle="#b9c6d8";x.strokeStyle=I;x.lineWidth=6;rr(-20,300-c,1320,40,8);x.fill();x.stroke();for(const [a,q,w2,h2] of[[60,"#b5483a",190,130],[290,"#3b6fb5",140,100],[1000,"#2fb36a",210,120]]){x.fillStyle=q;rr(a,300-c-h2,w2,h2,14);x.fill();x.stroke();}spr("mblk0",640,302-c,150);pill("나",640,28-c,1);}
  const P=[[150,800,"월요병엔 착석"],[1130,1130,"배 내놓고 자면 배탈"],[170,1500,"겉옷은 주인에게"],[1110,1850,"계획대로, 2호선"]];for(const [a,b,s] of P){const q=b-c;if(q<-80||q>H+80)continue;x.fillStyle="#fff";x.strokeStyle=I;x.lineWidth=5;rr(a-140,q-44,280,88,10);x.fill();x.stroke();t(s,a,q+9,25,I);}
  const top=this.HH-H-c;if(top<H)x.drawImage(IM.bg_seatp,0,0,W,H,0,top,W,H);
  if(top<H){x.save();x.fillStyle="#7fb6ea";x.fillRect(0,0,0,0);spr("lie0",this.TX-60,top+482,330);const q=top+455;x.setLineDash([16,12]);x.lineWidth=6;x.strokeStyle="#2fb36a";x.beginPath();x.ellipse(this.TX,q,110,34,0,0,TAU);x.stroke();x.restore();t("드르렁~",430,top+330+Math.sin(T()*4)*6,32,"#fff",{st:9});arrow(this.TX,q-92+Math.sin(T()*7)*8,Math.PI/2,"#2fb36a");}
  for(const r of g.rows){const b=r.y-c;if(b<-120||b>H+120)continue;x.strokeStyle=I;x.lineWidth=18;x.beginPath();x.moveTo(0,b-92);x.lineTo(W,b-92);x.stroke();x.strokeStyle="#cfd8e6";x.lineWidth=11;x.stroke();this.rings(r).forEach((a,i)=>{const yel=i%3===0;x.strokeStyle=I;x.lineWidth=14;x.beginPath();x.moveTo(a,b-92);x.lineTo(a,b-22);x.stroke();x.strokeStyle=yel?"#f2b705":"#fff";x.lineWidth=8;x.stroke();for(const [z,q] of[[22,I],[12,yel?"#f2b705":"#fff"]]){x.lineWidth=z;x.strokeStyle=q;x.beginPath();x.arc(a,b+12,27,0,TAU);x.stroke();}});}
  const w=this.wind(g);if(w&&!g.st){const d=Math.sign(w);x.strokeStyle="rgba(90,150,220,.75)";x.lineWidth=6;x.lineCap="round";for(let i=0;i<9;i++){const a=((T()*620*d+i*177)%1400+1400)%1400-60,b=90+(i*83)%560;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+d*40,b-10,a+d*92,b);x.stroke();}arrow(d>0?1190:90,150,d>0?0:Math.PI,"#5a96dc",1.3);tag("바람",d>0?1190:90,210,"#fff",26);}
  const by=g.y-c;coat(g.x,by,.72,g.st>0?Math.sin(T()*30)*.18:cl(g.vx/1100,-.45,.45),g.st>0?1:Math.sin(T()*9));if(g.st>0)tag("으앗!",g.x,by-80,"#fff",30);
  lives(3-g.hit,3,110);box(this,(g.y-190)/(this.HH-456),"#4fb6ff","내려온 만큼");},
 res(ok){if(ok){spr("lie1",760,520,400);coat(860,440,1.05,.04,Math.sin(T()*3)*.4);joy(250);t("새근새근~",820,250,40,"#fff",{st:10});}else{spr("oops",380,650,300);spr("lieup",860,650,300,{rot:Math.sin(T()*30)*.03});if(window.FUN.S.msg[0]==="얼")coat(860,170,.7,.1,0);bub(window.FUN.S.msg[0]==="북"?"그거 내 겉옷인데?!":"으읍! 뭐예요!",870,window.FUN.S.msg[0]==="얼"?90:120,{z:32});}}},

/* 4. 말로 말리기: 욕은 막고 사과는 보낸다 */
words:{re:1,name:"욕은 막고 사과는 보내고",who:"다투는 승객",say:"사과가 다섯 번 건너가면 화해한다",cmd:"말을 가려라!",keys:[kA,{t:"왼쪽 막기"},kD,{t:"오른쪽 막기"}],lim:26,N:5,
 BD:["야!!","뭐요?!","밀었잖아!","어딜 봐!","#@!%","미안하면 다냐!","너 몇 살이야!","비켜!"],GD:["죄송해요…","제가 좀…","미안합니다","제 탓이에요","괜찮으세요?"],
 start(g){g.B=[];g.ok=0;g.rage=0;g.nx=.4;g.n=0;g.side=0;g.fl=[9,9];g.lk=[0,0];g.lg=0;},
 key(g,c){if(c==="KeyA")g.side=-1;else if(c==="KeyD")g.side=1;},
 tick(g,dt){for(let i=0;i<2;i++){g.fl[i]+=dt;}if(g.side===-1&&!K.KeyA)g.side=K.KeyD?1:0;if(g.side===1&&!K.KeyD)g.side=K.KeyA?-1:0;
  g.nx-=dt;if(g.nx<=0){const lv=Math.min(1,g.n/14),v=370+250*lv,good=g.n>1&&(g.lg>=2||Math.random()<.42)&&g.lg>-1;let d=pick([-1,1]);const l=g.B[g.B.length-1];g.lg=good?0:g.lg+1;const o={d,good,v:v*rnd(.92,1.1),x:d<0?250:1030,y:250+rnd(-26,70),s:good?pick(this.GD):pick(this.BD),r:rnd(-.08,.08)};if(l&&l.d!==d&&l.good===o.good&&!good&&Math.abs((640-Math.abs(o.x-640))/o.v-(Math.abs(l.x-640))/l.v)<.3)o.d=d,o.v*=.8;if(good&&g.n>6&&Math.random()<.45){o.fp=1;o.s="죄송한데…";o.v*=.82;}g.B.push(o);g.fl[d<0?0:1]=0;g.lk[d<0?0:1]=good?1:0;g.n++;g.nx=rnd(.88,1.05)-.42*lv;good?beep(620,.1,"triangle",.07,820):beep(200,.12,"sawtooth",.05,130);}
  for(let i=g.B.length-1;i>=0;i--){const b=g.B[i],o=b.x;b.x-=b.d*b.v*dt;if(b.fp&&Math.abs(b.x-640)<310){b.fp=0;b.good=false;b.s="네가 먼저 쳤잖아!";pop("돌변!",b.x,b.y-60,RD,36);SFX.tick();}const gate=640+b.d*120;if((o-gate)*(b.x-gate)<=0&&!b.p){b.p=1;if(g.side===b.d){if(b.good){pop("앗, 사과였는데!",gate,170,RD,34);SFX.bad();b.dead=1;}else{pop(pick(["탁!","철벽!","막았다!"]),gate,190,GR,44);SFX.pop();b.dead=1;Sh(.08);}}}
   if(!b.dead&&(b.d<0&&b.x>1030||b.d>0&&b.x<250)){b.dead=1;if(b.good){g.ok++;pop("훈훈",b.x,180,GR,46);SFX.yum();if(g.ok>=this.N)return end(1,"극적으로 화해했다!",P10,"둘이 어깨동무하고 내렸다");}else{g.rage++;pop("발끈!",b.x,180,RD,50);SFX.bang();Sh(.3);if(g.rage>=3)return end(0,"싸움에 휘말렸다!",bad("체력 -15","민폐 +15"),"욕이 세 번이나 건너갔다");}}
   if(b.dead)g.B.splice(i,1);}
  if(g.t>this.lim)return end(0,"싸움에 휘말렸다!",bad("체력 -15","민폐 +15"),"끝내 화해하지 못했다");},
 draw(g){bg("bg_aisle",.12);const q=Math.floor(T()*5)%2,a=g.rage/3,jx=Math.sin(T()*40)*a*5;spr(g.lk[0]&&g.fl[0]<.6?"fa2":g.fl[0]<.4?"fa1":"fa"+(a>.4?q:0),150+a*70+jx,668,315);spr(g.lk[1]&&g.fl[1]<.6?"fb2":g.fl[1]<.4?"fb1":"fb"+(a>.4?1-q:0),1130-a*70-jx,668,315);if(a>.2)for(const s of[-1,1])for(let i=0;i<3;i++)cloud(640+s*(490-a*70)+Math.sin(T()*3+i)*30,110-((T()*70+i*40)%80),16,.7*a);
  spr(g.side?"mblk":"mblk0",640,676,315,{flip:g.side<0});pill("나",640,118,1);
  for(const b of g.B){F(26,900);const w=x.measureText(b.s).width/2+26;if(b.good){x.fillStyle="#d8f7e2";x.strokeStyle=I;x.lineWidth=5;rr(b.x-w,b.y-30,w*2,60,30);x.fill();x.stroke();t(b.s,b.x,b.y+10,26,"#1a7f47",{w:900});heart(b.x+w-4,b.y-30,1,"#ff8fa3");}else{x.save();x.translate(b.x,b.y);x.rotate(b.r+Math.sin(T()*30)*.03);spiky(0,0,w*1.12,44,11,"#ff5a5f");t(b.s,0,10,26,"#fff",{w:900,st:6});x.restore();}}
  for(const s of[-1,1])if(g.side===s){x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=8;x.beginPath();x.arc(640+s*70,300,130,s>0?-.7:Math.PI-.7,s>0?.7:Math.PI+.7);x.stroke();}
  lives(3-g.rage,3);box(this,g.ok/this.N,"#7be0a4","건너간 사과 "+g.ok+" / "+this.N);},
 res(ok){if(ok){spr("fa2",440,650,300,{rot:.06});spr("fb2",620,650,300,{rot:-.06});heart(530,150+Math.sin(T()*5)*10,3,"#ff5a6e");joy(960);bub("형님이라고 불러도 됩니까!",470,80,{z:26});}else{for(let i=0;i<7;i++)cloud(640+Math.cos(T()*3+i)*170,400+Math.sin(T()*4+i*2)*90,80,.95,"#e9e4d8");spr("oops",640,560,240,{rot:T()*2});for(let i=0;i<5;i++)star(640+Math.cos(T()*2+i*1.3)*260,380+Math.sin(T()*2+i*1.3)*150,26);bub("#@!!",420,170,{z:34,nt:1});bub("@#%!",880,180,{z:34,nt:1});}}},
});
/* ---------- 소품 ---------- */
const DC=document.createElement("canvas");DC.width=144;DC.height=68;
const pick2=(a,n)=>a[n%a.length];
function cupUp(a,b){x.save();x.translate(a,b);x.lineJoin="round";x.strokeStyle=I;x.lineWidth=6;x.fillStyle="#fff";x.beginPath();x.moveTo(-28,-44);x.lineTo(28,-44);x.lineTo(20,36);x.lineTo(-20,36);x.closePath();x.fill();x.stroke();x.fillStyle="#2fb36a";x.fillRect(-23,-18,46,26);x.fillStyle="#8a5a2b";rr(-32,-56,64,14,6);x.fill();x.stroke();x.restore();}
function cupLie(a,b,r){x.save();x.translate(a,b);x.rotate(Math.PI/2+Math.sin(r)*.5);x.lineJoin="round";x.strokeStyle=I;x.lineWidth=6;x.fillStyle="#fff";x.beginPath();x.moveTo(-26,-38);x.lineTo(26,-38);x.lineTo(19,36);x.lineTo(-19,36);x.closePath();x.fill();x.stroke();x.fillStyle="#2fb36a";x.fillRect(-21,-14,42,24);x.fillStyle="#6b3f1a";x.beginPath();x.ellipse(0,-38,26,9,0,0,TAU);x.fill();x.stroke();x.restore();}
window.FUN3={joy,heart,lives,sit,tag,spiky,arrow,bum,ax,ay,T,Sh,R,P5,P10,bad,coat,pick2};
})();
