// (GA v0.26) The Clinic's pictures at 844x390, two pixels a point: node dev/clinicshots.js [out] [names, a part of them] (N pages at once, 3; look at every one)
// a spot: [name, x, z, floor height, yaw, pitch, {foe, bk: the floor in the dark, fight: [type, dx ahead, dz to the right] ..., fire}]
const K=require('./kit'),path=require('path');const OUT=path.resolve(process.argv[2]||path.join(__dirname,'../screenshots')),W=(process.argv[3]||'').split(',');
const L=[['start',6.7,14,0,2.48,0],['front-lawn',1.5,33,0,0,.12],['lobby-ground',-9.3,18.6,0,-.75,.12],['lobby-second',-12,18.3,5,-.95,-.25],['lobby-third',14.5,18.5,10,.9,-.35],['tithe-hall',-16,17.6,0,.95,-.05],['waiting-room',19,3,0,-2.5,-.03],
 ['ambulance-bay',-20,-9,0,1.2,-.05],['pharmacy',-15.4,-10.6,0,-1.9,-.03],['break-room',5,-9.2,0,-.75,-.02],['stair-b-ground',18.5,-9.2,0,-1.2,.1],['hall-ground',-30,-3,0,-1.57,0],['photo',-3.6,9.3,0,-1.1,.02],
 ['ward-1',-13.5,-9,5,1.45,-.02],['gideons-room',2.6,-9.6,5,1.25,-.03],['supply-room',15.6,-8.2,5,.75,-.02],['stair-b-second',18.6,-14.4,5,-1.75,.05],['ward-2',-17,2.6,5,2.5,0],['surgery',32,3,5,2.6,-.05],['hall-second',-30,-3,5,-1.57,0],
 ['cold-room',-6,-12,10,1.5,0],['label-room',14.6,-8.4,10,1.15,-.08],['stair-b-third',35,-9,10,.95,-.05],['freight-room',-17,8,10,2.3,-.03],['records-room',20,3.2,10,-2.55,-.02],['hall-third',-30,1,10,-1.57,0],
 ['fight-cold-room',-10,-11.9,10,1.5,0,{foe:'bloomhost',fire:1,fight:[['skitterling',4,-1],['skitterling',5.4,1.2],['skitterling',8,-.4],['warden',11,.6],['spitter',14,-1.6],['skitterling',6.6,2.4]]}],
 ['fight-lobby',-8,-2,0,2.85,.06,{foe:'lastfist',fire:1,fight:[['marine',8,-2],['marine',10,2],['heavy',12,0],['marine',14,4],['tank',17,-3]]}],
 ['fight-lobby-axiarchs',-8,-2,0,2.85,.06,{foe:'axiarchs',fire:1,fight:[['shardling',9,-1.6],['shardling',11,2],['bastion',12,0],['riftstalker',9,-3],['parallax',11,4]]}],
 ['fight-surgery',22,4.5,5,2.6,0,{foe:'axiarchs',fire:1,fight:[['shardling',7,-1.4],['lancer',11,1],['shardling',6,1.5]]}],
 ['blackout-ground',-30,-3,0,-1.57,0,{foe:'lastfist',bk:0,fight:[['marine',7,-1],['marine',10,1.5],['heavy',14,0]]}],
 ['blackout-second',-14,-8,5,1.4,0,{foe:'axiarchs',bk:1,fight:[['shardling',6,-1],['riftstalker',9,1],['lancer',13,-.5]]}],
 ['blackout-third',-6,-12,10,1.5,0,{foe:'bloomhost',bk:2,fight:[['skitterling',5,-.8],['skitterling',7,1],['warden',10,0],['spitter',13,1]]}],
 ['blackout-lobby',14.5,18.5,10,.9,-.3,{foe:'bloomhost',bk:0}],['blackout-out',-12,18.3,5,-.95,-.05,{foe:'bloomhost',bk:1}]].filter(s=>W.some(w=>s[0].includes(w)));
(async()=>{const br=await K.chromium.launch(),all=[];const by={};for(const s of L)(by[(s[6]||{}).foe||'bloomhost']??=[]).push(s);const J=[];for(const f in by)for(let i=0;i<by[f].length;i+=9)J.push([f,by[f].slice(i,i+9)]);
 if(W.some(w=>'menu'.includes(w)))J.push(['menu']);
 await Promise.all(Array.from({length:+process.env.N||3},async()=>{while(J.length){const [f,q]=J.shift(),{page,errs,ctx}=await K.open(br,{dsf:2});if(f==='menu'){await page.evaluate(()=>{const b=document.querySelector('#pMap button[data-v=clinic]');b.click();b.scrollIntoView({block:'center'})});await page.waitForTimeout(900);await page.screenshot({path:`${OUT}/clinic-menu.png`});await ctx.close();all.push(...errs);continue}
  await K.deploy(page,'clinic',f);await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);GA.step(5);document.querySelector('#hint').style.opacity=0});
  for(const [n,x,z,y,yaw,pitch,o] of q){await page.evaluate(([x,z,y,yaw,pitch,o])=>{GA.freeze(1);GA.E.slice().forEach(GA.drop);GA.bkOff();const put=()=>{Object.assign(GA.P,{x,z,y,vy:0,yaw,pitch,hp:o&&o.fight?72:100})};put();GA.step(60);put();
     if(o&&o.fight)for(const [t,a,b] of o.fight){const s=Math.sin(yaw),c=Math.cos(yaw),e=GA.makeEnemy(t,x-s*a+c*b,z-c*a-s*b,y);if(e){e.rise=1;e.y=y;e.g.scale.setScalar(1)}}
     if(o&&o.fire){const n0=GA.E.length;GA.setFire(true);for(let i=0;i<16;i++){put();GA.E.forEach(e=>e.hp=Math.max(e.hp,40));GA.step(1)}}else if(o)for(let i=0;i<4;i++){put();GA.step(1)}
     if(o&&o.bk!=null){Object.assign(GA.H.bk,{st:'on',f:o.bk,t:20,lit:0})}GA.step(1);put();GA.setFire(false);GA.cam.position.set(x,y+1.6,z);GA.cam.rotation.set(pitch,yaw,0);GA.map.cz=-1},[x,z,y,yaw,pitch,o||null]);await page.waitForTimeout(500);await page.screenshot({path:`${OUT}/clinic-${n}.png`})}
  all.push(...errs);await ctx.close()}}));console.log(JSON.stringify({shots:L.length,errs:all.slice(0,5)}));await br.close();K.close()})();
