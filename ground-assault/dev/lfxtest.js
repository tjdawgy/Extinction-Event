// GA v0.17.1+: the Last Fist expansion, headless at 844x390 with touch on. node dev/lfxtest.js [parts] [maps]
const K=require('./kit.js');const ALL='outpost,rift,ruins,isle,cliff,spire,arcology';
const args=process.argv.slice(2),parts=(args[0]&&args[0]!=='all'?args[0]:'drone,cancel,barrage,artil,marine').split(','),maps=(args[1]||ALL).split(',');
let bad=0;const ok=(c,t)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+t)};
// posts: the places a player can stand in front of (racks, stations, the start) and the map's highest spot; the player is held there
const PRE=()=>{GA.hold(1);GA.P.inv=0;GA.step(2);const S=GA.SITES[GA.map.id],V=GA.THREE.Vector3;window.posts=[...S.g,...S.s,...S.e].map(s=>[s[0]+[0,1,0,-1][s[3]]*1.5,s[1]+[-1,0,1,0][s[3]]*1.5,s[2]]).map(p=>[p[0],p[1],GA.floorL(p[0],p[1],p[2])]).filter(p=>!GA.hzAtL(p[0],p[1],p[2])&&GA.freeAt(p[0],p[1],p[2],.4)).slice(0,14);posts.push([...GA.map.start].slice(0,3));
 {const M=GA.map,[x0,x1,z0,z1]=M.ext;let b=null;for(let x=x0;x<=x1;x+=.5)for(let z=z0;z<=z1;z+=.5){if(!M.inArena(x,z,.5))continue;for(const s of M.SL){if(s.nw||s.k==='r'||(b&&s.h<=b[2])||!(s.k==='c'?Math.hypot(x-s.cx,z-s.cz)<s.r:x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1))continue;if(Math.abs(GA.floorL(x,z,s.h)-s.h)<.01&&GA.freeAt(x,z,s.h,.5))b=[x,z,s.h]}}posts.push(b)}
 window.wipe=()=>{GA.E.slice().forEach(GA.drop);GA.WP.splice(0).forEach(w=>GA.scene.remove(w.g));GA.armReset();GA.W.q.length=0};window.at=p=>{const P=GA.P;P.x=p[0];P.z=p[1];P.y=p[2];P.vy=0;P.hp=1e5};
 window.run=(n,f,free)=>{for(let i=0;i<n;i++){const P=GA.P,q=[P.x,P.z,P.y];P.hp=Math.max(P.hp,5e4);GA.step(1,1/30);const r=f&&f(i);if(!free){P.x=q[0];P.z=q[1];P.y=q[2];P.vy=0}if(r)return i}return n};
 window.los=(p,x,z,y,h)=>{const a=new V(p[0],p[2]+1.6,p[1]),d=new V(x,y+h,z).sub(a),L=d.length();return GA.coverDist(a,d.normalize(),L)>=L-.3};
 window.gun=()=>{const s=GA.artSpot();if(!s)return null;const e=GA.makeEnemy('artillery',s[0],s[1],s[2]);e.st='dep';e.dep=1;e.cd=0;return e};
 window.keep=()=>{const m=GA.makeEnemy('recon',0,0,60);m.frz=1e9;return m};
 window.hud=()=>getComputedStyle(document.getElementById('axsp')).display!=='none'};
const T={
// a drone finds you from every post, sees you when it locks, marks after 2 s, a barrage follows
async drone(page,m){return page.evaluate(()=>{const o=[],c=(k,t)=>o.push([!!k,t]);let lock=0,mark=0,noL=0,worst=0,un=0,umax=0,hud1=0,st=0,early=9,bar=0;const F0=Object.assign({},GA.FLYS.why);
 for(const p of posts){wipe();at(p);const g=gun(),s=GA.spotL(),e=GA.makeEnemy('recon',s[0],s[1],s[2]+1);let t0=-1,uns=0,seen=0,done=0;const M0=GA.ARS.marks,B0=GA.ARS.calls,t1=GA.t;
  run(30*45,()=>{const v=GA.losTo(e);if(v){if(Math.hypot(e.x-p[0],e.z-p[1])<20)seen=1;uns=0}else if(seen){uns+=1/30;umax=Math.max(umax,uns)}if(e.scn&&t0<0){t0=GA.t;lock++;if(!v)noL++;GA.uiTick&&GA.uiTick()}if(!e.scn&&t0>=0&&GA.ARS.marks===M0)t0=-1;if(GA.ARS.marks>M0){early=Math.min(early,GA.t-t0);mark++;done=1;return 1}});
  if(done&&GA.ARS.calls>B0)bar++;worst=Math.max(worst,GA.t-t1);if(!done)o.push([0,'no mark from '+p.map(v=>v.toFixed(1))+' st '+e.st+' at '+[e.x,e.z,e.y].map(v=>v.toFixed(1))+' see '+e.see+' cd '+e.cd.toFixed(1)])}
 c(mark===posts.length,`marked ${mark} of ${posts.length} posts, slowest ${worst.toFixed(1)} s after it came`);c(!noL,'every lock began in plain sight');c(early>1.9,'a lock takes '+early.toFixed(2)+' s');c(bar===mark,'a barrage followed '+bar);c(umax<13,'longest out of your sight once it is on you '+umax.toFixed(1)+' s');
 c((GA.FLYS.why.stuck||0)===(F0.stuck||0),'never stuck');return o})},
// a hit, or getting out of sight, breaks the lock: no mark
async cancel(page,m){return page.evaluate(()=>{const o=[],c=(k,t)=>o.push([!!k,t]),V=GA.THREE.Vector3;const p=posts[posts.length-2];let hit=0,hid=0,n=0;
 for(let k=0;k<6;k++){wipe();at(p);gun();const s=GA.spotL(),e=GA.makeEnemy('recon',s[0],s[1],s[2]+1);run(900,()=>e.scn);if(!e.scn)continue;n++;run(30);const M=GA.ARS.marks;if(k%2){GA.hurtEnemy(e,1,new V(e.x,e.y+.4,e.z));run(3);if(!e.scn&&GA.ARS.marks===M)hit++}
  else{let q=null;for(const s of posts)if(!los(s,e.x,e.z,e.y,.4)&&!los(s,e.x,e.z,e.y,0)){q=s;break}if(!q){hid++;continue}at(q);run(14);if(!e.scn&&GA.ARS.marks===M)hid++}}
 c(n===6&&hit===3&&hid===3,`${n} locks: a hit cut ${hit} of 3, losing sight of you ${hid} of 3`);
 // a scan line and a sign while it locks
 wipe();at(p);const s=GA.spotL(),e=GA.makeEnemy('recon',s[0],s[1],s[2]+1);run(900,()=>e.scn);c(e.scn&&e.scn.length===2&&e.scn[0].parent&&GA.SPO.on,'two scan lines, the sign is on');GA.drop(e);run(2);c(!GA.SPO.on&&!e.scn,'gone with the drone');return o})},
// markers first, then shells; you can walk out of it; standing still costs at most 45; nothing before 2.5 s
async barrage(page,m){return page.evaluate(()=>{const o=[],c=(k,t)=>o.push([!!k,t]);let hurt=[],first=9,n=0,mk=0,esc=[],tries=0,sh=[];
 for(const p of posts){wipe();at(p);const g=gun();keep();if(!g)continue;GA.P.hp=1000;GA.P.lastHurt=0;const b=GA.barrage(g);n++;sh.push(b.sh.length);if(b.sh.every(s=>s.mk.g.parent&&s.T>=2.49))mk++;let h0=1000,t=0;
  for(let i=0;i<130;i++){const P=GA.P;GA.step(1,1/30);t+=1/30;P.lastHurt=0;if(P.hp<h0-.01){first=Math.min(first,t);}P.x=p[0];P.z=p[1];P.y=p[2];P.vy=0;if(!GA.BRG.length)break}hurt.push(1000-GA.P.hp)}
 c(n===posts.length,'a gun spot for every post ('+n+')');c(mk===n,'every shell shows its marker 2.5 s ahead (shells '+Math.min(...sh)+'-'+Math.max(...sh)+')');c(first>=2.45,'nothing hurts before '+first.toFixed(2)+' s');c(Math.max(...hurt)<=45.5&&Math.max(...hurt)>20,'standing still costs '+Math.min(...hurt).toFixed(0)+'-'+Math.max(...hurt).toFixed(0));
 // walking away along the routes at walking speed: a node 9 m or more off, reached within 2.4 s
 const NV=GA.NV();for(const p of posts){wipe();at(p);const g=gun();keep();if(!g)continue;GA.P.hp=1000;GA.P.lastHurt=0;const b=GA.barrage(g);const a=GA.nodeOf(p[0],p[1],p[2]);if(a<0)continue;const G=new Int32Array(NV.n).fill(-1);G[a]=a;const q=[a],D=new Map([[a,0]]);let best=null;for(let h=0;h<q.length;h++){const u=q[h],d=D.get(u);if(d>15)break;const x=GA.ncx(u),z=GA.ncz(u),dm=Math.min(...b.sh.map(s=>Math.hypot(s.x-x,s.z-z)+(Math.abs(s.y-NV.H[u])>2.2?9:0)));if(dm>3.2&&!NV.hz[u]){best=u;break}for(let k=NV.es[u];k<NV.es[u+1];k++){const v=NV.ed[k];if(G[v]<0&&!NV.hz[v]){G[v]=u;D.set(v,d+1);q.push(v)}}}
  tries++;if(best!=null)esc.push(D.get(best))}
 c(esc.length>=tries-2,`${esc.length} of ${tries} posts have dry ground clear of every marker, at most ${Math.max(...esc)} m away (you walk 17 m in 2.5 s)`);
 // killing the gun takes the shells with it
 wipe();at(posts[0]);const g=gun();keep();GA.P.hp=1000;GA.barrage(g);run(20);GA.hurtEnemy(g,9999,new GA.THREE.Vector3(g.x,g.y+1,g.z));GA.P.hp=1000;for(let i=0;i<120;i++)GA.step(1,1/30);c(GA.BRG.length===0&&GA.P.hp>=100,'its death takes the markers and the shells with it');return o})},
// the gun: lands far off and out of sight, never fires alone, not at something close, drives into view when nobody can spot
async artil(page,m){return page.evaluate(()=>{const o=[],c=(k,t)=>o.push([!!k,t]);const d=[],vis=[];
 for(const p of posts){at(p);for(let k=0;k<3;k++){const s=GA.artSpot();if(!s){d.push(0);continue}d.push(Math.hypot(s[0]-p[0],s[1]-p[1]));vis.push(los(p,s[0],s[1],s[2],1.6)?1:0)}}
 d.sort((a,b)=>a-b);c(d[0]>=24,`lands ${d[0].toFixed(0)}-${d[d.length-1].toFixed(0)} m away (middle ${d[d.length>>1].toFixed(0)}), in sight ${vis.reduce((a,b)=>a+b,0)} of ${vis.length}`);
 wipe();at(posts[posts.length-2]);const C0=GA.ARS.calls;GA.lfIn(['artillery']);keep();run(30*8);const g=GA.E.find(e=>e.type==='artillery');c(g&&g.st==='dep'&&g.dep===1,'comes by drop and digs in');run(30*25);c(GA.ARS.calls===C0&&!GA.BRG.length,'25 s with a drone that never marks: no shot');
 const P=GA.P;at([g.x+6,g.z,g.y]);c(!GA.artReady(g),'cannot fire at 6 m');
 for(const p of [posts[posts.length-2],posts[posts.length-1]]){wipe();at(p);const h=gun(),R0=GA.respawns;let t=0,seen=0;run(30*90,()=>{t+=1/30;if(h.rl&&h.dep===0&&GA.losTo(h)){seen=1;return 1}});c(seen&&GA.ARS.calls===C0,`with nobody left to spot it drives into sight in ${t.toFixed(0)} s (${GA.respawns-R0} new drops), without a shot`)}return o})},
// a Marine that has seen you for a while calls it in; hitting it stops the call
async marine(page,m){return page.evaluate(()=>{const o=[],c=(k,t)=>o.push([!!k,t]),V=GA.THREE.Vector3;let n=0,called=0,cut=0,tm=[],wt=0;
 for(let k=0,j=0;j<14&&k<4;j++){let e=null,g=null;for(let q=0;q<posts.length&&!e;q++){const p=posts[(q+j*3)%(posts.length-1)];wipe();at(p);g=gun();if(!g||!GA.artReady(g))continue;const NV=GA.NV();for(let i=0;i<3000;i++){const u=(i*7919)%NV.n,x=GA.ncx(u),z=GA.ncz(u),y=NV.H[u],d=Math.hypot(x-p[0],z-p[1]);if(d<11||d>22||NV.edge[u]||GA.hzAtL(x,z,y)||!los(p,x,z,y,1.2)||!los(p,x,z,y,.6))continue;e=GA.makeEnemy('marine',x,z,y);e.st='new';e.T=Object.assign({},e.T,{spd:.01});e.cvT=1e9;break}}
  if(!e)continue;const B0=GA.ARS.byM,t0=GA.t,C0=GA.ARS.cut;const i=run(30*40,()=>e.st==='call'&&e.scn&&e.spo<1);if(e.st!=='call'){wt++;continue}n++;k++;
  if(k%2){GA.hurtEnemy(e,1,new V(e.x,e.y+1,e.z));run(4);if(GA.ARS.cut>C0&&GA.ARS.byM===B0&&!e.scn)cut++;else o.push([1,'(cut '+(GA.ARS.cut-C0)+' byM '+(GA.ARS.byM-B0)+' scn '+!!e.scn+' hp '+e.hp+' st '+e.st+' spo '+e.spo+')'])}else{run(60);if(GA.ARS.byM>B0){called++;tm.push(GA.t-t0)}}}
 c(n===4&&called===2&&cut===2,`${called} of 2 calls went through (${tm.map(v=>v.toFixed(0)+' s').join(', ')}), a hit stopped ${cut} of 2${wt?' ('+wt+' saw you too briefly to call)':''}`);return o})}};
module.exports={T,PRE};
if(require.main===module)(async()=>{const br=await K.chromium.launch();const jobs=[];
 for(const m of maps)jobs.push(async()=>{const L=[];const {page,errs,ctx}=await K.open(br);await K.deploy(page,m,'lastfist');await page.evaluate(PRE);
  for(const p of parts){if(!T[p])continue;try{const t=Date.now(),r=await T[p](page,m);L.push(...r.map(q=>[q[0],m+' '+p+': '+q[1]]));L.push([1,m+' '+p+' took '+((Date.now()-t)/1000).toFixed(0)+' s'])}catch(e){L.push([0,m+' '+p+' threw '+String(e).slice(0,300)])}}
  const er=errs.filter(e=>!/404/.test(e));if(er.length)L.push([0,m+' console errors '+er.slice(0,3)]);L.forEach(q=>ok(...q));await ctx.close()});
 await Promise.all([0,1,2,3].map(async()=>{while(jobs.length)await jobs.shift()()}));console.log(bad?'FAILED '+bad:'ALL PASSED');await br.close();K.close();process.exit(bad?1:0)})();
