// The ten pictures of "Lights out", played, not posed: node dev/darkshots.js <folder>
const D=__dirname+'/',kit=require(D+'kit.js'),fs=require('fs');const src=fs.readFileSync(D+'m1shots.js','utf8'),HELP=/const HELP=`([\s\S]*?)`;/.exec(src)[1],out=process.argv[2];
(async()=>{const b=await kit.chromium.launch(),g=await kit.open(b,{dsf:2}),p=g.page;await p.evaluate(HELP);await p.evaluate(()=>GA.msnGo(5));await p.waitForFunction(()=>GA.MSN,null,{timeout:90000});
await p.evaluate(()=>{window.Q=mk();const q=Q,M=GA.MSN;q.look=(f,h=1.15)=>{const P=q.P,dx=f.x-P.x,dz=f.z-P.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(f.y+h-(P.y+1.6),Math.hypot(dx,dz))};q.kill=i=>{const e=M.dkR()[i];if(e.hp>0)M.kill(e,0)};q.R=i=>M.dkR()[i];q.C=i=>M.dkC()[i].f;q.w=(f,s)=>{for(let i=0;i<s*30;i++){GA.P.hp=100;if(f)q.look(f);GA.step(1,1/30)}};q.un=(c,f,s=30)=>{for(let i=0;i<s*30&&!c();i++){GA.P.hp=100;if(f)q.look(f);GA.step(1,1/30)}return c()}});
const S=[
['01-runner',()=>{Q.run(.4);Q.at(38,20.6,1,30,16);Q.un(()=>M.ck>=1);Q.w(Q.C(0),.75)}],
['02-rebel-scared',()=>{Q.at(28.2,18.4,1,22,20);Q.un(()=>Q.R(0).aw,Q.R(0));Q.w(Q.R(0),.5)}],
['03-rebel-lamp',()=>{Q.kill(0);Q.at(23.6,18.2,1,14.5,21);Q.un(()=>Q.R(1).z<22.3-21,null);Q.at(23.6,18.2,1,14.5,22);Q.w(null,.05)}],
['04-gate',()=>{Q.kill(1);Q.at(6.2,16.2,1,5.3,13);Q.un(()=>GA.MSN.still);Q.w(null,2.0)}],
['05-rebel-cabinet',()=>{Q.un(()=>!GA.MSN.still);Q.at(6.0,11.6,1,4.2,6);Q.w(Q.R(2),.6)}],
['06-patient-curtain',()=>{Q.kill(2);Q.at(6.4,6.4,1,9.3,2.1);Q.un(()=>M.ck>=3,Q.C(2));Q.w(Q.C(2),1.0)}],
['07-hands-behind-bed',()=>{Q.at(9,8.4,1,12,12);Q.un(()=>Q.R(3).aw);Q.kill(3);Q.at(13,7.2,1,19,9.9);Q.un(()=>M.ck>=4,Q.C(3));Q.w(Q.C(3),1.1)}],
['08-wall-breaks',()=>{Q.at(17.4,5.4,1,25,6.3);Q.un(()=>Q.R(4).x<25.9-37.5,null);Q.w(Q.R(4),.05)}],
['09-desk',()=>{Q.kill(4);Q.at(29.4,6.4,1,39.6,1.4);Q.w(null,1.4);Q.at(37.4,3.2,1,39.6,1.3,.75);for(let i=0;i<60&&!Q.G.scene.children.some(o=>o.geometry&&o.geometry.type==='SphereGeometry'&&o.material.color.getHex()===0xffe2a0&&o.visible);i++)GA.step(1,1/30)}],
['10-supply-white-coat',()=>{Q.w(null,8);Q.at(43.4,6.4,1,46,7);Q.un(()=>Q.R(5).aw);Q.kill(5);Q.un(()=>Q.R(6).aw);Q.kill(6);Q.at(47,9.4,1,51.2,12.5);Q.un(()=>M.ck>=6,Q.C(5));Q.w(Q.C(5),1.1)}]];
await p.evaluate(()=>{window.M=GA.MSN;const o=GA.MSN;});
for(const [n,f] of S){const r=await p.evaluate(`(()=>{const M=GA.MSN;try{(${f})()}catch(e){return 'ERR '+e.stack}return [M.ck,GA.renderer.info.render.calls,M.dkR()&&M.dkR().map(e=>(e.hp>0?'':'x')+(e.aw?'!':'')).join(),Q.P.x+37.5,Q.P.z+21,GA.state,M.lost]})()`);console.log(n,JSON.stringify(r));await p.evaluate(()=>{GA.freeze=1});await p.waitForTimeout(150);await p.screenshot({path:out+'/lights-'+n+'.png'})}
console.log(g.errs.slice(0,3));process.exit(0)})()
