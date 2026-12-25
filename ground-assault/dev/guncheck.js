// (GA v0.8.4) the new guns' behaviour, headless 844x390 touch: node dev/guncheck.js
// Longshot zoom (button, fov, scope, movement lock, fine aim, aim scaled to zoom, leaving zoom, head doubling), Shredder spin-up and
// half walk speed, Breacher dropping a Bastion barrier and knocking Skitterlings back, Arc Caster chains and the shield stop, Flare Pistol
// marks, no jumping while Fire is held for every gun, taking a crate of each new gun
const K=require('./kit');
(async()=>{const br=await K.chromium.launch();const R={};
 const {page,errs}=await K.open(br);await K.deploy(page,'outpost','axiarchs');const cdp=await page.context().newCDPSession(page);
 const touch=async(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],i)=>({x,y,id:i}))});
 const drag=async(x,y,dx,dy)=>{await touch('touchStart',[[x,y]]);for(let k=1;k<=5;k++)await touch('touchMove',[[x+dx*k/5,y+dy*k/5]]);await touch('touchEnd',[])};
 const setGun=g=>page.evaluate(g=>{const G=GA.GUNS[g];GA.L.slots[G.slot]=g;GA.L.ammo[g]=G.mag;GA.L.cur=G.slot;GA.L.swapT=0;GA.P.rel=0;GA.P.fcd=0;GA.P.hp=1e6;GA.showModel()},g);
 await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,pitch:0})});
 // Longshot
 await setGun('longshot');await page.waitForTimeout(100);
 const zb=await page.evaluate(()=>{const r=document.getElementById('zoom').getBoundingClientRect(),f=document.getElementById('fire').getBoundingClientRect();return {vis:getComputedStyle(document.getElementById('zoom')).display,x:r.x+r.width/2,y:r.y+r.height/2,top:r.top,fireGap:Math.round(f.left-r.right)}});
 await touch('touchStart',[[zb.x,zb.y]]);await touch('touchEnd',[]);await page.waitForTimeout(50);
 R.zoom=await page.evaluate(()=>({on:GA.ZM.on,fov:+GA.fov.toFixed(1),scope:getComputedStyle(document.getElementById('scope')).display,gun:'hidden'}));R.zoom.button=zb;
 // movement locked
 R.zoom.moved=await page.evaluate(()=>{const x=GA.P.x,z=GA.P.z;GA.move(0,-1);GA.step(30);GA.move(0,0);return +Math.hypot(GA.P.x-x,GA.P.z-z).toFixed(3)});
 // aim: right side drag 100 px zoomed vs unzoomed; left thumb drag zoomed
 const yawD=async(x)=>{const y0=await page.evaluate(()=>GA.P.yaw);await drag(x,200,100,0);return await page.evaluate(y0=>GA.P.yaw-y0,y0)};
 R.zoom.rightZoomed=+(await yawD(650)).toFixed(4);R.zoom.leftZoomed=+(await yawD(120)).toFixed(4);
 await touch('touchStart',[[zb.x,zb.y]]);await touch('touchEnd',[]);await page.waitForTimeout(50);R.zoom.offAfterTap=await page.evaluate(()=>GA.ZM.on);
 R.zoom.rightNormal=+(await yawD(650)).toFixed(4);
 R.zoom.ratio=+(R.zoom.rightZoomed/R.zoom.rightNormal).toFixed(3);R.zoom.fineRatio=+(R.zoom.leftZoomed/R.zoom.rightZoomed).toFixed(3);
 R.zoom.leaves=await page.evaluate(()=>{const o={};GA.toggleZoom();GA.L.ammo.longshot=2;GA.P.fcd=0;const rl=()=>{};document.getElementById('reload');
  // reload leaves
  const ev=new KeyboardEvent('keydown',{code:'KeyR'});dispatchEvent(ev);o.reload=GA.ZM.on;GA.P.rel=0;GA.L.ammo.longshot=5;GA.toggleZoom();o.on2=GA.ZM.on;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ'}));o.swap=GA.ZM.on;GA.step(20);return o});
 // head vs body, zoomed, on a Chitin Warden (Bloomhost type works for either faction here)
 await setGun('longshot');
 R.head=await page.evaluate(()=>{const out={};for(const part of ['head','body']){let tot=0;for(let i=0;i<6;i++){Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,pitch:0,fcd:0,rel:0});const e=GA.makeEnemy('warden',-32,6,0);e.rise=1;GA.step(1);e.x=-32;e.z=6;e.g.position.set(-32,0,6);e.g.rotation.y=0;e.hp=1e5;GA.scene.updateMatrixWorld();
   const box=new GA.THREE.Box3();e.hits.forEach(h=>box.expandByObject(h));const yy=part==='head'?box.max.y-(box.max.y-box.min.y)*.12:box.min.y+(box.max.y-box.min.y)*.4;
   GA.toggleZoom();const pit=Math.atan2(yy-1.6,12);GA.P.pitch=pit;GA.cam.position.set(-32,1.6,18);GA.cam.rotation.set(pit,0,0);GA.cam.updateMatrixWorld();GA.L.ammo.longshot=5;GA.fire();tot+=1e5-e.hp;GA.zoomSet(0);GA.drop(e)}out[part]=tot/6}return out});
 // Shredder: spin-up and slow walk
 await setGun('shredder');
 R.shred=await page.evaluate(()=>{const o={};Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,pitch:0});GA.firing=true;const a0=GA.L.ammo.shredder;GA.step(12,1/30);o.ammoAt04=a0-GA.L.ammo.shredder;GA.step(9,1/30);o.ammoAt07=a0-GA.L.ammo.shredder;
  let z=GA.P.z;GA.move(0,-1);GA.step(30,1/30);o.walkFiring=+(z-GA.P.z).toFixed(2);o.spreadHold=+GA.SP.hold.toFixed(2);GA.firing=false;GA.step(30,1/30);z=GA.P.z;GA.step(30,1/30);o.walkIdle=+(z-GA.P.z).toFixed(2);GA.move(0,0);return o});
 // Breacher on a Bastion facing you: barrier down, then the rifle reaches it; and Skitterlings knocked back
 await setGun('breacher');
 R.breach=await page.evaluate(()=>{const o={};Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,pitch:0,fcd:0,hp:100});const e=GA.makeEnemy('bastion',-32,8,0);e.rise=1;GA.step(1);e.x=-32;e.z=8;e.face=0;e.g.position.set(-32,0,8);e.g.rotation.y=0;e.g.scale.setScalar(1);GA.scene.updateMatrixWorld();
  GA.cam.position.set(-32,1.6,18);const pit=Math.atan2(1.1-1.6,10);GA.P.pitch=pit;GA.cam.rotation.set(pit,0,0);GA.cam.updateMatrixWorld();o.barBefore=GA.barOn(e);GA.fire();for(let k=0;k<40&&GA.RK.length;k++){e.x=-32;e.z=8;GA.step(1)}o.barAfter=GA.barOn(e);o.barT=+(e.barT||0).toFixed(2);o.bastionHp=+(e.hp+(e.sh||0)).toFixed(0);
  GA.step(150);o.barBack=GA.barOn(e);GA.drop(e);
  const sw=[];for(const dx of [-1.5,1.5]){const s=GA.makeEnemy('skitterling',-32+dx,9,0);s.rise=1;sw.push(s)}GA.step(1);sw.forEach((s,i)=>{s.x=-32+[-1.5,1.5][i];s.z=9;s.hp=1e5});const x0=sw.map(s=>[s.x,s.z]);GA.P.fcd=0;GA.L.ammo.breacher=2;GA.cam.rotation.set(Math.atan2(.4-1.6,9),0,0);GA.cam.updateMatrixWorld();GA.fire();for(let k=0;k<40&&GA.RK.length;k++){sw.forEach((s,i)=>{s.x=x0[i][0];s.z=x0[i][1]});GA.step(1)}
  o.knock=sw.map((s,i)=>+Math.hypot(s.x-x0[i][0],s.z-x0[i][1]).toFixed(2));sw.forEach(GA.drop);
  // self damage: a rocket into the ground 2 m ahead
  GA.P.hp=100;GA.P.fcd=0;GA.L.ammo.breacher=2;GA.cam.rotation.set(-.7,0,0);GA.P.pitch=-.7;GA.cam.updateMatrixWorld();GA.fire();for(let k=0;k<40&&GA.RK.length;k++){GA.step(1)}o.selfDmg=+(100-GA.P.hp).toFixed(1);GA.P.hp=100;GA.P.pitch=0;return o});
 // Arc Caster: four Shardlings in a line 4 m apart, and the shield stop
 await setGun('arc');
 R.arc=await page.evaluate(()=>{const o={};Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,pitch:0,fcd:0});const es=[];for(let k=0;k<5;k++){const e=GA.makeEnemy('shardling',-32+(k%2)*1.5,12-k*4,0);e.rise=1;es.push(e)}GA.step(1);
  es.forEach((e,k)=>{e.x=-32+(k%2)*1.5;e.z=12-k*4;e.g.position.set(e.x,e.y,e.z);e.g.scale.setScalar(1);e.hp=1e5;e.sh=e.shMax});GA.scene.updateMatrixWorld();GA.cam.position.set(-32,1.6,18);GA.cam.rotation.set(Math.atan2(.55-1.6,6),0,0);GA.cam.updateMatrixWorld();
  GA.LS.arcN=0;GA.fire();o.hit=es.map(e=>Math.round(1e5+e.shMax-e.hp-e.sh));o.chain=GA.LS.arcN;
  // shields: hit ones stay down 3 s longer than an unhit one hit by a rifle
  const t0=GA.t;es.forEach(e=>{e.sh=0});es[4].shT=0;const sh=[];for(let k=0;k<7;k++){es.forEach(e=>{e.x=-32+(es.indexOf(e)%2)*1.5;e.z=12-es.indexOf(e)*4});GA.step(30);sh.push([k+1,+es[0].sh.toFixed(1),+es[4].sh.toFixed(1)].join('/'))}o.shields=sh.join(' ');es.forEach(GA.drop);return o});
 // Flare: marks
 await setGun('flare');
 R.flare=await page.evaluate(()=>{const o={};Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,pitch:0,fcd:0});const es=[];for(const [dx,dz] of [[0,0],[2,1],[-5,0]]){const e=GA.makeEnemy('skitterling',-32+dx,8+dz,0);e.rise=1;es.push(e)}GA.step(1);es.forEach((e,k)=>{e.x=-32+[0,2,-5][k];e.z=8+[0,1,0][k];e.g.position.set(e.x,e.y,e.z);e.hp=1e5});GA.scene.updateMatrixWorld();
  GA.cam.position.set(-32,1.6,18);GA.cam.rotation.set(Math.atan2(.55-1.6,10),0,0);GA.cam.updateMatrixWorld();GA.fire();o.marked=es.map(e=>!!e.mk);o.dmg=+(1e5-es[0].hp).toFixed(0);GA.step(90);o.burn3s=+(1e5-es[0].hp).toFixed(1);GA.step(180);o.after9s=es.map(e=>!!e.mk);es.forEach(GA.drop);return o});
 // no jumping while Fire is held, every gun
 R.jump=await page.evaluate(()=>{const o={state:GA.state};GA.P.hp=1e6;for(const g of Object.keys(GA.GUNS)){const G=GA.GUNS[g];GA.L.slots[G.slot]=g;GA.L.cur=G.slot;GA.L.ammo[g]=G.mag;GA.showModel();Object.assign(GA.P,{y:0,vy:0,ground:true,jumps:0});GA.firing=true;GA.step(2);o[g]=GA.jump()?'JUMPED':'no jump';GA.firing=false;GA.step(10)}return o});
 // crates of the new guns
 R.crates=await page.evaluate(()=>{const o={state:GA.state};GA.P.hp=1e6;GA.E.slice().forEach(GA.drop);for(const g of ['longshot','shredder','breacher','arc','flare']){GA.L.slots=['pistol','rifle'];GA.spawnCrates(2);GA.step(90);const c=GA.CRS.find(c=>c.st==='ground');if(!c){o[g]='no crate, state '+GA.state+' '+GA.CRS.map(c=>c.st);continue}c.id=g;Object.assign(GA.P,{x:c.x,z:c.z,y:c.y});GA.step(1);GA.takeCrate();GA.step(20);o[g]=GA.L.slots.join('+')}return o});
 console.log(JSON.stringify(R,null,1),errs);await br.close();K.close()})();
