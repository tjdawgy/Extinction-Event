// per-map check (GA v0.7): node dev/maptest.js map foe x,z,y  (x,z,y = the map's highest spot)
// A: every enemy type of the faction, one at a time from the 4 spawn spots farthest away, to a player held on the high spot:
//    time to reach (melee: in reach on your level; Spitters and Lancers: in firing range with you in their sight)
// B: waves 1-3, C: waves 6-8 (hazard on), D (lava and water maps): waves 10-12 at full hazard; the bot god-mode on the high spot
const K=require('./kit');const [map,foe,hs]=process.argv.slice(2);const HI=hs.split(',').map(Number);
(async()=>{const br=await K.chromium.launch();const R={map,foe,hi:HI};
 {const {page,errs}=await K.open(br);await K.deploy(page,map,foe);
  R.reach=await page.evaluate(([HI])=>{GA.hold(1);GA.E.slice().forEach(GA.drop);const types=[...new Set(Object.keys(GA.TYPES).filter(k=>!!GA.TYPES[k].ax===(GA.foe==='axiarchs')&&!!GA.TYPES[k].lf===(GA.foe==='lastfist')&&!GA.TYPES[k].temp&&k!=='target'))];
   const sp=GA.map.spawns.slice().sort((a,b)=>Math.hypot(b[0]-HI[0],b[1]-HI[1])-Math.hypot(a[0]-HI[0],a[1]-HI[1])).slice(0,4),out={};
   const fix=()=>Object.assign(GA.P,{x:HI[0],z:HI[1],y:HI[2],vy:0,hp:100});
   for(const t of types){out[t]=[];for(const s of sp){fix();const e=GA.makeEnemy(t,s[0],s[1],s[2]||0);e.rise=1;let tt=null;
     for(let i=0;i<30*150;i++){fix();GA.step(1);if(!GA.E.includes(e))break;const d=Math.hypot(e.x-GA.P.x,e.z-GA.P.z),same=Math.abs(e.y-GA.P.y)<1.3;
      const d3=Math.hypot(d,e.y-GA.P.y);if(e.T.ranged?d3<26&&e.seeP:e.T.lancer?d3<32&&e.see:same&&d<e.T.r+1.6){tt=i/30;break}}
     out[t].push(tt==null?'never':+tt.toFixed(1));GA.E.slice().forEach(GA.drop)}}return out},[HI]);
  R.errA=errs.slice()}
 const run=async(from,to)=>{const {page,errs}=await K.open(br);await K.deploy(page,map,foe);await page.evaluate(K.BOT);
  const r=await page.evaluate(async([from,to,HI])=>{if(from>1){GA.E.slice().forEach(GA.drop);GA.W.q.length=0;GA.W.n=from-1;GA.startWave()}
   const r0=GA.respawns,c0=GA.CT.length,k0=GA.H.eKill;let r;for(let k=0;k<60;k++){r=botRun(20,{fixed:HI,range:30});if(r.wave>to)break}
   const ct=GA.CT.slice(c0);return {done:r.wave>to,wave:r.wave,t:+r.t.toFixed(0),resp:GA.respawns-r0,ct:ct.length?+(ct.reduce((a,b)=>a+b,0)/ct.length).toFixed(1):null,hzKills:GA.H.eKill-k0,stalls:GA.SLOG.length,top:Object.entries(GA.SLOG.reduce((c,s)=>{const k=s.type+' '+s.cause+' '+Math.round(s.x)+','+Math.round(s.z)+','+Math.round(s.y);c[k]=(c[k]||0)+1;return c},{})).sort((a,b)=>b[1]-a[1]).slice(0,6).map(a=>a.join(' x'))}},[from,to,HI]);
  r.errs=errs.slice(0,3);await page.close();return r};
 R.w13=await run(1,3);R.w68=await run(6,8);if(['rift','ruins','isle','spire'].includes(map)||process.env.LATE)R.w1012=await run(10,12);
 console.log(JSON.stringify(R));await br.close();K.close()})();
