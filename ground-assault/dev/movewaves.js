// (GA v0.9.2) waves with sprint and crouch: node dev/movewaves.js [maps] [foe] [waves]   (default outpost,arcology lastfist 3)
// A god-mode bot at 844x390 with touch plays waves 1..n, moving all the time through the game's own controls: 3 s sprinting
// (the stick held at its edge, steering toward the next of a few random reachable spots), 3 s walking crouched, 2 s walking.
// It shoots (Fire held, the real guns) at what it can see within 40 m, which ends a sprint and waits for the raise; the hits it
// lands also take 45 a second off its target so waves end. Per map: waves done, game seconds, sprints started, time sprinting
// and crouched, shots fired while the sprint was on (must be 0), console errors.
const K=require('./kit');const [ms,foeA,wa]=process.argv.slice(2);const MAPS=(ms||'outpost,arcology').split(','),FOE=foeA||'lastfist',WN=+(wa||3);
const BOTQ=`window.mbot=function(sec){const dt=1/30,n=Math.round(sec/dt),V=new GA.THREE.Vector3(),S=window.MS=window.MS||{t:0,ph:0,phT:0,spr:0,cr:0,shotsSpr:0,shots:0,goal:null,acc:0,fT:0};
 for(let i=0;i<n&&GA.state==='play';i++){GA.P.hp=100;S.phT-=dt;
  if(S.phT<=0){S.ph=(S.ph+1)%3;S.phT=[3,3,2][S.ph];const F=GA.navFieldL(.6),NV=GA.map.NV;for(let k=0;k<200;k++){const m=Math.random()*NV.n|0;if(F.dist[m]<32767&&!NV.ramp[m]){const c=NV.cell[m];S.goal=[NV.x0+c%NV.nx+.5,NV.z0+(c-c%NV.nx)/NV.nx+.5];break}}
   GA.setCrouch(S.ph===1?1:0)}
  let tgt=null;if((S.acc+=dt)>=.1){S.acc=0;let bd=40;for(const e of GA.E){if(e.rise<1)continue;const d=Math.hypot(e.x-GA.P.x,e.z-GA.P.z,e.y-GA.P.y);if(d<bd&&GA.losTo(e)){bd=d;tgt=e}}S.tgt=tgt;if(tgt)S.fT=.5}
  S.fT-=dt;const shooting=S.fT>0&&S.tgt&&GA.E.includes(S.tgt);
  if(shooting){const e=S.tgt;GA.P.yaw=Math.atan2(GA.P.x-e.x,GA.P.z-e.z);GA.P.pitch=Math.atan2(e.y+1-(GA.P.y+GA.P.eh),Math.hypot(e.x-GA.P.x,e.z-GA.P.z))*.9;if(GA.SPR.raise<=0&&!GA.SPR.on)GA.hurtEnemy(e,45*dt,V.set(e.x,e.y+1,e.z))}
  else if(S.goal){GA.P.yaw=Math.atan2(GA.P.x-S.goal[0],GA.P.z-S.goal[1]);GA.P.pitch=0}
  GA.firing=!!shooting;
  if(S.ph===0){GA.joyId=99;GA.jr=1;GA.move(0,-1)}else{GA.joyId=99;GA.jr=.7;GA.move(0,-.7)}
  const a0=GA.L.ammo[GA.L.slots[GA.L.cur]],wasSpr=GA.SPR.on;const w=GA.W.n;GA.step(1,dt);const a1=GA.L.ammo[GA.L.slots[GA.L.cur]];
  if(a1<a0){S.shots++;if(wasSpr&&GA.SPR.on)S.shotsSpr++}if(GA.SPR.on)S.spr+=dt;if(GA.P.cr)S.cr+=dt;S.t+=dt}
 return {wave:GA.W.n,left:GA.W.q.length+GA.E.length+GA.WP.length}}`;
(async()=>{const br=await K.chromium.launch();const R={};
 for(const map of MAPS){const {page,errs,ctx}=await K.open(br,{w:844,h:390});await K.deploy(page,map,FOE);await page.evaluate(BOTQ);
  let r;for(let k=0;k<60;k++){r=await page.evaluate(()=>mbot(10));if(r.wave>WN||(r.wave===WN&&!r.left))break}
  const S=await page.evaluate(()=>({t:+GA.t.toFixed(0),sprints:GA.SPR.n,sprintS:+MS.spr.toFixed(0),crouchS:+MS.cr.toFixed(0),shots:MS.shots,shotsWhileSprinting:MS.shotsSpr,state:GA.state}));
  R[map]={wavesDone:r.wave>WN||(r.wave===WN&&!r.left)?WN:r.wave-1,...S,errors:errs.slice(0,5)};await ctx.close()}
 console.log(JSON.stringify(R,null,1));await br.close();K.close()})();
