#!/bin/sh
# Batch 9e: one trial: the round-robin's own matches (both seats) of one faction on some maps, with settings from a line of JS.
#   sh audit/sim/try9e.sh NAME FACTION MAPS 'js'     logs in $EE_TRY/NAME (resumable)
S=${EE_TRY:-audit/logs-p1/b9e/try}; mkdir -p $S
EE_CODE="$4" node audit/sim/diag9c.js rr --both --has $2 --maps $3 --out $S/$1 --hours 8
node audit/sim/why9e.js $S/$1 $2 | grep -E "^\| (map|classic|isles|twolane|citadel|dustbasin|frontier|riftcanyon|threelane|all) \|" | head -12
