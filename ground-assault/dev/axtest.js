// GA v0.16.1+: the Axiarch expansion, headless at 844x390 with touch on. node dev/axtest.js [parts] [maps]
const K=require('./kit.js');const ALL='outpost,rift,ruins,isle,cliff,spire,arcology';
const args=process.argv.slice(2),parts=(args[0]&&args[0]!=='all'?args[0]:'pylon,warp,guns').split(','),maps=(args[1]||ALL).split(',');
let bad=0;const ok=(c,t)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+t)};
const T={
async pylon(page,m){return page.evaluate(()=>{const o=[],c=(k,t)=>o.push([!!k,t]),NV=GA.NV(),PY=GA.PY;GA.hold(1);
 c(PY.length===4&&PY.every(p=>p.hp===500&&p.sh===200&&p.g.visible&&p.r.visible),'four whole pylons with their rings');
 c(PY[0].r.geometry.attributes.position.count>150,'the ring follows the floor ('+Math.round(PY.reduce((a,p)=>a+p.r.geometry.attributes.position.count,0)/4/576*100)+'% of a full circle)');
 // routes and racks: every node the routes used without pylons is used with them; every rack and station in reach
 GA.step(1,1/30);const F=GA.navF(.4),un=[];const reach=(x,z,y)=>{const n=GA.nodeOf(x,z,y);return n>=0&&F.dist[n]<32767};
 const S=GA.SITES[GA.map.id];let far=99;for(const s of [...S.g,...S.s,...S.e]){const d=Math.min(...PY.map(p=>Math.abs(p.y-s[2])<3?Math.hypot(p.x-s[0],p.z-s[1]):99));far=Math.min(far,d);const f=[[0,-1],[1,0],[0,1],[-1,0]];let r=0;for(let a=0;a<4;a++)if(reach(s[0]+f[a][0]*1.4,s[1]+f[a][1]*1.4,s[2]))r=1;if(!r)un.push(s)}
 c(far>3.9&&!un.length,'every locker and station in reach, nearest pylon '+far.toFixed(1)+' m'+(un.length?' UNREACHED '+JSON.stringify(un):''));
 // the player and enemies can't stand in it; it stops shots and sight
 const p=PY[0];GA.P.x=p.x+.3;GA.P.z=p.z;GA.P.y=p.y;GA.step(3,1/30);c(Math.hypot(GA.P.x-p.x,GA.P.z-p.z)>1.2,'solid to the player');
 // shields: 3x inside, the same outside
 const mk=(x,z,y)=>{const e=GA.makeEnemy('shardling',x,z,y);e.rise=1;e.sh=0;e.shT=9;return e};GA.P.inv=1e9;
 const a=mk(p.x+3,p.z,p.y),b=mk(p.x,p.z+3,p.y+50);const f0=GA.inField(a),f1=GA.inField(b);for(let i=0;i<5;i++)GA.step(1,1/60);const ra=a.sh,rb=b.sh;c(f0&&!f1&&Math.abs(ra/rb-3)<.2,'shields recharge '+(ra/rb).toFixed(2)+'x inside the field');GA.drop(a);GA.drop(b);
 // its own shield, breaking it, scrap, the field gone, back with the next wave
 const V=new GA.THREE.Vector3(p.x,p.y+2,p.z);GA.DSRC='rifle';GA.hurtEnemy(p,150,V);c(p.sh===50&&p.hp===500,'its shield takes it first');for(let i=0;i<150;i++)GA.step(1,1/30);c(p.sh===200,'its shield recharges after 3 s');
 const k0=GA.P.kills,s0=GA.P.scr;GA.hurtEnemy(p,460,V);const cr=p.hp;GA.step(1,1/30);GA.hurtEnemy(p,900,V);GA.DSRC='';c(p.hp===0&&!p.r.visible&&GA.P.scr-s0>=40&&GA.P.kills===k0&&GA.RUN.pyl===1,'breaks: +'+(GA.P.scr-s0)+' scrap, ring gone, not a kill');
 const e=mk(p.x+3,p.z,p.y);c(!GA.inField(e),'no field while broken');GA.drop(e);c(GA.solidAt(p.x,p.y+.5,p.z)&&!GA.solidAt(p.x,p.y+2,p.z),'a stump is left');
 GA.hold(0);const w=GA.W.n;for(let i=0;i<400&&GA.W.n===w;i++)GA.step(1,1/30);c(GA.W.n===w+1&&p.hp===500&&p.r.visible&&p.sh===200,'whole again when wave '+GA.W.n+' starts');return o})},
async warp(page,m){return page.evaluate(()=>{const o=[],c=(k,t)=>o.push([!!k,t]);GA.hold(1);GA.P.inv=1e9;let near=0,n=0,bad=0,vis=0;const PY=GA.PY,V=new GA.THREE.Vector3(),D=new GA.THREE.Vector3();
 const S=GA.SITES[GA.map.id],posts=[...S.g,...S.s,...S.e].map(s=>[s[0]+[0,1,0,-1][s[3]]*1.5,s[1]+[-1,0,1,0][s[3]]*1.5,s[2]]).filter(p=>!GA.hzAtL(p[0],p[1],p[2]));posts.push([...GA.map.start].slice(0,3));let sp=0,f=0;
 for(let k=0;k<240;k++){const p=posts[k%posts.length];GA.P.x=p[0];GA.P.z=p[1];GA.P.y=p[2];GA.step(1,1/30);GA.WP.length=0;const s=GA.pylSpot();f++;if(!s)continue;n++;
  const d=Math.min(...PY.map(q=>Math.hypot(q.x-s[0],q.z-s[1])));if(d>10.3||Math.hypot(s[0]-GA.P.x,s[1]-GA.P.z)<15||GA.solidAt(s[0],s[2]+1,s[1])||GA.hzAtL(s[0],s[1],s[2]))bad++;V.set(GA.P.x,GA.P.y+1.6,GA.P.z);D.set(s[0],s[2]+1.2,s[1]).sub(V);const L=D.length();if(GA.coverDist(V,D.normalize(),L)>=L-.5)vis++}
 PY.forEach(p=>{p.hp=0});const none=GA.pylSpot();
 c(n>0&&!bad&&vis<=n*.03,'a hidden spot near a pylon found '+Math.round(n/f*100)+'% of the time; '+bad+' bad, '+vis+' in sight');c(!none,'none while all are broken');return o})},
async guns(page,m){return page.evaluate(()=>{const o=[],c=(k,t)=>o.push([!!k,t]);GA.hold(1);GA.P.inv=1e9;const p=GA.PY[0];let best=null;for(let k=0;k<32&&!best;k++){const a=k/32*6.283,x=p.x+Math.cos(a)*5,z=p.z+Math.sin(a)*5;if(Math.abs(GA.floorL(x,z,p.y+.3)-p.y)<.1&&GA.freeAt(x,z,p.y,.5))best=[x,z]}
 for(const g of Object.keys(GA.GUNS)){GA.L.slots=[GA.GUNS[g].slot?'pistol':g,GA.GUNS[g].slot?g:'rifle'];GA.L.cur=GA.GUNS[g].slot;GA.L.swapT=0;GA.showModel();GA.fillAll(g);p.hp=500;p.sh=200;p.shT=0;GA.P.rel=0;
  for(let i=0;i<100;i++){GA.P.x=best[0];GA.P.z=best[1];GA.P.y=p.y;GA.P.yaw=Math.atan2(best[0]-p.x,best[1]-p.z);GA.P.pitch=0;GA.setFire(g==='charge'?i%20<10:true);p.shT=0;GA.step(1,1/30)}GA.setFire(false);for(let i=0;i<30;i++){p.shT=0;GA.step(1,1/30)}const d=700-p.hp-p.sh;c(d>25,g+' '+Math.round(d));if(p.hp<=0){p.hp=1;GA.pylWave(1)}}return o})},
};
(async()=>{const b=await K.chromium.launch();const jobs=[];for(const t of parts)for(const m of (t==='guns'?maps.slice(0,1):maps))jobs.push([t,m]);
 await Promise.all([0,1,2,3].map(async()=>{let j;while(j=jobs.shift()){const [t,m]=j;const {page,ctx,errs}=await K.open(b);await K.deploy(page,m,'axiarchs');const r=await T[t](page,m).catch(e=>[[false,String(e).slice(0,300)]]);for(const [k,x] of r)ok(k,m+' '+t+': '+x);if(errs.length)ok(false,m+' '+t+' errors: '+errs.slice(0,2).join(' | '));await ctx.close()}}));
 console.log(bad?bad+' FAILED':'ALL PASSED');await b.close();K.close();process.exit(bad?1:0)})();
