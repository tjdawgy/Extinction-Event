// (GA v0.14) the Bloomhost expansion: node dev/bloomtest.js [parts] [maps]   parts: rot, fly
const K=require('./kit');const [pt,mp]=process.argv.slice(2);const ALL='outpost,rift,ruins,isle,cliff,spire,arcology',MAPS=(mp||ALL).split(',');
const LIB=()=>{window.V=new GA.THREE.Vector3();window.wipe=()=>{GA.E.slice().forEach(GA.drop);GA.WP.length=0;GA.W.q.length=0;GA.W.brk=1e9;GA.W.spawnT=1e9;GA.P.hp=100;GA.P.lastHurt=0;GA.P.st=0};
 window.at=(x,z,y)=>Object.assign(GA.P,{x,z,y,vy:0,vx:0,vz:0,ground:true});
 // spots a player can stand on: spread over the map, every level, the highest included
 window.spots=n=>{const N=GA.map.NV,L=[];let hi=-1;for(let k=0;k<N.n;k++)if(!N.hz[k]&&(hi<0||N.H[k]>N.H[hi]))hi=k;const pos=k=>{const c=N.cell[k];return [N.x0+c%N.nx,N.z0+(c-c%N.nx)/N.nx,N.H[k]]};L.push(pos(hi));let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  while(L.length<n){let b=null,bd=-1;for(let k=0;k<14;k++){const m=r()*N.n|0;if(N.hz[m]||GA.navF(.6).dist[m]>=32767)continue;const p=pos(m),d=Math.min(...L.map(q=>Math.hypot(q[0]-p[0],q[1]-p[1],(q[2]-p[2])*3)));if(d>bd){bd=d;b=p}}if(b)L.push(b)}return L}};
const T={
 // each 5th wave a boss you haven't met this run, then again from the start; the others keep their one
 async rot(page){return page.evaluate(()=>{const o={},bad=[];for(const f of ['bloomhost','axiarchs','lastfist']){GA.setFoe(f);GA.BMET.length=0;const P=GA.BPOOL[f],n=P.length,L=[];for(let i=0;i<n*4;i++)L.push(GA.nextBoss());o[f]=L.slice(0,n*2).join(' ');
   for(let r=0;r<4;r++)if(new Set(L.slice(r*n,r*n+n)).size!==n)bad.push(f+' round '+r+': '+L);for(let i=1;i<L.length;i++)if(n>1&&L[i]===L[i-1])bad.push(f+' the same twice running')}
  GA.setFoe('bloomhost');
  // tiers: no type before its tier's first wave; every type of the faction comes by wave 12
  for(const [f,R] of Object.entries(GA.WAVES))for(const [ty,from] of R){const t=GA.TYPES[ty].tier;if(!t||from<GA.TIER[t]&&t>1)bad.push(ty+' tier '+t+' from wave '+from)}
  return {ok:!bad.length,...o,bad}})},
 // a flock against you on many spots of the map: never inside anything solid, seen, killable, and every hit after a full climb
 async fly(page,m){return page.evaluate(async([m])=>{const bad=[],o={};let slow=0,worst=0,hits=0,tele=9;const mv0=GA.FLYS.moved;let fT=0,ms=0,st=0;
   const S=spots(m==='arcology'?40:26);for(const s of S){wipe();const fk=GA.flockIn(['razorwing','razorwing','razorwing','razorwing']);const t0=GA.t,cl=new Map();let acc=0,shot=0;
    while(GA.E.length&&GA.t-t0<45){at(...s);GA.P.hp=1e6;const h0=GA.FLYS.hits,b=GA.E.map(e=>e.st);const q=performance.now();GA.step(1,1/30);ms+=performance.now()-q;st++;
     for(const e of GA.E){if(e.st==='climb'){if(!cl.has(e))cl.set(e,GA.t)}else if(e.st==='dive'){if(cl.has(e)){tele=Math.min(tele,GA.t-cl.get(e));cl.delete(e)}}else cl.delete(e);
      if(e.rise>=1&&GA.solidAt(e.x,e.y+e.T.size,e.z))bad.push('inside '+[e.x,e.z,e.y].map(v=>v.toFixed(1)));if(!isFinite(e.x+e.y+e.z))bad.push('nan')}
     hits+=GA.FLYS.hits-h0;
     // from the 8th second on one of them that you can see is shot dead every 1.5 s
     if(GA.t-t0>8&&(acc+=1/30)>1.5){const e=GA.E.find(e=>e.rise>=1&&GA.losTo(e));if(e){acc=0;GA.hurtEnemy(e,99,V.set(e.x,e.y+.4,e.z))}}}
    const t=GA.t-t0;worst=Math.max(worst,t);if(GA.E.length)bad.push('not dead after 45 s from '+s.map(v=>v.toFixed(1))+' '+GA.E.map(e=>e.st+[e.x,e.z,e.y].map(v=>v.toFixed(0))+' see '+e.see+' fst '+(e.fst||0).toFixed(1)));if(bad.length>6)break;await new Promise(r=>setTimeout(r))}
   if(tele<.7)bad.push('a dive after only '+tele.toFixed(2));if(!hits)bad.push('never hit a standing player');
   return {ok:!bad.length,spots:S.length,worst:+worst.toFixed(1),hits,dives:GA.FLYS.dives,tele:+tele.toFixed(2),moved:GA.FLYS.moved-mv0,why:JSON.stringify(GA.FLYS.why),msStep:+(ms/st).toFixed(2),bad:bad.slice(0,7)}},[m])},
};
module.exports={T,LIB};
if(require.main===module)(async()=>{const br=await K.chromium.launch();let f=0;const once=new Set(['rot']);const L=pt&&pt!=='all'?pt.split(','):Object.keys(T);const jobs=[];
 for(const p of L)for(const m of once.has(p)?[MAPS[0]]:MAPS)jobs.push(async()=>{const {page,errs,ctx}=await K.open(br);await K.deploy(page,m,'bloomhost');await page.evaluate(LIB);await page.evaluate(()=>wipe());let r;try{r=await T[p](page,m)}catch(e){r={ok:false,err:String(e).slice(0,400)}}if(errs.length){r.ok=false;r.errs=errs.slice(0,3)}if(!r.ok)f++;console.log(r.ok?'ok  ':'FAIL',p,m,JSON.stringify(r));await ctx.close()});
 await Promise.all([0,1,2,3].map(async()=>{while(jobs.length)await jobs.shift()()}));console.log(f?'FAILED '+f:'all passed');await br.close();K.close();process.exit(f?1:0)})();
