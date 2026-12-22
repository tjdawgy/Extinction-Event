// (GA v0.11) node dev/fix11test.js : the Breacher (and the other guns) on the Brood Queen's sac against her body, and the Arc Caster against the
// Sovereign's shield, both with real shots on Scorched Outpost. GA_ROOT=<folder> runs it on another build.
const K=require('./kit');
(async()=>{const br=await K.chromium.launch();let bad=0;const ck=(ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'BAD ',...a)};
 const {page,errs}=await K.open(br);await K.deploy(page,'outpost','bloomhost');
 const r=await page.evaluate(()=>{GA.hold(1);const V=new GA.THREE.Vector3(),M=GA.map.start,out=[];
  for(const g of ['breacher','grenade','gauss','rifle'])for(const [side,ang] of [['front',0],['side',Math.PI/2],['back',Math.PI]])for(const at of ['sac','body']){
   GA.E.slice().forEach(GA.drop);Object.assign(GA.P,{x:M[0],z:M[1],y:M[2],vy:0,rel:0,fcd:0,hp:1e6});const D=13,e=GA.makeEnemy('queen',M[0],M[1]-D,M[2]);e.rise=1;const o={x:e.x,z:e.z,y:e.y};
   GA.L.slots[1]=g;GA.L.cur=1;GA.L.ammo[g]=GA.GUNS[g].mag;GA.L.swapT=0;GA.showModel();const face=ang;let shot=0;const s0=GA.BST.sac;e.hp=1e5;let near=9;
   for(let i=0;i<120;i++){Object.assign(e,o,{cd:9,bcd:9,buC:9,stmCd:9,face});e.g.rotation.y=face;e.g.position.set(o.x,o.y,o.z);Object.assign(GA.P,{x:M[0],z:M[1],y:M[2],vy:0,hp:1e6});GA.E.slice().forEach(q=>q!==e&&GA.drop(q));
    if(at==='sac')GA.sacAt(e,V);else V.set(e.x,e.y+1.2,e.z);if(at==='sac')V.y+=.5;const dx=V.x-GA.P.x,dz=V.z-GA.P.z,dy=V.y-(GA.P.y+1.6),hd=Math.hypot(dx,dz);GA.P.yaw=Math.atan2(-dx,-dz);GA.P.pitch=Math.atan2(dy,hd)+(g==='grenade'?.21:0);
    if(i===3){GA.scene.updateMatrixWorld();GA.fire();shot=1}
    GA.step(1);for(const k of GA.RK){GA.sacAt(e,V);near=Math.min(near,V.distanceTo(k.m.position))}if(e.hp<1e5)break}
   out.push([g,side,at,Math.round(1e5-e.hp),GA.BST.sac>s0?'sac':'',+near.toFixed(1)])}return out});
 const T={};for(const [g,s,a,d,h] of r){T[g+s+a]=d;T[g+s+a+'h']=h}
 for(const g of ['breacher','grenade','gauss','rifle'])console.log(g,['front','side','back'].map(s=>`${s}: sac ${T[g+s+'sac']}${T[g+s+'sach']?'*':''} body ${T[g+s+'body']}${T[g+s+'bodyh']?'*':''}`).join(' | '));
 for(const s of ['front','side'])ck(T['breacher'+s+'sach']&&T['breacher'+s+'sac']>T['breacher'+s+'body']*1.2,'Breacher',s,'sac',T['breacher'+s+'sac'],'body',T['breacher'+s+'body']);ck(T.breacherbacksach&&T.breacherbacksac>=T.breacherfrontsac,'Breacher from behind (the sac covers her back: any hit there counts)',T.breacherbacksac);
 // the Sovereign: shield shot down to a half by each gun, then left alone: when does it start to come back
 const a=await page.evaluate(()=>{const M=GA.map.start,V=new GA.THREE.Vector3(),out={};for(const [g,again] of [['rifle',0],['arc',0],['arc',4]]){GA.E.slice().forEach(GA.drop);const e=GA.makeEnemy('sovereign',M[0],M[1]-12,M[2]);e.rise=1;e.g.scale.setScalar(1);e.sh=e.shMax*.5;e.shT=0;e.arcT=0;const o={x:e.x,z:e.z,y:e.y};
   GA.L.slots[1]=g;GA.L.cur=1;GA.L.ammo[g]=16;GA.L.swapT=0;GA.showModel();let t0=null,last=0,lo=1e9,n=0,max=0;
   for(let i=0;i<30*20;i++){Object.assign(e,o,{cd:9,bcd:9,stmCd:9,hp:1000});Object.assign(GA.P,{x:M[0],z:M[1],y:M[2],vy:0,hp:1e6,yaw:0,pitch:Math.atan2(e.T.size-1.6,12),fcd:0});GA.E.slice().forEach(q=>q!==e&&GA.drop(q));
    if(i===5||(again&&i>5&&i<30*14&&(i-5)%(30*again)===0)){const s0=e.sh;GA.scene.updateMatrixWorld();GA.fire();if(e.sh<s0){n++;t0=GA.t;lo=e.sh}}
    const b=e.sh;GA.step(1);if(e.sh>b+1&&t0!=null){last=GA.t-t0;break}}
   out[g+(again?' every '+again+' s':'')]={hits:n,back:last?+last.toFixed(1):'never'}}return out});
 console.log(JSON.stringify(a));ck(a.rifle.back>2.8&&a.rifle.back<3.3,'any gun: the shield starts back after 3 s',a.rifle.back);ck(a.arc.back>5.7&&a.arc.back<6.4,'Arc Caster: after 6 s',a.arc.back);ck(a['arc every 4 s'].hits===4&&a['arc every 4 s'].back>5.7,'an arc every 4 s keeps it off',JSON.stringify(a['arc every 4 s']));
 ck(!errs.length,'console errors',errs.length,errs.slice(0,2));await br.close();K.close();process.exit(bad?1:0)})();
