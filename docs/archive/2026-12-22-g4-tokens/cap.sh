#!/bin/bash
# cap.sh <dist> <out> [mut]: the capture, one shard per look, into one folder. Run from the repo root.
# CAPTURE is tokens/capture.mjs of apcanario/toolkit (copy it beside a folder that resolves "playwright").
here=$(cd "$(dirname "$0")" && pwd); mkdir -p $2; rc=0; pids=()
for l in 3 6; do LOOKS=$l node $CAPTURE $1 $2.s$l $here/states.mjs ${3:+--mut "$3"} > $2.log$l 2>&1 & pids+=($!); done
for p in ${pids[@]}; do wait $p || rc=1; done
for l in 3 6; do mv $2.s$l/* $2/ && rmdir $2.s$l; done; cat $2.log3 $2.log6; echo "files $(ls $2 | wc -l) rc $rc"; exit $rc
