// GA v0.17: The Spire's lava never cuts dry ground off. At every step of its growth (not only at its stages), from every dry spot of the ground floor: can small and big bodies
// walk up the tower? Then it is played: how fast its edge runs, whether you and an enemy at the far south end get away, and pictures of the stages.   node dev/lavatest.js [shots]
const K=require('./kit');(async()=>{const br=await K.chromium.launch(),{page,errs}=await K.open(br);await K.deploy(page,'spire','lastfist');let bad=0;const ok=(c,t)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+t)};
 const R=await page.evaluate(()=>{const NV=GA.map.NV,H=GA.H,out=[];GA.hold(1);let base=null;
  for(let L=0;L<=130;L=+(L+(L<14?.5:L<30?.1:.5)).toFixed(2)){H.lr=H.lr1=L;NV.hk=null;GA.navF(.4).t=-9;GA.navF(.4);const row={L:+L.toFixed(1),dry:0,small:0,big:0};
   for(const big of [0,1]){const ok=n=>!NV.hz[n]&&(!big||!NV.wall[n]||NV.H[n]>.3),D=new Uint8Array(NV.n),q=[];for(let n=0;n<NV.n;n++)if(NV.H[n]>2.9&&NV.H[n]<3.1&&Math.abs(GA.ncx(n))<20&&Math.abs(GA.ncz(n))<23&&ok(n)){D[n]=1;q.push(n)}
    for(let i=0;i<q.length;i++)for(let k=NV.rs[q[i]];k<NV.rs[q[i]+1];k++){const u=NV.rd[k];if(!D[u]&&ok(u)&&NV.H[u]<3.1){D[u]=1;q.push(u)}}
    const cut=[];for(let n=0;n<NV.n;n++)if(NV.H[n]<.3&&ok(n)){if(!big)row.dry++;if(!D[n])cut.push(n)}if(!L){base=base||[];base[big]=new Set(cut)}row[big?'big':'small']=cut.filter(n=>!base[big].has(n)).length}
   out.push(row)}
  return {out,b0:base.map(s=>s.size),max:GA.map.lG.max}});
 const worst=k=>R.out.reduce((a,r)=>r[k]>a[k]?r:a);ok(!worst('small').small,`small bodies: ${R.out.length} levels from 0 to 130, dry spots cut off at the worst: ${worst('small').small} (level ${worst('small').L}); never joined even with no lava: ${R.b0[0]}`);
 ok(!worst('big').big,`big bodies: cut off at the worst: ${worst('big').big} (level ${worst('big').L}); never joined with no lava: ${R.b0[1]}`);
 console.log('dry ground spots at 0, 14, 30, 130: '+[0,14,30,130].map(v=>R.out.find(r=>r.L>=v).dry).join(', ')+`; the longest walk from the north ramp: ${R.max.toFixed(0)} m`);
 // played: the second stage, you and four enemies at the south end. You walk (no sprint) along the enemies' own routes to the nearest ramp
 const PL=await page.evaluate(()=>{const H=GA.H,out=[];GA.WAVES;for(const [x,z,no] of [[0,55,0],[55,55,1],[-55,55,1],[10,28,0],[45,30,1],[20,52,0]]){GA.resetHaz();GA.drop&&GA.E.slice().forEach(GA.drop);H.ls=1;H.lr=H.lr1=14;GA.W.n=8;GA.W.brk=0;
   Object.assign(GA.P,{x,z,y:0,vy:0,hp:100});const NV=GA.map.NV;let up=0,dmg=0,t=0;const goal=no?GA.nodeOf(50*Math.sign(x),-36,0):GA.nodeOf(0,20,3),F=GA.goalField(goal);GA.W.q=[[]];
   for(;t<30&&!up;t+=1/30){const n=GA.nodeOf(GA.P.x,GA.P.z,GA.P.y);let b=-1,bd=F.dist?F.dist[n]:F[n];const D=F.dist||F;for(let k=NV.es[n];k<NV.es[n+1];k++)if(D[NV.ed[k]]<bd){bd=D[NV.ed[k]];b=NV.ed[k]}
    if(b>=0&&H.lst!=='idle'){const dx=GA.ncx(b)-GA.P.x,dz=GA.ncz(b)-GA.P.z,l=Math.hypot(dx,dz)||1;GA.P.x+=dx/l*5/30;GA.P.z+=dz/l*5/30}const h0=H.pDmg;GA.W.n=8;GA.step(1);dmg+=H.pDmg-h0;GA.P.hp=100;GA.E.slice().forEach(GA.drop);if(GA.P.y>2.5||(no&&H.lst==='idle'&&H.ls===2&&!GA.hzAtL(GA.P.x,GA.P.z,GA.P.y)))up=t}
   out.push({from:[x,z],up:+(+up).toFixed(1),dmg})}GA.resetHaz();return out});
 ok(PL.every(p=>p.up&&!p.dmg),'the second stage, walking 5 m/s from the moment it is announced, up the south ramp or (the corners) north: '+PL.map(p=>`(${p.from}) safe in ${p.up} s, ${p.dmg} damage`).join('; '));
 if(process.argv[2]){await page.evaluate(()=>{const o=GA.P;setInterval(()=>o.hp=100,50)});for(const [n,l,l1,st] of [['a',14,30,'warn'],['b',22,30,'grow'],['c',30,30,'idle'],['d',70,130,'grow']]){await page.evaluate(([l,l1,st])=>{GA.resetHaz();GA.hold(1);const H=GA.H;H.ls=9;H.lst='idle';H.lr0=l;H.lr=l;H.lr1=l1;Object.assign(GA.P,{x:0,z:-8,y:6,vy:0});GA.step(1);if(st!=='idle'){GA.map.lwF.visible=true}GA.map.lfK=0;GA.step(1);if(st==='warn')GA.lavaSheet(GA.map.lwF,GA.lavaD(l1),GA.lavaD(14));GA.freeze(true);window.TOP=1;
   const c=GA.cam;c.fov=60;c.far=400;GA.scene.fog&&(GA.scene.fog.far=900,GA.scene.fog.near=800);c.updateProjectionMatrix()},[l,l1,st]);
   await page.evaluate(()=>{const c=GA.cam,r=GA.scene.onBeforeRender;GA.scene.onBeforeRender=()=>{c.position.set(0,78,62);c.lookAt(0,0,12);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert()}});await page.waitForTimeout(400);await page.screenshot({path:(process.env.OUT||'/tmp')+'/lava-'+n+'.png'});await page.evaluate(()=>{GA.freeze(false);GA.scene.onBeforeRender=()=>{}})}}
 ok(!errs.length,'no console errors'+(errs[0]||''));console.log(bad?bad+' FAILED':'ALL PASSED');await br.close();K.close()})();
