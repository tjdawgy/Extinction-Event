// (GA v0.9.2) sprint and crouch screenshots into ../screenshots: node dev/moveshots.js
// buttons-667x375.png and buttons-844x390.png: every touch button showing (Zoom and Take forced on, a held stick) on Scorched Outpost;
// sprint.png: a sprint (the stick at its edge with the gold ring, the gun lowered, the view 5 degrees wider);
// crouch-cover-stand.png / crouch-cover.png: the same spot behind a low wall on Arcology with a Marine across it, standing and crouched.
const K=require('./kit');const OUT=require('path').join(__dirname,'..','screenshots');const fs=require('fs');
const src=fs.readFileSync(__dirname+'/movetest.js','utf8');const COVQ=eval(src.match(/const COVQ=(`[\s\S]*?`);/)[1]),RUNQ=eval(src.match(/const RUNQ=(`[\s\S]*?`);/)[1]);
(async()=>{const br=await K.chromium.launch();const errs=[];
 for(const [w,h] of [[667,375],[844,390]]){const {page,ctx,errs:e}=await K.open(br,{w,h});await K.deploy(page,'outpost','lastfist');await page.evaluate(RUNQ);
  await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);GA.W.q.length=0;pin(runSpot());GA.L.slots[1]='longshot';GA.L.ammo.longshot=5;GA.L.cur=1;GA.showModel();
   document.getElementById('zoom').style.display='grid';const t=document.getElementById('take');t.textContent='Take Grenade Launcher';t.style.display='flex';GA.freeze(1)});
  const cdp=await ctx.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:130,y:h-130,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:130,y:h-160,id:1}]});await page.waitForTimeout(300);
  await page.screenshot({path:`${OUT}/buttons-${w}x${h}.png`});errs.push(...e);await ctx.close()}
 {const {page,ctx,errs:e}=await K.open(br,{w:844,h:390});await K.deploy(page,'outpost','lastfist');await page.evaluate(RUNQ);await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);GA.W.q.length=0;pin(runSpot())});
  const cdp=await ctx.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:150,y:260,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:150,y:205,id:1}]});await page.waitForFunction(()=>GA.SPR.on&&GA.SPR.k>=1);await page.waitForTimeout(200);
  await page.screenshot({path:`${OUT}/sprint.png`});errs.push(...e);await ctx.close()}
 {const {page,ctx,errs:e}=await K.open(br,{w:844,h:390});await K.deploy(page,'arcology','lastfist');await page.evaluate(COVQ);
  const s=await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);GA.W.q.length=0;const s=findCover(3,[12,14,10])[1];const m=GA.makeEnemy('marine',s.mx,s.mz,s.mh);m.hp=1e6;window._m=m;window._s=s;return s});
  for(const [cr,name] of [[0,'crouch-cover-stand'],[1,'crouch-cover']]){await page.evaluate(cr=>{const s=_s;GA.freeze(0);GA.setCrouch(cr);
    for(let i=0;i<30;i++){Object.assign(_m,{x:s.mx,z:s.mz,y:s.mh,st:'cov',cr:0,crT:0,gx:s.mx,gz:s.mz,gy:s.mh,stT:9});Object.assign(GA.P,{x:s.px,z:s.pz,y:s.h,vy:0,hp:100,yaw:Math.atan2(s.px-s.mx,s.pz-s.mz),pitch:cr?.32:0});GA.step(1,1/30)}GA.freeze(1)},cr);
   await page.waitForTimeout(300);await page.screenshot({path:`${OUT}/${name}.png`})}
  errs.push(...e);await ctx.close()}
 console.log('errors',errs);await br.close();K.close()})();
