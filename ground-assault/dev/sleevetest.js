// Campaign, "The Lunch", shot 7: the next man rolls up his sleeve. Every tenth of a second: how many spots of either arm, hand or sleeve are inside his trunk, hips or a thigh (a spot is inside when
// that part's surface is there in all twelve directions round it), which must be none; with a folder also pictures from the shot's own camera, from above, from in front and from his right side.
// node dev/sleevetest.js [folder for the pictures] [every nth picture]
const K=require('./kit.js'),fs=require('fs');(async()=>{const b=await K.chromium.launch(),{page,errs}=await K.open(b);const out=process.argv[2],ev=+process.argv[3]||1;if(out)fs.mkdirSync(out,{recursive:true});
 await page.evaluate(()=>GA.cmpOpen('pipeline'));await page.waitForFunction(()=>GA.SCN&&GA.SCN.ready&&GA.SCN.next,null,{timeout:60000});await page.evaluate(()=>{GA.SCN.hold=1;GA.SCN.next.run(1e9)});
 const t0=await page.evaluate(()=>GA.SCN.sh.find(s=>s.name==='next').t0+5);let bad=0,worst=0;
 for(let i=0;i<40;i++){const v=i/10,r=await page.evaluate(([t])=>{const S=GA.SCN;S.seek(t);const m=S.S.LU.nxt,V=GA.THREE.Vector3;m.g.updateMatrixWorld(true);
   // a joint's own surface, in that joint's space
   const pts=(o,M)=>{const a=[];for(const c of o.children)if(c.isMesh&&c.visible){const p=c.geometry.attributes.position,ix=c.geometry.index,n=ix?ix.count:p.count;for(let i=0;i<n;i++)a.push(new V().fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(c.matrixWorld).applyMatrix4(M))}return a};
   const body=['tor','pel','thL','thR'].map(k=>{const g=m.J[k],M=new GA.THREE.Matrix4().copy(g.matrixWorld).invert();const T=pts(g,M);return {k,M,T,bb:new GA.THREE.Box3().setFromPoints(T)}});
   const inside=(b,p)=>{if(!b.bb.containsPoint(p))return false;let hit=0;for(let d=0;d<12;d++){const dx=Math.cos(d*Math.PI/6),dz=Math.sin(d*Math.PI/6);let h=0;for(let i=0;i<b.T.length&&!h;i+=3){const A=b.T[i],B=b.T[i+1],C=b.T[i+2];
      if((A.y<p.y)===(B.y<p.y)&&(A.y<p.y)===(C.y<p.y))continue;const L=[];for(const [P,Q] of [[A,B],[B,C],[C,A]])if((P.y<p.y)!==(Q.y<p.y)){const k=(p.y-P.y)/(Q.y-P.y);L.push([P.x+(Q.x-P.x)*k-p.x,P.z+(Q.z-P.z)*k-p.z])}
      const [a,c]=L,ca=dx*a[1]-dz*a[0],cc=dx*c[1]-dz*c[0];if((ca<0)===(cc<0))continue;const k=ca/(ca-cc),q=(a[0]+(c[0]-a[0])*k)*dx+(a[1]+(c[1]-a[1])*k)*dz;if(q>.002)h=1}
      if(!h)return false;hit++}return hit===12};
   const R={};for(const k of ['uaL','faL','haL','uaR','faR','haR']){const g=m.J[k],seen=new Set();let n=0,q=0;for(const p of pts(g,new GA.THREE.Matrix4())){const key=(p.x*120|0)+','+(p.y*120|0)+','+(p.z*120|0);if(seen.has(key))continue;seen.add(key);if(k[0]==='u'&&g.worldToLocal(p.clone()).y>-.12)continue;n++;
      if(body.some(b=>inside(b,p.clone().applyMatrix4(b.M))))q++}R[k]=[q,n]}
   const w=(k,l)=>{const p=new V(0,l,0).applyMatrix4(m.J[k].matrixWorld);return [p.x,p.y,p.z].map(v=>+v.toFixed(2))};
   return {R,J:{shR:w('uaR',0),elR:w('faR',0),wrR:w('haR',0),shL:w('uaL',0),elL:w('faL',0),wrL:w('haL',0)}}},[t0+v]);
  const s=Object.entries(r.R).filter(e=>e[1][0]).map(([k,q])=>k+' '+q[0]+'/'+q[1]);let n=0;for(const k in r.R)n+=r.R[k][0];if(n)bad++;worst=Math.max(worst,n);console.log(v.toFixed(1),s.length?s.join('  '):'clear',process.env.V?JSON.stringify(r.J):'');
  if(out&&i%ev===0){await page.screenshot({path:`${out}/${String(i).padStart(2,'0')}a.png`});for(const [n,c] of [['b',[[-4.45,2.6,-1.85],[-4.15,.9,-1.90],50]],['c',[[-5.6,1.25,-2.0],[-4,.95,-1.95],50]],['d',[[-4.5,1.3,-3.3],[-4.05,.95,-1.95],50]]]){await page.evaluate(c=>{const S=GA.SCN,cam=S.S.cam;cam.position.set(...c[0]);cam.lookAt(...c[1]);cam.fov=c[2];cam.updateProjectionMatrix();cam.updateMatrixWorld(true);S.R.render(S.S.scene,cam)},c);await page.screenshot({path:`${out}/${String(i).padStart(2,'0')}${n}.png`})}}}
 console.log(bad?`FAILED: ${bad} of 40 moments, at most ${worst} spots inside`:'OK: nothing inside his body in 40 moments',errs.slice(0,3));await b.close();K.close();process.exit(bad||errs.length?1:0)})();
