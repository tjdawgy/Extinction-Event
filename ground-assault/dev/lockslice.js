// (GA v0.8) the lockdown's door test spread over frames: node dev/lockslice.js [foe]
// 1) the sliced test against GA v0.7.2's whole test (copied below) for 300 random door sets; 2) waves 10-13 with the bot on the
// roof: slices run, the longest, any over 1 ms, doors picked and swapped
const K=require('./kit');const foe=process.argv[2]||'bloomhost';
const OLD=`window.oldOk=function(set){const NV=GA.NV(),LK=GA.LK,STEP=.6,n=NV.n;
 function reach(bl,out,fwd){const q=new Int32Array(n),r=LK.root;out.fill(0);if(bl[r])return;out[r]=1;let h=0,tl=0;q[tl++]=r;
  while(h<tl){const v=q[h++];if(fwd){if(NV.edge[v])continue;for(let k=NV.es[v];k<NV.es[v+1];k++){const u=NV.ed[k];if(out[u]||bl[u])continue;out[u]=1;q[tl++]=u}}
   else for(let k=NV.rs[v];k<NV.rs[v+1];k++){const u=NV.rd[k];if(out[u]||bl[u]||(NV.edge[u]&&NV.H[u]-NV.H[v]<=STEP))continue;out[u]=1;q[tl++]=u}}}
 const BL=[new Uint8Array(n),Uint8Array.from(NV.wall)],need=[];for(const bl of BL){const a=new Uint8Array(n),b=new Uint8Array(n);reach(bl,a,0);reach(bl,b,1);const L=[];for(let k=0;k<n;k++)if(a[k]&&b[k])L.push(k);need.push(L)}
 const nd=new Set();for(const d of set)for(const k of d.nd)nd.add(k);const r=new Uint8Array(n);
 for(let v=0;v<2;v++){const bl=BL[v].slice();for(const k of nd)bl[k]=1;for(const fwd of [0,1]){reach(bl,r,fwd);for(const k of need[v])if(!r[k]&&!nd.has(k))return false}}return true}`;
(async()=>{const br=await K.chromium.launch();const {page,errs}=await K.open(br);await K.deploy(page,'arcology',foe);await page.evaluate(K.BOT);await page.evaluate(OLD);
 const same=await page.evaluate(()=>{const D=GA.map.doors;let ok=0,n=0,yes=0;GA.lkOk([]);
  for(let i=0;i<300;i++){const set=[];for(let k=0;k<1+i%12;k++)set.push(D[Math.random()*D.length|0]);const a=oldOk(set),b=GA.lkOk(set);n++;if(a===b)ok++;if(a)yes++}return {n,same:ok,passed:yes}});
 await page.evaluate(()=>{GA.LK.base=null;GA.LK.job=null;GA.E.slice().forEach(GA.drop);GA.W.q.length=0;GA.W.n=9;GA.startWave()});
 let r;for(let s=0;s<16;s++)r=await page.evaluate(()=>{botRun(10,{fixed:[0,0,12]});return {wave:GA.W.n,picked:GA.LK.nx.length,shut:GA.LK.cur.length,st:GA.LK.st,slices:GA.LKP.n,maxMs:+GA.LKP.max.toFixed(2),over1ms:GA.LKP.big,step:+GA.LKP.step.toFixed(2)}});
 console.log(foe,JSON.stringify({same,run:r,errs}));await br.close();K.close()})();
