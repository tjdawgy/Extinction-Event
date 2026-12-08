// (GA v0.8) the routing grid as a picture, one panel per level: node dev/navmap.js map out.png [bands, e.g. -2,2.5,7.5,99] [px,pz,py]
// green: reached by big bodies; yellow: small only; red: not reached; darker: wall nodes; blue: edge nodes; grey: no node in the band
const K=require('./kit');const [map,out,bs,ps]=process.argv.slice(2);const bands=(bs||'-2,2.5,7.5,99').split(',').map(Number);
(async()=>{const br=await K.chromium.launch();const {page,errs}=await K.open(br,{w:+(process.env.W||1300),h:+(process.env.H||440)});await K.deploy(page,map,'bloomhost');
 await page.evaluate(k=>{window.NK=k},+(process.env.K||3));await page.evaluate(([bands,ps])=>{GA.hold(1);GA.E.slice().forEach(GA.drop);if(ps){const [x,z,y]=ps.split(',').map(Number);Object.assign(GA.P,{x,z,y})}GA.freeze(1);
  const NV=GA.NV(),Fs=GA.navFieldL(.6),Fb=GA.navFieldL(1.5),k=+(window.NK||3),nb=bands.length-1,c=document.createElement('canvas');c.width=NV.nx*k*nb+(nb-1)*10;c.height=NV.nz*k;const x=c.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,c.width,c.height);
  for(let b=0;b<nb;b++)for(let cc=0;cc<NV.nx*NV.nz;cc++){let best=-1;for(let n=NV.cs[cc];n<NV.cs[cc+1];n++)if(NV.H[n]>=bands[b]&&NV.H[n]<bands[b+1])best=n;const i=cc%NV.nx,j=(cc-i)/NV.nx;
   let col='#333';if(best>=0){const s=Fs.dist[best]<32767,g=Fb.dist[best]<32767;col=g?'#3c3':s?'#dd3':'#d33';if(NV.edge[best])col=s?'#38f':'#a3f';else if(NV.wall[best])col=g?'#1a6a1a':s?'#8a8a1a':'#7a1a1a';if(NV.ramp[best])col=s?'#3cc':'#c3c'}
   x.fillStyle=col;x.fillRect(b*(NV.nx*k+10)+i*k,j*k,k,k)}
  const pi=Math.round(GA.P.x-NV.x0),pj=Math.round(GA.P.z-NV.z0);x.fillStyle='#fff';for(let b=0;b<nb;b++)x.fillRect(b*(NV.nx*k+10)+pi*k-2,pj*k-2,6,6);
  c.style.cssText='position:fixed;left:0;top:0;z-index:99999';document.body.appendChild(c)},[bands,ps]);
 await page.waitForTimeout(200);await page.screenshot({path:out});console.log(JSON.stringify(errs));await br.close();K.close()})();
