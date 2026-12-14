// 3D 그리기: 게임 규칙(index.html 안의 코드)은 그대로 두고, 화면만 어깨 너머 시점의 3D로 그린다.
// 게임 좌표(픽셀)를 미터로 바꾼다: 좌석 한 칸 34px = 0.59m (사람끼리 몸이 겹치지 않을 만큼 넓게)
"use strict";
(function(){
const C=window.Chars;
if(!window.THREE||!C||typeof CAR==="undefined"){window.draw3D=null;return;}
const S=1/58,X=x=>(x-640)*S,Z=y=>(y-370)*S,HW=CAR.h/2*S,HL=CAR.w/2*S;
const V=C.V,basic=C.basic,TYPE={};for(const T of C.TYPES)TYPE[T.key]=T;
const lerp=(a,b,t)=>a+(b-a)*t;
const BAR_Y=2.12,BELT=.26,RR=.08,DOWN=new THREE.Vector3(0,-1,0),STRAP_K=1.25;   // 2026-12-01: 끈 .2 → .26m(고리 아래쪽 약 1.68m). 잡아도 끈은 1.25배까지만 늘어난다 (끈이 길게 늘어져 다른 사람 머리를 지나갔다)
// 잡으려는 손 위치에서 끈이 1.25배 넘게 늘어나야 하면, 고리는 끈이 닿는 데까지만 오고 손은 고리 쪽으로 뻗는다. 손과 고리가 0.12m 넘게 떨어지면 잡지 않는다
function strapAim(o,hand){const c=V(hand.x,hand.y+.02+RR,hand.z).sub(o.pivot),L=c.length(),Lm=BELT*STRAP_K+RR;if(L>Lm)c.multiplyScalar(Lm/L);return o.pivot.clone().add(c).add(V(0,-.02-RR,0));}   // 손잡이 봉 높이, 끈 길이, 고리 반지름 (고리 중심 약 1.82m)
// HOLD_ARM(고리를 잡는 손)은 2026-12-07부터 index.html에 있다: 누가 어느 고리를 쥐는지 규칙(ringsTick)이 정하고 3D는 그대로 그린다
const ringOf=s=>R.ringKey.get((s.elder?(s.zone==="e0"?0:4):s.zone+1)+"|"+s.k+"|"+s.side);   // 좌석 위의 고리
let R=null;
// 3D 그림에서만 좌석 앞 줄에 선 사람을 통로 쪽으로 옮겨 그린다(가장자리에서 최대 10px, 통로 쪽으로 갈수록 0). 앉은 사람 발과 서 있는 사람 발이 겹치지 않게.
// 게임 규칙의 위치는 그대로다 (2026-12-01: 규칙에서 좌석 앞 자리를 17px로 옮기고 통로 가장자리를 막았더니 통로가 좁아져 1주 개근이 33% → 8%로 떨어졌다). 문 앞(베이)은 옮기지 않는다
function visY(x,y){if(BAYS.some(b=>x>b[0]-10&&x<b[1]+10))return y;const t=AY0+FRONT_GAP+GAP_BACK,u=AY1-FRONT_GAP-GAP_BACK;if(y<t+14)return y+10*clamp((t+14-y)/14,0,1);if(y>u-14)return y-10*clamp((y-(u-14))/14,0,1);return y;}   // 3D에서만 좌석 앞 줄을 통로 쪽으로 10px 옮겨 그린다 (무릎과 겹치지 않게). 2026-12-10 오류 수정(승객끼리 비빔): 사이 칸 줄(v1.5 01-1)까지 같은 만큼 옮겨 두 줄 간격 26px를 지키고, 그 안쪽 14px에서 줄여 간다

function paper(grid,rx,ry,base){const t=C.canvasTex(512,512,x=>{x.fillStyle=base||"#f7f0dc";x.fillRect(0,0,512,512);
    for(let i=0;i<6000;i++){x.fillStyle=`rgba(120,100,60,${Math.random()*.07})`;x.fillRect(Math.random()*512,Math.random()*512,1.6,1.6);}
    if(grid){x.strokeStyle="rgba(90,140,200,.34)";x.lineWidth=1.6;for(let i=0;i<=512;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.moveTo(0,i);x.lineTo(512,i);x.stroke();}}});
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t;}

/* ---------- 객차 ---------- */
function init(){
  const gl=document.getElementById("gl"),renderer=new THREE.WebGLRenderer({canvas:gl,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(W,H,false);
  const scene=new THREE.Scene();scene.background=new THREE.Color("#161b20");
  scene.add(new THREE.AmbientLight(0xffffff,.7));const dl=new THREE.DirectionalLight(0xffffff,.4);dl.position.set(1,3,1.5);scene.add(dl);
  const cam=new THREE.PerspectiveCamera(74,W/H,.14,40);
  const add=(m,x,y,z)=>{m.position.set(x,y,z);scene.add(m);return m;};
  const slab=(w,h,d,mat)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  const pm=(grid,rx,ry,base)=>new THREE.MeshBasicMaterial({map:paper(grid,rx,ry,base)});
  add(slab(HL*2,.1,HW*2,pm(false,12,3,"#efe6cf")),0,-.05,0);                         // 바닥
  add(slab(HL*2,.1,HW*2,basic("#fbf6e8")),0,2.42,0);                                 // 천장
  add(slab(HL*2+8,.1,3.4,basic("#cfcbc0")),0,-.06,HW+1.75);                          // 승강장
  add(slab(HL*2+8,.02,.2,basic("#F2B705")),0,0,HW+.45);
  const ends=buildEnds(add,slab,pm(true,3,2));                                        // 양 끝 벽 (v1.5 07-1: 가운데 통로에 연결문)
  const wallMat=pm(true,3,2),doors=[],poles=[],rings=[],win=basic("#2c3550"),green=basic("#39b36b");
  const adTex=n=>C.canvasTex(512,128,x=>{x.fillStyle="#fffdf2";x.fillRect(0,0,512,128);x.strokeStyle=C.INK;x.lineWidth=8;x.strokeRect(4,4,504,120);
    x.fillStyle="rgba(255,225,60,.8)";x.fillRect(n?70:40,66,n?250:330,34);x.fillStyle=C.INK;x.font='700 60px "Gaegu","Malgun Gothic",sans-serif';x.fillText(["오늘의 계획: 앉아서 간다","월요병엔 착석","계획대로, 2호선"][n%3],n%3===0?28:72,88);});
  for(const side of[-1,1]){const zw=side*(HW+.05),zi=side*(HW-.012);
    // 좌석 구간: 벽, 창문, 2호선 띠, 광고
    for(const c of SEAT_SECS){const cx=X(c.x+c.w/2),w=c.w*S;   // 7인석과 양 끝 노약자석 구간
      add(slab(w,2.5,.1,wallMat),cx,1.2,zw);add(slab(w-(c.elder?.3:.5),.62,.03,win),cx,1.58,zi);add(slab(w,.05,.03,green),cx,1.18,zi);
      if(c.elder){const lb=C.canvasTex(256,64,x=>{x.fillStyle="#E0A53A";x.fillRect(0,0,256,64);x.fillStyle="#fff";x.font='800 40px "Pretendard","Malgun Gothic",sans-serif';x.textAlign="center";x.fillText("노약자석",128,46);});
        const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.22),new THREE.MeshBasicMaterial({map:lb}));m.rotation.y=side>0?Math.PI:0;add(m,cx,2.1,side*(HW-.02));continue;}   // 노약자석 표지
      const ad=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.34),new THREE.MeshBasicMaterial({map:adTex(c.b+(side>0?1:0))}));ad.rotation.y=side>0?Math.PI:0;add(ad,cx,2.1,side*(HW-.02));}
    {const l=SEAT_SECS[0].x-CAR.x,r=SEAT_SECS[4].x+SEAT_SECS[4].w;add(slab(l*S,2.5,.1,wallMat),X(CAR.x+l/2),1.2,zw);add(slab((CAR.x+CAR.w-r)*S,2.5,.1,wallMat),X((r+CAR.x+CAR.w)/2),1.2,zw);}   // 객차 끝 벽
    // 출입문: 아래쪽(+z) 문만 열린다
    for(const d of DOORS){const cx=X(d.cx),dw=DOOR_W*S;add(slab(dw,.38,.1,wallMat),cx,2.21,zw);
      {const lb=C.canvasTex(256,96,x=>{x.fillStyle="#1f2a44";x.fillRect(0,0,256,96);x.strokeStyle="#fff";x.lineWidth=6;x.strokeRect(7,7,242,82);x.fillStyle="#fff";x.font='800 56px "Pretendard","Malgun Gothic",sans-serif';x.textAlign="center";x.fillText((d.i+1)+"번 문",128,68);});
        const m=new THREE.Mesh(new THREE.PlaneGeometry(.66,.25),new THREE.MeshBasicMaterial({map:lb}));m.rotation.y=side>0?Math.PI:0;add(m,cx,2.2,side*(HW-.02));}   // 문 번호 표지 (2026-12-09 플레이 의견): 안내 글의 "3·4번 문 사이"가 어디인지 3D 화면에서도 보이게. 양쪽 문 위에 같은 번호
      for(const dir of[-1,1]){const pn=C.box(dw/2-.01,2.02,.05,"#e9eef0");const g=slab(dw/2-.14,.8,.06,win);g.position.y=.42;pn.add(g);add(pn,cx+dir*dw/4,1.01,zi+side*.02);if(side>0)doors.push({m:pn,cx,dir,dw});}
      for(const ex of[d.x,d.x+DOOR_W]){const pole=C.cyl(.022,2.4,"#dfe6ea");add(pole,X(ex),1.2,side*(HW-.78));poles.push(pole);}}
    // 손잡이 봉과 걸린 손잡이: 좌석 한 칸마다 하나(좌석 수만큼). 끈 끝에 고리가 매달려 있고, 잡으면 끈째 손 쪽으로 기울며 조금 당겨진다
    const bz=side*(HW-1.05),bar=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,HL*2-.4,8),basic("#dfe6ea"));bar.rotation.z=Math.PI/2;add(bar,0,BAR_Y,bz);
    for(let b=0;b<SEAT_SECS.length;b++)for(let k=0;k<SEAT_SECS[b].w/SEAT_W;k++){const x=X(SEAT_SECS[b].x+SEAT_W*(k+.5)),st=new THREE.Group();add(st,x,BAR_Y-.016,bz);   // 노약자석 위에도 3개씩 (54개)
      const belt=slab(.034,BELT,.012,basic("#f4f1e8"));belt.position.y=-BELT/2;st.add(belt);
      const ring=C.mk(new THREE.TorusGeometry(RR,.015,8,22),"#eef2f4",null,{thin:true});ring.position.y=-BELT-RR;st.add(ring);
      rings.push({st,belt,ring,pivot:st.position.clone(),home:V(x,BAR_Y-.016-BELT-RR,bz),b,k,side:side>0?"bot":"top",moved:false});}
  }
  // v1.5 01-1 사이 고리: 7인석 좌석 사이에 더 단 고리(노랑 끈). 규칙의 RINGS와 같은 순서로 뒤에 붙이고, 켜진 것(gapOn)만 보인다
  for(const o of RINGS){if(!o.gap)continue;const side=o.side==="bot"?1:-1,bz=side*(HW-1.05),x=X(o.x),st=new THREE.Group();add(st,x,BAR_Y-.016,bz);
    const belt=slab(.034,BELT,.012,basic("#F2B705"));belt.position.y=-BELT/2;st.add(belt);
    const ring=C.mk(new THREE.TorusGeometry(RR,.015,8,22),"#f6d24a",null,{thin:true});ring.position.y=-BELT-RR;st.add(ring);
    rings.push({st,belt,ring,pivot:st.position.clone(),home:V(x,BAR_Y-.016-BELT-RR,bz),b:"g"+o.b,k:o.k,side:o.side,moved:false,src:o});}
  // 좌석
  for(const s of makeSeats()){const dir=s.side==="top"?-1:1,x=X(s.x),z=Z(s.y);
    add(C.box(SEAT_W*S-.04,.1,.56,s.pink?"#ffb3cf":s.elder?"#f5c06a":"#9fcbec"),x,.4,z);add(C.box(SEAT_W*S-.04,.5,.09,s.pink?"#ffd0e2":s.elder?"#f9d79a":"#c3e0f5"),x,.74,z+dir*.31);}   // 노약자석은 주황
  for(const c of SEAT_SECS)for(const side of[-1,1]){const cx=X(c.x+c.w/2),z=side*(HW-27*S);add(C.box(c.w*S,.34,.52,c.elder?"#d9a64e":"#7fb0d6"),cx,.17,z);
    for(const ex of[-1,1])add(C.box(.04,.72,.62,"#dfe6ea"),cx+ex*(c.w*S/2+.02),.62,z);}
  const zoneG=new THREE.Group();zoneG.visible=false;scene.add(zoneG);   // 손잡이를 잡을 수 있는 바닥 영역: 본 게임은 늘 옅게, 손잡이 키·흔들림 예고·튜토리얼·개발용은 진하게 (index.html zoneMode, 7단계)
  {const zm=basic("#00c060",{transparent:true,opacity:.3,depthWrite:false});zoneG.userData.m=zm;
    for(const c of SEAT_SECS){const x0=c.x-4,w=c.w+8;for(const ay of[AY0,AY1]){const m=new THREE.Mesh(new THREE.BoxGeometry(w*S,.02,52*S),zm);m.position.set(X(x0+w/2),.03,Z(ay));zoneG.add(m);}}
    for(const d of DOORS)for(const px of[d.x,d.x+DOOR_W])for(const py of POLE_Y){const m=new THREE.Mesh(new THREE.BoxGeometry(44*S,.02,60*S),zm);m.position.set(X(px),.03,Z(py));zoneG.add(m);}
    zoneG.userData.gap=[];for(const o of RINGS){if(!o.gap)continue;const m=new THREE.Mesh(new THREE.BoxGeometry(40*S,.02,32*S),zm);m.position.set(X(o.x),.03,Z(gapY(o.side)));m.userData.src=o;zoneG.add(m);zoneG.userData.gap.push(m);}}   // v1.5 01-1 사이 칸
  const tutM=new THREE.Group();tutM.visible=false;scene.add(tutM);   // 튜토리얼 목표 지점: 큰 초록 원과 옅은 바닥
  {const ring=new THREE.Mesh(new THREE.TorusGeometry(34*S,.045,8,36),basic("#00c060"));ring.rotation.x=Math.PI/2;tutM.add(ring);
    const disc=new THREE.Mesh(new THREE.CircleGeometry(34*S,36),basic("#00c060",{transparent:true,opacity:.22,depthWrite:false}));disc.rotation.x=-Math.PI/2;tutM.add(disc);}   // 튜토리얼 목표 지점
  // 나
  const meP=makeMe();
  const meHold=new THREE.Group();meHold.add(meP.root);scene.add(meHold);
  const ringKey=new Map(rings.map(o=>[o.b+"|"+o.k+"|"+o.side,o]));   // 좌석(구간·번호·쪽) → 고리
  R={renderer,scene,cam,doors,poles,rings,ringKey,zoneG,tutM,ends,units:new Map(),pool:{},me:{p3:meP,hold:meHold,walk:0,lx:0,ly:0},camPos:V(0,1.7,0),fp:0,fr:0,pd:0,g:null,v:new THREE.Vector3()};
  if(typeof DEBUG!=="undefined"&&DEBUG)window.__R3=R;   // 개발용 주소에서만: 3D 상태 확인용
  if(typeof DEBUG!=="undefined"&&DEBUG)window.R3D=R;   // 개발용(?debug=1): 콘솔에서 3D 장면 확인
}
/* ---------- v1.5 07 연결문과 옆 칸 ---------- */
// 07-1 객차 양 끝 벽 가운데(노약자석 사이 통로)에 연결문. 문짝 위쪽에 창이 있고, 창 너머에 옆 칸(바닥·벽·좌석과 서 있는 사람 실루엣)을 둔다.
// 07-2 창은 반투명 유리라 흐릿하다. 연결문 가까이에서 쳐다볼 때만(index.html peekK) 실루엣이 진해진다. 빈자리와 낌새는 그리지 않는다. 맨 끝 칸의 바깥쪽은 승무원실 벽(문 없음)
const CD_W=.96,CD_H=1.98;
function signTex(t,sub){return C.canvasTex(256,72,x=>{x.fillStyle="#1f2a44";x.fillRect(0,0,256,72);x.strokeStyle="#fff";x.lineWidth=5;x.strokeRect(6,6,244,60);x.fillStyle="#fff";x.textAlign="center";
  x.font='800 '+(sub?34:38)+'px "Pretendard","Malgun Gothic",sans-serif';x.fillText(t,128,sub?40:50);if(sub){x.font='700 15px "Pretendard","Malgun Gothic",sans-serif';x.fillStyle="#c3cbda";x.fillText(sub,128,60);}});}
function buildEnds(add,slab,wm){
  const ends=[],DZ=Z(MID_Y),door="#d5dce0",room=new THREE.MeshBasicMaterial({color:"#c9c2ad"});
  for(const s of[-1,1]){const x=s*(HL+.05),e={s};
    const wall=(z0,z1)=>{if(z1-z0>.01)add(slab(.1,2.5,z1-z0,wm),x,1.2,(z0+z1)/2);};
    wall(-HW,DZ-CD_W/2);wall(DZ+CD_W/2,HW);add(slab(.1,2.45-CD_H,CD_W,wm),x,(CD_H+2.45)/2,DZ);   // 문 둘레 벽
    e.cab=add(slab(.1,CD_H,CD_W,wm),x,CD_H/2,DZ);   // 승무원실 쪽: 문 자리를 벽으로 막는다
    // 2026-12-10 기획자 의견(가정집 문 같다): 지하철 통로문처럼. 스테인리스 미닫이 문짝, 세로로 긴 좁은 창과 검은 고무 테두리, 길쭉한 세로 손잡이, 아래 발판, 문틀의 어두운 테와 바닥 문턱판
    const SS="#b4bdc3",DK="#363d44",WY0=.92,WY1=1.82,WW=CD_W-.44,SW=(CD_W-WW)/2;
    const leaf=new THREE.Group(),bx=(d,h,w,y,z,c,px)=>{const m=C.box(d,h,w,c||SS);m.position.set(px||0,y,z);leaf.add(m);return m;};
    bx(.05,.14,CD_W,.07,0,"#8c959c");bx(.05,WY0-.14,CD_W,(.14+WY0)/2,0);bx(.05,CD_H-WY1,CD_W,(WY1+CD_H)/2,0);   // 문짝: 아래 발판, 아래 판, 위 판
    bx(.05,WY1-WY0,SW,(WY0+WY1)/2,-(CD_W/2-SW/2));bx(.05,WY1-WY0,SW,(WY0+WY1)/2,CD_W/2-SW/2);   // 창 양옆
    for(const sd of[-1,1]){bx(.06,.03,WW+.05,sd<0?WY0:WY1,0,DK);bx(.06,WY1-WY0+.05,.03,(WY0+WY1)/2,sd*(WW/2),DK);}   // 창의 검은 고무 테두리
    const gm=new THREE.MeshBasicMaterial({color:"#b7c6cf",transparent:true,opacity:.82,depthWrite:false,side:THREE.DoubleSide}),glass=new THREE.Mesh(new THREE.PlaneGeometry(WW,WY1-WY0),gm);
    glass.rotation.y=Math.PI/2;glass.position.set(0,(WY0+WY1)/2,0);glass.renderOrder=2;leaf.add(glass);
    for(const sd of[-1,1])bx(.04,.62,.035,1.0,CD_W/2-.09,DK,sd*.045);   // 길쭉한 세로 손잡이 (양면)
    for(const sd of[-1,1])add(C.box(.04,CD_H+.06,.07,DK),x-s*.09,(CD_H+.06)/2,DZ+sd*(CD_W/2-.02));add(C.box(.04,.07,CD_W+.1,DK),x-s*.09,CD_H+.01,DZ);   // 문틀의 어두운 테 (문짝보다 안쪽이라 열릴 때 문짝이 그 뒤로 들어간다)
    add(C.box(.34,.02,CD_W,"#9aa3ab"),x-s*.12,.01,DZ);   // 바닥 문턱판
    leaf.position.set(x-s*.035,0,DZ);add(leaf,x-s*.035,0,DZ);e.leaf=leaf;e.glass=gm;e.z0=DZ;
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(.78,.22),new THREE.MeshBasicMaterial({map:signTex("연결문")}));sign.rotation.y=-s*Math.PI/2;add(sign,x-s*.06,2.2,DZ);e.sign=sign;   // 문 위 표지: 옆 칸 번호
    // 창 너머 옆 칸: 바닥·천장·양옆 벽·좌석 줄. 조명 없이 옅은 색으로 칠한다(유리 너머라 흐리게 보인다)
    const nb=new THREE.Group(),L=6,cx=s*(HL+.1+L/2);add(nb,0,0,0);
    const put=(m,px,py,pz)=>{m.position.set(px,py,pz);nb.add(m);};
    put(new THREE.Mesh(new THREE.BoxGeometry(L,.1,HW*2),room),cx,-.05,0);put(new THREE.Mesh(new THREE.BoxGeometry(L,.1,HW*2),basic("#efe9da")),cx,2.42,0);
    for(const sd of[-1,1]){put(new THREE.Mesh(new THREE.BoxGeometry(L,2.5,.1),basic("#d7dde0")),cx,1.2,sd*(HW+.05));put(C.box(L-.6,.4,.5,"#8fb6d4"),cx,.3,sd*(HW-.3));}
    put(new THREE.Mesh(new THREE.BoxGeometry(.1,2.5,HW*2),basic("#cfd6da")),s*(HL+.1+L),1.2,0);
    const sm=new THREE.MeshBasicMaterial({color:"#323a44",transparent:true,opacity:0,depthWrite:false}),sil=[];let r=17+(s>0?9:0);const rnd=()=>{r=(r*9301+49297)%233280;return r/233280;};
    for(let i=0;i<18;i++){const f=new THREE.Group(),h=1.5+rnd()*.25;const b=new THREE.Mesh(new THREE.CylinderGeometry(.19,.16,h-.3,10),sm);b.position.y=(h-.3)/2;f.add(b);const hh=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),sm);hh.position.y=h-.15;f.add(hh);
      f.position.set(s*(HL+.55+(i*.29+rnd()*.5)%5),0,(rnd()-.5)*2.1);f.userData.ph=rnd()*6;f.visible=false;nb.add(f);sil.push(f);}
    e.nb=nb;e.sil=sil;e.sm=sm;e.k=0;ends.push(e);}
  return ends;
}
function endsSync(g,dt,time){   // 매 화면: 지금 칸 번호에 맞춰 문·표지를 바꾸고, 열림(g.cdOpen)과 미리 보기(g.peekK)를 그린다
  const car=g.car||4;
  if(R.endCar!==car){R.endCar=car;for(const e of R.ends){const nc=car+e.s,has=nc>=1&&nc<=10;e.leaf.visible=e.nb.visible=has;e.cab.visible=!has;
    const m=e.sign.material;if(m.map)m.map.dispose();m.map=signTex(has?nc+"번 칸":"승무원실",has?"연결문 · E":"");m.needsUpdate=true;}}
  for(const e of R.ends){if(!e.leaf.visible)continue;const op=g.cdOpen?g.cdOpen[e.s<0?0:1]||0:0;e.leaf.position.z=e.z0-Math.min(1,op*2.2)*(CD_W-.12);   // 사람이 지나가면 옆으로 밀려 열린다
    const want=g.peekDir===e.s?g.peekK||0:0;e.k+=(want-e.k)*Math.min(1,dt*5);
    const n=g.peekDir===e.s&&g.peekNb?clamp(Math.round(g.peekNb.n/6),1,18):0;
    for(let i=0;i<e.sil.length;i++){const f=e.sil[i];f.visible=e.k>.02&&i<n;if(f.visible)f.position.y=Math.sin(time*1.3+f.userData.ph)*.01;}
    e.sm.opacity=.85*e.k;e.glass.opacity=.82-.3*e.k;}
}
/* ---------- 승객 ---------- */
// 구간 전용 승객의 소품 (03). 위치는 몸통(머리는 목) 기준. [메시, x, y, z, 회전 x, y, z]
const zgrp=(...ms)=>{const g=new THREE.Group();for(const [m,x,y,z,rx,ry,rz] of ms){m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);g.add(m);}return g;};
const zcap=c=>{const m=C.sph(.13,c);m.scale.set(1,.55,1);return m;};
const ZPROP={
 it:()=>({back:zgrp([C.box(.32,.38,.12,"#2b2f36"),0,.24,-.22]),front:zgrp([C.cyl(.006,.26,"#2f6fd6"),0,.27,.15],[C.box(.07,.1,.012,"#fffdf5"),0,.11,.16])}),   // 노트북 백팩, 사원증
 fan:()=>({head:zgrp([zcap("#c8283c"),0,.3,0],[C.box(.15,.014,.12,"#c8283c"),0,.27,.13]),back:zgrp([C.cyl(.028,.6,"#f2c14e"),.12,.18,-.18,0,0,.5])}),   // 야구 모자, 응원 배트
 outing:()=>({back:zgrp([C.cyl(.07,.44,"#3aa36b"),0,.32,-.2,0,0,Math.PI/2]),front:zgrp([C.box(.2,.16,.12,"#f2c14e"),.24,-.2,.1])}),   // 돗자리, 도시락 가방
 tourist:()=>({head:zgrp([zcap("#f3ead2"),0,.3,0]),front:zgrp([C.box(.1,.07,.06,"#15181c"),0,.14,.16],[C.box(.15,.1,.01,"#f3ead2"),-.17,.04,.18]),side:zgrp([C.box(.26,.36,.16,"#e5484d"),.4,-.62,.04])}),   // 모자, 카메라, 지도, 작은 캐리어
 band:()=>({back:zgrp([C.box(.3,.95,.1,"#2b211c"),0,.12,-.22],[C.box(.16,.3,.105,"#2b211c"),0,.65,-.22])}),   // 기타 케이스
};
function unitFor(p){
  let u=R.units.get(p.id);if(u)return u;
  const A=!TYPE[p.arch]&&typeof ARCH!=="undefined"&&ARCH[p.arch]||null;   // 구간 전용 승객 (03): 모델이 따로 없어 look 유형을 o의 색으로 바꿔 쓴다
  const T=TYPE[p.arch]||A&&TYPE[A.look]||TYPE.plain,v=p.id%3,key=(A?p.arch:T.key)+v,pool=R.pool[key]||(R.pool[key]=[]);
  u=pool.pop();
  if(!u){const p3=C.person(Object.assign({},T.o,v?T.vars[v-1]:{},A&&A.o||{}));T.build(p3);const hold=new THREE.Group();hold.add(p3.root);
    u={T,p3,hold,key,outl:[],mats:[],d1:[],d2:[]};p3.root.traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2){u.outl.push(o);return;}
      if(!u.mats.includes(o.material))u.mats.push(o.material);
      // 멀리서는 안 보이는 작은 부분(눈, 엄지, 단추 등)을 따로 모아 둔다
      if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const r=o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z);if(r<.045)u.d1.push(o);else if(r<.085)u.d2.push(o);});}
  u.k=0;u.walk=0;u.ry=null;u.lx=p.x;u.ly=p.y;u.spd=0;u.far=false;u.gh=0;u.lod=0;ghost(u,0);for(const o of u.outl)o.visible=true;for(const o of u.d1)o.visible=true;for(const o of u.d2)o.visible=true;R.scene.add(u.hold);R.units.set(p.id,u);return u;
}
const EDGE_MAT=new THREE.LineBasicMaterial({color:0x14181c,transparent:true,opacity:.85});   // 가려진 몸의 외곽선(모서리 선)
function ghost(u,g){   // g: 0 또렷함 → 1 가림. 반투명 대신 몸은 그리지 않고 모서리 선만 남긴다 (개선점: 겹쳐서 투명해지는 표현)
  const on=g>.4;if(on===!!u.ghOn)return;u.ghOn=on;
  if(on&&!u.edges){u.edges=[];u.p3.root.traverse(o=>{if(!o.isMesh||o.material===C.OM||o.material===C.OM2||u.d1.includes(o))return;
    const e=new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,40),EDGE_MAT);e.renderOrder=3;o.add(e);u.edges.push(e);});}
  for(const m of u.mats){m.colorWrite=!on;m.depthWrite=!on;}
  for(const o of u.outl)o.visible=!on;if(u.edges)for(const e of u.edges)e.visible=on;
}
function release(id,u){R.scene.remove(u.hold);(R.pool[u.key]||(R.pool[u.key]=[])).push(u);R.units.delete(id);}
function legs(p3,walk,amt){p3.legs[0].th.rotation.x=Math.sin(walk)*.5*amt;p3.legs[1].th.rotation.x=-Math.sin(walk)*.5*amt;
  p3.legs[0].shn.rotation.x=Math.max(0,-Math.sin(walk))*.5*amt;p3.legs[1].shn.rotation.x=Math.max(0,Math.sin(walk))*.5*amt;}
function syncPerson(p,dt,time,camX,camZ,fx,fz){
  const u=unitFor(p),p3=u.p3,T=u.T,h=(p3.o.h||1)*(p.kid?.64:1);   // 현장학습 어린이는 작게 (2026-12-04)
  {const sx=X(p.seat?p.seat.x:p.x)-camX,sz=Z(p.seat?p.seat.y:p.y)-camZ;   // 카메라 뒤에 있으면 그리지도, 움직이지도 않는다
    if(sx*fx+sz*fz<-.7||(p.state!=="seated"&&typeof G!=="undefined"&&G&&G.pl.seat&&sx*sx+sz*sz<.3*.3)){u.hold.visible=false;u.lx=p.x;u.ly=p.y;return;}}   // 앉아 있을 때 카메라와 겹친 승객은 그리지 않는다 (개선점: 앞사람이 너무 가까움)
  p3.root.rotation.set(0,0,0);p3.root.position.set(0,0,0);p3.torso.position.y=0;p3.root.scale.setScalar(h);
  if(p.state==="seated"){
    const s=p.seat;u.hold.position.set(X(s.x),0,Z(s.y));u.hold.rotation.y=s.side==="top"?0:Math.PI;u.hold.visible=true;
    // 낌새를 몸짓으로: 진짜는 끝까지, 페이크는 하다 말다, 안내방송에 고개만 드는 경우
    const hn=hint(p);let tk=0;
    if(hn.stage>=1)tk=hn.real?1:.35+.3*Math.sin(time*2.4+p.ph);
    u.k+=(tk-u.k)*Math.min(1,dt*3.5);
    C.setSit(p3,true);p3.root.position.set(0,.46+.07*h,.02);T.sit(p3,u.k,time);
    if(T.habit)T.habit(p3,time,u.k>.5?2:1);
    if(T.key==="sleeper"){if(u.k<.5)p3.eyes("closed");}else p3.eyes(p3.o.eyes||"open");
    if(hn.stage===.5)p3.neck.rotation.y+=Math.sin(time*3+p.ph)*.5;                                            // 고개를 들어 두리번
    if(p.sens==="edgy"&&hn.stage<.5){const cy=(time+p.ph*2)%5.5;if(cy<1.1)p3.neck.rotation.y+=Math.sin(cy/1.1*Math.PI*2)*.95;}   // 예민한 승객: 가끔 빠르게 좌우를 살핀다
    if(hn.stage>=2){p3.root.position.y+=.05+Math.sin(time*9)*.008;p3.torso.rotation.x+=.18;}                   // 일어서려고 엉덩이를 든다
    for(const l of p3.legs)l.th.rotation.z=0;
    actSync(p,p3,u,time,hn);   // v1.5 02-3·02-4 앉은 승객의 행동, 오래 갈 신호, 교통카드, 일행
    seSync(p,p3,u,time);   // v1.5 03 옆자리 사건의 몸짓 (화면 흘끗, 소리 켠 영상, 말 거는 어르신, 화장 팔꿈치, 이동장)
    if(p.slide&&p.slide.occ&&p.slide.occ!=="player"&&hn.stage<1&&hint(p.slide.occ).stage>=.5){const w=Math.pow(Math.max(0,Math.sin(time*1.6+p.ph)),3);p3.neck.rotation.y+=Math.sign(p.slide.x-s.x)*(s.side==="top"?1:-1)*.75*w;}   // v1.5 01-6: 끝자리로 옮겨 앉을 승객은 끝자리 쪽을 흘끗 본다
    u.lx=p.x;u.ly=p.y;if(u.gh>0){u.gh=0;ghost(u,0);}
  }else{
    let x=p.x+(p.state==="standing"?(p.sway||0):0),y=visY(p.x,p.y),lean=0;
    if(p.contend&&p.ct!=null&&p.ct<.35){lean=1-p.ct/.35;x+=Math.sign(p.contend.fx-p.x)*lean*5;}               // 빈자리 쪽으로 몸을 기울인다
    const dx=X(x)-camX,dz=Z(y)-camZ,along=dx*fx+dz*fz,lat=Math.abs(dx*fz-dz*fx);
    u.hold.visible=dx*dx+dz*dz>.2;                                                                               // 카메라 코앞이면 숨김
    const blk=along<R.pd+.25&&lat<.6?1:dx*dx+dz*dz<.9?.8:0;u.gh+=(blk-u.gh)*Math.min(1,dt*9);ghost(u,typeof DEV!=="undefined"&&DEV.show.ghost?u.gh:0);   // 2026-12-01: 기본은 투명하게 하지 않는다 (개발용 설정)         // 카메라와 나 사이를 가리면 반투명
    u.hold.position.set(X(x),0,Z(y));
    let ry=Math.PI/2-(p.face||0);if(p.state==="leaving"&&p.step===-1)ry=p.exitSeat&&p.exitSeat.side==="top"?0:Math.PI;
    {if(u.ry==null)u.ry=ry;let dr=ry-u.ry;while(dr>Math.PI)dr-=Math.PI*2;while(dr<-Math.PI)dr+=Math.PI*2;u.ry+=dr*Math.min(1,dt*7);u.hold.rotation.y=u.ry;}   // 몸을 돌릴 때 부드럽게 (문 쪽으로 돌아서는 낌새가 보이게)
    C.setSit(p3,false);p3.root.position.y=.86*h;T.stand(p3,time);if(T.habit)T.habit(p3,time,0);actOff(u);
    if(p.chair){C.setSit(p3,true);p3.root.position.y=.5+.07*h;T.sit(p3,0,time);}   // 휠체어 승객: 앉은 자세 (06 양심 승객, 2026-12-04)
    if(T.key!=="sleeper")p3.eyes(p3.o.eyes||"open");
    const sp=Math.hypot(p.x-u.lx,p.y-u.ly)*S/Math.max(dt,.001);u.spd+=(Math.min(1,sp/.7)-u.spd)*Math.min(1,dt*8);u.lx=p.x;u.ly=p.y;
    u.walk+=dt*10*u.spd;if(u.spd>.05&&!p.chair)legs(p3,u.walk,u.spd);
    if(lean)p3.torso.rotation.x+=.2*lean;
    u.yk=p.yieldT>0?Math.min(1,(u.yk||0)+dt*6):Math.max(0,(u.yk||0)-dt*4);if(u.yk)p3.torso.rotation.x+=(p.slot?.24:.1)*u.yk;   // 잠시만요: 손잡이 잡은 사람은 좌석 쪽으로 상체를 젖히고, 비켜 선 사람은 살짝 숙인다 (2026-12-01)
    // 손잡이 잡은 승객 (2026-11-30): 좌석 앞에 선 승객은 그 좌석 위 고리를 잡는다(한 손이 비는 차림만, 80%). 내릴 준비(p.prep)나 두리번(p.fk) 중에는 손을 놓는다.
    // 2026-12-01 개편: 몸은 옮기지 않는다(옆으로 미끄러지듯 움직였다). 몸을 잡는 손 반대쪽으로 조금 기울이고, 손은 잡는 쪽 어깨 앞 위로 뻗어 고리를 통로 쪽으로 당겨 잡는다.
    // 좌석 앞 제자리(8px 안)에 있을 때만 잡고, 끈은 1.25배까지만 늘어난다(strapAim)
    // 2026-12-04 플레이 의견(다른 승객은 손잡이를 안 잡는다): 좌석 앞자리를 차지하지 않은 승객도 손잡이 줄 아래에 멈춰 서 있으면 가장 가까운 빈 고리를 잡는다(80%)
    {const ha=holdArmOf(p),still=ha&&p.state==="standing"&&!p.prep&&!(p.fk>0)&&p.delay==null&&u.spd<.15&&u.lod<2;let rg=null;
      if(still&&R.g&&R.g.ringBy){const ri=R.g.ringBy.indexOf(p);if(ri>=0)rg=R.rings[ri];}   // 어느 고리를 쥘지는 규칙(index.html ringsTick)이 정한다 (2026-12-07)
      p3.torso.rotation.z=0;
      if(rg&&rg.held!==R.frame&&rg!==R.me.ring){p3.torso.rotation.z=ha*.08;u.hold.updateMatrixWorld(true);
        const tg=p3.torso.worldToLocal(V(rg.home.x,rg.home.y-RR-.02,rg.home.z));tg.x=ha>0?Math.max(tg.x,.17):Math.min(tg.x,-.17);tg.z=Math.max(tg.z,.2);
        const arm=p3.arms[ha],dl=tg.clone().sub(arm.S),L=Math.min(dl.length(),arm.a+arm.b),hand=p3.torso.localToWorld(arm.S.clone().addScaledVector(dl.normalize(),L));
        const aim=strapAim(rg,hand);if(aim.distanceTo(hand)<.12){C.reach(arm,p3.torso.worldToLocal(aim.clone()));pullStrap(rg,aim);rg.held=R.frame;}else p3.torso.rotation.z=0;}}
  }
  if(p.state==="standing"&&!p.chair&&!p.sp)standCue(p,p3,u,time);else if(p.state!=="seated")for(const l of p3.legs)l.th.rotation.z=0;   // v1.5 01-2·01-3
  // 특수 승객 (06): 백팩은 큰 배낭, 넓게 앉기는 옆자리에 올려 둔 짐
  if(p.sp==="backpack"&&!u.bigpack){const bg=new THREE.Group();bg.add(C.box(.46,.54,.24,"#e8843c"));const pk=C.box(.3,.2,.07,"#c9661f");pk.position.set(0,-.1,-.14);bg.add(pk);
    bg.position.set(0,.22,-.27);p3.torso.add(bg);u.bigpack=bg;bg.traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2)u.outl.push(o);else if(!u.mats.includes(o.material))u.mats.push(o.material);});}
  if(u.bigpack){u.bigpack.visible=p.sp==="backpack";
    if(u.bigpack.visible){u.bigpack.position.z=p.bpFront?.27:-.27;if(p.bpWarn)p3.root.rotation.y+=Math.sin(time*26)*.14;}}   // 돌기 직전에 어깨를 들썩인다
  if(p.sp==="drunk"){const th=u.hold.rotation.y,tilt=(dir,k)=>{p3.root.rotation.z+=-dir*k*Math.cos(th);p3.root.rotation.x+=dir*k*Math.sin(th);};   // 취객 (06): 월드 x 방향으로 몸을 기울인다
    if(p.state==="seated"){const c=((time+p.ph*3)%4.5)/4.5,k=c<.3?0:c<.6?(c-.3)/.3:c<.85?1:1-(c-.85)/.15;tilt(p.dzDir||1,.36*k);p3.neck.rotation.x+=.35*k;p3.eyes(k>.4?"closed":p3.o.eyes||"open");}   // C. 꾸벅꾸벅 졸다 옆자리로 기운다
    else if(p.state==="standing"){tilt(1,Math.sin(time*2.6+p.ph)*.13);if(p.lurch>0)tilt(p.ldir,.32*Math.min(1,p.lurch/.2));if(p.drWarn)p3.root.rotation.y+=Math.sin(time*26)*.14;}}   // A. 비틀거림, D. 쏠리기 직전 들썩임과 쏠림
  // 2026-12-04 특수 승객 2차: 통로 판매원은 물건을 담은 판을 두 손으로 앞에 든다
  if(p.sp==="vendor"&&!u.tray){const tg=new THREE.Group();tg.add(C.box(.5,.05,.3,"#c9a26b"));
    [["#e5484d",-.15],["#3f63a0",0],["#f2b705",.15]].forEach(([c,x])=>{const b=C.box(.11,.08,.16,c);b.position.set(x,.065,0);tg.add(b);});
    tg.position.set(0,.06,.36);p3.torso.add(tg);u.tray=tg;tg.traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2)u.outl.push(o);else if(!u.mats.includes(o.material))u.mats.push(o.material);});}
  if(u.tray){u.tray.visible=p.sp==="vendor";if(u.tray.visible){C.reach(p3.arms[1],V(.2,.12,.33));C.reach(p3.arms[-1],V(-.2,.12,.33));p3.neck.rotation.set(.05,Math.sin(time*1.1+p.ph)*.35,0);}}
  if(p3.prop.cup)p3.prop.cup.visible=p.sp!=="vendor";
  // 현장학습 단체: 어린이는 노란 모자, 선생님은 깃발을 든다
  if(p.kid&&!u.kcap){const c=C.sph(.145,"#ffd43b");c.scale.set(1,.55,1);c.position.y=.2;p3.neck.add(c);const v=C.box(.16,.014,.08,"#ffd43b");v.position.set(0,.165,.14);p3.neck.add(v);u.kcap=[c,v];
    for(const o of u.kcap)o.traverse(x=>{if(!x.isMesh)return;if(x.material===C.OM||x.material===C.OM2)u.outl.push(x);else if(!u.mats.includes(x.material))u.mats.push(x.material);});}
  if(u.kcap)for(const o of u.kcap)o.visible=!!p.kid;
  if(p.teacher&&!u.flag){const fg=new THREE.Group(),st=C.cyl(.012,.62,"#4a4f57");st.position.y=.31;fg.add(st);const fl=C.box(.2,.13,.01,"#00A84D");fl.position.set(.1,.56,0);fg.add(fl);p3.torso.add(fg);u.flag=fg;
    fg.traverse(x=>{if(!x.isMesh)return;if(x.material===C.OM||x.material===C.OM2)u.outl.push(x);else if(!u.mats.includes(x.material))u.mats.push(x.material);});}
  if(u.flag){u.flag.visible=!!p.teacher;if(p.teacher&&p.state!=="seated"){u.flag.position.set(.26,.28,.14);u.flag.rotation.set(0,0,Math.sin(time*2+p.ph)*.12);C.reach(p3.arms[1],V(.26,.36,.16));}}
  // 등산 단체: 등산복 유형이 아닌 일행에게 챙 모자와 등산 스틱
  if(p.sp==="hikers"&&p.arch!=="hiker"&&!u.hike){const hg=new THREE.Group(),br=C.cyl(.2,.018,"#6b7a3a");br.position.y=.225;hg.add(br);const cr=C.cyl(.105,.1,"#6b7a3a",.125);cr.position.y=.28;hg.add(cr);p3.neck.add(hg);
    const st=C.cyl(.014,1.04,"#4a4f57");const gr=C.cyl(.022,.12,"#e5484d");gr.position.y=.46;st.add(gr);p3.torso.add(st);u.hike={hg,st};
    for(const g of[hg,st])g.traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2)u.outl.push(o);else if(!u.mats.includes(o.material))u.mats.push(o.material);});}
  if(u.hike){const on=p.sp==="hikers"&&p.arch!=="hiker";u.hike.hg.visible=on;u.hike.st.visible=on&&p.state!=="seated";if(on&&p.state!=="seated")u.hike.st.position.set(.3,-.36,.2);}
  // 구간 전용 승객 (03, 2026-12-04 기획자 결정): 기존 몸에 소품을 달아 차림새로 하차역을 읽게 한다. 등에 메는 것과 끄는 것은 앉으면 감춘다
  if(u.petM&&p.state!=="seated")u.petM.visible=false;   // v1.5 03-9 이동장은 앉아 있을 때만
  if(!u.zp&&ZPROP[p.arch]&&!TYPE[p.arch]){const z=ZPROP[p.arch]();for(const k in z){(k==="head"?p3.neck:p3.torso).add(z[k]);z[k].traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2)u.outl.push(o);else if(!u.mats.includes(o.material))u.mats.push(o.material);});}u.zp=z;}
  if(u.zp){const st=p.state!=="seated";if(u.zp.back)u.zp.back.visible=st;if(u.zp.side)u.zp.side.visible=st;}
  // 기대어 잠든 승객: 눈을 감고, 기댈 때는 옆자리 쪽으로 몸과 고개가 기운다
  if(p.sp==="leaner"&&p.state==="seated"){u.lk=(u.lk||0)+((p.lnOn&&!p.spOff?(p.lnDrop>0?1.6:1):0)-(u.lk||0))*Math.min(1,dt*3);const th=u.hold.rotation.y,k=u.lk,dir=p.lnDir||1;   // v1.5 03-6: 내가 먼저 일어나면 빈자리 쪽으로 더 깊이 기운다 (lnDrop)
    p3.root.rotation.z+=-dir*.42*k*Math.cos(th);p3.root.rotation.x+=dir*.42*k*Math.sin(th);p3.neck.rotation.x+=.3+.15*k;p3.neck.rotation.z+=-dir*.3*k*Math.cos(th);if(!p.spOff)p3.eyes("closed");}
  // 양심 승객 (06 4장, 2026-12-04): 다친 승객은 오른쪽 정강이 깁스와 목발, 유모차·휠체어는 몸 앞의 유모차 또는 몸 아래 휠체어
  const own=(u,g)=>g.traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2)u.outl.push(o);else if(!u.mats.includes(o.material))u.mats.push(o.material);});
  if(p.sp==="hurt"&&!u.hurt){const cast=C.cyl(.085,.3,"#f4f4ef");cast.position.y=-.2;p3.legs[1].shn.add(cast);
    const cr=new THREE.Group(),pole=C.cyl(.016,1.05,"#9aa3ad");pole.position.y=-.38;cr.add(pole);const pad=C.box(.05,.04,.16,"#3b3f46");pad.position.y=.15;cr.add(pad);const grip=C.box(.04,.04,.1,"#3b3f46");grip.position.set(0,-.12,.03);cr.add(grip);
    p3.torso.add(cr);u.hurt={cast,cr};own(u,cast);own(u,cr);}
  if(u.hurt){const on=p.sp==="hurt";u.hurt.cast.visible=on;u.hurt.cr.visible=on&&p.state!=="seated";
    if(on&&p.state!=="seated"){u.hurt.cr.position.set(.27,.34,.02);u.hurt.cr.rotation.set(0,0,-.08);C.reach(p3.arms[1],V(.27,.22,.05));
      if(p.stum>0){const th=u.hold.rotation.y,k=Math.min(1,p.stum/.3)*.3,dir=Math.sign(p.sway||1);p3.root.rotation.z+=-dir*k*Math.cos(th);p3.root.rotation.x+=dir*k*Math.sin(th);}}}   // 급정거 때 휘청한다
  if(p.sp==="stroller"&&!u.cart){const sg=new THREE.Group(),bd=C.box(.42,.3,.5,"#5d7a99");bd.position.y=.52;sg.add(bd);const hood=C.sph(.24,"#46607d");hood.scale.set(.9,.7,.6);hood.position.set(0,.68,-.14);sg.add(hood);
      const hb=C.box(.44,.03,.03,"#22262b");hb.position.set(0,.95,-.4);sg.add(hb);for(const sx of[-1,1]){const bar=C.box(.025,.5,.025,"#22262b");bar.position.set(sx*.2,.72,-.33);bar.rotation.x=-.5;sg.add(bar);}
      for(const [x,z] of[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]]){const w=C.cyl(.08,.04,"#22262b");w.rotation.z=Math.PI/2;w.position.set(x,.08,z);sg.add(w);}
    const ch=new THREE.Group(),seat=C.box(.46,.06,.44,"#3b3f46");seat.position.y=.46;ch.add(seat);const back=C.box(.46,.46,.05,"#3b3f46");back.position.set(0,.72,-.22);ch.add(back);
      for(const sx of[-1,1]){const w=C.cyl(.3,.04,"#8a8f98");w.rotation.z=Math.PI/2;w.position.set(sx*.27,.3,-.02);ch.add(w);const sw=C.cyl(.06,.03,"#22262b");sw.rotation.z=Math.PI/2;sw.position.set(sx*.18,.06,.24);ch.add(sw);}
    u.hold.add(sg);u.hold.add(ch);u.cart={sg,ch};own(u,sg);own(u,ch);}
  if(u.cart){const on=p.sp==="stroller";u.cart.sg.visible=on&&!p.chair;u.cart.ch.visible=on&&!!p.chair;
    if(on&&!p.chair){u.cart.sg.position.set(0,0,.62);C.reach(p3.arms[1],V(.2,.12,.42));C.reach(p3.arms[-1],V(-.2,.12,.42));}
    if(on&&p.chair){u.cart.ch.position.set(0,0,0);}}
  if(p.sp==="sprawl"&&p.state==="seated"&&p.spv!=="legs"){const ns=G.seats.find(o=>o.narrow===p);
    if(ns){if(!R.spBag){R.spBag=C.box(.26,.24,.34,"#8a5a2c");R.scene.add(R.spBag);}
      R.spBag.position.set(X(p.seat.x+(ns.x-p.seat.x)*.66),.57,Z(p.seat.y)+(p.seat.side==="top"?.02:-.02));R.spBagT=time;}}
  errSync(p,p3,u,time);   // v1.5 02-2 오늘의 사정 소품
  if(p.sp==="sprawl"&&p.state==="seated"&&p.spv==="legs"){p3.legs[0].th.rotation.z=-.42;p3.legs[1].th.rotation.z=.42;}   // v1.5 02-3: 넓게 앉기의 겉모습 변형(다리를 벌려 옆자리를 좁힌다)
  // 멀리 있는 사람은 외곽선을 끈다 (그리기 부담 줄이기)
  const ddx=u.hold.position.x-camX,ddz=u.hold.position.z-camZ,far=ddx*ddx+ddz*ddz>20;
  const d2c=ddx*ddx+ddz*ddz,lod=d2c>72?2:d2c>26?1:0;   // 거리에 따라 작은 부분을 생략
  if(lod>=1)for(const o of u.d1)o.visible=false;else if(u.lod>=1)for(const o of u.d1)o.visible=true;
  if(lod>=2)for(const o of u.d2)o.visible=false;else if(u.lod>=2)for(const o of u.d2)o.visible=true;
  u.lod=lod;
  const noLine=far||!!u.ghOn;if(noLine!==u.far){u.far=noLine;for(const o of u.outl)o.visible=!noLine;}
}
/* ---------- v1.5 02 단서와 읽기 (2026-12-10 하위 세션) ----------
   02-2 사정 소품: 단순한 도형. 손이 내려가 있으면 그 손에 들고, 아니면 몸에 붙인다(팔은 유형의 자세 그대로).
   02-3 앉은 승객의 행동: 유형의 앉은 자세(T.sit) 위에 팔·고개·소품만 덮어쓴다. u.k(0 평소 → 1 내릴 낌새)로 행동마다 다른 낌새를 보인다.
   02-4 오래 갈 신호: 다리를 꼬고 등을 기댄 채 그 일을 한다. 곧 내릴 사람은 아무것도 꺼내지 않고 교통카드를 쥐고 있다 */
const ownAll=(u,g)=>g.traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2)u.outl.push(o);else if(!u.mats.includes(o.material))u.mats.push(o.material);});
const grp=(...ms)=>{const g=new THREE.Group();for(const [m,x,y,z,rx,ry,rz] of ms){m.position.set(x||0,y||0,z||0);m.rotation.set(rx||0,ry||0,rz||0);g.add(m);}return g;};
const glow=(r,c)=>new THREE.Mesh(new THREE.SphereGeometry(r,12,10),basic(c));
const EPROP={
 hosp:()=>grp([C.box(.2,.25,.03,"#fbfbf6")],[C.box(.08,.025,.006,"#18a058"),0,.02,.017],[C.box(.025,.08,.006,"#18a058"),0,.02,.017],[C.box(.2,.03,.032,"#d7e8dc"),0,.11,0]),   // 초록 십자 약 봉투
 flower:()=>grp([C.cyl(.1,.3,"#f6eedf",.022),0,0,0],[C.sph(.052,"#e5484d"),-.04,.17,0],[C.sph(.05,"#ffd43b"),.045,.17,.02],[C.sph(.048,"#f08fb5"),0,.19,-.04],[C.sph(.045,"#fffdf5"),.01,.2,.045],[C.box(.03,.05,.03,"#3f9a6a"),.06,.13,0]),   // 포장한 꽃다발
 folder:()=>grp([C.box(.24,.31,.026,"#1f3a68")],[C.box(.13,.05,.006,"#fffdf5"),0,.07,.015]),   // 남색 서류철과 흰 이름표
 travel:()=>grp([C.box(.3,.42,.17,"#2a9d8f")],[C.box(.31,.03,.175,"#1d6f66"),0,.05,0],[C.box(.02,.2,.02,"#22262b"),-.08,.31,0],[C.box(.02,.2,.02,"#22262b"),.08,.31,0],[C.box(.18,.025,.025,"#22262b"),0,.41,0],[C.cyl(.03,.03,"#22262b"),-.1,-.22,.06,0,0,Math.PI/2],[C.cyl(.03,.03,"#22262b"),.1,-.22,.06,0,0,Math.PI/2]),   // 바퀴 가방
 gym:()=>grp([C.cyl(.1,.42,"#22262b"),0,0,0,0,0,Math.PI/2],[C.cyl(.103,.05,"#e5484d"),.12,0,0,0,0,Math.PI/2],[C.cyl(.103,.05,"#e5484d"),-.12,0,0,0,0,Math.PI/2],[C.box(.03,.12,.02,"#e5484d"),0,.1,0]),   // 운동 가방
 gift:()=>grp([C.box(.24,.27,.1,"#e5487d")],[C.box(.245,.035,.105,"#f2c14e"),0,.03,0],[C.box(.035,.275,.105,"#f2c14e")],[C.mk(new THREE.TorusGeometry(.055,.011,6,12,Math.PI),"#f2c14e"),0,.135,0]),   // 리본 선물 쇼핑백
 stick:()=>grp([C.cyl(.017,.26,"#22262b")],[glow(.055,"#9fe8ff"),0,.17,0],[C.cyl(.04,.02,"#fffdf5"),0,.12,0]),   // 응원봉 (빛나는 머리)
};
const ERR_STAND={hosp:"hand",gift:"hand",folder:[.24,.13,.03,0,0,.1],flower:[.12,.14,.21,-.5,0,.35],gym:[-.25,-.08,-.04],stick:[.13,.5,-.2,0,0,-.25],travel:"floor"};
const ERR_SIT={hosp:[.16,.12,.31,-1.35,0,0],gift:"under",folder:[0,.24,.26,-.25,0,0],flower:[-.08,.24,.3,-.3,0,.95],gym:[0,.17,.33],stick:[.13,.28,.29,-.35,0,0],travel:"floor"};
const HV=new THREE.Vector3();
function errSync(p,p3,u,time){
  const k=p.err;if(u.epK===k&&!k)return;
  if(u.epK!==k){if(u.ep)for(const g of Object.values(u.ep))g.visible=false;u.epK=k;}
  if(!k)return;
  u.ep=u.ep||{};let g=u.ep[k];
  if(!g){g=EPROP[k]();u.ep[k]=g;ownAll(u,g);}
  const sat=p.state==="seated",at=(sat?ERR_SIT:ERR_STAND)[k];g.visible=true;
  if(at==="under"){if(g.parent!==u.hold)u.hold.add(g);g.position.set(0,.14,.44);g.rotation.set(0,Math.PI/2,0);return;}   // 2026-12-10 기획자: 둘 자리가 없으면 양다리 사이에(정강이 사이 바닥에 세로로). 종아리 뒤(좌석 아래)는 좌석 앞판에 가려 단서가 안 보였다. 전에는 엉덩이 옆 바깥에 붙여 옆 사람 다리 사이에 끼어 보였다
  if(at==="floor"){if(g.parent!==u.hold)u.hold.add(g);   // 바퀴 가방은 바닥에 세운다
    if(sat)g.position.set(.3,.21,.5),g.rotation.set(0,.3,0);else g.position.set(.36,.21,.04),g.rotation.set(0,Math.PI/2,0);return;}
  if(at==="hand"){   // 2026-12-10 오류 수정(쇼핑백이 공중에 뜸, 기획자: 봇도 한 손에 하나): 고리를 잡는 손(holdArmOf)에 쥔다. 다른 손은 유형의 소품이 있고, 소품을 든 동안은 고리를 잡지 않는다(index.html ringsTick)
    let s=holdArmOf(p);u.hold.updateMatrixWorld(true);
    if(!s&&u.spd>=.15){let by=1e9;for(const a of[1,-1]){HV.set(0,-.25,0);p3.arms[a].el.localToWorld(HV);p3.torso.worldToLocal(HV);if(HV.y<-.02&&HV.y<by){by=HV.y;s=a;}}}   // 두 손에 짐을 든 차림이 걸을 때: 짐을 든(내려뜨린) 손에 함께 든다
    if(!s){if(g.parent!==u.hold)u.hold.add(g);g.position.set(0,.14,.04);g.rotation.set(0,Math.PI/2,0);return;}   // 두 손에 짐을 든 차림이 서 있을 때: 양다리 사이 바닥에 세로로 (2026-12-14 기획자: 종아리 뒤는 사람 뒤에 떨어져 보였다. 그 전 발 옆 바깥은 옆 사람과 겹쳤다)
    if(g.parent!==p3.torso)p3.torso.add(g);
    HV.set(0,-.25,0);p3.arms[s].el.localToWorld(HV);p3.torso.worldToLocal(HV);g.position.set(HV.x,HV.y-.17,HV.z);g.rotation.set(0,Math.PI/2,0);return;}   // 손 아래에 매달린다 (손이 움직이면 따라간다. 멀리 있어도 같은 계산)
  if(g.parent!==p3.torso)p3.torso.add(g);
  g.position.set(at[0],at[1],at[2]);g.rotation.set(at[3]||0,at[4]||0,at[5]||0);
}
const HANDPROPS=["phone","book","cards","cup"];   // 유형의 손에 든 소품: 행동을 하는 동안은 감춘다
const KIDC=["#ffd43b","#7fcfb0","#f08fb5","#7fb0e8"];
function actProps(u,p3){   // 행동 소품은 처음 필요할 때 한 번 만든다
  const ph=()=>{const g=new THREE.Group();g.add(C.box(.075,.15,.014,"#15181c"));const s=new THREE.Mesh(new THREE.PlaneGeometry(.06,.125),basic("#8fd0ff"));s.position.z=-.008;s.rotation.y=Math.PI;g.add(s);return g;};
  const pg=c=>{const g=new THREE.Group(),m=C.box(.13,.18,.02,c);m.position.x=.065;g.add(m);return g;};
  const bk=new THREE.Group(),bl=pg("#fffdf5"),br=pg("#fffdf5");bl.rotation.y=Math.PI;bk.add(bl);bk.add(br);const cov=C.box(.012,.185,.03,"#c0392b");bk.add(cov);bk.userData={bl,br};
  const kid=new THREE.Group(),kc=KIDC[u.key.length%KIDC.length],kb=C.box(.2,.22,.14,kc);kb.position.y=.11;kid.add(kb);const kh=C.sph(.095,"#f5d6b8");kh.position.y=.31;kid.add(kh);
  const hr=C.sph(.1,"#2b211c");hr.scale.set(1,.6,1);hr.position.set(0,.35,-.01);kid.add(hr);for(const sx of[-1,1]){const lg=C.cyl(.035,.2,"#3b4a6b");lg.position.set(sx*.05,-.02,.1);lg.rotation.x=Math.PI/2;kid.add(lg);const sh=C.box(.06,.05,.09,"#e5484d");sh.position.set(sx*.05,-.04,.21);kid.add(sh);}
  const ap={phone:ph(),book:bk,mirror:grp([C.cyl(.078,.016,"#f08fb5"),0,0,0,Math.PI/2,0,0],[new THREE.Mesh(new THREE.CircleGeometry(.064,14),basic("#cfe8f5")),0,0,.01]),
    pouch:C.box(.16,.07,.08,"#f08fb5"),tubes:grp([C.cyl(.012,.07,"#e5484d"),.12,0,0,0,0,Math.PI/2],[C.cyl(.014,.06,"#22262b"),.12,0,.04,0,0,Math.PI/2]),kid,
    card:C.box(.085,.055,.008,"#3f8fd6"),lunch:grp([C.box(.2,.06,.14,"#f2c14e")],[C.box(.18,.02,.12,"#fffdf5"),0,.035,0],[C.box(.2,.015,.14,"#c9a227"),.2,.0,0]),sticks:grp([C.cyl(.005,.2,"#8a5a2c"),-.01,0,0],[C.cyl(.005,.2,"#8a5a2c"),.01,0,0]),
    yarn:grp([C.sph(.055,"#d0562b")],[C.cyl(.006,.26,"#c9a227"),-.05,.12,.03,0,0,.7],[C.cyl(.006,.26,"#c9a227"),.05,.12,.03,0,0,-.7])};
  for(const k in ap){ap[k].visible=false;p3.torso.add(ap[k]);ownAll(u,ap[k]);}
  return ap;
}
function actOff(u){
  if(!u.actOn)return;u.actOn=false;if(u.ap)for(const k in u.ap)u.ap[k].visible=false;
  if(u.hid){for(const m of u.hid)m.visible=true;u.hid=null;}
}
const LV=(a,b,k)=>V(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)),PUT=(m,a,r)=>{if(a.isVector3)m.position.copy(a);else m.position.set(a[0],a[1],a[2]);m.rotation.set(r?r[0]:0,r?r[1]:0,r?r[2]:0);m.visible=true;};
function actSync(p,p3,u,time,hn){
  const act=typeof actNow==="function"?actNow(p):null;
  const mateLook=()=>{if(p.mate&&p.mate.seat&&p.seat&&(p.bubble||p.mate.bubble))p3.neck.rotation.y+=Math.sign(p.mate.seat.x-p.seat.x)*(p.seat.side==="top"?1:-1)*.55;};   // 02-8 일행: 말할 때 서로 본다
  if(!act){actOff(u);mateLook();return;}
  const ap=u.ap||(u.ap=actProps(u,p3));
  if(!u.actOn||u.actK!==(act==="kid")){actOff(u);u.actOn=true;u.actK=act==="kid";u.hid=[];for(const n in p3.prop)if(act==="kid"?!["pack","stick","zz"].includes(n):HANDPROPS.includes(n))u.hid.push(p3.prop[n]);}   // 아이를 앉힌 사람은 무릎 위 짐도 내려 둔다
  for(const m of u.hid)m.visible=false;for(const n in ap)ap[n].visible=false;
  {const pk=p3.prop.pack;if(pk&&pk.position.z>0){pk.position.set(-.33,-.27,.2);pk.rotation.set(0,Math.PI/2,0);}}   // 무릎 위 배낭(대학생·교복)은 발치에 내려 둔다: 무릎의 행동 소품이 가려지지 않게
  const k=act==="card"?u.k:p.settle?0:u.k,t=time+p.ph*3,R=(s,a)=>C.reach(p3.arms[s],Array.isArray(a)?V(a[0],a[1],a[2]):a),nk=p3.neck.rotation;
  if(p.settle){p3.legs[1].th.rotation.x=-Math.PI/2-.32;p3.legs[1].th.rotation.z=.32;p3.legs[1].shn.rotation.x=Math.PI/2+.12;p3.torso.rotation.x-=.1;}   // 02-4 오래 갈 사람: 다리를 꼬고 등을 기댄다
  switch(act){
   case"phone":{PUT(ap.phone,LV([0,.39,.29],[.22,0,.17],k),[-.3-.4*k,0,0]);ap.phone.visible=k<.85;R(1,LV([.06,.33,.27],[.2,-.02,.16],k));R(-1,LV([-.06,.33,.27],[-.15,.11,.3],k));nk.set(lerp(.45,-.08,k),Math.sin(t*1.7)*.5*k,0);break;}   // 폰을 넣고 고개를 든다
   case"drama":case"game":{const j=act==="game"?Math.sin(t*16)*.012:0;PUT(ap.phone,[0,.33,.3],[-.5,0,Math.PI/2]);R(1,[.08,.32+j,.29]);R(-1,[-.08,.32-j,.29]);nk.set(.42,0,0);break;}   // 가로로 든 폰
   case"book":{const op=1-sm(k*1.6),bk=ap.book;bk.userData.bl.rotation.y=Math.PI-.45*op;bk.userData.br.rotation.y=.45*op-(p.settle?0:Math.max(0,Math.sin(t*.35))**40*1.2);   // 책을 덮어 가방에 넣는다. 가끔 장을 넘긴다
     PUT(bk,LV([0,.33,.31],[-.27,.06,.17],sm(k*1.3-.3)),[-.55,0,0]);bk.visible=k<.88;R(1,LV([.14,.32,.3],[.03,.3,.3],k));R(-1,LV([-.14,.32,.3],[-.26,.1,.19],k));nk.set(lerp(.5,-.05,k),Math.sin(t*1.5)*.35*k,0);break;}
   case"doze":{const c=(t*.32)%1,dn=c<.75?sm(c/.75):1-sm((c-.75)/.08);R(1,[.09,.1,.31]);R(-1,[-.09,.1,.31]);   // 고개가 떨어졌다 든다 → 화들짝 깨어 역 이름을 본다
     nk.set(lerp(.2+.5*dn,-.12,k),Math.sin(t*6)*.5*k,0);p3.eyes(k>.4?"wide":"closed");break;}
   case"call":{PUT(ap.phone,[.15,.62,.05],[0,-.3,.25]);R(1,[.18,.56,.06]);R(-1,LV([-.09,.12,.3],[-.14,.25,.28],k));nk.set(lerp(.12,-.05,k),.22+Math.sin(t*1.4)*.45*k,.14);break;}   // 폰을 귀에 댄 작은 통화
   case"makeup":{const fresh=p.settle==="makeup";PUT(ap.pouch,[0,.12,.31]);if(fresh)PUT(ap.tubes,[-.06,.13,.31]);
     PUT(ap.mirror,LV([-.02,.53,.31],[0,.16,.31],sm(k*1.4)),[-.25,0,0]);ap.mirror.visible=k<.8;R(-1,LV([-.07,.43,.29],[-.07,.15,.31],k));R(1,LV([.07,.58+Math.sin(t*5)*.015,.17],[.07,.15,.31],k));nk.set(lerp(-.06,.32,k),0,0);break;}   // 손거울 → 파우치를 닫는다
   case"kid":{const kd=ap.kid;PUT(kd,LV([0,.17,.28],[0,.13,.33],k),[0,lerp(Math.PI,0,sm(k)),0]);kd.children[1].rotation.x=-.3*(1-k);   // 아이가 창밖을 본다 → 돌아앉히고 신발을 신긴다
     R(1,LV([.13,.2,.31],[.06,-.06,.5],k));R(-1,LV([-.13,.2,.31],[-.06,-.06,.5],k));p3.torso.rotation.x+=.35*k;nk.set(lerp(.15,.45,k),Math.sin(t*.7)*.2*(1-k),0);break;}
   case"card":{PUT(ap.card,LV([0,.14,.33],[.02,.33,.26],k),[-1.2+.9*k,0,0]);R(1,LV([.04,.12,.32],[.05,.3,.26],k));R(-1,LV([-.04,.12,.32],[-.12,.2,.3],k));nk.set(.06,Math.sin(t*.9)*.12+Math.sin(t*2)*.45*k,0);break;}   // 아무것도 꺼내지 않고 교통카드를 쥐고 있다
   case"knit":{const w=Math.sin(t*5)*.02;PUT(ap.yarn,[0,.17,.31]);R(1,[.1,.27+w,.3]);R(-1,[-.1,.27-w,.3]);nk.set(.48,0,0);break;}
   case"lunch":{PUT(ap.lunch,[0,.13,.31]);const e=Math.max(0,Math.sin(t*1.3))**3;PUT(ap.sticks,[.07,.2+.22*e,.27+.02*e],[.6,0,.3]);R(1,[.08,.18+.22*e,.27]);R(-1,[-.1,.14,.31]);nk.set(.38-.2*e,0,0);break;}   // 도시락
  }
  if(hn.stage===.5)nk.y+=Math.sin(time*3+p.ph)*.5;   // 안내방송에 고개만 드는 경우는 행동 중에도 보인다
  mateLook();
}
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
/* v1.5 03 앉아 있을 때 (2026-12-10): 옆자리 사건의 몸짓. 규칙은 index.html(p.seRole, p.vid, p.elbowT, p.slipT, p.pet)이 정하고 여기서는 그리기만 한다.
   앉은 1인칭 시점에서는 옆 사람이 화면 가장자리에 걸리므로 고개·팔·상체를 크게 쓴다. 사건이 오면 내 고개도 그쪽으로 반쯤 돌아간다(index.html seLookAt) */
function petModel(u,p3){const g=new THREE.Group(),bd=C.box(.44,.27,.3,"#9fb4c8");g.add(bd);const top=C.box(.2,.03,.05,"#5d6f80");top.position.set(0,.16,0);g.add(top);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(.28,.17),basic("#2b333c"));gr.position.set(0,0,.152);g.add(gr);
  const hd=C.sph(.075,"#e8a65a");hd.position.set(0,-.01,.12);g.add(hd);for(const sx of[-1,1]){const e=C.mk(new THREE.ConeGeometry(.03,.06,6),"#e8a65a");e.position.set(sx*.045,.065,.12);g.add(e);}
  for(const sx of[-1,1]){const ey=new THREE.Mesh(new THREE.SphereGeometry(.012,6,5),basic("#14181c"));ey.position.set(sx*.025,0,.192);g.add(ey);}
  g.userData.hd=hd;g.visible=false;p3.torso.add(g);ownAll(u,g);return g;}
function seSync(p,p3,u,time){
  const g=G,P=g.pl,s=p.seat;if(!s)return;
  p3.torso.rotation.y=0;p3.torso.rotation.z=0;   // 앉은 몸은 상체 비틀기·기울이기를 매 화면 새로 정한다 (아무도 되돌리지 않으므로 += 가 쌓이지 않게)
  if(u.seShow&&!u.actOn){for(const m of u.seShow)m.visible=false;}u.seShow=null;   // 지난 화면에 꺼낸 소품 (행동 중이면 actSync가 이미 정리했다)
  if(u.seHid){for(const m of u.seHid)if(!(u.actOn&&u.hid&&u.hid.includes(m)))m.visible=true;u.seHid=null;}   // 행동(actSync)이 감춘 소품은 그대로
  const me=P.seat&&P.seat.side===s.side&&Math.abs(P.seat.k-s.k)===1&&P.seat.zone===s.zone,toMe=me?Math.sign(P.seat.x-s.x)*(s.side==="top"?1:-1):0;   // 모델 기준 내 쪽 (+x면 1)
  const R_=(sd,a)=>C.reach(p3.arms[sd],V(a[0],a[1],a[2])),nk=p3.neck.rotation;
  const show=m=>{m.visible=true;(u.seShow||(u.seShow=[])).push(m);},hideHand=()=>{u.seHid=[];for(const n of HANDPROPS)if(p3.prop[n]&&p3.prop[n].visible){p3.prop[n].visible=false;u.seHid.push(p3.prop[n]);}};
  if(p.seRole==="peek"&&toMe){nk.y=toMe*1.25;nk.x=.32;p3.torso.rotation.y+=toMe*.3;p3.torso.rotation.z+=-toMe*.16;p3.torso.rotation.x+=.08;}   // 03-4 내 무릎 위 휴대폰 쪽으로 고개를 숙이고 몸을 기울인다
  if(p.vid){const ap=u.ap||(u.ap=actProps(u,p3));hideHand();for(const n in ap)if(n!=="phone"&&ap[n].visible)ap[n].visible=false;   // 03-5 가로로 든 휴대폰. 소리 표시는 overlay
    ap.phone.position.set(0,.36,.3);ap.phone.rotation.set(-.45,0,Math.PI/2);show(ap.phone);const b=Math.sin(time*7)*.012;R_(1,[.08,.35+b,.29]);R_(-1,[-.08,.35-b,.29]);nk.set(.38,Math.sin(time*1.3)*.08,0);
    if(Math.sin(time*2.2+p.ph)>.6)p3.torso.rotation.x-=.06;}   // 웃으며 들썩인다
  if(p.seRole==="talk"){const sd=toMe||1;nk.y=(toMe||0)*1.3+Math.sin(time*2.1)*.12;nk.x=-.16+Math.sin(time*5)*.03;p3.torso.rotation.y+=(toMe||0)*.35;R_(sd,[sd*.2,.3+.07*Math.sin(time*4.5),.33]);p3.torso.rotation.z+=-(toMe||0)*.07;}   // 03-7 나를 보며 손짓
  if(p.seRole==="scold"&&toMe){nk.y=toMe*1.2;nk.x=-.12;}   // 03-10 나를 보며 한마디
  if(p.elbowT>0&&toMe){const k=Math.sin(Math.min(1,p.elbowT/.7)*Math.PI);R_(toMe,[toMe*(.24+.24*k),.46,.18-.06*k]);p3.torso.rotation.z+=-toMe*.2*k;}   // 03-8 팔꿈치가 내 쪽으로
  if(p.slipT>0&&u.ap&&u.ap.mirror.visible){const k=1-p.slipT/1.2;u.ap.mirror.position.y-=.28*sm(k*2);u.ap.mirror.rotation.x-=1.2*sm(k*2);nk.x+=.25;}   // 03-8 급정거: 거울을 놓칠 뻔한다 (연출)
  if(p.pet){const m=u.petM||(u.petM=petModel(u,p3)),sd=p.petSeat?Math.sign(p.petSeat.x-s.x)*(s.side==="top"?1:-1):0;m.visible=true;m.position.set(sd*.13,.15,.31);m.rotation.set(0,-sd*.12,0);   // 03-9 무릎 위 이동장, 좁아진 옆자리 쪽으로 걸친다
    hideHand();R_(1,[.15+sd*.13,.3,.3]);R_(-1,[-.15+sd*.13,.3,.3]);nk.set(.35,Math.sin(time*.6+p.ph)*.15,0);m.userData.hd.position.y=-.01+Math.max(0,Math.sin(time*.9+p.ph))*.02;}
  else if(u.petM)u.petM.visible=false;
}
/* v1.5 01-3 성격 자세(글자 없이 짐작): 뻔뻔함은 가슴을 펴고 다리를 벌림, 소심함은 움츠리고 고개를 숙임, 지침은 어깨가 처지고 흔들림(필사적이면 고개를 들고 두리번), 양보형은 고개를 갸웃.
   v1.5 01-2 찜 낌새(서 있는 사람만): 몸과 발끝이 노리는 자리 쪽(규칙이 p.face를 돌림), 그 승객을 흘끗 봄, 가방 쪽 손을 가슴 앞으로, 상체를 그쪽으로 조금 기울임. 앉은 승객의 내릴 낌새와 겹치지 않게 서 있는 몸으로만 보인다 */
function standCue(p,p3,u,time){
  const per=p.per,dsp=typeof desperate==="function"&&desperate(p),lz=per==="bold"&&u.spd<.1?.11:0;p3.legs[0].th.rotation.z=lz;p3.legs[1].th.rotation.z=-lz;
  if(per==="bold"){p3.torso.rotation.x-=.08;p3.neck.rotation.x-=.1;}
  else if(per==="shy"){p3.torso.rotation.x+=.12;p3.neck.rotation.x+=.22;}
  else if(per==="kind"){p3.neck.rotation.z+=.13;}
  else if(per==="tired"){if(dsp){p3.neck.rotation.x-=.08;p3.neck.rotation.y+=Math.sin(time*2.6+p.ph)*.35;}else{p3.torso.rotation.x+=.16;p3.neck.rotation.x+=.28;p3.root.rotation.z+=Math.sin(time*.8+p.ph)*.035;}}
  const k=p.aimK||0,s=p.aim;if(!s||k<.2||typeof G!=="undefined"&&G&&G.carBlind>0)return;   // v1.5 07-6 옮긴 칸에서 둘러보는 동안은 찜 낌새도 안 보인다
  const a=Math.atan2(s.y-p.y,s.x-p.x),rel=angDiff(p.face||0,a),w=Math.pow(Math.max(0,Math.sin(time*(1.1+.8*k)+p.ph)),2);
  p3.neck.rotation.y=p3.neck.rotation.y*(1-w)+clamp(rel,-1,1)*w;p3.neck.rotation.x+=.18*w;   // 그 승객을 흘끗 본다 (낌새가 진할수록 자주)
  p3.torso.rotation.x+=.09*k;   // 상체를 그쪽으로
  if(k>.55&&u.lod<2){const ha=holdArmOf(p),arm=p3.arms[ha?-ha:-1];if(arm)C.reach(arm,V((ha?-ha:-1)*.07,.27,.3));}   // 가방 쪽 손을 가슴 앞으로 끌어안는다
}
function makeMe(){return makeMeLook((typeof CH==="function"?CH().look:null)||{shirt:"#a9c8e8",hair:"#1d1b1a",hairStyle:"side",h:1});}
// 사원증 카드 사진 (02 캐릭터 선택): 주인공 모델을 작은 캔버스에 한 번 그려 이미지로 둔다. 잠긴 캐릭터는 실루엣
const PRC={};let PRR=null;
function charPortrait(k,lk,dark){
  const key=k+(dark?"-d":"");if(PRC[key]!=null)return PRC[key];
  try{
    if(!PRR){const cv=document.createElement("canvas");cv.width=168;cv.height=220;PRR={cv,r:new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true})};PRR.r.setClearColor(0x000000,0);}
    const sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xffffff,.7));const dl=new THREE.DirectionalLight(0xffffff,.45);dl.position.set(1.2,3,2.5);sc.add(dl);
    const p=makeMeLook(lk);C.setSit(p,false);p.root.position.y=.86*(lk.h||1);p.root.rotation.y=.3;sc.add(p.root);
    if(dark)p.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material!==C.OM&&o.material!==C.OM2){o.material=o.material.clone();o.material.map=null;o.material.color.set(0x5b6066);}});
    const cam=new THREE.OrthographicCamera(-.42,.42,1.98,.88,.1,30);cam.position.set(0,0,10);cam.lookAt(0,0,0);
    PRR.r.render(sc,cam);PRC[key]=PRR.cv.toDataURL();
  }catch(e){PRC[key]="";}
  return PRC[key];
}
window.charPortrait=charPortrait;   // index.html의 캐릭터 선택 화면에서 쓴다
function makeMeLook(lk){   // 주인공 모델: 캐릭터(02)마다 차림(protagonist-lineup.html에서 고른 안). 사원증 줄은 공통
  return C.person(Object.assign({collar:"shirt",collarC:"same",cuffC:"shade",pants:"#2b3340",shoe:"#fffdf5"},lk,{
    cloth:(x,F,B)=>{
      if(lk.suit){x.fillStyle="#ffffff";x.beginPath();x.moveTo(F-34,22);x.lineTo(F+34,22);x.lineTo(F,150);x.fill();x.fillStyle=lk.suit;x.beginPath();x.moveTo(F-9,40);x.lineTo(F+9,40);x.lineTo(F+12,120);x.lineTo(F,142);x.lineTo(F-12,120);x.fill();   // 정장 셔츠 앞판과 넥타이
        x.strokeStyle=C.INK;x.lineWidth=4;x.beginPath();x.moveTo(F-34,22);x.lineTo(F,150);x.lineTo(F+34,22);x.stroke();}
      x.strokeStyle="#ffffff";x.lineWidth=7;x.beginPath();x.moveTo(F-26,34);x.lineTo(F,150);x.lineTo(F+26,34);x.stroke();x.fillStyle="#ffffff";x.fillRect(F-15,150,30,38);x.lineWidth=4;x.strokeStyle=C.INK;x.strokeRect(F-15,150,30,38);x.fillStyle="#00A84D";x.fillRect(F-10,156,20,6);
      if(B!==undefined){x.strokeStyle="#ffffff";x.lineWidth=7;x.beginPath();x.moveTo(B-40,30);x.quadraticCurveTo(B,46,B+40,30);x.stroke();}}}));   // 뒷목의 줄
}
// 걸린 손잡이: 잡은 손에 고리 아래쪽을 붙이고, 끈은 봉에서 고리까지 이어지게 기울이고 늘인다. 놓으면 제자리
function pullStrap(o,hand){const c=V(hand.x,hand.y+.02+RR,hand.z).sub(o.pivot),L=Math.max(.05,c.length());
  o.st.quaternion.setFromUnitVectors(DOWN,c.normalize());o.belt.scale.y=Math.max(.2,(L-RR)/BELT);o.belt.position.y=-(L-RR)/2;o.ring.position.y=-L;o.moved=true;}
function restStrap(o){o.st.quaternion.identity();o.belt.scale.y=1;o.belt.position.y=-BELT/2;o.ring.position.y=-BELT-RR;o.moved=false;}
function syncMe(g,dt,time){
  if(R.me.charK!==profile.char){const me=R.me;R.me.charK=profile.char;if(me.p3){me.hold.remove(me.p3.root);}me.p3=makeMe();me.hold.add(me.p3.root);me.mats=null;me.bag=null;me.bagK=null;me.phone=null;}   // 캐릭터가 바뀌면 다시 만든다
  const P=g.pl,me=R.me,p3=me.p3;p3.root.rotation.set(0,0,0);p3.torso.rotation.set(0,0,0);
  if(P.seat||me.hide){me.hold.visible=false;me.lx=P.x;me.ly=P.y;R.me.ring=null;return;}                                                                     // 앉으면 1인칭
  me.hold.visible=true;me.hold.position.set(X(P.x),0,Z(visY(P.x,P.y)));
  // 장착한 가방 (10): 백팩은 등(T로 앞), 크로스백·에코백은 옆구리, 서류 가방은 손
  {const bk=profile.equip.bag;if(me.bagK!==bk){if(me.bag)me.bag.parent.remove(me.bag);me.bag=null;me.bagK=bk;
    const g3=new THREE.Group();
    if(bk==="pack"){g3.add(C.box(.4,.48,.22,"#36507a"));const pk=C.box(.28,.18,.07,"#2a3f60");pk.position.set(0,-.1,-.13);g3.add(pk);g3.position.set(0,.22,-.25);p3.torso.add(g3);}
    // 2026-12-04 플레이 의견: 휴대폰을 볼 때도 가방을 손에 들고 있는 것처럼 보였다(끈이 없었다). 크로스백은 오른쪽 어깨에서 왼쪽 허리로 가로지르는 끈, 에코백은 왼쪽 어깨에 건 끈을 그려 손이 비었음을 보인다
    else if(bk==="cross"){g3.add(C.box(.07,.24,.2,"#6b4a2f"));for(const z of[-.135,.135]){const st=C.box(.035,.56,.014,"#4a3320");st.position.set(-.21,.3,z);st.rotation.z=.746;g3.add(st);}
      {const top=C.box(.04,.016,.3,"#4a3320");top.position.set(-.405,.515,0);top.rotation.z=.746;g3.add(top);}   // 어깨 위에서 앞뒤 끈을 잇는다 (2026-12-04 2차: 끈이 등 가운데에서 끊겨 보였다)
      g3.position.set(.25,-.05,0);p3.torso.add(g3);}
    else if(bk==="eco"){g3.add(C.box(.05,.34,.28,"#e9e1cc"));for(const z of[-.07,.07]){const st=C.box(.03,.44,.02,"#d6cdb4");st.position.set(-.045,.385,z);g3.add(st);}g3.position.set(.26,-.12,0);p3.torso.add(g3);}
    else if(bk==="brief"){g3.add(C.box(.09,.28,.38,"#3a2a20"));g3.position.set(.3,-.62,0);p3.torso.add(g3);}
    if(g3.children.length){me.bag=g3;me.mats=null;}}
   if(me.bag&&me.bagK==="pack")me.bag.position.z=P.packFront?.25:-.25;}
  {const want=!!(typeof run!=="undefined"&&run&&run.leg==="we"&&run.appt&&run.appt.carrier);   // 본가 방문 (04): 끌고 탄 캐리어를 오른쪽 뒤에 보인다 (2026-12-01)
    // 2026-12-04: 캐리어는 내 몸에 붙은 그림이 아니라 뒤에 끌려오는 물건이다(index.html myCar, P.car). 손잡이를 길게 뽑아 오른손으로 잡는다
    if(want&&!me.car){const c=new THREE.Group();c.add(C.box(.36,.54,.24,"#3f63a0"));for(const x of[-.09,.09]){const hd=C.box(.022,.4,.022,"#22262b");hd.position.set(x,.46,-.09);c.add(hd);}const bar=C.box(.22,.035,.04,"#22262b");bar.position.set(0,.66,-.09);c.add(bar);R.scene.add(c);me.car=c;}
    if(me.car){const cc=want&&P.car;me.car.visible=!!cc;if(cc){const cx=X(cc.x),cz=Z(visY(cc.x,cc.y)),px=X(P.x),pz=Z(visY(P.x,P.y));me.car.position.set(cx,.3,cz);me.car.rotation.y=Math.atan2(cx-px,cz-pz);}}}
  // 좌석 앞에서 좌석을 바라볼 때는 내 몸이 승객을 가리므로 몸은 그리지 않고 모서리 선만 남긴다 (개선점: 겹쳐서 투명해지는 표현)
  if(!me.mats){me.mats=[];me.outl=[];me.edges=[];me.front=null;p3.root.traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2){me.outl.push(o);return;}
    if(!me.mats.includes(o.material))me.mats.push(o.material);
    if(!o.userData.edge){const e=new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,40),EDGE_MAT);e.visible=false;e.renderOrder=3;o.add(e);o.userData.edge=e;}
    me.edges.push(o.userData.edge);});}
  {const pz=Z(P.y),fz=Math.sin(P.gaze),front=typeof DEV!=="undefined"&&DEV.show.ghost&&Math.abs(pz)>HW-1.3&&fz*pz>0&&Math.abs(fz)>.45;
    if(me.front!==front){me.front=front;for(const m of me.mats){m.colorWrite=true;m.transparent=front;m.opacity=front?.45:1;m.depthWrite=!front;m.needsUpdate=true;}for(const o of me.outl)o.visible=!front;for(const e of me.edges)e.visible=front;}}   // 좌석 쪽을 볼 때는 몸 전체를 반투명하게 채우고 윤곽선을 그린다 (2026-11-26: 선만 그리고 팔만 채우던 것이 어색함)
  const want=Math.PI/2-(P.turn?P.face:P.gaze),on=(P.brace||P.grip)&&!P.seat&&!R.me.hide;
  // 손잡이·기둥을 잡고 있는 동안 몸은 잡은 때의 방향을 지키고, 둘러보는 만큼은 고개가 돌아간다. 아주 뒤를 볼 때(1.2 넘게)만 몸이 따라 돈다.
  // 몸이 시선을 그대로 따라 돌면 잡은 팔이 몸 뒤로 넘어가며 빙글 돈다 (2026-12-01 플레이 의견: 기둥을 잡은 뒤 팔이 360도 돎)
  let look=0;
  {let d=want-me.hold.rotation.y;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;
    if(on&&!P.turn){const over=Math.abs(d)-1.2;if(over>0)me.hold.rotation.y+=Math.sign(d)*over*Math.min(1,dt*12);look=clamp(d,-1.2,1.2);}
    else me.hold.rotation.y+=d*Math.min(1,dt*12);}
  C.setSit(p3,false);p3.root.position.set(0,.86*(p3.o.h||1),0);
  C.reach(p3.arms[1],V(.245,-.04,.04));C.reach(p3.arms[-1],V(-.245,-.04,.04));p3.neck.rotation.set(.05,look,0);
  // 손잡이 잡기 (2026-11-30 개편): 좌석 앞에서는 가장 가까운 고리를 잡는다(고리는 좌석 수만큼이고 다른 승객은 고리를 쥐지 않으므로 늘 빈 고리를 잡는다).
  // 손은 고리 아래쪽을 쥐고, 고리는 손에 붙은 채 끈째 손 쪽으로 기울거나 조금 당겨진다. 문 옆에서는 기둥을 잡는다. 휴대용 손잡이만 주황 고리를 따로 그린다
  // 잡는 손 (2026-12-01 플레이 의견: 가방을 든 손으로 손잡이를 잡음). 모델의 +x 팔(arms[1])이 왼팔, -x 팔(arms[-1])이 오른팔이다.
  // 가방(크로스백·에코백·서류 가방)은 모두 왼쪽(+x)에 있으므로 가방을 챙긴 날은 오른손으로 잡는다. 가방이 없으면 왼손(카메라가 오른쪽 어깨 너머라 시야를 덜 가린다).
  // 오른손에 휴대폰을 들었으면 왼손으로 잡고, 서류 가방은 발치에 내려 둔다. 기둥은 몸의 왼쪽에 있으면 왼손, 오른쪽이면 오른손
  // 손 두 개 규칙 (20, 2026-12-01 결정): 손을 바꿔 잡지 않는다. 손잡이는 잡은 손 그대로(me.hoHa), 휴대폰·커피는 꺼낼 때 빈 손에 쥐고 넣을 때까지 그 손(me.phHa).
  // 차림마다 먼저 쓰는 손: 가방이 왼쪽에 있으면(크로스백·에코백) 손잡이는 오른손·휴대폰은 왼손, 가방이 없거나 백팩이면 손잡이는 왼손·휴대폰은 오른손.
  // 서류 가방은 왼손을 늘 차지하고 내려놓지 않는다: 손잡이도 휴대폰도 오른손뿐이라 둘 중 하나만 된다 (어느 쪽을 끌지는 index.html handRule)
  let ha=1,brief=me.bagK==="brief",sideBag=["cross","eco","brief"].includes(me.bagK);
  const car=!!(me.car&&me.car.visible);if(car&&!brief)sideBag=false;   // 캐리어를 끄는 날: 오른손은 캐리어. 손잡이와 휴대폰은 왼손부터 쓰고, 둘 다 쓰면 캐리어를 세워 두고 오른손을 쓴다 (2026-12-04)
  if(!on)me.hoHa=0;
  if(!(P.phone||P.sip>0))me.phHa=0;else if(!me.phHa)me.phHa=brief?-1:me.hoHa?-me.hoHa:sideBag||car?1:-1;
  const pa=me.phHa||0,first=brief?-1:pa?-pa:0;   // first: 꼭 써야 하는 손 (없으면 0)
  {if(!R.gripV){const rg=new THREE.Mesh(new THREE.TorusGeometry(.075,.018,8,20),basic("#f08a24"));rg.visible=false;R.scene.add(rg);R.gripV={rg};}
    let T=V(.2,.84,.08),ring=null,world=null,pole=false;
    if(on&&P.brace){const wx=X(P.x),wz=Z(visY(P.x,P.y));
      if(nearPole(P.x,P.y)){let q=null,bd=1e9;for(const o of R.poles){const d=(o.position.x-wx)**2+(o.position.z-wz)**2;if(d<bd){bd=d;q=o;}}
        if(q){world=V(q.position.x,1.32,q.position.z);pole=true;}}
      else{ha=me.hoHa||first||(sideBag?-1:1);   // 잡는 쪽 어깨 앞에서 가장 가까운 고리 (다른 승객이 쥔 고리는 건너뛴다)
        const th=me.hold.rotation.y,hx=wx+ha*Math.cos(th)*.17,hz=wz-ha*Math.sin(th)*.17;let bd=.6*.6;
        if(g.myRing!=null&&R.rings[g.myRing])ring=R.rings[g.myRing];   // 규칙이 정한 내 고리 (2026-12-07: 승객이 쥔 고리는 못 잡음)
        else for(const o of R.rings){if(o.held===R.frame||o.src&&!gapOn(o.src))continue;const d=(o.home.x-hx)**2+(o.home.z-hz)**2;if(d<bd){bd=d;ring=o;}}
        if(ring)world=V(ring.home.x,ring.home.y-RR-.02,ring.home.z);}}   // 고리 아래쪽 테두리가 손바닥을 지나가게 쥔다
    if(pole){me.hold.updateMatrixWorld(true);const lx=p3.torso.worldToLocal(world.clone()).x;ha=me.hoHa||first||(lx<0?-1:1);}   // 기둥: 가까운 쪽 손(다른 것을 쥔 손은 빼고). 한번 잡으면 놓을 때까지 그 손
    else if(!ring)ha=me.hoHa||first||(sideBag?-1:1);
    if(on)me.hoHa=ha;
    // 2026-12-01: 몸은 옮기지 않는다(전에는 고리 옆으로 0.22m까지 미끄러지듯 비켜 섰다). 몸을 잡는 손 반대쪽으로 조금 기울이고,
    // 손은 잡는 쪽 어깨 앞 위(0.17m 바깥, 0.2m 앞)로 뻗어 고리를 통로 쪽으로 당겨 잡는다. 큰 머리를 팔이 뚫지 않는다
    if(ring)p3.torso.rotation.z=ha*.08;
    if(world){me.hold.updateMatrixWorld(true);T=p3.torso.worldToLocal(world.clone());
      if(ring){T.x=ha>0?Math.max(T.x,.17):Math.min(T.x,-.17);T.z=Math.max(T.z,.2);}   // 남는 차이는 끈이 기울어 받는다
      else{T.x=ha>0?Math.max(T.x,.12):Math.min(T.x,-.12);T.z=Math.max(T.z,.06);}}   // 기둥: 손이 몸 앞·옆에만 가게 (몸 뒤로 넘어가지 않게)
    else if(ha<0)T.x=-T.x;
    const arm=p3.arms[ha];
    let hand=null;
    if(on){me.hold.updateMatrixWorld(true);const dl=T.clone().sub(arm.S),L=Math.min(dl.length(),arm.a+arm.b);hand=p3.torso.localToWorld(arm.S.clone().addScaledVector(dl.normalize(),L));
      if(ring){const aim=strapAim(ring,hand);if(aim.distanceTo(hand)<.12){hand=aim;T=p3.torso.worldToLocal(aim.clone());}else ring=null;}}   // 끈은 1.25배까지만. 닿지 않으면 잡지 않는다
    if(on)C.reach(arm,T);
    for(const o of R.rings){if(o===ring&&hand)pullStrap(o,hand);else if(o.moved&&o.held!==R.frame)restStrap(o);}   // 승객이 이번 화면에 쥔 고리는 그대로 둔다
    R.me.ring=ring&&hand?ring:null;
    const gv=R.gripV;gv.rg.visible=!!(on&&P.grip&&hand);if(gv.rg.visible){gv.rg.position.set(hand.x,hand.y+.03,hand.z);gv.rg.rotation.set(0,me.hold.rotation.y,0);}
    {const h={L:brief?"brief":null,R:null},nm=a=>a>0?"L":"R";if(on)h[nm(ha)]=P.grip?"grip":pole?"pole":"ring";if(pa&&!(on&&pa===ha))h[nm(pa)]=P.sip>0?"cup":"phone";if(car&&!h.R)h.R="carrier";P.hands=h;}}   // HUD 손 아이콘 (20). 서류 가방은 늘 왼손에 든 채 (전에는 발치에 내려놓았다)
  // 휴대폰 보는 척 (07): 빈 손에 휴대폰을 들고 고개를 숙인다
  if(P.phone&&!me.phone){const ph=new THREE.Group();ph.add(C.box(.09,.17,.018,"#15181c"));const sc=new THREE.Mesh(new THREE.PlaneGeometry(.07,.14),basic("#8fd0ff"));sc.position.z=-.011;sc.rotation.y=Math.PI;ph.add(sc);
    ph.position.set(-.07,.2,.37);ph.rotation.set(-.95,0,.12);p3.torso.add(ph);me.phone=ph;}
  if(me.phone){me.phone.visible=!!P.phone;if(P.phone){me.phone.position.x=pa>0?.07:-.07;me.phone.rotation.z=pa>0?-.12:.12;}}
  if(P.phone){if(!(on&&pa===ha))C.reach(p3.arms[pa||-1],V(pa>0?.07:-.07,.14,.36));p3.neck.rotation.set(.5,look*.5,0);}
  if(P.sip>0&&!me.cup){const c=new THREE.Mesh(new THREE.CylinderGeometry(.036,.03,.13,12),basic("#e8e2d4"));const lid=new THREE.Mesh(new THREE.CylinderGeometry(.038,.038,.02,12),basic("#3a2a20"));lid.position.y=.07;c.add(lid);p3.torso.add(c);me.cup=c;}   // 커피 한 모금 (20): 마시는 동안 그 손을 쓴다
  if(me.cup){me.cup.visible=P.sip>0;if(P.sip>0){const sx=pa>0?.06:-.06;me.cup.position.set(sx,.4,.25);me.cup.rotation.set(-.5,0,0);if(!(on&&pa===ha))C.reach(p3.arms[pa||-1],V(sx,.36,.24));p3.neck.rotation.set(-.12,look*.5,0);}}
  if(car&&!(on&&ha<0)&&pa>=0){me.hold.updateMatrixWorld(true);me.car.updateMatrixWorld(true);C.reach(p3.arms[-1],p3.torso.worldToLocal(me.car.localToWorld(V(0,.68,-.09))));}   // 오른손이 비면 캐리어 손잡이를 잡는다
  if(g.squeeze>0&&!on&&!P.turn){me.sq=Math.min(1,(me.sq||0)+dt*6);}else me.sq=Math.max(0,(me.sq||0)-dt*4);   // 잠시만요로 비집는 동안: 어깨를 틀고 한 손을 앞으로 (2026-12-01)
  if(me.sq){p3.torso.rotation.y=.5*me.sq;if(!pa&&!on)C.reach(p3.arms[-1],V(-.1-.02*me.sq,.24*me.sq,.2+.18*me.sq));}                                                                 // 손잡이를 잡는다
  if(P.turn){   // 길 터 주기 (2026-11-30 개편): 몸을 옆으로 돌려 납작하게 서고, 팔은 가슴 쪽으로 당겨 붙이고, 고개만 내리는 사람(좌석) 쪽으로 돌린다. 두 팔을 앞으로 뻗던 자세는 어색했다
    const sz=P.turn.s.side==="top"?-1:1,th=me.hold.rotation.y;let ph=(sz>0?0:Math.PI)-th;while(ph>Math.PI)ph-=Math.PI*2;while(ph<-Math.PI)ph+=Math.PI*2;
    if(!(on&&ha>0)&&pa<=0&&!brief)C.reach(p3.arms[1],V(.09,.17,.19));if(!on)p3.torso.rotation.x=-.06;   // 손잡이를 잡거나 휴대폰·서류 가방을 든 팔은 그대로 둔다
    if(!(on&&ha<0)&&pa>=0)C.reach(p3.arms[-1],V(-.07,.11,.21));p3.neck.rotation.set(.12,clamp(ph,-.75,.75),0);}
  const sp=Math.hypot(P.x-me.lx,P.y-me.ly)*S/Math.max(dt,.001),k=Math.min(1,sp/1.2);me.lx=P.x;me.ly=P.y;const ct=typeof comboTier==="function"?comboTier():0;me.walk+=dt*11*k*(1+.05*ct);legs(p3,me.walk,k);
  if(ct&&k>.05)p3.root.position.y+=Math.abs(Math.sin(me.walk))*.011*ct*k;   // 루틴 콤보 (12의 4장): 콤보가 높을수록 걸음이 가볍다 (통통 튀는 걸음, 연출만)
}
/* ---------- 덧그림 (말풍선, 표시) ---------- */
function proj(x,y,z){const v=R.v.set(x,y,z).project(R.cam);return v.z>1||v.z<-1?null:[(v.x*.5+.5)*W,(-v.y*.5+.5)*H];}
function overlay(g,time){
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);ctx.textBaseline="middle";
  const P=g.pl;
  if(typeof DEBUG!=="undefined"&&DEBUG&&DEV.show.zones&&!P.seat){const inH=nearHandle(P.x,P.y);ctx.font="800 14px "+FONT;ctx.textAlign="left";ctx.fillStyle=inH?"#00a84d":"#E5484D";
    ctx.fillText("[개발] 손잡이 영역 "+(inH?"안":"밖")+(P.brace?" · 손잡이 잡는 중":P.grip?" · 휴대용 손잡이 잡는 중":""),26,H-150);}   // 개발용만. 왼쪽 아래 손·스킬 칸(C·T가 늘어도) 바로 위
  if(typeof DEBUG!=="undefined"&&DEBUG&&DEV.show.dest){   // 개발용 하차역 보기 (19 6장, 3-A): 앉은 승객 머리 위에 내릴 역과 남은 정거장. 다음 역에서 내리면 노랑
    ctx.font="800 12px "+FONT;ctx.textAlign="center";
    for(const p of g.ps){if(p.state!=="seated"||!p.seat)continue;const q=proj(X(p.seat.x),1.5,Z(p.seat.y));if(!q)continue;
      const nx=p.dest===g.st+1,lb=p.dest>=g.N?"종점까지":g.route[p.dest]+" ("+(p.dest-g.st)+")",w=ctx.measureText(lb).width+10;
      ctx.fillStyle=nx?"#F2B705":"rgba(20,24,28,.72)";ctx.beginPath();ctx.roundRect(q[0]-w/2,q[1]-9,w,18,9);ctx.fill();ctx.fillStyle=nx?"#14181c":"#fff";ctx.fillText(lb,q[0],q[1]+.5);}
    ctx.lineWidth=2;for(const s of g.seats){const r=s.rival;if(!r)continue;const rx=r==="player"?P.x:r.x,ry=r==="player"?P.y:r.y,a=proj(X(s.fx),.05,Z(s.fy)),b=proj(X(rx),.05,Z(ry));if(!a||!b)continue;   // v1.5 01-1 맞수 (개발용): 좌석 앞 → 맞수 주황 선, 찜 낌새 사람 → 노리는 자리 보라 점선
      ctx.strokeStyle=r==="player"?"#00a84d":"rgba(255,140,0,.8)";ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();}
    ctx.setLineDash([4,4]);ctx.strokeStyle="rgba(150,80,220,.85)";for(const p of g.ps){if(!p.aim||!(p.aimK>.3)||p.state!=="standing")continue;const a=proj(X(p.x),1.2,Z(p.y)),b=proj(X(p.aim.x),.8,Z(p.aim.y));if(a&&b){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();}}ctx.setLineDash([]);}
  if(g.tut&&g.tut.hl&&g.tut.hl.seat){const s=g.tut.hl.seat,q=proj(X(s.x),1.85+Math.sin(time*5)*.03,Z(s.y)),lb=g.tut.hlF?"과잠 대학생 · F":"과잠 대학생";   // 튜토리얼: 대학생 자리 (앉을 때까지)
    if(q){ctx.font="800 14px "+FONT;ctx.textAlign="center";const w=ctx.measureText(lb).width+18;ctx.fillStyle="#00a84d";ctx.beginPath();ctx.roundRect(q[0]-w/2,q[1]-34,w,24,12);ctx.fill();
      ctx.beginPath();ctx.moveTo(q[0]-7,q[1]-11);ctx.lineTo(q[0]+7,q[1]-11);ctx.lineTo(q[0],q[1]-3);ctx.fill();ctx.fillStyle="#fff";ctx.fillText(lb,q[0],q[1]-21);}}
  // 찜 표시
  for(const pl of g.plans){const s=pl.seat,q=proj(X(s.x),1.72,Z(s.y));if(!q)continue;
    ctx.fillStyle="#ffe34d";ctx.strokeStyle="#1f2a44";ctx.lineWidth=3;ctx.beginPath();ctx.arc(q[0],q[1],17,0,TAU);ctx.fill();ctx.stroke();
    ctx.fillStyle="#1f2a44";ctx.font="800 15px "+FONT;ctx.textAlign="center";ctx.fillText("찜",q[0],q[1]+1);}
  // v1.5 01-4 눈치 순간: 빈자리와 상대를 표시 (상대 머리 위 동그라미는 눈짓이 찬 만큼)
  if(g.so){const so=g.so,o=so.opp,qs=proj(X(so.s.x),1.05,Z(so.s.y)),qo=proj(X(o.x),1.95,Z(o.y)),pu=.5+.5*Math.sin(time*10);
    if(qs){ctx.strokeStyle="rgba(242,183,5,"+(.55+.4*pu)+")";ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(qs[0],qs[1],30+4*pu,14+2*pu,0,0,TAU);ctx.stroke();}
    if(qo){const k=Math.min(1,so.look/TUNE.soLook);ctx.lineWidth=4;ctx.strokeStyle="rgba(20,24,28,.55)";ctx.beginPath();ctx.arc(qo[0],qo[1],11,0,TAU);ctx.stroke();ctx.strokeStyle="#F2B705";ctx.beginPath();ctx.arc(qo[0],qo[1],11,-Math.PI/2,-Math.PI/2+TAU*k);ctx.stroke();}
    // 2026-12-14: 누구와 겨루는지 이름표 (맞수 머리 위, 빈자리 위)
    const tag=(q,t,c,dy)=>{if(!q)return;ctx.font="800 14px "+FONT;ctx.textAlign="center";const w=ctx.measureText(t).width+14,y=Math.max(140,q[1]+dy);ctx.fillStyle=c;ctx.beginPath();ctx.roundRect?ctx.roundRect(q[0]-w/2,y,w,22,6):ctx.rect(q[0]-w/2,y,w,22);ctx.fill();ctx.fillStyle="#fff";ctx.fillText(t,q[0],y+16);};
    tag(qs,"빈자리","#1f2a44",20);tag(qo,"맞수","#d9483b",-40);}   // 빈자리는 자리 표시 아래, 맞수는 머리 위 (겹쳐 보일 때 맞수가 위에 그려진다)
  // v1.5 01-9: 자리를 물려줄 사람
  if(g.heir&&g.ps.includes(g.heir)&&g.heir.state==="standing"){const q=proj(X(g.heir.x),1.95,Z(g.heir.y));if(q){ctx.fillStyle="#00a84d";ctx.strokeStyle="#14181c";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(q[0]-9,q[1]-14);ctx.lineTo(q[0]+9,q[1]-14);ctx.lineTo(q[0],q[1]-2);ctx.closePath();ctx.fill();ctx.stroke();}}
  // 보고 있는 승객
  if(focus&&focus.state!=="gone"&&g.ps.includes(focus)){const sx=focus.seat?focus.seat.x:focus.x,sy=focus.seat?focus.seat.y:focus.y,q=proj(X(sx),focus.seat?1.12:1.3,Z(sy));
    if(q){const r=34+Math.sin(time*6)*2;ctx.strokeStyle="rgba(31,42,68,.85)";ctx.lineWidth=3;for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]]){ctx.beginPath();ctx.moveTo(q[0]+a*r-a*11,q[1]+b*r);ctx.lineTo(q[0]+a*r,q[1]+b*r);ctx.lineTo(q[0]+a*r,q[1]+b*r-b*11);ctx.stroke();}}}
  {const c=typeof G!=="undefined"&&G&&G.carrier;   // 캐리어 (06 2차)
    if(c&&!R.carM){const m=new THREE.Group();m.add(C.box(.38,.56,.24,"#3f63a0"));const hd=C.box(.04,.28,.04,"#22262b");hd.position.set(0,.42,0);m.add(hd);const bar=C.box(.2,.04,.05,"#22262b");bar.position.set(0,.56,0);m.add(bar);R.scene.add(m);R.carM=m;}
    if(R.carM){R.carM.visible=!!c;if(c){R.carM.position.set(X(c.x),.3,Z(c.y));R.carM.rotation.z=c.roll>0?Math.sin(time*18)*.14:0;}}
    if(c&&c.roll>0){const q=proj(X(c.x),.95,Z(c.y));   // 굴러가는 캐리어 위에 경고 (2026-12-01: 굴러가는 것만 보이고 효과가 잘 안 느껴졌다)
      if(q){const bob=Math.sin(time*12)*3,t=!P.seat&&hyp(P.x-c.x,P.y-c.y)<60?"E 캐리어 잡기":"캐리어!";ctx.font="800 15px "+FONT;ctx.textAlign="center";const w=ctx.measureText(t).width+20;
        ctx.fillStyle="#F2B705";ctx.strokeStyle="#1f2a44";ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(q[0]-w/2,q[1]-30+bob,w,26,13);ctx.fill();ctx.stroke();ctx.fillStyle="#1f2a44";ctx.fillText(t,q[0],q[1]-17+bob);}}}
  if(R.spBag)R.spBag.visible=typeof G!=="undefined"&&!!G&&G.seats.some(o=>o.narrow)&&time-(R.spBagT||0)<.5;
  // 시선 눈치: 화면 가운데의 옅은 원이 정면 범위(대략). 정면으로 본 승객 머리 위에 눈 게이지가 차오르고, 원 밖에 두면 곁눈질이다
  if(typeof GAZE!=="undefined"&&GAZE){
    ctx.strokeStyle="rgba(255,255,255,.28)";ctx.lineWidth=2;ctx.setLineDash([6,8]);ctx.beginPath();ctx.arc(W/2,H/2,113,0,TAU);ctx.stroke();ctx.setLineDash([]);
    for(const p of g.ps){if(p.state!=="seated"||!(p.gz>.05)||(p.vis||0)<.3)continue;const q=proj(X(p.seat.x),1.62,Z(p.seat.y));if(!q)continue;
      const f=Math.min(1,p.gz/3),hot=p.gz>=1.5,cy=q[1]-4;ctx.lineWidth=6;ctx.strokeStyle="rgba(31,42,68,.4)";ctx.beginPath();ctx.arc(q[0],cy,15,0,TAU);ctx.stroke();
      ctx.strokeStyle=p.gz>=3?"#E5484D":hot?"#F2B705":"#fff";ctx.beginPath();ctx.arc(q[0],cy,15,-Math.PI/2,-Math.PI/2+TAU*f);ctx.stroke();
      if(hot){ctx.fillStyle="#fff";ctx.strokeStyle="#1f2a44";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(q[0],cy,9,5.5,0,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle="#1f2a44";ctx.beginPath();ctx.arc(q[0],cy,3,0,TAU);ctx.fill();}}
    if(focus&&focus.state==="seated"&&g.ps.includes(focus)&&!stareCenter(focus)){const q=proj(X(focus.seat.x),1.12,Z(focus.seat.y));
      if(q){ctx.font="800 13px "+FONT;ctx.textAlign="center";ctx.fillStyle="rgba(31,42,68,.85)";ctx.fillText("곁눈질",q[0],q[1]+52);}}
  }
  // 앉을 수 있는 자리
  const can=!P.seat?nearestFreeSeat():null;
  if(can){const q=proj(X(can.x),.62,Z(can.y));if(q){ctx.fillStyle="#00A84D";ctx.strokeStyle="#fff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(q[0],q[1],19,0,TAU);ctx.fill();ctx.stroke();
      ctx.fillStyle="#fff";ctx.font="800 20px "+FONT;ctx.textAlign="center";ctx.fillText("E",q[0],q[1]+1);}}
  // 앉아 있을 때 내 앞에 온 어르신 표시 (개선점: 앉았을 때 어르신이 잘 안 보임)
  if(P.seat&&g.yieldEv&&g.yieldEv.active&&g.yieldEv.p&&g.yieldEv.p.state!=="gone"){   // 어르신이 내 앞에 와서 선 뒤에만 (2026-12-01)
    const e=g.yieldEv.p,q=proj(X(e.x),2.08,Z(e.y)),bob=Math.sin(time*5)*3;
    const tag=(x,y,t)=>{ctx.font="800 15px "+FONT;ctx.textAlign="center";const w=ctx.measureText(t).width+22;ctx.fillStyle="#F2B705";ctx.strokeStyle="#1f2a44";ctx.lineWidth=3;
      ctx.beginPath();ctx.roundRect(x-w/2,y-15,w,28,14);ctx.fill();ctx.stroke();ctx.fillStyle="#1f2a44";ctx.fillText(t,x,y);};
    const who={badge:"임산부",hurt:"다친 승객"}[g.yieldEv.kind]||"어르신";   // 양심 승객 (06 4장)
    if(q&&q[0]>40&&q[0]<W-40&&q[1]>40){tag(q[0],q[1]-18+bob,who+" ▼");}
    else tag(W/2,H-118+bob,who+(who==="어르신"?"이 앞에 서 계십니다":"이 앞에 서 있습니다")+" · E 양보");}
  // v1.5 03-5 소리 켠 영상: 머리 위에 음표 (이어폰이면 안 들린다)
  if(typeof eq!=="function"||!eq("earphone"))for(const e of g.ps){if(!e.vid||e.state!=="seated"||!e.seat)continue;const q=proj(X(e.seat.x),1.42,Z(e.seat.y));if(!q)continue;
    ctx.font="800 22px "+FONT;ctx.textAlign="center";ctx.lineWidth=4;ctx.strokeStyle="rgba(20,24,28,.75)";ctx.fillStyle="#9fe8ff";
    for(let i=0;i<3;i++){const ph=(time*.9+i/3)%1,x=q[0]+(i-1)*18+Math.sin(time*3+i)*5,y=q[1]-12-ph*34;ctx.globalAlpha=1-ph;const t=i===1?"♫":"♪";ctx.strokeText(t,x,y);ctx.fillText(t,x,y);}ctx.globalAlpha=1;}
  // 말풍선과 점수
  for(const e of g.ps)if(e.bubble){const sx=e.seat?e.seat.x:e.x,sy=e.seat?e.seat.y:e.y,q=proj(X(sx),e.seat?1.5:1.85,Z(sy));if(q)bubble(q[0],q[1],e.bubble,false);}
  if(P.bubble){const q=proj(X(P.x),1.9,Z(P.y));bubble(clamp(q?q[0]:W/2,170,W-170),clamp(q?q[1]:0,H*.3,H-200),P.bubble,true);}   // 내 독백: 어깨 너머 시점에서는 머리 위가 화면 밖이라 화면 안으로 당겨 그린다 (2026-12-04)
  for(const f of g.fx){ctx.globalAlpha=1-f.t/1.3;ctx.fillStyle="#007a38";ctx.strokeStyle="#fff";ctx.lineWidth=4;ctx.font="800 22px "+FONT;ctx.textAlign="center";const y=H*.42-f.t*40;ctx.strokeText(f.txt,W/2,y);ctx.fillText(f.txt,W/2,y);ctx.globalAlpha=1;}
  // 조준점
  ctx.fillStyle="rgba(255,255,255,.85)";ctx.strokeStyle="rgba(31,42,68,.8)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(W/2,H/2,4,0,TAU);ctx.fill();ctx.stroke();
  if(P.seat&&!g.yieldEv&&!g.se&&!(typeof choiceOpts==="function"&&choiceOpts(g))){ctx.fillStyle="rgba(255,255,255,.9)";ctx.strokeStyle="rgba(20,24,28,.7)";ctx.lineWidth=4;ctx.font="700 15px "+FONT;ctx.textAlign="center";const t="▶▶ ×"+seatSpd()+" 빨리 감기 · 휠 또는 −/= 로 배속 · X 도착까지 건너뛰기";ctx.strokeText(t,W/2,H-86);ctx.fillText(t,W/2,H-86);}   // v1.5 03: 아래의 "앉아서" 표시(#sa)와 겹치지 않게 조금 위로. 사건 띠가 뜨면 숨긴다
}
/* ---------- 한 프레임 ---------- */
let lastT=0;
window.__r3=()=>R;
window.draw3D=function(time){
  if(!R)init();
  R.frame=(R.frame||0)+1;   // 고리를 누가 쥐었는지 화면마다 다시 센다
  const g=G,P=g.pl,dt=Math.min(.05,Math.max(.001,time-lastT));lastT=time;
  if(R.g!==g){for(const [id,u] of[...R.units])release(id,u);R.g=g;R.camPos.set(X(P.x),1.7,Z(P.y)+1.3);}        // 새 구간: 승객을 다시 맞춘다
  if(R.carSeq!==(g.carSeq||0)){R.carSeq=g.carSeq||0;R.camPos.set(X(P.x)-Math.cos(P.gaze)*1.6,1.9,Z(P.y)-Math.sin(P.gaze)*1.6);R.fp=0;}   // v1.5 07-3 옆 칸으로 옮기면 카메라가 객차를 가로질러 날아가지 않게 곧바로 옮긴다
  // 카메라: 서 있으면 오른쪽 어깨 너머, 앉으면 1인칭
  const yaw=P.gaze,fx=Math.cos(yaw),fz=Math.sin(yaw),rx=-fz,rz=fx,px=X(P.x),pz=Z(P.seat?P.y:visY(P.x,P.y)),pt=typeof pitch3==="number"?pitch3:0;
  let cx,cy,cz,tx,ty,tz;
  if(P.seat){cx=X(P.seat.x)+fx*.02;cy=1.3;cz=Z(P.seat.y)+fz*.02;
    {const ep=typeof seCamPerson==="function"?seCamPerson():null;if(ep)R.seDx=Math.sign(ep.seat.x-P.seat.x);R.seLn=(R.seLn||0)+((ep?1:0)-(R.seLn||0))*Math.min(1,dt*4);   // v1.5 03: 옆자리에서 일이 생기면 몸을 그 반대쪽으로 조금 비켜 앉아 상대의 고개·손이 보이게
      if(R.seLn>.01&&R.seDx){cx-=R.seDx*.26*R.seLn;cz+=(Z(P.seat.y)>0?-1:1)*.1*R.seLn;cy+=.06*R.seLn;}}
    tx=cx+fx*2;ty=1.22-pt*2;tz=cz+fz*2;}   // 앉은 시점: 등받이 쪽으로 물러나고 조금 높게 (개선점: 앞사람이 너무 가까움)
  else{const front=Math.abs(pz)>HW-1.3&&fz*pz>0&&Math.abs(fz)>.45;R.fr+=((front?1:0)-R.fr)*.12;   // 좌석 앞에서 좌석을 볼 때는 조금 다가간다
    // 붐빌 때 카메라 당겨 올리기 (2026-12-08 플레이 의견: 사람이 많아지니 시점을 바꿔야 할 수도. A안). 평소 카메라 자리와 나 사이에 선 승객 수를 세어(1명 0.6, 2명부터 1) 카메라를 내 머리 위쪽으로 당기고 조금 내려다본다. 거리 1.1m·높이 2.28m·내려다보는 양은 가정값
    let bn=0;for(const q of g.ps){if(q.state==="seated"||q.state==="gone"||(q.state==="boarding"&&q.step===0))continue;const qx=X(q.x)-px,qz=Z(visY(q.x,q.y))-pz,b=-(qx*fx+qz*fz);if(b<.25||b>2.1)continue;if(Math.abs(qx*rx+qz*rz-.42*b/1.95)<.42)bn++;}
    R.crowd=(R.crowd||0)+((bn>=2?1:bn?.6:0)-(R.crowd||0))*Math.min(1,dt*2.5);const cr=R.crowd;
    const cd=lerp(lerp(1.95,1.3,R.fr),1.1,cr);cx=px-fx*cd+rx*.42;cy=lerp(lerp(2.02,1.84,R.fr),2.28,cr);cz=pz-fz*cd+rz*.42;tx=px+fx*1.7+rx*.22;ty=1.05-pt*2.6-.35*cr;tz=pz+fz*1.7+rz*.22;
    // 뒤에 벽이 있어 카메라가 물러날 자리가 없으면 1인칭으로 바꾼다
    const lim=HW-.16;let room=1;if(Math.abs(cz)>lim)room=clamp((lim-Math.abs(pz))/Math.max(.001,Math.abs(cz)-Math.abs(pz)),0,1);
    if(Math.abs(cx)>HL-.2)room=Math.min(room,clamp((HL-.2-Math.abs(px))/Math.max(.001,Math.abs(cx)-Math.abs(px)),0,1));
    const fpv=typeof fpView==="function"&&fpView();   // V 키 1인칭 시점 (2026-12-10 정식 조작, 슬롯에 기억): 서 있을 때도 늘 1인칭
    R.fp+=((room<.42||fpv?1:0)-R.fp)*.2;
    if(R.fp>.5){cx=px+fx*.1;cy=1.6;cz=pz+fz*.1;tx=px+fx*2;ty=1.45-pt*2.4;tz=pz+fz*2;}
    else{cx=px+(cx-px)*room;cz=pz+(cz-pz)*room;cy=lerp(1.8,cy,room);}}
  // 2026-12-14 기획자 의견(누구와 왜 눈치 순간인지 모르겠다): 눈치 순간에는 카메라가 빈자리와 맞수 쪽을 보게 돌린다. 도입 동안은 더 세게, 바늘이 가는 동안은 반쯤
  if(g.so&&!P.seat){const so=g.so,o=so.opp;R.soM=[(X(so.s.x)+X(o.x))/2,(Z(so.s.y)+Z(visY(o.x,o.y)))/2];R.soK=(R.soK||0)+((so.intro>0?1:.55)-(R.soK||0))*Math.min(1,dt*7);}else R.soK=Math.max(0,(R.soK||0)-dt*3);
  if(R.soK>.01&&R.soM){const k=R.soK;let dx=R.soM[0]-cx,dz=R.soM[1]-cz;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;const d=Math.max(1.6,dl);tx+=(cx+dx*d-tx)*k;ty+=(.85-ty)*k;tz+=(cz+dz*d-tz)*k;}   // 그 방향으로 1.6m 이상 앞, 높이 0.85m를 본다 (가까운 지점을 바로 보면 발밑을 내려다보게 된다)
  R.camPos.lerp(V(cx,cy,cz),P.seat?.35:.3);R.me.hide=!P.seat&&R.fp>.5;
  const sh=g.shake>0?(Math.random()-.5)*g.shake*.12:0;
  R.cam.position.set(R.camPos.x+sh,R.camPos.y,R.camPos.z);R.cam.lookAt(tx,ty,tz);
  for(const q of R.poles){const dx=q.position.x-R.camPos.x,dz=q.position.z-R.camPos.z;q.visible=dx*dx+dz*dz>.5;}   // 카메라 바로 앞의 봉은 숨긴다
  const cfl=Math.hypot(tx-R.camPos.x,tz-R.camPos.z)||1,cfx=(tx-R.camPos.x)/cfl,cfz=(tz-R.camPos.z)/cfl;   // 카메라가 보는 방향
  R.pd=P.seat?0:(px-R.camPos.x)*cfx+(pz-R.camPos.z)*cfz;                                                    // 카메라에서 나까지의 거리
  // 문
  for(const d of R.doors)d.m.position.x=d.cx+d.dir*(d.dw/4+g.door*(d.dw/2-.06));
  {const a=.02+Math.min(.1,(g.shake||0)*.04);for(const o of R.rings){if(o.src)o.st.visible=gapOn(o.src);if(!o.moved)o.st.rotation.set(0,0,Math.sin(time*2.1+o.k*.25+(o.src?o.src.b+.5:o.b))*a);}   // 사이 고리는 켜진 것만
    for(const m of R.zoneG.userData.gap||[])m.visible=gapOn(m.userData.src);}   // 걸린 손잡이는 열차 흔들림에 따라 조금씩 흔들린다
  endsSync(g,dt,time);   // v1.5 07 연결문과 옆 칸 미리 보기
  // 승객
  const alive=new Set();
  for(const p of g.ps){if(p.state==="gone")continue;alive.add(p.id);syncPerson(p,dt,time,R.camPos.x,R.camPos.z,cfx,cfz);}
  for(const [id,u] of[...R.units])if(!alive.has(id))release(id,u);
  syncMe(g,dt,time);
  for(const o of R.rings)if(o.moved&&o.held!==R.frame&&o!==R.me.ring)restStrap(o);   // 아무도 쥐지 않은 고리는 제자리로
  {const zm=zoneMode(g);R.zoneG.visible=zm>0;if(zm)R.zoneG.userData.m.opacity=ZONE_A[zm];}   // 손잡이 영역 (20, 7단계): 늘 옅게(일시정지 설정으로 끔), 손잡이 키를 누르는 동안·흔들림 예고·튜토리얼·개발용은 진하게
  {const fovT=P.phone?54:g.so&&g.so.intro>0?64:74;if(Math.abs(R.cam.fov-fovT)>.05){R.cam.fov+=(fovT-R.cam.fov)*Math.min(1,dt*10);R.cam.updateProjectionMatrix();}}   // 휴대폰 보는 척: 화각이 좁아진다
  {const m=g.tut&&g.tut.mark;R.tutM.visible=!!m;if(m){R.tutM.position.set(X(m.x),.05,Z(m.y));const k=1+Math.sin(time*5)*.12;R.tutM.scale.set(k,k,k);}}
  R.renderer.render(R.scene,R.cam);
  overlay(g,time);
};
})();
