// (GA v0.10) the upgrades, headless 844x390 with touch: node dev/uptest.js [cards,nums,fuzz,shots] (default all; parts can run side by side)   prints PASS/FAIL per check
// cards after every 3rd wave and boss wave (tapped for real), every upgrade's number measured through the game's own functions, the caps, how often
// rares appear, a boss wave's rare-only pick, a jump fuzz with Spring Legs at 3. shots writes the card and pause screenshots
const K=require('./kit');const OUT=require('path').join(__dirname,'..','screenshots');
(async()=>{const br=await K.chromium.launch();const PART=(process.argv[2]||'cards,nums,fuzz,shots').split(','),on=k=>PART.includes(k);let bad=0;const ck=(n,ok,x)=>{if(!ok)bad++;console.log((ok?'PASS ':'FAIL ')+n+(x!==undefined?'  '+JSON.stringify(x):''))};
 const errs=[];
 // 1. (GA v0.16) cards after waves 3, 6, 9 and every boss wave (rares only: 5, 10, 15), and after no other; tapped by touch, at three sizes; the match goes on after the pick
 if(on('cards'))await Promise.all([[844,390,'outpost','bloomhost'],[667,375,'spire','axiarchs'],[844,390,'isle','lastfist']].map(async([w,h,map,foe])=>{const o=await K.open(br,{w,h,dsf:2});errs.push(o.errs);const {page}=o;await K.deploy(page,map,foe,0);
  // clears wave n: stops at the cards, or when the next wave has begun without any
  const clear=n=>page.evaluate(n=>{const V=new GA.THREE.Vector3();for(let i=0;i<30*400&&GA.state==='play'&&GA.W.n<=n;i++){GA.P.hp=Math.max(GA.P.hp,60);GA.P.inv=1;for(const e of GA.E.slice())if(e.rise>=1&&!e.bur)GA.hurtEnemy(e,1e5,V.set(e.x,e.y+1,e.z));GA.step(1);}return {s:GA.state,n:GA.W.n,cards:GA.U.cards.slice(),rare:GA.U.cards.map(c=>!!GA.UPS[c].rare)}},n);
  let took=0,ok=true;const seen=[];for(let n=1;n<=15;n++){const r=await clear(n),due=n%3===0||n%5===0;seen.push(n+(r.s==='pick'?r.rare.every(Boolean)?':rare':':cards':''));
   if((r.s==='pick')!==due||r.n!==(due?n:n+1)){ok=false;ck(`wave ${n} ${map}`,false,r);if(r.s!=='pick')continue}if(!due)continue;
   const box=await page.evaluate(()=>[...document.querySelectorAll('.uc')].map(b=>{const r=b.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round).concat(b.scrollHeight<=b.clientHeight+1&&b.scrollWidth<=b.clientWidth+1?1:0)}));
   const fit=box.every(b=>b[0]>=0&&b[1]>=20&&b[2]<=w&&b[3]<=h&&b[4]);if(on('shots')&&n===3)await page.screenshot({path:`${OUT}/upgrade-cards-${w}x${h}-${foe}.png`});
   const b=box[took%box.length],early=await page.evaluate(()=>{GA.U.at=performance.now();GA.pickUp(GA.U.cards[0]);return GA.state});
   await page.waitForTimeout(560);await page.touchscreen.tap((b[0]+b[2])/2,(b[1]+b[3])/2);await page.waitForTimeout(60);took++;
   const a=await page.evaluate(()=>({s:GA.state,t:Object.values(GA.U.t).reduce((x,y)=>x+y,0)}));
   if(!(new Set(r.cards).size===r.cards.length&&r.cards.length&&fit&&early==='pick'&&a.s==='play'&&a.t===took&&(n%5||r.rare.every(Boolean)))){ok=false;ck(`cards wave ${n} ${map}`,false,{r,box,a,early,took})}}
  ck(`cards only after waves 3 6 9 12 and boss waves (rares), tapped, ${w}x${h} ${map}/${foe}`,ok&&took===7,seen.join(' '));await o.ctx.close()}));
 // 2. numbers
 if(on('nums')){const o=await K.open(br,{dsf:2});errs.push(o.errs);const {page}=o;await K.deploy(page,'outpost','bloomhost');
 const R=await page.evaluate(()=>{const out=[],V=new GA.THREE.Vector3(),{P,U,L,GUNS}=GA,near=(a,b,t)=>Math.abs(a-b)<=(t||.02)*Math.max(1,Math.abs(b)),ck=(n,ok,x)=>out.push([n,!!ok,x]);
  GA.hold(1);GA.E.slice().forEach(GA.drop);const M=GA.map.start,home=()=>Object.assign(P,{x:30,z:0,y:0,vy:0,hp:100,yaw:0,pitch:0,ground:true,jumps:0,lastHurt:9,inv:0,adr:0,grd:0,rel:0,cr:0});
  const S=(id,n)=>{GA.upReset();home();for(let i=0;i<n;i++)GA.takeUp(id)};
  const gun=(id)=>{const G=GUNS[id];L.slots[G.slot]=id;L.cur=G.slot;L.swapT=0;GA.fillAll(id);GA.showModel()};
  // caps
  for(const id of GA.UP_IDS){GA.upReset();const T=GA.UPS[id];if(T.ok&&!T.ok()){ck('not offered here: '+id,!GA.takeUp(id));continue}let k=0;while(GA.takeUp(id))k++;ck('cap '+id,k===T.max&&!GA.upOk(id)&&k===(T.rare||id==='crouch'?1:3),k)}
  // tough
  S('tough',1);ck('tough +20 now and max',P.hp===120&&GA.maxHp()===120);S('tough',3);ck('tough x3',GA.maxHp()===160);P.hp=150;P.lastHurt=9;GA.step(90);ck('regen up to the new max',near(P.hp,160,.001),P.hp);
  // reload time
  const relTime=()=>{gun('rifle');L.ammo.rifle=1;GA.reload();let t=0;while(P.rel>0&&t<9){GA.step(1,1/120);t+=1/120}return t};
  S('hands',0);const r0=relTime();S('hands',1);const r1=relTime();S('hands',3);const r3=relTime();ck('quick hands reload s',near(r1/r0,.8)&&near(r3/r0,.512),[r0,r1,r3].map(v=>+v.toFixed(2)));
  // jump heights
  const dj=(nj)=>{home();GA.step(3);let top=0,j=1;const y0=P.y;GA.jump();for(let i=0;i<600;i++){GA.step(1,1/240);top=Math.max(top,P.y-y0);if(P.vy<=.05&&j<nj){if(GA.jump())j++;else j=99}if(P.ground&&i>9)break}return top};
  S('spring',0);const j0=dj(2);const js=[1,2,3].map(n=>{S('spring',n);return dj(2)});ck('spring legs double jump m',js.every((v,i)=>near(v/j0,1+.25*(i+1),.02)),[j0,...js].map(v=>+v.toFixed(2)));
  S('air',0);const t0=dj(3);S('air',1);ck('air jump: a third jump',dj(3)>t0+1.5,[t0,dj(3)].map(v=>+v.toFixed(2)));
  // speed (walk, sprint, crouched, adrenaline)
  const walk=(sec)=>{const x=P.x,z=P.z;GA.move(0,-1);GA.step(Math.round(sec*60),1/60);GA.move(0,0);return Math.hypot(P.x-x,P.z-z)/sec};
  const sp=(f)=>{home();P.z=8;if(f)f();return walk(.8)};
  S('fleet',0);const w0=sp();S('fleet',1);const w1=sp();S('fleet',3);const w3=sp();ck('fleet foot walk m/s',near(w1/w0,1.1)&&near(w3/w0,1.3),[w0,w1,w3].map(v=>+v.toFixed(2)));
  const spr=()=>{home();P.z=8;GA.joyId=1;GA.jr=1;GA.move(0,-1);GA.step(20,1/60);const v=walk(.6);GA.joyId=null;GA.jr=0;GA.step(30);return v};S('fleet',0);const s0=spr();S('fleet',1);const s1=spr();ck('fleet foot sprint m/s',near(s1/s0,1.1)&&s0>10,[s0,s1].map(v=>+v.toFixed(2)));
  S('crouch',0);const c0=sp(()=>GA.setCrouch(1));S('crouch',1);const c1=sp(()=>GA.setCrouch(1));GA.setCrouch(0);ck('crouch runner m/s',near(c0/w0,.5)&&near(c1/w0,1),[c0,c1].map(v=>+v.toFixed(2)));
  // recoil and spread
  S('steady',0);const k0=GA.recM();S('steady',1);const k1=GA.recM();S('steady',3);ck('steady aim',k0===1&&near(k1,.8)&&near(GA.recM(),.512));
  {const spread=()=>{gun('mpistol');GA.hold(1);const e=GA.makeEnemy('warden',30,-14,0);e.rise=1;let s=0,n=0;const hs=[];const of=GA.scene.add;const G=GUNS.mpistol;home();GA.step(1);const q=GA.THREE.Raycaster.prototype.set;GA.THREE.Raycaster.prototype.set=function(o,d){hs.push(d.clone());return q.call(this,o,d)};for(let i=0;i<300;i++){hs.length=0;GA.shootBullets(G);const f=new GA.THREE.Vector3(0,0,-1);const d=hs[hs.length-1];s+=d.angleTo(f)**2;n++}GA.THREE.Raycaster.prototype.set=q;GA.drop(e);return Math.sqrt(s/n)};
   GA.E.slice().forEach(GA.drop);S('steady',0);const a=spread();S('steady',1);const b=spread();ck('steady aim measured spread rad',near(b/a,.8,.12),[a,b].map(v=>+v.toFixed(4)))}
  // magazines
  S('mags',1);const m1=Object.fromEntries(Object.keys(GUNS).map(k=>[k,GA.magOf(k)]));ck('deep mags +30% (at least +1)',Object.keys(GUNS).every(k=>m1[k]===Math.max(GUNS[k].mag+1,Math.round(GUNS[k].mag*1.3))),m1);S('mags',3);gun('rifle');L.ammo.rifle=0;GA.reload();GA.step(60);ck('deep mags x3 reload fills 57',L.ammo.rifle===57,L.ammo.rifle);
  // regen
  const regen=()=>{home();P.hp=40;P.lastHurt=0;let t=0;while(P.hp<=40.001&&t<9){GA.step(1,1/60);t+=1/60}const h=P.hp;GA.step(60,1/60);return [t,P.hp-h].map(v=>+v.toFixed(2))};
  const g=[0,1,2,3].map(n=>{S('wind',n);return regen()});ck('second wind [delay s, hp/s]',near(g[0][0],4)&&near(g[1][0],2,.03)&&near(g[2][0],1,.04)&&near(g[3][0],.5,.05)&&near(g[1][1]/g[0][1],1.5)&&near(g[3][1]/g[0][1],2.5),g);
  // swap
  const swap=()=>{home();gun('rifle');L.cur=1;L.swapT=0;GA.swapGun();let t=0;while(L.swapT>0&&t<3){GA.step(1,1/240);t+=1/240}return [+t.toFixed(3),L.cur]};S('swap',0);const q0=swap();S('swap',1);const q1=swap();S('swap',3);const q3=swap();ck('swap master s',near(q1[0]/q0[0],.5,.03)&&near(q3[0],.05,.01)&&q3[1]===0,[q0,q1,q3]);
  // damage by gun, on a Chitin Warden
  const hit=(src,d,type,sh)=>{const e=GA.makeEnemy(type||'warden',30,-10,0);e.rise=1;const h=e.hp,s=e.sh||0;if(sh===0)e.sh=0;GA.DSRC=src;GA.hurtEnemy(e,d,V.set(e.x,.1,e.z));GA.DSRC='';const r=[h-e.hp,s-(e.sh||0)];GA.drop(e);return r};
  S('light',1);ck('light specialist',near(hit('pistol',22)[0],27.5)&&near(hit('rifle',14)[0],14));S('heavy',1);ck('heavy specialist',near(hit('rifle',14)[0],16.1)&&near(hit('pistol',22)[0],22));
  S('over',2);ck('overkill x2 every gun',Object.keys(GUNS).every(k=>near(hit(k,10)[0],13)));S('over',1);GA.takeUp('heavy');ck('overkill and heavy multiply',near(hit('gauss',100)[0],132.25));
  // every gun's real shot does more: fired at a Chitin Warden 4 m ahead
  const shot=id=>{GA.E.slice().forEach(GA.drop);home();P.fcd=0;P.z=10;gun(id);GA.step(1);const e=GA.makeEnemy('warden',30,5.5,0);e.rise=1;e.hp=1e5;e.T=Object.assign({},e.T,{spd:0,dmg:0});GA.step(1);GA.scene.updateMatrixWorld();GA.firing=true;GA.step(GUNS[id].charge?6:GUNS[id].spin?20:1);GA.firing=false;GA.step(GUNS[id].disc||GUNS[id].lob||GUNS[id].rocket?40:4);const d=1e5-e.hp;GA.drop(e);P.hp=100;return d};
  const A=id=>{let s=0;for(let i=0;i<4;i++)s+=shot(id);return s/4};GA.upReset();const base={};for(const id in GUNS)base[id]=A(id);S('over',3);const up={};for(const id in GUNS)up[id]=+(A(id)/base[id]).toFixed(2);ck('overkill x3 through every gun\'s own shot (1.45)',Object.entries(up).every(([k,v])=>Math.abs(v-1.45)<(k==='scatter'?.25:.08)),up);
  // blast shield: a rocket at your feet, a hazard
  const own=()=>{home();GA.DSRC='breacher';GA.blast(P.x+1,.2,P.z,GUNS.breacher);GA.DSRC='';return 100-P.hp};S('blast',0);const b0=own();S('blast',1);const b1=own();ck('blast shield own rocket',near(b1/b0,.5),[b0,b1].map(v=>+v.toFixed(1)));
  {const met=()=>{home();GA.H.mets.push({x:P.x,z:P.z,y:.05,t:.001,g:new GA.THREE.Group(),inn:new GA.THREE.Group(),rock:new GA.THREE.Group()});GA.step(1);return 100-P.hp};S('blast',0);const a=met();S('blast',1);const b=met();S('blast',3);const c=met();ck('blast shield meteor',near(a,30)&&near(b,22.5)&&near(c,12.66),[a,b,c])}
  // vampire, adrenaline
  S('vamp',2);P.hp=50;P.lastHurt=0;hit('rifle',9999);ck('vampire x2 heals 10',near(P.hp,60),P.hp);S('adr',1);hit('rifle',9999);const v1=sp(()=>{P.adr=3});const adr=near(v1/w0,1.25);P.adr=.05;GA.step(4);ck('adrenaline 25%, ends',adr&&near(sp()/w0,1),+v1.toFixed(2));
  // scavenger
  {S('scav',1);let n=0;for(let i=0;i<1500;i++){hit('rifle',9999);n+=GA.HPK.length;GA.HPK.splice(0).forEach(k=>GA.scene.remove(k.g))}ck('scavenger drops 20%',n/1500>.165&&n/1500<.235,n/1500);while(!GA.HPK.length)hit('rifle',9999);const k=GA.HPK[0];P.x=k.x;P.z=k.z;P.y=k.y;P.hp=50;P.lastHurt=0;GA.step(1);ck('health pack +15',near(P.hp,65)&&!GA.HPK.length,P.hp)}
  // last stand
  S('stand',1);GA.hurtPlayer(500);const a1=[P.hp,GA.state];GA.hurtPlayer(500);const a2=P.hp;let tt=0;while(P.inv>0&&tt<9){GA.step(1,1/60);tt+=1/60}ck('last stand: 1 health, 3 s unhurtable, once',a1[0]===1&&a1[1]==='play'&&a2===1&&near(tt,3)&&GA.U.used===1,+tt.toFixed(2));
  // guard plate
  S('guard',1);GA.hurtPlayer(30);const h1=P.hp;GA.hurtPlayer(5);const h2=P.hp;GA.hurtPlayer(30);const h3=P.hp;P.hp=100;let tg=0;while(P.grd>0&&tg<30){GA.step(1);tg+=1/30}P.hp=100;GA.hurtPlayer(5);const h4=P.hp;GA.hurtPlayer(30);ck('guard plate',h1===100&&h2===95&&h3===65&&near(tg,15,.01)&&h4===95&&P.hp===95,[h1,h2,h3,+tg.toFixed(1),h4,P.hp]);
  // self loader
  S('load',1);gun('pistol');gun('rifle');L.ammo.pistol=2;GA.step(50);const l1=L.ammo.pistol;GA.step(14);ck('self loader after 2 s',l1===2&&L.ammo.pistol===12);
  // headhunter through real shots at the head
  {const hs=(id)=>{home();P.z=10;gun(id);const e=GA.makeEnemy('warden',30,0,0);e.rise=1;e.hp=1e5;e.T=Object.assign({},e.T,{spd:0});GA.step(1);GA.scene.updateMatrixWorld();const bb=new GA.THREE.Box3();e.hits.forEach(h=>bb.expandByObject(h));const y=bb.max.y-.1*(bb.max.y-bb.min.y);P.pitch=Math.atan2(y-1.6,10);P.yaw=0;if(id==='longshot')GA.zoomSet(1);GA.step(1,1e-4);GA.scene.updateMatrixWorld();e.hp=1e5;GA.DSRC=id;GA.shootBullets(GUNS[id]);GA.DSRC='';const d=1e5-e.hp;GA.zoomSet(0);GA.drop(e);return +d.toFixed(1)};
   S('head',0);const a=[hs('rifle'),hs('longshot')];S('head',1);const b=[hs('rifle'),hs('longshot')];ck('headhunter rifle/longshot',near(a[0],14)&&near(a[1],300)&&near(b[0],17.5)&&near(b[1],375),[a,b])}
  // chain reaction
  {S('chain',1);let n0=GA.U.booms||0,k=600;for(let i=0;i<k;i++){hit('rifle',9999);if(i%20===0)GA.step(6)}GA.step(10);const r=(GA.U.booms-n0)/k;P.hp=100;const e=GA.makeEnemy('warden',30,-10,0);e.rise=1;const h=e.hp;P.x=30;P.z=-8;e.cd=9;GA.CQ.push([31,1,-10,.01]);GA.step(1);ck('chain reaction 25%, hurts others, not you',r>.2&&r<.3&&h-e.hp>25&&P.hp===100,[r,h-e.hp,P.hp]);GA.drop(e)}
  // Salvager (Bandolier: shoptest.js)
S('salv',3);{const a=P.scr;hit('rifle',9999);const v=P.scr-a;S('salv',0);const b=P.scr;hit('rifle',9999);ck('salvager x3: +75% scrap',near(v,(P.scr-b)*1.75),[v,P.scr-b])}
  // rares
  GA.upReset();let rr=0,cards=0,dup=0;for(let i=0;i<6000;i++){const c=GA.upCards(false);cards+=c.length;if(new Set(c).size!==3)dup++;rr+=c.filter(x=>GA.UPS[x].rare).length}ck('rares appear less often (share of cards)',rr/cards>.1&&rr/cards<.14&&!dup,+(rr/cards).toFixed(3));
  let ok=1;for(let i=0;i<500;i++)if(!GA.upCards(true).every(x=>GA.UPS[x].rare))ok=0;ck('boss pick is rare-only',ok);
  // nothing left you can't take; everything taken -> no cards
  {let bad=0;for(let r=0;r<200;r++){GA.upReset();for(let i=0;i<90;i++){const c=GA.upCards(i%5===4);if(!c.length)break;if(c.some(x=>!GA.upOk(x)))bad++;if(!GA.takeUp(c[Math.random()*c.length|0]))bad++}}ck('200 random runs to an empty pool: never a card you can\'t take',!bad&&GA.upCards(false).length===0)}
  GA.upReset();return out});
 for(const [n,ok,x] of R)ck(n,ok,x);
 // Axiarch shields and Titan armour
 for(const [foe,type] of [['axiarchs','bastion'],['lastfist','titan']]){const p=await K.open(br);errs.push(p.errs);await K.deploy(p.page,'outpost',foe);const r=await p.page.evaluate(t=>{const V=new GA.THREE.Vector3();const f=(src)=>{const e=GA.makeEnemy(t,0,20,0);e.rise=1;const h=e.hp+(e.sh||0);GA.DSRC=src;GA.hurtEnemy(e,20,V.set(0,1,20));GA.DSRC='';const d=h-e.hp-(e.sh||0);GA.drop(e);return +d.toFixed(2)};const a=[f('rifle'),f('gauss')];GA.takeUp('breaker');return [a,[f('rifle'),f('gauss')]]},type);ck('shield breaker '+type,Math.abs(r[1][0]/r[0][0]-1.3)<.01&&Math.abs(r[1][1]/r[0][1]-1.3)<.01,r);await p.ctx.close()}
 }
 // Spring Legs x3 + Air Jump: 3 minutes of jumping about on each map, never left inside a wall or off the map
 if(on('fuzz'))for(const m of ['outpost','rift','ruins','isle','cliff','spire','arcology','clinic']){const p=await K.open(br);errs.push(p.errs);await K.deploy(p.page,m,'bloomhost');const r=await p.page.evaluate(()=>{for(let i=0;i<3;i++)GA.takeUp('spring');GA.takeUp('air');GA.hold(1);let bad=0,maxY=0,ex=[];for(let s=0;s<360;s++){GA.P.hp=100;GA.P.inv=9;GA.P.yaw=Math.random()*6.28;GA.move(0,-1);GA.jump();for(let k=0;k<30;k++){if(k===10||k===20)GA.jump();GA.step(1);maxY=Math.max(maxY,GA.P.y);
    if(GA.P.ground&&(!isFinite(GA.P.y)||GA.P.y<GA.map.g0-.1||!GA.map.inArena(GA.P.x,GA.P.z,-.6))){bad++;ex.push([GA.P.x,GA.P.y,GA.P.z])}}}
   return {bad,maxY:+maxY.toFixed(1),ex:ex.slice(0,3)}});ck('jump fuzz '+m,!r.bad,r);await p.ctx.close()}
 if(on('shots')){const p=await K.open(br,{w:667,h:375,dsf:2});await K.deploy(p.page,'outpost','bloomhost');await p.page.evaluate(()=>{for(const id of ['tough','tough','hands','vamp','mags','mags','mags','light','scav','spring','stand','head','chain','wind'])GA.takeUp(id);GA.step(80)});await p.page.waitForTimeout(200);await p.page.screenshot({path:OUT+'/upgrade-hud-667x375.png'});await p.page.evaluate(()=>GA.pauseGame());await p.page.waitForTimeout(200);await p.page.screenshot({path:OUT+'/upgrade-pause-667x375.png'});
  await p.page.evaluate(()=>{document.getElementById('resume').click();GA.W.n=5;GA.openUp(true)});await p.page.waitForTimeout(200);await p.page.screenshot({path:OUT+'/upgrade-cards-rare.png'});
  errs.push(p.errs)}
 ck('no console errors',errs.every(e=>!e.length),errs.flat().slice(0,5));console.log(bad?bad+' FAILED':'ALL PASSED');await br.close();K.close()})();
