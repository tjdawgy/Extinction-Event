// frame time per map, headless 844x390: node dev/perf.js map,map foe
const K=require('./kit');const maps=process.argv[2].split(','),foe=process.argv[3]||'bloomhost';(async()=>{const br=await K.chromium.launch();
for(const m of maps){const {page,ctx}=await K.open(br);await K.deploy(page,m,foe);await page.waitForTimeout(6000);const p=await page.evaluate(()=>GA.perf());console.log(m,JSON.stringify(p));await ctx.close()}
await br.close();K.close()})();
