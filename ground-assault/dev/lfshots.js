// (GA v0.9.1) Last Fist screenshots into ../screenshots: each soldier type, a drop pod landing, a grenade marker, a Sniper's
// laser, the Titan with its boss bar, and the enemy picker at 667 x 375. node dev/lfshots.js
const K=require('./kit');const OUT=require('path').join(__dirname,'..','screenshots');
(async()=>{const br=await K.chromium.launch();const errs=[];
 {const {page,ctx,errs:e}=await K.open(br,{w:667,h:375});await page.evaluate(()=>document.querySelector('#pFoe button[data-v=lastfist]').click());await page.waitForTimeout(300);
  await page.screenshot({path:OUT+'/lastfist-picker.png'});errs.push(...e);await ctx.close()}
 const {page,errs:e}=await K.open(br);await K.deploy(page,'outpost','lastfist');errs.push(...e);
 const setup=async(fn,arg,step)=>{await page.evaluate(([fs,arg,step])=>{GA.hold(1);GA.freeze(0);GA.E.slice().forEach(GA.drop);GA.LG.forEach(g=>{GA.scene.remove(g.m);GA.scene.remove(g.mk.g)});GA.WP.forEach(w=>{GA.scene.remove(w.g);if(w.pm)GA.scene.remove(w.pm)});GA.PODS.forEach(p=>GA.scene.remove(p.g));GA.PODS.length=0;GA.WP.length=0;GA.LG.length=0;
   const P=GA.P;Object.assign(P,{x:0,z:-30,y:0,vy:0,yaw:Math.PI,pitch:-.02,hp:100});window._s=(new Function('arg',fs))(arg);
   for(let i=0;i<Math.round(step/(1/30));i++){Object.assign(P,{x:0,z:-30,y:0,vy:0,hp:100});GA.step(1,1/30);if(window._s&&window._s.stop&&window._s.stop())break}
   GA.freeze(1);Object.assign(P,{x:0,z:-30,y:0});GA.cam.position.set(0,1.6,-30);GA.cam.rotation.set(window._s&&window._s.pitch||-.02,Math.PI,0)},[fn.toString().replace(/^[^{]*{|}$/g,''),arg,step]);await page.waitForTimeout(350)};
 const put=`const e=GA.makeEnemy(arg.t,arg.x,arg.z,0);GA.E.push(e);e.st=arg.st||'new';e.born=-99;return e;`;
 // each soldier, 7-10 m in front of you, in its own pose
 for(const [t,z,ex] of [['marine',-23],['heavy',-22],['medic',-23],['sniper',-23]]){
  await setup(function(){const m=GA.makeEnemy(arg.t,0.6,arg.z,0);GA.E.push(m);m.st='new';m.born=-99;
   if(arg.t==='medic'){const h=GA.makeEnemy('marine',-1.6,arg.z-2.5,0);h.hp=20;h.st='cov';h.gx=-1.6;h.gz=arg.z-2.5;h.gy=0;h.born=-99;GA.E.push(h)}
   let n=0;if(arg.t==='sniper'){m.st='wait';m.atP=1;m.cd=99}return {stop:()=>arg.t==='marine'?m.mf>0:arg.t==='heavy'?m.mf>0&&m.bn>0:arg.t==='medic'?m.healing:++n>8}},{t,z},4);
  await page.screenshot({path:`${OUT}/lastfist-${t}.png`})}
 // the Sniper's laser from 30 m
 await setup(function(){const s=GA.makeEnemy('sniper',-4,-15,0);GA.E.push(s);s.st='wait';s.atP=1;s.born=-99;s.cd=0;return {stop:()=>s.st==='aim'&&s.aim<1}},{},6);
 await page.screenshot({path:OUT+'/lastfist-sniper-laser.png'});
 // a grenade in the air and its marker round you
 await setup(function(){const m=GA.makeEnemy('marine',2,-20,0);GA.E.push(m);m.born=-99;let n=0;return {pitch:-.5,stop:()=>{if(++n===3)GA.lfThrow(m);return GA.LG.length&&GA.LG[0].t>.55}}},{},3);
 await page.screenshot({path:OUT+'/lastfist-grenade.png'});
 // a pod falling onto its marker, then landed
 await setup(function(){GA.startPod(['marine','marine']);const w=GA.WP[GA.WP.length-1];w.x=1;w.z=-17;w.y=0;w.g.position.set(1,.05,-17);return {pitch:.32,stop:()=>w.fell&&w.t<.1}},{},5);
 await page.screenshot({path:OUT+'/lastfist-pod.png'});
 // the Titan, 18 m away, with the boss bar
 await setup(function(){const t=GA.makeEnemy('titan',1,-20,0);GA.E.push(t);t.st='adv';t.born=-99;t.cd=9;return {pitch:.25}},{},.3);
 await page.screenshot({path:OUT+'/lastfist-titan.png'});
 console.log(JSON.stringify({errs}));await br.close();K.close()})();
