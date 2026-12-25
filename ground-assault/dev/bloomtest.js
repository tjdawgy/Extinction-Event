// (GA v0.14) the Bloomhost expansion: node dev/bloomtest.js [parts] [maps]   parts: rot, fly, creep, burn, rules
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
 // a wave on every map: the creep grows to its cap or its patches' size, stays off crates and your start, lies on real floor; what it costs
 async creep(page,m){return page.evaluate(async([m])=>{const bad=[],N=GA.map.NV,C=GA.CR;GA.W.brk=1e9;GA.W.q.length=0;for(const s of GA.map.spawns)if(!GA.hzAtL(s[0],s[1],s[2],.5))GA.creepSeed(s[0],s[1],s[2]);const e=GA.makeEnemy('warden',...GA.map.spawns[0].slice(0,3));e.rise=1;GA.W.n=4;GA.W.spawnT=1e9;
   const g=[];GA.spawnCrates(4);let ms=0,mx=0;for(let k=0;k<100;k++){at(...GA.map.start.slice(0,3));GA.P.hp=1e6;e.hp=240;e.x=GA.map.spawns[0][0];e.z=GA.map.spawns[0][1];GA.step(30);const t=performance.now();if(k%5===0){GA.creepMesh();const d=performance.now()-t;ms+=d;mx=Math.max(mx,d)}if(k===4||k===20||k===99)g.push(C.n)}
   if(C.n>GA.CREEP.cap)bad.push('over the cap');if(C.n<200)bad.push('hardly any creep '+C.n);if(!(g[0]<g[1]&&g[1]<=g[2]))bad.push('no slow growth '+g);
   for(let n=0;n<N.n;n++)if(C.on[n]){const c=N.cell[n],x=N.x0+c%N.nx,z=N.z0+(c-c%N.nx)/N.nx,y=N.H[n];if(Math.hypot(x-GA.map.start[0],z-GA.map.start[1])<8.9&&Math.abs(y-GA.map.start[2])<3)bad.push('at your start');for(const q of GA.CRS)if(q.st!=='none'&&Math.hypot(x-q.x,z-q.z)<2.4&&Math.abs(y-q.y)<1)bad.push('at a crate');if(Math.abs(GA.floorL(x,z,y+.2)-y)>.06)bad.push('off the floor')}
   const p=GA.CR.m.geometry.attributes.position.array;let fl=0,sm=0;for(let v=0;v<C.verts;v+=7){const x=p[v*3],y=p[v*3+1],z=p[v*3+2];sm++;if(y-GA.floorL(x,z,y+.3)>.62&&!GA.solidAt(x,y+.2,z)){fl++;if(fl<4)bad.push([x,y,z].map(v=>v.toFixed(2)).join())}}if(fl/sm<=.01)bad.splice(0,bad.length,...bad.filter(b=>!/^-?\d/.test(b)));else bad.push('hangs in the air '+fl+' of '+sm);
   GA.drop(e);return {ok:!bad.length,cells:g.join(' '),verts:C.verts,crates:GA.CRS.filter(q=>q.st!=='none').length,meshMs:+(ms/20).toFixed(2),meshMax:+mx.toFixed(2),float:fl,bad:[...new Set(bad)].slice(0,5)}},[m])},
 // the four weapons burn it away where they hit; the Assault Rifle doesn't
 async burn(page){return page.evaluate(()=>{const o={},bad=[],S=GA.map.spawns.find(s=>GA.freeAt(s[0]+5,s[1],s[2],.6)&&Math.abs(GA.floorL(s[0]+5,s[1],s[2]+.3)-s[2])<.1)||GA.map.spawns[0];const grow=()=>{GA.creepReset();GA.creepSeed(S[0],S[1],S[2]);const N=GA.CR.P[0].L;for(const n of N){GA.CR.on[n]=1;GA.CR.n++}GA.creepMesh()};
   const fire=g=>{const G=GA.GUNS[g];GA.L.slots[G.slot]=g;GA.L.ammo[g]=G.mag;GA.L.cur=G.slot;GA.L.swapT=0;GA.P.rel=0;GA.P.fcd=0;GA.showModel()};
   for(const g of ['flamer','breacher','grenade','frag','rifle']){wipe();grow();at(S[0]+5,S[1],S[2]);GA.P.yaw=Math.PI/2;GA.P.pitch=-.3;GA.step(1);GA.W.brk=1e9;const n0=GA.CR.n;if(g==='frag'){Object.assign(GA.Q,{id:'frag',ch:2});GA.P.pitch=-.5;GA.step(1);GA.eqUse();GA.step(100)}else{fire(g);if(g==='flamer'||g==='rifle'){GA.firing=true;GA.step(45);GA.firing=false}else GA.fire();GA.step(60)}o[g]=n0+'>'+GA.CR.n;GA.P.hp=100;if(g==='rifle'?GA.CR.n<n0:GA.CR.n>n0-4)bad.push(g)}
   return {ok:!bad.length,...o,bad}})},
 // on creep: 25% faster and 3% of its health back a second; the surge: up to 30% with six or more near; a death: 30% faster blows for 3 s, a pulse
 async rules(page){return page.evaluate(()=>{const o={},bad=[],S=GA.map.start,chk=(n,v,a,b)=>{o[n]=+v.toFixed(3);if(!(v>=a&&v<=b))bad.push(n+' '+v)};
   const mk=(t,x,z)=>{const y=GA.floorL(x,z,S[2]+.3),e=GA.makeEnemy(t,x,z,y);e.rise=1;return e};
   // the speed of a Chitin Warden walking to you over open ground
   const run=(cr,n)=>{wipe();GA.creepReset();at(S[0],S[1],S[2]);const F=GA.navF(1.4);let N=GA.map.NV,k=-1;for(let i=0;i<N.n;i++){const c=N.cell[i],x=N.x0+c%N.nx,z=N.z0+(c-c%N.nx)/N.nx;if(F.dist[i]>24&&F.dist[i]<32&&!F.bl[i]&&(k<0||F.dist[i]>F.dist[k]))k=i}const c=N.cell[k],x=N.x0+c%N.nx,z=N.z0+(c-c%N.nx)/N.nx;
    if(cr)for(let i=0;i<N.n;i++){GA.CR.on[i]=1;GA.CR.n++}const e=mk('warden',x,z);e.y=N.H[k];const O=[];for(let i=0;i<n;i++){const q=mk('spitter',x+2,z);O.push(q)}let d=0,t=0;for(let i=0;i<75;i++){for(const q of O){q.x=e.x;q.z=e.z+3;q.y=e.y;q.cd=9;q.st=0}GA.P.hp=1e6;const a=e.x,b=e.z;GA.step(1);if(i>=15){d+=Math.hypot(e.x-a,e.z-b);t+=1/30}}return d/t};
   GA.W.brk=1e9;const v0=run(0,0);chk('speed',v0,3,3.5);chk('onCreep',run(1,0)/v0,1.2,1.3);GA.creepReset();
   wipe();at(...S.slice(0,3));const e=mk('warden',S[0]+6,S[1]),O=[1,2,3].map(i=>mk('skitterling',S[0]+6,S[1]+i));GA.step(20);chk('surge3',e.bsp,1.149,1.151);for(let i=0;i<8;i++)mk('skitterling',S[0]+7,S[1]+i*.3);GA.step(20);chk('surge11',e.bsp,1.299,1.301);
   wipe();GA.creepReset();for(let i=0;i<GA.map.NV.n;i++){GA.CR.on[i]=1;GA.CR.n++}const h=mk('warden',S[0]+8,S[1]);h.hp=100;GA.step(10);const h0=h.hp;GA.P.hp=1e6;GA.step(30);chk('healPerS',(h.hp-h0)/240,.027,.033);GA.creepReset();
   // frenzy: blows a second beside you, with and without a death near
   const rate=f=>{wipe();at(...S.slice(0,3));const e=mk('skitterling',S[0]+1.2,S[1]);let n=0,p=0,pl=0;for(let i=0;i<240;i++){GA.P.hp=1e6;GA.P.lastHurt=0;if(f&&i%60===0){const q=mk('skitterling',S[0]+4,S[1]);GA.hurtEnemy(q,99,V.set(q.x,q.y,q.z))}const c=e.cd;GA.step(1);if(e.cd>c+.2)n++;if(e.plT>0)pl++}o['pulse'+f]=pl;return n/8};const a=rate(0),b=rate(1);o.blows=a+' / '+b;chk('frenzy',b/a,1.15,1.45);if(!o.pulse1||o.pulse0)bad.push('pulse');
   return {ok:!bad.length,...o,bad}})},
};
module.exports={T,LIB};
if(require.main===module)(async()=>{const br=await K.chromium.launch();let f=0;const once=new Set(['rot','burn','rules']);const L=pt&&pt!=='all'?pt.split(','):Object.keys(T);const jobs=[];
 for(const p of L)for(const m of once.has(p)?[MAPS[0]]:MAPS)jobs.push(async()=>{const {page,errs,ctx}=await K.open(br);await K.deploy(page,m,'bloomhost');await page.evaluate(LIB);await page.evaluate(()=>wipe());let r;try{r=await T[p](page,m)}catch(e){r={ok:false,err:String(e).slice(0,400)}}if(errs.length){r.ok=false;r.errs=errs.slice(0,3)}if(!r.ok)f++;console.log(r.ok?'ok  ':'FAIL',p,m,JSON.stringify(r));await ctx.close()});
 await Promise.all([0,1,2,3].map(async()=>{while(jobs.length)await jobs.shift()()}));console.log(f?'FAILED '+f:'all passed');await br.close();K.close();process.exit(f?1:0)})();
