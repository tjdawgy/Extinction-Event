// Campaign scenes: a picture of any moment. node dev/sceneshots.js [outdir] [seconds...] (none: the middle of every shot, as screenshots/scene-pipeline-N.png). SIZE=667x375 for another screen
const K=require('./kit.js'),path=require('path');(async()=>{const b=await K.chromium.launch(),[w,h]=(process.env.SIZE||'844x390').split('x').map(Number);const {page,errs}=await K.open(b,{w,h,dsf:+process.env.DSF||1});
 const out=process.argv[2]||path.join(__dirname,'../screenshots'),T=process.argv.slice(3).map(Number);await page.evaluate(()=>GA.cmpOpen('pipeline'));await page.waitForFunction(()=>GA.SCN&&GA.SCN.ready||!GA.SCN,null,{timeout:180000});
 if(!await page.evaluate(()=>!!GA.SCN)){console.log('FAILED',errs.slice(0,5));await b.close();K.close();process.exit(1)}
 const sh=await page.evaluate(()=>GA.SCN.sh.map(s=>[s.name,s.t0,s.dur]));const L=T.length?T.map(t=>[t,`${out}/t${t}.png`]):sh.map((s,i)=>[s[1]+s[2]/2,`${out}/scene-pipeline-${i+1}.png`]);
 for(const [t,f] of L){await page.evaluate(t=>GA.SCN.seek(t),t);await page.waitForTimeout(60);await page.screenshot({path:f});console.log(t,f)}
 console.log('errors',errs.length,errs.slice(0,4));await b.close();K.close()})();
