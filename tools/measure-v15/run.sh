#!/bin/sh
# v1.5 밸런스 측정 (2026-12-14). 목표에 맞추는 조정이 아니라 지금 수치를 재는 것이다.
# 사용: sh tools/measure-v15/run.sh   (저장소 맨 위에서. 작업을 한꺼번에 띄우므로 코어가 넉넉해야 한다)
# 결과: tools/measure-v15/<이름>.json 과 <이름>.log
cd "$(dirname "$0")/../.." || exit 1
O=tools/measure-v15
rm -f $O/_smoke.json
job(){ n=$1; shift; node tools/sim.js "$@" --json $O/$n.json > $O/$n.log 2>&1 & }

# 가. 기본: 한계획, 스킬 없음, 봇 네 종류 (최대 6주, 24런)
job base-gosu 24 6 1 --bots=고수
job base-suk  24 6 1 --bots=숙련
job base-bo   24 6 1 --bots=보통
job base-cho  24 6 1 --bots=초보

# 나. 스킬 전부: 한계획, 봇 네 종류 (최대 10주, 16런)
job all-gosu 16 10 1 --bots=고수 --allskills
job all-suk  16 10 1 --bots=숙련 --allskills
job all-bo   16 10 1 --bots=보통 --allskills
job all-cho  16 10 1 --bots=초보 --allskills

# 다. 스킬 1단계만 전부 (최대 8주, 24런)
job lv1-suk 24 8 1 --bots=숙련 --lv1
job lv1-bo  24 8 1 --bots=보통 --lv1

# 라. 캐릭터별: 스킬 없음, 숙련·보통 (최대 6주, 24런)
job char-oh   24 6 1 --bots=숙련,보통 --char=oh
job char-yu   24 6 1 --bots=숙련,보통 --char=yu
job char-jung 24 6 1 --bots=숙련,보통 --char=jung

# 마. 계획표와 카드까지 쓰는 봇 (숙련, 스킬 없음 / 전부)
job plan-suk     24 6 1  --bots=숙련 --plans --cards=smart3
job plan-suk-all 16 10 1 --bots=숙련 --plans --cards=smart3 --allskills

# 바. 열차 보내기와 지각: 통근마다 1대(여유 안) / 2대(지각) 보낸다 (숙련·보통, 스킬 없음)
job skip1 24 6 1 --bots=숙련,보통 --skip=1
job skip2 24 6 1 --bots=숙련,보통 --skip=2

wait
echo "측정 끝"
grep -H "소요" $O/*.log
