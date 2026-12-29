// Pictures of the mission's moments at 844x390: node dev/m1shots.js <folder> [names, comma separated] [pixels per point]
const {chromium}=require('playwright'),kit=require('./kit.js'),BOT=require('./m1bot.js'),fs=require('fs');
const HELP=`window.mk=()=>{const G=window.MG=window.MG||GA.msnG(),P=GA.P,X=x=>x-37.5,Z=z=>z-21;const q={G,P,
 at(x,z,f,tx,tz,ty=1.1){P.x=X(x);P.z=Z(z);P.y=G.floorL(P.x,P.z,f*5+.6,.3);P.vy=0;P.cr=0;const dx=X(tx)-P.x,dz=Z(tz)-P.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(f*5+ty-(P.y+1.6),Math.hypot(dx,dz))},
 run(s){for(let i=0;i<s*30;i++){P.hp=Math.max(P.hp,60);GA.step(1,1/30)}},hud(v){document.body.classList.toggle('nohud',!v)},
 until(f,s=60){for(let i=0;i<s*30&&!f();i++){P.hp=100;GA.step(1,1/30)}return f()},start(n){GA.MSN.start(n)},
 killAll(){for(const e of GA.MSN.reb)if(e.hp>0){e.hp=0;e.hold(null);e.dead=1;e.dk=1;e.fy=e.y;e.v=Math.random()*4|0}},M:GA.MSN};return q}`;
// name: [checkpoint, what to do before the picture]
const S={
 '01-gideon':[0,q=>q.until(()=>q.M.say)],
 '02-crate':[0,q=>{q.until(()=>q.M.obj);q.run(.6)}],
 '03-desk':[0,q=>{q.until(()=>q.M.obj);q.at(43.4,35.4,0,48,31.6,1.2);q.until(()=>/Woman/.test(q.M.say),20);q.run(.8)}],
 '04-party':[0,q=>{q.until(()=>q.M.obj);q.at(45.7,9.5,0,45.7,2.4,1.1);q.run(2)}],
 '05-photo':[0,q=>{q.until(()=>q.M.obj);q.at(34.0,27.6,0,35.9,27.3,1.9);q.run(1.2)}],
 '06-balcony-walk':[0,q=>{q.until(()=>q.M.obj);q.at(37.5,38.6,1,38,28,.4);q.run(1)}],
 '07-corridor-walk':[0,q=>{q.until(()=>q.M.obj);q.at(56.5,18.4,1,66,17.4,1.2);q.run(1)}],
 '08-cold-room':[0,q=>{q.until(()=>q.M.obj);q.at(26.9,13.6,2,27.7,11.6,1.1);q.until(()=>/They send/.test(q.M.say),20)}],
 '09-label':[0,q=>{q.until(()=>q.M.obj);q.at(26.9,13.2,2,28.6,12.75,1.0);q.until(()=>/They send/.test(q.M.say),30);q.at(27.0,13.4,2,28.6,12.75,1.0);q.run(.1)}],
 '10-attack':[0,q=>{q.until(()=>q.M.obj);q.at(26.9,12.5,2,30,11,1.4);q.until(()=>q.M.atk,60);q.run(.35)}],
 '11-pistol':[1,q=>{q.at(20,16.6,2,16.5,19,1.3);q.run(1.2)}],
 '12-first':[1,q=>{q.run(.4);q.at(24,20.4,2,40,20.4,1.4);q.until(()=>q.M.reb[0]&&q.M.reb[0].mode==='up',15);q.run(.75)}],
 '13-second-floor':[2,q=>{q.run(.3);q.at(66,17.2,1,56,17.4,1.3);q.run(1.4)}],
 '14-door-below':[2,q=>{q.run(.2);q.at(49.2,16.8,1,40,20,1.3);q.killAll();q.at(41,24.3,1,54.4,36,-3.7);q.run(2.6)}],
 '15-lobby':[3,q=>{q.at(39,30,0,28,30,1.2);q.run(3.2)}],
 '16-squad':[3,q=>{q.at(52.4,34.6,0,47.6,30.6,1.2);q.run(1.6)}],
 '17-bay-truck':[4,q=>{q.at(16.6,11.6,0,8,6,1.2);q.run(.3)}],
 '18-pharmacy':[3,q=>{q.run(.2);q.killAll();q.at(44.6,35.4,0,48,31.4,1.3);q.run(.5);q.until(()=>{q.killAll();return /pharmacy/.test(q.M.say)},60)}],
 '19-wrecked-party':[4,q=>{q.at(45.7,9.5,0,45.7,2.4,1.1);q.run(.3)}],
 '20-wrecked-desk':[4,q=>{q.at(43.4,36.6,0,48,31.6,.8);q.run(.3)}],
 '21-photo-late':[4,q=>{q.at(33.6,27.8,0,35.9,27.3,1.2);q.run(.3)}],
 '22-stair-c':[4,q=>{q.at(22.4,38.9,1,17,38.9,1.2);q.run(.3)}],
 '23-hostage-14m':[4,q=>host(q,14)],'24-hostage-8m':[4,q=>host(q,8.2)],
 '25-hostage-after':[4,q=>{host(q,9);q.M.host().shot=1;q.run(1.5)}],
 '26-empty-pistol':[4,q=>{host(q,9);q.M.host().shot=1;q.until(()=>q.M.cp===5,20);q.at(69.4,17.4,1,71.4,15.8,.1);q.run(.3)}],
 '27-red-room':[6,q=>{q.run(.3);q.at(16.4,17.2,2,14,5,1.0);q.run(.9)}],'28-red-floor':[6,q=>{q.run(.3);q.killAll();q.at(27.2,12.6,2,12,9.4,.4);q.run(.3)}],
 '29-old-man':[6,q=>{q.run(.3);q.killAll();q.run(1.4);q.at(12.2,9.9,2,7,8.7,.8);q.run(.15)}],
};
const E1=q=>{q.run(.3);q.killAll();q.run(1.4);q.at(9.2,10.2,2,7,8.7,.8);q.o=q.M.oldM()};
Object.assign(S,{'30-ending-1':[6,q=>{E1(q);q.run(2.9)}],'31-ending-2':[6,q=>{E1(q);q.until(()=>q.o.dn>.44);q.run(.8)}],'32-ending-3':[6,q=>{E1(q);q.until(()=>q.o.pull===1);q.run(.7)}],'33-ending-4':[6,q=>{E1(q);q.until(()=>q.M.ally.length);q.run(2.2);q.until(()=>q.M.gunLow===0,3);q.run(.05)}],'34-ending-5':[6,q=>{E1(q);q.until(()=>q.o.fallen);q.run(2.6)}],
 '35-end-card':[6,q=>{E1(q);q.until(()=>q.M.done,40)}],'36-civilian-shot':[4,q=>{q.run(.3);q.at(44.2,5.0,0,45.5,2.3,.42);q.run(.2);q.M.shoot({dmg:22})}],'37-circle':[4,q=>{q.run(.3);q.at(44.2,5.0,0,45.5,2.3,.42);q.run(.2)}]});
Object.assign(S,{'40-bodies':[2,q=>{q.run(.3);q.at(63,17.4,1,57,17.4,1);q.run(.6);const E=q.M.reb.filter(e=>e.hp>0);q.at(E[0].x+37.5+3,E[0].z+21+.6,1,E[0].x+37.5,E[0].z+21,1);for(const e of E){const h=e.head();q.P.yaw=Math.atan2(-(h.x-q.P.x),-(h.z-q.P.z));q.P.pitch=Math.atan2(h.y-q.P.y-1.6,Math.hypot(h.x-q.P.x,h.z-q.P.z));for(let i=0;i<8;i++){GA.step(1,1/60);q.M.shoot({dmg:22})}}q.run(1.4);q.at(E[0].x+37.5+3,E[0].z+21+.6,1,E[0].x+37.5,E[0].z+21,.2)}],'41-lobby-fight':[3,q=>{q.at(34.4,33,0,25,31,1.2);q.run(3.6)}],'42-lobby-fight2':[3,q=>{q.at(38,28,0,28,33,1.2);q.run(6)}],'43-six-rebels':[3,q=>{q.run(.2);q.killAll();q.run(.1);const F=q.M.F,K=['cap','miner','wrap','weld','plate','hood'];q.at(13,30.4,0,13,26,1.05);K.forEach((k,i)=>{const f=F.fig(k),g=['rifle','pipe','rifle','shovel','rifle','pipe'][i];f.hold(g);f.put(11-37.5+i*.82,0,27.2-21+Math.abs(i-2.5)*.12,.1*(2.5-i));F.P[g==='rifle'?'rifle':'club'](f,i,i===2?1:i===3?.3:0);f.pose()});GA.gun.visible=false;q.run(.04);GA.gun.visible=false}]});
const HOST=`window.host=(q,d)=>{q.run(.1);q.at(46.5,17.6,1,60,17.6);q.until(()=>{q.killAll();if(q.P.x<20)q.at(39.4,22.6,1,45,18);return q.M.host()},3)||(q.at(39,31.5,.6,39,24),q.run(.3),q.at(39,23.8,1,44,18),q.run(.6),q.killAll(),q.run(1.6),q.at(44.6,18,1,50,18),q.run(.3),q.at(46.2,18,1,50,18),q.until(()=>{q.killAll();return q.M.host()},12));const h=q.M.host();q.at(72-Math.sqrt(d*d-1.7*1.7),17.4,1,72,15.7,1.5);q.run(1.2)}`;
(async()=>{const out=process.argv[2],only=(process.argv[3]||'').split(',').filter(Boolean),dsf=+process.argv[4]||1;fs.mkdirSync(out,{recursive:true});const b=await kit.chromium.launch();const {page:p,errs}=await kit.open(b,{dsf});await p.evaluate(HELP);await p.evaluate('window.E1='+E1);await p.evaluate(HOST);await p.evaluate(BOT);
 await p.evaluate(()=>GA.msnGo(0));await p.waitForFunction(()=>GA.MSN,null,{timeout:60000});
 for(const k in S){if(only.length&&!only.some(o=>k.startsWith(o)))continue;const [cp,f]=S[k];try{await p.evaluate(([cp,f])=>{const q=mk();q.M.start(cp);(0,eval)('('+f+')')(q);q.G.state('paused')},[cp,f.toString()]);await p.waitForTimeout(220);await p.screenshot({path:out+'/'+k+'.png'})}catch(e){console.log(k,String(e).slice(0,300))}}
 console.log(errs.slice(0,4));process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
