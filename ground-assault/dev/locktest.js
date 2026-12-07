// Arcology's lockdown (GA v0.7.2): node dev/locktest.js foe fromWave toWave
// The god-mode bot moves between random spots on every floor (30 s each) through the waves; every second while blast doors
// are shut it checks that every enemy's node still has a route to the player (small and big bodies), and counts door swaps
const K=require('./kit');const [foe,from,to]=[process.argv[2]||'bloomhost',+process.argv[3]||6,+process.argv[4]||12];
(async()=>{const br=await K.chromium.launch();const {page,errs}=await K.open(br);await K.deploy(page,'arcology',foe);await page.evaluate(K.BOT);
 const posts=await page.evaluate(()=>{const NV=GA.map.NV,F=GA.navFieldL(.6),ps=[];for(let k=0;k<4000&&ps.length<40;k++){const n=Math.random()*NV.n|0;if(NV.ramp[n]||NV.wall[n]||F.dist[n]>=32767)continue;const c=NV.cell[n],x=NV.x0+c%NV.nx,z=NV.z0+(c-c%NV.nx)/NV.nx;
   if(GA.map.doors.some(d=>d.nd.includes(n))||GA.ceilL(x,z,NV.H[n])<NV.H[n]+2.5)continue;ps.push([x,z,NV.H[n]])}return ps});
 await page.evaluate(([from])=>{if(from>1){GA.E.slice().forEach(GA.drop);GA.W.q.length=0;GA.W.n=from-1;GA.startWave()}window.LT={swaps:0,maxShut:0,checks:0,bad:[],key:'',floors:{}}},[from]);
 let r;const t0=Date.now();do{r=await page.evaluate(([p])=>{let r;for(let s=0;s<20;s++){r=botRun(1,{posts:p,hold:30});const L=GA.LK,T=window.LT;T.floors[Math.round(GA.P.y)]=(T.floors[Math.round(GA.P.y)]||0)+1;
    if(L.key!==T.key){T.key=L.key;if(L.cur.length)T.swaps++;T.maxShut=Math.max(T.maxShut,L.cur.length)}
    if(L.cur.length){T.checks++;for(const e of GA.E){if(e.rise<1)continue;const F=GA.navFieldL(e.T.r),n=GA.nodeOf(e.x,e.z,e.y);if(n<0||F.fb)continue;if(F.dist[n]>=32767&&!F.bl[n]){const NV=GA.NV();let ok=false;for(let k=NV.es[n];k<NV.es[n+1];k++)if(F.dist[NV.ed[k]]<32767)ok=true;if(!ok&&T.bad.length<20)T.bad.push([e.type,+e.x.toFixed(1),+e.z.toFixed(1),+e.y.toFixed(1),+GA.P.x.toFixed(1),+GA.P.z.toFixed(1),+GA.P.y.toFixed(1),L.key])}}}}return r},[posts])}while(r.wave<=to&&Date.now()-t0<1500000);
 const res=await page.evaluate(()=>({sl:GA.SLOG.slice(0,40).map(s=>[s.type,s.cause,s.x,s.z,s.y,s.px,s.pz,s.py,s.wave]),LT:window.LT,resp:GA.respawns,stalls:GA.SLOG.length,top:Object.entries(GA.SLOG.reduce((c,s)=>{const k=s.type+' '+s.cause+' '+Math.round(s.x)+','+Math.round(s.z)+','+Math.round(s.y);c[k]=(c[k]||0)+1;return c},{})).sort((a,b)=>b[1]-a[1]).slice(0,6),t:GA.t,wave:GA.W.n,ct:GA.CT.length?+(GA.CT.reduce((a,b)=>a+b,0)/GA.CT.length).toFixed(1):null}));
 res.errs=errs.slice(0,5);console.log(foe,JSON.stringify(res));await br.close();K.close()})();
