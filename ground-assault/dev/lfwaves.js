// (GA v0.9) wave length by faction: node dev/lfwaves.js map foe from to [runs]
// The bot (god mode) is held at the map's start spot and shoots only what it can see itself (0.3 s in view first), at 100 a second
// (about the Assault Rifle's), out to 60 m. Prints the seconds each wave took, from its start to cleared, per run.
const K=require('./kit');const [map,foe,a,b,n]=process.argv.slice(2);const from=+a||1,to=+b||6,runs=+n||2;
const BOT2=`window.lbot2=function(sec,o){const dt=1/30,V=new GA.THREE.Vector3(),n=Math.round(sec/dt);window._acc=window._acc||0;
 for(let i=0;i<n&&GA.state==='play';i++){GA.P.hp=100;GA.P.x=o.fixed[0];GA.P.z=o.fixed[1];GA.P.y=o.fixed[2];GA.P.vy=0;
  if((window._acc+=dt)>=.1){window._acc=0;let best=null,bd=o.range;for(const e of GA.E){if(e.rise<1)continue;const d=Math.hypot(e.x-GA.P.x,e.z-GA.P.z,e.y-GA.P.y);const v=d<o.range&&GA.losTo(e);e._vt=v?(e._vt||0)+.1:0;if(v&&e._vt>=.3&&d<bd){bd=d;best=e}}
   if(best){GA.P.yaw=Math.atan2(GA.P.x-best.x,GA.P.z-best.z);GA.hurtEnemy(best,o.dps*.1,V.set(best.x,best.y+1,best.z))}}
  const w=GA.W.n;GA.step(1,dt);if(GA.W.n!==w)(window.WS=window.WS||{})[GA.W.n]=GA.t}return GA.W.n}`;
(async()=>{const br=await K.chromium.launch();const out=[];
 for(let r=0;r<runs;r++){const {page,ctx,errs}=await K.open(br);await K.deploy(page,map,foe);await page.evaluate(BOT2);
  const res=await page.evaluate(([from,to])=>{GA.E.slice().forEach(GA.drop);GA.WP.length=0;GA.W.q.length=0;GA.W.n=from-1;GA.startWave();GA.W.brk=4;window.WS={[from]:GA.t};const S=GA.map.start;
   const r0=GA.respawns;for(let k=0;k<400;k++){if(lbot2(5,{fixed:[S[0],S[1],S[2]],range:60,dps:100})>to)break}
   const t=[];for(let w=from;w<=to;w++)t.push(WS[w+1]!=null?+(WS[w+1]-WS[w]-4).toFixed(1):null);return {t,resp:GA.respawns-r0}},[from,to]); // (4 s: the break between waves)
  res.errs=errs.length;out.push(res);await ctx.close()}
 console.log(map,foe,JSON.stringify(out));await br.close();K.close()})();
