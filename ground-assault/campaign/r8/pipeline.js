// Solo Op campaign, scene 1: "The Pipeline". Mars, 2352. To change a shot, change its line in SHOTS (camera, length, words); what moves in it is in ACTS under the same name.
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}};
const cl=x=>x<0?0:x>1?1:x,ss=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k)},mx=(a,b,k)=>a+(b-a)*k,PI=Math.PI,sin=Math.sin;
// metres along x: the pipeline is z 0, the truck's track z 12, the valve x 0 z 7, the leak x -118
const LEAK=-118,ROAD=12,VZ=7,PARK=-17.5;
// cam: [where, what it looks at, how wide (degrees across), then the same three at the end of the move]
const SHOTS=[
 {name:'title',dur:6,black:1,titles:[[.5,5.4,'MARS, 2352'],[2.5,5.4,'One billion people.']],snd:{wind:u=>[cl(u/2)*.8]},cuts:[{at:0,cam:[[-78,2.4,34],[-400,20,-60],46]}]},
 {name:'desert',dur:12,fin:1.4,snd:{wind:.9,engine:u=>[.03+.05*u/12,1.1]},cuts:[{at:0,cam:[[-80,2.1,27],[-190,7.4,-13],50]}]},
 {name:'drive',dur:10,snd:{wind:.55,engine:u=>[.62,1.18+.05*sin(u*1.3)]},cuts:[{at:0,ease:'lin',cam:[[-105,1.7,27],[-107.5,1.72,12],41,[-41,1.7,27],[-40.5,1.72,12],41]}]},
 {name:'valve',dur:12,snd:{wind:.6,engine:u=>u<4?[.10+.09*u,1.15]:[.42*(1-ss(6,6.8,u)),mx(1.05,.62,ss(4.5,6,u))]},cuts:[{at:0,cam:[[-13.0,1.45,12.9],[0,1.55,5.5],41,[-12.1,1.45,12.6],[0,1.55,5.5],41]},{at:4,cam:[[3.6,1.45,19],[-3.7,1.28,12.2],66]}]},
 {name:'talk',dur:14,snd:{wind:.6},lines:[[1.6,4.0,'Crowe','What\'d he take?'],[4.7,6.9,'Guard','Forty liters.'],[8.9,11.1,'Crowe','How long\'s he got?'],[11.6,13.7,'Guard','Till tomorrow.']],cuts:[{at:0,cam:[[-13.8,1.5,9.4],[0,1.52,6.5],42,[-12.4,1.5,9.2],[0,1.52,6.5],42]}]},
 {name:'water',dur:12,snd:{wind:.4,pour:u=>[ss(1.9,2.4,u)*(1-ss(5.8,6.4,u))]},cuts:[{at:0,near:.05,cam:[[-1.42,.90,5.25],[-1.00,.80,7.0],44,[-1.26,.90,5.35],[-.86,.80,7.0],37]},{at:7.2,near:.05,cam:[[-1.42,.52,5.72],[-1.03,.0,6.60],44]},{at:8.8,near:.05,cam:[[.78,.86,6.36],[.0,.29,7.22],54,[.74,.82,6.42],[.0,.35,7.22],51]}]},
 {name:'leave',dur:9.2,snd:{wind:.85,engine:u=>u<6.1?[0]:[.5*ss(6.1,6.7,u),mx(.7,1.15,ss(6.4,8.4,u))]},cuts:[{at:0,cam:[[1.6,1.25,10.3],[-14,1.35,9.4],40]},{at:2.4,cam:[[-10.6,1.9,33],[-10.6,2.9,0],56]}]},
 {name:'ridge',dur:14,snd:{wind:.8,engine:u=>[.6*(1-ss(6,13,u))+.05,mx(.92,1.1,ss(5,8,u))]},cuts:[{at:0,ease:'io',wait:1.2,move:9.2,cam:[[-40,-3.6,5.5],[-10,1.2,1.5],50,[-37,8.6,5.5],[330,-33,22],50]}]},
 {name:'line',dur:10,snd:{wind:.35,murmur:u=>[.30+.25*ss(3,8,u)],engine:u=>[.46*ss(0,2.5,u)*(1-.75*ss(4,10,u)),1.0]},cuts:[{at:0,ease:'lin',cam:[[-34.5,2.7,-14.6],[14,2.9,-5.9],45,[-33.5,2.7,-14.6],[15,2.9,-5.9],45]}]}];

// everything the scene needs, made once. It yields often, so the picture behind the black opening never freezes
function*build(S){const {THREE,V,U,M}=S,A=S.A={},cast=C.cast(S),P=S.P=C.props(S),add=(g,o)=>{g.add(o);return o},grp=n=>{const g=new THREE.Group();S.scene.add(g);A[n]=g;return g},plane=(w,d,x=0,y=0,z=0)=>{const g=new THREE.PlaneGeometry(w,d);g.rotateX(-PI/2);const m=new THREE.Mesh(g,M.gnd);m.position.set(x,y,z);m.frustumCulled=false;return m};
 // ---- the desert
 const D=grp('des');A.floor=add(D,plane(12000,12000));{const g=new THREE.PlaneGeometry(12000,12000,5,5),p=g.attributes.position,Q=[-6000,-400,-18,18,400,6000];for(let i=0;i<p.count;i++){const f=v=>Q[Math.round((v+6000)/2400)]??v;p.setX(i,f(p.getX(i)));p.setY(i,f(p.getY(i)))}g.rotateX(-PI/2);A.floor.geometry=g} // small pieces near the wheel: with the camera this close, shadows on one huge piece flickered
 add(D,P.pipeline(-1100,1100,{near:165}));yield;add(D,P.leak(LEAK));yield;(A.valve=add(D,P.valve())).position.z=VZ;yield;
 add(D,P.buttes([[-1500,-260,150,120,150],[-1240,-470,90,90,96],[-1750,190,120,110,210],[-2300,520,320,200,230],[-1150,-760,70,60,120],[-2600,-1150,420,240,250],[-1400,900,160,120,140],[1300,-700,170,140,150],[1700,-300,130,120,190],[1500,420,210,150,140],[2300,150,220,200,230],[-300,-1500,240,160,170],[250,-1250,110,90,120],[700,-1700,320,190,210],[-900,-1500,150,120,210]],5));yield;
 const clear=(x,z)=>Math.abs(z)>3.6&&Math.abs(z-ROAD)>2.6&&Math.hypot(x+4,z-VZ)>7.5;
 add(D,P.stones(P.scatter(230,-170,60,-40,60,.05,.75,31,clear)));add(D,P.stones(P.scatter(110,-420,260,-160,130,.3,2.6,77,(x,z)=>clear(x,z)&&Math.abs(z-ROAD)>7&&(Math.abs(z)>9||x<-170))));add(D,P.stones([[-86,17.5,.8],[-87.2,18.4,.36],[-84.7,18.9,.22],[-91,14.2,.5],[-6.2,4.9,.3],[-9,14.9,.42],[3.6,13.1,.5],[-3.8,9.8,.13],[-2.2,8.9,.09],[-5.4,7.3,.1]]));yield;
 add(D,P.grass(5200,k=>{const x=LEAK-2+k()*47,z=(k()+k()-1)*1.9*(1-ss(20,46,x-LEAK));return [x,z-sin((x-LEAK)*.13)*.35,.13+k()*.34]},9));yield;
 A.drops=P.drops(5,.0062);A.leak=P.drops(5,.02);add(D,A.leak.g);A.S_flow=P.flow;A.S_bead=P.bead;add(D,A.drops.g);A.dust=P.dust(230);S.scene.add(A.dust.g);
 // ---- the truck and the people in it. Everyone sits in the truck's own space
 A.truck=P.truck();S.scene.add(A.truck.g);yield;
 const crowe=A.crowe=cast.crowe();yield;const dunn=A.dunn=cast.dunn();yield;const pet=A.pet=cast.petrova();yield;{const q=[];for(const r of [dunn,pet])r.g.traverse(o=>{if(o.material===M.sh)q.push(o)});A.riders=on=>{for(const o of q)o.visible=on}} // the riders' shadows fall inside the truck's own with the sun low ahead: not drawn then
 {const g=cast.guard();yield;g.g.position.set(-1.7,0,3.0);g.g.rotation.y=-PI/2+.10;A.guard={g:add(D,cast.still(g.g))};yield}
 A.truck.body.add(dunn.g,pet.g);
 // ---- the man at the wheel
 const man=A.man=cast.tiedMan();add(D,man.g);man.g.position.set(-.52,0,VZ);man.g.rotation.y=-PI/2;yield;
 A.can=P.canteen();add(D,A.can);A.can.add(cast.canteenHand(crowe));A.gripW=cast.gripW;A.fistW=cast.fistW;yield;A.fist=[0,.35,.7,1].map(c=>add(D,cast.ropeHand(crowe,c)));A.pour=P.paint(420);add(D,A.pour.g);yield;A.rope=P.rope(64,.014);add(D,A.rope.g);A.lash=P.rope(16,.014);add(D,A.lash.g);
 A.wet=P.puddle(-1.10,6.55,[[.10,0,0],[.42,.034,-.022],[.74,-.030,.026],[1.04,.012,.030],[1.33,-.012,-.030]].map(([t,x,z])=>[t,-1.10+x,6.55+z]));add(D,A.wet.g);yield;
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
 const L=grp('hos');{const m=add(L,plane(6000,6000)),g=new THREE.PlaneGeometry(6000,6000,7,7),p=g.attributes.position,f=(v,Q)=>Q[Math.round((v+3000)/(6000/7))];for(let i=0;i<p.count;i++){p.setX(i,f(p.getX(i),[-3000,-300,-40,10,40,70,300,3000]));p.setY(i,f(p.getY(i),[-3000,-300,-20,0,8,16,300,3000]))}g.rotateX(-PI/2);m.geometry=g} // small pieces where the camera is close, for the shadows (as with the desert floor)
{const t=P.raw(),k=S.rnd(44),w=0xe7e9ea,to=0xf6f6f2,gl=0x5f868f,x0=62,QZ=-9;
  // even rows of framed windows, the same step everywhere, counted from the middle of each part. The entrance and the badge leave out the ones they cover
  const ST=3.46,win=(x,y,z)=>{const f=(c,d,y0,h,k)=>t.quad([x-d,y0,z-k],[x-d,y0,z+k],[x-d,y0+h,z+k],[x-d,y0+h,z-k],c);t.box(0xffffff,x-.09,y-.12,z,.18,2.34,2.34);f(gl,.195,y,2.10,1.05);f(0xe9e6de,.225,y,2.10,.045);f(0xe9e6de,.225,y+1.38,.09,1.05);t.box(0xd0cabb,x-.20,y-.24,z,.40,.13,2.60)},rows=(z0,z1,q,x,skip)=>{const m=(z0+z1)/2,n=Math.floor((z1-z0-1.2)/ST);for(let y=1.05;y<q-2.6;y+=4)for(let i=0;i<n;i++){const z=m+(i-(n-1)/2)*ST;if(skip&&skip(y,Math.abs(z-QZ)))continue;win(x,y,z)}t.box(0xe2dccb,x+12,q,m,24.6,.7,z1-z0+.6,to)};
  for(const [z0,z1] of [[-52,-20],[2,34]]){t.box(w,x0+16,0,(z0+z1)/2,24,13.2,z1-z0,to);rows(z0,z1,13.2,x0+4)}
  // the middle: 22 m wide, one opening in it, 6.4 m wide and 3.3 high
  {const f=(a,b,y,h)=>t.quad([x0,y,a],[x0,y,b],[x0,h,b],[x0,h,a],w),X1=x0+24,h=26.4;f(-20,-12.2,0,h);f(-5.8,2,0,h);f(-12.2,-5.8,3.3,h);t.quad([X1,0,-20],[x0,0,-20],[x0,h,-20],[X1,h,-20],w);t.quad([x0,0,2],[X1,0,2],[X1,h,2],[x0,h,2],w);t.quad([x0,0,-12.2],[X1,0,-12.2],[X1,3.3,-12.2],[x0,3.3,-12.2],w);t.quad([X1,0,-5.8],[x0,0,-5.8],[x0,3.3,-5.8],[X1,3.3,-5.8],w)}rows(-20,2,26.4,x0,(y,d)=>y<3?d<3.9:y>6&&y<14.6&&d<4.7);
  // the entrance: a low step, a flat white canopy, and behind the glass a light lobby in a few simple shapes
  t.box(0xe0dacb,x0-1.9,0,QZ,3.8,.14,8.6,0xece7da);t.box(0x7f1a1e,x0-1.9,.135,QZ-.95,3.8,.012,.26);t.box(0xffffff,x0-1.75,3.42,QZ,3.5,.30,8.0,0xffffff);t.box(0x8b9294,x0-1.76,3.40,QZ,3.54,.05,8.04);t.quad([x0-3.5,3.40,QZ-4],[x0,3.40,QZ-4],[x0,3.40,QZ+4],[x0-3.5,3.40,QZ+4],0xd2ccc0);t.box(0xb5aea2,x0-.02,3.08,QZ,.06,.33,7.6);
  {const r=P.raw(),F=0x23282b;r.box(0xd9d3c4,x0+4.6,.0,QZ,9.2,.14,6.4);r.box(0xf6f1e4,x0+9.1,.14,QZ,.2,3.2,6.4);r.box(0x7f1a1e,x0+4.6,.135,QZ-.95,9.0,.012,.26);r.quad([x0,3.29,QZ-3.2],[x0+9.2,3.29,QZ-3.2],[x0+9.2,3.29,QZ+3.2],[x0,3.29,QZ+3.2],0xe9e4d8);r.box(0xffffff,x0+8.96,1.3,QZ+1.5,.06,1.3,2.2);r.box(0xb9cdc9,x0+8.96,1.0,QZ-1.9,.06,1.9,1.1);r.box(0xcdb894,x0+7.4,.14,QZ+1.9,.8,1.0,2.2,0xe2d2b2);
   // the frame: posts, the beam over the doors, two fixed panels. The leaves slide in front of them, on a plane of their own
   for(const s of [1,-1]){r.box(F,x0+.22,.14,QZ+s*3.16,.08,3.16,.08);r.box(F,x0+.22,.14,QZ+s*1.62,.08,3.0,.07);r.box(F,x0+.22,.14,QZ+s*2.39,.08,.08,1.5)}r.box(F,x0+.16,3.08,QZ,.24,.22,6.4);add(L,S.mesh(r.geo(),null,false));
   const gm=new THREE.MeshBasicMaterial({color:0xa9c9cc,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide}),pane=(W,H)=>{const g=new THREE.PlaneGeometry(W,H);g.rotateY(-PI/2);const m=new THREE.Mesh(g,gm);m.renderOrder=6;return m};M.glass=gm;
   for(const s of [1,-1]){const q=add(L,pane(1.47,2.86));q.position.set(x0+.22,1.65,QZ+s*2.39)}
   const leaf=[1,-1].map(s=>{const q=P.raw(),W=1.55;for(const z of [-1,1])q.box(F,0,0,z*(W/2-.035),.07,2.92,.07);q.box(F,0,0,0,.07,.09,W);q.box(F,0,2.85,0,.07,.07,W);q.box(0x3d464a,-.09,.86,-s*(W/2-.17),.045,.62,.045);for(const y of [.90,1.42])q.box(0x3d464a,-.06,y,-s*(W/2-.17),.07,.03,.03);const o=add(L,S.mesh(q.geo(),null,false));o.add((()=>{const g=pane(W-.14,2.76);g.position.y=1.47;return g})());o.s=s;return o});
   // k: 0 shut, 1 open
   A.doors=k=>{for(const o of leaf)o.position.set(x0+.08,.15,QZ+o.s*(.785+1.50*k))};A.doors(0)}
  P.sealRaw(t,3.75,(x,y,k)=>[x0-.02-k,10.7+y,QZ+x]);
  const tr=(x,z,s)=>{t.box(0x6b4a34,x,0,z,.34*s,2.2*s,.34*s);for(let i=0;i<4;i++)t.blob([0x3d5a26,0x4b6c2c,0x557a31][i%3],x+(k()-.5)*2*s,(2.9+k()*1.6)*s,z+(k()-.5)*2*s,1.7*s,1.35*s,1.7*s,k,.35)};for(const [x,z,s] of [[34,-22,1.1],[20,-27,1.3],[48,-20,1],[2,-31,1.4],[30,8.5,1.1],[46,8,1],[12,9.5,1.25],[-8,10.5,1.1],[60,16,1.3],[-18,-34,1.5],[-2,16,1.2],[28,20,1.4]])tr(x,z,s);
  for(let x=-24;x<60;x+=14){t.box(0x4b4a48,x,0,5.4,.12,4.6,.12);t.box(0x4b4a48,x,4.55,5.0,.16,.1,1.0)}for(let i=0;i<90;i++){const z=(k()<.5?-1:1)*(70+k()*260),q=5+k()*14;t.box([0xd8bd97,0xc9a47c,0xe2cdaa][i%3],40+k()*330,0,z,10+k()*12,q,10+k()*12,0xe9d6b4)}add(L,S.mesh(t.geo()));yield;
  add(L,P.grass(2600,k=>{const x=-31+Math.pow(k(),1.5)*34,z=-11.1-k()*9;return [x,z,.07+k()*.15]},12));add(L,P.grass(900,k=>[-24+Math.pow(k(),1.2)*30,-4.4-k()*2.2,.06+k()*.12],13));yield;
  // the people. No two neighbours alike: shirt, legs and headgear all differ from the one ahead and the one behind. The nearest are rounder and finer, the ones past the first two dozen a few plain
  // blocks each. Each has two poses and moves between them; the shuffle comes down the line from the door (cast.js crowd, stage.js CROWD). Nobody ever turns toward the road
  const SHIRT=[0xb8a584,0x8a96a0,0xa98362,0xc9bfa5,0x7f8a72,0xa86f56,0x9aa7ad,0xb79a6d,0x8c7f74,0xd2c7ae],LEG=[0x5b6a7c,0x8b7a5e,0x6b6258,0x4d5866,0xa08d6c,0x77694f],HATS=[0,'cap',0,'wide','wrap',0,'hood',0],SK=[0x5d3c2a,0x8a5a3e,0xb98360,0x74492f,0xc79a78,0x4a3024],HR=[0x1f1713,0x3a2618,0x6f665e,0x15110f,0x8d857c],SC=[0x8a4a34,0x5f6f6a,0xa98a52,0x6d5a72,0x9c9078];let prev={};
  const one=lv=>{let s,l,ht;do s=SHIRT[k()*SHIRT.length|0];while(s===prev.s);do l=LEG[k()*LEG.length|0];while(l===prev.l);do ht=HATS[k()*HATS.length|0];while(ht===prev.ht&&ht);prev={s,l,ht};const o={shirt:s,legs:l,skin:SK[k()*6|0],hair:HR[k()*5|0],hat:ht||null,scarf:SC[k()*5|0],shawl:lv&&k()<.16,coat:k()<(lv?.28:.12),vest:k()<.2?['D','G-','B'][k()*3|0]:0,pack:k()<.2,ow:.003,thin:k()<.3,wide:k()<.2,long:!ht&&k()<.4,bun:!ht&&k()<.25,roll:k()<.62?'L':'R',low:!lv,near:lv===2};const r=cast.civilian(o);r.roll=o.roll;return r};
  // kind: 0 stands (weight, looks), 1 folds the arms, 2 rubs a bare arm, 3 turns to the one behind and speaks low, 4 leans in to the one ahead
  const pose=(q,f,kind,g)=>(r,w)=>{const e=r.roll==='L'?1:-1,b=r.roll,a=b==='L'?'R':'L',A1=(kk,T,p,h)=>r.arm(kk,T,p,h||[.12,0,0]),z=w?-q:q,side=(kk,s,x=.05)=>A1(kk,[s*.30,.915,x],[s*.5,-.2,-1]);
   r.hips(.040*z,-.018-.006*w,0,[0,.09*z,.045*z]);r.back(.04+g[0]*.10,-.05*z,-.05*z);r.head(.12+g[1]*.28-(w?.08:0),w?.12+g[2]*.55:-.04+g[2]*.12,(g[3]-.5)*.1);r.foot('L',[.12,.12,.03+.07*g[4]],[.2,0,1],0,.2+g[5]*.2);r.foot('R',[-.12,.12,-.04+.07*g[5]],[-.2,0,1],0,-.2-g[4]*.2);
   const fold=()=>{A1('L',[-.055,1.235,.205],[.7,-1,.1],[.1,0,0]);A1('R',[.055,1.10,.265],[-.7,-1,.1],[.1,0,0])};
   if(kind===1){if(w)fold();else{A1('L',[.25,.955,.21],[.5,-.5,-.6]);A1('R',[-.25,.94,.21],[-.5,-.5,-.6])}}else if(kind===2){A1(b,[e*.02,1.10,.26],[e*.8,-.8,-.3]);A1(a,w?[e*.21,1.09,.235]:[e*.09,1.115,.285],[-e*.7,-.8,-.2])}
   else if(kind===3){r.back(.06,.42+.08*w,0);r.head(.16-.06*w,.72+.14*w,.05);if(w)A1('L',[.26,1.10,.20],[.8,-.7,-.4]);else side('L',1);side('R',-1)}else if(kind===4){r.hips(.03,-.02,.02,[.05,.03,.02]);r.back(.17+.03*w,.06,.03);r.head(.02+.08*w,.16,.10);side('L',1,.08);side('R',-1,.02)}
   else if(f<.4){A1(b,[e*.21,1.09-.01*w,.27],[e*.5,-.6,-.6]);A1(a,[e*.10,1.06,.25],[-e*.6,-.5,-.5])}else if(f<.55)fold();else{side(b,e,.05+.05*w);side(a,-e,.02+.06*w)}};
  const pool=[];for(let i=0;i<24;i++){pool.push(one(i<5?2:i<12?1:0));if(i%3===2)yield}const L1=[];let x=-23.4;for(let i=0;i<86;i++){const j=i<14?i:14+(i*7)%10,g=[k(),k(),k(),k(),k(),k()],kind=[0,0,2,3,4,1,0,0,2,0,3,4,0,1,0,0,3,4][i]??(k()<.62?0:k()<.5?1:2);
   L1.push([pool[j],pose(k()<.5?1:-1,k(),kind,g),[x,x>x0-3.75?.14:0,QZ+(k()-.5)*.45+(kind===4?-.10:kind===3?.05:0),PI/2+(k()-.5)*.22,.93+k()*.11],[i,kind>2?1.5+k()*.6:.42+k()*.36,k()*6.28,kind===2?1:kind>2?2:0]]);x+=kind===3?.80:.84+k()*.34;if(x>x0-1.6)break}
  L1.forEach(q=>{q[3][0]=(L1.length-1-q[3][0])*.088});L.add(A.queue=yield*cast.crowd(L1));A.pool=pool;A.stance=pose;A.cast=cast;A.one=one;yield}
 poses(S)}

// the ones who hardly move: posed once
function poses(S){const A=S.A,{dunn,pet,man}=A,P=S.P;
 (A.dunnBack=()=>{dunn.g.position.set(-.30,.47,.20);dunn.g.rotation.y=PI;for(const [k,s] of [['L',1],['R',-1]]){dunn.foot(k,[s*.19,.66,.50],[s*.3,1,.4],0,s*.2);}})();
 pet.g.position.set(-.18,.42,-2.62);pet.g.rotation.y=.12;for(const [k,s] of [['L',1],['R',-1]])pet.foot(k,[s*.17,.72,.56],[s*.35,1,.3],0,s*.2);
 // the rope: turns round both wrists and the wheel's lowest bar. k: 0 loose, 1 pulled tight; the tail runs to e
 const V=S.V,RIM={x:0,y:P.WH.y-P.WH.R};A.bind=(k,e)=>{const n=A.rope.n,L=[],T=3.6;for(let i=0;i<=n;i++){const q=i/n,a=q*T*PI*2+2.2,sl=(1-k)*(.016+.014*sin(q*9+1)),rx=.110+sl,ry=.086+sl;L.push(V(RIM.x-.036+Math.cos(a)*rx,RIM.y+.020+sin(a)*ry-(1-k)*.026*(1-sin(a)),VZ-.052+.104*q+(1-k)*.02*sin(a*1.3)))}A.rope.set(L);
  const s=L[n],m=A.lash.n,B=[];for(let i=0;i<=m;i++){const q=i/m,sag=(1-k)*.16*sin(q*PI);B.push(V(mx(s.x,e[0],q),mx(s.y,e[1],q)-sag,mx(s.z,e[2],q)))}A.lash.set(B);A.lash.P=B};A.RIM=RIM}

// small helpers for the acts
const seat=(A,t,k=1)=>{const {crowe,dunn,pet,truck}=A;if(crowe.g.parent!==truck.body){truck.body.add(crowe.g)}crowe.g.visible=true;crowe.g.scale.setScalar(1);crowe.g.position.set(-.45,.37,.90);crowe.g.rotation.set(0,0,0);crowe.cape.g.visible=false;
 crowe.hips(0,0,0,[-.10,0,0]);crowe.back(.06,.04*sin(t*.4),.02*sin(t*2.9)*k);crowe.head(.04,-.10+.10*sin(t*.31),-.02*sin(t*2.9)*k);for(const [q,s] of [['L',1],['R',-1]])crowe.foot(q,[s*.15,.90,.62],[s*.1,1,.2],.3,0);crowe.arm('L',[.05,1.41,.62],[.6,-.7,-.2],[.35,0,0],{body:1});crowe.arm('R',[-.40,1.285,.44],[-1,-.2,-.5],[.15,0,.1],{body:1});crowe.tail.set(t,.55*k);
 // asleep: chins down, heads rolling with the road, a slow breath
 const b=sin(t*1.5)*.012,r=k*(sin(t*2.9+2)*.035+sin(t*1.7)*.03);dunn.hips(0,0,0,[-.22,0,.03]);dunn.back(.05+b,0,-.03+r*.4);dunn.head(.42+k*sin(t*3.7)*.03,.12,.16+r);dunn.arm('L',[.10,1.10,.27],[1,-.5,-.2],[.2,0,0]);dunn.arm('R',[-.08,1.03,.29],[-1,-.5,-.2],[.2,0,0]);
 pet.hips(0,0,0,[-.30,0,-.04]);pet.back(.04+b,0,.05-r*.4);pet.head(.36+k*sin(t*3.7+1)*.03,-.35,-.22-r);pet.arm('L',[.27,.98,.31],[1,-.3,-.3],[.2,0,0]);pet.arm('R',[-.22,.99,.32],[-1,-.3,-.3],[.2,0,0])};
const drive=(A,x,z,t,o={})=>{const g=A.truck.g;g.visible=true;g.position.set(x,o.y||0,z);g.rotation.set(o.p||0,o.yaw==null?PI/2:o.yaw,0,'YXZ');A.truck.roll(x);A.truck.bob(t,o.bob==null?1:o.bob)};
const walker=(S,x,z,yaw,d,t,w,o)=>{const c=S.A.crowe;if(c.g.parent!==S.A.des)S.A.des.add(c.g);c.g.visible=true;c.cape.g.visible=true;c.g.position.set(x,0,z);c.g.rotation.set(0,yaw,0);c.g.scale.setScalar(1);c.walk(d,o);c.cape.set(t,w);c.tail.set(t,w)};
const steps=(S,a,f)=>{if(a.last<a.u&&Math.floor(f(a.last)/.66+.02)<Math.floor(f(a.u)/.66+.02))S.snd.hit('step',.8)};
const once=(S,a,T,k,v)=>{if(a.last<T&&a.u>=T)S.snd.hit(k,v)};
const SUNA=[-.62,.34,.55],SUNB=[-.90,.32,.10];
// the man: sitting against the wheel, wrists behind him. up: how far his head is lifted, turn: toward whom
const tied=(S,t,up=0,turn=0,eyes=.5)=>{const {man}=S.A,b=sin(t*1.25)*.012;man.hips(0,-.845,-.02,[-.20+b,0,.02]);man.back(.40+b-.26*up,.04,.02);man.head(.70-.80*up,.10*(1-up)+turn,.05-.04*up);man.eyes(t%5.3<.14?0:eyes);man.foot('L',[.17,.115,.80],[.3,1,.1],-.45,.3);man.foot('R',[-.16,.115,.52],[-.35,1,.1],0,-.25);man.g.updateMatrixWorld(true);for(const [k,s] of [['L',1],['R',-1]]){const w=man.g.worldToLocal(S.V(-.115,.425+(s<0?.045:0),VZ+s*.068));man.arm(k,w,[s*.15,-1,-.55],[.25,0,s*-.1],{body:1})}};
// Crowe getting out of the truck, in its own space (ahead +z, his door on -x). s: 0 in his seat, 1 on the ground beside it; aside: 0-1, out of the door's way behind it; out: how far he turns to the
// outside on the way (all of it when he gets out, little when he gets in). Everything passes over the sill and behind the open door, never through them
const KS=[0,.30,.66,1],key=(s,L)=>{let i=0;while(i<2&&s>KS[i+1])i++;const k=ss(KS[i],KS[i+1],s);return L[i].map((v,j)=>mx(v,L[i+1][j],k))};
const board=(S,s,aside,t,out=1,door=0)=>{const A=S.A,c=A.crowe;if(c.g.parent!==A.truck.g)A.truck.g.add(c.g);c.g.visible=true;c.g.position.set(0,0,0);c.g.rotation.set(0,0,0);c.g.scale.setScalar(1);const st=sin(PI*aside),
 P=key(s,[[-.45,1.35,.90],[-.66,1.37,.96],[-1.10,1.10,.92],[-1.46,.955,.78]]),y=key(s,[[0],[-1.25*out],[-1.35*out],[-1.35*out]])[0]*(1-aside),L=key(s,[[-.30,1.27,1.52],[-1.02,1.20,1.16],[-1.16,.86,1.06],[-1.44,.12,.92]]),R=key(s,[[-.60,1.27,1.52],[-1.06,1.20,.86],[-1.46,.12,.78],[-1.50,.12,.62]]);
 const ax=-.62*aside,az=-.52*aside,fl=ss(.45,1,aside),fr=ss(0,.6,aside);c.hips(P[0]+ax,P[1]-.98-.02*st,P[2]+az,[mx(-.10,.02,s)+.18*sin(PI*s),y,0]);c.back(.08+.16*sin(PI*s),0,0);c.head(.05+.10*sin(PI*s),0,0);const d=[sin(y),s<.6?.9:.15,Math.cos(y)];
 c.foot('L',[L[0]-.62*fl+.16*fl,L[1]+.10*sin(PI*fl),L[2]-.46*fl],[d[0]+.15,d[1],d[2]],0,y+.15);c.foot('R',[R[0]-.62*fr-.08*fr,R[1]+.10*sin(PI*fr),R[2]-.40*fr],[d[0]-.15,d[1],d[2]],0,y-.15);c.g.updateMatrixWorld(true);
 const pl=o=>{const v=c.J.pel.localToWorld(S.V(o[0],o[1],o[2]));return c.g.worldToLocal(v)};
 // the hands: one on the door while it is near, the other loose
 const th=door*1.22,ed=S.V(A.truck.HX-1.40*sin(th),1.42,A.truck.HZ-1.40*Math.cos(th)),sh=pl([.30,.47,0]),near=1-ss(.50,.72,ed.distanceTo(sh)),hl=pl([.40,-.03,.06]),hr=pl([-.46,.03,0]);if(s<.25){hl.lerp(S.V(-.10,1.60,1.42),1-s/.25);hr.lerp(S.V(-.62,1.60,1.42),1-s/.25)}if(near>0&&aside>.4)hl.lerp(ed,near*.95);c.arm('L',hl,[.6,-.4,-.8],[.1,0,0],{body:1});c.arm('R',hr,[-.6,-.4,-.8],[.1,0,0],{body:1});
 c.cape.g.visible=s>.55;c.cape.set(t,.55*ss(.5,1,s));c.tail.set(t,.5);A.truck.door(door)};
const ACTS={
 title(S,a){ACTS.desert(S,a)},
 desert(S,a){const A=S.A,x=-470+8.5*a.u;S.sun(...SUNA);seat(A,a.t);drive(A,x,ROAD,a.t);tied(S,a.t);A.dust.set(a.t,b=>{const X=-470+8.5*(b-6);return [X-3.4,0,ROAD]},{every:.042,life:9.5,size:[1.0,5],rise:3.0,wind:[-.8,0,.9]})},
 drive(S,a){const A=S.A,x=u=>-107+6.7*u;S.sun(...SUNA);seat(A,a.t);drive(A,x(a.u),ROAD,a.t);tied(S,a.t);A.dust.set(a.t,(b,i)=>[x(a.u-(a.t-b))-3.2-(i%3)*.5,0,ROAD+(i%2?.9:-.9)],{every:.013,life:3.0,size:[.20,1.0],rise:.55,wind:[-.5,0,-.5]})},
 valve(S,a){const A=S.A;S.sun(...SUNB);tied(S,a.t);A.bind(0,[.16,.16,VZ+.2]);const go=v=>{const T=2.1,k=cl(v/T);return PARK-7.6+7.6*(1-(1-k)*(1-k))},v=a.n?a.v:0;
  drive(A,a.n?go(v):-60,ROAD,a.t,{bob:a.n?1-ss(1.4,2.3,v):1});seat(A,a.t,a.n?1-ss(1.4,2.3,v):1);
  if(a.n){A.dust.set(a.t,(b,i)=>{const q=v-(a.t-b);return q>2.0?null:[go(q)-2.4-(i%3)*.8,0,ROAD+(i%2?.9:-.9)]},{every:.017,life:4.6,size:[.22,1.05],rise:.75,wind:[.80,0,-.35]});once(S,a,6.35,'open',.7);once(S,a,8.0,'step',.9);once(S,a,8.35,'step',.8);once(S,a,9.2,'door',.6);
   // the door opens, he steps down, lets it swing shut behind him, and walks over
   if(v>2.3){const dr=ss(2.35,3.05,v)*(1-ss(4.75,5.22,v));if(v<5.25)board(S,ss(2.85,4.25,v),ss(4.2,4.85,v),a.t,1,dr);else{const d=u=>{const q=Math.max(0,u-9.25);return q<.5?1.32*q*q:1.32*(q-.25)},D=d(a.u);walker(S,PARK+.26+D*.985,ROAD+2.08-D*.17,PI/2+.17*ss(0,.8,D),D+.1,a.t,.75,{arms:ss(0,.6,D)});steps(S,a,d)}}}},
 talk(S,a){const A=S.A;S.sun(...SUNB);{const l=ss(1.2,3.8,a.u);tied(S,a.t,.80*l,.16*l,.4+.5*l)}A.bind(0,[.16,.16,VZ+.2]);drive(A,PARK,ROAD,a.t,{bob:0});const T=1.25,V0=1.3,f=u=>u<T?V0*u-V0*u*u/(2*T)*1:V0*T/2,D=f(a.u),end=f(T),c=A.crowe;
  // the last steps slow into a stand: the walk is blended out, feet planted
  walker(S,-3.0-(end-D),9.15+(end-D)*.17,PI/2+.17,D+.66*3.36-end,a.t,.62,{arms:1-ss(.3,1.1,a.u)});steps(S,a,u=>f(u)+.66*3.36-end);const k=ss(.45,1.35,a.u);
  if(k>0){const w=.030*sin(a.t*.32),br=sin(a.t*1.4)*.008;c.hips(mx(c.J.pel.position.x,.045+w,k),mx(c.J.pel.position.y-.98,-.022,k),0,[mx(.03,0,k),mx(0,-.08,k),mx(0,.035,k)]);c.back(.03+br,.06,-.03);c.head(mx(-.02,.20,k),mx(0,-.06-.42*(ss(2.8,3.8,a.u)-ss(7.0,8.0,a.u)+ss(11,11.9,a.u)*.9),k),0);
   c.foot('L',[mx(.135,.17,k),.12,mx(.18,.10,k)],[.25,0,1],0,.22);c.foot('R',[mx(-.135,-.16,k),.12,mx(-.22,-.08,k)],[-.25,0,1],0,-.25);c.arm('L',[.41,.95,.06],[.5,-.1,-1],[.08,0,0]);c.arm('R',[-.36,.93,.02],[-.75,-.1,-.9],[.05,0,0])}},
 water(S,a){const A=S.A,{crowe:c,man,can}=A,V=S.V;S.sun(...[[-.70,.50,-.46],[-.80,.42,-.10],[.62,.55,-.30]][a.n]);A.truck.g.visible=false;const u=a.u,dr=ss(1.9,2.5,u)*(1-ss(5.8,6.4,u));
  // he lifts his head to the canteen, shuts his eyes and swallows; then his head sinks a little
  tied(S,a.t,a.n?0:.62+.68*ss(.2,1.6,u)-.55*ss(6.2,7.2,u)+.020*sin(u*4.2)*dr,0,a.n?.4:u<1.9?mx(.6,1,ss(.2,1,u)):u<2.15||u>6.5?.5:0);
  if(c.g.parent!==A.des)A.des.add(c.g);c.g.visible=a.n!==1;c.cape.g.visible=true;c.g.scale.setScalar(1);can.visible=!a.n;S.U.uPipe.value.w=0;A.wet.g.visible=a.n>0;A.wet.set(a.n===1?a.v:9,a.n===1);
  c.skin.haR.visible=a.n===1;
  if(!a.n){c.J.ftL.visible=c.J.ftR.visible=false;// kneeling before him: the right hand holds the canteen by its foot (cast.js canteenHand, made on the canteen itself), the left rests on his raised knee
   c.g.position.set(-1.44,0,7.16);c.g.rotation.set(0,PI/2+.06,0);c.hips(0,-.50,0,[.10,0,0]);c.back(.40,.10,0);c.head(-.02,0,0);c.foot('L',[.16,.12,.34],[.2,.5,1],0,.1);c.foot('R',[-.15,.10,-.42],[-.1,-.6,1],1.1,0);
   const mo=man.J.hed.localToWorld(man.mouth.clone()),ch=man.J.hed.localToWorld(man.chin.clone()),in_=ss(.3,1.6,u)*(1-ss(6.3,7.2,u)),ti=ss(1.5,2.3,u)*(1-ss(5.7,6.3,u))*(.85+.15*ss(2.5,5,u)),an=mx(-.22,.40,ti),Y=V(Math.cos(an),-sin(an),0),Z=V(0,0,-1),X=V().crossVectors(Y,Z);
   can.position.copy(mo).add(V(-.044-.14*(1-in_),.050-.08*(1-in_),0));can.quaternion.setFromRotationMatrix(new S.THREE.Matrix4().makeBasis(X,Y,Z));can.updateMatrixWorld(true);c.g.updateMatrixWorld(true);
   c.arm('R',c.g.worldToLocal(can.localToWorld(A.gripW.clone())),[-.35,-1,-.25],[0,0,0],{body:1});c.arm('L',[.19,.69,.40],[1,.1,-.4],[.5,0,0],{body:1});c.cape.set(a.t,.35);c.tail.set(a.t,.3);
   // the water: a thin, unbroken stream from the spout into his mouth, runs down his chin with a bead at the end of each, and drops that swell and let go
   const T=A.pour,H=man.J.hed;T.g.visible=dr>.05||u>2.3&&u<7.4;T.begin();man.g.updateMatrixWorld(true);
   if(dr>.05){const f=can.localToWorld(V(0,-.002,.0125)),d=V(Y.x,Y.y,0).multiplyScalar(.030),g=mo.clone().add(V(.006,-.004,0)),e=ss(1.9,2.15,u),P=[];for(let i=0;i<=16;i++){const k=i/16*e,a1=(1-k)*(1-k),b1=2*k*(1-k),c1=k*k;P.push(V(f.x*a1+(f.x+d.x)*b1+g.x*c1,f.y*a1+(f.y+d.y+.004)*b1+g.y*c1,f.z*a1+f.z*b1+g.z*c1+.0006*sin(a.t*31+i*.8)*k))}
    A.S_flow(T,P,i=>(.0046-.0016*i/16+.0004*sin(a.t*38-i*1.3))*Math.min(1,dr*1.6),.001);if(u>2.1)for(let i=0;i<3;i++){const q=(a.t*2.7+i/3)%1,y=q*.05-1.86*q*q*.05;A.S_bead(T,mo.x-.008-.020*q,mo.y+y*.5,mo.z+.012*(i-1)*q*2,.0022*(1-q*.5),1,.004)}}
   man.runs.forEach((R,n)=>{const from=[2.15,2.7,3.3][n],k=ss(from,from+[.9,1.5,1.7][n],u),off=ss(6.0,7.3,u);if(k<=0||off>=1)return;const L=R.map(p=>H.localToWorld(p.clone())),m=L.length-1,at=x=>{const i=Math.min(m-1,Math.floor(x*m));return L[i].clone().lerp(L[i+1],x*m-i)},P=[];for(let i=0;i<=12;i++)P.push(at(off+(k-off)*i/12));const w=[.0034,.0022,.0020][n];A.S_flow(T,P,i=>w*(.72+.28*sin(i*1.9+a.t*9))*(i<1?.5:1),.0012);const e=P[12];A.S_bead(T,e.x,e.y,e.z,w*(1.25+.25*sin(a.t*7+n)),1.1,.002)});T.end();
   const ce=H.localToWorld(man.runs[0][6].clone());A.drops.g.visible=u>2.6;A.drops.set(a.t,.24,(b,i)=>{const q=a.u-(a.t-b);return q<3.0||q>6.9?null:[ce.x+.002*sin(i*3),ce.y-.006,ce.z+.004*sin(i*2.4)]},.01);once(S,a,.9,'cloth',.7)}
  else if(a.n===1){c.g.visible=false;A.drops.g.visible=false;for(const t of [.10,.42,.74,1.04,1.33])once(S,a,7.2+t,'drip',.8)}
  else{// the rope. His open hand comes in, finds the slack end, closes on it and draws it tight (cast.js ropeHand: made round the rope)
   const v=a.v,k=ss(1.55,2.35,v),rea=ss(.05,.85,v),sh=ss(.85,1.2,v),lift=ss(1.4,2.35,v),e=[mx(.10,.15,lift),mx(.36,.40,lift),mx(VZ+.17,VZ+.36,lift)];A.drops.g.visible=false;A.bind(k,e);once(S,a,8.8+1.5,'rope',1);once(S,a,8.9,'cloth',.6);
   const L=A.lash.P,n=L.length-1,at=L[Math.round(n*.62)].clone(),Y=L[n].clone().sub(L[Math.round(n*.4)]).normalize(),W=V(.55,.62,.62);const Z=W.clone().addScaledVector(Y,-W.dot(Y)).normalize().negate(),X=V().crossVectors(Y,Z),i=Math.min(3,Math.floor(sh*3.99)),h=A.fist[i];A.fist.forEach(m=>{m.visible=m===h;m.position.copy(at).addScaledVector(Z,-.34*(1-rea)).addScaledVector(X,-.05*(1-sh));m.quaternion.setFromRotationMatrix(new S.THREE.Matrix4().makeBasis(X,Y,Z));m.updateMatrixWorld(true)});
   const w=h.localToWorld(A.fistW.clone());c.J.thL.visible=c.J.thR.visible=c.J.hed.visible=c.J.uaL.visible=false;c.g.position.set(.55,.10,7.95);c.g.rotation.set(0,PI+.75,0);c.hips(0,-.42,0,[.2,0,0]);c.back(.16,0,0);c.head(.12,0,0);c.foot('L',[.2,.2,.3],[0,.3,1]);c.foot('R',[-.2,.2,-.3],[0,.3,1]);c.arm('L',[.5,1.2,-.2]);
   c.g.updateMatrixWorld(true);const s0=c.J.uaR.getWorldPosition(V()),want=w.clone().add(V(.22,.31,.32));c.g.position.add(want.sub(s0));c.g.updateMatrixWorld(true);c.arm('R',c.g.worldToLocal(w.clone()),[-.3,-.3,-1],[0,0,0],{body:1});c.cape.set(a.t,.2);c.tail.set(a.t,.2)}},
 leave(S,a){const A=S.A;S.sun(...SUNB);tied(S,a.t,.25,0,.4);A.bind(1,[.05,.10,VZ+.19]);
  if(!a.n){const d=u=>1.36*u+.9;drive(A,PARK,ROAD,a.t,{bob:0});seat2(A,a.t);walker(S,-4.4-d(a.u)*.985,9.0+d(a.u)*.13,-PI/2-.13,d(a.u),a.t,1.25,{});steps(S,a,d)}
  else{// at the truck again: he pulls the door open, steps up and in, and shuts it; then they go
   const go=v=>PARK+.5*1.9*Math.pow(Math.max(0,v-4.35),2),v=a.v;drive(A,go(v),ROAD,a.t,{bob:.6*ss(3.6,3.9,v)});seat(A,a.t,.6*ss(3.6,3.9,v));if(v<3.35)board(S,1-ss(1.45,2.95,v),1-ss(.85,1.5,v),a.t,.25,ss(.30,1.0,v)*(1-ss(2.95,3.35,v)));once(S,a,2.7,'open',.7);once(S,a,3.7,'step',.7);once(S,a,5.72,'door',.6);
   A.dust.set(a.t,(b,i)=>{const q=v-(a.t-b);return q<4.4?null:[go(q)-2.2-(i%3)*.7,0,ROAD+(i%2?.9:-.9)]},{every:.013,life:3,size:[.22,1.05],rise:.6,wind:[1.0,0,.2]})}},
 ridge(S,a){const A=S.A,x=u=>-24+(u<6?2.9*u:17.4+2.9*(u-6)+.12*Math.pow(u-6,2)),X=x(a.u),p=A.slope(X);S.sun(-.50,.34,.60);const n=Math.hypot(.17,1);S.U.uPl.value.set(-.17/n,1/n,0,.30/n);if(X>-8)S.U.uPl.value.set(-sin(p),Math.cos(p),0,(-sin(p))*X+Math.cos(p)*A.h(X));seat(A,a.t);drive(A,X,0,a.t,{y:A.h(X)+.02,p:-p});A.dust.set(a.t,(b,i)=>{const q=x(a.u-(a.t-b))-2.4-(i%3)*.8;return [q,A.h(q),(i%2?.9:-.9)]},{every:.014,life:3.2,size:[.22,1.0],rise:.5,wind:[-.7,0,-.8]})},
 line(S,a){const A=S.A;S.sun(-.42,.36,-.62);S.U.uLeak.value.z=-9;S.U.uCr.value=a.u;const x=-40+7.6*a.u;seat(A,a.t,.6);drive(A,x,.9,a.t,{bob:.5});A.dust.g.visible=false}};
const seat2=(A,t)=>{const p=A.crowe;const v=p.g.parent;seat(A,t,0);A.truck.body.remove(p.g);void v}; // the two in the back only
C.scenes.pipeline={shots:SHOTS,build,at(S,a){const A=S.A,U=S.U,n=a.name,set=n==='ridge'?1:n==='line'?2:0;A.des.visible=!set;A.val.visible=set===1;A.hos.visible=set===2;A.queue.visible=true;A.doors(0);A.truck.g.scale.x=1;for(const k of ['uaR','faR','haR'])for(const o of A.crowe.J[k].children)if(o.isMesh)for(const e of o.children)if(e.isMesh)e.visible=true;A.dust.g.visible=true;U.uSet.value=set;U.uPl.value.set(0,1,0,0);U.uPipe.value.set(3.5,0,1.9,set?0:1);U.uLeak.value.set(LEAK,0,ROAD,46);U.uSun.value.set(...(set===2?[1.16,1.10,1.0]:[1.24,1.06,.86]));
 if(set===1)U.uFog.value.set(260,3600,.80,0);else if(set===2)U.uFog.value.set(70,900,.80,0);else U.uFog.value.set(60,1500,.93,0);const far=n==='desert'||n==='drive'||n==='title';A.floor.renderOrder=n==='water'?-2:0;A.valve.visible=A.man.g.visible=!far;A.guard.g.visible=!far&&n!=='water'; // (water: he stands behind the camera)
 A.man.close(n==='talk'||n==='water',n==='water'&&a.n===2);A.man.J.hed.visible=A.man.J.shL.visible=A.man.J.shR.visible=A.man.J.ftL.visible=A.man.J.ftR.visible=!(n==='water'&&a.n===2);A.riders(n==='desert'||n==='drive'||n==='ridge'||n==='line');A.can.visible=A.pour.g.visible=false;A.fist.forEach(m=>{m.visible=false});A.crowe.skin.haR.visible=true;A.truck.door(0);for(const k of ['thL','thR','ftL','ftR','hed','uaL'])A.crowe.J[k].visible=true; // a close shot leaves out what is out of the picture
 A.drops.g.visible=false;A.leak.g.visible=far;A.wet.g.visible=n==='leave';if(n==='leave')A.wet.set(9,false);
 if(far)A.leak.set(a.t,.34,(b,i)=>[LEAK-.5+(i*.37%1),1.55,.1],.02);if(n==='valve')A.dust.g.visible=!!a.n;if(n==='talk'||n==='water')A.dust.g.visible=false;if(n==='leave')A.dust.g.visible=!!a.n;ACTS[n](S,a)}};
})();
