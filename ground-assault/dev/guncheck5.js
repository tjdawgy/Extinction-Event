// (GA v0.8.5) the Ricochet Disc, the Cryo Projector and the Charge Pistol, headless 844x390 touch: node dev/guncheck5.js
const K=require('./kit');
(async()=>{const br=await K.chromium.launch();const R={};
 const setGun=(page,g)=>page.evaluate(g=>{const G=GA.GUNS[g];GA.L.slots[G.slot]=g;GA.L.ammo[g]=G.mag;GA.L.cur=G.slot;GA.L.swapT=0;GA.P.rel=0;GA.P.fcd=0;GA.P.hp=1e6;GA.showModel()},g);
 {const {page,errs}=await K.open(br);await K.deploy(page,'outpost','bloomhost');await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop)});
  // Disc through a line of three Skitterlings in the open: each hit once
  await setGun(page,'disc');
  R.discLine=await page.evaluate(()=>{Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,pitch:0});const es=[12,9,6].map(z=>{const e=GA.makeEnemy('warden',-32,z,0);e.rise=1;return e});GA.step(1);es.forEach((e,i)=>{e.x=-32;e.z=[12,9,6][i];e.hp=1e5});
   GA.P.pitch=Math.atan2(1.0-1.48,10);GA.step(1);GA.fire();for(let k=0;k<60;k++){es.forEach((e,i)=>{e.x=-32;e.z=[12,9,6][i]});GA.step(1)}const r=es.map(e=>1e5-e.hp);es.forEach(GA.drop);return r});
  // Cryo: a Skitterling slows then freezes (~1.5 s), the next rifle hit doubles; a Chitin Warden only slows; a Shardling with shields freezes later
  await setGun(page,'cryo');
  R.cryo=await page.evaluate(()=>{const o={};for(const t of ['skitterling','warden','shardling','bastion']){Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,pitch:-.2,fcd:0});GA.L.ammo.cryo=100;const e=GA.makeEnemy(t,-32,14,0);e.rise=1;e.g.scale.setScalar(1);GA.step(1);e.hp=1e5;
    const line=[];let frozeAt=null;GA.firing=true;for(let i=1;i<=75;i++){e.x=-32;e.z=14;GA.step(1);if(e.frz>0&&frozeAt==null)frozeAt=+(i/30).toFixed(2);if(i%15===0)line.push(+GA.chillMul(e).toFixed(2))}GA.firing=false;
    o[t]={speedEvery05s:line.join(' '),frozeAt,frzLeft:+(e.frz||0).toFixed(2)};
    if(e.frz>0){const h0=e.hp+(e.sh||0);GA.hurtEnemy(e,14,new GA.THREE.Vector3(e.x,e.y+1,e.z));o[t].nextHit=+(h0-e.hp-(e.sh||0)).toFixed(1);o[t].after=e.frz>0;const h1=e.hp+(e.sh||0);GA.hurtEnemy(e,14,new GA.THREE.Vector3(e.x,e.y+1,e.z));o[t].secondHit=+(h1-e.hp-(e.sh||0)).toFixed(1)}
    // frozen enemies don't move: freeze one and walk the clock
    GA.drop(e)}
   const s=GA.makeEnemy('skitterling',-32,8,0);s.rise=1;GA.step(1);s.frz=2;const z0=s.z;GA.step(30);o.frozenMoved=+Math.abs(s.z-z0).toFixed(2);GA.step(45);o.thawMoved=+Math.abs(s.z-z0).toFixed(2);GA.drop(s);return o});
  // Charge Pistol: a tap (0.1 s) fires a light shot on release; holding 1.2 s fires a heavy shot that pierces three Chitin Wardens
  await setGun(page,'charge');
  R.charge=await page.evaluate(()=>{const o={};Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,pitch:0,fcd:0});const es=[12,9,6].map(z=>{const e=GA.makeEnemy('warden',-32,z,0);e.rise=1;return e});GA.step(1);es.forEach((e,i)=>{e.x=-32;e.z=[12,9,6][i];e.hp=1e5});
   const pin=()=>es.forEach((e,i)=>{e.x=-32;e.z=[12,9,6][i]});GA.P.pitch=Math.atan2(1-1.6,6);
   GA.firing=true;GA.step(3);o.barTap=getComputedStyle(document.getElementById('chg')).display;GA.firing=false;pin();GA.step(1);o.tap=es.map(e=>1e5-e.hp);o.ammoTap=GA.L.ammo.charge;es.forEach(e=>e.hp=1e5);GA.step(10);
   GA.firing=true;for(let i=0;i<36;i++){pin();GA.step(1)}o.barHold=getComputedStyle(document.getElementById('chg')).display;o.barFull=document.getElementById('chg').classList.contains('full');o.firedWhileHeld=es.some(e=>e.hp<1e5);GA.firing=false;pin();GA.step(1);o.heavy=es.map(e=>1e5-e.hp);o.ammoHeavy=GA.L.ammo.charge;
   GA.step(10);es.forEach(e=>e.hp=1e5);let n=0;for(let k=0;k<20;k++){GA.firing=true;GA.step(1);GA.firing=false;GA.step(1);pin()}o.taps40ticks=Math.round(es.reduce((a,e)=>a+(1e5-e.hp),0));es.forEach(GA.drop);return o});
  R.jump=await page.evaluate(()=>{const o={};for(const g of ['disc','cryo','charge']){const G=GA.GUNS[g];GA.L.slots[G.slot]=g;GA.L.cur=G.slot;GA.L.ammo[g]=G.mag;GA.showModel();Object.assign(GA.P,{y:0,vy:0,ground:true,jumps:0,hp:1e6});GA.firing=true;GA.step(2);o[g]=GA.jump()?'JUMPED':'no jump';GA.firing=false;GA.step(10)}return o});
  R.crates=await page.evaluate(()=>{const o={};GA.E.slice().forEach(GA.drop);for(const g of ['disc','cryo','charge']){GA.L.slots=['pistol','rifle'];GA.spawnCrates(2);GA.step(90);const c=GA.CRS.find(c=>c.st==='ground');c.id=g;Object.assign(GA.P,{x:c.x,z:c.z,y:c.y,hp:1e6});GA.step(1);GA.takeCrate();GA.step(20);o[g]=GA.L.slots.join('+')}return o});
  R.errs1=errs;await page.context().close()}
 // Disc in an Arcology corridor: thrown at a wall at an angle, it bounces (up to 3) and hits an enemy round the corner
 {const {page,errs}=await K.open(br);await K.deploy(page,'arcology','bloomhost');await setGun(page,'disc');
  R.discArc=await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);const T=GA.THREE,rc=new T.Raycaster();const res=[];
   for(let k=0;k<4000&&res.length<6;k++){const x=(Math.random()-.5)*90,z=(Math.random()-.5)*90,y=[0,5][k%2];if(Math.abs(GA.floorL(x,z,y+.5)-y)>.05||GA.solidAt(x,y+1,z))continue;
    // a corridor: walls within 2.5 m on both sides
    let w=0;for(const a of [0,Math.PI/2]){const d1=new T.Vector3(Math.cos(a),0,Math.sin(a));rc.set(new T.Vector3(x,y+1.48,z),d1);rc.far=3;const h1=rc.intersectObjects(GA.map.ob,false)[0];rc.set(new T.Vector3(x,y+1.48,z),d1.clone().negate());const h2=rc.intersectObjects(GA.map.ob,false)[0];if(h1&&h2&&h1.distance+h2.distance<5)w=a+1}
    if(!w)continue;const along=w-1+Math.PI/2,yaw=Math.atan2(-Math.cos(along+.5),-Math.sin(along+.5));Object.assign(GA.P,{x,z,y,yaw,pitch:0,fcd:0,hp:1e6});GA.L.ammo.disc=3;const b0=GA.LS.bounce||0;GA.step(1);GA.fire();
    const path=[];for(let i=0;i<120&&GA.DK.length;i++){GA.step(1);if(i%6===0&&GA.DK[0])path.push(GA.DK[0].m.position.toArray().map(v=>+v.toFixed(1)).join(','))}res.push({at:[+x.toFixed(1),+z.toFixed(1),y],bounces:(GA.LS.bounce||0)-b0})}
   return res});
  R.errs2=errs;await page.context().close()}
 console.log(JSON.stringify(R,null,1));await br.close();K.close()})();
