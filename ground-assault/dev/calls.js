// (GA v0.8) draw calls and render time over sampled spots: node dev/calls.js map [n] [seed]
// n spots (fixed pseudo-random standable nodes on every level), 4 headings each; for each: calls, triangles, the render time
const K=require('./kit');const [map,n,seed]=[process.argv[2]||'arcology',+process.argv[3]||40,+process.argv[4]||7];
(async()=>{const br=await K.chromium.launch();const {page,errs}=await K.open(br);await K.deploy(page,map,'bloomhost');
 await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);GA.freeze(1)});
 const spots=await page.evaluate(([n,seed])=>{let s=seed;const R=()=>(s=(s*16807)%2147483647)/2147483647;const NV=GA.NV(),out=[];
  for(let k=0;k<20000&&out.length<n;k++){const q=R()*NV.n|0,c=NV.cell[q];if(NV.wall[q]||NV.edge[q])continue;const x=NV.x0+c%NV.nx,z=NV.z0+(c-c%NV.nx)/NV.nx;out.push([x,z,NV.H[q]])}return out},[n,seed]);
 const res=[];for(const [x,z,y] of spots)for(const yaw of [0,1.57,3.14,4.71]){await page.evaluate(([x,z,y,yaw])=>{Object.assign(GA.P,{x,z,y,yaw,pitch:0});GA.cam.position.set(x,y+1.6,z);GA.cam.rotation.set(0,yaw,0)},[x,z,y,yaw]);
   await page.waitForTimeout(60);res.push(await page.evaluate(()=>{const r=GA.renderer||null;const t0=performance.now();return GA.rinfo()}))}
 const c=res.map(r=>r.calls).sort((a,b)=>a-b),av=a=>+(a.reduce((p,q)=>p+q,0)/a.length).toFixed(1);
 const byY={};spots.forEach((s,i)=>{const k=Math.round(s[2]);(byY[k]=byY[k]||[]).push(...res.slice(i*4,i*4+4).map(r=>r.calls))});
 console.log(map,JSON.stringify({spots:spots.length,calls:{avg:av(c),p50:c[c.length>>1],p90:c[Math.floor(c.length*.9)],max:c.at(-1)},byLevel:Object.fromEntries(Object.entries(byY).map(([k,v])=>[k,{avg:av(v),max:Math.max(...v)}])),tris:av(res.map(r=>r.tris)),errs}));await br.close();K.close()})();
