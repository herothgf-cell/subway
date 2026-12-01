# 개발용 설정 툴 1단계 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `?debug=1`로 열었을 때 ` 키로 여는 게임 안 패널을 만든다. 1단계 범위는 패널 틀, 수치 탭(1차 조정값), 지금 있는 개발용 기능(달력, 투명 처리, 손잡이 영역, 시험 키)을 패널로 옮기는 것이다.

**Architecture:** `index.html` 안 게임 스크립트에 조정값 목록(`TUNE_DEF`)과 현재 값(`TUNE`)을 두고, 흩어진 상수 30개를 `TUNE.키`로 읽게 바꾼다. 개발용 저장(`DEV`)은 `?debug=1`일 때만 읽고 쓴다. 패널 화면은 새 파일 `dev.js`가 맡는다. 시뮬레이터는 `index.html`의 첫 인라인 스크립트만 실행하므로, 조정값 목록은 `index.html`에 있어야 하고 `dev.js`는 브라우저에서만 돈다.

**Tech Stack:** 순수 JS(빌드 없음), three.js r128(CDN), Node `vm`으로 도는 헤드리스 시뮬레이터(`tools/sim.js`)

**Spec:** `plan/v1/19_dev_tool_v1.html` (8장 1단계, 3·4장, 6장 1단계 행, 7장 저장·적용 조건, 10장 결정)

## Global Constraints

- 개발용 패널, 구석 표시, 조정값 적용은 모두 주소에 `?debug=1`이 있을 때만 있다. 없이 열면 저장값을 읽지 않고 코드 기본값으로 논다. 저장값은 지우지 않는다.
- 슬롯 1~3에서 수치를 바꾼 채 한 런도 평소대로 기록한다(기록 막기를 넣지 않는다).
- 1차 조정값은 문서 4-2의 25행이다. 한 행에 값이 둘 이상인 행(서 있는 승객, 상한, 버틴 날 보너스, 주행·정차 시간)은 값마다 따로 두어 조정값은 30개다. 그 밖의 상수는 옮기지 않는다.
- 옮기기 전과 후의 게임이 같아야 한다: 같은 시드의 시뮬레이터 결과(JSON)가 완전히 같아야 한다.
- 저장 키는 지금과 같은 `plan-line2-dev`. 옛 형식 `{ghost, homeBase}`는 새 형식으로 옮긴다.
- 화면 글과 커밋 메시지는 한국어. 기존 코드처럼 한 줄 주석을 단다.
- `index.html`과 `game3d.js`는 다른 작업이 자주 고친다. 줄 번호를 믿지 말고, 이 계획에 적은 "찾을 글"로 위치를 찾는다. 시작 전에 최신 `main`에서 작업 트리(worktree)를 만든다.

## Review Focus

1. 패널이 열린 채 입력 칸에 숫자 1·2·3이나 Tab을 치면, 게임의 시험 키(체력 -20 등)와 계획표 접기가 동작하면 안 된다. 패널 안에서 친 키는 게임으로 가지 않아야 한다 → Task 3 Step 4.
2. 통근 중 패널을 열면 마우스 잠금이 풀리는데, 이때 일시정지 화면이 함께 뜨면 안 된다. 패널이 열린 채 Esc를 누르면 패널만 닫혀야 한다 → Task 3 Step 4.
3. 패널을 누른 클릭이 게임으로 새면 안 된다(3D에서 마우스 잠금 요청, 탑뷰에서 좌석 클릭) → Task 3 Step 4.
4. `?debug=1` 없이 열면 ` 키는 아무 일도 하지 않고, 구석 표시가 없고, 콘솔 오류가 없어야 한다 → Task 3 Step 4.
5. 직접 입력 칸에 빈 값, 글자, 범위 밖 값을 넣으면 이전 값을 유지하거나 범위 끝으로 맞춰야 한다. 값이 `NaN`으로 저장되면 안 된다 → Task 1 테스트 `tuneSet_invalid`, Task 4 Step 4.

---

## 파일 구조

| 파일 | 할 일 |
|---|---|
| `index.html` (인라인 게임 스크립트) | `DEBUG`를 스크립트 맨 앞으로 옮긴다. 조정값 목록 `TUNE_DEF`, 값 `TUNE`, 개발용 저장 `DEV`와 함수들을 둔다. 상수 30개의 사용처를 `TUNE`으로 바꾼다. 시험 동작 `devAct`를 둔다. 타이틀 화면의 개발용 상자를 없애고 `dev.js`를 불러온다 |
| `dev.js` (새 파일) | 패널 DOM·CSS, 열기/닫기와 멈춤, 키·마우스 가로채기, 탭 3개(상황: 달력 / 수치 / 표시), 구석 표시 "개발용 값 N개" |
| `game3d.js` | `DEVOPT.ghost` → `DEV.show.ghost`. 손잡이 영역과 "[개발] 손잡이 영역" 글을 `DEV.show.zones`로 켜고 끈다 |
| `tools/sim-bot.js` | `T_RUN` → `TUNE.tRun` |
| `tools/test-dev.js` (새 파일) | 헤드리스 시험: 게임 스크립트를 `vm`에서 돌려 조정값·저장·이전·범위를 확인한다 |
| 문서 | `plan/v1/19_dev_tool_v1.html`, `plan/v1/index.html`, `plan/v1/DECISIONS.md`, `PLAN.md`, `README.md` |

## 조정값 목록 (Task 1에서 그대로 쓴다)

`when` 값의 화면 이름: `now` 즉시, `seg` 다음 역, `leg` 다음 통근, `week` 다음 주, `card` 다음 카드, `rest` 다음 쉬는 날, `end` 런이 끝날 때. 주행·정차 시간은 역마다 다시 읽으므로 문서의 "다음 통근" 대신 "다음 역"으로 적는다.

| 묶음 `g` | 키 `k` | 이름 `n` | 기본 `v` | `min` | `max` | `step` | `when` | `doc` |
|---|---|---|---|---|---|---|---|---|
| 체력·회복 | standBase | 서 있을 때 기본 소모 (초당) | 0.22 | 0.05 | 0.6 | 0.01 | now | 16 |
| 체력·회복 | standNear | 주변 승객 1명당 더하는 소모 (6명까지) | 0.015 | 0 | 0.05 | 0.001 | now | 16 |
| 체력·회복 | seatRec | 앉은 회복 (초당) | 0.8 | 0.2 | 2 | 0.05 | now | 16 |
| 체력·회복 | endRec | 끝자리 회복 배수 | 1.3 | 1 | 2 | 0.05 | now | 11 |
| 체력·회복 | leanK | 문 옆 기대기 소모 배수 | 0.6 | 0.2 | 1 | 0.05 | now | 11 |
| 체력·회복 | workBase | 회사 기준 회복 | 20 | 0 | 50 | 1 | card | 17 |
| 체력·회복 | homeBase | 집 기준 회복 | 35 | 20 | 60 | 5 | card | 17 |
| 누적 피로 | fatPer | 최대 체력 -1이 되는 피로 | 3 | 1 | 10 | 1 | now | 16 |
| 누적 피로 | fatFloor | 최대 체력 하한 | 60 | 30 | 100 | 5 | now | 16 |
| 누적 피로 | fatRest | 쉬는 날 하루 피로 회복 | 15 | 0 | 40 | 1 | rest | 16 |
| 혼잡 | crowdBase | 서 있는 승객 기본 | 46 | 10 | 100 | 1 | leg | 16 |
| 혼잡 | crowdLv | 서 있는 승객 레벨당 | 3.2 | 0 | 8 | 0.1 | leg | 16 |
| 혼잡 | crowdPm | 서 있는 승객 퇴근 더하기 | 6 | 0 | 30 | 1 | leg | 16 |
| 혼잡 | capNormal | 서 있는 승객 상한 (평소) | 104 | 40 | 200 | 4 | leg | 16 |
| 혼잡 | capPacked | 서 있는 승객 상한 (만원) | 128 | 40 | 240 | 4 | leg | 16 |
| 혼잡 | pressCrowd | 5주차부터 주마다 혼잡 더하기 | 0.08 | 0 | 0.3 | 0.01 | leg | 16 |
| 특수 승객 | pCarrier | 캐리어 등장 확률 | 0.3 | 0 | 1 | 0.05 | leg | 06 |
| 특수 승객 | pCall | 큰 소리 통화 등장 확률 | 0.35 | 0 | 1 | 0.05 | leg | 06 |
| 특수 승객 | pDrunk | 취객 등장 확률 (퇴근길) | 0.4 | 0 | 1 | 0.05 | leg | 06 |
| 특수 승객 | drunkDrain | 취객 곁 체력 소모 (초당) | 0.5 | 0 | 2 | 0.05 | now | 06 |
| 특수 승객 | drunkR | 취객 반경 | 58 | 20 | 150 | 2 | now | 06 |
| 일정 | pRain | 비 오는 날 확률 | 0.2 | 0 | 1 | 0.05 | week | 04 |
| 일정 | pQuiet | 한산한 날 확률 | 0.25 | 0 | 1 | 0.05 | week | 04 |
| 일정 | pPacked | 만원 열차 확률 (평일) | 0.15 | 0 | 1 | 0.05 | week | 04 |
| 일정 | pEvent | 행사일 확률 | 0.1 | 0 | 1 | 0.05 | week | 04 |
| 포인트 | bonusDay | 버틴 날 보너스 (하루) | 15 | 0 | 60 | 1 | end | 15 |
| 포인트 | bonusWk | 버틴 날 보너스 (개근한 주마다) | 0.1 | 0 | 0.5 | 0.01 | end | 15 |
| 포인트 | rerollP | 카드 다시 뽑기 비용 | 20 | 0 | 100 | 5 | now | 17 |
| 시간 | tRun | 역 사이 주행 시간 (초) | 14 | 6 | 30 | 0.5 | seg | - |
| 시간 | tDwell | 정차 시간 (초) | 7.5 | 3 | 20 | 0.5 | seg | - |

---

### Task 1: 조정값 목록과 개발용 저장

**Files:**
- Modify: `index.html` (인라인 게임 스크립트의 맨 앞, `const W=1280,H=720,TAU=` 줄 다음 / 지금의 `const DEV_DEF=`·`const DEVOPT=`·`function devSave()` 세 줄 / `const CARD_BASE=` 줄 / `const DEBUG=` 줄 / 타이틀의 개발용 설정 `dvG`·`dvH` 바인딩)
- Modify: `game3d.js` (`DEVOPT` 두 곳)
- Create: `tools/test-dev.js`

**Interfaces:**
- Produces (모두 인라인 스크립트의 전역):
  - `const DEBUG: boolean` (지금 식 그대로, 스크립트 맨 앞으로 옮김)
  - `const TUNE_DEF: Array<{g,k,n,v,min,max,step,when,doc}>` (위 표 30개, 표 순서대로)
  - `const TUNE_WHEN: {now:"즉시", seg:"다음 역", leg:"다음 통근", week:"다음 주", card:"다음 카드", rest:"다음 쉬는 날", end:"런이 끝날 때"}`
  - `const TUNE: {[k:string]: number}`: 기본값으로 만들고, `DEBUG`이면 저장값을 덮는다
  - `const DEV_KEY="plan-line2-dev"`, `const DEV_SHOW_DEF={ghost:false, zones:true}`
  - `const DEV: {v:2, tune:{[k]:number}, show:{ghost:boolean, zones:boolean}, ui:{tab:"scene"|"tune"|"show", fold:{[g]:boolean}}}`: `tune`에는 기본값과 다른 값만 둔다
  - `function tuneClamp(d, x): number`: 빈 글자(공백만 있는 글자 포함), `null`, `undefined`, 숫자로 읽히지 않는 값은 `NaN`(`Number("")`가 0이 되므로 따로 막는다). 숫자이면 `min`~`max`로 자르고 `min`에서 `step` 칸에 맞춘 뒤 `step`의 소수 자릿수로 반올림
  - `function tuneSet(k: string, x: any): number`: 모르는 키는 `undefined`를 돌려주고 아무것도 바꾸지 않는다. `tuneClamp`가 `NaN`이면 지금 값을 그대로 둔다. 바꾸면 `DEV.tune` 갱신(기본값과 같으면 지운다) 후 `devSave()`. 지금 값을 돌려준다
  - `function tuneReset(k: string): void`, `function tuneResetGroup(g: string): void`, `function tuneResetAll(): void`
  - `function devShowSet(k: "ghost"|"zones", v: boolean): void`
  - `function devChanged(): {tune:number, show:number, total:number}`
  - `function devSave(): void`: `DEBUG`일 때만 `localStorage[DEV_KEY]`에 `DEV`를 JSON으로 쓴다(디버그 아닌 세션이 저장값을 기본값으로 덮지 않게)
- Consumes: 없음

- [ ] **Step 1: 옮기기 전 기준 결과를 저장한다**

코드를 바꾸기 전에, 다른 작업이 들어간 최신 코드 그대로 돌린다. 약 1~2분 걸린다(참고: 10런 × 봇 4종 × 2주는 약 10분). JSON에는 걸린 시간이 들어가지 않아 그대로 비교할 수 있다.

Run: `node tools/sim.js 3 2 1 --bots=고수,초보 --json <작업 폴더 밖 임시 경로>/dev-before.json`
Expected: 마지막에 봇 두 개의 결과 표가 나오고 JSON 파일이 생긴다.

- [ ] **Step 2: 실패하는 시험을 쓴다 (`tools/test-dev.js`)**

`tools/sim.js`의 `makeContext`처럼 화면 요소를 빈 객체로 대신해, `index.html`의 첫 인라인 스크립트(`/<script>\s*([\s\S]*?)<\/script>/`)를 `vm`에서 돌린다. 뽑아낸 스크립트 글은 `SCRIPT`로 둔다(Task 2의 시험이 쓴다). 도움 함수 `load({search="", store={}})`는 `ctx.location={search}`, 미리 채운 `localStorage`를 주고 컨텍스트를 돌려준다. 결과는 "통과 N / 실패 M"으로 찍고, 실패가 있으면 종료 코드 1.

```js
const WANT={standBase:.22,standNear:.015,seatRec:.8,endRec:1.3,leanK:.6,workBase:20,homeBase:35,
  fatPer:3,fatFloor:60,fatRest:15,crowdBase:46,crowdLv:3.2,crowdPm:6,capNormal:104,capPacked:128,pressCrowd:.08,
  pCarrier:.3,pCall:.35,pDrunk:.4,drunkDrain:.5,drunkR:58,pRain:.2,pQuiet:.25,pPacked:.15,pEvent:.1,
  bonusDay:15,bonusWk:.1,rerollP:20,tRun:14,tDwell:7.5};
const run=(c,s)=>vm.runInContext(s,c);

test("defaults_match_old_constants",()=>{const c=load();
  eq(run(c,"JSON.stringify(TUNE)"),JSON.stringify(WANT));                       // 키 30개, 표 순서, 옛 상수 값
  eq(run(c,"TUNE_DEF.every(d=>d.min<=d.v&&d.v<=d.max&&d.step>0&&tuneClamp(d,d.v)===d.v&&d.when in TUNE_WHEN&&d.g&&d.n&&d.doc)"),true);});
test("stored_ignored_without_debug",()=>{const c=load({store:{"plan-line2-dev":JSON.stringify({v:2,tune:{seatRec:.5},show:{ghost:true}})}});
  eq(run(c,"TUNE.seatRec"),.8);eq(run(c,"DEV.show.ghost"),false);
  run(c,"devSave()");eq(JSON.parse(run(c,"localStorage.getItem('plan-line2-dev')")).tune.seatRec,.5);});   // 저장값을 덮지 않는다
test("stored_applied_with_debug",()=>{const c=load({search:"?debug=1",store:{"plan-line2-dev":JSON.stringify({v:2,tune:{seatRec:.5},show:{ghost:true}})}});
  eq(run(c,"TUNE.seatRec"),.5);eq(run(c,"DEV.show.ghost"),true);eq(run(c,"DEV.show.zones"),true);});
test("old_format_migrates",()=>{const c=load({search:"?debug=1",store:{"plan-line2-dev":JSON.stringify({ghost:true,homeBase:30})}});
  eq(run(c,"TUNE.homeBase"),30);eq(run(c,"DEV.show.ghost"),true);
  run(c,"devSave()");const s=JSON.parse(run(c,"localStorage.getItem('plan-line2-dev')"));eq(s.v,2);eq(s.tune.homeBase,30);eq("ghost" in s,false);});
test("bad_stored_values",()=>{const c=load({search:"?debug=1",store:{"plan-line2-dev":JSON.stringify({v:2,tune:{seatRec:99,fatPer:"abc",nope:5}})}});
  eq(run(c,"TUNE.seatRec"),2);eq(run(c,"TUNE.fatPer"),3);eq(run(c,"'nope' in TUNE"),false);
  const d=load({search:"?debug=1",store:{"plan-line2-dev":"{"}});eq(run(d,"JSON.stringify(TUNE)"),JSON.stringify(WANT));});
test("tuneSet_snaps_and_saves",()=>{const c=load({search:"?debug=1"});
  eq(run(c,"tuneSet('seatRec',.83)"),.85);eq(run(c,"TUNE.seatRec"),.85);
  eq(JSON.parse(run(c,"localStorage.getItem('plan-line2-dev')")).tune.seatRec,.85);
  eq(run(c,"tuneSet('seatRec',.8)"),.8);eq("seatRec" in JSON.parse(run(c,"localStorage.getItem('plan-line2-dev')")).tune,false);});
test("tuneSet_invalid",()=>{const c=load({search:"?debug=1"});
  eq(run(c,"tuneSet('seatRec','')"),.8);eq(run(c,"tuneSet('seatRec','abc')"),.8);eq(run(c,"tuneSet('seatRec',-5)"),.2);
  eq(run(c,"tuneSet('nope',1)"),undefined);eq(run(c,"'nope' in TUNE"),false);});
test("devChanged_counts",()=>{const c=load({search:"?debug=1"});
  run(c,"tuneSet('seatRec',1);tuneSet('pRain',.5);devShowSet('ghost',true)");
  eq(run(c,"JSON.stringify(devChanged())"),JSON.stringify({tune:2,show:1,total:3}));
  run(c,"tuneResetGroup('일정')");eq(run(c,"devChanged().tune"),1);
  run(c,"tuneResetAll()");eq(run(c,"devChanged().tune"),0);});
test("card_base_reads_tune",()=>{const c=load({search:"?debug=1"});
  run(c,"tuneSet('homeBase',40);tuneSet('workBase',25)");eq(run(c,"CARD_BASE.home"),40);eq(run(c,"CARD_BASE.work"),25);});
```

- [ ] **Step 3: 시험을 돌려 실패를 확인한다**

Run: `node tools/test-dev.js`
Expected: FAIL. `TUNE is not defined` 같은 오류로 시험이 실패한다.

- [ ] **Step 4: 조정값 목록과 저장을 넣는다 (`index.html`)**

`const DEBUG=` 한 줄을 지금 자리(입력 처리 앞)에서 인라인 스크립트 맨 앞으로 옮긴다. 지금은 `const DEVOPT`가 `DEBUG`보다 먼저 실행되므로, 옮기지 않으면 초기화 전 참조 오류가 난다. 그 아래에 위 Interfaces의 상수와 함수를 두고, 위 표 30행을 `TUNE_DEF`로 적는다. 불러오기는 `DEBUG`일 때만 한다: JSON 파싱 실패는 빈 객체로, `v`가 없고 `ghost`나 `homeBase`가 있으면 옛 형식으로 보고 `{v:2, tune:{homeBase}, show:{ghost}}`로 옮긴다. 저장값의 `tune`은 키마다 `tuneClamp`를 거치고, `NaN`이거나 모르는 키는 버린다. `show`는 `DEV_SHOW_DEF`의 키만 불리언으로 받는다. 지금의 `DEV_DEF`·`DEVOPT`·옛 `devSave`는 지운다. `CARD_BASE`는 `{get work(){return TUNE.workBase;}, get home(){return TUNE.homeBase;}}`로 바꾼다(`REROLL_P`는 Task 2에서 옮긴다). 타이틀 화면의 `dvG`는 `devShowSet("ghost", …)`, `dvH`는 `tuneSet("homeBase", …)`로 바꾼다. 이 상자는 Task 4에서 없어지지만 그때까지 동작하게 둔다. `dvH`의 보기 목록은 `[20,25,…,60]`으로 넓힌다.

`game3d.js`의 `typeof DEVOPT!=="undefined"&&DEVOPT.ghost` 두 곳은 `typeof DEV!=="undefined"&&DEV.show.ghost`로 바꾼다.

- [ ] **Step 5: 시험을 돌려 통과를 확인한다**

Run: `node tools/test-dev.js`
Expected: `통과 9 / 실패 0`, 종료 코드 0.

- [ ] **Step 6: 커밋**

```bash
git add index.html game3d.js tools/test-dev.js
git commit -m "개발용 설정 툴 1단계: 조정값 목록(TUNE)과 개발용 저장(DEV), ?debug=1일 때만 적용, 옛 설정 이전, 시험 tools/test-dev.js"
```

---

### Task 2: 상수 30개의 사용처를 조정값으로

**Files:**
- Modify: `index.html` (아래 표의 "찾을 글")
- Modify: `tools/sim-bot.js` (`T_RUN`)
- Modify: `tools/test-dev.js` (시험 1개 추가)

**Interfaces:**
- Consumes: Task 1의 `TUNE`, `TUNE_DEF`, `tuneSet`
- Produces: `SEAT_REC`, `END_REC`, `LEAN_K`, `REROLL_P`, `EVENT_P`, `DRUNK_R`, `T_RUN`, `T_DWELL` 이름이 없어진다. `FAT.per/floor/restDay`와 `DAY_BONUS.day/wk`는 `TUNE`을 읽는 getter로 남는다

| 값 | 찾을 글 | 바꿀 것 |
|---|---|---|
| standBase, standNear | `(.22+.015*Math.min(6,near))` | `(TUNE.standBase+TUNE.standNear*Math.min(6,near))` |
| seatRec | `SEAT_REC*` (앉은 회복 식), `const SEAT_REC=.8,NUIS_DECAY=.8;` | `TUNE.seatRec*`, `const NUIS_DECAY=.8;` |
| endRec, leanK | `END_REC`, `LEAN_K` 사용처, `const END_REC=1.3,LEAN_K=.6;` | `TUNE.endRec`, `TUNE.leanK`. 선언 줄은 지운다 |
| rerollP | `REROLL_P` 세 곳과 `CARD_BASE` 줄의 `,REROLL_P=20` | `TUNE.rerollP`. 선언은 지운다 |
| fatPer, fatFloor, fatRest | `const FAT={per:3,floor:60,restDay:15};` | 같은 이름의 getter 세 개(`TUNE.fatPer` 등) |
| crowdBase, crowdLv, crowdPm | `(46+3.2*L+(am?0:6))` | `(TUNE.crowdBase+TUNE.crowdLv*L+(am?0:TUNE.crowdPm))` |
| capNormal, capPacked | `(g.mod.packed?128:104)` | `(g.mod.packed?TUNE.capPacked:TUNE.capNormal)` |
| pressCrowd | `const pressCrowd=w=>1+.08*` | `1+TUNE.pressCrowd*` |
| pCarrier | `if(Math.random()<.3){   // 캐리어` | `<TUNE.pCarrier` |
| pCall | `if(Math.random()<.35){   // 큰 소리 통화` | `<TUNE.pCall` |
| pDrunk | 취객 줄의 `&&Math.random()<.4){` | `<TUNE.pDrunk` |
| drunkDrain | `g.stamina-=.5*dt` (취객 곁), 글 `"취객 곁 · 체력 초당 -0.5"` | `TUNE.drunkDrain*dt`, `"취객 곁 · 체력 초당 -"+TUNE.drunkDrain` |
| drunkR | `DRUNK_R` 사용처, `const DRUNK_R=58,DRUNK_LINES=` | `TUNE.drunkR`, `const DRUNK_LINES=` |
| pRain, pQuiet, pPacked | `makeWeek`의 `Math.random()<.2,o={d,rain`, `Math.random()<.25`, `Math.random()<.15)o.packed` | `TUNE.pRain`, `TUNE.pQuiet`, `TUNE.pPacked` |
| pEvent | `const EVENT_P=.1;`, `Math.random()<EVENT_P` | 선언을 지우고 `TUNE.pEvent` |
| bonusDay, bonusWk | `const DAY_BONUS={day:15,wk:.1};` | getter 두 개 |
| tRun, tDwell | `const T_RUN=14,T_DWELL=7.5;`, `T_RUN`·`T_DWELL` 사용처 | 선언을 지우고 `TUNE.tRun`, `TUNE.tDwell` |

`makeWeek`의 `Math.random()<.2`는 카드 뽑기(`cardDraw`의 `roll=Math.random()<.2`)에도 같은 글이 있으니, `rain` 쪽만 바꾼다. 난수를 부르는 횟수와 순서는 바꾸지 않는다(시뮬레이터 결과가 같아야 한다).

- [ ] **Step 1: 실패하는 시험을 더한다**

```js
test("old_constant_names_gone",()=>{const src=SCRIPT;   // load와 같은 인라인 스크립트 글
  for(const n of ["SEAT_REC","END_REC","LEAN_K","REROLL_P","EVENT_P","DRUNK_R","T_RUN","T_DWELL","DEVOPT","DEV_DEF"])
    eq(new RegExp("\\b"+n+"\\b").test(src),false,n);
  for(const s of [".22+.015*","?128:104",".08*Math.max","46+3.2*L"])eq(src.includes(s),false,s);});   // 주석에 남은 옛 이름도 지운다
test("getters_follow_tune",()=>{const c=load({search:"?debug=1"});
  run(c,"tuneSet('fatRest',20);tuneSet('bonusDay',30)");eq(run(c,"FAT.restDay"),20);eq(run(c,"DAY_BONUS.day"),30);});
```

- [ ] **Step 2: 시험을 돌려 실패를 확인한다**

Run: `node tools/test-dev.js`
Expected: FAIL. `old_constant_names_gone`이 `SEAT_REC`에서, `getters_follow_tune`이 `FAT.restDay`(15)에서 실패한다.

- [ ] **Step 3: 위 표대로 사용처를 바꾼다**

`tools/sim-bot.js`의 `g.t>T_RUN*.5`는 `g.t>TUNE.tRun*.5`로 바꾼다.

- [ ] **Step 4: 시험을 돌려 통과를 확인한다**

Run: `node tools/test-dev.js`
Expected: `통과 11 / 실패 0`

- [ ] **Step 5: 시뮬레이터 결과가 옮기기 전과 같은지 확인한다**

Run: `node tools/sim.js 3 2 1 --bots=고수,초보 --json <임시 경로>/dev-after.json` 후 `node -e "const a=require('<임시>/dev-before.json'),b=require('<임시>/dev-after.json');console.log(JSON.stringify(a)===JSON.stringify(b)?'같음':'다름')"`
Expected: `같음`. 다르면 바꾼 식이나 난수 순서를 다시 본다. 다른 작업의 커밋이 그 사이에 들어왔다면, 그 커밋 위에서 Step 1부터 다시 잰다.

- [ ] **Step 6: 커밋**

```bash
git add index.html tools/sim-bot.js tools/test-dev.js
git commit -m "개발용 설정 툴 1단계: 상수 30개를 조정값(TUNE)으로 읽게 바꿈. 같은 시드 시뮬레이션 결과 동일"
```

---

### Task 3: 패널 틀 (dev.js)

**Files:**
- Create: `dev.js`
- Modify: `index.html` (마지막 `<script src="game3d.js"></script>` 바로 다음 줄에 `<script src="dev.js"></script>`)

**Interfaces:**
- Consumes: `DEBUG`, `DEV`, `devSave`, `devChanged` (Task 1), 게임 전역 `mode`, `paused`, `G`, `keys`, `annPause`, `$`
- Produces: `window.devPanel={open(), close(), toggle(), isOpen(): boolean, refresh()}`. `refresh()`는 탭 이름의 개수와 구석 표시를 다시 그린다. Task 4는 탭 내용을 `devPanel.tabs.scene|tune|show = el => void` 함수로 등록하고, 값이 바뀌면 `devPanel.refresh()`를 부른다

- [ ] **Step 1: `dev.js`의 틀을 쓴다**

`(function(){ if(typeof DEBUG==="undefined"||!DEBUG)return; … })();` 안에서 CSS를 `<style>`로 넣고, `#frame` 안에 `#devpanel`(오른쪽, 폭 360px, 위아래 꽉, `z-index` 40, 안에서 스크롤)과 `#devbadge`(왼쪽 아래, `pointer-events:none`, `z-index` 40)를 만든다. `#devbadge`는 `#bottom` 키 안내 줄과 3D 화면의 "[개발] 손잡이 영역" 글(캔버스 y = H-96)에 겹치지 않는 높이에 둔다. 탭 머리는 "상황", "수치 N", "표시 N" 세 개이고(N은 `devChanged()`의 `tune`·`show`, 0이면 숫자를 빼고), 고른 탭은 `DEV.ui.tab`에 저장한다. 구석 표시는 `devChanged().total>0`일 때만 "개발용 값 N개"를 보인다. 패널은 `#frame` 안에 있어 `fit()`의 확대·축소를 같이 받는다.

- [ ] **Step 2: 열기·닫기와 멈춤**

- 열기: `mode==="play"&&!paused`이면 `paused=true; annPause(true)`로 멈추고 "패널이 멈춤" 표시를 기억한다. 그다음 `keys`의 모든 값을 `false`로 돌리고(누르고 있던 W나 손잡이가 닫은 뒤 남지 않게), 마우스가 잠겨 있으면 `document.exitPointerLock()`을 부른다. 순서가 중요하다: `paused`를 먼저 세워야 잠금 해제 이벤트가 일시정지 화면을 띄우지 않는다.
- 닫기: 패널이 멈춘 것이면 `paused=false; annPause(false)`. 패널을 열기 전부터 일시정지 화면이 떠 있었다면 그대로 둔다.
- 다른 화면(타이틀, 승강장, 카드, 주말)에서는 멈춤 없이 위에 열기만 한다.

- [ ] **Step 3: 키와 마우스 가로채기**

`addEventListener("keydown", fn, true)`(캡처)로 게임의 keydown보다 먼저 받는다. ` (`e.code==="Backquote"`)는 열고 닫는다. 패널이 열려 있으면 Esc는 닫기, 그 밖의 키는 `e.stopImmediatePropagation()`으로 게임에 보내지 않는다(기본 동작은 막지 않아 입력 칸에 글자가 들어간다). `#devpanel`은 `mousedown`, `mouseup`, `click`, `contextmenu`, `wheel`의 전파를 막아 `frame`의 마우스 처리(잠금 요청, 탑뷰 좌석 클릭)로 가지 않게 한다.

- [ ] **Step 4: 브라우저에서 확인한다**

`.claude/launch.json`의 `subway` 서버(포트 8790)를 띄우고 `http://localhost:8790/?debug=1`을 연다. 다른 세션이 같은 포트를 쓰고 있으면 빈 포트로 설정을 하나 더 만든다.
- ` → 패널이 열리고 다시 ` → 닫힌다. 타이틀 화면에서도 열린다.
- 통근 중(3D, 마우스 잠금 상태) ` → 게임이 멈추고 일시정지 화면이 뜨지 않는다. Esc → 패널만 닫히고 게임이 이어진다.
- 패널이 열린 채 1·2·3·Tab을 친다 → 체력·붕괴·민폐·계획표가 그대로다(Review Focus 1).
- 탑뷰(V)에서 빈자리 위에 패널이 겹친 곳을 누른다 → 앉으러 가지 않는다. 3D에서 패널을 눌러도 마우스가 잠기지 않는다(Review Focus 3).
- `http://localhost:8790/`(debug 없이) → ` 를 눌러도 아무 일 없고, 구석 표시가 없고, 콘솔 오류가 없다(Review Focus 4).
- 콘솔에 오류가 없다.

- [ ] **Step 5: 커밋**

```bash
git add dev.js index.html
git commit -m "개발용 설정 툴 1단계: 패널 틀(dev.js). ` 키로 열고 닫기, 통근 중 멈춤, 키·마우스가 게임으로 새지 않게, 구석의 개발용 값 표시"
```

---

### Task 4: 탭 내용 (수치·표시·상황)과 타이틀 정리

**Files:**
- Modify: `dev.js` (탭 세 개)
- Modify: `index.html` (`devAct` 추가, 시험 키 1·2·3이 `devAct`를 부르게, 손잡이 영역 조건, 타이틀의 `devCalHtml`·`devCalBind`·`#intro .devcal` CSS 제거, 주간 일정의 개발용 안내 글)
- Modify: `game3d.js` (손잡이 영역과 "[개발] 손잡이 영역" 글의 조건)

**Interfaces:**
- Consumes: `devPanel.tabs`, `devPanel.refresh` (Task 3), `TUNE_DEF`, `TUNE_WHEN`, `TUNE`, `tuneSet`, `tuneReset`, `tuneResetGroup`, `tuneResetAll`, `devShowSet`, `DEV` (Task 1), 게임 전역 `CAL_YEAR`, `CAL_START`, `calStart`, `ymd`, `LUNAR`, `toast`
- Produces: `function devAct(k: "collapse"|"sta"|"nuis"|"full"): void` (인라인 스크립트). `mode==="play"&&G`가 아니면 아무것도 하지 않는다. 지금의 시험 키와 같은 효과와 토스트("[시험] 붕괴 스택 +1", "[시험] 체력 -20", "[시험] 민폐 +20"), `full`은 체력을 `maxSta()`로 채우고 "[시험] 체력 가득"

- [ ] **Step 1: 수치 탭**

`TUNE_DEF`의 `g`마다 접을 수 있는 묶음(접힘 상태는 `DEV.ui.fold`)을 만든다. 묶음 머리에는 [기본값] 버튼(`tuneResetGroup`)을 둔다. 행마다 이름, 값 입력 칸(`change`에서 `tuneSet`, 돌려받은 값으로 칸을 다시 채움), [−][+](`step`만큼), 적용 시점(`TUNE_WHEN[when]`), 문서 번호를 둔다. 기본값과 다르면 이름 앞에 ●와 "↺ 기본값" 버튼을 보인다. 탭 아래에 [전체 기본값](`tuneResetAll`)을 둔다. 값이 바뀔 때마다 `devPanel.refresh()`를 부른다. [바뀐 값 복사]와 [내보내기]는 3단계라 넣지 않는다.

- [ ] **Step 2: 표시 탭과 `devAct`**

체크 상자 두 개: "손잡이 영역"(`zones`), "가까운 캐릭터 투명 처리"(`ghost`). 바꾸면 `devShowSet`을 부른다. 버튼 네 개(붕괴 스택 +1, 체력 -20, 민폐 +20, 체력 가득)는 `devAct`를 부르고, 통근 중이 아니면 흐리게 둔다. `index.html`의 시험 키 1·2·3 처리는 `devAct("collapse"|"sta"|"nuis")`를 부르게 바꾼다. 손잡이 영역 조건 세 곳(`index.html`의 탑뷰 그리기 `if(DEBUG||(g.tut&&g.tut.zones)||g.zoneShow)`, `game3d.js`의 `R.zoneG.visible=(typeof DEBUG!=="undefined"&&DEBUG)||…`와 `typeof DEBUG!=="undefined"&&DEBUG&&!P.seat`)에서 `DEBUG`를 `DEBUG&&DEV.show.zones`로 바꾼다.

- [ ] **Step 3: 상황 탭(달력)과 타이틀 정리**

`devCalHtml`·`devCalBind`의 달력 부분(연도, 시작 날짜, 오늘로, 1주차 안내 글, 주소 갱신)을 상황 탭으로 옮긴다. 그 아래에 "나머지 상황 칸(캐릭터, 주차, 특수 승객 등)은 2단계"라고 한 줄 적는다. `index.html`의 `showMenu`에서 `${DEBUG?devCalHtml():""}`와 `if(DEBUG)devCalBind();`를 지우고, 두 함수와 `#intro .devcal` CSS를 지운다. 주간 일정의 개발용 안내 글 "타이틀 화면에서 연도·시작 날짜를 바꿉니다"는 "개발용 패널(`)의 상황 탭에서 연도·시작 날짜를 바꿉니다"로 고친다.

- [ ] **Step 4: 브라우저에서 확인한다**

`http://localhost:8790/?debug=1`
- 수치 탭: "앉은 회복"에 `abc`, 빈 값, `99`를 차례로 넣는다 → 0.8 유지, 0.8 유지, 2로 맞춰진다. ●와 탭 개수 "수치 1", 구석 "개발용 값 1개"가 보인다. ↺ → 0.8로 돌아가고 표시가 사라진다(Review Focus 5).
- 즉시 반영: 통근 중 서서 2초 동안 체력이 줄어드는 양을 재고(`javascript_tool`로 `G.stamina`), 패널에서 "서 있을 때 기본 소모"를 0.6으로 바꾸고 닫은 뒤 다시 2초를 잰다 → 확실히 더 많이 준다.
- 새로고침 → 바꾼 값이 남아 있다. `?debug=1` 없이 열고 콘솔에서 `TUNE.standBase` → 0.22.
- 표시 탭: 손잡이 영역을 끄면 초록 바닥과 "[개발] 손잡이 영역" 글이 사라진다(튜토리얼 손잡이 단계와 손잡이 키를 누르는 동안에는 그대로 보인다). 투명 처리를 켜면 가까운 승객이 선만 남는다. 체력 -20 버튼 → 닫으면 체력이 20 줄어 있다.
- 상황 탭: 연도 2027 → 주소에 `year=2027`이 붙고, 새 런의 주간 일정이 2027년이다. 타이틀 화면에 개발용 상자가 없다.
- 옛 저장값: 콘솔에서 `localStorage.setItem("plan-line2-dev",'{"ghost":true,"homeBase":30}')` 후 새로고침 → 집 기준 회복 30에 ●, 투명 처리가 켜져 있다.

- [ ] **Step 5: 시험 스크립트를 다시 돌린다**

Run: `node tools/test-dev.js`
Expected: `통과 11 / 실패 0`

- [ ] **Step 6: 커밋**

```bash
git add dev.js index.html game3d.js
git commit -m "개발용 설정 툴 1단계: 수치 탭(조정값 30개), 표시 탭(손잡이 영역·투명 처리·시험 버튼), 상황 탭(달력). 타이틀 화면의 개발용 상자 없앰"
```

---

### Task 5: 문서와 기록

**Files:**
- Modify: `plan/v1/19_dev_tool_v1.html`, `plan/v1/index.html`, `plan/v1/DECISIONS.md`, `PLAN.md`, `README.md`

**Interfaces:**
- Consumes: Task 1~4의 결과
- Produces: 없음

- [ ] **Step 1: 19 문서에 구현 현황을 적는다**

머리 표와 장 제목에 배지를 단다: 3장 패널 틀 `구현됨`, 4장 수치 탭 `일부 구현`(바뀐 값 복사는 3단계), 5장 상황 탭 `일부 구현`(달력만), 6장 표시 탭 `일부 구현`(1단계 행만), 7장 `일부 구현`(저장·적용 조건만). 8장 단계 표의 1단계 행에 `완료`와 날짜. 4-2 표 아래에 "주행·정차 시간의 적용 시점은 역마다 다시 읽으므로 다음 역"이라고 한 줄 적는다.

- [ ] **Step 2: 목록·결정·기획서를 고친다**

- `plan/v1/index.html`: 목록의 19 배지를 `일부 구현`으로, 구현 현황 표의 19 행을 `일부 구현`과 1단계 내용으로 바꾸고, 수정 기록에 한 줄 더한다.
- `DECISIONS.md`: 구현하며 정한 것 세 줄. 조정값은 25행에서 값 30개, 주행·정차 시간은 "다음 역", 집 기준 회복의 범위를 20~60(5씩)으로 넓힘(지금 25~45).
- `PLAN.md`와 `README.md`: `?debug=1` 설명(시험 키, 손잡이 영역, 달력)을 "` 키로 개발용 패널을 연다: 수치, 표시, 상황(달력) 탭. 시험 키 1·2·3은 그대로"로 고친다.

- [ ] **Step 3: 배지 검사**

Run: `node tools/check-badges.js`
Expected: `어긋난 곳 없음` (확인할 것만 있어도 된다)

- [ ] **Step 4: 커밋**

```bash
git add plan/v1/19_dev_tool_v1.html plan/v1/index.html plan/v1/DECISIONS.md PLAN.md README.md
git commit -m "개발용 설정 툴 1단계 문서 반영: 19 구현 현황, 목록, 결정 기록, PLAN·README의 개발용 설명"
```
