// The Clinic mission's test bot, run in the page (dev/m1test.js, dev/m1shots.js): walks the marked way, turns at a person's speed, waits a moment before it shoots, never shoots through a civilian.
// mbot(seconds,{god,hold,stop}): plays on; stop(M) true ends it early. window.MB: what happened (log of checkpoints and losses, the longest time it stood still with somewhere to go)
module.exports=`window.MB={t:0,rt:0,log:[],tries:0,stuck:0,maxStuck:0,acq:0,fails:[],hp:100,dmg:0,dc:{},up:{},low:100,lines:[]};
window.mbot=function(sec,o){o=o||{};const G=window.MG||(window.MG=GA.msnG()),K=G.keys,P=GA.P,B=MB,dt=1/30,T=GA.THREE,v=new T.Vector3(),d=new T.Vector3(),rnd=(a,b)=>a+Math.random()*(b-a);
 for(let i=0;i<sec*30;i++){const M=GA.MSN;if(!M)return 'out';const card=document.getElementById('msc');
  if(card&&card.style.display==='grid'){const q=card.querySelector('button');if(q.textContent==='Continue')return 'end';if(M.lost==='dead'){B.dmg+=B.hp;B.dc[M.cp]=(B.dc[M.cp]||0)+B.hp}B.hp=100;B.tries++;B.fails.push([card.querySelector('h2')?card.querySelector('h2').textContent:'died',M.cp,Math.round(P.x+37.5),Math.round(P.z+21),+P.y.toFixed(1)]);if(o.keep)return 'lost';q.click();continue}
  if(o.stop&&o.stop(M))return 'stop';if(GA.state!=='play')return GA.state;
  if(o.god)P.hp=100;if(P.hp<B.hp-.5){B.dmg+=B.hp-P.hp;B.dc[M.cp]=(B.dc[M.cp]||0)+B.hp-P.hp}B.hp=P.hp;if(P.hp<B.low)B.low=P.hp;
  if(B.cp!==M.cp){B.cp=M.cp;B.log.push([M.cp,Math.round(M.time)])}
  for(const k of ['KeyW','KeyS','KeyA','KeyD'])K[k]=0;GA.setFire(false);let tg=null,bd=1e9,pt=null;const eye=GA.cam.position;
  const host=M.host(),old=M.oldM();
  if(!M.hold&&!M.still&&!(o.past&&o.past(P,M))){for(const e of M.reb){if(e.hp<=0||e.leave||e.wv||e.wait&&e.cue==null||!e.m.visible)continue;e.head(v);const dd=v.distanceTo(eye)*(e===B.tg?.7:1);if(dd<34&&dd<bd){for(const y of [-.4,0]){d.copy(v);d.y+=y;if(M.sees(d.x,d.y,d.z)){bd=dd;tg=e;pt=d.clone();break}}}}
   if(host&&!host.done&&!o.waitHost){host.r.head(v);const dd=v.distanceTo(eye);if(dd<14&&M.sees(v.x,v.y,v.z)){tg=host.r;pt=v.clone();bd=dd}}}
  let yaw=null,pit=0,mv=0;
  if(tg){if(B.tg!==tg){B.tg=tg;B.acq=rnd(.7,1.3);B.jx=rnd(-.09,.09);B.jy=rnd(-.05,.05)}B.wt=(B.wt||0)+dt;const j=Math.max(0,B.acq)+(tg.gun===undefined?0:.22*Math.sin(B.wt*2.1)+.18*Math.sin(B.wt*5.3));const dx=pt.x-eye.x,dz=pt.z-eye.z;yaw=Math.atan2(-dx,-dz)+B.jx*j;pit=Math.atan2(pt.y-eye.y,Math.hypot(dx,dz))+B.jy*j;B.acq-=dt;
   GA.cam.updateMatrixWorld();GA.cam.getWorldDirection(d);const h=M.trace(eye,d);if(B.acq<=0&&h.e===tg&&(B.ft=(B.ft||0)-dt)<=0){GA.setFire(true);B.ft=GA.L.cur?0:.24}
   if(tg!==(host&&host.r)&&!o.stand){if(!tg.gun&&bd<4)K.KeyS=1;else if(tg.mode==='up')K[(B.side=(B.sT=(B.sT||0)-dt)<=0?(B.sT=rnd(.7,1.6),Math.random()<.5?'KeyA':'KeyD'):B.side)]=1}}
  else{B.tg=null;let g=M.goal();if(old&&old.hp>0&&!M.reb.some(e=>e.hp>0))g=[old.x+.1,old.z-2.0,10];if(host&&!host.done)g=[host.r.x-2,host.r.z,5];if(o.past&&o.past(P,M))g=g||[39-37.5,24.4-21,5];if(!g){let r=null,q=1e9;for(const e of M.reb)if(e.hp>0&&!e.leave&&!e.wv){const s=Math.hypot(e.x-P.x,e.z-P.z)+Math.abs(e.y-P.y)*6;if(s<q){q=s;r=e}}if(r&&!M.hold)g=[r.x,r.z,r.y]}
   if(!M.hold&&P.hp<45&&!o.god){const a=M.A.aids.filter(a=>!a.used).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)+Math.abs(a.y-P.y)*9-Math.hypot(b.x-P.x,b.z-P.z)-Math.abs(b.y-P.y)*9)[0];if(a&&Math.hypot(a.x-P.x,a.z-P.z)<18&&Math.abs(a.y-P.y)<2)g=[a.x,a.z,a.y]}
   if(g&&!M.still&&!o.hold){const u=G.nodeOf(P.x,P.z,P.y),n=G.nodeOf(g[0],g[1],g[2]),l=Math.hypot(g[0]-P.x,g[1]-P.z);let tx=g[0],tz=g[1],go=l>.7||Math.abs(P.y-g[2])>1.5;if(l>2||Math.abs(P.y-g[2])>1){const F=G.goalField(n,false);P.T=P.T||{r:.4};const q=G.flowL(P,F,u);if(q){tx=P.x+q[0];tz=P.z+q[1]}else B.no=(B.no||0)+1}
    if(go){yaw=Math.atan2(P.x-tx,P.z-tz);mv=1}}}
  if(yaw!=null){let a=yaw-P.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));P.yaw+=Math.max(-5*dt,Math.min(5*dt,a*.35));P.pitch+=Math.max(-3*dt,Math.min(3*dt,(pit-P.pitch)*.35));if(mv&&Math.abs(a)<.9)K.KeyW=1}
  if(GA.L.cur===1&&GA.L.ammo.rifle+GA.L.res.rifle<=0)G.L.swapTo!==0&&(GA.selectSlot?GA.selectSlot(0):0);
  const x=P.x,z=P.z;GA.step(1,dt);B.t+=dt;const m=Math.hypot(P.x-x,P.z-z);if(mv&&K.KeyW&&m<.01){B.stuck+=dt;if(B.stuck>B.maxStuck){B.maxStuck=B.stuck;B.at=[+(P.x+37.5).toFixed(1),+(P.z+21).toFixed(1),+P.y.toFixed(1)]}}else B.stuck=0;
  const mm=GA.MSN;if(mm){const u=mm.reb.filter(e=>e.hp>0&&e.mode==='up'&&!e.at).length;if(u>(B.up[mm.cp]||0))B.up[mm.cp]=u;if(mm.say&&mm.say!==B.say){B.say=mm.say;B.lines.push(Math.round(mm.time)+' '+mm.say)}if((B.al=mm.reb.filter(e=>e.hp>0&&!e.leave).length)>(B.maxA||0))B.maxA=B.al}}
 return 'go'}`;
