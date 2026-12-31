/* v1.51 미니게임 다시 짜기(11 문서)의 해 보기 둘째: 국물, 비집고 내리기, 가방 줄넘기, 딴 데 보기, 엉덩이 스모. 자전거는 fun_mock6.js(12 문서) */
(()=>{
"use strict";
const {G,K,M,end,H:h}=window.FUN,{x,W,H,SP,IM,I,Y,GR,RD,TAU,rnd,pick,cl,ez,SFX,beep,F,rr,bg,spr,t,pill,bub,key,cloud,pop,box,clock,arm,mitt,star,rainbow,kA,kD,kW,kS,kE,kSp}=h,{joy,heart,lives,sit,tag,arrow,bum,ax,ay,T,Sh,R,P5,P10,bad,pick2,lv,pat,blow,whis}=window.FUN3;

Object.assign(G,{
/* 6. 국물 폭우 */
rain:{re:1,name:"국물 폭우",who:"음식 먹는 승객",say:"덜컹거릴 때마다 라면 국물이 솟구친다",cmd:"옷을 지켜라!",keys:[kA,kD,{t:"달리기"},kS,{t:"면발은 숙이기"}],kit:["접이식 우산","국물을 두 번 막아 줌"],lim:12.6,
 SAY:{c:"달리는 쪽으로 따라온다. 앞질러 떨어지기도 한다",g:"한꺼번에 쏟아진다. 빈 곳은 한 군데뿐",w:"면발이 양쪽에서 연달아 날아온다"},
 /* 나오는 것: d 나를 겨눔 · l 달리는 앞을 겨눔 · f 한 군데만 비우고 쏟아짐 · a 정한 자리 · w 면발 */
 start(g){g.x=640;g.v=0;g.hit=0;g.mx=g.kit?5:3;g.inv=0;g.D=[];g.W=[];g.f=1;g.L=[];g.i=0;const P=g.P=pat(g,"rain",[["나만 따라오는 국물","c"],["빈틈 찾기 소나기","g"],["면발 채찍 연타","w"]]);this.say=this.SAY[P];
  const d2=pick([-1,1]),one=(s,o,d)=>g.L.push([s,"d",o||0,d||.95]),chase=(s,n,e)=>{for(let i=0;i<n;i++)one(s+i*e);},ahead=s=>g.L.push([s,"l",0,.95]),fan=s=>g.L.push([s,"f",0,1.1]),whip=(s,d)=>g.L.push([s,"w",d]),sweep=(s,d)=>{for(let i=0;i<8;i++)g.L.push([s+i*.13,"a",d>0?120+i*120:1160-i*120,.95]);};
  if(P==="c"){chase(.5,4,.42);ahead(2.5);ahead(3.1);whip(3.9,d2);chase(5,5,.36);ahead(7);one(7.6,-130);one(7.6,130);whip(8.2,-d2);chase(9.2,5,.33);ahead(11.1);}
  else if(P==="g"){fan(.5);one(1.8);fan(2.4);one(3.7);whip(4.1,d2);fan(5.5);fan(6.9);one(8.1);sweep(8.5,d2);fan(10.3);}
  else{whip(.5,d2);whip(1.25,-d2);one(2.3);one(2.65);whip(3.3,-d2);whip(3.95,d2);whip(4.6,-d2);one(5.8);one(5.8,120);one(6.5);whip(6.95,d2);one(8);whip(8.45,-d2);whip(9.1,d2);one(10.2);one(10.55);one(10.9);}
  const k=lv(g,[1.16,1,.91,.84]),q=lv(g,[1.12,1,1]);for(const e of g.L){e[0]*=k;if(e[1]!=="w")e[3]*=q;}g.lim=lv(g,[13.6,12.6,11.6,10.7]);g.L.sort((a,b)=>a[0]-b[0]);},
 /* 빈틈: 지금 자리에서 달려야 닿는 곳에 */
 gap(g){const c=[2,3,4,5].map(i=>[i,Math.abs(150+(i+.5)*140-g.x)]),o=c.filter(e=>e[1]>170&&e[1]<400);return pick(o.length?o:c.filter(e=>e[1]<400))[0];},
 key(){},ow(g,s){g.hit++;g.inv=.9;SFX.bad();Sh(.25);pop(s,g.x,330,RD,48);if(g.hit>=g.mx)end(0,"옷이 라면이 됐다!",bad("체력 -5"),"회사까지 국물 냄새가 따라온다");},
 tick(g,dt){g.inv-=dt;g.dk=!!K.KeyS;const a=g.dk?0:ax();if(a)g.f=a;g.v+=(a*520-g.v)*Math.min(1,dt*14);g.x=cl(g.x+g.v*dt,110,1170);
  while(g.i<g.L.length&&g.L[g.i][0]<g.t){const e=g.L[g.i++],y=e[1];if(y==="w"){g.W.push({d:e[2],t:0});SFX.tick();continue;}const h2=y==="f"?this.gap(g):0,X=y==="f"?[0,1,2,3,4,5,6,7].filter(i=>i!==h2&&i!==h2+1).map(i=>150+i*140):[y==="d"?g.x+e[2]+g.v*.25:y==="l"?g.x+g.v*e[3]*.95:e[2]];
   for(const a2 of X)g.D.push({x0:640+rnd(-20,20),tx:cl(a2,110,1170),t:0,d:e[3],h:rnd(210,290),r:rnd(15,24)});g.sl=.25;SFX.step();}
  g.sl=(g.sl||0)-dt;for(const q of g.D){q.t+=dt;if(q.t>=q.d&&!q.p){q.p=1;if(Math.abs(q.tx-g.x)<q.r+30&&g.inv<=0){this.ow(g,"앗 뜨거!");if(window.FUN.S.ph!=="play")return;}}}g.D=g.D.filter(q=>q.t<q.d+.3);
  for(const w of g.W){w.t+=dt;const u=w.t-.85;if(u>0&&u<.34){const a2=w.d>0?-60+u/.34*1400:1340-u/.34*1400;if(Math.abs(a2-g.x)<70&&!g.dk&&g.inv<=0){this.ow(g,"찰싹!");if(window.FUN.S.ph!=="play")return;}}}g.W=g.W.filter(w=>w.t<1.25);
  if(g.t>g.lim)return end(1,"한 방울도… 거의 안 튀었다!",P5,"면치기의 달인에게서 살아남았다");},
 draw(g){bg("bg_floor",.16);const sl=g.sl>0,j=sl?Math.sin(T()*40)*4:0;x.fillStyle="rgba(20,24,40,.22)";x.beginPath();x.ellipse(640,462,105,22,0,0,TAU);x.fill();spr(sl?"eat1":Math.floor(T()*5)%2?"eat0":"eat1",640+j,470,262);bowl(640+j,278,sl);pill("음식 먹는 승객",640,66);tag(sl?"후루룩!!":"후룩…",800,170,"#fff",32);
  for(const q of g.D){const u=cl(q.t/q.d,0,1);x.save();x.lineWidth=5;x.strokeStyle=R;x.fillStyle="rgba(229,72,77,"+(.12+.3*u)+")";x.beginPath();x.ellipse(q.tx,582,(q.r+26)*(.35+.65*u),15*(.35+.65*u),0,0,TAU);x.fill();x.stroke();x.restore();}
  const run=Math.abs(g.v)>60,b=584;x.save();if(g.inv>0&&Math.floor(T()*14)%2)x.globalAlpha=.45;spr(g.dk?"mduck":run?(Math.floor(T()*10)%2?"mrun":"mrunb"):"mblk0",g.x,b,g.dk?196:186,{flip:g.dk||run?g.f<0:false});x.restore();for(let i=0;i<g.hit;i++){x.fillStyle="#d8621e";x.beginPath();x.ellipse(g.x+[-14,16,2,-20,20][i],b-(g.dk?100:172)+[0,28,50,36,-6][i],13,10,i,0,TAU);x.fill();}pill("나",g.x,b-(g.dk?230:342),1);if(g.kit&&g.hit<2)umb(g.x+(g.f>0?8:-8),b-(g.dk?190:300));
  for(const q of g.D){const u=q.t/q.d;if(u<=1){const a=q.x0+(q.tx-q.x0)*u,c=266+(562-266)*u-Math.sin(u*Math.PI)*q.h;x.fillStyle="#d8621e";x.strokeStyle=I;x.lineWidth=4;x.beginPath();x.arc(a,c,q.r,0,TAU);x.fill();x.stroke();x.fillStyle="#ffb36b";x.beginPath();x.arc(a-q.r*.3,c-q.r*.3,q.r*.3,0,TAU);x.fill();}else{const v=(u-1)*q.d/.3;x.save();x.globalAlpha=1-v;x.fillStyle="#d8621e";for(let i=0;i<5;i++){x.beginPath();x.arc(q.tx+Math.cos(i*1.26)*50*v,578-Math.abs(Math.sin(i*1.26))*40*v,8,0,TAU);x.fill();}x.restore();}}
  for(const w of g.W){const u=w.t-.85,yy=b-250;if(u<0){x.save();x.globalAlpha=.35+.3*Math.sin(T()*26);x.fillStyle=R;x.fillRect(0,yy-26,W,52);x.restore();arrow(w.d>0?90:1190,yy,w.d>0?0:Math.PI,Y,1.4);tag("숙여!",w.d>0?230:1050,yy+14,"#fff",44);}else{const a=w.d>0?-60+u/.34*1400:1340-u/.34*1400;x.lineCap="round";for(let i=0;i<4;i++){for(const [w2,c] of[[16,I],[9,"#ffe08a"]]){x.lineWidth=w2;x.strokeStyle=c;x.beginPath();for(let k=0;k<=14;k++){const X=a-w.d*k*62,Q=yy+(i-1.5)*14+Math.sin(k*.9+T()*20+i)*16;k?x.lineTo(X,Q):x.moveTo(X,Q);}x.stroke();}}}}
  lives(g.mx-g.hit,g.mx,1090);box(this,g.t/g.lim,"#4fb6ff","다 먹을 때까지");},
 res(ok){if(ok){joy(420);spr("eat1",860,640,310);bub("캬~ 잘 먹었다!",860,130,{z:30});}else{spr("sad",420,650,300);for(let i=0;i<9;i++){x.fillStyle="#d8621e";x.beginPath();x.ellipse(370+(i%3)*48,320+(i/3|0)*52,18,13,i,0,TAU);x.fill();}for(const s of[-1,1]){x.lineCap="round";for(const [w,c] of[[14,I],[8,"#ffe08a"]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(430,170);x.quadraticCurveTo(430+s*70,150,430+s*74,270);x.stroke();}}spr("eatlook",860,640,310);bub("어머, 국물 아까워라",860,120,{z:28});}}},

/* 7. 승객 건너기: 줄 수와 빠르기는 단계마다, 움직이는 모양은 패턴마다 */
cross:{re:1,name:"승객 건너기",who:"문 앞에서 안 비키는 승객",say:"다들 폰만 보며 오간다. 가다가 멈칫하기도 한다",cmd:"문까지 뚫어라!",keys:[kW,kS,{t:"한 줄 앞뒤"},kA,kD,{t:"옆으로"}],
 start(g){g.N=lv(g,[4,5,5,6]);g.lim=lv(g,[15,14,13,13]);const N=g.N,k=lv(g,[1.06,1.2,1.4,1.6]);g.P=pat(g,"cross",[["줄마다 엇갈려","z"],["한쪽으로 우르르","o"],["밀려왔다 밀려가는 물결","w"]]);
  g.Y=[676];for(let i=1;i<=N;i++)g.Y.push(676-(676-312)/N*i);g.Y.push(226);g.m=N>5?94:N>4?104:114;g.x=640;g.r=0;g.py=676;g.hit=0;g.inv=0;g.stun=0;g.hop=9;g.pt=0;g.fz=0;g.L=[];let d=pick([-1,1]);
  for(let i=0;i<N;i++){const S=[268,250,262,240,256,246][i],n=Math.ceil(1500/S)+1,v=d*[95,130,120,165,140,150][i]*k,w2=g.lv>2&&i%2===1;g.L.push({v,S,n,o:rnd(0,S),ph:rnd(0,9),k:Array.from({length:n},()=>Math.random()*6|0),st:Array.from({length:n},()=>g.lv!==1&&Math.random()<.4?rnd(0,5):-1),wd:Array.from({length:n},(_,j)=>w2&&j%4===(i+3)%4),gap:Array.from({length:n},(_,j)=>j%4===(i+1)%4)});if(g.P!=="o")d=-d;}},
 /* 부딪히면 한 줄 뒤로 밀리고 0.5초 못 움직임, 다시 안 부딪히는 시간도 그 0.5초뿐 (게임과 같게. 2026-12-31) */
 /* 멈칫: 0.6초 섰다가 0.6초에 따라잡는다 */
 lag(L,j,t){if(L.st[j]<0)return 0;const u=((t+L.st[j])%4.4);return u<.6?-L.v*u:u<1.2?-L.v*(1.2-u):0;},
 /* g.pt: 승객들의 시간. 호루라기를 불면 g.fz초 멈춘다 */
 at(g,i,dt){dt=Math.max(0,(dt||0)-Math.max(0,g.fz));const L=g.L[i],w=L.n*L.S,o=[],t=g.pt+dt;for(let j=0;j<L.n;j++){if(L.gap[j])continue;const q=L.o+dt*L.v,a=((q+j*L.S)%w+w)%w-150+this.lag(L,j,t);o.push([a,L.k[j],L.wd[j],L.st[j]>=0&&(t+L.st[j])%4.4<.6]);}return o;},
 hw(g,o){return (g.N>4?57:62)+(o[2]?36:0);},
 key(g,c){if(c==="Space")return blow(g);if(g.hop<.12||g.stun>0)return;if(c==="KeyW"&&g.r<=g.N){if(g.r===g.N&&Math.abs(g.x-640)>112){pop("문은 가운데!",g.x,g.Y[g.N]-150,"#fff",32);return;}g.r++;g.hop=0;SFX.step();}else if(c==="KeyS"&&g.r>0){g.r--;g.hop=0;SFX.step();}},
 tick(g,dt){const N=g.N;g.inv-=dt;g.stun-=dt;g.hop+=dt;if(g.fz>0)g.fz-=dt;else{g.pt+=dt;for(const L of g.L)L.o+=L.v*dt*(g.P==="w"?1+.55*Math.sin(g.pt*1.9+L.ph):1);}if(g.stun<=0)g.x=cl(g.x+ax()*360*dt,90,1190);g.py+=(g.Y[g.r]-g.py)*Math.min(1,dt*18);
  if(g.r===N+1&&g.hop>.22)return end(1,"제때 내렸다!",P5,"문이 닫히기 직전에 빠져나왔다");
  if(g.r>0&&g.r<=N&&g.inv<=0&&g.hop>.06){for(const o of this.at(g,g.r-1))if(Math.abs(o[0]-g.x)<this.hw(g,o)){g.hit++;g.inv=g.stun=.5;SFX.bang();Sh(.25);pop(pick(["아야!","밀지 마요!","어머!"]),o[0],g.Y[g.r]-170,RD,38);if(g.hit>=3)return end(0,"승객들에게 떠밀렸다!",bad("민폐 +8","체력 -3"),"세 번 부딪혔다");g.r=Math.max(0,g.r-1);g.hop=0;break;}}
  if(g.t>g.lim)return end(0,"문이 닫혔다!",bad("민폐 +8","체력 -3"),"결국 밀고 내렸다");},
 draw(g){const N=g.N,Y=g.Y,m=g.m;x.fillStyle="#dcd9cb";x.fillRect(0,0,W,H);for(let i=0;i<=N;i++){x.fillStyle=i%2?"#cfeadb":"#d8d5c6";x.fillRect(0,Y[i+1]+6,W,Y[i]-Y[i+1]);}x.fillStyle="rgba(47,179,106,.28)";x.fillRect(528,Y[N]-8,224,108);
  x.drawImage(IM.bg_door,640,200,640,345,640,-60,640,288);x.save();x.translate(640,0);x.scale(-1,1);x.drawImage(IM.bg_door,640,200,640,345,0,-60,640,288);x.restore();const f=g.t/g.lim,o=1-ez(cl((f-.62)/.38,0,1));x.fillStyle="#26314a";x.fillRect(480,-60,320,286);x.fillStyle="#ffe9b0";x.fillRect(490,-60,300,286);x.fillStyle="rgba(47,179,106,.55)";x.fillRect(490,180,300,46);tag("나가는 곳",640,54,"#fff",30);x.fillStyle="#e8edf7";x.strokeStyle=I;x.lineWidth=5;const w=150*(1-o);if(w>1){x.fillRect(490,-60,w,286);x.strokeRect(490,-60,w,286);x.fillRect(790-w,-60,w,286);x.strokeRect(790-w,-60,w,286);}
  const me=()=>{const hp=Math.sin(cl(g.hop/.2,0,1)*Math.PI)*26;x.save();if(g.inv>0&&Math.floor(T()*14)%2)x.globalAlpha=.5;x.fillStyle="rgba(242,183,5,.5)";x.beginPath();x.ellipse(g.x,g.py,44,14,0,0,TAU);x.fill();spr(Math.floor(T()*(ax()?9:3))%2?"mbk0":"mbk1",g.x,g.py-hp,m-2);x.restore();pill("나",g.x,g.py-m*1.84-hp,1);};
  for(let i=N;i>=1;i--){if(g.r===N+1&&i===N)me();for(const [a,k,wd,st] of this.at(g,i-1)){x.save();if(i<g.r&&Math.abs(a-g.x)<110)x.globalAlpha=.55;for(const [q,c] of wd?[[-40,k],[40,(k+2)%6]]:[[0,k]]){x.fillStyle="rgba(20,24,40,.18)";x.beginPath();x.ellipse(a+q,Y[i],42,12,0,0,TAU);x.fill();const s=st||g.fz>0?0:Math.sin(T()*7+(a+q)*.02);spr("cb"+c,a+q,Y[i]-Math.abs(s)*7,m,{rot:s*.05});}x.restore();if(g.fz>0){if(k%2)tag("차렷!",a,Y[i]-m*1.95,"#ffe066",22);}else if(st)tag("멈칫",a,Y[i]-m*1.95,"#fff",22);}if(g.r===i)me();}if(g.r===0)me();
  if(f>.6)tag("문이 닫힙니다!",1040,60,Math.floor(T()*6)%2?RD:"#fff",34);lives(3-g.hit,3,150);whis(g);box(this,g.r/(N+1),"#4fb6ff","문까지 "+(N+1-g.r)+"줄");clock(1-f);},
 res(ok){if(ok){joy(430);spr("db1",880,650,280);bub("언제 지나갔지…?",880,90,{z:28});}else{x.drawImage(IM.crowd,250,60,780,780*IM.crowd.naturalHeight/IM.crowd.naturalWidth);spr("pw",640,640,300,{sx:1.5,sy:.72});t("찌부…",980,210,60,"#fff",{st:11});}}},

/* 8. 가방 줄넘기 */
rope:{re:1,name:"가방 줄넘기",who:"백팩 승객",say:"통화하며 빙글빙글 돈다. 가방도 같이 돈다",cmd:"넘고 숙여라!",keys:[kW,{t:"낮으면 뛰기"},kS,{t:"높으면 숙이기"}],N:14,
 SAY:{t:"통화하다 자꾸 돌아선다. 돌아서는 척도 한다",s:"가방끈이 흘러내린다. 끝까지 봐야 한다",b:"멈췄다가 세 번 몰아친다. 차례를 미리 볼 것"},
 start(g){g.N=lv(g,[11,14,16]);g.wx=lv(g,[4.8,5.9,6.5]);g.a=Math.PI;g.w=lv(g,[2.9,3.3,3.6]);g.d=1;g.n=0;g.hit=0;g.jy=0;g.jv=0;g.on=1;g.inv=0;g.B=[{o:0,h:0,y:0}];g.st=0;g.say="";const P=g.P=pat(g,"rope",[["통화하다 휙 돌아서기","t"],["끈이 흘러내리는 가방","s"],["멈췄다 몰아치기","b"]]);this.say=this.SAY[P];
  g.H=[];for(let i=0;i<g.N+4;i++)g.H.push(i>1&&g.H[i-1]===g.H[i-2]&&Math.random()<.7?1-g.H[i-1]:Math.random()<.5?0:1);g.tn=2;g.tb=1;g.pd=0;g.bs=0;g.ps=null;if(P==="b"){g.st=1.2;g.say="이따 전화할게~";}},
 key(g,c){if(c==="KeyW"&&g.on&&!K.KeyS){g.jv=860;g.on=0;SFX.step();}},
 ang(g,b){return ((g.a+b.o)%TAU+TAU)%TAU;},
 rem(g,b){const a=this.ang(g,b);return g.d>0?TAU-a:a;},   // 나에게 올 때까지 남은 각도
 tick(g,dt){g.inv-=dt;if(!g.on){g.jv-=2900*dt;g.jy+=g.jv*dt;if(g.jy<=0){g.jy=0;g.on=1;}}g.dk=!!K.KeyS&&g.on;for(const b of g.B)b.y+=(b.h-b.y)*Math.min(1,dt*15);
  if(g.st>0){g.st-=dt;if(g.pd&&g.st<.35){if(g.pd===g.d)g.say="아, 아니에요~";else{g.d=g.pd;g.say="네? 어디라고요?";for(const b of g.B)if(this.rem(g,b)<=Math.PI)b.go=1;}g.pd=0;g.sy=1.1;SFX.pop();}if(g.st<=0&&!(g.sy>0))g.say="";return;}
  const wv=g.P==="b"?Math.min(g.wx,g.w*1.25):g.w,da=wv*g.d*dt;for(const b of g.B){const o=this.ang(g,b),n=o+da;const cr=(v)=>da>0?(o<=v&&n>v)||(o<=v+TAU&&n>v+TAU):(o>=v&&n<v)||(o>=v-TAU&&n<v-TAU);if(cr(Math.PI)){const h2=g.H[Math.min(g.H.length-1,g.n+g.B.filter(e=>e!==b&&e.go).length)];b.go=1;b.sw=g.P==="s"&&g.n>0&&Math.random()<lv(g,[.4,.5,.55]);b.h=b.sw?1-h2:h2;}
   if(b.sw&&this.rem(g,b)/wv<Math.min(lv(g,[.7,.56,.5]),.85*Math.PI/wv)){b.sw=0;b.h=1-b.h;pop(b.h?"으쌰!":"스르륵~",530,150,"#fff",40);SFX.tick();}
   if(cr(0)&&b.go){b.go=0;const ok=b.h?g.dk:g.jy>46;g.n++;if(ok){pop(b.h?"휙!":"폴짝!",870,b.h?190:470,GR,44);SFX.pop();}else if(g.inv<=0){g.hit++;g.inv=.5;SFX.bang();Sh(.35);pop("퍽! 체력 -9",870,240,RD,48);if(g.hit>=3)return end(0,"가방에 떡이 됐다!",bad("체력 -27"),"그제야 알아채고 사과한다");}g.w=Math.min(g.wx,g.w+lv(g,[.16,.2,.22]));if(g.P==="b"&&g.n%3===0)g.ps=b;
    if(g.n>=g.N)return end(1,"가방 줄넘기 "+g.N+"번!",P10,"옆 승객들이 박수를 친다");
    if(g.lv!==1&&g.n===7&&g.B.length===1){g.B.push({o:Math.PI,h:0,y:0,go:0});g.w=lv(g,[3.4,3.7,4]);g.say="친구 가방도 내가 들었어~";g.sy=2;}}}
  g.a+=da;const s0=Math.sin(this.ang(g,g.B[0]));if(g.P==="t"&&g.n>=g.tn&&Math.abs(s0)>.92&&s0<0===!!g.tb){g.pd=g.n>2&&Math.random()<.28?g.d:-g.d;g.st=.75;g.say="어? 여보세요?!";g.tn=g.n+(Math.random()<.5?2:3);g.tb=Math.random()<.5;SFX.tick();}
  if(g.ps&&Math.sin(this.ang(g,g.ps))>.75){g.ps=null;g.bs=g.n;g.st=lv(g,[1.15,.95,.8]);g.say=pick(["잠깐만요, 메모 좀","네네, 듣고 있어요","그래서요?"]);SFX.tick();}
  if(g.sy>0){g.sy-=dt;if(g.sy<=0)g.say="";}},
 draw(g){bg("bg_aisle",.14);const cx=530,cy=560,a0=this.ang(g,g.B[0]),R1=330,m=252,mx=870;
  const bagAt=b=>{const a=this.ang(g,b),z=Math.sin(a),k=1+.2*z;return {a,z,k,X:cx+Math.cos(a)*R1,Y:cy-(.3+1.28*b.y)*m*(1+.06*z)+z*46,b};},L=g.B.map(bagAt);
  const sh=q=>{x.fillStyle=q.b.h?"rgba(20,24,40,.16)":"rgba(229,72,77,.4)";x.beginPath();x.ellipse(q.X,cy+10+q.z*44,64*q.k,18*q.k,0,0,TAU);x.fill();};
  x.save();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=5;x.setLineDash([16,14]);x.beginPath();x.ellipse(cx,cy+10,R1,44,0,0,TAU);x.stroke();x.restore();for(const q of L)sh(q);
  const dr=q=>{const sx=cx+Math.cos(q.a)*40,sy=cy-1.25*m;for(const [w,c] of[[15,I],[8,"#d06a1c"]]){x.lineWidth=w;x.strokeStyle=c;x.lineCap="round";x.beginPath();x.moveTo(sx,sy);x.quadraticCurveTo((sx+q.X)/2,(sy+q.Y)/2-40,q.X,q.Y-30);x.stroke();}x.save();x.translate(q.X,q.Y);x.scale(q.k*.56,q.k*.56);x.rotate(-Math.sin(q.a)*.25*g.d+(q.b.sw?Math.sin(T()*38)*.22:0));x.fillStyle=q.b===g.B[0]?"#ef8a34":"#6a8fe0";x.strokeStyle=I;x.lineWidth=11;x.lineJoin="round";rr(-96,-104,192,208,42);x.fill();x.stroke();x.fillStyle=q.b===g.B[0]?"#d06a1c":"#4669b8";rr(-66,-6,132,84,20);x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.arc(0,-50,13,0,TAU);x.fill();x.restore();};
  const back=L.filter(q=>q.z<0),front=L.filter(q=>q.z>=0);back.forEach(dr);const f=Math.cos(a0),zz=Math.sin(a0),n=Math.abs(f)>.75?"wbs":zz>0?"wbk":"wbf";spr(g.st>0?"wbo":n,cx,cy,m,{flip:n==="wbs"&&f>0});pill("백팩 승객",cx,92);if(g.say)bub(g.say,cx-210,190,{z:26,d:70,dx:30});else tag("빙글빙글",cx-190,250+Math.sin(T()*6)*8,"#fff",26);
  const me=()=>{x.save();if(g.inv>0&&Math.floor(T()*16)%2)x.globalAlpha=.5;x.fillStyle="rgba(20,24,40,.25)";x.beginPath();x.ellipse(mx,cy+12,60,15,0,0,TAU);x.fill();spr(g.dk?"mduck":g.on?"ms":"mjump",mx,cy+10-g.jy,m,{flip:1});x.restore();pill("나",mx,g.dk?cy-1.2*m:cy-1.86*m-g.jy,1);};
  me();front.forEach(dr);
  for(const q of L){const u=g.d>0?(TAU-q.a)/Math.PI:q.a/Math.PI;if(u<1&&u>0&&q.b.go&&q.b.sw)key("?",mx+130,cy-1*m,0,34);else if(u<1&&u>0&&q.b.go&&g.n<6)key(q.b.h?"S":"W",mx+130,q.b.h?cy-1.7*m:cy-60,(q.b.h?K.KeyS:K.KeyW),34);}
  if(g.P==="t"&&(g.st>0?!g.pd:g.sy>0)&&g.say[0]!=="친")arrow(cx,cy-84,g.d>0?Math.PI:0,Y,1.5);
  if(g.P==="b"){t("다음 셋",1075,74,24,"#fff",{st:7,w:900});for(let i=0;i<3&&g.bs+i<g.N;i++){const n=g.bs+i,X=1010+i*66,nx=n===g.n;x.save();x.globalAlpha=n<g.n?.25:1;key(g.H[n]?"S":"W",X-(nx?4:0),nx?92:96,nx,nx?34:28);x.restore();}}
  lives(3-g.hit,3,700,40);box(this,g.n/g.N,"#7be0a4",g.n+" / "+g.N+"번");},
 res(ok){if(ok){joy(420);spr("wbo",860,650,300);bub("어머! 죄송해요, 몰랐어요!",860,110,{z:28});for(let i=0;i<3;i++)tag("짝짝",150+i*60,240+Math.sin(T()*9+i)*14,Y,28);}else{spr("oops",430,650,300,{rot:Math.sin(T()*8)*.06});for(let i=0;i<4;i++)star(430+Math.cos(T()*3+i*1.6)*110,150+Math.sin(T()*3+i*1.6)*36,20);spr("wbo",860,650,300);bub("거기 언제 계셨어요?",860,110,{z:28});}}},

/* 9. 딴 데 보기 */
gaze:{re:1,name:"딴 데 보기",who:"큰 소리 승객",say:"눈이 마주치면 말을 건다",cmd:"눈을 피해라!",keys:[kW,kA,kS,kD,{t:"또는 마우스로 시선 옮기기"}],mouse:1,kit:["선글라스","들키는 속도 절반"],lim:22,N:6,
 TG:[["노선도",0],["광고판",1],["내 폰",2],["창밖 한강",3],["내 신발",4],["비상 버튼",5]],
 SAY:{c:"졸졸 따라오다 와락 달려든다",m:"사라졌다가 엉뚱한 데서 불쑥 나온다",k:"볼 것 앞을 막아선다. 달려들게 하고 돌아갈 것"},
 start(g){g.N=lv(g,[5,6,7]);g.vk=lv(g,[.8,1,1.1,1.19]);g.two=lv(g,[99,3,2]);g.x=640;g.y=560;g.n=0;g.m=0;const P=g.P=pat(g,"gaze",[["졸졸 따라오다 와락","c"],["불쑥불쑥 두더지","m"],["골키퍼처럼 막아서기","k"]]);this.say=this.SAY[P];g.F=[{x:640,y:-60,vx:0,vy:0,n:"ldh",s:.9,st:0,w:P==="m"?.5:P==="k"?.8:2,ph:0,up:0}];g.px=M.x;g.py=M.y;this.next(g);},
 /* 두더지: 숨음 → 나올 자리가 흔들림 → 불쑥. 볼 것 위와 내 눈 자리에 번갈아 */
 mole(g,f,dt){f.w-=dt;f.vx=f.vy=0;f.up=cl(f.up+(f.ph===2?dt*8:-dt*8),0,1);if(f.ph===0&&f.w<=0){f.tg=!f.tg;const at=q=>q?[g.o.x+rnd(-40,40),g.o.y+rnd(-30,30)]:[g.x,g.y];let p=at(f.tg);const o=g.F.find(e=>e!==f&&e.ph);if(o&&Math.hypot(o.x-p[0],o.y-p[1])<200){f.tg=!f.tg;p=at(f.tg);}f.x=cl(p[0],120,1160);f.y=cl(p[1],100,500);f.ph=1;f.w=.8/g.vk;SFX.tick();}
  else if(f.ph===1&&f.w<=0){f.ph=2;f.w=rnd(1.2,1.7);f.say=pick(["까꿍!","여기지~","찾았다!","어딜 봐요?"]);SFX.pop();}
  else if(f.ph===2){const l=Math.hypot(g.x-f.x,g.y-f.y)||1,sp=(90+g.n*10)*g.vk;f.vx=(g.x-f.x)/l*sp;f.vy=(g.y-f.y)/l*sp;f.x+=f.vx*dt;f.y=Math.min(520,f.y+f.vy*dt);if(f.w<=0){f.ph=0;f.w=rnd(.45,.8)/g.vk;f.say="";}}
  f.near=f.ph===2&&Math.hypot(f.x-g.x,f.y-g.y)<132;return f.near;},
 next(g){let a,b,i=0;do{a=rnd(170,1110);b=rnd(120,520);}while(++i<60&&(Math.hypot(a-g.x,b-g.y)<(g.P==="k"?430:330)||g.F.some(f=>Math.hypot(a-f.x,b-f.y)<230)));let k;do k=Math.random()*6|0;while(g.o&&g.o.k===k);g.o={x:a,y:b,k,f:0};},key(){},
 tick(g,dt){const a=ax(),b=ay(),q=Math.hypot(a,b)||1;if(Math.hypot(M.x-g.px,M.y-g.py)>2)g.mm=.6;g.px=M.x;g.py=M.y;if(a||b){g.x+=a/q*520*dt;g.y+=b/q*520*dt;}else if((g.mm=(g.mm||0)-dt)>0){const ex=M.x-g.x,ey=M.y-g.y,l=Math.hypot(ex,ey),s=Math.min(l,760*dt);if(l>1){g.x+=ex/l*s;g.y+=ey/l*s;}}g.x=cl(g.x,90,1190);g.y=cl(g.y,80,560);
  let c=0;g.F.forEach((f,i)=>{if(g.P==="m"){if(this.mole(g,f,dt))c=1;return;}const gk=g.P==="k"&&!i;if(!gk||f.st||Math.hypot(g.x-g.o.x,g.y-g.o.y)<440)f.w-=dt;let sp=(125+g.n*12)*g.vk*(g.P==="k"?.6:1);if(f.st===0&&f.w<=0){f.st=1;f.w=.5;f.say=pick(["저기요!","이봐요~","나 좀 봐요!","어디 봐요?"]);SFX.tick();}else if(f.st===1&&f.w<=0){f.st=2;f.w=.42;const l=Math.hypot(g.x-f.x,g.y-f.y)||1;f.dx=(g.x-f.x)/l;f.dy=(g.y-f.y)/l;}else if(f.st===2&&f.w<=0){f.st=gk?3:0;f.w=gk?lv(g,[.75,.5,.4]):rnd(1.9,3);f.say=gk?"어이쿠":"";}else if(f.st===3&&f.w<=0){f.st=0;f.w=rnd(.5,.9);f.say="";}
    let vx,vy;if(f.st===2){vx=f.dx*550*g.vk;vy=f.dy*550*g.vk;}else if(f.st===3)vx=vy=0;else if(gk&&!f.st){const l=Math.hypot(g.x-g.o.x,g.y-g.o.y)||1,ex=g.o.x+(g.x-g.o.x)/l*90-f.x,ey=g.o.y+(g.y-g.o.y)/l*90-f.y,e=Math.hypot(ex,ey)||1,v=Math.min(e*7,(e>200?390:270)*g.vk);vx=ex/e*v;vy=ey/e*v;}else{const l=Math.hypot(g.x-f.x,g.y-f.y)||1;if(f.st===1)sp=20;vx=(g.x-f.x)/l*sp;vy=(g.y-f.y)/l*sp;if(g.F.length>1){const o=g.F[1-i],l2=Math.hypot(o.x-f.x,o.y-f.y)||1;if(l2<260){vx-=(o.x-f.x)/l2*170;vy-=(o.y-f.y)/l2*170;}}}
    f.vx+=(vx-f.vx)*Math.min(1,dt*(f.st===2?16:5));f.vy+=(vy-f.vy)*Math.min(1,dt*(f.st===2?16:5));f.x=cl(f.x+f.vx*dt,60,1220);f.y=cl(f.y+f.vy*dt,-60,520);f.near=Math.hypot(f.x-g.x,f.y-g.y)<132;if(f.near)c=1;});
  g.c=c;g.m=cl(g.m+(c?dt/(g.kit?2:1):-dt*.3),0,1);if(c&&!g.wc)SFX.bad();g.wc=c;if(g.m>=1)return end(0,"눈이 딱 마주쳤다!",bad("민폐 +5"),"내릴 때까지 왕년 이야기를 들었다");
  if(Math.hypot(g.o.x-g.x,g.o.y-g.y)<100&&!c){g.o.f+=dt/.42;if(g.o.f>=1){g.n++;pop(pick(["볼만하네","오호~","흠흠"]),g.o.x,g.o.y-60,GR,34);SFX.pop();if(g.n>=g.N)return end(1,"끝까지 눈을 피했다!",P10,"다른 승객에게 말을 걸러 갔다");this.next(g);if(g.n===g.two)g.F.push({x:g.x>640?-40:1320,y:120,vx:0,vy:0,n:"frh",st:0,w:1.4,ph:0,up:0});}}else g.o.f=Math.max(0,g.o.f-dt*.8);
  if(g.t>this.lim)return end(0,"딴청이 어색했다!",bad("민폐 +5"),"볼 것을 다 못 봤다");},
 draw(g){bg("bg_aisle");const D=EY.getContext("2d");D.globalCompositeOperation="source-over";D.clearRect(0,0,W,H);D.fillStyle="rgba(10,14,26,.72)";D.fillRect(0,0,W,H);D.globalCompositeOperation="destination-out";const gr=D.createRadialGradient(g.x,g.y,70,g.x,g.y,165);gr.addColorStop(0,"#000");gr.addColorStop(.8,"rgba(0,0,0,.9)");gr.addColorStop(1,"rgba(0,0,0,0)");D.fillStyle=gr;D.beginPath();D.arc(g.x,g.y,168,0,TAU);D.fill();thing(g.o.x,g.o.y,g.o.k,this.TG[g.o.k][0],g.o.f);x.drawImage(EY,0,0);
  x.save();x.globalAlpha=.75;x.lineWidth=6;x.strokeStyle="#fff";x.setLineDash([12,10]);x.beginPath();x.arc(g.o.x,g.o.y,98+Math.sin(T()*6)*5,0,TAU);x.stroke();x.restore();if(g.o.f>0){x.lineWidth=12;x.strokeStyle=GR;x.beginPath();x.arc(g.o.x,g.o.y,98,-Math.PI/2,-Math.PI/2+TAU*cl(g.o.f,0,1));x.stroke();}tag(this.TG[g.o.k][0],g.o.x,g.o.y+96,Y,26);
  for(const f of g.F){if(g.P==="m"){if(f.ph===1){const q=Math.sin(T()*46)*5;x.save();x.lineWidth=7;x.setLineDash([16,12]);x.strokeStyle=R;x.fillStyle="rgba(229,72,77,.2)";x.beginPath();x.arc(f.x,f.y,120,0,TAU);x.fill();x.stroke();x.restore();cloud(f.x+q,f.y+46,34,.85,"#e9e4d8");tag("들썩",f.x+q,f.y+4,"#fff",40);continue;}if(f.up<=.02)continue;}
   const s=SP[f.n+0],op=f.st>0||f.near||f.ph===2,k=.62*(g.P==="m"?ez(f.up):1),j=f.st===1?Math.sin(T()*50)*5:0,im=IM[f.n+(op?1:0)];if(im.naturalWidth){x.save();x.translate(f.x+j,f.y);x.rotate(cl(f.vx/2600,-.2,.2));const w=im.naturalWidth*k,h2=im.naturalHeight*k;x.drawImage(im,-w/2,-h2*.46,w,h2);x.restore();}if(f.say&&(f.st||f.ph===2))bub(f.say,cl(f.x,150,1130),Math.max(56,f.y-150),{z:28});}
  for(const d of[-1,1]){x.fillStyle="#fff";x.strokeStyle=I;x.lineWidth=5;x.beginPath();x.ellipse(g.x+d*24,g.y,18,24,0,0,TAU);x.fill();x.stroke();const q=g.F[0],l=Math.hypot(g.o.x-g.x,g.o.y-g.y)||1;x.fillStyle=I;x.beginPath();x.arc(g.x+d*24+(g.o.x-g.x)/l*8,g.y+(g.o.y-g.y)/l*10,9,0,TAU);x.fill();if(g.kit){x.fillStyle="rgba(20,24,30,.85)";rr(g.x+d*24-24,g.y-22,48,36,12);x.fill();}}pill("내 눈",g.x,g.y-34,1);
  if(g.m>0){x.save();x.globalAlpha=g.c?1:.8;x.fillStyle="#3a4766";rr(440,24,400,26,13);x.fill();x.fillStyle=R;rr(440,24,Math.max(26,400*g.m),26,13);x.fill();x.restore();tag("눈 마주침",640,82,g.c?RD:"#fff",26);}
  box(this,g.n/g.N,"#7be0a4","본 것 "+g.n+" / "+g.N);clock(1-g.t/this.lim);},
 res(ok){if(ok){spr("ms",380,650,300,{flip:1});tag("휘~ ♪",300,170+Math.sin(T()*6)*8,"#fff",40);spr("ld1",870,650,300,{flip:1});bub("거참, 사람들이 정이 없어!",870,110,{z:26});}else{spr("oops",400,650,300);spr("ld0",820,650,340);spr("ld2",1080,650,300);bub("내가 왕년에 말이야!!!",830,80,{z:34});}}},

/* 10. 엉덩이 스모 */
sumo:{re:1,name:"엉덩이 스모",who:"맞수",say:"빈자리 하나에 엉덩이 둘",cmd:"밀어내라!",keys:[kA,kD,{t:"번갈아 밀기"},kW,{t:"돌진하면 들기"}],lim:13,
 SAY:{h:"힘을 모아 한 번에 크게 부딪친다",r:"두세 번 연달아 부딪친다",p:"밀다가 쏙 뺀다. 빼는 동안은 손을 뗄 것"},
 start(g){g.dr=lv(g,[.22,.3,.36]);g.fk=lv(g,[0,.34,.45]);g.wk=lv(g,[1.25,1,.88]);g.p=0;g.v=0;g.l=0;g.st="push";g.s=0;g.w=1.3;g.lf=0;g.cd=0;g.k=0;g.sq=0;g.last=null;g.j=0;g.cb=0;g.np=0;const P=g.P=pat(g,"sumo",[["힘 모아 한 방","h"],["따닥따닥 연타","r"],["밀다가 쏙 빼기","p"]]);this.say=this.SAY[P];},
 key(g,c){if(c==="KeyW"){if(g.cd<=0&&g.lf<=0){g.lf=.5;g.cd=g.P==="r"?.62:.95;SFX.pop();}return;}if(c!=="KeyA"&&c!=="KeyD")return;
  if(g.st==="gone"){if(g.s>lv(g,[.35,.25,.2])){g.st="hit";g.s=0;g.sl=0;g.j=1;g.v=0;g.p-=.28;pop("휘청~!",640,300,RD,70);SFX.bang();Sh(.35);}return;}
  if(c===g.last||g.lf>0)return;g.last=c;g.v+=.21;g.sq=.12;SFX.step();},
 tick(g,dt){g.s+=dt;g.lf-=dt;g.cd-=dt;g.sq-=dt;g.v*=Math.pow(.03,dt);g.p+=(g.v-(g.dr+.028*g.t))*dt*(g.lf>0||g.st==="gone"?0:1);g.j*=Math.pow(.02,dt);
  /* 쏙 빼기: 움츠림(shr) → 빠짐(gone). 빠진 동안 밀면 휘청 */
  if(g.st==="push"&&g.s>g.w&&g.P==="p"&&(!g.k||Math.random()<.65)){g.st="shr";g.s=0;g.fq=g.k>1&&Math.random()<g.fk;g.L=Math.max(.5,.8-.06*g.k++)*g.wk;g.np++;SFX.tick();}
  else if(g.st==="shr"&&g.s>g.L){g.s=0;if(g.fq){g.st="push";g.w=rnd(.4,.8);pop("빼는 척~",890,220,"#fff",32);}else{g.st="gone";g.v=0;SFX.pop();}}
  else if(g.st==="gone"&&g.s>.8){g.st="hit";g.s=0;g.sl=1;g.p+=.42;pop("엉덩방아!",900,250,GR,56);SFX.bang();}
  else if(g.st==="push"&&g.s>g.w&&g.P==="r"){g.st="warn";g.s=0;g.cb=g.k>1&&Math.random()<.6?3:2;g.c0=g.cb;g.L=Math.max(.52,.85-.07*g.k++)*g.wk;SFX.tick();}
  else if(g.st==="push"&&g.s>g.w){g.st=g.k>1&&Math.random()<g.fk?"fake":"warn";g.s=0;g.L=Math.max(.52,.85-.07*g.k++)*g.wk;SFX.tick();}
  else if(g.st==="fake"&&g.s>g.L*.8){g.st="push";g.s=0;g.w=rnd(.4,.8);pop("후~ 힘들다",890,220,"#fff",32);}
  else if(g.st==="warn"&&g.s>g.L){g.st="hit";g.s=0;g.cb--;if(g.lf>0){g.p+=g.P==="r"?.21:.42;g.sl=1;pop("미끌~!",900,250,GR,60);SFX.pop();}else{g.p-=g.P==="r"?.2:.44;g.sl=0;g.j=1;pop("쿵!!",640,300,RD,76);SFX.bang();Sh(.45);}g.v=0;}
  /* 연타: 0.2초 뒤에 바로 다음 것. 마지막은 한 박자 늦게 오기도 */
  else if(g.st==="hit"&&g.cb>0&&g.s>.2){g.st="warn";g.s=0;g.L=.78*g.wk*(g.cb===1&&Math.random()<g.fk?1.5:1)-.2;SFX.tick();}
  else if(g.st==="hit"&&g.s>.45){g.st="push";g.s=0;g.w=rnd(.9,1.6);}
  if(g.p>=1)return end(1,"엉덩이로 이겼다!",P5,"맞수가 통로로 굴러떨어졌다");if(g.p<=-1)return end(0,"튕겨 나갔다!",[],"맞수가 앉았다");if(g.t>this.lim)return g.p>0?end(1,"판정승!",P5,"조금 더 차지했다"):end(0,"판정패!",[],"맞수가 앉았다");},
 draw(g){bg("bg_aisle",.3);const m=300,c=640+g.p*250,w=g.st==="warn"||g.st==="fake",sh=g.st==="shr",gn=g.st==="gone",ch=w||sh?cl(g.s/g.L,0,1):0,by=470,lf=g.lf>0?Math.sin(cl(g.lf/.5,0,1)*Math.PI)*70:0,hit=g.st==="hit"&&g.s<.3,ox=c+128+(w?ch*46:sh?ch*26:gn?26+190*ez(g.s/.15):0)+(hit?(g.sl?-150*Math.sin(g.s/.3*Math.PI):-60*Math.sin(g.s/.3*Math.PI)):0),mx=c-128-(g.j*60);
  x.fillStyle="#5d9bd8";x.strokeStyle=I;x.lineWidth=8;const seat=()=>{rr(290,by+48,700,104,16);x.fillStyle="#5d9bd8";x.fill();x.stroke();rr(278,by+26,724,54,22);x.fillStyle="#a5d8ff";x.fill();x.stroke();};
  const up=(n,a,l,r,j)=>{x.save();x.beginPath();x.rect(0,0,W,by+30-l);x.clip();spr(n,a+(j||0),by+.42*m-l,m,{rot:r});x.restore();};
  up("sbo",ox,0,w?.1:gn?.34:sh?-.1:hit?-.2:Math.sin(T()*8)*.02,w?Math.sin(T()*50)*5:0);up("sbm",mx,lf,g.sq>0?.07:-.02);
  bum(ox,by+6,96*(sh?1-ch*.2:1+ch*.34),"#4a3f5c",hit?.6:0);bum(mx,by+6-lf,96,"#3a4a63",g.sq>0?.5:0);seat();bum(ox,by+6,96*(sh?1-ch*.2:1+ch*.34),"#4a3f5c",hit?.6:0);bum(mx,by+6-lf,96,"#3a4a63",g.sq>0?.5:0);
  if(lf>8){tag("읏차",mx-120,by-60-lf,"#fff",30);}if(g.sq>0)tag("끙!",mx-120,by-200,"#fff",40);pill("나",mx,86-lf,1);pill("맞수",ox,86);
  if(w){tag("흐읍…!",ox+60,150,Y,44);x.save();x.lineWidth=12;x.strokeStyle=ch>.55?R:Y;x.beginPath();x.arc(ox,by,140,-Math.PI/2,-Math.PI/2+TAU*ch);x.stroke();x.restore();if(g.k<3&&g.st==="warn")key("W",mx-30,by-250+Math.sin(T()*20)*5,g.lf>0,34);}
  if(w&&g.P==="r")for(let i=0;i<g.c0;i++){x.fillStyle=i<g.c0-g.cb?"#4a5264":R;x.strokeStyle=I;x.lineWidth=5;x.beginPath();x.arc(ox+168,190+i*42,15,0,TAU);x.fill();x.stroke();}
  if(sh){tag("스윽…",ox+60,150,"#4fd1ff",44);x.save();x.lineWidth=12;x.strokeStyle="#4fd1ff";x.beginPath();x.arc(ox,by,140,-Math.PI/2,-Math.PI/2+TAU*ch);x.stroke();x.restore();}
  if(gn)tag("쏙!",ox,150,"#4fd1ff",60);if((sh||gn)&&(gn||g.np<3))tag("손 떼!",mx-30,by-250+Math.sin(T()*20)*5,gn?RD:"#fff",gn?56:40);
  const a=290,ww=700;x.save();rr(a,by+92,ww,26,13);x.clip();x.fillStyle="#d93a7c";x.fillRect(a,by+92,ww,26);x.fillStyle="#2f6fdb";x.fillRect(a,by+92,ww*(g.p+1)/2,26);x.restore();
  box({name:this.name,keys:this.keys},1-g.t/this.lim,Y,"남은 시간");},
 res(ok){if(ok){spr("cheer",430,650,300,{sy:1+Math.sin(T()*14)*.03});spr("roll"+(Math.floor(T()*9)%8),880,440,300);bub("내 엉덩이가아~!",900,170,{z:30});}else{spr("oops",380,650,300,{rot:-.5});x.save();x.fillStyle="#a5d8ff";x.strokeStyle=I;x.lineWidth=8;rr(700,540,360,90,24);x.fill();x.stroke();x.restore();spr("sbo",880,690,340);bum(880,540,130,"#4a3f5c",.3);bub("여기가 명당이네~",880,100,{z:28});}}}
});
/* ---------- 소품 ---------- */
const EY=document.createElement("canvas");EY.width=W;EY.height=H;
function bowl(a,b,sl){x.save();x.translate(a,b);x.lineJoin="round";x.fillStyle="#e5484d";x.strokeStyle=I;x.lineWidth=6;x.beginPath();x.moveTo(-58,-6);x.lineTo(58,-6);x.lineTo(40,52);x.lineTo(-40,52);x.closePath();x.fill();x.stroke();x.fillStyle="#fff";x.font="900 24px sans-serif";x.textAlign="center";x.fillText("컵라면",0,34);x.fillStyle="#d8621e";x.beginPath();x.ellipse(0,-8,58,15,0,0,TAU);x.fill();x.stroke();for(let i=0;i<3;i++)cloud(-30+i*30+Math.sin(T()*3+i)*8,-46-((T()*40+i*20)%40),9,.6);x.restore();}
function umb(a,b){x.save();x.translate(a,b);x.strokeStyle=I;x.lineWidth=9;x.beginPath();x.moveTo(0,0);x.lineTo(0,96);x.stroke();x.fillStyle="#2fb36a";x.lineWidth=6;x.beginPath();x.moveTo(-96,6);x.quadraticCurveTo(-80,-76,0,-80);x.quadraticCurveTo(80,-76,96,6);x.quadraticCurveTo(64,-14,32,6);x.quadraticCurveTo(0,-14,-32,6);x.quadraticCurveTo(-64,-14,-96,6);x.fill();x.stroke();x.restore();}
function thing(a,b,k,n){x.save();x.translate(a,b);x.lineJoin="round";x.strokeStyle=I;x.lineWidth=6;if(k===0||k===1||k===3){x.fillStyle=["#fff","#ffd9e6","","#bfe6ff"][k];rr(-84,-54,168,108,10);x.fill();x.stroke();if(k===0){x.strokeStyle="#2fb36a";x.lineWidth=13;x.beginPath();x.ellipse(0,0,54,30,0,0,TAU);x.stroke();for(let i=0;i<8;i++){x.fillStyle="#fff";x.beginPath();x.arc(Math.cos(i*TAU/8)*54,Math.sin(i*TAU/8)*30,7,0,TAU);x.fill();x.lineWidth=3;x.strokeStyle=I;x.stroke();}}else if(k===1){t("월요병엔",0,-8,30,"#c02a5c",{w:900});t("착석",0,34,40,"#c02a5c",{w:900});}else{x.fillStyle="#4a90d9";x.fillRect(-81,10,162,41);x.fillStyle="#8fa0bd";for(const [q,w2,h2] of[[-66,26,40],[-30,20,62],[2,34,34],[48,22,52]])x.fillRect(q,10-h2,w2,h2);}}
 else if(k===2){x.fillStyle="#15151c";rr(-38,-66,76,132,14);x.fill();x.stroke();x.fillStyle="#9fd8ff";x.fillRect(-29,-54,58,100);t("ㅋㅋ",0,4,28,I,{w:900});}
 else if(k===4){for(const d of[-1,1]){x.fillStyle="#5a3d2b";x.beginPath();x.ellipse(d*38,8,30,52,d*.12,0,TAU);x.fill();x.stroke();x.fillStyle="#fff";x.fillRect(d*38-14,-14,28,6);x.fillRect(d*38-14,0,28,6);}}
 else{x.fillStyle="#fff";rr(-50,-60,100,120,14);x.fill();x.stroke();x.fillStyle="#e5484d";x.beginPath();x.arc(0,-4,32,0,TAU);x.fill();x.stroke();t("비상",0,50,20,I,{w:900});}x.restore();}
})();
