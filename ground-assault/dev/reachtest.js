// (GA v0.11) every spot a player can stand on, map by map, and which of them no enemy can reach: node dev/reachtest.js [maps] [sim]
// Static pass: the tops of every solid (and the ground) sampled every quarter metre where the player's body fits. A spot counts as reached when
// the routes (small bodies, from the spawn spots) come within melee reach of it, or a Swarmer or Shardling can leap to it. The rest are
// grouped into patches. sim: a real enemy of each kind is then let loose on the worst spot of every patch (90 s).
const K=require('./kit');const MAPS=(process.argv[2]||'outpost,rift,ruins,isle,cliff,spire,arcology').split(',');
const SCAN=STP=>{const M=GA.map,NV=M.NV,P=GA.P,TH=+STP,[x0,x1,z0,z1]=M.ext,g=[],key=(i,j)=>i*4096+j,by=new Map();
 // nodes an enemy can get to from any spawn spot (forward)
 const R=new Uint8Array(NV.n),q=[];for(const s of [...M.spawns,...M.spawnDry]){const n=GA.nodeOf(s[0],s[1],s[2]);if(n>=0&&!R[n]){R[n]=1;q.push(n)}}
 while(q.length){const u=q.pop();for(let k=NV.es[u];k<NV.es[u+1];k++){const v=NV.ed[k];if(!R[v]&&!NV.hz[v]&&!(NV.edge[u]&&NV.H[u]-NV.H[v]<=.6)){R[v]=1;q.push(v)}}}
 const nx=n=>NV.x0+NV.cell[n]%NV.nx,nz=n=>NV.z0+(NV.cell[n]-NV.cell[n]%NV.nx)/NV.nx;
 const near=(x,z,r,f)=>{for(let j=Math.max(0,Math.ceil(z-r-NV.z0));j<=Math.min(NV.nz-1,Math.floor(z+r-NV.z0));j++)for(let i=Math.max(0,Math.ceil(x-r-NV.x0));i<=Math.min(NV.nx-1,Math.floor(x+r-NV.x0));i++){const d=Math.hypot(NV.x0+i-x,NV.z0+j-z);if(d>r)continue;const c=j*NV.nx+i;for(let n=NV.cs[c];n<NV.cs[c+1];n++)if(R[n]&&f(n,d))return true}return false};
 let total=0;const bad=[];
 for(let i=0;i<=(x1-x0)/TH;i++)for(let j=0;j<=(z1-z0)/TH;j++){const x=x0+i*TH+.03,z=z0+j*TH+.03;if(!M.inArena(x,z,.5))continue;
  const hs=[M.g0];for(const s of M.SL)if(!s.nw&&(s.k==='c'?Math.hypot(x-s.cx,z-s.cz)<s.r:x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1)){let h=s.h;if(s.k==='r'){let t=s.ax==='z'?(z-s.z0)/(s.z1-s.z0):(x-s.x0)/(s.x1-s.x0);t=s.up>0?t:1-t;h=s.h0+(s.h1-s.h0)*t}hs.push(h)}
  for(const y of new Set(hs)){if(Math.abs(GA.floorL(x,z,y-.55)-y)>.02||!GA.freeAt(x,z,y,.5)||GA.hzAtL(x,z,y))continue;
   total++;const o={x,z,y};P.x=x;P.z=z;P.y=y;
   if(near(x,z,1.9,n=>Math.abs(NV.H[n]-y)<1.3))continue; // melee
   if(near(x,z,5.4,n=>{const dy=y-NV.H[n];return dy>.55&&dy<=3.5&&GA.leapOk({x:nx(n),z:nz(n),y:NV.H[n]})}))continue; // a leap
   o.i=i;o.j=j;bad.push(o);const k=key(i,j);(by.get(k)||by.set(k,[]).get(k)).push(o)}}
 const out=[];for(const o of bad){if(o.c)continue;const G=[],Q=[o];o.c=1;while(Q.length){const a=Q.pop();G.push(a);for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++)for(const b of by.get(key(a.i+di,a.j+dj))||[])if(!b.c&&Math.abs(b.y-a.y)<.7){b.c=1;Q.push(b)}}
  const mx=G.reduce((s,a)=>s+a.x,0)/G.length,mz=G.reduce((s,a)=>s+a.z,0)/G.length,c=G.sort((a,b)=>Math.hypot(a.x-mx,a.z-mz)-Math.hypot(b.x-mx,b.z-mz))[0];
  out.push({n:G.length,at:[c.x,c.z,c.y].map(v=>+v.toFixed(1)),x:[Math.min(...G.map(a=>a.x)),Math.max(...G.map(a=>a.x))].map(v=>+v.toFixed(1)),z:[Math.min(...G.map(a=>a.z)),Math.max(...G.map(a=>a.z))].map(v=>+v.toFixed(1)),y:[Math.min(...G.map(a=>a.y)),Math.max(...G.map(a=>a.y))].map(v=>+v.toFixed(1))})}
 return {total,bad:bad.length,out:out.sort((a,b)=>b.n-a.n)}};
(async()=>{const br=await K.chromium.launch();let fail=0;
 await Promise.all(MAPS.map(async m=>{const {page,errs,ctx}=await K.open(br);await K.deploy(page,m,'bloomhost');await page.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop);GA.navFieldL(.6)});
  const r=await page.evaluate(SCAN,process.env.TH||.25);console.log([m+' standable spots '+r.total+' unreachable '+r.bad+' in '+r.out.length+' patches',...r.out.slice(0,+process.env.N||40).map(o=>'   '+JSON.stringify(o))].join('\n'));fail+=r.bad;
  if(errs.length){fail++;console.log('ERRORS',errs)}await ctx.close()}));
 await br.close();K.close();process.exit(fail?1:0)})();
