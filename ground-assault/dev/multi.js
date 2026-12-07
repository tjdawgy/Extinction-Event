// runs one map/foe N times in parallel pages; prints stalls and respawns
const K=require('./kit');const [map,foe,N]=process.argv.slice(2);
(async()=>{const br=await K.chromium.launch();const res=await Promise.all(Array.from({length:+N},async()=>{const {page,ctx}=await K.open(br);await K.deploy(page,map,foe);await page.evaluate(K.BOT);if(process.env.OUT20)await page.evaluate(()=>{GA.STUCK.out=20});
 const posts=await page.evaluate(()=>{const M=GA.map,NV=M.NV,ps=[];for(let k=0;k<400&&ps.length<24;k++){const n=Math.random()*NV.n|0,c=NV.cell[n];if(n!==NV.cs[c+1]-1)continue;const x=NV.x0+c%NV.nx,z=NV.z0+(c-c%NV.nx)/NV.nx;if(GA.hzAtL(x,z,NV.H[n]))continue;ps.push([x,z,NV.H[n]])}return ps});
 let r;do{r=await page.evaluate(([p])=>botRun(20,{posts:p,hold:30}),[posts])}while(r.wave<=10&&r.t<1500);const o=await page.evaluate(()=>[GA.SLOG.length,GA.respawns]);await ctx.close();return o}));
 console.log(map,foe,JSON.stringify(res));await br.close();K.close()})();
