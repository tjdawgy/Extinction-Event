// GA v0.16.1: finds the pylons' spots for every map (the PYLS table in index.html is its output).
// A spot: flat open ground with 2.6 m clear all round and 5 m of headroom, dry in the worst state of the map's hazard, away from lockers, stations, doors, spawn
// spots and the start, with its mirror image; and with every chosen pylon standing, small and big bodies still reach everything they reached before.
const K=require('./kit.js');
const FIND=()=>{const M=GA.map,NV=GA.NV(),H=GA.H,nx=n=>NV.x0+(NV.cell[n]%NV.nx),nz=n=>NV.z0+Math.floor(NV.cell[n]/NV.nx);
 const wet=new Uint8Array(NV.n),states=[()=>{}];
 if(M.haz==='water')states.push(()=>{H.wl=H.w0=H.w1=Math.max(...(M.watStages||GA.HZ.wat.stages).map(s=>s[1]))});
 if(M.haz==='lava')for(const c of [0,1])states.push(()=>{H.lv.st='on';H.lv.ch=c});
 if(M.haz==='lavarise')states.push(()=>{H.lr=H.lr1=130});
 for(const f of states){f();for(let n=0;n<NV.n;n++)if(GA.hzAtL(nx(n),nz(n),NV.H[n],1)||(M.haz==='water'&&H.wl>NV.H[n]+.05))wet[n]=1}
 const door=new Set();if(M.doors)for(const d of M.doors)for(const n of d.nd)door.add(n);const dN=[...door];
 const S0=GA.nodeOf(M.start[0],M.start[1],M.start[2]);
 const go=(bl,rev,s)=>{const R=new Uint8Array(NV.n);if(bl[s])return R;const q=[s];R[s]=1;const S=rev?NV.rs:NV.es,D=rev?NV.rd:NV.ed;for(let h=0;h<q.length;h++){const v=q[h];for(let k=S[v];k<S[v+1];k++){const u=D[k];if(!R[u]&&!bl[u]){R[u]=1;q.push(u)}}}return R};
 const both=(bl,s)=>{const a=go(bl,0,s),b=go(bl,1,s);for(let n=0;n<NV.n;n++)a[n]&=b[n];return a};
 const none=new Uint8Array(NV.n),main=both(none,S0);
 let sb=S0;if(NV.wall[sb]){let bd=1e9;for(let n=0;n<NV.n;n++)if(!NV.wall[n]&&main[n]){const d=Math.hypot(nx(n)-M.start[0],nz(n)-M.start[1],NV.H[n]-M.start[2]);if(d<bd){bd=d;sb=n}}}
 const mainB=both(NV.wall,sb);
 const at=(x,z,h,r)=>{const L=[];for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const a=Math.round(x-NV.x0)+i,b=Math.round(z-NV.z0)+j;if(a<0||b<0||a>=NV.nx||b>=NV.nz)continue;const c=b*NV.nx+a;for(let n=NV.cs[c];n<NV.cs[c+1];n++)if(Math.hypot(nx(n)-x,nz(n)-z)<r&&Math.abs(NV.H[n]-h)<2)L.push(n)}return L};
 const T=GA.SITES[M.id],SI=[...T.g,...T.s,...T.e];
 const C=[];for(let n=0;n<NV.n;n++){const x=nx(n),z=nz(n),h=NV.H[n];if(!main[n]||!mainB[n]||wet[n]||NV.ramp[n]||NV.wall[n]||NV.edge[n]||!M.inArena(x,z,3)||GA.ceilL(x,z,h)<h+4.3)continue;
  if(Math.hypot(x-M.start[0],z-M.start[1])<9)continue;if(SI.some(s=>Math.hypot(s[0]-x,s[1]-z)<5&&Math.abs(s[2]-h)<4))continue;if(M.spawns.some(s=>Math.hypot(s[0]-x,s[1]-z)<4&&Math.abs(s[2]-h)<4))continue;
  if(dN.some(q=>Math.hypot(nx(q)-x,nz(q)-z)<4&&Math.abs(NV.H[q]-h)<3))continue;let ok=1,op=0;
  for(let k=0;k<16&&ok;k++){const a=k*Math.PI/8;for(const r of [1,1.8,2.6])if(!GA.freeAt(x+Math.cos(a)*r,z+Math.sin(a)*r,h,.1)||Math.abs(GA.floorL(x+Math.cos(a)*r,z+Math.sin(a)*r,h+.3)-h)>.1){ok=0;break}}
  if(!ok)continue;for(let k=0;k<16;k++){const a=k*Math.PI/8,f=GA.floorL(x+Math.cos(a)*8,z+Math.sin(a)*8,h+.6);if(Math.abs(f-h)<.7&&!GA.solidAt(x+Math.cos(a)*8,h+1,z+Math.sin(a)*8))op++}
  C.push({x,z,h:+h.toFixed(2),op})}
 const sy={rot:o=>[-o.x,-o.z],mx:o=>[-o.x,o.z],mz:o=>[o.x,-o.z]},has=new Set();for(let n=0;n<NV.n;n++)has.add(Math.round(nx(n))+','+Math.round(nz(n))+','+NV.H[n].toFixed(1));
 let bs='',bk=-1;const ow=()=>bk/NV.n<.9; // (GA v0.26) a map that is no mirror of itself: any two spots 30 m apart make a pair
 for(const s in sy){let c=0;for(let n=0;n<NV.n;n++){const [x,z]=sy[s]({x:nx(n),z:nz(n)});if(has.has(Math.round(x)+','+Math.round(z)+','+NV.H[n].toFixed(1)))c++}if(c>bk){bk=c;bs=s}}
 const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,(a.h-b.h)*2),P=[];for(const c of C){if(c.u)continue;const [x,z]=sy[bs](c),m=ow()?C.filter(o=>!o.u&&D(o,c)>30).sort((a,b)=>D(a,c)-D(b,c))[0]:C.find(o=>Math.hypot(o.x-x,o.z-z)<.1&&Math.abs(o.h-c.h)<.1);if(!m||m===c)continue;c.u=m.u=1;if(D(c,m)<18)continue;P.push([c,m])}
 const lost=ch=>{const a=Uint8Array.from(none),b=Uint8Array.from(NV.wall);for(const c of ch){for(const n of at(c.x,c.z,c.h,1.4))a[n]=1;for(const n of at(c.x,c.z,c.h,2.35))b[n]=1}const A=both(a,S0),B=both(b,sb);let l=0,L=0;for(let n=0;n<NV.n;n++){if(main[n]&&!a[n]&&!A[n])l++;if(mainB[n]&&!b[n]&&!B[n])L++}return [l,L]};
 const ch=[];const cx=0;for(let g=0;g<2;g++){const sc=P.map(p=>{const d=Math.min(30,D(p[0],p[1]),...ch.map(c=>D(p[0],c)));const far=Math.hypot(p[0].x,p[0].z);return [d+p[0].op*.9+(ch.length&&Math.abs(ch[0].h-p[0].h)>2?14:0)-Math.abs(p[0].h-M.start[2])*.8-Math.max(0,far-(M.ext[1]-M.ext[0])*.32)*.6,p]}).sort((a,b)=>b[0]-a[0]);
  for(const [s,p] of sc.slice(0,60)){if(ch.length&&Math.min(...ch.map(c=>D(p[0],c)))<16)continue;const l=lost([...ch,...p]);if(l[0]+l[1]===0){ch.push(...p);break}}}
 return {sym:bs,cands:C.length,pairs:P.length,lost:lost(ch),op:ch.map(c=>c.op),ext:M.ext,res:ch.map(c=>[c.x,c.z,c.h])}};
(async()=>{const b=await K.chromium.launch();const maps=(process.argv[2]||'outpost,rift,cliff,ruins,isle,spire,arcology,clinic').split(',');
 await Promise.all(maps.map(async m=>{const {page}=await K.open(b);await K.deploy(page,m,'bloomhost');await page.evaluate(()=>GA.freeze(1));const {res,...o}=await page.evaluate(FIND);console.log(m,JSON.stringify(o));console.log(' '+m+':'+JSON.stringify(res)+',');await page.close()}));await b.close();K.close()})();
