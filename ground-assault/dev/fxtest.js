// GA v0.15.2: the Effects test, every step, in normal WebGL and in the two iPhone-limits modes (see kit.js): node dev/fxtest.js [modes] [shots]
// Each step is played and what it made is counted; with FXOUT=<folder> it also takes three pictures of every step (at its busiest moments) in every mode
const ONLY=process.env.ONLY?process.env.ONLY.split(',').map(Number):null;const {chromium,open,close}=require('./kit.js'),fs=require('fs');const MODES=(process.argv[2]||'0,1,2').split(',').map(Number),SH=process.env.FXOUT;
(async()=>{const b=await chromium.launch();let bad=0;
 await Promise.all(MODES.map(async ios=>{const {page,errs}=await open(b,{ios});await page.evaluate(()=>{GA.startPractice();GA.freeze(true);GA.ftStart()});
  const n=await page.evaluate(()=>GA.FT.L.length),R=[];
  for(let i=0;i<n;i++){const r=await page.evaluate(async i=>{GA.ftGo(i);const FT=GA.FT,S=FT.L[i],name=S[0],T=S[1];
     const dt=1/30,seen={},W=[];
     const note=(k,v)=>{if(v)seen[k]=Math.max(seen[k]||0,+v)};
     for(let t=0;t<T-dt*2&&FT.i===i&&FT.on;t+=dt){GA.step(1,dt);GA.updatePT(dt);const w=GA.PT.length+GA.SPB.filter(p=>p.life>0).length+15*(GA.FX.length+GA.GL.length+GA.LG.length+GA.WP.length+GA.POOL.length+GA.H.mets.length+GA.GR.length+GA.RK.length+GA.DK.length+4*GA.FR.length+GA.PODS.length+GA.E.filter(e=>e.line||e.bml||e.wl||e.tn||e.smk||(e.st&&!e.lf)).length)+GA.DRT.length;W.push(w);note('spray',GA.SPB.filter(p=>p.life>0).length);note('strips',GA.FX.length);note('globs',GA.GL.length);note('lobs',GA.LG.length);note('warp',GA.WP.length);note('pools',GA.POOL.length);note('mark',GA.E.some(e=>e.mk));note('line',GA.E.filter(e=>e.line||e.bml||e.wl||e.tn||e.smk).length);note('met',GA.H.mets.length);note('creep',GA.CR.n);note('dirt',GA.DRT.length);note('chunks',GA.DB.chunk.a.length);note('shards',GA.DB.shard.a.length);note('shot',GA.GR.length+GA.RK.length+GA.DK.length);note('frag',GA.FR.length);note('tendril',GA.E.some(e=>e.tn));note('act',GA.E.filter(e=>e.st&&e.st!=='adv'&&e.st!=='new').length)}
     return {name,seen,W,state:GA.state}},i);R.push(r);
   if(SH&&(!ONLY||ONLY.includes(i))){const N=r.W.length,pick=[];for(let q=0;q<3;q++){const a=Math.floor(N*q/3),b=Math.floor(N*(q+1)/3);let m=a;for(let k=a;k<b;k++)if(r.W[k]>r.W[m])m=k;pick.push(m)}
    await page.evaluate(i=>GA.ftGo(i),i);let at=0;for(let q=0;q<3;q++){await page.evaluate(n=>{for(let k=0;k<n;k++){GA.step(1,1/30);GA.updatePT(1/30)}},pick[q]-at+1);at=pick[q]+1;await page.waitForTimeout(60);await page.screenshot({path:`${SH}/m${ios}-${String(i).padStart(2,'0')}-${q}.png`})}}}
  const none=R.filter(r=>!Object.keys(r.seen).length);console.log(`mode ${ios}: ${R.length} steps, errors ${errs.length}`,errs.slice(0,3),none.length?'nothing seen in: '+none.map(r=>r.name).join(', '):'');if(ios===MODES[0])for(const r of R)console.log('  '+r.name.padEnd(34),JSON.stringify(r.seen));if(errs.length||n<40)bad++;
  await page.close()}));
 await b.close();close();console.log(bad?'FAILED':'ok');process.exit(bad?1:0)})();
