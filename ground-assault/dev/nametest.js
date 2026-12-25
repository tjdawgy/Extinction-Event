// GA v0.19: the mode is called "Solo Op" on every screen the player can open, and "Ground Assault" nowhere. node dev/nametest.js [picture folder]
const K=require('./kit');(async()=>{const b=await K.chromium.launch(),{page,errs}=await K.open(b),out=process.argv[2];let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++};
 const see=async n=>{const t=await page.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));ok(n+': no old name',!/ground\s*assault/i.test(t));return t};
 ok('page title',await page.title()==='Solo Op');ok('start menu',/solo op/i.test(await see('start menu')));if(out)await page.screenshot({path:out+'/solo-op-menu.png'});
 await page.tap('#setO');ok('Settings',/solo op settings/i.test(await see('Settings')));await page.tap('#setX');
 await page.tap('#bkO');await see('Barracks');await page.tap('#bkX');
 await K.deploy(page,'outpost','bloomhost');await page.evaluate(()=>GA.pauseGame());ok('pause',/solo op paused/i.test(await see('pause')));
 await page.tap('#quit');await see('summary');await page.waitForTimeout(1200);await page.tap('#smC');await page.tap('#prO');await page.waitForFunction(()=>GA.state==='play');await see('Practice');await page.tap('#prb');await see('Practice setup');
 // nothing hidden either: every text and label in the page
 ok('nothing in the page or its labels',await page.evaluate(()=>{const B=document.body.cloneNode(true);B.querySelectorAll('script').forEach(s=>s.remove());return !/ground\s*(<[^>]*>)?\s*assault/i.test(B.innerHTML+document.title)}));
 ok('no console errors',!errs.length);if(errs.length)console.log(errs);await b.close();K.close();process.exit(bad?1:0)})();
