// (GA v0.8.5) damage a second per gun, reloads included, Fire held for 12 s of game time at each gun's best range, headless:
// node dev/dps.js [gun,gun]   normal: a Chitin Warden (health only); shields: a Bastion (its barrier held down) with shields that never run out (damage to shields)
// The Longshot fires zoomed (re-zoomed after each reload), body shots; the Charge Pistol holds 1 s and lets go, again and again
const K=require('./kit');const only=(process.argv[2]||'').split(',').filter(Boolean);
const BEST={scatter:4,flamer:4,cryo:4,breacher:10,grenade:10,longshot:15};
(async()=>{const br=await K.chromium.launch();const {page,errs}=await K.open(br);await K.deploy(page,'outpost','bloomhost');
 const r=await page.evaluate(([only,BEST])=>{GA.hold(1);GA.E.slice().forEach(GA.drop);const out={};const guns=only.length?only:Object.keys(GA.GUNS);
  for(const g of guns){const G=GA.GUNS[g],d=BEST[g]||10;out[g]={d};for(const kind of ['normal','shields']){GA.L.slots[G.slot]=g;GA.L.ammo[g]=G.mag;GA.L.cur=G.slot;GA.L.swapT=0;GA.P.rel=0;GA.P.fcd=0;GA.showModel();GA.zoomSet(0);
    Object.assign(GA.P,{x:-32,z:18,y:0,yaw:0,pitch:0,hp:1e6,vy:0});const e=GA.makeEnemy(kind==='normal'?'warden':'bastion',-32,18-d,0);e.rise=1;e.g.scale.setScalar(1);GA.step(1);
    if(kind==='normal'){e.hp=1e6}else{e.hp=1e6;e.sh=e.shMax=1e6;e.barT=1e9;e.bar.visible=false}const pin=()=>{e.x=-32;e.z=18-d;e.y=0;e.frz=0;e.chl=0;if(e.shMax)e.arcT=1e9;GA.P.x=-32;GA.P.z=18;GA.P.yaw=0;GA.P.pitch=Math.atan2(e.T.size-1.6,d);GA.P.hp=1e6};
    const h0=e.hp,s0=e.sh||0;let t=0;const N=360;for(let i=0;i<N;i++){pin();if(G.sniper&&!GA.ZM.on&&GA.P.rel<=0)GA.toggleZoom();
     if(G.charge){GA.firing=(i%42)<40}else GA.firing=true;GA.step(1,1/30)}
    GA.firing=false;for(let i=0;i<60;i++){pin();GA.step(1,1/30)} // what's in the air lands
    out[g][kind]=+(kind==='normal'?(h0-e.hp)/12:(s0-e.sh)/12).toFixed(0);if(kind!=='normal')out[g].dbg=[h0-e.hp,s0,e.sh,e.shMax,GA.L.ammo[g]].join(':');GA.zoomSet(0);GA.drop(e);GA.RK.splice(0).forEach(r=>GA.scene.remove(r.m));GA.DK.splice(0).forEach(k=>GA.scene.remove(k.m))}}
  return out},[only,BEST]);
 console.log('gun dist normal shields');for(const g in r)console.log(g,r[g].d,r[g].normal,r[g].shields,process.env.DBG?r[g].dbg:'');console.log(errs);await br.close();K.close()})();
