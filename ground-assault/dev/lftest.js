// (GA v0.9) Last Fist check on one map: node dev/lftest.js map [runs]   runs: any of w13,w5,w68,w10,titan (default all)
// The bot is held in god mode on the map's highest spot the routes reach from the start (or HI=x,z,y), shooting anything within
// 50 m that it can see or that sees it. Per run: done, backstop respawns, stalls, spawn-to-contact (s), what the soldiers did
// (covers, flanks, peeks, grenades, Sniper lasers and hits, heals, shells, stomps), console errors, and every soldier hit checked
// against the map's visible geometry, not counting the thin blue edge stripes (a hit with a wall between shooter and you counts as `wall`; one that clears it 10 cm higher, over a parapet's edge, as a graze).
// titan: one Titan from each of the 4 spawn spots farthest from the spot: seconds until it shells or stomps you there.
const K=require('./kit');
// the bot here shoots only what it can see itself (a clear line from the camera), after 0.4 s in view: soldiers in cover are safe
const LBOT=`window.lbot=function(sec,o){const dt=1/30,V=new GA.THREE.Vector3(),n=Math.round(sec/dt);window._acc=window._acc||0;
 for(let i=0;i<n&&GA.state==='play';i++){GA.P.hp=100;if(o.fixed){GA.P.x=o.fixed[0];GA.P.z=o.fixed[1];GA.P.y=o.fixed[2];GA.P.vy=0}
  if((window._acc+=dt)>=.1){window._acc=0;let best=null,bd=o.range;for(const e of GA.E){if(e.rise<1)continue;const d=Math.hypot(e.x-GA.P.x,e.z-GA.P.z,e.y-GA.P.y);const v=d<o.range&&GA.losTo(e);e._vt=v?(e._vt||0)+.1:0;if(v&&e._vt>=.4&&d<bd){bd=d;best=e}}
   if(best){GA.P.yaw=Math.atan2(GA.P.x-best.x,GA.P.z-best.z);GA.hurtEnemy(best,o.dps*.1,V.set(best.x,best.y+1,best.z))}}
  GA.step(1,dt)}return {t:GA.t,wave:GA.W.n,left:GA.W.q.length+GA.E.length+GA.WP.length}}`;const [map,rs]=process.argv.slice(2);const RUNS=(rs||'w13,w5,w68,w10,titan').split(',');
const HIQ=`(()=>{if(window.HI_SET)return window.HI_SET;const M=GA.map,NV=M.NV;Object.assign(GA.P,{x:M.start[0],z:M.start[1],y:M.start[2]});const F=GA.navFieldL(.6);let b=null,bh=-1e9;
 for(let n=0;n<NV.n;n++){if(F.dist[n]>=32767||NV.ramp[n]||NV.edge[n]||NV.wall[n])continue;const c=NV.cell[n],x=NV.x0+c%NV.nx,z=NV.z0+(c-c%NV.nx)/NV.nx,h=NV.H[n];if(h<=bh)continue;
  if(![[1,0],[-1,0],[0,1],[0,-1]].every(([a,q])=>Math.abs(GA.floorL(x+a,z+q,h+.3)-h)<.05))continue;bh=h;b=[x,z,h]}return b})()`;
const WALLQ=`window.WALL={n:0,bad:0,ex:[]};(()=>{const T=GA.THREE,vis=[];GA.map.G.traverseVisible(o=>{if(o.isMesh&&(true)&&!(o.material&&o.material.transparent)&&!(o.material&&o.material.color&&o.material.color.getHex()===0x3d8bff))vis.push(o)});
 const rc=new T.Raycaster(),d=new T.Vector3();GA.onShot=(e,o)=>{WALL.n++;d.set(GA.P.x,GA.P.y+1.2,GA.P.z).sub(o);const L=d.length();d.normalize();rc.set(o,d);rc.far=L-.4;const h=rc.intersectObjects(vis,false)[0];
  if(h){d.set(GA.P.x,GA.P.y+1.3,GA.P.z).sub(o);const L2=d.length();d.normalize();rc.set(o,d);rc.far=L2-.4;if(!rc.intersectObjects(vis,false)[0]){WALL.graze=(WALL.graze||0)+1;return} WALL.bad++;if(WALL.ex.length<5)WALL.ex.push([e.type,+o.x.toFixed(1),+o.y.toFixed(1),+o.z.toFixed(1),+h.distance.toFixed(1),+L.toFixed(1)])}}})()`;
(async()=>{const br=await K.chromium.launch();const R={map};
 const run=async(from,to)=>{const {page,errs,ctx}=await K.open(br);await K.deploy(page,map,'lastfist');await page.evaluate(LBOT);R.hi=R.hi||await page.evaluate(HIQ);await page.evaluate(`window.HI_SET=${JSON.stringify(R.hi)}`);await page.evaluate(WALLQ);
  const r=await page.evaluate(async([from,to,HI,BR])=>{GA.E.slice().forEach(GA.drop);GA.WP.length=0;GA.W.q.length=0;GA.W.n=from-1;GA.startWave();
   const L0=JSON.parse(JSON.stringify(GA.LFS)),r0=GA.respawns,c0=GA.CT.length,t0=GA.t;let r,types=new Set();for(let k=0;k<90;k++){r=lbot(10,{fixed:HI,range:BR[0],dps:BR[1]});GA.E.forEach(e=>types.add(e.type));if(r.wave>to)break}
   const ct=GA.CT.slice(c0),L=GA.LFS,dl={};for(const k in L)dl[k]=+(L[k]-L0[k]).toFixed(1);
   return {done:r.wave>to,t:+(r.t-t0).toFixed(0),resp:GA.respawns-r0,stalls:GA.SLOG.length,ct:ct.length?+(ct.reduce((a,b)=>a+b,0)/ct.length).toFixed(1):null,types:[...types].join(','),
    lf:{shots:dl.shots,hits:dl.hits,covers:dl.covers,flank:dl.flank,peeks:dl.peeks,gren:dl.gren,glead:L.glead,laser:dl.laser,snHits:dl.snHits,heal:dl.heal,shells:dl.shells,stomps:dl.stomps,siege:dl.siege,podHits:dl.podHits},
    wall:{n:WALL.n,bad:WALL.bad,graze:WALL.graze||0,ex:WALL.ex},top:Object.entries(GA.SLOG.reduce((c,s)=>{const k=s.type+' '+s.cause+' '+Math.round(s.x)+','+Math.round(s.z)+','+Math.round(s.y);c[k]=(c[k]||0)+1;return c},{})).sort((a,b)=>b[1]-a[1]).slice(0,4).map(a=>a.join(' x'))}},[from,to,R.hi,[+(process.env.RANGE||40),+(process.env.DPS||45)]]);
  r.errs=errs.slice(0,3);await ctx.close();return r};
 if(RUNS.includes('w13'))R.w13=await run(1,3);
 if(RUNS.includes('w5'))R.w5=await run(5,5);
 if(RUNS.includes('w68'))R.w68=await run(6,8);
 if(RUNS.includes('w10'))R.w10=await run(10,10);
 if(RUNS.includes('titan')){const {page,errs,ctx}=await K.open(br);await K.deploy(page,map,'lastfist');R.hi=R.hi||await page.evaluate(HIQ);
  R.titan=await page.evaluate(([HI])=>{GA.hold(1);GA.E.slice().forEach(GA.drop);GA.WP.length=0;const fix=()=>Object.assign(GA.P,{x:HI[0],z:HI[1],y:HI[2],vy:0,hp:100});
   const sp=GA.map.spawns.slice().sort((a,b)=>Math.hypot(b[0]-HI[0],b[1]-HI[1])-Math.hypot(a[0]-HI[0],a[1]-HI[1])).slice(0,4),out=[];
   for(const s of sp){fix();const e=GA.makeEnemy('titan',s[0],s[1],s[2]||0);e.st='adv';const L0=GA.LFS.shells+GA.LFS.stomps;let tt=null,how='';
    for(let i=0;i<30*150;i++){fix();GA.step(1);if(!GA.E.includes(e)&&!GA.WP.length)break;if(GA.LFS.shells+GA.LFS.stomps>L0){tt=i/30;how=GA.LFS.siege?'siege':'';break}}
    out.push(tt==null?'never':+tt.toFixed(1)+(e.st==='go'||GA.LFS.siege?'s':''));GA.E.slice().forEach(GA.drop);GA.WP.length=0;GA.LFS.siege=0}return out},[R.hi]);
  R.titanErr=errs.slice(0,3);await ctx.close()}
 console.log(JSON.stringify(R));await br.close();K.close()})();
