// hazard screenshot: node dev/hzshot.js map foe wave out x,z,y,yaw,pitch "predicate js"  (jumps to the wave, steps until the predicate holds)
const K=require('./kit');const [map,foe,wave,out,v,pred]=process.argv.slice(2);(async()=>{const br=await K.chromium.launch();const {page,errs}=await K.open(br);await K.deploy(page,map,foe);
const [x,z,y,yaw,pitch]=v.split(',').map(Number);
const ok=await page.evaluate(([w,x,z,y,yaw,pitch,pred])=>{const f=new Function('GA','return '+pred);GA.E.slice().forEach(GA.drop);GA.W.q.length=0;GA.W.n=w-1;GA.startWave();
 for(let i=0;i<30*90;i++){Object.assign(GA.P,{x,z,y,vy:0,yaw,pitch,hp:100});GA.step(1);if(f(GA))return true}return false},[+wave,x,z,y,yaw,pitch,pred]);
await page.evaluate(([x,z,y,yaw,pitch])=>{GA.E.slice().forEach(GA.drop);GA.freeze(1);GA.cam.position.set(x,y+1.6,z);GA.cam.rotation.set(pitch,yaw,0)},[x,z,y,yaw,pitch]);await page.waitForTimeout(400);await page.screenshot({path:out});
console.log(JSON.stringify({ok,errs}));await br.close();K.close()})();
