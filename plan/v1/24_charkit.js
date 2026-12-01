// 조립식 캐릭터(24 시안): 뼈대(관절)는 characters.js 와 같은 치수로 두고, 겉모습을 칸(slot)별 부품으로 나눠 붙인다.
// 칸: head(얼굴·피부) / hair / hat / acc(안경·헤드폰) / top(상의) / bottom(하의) / shoes / hands / bag / held(손에 든 것)
// 쓰는 법: const c=CharKit.create(spec); c.set("top",{type:"hoodie",color:"#7d55c7"}); c.expr("smile");
"use strict";
window.CharKit=(function(){
const T=window.THREE;if(!T)return null;
const V=(x,y,z)=>new T.Vector3(x,y,z),TAU=Math.PI*2,DEG=Math.PI/180,DOWN=V(0,-1,0);
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const INK="#1f2a44",PAPER="#fffdf4";
const col=c=>new T.Color(c),mix=(a,b,t)=>col(a).lerp(col(b),t).getStyle(),shade=(c,k)=>col(c).multiplyScalar(k).getStyle();
const lum=c=>col(c).getHSL({h:0,s:0,l:0}).l;

/* ================= 재질 ================= */
const gtex=rows=>{const d=new Uint8Array(rows.length*4);rows.forEach((r,i)=>d.set([r[0],r[1],r[2],255],i*4));const t=new T.DataTexture(d,rows.length,1,T.RGBAFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t;};
const GR={cloth:gtex([[170,170,216],[255,255,255]]),skin:gtex([[247,200,184],[255,255,255],[255,255,255]]),hair:gtex([[158,160,208],[255,255,255]])};
const MC=new Map(),OC=new Map();
function toon(color,kind,map){kind=kind||"cloth";const k=(map?map.uuid:color)+"|"+kind;let m=MC.get(k);
  if(!m){m=new T.MeshToonMaterial(map?{map,gradientMap:GR[kind]}:{color,gradientMap:GR[kind]});MC.set(k,m);}return m;}
const basic=(c,o)=>new T.MeshBasicMaterial(Object.assign({color:c},o||{}));
// 펜 선: 뒤집은 껍데기를 법선 쪽으로 밀어 그린다. 손으로 그은 듯 살짝 떨린다
function outline(th){let m=OC.get(th);if(!m){m=new T.MeshBasicMaterial({color:INK,side:T.BackSide});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <begin_vertex>","vec3 transformed = vec3(position) + normalize(normal)*("+th.toFixed(4)+"*(1.0+0.28*sin(position.y*41.0+position.x*29.0+position.z*33.0)));");};
  m.customProgramCacheKey=()=>"ol"+th;OC.set(th,m);}return m;}
const OL={body:.0105,thin:.0062,head:.0072,fine:.004};
function mesh(geo,mat,ol){const m=new T.Mesh(geo,mat);if(ol!==0)m.add(new T.Mesh(geo,outline(ol||OL.body)));return m;}
function ctex(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t;}

/* ================= 도형 ================= */
// 같은 자리의 꼭짓점 법선을 합쳐 이음매가 보이지 않게 한다
function weld(geo){geo.computeVertexNormals();const p=geo.attributes.position,n=geo.attributes.normal,map=new Map();
  for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*2e4)+","+Math.round(p.getY(i)*2e4)+","+Math.round(p.getZ(i)*2e4);let e=map.get(k);if(!e)map.set(k,e={x:0,y:0,z:0,ids:[]});e.x+=n.getX(i);e.y+=n.getY(i);e.z+=n.getZ(i);e.ids.push(i);}
  for(const e of map.values()){const l=Math.hypot(e.x,e.y,e.z)||1;for(const i of e.ids)n.setXYZ(i,e.x/l,e.y/l,e.z/l);}n.needsUpdate=true;return geo;}
function bgeo(pos,uv,idx){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);return g;}
function flip(idx){for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t;}}
const cr=(p0,p1,p2,p3,t)=>.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);
const KF=["y","rx","rz","x","z","n"],KD={x:0,z:0,n:2};
function rings(keys,sub){const out=[],N=keys.length,g=(i,f)=>{const k=keys[clamp(i,0,N-1)];return k[f]===undefined?(f==="rz"?k.rx:KD[f]):k[f];};
  for(let i=0;i<N-1;i++)for(let s=0;s<sub;s++){const t=s/sub,o={t:(i+t)/(N-1)};for(const f of KF)o[f]=cr(g(i-1,f),g(i,f),g(i+1,f),g(i+2,f),t);o.rx=Math.max(o.rx,4e-4);o.rz=Math.max(o.rz,4e-4);out.push(o);}
  const o={t:1};for(const f of KF)o[f]=g(N-1,f);out.push(o);return out;}
const sp=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
// 단면(타원~둥근 네모)을 높이 따라 이어 붙인 덩어리. 앞 중심이 u=.5, 이음매는 등 쪽
function loft(keys,o){o=o||{};const S=o.S||24,R=rings(keys,o.sub||4),N=R.length,pos=[],uv=[],idx=[],y0=R[0].y,y1=R[N-1].y;
  for(let j=0;j<N;j++){const r=R[j],e=2/r.n;for(let i=0;i<=S;i++){const a=(i/S-.5)*TAU,m=o.mod?o.mod(a,r.t,r):1;
    pos.push(r.x+sp(Math.sin(a),e)*r.rx*m,r.y,r.z+sp(Math.cos(a),e)*r.rz*m);uv.push(i/S,o.vy?(r.y-y0)/(y1-y0):r.t);}}
  for(let j=0;j<N-1;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+1,c=a+S+1,d=c+1;idx.push(a,b,c,b,d,c);}
  for(const j of[0,N-1]){const r=R[j],ci=pos.length/3;pos.push(r.x,r.y,r.z);uv.push(.5,j?1:0);for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+1;if(j)idx.push(a,b,ci);else idx.push(a,ci,b);}}
  if(y1<y0)flip(idx);return weld(bgeo(pos,uv,idx));}
// 앞이 트인 옷(재킷·가디건·조끼): 두께가 있는 껍데기. open(ring) 은 앞 트임의 반각(라디안). u=0/1 이 앞섶, .5 가 등
function shell(keys,o){const S=o.S||30,R=rings(keys,o.sub||4),N=R.length,th=o.thick||.012,L=2*(S+1),pos=[],uv=[],idx=[];
  for(let j=0;j<N;j++){const r=R[j],e=2/r.n,a0=o.open(r);for(let k=0;k<L;k++){const out=k<=S,i=out?k:L-1-k,a=a0+(TAU-2*a0)*i/S,d=out?0:th;
    pos.push(r.x+sp(Math.sin(a),e)*(r.rx-d),r.y,r.z+sp(Math.cos(a),e)*(r.rz-d));uv.push(a/TAU,(r.y-R[0].y)/(R[N-1].y-R[0].y));}}
  for(let j=0;j<N-1;j++)for(let k=0;k<L;k++){const a=j*L+k,b=j*L+(k+1)%L,c=a+L,d=b+L;idx.push(a,b,c,b,d,c);}
  for(const j of[0,N-1])for(let i=0;i<S;i++){const a=j*L+i,b=a+1,c=j*L+L-1-i,d=c-1;if(j)idx.push(a,b,c,b,d,c);else idx.push(a,c,b,b,c,d);}
  return weld(bgeo(pos,uv,idx));}
// 양끝이 둥근 팔다리. 관절(원점)에서 -y 로 len 만큼
function limbKeys(r0,r1,len){return [{y:r0*.62,rx:r0*.42},{y:r0*.38,rx:r0*.85},{y:0,rx:r0},{y:-len*.5,rx:(r0+r1)/2},{y:-len,rx:r1},{y:-len-r1*.55,rx:r1*.84},{y:-len-r1*.92,rx:r1*.38}];}
const GC=new Map();
function cached(key,make){let g=GC.get(key);if(!g){g=make();GC.set(key,g);}return g;}
const limbGeo=(r0,r1,len,mod)=>cached("limb|"+r0+"|"+r1+"|"+len+"|"+(mod?mod.k:""),()=>loft(limbKeys(r0,r1,len),{S:18,sub:3,mod:mod&&mod.f}));
// 납작한 판(옷깃, 넥타이, 사원증, 주머니): XY 평면의 윤곽을 Z 로 밀어낸다
function plate(pts,depth,bevel){const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();bevel=bevel===undefined?.004:bevel;
  const g=new T.ExtrudeGeometry(s,{depth:depth||.008,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:8});g.translate(0,0,-(depth||.008)/2);return g;}
const ball=(r,sx,sy,sz)=>{const g=new T.SphereGeometry(r,18,14);if(sx!==undefined)g.scale(sx,sy,sz);return g;};

/* ================= 머리 ================= */
const HR=.13;   // 머리 반지름(목 그룹 안의 길이. 목 그룹을 b.head 배로 키운다)
// 단위 구를 머리 모양으로: 턱으로 갈수록 좁아지고 볼은 통통하게, 뒤통수는 조금 길게
function headPt(x,y,z){if(y<0){const k=-y;x*=1-.02*k-.13*k*k;z*=z>0?1-.02*k-.08*k*k:1-.18*k*k;y*=.9;if(z>0)z+=.03*k*(1-k)*2;}
  else y*=1.02;return [x*1.07,y,z*(z<0?1.04:.98)];}
function headGeo(){return cached("head",()=>{const g=new T.SphereGeometry(1,40,28),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=headPt(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,q[0]*HR,q[1]*HR,q[2]*HR);}return weld(g);});}
// 얼굴 위 한 점(방위각, 고도 → 머리 좌표). 안경·코·소품 자리 잡을 때 쓴다
function onHead(az,el,k){const a=az*DEG,e=el*DEG,q=headPt(Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a));k=(k||1)*HR;return V(q[0]*k,q[1]*k,q[2]*k);}
// 그린 얼굴을 붙이는 곡면 조각: 방위각 ±62°, 고도 -56°~+40° (1°=4px, 496×384)
const FAZ=62,FE0=-56,FE1=40,FW=496,FH=384,fx=az=>FW/2+az*4,fy=el=>(FE1-el)*4;
function faceGeo(){return cached("face",()=>{const NX=30,NY=24,pos=[],uv=[],idx=[];
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const p=onHead(lerp(-FAZ,FAZ,i/NX),lerp(FE0,FE1,j/NY),1.006);pos.push(p.x,p.y,p.z);uv.push(i/NX,j/NY);}
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;idx.push(a,b,c,b,d,c);}return weld(bgeo(pos,uv,idx));});}

/* ---------- 표정 ---------- */
// open 눈 뜬 정도, tilt 눈꺼풀 기울기(+ 면 미간 쪽이 내려감), dx·dy 눈동자 치우침, iris 눈동자 크기, brow [높이, 기울기(+ 화남 / - 걱정)]
const EXPR={
  neutral:{name:"기본",open:.88,brow:[0,0],mouth:"soft"},
  smile:{name:"웃음",eye:"up",brow:[-3,-.08],mouth:"grin",blush:1},
  sleepy:{name:"졸림",open:.42,brow:[5,-.16],mouth:"yawn"},
  asleep:{name:"잠듦",eye:"down",brow:[5,-.1],mouth:"o",mark:"zz"},
  annoyed:{name:"짜증",open:.6,tilt:.26,brow:[9,.42],mouth:"frown",mark:"anger"},
  surprised:{name:"놀람",open:1.14,iris:.66,brow:[-13,-.06],mouth:"O"},
  glance:{name:"곁눈질",open:.8,dx:1.6,brow:[-1,.06],browL:[-7,-.05],mouth:"flat"},
  awkward:{name:"민망",open:.82,dx:-1.1,dy:.6,brow:[1,-.4],mouth:"wavy",mark:"sweat",blush:1},
};
const FTX=new Map();
function faceTex(f,name){const key=JSON.stringify(f)+name;let t=FTX.get(key);if(t)return t;const e=EXPR[name]||EXPR.neutral;
  t=ctex(FW,FH,x=>{x.lineCap="round";x.lineJoin="round";const C=FW/2,EY=fy(-9),DX=25.5*4,ew=(f.eyeW||1)*34,eh=(f.eyeH||1)*41;
    const iris=f.iris||"#4a3024",browC=f.brow||"#2b2530",line=f.line||INK,skinD=shade(f.skin,.74);
    // 볼: 빨간 펜 빗금
    if(f.blush||e.blush){x.strokeStyle="#ff6f8c";x.globalAlpha=f.blush&&e.blush?1:.85;x.lineWidth=4.5;for(const s of[-1,1])for(let i=-1;i<=1;i++){x.beginPath();x.moveTo(C+s*146+i*13-5,fy(-26)+9);x.lineTo(C+s*146+i*13+5,fy(-26)-9);x.stroke();}x.globalAlpha=1;}
    for(const s of[-1,1]){const cx=C+s*DX,cy=EY;
      if(e.eye==="up"||e.eye==="down"){x.strokeStyle=line;x.lineWidth=7.5;x.beginPath();
        if(e.eye==="up"){x.moveTo(cx-ew,cy+7);x.quadraticCurveTo(cx,cy-21,cx+ew,cy+7);}else{x.moveTo(cx-ew,cy-1);x.quadraticCurveTo(cx,cy+19,cx+ew,cy-1);}x.stroke();
        if(f.lash){x.lineWidth=4.5;x.beginPath();x.moveTo(cx+s*ew,cy+(e.eye==="up"?7:-1));x.lineTo(cx+s*(ew+11),cy+(e.eye==="up"?12:-7));x.stroke();}continue;}
      const big=Math.max(1,e.open),w=ew*big,h=eh*big,op=Math.min(1,e.open),lidY=cy-h+(1-op)*2*h*.86,tl=(e.tilt||0)*-s,ly=px=>lidY+tl*(px-cx);
      x.save();x.beginPath();x.ellipse(cx,cy,w,h,0,0,TAU);x.clip();x.beginPath();x.moveTo(cx-w-4,ly(cx-w-4));x.lineTo(cx+w+4,ly(cx+w+4));x.lineTo(cx+w+4,cy+h+4);x.lineTo(cx-w-4,cy+h+4);x.closePath();x.clip();
      x.fillStyle="#ffffff";x.fillRect(cx-w-4,cy-h-4,2*w+8,2*h+8);
      const ir=ew*.72*(e.iris||1),ix=cx+(e.dx||0)*(w-ir)*.95+s*-1,iy=cy+4+(e.dy||0)*(h-ir)*.6;
      x.fillStyle=iris;x.beginPath();x.arc(ix,iy,ir,0,TAU);x.fill();
      {const g=x.createLinearGradient(0,iy-ir,0,iy+ir);g.addColorStop(0,"rgba(12,10,20,.75)");g.addColorStop(.6,"rgba(12,10,20,.1)");g.addColorStop(1,"rgba(255,220,180,.18)");x.fillStyle=g;x.beginPath();x.arc(ix,iy,ir,0,TAU);x.fill();}
      x.fillStyle="#15121c";x.beginPath();x.arc(ix,iy,ir*.46,0,TAU);x.fill();
      x.fillStyle="#ffffff";x.beginPath();x.arc(ix-ir*.36,iy-ir*.4,ir*.3,0,TAU);x.fill();x.beginPath();x.arc(ix+ir*.34,iy+ir*.36,ir*.13,0,TAU);x.fill();
      x.fillStyle="rgba(31,42,68,.16)";x.fillRect(cx-w-4,ly(cx)-6,2*w+8,13);x.restore();
      // 눈꺼풀 선과 속눈썹
      x.strokeStyle=line;x.lineWidth=f.lash?8.5:7.5;x.beginPath();
      if(op>.78&&!e.tilt)x.ellipse(cx,cy,w+1,h+1,0,Math.PI*1.07,Math.PI*1.93);
      else{const k=clamp((lidY-cy)/h,-1,1),xw=w*Math.sqrt(1-k*k)+3;x.moveTo(cx-xw,ly(cx-xw));x.quadraticCurveTo(cx,ly(cx)-3,cx+xw,ly(cx+xw));}
      x.stroke();
      if(f.lash){x.lineWidth=4.5;x.beginPath();x.moveTo(cx+s*(w-1),cy-h*.34);x.lineTo(cx+s*(w+11),cy-h*.62);x.stroke();}
      x.lineWidth=3;x.globalAlpha=.5;x.beginPath();x.ellipse(cx,cy,w-2,h,0,Math.PI*.28,Math.PI*.72);x.stroke();x.globalAlpha=1;
      if(f.bag){x.strokeStyle=skinD;x.lineWidth=3;x.beginPath();x.moveTo(cx-w+4,cy+h+9);x.quadraticCurveTo(cx,cy+h+15,cx+w-4,cy+h+9);x.stroke();}
      if(f.wrinkle){x.strokeStyle=skinD;x.lineWidth=3;for(const k of[-1,1]){x.beginPath();x.moveTo(cx+s*(w+9),cy+k*7);x.lineTo(cx+s*(w+21),cy+k*13);x.stroke();}}}
    // 눈썹
    x.strokeStyle=browC;x.lineWidth=f.browW||12;for(const s of[-1,1]){const b=(s<0&&e.browL)||e.brow||[0,0],cx=C+s*DX,by=fy(9.5)+b[0]-(Math.max(1,e.open)-1)*40,xi=cx-s*28,xo=cx+s*33;
      x.beginPath();x.moveTo(xi,by+b[1]*26);x.quadraticCurveTo(cx,by-7-Math.abs(b[1])*3,xo,by-b[1]*10+3);x.stroke();}
    // 코
    x.strokeStyle=skinD;x.lineWidth=4;x.beginPath();x.moveTo(C-1,fy(-20));x.quadraticCurveTo(C-9,fy(-25),C+3,fy(-26.5));x.stroke();
    // 입
    const MY=fy(-36);x.strokeStyle=line;x.lineWidth=6.5;x.translate(C,MY);x.scale(1.25,1.25);x.translate(-C,-MY);x.fillStyle="#8a2c3a";x.beginPath();
    switch(e.mouth){
      case"grin":x.moveTo(C-27,MY-8);x.quadraticCurveTo(C,MY-2,C+27,MY-8);x.quadraticCurveTo(C+21,MY+22,C,MY+22);x.quadraticCurveTo(C-21,MY+22,C-27,MY-8);x.fill();x.stroke();x.fillStyle="#ff93a2";x.beginPath();x.ellipse(C,MY+15,11,6,0,0,TAU);x.fill();break;
      case"flat":x.moveTo(C-15,MY);x.lineTo(C+15,MY);x.stroke();break;
      case"frown":x.moveTo(C-17,MY+7);x.quadraticCurveTo(C+1,MY-10,C+17,MY+4);x.stroke();break;
      case"O":x.ellipse(C,MY+4,9,13,0,0,TAU);x.fill();x.stroke();break;
      case"o":x.ellipse(C,MY+2,5,6,0,0,TAU);x.fill();x.stroke();break;
      case"yawn":x.ellipse(C,MY+5,12,15,0,0,TAU);x.fill();x.stroke();x.fillStyle="#ff93a2";x.beginPath();x.ellipse(C,MY+13,7,5,0,0,TAU);x.fill();break;
      case"wavy":x.moveTo(C-15,MY);x.bezierCurveTo(C-8,MY-9,C-5,MY+8,C,MY);x.bezierCurveTo(C+5,MY-8,C+9,MY+8,C+15,MY-1);x.stroke();break;
      default:x.moveTo(C-21,MY-3);x.quadraticCurveTo(C,MY+12,C+21,MY-3);x.stroke();}
    x.setTransform(1,0,0,1,0,0);
    if(f.wrinkle){x.strokeStyle=skinD;x.lineWidth=3.5;for(const s of[-1,1]){x.beginPath();x.moveTo(C+s*36,fy(-22));x.quadraticCurveTo(C+s*47,fy(-29),C+s*39,fy(-37));x.stroke();}}
    // 만화 기호
    if(e.mark==="anger"){x.strokeStyle="#e5484d";x.lineWidth=5;const ax=C+128,ay=fy(22);for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]]){x.beginPath();x.moveTo(ax+a*5,ay+b*15);x.quadraticCurveTo(ax+a*5,ay+b*5,ax+a*15,ay+b*5);x.stroke();}}
    if(e.mark==="sweat"){const ax=C+150,ay=fy(12);x.fillStyle="#9fd8ff";x.strokeStyle=line;x.lineWidth=3.5;x.beginPath();x.moveTo(ax,ay-17);x.bezierCurveTo(ax+13,ay+2,ax+9,ay+14,ax,ay+14);x.bezierCurveTo(ax-9,ay+14,ax-13,ay+2,ax,ay-17);x.fill();x.stroke();}
  });FTX.set(key,t);return t;}

/* ---------- 머리카락 ---------- */
// 머리카락은 정수리에서 내려오는 껍데기 하나: edge(방위각)=끝나는 호 길이(도). 90°(귀 높이)를 넘으면 drop 만큼 곧게 늘어진다
const keyf=(pts)=>az=>{az=((az+180)%360+360)%360-180;const a=Math.abs(az);for(let i=1;i<pts.length;i++)if(a<=pts[i][0]){const t=(a-pts[i-1][0])/(pts[i][0]-pts[i-1][0]);return lerp(pts[i-1][1],pts[i][1],sm(t));}return pts[pts.length-1][1];};
const bump=(az,c,w)=>{let d=((az-c+180)%360+360)%360-180;d=Math.abs(d)/w;return d>=1?0:.5+.5*Math.cos(d*Math.PI);};
const tri=x=>Math.abs(((x%1)+1)%1*2-1);
const HAIR={
  // 단정한 옆가르마 (주인공, 직장인)
  neat:{off:.085,edge:az=>keyf([[0,60],[34,63],[56,76],[70,91],[86,85],[106,100],[150,118],[180,122]])(az)+12*bump(az,-34,44)-7*bump(az,30,22)+3*tri(az/17)*bump(az,-20,62),
        vol:(az,s)=>.05*bump(az,-25,95)*Math.sin(clamp(s/75,0,1)*Math.PI)+.03*Math.sin(clamp(s/110,0,1)*Math.PI)},
  // 앞머리를 내린 댄디컷 (대학생)
  dandy:{off:.1,edge:az=>keyf([[0,73],[42,76],[62,92],[88,96],[112,108],[180,119]])(az)+6*tri(az/15+.25)*bump(az,0,66),vol:(az,s)=>.06*Math.sin(clamp(s/95,0,1)*Math.PI)},
  // 부스스한 머리
  messy:{off:.1,edge:az=>keyf([[0,70],[45,74],[66,94],[90,92],[115,108],[180,120]])(az)+11*tri(az/21+.1)-4,vol:(az,s)=>.07*Math.sin(clamp(s/90,0,1)*Math.PI)+.035*Math.sin(az*DEG*7+1)*Math.sin(clamp(s/80,0,1)*Math.PI)},
  // 단발
  bob:{off:.095,curl:.22,drop:az=>sm((Math.abs(az)-52)/14),edge:az=>keyf([[0,75],[50,77],[62,150],[120,156],[180,150]])(az)+4*tri(az/13)*bump(az,0,50),vol:(az,s)=>.045*Math.sin(clamp(s/100,0,1)*Math.PI)},
  // 긴 머리, 가운데 가르마
  long:{off:.09,curl:.1,drop:az=>sm((Math.abs(az)-40)/14),edge:az=>keyf([[0,50],[22,62],[40,92],[52,205],[110,222],[180,232]])(az),vol:(az,s)=>.04*Math.sin(clamp(s/100,0,1)*Math.PI)-.03*bump(az,0,12)*sm(1-s/60)},
  // 묶은 머리
  pony:{off:.075,edge:az=>keyf([[0,57],[36,60],[60,78],[71,99],[85,84],[108,98],[180,112]])(az)+3*tri(az/14)*bump(az,0,50),vol:(az,s)=>.03*Math.sin(clamp(s/100,0,1)*Math.PI),tail:1},
  // 뽀글 파마
  perm:{off:.17,edge:az=>keyf([[0,62],[50,70],[70,96],[100,104],[180,114]])(az)+5*Math.sin(az*DEG*10),vol:(az,s)=>.055*Math.sin(az*DEG*10+Math.floor(s/26)*1.6)*Math.sin(s/26*Math.PI)},
  // 숱 없는 머리 (어르신)
  thin:{off:.035,edge:az=>keyf([[0,34],[40,44],[62,78],[90,88],[180,114]])(az),vol:()=>0},
};
function hairPt(az,s,off,drop,curl){const a=az*DEG,q=(th)=>headPt(Math.sin(th)*Math.sin(a),Math.cos(th),Math.sin(th)*Math.cos(a)),k=1+off;
  let p=q(Math.min(s,179)*DEG);p=[p[0]*k,p[1]*k+(s<90?off*.25*Math.cos(s*DEG):0),p[2]*k];
  if(s>90&&drop>0){const e=q(Math.PI/2),d=(s-90)*DEG,c=1-curl*sm(d/1.15)*sm(d/1.15);p=[lerp(p[0],e[0]*k*c,drop),lerp(p[1],-d*1.02,drop),lerp(p[2],e[2]*k*c,drop)];}return p;}
function hairGeo(style,flat){return cached("hair|"+style+"|"+(flat?1:0),()=>{const st=HAIR[style],S=120,TN=20,pos=[],uv=[],idx=[],W=TN+2;
  for(let i=0;i<=S;i++){const az=-180+360*i/S,e=st.edge(az),dr=st.drop?st.drop(az):0;
    for(let j=0;j<W;j++){const lip=j===TN+1,t=lip?1:j/TN,s=t*e*(lip?.985:1);let off=lip?-.03:(flat?.045:st.off+(st.vol?st.vol(az,s):0))*sm(t*7+.25);
      const p=hairPt(az,s,off,dr,st.curl||0);pos.push(p[0]*HR,p[1]*HR,p[2]*HR);uv.push(i/S,Math.min(1,s/240));}}
  for(let i=0;i<S;i++)for(let j=0;j<W-1;j++){const a=i*W+j,b=a+W,c=a+1,d=b+1;idx.push(a,c,b,b,c,d);}return weld(bgeo(pos,uv,idx));});}
const HTX=new Map();
function hairTex(c){let t=HTX.get(c);if(t)return t;const dark=lum(c)<.25,hi=dark?mix(c,"#8e9cc8",.5):mix(c,"#fff3d6",.5),lo=mix(c,"#0c0e18",.4),y=s=>256-s/240*256;
  t=ctex(1024,256,(x,W,H)=>{x.fillStyle=c;x.fillRect(0,0,W,H);{const g=x.createLinearGradient(0,y(60),0,y(240));g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,dark?"rgba(0,0,0,.28)":"rgba(40,20,30,.22)");x.fillStyle=g;x.fillRect(0,0,W,H);}
    x.strokeStyle=lo;x.lineWidth=2.4;x.lineCap="round";x.globalAlpha=.4;for(let i=0;i<46;i++){const u=i*W/46+((i*53)%11),a=18+((i*31)%40),b=a+26+((i*17)%50);x.beginPath();x.moveTo(u,y(a));x.quadraticCurveTo(u+5,y((a+b)/2),u+((i%3)-1)*7,y(b));x.stroke();}
    x.globalAlpha=.42;x.fillStyle=hi;const N=30;for(let k=0;k<N;k++){if(k%5===3)continue;const x0=k*W/N,w=W/N*(.7+((k*13)%7)/14),j=(k*7)%5-2;   // 윤기: 들쭉날쭉한 띠
      x.beginPath();x.moveTo(x0+w*.1,y(44+j));x.lineTo(x0+w*.9,y(43+j));x.lineTo(x0+w*.7,y(53+j*2));x.lineTo(x0+w*.3,y(51+j*2));x.closePath();x.fill();}
    x.globalAlpha=1;});HTX.set(c,t);return t;}
// 끝이 뾰족한 머리 다발(묶은 머리, 삐친 머리): 곡선을 따라 납작한 단면을 잇는다
function blade(pts,w,th){const cv=new T.CatmullRomCurve3(pts),N=16,K=10,pos=[],uv=[],idx=[];
  for(let j=0;j<=N;j++){const t=j/N,c=cv.getPoint(t),tg=cv.getTangent(t),o=c.clone().normalize(),n=o.sub(tg.clone().multiplyScalar(o.dot(tg))).normalize(),b=new T.Vector3().crossVectors(tg,n),pr=Math.pow(Math.sin(Math.PI*clamp(t*.82+.16,0,1)),.75)*(j===N?.02:1);
    for(let k=0;k<=K;k++){const a=k/K*TAU,p=c.clone().addScaledVector(b,Math.cos(a)*w*pr).addScaledVector(n,Math.sin(a)*th*pr);pos.push(p.x,p.y,p.z);uv.push(k/K,.2+t*.5);}}
  for(let j=0;j<N;j++)for(let k=0;k<K;k++){const a=j*(K+1)+k,b=a+1,c=a+K+1,d=c+1;idx.push(a,c,b,b,c,d);}
  const ci=pos.length/3,c0=cv.getPoint(0);pos.push(c0.x,c0.y,c0.z);uv.push(.5,.2);for(let k=0;k<K;k++)idx.push(k,k+1,ci);return weld(bgeo(pos,uv,idx));}


/* ================= 뼈대 ================= */
// 치수와 관절 이름은 characters.js 의 person() 과 같다 (게임의 자세·손 뻗기 코드를 그대로 쓰려고)
function reach(arm,Tg){const v=Tg.clone().sub(arm.S);let d=Math.min(v.length(),arm.a+arm.b-.004);const dir=v.normalize();
  const A=Math.acos(clamp((arm.a*arm.a+d*d-arm.b*arm.b)/(2*arm.a*d),-1,1)),pole=V(arm.side*.9,-1,-.45).normalize(),n=new T.Vector3().crossVectors(dir,pole).normalize(),u=dir.clone().applyAxisAngle(n,A);
  arm.sh.quaternion.setFromUnitVectors(DOWN,u);const E=arm.S.clone().addScaledVector(u,arm.a),f=Tg.clone().sub(E).normalize().applyQuaternion(arm.sh.quaternion.clone().invert());arm.el.quaternion.setFromUnitVectors(DOWN,f);}
const SLOTS=["head","hat","hair","acc","top","bottom","shoes","hands","bag","held"],BUILD={};
function create(spec){
  const b=Object.assign({h:1,wx:1,wz:1,head:1.5,belly:0,skin:"#f3d0b4"},spec.body||{});
  const root=new T.Group(),torso=new T.Group(),neck=new T.Group();root.add(torso);root.scale.setScalar(b.h);neck.position.set(0,.528,0);neck.scale.setScalar(b.head);torso.add(neck);
  const arms={},legs=[];
  for(const sx of[-1,1]){const S=V(sx*.196*b.wx,.424,0),sh=new T.Group(),el=new T.Group();sh.position.copy(S);el.position.y=-.25;sh.add(el);torso.add(sh);arms[sx]={S,sh,el,a:.25,b:.24,side:sx};}
  for(const sx of[-1,1]){const th=new T.Group(),shn=new T.Group();th.position.set(sx*.095,.02,.02);shn.position.y=-.4;th.add(shn);root.add(th);legs.push({th,shn,side:sx});}
  const c={b,spec:{body:b},root,torso,neck,arms,legs,parts:{},prop:{},hy:.14,wx:b.wx,o:{h:b.h},sitting:false,exprName:"neutral"};
  c.put=(slot,parent,obj,pos,rot)=>{(c.parts[slot]=c.parts[slot]||[]).push(obj);if(pos)obj.position.set(pos[0],pos[1],pos[2]);if(rot)obj.rotation.set(rot[0],rot[1],rot[2]);parent.add(obj);return obj;};
  c.clear=slot=>{for(const o of c.parts[slot]||[])if(o.parent)o.parent.remove(o);c.parts[slot]=[];};
  c.set=(slot,val)=>{c.spec[slot]=val;c.clear(slot);if(val&&BUILD[slot])BUILD[slot](c,val);if(slot==="hat"){c.set("hair",c.spec.hair);if(c.spec.acc)c.set("acc",c.spec.acc);}if(slot==="top"||slot==="bottom")c.sit(c.sitting);return c;};
  c.expr=n=>{c.exprName=EXPR[n]?n:"neutral";if(c.faceMat){c.faceMat.map=faceTex(c.face,c.exprName);c.faceMat.needsUpdate=true;}return c;};
  c.eyes=n=>c.expr({open:"neutral",closed:"asleep",wide:"surprised"}[n]||n);
  c.sit=s=>{c.sitting=!!s;for(const l of legs){l.th.rotation.x=s?-Math.PI/2:0;l.shn.rotation.x=s?Math.PI/2:0;}for(const o of c.standOnly||[])o.visible=!s;return c;};
  c.reach=(side,t)=>reach(arms[side],Array.isArray(t)?V(t[0],t[1],t[2]):t);
  c.hang=side=>c.reach(side,[side*.236*b.wx,-.035,.055]);
  for(const s of SLOTS)if(spec[s])c.spec[s]=spec[s];
  for(const s of SLOTS)if(spec[s])BUILD[s](c,spec[s]);
  c.hang(1);c.hang(-1);return c;}

/* ================= 칸별 부품 ================= */
BUILD.head=(c,v)=>{const skin=c.b.skin,sk=toon(skin,"skin"),hy=c.hy;c.face=Object.assign({skin},v.face||{});
  c.put("head",c.torso,mesh(loft([{y:.455,rx:.05},{y:.5,rx:.047},{y:.56,rx:.044}],{S:14,sub:2}),sk,OL.thin));
  c.put("head",c.neck,mesh(headGeo(),sk,OL.head),[0,hy,0]);
  for(const s of[-1,1]){const p=onHead(s*90,-8,.97);c.put("head",c.neck,mesh(ball(.03,.5,1,.72),sk,OL.fine),[p.x,p.y+hy,p.z-.006]);}
  {const p=onHead(0,-22.5,1.0);c.put("head",c.neck,mesh(ball(.013,1,.85,1),sk,0),[0,p.y+hy,p.z+.002]);}
  c.faceMat=new T.MeshBasicMaterial({map:faceTex(c.face,c.exprName),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const fd=new T.Mesh(faceGeo(),c.faceMat);fd.renderOrder=2;c.put("head",c.neck,fd,[0,hy,0]);};

BUILD.hair=(c,v)=>{const hy=c.hy,hat=c.spec.hat&&c.spec.hat.type,st=HAIR[v.style]||HAIR.neat,m=toon(v.color,"hair",hairTex(v.color)),flat=hat==="beanie"||hat==="flatcap"||hat==="brim";
  c.put("hair",c.neck,mesh(hairGeo(v.style in HAIR?v.style:"neat",flat),m,OL.head),[0,hy,0]);
  if(st.tail){const P=(x,y,z)=>V(x*HR,y*HR,z*HR);c.put("hair",c.neck,mesh(blade([P(0,.55,-.92),P(0,.62,-1.3),P(0,.1,-1.62),P(0,-.75,-1.5),P(0,-1.3,-1.28)],.4*HR,.3*HR),m,OL.head),[0,hy,0]);
    c.put("hair",c.neck,mesh(ball(.03,1.25,.8,1),toon(v.tie||"#ffd43b"),OL.fine),[0,hy+.6*HR,-1.12*HR],[.5,0,0]);}
  if(st.tuft&&!flat)for(const [az,s,len] of st.tuft){const d=V(...hairPt(az,s,st.off,0,0)).normalize(),side=new T.Vector3().crossVectors(d,V(0,1,0)).normalize();
    c.put("hair",c.neck,mesh(blade([d.clone().multiplyScalar(HR*.95),d.clone().multiplyScalar(HR*(1.16+len*.2)).add(V(0,.004,0)),d.clone().multiplyScalar(HR*(1.2+len*.5)).addScaledVector(side,len*HR*.45)],.2*HR,.12*HR),m,OL.fine),[0,hy,0]);}};

HAIR._beanie={off:.15,edge:()=>71,vol:(az,s)=>.035*Math.sin(clamp(s/60,0,1)*Math.PI)};
BUILD.hat=(c,v)=>{const hy=c.hy,m=toon(v.color||"#374151");
  if(v.type==="beanie"){c.put("hat",c.neck,mesh(hairGeo("_beanie"),m,OL.head),[0,hy,0]);
    c.put("hat",c.neck,mesh(loft([{y:-.012,rx:HR*1.1,rz:HR*1.04},{y:-.004,rx:HR*1.24,rz:HR*1.17},{y:.022,rx:HR*1.25,rz:HR*1.18},{y:.05,rx:HR*1.21,rz:HR*1.14},{y:.058,rx:HR*1.08,rz:HR*1.02}],{S:32,sub:3,mod:a=>1+.012*Math.cos(a*26)}),toon(shade(v.color||"#374151",.86)),OL.head),[0,hy+.035,-.004],[-.1,0,0]);
    c.put("hat",c.neck,mesh(ball(.034),toon(v.pom||v.color||"#374151"),OL.fine),[0,hy+HR*1.2,-.01]);}
  if(v.type==="flatcap"){c.put("hat",c.neck,mesh(loft([{y:0,rx:HR*.95,rz:HR*1.0,z:.004},{y:.012,rx:HR*1.16,rz:HR*1.26,z:.016},{y:.04,rx:HR*1.13,rz:HR*1.22,z:.01},{y:.062,rx:HR*.8,rz:HR*.9,z:-.004},{y:.068,rx:HR*.3,rz:HR*.4,z:-.01}],{S:32,sub:4}),m,OL.head),[0,hy+HR*.56,0],[.12,0,0]);
    c.put("hat",c.neck,mesh(loft([{y:0,rx:HR*.62,rz:HR*.3},{y:.008,rx:HR*.68,rz:HR*.36},{y:.014,rx:HR*.6,rz:HR*.3}],{S:20,sub:2}),toon(shade(v.color||"#374151",.82)),OL.fine),[0,hy+HR*.5,HR*1.04],[.22,0,0]);}
  if(v.type==="brim"){c.put("hat",c.neck,mesh(loft([{y:0,rx:HR*1.3,rz:HR*1.3},{y:.006,rx:HR*1.62,rz:HR*1.6},{y:.014,rx:HR*1.3,rz:HR*1.3}],{S:36,sub:3}),m,OL.head),[0,hy+HR*.52,0]);
    c.put("hat",c.neck,mesh(loft([{y:0,rx:HR*1.06,rz:HR*1.06},{y:.05,rx:HR*1.0,rz:HR*1.0},{y:.092,rx:HR*.86,rz:HR*.86},{y:.1,rx:HR*.5,rz:HR*.5}],{S:32,sub:4}),m,OL.head),[0,hy+HR*.54,0]);
    c.put("hat",c.neck,mesh(loft([{y:0,rx:HR*1.075,rz:HR*1.075},{y:.022,rx:HR*1.06,rz:HR*1.06}],{S:32,sub:1}),toon(v.band||shade(v.color||"#374151",.7)),0),[0,hy+HR*.555,0]);}};

BUILD.acc=(c,v)=>{const hy=c.hy,ink=basic("#14181c");
  if(v.glasses){const sq=v.glasses==="square",fr=basic(v.frame||"#14181c");for(const s of[-1,1]){const p=onHead(s*25.5,-9,1.085);
      const g=new T.Mesh(new T.TorusGeometry(.044,.0048,8,sq?4:26),fr);if(sq){g.rotation.z=Math.PI/4;g.scale.set(1.25,1.0,1);}c.put("acc",c.neck,g,[p.x,p.y+hy,p.z+.004]);g.rotation.y=s*.16;
      const e=onHead(s*88,-4,1.03),t=new T.Mesh(new T.CylinderGeometry(.003,.003,1,6),fr),a=V(p.x+s*.045,p.y+hy+.004,p.z),bq=V(e.x,e.y+hy+.01,e.z),d=bq.clone().sub(a);t.scale.y=d.length();t.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());c.put("acc",c.neck,t,a.add(bq).multiplyScalar(.5).toArray());}
    const br=new T.Mesh(new T.CylinderGeometry(.0036,.0036,.026,6),fr);br.rotation.z=Math.PI/2;const p=onHead(0,-8,1.1);c.put("acc",c.neck,br,[0,p.y+hy,p.z+.006]);}
  if(v.headphones){const m=toon(v.headphones);const band=mesh(new T.TorusGeometry(HR*1.2,.014,8,26,Math.PI),m,OL.fine);c.put("acc",c.neck,band,[0,hy+.004,-.004]);if(c.spec.hat){if(c.spec.hat.type==="beanie")band.scale.set(1.03,1.24,1);else band.rotation.x=-2.05;}
    for(const s of[-1,1]){const g=new T.CylinderGeometry(.046,.05,.04,18);g.rotateZ(Math.PI/2);c.put("acc",c.neck,mesh(g,m,OL.fine),[s*HR*1.16,hy-.012,-.004]);const pad=new T.CylinderGeometry(.04,.04,.02,18);pad.rotateZ(Math.PI/2);c.put("acc",c.neck,mesh(pad,toon(shade(v.headphones,.6)),0),[s*HR*1.05,hy-.012,-.004]);}}
  if(v.earbuds)for(const s of[-1,1]){c.put("acc",c.neck,mesh(ball(.014),toon("#ffffff"),OL.fine),[s*HR*1.06,hy-.02,.004]);const st=new T.CylinderGeometry(.005,.005,.03,6);c.put("acc",c.neck,mesh(st,toon("#ffffff"),OL.fine),[s*HR*1.06,hy-.04,.012],[.3,0,0]);}
  if(v.mask){const g=cached("mask",()=>{const NX=14,NY=8,pos=[],uv=[],idx=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const p=onHead(lerp(-44,44,i/NX),lerp(-47,-13,j/NY),1.035);pos.push(p.x,p.y,p.z);uv.push(i/NX,j/NY);}
      for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,d=a+NX+1,e=d+1;idx.push(a,b,d,b,e,d);}return weld(bgeo(pos,uv,idx));});
    const m=new T.Mesh(g,toon(v.mask===true?"#f4f6f8":v.mask));m.material.side=T.DoubleSide;m.renderOrder=3;c.put("acc",c.neck,m,[0,hy,0]);}};

/* ---------- 상의 ---------- */
function torsoKeys(c,o){o=o||{};const {wx,wz,belly}=c.b,g=o.g||0,hem=o.hem||0,n=o.n||2.25;
  return [{y:hem-.03,rx:.1,rz:.07},{y:hem,rx:.16+g+(o.flare||0)-(o.tuck?.013:0),rz:.106+g+(o.flare||0)-(o.tuck?.012:0)},{y:.14,rx:.151+g+(o.waist||0),rz:.1+g+(o.waist||0)},{y:.3,rx:.172+g,rz:.111+g},{y:.4,rx:.184+g,rz:.106+g},{y:.456,rx:.178+g*.8,rz:.094+g*.7},{y:.484,rx:.118+g*.4,rz:.078+g*.3},{y:.5,rx:.07,rz:.064},{y:.515,rx:.05,rz:.05}]
    .map(k=>{const bl=belly*Math.max(0,1-Math.abs(k.y-.12)/.16);return {y:k.y,rx:k.rx*wx+bl*.012,rz:k.rz*wz+bl*.05,z:bl*.035,n};});}
const fz=(keys,y)=>{for(let i=1;i<keys.length;i++)if(y<=keys[i].y){const t=(y-keys[i-1].y)/(keys[i].y-keys[i-1].y);return lerp(keys[i-1].rz+(keys[i-1].z||0),keys[i].rz+(keys[i].z||0),t);}return keys[keys.length-1].rz;};
const fxw=(keys,y)=>{for(let i=1;i<keys.length;i++)if(y<=keys[i].y){const t=(y-keys[i-1].y)/(keys[i].y-keys[i-1].y);return lerp(keys[i-1].rx,keys[i].rx,t);}return keys[keys.length-1].rx;};
const TTX=new Map();
function ttex(key,color,keys,draw){let t=TTX.get(key);if(t)return t;const y0=keys[0].y,y1=keys[keys.length-1].y;
  t=ctex(512,256,x=>{x.fillStyle=color;x.fillRect(0,0,512,256);x.lineCap=x.lineJoin="round";x.strokeStyle=INK;x.fillStyle=INK;x.lineWidth=3;draw(x,y=>(1-(y-y0)/(y1-y0))*256);});TTX.set(key,t);return t;}
const ln=(x,pts,w,col)=>{x.strokeStyle=col||INK;x.lineWidth=w||3;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();};
const dot=(x,cx,cy,r,col)=>{x.fillStyle=col||INK;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();};
// 소매: fit [어깨, 팔꿈치, 손목] 굵기. short 면 반소매 + 맨팔
function sleeves(c,o){const f=o.fit||[.055,.048,.041],m=toon(o.color),sk=toon(c.b.skin,"skin"),mod=o.mod;
  for(const sx of[-1,1]){const A=c.arms[sx];
    if(o.short){c.put("top",A.sh,mesh(loft([{y:f[0]*.92,rx:f[0]*.38},{y:f[0]*.55,rx:f[0]*.84},{y:0,rx:f[0]},{y:-.1,rx:f[0]*.98},{y:-.125,rx:f[0]*1.0},{y:-.13,rx:f[0]*.8}],{S:18,sub:3}),m));
      c.put("top",A.sh,mesh(limbGeo(.045,.041,.25),sk,OL.thin));c.put("top",A.el,mesh(limbGeo(.041,.035,.2),sk,OL.thin));continue;}
    c.put("top",A.sh,mesh(limbGeo(f[0],f[1],.25,mod),m));c.put("top",A.el,mesh(limbGeo(f[1],f[2],.19,mod),m));
    if(o.cuff){const r=f[2]+(o.cuffGrow===undefined?.005:o.cuffGrow);c.put("top",A.el,mesh(cached("cuff|"+r,()=>loft([{y:-.158,rx:r*.86},{y:-.166,rx:r},{y:-.2,rx:r*.98},{y:-.214,rx:r*.8}],{S:16,sub:2})),o.cuffTex?toon(o.cuff,"cloth",o.cuffTex):toon(o.cuff),OL.thin));}}}
const ribTex=(a,b)=>cached("rib|"+a+b,()=>ctex(64,64,x=>{x.fillStyle=a;x.fillRect(0,0,64,64);x.fillStyle=b;x.fillRect(0,14,64,10);x.fillRect(0,38,64,10);}));
function collarWings(c,color,z,big){const w=big?.074:.058,g=cached("wing|"+w,()=>plate([[0,0],[w,-.012],[w*.86,-.058],[.004,-.03]],.008,.004));
  for(const s of[-1,1]){const m=mesh(g,toon(color),OL.fine);m.scale.x=s;c.put("top",c.torso,m,[s*.006,.522,z+.012],[-.42,s*.5,s*-.1]);}
  c.put("top",c.torso,mesh(loft([{y:.492,rx:.062,rz:.058},{y:.512,rx:.06,rz:.056},{y:.538,rx:.052,rz:.05}],{S:18,sub:2}),toon(color),OL.fine));}
function tie(c,color,z){c.put("top",c.torso,mesh(plate([[-.013,0],[.013,0],[.021,-.125],[0,-.156],[-.021,-.125]],.006,.003),toon(color),OL.fine),[0,.487,z+.007],[-.14,0,0]);
  c.put("top",c.torso,mesh(plate([[-.017,.006],[.017,.006],[.012,-.026],[-.012,-.026]],.01,.003),toon(shade(color,.88)),OL.fine),[0,.498,z+.012],[-.2,0,0]);}
function lanyard(c,keys,color){const z=fz(keys,.2);const card=mesh(plate([[-.03,-.04],[.03,-.04],[.03,.04],[-.03,.04]],.006,.003),toon("#ffffff"),OL.fine);c.put("top",c.torso,card,[0,.19,z+.012],[-.05,0,0]);
  const bar=new T.Mesh(new T.PlaneGeometry(.044,.012),basic(color||"#00A84D"));bar.position.set(0,.022,.0075);card.add(bar);const ph=new T.Mesh(new T.PlaneGeometry(.022,.026),basic("#c9d3e3"));ph.position.set(-.008,-.008,.0075);card.add(ph);}
const strapDraw=(x,Y,color)=>{ln(x,[[256-40,Y(.5)],[256-6,Y(.235)]],7,color);ln(x,[[256+40,Y(.5)],[256+6,Y(.235)]],7,color);};
// 배 나온 체형: 앞이 트인 겉옷도 속옷과 같은 만큼 부풀린다
const bellied=(c,K)=>{const b=c.b.belly;if(b)for(const k of K){const bl=b*Math.max(0,1-Math.abs(k.y-.12)/.16);k.rx+=bl*.012;k.rz+=bl*.05;k.z=bl*.035;}return K;};
const TOPS={
  shirt:(c,v)=>{const K=torsoKeys(c,{g:.002,tuck:1}),col=v.color;
    const tx=ttex("shirt|"+col+(v.lanyard||"")+c.b.wx+c.b.belly,col,K,(x,Y)=>{ln(x,[[256-9,Y(.5)],[256-9,Y(0)]],2.5);ln(x,[[256+9,Y(.5)],[256+9,Y(0)]],2.5);for(const y of[.42,.34,.26,.18,.1])dot(x,256,Y(y),3.6);
      x.lineWidth=2.5;x.strokeRect(256+38,Y(.36),38,34);if(v.lanyard)strapDraw(x,Y,v.lanyard);});
    c.put("top",c.torso,mesh(loft(K,{S:28,sub:4,vy:1}),toon(col,"cloth",tx)));collarWings(c,v.collar||col,fz(K,.5));
    if(v.tie)tie(c,v.tie,fz(K,.47));if(v.lanyard)lanyard(c,K,v.lanyard);
    sleeves(c,{color:col,short:v.short,cuff:v.cuff||shade(col,.9),fit:[.055,.048,.041]});},
  suit:(c,v)=>{const Ki=torsoKeys(c,{g:0,tuck:1}),col=v.color,sh=v.shirt||"#ffffff",{wx,wz}=c.b,g=.017;
    c.put("top",c.torso,mesh(loft(Ki,{S:28,sub:4,vy:1}),toon(sh,"cloth",ttex("shirtin|"+sh+wx,sh,Ki,(x,Y)=>{ln(x,[[256,Y(.5)],[256,Y(0)]],2.5);for(const y of[.42,.34,.26])dot(x,256+7,Y(y),3.4);}))));
    const Kj=[{y:-.1,rx:(.176+g)*wx,rz:(.118+g)*wz},{y:.02,rx:(.164+g)*wx,rz:(.108+g)*wz},{y:.14,rx:(.151+g)*wx,rz:(.1+g)*wz},{y:.3,rx:(.172+g)*wx,rz:(.111+g)*wz},{y:.4,rx:(.185+g)*wx,rz:(.107+g)*wz},{y:.45,rx:(.181+g*.8)*wx,rz:(.096+g*.7)*wz},{y:.482,rx:(.124+g*.4)*wx,rz:(.084+g*.3)*wz},{y:.5,rx:.092,rz:.08}].map(k=>Object.assign(k,{n:2.25}));
    const open=r=>{const y=r.y;return y>.45?lerp(.5,.9,(y-.45)/.05):y>.17?lerp(.035,.5,Math.pow((y-.17)/.28,1.25)):lerp(.035,.17,sm((.17-y)/.27));};
    const tx=cached("suitj|"+col,()=>ctex(512,256,x=>{x.fillStyle=col;x.fillRect(0,0,512,256);const Y=y=>(1-(y+.1)/.6)*256,hi=mix(col,"#ffffff",.1);
      for(const s of[0,1]){const X=u=>s?512-u:u;x.fillStyle=hi;x.beginPath();x.moveTo(X(0),Y(.5));x.lineTo(X(70),Y(.47));x.lineTo(X(58),Y(.385));x.lineTo(X(72),Y(.37));x.lineTo(X(0),Y(.18));x.closePath();x.fill();   // 깃
        ln(x,[[X(70),Y(.47)],[X(58),Y(.385)],[X(72),Y(.37)],[X(6),Y(.18)]],3);ln(x,[[X(58),Y(.385)],[X(34),Y(.4)]],3);
        ln(x,[[X(60),Y(.02)],[X(104),Y(.02)]],3);if(!s){dot(x,X(22),Y(.15),5);dot(x,X(22),Y(.07),5);ln(x,[[X(70),Y(.3)],[X(100),Y(.305)]],3);}}}));
    c.put("top",c.torso,mesh(shell(bellied(c,Kj),{S:34,sub:4,open,thick:.013}),toon(col,"cloth",tx)));
    collarWings(c,sh,fz(Ki,.5));if(v.tie)tie(c,v.tie,fz(Ki,.47));if(v.lanyard)lanyard(c,Kj,v.lanyard);
    sleeves(c,{color:col,fit:[.06,.052,.045],cuff:sh,cuffGrow:-.002});},
  hoodie:(c,v)=>{const K=torsoKeys(c,{g:.02,hem:-.055,n:2.35}),col=v.color,d=shade(col,.84);
    const tx=ttex("hood|"+col+c.b.wx,col,K,(x,Y)=>{x.lineWidth=3;x.beginPath();x.moveTo(256-62,Y(.02));x.lineTo(256-44,Y(.15));x.lineTo(256+44,Y(.15));x.lineTo(256+62,Y(.02));x.stroke();ln(x,[[256-62,Y(.02)],[256-62,Y(-.02)]],3);ln(x,[[256+62,Y(.02)],[256+62,Y(-.02)]],3);
      x.fillStyle=d;x.fillRect(0,Y(-.022),512,40);ln(x,[[0,Y(-.022)],[512,Y(-.022)]],3);for(let u=6;u<512;u+=12)ln(x,[[u,Y(-.03)],[u,Y(-.055)]],1.6);});
    c.put("top",c.torso,mesh(loft(K,{S:28,sub:4,vy:1}),toon(col,"cloth",tx)));
    c.put("top",c.torso,mesh(loft([{y:.4,rx:.06,rz:.03,z:-.1},{y:.44,rx:.125,rz:.062,z:-.115},{y:.5,rx:.135,rz:.07,z:-.105},{y:.55,rx:.1,rz:.055,z:-.085},{y:.565,rx:.04,rz:.03,z:-.07}],{S:20,sub:3}),toon(col)));   // 내린 후드
    {const g=new T.TorusGeometry(.085,.024,10,26);g.rotateX(Math.PI/2);g.scale(1,1,.82);c.put("top",c.torso,mesh(g,toon(col),OL.thin),[0,.505,-.004],[.2,0,0]);}
    for(const s of[-1,1]){const z=fz(K,.4);const st=new T.CylinderGeometry(.005,.005,.1,6);c.put("top",c.torso,mesh(st,toon("#ffffff"),OL.fine),[s*.03,.42,z+.006],[-.1,0,s*.06]);}
    sleeves(c,{color:col,fit:[.064,.057,.048],cuff:d,cuffGrow:.002});},
  padding:(c,v)=>{const K=torsoKeys(c,{g:.034,hem:-.05,n:2.3}),col=v.color,puff=(a,t,r)=>r.y>.44||r.y<-.05?1:1+.05*Math.pow(Math.abs(Math.sin((r.y+.05)*Math.PI/.1)),.55)-.02;
    const tx=ttex("pad|"+col,col,K,(x,Y)=>{ln(x,[[256,Y(.52)],[256,Y(-.06)]],3.5);for(let y=-.05;y<.44;y+=.1)ln(x,[[0,Y(y)],[512,Y(y)]],2.6);x.fillStyle=mix(col,"#ffffff",.3);for(let y=0;y<.44;y+=.1){x.globalAlpha=.5;x.fillRect(256+60,Y(y)-9,60,5);x.globalAlpha=1;}});
    c.put("top",c.torso,mesh(loft(K,{S:28,sub:7,vy:1,mod:puff}),toon(col,"cloth",tx)));
    c.put("top",c.torso,mesh(loft([{y:.47,rx:.1,rz:.09},{y:.5,rx:.098,rz:.09},{y:.56,rx:.09,rz:.084},{y:.585,rx:.076,rz:.07},{y:.58,rx:.06,rz:.056}],{S:20,sub:3}),toon(v.collar||col),OL.thin));
    const am={k:"puff",f:(a,t,r)=>(r.y>.02||r.y<-.24)?1:1+.07*Math.pow(Math.abs(Math.sin((r.y-.01)*Math.PI/.085)),.55)-.03};
    sleeves(c,{color:col,fit:[.07,.064,.056],mod:am,cuff:v.cuff||shade(col,.55),cuffGrow:-.008});},
  varsity:(c,v)=>{const K=torsoKeys(c,{g:.02,hem:-.05,n:2.3}),col=v.color,sl=v.sleeve||"#f3ead2",rib=ribTex(sl,col);
    const tx=ttex("var|"+col+sl+(v.letter||""),col,K,(x,Y)=>{ln(x,[[256,Y(.5)],[256,Y(-.02)]],3);for(const y of[.4,.31,.22,.13,.04])dot(x,256+9,Y(y),4.6,sl);
      x.fillStyle=sl;x.font="900 50px sans-serif";x.textAlign="center";x.fillText(v.letter||"S",256+50,Y(.3));x.font="900 40px sans-serif";x.fillText("UNIV",0,Y(.31));x.fillText("UNIV",512,Y(.31));
      x.fillStyle=sl;x.fillRect(0,Y(-.018),512,40);x.fillStyle=col;x.fillRect(0,Y(-.03),512,4);x.fillRect(0,Y(-.045),512,4);ln(x,[[0,Y(-.018)],[512,Y(-.018)]],3);});
    c.put("top",c.torso,mesh(loft(K,{S:28,sub:4,vy:1}),toon(col,"cloth",tx)));
    {const g=new T.TorusGeometry(.074,.024,10,26);g.rotateX(Math.PI/2);g.scale(1,1,.86);c.put("top",c.torso,mesh(g,toon(sl,"cloth",rib),OL.thin),[0,.508,0],[.16,0,0]);}
    sleeves(c,{color:sl,fit:[.064,.057,.048],cuff:sl,cuffTex:rib,cuffGrow:.002});},
  cardigan:(c,v)=>{const Ki=torsoKeys(c,{g:0,tuck:1}),col=v.color,inn=v.inner||"#fffdf5",{wx,wz}=c.b,g=.017;
    c.put("top",c.torso,mesh(loft(Ki,{S:28,sub:4,vy:1}),toon(inn)));{const t=new T.TorusGeometry(.064,.012,8,24);t.rotateX(Math.PI/2);c.put("top",c.torso,mesh(t,toon(shade(inn,.92)),OL.fine),[0,.5,.004],[.2,0,0]);}
    const Kj=[{y:-.07,rx:(.172+g)*wx,rz:(.114+g)*wz},{y:.02,rx:(.163+g)*wx,rz:(.108+g)*wz},{y:.14,rx:(.151+g)*wx,rz:(.1+g)*wz},{y:.3,rx:(.172+g)*wx,rz:(.111+g)*wz},{y:.4,rx:(.185+g)*wx,rz:(.107+g)*wz},{y:.45,rx:(.181+g*.8)*wx,rz:(.096+g*.7)*wz},{y:.482,rx:(.124+g*.4)*wx,rz:(.084+g*.3)*wz},{y:.498,rx:.094,rz:.082}].map(k=>Object.assign(k,{n:2.25}));
    const open=r=>{const y=r.y;return y>.45?lerp(.5,.85,(y-.45)/.048):y>.1?lerp(.11,.5,Math.pow((y-.1)/.35,1.5)):.11+.03*sm((.1-y)/.17);};
    const tx=cached("card|"+col,()=>ctex(512,256,x=>{x.fillStyle=col;x.fillRect(0,0,512,256);const Y=y=>(1-(y+.07)/.568)*256,d=shade(col,.84);x.fillStyle=d;x.fillRect(0,Y(-.04),512,30);ln(x,[[0,Y(-.04)],[512,Y(-.04)]],2.5);
      for(const s of[0,1]){const X=u=>s?512-u:u;x.fillStyle=d;x.beginPath();x.moveTo(X(0),0);x.lineTo(X(52),0);x.lineTo(X(28),Y(.1));x.lineTo(X(28),256);x.lineTo(X(0),256);x.closePath();x.fill();ln(x,[[X(52),0],[X(28),Y(.1)],[X(28),256]],2.5);
        if(s)for(const y of[.06,-.0])dot(x,X(16),Y(y),4.4,PAPER);ln(x,[[X(70),Y(.08)],[X(112),Y(.08)]],2.5);}}));
    c.put("top",c.torso,mesh(shell(bellied(c,Kj),{S:34,sub:4,open,thick:.013}),toon(col,"cloth",tx)));
    sleeves(c,{color:col,fit:[.06,.053,.046],cuff:shade(col,.84),cuffGrow:.001});},
  dress:(c,v)=>{const K=torsoKeys(c,{g:.003,tuck:1}),col=v.color;c.put("top",c.torso,mesh(loft(K,{S:28,sub:4,vy:1}),toon(col)));
    const g=cached("ppcollar",()=>plate([[0,0],[.058,.004],[.07,-.024],[.05,-.05],[.012,-.04]],.007,.004));for(const s of[-1,1]){const m=mesh(g,toon(v.collar||PAPER),OL.fine);m.scale.x=s;c.put("top",c.torso,m,[s*.004,.512,fz(K,.5)+.014],[-.5,s*.42,s*-.06]);}
    c.put("top",c.torso,mesh(plate([[-.02,.008],[0,0],[-.02,-.008]],.006,.002),toon(v.bow||"#e5487d"),OL.fine),[-.002,.47,fz(K,.47)+.008],[-.2,0,0]);c.put("top",c.torso,mesh(plate([[.02,.008],[0,0],[.02,-.008]],.006,.002),toon(v.bow||"#e5487d"),OL.fine),[.002,.47,fz(K,.47)+.008],[-.2,0,0]);
    sleeves(c,{color:col,short:v.short,fit:[.056,.048,.041],cuff:v.collar||PAPER});},
  vest:(c,v)=>{const Ki=torsoKeys(c,{g:0,tuck:1}),col=v.color,sh=v.shirt||"#e9edf2",{wx,wz}=c.b,g=.016;
    c.put("top",c.torso,mesh(loft(Ki,{S:28,sub:4,vy:1}),toon(sh,"cloth",ttex("shirtin|"+sh+wx,sh,Ki,(x,Y)=>{ln(x,[[256,Y(.5)],[256,Y(0)]],2.5);for(const y of[.42,.34,.26])dot(x,256+7,Y(y),3.4);}))));
    const Kj=[{y:-.035,rx:(.166+g)*wx,rz:(.11+g)*wz},{y:.02,rx:(.163+g)*wx,rz:(.108+g)*wz},{y:.14,rx:(.151+g)*wx,rz:(.1+g)*wz},{y:.3,rx:(.172+g)*wx,rz:(.111+g)*wz},{y:.4,rx:(.185+g)*wx,rz:(.107+g)*wz},{y:.45,rx:(.181+g*.8)*wx,rz:(.096+g*.7)*wz},{y:.482,rx:(.124+g*.4)*wx,rz:(.084+g*.3)*wz},{y:.492,rx:.1,rz:.08}].map(k=>Object.assign(k,{n:2.25}));
    const open=r=>{const y=r.y;return y>.455?lerp(.6,.9,(y-.455)/.04):y>.16?lerp(.04,.6,Math.pow((y-.16)/.295,1.3)):.04+.1*sm((.16-y)/.2);};
    const tx=cached("vest|"+col,()=>ctex(512,256,x=>{x.fillStyle=col;x.fillRect(0,0,512,256);const Y=y=>(1-(y+.035)/.527)*256;for(const y of[.13,.07,.01])dot(x,20,Y(y),4.6,shade(col,.6));x.lineWidth=2.5;x.strokeStyle=INK;x.strokeRect(60,Y(.1),40,5);x.strokeRect(512-100,Y(.1),40,5);}));
    c.put("top",c.torso,mesh(shell(bellied(c,Kj),{S:34,sub:4,open,thick:.012}),toon(col,"cloth",tx)));collarWings(c,sh,fz(Ki,.5));if(v.tie)tie(c,v.tie,fz(Ki,.47));
    sleeves(c,{color:sh,fit:[.054,.047,.04],cuff:shade(sh,.92)});},
  tee:(c,v)=>{const K=torsoKeys(c,{g:.01,hem:-.06,flare:.018,waist:.02}),col=v.color;c.put("top",c.torso,mesh(loft(K,{S:28,sub:4,vy:1}),toon(col)));
    {const t=new T.TorusGeometry(.066,.012,8,24);t.rotateX(Math.PI/2);c.put("top",c.torso,mesh(t,toon(shade(col,.88)),OL.fine),[0,.5,.004],[.2,0,0]);}sleeves(c,{color:col,short:1,fit:[.058,.05,.042]});},
  hiking:(c,v)=>{const K=torsoKeys(c,{g:.022,hem:-.05,n:2.3}),col=v.color,yk=v.yoke||"#4a4f57";
    const tx=ttex("hike|"+col+yk,col,K,(x,Y)=>{x.fillStyle=yk;x.fillRect(0,0,512,Y(.36));ln(x,[[0,Y(.36)],[512,Y(.36)]],3);ln(x,[[256,Y(.52)],[256,Y(-.06)]],3.5);x.lineWidth=2.6;x.strokeRect(256+26,Y(.28),46,30);x.strokeRect(256-72,Y(.28),46,30);x.fillStyle="#c8e04a";x.fillRect(0,Y(.0),512,9);ln(x,[[0,Y(.0)],[512,Y(.0)]],2.5);});
    c.put("top",c.torso,mesh(loft(K,{S:28,sub:4,vy:1}),toon(col,"cloth",tx)));
    c.put("top",c.torso,mesh(loft([{y:.47,rx:.094,rz:.084},{y:.5,rx:.092,rz:.084},{y:.565,rx:.082,rz:.076},{y:.578,rx:.07,rz:.064}],{S:20,sub:3}),toon(yk),OL.thin));
    sleeves(c,{color:col,fit:[.064,.057,.049],cuff:yk,cuffGrow:-.004});},
};
BUILD.top=(c,v)=>{(TOPS[v.type]||TOPS.shirt)(c,v);};

/* ---------- 하의 ---------- */
BUILD.bottom=(c,v)=>{const {wx,wz}=c.b,col=v.color||"#2b3340",m=toon(col),skirt=v.type==="skirt",sk=toon(v.legs||c.b.skin,v.legs?"cloth":"skin"),bz=(c.b.belly||0)*.014,br=(c.b.belly||0)*.014;c.standOnly=[];
  c.put("bottom",c.root,mesh(loft([{y:-.17,rx:.06,rz:.05},{y:-.11,rx:.15*wx,rz:.106*wz},{y:-.03,rx:.168*wx,rz:.114*wz},{y:.035,rx:.169*wx,rz:.114*wz+br,z:bz},{y:.062,rx:.165*wx,rz:.111*wz+br,z:bz},{y:.072,rx:.1,rz:.07}],{S:26,sub:3}),m));
  if(v.belt!==false&&!skirt){c.put("bottom",c.root,mesh(loft([{y:.03,rx:.168*wx,rz:.113*wz+br,z:bz},{y:.036,rx:.175*wx,rz:.12*wz+br,z:bz},{y:.06,rx:.173*wx,rz:.118*wz+br,z:bz},{y:.067,rx:.16*wx,rz:.105*wz+br,z:bz}],{S:26,sub:2}),toon(v.belt||"#2a2118"),OL.thin));
    c.put("bottom",c.root,mesh(plate([[-.016,-.012],[.016,-.012],[.016,.012],[-.016,.012]],.006,.002),toon("#d8c48a"),OL.fine),[0,.048,.121*wz+br+bz]);}
  for(const L of c.legs){
    if(skirt){c.put("bottom",L.th,mesh(limbGeo(.088,.07,.3),m));c.put("bottom",L.th,mesh(limbGeo(.06,.052,.4),sk,OL.thin));c.put("bottom",L.shn,mesh(limbGeo(.054,.042,.37),sk,OL.thin));}
    else{const short=v.type==="shorts";c.put("bottom",L.th,mesh(limbGeo(.089,.071,short?.24:.4),m));
      if(short){c.put("bottom",L.th,mesh(limbGeo(.062,.054,.4),sk,OL.thin));c.put("bottom",L.shn,mesh(limbGeo(.054,.042,.37),sk,OL.thin));}
      else{c.put("bottom",L.shn,mesh(limbGeo(.069,.056,.33),m));
        c.put("bottom",L.shn,mesh(cached("hem",()=>loft([{y:-.3,rx:.054},{y:-.312,rx:.06},{y:-.352,rx:.061},{y:-.362,rx:.05}],{S:16,sub:2})),v.roll?toon(mix(col,"#ffffff",.35)):m,OL.thin));}}}
  if(skirt){const len=v.len||.36,g=loft([{y:-len-.012,rx:.2*wx,rz:.17*wz},{y:-len,rx:.238*wx,rz:.2*wz},{y:-len*.5,rx:.21*wx,rz:.165*wz},{y:-.02,rx:.172*wx,rz:.118*wz},{y:.05,rx:.166*wx,rz:.112*wz},{y:.064,rx:.12,rz:.08}],{S:40,sub:4,mod:(a,t)=>1+.022*Math.cos(a*14)*sm(1.2-t*1.6)});
    const s=c.put("bottom",c.root,mesh(g,m));c.standOnly.push(s);}};

/* ---------- 신발 ---------- */
BUILD.shoes=(c,v)=>{const col=v.color||"#fffdf5",type=v.type||"sneaker",sole=v.sole||(type==="sneaker"?"#ffffff":shade(col,.55)),hi=type==="boots";
  const up=cached("shoeU|"+type,()=>loft([{y:-.452,rx:.05,rz:.115,z:.05},{y:-.44,rx:.061,rz:.128,z:.052},{y:-.41,rx:.058,rz:.118,z:.046,n:2.2},{y:-.385,rx:.05,rz:.082,z:.016},{y:hi?-.31:-.365,rx:.047,rz:.056,z:-.004},{y:hi?-.3:-.356,rx:.04,rz:.048,z:-.006}],{S:20,sub:4}));
  const so=cached("shoeS|"+type,()=>loft([{y:-.47,rx:.056,rz:.124,z:.052,n:2.5},{y:-.462,rx:.066,rz:.134,z:.052,n:2.5},{y:-.446,rx:.066,rz:.134,z:.052,n:2.5},{y:-.44,rx:.058,rz:.126,z:.052,n:2.5}],{S:20,sub:2}));
  for(const L of c.legs){c.put("shoes",L.shn,mesh(up,toon(col),OL.thin));c.put("shoes",L.shn,mesh(so,toon(sole),OL.thin));
    if(type==="sneaker"){c.put("shoes",L.shn,mesh(cached("toe",()=>ball(.04,1.3,.5,1.2)),toon(v.toe||"#ffffff"),0),[0,-.432,.142]);
      c.put("shoes",L.shn,mesh(limbGeo(.043,.04,.03),toon(v.sock||"#ffffff"),OL.fine),[0,-.34,-.004]);}}};

/* ---------- 손 ---------- */
const handTex=skin=>cached("handT|"+skin,()=>ctex(128,128,x=>{x.fillStyle=skin;x.fillRect(0,0,128,128);x.strokeStyle=shade(skin,.6);x.lineWidth=2.2;x.lineCap="round";for(const u of[.19,.25,.31,.69,.75,.81]){x.beginPath();x.moveTo(u*128,46);x.lineTo(u*128,8);x.stroke();}}));
BUILD.hands=(c,v)=>{const skin=v.color||c.b.skin,m=toon(skin,v.color?"cloth":"skin",handTex(skin)),mt=toon(skin,v.color?"cloth":"skin");
  const g=cached("hand",()=>loft([{y:-.196,rx:.021,rz:.025},{y:-.224,rx:.024,rz:.04},{y:-.264,rx:.026,rz:.051,z:.003},{y:-.304,rx:.024,rz:.049,z:.004},{y:-.336,rx:.02,rz:.041,z:.004},{y:-.354,rx:.011,rz:.023,z:.004}],{S:18,sub:3})),
    th=cached("thumb",()=>loft([{y:0,rx:.013,rz:.014},{y:-.02,rx:.0165,rz:.0165},{y:-.046,rx:.015,rz:.015},{y:-.064,rx:.007,rz:.007}],{S:10,sub:2}));
  for(const sx of[-1,1]){const A=c.arms[sx];c.put("hands",A.el,mesh(g,m,OL.thin));c.put("hands",A.el,mesh(th,mt,OL.fine),[-sx*.008,-.236,.04],[-.7,0,-sx*.25]);}};

/* ---------- 가방, 손에 든 것 ---------- */
const boxy=(w,h,d,n)=>loft([{y:-h/2-.004,rx:w*.36,rz:d*.3,n:n||3.4},{y:-h/2+.012,rx:w/2,rz:d/2,n:n||3.4},{y:h/2-.014,rx:w/2,rz:d/2,n:n||3.4},{y:h/2,rx:w*.38,rz:d*.34,n:n||3.4}],{S:20,sub:3});
BUILD.bag=(c,v)=>{const col=v.color||"#1f2a44",m=toon(col),{wx,wz}=c.b;
  if(v.type==="backpack"){const g=new T.Group(),z=v.front?1:-1;g.add(mesh(boxy(.3,.36,.15,3),m));const pk=mesh(boxy(.21,.16,.06,3),toon(shade(col,.86)),OL.thin);pk.position.set(0,-.07,-.085);g.add(pk);const hd=mesh(new T.TorusGeometry(.03,.008,6,14,Math.PI),toon(shade(col,.7)),OL.fine);hd.position.set(0,.18,.02);g.add(hd);
    c.put("bag",c.torso,g,[0,.27,z*(.105*wz+.085)],[0,v.front?Math.PI:0,0]);
    for(const s of[-1,1]){const t=new T.TorusGeometry(.134*Math.max(1,wz),.0115,8,26);t.rotateY(Math.PI/2);t.scale(1,.86,1);c.put("bag",c.torso,mesh(t,toon(shade(col,.9)),OL.fine),[s*.118*wx,.35,-.014]);}}
  if(v.type==="cross"){const t=new T.TorusGeometry(.2,.011,8,34);t.rotateX(Math.PI/2);t.scale(wx*.95,1,.68*wz);c.put("bag",c.torso,mesh(t,toon(v.strap||shade(col,.75)),OL.fine),[0,.25,0],[0,0,.93]);
    const g=new T.Group();g.add(mesh(boxy(.2,.15,.075,3.2),m));const fl=mesh(boxy(.2,.085,.08,3.2),toon(shade(col,.85)),OL.thin);fl.position.y=.036;g.add(fl);c.put("bag",c.torso,g,[-.19*wx,.02,.06],[0,-.5,0]);}};
const ITEMS={
  phone:()=>{const g=new T.Group();g.add(mesh(boxy(.074,.15,.014,5),toon("#1b1e26"),OL.fine));const s=new T.Mesh(new T.PlaneGeometry(.06,.128),basic("#9fd8ff"));s.position.z=.0078;g.add(s);return g;},
  briefcase:v=>{const col=v.color||"#5a3d2b",g=new T.Group();const b=mesh(boxy(.36,.25,.09,4),toon(col));g.add(b);const f=mesh(boxy(.365,.09,.095,4),toon(shade(col,.84)),OL.thin);f.position.y=.085;g.add(f);
    const h=mesh(new T.TorusGeometry(.05,.01,6,16,Math.PI),toon(shade(col,.6)),OL.fine);h.position.y=.125;g.add(h);const k=mesh(plate([[-.016,-.014],[.016,-.014],[.016,.014],[-.016,.014]],.006,.002),toon("#d8c48a"),OL.fine);k.position.set(0,.05,.05);g.add(k);return g;},
  shopping:v=>{const col=v.color||"#e5484d",g=new T.Group();g.add(mesh(loft([{y:-.14,rx:.11,rz:.05,n:5},{y:-.13,rx:.115,rz:.052,n:5},{y:.13,rx:.125,rz:.06,n:5},{y:.14,rx:.12,rz:.055,n:5}],{S:20,sub:2}),toon(col)));
    for(const s of[-1,1]){const h=mesh(new T.TorusGeometry(.045,.005,6,16,Math.PI),toon(shade(col,.55)),OL.fine);h.position.set(0,.14,s*.03);g.add(h);}return g;},
  book:v=>{const g=new T.Group();g.add(mesh(boxy(.19,.26,.05,6),toon(v.color||"#c0392b"),OL.thin));const p=mesh(boxy(.175,.245,.04,6),toon(PAPER),0);p.position.x=.012;g.add(p);return g;},
  cup:v=>{const g=new T.Group();g.add(mesh(loft([{y:-.06,rx:.028},{y:-.055,rx:.031},{y:.05,rx:.037},{y:.056,rx:.036}],{S:16,sub:2}),toon("#fffdf5"),OL.fine));g.add(mesh(loft([{y:.052,rx:.039},{y:.066,rx:.039},{y:.072,rx:.03}],{S:16,sub:2}),toon("#5a3d2b"),OL.fine));
    const s=mesh(loft([{y:-.024,rx:.0345},{y:.022,rx:.0368}],{S:16,sub:1}),toon(v.color||"#c98a4b"),0);g.add(s);return g;},
  cane:v=>{const g=new T.Group(),m=toon(v.color||"#5a3d2b");const s=new T.CylinderGeometry(.013,.011,.86,10);s.translate(0,-.43,0);g.add(mesh(s,m,OL.fine));const h=new T.TorusGeometry(.045,.014,8,14,Math.PI);h.rotateY(Math.PI/2);h.translate(0,0,-.045);g.add(mesh(h,m,OL.fine));return g;},
};
// 손에 든 것은 아래팔(el)에 붙어 팔을 따라 움직인다. 손 위치는 el 기준 (0,-.27,0)
const GRIP={phone:[[0,-.3,.03],[-.5,0,0]],briefcase:[[0,-.42,0],[0,Math.PI/2,0]],shopping:[[0,-.44,0],[0,Math.PI/2,0]],book:[[0,-.27,.05],[0,Math.PI/2,.1]],cup:[[0,-.27,.045],[0,0,0]],cane:[[0,-.27,.03],[0,0,0]]};
BUILD.held=(c,v)=>{for(const k of["L","R"]){const it=v[k];if(!it||!ITEMS[it.type])continue;const sx=k==="L"?1:-1,g=ITEMS[it.type](it),gp=it.at||GRIP[it.type];c.put("held",c.arms[sx].el,g,gp[0],gp[1]);c.prop[k]=g;}};

return {T,V,INK,PAPER,EXPR,HAIR,TOPS,ITEMS,SLOTS,BUILD,create,reach,toon,basic,outline,OL,mesh,ctex,weld,loft,shell,limbGeo,plate,ball,boxy,cached,headGeo,faceGeo,faceTex,hairGeo,hairTex,blade,onHead,headPt,HR,fx,fy,mix,shade,lum,lerp,clamp,sm,DEG,TAU,DOWN};
})();
