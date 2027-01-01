// Stills of one scene, and its triangles. node dev/still.js <scene to open> <out prefix> <shot:second ...>   W=844 H=390 DSF=1; TRI=shot,shot: the most triangles in each of these shots, every half second
const K=require('./kit.js');const [,,name,out,...L]=process.argv;
(async()=>{const b=await K.chromium.launch(),{page,errs}=await K.open(b,{w:+process.env.W||844,h:+process.env.H||390,dsf:+process.env.DSF||1});await page.evaluate(n=>GA.cmpOpen(n),name);await page.waitForFunction(()=>GA.SCN&&GA.SCN.ready||!GA.SCN,null,{timeout:90000});
 await page.waitForFunction(()=>!GA.SCN||!GACAMP.scenes.here&&GA.SCN.sh.length||GA.SCN.next,null,{timeout:30000}).catch(()=>{});await page.evaluate(()=>{const X=GA.SCN;if(X){X.hold=1;if(X.next&&!X.next.ready)X.next.run(1e9)}});
 if(!await page.evaluate(()=>!!GA.SCN)){console.log('not loaded',errs);process.exit(1)}
 for(const [i,q] of L.entries()){const [s,u]=q.split(':');const r=await page.evaluate(([s,u])=>{const X=GA.SCN,h=X.sh.find(h=>h.name===s);X.seek(h.t0+ +u);return X.R.info.render.triangles},[s,u]);await page.screenshot({path:`${out}${process.env.NUM?i+1:s+'-'+u}.png`});console.log(q,r)}
 if(process.env.TRI)console.log(JSON.stringify(await page.evaluate(T=>{const X=GA.SCN,o={};for(const h of X.sh){if(!T.includes(h.name))continue;let m=0,w=0;for(let u=0;u<h.dur;u+=.5){X.seek(h.t0+u);const n=X.R.info.render.triangles;if(n>m){m=n;w=u}}o[h.name]=[m,w]}return o},process.env.TRI.split(','))));
 if(errs.length)console.log('ERRORS',errs.slice(0,4));await b.close();K.close();process.exit()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
