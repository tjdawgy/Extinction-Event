// (GA v0.9.1) the guns against Last Fist soldiers, headless 844x390 touch: node dev/lfguns.js
// Titan armour (damage a shot from the Assault Rifle, Gauss Rifle and Breacher), the Arc Caster through a tight group of six Marines
// (against six Skitterlings), the Flare Pistol's mark, the Cryo Projector on the Titan (slows, never freezes), Longshot head and body hits (zoomed: no spread)
const K=require('./kit');
(async()=>{const br=await K.chromium.launch();const {page,errs}=await K.open(br);await K.deploy(page,'outpost','lastfist');
 await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);GA.WP.length=0;
  window.setGun=g=>{const G=GA.GUNS[g];GA.L.slots[G.slot]=g;GA.L.ammo[g]=G.mag;GA.L.cur=G.slot;GA.L.swapT=0;GA.P.rel=0;GA.P.fcd=0;GA.P.hp=1e6;GA.showModel()};
  window.put=(t,x,z)=>{const e=GA.makeEnemy(t,x,z,0);e.rise=1;if(!GA.E.includes(e))GA.E.push(e);e.st='out';e.stT=1e9;e.ex=[0,0];e.hp=1e5;e.px=x;e.pz=z;return e};
  window.pin=es=>es.forEach(e=>{e.x=e.px;e.z=e.pz;e.st='out';e.stT=1e9;e.cd=99});
  window.aim=(y,d)=>{Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,vy:0,fcd:0});GA.P.pitch=Math.atan2(y-1.6,d)};
  window.shot=(es,n)=>{pin(es);GA.step(1);GA.scene.updateMatrixWorld();GA.fire();for(let k=0;k<(n||45);k++){pin(es);GA.step(1)}return es.map(e=>+(1e5-e.hp).toFixed(1))}});
 const R=await page.evaluate(()=>{const o={};
  // the Titan's armour, one shot each at 10 m
  for(const g of ['rifle','gauss','breacher']){setGun(g);const t=put('titan',-32,8);pin([t]);GA.step(2);aim(2.4,10);o['titan_'+g]={base:GA.GUNS[g].dmg,hit:shot([t])[0]};GA.drop(t)}
  // the Arc Caster: six Marines 1.6 m apart, then six Skitterlings the same
  setGun('arc');for(const t of ['marine','skitterling']){const es=[0,1,2,3,4,5].map(i=>put(t,-32+(i%3-1)*1.6,8-Math.floor(i/3)*1.6));pin(es);GA.step(2);aim(t==='marine'?1.1:.6,10);const d=shot(es);o['arc_'+t]=d.filter(v=>v>0).length+' of 6 hit';es.forEach(GA.drop)}
  // the Flare Pistol: a Marine hit and one 2 m away get the outline
  setGun('flare');{const a=put('marine',-32,8),b=put('marine',-30,8);pin([a,b]);GA.step(2);aim(1.1,10);shot([a,b],20);o.flare={hit:!!a.mk,near:!!b.mk};GA.drop(a);GA.drop(b)}
  // the Cryo Projector on a Titan at 4 m for 3 s: slowed, never frozen
  setGun('cryo');{const t=put('titan',-32,14);pin([t]);GA.step(2);aim(2,4);pin([t]);GA.step(1);GA.L.ammo.cryo=200;let fz=0;GA.firing=true;for(let i=0;i<90;i++){pin([t]);GA.step(1);if(t.frz>0)fz++}GA.firing=false;o.cryoTitan={chill:+GA.chillMul(t).toFixed(2),frozenTicks:fz};GA.drop(t)}
  // the Longshot on a Marine at 12 m: head, then body
  GA.ZM.on=1;for(const [k,y] of [['head',1.72],['body',1.0]]){setGun('longshot');const m=put('marine',-32,6);pin([m]);GA.step(2);aim(y,12);o['longshot_'+k]=shot([m])[0];GA.drop(m)}GA.ZM.on=0;
  return o});
 console.log(JSON.stringify(R,null,1),'\nerrors',JSON.stringify(errs));await br.close();K.close()})();
