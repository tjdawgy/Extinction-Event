// (GA v0.8.5) play waves with the guns: node dev/gunplay.js map foe [waves=3]
// god mode at the start spot; every tick it aims at the nearest enemy it can see within 30 m (or any within 15 m) and holds Fire (the Charge Pistol:
// holds 1.1 s and lets go; the Longshot: zoomed); after 30 s with no enemy in sight and reach, the nearest takes a helper's 60/s (counted apart), and so does a target it has fired at for 20 s with no kill;
// after each cleared wave it goes to a locker whose gun it hasn't used (teleports), takes it and fights with it (ammo topped up)
const K=require('./kit');const [map,foe,nw]=[process.argv[2]||'outpost',process.argv[3]||'bloomhost',+(process.argv[4]||3)];
(async()=>{const br=await K.chromium.launch();const {page,errs}=await K.open(br);await K.deploy(page,map,foe);
 const r=await page.evaluate(nw=>{const used={},took=[];let t=0,sh=0,help=0,acc=0,idle=0,lw=0,lk=0,kt=0;const REACH={scatter:12,flamer:7,cryo:6,arc:20};const st=[GA.P.x,GA.P.z,GA.P.y];
  while(GA.state==='play'&&GA.W.n<=nw&&t<900){GA.P.hp=1e6;for(const g of GA.L.slots)GA.L.res[g]=GA.resMax(g);if(GA.P.kills!==lk){lk=GA.P.kills;kt=0}else kt+=1/30;
   const id0=GA.L.slots[GA.L.cur];let best=null,bd=Math.min(30,REACH[id0]||30);for(const e of GA.E){if(e.rise<1)continue;const d=Math.hypot(e.x-GA.P.x,e.z-GA.P.z,e.y-GA.P.y);if(d<bd&&(d<15||GA.losTo(e))){bd=d;best=e}}
   const id=GA.L.slots[GA.L.cur],G=GA.GUNS[id];
   if(best){GA.P.yaw=Math.atan2(GA.P.x-best.x,GA.P.z-best.z);GA.P.pitch=Math.atan2(best.y+best.T.size-(GA.P.y+1.6),Math.hypot(best.x-GA.P.x,best.z-GA.P.z));if(G.sniper&&!GA.ZM.on&&GA.P.rel<=0)GA.toggleZoom();
    idle=0;GA.firing=G.charge?(sh++%36)<33:true;used[id]=(used[id]||0)+1;if(kt>20&&(acc+=1/30)>=.1){acc=0;GA.hurtEnemy(best,6,new GA.THREE.Vector3(best.x,best.y+1,best.z));help+=6}}
   else{GA.firing=false;GA.zoomSet(0);idle+=1/30;if(GA.E.length&&idle>30&&(acc+=1/30)>=.1){acc=0;let n=null,nd=1e9;for(const e of GA.E){if(e.rise<1)continue;const d=Math.hypot(e.x-GA.P.x,e.z-GA.P.z);if(d<nd){nd=d;n=e}}if(n){GA.hurtEnemy(n,6,new GA.THREE.Vector3(n.x,n.y+1,n.z));help+=6}}
    const c=GA.SITE.filter(c=>c.k==='g'&&!GA.L.slots.includes(c.id)).sort((a,b)=>(used[a.id]?1:0)-(used[b.id]?1:0))[0];if(c&&!GA.E.length&&GA.W.n!==lw){Object.assign(GA.P,{x:c.sx,z:c.sz,y:c.y,vy:0,scr:1e4});lw=GA.W.n;GA.step(1);GA.buySite();took.push(c.id);GA.step(2);GA.selectSlot(GA.L.slots.indexOf(c.id));GA.step(15);Object.assign(GA.P,{x:st[0],z:st[1],y:st[2],vy:0})}
  }
   GA.step(1);t+=1/30}
  GA.firing=false;return {wave:GA.W.n,t:+t.toFixed(0),kills:GA.P.kills,used,took,helper:help}},nw);
 console.log(map,foe,JSON.stringify(r),'errors:',JSON.stringify(errs));await br.close();K.close()})();
