// Campaign scenes: a picture of any moment. node dev/sceneshots.js [outdir] [moments...]; a moment is seconds from the start, or s3_4.5: shot 3 of "The Lunch", 4.5 s in (p3_4.5: of "The Pipeline").
// Without moments the middle of every shot, as screenshots/scene-pipeline-N.png and scene-lunch-N.png. SIZE=667x375 for another screen, DSF=2 for a phone's sharpness
const K=require('./kit.js'),path=require('path');(async()=>{const b=await K.chromium.launch(),[w,h]=(process.env.SIZE||'844x390').split('x').map(Number);const {page,errs}=await K.open(b,{w,h,dsf:+process.env.DSF||1});
 const out=process.argv[2]||path.join(__dirname,'../screenshots'),T=process.argv.slice(3);await page.evaluate(()=>GA.cmpOpen('pipeline'));await page.waitForFunction(()=>GA.SCN&&GA.SCN.ready&&GA.SCN.next||!GA.SCN,null,{timeout:60000}).catch(()=>{});
 if(!await page.evaluate(()=>!!(GA.SCN&&GA.SCN.next))){console.log('FAILED',errs.slice(0,5));await b.close();K.close();process.exit(1)}
 await page.evaluate(()=>{GA.SCN.hold=1;GA.SCN.next.run(1e9)});if(errs.length){console.log('ERRORS',errs.slice(0,5));process.exit(1)}const sh=await page.evaluate(()=>GA.SCN.sh.map(s=>[s.name,s.t0,s.dur])),at=q=>{const m=/^([sp])(\d+)_([\d.]+)$/.exec(q);return m?sh[+m[2]-1+(m[1]==='s'?9:0)][1]+ +m[3]:+q};
 const L=T.length?T.map(t=>[at(t),`${out}/t${t}.png`]):sh.map((s,i)=>[s[1]+s[2]/2,`${out}/scene-${i<9?'pipeline':'lunch'}-${i%9+1+(i>17?9:0)}.png`]);
 for(const [t,f] of L){await page.evaluate(t=>GA.SCN.seek(t),t);await page.waitForTimeout(40);await page.screenshot({path:f});console.log(t,f)}
 console.log('errors',errs.length,errs.slice(0,4));await b.close();K.close()})();
