// The Clinic: gaps and floating things. node dev/gaptest.js [gaps] [float]
// gaps: in every room, on all three floors, an eye looks at every 5 cm of the room's edge, at eleven heights from the floor to the ceiling, straight on and from both sides. Behind the edge there must be a
// drawn face that looks back at it, and something solid for shots, unless the place is one of the building's planned openings (read from the code: doors, windows, glass, the balconies). Also with what
// the mission lays into the building (SETS of campaign/*/clinicset.js), its holes in the walls being planned openings too.
// float: every single piece of the building (as it is put together, before it is merged): pieces that touch hang together; what hangs together with no floor, wall, ceiling or big thing is listed.
const K=require('./kit.js'),fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),W=process.argv.slice(2),on=k=>!W.length||W.includes(k);
(async()=>{let h=fs.readFileSync(ROOT+'/index.html','utf8'),bad=0;const src=h;
 const b=await K.chromium.launch();
 if(on('float')){const a='D.lvl=1;const V=[];';if(!h.includes(a))throw Error('the building\'s code moved: mend the hook');
  // every piece a map is made of, kept as it was put in its place
  h=h.replace(a,'D.lvl=1;const V=[];(window.GAPA=window.GAPA||[]).push([D,V]);');K.kit.page=h}
 if(process.env.OLD)K.kit.page=fs.readFileSync(process.env.OLD,'utf8'); // the test on an older index.html
 const {page,errs}=await K.open(b);K.kit.page=null;
 if(on('float')){await page.evaluate(()=>{GA.useMap&&GA.useMap('clinic')});
  const r=await page.evaluate(()=>{const T=GA.THREE,P=GAPA.find(q=>q[0]===GA.MAPC.clinic)[1],N=[],big=[],q=new T.Vector3();for(const m of P){const g=m.geometry;if(!g||!g.attributes)continue;m.updateMatrixWorld(true);if(!g.boundingBox)g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3()).applyMatrix4(m.matrixWorld),s=g.boundingBox.getSize(new T.Vector3()).multiply(m.scale).multiplyScalar(.5),e=m.matrixWorld.elements,ax=[0,1,2].map(i=>new T.Vector3(e[i*4],e[i*4+1],e[i*4+2]).normalize());
    const x=c.x+37.5,z=c.z+21;if(x<-.5||x>75.5||z<-.5||z>42.5)continue;const ex=[0,1,2].map(i=>Math.abs(ax[0].getComponent(i))*s.x+Math.abs(ax[1].getComponent(i))*s.y+Math.abs(ax[2].getComponent(i))*s.z);N.push({c,s:[s.x,s.y,s.z],ax,ex,q:Math.min(s.x,s.y,s.z)<.001,m,x,z,y:c.y})}
   // the shell itself (floors, walls, ceilings: quads without a picture, and whatever is over 2.4 m) holds what touches it; so do solids
   const U=[0,5,10];const n=N.length,par=[...Array(n).keys()],fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},EPS=(window.GAPE||.02);
   const sep=(a,b)=>{const d=b.c.clone().sub(a.c),L=[...a.ax,...b.ax];for(let i=0;i<3;i++)for(let j=0;j<3;j++){const v=new T.Vector3().crossVectors(a.ax[i],b.ax[j]);if(v.lengthSq()>.01)L.push(v.normalize())}for(const l of L){let r=EPS;for(let i=0;i<3;i++)r+=a.s[i]*Math.abs(l.dot(a.ax[i]))+b.s[i]*Math.abs(l.dot(b.ax[i]));if(Math.abs(d.dot(l))>r)return true}return false};
   const an=N.map(o=>{const f=Math.max(0,Math.min(2,Math.floor((o.y+.2)/5))),lo=o.y-o.ex[1]-f*5,hi=o.y+o.ex[1]-f*5;return lo<.06||hi>4.54}); // on the floor, or up to the ceiling
   // walls: the building's solids that reach from floor to ceiling, and the outer walls
   const wall=GA.MAPC.clinic.ob.map(m=>{const s=m.scale,p=m.position;return s.y>1.2||s.x>3||s.z>3?[p.x-s.x/2,p.x+s.x/2,p.y-s.y/2,p.y+s.y/2,p.z-s.z/2,p.z+s.z/2,s]:null}).filter(q=>q&&(q[6].y>4||q[6].x>6&&q[6].y>1.3||q[6].z>6&&q[6].y>1.3));
   N.forEach((o,i)=>{if(!an[i])for(const w of wall)if(o.c.x+o.ex[0]>w[0]-.012&&o.c.x-o.ex[0]<w[1]+.012&&o.c.y+o.ex[1]>w[2]&&o.c.y-o.ex[1]<w[3]&&o.c.z+o.ex[2]>w[4]-.012&&o.c.z-o.ex[2]<w[5]+.012){const flush=o.ex[0]<3&&o.ex[2]<3;if(flush){an[i]=true;break}}});
   const H=new Map(),key=(a,b,c)=>a+','+b+','+c;N.forEach((o,i)=>{const X0=Math.floor(o.c.x-o.ex[0]-.02),X1=Math.floor(o.c.x+o.ex[0]+.02),Y0=Math.floor(o.y-o.ex[1]-.02),Y1=Math.floor(o.y+o.ex[1]+.02),Z0=Math.floor(o.c.z-o.ex[2]-.02),Z1=Math.floor(o.c.z+o.ex[2]+.02);if((X1-X0)*(Z1-Z0)>400){an[i]=true}for(let x=X0;x<=X1;x++)for(let y=Y0;y<=Y1;y++)for(let z=Z0;z<=Z1;z++){const k=key(x,y,z),L=H.get(k);if(L)L.push(i);else H.set(k,[i])}});
   for(const L of H.values())for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=fd(L[i]),c=fd(L[j]);if(a!==c&&!sep(N[L[i]],N[L[j]]))par[a]=c}
   const G={};N.forEach((o,i)=>{const r=fd(i);(G[r]=G[r]||{n:0,a:0,L:[]}).n++;if(an[i])G[r].a=1;G[r].L.push(i)});
   return {n,wall:wall.length,F:Object.values(G).filter(g=>!g.a&&!g.L.every(i=>N[i].m.material.color&&['5f9c95','86bdb5'].includes(N[i].m.material.color.getHexString())&&N[i].ex[1]>.9)).map(g=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9,c=new Set();for(const i of g.L){const o=N[i];x0=Math.min(x0,o.x-o.ex[0]);x1=Math.max(x1,o.x+o.ex[0]);y0=Math.min(y0,o.y-o.ex[1]);y1=Math.max(y1,o.y+o.ex[1]);z0=Math.min(z0,o.z-o.ex[2]);z1=Math.max(z1,o.z+o.ex[2]);c.add((o.m.material.map?'pic ':'')+(o.m.material.color?o.m.material.color.getHexString():''))}return [g.n,[x0,x1],[y0,y1],[z0,z1],[...c].join(' ')]})}});
  console.log(`float: ${r.n} pieces, ${r.F.length} things that touch nothing`);const f=v=>v.map(q=>q.toFixed(2)).join('-');for(const [n,x,y,z,c] of r.F.sort((a,b)=>a[2][0]-b[2][0])){bad++;console.log(`  ${n} pieces  x ${f(x)}  y ${f(y)}  z ${f(z)}  ${c}`)}}
 if(on('gaps')){
  // the planned openings, from the code: wl(floor, axis, line, from, to, [[from, to, sill, top]...])
  const O=[];for(const m of src.matchAll(/wl\((\d),'([hv])',([\d.]+),[\d.]+,[\d.]+(?:,(\[\[.*?\]\]))?\)/g))for(const o of m[4]?eval(m[4]):[])O.push([+m[1],m[2],+m[3],o[0],o[1],o[2]||0,o[3]||3]);
  // glass and open sides: the lobby's front, the two outer doors, the surgery, the balconies round the opening (they are the room's own middle, not an edge)
  O.push([0,'h',42,23,55,0,3.65],[0,'h',42,8,12.5,0,3.1],[0,'h',42,62,66.5,0,3.1],[1,'h',22,55,75,0,4.6],[1,'v',55,22,42,0,4.6]);
  const mis=async(sets,O2=O)=>{const r=await page.evaluate(({O,sets})=>{const T=GA.THREE,D=GA.MAPC.clinic,TR=[],cell=new Map(),V=new T.Vector3(),holes=(D.mis&&D.mis.holes||[]);const OX=37.5,OZ=21;
    const add=m=>{if(!m.isMesh||!m.geometry.attributes.position)return;m.updateMatrixWorld(true);const p=m.geometry.attributes.position,ix=m.geometry.index,n=ix?ix.count:p.count,ds=m.material.side===2;for(let i=0;i<n;i+=3){const v=[0,1,2].map(k=>{V.fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(m.matrixWorld);return [V.x+OX,V.y,V.z+OZ]});const x0=Math.min(...v.map(q=>q[0])),x1=Math.max(...v.map(q=>q[0])),z0=Math.min(...v.map(q=>q[2])),z1=Math.max(...v.map(q=>q[2]));if(x1<-1||x0>76||z1<-1||z0>43)continue;const t=TR.length;TR.push([...v,ds]);for(let a=Math.floor(Math.max(-1,x0));a<=Math.min(76,x1);a++)for(let c=Math.floor(Math.max(-1,z0));c<=Math.min(43,z1);c++){const k=a*100+c,L=cell.get(k);if(L)L.push(t);else cell.set(k,[t])}}};
    D.G.traverse(add);
    // the first drawn face along a ray that looks back at the eye
    const hit=(o,d,l)=>{let best=l;const S=new Set();for(let t=0;t<=l+.3;t+=.3){const k=Math.floor(o[0]+d[0]*t)*100+Math.floor(o[2]+d[2]*t);if(S.has(k))continue;S.add(k);for(const i of cell.get(k)||[]){const [a,b,c,ds]=TR[i],e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],px=d[1]*e2[2]-d[2]*e2[1],py=d[2]*e2[0]-d[0]*e2[2],pz=d[0]*e2[1]-d[1]*e2[0],det=e1[0]*px+e1[1]*py+e1[2]*pz;if(ds?Math.abs(det)<1e-9:det<1e-9)continue;const f=1/det,sx=o[0]-a[0],sy=o[1]-a[1],sz=o[2]-a[2],u=f*(sx*px+sy*py+sz*pz);if(u<-1e-5||u>1.00001)continue;const qx=sy*e1[2]-sz*e1[1],qy=sz*e1[0]-sx*e1[2],qz=sx*e1[1]-sy*e1[0],v=f*(d[0]*qx+d[1]*qy+d[2]*qz);if(v<-1e-5||u+v>1.00001)continue;const t2=f*(e2[0]*qx+e2[1]*qy+e2[2]*qz);if(t2>.001&&t2<best)best=t2}}return best};
    // close to where a wall of the other direction and one of this meet (within 0.45 m): the 0.4 m square of a corner, never an opening
    const NEAR=(f,ax,p,u)=>{const e=D.wls.filter(w=>w[0]===f),same=e.some(w=>w[1]===ax&&Math.abs(w[2]-p)<.01&&(Math.abs(w[3]-u)<.45||Math.abs(w[4]-u)<.45)),oth=e.some(w=>w[1]!==ax&&Math.abs(w[2]-u)<=.2&&(Math.abs(w[3]-p)<.45||Math.abs(w[4]-p)<.45));return same&&oth};
    const F=[];let n=0;const A=new T.Vector3(),B2=new T.Vector3(),HS=[.004,.3,1.1,2,2.9,3.2,3.6,4,4.4,4.57,4.597];
    for(let z=0;z<30;z++){const [f,x0,x1,z0,z1]=GA.CLZ[z],y=f*5;for(const [ax,p,s,a,b] of [['h',z0,-1,x0,x1],['h',z1,1,x0,x1],['v',x0,-1,z0,z1],['v',x1,1,z0,z1]]){
      const outer=p===0||p===(ax==='h'?42:75);
      // an edge with no wall at all: two zones of one room (the corridors' thirds, the lobby's side, the passage by the balcony)
      const open=u=>!outer&&!D.wls.some(w=>w[0]===f&&w[1]===ax&&Math.abs(w[2]-p)<.01&&w[3]-.02<u&&w[4]+.02>u)&&!NEAR(f,ax,p,u);
      for(let u=a+.02;u<b;u+=.05)if(!open(u))for(const h of HS)for(const k of [0,-1.1,1.1]){const eu=Math.max(a+.6,Math.min(b-.6,u+k)),ep=p-s*1.3,eh=h>4?3.4:h<.2?1.2:h;const o=ax==='h'?[eu,y+eh,ep]:[ep,y+eh,eu],t=ax==='h'?[u,y+h,p]:[p,y+h,u],d=[t[0]-o[0],t[1]-o[1],t[2]-o[2]],l=Math.hypot(...d);d.forEach((v,i)=>d[i]=v/l);
        const w=k?.42:.0,pl=O.concat(holes).some(q=>q[0]===f&&q[1]===ax&&Math.abs(q[2]-p)<.3&&u>q[3]-w&&u<q[4]+w&&h>q[5]-.45&&h<q[6]+.45);if(pl)continue;n++;
        const L=l+.55*l/1.3,g=hit(o,d,L+.01);if(outer){// windows: glass and night shutters are drawn there; outside of them the sky
         if(h>.7&&h<4.15)continue}
        A.set(o[0]-OX,o[1],o[2]-OZ);B2.set(...d);const sld=GA.coverDist(A,B2,L);if(g>L)F.push([z,ax+p,u,h,k?'side':'straight','seen through']);else if(sld>=L-.001)F.push([z,ax+p,u,h,k?'side':'straight','not solid'])}}}
    return {n,F}},{O:O2,sets});const G={};for(const [z,p,u,h,k,w] of r.F){const g=Object.values(G).find(g=>g.k===z+p+w&&u-g.u1<.3);if(g){g.u1=Math.max(g.u1,u);g.h0=Math.min(g.h0,h);g.h1=Math.max(g.h1,h);g.n++}else G[z+p+w+u+Math.random()]={k:z+p+w,z,p,w,u0:u,u1:u,h0:h,h1:h,n:1}}const L=Object.values(G);console.log(`gaps${sets?' with '+sets:''}: ${r.n} looks, ${L.length} places`);for(const g of L){bad++;console.log(`  zone ${g.z}, wall ${g.p}, ${g.u0.toFixed(2)}-${g.u1.toFixed(2)}, height ${g.h0}-${g.h1}: ${g.w} (${g.n})`)}};
  const wls=[...src.matchAll(/wl\((\d),'([hv])',([\d.]+),([\d.]+),([\d.]+)/g)].map(m=>[+m[1],m[2],+m[3],+m[4],+m[5]]);
  await page.evaluate(w=>{GA.useMap('clinic');GA.MAPC.clinic.wls=w},wls);await mis('');
  // "Lights out": the two doorways between Ward 1, Gideon's room and the supply room are wall there, but for the holes broken into them; and before that the first of them is whole
  if(!process.env.OLD){await page.evaluate(()=>GA.msnGo(5));await page.waitForFunction(()=>GA.MSN,null,{timeout:60000});const O3=O.filter(q=>!(q[0]===1&&q[1]==='v'&&(q[2]===25||q[2]===42)));if(O3.length!==O.length-2)throw Error('the two doorways of FILL are not among the openings');
   const H=await page.evaluate(()=>{const A=GA.MSN.A;for(let i=0;i<30;i++)GA.step(1,1/30);A.set([...GA.MSN.CPS[5].on.filter(k=>k!=='gate'&&k!=='whole'),'open','hole']);return A.HOLES});await mis('Lights out, broken through',O3.concat(H));
   await page.evaluate(()=>GA.MSN.A.set(GA.MSN.CPS[5].on));await mis('Lights out, the first wall whole',O3.concat(H.filter(h=>h[2]===42)))}}
 console.log(errs.length?'ERRORS '+errs.slice(0,3):bad?'FAILED: '+bad:'OK');await b.close();K.close();process.exit(errs.length||bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
