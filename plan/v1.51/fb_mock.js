/* 08 문서 안에서만 도는 시안. 게임 코드와 상관없음. 값은 모두 가정값 */
(function(){
'use strict';
const cv=document.getElementById('fbc'),c=cv.getContext('2d'),W=1280,H=720,FONT='"Pretendard","Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
const out=document.getElementById('fbres'),btn=document.getElementById('fbgo'),sel=document.getElementById('fbg');
const NAME={meet:'처음 만났을 때',smell:'또 만났을 때 · 냄새',rival:'맞수',exc:'잠시만요를 얻었을 때'};
const HELP={meet:'구경거리 승객이 나타납니다. 소개 장면은 아무 키로 넘기고, 박수는 고리가 겹칠 때 Space 세 번.',smell:'냄새나는 승객이 다가와 있습니다. Space를 누르고 있으면 숨을 참습니다(4초까지).',rival:'도입 뒤 바로 미니게임이 시작됩니다. 도입 동안 S는 물러서기.',exc:'처음 탈락한 뒤의 카드와, 다음 판에서 처음 길이 막혔을 때입니다.'};
const GAME={push:'엉덩이 밀기',first:'먼저 움직이기',bar:'타이밍 바'};
const I={};for(const [k,u] of Object.entries({show:'fb_show_bg.jpg',showF:'fb_show_fg.webp',walk:'fb_show_walk.webp',showC:'fb_show_cut.webp',sm:'fb_smell_bg.jpg',smF:'fb_smell_fg.webp',smP:'fb_smell_p.webp',smC:'fb_smell_cut.webp',so:'fb_so_bg.jpg',opp:'fb_so_opp.webp',me:'fb_so_me.webp',over:'fb_over.jpg'})){I[k]=new Image();I[k].src='img/'+u;}
const DARK='#1f2636',YEL='#F2B705',GRN='#18b25a',RED='#e5484d',INK='#1f2a44';
const R51=[[594,522],[571,515],[552,505],[538,494],[528,482],[524,469],[525,457],[530,445],[538,435],[549,426],[562,418],[577,412],[593,407],[609,404],[627,402],[644,402],[662,404],[678,407],[694,412],[709,418],[722,426],[732,435],[740,445],[744,457],[744,469],[739,482],[730,494],[715,505],[695,515],[672,522],[646,525],[620,525]];
const R102=[[526,639],[470,616],[429,586],[405,553],[396,520],[399,490],[411,463],[429,440],[451,420],[477,404],[504,392],[533,382],[562,375],[592,370],[621,368],[651,368],[681,370],[710,375],[739,382],[767,392],[794,405],[819,421],[841,440],[858,463],[869,490],[870,520],[859,553],[834,586],[792,616],[735,640],[666,652],[594,652]];
const PUFF=Array.from({length:26},(_,i)=>{const a=i*2.399,r=.18+.8*((i*7%26)/26);return {a,r,s:.7+.6*((i*5%13)/13),p:(i*11%26)/26};});
const mNow=()=>document.querySelector('input[name=fb]:checked').value,rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),eo=u=>1-Math.pow(1-cl(u,0,1),3);
let S=null,last=0,lastG='',keysDown={},hot=[];

/* 그리는 도구 */
const rr=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
const box=(x,y,w,h,r,f,s,lw)=>{rr(x,y,w,h,r);if(f){c.fillStyle=f;c.fill();}if(s){c.lineWidth=lw||3;c.strokeStyle=s;c.stroke();}};
const tx=(s,x,y,sz,col,al,wt)=>{c.font=(wt||700)+' '+sz+'px '+FONT;c.fillStyle=col;c.textAlign=al||'left';c.fillText(s,x,y);return c.measureText(s).width;};
const otx=(s,x,y,sz,col,rot)=>{c.save();c.translate(x,y);if(rot)c.rotate(rot);c.font='900 '+sz+'px '+FONT;c.textAlign='center';c.lineJoin='round';c.lineWidth=sz/5;c.strokeStyle=INK;c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore();};
const kb=(s,x,y,w,on,code)=>{box(x,y,w,30,6,on?YEL:'#fff');tx(s,x+w/2,y+21,16,'#1d2320','center',800);if(code)hot.push([x-10,y-10,w+20,50,code]);};
const img=(k,x,y,w,h)=>{const i=I[k];if(i.complete&&i.naturalWidth)w?c.drawImage(i,x,y,w,h):c.drawImage(i,x,y);};
const pill=(s,x,y,f,rx)=>{c.font='800 16px '+FONT;const w=c.measureText(s).width+24,cx=rx||x+w/2+20;box(x-w/2,y-13,w,27,13,YEL,INK,2.5);tx(s,x,y+6,16,INK,'center',800);if(f!=null){c.lineWidth=6;c.strokeStyle='rgba(20,26,34,.55)';c.beginPath();c.arc(cx,y,10,0,7);c.stroke();c.strokeStyle='#5cc3f2';c.beginPath();c.arc(cx,y,10,-Math.PI/2,-Math.PI/2+Math.PI*2*cl(f,0,1));c.stroke();}};
const line=(x,y,w,f,col)=>{c.fillStyle='rgba(255,255,255,.22)';c.fillRect(x,y,w,4);c.fillStyle=col||'#fff';c.fillRect(x,y,w*cl(f,0,1),4);};
const win=(x,y,w,h)=>box(x,y,w,h,12,'rgba(20,26,34,.96)',YEL,3);
const dim=a=>{c.fillStyle='rgba(12,16,24,'+a+')';c.fillRect(0,0,W,H);};
const bub=(s,x,y,sz)=>{c.font='800 '+(sz||18)+'px '+FONT;const w=c.measureText(s).width+26,h=(sz||18)+20;c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(x-7,y+h-3);c.lineTo(x,y+h+12);c.lineTo(x+9,y+h-3);c.closePath();c.fill();c.stroke();rr(x-w/2,y,w,h,10);c.fill();c.stroke();c.fillStyle='#fff';c.fillRect(x-6,y+h-6,13,5);tx(s,x,y+h/2+(sz||18)*.36,sz||18,'#1d2320','center',800);};
function hudFix(v){box(84,78,124,20,0,DARK);if(v!=null){box(912,43,182,11,5,'#3a4452');box(912,43,Math.max(10,182*cl(v,0,100)/100),11,5,v<25?RED:GRN);c.fillStyle=DARK;c.fillRect(1098,36,38,26);tx(String(Math.round(v)),1132,55,17,'#fff','right',700);}}   // 정거장 문구를 뺀 모습, 체력
function fg(k){c.save();c.beginPath();c.rect(0,176,W,492);c.clip();c.beginPath();c.rect(0,0,W,H);c.rect(20,556,204,112);c.clip('evenodd');img(k,0,0);c.restore();}   // 나와 가까운 승객을 위에 다시
function sprite(k,cx,by,h,flip){const i=I[k];if(!i.naturalWidth)return;const w=h*i.naturalWidth/i.naturalHeight;c.save();c.translate(cx,by-h);if(flip)c.scale(-1,1);c.drawImage(i,-w/2,0,w,h);c.restore();}
let softC=null;function soft(){const i=I.so;if(softC||!i.naturalWidth)return softC;softC=document.createElement('canvas');softC.width=W;softC.height=H;const q=softC.getContext('2d');q.drawImage(i,0,0);q.save();q.beginPath();q.rect(0,68,W,582);q.clip();q.filter='blur(7px)';q.drawImage(i,0,0);q.restore();return softC;}
let lineC=null;function rim(){const i=I.walk;if(lineC||!i.naturalWidth)return lineC;const w=i.naturalWidth,h=i.naturalHeight,g=6,mk=()=>{const e=document.createElement('canvas');e.width=w+g*2;e.height=h+g*2;return e;};lineC=mk();const q=lineC.getContext('2d');for(let k=0;k<20;k++)q.drawImage(i,g+Math.cos(k/20*Math.PI*2)*g*.8,g+Math.sin(k/20*Math.PI*2)*g*.8);q.globalCompositeOperation='source-in';q.fillStyle=YEL;q.fillRect(0,0,w+g*2,h+g*2);q.globalCompositeOperation='destination-out';q.drawImage(i,g,g);q.globalCompositeOperation='destination-over';q.globalAlpha=.42;q.drawImage(i,g,g);return lineC;}
function cutBox(x,y,w,h,k,label,col,o){o=o||{};c.save();c.translate(x+w/2,y+h/2);c.rotate(o.rot||0);c.translate(-w/2,-h/2);c.save();rr(0,0,w,h,4);c.clip();c.fillStyle=o.bg||'#2b3340';c.fillRect(0,0,w,h);
  c.fillStyle='rgba(255,255,255,.05)';for(let i=-4;i<12;i++){c.beginPath();c.moveTo(i*44,h);c.lineTo(i*44+22,h);c.lineTo(i*44+140,0);c.lineTo(i*44+118,0);c.closePath();c.fill();}
  sprite(k,w*(o.cx||.5)+(o.dx||0),h*(o.by||1.42),h*(o.k||1.35),o.flip);c.restore();c.lineWidth=5;c.strokeStyle=YEL;c.strokeRect(0,0,w,h);
  c.font='900 18px '+FONT;const lw=c.measureText(label).width+28;c.fillStyle=col||YEL;c.fillRect(-2,h-30,lw,32);tx(label,lw/2-2,h-8,18,col?'#fff':INK,'center',900);c.restore();}

/* 시작 */
function start(){const m=mNow();S={m,t:0,pt:0,hp:m==='smell'?84:88,res:null,rt:0,fx:[],pts:0,nu:0};
  if(m==='meet')Object.assign(S,{ph:'warn',pt:0,beats:[],cl:null});
  else if(m==='smell')Object.assign(S,{br:4,cd:0,burst:0,loss:0});
  else if(m==='rival'){let g=sel.value;if(!g){const a=Object.keys(GAME).filter(k=>k!==lastG);g=a[Math.random()*a.length|0];}lastG=g;Object.assign(S,{g,ph:'intro',pt:0});}
  else Object.assign(S,{ph:'card',pt:0,cd:0});
  btn.textContent='다시 하기';out.textContent=HELP[m];try{cv.focus({preventScroll:true});}catch(e){}}
const fx=(txt,col,x,y,sz)=>S.fx.push({txt,col,x,y,sz:sz||34,t:0});
const ph=k=>{S.ph=k;S.pt=0;};
function done(txt,sub,col){S.res={txt,sub,col:col||YEL};S.rt=0;out.textContent=NAME[S.m]+(S.g?' · '+GAME[S.g]:'')+' · '+txt+' · '+sub;}

/* 진행 */
const CARD=2.7,INTRO=1.8,PUSH=3.5;
function upd(dt){const s=S;for(let i=s.fx.length-1;i>=0;i--)if((s.fx[i].t+=dt)>1.1)s.fx.splice(i,1);if(s.res){s.rt+=dt;return;}s.pt+=dt;
  if(s.m==='meet'){
    if(s.ph==='warn'){s.t+=dt;if(s.pt>1.3)ph('card');}
    else if(s.ph==='card'){if(s.pt>CARD)goWalk();}
    else{s.t+=dt;const C=s.cl;if(C)while(C.i<3&&s.pt>C.at[C.i]+.2){C.r[C.i]='bad';C.i++;}
      if(s.pt>6.2){const n=C.r.filter(x=>x==='ok').length;done(n===3?'박수 성공! +5P':'구경거리 승객이 지나갔다',n===3?'세 번 모두 맞춤':'맞춤 '+n+' / 3 · 벌은 없음',n===3?'#2fe07a':YEL);}}}
  else if(s.m==='smell'){s.t+=dt;const inR=s.pt>1.1,hold=!!keysDown.Space&&s.cd<=0&&inR;s.hold=hold;
    if(s.cd>0)s.cd-=dt;
    if(hold){s.br-=dt;if(s.br<=0){s.br=0;s.cd=1.5;s.hp-=8;s.loss+=8;fx('푸하!','#fff',560,300,46);fx('체력 -8','#ff5a4d',1010,170);}}
    else{s.br=Math.min(4,s.br+dt);if(inR){const k=2.5*dt;s.hp-=k;s.loss+=k;}}
    if(s.pt>15)done('15초 동안 체력 -'+Math.round(s.loss),'그냥 두면 -35 · 지금 게임이면 -21',YEL);}
  else if(s.m==='rival'){
    if(s.ph==='intro'){if(s.pt>INTRO){ph('name');}}
    else if(s.ph==='name'){if(s.pt>.7){ph('play');s.f=.5;s.k=null;s.feint=[];if(s.g==='first'){const n=Math.random()*3|0,T=rnd(1.2,3)+n*.3;s.go=T;for(let i=0;i<n;i++)s.feint.push(rnd(.35,T-.5));s.feint.sort((a,b)=>a-b);}
        if(s.g==='bar'){s.u=0;s.gc=rnd(.42,.76);s.gw=.16;s.u0=.04;}}}
    else if(s.g==='push'){s.f=cl(s.f-.25*dt,0,1);if(s.f<=0)lose('밀려났다');else if(s.pt>=PUSH){if(s.f>.5)sit('밀치고 앉았다','민폐 +8',YEL);else lose('밀려났다');}}
    else if(s.g==='first'){if(s.pt>s.go+.65)lose('놓쳤다');}
    else{s.u=s.pt/.95;if(s.u>=1)lose('놓쳤다');}}
  else{if(s.ph==='block'&&s.cd>0){s.cd-=dt;if(s.cd<9)done('다시 쓰려면 12초','한 번 써 봤으므로 Q 칸의 반짝임이 멈춤','#2fe07a');}}}
const sit=(t,sub,col)=>done(t,sub+' · 내가 앉음',col),lose=t=>done(t,'맞수가 앉음 · 벌은 없음','#ff8a80');
function goWalk(){ph('walk');S.cl={at:[2.0,2.75,3.5],i:0,r:[]};}
function press(code){const s=S;if(!s||s.res)return;
  if(s.m==='meet'){if(s.ph==='card'){if(s.pt>.5)goWalk();return;}
    if(s.ph==='walk'&&code==='Space'){const C=s.cl;if(C.i<3&&s.pt>C.at[0]-.7){const d=Math.abs(s.pt-C.at[C.i]);if(d<.5){const ok=d<=.17;C.r[C.i++]=ok?'ok':'bad';fx(ok?'짝!':'어긋남',ok?'#2fe07a':'#ff8a80',640,470,38);}}}}
  else if(s.m==='rival'){
    if(s.ph==='intro'){if(code==='KeyS')done('물러섰다 +8P','맞수가 앉음',YEL);return;}
    if(s.ph!=='play')return;
    if(s.g==='push'&&(code==='KeyA'||code==='KeyD')&&code!==s.k){s.k=code;s.f=cl(s.f+.062,0,1);s.hit=s.pt;if(s.f>=1){if(s.pt<=2)sit('깔끔!',s.pt.toFixed(1)+'초','#2fe07a');else sit('밀치고 앉았다','민폐 +8',YEL);}}
    if(s.g==='first'&&code==='KeyE'){const d=s.pt-s.go;if(d<0)done('너무 일렀다','민폐 +6 · 맞수가 앉음','#ff8a80');else if(d<=.4)sit('깔끔!',d.toFixed(2)+'초','#2fe07a');else sit('밀치고 앉았다','민폐 +8 · '+d.toFixed(2)+'초',YEL);}
    if(s.g==='bar'&&(code==='KeyE'||code==='Space')){const d=Math.abs(s.u-s.gc);if(d<=s.gw/2)sit('깔끔!','초록에 맞춤','#2fe07a');else if(d<=s.gw/2+.09)sit('밀치고 앉았다','민폐 +8',YEL);else if(s.u<s.gc)done('너무 일렀다','민폐 +6 · 맞수가 앉음','#ff8a80');else lose('놓쳤다');}}
  else if(s.m==='exc'){if(s.ph==='card'){ph('block');return;}if(code==='KeyQ'&&s.cd<=0&&s.pt>.4){s.cd=12;}}}

/* 그림 */
function draw(){hot=[];c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;const s=S,m=s?s.m:mNow();c.fillStyle='#dfe3dd';c.fillRect(0,0,W,H);
  ({meet:dMeet,smell:dSmell,rival:dRival,exc:dExc})[m](s);
  if(s)for(const f of s.fx){c.globalAlpha=cl(1.3-f.t*1.2,0,1);otx(f.txt,f.x,f.y-44*f.t,f.sz,f.col);c.globalAlpha=1;}
  if(s&&s.res){const a=eo(s.rt/.2);c.globalAlpha=a;box(390,300,500,146,16,'rgba(20,26,34,.96)',s.res.col,3);tx(s.res.txt,640,354,30,s.res.col,'center',900);tx(s.res.sub,640,388,17,'#fff','center',600);if(s.rt>.6)tx('Enter 또는 그림을 누르면 다시',640,424,14,'#9aa5b1','center',600);c.globalAlpha=1;}
  else if(!s){dim(.45);box(340,282,600,156,16,'rgba(20,26,34,.96)',YEL,3);tx(NAME[m],640,332,28,YEL,'center',900);tx({meet:'구경거리 승객 · 박수는 Space 세 번',smell:'냄새나는 승객 · Space를 누르고 있으면 숨 참기',rival:'도입 뒤 바로 미니게임 · A D 또는 E',exc:'처음 탈락한 결과 화면부터'}[m],640,370,18,'#fff','center',700);tx('그림을 누르거나 Enter: 시작',640,412,15,'#c9d2da','center',600);}}

function dMeet(s){img('show',0,0);hudFix(s?s.hp:88);const w=s&&s.ph==='walk';
  if(w){const f=s.pt/6,x=-90+f*1470,bob=Math.abs(Math.sin(s.pt*7))*7;if(f<1.02){c.save();c.beginPath();c.rect(0,132,W,538);c.clip();sprite('walk',x,706-bob,452);c.restore();
      for(let i=0;i<7;i++){const a=s.pt*2+i*1.7,tw=.5+.5*Math.sin(s.pt*6+i*2);c.globalAlpha=tw;c.fillStyle='#ffe45c';const px=x+Math.cos(a)*120,py=440+Math.sin(a*1.3)*170,q=9*tw+2;c.beginPath();c.moveTo(px,py-q);c.lineTo(px+q*.3,py-q*.3);c.lineTo(px+q,py);c.lineTo(px+q*.3,py+q*.3);c.lineTo(px,py+q);c.lineTo(px-q*.3,py+q*.3);c.lineTo(px-q,py);c.lineTo(px-q*.3,py-q*.3);c.fill();}c.globalAlpha=1;}
    fg('showF');const rm=rim();if(rm&&f<1){const k=452/I.walk.naturalHeight;c.save();c.beginPath();c.rect(0,132,W,538);c.clip();c.globalAlpha=.9;c.drawImage(rm,x-rm.width*k/2,706-bob-452-6*k,rm.width*k,rm.height*k);c.restore();}
    if(x<70){edge(1,350,'구경거리 승객',s.pt);}else if(x>1210){edge(-1,350,'구경거리 승객',s.pt);}else pill('구경거리 승객',x,226,1-f);
    if(f<1){box(470,146,340,36,18,'rgba(20,26,34,.92)');tx('모두 구경 중 · 지금은 눈이 안 마주침',628,170,17,'#fff','center',800);c.lineWidth=5;c.strokeStyle='#5cc3f2';c.beginPath();c.arc(788,164,8,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-f));c.stroke();}
    const C=s.cl;if(s.pt>.8&&!s.res&&(C.i<3||s.pt<C.at[2]+.7)){win(400,540,480,92);pill('구경거리 승객',466,540);tx('박수!',424,596,24,YEL,'left',900);tx('고리가 겹칠 때',424,618,13,'#c9d2da','left',600);
      for(let i=0;i<3;i++){const x=590+i*72,y=588;c.beginPath();c.arc(x,y,17,0,7);c.fillStyle=C.r[i]==='ok'?GRN:C.r[i]==='bad'?RED:'#3a4452';c.fill();c.lineWidth=3;c.strokeStyle=C.i===i?YEL:'#8b97a5';c.stroke();
        if(C.i===i){const d=C.at[i]-s.pt;if(d<.75){c.lineWidth=4;c.strokeStyle='#fff';c.beginPath();c.arc(x,y,17+Math.max(0,d)*46,0,7);c.stroke();}}}
      kb('Space',790,573,72,0,'Space');}}
  else{const p=s?s.pt:.9;c.save();c.globalAlpha=cl(p/.4,0,1);for(let i=0;i<3;i++)otx('♪',60+i*46,238+Math.sin(p*5+i)*12-i*14,34+i*5,'#fff',-.15+.1*i);c.restore();}
  if(s&&s.ph==='card'){const a=eo(s.pt/.25),o=s.pt>CARD-.2?eo((s.pt-CARD+.2)/.2):0;intro(a*(1-o),'showC','구경거리 승객','음악을 틀고 통로를 지나간다. 모두 그쪽을 본다',[['Space','박수: 고리가 겹칠 때 세 번. 다 맞으면 +5P'],['비켜서기','통로 한가운데서 부딪히면 체력 -5']],1-s.pt/CARD);}}
function edge(d,y,t,k){const x=d>0?34:W-34,j=Math.sin(k*9)*6*d;c.fillStyle=YEL;c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(x-16*d-j,y);c.lineTo(x+10*d-j,y-20);c.lineTo(x+10*d-j,y+20);c.closePath();c.fill();c.stroke();c.font='800 16px '+FONT;pill(t,x+d*88,y);}
/* 처음 만났을 때의 소개 장면: 시간이 멈추고 띠가 펼쳐진다 */
function intro(a,k,name,sub,rows,left){dim(.62*a);c.save();const h=330*a,y0=360-h/2;c.beginPath();c.moveTo(0,y0+22);c.lineTo(W,y0-22);c.lineTo(W,y0+h-22);c.lineTo(0,y0+h+22);c.closePath();c.save();c.clip();
  c.fillStyle='#27324a';c.fillRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.045)';for(let i=-3;i<20;i++){c.beginPath();c.moveTo(i*90,H);c.lineTo(i*90+45,H);c.lineTo(i*90+330,0);c.lineTo(i*90+285,0);c.closePath();c.fill();}
  c.fillStyle='#e8a800';c.beginPath();c.moveTo(0,150);c.lineTo(470,150);c.lineTo(380,600);c.lineTo(0,600);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.22)';for(let i=0;i<9;i++){c.beginPath();c.moveTo(210,340);c.lineTo(210+620*Math.cos(i*.7),340+620*Math.sin(i*.7));c.lineTo(210+620*Math.cos(i*.7+.22),340+620*Math.sin(i*.7+.22));c.closePath();c.save();c.beginPath();c.moveTo(0,150);c.lineTo(470,150);c.lineTo(380,600);c.lineTo(0,600);c.closePath();c.clip();c.beginPath();c.moveTo(210,340);c.lineTo(210+620*Math.cos(i*.7),340+620*Math.sin(i*.7));c.lineTo(210+620*Math.cos(i*.7+.22),340+620*Math.sin(i*.7+.22));c.closePath();c.fill();c.restore();}
  sprite(k,215-260*(1-a),690,480);
  const x=520+120*(1-a);box(x,226,150,30,15,'#fff');tx('처음 보는 승객',x+75,247,16,INK,'center',800);tx(name,x-2,312,50,'#fff','left',900);tx(sub,x,346,19,'#d5dce6','left',600);
  rows.forEach((r,i)=>{const y=372+i*42;c.font='800 16px '+FONT;const kw=Math.max(62,c.measureText(r[0]).width+24);box(x,y,kw,30,6,i?'#3a4766':'#fff');tx(r[0],x+kw/2,y+21,16,i?'#fff':'#1d2320','center',800);tx(r[1],x+kw+14,y+21,18,'#fff','left',700);});
  c.restore();c.lineWidth=6;c.strokeStyle=YEL;c.beginPath();c.moveTo(0,y0+22);c.lineTo(W,y0-22);c.moveTo(0,y0+h+22);c.lineTo(W,y0+h-22);c.stroke();c.restore();
  if(a>.9){tx('시간이 멈춰 있음 · 아무 키나 누르면 넘어감',640,590,16,'#fff','center',700);line(500,604,280,left,YEL);}}

function dSmell(s){img('sm',0,0);const t=s?s.pt:3,k=s?eo((t-.9)/1.4):1,cx=634,cy=470;
  const puff=(front)=>{for(const q of PUFF){const yy=Math.sin(q.a),fr=yy>.05;if(fr!==front)continue;const life=(t*.16+q.p)%1,x=cx+Math.cos(q.a)*q.r*225,y=cy+20+yy*q.r*125-life*150*(1-.35*q.r),r=(46+58*life)*q.s*(1+.35*yy),al=Math.sin(life*Math.PI)*(q.r<.5?.62:.42)*k;const gr=c.createRadialGradient(x,y,2,x,y,r);gr.addColorStop(0,'rgba(150,186,48,'+al+')');gr.addColorStop(.6,'rgba(136,170,52,'+al*.55+')');gr.addColorStop(1,'rgba(130,165,60,0)');c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,7);c.fill();}};
  const floor=()=>{c.save();c.beginPath();R102.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle='rgba(140,176,52,'+.24*k+')';c.fill();c.beginPath();R51.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle='rgba(128,164,34,'+.34*k+')';c.fill();
    if(!s||fbPlay.ring){c.lineWidth=2.5;c.setLineDash([9,7]);c.strokeStyle='#fff';for(const R of[R51,R102]){c.beginPath();R.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.stroke();}c.setLineDash([]);}c.restore();};
  floor();puff(false);img('smP',0,0);puff(true);
  c.save();c.globalAlpha=.85*k;c.lineWidth=4;c.lineCap='round';c.strokeStyle='#7f9c1f';for(let i=0;i<3;i++){c.beginPath();for(let j=0;j<=14;j++){const y=214-j*4.4-((t*22+i*9)%14),x=600+i*34+Math.sin(j*.7+t*4+i)*6;j?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}c.restore();
  fg('smF');pill('냄새나는 승객',633,219,s?1-t/15:.8,707);
  if(!s||t>1.1){const e=(s?eo((t-1.1)/.6):1)*(s&&s.hold?.35:1);const g1=c.createRadialGradient(640,400,330,640,400,760);g1.addColorStop(0,'rgba(120,160,30,0)');g1.addColorStop(1,'rgba(120,160,30,'+.6*e+')');c.save();c.beginPath();c.rect(0,0,W,H);c.clip();c.fillStyle=g1;c.fillRect(0,132,W,540);c.restore();
    box(870,138,122,30,8,'#6f8c14','#fff',2);tx(s&&s.hold?'숨 참는 중':'냄새 -2.5/초',931,159,16,'#fff','center',800);}
  hudFix(s?s.hp:84);
  if(s&&!s.res&&t>.9&&t<2.7){const u=t<1.15?eo((t-.9)/.25):t>2.5?1-eo((t-2.5)/.2):1,x=W-332*u;cutBox(x,196,300,230,'smC','냄새나는 승객',null,{by:1.62,k:1.62,bg:'#3d4a1c'});box(x,434,300,44,8,'rgba(20,26,34,.95)',YEL,2.5);kb('Space',x+14,441,66);tx('누르고 있기: 숨 참기',x+92,462,16,'#fff','left',700);
    if(t<2)otx('!',634,176,58*(1+.25*Math.max(0,1-(t-.9)*4)),YEL);}
  if(s&&!s.res&&t>2.5){win(420,540,440,92);pill('냄새나는 승객',488,540);tx('숨 참기',444,592,22,s.cd>0?'#ff8a80':YEL,'left',900);tx(s.cd>0?'숨이 터짐':'4초까지',444,614,13,'#c9d2da','left',600);box(548,580,200,16,8,'#3a4452');box(548,580,Math.max(16,200*s.br/4),16,8,s.br<1?RED:'#5cc3f2');kb('Space',766,573,72,s.hold,'Space');}
  if(!s){tx('바깥 세 칸: 초당 -1.5',884,560,17,'#1d2320','left',800);tx('안쪽 한 칸 반: 초당 -2.5',756,470,17,'#1d2320','left',800);}}

function dRival(s){const p=s?s.ph:'play',g=s?s.g:'push',t=s?s.pt:.6;const inn=p==='intro'?eo(t/.35):1;
  if(p==='intro')img('so',0,0);else{const f=soft();if(f)c.drawImage(f,0,0,W,H);}
  c.fillStyle='rgba(12,16,24,.32)';c.fillRect(0,68,W,584);
  let off=0,jx=0,jy=0,oj=0;if(p==='play'&&g==='push'){off=((s?s.f:.66)-.5)*150;jx=Math.sin(t*46)*3;jy=Math.cos(t*39)*2;}
  if(p==='play'&&g==='first'&&s){for(const f of s.feint)if(t>f&&t<f+.3)oj=Math.sin((t-f)/.3*Math.PI)*-26;if(t>s.go)oj=-70*eo((t-s.go)/.5);}
  const lx=26-330*(1-inn),rx=952+330*(1-inn),big=p==='play'||p==='name';const w=big?380:300,h=big?290:230,ly=big?160:196;
  const mx=big?150+off:lx,ox=big?750+off:rx;
  cutBox(mx+jx,ly+jy,w,h,'me','나','#2f6fdb',{by:1.5,k:1.36,bg:'#2c3f63'});cutBox(ox-jx+oj,ly-jy,w,h,'opp','맞수','#d93a7c',{by:1.5,k:1.4,bg:'#4a2b45'});
  if(p==='intro'){if(t>.35)otx('!',ox+w/2,186,56,YEL);win(300,574,680,56);tx('vs 등산복 어르신',324,609,20,YEL,'left',900);tx('자리가 비었다 · 내가 정면',500,609,16,'#fff','left',600);kb('S',858,587,30,0,'KeyS');tx('물러서기',896,608,14,'#9aa5b1','left',600);line(314,622,652,1-t/INTRO,YEL);return;}
  if(p==='name'){const q=1+.5*Math.max(0,1-t*5);otx(GAME[g]+'!',640,520,58*q,YEL,-.04);return;}
  win(330,532,620,100);tx(GAME[g],354,570,22,YEL,'left',900);
  if(g==='push'){const f=s?s.f:.66,x=560,w2=366;box(x,556,w2,26,13,'#d93a7c');c.save();rr(x,556,w2,26,13);c.clip();c.fillStyle='#2f6fdb';c.fillRect(x,556,w2*f,26);c.restore();c.fillStyle='#fff';c.fillRect(x+w2*f-3,548,6,42);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x+w2/2-1,552,2,34);tx('나',x+10,575,15,'#fff','left',800);tx('맞수',x+w2-10,575,15,'#fff','right',800);
    tx('번갈아',354,598,14,'#c9d2da','left',600);kb('A',406,583,34,s&&s.k==='KeyD'||!s,'KeyA');kb('D',448,583,34,s&&(s.k==='KeyA'||!s.k),'KeyD');line(560,604,366,1-t/PUSH);
    const q=s?Math.max(0,1-(t-(s.hit||-9))*6):.6;if(q>0)otx('끙!',mx+w+40,250,26+10*q,'#fff',-.1);if(q>.5){c.strokeStyle='#fff';c.lineWidth=4;for(let i=0;i<4;i++){c.beginPath();c.moveTo(mx+w+18,330+i*26);c.lineTo(mx+w+46,322+i*30);c.stroke();}}}
  else if(g==='first'){const go=s?t>=s.go:true,fe=s&&s.feint.some(f=>t>f&&t<f+.45);tx(go?'지금! 먼저 앉기':'신호를 기다리기',560,578,20,go?'#2fe07a':'#fff','left',800);tx('먼저 누르면 부딪힘 · 맞수의 움찔에 속지 않기',560,604,14,'#c9d2da','left',600);kb('E',868,560,40,go,'KeyE');
    if(go){const k=s?t-s.go:.05;star(640,300,130+20*Math.sin(k*30),k);otx('지금!',640,322,70,YEL,-.06);}else if(fe)otx('움찔',ox+oj+w/2,150,32,'#fff',.06);else otx('…',640,310,60,'#fff');}
  else{const x=560,w2=366,z=(a,b,col)=>{c.fillStyle=col;c.fillRect(x+w2*cl(a,0,1),558,w2*(cl(b,0,1)-cl(a,0,1)),26);};const G=s||{gc:.6,gw:.16,u:.5};c.save();rr(x,558,w2,26,8);c.clip();z(0,1,'#8d3a42');z(G.gc-G.gw/2-.09,G.gc+G.gw/2+.09,'#d8902a');z(G.gc-G.gw/2,G.gc+G.gw/2,GRN);c.restore();c.fillStyle='#fff';c.fillRect(x+w2*cl(G.u||0,0,1)-3,550,6,42);tx('초록에서',354,598,14,'#c9d2da','left',600);kb('E',424,583,40,0,'KeyE');}}
function star(x,y,r,k){c.save();c.translate(x,y);c.rotate(k*.6);c.beginPath();for(let i=0;i<20;i++){const a=i/20*Math.PI*2,q=i%2?r*.7:r;c.lineTo(Math.cos(a)*q*1.25,Math.sin(a)*q*.8);}c.closePath();c.fillStyle='#e5484d';c.fill();c.lineWidth=7;c.strokeStyle='#fff';c.stroke();c.restore();}

const qIcon=(x,y,sz,col)=>{c.save();c.translate(x,y);c.scale(sz/40,sz/40);box(-18,-16,36,24,6,col);c.beginPath();c.moveTo(-6,6);c.lineTo(-10,17);c.lineTo(4,7);c.closePath();c.fillStyle=col;c.fill();c.fillStyle=INK;for(let i=-1;i<2;i++){c.beginPath();c.arc(i*9,-4,2.8,0,7);c.fill();}c.restore();};
function dExc(s){const p=s?s.ph:'card',t=s?s.pt:1;
  if(p==='card'){img('over',0,0);const a=eo(t/.3);dim(.55*a);c.save();c.globalAlpha=a;c.translate(0,26*(1-a));box(330,96,620,528,18,'#fffdf5',YEL,5);c.save();rr(330,96,620,528,18);c.clip();c.fillStyle=DARK;c.fillRect(330,96,620,150);c.fillStyle='rgba(242,183,5,.16)';for(let i=0;i<12;i++){c.beginPath();c.moveTo(430,172);c.lineTo(430+700*Math.cos(i*.53+t*.15),172+700*Math.sin(i*.53+t*.15));c.lineTo(430+700*Math.cos(i*.53+.2+t*.15),172+700*Math.sin(i*.53+.2+t*.15));c.closePath();c.save();c.beginPath();c.rect(330,96,620,150);c.clip();c.beginPath();c.moveTo(430,172);c.lineTo(430+700*Math.cos(i*.53+t*.15),172+700*Math.sin(i*.53+t*.15));c.lineTo(430+700*Math.cos(i*.53+.2+t*.15),172+700*Math.sin(i*.53+.2+t*.15));c.closePath();c.fill();c.restore();}c.restore();
    box(376,118,108,108,16,'#2d374e',YEL,4);qIcon(430,166,58,'#fff');kb('Q',364,108,34,1);tx('탈락하고 얻은 새 기술',512,152,17,YEL,'left',800);tx('잠시만요',510,200,42,'#fff','left',900);
    tx('앞에 선 승객이 반걸음 비켜 주고,',366,288,20,'#1d2320','left',700);tx('3초 동안 부딪히지 않고 비집고 지나간다. 12초마다 한 번.',366,318,20,'#1d2320','left',700);
    c.fillStyle='#e3dfd2';c.fillRect(366,340,548,2);tx('이럴 때 누르기',366,372,16,'#6a7078','left',800);
    [['앞이 막혀 걸을 수 없을 때'],['빈자리가 났는데 앞에 사람이 서 있을 때'],['내릴 역인데 문 앞이 막혔을 때']].forEach((r,i)=>{const y=402+i*40;c.beginPath();c.arc(378,y-6,12,0,7);c.fillStyle=GRN;c.fill();tx(String(i+1),378,y,15,'#fff','center',800);tx(r[0],402,y,19,'#1d2320','left',700);});
    box(500,540,280,52,10,GRN);tx('다음 판에 써 보기',640,573,20,'#fff','center',800);hot.push([500,540,280,52,'Enter']);c.restore();return;}
  img('show',0,0);hudFix(88);const used=s&&s.cd>0,left=used?s.cd:0;
  if(!used){dim(.42);}
  const x=142,y=587,w=76,h=74,pu=.5+.5*Math.sin(t*6);
  if(!used){c.save();c.shadowColor=YEL;c.shadowBlur=18+16*pu;box(x,y,w,h,12,'#2d374e',YEL,4);c.restore();}else box(x,y,w,h,12,'#2d374e','#8b97a5',2.5);
  qIcon(x+40,y+36,34,used?'#7d8894':'#fff');kb('Q',x+4,y+3,24,!used,'KeyQ');tx('잠시만요',x+w/2,y+67,13,'#fff','center',800);if(used){c.fillStyle='rgba(20,26,34,.55)';c.fillRect(x+2,y+2+70*(1-left/12),w-4,70*left/12);tx(Math.ceil(left)+'초',x+w/2+12,y+20,14,YEL,'center',800);}
  if(!used){win(388,516,504,104);tx('앞이 막혔을 때',414,556,24,YEL,'left',900);tx('앞에 선 승객이 비켜 주고 3초 동안 지나갈 수 있음',414,588,16,'#fff','left',600);kb('Q',806,534,54,1,'KeyQ');c.strokeStyle=YEL;c.lineWidth=4;c.setLineDash([10,7]);c.beginPath();c.moveTo(384,582);c.lineTo(226,612);c.stroke();c.setLineDash([]);tx('시간이 느려짐',640,606,13,'#9aa5b1','center',600);}
  else{bub('잠시만요, 지나갈게요',540,196,20);const k=cl((left-9)/3,0,1);if(k>0){win(470,552,340,64);tx('비집고 지나가는 중',492,582,19,'#2fe07a','left',800);line(492,596,296,k,'#2fe07a');}}}

/* 되풀이와 입력 */
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(now-last)/1000||0));last=now;if(S&&!fbPlay.hold)upd(dt);draw();}
const inView=()=>{const r=cv.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;};
const USE={KeyA:1,KeyD:1,KeyE:1,KeyS:1,KeyQ:1,Space:1};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/^(SELECT|INPUT)$/.test(e.target.tagName)&&e.code!=='Enter')return;
  if(e.code==='Enter'){if(!inView()||document.activeElement===btn)return;e.preventDefault();if(!S||S.res&&S.rt>.4)start();else if(!e.repeat)press('Enter');return;}
  if(!S||S.res||!USE[e.code]||!inView())return;e.preventDefault();keysDown[e.code]=true;if(!e.repeat)press(e.code);});
addEventListener('keyup',e=>{keysDown[e.code]=false;});addEventListener('blur',()=>{keysDown={};});
cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.focus({preventScroll:true});const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;if(!S||S.res&&S.rt>.4){start();return;}
  for(const k of hot)if(x>=k[0]&&x<=k[0]+k[2]&&y>=k[1]&&y<=k[1]+k[3]){if(k[4]==='Space'){keysDown.Space=true;}press(k[4]);return;}if(S.m==='meet'&&S.ph==='card')press('Any');});
addEventListener('pointerup',()=>{keysDown.Space=false;});
btn.addEventListener('click',start);
document.querySelectorAll('input[name=fb]').forEach(r=>r.addEventListener('change',()=>{S=null;btn.textContent='시작';out.textContent=HELP[mNow()];}));
sel.addEventListener('change',()=>{document.querySelector('input[name=fb][value=rival]').checked=true;S=null;btn.textContent='시작';out.textContent=HELP.rival;});
const fbPlay=window.fbPlay={state:()=>S,start,press,hold:false,ring:false,step:dt=>{if(S)upd(dt);},draw,keys:keysDown,ready:()=>Object.values(I).every(i=>i.complete&&i.naturalWidth)};   // 확인용
requestAnimationFrame(loop);
})();
