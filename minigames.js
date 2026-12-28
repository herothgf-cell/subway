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

/* ---------- 놀이 (시안 fun_mock.js 그대로. 바꾼 곳: end()의 값 칸은 실제로 적용된 값(index.html mpOut), 승객 이름표는 그 승객의 이름, 판매원의 팔 색은 그 승객의 소매 색, 좌석에 누운 승객은 좌석 위에) ---------- */
const kA={k:"A",c:"KeyA"},kD={k:"D",c:"KeyD"},kS={k:"S",c:"KeyS"},kSp={k:"Space",c:"Space"};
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
 res(ok,g,why){const S0=g&&g.seat?"lieS0":"roll0";if(ok){spr("cheer",440,650,300,{sy:1+Math.sin(T*14)*.03});spr("floorup",860,650,300,{sy:1+Math.abs(Math.sin(T*9))*.05});bub("종점?! 내려야 해!!",860,110,{z:32});}else if(why==="time"){spr("sad",440,650,300);spr(S0,890,430,300);t("드르렁~",990,200,40,"#fff",{st:10});}else{spr("floorup",840,650,300,{rot:Math.sin(T*30)*.03});spr("sad",430,650,300);bub("너 기관사 아니지!!",850,110,{z:32});}}}
};
const mgOf=k=>MG[k==="castL"?"cast":k];

/* ---------- 놀이의 차례 (index.html fcTick·mpKey가 부름) ---------- */
window.mpInit=function(g,F){const d=F.d={t:0,seat:F.k==="castL"};CG=g;CF=F;FX.length=0;shake=0;mgOf(F.k).start(d);SFX.go();};   // 장면을 열 때 (시안 begin)
window.mpTick=function(g,F,rdt){const d=F.d;if(!d)return;CG=g;CF=F;d.t+=rdt;mgOf(F.k).tick(d,rdt);};   // 하는 동안 (끊긴 동안·시작 알림·한마디 명령·결과 동안은 부르지 않음)
window.mpKeyDown=function(g,F,code){MK[code]=true;const d=F.d;if(!d)return;CG=g;CF=F;mgOf(F.k).key(d,code);};
addEventListener("keyup",e=>{MK[e.code]=false;});addEventListener("blur",()=>{for(const k in MK)MK[k]=false;});
window.MPG={roll:1,cups:1,cast:1};   // 그릴 수 있는 새 놀이 (index.html mpHas). 다음 묶음은 여기와 MG에 놀이를 하나씩 더한다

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
const PC=[4.4,1.15,1.0,30];   // 내 자세 카메라 (newgames-cut.js pose)
const ME_POSE={   // 내 자세: newgames-cut.js의 값 그대로
  cheer:()=>{const p=me();p.eyes("closed");R(p,1,[.3,.85,.05]);R(p,-1,[-.3,.85,.05]);p.legs[0].th.rotation.x=-.5;p.legs[0].shn.rotation.x=.9;return shot(st(p,.15),PC,640,720);},
  sad:()=>{const p=me();p.eyes("closed");p.torso.rotation.x=.45;p.neck.rotation.x=.45;R(p,1,[.12,-.05,.2]);R(p,-1,[-.12,-.05,.2]);return shot(st(p,.3),PC,640,720);},
  mic:()=>{const p=me();p.eyes("closed");R(p,1,[.1,.52,.26]);R(p,-1,[-.1,.52,.26]);p.neck.rotation.x=-.2;p.torso.rotation.x=-.12;return shot(st(p,.5),PC,640,720);},
  oops:()=>{const p=me();p.eyes("wide");R(p,1,[.12,.5,.24]);R(p,-1,[-.12,.5,.24]);p.torso.rotation.x=-.12;p.neck.rotation.set(-.05,.35,0);return shot(st(p,.45),PC,640,720);},
  push0:()=>mePush(0),push1:()=>mePush(1)};
function mePush(i){const p=me();p.torso.rotation.x=.95;p.neck.rotation.x=-.6;R(p,1,[.13,i?.3:.36,.45]);R(p,-1,[-.13,i?.36:.3,.45]);legs(p,i?[-1.0,1.2]:[.35,.5],i?[.35,.5]:[-1.0,1.2]);const g=st(p,PI/2+.5);p.root.position.y=.74;return shot(g,[3.6,2.9,.5,34],600,700);}
function pRoll(p,i,drunk,yaw,cam){const q=pas(p,drunk?{blush:true}:null);q.eyes("closed");R(q,1,[.26,-.03,.06]);R(q,-1,[-.26,-.03,.06]);q.neck.rotation.z=.12;q.root.rotation.y=i*PI/4;const a=G3();a.add(q.root);a.rotation.x=-PI/2;a.position.set(0,.2,.08);const y=G3();y.add(a);y.rotation.y=yaw;return shot(y,cam,640,560);}   // 누워서 구르는 몸 (i: 몸을 굴린 정도 ×45도)
function pUp(p,drunk){const q=pas(p,drunk?{blush:true,brow:"angry"}:{brow:"angry"});q.eyes("wide");R(q,1,[.36,.72,.1]);R(q,-1,[-.36,.72,.1]);return shot(st(q,0),[4.2,1.7,1.1,30],520,680);}   // 벌떡 일어남
function pVend(p,i){const q=pas(p,{mouth:"smile"});if(i<2){q.arms[1].sh.visible=q.arms[-1].sh.visible=false;}   // 판매원 (손은 2D로 그림)
  if(i===0)q.neck.rotation.x=.12;else if(i===1){q.eyes("closed");q.neck.rotation.set(-.35,0,.15);q.torso.rotation.x=-.12;}else{q.eyes("wide");R(q,1,[.3,.82,.12]);R(q,-1,[-.3,.82,.12]);}return shot(st(q,0),[4.2,1.6,.93,28],560,760);}
const P_POSE={   // 그 승객의 그림: 놀이(장면 키)마다
  cups:{vend0:p=>pVend(p,0),vend1:p=>pVend(p,1),vend2:p=>pVend(p,2)},
  roll:Object.assign({floorup:p=>pUp(p,1)},...[0,1,2,3,4,5,6,7].map(i=>({["roll"+i]:p=>pRoll(p,i,1,.66,[3.6,2.9,.12,32])}))),
  cast:{roll0:p=>pRoll(p,0,1,.66,[3.6,2.9,.12,32]),roll7:p=>pRoll(p,7,1,.66,[3.6,2.9,.12,32]),floorup:p=>pUp(p,1)},
  castL:{lieS0:p=>pRoll(p,0,0,PI/2,[3.4,1.9,.3,32]),lieS7:p=>pRoll(p,7,0,PI/2,[3.4,1.9,.3,32]),floorup:p=>pUp(p,0)}};   // 좌석에 누운 승객: 몸이 좌석을 따라 눕게(옆으로), 좌석을 보는 카메라 높이로. 취객이 아니라 붉은 뺨 없음
const ME_OF={cups:["cheer","sad"],roll:["push0","push1","cheer","oops"],cast:["mic","cheer","sad"],castL:["mic","cheer","sad"]};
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
