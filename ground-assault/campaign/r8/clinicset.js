// Solo Op campaign, mission 1: what the mission changes in the hospital. Nothing of the Clinic itself is touched: every change is a set of shapes laid over it (one per area and state, hidden with
// its floor like the rest of the building), with its own solids, and all of it is taken away again. Places are the plan's metres (x 0-75, z 0-42) and a floor (0-2).
// To change what lies where, change a line in SETS: b(egin): the whole mission; attack: from the attack on; late: once the lobby is won; red: the cold room at the end.
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}},PI=Math.PI;
C.clinicSet=function*(G,F){const {THREE,MAPC}=G,D=MAPC.clinic,{draw,S}=F,OX=37.5,OZ=21,r0=S.rnd(77),CN=G.CUN;
 const PAL={...CN,OR:0x8c1420,'G+':0xcfe4ea,'G-':0x9fb3ba,W:0xefece2,'wA':0xc9c3b4,'wB':0xb3ab99,'wC':0x4d463e,J:0xa3182a,C:0xa8763f,H:0xe8b84a,O:0x3d454e,M:0xa7b1bd,G:0x3f8f62,R:0x7a1019};
 // ---- pieces, drawn standing at 0,0 on the floor. Each: [shapes, solid half sizes and height or nothing]
 const quad=(b,c,x,z,w,d,r=0,y=.012)=>b.at([x,y,z],[-PI/2,0,r],()=>b.q(c,0,0,0,w,d));
 const blob=(b,c,x,z,r,sd=1,y=.013)=>{const q=S.rnd(sd*97+x*13|0),n=11,P=[...Array(n)].map((_,i)=>{const a=i/n*2*PI,k=r*(.62+.55*q());return [Math.cos(a)*k,Math.sin(a)*k]});b.at([x,y,z],[-PI/2,0,0],()=>b.pg(c,0,P));for(let i=0;i<4;i++){const a=q()*6.28,d=r*(1.1+q()*.5),k=r*.10*(1+q());b.at([x+Math.cos(a)*d,y,z+Math.sin(a)*d],[-PI/2,0,0],()=>b.pg(c,0,[[k,0],[.3*k,k],[-k,.4*k],[-.5*k,-k]]))}};
 const K={
  // a hospital bed on its side: the mattress stands up as cover
  bed:[b=>{b.bx('W',0,.50,-.08,1.95,.92,.15);b.bx('wA',.70,.50,.02,.42,.70,.10,{o:.6});b.bx('N',0,.50,.06,2.02,.07,.07);b.bx('N',0,.10,.10,2.02,.06,.10);b.bx('N',0,.92,.10,2.02,.06,.10);for(const x of [-.95,.95]){b.bx('M',x,.52,.20,.05,.95,.05);b.bx('M',x,.52,.36,.05,.05,.34);b.co('S',[x,.20,.52],[x,.20,.58],.07,.07,{n:8});b.co('S',[x,.85,.52],[x,.85,.58],.07,.07,{n:8})}},[1.02,.30,1.02]],
  table:[b=>{b.bx('C',0,.46,0,1.70,.90,.06);b.bx('B-',0,.46,.05,1.60,.80,.02,{o:0});for(const x of [-.72,.72])for(const y of [.12,.80])b.bx('N',x,y,.36,.05,.05,.68)},[.86,.24,1.0]],
  cart:[b=>{b.at([0,.36,0],[0,0,PI/2],()=>{b.bx('G-',0,.33,0,.62,.04,.56);b.bx('G-',0,-.30,0,.62,.04,.56);for(const x of [-.28,.28])for(const z of [-.25,.25])b.co('M',[x,-.36,z],[x,.42,z],.016,.016,{n:6});for(const x of [-.28,.28])for(const z of [-.22,.22])b.co('S',[x-.02,-.42,z],[x+.02,-.42,z],.055,.055,{n:8})});for(let i=0;i<5;i++)b.bx(i%2?'W':'J',-.7-.16*i,.05,.3-.17*i,.13,.10,.09,{r:[0,i,0]})},[.46,.34,.74]],
  bench:[b=>{b.bx('J',0,.27,-.02,1.70,.50,.10);b.bx('J',0,.06,.25,1.70,.09,.44);for(const x of [-.6,.6])b.bx('N',x,.30,-.17,.08,.42,.20)},[.88,.26,.62]],
  shelf:[b=>{for(let i=0;i<4;i++)b.bx('G-',0,.10+i*.0,-.70+i*.46,1.9,.40,.035);for(const x of [-.95,.95]){b.bx('N',x,.10,0,.05,.06,1.75);b.bx('N',x,.32,0,.05,.06,1.75)}for(let i=0;i<9;i++)b.bx(['W','C','G-','J'][i%4],-.8+.21*i,.09,.95+.18*(i%3),.18,.16,.13,{r:[0,i*1.3,0]})},[.98,.90,.40]],
  chair:[b=>{b.at([0,.22,0],[0,0,1.45],()=>{b.bx('J',0,.0,0,.42,.05,.42);b.bx('J',0,.30,-.20,.42,.40,.05);for(const x of [-.18,.18])for(const z of [-.18,.18])b.co('N',[x,0,z],[x,-.42,z],.014,.014,{n:5})})}],
  // the same chair on its feet, for whoever sits where the building has no seat (its front along +z, the seat .46 high)
  seat:[b=>{b.bx('J',0,.435,-.02,.44,.05,.44);b.bx('J',0,.74,-.235,.42,.38,.045,{r:[-.08,0,0]});for(const x of [-.18,.18])for(const z of [-.20,.17])b.co('N',[x,z<0?.60:.42,z],[x*1.08,.0,z*1.06],.015,.015,{n:6})}],
  // a folding screen, somebody behind it
  screen:[b=>{for(const [x,a] of [[-.62,.22],[0,-.22],[.62,.22]])b.at([x,0,0],[0,a,0],()=>{b.bx('wA',0,1.05,0,.60,1.62,.022);for(const y of [.6,1.05,1.5])b.bx('wB',0,y,0,.60,.012,.028,{o:0});for(const s of [-.31,.31])b.co('M',[s,.05,0],[s,1.92,0],.018,.018,{n:6});b.bx('M',0,1.90,0,.62,.03,.03);b.bx('M',0,.24,0,.62,.03,.03)})},[.95,.14,1.9]],
  // crates of bags on top of each other, by the cold room's door: the old man leans on them
  stack:[b=>{const c=(x,y,z,w,h,d,r)=>b.at([x,y,z],[0,r,0],()=>{b.bx('W',0,h/2,0,w,h,d);b.bx('wA',0,h-.02,0,w+.02,.05,d+.02);b.bx('J',0,h*.5,0,w+.006,.045,d+.006,{o:0});for(const s of [-1,1])b.bx('N',s*(w/2+.005),h*.6,0,.02,.05,.15)});c(-.31,0,.05,.58,.42,.60,0);c(.31,0,.05,.58,.42,.60,0);c(-.29,.42,.06,.56,.40,.56,.03);c(.30,.42,.07,.56,.40,.54,-.04);c(.02,.82,.08,.56,.38,.52,.05)},[1.2,.74,1.1]],
  // where something still burns: a little heap of black (the flames and the smoke: FIRES below)
  ember:[b=>{const q=S.rnd(31);for(let i=0;i<11;i++){const s=.05+.07*q();b.bx(i%4?'K':'S',(q()-.5)*.55,s*.5,(q()-.5)*.42,s*2.2,s,s*1.5,{r:[q()*.5,q()*3,q()*.5]})}for(let i=0;i<4;i++)b.co('K',[(q()-.5)*.5,.04,(q()-.5)*.4],[(q()-.5)*.6,.20+.12*q(),(q()-.5)*.5],.018,.012,{n:5});quad(b,'K',0,0,.85,.7,.4,.009)}],
  stool:[b=>{b.co('J',[-.2,.17,0],[-.12,.17,0],.17,.17,{n:10});b.co('N',[-.12,.17,0],[.34,.13,0],.022,.022,{n:6});b.co('S',[.34,.14,0],[.37,.14,0],.15,.15,{n:8})}],
  papers:[b=>{const q=S.rnd(5);for(let i=0;i<12;i++)quad(b,i%4?'W':'wA',(q()-.5)*2.6,(q()-.5)*2.0,.21,.30,q()*6,.010+i*.0006)}],
  glass:[b=>{const q=S.rnd(9);for(let i=0;i<30;i++){const x=(q()-.5)*2.8,z=(q()-.5)*1.5,s=.04+.10*q(),a=q()*6;b.at([x,.012+i*.0002,z],[-PI/2,0,a],()=>b.pg(i%3?'G+':'M',0,[[-s,-s*.4],[s*.9,-s*.2],[s*.1,s*.8]]))}}],
  rubble:[b=>{const q=S.rnd(21);for(let i=0;i<13;i++){const s=.05+.11*q();b.bx(i%3?'wA':'wB',(q()-.5)*1.9,s*.4,(q()-.5)*1.3,s*1.6,s,s*1.2,{r:[q(),q()*3,q()]})}quad(b,'wB',0,0,1.5,.9,.4,.009)}],
  tile:[b=>{b.at([0,1.15,0],[.35,0,1.05],()=>{b.bx('wA',0,0,0,1.2,.04,.6)});b.bx('W',.25,.04,.35,.9,.05,.55,{r:[0,.4,0]});b.hose('S',[[0,4.55,0],[.12,3.6,.05],[-.05,2.7,0],[.06,2.2,.03]],.014)}],
  lamp:[b=>{b.at([0,3.65,0],[0,0,.42],()=>{b.bx('wA',0,0,0,1.7,.09,.62);b.bx('W',0,-.05,0,1.55,.02,.5,{o:0})});b.hose('S',[[.72,4.58,0],[.75,4.2,0],[.70,3.98,0]],.010);b.hose('S',[[-.72,4.58,0],[-.74,3.9,0],[-.72,3.40,0]],.010)}],
  blood:[(b,n)=>blob(b,'OR',0,0,.42,n)],smear:[(b,n)=>{quad(b,'OR',0,0,.30,1.7,.1);blob(b,'OR',.05,1.0,.34,n)}],
  drip:[(b,n)=>{const q=S.rnd(n+3);for(let i=0;i<9;i++)blob(b,'OR',(q()-.5)*.4,-1.6+i*.4,.05+.05*q(),i+n)}],
  bag:[(b,n)=>{b.bx('J',0,.025,0,.15,.04,.21,{r:[0,n,0],t:[.8,.8]});b.bx('W',0,.047,.01,.09,.003,.08,{r:[0,n,0],o:0})}],
  // tall pieces and one-offs
  chain:[b=>{for(const z of [-2.6,0,2.6])b.co('N',[0,0,z],[0,2.25,z],.045,.045,{n:7});for(const y of [.35,1.2,2.1])b.bx('N',0,y,0,.05,.07,5.3);for(let i=0;i<16;i++)b.co('N-',[.02,.4,-2.4+i*.32],[.02,2.1,-2.4+i*.32],.012,.012,{n:5,o:.4});for(let i=0;i<15;i++){const z=-.75+i*.107,y=1.18-.22*Math.sin(i/14*PI);b.bx('M',.085,y,z,i%2?.03:.012,i%2?.012:.045,.105,{o:.5})}b.bx('H',.10,.90,0,.05,.11,.09);b.co('M',[.10,.97,-.025],[.10,.97,.025],.034,.034,{n:8,o:.5})},[.10,2.7,2.3]],
  // the front of a second truck, stopped half way through the roller door: nose along +x
  truck:[b=>{b.bx('K',-.92,1.95,0,.03,3.9,6.6,{o:0});b.bx('O',.35,1.05,0,2.6,.95,2.0,{t:[.97,.96]});b.bx('O',-.35,1.95,0,1.2,.95,1.9,{t:[.80,.92]});b.bx('wA',.27,1.98,0,.05,.62,1.55,{r:[0,0,.18],o:.5});for(const a of [.3,-.5,1.3,2.2])b.at([.315,2.02,.15],[0,PI/2,0],()=>b.at([0,0,0],[0,0,a],()=>b.q('W',.30,0,.01,.62,.012)));b.bx('N',1.68,.62,0,.16,.34,2.15);b.bx('S',1.66,1.12,0,.05,.46,1.35);for(let i=0;i<6;i++)b.bx('M',1.70,1.12,-.55+i*.22,.02,.40,.05,{o:0});for(const s of [1,-1]){b.co('W',[1.63,1.14,s*.80],[1.70,1.14,s*.80],.13,.13,{n:10});b.co('S',[.95,.48,s*.80],[.95,.48,s*1.08],.48,.48,{n:14});b.co('M',[.95,.48,s*1.07],[.95,.48,s*1.10],.22,.22,{n:10,o:.5})}
   b.at([1.70,1.42,.35],[0,PI/2,0],()=>{});for(const [y,z,r,w] of [[3.1,-2.2,.35,2.3],[3.3,1.9,-.28,2.6],[2.7,2.9,.6,1.5],[.5,-2.4,-.5,1.8],[1.2,2.5,.9,1.5]])b.at([.10,y,z],[r,0,.35],()=>b.bx('M',0,0,0,.05,.42,w))},[1.75,1.12,1.9]],
  lift:[b=>{b.bx('K',0,1.25,0,.03,2.5,3.0,{o:0});for(const s of [1,-1])b.bx('G-',.03,1.25,s*1.62,.06,2.6,.34);b.bx('H',.04,2.62,0,.05,.12,3.5,{o:.4})}],
  photo:[b=>{b.at([-.02,1.75,.05],[0,-PI/2,0],()=>{b.at([0,0,0],[0,0,.42],()=>{b.bx('B-',0,0,0,1.5,1.0,.05);b.q('wB',0,0,.031,1.34,.84);for(let i=0;i<5;i++)b.st('K',.1,.05,.1+Math.cos(i*1.3)*.6,.05+Math.sin(i*1.3)*.38,.033,.008,.002,{o:0})});for(const [x,y] of [[-.5,.75],[.6,-.55],[-.75,-.4]])b.co('K',[x,y,-.02],[x,y,-.012],.035,.035,{n:8,o:0})})}],
  cake:[b=>{for(let i=0;i<7;i++)b.bx(i%2?'W':'H',(i-3)*.17,.05,Math.sin(i*2)*.35,.16,.09,.14,{r:[i,.7*i,.4]});quad(b,'W',.1,.1,.6,.35,.5);for(let i=0;i<5;i++)b.hose(['J','H','G'][i%3],[[-.9+i*.3,.012,-.7],[-.5+i*.2,.03,-.1],[-.9+i*.45,.012,.7]],.012)}],
  aid:[b=>{b.bx('G',0,0,0,.36,.30,.10);b.q('W',0,0,.052,.20,.062);b.q('W',0,0,.052,.062,.20);b.bx('M',0,-.17,.01,.09,.025,.06)}],
  aidU:[b=>{b.bx('G',0,0,0,.36,.30,.03);b.bx('K',0,0,.016,.31,.25,.004,{o:0});b.at([.18,0,.012],[0,-1.2,0],()=>b.bx('G',.16,0,0,.34,.30,.02))}],
  sheet:[b=>{b.cl('W',(u,v)=>[-.9+1.8*u,.03+.05*Math.sin(u*9)*Math.sin(v*7),-.6+1.2*v],8,6,1)}],
  // the red floor of the cold room: one big flat shape with a ragged edge, darker pools on it, tracks out
  red:[b=>{const q=S.rnd(4),pts=[];const put=(x,z)=>pts.push([x-16.5+(q()-.5)*.7,-(z-9)+(q()-.5)*.7]);for(let x=1.2;x<=31;x+=1.5)put(x,1.0);for(let z=2.4;z<=16;z+=1.5)put(32.0,z);for(let x=31;x>=1.2;x-=1.5)put(x,x>13&&x<20?17.6:16.9);for(let z=15.5;z>=2;z-=1.5)put(1.0,z);b.at([0,.010,0],[-PI/2,0,0],()=>{const c=[0,0],v=[];for(let i=0;i<pts.length;i++)v.push(...c,0,...pts[(i+1)%pts.length],0,...pts[i],0);b.push(v,'OR',{o:0})});
   for(let i=0;i<26;i++)blob(b,'R',(q()-.5)*29,(q()-.5)*13.5,.5+.9*q(),i,.013+i*.0003)}],
  tracks:[(b,n)=>{for(let i=0;i<n;i++)b.at([i%2?.13:-.13,.012,-i*.42],[-PI/2,0,(i%2?-.12:.12)],()=>{b.q('OR',0,.05,0,.10,.17);b.q('OR',0,-.09,0,.085,.08)})}],
  // shelves swept bare: dark bays over the bags of a row's face, a few bags left hanging out, and what ran down. Local +z is out of the shelf
  bare:[(b,n)=>{const q=S.rnd(n);for(let i=0;i<4;i++){const w=1.0+1.3*q(),x=(q()-.5)*1.5,y=.36+i*.50;b.bx('O',x,y,.012,w,.40,.024,{o:.3});b.bx('N',x,y-.19,.03,w,.03,.05,{o:.4});for(let j=0;j<2;j++){const u=x+(q()-.5)*w*.8,h=.12+.30*q();b.at([u,y-.20-h/2,.058],[0,0,0],()=>b.q('OR',0,0,0,.02+.04*q(),h))}if(q()<.6)b.bx('J',x+(q()-.5)*w*.7,y-.10,.06,.16,.20,.05,{r:[0,0,.5-q()],o:.6})}}],
  // the bags Gideon is sticking labels on
  bags:[b=>{for(const [x,z,r] of [[-.35,-.08,.2],[-.12,.05,1.5],[.10,-.06,.4],[.30,.10,2.2],[-.30,.16,1.0]])K.bagAt(b,x,z,r)}],
  burst:[(b,n)=>{const q=S.rnd(n);for(let i=0;i<16;i++)K.bagAt(b,(q()-.5)*3.2,(q()-.5)*2.2,q()*6);for(let i=0;i<14;i++){const x=(q()-.5)*3,z=(q()-.5)*2,s=.05+.09*q();b.at([x,.03,z],[-PI/2,0,q()*6],()=>b.pg('G+',0,[[-s,-s*.4],[s,0],[0,s]]))}}],
  splash:[(b,n)=>{const q=S.rnd(n),P=[...Array(12)].map((_,i)=>{const a=i/12*2*PI,k=.30+.38*q();return [Math.cos(a)*k,Math.sin(a)*k]});b.pg('OR',0,P);for(let i=0;i<6;i++){const x=(q()-.5)*1.0,h=.3+.7*q();b.q('OR',x,-h/2,.001,.030+.02*q(),h)}for(let i=0;i<7;i++){const a=q()*6.3,d=.7+.4*q();b.q('OR',Math.cos(a)*d,Math.sin(a)*d,0,.05,.06)}}]};
 K.bagAt=(b,x,z,r)=>{b.bx('J',x,.030,z,.15,.040,.21,{r:[0,r,0],t:[.8,.8],o:.5});b.q&&b.at([x,.052,z],[-PI/2,0,r],()=>b.q('W',0,.01,0,.09,.08))};
 // ---- where. [piece, x, z, floor, turned (quarter turns are best for the solid ones), what the piece asks for, height above the floor]
 const H=PI/2,SETS={
  b:[['bags',28.35,12.05,2,.1,1,.86],['chain',18.75,38.75,1,0],['seat',61.0,21.0,1,200*PI/180],['seat',8.4,38.2,0,PI],['seat',14.2,37.9,0,PI],['seat',32,40,0,80*PI/180]],
  attack:[
   // third floor: the corridor from the cold room to Stair B
   ['cart',24.6,20.4,2,0],['table',36.0,18.2,2,H],['bed',45.5,20.6,2,H],['shelf',50.8,16.0,2,0],['tile',31,22.5,2,.5],['lamp',40,20,2,.2],['glass',21,24.8,2,0],['papers',29,20,2,.4],['papers',47,17.4,2,1.9],['rubble',34,24.2,2,1],['chair',38.5,23.6,2,.8],['glass',62,21,2,.5],['drip',53,19,2,1.2,4],
   // second floor: two fights along the corridor and round the balcony
   ['bed',61.6,18.2,1,H],['cart',57.2,16.0,1,H],['table',50.6,19.6,1,H],['bed',44.2,16.6,1,H],['cart',33.4,19.4,1,0],['bed',26.6,17.2,1,H],['table',25.2,24.6,1,0],['glass',66,20.4,1,0],['glass',55.4,29.5,1,H],['papers',48,20,1,.6],['tile',38,16,1,.8],['lamp',55,18,1,1.4],['sheet',63.4,20.0,1,.5],['blood',46,18.6,1,0,3],['smear',58.6,20.4,1,1.3,5],['rubble',30.5,15.6,1,.5],['chair',53,21,1,2],['stool',40.5,21.2,1,1],
   // the lobby: what the three of them and the others fight behind
   ['bench',30.4,30.6,0,H],['bench',33.0,37.6,0,H],['table',27.0,34.0,0,H],['cart',26.0,27.4,0,0],['table',44.0,38.2,0,H],['bench',48.6,37.0,0,0],['cart',43.6,26.6,0,H],['glass',39,40.6,0,0],['glass',36.5,41,0,.4],['glass',41.6,41,0,1.0],['papers',44,33.8,0,.7],['papers',31,35,0,2],['rubble',35.4,40,0,.4],['chair',50.6,35.6,0,1.3],['stool',29,26,0,.8],['blood',42.6,36.4,0,0,8],['lamp',30,27.5,0,.4],
   // the waiting room and the ground corridor
   ['bench',60,30.4,0,H],['chair',58,36.8,0,2],['papers',61,37,0,0],['bed',30.6,17.4,0,H],['cart',20.6,19.4,0,0],['papers',34,19,0,.3],['glass',23.6,15.0,0,0]],
  bay:[['truck',1.45,7.6,0,0],['rubble',3.8,5.0,0,.3],['rubble',4.6,9.8,0,1.4],['glass',4.4,7.6,0,H]],
  late:[
   // the desk, the party and the photo, as they are found on the way back
   ['papers',45.0,30.6,0,0],['papers',46.4,34.4,0,1.2],['papers',44.6,28.2,0,2.4],['stool',44.8,31.2,0,.4],['blood',45.0,32.6,0,0,2],['glass',45.4,29.4,0,H],['rubble',48.6,26.6,0,.9],
   ['cake',44.4,4.5,0,.3],['chair',43.2,3.4,0,.9],['chair',47.8,3.8,0,2.6],['chair',45.4,5.4,0,4],['papers',46.6,5.8,0,.5],['blood',47.2,6.8,0,0,6],['drip',46,10,0,.2,3],['table',42.4,9.0,0,.3],
   ['photo',35.86,27.3,0,0],['glass',35.1,27.3,0,H],['blood',33.6,33.4,0,0,4],['blood',28.6,37.4,0,0,5],['smear',31.4,24.0,0,.4,2],['blood',38.4,40.2,0,0,7],
   ['blood',33,18.4,1,0,1],['smear',24,20.6,1,1.5,3],['blood',70,18.8,1,0,9],['drip',66,17,1,1.4,8],['papers',69,20,1,.4],['screen',53.5,16.4,1,H],['drip',60,11.5,2,1.5,2],['blood',44,23,2,0,5],['rubble',56,22.4,2,.5]],
  red:[['red',16.5,9,2,0],['stack',12.2,15.30,2,0],['bare',4.6,3.91,2,0,20],['bare',8.6,3.91,2,0,21],['bare',5.4,7.09,2,PI,22],['bare',9.6,7.09,2,PI,23],['bare',4.4,7.91,2,0,24],['bare',10.0,7.91,2,0,25],['bare',5.0,11.09,2,PI,26],['bare',8.8,11.09,2,PI,27],['bare',6.4,11.91,2,0,28],['bare',18.2,3.91,2,0,29],['bare',22.2,3.91,2,0,30],['bare',17.6,7.09,2,PI,31],['bare',21.6,7.09,2,PI,32],['bare',18.6,7.91,2,0,33],['bare',22.6,7.91,2,0,34],['bare',17.8,11.09,2,PI,35],['bare',21.4,11.09,2,PI,36],['bare',19.4,11.91,2,0,37],['bare',22.8,11.91,2,0,38],['lift',.62,30.2,2,0],['burst',4.8,5.6,2,.3,11],['burst',12.8,9.6,2,1.4,12],['burst',17.4,5.6,2,.2,13],['burst',25.6,9.4,2,2,14],['burst',27.4,3.6,2,.8,15],['burst',8.6,14.2,2,.5,16],['burst',21.6,14.4,2,1,17],['shelf',14.4,3.6,2,.35],['cart',27.6,8.4,2,.5],['glass',14.4,7.2,2,.2],['glass',29.6,14.6,2,1],
   ['splash',16.4,.32,2,0,3,1.7],['splash',5.2,.32,2,0,8,1.5],['splash',26,.32,2,0,5,1.8],['splash',.32,8.4,2,H,6,1.6],['splash',32.7,13.4,2,-H,9,1.5],
   ['tracks',16.0,24.6,2,0,16],['tracks',17.4,22.6,2,-.35,10],['tracks',11.6,30.4,2,.25,15],['tracks',19.0,22.2,2,H,12],['smear',13.5,24.4,2,.5,3],['blood',18.4,20,2,0,4]]};
 const AID=[[24.35,23.7,2,0],[42.36,24.6,2,0],[60.4,14.4,1,0],[33.2,22.35,1,0],[23.4,28.6,0,H],[54.6,31.6,0,-H],[40.6,14.35,0,0]];
 // ---- small fires and broken lamps: [x, z, floor, 1 a fire on the floor or 0 a lamp hanging by its wires]. All stand by a wall, off everybody's way. No smoke: round puffs under a ceiling looked like
 // stones hung in the air, see-through ones like glass. Instead sparks climb from the fires and fall from the lamps, and flakes of ash drift down everywhere
 const FIRES=[[31.3,23.9,2,1],[53.0,24.8,2,1],[24.0,15.2,2,1],[73.9,20.9,1,1],[33.9,14.7,1,1],[24.1,15.0,1,1],[42.6,41.2,1,1],[24.1,33.6,0,1],[53.9,24.0,0,1],[34.9,24.0,0,1],[74.0,14.8,0,1],[73.9,3.4,2,1],[40,20,2,0],[55,18,1,0],[30,27.5,0,0],[47.5,31.8,0,0]];
 const flM=new THREE.MeshBasicMaterial({vertexColors:true}),
  flG=(()=>{const P=[],K=[],q=S.rnd(8),cone=(x,z,r,h,col)=>{const c=new THREE.Color(col),n=5,a0=q()*3,tx=x+(q()-.5)*r,tz=z+(q()-.5)*r,R=i=>[x+Math.cos(a0+i/n*2*PI)*r,h*.34,z+Math.sin(a0+i/n*2*PI)*r];for(let i=0;i<n;i++){P.push(...R(i+1),...R(i),tx,h,tz,...R(i),...R(i+1),x,.02,z);for(let j=0;j<6;j++)c.toArray(K,K.length)}};cone(0,0,.16,.56,0xe0572f);cone(.14,.05,.085,.29,0xe0572f);cone(-.13,.07,.09,.33,0xe0572f);cone(.02,-.12,.08,.25,0xe0572f);cone(.03,.115,.075,.27,0xffb52e);cone(-.10,.145,.045,.17,0xffd97a);cone(.13,.125,.045,.16,0xffd97a);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(K),3));return g})();
 const fires=FIRES.map(([x,z,f,k],i)=>{let fl=null;if(k){fl=new THREE.Mesh(flG,flM);fl.position.set(x-OX,f*5+.05,z-OZ);fl.userData.ck=G.clZone(x-OX,f*5+.5,z-OZ)}return {fl,k,x:x-OX,z:z-OZ,y:f*5,sp:i*.7}});
 // sparks and ash: two shapes for the whole building, put where the player is
 const NS=60,NA=90,emb=new THREE.InstancedMesh(new THREE.BoxGeometry(.022,.022,.022),new THREE.MeshBasicMaterial({color:0xffa033}),NS),ash=new THREE.InstancedMesh(new THREE.PlaneGeometry(.045,.030),new THREE.MeshBasicMaterial({color:0x5b534c,side:2}),NA);for(const m of [emb,ash])m.frustumCulled=false;const AR=(()=>{const q=S.rnd(77);return [...Array(NA)].map(()=>[q(),q(),q(),q()])})();
 for(const [x,z,f,k] of FIRES)if(k)SETS.attack.push(['ember',x,z,f,0]);
 // one shape per area; the solids of the pieces that have them, in the game's own terms
 const st={};function* make(k){const Z={},SO=[];for(const [n,x,z,f,r=0,a=1,y=0] of SETS[k]){const [fn,so]=K[n],key=G.clZone(x-OX,f*5+.5,z-OZ);(Z[key]=Z[key]||[]).push(b=>b.at([x-OX,f*5+y,z-OZ],[0,r,0],()=>fn(b,a)));
   if(so){let [w,d,h]=so;const q=Math.abs(Math.sin(r)),c=Math.abs(Math.cos(r)),W=w*c+d*q,E=w*q+d*c;SO.push({k:'b',x0:x-OX-W,x1:x-OX+W,z0:z-OZ-E,z1:z-OZ+E,b:f*5-.05,h:f*5+h,nw:1})}}
  const M=[];for(const key in Z){const g=S.geo(draw(b=>Z[key].forEach(q=>q(b))),PAL,.006);g.computeBoundingSphere();const m=new THREE.Mesh(g,G.em(0));m.userData.ck=+key;m.matrixAutoUpdate=false;M.push(m);yield}
  st[k]={M,SO,on:0}}
 for(const k in SETS)yield* make(k);
 const aidG=['aid','aidU'].map(k=>S.geo(draw(K[k][0]),PAL,.004)),aids=AID.map(([x,z,f,r])=>{const m=new THREE.Mesh(aidG[0],G.em(0));m.position.set(x-OX,f*5+1.35,z-OZ);m.rotation.y=r;m.updateMatrix();m.matrixAutoUpdate=false;m.userData.ck=G.clZone(x-OX,f*5+.5,z-OZ);return {m,x:x-OX,z:z-OZ,y:f*5,used:0}});
 // ---- putting it in and taking it out. Solids: into the buckets the bodies ask, a hidden box for every shot, and shut on the routing grid
 const A0={};const doors0=D.doors;let door=null;
 const hidden=new THREE.Mesh();const box=s=>{const m=new THREE.Mesh(G.boxG);m.position.set((s.x0+s.x1)/2,(s.b+s.h)/2,(s.z0+s.z1)/2);m.scale.set(s.x1-s.x0,s.h-s.b,s.z1-s.z0);m.updateMatrixWorld(true);return m};
 const bk=(s,add)=>{const B=D.sb;for(let j=Math.floor((s.z0-2-B.z0)/4);j<=Math.floor((s.z1+2-B.z0)/4);j++)for(let i=Math.floor((s.x0-2-B.x0)/4);i<=Math.floor((s.x1+2-B.x0)/4);i++){if(i<0||j<0||i>=B.nx||j>=B.nz)continue;const L=B.B[j*B.nx+i];if(add)L.push(s);else{const n=L.indexOf(s);if(n>=0)L.splice(n,1)}}};
 // the routing grid: every node a body can't stand on because of these solids is shut (NV.hz, kept shut by the map's own rule for shut doors)
 function nav(){const NV=D.NV,nd=[];for(const k in st)if(st[k].on)for(const s of st[k].SO)for(let n=0;n<NV.n;n++){const h=NV.H[n];if(h<s.b-.3||h>s.h-.2)continue;const x=G.ncx(n),z=G.ncz(n);if(x>s.x0-.42&&x<s.x1+.42&&z>s.z0-.42&&z<s.z1+.42)nd.push(n)}
  door.nd=nd;NV.hk=null;G.GFC.clear();for(const k in NV.F){NV.F[k].t=-9;NV.F[k].hk=NV.F[k].hk2=null;NV.F[k].pk=''}}
 const ob0=D.ob,sm4=new THREE.Matrix4(),sE=new THREE.Euler(),sQ=new THREE.Quaternion(),sV=new THREE.Vector3(),sS=new THREE.Vector3();
 // the loose pieces that are no cover but in the way of a fallen body: [x, z, half its size, floor height]
 const LOOSE={chair:.42,stool:.45,seat:.34,rubble:.85,tile:.8,ember:.45,shelf:.98};A0.loose=(x,z,y)=>{const L=[];for(const k in SETS)if(st[k].on)for(const [n,px,pz,f] of SETS[k])if(LOOSE[n]&&Math.abs(f*5-y)<1&&Math.hypot(px-OX-x,pz-OZ-z)<4)L.push([px-OX,pz-OZ,LOOSE[n]]);return L};

 const A=Object.assign(A0,{K,st,aids,AID,SETS,OX,OZ,
  // on: which states lie about
  set(on){if(!door){door={cl:1,nd:[],mis:1};D.doorsM=door}for(const k in st){const q=st[k],v=on.includes(k);if(v===!!q.on)continue;q.on=v;for(const m of q.M)v?D.G.add(m):D.G.remove(m);for(const s of q.SO){bk(s,v);if(v){s.m=box(s);D.ob.push(s.m)}else{const n=D.ob.indexOf(s.m);if(n>=0)D.ob.splice(n,1)}}}
   nav();D.cz=-9},
  smoke(v){for(const f of fires)if(f.fl)v?D.G.add(f.fl):D.G.remove(f.fl);for(const m of [emb,ash])v?G.scene.add(m):G.scene.remove(m);A.on=v;D.cz=-9},
  // c: where the eyes are. spark(x,y,z): a lamp spits (mission.js makes the burst and the sound)
  tick(t,c,spark){if(!A.on)return;const L=[];for(const f of fires){const d=Math.hypot(f.x-c.x,f.z-c.z),near=Math.abs(f.y+1.6-c.y)<4;if(near&&f.k&&d<26)L.push([d,f]);if(f.fl){const w=Math.sin(t*11+f.x)*.12+Math.sin(t*17+f.z)*.09;f.fl.scale.set(1.15+w*.4,1.1+w,1.15-w*.3);f.fl.rotation.y=Math.floor(t*6+f.x)*1.3}
    if(spark&&!f.k&&t>f.sp){f.sp=t+1.5+Math.random()*4.5;if(near&&d<24)spark(f.x,f.y+3.4,f.z)}}
   L.sort((a,b)=>a[0]-b[0]);const nf=Math.min(4,L.length),per=nf?NS/nf|0:0;
   for(let i=0;i<NS;i++){const j=per?i/per|0:9;if(j>=nf){emb.setMatrixAt(i,sm4.makeScale(0,0,0));continue}const f=L[j][1],[a,b,q,e]=AR[i],l=1.6+1.6*a,k=((t+b*l)%l)/l,n=Math.floor((t+b*l)/l),r=(n*.618+q)%1,s=(1-k*k)*(.7+.6*e);sE.set(t*3+a*6,t*2+b*6,0);emb.setMatrixAt(i,sm4.compose(sV.set(f.x+(r-.5)*.24+Math.sin(t*2.4+a*20)*.10*k+(q-.5)*.7*k,f.y+.25+k*(1.1+1.3*e),f.z+(e-.5)*.24+Math.cos(t*1.9+b*20)*.10*k+(r-.5)*.7*k),sQ.setFromEuler(sE),sS.setScalar(s)))}
   const W=13,H2=4.4,fr=(v,m)=>v-Math.floor(v/m)*m;for(let i=0;i<NA;i++){const [a,b,q,e]=AR[i],x=c.x-W/2+fr(a*W+t*.10+Math.sin(t*.7+b*9)*.18-c.x+W/2,W),z=c.z-W/2+fr(b*W+t*.05+Math.cos(t*.6+a*9)*.18-c.z+W/2,W),y0=Math.round((c.y-1.6)/5*4)/4*5,y=y0+fr(q*H2-t*(.16+.16*e),H2),d=Math.hypot(x-c.x,z-c.z);sE.set(t*(.6+a)+b*6,t*(.5+b)+a*6,q*6);ash.setMatrixAt(i,sm4.compose(sV.set(x,y,z),sQ.setFromEuler(sE),sS.setScalar(d<1.4?0:Math.min(1,(d-1.4)*.8)*Math.min(1,(W/2-d)*.9+.2>0?1:0)*(.6+.8*e))))}
   emb.instanceMatrix.needsUpdate=ash.instanceMatrix.needsUpdate=true},
  aid(v){for(const a of aids){v?D.G.add(a.m):D.G.remove(a.m);if(!v||v===2){a.used=0;a.m.geometry=aidG[0]}}D.cz=-9},use(a){a.used=1;a.m.geometry=aidG[1]},
  off(){A.set([]);A.smoke(0);A.aid(0);D.doorsM=null;door=null;const NV=D.NV;NV.hk=null;G.GFC.clear();for(const k in NV.F){NV.F[k].t=-9;NV.F[k].hk=NV.F[k].hk2=null}}});
 return A};
})();
