// v1.5 02 (2026-12-10): 가중치로 직접 계산하는 짧은 스크립트. 시뮬레이션이 아니다.
// 차림만 보고 최다 역을 찍었을 때 맞는 비율, 단서 둘(차림×사정)일 때의 비율, 한계획 구간 역별 하차 비중과 사당 전 세 역, 캐릭터 구간의 큰 환승역 비중.
// 처음 타 있던 승객(평소 유형 11칸 ARCH_POOL)의 가중치만 본다. 환승역 물갈이(xferPrep), 초반 세 역 보정, 특수 승객, 그날의 흔들림은 뺀다.
// 사용: node tools/clue-calc.js [index.html]   ·   수치를 바꿔 보려면 TUNEX="{hubPre:2.5}" node tools/clue-calc.js
const fs=require("fs"),vm=require("vm");
const html=fs.readFileSync(process.argv[2]||require("path").join(__dirname,"..","index.html"),"utf8"),m=html.match(/<script>\s*([\s\S]*?)<\/script>/);
const hole=new Proxy(function(){},{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==="then")return undefined;if(k==="length")return 0;if(k==="children")return{length:0};return hole;},set(){return true;},apply(){return hole;},construct(){return hole;}});
const store={};const ctx={console,document:{getElementById:()=>hole,querySelectorAll:()=>[],createElement:()=>hole,body:hole,addEventListener(){}},addEventListener(){},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},innerWidth:1280,innerHeight:720,performance:{now:()=>0},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v;}},Audio:function(){return hole;}};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext(m[1],ctx);
const R=s=>vm.runInContext(s,ctx);
const after=R("typeof destOpts==='function'");
R("run=newRun();");if(process.env.TUNEX)R("Object.assign(TUNE,"+process.env.TUNEX+")");
// 한 사람의 하차 분포 {역 인덱스 또는 99: 확률}
function dist(arch,leg,route,from,err){
  const g={route,legKey:leg,N:route.length-1,st:from,evSt:null,flow:null};
  ctx.__g=g;R("G=__g;");
  let opts;
  if(after){ctx.__a=[arch,leg,route,from,err||null];opts=R("destOpts(__a[0],__a[1],__a[2],__a[3],{err:__a[4],board:false,noNoise:true})");}
  else{ctx.__a=[arch,leg,route,from];opts=R("(function(arch,legKey,route,from){const w=ARCH[arch][legKey]||ARCH[arch].pm,opts=[];for(let i=from+1;i<route.length;i++){let v=destW(arch,legKey,route[i]);if(v>0)opts.push([i,v]);}if(w.any)for(let i=from+1;i<route.length;i++)opts.push([i,w.any/(route.length-1)]);if(w.beyond)opts.push([99,w.beyond]);return opts;})(__a[0],__a[1],__a[2],__a[3])");}
  const d={};let t=0;for(const [i,v] of opts){d[i]=(d[i]||0)+v;t+=v;}for(const k in d)d[k]/=t;return d;
}
const POOL=R("ARCH_POOL"),route=leg=>R(`routeBetween(${leg==="am"?'"신림","강남"':'"강남","신림"'})`);
const pct=v=>(v*100).toFixed(0)+"%";
const out={mode:after?"after":"before"};
for(const leg of["am","pm"]){
  const rt=route(leg),N=rt.length-1;
  const rows=[];let accTop=0,nTop=0,accAll=0;const alight={};
  for(const a of POOL){const d=dist(a,leg,rt,0);
    // 최다 '역'(안 내림 제외)과 그 비율
    let best=null,bv=0;for(const k in d)if(k!=="99"&&d[k]>bv){bv=d[k];best=+k;}
    // 최다 선택지(안 내림 포함)로 찍었을 때
    let bo=0;for(const k in d)bo=Math.max(bo,d[k]);
    if(!["plain","sleeper"].includes(a)){accTop+=bv;nTop++;}accAll+=bo;
    for(const k in d)alight[k]=(alight[k]||0)+d[k]/POOL.length;
    if(!rows.some(r=>r.a===a))rows.push({a,top:best!=null?rt[best]:"-",share:pct(bv),cand:Object.keys(d).filter(k=>k!=="99"&&d[k]>=.1).length,stay:pct(d[99]||0)});
  }
  out[leg]={rows,avgTopShare_typed:pct(accTop/nTop),guessBest_all:pct(accAll/POOL.length),
    alight:Object.fromEntries(Object.entries(alight).sort((a,b)=>(+a[0])-(+b[0])).map(([k,v])=>[k==="99"?"안 내림":rt[k],pct(v)]))};
  if(leg==="am"){const si=rt.indexOf("사당");let pre=0;for(let i=si-3;i<si;i++)pre+=alight[i]||0;out[leg].preSadang3=pct(pre);out[leg].sadang=pct(alight[si]||0);}
  else{const si=rt.indexOf("사당");out[leg].sadang=pct(alight[si]||0);let pre=0;for(let i=si-3;i<si;i++)pre+=alight[i]||0;out[leg].preSadang3=pct(pre);}
  if(after){   // 단서 둘: 사정이 붙은 승객은 (차림, 사정) 조합으로 최다 역을 찍는다
    let acc=0,n=0;const ERR=R("ERRANDS");
    for(const a of POOL){if(["sleeper"].includes(a))continue;
      for(const e of ERR){if(!e.st.some(s=>{const i=rt.indexOf(s);return i>0&&i<N;}))continue;
        const d=dist(a,leg,rt,0,e.k);let bv=0;for(const k in d)if(k!=="99")bv=Math.max(bv,d[k]);acc+=bv;n++;}}
    out[leg].twoClues=pct(acc/n)+" (사정이 붙은 승객, 차림×사정 "+n+"조합 평균)";}
}
// 다른 캐릭터 구간의 큰 환승역 비중 (출근·퇴근, 처음 타 있던 승객)
const CH=R("CHARS.map(c=>[c.k,c.home,c.work])");out.hubs={};
for(const [k,h,w] of CH)for(const leg of["am","pm"]){const rt=leg==="am"?R(`routeBetween("${h}","${w}")`):R(`routeBetween("${w}","${h}")`),N=rt.length-1;R("run.leg='"+leg+"';");
  const al={};for(const a of POOL){const d=dist(a,leg,rt,0);for(const x in d)al[x]=(al[x]||0)+d[x]/POOL.length;}
  let top=null,tv=0;for(const x in al)if(x!=="99"&&+x<N&&al[x]>tv){tv=al[x];top=+x;}
  out.hubs[k+" "+leg]={top:top!=null?rt[top]:"-",share:pct(tv),hubs:rt.map((n,i)=>[n,i]).filter(([n,i])=>i>0&&i<N&&R(`XFER["${n}"]==="S"`)).map(([n,i])=>{let pre=0;for(let j=Math.max(1,i-3);j<i;j++)pre+=al[j]||0;return n+" "+pct(al[i]||0)+" (앞 세 역 "+pct(pre)+")";}).join(", ")};}
console.log(JSON.stringify(out,null,1));
