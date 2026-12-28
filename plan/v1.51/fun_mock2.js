/* v1.51 미니게임 모음(10 문서)의 해 보기 둘째: 지금 게임에 있는 놀이 스물에 새 장면을 입힌 것. 규칙과 값은 지금 게임 그대로(오래 붙는 넷은 해 보기용으로 짧게) */
(()=>{
"use strict";
const {G,K,M,end,H:h}=window.FUN,{x,W,H,IM,I,Y,GR,RD,TAU,rnd,pick,cl,ez,back,SFX,F,rr,bg,spr,t,pill,bub,key,bar,cloud,pop,box,clock,arm,mitt,star,rainbow,load,kA,kD,kS,kE,kSp}=h;
const T=()=>window.FUN.T,Sh=v=>{window.FUN.shake=v;},R="#e5484d",P5=[["+5P",Y]],P10=[["+10P",Y]],bad=(...a)=>a.map(s=>[s,R]);
IM.soMe=load("../fb_so_me.webp");IM.soOpp=load("../fb_so_opp.webp");

/* ---------- 함께 쓰는 것 ---------- */
/* 작은 칸이 있는 놀이 창 (걸으면서 하는 다섯). 화면은 원래 시점 그대로 */
function side(g,o,cell){x.fillStyle="rgba(20,26,34,.95)";rr(270,520,740,168,14);x.fill();x.lineWidth=3;x.strokeStyle=Y;x.stroke();
 x.save();rr(277,527,250,154,8);x.clip();x.translate(277,527);const k=250/640;x.scale(k,k);cell();x.restore();
 t(o.nm,550,562,26,Y,{al:"left",w:900});let a=550;for(const e of g.keys){if(e.k)a+=key(e.k,a,578,h.held(e.c),19)+8;else{t(e.t,a,603,20,"#fff",{al:"left"});F(20);a+=x.measureText(e.t).width+16;}}
 t(o.st||"",550,640,18,o.sc||"#c9d2da",{al:"left",w:700});if(o.lab)t(o.lab,550,668,16,"#c9d2da",{al:"left",w:600});if(o.gauge)o.gauge(650,650,336);else bar(650,654,336,16,o.f,o.c||"#4fb6ff");}
const cellBg=(n,dx,dy,s)=>{x.save();x.scale(s||.7,s||.7);x.translate(-(dx||0),-(dy||0));x.drawImage(IM[n],0,0,W,H);x.restore();};
/* 박자 셋: 고리가 겹칠 때 Space */
const beats=(g,n,lead,gap)=>{g.at=[];for(let i=0;i<n;i++)g.at.push(lead+gap*i);g.r=[];};
function beatKey(g,win){const i=g.r.length;if(i>=g.at.length)return null;const d=g.t-g.at[i];if(d<-gapHalf(g))return null;const ok=Math.abs(d)<=win;g.r.push(ok);return ok;}
const gapHalf=g=>(g.at[1]-g.at[0])*.55;
function beatMiss(g,win){const i=g.r.length;if(i<g.at.length&&g.t>g.at[i]+win+.02){g.r.push(false);return true;}return false;}
function rings(g,cx,cy){x.fillStyle="rgba(20,26,34,.9)";rr(cx-150,cy-42,300,84,42);x.fill();for(let i=0;i<g.at.length;i++){const a=cx+(i-1)*92;x.fillStyle=g.r[i]===true?"#2fb36a":g.r[i]===false?R:"#3a4766";x.beginPath();x.arc(a,cy,24,0,TAU);x.fill();x.lineWidth=5;x.strokeStyle=g.r.length===i?Y:"#fff";x.stroke();if(g.r.length===i){const d=g.at[i]-g.t;if(d<.9){x.lineWidth=6;x.strokeStyle="#fff";x.beginPath();x.arc(a,cy,24+Math.max(0,d)*80,0,TAU);x.stroke();}}}}
/* 번갈아 누르기 */
const alt=(g,c)=>{if(c!=="KeyA"&&c!=="KeyD"||c===g.last)return false;g.last=c;g.f^=1;return true;};
const seat=(n,a,o)=>spr(n,a,628,330,o),sweat=(a,b)=>{x.fillStyle="#8fd3ff";x.strokeStyle=I;x.lineWidth=3;x.beginPath();x.moveTo(a,b-14);x.quadraticCurveTo(a+12,b+6,a,b+9);x.quadraticCurveTo(a-12,b+6,a,b-14);x.fill();x.stroke();};
const joy=(a,s)=>spr("cheer",a,650,s||300,{sy:1+Math.sin(T()*14)*.03});
function sbag(a,b,k,rot){x.save();x.translate(a,b);x.rotate(rot||0);x.scale(k,k);x.lineJoin="round";x.strokeStyle=I;x.lineWidth=7;x.beginPath();x.arc(0,-34,22,Math.PI,0);x.stroke();x.fillStyle="#b5483a";rr(-52,-34,104,74,12);x.fill();x.stroke();x.fillStyle="#d96a55";rr(-52,-34,104,26,12);x.fill();x.stroke();x.fillStyle=Y;x.fillRect(-9,-14,18,14);x.strokeRect(-9,-14,18,14);x.restore();}
function bike(a,b,k,roll){x.save();x.translate(a,b);x.scale(k,k);x.lineCap="round";x.lineJoin="round";for(const w of[-78,78]){x.lineWidth=12;x.strokeStyle=I;x.beginPath();x.arc(w,-52,48,0,TAU);x.stroke();x.lineWidth=3;x.strokeStyle="#8b949c";for(let i=0;i<4;i++){const q=roll+i*TAU/8;x.beginPath();x.moveTo(w-Math.cos(q)*42,-52-Math.sin(q)*42);x.lineTo(w+Math.cos(q)*42,-52+Math.sin(q)*42);x.stroke();}}
 for(const [lw,c] of[[20,I],[11,"#2fb36a"]]){x.lineWidth=lw;x.strokeStyle=c;x.beginPath();x.moveTo(-78,-52);x.lineTo(-26,-120);x.lineTo(6,-52);x.lineTo(56,-124);x.lineTo(-26,-120);x.moveTo(-78,-52);x.lineTo(6,-52);x.moveTo(78,-52);x.lineTo(50,-150);x.stroke();}
 x.lineWidth=12;x.strokeStyle=I;x.beginPath();x.moveTo(50,-150);x.lineTo(76,-160);x.moveTo(-32,-134);x.lineTo(-28,-120);x.stroke();x.fillStyle=I;rr(-58,-148,52,14,7);x.fill();x.restore();}
const arrow=(a,b,d,c)=>{x.fillStyle=c||Y;x.strokeStyle=I;x.lineWidth=6;x.lineJoin="round";x.beginPath();x.moveTo(a+d*46,b);x.lineTo(a,b-34);x.lineTo(a,b-14);x.lineTo(a-d*40,b-14);x.lineTo(a-d*40,b+14);x.lineTo(a,b+14);x.lineTo(a,b+34);x.closePath();x.stroke();x.fill();};
const steam=(a,b,n)=>{x.save();x.lineWidth=6;x.lineCap="round";x.strokeStyle="#7f9c1f";for(let i=0;i<(n||3);i++){x.beginPath();for(let j=0;j<=12;j++){const q=b-j*6-((T()*24+i*11)%16),p=a+i*34+Math.sin(j*.7+T()*4+i)*7;j?x.lineTo(p,q):x.moveTo(p,q);}x.stroke();}x.restore();};
const fog=(a,b,r,al)=>{for(let i=0;i<9;i++){const q=i*2.4,l=(T()*.14+i/9)%1,px=a+Math.cos(q)*r*.8,py=b+Math.sin(q)*r*.4-l*90,s=r*(.35+.4*l),g=x.createRadialGradient(px,py,2,px,py,s);g.addColorStop(0,"rgba(140,176,48,"+al*Math.sin(l*Math.PI)+")");g.addColorStop(1,"rgba(140,176,48,0)");x.fillStyle=g;x.beginPath();x.arc(px,py,s,0,TAU);x.fill();}};
function coat(a,b,k,rot){x.save();x.translate(a,b);x.rotate(rot||0);x.scale(k,k);x.lineJoin="round";x.fillStyle="#8a6a4a";x.strokeStyle=I;x.lineWidth=7;x.beginPath();x.moveTo(-190,-30);x.quadraticCurveTo(0,-64,190,-30);x.lineTo(210,46);x.quadraticCurveTo(150,66,100,48);x.quadraticCurveTo(50,68,0,50);x.quadraticCurveTo(-50,68,-100,48);x.quadraticCurveTo(-150,66,-210,46);x.closePath();x.fill();x.stroke();x.lineWidth=5;x.beginPath();x.moveTo(0,-50);x.lineTo(0,50);x.stroke();x.fillStyle="#fff";for(const q of[-18,14]){x.beginPath();x.arc(16,q,6,0,TAU);x.fill();x.stroke();}x.restore();}

/* ---------- 놀이 스물 ---------- */
Object.assign(G,{
/* 작은 칸 다섯 */
back:{old:1,side:1,name:"숙여서 피하기",who:"백팩 승객",say:"돌아설 때마다 큰 가방이 날아온다",cmd:"숙여라!",keys:[kSp,{t:"누르고 있기: 숙임"}],
 start(g){g.q=[{L:1.4},{L:1.1},{f:1,L:1.1},{L:.9},{L:.9,two:1},{L:.9}];g.n=g.q.length;g.st="wait";g.s=0;g.w=1;g.hit=0;g.duck=0;g.dt=0;g.cool=0;g.go=9;},key(){},
 tick(g,dt){g.s+=dt;g.go+=dt;g.cool-=dt;const on=K.Space&&g.cool<=0&&g.dt<1.2;if(on)g.dt+=dt;else if(g.dt>0){g.dt=0;g.cool=.6;}g.duck=cl(g.duck+(on?dt:-dt)/.12,0,1);
  if(g.st==="wait"&&g.s>g.w){if(!g.q.length)return end(1,"끝까지 피했다!",P10,"가방을 앞으로 메고 사과한다");g.e=g.q[0];g.st=g.e.f?"feint":"warn";g.s=0;SFX.tick();}
  else if(g.st==="feint"){if(g.s>.6){g.st="warn";g.s=0;}}
  else if(g.st==="warn"&&g.s>=g.e.L){g.go=0;if(g.duck>.7){pop("휙!",640,170,GR,54);SFX.step();}else{g.hit++;Sh(.4);SFX.bang();pop("퍽! 체력 -9",640,300,RD,50);if(g.hit>=3)return end(0,"세 번 맞았다!",bad("체력 -27"),"그제야 알아채고 사과한다");}
   if(g.e.two){g.e={L:.7};g.s=0;}else{g.q.shift();g.st="wait";g.s=0;g.w=1+rnd(0,.3);}}},
 draw(g,r){const w=g.st==="warn",left=w?g.e.L-g.s:9,yel=w||g.st==="feint"&&g.s<.5,grn=w&&left<.45,n=r?(r>0?"bpq":"bp1"):g.go<.3?"bp2":grn?"bp0":"bp1",d=r?0:g.duck;
  x.fillStyle="#dfe3dd";x.fillRect(0,0,W,H);x.save();x.translate(0,d*150);x.scale(1+d*.05,1+d*.05);bg("bg_aisle");spr(n,760,790,370,{rot:grn&&!r?Math.sin(T()*30)*.02:0});x.restore();
  if(g.go<.28&&!r){const f=g.go/.28;x.save();x.translate(1500-f*1900,250);x.rotate(-.15);x.fillStyle="#ef8a34";x.strokeStyle=I;x.lineWidth=14;rr(-260,-190,520,340,50);x.fill();x.stroke();x.fillStyle="#d06a1c";rr(-170,-20,340,140,30);x.fill();x.stroke();x.restore();}
  if(d){const q=x.createLinearGradient(0,0,0,330);q.addColorStop(0,"rgba(12,16,24,"+.75*d+")");q.addColorStop(1,"rgba(12,16,24,0)");x.fillStyle=q;x.fillRect(0,0,W,330);}
  pill("백팩 승객",770,150+d*150);if(yel&&!r){x.lineWidth=9;x.strokeStyle=grn?"#2fe07a":"#ffd43b";x.beginPath();x.arc(640,330,46,-Math.PI/2,-Math.PI/2+TAU*(w?cl(left/g.e.L,0,1):1));x.stroke();if(!grn)t("!",930,250,90,Y,{st:16,w:900});else t("지금!",640,440,46,"#2fe07a",{st:12,w:900});}
  if(r)bub(r>0?"아, 죄송해요!":"어머, 거기 계셨어요?",770,110+0,{z:26,nt:1});
  side(this,{nm:this.name,st:g.hit?"맞은 횟수 "+g.hit+" / 3":"잘 피하는 중",sc:g.hit?RD:GR,lab:"남은 시간",f:r>0?0:(g.q.length-(w?(g.s/g.e.L):0))/g.n},()=>{cellBg("bg_aisle",240,250,.85);spr(n,430,420,205);spr(d>.5?"mduck":r<0?"oops":r>0?"cheer":"ms",200,410,205);if(grn&&!r){x.lineWidth=12;x.strokeStyle="#2fe07a";x.strokeRect(0,0,640,404);}pill("나",195,d>.5?190:44,1);});},
 res(ok){if(ok){joy(430);spr("bpq",860,650,300);bub("아, 죄송해요!",860,120,{z:28});}else{spr("sad",430,650,300);spr("bp1",860,650,300);bub("어머, 거기 계셨어요?",860,120,{z:26});}}},
drunk:{old:1,side:1,name:"균형 잡기",who:"취객",say:"비틀거리며 나에게 기댄다",cmd:"버텨라!",keys:[kA,kD,{t:"가운데에 2.5초"}],lim:5,
 start(g){g.u=.42;g.d=1;g.fl=rnd(1.2,2);g.ok=0;},key(){},
 tick(g,dt){g.fl-=dt;if(g.fl<0){g.d*=-1;g.fl=rnd(1.2,2);}g.u=cl(g.u+(g.d*.6+((K.KeyD?1:0)-(K.KeyA?1:0))*1.5)*dt,-1,1);if(Math.abs(g.u)<.3)g.ok+=dt;if(g.ok>=2.5)return end(1,"버텨 냈다!",P10,"취객이 반대쪽으로 넘어갔다");if(g.t>5)return end(0,"같이 넘어졌다!",bad("체력 -6"),"가운데에 충분히 못 머물렀다");},
 draw(g,r){bg("bg_seatp");spr("drl",760+g.u*60-(r>0?-190:0),760,390,{rot:r>0?.42:-.12+g.u*.12});pill("취객",760+(r>0?260:g.u*60),110);if(!r)bub(["어이~ 어디까지 가?","(딸꾹) 오늘 진짜 길었어","집에 가야 되는데…"][Math.floor(g.t/1.8)%3],960,200,{d:-90,dx:-20});
  const inn=Math.abs(g.u)<.3;side(this,{nm:this.name,st:inn?"좋아, 그대로 "+Math.max(0,2.5-g.ok).toFixed(1)+"초":g.u<0?"왼쪽으로 쏠림: D":"오른쪽으로 쏠림: A",sc:inn?GR:RD,lab:"균형",gauge:(a,b,w)=>{x.fillStyle="#8d3a42";rr(a,b,w,20,10);x.fill();x.fillStyle="#2fb36a";x.fillRect(a+w*.35,b,w*.3,20);x.fillStyle="#fff";x.fillRect(a+w/2+g.u*w*.48-4,b-6,8,32);}},()=>{cellBg("bg_seatp",330,200,.8);const q=r<0?.9:r>0?0:g.u*.42;spr("mbal",250,395,205,{rot:q});if(r<=0||!r)spr("drl",395+g.u*50,395,205,{rot:-.25+g.u*.3+(r<0?.9:0)});if(!inn&&!r)sweat(330,90);});},
 res(ok){if(ok){joy(430);spr("drl",900,640,300,{rot:.9});bub("어어어…?",880,200,{z:28});}else{spr("sad",470,650,300,{rot:-.9});spr("drl",700,650,300,{rot:-1.1});}}},
smell:{old:1,side:1,name:"숨 참기",who:"냄새나는 승객",say:"초록 냄새가 다가온다",cmd:"숨 참아!",keys:[kSp,{t:"누르고 있기: 최대 4초"}],lim:12,
 start(g){g.br=4;g.cd=0;g.loss=0;g.b=0;g.p=0;},key(){},
 tick(g,dt){g.cd-=dt;g.p-=dt;g.hold=!!K.Space&&g.cd<=0;if(g.hold){g.br-=dt;if(g.br<=0){g.br=0;g.cd=1.5;g.p=.9;g.loss+=8;g.b++;Sh(.35);SFX.bang();pop("푸하! 체력 -8",640,300,RD,54);}}else{g.br=Math.min(4,g.br+dt);g.loss+=2.5*dt;}
  if(g.t>this.lim){const n=Math.round(g.loss);return g.b?end(0,"숨이 터졌다!",bad("체력 -"+n),"4초를 넘기면 숨이 터져 -8"):n<17?end(1,"잘 참았다!",bad("체력 -"+n),"그냥 두면 -30"):end(0,"냄새에 당했다!",bad("체력 -"+n),"그냥 두면 -30");}},
 draw(g,r){bg("bg_aisle");fog(700,520,260,.55);spr("sm",700,770,390,{rot:Math.sin(T()*1.6)*.02});fog(700,600,300,.7);steam(660,150);pill("냄새나는 승객",710,100);
  if(!r){const e=g.hold?.2:.55,q=x.createRadialGradient(640,340,280,640,340,760);q.addColorStop(0,"rgba(120,160,30,0)");q.addColorStop(1,"rgba(120,160,30,"+e+")");x.fillStyle=q;x.fillRect(0,0,W,H);}
  side(this,{nm:this.name,st:g.cd>0?"숨이 터졌다!":g.hold?"참는 중":"맡는 중: 초당 -2.5",sc:g.hold?GR:RD,lab:"남은 숨",f:g.br/4,c:g.br<1?R:"#4fb6ff"},()=>{cellBg("bg_aisle",240,250,.85);spr("sm",430,410,205);fog(430,300,150,.8);spr(g.p>0||r<0?"mgasp":g.hold||r>0?"mnose":"oops",190,410,205,{rot:g.hold?Math.sin(T()*26)*.012*(4-g.br):0});if(g.hold&&g.br<1.5)sweat(260,90);pill("나",185,42,1);});},
 res(ok){spr("sm",880,650,300);fog(880,420,160,.8);if(ok){joy(430);bub("…왜요?",880,120,{z:28});}else{spr("mgasp",430,650,300);bub("…왜요?",880,120,{z:28});}}},
loud:{old:1,side:1,name:"네, 아니요",who:"큰 소리 승객",say:"묻는 말에 듣고 싶은 대답을 해 준다",cmd:"대답해!",keys:[kA,{t:"네"},kD,{t:"아니요"}],lim:26,
 Q:{KeyA:["내 말이 맞지?","나 젊어 보이지?","왕년에 내가 잘나갔겠지?","내가 목소리 하나는 좋지?","나 같은 사람 드물지?","이 얘기 처음 듣지?","내 말 재미있지?"],KeyD:["내 말이 틀려?","내가 늙어 보여?","내 목소리가 커?","듣기 싫어?","지금 하품했어?","내 말이 길어?","이어폰 끼려고?"]},
 start(g){g.n=0;g.no=0;g.i=0;g.s=0;g.st="gap";g.w=.6;g.a=null;g.say="어이! 거기, 내 말 좀 들어 봐!";g.u=[];},
 key(g,c){if(g.st!=="ask"||c!=="KeyA"&&c!=="KeyD")return;this.ans(g,c);},
 ans(g,c){g.a=c;const ok=c===g.r;g.st="gap";g.s=0;g.w=c?.75:.9;g.ok=ok;if(ok){g.n++;g.say=pick(["암, 그렇지!","역시 뭘 아는구먼!","하하, 그럼 그럼!"]);SFX.yum();if(g.n>=5)return end(1,"역시 말이 통하네!",g.no?[["+10P",Y],["민폐 +"+g.no*5,R]]:P10,"기분 좋게 떠났다");}else{g.say=c?"뭐라고?!":"왜 대답이 없어!";if(c){g.no++;Sh(.25);pop("민폐 +5",640,330,RD,46);}SFX.bad();}},
 tick(g,dt){g.s+=dt;if(g.st==="gap"&&g.s>g.w){g.st="ask";g.s=0;g.a=null;g.r=pick(["KeyA","KeyD"]);let q;do q=pick(this.Q[g.r]);while(g.u.includes(q));g.u.push(q);if(g.u.length>8)g.u.shift();g.q=q;g.L=Math.max(1.6,3-.25*g.i++);SFX.tick();}else if(g.st==="ask"&&g.s>g.L)this.ans(g,null);if(g.t>this.lim)return end(0,"말이 안 통한다!",g.no?bad("민폐 +"+g.no*5):[],"다섯 번을 못 맞췄다");},
 draw(g,r){bg("bg_aisle");const ask=g.st==="ask"&&!r;spr(ask?"ld0":r>0||g.ok?"ld2":r<0||g.a?"ld0":"ld1",720,790,390,{rot:ask?Math.sin(T()*18)*.012:0});pill("큰 소리 승객",735,130);bub(r>0?"하하! 역시 말이 통하네!":ask?g.q:g.say||"",560,240,{z:ask?38:28,d:120,dx:24});
  side(this,{nm:this.name,st:"맞춘 수 "+g.n+" / 5",sc:"#fff",lab:"대답",f:ask?1-g.s/g.L:0,c:ask&&g.s/g.L>.65?R:Y},()=>{cellBg("bg_aisle",240,250,.85);spr(ask?"ld0":g.ok?"ld2":"ld1",430,410,205);const y=g.a==="KeyA"&&g.s<.55,n=g.a==="KeyD"&&g.s<.55;spr(r>0?"cheer":y?(Math.floor(g.s*8)%2?"mn0":"mn1"):n?(Math.floor(g.s*8)%2?"mn2":"mn3"):"mn0",190,410,205);if(y||n)bub(y?"네!":"아니요!",190,70,{z:44,nt:1});else pill("나",185,42,1);});},
 res(ok){if(ok){joy(430);spr("ld2",870,650,300);bub("역시 말이 통하네!",870,110,{z:28});}else{spr("sad",430,650,300);spr("ld0",870,650,300);bub("에잉, 답답하네!",870,110,{z:28});}}},
nail:{old:1,side:1,name:"파편 피하기",who:"손발톱 깎는 승객",say:"또각. 파편이 튄다",cmd:"피해라!",keys:[kA,kD,{t:"안 오는 쪽으로 한 번"}],lim:20,
 start(g){g.n=0;g.st="cut";g.s=0;g.w=.9;g.lean=0;g.loss=0;},
 key(g,c){if(c!=="KeyA"&&c!=="KeyD"||g.st!=="fly"||g.p)return;g.p=c==="KeyA"?-1:1;SFX.step();},
 tick(g,dt){g.s+=dt;const to=g.st==="fly"&&g.p?g.p:0;g.lean+=(to-g.lean)*Math.min(1,dt*14);if(g.st==="cut"&&g.s>g.w){g.st="fly";g.s=0;g.d=pick([-1,1]);g.p=0;SFX.tick();}
  else if(g.st==="fly"&&g.s>1.5){const ok=g.p===-g.d;g.st="cut";g.s=0;g.w=rnd(.7,1.2);if(ok){g.n++;pop("휙!",640+g.p*200,330,GR,50);SFX.pop();if(g.n>=3)return end(1,"세 번 이어서 피했다!",P10,"머쓱해서 그만 깎는다");}else{g.n=0;g.loss+=3;Sh(.3);SFX.bang();pop("따끔! 체력 -3",640,330,RD,46);}}
  if(g.t>this.lim)return end(0,"파편을 못 피했다!",g.loss?bad("체력 -"+g.loss):[],"세 번을 이어서 못 피했다");},
 draw(g,r){bg("bg_seatp");const fl=g.st==="fly"&&!r;seat(r>0?"nl2":Math.floor(T()*3)%2&&!fl?"nl1":"nl0",640);pill("손발톱 깎는 승객",640,100);t(fl?"":"또각",800,330+Math.sin(T()*9)*5,34,"#fff",{st:9});
  if(fl){const u=ez(g.s/1.5),a=640+g.d*330*u,b=420-Math.sin(u*Math.PI)*260-u*40,z=14+u*40;x.save();x.translate(a,b);x.rotate(T()*9);x.strokeStyle=I;x.lineWidth=z*.7;x.lineCap="round";x.beginPath();x.arc(0,0,z,.3,2.6);x.stroke();x.strokeStyle="#ffeec2";x.lineWidth=z*.4;x.stroke();x.restore();arrow(640+g.d*340,250,g.d,R);t(g.d<0?"왼쪽으로 온다!":"오른쪽으로 온다!",640+g.d*340,196,32,"#fff",{st:9});}
  side(this,{nm:this.name,st:"이어서 피한 수 "+g.n+" / 3",sc:GR,lab:"맞기까지",f:fl?1-g.s/1.5:0,c:Y},()=>{cellBg("bg_seatp",360,210,.8);spr(r>0?"nl2":fl?"nl0":"nl1",430,420,225);spr(r<0?"caught":"innocent",210,420,225,{rot:g.lean*.3});if(fl)arrow(210+g.d*120,60,g.d,R);});},
 res(ok){if(ok){joy(430);spr("nl2",860,640,310);bub("죄, 죄송합니다…",860,130,{z:28});}else{spr("caught",430,640,310);spr("nl1",860,640,310);t("또각 또각",960,240,38,"#fff",{st:10});}}},

/* 화면 전체 열 */
pat:{old:1,bg:"bg_door",name:"등 토닥이기",who:"토하는 취객",say:"\"우욱…\" 토하기 직전이다",cmd:"토닥여라!",keys:[kSp,{t:"고리가 겹칠 때 세 번"}],
 start(g){beats(g,3,.9,.6);g.h=0;},key(g,c){if(c!=="Space")return;const o=beatKey(g,.15);if(o==null)return;g.h=.2;pop(o?"톡!":"어긋남",800,250,o?GR:RD,46);SFX.step();if(!o)g.end=.35;},
 tick(g,dt){g.h-=dt;if(beatMiss(g,.15)){g.end=.35;pop("늦음",800,250,RD,46);}if(g.end){g.end-=dt;if(g.end<=0)return end(0,"박자를 놓쳤다!",bad("체력 -12"),"내 신발에 토했다");}else if(g.r.length===3&&g.t>g.at[2]+.35)return end(1,"속이 가라앉았다!",P5,"토하지 않고 넘어갔다");},
 draw(g){bg(this.bg,.12);spr("dr1",690,655,300,{rot:Math.sin(T()*30)*.012});spr(g.h>0?"mpat1":"mpat0",560,665,300);pill("나",530,130,1);pill("토하는 취객",740,110);bub("우욱…",880,230,{d:-60,z:30});box(this,null);rings(g,640,540);},
 res(ok){if(ok){joy(430);spr("dr2",830,650,300);bub("후우… 고맙습니다…",840,120,{z:28});}else{rainbow([[640,430],[600,540],[520,640],[400,650]],14);spr("sad",430,650,300);spr("dr0",760,650,300);}}},
wipe:{old:1,bg:"bg_seatp",name:"닦기",who:"이유 있는 빈자리",say:"자리에 뭔가 쏟아져 있다",cmd:"닦아라!",keys:[kE,{t:"누르고 있기"},kA,kD,{t:"번갈아 누르면 더 빨리"}],lim:20,
 start(g){g.p=0;g.f=0;g.last=null;g.e=0;g.i=0;},key(g,c){if(alt(g,c)){g.p+=1/6;pop("쓱",rnd(600,760),370,"#fff",38);SFX.step();}},
 tick(g,dt){if(K.KeyE){g.p+=dt/3;g.e+=dt;if(Math.floor(g.e*6)!==g.i){g.i=Math.floor(g.e*6);g.f^=1;if(g.i%2)SFX.step();}}else if(g.e>0&&g.e<.3&&g.p<.12)return end(0,"철퍽! 그대로 앉았다",bad("체력 -12","민폐 +8"),"E를 짧게 누르면 그냥 앉는다");else g.e=0;
  if(g.p>=1)return end(1,"깨끗해졌다!",P10,"그 자리에 앉았다");if(g.t>this.lim)return end(0,"다른 승객이 앉았다!",[],"철퍽 소리가 났다");},
 draw(g){bg(this.bg);const q=1-cl(g.p,0,1),a=720,b=476;x.save();x.globalAlpha=.35+.55*q;x.fillStyle="#8a5a2b";x.strokeStyle="#5d3a18";x.lineWidth=4;x.beginPath();for(let i=0;i<=16;i++){const u=i/16*TAU,r=(1+.16*Math.sin(u*3+1))*(.35+.65*q);x.lineTo(a+Math.cos(u)*128*r,b+Math.sin(u)*30*r);}x.closePath();x.fill();x.stroke();x.restore();if(q>.35)for(let i=0;i<3;i++)t("~",a-10+i*44,430+Math.sin(T()*4+i)*6,30,"#8a5a2b",{st:5,sc:"#fff"});else for(let i=0;i<3;i++)star(a-60+i*60,460-i%2*20,12+6*Math.sin(T()*8+i*2));
  const hx=a-60+(g.f?44:-26);x.fillStyle="#fff";x.strokeStyle=I;x.lineWidth=4;rr(hx-34,b-20,68,30,9);x.fill();x.stroke();spr("mwipe"+(g.f?0:1),470+(g.f?20:0),700,345);pill("나",540,190,1);box(this,g.p,"#7be0a4","닦은 만큼");},
 res(ok){if(ok){spr("innocent",640,628,330);for(let i=0;i<5;i++)star(480+i*80,200+i%2*60,16+8*Math.sin(T()*7+i));bub("휴, 앉았다",640,120,{z:28,nt:1});}else if(window.FUN.S.msg[0]==="다"){spr("sad",430,650,300);spr("eat0",760,628,320);t("철퍽!",980,320,60,"#8a5a2b",{st:12,sc:"#fff"});}else{spr("caught",640,628,330);t("철퍽!",860,300,60,"#8a5a2b",{st:12,sc:"#fff"});}}},
coat:{old:1,bg:"bg_seatp",name:"겉옷 덮어 주기",who:"좌석에 누운 승객",say:"세 자리를 차지하고 누워 있다",cmd:"덮어라!",keys:[kSp,{t:"누르다가 초록에서 떼기"}],lim:8,
 start(g){g.f=0;g.on=0;},key(g,c){if(c==="Space")g.on=1;},
 tick(g,dt){if(g.on){if(K.Space){g.f+=dt/1.6;if(g.f>=1)return end(0,"얼굴까지 덮어 버렸다!",bad("민폐 +8"),"초록을 지나쳤다");}else if(g.f>=.7&&g.f<=.88)return end(1,"포근하게 덮였다!",P10,"머쓱해하며 자리를 비켰다");else return end(0,g.f<.7?"던지듯 떨어졌다!":"얼굴까지 덮어 버렸다!",bad("민폐 +8"),g.f<.7?"너무 일찍 뗐다":"조금 늦게 뗐다");}if(g.t>this.lim)return end(0,"팔이 저려 관뒀다!",[],"아무 일도 없었다");},
 draw(g){bg(this.bg);spr("lie0",560,482,330);spr("mcoat",250,700,345);coat(620,180+g.f*230,.95,-.08+g.f*.08);x.lineWidth=5;pill("나",270,140,1);pill("좌석에 누운 승객",600,584);const a=250,b=600;box({name:this.name,keys:this.keys},null);x.fillStyle="#3a4766";rr(276,660,730,24,12);x.fill();x.fillStyle="#2fb36a";x.fillRect(276+730*.7,660,730*.18,24);x.fillStyle="#fff";x.fillRect(276+730*g.f-4,652,8,40);},
 res(ok){if(ok){joy(400);spr("lieup",860,650,300);bub("아… 고맙습니다. 비켜 드릴게요",860,130,{z:26});}else if(window.FUN.S.msg[0]==="팔"){spr("sad",320,650,300);spr("lie1",720,482,300);t("드르렁~",760,300,36,"#fff",{st:9});}else{spr("oops",400,650,300);spr("lieup",860,650,300,{rot:Math.sin(T()*30)*.03});bub("뭐예요!",860,120,{z:36});}}},
clap:{old:1,bg:"bg_aisle",name:"박수",who:"구경거리 승객",say:"춤추며 통로를 지나간다",cmd:"박수!",keys:[kSp,{t:"고리가 겹칠 때 세 번"}],
 start(g){beats(g,3,1.6,.6);g.h=0;},key(g,c){if(c!=="Space")return;g.h=.18;const o=beatKey(g,.15);if(o!=null){pop(o?"짝!":"어긋남",400,280,o?GR:RD,48);if(o)SFX.pop();}},
 tick(g,dt){g.h-=dt;beatMiss(g,.15);if(g.t>3.6){const n=g.r.filter(q=>q).length;return n===3?end(1,"박수 성공!",P5,"더 신나서 춤춘다"):end(0,"박자가 어긋났다",[],"맞춘 수 "+n+" / 3. 잃는 것은 없음");}},
 draw(g){bg(this.bg,.08);const a=1150-g.t*170,i=Math.floor(T()*3.3)%3;spr("dn"+i,a,640,300);t("♪",a-130,240+Math.sin(T()*6)*14,60,Y,{st:10});t("♬",a+120,200+Math.cos(T()*6)*14,60,Y,{st:10});pill("구경거리 승객",a,110);spr(g.h>0?"mcl1":"mcl0",340,680,330);pill("나",340,110,1);box(this,null);rings(g,640,540);},
 res(ok){if(ok){spr("mcl"+(Math.floor(T()*7)%2),430,650,300);spr("dn2",860,650,300);t("♪",700,220,70,Y,{st:12});t("♬",1010,240,70,Y,{st:12});}else{spr("sad",430,650,300);spr("dn0",860,650,300);t("♪",1010,240,70,Y,{st:12});}}},
stop:{old:1,bg:"bg_aisle",name:"말리기",who:"다투는 승객",say:"둘이 서로 멱살을 잡으려 한다",cmd:"떼어 놔!",keys:[kA,kD,{t:"번갈아 열네 번"}],lim:4,
 start(g){g.n=0;g.f=0;g.last=null;},key(g,c){if(alt(g,c)){g.n++;SFX.step();if(g.n%3===0)pop(pick(["영차!","그만!","진정!"]),640,330,"#fff",48);if(g.n>=14)return end(1,"둘을 떼어 놨다!",P10,"머쓱해하며 흩어졌다");}},
 tick(g){if(g.t>this.lim)return end(0,"싸움에 휘말렸다!",bad("체력 -15","민폐 +15"),"열네 번을 못 채웠다");},
 draw(g){bg(this.bg,.1);const d=150+g.n/14*170-Math.sin(T()*24)*5,q=Math.floor(T()*5)%2;spr("fa"+q,640-d,660,310,{rot:-g.n*.008});spr("fb"+(1-q),640+d,660,310,{rot:g.n*.008});spr("mspread",640,690,310,{rot:(g.f?1:-1)*.05,sx:.86+g.n/14*.25});pill("나",640,140,1);pill("다투는 승객",640-d,120);pill("다투는 승객",640+d,120);t("#@!",640-d-120,230,40,RD,{st:10,w:900});t("@#%!",640+d+120,230,40,RD,{st:10,w:900});box(this,g.n/14,"#7be0a4",g.n+" / 14번");clock(1-g.t/4);},
 res(ok){if(ok){spr("fa2",330,650,300);spr("fb2",950,650,300);joy(640);bub("흠흠…",330,130,{z:26});bub("…죄송합니다",950,130,{z:26});}else{for(let i=0;i<7;i++)cloud(640+Math.cos(T()*3+i)*170,400+Math.sin(T()*4+i*2)*90,80,.95,"#e9e4d8");spr("oops",640,560,240,{rot:T()*2});for(let i=0;i<5;i++)star(640+Math.cos(T()*2+i*1.3)*260,380+Math.sin(T()*2+i*1.3)*150,26);bub("#@!!",420,170,{z:34,nt:1});bub("@#%!",880,180,{z:34,nt:1});}}},
sleep:{old:1,bg:"bg_seatp",name:"자는 척",who:"호통치는 어르신",say:"자는지 보려고 얼굴을 들이민다",cmd:"눈 감아!",keys:[kS,{t:"들이미는 동안 누르고 있기"}],
 start(g){g.at=rnd(1.8,3.4);g.on=0;g.v=0;},key(g,c){if(c!=="KeyS")return;if(g.t<g.at)return end(0,"너무 일찍 감아 들켰다!",bad("민폐 +18","체력 -5"),"들이밀기 전에 눈을 감았다");g.on=1;},
 tick(g,dt){const u=g.t-g.at;g.v=cl(u/.25,0,1);if(u<0)return;if(!g.on&&u>.6)return end(0,"눈이 마주쳤다!",bad("민폐 +18","체력 -5"),"눈을 안 감았다");if(g.on&&!K.KeyS)return end(0,"너무 일찍 떴다!",bad("민폐 +18","체력 -5"),"허리를 펴기 전에 떴다");if(u>1.2)return end(1,"자는 줄 알고 지나갔다!",P10,"어르신이 혀를 차며 갔다");},
 draw(g){bg(this.bg,.06);const u=g.t-g.at,ln=u>=0;spr(ln?"eld0":"elds",ln?900-g.v*70:930,675,350,{rot:ln?0:Math.sin(T()*2)*.012});spr(g.on?"nap":"mglare",500,628,330);if(g.on)t("쿨…",330,250+Math.sin(T()*5)*8,38,"#fff",{st:9});pill("나",480,130,1);pill("호통치는 어르신",930,130);bub(ln?"자나…?":["요즘 젊은 사람들은!","어른이 앞에 서 있는데!","에잉, 쯧쯧!"][Math.floor(g.t/1.2)%3],930,90,{nt:1});if(ln&&!g.on)t("!",660,250,90,Y,{st:16,w:900});box(this,ln?1-u/1.2:null,"#7be0a4",ln?"펼 때까지":"아직 서 있음. 기다리기");},
 res(ok){if(ok){spr("nap",460,640,320);spr("eld3",880,650,330);bub("에잉, 자는구먼…",860,140,{z:28});}else{spr("wake",440,640,320,{rot:Math.sin(T()*34)*.02});spr("eld2",860,660,360);bub("다 보인다!!!",860,120,{z:36});}}},
hold:{old:1,bg:"bg_door",name:"핸들 잡기",who:"자전거를 끌고 탄 승객",say:"덜컹! 자전거가 굴러온다",cmd:"잡아라!",keys:[kE,{t:"2초 누르고 있기"}],lim:2.6,
 start(g){g.h=0;g.x=0;},key(){},tick(g,dt){if(K.KeyE)g.h+=dt;else{g.x+=dt;}if(g.h>=2)return end(1,"자전거를 붙잡았다!",P10,"승객이 고마워했다");if(g.t>this.lim||g.x>1)return end(0,"정강이를 찍혔다!",bad("체력 -8"),"핸들을 놓쳤다");},
 draw(g){bg(this.bg,.1);const a=760-g.x*170,q=K.KeyE?Math.sin(T()*40)*4:0;spr("bk",960,655,310);bike(a+q,668,1.25,-g.x*6);spr("mgrab",a-240+(K.KeyE?14:-30),670,310);pill("나",a-240,130,1);pill("자전거를 끌고 탄 승객",970,100);bub("어어! 잡아 주세요!",970,60,{nt:1});if(!K.KeyE)t("드르륵",a,440,36,"#fff",{st:9});box(this,g.h/2,"#7be0a4","붙잡은 시간");clock(1-g.t/this.lim);},
 res(ok){bike(700,650,1.15,0);if(ok){joy(400);spr("bk",920,650,300);bub("고맙습니다!",930,120,{z:30});}else{spr("oops",430,650,300,{rot:.12});spr("bk",950,650,300);bub("앗, 괜찮으세요?!",940,120,{z:28});}}},
chin:{old:1,bg:"bg_door",name:"박자 맞추기",who:"손잡이에서 운동하는 승객",say:"다리가 이쪽으로 날아온다",cmd:"피해라!",keys:[kSp,{t:"고리가 겹칠 때 세 번"}],
 start(g){beats(g,3,.9,.6);g.h=0;},key(g,c){if(c!=="Space")return;const o=beatKey(g,.15);if(o==null)return;g.h=.28;if(o){pop("휙!",400,230,GR,46);SFX.step();}else g.end=.25;},
 tick(g,dt){g.h-=dt;if(beatMiss(g,.15))g.end=.25;if(g.end){g.end-=dt;if(g.end<=0)return end(0,"다리에 맞았다!",bad("체력 -3"),"박자를 놓쳤다");}else if(g.r.length===3&&g.t>g.at[2]+.35)return end(1,"세 번 다 피했다!",P5,"승객이 머쓱해했다");},
 draw(g){bg(this.bg,.1);const ph=(g.t-g.at[0])/.6*TAU,s=Math.max(0,Math.cos(ph))*.62+.05,L=1.95*300,hx=900,hy=70;x.strokeStyle=I;x.lineWidth=20;x.beginPath();x.moveTo(740,hy);x.lineTo(1060,hy);x.stroke();x.strokeStyle="#dfe6ee";x.lineWidth=11;x.stroke();spr("pu"+(Math.cos(ph)>0?0:1),hx-Math.sin(s)*L,hy+Math.cos(s)*L-(Math.cos(ph)>0?0:110),300,{rot:s});spr("ms",g.h>0?300:420,665,300,{rot:g.h>0?-.28:0});pill("나",g.h>0?200:410,110,1);pill("운동하는 승객",hx+170,120);t(Math.floor(g.t/1.2)+17+"개!",hx+190,190,34,"#fff",{st:9});box(this,null);rings(g,640,540);},
 res(ok){if(ok){joy(430);spr("pu0",860,560,280);bub("아… 거기 계셨네요",880,60,{z:26,nt:1});}else{spr("oops",400,650,300,{rot:-.3});spr("pu1",800,560,300,{rot:.4});t("퍽!",560,300,70,RD,{st:13,w:900});}}},
soup:{old:1,bg:"bg_seatp",name:"국물 피하기",who:"음식 먹는 승객",say:"덜컹! 국물이 튄다",cmd:"피해라!",keys:[kA,kD,{t:"안 오는 쪽으로 한 번"}],
 start(g){g.d=pick([-1,1]);g.p=0;g.l=0;},key(g,c){if(!g.p&&(c==="KeyA"||c==="KeyD")){g.p=c==="KeyA"?-1:1;SFX.step();}},
 tick(g,dt){g.l+=((g.p||0)-g.l)*Math.min(1,dt*14);if(g.t>1.5)return g.p===-g.d?end(1,"국물을 피했다!",P5,"옷에 한 방울도 안 튀었다"):end(0,"앗 뜨거!",bad("체력 -5"),g.p?"국물 쪽으로 피했다":"가만히 있었다");},
 draw(g){bg(this.bg,.06);seat("eat1",850,{rot:Math.sin(T()*20)*.02});seat("innocent",490,{rot:g.l*.34});const u=cl(g.t/1.5,0,1),tx=490+g.d*130;x.save();x.setLineDash([14,10]);x.lineWidth=6;x.strokeStyle=R;x.fillStyle="rgba(229,72,77,.25)";x.beginPath();x.ellipse(tx,560,95,30,0,0,TAU);x.fill();x.stroke();x.restore();
  for(let i=0;i<5;i++){const v=cl(u-i*.03,0,1),a=800+(tx-800)*v+Math.sin(i*3)*18,b=400-Math.sin(v*Math.PI*.82)*300+v*70+Math.cos(i*5)*14;x.fillStyle="#d8621e";x.strokeStyle=I;x.lineWidth=4;x.beginPath();x.arc(a,b,22-i*3,0,TAU);x.fill();x.stroke();}
  x.fillStyle="#fff";x.strokeStyle=I;x.lineWidth=5;x.beginPath();x.arc(800,430,44,0,Math.PI);x.closePath();x.fill();x.stroke();arrow(tx,330,g.d,R);t(g.d<0?"왼쪽!":"오른쪽!",tx,280,36,"#fff",{st:9});pill("나",470,150,1);pill("음식 먹는 승객",880,130);bub("어어어!",880,92,{nt:1,z:28});box(this,1-u,Y,"맞기까지");},
 res(ok){if(ok){spr("innocent",430,640,310);spr("eat0",840,640,310);bub("아이고, 죄송합니다",850,130,{z:26});t("휴~",330,250,40,"#fff",{st:10});}else{spr("wake",430,640,310,{rot:Math.sin(T()*34)*.03});for(let i=0;i<6;i++){x.fillStyle="#d8621e";x.beginPath();x.arc(360+i*30,330+(i%3)*40,12,0,TAU);x.fill();}spr("eatlook",840,640,310);bub("어머, 어떡해!",850,130,{z:28});}}},
exit:{old:1,bg:"bg_door",name:"비집고 내리기",who:"문 앞에서 안 비키는 승객",say:"폰만 보며 내릴 문을 막고 섰다",cmd:"비집어라!",keys:[kA,kD,{t:"번갈아 여섯 번"}],lim:4,
 start(g){g.n=0;g.f=0;g.last=null;},key(g,c){if(alt(g,c)){g.n++;SFX.step();pop(pick(["끙!","좀!","잠시만요!"]),rnd(420,520),250,"#fff",38);if(g.n>=6)return g.t<=2?end(1,"제때 내렸다!",P5,"문이 열리자마자 내렸다"):end(1,"겨우 내렸다!",[],"2초가 지나 포인트는 없음");}},
 tick(g){if(g.t>this.lim)return end(0,"밀치고 내렸다!",bad("민폐 +8","체력 -3"),"여섯 번을 못 채웠다");},
 draw(g){bg(this.bg,.06);const k=g.n/6;spr("db"+(k>.3?1:0),650+k*190,655,285,{rot:k*.16});spr("mrun",430+k*110,668,300,{rot:(g.f?1:-1)*.04});pill("나",430+k*110,120,1);pill("안 비키는 승객",660+k*190,84);if(k>.3)bub("어, 어…?",860+k*60,190,{d:-60});t(g.t<2?"도착까지 "+(2-g.t).toFixed(1):"문이 열려 있음 "+(4-g.t).toFixed(1),1000,592,20,g.t<2?"#fff":RD,{st:6,al:"right"});box(this,k,"#7be0a4",g.n+" / 6번");clock(1-g.t/4);},
 res(ok){if(ok){joy(430);spr("db1",860,650,300);bub("아, 죄송해요. 폰 보느라",860,120,{z:26});}else{spr("mrun",560,650,300);spr("db1",860,650,300,{rot:.4});bub("아야! 왜 밀어요!",840,140,{z:30});}}},

/* 지금 모습 그대로인 다섯 */
swat:{old:1,bg:"bg_seatp",name:"가방 쳐내기",who:"가방 던지는 승객",say:"빈자리를 맡으려고 가방을 던진다",cmd:"쳐내라!",keys:[kSp,{t:"고리가 겹칠 때"}],
 start(g){g.st="warn";g.s=0;g.h=0;},key(g,c){if(c!=="Space"||g.st!=="fly"||g.h)return;g.h=.01;g.ok=g.s>=.82&&g.s<=1.06;if(g.ok){SFX.pop();g.st="hit";g.s=0;pop("팡!",640,250,GR,80);Sh(.2);}else SFX.tick();},
 tick(g,dt){g.s+=dt;if(g.h)g.h+=dt;if(g.st==="warn"&&g.s>1.5){g.st="fly";g.s=0;SFX.step();}else if(g.st==="fly"&&g.s>1.07)return end(0,"가방에 맞았다!",bad("체력 -9"),g.h?"너무 일찍 휘둘렀다":"가만히 있었다");else if(g.st==="hit"&&g.s>.6)return end(1,"가방을 쳐냈다!",P5,"가방이 주인에게 돌아갔다");},
 draw(g){bg(this.bg);const w=g.st==="warn";spr(w?"th0":g.st==="hit"?"th2":"th1",1000,620,300,{rot:w?Math.sin(T()*16)*.03:0});pill("가방 던지는 승객",1010,90);if(w){sbag(1105,250,.7,.4+Math.sin(T()*16)*.1);t("!",860,220,90,Y,{st:16,w:900});}
  if(g.st==="fly"){const u=cl(g.s,0,1),a=920+(640-920)*u,b=300-Math.sin(u*Math.PI)*110+u*60,r=70+(1-u)*230;x.lineWidth=12;x.strokeStyle="#2fe07a";x.beginPath();x.arc(640,350,76,0,TAU);x.stroke();x.strokeStyle=u>.82?"#2fe07a":"#fff";x.lineWidth=8;x.beginPath();x.arc(640,350,r,0,TAU);x.stroke();sbag(a,b,.5+u*1.1,u*7);}
  if(g.st==="hit"){const u=cl(g.s/.6,0,1);sbag(640+u*380,350-Math.sin(u*Math.PI)*220-u*60,1.6-u,-u*14);star(640,350,90*(1-u));}
  if(g.h){const u=cl(g.h/.12,0,1);arm(120,790,190+u*430,520-u*110,"#a9cdf5",90);mitt(190+u*430,505-u*110,2.1);}else{arm(60,790,190,520,"#a9cdf5",90);mitt(190,505,2);}box(this,null);if(g.st==="fly"&&!g.h)t(g.s>.82?"지금!":"아직…",400,682,20,g.s>.82?"#2fe07a":"#c9d2da",{al:"left"});},
 res(ok){if(ok){joy(430);spr("th2",860,650,300);sbag(760,250,1,T()*4);bub("내 가방!",880,110,{z:32});}else{spr("oops",430,650,300);sbag(520,300,1.2,.4);spr("th1",860,650,300);bub("거기 제 자리예요!",870,110,{z:28});}}},
stare:{old:1,mouse:1,bg:"bg_seatp",name:"노려보기",who:"스피커로 영상 보는 승객",say:"이어폰 없이 크게 틀고 있다",cmd:"노려봐!",keys:[{t:"마우스로 얼굴을 3초 보기"}],lim:9,
 start(g){g.f=0;g.ax=0;g.ay=0;g.on=0;M.x=640;M.y=360;},key(){},
 face(g){return [868+Math.sin(g.t*1.3)*30,212+Math.sin(g.t*2.1)*6];},
 tick(g,dt){const tx=(M.x-640)*.8,ty=(M.y-360)*.7;g.ax+=(tx-g.ax)*Math.min(1,dt*12);g.ay+=(ty-g.ay)*Math.min(1,dt*12);const [a,b]=this.face(g);g.on=Math.hypot(640+g.ax-a,360+g.ay-b)<92;g.f=Math.max(0,g.f+(g.on?dt:-dt*1.5));if(g.f>=3)return end(1,"소리를 껐다!",P10,"눈이 마주치자 멋쩍어했다");if(g.t>this.lim)return end(0,"소리가 더 커졌다!",[],"노려보다 말았다");},
 draw(g){x.save();x.translate(-g.ax,-g.ay);x.save();x.translate(640,360);x.scale(1.9,1.9);x.translate(-640,-360);bg("bg_seatp");x.restore();const dx=Math.sin(g.t*1.3)*36;spr(g.f>1.2?"sp1":"sp0",890+dx*.4,760,440,{rot:dx*.0012});const v=1-g.f/3;for(let i=0;i<4;i++){const l=(T()*.6+i/4)%1;t(["♪","♬","♪","♫"][i],1010+l*150+Math.sin(l*9+i)*22,420-l*260,(30+l*34)*(.5+v*.6),Y,{st:9});}pill("영상 보는 승객",900+dx*.4,150);x.restore();
  const q=x.createRadialGradient(640,360,240,640,360,760);q.addColorStop(0,"rgba(229,72,77,0)");q.addColorStop(1,"rgba(229,72,77,"+g.f/3*.5+")");x.fillStyle=q;x.fillRect(0,0,W,H);
  x.lineWidth=7;x.strokeStyle="rgba(255,255,255,.55)";x.beginPath();x.arc(640,360,40,0,TAU);x.stroke();x.strokeStyle=g.on?R:Y;x.beginPath();x.arc(640,360,40,-Math.PI/2,-Math.PI/2+TAU*g.f/3);x.stroke();x.fillStyle=g.on?R:"#fff";x.strokeStyle=I;x.lineWidth=2;x.beginPath();x.arc(640,360,8,0,TAU);x.fill();x.stroke();if(g.on)t("찌릿",640,300,34+g.f*6,"#fff",{st:9});box(this,g.f/3,R,"노려본 시간");clock(1-g.t/this.lim);},
 res(ok){if(ok){spr("mglare",430,640,310);spr("sp2",860,640,320);bub("죄송합니다…",860,130,{z:28});}else{spr("mglare",430,640,310);spr("sp0",860,640,320);for(let i=0;i<4;i++)t("♬",700+i*110,180+Math.sin(T()*6+i)*20,70,Y,{st:12});}}},
bar3:rival("타이밍 바","초록에서 멈춰라!",[kE,{t:"초록에서 한 번"}],{
 start(g){g.gc=rnd(.42,.76);},key(g,c){if(c!=="KeyE")return;const u=g.t/.95,d=Math.abs(u-g.gc);if(d<=.08)return end(1,"깔끔하게 앉았다!",[],"초록에 맞췄다");if(d<=.17)return end(1,"밀치고 앉았다!",bad("민폐 +8"),"초록에서 조금 벗어났다");return end(0,u<g.gc?"너무 일렀다!":"너무 늦었다!",u<g.gc?bad("민폐 +6"):[],"맞수가 앉았다");},
 tick(g){if(g.t>.95)return end(0,"놓쳤다!",[],"맞수가 앉았다");},
 hud(g){const a=276,w=730,z=(p,q,c)=>{x.fillStyle=c;x.fillRect(a+w*cl(p,0,1),658,w*(cl(q,0,1)-cl(p,0,1)),26);};x.save();rr(a,658,w,26,10);x.clip();z(0,1,"#8d3a42");z(g.gc-.17,g.gc+.17,"#d8902a");z(g.gc-.08,g.gc+.08,"#2fb36a");x.restore();x.fillStyle="#fff";x.fillRect(a+w*cl(g.t/.95,0,1)-4,650,8,42);}}),
push3:rival("엉덩이 밀기","밀어라!",[kA,kD,{t:"번갈아 빨리"}],{
 start(g){g.f=0;g.v=.5;g.last=null;g.h=9;},key(g,c){if(!alt(g,c))return;g.v=cl(g.v+.062,0,1);g.h=0;SFX.step();if(g.v>=1)return g.t<=2?end(1,"깔끔하게 앉았다!",[],g.t.toFixed(1)+"초 만에 밀어냈다"):end(1,"밀치고 앉았다!",bad("민폐 +8"),"2초가 넘으면 민폐");},
 tick(g,dt){g.h+=dt;g.v-=.25*dt;if(g.v<=0||g.t>3.5&&g.v<=.5)return end(0,"밀려났다!",[],"맞수가 앉았다");if(g.t>3.5)return end(1,"밀치고 앉았다!",bad("민폐 +8"),"2초가 넘으면 민폐");},
 off:g=>(g.v-.5)*170,hud(g){const a=276,w=730;x.save();rr(a,658,w,26,13);x.clip();x.fillStyle="#d93a7c";x.fillRect(a,658,w,26);x.fillStyle="#2f6fdb";x.fillRect(a,658,w*g.v,26);x.restore();x.fillStyle="#fff";x.fillRect(a+w*g.v-4,650,8,42);t("나",a+16,678,16,"#fff",{al:"left"});t("맞수",a+w-14,678,16,"#fff",{al:"right"});if(g.h<.15)t("끙!",560,240,48,"#fff",{st:12,w:900});}}),
first3:rival("먼저 움직이기","지금이 아니야!",[kE,{t:"\"지금!\"에 한 번"}],{
 start(g){const n=Math.random()*3|0;g.go=rnd(1.2,3)+n*.3;g.fe=[];for(let i=0;i<n;i++)g.fe.push(rnd(.35,g.go-.5));},key(g,c){if(c!=="KeyE")return;const d=g.t-g.go;if(d<0)return end(0,"너무 일렀다!",bad("민폐 +6"),"먼저 움직여 부딪혔다");if(d<=.4)return end(1,"깔끔하게 앉았다!",[],d.toFixed(2)+"초");return end(1,"밀치고 앉았다!",bad("민폐 +8"),d.toFixed(2)+"초. 0.4초 안이면 깔끔");},
 tick(g){if(g.t>g.go+.65)return end(0,"놓쳤다!",[],"맞수가 먼저 앉았다");},
 opp(g){let j=0;for(const f of g.fe)if(g.t>f&&g.t<f+.3)j=Math.sin((g.t-f)/.3*Math.PI)*-30;if(g.t>g.go)j=-90*ez((g.t-g.go)/.5);return j;},
 hud(g){const go=g.t>=g.go,f=g.fe.some(q=>g.t>q&&g.t<q+.45);if(go){x.save();x.translate(640,300);x.fillStyle=R;x.strokeStyle="#fff";x.lineWidth=9;x.beginPath();for(let i=0;i<20;i++){const a=i/20*TAU,r=i%2?120:175;x.lineTo(Math.cos(a)*r*1.2,Math.sin(a)*r*.75);}x.closePath();x.fill();x.stroke();x.restore();t("지금!",640,328,80,Y,{st:16,w:900});}else t(f?"움찔":"…",f?900:640,f?110:310,f?40:70,"#fff",{st:11,w:900});t(go?"지금! E":"신호를 기다리기. 맞수의 움찔에 속지 않기",276,680,18,go?"#2fe07a":"#c9d2da",{al:"left"});}})
});
/* 맞수: 나와 맞수가 칸 둘에 나란히 */
function rival(name,cmd,keys,o){const pic=(a,b,w,h2,im,lab,col,bgc)=>{x.save();rr(a,b,w,h2,8);x.fillStyle=bgc;x.fill();x.save();x.clip();if(im.naturalWidth){const z=h2*1.42,q=z*im.naturalWidth/im.naturalHeight;x.drawImage(im,a+w/2-q/2,b+18,q,z);}x.restore();x.lineWidth=6;x.strokeStyle=Y;x.stroke();x.fillStyle=col;x.fillRect(a,b+h2-38,92,38);t(lab,a+46,b+h2-11,22,"#fff");x.restore();};
 return Object.assign({old:1,bg:"bg_seatp",name,cmd,keys,who:"맞수",say:"빈자리 하나를 두고 마주쳤다",
  draw(g){bg("bg_seatp",.42);const f=o.off?o.off(g):0,j=o.opp?o.opp(g):0,s=o.off?Math.sin(T()*46)*3:0;pic(150+f+s,130,400,330,IM.soMe,"나","#2f6fdb","#2c3f63");pic(730+f-s+j,130,400,330,IM.soOpp,"맞수","#d93a7c","#4a2b45");box({name,keys},null);o.hud(g);},
  res(ok){if(ok){spr("innocent",560,640,320);pic(820,150,300,250,IM.soOpp,"맞수","#d93a7c","#4a2b45");bub("에이~",970,130,{z:28,nt:1});}else{spr("sad",420,650,300);pic(740,130,360,300,IM.soOpp,"맞수","#d93a7c","#4a2b45");bub("먼저 앉습니다~",920,110,{z:28,nt:1});}}},o);}
document.querySelectorAll("[data-g]").forEach(b=>{if(!G[b.dataset.g])b.disabled=true;});
})();
