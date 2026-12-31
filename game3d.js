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
  WB.plat.push(add(slab(HL*2+8,.1,3.4,basic("#cfcbc0")),0,-.06,HW+1.75));             // 승강장 (v1.5 08: 창밖 풍경을 켜면 숨기고 역 모델의 승강장을 쓴다)
  WB.plat.push(add(slab(HL*2+8,.02,.2,basic("#F2B705")),0,0,HW+.45));
  const ends=buildEnds(add,slab,pm(true,3,2));                                        // 양 끝 벽 (v1.5 07-1: 가운데 통로에 연결문)
  const wallMat=pm(true,3,2),doors=[],poles=[],rings=[],win=basic("#2c3550"),green=basic("#39b36b");WB.wallMat=wallMat;
  const adTex=n=>C.canvasTex(512,128,x=>{x.fillStyle="#fffdf2";x.fillRect(0,0,512,128);x.strokeStyle=C.INK;x.lineWidth=8;x.strokeRect(4,4,504,120);
    x.fillStyle="rgba(255,225,60,.8)";x.fillRect(n?70:40,66,n?250:330,34);x.fillStyle=C.INK;x.font='700 60px "Gaegu","Malgun Gothic",sans-serif';x.fillText(["오늘의 계획: 앉아서 간다","월요병엔 착석","계획대로, 2호선"][n%3],n%3===0?28:72,88);});
  for(const side of[-1,1]){const zw=side*(HW+.05),zi=side*(HW-.012);
    // 좌석 구간: 벽, 창문, 2호선 띠, 광고
    for(const c of SEAT_SECS){const cx=X(c.x+c.w/2),w=c.w*S;   // 7인석과 양 끝 노약자석 구간
      winWall(cx,w,w-(c.elder?.3:.5),zw,zi,side);add(slab(w,.05,.03,green),cx,1.18,zi);   // v1.5 08: 창 자리를 비운 벽 + 유리 (buildOut에서 한 메시로)
      if(c.elder){const lb=C.canvasTex(256,64,x=>{x.fillStyle="#E0A53A";x.fillRect(0,0,256,64);x.fillStyle="#fff";x.font='800 40px "Pretendard","Malgun Gothic",sans-serif';x.textAlign="center";x.fillText("노약자석",128,46);});
        const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.22),new THREE.MeshBasicMaterial({map:lb}));m.rotation.y=side>0?Math.PI:0;add(m,cx,2.1,side*(HW-.02));continue;}   // 노약자석 표지
      const ad=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.34),new THREE.MeshBasicMaterial({map:adTex(c.b+(side>0?1:0))}));ad.rotation.y=side>0?Math.PI:0;add(ad,cx,2.1,side*(HW-.02));}
    {const l=SEAT_SECS[0].x-CAR.x,r=SEAT_SECS[4].x+SEAT_SECS[4].w;add(slab(l*S,2.5,.1,wallMat),X(CAR.x+l/2),1.2,zw);add(slab((CAR.x+CAR.w-r)*S,2.5,.1,wallMat),X((r+CAR.x+CAR.w)/2),1.2,zw);}   // 객차 끝 벽
    // 출입문: 아래쪽(+z) 문만 열린다
    for(const d of DOORS){const cx=X(d.cx),dw=DOOR_W*S;add(slab(dw,.38,.1,wallMat),cx,2.21,zw);
      {const lb=C.canvasTex(256,96,x=>{x.fillStyle="#1f2a44";x.fillRect(0,0,256,96);x.strokeStyle="#fff";x.lineWidth=6;x.strokeRect(7,7,242,82);x.fillStyle="#fff";x.font='800 56px "Pretendard","Malgun Gothic",sans-serif';x.textAlign="center";x.fillText((d.i+1)+"번 문",128,68);});
        const m=new THREE.Mesh(new THREE.PlaneGeometry(.66,.25),new THREE.MeshBasicMaterial({map:lb}));m.rotation.y=side>0?Math.PI:0;add(m,cx,2.2,side*(HW-.02));}   // 문 번호 표지 (2026-12-09 플레이 의견): 안내 글의 "3·4번 문 사이"가 어디인지 3D 화면에서도 보이게. 양쪽 문 위에 같은 번호
      for(const dir of[-1,1]){const pn=doorLeaf(dw);add(pn,cx+dir*dw/4,1.01,zi+side*.02);if(side>0)doors.push({m:pn,cx,dir,dw});}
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
  const stopF=new THREE.Mesh(new THREE.BoxGeometry(DOOR_W*1.5*S,.02,(CAR.y+CAR.h-8-AY1+20)*S),basic("#F2C200",{transparent:true,opacity:.5,depthWrite:false}));stopF.visible=false;scene.add(stopF);   // v1.51 2026-12-28 들렀다 가기: 내릴 문 앞 바닥 (index.html stopDoorMark, 내리는 판정 자리 stopZone과 같은 크기)
  // 나
  const meP=makeMe();
  const meHold=new THREE.Group();meHold.add(meP.root);scene.add(meHold);
  const ringKey=new Map(rings.map(o=>[o.b+"|"+o.k+"|"+o.side,o]));   // 좌석(구간·번호·쪽) → 고리
  R={renderer,scene,cam,doors,poles,rings,ringKey,zoneG,tutM,stopF,ends,units:new Map(),pool:{},me:{p3:meP,hold:meHold,walk:0,lx:0,ly:0},camPos:V(0,1.7,0),fp:0,fr:0,pd:0,g:null,v:new THREE.Vector3()};
  if(typeof DEBUG!=="undefined"&&DEBUG)window.__R3=R;   // 개발용 주소에서만: 3D 상태 확인용
  if(typeof DEBUG!=="undefined"&&DEBUG)window.R3D=R;   // 개발용(?debug=1): 콘솔에서 3D 장면 확인
  buildOut();   // v1.5 08 창밖 연출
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
    if(typeof STICK_ON!=="undefined"&&STICK_ON){const cz=DZ+STICK.brCallZ;add(C.box(.05,.3,.2,"#5b6670"),x-s*.075,1.3,cz);add(C.box(.03,.07,.07,"#E5484D"),x-s*.105,1.36,cz);   // v1.51 시험판 6차: 비상 통화 장치 (새 표시, 연결문 곁 벽. 다툼이 벌어지는 동안에만 E로 알리기, 다른 때는 장식)
      const lb=new THREE.Mesh(new THREE.PlaneGeometry(.18,.05),new THREE.MeshBasicMaterial({map:C.canvasTex(256,72,t=>{t.fillStyle="#E5484D";t.fillRect(0,0,256,72);t.fillStyle="#fff";t.textAlign="center";t.font='800 40px "Pretendard","Malgun Gothic",sans-serif';t.fillText("비상 통화",128,50);})}));lb.rotation.y=-s*Math.PI/2;add(lb,x-s*.103,1.24,cz);}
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
/* ---------- v1.5 08 창밖 연출 (2026-12-14 하위 세션) ----------
   옆면 창(좌석 구간 10개)과 출입문 창(16개)에 구멍을 내고 유리를 얹는다. 객차 밖에는 쪽마다 흐르는 판을 넷 둔다:
   가까운 판(08-1 터널 벽·등·케이블·광고판 / 08-4 고가 기둥·난간 / 한강 철교 트러스), 중간 판(건물), 땅(거리·강물, 수평 판), 먼 판(하늘과 먼 스카이라인).
   판은 텍스처를 옮겨 흐르게 할 뿐이라 가볍다. 구간 종류(0 지하, 1 지상, 2 한강)는 역 이름으로 정하고(W_GROUND, isRiver) 판의 셰이더가 선로 위치마다 골라 그린다.
   역(08-3)은 승강장·스크린도어·역명판·기다리는 승객 실루엣을 한 벌 만들어 떠나는 역/들어오는 역 자리로 옮겨 쓴다. 반대편 열차(08-2)는 -z 쪽 판 하나.
   규칙(index.html)은 읽기만 한다. 08-7 반사 시선만 TUNE.winRefl로 켜고 끈다 */
const W_GROUND=new Set(["신대방","구로디지털단지","대림","신도림","당산","한양대","뚝섬","성수","건대입구","구의","강변","잠실나루"]);   // 지상·고가 역 (08 문서 1장 + 신도림 2호선 고가 승강장)
const W_SB=15,W_SF=40,W_TA=3.5,W_LT=10;   // 역 모델: 멈춘 내 칸 가운데에서 뒤로 15m, 앞으로 40m. 출발 가속 3.5초. 반대편 열차 10량
const W_GY=-8.5,W_MZ=16,W_FZ=46;   // 고가 아래 땅 높이, 중간 판(건물)·먼 판(하늘)까지 거리
const WB={wall:[],glass:[],plat:[]};   // init에서 모은 것: 창 둘레 벽 조각, 유리, 예전 고정 승강장(풍경을 끄면 다시 보인다)
const wOn=()=>!(typeof profile!=="undefined"&&profile&&profile.winView===false);   // 일시정지 설정 "창밖 풍경" (슬롯에 기억)
const wT=(k,d)=>typeof TUNE!=="undefined"&&TUNE[k]!=null?TUNE[k]:d;
const wRnd=s=>()=>{s=(s*9301+49297)%233280;return s/233280;};
const W_VS="varying vec3 vw;void main(){vec4 w=modelMatrix*vec4(position,1.);vw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}";
function wTex(w,h,fn,an){const t=C.canvasTex(w,h,x=>fn(x,w,h));t.wrapS=t.wrapT=THREE.RepeatWrapping;if(an)t.anisotropy=an;return t;}
function wMerge(list,opt){   // 상자 여러 개를 한 메시로: [w,h,d,x,y,z,색]. opt.uv=[ku,kv]면 세계 좌표로 UV(종이 무늬가 조각마다 늘어나지 않게), opt.vc면 꼭짓점 색
  opt=opt||{};const P=[],N=[],U=[],Cl=[],col=new THREE.Color();
  for(const b of list){const g=new THREE.BoxGeometry(b[0],b[1],b[2]).toNonIndexed(),p=g.attributes.position.array,n=g.attributes.normal.array,t=g.attributes.uv.array;if(b[6])col.set(b[6]);
    for(let i=0,j=0;i<p.length;i+=3,j+=2){const x=p[i]+b[3],y=p[i+1]+b[4],z=p[i+2]+b[5];P.push(x,y,z);N.push(n[i],n[i+1],n[i+2]);
      if(opt.uv)U.push((Math.abs(n[i])>.5?z:x)*opt.uv[0],y*opt.uv[1]);else U.push(t[j],t[j+1]);if(opt.vc)Cl.push(col.r,col.g,col.b);}
    g.dispose();}
  const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(P,3));G.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));G.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));
  if(opt.vc)G.setAttribute("color",new THREE.Float32BufferAttribute(Cl,3));return G;}
function wQuads(list){   // 세로 판 여러 장을 한 메시로: [x0,x1,y0,y1,z,u0,u1,v0,v1] (u0은 x0 쪽 끝의 u)
  const P=[],U=[];for(const q of list){const [x0,x1,y0,y1,z,u0,u1,v0,v1]=q;P.push(x0,y0,z,x1,y0,z,x1,y1,z,x0,y0,z,x1,y1,z,x0,y1,z);U.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);}
  const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(P,3));G.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));return G;}
function winWall(cx,w,ww,zw,zi,side){   // 좌석 구간의 벽: 창 자리를 비우고 둘레(아래, 위, 양옆)만. 유리는 따로. 전에는 벽 한 장 위에 어두운 판을 붙였다
  const y0=1.27,y1=1.89,sw=(w-ww)/2;
  WB.wall.push([w,y0+.05,.1,cx,(y0-.05)/2,zw],[w,2.45-y1,.1,cx,(y1+2.45)/2,zw],[sw,y1-y0,.1,cx-ww/2-sw/2,(y0+y1)/2,zw],[sw,y1-y0,.1,cx+ww/2+sw/2,(y0+y1)/2,zw]);
  WB.glass.push([cx,ww,y0,y1,zi,side]);}
function doorLeaf(dw){   // 출입문 한 짝: 유리 자리를 비운 문짝(테두리 조각을 한 메시로) + 유리. 크기·위치는 예전 문짝과 같다
  const pw=dw/2-.01,gw=dw/2-.14,s=(pw-gw)/2,gy0=.02,gy1=.82,g=new THREE.Group();
  g.add(C.mk(wMerge([[pw,gy0+1.01,.05,0,(gy0-1.01)/2,0],[pw,1.01-gy1,.05,0,(gy1+1.01)/2,0],[s,gy1-gy0,.05,-gw/2-s/2,(gy0+gy1)/2,0],[s,gy1-gy0,.05,gw/2+s/2,(gy0+gy1)/2,0]]),"#e9eef0"));
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(gw,gy1-gy0),wGlassMat());gl.position.y=(gy0+gy1)/2;gl.renderOrder=2;g.add(gl);return g;}
let W_GM=null;
function wGlassMat(){   // 창 유리: 옅은 푸른 유리 + 비 오는 날 물방울(08-6). 풍경을 끄면 예전처럼 어두운 판(solid)
  if(W_GM)return W_GM;
  const dm=wTex(256,256,x=>{x.clearRect(0,0,256,256);const r=wRnd(5);
    for(let i=0;i<80;i++){const px=8+r()*240,py=8+r()*240,rd=1.4+r()*3.6,gr=x.createRadialGradient(px-rd*.3,py-rd*.35,0,px,py,rd);gr.addColorStop(0,"rgba(255,255,255,.95)");gr.addColorStop(.55,"rgba(205,220,230,.6)");gr.addColorStop(1,"rgba(120,140,155,.3)");x.fillStyle=gr;x.beginPath();x.ellipse(px,py,rd*.85,rd,0,0,Math.PI*2);x.fill();}
    for(let i=0;i<16;i++){const px=8+r()*240,py=r()*200,l=18+r()*46;x.strokeStyle="rgba(215,228,238,.4)";x.lineWidth=1+r()*1.4;x.beginPath();x.moveTo(px,py);x.lineTo(px+(r()-.5)*5,py+l);x.stroke();}});
  W_GM=new THREE.ShaderMaterial({uniforms:{dm:{value:dm},gc:{value:new THREE.Color("#a9bfcf")},ga:{value:.1},rain:{value:0},dx:{value:0},dy:{value:0},solid:{value:0}},vertexShader:W_VS,
    fragmentShader:"uniform sampler2D dm;uniform vec3 gc;uniform float ga,rain,dx,dy,solid;varying vec3 vw;void main(){vec4 d=texture2D(dm,vec2((vw.x+vw.z)*.5+dx,vw.y*.5+dy));float k=d.a*rain;vec3 c=mix(gc,d.rgb,k);gl_FragColor=vec4(mix(c,vec3(.17,.21,.31),solid),max(solid,ga+k*.65));}",
    transparent:true,depthWrite:false,side:THREE.DoubleSide});
  return W_GM;}
function wLayerMat(o){   // 흐르는 판의 재질. m0·m1·m2: 구간 종류(0 지하, 1 지상, 2 한강)마다 쓸 텍스처, has: 그 종류에서 그릴지
  const u={m0:{value:null},m1:{value:null},m2:{value:null},ad:{value:null},per:{value:new THREE.Vector3(1,1,1)},has:{value:new THREE.Vector3(o.has[0],o.has[1],o.has[2])},
    off:{value:0},scar:{value:0},blur:{value:0},y0:{value:o.y0},hh:{value:o.h},par:{value:o.par||1},cut:{value:o.cut||.5},adOn:{value:0},adP:{value:64},
    bd:{value:new THREE.Vector4(1e6,1e6,1e6,1e6)},kd:{value:new THREE.Vector4()},k4:{value:0},st:{value:new THREE.Vector2(1e6,1e6)},tn:{value:new THREE.Color(1,1,1)},tt:{value:new THREE.Color(1,1,1)}};
  const vc=o.hz?"abs(vw.z)":"vw.y";
  return new THREE.ShaderMaterial({uniforms:u,vertexShader:W_VS,side:THREE.DoubleSide,fragmentShader:
`uniform sampler2D m0,m1,m2,ad;uniform vec3 per,has,tn,tt;uniform float off,scar,blur,y0,hh,par,k4,cut,adOn,adP;uniform vec4 bd,kd;uniform vec2 st;varying vec3 vw;
float kindAt(float s){return s<bd.x?kd.x:s<bd.y?kd.y:s<bd.z?kd.z:s<bd.w?kd.w:k4;}
vec4 tx(float i,vec2 p){return i<.5?texture2D(m0,p):i<1.5?texture2D(m1,p):texture2D(m2,p);}
void main(){if(vw.x>st.x&&vw.x<st.y)discard;
float k=kindAt(scar+vw.x);float h=k<.5?has.x:k<1.5?has.y:has.z;if(h<.5)discard;
float pr=k<.5?per.x:k<1.5?per.y:per.z,v=(${vc}-y0)/hh,x=vw.x+off*par;${o.hz?"":"v=clamp(v,.002,.998);"}vec4 c=vec4(0.);
for(int j=0;j<5;j++){vec4 s=tx(k,vec2((x+(float(j)-2.)*.25*blur)/pr,v));c+=vec4(s.rgb*s.a,s.a);}
vec3 col=c.rgb/max(c.a,.001);float al=c.a*.2;
if(adOn>.5&&k<.5){vec4 a=vec4(0.);for(int j=0;j<5;j++){vec4 s=texture2D(ad,vec2((x+(float(j)-2.)*.25*blur)/adP,v));a+=vec4(s.rgb*s.a,s.a);}float aa=a.a*.2;col=mix(col,a.rgb/max(a.a,.001),aa);al=max(al,aa);}
if(al<cut)discard;gl_FragColor=vec4(col*(k<.5?tt:tn),1.);}`});}

/* 시간대(08-5)와 날씨(08-6)의 색. 아침 햇빛 / 낮 / 노을 / 밤. 비 오는 날은 흐린 하늘로 바꾼다. tint는 차 안에 비치는 빛(곱하기), near는 가까운 기둥·트러스 밝기 */
const W_PAL={
 am:{sky:["#86bde6","#cfe4f2","#f8e2bb"],sun:"#fff0c4",bld:["#ddd5c4","#c9c6bd","#b8c6ce","#e6dbc6","#aab8c2"],win:"#7d93a6",lit:.03,mt:"#9db1bf",city:"#c4ccd0",road:"#7d8184",walk:"#a9a59c",water:["#7da8c2","#c4d9e2"],tint:[1,.975,.93],amb:"#fff0d6",near:[.95,.93,.88]},
 day:{sky:["#5ea8e0","#a9d1ee","#dcecf5"],sun:"#ffffff",bld:["#dad8d0","#c4c8cb","#aebfcc","#e0d6c3","#b2b9bd"],win:"#6f889c",lit:0,mt:"#84a0b4",city:"#bcc7cf",road:"#808386",walk:"#aaa79f",water:["#4f86a6","#8db7cf"],tint:[1,1,.97],amb:"#ffffff",near:[1,1,1]},
 dusk:{sky:["#2f437c","#c4766c","#f5b06a"],sun:"#ffcf86",bld:["#6c5c64","#5d5560","#7a6672","#514b5a","#6d606d"],win:"#3e4458",lit:.24,mt:"#6b5b78",city:"#86707a",road:"#5a5458",walk:"#6f6466",water:["#6f5a72","#e3a06e"],tint:[1,.925,.85],amb:"#ffd8b4",near:[.78,.66,.62]},
 night:{sky:["#060a17","#111a33","#26324f"],sun:null,bld:["#1b2030","#202638","#171b28","#232a3c","#1d2233"],win:"#141a28",lit:.5,mt:"#111725",city:"#1e2536",road:"#202329",walk:"#2b2e34",water:["#0d1421","#1f2c44"],tint:[.94,.95,1],amb:"#cfd8ff",near:[.32,.34,.4]},
};
function wPal(tod,rain){const P=Object.assign({},W_PAL[tod]||W_PAL.am);if(!rain)return P;
  const gray=(c,k)=>"#"+new THREE.Color(c).lerp(new THREE.Color(tod==="night"?"#1a1f27":"#8c9297"),k).getHexString();
  P.sky=tod==="night"?["#0c1016","#171d25","#262d36"]:["#77818b","#959ea6","#b0b7bd"];P.sun=null;P.bld=P.bld.map(c=>gray(c,.45));P.mt=gray(P.mt,.6);P.city=gray(P.city,.5);P.water=P.water.map(c=>gray(c,.55));
  P.lit=Math.min(.6,P.lit+.08);P.tint=tod==="dusk"?[.98,.94,.9]:tod==="night"?[.93,.94,.98]:[.95,.96,.98];P.amb=tod==="night"?"#c9d2ea":"#e4e9ee";P.near=P.near.map(v=>v*.85);P.rain=true;return P;}
const W_SHOP=["약국","치킨","카페","편의점","부동산","분식","안경","PC방","노래방","의원","베이커리","세탁"];
function wTexTunnel(lamp){   // 08-1 터널 벽: 콘크리트, 벽면 케이블과 받침, 일정한 간격의 터널등. 가로 = 등 간격 2개, 세로 = y -4 ~ 6m
  const P=lamp*2;return wTex(1024,512,(x,w,h)=>{const mx=w/P,my=h/10,Y=y=>h-(y+4)*my,r=wRnd(3);
    const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#2d3135");gr.addColorStop(.55,"#26292d");gr.addColorStop(1,"#17191b");x.fillStyle=gr;x.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){x.fillStyle=`rgba(${r()<.5?0:120},${r()<.5?0:120},${r()<.5?0:120},${r()*.06})`;x.fillRect(r()*w,r()*h,2+r()*8,1+r()*4);}   // 얼룩
    const js=P/Math.round(P/1.6);x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=2;for(let sx=0;sx<P-.01;sx+=js){x.beginPath();x.moveTo(sx*mx,Y(5.6));x.lineTo(sx*mx,Y(-.6));x.stroke();}   // 이음매
    x.fillStyle="#121416";x.fillRect(0,Y(-.75),w,h);x.fillStyle="#53575a";x.fillRect(0,Y(-.05),w,.12*my);x.fillStyle="#3b3f42";x.fillRect(0,Y(-.17),w,.12*my);   // 아래 선로 바닥과 대피로 턱
    for(let i=0;i<260;i++){x.fillStyle=`rgba(150,145,135,${r()*.25})`;x.fillRect(r()*w,Y(-.8)+r()*(h-Y(-.8)),3,2);}   // 자갈
    for(let bx=.4;bx<P;bx+=js){x.fillStyle="#5d6266";x.fillRect(bx*mx-3,Y(2.15),6,.4*my);x.fillRect(bx*mx-3,Y(1.08),6,.4*my);}   // 케이블 받침
    const cab=[[2.08,"#0b0c0d",6],[1.92,"#141516",5],[1.02,"#0b0c0d",6],[.9,"#1d1a14",5],[.78,"#0b0c0d",4]];
    for(const [cy,c,lw] of cab){x.strokeStyle=c;x.lineWidth=lw;x.beginPath();for(let bx=.4;bx<=P+.4;bx+=js){const x0=bx*mx,x1=(bx+js)*mx;if(bx===.4)x.moveTo(x0-.4*mx,Y(cy));x.quadraticCurveTo((x0+x1)/2,Y(cy-.07),x1,Y(cy));}x.stroke();}
    for(const lx of[lamp*.3,lamp*1.3]){const cx=lx*mx,cy=Y(1.42);x.save();x.translate(cx,cy);x.scale(1,my/mx);const g2=x.createRadialGradient(0,0,0,0,0,1.9*mx);g2.addColorStop(0,"rgba(255,236,190,.75)");g2.addColorStop(.3,"rgba(255,226,170,.28)");g2.addColorStop(1,"rgba(255,220,160,0)");
      x.fillStyle=g2;x.fillRect(-2*mx,-2*mx,4*mx,4*mx);x.restore();x.fillStyle="#3a3d40";x.fillRect(cx-.55*mx,cy-.16*my,1.1*mx,.32*my);x.fillStyle="#fffbe9";x.fillRect(cx-.47*mx,cy-.1*my,.94*mx,.2*my);}   // 터널등
    for(let bx=lamp*.8;bx<P;bx+=lamp){x.fillStyle="#d8882a";x.fillRect(bx*mx-4,Y(.45),8,.16*my);}   // 반사판
  },4);}
function wTexAds(){   // 08-1 광고판·비상구 표지 (64m마다 되풀이. 빈 곳은 투명)
  return wTex(2048,512,(x,w,h)=>{const mx=w/64,my=h/10,Y=y=>h-(y+4)*my;x.clearRect(0,0,w,h);
    const ad=(c,t1,t2,c1,c2)=>{const x0=c*mx-1.6*mx,y0=Y(1.85),aw=3.2*mx,ah=1.3*my;x.fillStyle="#d9dde0";x.fillRect(x0-6,y0-6,aw+12,ah+12);const g=x.createLinearGradient(x0,0,x0+aw,0);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(x0,y0,aw,ah);
      x.fillStyle="rgba(255,255,255,.25)";x.fillRect(x0,y0,aw,ah*.18);x.fillStyle="#fff";x.textAlign="center";x.textBaseline="middle";x.font=`800 ${Math.round(.36*my)}px "Pretendard","Malgun Gothic",sans-serif`;x.fillText(t1,x0+aw/2,y0+ah*.42);
      x.font=`700 ${Math.round(.2*my)}px "Pretendard","Malgun Gothic",sans-serif`;x.fillText(t2,x0+aw/2,y0+ah*.76);};
    ad(16,"오늘도 계획대로","2호선 순환선","#2f6fd6","#7f5cd6");ad(46,"한강 야경 산책","주말 걷기 축제","#00a84d","#1f8a9c");
    const ex=31*mx;x.fillStyle="#0f7a3a";x.fillRect(ex,Y(.95),.9*mx,.32*my);x.fillStyle="#fff";x.font=`800 ${Math.round(.2*my)}px "Pretendard","Malgun Gothic",sans-serif`;x.textAlign="center";x.textBaseline="middle";x.fillText("비상구 →",ex+.45*mx,Y(.79));
  },4);}
function wTexPoles(){   // 08-4 고가 구간 가까운 것: 콘크리트 난간, 전차선 기둥, 전선 (25m마다). 하늘 쪽은 투명
  return wTex(1024,512,(x,w,h)=>{const mx=w/25,my=h/10,Y=y=>h-(y+4)*my;x.clearRect(0,0,w,h);
    x.fillStyle="#9c9e98";x.fillRect(0,Y(.55),w,h);x.fillStyle="#b9bbb5";x.fillRect(0,Y(.55),w,.1*my);x.strokeStyle="rgba(0,0,0,.18)";x.lineWidth=2;for(let s=0;s<25;s+=2.5){x.beginPath();x.moveTo(s*mx,Y(.55));x.lineTo(s*mx,h);x.stroke();}
    x.fillStyle="#5d6266";x.fillRect(3*mx,Y(5.7),.32*mx,5.15*my);x.fillStyle="#4a4f53";x.fillRect(3.32*mx,Y(5.7),.08*mx,5.15*my);x.fillRect(2.6*mx,Y(5.15),1.2*mx,.16*my);   // 전차선 기둥과 팔
    x.strokeStyle="#2a2d30";x.lineWidth=3;x.beginPath();x.moveTo(0,Y(5.05));x.quadraticCurveTo(w/2,Y(4.85),w,Y(5.05));x.stroke();x.lineWidth=2;x.beginPath();x.moveTo(0,Y(5.45));x.quadraticCurveTo(w/2,Y(5.3),w,Y(5.45));x.stroke();
  },4);}
function wTexTruss(){   // 08-4 한강 철교: 아래·위 현재, 세로재, X자 사재, 난간 (12m마다)
  return wTex(1024,512,(x,w,h)=>{const mx=w/12,my=h/10,Y=y=>h-(y+4)*my;x.clearRect(0,0,w,h);const st="#55666b",dk="#3c4a4e";
    x.strokeStyle="#7d8a8d";x.lineWidth=4;for(const yy of[.95,.55]){x.beginPath();x.moveTo(0,Y(yy));x.lineTo(w,Y(yy));x.stroke();}for(let s=0;s<12;s+=1.5){x.fillStyle="#7d8a8d";x.fillRect(s*mx-2,Y(.95),4,.95*my);}   // 난간
    x.lineCap="butt";x.strokeStyle=st;x.lineWidth=.34*mx;x.beginPath();x.moveTo(0,Y(-.4));x.lineTo(6*mx,Y(5.3));x.lineTo(12*mx,Y(-.4));x.moveTo(-6*mx,Y(5.3));x.lineTo(0,Y(-.4));x.moveTo(12*mx,Y(-.4));x.lineTo(18*mx,Y(5.3));x.stroke();
    x.strokeStyle=dk;x.lineWidth=.12*mx;x.beginPath();x.moveTo(0,Y(5.3));x.lineTo(6*mx,Y(-.4));x.lineTo(12*mx,Y(5.3));x.stroke();
    x.fillStyle=st;for(const s of[0,6,12])x.fillRect(s*mx-.18*mx,Y(5.5),.36*mx,6*my);
    x.fillStyle=dk;x.fillRect(0,Y(-.2),w,.55*my);x.fillRect(0,Y(5.75),w,.5*my);x.fillStyle=st;x.fillRect(0,Y(-.25),w,.12*my);x.fillRect(0,Y(5.3),w,.12*my);
    x.fillStyle="rgba(0,0,0,.25)";for(let s=0;s<12;s+=.5){x.fillRect(s*mx,Y(-.05),3,3);x.fillRect(s*mx,Y(5.6),3,3);}   // 리벳
  },4);}
function wTexMid(P){   // 08-4 지상 구간 건물 (90m마다, y -8.5 ~ 28m). 창 불빛·간판은 시간대 따라
  return wTex(2048,512,(x,w,h)=>{const mx=w/90,my=h/36.5,Y=y=>h-(y-W_GY)*my,r=wRnd(7);x.clearRect(0,0,w,h);let px=.5;
    while(px<84){const bw=5+r()*10,bh=6+Math.pow(r(),1.5)*28,c=P.bld[Math.floor(r()*P.bld.length)];if(px+bw>89.5)break;
      x.fillStyle=c;x.fillRect(px*mx,Y(W_GY+bh),bw*mx,bh*my+2);x.fillStyle="rgba(0,0,0,.14)";x.fillRect((px+bw-.9)*mx,Y(W_GY+bh),.9*mx,bh*my);
      for(let fy=W_GY+3.6;fy<W_GY+bh-1.5;fy+=3)for(let fx=px+.55;fx<px+bw-1.3;fx+=2.3){const lit=r()<P.lit;x.fillStyle=lit?(r()<.65?"#ffd27a":"#fff1cc"):P.win;x.fillRect(fx*mx,Y(fy+1.4),1.45*mx,1.3*my);}
      if(r()<.65){const sc=["#e5484d","#f2b705","#2f6fd6","#00a84d","#e8689a","#7f5cd6"][Math.floor(r()*6)];x.fillStyle=sc;x.fillRect((px+.35)*mx,Y(W_GY+3.3),(bw-.7)*mx,.95*my);
        x.fillStyle="#fff";x.font=`800 ${Math.round(.7*my)}px "Pretendard","Malgun Gothic",sans-serif`;x.textAlign="center";x.textBaseline="middle";x.fillText(W_SHOP[Math.floor(r()*W_SHOP.length)],(px+bw/2)*mx,Y(W_GY+2.82));}
      if(r()<.45){x.fillStyle="rgba(0,0,0,.25)";x.fillRect((px+bw*.55)*mx,Y(W_GY+bh+1.3),1.7*mx,1.3*my);}
      px+=bw+.3+r()*2.2;}
    for(let s=1;s<90;s+=7){x.fillStyle=P.lit>.3?"#ffe9b0":"#4a4f53";x.fillRect(s*mx,Y(W_GY+5.2),.18*mx,.35*my);x.fillStyle="#4a4f53";x.fillRect(s*mx+.05*mx,Y(W_GY+5),.08*mx,5*my);}   // 가로등
  },4);}
function wTexGround(P){   // 고가 아래 땅 (가로 60m × 안쪽으로 60m): 선로 밑 도로, 보도, 가로수, 차
  return wTex(1024,1024,(x,w,h)=>{const mx=w/60,mz=h/60,Z=z=>h-z*mz,r=wRnd(9);x.fillStyle=P.city;x.fillRect(0,0,w,h);
    x.fillStyle=P.road;x.fillRect(0,Z(11),w,11*mz);x.fillStyle=P.walk;x.fillRect(0,Z(14),w,3*mz);
    x.fillStyle="rgba(255,255,255,.75)";for(let s=0;s<60;s+=4)for(const lz of[3.6,7.3])x.fillRect(s*mx,Z(lz),2*mx,.15*mz);x.fillStyle="#f2b705";x.fillRect(0,Z(5.5),w,.12*mz);x.fillRect(0,Z(5.25),w,.12*mz);
    for(let s=2;s<60;s+=8){x.fillStyle="rgba(40,90,50,.9)";x.beginPath();x.arc(s*mx,Z(12.6),1.5*mx,0,Math.PI*2);x.fill();}
    for(let i=0;i<9;i++){const cx=r()*56,lz=r()<.5?1.6:5.9,cc=["#e5484d","#f2f2f2","#2b2f36","#3f63a0","#c9c9c9"][Math.floor(r()*5)];x.fillStyle=cc;x.fillRect(cx*mx,Z(lz+1.8),4.2*mx,1.8*mz);
      if(P.lit>.3){x.fillStyle="#ffe9a8";x.fillRect((cx+4)*mx,Z(lz+1.6),.4*mx,.4*mz);x.fillRect((cx+4)*mx,Z(lz+.6),.4*mx,.4*mz);x.fillStyle="#ff4040";x.fillRect(cx*mx,Z(lz+1.6),.3*mx,.4*mz);}}
    for(let i=0;i<40;i++){x.fillStyle=`rgba(0,0,0,${r()*.12})`;x.fillRect(r()*w,Z(60)+r()*(Z(14)-Z(60)),r()*120,r()*90);}
  },4);}
function wTexWater(P){   // 08-4 한강 물 (30m × 30m): 잔물결, 아침·노을의 반짝임
  return wTex(512,512,(x,w,h)=>{const r=wRnd(13),g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,P.water[0]);g.addColorStop(1,P.water[0]);x.fillStyle=g;x.fillRect(0,0,w,h);
    for(let i=0;i<420;i++){x.fillStyle=i%7===0&&P.sun?P.sun:P.water[1];x.globalAlpha=.15+r()*.4;x.fillRect(r()*w,r()*h,8+r()*34,1.5+r()*1.5);}x.globalAlpha=1;},4);}
function wTexFar(P,river){   // 먼 판 (200m × 100m, y -40 ~ 60m): 하늘, 해, 구름, 산, 먼 스카이라인. 한강은 스카이라인이 낮고 먼 다리가 보인다
  return wTex(2048,512,(x,w,h)=>{const mx=w/200,my=h/100,Y=y=>h-(y+40)*my,r=wRnd(river?21:17);
    const g=x.createLinearGradient(0,Y(60),0,Y(W_GY));g.addColorStop(0,P.sky[0]);g.addColorStop(.62,P.sky[1]);g.addColorStop(1,P.sky[2]);x.fillStyle=g;x.fillRect(0,0,w,h);
    if(P.sun){const sx=130*mx,sy=Y(river?4:8),sg=x.createRadialGradient(sx,sy,0,sx,sy,34*mx);sg.addColorStop(0,P.sun);sg.addColorStop(.12,P.sun);sg.addColorStop(.13,"rgba(255,240,210,.45)");sg.addColorStop(1,"rgba(255,240,210,0)");x.fillStyle=sg;x.fillRect(sx-40*mx,sy-40*mx,80*mx,80*mx);}
    if(P.lit>.4)for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,255,${.3+r()*.5})`;x.fillRect(r()*w,Y(20+r()*38),2,2);}   // 밤 별
    for(let i=0;i<(P.rain?26:9);i++){x.fillStyle=P.rain?"rgba(90,98,108,.35)":P.lit>.4?"rgba(40,50,80,.3)":P.sky[2]==="#f5b06a"?"rgba(255,180,160,.35)":"rgba(255,255,255,.4)";x.beginPath();x.ellipse(r()*w,Y(16+r()*36),(8+r()*22)*mx,(1.2+r()*2.6)*my,0,0,Math.PI*2);x.fill();}
    x.fillStyle=P.mt;x.beginPath();x.moveTo(0,Y(W_GY));let px=0;while(px<=200){x.lineTo(px*mx,Y(W_GY+8+Math.abs(Math.sin(px*.045+1.2))*(river?16:12)+r()*2));px+=4;}x.lineTo(w,Y(W_GY));x.fill();
    {const tx=70*mx,top=W_GY+8+Math.abs(Math.sin(70*.045+1.2))*(river?16:12);x.fillStyle=P.mt;x.fillRect(tx-.5*mx,Y(top+11),1*mx,11*my);x.fillRect(tx-1.4*mx,Y(top+8.2),2.8*mx,1.4*my);if(P.lit>.3){x.fillStyle="#ffb36b";x.fillRect(tx-1.4*mx,Y(top+7.6),2.8*mx,.4*my);}}   // 먼 산 위 전망 탑
    const sk=new THREE.Color(P.city).lerp(new THREE.Color(P.mt),.4).getStyle();px=0;
    while(px<200){const bw=2+r()*5,bh=(river?2:4)+r()*(river?7:14);x.fillStyle=sk;x.fillRect(px*mx,Y(W_GY+bh),bw*mx,bh*my+2);if(P.lit>.2)for(let i=0;i<bh*bw*.25;i++)if(r()<P.lit){x.fillStyle="#ffd98a";x.fillRect((px+r()*bw)*mx,Y(W_GY+r()*bh),2,2);}px+=bw+r()*(river?3:1);}
    if(river){x.fillStyle=P.lit>.4?"#3a4257":"rgba(90,100,110,.8)";x.fillRect(0,Y(W_GY+1.6),w,.5*my);for(let s=10;s<200;s+=36){x.beginPath();x.moveTo((s-10)*mx,Y(W_GY+1.6));x.quadraticCurveTo(s*mx,Y(W_GY+6),(s+10)*mx,Y(W_GY+1.6));x.lineWidth=2;x.strokeStyle=x.fillStyle;x.stroke();}   // 먼 다리
      if(P.lit>.4)for(let s=0;s<200;s+=1.5){x.fillStyle="#ffe2a0";x.fillRect(s*mx,Y(W_GY+2.1),2,2);}}
    x.fillStyle=river?P.water[0]:P.city;x.fillRect(0,Y(W_GY),w,h);
  },2);}
function wTexOpp(){   // 08-2 반대편 열차 한 량 (22.94m × 3.7m, y -0.7 ~ 3.0): 스테인리스 차체, 2호선 초록 띠, 불 켜진 창과 안의 사람 그림자
  const P=HL*2+.6;return wTex(2048,512,(x,w,h)=>{const mx=w/P,my=h/3.7,Y=y=>h-(y+.7)*my,r=wRnd(31),dc=DOORS.map(d=>X(d.cx)+P/2);
    x.fillStyle="#d3d8dc";x.fillRect(0,0,w,h);for(let s=0;s<P;s+=.6){x.fillStyle=r()<.5?"rgba(255,255,255,.18)":"rgba(0,0,0,.06)";x.fillRect(s*mx,Y(2.6),.3*mx,3.1*my);}
    x.fillStyle="#7d858b";x.fillRect(0,Y(-.15),w,.6*my);x.fillStyle="#3a3f44";for(const bx of[3.2,P-3.8]){x.fillRect(bx*mx,Y(-.3),2.6*mx,.4*my);x.fillStyle="#22262a";for(const wx of[.5,2.1]){x.beginPath();x.arc((bx+wx)*mx,Y(-.48),.33*my,0,Math.PI*2);x.fill();}x.fillStyle="#3a3f44";}
    x.fillStyle="#b9bfc4";x.fillRect(0,0,w,Y(2.65));x.fillStyle="#00A84D";x.fillRect(0,Y(1.05),w,.1*my);x.fillRect(0,Y(2.3),w,.06*my);
    const pane=(x0,x1,y0,y1)=>{x.fillStyle="#fff1c9";x.fillRect(x0*mx,Y(y1),(x1-x0)*mx,(y1-y0)*my);x.fillStyle="rgba(255,255,255,.55)";x.fillRect(x0*mx,Y(y1),(x1-x0)*mx,.08*my);
      for(let px=x0+.15;px<x1-.2;px+=.32+r()*.5){if(r()<.35)continue;const sit=r()<.45,hy=sit?1.35:1.72;x.fillStyle=`rgba(40,42,52,${.55+r()*.3})`;x.beginPath();x.arc(px*mx,Y(hy),.12*my,0,Math.PI*2);x.fill();x.fillRect((px-.16)*mx,Y(hy-.14),.32*mx,(hy-.14-y0)*my);}
      x.strokeStyle="#5c636b";x.lineWidth=5;x.strokeRect(x0*mx,Y(y1),(x1-x0)*mx,(y1-y0)*my);};
    for(let i=0;i<dc.length;i++){const d=dc[i];x.fillStyle="#c7cdd2";x.fillRect((d-.78)*mx,Y(2.1),1.56*mx,2.2*my);x.strokeStyle="#6c737a";x.lineWidth=4;x.strokeRect((d-.78)*mx,Y(2.1),1.56*mx,2.2*my);x.beginPath();x.moveTo(d*mx,Y(2.1));x.lineTo(d*mx,Y(-.1));x.stroke();
      pane(d-.7,d-.1,1.2,2.0);pane(d+.1,d+.7,1.2,2.0);
      const a=i?dc[i-1]+.95:.5,b=d-.95;if(b-a>1)pane(a,b,1.15,2.05);}
    {const a=dc[dc.length-1]+.95,b=P-1.1;if(b-a>1)pane(a,b,1.15,2.05);}
    x.fillStyle="#1d2024";x.fillRect((P-.6)*mx,0,.6*mx,h);   // 연결부
  },4);}
function wTexWall(){   // 08-3 지하 역 벽 (18m × 3.4m): 타일, 걸레받이, 위 띠와 초록 줄, 조명 광고판
  return wTex(2048,512,(x,w,h)=>{const mx=w/18,my=h/3.4,Y=y=>h-y*my;x.fillStyle="#e7e1d1";x.fillRect(0,0,w,h);x.strokeStyle="rgba(0,0,0,.07)";x.lineWidth=2;
    for(let s=0;s<18;s+=.6){x.beginPath();x.moveTo(s*mx,0);x.lineTo(s*mx,h);x.stroke();}for(let y=0;y<3.4;y+=.3){x.beginPath();x.moveTo(0,Y(y));x.lineTo(w,Y(y));x.stroke();}
    x.fillStyle="#646a72";x.fillRect(0,Y(.22),w,.22*my);x.fillStyle="#3b434d";x.fillRect(0,0,w,Y(2.75));x.fillStyle="#00A84D";x.fillRect(0,Y(2.75),w,.12*my);
    const ad=(c,t1,t2,c1,c2)=>{const x0=(c-1.4)*mx,y0=Y(2.3),aw=2.8*mx,ah=1.3*my;x.fillStyle="#c9ced2";x.fillRect(x0-8,y0-8,aw+16,ah+16);const g=x.createLinearGradient(x0,y0,x0+aw,y0+ah);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(x0,y0,aw,ah);
      x.fillStyle="#fff";x.textAlign="center";x.textBaseline="middle";x.font=`800 ${Math.round(.3*my)}px "Pretendard","Malgun Gothic",sans-serif`;x.fillText(t1,x0+aw/2,y0+ah*.42);x.font=`700 ${Math.round(.16*my)}px "Pretendard","Malgun Gothic",sans-serif`;x.fillText(t2,x0+aw/2,y0+ah*.75);};
    ad(.5,"출근길 한 잔","역 앞 카페 아침 할인","#7a4a2a","#d98c4a");ad(9.5,"계획대로 앉자","눈치보다 관찰","#2f6fd6","#00a84d");ad(18.5,"출근길 한 잔","역 앞 카페 아침 할인","#7a4a2a","#d98c4a");
  },4);}
function wTexFence(){   // 08-3 지상 역 난간 (9m × 3.4m): 아래 벽판과 손스침, 기둥. 위쪽은 비어 바깥 풍경이 보인다
  return wTex(1024,512,(x,w,h)=>{const mx=w/9,my=h/3.4,Y=y=>h-y*my;x.clearRect(0,0,w,h);x.fillStyle="#b6bab2";x.fillRect(0,Y(1.05),w,1.05*my);x.fillStyle="#8e949a";x.fillRect(0,Y(1.16),w,.11*my);
    x.strokeStyle="rgba(0,0,0,.12)";x.lineWidth=2;for(let s=0;s<9;s+=1.5){x.beginPath();x.moveTo(s*mx,Y(1.05));x.lineTo(s*mx,h);x.stroke();}x.fillStyle="#9aa0a4";x.fillRect(3.78*mx,0,.44*mx,h);x.fillStyle="rgba(0,0,0,.15)";x.fillRect(4.1*mx,0,.12*mx,h);},4);}
function wTexPsd(){   // 08-3 스크린도어 고정판 (한 량 22.94m × 2.15m): 유리, 기둥, 문 자리는 비움. 가운데가 객차 가운데
  const P=HL*2+.6;return wTex(2048,256,(x,w,h)=>{const mx=w/P,my=h/2.15,Y=y=>h-y*my,dc=DOORS.map(d=>X(d.cx)+P/2),dw=DOOR_W*S,post=(s,t)=>{x.fillStyle="#3d444c";x.fillRect((s-t/2)*mx,0,t*mx,h);};
    x.clearRect(0,0,w,h);x.fillStyle="rgba(205,228,236,.3)";x.fillRect(0,0,w,h);x.fillStyle="#5c636b";x.fillRect(0,Y(.12),w,.12*my);x.fillRect(0,0,w,Y(2.04));
    for(const d of dc)x.clearRect((d-dw/2)*mx,0,dw*mx,h);
    const edges=[0,...dc.flatMap(d=>[d-dw/2,d+dw/2]),P];for(let i=0;i<edges.length;i+=2){const a=edges[i],b=edges[i+1],n=Math.max(1,Math.round((b-a)/1.9));for(let k=0;k<=n;k++)post(a+(b-a)*k/n,k===0||k===n?.1:.06);}
    x.fillStyle="#e5484d";for(const d of dc)x.fillRect((d+dw/2+.3)*mx,Y(1.05),.5*mx,.05*my);},4);}
function wSignTex(name,prev,next){   // 08-3 역명판: 2호선 표시, 역 이름(크게), 앞뒤 역
  return C.canvasTex(512,160,x=>{x.fillStyle="#f6f6f1";x.fillRect(0,0,512,160);x.strokeStyle="#1f2a44";x.lineWidth=8;x.strokeRect(4,4,504,152);x.fillStyle="#00A84D";x.beginPath();x.arc(72,70,44,0,Math.PI*2);x.fill();
    x.fillStyle="#fff";x.font='800 56px "Pretendard","Malgun Gothic",sans-serif';x.textAlign="center";x.textBaseline="middle";x.fillText("2",72,73);
    let fs=64;x.font=`800 ${fs}px "Pretendard","Malgun Gothic",sans-serif`;while(x.measureText(name).width>370&&fs>30){fs-=2;x.font=`800 ${fs}px "Pretendard","Malgun Gothic",sans-serif`;}x.fillStyle="#14181c";x.fillText(name,310,68);
    x.font='700 22px "Pretendard","Malgun Gothic",sans-serif';x.fillStyle="#5b6470";x.textAlign="left";if(prev)x.fillText("◀ "+prev,20,134);x.textAlign="right";if(next)x.fillText(next+" ▶",492,134);});}
function wMergeGeo(list){   // 여러 지오메트리(옮긴 것)를 한 개로: [geo,x,y,z]
  const P=[],N=[];for(const [g0,x,y,z] of list){const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i+=3){P.push(p[i]+x,p[i+1]+y,p[i+2]+z);N.push(n[i],n[i+1],n[i+2]);}}
  const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(P,3));G.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));return G;}
function wStation(){   // 08-3 역 한 벌 (지하/지상 두 겉모습). 좌표는 멈춘 내 칸 가운데 기준, x는 -15 ~ 40m
  const g=new THREE.Group(),len=W_SB+W_SF,cx=(W_SF-W_SB)/2,zP=HW+.32,zO=-(HW+3.55),zW=HW+3.45,zW2=-(HW+7.2),P=HL*2+.6;
  const vc=new THREE.MeshBasicMaterial({vertexColors:true});
  g.add(new THREE.Mesh(wMerge([[len,1,3.4,cx,-.51,HW+1.75,"#cfcbc0"],[len,.02,.2,cx,0,HW+.62,"#F2B705"],[len,1,3.5,cx,-.51,-(HW+5.45),"#cfcbc0"],[len,.02,.2,cx,0,-(HW+3.85),"#F2B705"],
    [len,.05,3.65,cx,-1.02,-(HW+1.87),"#24272b"],[len,.08,.08,cx,-.95,-(HW+1.2),"#8b9096"],[len,.08,.08,cx,-.95,-(HW+2.55),"#8b9096"],
    [len,.35,.12,cx,2.33,zP,"#2f353c"],[len,.35,.12,cx,2.33,zO,"#2f353c"],[len,.05,.16,cx,3.25,HW+1.3,"#fffbe8"],[len,.05,.16,cx,3.25,HW+2.7,"#fffbe8"],[len,.05,.16,cx,3.25,-(HW+4.7),"#fffbe8"],[len,.05,.16,cx,3.25,-(HW+6.2),"#fffbe8"]],{vc:1}),vc));
  const U=new THREE.Group(),Gd=new THREE.Group();g.add(U);g.add(Gd);
  U.add(new THREE.Mesh(wMerge([[len,.06,zW-zW2+.1,cx,3.42,(zW+zW2)/2,"#2e3339"],[.3,4.6,zW-HW-.85,-W_SB,1.1,(zW+HW+.9)/2,"#2b2f33"],[.3,4.6,zW-HW-.85,W_SF,1.1,(zW+HW+.9)/2,"#2b2f33"],[.3,4.6,-zW2-HW-4.35,-W_SB,1.1,(zW2-HW-4.4)/2,"#2b2f33"],[.3,4.6,-zW2-HW-4.35,W_SF,1.1,(zW2-HW-4.4)/2,"#2b2f33"]],{vc:1}),vc));
  const wt=wTexWall(),ft=wTexFence(),uu=v=>(v+W_SB)/18,uf=v=>(v+W_SB)/9;   // +z 벽은 안쪽(객차)에서 글씨가 바로 읽히게 u를 거꾸로
  U.add(new THREE.Mesh(wQuads([[-W_SB,W_SF,0,3.4,zW,-uu(-W_SB),-uu(W_SF),0,1],[-W_SB,W_SF,0,3.4,zW2,uu(-W_SB),uu(W_SF),0,1]]),new THREE.MeshBasicMaterial({map:wt,side:THREE.DoubleSide})));
  const fm=new THREE.MeshBasicMaterial({map:ft,side:THREE.DoubleSide,alphaTest:.5});
  Gd.add(new THREE.Mesh(wQuads([[-W_SB,W_SF,0,3.4,zW,-uf(-W_SB),-uf(W_SF),0,1],[-W_SB,W_SF,0,3.4,zW2,uf(-W_SB-1),uf(W_SF-1),0,1]]),fm));
  const cm=new THREE.MeshBasicMaterial({vertexColors:true});Gd.add(new THREE.Mesh(wMerge([[len,.1,3.7,cx,3.55,HW+1.7,"#c3c6bf"],[len,.1,3.9,cx,3.55,-(HW+5.4),"#c3c6bf"]],{vc:1}),cm));
  const pt=wTexPsd(),up=v=>(v+P/2)/P;
  g.add(new THREE.Mesh(wQuads([[-W_SB,W_SF,0,2.15,zP,up(W_SB),up(-W_SF),0,1],[-W_SB,W_SF,0,2.15,zO,up(-W_SB),up(W_SF),0,1]]),new THREE.MeshBasicMaterial({map:pt,transparent:true,depthWrite:false,side:THREE.DoubleSide})));
  const sx=[],sm0=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});for(let v=-10;v<W_SF-1;v+=9)sx.push(v);
  const sq=[];for(const v of sx){sq.push([v-.95,v+.95,1.1,1.7,zW-.02,1,0,0,1]);sq.push([v-.95,v+.95,1.0,1.6,zW2+.02,0,1,0,1]);}   // 안쪽(객차)에서 읽히게: +z 벽은 u를 뒤집는다
  g.add(new THREE.Mesh(wQuads(sq),sm0));
  const lw=DOOR_W*S/2,dxs=[];for(let k=-1;k<=1;k++)for(const d of DOORS){const v=X(d.cx)+k*P;if(v>-W_SB+.8&&v<W_SF-.8)dxs.push(v);}
  const lt=C.canvasTex(128,256,x=>{x.clearRect(0,0,128,256);x.fillStyle="rgba(205,228,236,.34)";x.fillRect(0,0,128,256);x.strokeStyle="#5c636b";x.lineWidth=12;x.strokeRect(6,6,116,244);x.fillStyle="#f2b705";x.fillRect(12,128,104,5);});
  const lg=new THREE.PlaneGeometry(lw,2.05);lg.translate(0,1.025,0);
  const leaves=new THREE.InstancedMesh(lg,new THREE.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false,side:THREE.DoubleSide}),dxs.length*4);g.add(leaves);
  const r=wRnd(11),sil=[],bodyG=wMergeGeo([[new THREE.CylinderGeometry(.19,.16,1.25,8),0,.625,0],[new THREE.SphereGeometry(.12,8,6),0,1.42,0],[new THREE.BoxGeometry(.42,.14,.2),0,1.16,0]]);
  for(let i=0;i<30;i++){const pz=i<17;let x,n=0;do{x=-W_SB+1+r()*(len-2);n++;}while(pz&&n<20&&Math.abs(x)<HL+1&&DOORS.some(d=>Math.abs(x-X(d.cx))<1.7));
    sil.push([x,pz?HW+1.0+r()*2.1:-(HW+4.3+r()*2.5),.9+r()*.2,r()*6.28]);}
  const ppl=new THREE.InstancedMesh(bodyG,new THREE.MeshBasicMaterial({color:"#59616b"}),sil.length),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
  sil.forEach((s,i)=>{Q.setFromEuler(E.set(0,s[3],0));M.compose(V(s[0],0,s[1]),Q,V(1,s[2],1));ppl.setMatrixAt(i,M);});g.add(ppl);   // 기다리는 승객 실루엣 (내 칸 문 앞은 비운다: 실제로 타는 승객이 서는 자리)
  for(const o of[leaves,ppl])o.frustumCulled=false;
  return {g,U,G:Gd,leaves,dxs,lw,signMat:sm0,name:null,op:-1,fm,cm};}
function wLeaves(S,op){   // 스크린도어 문짝: 내 쪽(+z)은 열차 문과 같이 열린다
  if(Math.abs(S.op-op)<.002)return;S.op=op;const M=new THREE.Matrix4();let i=0;
  for(const v of S.dxs)for(const sd of[-1,1]){const o=sd*S.lw*(.5+.95*op);M.makeTranslation(v+o,0,HW+.36);S.leaves.setMatrixAt(i++,M);M.makeTranslation(v+sd*S.lw*.5,0,-(HW+3.59));S.leaves.setMatrixAt(i++,M);}
  S.leaves.instanceMatrix.needsUpdate=true;}
const W_SIGN={};
function wSignFor(g,name){if(W_SIGN[name])return W_SIGN[name];const i=g.route.indexOf(name),L=LINE2.length,o=ST[name];
  const prev=i>0?g.route[i-1]:o?LINE2[(o.i+L-1)%L].n:"",next=i>=0&&i<g.route.length-1?g.route[i+1]:o?LINE2[(o.i+1)%L].n:"";
  const ks=Object.keys(W_SIGN);if(ks.length>6){W_SIGN[ks[0]].dispose();delete W_SIGN[ks[0]];}
  return W_SIGN[name]=wSignTex(name,prev,next);}
function wOppMesh(){   // 08-2 반대편 열차: 맞은편 선로(-z)의 판 하나. xa(앞 끝)부터 길이 lt만 그린다
  const m=new THREE.Mesh(new THREE.PlaneGeometry(240,3.7),new THREE.ShaderMaterial({uniforms:{m0:{value:wTexOpp()},xa:{value:1e5},lt:{value:W_LT*(HL*2+.6)},blur:{value:0},pr:{value:HL*2+.6},tn:{value:new THREE.Color(1,1,1)}},vertexShader:W_VS,side:THREE.DoubleSide,
    fragmentShader:"uniform sampler2D m0;uniform float xa,lt,blur,pr;uniform vec3 tn;varying vec3 vw;void main(){float lx=vw.x-xa;if(lx<0.||lx>lt)discard;float v=(vw.y+.7)/3.7;vec4 c=vec4(0.);for(int j=0;j<5;j++)c+=texture2D(m0,vec2((lx+(float(j)-2.)*.25*blur)/pr,v));c*=.2;float l=dot(c.rgb,vec3(.3,.6,.1));gl_FragColor=vec4(c.rgb*mix(tn,vec3(1.),smoothstep(.8,.95,l)),1.);}"}));
  m.position.set(0,1.15,-(HW+.95));m.frustumCulled=false;m.visible=false;return m;}
function buildOut(){   // init 끝에서 한 번: 창 둘레 벽, 유리, 바깥 판, 역, 반대편 열차, 차 안 빛
  const sc=R.scene,root=new THREE.Group();sc.add(root);
  sc.add(new THREE.Mesh(wMerge(WB.wall,{uv:[1/4.1,1/2.5]}),WB.wallMat));   // 창 둘레 벽 (종이 무늬 간격은 예전 벽과 같게)
  for(const [cx,ww,y0,y1,zi,side] of WB.glass){const m=new THREE.Mesh(new THREE.PlaneGeometry(ww,y1-y0),wGlassMat());m.position.set(cx,(y0+y1)/2,zi);m.renderOrder=2;sc.add(m);}
  R.cam.far=320;R.cam.updateProjectionMatrix();
  const L={near:[],mid:[],gr:[],far:[]},pl=(len,y0,h,z,s,mat)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(len,h),mat);m.position.set(0,y0+h/2,z);m.rotation.y=s>0?Math.PI:0;m.frustumCulled=false;root.add(m);return m;};
  for(const s of[1,-1]){
    const nm=wLayerMat({has:[1,1,1],y0:-4,h:10,cut:.4});pl(80,-14,20,s>0?HW+.9:-(HW+4.4),s,nm);L.near.push(nm);
    const mm=wLayerMat({has:[1,1,0],y0:W_GY,h:36.5,cut:.5});pl(420,W_GY,36.5,s*(HW+W_MZ),s,mm);L.mid.push(mm);
    const gm=wLayerMat({has:[0,1,1],y0:0,h:60,cut:.5,hz:1});{const m=new THREE.Mesh(new THREE.PlaneGeometry(420,52),gm);m.rotation.x=-Math.PI/2;m.position.set(0,W_GY,s*(HW+26.2));m.frustumCulled=false;root.add(m);}L.gr.push(gm);
    const fm=wLayerMat({has:[1,1,1],y0:-40,h:100,cut:.5,par:.12});pl(900,-40,100,s*(HW+W_FZ),s,fm);L.far.push(fm);}
  const stn=wStation();root.add(stn.g);const opp=wOppMesh();root.add(opp);
  const tq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(1,1,1)}},vertexShader:"void main(){gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:"uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}",
    transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.DstColorFactor,blendDst:THREE.ZeroFactor}));
  tq.frustumCulled=false;tq.renderOrder=9999;tq.visible=false;sc.add(tq);   // 차 안 빛(08-5): 화면 전체에 옅은 색을 곱한다 (그리기 한 번)
  const amb=sc.children.find(o=>o.isAmbientLight);
  const ad=wTexAds();for(const m of L.near){m.uniforms.ad.value=ad;m.uniforms.adOn.value=1;}
  R.W={root,L,stn,opp,tq,amb,on:null,off:0,open:0,rainK:0,O:null,gref:null,texKey:null,lamp:null,tc:new THREE.Color(),ac:new THREE.Color()};}
function wNewTex(g){   // 시간대·날씨가 바뀌면(통근마다) 건물·땅·물·하늘 텍스처를 다시 그린다. 지난 것은 버린다
  const W=R.W,rain=!!(g.devRain!=null?g.devRain:g.mod&&g.mod.radius),tod=wTod(g),key=tod+(rain?"-r":""),lamp=wT("winLamp",8);
  if(W.lamp!==lamp){W.lamp=lamp;if(W.tun)W.tun.dispose();W.tun=wTexTunnel(lamp);if(!W.poles){W.poles=wTexPoles();W.truss=wTexTruss();}
    for(const m of W.L.near){const u=m.uniforms;u.m0.value=W.tun;u.m1.value=W.poles;u.m2.value=W.truss;u.per.value.set(lamp*2,25,12);}}
  if(W.texKey===key)return;W.texKey=key;const P=wPal(tod,rain);W.pal=P;
  for(const t of W.tx||[])t.dispose();const mid=wTexMid(P),gr=wTexGround(P),wa=wTexWater(P),fc=wTexFar(P,false),fr=wTexFar(P,true);W.tx=[mid,gr,wa,fc,fr];
  for(const m of W.L.mid){const u=m.uniforms;u.m0.value=u.m1.value=u.m2.value=mid;u.per.value.set(90,90,90);}
  for(const m of W.L.gr){const u=m.uniforms;u.m0.value=u.m1.value=gr;u.m2.value=wa;u.per.value.set(60,60,30);u.hh.value=60;}
  for(const m of W.L.far){const u=m.uniforms;u.m0.value=u.m1.value=fc;u.m2.value=fr;u.per.value.set(200,200,200);}
  const nc=new THREE.Color(P.near[0],P.near[1],P.near[2]);for(const m of W.L.near)m.uniforms.tn.value.copy(nc);
  W.oppTn=nc.clone().lerp(new THREE.Color(1,1,1),.4);
  W.stn.fm.color.copy(nc);W.stn.cm.color.copy(nc);}
function wTod(g){   // 08-5 시간대: 출근 아침, 퇴근 노을, 야근·회식·접대 뒤와 약속 귀갓길 밤, 외근 오후 4시 열차 낮
  if(g.devTod)return g.devTod;const r=typeof run!=="undefined"&&run;if(!r)return "am";
  if(g.fw)return r.leg==="am"?"am":g.fw.late?"night":"day";
  if(r.leg==="am")return "am";
  if(r.leg==="pm"){const c=r.cardLog&&r.cardLog[r.cardLog.length-1];return ["overtime","dinner","entertain"].includes(c)||(g.clock0||0)>=20*60?"night":"dusk";}
  if(r.appt&&r.appt.dir!=="go")return "night";
  return "day";}
function wSpd(t,T,vc,va){   // 창밖이 흐르는 속도 (m/초, 게임 시간): 출발 가속 → 달림 → 감속해 진입 속도 → 정차 직전 제동
  const a=vc*sm(Math.min(1,t/W_TA)),r=T-t;let b;
  if(r<=.15)b=0;else if(r<1.9)b=va*(r-.15)/1.75;else if(r<=3.6)b=va;else b=va+(vc-va)*Math.min(1,(r-3.6)/2.5);
  return Math.max(0,Math.min(a,b));}
function wLayout(A,B,D){   // 이번 구간의 종류 바뀜: [[여기까지 s, 종류], ...] 다섯 칸. 지하↔지상은 가운데쯤 터널 입구, 한강은 철교 앞뒤에 땅 위 구간
  const ga=W_GROUND.has(A),gb=W_GROUND.has(B),I=1e6,s=[];
  if(isRiver(A,B)){const s0=Math.max(D*.14,W_SF+30),s1=Math.min(D*.72,D-W_SB-45);if(!ga)s.push([Math.max(s0*.45,W_SF+12),0]);s.push([s0,1],[s1,2]);if(gb)s.push([I,1]);else s.push([Math.min(s1+(D-s1)*.4,D-W_SB-12),1],[I,0]);}
  else if(ga===gb)s.push([I,ga?1:0]);else s.push([D*(ga?.55:.45),ga?1:0],[I,gb?1:0]);
  while(s.length<5)s.push([I,s[s.length-1][1]]);return s;}
const wKind=(L,s)=>{for(const q of L)if(s<q[0])return q[1];return L[L.length-1][1];};
function wNewRun(g){   // 출발할 때: 속도표(누적 거리), 종류 바뀜, 반대편 열차가 스칠 때
  const W=R.W,T=runT(),A=g.route[g.st],B=g.route[g.st+1];W.rk=g.st+"|"+T;W.T=T;
  const vc=wT("winSpeed",18);let tw=T-2.4;for(const j of g.jolts)if(j.warn&&j.at>=T-1.6)tw=j.at-j.warn;   // "곧 정차합니다" 예고가 뜨는 때
  const va=clamp((W_SB+HL)/((T-tw)+wT("winLead",.3)-1.025),6,vc);   // 08-7 정차 미리 읽기: 승강장 끝(내 칸 뒤 15m)이 예고보다 winLead초 먼저 창 앞 끝에 닿게 진입 속도를 맞춘다
  const h=.05,n=Math.ceil(T/h)+1,cum=new Float32Array(n);let pv=0;for(let i=1;i<n;i++){const t=Math.min(T,i*h),v=wSpd(t,T,vc,va);cum[i]=cum[i-1]+(pv+v)/2*(t-Math.min(T,(i-1)*h));pv=v;}
  W.cum=cum;W.h=h;W.D=cum[n-1];W.vc=vc;W.va=va;W.lay=wLayout(A,B,W.D);
  W.passAt=Math.random()<wT("winOpp",.5)&&T>7?W_TA+Math.random()*Math.max(.1,T-3.5-W_TA):null;
  W.dwAt=Math.random()<wT("winOppDwell",.5)?Math.max(0,T-4):null;}
function wAt(W,t){const f=clamp(t/W.h,0,W.cum.length-1),i=Math.floor(f),j=Math.min(i+1,W.cum.length-1);return W.cum[i]+(W.cum[j]-W.cum[i])*(f-i);}
function wLayU(W,L){for(const k in W.L)for(const m of W.L[k]){const u=m.uniforms;u.bd.value.set(L[0][0],L[1][0],L[2][0],L[3][0]);u.kd.value.set(L[0][1],L[1][1],L[2][1],L[3][1]);u.k4.value=L[4][1];}}
function wPass(W,v){   // 08-2 달리는 중 반대편 열차가 스친다: 앞(+x)에서 나타나 뒤로 지나간다. 소리는 시작할 때 길이를 정해 한 번
  if(W.O)return false;const Lt=W_LT*(HL*2+.6);W.O={mode:"pass",xa:HL+34,lt:Lt,hit:false};
  const vr=Math.min((v+wT("winOppSpd",22))*W.k,wT("winVmax",26)*2.4);if(typeof sfxPass==="function")sfxPass(clamp((Lt+HL*2)/Math.max(8,vr),1.5,9),wT("winOppVol",.06));return true;}
function wDwellOpp(g){   // 08-2 다음 역 맞은편 승강장: 열차가 들어와 서거나(in), 서 있던 열차가 떠난다(out). 그 역에 붙여 움직인다
  const W=R.W;if(W.O)return;const Lt=W_LT*(HL*2+.6),xs=-Lt/2+30,kind=Math.random()<.5?"in":"out";
  W.O={mode:"stn",st:g.st+1,kind,lt:Lt,xs,tau:0,t0:kind==="in"?0:4+1.5+Math.random()*3.5,T:12,a:kind==="in"?2*(HL+25-xs)/144:1,snd:false};
  if(kind==="in"&&typeof sfxPass==="function")sfxPass(7,wT("winOppVol",.06)*.6);}
function dayLight(g){   // v1.51 03-3 차 안의 빛: 지하에서도 때에 맞춘 색을 화면에 곱한다 (아침 차가운 흰빛, 저녁 따뜻한 빛, 밤 조금 어둡게. 낮은 그대로).
  // 창밖 풍경이 켜져 있으면 그 빛(outSync가 매 화면 새로 정한 색) 위에 곱하고, 꺼져 있으면 이것만. 체력 25 아래 붉은 가장자리·만남 연출의 어두움이 떠 있으면 절반만
  const W=R.W;if(!W||!W.tq)return;const k=DAY.tint[wTod(g)],u=W.tq.material.uniforms.c.value;if(!W.on)u.setRGB(1,1,1);
  if(k){const sf=(typeof staRed==="function"&&staRed(g))||(typeof stkZoom==="function"&&stkZoom(g)<.999)?DAY.soften:1;u.setRGB(u.r*(1-(1-k[0])*sf),u.g*(1-(1-k[1])*sf),u.b*(1-(1-k[2])*sf));}
  W.tq.visible=u.r<.997||u.g<.997||u.b<.997;}
function outSync(g,dt,time){   // 매 화면 (카메라를 정하기 전에): 흐름·역·반대편 열차·빛
  const W=R.W;if(!W)return;const on=wOn();
  if(on!==W.on){W.on=on;W.root.visible=on;for(const m of WB.plat)m.visible=!on;wGlassMat().uniforms.solid.value=on?0:1;if(!on){W.tq.visible=false;if(W.amb)W.amb.color.setRGB(1,1,1);}}
  if(!on){R.oppSh=0;return;}
  if(W.gref!==g){W.gref=g;W.off=0;W.O=null;W.rk=null;W.ph=g.phase;W.st=g.st;W.t=g.t;W.passAt=W.dwAt=null;W.stn.op=-1;wNewTex(g);}
  if(g.devTodK!==W.devK){W.devK=g.devTodK;wNewTex(g);}   // 개발용: 시간대·비 바꾸기
  let dg=W.ph===g.phase&&W.st===g.st?g.t-W.t:g.t;dg=clamp(dg,0,3);W.ph=g.phase;W.st=g.st;W.t=g.t;
  const k=dg/Math.max(dt,.001);W.k=k;   // 시간 배속 (앉아서 ×3, 눈치 순간 ×0.25 …)
  const run=g.phase==="run"&&g.st<g.N;if(run&&W.rk!==g.st+"|"+runT())wNewRun(g);
  let sc=0,v=0,stX=0,stN=g.route[Math.min(g.st,g.N)],L;
  if(run){sc=wAt(W,g.t);v=wSpd(g.t,W.T,W.vc,W.va);L=W.lay;if(sc<W.D/2)stX=-sc,stN=g.route[g.st];else stX=W.D-sc,stN=g.route[g.st+1];}
  else{const kd=W_GROUND.has(stN)?1:0;L=[[1e6,kd],[1e6,kd],[1e6,kd],[1e6,kd],[1e6,kd]];}
  if(W.lk!==L||W.lkK!==(run?1:0)){W.lk=L;W.lkK=run?1:0;wLayU(W,L);}
  const vr=Math.min(v*k,wT("winVmax",26));W.off+=vr*dt;   // 08-1: 흐름 속도 상한 (앉아서 배속이어도 이보다 빨리 흐르지 않는다)
  const blur=Math.min(3,vr*dt*1.2+(k>1.3?wT("winBlur",1.2):0));
  const S=W.stn,sv=stX-W_SB<70&&stX+W_SF>-70;S.g.visible=sv;
  if(sv){S.g.position.x=stX;const gr=W_GROUND.has(stN);S.U.visible=!gr;S.G.visible=gr;if(S.name!==stN){S.name=stN;S.signMat.map=wSignFor(g,stN);S.signMat.needsUpdate=true;}wLeaves(S,Math.abs(stX)<.3?g.door:0);}
  for(const n in W.L)for(const m of W.L[n]){const u=m.uniforms;u.off.value=W.off;u.scar.value=sc;u.blur.value=n==="far"?blur*.12:blur;if(n==="near")u.st.value.set(sv?stX-W_SB:1e6,sv?stX+W_SF:1e6);}
  // 08-2 반대편 열차
  if(run&&W.passAt!=null&&g.t>=W.passAt){W.passAt=null;wPass(W,v);}
  if(g.winOpp){g.winOpp=0;if(!wPass(W,v)&&typeof toast==="function")toast("[개발] 반대편 열차가 이미 지나가는 중입니다.");}
  if(run&&W.dwAt!=null&&g.t>=W.dwAt){W.dwAt=null;wDwellOpp(g);}
  R.oppSh=Math.max(0,(R.oppSh||0)-dt*1.6);
  const O=W.O,om=W.opp;let xa=1e5,ob=0;
  if(O&&O.mode==="pass"){const vr2=Math.min((v+wT("winOppSpd",22))*k,wT("winVmax",26)*2.4);O.xa-=vr2*dt;xa=O.xa;ob=Math.min(3,vr2*dt*1.2+(k>1.3?wT("winBlur",1.2):0));
    if(!O.hit&&xa<HL+2){O.hit=true;R.oppSh=Math.max(R.oppSh,wT("winOppShake",1));}if(xa<HL&&xa+O.lt>-HL)R.oppSh=Math.max(R.oppSh,.22*wT("winOppShake",1));   // 차 안이 살짝 흔들린다 (연출만)
    if(xa+O.lt<-HL-40)W.O=null;}
  else if(O&&O.mode==="stn"){let sp=null;if(!run&&O.st===g.st)sp=0;else if(run&&O.st===g.st)sp=-sc;else if(run&&O.st===g.st+1)sp=W.D-sc;
    if(sp==null)W.O=null;else{O.tau+=dg;const tt=O.tau-O.t0;let lx;
      if(O.kind==="in")lx=tt<0?1e4:tt<O.T?O.xs+.5*O.a*(O.T-tt)*(O.T-tt):O.xs;
      else{lx=tt<0?O.xs:O.xs-.5*O.a*tt*tt;if(tt>=0&&!O.snd){O.snd=true;if(typeof sfxPass==="function"&&Math.abs(sp)<60)sfxPass(6,wT("winOppVol",.06)*.5);}}
      xa=sp+lx;if(O.kind==="out"&&xa+O.lt<-HL-60)W.O=null;}}
  om.visible=xa<70&&xa+(O?O.lt:0)>-70;if(om.visible){const ou=om.material.uniforms;ou.xa.value=xa;ou.blur.value=ob;if(wKind(L,sc)>0)ou.tn.value.copy(W.oppTn);else ou.tn.value.setRGB(.46,.48,.52);}   // 터널에서는 차체가 어둡고 불 켜진 창만 밝다
  // 08-5·08-6 빛과 비
  const kc=wKind(L,sc),P=W.pal,lit=sv?clamp(1-(Math.abs(stX)-W_SB)/12,0,1):0;W.open+=((kc>0?1:0)-W.open)*Math.min(1,dt*1.2);W.stLit=sv?clamp(1-(Math.min(Math.abs(stX-W_SB),Math.abs(stX+W_SF),stX-W_SB<0&&stX+W_SF>0?0:1e3)-HL)/6,0,1):0;   g.winLit=W.stLit;g.winOpen=W.open;   // 승강장 불빛이 창에 드는 정도 (08-7 반사는 이때 보이지 않는다)
  const ti=wT("winTint",1),tc=W.tc.setRGB(.93,.94,.96).lerp(new THREE.Color(P.tint[0],P.tint[1],P.tint[2]),W.open).lerp(new THREE.Color(1,1,1),lit*(1-W.open));
  tc.setRGB(1-(1-tc.r)*ti,1-(1-tc.g)*ti,1-(1-tc.b)*ti);W.tq.material.uniforms.c.value.copy(tc);W.tq.visible=tc.r<.997||tc.g<.997||tc.b<.997;
  if(W.amb)W.amb.color.setRGB(1,1,1).lerp(W.ac.set(P.amb),W.open*.5*Math.min(1,ti));
  const rk=(P.rain?1:0)*W.open*wT("winRain",1);W.rainK+=(rk-W.rainK)*Math.min(1,dt*.8);const gu=wGlassMat().uniforms;gu.rain.value=W.rainK;gu.dy.value=(time*.035)%1;gu.dx.value=(W.off*.004)%1;
}
/* v1.5 08-7 창문 반사 시선 (TUNE.winRefl, 2026-12-14): 지하 구간에서 서 있으면, 바라보는 쪽 창에 등 뒤 좌석 승객이 어둡게 비친다.
   진짜 반사가 아니라 창 안쪽(벽 두께 속)에 얹는 실루엣 판이다: 등 뒤 승객을 창면에 거울로 옮긴 자리를 카메라에서 창면으로 투영한다.
   낌새가 있으면 실루엣이 움찔하거나(1단계) 일어서려고 솟고(2단계), 머리 위에 작은 표시가 뜬다(overlay). 비친 사람은 한 칸 어긋날 수 있다(누구인지 흐릿함, v1 07의 원래 안).
   규칙 쪽은 바꾸지 않는다: 시선 게이지는 정면으로 보는 앞사람에게만 오르므로, 등 뒤 사람을 비친 모습으로 보는 동안 게이지는 오르지 않는다 */
let W_RF=null;
function reflSync(g){
  const W=R.W,P=g.pl;if(!W)return;
  if(!W_RF){const t=C.canvasTex(128,160,x=>{x.clearRect(0,0,128,160);x.fillStyle="#fff";x.beginPath();x.arc(64,46,30,0,Math.PI*2);x.fill();x.beginPath();x.moveTo(8,160);x.quadraticCurveTo(10,86,64,82);x.quadraticCurveTo(118,86,120,160);x.fill();});
    const geo=new THREE.PlaneGeometry(.56,.7);geo.translate(0,-.12,0);
    W_RF=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({map:t,color:"#0d1118",transparent:true,opacity:.5,depthWrite:false}),40);W_RF.frustumCulled=false;W_RF.renderOrder=1;W_RF.count=0;R.scene.add(W_RF);}
  W.rf=[];W_RF.count=0;
  const on=W.on&&wT("winRefl",1)>=.5&&!P.seat&&g.phase==="run"&&W.open<.25&&!(W.stLit>.05)&&typeof hint==="function";
  if(!on)return;
  const cam=R.cam.position,fz=Math.sin(P.gaze);if(Math.abs(fz)<.35)return;   // 창 쪽을 볼 때만
  const s=fz>0?1:-1,zi=s*(HW-.012),zp=s*(HW+.03),M=new THREE.Matrix4(),Q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,s>0?Math.PI:0,0)),sc=new THREE.Vector3();
  W_RF.material.opacity=wT("winReflA",.5);
  for(const p of g.ps){if(p.state!=="seated"||!p.seat)continue;const pz=Z(p.seat.y);if(pz*s>0)continue;   // 등 뒤 좌석만
    const off=((p.id%3)-1)*SEAT_W*S,hn=hint(p),k=hn.stage>=2?1:hn.stage>=1?.5:0;
    const mx=X(p.seat.x)+off,my=1.2+.12*(k>=1?1:0),mz=2*zi-pz,t=(zp-cam.z)/(mz-cam.z);if(!(t>0&&t<1))continue;
    const px=cam.x+(mx-cam.x)*t,py=cam.y+(my-cam.y)*t;
    if(!WB.glass.some(q=>q[5]===s&&Math.abs(px-q[0])<q[1]/2+.25&&py>q[2]-.3&&py<q[3]+.3)&&!DOORS.some(d=>Math.abs(px-X(d.cx))<DOOR_W*S/2&&py>1.0&&py<1.9))continue;   // 창이나 문 유리 너머에 걸릴 때만
    const wob=k===.5?Math.sin(performance.now()/180+p.id)*.04:0;sc.set(t,t,t);M.compose(V(px+wob*t,py,zp),Q,sc);W_RF.setMatrixAt(W_RF.count++,M);
    if(k>0)W.rf.push({x:px,y:py+.3*t,z:zp,k,real:hn.real});
    if(W_RF.count>=40)break;}
  W_RF.instanceMatrix.needsUpdate=true;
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
  const T=TYPE[p.arch]||A&&TYPE[A.look]||TYPE.plain,v=p.id%3,key=(A?p.arch:T.key)+v+(p.showO?"S":""),pool=R.pool[key]||(R.pool[key]=[]);
  u=pool.pop();
  if(!u){const p3=C.person(Object.assign({},T.o,v?T.vars[v-1]:{},A&&A.o||{},p.showO||{}));T.build(p3);const hold=new THREE.Group();hold.add(p3.root);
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
/* 조작 개선 시험 (v1.51 01, 시험판): 보고 있는 승객(focus) 한 명의 몸 윤곽에 테두리. 다른 승객에 가려진 부분은 옅은 실루엣과 테두리로 비쳐 보인다.
   그 승객의 hold만 잠시 임시 장면(OL.sc)으로 옮겨 세 번 그린다(색 쓰기는 ②③만, 장면 전체를 다시 그리지 않는다):
   ① 보이는 몸(깊이가 맨 앞인 곳)에 스텐실 1 ② 스텐실 0인 몸(= 가려진 부분)에 옅은 실루엣, 스텐실 1로 ③ 화면에서 부분마다 중심 바깥쪽으로 uPx픽셀 부푼 몸을 스텐실 0인 곳(몸 바깥)에만 = 테두리. 깊이 시험 없이 맨 위에 그린다 */
let OL=null;const OLV=new THREE.Vector3();
function headQ(p,dy){const u=R.units.get(p.id);if(u&&u.hold.visible&&u.hold.parent){u.p3.neck.getWorldPosition(OLV);return proj(OLV.x,OLV.y+dy,OLV.z);}return null;}   // 조작 개선 시험: 그 승객의 실제 머리 위 (가려져 있어도. 앉은 승객은 dy .53이면 게이지 고리 높이 1.62m와 같다)
function olInit(){
  const U={uPx:{value:4},uRes:{value:new THREE.Vector2(1280,720)}};
  const mV=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,stencilWrite:true,stencilFunc:THREE.AlwaysStencilFunc,stencilRef:1,stencilZPass:THREE.ReplaceStencilOp});
  const mO=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.3,depthTest:false,depthWrite:false,stencilWrite:true,stencilFunc:THREE.EqualStencilFunc,stencilRef:0,stencilZPass:THREE.IncrementStencilOp});
  const mB=new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false,depthWrite:false,stencilWrite:true,stencilFunc:THREE.EqualStencilFunc,stencilRef:0,stencilZPass:THREE.IncrementStencilOp});
  mB.onBeforeCompile=sh=>{sh.uniforms.uPx=U.uPx;sh.uniforms.uRes=U.uRes;
    sh.vertexShader="uniform float uPx;\nuniform vec2 uRes;\n"+sh.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n{vec4 oc=projectionMatrix*modelViewMatrix*vec4(0.0,0.0,0.0,1.0);vec2 dp=(gl_Position.xy/gl_Position.w-oc.xy/max(oc.w,1e-4))*uRes;float l=length(dp);vec2 n=(l>.001&&oc.w>0.0)?dp/l:vec2(0.0);gl_Position.xy+=n*uPx*2.0/uRes*gl_Position.w;}");};
  OL={sc:new THREE.Scene(),U,mV,mO,mB,v:new THREE.Vector2()};
}
function focusOutline(g){
  if(!CT()||!CTL.outline||typeof focus==="undefined")return;const p=focus;
  if(!p||p.state==="gone"||!g.ps.includes(p)||mode!=="play"||typeof eyesShut==="function"&&eyesShut())return;
  const u=R.units.get(p.id);if(!u||!u.hold.visible||!u.hold.parent)return;
  if(!OL)olInit();
  const col=p.touchy||p.gz>=3?0xE5484D:p.ctlMet||p.gz>=2?0xF2B705:0xffffff,r=R.renderer;   // 눈 표시와 같은 색. 게이지가 없는 승객은 흰색
  OL.mO.color.setHex(col);OL.mO.opacity=CTL.olFill;OL.mB.color.setHex(col);r.getDrawingBufferSize(OL.v);OL.U.uRes.value.copy(OL.v);OL.U.uPx.value=(ctlLooking()?CTL.olLook:CTL.olPx)*OL.v.y/H;   // 자세히 보는 동안 더 굵게
  const par=u.hold.parent,hid=[],hx=u.hold.position.x,hz=u.hold.position.z;   // 2026-12-17 기획자 의견(테두리와 따로 뜬 흰 네모 = 잠든 승객 머리 위 zz 스프라이트의 네모): 몸만 남긴다
  u.hold.traverse(o=>{if(o===u.hold||!o.visible)return;let off=o.isSprite||o.isLine||o.isPoints||!!(o.userData&&o.userData.fx);   // 스프라이트, 가림 처리의 모서리 선, 연출용
    if(!off&&o.isMesh){o.getWorldPosition(OLV);off=Math.hypot(OLV.x-hx,OLV.z-hz)>CTL.olBodyR;}   // 몸에서 떨어진 부분 (옆자리 짐 등)
    if(off){o.visible=false;hid.push(o);}});
  OL.sc.add(u.hold);r.autoClear=false;
  for(const m of[OL.mV,OL.mO,OL.mB]){OL.sc.overrideMaterial=m;r.render(OL.sc,R.cam);}
  OL.sc.overrideMaterial=null;par.add(u.hold);r.autoClear=true;for(const o of hid)o.visible=true;
}
function s6Outline(g){const m=(typeof stkMarks==="function"?stkMarks(g):[]).find(o=>o.k==="outline");if(!m||mode!=="play")return;   // focusOutline과 같은 그리기 (붉은색)
  const u=R.units.get(m.p.id);if(!u||!u.hold.visible||!u.hold.parent)return;if(!OL)olInit();const r=R.renderer;
  OL.mO.color.setHex(0xE5484D);OL.mO.opacity=.25;OL.mB.color.setHex(0xE5484D);r.getDrawingBufferSize(OL.v);OL.U.uRes.value.copy(OL.v);OL.U.uPx.value=4*OL.v.y/H;
  const par=u.hold.parent,hid=[];u.hold.traverse(o=>{if(o!==u.hold&&o.visible&&(o.isSprite||o.isLine||o.isPoints||o.userData&&o.userData.fx)){o.visible=false;hid.push(o);}});
  OL.sc.add(u.hold);r.autoClear=false;for(const mt of[OL.mV,OL.mO,OL.mB]){OL.sc.overrideMaterial=mt;r.render(OL.sc,R.cam);}OL.sc.overrideMaterial=null;par.add(u.hold);r.autoClear=true;for(const o of hid)o.visible=true;}
function bpOutline(g){const m=(typeof stkMarks==="function"?stkMarks(g):[]).find(o=>o.k==="bpRim");if(!m||mode!=="play")return;   // v1.51 2026-12-24 백팩 예고: 그 승객의 가방에만 테두리 (노랑 = 곧 옴, 초록 = 지금 숙이면 좋은 때). s6Outline과 같은 그리기
  const u=R.units.get(m.p.id);if(!u||!u.hold.visible||!u.hold.parent||!u.bigpack||!u.bigpack.visible)return;if(!OL)olInit();const r=R.renderer,col=m.c==="g"?0x18b25a:0xF2B705;
  OL.mO.color.setHex(col);OL.mO.opacity=.25;OL.mB.color.setHex(col);r.getDrawingBufferSize(OL.v);OL.U.uRes.value.copy(OL.v);OL.U.uPx.value=4*OL.v.y/H;
  const keep=new Set();u.bigpack.traverse(o=>keep.add(o));const par=u.hold.parent,hid=[];u.hold.traverse(o=>{if(o.visible&&!keep.has(o)&&(o.isMesh||o.isSprite||o.isLine||o.isPoints)){o.visible=false;hid.push(o);}});   // 가방 밖의 것은 잠깐 숨긴다 (가방의 위 단계 묶음은 그대로)
  OL.sc.add(u.hold);r.autoClear=false;for(const mt of[OL.mV,OL.mO,OL.mB]){OL.sc.overrideMaterial=mt;r.render(OL.sc,R.cam);}OL.sc.overrideMaterial=null;par.add(u.hold);r.autoClear=true;for(const o of hid)o.visible=true;}
/* 조작 개선 시험 (2026-12-17 기획자 의견 "가운데 점을 기준으로"): 카메라에서 화면 가운데(조준점)로 쏜 선이 닿는 승객을 고른다. index.html의 updateSight가 다음 계산에서 이 승객을 focus로 쓴다.
   거칠게 거른 뒤(선이 그 승객의 몸 축에서 .55m 안을 지나는지) 그 승객의 몸 메시와만 정확히 맞춰 본다. 겹치면 CTL.pickMode(맨 앞 / 앉은 승객 먼저). 아무도 안 닿으면 화면에서 점과 CTL.pickR px 안의 가장 가까운 승객 */
let PK=null;
function visUp(o,top){for(let x=o;x&&x!==top;x=x.parent)if(!x.visible)return false;return true;}
function segD(ax,ay,bx,by,px,py){const vx=bx-ax,vy=by-ay,t=clamp(((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy||1),0,1);return Math.hypot(ax+vx*t-px,ay+vy*t-py);}
function ctlPickNow(g){
  if(!PK){PK={ray:new THREE.Raycaster(),c:new THREE.Vector2(0,0),a:new THREE.Vector3(),b:new THREE.Vector3()};PK.ray.params.Line={threshold:0};PK.ray.params.Points={threshold:0};}
  const ray=PK.ray;ray.setFromCamera(PK.c,R.cam);const O=ray.ray.origin,D=ray.ray.direction,h2=D.x*D.x+D.z*D.z;let hit=null,hd=1e9,hitS=null,hsd=1e9,near=null,nd=CTL.pickR;
  for(const p of g.ps){if(p.state==="gone"||p.state==="boarding"&&p.step===0)continue;const u=R.units.get(p.id);if(!u||!u.hold.visible||!u.hold.parent)continue;
    const bx=u.hold.position.x,bz=u.hold.position.z,t=h2>1e-6?((bx-O.x)*D.x+(bz-O.z)*D.z)/h2:0;
    if(t>0){const px=O.x+D.x*t,pz=O.z+D.z*t,py=O.y+D.y*t;
      if(Math.hypot(px-bx,pz-bz)<.55&&py>-.2&&py<2.2){const is=ray.intersectObject(u.hold,true);
        for(const h of is){const o=h.object;if(!o.isMesh||o.userData&&o.userData.fx||!visUp(o,u.hold))continue;
          if(h.distance<hd){hd=h.distance;hit=p;}if(p.state==="seated"&&h.distance<hsd){hsd=h.distance;hitS=p;}break;}}}
    const sd=p.state==="seated",y0=sd?.5:.3,y1=sd?1.3:1.7;PK.a.set(bx,y0,bz).project(R.cam);PK.b.set(bx,y1,bz).project(R.cam);   // 화면에서 점과의 거리 (발목~머리 선분)
    if(PK.a.z<1&&PK.b.z<1){const d=segD((PK.a.x+1)/2*W,(1-PK.a.y)/2*H,(PK.b.x+1)/2*W,(1-PK.b.y)/2*H,W/2,H/2);if(d<nd){nd=d;near=p;}}}
  g.ctlPick=CTL.pickMode==="seated"&&hitS?hitS:hit||near||null;
}
function release(id,u){if(id===R.soOppId){soLayer(u.p3.root,false);R.soLay=false;}R.scene.remove(u.hold);(R.pool[u.key]||(R.pool[u.key]=[])).push(u);R.units.delete(id);}
function legs(p3,walk,amt){p3.legs[0].th.rotation.x=Math.sin(walk)*.5*amt;p3.legs[1].th.rotation.x=-Math.sin(walk)*.5*amt;
  p3.legs[0].shn.rotation.x=Math.max(0,-Math.sin(walk))*.5*amt;p3.legs[1].shn.rotation.x=Math.max(0,Math.sin(walk))*.5*amt;}
/* ---------- v1.5 01-4 눈치 순간 연출 (2026-12-14 플레이 의견: 어느 승객과 겨루는지 연출로 안 느껴진다) ----------
   바늘과 맞수의 몸을 묶는다(바늘이 왼쪽이면 막 움직이고, 초록에서 좌석 앞에서 몸을 돌리고, 끝에서 엉덩이가 닿는다. 그리기만, 실제 착석은 결과 뒤).
   맞수만 도드라지게: 화면을 어둡게 덮고 맞수·빈자리 빛·나만 그 위에 다시 그린다(가리는 승객 너머로도 보인다). 도입에 눈이 마주치고 성격이 몸짓으로,
   오른쪽에 맞수 얼굴 컷, 위아래 검은 띠. 결과에 맞수가 반응한다 */
const SO_HI=0xffb020;
function soLayer(root,on,both){root.traverse(o=>{if(on){o.layers.enable(1);if(both)o.layers.enable(2);}else{o.layers.disable(1);o.layers.disable(2);}});}
function soFxInit(){if(R.soFx)return;
  R.scene.traverse(o=>{if(o.isLight){o.layers.enable(1);o.layers.enable(2);}});
  const dim=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({color:0x080a0e,transparent:true,opacity:0,depthTest:false,depthWrite:false}));
  dim.position.set(0,0,-.2);dim.renderOrder=9999;dim.frustumCulled=false;dim.visible=false;if(!R.cam.parent)R.scene.add(R.cam);R.cam.add(dim);
  const gm=new THREE.MeshBasicMaterial({color:SO_HI,transparent:true,opacity:.5,depthWrite:false});
  const seatG=new THREE.Mesh(new THREE.BoxGeometry(.5,.06,.44),gm),ring=new THREE.Mesh(new THREE.RingGeometry(.27,.38,32),gm);ring.rotation.x=-Math.PI/2;
  for(const m of[seatG,ring]){m.layers.set(1);m.visible=false;m.frustumCulled=false;R.scene.add(m);}
  const pcam=new THREE.PerspectiveCamera(30,1.3,.05,30);pcam.layers.set(2);
  R.soFx={dim,seatG,ring,gm,pcam,col:new THREE.Color(),pbg:new THREE.Color("#2b3340")};}
const CT=()=>typeof CTL_ON!=="undefined"&&CTL_ON,CTred=()=>CT()&&CTL.camFx==="reduce";   // 조작 개선 시험 (index.html CTL, ?dev=1&ctl=1 또는 crush=1). 꺼져 있으면 아래 분기는 모두 건너뛴다
const angTo=(a,b)=>{let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d;};
const ynBobK=g=>{const b=typeof STICK_ON!=="undefined"&&STICK_ON&&g&&g.ynBob;if(!b)return null;const u=Math.min(1,b.t/STICK.ynBob),y=b.k==="y";   // v1.51 2026-12-24 07-33 끄덕·절레 몸짓의 지금 크기: 끄덕은 아래로 두 번(0~1), 절레는 좌우로 두 번(-1~1). 끝으로 갈수록 작아짐
  return {y,v:(y?Math.abs(Math.sin(u*Math.PI*2)):Math.sin(u*Math.PI*4))*(1-u)};};
function soPrep(g,P,dt,time){soFxInit();const F=R.soFx,so=g.so&&!P.seat?g.so:null;
  const L=g.soLast;if(L&&L!==R.soLastSeen){R.soLastSeen=L;R.soAfter={id:L.id,z:L.z,per:L.per,t0:time,vis:R.soVis&&R.soVis.id===L.id?R.soVis:null};}
  if(R.soAfter&&time-R.soAfter.t0>(CT()?Math.max(1.6,CTL.soBack+.1):1.6))R.soAfter=null;const A=R.soAfter;
  const id=so?so.opp.id:A?A.id:null;
  if(R.soOppId!==id){const old=R.soOppId!=null&&R.units.get(R.soOppId);if(old)soLayer(old.p3.root,false);R.soOppId=id;R.soLay=false;}
  if(id!=null&&!R.soLay){const u=R.units.get(id);if(u){soLayer(u.p3.root,true,true);R.soLay=true;}}
  R.soState=so?{so,u:soU(so),intro:so.stage!=="run",ph:soPhase(so),c:soC(so,soGreenW(g,so))}:null;   // intro: 바늘이 가기 전(도입·고르기·준비)
  const hiT=so?1:A?Math.max(0,1-(time-A.t0)/1.2):0;R.soHi=(R.soHi||0)+(hiT-(R.soHi||0))*Math.min(1,dt*(hiT>(R.soHi||0)?8:4));
  const sr=typeof staRed==="function"&&staRed(g);F.dim.material.opacity=sr?0:.62*R.soHi;F.dim.visible=!sr&&R.soHi>.01;   // v1.51 02 체력 표현: 25 아래 붉은 가장자리와 겹치면 붉은 쪽만
  
  const s=so?so.s:null;F.seatG.visible=!!s&&R.soHi>.05;F.ring.visible=F.seatG.visible;
  if(s){F.seatG.position.set(X(s.x),.5,Z(s.y));F.gm.opacity=(.35+.25*Math.sin(time*8))*R.soHi;}}
function soBody(p,p3,u,time,h,camX,camZ){   // 맞수의 몸: 바늘 진행에 맞춘 다가가기·돌기·앉으려 함, 도입의 눈 마주침과 성격 몸짓, 결과 반응
  const S=R.soState,A=R.soAfter,per=p.per,lookCam=()=>clamp(angTo(u.hold.rotation.y,Math.atan2(camX-u.hold.position.x,camZ-u.hold.position.z)),-1.3,1.3);
  if(S&&S.so.opp===p){const so=S.so,s=so.s,pn=S.ph.n,eye=!S.intro||pn>=2,it=!S.intro||pn>=3?1:pn===2?S.ph.f:0,uu=S.u,u0=so.u0;   // 도입 ①에는 아직 나를 보지 않고, ②에 눈이 마주친다
    const gc=S.c;let w=S.intro?0:clamp((uu-u0)/Math.max(.05,gc-.04-u0),0,1);if(per==="bold")w=Math.max(w,.14*it);   // 뻔뻔함: 도입에 먼저 한 발 내딛는다
    if(per==="shy"&&!S.intro)w*=1-.12*(.5+.5*Math.sin(time*7));else if(per==="shy"&&S.ph.choose)w=.06*(.5+.5*Math.sin(time*4.5));   // 고르는 동안 소심함은 다가갈 듯 말 듯 머뭇거린다                                      // 소심함: 머뭇거린다
    const turn=S.intro?0:clamp((uu-(gc-.08))/.16,0,1),sit=S.intro?0:clamp((uu-(gc+.12))/Math.max(.05,.88-gc),0,1),e=w*w*(3-2*w);
    const y0=visY(p.x,p.y);let gx=p.x+(s.fx-p.x)*e,gy=y0+(s.fy-y0)*e;gx+=(s.x-gx)*sit;gy+=(s.y-gy)*sit*.85;
    u.hold.position.set(X(gx),0,Z(gy));
    const dx=X(s.fx)-X(p.x),dz=Z(s.fy)-Z(y0),wy=Math.hypot(dx,dz)>.08?Math.atan2(dx,dz):u.hold.rotation.y,sy=s.side==="top"?0:Math.PI,ry=wy+angTo(wy,sy)*turn;
    u.hold.rotation.y=ry;u.ry=ry;
    if(!S.intro&&w>0&&w<1){legs(p3,time*(per==="tired"?15:11),.85);}
    if(sit>0){p3.root.position.y=lerp(.86*h,.46+.07*h,sit);for(const l of p3.legs){l.th.rotation.x=-Math.PI/2*sit;l.shn.rotation.x=Math.PI/2*sit;}p3.torso.rotation.x+=.3*Math.sin(Math.PI*Math.min(1,sit*1.2));}
    else if(!S.intro)p3.torso.rotation.x+=.14*w;
    const lc=lookCam();
    if(S.intro&&!eye){p3.neck.rotation.y=lc*.15;p3.neck.rotation.x=0;}
    else if(S.intro){p3.neck.rotation.y=per==="shy"&&it>.4?-Math.sign(lc||1)*.85:lc;p3.neck.rotation.x=per==="bold"?-.24:per==="shy"&&it>.4?.38:0;}   // 눈이 마주친다. 소심함은 곧 눈을 피한다
    else{p3.neck.rotation.y=turn>0?0:lc*.25;p3.neck.rotation.x=per==="bold"?-.15:0;}
    if(per==="kind"&&turn<.5&&eye)C.reach(p3.arms[1],V(.2,.24,.36));                                    // 양보형: 손바닥을 살짝 내보인다
    if(per==="tired"){p3.torso.rotation.x+=.22;p3.neck.rotation.x+=.22;}                              // 지침: 어깨가 처진 채
    R.soVis={id:p.id,x:u.hold.position.x,z:u.hold.position.z};return;}
  if(A&&A.id===p.id){const age=time-A.t0;
    if(A.vis&&age<.5){const k=age/.5,e=k*k*(3-2*k);u.hold.position.x=lerp(A.vis.x,u.hold.position.x,e);u.hold.position.z=lerp(A.vis.z,u.hold.position.z,e);}
    const lc=lookCam(),f=Math.max(0,1-age/1.4);
    if(A.z==="green"){if(A.per==="bold")p3.neck.rotation.y=-Math.sign(lc||1)*1.05*f;else if(A.per==="shy")p3.neck.rotation.x=.5*f;else p3.torso.rotation.x-=.16*f;}   // 깔끔: 멈칫하고 물러난다 (뻔뻔함은 고개를 홱, 소심함은 고개를 숙인다)
    else if(A.z==="early"||A.z==="late"){p3.root.rotation.z+=Math.sin(age*20)*.3*Math.exp(-age*3.5);if(age>.35)p3.neck.rotation.y=lc*f;}   // 밀치고 앉음: 휘청하고 나를 쳐다본다
    else if(A.z==="miss"||A.z==="tooEarly"||A.z==="hesi"){if(age>.2)p3.neck.rotation.y=lc*f;}                                                       // 놓침·너무 이름: 앉으며 나를 힐끗
    else if(A.z==="back")p3.neck.rotation.x+=.3*Math.max(0,1-age/.6);}}
function soMe(g,P,dt,time){   // 내 몸: 같은 박자로 좌석 쪽으로 기운다. 너무 일렀으면 튕겨 나온다
  const S=R.soState,me=R.me,A=R.soAfter;if(P.seat||!me.hold.visible)return;
  const s=S?S.so.s:A&&R.soSeat;if(s){const lean=S?(S.intro?0:clamp((S.u-S.so.u0)/Math.max(.05,S.c-S.so.u0),0,1)):0,sy=Math.atan2(X(s.fx)-me.hold.position.x,Z(s.fy)-me.hold.position.z);
    me.hold.rotation.y+=angTo(me.hold.rotation.y,sy)*.75*R.soK;me.p3.torso.rotation.x+=.3*lean;}   // 결과 반응 동안에도 좌석 쪽을 본다
  if(A&&A.z==="tooEarly"){const age=time-A.t0;if(age<.6){const k=Math.sin(Math.min(1,age/.6)*Math.PI)*.28,ry=me.hold.rotation.y;me.hold.position.x-=Math.sin(ry)*k;me.hold.position.z-=Math.cos(ry)*k;me.p3.torso.rotation.x-=.25*k/.28;}}}
function syncPerson(p,dt,time,camX,camZ,fx,fz){
  const u=unitFor(p),p3=u.p3,T=u.T,h=(p3.o.h||1)*(p.kid?.64:1);   // 현장학습 어린이는 작게 (2026-12-04)
  if(u.flrZ)u.flrZ.visible=!!p.flrL;   // v1.51 시험판 4차: 바닥에 누운 승객의 "z" (일어나면 없앰)
  if(p.dust){u.hold.visible=false;u.lx=p.x;u.ly=p.y;return;}   // v1.51 시험판 6차: 다투는 둘은 먼지구름 안 (구름만 그린다)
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
    if(CT()&&p.ctlLookT>0&&typeof G!=="undefined"&&G){const P=G.pl,w=Math.sin(clamp(p.ctlLookT/CTL.noticeLook,0,1)*Math.PI),lc=clamp(angTo(u.hold.rotation.y,Math.atan2(X(P.x)-u.hold.position.x,Z(P.y)-u.hold.position.z)),-1.2,1.2);   // 조작 개선 시험 01-3: 알아챈 승객이 고개를 돌려 나를 한 번 본다
      p3.neck.rotation.y=p3.neck.rotation.y*(1-w)+lc*w;p3.neck.rotation.x*=1-w;}
    if(p.lie&&hn.stage<1){   // v1.51 특수 승객 시험판 3차: 좌석 세 칸에 누워 폰을 본다 (새 모델 없이 몸을 눕힘. 내릴 낌새가 보이면 일어나 앉는다)
      C.setSit(p3,false);T.stand(p3,time);for(const l of p3.legs)l.th.rotation.z=0;
      const lx=(p.lie.dir||1)*(s.side==="top"?1:-1);p3.root.rotation.set(0,0,lx*Math.PI/2);p3.root.position.set(0,.58,-.06);   // 발이 발치 칸 쪽
      const ap=u.ap||(u.ap=actProps(u,p3));for(const n in ap)ap[n].visible=false;if(u.hid)for(const m of u.hid)m.visible=false;u.actOn=true;u.actK=null;   // 2026-12-28 actK도 비워 다음 actSync가 행동 소품을 다시 정하게 (같은 프레임 앞의 actSync가 u.hid를 비웠는데 actOn만 켜 두면 "u.hid is not iterable")
      PUT(ap.phone,[0,.42,.3],[-.3,0,0]);C.reach(p3.arms[1],V(.06,.36,.28));C.reach(p3.arms[-1],V(-.06,.36,.28));p3.neck.rotation.set(.25,0,0);}
    if(p.slide&&p.slide.occ&&p.slide.occ!=="player"&&hn.stage<1&&hint(p.slide.occ).stage>=.5){const w=Math.pow(Math.max(0,Math.sin(time*1.6+p.ph)),3);p3.neck.rotation.y+=Math.sign(p.slide.x-s.x)*(s.side==="top"?1:-1)*.75*w;}   // v1.5 01-6: 끝자리로 옮겨 앉을 승객은 끝자리 쪽을 흘끗 본다
    u.lx=p.x;u.ly=p.y;if(u.gh>0){u.gh=0;ghost(u,0);}
  }else if(p.flrL){   // v1.51 특수 승객 시험판 4차: 통로 바닥에 누운 승객 (새 모델 없이 몸을 눕힘. 3차 좌석에 누운 승객과 같은 방식, 몸은 통로를 따라)
    u.hold.position.set(X(p.x),0,Z(visY(p.x,p.y)));u.hold.rotation.y=0;u.ry=0;u.hold.visible=true;actOff(u);
    C.setSit(p3,false);T.stand(p3,time);for(const l of p3.legs)l.th.rotation.z=0;
    p3.root.rotation.set(0,0,(p.flrL.dir||1)*Math.PI/2);p3.root.position.set(0,.15,0);p3.eyes("closed");p3.torso.rotation.z=0;
    {const F=typeof G!=="undefined"&&G&&G.flr,c=F&&F.p===p&&F.cr;if(c&&c.ph&&c.ph!=="q"){const k=c.ph==="y"?1-c.pt/Math.max(.01,STICK.fwY):1-c.pt/Math.max(.01,STICK.fwR);   // v1.51 2026-12-24 07-19 걷다 멈추기: 뒤척이는 몸짓. 노랑은 몸을 움찔거리고, 빨강은 몸통 쪽으로 돌아누웠다가 돌아온다 (몸이 누운 길을 축으로)
      if(c.ph==="y"){p3.root.rotation.x=Math.sin(time*22)*.07*k;C.reach(p3.arms[1],V(.22,.3+.07*Math.sin(time*22),.14));}
      else{const sn=Math.sin(clamp(k,0,1)*Math.PI);p3.root.rotation.x=.75*sn;p3.root.position.y+=.06*sn;for(const l of p3.legs)l.th.rotation.x=-.7*sn;C.reach(p3.arms[1],V(.24-.34*sn,.3+.28*sn,.14+.2*sn));C.reach(p3.arms[-1],V(-.22,.24+.12*sn,.16));}}}
    if(!u.flrZ){u.flrZ=new THREE.Sprite(new THREE.SpriteMaterial({map:C.canvasTex(160,160,x=>{x.fillStyle=C.INK;x.strokeStyle="#fff";x.lineJoin="round";for(const [f,zx,zy,lw] of[[86,18,140,12],[60,76,84,10],[42,116,42,8]]){x.font="700 "+f+"px Gaegu";x.lineWidth=lw;x.strokeText("z",zx,zy);x.fillText("z",zx,zy);}}),transparent:true,depthWrite:false,depthTest:false}));u.flrZ.scale.set(.6,.6,1);u.flrZ.renderOrder=5;u.hold.add(u.flrZ);}   // 조는 승객과 같은 "z"에 흰 테두리. 사람들에 가려도 보이게 그린다 (멀리서도 찾는다)
    u.flrZ.position.set(-(p.flrL.dir||1)*.55,STICK.flrZH+Math.sin(time*2+(p.ph||0))*.04,0);
    {const F=typeof G!=="undefined"&&G&&G.flr,Pl=G&&G.pl;u.flrZ.material.opacity=F&&F.p===p&&Pl&&!Pl.seat?clamp((flrSeg(F,Pl.x,Pl.y).d-STICK.flrHintR)/40,0,1):1;}   // 가까이(안내 "E 깨우기 · W 넘기"가 뜨는 70px 안)에서는 걷힌다: 앞사람 얼굴에 겹쳐 보이지 않게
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
    if(p.showO&&u.spd>.05){legs(p3,u.walk,Math.min(1.7,u.spd*1.6));p3.torso.rotation.x-=.08;p3.neck.rotation.x-=.12;}   // v1.51 시험판 5차 구경거리 승객: 당당한 걸음 (다리를 크게, 가슴을 펴고)
    if(p.flrLeg>0){legs(p3,u.walk,1.6);p3.root.position.y+=.04;}   // v1.51 시험판 4차: 바닥에 누운 승객을 넘으며 다리를 높이 든다
    if(lean)p3.torso.rotation.x+=.2*lean;
    {const k=typeof fcPose==="function"?fcPose(p):0;u.fcL=(u.fcL||0)+(k-(u.fcL||0))*Math.min(1,dt*10);if(u.fcL>.005){const e=u.fcL*u.fcL*(3-2*u.fcL);p3.torso.rotation.x+=.72*e;p3.neck.rotation.x-=.22*e;p3.root.position.y-=.03*e;}}   // v1.51 09-9 자는 척의 신호: 어르신이 허리를 숙여 얼굴을 들이민다
    u.yk=p.yieldT>0?Math.min(1,(u.yk||0)+dt*6):Math.max(0,(u.yk||0)-dt*4);if(u.yk)p3.torso.rotation.x+=(p.slot?.24:.1)*u.yk;   // 잠시만요: 손잡이 잡은 사람은 좌석 쪽으로 상체를 젖히고, 비켜 선 사람은 살짝 숙인다 (2026-12-01)
    // 손잡이 잡은 승객 (2026-11-30): 좌석 앞에 선 승객은 그 좌석 위 고리를 잡는다(한 손이 비는 차림만, 80%). 내릴 준비(p.prep)나 두리번(p.fk) 중에는 손을 놓는다.
    // 2026-12-01 개편: 몸은 옮기지 않는다(옆으로 미끄러지듯 움직였다). 몸을 잡는 손 반대쪽으로 조금 기울이고, 손은 잡는 쪽 어깨 앞 위로 뻗어 고리를 통로 쪽으로 당겨 잡는다.
    // 좌석 앞 제자리(8px 안)에 있을 때만 잡고, 끈은 1.25배까지만 늘어난다(strapAim)
    // 2026-12-04 플레이 의견(다른 승객은 손잡이를 안 잡는다): 좌석 앞자리를 차지하지 않은 승객도 손잡이 줄 아래에 멈춰 서 있으면 가장 가까운 빈 고리를 잡는다(80%)
    {const ha=holdArmOf(p),still=ha&&p.state==="standing"&&!p.prep&&!(p.fk>0)&&p.delay==null&&u.spd<.15&&u.lod<2&&R.soOppId!==p.id;let rg=null;
      if(still&&R.g&&R.g.ringBy){const ri=R.g.ringBy.indexOf(p);if(ri>=0)rg=R.rings[ri];}   // 어느 고리를 쥘지는 규칙(index.html ringsTick)이 정한다 (2026-12-07)
      p3.torso.rotation.z=0;
      if(rg&&rg.held!==R.frame&&rg!==R.me.ring){p3.torso.rotation.z=ha*.08;u.hold.updateMatrixWorld(true);
        const tg=p3.torso.worldToLocal(V(rg.home.x,rg.home.y-RR-.02,rg.home.z));tg.x=ha>0?Math.max(tg.x,.17):Math.min(tg.x,-.17);tg.z=Math.max(tg.z,.2);
        const arm=p3.arms[ha],dl=tg.clone().sub(arm.S),L=Math.min(dl.length(),arm.a+arm.b),hand=p3.torso.localToWorld(arm.S.clone().addScaledVector(dl.normalize(),L));
        const aim=strapAim(rg,hand);if(aim.distanceTo(hand)<.12){C.reach(arm,p3.torso.worldToLocal(aim.clone()));pullStrap(rg,aim);rg.held=R.frame;}else p3.torso.rotation.z=0;}}
  }
  if(p.state==="standing"&&!p.chair&&!p.sp&&!p.flrL)standCue(p,p3,u,time);
  if(p.dzStand&&p.state==="standing"&&!p.chair&&!p.sp&&!p.flrL&&!p.prep&&!(p.fk>0)&&!((p.aimK||0)>.2)&&p.delay==null&&u.spd<.15){   // v1.51 03-4 저녁 칸: 서서 조는 사람 (index.html p.dzStand). 고개가 천천히 떨어졌다 들린다
    const c=((time+p.ph*3)*.22)%1,dn=c<.8?sm(c/.8):1-sm((c-.8)/.12);p3.neck.rotation.x+=.12+.5*dn;p3.torso.rotation.x+=.05*dn;p3.eyes("closed");}
  if(typeof STICK_ON!=="undefined"&&STICK_ON&&typeof G!=="undefined"&&G&&!p.flrL&&u.hold.visible){   // v1.51 시험판 5차: 큰 소리 승객은 들여다보는 얼굴 쪽으로, 다른 승객은 구경거리 승객 쪽으로 고개를 돌린다
    const L=p.loud?p.loudLook:G.showLook&&G.showLook.p!==p?G.showLook:null;
    if(L){const ta=Math.atan2(X(L.x)-u.hold.position.x,Z(visY(L.x,L.y))-u.hold.position.z);p3.neck.rotation.y=clamp(angTo(u.hold.rotation.y,ta),-1.2,1.2);}}else if(p.state!=="seated")for(const l of p3.legs)l.th.rotation.z=0;   // v1.5 01-2·01-3
  if(typeof STA_ON!=="undefined"&&STA_ON&&typeof G!=="undefined"&&G&&u.hold.visible&&(p.staGl>0||G.staDown&&G.staDown.q===p)){const P=G.pl,ta=Math.atan2(X(P.x)-u.hold.position.x,Z(visY(P.x,P.y))-u.hold.position.z),dn=G.staDown&&G.staDown.q===p,f=dn?Math.min(1,G.staDown.t/.25):Math.min(1,Math.min(p.staGl,STA.nuGlT-p.staGl)/.2),da=clamp(angTo(u.hold.rotation.y,ta),-1.3,1.3);   // v1.51 02-8 흘끗 돌아봄(고개만, 잠깐), 02-6 "괜찮으세요?" 하며 돌아봄
    p3.neck.rotation.y=da*f;if(dn)p3.torso.rotation.y+=da*.35*f;}
  // 특수 승객 (06): 백팩은 큰 배낭, 넓게 앉기는 옆자리에 올려 둔 짐
  if(p.sp==="backpack"&&!u.bigpack){const bg=new THREE.Group();bg.add(C.box(.46,.54,.24,"#e8843c"));const pk=C.box(.3,.2,.07,"#c9661f");pk.position.set(0,-.1,-.14);bg.add(pk);
    bg.position.set(0,.22,-.27);p3.torso.add(bg);u.bigpack=bg;bg.traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2)u.outl.push(o);else if(!u.mats.includes(o.material))u.mats.push(o.material);});}
  if(u.bigpack){u.bigpack.visible=p.sp==="backpack";
    if(u.bigpack.visible){u.bigpack.position.z=p.bpFront?.27:-.27;if(p.bpWarn)p3.root.rotation.y+=Math.sin(time*26)*.14;}}   // 돌기 직전에 어깨를 들썩인다
  if(p.sp==="drunk"){const th=u.hold.rotation.y,tilt=(dir,k)=>{p3.root.rotation.z+=-dir*k*Math.cos(th);p3.root.rotation.x+=dir*k*Math.sin(th);};   // 취객 (06): 월드 x 방향으로 몸을 기울인다
    if(p.state==="seated"){const c=((time+p.ph*3)%4.5)/4.5,k=c<.3?0:c<.6?(c-.3)/.3:c<.85?1:1-(c-.85)/.15;tilt(p.dzDir||1,.36*k);p3.neck.rotation.x+=.35*k;p3.eyes(k>.4?"closed":p3.o.eyes||"open");}   // C. 꾸벅꾸벅 졸다 옆자리로 기운다
    else if(p.state==="standing"){tilt(1,Math.sin(time*2.6+p.ph)*.13);if(p.lurch>0)tilt(p.ldir,.32*Math.min(1,p.lurch/.2));if(p.drWarn)p3.root.rotation.y+=Math.sin(time*26)*.14;
      if(p.vomW){tilt(1,Math.sin(time*7+p.ph)*.24);p3.root.rotation.y+=Math.sin(time*5.3+p.ph)*.18;p3.torso.rotation.x+=.3;p3.neck.rotation.x+=.15;C.reach(p3.arms[1],V(.05,.5,.2));C.reach(p3.arms[-1],V(-.1,.08,.22));}}}   // 4차 토하는 예고: 입을 막고 비틀거린다   // A. 비틀거림, D. 쏠리기 직전 들썩임과 쏠림
  // 2026-12-04 특수 승객 2차: 통로 판매원은 물건을 담은 판을 두 손으로 앞에 든다
  if(p.sp==="vendor"&&!u.tray){const tg=new THREE.Group();tg.add(C.box(.5,.05,.3,"#c9a26b"));
    [["#e5484d",-.15],["#3f63a0",0],["#f2b705",.15]].forEach(([c,x])=>{const b=C.box(.11,.08,.16,c);b.position.set(x,.065,0);tg.add(b);});
    tg.position.set(0,.06,.36);p3.torso.add(tg);u.tray=tg;tg.traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2)u.outl.push(o);else if(!u.mats.includes(o.material))u.mats.push(o.material);});}
  if(u.tray){u.tray.visible=p.sp==="vendor";if(u.tray.visible){C.reach(p3.arms[1],V(.2,.12,.33));C.reach(p3.arms[-1],V(-.2,.12,.33));p3.neck.rotation.set(.05,Math.sin(time*1.1+p.ph)*.35,0);}}
  if(p3.prop.cup)p3.prop.cup.visible=p.sp!=="vendor";
  // v1.51 특수 승객 시험판 (05-16): 가방 던지는 승객은 새 모델 없이 큰 가방만 든다. 예고 때는 가슴 앞으로 고쳐 쥐고 흔든다
  if(p.thrBag&&!u.thb){const tb=new THREE.Group();tb.add(C.box(.5,.3,.26,"#5b4a8a"));const hd=C.box(.22,.05,.04,"#2b2540");hd.position.set(0,.18,0);tb.add(hd);p3.torso.add(tb);u.thb=tb;
    tb.traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2)u.outl.push(o);else if(!u.mats.includes(o.material))u.mats.push(o.material);});}
  if(u.thb){const on=!!(p.thrBag&&p.thrHold&&p.state!=="seated");u.thb.visible=on;
    if(on){const w=!!p.thrWarn;u.thb.position.set(w?.12:.3,w?-.02:-.42,w?.28:.04);u.thb.rotation.set(0,w?.4:0,w?Math.sin(time*10)*.12:0);
      C.reach(p3.arms[1],V(w?.2:.3,w?.17:-.22,w?.26:.04));if(w)C.reach(p3.arms[-1],V(.02,.17,.28));}}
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
  if(typeof STICK_ON!=="undefined"&&STICK_ON)s6Pose(p,p3,u,time);   // v1.51 2026-12-21 남은 여섯 (다른 몸짓 뒤에)
  if(p.sp==="sprawl"&&p.state==="seated"&&p.spv==="legs"){p3.legs[0].th.rotation.z=-.42;p3.legs[1].th.rotation.z=.42;}   // v1.5 02-3: 넓게 앉기의 겉모습 변형(다리를 벌려 옆자리를 좁힌다)
  if(R.soOppId===p.id)soBody(p,p3,u,time,h,camX,camZ);   // v1.5 01-4 눈치 순간의 맞수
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
window.makeMeLook=makeMeLook;   // v1.51 10 minigames.js: 새 놀이 그림의 내 모습 (고른 캐릭터의 차림)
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
  if(R.me.charK!==profile.char){const me=R.me;R.me.charK=profile.char;if(me.p3){me.hold.remove(me.p3.root);}me.p3=makeMe();me.hold.add(me.p3.root);me.mats=null;me.bag=null;me.bagK=null;me.phone=null;me.stM=null;me.stK=null;}   // 캐릭터가 바뀌면 다시 만든다
  const P=g.pl,me=R.me,p3=me.p3;p3.root.rotation.set(0,0,0);p3.torso.rotation.set(0,0,0);
  const fcS=typeof fcVis==="function"&&fcVis(g),fcK=fcS?g.fc.k:null;if(R.fcTis)R.fcTis.visible=false;   // v1.51 09 미니게임 장면: 앉아 있어도 내 몸을 그린다
  if(P.seat&&fcS){fcMeSit(g,P,me,p3,time,dt);me.lx=P.x;me.ly=P.y;return;}
  if(me.fcEye){me.fcEye=0;me.fcSh=0;p3.eyes(p3.o.eyes||"open");}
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
  {const it=typeof stopHand==="function"?stopHand(g):null;   // v1.51 05-7 들렀다 가기: 왼손에 든 짐 (서류 가방 자리. 서류 가방도 들었으면 그 앞쪽에). 앉으면 1인칭이라 그리지 않음
   if(me.stK!==it){if(me.stM)me.stM.parent.remove(me.stM);me.stM=null;me.stK=it;
     if(it){const g3=new THREE.Group(),add=(w,h,d,c,x,y,z)=>{const m=C.box(w,h,d,c);m.position.set(x||0,y||0,z||0);g3.add(m);return m;};
       if(it==="shop"){add(.1,.22,.3,"#e8d39a");add(.012,.12,.012,"#8a6a3a",0,.16,-.06);add(.012,.12,.012,"#8a6a3a",0,.16,.06);add(.03,.17,.03,"#5aa04a",.01,.17,.09);add(.05,.07,.06,"#f4f1e8",-.01,.13,-.07);}   // 장바구니: 손잡이, 위로 대파와 우유갑
       else if(it==="pharm"){add(.06,.2,.16,"#f6f6f2");add(.066,.07,.022,"#2e9e58",0,.02,0);add(.066,.022,.07,"#2e9e58",0,.02,0);add(.01,.06,.01,"#c9c9c0",0,.13,0);}   // 약봉투: 흰 봉투에 초록 십자
       else{add(.2,.2,.26,"#b98a55");add(.206,.03,.266,"#e2cf9e");}   // 택배 상자: 가운데 테이프 한 줄
       p3.torso.add(g3);me.stM=g3;me.mats=null;}}
   if(me.stM)me.stM.position.set(me.stK==="parcel"?.33:.3,-.6,me.bagK==="brief"?.26:0);}
  {const mk=typeof myHand==="function"?myHand(g):null,cr=mk==="env"?Math.min(6,(g.bumps|0)>>1):0,key=mk?mk+cr:null;   // v1.51 05-9 나의 오늘의 사정: 발표 날의 자료 봉투(왼손, 서류 가방 자리. 부딪힐 때마다 조금씩 구겨짐), 케이크 상자(두 손으로 몸 앞에)
   if(me.myK!==key){if(me.myM)me.myM.parent.remove(me.myM);me.myM=null;me.myK=key;
     if(mk){const g3=new THREE.Group(),add=(w,h,d,c,x,y,z,rx,rz)=>{const m=C.box(w,h,d,c);m.position.set(x||0,y||0,z||0);m.rotation.set(rx||0,0,rz||0);g3.add(m);return m;};
       if(mk==="env"){const t=cr/6;add(.018,.33,.24,t>.5?"#b58b56":"#c9a26b",0,0,0,t*.18,0);add(.02,.07,.24,"#b08a58",0,.13,0);   // 누런 서류 봉투와 덮개
         for(let i=0;i<cr;i++)add(.022,.012,.2-.02*(i%3),"#7d5d36",0,-.12+i*.045,(i%2?.02:-.02),0,(i%2?.35:-.3));}   // 구겨진 자국: 두 번 부딪힐 때마다 한 단계, 열두 번에 여섯 단계 다 (v1.51 11-29, 발표 결과 0~4 성공 · 5~11 아무 일 없음 · 12부터 구겨진 자료와 맞춤. 전에는 한 번에 한 단계)
       else{add(.3,.17,.28,"#fbf6ee");add(.302,.03,.282,"#e58aa0",0,.03,0);add(.012,.172,.282,"#e58aa0");add(.08,.05,.03,"#e58aa0",0,.1,0);}   // 흰 케이크 상자, 분홍 끈과 매듭
       p3.torso.add(g3);me.myM=g3;me.mats=null;}}
   if(me.myM){if(me.myK.startsWith("env"))me.myM.position.set(.3,-.58,me.bagK==="brief"||me.stK?(me.stK?.5:.26):0);else me.myM.position.set(0,-.12,.33);}}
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
  if(typeof myHand==="function"&&myHand(g)==="cake"){C.reach(p3.arms[1],V(.15,-.1,.27));C.reach(p3.arms[-1],V(-.15,-.1,.27));}   // v1.51 05-9 케이크 상자: 두 손으로 몸 앞에 (손잡이·휴대폰·커피는 index.html handRule이 막음)
  // 손잡이 잡기 (2026-11-30 개편): 좌석 앞에서는 가장 가까운 고리를 잡는다(고리는 좌석 수만큼이고 다른 승객은 고리를 쥐지 않으므로 늘 빈 고리를 잡는다).
  // 손은 고리 아래쪽을 쥐고, 고리는 손에 붙은 채 끈째 손 쪽으로 기울거나 조금 당겨진다. 문 옆에서는 기둥을 잡는다. 휴대용 손잡이만 주황 고리를 따로 그린다
  // 잡는 손 (2026-12-01 플레이 의견: 가방을 든 손으로 손잡이를 잡음). 모델의 +x 팔(arms[1])이 왼팔, -x 팔(arms[-1])이 오른팔이다.
  // 가방(크로스백·에코백·서류 가방)은 모두 왼쪽(+x)에 있으므로 가방을 챙긴 날은 오른손으로 잡는다. 가방이 없으면 왼손(카메라가 오른쪽 어깨 너머라 시야를 덜 가린다).
  // 오른손에 휴대폰을 들었으면 왼손으로 잡고, 서류 가방은 발치에 내려 둔다. 기둥은 몸의 왼쪽에 있으면 왼손, 오른쪽이면 오른손
  // 손 두 개 규칙 (20, 2026-12-01 결정): 손을 바꿔 잡지 않는다. 손잡이는 잡은 손 그대로(me.hoHa), 휴대폰·커피는 꺼낼 때 빈 손에 쥐고 넣을 때까지 그 손(me.phHa).
  // 차림마다 먼저 쓰는 손: 가방이 왼쪽에 있으면(크로스백·에코백) 손잡이는 오른손·휴대폰은 왼손, 가방이 없거나 백팩이면 손잡이는 왼손·휴대폰은 오른손.
  // 서류 가방은 왼손을 늘 차지하고 내려놓지 않는다: 손잡이도 휴대폰도 오른손뿐이라 둘 중 하나만 된다 (어느 쪽을 끌지는 index.html handRule)
  const stK=typeof stopHand==="function"?stopHand(g):null,myK=typeof myHand==="function"?myHand(g):null;   // v1.51 05-7 들렀다 가기의 짐: 서류 가방처럼 왼손을 늘 차지한다. 05-9 발표 날의 자료 봉투도
  let ha=1,brief=me.bagK==="brief"||!!stK||myK==="env",sideBag=["cross","eco","brief"].includes(me.bagK);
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
    if(pole){me.hold.updateMatrixWorld(true);const lx=p3.torso.worldToLocal(world.clone()).x;ha=me.hoHa||first||(car?1:lx<0?-1:1);}   // 기둥: 가까운 쪽 손(다른 것을 쥔 손은 빼고). 한번 잡으면 놓을 때까지 그 손. 2026-12-14 오류 수정: 캐리어를 끄는 날은 왼손부터 (오른손은 캐리어)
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
    {const h={L:stK||(myK==="env"?"env":null)||(brief?"brief":null),R:null},nm=a=>a>0?"L":"R";if(myK==="cake")h.L=h.R="cake";if(on)h[nm(ha)]=P.grip?"grip":pole?"pole":"ring";if(pa&&!(on&&pa===ha))h[nm(pa)]=P.sip>0?"cup":"phone";if(car&&!h.R)h.R="carrier";P.hands=h;}}   // HUD 손 아이콘 (20). 서류 가방은 늘 왼손에 든 채 (전에는 발치에 내려놓았다)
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
  if(ct&&k>.05)p3.root.position.y+=Math.abs(Math.sin(me.walk))*.011*ct*k;
  {const fo=typeof STICK_ON!=="undefined"&&STICK_ON&&g.flr&&g.flr.cr;if(fo&&fo.c>0){const f=Math.min(1,fo.c),sn=Math.sin(f*Math.PI);p3.root.position.y+=.12*sn;legs(p3,f*Math.PI*4,1.8);p3.torso.rotation.x+=.12*sn;}}   // v1.51 시험판 4차: 조심히 넘을 때 다리를 크게 들며 살짝 떠오른다. 2026-12-24 07-19 걷다 멈추기: 걸은 만큼(파란 줄) 다리가 움직이고 멈추면 그 자세로 선다   // 루틴 콤보 (12의 4장): 콤보가 높을수록 걸음이 가볍다 (통통 튀는 걸음, 연출만)
  if(typeof STICK_ON!=="undefined"&&STICK_ON&&g.bpDk&&g.bpDk.v>.001){const v=g.bpDk.v,e=v*v*(3-2*v);   // v1.51 2026-12-24 백팩 "숙여서 피하기": Space를 누르고 있는 동안 무릎을 굽히고 상체와 고개를 숙인다 (내 몸만. 카메라는 움직이지 않음, 피드백 1)
    for(const l of p3.legs){l.th.rotation.x-=.7*e;l.shn.rotation.x+=1.25*e;}p3.root.position.y-=.17*e;p3.torso.rotation.x+=.62*e;p3.neck.rotation.x+=.3*e;}
  {const k=ynBobK(g);if(k)p3.neck.rotation[k.y?"x":"y"]+=STICK.ynHead*k.v;}   // v1.51 2026-12-24 07-33 큰 소리 승객 "네, 아니요": A 끄덕(고개를 아래로 두 번)·D 절레절레(좌우로 두 번), 0.55초 (내 몸만. 1인칭은 아래 카메라)
  if(typeof STA_ON!=="undefined"&&STA_ON){const v=g.stamina,w=v<25&&k<.12?1:0;me.staK=(me.staK||0)+(w-(me.staK||0))*Math.min(1,dt*4);const q=me.staK;   // v1.51 02 체력 표현: 25 아래 멈춰 서면 무릎을 짚음(손잡이를 잡고 있으면 팔에 매달린 자세), 10 아래 휘청임 (그림만, 앉으면 풀림)
    if(q>.01){if(on){p3.torso.rotation.x+=.22*q;p3.neck.rotation.x+=.3*q;p3.root.position.y-=.06*q;}
      else{p3.torso.rotation.x+=.7*q;p3.neck.rotation.x-=.3*q;p3.root.position.y-=.1*q;for(const sd of[1,-1])C.reach(p3.arms[sd],V(sd*.17,lerp(-.04,-.5,q),lerp(.04,.32,q)));}}
    if(v<10&&!g.staDown){const sw=Math.sin(time*2.6)*.07+Math.sin(time*4.1)*.03,th=me.hold.rotation.y;p3.root.rotation.z+=sw;me.hold.position.x+=Math.cos(th)*sw*.9;me.hold.position.z-=Math.sin(th)*sw*.9;}
    const D=g.staDown;if(D&&!P.seat){const c=Math.min(1,D.t/STA.downKnee),e=1-Math.pow(1-c,3);   // v1.51 02-6 탈락하는 순간: 무릎이 꺾여 주저앉음 (그 뒤 그대로)
      for(const l of p3.legs){l.th.rotation.x=-1.35*e;l.shn.rotation.x=2.3*e;}p3.root.position.y-=.5*e;p3.torso.rotation.x+=.35*e;p3.neck.rotation.x+=.45*e;for(const sd of[1,-1])C.reach(p3.arms[sd],V(sd*.2,lerp(-.2,-.32,e),lerp(.1,.24,e)));}}
  if(fcK==="wipe")fcMeWipe(g,P,me,p3,time);   // v1.51 09-6 닦기: 숙여서 문지르는 몸짓 (장면 동안)
}
/* ---------- v1.51 09 미니게임 장면 (index.html FC): 옆에서 본 나와 상대. 카메라는 장면마다 한 번 정하고 장면 동안 움직이지 않는다 ---------- */
let FCP=null;
const fcParts=()=>{if(FCP)return FCP;FCP=[];for(const c of SEAT_SECS)for(const side of[-1,1])for(const ex of[-1,1])FCP.push({x:X(c.x+c.w/2)+ex*(c.w*S/2+.02),z:side*(HW-27*S)});return FCP;};   // 좌석 구간 끝의 칸막이 (높이 .26~.98m, 앞뒤 .62m. init과 같은 자리)
function seg3(c,t,px,py,pz){const vx=t[0]-c.x,vy=t[1]-c.y,vz=t[2]-c.z,L=vx*vx+vy*vy+vz*vz||1,u=clamp(((px-c.x)*vx+(py-c.y)*vy+(pz-c.z)*vz)/L,0,1);return Math.hypot(c.x+vx*u-px,c.y+vy*u-py,c.z+vz*u-pz);}
const fcRay=new THREE.Raycaster();
function fcOcc(c,t,objs){const o=V(c.x,c.y,c.z),d=V(t[0]-c.x,t[1]-c.y,t[2]-c.z),L=d.length();d.normalize();fcRay.set(o,d);fcRay.camera=R.cam;fcRay.near=0;fcRay.far=Math.max(.1,L-.14);return fcRay.intersectObjects(objs,true).some(h=>visUp(h.object,null));}   // c에서 t까지 앉은 승객의 몸이 가리나 (실제 모양으로)
function fcCam(g){const F=g.fc,pr=typeof fcPair==="function"?fcPair(g):null;if(!F||!pr)return null;if(R.fcC&&R.fcC.id===F.id)return R.fcC;   // 통로 가운데 쪽에서 두 사람을 비스듬히 (시안: 시야 37~44도, 거리 2.6~3.1m, 높이 1.4~1.6m, 보는 높이 약 1m)
  const A={x:X(pr.a.x),z:Z(pr.a.y)},B={x:X(pr.b.x),z:Z(pr.b.y)},M={x:(A.x+B.x)/2,z:(A.z+B.z)/2},wz=Math.sign(Z(pr.seat.y))||1,cy=pr.cy||1.5,ty=pr.look||1;   // wz: 그 좌석의 벽 쪽
  const T=[[A.x,pr.a.h1,A.z],[A.x,(pr.a.h0+pr.a.h1)/2,A.z],[B.x,pr.b.h1,B.z],[B.x,(pr.b.h0+pr.b.h1)/2,B.z]],PT=fcParts(),SO=[];T[2].st=T[3].st=1;   // 보여야 할 곳: 두 사람의 머리와 몸 (st: 상대 쪽)
  for(const p of g.ps){if(p.state!=="seated"||p===pr.p)continue;const u=R.units.get(p.id);if(u&&u.hold.visible){u.hold.updateMatrixWorld(true);SO.push(u.hold);}}
  let best=null;
  for(const sx of[1,-1])for(const an of pr.ans||[.7,.56,.84])for(const d of[2.85,2.6,3.1]){   // 좌우 두 쪽 × 비스듬한 정도 × 거리: 기둥·칸막이·앉은 승객이 덜 가리는 것 (벽 밖은 안 됨)
    const c={x:M.x+sx*Math.cos(an)*d,y:cy,z:M.z-wz*Math.sin(an)*d};let pen=Math.abs(an-(pr.ans?pr.ans[0]:.7))*2+Math.abs(d-2.85)+(sx<0?.01:0);
    if(Math.abs(c.x)>HL-.45)pen+=60;if(Math.abs(c.z)>HW-.4)pen+=60;
    for(const s of g.seats)if(s.occ&&s.occ!=="player"&&s!==pr.seat&&Math.hypot(X(s.x)-c.x,Z(s.y)-c.z)<1.7)pen+=.5;   // 카메라 바로 옆에 앉은 승객이 화면을 크게 차지하지 않게
    for(const t of T){
      for(const q of R.poles)if(segD(c.x,c.z,t[0],t[2],q.position.x,q.position.z)<.16)pen+=5;   // 문 옆 기둥
      for(const e of PT){const u=(e.x-c.x)/((t[0]-c.x)||1e-6);if(u<=0||u>=1)continue;const zl=c.z+u*(t[2]-c.z),yl=c.y+u*(t[1]-c.y);if(Math.abs(zl-e.z)<.33&&yl<1.02)pen+=3;}   // 칸막이
      if(fcOcc(c,t,SO))pen+=2;   // 앉은 승객의 몸
      if(t.st&&pr.k==="wipe")for(const [k,hy] of[[0,.85],[.33,.95],[.55,.75]])if(seg3(c,t,A.x+(B.x-A.x)*k,hy,A.z+(B.z-A.z)*k)<.22)pen+=2;}   // 닦기: 숙인 내 몸(엉덩이·등·머리)이 얼룩을 가림
    if(!best||pen<best.pen)best={pen,c};}
  const c=best.c,hp=new Set();for(const q of R.poles)for(const t of T)if(segD(c.x,c.z,t[0],t[2],q.position.x,q.position.z)<.3)hp.add(q);   // 그래도 가리는 기둥(시선에서 .3m 안)은 장면 동안 숨김
  return R.fcC={id:F.id,c,t:{x:M.x,y:ty,z:M.z},fov:typeof FC!=="undefined"?FC.fov:40,T,hp,pen:best.pen};}
function fcHide(g,C){const pr=fcPair(g),op=pr&&pr.p;   // 09-2: 두 사람을 가리는 선 승객은 장면 동안 그리지 않는다 (게임에서는 그대로)
  for(const p of g.ps){if(p===op||p.state==="seated"||p.state==="gone")continue;const u=R.units.get(p.id);if(!u||!u.hold.visible)continue;const x=u.hold.position.x,z=u.hold.position.z;
    let hit=Math.hypot(x-C.c.x,z-C.c.z)<1.1;   // 카메라 바로 앞
    for(const t of C.T){if(hit)break;const vx=t[0]-C.c.x,vz=t[2]-C.c.z,L=vx*vx+vz*vz||1,uu=((x-C.c.x)*vx+(z-C.c.z)*vz)/L;if(uu>0&&uu<1.08&&segD(C.c.x,C.c.z,t[0],t[2],x,z)<.42)hit=true;}
    if(hit)u.hold.visible=false;}}
function fcMeSit(g,P,me,p3,time,dt){const s=P.seat;   // 장면에서 앉은 내 몸 (평소 앉으면 1인칭이라 안 그림). 자는 척: S를 누르면 바로 눈을 감고 고개를 떨굼
  me.hold.visible=true;me.hold.position.set(X(s.x),0,Z(s.y));me.hold.rotation.y=s.side==="top"?0:Math.PI;R.me.ring=null;
  C.setSit(p3,true);p3.root.position.set(0,.53,.02);p3.torso.rotation.set(0,0,0);
  C.reach(p3.arms[1],V(.12,.2,.3));C.reach(p3.arms[-1],V(-.12,.2,.3));   // 두 손은 무릎 위
  const sh=typeof eyesShut==="function"&&eyesShut();me.fcSh=(me.fcSh||0)+((sh?1:0)-(me.fcSh||0))*Math.min(1,dt*14);const k=me.fcSh;
  p3.eyes(sh?"closed":"open");me.fcEye=1;p3.neck.rotation.set(-.1+.68*k+.04*k*Math.sin(time*2.2),0,.14*k);p3.torso.rotation.x=.07*k;}
function fcMeWipe(g,P,me,p3,time){const s=g.fc&&g.fc.seat;if(!s)return;const rub=typeof fcRub==="function"?fcRub(g):0,top=s.side==="top",fz=top?1:-1;   // 09-6 닦기: 좌석 쪽으로 허리를 숙이고, 휴지를 쥔 오른손으로 얼룩을 문지른다 (누르는 동안)
  me.hold.rotation.y=top?Math.PI:0;p3.torso.rotation.set(.9,0,0);p3.neck.rotation.set(-.32,0,0);p3.root.position.y-=.06;for(const l of p3.legs){l.th.rotation.x=-.3;l.shn.rotation.x=.45;}
  me.hold.updateMatrixWorld(true);
  const sx=X(s.x),sz=Z(s.y)+fz*.06,w=rub?Math.sin(time*15):0,hd=V(sx+.08*w,.53,sz+fz*.035*Math.cos(time*15)*rub);
  C.reach(p3.arms[-1],p3.torso.worldToLocal(hd.clone()));C.reach(p3.arms[1],p3.torso.worldToLocal(V(sx-fz*.24,.52,sz+fz*.14)));   // 왼손은 좌석 끝을 짚음
  if(!R.fcTis){R.fcTis=C.box(.12,.03,.09,"#ffffff");R.scene.add(R.fcTis);}R.fcTis.visible=true;R.fcTis.position.copy(hd);R.fcTis.rotation.set(0,me.hold.rotation.y+.3*w,0);   // 휴지
  if(R.gripV)R.gripV.rg.visible=false;}
function fcPill(t,cx,cy,bg,ink,sz){ctx.font="900 "+(sz||17)+"px "+FONT;ctx.textAlign="center";ctx.textBaseline="middle";const w=Math.max(40,ctx.measureText(t).width+28),h=(sz||17)+15;ctx.fillStyle=bg;ctx.strokeStyle="#1f2a44";ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(cx-w/2,cy-h/2,w,h,h/2);ctx.fill();ctx.stroke();ctx.fillStyle=ink;ctx.fillText(t,cx,cy+1);}
function fcBub(t,hx,hy,dir,think){ctx.save();ctx.font="800 19px "+FONT;ctx.textAlign="center";ctx.textBaseline="middle";const w=ctx.measureText(t).width+34,h=42,x=clamp(hx+dir*(w/2+62),w/2+12,W-w/2-12),y=clamp(hy-6,90,H-240);   // 장면의 말풍선: 머리 옆 (dir -1 왼쪽, 1 오른쪽). 속생각("(…)")은 점선
  ctx.fillStyle="#fff";ctx.strokeStyle="#1f2a44";ctx.lineWidth=3;if(think)ctx.setLineDash([7,5]);ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,h/2);ctx.fill();ctx.stroke();ctx.setLineDash([]);
  const ex=x-dir*(w/2-6);ctx.beginPath();ctx.moveTo(ex,y+6);ctx.lineTo(ex-dir*14,y+16);ctx.lineTo(ex+dir*2,y+14);ctx.fill();
  ctx.fillStyle="#1f2a44";ctx.fillText(t,x,y+1);ctx.restore();}
function fcOverlay(g,time){const pr=typeof fcPair==="function"?fcPair(g):null;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);if(!pr)return;   // 09-1 장면 동안의 덧그림: 두 이름(나 파랑, 상대 노랑)과 말풍선만. 다른 이름표·화살표·가운데 점은 그리지 않는다
  const P=g.pl,op=pr.p,hd=p3=>{p3.neck.updateMatrixWorld(true);OLV.set(0,.2,0);p3.neck.localToWorld(OLV);return [proj(OLV.x,OLV.y,OLV.z),proj(OLV.x,OLV.y+.2,OLV.z)];};   // 머리 가운데와 그 위 (숙여도 머리를 따라감)
  let mh=null,mq=null,oh=null,oq=null;if(R.me.hold.visible&&R.me.p3)[mh,mq]=hd(R.me.p3);
  if(op){const u=R.units.get(op.id);if(u&&u.hold.visible)[oh,oq]=hd(u.p3);if(!oq)oq=oh=proj(X(op.x),1.9,Z(visY(op.x,op.y)));}else oq=proj(X(pr.seat.x),.95,Z(pr.seat.y));
  if(mq)mq[1]=Math.max(48,mq[1]);if(oq)oq[1]=Math.max(48,oq[1]);   // 개발용 띠에 가리지 않게
  for(const m of(typeof stkMarks==="function"?stkMarks(g):[]))if(m.k==="elYell"){const q=headQ(m.p,.3)||proj(X(m.p.x),1.9,Z(visY(m.p.x,m.p.y)));if(!q)continue;const u=m.t/STICK.elYellT,shk=CT()?CTL.shake:1,j=(1-u)*12*shk,pop=u<.12?.6+u/.12*.5:1.1-Math.min(.1,(u-.12)*.4);   // 호통 (큰 말풍선, 지금 그림 그대로)
    ctx.save();ctx.globalAlpha=u<.8?1:Math.max(0,1-(u-.8)/.2);ctx.translate(clamp(q[0]+190,230,W-230)+(Math.random()-.5)*j,clamp(q[1]+30,200,H*.55)+(Math.random()-.5)*j);ctx.scale(pop,pop);spikyB(ctx,0,0,m.txt,32,"#fff","#1f2a44");ctx.restore();}
  const sd=mq&&oq?(mq[0]<oq[0]?-1:1):-1;   // 내 말풍선은 상대 반대쪽, 상대 말풍선은 내 반대쪽
  if(op&&op.bubble&&oh&&!(g.eld&&g.eld.p===op&&g.eld.yell))fcBub(op.bubble,oh[0],oh[1],-sd,false);   // 머리 옆 (이름표와 겹치지 않게)
  if(P.bubble&&mh)fcBub(P.bubble,mh[0],mh[1],sd,/^\(/.test(P.bubble));
  if(mq)fcPill("나",mq[0],mq[1]-8,"#2f6fd6","#fff");
  if(oq&&!(pr.k==="wipe"&&P.seat))fcPill(pr.nm,oq[0],oq[1]-8,"#F2B705","#1f2a44");}   // 닦고 그 자리에 앉은 뒤에는 자리 이름을 뺀다 (내 몸 위에 겹침)
/* ---------- 덧그림 (말풍선, 표시) ---------- */
function spikyB(ctx,x,y,txt,fs,fill,ink){ctx.save();ctx.font="900 "+fs+"px "+FONT;ctx.textAlign="center";const w=ctx.measureText(txt).width/2+fs*.7,h=fs*.95,n=14;   // v1.51 시험판 6차: 뾰족한 만화 말풍선 ("#@!", 호통)
  ctx.beginPath();for(let i=0;i<=n*2;i++){const a=i/(n*2)*TAU,r=i%2?1:1.22,px=x+Math.cos(a)*w*r,py=y+Math.sin(a)*h*r;if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);}ctx.closePath();
  ctx.fillStyle=fill||"#fff";ctx.strokeStyle="#1f2a44";ctx.lineWidth=Math.max(2,fs*.12);ctx.lineJoin="round";ctx.fill();ctx.stroke();ctx.fillStyle=ink||"#c0392b";ctx.fillText(txt,x,y+fs*.36);ctx.restore();}
function dustPuffs(ctx,cx,cy,rx,ry,time,seed){   // 만화 먼지구름: 둘레를 도는 몽실몽실한 원들 (테두리를 모두 그린 뒤 안을 칠해 바깥 윤곽만 남긴다)
  const pts=[];for(let i=0;i<9;i++){const a=i/9*TAU+Math.sin(time*3+i+seed)*.12,rr=.42+.08*Math.sin(time*5+i*1.7+seed);pts.push([cx+Math.cos(a)*rx*.72,cy+Math.sin(a)*ry*.72,Math.min(rx,ry)*rr*1.1]);}
  ctx.save();ctx.lineWidth=Math.max(2.5,Math.min(rx,ry)*.06);ctx.strokeStyle="#1f2a44";for(const [x,y,r] of pts){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke();}ctx.beginPath();ctx.ellipse(cx,cy,rx*.78,ry*.78,0,0,TAU);ctx.stroke();
  ctx.fillStyle="#efe9dd";for(const [x,y,r] of pts){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}ctx.beginPath();ctx.ellipse(cx,cy,rx*.78,ry*.78,0,0,TAU);ctx.fill();ctx.restore();}
function star5(ctx,x,y,r,rot){ctx.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}ctx.closePath();ctx.fillStyle="#F2B705";ctx.strokeStyle="#1f2a44";ctx.lineWidth=2;ctx.fill();ctx.stroke();}   // 노란 별
function limb(ctx,x,y,a,len,wd,col){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=col;ctx.strokeStyle="#1f2a44";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(0,-wd/2,len,wd,wd/2);ctx.fill();ctx.stroke();ctx.fillStyle="#f3c9a4";ctx.beginPath();ctx.arc(len,0,wd*.62,0,TAU);ctx.fill();ctx.stroke();ctx.restore();}   // 팔다리 (소매와 손)
function proj(x,y,z){const v=R.v.set(x,y,z).project(R.cam);return v.z>1||v.z<-1?null:[(v.x*.5+.5)*W,(-v.y*.5+.5)*H];}
/* v1.51 2026-12-21 남은 여섯: 자전거 (새 그림 없이 간단한 도형: 바퀴 둘, 몸체, 안장, 핸들, 페달) */
function s6Pose(p,p3,u,time){   // v1.51 2026-12-21 남은 여섯의 몸짓 (새 모델 없이 팔·고개만)
  if(p.bikeOwn&&p.state==="standing"){C.reach(p3.arms[1],V(.16,-.2,.36));C.reach(p3.arms[-1],V(-.16,-.2,.36));p3.neck.rotation.x+=.1;}   // 자전거 주인: 두 손으로 안장과 핸들을 잡고 선다
  if(p.hang&&p.state==="standing")s6Hang(p,p3,u,time);
  if(p.state==="seated"&&(p.spk||p.food||p.nail)&&u.ap)for(const n in u.ap)u.ap[n].visible=false;   // 앉은 승객의 행동 소품(신문 등)은 감춘다
  const ph=!!(p.spk&&p.state==="seated"||p.dbPh&&p.state==="standing");   // 폰: 스피커로 영상 보는 승객은 두 손으로 가로로, 문 앞 승객은 한 손으로
  if(ph&&!u.s6ph){const b=new THREE.Group(),bd=C.box(.15,.085,.014,"#22262b");b.add(bd);const sc=C.box(.12,.06,.004,"#6fb4ff");sc.position.z=.009;b.add(sc);p3.torso.add(b);u.s6ph=b;b.traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2)u.outl.push(o);else if(!u.mats.includes(o.material))u.mats.push(o.material);});}
  if(u.s6ph){u.s6ph.visible=ph;if(ph){if(p.spk){u.s6ph.position.set(0,.04,.3);u.s6ph.rotation.set(-.35,0,0);C.reach(p3.arms[1],V(.08,.02,.3));C.reach(p3.arms[-1],V(-.08,.02,.3));p3.neck.rotation.x=.3;}
      else{u.s6ph.position.set(.04,.1,.27);u.s6ph.rotation.set(-.5,0,Math.PI/2);C.reach(p3.arms[1],V(.05,.06,.27));p3.neck.rotation.x=.35;}}}
  if(p.food&&p.state==="seated"){if(!u.s6bag){const b=new THREE.Group(),bag=C.box(.18,.13,.12,"#F28C28");b.add(bag);const fd=C.box(.12,.05,.08,"#ffd9a0");fd.position.set(.02,.08,0);b.add(fd);p3.torso.add(b);u.s6bag=b;b.traverse(o=>{if(!o.isMesh)return;if(o.material===C.OM||o.material===C.OM2)u.outl.push(o);else if(!u.mats.includes(o.material))u.mats.push(o.material);});}
    u.s6bag.position.set(0,-.12,.34);const bite=Math.max(0,Math.sin(time*2.2+(p.ph||0)));C.reach(p3.arms[-1],V(-.08,-.1,.34));C.reach(p3.arms[1],V(.06,-.02+.3*bite,.3-.05*bite));p3.neck.rotation.x=.25-.1*bite;}   // 음식: 무릎 위 봉지에서 집어 먹는다
  if(u.s6bag)u.s6bag.visible=!!(p.food&&p.state==="seated");
  if(p.nail&&p.state==="seated"){const up=(p.nlUp||0)>0;p3.neck.rotation.x=.5;p3.torso.rotation.x+=.12;C.reach(p3.arms[1],up?V(.16,.02,.3):V(.08,-.3,.38));C.reach(p3.arms[-1],V(-.04,-.32,.4));}}   // 손발톱: 고개를 숙이고 무릎 앞에서 깎는다. 파편이 튈 때 손이 올라간다
function s6Hang(p,p3,u,time){   // 턱걸이: 손잡이 봉(BAR_Y)에 두 손으로 매달려 몸이 오르내리고, 다리가 내 쪽으로 흔들린다
  const sz=Math.sign(Z(p.y)),bz=sz*(HW-1.05),pull=.5+.5*Math.sin(time*2.6+(p.ph||0)),k=p.puKick||0;
  u.hold.position.set(X(p.x),0,bz-sz*.13);p3.root.position.y+=.06+.32*pull*pull;   // 봉과 나란히 서서(머리는 봉 옆) 두 손을 앞뒤로 잡는다
  p3.legs[0].th.rotation.x=-(.25+1.05*k)+Math.sin(time*2.6)*.08;p3.legs[1].th.rotation.x=-(.15+.95*k)-Math.sin(time*2.6)*.08;p3.torso.rotation.x=-.08*k;
  u.hold.updateMatrixWorld(true);const fw=Math.cos(p.face||0);for(const sd of[1,-1]){const tg=p3.torso.worldToLocal(V(X(p.x)+fw*(sd>0?.1:-.06),BAR_Y-.02,bz));C.reach(p3.arms[sd],tg)}}
function bikeModel(){const g=new THREE.Group(),own=o=>o.traverse(x=>{if(x.isMesh)x.userData.fx=1;});
  const wh=[];for(const x of[-.5,.5]){const w=C.mk(new THREE.TorusGeometry(.3,.035,8,26),"#2b2f36");w.position.set(x,.33,0);g.add(w);const hub=C.cyl(.03,.06,"#9aa3ad");hub.rotation.x=Math.PI/2;w.add(hub);
    for(let i=0;i<3;i++){const sp=C.box(.56,.012,.012,"#c9ced4");sp.rotation.z=i*Math.PI/3;w.add(sp);}wh.push(w);}
  const fr="#E5484D",bar=(x0,y0,x1,y1)=>{const b=C.box(Math.hypot(x1-x0,y1-y0),.045,.045,fr);b.position.set((x0+x1)/2,(y0+y1)/2,0);b.rotation.z=Math.atan2(y1-y0,x1-x0);g.add(b);};
  bar(-.5,.33,-.12,.36);bar(-.12,.36,.4,.72);bar(-.16,.74,.4,.72);bar(-.12,.36,-.18,.76);bar(-.5,.33,-.17,.72);bar(.5,.33,.4,.72);   // 몸체 (빨강)
  const st=C.box(.2,.05,.09,"#22262b");st.position.set(-.2,.8,0);g.add(st);const hb=C.box(.04,.04,.46,"#22262b");hb.position.set(.42,.86,0);g.add(hb);const hp=C.box(.04,.14,.04,"#9aa3ad");hp.position.set(.41,.79,0);g.add(hp);
  for(const z of[-.08,.08]){const pd=C.box(.1,.025,.05,"#22262b");pd.position.set(-.12,.3,z);g.add(pd);}
  own(g);g.userData.wh=wh;return g;}
function s6Sync(g,time){const B=g.bike,on=!!(B&&B.stage!=="wait"&&B.p&&g.ps.includes(B.p));
  if(!R.bk){if(!on)return;R.bk=bikeModel();R.scene.add(R.bk);}
  R.bk.visible=on;if(!on)return;const bx=X(B.x),bz=Z(B.y);R.bk.position.set(bx,0,bz);R.bk.rotation.set(0,0,0);
  if(B.gr&&B.gr.res==null){const sd=B.gr.sd||1;R.bk.rotation.z=-sd*.06*B.tilt+Math.sin(time*18)*.01*B.tilt;}   // 굴러오는 동안 살짝 기울어 흔들린다
  for(const w of R.bk.userData.wh)w.rotation.z=-B.x*S/.3;   // 굴러간 만큼 바퀴가 돈다
  if(B.stage==="in")R.bk.rotation.y=Math.PI/2;}   // 문에서 끌고 들어오는 동안은 세로로   // 끌고 들어오는 동안은 주인 앞쪽으로
function overlay(g,time){
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);ctx.textBaseline="middle";
  const P=g.pl,SM=typeof stkMarks==="function"?stkMarks(g):[];   // v1.51 특수 승객 시험판 (index.html stkMarks)
  for(const m of SM)if(m.k==="dark"){const q=headQ(m.p,-.45)||proj(X(m.p.x),1.2,Z(visY(m.p.x,m.p.y))),cx=q?q[0]:W/2,cy=q?q[1]:H/2,gr=ctx.createRadialGradient(cx,cy,STICK.lightR[0],cx,cy,STICK.lightR[1]);   // 2차 만남 연출: 둘레를 살짝 어둡게, 그 승객 둘레만 밝게 (도입과 예고 동안만)
    gr.addColorStop(0,"rgba(31,42,68,0)");gr.addColorStop(1,"rgba(31,42,68,"+(STICK.dark*m.a*(typeof staRed==="function"&&staRed(g)?STA.darkK:1)).toFixed(3)+")");ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);}
  for(const m of SM)if(m.k==="bpDark"){const gr=ctx.createLinearGradient(0,0,0,H*.46);gr.addColorStop(0,"rgba(12,16,22,"+(.55*m.a).toFixed(3)+")");gr.addColorStop(.7,"rgba(12,16,22,"+(.4*m.a).toFixed(3)+")");gr.addColorStop(1,"rgba(12,16,22,0)");ctx.fillStyle=gr;ctx.fillRect(0,0,W,H*.46);}   // v1.51 2026-12-24 07-13 숙이는 동안 화면 위쪽이 어두워짐 (07 문서 해 보기: 위쪽 46%를 0.55배로)
  if(typeof FB_ON!=="undefined"&&FB_ON)fbSmEdge(g);   // v1.51 08-10 냄새 범위 안: 화면 가장자리 초록
  for(const m of SM)if(m.k==="bpCue"){ctx.save();ctx.lineWidth=4;ctx.strokeStyle=m.c==="g"?"#18b25a":"#F2B705";ctx.beginPath();ctx.arc(W/2,H/2,30,0,TAU);ctx.stroke();ctx.restore();}   // 07-14 가운데 점 둘레의 예고 고리 (노랑 = 곧 옴, 초록 = 지금 숙이면 좋은 때. 07 문서 시안의 자리와 크기)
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
  if(g.tut&&g.tut.hlR&&!g.so){const o=g.tut.hlR,q=proj(X(o.x),2.05+Math.sin(time*5)*.03,Z(o.y)),lb="맞수 · 이 자리를 노린다";   // v1.5 09-1 튜토리얼: 둘째 자리 옆 사이 칸의 맞수 (눈치 순간이 뜨면 그쪽 이름표로)
    if(q){ctx.font="800 14px "+FONT;ctx.textAlign="center";const w=ctx.measureText(lb).width+18;ctx.fillStyle="#d9670b";ctx.beginPath();ctx.roundRect(q[0]-w/2,q[1]-34,w,24,12);ctx.fill();
      ctx.beginPath();ctx.moveTo(q[0]-7,q[1]-11);ctx.lineTo(q[0]+7,q[1]-11);ctx.lineTo(q[0],q[1]-3);ctx.fill();ctx.fillStyle="#fff";ctx.fillText(lb,q[0],q[1]-21);}}
  // 찜 표시
  for(const pl of g.plans){const s=pl.seat,q=proj(X(s.x),1.72,Z(s.y));if(!q)continue;
    ctx.fillStyle="#ffe34d";ctx.strokeStyle="#1f2a44";ctx.lineWidth=3;ctx.beginPath();ctx.arc(q[0],q[1],17,0,TAU);ctx.fill();ctx.stroke();
    ctx.fillStyle="#1f2a44";ctx.font="800 15px "+FONT;ctx.textAlign="center";ctx.fillText("찜",q[0],q[1]+1);}
  {const S=R.soState;if(S&&S.intro){const ph=S.ph;   // v1.5 01-4 도입 (위아래 검은 띠는 화면 글자 위에 덮어야 해서 index.html #solb)
      const o=R.units.get(R.soOppId);if(o&&ph.n===2){const hd=new THREE.Vector3();o.p3.neck.getWorldPosition(hd);const q=proj(hd.x,hd.y+.52,hd.z);if(q){const pop=1+.6*Math.max(0,1-ph.t/.12);ctx.save();ctx.translate(q[0],Math.max(150,q[1]));ctx.scale(pop,pop);ctx.font="900 40px "+FONT;ctx.textAlign="center";ctx.lineWidth=6;ctx.strokeStyle="#fff";ctx.fillStyle="#e5484d";ctx.strokeText("!",0,0);ctx.fillText("!",0,0);ctx.restore();}}}   // 눈이 마주친 순간 맞수 머리 위 "!"
    const pr=R.pRect;if(pr){ctx.save();ctx.fillStyle="#ffb020";ctx.fillRect(pr.x,pr.y+pr.h-30,76,30);ctx.strokeStyle="#ffb020";ctx.lineWidth=5;ctx.strokeRect(pr.x,pr.y,pr.w,pr.h);ctx.fillStyle="#14181c";ctx.font="900 16px "+FONT;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("맞수",pr.x+38,pr.y+pr.h-15);ctx.restore();}}   // 2026-12-15 플레이 의견(글 위치): "맞수" 이름표를 컷 틀 안 왼쪽 아래에, 글은 가운데로
  // v1.5 01-4 눈치 순간: 빈자리와 상대를 표시 (상대 머리 위 동그라미는 눈짓이 찬 만큼)
  if(g.so){const so=g.so,o=so.opp,qs=proj(X(so.s.x),1.05,Z(so.s.y)),qo=proj(X(o.x),1.95,Z(o.y)),pu=.5+.5*Math.sin(time*10);
    if(qs){ctx.strokeStyle="rgba(242,183,5,"+(.55+.4*pu)+")";ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(qs[0],qs[1],30+4*pu,14+2*pu,0,0,TAU);ctx.stroke();}
    if(qo){const k=Math.min(1,so.look/TUNE.soLook);ctx.lineWidth=4;ctx.strokeStyle="rgba(20,24,28,.55)";ctx.beginPath();ctx.arc(qo[0],qo[1],11,0,TAU);ctx.stroke();ctx.strokeStyle="#F2B705";ctx.beginPath();ctx.arc(qo[0],qo[1],11,-Math.PI/2,-Math.PI/2+TAU*k);ctx.stroke();}
    // 2026-12-14: 누구와 겨루는지 이름표 (맞수 머리 위, 빈자리 위)
    const tag=(q,t,c,dy)=>{if(!q)return;ctx.font="800 14px "+FONT;ctx.textAlign="center";const w=ctx.measureText(t).width+14,y=Math.max(140,q[1]+dy);ctx.fillStyle=c;ctx.beginPath();ctx.roundRect?ctx.roundRect(q[0]-w/2,y,w,22,6):ctx.rect(q[0]-w/2,y,w,22);ctx.fill();ctx.fillStyle="#fff";ctx.fillText(t,q[0],y+16);};
    tag(qs,"빈자리","#1f2a44",20);if(!(so.intro>0))tag(qo,"맞수","#d9483b",-40);}   // 빈자리는 자리 표시 아래, 맞수는 머리 위 (겹쳐 보일 때 맞수가 위에 그려진다)
  // 보고 있는 승객
  if(focus&&focus.state!=="gone"&&g.ps.includes(focus)&&!(CT()&&CTL.outline)){const sx=focus.seat?focus.seat.x:focus.x,sy=focus.seat?focus.seat.y:focus.y,q=proj(X(sx),focus.seat?1.12:1.3,Z(sy));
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
    const ct=CT(),lk=ct&&ctlLooking(),cR=ct?(H/2)/Math.tan(R.cam.fov*Math.PI/360)*Math.tan(SIGHT_HALF/3):113;   // 조작 개선 시험 01-3: 점선 원을 판정 각도(좌우 ±SIGHT_HALF/3)와 지금 시야각에 맞춘다
    if(!(ct&&CTL.pick&&!CTL.dotRing)){ctx.strokeStyle="rgba(255,255,255,.28)";ctx.lineWidth=2;ctx.setLineDash([6,8]);ctx.beginPath();ctx.arc(W/2,H/2,cR,0,TAU);ctx.stroke();ctx.setLineDash([]);}   // 조작 개선 시험: 가운데 점으로 고르면 점선 원은 기본으로 그리지 않는다
    for(const p of g.ps){if(p.state!=="seated"||!(p.gz>.05)||(p.vis||0)<.3)continue;const q=proj(X(p.seat.x),1.62,Z(p.seat.y));if(!q)continue;
      const f=Math.min(1,p.gz/3),hot=p.gz>=1.5,cy=q[1]-4,lw=lk&&p===focus?9:6;ctx.lineWidth=lw;ctx.strokeStyle="rgba(31,42,68,.4)";ctx.beginPath();ctx.arc(q[0],cy,15,0,TAU);ctx.stroke();   // 자세히 보는 동안 고리가 굵다
      ctx.strokeStyle=p.gz>=3?"#E5484D":hot?"#F2B705":"#fff";ctx.beginPath();ctx.arc(q[0],cy,15,-Math.PI/2,-Math.PI/2+TAU*f);ctx.stroke();
      if(hot&&!ct){ctx.fillStyle="#fff";ctx.strokeStyle="#1f2a44";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(q[0],cy,9,5.5,0,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle="#1f2a44";ctx.beginPath();ctx.arc(q[0],cy,3,0,TAU);ctx.fill();}}
    if(ct&&CTL.eye&&focus&&focus.state==="seated"&&g.ps.includes(focus)&&stareCenter(focus)&&!(typeof eyesShut==="function"&&eyesShut())){const p=focus,gk=ctlGroup(p);   // 조작 개선 시험 01-3: 나를 볼 수 있는 승객을 가운데에 두면 머리 위에 눈 표시. 흰색 → 노랑(알아챔) → 빨강(눈 마주침)
      if(ctlEyeGrp(gk)){const q=headQ(p,.53)||proj(X(p.seat.x),1.62,Z(p.seat.y));if(q){const ex=q[0],ey=q[1]-34,col=p.touchy||p.gz>=3?"#E5484D":p.ctlMet||p.gz>=2?"#F2B705":"#fff";
        ctx.globalAlpha=gk==="half"?.55:1;ctx.fillStyle=col;ctx.strokeStyle="#1f2a44";ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(ex,ey,12,7,0,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle="#1f2a44";ctx.beginPath();ctx.arc(ex,ey,3.6,0,TAU);ctx.fill();ctx.globalAlpha=1;}}}
    if(focus&&focus.state==="seated"&&g.ps.includes(focus)&&!stareCenter(focus)){const q=proj(X(focus.seat.x),1.12,Z(focus.seat.y));
      if(q){ctx.font="800 13px "+FONT;ctx.textAlign="center";ctx.fillStyle="rgba(31,42,68,.85)";ctx.fillText("곁눈질",q[0],q[1]+52);}}
  }
  // v1.51 특수 승객 시험판: 날아가거나 자리에 놓인 가방(05-16), 머리 위 예고 표시와 남은 시간 고리(05-13)
  {const t=typeof G!=="undefined"&&G&&G.thr,b=t&&t.bag;
    if(b&&!R.thM){const m=new THREE.Group();m.add(C.box(.5,.3,.26,"#5b4a8a"));const hd=C.box(.22,.05,.04,"#2b2540");hd.position.set(0,.18,0);m.add(hd);R.scene.add(m);R.thM=m;}
    if(R.thM){R.thM.visible=!!b;if(b){R.thM.position.set(X(b.x),b.h,Z(b.y));R.thM.rotation.set(0,0,b.r||0);}}}
  {const st=typeof G!=="undefined"&&G&&G.stain,ss=st&&st.s&&st.s.stain?st.s:null;   // 3차 이유 있는 빈자리: 좌석 위 얼룩과 고인 물, 바닥으로 흘러내린 자국, 웅덩이 (멀면 흐릿, 두 칸 안·자세히 보기면 또렷)
    if(ss&&!R.stainM){const g3=new THREE.Group(),mt=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
      const a=new THREE.Mesh(new THREE.CircleGeometry(.2,24),mt("#9c8236"));a.rotation.x=-Math.PI/2;a.scale.set(1.25,.9,1);a.position.set(0,.456,.04);g3.add(a);
      const hl=new THREE.Mesh(new THREE.CircleGeometry(.06,16),mt("#e8d898"));hl.rotation.x=-Math.PI/2;hl.position.set(-.06,.458,0);g3.add(hl);
      const dr=new THREE.Mesh(new THREE.PlaneGeometry(.07,.43),mt("#9c8236"));dr.position.set(.07,.235,.285);g3.add(dr);
      const pu=new THREE.Mesh(new THREE.CircleGeometry(.15,20),mt("#8f7a35"));pu.rotation.x=-Math.PI/2;pu.scale.set(1.3,.75,1);pu.position.set(.07,.006,.4);g3.add(pu);
      R.scene.add(g3);R.stainM={g:g3,mats:[a,hl,dr,pu].map(m=>m.material)};}
    if(R.stainM){R.stainM.g.visible=!!ss;if(ss){R.stainM.g.position.set(X(ss.x),0,Z(ss.y));R.stainM.g.rotation.y=ss.side==="top"?0:Math.PI;const op=st.clear||st.seen?.85:STICK.stainFar;for(const m of R.stainM.mats)m.opacity=op;}}}
  {const vs=typeof G!=="undefined"&&G&&G.voms||[];R.vomM=R.vomM||[];   // 4차 토한 자국: 이유 있는 빈자리의 얼룩과 같은 그림을 바닥에 (통근 끝까지)
    while(R.vomM.length<vs.length){const g3=new THREE.Group(),mt=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
      const a=new THREE.Mesh(new THREE.CircleGeometry(.2,24),mt("#9c8236"));a.rotation.x=-Math.PI/2;a.scale.set(1.25,.9,1);a.position.set(0,.007,0);g3.add(a);
      const hl=new THREE.Mesh(new THREE.CircleGeometry(.06,16),mt("#e8d898"));hl.rotation.x=-Math.PI/2;hl.position.set(-.06,.009,-.02);g3.add(hl);
      const pu=new THREE.Mesh(new THREE.CircleGeometry(.15,20),mt("#8f7a35"));pu.rotation.x=-Math.PI/2;pu.scale.set(1.3,.75,1);pu.position.set(.17,.006,.13);g3.add(pu);
      R.scene.add(g3);R.vomM.push(g3);}
    R.vomM.forEach((m,i)=>{const v=vs[i];m.visible=!!v;if(v)m.position.set(X(v.x),0,Z(visY(v.x,v.y)));});}
  for(const m of SM)if(m.k==="smFog")fbFog(m,time);   // v1.51 08-10 초록 안개 (FB_ON이면 냄새 물결 대신)
  for(const m of SM){   // v1.51 특수 승객 시험판: 냄새 물결 → 예고 "!"·이름표와 남은 시간 고리 → 가방 원 → 만화 글자 → 숨 게이지
    if(m.k==="smell"){const p=m.p,cy=visY(p.x,p.y);for(let i=0;i<3;i++){const ph=(time*.45+i/3)%1,r=m.r*(.35+.65*ph);ctx.beginPath();let on=false;   // 2차 냄새나는 승객: 둘레 두 칸에 옅은 물결
        for(let j=0;j<=28;j++){const a=j/28*TAU,w=1+.07*Math.sin(a*6+time*3+i),q=proj(X(p.x+Math.cos(a)*r*w),.06,Z(cy+Math.sin(a)*r*w));if(!q){on=false;continue;}if(on)ctx.lineTo(q[0],q[1]);else{ctx.moveTo(q[0],q[1]);on=true;}}
        ctx.strokeStyle="rgba("+(m.col||"150,175,70")+","+(.45*(1-ph)*(m.a==null?1:m.a)).toFixed(3)+")";ctx.lineWidth=3;ctx.stroke();}}}
  for(const m of SM){if(m.k!=="tag"&&m.k!=="warn")continue;const p=m.p,q=headQ(p,.42)||proj(X(p.x),2.05,Z(visY(p.x,p.y)));if(!q)continue;const x=q[0],y=q[1];
    if(m.k==="warn"){ctx.save();ctx.translate(x,y-36);ctx.scale(m.s,m.s);ctx.fillStyle="#F2B705";ctx.strokeStyle="#1f2a44";ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,13,0,TAU);ctx.fill();ctx.stroke();
      ctx.fillStyle="#1f2a44";ctx.font="900 18px "+FONT;ctx.textAlign="center";ctx.fillText("!",0,1);ctx.restore();continue;}   // 예고: 크게 튀는 노란 "!" (2차 만남 연출)
    ctx.save();ctx.globalAlpha=m.a;ctx.font="800 15px "+FONT;ctx.textAlign="center";const w=ctx.measureText(m.t).width+26;ctx.fillStyle="#F2B705";ctx.strokeStyle="#1f2a44";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-w/2,y-13,w,26,13);ctx.fill();ctx.stroke();
    ctx.fillStyle="#1f2a44";ctx.fillText(m.t,x,y+1);   // 이름표
    if(m.f!=null){const rx=x+w/2+18;ctx.lineWidth=5;ctx.strokeStyle="rgba(20,24,28,.55)";ctx.beginPath();ctx.arc(rx,y,12,0,TAU);ctx.stroke();ctx.strokeStyle="#4FC3F7";ctx.beginPath();ctx.arc(rx,y,12,-Math.PI/2,-Math.PI/2+TAU*m.f);ctx.stroke();}   // 남은 시간 고리 (하늘색, 이름표 오른쪽)
    ctx.restore();}
  for(const m of SM){if(m.k==="stain"){const q=proj(X(m.s.x),.62,Z(m.s.y));if(!q)continue;   // 3차 얼룩: 닦는 동안 진행 고리(2026-12-21부터 번갈아 누른 만큼), 또렷하게 보이는 거리에서 "E 길게 → A·D 번갈아: 닦기"
      if(m.wipe!=null){ctx.lineWidth=6;ctx.strokeStyle="rgba(20,24,28,.6)";ctx.beginPath();ctx.arc(q[0],q[1],28,0,TAU);ctx.stroke();ctx.strokeStyle="#4FC3F7";ctx.beginPath();ctx.arc(q[0],q[1],28,-Math.PI/2,-Math.PI/2+TAU*m.wipe);ctx.stroke();   // 앉을 자리 "E" 표시(반지름 19) 바깥 둘레
        ctx.font="800 13px "+FONT;ctx.textAlign="center";ctx.lineWidth=4;ctx.strokeStyle="rgba(20,24,28,.8)";ctx.strokeText("닦는 중",q[0],q[1]+44);ctx.fillStyle="#fff";ctx.fillText("닦는 중",q[0],q[1]+44);}
      else if(m.hint){const t=m.txt||"E 길게 → A·D 번갈아: 닦기";ctx.font="800 13px "+FONT;ctx.textAlign="center";const w=ctx.measureText(t).width+20;ctx.fillStyle="rgba(20,24,28,.82)";ctx.beginPath();ctx.roundRect(q[0]-w/2,q[1]-46,w,24,12);ctx.fill();ctx.fillStyle="#fff";ctx.fillText(t,q[0],q[1]-33);}}
    else if(m.k==="sick"){const fc=m.p.face||0,cx=R.cam.position.x-X(m.p.x),cz=R.cam.position.z-Z(m.p.y),cd=Math.hypot(cx,cz)||1;if((Math.cos(fc)*cx+Math.sin(fc)*cz)/cd<.55)continue;   // 얼굴이 카메라 쪽(약 ±57°)을 볼 때만
      const q=headQ(m.p,.1),q2=headQ(m.p,.3);if(!q||!q2)continue;   // 4차 토하는 예고: 얼굴에 만화식 초록빛, 이마의 세로줄, 부푼 볼 (얼굴이 이쪽을 볼 때만)
      if(!(R.fp>.5)&&R.me&&R.me.hold.visible&&R.me.p3){R.me.p3.neck.getWorldPosition(OLV);const a=proj(OLV.x,OLV.y+.15,OLV.z),b=proj(OLV.x,OLV.y+.4,OLV.z);if(a&&b&&Math.hypot(q[0]-a[0],q[1]-a[1])<Math.abs(a[1]-b[1])*1.1)continue;}   // 어깨 너머에서 내 머리에 가려 있으면 그리지 않는다 (내 뒤통수에 얼굴이 그려지지 않게)
      const k=clamp(Math.abs(q[1]-q2[1])/.2,40,900)/160,pf=1+.12*Math.sin(time*9);ctx.save();ctx.globalAlpha=m.a;
      ctx.fillStyle="rgba(110,180,80,.45)";ctx.beginPath();ctx.ellipse(q[0],q[1]-6*k,22*k,17*k,0,0,TAU);ctx.fill();
      ctx.strokeStyle="#3d7a34";ctx.lineWidth=2.5*k;ctx.lineCap="round";for(const dx of[-9,-3,3,9]){ctx.beginPath();ctx.moveTo(q[0]+dx*k,q[1]-24*k);ctx.lineTo(q[0]+dx*k,q[1]-13*k);ctx.stroke();}
      ctx.fillStyle="#c5e39a";ctx.strokeStyle="#1f2a44";ctx.lineWidth=2*k;for(const sx of[-1,1]){ctx.beginPath();ctx.arc(q[0]+sx*14*k,q[1]+6*k,8.5*k*pf,0,TAU);ctx.fill();ctx.stroke();}ctx.restore();}
    else if(m.k==="blush"){const fc=m.p.seat?(m.p.seat.side==="top"?Math.PI/2:-Math.PI/2):m.p.face||0;if(Math.cos(fc)*(P.x-m.p.x)+Math.sin(fc)*(P.y-m.p.y)<0)continue;const q=headQ(m.p,.1);if(!q)continue;ctx.save();ctx.globalAlpha=.65*m.a;ctx.fillStyle="#ff6f91";for(const sx of[-1,1]){ctx.beginPath();ctx.ellipse(q[0]+sx*11,q[1]+4,8,5,0,0,TAU);ctx.fill();}ctx.restore();}}   // 3차: 얼굴이 붉어짐 (얼굴이 이쪽을 볼 때만)
  for(const m of SM){if(m.k==="flrHint"||m.k==="thrHint"){const q=proj(X(m.x),m.h||.5,Z(visY(m.x,m.y)));if(!q)continue;const t=m.txt||(m.k==="thrHint"?"E 앉기":"E 깨우기 · W 넘기");   // 4차: 바닥에 누운 승객 곁에서 할 수 있는 일 (2026-12-24 07-19 걷다 멈추기부터 W) (3차 얼룩 "E 길게: 닦기"와 같은 모양). 2026-12-24 thrHint: 놓인 가방 위 "E 앉기" (가방 던지는 승객, 같은 모양)
      ctx.font="800 13px "+FONT;ctx.textAlign="center";const w=ctx.measureText(t).width+20;ctx.fillStyle="rgba(20,24,28,.82)";ctx.beginPath();ctx.roundRect(q[0]-w/2,q[1]-46,w,24,12);ctx.fill();ctx.fillStyle="#fff";ctx.fillText(t,q[0],q[1]-33);}
    else if(m.k==="vdrop"){const u=m.t/.6;if(u>=1)continue;ctx.save();ctx.globalAlpha=u<.75?1:1-(u-.75)/.25;ctx.fillStyle="#d9c873";ctx.strokeStyle="#1f2a44";ctx.lineWidth=2;   // 4차: 토할 때 물방울 모양 효과 (가려서 그림)
      for(let i=0;i<7;i++){const f=Math.min(1,u*(1.15+.2*(i%3))),sx=(i/6-.5)*30,sy=((i*3)%7/6-.5)*18,x=lerp(m.a.x,m.b.x+sx,f),y=lerp(m.a.y,m.b.y+sy,f),h=lerp(1.45,.08,f)+Math.sin(f*Math.PI)*.3,q=proj(X(x),h,Z(visY(x,y)));if(!q)continue;
        const r=5+(i%3),x0=q[0],y0=q[1];ctx.beginPath();ctx.moveTo(x0,y0-r*2.1);ctx.quadraticCurveTo(x0+r,y0-r*.7,x0+r,y0);ctx.arc(x0,y0,r,0,Math.PI);ctx.quadraticCurveTo(x0-r,y0-r*.7,x0,y0-r*2.1);ctx.fill();ctx.stroke();}
      ctx.restore();}}
  for(const m of SM){   // v1.51 dev 5차: 붉은 눈, 번쩍이는 선, 붙은 승객의 말풍선(2026-12-24 07-18 붙은 얼굴은 없앰), 반짝이, "모두 저쪽을 본다"
    if(m.k==="leye"){const q=headQ(m.p,.3)||proj(X(m.p.x),2.05,Z(visY(m.p.x,m.p.y)));if(!q)continue;const x=q[0],y=q[1]-30,t=m.me?null:proj(X(m.x),1.4,Z(visY(m.x,m.y)));let dx=0,dy=0;if(t){dx=t[0]-x;dy=t[1]-y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;}
      ctx.save();if(m.me){ctx.shadowColor="#E5484D";ctx.shadowBlur=16;}const sc=m.me?1.35:1;ctx.fillStyle="#fff";ctx.strokeStyle="#E5484D";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,14*sc,9*sc,0,0,TAU);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
      ctx.fillStyle="#E5484D";ctx.beginPath();ctx.arc(x+dx*6,y+dy*3,(m.me?6:4.5),0,TAU);ctx.fill();   // 나를 보면 눈동자가 가운데(이쪽)이고 크게 빛남
      if(t){ctx.strokeStyle="rgba(229,72,77,.6)";ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(x+dx*17,y+dy*11);ctx.lineTo(x+dx*48,y+dy*32);ctx.stroke();ctx.setLineDash([]);}ctx.restore();}   // 보는 쪽으로 점선
    else if(m.k==="lflash"){const q=headQ(m.p,.1);if(!q)continue;ctx.save();ctx.globalAlpha=Math.max(0,1-m.f);ctx.shadowColor="#F2B705";ctx.shadowBlur=14;ctx.lineJoin="round";ctx.beginPath();
      for(let i=0;i<=8;i++){const u=i/8,j=i>0&&i<8?(i%2?1:-1):0,x=lerp(q[0],W/2,u)+j*11,y=lerp(q[1],H/2,u)-j*7;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}
      ctx.strokeStyle="#fff";ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle="#F2B705";ctx.lineWidth=3;ctx.stroke();ctx.restore();}   // 두 눈 사이 (그 승객 눈 → 내 눈 = 화면 가운데)
    else if(m.k==="lbub"){let q=headQ(m.p,.42)||proj(X(m.p.x),2.1,Z(visY(m.p.x,m.p.y)));   // 2026-12-24 07-33 큰 소리 승객의 말(머리 위): 떠 있는 질문과 그 승객의 말. 크기는 글에 맞추고 글은 왼쪽부터 (07-18 말끝 맞장구의 차오르는 글자·초록은 없앰)
      if(!q&&m.ask){const v=R.v.set(X(m.p.x),2.1,Z(visY(m.p.x,m.p.y))).applyMatrix4(R.cam.matrixWorldInverse);q=[v.x<0?0:W,H*.35];}if(!q)continue;   // 질문인데 그 승객이 카메라 뒤에 있으면 그쪽 화면 가장자리에 (대답할 글이 안 보이지 않게)
      ctx.save();if(m.held)ctx.globalAlpha=.45;ctx.font="800 17px "+FONT;ctx.textAlign="left";ctx.textBaseline="middle";const w=Math.max(70,ctx.measureText(m.full).width+30),hh=36,y=clamp(q[1]-34,160,H-300);let x=clamp(q[0],w/2+12,W-w/2-12);   // 위 끝을 화면 위 노선·게이지 판(약 132px) 아래에, 아래 끝을 놀이 창(화면 아래 가운데)과 그 위 한 줄 안내보다 위에. 머리가 화면 위쪽이면 이름표 위에 겹쳐 그린다
      {const dp=document.getElementById("dplan"),fr=document.getElementById("frame");if(dp&&fr&&dp.offsetParent){const a=dp.getBoundingClientRect(),b=fr.getBoundingClientRect(),k=W/(b.width||W),r=(a.right-b.left)*k;if(a.width>0&&y+hh/2>(a.top-b.top)*k&&y-hh/2<(a.bottom-b.top)*k&&x-w/2<r+8)x=Math.min(W-w/2-12,r+8+w/2);}}   // 2026-12-24 07-33: 왼쪽 위 계획표 판(HTML)에 가리지 않게 그 오른쪽으로 (1인칭에서 곁의 그 승객 머리가 화면 왼쪽 끝으로 가면 질문이 판 밑에 숨었다)
      const tx=clamp(q[0],x-w/2+20,x+w/2-20);
      ctx.fillStyle="#fff";ctx.strokeStyle="#1f2a44";ctx.lineWidth=3;ctx.lineJoin="round";
      ctx.beginPath();ctx.moveTo(tx-9,y+hh/2-1);ctx.lineTo(tx,y+hh/2+11);ctx.lineTo(tx+9,y+hh/2-1);ctx.closePath();ctx.fill();ctx.stroke();   // 꼬리 (그 승객 쪽)
      ctx.beginPath();ctx.roundRect(x-w/2,y-hh/2,w,hh,14);ctx.fill();ctx.stroke();ctx.fillRect(tx-7.5,y+hh/2-4,15,5);   // 꼬리와 이음매의 선을 덮는다
      ctx.fillStyle="#1f2a44";ctx.fillText(m.txt,x-w/2+15,y+1);ctx.restore();}
    else if(m.k==="spark"){for(let i=0;i<7;i++){const a=i/7*TAU+time*1.3,hh=.5+((i*37)%10)/10*1.3,q=proj(X(m.p.x)+Math.cos(a)*.42,hh,Z(visY(m.p.x,m.p.y))+Math.sin(a)*.42);if(!q)continue;   // 반짝이
        const k=.5+.5*Math.sin(time*9+i*1.7),r=4+6*k;ctx.save();ctx.globalAlpha=.4+.6*k;ctx.fillStyle=i%2?"#fff6a8":"#ffffff";ctx.beginPath();ctx.moveTo(q[0],q[1]-r);ctx.lineTo(q[0]+r*.28,q[1]-r*.28);ctx.lineTo(q[0]+r,q[1]);ctx.lineTo(q[0]+r*.28,q[1]+r*.28);ctx.lineTo(q[0],q[1]+r);ctx.lineTo(q[0]-r*.28,q[1]+r*.28);ctx.lineTo(q[0]-r,q[1]);ctx.lineTo(q[0]-r*.28,q[1]-r*.28);ctx.closePath();ctx.fill();ctx.restore();}}
    else if(m.k==="showTop"){const t=typeof FB_ON!=="undefined"&&FB_ON?"모두 구경 중 · 지금은 눈이 안 마주침":"모두 저쪽을 본다";ctx.save();ctx.font="800 16px "+FONT;ctx.textAlign="center";const w=ctx.measureText(t).width+60,x=W/2,y=H*.24;   // 화면 위 한 줄과 남은 시간 고리
      ctx.fillStyle="rgba(20,24,28,.82)";ctx.beginPath();ctx.roundRect(x-w/2,y-17,w,34,17);ctx.fill();ctx.fillStyle="#fff";ctx.fillText(t,x-12,y+6);
      const rx=x+w/2-22;ctx.lineWidth=4;ctx.strokeStyle="rgba(255,255,255,.25)";ctx.beginPath();ctx.arc(rx,y,9,0,TAU);ctx.stroke();ctx.strokeStyle="#4FC3F7";ctx.beginPath();ctx.arc(rx,y,9,-Math.PI/2,-Math.PI/2+TAU*m.f);ctx.stroke();ctx.restore();}}
  for(const m of SM){   // v1.51 시험판 6차: 다툼("#@!" 말풍선, 먼지구름, 휘말림, 안내)과 호통치는 어르신(이름표와 호통 게이지, 큰 말풍선)
    if(m.k==="brArg"){const q=headQ(m.p,.55)||proj(X(m.p.x),2.15,Z(visY(m.p.x,m.p.y)));if(!q)continue;spikyB(ctx,q[0],q[1]-8*m.s,m.txt,Math.round(15*m.s));}   // 말다툼: 번갈아, 점점 커짐
    else if(m.k==="dust"){const vy=Z(visY(m.x,m.y)),q=proj(X(m.x),.85,vy),q1=proj(X(m.x),.85+STICK.brCloud,vy);if(!q||!q1)continue;   // 먼지구름과 별, 잠깐씩 보이는 팔다리, 말풍선
      const r=clamp(Math.abs(q[1]-q1[1]),14,420),rx=r*1.3,ry=r*1.05,cx=q[0],cy=q[1],ph=Math.floor(time/.32);
      for(let i=0;i<2;i++){if((ph*7+i*13)%10>5)continue;const a=((ph*37+i*91)%628)/100;limb(ctx,cx+Math.cos(a)*rx*.45,cy+Math.sin(a)*ry*.45,a,r*.85,r*.26,(i?m.cb:m.ca)||"#5d7a99");}
      dustPuffs(ctx,cx,cy,rx,ry,time,1);
      for(let i=0;i<3;i++){const a=time*2.2+i*TAU/3;star5(ctx,cx+Math.cos(a)*rx*.62,cy-ry*.25+Math.sin(a)*ry*.35,Math.max(6,r*.2),time*4+i);}
      spikyB(ctx,cx+(m.sp?1:-1)*rx*.55,cy-ry*1.05,m.txt,Math.round(clamp(r*.42,13,30)));}
    else if(m.k==="dustIn"){const T=STICK.brInT,a=Math.min(1,m.t/.2)*(m.t>T-.15?Math.max(0,(T-m.t)/.15):1);if(a<=0)continue;ctx.save();ctx.globalAlpha=a;   // 휘말림: 화면 전체가 먼지구름, 내 팔다리만 보임
      ctx.fillStyle="rgba(239,233,221,.9)";ctx.fillRect(0,0,W,H);ctx.lineWidth=6;ctx.strokeStyle="rgba(31,42,68,.5)";
      for(let i=0;i<12;i++){const x=(i*173)%W+Math.sin(time*3+i)*14,y=(i*97)%H+Math.cos(time*2.6+i)*12,r=60+(i*53)%70;ctx.beginPath();ctx.arc(x,y,r,Math.PI*.9,Math.PI*2.1);ctx.stroke();}
      const ph=Math.floor(time/.25);
      for(let i=0;i<2;i++){if((ph+i)%3===0)continue;limb(ctx,i?W+10:-10,H*(.3+.2*((ph+i)%3)),(i?Math.PI:0)+Math.sin(time*9+i)*.4,W*.2,H*.08,(i?m.cb:m.ca)||"#5d7a99");}   // 다투던 둘의 팔
      limb(ctx,W*.32,H+10,-Math.PI/2+.45+Math.sin(time*13)*.35,H*.4,H*.09,"#4a6fa5");limb(ctx,W*.68,H+10,-Math.PI/2-.45+Math.sin(time*11+1)*.35,H*.4,H*.09,"#4a6fa5");   // 내 팔
      for(let i=0;i<5;i++){const an=time*2+i*TAU/5;star5(ctx,W/2+Math.cos(an)*W*.28,H*.45+Math.sin(an)*H*.25,24,time*5+i);}
      spikyB(ctx,W*(ph%2?.33:.67),H*.24,"#@!",34);ctx.restore();}
    else if(m.k==="brHint"){const q=proj(X(m.x),m.h,Z(visY(m.x,m.y)));if(!q)continue;ctx.save();ctx.font="800 14px "+FONT;ctx.textAlign="center";const w=ctx.measureText(m.txt).width+24,x=clamp(q[0],w/2+10,W-w/2-10),y=clamp(q[1],150,H-150);   // "E: 말리기", "E: 알리기"
      ctx.fillStyle="rgba(20,24,28,.85)";ctx.beginPath();ctx.roundRect(x-w/2,y-13,w,26,13);ctx.fill();ctx.fillStyle="#fff";ctx.fillText(m.txt,x,y+5);ctx.restore();}
    else if(m.k==="elg"){const q=headQ(m.p,.42)||proj(X(m.p.x),2.05,Z(visY(m.p.x,m.p.y)));if(!q)continue;const x=clamp(q[0],130,W-130),y=clamp(q[1],150,H*.55);   // 이름표와 호통 게이지 (앉은 눈높이에서 머리 위가 화면 밖이면 화면 안으로)
      ctx.save();ctx.font="800 15px "+FONT;ctx.textAlign="center";const t="호통치는 어르신",tw=ctx.measureText(t).width+26;ctx.fillStyle="#F2B705";ctx.strokeStyle="#1f2a44";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-tw/2,y-13,tw,26,13);ctx.fill();ctx.stroke();ctx.fillStyle="#1f2a44";ctx.fillText(t,x,y+5);
      const bw=130,bh=12,bx=x-bw/2,by=y+21,on=m.f>=m.w;ctx.fillStyle="rgba(20,24,28,.82)";ctx.beginPath();ctx.roundRect(bx-4,by-4,bw+8,bh+8,9);ctx.fill();
      ctx.fillStyle=on?(Math.sin(time*16)>0?"#5dff8f":"#2fae5b"):"#2a7a48";ctx.fillRect(bx+bw*m.w,by,bw*(1-m.w),bh);   // 끝의 초록 = 어르신이 들여다보는 순간
      ctx.fillStyle="#E5484D";ctx.fillRect(bx,by,bw*Math.min(m.f,m.w),bh);if(on){ctx.fillStyle="rgba(229,72,77,.55)";ctx.fillRect(bx+bw*m.w,by,bw*(m.f-m.w),bh);}
      ctx.fillStyle="#fff";ctx.fillRect(bx+bw*Math.min(1,m.f)-1.5,by-4,3,bh+8);
      ctx.restore();}
    else if(m.k==="elYell"){const q=headQ(m.p,.3)||proj(X(m.p.x),1.9,Z(visY(m.p.x,m.p.y)));if(!q)continue;const u=m.t/STICK.elYellT,shk=CT()?CTL.shake:1,j=(1-u)*12*shk,pop=u<.12?.6+u/.12*.5:1.1-Math.min(.1,(u-.12)*.4);   // 호통: 큰 말풍선이 흔들리며 튐 (흔들림 설정을 따름)
      ctx.save();ctx.globalAlpha=u<.8?1:Math.max(0,1-(u-.8)/.2);ctx.translate(clamp(q[0]+190,230,W-230)+(Math.random()-.5)*j,clamp(q[1]+30,200,H*.55)+(Math.random()-.5)*j);ctx.scale(pop,pop);spikyB(ctx,0,0,m.txt,32,"#fff","#1f2a44");ctx.restore();}}
  if(typeof STA_ON!=="undefined"&&STA_ON&&g.staC){   // v1.51 02 남은 묶음: "쯧"(민폐 70 위), 눈총 표시(민폐 90 위), 탈락하는 순간의 어두워짐
    for(const w of g.staTsk||[]){const o=w.q,ox=o.seat?o.seat.x:o.x,oy=o.seat?o.seat.y:o.y,q=headQ(o,.5)||proj(X(ox),2.1,Z(visY(ox,oy)));if(!q)continue;const u=w.t/.9,x=clamp(q[0],60,W-60),y=clamp(q[1],140,H-160)-u*18;
      ctx.save();ctx.globalAlpha=u<.7?1:Math.max(0,1-(u-.7)/.3);ctx.font="900 30px "+FONT;ctx.textAlign="center";ctx.lineJoin="round";ctx.lineWidth=6;ctx.strokeStyle="#1f2a44";ctx.strokeText("쯧",x,y);ctx.fillStyle="#fff";ctx.fillText("쯧",x,y);ctx.restore();}
    if(mode==="play"&&g.nuis>=STA.nu90&&!g.staDown){const a=typeof staRed==="function"&&staRed(g)?STA.eyeRedA:STA.eyeA;ctx.save();ctx.lineWidth=3;ctx.strokeStyle="#1f2a44";   // 화면 가장자리의 눈 (옅게, 가끔 깜박임, 눈동자는 화면 가운데 쪽)
      for(let i=0;i<STA.eyeN;i++){const sd=i%2?1:-1,row=Math.floor(i/2),x=sd<0?62:W-62,y=H*(.36+.2*row),bk=((time*.7+i*.37)%3.2)<.14?.12:1,ew=30,eh=13*bk;
        ctx.globalAlpha=a;ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(x-ew,y);ctx.quadraticCurveTo(x,y-eh*2,x+ew,y);ctx.quadraticCurveTo(x,y+eh*2,x-ew,y);ctx.closePath();ctx.fill();ctx.stroke();
        if(bk>.5){ctx.fillStyle="#1f2a44";ctx.beginPath();ctx.arc(x-sd*8,y,7,0,TAU);ctx.fill();}}ctx.restore();}
    const D=g.staDown;if(D){const f=Math.min(1,D.t/STA.downT),R0=Math.hypot(W,H)/2,gr=ctx.createRadialGradient(W/2,H/2,R0*Math.max(.02,.8-.78*f),W/2,H/2,R0);   // 탈락하는 순간: 가장자리부터 어두워짐
      gr.addColorStop(0,"rgba(8,10,14,0)");gr.addColorStop(1,"rgba(8,10,14,"+(.55+.4*f).toFixed(3)+")");ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);}}
  for(const m of SM)if(m.k==="rg"){const q=proj(X(m.x),m.h,Z(visY(m.x,m.y)));if(!q)continue;const r0=30,r=r0+(1-m.f)*90;   // 2차 가방 원: 흰 원에 노란 원이 줄어들어 겹칠 때 Space
    ctx.lineWidth=5;ctx.strokeStyle="#fff";ctx.beginPath();ctx.arc(q[0],q[1],r0,0,TAU);ctx.stroke();ctx.lineWidth=6;ctx.strokeStyle=m.res==="bad"?"#E5484D":m.res==="ok"?"#2fe07a":"#F2B705";ctx.beginPath();ctx.arc(q[0],q[1],r,0,TAU);ctx.stroke();
    ctx.font="800 13px "+FONT;ctx.textAlign="center";ctx.lineWidth=4;ctx.strokeStyle="rgba(20,24,28,.8)";ctx.strokeText("Space",q[0],q[1]+r0+16);ctx.fillStyle="#fff";ctx.fillText("Space",q[0],q[1]+r0+16);}
  for(const m of SM)if(m.k==="word"){const q=proj(X(m.x),m.h,Z(visY(m.x,m.y)))||[W/2,H*.42],u=m.t/.9,nt=m.kind==="note"||m.kind==="noteBig"||m.kind==="drop",hit=m.kind==="hit"||m.kind==="small",sm=m.kind==="small"||m.kind==="note",pop=u<.15?.5+u/.15*.75:1.25-Math.min(.25,(u-.15)*.8),al=u<.7?1:1-(u-.7)/.3;   // 2차 만화 글자 ("퍽", "툭", "휙", "탁")
    const x=clamp(q[0],140,W-140),y=clamp(q[1],140,H-170)+(m.kind==="drop"?u*u*90:-u*22);ctx.save();ctx.globalAlpha=Math.max(0,al);ctx.translate(x,y);ctx.rotate(m.kind==="drop"?u*.8:-.1);ctx.scale(pop,pop);ctx.font="900 "+(m.kind==="noteBig"?58:sm?(m.kind==="note"?30:36):hit?60:52)+"px "+FONT;ctx.textAlign="center";ctx.lineJoin="round";
    ctx.lineWidth=9;ctx.strokeStyle="#1f2a44";ctx.strokeText(m.txt,0,0);ctx.fillStyle=nt?"#bfe3ff":hit?"#F2B705":"#fff";ctx.fillText(m.txt,0,0);
    if(hit&&!sm&&u<.45){ctx.lineWidth=5;ctx.lineCap="round";for(let i=0;i<6;i++){const an=i/6*TAU+.3,r=48+u*100;ctx.beginPath();ctx.moveTo(Math.cos(an)*r,Math.sin(an)*r);ctx.lineTo(Math.cos(an)*(r+18),Math.sin(an)*(r+18));ctx.stroke();}}ctx.restore();}
  for(const m of SM){if(m.k==="glint"){const q=proj(X(m.x),m.h,Z(m.y));if(!q)continue;const k=.7+.5*Math.abs(Math.sin(time*9));ctx.save();ctx.globalAlpha=.95;star5(ctx,q[0],q[1]-4,12*k,time*3);ctx.restore();}   // v1.51 2026-12-21 자전거: 굴러오기 직전 바퀴가 반짝
    else if(m.k==="frag"){const u=Math.min(1,m.t/.45),sd=m.from,x0=W/2+sd*W*.5,y0=H*.58,x1=W/2+sd*W*.08,y1=H*.26,x=lerp(x0,x1,u)+sd*Math.sin(u*Math.PI)*-30,y=lerp(y0,y1,u)-Math.sin(u*Math.PI)*40;   // 피한 파편·국물: 날아온 쪽에서 머리 옆으로 스쳐 지나감
      ctx.save();ctx.globalAlpha=u<.8?1:(1-u)/.2;ctx.strokeStyle="rgba(255,255,255,.7)";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+sd*40,y+28);ctx.stroke();
      ctx.fillStyle=m.kind==="soup"?"#F28C28":"#efe9da";ctx.strokeStyle="#1f2a44";ctx.lineWidth=2;ctx.beginPath();if(m.kind==="soup"){for(let i=0;i<3;i++){ctx.moveTo(x+i*9*sd+5,y+i*6);ctx.arc(x+i*9*sd,y+i*6,5-i,0,TAU);}}else{ctx.ellipse(x,y,8,3.5,-.5*sd,0,TAU);}ctx.fill();ctx.stroke();ctx.restore();}}
  for(const m of SM)if(m.k==="breath"){const x=W/2,y=H/2+72,w=110;ctx.save();ctx.fillStyle="rgba(20,24,28,.72)";ctx.beginPath();ctx.roundRect(x-w/2-34,y-11,w+46,22,11);ctx.fill();   // 2차 냄새나는 승객: 남은 숨 (작은 게이지)
    ctx.font="800 12px "+FONT;ctx.textAlign="left";ctx.fillStyle="#fff";ctx.fillText("숨",x-w/2-24,y+1);ctx.fillStyle="#3a4656";ctx.beginPath();ctx.roundRect(x-w/2,y-4,w,8,4);ctx.fill();
    ctx.fillStyle=m.cd?"#8a949e":m.f<.3?"#E5484D":"#4FC3F7";ctx.beginPath();ctx.roundRect(x-w/2,y-4,Math.max(0,w*m.f),8,4);ctx.fill();
    if(m.hold){ctx.strokeStyle="#4FC3F7";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-w/2-34,y-11,w+46,22,11);ctx.stroke();}ctx.restore();}
  if(typeof FB_ON!=="undefined"&&FB_ON&&typeof STICK_ON!=="undefined"&&STICK_ON)fbOverlay(g,time);   // v1.51 08-5 이름표·화면 밖 화살표
  stopMarkDraw(g,time);   // v1.51 2026-12-28 들렀다 가기: "내릴 문" 이름표·화살표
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
  const lm=typeof loudOn==="function"&&loudOn(g);   // v1.51 dev 5차: 큰 소리 승객이 붙어 있으면 둘레의 말풍선이 묻힌다 (그 승객의 말은 위 "lbub" 말풍선으로)
  const skm=typeof spkMask==="function"&&spkMask(g)?g.spk.p:null;   // v1.51 2026-12-21 스피커로 영상 보는 승객 둘레 두 칸: 승객의 한마디가 "♪♬"로 묻힌다 (그 승객의 말은 그대로)
  for(const e of g.ps)if(e.bubble&&!lm){const sx=e.seat?e.seat.x:e.x,sy=e.seat?e.seat.y:e.y,q=proj(X(sx),e.seat?1.5:e.flrL?.8:1.85,Z(sy));if(q)bubble(q[0],q[1],skm&&e!==skm?"♪♬":e.bubble,false);}   // v1.51 2026-12-24: 바닥에 누운 승객의 "으음…"(07-19 뒤척임)은 몸 가까이 (서 있는 머리 높이면 화면 위 표시판에 가렸다)
  if(P.bubble){const q=proj(X(P.x),1.9,Z(P.y));bubble(clamp(q?q[0]:W/2,170,W-170),clamp(q?q[1]:0,g.stop&&g.stop.cue?290:H*.3,H-200),P.bubble,true);}   // 들를 역 안내 칸(158~245)이 떠 있으면 그 아래로   // 내 독백: 어깨 너머 시점에서는 머리 위가 화면 밖이라 화면 안으로 당겨 그린다 (2026-12-04)
  for(const f of g.fx){ctx.globalAlpha=1-f.t/1.3;ctx.fillStyle="#007a38";ctx.strokeStyle="#fff";ctx.lineWidth=4;ctx.font="800 22px "+FONT;ctx.textAlign="center";const y=H*.42-f.t*40;ctx.strokeText(f.txt,W/2,y);ctx.fillText(f.txt,W/2,y);ctx.globalAlpha=1;}
  if(R.W&&R.W.rf)for(const f of R.W.rf){const q=proj(f.x,f.y,f.z);if(!q)continue;ctx.globalAlpha=.75;ctx.fillStyle="rgba(20,24,28,.6)";ctx.beginPath();ctx.arc(q[0],q[1]-6,9,0,TAU);ctx.fill();ctx.fillStyle=f.k>=1?"#F2B705":"#dfe6ea";ctx.font="800 12px "+FONT;ctx.textAlign="center";ctx.fillText(f.k>=1?"↑":"…",q[0],q[1]-5);ctx.globalAlpha=1;}   // v1.5 08-7 창에 비친 등 뒤 승객의 낌새 (1단계 …, 일어설 자세 ↑)
  if(CT()){const p=g.ctlTag;   // 조작 개선 시험 01-2: 흘끗은 머리 위 이름표 한 줄 (자세히 보면 오른쪽 아래에 카드 전체)
    if(p&&p===focus&&g.ps.includes(p)&&p.state!=="gone"){const sx=p.seat?p.seat.x:p.x,sy=p.seat?p.seat.y:p.y,q=headQ(p,.53)||proj(X(sx),p.seat?1.62:2.05,Z(p.seat?sy:visY(p.x,p.y)));   // 머리 위 가운데 (눈 표시와 같은 기준)
      if(q){const a=ARCH[p.arch],fz=p.state==="seated"&&!spSeat(p.seat)&&!P.seat,t=(a?a.label:"승객")+(fz?(g.plans.some(x=>x.seat===p.seat)?"  ·  F 찜 취소":"  ·  F 찜"):""),y=q[1]-(p.seat?64:30);
        ctx.font="800 14px "+FONT;ctx.textAlign="left";const m=ctx.measureText(t),il=m.actualBoundingBoxLeft||0,ir=m.actualBoundingBoxRight||m.width,w=il+ir+22;   // 2026-12-17 기획자 의견(글자가 왼쪽으로 치우침): 정렬 기준과 글자 폭(advance)에 기대지 않고 실제 글자 잉크의 폭으로 알약을 재고 잉크 가운데를 머리 위에 맞춘다
        ctx.fillStyle="rgba(20,24,28,.82)";ctx.beginPath();ctx.roundRect(q[0]-w/2,y-13,w,26,13);ctx.fill();ctx.fillStyle="#fff";ctx.fillText(t,q[0]+(il-ir)/2,y+5);ctx.textAlign="center";}}
    if(CTred()&&P.seat&&typeof seCamPerson==="function"){const ep=seCamPerson();   // 01-6 줄임: 옆자리 사건 쪽으로 고개를 돌리지 않고 그쪽 화면 가장자리에 화살표
      if(ep&&ep.seat){const d=angDiff(Math.atan2(ep.seat.y-P.y,ep.seat.x-P.x),P.gaze);if(Math.abs(d)>.45){const sd=d>0?1:-1,ax=sd>0?W-46:46,ay=H/2,pu=Math.sin(time*6)*4;   // 화면 오른쪽이 시선 기준 + 방향
        ctx.fillStyle="#F2B705";ctx.strokeStyle="#1f2a44";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ax+sd*(18+pu),ay);ctx.lineTo(ax-sd*(10-pu),ay-20);ctx.lineTo(ax-sd*(10-pu),ay+20);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.font="800 13px "+FONT;ctx.textAlign="center";ctx.fillStyle="#fff";ctx.strokeStyle="rgba(20,24,28,.8)";ctx.lineWidth=4;ctx.strokeText("옆자리",ax-sd*6,ay+40);ctx.fillText("옆자리",ax-sd*6,ay+40);}}}}
  if(typeof STA_ON!=="undefined"&&STA_ON&&g.staFx)staDraw(g,P);   // v1.51 02 체력 표현: 밀렸을 때 (어깨 너머: 별·글자·속도선, 1인칭: 가장자리)
  // 조준점
  ctx.fillStyle="rgba(255,255,255,.85)";ctx.strokeStyle="rgba(31,42,68,.8)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(W/2,H/2,4,0,TAU);ctx.fill();ctx.stroke();
  if(P.seat&&!g.yieldEv&&!g.se&&!(typeof estSlow==="function"&&estSlow(g))&&!(typeof choiceOpts==="function"&&choiceOpts(g))){ctx.fillStyle="rgba(255,255,255,.9)";ctx.strokeStyle="rgba(20,24,28,.7)";ctx.lineWidth=4;ctx.font="700 15px "+FONT;ctx.textAlign="center";const t="▶▶ ×"+seatSpd()+" 빨리 감기 · 휠 또는 −/= 로 배속 · X 도착까지 건너뛰기";ctx.strokeText(t,W/2,H-86);ctx.fillText(t,W/2,H-86);}   // v1.5 03: 아래의 "앉아서" 표시(#sa)와 겹치지 않게 조금 위로. 사건 띠가 뜨면 숨긴다
}
const STA_NAVY="#1f2a44",staEo=t=>1-Math.pow(1-clamp(t,0,1),3),staBack=t=>{t=clamp(t,0,1);const c=2.2;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};
function staDraw(g,P){   // 시안 91: 어깨 너머는 가안(부딪힌 자리의 별, 밀린 쪽으로 튀는 글자, 속도선), 1인칭(앉음 포함)은 나안(밀린 쪽 화면 가장자리)
  const fp=R.fp>.5||!!P.seat,fw={x:Math.cos(P.gaze),y:Math.sin(P.gaze)},ax=P.x+fw.x*60,ay=P.y+fw.y*60,A=proj(X(ax),1.2,Z(ay));
  const sv=(dx,dy)=>{const B=proj(X(ax+dx*30),1.2,Z(ay+dy*30));if(!A||!B)return {x:0,y:-1};const l=Math.hypot(B[0]-A[0],B[1]-A[1])||1;return {x:(B[0]-A[0])/l,y:(B[1]-A[1])/l};};   // 밀린 방향을 화면에서
  const body=fp?[W/2,H*.56]:(proj(X(P.x),1.15,Z(visY(P.x,P.y)))||[W/2,H*.56]);
  const star=(x,y,r,rot,fill,lw,seed)=>{let s0=seed;const rn=()=>{s0=(s0*9301+49297)%233280;return s0/233280;};ctx.beginPath();for(let i=0;i<22;i++){const a=rot+i*Math.PI/11,q=(i%2?r*.5:r)*(.82+rn()*.36);ctx[i?"lineTo":"moveTo"](x+Math.cos(a)*q,y+Math.sin(a)*q);}ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.lineJoin="round";ctx.lineWidth=lw;ctx.strokeStyle=STA_NAVY;ctx.stroke();};
  const word=(t,x,y,size,rot,a,fill)=>{if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.rotate(rot);ctx.font="900 "+Math.round(size)+"px "+FONT;ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";ctx.lineWidth=Math.max(6,size*.2);ctx.strokeStyle=STA_NAVY;ctx.strokeText(t,0,0);ctx.fillStyle=fill;ctx.fillText(t,0,0);ctx.restore();};
  const lines=(cx,cy,d,n,len,spread,t,a)=>{if(a<=0||!n)return;const px=-d.y,py=d.x;ctx.save();ctx.globalAlpha=a;ctx.lineCap="round";ctx.strokeStyle=STA_NAVY;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*spread,L=len*(.7+.3*Math.sin(i*7.3)),b0=L*(.15+.25*t),b1=L*staEo(t),x0=cx+px*o,y0=cy+py*o;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x0+d.x*b0,y0+d.y*b0);ctx.lineTo(x0+d.x*b1,y0+d.y*b1);ctx.stroke();}ctx.restore();};
  const edge=(d,r,t,a,fill)=>{const hz=Math.abs(d.x)>=Math.abs(d.y),pos=[hz?(d.x>0?W-170:170):W/2,hz?H*.32:(d.y>0?H-120:120)];if(a<=0)return pos;const ex=hz?(d.x>0?W:0):W/2,ey=hz?H*.5:(d.y>0?H:0),gr=r*(.6+1.1*staBack(t));ctx.save();ctx.globalAlpha=a;ctx.beginPath();ctx.ellipse(ex,ey,hz?gr:gr*2.4,hz?gr*2.4:gr,0,0,TAU);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=6;ctx.strokeStyle=STA_NAVY;ctx.stroke();ctx.restore();
    return pos;};
  for(const e of g.staFx){const u=e.t,d=sv(e.dx,e.dy),hot=e.kind==="kung",fade=1-clamp((u-(e.dur-.3))/.26,0,1),rot=d.x*.14,sz=(STA.size[e.kind]||60)*(.5+.5*staBack(u/.2)),yel=e.kind==="tak"?"#fff":"#F2B705";
    if(fp){const wp=edge(d,(STA.star[e.kind]||30)*.62,clamp(u/.22,0,1),fade,hot?"#E5484D":yel);word(e.w,wp[0],wp[1],sz,rot,fade,"#fff");continue;}
    const q=proj(X(e.x),e.h,Z(visY(e.x,e.y)))||body,hx=q[0],hy=q[1],r=(STA.star[e.kind]||30)*staBack(u/.13);
    if(r>2&&fade>0){ctx.save();ctx.globalAlpha=fade;star(hx,hy,r,u<.06?0:.2,u<.06?"#fff":yel,5,(e.x*7+e.y*13)|0);if(hot&&u>=.06)star(hx,hy,r*.5,.5,"#E5484D",3,(e.x*3+1)|0);ctx.restore();}   // 부딪힌 자리의 별 (쿵은 속이 붉음)
    lines(body[0]+d.x*52,body[1]+d.y*46,d,STA.lines[e.kind]||0,150,d.x?34:44,clamp(u/.26,0,1),fade);   // 밀린 쪽 속도선
    const fl=staEo(u/.24);word(e.w,clamp(hx+d.x*(60+170*fl),90,W-90),clamp(hy-70+d.y*(40+90*fl)-(d.y?0:18*fl),70,H-60),sz,rot,fade,"#fff");}   // 글자가 별에서 나와 밀린 쪽으로 튄다
  const r=g.staDrag;if(r){const d=sv(r.dx,r.dy),a=clamp(r.t/.15,0,1)*clamp(r.k,0,1),jx=Math.sin(r.t*26)*4,jy=Math.cos(r.t*32)*3,cx=fp?W/2:body[0],cy=fp?H*.55:body[1];   // 우르르: 별 없이 속도선이 이어지고 글자가 떨린다
    for(let w=0;w<3;w++){const t=((r.t-w*.3)%.9+.9)%.9/.48;if(t<1)lines(cx+d.x*40,cy+d.y*30,d,STA.lines.ururu,150,d.x?46:60,t,(1-t)*.85*a);}
    if(fp){const wp=edge(d,22,clamp(r.t/.2,0,1),a*.9,"#fff");word(STA.words.ururu,wp[0]+jx,wp[1]+jy,STA.size.ururu*1.1,d.x*.14,a,"#fff");}
    else word(STA.words.ururu,cx+d.x*150+jx,cy-70+d.y*70+jy,STA.size.ururu,d.x*.14,a,"#fff");}}
function soPasses(g){const r=R.renderer,F=R.soFx;R.pRect=null;if(!F||R.soHi<=.01)return;
  const bg=R.scene.background;R.scene.background=null;r.autoClear=false;r.clearDepth();
  const o=R.soOppId!=null&&R.units.get(R.soOppId);if(o&&F.ring.visible)F.ring.position.set(o.hold.position.x,.02,o.hold.position.z);
  R.cam.layers.set(1);r.render(R.scene,R.cam);R.cam.layers.set(0);
  const S=R.soState;if(S&&S.intro&&o&&o.hold.visible&&S.ph.n>=2&&S.ph.n<=4&&!(typeof FB_ON!=="undefined"&&FB_ON)){   // 도입: 오른쪽에서 맞수 얼굴 컷이 밀려 들어왔다 나간다 (v1.51 08-12 맞수는 fbRvDraw가 나와 맞수의 칸을 #fbcv에)
    const B=S.ph,k=B.n<2?0:B.n===2?Math.min(1,B.t/.18):B.n===3?1:Math.max(0,1-B.t/.15),pw=300,ph=230,x=Math.round(W-(pw+28)*k*(k*(3-2*k))),ty=196;
    const hd=new THREE.Vector3();o.p3.neck.getWorldPosition(hd);hd.y+=.08;let dx=R.camPos.x-hd.x,dz=R.camPos.z-hd.z;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
    const pc=F.pcam;pc.position.set(hd.x+dx*1.2-dz*.18,hd.y+.06,hd.z+dz*1.2+dx*.18);pc.lookAt(hd.x,hd.y-.12,hd.z);pc.aspect=pw/ph;pc.updateProjectionMatrix();
    r.getClearColor(F.col);const ca=r.getClearAlpha();r.setScissorTest(true);r.setScissor(x,H-ty-ph,pw,ph);r.setViewport(x,H-ty-ph,pw,ph);r.setClearColor(F.pbg,1);r.clear(true,true,false);
    r.render(R.scene,pc);r.setScissorTest(false);r.setViewport(0,0,W,H);r.setClearColor(F.col,ca);R.pRect={x,y:ty,w:pw,h:ph,k};}
  r.autoClear=true;R.scene.background=bg;}
/* ---------- v1.51 08 둘째 묶음 (index.html FB, ?dev=1) ----------
   08-1·08-2 소개 장면·작은 칸의 그 승객: 그 승객(들)만 레이어 3으로 켜 따로 둔 카메라로 그린 뒤 2D 캔버스에 옮긴다(맞수 얼굴 칸 soPasses와 같은 방법).
   본 장면을 그리기 전에 그려 옮기므로 화면에는 남지 않는다. 멀리 있어 생략된 작은 부분(lod)·가림 처리는 그리는 동안만 되돌린다. 카메라는 돌리지 않는다.
   이유 있는 빈자리는 승객이 없어 그 좌석 앞에서 본 장면. 소개 장면은 시간이 멈춰 있어 처음 한 번만 그리고, 작은 칸은 프레임마다.
   그림은 HUD 위에 따로 둔 캔버스(#fbcv)에. 08-5 이름표·가장자리 화살표(#cv)와 노란 테두리(OL 방법, 맞수·백팩 테두리와 같은 그리기), 08-10 초록 안개 */
const FBY="#e8a800",FBI_W=440,FBI_H=450,FBINK="#1f2a44",FBYEL="#F2B705";
const fbEo=u=>1-Math.pow(1-Math.max(0,Math.min(1,u)),3);
function fbShot(c,w,h,intro){   // 그 승객의 모습을 캔버스로 (없으면 null)
  const r=R.renderer,F=R.fbF||(R.fbF={cam:new THREE.PerspectiveCamera(30,1,.05,30),col:new THREE.Color(),bg:new THREE.Color("#2b3340"),bgS:new THREE.Color("#3d4a1c"),y:new THREE.Color(FBY),lit:0});
  const pc=F.cam,ps=c.ps||(c.p?[c.p]:[]),us=[];for(const p of ps){const u=p&&p.id>=0&&R.units.get(p.id);if(u&&u.hold.parent)us.push(u);}
  const stain=c.k==="stain"&&c.seat?c.seat:null;if(!stain&&!us.length)return null;if(stain&&!(R.stainM&&R.stainM.g.visible))return null;   // 얼룩 모델은 overlay에서 만들어지므로 다음 프레임에 다시
  if(stain){const sz=Math.sign(Z(stain.y))||1;pc.layers.set(0);pc.position.set(X(stain.x),1.45,Z(stain.y)-sz*(intro?1.9:1.6));pc.lookAt(X(stain.x),.5,Z(stain.y));}   // 좌석 앞(통로 쪽)에서 비스듬히 내려다봄
  else{const hd=new THREE.Vector3();for(const u of us){u.p3.neck.getWorldPosition(OLV);hd.add(OLV);}hd.multiplyScalar(1/us.length);
    const p0=ps[0],u0=us[0],ry=u0.hold.rotation.y,two=us.length>1,lying=!!(p0.flrL||p0.lie);let fx=Math.sin(ry),fz=Math.cos(ry);
    if(c.k==="backpack"){fx=-fx;fz=-fz;}   // 백팩은 등(가방) 쪽에서
    if(two){us[1].p3.neck.getWorldPosition(OLV);const ax=OLV.x-hd.x,az=OLV.z-hd.z,al=Math.hypot(ax,az)||1;fx=-az/al;fz=ax/al;if(fx*(R.camPos.x-hd.x)+fz*(R.camPos.z-hd.z)<0){fx=-fx;fz=-fz;}}   // 다툼: 둘을 잇는 선에 수직, 카메라 쪽
    const cx=R.camPos.x-hd.x,cz=R.camPos.z-hd.z,sd=fx*cz-fz*cx>0?1:-1,a=two?0:.6*sd,ca=Math.cos(a),sa=Math.sin(a),dx=fx*ca-fz*sa,dz=fx*sa+fz*ca;   // 얼굴 쪽에서 카메라 쪽으로 35도 돌린 비스듬한 앞
    const dist=(intro?2.6:1.75)*(two?1.5:1);   // 소개 장면: 머리부터 허리까지 띠 안에, 작은 칸: 머리와 어깨
    if(lying){u0.hold.getWorldPosition(OLV);const tx=(hd.x+OLV.x)/2,ty=Math.max(.2,(hd.y+OLV.y)/2),tz=(hd.z+OLV.z)/2,k=intro?1.9:1.3;   // 누운 승객: 머리와 몸 가운데를 비스듬히 위에서
      pc.position.set(tx+dx*k,ty+k*.85,tz+dz*k);pc.lookAt(tx,ty,tz);}
    else{pc.position.set(hd.x+dx*dist,hd.y+(intro?-.04:.02),hd.z+dz*dist);pc.lookAt(hd.x,hd.y-(intro?(p0.state==="seated"?.2:.08):.18),hd.z);}   // 앉은 승객은 무릎(음식 봉지·손발톱)까지
    pc.layers.set(3);}
  pc.aspect=w/h;pc.updateProjectionMatrix();
  if(!F.lit){F.lit=1;R.scene.traverse(o=>{if(o.isLight)o.layers.enable(3);});}
  const keep=[];for(const u of us){keep.push([u,!!u.ghOn,u.hold.visible]);if(u.ghOn)ghost(u,0);u.hold.visible=true;for(const o of u.d1)o.visible=true;for(const o of u.d2)o.visible=true;for(const o of u.outl)o.visible=true;u.hold.traverse(o=>o.layers.enable(3));}   // 가까운 모델로
  const bk=c.k==="bike"&&R.bk;if(bk)bk.traverse(o=>o.layers.enable(3));
  const hideU=[],stOp=[];if(stain){const sit=new Set();for(const q of G.ps)if(q.state==="seated")sit.add(q.id);for(const [id,u] of R.units)if(u.hold.visible&&!sit.has(id)){u.hold.visible=false;hideU.push(u.hold);}if(R.me&&R.me.hold&&R.me.hold.visible){R.me.hold.visible=false;hideU.push(R.me.hold);}   // 빈자리: 앞에 선 승객과 나는 잠깐 숨긴다 (앉은 양옆 승객은 그대로)
    if(R.stainM)for(const m of R.stainM.mats){stOp.push([m,m.opacity]);m.opacity=.85;}}   // 얼룩은 찍는 동안만 또렷하게
  const bg=R.scene.background;if(!stain)R.scene.background=null;r.getClearColor(F.col);const ca=r.getClearAlpha();
  r.setScissorTest(true);r.setScissor(0,H-h,w,h);r.setViewport(0,H-h,w,h);r.setClearColor(intro?F.y:c.k==="smell"?F.bgS:F.bg,1);r.clear(true,true,true);
  r.render(R.scene,pc);r.setScissorTest(false);r.setViewport(0,0,W,H);r.setClearColor(F.col,ca);R.scene.background=bg;
  for(const [u,gh,vis] of keep){u.hold.traverse(o=>o.layers.disable(3));u.hold.visible=vis;if(u.lod>=1)for(const o of u.d1)o.visible=false;if(u.lod>=2)for(const o of u.d2)o.visible=false;if(u.far)for(const o of u.outl)o.visible=false;if(gh){u.ghOn=false;ghost(u,1);}}
  if(bk)bk.traverse(o=>o.layers.disable(3));for(const h of hideU)h.visible=true;for(const [m,o] of stOp)m.opacity=o;
  const pr=r.getPixelRatio(),out=document.createElement("canvas");out.width=Math.round(w*pr);out.height=Math.round(h*pr);const x=out.getContext("2d");x.drawImage(r.domElement,0,0,out.width,out.height,0,0,out.width,out.height);   // 그린 직후에 옮긴다 (본 장면이 덮기 전)
  if(intro&&!stain){try{const im=x.getImageData(0,0,out.width,out.height),d=im.data,kr=d[0],kg=d[1],kb=d[2];for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-kr)+Math.abs(d[i+1]-kg)+Math.abs(d[i+2]-kb)<14)d[i+3]=0;x.putImageData(im,0,0);}catch(e){}}   // 소개 장면: 노란 바탕을 빼서 뒤의 빛줄기가 보이게
  return out;}
function fbPortrait(g){const c=g&&g.fbCur;if(!c||mode!=="play"){R.fbCard=null;return;}   // index.html FB: 본 장면을 그리기 바로 앞
  if(c.intro){if(!c.pimg){const im=fbShot(c,FBI_W,FBI_H,true);if(im)c.pimg=im;else if((c.ptry=(c.ptry||0)+1)>4)c.pimg="none";}}   // 못 그리면 몇 프레임 다시 해 보고 실루엣
  else{const n=performance.now();if(!R.fbCard||R.fbCardC!==c||n-(R.fbCardT||0)>32){R.fbCard=fbShot(c,300,230,false);R.fbCardC=c;R.fbCardT=n;}}}   // 작은 칸은 30fps쯤으로
function fbOutline(g){const M=typeof fbMarks==="function"?fbMarks(g):[];if(!M.length||mode!=="play")return;   // 08-5 노란 테두리: 앞사람에 가려도 비쳐 보임 (s6Outline과 같은 그리기)
  if(!OL)olInit();const r=R.renderer;OL.mO.color.setHex(0xF2B705);OL.mO.opacity=.22;OL.mB.color.setHex(0xF2B705);r.getDrawingBufferSize(OL.v);OL.U.uRes.value.copy(OL.v);OL.U.uPx.value=3.5*OL.v.y/H;
  for(const m of M)for(const p of m.ol){const u=R.units.get(p.id);if(!u||!u.hold.visible||!u.hold.parent)continue;
    const par=u.hold.parent,hid=[];u.hold.traverse(o=>{if(o!==u.hold&&o.visible&&(o.isSprite||o.isLine||o.isPoints||o.userData&&o.userData.fx)){o.visible=false;hid.push(o);}});
    OL.sc.add(u.hold);r.autoClear=false;r.clearStencil();for(const mt of[OL.mV,OL.mO,OL.mB]){OL.sc.overrideMaterial=mt;r.render(OL.sc,R.cam);}OL.sc.overrideMaterial=null;par.add(u.hold);r.autoClear=true;for(const o of hid)o.visible=true;}}
function fbPill(x,t,cx,cy,sz){x.font="800 "+(sz||15)+"px "+FONT;x.textAlign="center";x.textBaseline="middle";const w=x.measureText(t).width+26;x.fillStyle=FBYEL;x.strokeStyle=FBINK;x.lineWidth=2;x.beginPath();x.roundRect(cx-w/2,cy-13,w,26,13);x.fill();x.stroke();x.fillStyle=FBINK;x.fillText(t,cx,cy+1);return w;}
function fbOverlay(g,time){const M=typeof fbMarks==="function"?fbMarks(g):[];if(!M.length)return;let nl=0,nr=0;   // 08-5 이름표(지금 없는 유형만)와 화면 밖이면 그쪽 가장자리에 화살표와 이름
  for(const m of M){const p=m.p,wx=m.seat?X(m.seat.x):X(p.x),wz=m.seat?Z(m.seat.y):Z(visY(p.x,p.y)),q=m.seat?proj(wx,1.05,wz):headQ(p,.42)||proj(wx,2.05,wz);
    if(q&&q[0]>=10&&q[0]<=W-10&&q[1]>=10&&q[1]<=H-10){if(m.tag)fbPill(ctx,m.nm,q[0],clamp(q[1],150,H-170));continue;}   // 위 노선·게이지 판과 아래 놀이 창에 가리지 않게
    const v=R.v.set(wx,1.5,wz).applyMatrix4(R.cam.matrixWorldInverse),sd=q&&v.z<0?(q[0]<W/2?-1:1):v.x<0?-1:1,y=H*.49+(sd<0?nl++:nr++)*64,ax=sd<0?30:W-30,j=Math.sin(time*9)*5*sd;
    ctx.save();ctx.fillStyle=FBYEL;ctx.strokeStyle=FBINK;ctx.lineWidth=3;ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(ax+sd*14+j,y);ctx.lineTo(ax-sd*12+j,y-20);ctx.lineTo(ax-sd*12+j,y+20);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.font="800 15px "+FONT;const w=ctx.measureText(m.nm).width+26;fbPill(ctx,m.nm,ax-sd*(w/2+24),y);ctx.restore();}}
function stopMarkDraw(g,time){const m=typeof stopDoorMark==="function"?stopDoorMark(g):null;if(!m)return;   // v1.51 2026-12-28 내릴 문 (기획자 승인, 시안 stop_exit): 보이면 문 위에 "내릴 문", 화면 밖이면 특수 승객(fbOverlay)처럼 가장자리 화살표, 바로 뒤쪽이면 화면 아래 가운데
  const wx=X(m.x),wz=HW-.05,q=proj(wx,1.5,wz),v=R.v.set(wx,1.5,wz).applyMatrix4(R.cam.matrixWorldInverse),j=Math.sin(time*6)*4,nm="내릴 문";
  const P=g.pl,me=P.seat?{x:P.seat.x,y:P.seat.y}:P,dx=m.x-me.x,dy=m.y1-me.y,back=(dx*Math.cos(P.gaze)+dy*Math.sin(P.gaze))/(Math.hypot(dx,dy)||1)<-.5;   // 몸이 보는 쪽에서 120° 넘게 돌아 있으면 "뒤쪽" (카메라는 문 가까이 물러나 있어 카메라로는 옆으로 잡힌다)
  ctx.save();ctx.lineJoin="round";
  if(v.z<0&&q&&q[0]>=40&&q[0]<=W-40){fbPill(ctx,nm,q[0],clamp(q[1],265,H-170)+j,16);ctx.restore();return;}   // 문 창 높이(1.5m). 위의 안내 칸(#stopCue)·노선 판과 아래 손 칸에 가리지 않게
  if(back){const y=H-100+j;fbPill(ctx,nm+" · 뒤쪽",W/2,y,16);ctx.fillStyle=FBYEL;ctx.strokeStyle=FBINK;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(W/2-12,y+20);ctx.lineTo(W/2+12,y+20);ctx.lineTo(W/2,y+34);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();return;}   // 시안처럼 아래 가운데에 "뒤쪽"과 아래 화살표
  const sd=v.x<0?-1:1,y=H*.4,ax=sd<0?30:W-30,jx=Math.sin(time*9)*5*sd;   // 그 밖: 그쪽 가장자리 (특수 승객 화살표 H*.49 줄보다 위)
  ctx.fillStyle=FBYEL;ctx.strokeStyle=FBINK;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ax+sd*14+jx,y);ctx.lineTo(ax-sd*12+jx,y-20);ctx.lineTo(ax-sd*12+jx,y+20);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.font="800 16px "+FONT;const w=ctx.measureText(nm).width+26;fbPill(ctx,nm,ax-sd*(w/2+24),y,16);ctx.restore();}
const FB_PUFF=Array.from({length:14},(_,i)=>({a:i*2.399,r:.2+.75*((i*7%14)/14),s:.75+.5*((i*5%11)/11),p:(i*11%14)/14}));
function fbFog(m,time){const c=m.p,cy=visY(c.x,c.y),cx=c.x;   // 08-10 사람 키만큼 피어오르는 초록 안개, 범위 바닥의 옅은 초록, 머리 위 냄새 줄 (바닥 물결 대신)
  const ring=(r,col)=>{ctx.beginPath();let on=false;for(let j=0;j<=28;j++){const a=j/28*TAU,q=proj(X(cx+Math.cos(a)*r),.03,Z(cy+Math.sin(a)*r));if(!q){on=false;continue;}if(on)ctx.lineTo(q[0],q[1]);else{ctx.moveTo(q[0],q[1]);on=true;}}ctx.closePath();ctx.fillStyle=col;ctx.fill();};
  ring(m.r,"rgba(140,176,52,.16)");ring(m.n,"rgba(128,164,34,.2)");
  for(const f of FB_PUFF){const life=(time*.16+f.p)%1,x=cx+Math.cos(f.a)*f.r*m.r*.92,y=cy+Math.sin(f.a)*f.r*m.r*.92,hh=.12+1.55*life,q=proj(X(x),hh,Z(y)),q2=proj(X(x),hh+.3,Z(y));if(!q||!q2)continue;
    const r0=Math.abs(q2[1]-q[1])*(1.1+1.2*life)*f.s,rad=clamp(r0,6,150),al=Math.sin(life*Math.PI)*(f.r<.5?.42:.3)*Math.min(1,Math.pow(100/Math.max(1,r0),1.5));if(al<=.01)continue;   // 카메라 가까운 조각(크게 보이는 것)은 옅게: 곁에 서도 화면을 덮지 않게
    const gr=ctx.createRadialGradient(q[0],q[1],1,q[0],q[1],rad);gr.addColorStop(0,"rgba(150,186,48,"+al.toFixed(3)+")");gr.addColorStop(.6,"rgba(136,170,52,"+(al*.55).toFixed(3)+")");gr.addColorStop(1,"rgba(130,165,60,0)");ctx.fillStyle=gr;ctx.beginPath();ctx.arc(q[0],q[1],rad,0,TAU);ctx.fill();}
  const hq=m.who&&headQ(m.who,.3);if(hq){const k=clamp((headQ(m.who,.6)||[0,hq[1]-30])[1],-1e4,1e4),sc=clamp(Math.abs(hq[1]-k)/30,.5,2.2);ctx.save();ctx.globalAlpha=.85;ctx.lineWidth=3.5*sc;ctx.lineCap="round";ctx.strokeStyle="#7f9c1f";
    for(let i=0;i<3;i++){ctx.beginPath();for(let j=0;j<=12;j++){const yy=hq[1]-j*4*sc-((time*22+i*9)%14)*sc,xx=hq[0]+(i-1)*15*sc+Math.sin(j*.7+time*4+i)*5*sc;j?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.stroke();}ctx.restore();}}
function fbSmEdge(g){const m=typeof fbSmNow==="function"?fbSmNow(g):null;if(!m)return;const e=(m.near?.6:.42)*(m.hold?.4:1),gr=ctx.createRadialGradient(W/2,H*.55,330,W/2,H*.55,760);   // 08-10 범위 안이면 화면 가장자리가 초록 (숨 참는 동안은 옅게)
  gr.addColorStop(0,"rgba(120,160,30,0)");gr.addColorStop(1,"rgba(120,160,30,"+e.toFixed(3)+")");ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);}
let FBC=null;
function fbBox(x,X0,Y0,w,h,r,f,s,lw){x.beginPath();x.roundRect(X0,Y0,w,h,r);if(f){x.fillStyle=f;x.fill();}if(s){x.lineWidth=lw||3;x.strokeStyle=s;x.stroke();}}
function fbFit(x,t,maxW,sz,wt){let s=sz;x.font=(wt||700)+" "+s+"px "+FONT;while(s>12&&x.measureText(t).width>maxW){s--;x.font=(wt||700)+" "+s+"px "+FONT;}return s;}   // 넘치면 글씨를 줄인다
function fbWrap(x,t,maxW){const out=[];let cur="";for(const wd of t.split(" ")){const n=cur?cur+" "+wd:wd;if(cur&&x.measureText(n).width>maxW){out.push(cur);cur=wd;}else cur=n;}if(cur)out.push(cur);return out;}
function fbKey(x,k,X0,Y0,dark){x.font="800 16px "+FONT;const kw=Math.max(62,x.measureText(k).width+24);fbBox(x,X0,Y0,kw,30,6,dark?"#3a4766":"#fff");x.fillStyle=dark?"#fff":"#1d2320";x.textAlign="center";x.textBaseline="alphabetic";x.fillText(k,X0+kw/2,Y0+21);return kw;}
function fbIntroDraw(x,c){const T=FB_T[c.k],t=c.t,a=fbEo(t/.25)*(1-(t>FB.introT-.2?fbEo((t-FB.introT+.2)/.2):0));if(a<=0||!T)return;   // 08-1 소개 장면 (08 문서 시안 intro 그대로: 비스듬한 띠, 왼쪽 노란 바탕에 그 승객의 상반신, 오른쪽에 글)
  x.fillStyle="rgba(12,16,24,"+(.62*a).toFixed(3)+")";x.fillRect(0,0,W,H);
  x.save();const h=330*a,y0=360-h/2;x.beginPath();x.moveTo(0,y0+22);x.lineTo(W,y0-22);x.lineTo(W,y0+h-22);x.lineTo(0,y0+h+22);x.closePath();x.save();x.clip();
  x.fillStyle="#27324a";x.fillRect(0,0,W,H);x.fillStyle="rgba(255,255,255,.045)";for(let i=-3;i<20;i++){x.beginPath();x.moveTo(i*90,H);x.lineTo(i*90+45,H);x.lineTo(i*90+330,0);x.lineTo(i*90+285,0);x.closePath();x.fill();}
  const yp=()=>{x.beginPath();x.moveTo(0,150);x.lineTo(470,150);x.lineTo(380,600);x.lineTo(0,600);x.closePath();};
  x.save();yp();x.clip();x.fillStyle=FBY;x.fillRect(0,150,470,450);x.fillStyle="rgba(255,255,255,.22)";for(let i=0;i<9;i++){x.beginPath();x.moveTo(210,340);x.lineTo(210+620*Math.cos(i*.7),340+620*Math.sin(i*.7));x.lineTo(210+620*Math.cos(i*.7+.22),340+620*Math.sin(i*.7+.22));x.closePath();x.fill();}
  const im=c.pimg;if(im&&im!=="none")x.drawImage(im,-260*(1-a),150,FBI_W,FBI_H);else{x.fillStyle="rgba(31,42,68,.55)";x.beginPath();x.arc(215-260*(1-a),330,62,0,TAU);x.fill();x.beginPath();x.roundRect(115-260*(1-a),405,200,220,60);x.fill();}   // 그 승객 (그릴 수 없으면 실루엣)
  x.restore();
  const X0=520+120*(1-a);x.textBaseline="alphabetic";fbBox(x,X0,226,150,30,15,"#fff");x.font="800 16px "+FONT;x.textAlign="center";x.fillStyle=FBINK;x.fillText("처음 보는 승객",X0+75,247);
  x.textAlign="left";const nz=fbFit(x,T.n,W-X0-40,50,900);x.fillStyle="#fff";x.fillText(T.n,X0-2,312);void nz;
  fbFit(x,T.s,W-X0-40,19,600);x.fillStyle="#d5dce6";x.fillText(T.s,X0,346);
  T.r.forEach((rw,i)=>{const y=372+i*42,kw=fbKey(x,rw[0],X0,y,i>0);fbFit(x,rw[1],W-X0-kw-54,18,700);x.fillStyle="#fff";x.textAlign="left";x.fillText(rw[1],X0+kw+14,y+21);});
  x.restore();x.lineWidth=6;x.strokeStyle=FBYEL;x.beginPath();x.moveTo(0,y0+22);x.lineTo(W,y0-22);x.moveTo(0,y0+h+22);x.lineTo(W,y0+h-22);x.stroke();x.restore();
  if(a>.9){x.font="700 16px "+FONT;x.textAlign="center";x.fillStyle="#fff";x.fillText(t<FB.skipT?"시간이 멈춰 있음":c.eg?"시간이 멈춰 있음 · 아무 키나 누르면 시작":"시간이 멈춰 있음 · 아무 키나 누르면 넘어감",640,590);if(!c.eg){x.fillStyle="rgba(255,255,255,.22)";x.fillRect(500,604,280,4);x.fillStyle=FBYEL;x.fillRect(500,604,280*Math.max(0,1-t/FB.introT),4);}}}
function fbCardDraw(x,c){const T=FB_T[c.k],t=c.t,D=FB.cardT,u=t<.25?fbEo(t/.25):t>D-.2?1-fbEo((t-D+.2)/.2):1;if(u<=0)return;   // 08-2 작은 칸 (맞수 얼굴 칸과 같은 자리·크기): 오른쪽에서 밀려 들어와 1.6초. 이름과 "키: 할 일" 한 줄
  const w=300,h=230,X0=Math.round(W-332*u),Y0=196,nm=T?T.n:c.nm||"";
  x.save();x.beginPath();x.roundRect(X0,Y0,w,h,4);x.clip();x.fillStyle=c.k==="smell"?"#3d4a1c":"#2b3340";x.fillRect(X0,Y0,w,h);
  if(R.fbCard&&R.fbCardC===c)x.drawImage(R.fbCard,X0,Y0,w,h);else{x.fillStyle="rgba(255,255,255,.12)";x.beginPath();x.arc(X0+w/2,Y0+92,40,0,TAU);x.fill();x.beginPath();x.roundRect(X0+w/2-70,Y0+140,140,120,40);x.fill();}
  x.fillStyle="rgba(255,255,255,.05)";for(let i=-4;i<12;i++){x.beginPath();x.moveTo(X0+i*44,Y0+h);x.lineTo(X0+i*44+22,Y0+h);x.lineTo(X0+i*44+140,Y0);x.lineTo(X0+i*44+118,Y0);x.closePath();x.fill();}
  x.restore();x.lineWidth=5;x.strokeStyle=FBYEL;x.strokeRect(X0,Y0,w,h);
  x.font="900 18px "+FONT;const lw=Math.min(w,x.measureText(nm).width+28);x.fillStyle=FBYEL;x.fillRect(X0-2,Y0+h-30,lw,32);x.fillStyle=FBINK;x.textAlign="center";x.textBaseline="alphabetic";fbFit(x,nm,lw-12,18,900);x.fillText(nm,X0-2+lw/2,Y0+h-8);
  if(T){x.font="700 16px "+FONT;const kwm=Math.max(62,(x.font="800 16px "+FONT,x.measureText(T.c[0]).width+24));x.font="700 16px "+FONT;const L=fbWrap(x,T.c[1],w-kwm-40),bh=Math.max(44,22+L.length*20);   // 키 칸과 할 일 (넘치면 두 줄)
    fbBox(x,X0,Y0+h+8,w,bh,8,"rgba(20,26,34,.95)",FBYEL,2.5);fbKey(x,T.c[0],X0+14,Y0+h+8+(bh-30)/2);x.font="700 16px "+FONT;x.fillStyle="#fff";x.textAlign="left";L.forEach((s,i)=>x.fillText(s,X0+kwm+26,Y0+h+8+bh/2+6+(i-(L.length-1)/2)*20));}
  else{x.font="600 15px "+FONT;const L=fbWrap(x,c.line||"",w-28),bh=36+L.length*20;   // 08-7 본편 특수 승객: "처음 보는 승객"과 설명
    fbBox(x,X0,Y0+h+8,w,bh,8,"rgba(20,26,34,.95)",FBYEL,2.5);x.textAlign="left";x.textBaseline="alphabetic";x.font="800 13px "+FONT;x.fillStyle=FBYEL;x.fillText("처음 보는 승객",X0+14,Y0+h+8+22);x.font="600 15px "+FONT;x.fillStyle="#fff";L.forEach((s,i)=>x.fillText(s,X0+14,Y0+h+8+44+i*20));}}
function fbDraw(g){   // HUD 위 캔버스 (#fbcv, z-index 8): 소개 장면·작은 칸
  if(!FBC){const fr=document.getElementById("frame");if(!fr)return;const cv2=document.createElement("canvas");cv2.id="fbcv";cv2.width=W;cv2.height=H;cv2.style.zIndex="8";cv2.style.pointerEvents="none";fr.appendChild(cv2);FBC={x:cv2.getContext("2d"),on:false};}
  const x=FBC.x,c=g&&g.fbCur,rv=!c&&fbRvLive(g),show=(!!c||rv)&&mode==="play"&&!paused;if(!show&&!FBC.on)return;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);FBC.on=show;if(!show)return;
  if(rv){fbRvDraw(x,g);return;}   // 08-12 맞수 (눈치 순간이 뜨면 작은 칸은 닫혀 겹치지 않는다)
  if(c.intro)fbIntroDraw(x,c);else fbCardDraw(x,c);}
/* ---------- v1.51 08-12~08-18 맞수 미니게임 (index.html RV, ?dev=1) ----------
   도입: 왼쪽에서 나, 오른쪽에서 맞수의 얼굴 칸(300×230)이 밀려 들어오고 아래 작은 창에 "vs 맞수 · 사정 · [S] 물러서기"와 남은 도입.
   놀이 이름·놀이: 두 칸이 380×290으로 커져 마주 보고(08 문서 시안의 자리), 뒤는 흐리고 어둡게(index.html body.fbrv), 아래 창에 그 놀이.
   엉덩이 밀기는 막대에 따라 두 칸이 밀리고, 먼저 움직이기는 "움찔"에 맞수 칸이 움찔한다. 카메라 연출 "줄임"이면 떨림을 끈다.
   얼굴 칸: 그 몸만 레이어 3으로 켜 따로 둔 카메라로, 본 장면을 그리기 전에 같은 WebGL 캔버스 한쪽에 그려 2D로 옮긴다(fbShot과 같은 방법). 30fps쯤으로 다시 그림 */
const RVW=380,RVH=290,RV_ME="#2f6fdb",RV_OP="#d93a7c";
const fbRvLive=g=>typeof FB_ON!=="undefined"&&FB_ON&&!!g&&!!g.so&&g.so.mg!=="sumo"&&!g.pl.seat&&mode==="play";   // 엉덩이 스모는 화면 전체 장면 (minigames.js)
function fbRvShot(u,side,keep){   // 한 사람의 얼굴 칸 (side -1 나: 오른쪽을 봄, +1 맞수: 왼쪽을 봄). keep: 다시 쓸 캔버스
  const r=R.renderer,F=R.rvF||(R.rvF={cam:new THREE.PerspectiveCamera(30,RVW/RVH,.05,30),col:new THREE.Color(),bg:{"-1":new THREE.Color("#2c3f63"),"1":new THREE.Color("#4a2b45")},v:new THREE.Vector3(),d:new THREE.Vector3()});
  if(!R.rvLit){R.rvLit=1;R.scene.traverse(o=>{if(o.isLight)o.layers.enable(3);});}
  const hd=F.v;u.p3.neck.getWorldPosition(hd);u.p3.neck.getWorldDirection(F.d);let fx=F.d.x,fz=F.d.z;const fl=Math.hypot(fx,fz)||1;fx/=fl;fz/=fl;   // 고개가 향한 쪽
  const a=side*.62,ca=Math.cos(a),sa=Math.sin(a),ex=fx*ca-fz*sa,ez=fx*sa+fz*ca,pc=F.cam;   // 얼굴 쪽에서 35도쯤 돌린 비스듬한 앞 (서로 마주 보게)
  const dn=Math.min(0,F.d.y);pc.position.set(hd.x+ex*1.45,hd.y+.16+dn*.9,hd.z+ez*1.45);pc.lookAt(hd.x,hd.y+.09+dn*.15,hd.z);pc.layers.set(3);   // 머리와 어깨 (목에서 조금 위를 보아 머리가 잘리지 않게. 고개를 숙이면(소심한 맞수) 그만큼 낮은 데서 얼굴을)
  const vis=u.hold.visible,gh=!!u.ghOn;u.hold.visible=true;if(gh)ghost(u,0);for(const L of[u.d1,u.d2,u.outl])if(L)for(const o of L)o.visible=true;u.hold.traverse(o=>o.layers.enable(3));
  const bg=R.scene.background;R.scene.background=null;r.getClearColor(F.col);const cA=r.getClearAlpha();
  r.setScissorTest(true);r.setScissor(0,H-RVH,RVW,RVH);r.setViewport(0,H-RVH,RVW,RVH);r.setClearColor(F.bg[side],1);r.clear(true,true,true);
  r.render(R.scene,pc);r.setScissorTest(false);r.setViewport(0,0,W,H);r.setClearColor(F.col,cA);R.scene.background=bg;
  u.hold.traverse(o=>o.layers.disable(3));u.hold.visible=vis;if(u.lod>=1)for(const o of u.d1)o.visible=false;if(u.lod>=2)for(const o of u.d2)o.visible=false;if(u.far)for(const o of u.outl)o.visible=false;if(gh){u.ghOn=false;ghost(u,1);}
  const pr=r.getPixelRatio(),out=keep||document.createElement("canvas");if(out.width!==Math.round(RVW*pr)){out.width=Math.round(RVW*pr);out.height=Math.round(RVH*pr);}
  out.getContext("2d").drawImage(r.domElement,0,0,out.width,out.height,0,0,out.width,out.height);return out;}
function fbRvShots(g){   // 본 장면을 그리기 바로 앞 (draw3D): 나와 맞수의 얼굴
  if(!fbRvLive(g)){R.rvImg=null;return;}const n=performance.now();if(R.rvImg&&R.rvImg.so===g.so&&n-R.rvImg.t<32)return;
  const so=g.so,o=R.units.get(so.opp.id),me=R.me,P=g.pl,I=R.rvImg&&R.rvImg.so===so?R.rvImg:{so,me:null,op:null};I.t=n;
  if(o&&o.hold.parent)I.op=fbRvShot(o,1,I.op);
  if(me&&me.p3){const hv=me.hold.visible,px=me.hold.position.clone(),ry=me.hold.rotation.y;   // 1인칭이면 내 몸이 숨어 있어 그 자리·시선으로 잠깐 세운다
    if(!hv){me.hold.position.set(X(P.x),0,Z(visY(P.x,P.y)));me.hold.rotation.y=Math.atan2(Math.cos(P.gaze),Math.sin(P.gaze));me.hold.updateMatrixWorld(true);}
    I.me=fbRvShot(me,-1,I.me);if(!hv){me.hold.position.copy(px);me.hold.rotation.y=ry;me.hold.visible=false;}}
  R.rvImg=I;}
function fbRvFace(x,im,X0,Y0,w,h,lab,col,bg,rot){   // 얼굴 칸 하나: 노란 테두리, 왼쪽 아래 이름표
  x.save();x.translate(X0+w/2,Y0+h/2);if(rot)x.rotate(rot);x.translate(-w/2,-h/2);x.save();x.beginPath();x.roundRect(0,0,w,h,4);x.clip();x.fillStyle=bg;x.fillRect(0,0,w,h);
  if(im)x.drawImage(im,0,0,w,h);x.restore();x.lineWidth=5;x.strokeStyle=FBYEL;x.strokeRect(0,0,w,h);
  x.font="900 18px "+FONT;const lw=x.measureText(lab).width+28;x.fillStyle=col;x.fillRect(-2,h-30,lw,32);x.fillStyle="#fff";x.textAlign="center";x.textBaseline="alphabetic";x.fillText(lab,lw/2-2,h-8);x.restore();}
function fbRvWord(x,t,cx,cy,sz,col,rot,a){if(a<=0)return;x.save();x.globalAlpha=a;x.translate(cx,cy);if(rot)x.rotate(rot);x.font="900 "+Math.round(sz)+"px "+FONT;x.textAlign="center";x.textBaseline="alphabetic";x.lineJoin="round";x.lineWidth=sz/5;x.strokeStyle=FBINK;x.strokeText(t,0,0);x.fillStyle=col;x.fillText(t,0,0);x.restore();}
function fbRvKey(x,k,X0,Y0,w,on){fbBox(x,X0,Y0,w,30,6,on?FBYEL:"#fff");x.font="800 16px "+FONT;x.fillStyle="#1d2320";x.textAlign="center";x.textBaseline="alphabetic";x.fillText(k,X0+w/2,Y0+21);}
function fbRvLine(x,X0,Y0,w,f,col){x.fillStyle="rgba(255,255,255,.22)";x.fillRect(X0,Y0,w,4);x.fillStyle=col||"#fff";x.fillRect(X0,Y0,w*Math.max(0,Math.min(1,f)),4);}
function fbRvStar(x,cx,cy,r,k){x.save();x.translate(cx,cy);x.rotate(k*.6);x.beginPath();for(let i=0;i<20;i++){const an=i/20*TAU,q=i%2?r*.7:r;x.lineTo(Math.cos(an)*q*1.25,Math.sin(an)*q*.8);}x.closePath();x.fillStyle="#e5484d";x.fill();x.lineWidth=7;x.strokeStyle="#fff";x.stroke();x.restore();}
function fbRvGame(x,g,so,a){   // 아래 놀이 창 (08 문서 시안 자리: 330,532 620×100). a: 흐림(놀이 이름 동안은 미리 보기로 흐리게)
  const m=so.mg,st=so.stage,t=st==="play"?so.pt:0,X1=560,BW=366;x.save();x.globalAlpha=a;
  fbBox(x,330,532,620,100,12,"rgba(20,26,34,.96)",FBYEL,3);x.font="900 22px "+FONT;x.fillStyle=FBYEL;x.textAlign="left";x.textBaseline="alphabetic";x.fillText(RV_NM[m],354,570);
  const sub=s=>{x.font="600 14px "+FONT;x.fillStyle="#c9d2da";x.textAlign="left";x.fillText(s,354,604);};
  if(m==="push"){const f=st==="play"?so.f:.5;fbBox(x,X1,556,BW,26,13,RV_OP);x.save();x.beginPath();x.roundRect(X1,556,BW,26,13);x.clip();x.fillStyle=RV_ME;x.fillRect(X1,556,BW*f,26);x.restore();
    x.fillStyle="rgba(255,255,255,.5)";x.fillRect(X1+BW/2-1,552,2,34);x.fillStyle="#fff";x.fillRect(X1+BW*f-3,548,6,42);
    x.font="800 15px "+FONT;x.fillStyle="#fff";x.textAlign="left";x.fillText("나",X1+10,575);x.textAlign="right";x.fillText("맞수",X1+BW-10,575);
    sub("번갈아");fbRvKey(x,"A",406,583,34,so.pk!=="KeyA");fbRvKey(x,"D",448,583,34,so.pk!=="KeyD");fbRvLine(x,X1,604,BW,1-t/RV.pushT);}
  else if(m==="first"){const go=st==="play"&&so.pt>=so.go;x.font="800 20px "+FONT;x.fillStyle=go?"#2fe07a":"#fff";x.textAlign="left";x.fillText(go?"지금! 먼저 앉기":"신호를 기다리기",X1,578);
    x.font="600 14px "+FONT;x.fillStyle="#c9d2da";x.fillText("먼저 누르면 부딪힘 · 맞수의 움찔에 속지 않기",X1,604);fbRvKey(x,"E",868,560,40,go);}
  else{const w=soGreenW(g,so),gc=soC(so,w),z=soZones(w,gc),u=st==="run"?soU(so):so.u0,seg=(p,q,col)=>{const l=Math.max(0,Math.min(1,p)),rr=Math.max(0,Math.min(1,q));if(rr>l){x.fillStyle=col;x.fillRect(X1+BW*l,558,BW*(rr-l),26);}};
    x.save();x.beginPath();x.roundRect(X1,558,BW,26,8);x.clip();seg(0,z.e0,"#7a2730");seg(z.e0,z.gs,"#d9902a");seg(z.gs,z.ge,"#18b25a");seg(z.ge,z.l1,"#d9902a");seg(z.l1,1,"#4a525c");x.restore();
    if(so.flash>0){x.strokeStyle="rgba(255,255,255,"+Math.min(1,so.flash/.45)+")";x.lineWidth=3;x.beginPath();x.roundRect(X1-3,555,BW+6,32,10);x.stroke();}
    x.fillStyle="#fff";x.fillRect(X1+BW*Math.max(0,Math.min(1,u))-3,550,6,42);sub("초록에서");fbRvKey(x,"E",424,583,40,false);}
  x.restore();}
function fbRvDraw(x,g){   // #fbcv (z-index 8)
  const so=g.so,st=so.stage,P=soPhase(so),time=performance.now()/1000,red=typeof CTred==="function"&&CTred(),[who,why]=soWho(so),im=R.rvImg&&R.rvImg.so===so?R.rvImg:{};
  if(st==="intro"){const k=P.n<2?0:P.n===2?Math.min(1,P.t/.18):1,e=k*k*(3-2*k),y=196,el=so.introT-so.intro;   // 도입: 지금의 맞수 컷처럼 눈이 마주칠 때 밀려 들어온다 (나는 왼쪽에서)
    if(e>0){fbRvFace(x,im.me,Math.round(26-330*(1-e)),y,300,230,"나",RV_ME,"#2c3f63");fbRvFace(x,im.op,Math.round(W-328+330*(1-e)),y,300,230,"맞수",RV_OP,"#4a2b45");}
    const a=fbEo(el/.25);x.save();x.globalAlpha=a;fbBox(x,300,574,680,56,12,"rgba(20,26,34,.96)",FBYEL,3);x.textBaseline="alphabetic";x.textAlign="left";x.font="900 20px "+FONT;x.fillStyle=FBYEL;const vs="vs "+who;x.fillText(vs,324,609);const vw=x.measureText(vs).width;
    {const wx=324+vw+16,wm=862-wx,t=why+(so.tut?" · 연습":"");let fs=16;x.font="600 "+fs+"px "+FONT;while(fs>12&&x.measureText(t).width>wm){fs--;x.font="600 "+fs+"px "+FONT;}x.fillStyle="#fff";x.fillText(t,wx,609);}   // 긴 사정은 글을 줄여 키 칸과 안 겹치게
    fbRvKey(x,"S",874,587,30,false);x.font="600 14px "+FONT;x.fillStyle="#9aa5b1";x.textAlign="left";x.fillText("물러서기",910,608);   // 08-17 안내는 아래 줄의 작은 글로만
    fbRvLine(x,314,622,652,so.intro/(so.introT||1),FBYEL);x.restore();return;}
  const big=st==="name"?fbEo((RV.nameT-so.nm)/.2):1,lerp2=(p,q)=>p+(q-p)*big;let off=0,jx=0,jy=0,oj=0;
  if(st==="play"&&so.mg==="push"){off=(so.f-.5)*150;if(!red){jx=Math.sin(time*46)*3;jy=Math.cos(time*39)*2;}}   // 막대만큼 두 칸이 밀린다
  if(st==="play"&&so.mg==="first"){const t=so.pt;for(const f of so.fe)if(t>f&&t<f+.3)oj=Math.sin((t-f)/.3*Math.PI)*-26;if(t>so.go)oj=-70*fbEo((t-so.go)/.5);}   // 움찔하면 맞수 칸이 나 쪽으로 튀었다 돌아감, "지금!"이면 앞으로
  const w=lerp2(300,RVW),h=lerp2(230,RVH),y=lerp2(196,160),mx=lerp2(26,150)+off,ox=lerp2(W-328,750)+off;
  fbRvFace(x,im.me,mx+jx,y+jy,w,h,"나",RV_ME,"#2c3f63");fbRvFace(x,im.op,ox-jx+oj,y-jy,w,h,"맞수",RV_OP,"#4a2b45");
  if(st==="name"){fbRvGame(x,g,so,.55);const q=1+.5*Math.max(0,1-(RV.nameT-so.nm)*5);fbRvWord(x,RV_NM[so.mg]+"!",640,520,58*q,FBYEL,-.04,1);return;}
  fbRvGame(x,g,so,1);
  if(so.mg==="push"){const q=Math.max(0,1-(so.pt-(so.hit||-9))*6);if(q>0)fbRvWord(x,"끙!",mx+w+40,250,26+10*q,"#fff",-.1,1);
    if(q>.5){x.strokeStyle="#fff";x.lineWidth=4;for(let i=0;i<4;i++){x.beginPath();x.moveTo(mx+w+18,330+i*26);x.lineTo(mx+w+46,322+i*30);x.stroke();}}}
  else if(so.mg==="first"&&st==="play"){const t=so.pt,fe=so.fe.some(f=>t>f&&t<f+.45);
    if(t>=so.go){const k=t-so.go;fbRvStar(x,640,300,130+(red?0:20*Math.sin(k*30)),red?0:k);fbRvWord(x,"지금!",640,322,70,FBYEL,-.06,1);}
    else if(fe)fbRvWord(x,"움찔",ox+oj+w/2,150,32,"#fff",.06,1);else fbRvWord(x,"…",640,310,60,"#fff",0,1);}}
/* ---------- 한 프레임 ---------- */
let lastT=0;
window.__r3=()=>R;
window.draw3D=function(time){
  if(!R)init();
  R.frame=(R.frame||0)+1;   // 고리를 누가 쥐었는지 화면마다 다시 센다
  const g=G,P=g.pl,dt=Math.min(.05,Math.max(.001,time-lastT));lastT=time;
  if(R.g!==g){for(const [id,u] of[...R.units])release(id,u);R.g=g;R.camPos.set(X(P.x),1.7,Z(P.y)+1.3);}        // 새 구간: 승객을 다시 맞춘다
  if(R.carSeq!==(g.carSeq||0)){R.carSeq=g.carSeq||0;R.camPos.set(X(P.x)-Math.cos(P.gaze)*1.6,1.9,Z(P.y)-Math.sin(P.gaze)*1.6);R.fp=0;}   // v1.5 07-3 옆 칸으로 옮기면 카메라가 객차를 가로질러 날아가지 않게 곧바로 옮긴다
  outSync(g,dt,time);   // v1.5 08 창밖 연출: 흐름·역·반대편 열차·빛
  if(typeof DAY_ON!=="undefined"&&DAY_ON)dayLight(g);   // v1.51 03-3 차 안의 빛 (창밖 빛 위에 얹음)
  // 카메라: 서 있으면 오른쪽 어깨 너머, 앉으면 1인칭
  const yaw=P.gaze,fx=Math.cos(yaw),fz=Math.sin(yaw),rx=-fz,rz=fx,px=X(P.x),pz=Z(P.seat?P.y:visY(P.x,P.y)),pt=typeof pitch3==="number"?pitch3:0;
  let cx,cy,cz,tx,ty,tz;
  if(P.seat){cx=X(P.seat.x)+fx*.02;cy=1.3;cz=Z(P.seat.y)+fz*.02;
    {const ep=typeof seCamPerson==="function"?seCamPerson():null;if(ep)R.seDx=Math.sign(ep.seat.x-P.seat.x);R.seLn=(R.seLn||0)+((ep&&!CTred()?1:0)-(R.seLn||0))*Math.min(1,dt*4);   // v1.5 03: 옆자리에서 일이 생기면 몸을 그 반대쪽으로 조금 비켜 앉아 상대의 고개·손이 보이게
      if(R.seLn>.01&&R.seDx){cx-=R.seDx*.26*R.seLn;cz+=(Z(P.seat.y)>0?-1:1)*.1*R.seLn;cy+=.06*R.seLn;}}
    tx=cx+fx*2;ty=1.22-pt*2;tz=cz+fz*2;}   // 앉은 시점: 등받이 쪽으로 물러나고 조금 높게 (개선점: 앞사람이 너무 가까움)
  else{const front=Math.abs(pz)>HW-1.3&&fz*pz>0&&Math.abs(fz)>.45;R.fr+=((front?1:0)-R.fr)*.12;   // 좌석 앞에서 좌석을 볼 때는 조금 다가간다
    // 붐빌 때 카메라 당겨 올리기 (2026-12-08 플레이 의견: 사람이 많아지니 시점을 바꿔야 할 수도. A안). 평소 카메라 자리와 나 사이에 선 승객 수를 세어(1명 0.6, 2명부터 1) 카메라를 내 머리 위쪽으로 당기고 조금 내려다본다. 거리 1.1m·높이 2.28m·내려다보는 양은 가정값
    let bn=0;for(const q of g.ps){if(q.state==="seated"||q.state==="gone"||(q.state==="boarding"&&q.step===0))continue;const qx=X(q.x)-px,qz=Z(visY(q.x,q.y))-pz,b=-(qx*fx+qz*fz);if(b<.25||b>2.1)continue;if(Math.abs(qx*rx+qz*rz-.42*b/1.95)<.42)bn++;}
    {let ct=bn>=2?1:bn?.6:0,rk=2.5;if(CT()){if(ct>0&&ct>=(R.crUp||0)-.01){R.crUp=ct;R.crT=time;}else if(time-(R.crT||-9)<CTL.crowdHold)ct=Math.max(ct,R.crUp||0);else R.crUp=ct;rk*=CTL.crowdK;}   // 조작 개선 시험 01-7: 한번 오르면 crowdHold초 유지, 오르내리는 빠르기 ×crowdK
      R.crowd=(R.crowd||0)+(ct-(R.crowd||0))*Math.min(1,dt*rk);}const cr=R.crowd,cB=CT()?CTL.camBack:1.95,cS=CT()?CTL.camSide:.42;   // 01-9 어깨 너머 카메라의 거리 (패널에서만 바꿈, 기본은 지금 값)
    const cd=lerp(lerp(cB,1.3,R.fr),1.1,cr);cx=px-fx*cd+rx*cS;cy=lerp(lerp(2.02,1.84,R.fr),2.28,cr);cz=pz-fz*cd+rz*cS;tx=px+fx*1.7+rx*.22;ty=1.05-pt*2.6-.35*cr;tz=pz+fz*1.7+rz*.22;
    // 뒤에 벽이 있어 카메라가 물러날 자리가 없으면 1인칭으로 바꾼다
    const lim=HW-.16;let room=1;if(Math.abs(cz)>lim)room=clamp((lim-Math.abs(pz))/Math.max(.001,Math.abs(cz)-Math.abs(pz)),0,1);
    if(Math.abs(cx)>HL-.2)room=Math.min(room,clamp((HL-.2-Math.abs(px))/Math.max(.001,Math.abs(cx)-Math.abs(px)),0,1));
    const fpv=typeof fpView==="function"&&fpView();   // V 키 1인칭 시점 (2026-12-10 정식 조작, 슬롯에 기억): 서 있을 때도 늘 1인칭
    {let fw=room<.42||fpv;if(CT()){fw=room<CTL.fpRoom||fpv;if(fw!==R.fpW){if(R.fpW==null||fpv||time-(R.fpWT||-9)>=CTL.fpHold){R.fpW=fw;R.fpWT=time;}else fw=R.fpW;}}   // 조작 개선 시험 01-7: 1인칭으로 바뀌는 문턱을 좁히고(그 사이는 카메라만 당김) 한번 바뀌면 fpHold초 유지
      R.fp+=((fw?1:0)-R.fp)*.2;}
    if(R.fp>.5){cx=px+fx*.1;cy=1.6;cz=pz+fz*.1;tx=px+fx*2;ty=1.45-pt*2.4;tz=pz+fz*2;
      const k=ynBobK(g);if(k&&!(CT()&&(CTred()||+CTL.shake===0))){const o=1.9*STICK.ynCam*k.v;if(k.y)ty-=o;else{tx+=rx*o;tz+=rz*o;}}}   // v1.51 2026-12-24 07-33 "네, 아니요" 1인칭: 시점이 짧고 작게 끄덕·절레 (보는 곳 1.9m 앞을 ynCam rad만큼). 카메라 연출 "줄임"이나 화면 흔들림 끔이면 움직이지 않음
    else{cx=px+(cx-px)*room;cz=pz+(cz-pz)*room;cy=lerp(1.8,cy,room);}}
  // v1.5 01-4 눈치 순간 (2026-12-14, 두 번째 플레이 의견으로 고침): 겨루는 동안 내내 내 어깨·빈자리·맞수가 한 화면에 들어오게, 둘의 가운데를 보는 어깨 너머 자리로 옮긴다(맞수가 뒤에 있으면 그쪽으로 돈다). 1인칭이면 그쪽을 보고 바늘에 맞춰 좌석 쪽으로 다가간다
  soPrep(g,P,dt,time);
  {const S=R.soState,keep=!S&&R.soAfter&&time-R.soAfter.t0<(CT()?CTL.soBack:1.1),on=(S||keep)&&!CTred();R.soK=(R.soK||0)+((on?1:0)-(R.soK||0))*Math.min(1,dt*(on?6:2.5));   // 조작 개선 시험 01-6: 줄임이면 카메라를 옮기지 않는다, 보통도 돌아오기 1.1 → soBack초
    if(S){const s=S.so.s,o=S.so.opp;R.soSeat=s;const ox=R.soVis&&R.soVis.id===o.id?R.soVis.x:X(o.x),oz=R.soVis&&R.soVis.id===o.id?R.soVis.z:Z(visY(o.x,o.y));R.soM=[(X(s.x)+ox)/2,(Z(s.y)+oz)/2];R.soSep=Math.hypot(X(s.x)-ox,Z(s.y)-oz);R.soLean=S.intro?0:clamp((S.u-S.so.u0)/Math.max(.05,S.c-S.so.u0),0,1);}
    if(R.soK>.01&&R.soM&&!P.seat){const k=R.soK,mx=R.soM[0],mz=R.soM[1],S0=R.soState?R.soState.so.s:R.soSeat||null,wz=S0?Math.sign(Z(S0.y))||1:Math.sign(fz)||1,sep=R.soSep||0;let ax=mx-px,az=mz-pz+wz*.9;const al=Math.hypot(ax,az)||1;ax/=al;az/=al;const bx=-az,bz=ax;   // 통로에서 좌석 벽 쪽을 보는 방향으로 기울여 빈자리와 맞수가 함께 들어오게
      let c2x,c2y,c2z,t2y;if(R.fp>.5){const ap=.1+.3*(R.soLean||0);c2x=px+ax*ap;c2y=1.6;c2z=pz+az*ap;t2y=.95;}
      else{const cd=1.5+.5*Math.min(2,sep),ls=S0?(X(S0.x)-px)*bx+(Z(S0.y)-pz)*bz:1,off=.85*(ls<0?-1:1);c2x=px-ax*cd+bx*off;c2y=1.95;c2z=pz-az*cd+bz*off;t2y=1.02;c2x=clamp(c2x,-HL+.2,HL-.2);c2z=clamp(c2z,-HW+.16,HW-.16);}   // 내 몸이 빈자리를 가리지 않게 빈자리 쪽으로 비켜 선다
      cx+=(c2x-cx)*k;cy+=(c2y-cy)*k;cz+=(c2z-cz)*k;tx+=(mx-tx)*k;ty+=(t2y-ty)*k;tz+=(mz-tz)*k;}}
  const fcS=typeof fcVis==="function"&&fcVis(g)?fcCam(g):null;   // v1.51 09 미니게임 장면: 옆에서 본 나와 상대로 툭 바뀌고, 끝나면 원래 시점으로 툭 돌아온다 (도는 움직임 없음)
  if(fcS){R.camPos.set(fcS.c.x,fcS.c.y,fcS.c.z);tx=fcS.t.x;ty=fcS.t.y;tz=fcS.t.z;R.fcOn=1;}
  else if(R.fcOn){R.fcOn=0;R.fcFov=1;R.camPos.set(cx,cy,cz);}
  else{let lk=P.seat?.35:.3;if(CT()){const ss=!!P.seat;if(R.ctlSs!==ss){if(R.ctlSs!=null)R.ctlTrT=time;R.ctlSs=ss;}if(time-(R.ctlTrT||-9)<CTL.sitT)lk=Math.min(1,dt*3/CTL.sitT);}   // 조작 개선 시험 01-7: 앉기·일어서기는 sitT초에 걸쳐 옮긴다
    R.camPos.lerp(V(cx,cy,cz),lk);}R.me.hide=!P.seat&&R.fp>.5&&!fcS;
  const shk=CT()?CTL.shake:1;if(CT()){const sv=Math.max(g.shake||0,(R.oppSh||0)*.1);if(shk===0&&sv>(R.ctlSh||0)+.05&&typeof ctlFlash==="function")ctlFlash();R.ctlSh=sv;}   // 조작 개선 시험 01-8: 흔들림 끔이면 흔들리는 대신 가장자리가 한 번 번쩍
  const sh=g.shake>0?(Math.random()-.5)*g.shake*.12*shk:0,osh=R.oppSh>0?R.oppSh*.012*shk:0;   // v1.5 08-2: 반대편 열차가 스칠 때 살짝 흔들림 (연출만)
  R.cam.position.set(R.camPos.x+sh+(Math.random()-.5)*osh,R.camPos.y+(Math.random()-.5)*osh*.6,R.camPos.z+(Math.random()-.5)*osh);R.cam.lookAt(tx,ty,tz);
  for(const q of R.poles){const dx=q.position.x-R.camPos.x,dz=q.position.z-R.camPos.z;q.visible=dx*dx+dz*dz>.5&&!(fcS&&fcS.hp.has(q));}   // 카메라 바로 앞의 봉은 숨긴다
  const cfl=Math.hypot(tx-R.camPos.x,tz-R.camPos.z)||1,cfx=(tx-R.camPos.x)/cfl,cfz=(tz-R.camPos.z)/cfl;   // 카메라가 보는 방향
  R.pd=P.seat?0:(px-R.camPos.x)*cfx+(pz-R.camPos.z)*cfz;                                                    // 카메라에서 나까지의 거리
  // 문
  for(const d of R.doors)d.m.position.x=d.cx+d.dir*(d.dw/4+g.door*(d.dw/2-.06));
  {const a=.02+Math.min(.1,(g.shake||0)*.04+(R.oppSh||0)*.03);for(const o of R.rings){if(o.src)o.st.visible=gapOn(o.src);if(!o.moved)o.st.rotation.set(0,0,Math.sin(time*2.1+o.k*.25+(o.src?o.src.b+.5:o.b))*a);}   // 사이 고리는 켜진 것만
    for(const m of R.zoneG.userData.gap||[])m.visible=gapOn(m.userData.src);}   // 걸린 손잡이는 열차 흔들림에 따라 조금씩 흔들린다
  endsSync(g,dt,time);   // v1.5 07 연결문과 옆 칸 미리 보기
  // 승객
  const alive=new Set();
  for(const p of g.ps){if(p.state==="gone")continue;alive.add(p.id);syncPerson(p,dt,time,R.camPos.x,R.camPos.z,cfx,cfz);}
  for(const [id,u] of[...R.units])if(!alive.has(id))release(id,u);
  if(fcS)fcHide(g,fcS);   // v1.51 09-2 두 사람을 가리는 선 승객
  if(typeof STICK_ON!=="undefined"&&STICK_ON)s6Sync(g,time);   // v1.51 2026-12-21 남은 여섯: 자전거
  syncMe(g,dt,time);soMe(g,P,dt,time);   // v1.5 01-4 눈치 순간: 내 몸이 좌석 쪽으로 기운다
  for(const o of R.rings)if(o.moved&&o.held!==R.frame&&o!==R.me.ring)restStrap(o);   // 아무도 쥐지 않은 고리는 제자리로
  {const zm=zoneMode(g);R.zoneG.visible=zm>0;if(zm)R.zoneG.userData.m.opacity=ZONE_A[zm];}   // 손잡이 영역 (20, 7단계): 늘 옅게(일시정지 설정으로 끔), 손잡이 키를 누르는 동안·흔들림 예고·튜토리얼·개발용은 진하게
  if(fcS){if(R.cam.fov!==fcS.fov){R.cam.fov=fcS.fov;R.cam.updateProjectionMatrix();}}else   // v1.51 09 장면의 시야 (끝나면 아래에서 바로 돌아감)
  {const fovT=(P.phone?54:R.soState&&!CTred()?(R.soState.intro?64:70):CT()&&!CTred()&&ctlLooking()&&!P.seat?CTL.lookFov:74)*(typeof stkZoom==="function"&&!CTred()?stkZoom(G):1);if(R.fcFov){R.fcFov=0;R.cam.fov=fovT;R.cam.updateProjectionMatrix();}else if(Math.abs(R.cam.fov-fovT)>.05){R.cam.fov+=(fovT-R.cam.fov)*Math.min(1,dt*10);R.cam.updateProjectionMatrix();}}   // 휴대폰 보는 척: 화각이 좁아진다   // 조작 개선 시험 01-3: 자세히 보는 동안 조금 당겨 본다(서 있을 때, 줄임이면 안 함). 01-6 줄임이면 눈치 순간에도 그대로
  {const m=g.tut&&g.tut.mark;R.tutM.visible=!!m;if(m){R.tutM.position.set(X(m.x),.05,Z(m.y));const k=1+Math.sin(time*5)*.12;R.tutM.scale.set(k,k,k);}}
  {const m=typeof stopDoorMark==="function"?stopDoorMark(g):null;R.stopF.visible=!!m;if(m){R.stopF.position.set(X(m.x),.035,Z((m.y0+m.y1)/2));R.stopF.material.opacity=.42+.16*Math.sin(time*4);}}   // v1.51 2026-12-28 내릴 문 앞 바닥 (안내 칸이 떠 있는 동안)
  reflSync(g);   // v1.5 08-7 창문 반사 시선
  if(typeof FB_ON!=="undefined"&&FB_ON){fbPortrait(g);fbRvShots(g);}   // v1.51 08-1·08-2 소개 장면·작은 칸의 그 승객, 08-12 맞수 놀이의 나와 맞수 얼굴 (본 장면보다 먼저 그려 옮긴다)
  if(typeof mpPre3D==="function")mpPre3D(g,R);   // v1.51 10 새 놀이 장면의 배경 (본 장면을 그리기 바로 앞에, 서 있는 사람 없이 한 번)
  R.renderer.render(R.scene,R.cam);
  if(CT()&&CTL.pick)ctlPickNow(g);else if(g.ctlPick)g.ctlPick=null;   // 조작 개선 시험: 가운데 점 아래의 승객 (방금 그린 위치로)
  if(!fcS)focusOutline(g);   // 조작 개선 시험: 보고 있는 승객의 테두리
  if(typeof STICK_ON!=="undefined"&&STICK_ON&&!fcS){s6Outline(g);bpOutline(g);if(typeof FB_ON!=="undefined"&&FB_ON)fbOutline(g);}   // v1.51 08-5 노란 테두리   // v1.51 2026-12-21 문 앞 승객: 내릴 역이 가까우면 붉은 테두리. 2026-12-24 백팩 예고: 가방 테두리
  if(!fcS)soPasses(g);   // v1.5 01-4: 어둡게 덮은 위에 맞수·빈자리 빛·나를 다시, 도입이면 맞수 얼굴 컷
  overlay(g,time);if(fcS)fcOverlay(g,time);   // v1.51 09 장면 동안은 두 이름과 말풍선만 (overlay가 3D 상태를 맞춘 뒤 덧그림을 지우고 다시)
  if(typeof FB_ON!=="undefined"&&FB_ON)fbDraw(g);   // v1.51 08-1·08-2 소개 장면·작은 칸 (HUD 위)
  if(typeof mpDraw==="function")mpDraw(g,dt);   // v1.51 10 새 놀이 장면 (화면 전체 2D 그림, minigames.js)
};
})();
