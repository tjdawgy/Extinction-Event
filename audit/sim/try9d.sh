#!/bin/sh
# Batch 9d: one trial: the same n matches with one faction in them, with settings from a line of JS.   sh audit/sim/try9d.sh NAME FACTION N 'js'
S=${EE_TRY:-/tmp/try9d}; mkdir -p $S; rm -rf $S/$1
EE_CODE="$4" node audit/sim/diag9c.js rr --has $2 --top $3 --out $S/$1 >/dev/null
node -e "
const R=require('fs').readFileSync('$S/$1/rr.jsonl','utf8').trim().split('\n').map(l=>JSON.parse(l)),T={},a=(k,x)=>{(T[k]=T[k]||[]).push(x)};
for(const r of R){const s=r.f.indexOf('$2'),w=r.w<0?.5:+(r.w===s);a('all',w);a('v '+r.f[1-s],w);a(r.op[s],w);a(r.t<600?'<10min':'>10min',w)}
console.log('$1'.padEnd(16),Object.keys(T).sort().map(k=>k+' '+Math.round(100*T[k].reduce((x,y)=>x+y,0)/T[k].length)+'% ('+T[k].length+')').join(', '))"
