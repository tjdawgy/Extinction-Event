// GA v0.15: how often meteors (Outpost) and rockfalls (Cliff) fall, and how many near you. node dev/haztest.js [minutes a wave]; GA_ROOT=<folder> tests another build
const {chromium,open,deploy,close}=require('./kit.js');const MIN=+process.argv[2]||10;
(async()=>{const b=await chromium.launch(),bad=[];
 for(const map of ['outpost','cliff']){const {page,errs}=await open(b);await deploy(page,map,'bloomhost');
  for(const n of [6,8,10,14,20]){const r=await page.evaluate(([map,n,MIN])=>{const dt=1/30,seen=new Set(),A=[];GA.H.mets.length=0;Object.assign(GA.H,{mt:3,nearT:-99});GA.W.n=n;GA.W.q=['skitterling'];GA.W.spawnT=1e9;GA.W.brk=1e9;const t0=GA.t;
    if(map==='cliff'){GA.P.x=20;GA.P.z=-36;GA.P.y=6}
    let hit=0;for(let i=0;i<MIN*60/dt;i++){GA.P.hp=100;GA.W.spawnT=1e9;if(i%90===0){GA.P.yaw=Math.random()*6.3;GA.move(0,Math.random()<.7?-1:0)}
     if(map==='cliff'&&(GA.P.y<5||GA.P.z>-27)){GA.P.x=-40+Math.random()*80;GA.P.z=-36;GA.P.y=6;GA.P.vy=0}
     GA.step(1,dt);for(const m of GA.H.mets){if(!seen.has(m)){seen.add(m);A.push({m,t:GA.t,d:Math.hypot(m.x-GA.P.x,m.z-GA.P.z)})}}
     for(const a of A)if(!a.hit&&!GA.H.mets.includes(a.m)){a.hit=GA.t;a.dh=Math.hypot(a.m.x-GA.P.x,a.m.z-GA.P.z)}}
    const near=A.filter(a=>a.d<=6.5),nh=A.filter(a=>a.hit&&a.dh<=8);let gap=1e9;for(let i=1;i<near.length;i++)gap=Math.min(gap,near[i].t-near[i-1].t);
    return {every:(GA.t-t0)/A.length,share:near.length/A.length,perMin:near.length/((GA.t-t0)/60),gap,land:nh.length/((GA.t-t0)/60),n:A.length}},[map,n,MIN]);
   console.log(map,'wave',n,`one every ${r.every.toFixed(1)} s, aimed near you ${(r.share*100).toFixed(0)}% (${r.perMin.toFixed(1)} a minute, least gap ${r.gap===1e9?'-':r.gap.toFixed(1)} s), landing within 8 m ${r.land.toFixed(1)} a minute (${r.n})`);
   if(!process.env.GA_ROOT&&(r.share>.3||r.gap<9.9))bad.push(map+n)}
  if(errs.length)bad.push(errs[0])}
 await b.close();close();console.log(bad.length?'FAIL '+bad:'ok');process.exit(bad.length?1:0)})();
