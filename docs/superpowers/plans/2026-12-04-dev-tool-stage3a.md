# 개발용 설정 툴 3-A단계 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 19 개발용 설정 툴 3단계 중 승객 배치 고정을 뺀 나머지를 만든다. 표시 탭 확장(하차역 보기, 수치 보기, 배속, 체력 고정, 지금 일으키기), 내보내기·불러오기, 바뀐 값 복사, 시뮬레이터 `--tune=`이다. 1단계에서 미룬 사소한 점 2건도 고친다.

**Architecture:**
- 게임 규칙에 닿는 것은 `index.html`의 게임 스크립트에 둔다. 조정값 불러오기, 내보내기·불러오기, 시간·체력 조작, 지금 일으키기가 여기에 들어가므로 `tools/test-dev.js`가 화면 없이 시험할 수 있다.
- 패널 화면은 `dev.js`가 맡는다.
- 3D 덧그림(하차역)은 `game3d.js`의 `overlay()`가 맡는다.
- 모든 개발용 동작은 `DEBUG`(`?dev=1`)일 때만 움직인다. 시뮬레이터와 평소 주소에서는 지금과 똑같이 돈다.

**Tech Stack:** 브라우저 JS(한 파일 게임 `index.html`, `dev.js`, `game3d.js` three.js r128), Node `vm` 시험(`tools/test-dev.js`), 헤드리스 시뮬레이터(`tools/sim.js`).

**Spec:** `plan/v1/19_dev_tool_v1.html` (6장 표시 탭, 7장 저장·내보내기·시뮬레이터, 8장 단계), 2026-12-04 결정(아래 Global Constraints)

## Global Constraints

- `?dev=1`이 없으면 아무것도 바뀌지 않는다. 같은 시드 시뮬레이션 결과(`node tools/sim.js 3 2 1 --bots=고수,초보 --json 파일`)가 바꾸기 전과 똑같아야 한다. `index.html`을 고친 작업마다 확인한다.
- 승객을 만드는 무작위(spRoll, spawnSpecials, makePerson, spawnBoarder)는 건드리지 않는다. 승객 배치 고정은 3-B로, 특수 승객 2차(다음 개발 목록 5단계)가 main에 들어간 뒤에 한다. 지금 "v1 5-1단계" 세션이 그 코드를 고치고 있다.
- 2026-12-04 기획자 승인:
  - 체력 고정과 배속은 브라우저에 저장하지 않는다(새로고침하면 꺼짐). 켜 있는 동안은 구석 표시에 센다. 결정 4번(슬롯 1~3에서도 평소대로 기록)은 그대로다.
  - 배속은 시간을 키우지 않고 한 화면에 게임 계산을 여러 번 돌린다(×2는 2번, ×4는 4번, ×0.5는 시간 절반). 지금의 X(앉은 채 건너뛰기, 6번)와 같은 방식이다.
  - "다음 역으로 건너뛰기"는 순간이동이 아니라 빨리 감기다. 화면 없이 게임 계산을 다음 역 도착까지 돌리므로 체력·피로·계획표·타고 내림이 평소대로 일어난다.
  - "어르신 양보 상황"은 앉아 있을 때만 켜진다.
  - 내보내기 파일 하나를 패널 불러오기와 시뮬레이터가 같이 읽는다. 시뮬레이터는 수치만 쓴다. 목록에 없는 이름은 경고한다.
- 화면 글은 한국어다. 시험 동작의 알림은 지금처럼 `[시험] …`, 개발용 안내는 `[개발] …`으로 시작한다.
- 새 라이브러리를 쓰지 않는다.
- 커밋 메시지는 한국어이고, 끝에 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`를 붙인다.

## Review Focus

1. 배속 ×4에 앉은 시간 ×3, X 건너뛰기 ×6이 겹치면 한 화면에 계산이 24번 돈다. 화면이 눈에 띄게 멈추지 않아야 하고, 양보 사건이 생기면 X 건너뛰기가 지금처럼 멈춰야 한다.
2. "다음 역으로"를 끝 쪽 상태에서 누를 때. 튜토리얼, 마지막 역, 도착 연출 중(`g.ending`), 빨리 감는 도중 체력 방전·쓸려 내림·민폐 탈락이 그런 경우다. 버튼은 꺼지거나 알림을 띄워야 한다. 감는 도중 통근이 끝나면 정산 화면이 정상으로 떠야 한다. 무한 반복으로 멈추면 안 된다.
3. 다른 버전에서 내보낸 파일을 불러올 때. 목록에 없는 조정값, presets 칸이 없거나 망가진 경우, JSON이 아닌 파일, 아주 큰 파일이 있다. 알림이 분명해야 하고, 일부만 들어가 DEV가 망가지면 안 된다.
4. 클립보드를 쓸 수 없는 환경(권한 거부, 보안 연결이 아닌 주소)에서 바뀐 값 복사. 대신할 방법이나 분명한 안내가 있어야 한다.
5. 체력 고정이 버티기 한 번 더(`lastStand`), 튜토리얼 최저 20, 양보 사건, 쓸려 내림, 시험 버튼 "체력 -20"과 겹칠 때. 켜 있는 동안 통근 중 체력이 줄지 않아야 하고, 끄면 평소대로 줄어야 하고, 새로고침하면 꺼져 있어야 한다.

---

### Task 1: 결정 기록

**Files:**
- Modify: `plan/v1/19_dev_tool_v1.html` (6장 표 아래, 7장, 8장 3단계 행)
- Modify: `plan/v1/DECISIONS.md` (끝에 줄 추가)

**Interfaces:** Consumes 없음. Produces 없음(문서).

- [ ] **Step 1: 19 문서에 2026-12-04 결정을 적는다**
  - 8장의 3단계 행은 "3-A"와 "3-B(승객 배치 고정, 특수 승객 2차 뒤)"로 나눈다.
  - 6장 표 아래에 노트 하나: 체력 고정·배속은 저장하지 않음, 배속은 계산 여러 번, 다음 역은 빨리 감기, 양보는 앉아 있을 때만.
  - 7장 내보내기 항목에 "파일 하나를 패널과 시뮬레이터가 같이 읽는다, 시뮬레이터는 수치만"을 더한다.
- [ ] **Step 2: DECISIONS.md에 줄을 더한다** (2026-12-04, 19). 3단계 나눔, 체력 고정·배속의 저장과 기록, 배속 방식, 다음 역 빨리 감기, 내보내기 파일 형식이다.
- [ ] **Step 3: 배지 검사** — Run: `node tools/check-badges.js` / Expected: `어긋난 곳 없음` (확인할 것만 있어도 된다)
- [ ] **Step 4: 커밋** — `git commit -m "개발용 설정 툴 3단계 결정 기록: 3-A·3-B 나눔, 체력 고정·배속은 저장하지 않음, 배속은 계산 여러 번, 다음 역은 빨리 감기"`

### Task 2: 조정값 불러오기·내보내기·복사 (게임 쪽 함수와 수치 탭)

**Files:**
- Modify: `index.html` (DEV 블록 근처 `tuneLoad`, 상황 바로 가기 블록 근처 `devExport`·`devImport`·`devChangedText`, `devPresetApply`가 `tuneLoad`를 쓰게)
- Modify: `dev.js` (수치 탭 아래 버튼 줄, 입력 칸을 바꾸면 그 줄만 다시 그리기)
- Test: `tools/test-dev.js`

**Interfaces:**
- Produces (index.html):
  - `tuneLoad(t: object|null) -> {set:{[k]:number}, unknown:string[], bad:string[]}`: 모든 조정값을 기본값으로 돌린 뒤 `t`의 값을 넣는다. `tuneClamp`로 범위와 한 칸에 맞추고, `DEV.tune`을 맞춰 `devSave()`한다.
  - `devExport() -> {kind:"plan-line2-dev", v:1, at:"YYYY-MM-DD HH:MM", tune:{…기본값과 다른 것}, presets:[…DEV.presets 복사]}`
  - `devImport(o: any) -> {ok:boolean, msg:string, tune:number|null, presets:number, dropped:number, unknown:string[]}`
    - `o.tune`이 있으면 `tuneLoad(o.tune)`를 부른다. 없으면 수치는 그대로 둔다.
    - `o.presets`는 이름이 같으면 바꾸고 없으면 더한다. 30개를 넘는 것은 버리고 `dropped`로 센다.
    - kind·tune·presets가 모두 없으면 `ok:false`이고 아무것도 바꾸지 않는다.
  - `devChangedText() -> string`: 예 `"집 기준 회복 35 → 30, 앉은 회복 0.8 → 0.7"`(`TUNE_DEF` 순서, 이름은 `d.n`). 바뀐 값이 없으면 `""`.
- Consumes: 없음(1·2단계의 `tuneDef`, `tuneClamp`, `DEV`, `devSceneFix`)

- [ ] **Step 1: 실패하는 시험을 쓴다** (`tools/test-dev.js`의 "3-A" 묶음)
  ```js
  test("tune_load_resets_and_reports",()=>{const c=load({search:"?dev=1"});
    run(c,"tuneSet('pRain',.5)");
    const r=JSON.parse(run(c,"JSON.stringify(tuneLoad({seatRec:.83,homeBase:99,nope:1,fatPer:'x'}))"));
    eq(JSON.stringify(r.set),JSON.stringify({seatRec:.85,homeBase:60}));eq(r.unknown.join(),"nope");eq(r.bad.join(),"fatPer");
    eq(run(c,"TUNE.pRain"),.2,"적히지 않은 값은 기본값");eq(saved(c).tune.homeBase,60);});
  test("export_import_round_trip",()=>{const c=load({search:"?dev=1"});
    run(c,"tuneSet('seatRec',.7);devPresetSave('비 퇴근',true)");
    const file=run(c,"JSON.stringify(devExport())"),o=JSON.parse(file);
    eq(o.kind,"plan-line2-dev");eq(o.tune.seatRec,.7);eq(o.presets[0].n,"비 퇴근");
    const d=load({search:"?dev=1"}),r=JSON.parse(run(d,"JSON.stringify(devImport("+file+"))"));
    eq(r.ok,true);eq(r.tune,1);eq(r.presets,1);eq(run(d,"TUNE.seatRec"),.7);eq(run(d,"DEV.presets[0].tune.seatRec"),.7);});
  test("import_rejects_bad",()=>{const c=load({search:"?dev=1"});run(c,"tuneSet('seatRec',.7)");
    for(const bad of ["null","5","'abc'","{foo:1}","[]"]){eq(run(c,"devImport("+bad+").ok"),false,bad);eq(run(c,"TUNE.seatRec"),.7,bad+" 수치 그대로");}});
  test("import_presets_merge_cap",()=>{const c=load({search:"?dev=1"});
    run(c,"for(let i=0;i<29;i++)devPresetSave('p'+i,false)");
    const r=JSON.parse(run(c,"JSON.stringify(devImport({presets:[{n:'p0',sc:{week:5}},{n:'새1',sc:{}},{n:'새2',sc:{}},{n:'',sc:{}}]}))"));
    eq(r.ok,true);eq(r.tune,null);eq(r.presets,2);eq(r.dropped,1);
    eq(run(c,"DEV.presets.length"),30);eq(run(c,"DEV.presets.find(p=>p.n==='p0').sc.week"),5,"같은 이름은 바꾼다");});
  test("changed_text",()=>{const c=load({search:"?dev=1"});eq(run(c,"devChangedText()"),"");
    run(c,"tuneSet('homeBase',30);tuneSet('seatRec',.7)");
    eq(run(c,"devChangedText()"),"앉은 회복 (초당) 0.8 → 0.7, 집 기준 회복 35 → 30");});
  ```
  (`changed_text`의 이름은 `TUNE_DEF`의 `n` 그대로이고 순서는 목록 순서다.)
- [ ] **Step 2: 시험이 실패하는지 본다** — Run: `node tools/test-dev.js` / Expected: 새 시험 5개가 "… is not defined"로 실패, 기존 19개 통과
- [ ] **Step 3: `index.html`에 `tuneLoad`, `devExport`, `devImport`, `devChangedText`를 만든다.** `devPresetApply`의 수치 부분은 `tuneLoad(p.tune)`로 바꾼다. 내보내기의 `presets`는 `JSON.parse(JSON.stringify(DEV.presets))`로 복사한다. `devImport`는 받은 프리셋을 지금의 프리셋 읽기와 같은 규칙으로 거른다(이름 24자, `devSceneFix`, 수치는 목록에 있는 것만).
- [ ] **Step 4: 시험이 통과하는지 본다** — Run: `node tools/test-dev.js` / Expected: `통과 24 / 실패 0`
- [ ] **Step 5: `dev.js` 수치 탭**
  - 아래 버튼 줄을 `[바뀐 값 복사] [내보내기] [불러오기] [전체 기본값]`으로 한다.
  - 복사는 `navigator.clipboard.writeText`를 쓰고, 안 되면 숨긴 textarea와 `execCommand("copy")`를 쓴다. 둘 다 안 되면 그 글을 패널 안내 줄에 보여 직접 복사하게 한다. 알림은 `[개발] 바뀐 값 N개를 복사했습니다.`
  - 내보내기는 Blob 다운로드로 하고, 파일 이름은 `plan-line2-dev-YYYYMMDD-HHMM.json`이다.
  - 불러오기는 숨긴 `<input type=file accept=".json,application/json">`로 받는다. 1MB를 넘거나 JSON이 아니면 거절한다. 결과는 `devImport`의 `msg`로 알린다.
  - 입력 칸의 `change`는 탭 전체가 아니라 그 줄(`.dvr`)과 묶음 머리 개수, "전체 기본값" 버튼만 다시 그린다(1단계 미룬 점: 입력 직후 다른 줄 +/− 클릭이 사라짐).
- [ ] **Step 6: 브라우저 확인** (`?dev=1`, 수치 탭)
  - 앉은 회복 칸에 0.7을 적고 바로 집 기준 회복의 +를 누른다. 두 값이 다 바뀌어야 한다.
  - 복사하면 알림이 뜬다.
  - `devExport()`의 결과가 지금 값과 같다.
  - 불러오기는 JSON이 아닌 파일을 거절한다.
- [ ] **Step 7: 시뮬레이션 동일 확인** — Run: `node tools/sim.js 3 2 1 --bots=고수,초보 --json <작업공간>/sim-t2.json` 후 기준 파일과 `cmp` / Expected: 같음
- [ ] **Step 8: 커밋** — `개발용 설정 툴 3-A: 바뀐 값 복사, 내보내기·불러오기(tuneLoad·devExport·devImport), 수치 입력 직후 다른 줄 클릭이 사라지던 것`

### Task 3: 시뮬레이터 `--tune=`

**Files:**
- Modify: `tools/sim.js` (사용법 줄, 인자 읽기, `makeContext` 뒤 적용, 첫 줄 출력, JSON의 `tune` 칸)

**Interfaces:**
- Consumes: `tuneLoad(t)` (Task 2)
- Produces: `node tools/sim.js … --tune=파일.json`
  - 파일은 `devExport()` 형식(`kind`가 있으면 `.tune`) 또는 `{키:값}`이다.
  - 첫 줄 밑에 `수치 바꿈(--tune) N개: 앉은 회복 (초당) 0.8 → 0.7, …`를 출력한다. 목록에 없는 이름과 숫자가 아닌 값은 `--tune: 목록에 없음: …`, `--tune: 숫자가 아님: …`으로 stderr에 경고하고 계속 돈다.
  - `--json` 출력에는 `--tune`을 줬을 때만 `tune:{키:값}` 칸이 붙는다.

- [ ] **Step 1: 확인할 것을 먼저 돌려 본다**: 빈 수치 파일 `{}`로 `--tune`을 주면 지금은 인자를 무시하므로 결과가 같다. 바꾼 값 파일(`{"seatRec":0.5}`)을 주어도 지금은 결과가 같고 머리 줄이 없다(실패 확인).
  - Run: `node tools/sim.js 1 1 1 --bots=고수 --tune=<작업공간>/t.json --json <작업공간>/a.json` / Expected: "수치 바꿈" 줄이 없음
- [ ] **Step 2: 구현**: 파일을 한 번 읽어 맞춘 뒤, 봇마다 만드는 context에 `vm.runInContext("tuneLoad("+JSON.stringify(t)+")",ctx)`를 부른다. 첫 context의 결과로 머리 줄과 경고를 한 번만 찍는다.
- [ ] **Step 3: 확인**
  - (a) `{}` 파일과 `--tune` 없이의 JSON이 `tune` 칸 말고 같다.
  - (b) `{"seatRec":0.5}`이면 머리 줄이 `앉은 회복 (초당) 0.8 → 0.5`이고 결과가 달라진다.
  - (c) `{"nope":1}`이면 경고가 나오고 돈다.
  - (d) Task 2의 `devExport()` 결과를 저장한 파일도 읽는다.
- [ ] **Step 4: 커밋** — `시뮬레이터 --tune=파일.json: 개발용 패널에서 내보낸 수치로 봇 런을 돌린다 (19 7장)`

### Task 4: 배속과 체력 고정

**Files:**
- Modify: `index.html`
  - `DEV_RT`, `devTicks`, `devChanged`의 `rt`
  - `update()` 끝의 체력 고정과 초당 변화(`g.devRate`)
  - `loop()`가 `devTicks`를 쓰게
- Modify: `dev.js` (표시 탭 "시간·체력" 묶음, 구석 표시 글)
- Test: `tools/test-dev.js`

**Interfaces:**
- Produces:
  - `const DEV_RT={speed:1,staLock:false}`: 저장하지 않는다.
  - `devTicks(dt:number, ff:boolean) -> {n:number, dt:number}`
    - `n=(ff?6:1)*(speed>1?speed:1)`, `dt=speed<1?dt*speed:dt`
    - `DEBUG`가 아니면 늘 `{n:ff?6:1, dt}`
  - `devChanged() -> {tune, show, rt, total}`: `rt`는 배속 ≠ 1이면 1, 체력 고정이면 1을 더한 값이다.
  - `g.devSta`: 체력 고정용 직전 체력.
  - `g.devRate={sta,nuis}`: 게임 초당 변화, 부드럽게 한 값. 둘 다 `DEBUG`일 때만 쓴다.
  - 체력 고정은 `update()`의 탈락 검사 바로 앞에서 한다. 줄어든 만큼 `g.devSta`로 되돌리고, 늘어난 것은 그대로 둔다. `devAct('sta')`는 `G.devSta`도 맞춘다.
- Consumes: 없음

- [ ] **Step 1: 실패하는 시험**
  ```js
  test("dev_ticks_speed",()=>{const c=load({search:"?dev=1"});
    eq(run(c,"JSON.stringify(devTicks(.02,false))"),JSON.stringify({n:1,dt:.02}));
    run(c,"DEV_RT.speed=4");eq(run(c,"devTicks(.02,false).n"),4);eq(run(c,"devTicks(.02,true).n"),24);
    run(c,"DEV_RT.speed=.5");eq(run(c,"JSON.stringify(devTicks(.02,false))"),JSON.stringify({n:1,dt:.01}));
    const p=load();run(p,"DEV_RT.speed=4");eq(run(p,"devTicks(.02,false).n"),1,"평소 주소에서는 배속 없음");});
  test("rt_counts_not_saved",()=>{const c=load({search:"?dev=1"});
    run(c,"DEV_RT.speed=2;DEV_RT.staLock=true;tuneSet('seatRec',.7)");
    eq(run(c,"JSON.stringify(devChanged())"),JSON.stringify({tune:1,show:0,rt:2,total:3}));
    eq("rt" in saved(c)||"DEV_RT" in saved(c),false);
    eq(run(load({search:"?dev=1",store:{"plan-line2-dev":JSON.stringify(saved(c))}}),"DEV_RT.speed+':'+DEV_RT.staLock"),"1:false","새로고침하면 꺼짐");});
  test("sta_lock_holds",()=>{const c=load({search:"?dev=1",store:realStore()});
    run(c,"devStartScene({week:3,day:1,leg:'am',door:0,sta:60});for(let i=0;i<300&&G.phase!=='run';i++)update(1/30)");
    const s0=run(c,"G.stamina");run(c,"for(let i=0;i<150;i++)update(1/30)");
    eq(run(c,"G.stamina<"+s0),true,"끄면 서서 줄어든다");eq(run(c,"G.devRate.sta<0"),true,"초당 변화");
    run(c,"DEV_RT.staLock=true");const s1=run(c,"G.stamina");run(c,"for(let i=0;i<150;i++)update(1/30)");
    eq(run(c,"G.stamina>="+s1),true,"켜면 줄지 않는다");
    run(c,"devAct('sta')");run(c,"update(1/30)");eq(run(c,"G.stamina<"+s1),true,"시험 버튼 체력 -20은 그대로 들어간다");});
  ```
  (`devChanged_counts`의 기대값은 `{tune:2,show:1,rt:0,total:3}`으로 바꾼다.)
- [ ] **Step 2: 실패 확인** — Run: `node tools/test-dev.js` / Expected: 새 3개와 바뀐 `devChanged_counts` 실패
- [ ] **Step 3: 구현** (`index.html`)
  - `loop()`의 `for(let i=0,n=G.ff?6:1;…)update(dt)`를 `devTicks(dt,G.ff)`로 바꾼다.
  - `update()` 맨 앞에서 `s0=g.stamina, n0=g.nuis`를 기억한다.
  - 탈락 검사 앞에 다음을 넣는다. 둘 다 `if(DEBUG)` 안에서만 돈다.
    - `dt>0`이면 `g.devRate`를 계산한다.
    - 체력 고정이 켜 있으면 `g.stamina<g.devSta`일 때 되돌린다.
    - 그 뒤 `g.devSta=g.stamina`로 맞춘다.
- [ ] **Step 4: 통과 확인** — Run: `node tools/test-dev.js` / Expected: `통과 27 / 실패 0`
- [ ] **Step 5: `dev.js`**
  - 표시 탭에 "시간·체력 (저장하지 않음, 새로고침하면 꺼짐)" 묶음을 둔다. 배속 `×0.5 ×1 ×2 ×4` 버튼 줄과 체력 고정 체크다.
  - 구석 표시 글은 `개발용 값 N개 · 체력 고정 · 배속 ×2` 꼴이다(켜진 것만).
  - 탭 머리의 표시 개수에 `rt`를 더한다.
- [ ] **Step 6: 브라우저 확인**
  - 통근 중 체력 고정을 켜고 서 있으면 체력이 그대로다.
  - ×4로 열차가 4배 빨리 간다.
  - 앉아서 X를 누르고 ×4를 켜도 화면이 멈추지 않는다.
  - 새로고침하면 둘 다 꺼진다.
- [ ] **Step 7: 시뮬레이션 동일 확인** (Task 2와 같은 명령) / Expected: 같음
- [ ] **Step 8: 커밋** — `개발용 설정 툴 3-A: 배속(×0.5~×4, 계산 여러 번)과 체력 고정. 저장하지 않고 구석 표시에 센다`

### Task 5: 지금 일으키기 (급정거, 다음 역으로, 어르신 양보)

**Files:**
- Modify: `index.html` (`devAct`에 `jolt`·`next`·`yield`, `arrive()`의 양보 조건에 `g.devYield`)
- Modify: `dev.js` (표시 탭 시험 버튼 줄, 버튼을 켜고 끄는 조건, 안내 글)
- Test: `tools/test-dev.js`

**Interfaces:**
- Produces: `devAct(k) -> boolean` (한 일이 있으면 true). 지금의 `collapse`·`sta`·`nuis`·`full`도 true를 돌려준다.
  - `jolt`: `G.phase==="run"`이고 도착 1.5초 전이 아니어야 한다. `{at:G.t+1,dir:±1,warn:.95,msg:"덜컹! 손잡이를 잡으세요"}`를 `G.jolts`에 넣는다.
  - `next`:
    - 조건은 튜토리얼이 아니고, `G.st<G.N`이고, `G.ending==null`인 것이다.
    - `keys`를 비운 뒤, `G`가 바뀌거나 `mode`가 `play`가 아니거나 `G.st`가 하나 오를 때까지 `update(1/30)`을 돈다. 최대 4000번이다.
    - 알림은 `[시험] {역}까지 감았습니다`이다.
  - `yield`: 내가 앉아 있고(배려석 제외), 양보 사건이 없고, 마지막 앞 역이 아니어야 한다. `G.devYield=true`로 둔다. 다음 `arrive()`에서는 `yieldDone`과 확률을 건너뛰고 어르신을 태운다.
- `arrive()`의 양보 조건은 `DEBUG`가 아닐 때 `Math.random()`을 부르는 순서가 지금과 같아야 한다(시뮬레이션 동일).
- Consumes: 없음

- [ ] **Step 1: 실패하는 시험**
  ```js
  test("act_jolt",()=>{const c=load({search:"?dev=1",store:realStore()});
    run(c,"devStartScene({week:1,day:1,leg:'am',door:0});for(let i=0;i<300&&G.phase!=='run';i++)update(1/30)");
    const n=run(c,"G.jolts.length");eq(run(c,"devAct('jolt')"),true);eq(run(c,"G.jolts.length"),n+1);
    run(c,"for(let i=0;i<36;i++)update(1/30)");eq(run(c,"G.jolts[G.jolts.length-1].done"),true);});
  test("act_next",()=>{const c=load({search:"?dev=1",store:realStore()});
    run(c,"devStartScene({week:1,day:1,leg:'am',door:0,sta:'full'})");const st=run(c,"G.st"),s=run(c,"G.stamina");
    eq(run(c,"devAct('next')"),true);eq(run(c,"G.st"),st+1);eq(run(c,"G.stamina<"+s),true,"서서 지나면 체력이 준다");
    run(c,"G.tut={}");eq(run(c,"devAct('next')"),false,"튜토리얼에서는 안 됨");});
  test("act_yield",()=>{const c=load({search:"?dev=1",store:realStore()});
    run(c,"devStartScene({week:1,day:1,leg:'am',door:0})");
    eq(run(c,"devAct('yield')"),false,"서 있으면 안 됨");
    run(c,"/* 내 캐릭터를 빈 일반석에 앉힌다: 게임의 앉기 함수로 */");
    eq(run(c,"devAct('yield')"),true);run(c,"G.yieldDone=true;devAct('next')");
    eq(run(c,"!!G.yieldEv&&G.yieldEv.p.elder"),true,"다음 역에서 어르신이 탄다 (그 통근에 이미 양보가 있었어도)");});
  ```
  (앉히는 줄은 구현할 때 게임의 앉기 함수 이름으로 채운다. 시험 이름과 단언은 그대로다.)
- [ ] **Step 2: 실패 확인** — Expected: 새 3개 실패
- [ ] **Step 3: 구현** (`index.html` `devAct`, `arrive()`)
  - `arrive()`는 `const devY=DEBUG&&g.devYield&&!g.yieldEv;g.devYield=false;`를 둔다.
  - 조건 `…&&!g.yieldDone&&g.st<g.N-1&&(A||B||C)`는 `…&&g.st<g.N-1&&(devY||(!g.yieldDone&&(A||B||C)))`로 바꾼다. 확률(`Math.random`)을 부르는 경우는 지금과 같다.
- [ ] **Step 4: 통과 확인** — Expected: `통과 30 / 실패 0`
- [ ] **Step 5: `dev.js` 표시 탭 시험 버튼**
  - 버튼 줄은 `붕괴 +1, 체력 -20, 민폐 +20, 체력 가득` / `급정거, 다음 역으로, 다음 역에서 어르신 양보`이다.
  - 쓸 수 없는 상태면 버튼을 끈다(정차 중, 서 있음 등). 상태가 바뀌면 `tick()`이 다시 그린다.
  - 안내 글은 "붕괴·체력 -20·민폐는 키 1·2·3과 같습니다"이다(1단계 미룬 점).
- [ ] **Step 6: 브라우저 확인**
  - 급정거 1초 뒤 밀린다.
  - 다음 역으로를 누르면 노선도가 한 칸 간다.
  - 앉아서 양보를 누르면 다음 역에서 어르신이 와서 양보 사건이 뜬다.
- [ ] **Step 7: 시뮬레이션 동일 확인** / Expected: 같음
- [ ] **Step 8: 커밋** — `개발용 설정 툴 3-A: 지금 일으키기(급정거, 다음 역으로 빨리 감기, 다음 역에서 어르신 양보)`

### Task 6: 하차역 보기와 수치 보기

**Files:**
- Modify: `index.html` (`DEV_SHOW_DEF`에 `dest:false, nums:false`)
- Modify: `game3d.js` (`overlay()`에 하차역 글)
- Modify: `dev.js` (표시 탭 체크 2개, `#devnum` 글 상자, `tick()`에서 갱신)
- Test: `tools/test-dev.js` (기본값과 저장)

**Interfaces:**
- Consumes: `g.devRate` (Task 4), `focus`, `p.gz`
- Produces:
  - 하차역: 앉은 승객 머리 위에 `역 이름 (n)`을 적는다. n은 남은 정거장 수다. 종점이면 `종점까지`이고, 다음 역에서 내리는 사람은 노랑으로 강조한다.
  - 수치 보기 `#devnum`: HUD 아래 왼쪽에 4줄이다.
    - `체력 72.4 / 96 · 게임 초당 −0.42`
    - `민폐 12.3 · 게임 초당 −0.80`
    - `시선(보는 승객) 2.1 · 3 눈 마주침 · 4.5 예민`
    - `구간 3/12 · 달리는 중 6.2 / 14.0초`

- [ ] **Step 1: 실패하는 시험**: `show_defaults`에서 `DEV.show.dest`와 `DEV.show.nums`가 `false`이고, 켜서 저장한 뒤 다시 읽으면 남는다. `devChanged().show`가 그만큼 센다.
- [ ] **Step 2: 실패 확인 → Step 3: 구현 → Step 4: 통과 확인** / Expected: `통과 31 / 실패 0`
- [ ] **Step 5: 브라우저 확인**: 스크린샷으로 확인한다.
  - 하차역 글이 앉은 승객 위에 뜨고, 다음 역에서 내리는 사람은 노랑이다.
  - 수치 보기 상자가 HUD·계획표·스킬 칸을 가리지 않는다.
  - 서 있으면 초당 체력이 음수, 앉으면 양수다.
  - 끄면 둘 다 사라진다.
- [ ] **Step 6: 커밋** — `개발용 설정 툴 3-A: 하차역 보기, 수치 보기(체력·민폐 초당 변화, 시선 게이지, 구간 시간)`

### Task 7: 문서 반영과 마무리 확인

**Files:**
- Modify: `plan/v1/19_dev_tool_v1.html`
  - 구현 현황 표
  - 4장 상태 줄(바뀐 값 복사 구현)
  - 6장 행 배지(3 → 구현됨, 단 승객 배치 고정은 5장)
  - 7장 배지(구현됨)
  - 8장 3-A 완료
- Modify: `plan/v1/index.html` (구현 현황 19 행의 남은 것: 3-B 승객 배치 고정만)
- Modify: `plan/v1/record_history.html` (수정 기록 한 줄. 2026-12-04부터 새 수정 기록은 이 파일에)
- Modify: `plan/v1/DECISIONS.md` (구현하며 정한 것)
- Modify: `PLAN.md`, `README.md` (`?dev=1` 설명에 표시 탭 새 항목, `--tune=`)

- [ ] **Step 1: 문서를 고친다**(위 목록)
- [ ] **Step 2: 배지 검사** — Run: `node tools/check-badges.js` / Expected: `어긋난 곳 없음`
- [ ] **Step 3: 전체 확인**
  - `node tools/test-dev.js` → `통과 31 / 실패 0`
  - 같은 시드 시뮬레이션이 바꾸기 전 기준과 같다.
  - `?dev=1` 없이 열면 패널·표시가 없고 콘솔 오류도 없다.
- [ ] **Step 4: 커밋** — `개발용 설정 툴 3-A 문서 반영: 19 구현 현황(6·7장), 3-B는 특수 승객 2차 뒤, PLAN·README`
