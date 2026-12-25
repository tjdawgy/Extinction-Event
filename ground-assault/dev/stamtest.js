// GA v0.15.1: sprint stamina: drain, the 1 s pause, refill, the 25% rule, Marathon, the bar; by touch and on desktop. node dev/stamtest.js
const {chromium,open,deploy,close}=require('./kit.js'),OUT=require('path').join(__dirname,'..','screenshots');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(n,ok,x)=>{if(!ok)bad++;console.log((ok?'PASS ':'FAIL ')+n+(x!==undefined?'  '+JSON.stringify(x):''))},near=(a,v,t)=>Math.abs(a-v)<=t;
 for(const touch of [true,false]){const {page,errs}=await open(b,{touch});await deploy(page,'outpost','bloomhost');
  const R=await page.evaluate(touch=>{const {P,SPR,U}=GA,dt=1/60;GA.hold(1);GA.freeze(true);const M=GA.map.start,home=()=>{P.x=M[0];P.z=M[1];P.y=M[2];P.vy=0;P.hp=100};
   const go=on=>{if(touch){GA.joyId=on?1:null;GA.jr=on?1:0;GA.move(0,on?-1:0)}else{dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:'ShiftLeft'}));if(!on)dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))}};
   const until=(f,max)=>{let t=0;while(t<max&&!f()){home();GA.step(1,dt);t+=dt}return +t.toFixed(2)};
   const run=n=>{U.t={marathon:n};Object.assign(SPR,{st:1,out0:0,wt:0,lock:0});go(1);until(()=>SPR.on,1);const drain=until(()=>!SPR.on,30);const r={drain,empty:SPR.st};
    // still pushing: no sprint until 25%
    r.again=until(()=>SPR.on,9);r.at=+SPR.st.toFixed(3);until(()=>!SPR.on,9);go(0);r.pause=until(()=>SPR.st>0,9);r.fill=until(()=>SPR.st>=1,9);return r};
   const out={base:run(0),m1:run(1),m3:run(3),cap:0};U.t={};let k=0;while(GA.takeUp('marathon'))k++;out.cap=k;out.txt=GA.UPS.marathon.t(3);U.t={};
   // stopping early: the pause, then refill from where it was
   go(1);until(()=>SPR.on,1);for(let i=0;i<180;i++){home();GA.step(1,dt)}go(0);GA.step(1,dt);const s=SPR.st;out.half=+s.toFixed(2);out.hp=until(()=>SPR.st>s+.001,5);out.hf=until(()=>SPR.st>=1,9);
   // fleet foot changes the speed, not the time
   U.t={fleet:3};go(1);until(()=>SPR.on,1);out.fleet=until(()=>!SPR.on,30);go(0);U.t={};GA.freeze(false);return out},touch);
  const w=touch?'touch':'desktop';ck(w+' drains in 6 s, then stops',near(R.base.drain,6,.1),R.base);ck(w+' 1 s pause, 25% rule (about 2 s after running dry)',near(R.base.again,2,touch?.25:.1)&&R.base.at>=.245&&R.base.at<.31);
  ck(w+' refill: 1 s pause, 4 s to full',near(R.base.pause,1,.06)&&near(R.base.fill,4,.06));ck(w+' Marathon 9 / 15 s, cap 3',near(R.m1.drain,9,.1)&&near(R.m3.drain,15,.15)&&R.cap===3,[R.m1.drain,R.m3.drain,R.cap,R.txt]);
  ck(w+' stopped half way',near(R.half,.5,.02)&&near(R.hp,1,.06)&&near(R.hf,2,.1),[R.half,R.hp,R.hf]);ck(w+' Fleet Foot: the same 6 s',near(R.fleet,6,.1),R.fleet);ck(w+' no errors',!errs.length,errs.slice(0,3));
  await page.close()}
 // the bar on screen, by real touches
 for(const [w,h] of [[844,390],[667,375]]){const {page,ctx}=await open(b,{w,h,dsf:2});await deploy(page,'outpost','bloomhost');const c=await ctx.newCDPSession(page),T=(type,p)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:p});
  await page.waitForTimeout(300);const full=await page.evaluate(()=>getComputedStyle(document.getElementById('stam')).display);
  await T('touchStart',[{x:120,y:h-90,id:1}]);await T('touchMove',[{x:120,y:h-146,id:1}]);
  await page.evaluate(()=>{const M=GA.map.start;window._p=setInterval(()=>Object.assign(GA.P,{x:M[0],z:M[1],hp:100}),200)});await page.waitForTimeout(2500);if(w===844)await page.screenshot({path:OUT+'/stamina-sprint.png'});
  const mid=await page.evaluate(()=>{const r=document.getElementById('stam').getBoundingClientRect(),j=document.getElementById('joy').getBoundingClientRect(),q=document.getElementById('eqb').getBoundingClientRect(),x=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;return {on:GA.SPR.on,st:GA.SPR.st,h:r.height,in:r.bottom<=innerHeight&&r.top>=0,clear:!x(r,j),eq:x(r,q)}});
  await page.evaluate(()=>{GA.SPR.st=.04});await page.waitForTimeout(700);const dry=await page.evaluate(()=>[document.getElementById('stam').classList.contains('dry'),GA.SPR.on]);if(w===844)await page.screenshot({path:OUT+'/stamina-empty.png'});
  ck(`bar ${w}x${h}: hidden when full, shown beside the ring, red when dry`,full==='none'&&mid.on&&mid.st<.9&&mid.in&&mid.clear&&!mid.eq&&dry[0]&&!dry[1],{full,mid,dry});await page.close()}
 await b.close();close();console.log(bad?'FAILED '+bad:'all pass');process.exit(bad?1:0)})();
