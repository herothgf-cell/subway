#!/bin/sh
# v1.5 밸런스 측정 2: 스킬 하나하나의 효과 (2026-12-14). 숙련 봇, 한계획.
# 사용: sh tools/measure-v15/run-skills.sh   (저장소 맨 위에서. 작업 28개를 한꺼번에 띄운다)
#   one-<스킬>: 그 스킬 하나만 최대 단계 (48런, 최대 4주)   · one-none: 스킬 없음 (견줄 기준)
#   loo-<스킬>: 전부에서 그 스킬만 뺌 (16런, 최대 6주)      · loo-none: 전부 (견줄 기준)
cd "$(dirname "$0")/../.." || exit 1
O=tools/measure-v15
job(){ n=$1; shift; node tools/sim.js "$@" --bots=숙련 --json $O/$n.json > $O/$n.log 2>&1 & }
job one-none 48 4 2
job loo-none 16 6 2 --allskills
for k in obs poker regular bal sta lunch hip xfer plan excuse face routine alarm; do
  job one-$k 48 4 2 --skills=$k
  job loo-$k 16 6 2 --allskills --minus=$k
done
wait
echo "측정 끝"
grep -H "소요" $O/one-*.log $O/loo-*.log
