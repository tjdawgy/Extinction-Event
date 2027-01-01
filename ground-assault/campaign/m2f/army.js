// Solo Op campaign, mission 2: the Red Oath's column. The tank and the walker follow the RTS's own art (src/render/units-rework-5a.js: dTank5, dTitan5), the truck and the eight-wheeled carrier are
// built the same way: heavy, riveted, dark red and black, hazard stripes at the nose. Ahead is +z, metres. Every vehicle is one shape: near (outlines, rivets) and far (plain).
// K: kit.js. GACAMP.m2army(S, K, P) gives {vehicle(kind), lead(), walker(), ...}
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}};
C.m2army=(S,K,P)=>{const {THREE,V,G,M}=S,PI=Math.PI,CUR=PI/2,{cuB}=G,pal=S.pal(0x74202a,0x2a2c33,0xdccfae,0xb02a33,{R:0x9a5a3c,D:0x3a3d45,A:0,K:0x0f1116});
 let far=0;const draw=(f,lo)=>{far=lo;const b=cuB();f(b);if(lo)for(const s of b.L)s.o=0;return b.L},geo=(L,ow=.016)=>S.geo(L,pal,ow);
 const area=p=>p.reduce((a,[x,y],i)=>{const [X,Y]=p[(i+1)%p.length];return a+x*Y-X*y},0);
 // a plate seen from the side: pts [z, y], from x0 to x1; m: and on the other side
 const side=(b,c,pts,x0,x1,o={})=>{let q=pts.map(([z,y])=>[-z,y]);if(area(q)<0)q.reverse();b.pr(c,q,x0,x1,{b:0,r:[0,CUR,0],...o})};
 // a plate seen from ahead: pts [x, y], from z0 to z1
 const front=(b,c,pts,z0,z1,o={})=>{let q=pts;if(area(q)<0)q=q.slice().reverse();b.pr(c,q,z0,z1,{b:0,...o})};
 const riv=(b,L,s=.05,c='N')=>{if(far)return;for(const [x,y,z] of L)b.bx(c,x,y,z,s,s,s,{o:0})};
 const row=(n,a,b2)=>[...Array(n)].map((_,i)=>a.map((v,j)=>v+(b2[j]-v)*i/(n-1)));
 const both=L=>[...L,...L.map(([x,y,z])=>[-x,y,z])];
 const seal=(b,at,yaw,r,ink)=>b.at(at,[0,yaw,0],()=>P.seal(b,r,{under:'P',worn:far?0:7,seed:7,big:!far&&r>.5,ink}));
 // hazard stripes on a side: z from a to e, y from h0 to h1
 const haz=(b,x,a,e,h0,h1,n)=>{for(const s of [1,-1])for(let i=0;i<n;i++){const w=(e-a)/n,z=a+i*w;side(b,i%2?'K':'H',[[z,h0],[z+w,h0],[z+w+.14,h1],[z+.14,h1]],s>0?x:-x-.012,s>0?x+.012:-x,{o:0})}};
 const wheel=(r,w,hub='N')=>draw(b=>{const n=far?10:16;b.co('K',[-w/2,0,0],[w/2,0,0],r,r,{n});b.co('D',[-w/2-.01,0,0],[w/2+.01,0,0],r*.66,r*.66,{n,o:0});b.co(hub,[-w/2-.035,0,0],[w/2+.035,0,0],r*.36,r*.36,{n:8,o:.5});if(!far){for(let i=0;i<n;i++){const a=i/n*PI*2;b.at([0,Math.cos(a)*r,Math.sin(a)*r],[a,0,0],()=>b.bx('K',0,0,0,w*.96,.05,.10,{o:0}))}for(let i=0;i<6;i++){const a=i/6*PI*2;for(const s of [1,-1])b.bx('M',s*(w/2+.02),Math.cos(a)*r*.52,Math.sin(a)*r*.52,.02,.055,.055,{o:0})}}},far);
 // one shape of a body and its wheels [x, y, z, radius]; the wheels turn with uRoll
 const built=(L,W,w)=>{const A=[[geo(L),null,[0,0,0]]];if(W.length){const g=geo(w);for(const [x,y,z,r] of W)A.push([g,new THREE.Matrix4().makeTranslation(x,y,z),[y,z,r]])}return K.join(A,'wh',3)};
 // ---- the troop truck, 8.8 m. open: the lead one, whose cab can be looked into and sat in; cargo: a flat bed under a tarpaulin instead of the canvas
 const TR={floor:1.12,seat:.55,rowF:1.36,rowB:.42,hinge:[-1.17,2.26],strapZ:-2.35};
 const doorF=(b,s)=>{side(b,'P',[[1.06,1.10],[1.06,1.99],[2.26,1.99],[2.26,1.10]],s>0?1.13:-1.21,s>0?1.21:-1.13,{});b.bx('Q',s*1.17,2.01,1.66,.11,.05,1.22,{o:.6});side(b,'P-',[[1.16,1.20],[1.16,1.90],[2.16,1.90],[2.16,1.20]],s>0?1.21:-1.216,s>0?1.216:-1.21,{o:0});
  riv(b,[...row(6,[s*1.215,1.15,1.13],[s*1.215,1.15,2.19]),...row(6,[s*1.215,1.945,1.13],[s*1.215,1.945,2.19])],.035);b.bx('M',s*1.235,1.80,1.24,.03,.045,.18,{o:.5});b.bx('N',s*1.115,1.66,1.30,.03,.04,.30,{o:.5});seal(b,[s*1.222,1.54,1.68],s*CUR,.25)};
 const truck=(b,o={})=>{const op=!far;
  // frame, steps, tank, bumper
  b.bx('Q',0,.86,-.3,.95,.22,8.3);b.bx('Q',0,.84,4.06,2.44,.36,.22);haz(b,0,0,0,0,0,0);for(let i=0;i<8;i++)front(b,i%2?'K':'H',[[-1.2+i*.3,.70],[-.9+i*.3,.70],[-.82+i*.3,.98],[-1.12+i*.3,.98]].map(([x,y])=>[Math.min(1.2,x),y]),4.17,4.185,{o:0});
  for(const s of [1,-1]){b.bx('Q',s*1.08,.60,1.62,.36,.07,1.05);b.bx('N',s*1.24,.60,1.62,.03,.09,1.05,{o:0});if(op)b.bx('D',s*1.0,.80,1.62,.06,.36,.9,{o:.4});b.bx('Q',s*1.02,.80,-.55,.42,.48,1.0);if(op)for(const z of [-.85,-.25])b.bx('N',s*1.02,.80,z,.44,.50,.05,{o:.4})}
  // the nose: a riveted hood, black wings over the wheels, a barred grille
  side(b,'P',[[2.36,1.02],[2.36,2.04],[3.72,1.86],[3.98,1.62],[3.98,1.02]],-.80,.80);b.bx('P+',0,1.985,3.0,.62,.03,1.0,{r:[.13,0,0],o:.5});for(let i=0;i<7;i++)b.bx('N',-.54+i*.18,1.31,4.0,.07,.52,.05,{o:.4});
  for(const s of [1,-1]){side(b,'Q',[[2.42,1.02],[2.42,1.16],[2.72,1.34],[3.86,1.34],[4.0,1.10],[4.0,1.0],[3.84,1.20],[2.80,1.20],[2.62,1.02]],s>0?.80:-1.24,s>0?1.24:-.80);b.at([s*1.03,1.44,3.9],[0,0,0],()=>{b.co('Q',[0,0,-.14],[0,0,.06],.13,.15,{n:far?6:10});b.co('W',[0,0,.055],[0,0,.07],.115,.115,{n:far?6:10,o:0})});riv(b,row(6,[s*.805,1.92,2.5],[s*.805,1.76,3.68]),.045);riv(b,row(6,[s*.805,1.12,2.5],[s*.805,1.12,3.8]),.045);
   if(op){for(let i=0;i<5;i++)b.bx('K',s*.808,1.56,2.72+i*.17,.02,.24,.07,{o:0,r:[.25,0,0]})}}
  seal(b,[0,1.68,4.0],0,.20);
  // the cab: floor, back, roof, posts; the doors
  b.bx('Q',0,1.06,1.16,2.34,.10,2.44);if(!o.noBack)b.bx('P',0,1.95,.03,2.40,1.72,.09);b.bx('P',0,2.86,1.10,2.46,.10,2.44,{t:[.96,.96]});b.bx('Q',0,2.79,1.10,2.42,.05,2.36,{o:.5});if(op){b.bx('P-',0,2.915,1.1,1.5,.012,1.4,{o:0});riv(b,both(row(8,[1.14,2.915,.1],[1.14,2.915,2.1])),.045)}
  for(const s of [1,-1]){b.bx('Q',s*1.17,1.01,1.16,.12,.14,2.46,{o:.6});side(b,'P',[[.06,1.08],[.06,1.99],[.98,1.99],[.98,1.08]],s>0?1.12:-1.20,s>0?1.20:-1.12);b.bx('Q',s*1.16,2.01,.52,.11,.05,.92,{o:.6});for(const z of [.10,1.01])b.bx('P',s*1.16,2.38,z,.09,.80,.09,{o:.7});b.co('P',[s*1.14,1.99,2.29],[s*1.11,2.82,2.16],.05,.05,{n:6,o:.7});
   riv(b,[...row(5,[s*1.205,1.15,.14],[s*1.205,1.15,.90]),...row(5,[s*1.205,1.92,.14],[s*1.205,1.92,.90])],.035);if(!(o.open&&s<0))doorF(b,s);
   if(!o.open)for(const [a,e] of [[.15,.96],[1.06,2.12]])side(b,'K',[[a,2.03],[a,2.77],[e,2.77],[e+(e>2?.1:0),2.03]],s>0?1.145:-1.155,s>0?1.155:-1.145,{o:0});
   // mirrors, a grab rail behind the door
   if(op){b.co('Q',[s*1.17,2.10,2.33],[s*1.42,2.16,2.42],.018,.018,{n:5,o:.4});b.bx('Q',s*1.46,2.26,2.42,.10,.34,.04,{o:.6});b.co('M',[s*1.235,1.50,1.01],[s*1.235,2.30,1.01],.018,.018,{n:6,o:.5});for(const y of [1.50,2.30])b.bx('M',s*1.215,y,1.01,.05,.04,.04,{o:.3})}}
  b.bx('P',0,1.55,2.34,2.34,1.0,.10);b.bx('Q',0,2.03,2.31,2.30,.07,.13,{o:.6});b.bx('P',0,2.77,2.17,2.28,.10,.10,{o:.6});b.co('Q',[0,2.05,2.30],[0,2.75,2.18],.030,.030,{n:5,o:.6});
  if(!o.open)front(b,'K',[[-1.08,2.05],[1.08,2.05],[1.06,2.74],[-1.06,2.74]],2.20,2.21,{o:0});
  if(o.open){// what is inside: seats, bench, dash, pedals hump
   // (the two front seats are a thing of their own: lead)
   b.bx('B-',0,1.42,.40,2.16,.15,.52,{o:.7});b.bx('D',0,1.24,.40,2.1,.22,.44,{o:.5});if(!o.noBack)b.bx('B-',0,1.84,.125,2.16,.62,.10,{o:.7});
   b.bx('Q',0,1.86,2.17,2.20,.26,.26);b.bx('Q-',0,1.98,2.10,2.0,.03,.22,{o:.4});for(const x of [.38,.52,.66])b.co('W',[x,1.91,2.035],[x,1.91,2.028],.045,.045,{n:10,o:.6});for(const x of [.38,.52,.66])b.bx('J',x,1.925,2.022,.008,.045,.006,{o:0,r:[0,0,x*3]});b.bx('D',-.55,1.86,2.033,.56,.14,.012,{o:.5});b.bx('M',-.55,1.90,2.02,.12,.02,.02,{o:.3});for(let i=0;i<4;i++)b.bx('N',-.06+i*.05,1.88,2.03,.025,.05,.02,{o:.3});
   b.bx('D',0,1.20,1.75,.24,.16,.60,{o:.5});b.co('N',[.02,1.28,1.62],[.06,1.52,1.56],.012,.012,{n:5,o:.4});b.el('K',.06,1.54,1.555,.030,.030,.030,{o:.5})}
  // the bed
  b.bx('N',0,1.24,-2.36,2.36,.10,4.56);for(const s of [1,-1]){b.bx('P',s*1.20,1.58,-2.36,.08,.62,4.56);b.bx('Q',s*1.21,1.91,-2.36,.11,.06,4.60,{o:.6});for(let i=0;i<6;i++)b.bx('Q',s*1.255,1.56,-.18-i*.872,.05,.70,.10,{o:.6});riv(b,[...row(14,[s*1.245,1.34,-.3],[s*1.245,1.34,-4.5]),...row(14,[s*1.245,1.82,-.3],[s*1.245,1.82,-4.5])],.035);side(b,'K',[[-1.35,.98],[-1.35,1.14],[-4.45,1.14],[-4.45,.98],[-4.3,1.10],[-1.5,1.10]],s>0?.8:-1.24,s>0?1.24:-.8,{o:0});b.bx('K',s*1.0,.78,-4.55,.40,.56,.03,{o:.4});b.bx('V',s*.95,1.40,-4.70,.18,.09,.02,{o:.4})}
  b.bx('P',0,1.58,-4.64,2.40,.62,.08);b.bx('Q',0,1.91,-4.64,2.44,.06,.11,{o:.6});seal(b,[0,1.58,-4.685],PI,.24);
  b.co('N',[1.02,1.3,.0-.12],[1.02,3.15,-.12],.07,.07,{n:far?5:8});b.co('K',[1.02,3.15,-.12],[1.02,3.28,-.20],.07,.06,{n:far?5:8});
  if(o.cargo){// crates under a tarpaulin: an uneven load, pulled down by straps (one of them is loose: a thing of its own)
   const H=[[-.35,2.55],[-1.45,2.62],[-1.5,2.95],[-3.1,2.98],[-3.15,2.62],[-4.45,2.60]];side(b,'O',[[-.28,1.90],...H,[-4.50,1.90]],-1.13,1.13);side(b,'O',[[-.28,1.90],[-.30,2.05],[-4.48,2.05],[-4.50,1.90]],-1.15,1.15,{o:.4});
   for(const z of [-.9,-3.75]){b.bx('T',0,z>-1?2.60:2.635,z,2.30,.03,.10,{o:.3});for(const s of [1,-1])b.bx('T',s*1.155,2.26,z,.025,.72,.10,{o:.3})}b.bx('T',0,2.995,TR.strapZ,2.28,.03,.10,{o:.3});b.bx('T',1.155,2.44,TR.strapZ,.025,1.10,.10,{o:.3});
   for(const s of [1,-1])for(const z of [-.9,-3.75,...(s>0?[TR.strapZ]:[])]){b.bx('M',s*1.27,1.86,z,.07,.16,.13,{o:.5})}b.bx('M',-1.30,1.50,TR.strapZ,.08,.18,.15,{o:.5});b.bx('N',-1.30,1.60,TR.strapZ,.05,.05,.24,{o:.4});
  }else{const H=[[-1.16,1.92],[1.16,1.92],[1.16,2.80],[.84,3.20],[-.84,3.20],[-1.16,2.80]];front(b,'D',H,-4.58,-.16);if(op)for(let i=0;i<5;i++)front(b,'Q',H.map(([x,y])=>[x*1.016,y<2?y:y+.022]),-.36-i*1.0,-.26-i*1.0,{o:.5});else for(let i=0;i<3;i++)front(b,'Q',H.map(([x,y])=>[x*1.016,y<2?y:y+.022]),-.9-i*1.4,-.75-i*1.4);
   for(const s of [1,-1])b.at([s*1.184,2.40,-2.31],[0,s*CUR,0],()=>P.seal(b,.34,{ink:'T',under:'D',worn:far?0:5,seed:4,big:false}))}
 };
 const TW=[3.30,-2.02,-3.42].flatMap(z=>[1,-1].map(s=>[s*1.02,.55,z,.55]));
 // ---- the eight-wheeled carrier
 const carrier=b=>{const op=!far;side(b,'Q',[[-3.55,.95],[-3.4,1.5],[3.0,1.5],[3.85,1.15],[3.6,.78],[-3.4,.78]],-.88,.88);
  side(b,'P',[[-3.62,1.38],[-3.35,2.62],[1.9,2.72],[3.15,2.02],[3.9,1.58],[3.7,1.36]],-1.22,1.22);side(b,'P+',[[-3.2,2.66],[-3.15,2.74],[1.75,2.80],[1.85,2.74]],-1.0,1.0,{o:.6});
  for(const s of [1,-1]){side(b,'Q',[[-3.5,1.30],[-3.5,1.44],[3.75,1.44],[3.75,1.30]],s>0?1.1:-1.36,s>0?1.36:-1.1,{o:.7});side(b,'P',[[-2.9,1.56],[-2.75,2.34],[1.2,2.40],[2.1,1.96],[2.2,1.56]],s>0?1.22:-1.30,s>0?1.30:-1.22,{o:.7});riv(b,[...row(12,[s*1.305,1.63,-2.75],[s*1.305,1.63,2.05]),...row(10,[s*1.305,2.27,-2.65],[s*1.305,2.32,1.1])],.045);if(op){side(b,'D',[[-1.2,1.50],[-1.15,2.24],[-.2,2.26],[-.2,1.50]],s>0?1.30:-1.325,s>0?1.325:-1.30,{o:.6});b.bx('M',s*1.335,1.9,-.34,.03,.05,.16,{o:.4})}seal(b,[s*(op?1.305:1.305),1.97,.72],s*CUR,.27);side(b,'K',[[2.05,2.06],[2.05,2.28],[2.62,2.18],[2.72,2.06]],s>0?1.222:-1.226,s>0?1.226:-1.222,{o:0});
   b.co('N',[s*1.05,2.3,-3.45],[s*1.05,2.9,-3.55],.08,.08,{n:far?5:8});b.bx('W',s*1.0,1.74,3.60,.22,.13,.05,{r:[-.5,0,0],o:.5})}
  haz(b,1.302,2.62,3.62,1.40,1.56,6);b.at([0,2.40,2.50],[-.95,0,0],()=>{b.bx('K',0,0,.0,1.7,.03,.30,{o:0})});b.at([0,2.38,2.53],[-1.04,0,0],()=>{});front(b,'K',[[-.9,2.12],[.9,2.12],[.82,2.34],[-.82,2.34]],2.0,2.74,{o:.4});b.bx('V',0,2.24,2.745,1.5,.07,.02,{o:0});
  b.co('Q',[0,2.78,-.4],[0,3.02,-.4],.62,.55,{n:far?8:12});b.bx('Q',0,3.16,-.25,.44,.30,.8);b.co('N',[0,3.18,.1],[0,3.18,1.7],.05,.045,{n:far?5:8});b.co('K',[0,3.18,1.7],[0,3.18,1.9],.075,.075,{n:far?5:8,o:.6});b.bx('P',0,3.33,-.3,.5,.05,.7,{o:.5});b.co('N',[-.9,2.74,-2.7],[-1.05,4.5,-2.95],.018,.008,{n:4,o:.4});if(op){b.bx('O',0,2.90,-2.3,1.6,.26,.8);for(const x of [-.5,.5])b.bx('K',x,2.91,-2.3,.07,.28,.83,{o:.3})}};
 const CW=[2.55,1.05,-.95,-2.45].flatMap(z=>[1,-1].map(s=>[s*1.10,.60,z,.60]));
 // ---- the tank (dTank5): long skirts over its tracks, hazard nose, an angular turret, a gauss gun with coil rings, two stacks and a mast at the back
 const tank=b=>{const op=!far;for(const s of [1,-1]){side(b,'K',[[-3.45,.62],[-3.0,.06],[2.75,.06],[3.5,.66],[3.2,1.05],[-3.2,1.05]],s>0?.95:-1.62,s>0?1.62:-.95);if(op)for(let i=0;i<5;i++){const a=.69,q=i/4;b.at([s*1.285,.10+q*.50,2.80+q*.62],[-a,0,0],()=>b.bx('D',0,-.03,0,.66,.05,.07,{o:0}))}
   side(b,'P',[[-3.6,.74],[-3.5,1.46],[2.5,1.54],[3.72,1.16],[3.35,.74]],s>0?1.60:-1.76,s>0?1.76:-1.60);riv(b,[...row(14,[s*1.765,.83,-3.35],[s*1.765,.83,2.0]),...row(14,[s*1.765,1.37,-3.3],[s*1.765,1.43,2.0])],.05);if(op)for(const z of [-1.9,-.2,1.4])side(b,'P-',[[z,.78],[z-.05,1.44],[z+.0,1.44],[z+.05,.78]],s>0?1.76:-1.768,s>0?1.768:-1.76,{o:0});for(let i=0;i<3;i++)side(b,'W',[[-2.9+i*.26,1.02],[-2.9+i*.26,1.24],[-2.74+i*.26,1.24],[-2.74+i*.26,1.02]],s>0?1.76:-1.77,s>0?1.77:-1.76,{o:0});if(op)side(b,'N',[[-.95,.95],[-.95,1.30],[-.45,1.30],[-.45,.95]],s>0?1.76:-1.79,s>0?1.79:-1.76,{o:.5});
   b.co('N',[s*.7,1.7,-3.0],[s*.7,2.5,-3.1],.11,.11,{n:far?5:8});b.co('K',[s*.7,2.5,-3.1],[s*.7,2.55,-3.1],.12,.12,{n:far?5:8,o:.4})}
  haz(b,1.762,2.30,3.20,.78,1.26,6);side(b,'Q',[[-3.35,.85],[-3.2,1.82],[1.8,1.92],[3.8,1.18],[3.5,.78]],-1.5,1.5);side(b,'P',[[1.9,1.90],[1.9,1.93],[3.7,1.25],[3.7,1.2]],-1.2,1.2,{o:.5});for(const s of [1,-1])b.bx('W',s*1.25,1.42,3.28,.2,.12,.08,{r:[-.4,0,0],o:.5});
  side(b,'Q',[[-2.0,1.85],[-1.65,2.78],[-.5,3.02],[1.25,2.92],[1.85,2.25],[1.45,1.85]],-1.02,1.02);side(b,'P',[[-1.74,2.42],[-1.62,2.82],[-.5,3.08],[1.28,2.97],[1.60,2.54]],-1.10,1.10,{o:.8});riv(b,both([...row(7,[1.105,2.50,-1.55],[1.105,2.60,1.35]),...row(5,[1.105,2.84,-1.3],[1.105,2.90,1.1])]),.05);
  for(const s of [1,-1])seal(b,[s*1.106,2.70,-.35],s*CUR,.19);b.bx('Q',.35,3.16,.35,.72,.28,.72);b.bx('V',.35,3.18,.72,.44,.07,.02,{o:0});b.co('D',[-.42,3.02,-.4],[-.42,3.12,-.4],.34,.32,{n:far?7:12});
  b.co('Q',[0,2.45,1.4],[0,2.45,2.2],.30,.24,{n:far?6:10});b.co('N',[0,2.45,2.1],[0,2.45,4.75],.13,.12,{n:far?6:10});for(const z of [2.7,3.15,3.6])b.co('P',[0,2.45,z],[0,2.45,z+.12],.19,.19,{n:far?6:10,o:.6});b.bx('Q',0,2.45,4.85,.34,.34,.5);if(op)for(const s of [1,-1])b.bx('K',s*.172,2.45,4.85,.01,.14,.28,{o:0});b.co('N',[-.7,2.8,-1.5],[-.85,4.6,-1.8],.02,.01,{n:4,o:.4})};
 // ---- the walker (dTitan5), 8 m: a riveted hull with a visor slit, a rocket box on one shoulder, a stack on its back, a heavy gun low on its right, legs that bend backwards
 const wBody=b=>{const op=!far,n=far?6:10;b.bx('Q',0,4.15,-.1,1.7,.5,1.5);b.co('N',[-1.3,4.1,-.1],[1.3,4.1,-.1],.34,.34,{n});
  side(b,'P',[[-1.95,4.45],[-1.85,5.9],[-.9,6.55],[1.25,6.35],[2.25,5.45],[1.75,4.45]],-1.25,1.25);side(b,'P+',[[-.8,6.52],[-.8,6.60],[1.1,6.43],[1.15,6.36]],-.95,.95,{o:.5});front(b,'Q',[[-1.0,4.55],[1.0,4.55],[1.05,5.25],[-1.05,5.25]],1.5,2.14,{o:.8});front(b,'K',[[-.92,5.52],[.92,5.52],[.8,5.86],[-.8,5.86]],1.5,2.16,{o:.5});b.bx('V',0,5.70,2.165,1.35,.10,.02,{o:0});
  for(const s of [1,-1]){riv(b,[...row(8,[s*1.255,4.60,-1.7],[s*1.255,4.60,1.6]),...row(7,[s*1.255,5.80,-1.65],[s*1.255,5.90,1.45])],.07);seal(b,[s*1.258,5.22,-.15],s*CUR,.46)}haz(b,1.256,1.2,1.95,4.60,5.0,4);for(let i=0;i<6;i++)front(b,i%2?'K':'H',[[-.9+i*.3,4.62],[-.6+i*.3,4.62],[-.5+i*.3,4.84],[-.8+i*.3,4.84]],2.14,2.15,{o:0});
  b.bx('Q',0,5.55,-2.2,1.5,1.9,.6);for(const s of [1,-1]){b.co('N',[s*.45,6.4,-2.2],[s*.45,7.0,-2.35],.15,.15,{n});b.bx('V',s*.45,5.5,-2.51,.14,1.1,.02,{o:0})}
  b.bx('Q',.95,7.05,-.35,1.1,.9,1.9);b.bx('P',.95,7.53,-.35,1.16,.10,1.94,{o:.6});for(let i=0;i<6;i++)b.bx('K',.66+(i%3)*.29,6.88+(i/3|0)*.34,.605,.19,.19,.02,{o:0});b.co('N',[-.7,6.5,-1.2],[-1.0,8.3,-1.5],.028,.012,{n:4,o:.4});
  // the gun on its right, a plated arm on its left
  b.co('N',[-1.2,5.0,.1],[-1.75,5.0,.1],.36,.36,{n});side(b,'Q',[[-.7,4.55],[-.6,5.45],[1.2,5.35],[1.5,4.95],[1.3,4.55]],-2.25,-1.62);b.co('N',[-1.94,4.95,1.2],[-1.94,4.95,4.0],.19,.17,{n});for(const z of [1.8,2.4,3.0])b.co('P',[-1.94,4.95,z],[-1.94,4.95,z+.2],.27,.27,{n,o:.6});b.bx('Q',-1.94,4.95,4.15,.5,.5,.75);b.bx('K',-1.94,4.95,4.53,.24,.24,.02,{o:0});for(let i=0;i<4;i++)side(b,i%2?'K':'H',[[.3+i*.2,4.62],[.5+i*.2,4.62],[.6+i*.2,5.2],[.4+i*.2,5.2]],-2.262,-2.25,{o:0});
  b.co('N',[1.2,5.0,.1],[1.65,5.0,.1],.34,.34,{n});side(b,'P',[[-.75,4.2],[-.6,5.6],[.5,5.7],[1.0,5.0],[.7,4.1]],1.6,1.86);riv(b,row(6,[1.865,4.4,-.5],[1.865,5.4,-.4]),.06)};
 const TL=1.95,TS=2.35,wTh=b=>{b.co('N',[-.34,0,0],[.34,0,0],.36,.36,{n:far?6:10});b.bx('Q',0,-TL/2,0,.42,TL,.50,{o:.8});side(b,'P',[[-.36,-.25],[-.42,-1.55],[.1,-1.7],[.38,-1.3],[.36,-.2]],-.27,.27,{o:.7});b.co('M',[.30,-.35,-.28],[.30,-1.55,-.22],.05,.05,{n:5,o:.4})},
  wSh=b=>{b.co('N',[-.32,0,0],[.32,0,0],.30,.30,{n:far?6:10});b.bx('Q',0,-TS/2,0,.34,TS,.38,{o:.8});side(b,'P',[[.05,-.15],[.34,-.45],[.28,-1.75],[-.02,-1.9],[-.20,-.5]],-.25,.25,{o:.7});b.co('M',[0,-.2,-.25],[0,-1.9,-.2],.05,.05,{n:5,o:.4})},
  wFt=b=>{b.co('N',[-.30,0,0],[.30,0,0],.22,.22,{n:far?6:10});side(b,'Q',[[-.75,-.45],[-.6,-.12],[.35,-.05],[1.0,-.28],[1.05,-.45]],-.50,.50);side(b,'P',[[-.4,-.13],[-.3,0],[.3,.02],[.8,-.2]],-.36,.36,{o:.7});if(!far)for(const x of [-.34,0,.34])b.bx('K',x,-.40,1.08,.20,.12,.16,{o:.5})};
 const cache={},part=(k,f)=>cache[k]||(cache[k]=f());
 const two=(k,f)=>({near:part(k+'n',()=>f(0)),far:part(k+'f',()=>f(1))});
 const GEO={truck:()=>two('truck',lo=>built(draw(b=>truck(b),lo),TW,(far=lo,wheel(.55,.40)))),cargo:()=>two('cargo',lo=>built(draw(b=>truck(b,{cargo:1}),lo),TW,(far=lo,wheel(.55,.40)))),carrier:()=>two('carrier',lo=>built(draw(carrier,lo),CW,(far=lo,wheel(.60,.38)))),
  tank:()=>two('tank',lo=>built(draw(tank,lo),[-2.55,-1.5,-.45,.6,1.65,2.7].flatMap(z=>[1,-1].map(s=>[s*1.33,.44,z,.38])),(far=lo,wheel(.38,.60)))),wb:()=>two('wb',lo=>built(draw(wBody,lo),[])),wt:()=>two('wt',lo=>built(draw(wTh,lo),[])),ws:()=>two('ws',lo=>built(draw(wSh,lo),[])),wf:()=>two('wf',lo=>built(draw(wFt,lo),[]))};
 // what stands for a shape: the near or the far one, by how far the camera is
 const lod=k=>{const q=GEO[k](),g=new THREE.Group(),n=K.mesh(q.near,K.veh,K.vehSh),f=K.mesh(q.far,K.veh,K.vehSh);n.children[0].geometry=f.children[0].geometry=q.far.userData.sh2;n.frustumCulled=f.frustumCulled=true;g.add(n,f);return {g,near:v=>{n.visible=v;f.visible=!v}}};
 const vehicle=(kind,near=34)=>{const g=new THREE.Group(),v={kind,g,len:kind==='tank'?7:8.6};S.scene.add(g);if(kind!=='walker'){const o=lod(kind);g.add(o.g);v.fit=d=>o.near(d<near);v.bob=(t,k)=>{o.g.position.y=(Math.sin(t*6.1)*.010+Math.sin(t*3.9+1)*.012)*k;o.g.rotation.x=Math.sin(t*3.1)*.0035*k}}
  else{// its legs reach for the ground: a foot stays where it is set down. step(d): metres covered
   const B=lod('wb'),L=[1,-1].map(s=>{const t=lod('wt'),h=lod('ws'),f=lod('wf');t.g.add(h.g);h.g.position.y=-TL;h.g.add(f.g);f.g.position.y=-TS;t.g.position.set(s*.78,4.1,-.1);g.add(t.g);return [s,t,h,f]});g.add(B.g);v.fit=d=>{for(const o of [B,...L.flatMap(l=>l.slice(1))])o.near(d<near*1.4)};
   // (standing is one moment of the walk: both feet down, one ahead. k: which)
   v.step=(d,t=0,k=0,ST=2.3)=>{const cy=d/(2*ST)+.37+k*.5,bob=-.16-.10*Math.cos(cy*4*PI);B.g.position.y=bob+Math.sin(t*1.3)*.012;B.g.rotation.z=.030*Math.sin(cy*2*PI);B.g.rotation.x=.02*Math.sin(cy*4*PI+.6);
    for(const [s,th,sh,ft] of L){const f=((cy+(s>0?.20:.70))%1+1)%1,du=.64,LL=ST*du;let z,y=.45,p=0;if(f<du)z=LL-2*LL*f/du;else{const q=(f-du)/(1-du),e=q*q*(3-2*q);z=-LL+2*LL*e;y+=.75*Math.sin(q*PI);p=.35*Math.sin(q*PI)}
     const hy=4.1+bob-y,dz=z+.1,l=Math.min(TL+TS-.02,Math.hypot(hy,dz)),a=Math.atan2(dz,hy),c=Math.acos(Math.max(-1,Math.min(1,(TL*TL+l*l-TS*TS)/(2*TL*l)))),e=Math.acos(Math.max(-1,Math.min(1,(TL*TL+TS*TS-l*l)/(2*TL*TS))));
     th.g.position.y=4.1+bob;th.g.rotation.x=-a+c;/* the knee goes back */sh.g.rotation.x=-(PI-e);ft.g.rotation.x=-(th.g.rotation.x+sh.g.rotation.x)+p}return Math.floor(cy*2+.4)};v.step(0)}
  return v};
 // ---- the lead truck: its cab open, its passenger's door and its steering wheel things of their own
 const lead=()=>{const g=new THREE.Group(),body=K.mesh(part('ln',()=>built(draw(b=>truck(b,{open:1,noBack:1}),0),TW,(far=0,wheel(.55,.40)))),K.veh,K.vehSh);body.children[0].geometry=GEO.truck().far.userData.sh2;S.scene.add(g);const in2=new THREE.Group();in2.add(body);g.add(in2);
  const back=K.mesh(part('lb',()=>built(draw(b=>{b.bx('P',0,1.95,.03,2.40,1.72,.09);b.bx('B-',0,1.84,.125,2.16,.62,.10,{o:.7})},0),[])),K.veh,null);in2.add(back);
  const [hx,hz]=TR.hinge,dr=K.mesh(part('ld',()=>{const L=draw(b=>doorF(b,-1),0);for(const s of L)for(let i=0;i<s.p.length;i+=3){s.p[i]-=hx;s.p[i+2]-=hz}return built(L,[])}),K.veh,K.vehSh);dr.position.set(hx,0,hz);in2.add(dr);
  const seats=K.mesh(part('lf',()=>built(draw(b=>{for(const x of [-.55,.55]){b.bx('B-',x,1.42,1.40,.66,.15,.52,{o:.7});b.bx('D',x,1.24,1.40,.56,.22,.44,{o:.5});b.bx('B-',x,1.77,1.055,.64,.62,.12,{t:[.92,1],o:.7});b.bx('D',x,1.77,.985,.58,.56,.03,{o:.4})}},0),[])),K.veh,null);in2.add(seats);
  const wg=new THREE.Group(),R=.205;wg.position.set(.55,1.905,1.845);wg.rotation.x=.62;wg.add(K.mesh(part('lw',()=>built(draw(b=>{const n=18;for(let i=0;i<n;i++){const a=i/n*PI*2,c=(i+1)/n*PI*2;b.co('K',[Math.cos(a)*R,Math.sin(a)*R,0],[Math.cos(c)*R,Math.sin(c)*R,0],.0135,.0135,{n:6,o:.5})}b.co('N',[0,0,0],[0,0,.14],.030,.036,{n:8});b.bx('N',0,0,.004,R*1.94,.030,.014,{o:.4});b.bx('N',0,-R/2,.004,.030,R*.96,.014,{o:.4});b.co('Q',[0,0,-.012],[0,0,.0],.045,.05,{n:10,o:.5})},0),[])),K.veh,null));in2.add(wg);
  return {kind:'lead',g,in2,body,back,seats,wheel:wg,R,dr,door(k){dr.rotation.y=k*1.20},fit(){},bob(t,k){in2.position.y=(Math.sin(t*6.1)*.010+Math.sin(t*3.9+1)*.012)*k;in2.rotation.x=Math.sin(t*3.1)*.0035*k}}};
 return {vehicle,lead,wheel:(r,w,lo)=>{far=lo?1:0;return wheel(r,w)},haz,seal,TR,GEO,pal,geo,draw,side,front,riv,row}};
})();
