// (GA v0.13) frame time and draw calls of a full late wave with a boss: node dev/lateperf.js [maps] [foes] [frames] [root folder] [prof]
// Repeatable: seeded randomness and a virtual clock (60 frames a second of game time, one per real frame), so two versions with the same rules play the
// same fight: `hash` is the state at the end (positions, health, shots), the same number = the same fight. ms: script time per frame (update + drawing).
const K0=process.argv[5];if(K0)process.env.GA_ROOT=require('path').resolve(K0);const K=require('./kit');
const [mp,fo,fr]=process.argv.slice(2);const MAPS=(mp||'arcology,spire').split(','),FOES=(fo||'bloomhost,axiarchs,lastfist').split(','),N=+fr||720,PROF=process.argv[6]==='prof';
const INIT=()=>{let s=1234567,s3=1;window.SEED=v=>{s=v};window.RND3=()=>(s3=(s3*16807)%2147483647)/2147483647;Math.random=()=>{if(!window.INP)return RND3();s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const now=performance.now.bind(performance),raf=window.requestAnimationFrame.bind(window);window.NOW=now;window.VT={on:0,t:0,cb:null};performance.now=()=>VT.on?VT.t:now();
 window.requestAnimationFrame=f=>{if(VT.on&&f.name==='frame'){VT.cb=f;return 1}return raf(f)};window.RAF=raf};
// What three.js (ids) and the music draw from Math.random is kept out of the game's stream, so an equal hash across versions means equal rules. SAME=1 also
// prints a trace of the state every 40 frames, to find where two versions part.
(async()=>{const br=await K.chromium.launch();const rows=[];
 for(const m of MAPS)for(const f of FOES){const ctx0=br.newContext.bind(br);br.newContext=async o=>{const c=await ctx0(o);await c.addInitScript(INIT);await c.route('**/three.min.js',async q=>{const a=await q.fetch();q.fulfill({response:a,body:(await a.text()).split('Math.random').join('RND3')})});return c};const {page,ctx,errs}=await K.open(br);br.newContext=ctx0;await page.evaluate(async()=>{VT.t=1e6;VT.on=1;for(let i=0;i<8;i++)await new Promise(r=>RAF(r));SEED(99)});await K.deploy(page,m,f,2); // the game's loop waits for the pump from here on
  const cdp=PROF?await ctx.newCDPSession(page):null;
  await page.evaluate(async([m,f])=>{const wait=()=>new Promise(r=>RAF(r));   SEED(99);GA.E.slice().forEach(GA.drop);GA.WP.splice(0).forEach(w=>GA.scene.remove(w.g));GA.W.q.length=0;GA.W.n=14;GA.startWave();GA.hold(0);if(GA.CR&&f==='bloomhost'){for(const s of GA.map.spawns)GA.creepSeed(s[0],s[1],s[2]);const C=GA.CR;for(let k=0;C.n<GA.CREEP.cap&&k<400;k++)for(const p of C.P)if(p.L[k]!=null&&!C.on[p.L[k]]&&C.n<GA.CREEP.cap){C.on[p.L[k]]=1;C.n++}C.dirty=1} /* (GA v0.14.1) the creep full grown */
   const CAP=f==='bloomhost'?24:f==='axiarchs'?14:14,POOL={bloomhost:['skitterling','skitterling','skitterling','spitter','warden'],axiarchs:['shardling','shardling','lancer','bastion'],lastfist:['marine','marine','heavy','sniper','medic']}[f].map(k=>GA.WAVES?k:({skitterling:'swarmer',warden:'brute'})[k]||k),BO={bloomhost:'queen',axiarchs:'sovereign',lastfist:'titan'}[f];
   const st=GA.scene;window.RS=0;window.RE=0;let u0=0;const um=st.updateMatrixWorld;st.updateMatrixWorld=function(a){u0=NOW();um.call(this,a)};st.onBeforeRender=()=>{RS=u0};st.onAfterRender=()=>{RE=NOW()};
   let acc=0;window.pump=()=>{INP=1;const r=pump1();INP=0;return r};window.INP=0;const pump1=()=>{VT.t+=1000/60;const P=GA.P;P.hp=1e6;GA.L.ammo[GA.L.slots[1]]=99;if((acc+=1)%3===0){
     GA.W.q.length=0;if(GA.E.length+GA.WP.length<CAP){const s=GA.spotL();const e=GA.makeEnemy(POOL[Math.random()*POOL.length|0],s[0],s[1],s[2]);if(e.lf)e.st='new'}
     if(!GA.bossNow()){const s=GA.podSpot(true),e=GA.makeEnemy(BO,s[0],s[1],s[2]);if(e.lf)e.st='adv'}const B=GA.bossNow();if(B&&B.hp)B.hp=Math.max(300,Math.min(B.hp,B.T.hp*.45));
     let best=null,bd=60;for(const e of GA.E){if(e.rise<1||e.bur)continue;const d=Math.hypot(e.x-P.x,e.z-P.z,e.y-P.y);if(d<bd&&GA.losTo(e)){bd=d;best=e}}
     if(best){P.yaw=Math.atan2(P.x-best.x,P.z-best.z);P.pitch=Math.atan2(best.y+best.T.size-P.y-1.6,Math.hypot(best.x-P.x,best.z-P.z))}else P.yaw+=.02;GA.firing=!!best&&(acc%90<45)}
    const t0=NOW();const cb=VT.cb;VT.cb=null;cb(VT.t);return [NOW()-t0,RE-RS,GA.rinfo().calls,GA.E.length]};
   for(let i=0;i<480;i++){pump();if(i%8===0)await wait()}},[m,f]);
  if(cdp){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});await cdp.send('Profiler.start')}
  const r=await page.evaluate(async N=>{const A=[],TR=[];for(let i=0;i<N;i++){A.push(pump());if(i%40===39){let q=0;for(const e of GA.E)q+=e.x*3+e.z*7+e.hp;TR.push(q.toFixed(4))}await new Promise(r=>RAF(r))}let h=0;const mix=v=>{h=Math.imul(h^Math.round(v*1000),16777619)>>>0};for(const e of GA.E)mix(e.x),mix(e.y),mix(e.z),mix(e.hp),mix(e.sh||0);mix(GA.P.kills);
   const q=(i,p)=>{const a=A.map(x=>x[i]).sort((x,y)=>x-y);return a[Math.floor(a.length*p)]},av=i=>A.reduce((s,x)=>s+x[i],0)/A.length;return {ms:+av(0).toFixed(2),p50:+q(0,.5).toFixed(2),p95:+q(0,.95).toFixed(2),logic:+(av(0)-av(1)).toFixed(2),draw:+av(1).toFixed(2),calls:Math.round(av(2)),callsMax:q(2,1-1e-9),enemies:+av(3).toFixed(1),kills:GA.P.kills,state:GA.state,hash:h,trace:TR}},N);
  console.log(m.padEnd(9),f.padEnd(10),JSON.stringify(process.env.SAME?r:{...r,trace:undefined}),errs.length?errs.slice(0,2):'');rows.push(r);
  if(cdp){const {profile}=await cdp.send('Profiler.stop');const self={},tot={},by=new Map(profile.nodes.map(n=>[n.id,n])),par={};profile.nodes.forEach(n=>(n.children||[]).forEach(c=>par[c]=n.id));const dt=profile.timeDeltas;let all=0;profile.samples.forEach((id,i)=>{const d=dt[i]/1000;let n=by.get(id);const k=n.callFrame.functionName+':'+n.callFrame.lineNumber;if(/idle|program/.test(k))return;all+=d;self[k]=(self[k]||0)+d;const seen=new Set();for(let x=id;x!=null;x=par[x]){const c=by.get(x).callFrame,kk=c.functionName+':'+c.lineNumber;if(!seen.has(kk)){seen.add(kk);tot[kk]=(tot[kk]||0)+d}}});
   const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>k+' '+(v/N).toFixed(3)).join('  ');console.log(' self/frame:',top(self,22));console.log(' total/frame:',top(tot,60))}
  await ctx.close()}
 await br.close();K.close()})();
