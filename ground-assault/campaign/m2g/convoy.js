// Solo Op campaign, mission 2, "Keeping Order": its opening, "The Convoy". A huge, proud, well-run army sets out against a few farmers who have an ice drill; nobody says so.
// The column stands along z at x = 0 and faces +z: the lead truck at 0, the next ones every 12.5 m behind it; right behind the truck with the loose strap the headquarters, folded up (army.js, hq), with more room. Everything is worked out from the clock.
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}};
const PI=Math.PI,CUR=PI/2,sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)},lp=(a,b,k)=>a+(b-a)*k;
// HQZ: where the headquarters' truck stands, HQX: how far it stands to the right of the line in the motor pool, so that there is a way past it; zOf(i): where vehicle i of LINE stands
const GAP=12.5,HQZ=-93.5,HQX=1.1,zOf=i=>-GAP*i-(i>6?20.5:0),LINE='CAKCWAGKCWAKGCWAKC',KIND={C:'truck',G:'cargo',K:'tank',A:'carrier',W:'walker'};
// shot 2: where Crowe walks (x, and z at the start of each cut), the truck with the loose strap
const WX=-3.9,PACE=1.35,Z2=[-220,-103],LOOSE=6,ZT=-GAP*LOOSE,STRAP=ZT-2.35;
// shot 2, last cut (GA v0.34): the soldier stands with the crew RUN metres from the strap, sees Crowe stop, and hurries over from second GO to GO+LAST; whatever comes after that is XT later than it was
const XT=1.4,RUN=6.2,GO=1.7,LAST=2.5,ran=c=>{const e=Math.max(0,Math.min(LAST,c-GO)),v=RUN/(LAST-.45),b=Math.max(0,e-(LAST-.4));return e<.5?v*e*e:v*(e-.25)-v*b*b/.8};
// shot 3: the two men stand on the line AX through MID
const AX=[.925,0,.38],MID=[-3.7,0,12.0],HALF=.62,SIDE=[.38,0,-.925],at3=(a,b,y)=>[MID[0]+AX[0]*a+SIDE[0]*b,y,MID[2]+AX[2]*a+SIDE[2]*b];
// (second cut: where the crew sits beside the headquarters, clear of its legs)
const CREW=[1.2,2.9,6.9,8.9,11.6,13.9,19.3,21.4,24];
const ROLL=5.5,DRIVE=9,EDGE=6.5,STOP7=3.1;
// shot 7: where the three lie on the crest; what the field glasses are turned on, by the second of their cut (the valley's ground is at -42; +x is on the left)
const LIE={crowe:[0,4.02],dunn:[1.16,3.92],petrova:[-1.16,3.96]},EYE=[0,1.0,5.0],LOW=-11,GL=8,
 PAN=[[0,[19.2,-40.6,112.5]],[3.5,[10.4,-40.6,113.5]],[4.9,[-3.0,-40.1,121]],[6.3,[-8.3,-41.1,106.0]],[10,[-9.5,-41.1,106.4]]];
const pan=u=>{if(u<=0)return PAN[0][1];for(let i=1;i<PAN.length;i++)if(u<=PAN[i][0]){const [a,A]=PAN[i-1],[b,B]=PAN[i],P0=PAN[Math.max(0,i-2)],P3=PAN[Math.min(PAN.length-1,i+1)],h=b-a,k=(u-a)/h;return A.map((v,j)=>{const m0=i>1?(B[j]-P0[1][j])/(b-P0[0])*h:0,m1=i<PAN.length-1?(P3[1][j]-v)/(P3[0]-a)*h:0;return (2*k*k*k-3*k*k+1)*v+(k*k*k-2*k*k+k)*m0+(3*k*k-2*k*k*k)*B[j]+(k*k*k-k*k)*m1})}return PAN[PAN.length-1][1]};
// shot 1 (GA v0.35): when its second cut comes; the loudspeaker's last words, which run over into shot 2
const Q2=6.2,CZ='The Czar thanks you.';
const SHOTS=[
 {name:'square',dur:16,fin:.8,lines:[[1.9,5.7,'Loudspeaker','Ration is two liters. Tithe is due Thursday.'],[14.36,16.1,'Loudspeaker',CZ]],snd:{wind:.10,pour:u=>u<Q2?.55:1},cuts:[
  {at:0,cam:[[2.5,1.95,21.4],[-1.0,4.95,0],79,[2.1,1.95,20.4],[-1.0,4.95,0],79],ease:'lin'},
  {at:Q2,cam:[[1.45,1.72,9.2],[-.55,1.22,2.6],60,[1.37,1.70,8.8],[-.60,1.20,2.6],60],ease:'lin'}]},
 {name:'machines',dur:19.4,lines:[[0,1.0,'Loudspeaker',CZ]],snd:{wind:.06,engine:u=>[u<6?.55:.72,.92+.03*Math.sin(u*2.1)]},cuts:[
  {at:0,cam:[[-13.2,8.2,-246],[-1.2,1.6,-196],50,[-13.2,8.2,-243],[-1.2,1.6,-193],50],ease:'lin'},
  {at:6,ease:'lin',cam:[[0,0,0],[0,0,0],62],path:(k,u)=>[-8.6,1.5,Z2[1]+PACE*(u-6)-7.2],look:(k,u)=>[-2.2,3.05,Z2[1]+PACE*(u-6)+5]},
  {at:11.6,cam:[[-6.5,1.72,STRAP-4.7],[-2.15,1.66,STRAP+.55],43]}]},
 {name:'dravec',dur:20,snd:{wind:.10,engine:[.42,.9]},cuts:[
  {at:0,cam:[at3(.0,-6.4,1.50),at3(0,0,1.33),41]},
  {at:13.8,near:.1,cam:[at3(HALF+1.50,-2.25,1.86),at3(.02,-.16,1.47),48]}],
  lines:[[1.1,4.9,'Dravec','Same people who hit the clinic. A farm, two hours north.'],[5.5,6.7,'Crowe','How many?'],[7.1,9.7,'Dravec','Couple hundred, armed. They paint hands on everything.'],[10.2,11.2,'Crowe','Hands.'],[11.6,13.6,'Dravec','Some crowd on Earth does it.'],[17.0,18.8,'Dravec','Be back by dark.']]},
 {name:'rolling',dur:10,snd:{wind:.06,engine:u=>u<ROLL?[.40,.9]:[lp(.5,1,sm(ROLL,ROLL+1.5,u)),.9+.55*sm(ROLL,ROLL+2.2,u)]},cuts:[
  {at:0,cam:[[-5.7,1.95,9.3],[-1.15,1.80,1.2],36]},
  {at:4.5,cam:[[-18.5,10.5,25],[-1.5,0,-34],58]}]},
 {name:'edge',dur:8,snd:{wind:.22,engine:[.40,1.15]},cuts:[{at:0,ease:'lin',cam:[[-92,72,4],[8,0,-3],60,[-92,72,9],[8,0,2],60]}]},
 {name:'cab',dur:13.5,snd:{wind:.16,engine:u=>[.62,1.12+.03*Math.sin(u*1.7)]},cuts:[
  {at:0,near:.04,ease:'lin',cam:[[0,0,0],[0,0,0],70],path:(k,u)=>[-.34+.05*k,2.16,1.94+DRIVE*u],look:(k,u)=>[.13,1.875,.50+DRIVE*u]},
  {at:4.5,near:.04,cam:[[0,0,0],[0,0,0],72],path:(k,u)=>[.02,2.27,-.06+DRIVE*u],look:(k,u)=>[-.02,2.20,3+DRIVE*u]}],
  lines:[[5.6,6.9,'Dunn','That old man.']]},
 {name:'ridge',dur:26,snd:{wind:u=>u<4?.34:u<GL||u>=18?.55:.22,engine:u=>u<4?[lp(.6,.20,sm(1.5,3.6,u)),lp(1.1,.75,sm(.5,3.2,u))]:[.08,.75],pour:u=>u>21?.10*sm(21,25,u):0},cuts:[
  {at:0,cam:[[43,-6.2,-51],[2.4,-4.4,-20],60]},
  {at:4,ease:'lin',cam:[[2.95,3.25,-.55],[-.02,-.42,5.0],58,[2.90,3.20,-.42],[-.02,-.42,5.0],58]},
  {at:GL,near:1,cam:[[0,0,0],[0,0,0],8.6],path:()=>EYE,look:(k,u)=>{const w=u-GL,p=pan(w);return [p[0]+.10*Math.sin(w*1.9)+.05*Math.sin(w*4.3+1),p[1]+.07*Math.sin(w*2.6+2)+.03*Math.sin(w*5.7),p[2]]}},
  {at:18,wait:3.1,move:6.8,ease:'io',cam:[[0,0,0],[0,0,0],62],path:k=>[lp(2.90,-4,k),3.20+27.8*Math.pow(k,1.25),lp(-.42,15,k)],look:k=>[lp(-.02,-4,k),lp(-.42,-42,Math.pow(k,.8)),lp(5.0,123,Math.pow(k,.8))]}],
  lines:[[14.0,15.5,'Crowe','There\'s families.'],[15.8,17.3,'Dravec (radio)','There\'s a road, too.']]}];
C.scenes.convoy={shots:SHOTS,*build(S){const {THREE,V,G,U,M}=S,K=C.m2kit(S),P=C.props(S),R=C.cast(S),A=S.A={};yield;const AR=A.ar=C.m2army(S,K,P),PL=C.m2places(S,K,P,R);Object.assign(A,{K,P,R});yield;
 const h=(k,v)=>U[k].value.copy(S.hex(v));U.uSun.value.set(1.10,1.04,.94);U.uShd.value.set(.46,.47,.56);h('uK0',0xdfd9cf);h('uK1',0xc9d0d2);h('uK2',0xb0c2cc);h('uK3',0x97b0c0);h('uK4',0x809fb4);h('uFogC',0xd3d4d0);
 A.gnd=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000).rotateX(-CUR),M.gnd);S.scene.add(A.gnd);
 A.p={};for(const k of ['square','pool','edge','road','ridge']){A.p[k]=PL[k]();yield}
 // the column
 A.line=[];for(const c of LINE){A.line.push(AR.vehicle(KIND[c]));yield}A.lead=AR.lead();yield;A.hq=yield*AR.hq(S.scene);yield;
 const T=A.things=new THREE.Group();S.scene.add(T);const D=R.draw,pal=S.pal(0x8a6f4c,0x2a2c33,0x74202a,0xdccfae,{A:0,B:0x8a8f96}),thing=(f,ow=.004,mat=K.thing)=>{const m=K.mesh(S.geo(D(f),pal,ow),mat);T.add(m);return m},own=(f,p,ow,mat=K.clean)=>K.mesh(S.geo(D(f),p,ow),mat,null);
 // ---- people
 const crowe=A.crowe=K.person(R.crowe(),.55);yield;
 // Dravec: the helmet of the line, the Oathguard's armour, a red visor; a short red cape. Polished: no dust at all
 const dr=R.soldier({a:['line','oathguard','oathguard','oathguard','oathguard','oathguard'],c:['Black','Dark red','Bone','Red'],cape:{}});dr.J.tor.remove(dr.cape.g);
 dr.cape=R.sheet(14,7,(u,v,t,w)=>{const d=u*2-1,b=v*v,wd=.205+.075*v,f=Math.sin(u*PI*7)*.016*(.35+v);return [d*wd+.02*Math.sin(t*1.1)*b,.455-v*.60+.05*w*b,-.205-.045*(1-d*d)-.05*v-f-(.05+.10*w)*b-Math.sin(t*2.4-v*3.4+u*2)*.022*b*(.4+w)]},(a,b)=>b===6?0xdccfae:a%3===1?0x9c1c26:0xb3222d);dr.J.tor.add(dr.cape.g);
 A.dravec=K.person(dr,-1);yield;
 const dunn=A.dunn=K.person(R.soldier({...R.CAST.dunn,cape:{}}),.35);dunn.J.tor.remove(dunn.cape.g);yield;const petr=R.soldier({...R.CAST.petrova,cape:{}});{const d=S.hex(0xd9c3a2),tint=(k,a,lo=-9)=>{const g=petr.skin[k].geometry,c=g.attributes.color,u=g.attributes.un,p=g.attributes.position;for(let i=0;i<c.count;i++)if(u.getX(i)<.99&&p.getY(i)>lo-9){const l=.55+1.3*(.3*c.getX(i)+.59*c.getY(i)+.11*c.getZ(i));const f=i-i%3,q=(p.getY(f)+p.getY(f+1)+p.getY(f+2))/3<-.097?S.hex(0x4a382c):d;c.setXYZ(i,c.getX(i)+(q.x*Math.min(1.1,l)-c.getX(i))*a,c.getY(i)+(q.y*Math.min(1.1,l)-c.getY(i))*a,c.getZ(i)+(q.z*Math.min(1.1,l)-c.getZ(i))*a)}};for(const k of ['ftL','ftR'])tint(k,.93)} // her boots: pale with the desert's dust
  const pet=A.petrova=K.person(petr,.35);pet.J.tor.remove(pet.cape.g);yield;
 // the five soldiers of the square: one armour, their rifles held low. The chest carries the rifle, the hands go to it
 {const r=R.sentry(R.CAST.guard),gun=r.J.tor.children[r.J.tor.children.length-1],M4=THREE.Matrix4,z=V(-.70,.68,-.22).normalize(),x=V().crossVectors(V(0,1,0),z).normalize(),at=new M4().makeTranslation(.02,.02,.05).multiply(new M4().makeBasis(x,V().crossVectors(z,x),z).scale(V(.85,.85,.85)).setPosition(-.12,1.12,.335));
  gun.matrix.copy(new M4().makeTranslation(0,-1.04,0).multiply(at));const w=[[.03,-.03,.1],[-.03,-.05,.085]].map((q,i)=>V(...q).applyMatrix4(at.clone().multiply(G.cuHM(G.CUH.rifle,i))).toArray());A.guns=q=>{q.arm('R',w[0],[-1,-.5,-.3],[-.5,0,0]);q.arm('L',w[1],[1,-.5,.05],[-.4,0,0]);return q};
  A.marine=K.person(r,.45);A.guards=[A.marine];for(let i=0;i<4;i++)A.guards.push(K.lite(R,A.marine,i<2?16:11,.45))}yield;A.man=K.person(R.soldier({a:Array(6).fill('line'),c:['Black','Dark red','Bone','Pale blue'],cape:{}}),.85);A.man.J.tor.remove(A.man.cape.g);yield;
 // the line: people at their own size in clothes washed too often, five children between them. Seen from behind or from the side. A card in the left hand, something for the water in the right one.
 // w: how tall against the cast's 1.83 m; H: a child, how tall; hand: whose hand it holds (the one before it here)
 const FOLK1=[{H:1.24,near:1,shirt:0xc9a25a,legs:0x59616b,skin:0x8a5a3c,hair:0x1f1712},
  {w:.97,near:1,shirt:0x7f8f8c,legs:0x6b6052,skin:0x9a6a4a,hair:0x2a201a,long:1,shawl:1,scarf:0xa98d76},{w:1,near:1,shirt:0xb9ab90,legs:0x5b5f63,skin:0x7d5238,hat:'cap',scarf:0x6f6a58,hair:0x17110d},{H:1.08,hand:1,shirt:0xa8674f,legs:0x6a6f76,skin:0x7d5238,hair:0x17110d,bun:1},
  {w:.95,shirt:0x8c93a3,legs:0x54504a,skin:0xb07b55,hair:0x8d8a84,bun:1,scarf:0x8a7f8c},{w:.99,shirt:0x9a8d6e,legs:0x4b5058,skin:0x8a5a3c,hat:'wide',scarf:0xb7a27a,pack:1},{w:.94,shirt:0xb08c86,legs:0x6a5d52,skin:0x94633f,hat:'hood',shawl:1,scarf:0x8f9a94},{H:1.33,hand:1,shirt:0x7c9a94,legs:0x5d574e,skin:0x94633f,hair:0x241a14,pack:1,scarf:0x9c7a5a},
  {w:1,shirt:0xa9a494,legs:0x62594f,skin:0x6f4630,hair:0x17110d,vest:'Q'},{w:.96,shirt:0x93a08a,legs:0x5b5f63,skin:0xb98662,hair:0x5a3a22,long:1,scarf:0xb58a6a},{H:1.02,hand:1,shirt:0xcdbf9a,legs:0x6b7380,skin:0xb98662,hair:0x6a4426},{w:.98,shirt:0x857a72,legs:0x494d52,skin:0x8a5a3c,hat:'cap',scarf:0x7d5a50,coat:1},
  {w:.95,shirt:0xb7a58c,legs:0x5d574e,skin:0x7d5238,hat:'wrap',scarf:0xa2a890},{w:1,shirt:0x7f8a98,legs:0x5a5248,skin:0x94633f,hair:0x1f1712,pack:1,scarf:0x93806a},{H:1.18,hand:1,shirt:0x9c7f9a,legs:0x59616b,skin:0x94633f,hair:0x241a14,long:1},{w:.96,shirt:0xa69a86,legs:0x54504a,skin:0xa8754f,hat:'wide',scarf:0xc2ae86},
  {w:.99,shirt:0x8f8577,legs:0x5b5f63,skin:0x7d5238,hair:0x17110d},{w:.94,shirt:0xb0937a,legs:0x4b5058,skin:0xb07b55,hair:0x9a968e,shawl:1,scarf:0x848b80},{w:.97,leave:1,shirt:0x8a9a9f,legs:0x6b6052,skin:0x8a5a3c,hat:'cap',scarf:0x7b6a5c}];
 const CUPS=S.pal(0,0,0,0,{B:0xa9b1b8}),cupOf=b=>{b.co('B',[0,-.055,0],[0,.060,0],.046,.054,{n:10});b.co('N',[0,.0605,0],[0,.061,0],.047,.047,{n:10,o:0});b.hose('B',[[.050,.040,0],[.085,.030,0],[.082,-.022,0],[.047,-.035,0]],.007,{k:4})},
  cardOf=b=>{b.bx('V',0,-.118,-.030,.120,.080,.006,{o:.8});b.q('T',-.030,-.118,-.0262,.036,.050);b.q('N',.022,-.106,-.0262,.046,.007);b.q('N',.022,-.122,-.0262,.046,.007);b.at([0,-.118,-.0338],[0,PI,0],()=>{b.q('T',0,.025,0,.120,.018)})},
  canOf=b=>{b.hose('N',[[.05,-.17,0],[.04,-.10,0],[-.04,-.10,0],[-.05,-.17,0]],.007,{k:5});b.bx('B',0,-.285,0,.15,.22,.10,{o:.8});b.co('N',[.04,-.175,0],[.04,-.155,0],.018,.018,{n:7})};
 A.kids=[];{let d=0;for(const [i,o] of FOLK1.entries()){const c=i<3?own(cardOf,pal,.004):null,k2=i%3,hold=!o.hand&&i?k2===0?own(cupOf,CUPS,.004):k2===1?own(canOf,S.pal(0,0,0,0,{B:[0x7d8a90,0x9a7f5e,0x6f7f6a][i%4%3]}),.006):null:null;let r;if(o.H)r=K.child(R,o,o.H,null,.10);else{r=K.person(R.civilian(o),.14);r.g.scale.setScalar(o.w)}if(d>2||o.leave)K.slim(r,o.H?8:16);
  if(c)r.J.haL.add(c);if(hold){if(k2===0){hold.position.set(0,-.085,-.052);hold.rotation.y=PI}r.J['ha'+(o.leave?'R':'R')].add(hold)}r.spec=o;if(!o.hand&&!o.leave)r.slot=d++;
  if(!i){r.cup=own(cupOf,CUPS,.004);r.cup.scale.setScalar(.92);S.scene.add(r.cup)}A.kids.push(r);yield}}
 // the way the line takes: from the water back toward us, then to the left and out of the picture. d: metres from the front
 {const C3=new THREE.CatmullRomCurve3([[-.46,3.78],[-.66,4.74],[-1.20,5.62],[-2.15,6.25],[-3.3,6.70],[-6.5,7.6],[-10,8.5],[-14.5,9.7]].map(([x,z])=>V(x,0,z))),L0=C3.getLength(),p=V(),q=V();A.way=d=>{const u=Math.min(1,Math.max(0,d/L0));C3.getPointAt(u,p);C3.getTangentAt(u,q);return [p.x,p.z,Math.atan2(-q.x,-q.z)]}}
 // crews: dark red overalls, black caps
 const crew=R.civilian({shirt:0x6a1f28,legs:0x2e3038,skin:0xa8754f,hat:'cap',scarf:0x23252c,hair:0x1f1712,vest:'Q'}),c0=K.person(crew,.8);A.crew=[c0];for(let i=1;i<9;i++)A.crew.push(K.twin(R,c0,.8));yield;
 A.seats=A.crew.map((_,i)=>thing(b=>{b.bx(i%2?'Q':'P',0,.22,0,.62,.44,.50);b.bx('N',0,.40,0,.64,.05,.52,{o:.5});b.bx('N',0,.06,0,.64,.05,.52,{o:.5})},.008));
 // the loose strap: from the top of the load down to its winch; slack: how far it hangs away. tail: where its free end is
 A.tail=V();A.strap=R.sheet(1,18,(u,v,t,w)=>{const z=(u-.5)*.10,q=v<.72?v/.72:1,top=[-1.15,2.985],win=[-1.345,1.60],e=v<.72?0:(v-.72)/.28;let x=lp(top[0],win[0],q)-.24*w*Math.sin(PI*Math.pow(q,1.15))-.02*w*Math.sin(t*2.2+q*5)*q,y=lp(top[1],win[1],q)-.10*w*Math.sin(PI*q);
  if(e>0){x=lp(win[0],A.tail.x,e)-.05*Math.sin(PI*e)*w;y=lp(win[1],A.tail.y,e);return [x,y,STRAP+z*(1-.3*e)+(A.tail.z-STRAP)*e]}return [x,y,STRAP+z+.05*w*Math.sin(PI*q)*Math.sin(t*1.7)]},(a,b)=>b%6===5?0xa89874:0xdccfae);T.add(A.strap.g);
 // ---- the map, and the two hands that hold it, drawn in its own space: the giver's at its -z end, the taker's at +z
 const fin=(b,Q,r,k)=>{for(let i=0;i<Q.length-1;i++){b.co(k[0],Q[i],Q[i+1],r,r*.95,{n:7,o:.6});if(k[3])R.lame(b,k,Q[i],Q[i+1],r);b.el(k[0],...Q[i+1],r*.96,r*.96,r*.96,{d:1,o:.5})}},
  pinch=(k,pl)=>own(b=>{b.bx(k[0],0,-.014,.172,.086,.032,.088,{o:.8});b.bx(k[1],0,-.0335,.170,.072,.008,.070,{o:.6});b.co(k[0],[0,-.012,.205],[0,-.006,.262],.034,.041,{n:10,o:.8});for(let i=0;i<4;i++){const x=-.033+i*.022;fin(b,[[x,-.018,.134],[x,-.0235,.100],[x,-.0230,.066],[x*.96,-.0215,.040]],.0118,k);b.bx(k[2],x,-.0335,.128,.017,.008,.018,{o:.4})}
   fin(b,[[.038,-.006,.186],[.056,.010,.150],[.046,.0235,.112],[.030,.0225,.076]],.0140,k)},pl,.0032);
 const mp=A.map=new THREE.Group();T.add(mp);mp.add(own(b=>{for(let i=0;i<4;i++)b.bx(i%2?'P':'Q',0,-.0052+i*.0035,.0,.150-(i%2)*.004,.0033,.232-(i%2)*.003,{o:i===3?.8:.3});b.q('T',0,0,0,0,0);b.at([0,.0074,0],[-CUR,0,0],()=>{b.q('T',-.030,.040,0,.070,.090);b.q('V',.035,.050,0,.040,.060);b.q('V',.030,-.050,0,.060,.070);b.st('R',-.060,-.10,.055,.095,.0006,.004,.0004,{o:0});b.q('R',.052,.088,.001,.014,.014)})},S.pal(0xe9e0c8,0xd6cab0,0xc78f63,0x9fb089,{R:0xa02a30,A:0}),.0028));
 A.give=pinch(['S','P','T'],A.dravec.pal);A.give.rotation.y=PI;A.give.scale.x=-1;A.take=pinch(R.CGL,crowe.pal);mp.add(A.give,A.take);A.wG=V(0,-.006,-.262);A.wT=V(0,-.006,.262);
 // ---- in the cab: Dunn's hands on the wheel, Petrova's rag and the blood on her boot
 const L=A.lead;A.fists=[['R',-1],['L',1]].map(([k,s])=>{const g=new THREE.Group(),m=R.ropeHand(dunn,1);m.material=K.clean;if(s>0)m.scale.x=-1;g.add(m);L.wheel.add(g);const a=s>0?.22:PI-.22,p=V(Math.cos(a)*L.R,Math.sin(a)*L.R,0);g.matrixAutoUpdate=false;g.matrix.copy(K.basis(p,V(-Math.sin(a)*s,Math.cos(a)*s,0),V(-Math.cos(a)*.55,-.25,.80)));return [k,g,R.fistW.clone().multiply(V(-s,1,1))]});
 {const r=P.raw(),k=S.rnd(3);for(let i=0;i<11;i++){const a=i*2.4;r.blob(i%4===1?0xb7685c:i%4===3?0xd8ccb4:0xf0e8d6,Math.cos(a)*.040,-.095+Math.sin(a)*.040,-.046+(k()-.5)*.016,.046,.038,.022,k,.5)}for(const [x,y] of [[-.050,-.160],[.030,-.180],[.075,-.110],[-.07,-.09]])r.blob(0xe6dcc6,x,y,-.040,.028,.050,.009,k,.4);A.rag=K.mesh(r.geo(),K.clean,null);A.rag.scale.set(.82,.82,1);A.rag.position.y=-.018;pet.J.haR.add(A.rag)}
 // the blood: dried, dark red, on the outer side of the boot and over its toe. Flat patches with a ragged edge [x, y, z on the boot, size]
 A.blood=[[-.050,-.052,.085,.046],[-.049,-.030,.020,.036],[-.046,-.070,.140,.028],[-.050,-.078,.045,.022],[-.036,-.012,.100,.030],[-.050,.020,-.008,.026],[-.050,-.068,-.030,.018]].map(([x,y,z,r],i)=>{const q=P.raw(),k=S.rnd(i+4),n=11,e=[...Array(n)].map((_,j)=>{const a=j/n*6.283,d=r*1.35*(.62+k()*.62);return [-.0035,Math.sin(a)*d*.82,Math.cos(a)*d]});for(let j=0;j<n;j++){const a=e[j],b=e[(j+1)%n],o=[-.0075,0,0];q.tri(o,a,b,i%3===1?0x6e1a17:0x5a1012);q.tri(o,b,a,i%3===1?0x6e1a17:0x5a1012)}const m=K.mesh(q.geo(),K.clean,null);m.position.set(x,y,z);pet.J.ftR.add(m);return m});
 // dust: low round the wheels of the standing column, behind the moving one
 A.dust=P.dust(54);S.scene.add(A.dust.g);A.haze=K.haze(P,34);S.scene.add(A.haze.g);
 // ---- on the crest: Crowe's field glasses, Petrova's rifle with its scope, and what lies over their backs
 const pd=S.pal(0x2c2e35,0x3b3d45,0x74202a,0xdccfae,{A:0,N:0x17181c,M:0x8a8f96,S:0x8a5a34,B:0x9fc4d6}),sol=(f,ow,pl=pd)=>{const m=K.mesh(S.geo(D(f),pl,ow),K.thing);S.scene.add(m);m.visible=false;return m};
 A.bino=sol(b=>{for(const s of [1,-1]){b.co('P',[s*.040,0,.010],[s*.040,0,.090],.026,.030,{n:12});b.co('P',[s*.046,0,.090],[s*.046,0,.180],.036,.041,{n:12});b.co('N',[s*.040,0,-.010],[s*.040,0,.012],.023,.026,{n:12,o:.5});b.co('T',[s*.046,0,.166],[s*.046,0,.172],.0415,.0415,{n:12,o:0});b.co('B',[s*.046,0,.1805],[s*.046,0,.182],.034,.034,{n:12,o:0})}b.bx('Q',0,.004,.060,.070,.022,.050,{o:.6});b.co('M',[0,.020,.030],[0,.020,.075],.011,.011,{n:8,o:.5})},.0045);
 // (its grip at 0, 0, 0; the barrel ahead, +z)
 A.long=sol(b=>{b.bx('P',0,.045,.05,.050,.075,.42);b.bx('S',0,.006,-.215,.042,.070,.19,{t:[1,1]});b.bx('S',0,-.022,-.285,.042,.100,.045);b.bx('S',0,.020,.36,.052,.050,.30);b.bx('Q',0,-.050,.000,.034,.100,.044,{r:[.22,0,0],o:.7});b.bx('N',0,-.035,.115,.032,.100,.060,{o:.7});b.co('N',[0,.052,.28],[0,.052,.93],.016,.013,{n:8});b.co('P',[0,.052,.93],[0,.052,1.02],.022,.022,{n:8});
   b.co('P',[0,.132,-.10],[0,.132,.20],.021,.021,{n:10});b.co('P',[0,.132,.20],[0,.132,.28],.021,.033,{n:10});b.co('N',[0,.132,-.15],[0,.132,-.10],.027,.022,{n:10});b.co('B',[0,.132,.2805],[0,.132,.282],.027,.027,{n:10,o:0});for(const z of [-.04,.14])b.bx('Q',0,.100,z,.024,.05,.03,{o:.5});for(const s of [1,-1])b.co('Q',[s*.012,.030,.48],[s*.115,-.245,.535],.010,.009,{n:6,o:.6})},.0055);
 // the cloth on a lying back: it follows the body and falls to the rock on both sides. len: how far down the legs, top(v): the height of the back; in the body's own place
 const drape=(w0,w1,z0,z1,top,hem,col,o={})=>{const c=R.sheet(14,10,(u,v,t,w,a,b)=>{const d=u*2-1,e=Math.abs(d),l=v*(1-hem[a%hem.length]*(o.rag||1)),z=lp(z0,z1,l),hw=lp(w0,w1,v)*(1+.06*Math.sin(v*5+2)),h=top(z),fall=Math.pow(e,3.2),y=h*(1-fall)+.018*fall+.010*Math.sin(u*19+v*3)*(1-e)*v+.020*w*Math.max(0,Math.sin(t*2.1-v*5+u*3))*v*(.25+.75*(v>.6?1:v/.6));return [d*hw+(o.skew||0)*v,Math.max(.016,y),z]},col);S.scene.add(c.g);c.g.visible=false;return c};
 const back=(a,b,c)=>z=>z>0?lp(a,b,Math.min(1,z/.40)):lp(a,c,Math.min(1,-z/.55));
 A.lieC=drape(.36,.50,.40,-.72,back(.42,.55,.33),[.02,.13,.05,.22,.09,.30,.04,.12,.0,.17,.38,.10,.03,.20,.08],(a,b,i)=>a%6===4&&b>1?0x2b2c34:a%5===1&&b>4?0x202127:0x1b1c22,{skew:.06});
 A.lieP=drape(.33,.44,.38,-.60,back(.40,.52,.31),[.02,.05,.0,.07,.03,.09,.02,.05],(a,b)=>b>7&&a%3?0x6a5138:a%5===2?0x86683f:0x7a5e3c,{skew:-.04,rag:.7});
 // what the glasses look like from inside
 A.view=K.glasses();
 // ---- the farm's fighters: grown and half-grown, in work clothes, every one with a hunting rifle of another kind. Two draws for all of them
 const PR=A.p.ridge,Y=PR.Y,FC=[{shirt:0x8a8f6a,legs:0x4a4038,hat:'wide',scarf:0xc2a878},{shirt:0xb5683f,legs:0x3c3a38,scarf:0xd8c38a,hair:0x1f1712},{shirt:0xd0c4a6,legs:0x4a5568,hat:'cap',scarf:0x7a3a2a},{shirt:0x6d7f93,legs:0x5a4a3a,hat:'wrap',scarf:0xd6cab0},{shirt:0xa8574a,legs:0x4a4a52,hair:0x5a3a22,long:1,scarf:0x3c4450},{shirt:0x7c8a5a,legs:0x6b5a48,vest:'Q',hair:0x17110d},{shirt:0xc9a25a,legs:0x3f4a5a,hat:'wide',scarf:0x8a5a3a,coat:1}],
  gunG=S.geo(D(b=>{b.bx('S',0,-.01,-.20,.045,.11,.30,{r:[.10,0,0]});b.bx('S',0,.03,.18,.05,.06,.50);b.co('N',[0,.055,.05],[0,.055,.92],.020,.016,{n:5});b.bx('N',0,.045,.03,.05,.06,.18)}),pd,.008);
 const rigs=lo=>FC.map((o,i)=>{const r=R.civilian({skin:[0xa8754f,0x8a5a3c,0xc08a63,0x7d5238][i%4],...o,ow:.014,...(lo?{low:1,ow:.0001}:{})}),g=S.mesh(gunG);g.matrixAutoUpdate=false;r.J.tor.add(g);r.skin.gun=g;r.gun=(x,y,z,rx,ry,rz)=>{g.matrix.compose(V(x,y-1.04,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(1,1,1))};for(const _ of r.measure());if(!lo)for(const k in r.skin){const m=r.skin[k];m.geometry=K.slimGeo(m.geometry,12)}return r}),FH=rigs(0);yield;const FL=rigs(1);yield;
 const g3=(k,w)=>w?k:-k,feet=(r,a=.17)=>{for(const [k,s] of [['L',1],['R',-1]])r.foot(k,[s*a,.12,s*.05],[s*.12,0,1],0,s*.2)},
  PZ={aim:(r,w)=>{r.hips(0,-.09,0,[0,.35,0]);feet(r,.22);r.back(.16,-.05+.05*w,0);r.head(.06,-.28-.06*w,-.06);r.gun(-.14,1.36,.34,.06-.03*w,0,0);r.arm('R',[-.15,1.32,.28],[-1,-.5,-.1]);r.arm('L',[-.09,1.33,.60],[.5,-1,0])},
   low:(r,w)=>{r.hips(.01*g3(1,w),-.02,0,[0,0,.02]);feet(r);r.back(.04,.06*g3(1,w),0);r.head(.06,.30*g3(1,w),0);r.gun(-.10,1.14,.28,.55,1.05,0);r.arm('R',[-.15,1.13,.25],[-1,-.5,-.5]);r.arm('L',[.22,1.02,.36],[1,-.6,0])},
   rest:(r,w)=>{r.hips(.02*g3(1,w),-.015,0,[0,0,.03]);feet(r);r.back(.03,.08*g3(1,w),0);r.head(.04,-.35*g3(1,w),0);r.gun(-.40,.62,.14,-1.50,0,0);r.arm('R',[-.40,1.10,.14],[-1,-.3,-.6]);r.arm('L',[.34,.95,.05],[.6,-.2,-1])},
   sling:(r,w)=>{r.hips(.02*g3(1,w),-.015,0,[0,0,-.03]);feet(r);r.back(.05,.05*w,0);r.head(.08,.25*g3(1,w),0);r.gun(.06,1.22,-.20,-1.15,-.30,0);r.arm('R',[-.28,1.14+.05*w,.26],[-1,-.5,-.2]);r.arm('L',[.26,1.12-.04*w,.27],[1,-.5,-.2])},
   weld:(r,w)=>{r.hips(0,-.34,0,[.10,0,0]);r.foot('L',[.20,.12,.22],[.3,.2,1],0,.15);r.foot('R',[-.20,.12,-.20],[-.3,0,1],.3,-.15);r.back(.42,0,0);r.head(.14,0,0);r.gun(.02,1.22,-.19,-1.3,.3,0);r.arm('R',[-.06,1.16+.02*w,.46],[-1,-.5,-.2]);r.arm('L',[.16,1.20,.42],[1,-.5,-.2])}},
  fi=S.rnd(41),one=(i,p,x,z,yaw,y=0)=>[i%7,PZ[p],[x,Y+y,z,yaw,.96+.05*((i*3)%4)/3],[1e5,.35+fi()*.45,fi()*6.28,0]];
 // (they look over their walls toward the ridge, -z)
 const WALL7=[[24.1,111.8],[23.0,111.6],[21.6,111.3],[20.7,111.2],[19.0,112.3],[17.9,112.3],[16.5,112.2],[14.1,110.8],[13.0,110.7],[11.8,110.8],[9.6,112.0],[8.0,112.1],[6.7,111.9],[4.9,111.6],[3.6,111.9],[2.3,112.4]],
  YARD7=[[19.8,116.0,2.6,'rest'],[20.6,116.9,-1.8,'sling'],[12.6,115.6,.5,'sling'],[12.2,116.8,1.9,'rest'],[8.3,117.6,-2.6,'low'],[6.2,120.3,2.9,'sling'],[3.0,118.1,.4,'sling'],[3.9,120.3,PI,'rest'],[.9,116.0,2.1,'low'],[10.6,125.6,-.5,'sling'],[18.9,124.8,1.2,'rest'],[-5.4,117.9,-2.4,'sling'],[-7.9,116.6,1.6,'rest'],[-6.6,115.3,.2,'sling'],[14.6,127.6,2.2,'low'],[-14.2,120.6,-.9,'sling'],[28.5,118.9,1.3,'sling'],[36.0,110.9,3.0,'low'],[34.2,121.9,-2,'sling'],[40.9,110.8,2.4,'sling'],[1.5,145.3,1.5,'low'],[-12,145.0,-1.5,'sling'],[10,145.6,1.4,'rest'],[-19,136.9,.6,'sling'],[17.5,137.5,-.8,'low']];
 const L7=WALL7.map(([x,z],i)=>one(i,i%4===2?'low':i%7===5?'rest':'aim',x,z,PI+(fi()-.5)*.35));for(const [i,[x,z,yaw,p]] of YARD7.entries())L7.push(one(i*3+1,p,x,z,yaw));PR.W3.forEach(([x,z],i)=>L7.push(one(i+2,'low',x,z,PI+.3*(i-1),3.57+i*.3)));
 // two weld plates onto a tractor
 {const a=2.35,at2=(u,v)=>[15.6+1.25*(u*Math.cos(a)+v*Math.sin(a)),117.6+1.25*(-u*Math.sin(a)+v*Math.cos(a))],w1=at2(1.42,.95),w2=at2(.25,2.58);L7.push(one(1,'weld',w1[0],w1[1],a-CUR),one(5,'weld',w2[0],w2[1],a+PI));A.arcs=[at2(.92,.75),at2(.15,2.10)].map(([x,z],i)=>V(x,Y+1.30-.12*i,z))}
 yield;// (close ones for the field glasses, where these pass; simple ones from the crest and for all the others)
 {const nr=q=>q[2][2]<121.5&&q[2][0]<27&&q[2][0]>-9&&q[2][1]===Y,L=(f,F2)=>L7.filter(f).map(q=>[F2[q[0]],...q.slice(1)]);A.hi=K.crowdAt(yield*R.crowd(L(nr,FH)),Y);yield;A.lo=K.crowdAt(yield*R.crowd(L(nr,FL)),Y);yield;PR.far.add(A.hi,A.lo,A.rest=K.crowdAt(yield*R.crowd(L(q=>!nr(q),FL)),Y));A.gunG=gunG;A.FC=FC;A.WALL7=WALL7}yield;A.spark=P.paint(160,{order:4});PR.far.add(A.spark.g);
 // ---- the people who leave: a woman with a bag and her small child, an old man with a handcart, a man with a girl on his shoulders, others before and behind them. [clothes, where on the road at the start of the field glasses, pace, beside the road's middle]
 const WK=[['mum',{shirt:0x8f5a4a,legs:0x4a4650,hat:'hood',shawl:1,scarf:0xc9a35a},-3.65,.85,0],['kid',{H:1.06,shirt:0xd8a23a,legs:0x4a5568,hair:0x1f1712},-3.50,.85,0],['old',{w:.95,shirt:0xe6ddc9,legs:0x5a4a3a,hat:'wide',scarf:0x8a7a5a},-1.0,.66,-.1],['dad',{shirt:0x4f7f9a,legs:0x4a4038,hair:0x17110d,scarf:0xd6cab0},-5.7,.79,.2],['girl',{H:1.02,shirt:0xe08a6a,legs:0x6b5a48,hair:0x2a1a12,bun:1},0,0,0],
  ['a',{shirt:0x7c8a5a,legs:0x3c3a38,pack:1,hat:'cap',scarf:0x8a5a3a},-10.2,.9,-.5],['b',{w:.95,shirt:0xb07a8a,legs:0x59483c,shawl:1,scarf:0xe0d4b8,hair:0x8d8a84,bun:1},-11.3,.9,.4],['c',{shirt:0xc9c06a,legs:0x4a5568,pack:1,scarf:0x7a3a2a,hair:0x2a201a},-16.5,.95,.1],['d',{H:1.30,shirt:0x6d7fa3,legs:0x5a4a3a,pack:1,scarf:0x9a4a32},-17.4,.95,-.5],['e',{w:.97,shirt:0xa8483a,legs:0x3c3a38,hat:'wide',scarf:0xd0c4a6},-25,.9,.2],['f',{shirt:0xd0c4a6,legs:0x4a4650,hat:'hood',shawl:1,scarf:0x6f8a5a},1.2,.5,.3]];
 const bagA=own(b=>{b.bx('B',0,-.34,0,.20,.30,.42,{o:.8});b.hose('S',[[0,-.19,-.10],[0,-.10,-.06],[0,-.10,.06],[0,-.19,.10]],.012,{k:5});b.bx('S',0,-.20,0,.205,.05,.425,{o:.5})},S.pal(0,0,0,0,{B:0x8a5a3c,S:0x4a3626}),.014),bundle=own(b=>{b.el('T',0,-.30,0,.17,.19,.17,{d:1});b.co('T',[0,-.14,0],[0,-.08,0],.05,.03,{n:6})},S.pal(0,0,0xc9b58e,0),.014);
 A.folk={};for(const [i,[n,o,x,sp,dz]] of WK.entries()){const q={skin:[0xa8754f,0x8a5a3c,0x94633f][i%3],ow:.014,...o},r=o.H?K.child(R,q,o.H,null,0):K.person(R.civilian(q),0);if(!o.H)r.g.scale.setScalar(o.w||1);r.shadow.material.uniforms.uPl={value:new THREE.Vector4(0,1,0,Y)};if(n==='mum')r.J.haL.add(bagA);if(n==='b'||n==='f')r.J.haL.add(n==='b'?bundle:bundle.clone());Object.assign(r,{x0:x,sp,dz,nm:n});A.folk[n]=r;r.gs=[9,16].map(c=>K.slimGeo(r.body.geometry,c));if(i%3===2)yield}
 A.cart=K.mesh(PR.cart,K.thing,PR.sh);S.scene.add(A.cart);
 A.set={};K.sync()},
at(S,a){const A=S.A,{K,R,crowe,dravec,dunn,petrova:pet,lead,line,p,marine,man}=A,{U,THREE,V}=S,{u,v,n,t}=a,name=a.name,on=x=>a.last<x&&u>=x,step=(f,k='step',g=.5)=>{if(a.last<u&&f(u)>f(a.last))S.snd.hit(k,g)};K.sound();if(A.back2)A.back2();
 const PLC={square:'square',machines:'pool',dravec:'pool',rolling:'pool',edge:'edge',cab:'road',ridge:'ridge'}[name];for(const k in p)p[k].g.visible=k===PLC;A.gnd.visible=PLC!=='ridge';U.uSet.value={square:10,pool:11,edge:12,road:13,ridge:14}[PLC];U.uIn.value=0;U.uShd.value.set(.46,.47,.56);U.uRoll.value=0;
 for(const r of K.people){r.g.visible=false;r.hide.haL=r.hide.haR=0}A.kids[0].cup.visible=false;for(const s of A.seats)s.visible=false;A.map.visible=A.strap.g.visible=A.dust.g.visible=A.haze.g.visible=false;
 const cam=S.cam.position,sun={square:[-.62,.40,.68],machines:[-.66,.40,-.42],dravec:[-.70,.42,.34],rolling:[-.66,.42,.40],edge:[-.60,.46,-.45],cab:[.66,.50,.42],ridge:[-.72,.50,-.36]}[name];S.sun(...sun);
 // the column: where it is, whether the lead is the truck that can be looked into
 const open=name==='dravec'||name==='rolling'||name==='cab'||name==='ridge';let d=0,idle=1;if(name==='rolling')d=u<ROLL?0:.55*(u-ROLL)**2;else if(name==='edge')d=EDGE*u-9;else if(name==='cab')d=DRIVE*u;else if(name==='ridge')d=u<STOP7?-.5*2.0*(STOP7-u)**2:0;
 U.uRoll.value=d;const has=PLC!=='square';line.forEach((w,i)=>{w.g.visible=has&&(name!=='cab'||i>0&&i<3)&&!(open&&i===0);if(!w.g.visible)return;if(name==='ridge'){w.g.visible=a.n===0;if(a.n)return;w.g.position.set(26+zOf(i)+d,LOW,-26);w.g.rotation.y=CUR}else{w.g.position.set(0,0,zOf(i)+d);w.g.rotation.y=0}w.fit(w.g.position.distanceTo(cam));if(w.step)w.step(d+(i%5)*0,t+i,i%2);else w.bob(t+i*1.7,d?1.6:1)});
 {const q=A.hq,r=name==='ridge';q.g.visible=has&&name!=='cab'&&(!r||n===0);if(q.g.visible){q.grime(.5);q.pose();q.drive(d);if(r)q.g.position.set(26+HQZ+d,LOW,-26);else q.g.position.set(PLC==='pool'?HQX:0,0,HQZ+d);q.g.rotation.set(0,r?CUR:0,0);q.bob(t,d?1.6:1)}}
 lead.g.visible=has&&open;lead.seats.visible=lead.wheel.visible=true;if(lead.g.visible){if(name==='ridge'){lead.g.visible=n===0;lead.g.position.set(26+d,LOW,-26);lead.g.rotation.y=CUR}else{lead.g.position.set(0,0,d);lead.g.rotation.y=0}lead.back.visible=!(name==='cab'&&n===1);lead.bob(t,d?1.5:1);lead.wheel.rotation.z=name==='cab'?.05*Math.sin(u*1.3)+.03*Math.sin(u*2.9):0;lead.door(0)}
 for(const f of A.fists)f[1].visible=name==='cab';
 const breathe=(r,f=0,k=1)=>{const q=Math.sin(t*1.5+f);r.back(.02+.012*q*k,0,0);return q},stand=(r,x,z,yaw,o={})=>{K.put(r,x,0,z,yaw);r.stand();breathe(r,x+z);r.back(o.tip||.015+.010*Math.sin(t*1.5+x),o.turn||0,0);r.head(o.nod||0,o.look||0,0);return r};
 const capes=(w)=>{crowe.cape.g.visible=crowe.tail.g.visible=true;crowe.cape.set(t,w);crowe.tail.set(t,w)};
 // in the cab everybody rides with the truck; outside they stand in the world
 const ride=(r,on2)=>{const q=on2?lead.in2:S.scene;if(r.g.parent!==q)q.add(r.g)};for(const r of [crowe,dunn,pet])ride(r,name==='cab'||r===crowe&&name==='rolling'&&u>1.35||r===dunn&&open&&name!=='ridge');
 const seatDunn=()=>{K.put(dunn,.55,1.12,1.36,0);K.sit(dunn,.475,.46,{arms:0,lean:.04,look:0});lead.g.updateMatrixWorld(true);for(const [k,g,w] of A.fists){g.visible=true;K.hold(dunn,k,g,w,[k==='L'?.7:-.7,-1,-.1])}};
 const seatCrowe=(o={})=>{crowe.cape.g.visible=crowe.tail.g.visible=false;K.put(crowe,-.55,1.12,1.36,0);K.sit(crowe,.475,.47,{lean:.02,arms:0,...o});for(const [k,q] of [['L',1],['R',-1]])crowe.arm(k,[q*.225,.695,.33],[q,-.2,-.5],[-.45,0,0],{body:1});return crowe};
 if(lead.g.visible&&name!=='cab'&&name!=='ridge')seatDunn();
 // ---- 1. the square
 if(name==='square'){const kid=A.kids,w=u-Q2,ug=n?u-.8:u,hold=(r,x,y,z,yaw,o={})=>{K.put(r,x,y,z,yaw);r.stand();r.back(.03+.01*Math.sin(t*1.4+x),o.turn||0,0);r.head(o.nod||.04,o.look||0,0);return A.guns(r)};
  hold(marine,1.02,0,3.15,-1.38,{nod:.10+.34*sm(1.0,1.7,w)-.34*sm(4.4,5.2,w)+.17*(sm(2.25,2.5,w)-sm(2.5,2.85,w)),look:.10+.25*sm(3.6,4.4,w)});
  hold(A.guards[1],-4.15,.75,-7.6,.10,{look:-.18+.10*Math.sin(t*.4)});hold(A.guards[2],3.75,.75,-7.6,-.16,{look:.10*Math.sin(t*.33+2)});
  // two along the line: one walks up it, one stands and looks over it
  {const r=A.guards[3],d=.92*ug+.3;K.put(r,-7.9+d*.985,0,10.15-d*.17,CUR+.17);r.walk(d,{step:.66,arms:0});r.head(.06,-.28,0);A.guns(r)}hold(A.guards[4],-4.5,0,5.35,.30,{look:.45*Math.sin(t*.35-.6),nod:.08});
  // the first one: shows the card, gets the nod, steps up to the water, fills the cup. Then the line moves up, one after another
  const SPOT=[[-.46,3.78],[-.44,2.99]],go=sm(3.2,4.2,w),sway=(r,i)=>{r.hips(.018*Math.sin(t*.8+i*2),-.012,0,[0,0,.02*Math.sin(t*.8+i*2)]);for(const [k,s] of [['L',1],['R',-1]])r.foot(k,[s*.15,.12,.02],[s*.12,0,1],0,s*.16)};let cupAt=null,lead1=null;
  kid.forEach((r,i)=>{const o=r.spec,sc=o.H?r.kid.l:r.g.scale.x;let x,z,yaw,card=0,reach=0,wd=0,wk=false,ste=.60;
   if(i===0){x=lp(SPOT[0][0],SPOT[1][0],go);z=lp(SPOT[0][1],SPOT[1][1],go);card=sm(.35,1.05,w)*(1-sm(2.8,3.3,w));reach=sm(4.2,4.9,w);yaw=PI-.95*card-.12*reach;wd=.80*go;wk=go>0&&go<1}
   else if(o.leave){x=2.5+.80*u;z=3.7+.12*u;yaw=1.42;wd=.80*u;wk=true}
   else if(o.hand){const a=lead1;if(n&&a.r.slot>5)return;x=a.x-Math.cos(a.yaw)*.61*a.sc;z=a.z+Math.sin(a.yaw)*.61*a.sc;yaw=a.yaw+.06*Math.sin(t*.5+i);wd=a.wd;wk=a.wk;ste=.60}
   else{if(n&&r.slot>6)return;const s=5.0+.5*(r.slot-1),e=.86*sm(s,s+1.1,w),q=A.way(r.slot*.98-e);[x,z,yaw]=q;wd=e;wk=w>s&&w<s+1.1;yaw+=.06*Math.sin(i*4+t*.3);if(i===1){card=sm(6.2,6.9,w);yaw=lp(yaw,PI-.85,card);x=lp(x,-.50,e/.86)}}
   K.put(r,x,0,z,yaw);if(!o.hand)lead1={x,z,yaw,sc:r.g.scale.x,wd,wk,r};
   if(wk)r.walk(wd/sc,{step:ste,arms:o.H||i<3?.2:.45});else{r.stand();sway(r,i);r.back(.03+.14*reach,0,0);r.head(i?.05:-.16*card+.30*reach,i?.30*Math.sin(t*.45+i*1.9):-.30*card,0);
    if(!o.H)for(const [k,s] of [['L',1],['R',-1]])r.arm(k,[s*.40,.93,.05],[s*.5,-.2,-1],[0,0,0],{body:1})}
   if(r.fin)r.fin();
   // the card up, the arm straight out toward the soldier; the cup at the side, or under the water
   if(i===0){r.g.updateMatrixWorld(true);const down=K.handOf(r,'L',0),up=V(x+.25,1.02,z-.19);r.arm('L',[.40,.95,.06],[.6,-.3,-1]);const a=K.handOf(r,'L',0);K.reach(r,'L',a.lerp(up,card),[.6,-.9,-.1],[-.5*card,0,0]);r.arm('R',[-.40,.97,.10],[-.6,-.3,-1]);const b=K.handOf(r,'R',0);K.reach(r,'R',b.lerp(V(-.07,.79,2.56),reach),[-.8,-.7,-.3]);
    r.g.updateMatrixWorld(true);r.cup.visible=true;const c=V(0,-.055,-.046).applyMatrix4(r.J.haR.matrixWorld);r.cup.position.copy(c);r.cup.rotation.y=yaw+PI;if(reach>.97)cupAt=[c.x,c.y+.02]}
   else if(i===1&&card>0){const a=K.handOf(r,'L',0);K.reach(r,'L',a.lerp(V(x+.36,1.20,z-.20),card),[.6,-.8,-.2],[-.9*card,0,0])}
   // hand in hand: the child's reaches up, the other one's comes down to it
   if(o.hand){const a=lead1.r,f=V(Math.sin(yaw),0,Math.cos(yaw)),s=V(Math.cos(yaw),0,-Math.sin(yaw)),sh=V(x,0,z).addScaledVector(s,.235).addScaledVector(f,.07+.02*Math.sin(t*1.1+i));const y=.58*o.H+.03;K.reach(r,'L',sh.clone().setY(y-.03),[.5,-1,.1]);r.arm('R',[-.53,.98,.06],[-.8,-.2,-.8]);const h=K.handOf(r,'L',-.05);K.reach(a,'R',h.clone().add(V(0,.075,0)).addScaledVector(s,.045),[-.7,-.3,-.7],[0,0,0],{free:1})}});
  p.square.water(t,cupAt);if(on(.9))S.snd.hit('chime');if(on(1.85))S.snd.hit('say1');if(on(14.38))S.snd.hit('say2');if(on(Q2+4.95))S.snd.hit('drip',1.2);if(on(Q2+5.3))S.snd.hit('drip',1);step(q=>q<Q2+3.2?0:Math.floor((Math.min(q,Q2+4.2)-Q2-3.2)/.34),'soft',.5);step(q=>q<Q2?Math.floor(q/.5):0,'soft',.18);step(q=>Math.floor((.92*(n?q-.8:q)+.3)/.66),'step',.16)}
 // ---- 2. the machines
 if(name==='machines'){const crew=A.crew;let cz,walkD;const c=n===2?u-11.6:0;
  if(n<2){cz=Z2[n]+PACE*(u-(n?6:0));K.put(crowe,WX,0,cz,0);crowe.walk(cz+300,{step:.70});if(n)step(q=>Math.floor((Z2[1]+PACE*(q-6)+300)/.70+.02),'step',.55);else step(q=>Math.floor((Z2[0]+PACE*q+300)/.70+.02),'step',.22);capes(.45)}
  // crews: sit on their crates, stand up as he comes near
  crew.forEach((r,i)=>{const s=A.seats[i],z=(n===0?Z2[0]+1:n===1?Z2[1]-1.6:STRAP+6.5)+(n===1?CREW:[1.2,3.3,6.1,8.3,11.6,13.9,17.5,19.8,24])[i]*(n===0?1.5:1),x=-2.08-(i%2)*.10-(n===1?.36:0);if(n===2&&i>2)return;s.visible=true;s.position.set(x+.16,0,z);s.rotation.y=CUR+.1*(i%3-1);const up=n===2?1:sm(5.2,3.1,0)+0||sm(-4.3,-2.5,-(z-cz))*1,k=n===2?0:sm(4.3,2.5,z-cz>0?z-cz:0)||0,q=n===2?1:1-sm(2.4,4.2,z-cz);
   K.put(r,lp(x+.10,x-.30,q),0,z,-CUR);K.blend(r,()=>{K.sit(r,.50,.42,{lean:.34+.05*Math.sin(t*.7+i*2),nod:.12,look:.5*Math.sin(t*.4+i*2.2)});return r},()=>{r.stand();r.back(-.03,0,0);r.head(-.05,K.lp(0,.55*Math.max(-1,Math.min(1,(z-(cz==null?z:cz))/3)),1),0);for(const [e,s2] of [['L',1],['R',-1]])r.arm(e,[s2*.40,.93,.03],[s2*.4,0,-1]);return r},q);if(n===1&&i>0)for(const [x2,g] of [[.25,.5]])if(a.last<u&&a.last>6){const zo=Z2[1]+PACE*(a.last-6),q2=1-sm(2.4,4.2,z-zo);if(q2<x2&&q>=x2)S.snd.hit('cloth',1.2);if(q2<.9&&q>=.9)S.snd.hit('step',g)}});
  A.strap.g.visible=true;const slack=n===2?1-sm(3.15+XT,3.75+XT,c):1,W=V(-1.345,1.60,STRAP);A.tail.set(-1.40,1.02+.03*Math.sin(t*1.9),STRAP+.05*Math.sin(t*1.4));
  if(n===2){// he stops, looks; a soldier hurries in and pulls; he walks on
   const X=[-3.45,STRAP+1.0],wk=PACE*Math.min(c,1.0),on2=4.75+XT,zz=c<1.0?X[1]-PACE*(1.0-c):X[1];if(c<1.0){K.put(crowe,lp(WX,X[0],sm(0,1,c)),0,zz,.18*Math.sin(c*PI));crowe.walk(wk+.35,{step:.70})}
   else if(c<on2){const y=sm(1.0,1.6,c)*(1-sm(on2-.5,on2,c));stand(crowe,X[0],zz,y*2.0,{look:.22*y-.25*sm(2.1,2.6,c)*(1-sm(3.0+XT,3.3+XT,c)),nod:-.06*y})}else{const e=c-on2,dd=.5*1.5*Math.min(e,.9)**2+1.35*Math.max(0,e-.9);K.put(crowe,X[0]-.3*sm(0,1.5,e),0,zz+dd,0);crowe.walk(dd,{step:.70})}
   capes(.40);step(q=>{const c2=q-11.6;return c2<1?Math.floor((1.35*c2+.35)/.70+.02):c2>on2?3+Math.floor(c2-on2)*2:2},'step',.55);
   const HX=-2.02,HZ=STRAP+.30,dd=ran(c),yw=-CUR-CUR*sm(GO-.25,GO+.25,c),h=c-XT;{if(c<GO)stand(man,-2.45,HZ+RUN,yw,{look:-.25-.45*sm(.9,1.3,c)*(1-sm(GO-.25,GO,c))});else if(c<GO+LAST){K.put(man,lp(-2.45,HX,sm(.45,1,dd/RUN)),0,HZ+RUN-dd,yw);const w=sm(0,.35,c-GO)*sm(0,.3,GO+LAST-c);man.walk(dd,{step:.55+.5*w,lean:.16*w,lift:.05*w})}else{const r=man,g=sm(2.80,3.10,h),pu=sm(3.15,3.75,h),out=sm(4.1,4.6,h);K.put(r,HX,0,HZ,lp(PI,PI*.5+.28,sm(2.75,3.02,h)));r.stand();r.hips(0,-.05*pu*(1-out),0,[0,0,0]);for(const [k,s] of [['L',1],['R',-1]])r.foot(k,[s*.17,.12,k==='L'?.14:-.12],[s*.12,0,1],0,s*.2);r.back(.10*g-.06*pu+.0,0,0);r.head(.12*g*(1-out),.5*out,0);
      const gy=K.lp(1.34,.98,pu),gp=V(-1.46,gy,STRAP+.02),wr=K.toBody(r,V(gp.x-.06,gp.y+.075,gp.z+.02));const go=g*(1-out);if(go>0){A.tail.lerp(V(gp.x,gp.y-.02,gp.z),go>.9?1:go);r.arm('R',K.l3([-.43,.93,.02],[wr.x,wr.y,wr.z],go),[-.7,-.4,-.5],[0,0,0],{body:1});const w2=K.toBody(r,V(-1.30,K.lp(1.95,1.80,pu),STRAP+.16));r.arm('L',K.l3([.43,.93,.02],[w2.x,w2.y,w2.z],go),[.7,-.5,-.3],[0,0,0],{body:1})}}}
   step(q=>Math.floor(ran(q-11.6)/1.05),'step',.5);if(on(11.6+3.12+XT))S.snd.hit('pull')}
  A.strap.set(t,slack);A.haze.g.visible=true;A.haze.set(t,n===0?-232:n===1?Z2[1]-2:STRAP-4,n===0?120:50)}
 // ---- 3. Dravec
 if(name==='dravec'){const yc=Math.atan2(AX[0],AX[2]),arr=sm(0,1.05,u),back=(1-arr)*1.15,C0=at3(-HALF-back*.72,-back*.0,0),D0=at3(HALF,0,0);
  if(u<1.05){K.put(crowe,C0[0],0,C0[2],yc);crowe.walk(2.1-back*.72,{step:.66,arms:.6})}else stand(crowe,C0[0],C0[2],yc,{nod:.02+.05*(sm(10.0,10.3,u)-sm(11.0,11.6,u))+.30*(sm(15.4,16.0,u)-sm(16.8,17.3,u)),look:.10*Math.sin(u*.5)-.22*(sm(6.9,7.6,u)-sm(9.6,10.1,u))*0});capes(.5);step(q=>q<1.05?Math.floor((2.1-(1-sm(0,1.05,q))*.83)/.66+.02):9*0+3,'step',.5);
  // he speaks with small, exact movements; the map waits in his left hand
  const say=(x,y)=>sm(x,x+.25,u)-sm(y-.25,y,u),sp=say(1.1,4.9)+say(7.1,9.7)+say(11.6,13.6)+say(17,18.8);stand(dravec,D0[0],D0[2],yc+PI,{tip:-.035,nod:-.02+sp*.035*Math.sin(u*5.2)-.10*(say(11.6,13.2)),look:.16*say(3.2,4.9)*1+.10*say(8.2,9.6)});dravec.cape.set(t,.30);
  dravec.arm('R',[-.40,.93,.04],[-.5,-.1,-1]);
  // the map: down at his side; held out; taken; looked at
  const mp=A.map,f=V(-AX[0],0,-AX[2]),up=V(0,1,0),lt=V().crossVectors(up,f);mp.visible=true;dravec.g.updateMatrixWorld(true);const wristDown=V(.43,.925,.05).applyMatrix4(dravec.g.matrixWorld),low=K.basis(wristDown.clone().add(V(0,-.255,0)),V(SIDE[0],0,SIDE[2]),V(0,-1,0).addScaledVector(f,.06)),offer=K.basis(V(...at3(-.10,-.30,1.17)),up.clone().addScaledVector(f,.12),f.clone()),kept=K.basis(V(...at3(-.16,-.34,1.12)),up.clone().addScaledVector(f,-.45),f.clone().addScaledVector(up,-.30));
  const ho=u-13.8,k1=sm(.25,1.05,ho),k2=sm(1.75,2.35,ho),pa=V(),qa=new THREE.Quaternion(),sa=V(),pb=V(),qb=new THREE.Quaternion();const mix=(A1,B1,k)=>{A1.decompose(pa,qa,sa);B1.decompose(pb,qb,sa);mp.position.copy(pa).lerp(pb,k);mp.quaternion.copy(qa).slerp(qb,k)};if(k1<1){mix(low,offer,k1);mp.position.addScaledVector(f,.10*Math.sin(k1*PI));mp.position.y+=.02*Math.sin(k1*PI)}else mix(offer,kept,k2);
  const has1=ho<1.72;A.give.visible=has1;A.take.visible=ho>1.45;mp.updateMatrixWorld(true);if(has1)K.hold(dravec,'L',mp,A.wG,[.5,-.8,-.5]);else{const q=sm(1.72,2.5,ho),o=K.toBody(dravec,A.wG.clone().applyMatrix4(offer));dravec.arm('L',K.l3([o.x,o.y,o.z],[.43,.93,.02],q),[.5,-.6,-.6],[0,0,0],{body:1})}
  if(ho>.75){const o=K.toBody(crowe,A.wT.clone().applyMatrix4(offer));if(ho<=1.45)crowe.arm('R',K.l3([-.43,.93,.02],[o.x-.01,o.y-.045,o.z-.03],sm(.75,1.42,ho)),[-.5,-.7,-.5],[0,0,0],{body:1});else K.hold(crowe,'R',mp,A.wT,[-.6,-.8,-.5])}
  if(on(13.8+1.45))S.snd.hit('paper',.8);if(on(13.8+.3))S.snd.hit('cloth',.6);A.haze.g.visible=n===0;if(n===0)A.haze.set(t,-62,62)}
 // ---- 4. rolling out
 if(name==='rolling'){const open1=.95/1.2,cl=sm(3.25,3.85,u);lead.door(open1*(1-cl*cl));if(u<1.35){const L1=1.55,L2=.95,dd=(L1+L2)*Math.min(1,u/1.35),f=dd/L1;const x=dd<L1?-2.72:-2.72+(dd-L1),z=dd<L1?2.85-dd:1.30;K.put(crowe,x,0,z,lp(PI,CUR,sm(.72,1.25,f)));crowe.walk(dd,{step:.68,arms:.5});capes(.3);step(q=>Math.floor(Math.min(q,1.34)/.36),'step',.6)}
  else{const k=sm(1.4,2.75,u),m=sm(1.4,2.1,u),g=crowe;const x=lp(lp(-1.77,-1.32,m),-.55,sm(1.95,2.75,u)),y=lp(0,.64,m)+.48*sm(1.95,2.6,u),z=lp(1.30,1.36,k);if(u<2.75){crowe.cape.g.visible=u<1.9;crowe.tail.g.visible=u<1.9;if(u<1.9)capes(.15);K.put(g,x,y,z,lp(CUR,0,sm(1.9,2.7,u)));K.blend(g,()=>{g.hips(0,-.06,0,[.1,0,0]);g.back(.18,0,0);g.head(-.1,0,0);g.foot('L',[.15,.12+.45*sm(1.4,1.65,u)*(1-m),.12],[.1,0,1]);g.foot('R',[-.15,.12,-.02],[-.1,0,1]);g.arm('R',[-.34,1.42,.34],[-.8,-.4,0],[0,0,0],{body:1});g.arm('L',[.32,1.35,.36],[.8,-.5,0],[0,0,0],{body:1});return g},()=>{K.sit(g,.475,.47,{arms:0});for(const [e,q] of [['L',1],['R',-1]])g.arm(e,[q*.225,.695,.33],[q,-.2,-.5],[-.45,0,0],{body:1});return g},sm(1.95,2.75,u))}
   else{const re=sm(2.85,3.2,u)*(1-sm(3.8,4.2,u));seatCrowe({tip:0});g.back(.02+.10*re,-.35*re,-.0);g.arm('R',K.l3([-.225,.695,.33],[-.50,.95,.44],re),[-1,-.3,-.4],[0,0,0],{body:1})}}
  if(on(1.75))S.snd.hit('bigstep');if(on(2.65))S.snd.hit('creak',.7);if(on(3.82))S.snd.hit('door',1.5);if(on(ROLL))S.snd.hit('start');if(u>ROLL){A.dust.g.visible=true;A.dust.set(t,(b,i)=>{const e=b-(t-u);if(e<ROLL)return null;const j=i%15;return [(i%2?1.2:-1.2),0,zOf(j)+.55*(e-ROLL)**2-3.6]},{every:.045,life:4,size:[.25,1.7],rise:.5,wind:[-.3,0,-.3]});K.pale(A.dust)}
  step(q=>q>ROLL+1?Math.floor((q-ROLL-1)/.9):0,'bigstep',.5)}
 // ---- 5. the edge
 if(name==='edge'){A.dust.g.visible=true;A.dust.set(t,(b,i)=>{const e=b-(t-u),j=i%8,z=EDGE*e-9+zOf(j)-3.6;return z>2?[(i%2?1.1:-1.1),0,z]:null},{every:.04,life:4.6,size:[.5,3.0],rise:1.0,wind:[.5,0,-.5]})}
 // ---- 6. in the truck
 if(name==='cab'){U.uIn.value=n?1:0;U.uShd.value.set(.66,.64,.70);U.uCab.value.copy(lead.g.position);const w=u-4.5,sway=.010*Math.sin(u*2.3),L0=lead;seatDunn();const gl=-.62*(sm(.7,1.15,w)-sm(5.3,6.0,w));dunn.back(.04,sway,sway);dunn.head(.02,gl,0);for(const [k,g,q] of A.fists)K.hold(dunn,k,g,q,[k==='L'?.7:-.7,-1,-.1]);
  L0.seats.visible=n===1;lead.wheel.visible=n===1;if(n===1)seatCrowe();else{dunn.g.visible=false;for(const f of A.fists)f[1].visible=false}const tu=sm(2.9,4.3,w);crowe.back(.02,-.10*tu+sway,sway);crowe.head(.02-.02*tu,-1.02*tu+.05*Math.sin(u*.7)*(1-tu),0);for(const [k,s] of [['L',1],['R',-1]])crowe.arm(k,[s*.225,.695,.33],[s,-.2,-.5],[-.45,0,0],{body:1});
  // she sits in the middle of the back bench, her right boot up on her left knee, one hand on its toe, the other one scrubbing
  pet.g.visible=n===0;if(n===0){const r=pet,sc=.5+.5*Math.sin(u*9.4),ru=(sc-.5)*.10;K.put(r,.0,1.12,.40,0);r.hips(0,.475-.94,0,[-.02,0,0]);r.back(.28+sway,.32,sway);r.head(.42+.02*Math.sin(u*9.4),-.24,0);r.foot('L',[.17,.12,.44],[.15,.5,1],0,.1);r.foot('R',[.285,.725,.43],[-1,.25,.35],0,0);K.turnFoot(r,'R',[-.95,.10,.14],[.12,.93,.22]);r.g.updateMatrixWorld(true);
   const B=(q,d=V())=>V(...q).applyMatrix4(r.J.ftR.matrixWorld).add(d),h1=B([-.100,-.012+.012*sc,.022+ru]),h2=B([0,-.035,.19]);K.reach(r,'R',h1.clone().add(V(-.095,.060,.050)),[-1,-.1,.25],[-.35,0,0],{exact:1});K.reach(r,'L',h2.clone().add(V(.060,.050,-.02)),[1,.7,.1],[-.30,0,0],{exact:1});
   A.blood.forEach((m,i)=>{const q=1-sm(.6+i*.55,2.4+i*.6,u)*(i<3?.45:.25);m.scale.set(1,q,q)});step(q=>Math.floor(q*9.4/PI),'scrub')}
  if(on(.02))S.snd.hit('scrub')}
 // ---- 7. the ridge
 const r7=name==='ridge';A.bino.visible=A.long.visible=A.lieC.g.visible=A.lieP.g.visible=r7&&(n===1||n===3);A.view.visible=r7&&n===2;A.cart.visible=r7&&n>0;if(U.uPl)U.uPl.value.w=r7&&n===0?LOW:0;
 if(r7){const q=p.ridge,c=u-GL;q.far.visible=n>0;if(on(1.3))S.snd.hit('brake');if(on(3.0))S.snd.hit('door',.4);if(on(15.65))S.snd.hit('radio');step(q=>q>21?Math.floor(q*1.6):0,'spray');
  if(n===0){A.dust.g.visible=true;A.dust.set(t,(b,i)=>{const e=b-(t-u);if(e>2.6)return null;const j=i%12;return [26+zOf(j)-.5*2*(STOP7-e)**2-3.6,LOW,-26+(i%2?1.2:-1.2)]},{every:.045,life:3.6,size:[.3,1.8],rise:.6,wind:[.5,0,-.4]})}
  else{if(n!==2)q.spray(t);if(n===2)U.uSet.value=14.4;A.spark.begin();A.arcs.forEach((a,i)=>{const f=Math.floor(t*17+i*7),h=Math.abs(Math.sin(f*91.7+i*3)*43758.5)%1;if(h<.28)return;const z=.10+.16*h;A.spark.poly(a.x,a.y,a.z,8,j=>{const w=j*.785+h*3,l=z*(j%2?.34:1);return [Math.cos(w)*l,Math.sin(w)*l]},V(.86,.95,1),.25);for(let j=0;j<5;j++){const g=(t*2.3+j*.21+i*.4)%1,w=j*2.4+f*.01;A.spark.poly(a.x+Math.cos(w)*g*.6,a.y+.25*g-1.3*g*g,a.z+Math.sin(w)*g*.3,4,k=>[Math.cos(k*1.571)*.030,Math.sin(k*1.571)*.030],V(1,.72,.30),.2)}});A.spark.end()}
  // the three on the crest, side by side on their bellies
  if(n===1||n===3){const lay=(r,k,o)=>{K.put(r,LIE[k][0],0,LIE[k][1],o.yaw||0);K.prone(r,o);return r},br=.008*Math.sin(t*1.4),up=n===1?sm(.5,1.6,u-4):1-sm(.15,1.25,u-18),hs=sm(1.3,2.4,u-18)*(n===3?1:0);
   const cr=lay(crowe,'crowe',{h:.155,up:.50+br,nod:.62-.10*hs*(1-hs)*4,wide:.20,wl:.05});crowe.cape.g.visible=crowe.tail.g.visible=false;
   crowe.g.updateMatrixWorld(true);const vis=V(0,.125,.205).applyMatrix4(crowe.J.hed.matrixWorld),ax=V(0,-.25,1).normalize(),rest=V(LIE.crowe[0]+.01,.135,LIE.crowe[1]+.98),pos=rest.clone().lerp(vis,up),bm=K.basis(pos,V(0,1,0).lerp(V(0,1,.25),up),V(0,-.06,1).lerp(ax,up));A.bino.matrixAutoUpdate=false;A.bino.matrix.copy(bm);A.bino.matrixWorldNeedsUpdate=true;
   for(const [k,s2] of [['L',1],['R',-1]])K.reach(crowe,k,V(s2*lp(.118,.112,up),lp(-.03,-.085,up),lp(-.085,.055,up)).applyMatrix4(bm),[s2*.55,-.2,1],[lp(-.05,-.25,up),0,0],{exact:1});
   A.lieC.g.position.set(LIE.crowe[0],0,LIE.crowe[1]);A.lieC.set(t,.9);
   lay(dunn,'dunn',{h:.15,up:.46+br,nod:.60,look:-.16+.12*Math.sin(t*.31),wide:.24,wl:.10,yaw:-.07});for(const [k,s2] of [['L',1],['R',-1]])K.reach(dunn,k,V(LIE.dunn[0]+s2*.20,.075,LIE.dunn[1]+.80+(s2>0?.06:0)),[s2*1.4,-.3,.5],[-.1,0,0],{exact:1});
   const px=LIE.petrova;lay(pet,'petrova',{h:.145,up:.40+br,nod:.50,look:.03,wide:.30,wl:0,yaw:.06});pet.g.updateMatrixWorld(true);const ey=V(-.025,.125,.155).applyMatrix4(pet.J.hed.matrixWorld),gd=V(.03,-.13,1).normalize(),gm=K.basis(V(0,0,0),V(0,1,.13),gd),e0=V(0,.132,-.250).applyMatrix4(gm);gm.setPosition(ey.clone().sub(e0));A.long.matrixAutoUpdate=false;A.long.matrix.copy(gm);A.long.matrixWorldNeedsUpdate=true;
   K.reach(pet,'R',V(-.030,-.060,-.090).applyMatrix4(gm),[-1.3,-.25,.1],[-.1,0,0],{exact:1});K.reach(pet,'L',V(.075,-.050,.315).applyMatrix4(gm),[1.2,-.4,.3],[-.1,0,0],{exact:1});A.lieP.g.position.set(px[0],0,px[1]);A.lieP.set(t+3,.8)}
  // the road out of the farm
  q.rows.visible=n!==2;A.hi.visible=n===2;A.lo.visible=n!==2;if(n>0){for(const k in A.folk){const r=A.folk[k];const g=r.gs[n===2?0:1];if(r.body.geometry!==g){r.body.geometry=g;r.shadow.geometry=g.userData.sh2}}const F=A.folk,Y=p.ridge.Y,rz=x=>104-.33*(x+3)+1.5*Math.sin(x*.07)+.2*Math.max(0,x+4)**2,head=x=>Math.atan2(-1,(rz(x-.5)-rz(x+.5))),pose=(r,x,o={})=>{const z=rz(x)+r.dz,sc=r.kid?r.kid.l:r.g.scale.x;K.put(r,x,Y,z,head(x)+(o.turn||0));const d=(r.x0-x)*1.05;K.blend(r,()=>{r.walk((d+40+r.dz*3)/sc,{step:.60,arms:o.arms==null?.6:o.arms,lean:o.lean||.03});return r},()=>{r.stand();r.back(.03,0,0);return r},o.stop||0);r.head(.04+(o.nod||0),o.look||0,0);if(r.fin)r.fin();return z};
   for(const k of n===2?['a','b','f']:['a','b','c','d','e','f'])pose(F[k],F[k].x0-F[k].sp*c);
   // the woman and the child: it stops, turns and looks back at the farm; she waits, then pulls gently, and they go on
   const go=q=>.85*(Math.min(q,6.3)+Math.max(0,q-8.75)),st=sm(6.15,6.45,c)*(1-sm(8.65,8.95,c)),trn=sm(6.35,7.0,c)*(1-sm(8.55,9.15,c)),pull=sm(8.3,8.65,c)*(1-sm(8.8,9.3,c)),xm=F.mum.x0-go(c)-.10*pull,M2=F.mum,zm=pose(M2,xm,{arms:.3,stop:st,look:-.75*st*(1-pull)-.35*pull,nod:.12*st,lean:.03+.06*pull,turn:-.25*pull});
   M2.arm('L',[.52,.96,.05],[.7,-.2,-1],[0,0,0],{body:1});
   const kd=F.kid,xk=F.kid.x0-go(c)+.10-.06*pull;kd.dz=-.66;pose(kd,xk,{arms:0,stop:st,turn:1.45*trn,look:.55*trn});
   // hand in hand
   {M2.g.updateMatrixWorld(true);kd.g.updateMatrixWorld(true);const a=M2.J.tor.getWorldPosition(V()),b=kd.J.tor.getWorldPosition(V()),h=V(lp(b.x,a.x,.42),Y+.70+.05*pull,lp(b.z,a.z,.42));K.reach(kd,'L',h.clone().add(V(0,-.02,0)),[.5,-1,.1]);const e=K.handOf(kd,'L',-.05);K.reach(M2,'R',e.add(V(0,.075,.03)),[-.8,-.2,-.5],[0,0,0],{free:1})}
   // the old man between the handles of his cart
   {const o=F.old,x=o.x0-o.sp*c,z=pose(o,x,{arms:0,lean:.16}),yw=head(x),f=V(Math.sin(yw),0,Math.cos(yw)),cc=V(x,Y,z).addScaledVector(f,-1.36);A.cart.position.copy(cc);A.cart.rotation.set(0,yw,0);A.cart.updateMatrixWorld(true);for(const [k,s2] of [['L',1],['R',-1]])K.reach(o,k,V(s2*.30,.965,1.38).applyMatrix4(A.cart.matrixWorld),[s2*.7,-.1,-1],[0,0,0],{free:1})}
   // the girl on his shoulders; his hands hold her by the ankles
   {const o=F.dad,gi=F.girl,x=o.x0-o.sp*c;pose(o,x,{arms:0});o.g.updateMatrixWorld(true);const s=V(0,.49,-.075).applyMatrix4(o.J.tor.matrixWorld);K.put(gi,s.x,0,s.z,o.g.rotation.y);gi.hips(0,0,0,[0,0,0]);gi.back(.10,0,0);gi.head(.02,.20*Math.sin(t*.6),0);for(const [k,s2] of [['L',1],['R',-1]])gi.foot(k,[s2*.21,.44,.36],[s2*.25,.2,1],0,0);gi.fin();gi.g.position.y=s.y-gi.J.pel.position.y+.085;gi.g.updateMatrixWorld(true);
    for(const [k,s2] of [['L',1],['R',-1]]){K.reach(gi,k,V(s2*.085,.25,.10).applyMatrix4(o.J.hed.matrixWorld),[s2*1,-.3,.1],[0,0,0],{free:1});const a=gi.J['ft'+k].getWorldPosition(V()),fw=V(Math.sin(o.g.rotation.y),0,Math.cos(o.g.rotation.y));K.reach(o,k,a.addScaledVector(fw,.11).add(V(0,-.02,0)),[s2*1.4,-.6,0],[-.6,0,0],{free:1})}}}}
 K.sync()}};
})();
