// (GA v0.8.4) screenshots of guns: node dev/gunshots.js outdir gun[,gun] ; plus scope, arc chain, flare outline through a wall (Arcology)
const K=require('./kit');const out=process.argv[2],guns=(process.argv[3]||'').split(',').filter(Boolean),extra=(process.argv[4]||'scope,arc,flare').split(',');
(async()=>{const br=await K.chromium.launch();
 {const {page,errs}=await K.open(br);await K.deploy(page,'outpost','bloomhost');
  const setGun=g=>page.evaluate(g=>{const G=GA.GUNS[g];GA.L.slots[G.slot]=g;GA.L.ammo[g]=G.mag;GA.L.cur=G.slot;GA.L.swapT=0;GA.P.rel=0;GA.P.fcd=0;GA.P.hp=1e6;GA.showModel()},g);
  await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,pitch:-.05})});
  for(const g of guns){await setGun(g);await page.evaluate(()=>{GA.freeze(0);GA.step(5);GA.freeze(1)});await page.waitForTimeout(250);await page.screenshot({path:`${out}/gun-${g}.png`})}
  if(extra.includes('scope')){await setGun('longshot');await page.evaluate(()=>{GA.freeze(0);const e=GA.makeEnemy('brute',-31,-2,0);e.rise=1;GA.step(5);e.x=-31;e.z=-2;GA.P.yaw=Math.atan2(32-31,18+2);GA.P.pitch=Math.atan2(1-1.6,20);GA.toggleZoom();GA.step(2);GA.freeze(1)});await page.waitForTimeout(250);await page.screenshot({path:`${out}/gun-longshot-scope.png`});await page.evaluate(()=>{GA.zoomSet(0);GA.E.slice().forEach(GA.drop)})}
  if(extra.includes('arc')){await setGun('arc');await page.evaluate(()=>{GA.freeze(0);Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,pitch:-.12});const es=[[-32,11],[-29,8],[-34,5.5],[-31,2.5]].map(([x,z])=>{const e=GA.makeEnemy('swarmer',x,z,0);e.rise=1;e.hp=1e5;return e});GA.step(3);es.forEach((e,i)=>{e.x=[-32,-29,-34,-31][i];e.z=[11,8,5.5,2.5][i]});GA.step(1);GA.fire();GA.freeze(1)});await page.waitForTimeout(200);await page.screenshot({path:`${out}/gun-arc-chain.png`});await page.evaluate(()=>{GA.freeze(0);GA.E.slice().forEach(GA.drop)})}
  console.log(errs);await page.context().close()}
 if(extra.includes('flare')){const {page,errs}=await K.open(br);await K.deploy(page,'arcology','bloomhost');
  const r=await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);const G=GA.GUNS.flare;GA.L.slots[0]='flare';GA.L.ammo.flare=4;GA.L.cur=0;GA.L.swapT=0;GA.showModel();GA.P.hp=1e6;
   // a spot facing a wall 4-7 m ahead with the same floor 2.5-5 m behind it
   const T=GA.THREE,rc=new T.Raycaster();for(let k=0;k<4000;k++){const x=(Math.random()-.5)*90,z=(Math.random()-.5)*90,y=[0,5][k%2];const f=GA.floorL(x,z,y+.5);if(Math.abs(f-y)>.05||GA.solidAt(x,y+1,z))continue;const yaw=Math.random()*6.28,dx=-Math.sin(yaw),dz=-Math.cos(yaw);
    rc.set(new T.Vector3(x,y+1.6,z),new T.Vector3(dx,0,dz));rc.far=8;const h=rc.intersectObjects(GA.map.ob,false)[0];if(!h||h.distance<4||h.distance>7)continue;let ok=true;for(const yy of [.4,1.2,2.2,2.9])if(!GA.solidAt(x+dx*(h.distance+.05),y+yy,z+dz*(h.distance+.05)))ok=false;if(!ok)continue;
    const bx=x+dx*(h.distance+3.5),bz=z+dz*(h.distance+3.5);if(Math.abs(GA.floorL(bx,bz,y+.5)-y)>.05||GA.solidAt(bx,y+1,bz))continue;
    Object.assign(GA.P,{x,z,y,yaw,pitch:-.03});const e=GA.makeEnemy('brute',x+dx*2.5,z+dz*2.5,y),e2=GA.makeEnemy('swarmer',x+dx*2.5+1.5,z+dz*2.5,y);[e,e2].forEach(q=>{q.rise=1;q.hp=1e5});GA.step(3);e.x=x+dx*2.5;e.z=z+dz*2.5;e2.x=e.x+1.5;e2.z=e.z;GA.step(1);GA.P.pitch=Math.atan2(1-1.6,2.5);GA.step(1);GA.fire();
    const m=[!!e.mk,!!e2.mk];e.x=bx;e.z=bz;e2.x=bx+1.2;e2.z=bz+.8;GA.P.pitch=-.03;GA.step(2);GA.freeze(1);return {x,z,y,yaw,m,wall:h.distance}}return null});
  await page.waitForTimeout(300);await page.screenshot({path:`${out}/gun-flare-outline.png`});console.log(JSON.stringify(r),errs);await page.context().close()}
 await br.close();K.close()})();
