const K=require('./kit');(async()=>{const br=await K.chromium.launch();const {page}=await K.open(br);await K.deploy(page,'spire','bloomhost');
const r=await page.evaluate(()=>{GA.hold(1);const res={};
 for(const look of [true,false]){GA.E.slice().forEach(GA.drop);Object.assign(GA.P,{x:0,z:-30,y:0,vy:0});const e=GA.makeEnemy('warden',0,-48,0);e.rise=1;e.T=Object.assign({},e.T,{spd:0});const r0=GA.respawns;let t=0;
  for(let i=0;i<900&&GA.respawns===r0;i++){GA.P.yaw=look?Math.PI:0;GA.P.pitch=0;GA.P.x=0;GA.P.z=-30;GA.step(1);t+=1/30}
  res[look?'inView':'behind']=+t.toFixed(1)}return res});
console.log(JSON.stringify(r));await br.close();K.close()})();
