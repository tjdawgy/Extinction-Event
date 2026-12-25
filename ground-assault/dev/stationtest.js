// GA v0.16: at every stage of every map's hazard (Flooded Ruins' water, the Isle's surge, The Spire's lava, the Rift's widening), is each ammo station dry, and can you walk to one from
// everywhere that is dry? (rubble and car tops only a jump reaches, up to 30 nodes together, don't count: one step into the water leads off them)   node dev/stationtest.js
const K=require('./kit');(async()=>{const br=await K.chromium.launch();let bad=0;
 await Promise.all(['outpost','rift','ruins','isle','cliff','spire','arcology'].map(async m=>{const {page,errs}=await K.open(br);await K.deploy(page,m,'bloomhost');
 const R=await page.evaluate(()=>{const NV=GA.map.NV,h=GA.map.haz,H=GA.H,out=[];GA.hold(1);const ST=h==='water'?[H.wl,...(GA.map.watStages||GA.HZ.wat.stages).map(s=>s[1])]:h==='lavarise'?[0,...GA.HZ.lrise.stages.map(s=>s[1])]:h==='lava'?[0,1,2]:[0];
  for(const v of ST){if(h==='water')H.wl=v;else if(h==='lavarise')H.lr=H.lr1=v;else if(h==='lava'&&v){H.lv.st='on';H.lv.t=99;H.lv.ch=v-1}
   GA.step(20);if(h==='lavarise')H.lr=H.lr1=v;GA.navF(.4);const hz=NV.hz,S=GA.SITE.filter(n=>n.k==='s'),wet=S.filter(s=>GA.hzAtL(s.sx,s.sz,s.y)).length,D=new Uint8Array(NV.n),q=[];for(const s of S){const a=GA.nodeOf(s.sx,s.sz,s.y);if(!hz[a]&&!D[a]){D[a]=1;q.push(a)}}
   for(let i=0;i<q.length;i++)for(let k=NV.rs[q[i]];k<NV.rs[q[i]+1];k++){const u=NV.rd[k];if(!D[u]&&!hz[u]){D[u]=1;q.push(u)}}
   const seen=new Uint8Array(NV.n);let cut=0,dry=0;for(let n=0;n<NV.n;n++){if(hz[n])continue;dry++;if(D[n]||seen[n])continue;const c=[n];seen[n]=1;for(let i=0;i<c.length;i++)for(const [A,B] of [[NV.es,NV.ed],[NV.rs,NV.rd]])for(let k=A[c[i]];k<A[c[i]+1];k++){const u=B[k];if(!seen[u]&&!hz[u]&&!D[u]){seen[u]=1;c.push(u)}}if(c.length>30)cut+=c.length}
   out.push({stage:v,stations:S.length,wet,dryGround:dry,cutOff:cut})}return out});
 // (The Spire's second lava stage leaves a patch of the bottom floor between the pools; the third covers it. Known, not counted)
 const ok=R.every(r=>!r.wet&&(!r.cutOff||m==='spire'&&r.stage===30&&r.cutOff<500))&&!errs.length;if(!ok)bad++;console.log((ok?'PASS ':'FAIL ')+m+' '+R.map(r=>`${r.stage}: ${r.stations-r.wet}/${r.stations} dry, ${r.cutOff} of ${r.dryGround} cut off`).join(' | '))}));
 console.log(bad?bad+' FAILED':'ALL PASSED');await br.close();K.close()})();
