// (GA v0.18) the Barracks' pictures: node dev/barrackshots.js [folder] [names]
const K=require('./kit'),path=require('path');const OUT=process.argv[2]||path.join(__dirname,'../screenshots'),ONLY=(process.argv[3]||'').split(',').filter(Boolean),SET=['line','salvager','breacher','pathfinder'];
const MIX=[['mix-1',[2,1,2,0,3,1],[4,3,10,13]],['mix-2',[3,0,1,3,2,3],[6,2,11,8]],['mix-3',[1,2,0,1,0,2],[14,1,9,11]]];
(async()=>{const br=await K.chromium.launch();const {page:p,errs}=await K.open(br,{dsf:2});const shot=n=>p.screenshot({path:`${OUT}/barracks-${n}.png`}),want=n=>!ONLY.length||ONLY.includes(n);
 const pose=(a,c,yaw)=>p.evaluate(([a,c,yaw])=>{GA.freeze(1);GA.cuPut(o=>{o.a=a;if(c)o.c=c});GA.CU.yaw=yaw},[a,c,yaw]);await p.tap('#bkO');
 if(want('sets'))for(let i=0;i<4;i++)for(const [s,y] of [['front',.4],['back',Math.PI+.5]]){await pose(Array(6).fill(i),[0,7,8,10],y);await p.waitForTimeout(150);await shot(SET[i]+'-'+s)}
 if(want('mix'))for(const [n,a,c] of MIX){await pose(a,c,.45);await p.waitForTimeout(150);await shot(n)}
 await pose([0,0,0,0,0,0],[0,7,8,10],.45);
 if(want('tabs')){await p.setViewportSize({width:667,height:375});for(const [i,n] of ['armour','colours','camo','emblem'].entries()){await p.tap(`#bkT button:nth-child(${i+1})`);await p.waitForTimeout(150);await shot('tab-'+n)}await p.tap('#bkX');await p.waitForTimeout(150);await shot('start-screen');await p.setViewportSize({width:844,height:390})}else await p.tap('#bkX');
 if(want('arms')){await p.evaluate(()=>GA.freeze(0));await K.deploy(p,'outpost','bloomhost');await p.evaluate(()=>{GA.step(10);GA.freeze(1)});for(let i=0;i<4;i++)for(const g of i?['rifle']:['rifle','pistol','shredder']){await p.evaluate(([i,g])=>{GA.cuPut(o=>{o.a=Array(6).fill(i)});GA.L.slots=['pistol',g];GA.L.cur=1;GA.fillAll(g);GA.showModel()},[i,g]);await p.waitForTimeout(150);await shot('arms-'+SET[i]+(i?'':'-'+g))}}
 console.log(errs);await br.close();K.close()})();
