// (GA v0.11) no wave may stall: node dev/stalltest.js [maps] [foes] [waves]
// The player is held on each map's highest standable spot and on the spots v0.10.2's enemies couldn't reach (SPOTS), god mode, and shoots only
// what it can see from there or what sees it, 60 a second. Every wave must end within 240 s of game time. Reports the longest time with nothing to shoot
// BOSS=ruinmaw (or skywyrm, queen; worldbreaker, sovereign): that boss on its faction's 5th waves.
// (dry), how often the 15 s rule acted (walk / shot / mel) and backstop respawns.
const K=require('./kit');const [mp,fo,wv]=process.argv.slice(2);const MAPS=(mp||'outpost,rift,ruins,isle,cliff,spire,arcology,clinic').split(','),FOES=(fo||'bloomhost,axiarchs,lastfist').split(','),WAVES=(wv||'1,4,5,8').split(',').map(Number);
const SPOTS={ruins:[[19,-48,6],[-50,28,1.6],[-20,24,.8]],isle:[[14.8,6,9.4]],outpost:[[17.8,24.8,2.4]],arcology:[[19.8,-46.2,5],[0,1,.7],[-20,11.4,5.8]]};
const HIGH=()=>{const M=GA.map,[x0,x1,z0,z1]=M.ext;let b=null;for(let x=x0;x<=x1;x+=.5)for(let z=z0;z<=z1;z+=.5){if(!M.inArena(x,z,.5))continue;for(const s of M.SL){if(s.nw||s.k==='r'||(b&&s.h<=b[2])||!(s.k==='c'?Math.hypot(x-s.cx,z-s.cz)<s.r:x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1))continue;if(Math.abs(GA.floorL(x,z,s.h)-s.h)<.01&&GA.freeAt(x,z,s.h,.5))b=[x,z,s.h]}}return b};
(async()=>{const br=await K.chromium.launch();let bad=0;const jobs=[];
 for(const m of MAPS)for(const f of FOES)jobs.push(async()=>{const {page,errs,ctx}=await K.open(br);await K.deploy(page,m,f);const hi=await page.evaluate(HIGH);
  const L=[];for(const [i,s] of [hi,...(SPOTS[m]||[])].entries()){const r=await page.evaluate(async([s,W,TM,BO])=>{const V=new GA.THREE.Vector3(),out=[];for(const w of W){GA.E.slice().forEach(GA.drop);GA.WP.length=0;GA.W.q.length=0;GA.W.n=w-1;if(BO&&w%5===0){GA.BMET.length=0;Object.values(GA.BPOOL).find(p=>p.includes(BO)).forEach(b=>b!==BO&&GA.BMET.push(b))}GA.startWave();if(GA.map.haz==='water'&&w<6)GA.H.wl=GA.map.watBase??GA.H.wl;const t0=GA.t,c0={...GA.CB},r0=GA.respawns;let dry=0,mx=0,acc=0,wet=0;const dt=1/30;
     while(GA.W.n===w&&GA.t-t0<TM&&(GA.E.length||GA.WP.length||GA.W.q.length)){Object.assign(GA.P,{x:s[0],z:s[1],y:s[2],vy:0,hp:1e6});GA.P.lastHurt=0;
      if((acc+=dt)>=.1){acc=0;let best=null,bd=80;for(const e of GA.E){if(e.rise<1||e.bur)continue;const d=Math.hypot(e.x-s[0],e.z-s[1],e.y-s[2]);const dq=d-(e.type==='medic'||e.type==='medevac'?25:0);if(dq<bd&&d<80&&(GA.losTo(e)||e.see||e.seeP)){bd=dq;best=e}}
       if(best){GA.P.yaw=Math.atan2(GA.P.x-best.x,GA.P.z-best.z);GA.hurtEnemy(best,best.T.boss?12:6,V.set(best.x,best.y+1,best.z));dry=0}else mx=Math.max(mx,dry+=.1)}
      GA.step(1,dt);if(GA.hzAtL(...[s[0],s[1],s[2]])&&(wet+=dt)>12)break}
     const left=GA.E.map(e=>e.type+'@'+[e.x,e.z,e.y].map(v=>v.toFixed(0)));out.push({w,t:Math.round(GA.t-t0),dry:Math.round(mx),cb:[GA.CB.walk-c0.walk,GA.CB.shot-c0.shot,GA.CB.mel-c0.mel,GA.CB.none-c0.none].join('/'),re:GA.respawns-r0,left:left.length?left.slice(0,4).join(' '):0,wet:wet>12,ok:wet>12||!left.length&&!GA.WP.length&&!GA.W.q.length});await new Promise(k=>setTimeout(k))}return out},[s,i?WAVES.slice(1,3):WAVES,+process.env.TM||240,process.env.BOSS]);
   const ok=r.every(o=>o.ok);if(!ok)bad++;console.log(ok?'ok  ':'BAD ',m,f,i?'old':'top',s.map(v=>+v.toFixed(1)).join(),r.map(o=>`w${o.w} ${o.t}s dry ${o.dry} cb ${o.cb} re ${o.re}${o.wet?' (spot under deep water: a player drowns there)':o.left?' LEFT '+o.left:''}`).join(' | '))}
  if(errs.length){bad++;console.log('ERRORS',m,f,errs.slice(0,3))}await ctx.close()});
 await Promise.all([0,1,2,3].map(async()=>{while(jobs.length)await jobs.shift()()}));console.log(bad?'FAILED '+bad:'all clear');await br.close();K.close();process.exit(bad?1:0)})();
