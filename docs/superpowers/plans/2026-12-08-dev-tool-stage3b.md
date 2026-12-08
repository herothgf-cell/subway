# 개발용 설정 툴 3-B단계 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 19의 남은 항목인 승객 배치 고정(상황 탭)을 만들고, 3-A에서 미룬 사소한 점 3건을 고친다.

**Architecture:** 시드를 정한 개발용 런이면, 승객을 만드는 네 일을 하는 동안만 `Math.random`을 시드로 정한 흐름으로 바꾼다. 네 일은 승강장(`showPlatform`), 통근 시작(`startLeg`), 출발(`depart`), 도착(`arrive`)이다. 열차 한 대 보내기(`skipTrain`)도 같이 바꾼다. 흐름은 (시드, 주차, 요일, 출퇴근, 보낸 열차 수, 일, 역)마다 따로 만든다. 그래서 한 역에서 달라진 것이 다음 역으로 번지지 않는다. 각 함수 맨 앞에 `devFixWrap` 한 줄만 넣는다. 그 안에서 불리는 모든 뽑기(makePerson, spRoll, spawnSpecials, careArrive, xferPrep 등)가 따라오므로, 승객 코드를 하나하나 고치지 않아도 되고 새 유형이 생겨도 따라간다.

**Tech Stack:** `index.html` 게임 스크립트, `dev.js` 패널, Node `vm` 시험(`tools/test-dev.js`), `tools/sim.js`.

**Spec:** `plan/v1/19_dev_tool_v1.html` 5-1 표 "승객 배치 고정" 행, 8장 3-B 행, 10장 "검토하며 정한 것" 두 번째 줄.

## Global Constraints

- 끄면(시드 0, 기본) 지금과 똑같이 뽑는다. `?dev=1`이 없으면 아무것도 바뀌지 않는다. 같은 시드 시뮬레이션(`node tools/sim.js 3 2 1 --bots=고수,초보 --json`) 결과가 바꾸기 전과 같아야 한다.
- 같게 하는 것: 승강장의 칸 혼잡도·지연·계획표 후보, 통근 시작 때의 승객 배치·하차역·특수 승객으로 뽑히는 사람, 역마다 타는 승객(그 역에서 처음 탈 사람들), 출발 때 환승역 하차 정하기와 덜컹 시각.
- 같지 않아도 되는 것: 내 움직임에 따라 달라지는 승객의 반응(달리는 동안의 뽑기). 서 있는 사람 수가 달라 역마다 타는 수가 한두 명 달라지는 것. 승객 수를 바꾸는 수치를 바꾸면 배치가 달라지는 것.
- 승객 코드(makePerson, spRoll 등)는 고치지 않는다. 네 함수 맨 앞에 한 줄씩만 넣는다.
- 고정은 그 개발용 런의 모든 통근에 걸린다. 같은 상황 다시도 같다.
- 화면 글은 한국어이고, 커밋 끝에 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`를 붙인다.

## Review Focus

1. 시드 흐름 안에서 예외가 나도 `Math.random`이 원래대로 돌아와야 한다.
2. 승강장 안에서 바로 탑승하는 경우(`devBoard` → `startLeg`)처럼 고정 구역 안에서 다른 고정 구역이 불리는 경우, 각자 자기 흐름을 써야 한다.
3. 쓸려 내린 뒤 다시 타기, 열차 한 대 보내기, 같은 상황 다시를 할 때도 같아야 한다.
4. 시드를 바꾸면 배치가 달라져야 한다. 끄면 두 번 시작한 배치가 달라야 한다(지금처럼).
5. 3D 그림이나 패널이 고정 구역 밖에서 쓰는 무작위는 영향을 받지 않아야 한다.

---

### Task 1: 승객 배치 고정 (게임 쪽)

**Files:** Modify `index.html`(`devFixWrap`, `devRng`, 상황 칸 `fix`, `devStartScene`이 `run.devSeed`를 둔다, 다섯 함수 맨 앞 한 줄), Test `tools/test-dev.js`

**Interfaces:**
- Produces:
  - `devFixWrap(tag:string, fn:()=>void) -> boolean`: 고정 중이면 fn을 시드 흐름으로 돌리고 true를 돌려준다. 아니면 false. 안쪽에서 다시 불리면 false이고 본문을 그대로 돈다.
  - `devRng(key:string) -> ()=>number`: FNV-1a 해시와 mulberry32를 쓴다.
  - 상황 칸 `sc.fix`: 0~99999 정수, 0은 끔.
  - `run.devSeed`: 개발용 런의 시드.
- 시험:
  - `fix_scene_field`
  - `fix_same_seed_same_start`: 무작위가 서로 다른 두 context에서 같은 시드로 시작하면 승객 스냅숏과 혼잡도가 같다.
  - `fix_seed_matters`: 시드가 다르면 다르고, 끄면 두 번이 다르다.
  - `fix_station_boarders`: 1번째 역에서 처음 탄 승객들이 같다(짧은 쪽 길이까지, 1명 이상).
  - `fix_random_restored`

### Task 2: 상황 탭 칸과 구석 표시 (dev.js)

상황 탭에 "배치 고정: 끔/켬 + 시드" 칸을 둔다. 개발용 슬롯에서 고정 중이면 구석 표시에 "배치 고정 #시드"를 보인다. 브라우저에서 확인한다.

### Task 3: 3-A에서 미룬 점

- (a) 지금 일으키기 버튼을 누른 뒤 패널이 맨 위로 튄다. 다시 그린 뒤 `wasPlay=showKey()`를 둔다.
- (b) 수치를 입력한 직후 같은 줄의 −/+ 클릭이 사라진다. 줄을 바꿔 끼우지 않고 그 자리에서 고친다.
- (c) 불러오기 알림: 못 읽은 프리셋 수를 센다. 범위에 맞춘 수치를 알린다. 목록에 없는 이름은 5개까지만 적고 "외 N개"로 줄인다. 시험은 `import_message_details`.

### Task 4: 문서와 마무리

19의 5장 구현됨, 승객 배치 고정 행 구현됨, 8장 3-B 완료. 목록·구현 현황(19 문서 구현됨), DECISIONS, record_history, PLAN·README를 고친다. 배지 검사, 시험, 같은 시드 시뮬레이션을 확인한 뒤 독립 검토를 받는다.
