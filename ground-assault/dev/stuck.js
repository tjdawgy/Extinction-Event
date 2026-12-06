// 10 waves per map and faction, posts at random reachable spots; logs every 6 s stall
const K=require('./kit');const maps=(process.argv[2]||'outpost,rift,ruins,isle,cliff,spire').split(','),foes=(process.argv[3]||'bloomhost,axiarchs').split(',');const waves=+process.argv[4]||10;
(async()=>{const br=await K.chromium.launch();const out=[];
 await Promise.all(maps.map(async map=>{for(const foe of foes){const {page,ctx,errs}=await K.open(br);await K.deploy(page,map,foe);await page.evaluate(K.BOT);
  const posts=await page.evaluate(()=>{const M=GA.map,ps=[];if(M.lvl){const NV=M.NV;for(let k=0;k<400&&ps.length<24;k++){const n=Math.random()*NV.n|0,c=NV.cell[n];if(n!==NV.cs[c+1]-1)continue;const x=NV.x0+c%NV.nx,z=NV.z0+(c-c%NV.nx)/NV.nx;if(GA.hzAtL(x,z,NV.H[n]))continue;ps.push([x,z,NV.H[n]])}}
   else{for(const b of GA.OB)if(b.h>1&&!b.step)ps.push([b.x,b.z,b.h]);for(let k=0;k<12;k++){const x=(Math.random()-.5)*M.ext[1]*1.6,z=(Math.random()-.5)*M.ext[3]*1.6;if(M.inArena(x,z,2)&&!GA.OB.some(b=>!b.step&&Math.abs(x-b.x)<(b.hw||b.r)+1&&Math.abs(z-b.z)<(b.hd||b.r)+1))ps.push([x,z,GA.topAt(x,z)])}}return ps});
  let r;const t0=Date.now();do{r=await page.evaluate(([p])=>botRun(20,{posts:p,hold:30}),[posts])}while(r.wave<=waves&&r.t<1500&&Date.now()-t0<900000);
  const res=await page.evaluate(()=>({slog:GA.SLOG,resp:GA.respawns,ws:BOT.ws,t:GA.t,wave:GA.W.n,ct:GA.CT.slice(),ek:GA.H.eKill}));res.map=map;res.foe=foe;res.errs=errs.slice(0,5);out.push(res);
  console.log(map,foe,'waves',res.wave-1,'t',res.t.toFixed(0),'resp',res.resp,'stalls',res.slog.length,'errs',errs.length);await ctx.close()}}));
 require('fs').writeFileSync(process.env.OUT||'stuck.json',JSON.stringify(out));await br.close();K.close()})();
