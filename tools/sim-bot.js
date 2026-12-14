// 시뮬레이션용 봇. sim.js가 게임 스크립트와 같은 문맥에서 실행한다 (게임의 G, run, keys 등을 그대로 쓴다).
// 봇은 사람처럼 "보이는 것"만 안다: 시야에 들어온(p.vis) 승객의 몸짓과 차림새로만 판단한다.
var __bot=(function(){
  const DT=1/20;
  let st={},last=null;
  view="t";                       // 조작 좌표를 객차 기준으로 쓴다 (규칙은 3D와 같다)
  profile.voice=false;profile.seenHelp=true;profile.seenIntro=true;   // 튜토리얼 없이 평소 난이도로
  const _endLeg=endLeg;
  endLeg=function(fail){
    const b=run.points,pb=profile.points,g=G;
    last={fail:fail||null,stamina:g.stamina,nuis:g.nuis,bumps:g.bumps,seatStops:g.seatStops,planHits:g.planHits,yields:g.yields,st:g.st,
      dp:(g.dp||[]).map(d=>[d.k,d.status]),planPts:g.planPts||0,planDone:g.planDone||0,planFail:g.planFail||0,planN:g.planN||0,meltdowns:g.meltdowns||0,eyeN:g.eyeN||0,soN:g.soN||0,soClean:(g.log||[]).filter(e=>e.k==="soClean").length,packHits:g.packHits||0,narrowSat:g.narrowSat||0,sweeps:g.sweeps||0,combo:run.combo||0,seatPts:g.pts||0,trains:run.trains||0,slack:slackN(),carMoves:g.carMoves||0};   // seatPts·trains·slack: 밸런스 측정(2026-12-14)
    _endLeg(fail);last.late=!!g.late;last.pen=!!g.pen;
    last.dp=(g.dp||[]).map(d=>[d.k,d.status]);last.planPts=g.planPts||0;last.planDone=g.planDone||0;last.planN=g.planN||0;last.combo=run?run.combo:0;
    last.gained=profile.points-pb;   // 15 이후: 번 포인트는 편도가 끝날 때 곧바로 지갑(profile.points)으로 들어간다
  };
  // 계획표: smart는 봇이 지킬 만한 계획만, random은 아무거나 3개 적는다
  function botPickPlans(cfg){
    if(!run.cand)return;
    if(cfg.planPolicy==="random"){const c=run.cand.filter(k=>k!=="carwin");   // v1.5 07: 봇은 칸을 옮기지 않으므로 "옆 칸의 도박"은 적지 않는다
   run.picks=[];while(run.picks.length<3&&c.length)run.picks.push(c.splice(irand(0,c.length-1),1)[0]);}
    else{const pre=run.picks.filter(k=>isPre(k));run.picks=pre.concat((cfg.planLikes||[]).filter(k=>run.cand.includes(k)&&!pre.includes(k))).slice(0,3);}   // 미리 적은 줄은 그대로 둔다
  }
  function pickDoor(cfg){
    if(!cfg.readsBoard)return irand(0,3);
    const c=run.crowd.map(o=>o.w),dv=[c[0],(c[0]+c[1])/2,(c[1]+c[2])/2,c[2]].map(v=>v+rand(-.18,.18));
    let b=0;for(let i=1;i<4;i++)if(dv[i]<dv[b])b=i;return b;
  }
  // 이 좌석 승객이 곧 내릴 것 같은 정도 (0이면 근거 없음)
  function prio(s,cfg){
    const p=s.occ,g=G;if(!p||p==="player"||spSeat(s)||(p.vis||0)<.5)return 0;
    if(p.dest===g.st&&g.phase==="dwell"&&p.delay!=null)return 4;
    const ts=tellState(p);
    if(ts===1||(ts===2&&sk("obs")<2))return hint(p).stage>=2?4:3;
    if(cfg.archRead&&g.st+1<=g.N&&likelyStop(p)===g.route[g.st+1])return 1;
    if(cfg.lookAhead&&cfg.archRead){const ls=likelyStop(p);for(let k=2;k<=cfg.lookAhead&&g.st+k<=g.N;k++)if(ls===g.route[g.st+k])return .6;}   // 고수: 2정거장 앞까지 차림새로 읽는다
    return 0;
  }
  function tick(cfg){
    const g=G,P=g.pl;
    for(const k in keys)keys[k]=false;
        if(g.melt>0&&!P.seat)return;   // 멘붕: 가만히 심호흡
    if(P.seat&&g.se&&g.se.k!=="lean"){if(g.yieldEv&&g.yieldEv.active&&cfg.yields&&g.yieldEv.t>1)trySit(null);return;}   // v1.5 03: 앉아서 할 일은 둘러보기 그대로, 옆자리 사건은 참기 (띠가 끝날 때까지 아무것도 누르지 않는다)
    if(P.seat&&P.seat.narrow&&!P.seat.narrow.asked&&cfg.asksRoom)excuse();   // 좁은 자리: "실례합니다"
    if(P.seat&&P.seat.lean&&!P.seat.lean.spOff&&cfg.asksRoom)excuse();   // 기대어 잠든 승객 옆자리: "실례합니다"로 깨운다 (06 2차)
    if(P.seat){if(g.yieldEv&&g.yieldEv.active&&cfg.yields&&g.yieldEv.t>1)trySit(null);
      if(!P.seat)return;
      if(cfg.archRead&&!isEndSeat(P.seat)&&g.phase==="run"){const d=slideDir(),n=d&&seatNb(P.seat,d);if(n&&isEndSeat(n))playerSlide(d);}   // v1.5 01-6: 옆 끝자리가 비면 옮겨 앉는다
      return;}
    // v1.5 01-8: 양보한 뒤 끼어들려는 쪽에 선다 (읽는 봇만)
    if(g.yieldGo&&g.yieldGo.sn&&cfg.archRead&&!st.ygSide){st.ygSide=1;yieldSide(g.yieldGo.sd);}
    if(!g.yieldGo)st.ygSide=0;
    // v1.5 01-4 눈치 순간 (2026-12-10 타이밍): 봇은 바늘을 볼 수 없으니 초록 너비에 비례한 확률로 결과를 뽑는다. 숙련 봇일수록 초록에 잘 맞춘다
    if(g.so){const so=g.so,o=so.opp;
      if(st.so!==so){st.so=so;st.soW=cfg.react;st.soCh=cfg.archRead&&weary(o)&&!desperate(o)?"back":"press";if(cfg.archRead&&(o.per==="shy"||o.per==="kind"))mouse.inside=true;}
      if(cfg.archRead){mouse.inside=true;mouse.x=o.x;mouse.y=o.y;}   // 읽는 봇은 상대를 쳐다보며 눈짓 준비
      if(so.stage==="choose")st.soW-=DT;   // 2026-12-14 두 단계: 고르는 단계에서 앉기·물러서기를 정한다 (앉기면 초록 너비에 비례한 확률로 결과)
      if(st.soW<=0){if(st.soCh==="back")soResolve("back");
        else{const w=soGreenW(g,so),k=cfg.archRead?2.6:cfg.yields?1.8:1.1,pG=Math.min(.95,w*k),pN=Math.min(1-pG,.45),r=Math.random();
          soResolve("press",r<pG?"green":r<pG+pN?(Math.random()<.5?"early":"late"):Math.random()<.6?"miss":"tooEarly");}}
      return;}
    // 시선: 0.35초마다 주변 좌석을 훑는다. 목표가 있으면 절반은 목표를 본다
    st.lookT=(st.lookT||0)-DT;
    if(st.lookT<=0){st.lookT=(cfg.stare||cfg.scan)*rand(.5,1.5);   // 한 번 볼 때 머무는 시간. 사람처럼 한 곳을 오래 보면 시선 게이지가 쌓인다
      const near=g.seats.filter(s=>hyp(s.x-P.x,s.y-P.y)<300);
      st.look=st.target&&Math.random()<.5?st.target:(near.length?pick(near):null);}
    if(st.look){mouse.inside=true;mouse.x=st.look.x;mouse.y=st.look.y;}else mouse.inside=false;
    // 내리는 사람 길 터 주기
    if(g.exitBlock&&!P.turn){
      const s=g.seats.find(x=>x.exiting&&Math.abs(P.x-x.fx)<14&&Math.abs(P.y-x.fy)<24);
      if(s){st.turnW=(st.turnW||0)+DT;if(st.turnW>=cfg.react){st.turnW=0;turnBody(s,pick([-1,1]));}}
    }
    // 빈자리가 닿으면 앉는다
    const fs=nearestFreeSeat();
    if(fs&&!spSeat(fs)&&!(st.noSit&&st.noSit())){st.sitW=(st.sitW||0)+DT;if(st.sitW>=cfg.react){st.sitW=0;trySit(fs);return;}}else st.sitW=0;
    if(P.turn)return;
    // 환승역(S)에 가까워지면 문 앞을 벗어난다
    if(cfg.avoidDoor&&P.y>AY1+2&&((g.phase==="dwell"&&XFER[g.route[g.st]]==="S"&&g.st<g.N)||(g.phase==="run"&&XFER[g.route[g.st+1]]==="S"&&g.t>TUNE.tRun*.5))){keys.KeyW=true;return;}
    // 손잡이
    if(g.phase==="run"){
      const j=g.jolts.find(j=>!j.done&&g.t>=j.at-.45);
      if(j){if(j.roll==null)j.roll=Math.random()<(j.warn&&!j.dep?cfg.brace:cfg.braceDepart);if(j.roll){keys.ShiftLeft=true;return;}}
    }
    // 목표 좌석 고르기 (0.5초마다)
    st.thinkT=(st.thinkT||0)-DT;
    if(st.thinkT<=0){st.thinkT=.5;
      let best=null,bs=0;
      for(const s of g.seats){const pr=prio(s,cfg);if(!pr)continue;
        const sc=pr-hyp(s.fx-P.x,s.fy-P.y)/220-(s.holder?1.2:0);if(!best||sc>bs){best=s;bs=sc;st.bestPr=pr;}}
      if(best&&!(st.noPlan&&st.noPlan(best))){
        const has=g.plans.some(pl=>pl.seat===best);
        if(!has&&(g.plans.length<1+sk("plan")||st.bestPr>=3))togglePlan(best);
        st.target=best;
      }else if(playerSlot()||playerGap()){st.target=null;   // 이미 좌석 앞에 서 있으면 근거 없이 돌아다니지 않는다
      }else if(!st.target||st.target.occ==="player"||!st.target.occ){
        // 근거가 없으면 앞자리가 비어 있는 가까운 좌석 앞에 선다
        let b=null,bd=1e9;for(const s of g.seats)if(!spSeat(s)&&!s.holder){const d=hyp(s.fx-P.x,s.fy-P.y);if(d<bd){bd=d;b=s;}}
        st.target=b;
      }
    }
    const s=st.target;if(!s)return;
    let tx=s.fx,ty=s.fy;
    if(s.holder){const gs=(g.gaps||[]).filter(q=>gapOn(q.ring)&&q.seats.includes(s)&&(!q.holder||q.holder===null));   // v1.5 01-1: 앞사람이 있으면 그 좌석에 걸친 빈 사이 칸에 서서 맞수가 된다
      if(gs.length){const q=gs.sort((a,b)=>hyp(a.fx-P.x,a.fy-P.y)-hyp(b.fx-P.x,b.fy-P.y))[0];tx=q.fx;ty=q.fy;}else tx+=(P.x<s.fx?-28:28);}
    if(Math.abs(P.x-tx)>40)ty=(AY0+AY1)/2;
    const dx=tx-P.x,dy=ty-P.y,d=hyp(dx,dy);
    if(d<=5){st.stuck=0;return;}
    if(g.nuis>55){st.cool=true;}if(st.cool){if(g.nuis<30)st.cool=false;else return;}   // 눈총을 받으면 잠시 가만히 있는다
    // 사람을 피해 걷는다: 8방향 중 앞이 비어 있고 목표 쪽에 가까운 방향. 없으면 기다리고, 오래 막히면 밀고 간다
    const clear=(ux,uy)=>{const px=P.x+ux*20,py=P.y+uy*20;
      for(const q of g.ps){if(q.state==="seated"||q.state==="gone"||(q.state==="boarding"&&q.step===0))continue;if(hyp(q.x-px,q.y-py)<23)return false;}return true;};
    let bx=0,by=0,bd=.2;
    for(let i=0;i<8;i++){const a=i*Math.PI/4,ux=Math.round(Math.cos(a)),uy=Math.round(Math.sin(a)),n=hyp(ux,uy),dot=(ux*dx+uy*dy)/(n*d);
      if(dot>bd&&clear(ux/n,uy/n)){bd=dot;bx=ux;by=uy;}}
    if(!bx&&!by){st.stuck=(st.stuck||0)+DT;if(st.stuck<cfg.patience)return;
      bx=Math.abs(dx)>4?Math.sign(dx):0;by=Math.abs(dy)>4?Math.sign(dy):0;if(st.stuck>cfg.patience+.8)st.stuck=0;}
    else st.stuck=Math.max(0,(st.stuck||0)-DT*.5);
    if(bx)keys[bx>0?"KeyD":"KeyA"]=true;
    if(by)keys[by>0?"KeyS":"KeyW"]=true;
  }
  const CARD_LATER={allnight:-10,stagger:-10,elev:-23};   // 체력으로 환산한 다음 대가: 밤샘 정주행 내일 최대 체력 -10, 시차 퇴근 오늘 밤 집 회복 -10, 팀장과 엘리베이터 내일 야근(-34)과 칼퇴(-11)의 차
  // smart3 (2026-12-07): 포인트 1P = 체력 0.1 (포인트는 탈락에 닿지 않아 동점 가르기 정도), 다음 통근 효과의 체력 환산 (가정)
  const CARD_PT=.1,CROWD_STA=30;   // 승객 -10%(혼잡 배수 0.1) = 체력 +3
  function cardFxVal(c,x){const f=c.fx||{};let v=0;
    if(f.crowd)v+=(1-f.crowd)*CROWD_STA;   // 야근 -35% → +10.5, 반차 -30%, 알람 -25%, 회식 -20%, 시차 퇴근 -15%
    if(f.slack)v+=2;if(f.speed)v-=(1-f.speed)*60;   // 알람: 도착 시한 여유(지각 → 팀장 호출 -6 줄임). 야식: 이동 속도 -5% → -3
    if(f.melt||f.noMelt)v+=2;if(f.joltK)v+=2;if(f.sweepK)v+=2;if(f.xferEarly)v+=2;if(f.exactBoard)v+=1;   // 봇이 실제로 쓰는 효과만 (멘붕, 흔들림, 환승 인파, 낌새 읽을 시간, 안내판으로 문 고르기)
    if(f.ptsMul)v-=(1-f.ptsMul)*30*CARD_PT;   // 이번 통근 포인트 줄임 (편도 약 30P)
    if(c.workout)v+=(run.workouts===2?5:run.workouts===1?2:0);   // 홈트: 그 주 3회째에 최대 체력 +5
    return v;}
  function runOne(cfg,maxWeeks){
    profile.skills=Object.assign({},cfg.skills||{});profile.points=0;
    startRun();const legs=[];
    while(run&&run.week<=maxWeeks){
      const info={week:run.week,day:run.day,leg:run.leg,field:fieldNow()?fieldNow().st:null,start:run.stamina,mod:run.mod&&run.mod.name,fat:run.fatigue||0,max:maxSta()},fw0=run.fullWeeks||0;   // mod·fat·max: --json의 탈락 편도 기록용 (2026-12-01)
      if(cfg.planPolicy)botPickPlans(cfg);
      if(run.picks&&run.picks.length<minPlans()){const c=run.cand.filter(k=>!run.picks.includes(k));while(run.picks.length<minPlans()&&c.length)run.picks.push(c.shift());}   // 집 카드 "루틴 점검": 2개 이상 적어야 출발한다
      for(let i=0;i<(cfg.skip||0);i++)skipTrain();   // 밸런스 측정(2026-12-14): 통근마다 열차를 cfg.skip대 보낸다 (여유를 넘기면 지각)
      startLeg(pickDoor(cfg));st={};last=null;
      if(G.dp&&G.dp.some(d=>d.k==="stand"))st.noSit=()=>G.st<standHalf();
      info.standing=G.target;
      let guard=0;
      while((mode==="play"||mode==="reboard")&&guard++<60000){
        if(mode==="reboard"){let b=0,bn=1e9;DOORS.forEach((d,i)=>{const n=G.ps.filter(p=>p.state!=="seated"&&Math.abs(p.x-d.cx)<110).length;if(n<bn){bn=n;b=i;}});reboard(cfg.readsBoard?b:irand(0,3));continue;}
        tick(cfg);update(DT);}
      if(!last){info.fail="timeout";legs.push(info);break;}
      Object.assign(info,last);if(run&&(run.fullWeeks||0)>fw0)info.wkDone=true;legs.push(info);
      if(run){
        if(run.needCard){showCard();   // 회사·집 카드: base는 기준 선택만, rest는 회복량이 큰 것, random은 아무거나
          const o=run.cardOpts,work=run.leg==="pm",deck=work?WORK_CARDS:HOME_CARDS,pol=cfg.cardPolicy||"base";
          let k=o.find(x=>deck.find(c=>c.k===x).base)||o[0];
          if(pol==="random")k=pick(o);else if(pol==="rest")k=o.slice().sort((a,b)=>cardGain(deck.find(c=>c.k===b),work).sta-cardGain(deck.find(c=>c.k===a),work).sta)[0];
          else if(pol==="smart"){const has=x=>o.includes(x);   // 17 이후: 피로가 쌓이면 피로를 푸는 카드, 체력이 낮으면 야식, 아니면 그냥 쉬기
            if(run.cardEv==="sick"&&has("sleep"))k="sleep";else if((run.fatigue||0)>=9&&has("sleep"))k="sleep";else if((run.fatigue||0)>=9&&has("stairs")&&run.arrSta>40)k="stairs";else if(run.arrSta<50&&has("snack"))k="snack";}
          else if(pol==="smart2"){   // 2026-12-04 (다음 개발 목록 3단계): 새 카드 가운데 다음 날에 체력 대가가 있는 것은 그만큼 뺀다 (CARD_LATER). 정보·계획·승객 수 효과는 기존 카드처럼 보지 않는다   // 2026-12-01: 회사 카드 개편(17, 체력·피로가 카드마다 다름) 뒤의 정책. 체력 - 피로×2가 가장 좋은 카드를 고른다. 몸살이면 일찍 자기, 야식은 체력이 50 미만일 때만, 사내 카페는 포인트가 있을 때만
            const sc=x=>{const c=deck.find(q=>q.k===x),gn=cardGain(c,work);if(gn.pts<0&&profile.points<-gn.pts)return -1e9;if(x==="snack"&&run.arrSta>=50)return -1e9;if(x==="check"&&!cfg.planPolicy)return -1e9;   // 루틴 점검: 계획표를 안 쓰는 봇은 고르지 않는다
              return gn.sta-2*gn.fat-(c.hangover||0)+(c.cure?run.hangover||0:0)+(CARD_LATER[x]||0);};
            if(run.cardEv==="sick"&&o.includes("sleep"))k="sleep";else k=o.slice().sort((x,y)=>sc(y)-sc(x))[0];}
          else if(pol==="smart3"){   // 2026-12-07 (다음 개발 목록 8단계): 카드를 값어치대로. 체력 - 피로×2 - 숙취 + 다음 날 대가(smart2와 같음)에 포인트와 다음 통근 효과를 체력으로 환산해 더한다. 정보 카드(사내 메신저·노선 앱·옆 팀의 소문·날씨 앱·출근길 커뮤니티)와 계획 효과는 봇이 쓰지 못하므로 0
            const sc=x=>{const c=deck.find(q=>q.k===x),gn=cardGain(c,work);if(gn.pts<0&&profile.points<-gn.pts)return -1e9;if(x==="snack"&&run.arrSta>=50)return -1e9;if(x==="check"&&!cfg.planPolicy)return -1e9;
              return gn.sta-2*gn.fat-(c.hangover||0)+(c.cure?run.hangover||0:0)+(CARD_LATER[x]||0)+gn.pts*CARD_PT+cardFxVal(c,x);};
            if(run.cardEv==="sick"&&o.includes("sleep"))k="sleep";else k=o.slice().sort((x,y)=>sc(y)-sc(x))[0];}
          else if(pol==="quiet"){const q=o.find(x=>{const cc=deck.find(c=>c.k===x);return cc.fx&&cc.fx.crowd;});if(q)k=q;}
          info.card=k;chooseCard(k);
          if(mode==="pre"){const o=preOptions();preDone(!cfg.planPolicy?null:cfg.planPolicy==="random"?pick(o):(cfg.planLikes||[]).find(x=>o.includes(x))||null);}}   // 내일 출근 계획 미리 적기 (2026-12-04): 계획표를 쓰는 봇만 적는다
        else if(run.day>lastWorkDay()&&run.day<5)showWeekend();   // 금요일이 공휴일이라 목요일 퇴근으로 주를 마감했으면: 공휴일부터 쉰다 (게임에서는 주간 일정 → 주말 화면)
        else if(run.day>=5){restWeekend();if(run.week<=maxWeeks)showPlatform();}   // 주말은 쉰다 (04)
        else showPlatform();
        while(run&&mode==="weekend"&&run.week<=maxWeeks)restDay();   // 평일 공휴일 (04): 쉰다
      }
    }
    if(run){legs.bonus=Math.round((run.daysDone||0)*DAY_BONUS.day*(1+DAY_BONUS.wk*(run.fullWeeks||0)));profile.points+=legs.bonus;}else legs.bonus=null;   // 최대 주차까지 버틴 런: 그만둔 것처럼 버틴 날 보너스를 더한다 (8단계 포인트 어림)
    legs.wallet=profile.points;   // 런이 끝난 뒤 지갑 (편도 포인트 + 카드 포인트 - 카드에 쓴 포인트 + 버틴 날 보너스·월급날)
    run=null;return legs;
  }
  return {runOne};
})();
