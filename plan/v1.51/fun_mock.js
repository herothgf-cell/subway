/* v1.51 미니게임 모음(10 문서)의 해 보기. 그림은 모두 게임의 캐릭터와 차 안을 그대로 찍은 것(img/fun/) */
(()=>{
"use strict";
const cv=document.getElementById("fc"),x=cv.getContext("2d"),W=1280,H=720;
const SP=/*META*/{"roll0":[138,142,211],"roll1":[137,151,211],"roll2":[137,156,211],"roll3":[132,151,211],"roll4":[128,151,211],"roll5":[130,147,211],"roll6":[127,143,211],"roll7":[139,143,211],"floorup":[154,555,289],"push0":[114,371,249],"push1":[134,371,249],"vend0":[95,637,346],"vend1":[97,625,346],"vend2":[163,637,346],"nap":[100,575,383,153,116],"wake":[185,577,383],"eld0":[191,518,349],"eld1":[218,499,349],"eld2":[118,529,340],"eld3":[91,547,349],"eat0":[115,611,383],"eat1":[115,613,383],"eatlook":[115,611,383],"eatmad":[195,608,383],"innocent":[103,577,383],"bite":[80,544,383],"caught":[137,577,383],"pw":[96,567,303],"pd":[82,564,303],"pa":[261,563,303],"ps":[105,400,303],"p0":[106,549,303],"cheer":[127,556,303],"sad":[63,525,303],"mic":[82,541,303],"crowd":[566,885,338],"dr0":[128,622,341],"dr1":[108,657,341],"dr2":[147,648,341],"oops":[80,544,303],"ms":[66,549,303],"mduck":[39,400,303],"mpat0":[46,546,303],"mpat1":[50,549,303],"mnose":[76,550,303],"mgasp":[127,546,303],"mn0":[69,550,303],"mn1":[69,543,303],"mn2":[69,550,303],"mn3":[69,549,303],"mwipe0":[66,445,303],"mwipe1":[66,445,303],"mcoat":[39,537,303],"mcl0":[96,550,303],"mcl1":[73,550,303],"mspread":[202,550,303],"mgrab":[163,544,303],"mbal":[188,550,303],"mrun":[178,542,303],"mglare":[103,577,383],"nl0":[107,531,383],"nl1":[107,531,383],"nl2":[108,519,383],"sp0":[112,596,383],"sp1":[112,599,383],"sp2":[106,587,383],"bp0":[186,550,303],"bp1":[111,550,303],"bp2":[167,549,303],"bpq":[136,538,303],"drl":[87,577,303],"sm":[92,591,303],"ld0":[172,548,303],"ld1":[104,548,303],"ld2":[116,547,303],"th0":[116,516,303],"th1":[152,512,303],"th2":[116,516,303],"dn0":[129,495,303],"dn1":[85,491,303],"dn2":[111,544,303],"fa0":[40,549,303],"fb0":[189,549,303],"fa1":[40,549,303],"fb1":[168,549,303],"fa2":[92,550,303],"fb2":[72,549,303],"bk":[171,568,303],"pu0":[105,571,303],"pu1":[161,550,303],"db0":[95,601,303],"db1":[183,594,303],"run":[204,564,303],"lieup":[126,555,303],"lie0":[189,123,217],"lie1":[189,123,217],"face0":[309,2498,1319,102,523,516,523,309,548,309,417],"face1":[309,2498,1319,102,523,516,523,309,548,309,417],"elds":[117,533,340],"sl0b":[83,445,307],"sl0f":[91,415,307],"sl0n":[84,461,307],"sl1n":[95,468,307],"sl1f":[105,437,307],"sl1b":[87,454,307],"sl2f":[83,392,307],"sl2n":[80,429,307],"sl2b":[79,417,307],"sl3n":[85,471,307],"sl3b":[84,454,307],"sl3f":[89,424,307],"sl4n":[88,467,307],"sl4f":[93,421,307],"slmn":[82,460,307],"sl4b":[87,451,307],"slmf":[86,415,307],"slmb":[81,445,307],"mblk0":[119,550,303],"mblk":[101,549,303],"mjump":[77,566,303],"mbk0":[106,549,303],"mrunb":[204,542,303],"mbk1":[106,549,303],"cb0":[117,572,303],"cb1":[98,506,303],"cb2":[100,527,303],"cb3":[104,595,303],"cb4":[106,522,303],"cb5":[105,543,303],"cf0":[145,550,303],"cf1":[146,547,303],"cf2":[137,528,303],"cf3":[139,565,303],"cf4":[135,494,303],"mh0":[104,570,303],"mh1":[155,550,303],"ldh0":[208,1278,714],"ldh1":[208,1278,714],"frh0":[192,1185,714],"frh1":[192,1185,714],"sbm":[138,577,383],"sbo":[146,613,383],"wbs":[60,522,303],"wbk":[137,522,303],"wbf":[103,522,303],"wbo":[102,522,303]}/*END*/;
const I="#1d2320",Y="#F2B705",GR="#7be0a4",RD="#ff8a8d",SK="#ffe9cf";
const FN='"Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
const IM={};let left=0;
const load=n=>{const m=new Image();left++;m.onload=m.onerror=()=>{left--;};m.src="img/fun/"+n;return m;};
for(const k in SP)IM[k]=load(k+".webp");
for(const b of["bg_seatp","bg_floor","bg_aisle","bg_door"])IM[b]=load(b+".jpg");
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
const ez=t=>t<0?0:t>1?1:t*t*(3-2*t),back=t=>{t=cl(t,0,1);const c=2.2;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};
const calm=matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- 소리 ---------- */
let AC=null;const snd=()=>document.getElementById("fsnd").checked;
function beep(f,d,ty,v,f2){if(!snd())return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=ty||"square";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.05,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d);}catch(e){}}
const SFX={tick:()=>beep(520,.05),step:()=>beep(180,.07,"triangle",.09,120),pop:()=>beep(300,.12,"square",.06,900),bang:()=>beep(240,.35,"sawtooth",.08,40),yum:()=>beep(420,.09,"triangle",.1,700),
 ok:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.16,"square",.05),i*90)),bad:()=>[330,262,196].forEach((f,i)=>setTimeout(()=>beep(f,.24,"sawtooth",.05),i*150)),go:()=>beep(880,.18,"square",.06)};

/* ---------- 그리기 ---------- */
const F=(s,w)=>{x.font=(w||800)+" "+s+"px "+FN;};
const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);};
function bg(n,dim){x.drawImage(IM[n],0,0,W,H);if(dim){x.fillStyle="rgba(12,16,24,"+dim+")";x.fillRect(0,0,W,H);}}
/* 그림 하나: 발이 닿는 자리 (px,py), m = 1m가 몇 px인지 */
function spr(n,px,py,m,o){const s=SP[n],im=IM[n];if(!s||!im.naturalWidth)return;o=o||{};const k=m/s[2];x.save();x.translate(px,py);if(o.rot)x.rotate(o.rot);x.scale((o.flip?-1:1)*(o.sx||1),o.sy||1);if(o.a!=null)x.globalAlpha=o.a;x.drawImage(im,-s[0]*k,-s[1]*k,im.naturalWidth*k,im.naturalHeight*k);x.restore();}
function t(s,a,b,z,c,o){o=o||{};F(z,o.w);x.textAlign=o.al||"center";x.lineJoin="round";if(o.st){x.lineWidth=o.st;x.strokeStyle=o.sc||I;x.strokeText(s,a,b);}x.fillStyle=c||"#fff";x.fillText(s,a,b);return x.measureText(s).width;}
function pill(s,a,b,me){F(18);const w=x.measureText(s).width+26;x.fillStyle=me?"#2e6bd6":Y;rr(a-w/2,b-32,w,32,16);x.fill();x.lineWidth=2.5;x.strokeStyle=I;x.stroke();x.fillStyle=me?"#fff":I;x.textAlign="center";x.fillText(s,a,b-10);}
function bub(s,a,b,o){o=o||{};const z=o.z||24;F(z);const w=x.measureText(s).width+34,h=z+24;x.save();x.translate(a,b);if(o.rot)x.rotate(o.rot);x.fillStyle="#fff";x.strokeStyle=I;x.lineWidth=4;rr(-w/2,-h,w,h,18);x.fill();x.stroke();if(!o.nt){const d=o.d||0;x.beginPath();x.moveTo(d-12,-2);x.lineTo(d+(o.dx||0),18);x.lineTo(d+12,-2);x.closePath();x.fill();x.beginPath();x.moveTo(d-12,0);x.lineTo(d+(o.dx||0),18);x.lineTo(d+12,0);x.stroke();}x.fillStyle=o.c||I;x.textAlign="center";x.fillText(s,0,-h/2+z*.35);x.restore();}
function key(k,a,b,on,z){z=z||20;F(z,900);const w=Math.max(z*1.9,x.measureText(k).width+z);if(!on){x.fillStyle="#8b949c";rr(a,b+4,w,z*1.8,8);x.fill();}x.fillStyle=on?Y:"#fff";rr(a,b+(on?4:0),w,z*1.8,8);x.fill();x.fillStyle=I;x.textAlign="center";x.fillText(k,a+w/2,b+(on?4:0)+z*1.25);return w;}
function acts(L,a,b,z){for(const e of L){if(e.k)a+=key(e.k,a,b,held(e.c),z)+8;else{F(z||20);x.textAlign="left";x.fillStyle="#fff";x.fillText(e.t,a,b+(z||20)*1.25);a+=x.measureText(e.t).width+18;}}return a;}
const actW=(L,z)=>{let w=0;for(const e of L){if(e.k){F(z,900);w+=Math.max(z*1.9,x.measureText(e.k).width+z)+8;}else{F(z);w+=x.measureText(e.t).width+18;}}return w-18;};
function bar(a,b,w,h,f,c,b2){x.fillStyle=b2||"#3a4766";rr(a,b,w,h,h/2);x.fill();x.save();rr(a,b,w,h,h/2);x.clip();x.fillStyle=c||"#4fb6ff";x.fillRect(a,b,w*cl(f,0,1),h);x.restore();}
function rays(c1,c2,a){x.save();x.globalAlpha=a==null?1:a;x.translate(W/2,H*.52);x.rotate(calm?0:T*.35);for(let i=0;i<24;i++){x.fillStyle=i%2?c1:c2;x.beginPath();x.moveTo(0,0);x.arc(0,0,900,i/24*TAU,(i+1)/24*TAU);x.fill();}x.restore();}
function cloud(a,b,r,al,c){x.save();x.globalAlpha=al;x.fillStyle=c||"#fff";for(const [dx,dy,k] of[[0,0,1],[-.8,.2,.7],[.8,.15,.75],[.2,-.5,.7]]){x.beginPath();x.arc(a+dx*r,b+dy*r,r*k,0,TAU);x.fill();}x.restore();}
const FX=[];const pop=(s,a,b,c,z)=>FX.push({s,a,b,c:c||"#fff",z:z||44,t:0,r:rnd(-.18,.18)});
function fx(dt){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;if(f.t>.9){FX.splice(i,1);continue;}const k=back(f.t/.18);x.save();x.translate(f.a,f.b-f.t*50);x.rotate(f.r);x.scale(k,k);x.globalAlpha=cl((.9-f.t)/.3,0,1);t(f.s,0,0,f.z,f.c,{st:10,w:900});x.restore();}}
/* 놀이 창: 이름, 키, 막대. 이것 말고는 아무 표시도 없다 */
function box(g,f,c,note){x.fillStyle="rgba(20,26,34,.95)";rr(250,600,780,100,14);x.fill();x.lineWidth=3;x.strokeStyle=Y;x.stroke();t(g.name,276,640,26,Y,{al:"left",w:900});const w=actW(g.keys,20);acts(g.keys,1006-w,612);if(note)t(note,276,682,17,"#c9d2da",{al:"left",w:600});if(f!=null)bar(note?560:276,668,note?446:730,16,f,c);}
function clock(f){x.save();x.translate(1210,70);x.fillStyle="rgba(20,26,34,.95)";x.beginPath();x.arc(0,0,38,0,TAU);x.fill();x.fillStyle=f<.3?"#e5484d":Y;x.beginPath();x.moveTo(0,0);x.arc(0,0,31,-Math.PI/2,-Math.PI/2+TAU*cl(f,0,1));x.closePath();x.fill();x.restore();}

/* ---------- 입력 ---------- */
const K={};const M={x:640,y:360};const held=c=>c&&[].concat(c).some(q=>K[q]);
let S={ph:"idle",g:null,t:0},T=0,shake=0;

/* ---------- 놀이 ---------- */
const kA={k:"A",c:"KeyA"},kD={k:"D",c:"KeyD"},kW={k:"W",c:"KeyW"},kS={k:"S",c:"KeyS"},kE={k:"E",c:"KeyE"},kSp={k:"Space",c:"Space"};
const G={
/* 1. 굴려서 치우기 */
roll:{name:"굴려서 치우기",who:"통로 바닥에 누운 승객",say:"코를 골며 통로를 막고 있다",cmd:"굴려라!",keys:[kA,kD,{t:"번갈아 빨리"}],lim:7,
 start(g){g.x=430;g.v=0;g.last=null;g.idle=0;g.f=0;g.mum=null;g.mt=0;g.turn=0;},
 key(g,c){if(c!=="KeyA"&&c!=="KeyD")return;if(c===g.last)return;g.last=c;g.v=Math.min(g.v+42,240);g.idle=0;g.f^=1;SFX.step();},
 tick(g,dt){g.idle+=dt;g.v*=Math.pow(g.idle>.3?.02:.12,dt);const o=g.x;g.x+=g.v*dt-(g.idle>.45?26*dt:0);g.x=Math.max(430,g.x);const n=Math.floor((g.x-430)/105);if(n>g.turn){g.turn=n;pop(pick(["데굴","데구르르","데굴!"]),g.x+rnd(40,130),590-(g.x-430)*.12,"#fff",38);if(n%2===1){g.mum=pick(["음냐…","5분만…","엄마…","여기 우리 집인데…"]);g.mt=1.1;}}g.mt-=dt;
  if(g.x>=1010){g.x=1010;return end(1,"구석으로 치웠다!",[["+5P",Y]],"길이 뚫렸다");}if(g.t>this.lim)return end(0,"굴리다 깨웠다!",[["민폐 +12","#e5484d"],["체력 -6","#e5484d"]],"일어나 취객으로 붙는다");},
 draw(g){bg("bg_floor");x.save();x.setLineDash([14,10]);x.lineWidth=6;x.strokeStyle=Y;x.fillStyle="rgba(242,183,5,.25)";x.beginPath();x.moveTo(870,372);x.lineTo(1090,372);x.lineTo(1165,520);x.lineTo(920,520);x.closePath();x.fill();x.stroke();x.restore();t("구석",985,362,28,"#fff",{st:8});
  const a=(g.x-430)/26,i=((Math.floor(a)%8)+8)%8,hop=Math.abs(Math.sin(a*Math.PI))*8,f=(g.x-430)/580,px=410+f*580,py=530-f*96,m=262-f*34;
  x.fillStyle="rgba(20,40,34,.22)";x.beginPath();x.ellipse(px-10,py+12,m*.62,m*.3,.5,0,TAU);x.fill();cloud(px-150,py+34,15,g.v>40?.75:0);spr("roll"+i,px,py-hop,m);spr("push"+(g.f||0),px-m*.86,py+m*.38,m);
  pill("나",px-m*.66,py-m*1.16,1);if(g.mt>0)bub(g.mum,px+90,py-m*.62,{d:-70});else if(g.v<30)t("드르렁~",px+40,py-m*.62+Math.sin(T*4)*8,36,"#fff",{st:9});box(this,(g.x-430)/580,"#4fb6ff");clock(1-g.t/this.lim);},
 res(ok){if(ok){spr("cheer",470,640,300,{sy:1+Math.sin(T*14)*.03});spr("roll0",900,420,300);bub("음냐… 편하다…",900,200,{d:-30});}else{spr("floorup",820,650,300,{rot:Math.sin(T*30)*.03});spr("oops",430,650,300);bub("누구야!!",830,120,{z:34});}}},
/* 2. 컵 섞기 */
cups:{name:"컵 섞기",who:"통로 판매",say:"양말을 컵에 넣고 섞는다",cmd:"어디 있게?",keys:[kA,kS,kD,{t:"왼쪽 · 가운데 · 오른쪽"}],lim:99,
 start(g){g.pos=[0,1,2];g.at=pick([0,1,2]);g.st="show";g.s=0;g.n=0;g.sw=null;g.pickd=-1;},
 key(g,c){const i={KeyA:0,KeyS:1,KeyD:2}[c];if(i==null||g.st!=="ask")return;g.pickd=i;g.st="open";g.s=0;SFX.pop();},
 click(g,a){if(g.st==="ask")this.key(g,["KeyA","KeyS","KeyD"][cl(Math.round((a-420)/220),0,2)]);},
 tick(g,dt){g.s+=dt;if(g.st==="show"&&g.s>1.5){g.st="mix";g.s=0;}
  if(g.st==="mix"){if(!g.sw){if(g.n>=7){g.st="ask";g.s=0;SFX.go();return;}const a=pick([[0,1],[1,2],[0,2]]);g.sw={a,d:cl(.46-g.n*.045,.2,.5)};g.s=0;SFX.tick();}else if(g.s>=g.sw.d){const [a,b]=g.sw.a,q=g.pos[a];g.pos[a]=g.pos[b];g.pos[b]=q;g.sw=null;g.n++;}}
  if(g.st==="ask"&&g.s>5){g.pickd=pick([0,1,2].filter(i=>g.pos[i]!==g.at));g.st="open";g.s=0;}
  if(g.st==="open"&&g.s>1.1){const ok=g.pos[g.pickd]===g.at;return ok?end(1,"찾았다!",[["+10P",Y]],"양말은 덤으로 받았다"):end(0,"꽝! 휴지였다",[["체력 -5","#e5484d"]],"밀치고 지나갔다");}},
 cx(g,i){let a=420+i*220,b=0,z=0;if(g.st==="mix"&&g.sw){const [p,q]=g.sw.a,k=ez(g.s/g.sw.d),h=Math.sin(k*Math.PI);if(i===p){a=420+(p+(q-p)*k)*220;b=h*44;z=1;}else if(i===q){a=420+(q+(p-q)*k)*220;b=-h*34;z=-1;}}return [a,b,z];},
 draw(g){bg("bg_seatp",.28);spr(g.st==="open"&&g.s>.35?(g.pos[g.pickd]===g.at?"vend2":"vend1"):"vend0",640,745,330,{rot:Math.sin(T*3)*.03,sy:1+Math.sin(T*6)*.012});
  x.fillStyle="#a8743f";x.strokeStyle=I;x.lineWidth=6;rr(250,470,780,300,14);x.fill();x.stroke();x.fillStyle="#c9945a";rr(250,452,780,46,14);x.fill();x.stroke();
  const L=[0,1,2].map(i=>[i,...this.cx(g,i)]).sort((a,b)=>a[3]-b[3]);
  for(const [i,a,b,z] of L){let up=0;const has=g.pos[i]===g.at;if(g.st==="show")up=has?Math.sin(cl(g.s/1.3,0,1)*Math.PI)*120:0;if(g.st==="open"){up=i===g.pickd?ez(g.s/.3)*130:(g.s>.6&&has?ez((g.s-.6)/.25)*130:0);}
   if(up>4){if(has)sock(a,478);else{t("꽝",a,476,40,"#e5484d",{st:8,sc:"#fff",w:900});}}
   if(g.st==="mix"&&g.sw&&z){arm(z>0?560:720,410,a,400+b);}
   cup(a,484+b,up,z);if(g.st==="mix"&&g.sw&&z)mitt(a,384+b);
   if(g.st==="ask"){const by=Math.sin(T*8+i)*5;key(["A","S","D"][i],a-26,320+by,0,28);}}
  pill("통로 판매",640,58);bub(g.st==="show"?"여기 양말 들어갑니다~":g.st==="mix"?pick2(g,["자, 돌아갑니다~","눈 크게 뜨시고~","빙글빙글~"]):g.st==="ask"?"자, 어디 있게요?":(g.pos[g.pickd]===g.at?"어, 어떻게 아셨지?!":"아이고~ 아쉽네~"),930,190,{d:-110,dx:-30});
  box(this,g.st==="ask"?1-g.s/5:1,Y,g.st==="ask"?"고르기까지":"잘 보기");},
 res(ok){if(ok){spr("cheer",460,650,300,{sy:1+Math.sin(T*14)*.03});spr("vend2",860,650,300);sock(640,330,1.5);}else{spr("sad",440,650,300);spr("vend1",840,650,310,{rot:Math.sin(T*8)*.05});bub("하하하! 다음 분~",860,120,{z:28});}}},
/* 3. 콧방울 불기 */
snot:{name:"콧방울 불기",who:"호통치는 어르신",say:"자는지 얼굴을 들이민다",cmd:"자는 척!",keys:[kSp,{t:"누르면 커지고 떼면 작아짐"}],lim:11,
 start(g){g.r=26;g.ok=0;g.sus=0;g.z=0;},key(){},
 tick(g,dt){g.r+=(K.Space?92:-74)*dt;g.r=Math.max(12,g.r);const c=this.mid(g),w=22;g.inn=Math.abs(g.r-c)<w;if(g.t>.6){if(g.inn){g.ok+=dt;g.sus=Math.max(0,g.sus-dt*.35);}else g.sus+=dt*.42;}
  if(g.r>c+62||g.r>150){SFX.bang();return end(0,"펑! 콧방울이 터졌다",[["민폐 +18","#e5484d"],["체력 -5","#e5484d"]],"눈이 마주쳤다");}
  if(g.sus>=1)return end(0,"자는 척이 들켰다!",[["민폐 +18","#e5484d"],["체력 -5","#e5484d"]],"콧방울이 안 자랐다");
  if(g.ok>=4)return end(1,"코까지 골며 속였다!",[["+10P",Y]],"어르신이 혀를 차며 갔다");},
 mid(g){return 70+Math.sin(g.t*1.15)*24;},
 draw(g){bg("bg_seatp",.1);const by=655,m=330;spr("eld"+(g.sus>.45?1:0),900-g.sus*70,by+20,350);const n=Math.sin(T*2.4)*.02;spr("nap",500,by-28,m,{rot:n});
  const s=SP.nap,k=m/s[2],nx=500+(s[3]-s[0])*k,ny=by-28+(s[4]-s[1])*k,c=this.mid(g);const bx=nx+g.r*.75,byy=ny+g.r*.62;
  x.save();x.lineWidth=16;x.strokeStyle="rgba(123,224,164,.55)";x.beginPath();x.arc(bx,byy,c,0,TAU);x.stroke();x.lineWidth=3;x.strokeStyle="#2fb36a";for(const q of[c-20,c+20]){x.beginPath();x.arc(bx,byy,Math.max(4,q),0,TAU);x.stroke();}
  x.fillStyle="rgba(190,232,255,.72)";x.strokeStyle=g.r>c+34?"#e5484d":I;x.lineWidth=5;const wb=1+Math.sin(T*18)*(g.r>c+30?.05:.012);x.beginPath();x.ellipse(bx,byy,g.r*wb,g.r/wb,0,0,TAU);x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.ellipse(bx-g.r*.35,byy-g.r*.4,g.r*.2,g.r*.12,-.6,0,TAU);x.fill();x.restore();
  t(K.Space?"쿠우우…":"드르렁…",330,250+Math.sin(T*5)*8,36,"#fff",{st:9});pill("나",470,130,1);pill("호통치는 어르신",930,150);bub(g.sus>.6?"수상한데…?":g.inn?"정말 자는 건가…":"흐음…?",930,110,{nt:1});
  box(this,g.ok/4,"#7be0a4","초록 크기로 4초");x.fillStyle="#e5484d";if(g.sus>.05){t("의심",1040,560,20,"#fff",{st:6,al:"right"});bar(1050,546,170,16,g.sus,"#e5484d");}},
 res(ok){if(ok){spr("nap",460,640,320);spr("eld3",880,650,330,{rot:Math.sin(T*6)*.02});bub("젊은 사람이 피곤했구먼… 쯧쯧",850,150,{z:26});t("(찡긋)",500,150,34,"#fff",{st:9});}else{spr("wake",440,640,320,{rot:Math.sin(T*34)*.02});spr("eld2",860,660,360);bub("안 자는구먼!!!",860,120,{z:34});}}},
/* 4. 몰래 한 입 */
bite:{name:"몰래 한 입",who:"음식 먹는 승객",say:"옆자리에서 김밥을 먹는다",cmd:"몰래 먹어라!",keys:[kE,{t:"안 볼 때 한 입"}],lim:12,N:5,
 start(g){g.n=0;g.st="eat";g.s=0;g.d=rnd(1.1,1.7);g.b=0;},
 key(g,c){if(c!=="KeyE"||g.b>0)return;g.b=.34;},
 tick(g,dt){g.s+=dt;if(g.s>g.d){g.s=0;if(g.st==="eat"){g.st="warn";g.d=.42;}else if(g.st==="warn"){if(Math.random()<.22){g.st="eat";g.d=rnd(.5,1);}else{g.st="look";g.d=rnd(.7,1.25);SFX.tick();}}else{g.st="eat";g.d=rnd(.8,1.9);}}
  if(g.b>0){if(g.st==="look")return end(0,"눈이 딱 마주쳤다!",[["체력 -5","#e5484d"]],"국물이 날아왔다");const o=g.b;g.b-=dt;if(o>.17&&g.b<=.17){g.n++;pop(pick(["냠!","쏙!","옴뇸!"]),rnd(560,640),330,Y,50);SFX.yum();if(g.n>=this.N)return end(1,"다섯 개를 몰래 먹었다!",[["+5P",Y]],"아무도 못 봤다");}}
  if(g.t>this.lim)return end(0,"다 못 먹었다!",[],"도시락 뚜껑이 닫혔다");},
 draw(g){bg("bg_seatp",.08);const by=628,m=330,lk=g.st==="look";spr(g.b>0?"bite":"innocent",470,by,m,{rot:g.b>0?.05:0});spr(lk?"eatlook":g.st==="warn"?"eat1":(Math.floor(T*4)%2?"eat0":"eat1"),790,by,m,{sy:g.st==="eat"?1+Math.sin(T*16)*.008:1});
  kimbap(700,by-150,this.N+3-g.n);if(g.b>0)piece(630,by-190-Math.sin(g.b*9)*30,20);
  pill("나",450,170,1);pill("음식 먹는 승객",820,132);if(lk)bub("…?",820,92,{z:32,nt:1});else if(g.st==="warn")bub("음…",820,92,{nt:1});else t("쩝쩝",930,250+Math.sin(T*9)*6,32,"#fff",{st:8});
  if(lk&&!g.b)t("♪~",350,260+Math.sin(T*7)*6,40,"#fff",{st:9});box(this,g.n/this.N,Y,"먹은 김밥 "+g.n+" / "+this.N);clock(1-g.t/this.lim);},
 res(ok){if(ok){spr("cheer",460,650,300,{sy:1+Math.sin(T*14)*.03});spr("eat1",840,640,310);bub("어… 내 김밥이 왜 이거밖에…?",840,130,{z:26});}else if(S.msg[0]==="다"){spr("sad",460,650,300);spr("eat0",840,640,310);bub("잘 먹었습니다~",850,130,{z:28});}else{spr("caught",430,640,310);spr("eatmad",820,640,330,{rot:Math.sin(T*30)*.03});bub("내 김밥!!!",830,110,{z:38});}}},
/* 5. 틈새 자세 */
gap:{name:"틈새 자세",who:"문 앞에서 안 비키는 승객",say:"내릴 문을 막고 섰다",cmd:"틈에 맞춰라!",keys:[kW,{t:"만세"},kA,kD,{t:"기울기"},kS,{t:"쪼그리기"}],lim:99,N:3,
 start(g){g.n=0;g.p="0";g.L=[];let l=null;for(let i=0;i<3;i++){let q;do q=pick(["w","a","d","s"]);while(q===l);g.L.push(q);l=q;}g.w=0;g.d=2.5;g.gone=0;wall(g.L[0]);},
 key(g,c){const p={KeyW:"w",KeyA:"a",KeyD:"d",KeyS:"s"}[c];if(p){if(p!==g.p)SFX.tick();g.p=p;}},
 tick(g,dt){if(g.gone>0){g.gone-=dt;if(g.gone<=0){if(g.n>=this.N)return end(1,"셋 다 빠져나왔다!",[["+5P",Y]],"제때 내렸다");g.w=0;g.d=[2.5,1.95,1.55][g.n];wall(g.L[g.n]);}return;}
  g.w+=dt/g.d;if(g.w>=1){if(g.p===g.L[g.n]){g.n++;g.gone=.5;pop("쏙!",640,250,Y,90);SFX.pop();}else{shake=.5;SFX.bang();return end(0,"퍽! 틈에 걸렸다",[["민폐 +8","#e5484d"],["체력 -3","#e5484d"]],"도착이 늦었다");}}},
 draw(g){bg("bg_aisle",.12);const y0=300,k=g.gone>0?1+(.5-g.gone)*1.6:.16+.84*Math.pow(cl(g.w,0,1),1.9),gy=y0+(662-y0)*k;
  const dw=()=>{x.save();if(g.gone>0)x.globalAlpha=cl(g.gone/.5,0,1);x.translate(640+(g.gone>0?0:Math.sin(T*9)*4),gy);x.scale(k,k);x.drawImage(WL,-WL.width/2,-WL.height+60);x.restore();};
  const j=g.gone>0?1:ez((g.w-.84)/.14),mx=250+390*j,my=690-28*j-Math.sin(j*Math.PI)*70;if(g.gone<=0)dw();spr("p"+g.p,mx,my,270+30*j);if(g.gone>0)dw();if(j<.5)pill("나",mx,my-520,1);
  x.save();for(let i=0;i<3;i++){x.fillStyle=i<g.n?"#2fb36a":"rgba(20,26,34,.85)";x.beginPath();x.arc(590+i*50,50,18,0,TAU);x.fill();x.lineWidth=3;x.strokeStyle="#fff";x.stroke();if(i<g.n)t("✓",590+i*50,59,24,"#fff");}x.restore();
  box({name:this.name,keys:this.keys},g.w,"#4fb6ff");},
 res(ok){if(ok){spr("cheer",640,650,310,{sy:1+Math.sin(T*14)*.03});}else{x.drawImage(IM.crowd,250,60,780,780*IM.crowd.naturalHeight/IM.crowd.naturalWidth);spr("pw",640,640,300,{sx:1.5,sy:.72});t("찌부…",980,210,60,"#fff",{st:11});}}},
/* 6. 볼 눌러 넣기: 부풀어 오르는 곳을 눌러 넣으며 다음 역까지 버틴다 */
puff:{name:"볼 눌러 넣기",who:"토하는 취객",say:"\"우욱…\" 다음 역까지만 버티면 된다",cmd:"틀어막아!",keys:[kA,{t:"왼쪽 볼"},kS,{t:"입"},kD,{t:"오른쪽 볼"}],lim:9,kit:["비닐봉지","새도 되는 수 3 → 5"],
 start(g){g.P=[0,0,0];g.on=[0,0,0];g.h=[0,0,0];g.s=.3;g.n=0;g.m=0;g.l=[];g.last=-1;},
 key(g,c){const i={KeyA:0,KeyS:1,KeyD:2}[c];if(i==null)return;g.h[i]=.2;if(g.on[i]){g.on[i]=0;g.n++;pop(pick(["꾹!","쏙!","꿀꺽!"]),[330,640,950][i],[250,560,250][i],GR,50);SFX.pop();}else{for(let j=0;j<3;j++)if(g.on[j])g.P[j]+=.15;SFX.tick();}},
 click(g,a){this.key(g,a<520?"KeyA":a>760?"KeyD":"KeyS");},
 tick(g,dt){const d=Math.max(.62,1.08-g.t*.05);g.s+=dt;for(let i=0;i<3;i++){g.h[i]=Math.max(0,g.h[i]-dt);if(g.on[i]){g.P[i]+=dt/d;if(g.P[i]>=1){g.on[i]=0;g.P[i]=0;g.m++;shake=.3;SFX.bang();g.l.push({i,t:0});pop("푸웃!",[300,640,980][i],[330,600,330][i],"#fff",58);if(g.m>=(g.kit?5:3))return end(0,"무지개가 쏟아졌다!",[["체력 -12","#e5484d"]],"새 신발이었는데");}}else g.P[i]=Math.max(0,g.P[i]-dt*7);}
  for(const q of g.l)q.t+=dt;if(g.s>Math.max(.36,.8-g.t*.05)&&g.t<this.lim-.7){const F=[0,1,2].filter(i=>!g.on[i]&&i!==g.last);if(F.length){g.s=0;const i=pick(F);g.on[i]=1;g.last=i;SFX.step();}}
  if(g.t>this.lim)return end(1,"다음 역까지 버텼다!",[["+5P",Y]],"문이 열리자마자 뛰어내렸다");},
 draw(g){bg("bg_door",.32);const s=SP.face0,k=1.02,mx=640,my=392,j=Math.max(...g.P),q=Math.sin(T*38)*j*5,hurt=g.l.some(e=>e.t<.45);
  x.save();x.translate(q,0);spr(hurt?"face1":"face0",mx+(s[0]-s[7])*k,my+(s[1]-s[8])*k,s[2]*k);
  const SKN="#fbffd5",SH="#f3f0bf";x.fillStyle=SKN;rr(mx-40,my-62,80,46,18);x.fill();const ly=my-34;
  for(const i of[0,2]){const P=ez(g.P[i])*(g.on[i]?1:.8),d=i?1:-1;if(P<.02)continue;const a=mx+d*(150+P*62),b=my-8,r=62+P*78;x.fillStyle=SH;x.strokeStyle=I;x.lineWidth=8;x.beginPath();x.ellipse(a,b,r*(1+Math.sin(T*30+i)*.02*P),r*.94,0,0,TAU);x.fill();x.stroke();x.fillStyle=SKN;x.beginPath();x.ellipse(a-d*6,b-8,r*.84,r*.76,0,0,TAU);x.fill();x.fillStyle="rgba(255,120,130,"+(.35+.4*P)+")";x.beginPath();x.ellipse(a+d*r*.1,b+r*.1,r*.5,r*.4,0,0,TAU);x.fill();}
  {const P=ez(g.P[1]);if(P<.05){x.strokeStyle=I;x.lineWidth=8;x.lineCap="round";x.beginPath();for(let i=0;i<=8;i++){const a=mx-34+i*8.5,b=ly+Math.sin(i*1.5+T*12)*5;i?x.lineTo(a,b):x.moveTo(a,b);}x.stroke();}else{const r=26+P*66;x.fillStyle="#e98a8f";x.strokeStyle=I;x.lineWidth=8;x.beginPath();x.ellipse(mx,ly+P*44,r,r*.82,0,0,TAU);x.fill();x.stroke();["#ff6b6b","#ffe066","#69db7c","#4dabf7"].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.ellipse(mx,ly+P*44,r*(.62-i*.14),r*(.46-i*.1),0,0,TAU);x.fill();});}}
  x.fillStyle="#8fd3ff";x.strokeStyle=I;x.lineWidth=4;for(const d of[-1,1]){const b=my-250+((T*60+d*30)%70);x.beginPath();x.moveTo(mx+d*196,b-20);x.quadraticCurveTo(mx+d*196+16,b+8,mx+d*196,b+12);x.quadraticCurveTo(mx+d*196-16,b+8,mx+d*196,b-20);x.fill();x.stroke();}
  x.restore();
  for(const e of g.l)if(e.t<.8){const f=ez(e.t/.25),b=my,P=[];for(let i=0;i<=8;i++){const u=i/8*f;P.push(e.i===1?[mx+Math.sin(u*5)*14,b+30+u*260]:[mx+(e.i?1:-1)*(170+u*400),b-10-Math.sin(u*2.4)*110+u*u*170]);}rainbow(P,7,1);}
  const hx=[mx-(g.h[0]>0?212:360),mx,mx+(g.h[2]>0?212:360)],hy=[my-4,g.h[1]>0?my+44:my+176,my-4],SL="#a9cdf5";arm(-60,470,hx[0],hy[0]+10,SL,84);mitt(hx[0],hy[0],1.9);arm(1340,470,hx[2],hy[2]+10,SL,84);mitt(hx[2],hy[2],1.9);if(g.h[1]>0||g.on[1])mitt(mx,hy[1],1.7);
  [["A",0],["S",1],["D",2]].forEach(([n,i])=>{if(g.on[i]&&g.P[i]>.12)key(n,[hx[0]-28,mx+86,hx[2]-28][i],[my-160,my+90,my-160][i]+Math.sin(T*20)*4,0,30);});
  pill("토하는 취객",640,52);box(this,g.t/this.lim,"#4fb6ff","샌 것 "+g.m+" / "+(g.kit?5:3)+"이면 끝");t("다음 역",1000,592,18,"#fff",{st:6,al:"right"});},
 res(ok){if(ok){spr("cheer",400,650,300,{sy:1+Math.sin(T*14)*.03});spr("run",860,640+Math.abs(Math.sin(T*12))*-14,300);bub("살았다…!",880,110,{z:32});}else{rainbow([[300,640],[420,652],[560,640]],14);spr("sad",430,650,300);spr("dr2",860,650,300);bub("개운하다~!",860,120,{z:30});}}},
/* 7. 종점 방송 흉내: 말이 적힌 판이 돌고, 맞는 말에서 멈춘다 */
cast:{name:"종점 방송 흉내",who:"누운 승객",say:"종점인 줄 알면 벌떡 일어난다",cmd:"방송을 흉내 내라!",keys:[kSp,{t:"맞는 말에서 멈추기"}],lim:16,
 Q:[["종점",["냉장고","김치찌개","월요일","우리 집","엄마"],w=>["이번 역은",w+",",w+"역입니다"]],["내려",["누워","춤춰","업어","안아","뛰어"],w=>["모두",w,"주시기 바랍니다"]],["가십시오",["주무십시오","구르십시오","드십시오","씻으십시오","참으십시오"],w=>["안녕히",w,""]]],
 V:[.4,.56,.72],C:["#fff","#ffe066","#bfe3ff","#fff","#ffd0d6","#c9f2d6"],
 start(g){g.i=0;g.bad=0;g.left=this.lim;this.deal(g);},
 deal(g){const [a,b]=this.Q[g.i],o=b.slice().sort(()=>Math.random()-.5);o.splice(Math.random()*6|0,0,a);g.o=o;g.a=Math.random();if(o[this.at(g)]===a)g.a+=.5;g.st="spin";g.s=0;},
 at(g){return ((Math.round(-g.a*6)%6)+6)%6;},
 key(g,c){if(c!=="Space"||g.st!=="spin"||g.s<.25)return;g.w=g.o[this.at(g)];g.ok=g.w===this.Q[g.i][0];g.st="stop";g.s=0;if(g.ok)[523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.2,"sine",.09),i*110));else{g.bad++;shake=.2;SFX.bad();}},
 click(g){this.key(g,"Space");},
 tick(g,dt){g.s+=dt;if(g.st==="spin"){const o=this.at(g);g.a+=this.V[g.i]*dt;if(this.at(g)!==o)SFX.tick();g.left-=dt;if(g.left<=0)return end(0,"방송이 끊겼다!",[],"승객은 그대로 잔다");}
  else if(g.s>1.35){if(g.ok){g.i++;if(g.i>=3)return end(1,"벌떡 일어나 내렸다!",[["+5P",Y]],"2호선은 빙빙 도는데도 믿었다");this.deal(g);}else if(g.bad>=2)return end(0,"가짜인 걸 들켰다!",[["민폐 +12","#e5484d"],["체력 -6","#e5484d"]],"일어나 취객으로 붙는다");else{g.st="spin";g.s=0;}}},
 draw(g){bg("bg_floor",.12);const st=g.st==="stop";spr("mic",190,560,265,{rot:st?Math.sin(T*22)*.02:0});spr("roll"+(g.i+(st&&g.ok?1:0)>1?7:0),1060,452,215,{rot:st&&!g.ok?Math.sin(T*40)*.05:0});pill("나",190,84,1);pill("누운 승객",1070,170);
  t(st?(g.ok?["음…? 종점…?","내려야 되나…","종점?!"][g.i]:"음냐… 뭐라고…?"):["드르렁~","음냐…","으응…?"][g.i],1070,270+Math.sin(T*5)*6,32,"#fff",{st:9});
  const cx=620,cy=282,r=206;x.save();x.translate(cx,cy);x.fillStyle=I;x.beginPath();x.arc(0,0,r+14,0,TAU);x.fill();const n=this.at(g);
  for(let i=0;i<6;i++){x.save();x.rotate((i/6+g.a)*TAU);x.fillStyle=st&&i===n?(g.ok?"#7be0a4":"#ff8a8d"):this.C[i];x.beginPath();x.moveTo(0,0);x.arc(0,0,r,-Math.PI/2-TAU/12,-Math.PI/2+TAU/12);x.closePath();x.fill();x.lineWidth=4;x.strokeStyle=I;x.stroke();const w=g.o[i];t(w,0,-r*.66,w.length>4?25:w.length>3?29:36,I,{w:900});x.restore();}
  x.fillStyle=I;x.beginPath();x.arc(0,0,34,0,TAU);x.fill();x.fillStyle=Y;x.beginPath();x.arc(0,0,22,0,TAU);x.fill();x.fillStyle="#e5484d";x.strokeStyle="#fff";x.lineWidth=5;x.lineJoin="round";x.beginPath();x.moveTo(-24,-r-34);x.lineTo(24,-r-34);x.lineTo(0,-r+20);x.closePath();x.stroke();x.fill();x.restore();
  const P=this.Q[g.i][2](st?g.w:g.o[n]).filter(Boolean);x.fillStyle="#1d2320";rr(130,514,1020,68,10);x.fill();x.strokeStyle="#fff";x.lineWidth=3;x.stroke();F(34);const ws=P.map(p=>x.measureText(p).width),tot=ws.reduce((a,b)=>a+b,0)+12*(P.length-1);let a=640-tot/2;P.forEach((p,i)=>{t(p,a,560,34,i===0||i===2&&g.i===1?"#ffb35c":st?(g.ok?GR:RD):"#fff",{al:"left"});a+=ws[i]+12;});
  x.save();for(let i=0;i<3;i++){x.fillStyle=i<g.i||(i===g.i&&st&&g.ok)?"#2fb36a":"rgba(20,26,34,.85)";x.beginPath();x.arc(900+i*42,40,15,0,TAU);x.fill();x.lineWidth=3;x.strokeStyle="#fff";x.stroke();}x.restore();
  box(this,g.left/this.lim,g.left<4?"#e5484d":Y,g.bad?"한 번 더 틀리면 들킴":"한 번은 틀려도 됨");},
 res(ok){if(ok){spr("cheer",440,650,300,{sy:1+Math.sin(T*14)*.03});spr("floorup",860,650,300,{sy:1+Math.abs(Math.sin(T*9))*.05});bub("종점?! 내려야 해!!",860,110,{z:32});}else if(S.msg[0]==="방"){spr("sad",440,650,300);spr("roll0",890,430,300);t("드르렁~",990,200,40,"#fff",{st:10});}else{spr("floorup",840,650,300,{rot:Math.sin(T*30)*.03});spr("sad",430,650,300);bub("너 기관사 아니지!!",850,110,{z:32});}}}
};
/* ---------- 소품 ---------- */
const pick2=(g,a)=>a[g.n%a.length];
function sock(a,b,k){x.save();x.translate(a,b-8);x.scale(k||1,k||1);x.fillStyle="#fff";x.strokeStyle=I;x.lineWidth=5;x.lineJoin="round";x.beginPath();x.moveTo(-20,-66);x.lineTo(12,-66);x.lineTo(12,-30);x.quadraticCurveTo(14,-20,34,-14);x.quadraticCurveTo(48,-6,38,6);x.lineTo(-6,6);x.quadraticCurveTo(-20,4,-20,-14);x.closePath();x.fill();x.stroke();x.fillStyle="#e5484d";x.fillRect(-18,-58,28,7);x.fillRect(-18,-46,28,7);x.restore();}
function cup(a,b,up,z){x.save();x.translate(a,b-up);if(up)x.rotate(up/130*-.18);x.fillStyle="#e5484d";x.strokeStyle=I;x.lineWidth=6;x.lineJoin="round";x.beginPath();x.moveTo(-46,-112);x.lineTo(46,-112);x.lineTo(66,0);x.lineTo(-66,0);x.closePath();x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.moveTo(-53,-74);x.lineTo(53,-74);x.lineTo(59,-40);x.lineTo(-59,-40);x.closePath();x.fill();x.stroke();x.restore();}
function arm(a,b,c,d,col,z){x.lineCap="round";for(const [w,q] of[[z||46,I],[(z||46)-12,col||"#4a4f57"]]){x.lineWidth=w;x.strokeStyle=q;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+c)/2,Math.min(b,d)-30,c,d-6);x.stroke();}}
function mitt(a,b,k){k=k||1;x.fillStyle=SK;x.strokeStyle=I;x.lineWidth=6;x.beginPath();x.ellipse(a,b,34*k,26*k,0,0,TAU);x.fill();x.stroke();}
function piece(a,b,r){x.fillStyle="#22332a";x.strokeStyle=I;x.lineWidth=4;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.arc(a,b,r*.74,0,TAU);x.fill();x.fillStyle="#f2b705";x.fillRect(a-r*.4,b-r*.25,r*.36,r*.36);x.fillStyle="#e8622c";x.fillRect(a+r*.05,b-r*.3,r*.34,r*.34);x.fillStyle="#2fb36a";x.fillRect(a-r*.2,b+r*.12,r*.4,r*.24);}
function kimbap(a,b,n){x.fillStyle="#d9d2c0";x.strokeStyle=I;x.lineWidth=5;rr(a-20,b-14,220,44,10);x.fill();x.stroke();for(let i=0;i<n;i++)piece(a+200-18-i*26,b-8,17);}
function rainbow(P,w,sp){if(P.length<2)return;const C=["#ff6b6b","#ffa94d","#ffe066","#69db7c","#4dabf7","#b197fc"];x.save();x.lineCap="round";x.lineJoin="round";x.lineWidth=w*6+8;x.strokeStyle=I;x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();C.forEach((c,j)=>{x.strokeStyle=c;x.lineWidth=w+1.5;x.beginPath();P.forEach((p,i)=>{const a=p[0]+(j-2.5)*w*(sp?.9:0),b=p[1]+(j-2.5)*w*(sp?.45:.95);i?x.lineTo(a,b):x.moveTo(a,b);});x.stroke();});const q=P[P.length-1];for(let i=0;i<3;i++){const s=8+6*Math.sin(T*9+i*2);star(q[0]+Math.cos(i*2.1+T*2)*w*5,q[1]+Math.sin(i*2.1+T*2)*w*4,Math.max(3,s));}x.restore();}
function star(a,b,r){x.fillStyle="#fff";x.beginPath();for(let i=0;i<8;i++){const q=i/8*TAU,k=i%2?r*.35:r;x.lineTo(a+Math.cos(q)*k,b+Math.sin(q)*k);}x.fill();}
/* 승객 벽: 내 자세 모양으로 구멍을 뚫는다 */
const WL=document.createElement("canvas");WL.width=1160;WL.height=900;
function wall(p){const w=WL.getContext("2d"),cr=IM.crowd,s=SP.crowd,m=300,k=m/s[2],ox=580,oy=840;w.setTransform(1,0,0,1,0,0);w.globalCompositeOperation="source-over";w.clearRect(0,0,1160,900);if(!cr.naturalWidth)return;
 w.save();w.translate(ox,oy);w.scale(1.12,1.12);w.drawImage(cr,-s[0]*k,-s[1]*k,cr.naturalWidth*k,cr.naturalHeight*k);w.restore();
 const q=SP["p"+p],im=IM["p"+p],e=m/q[2],put=(c,r)=>{for(let i=0;i<20;i++)c.drawImage(im,ox-q[0]*e+Math.cos(i/20*TAU)*r,oy-q[1]*e+Math.sin(i/20*TAU)*r,im.naturalWidth*e,im.naturalHeight*e);};
 const o=document.createElement("canvas");o.width=1160;o.height=900;const c=o.getContext("2d");put(c,27);c.globalCompositeOperation="source-in";c.fillStyle=Y;c.fillRect(0,0,1160,900);w.drawImage(o,0,0);w.globalCompositeOperation="destination-out";put(w,16);w.globalCompositeOperation="source-over";}

/* ---------- 흐름 ---------- */
/* 준비물을 챙기고 하기: 놀이의 kit = [이름, 쉬워지는 것] */
const kit=g=>{const e=document.getElementById("fkit");return !!(g.kit&&e&&e.checked);};
const NEW=Object.keys(G);let cur=window.FUN_FIRST||"roll",order=NEW,chain=false;   // FUN_FIRST: 문서마다 처음에 보이는 놀이
/* 지금 게임에 있는 놀이(old)는 09에서 정한 연출: 시작 알림 1.2초, 끝나면 장면 위에 큰 글. "새 놀이처럼"을 켜면 한마디 명령과 빛살 */
const big=g=>!g.old||document.getElementById("fbig").checked;
function begin(k){cur=k;const g=G[k];S={ph:"intro",g,t:0,d:{t:0,kit:kit(g)}};FX.length=0;shake=0;g.start(S.d);mark();SFX.go();}
function end(ok,msg,chips,sub){S.ph="res";S.ok=ok;S.msg=msg;S.chips=chips||[];S.sub=sub||"";S.t=0;FX.length=0;(ok?SFX.ok:SFX.bad)();}
function mark(){document.querySelectorAll("[data-g]").forEach(b=>b.classList.toggle("on",b.dataset.g===cur));}
function chips(L,y){F(26,900);const ws=L.map(q=>x.measureText(q[0]).width+44);let a=640-(ws.reduce((p,q)=>p+q,0)+14*(L.length-1))/2;L.forEach((q,i)=>{x.fillStyle=q[1];rr(a,y,ws[i],48,24);x.fill();x.lineWidth=4;x.strokeStyle=I;x.stroke();t(q[0],a+ws[i]/2,y+34,26,q[1]===Y?I:"#fff",{w:900});a+=ws[i]+14;});}
function frame(dt){T+=dt;x.setTransform(cv.width/W,0,0,cv.height/H,0,0);x.clearRect(0,0,W,H);
 if(left>0){x.fillStyle=I;x.fillRect(0,0,W,H);t("그림을 불러오는 중",640,370,30,"#fff");return;}
 x.save();if(shake>0){shake-=dt;if(!calm)x.translate(rnd(-12,12)*shake*2,rnd(-12,12)*shake*2);}
 if(!G[cur]){x.restore();return;}if(S.ph==="idle"){const g=G[cur];S.d={t:0};if(!S.pre||S.pre!==cur){g.start(S.dd={t:0});S.pre=cur;}S.d=S.dd;g.draw(S.d);x.fillStyle="rgba(12,16,24,.62)";x.fillRect(0,0,W,H);card(g,1);t(g.mouse?"눌러서 시작 (마우스)":"눌러서 시작",640,650,34,"#fff",{st:9});}
 else if(S.ph==="intro"){S.t+=dt;const g=S.g;g.draw(S.d);if(S.t<1.2){x.fillStyle="rgba(12,16,24,.55)";x.fillRect(0,0,W,H);card(g,back(S.t/.25));}else if(!big(g)){S.ph="play";S.d.t=0;}else{const k=S.t-1.2;rays("#ffd43b","#ffec99",.5*cl(1-k/.7,0,1)+.2);x.save();x.translate(640,340);x.rotate(-.06);const q=1+3*Math.pow(1-cl(k/.16,0,1),2);x.scale(q,q);t(g.cmd,0,30,120,"#fff",{st:26,w:900});x.restore();if(k>.7){S.ph="play";S.d.t=0;}}}
 else if(S.ph==="play"){const g=S.g;S.d.t+=dt;g.tick(S.d,dt);if(S.ph==="play")g.draw(S.d);}
 if(S.ph==="res"){S.t+=dt;const g=S.g;if(big(g)){const c=S.ok?["#ffd43b","#ffec99"]:["#5b6b8c","#46546f"];x.fillStyle=c[0];x.fillRect(0,0,W,H);rays(c[0],c[1]);g.res(S.ok,S.d);}else if(g.side)g.draw(S.d,S.ok?1:-1);else{bg(g.bg,.12);g.res(S.ok,S.d);}const k=back(S.t/.25),up=!big(g)&&g.side?-215:0;x.save();x.translate(0,up);x.save();x.translate(640,520);x.scale(k,k);x.rotate(-.03);t(S.msg,0,0,70,S.ok?GR:RD,{st:18,w:900});x.restore();if(S.chips.length)chips(S.chips,552);if(S.sub)t(S.sub,640,642,24,"#fff",{st:7});x.restore();if(S.t>1){t(chain?"":"Enter 다시",640,692,20,"#fff",{st:6});}
  if(chain&&S.t>2.6){const i=order.indexOf(cur)+1;if(i<order.length)begin(order[i]);else{chain=false;}}}
 fx(dt);x.restore();}
function card(g,k){x.save();x.translate(640,330);x.scale(k,k);if(window.FUN_STAR)window.FUN_STAR(S.d,kit(g));x.fillStyle="rgba(20,26,34,.96)";rr(-370,-130,740,250,18);x.fill();x.lineWidth=4;x.strokeStyle=Y;x.stroke();t(g.who,0,-68,46,Y,{w:900});t(g.say,0,-20,24,"#c9d2da",{w:600});const w=actW(g.keys,24);acts(g.keys,-w/2,34,24);if(kit(g)){const s="챙겨 온 "+g.kit[0]+": "+g.kit[1];F(24,900);const q=x.measureText(s).width+44;x.fillStyle="#2fb36a";x.strokeStyle=I;x.lineWidth=4;rr(-q/2,134,q,46,23);x.fill();x.stroke();t(s,0,166,24,"#fff",{w:900});}x.restore();}
let lt=performance.now();function loop(n){const dt=Math.min(.05,(n-lt)/1000);lt=n;frame(dt);requestAnimationFrame(loop);}requestAnimationFrame(loop);

const used=["KeyA","KeyD","KeyW","KeyS","KeyE","Space","Enter"];
cv.addEventListener("keydown",e=>{if(!used.includes(e.code))return;e.preventDefault();if(e.repeat)return;K[e.code]=true;if(S.ph==="idle"||(S.ph==="res"&&S.t>.6&&!chain)){if(e.code==="Enter"||(S.ph==="idle"&&e.code==="Space"))begin(cur);return;}if(S.ph==="play")S.g.key(S.d,e.code);});
cv.addEventListener("pointermove",e=>{const b=cv.getBoundingClientRect();M.x=(e.clientX-b.left)/b.width*W;M.y=(e.clientY-b.top)/b.height*H;});
cv.addEventListener("keyup",e=>{K[e.code]=false;});cv.addEventListener("blur",()=>{for(const k in K)K[k]=false;});
cv.addEventListener("pointerdown",e=>{cv.focus({preventScroll:true});const b=cv.getBoundingClientRect(),a=(e.clientX-b.left)/b.width*W,c=(e.clientY-b.top)/b.height*H;if(S.ph==="idle"||(S.ph==="res"&&S.t>.6&&!chain))return begin(cur);if(S.ph==="play"&&S.g.click)S.g.click(S.d,a,c);});
/* 손가락으로도: 아래 키 단추 */
document.querySelectorAll("[data-k]").forEach(b=>{const c=b.dataset.k;b.addEventListener("pointerdown",e=>{e.preventDefault();K[c]=true;if(S.ph==="play")S.g.key(S.d,c);else if(S.ph==="idle"||S.ph==="res"&&S.t>.6)begin(cur);});for(const n of["pointerup","pointerleave","pointercancel"])b.addEventListener(n,()=>{K[c]=false;});});
const show=()=>{cv.focus({preventScroll:true});cv.scrollIntoView({block:"center"});};   // 놀이 화면이 가운데로 오게
document.querySelectorAll("[data-g]").forEach(b=>b.addEventListener("click",()=>{chain=false;begin(b.dataset.g);show();}));
document.querySelectorAll("[data-chain]").forEach(b=>b.addEventListener("click",()=>{order=b.dataset.chain==="re"?Object.keys(G).filter(k=>G[k].re):b.dataset.chain==="old"?Object.keys(G).filter(k=>G[k].old):NEW;chain=true;begin(order[0]);show();}));
mark();
/* 확인용: 원하는 순간으로 (문서의 그림을 찍을 때 씀) */
window.FUN={G,begin,frame,get S(){return S;},K,M,end,get T(){return T;},set shake(v){shake=v;},
 H:{x,W,H,SP,IM,I,Y,GR,RD,SK,TAU,rnd,pick,cl,ez,back,beep,SFX,F,rr,bg,spr,t,pill,bub,key,acts,actW,bar,rays,cloud,pop,box,clock,arm,mitt,piece,kimbap,rainbow,star,load,held,kA,kD,kW,kS,kE,kSp,calm}};
})();
