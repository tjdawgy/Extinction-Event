// Solo Op campaign: the Tithe hall, inside the hospital. A plain, clean, bright room: 14 by 11 metres, white walls, a pale stone floor, five tall windows, two rows of reclining chairs, a dark red
// line on the floor from the lobby door past every chair to the way out. Its own file, so that the hospital map can use the same room: C.HALL is the plan (plain numbers, metres, nothing of the
// stage in it), C.hall(S) builds it. East is +x, the windows are to the north (-z), the lobby door is in the west wall, the way out in the east wall. (0, 0) is the middle of the floor
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}};
C.HALL={w:14,d:11,h:5.2,x0:-7,x1:7,z0:-5.5,z1:5.5,
 // the windows: first middle, step, half width, how many, sill and top; bar: half the width of the bars in them (one upright, one across at .64 of the height)
 win:{x0:-5.2,step:2.6,hw:.80,n:5,y0:.75,y1:4.4,bar:.028,at:.64},
 door:{x:-7,z0:-.95,z1:.95,h:2.6},out:{x:7,z0:-.9,z1:.9,h:2.4},mat:{x0:-6.92,x1:-6.16,z:.66},line:{z:0,hw:.085,x0:-10.5,x1:6.86},
 // the chairs lie along x, heads to the east. s: the side of the arm that gives (1 south, -1 north: always the aisle's)
 chairs:[-4.3,-1.7,.9,3.5].flatMap(x=>[{x,z:-1.95,s:1},{x,z:1.95,s:-1}]),
 table:{x:5.2,z:-4.42,w:.76,d:.62,h:.74},stool:{x:4.50,z:-4.42,h:.46},
 sun:[.35,.42,-.84]};
C.hall=S=>{const {THREE,V,U,M}=S,H=C.HALL,P=S.P||C.props(S),g=new THREE.Group(),PI=Math.PI,add=o=>{g.add(o);return o};
 // the light of the room: sun through the glass, and a soft brightness from the windows' side on everything else. Call it for every moment that plays in here
 const light=()=>{S.sun(...H.sun);U.uSet.value=3;U.uPl.value.set(0,1,0,0);U.uPipe.value.w=0;U.uWin.value.set(1,H.z0-.12,H.win.y0,H.win.y1);U.uWinB.value.set(H.win.x0,H.win.step,H.win.hw,H.win.n);U.uWinC.value.set(H.x0-.02,H.x1,H.win.bar,0);
  U.uSun.value.set(1.10,1.06,.97);U.uShd.value.set(.905,.90,.915);U.uFill.value.set(.10,.30,-.95,.035);U.uFog.value.set(60,700,.62,0)};
 const pal=S.pal(0xdfe6e3,0xa4aeb1,0x690e17,0xf6f4ee,{R:0xc9a184,A:0,D:0x8b969a,G:0xc3ccce,'G-':0x98a3a7,B:0xb08d63,'B-':0x86684a,W:0xf7f5ef,S:0x566066,N:0x6f7a7f,K:0x2c3336,M:0xcdd4d6});
 function*build(){
  // ---- walls, ceiling, window frames: flat pieces without outlines
  {const r=P.raw(),w=0xf4f1ea,sk=0xd6d2c8,fr=0xe6e3da,W=H.win,z0=H.z0,x0=H.x0,x1=H.x1,h=H.h,t=.3;
   const xs=[];for(let i=0;i<W.n;i++)xs.push(W.x0+i*W.step);let a=x0-t;for(const x of [...xs,null]){const b=x==null?x1+t:x-W.hw;r.box(w,(a+b)/2,0,z0-t/2,b-a,h,t);if(x!=null)a=x+W.hw}
   for(const x of xs){r.box(w,x,0,z0-t/2,W.hw*2,W.y0,t);r.box(w,x,W.y1,z0-t/2,W.hw*2,h-W.y1,t);r.box(fr,x,W.y0-.05,z0+.05,W.hw*2+.16,.05,.22);
    // the frame and its bars stand in the glass, where the light is cut (stage.js winSh)
    const gz=z0-.12,b=.05;for(const s of [1,-1])r.box(fr,x+s*(W.hw-b/2),W.y0,gz,b,W.y1-W.y0,.07);for(const y of [W.y0,W.y1-b])r.box(fr,x,y,gz,W.hw*2,b,.07);r.box(fr,x,W.y0,gz,W.bar*2,W.y1-W.y0,.05);r.box(fr,x,W.y0+(W.y1-W.y0)*W.at-W.bar,gz,W.hw*2,W.bar*2,.05)}
   r.box(w,0,0,H.z1+t/2,14+t*2,h,t);
   const side=(x,D,s)=>{const X=x+s*t/2;r.box(w,X,0,(H.z0+D.z0)/2,t,h,D.z0-H.z0);r.box(w,X,0,(H.z1+D.z1)/2,t,h,H.z1-D.z1);r.box(w,X,D.h,(D.z0+D.z1)/2,t,h-D.h,D.z1-D.z0);const f=.09;for(const z of [D.z0,D.z1])r.box(fr,X,0,z,t+.06,D.h+f,f);r.box(fr,X,D.h,(D.z0+D.z1)/2,t+.06,f,D.z1-D.z0+f)};
   side(x0,H.door,-1);side(x1,H.out,1);
   // skirting
   r.box(sk,0,0,z0+.012,14,.12,.024);r.box(sk,0,0,H.z1-.012,14,.12,.024);for(const [x,D,s] of [[x0,H.door,1],[x1,H.out,-1]])for(const [p,q] of [[H.z0,D.z0-.05],[D.z1+.05,H.z1]])r.box(sk,x+s*.012,0,(p+q)/2,.024,.12,q-p);
   // the way out: two shut doors with a small round-cornered pane each
   for(const s of [1,-1]){r.box(0xdcdfda,x1+.10,0,s*.45,.06,H.out.h,.89);r.box(0xb9d0cf,x1+.066,1.35,s*.45,.02,.52,.30);r.box(0x98a3a7,x1+.05,1.0,s*.10,.05,.22,.03)}
   // ceiling and beams
   r.box(0xefece4,0,h,0,14.6,.2,11.6);for(const x of [-3.9,-1.3,1.3,3.9])r.box(0xe4e0d6,x,h-.26,0,.22,.26,11);
   // the lobby behind the door: a white passage, bright from its own windows
   const Lx=-11.4;r.box(0xf6f3ec,Lx-.1,0,0,.2,3.4,11);r.box(0xf6f3ec,(Lx+x0-t)/2,3.4,0,x0-t-Lx+.4,.2,11);r.box(sk,Lx+.012,0,0,.024,.12,11);for(const s of [1,-1])r.box(0xeeeae0,(Lx+x0-t)/2,0,s*5.6,x0-t-Lx,3.4,.2);for(const z of [-3.2,0,3.2])r.box(0xcfe0dd,Lx+.02,1.2,z,.03,1.5,1.7);
   add(S.mesh(r.geo(),null,false));yield}
  {const f=new THREE.PlaneGeometry(1400,1400);f.rotateX(-PI/2);const o=add(new THREE.Mesh(f,M.gnd));o.frustumCulled=false} // the floor, and the land outside: one ground (stage.js set3)
  // ---- what stands in it, with outlines: the chairs and their stands, lamps, the mat, the table
  const chair=(b,c)=>{const {x,z,s}=c;b.bx('Q',x+.05,.025,z,.86,.05,.50,{t:[.96,.94]});b.co('Q-',[x+.05,.05,z],[x+.05,.44,z],.07,.055,{n:10});b.bx('Q',x+.05,.455,z,.66,.05,.50);
   b.bx('P',x+.04,.525,z,.62,.095,.54,{t:[.97,.95]});b.at([x+.34,.55,z],[0,0,-.45],()=>{b.bx('P',.045,.42,0,.095,.86,.54,{t:[.9,.97]});b.bx('Q',.105,.40,0,.03,.74,.44);b.bx('P+',-.02,.76,0,.07,.19,.34,{t:[.8,.94]});b.bx('P-',-.004,.52,0,.006,.012,.50,{o:0});b.bx('P-',-.004,.26,0,.006,.012,.50,{o:0})});
   b.at([x-.27,.535,z],[0,0,.46],()=>{b.bx('P',-.31,-.01,0,.60,.085,.50,{t:[.97,.95]});b.bx('Q',-.30,-.07,0,.50,.03,.40)});b.bx('P-',x-.265,.572,z,.012,.008,.52,{o:0});
   for(const k of [1,-1]){b.bx('P',x+.02,.745,z+k*.365,.82,.055,.135,{t:[.98,.9]});b.co('Q',[x+.16,.46,z+k*.30],[x+.16,.72,z+k*.36],.02,.02,{n:6});b.co('Q',[x-.20,.46,z+k*.30],[x-.20,.72,z+k*.36],.02,.02,{n:6})}},
  // the stand beside the giving hand: a slim post, the little pump, and the tray the bag lies in
  stand=(b,c)=>{const X=c.x-.68,Z=c.z+c.s*.40;b.bx('Q',X,.02,Z,.34,.04,.30,{t:[.9,.9]});b.co('Q',[X,.04,Z],[X,.70,Z],.02,.018,{n:8});b.bx('G',X,.755,Z,.21,.115,.15,{t:[.96,.94]});b.bx('K',X+.02,.772,Z+c.s*.0755,.075,.040,.004,{o:.4});b.bx('W',X-.062,.772,Z+c.s*.0755,.028,.028,.006,{o:.4})};
  const F=P.draw(b=>{H.chairs.forEach(c=>{chair(b,c);stand(b,c)});
   for(const x of [-2.6,0,2.6])for(const z of [-1.95,1.95]){b.co('N',[x,H.h,z],[x,3.72,z],.006,.006,{n:4,o:0});b.tu('W',[[.02,3.75],[.20,3.60],[.205,3.57]],{n:16,x,z});b.co('V',[x,3.565,z],[x,3.57,z],.19,.19,{n:16,o:0})}
   // the table by the last window, a stool
   const T=H.table,q=H.stool;b.bx('B',T.x,T.h-.018,T.z,T.w,.036,T.d,{o:.9});b.bx('B-',T.x,T.h-.075,T.z,T.w-.12,.075,T.d-.12);for(const s of [1,-1])for(const k of [1,-1])b.bx('B-',T.x+s*(T.w/2-.05),(T.h-.036)/2,T.z+k*(T.d/2-.05),.045,T.h-.036,.045);
   b.co('B',[q.x,q.h-.035,q.z],[q.x,q.h,q.z],.17,.17,{n:18});for(let i=0;i<4;i++){const a=PI/4+i*PI/2;b.co('B-',[q.x+Math.cos(a)*.10,q.h-.03,q.z+Math.sin(a)*.10],[q.x+Math.cos(a)*.155,0,q.z+Math.sin(a)*.155],.016,.014,{n:6})}
   // a trolley between the first two chairs: a jug of water, a stack of paper cups, cotton in a glass
   const X=-3.02,Z=-1.42;for(const y of [.30,.80])b.bx('G',X,y,Z,.46,.025,.36);for(const s of [1,-1])for(const k of [1,-1])b.co('Q',[X+s*.21,.05,Z+k*.16],[X+s*.21,.86,Z+k*.16],.012,.012,{n:6});b.tu('M',[[.055,.813],[.062,.90],[.050,.99],[.056,1.02]],{n:14,x:X-.12,z:Z-.06});b.tu('W',[[.040,.813],[.046,.93]],{n:12,x:X+.03,z:Z-.08});b.tu('W',[[.026,.813],[.036,.90]],{n:12,x:X+.13,z:Z+.02});b.bx('P',X,.35,Z,.30,.07,.22);
   // a clock over the way out, a bench along the south wall, a plant in a pot
   b.at([H.x1-.02,3.35,0],[0,-PI/2,0],()=>{b.co('Q',[0,0,-.02],[0,0,.02],.26,.26,{n:24});b.co('W',[0,0,.02],[0,0,.024],.235,.235,{n:24,o:0});for(let i=0;i<12;i++){const a=i/12*PI*2;b.q('S',Math.cos(a)*.20,Math.sin(a)*.20,.026,.03,.010,a)}b.q('K',.055,.035,.028,.13,.016,.57);b.q('K',-.05,.075,.029,.18,.010,2.16)});
   b.bx('B',-1.2,.43,5.18,3.0,.05,.40);for(const x of [-2.5,-1.2,.1])b.bx('B-',x,.21,5.18,.06,.42,.34);b.tu('B-',[[.14,0],[.19,.34],[.20,.36]],{n:14,x:6.45,z:4.95});});
  add(S.mesh(S.geo(F,pal,.0055)));yield;
  {const r=P.raw(),k=S.rnd(4);for(let i=0;i<15;i++){const a=i*2.4,l=.45+k()*.5,x=6.45+Math.cos(a)*l*.55,z=4.95+Math.sin(a)*l*.45,y=.55+l*(.5+k()*.8),c=[0x4f7a34,0x5f8c3d,0x416a2c][i%3],n=[-Math.sin(a)*.07,Math.cos(a)*.07],m=[6.45+(x-6.45)*.55,y*.75,4.95+(z-4.95)*.55];for(const q of [0,1]){const o=[[6.45,.34,4.95],[m[0]+n[0],m[1],m[2]+n[1]],[x,y,z],[m[0]-n[0],m[1],m[2]-n[1]]];if(q)o.reverse();r.quad(...o,c)}}add(S.mesh(r.geo()))}
  // the bags of the others, already filling, and their tubes: dark red, the only strong colour here
  g.bags=add(S.mesh(S.geo(P.draw(b=>H.chairs.forEach((c,i)=>{if([1,4,7].includes(i))bag(b,c)})),pal,.0035),null,false));
  // the mat, and a soft darker spot under each thing that stands on the floor
  {const r=P.raw(),m=H.mat,fl=(h,x,z,w,d)=>r.quad([x-w/2,.003,z+d/2],[x+w/2,.003,z+d/2],[x+w/2,.003,z-d/2],[x-w/2,.003,z-d/2],h),sh=0xd6d3cc;for(const c of H.chairs){fl(sh,c.x-.02,c.z,1.55,.66);fl(sh,c.x-.68,c.z+c.s*.40,.40,.36)}fl(sh,H.table.x,H.table.z,.96,.72);fl(sh,H.stool.x,H.stool.z,.40,.40);fl(sh,-3.02,-1.42,.56,.44);fl(sh,-1.2,5.2,3.1,.5);const o=add(new THREE.Mesh(r.geo(),M.deck));o.renderOrder=1;
   add(S.mesh(S.geo(P.draw(b=>{b.bx('N',(m.x0+m.x1)/2,.009,0,m.x1-m.x0,.018,m.z*2,{o:.8});for(let i=0;i<9;i++)b.bx('S',m.x0+.06+i*.080,.0185,0,.022,.003,m.z*2-.08,{o:0});}),pal,.005),null,false))}yield;
  // ---- outside the windows: trees along the walk, a dark hedge line, fields and far hills
  {const r=P.raw(),k=S.rnd(41),tree=(x,z,s)=>{r.box(0x6b4a34,x,0,z,.32*s,2.2*s,.32*s);for(let i=0;i<5;i++)r.blob([0x3f6028,0x4e7230,0x5a8036][i%3],x+(k()-.5)*2.2*s,(2.8+k()*1.7)*s,z+(k()-.5)*2.2*s,1.6*s,1.3*s,1.6*s,k,.35)};
   for(const [x,z,s] of [[-6.8,-17,1.0],[-13,-24,1.25],[1.2,-41,1.2],[-12,-46,1.3],[-1.5,-15.5,.9],[14,-24,1.2],[19,-19,1.15],[21,-34,1.4],[11,-42,1.3],[27,-52,1.5],[-24,-38,1.4],[5,-60,1.4],[34,-40,1.3]])tree(x,z,s);
   for(let i=0;i<70;i++){const x=-150+k()*300,z=-75-k()*150;if(Math.abs((x-9.6)*.8944-(z+12)*.4472)>9)r.blob([0x3f6028,0x4a6c2e,0x37551f][i%3],x,1.8,z,2.4+k()*2,2.4+k()*1.6,2.4+k()*2,k,.35)}
   for(let i=0;i<60;i++)r.blob(0x44642c,-170+i*5.8,1.4,-236-k()*8,4.2,3+k()*2.6,3,k,.3);for(let i=0;i<14;i++)r.blob([0x8fa36a,0x9aa873][i%2],-380+i*58,-6,-430-k()*60,60+k()*30,20+k()*16,30,k,.25);
   add(S.mesh(r.geo(),null,true))}yield;
  add(P.grass(1500,k=>[-9+k()*19,-6.1-Math.pow(k(),1.6)*9,.05+k()*.12],14));yield}
 // a bag of blood in its tray at a stand, lying a little toward the aisle; full: 0-1
 function bag(b,c,full=.8,type='A'){const X=c.x-.68,Z=c.z+c.s*.40;b.at([X,.905,Z],[c.s*-.35,c.s>0?0:PI,0],()=>{b.bx('G-',0,0,-.016,.19,.20,.008);b.bx('G',0,-.105,.004,.19,.014,.05);bagShape(b,full,type)});
  b.hose('T',[[X+.03,.99,Z+c.s*-.02],[X+.10,1.02,Z+c.s*.02],[X+.26,.93,Z+c.s*.05],[X+.50,.86,Z+c.s*.01],[X+.86,.856,Z-c.s*.035]],.0042,{k:12})}
 function bagShape(b,full,type){const w=.074,o=[[-w,-.092],[w,-.092],[w+.004,.05],[w-.014,.088],[-w+.014,.088],[-w-.004,.05]];b.pr('W',o,-.010,.010,{b:.10,o:.8});const y=-.086+.160*full,m=w-.008;b.pg('T',.0105,[[-m,-.084],[m,-.084],[m,y],[-m,y]]);b.pg('W',.0112,[[-.050,-.052],[.050,-.052],[.050,.030],[-.050,.030]]);if(type){b.tx('T-',type,-.034,-.012,.0118,.050);b.q('T-',.024,-.012,.0118,.030,.009);b.q('T-',.024,-.012,.0119,.009,.030)};b.q('G-',0,-.044,.0118,.07,.004);b.bx('W',0,.094,0,.05,.014,.008,{o:.6})}
 return {g,build,light,pal,bag,bagShape,P}};
})();
