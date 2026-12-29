// GA v0.15.3: finds the fixed spots of the lockers, ammo stations and equipment lockers for every map (the SITES table in index.html is its output).
// A spot: wall behind it, open floor before it, dry and on the routes in the worst state of the map's hazard, off the blast doors, with its mirror image.
const K=require('./kit.js');
const FIND=()=>{const M=GA.map,NV=GA.NV(),H=GA.H,out={};const nx=n=>NV.x0+(n2c(n)%NV.nx),nz=n=>NV.z0+Math.floor(n2c(n)/NV.nx),n2c=n=>NV.cell[n];
 const wet=new Uint8Array(NV.n),states=[()=>{}];
 if(M.haz==='water')states.push(()=>{H.wl=H.w0=H.w1=Math.max(...(M.watStages||GA.HZ.wat.stages).map(s=>s[1]))});
 if(M.haz==='lava')for(const c of [0,1])states.push(()=>{H.lv.st='on';H.lv.ch=c});
 if(M.haz==='lavarise')states.push(()=>{H.lr=H.lr1=130});
 for(const f of states){f();for(let n=0;n<NV.n;n++)if(GA.hzAtL(nx(n),nz(n),NV.H[n],1)||(M.haz==='water'&&H.wl>NV.H[n]+.05))wet[n]=1}
 const drop=(x,z,h)=>GA.floorL(x,z,h+.2)<h-.9&&!GA.solidAt(x,h+.8,z);const door=new Set();if(M.doors)for(const d of M.doors)for(const n of d.nd)door.add(n);
 const reach=rev=>{const R=new Uint8Array(NV.n),q=[GA.nodeOf(M.start[0],M.start[1],M.start[2])];R[q[0]]=1;const S=rev?NV.rs:NV.es,D=rev?NV.rd:NV.ed;for(let h=0;h<q.length;h++){const v=q[h];if(!rev&&NV.edge[v]&&0)continue;for(let k=S[v];k<S[v+1];k++){const u=D[k];if(!R[u]&&!wet[u]){R[u]=1;q.push(u)}}}return R};
 const A=reach(0),B=reach(1);
 const bad=(x,z,h)=>[...door].some(n=>Math.hypot(nx(n)-x,nz(n)-z)<3&&Math.abs(NV.H[n]-h)<2.5);
 // the rack against a wall: from the floor spot, the wall's face within 1.2 m in one of four directions, as wide and nearly as high as the rack
 const C=[];for(let n=0;n<NV.n;n++){const x=nx(n),z=nz(n),h=NV.H[n];if(!A[n]||!B[n]||wet[n]||NV.ramp[n]||bad(x,z,h)||!M.inArena(x,z,1.5)||!GA.freeAt(x,z,h,.5)||GA.ceilL(x,z,h)<h+2.6)continue;
  if(Math.hypot(x-M.start[0],z-M.start[1])<5&&Math.abs(h-M.start[2])<2)continue;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let w=-1;for(let t=.3;t<=1.25;t+=.05)if(GA.solidAt(x+dx*t,h+.7,z+dz*t)){w=t;break}if(w<0)continue;let ok=1,hi=1;
   for(const s of [-.85,-.4,0,.4,.85]){for(const y of [.35,.7,1.05])if(!GA.solidAt(x+dx*(w+.08)+dz*s,h+y,z+dz*(w+.08)+dx*s))ok=0;if(!GA.solidAt(x+dx*(w+.08)+dz*s,h+1.9,z+dz*(w+.08)+dx*s))hi=0;
    if(GA.solidAt(x+dx*(w-.12)+dz*s,h+.6,z+dz*(w-.12)+dx*s)||GA.solidAt(x+dx*(w-.12)+dz*s,h+1.8,z+dz*(w-.12)+dx*s)||Math.abs(GA.floorL(x+dx*(w-.3)+dz*s,z+dz*(w-.3)+dx*s,h+.3)-h)>.02)ok=0}
   for(const t of [1,2])for(const s of [-.8,0,.8])if(!GA.freeAt(x-dx*t+dz*s,z-dz*t+dx*s,h,.3)||Math.abs(GA.floorL(x-dx*t+dz*s,z-dz*t+dx*s,h+.3)-h)>.35)ok=0;
   if(ok&&!NV.edge[n])C.push({x:+(x+dx*w).toFixed(2),z:+(z+dz*w).toFixed(2),h:+h.toFixed(2),dx:-dx,dz:-dz,hi})}}
 // or a rack on a deck's edge, its back to the drop: floor under the rack, none behind it, all along
 for(let n=0;n<NV.n;n++){const x=nx(n),z=nz(n),h=NV.H[n];if(!A[n]||!B[n]||wet[n]||NV.ramp[n]||bad(x,z,h)||!M.inArena(x,z,1.5)||!GA.freeAt(x,z,h,.3)||GA.ceilL(x,z,h)<h+2.6||h<1)continue;if(Math.hypot(x-M.start[0],z-M.start[1])<5&&Math.abs(h-M.start[2])<2)continue;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let w=-1;for(let t=0;t<=1.6;t+=.05)if(drop(x+dx*t,z+dz*t,h)){w=t;break}if(w<.35)continue;w-=.1;let ok=1;
   for(const s of [-1.6,-.8,0,.8,1.6]){const sx=dz*s,sz=dx*s;if(!drop(x+dx*(w+.2)+sx,z+dz*(w+.2)+sz,h)||!drop(x+dx*(w+.9)+sx,z+dz*(w+.9)+sz,h))ok=0;for(const t of [w-.05,w-.6,w-1.5,w-2.5])if(Math.abs(GA.floorL(x+dx*t+sx,z+dz*t+sz,h+.3)-h)>.02||!GA.freeAt(x+dx*t+sx,z+dz*t+sz,h,.05))ok=0}
   if(ok)C.push({x:+(x+dx*w).toFixed(2),z:+(z+dz*w).toFixed(2),h:+h.toFixed(2),dx:-dx,dz:-dz,hi:0,ed:1})}}
 // the map's symmetry: the one that takes the most floor onto itself
 const sy={rot:o=>[-o.x,-o.z],mx:o=>[-o.x,o.z],mz:o=>[o.x,-o.z]},has=new Set();for(let n=0;n<NV.n;n++)has.add(Math.round(nx(n))+','+Math.round(nz(n))+','+NV.H[n].toFixed(1));
 let bs='',bk=-1;const sc={};for(const s in sy){let c=0;for(let n=0;n<NV.n;n++){const [x,z]=sy[s]({x:nx(n),z:nz(n)});if(has.has(Math.round(x)+','+Math.round(z)+','+NV.H[n].toFixed(1)))c++}sc[s]=+(c/NV.n).toFixed(3);if(c>bk){bk=c;bs=s}}
 const im=c=>{const [x,z]=sy[bs](c),dx=bs==='mz'?c.dx:-c.dx,dz=bs==='mx'?c.dz:-c.dz;return C.find(o=>Math.hypot(o.x-x,o.z-z)<.3&&Math.abs(o.h-c.h)<.1&&o.dx===dx&&o.dz===dz)};
 // (GA v0.26) The Clinic is not mirrored: two spots about 45 m apart make a pair, only before a whole wall (no glass, no shelf)
 const own=sc[bs]<.9;if(own)for(let i=C.length-1;i>=0;i--){const c=C[i];if(!c.hi||GA.ceilL(c.x,c.z,c.h)>c.h+9||!GA.solidAt(c.x-c.dx*.1,c.h+2.8,c.z-c.dz*.1)||M.SL.some(s=>s.nr&&s.b<c.h+2&&s.h>c.h&&c.x>s.x0-1&&c.x<s.x1+1&&c.z>s.z0-1&&c.z<s.z1+1))C.splice(i,1)}
 const D0=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,(a.h-b.h)*3),im2=c=>C.filter(o=>!o.u&&o!==c&&D0(o,c)>30).sort((a,b)=>Math.abs(D0(a,c)-45)-Math.abs(D0(b,c)-45))[0];
 const P=[];for(const c of C){if(c.u)continue;const m=own?im2(c):im(c);if(!m||m===c||Math.hypot(m.x-c.x,m.z-c.z)<10)continue;c.u=m.u=1;P.push([c,m])}
 const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,(a.h-b.h)*3),lv={};for(const [c] of P)lv[c.h]=(lv[c.h]||0)+1;
 // eight pairs, each the farthest from those chosen (a wall that covers the whole rack, and a level not used yet, count for more)
 const want=8,ch=[],used={};while(ch.length<want){let b=null,s0=-1;for(const p of P){let d=Math.min(45,...ch.flatMap(q=>[D(p[0],q[0]),D(p[0],q[1])]),D(p[0],p[1]));d*=(p[0].ed?.75:p[0].hi?1:.9)*(1.6/(1+.6*(used[Math.round(p[0].h/2)]||0)));if(d>s0){s0=d;b=p}}if(!b||s0<7)break;ch.push(b);used[Math.round(b[0].h/2)]=(used[Math.round(b[0].h/2)]||0)+1}
 // 4 pairs of weapon lockers, 2 of stations, 2 of equipment lockers: the split whose own kinds are farthest apart (stations first)
 const n=ch.length,S=[];let best=null,bv=-1;const mn=a=>{let m=99;const f=a.flat();for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++)m=Math.min(m,D(f[i],f[j]));return m};
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=0;k<n;k++)for(let l=k+1;l<n;l++){if(new Set([i,j,k,l]).size<4)continue;const s=[ch[i],ch[j]],e=[ch[k],ch[l]],g=ch.filter((q,t)=>![i,j,k,l].includes(t)),v=mn(s)*1.5+mn(e)+mn(g)+new Set(g.map(q=>Math.round(q[0].h))).size*6;if(v>bv){bv=v;best={g,s,e}}}
 if(M.doors)GA.H.x=0;const f=a=>a.flat().map(c=>[c.x,c.z,c.h,c.dx>0?1:c.dx<0?3:c.dz>0?0:2]);
 return {sym:bs,sc,cands:C.length,pairs:P.length,lv,res:best&&{g:f(best.g),s:f(best.s),e:f(best.e)},hi:ch.map(c=>c[0].ed?'e':c[0].hi)}};
(async()=>{const b=await K.chromium.launch();const maps=(process.argv[2]||'outpost,rift,cliff,ruins,isle,spire,arcology,clinic').split(',');const R={};
 await Promise.all(maps.map(async m=>{const {page}=await K.open(b);await page.evaluate(()=>{GA.freeze&&GA.freeze(1)});await K.deploy(page,m,'axiarchs');R[m]=await page.evaluate(FIND);await page.close()}));
 for(const m of maps){const {res,...o}=R[m];console.log(m,JSON.stringify(o));console.log(' '+m+':'+JSON.stringify(res).replace(/"/g,'')+',')}await b.close();K.close()})();
