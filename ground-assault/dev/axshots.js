// GA v0.16.1+: pictures of the Axiarch expansion's scenes. node dev/axshots.js out [scenes]   844x390, scale 2
const K=require('./kit.js');const out=process.argv[2]||'../screenshots';
const PREP=()=>{GA.hold(1);GA.P.inv=1e9;window.hud=v=>{document.body.style.visibility=v?'':'hidden';document.querySelector('canvas').style.visibility='visible';GA.cam.children.forEach(o=>o.visible=!!v)};
 // stand r m from (x,z,y) with an open line to it, looking at it
 window.stand=(x,z,y,r,h)=>{let b=null,V=GA.THREE.Vector3;for(let k=0;k<64;k++){const a=k/64*6.283,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,py=GA.floorL(px,pz,y+1);if(!GA.map.inArena(px,pz,1)||Math.abs(py-y)>2||!GA.freeAt(px,pz,py,.6)||GA.hzAtL(px,pz,py))continue;const o=new V(px,py+1.6,pz),d=new V(x-px,y+(h||1.5)-py-1.6,z-pz),L=d.length();d.normalize();const s=GA.coverDist(o,d,L)>=L-1.3?1:0,b2=GA.coverDist(o,d,60);if(s&&(!b||b2>b[3]))b=[px,pz,py,b2]}if(!b)return 0;const P=GA.P;P.x=b[0];P.z=b[1];P.y=b[2];P.vy=0;P.yaw=Math.atan2(b[0]-x,b[1]-z);P.pitch=Math.atan2(y+(h||1.5)-b[2]-1.6,r);return 1}};
const S={
 pylon:['outpost',()=>{const p=GA.PY[0];stand(p.x,p.z,p.y,7.5,1.9);GA.step(2)}],
 'pylon-field':['outpost',()=>{const p=GA.PY[0];stand(p.x,p.z,p.y,17,.6);GA.step(2);for(const [t,a] of [['shardling',.9],['shardling',2],['lancer',3.4]]){const e=GA.makeEnemy(t,p.x+Math.cos(a)*5,p.z+Math.sin(a)*5,p.y);e.rise=.98;e.sh*=.5;e.shT=0}GA.step(4)}],
 'pylon-cracked':['rift',()=>{const p=GA.PY[2];stand(p.x,p.z,p.y,7.5,1.9);GA.step(2);GA.DSRC='rifle';GA.hurtEnemy(p,500,new GA.THREE.Vector3(p.x,p.y+2,p.z));GA.DSRC='';GA.step(1)}],
 'pylon-break':['outpost',()=>{const p=GA.PY[0];stand(p.x,p.z,p.y,9,1.4);GA.step(2);GA.DSRC='rifle';GA.hurtEnemy(p,900,new GA.THREE.Vector3(p.x,p.y+2,p.z));GA.DSRC='';for(let i=0;i<7;i++){GA.step(1);GA.updatePT(1/30)}}],
};
(async()=>{const b=await K.chromium.launch();const L=(process.argv[3]||Object.keys(S).join(',')).split(',');await Promise.all([0,1,2].map(async()=>{let k;while(k=L.shift()){const [m,f]=S[k];const {page,ctx,errs}=await K.open(b,{dsf:2});await K.deploy(page,m,'axiarchs');await page.evaluate(PREP);await page.evaluate(f);await page.evaluate(()=>GA.freeze(1));await page.waitForTimeout(300);await page.screenshot({path:`${out}/v016-${k}.png`});if(errs.length)console.log(k,errs.slice(0,2));await ctx.close()}}));await b.close();K.close()})();
