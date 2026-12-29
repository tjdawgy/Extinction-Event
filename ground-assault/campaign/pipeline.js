// Solo Op campaign, scene 1: "The Pipeline". Mars, 2352. To change a shot, change its line in SHOTS (camera, length, words); what moves in it is in ACTS under the same name.
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}};
const cl=x=>x<0?0:x>1?1:x,ss=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k)},mx=(a,b,k)=>a+(b-a)*k,PI=Math.PI,sin=Math.sin;
// metres along x: the pipeline is z 0, the truck's track z 12, the valve x 0 z 7, the leak x -118
const LEAK=-118,ROAD=12,VZ=7,PARK=-20.5;
// cam: [where, what it looks at, how wide (degrees across), then the same three at the end of the move]
const SHOTS=[
 {name:'title',dur:6,black:1,titles:[[.5,5.4,'MARS, 2352'],[2.5,5.4,'One billion people.']],snd:{wind:u=>[cl(u/2)*.8]},cuts:[{at:0,cam:[[-78,2.4,34],[-400,20,-60],46]}]},
 {name:'desert',dur:12,fin:1.4,snd:{wind:.9,engine:u=>[.03+.05*u/12,1.1]},cuts:[{at:0,cam:[[-80,2.1,27],[-190,7.4,-13],50]}]},
 {name:'drive',dur:10,snd:{wind:.55,engine:u=>[.62,1.18+.05*sin(u*1.3)]},cuts:[{at:0,ease:'lin',cam:[[-105,1.7,27],[-107.5,1.72,12],41,[-41,1.7,27],[-40.5,1.72,12],41]}]},
 {name:'valve',dur:12,snd:{wind:.6,engine:u=>u<4?[.10+.09*u,1.15]:[.42*(1-ss(6,6.8,u)),mx(1.05,.62,ss(4.5,6,u))]},cuts:[{at:0,cam:[[-13.0,1.45,12.9],[0,1.55,5.5],41,[-12.1,1.45,12.6],[0,1.55,5.5],41]},{at:4,cam:[[7.0,1.15,11.3],[-9.5,1.35,7.9],57]}]},
 {name:'talk',dur:14,snd:{wind:.6},lines:[[1.6,4.0,'Crowe','What\'d he take?'],[4.7,6.9,'Guard','Forty liters.'],[8.9,11.1,'Crowe','How long\'s he got?'],[11.6,13.7,'Guard','Till tomorrow.']],cuts:[{at:0,cam:[[-13.8,1.5,9.4],[0,1.52,6.5],42,[-12.4,1.5,9.2],[0,1.52,6.5],42]}]},
 {name:'water',dur:12,snd:{wind:.4,pour:u=>[ss(1.7,2.2,u)*(1-ss(5.8,6.4,u))]},cuts:[{at:0,near:.05,cam:[[-.10,1.22,5.98],[-.95,.88,7.08],54]},{at:7.2,near:.05,cam:[[-1.42,.52,5.72],[-1.03,.0,6.60],44]},{at:8.8,near:.05,cam:[[.66,.70,6.55],[-.04,.40,7.09],50]}]},
 {name:'leave',dur:6,snd:{wind:.85,engine:u=>u<2.7?[0]:[.5*ss(2.7,3.3,u),mx(.7,1.15,ss(2.8,5,u))]},cuts:[{at:0,cam:[[1.6,1.25,10.3],[-14,1.35,9.4],40]},{at:2.7,cam:[[-8,2.0,42],[-9,3.7,0],50]}]},
 {name:'ridge',dur:14,snd:{wind:.8,engine:u=>[.6*(1-ss(6,13,u))+.05,mx(.92,1.1,ss(5,8,u))]},cuts:[{at:0,ease:'io',wait:1.2,move:9.2,cam:[[-40,-3.6,5.5],[-10,1.2,1.5],50,[-37,8.6,5.5],[330,-33,22],50]}]},
 {name:'line',dur:10,snd:{wind:.35,engine:u=>[.46*ss(0,2.5,u)*(1-.75*ss(4,10,u)),1.0]},cuts:[{at:0,ease:'lin',cam:[[-34.5,2.7,-14.6],[14,2.9,-5.9],45,[-33.5,2.7,-14.6],[15,2.9,-5.9],45]}]}];

// everything the scene needs, made once. It yields often, so the picture behind the black opening never freezes
function*build(S){const {THREE,V,U,M}=S,A=S.A={},cast=C.cast(S),P=S.P=C.props(S),add=(g,o)=>{g.add(o);return o},grp=n=>{const g=new THREE.Group();S.scene.add(g);A[n]=g;return g},plane=(w,d,x=0,y=0,z=0)=>{const g=new THREE.PlaneGeometry(w,d);g.rotateX(-PI/2);const m=new THREE.Mesh(g,M.gnd);m.position.set(x,y,z);m.frustumCulled=false;return m};
 // ---- the desert
 const D=grp('des');A.floor=add(D,plane(12000,12000));add(D,P.pipeline(-1100,1100,{near:165}));yield;add(D,P.leak(LEAK));yield;(A.valve=add(D,P.valve())).position.z=VZ;yield;
 add(D,P.buttes([[-1500,-260,150,120,150],[-1240,-470,90,90,96],[-1750,190,120,110,210],[-2300,520,320,200,230],[-1150,-760,70,60,120],[-2600,-1150,420,240,250],[-1400,900,160,120,140],[1300,-700,170,140,150],[1700,-300,130,120,190],[1500,420,210,150,140],[2300,150,220,200,230],[-300,-1500,240,160,170],[250,-1250,110,90,120],[700,-1700,320,190,210],[-900,-1500,150,120,210]],5));yield;
 const clear=(x,z)=>Math.abs(z)>3.6&&Math.abs(z-ROAD)>2.6&&Math.hypot(x+4,z-VZ)>7.5;
 add(D,P.stones(P.scatter(230,-170,60,-40,60,.05,.75,31,clear)));add(D,P.stones(P.scatter(110,-420,260,-160,130,.3,2.6,77,(x,z)=>clear(x,z)&&Math.abs(z-ROAD)>7&&(Math.abs(z)>9||x<-170))));add(D,P.stones([[-86,17.5,.8],[-87.2,18.4,.36],[-84.7,18.9,.22],[-91,14.2,.5],[-6.2,4.9,.3],[-9,14.9,.42],[3.6,13.1,.5],[-3.8,9.8,.13],[-2.2,8.9,.09],[-5.4,7.3,.1]]));yield;
 add(D,P.grass(5200,k=>{const x=LEAK-2+k()*47,z=(k()+k()-1)*1.9*(1-ss(20,46,x-LEAK));return [x,z-sin((x-LEAK)*.13)*.35,.13+k()*.34]},9));yield;
 A.drops=P.drops(5);add(D,A.drops.g);A.dust=P.dust(150);S.scene.add(A.dust.g);
 // ---- the truck and the people in it. Everyone sits in the truck's own space
 A.truck=P.truck();S.scene.add(A.truck.g);yield;
 const crowe=A.crowe=cast.crowe();yield;const dunn=A.dunn=cast.dunn();yield;const pet=A.pet=cast.petrova();yield;A.guard=cast.guard();add(D,A.guard.g);yield;
 A.truck.body.add(dunn.g,pet.g);
 A.guard.g.position.set(-1.7,0,3.0);A.guard.g.rotation.y=-PI/2+.10;
 // ---- the man at the wheel
 const man=A.man=cast.civilian({shirt:0x968464,legs:0x57554e,scarf:0x8a6e56,skin:0x6f4a34,hat:'wrap',thin:1,shawl:1,fine:1,ow:.0035});add(D,man.g);man.g.position.set(-.52,0,VZ);man.g.rotation.y=-PI/2;yield;
 A.can=P.canteen();add(D,A.can);A.rope=P.rope(64,.014);add(D,A.rope.g);A.lash=P.rope(16,.014);add(D,A.lash.g);
 {const r=P.raw(),n=18,k=S.rnd(6),q=[...Array(n)].map(()=>.78+k()*.4);for(let i=0;i<n;i++){const a=i/n*PI*2,b=(i+1)%n/n*PI*2;r.tri([0,0,0],[Math.cos(b)*q[(i+1)%n],0,Math.sin(b)*q[(i+1)%n]],[Math.cos(a)*q[i],0,Math.sin(a)*q[i]],0x5e2c1e)}const g=r.geo();A.wet=[[0,0,.15],[.13,-.09,.07],[-.12,.08,.055],[.05,.15,.045]].map(([x,z,s])=>{const m=S.mesh(g,M.flat,false);m.position.set(-1.10+x,.014,6.55+z);m.userData.s=s;m.renderOrder=-1;return add(D,m)})}yield;
 // ---- the ridge and the valley
 const R=grp('val'),h=A.h=x=>x<=-12?.17*x+.30:x<12?.17*x+.30-Math.pow((x+12)/24,2)*24*.255:Math.max(-60,x<170?-3.78-.34*(x-12):-57.5-2.5*ss(170,215,x)),slope=A.slope=x=>Math.atan((h(x+.5)-h(x-.5)));
 {const xs=[-900];for(let x=-300;x<-30;x+=30)xs.push(x);for(let x=-30;x<30;x+=2)xs.push(x);for(let x=30;x<230;x+=10)xs.push(x);xs.push(230);const zs=[];for(let z=-900;z<=900;z+=z>-60&&z<60?6:40)zs.push(z);const W=(x,z)=>h(x)+(Math.abs(z)>7?ss(7,60,Math.abs(z))*(1.6*sin(z*.045+1)+1.1*sin(z*.11+x*.03))*(1-ss(60,200,x)):0),pos=[],idx=[];for(const x of xs)for(const z of zs)pos.push(x,W(x,z),z);const m=zs.length;for(let i=0;i<xs.length-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j;idx.push(a,a+1,a+m,a+1,a+m+1,a+m)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setIndex(idx);g.computeVertexNormals();const e=new THREE.Mesh(g,M.gnd);e.frustumCulled=false;R.add(e);R.add(plane(9000,12000,230+4500,-60,0));A.W=W;
  // stones on the slope, and the pipeline going down to the green
  const k=S.rnd(12),r=P.raw();for(let i=0;i<120;i++){const x=-70+k()*150,z=-60+k()*110;if(Math.abs(z)<3.2||Math.abs(z+34)<4)continue;const s=.12+Math.pow(k(),5)*1.5;r.blob([0x9c4a30,0x85392a,0xb05a3a][k()*3|0],x,W(x,z)+s*.2,z,s,s*.6,s*.9,k,.45)}
  const tube=(z,rr,x0,x1,up)=>{const xs2=[];for(let x=x0;x<=x1;x+=x<230?14:120)xs2.push(x);const Y=x=>(x<230?W(x,z):-60)+up,n=10;for(let i=0;i<xs2.length-1;i++){const a=xs2[i],b=xs2[i+1];for(let j=0;j<n;j++){const p=j/n*PI*2,q=(j+1)/n*PI*2,at=(x,t,e=0)=>[x,Y(x)+Math.cos(t)*(rr+e),z+sin(t)*(rr+e)];r.quad(at(a,p),at(a,q),at(b,q),at(b,p),i%4===1?0xb2402f:0xc6b699)}if(i%2===0)r.box(0x6a5b50,a,Y(a)-up,z,.9,up,2.6)}};tube(-34,1.9,-240,1200,3.4);R.add(S.mesh(r.geo(),null,false));yield;
  // the town: pale houses with flat roofs, a few towers, water tanks, trees along the river; and the hospital, white, alone in front
  const rv=x=>-40+x*.10+95*sin(x*.0052),t=P.raw(),c=[0xd8bd97,0xc9a47c,0xe2cdaa,0xb98d69,0xcfb193],tree=(x,z,s,cc)=>t.blob(cc||[0x3d5a26,0x4b6c2c,0x33501f][k()*3|0],x,-60+s*.75,z,s*.8,s,s*.8,k,.4);
  for(let i=0;i<620;i++){const x=1190+Math.pow(k(),1.3)*1100,z=-760+k()*1500+rv(1200)*.3;if(Math.abs(z-rv(x))<34+x*.018+24)continue;const f=1-Math.abs(z)/900,w=12+k()*20,d=12+k()*20,q=k()<.10*f?34+k()*52*f:6+k()*15*Math.max(.3,f);t.box(c[k()*5|0],x,-60,z,w,q,d,0xe9d6b4);if(k()<.22)t.box(0x8d8277,x+3,-60+q,z,5,3.4,5);if(q>24)for(let j=1;j<q/8;j++)t.box(0x7c8e90,x-w/2-.15,-60+j*8-3,z,.3,2.2,d*.82)}
  for(let i=0;i<460;i++){const x=345+Math.pow(k(),.8)*1500,s=k()<.5?-1:1;tree(x,rv(x)+s*(34+x*.018+7+k()*11),4+k()*5)}for(let i=0;i<150;i++){const x=422+Math.floor(k()*9)*92,z=-520+k()*1100;if(Math.abs(z-rv(x))>60+x*.02)tree(x+2,z,3+k()*3)}yield;
  const H=(x,z,w,d,q,o=0)=>{t.box(0xf6f3ea,x,-60,z,w,q,d,0xfffdf5);for(let j=0;j<Math.floor((q-3)/5.2);j++)t.box(0x6f949c,x-w/2-.15,-60+3.4+j*5.2,z,.4,2.4,d*.88)},hx=905,hz=92;t.box(0x5f8a35,hx-10,-60,hz,170,.5,210);H(hx,hz,34,56,40);H(hx+6,hz-52,30,50,24);H(hx+6,hz+52,30,50,24);H(hx-20,hz,16,22,9);t.box(0xf6f3ea,hx,-20,hz,12,9,12,0xfffdf5);t.box(0xc8262e,hx-6.3,-17.5,hz,.4,4.6,6.4);t.box(0x9db7bb,hx+22,-60,hz-86,10,16,10);for(let i=0;i<34;i++)tree(hx-88+k()*20,hz-100+i*6.1,4.5+k()*3);for(let i=0;i<14;i++)tree(hx-60+k()*30,hz+(k()<.5?-1:1)*(34+k()*62),4+k()*3);
  // the pumps where the pipe comes in, along the straight edge
  for(let z=-620;z<620;z+=62){t.box(0xb9a98d,322,-60,z,7,6,9,0xd8c7a6);t.box(0x86232a,318.4,-57.5,z,.4,2.4,5)}t.box(0x9a8d78,331,-60,0,3,2.4,1800,0xcbbd9d);
  M.sh2=M.sh.clone();M.sh2.uniforms={...U,uPl:{value:new THREE.Vector4(0,1,0,-60)}};const g2=t.geo(),town=new THREE.Mesh(g2,M.obj),sh=new THREE.Mesh(g2,M.sh2);sh.renderOrder=2;town.add(sh);R.add(town)}yield;
 add(R,P.buttes([[3900,-1500,420,300,330],[4300,-300,380,260,250],[4100,1200,460,300,370],[3600,2300,300,220,280],[3700,-2700,360,240,260]],3,-60));yield;
 // ---- the hospital's front, and the line
 const L=grp('hos');add(L,plane(6000,6000));{const t=P.raw(),k=S.rnd(44),w=0xf7f8fa,to=0xffffff,gl=0x5f868f,x0=62,QZ=-9;
  const wing=(z0,z1,q,x)=>{t.box(w,x+12,0,(z0+z1)/2,24,q,z1-z0,to);for(let y=2.2;y<q-2;y+=4.4)for(let z=z0+2;z<z1-2.6;z+=4){t.box(gl,x-.06,y,z+1.3,.14,2.1,2.6);t.box(0xd9d4c6,x-.16,y-.22,z+1.3,.34,.2,3)}t.box(0xe2dccb,x+12,q,(z0+z1)/2,24.6,.7,z1-z0+.6,to)};wing(-52,-20,13.2,x0+4);wing(2,36,13.2,x0+4);wing(-20,2,26.4,x0);
  // the door: dark, tall, under a porch on two posts
  t.box(w,x0-2.6,4.7,QZ,6.4,.7,11,to);for(const s of [1,-1]){t.box(w,x0-5.2,0,QZ+s*4.7,.6,4.7,.6);t.box(gl,x0-.12,0,QZ+s*2.6,.3,3.6,1.8)}t.box(0x23282b,x0-.10,0,QZ,.3,3.6,3.2);t.box(0xd7d0bf,x0-3,0,QZ,7,.14,9,0xe6e0d0);
  t.box(0xc8262e,x0-.12,17.5,QZ,.3,3.6,6.4);t.box(w,x0-.3,18.9,QZ,.3,.8,4.6);
  const tr=(x,z,s)=>{t.box(0x6b4a34,x,0,z,.34*s,2.2*s,.34*s);for(let i=0;i<4;i++)t.blob([0x3d5a26,0x4b6c2c,0x557a31][i%3],x+(k()-.5)*2*s,(2.9+k()*1.6)*s,z+(k()-.5)*2*s,1.7*s,1.35*s,1.7*s,k,.35)};for(const [x,z,s] of [[34,-22,1.1],[20,-27,1.3],[48,-20,1],[2,-31,1.4],[30,8.5,1.1],[46,8,1],[12,9.5,1.25],[-8,10.5,1.1],[60,16,1.3],[-18,-34,1.5],[-2,16,1.2],[28,20,1.4]])tr(x,z,s);
  for(let x=-24;x<60;x+=14){t.box(0x4b4a48,x,0,5.4,.12,4.6,.12);t.box(0x4b4a48,x,4.55,5.0,.16,.1,1.0)}for(let i=0;i<90;i++){const z=(k()<.5?-1:1)*(70+k()*260),q=5+k()*14;t.box([0xd8bd97,0xc9a47c,0xe2cdaa][i%3],40+k()*330,0,z,10+k()*12,q,10+k()*12,0xe9d6b4)}add(L,S.mesh(t.geo()));yield;
  add(L,P.grass(2600,k=>{const x=-31+Math.pow(k(),1.5)*34,z=-11.1-k()*9;return [x,z,.07+k()*.15]},12));add(L,P.grass(900,k=>[-24+Math.pow(k(),1.2)*30,-4.4-k()*2.2,.06+k()*.12],13));yield;
  // the people. No two neighbours alike: shirt, legs and headgear all differ from the one ahead and the one behind
  const SHIRT=[0xb8a584,0x8a96a0,0xa98362,0xc9bfa5,0x7f8a72,0xa86f56,0x9aa7ad,0xb79a6d,0x8c7f74,0xd2c7ae],LEG=[0x5b6a7c,0x8b7a5e,0x6b6258,0x4d5866,0xa08d6c,0x77694f],HATS=[0,'cap',0,'wide','wrap',0,'hood',0],SK=[0x5d3c2a,0x8a5a3e,0xb98360,0x74492f,0xc79a78,0x4a3024],HR=[0x1f1713,0x3a2618,0x6f665e,0x15110f,0x8d857c],SC=[0x8a4a34,0x5f6f6a,0xa98a52,0x6d5a72,0x9c9078];let prev={};
  const one=(low,i)=>{let s,l,ht;do s=SHIRT[k()*SHIRT.length|0];while(s===prev.s);do l=LEG[k()*LEG.length|0];while(l===prev.l);do ht=HATS[k()*HATS.length|0];while(ht===prev.ht&&ht);prev={s,l,ht};const o={shirt:s,legs:l,skin:SK[k()*6|0],hair:HR[k()*5|0],hat:ht||null,scarf:SC[k()*5|0],shawl:k()<.16,coat:k()<.28,vest:k()<.2?['D','G-','B'][k()*3|0]:0,pack:k()<.2,ow:.003,thin:k()<.3,wide:k()<.2,long:!ht&&k()<.4,bun:!ht&&k()<.25,roll:k()<.62?'L':'R',low};const r=cast.civilian(o),q=k()<.5?1:-1,e=o.roll==='L'?1:-1,f=k();
   // weight on one leg, a head bowed or looking along the line, the bared arm bent and held
   r.hips(.035*q,-.018,0,[0,.10*q*k(),.045*q]);r.back(.03+k()*.10,-.06*q,-.05*q);r.head(.10+k()*.30,(k()-.5)*.5,(k()-.5)*.08);r.foot('L',[.12,.12,.03+.07*k()],[.2,0,1],0,.2+k()*.2);r.foot('R',[-.12,.12,-.04+.07*k()],[-.2,0,1],0,-.2-k()*.2);
   const A1=(kk,T,p)=>r.arm(kk,T,p,[.12,0,0]),b=o.roll,a=b==='L'?'R':'L';if(f<.5){A1(b,[e*.21,1.09,.27],[e*.5,-.6,-.6]);A1(a,[e*.10,1.06,.25],[-e*.6,-.5,-.5])}else if(f<.8){A1(b,[e*.33,.98,.21],[e*.4,-.3,-1]);A1(a,[-e*.29,.90,.03],[-e*.5,-.2,-1])}else{A1(b,[e*.30,.90,.05],[e*.5,-.2,-1]);A1(a,[-e*.05,1.05,.25],[-e*.6,-.5,-.6])}
   return r};
  const N=86,far=[];for(let i=0;i<26;i++){far.push(one(i>9,i));if(i%3===2)yield}const near=[],rest=[];let x=-23.4;for(let i=0;i<N;i++){const j=i<26?i:10+(i*7)%16,at=[x,0,QZ+(k()-.5)*.55,PI/2+(k()-.5)*.34,.93+k()*.11];(i<10?near:rest).push([far[j],at,k()*7]);x+=.84+k()*.34;if(x>x0-1.6)break}
  add(L,S.mesh(cast.bake(near),M.sway,false));add(L,S.mesh(cast.bake(rest),M.sway,false));yield;
  // their shadows, still (the sway is too small to see in them)
  for(const l of [near,rest]){const m=new THREE.Mesh(S.inner(L.children[L.children.length-(l===near?2:1)].geometry),M.sh);m.frustumCulled=false;m.renderOrder=2;A['q'+(l===near?0:1)]=m}L.add(A.q0,A.q1)}yield;
 poses(S)}

// the ones who hardly move: posed once
function poses(S){const A=S.A,{dunn,pet,man}=A,P=S.P;
 dunn.g.position.set(-.30,.47,.20);dunn.g.rotation.y=PI;for(const [k,s] of [['L',1],['R',-1]]){dunn.foot(k,[s*.19,.66,.50],[s*.3,1,.4],0,s*.2);}
 pet.g.position.set(-.18,.42,-2.62);pet.g.rotation.y=.12;for(const [k,s] of [['L',1],['R',-1]])pet.foot(k,[s*.17,.72,.56],[s*.35,1,.3],0,s*.2);
 // the rope: turns round both wrists and the wheel's lowest bar. k: 0 loose, 1 pulled tight; the tail runs to e
 const V=S.V,RIM={x:0,y:P.WH.y-P.WH.R};A.bind=(k,e)=>{const n=A.rope.n,L=[],T=3.6;for(let i=0;i<=n;i++){const q=i/n,a=q*T*PI*2+2.2,sl=(1-k)*(.016+.014*sin(q*9+1)),rx=.110+sl,ry=.086+sl;L.push(V(RIM.x-.036+Math.cos(a)*rx,RIM.y+.020+sin(a)*ry-(1-k)*.026*(1-sin(a)),VZ-.052+.104*q+(1-k)*.02*sin(a*1.3)))}A.rope.set(L);
  const s=L[n],m=A.lash.n,B=[];for(let i=0;i<=m;i++){const q=i/m,sag=(1-k)*.16*sin(q*PI);B.push(V(mx(s.x,e[0],q),mx(s.y,e[1],q)-sag,mx(s.z,e[2],q)))}A.lash.set(B)};A.RIM=RIM}

// small helpers for the acts
const seat=(A,t,k=1)=>{const {crowe,dunn,pet,truck}=A;if(crowe.g.parent!==truck.body){truck.body.add(crowe.g)}crowe.g.visible=true;crowe.g.scale.setScalar(1);crowe.g.position.set(-.45,.37,.90);crowe.g.rotation.set(0,0,0);crowe.cape.g.visible=false;
 crowe.hips(0,0,0,[-.10,0,0]);crowe.back(.06,.04*sin(t*.4),.02*sin(t*2.9)*k);crowe.head(.04,-.10+.10*sin(t*.31),-.02*sin(t*2.9)*k);for(const [q,s] of [['L',1],['R',-1]])crowe.foot(q,[s*.15,.90,.62],[s*.1,1,.2],.3,0);crowe.arm('L',[.05,1.41,.62],[.6,-.7,-.2],[.35,0,0],{body:1});crowe.arm('R',[-.40,1.285,.44],[-1,-.2,-.5],[.15,0,.1],{body:1});crowe.tail.set(t,.55*k);
 // asleep: chins down, heads rolling with the road, a slow breath
 const b=sin(t*1.5)*.012,r=k*(sin(t*2.9+2)*.035+sin(t*1.7)*.03);dunn.hips(0,0,0,[-.22,0,.03]);dunn.back(.05+b,0,-.03+r*.4);dunn.head(.42+k*sin(t*3.7)*.03,.12,.16+r);dunn.arm('L',[.10,1.10,.27],[1,-.5,-.2],[.2,0,0]);dunn.arm('R',[-.08,1.03,.29],[-1,-.5,-.2],[.2,0,0]);
 pet.hips(0,0,0,[-.30,0,-.04]);pet.back(.04+b,0,.05-r*.4);pet.head(.36+k*sin(t*3.7+1)*.03,-.35,-.22-r);pet.arm('L',[.22,.98,.30],[1,-.3,-.3],[.2,0,0]);pet.arm('R',[-.16,.96,.30],[-1,-.3,-.3],[.2,0,0])};
const drive=(A,x,z,t,o={})=>{const g=A.truck.g;g.visible=true;g.position.set(x,o.y||0,z);g.rotation.set(o.p||0,o.yaw==null?PI/2:o.yaw,0,'YXZ');A.truck.roll(x);A.truck.bob(t,o.bob==null?1:o.bob)};
const walker=(S,x,z,yaw,d,t,w,o)=>{const c=S.A.crowe;if(c.g.parent!==S.A.des)S.A.des.add(c.g);c.g.visible=true;c.cape.g.visible=true;c.g.position.set(x,0,z);c.g.rotation.set(0,yaw,0);c.g.scale.setScalar(1);c.walk(d,o);c.cape.set(t,w);c.tail.set(t,w)};
const steps=(S,a,f)=>{if(a.last<a.u&&Math.floor(f(a.last)/.66+.02)<Math.floor(f(a.u)/.66+.02))S.snd.hit('step',.8)};
const once=(S,a,T,k,v)=>{if(a.last<T&&a.u>=T)S.snd.hit(k,v)};
const SUNA=[-.62,.34,.55],SUNB=[-.92,.30,-.22];
// the man: sitting against the wheel, wrists behind him. up: how far his head is lifted
const tied=(S,t,up=0)=>{const {man}=S.A,b=sin(t*1.25)*.012;man.hips(0,-.845,-.02,[-.20+b,0,.02]);man.back(.40+b-.26*up,.04,.02);man.head(.74-.86*up,.10*(1-up),.05);man.foot('L',[.17,.115,.80],[.3,1,.1],-.45,.3);man.foot('R',[-.16,.115,.52],[-.35,1,.1],0,-.25);man.g.updateMatrixWorld(true);for(const [k,s] of [['L',1],['R',-1]]){const w=man.g.worldToLocal(S.V(-.115,.425,VZ+s*.062));man.arm(k,w,[s*.15,-1,-.55],[.25,0,s*-.1],{body:1})}};

const ACTS={
 title(S,a){ACTS.desert(S,a)},
 desert(S,a){const A=S.A,x=-470+8.5*a.u;S.sun(...SUNA);seat(A,a.t);drive(A,x,ROAD,a.t);tied(S,a.t);A.dust.set(a.t,b=>{const X=-470+8.5*(b-6);return [X-3.4,0,ROAD]},{every:.09,life:9.5,size:[1.2,6],rise:2.6,wind:[-.8,0,.9]})},
 drive(S,a){const A=S.A,x=u=>-107+6.7*u;S.sun(...SUNA);seat(A,a.t);drive(A,x(a.u),ROAD,a.t);tied(S,a.t);A.dust.set(a.t,(b,i)=>[x(a.u-(a.t-b))-3.2-(i%3)*.5,0,ROAD+(i%2?.9:-.9)],{every:.021,life:3.0,size:[.22,1.15],rise:.35,wind:[-.5,0,-.5]})},
 valve(S,a){const A=S.A;S.sun(...SUNB);tied(S,a.t);A.bind(0,[.16,.16,VZ+.2]);const go=v=>{const T=2.1,k=cl(v/T);return PARK-7.6+7.6*(1-(1-k)*(1-k))},v=a.n?a.v:0;
  drive(A,a.n?go(v):-60,ROAD,a.t,{bob:a.n?1-ss(1.4,2.3,v):1});seat(A,a.t,a.n?1-ss(1.4,2.3,v):1);
  if(a.n){A.dust.set(a.t,(b,i)=>{const q=v-(a.t-b);return q>2.0?null:[go(q)-2.4-(i%3)*.8,0,ROAD+(i%2?.9:-.9)]},{every:.023,life:3.2,size:[.25,1.3],rise:.5,wind:[1.2,0,-.3]});once(S,a,6.6,'door',.5);
   if(v>3){const d=u=>Math.max(0,u-7.0)*1.32,D=d(a.u),x=PARK+1.9+D*.985,z=13.5-D*.17-(1-ss(0,2.2,D))*0;walker(S,x,z,PI/2+.17,D,a.t,.75,{});steps(S,a,d)}}},
 talk(S,a){const A=S.A;S.sun(...SUNB);tied(S,a.t);A.bind(0,[.16,.16,VZ+.2]);drive(A,PARK,ROAD,a.t,{bob:0});const T=1.25,V0=1.3,f=u=>u<T?V0*u-V0*u*u/(2*T)*1:V0*T/2,D=f(a.u),end=f(T),c=A.crowe;
  // the last steps slow into a stand: the walk is blended out, feet planted
  walker(S,-3.0-(end-D),9.15+(end-D)*.17,PI/2+.17,D+.66*3.36-end,a.t,.62,{arms:1-ss(.3,1.1,a.u)});steps(S,a,u=>f(u)+.66*3.36-end);const k=ss(.45,1.35,a.u);
  if(k>0){const w=.030*sin(a.t*.32),br=sin(a.t*1.4)*.008;c.hips(mx(c.J.pel.position.x,.045+w,k),mx(c.J.pel.position.y-.98,-.022,k),0,[mx(.03,0,k),mx(0,-.08,k),mx(0,.035,k)]);c.back(.03+br,.06,-.03);c.head(mx(-.02,.20,k),mx(0,-.06-.42*(ss(2.8,3.8,a.u)-ss(7.0,8.0,a.u)+ss(11,11.9,a.u)*.9),k),0);
   c.foot('L',[mx(.135,.17,k),.12,mx(.18,.10,k)],[.25,0,1],0,.22);c.foot('R',[mx(-.135,-.16,k),.12,mx(-.22,-.08,k)],[-.25,0,1],0,-.25);c.arm('L',[.41,.95,.06],[.5,-.1,-1],[.08,0,0]);c.arm('R',[-.36,.93,.02],[-.75,-.1,-.9],[.05,0,0])}},
 water(S,a){const A=S.A,{crowe:c,man,can}=A,V=S.V;S.sun(...[[-.72,.42,-.50],[-.80,.42,-.10],[.62,.55,-.30]][a.n]);A.truck.g.visible=false;const u=a.u,up=ss(.5,1.5,u)*(1-ss(6.2,7.1,u)*.8);tied(S,a.t,a.n?0:up+.03*sin(u*4.2)*ss(1.8,2.2,u)*(1-ss(5.6,6.2,u)));
  if(c.g.parent!==A.des)A.des.add(c.g);c.g.visible=a.n!==1;c.cape.g.visible=true;c.g.scale.setScalar(1);can.visible=!a.n;S.U.uPipe.value.w=0;A.wet.forEach((m,i)=>{const k=a.n===1?ss(i*.35,1.7+i*.2,a.v)*.55+.45:a.n?1:ss(2.4+i*.5,6.5,u);m.visible=k>.02;m.scale.setScalar(m.userData.s*(.3+.7*k))});
  if(a.n<2){// kneeling before him, the canteen in the left hand, the right under the chin of it
   c.g.position.set(-1.50,0,7.10);c.g.rotation.set(0,PI/2,0);c.hips(0,-.50,0,[.12,0,0]);c.back(.22,.05,0);c.head(.25,0,0);c.foot('L',[.16,.12,.30],[.2,.3,1],0,.1);c.foot('R',[-.15,.10,-.42],[-.1,-.6,1],1.1,0);c.g.updateMatrixWorld(true);man.g.updateMatrixWorld(true);
   const mo=man.J.hed.localToWorld(V(0,.072,.125)),in_=ss(.4,1.5,u)*(1-ss(6.3,7.1,u)),ti=ss(1.4,2.2,u)*(1-ss(5.7,6.3,u))*(.8+.2*ss(2,5,u)),at=mo.clone().add(V(-.20*(1-in_)-.012,-.13*(1-in_)+.012,-.02*(1-in_)));
   const an=mx(-.35,1.05,ti),d=V(-Math.cos(an)*.98,sin(an),-.12).normalize();can.position.copy(at);can.quaternion.setFromUnitVectors(V(0,-1,0),d);can.rotateY(.35);can.updateMatrixWorld(true);
   const wl=can.localToWorld(V(-.03,-.215,.155)),wr=can.localToWorld(V(.03,-.23,-.13));for(const [k,w,p,h] of [['L',wl,[1,-.8,-.2],[-.35,.2,.55]],['R',wr,[-1,-.8,-.2],[-.35,-.2,-.5]]])c.arm(k,c.g.worldToLocal(w),p,h,{body:1});c.cape.set(a.t,.35);c.tail.set(a.t,.3);
   A.drops.g.visible=u>2.2;A.drops.set(a.t,a.n?.26:.30,b=>{const q=a.u-(a.t-b);return q<2.2||q>8.7?null:a.n?[-1.10+.03*sin(b*7),.72,6.55+.03*sin(b*11)]:[mo.x-.012,mo.y-.035,mo.z]},.01);if(a.n)for(let i=0;i<4;i++)once(S,a,7.3+i*.4,'drip',.8);else once(S,a,.9,'cloth',.7)}
  else{// the rope. His hand comes in, finds it slack, and draws it tight
   const v=a.v,k=ss(1.55,2.35,v),rea=ss(.05,.8,v),lift=ss(1.3,2.3,v),e=[mx(.08,.16,lift),mx(.33,.47,lift),mx(VZ+.16,VZ+.29,lift)];A.drops.g.visible=false;A.bind(k,e);once(S,a,8.8+1.5,'rope',1);once(S,a,8.9,'cloth',.6);
   c.J.thL.visible=c.J.thR.visible=false;c.g.position.set(.16,.10,8.02);c.g.rotation.set(0,PI+.25,0);c.hips(0,-.45,0,[.2,0,0]);c.back(.35,0,0);c.head(.3,0,0);c.foot('L',[.2,.2,.3],[0,.3,1]);c.foot('R',[-.2,.2,-.3],[0,.3,1]);c.g.updateMatrixWorld(true);const w=V(e[0]+.03+.12*(1-rea),e[1]+.075+.10*(1-rea),e[2]+.115+.35*(1-rea));c.arm('R',c.g.worldToLocal(w),[-.5,1,.3],[mx(-.1,.25,rea),0,0],{body:1});{c.g.updateMatrixWorld(true);const o=1-rea,p=c.J.haR.localToWorld(V(.004,-.092,-.030));c.g.position.add(V(e[0]-.05*o,e[1]+.13*o,e[2]+.34*o).sub(p))}c.arm('L',[.5,1.2,-.2]);c.cape.set(a.t,.2);c.tail.set(a.t,.2)}},
 leave(S,a){const A=S.A;S.sun(...SUNB);tied(S,a.t);A.bind(1,[.05,.10,VZ+.19]);
  if(!a.n){const d=u=>1.36*u+.9;drive(A,PARK,ROAD,a.t,{bob:0});seat2(A,a.t);walker(S,-4.4-d(a.u)*.985,9.0+d(a.u)*.13,-PI/2-.13,d(a.u),a.t,1.25,{});steps(S,a,d)}
  else{const go=v=>PARK+3+.5*1.9*Math.pow(Math.max(0,v-.25),2),v=a.v;drive(A,go(v),ROAD,a.t,{bob:.6});seat(A,a.t,.6);A.dust.set(a.t,(b,i)=>{const q=v-(a.t-b);return q<.3?null:[go(q)-2.2-(i%3)*.7,0,ROAD+(i%2?.9:-.9)]},{every:.021,life:3,size:[.25,1.25],rise:.45,wind:[1.0,0,.2]})}},
 ridge(S,a){const A=S.A,x=u=>-24+(u<6?2.9*u:17.4+2.9*(u-6)+.12*Math.pow(u-6,2)),X=x(a.u),p=A.slope(X);S.sun(-.50,.34,.60);const n=Math.hypot(.17,1);S.U.uPl.value.set(-.17/n,1/n,0,.30/n);if(X>-8)S.U.uPl.value.set(-sin(p),Math.cos(p),0,(-sin(p))*X+Math.cos(p)*A.h(X));seat(A,a.t);drive(A,X,0,a.t,{y:A.h(X)+.02,p:-p});A.dust.set(a.t,(b,i)=>{const q=x(a.u-(a.t-b))-2.4-(i%3)*.8;return [q,A.h(q),(i%2?.9:-.9)]},{every:.023,life:3.2,size:[.22,1.15],rise:.35,wind:[-.7,0,-.8]})},
 line(S,a){const A=S.A;S.sun(-.42,.36,-.62);S.U.uLeak.value.z=-9;const x=-40+7.6*a.u;seat(A,a.t,.6);drive(A,x,.9,a.t,{bob:.5});A.dust.g.visible=false}};
const seat2=(A,t)=>{const p=A.crowe;const v=p.g.parent;seat(A,t,0);A.truck.body.remove(p.g);void v}; // the two in the back only
C.scenes.pipeline={shots:SHOTS,build,at(S,a){const A=S.A,U=S.U,n=a.name,set=n==='ridge'?1:n==='line'?2:0;A.des.visible=!set;A.val.visible=set===1;A.hos.visible=set===2;A.dust.g.visible=true;U.uSet.value=set;U.uPl.value.set(0,1,0,0);U.uPipe.value.set(3.5,0,1.9,set?0:1);U.uLeak.value.set(LEAK,0,ROAD,46);U.uSun.value.set(...(set===2?[1.16,1.10,1.0]:[1.24,1.06,.86]));
 if(set===1)U.uFog.value.set(260,3600,.80,0);else if(set===2)U.uFog.value.set(70,900,.80,0);else U.uFog.value.set(60,1500,.93,0);const far=n==='desert'||n==='drive'||n==='title';A.floor.renderOrder=n==='water'?-2:0;A.valve.visible=A.guard.g.visible=A.man.g.visible=!far;A.can.visible=false;A.crowe.J.thL.visible=A.crowe.J.thR.visible=true;A.drops.g.visible=n==='desert'||n==='title'||n==='drive';for(const m of A.wet)m.visible=n!=='desert'&&n!=='drive'&&n!=='title'&&n!=='valve'&&n!=='talk';
 if(A.drops.g.visible)A.drops.set(a.t,.34,(b,i)=>[LEAK-.5+(i*.37%1),1.55,.1],.02);if(n==='valve')A.dust.g.visible=!!a.n;if(n==='talk'||n==='water')A.dust.g.visible=false;if(n==='leave')A.dust.g.visible=!!a.n;ACTS[n](S,a)}};
})();
