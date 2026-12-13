// (GA v0.9.2) sprint and crouch: node dev/movetest.js [parts]   parts: any of touch,desk,cover (default all)
// touch: real touch events (CDP) at 844x390 on Scorched Outpost: the stick's edge starts a sprint after about 0.15 s, its speed
//   against walking at full push, easing back ends it, Fire ends it and fires after the 0.2 s raise (held and tapped), Zoom ends it,
//   Reload works during it, a jump keeps it; the Crouch button: eye height, speed, Jump stands you up first, recoil.
// desk: the same on desktop keys (Shift, C, Ctrl, Space).
// cover: low cover (about 1.1-1.4 m) found on Scorched Outpost and Arcology; a Marine and a Sniper held 12-30 m away on the far
//   side: they see and hit you standing, not crouched; the Sniper's lock breaks when you crouch; a Marine's grenade still comes
//   when you stay behind the same cover.
const K=require('./kit');const parts=(process.argv[2]||'touch,desk,cover').split(',');
const r2=v=>Math.round(v*100)/100;
// a spot with a clear, flat run straight ahead (the player is put back on it every 0.25 s, so a run never leaves it)
const RUNQ=`window.runSpot=function(){const M=GA.map,sx=M.start[0],sz=M.start[1],sy=M.start[2];
 for(let rad=0;rad<40;rad+=2)for(let a=0;a<16;a++){const x=sx+Math.cos(a)*rad,z=sz+Math.sin(a)*rad,y=GA.floorL(x,z,sy+.3);
  for(let k=0;k<8;k++){const yaw=k*Math.PI/4,dx=-Math.sin(yaw),dz=-Math.cos(yaw);let ok=true;
   for(let t=-1;t<=6&&ok;t+=.5){const px=x+dx*t,pz=z+dz*t;if(Math.abs(GA.floorL(px,pz,y+.3)-y)>.02)ok=false;for(const h of [.3,1,1.9])if(GA.solidAt(px,y+h,pz))ok=false;
    for(const s of [-1,1])if(GA.solidAt(px-dz*s,y+1,pz+dx*s))ok=false}
   if(ok)return {x,z,y,yaw}}}return null};
window.pin=function(s){clearInterval(window._pin);window._pin=setInterval(()=>{if(!window._free)Object.assign(GA.P,{x:s.x,z:s.z,y:s.y,vy:Math.min(0,GA.P.vy),yaw:s.yaw,pitch:0,hp:100})},250);Object.assign(GA.P,{x:s.x,z:s.z,y:s.y,vy:0,yaw:s.yaw,pitch:0})};
window.avgSp=async function(ms){const v=[];const t0=performance.now();while(performance.now()-t0<ms){await new Promise(r=>requestAnimationFrame(r));if(!window._jumpT)v.push(GA.P.sp)}v.sort((a,b)=>a-b);return v[v.length>>1]};
window.until=async function(f,ms){const t0=performance.now();while(performance.now()-t0<ms){if(f())return (performance.now()-t0)/1000;await new Promise(r=>requestAnimationFrame(r))}return null};`;
async function touchPart(br,R){const {page,errs,ctx}=await K.open(br,{w:844,h:390});await K.deploy(page,'outpost','lastfist');await page.evaluate(RUNQ);
 const cdp=await ctx.newCDPSession(page);const pts=new Map();
 const send=async type=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:[...pts].map(([id,[x,y]])=>({x,y,id}))});
 const down=async(id,x,y)=>{pts.set(id,[x,y]);await send('touchStart')},move=async(id,x,y)=>{pts.set(id,[x,y]);await send('touchMove')},up=async id=>{const [x,y]=pts.get(id);pts.delete(id);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[{x,y,id}]})}; // touchEnd lists the point let go
 const ctr=async id=>page.evaluate(i=>{const b=document.getElementById(i).getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]},id);
 const tap=async(id,el,hold)=>{const [x,y]=await ctr(el);await down(id,x,y);await page.waitForTimeout(hold||60);await up(id)};
 const wait=ms=>page.waitForTimeout(ms),ev=f=>page.evaluate(f);
 const spot=await ev(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);GA.WP.length=0;GA.W.q.length=0;const s=runSpot();pin(s);return s});R.spot=spot;
 const JX=150,JY=250,O={};
 // walking: the stick at 73% (under the edge), then the edge
 await down(1,JX,JY);await move(1,JX,JY-40);await wait(150);O.walk73={sp:r2(await ev(()=>avgSp(400))),spr:await ev(()=>GA.SPR.on)};
 await move(1,JX,JY-54);O.startAfter=r2(await ev(()=>until(()=>GA.SPR.on,1500)));
 await wait(100);O.sprint={sp:r2(await ev(()=>avgSp(500))),ring:await ev(()=>document.getElementById('joy').classList.contains('spr')),fov:r2(await ev(()=>GA.fov)),gunLow:r2(await ev(()=>GA.SPR.k))};
 // ease back in: ends it
 await move(1,JX,JY-44);O.easeBack={endAfter:r2(await ev(()=>until(()=>!GA.SPR.on,500)))};await wait(200);O.easeBack.fov=r2(await ev(()=>GA.fov));
 // Fire held while sprinting: ends it; the first shot after the raise
 await move(1,JX,JY-54);await ev(()=>until(()=>GA.SPR.on,1500));await wait(150);
 await ev(()=>{GA.L.ammo.rifle=30;window._a0=30});
 {const [fx,fy]=await ctr('fire');const p=ev(()=>{const t0=performance.now();return until(()=>!GA.SPR.on,1000).then(e=>until(()=>GA.L.ammo.rifle<30,1500).then(s=>({end:e,shot:s+e})))});await down(2,fx,fy);const r=await p;O.fireHeld={sprintEnded:r2(r.end),firstShot:r2(r.shot)}}
 await wait(300);O.fireHeld.shots=await ev(()=>30-GA.L.ammo.rifle);
 // still at the edge after Fire: no new sprint until the stick eases back in; that gives walking at full push
 await up(2);await wait(300);O.dbg=await ev(()=>({st:GA.state,joy:document.getElementById('joy').style.display,fire:document.getElementById('fire').className,sp:GA.P.sp,jr:GA.jr}));O.latched={spr:await ev(()=>GA.SPR.on),fullWalkSp:r2(await ev(()=>avgSp(400)))};
 O.ratio=r2(O.sprint.sp/O.latched.fullWalkSp);
 // a short tap on Fire: the shot still comes after the raise
 await move(1,JX,JY-40);await wait(100);await move(1,JX,JY-54);await ev(()=>until(()=>GA.SPR.on,1500));await wait(100);await ev(()=>{GA.L.ammo.rifle=30;GA.P.fcd=0});
 {const [fx,fy]=await ctr('fire');const p=ev(()=>until(()=>GA.L.ammo.rifle<30,1500));await down(2,fx,fy);await wait(50);await up(2);O.fireTap={shotAfter:r2(await p),shots:await ev(()=>30-GA.L.ammo.rifle)}}
 // Reload during a sprint
 await move(1,JX,JY-40);await wait(100);await move(1,JX,JY-54);await ev(()=>until(()=>GA.SPR.on,1500));await ev(()=>{GA.L.ammo.rifle=5});
 await tap(2,'reload');await wait(100);O.reload={rel:await ev(()=>GA.P.rel>0),spr:await ev(()=>GA.SPR.on)};await wait(1500);O.reload.after={ammo:await ev(()=>GA.L.ammo.rifle),spr:await ev(()=>GA.SPR.on)};
 // Jump while sprinting: the speed is kept in the air
 await ev(()=>{window._free=1});await tap(2,'jump');await wait(80);O.jump={air:await ev(()=>!GA.P.ground),spr:await ev(()=>GA.SPR.on),airSp:r2(await ev(async()=>{const v=[];while(!GA.P.ground){await new Promise(r=>requestAnimationFrame(r));v.push(GA.P.sp)}v.sort((a,b)=>a-b);return v[v.length>>1]||0}))};
 O.jump.sprAfterLanding=await ev(()=>GA.SPR.on);await ev(()=>{window._free=0;pin(runSpot())});
 // Zoom (the Longshot) ends it
 await ev(()=>{GA.L.slots[1]='longshot';GA.L.ammo.longshot=5;GA.L.cur=1;GA.showModel();GA.L.swapT=0;document.getElementById('zoom').style.display='grid'});
 await move(1,JX,JY-40);await wait(100);await move(1,JX,JY-54);await ev(()=>until(()=>GA.SPR.on,1500));await tap(2,'zoom');await wait(60);O.zoom={zoomed:await ev(()=>GA.ZM.on),spr:await ev(()=>GA.SPR.on)};
 await tap(2,'zoom');await ev(()=>{GA.L.slots[1]='rifle';GA.L.ammo.rifle=30;GA.L.cur=1;GA.showModel()});
 // Crouch while sprinting: crouches, ends the sprint; pushing again (after easing back) stands you up and sprints
 await move(1,JX,JY-40);await wait(100);await move(1,JX,JY-54);await ev(()=>until(()=>GA.SPR.on,1500));await tap(2,'crouch');await wait(100);
 O.crouchFromSprint={cr:await ev(()=>GA.P.cr),spr:await ev(()=>GA.SPR.on)};await wait(300);O.crouchFromSprint.stillLatched=await ev(()=>GA.SPR.on);
 await move(1,JX,JY-40);await wait(100);await move(1,JX,JY-54);O.sprintStandsUp={after:r2(await ev(()=>until(()=>GA.SPR.on,1500))),cr:await ev(()=>GA.P.cr)};
 await up(1);await wait(200);
 // Crouch: eye height, speed (stick at 87%), the button, Jump stands up first
 const C={};await tap(2,'crouch');await wait(300);C.cr=await ev(()=>GA.P.cr);C.eye=r2(await ev(()=>GA.cam.position.y-GA.P.y));C.btnOn=await ev(()=>document.getElementById('crouch').classList.contains('on'));
 await down(1,JX,JY);await move(1,JX,JY-48);await wait(150);C.crouchSp=r2(await ev(()=>avgSp(400)));await up(1);await wait(150);
 await tap(2,'crouch');await wait(300);C.standEye=r2(await ev(()=>GA.cam.position.y-GA.P.y));await down(1,JX,JY);await move(1,JX,JY-48);await wait(150);C.standSp=r2(await ev(()=>avgSp(400)));await up(1);C.speedRatio=r2(C.crouchSp/C.standSp);
 await tap(2,'crouch');await wait(300);await ev(()=>{window._free=1});await tap(2,'jump');await wait(60);C.jump1={cr:await ev(()=>GA.P.cr),vy:r2(await ev(()=>GA.P.vy)),ground:await ev(()=>GA.P.ground)};
 await wait(200);await tap(2,'jump');await wait(60);C.jump2={vy:r2(await ev(()=>GA.P.vy)),air:await ev(()=>!GA.P.ground)};await wait(1200);await ev(()=>{window._free=0});
 // recoil: the rifle's kick standing and crouched
 C.kick=await ev(()=>{const k=[];for(const c of [0,1]){GA.setCrouch(c);GA.P.fcd=0;GA.L.ammo.rifle=30;const p0=GA.P.pitch;GA.fire();k.push([+GA.P.kick.toFixed(2),+(GA.P.pitch-p0).toFixed(4)])}GA.setCrouch(0);return k});
 R.touch={...O,crouch:C,errors:errs.slice(0,5)};await ctx.close()}
async function deskPart(br,R){const {page,errs,ctx}=await K.open(br,{touch:false});await K.deploy(page,'outpost','lastfist');await page.evaluate(RUNQ);
 const ev=f=>page.evaluate(f),wait=ms=>page.waitForTimeout(ms),kb=page.keyboard,D={};
 await ev(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);GA.W.q.length=0;pin(runSpot())});
 await kb.down('w');await wait(200);D.walkSp=r2(await ev(()=>avgSp(400)));await kb.down('Shift');D.startAfter=r2(await ev(()=>until(()=>GA.SPR.on,1000)));
 D.sprintSp=r2(await ev(()=>avgSp(400)));D.ratio=r2(D.sprintSp/D.walkSp);await kb.up('Shift');await wait(60);D.shiftUpEnds=!(await ev(()=>GA.SPR.on));await kb.up('w');
 await kb.press('c');await wait(250);D.cKey={cr:await ev(()=>GA.P.cr),eye:r2(await ev(()=>GA.cam.position.y-GA.P.y))};await kb.press('c');await wait(100);D.cKeyOff=await ev(()=>GA.P.cr);
 await kb.press('Control');await wait(100);D.ctrl=await ev(()=>GA.P.cr);await ev(()=>{window._free=1});await kb.press('Space');await wait(60);D.spaceStands={cr:await ev(()=>GA.P.cr),ground:await ev(()=>GA.P.ground)};
 await kb.press('Space');await wait(60);D.spaceJumps=await ev(()=>!GA.P.ground);await wait(1000);
 await kb.press('c');await wait(100);await kb.down('w');await kb.down('Shift');D.shiftStandsUp={spr:r2(await ev(()=>until(()=>GA.SPR.on,1000))),cr:await ev(()=>GA.P.cr)};await kb.up('Shift');await kb.up('w');
 R.desk={...D,errors:errs.slice(0,5)};await ctx.close()}
// low cover: a solid top 1.05-1.35 m above the floor, flat floor on your side; you 0.9 m behind it, the soldier 10-30 m out the other side, on your level or up to 3.5 m below
const COVQ=`window.findCover=function(maxN,dist){const NV=GA.map.NV,out=[],used=[];const F=GA.navFieldL(.6);
 for(let n0=0;n0<NV.n&&out.length<maxN;n0++){const n=(n0*7919)%NV.n;{if(NV.ramp[n])continue;const c=NV.cell[n],x=NV.x0+c%NV.nx+.5,z=NV.z0+(c-c%NV.nx)/NV.nx+.5,h=NV.H[n];
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const wx=x+dx,wz=z+dz;if(!GA.solidAt(wx,h+.8,wz))continue;let top=0;for(let y=.8;y<2;y+=.05)if(GA.solidAt(wx,h+y,wz))top=y;else break;if(top<1.05||top>1.35)continue;
   let th=0;while(th<2&&GA.solidAt(wx+dx*th,h+.8,wz+dz*th))th+=.1;if(th>=2)continue;
   const px=wx-dx*(.9+.25),pz=wz-dz*(.9+.25);if(Math.abs(GA.floorL(px,pz,h+.3)-h)>.05)continue;let ok=true;for(let y=.2;y<2;y+=.2)if(GA.solidAt(px,h+y,pz))ok=false;if(!ok)continue;
   if(used.some(u=>Math.hypot(u[0]-px,u[1]-pz)<12))continue;
   for(const k of dist){const mx=wx+dx*(th+k),mz=wz+dz*(th+k),mh=GA.floorL(mx,mz,h+.3);if(!(mh>h-3.5))continue;let ok2=true;for(let y=.2;y<2;y+=.3)if(GA.solidAt(mx,mh+y,mz))ok2=false;if(!ok2)continue;
    GA.P.x=px;GA.P.z=pz;GA.P.y=h;GA.P.eh=1.6;GA.P.cr=0;if(!GA.lfSees(mx,mh+1.35,mz,.3))continue;out.push({px,pz,h,mx,mz,mh,top:+top.toFixed(2),th:+th.toFixed(1),k});used.push([px,pz]);break}}}}
 return out};`;
async function coverPart(br,R){R.cover={};
 for(const map of ['outpost','arcology']){const {page,errs,ctx}=await K.open(br,{w:844,h:390});await K.deploy(page,map,'lastfist');await page.evaluate(COVQ);
  const res=await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);GA.WP.length=0;GA.W.q.length=0;GA.W.n=6;
   const spots=findCover(3,[12,14,16,18,20,10]),snS=findCover(2,[24,26,28,30,22]),out={spots:spots.length,snSpots:snS.length,marine:[],sniper:[],gren:[]};
   const stand=s=>{GA.setCrouch(0);Object.assign(GA.P,{x:s.px,z:s.pz,y:s.h,vy:0,hp:100,eh:1.6})},crouch=s=>{GA.setCrouch(1);Object.assign(GA.P,{x:s.px,z:s.pz,y:s.h,vy:0,hp:100,eh:1})};
   const run=(e,s,sec,f)=>{let hits=0,seen=0,n=0;const h0=GA.LFS.hits,s0=GA.LFS.shots;for(let i=0;i<sec*30;i++){for(const o of GA.E)if(o!==e)GA.drop(o); /* only this soldier */Object.assign(e,{x:s.mx,z:s.mz,y:s.mh});if(e.st!=='fire'){e.st='adv';e.cvT=GA.t+99}f(s); /* held in the open, never moving to cover: it fires whenever it sees you */GA.step(1,1/30);n++;if(e.see)seen++;if(!GA.E.includes(e))break}return {seen:+(seen/n).toFixed(2),shots:GA.LFS.shots-s0,hits:GA.LFS.hits-h0}};
   // Marines: 12 s standing, then 12 s crouched behind the cover (held in place, so they can't walk round it)
   for(const s of spots){GA.E.slice().forEach(GA.drop);GA.WP.length=0;GA.P.x=s.px;GA.P.z=s.pz;GA.P.y=s.h;const e=GA.makeEnemy('marine',s.mx,s.mz,s.mh);e.hp=1e6;
    const a=run(e,s,12,stand),b=run(e,s,12,crouch),st={staticStand:null,staticCrouch:null};stand(s);st.staticStand=GA.lfSees(s.mx,s.mh+1.35,s.mz,.3);crouch(s);st.staticCrouch=GA.lfSees(s.mx,s.mh+1.35,s.mz,.3)||GA.lfClear(s.mx,s.mh+1.35,s.mz);
    // the grenade: you stay crouched behind the same cover; does one come, and when (from the moment you crouched)?
    GA.drop(e);const e2=GA.makeEnemy('marine',s.mx,s.mz,s.mh);e2.hp=1e6;run(e2,s,2,stand);const g0=GA.LFS.gren;let gt=null;const t0=GA.t;
    for(let i=0;i<30*15&&gt==null;i++){Object.assign(e2,{x:s.mx,z:s.mz,y:s.mh});crouch(s);GA.step(1,1/30);if(GA.LFS.gren>g0)gt=+(GA.t-t0).toFixed(1)}
    let gd=0;if(gt!=null){const h0=GA.P.hp;for(let i=0;i<30*3;i++){Object.assign(e2,{x:s.mx,z:s.mz,y:s.mh});GA.P.hp=Math.max(GA.P.hp,1);crouch(s);const hp=GA.P.hp;GA.P.hp=100;GA.step(1,1/30);gd+=100-GA.P.hp}}
    GA.drop(e2);GA.LG.length=0;out.marine.push({top:s.top,dist:s.k,below:+(s.h-s.mh).toFixed(1),standing:a,crouched:b,...st});out.gren.push({grenadeAfter:gt,blastDmg:+gd.toFixed(0)})}
   // Snipers: standing it locks and fires; crouch in mid-lock: the laser breaks; crouched 10 s: no lock, no hit
   for(const s of snS){GA.E.slice().forEach(GA.drop);stand(s);const e=GA.makeEnemy('sniper',s.mx,s.mz,s.mh);e.hp=1e6;const L0=GA.LFS.laser,H0=GA.LFS.snHits,B0=GA.LFS.snBreak||0;
    let locked=null;for(let i=0;i<30*12&&locked==null;i++){Object.assign(e,{x:s.mx,z:s.mz,y:s.mh});stand(s);GA.step(1,1/30);if(e.st==='aim'&&e.line)locked=i}
    const r={top:s.top,dist:s.k,lockedStanding:locked!=null};if(locked!=null){for(let i=0;i<9;i++){Object.assign(e,{x:s.mx,z:s.mz,y:s.mh});stand(s);GA.step(1,1/30)}
     for(let i=0;i<30*2;i++){Object.assign(e,{x:s.mx,z:s.mz,y:s.mh});crouch(s);GA.step(1,1/30)}r.brokeOnCrouch=(GA.LFS.snBreak||0)>B0;r.hitAfterCrouch=GA.LFS.snHits>H0}
    const L1=GA.LFS.laser,H1=GA.LFS.snHits;for(let i=0;i<30*10;i++){Object.assign(e,{x:s.mx,z:s.mz,y:s.mh});crouch(s);GA.step(1,1/30)}r.crouched10s={locks:GA.LFS.laser-L1,hits:GA.LFS.snHits-H1};
    // and standing again for 10 s: it locks and hits (the check works both ways)
    const H2=GA.LFS.snHits;for(let i=0;i<30*10;i++){Object.assign(e,{x:s.mx,z:s.mz,y:s.mh});stand(s);GA.step(1,1/30)}r.standing10sHits=GA.LFS.snHits-H2;GA.drop(e);out.sniper.push(r)}
   GA.setCrouch(0);return out});
  R.cover[map]={...res,errors:errs.slice(0,5)};await ctx.close()}}
(async()=>{const br=await K.chromium.launch();const R={};
 if(parts.includes('touch'))await touchPart(br,R);if(parts.includes('desk'))await deskPart(br,R);if(parts.includes('cover'))await coverPart(br,R);
 console.log(JSON.stringify(R,null,1));await br.close();K.close()})();
