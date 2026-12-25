// (GA v0.8.3) gun damage by distance, headless: node dev/guntest.js gun[,gun] [dists e.g. 3,6,10,15] [types e.g. skitterling,warden]
// Each shot: one enemy (health and shields kept, refilled each shot) straight ahead on open ground of Scorched Outpost, the player
// still, no aim assist needed (it's dead ahead); damage = health + shields taken (shields at their own multiplier); N shots averaged
const K=require('./kit');const guns=(process.argv[2]||'scatter').split(','),dists=(process.argv[3]||'3,6,9,12,15').split(',').map(Number),types=(process.argv[4]||'skitterling,warden,shardling,bastion').split(','),N=+(process.env.N||20);
(async()=>{const br=await K.chromium.launch();const {page,errs}=await K.open(br);await K.deploy(page,'outpost','bloomhost');
 const r=await page.evaluate(([guns,dists,types,N])=>{GA.hold(1);GA.E.slice().forEach(GA.drop);const out={};
  let P0=null; // open flat ground with nothing in the way for 22 m ahead
  for(let x=-40;x<=40&&!P0;x+=2)for(let z=40;z>=-20&&!P0;z-=2){let ok=true;for(let k=0;k<=22&&ok;k+=.5){if(Math.abs(GA.floorL(x,z-k,1))>.01)ok=false;for(const dx of [-1.5,0,1.5])if(GA.solidAt(x+dx,.3,z-k)||GA.solidAt(x+dx,1.2,z-k)||GA.solidAt(x+dx,2.2,z-k))ok=false}if(ok)P0={x,z}}
  for(const g of guns){const G=GA.GUNS[g];GA.L.slots[G.slot]=g;GA.L.cur=G.slot;GA.L.swapT=0;GA.showModel();out[g]={};
   for(const t of types){out[g][t]=[];for(const d of dists){let sum=0;for(let i=0;i<N;i++){Object.assign(GA.P,{x:P0.x,z:P0.z,y:GA.floorL(P0.x,P0.z,1),yaw:0,pitch:0,vy:0,hp:100,rel:0,fcd:0});
     const e=GA.makeEnemy(t,P0.x,P0.z-d,GA.floorL(P0.x,P0.z-d,1));e.rise=1;GA.step(1);e.x=P0.x;e.z=P0.z-d;e.g.position.set(e.x,e.y,e.z);e.g.scale.setScalar(1);e.g.rotation.y=Math.PI;GA.scene.updateMatrixWorld();GA.cam.position.set(GA.P.x,GA.P.y+1.6,GA.P.z);const pit=Math.atan2(e.y+e.T.size-(GA.P.y+1.6),d);GA.P.pitch=pit;GA.cam.rotation.set(pit,0,0);GA.cam.updateMatrixWorld();
     e.hp=1e5;if(e.shMax)e.sh=e.shMax;const h0=e.hp+(e.sh||0);GA.L.ammo[g]=G.mag;GA.P.fcd=0;GA.P.rel=0;if(G.spin){GA.SP.spin=G.spin;GA.SP.hold=0}GA.fire();for(let k=0;k<90&&GA.RK.length;k++){e.x=P0.x;e.z=P0.z-d;GA.P.hp=100;GA.step(1)}if(GA.shotTick)GA.shotTick(g);const left=GA.E.includes(e)?e.hp+(e.sh||0):0;sum+=h0-left;GA.drop(e)}
     out[g][t].push(+(sum/N).toFixed(1))}}}
  out.P0=P0;return out},[guns,dists,types,N]);
 console.log('dists',dists.join(' '));console.log('spot',JSON.stringify(r.P0));delete r.P0;for(const g in r)for(const t in r[g])console.log(g,t,r[g][t].join(' '));console.log(errs);await br.close();K.close()})();
