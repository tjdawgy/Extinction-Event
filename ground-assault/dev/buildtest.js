// GA v0.19.1: every map's routing, lava map and flight grids against another build's (GA v0.18.2), number for number; how long each background slice took:
// node dev/buildtest.js <folder of the other build> [cpu slowdown]
const K=require('./kit'),path=require('path');const cpu=+process.argv[3]||4;
const DUMP=async()=>{const out={},hs=a=>{const b=a.BYTES_PER_ELEMENT===4?new Int32Array(a.buffer,a.byteOffset,a.length):a;let h=b.length;for(let i=0;i<b.length;i++)h=Math.imul(h,31)+b[i]|0;return h};
 for(const m of ['practice','outpost','rift','ruins','isle','cliff','spire','arcology','clinic'].filter(m=>m==='practice'||document.querySelector('#pMap button[data-v='+m+']')))for(const foe of ['bloomhost','axiarchs']){GA.SET.foe=foe;GA.useMap(m);const M=GA.map,o=out[m+' '+foe]={};
  if(foe==='bloomhost'){for(const k of ['cs','H','ramp','cell','es','ed','dg','rs','rd','wall','edge'])o[k]=hs(M.NV[k]);o.n=[M.NV.n,M.NV.nx,M.NV.nz,M.NV.x0,M.NV.z0].join();if(M.lG)o.lava=hs(M.lG.g)+','+M.lG.max;o.doors=JSON.stringify((M.doors||[]).map(d=>d.nd));
   o.solids=JSON.stringify(M.SL.map(s=>Object.keys(s).filter(k=>typeof s[k]==='number').sort().map(k=>[k,s[k]])));o.solids=o.solids.length+':'+hs(new TextEncoder().encode(o.solids));o.ob=M.ob.length;let v=0;M.G.traverse(x=>{if(x.geometry&&x.geometry.attributes.position)v+=x.geometry.attributes.position.count});o.verts=v}
  M.FV=null;for(const b of [0,1]){const G=GA.flyGrid(b);o['fly'+b]=[G.nx,G.ny,G.nz,hs(G.bl),JSON.stringify(G.dr.map(d=>d[1].length)),G===(M.FP||[])[b]?'':''].join();if(M.FP)o['_ahead'+b]=G===M.FP[b]}}
 return out};
(async()=>{const b=await K.chromium.launch();const o=await K.open(b),N=await o.page.evaluate(DUMP);if(o.errs.length)console.log('errors',o.errs);const p=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}).then(c=>c.newPage());
 const srv=require('http').createServer((q,r)=>require('fs').readFile(path.join(process.argv[2],q.url.split('?')[0]),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':q.url.includes('.js')?'text/javascript':'text/html'});r.end(d)}));await new Promise(k=>srv.listen(0,k));
 await p.goto(`http://localhost:${srv.address().port}/index.html?test`);await p.waitForFunction(()=>window.GA&&GA.READY,null,{timeout:30000});const O=await p.evaluate(DUMP);let bad=0,n=0;
 for(const m in O)for(const k in O[m]){n++;if(O[m][k]!==N[m][k]){bad++;console.log('DIFFERS',m,k,O[m][k],N[m][k])}}
 console.log(bad?bad+' of '+n+' differ':'all '+n+' the same');console.log('flight grids made ahead and used:',Object.keys(N).map(m=>m+' '+N[m]._ahead0+'/'+N[m]._ahead1).join(', '));
 const f=await K.frame(b,{cpu,q:'test'});await f.f.waitForFunction(()=>GA.BG.all,null,{timeout:90000});console.log('CPU',cpu+'x: all built',await f.page.evaluate(()=>Math.round(performance.now()-LOG[0][1])),'ms after ready;',JSON.stringify(await f.f.evaluate(()=>({slices:GA.BG.n,longest:Math.round(GA.BG.max),steps:GA.BG.slow,ca:[GA.CA.hit,GA.CA.miss,GA.CA.err]}))),f.errs);
 srv.close();await b.close();K.close()})();
