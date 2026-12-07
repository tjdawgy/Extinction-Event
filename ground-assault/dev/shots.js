// screenshots of a map from given spots: node dev/shots.js map foe out name:x,z,y,yaw,pitch ...
const K=require('./kit');const [map,foe,out,...vs]=process.argv.slice(2);(async()=>{const br=await K.chromium.launch();const {page,errs}=await K.open(br);await K.deploy(page,map,foe);
await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);GA.step(5)});
for(const v of vs){const [nm,a]=v.split(':');const ov=nm.includes('top')||nm.includes('oblq');await page.evaluate(ov=>{if(ov){window._fog=window._fog||GA.scene.fog;GA.scene.fog=null;document.body.style.visibility='hidden';document.querySelector('canvas').style.visibility='visible'}else if(window._fog){GA.scene.fog=window._fog;document.body.style.visibility=''}},ov);const [x,z,y,yaw,pitch]=a.split(',').map(Number);
 await page.evaluate(([x,z,y,yaw,pitch])=>{Object.assign(GA.P,{x,z,y,vy:0,yaw,pitch});GA.freeze(0);GA.step(1);GA.freeze(1);Object.assign(GA.P,{x,z,y,yaw,pitch});GA.cam.position.set(x,y+1.6,z);GA.cam.rotation.set(pitch,yaw,0);},[x,z,y,yaw,pitch]);await page.waitForTimeout(400);
 await page.screenshot({path:`${out}/${nm}.png`})}
console.log(JSON.stringify({errs}));await br.close();K.close()})();
