// GA v0.15.3: pictures of the economy into screenshots/shop-*.png (844x390, touch): node dev/shopshots.js
const K=require('./kit.js');(async()=>{const b=await K.chromium.launch();let bad=0;
const J=async(m,foe,name,f,arg)=>{const {page,errs,ctx}=await K.open(b,{dsf:2});if(m!=='practice')await K.deploy(page,m,foe);await page.evaluate(()=>{window.at=(n,d,dy)=>{const P=GA.P;Object.assign(P,{x:n.x+n.fx*d,z:n.z+n.fz*d,y:n.y,vy:0,yaw:Math.atan2(n.fx,n.fz),pitch:dy||-.03,lastHurt:99});};window.S=f=>GA.SITE.find(f);if(GA.W)GA.W.brk=1e9});await page.evaluate(f,arg);await page.waitForTimeout(650);await page.screenshot({path:__dirname+'/../screenshots/shop-'+name+'.png'});console.log(name,errs.length?errs:'');bad+=errs.length;await ctx.close()};
await Promise.all([
J('outpost','bloomhost','hud',()=>{GA.W.n=4;GA.P.scr=285;GA.SPR.st=.45;GA.SPR.wt=9}),
J('outpost','axiarchs','locker',()=>{GA.P.scr=640;at(S(n=>n.c==='x'),2.6)}),
J('cliff','lastfist','buy',()=>{GA.P.scr=355;at(S(n=>n.c==='m'&&n.id!=='rifle'),1.9)}),
J('ruins','bloomhost','cant-afford',()=>{GA.P.scr=90;at(S(n=>n.c==='x'),1.9)}),
J('rift','axiarchs','station',()=>{GA.P.scr=355;GA.L.res.rifle=20;GA.L.ammo.rifle=6;at(S(n=>n.k==='s'),2)}),
J('spire','lastfist','equipment',()=>{GA.P.scr=355;at(S(n=>n.k==='e'&&n.id!==GA.Q.id),2)}),
J('arcology','axiarchs','boss-gun',()=>{const P=GA.P;GA.W.n=5;const e=GA.makeEnemy('sovereign',P.x-Math.sin(P.yaw)*7,P.z-Math.cos(P.yaw)*7,P.y);e.rise=1;e.sh=0;GA.hurtEnemy(e,1e7,new GA.THREE.Vector3(e.x,e.y+1,e.z));const k=GA.PICK;const d=Math.hypot(k.x-P.x,k.z-P.z);P.yaw=Math.atan2(P.x-k.x,P.z-k.z);const u=(d-3)/d;P.x+=(k.x-P.x)*u;P.z+=(k.z-P.z)*u;P.pitch=-.22}),
J('outpost','lastfist','summary',()=>{GA.W.n=6;const g=S(n=>n.c==='m'&&n.id!=='rifle');GA.P.scr=760;GA.RUN.scE=1124;at(g,1.5);GA.step(1);GA.buySite();GA.P.inv=0;GA.hurt(1e6)})]);
await b.close();K.close();process.exit(bad?1:0)})();
