// (GA v0.8.5) frame time while firing, headless 844x390: node dev/gunperf.js map,map foe [wave=7]
// real frames (update + render) during a wave from the given number, god mode; a page timer aims at the nearest enemy in sight
// within 50 m (any within 15 m) every 30 ms; per gun 8 s holding Fire whenever a target is in sight; 'idle' = the Assault Rifle never firing
const K=require('./kit');const maps=(process.argv[2]||'arcology,outpost').split(','),foe=process.argv[3]||'bloomhost',wave=+(process.argv[4]||7);
(async()=>{const br=await K.chromium.launch();
 for(const m of maps){const {page,ctx,errs}=await K.open(br);await K.deploy(page,m,foe);
  await page.evaluate(w=>{GA.E.slice().forEach(GA.drop);GA.W.q.length=0;GA.W.n=w-1;GA.startWave();
   window.GP={gun:'rifle',fire:false,shots:0};setInterval(()=>{GA.P.hp=1e6;let best=null,bd=50;for(const e of GA.E){if(e.rise<1)continue;const d=Math.hypot(e.x-GA.P.x,e.z-GA.P.z,e.y-GA.P.y);if(d<bd&&(d<15||GA.losTo(e))){bd=d;best=e}}
    if(best){GA.P.yaw=Math.atan2(GA.P.x-best.x,GA.P.z-best.z);GA.P.pitch=Math.atan2(best.y+best.T.size-(GA.P.y+1.6),Math.hypot(best.x-GA.P.x,best.z-GA.P.z))}
    const f=!!(best&&GP.fire);GA.firing=f;if(f)GP.shots++;if(GA.E.length<6&&!GA.W.q.length){GA.W.n=w-1;GA.startWave()}},30)},wave);
  await page.waitForTimeout(12000);const out=[];
  for(const g of ['idle','shredder','breacher','arc','idle']){
   await page.evaluate(g=>{const id=g==='idle'?'rifle':g,G=GA.GUNS[id];GA.L.slots[G.slot]=id;GA.L.ammo[id]=G.mag;GA.L.cur=G.slot;GA.L.swapT=0;GA.P.rel=0;GA.showModel();GP.fire=g!=='idle';GP.shots=0},g);
   await page.waitForTimeout(1000);const a=await page.evaluate(()=>{const p=GA.perf();return {n:p.frames,ms:p.avgMs*p.frames}});
   await page.waitForTimeout(8000);const b=await page.evaluate(()=>({p:GA.perf(),E:GA.E.length,s:GP.shots,r:GA.rinfo()}));
   out.push(`${g}: ${((b.p.avgMs*b.p.frames-a.ms)/(b.p.frames-a.n)).toFixed(2)} ms/frame over ${b.p.frames-a.n} frames, enemies ${b.E}, fire ticks ${b.s}, calls ${b.r.calls}`)}
  console.log(m,foe,'wave',wave+'\n  '+out.join('\n  '),'\n  errors:',JSON.stringify(errs));await ctx.close()}
 await br.close();K.close()})();
