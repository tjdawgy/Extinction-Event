// Batch 9a: 60 Marines ordered across Dust Basin past the crater, both ways: losses to the Ferals and time (node audit/sim/ferals9a.js 1|0 fromSeed toSeed; CELLS overrides NAV9)
const {loadFast}=require('./fast');const [,,on,from,to]=process.argv;const S=loadFast(1,{exports:['command','ctlHold','spawnUnit','directControl','NAV9']});
if(process.env.CELLS)S.NAV9.dustbasin=JSON.parse(process.env.CELLS);
const R=[];for(let k=+from;k<=+to;k++){S.reseed(k);const im=k%2;const g=S.newGame('normal',{seed:k,map:'dustbasin',factions:['lastfist','lastfist'],rework:{b8a:true,b9a:on==='1'}});g.countdown=0;g.noStorm=true;g.sides[1].aiT=1e9;const L=S.cur().L;
 S.directControl(g,0);const us=[];for(let i=0;i<60;i++){let u=220+(i%8)*16+k,v=110+Math.floor(i/8)*16+(k%5);if(im){u=L-u;v=-v}const e=S.spawnUnit(g,0,'rifle',u,v);S.ctlHold(e,u,v);e.moving=false;us.push(e)}
 S.command(g,0,us.map(e=>e.id),'go',im?L-1500:1500,im?150:-150);const P=new Map(),st=new Set();let done=0;
 for(let i=0;i<60*160;i++){S.update(g,S.TICK);g.events.length=0;if(process.env.TRACE&&i%180===0&&g.t>70){const e=us.filter(e=>e.hp>0&&Math.hypot(e.u-e.po.u,e.v-e.po.v)>150)[0];if(e)console.log(g.t.toFixed(0),e.id,e.u.toFixed(0),e.v.toFixed(0),e.moving,JSON.stringify(e.nav||null).slice(0,160),e.y7,e.s7,e.sx7,e.j7,g.guards.map(x=>[x.type,x.u|0,x.v|0,x.hp|0]).join(' '))}if(i%60===0){let far=0;for(const e of us){if(e.hp<=0)continue;if(e.po&&Math.hypot(e.u-e.po.u,e.v-e.po.v)>150)far++;const p=P.get(e.id);if(!p||!e.moving||Math.hypot(e.u-p[0],e.v-p[1])>8)P.set(e.id,[e.u,e.v,g.t]);else if(g.t-p[2]>10)st.add(e.id)}if(!far){done=g.t;break}}}
 R.push('d'+us.filter(e=>e.hp<=0).length+(im?'e':'w')+(done?done.toFixed(0):'>160')+(st.size?'!'+st.size:''))}


console.log(on==='1'?'on ':'off',R.join(' '));
