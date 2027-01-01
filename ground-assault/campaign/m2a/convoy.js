// Solo Op campaign, mission 2, "Keeping Order": its opening, "The Convoy". A huge, proud, well-run army sets out against a few farmers who dug a well; nobody says so.
// The column stands along z at x = 0 and faces +z: the lead truck at 0, the next ones every 12.5 m behind it. Everything is worked out from the clock.
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}};
const PI=Math.PI,CUR=PI/2,sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)},lp=(a,b,k)=>a+(b-a)*k;
const GAP=12.5,LINE='CAKCWAGKCWAKGCWAKC',KIND={C:'truck',G:'cargo',K:'tank',A:'carrier',W:'walker'};
// shot 2: where Crowe walks (x, and z at the start of each cut), the truck with the loose strap
const WX=-3.9,PACE=1.35,Z2=[-220,-127.5],LOOSE=6,ZT=-GAP*LOOSE,STRAP=ZT-2.35;
// shot 3: the two men stand on the line AX through MID
const AX=[.925,0,.38],MID=[-3.7,0,12.0],HALF=.62,SIDE=[.38,0,-.925],at3=(a,b,y)=>[MID[0]+AX[0]*a+SIDE[0]*b,y,MID[2]+AX[2]*a+SIDE[2]*b];
const ROLL=5.5,DRIVE=9,EDGE=6.5,STOP7=3.1,CX=0,CZ=3.7;
const SHOTS=[
 {name:'square',dur:14,fin:.8,snd:{wind:.10,pour:u=>u<5.4?.55:1},cuts:[
  {at:0,cam:[[2.3,.45,21.6],[-.55,5.35,0],75,[1.9,.45,20.6],[-.55,5.35,0],75],ease:'lin'},
  {at:5.4,cam:[[.66,1.34,8.8],[-.50,1.29,2.6],48,[.60,1.32,8.45],[-.56,1.27,2.6],48],ease:'lin'}]},
 {name:'machines',dur:18,snd:{wind:.06,engine:u=>[u<6?.55:.72,.92+.03*Math.sin(u*2.1)]},cuts:[
  {at:0,cam:[[-13.2,8.2,-246],[-1.2,1.6,-196],50,[-13.2,8.2,-243],[-1.2,1.6,-193],50],ease:'lin'},
  {at:6,ease:'lin',cam:[[0,0,0],[0,0,0],50],path:(k,u)=>[-5.9,1.95,Z2[1]+PACE*(u-6)-4.9],look:(k,u)=>[-2.7,2.0,Z2[1]+PACE*(u-6)+6]},
  {at:11.6,cam:[[-6.5,1.72,STRAP-4.7],[-2.15,1.66,STRAP+.55],43]}]},
 {name:'dravec',dur:20,snd:{wind:.10,engine:[.42,.9]},cuts:[
  {at:0,cam:[at3(.0,-6.4,1.50),at3(0,0,1.33),41]},
  {at:13.8,near:.1,cam:[at3(HALF+1.50,-2.25,1.86),at3(.02,-.16,1.47),48]}],
  lines:[[1.1,4.9,'Dravec','Same people who hit the clinic. Pump station, two hours north.'],[5.5,6.7,'Crowe','How many?'],[7.1,9.7,'Dravec','Thirty, forty. They paint hands on everything.'],[10.2,11.2,'Crowe','Hands.'],[11.6,13.6,'Dravec','Some crowd on Earth does it.'],[17.0,18.8,'Dravec','Be back by dark.']]},
 {name:'rolling',dur:10,snd:{wind:.06,engine:u=>u<ROLL?[.40,.9]:[lp(.5,1,sm(ROLL,ROLL+1.5,u)),.9+.55*sm(ROLL,ROLL+2.2,u)]},cuts:[
  {at:0,cam:[[-5.7,1.95,9.3],[-1.15,1.80,1.2],36]},
  {at:4.5,cam:[[-18.5,10.5,25],[-1.5,0,-34],58]}]},
 {name:'edge',dur:8,snd:{wind:.22,engine:[.40,1.15]},cuts:[{at:0,ease:'lin',cam:[[-92,72,4],[8,0,-3],60,[-92,72,9],[8,0,2],60]}]},
 {name:'cab',dur:13.5,snd:{wind:.16,engine:u=>[.62,1.12+.03*Math.sin(u*1.7)]},cuts:[
  {at:0,near:.04,cam:[[0,0,0],[0,0,0],50],path:(k,u)=>[.10,2.06,1.02+DRIVE*u],look:(k,u)=>[-.58,1.66,.52+DRIVE*u]},
  {at:4.5,near:.04,cam:[[0,0,0],[0,0,0],72],path:(k,u)=>[.02,2.27,-.06+DRIVE*u],look:(k,u)=>[-.02,2.20,3+DRIVE*u]}],
  lines:[[5.6,6.9,'Dunn','That old man.']]},
 {name:'ridge',dur:18.5,fout:1.1,snd:{wind:u=>u<4?.34:.55,engine:u=>u<4?[lp(.6,.20,sm(1.5,3.6,u)),lp(1.1,.75,sm(.5,3.2,u))]:[.10,.75],pour:u=>u>9?.10*sm(9,15,u):0},cuts:[
  {at:0,cam:[[36,5.6,35],[-14,2.0,-7],54]},
  {at:4,wait:6.2,move:13.2,ease:'io',cam:[[0,0,0],[0,0,0],46],path:k=>[lp(.95,.6,k),2.22+11.8*Math.pow(k,1.7),lp(.25,7.2,k)],look:k=>[lp(-.2,1.5,k),lp(-16,-42,k),lp(70,121,k)]}],
  lines:[[5.4,7.0,'Crowe','There\'s families.'],[7.6,9.4,'Dravec (radio)','There\'s a road, too.']]}];
C.scenes.convoy={shots:SHOTS,*build(S){const {THREE,V,G,U,M}=S,K=C.m2kit(S),P=C.props(S),R=C.cast(S),A=S.A={};yield;const AR=A.ar=C.m2army(S,K,P),PL=C.m2places(S,K,P,R);Object.assign(A,{K,P,R});yield;
 const h=(k,v)=>U[k].value.copy(S.hex(v));U.uSun.value.set(1.10,1.04,.94);U.uShd.value.set(.46,.47,.56);h('uK0',0xdfd9cf);h('uK1',0xc9d0d2);h('uK2',0xb0c2cc);h('uK3',0x97b0c0);h('uK4',0x809fb4);h('uFogC',0xd3d4d0);
 A.gnd=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000).rotateX(-CUR),M.gnd);S.scene.add(A.gnd);
 A.p={};for(const k of ['square','pool','edge','road','ridge']){A.p[k]=PL[k]();yield}
 // the column
 A.line=[];for(const c of LINE){A.line.push(AR.vehicle(KIND[c]));yield}A.lead=AR.lead();yield;
 const T=A.things=new THREE.Group();S.scene.add(T);const D=R.draw,pal=S.pal(0x8a6f4c,0x2a2c33,0x74202a,0xdccfae,{A:0,B:0x8a8f96}),thing=(f,ow=.004,mat=K.thing)=>{const m=K.mesh(S.geo(D(f),pal,ow),mat);T.add(m);return m},own=(f,p,ow,mat=K.clean)=>K.mesh(S.geo(D(f),p,ow),mat,null);
 // ---- people
 const crowe=A.crowe=K.person(R.crowe(),.55);yield;
 // Dravec: the helmet of the line, the Oathguard's armour, a red visor; wings on his shoulders and a short red cape. Polished: no dust at all
 const wing=b=>{for(const s of [1,-1])for(let i=0;i<4;i++)b.at([s*(.345+i*.030),1.560-i*.016,-.045-i*.022],[-.30,s*.18,-s*(.50+i*.17)],()=>{const l=.215-i*.030;b.pr(i%2?'Q':'P',[[-.030,0],[.030,0],[.022,l*.75],[s*.020,l],[-.022,l*.70]].map(([x,y])=>[x,y]),-.007,.007,{b:.1,o:.8});b.bx('T',0,l*.36,.0085,.010,l*.58,.003,{o:0})})};
 const dr=R.soldier({a:['line','oathguard','oathguard','oathguard','oathguard','oathguard'],c:['Black','Dark red','Bone','Red'],cape:{},more:{tor:wing}});dr.J.tor.remove(dr.cape.g);
 dr.cape=R.sheet(14,7,(u,v,t,w)=>{const d=u*2-1,b=v*v,wd=.205+.075*v,f=Math.sin(u*PI*7)*.016*(.35+v);return [d*wd+.02*Math.sin(t*1.1)*b,.455-v*.60+.05*w*b,-.205-.045*(1-d*d)-.05*v-f-(.05+.10*w)*b-Math.sin(t*2.4-v*3.4+u*2)*.022*b*(.4+w)]},(a,b)=>b===6?0xdccfae:a%3===1?0x9c1c26:0xb3222d);dr.J.tor.add(dr.cape.g);
 A.dravec=K.person(dr,-1);yield;
 const dunn=A.dunn=K.person(R.soldier({...R.CAST.dunn,cape:{}}),.35);dunn.J.tor.remove(dunn.cape.g);yield;const pet=A.petrova=K.person(R.soldier({...R.CAST.petrova,cape:{}}),.35);pet.J.tor.remove(pet.cape.g);yield;
 A.marine=K.person(R.sentry(R.CAST.guard),.45);yield;A.man=K.person(R.soldier({a:Array(6).fill('line'),c:['Black','Dark red','Bone','Pale blue'],cape:{}}),.85);A.man.J.tor.remove(A.man.cape.g);yield;
 // kids: seen from behind. A card in the right hand, a tin cup in the left
 const KID=[{shirt:0xd8a23a,legs:0x4a5568,skin:0x8a5a3c,hair:0x1f1712},{shirt:0x4f8f8a,legs:0x6b5a48,skin:0xc08a63,hair:0x5a3a22,pack:1,scarf:0xb5522f},{shirt:0xb5522f,legs:0x3f4a5a,skin:0x6f4630,hair:0x17110d,bun:1},{shirt:0xe6ddc9,legs:0x5a6b4a,skin:0xb07b55,hair:0x2a201a,hat:'cap',scarf:0x74202a},{shirt:0x6d7fa3,legs:0x4a4038,skin:0x94633f,hair:0x241a14,long:1},{shirt:0xc9c06a,legs:0x59483c,skin:0xc8956d,hair:0x8a5a2a},{shirt:0x8a4f6a,legs:0x3c4450,skin:0x7d5238,hair:0x17110d,bun:1}];
 A.kids=[];for(const [i,o] of KID.entries()){const r=K.person(R.civilian({...o,near:i<2}),0),s=[.64,.66,.60,.70,.63,.68,.61][i];r.g.scale.setScalar(s);r.J.hed.scale.setScalar(1.20);
  r.card=own(b=>{b.bx('V',0,-.118,-.030,.120,.080,.006,{o:.8});b.q('T',-.030,-.118,-.0262,.036,.050);b.q('N',.022,-.106,-.0262,.046,.007);b.q('N',.022,-.122,-.0262,.046,.007);b.at([0,-.118,-.0338],[0,PI,0],()=>{b.q('T',0,.025,0,.120,.018)})},pal,.004);r.J.haL.add(r.card);
  r.cup=own(b=>{b.co('B',[0,-.055,0],[0,.060,0],.046,.054,{n:12});b.co('N',[0,.0605,0],[0,.061,0],.047,.047,{n:12,o:0});b.hose('B',[[.050,.040,0],[.085,.030,0],[.082,-.022,0],[.047,-.035,0]],.007,{k:6})},S.pal(0,0,0,0,{B:0xa9b1b8}),.004);r.cup.scale.setScalar(s);S.scene.add(r.cup);A.kids.push(r);yield}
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
 {const r=P.raw(),k=S.rnd(3);for(let i=0;i<9;i++){const a=i*2.4;r.blob(i%4===1?0x8f3a32:i%4===3?0xa88a78:0xcfc4ae,Math.cos(a)*.030,-.095+Math.sin(a)*.030,-.046+(k()-.5)*.016,.036,.030,.020,k,.5)}for(const [x,y] of [[-.040,-.150],[.030,-.165],[.060,-.100]])r.blob(0xd8cdb6,x,y,-.040,.022,.040,.008,k,.4);A.rag=K.mesh(r.geo(),K.clean,null);pet.J.haR.add(A.rag)}
 A.blood=[[.012,-.014,.150,.036],[-.022,-.018,.128,.026],[.044,-.040,.110,.028],[.0,.010,.085,.026],[.048,-.045,.040,.022],[.046,-.060,.160,.020],[.050,.015,.010,.016]].map(([x,y,z,r],i)=>{const q=P.raw(),k=S.rnd(i+4);q.blob(i%3?0x5c1712:0x7a2018,0,0,0,r,r*.40,r*1.1,k,.55);const m=K.mesh(q.geo(),K.clean,null);m.position.set(x,y,z);pet.J.ftR.add(m);return m});
 // dust: low round the wheels of the standing column, behind the moving one
 A.dust=P.dust(54);S.scene.add(A.dust.g);A.haze=K.haze(P,34);S.scene.add(A.haze.g);
 // ---- the people who leave the farm
 const WALKERS=[{shirt:0xe6ddc9,legs:0x4a5568,pack:1,scarf:0x8a5a3a},{shirt:0xb5522f,legs:0x3c3a38,hat:'wide',scarf:0xd8c38a},{shirt:0x4f7f9a,legs:0x5a4a3a,shawl:1,hat:'hood',scarf:0x6d3b4a},{shirt:0xd8a23a,legs:0x3f4a5a,kid:1},{shirt:0x8a8f6a,legs:0x4a4038,pack:1,hat:'cap',scarf:0x3c4450},{shirt:0xf0e8d8,legs:0x6b5a48,hat:'wide',scarf:0xa0522d},{shirt:0x7a4f6a,legs:0x33363e,pack:1,scarf:0xc9a35a},{shirt:0x3f6a6a,legs:0x59483c,shawl:1,scarf:0xd6cab0,hat:'wrap'},{shirt:0xc9c06a,legs:0x4a5568,pack:1,scarf:0x7a3a2a},{shirt:0xd9cdb8,legs:0x3c3a38,hat:'wide',scarf:0x6f8a5a},{shirt:0xa8483a,legs:0x4a4a52,pack:1,scarf:0xe0d4b8},{shirt:0x6d7fa3,legs:0x5a4a3a,hat:'cap',scarf:0x2e3038}];
 A.folk=[];for(const [i,o] of WALKERS.entries()){const r=R.civilian({skin:0xa8754f,low:1,...o});r.g.traverse(m=>{if(m.isMesh&&m.material===M.sh)m.material=A.p.ridge.sh});if(i%3!==3&&!o.kid){const b=own(q=>{q.bx(i%2?'P':'T',i%2?.11:-.11,-.30,0,.16,.30,.40);q.bx('Q',i%2?.06:-.06,-.12,0,.12,.08,.16)},pal,.0001);r.J['ha'+(i%2?'L':'R')].add(b)}const p=K.person(r,0);p.shadow.material.uniforms.uPl={value:new THREE.Vector4(0,1,0,A.p.ridge.Y)};p.g.scale.setScalar(o.kid?.92:1.38);A.folk.push(p);if(i%3===2)yield}
 A.set={};K.sync()},
at(S,a){const A=S.A,{K,R,crowe,dravec,dunn,petrova:pet,lead,line,p,marine,man}=A,{U,THREE,V}=S,{u,v,n,t}=a,name=a.name,on=x=>a.last<x&&u>=x,step=(f,k='step',g=.5)=>{if(a.last<u&&f(u)>f(a.last))S.snd.hit(k,g)};K.sound();
 const PLC={square:'square',machines:'pool',dravec:'pool',rolling:'pool',edge:'edge',cab:'road',ridge:'ridge'}[name];for(const k in p)p[k].g.visible=k===PLC;A.gnd.visible=PLC!=='ridge';U.uSet.value={square:10,pool:11,edge:12,road:13,ridge:14}[PLC];U.uIn.value=0;U.uShd.value.set(.46,.47,.56);U.uRoll.value=0;
 for(const r of K.people){r.g.visible=false;r.hide.haL=r.hide.haR=0}for(const r of A.kids)r.cup.visible=false;for(const s of A.seats)s.visible=false;A.map.visible=A.strap.g.visible=A.dust.g.visible=A.haze.g.visible=false;
 const cam=S.cam.position,sun={square:[-.62,.40,.68],machines:[-.66,.40,-.42],dravec:[-.70,.42,.34],rolling:[-.66,.42,.40],edge:[-.60,.46,-.45],cab:[.66,.50,.42],ridge:[-.72,.50,-.36]}[name];S.sun(...sun);
 // the column: where it is, whether the lead is the truck that can be looked into
 const open=name==='dravec'||name==='rolling'||name==='cab'||name==='ridge';let d=0,idle=1;if(name==='rolling')d=u<ROLL?0:.55*(u-ROLL)**2;else if(name==='edge')d=EDGE*u-9;else if(name==='cab')d=DRIVE*u;else if(name==='ridge')d=u<STOP7?-.5*2.0*(STOP7-u)**2:0;
 U.uRoll.value=d;const has=PLC!=='square';line.forEach((w,i)=>{w.g.visible=has&&(name!=='cab'||i&&i<3)&&!(open&&i===0);if(!w.g.visible)return;if(name==='ridge'){w.g.position.set(26-GAP*i+d,0,-7.6);w.g.rotation.y=CUR}else{w.g.position.set(0,0,-GAP*i+d);w.g.rotation.y=0}w.fit(w.g.position.distanceTo(cam));if(w.step)w.step(d+(i%5)*0,t+i,i%2);else w.bob(t+i*1.7,d?1.6:1)});
 lead.g.visible=has&&open;if(lead.g.visible){if(name==='ridge'){lead.g.position.set(26+d,0,-7.6);lead.g.rotation.y=CUR}else{lead.g.position.set(0,0,d);lead.g.rotation.y=0}lead.back.visible=!(name==='cab'&&n===1);lead.bob(t,d?1.5:1);lead.wheel.rotation.z=name==='cab'?.05*Math.sin(u*1.3)+.03*Math.sin(u*2.9):0;lead.door(0)}
 for(const f of A.fists)f[1].visible=name==='cab';
 const breathe=(r,f=0,k=1)=>{const q=Math.sin(t*1.5+f);r.back(.02+.012*q*k,0,0);return q},stand=(r,x,z,yaw,o={})=>{K.put(r,x,0,z,yaw);r.stand();breathe(r,x+z);r.back(o.tip||.015+.010*Math.sin(t*1.5+x),o.turn||0,0);r.head(o.nod||0,o.look||0,0);return r};
 const capes=(w)=>{crowe.cape.g.visible=crowe.tail.g.visible=true;crowe.cape.set(t,w);crowe.tail.set(t,w)};
 // in the cab everybody rides with the truck; outside they stand in the world
 const ride=(r,on2)=>{const q=on2?lead.in2:S.scene;if(r.g.parent!==q)q.add(r.g)};for(const r of [crowe,dunn,pet])ride(r,name==='cab'||r===crowe&&name==='rolling'&&u>1.35||r===dunn&&open);
 const seatDunn=()=>{K.put(dunn,.55,1.12,1.36,0);K.sit(dunn,.475,.46,{arms:0,lean:.04,look:0});lead.g.updateMatrixWorld(true);for(const [k,g,w] of A.fists){g.visible=true;K.hold(dunn,k,g,w,[k==='L'?.7:-.7,-1,-.1])}};
 const seatCrowe=(o={})=>{crowe.cape.g.visible=crowe.tail.g.visible=false;K.put(crowe,-.55,1.12,1.36,0);K.sit(crowe,.475,.47,{lean:.02,arms:0,...o});for(const [k,q] of [['L',1],['R',-1]])crowe.arm(k,[q*.225,.695,.33],[q,-.2,-.5],[-.45,0,0],{body:1});return crowe};
 if(lead.g.visible&&name!=='cab'&&name!=='ridge')seatDunn();
 // ---- 1. the square
 if(name==='square'){const kid=A.kids,w=u-5.4;K.put(marine,1.02,0,3.15,-1.38);marine.back(.03+.01*Math.sin(t*1.4),0,0);marine.head(.10+.34*sm(1.0,1.7,w)-.34*sm(4.4,5.2,w)+.17*(sm(2.25,2.5,w)-sm(2.5,2.85,w)),.10+.25*sm(3.6,4.4,w),0);
  // the first one: shows the card, gets the nod, steps up to the water, fills the cup
  const SPOT=[[-.46,3.78],[-.44,2.99]],go=sm(3.2,4.2,w),q0=.16*Math.sin(t*.9);let cupAt=null;
  kid.forEach((r,i)=>{let x=-.56-.15*i-(i>1?.06*(i%2):0),z=3.78+.88*i,yaw=PI+.05*Math.sin(i*4+t*.3),card=0,reach=0;if(i===0){x=lp(SPOT[0][0],SPOT[1][0],go);z=lp(SPOT[0][1],SPOT[1][1],go);card=sm(.35,1.05,w)*(1-sm(2.8,3.3,w));reach=sm(4.2,4.9,w);yaw=PI-.95*card-.12*reach}else if(i===6){x=2.6+.72*u;z=3.5+.16*u;yaw=1.35}else if(i===1){const s=sm(5.0,6.1,w);z-=.80*s;x=lp(x,-.46,s);card=sm(6.3,7.0,w);yaw=PI-.95*card}
   K.put(r,x,0,z,yaw);const sc=r.g.scale.x;if(i===6)r.walk(.72*u/sc,{step:.60,arms:.35});else if(i===0&&go>0&&go<1)r.walk(.80*go/sc,{step:.56,arms:0});else if(i===1&&w>5.0&&w<6.1)r.walk(.80*sm(5.0,6.1,w)/sc,{step:.56,arms:.2});else{r.stand();r.hips(.018*Math.sin(t*.8+i*2),-.012,0,[0,0,.02*Math.sin(t*.8+i*2)]);for(const [k,s] of [['L',1],['R',-1]])r.foot(k,[s*.15,.12,.02],[s*.12,0,1],0,s*.16);r.back(.03+.14*reach,0,0);r.head(i?.04:-.16*card+.30*reach,i?.35*Math.sin(t*.45+i*1.9):-.30*card,0)}
   // the card up, arm straight out toward the soldier; the cup at the side, or under the water
   const cd=V(x-.0,0,z),hm=K.toBody(r,V(x+.27,.99,z-.25)),rest=[.42,.92,.06];r.arm('L',K.l3(rest,[hm.x,hm.y,hm.z],card),[.6,-.8,-.2],[-.9*card,0,0],{body:1});
   const wt=K.toBody(r,V(-.03,.80,2.46));r.arm('R',K.l3(i===6?[-.24,1.10,.26]:[-.40,.95,.10],[wt.x,wt.y,wt.z],reach),[-.8,-.7,-.3],[0,0,0],{body:1});
   r.g.updateMatrixWorld(true);r.cup.visible=true;const c=V(0,-.085,-.052).applyMatrix4(r.J.haR.matrixWorld);r.cup.position.copy(c);r.cup.rotation.y=yaw+PI;if(i===0&&reach>.97)cupAt=[c.x,c.y+.02]});
  p.square.water(t,cupAt);if(on(5.4+4.95))S.snd.hit('drip',1.2);if(on(5.4+5.3))S.snd.hit('drip',1);step(q=>q<8.6?0:Math.floor((Math.min(q,9.6)-8.6)/.34),'soft',.5);step(q=>q<5.4?Math.floor(q/.5):0,'soft',.18)}
 // ---- 2. the machines
 if(name==='machines'){const crew=A.crew;let cz,walkD;const c=n===2?u-11.6:0;
  if(n<2){cz=Z2[n]+PACE*(u-(n?6:0));K.put(crowe,WX,0,cz,0);crowe.walk(cz+300,{step:.70});if(n)step(q=>Math.floor((Z2[1]+PACE*(q-6)+300)/.70+.02),'step',.55);else step(q=>Math.floor((Z2[0]+PACE*q+300)/.70+.02),'step',.22);capes(.45)}
  // crews: sit on their crates, stand up as he comes near
  crew.forEach((r,i)=>{const s=A.seats[i],z=(n===0?Z2[0]+1:n===1?Z2[1]-1.6:STRAP+6.5)+[1.2,3.3,6.1,8.3,11.6,13.9,17.5,19.8,24][i]*(n===0?1.5:1),x=-2.08-(i%2)*.10;if(n===2&&i>2)return;s.visible=true;s.position.set(x+.16,0,z);s.rotation.y=CUR+.1*(i%3-1);const up=n===2?1:sm(5.2,3.1,0)+0||sm(-4.3,-2.5,-(z-cz))*1,k=n===2?0:sm(4.3,2.5,z-cz>0?z-cz:0)||0,q=n===2?1:1-sm(2.4,4.2,z-cz);
   K.put(r,lp(x+.10,x-.30,q),0,z,-CUR);K.blend(r,()=>{K.sit(r,.50,.42,{lean:.34+.05*Math.sin(t*.7+i*2),nod:.12,look:.5*Math.sin(t*.4+i*2.2)});return r},()=>{r.stand();r.back(-.03,0,0);r.head(-.05,K.lp(0,.55*Math.max(-1,Math.min(1,(z-(cz==null?z:cz))/3)),1),0);for(const [e,s2] of [['L',1],['R',-1]])r.arm(e,[s2*.40,.93,.03],[s2*.4,0,-1]);return r},q);if(n===1&&i>0)for(const [x2,g] of [[.25,.5]])if(a.last<u&&a.last>6){const zo=Z2[1]+PACE*(a.last-6),q2=1-sm(2.4,4.2,z-zo);if(q2<x2&&q>=x2)S.snd.hit('cloth',1.2);if(q2<.9&&q>=.9)S.snd.hit('step',g)}});
  A.strap.g.visible=true;const slack=n===2?1-sm(3.15,3.75,c):1,W=V(-1.345,1.60,STRAP);A.tail.set(-1.40,1.02+.03*Math.sin(t*1.9),STRAP+.05*Math.sin(t*1.4));
  if(n===2){// he stops, looks; a soldier hurries in and pulls; he walks on
   const X=[-3.45,STRAP+1.0],wk=PACE*Math.min(c,1.0),on2=4.75,zz=c<1.0?X[1]-PACE*(1.0-c):X[1];if(c<1.0){K.put(crowe,lp(WX,X[0],sm(0,1,c)),0,zz,.18*Math.sin(c*PI));crowe.walk(wk+.35,{step:.70})}
   else if(c<on2){const y=sm(1.0,1.6,c)*(1-sm(on2-.5,on2,c));stand(crowe,X[0],zz,y*2.0,{look:.22*y-.25*sm(2.1,2.6,c)*(1-sm(3.0,3.3,c)),nod:-.06*y})}else{const e=c-on2,dd=.5*1.5*Math.min(e,.9)**2+1.35*Math.max(0,e-.9);K.put(crowe,X[0]-.3*sm(0,1.5,e),0,zz+dd,0);crowe.walk(dd,{step:.70})}
   capes(.40);step(q=>{const c2=q-11.6;return c2<1?Math.floor((1.35*c2+.35)/.70+.02):c2>on2?3+Math.floor(c2-on2)*2:2},'step',.55);
   const HX=-2.02,HZ=STRAP+.30,rt=sm(0,1,(c-1.55)/1.25),Lr=3.9,dd=Lr*rt;if(c>1.4){const run=rt<1,zq=HZ+Lr*(1-rt);if(run){K.put(man,lp(-2.55,HX,sm(.55,1,rt)),0,zq,PI-.0+.0);man.walk(dd,{step:1.05,lean:.16,lift:.05})}else{const r=man,g=sm(2.80,3.10,c),pu=sm(3.15,3.75,c),out=sm(4.1,4.6,c);K.put(r,HX,0,HZ,lp(PI,PI*.5+.28,sm(2.75,3.02,c)));r.stand();r.hips(0,-.05*pu*(1-out),0,[0,0,0]);for(const [k,s] of [['L',1],['R',-1]])r.foot(k,[s*.17,.12,k==='L'?.14:-.12],[s*.12,0,1],0,s*.2);r.back(.10*g-.06*pu+.0,0,0);r.head(.12*g*(1-out),.5*out,0);
      const gy=K.lp(1.34,.98,pu),gp=V(-1.46,gy,STRAP+.02),wr=K.toBody(r,V(gp.x-.06,gp.y+.075,gp.z+.02));const go=g*(1-out);if(go>0){A.tail.lerp(V(gp.x,gp.y-.02,gp.z),go>.9?1:go);r.arm('R',K.l3([-.43,.93,.02],[wr.x,wr.y,wr.z],go),[-.7,-.4,-.5],[0,0,0],{body:1});const w2=K.toBody(r,V(-1.30,K.lp(1.95,1.80,pu),STRAP+.16));r.arm('L',K.l3([.43,.93,.02],[w2.x,w2.y,w2.z],go),[.7,-.5,-.3],[0,0,0],{body:1})}}}
   step(q=>{const k=sm(0,1,(q-11.6-1.55)/1.25);return Math.floor(Lr*k/1.05)},'step',.5);if(on(11.6+3.12))S.snd.hit('pull')}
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
  if(on(1.75))S.snd.hit('bigstep');if(on(2.65))S.snd.hit('creak',.7);if(on(3.82))S.snd.hit('door',1.5);if(on(ROLL))S.snd.hit('start');if(u>ROLL){A.dust.g.visible=true;A.dust.set(t,(b,i)=>{const e=b-(t-u);if(e<ROLL)return null;const j=i%15;return [(i%2?1.2:-1.2),0,-GAP*j+.55*(e-ROLL)**2-3.6]},{every:.045,life:4,size:[.25,1.7],rise:.5,wind:[-.3,0,-.3]});K.pale(A.dust)}
  step(q=>q>ROLL+1?Math.floor((q-ROLL-1)/.9):0,'bigstep',.5)}
 // ---- 5. the edge
 if(name==='edge'){A.dust.g.visible=true;A.dust.set(t,(b,i)=>{const e=b-(t-u),j=i%8,z=EDGE*e-9-GAP*j-3.6;return z>2?[(i%2?1.1:-1.1),0,z]:null},{every:.04,life:4.6,size:[.5,3.0],rise:1.0,wind:[.5,0,-.5]})}
 // ---- 6. in the truck
 if(name==='cab'){U.uIn.value=n?1:0;U.uShd.value.set(.66,.64,.70);U.uCab.value.copy(lead.g.position);const w=u-4.5,sway=.010*Math.sin(u*2.3);seatDunn();const gl=-.62*(sm(.7,1.15,w)-sm(5.3,6.0,w));dunn.back(.04,sway,sway);dunn.head(.02,gl,0);for(const [k,g,q] of A.fists)K.hold(dunn,k,g,q,[k==='L'?.7:-.7,-1,-.1]);
  seatCrowe();const tu=sm(2.9,4.3,w);crowe.back(.02,-.10*tu+sway,sway);crowe.head(.02-.02*tu,-1.02*tu+.05*Math.sin(u*.7)*(1-tu),0);for(const [k,s] of [['L',1],['R',-1]])crowe.arm(k,[s*.225,.695,.33],[s,-.2,-.5],[-.45,0,0],{body:1});
  pet.g.visible=n===0;if(n===0){const r=pet,sc=.5+.5*Math.sin(u*9.4),act=1-.0*u,ru=(sc-.5)*.085;K.put(r,-.30,1.12,.36,.25);r.hips(0,.475-.94,0,[.0,0,0]);r.back(.40,-.42,0);r.head(.42,-.28,0);r.foot('L',[.17,.12,.46],[.1,.5,1],0,.1);const an=K.toBody(r,lead.in2.localToWorld(V(-.66,1.495+.125,.50)));r.foot('R',[an.x,an.y,an.z],[-.45,1,.35],0,-.25-.20);r.g.updateMatrixWorld(true);const B=q=>K.toBody(r,V(...q).applyMatrix4(r.J.ftR.matrixWorld)),h1=B([.015+ru*.3,.090+.006*sc,.060+ru]),h2=B([.105,.085,-.020]);r.arm('R',[h1.x,h1.y,h1.z],[-.8,-.1,-.6],[-.75,0,0],{body:1,exact:1});r.arm('L',[h2.x,h2.y,h2.z],[.9,.2,-.3],[-.2,0,0],{body:1});
   A.blood.forEach((m,i)=>{const q=1-sm(.6+i*.55,2.4+i*.6,u)*(i<3?.55:.30);m.scale.set(q,1,q)});step(q=>Math.floor(q*9.4/PI),'scrub')}
  if(on(.02))S.snd.hit('scrub')}
 // ---- 7. the ridge
 if(name==='ridge'){p.ridge.spray(t);if(on(1.3))S.snd.hit('brake');if(on(3.0))S.snd.hit('door',.4);if(u>=4||1){stand(crowe,CX,CZ,0,{nod:.10,look:-.06+.10*sm(9.6,11.0,u)});crowe.g.visible=n===1;capes(.95)}step(q=>q>9.3?Math.floor(q*1.6):0,'spray');if(on(7.45))S.snd.hit('radio');
  if(n===0){A.dust.g.visible=true;A.dust.set(t,(b,i)=>{const e=b-(t-u);if(e>2.6)return null;const j=i%12;return [26-GAP*j-.5*2*(STOP7-e)**2-3.6,0,-7.6+(i%2?1.2:-1.2)]},{every:.045,life:3.6,size:[.3,1.8],rise:.6,wind:[.5,0,.6]})}
  // the people on the road: away from the farm, toward the left of the picture
  const rz=x=>113+.00378*(x-5)*(x-5)+2*Math.sin(x*.06);A.folk.forEach((r,i)=>{const x0=[39,33,27.6,26.9,21,17.5,14.2,11.5,46,8.4,52,5.6][i],sp=1.15+.06*(i%3),x=x0+(i===3?1.15+.12:sp)*u,zz=rz(x)+[.5,-.7,0,-.95,.6,-.4,.8,-.5,.3,.7,-.4,0][i],yaw=Math.atan2(1,rz(x+1)-rz(x)),sc=r.g.scale.x;K.put(r,x,p.ridge.Y,zz,yaw);r.walk((x+i*3)/sc,{step:.60,arms:i===2||i===3?.0:.5,lean:.06});
   if(i===2)r.arm('R',[-.52,.98,.05],[-.5,-.5,-.6],[0,0,0],{free:1});if(i===3)r.arm('L',[.34,1.42,.10],[.9,0,-.3],[0,0,0],{free:1})})}
 K.sync()}};
})();
