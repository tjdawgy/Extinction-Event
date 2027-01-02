// Solo Op campaign, mission 2: its closing scene, "White" (GA v0.42). After the battle the farm is empty. Crowe walks through it: a door, a painting, a cup of water, the night. Nobody explains anything.
// The places are in farm.js. Everything is worked out from the clock, as in every scene (CAMPAIGN.md)
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}};
const PI=Math.PI,CUR=PI/2,sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)},lp=(a,b,k)=>a+(b-a)*k;
// shot 1: how fast he walks, where he is when each cut begins; the sprinkler that drips, and when
const PACE=1.30,Z1=[-5,95.5],SP=[4.15,93.2],DRIP=3.0,CUT1=10.2;
// shot 2: from the door to the room; when he turns to go
const CUT2=7.6,TURN=7.2;
// shot 3: where the brush begins and ends, when; how high, how wide
const CUT3=9.8,BX=[-.15,-6.28],BT=[.8,7.6],BY=2.19,BW=.42,bx=v=>lp(BX[0],BX[1],lp(sm(BT[0],BT[1],v),Math.max(0,Math.min(1,(v-BT[0])/(BT[1]-BT[0]))),.72));
// shot 4: the pipe's tap (x, y, z), the two men
const TAP=[37.02,1.02,57.4],CUT4=[3.5,8.2],ME=[33.5,57.55],DU=[35.3,60.4];
// shot 5: the one that doesn't burn out: when it comes, when it is behind the hills
const ONE=[7.2,10.8],THUD=12.8;
const SHOTS=[
 {name:'walk',dur:16,fin:1.0,snd:{wind:.42},cuts:[
  {at:0,ease:'lin',near:1,cam:[[-45,28.5,-87],[.5,0,-5],75,[-43.5,27.5,-83],[1,0,-3.5],75]},
  {at:CUT1,ease:'lin',cam:[[5.05,1.42,90.2],[2.0,1.85,104],58,[5.05,1.42,90.35],[2.0,1.85,104],58]}]},
 {name:'house',dur:20,snd:{wind:u=>u<CUT2?.30:.16,room:u=>u<CUT2?0:.8},cuts:[
  {at:0,near:.1,ease:'lin',cam:[[-1.16,1.33,-1.98],[-.93,1.20,0],56,[-1.14,1.32,-1.86],[-.94,1.20,0],56]},
  {at:CUT2,near:.1,ease:'lin',cam:[[.30,2.0,6.95],[.10,1.02,0],67,[.30,2.0,6.80],[.10,1.02,0],67]}]},
 {name:'mural',dur:22,snd:{wind:.28},lines:[[2.0,3.6,'Private','What color, sir?'],[6.7,7.8,'Crowe','White.']],cuts:[
  {at:0,ease:'lin',near:.5,cam:[[.3,1.75,-17.0],[0,2.10,0],51,[.3,1.75,-16.3],[0,2.10,0],51]},
  {at:CUT3,near:.1,cam:[[0,0,0],[0,0,0],60],path:(k,u)=>{const v=u-CUT3,q=sm(7.0,9.9,v),b=bx(v);return [lp(b-1.15,-.75,q),lp(1.95,2.35,q),lp(-4.1,-11.6,q)]},look:(k,u)=>{const v=u-CUT3,q=sm(7.0,9.9,v),b=bx(v);return [lp(b-.25,-.75,q),lp(2.02,2.20,q),0]}}]},
 {name:'cup',dur:18,snd:{wind:.22},lines:[[12.3,13.2,'Dunn','Bad?'],[14.0,16.0,'Crowe','No. Tastes like nothing.']],cuts:[
  {at:0,ease:'lin',cam:[[35.7,.82,61.0],[37.5,2.5,52.5],84,[35.75,.84,60.7],[37.5,2.5,52.5],84]},
  {at:CUT4[0],near:.05,ease:'lin',cam:[[35.72,1.02,56.72],[37.06,.94,57.44],40,[35.78,1.01,56.75],[37.06,.93,57.44],38]},
  {at:CUT4[1],near:.1,ease:'lin',cam:[[30.35,1.90,58.35],[34.9,1.26,58.30],55,[30.45,1.89,58.33],[34.9,1.26,58.30],55]}]},
 {name:'night',dur:18,cut:17.5,snd:{wind:.20},lines:[[13.9,15.4,'Soldier','That one landed.']],cuts:[
  {at:0,ease:'lin',near:.5,cam:[[-.4,2.0,5.4],[-.2,5.0,-9.5],82,[-.4,2.0,4.9],[-.2,5.0,-9.5],82]}]}];
C.scenes.white={shots:SHOTS,*build(S){const {THREE,V,G,U,M}=S,K=C.m2kit(S),P=S.P=C.props(S),R=C.cast(S),A=S.A={};yield;const AR=C.m2army(S,K,P);yield;const PL=C.m2places(S,K,P,R),F=C.m2farm(S,K,P,R,PL,AR);Object.assign(A,{K,P,R,F,AR});yield;
 const gp=new THREE.PlaneGeometry(6000,6000).rotateX(-CUR);A.gnd=new THREE.Mesh(gp,M.gnd);S.scene.add(A.gnd);
 A.p={};for(const k of ['farm','house','mural','night']){A.p[k]=yield* F[k]();yield}
 // ---- people
 const crowe=A.crowe=K.person(R.crowe(),.40);yield;const man=A.man=K.person(R.soldier({...R.CAST.guard}),.45);yield;A.dunn=K.person(R.dunn(),.40);yield;
 A.lie=[];for(let i=0;i<5;i++){const r=K.lite(R,man,i===2?0:11,.45);A.lie.push(r)}yield;
 // Crowe without his helmet, seen from behind only (gideon.js, bareHead)
 const X=A.X={};A.head=C.head(S);const b=A.bare=R.crowe();b.hide={};C.bareHead(S,b,X);S.scene.add(b.g);b.g.visible=false;yield;const helm=A.helm=new THREE.Group();for(const o of b.J.hed.children)if(o.isMesh&&!o.bare)helm.add(o.clone());S.scene.add(helm);helm.traverse(o=>{o.visible=true});X.bare(1);yield;
 // ---- hands that hold something: a closed hand round an axis (its own x), or open. put(where the axis is, which way the axis runs, which way the forearm leaves)
 const pal=S.pal(0x8a6a48,0x2a2c33,0xb4bcc2,0xfbfaf5,{A:0,N:0x4a4e55,B:0x8a5f3a,M:0xaab2b8,K:0x24282b,G:0x8f979d,C:0xb98d3c}),own=(f,ow=.004,mat=K.clean)=>{const m=K.mesh(S.geo(P.draw(f),pal,ow),mat);S.scene.add(m);m.visible=false;return m};
 const fist=(r,s,curl,kit,gz=.034)=>{const m=S.mesh(S.geo(P.draw(q=>R.hand(q,s,curl,kit,{fine:1})),r.pal,.0032));m.matrixAutoUpdate=false;m.visible=false;S.scene.add(m);const g={g:m,s,put(c,ax,arm){const Xx=ax.clone().normalize(),Y=arm.clone().addScaledVector(Xx,-arm.dot(Xx)).normalize(),Z=V().crossVectors(Xx,Y),p=c.clone().addScaledVector(Y,.094).addScaledVector(Z,gz);m.matrix.makeBasis(Xx,Y,Z).setPosition(p);m.matrixWorldNeedsUpdate=true;m.visible=true;return p},at(p,y,z){m.matrix.copy(K.basis(p,y,z));m.matrixWorldNeedsUpdate=true;m.visible=true}};return g};
 const line=['S','P','Q',0];A.open=fist(crowe,-1,.10,R.CGL);A.cupH=fist(b,-1,.52,R.CGL,.066);A.brimH=fist(b,1,.92,R.CGL,.030);A.brH=fist(man,-1,.96,line,.036);A.bkH=fist(man,1,1.0,line,.034);yield;
 // the wide brush: its bristles end at the origin and point at +z, its width along y; the handle leaves it at -z and +x
 const HA=A.HA=V(.42,-.66,-.62).normalize();A.brush=own(q=>{q.bx('N',0,0,-.075,.050,BW-.02,.050,{o:.8});q.bx('V',0,0,-.027,.044,BW-.035,.054,{o:.5});q.bx('B',.012,0,-.108,.040,.16,.030,{o:.7});const h=d=>[HA.x*d,HA.y*d,-.06+HA.z*d];q.co('B',h(.12),h(.42),.0155,.019,{n:10});q.co('N',h(.07),h(.15),.021,.019,{n:10})});
 // the bucket: its handle's middle at the origin
 A.bucket=own(q=>{q.co('G',[0,-.47,0],[0,-.17,0],.125,.158,{n:20});q.co('N',[0,-.18,0],[0,-.163,0],.164,.164,{n:20});q.co('V',[0,-.1632,0],[0,-.162,0],.146,.146,{n:20,o:0});for(const [a,l] of [[.6,.12],[1.1,.2],[2.4,.09],[4.4,.15]])q.co('V',[Math.sin(a)*.157,-.17,Math.cos(a)*.157],[Math.sin(a)*(.157-l*.1),-.17-l,Math.cos(a)*(.157-l*.1)],.014,.009,{n:6,o:0});const n=12;for(let i=0;i<n;i++){const p=a=>[Math.cos(a)*.158,-.168+Math.sin(a)*.168,0];q.co('N',p(i/n*PI),p((i+1)/n*PI),.0055,.0055,{n:5,o:.5})}q.co('B',[-.05,0,0],[.05,0,0],.013,.013,{n:8})});
 // the tin cup, dented; its rim at y = .055. water: how full
 A.cup=new THREE.Group();S.scene.add(A.cup);const cb=K.mesh(S.geo(P.draw(q=>{const L=[[.040,-.055],[.043,-.03],[.0415,0],[.046,.03],[.0475,.055]];for(let i=0;i<4;i++)q.co('M',[i===1?.0012:0,L[i][1],0],[i===2?.0012:0,L[i+1][1],0],L[i][0],L[i+1][0],{n:18,o:i%3?0:.5});q.co('G',[0,.0535,0],[0,.0575,0],.0495,.0495,{n:18,o:.6});q.co('K',[0,.0577,0],[0,.0580,0],.0455,.0455,{n:18,o:0});q.hose('M',[[.044,.040,0],[.078,.032,0],[.076,-.020,0],[.043,-.032,0]],.0050,{k:5})}),pal,.0026),K.clean);A.cup.add(cb);A.cup.visible=false;
 // ---- the tap on the drill's pipe: brass, a block of wood under it; frost on the pipe, in ragged patches, less than there was
 {const g=A.tap=new THREE.Group(),[tx,ty,tz]=TAP;A.p.farm.g.add(g);g.add(K.mesh(S.geo(P.draw(q=>{q.co('C',[37.26,ty+.06,tz],[tx+.02,ty+.06,tz],.022,.020,{n:12});q.co('C',[tx+.13,ty+.06,tz],[tx+.16,ty+.06,tz],.036,.036,{n:8});q.co('C',[tx,ty+.085,tz],[tx,ty-.01,tz],.021,.017,{n:12});q.co('C',[tx,ty+.07,tz],[tx,ty+.125,tz],.012,.012,{n:8});q.bx('C',tx,ty+.132,tz,.018,.014,.088,{o:.7});for(const s of [1,-1])q.el('C',tx,ty+.132,tz+s*.046,.013,.010,.012,{d:1})}),pal,.003),K.clean));
  g.add(K.mesh(S.geo(P.draw(q=>{q.bx('B',tx+.02,.385,tz,.34,.77,.36,{o:.9});q.bx('N',tx-.152,.60,tz,.006,.05,.37,{o:.4})}),pal,.006),K.thing));
  const r=P.raw(),k=S.rnd(44),C4=[0xd6f2ff,0xaed8f4,0x93c4e6];for(let i=0;i<64;i++){const z=53.2+k()*8.6,a=-.3+k()*3.1+(k()<.4?1.2:0),w=.08+k()*.34,h=.10+k()*.30,n=10,cy=(da,dz,d)=>{const q=a+da;return [37.5-Math.sin(q)*(.268+d),1.1+Math.cos(q)*(.268+d),z+dz]},pt=[...Array(n)].map((_,j)=>{const t=j/n*6.283,s=.6+k()*.5;return [Math.cos(t)*h*s*2,Math.sin(t)*w*s]});for(let j=0;j<n;j++){const p=pt[j],q=pt[(j+1)%n];for(const [f,d,c] of [[1,.004,C4[1+i%2]],[.68,.012,C4[0]]]){r.tri(cy(0,0,d),cy(p[0]*f,p[1]*f,d-.006*(f===1)),cy(q[0]*f,q[1]*f,d-.006*(f===1)),c);r.tri(cy(0,0,d),cy(q[0]*f,q[1]*f,d-.006*(f===1)),cy(p[0]*f,p[1]*f,d-.006*(f===1)),c)}}}
  A.ICE=[];for(let i=0;i<22;i++){const z=53.4+i*.37+k()*.2;if(Math.abs(z-tz)<.13)continue;const l=.05+k()*.13,x=37.5-.02+(k()-.5)*.10,y=.842;r.tri([x-.012,y,z],[x+.012,y,z],[x,y-l,z+.004],0xbfe6fb);r.tri([x+.012,y,z],[x-.012,y,z],[x,y-l,z+.004],0x93c4e6);r.tri([x,y,z-.012],[x,y,z+.012],[x,y-l,z],0xd6f2ff);r.tri([x,y,z+.012],[x,y,z-.012],[x,y-l,z],0xa4d2f0);A.ICE.push([x,y-l,z])}
  g.add(S.mesh(r.geo(),null,false))}yield;
 A.wet=P.paint(900,{order:4});S.scene.add(A.wet.g);A.paint=F.stroke();S.scene.add(A.paint.g);
 // where somebody lies: a rolled blanket behind his back, on the hood
 A.roll=F.row.map((v,i)=>{const m=K.mesh(S.geo(P.draw(q=>{q.co('B',[-.62,2.16,2.43],[.62,2.16,2.43],.13,.13,{n:12});for(const x of [-.35,.35])q.co('N',[x-.02,2.16,2.43],[x+.02,2.16,2.43],.135,.135,{n:12,o:.4})}),pal,.006),K.thing);v.g.add(m);return m});
 // shadows on the two walls
 F.cast(crowe,-.088,[-.5,.5,2.12]);const os=new THREE.Mesh(A.open.g.geometry,F.wallSh(M.sh,-.088,[-.5,.5,2.12]));os.frustumCulled=false;os.renderOrder=3;A.open.g.add(os);F.cast(man,-.014);for(const o of [A.brush,A.brH.g]){const s=new THREE.Mesh(o.geometry,F.wallSh(M.sh,-.014));s.frustumCulled=false;s.renderOrder=3;o.add(s)}
 crowe.wall.visible=os.visible=false;A.os=os;K.sound();F.grounds();
 const a0=M.gnd.fragmentShader;if(!/set17/.test(a0))throw new Error('the grounds of kit.js have changed')},
at(S,a){const {U,V,A}=S,{K,F,R}=A,{name,n,u,v,t}=a,{crowe,man,dunn,bare}=A,h=(k,c)=>U[k].value.copy(S.hex(c)),sky=(...c)=>['uFogC','uK0','uK1','uK2','uK3','uK4'].forEach((k,i)=>h(k,c[i]));if(!S.snd)S.snd={set(){},hit(){},mute(){},end(){}};else K.sound();
 const on=T=>a.last<T&&u>=T,step=(f,k,w=1)=>{if(f(u)>f(Math.min(a.last,u))&&a.last<1e8)S.snd.hit(k,w)};
 for(const k in A.p)A.p[k].g.visible=k===({walk:'farm',cup:'farm'}[name]||name);for(const r of K.people){r.g.visible=false;r.g.rotation.set(0,0,0);r.hide.haL=r.hide.haR=0}bare.g.visible=false;for(const q of [A.open,A.cupH,A.brimH,A.brH,A.bkH])q.g.visible=false;for(const q of [A.helm,A.brush,A.bucket,A.cup,A.wet.g,A.paint.g,A.tap])q.visible=false;crowe.wall.visible=A.os.visible=man.wall.visible=false;A.gnd.visible=true;
 // late sun from behind the road the army came by
 U.uSun.value.set(1.24,1.04,.80);U.uShd.value.set(.47,.43,.56);U.uFog.value.set(60,1500,.93,0);U.uSet.value=15;S.sun(-.40,.235,-.88);sky(0xe9c6a2,0xe6c4a4,0xdcc3ae,0xc9c2b8,0xafbcc2,0x8fabbb);
 const cape=(r,w)=>{r.cape.set(t,w);r.tail.set(t,w)},breathe=(r,i=0)=>{r.hips(.012*Math.sin(t*.7+i),-.010,0,[0,0,.012*Math.sin(t*.7+i)]);r.back(.02+.008*Math.sin(t*1.5+i),0,0);r.head();for(const [k,s] of [['L',1],['R',-1]]){r.foot(k,[s*.15,.12,k==='L'?.05:-.03],[s*.14,0,1],0,s*.16);r.arm(k,[s*.44,.94,.03],[s*.5,-.2,-1])}return r};
 // ---- 1. the walk in
 if(name==='walk'){const z=Z1[n]+PACE*v,x=1.2*Math.sin(z*.03)*.7+(n?-.2:0);K.put(crowe,x,0,z,.02);crowe.walk(z+100,{step:.70,nod:n?.05:0});cape(crowe,.75);step(q=>Math.floor((Z1[q<CUT1?0:1]+PACE*(q<CUT1?q:q-CUT1)+100)/.70+.02)+(q<CUT1?0:1e4),'step',n?.55:.20);
  if(n){// the sprinkler: one drop gathers at its end, falls, and that was all
   const T=A.wet,m=F.SPR[6],c=Math.cos(.5),s=Math.sin(.5),px=m[0]-.655*c,pz=m[1]+.655*s,py=1.832;T.g.visible=true;T.begin();const q=v-DRIP;if(q<0)A.P.bead(T,px,py-.016-.008*sm(0,DRIP,v),pz,.010+.014*sm(-1,DRIP,v),1.15,.02);else{const y=py-.024-4.9*q*q;if(y>.02)A.P.bead(T,px,y,pz,.024,1.5,.02);else if(q<.95){const k=(q-.6)/.35;for(let i=0;i<7;i++){const w=i*.9;A.P.bead(T,px+Math.cos(w)*.16*k,.03+.18*k*(1-k)*(1+i%3*.4),pz+Math.sin(w)*.16*k,.010*(1-k*.5),1,.02)}}}T.end();if(on(CUT1+DRIP+.6))S.snd.hit('drip',2.2)}}
 // ---- 2. the house
 if(name==='house'){const D=F.DO;U.uSet.value=16;U.uWin.value.set(1,.1,-.2,D.h);U.uWinB.value.set(0,1,D.w,1);U.uWinC.value.set(-3.3,3.3,-1,0);
  if(!n){S.sun(-.52,.44,-.80);U.uShd.value.set(.47,.43,.54);crowe.wall.visible=A.os.visible=true;
   // he stands before the door; his glove comes up beside the hand on it, and stops. Then it goes down again
   const g=sm(1.3,3.2,v),d=sm(6.0,7.5,v);K.put(crowe,-.30,0,-.80,-.16);breathe(crowe);crowe.head(.16,-.34-.06*g,0);crowe.back(.05+.03*g,-.10*g,0);cape(crowe,.22);const hv=.004*Math.sin(t*1.7),p=V(lp(-.70,-.800,g),lp(.96,1.262,g)+hv,lp(-.52,-.172,g));if(d>0)p.lerp(V(-.72,.98,-.46),d);
   const up=V(.10,-lp(.25,1,g),-lp(.9,.30,g)),bk=V(.02,-.30,-1);A.open.at(p,up,bk);K.hold(crowe,'R',A.open.g,V(0,0,0),[-.9,-.6,-.5])}
  else{// from inside, in the dark: a black shape in the light. He looks at the table, at the small desks; he does not come in
   S.sun(.16,.40,-.90);U.uShd.value.set(.31,.275,.35);U.uSun.value.set(1.5,1.28,1.0);const w=v-TURN,k=sm(0,1.5,w),go=Math.max(0,w-1.15),d=go<.6?go*go/1.2*1.2:.36*1+(go-.6)*1.2;K.put(crowe,.02,0,-.36-d,PI*k+0);if(w<=0){breathe(crowe);crowe.head(.10+.05*sm(1,2,v),lp(0,-.38,sm(1.0,2.2,v))+lp(0,.72,sm(3.4,4.9,v))-lp(0,.34,sm(6.1,7.0,v)),0)}else K.blend(crowe,()=>{breathe(crowe);crowe.head(.15,0,0)},()=>crowe.walk(.30*sm(0,1.2,w)+d+.2,{step:.62,nod:.08}),sm(0,.55,w));cape(crowe,.30);
   step(q=>{const w=q-CUT2-TURN,go=Math.max(0,w-1.15);return w<.25?0:w<1.0?1:2+Math.floor((go<.6?go*go:.36+(go-.6)*1.2)/.62)},'step',.5)}}
 // ---- 3. the painting
 if(name==='mural'){U.uSet.value=16;S.sun(.74,.40,-.56);
  if(!n){K.put(crowe,1.30,0,-4.5,.05);breathe(crowe,1);crowe.head(-.10+.06*sm(4.2,5.6,v),lp(0,-.22,sm(3.9,5.0,v)),0);cape(crowe,.35);
   K.put(man,-.05,0,-4.25,.22+.16*sm(1.3,2.1,v)-.20*sm(8.2,9.2,v));breathe(man,4);man.head(0,.55*sm(1.2,2.0,v)-.30*sm(8.0,9.0,v),0);
   man.g.updateMatrixWorld(true);const W=(x,y,z)=>V(x,y,z).applyMatrix4(man.g.matrixWorld),ax=V(1,0,0).transformDirection(man.g.matrixWorld);
   // the bucket in his left hand, the brush hanging from his right
   const bk=W(.46,.80,.06);A.bucket.visible=true;A.bucket.position.copy(bk);A.bucket.rotation.y=man.g.rotation.y+CUR+.03*Math.sin(t*1.1);A.bkH.put(bk,V(0,0,1).transformDirection(man.g.matrixWorld).multiplyScalar(-1),V(-.05,1,0));K.hold(man,'L',A.bkH.g,V(0,0,0),[.8,-.3,-.8]);
   const q=W(-.47,.76,.06);A.brush.visible=true;const f=V(0,0,1).transformDirection(man.g.matrixWorld),hd=V(0,.92,0).addScaledVector(f,-.38).normalize();A.brush.quaternion.setFromUnitVectors(A.HA,hd).premultiply(new S.THREE.Quaternion().setFromAxisAngle(hd,1.2));const hw=A.HA.clone().multiplyScalar(.33).applyQuaternion(A.brush.quaternion);A.brush.position.copy(q).sub(hw).sub(V(0,0,-.06).applyQuaternion(A.brush.quaternion));A.brH.put(q,hw.clone().normalize().multiplyScalar(-1),V(0,.45,-.55).transformDirection(man.g.matrixWorld));K.hold(man,'R',A.brH.g,V(0,0,0),[-.9,-.3,-.8])}
  else{// the stroke, over every face
   const x=bx(v),lift=sm(BT[1]+.05,BT[1]+1.3,v),inn=sm(0,BT[0],v),p=V(x-.16*lift,BY-.74*lift-.10*(1-inn),-.018-.05*(1-inn)-.20*lift),d=BX[0]-x+1,bodyX=x+.44;
   K.put(man,bodyX,0,-.64,-.16);const st=.46,c=d/st,i=Math.floor(c),f=c-i,lead=st*(i+sm(.0,.5,f)),tr=st*(i-1+sm(.5,1,f))+st,mv=v>BT[0]&&v<BT[1]?1:0;man.hips(0,-.03-.012*Math.cos(f*4*PI)*mv,0,[.02,0,0]);man.back(.05,-.05,0);man.head(-.02+.30*lift,-.34+.1*lift,0);
   const ft=(k,s,o,ph)=>man.foot(k,[s*.17-(o-d),.12+.055*Math.sin(Math.max(0,Math.min(1,ph))*PI)*mv,.0],[s*.14,0,1],0,s*.14);ft('R',-1,lead-st*.25,f/.5);ft('L',1,tr-st*.25,(f-.5)/.5);
   A.brush.visible=true;A.brush.position.copy(p);A.brush.rotation.set(0,-.10*Math.sin(t*2.3)*mv*.3+.5*lift,0);A.brush.updateMatrixWorld(true);const c0=A.HA.clone().multiplyScalar(.34).add(V(0,0,-.06)).applyMatrix4(A.brush.matrixWorld),ax=A.HA.clone().transformDirection(A.brush.matrixWorld);A.brH.put(c0,ax.multiplyScalar(-1),V(.35,-.45,-.80));K.hold(man,'R',A.brH.g,V(0,0,0),[-.5,-1,-.5]);man.arm('L',[.42,.95,.06],[.6,-.2,-1]);man.wall.visible=true;
   A.bucket.visible=true;A.bucket.position.set(-.55,.47,-1.25);A.bucket.rotation.y=.4;A.paint.g.visible=true;A.paint.set(BX[0]+.02,v<BT[0]?9:x,BY,BW,-.0155,v-BT[0]);
   if(on(CUT3+BT[0]))S.snd.hit('scrub',1.2);step(q=>{const w=q-CUT3;return w<BT[0]||w>BT[1]?0:Math.floor((w-BT[0])/.30)},'scrub');step(q=>{const w=q-CUT3;return w<BT[0]||w>BT[1]?0:Math.floor((BX[0]-bx(w))/.46*2)},'soft',.35)}}
 // ---- 4. the cup
 if(name==='cup'){A.tap.visible=true;const T=A.wet,[tx,ty,tz]=TAP;T.g.visible=true;T.begin();const B=A.P.bead;
  // the frost melts: drops run along under the pipe and fall
  A.ICE.forEach(([x,y,z],i)=>{const q=(t*.33+i*.37)%1,g=sm(0,.72,q);if(q<.72)B(T,x,y-.004,z,.0045+.0035*g,1.1,.004);else{const s=(q-.72)/.33,yy=y-.01-4.9*s*s;if(yy>.02)B(T,x,yy,z,.008,1.3,.004)}});
  const LAST=CUT4[0]+2.1,FALL=.14;if(n<2){A.cup.visible=true;A.cup.position.set(tx,.829,tz);A.cup.rotation.set(0,2.3,0);const q=u-LAST;
   // the last drop from the tap: it gathers, hangs, falls; the water stands at the cup's rim
   if(q<0)B(T,tx,ty-.018-.010*sm(-2.2,0,q),tz,.005+.0075*sm(-2.2,-.1,q),1.2,.02);else if(q<FALL)B(T,tx,ty-.03-4.9*q*q*1.1,tz,.012,1.4,.02);
   const y=.829+.0592,c0=S.hex(0x6fa6c6),c1=S.hex(0xcdeaf4),cw=S.hex(0xffffff),disc=(r,c,d)=>{for(let i=0;i<24;i++){const p=j=>{const w=j/24*6.283;return [tx+Math.cos(w)*r,y+d,tz+Math.sin(w)*r]};T.tri([tx,y+d,tz],p(i+1),p(i),c)}},ring=(r,w,c,d)=>{for(let i=0;i<24;i++){const p=(j,r)=>{const w=j/24*6.283;return [tx+Math.cos(w)*r,y+d,tz+Math.sin(w)*r]};T.tri(p(i,r),p(i+1,r+w),p(i,r+w),c);T.tri(p(i,r),p(i+1,r),p(i+1,r+w),c)}};disc(.0452,c0,0);disc(.036,c1,.0004);
   if(q>FALL){const w=q-FALL;for(const o of [0,.22])if(w>o&&w-o<1.1)ring(.004+.038*(w-o)/1.1,.0035*(1.1-w+o),cw,.0008);for(let i=0;i<5;i++){const e=i*1.3+.4,s=w*.16,yy=y+.9*w-4.9*w*w;if(yy>y&&w<.3)B(T,tx+Math.cos(e)*s,yy,tz+Math.sin(e)*s,.0035,1,.01)}}if(on(LAST+FALL))S.snd.hit('drip',2)}
  else{// from behind: he drinks, stops, lowers the cup and looks into it
   const w=v,yaw=CUR-.25,dr=sm(.1,.9,w)*(1-sm(2.5,3.7,w)),b=bare;b.g.visible=true;b.g.position.set(ME[0],0,ME[1]);b.g.rotation.y=yaw;breathe(b,2);b.back(.03-.06*dr,0,0);b.head(lp(.34,-.30,dr)-(.04)*Math.sin(w*5)*dr*(w>1?1:0),-.24*(1-dr),0);cape(b,.30);b.g.updateMatrixWorld(true);
   const B2=(x,y,z)=>V(x,y,z).applyMatrix4(b.g.matrixWorld),D2=(x,y,z)=>V(x,y,z).transformDirection(b.g.matrixWorld);
   const lo=V(-.44,1.34,.38),hi=V(-.012,1.635,.235),cp=lo.clone().lerp(hi,dr),tip=lp(0,.95,dr)+.05*Math.sin(t*.9)*(1-dr);A.cup.visible=true;A.cup.position.copy(B2(cp.x,cp.y,cp.z));const ax=D2(0,Math.cos(tip),-Math.sin(tip)),q1=new S.THREE.Quaternion().setFromUnitVectors(V(0,1,0),ax);A.cup.quaternion.copy(q1).multiply(new S.THREE.Quaternion().setFromAxisAngle(V(0,1,0),yaw+.9));
   A.cupH.put(A.cup.position.clone().addScaledVector(ax,-.030*(1-dr)),ax.clone(),D2(lp(-.86,-.62,dr),lp(-.40,-.65,dr),lp(-.22,-.50,dr)));K.hold(b,'R',A.cupH.g,V(0,0,0),[-1,-.55,-.2]);b.skin.haR.visible=b.skin.haL.visible=false;
   // the helmet under his left arm, its brim upright against his side, the glove on its edge
   const hc=V(.43,1.0,.03),nx=.83,nz=-.55;A.helm.visible=true;{const Y3=D2(nx,.10,nz).normalize(),X3=D2(nz,0,-nx).normalize(),Z3=V().crossVectors(X3,Y3),m=new S.THREE.Matrix4().makeBasis(X3,Y3,Z3);A.helm.quaternion.setFromRotationMatrix(m);const o=V(0,.125,0).applyQuaternion(A.helm.quaternion);A.helm.position.copy(B2(hc.x,hc.y,hc.z)).sub(o)}
   const e=.80,rb=.333,f=V(-nz,0,nx),gp=V(hc.x+f.x*Math.cos(e)*rb,hc.y+Math.sin(e)*rb,hc.z+f.z*Math.cos(e)*rb);A.brimH.put(B2(gp.x,gp.y,gp.z),D2(-f.x*Math.sin(e),Math.cos(e),-f.z*Math.sin(e)),D2(.18,.30,-.95));K.hold(b,'L',A.brimH.g,V(0,0,0),[1,.25,.6]);
   K.put(dunn,DU[0],0,DU[1],-2.12);breathe(dunn,5);dunn.head(.06,.10,0);if(on(CUT4[1]+1.0))S.snd.hit('soft',.18)}T.end()}
 // ---- 5. night
 if(name==='night'){U.uSet.value=17;U.uFog.value.set(60,2600,.86,0);S.sun(-.42,.62,.66);U.uSun.value.set(.50,.62,.98);U.uShd.value.set(.20,.25,.46);sky(0x2c4670,0x274069,0x213862,0x1c315a,0x172a50,0x132445);
  // they lie on the hoods, their backs on a rolled blanket, and look up. One of them raises his head after the sound
  A.lie.forEach((r,i)=>{const T=[0,1,1,2,3][i],sx=[.15,.42,-.40,-.10,.1][i],tr=F.row[T].g,up=i===2?sm(THUD+.25,THUD+.95,u):0;r.g.visible=true;r.g.position.copy(V(sx,1.18,2.98).applyMatrix4(tr.matrixWorld.identity().compose(tr.position,tr.quaternion,tr.scale)));r.g.rotation.y=tr.rotation.y;
   r.hips(0,-.01,0,[-1.02+.34*up,0,0]);r.back(.10+.34*up,0,0);r.head(.16+.05*Math.sin(t*.3+i*2)*(1-up)+.34*up,(.16*Math.sin(t*.23+i*1.9))*(1-up)-.15*up,0);const kn=[.0,.18,.0,.22,.05][i];for(const [k,s] of [['L',1],['R',-1]]){const q=s>0?kn:0;r.foot(k,[s*.13,.90+.02*i%2-(s>0?0:.02),.80-q],[s*.10,1,.25],.10-q*.8,s*.18)}
   // hands: on the belly, or one behind the head
   for(const [k,s] of [['L',1],['R',-1]])r.arm(k,[s*.07,1.085+(s>0?.035:0)+.16*up,.235+.02*up],[s*1,-.3,-.1],[-.3,0,0],{})});
  // the meteors: [when, how long, from (to the right, up: in radians), to, brightness]. Thin and white, they flare up and burn out. The last one does not
  const MT=[[.9,.55,-.50,.44,-.30,.335,.8],[2.3,.80,.30,.50,.56,.345,1],[3.1,.45,-.16,.33,-.03,.262,.6],[4.5,.90,-.36,.47,-.02,.30,1],[5.5,.50,.48,.36,.62,.285,.7],[6.3,.60,-.62,.30,-.46,.215,.8],[8.3,.50,-.44,.46,-.28,.375,.55],[11.6,.45,.18,.45,.32,.38,.5]],T=F.met,cp=S.cam.position,at=(x,y0,r=3300)=>{const y=y0*.83;return V(cp.x+Math.sin(x)*Math.cos(y)*r,cp.y+Math.sin(y)*r,cp.z-Math.cos(x)*Math.cos(y)*r)},cw=S.hex(0xffffff),c2=S.hex(0xa9bee8),g1=S.hex(0xdcffe6),g2=S.hex(0x62c98f);T.begin();
  const trail=(p,q,w,c)=>{const L=[];for(let i=0;i<=8;i++)L.push(p.clone().lerp(q,i/8));T.tape(L,i=>w*Math.pow(i/8,1.2)+.3,c)};
  for(const [t0,l,x0,y0,x1,y1,f] of MT){const k=(u-t0)/l;if(k<=0||k>=1)continue;const b=Math.max(0,k-.55),q=at(lp(x0,x1,k),lp(y0,y1,k)),p=at(lp(x0,x1,b),lp(y0,y1,b)),w=10.5*f*Math.sin(PI*Math.pow(k,.7));trail(p,q,w,c2);trail(p.clone().lerp(q,.35),q,w*.62,cw)}
  {const k=(u-ONE[0])/(ONE[1]-ONE[0]);if(k>0&&k<1){const X0=-.06,Y0=.475,X1=.335,Y1=-.012,b=Math.max(0,k-.26),q=at(lp(X0,X1,k),lp(Y0,Y1,k)),p=at(lp(X0,X1,b),lp(Y0,Y1,b)),w=15*sm(0,.08,k);trail(p,q,w,g2);trail(p.clone().lerp(q,.4),q,w*.66,g1);T.poly(q.x,q.y,q.z,12,i=>{const e=i/12*6.283;return [Math.cos(e)*w*1.25,Math.sin(e)*w*1.25]},g1,30);T.poly(q.x,q.y,q.z,10,i=>{const e=i/10*6.283;return [Math.cos(e)*w*.75,Math.sin(e)*w*.75]},cw,60)}}T.end();
  if(on(THUD))thud(S)}
 K.sync()}};
// far away something heavy has come down: low and soft
function thud(S){const AC=S.G.AC(),o=S.G.out();if(!AC||!o)return;const t=AC.currentTime,F=AC.createBiquadFilter(),g=AC.createGain();F.type='lowpass';F.frequency.value=190;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.55,t+.05);g.gain.exponentialRampToValueAtTime(.0008,t+1.9);F.connect(g);g.connect(o);for(const [a,b,v] of [[58,34,1],[92,55,.7],[139,80,.35]]){const q=AC.createOscillator(),w=AC.createGain();q.frequency.setValueAtTime(a,t);q.frequency.exponentialRampToValueAtTime(b,t+1.1);w.gain.value=v;q.connect(w);w.connect(F);q.start(t);q.stop(t+2)}setTimeout(()=>{try{g.disconnect()}catch(e){}},2600)}
})();
