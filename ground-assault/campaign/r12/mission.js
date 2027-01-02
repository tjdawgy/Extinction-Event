// Solo Op campaign, mission 1: "The Clinic", played. index.html lends what it needs (msnG) and asks this file at a few places (MSN: the shots, a death, Quit, every step); folk.js has the people and
// their poses, clinicset.js what changes in the building. Places are the plan's metres (x 0-75, z 0-42) and a floor (0-2).
// The story runs top to bottom in STAGES, one per checkpoint: 0 the walk, 1 the attack and the third floor, 2 the second floor, 3 the lobby, 4 the way back, 5 lights out and the hostage, 6 after the hostage, 7 the cold room and
// the end. Each is a script: `yield 2` waits two seconds, `yield()=>x` until x is true. To change a line, a place or a number, change it there or in the lists under "who and where".
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}},PI=Math.PI;
const CSS=`#ms{position:fixed;inset:0;z-index:2;pointer-events:none;font:17px/1.25 var(--font);color:#fff;user-select:none;-webkit-user-select:none}
#ms .ob{position:absolute;left:50%;top:calc(max(12px,var(--sa-t)) + 4px);transform:translateX(-50%);padding:7px 16px;background:#14100e;font-weight:700;font-size:16px;white-space:nowrap;opacity:0;transition:opacity .35s}#ms .on{opacity:1!important}
#ms .pr{position:absolute;left:50%;top:27%;transform:translateX(-50%);padding:6px 14px;background:rgba(20,16,14,.82);font-size:15px;font-weight:600;white-space:nowrap;opacity:0;transition:opacity .3s}
#ms .sb{position:absolute;left:50%;bottom:calc(max(10px,var(--sa-b)) + 4px);transform:translateX(-50%);padding:6px 14px;background:rgba(0,0,0,.72);white-space:nowrap;opacity:0;font-size:17px}#ms .sb b{color:#e6b182;font-weight:800;margin-right:10px}
#ms .mk{position:absolute;left:0;top:0;width:11px;height:11px;margin:-6px 0 0 -6px;display:none}#ms .mk b{position:absolute;left:50%;top:15px;transform:translateX(-50%);font-size:13px;font-weight:700;white-space:nowrap;text-shadow:0 0 2px #14100e,0 1px 0 #14100e;font-variant-numeric:tabular-nums}#ms .mk i{position:absolute;inset:0;background:#fff;border:2px solid #14100e;transform:rotate(45deg);box-sizing:border-box}#ms .mk.r i{background:#e0572f}
#msb{position:fixed;inset:0;z-index:4;pointer-events:none;display:none}#msb i{position:absolute;left:0;right:0;height:51%;background:#000}#msb i:first-child{top:0}#msb i:last-child{bottom:0}
#msc{position:fixed;inset:0;z-index:6;display:none;place-items:center;background:#000;color:#fff;font:17px/1.3 var(--font);text-align:center}#msc h2{margin:0;font-size:27px;font-weight:800}#msc p{margin:10px 0 0;color:#b9b2a8;font-variant-numeric:tabular-nums}#msc .r{margin-top:26px;display:flex;gap:12px;justify-content:center}
#msc button{min-width:150px;height:50px;padding:0 22px;border:2px solid #fff;background:#fff;color:#14100e;font:800 17px var(--font);-webkit-appearance:none;appearance:none;border-radius:0;cursor:pointer;touch-action:manipulation}#msc button+button{background:#000;color:#fff;border-color:#6b645c}#msc button:active{background:#b9b2a8}
body.msn .tc,body.msn .tr,body.msn #eqb,body.msn #eqh,body.msn #urow,body.msn #boss,body.msn #banner,body.msn #zoom,body.msn #dps{display:none!important}
body.msn:not(.msnh) #ms .sb{bottom:calc(max(30px,var(--sa-b)) + 62px)}body.msn #hint{display:none!important}body.msnh #fire,body.msnh #reload,body.msnh #swap,body.msnh #jump,body.msnh #crouch,body.msnh #ammo,body.msnh #xh,body.msnh #hud .tl{display:none!important}body.msn1 #swap,body.msn1 #g1{display:none!important}
body.msne #pbtn,body.msne #joy,body.msne #stam{display:none!important}
body.msnc #xh i{display:none}body.msnc #xh{box-sizing:border-box;width:30px;height:30px;margin:-15px 0 0 -15px;border:3px solid #fff;outline:2px solid #14100e;outline-offset:-5px;border-radius:50%}`;
const css=()=>{if(!document.getElementById('msS')){const s=document.createElement('style');s.id='msS';s.textContent=CSS;document.head.append(s)}};
C.mission=function*(G){if(C.m1)return C.m1;css();
 const F=yield*C.folk(G),A=yield*C.clinicSet(G,F),{THREE,P,L,cam,scene,SAV,MAPC}=G,{fig,P:PO,V}=F,D=MAPC.clinic,X=x=>x-37.5,Z=z=>z-21,ZV=['#0'],$=id=>document.getElementById(id),rnd=(a=1,b=0)=>b+Math.random()*(a-b),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{const k=cl((x-a)/(b-a),0,1);return k*k*(3-2*k)};
 for(const k of ['old','gideon','dunn','petrova',...F.REB,...F.CIV]){F.look(k);yield;yield*F.measure(k)}
 // ---- who and where ----------------------------------------------------------------------------------------------------------------------------------------------------------------
 // the hospital on an ordinary day: [look, x, z, floor, which way he faces (degrees, 0 = +z, 90 = +x), pose, seat height or a walk's far end]
 const DAY=[['late',46.6,35.0,0,20,'talk'],['clerk',49.0,31.4,0,340,'work'],['med1',12.2,33.6,0,250,'work'],['man2',8.4,38.2,0,180,'sit',.46],['wom3',14.2,37.9,0,180,'sit',.46],
  ['med2',46.6,3.9,0,190,'arms'],['wom1',44.0,3.9,0,165,'talk'],['med4',47.9,1.6,0,300,'stand'],['child',45.0,4.3,0,180,'stand'],
  ['man1',32.0,40.0,0,80,'sit',.46],['med3',29,18.6,0,90,'walk',[52,18.6]],['wom2',30.6,23.9,1,40,'stand'],['med5',38,19.2,1,90,'walk',[66,19.2]],['gown1',46.2,15.2,1,10,'stand'],['man3',61.0,21.0,1,200,'sit',.46],['clerk',64.8,16.0,1,250,'talk'],['gown2',63.4,17.2,1,60,'stand'],['med2',44.4,16.4,2,120,'work'],['med4',30.2,21.4,2,270,'walk',[52,21.4]]];
 // where they hide (NOTES.md, The Clinic): [look, x, z, floor, faces, how: 0 arms over the head, 1 crying, 2 a hand up, 3 holds a child, 4 waves you on, 5 lying curled up]
 const HIDE=[['med1',23.5,12.4,0,180,0],['wom3',37.8,13.3,0,90,1],['med4',46,2.3,0,0,5],['man2',73.6,3.6,0,250,2],['wom1',15.4,40.6,0,180,1],['wom2',72.6,40.2,0,225,3],
  ['gown1',13.8,1.5,1,90,5],['med3',12.2,13,1,180,0],['gown2',33,1.5,1,90,5],['med2',26.3,12.6,1,140,1],['med5',51.9,11.8,1,225,2],['clerk',55.2,1.4,1,5,4],['man1',1.9,30.4,1,90,1],['late',2.8,39.4,1,90,3],['med4',65,32,1,0,0],['med1',63,40.7,1,180,2],
  ['med2',38,3.7,2,0,0],['man3',72.6,40,2,225,1],['med5',57,39.8,2,45,0]];
 // the rebels, group by group: [look, what he carries, x, z, floor, where he fights from (x, z) or nothing: he comes at you]
 const REB={first:[['cap','arif',62,10.5,1.5,[40,19.5]]],third:[['bib','shovel',62.5,10.6,1.5],['hat','rifle',65.5,10.6,1.5,[49.4,19.8]]],
  second1:[['miner','rifle',60.2,18.2,1,[60.2,18.2]],['wrap','pipe',51.6,18.6,1],['poncho','rifle',55.9,16.1,1,[55.9,16.1]]],second2:[['jacket','rifle',42.7,16.6,1,[42.7,16.6]],['hood','shovel',30,22.6,1]],
  doors:[['weld','rifle',41.55,41.2,0],['bib','rifle',36.45,41.2,0],['plate',null,30.4,34.6,0]],
  // the lobby, in three pushes. The first: through the front doors, two by the waiting room
  lobby1:[['hat','rifle',30,47.4,0],['cap','pipe',48.6,47.4,0],['jacket','rifle',49.6,47.6,0],['wrap','shovel',28.6,47.6,0],['miner','rifle',28,47.2,0],['bib','rifle',67,38.6,0],['hood','pipe',65.4,37.4,0]],
  // the second: out of the truck in the ambulance bay, by both doors of the corridor
  lobby2:[['weld','rifle',11,11,0],['hood','pipe',12.4,10,0],['plate','rifle',10,9,0],['cap','shovel',13.2,11.4,0],['miner','rifle',9.4,11.4,0],['wrap','pipe',11.8,8.4,0],['poncho','rifle',10.4,10.4,0]],
  // the third: the front again, and the Tithe hall at the same time
  lobby3:[['jacket','rifle',29,47.4,0],['hat','shovel',49.4,47.4,0],['bib','rifle',4.4,34.6,0],['cap','pipe',4,30.2,0],['plate','rifle',8.4,40.6,0],['hood','pipe',48.4,47.6,0],['wrap','rifle',30.4,47.6,0]],
  // the way back up: two down the stairs, then lights out (dark), two down Stair B, one with a pipe, one at the end of the dark hall, two by the cold room
  back1:[['hood','pipe',38.2,21.4,1],['cap','shovel',40.6,19.8,1]],
  // lights out, in the order he meets them: one behind a cart, scared; one with a lamp on his rifle; one going through a cabinet; one behind a curtain; one through the hole in the wall, scared; two in
  // the supply room, one of them scared
  dark:[['cap','rifle',22.2,20.6,1,[22.2,20.6]],['hat','rifle',15.4,25.2,1,[14.6,19.4]],['miner','pipe',4.2,6.2,1],['plate','shovel',12.9,12.5,1],['poncho','rifle',29.6,6.3,1,[23.4,6.2]],['weld','pipe',51.6,2.2,1],['jacket','rifle',52.4,9.2,1,[52.4,9.2]]],
  backB:[['plate','rifle',62.4,9.0,1.5],['wrap','pipe',60.2,11.8,1.6]],back3:[['bib','pipe',48.9,17.9,2]],backD:[['poncho','rifle',27.4,21.2,2,[27.4,21.2]]],back4:[['jacket','rifle',35,23.4,2,[35,23.4]],['cap','shovel',36.4,16.6,2]],
  cold:[['weld','pipe',14.2,5.6,2],['bib','rifle',25.2,9.6,2,[25.2,9.6]],['poncho','shovel',6.0,13.4,2],['hat','rifle',29.4,14.0,2,[29.4,14.0]]]};
 const HOST={x:72,z:15.7,f:1,r:8},OLDP={x:12.2,z:14.50,f:2,yaw:180},TABLE=[28.6,12.6],DESK=[46.4,34.6],PHOTO=[35.9,27.3];
 // the way up with the crates, by the photo and the desk: Gideon leads along it (leadG), and the marker follows the same list
 const WAY=[[32.4,31.2,0],[43.2,35.2,0],[39,39.2,0],[39,24.2,1],[71.6,16.5,1],[57,12.4,2],[16.5,19.6,2],[26.9,12.5,2]];
 // the places the marker may stand on: the foot and the top of every stair, and the doorways: [x, z, floor]
 const PLACES=[[23,32.5,0],[39,39.6,0],[39,23.8,1],[72.6,10.5,1],[72,14,1],[57,10.5,2],[56.1,14.4,2],[16.5,18,2],[55.4,3.7,0],[71.2,3.7,1],[19.7,38.8,1],[3.9,38.8,2],[23,29.6,1],[64.5,22,0],[49,22,0],[29,22,0],[9.5,22,0],[57.4,14,0],[45.5,14,0],[12.5,14,0],[55,26,0],[55,36.5,0],[56.1,14,1],[48,14,1],[23,32.5,2],[11.5,26,2]];
 // on the walk Gideon never stands still in a doorway or on a stair: [x0, x1, z0, z1, from floor, to floor]
 const NOSTOP=[[21.2,24.8,29,36,0,0],[35,43,36.4,41.8,0,0],[35.4,42.6,21.6,40,0,1],[69.4,75,8,15.8,1,1],[56,72,6.6,14.4,1,2],[53.8,58.6,8.6,16.2,2,2],[13.4,19.6,16,20.4,2,2]];
 // where each checkpoint starts: [x, z, floor, facing (degrees: 0 = -z, 90 = -x as the game turns)], the building's state, and the least ammunition it gives back
 // the lobby: where the rebels take cover [x, z], where Dunn and Petrov do (Petrov's are at the sides, one is part of the way up Stair A: its height last)
 const COV=[[25.5,34],[24.8,26.6],[26.6,28.5],[29.3,31.4],[29.2,29.4],[31.9,37.2],[31.9,38.9],[34.6,38.4],[43.0,39.4],[42.8,37.2],[47.4,38.2],[50.2,38.2],[52.6,35.2],[53.2,27.2],[42.6,25.4],[44.6,25.0],[33.4,24.4],[29.2,24.6],[27.0,37.0],[35.2,33.6],[44.4,31.0],[52.8,38.4],[25.0,30.6],[30.6,33.4]],
  DSP=[[43.9,33.2],[43.4,29.4],[42.7,36.6],[34.9,34.6],[31.6,31.6],[29.3,34.4],[34.2,37.9],[42.7,25.0],[34.4,25.4],[45.6,36.4],[47.2,35.6],[39.0,40.0],[31.8,29.2]],
  PSP=[[37.0,33.4,1.95],[37.0,35.6,1.15],[45.0,27.4],[51.6,35.2],[45.0,34.9],[24.8,36.2],[24.9,25.4],[52.6,26.2],[33.0,24.2],[33.2,39.2],[45.2,39.4]];
 const CPS=[{at:[8.6,31.2,0,90],on:['b','shut']},{at:[25.6,12.7,2,120],on:['b','shut','attack']},{at:[72,9.6,1,180],on:['b','shut','attack'],rf:1,am:24},{at:[39,23.6,1,180],on:['b','shut','attack'],rf:1,am:40},{at:[43,35,0,20],on:['b','shut','attack','bay','late'],rf:1,am:40},{at:[39,23.4,1,25],on:['b','attack','bay','late','dark','gate','whole'],rf:1,am:32},{at:[66.5,18,1,-70],on:['b','attack','bay','late','dark','open','hole','red'],rf:1,am:30},{at:[16.6,21.4,2,0],on:['b','attack','bay','late','dark','open','hole','red'],rf:1,am:40}];
 const LOOKC={a:['veteran','veteran','veteran','veteran','veteran','veteran'],c:['Gunmetal','Black','Dark red','Gold']};
 // ---- the player's own arms: full armour on both: plated gauntlets (cast.js CGL) and the Veteran's forearm, in his gunmetal, black and dark red -------------------------------------------------------------------------------
 const ST=G.CUS.findIndex(s=>s.id==='veteran'),COL=LOOKC.c.map(n=>G.CUC.findIndex(c=>c[0]===n)),AT=G.CUS[ST],APAL={...G.cuPal(COL),R:0xc98558,C:0x9c5a40},SUIT={a:LOOKC.a.map(()=>ST),c:COL,w:0,e:0};
 const {cloth,hand,CGL,steel}=F.cast,armGeo=f=>{const g=G.cuGeo(F.draw(b=>{f(b);steel(b,0)}),.0045);G.cuPaint(g,APAL);return g};
 // the hands on a gun, in each hand's own space, as the game's (index.html, cuFp), with a plate over every length of finger
 const FIN=[b=>{for(let i=0;i<3;i++){const y=.012-i*.037;b.bx('P',.0775,y,.003,.010,.029,.032,{o:.7});b.bx('P',-.036,y,-.0805,.034,.028,.010,{o:.7});b.bx('Q',-.070,y,-.032,.010,.026,.046,{o:.6})}b.co('P',[.066,.047,.010],[.067,.055,-.042],.0245,.022,{n:7,o:.7});b.co('P',[-.018,.047,.066],[-.048,.053,.036],.029,.026,{n:7,o:.7});b.co('T',[.03,-.055,.075],[.03,-.052,.090],.053,.053,{n:9,o:.6})},
  b=>{for(let i=0;i<4;i++){const z=-.047+i*.031;b.bx('P',.1035,.026,z,.010,.050,.0265,{o:.7});b.bx('P',.076,-.0525,z,.038,.010,.0265,{o:.7});b.bx('Q',.087,.0595,z,.024,.010,.022,{o:.6})}b.co('P',[-.057,-.022,.041],[-.080,.006,.024],.0325,.0285,{n:7,o:.7});b.co('P',[-.084,.018,.014],[-.081,.038,-.022],.0245,.021,{n:7,o:.7})}];
 const AS=[0,1].map(i=>armGeo(b=>{const W=G.CUWR[i],E=i?[-.36,-.15,.22]:[.1,-.17,.36];(i?G.cuPalm:G.cuFist)(b,CGL);FIN[i](b);const d=E.map((v,k)=>v-W[k]),l=Math.hypot(...d),e=W.map((v,k)=>v+d[k]/l*.31);b.co('S',e,W,.048,.044,{n:8});b.limb(e,W,i?[-.6,.8,0]:[.5,.85,0],n=>AT.fo(b,n,i));if(i){const S=[e[0]-.16,e[1]-.24,e[2]+.12];b.co('S',S,e,.064,.05,{n:8});b.el('S',...e,.05,.05,.05);b.limb(S,e,[-.8,.6,0],n=>AT.up(b,n,1))}}));
 const armMesh=(s,E,W,up,curl)=>armGeo(b=>b.limb(E,W,up,n=>{b.co('S',[0,0,0],[0,-n,0],.050,.044,{n:9});AT.fo(b,n,s>0?1:0);b.el('S',0,0,0,.055,.05,.055);b.at([0,-n,0],[0,0,0],()=>hand(b,s,curl,CGL,{fine:1}))}));
 const DK=C.dark(G),MAT=DK.em,fp=(...g)=>{const o=new THREE.Group();for(const q of g){const m=new THREE.Mesh(q,MAT);m.frustumCulled=false;o.add(m)}o.visible=false;cam.add(o);return o};
 const crG=F.S.geo(F.draw(b=>{b.bx('W',0,0,0,.50,.27,.34);b.bx('wA',0,.145,0,.515,.035,.355);b.bx('J',0,.02,0,.505,.045,.345,{o:0});for(const s of [1,-1]){b.bx('N',s*.255,.03,0,.02,.05,.15);b.bx('M',s*.14,.12,.175,.05,.07,.012,{o:.6})}b.bx('OR',0,.1635,0,.08,.002,.08,{o:0})}),{...G.CUN,W:0xe9e5da,wA:0xc9c3b6,J:0xa3182a},.004);
 const lab=(()=>{const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d');x.fillStyle='#fbf8ef';x.fillRect(0,0,512,160);x.strokeStyle='#8c1420';x.lineWidth=10;x.strokeRect(8,8,496,144);x.fillStyle='#14100e';x.font='800 66px Arial,Helvetica,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('A+ · 24 PINTS',256,84);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return new THREE.MeshBasicMaterial({map:t})})(),labG=new THREE.PlaneGeometry(.30,.094);
 const crate=()=>{const g=new THREE.Group(),l=new THREE.Mesh(labG,lab),t=new THREE.Mesh(labG,lab);g.add(new THREE.Mesh(crG,MAT),l,t);l.position.set(0,-.05,.1735);t.position.set(0,.1645,.10);t.rotation.x=-PI/2;return g};
 const carry=fp(armMesh(1,[-.44,-.56,-.12],[-.292,-.315,-.66],[-1,.4,.1],.55),armMesh(-1,[.44,-.56,-.12],[.292,-.315,-.66],[1,.4,.1],.55)),crH=crate();crH.position.set(0,-.43,-.70);carry.add(crH);
 yield;
 // ---- on the screen -----------------------------------------------------------------------------------------------------------------------------------------------------------
 const el=(c,p,t='div')=>{const e=document.createElement(t);if(c)e.className=c;p.append(e);return e},ui=document.createElement('div');ui.id='ms';const oB=el('ob',ui),pR=el('pr',ui),sB=el('sb',ui),MKS=[0,1,2].map(()=>{const m=el('mk',ui);el('',m,'i');m.tx=el('',m,'b');return m});
 const bl=document.createElement('div');bl.id='msb';el('',bl,'i');el('',bl,'i');const cd=document.createElement('div');cd.id='msc';
 const black=(k)=>{bl.style.display=k>0?'block':'none';bl.children[0].style.transform=`translateY(${-(1-k)*100}%)`;bl.children[1].style.transform=`translateY(${(1-k)*100}%)`};
 const card=(h,p,B)=>{cd.innerHTML='';const b=el('',cd);if(h)el('',b,'h2').textContent=h;if(p)el('',b,'p').textContent=p;const r=el('r',b);for(const [t,f] of B){const q=el('',r,'button');q.textContent=t;q.addEventListener('click',()=>f())}cd.style.display='grid'};
 const T=()=>G.touch();
 // ---- sounds made here, beside the scenes' own (stage.js) -------------------------------------------------------------------------------------------------------------------
 let SD=null,NB=null;const AC=()=>G.AC(),snd=(k,v)=>G.snd(k,v),hit=(k,v)=>SD&&SD.hit(k,v),far=(x,z,y)=>1/(1+Math.pow(Math.hypot(P.x-x,P.z-z,(P.y-y)*2)/11,2));
 const pop=(f,v,l,at=0,ty='lowpass',q=.8,f1)=>{const a=AC();if(!a||!G.out())return;try{if(!NB){NB=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=a.createBufferSource(),F2=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime+at;s.buffer=NB;s.loop=true;F2.type=ty;F2.Q.value=q;F2.frequency.setValueAtTime(f,t);if(f1)F2.frequency.exponentialRampToValueAtTime(f1,t+l);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.02,l/4));g.gain.exponentialRampToValueAtTime(.0008,t+l);s.connect(F2);F2.connect(g);g.connect(G.out());s.start(t,Math.random());s.stop(t+l+.05)}catch(e){}};
 const tone=(ty,f0,f1,v,l,at=0,flt=0)=>{const a=AC();if(!a||!G.out())return;try{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+at;o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+l);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.05,l/5));g.gain.setValueAtTime(v,t+l*.6);g.gain.linearRampToValueAtTime(.0001,t+l);let q=o;if(flt){q=a.createBiquadFilter();q.type='bandpass';q.frequency.value=flt;q.Q.value=2.2;o.connect(q)}q.connect(g);g.connect(G.out());o.start(t);o.stop(t+l+.05)}catch(e){}};
 const SF={quake(){pop(90,1.1,2.6);pop(240,.5,1.6,.1);tone('sine',46,28,.5,2.2)},crash(){pop(160,1.2,1.1);pop(900,.5,.5,.03,'bandpass',.7);for(let i=0;i<9;i++)pop(1800+rnd(2400),.10,.18,.1+i*.07,'bandpass',3)},glass(v=1){for(let i=0;i<10;i++)pop(3200+rnd(3600),.09*v,.10,i*.045+rnd(.03),'bandpass',5)},
  scream(v=1){for(const [f,d] of [[620,0],[780,.35],[540,.8],[700,1.5]])tone('sawtooth',f,f*rnd(1.25,.8),.055*v,rnd(1.0,.55),d+rnd(.15),1150)},alarm(n=4){for(let i=0;i<n;i++){tone('square',880,880,.030,.42,i*.9);tone('square',660,660,.030,.42,i*.9+.45)}},
  cough(v){for(let i=0;i<2+(Math.random()*2|0);i++){pop(620,.5*v,.13,i*.27,'bandpass',.9,300);pop(1500,.22*v,.09,i*.27+.01,'bandpass',1.2)}},drip(v){tone('sine',1500+rnd(500),620,.05*v,.07);tone('sine',900,420,.022*v,.12,.11)},afar(v){for(let i=0;i<3;i++){tone('square',560,560,.010*v,.40,i*.9,700);tone('square',430,430,.010*v,.40,i*.9+.45,700)}},spit(v){for(let i=0;i<4;i++)pop(3600+rnd(2400),.10*v,.03,i*rnd(.09,.04),'bandpass',3)},
  sg(v){pop(900,1.0*v,.16,0,'lowpass',.6,160);pop(150,1.1*v,.36);pop(2400,.16*v,.05,.42,'bandpass',2.4);pop(1700,.14*v,.05,.56,'bandpass',2.4)},lr(v){pop(2600,.9*v,.09,0,'lowpass',.6,240);pop(120,.9*v,.6);pop(500,.25*v,.9,.06,'bandpass',.5)},muffle(){const n=2+Math.random()*5|0;for(let i=0;i<n;i++)pop(210,.20,.16,i*rnd(.24,.12))},radio(){pop(2400,.05,.05,0,'bandpass',3);pop(1700,.035,.22,.05,'bandpass',.6);pop(2600,.05,.04,.28,'bandpass',4)},lift(){pop(120,.55,3.4,0,'lowpass',2);tone('sawtooth',41,47,.05,3.2);for(let i=0;i<5;i++)pop(500,.10,.10,.5+i*.6,'bandpass',4)},down(){tone('sawtooth',118,26,.10,1.5,0,300);pop(140,.9,.35);pop(90,.6,1.2,.05)},up(){for(const t of [0,.22,.5])pop(420,.45,.12,t);tone('sawtooth',34,100,.05,1.1,.1,300);tone('sine',100,100,.03,1.8,.8)},doors(){for(const t of [0,.13,.31]){pop(130,.9,.4,t);pop(700,.25,.12,t+.01,'bandpass',2)}},
  rings(v){for(let i=0;i<11;i++)pop(5000+rnd(1800),.20*v,.05,i*.05+rnd(.02),'bandpass',9);pop(1400,.10*v,.6,0,'bandpass',.7)},tray(v){pop(2300,.8*v,.10,0,'bandpass',3);for(const [f,d] of [[2350,0],[3120,.02],[1810,.13],[2350,.24],[1810,.31]])tone('triangle',f,f*.985,.05*v,.30,d);for(let i=0;i<5;i++)pop(3000+rnd(1500),.22*v,.05,.16+i*.09,'bandpass',6)},breath(v){pop(1100,.16*v,.62,0,'bandpass',1.1,700);pop(620,.20*v,.75,.85,'bandpass',1,420)},crunch(v){for(let i=0;i<5;i++)pop(2700+rnd(2600),.16*v,.035,i*.03+rnd(.02),'bandpass',4)},roll(v){for(let i=0;i<20;i++)pop(600+rnd(1500),.20*v*(1-i/26),.045,i*.055+rnd(.02),'bandpass',3);for(let i=0;i<4;i++)pop(4200,.07*v,.06,.1+i*.24,'bandpass',12)},whisper(v){let t=0;for(let i=0;i<9;i++){pop(2500+rnd(2200),.11*v,rnd(.13,.05),t,'bandpass',2.2);t+=rnd(.20,.09)}},
  cry(v){tone('sine',420+rnd(80),330,.018*v,.28);tone('sine',400+rnd(80),310,.014*v,.24,.38)},gun(v){pop(1500,.75*v,.10,0,'lowpass',.6,300);pop(260,.8*v,.28)},steps(v){hit('soft',v)}};
 // ---- the state of the mission ------------------------------------------------------------------------------------------------------------------------------------------------
 const M={hold:true,still:false,sp:1,aim:1,cp:0,lost:0,time:0,kills:0,rf:0,reb:[],civ:[],ally:[],drops:[],stats:{},say:'',extra:[],F,A};let tasks=[],bodies=[],amb=0,ambT=5,quiet=0,objT=0,prT=0,subT=0,lamp=0,hem0=0,sun0=0,mood=0,host=null,old=null,gid=null,cam2=null,goalP=null,endK=0,photoT=0,seenT=0,hidT=0,dark=0,darkT=0,sndT=6,cough=0,CRT=null,CR2=null,slv=null;
 const fl=y=>cl(Math.round(y/5),0,2),near2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),at=(x,z,r,f)=>Math.hypot(P.x-X(x),P.z-Z(z))<r&&(f==null||Math.abs(P.y-f*5)<1.6);
 const zoneBit=(x,y,z)=>{const m=G.CLPV?G.CLPV[M.pz]:-1;return !!(m>>>G.clZone(x,y+.6,z)&1)};
 const v1=V(),v2=V(),v3=V();const sees=(x,y,z,far=60)=>{v1.set(x,y,z).sub(v2.copy(cam.position));const d=v1.length();if(d>far)return false;v1.divideScalar(d);return G.coverDist(v2,v1,d)>=d-.15};
 const inView=(x,y,z)=>{v3.set(x,y,z).project(cam);return v3.z<1&&Math.abs(v3.x)<1.05&&Math.abs(v3.y)<1.1};
 const save=()=>{const o=SAV.get(),m=o.m1=o.m1||{};Object.assign(m,{v:2,cp:M.cp,over:0,t:Math.round(M.time),rf:M.rf,am:M.rf?L.ammo.rifle+L.res.rifle:0,aid:A.aids.map(a=>a.used),ph:M.photo?1:m.ph||0,bd:bodies.slice(-26).map(b=>[b.f.k,+(b.f.ft||b.f).x.toFixed(2),b.fy,+(b.f.ft||b.f).z.toFixed(2),+(b.f.ft||b.f).yaw.toFixed(2),b.v,+(b.f.pt||0).toFixed(3)])});SAV.set(o)};
 const check=n=>{if(n<=M.cp)return;M.cp=n;save()};
 // subtitles, the objective, the short prompts
 // at: whoever says it, when he stands somewhere in the building (his voice gets quieter with the distance, never below .4, and ends with him). Nobody starts while another voice is still heard (voT)
 const VX=G.vox||{load:()=>({n:0}),keys:()=>[],play:()=>0,hold(){},stop(){},tick(){}};let voT=0,spk=null;const mute=()=>{VX.stop();voT=0;spk=null};
 const voice=(k,e)=>{spk=e||null;return voT=VX.play(k,e&&(()=>.4+.6*far(e.x,e.z,e.y)))};
 const say=function*(who,text,s,e){if(voT>0)yield()=>voT<=0;sB.textContent='';el('',sB,'b').textContent=who;sB.append(text);sB.classList.add('on');M.say=who+': '+text;(M.said=M.said||[]).push(M.say);subT=Math.max(s||1.2+text.length*.055,voice(who+'|'+text,e)+.05);yield()=>subT<=0;yield .35};
 const objective=t=>{oB.textContent=t;oB.classList.add('on');objT=6;M.obj=t},prompt=(t,s=6)=>{pR.textContent=t;pR.classList.toggle('on',!!t);prT=t?s:0};
 const go=(...it)=>tasks.push(...it.map(i=>({i,w:0})));
 // ---- people -------------------------------------------------------------------------------------------------------------------------------------------------------------------
 const yawOf=d=>d*PI/180,person=(k,x,z,f,deg,o)=>{const q=fig(k,o);q.put(X(x),f*5,Z(z),yawOf(deg));if(f%1)q.y=G.floorL(q.x,q.z,(f+.75)*5,.3);return q};
 const free=q=>{q.f.free();if(q.kid)q.kid.free()};
 // a civilian: pose is one of POSES; the same list draws the ordinary day and the ones who hide
 function civ(k,x,z,f,deg,pose,a){const o={f:person(k,x,z,f,deg,k==='child'?{sc:.62}:{}),pose,a,d0:yawOf(deg),t:rnd(9),civ:1};const q=o.f;if(pose==='sit'||pose==='hide')q.y+=0;if(pose==='hide'&&a===5)q.y+=.19;
  if(pose==='hide'&&a===3){const c=o.kid=fig('child',{sc:.58});c.put(q.x+Math.sin(q.yaw)*.30,q.y,q.z+Math.cos(q.yaw)*.30,q.yaw+PI*.9);PO.hide(c,0,0);c.pose()}poseCiv(o,0);q.pose();M.civ.push(o);return o}
 function poseCiv(o,dt){const f=o.f;o.t+=dt;f.pitch=0;if(o.run){o.run(o,dt)}
  else if(o.pose==='walk'){const [x,z]=o.a,A0=o.A0||(o.A0=[f.x,f.z]),B=[X(x),Z(z)],to=o.bk?A0:B,dx=to[0]-f.x,dz=to[1]-f.z,l=Math.hypot(dx,dz);if(l<.3){o.bk=!o.bk;o.w=1.5}if((o.w=(o.w||0)-dt)>0){PO.stand(f,o.t)}else{const y=Math.atan2(dx,dz),s=1.25*dt*(near2(f,P)<1.4&&Math.abs(f.y-P.y)<2?0:1);turn(f,y,dt*4);f.x+=dx/l*s;f.z+=dz/l*s;f.d+=s;PO.walk(f)}}
  else if(o.pose==='hide'){PO.hide(f,o.t,o.a);if(o.a===4)turn(f,o.d0,dt)}else if(o.pose==='sit')PO.sit(f,o.t,o.a||.46,{lap:1});else if(PO[o.pose])PO[o.pose](f,o.t);
 // Gideon comes by: a nod to him, a glance at the man in armour behind him, and away
  if(!M.atk&&gid&&gid.pz==='lead'&&!o.nt&&!o.gl&&near2(f,gid)<5&&Math.abs(f.y-gid.y)<1.5)o.nt=.001;
  if(o.nt>0&&!M.atk){o.nt+=dt;const u=o.nt,ang=q=>{let a=Math.atan2(q.x-f.x,q.z-f.z)-f.yaw;return cl(Math.atan2(Math.sin(a),Math.cos(a)),-1.15,1.15)},H=f.J.hed.rotation,k1=ss(0,.35,u)*(1-ss(1.5,1.85,u)),k2=ss(1.5,1.85,u)*(1-ss(2.4,2.75,u)),k3=ss(2.4,2.8,u)*(1-ss(5.2,6,u));if(gid)H.y+=ang(gid)*k1;H.x+=.30*k1*Math.pow(Math.max(0,Math.sin((u-.45)*4.2)),2)*(u<1.25?1:0)+.16*k3;H.y+=ang(P)*k2-(ang(P)>0?.75:-.75)*k3;if(u>6)o.nt=-1,o.gl=-9}
  else // a glance at the man in armour, then away
  if(!M.atk&&o.pose!=='work'){const d=near2(f,P);if(d<6.5&&Math.abs(f.y-P.y)<2&&!o.gl)o.gl=2.6;if(o.gl>0){o.gl-=dt;if(d>9)o.gl=0;if(o.gl<=0)o.gl=-9;const k=ss(0,.35,o.gl)*(1-ss(2.2,2.6,o.gl));let a=Math.atan2(P.x-f.x,P.z-f.z)-f.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));f.J.hed.rotation.y+=cl(a,-1.15,1.15)*k}}}
 function turn(f,y,k){let a=y-f.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));f.yaw+=cl(a,-k*2.2,k*2.2)}
 // ---- walking: a body along the building's own routing grid. to: [x, z, y] (world) or nothing: to the player
 const field=(x,z,y)=>{const n=G.nodeOf(x,z,y);return n>=0?G.goalField(n,false):null};
 function step(e,sp,dt,to){const u=G.nodeOf(e.x,e.z,e.y);let F2=null,d=null;if(to){const l=Math.hypot(to[0]-e.x,to[1]-e.z);if(Math.abs(to[2]-e.y)<1&&l<1.6&&!G.lineHit(e,to[0],to[1])){if(l<.12)return 0;d=[(to[0]-e.x)/l,(to[1]-e.z)/l];sp=Math.min(sp,l/dt)}else F2=field(...to)}else{const l=Math.hypot(P.x-e.x,P.z-e.z);if(l<5&&Math.abs(P.y-e.y)<1&&!G.lineHit(e,P.x,P.z))d=[(P.x-e.x)/l,(P.z-e.z)/l];else F2=G.navFieldL(.4)}
  if(!d){const q=F2&&G.flowL(e,F2,u);if(!q)return 0;d=Array.isArray(q)?q:[q.x!=null?q.x:q[0],q.z!=null?q.z:q[1]]}
  const x0=e.x,z0=e.z;let mx=d[0]*sp*dt,mz=d[1]*sp*dt;for(const o of M.reb)if(o!==e&&o.hp>0&&Math.abs(o.y-e.y)<1.2){const ax=e.x-o.x,az=e.z-o.z,l=Math.hypot(ax,az)||1e-3;if(l<.75){mx+=ax/l*(.75-l)*4*dt;mz+=az/l*(.75-l)*4*dt}}
  e.x+=mx;e.z+=mz;G.pushOutL(e,.34);const fy=G.floorL(e.x,e.z,e.y,.3);e.y=fy>e.y?Math.min(fy,e.y+6*dt):Math.max(fy,e.y-9*dt);const m=Math.hypot(e.x-x0,e.z-z0);e.d+=m;if(m>1e-4){e.stk=m<sp*dt*.25?(e.stk||0)+dt:0;turn(e,Math.atan2(d[0],d[1]),dt*5)}return m/dt}
 // ---- the rebels ---------------------------------------------------------------------------------------------------------------------------------------------------------------
 // farmhand: runs at you, swings after a clear wind-up. Rifleman: raises the gun (RA s), fires, works the bolt; five shots, then reloads where he stands
 // How many rebels may aim at the player at the same time in this mission: `all`, or a checkpoint's own number (3: the lobby). null: no limit (from mission 3 on)
 const AIM={all:4,3:5},aimMax=()=>AIM?AIM[M.cp]||AIM.all:1/0;
 // Fairness: two different rebels never hurt the player within GAP seconds. Whoever is ready too early holds his shot or his swing until then (turnOk)
 const GAP=.25,turnOk=e=>!M.hitE||M.hitE===e||M.time-M.hitT>=GAP,hurt=(e,d)=>{if(M.hitE&&M.hitE!==e)M.hitGap=Math.min(M.hitGap||9,M.time-M.hitT);M.hitE=e;M.hitT=M.time;G.hurtPlayer(d,{x:e.x,z:e.z})};
 const swing=(e,dt,d,same)=>{const n=e.sw+dt/1.05;if(n<.62||e.sd||e.at||d>=2.15||!same||turnOk(e))e.sw=n};
 const RB={hp:46,hpR:58,run:4.7,walk:2.9,melee:13,ball:17,RA:.95,BO:.95,MAG:5,RL:2.6,see:24};
 function rebel(g,o={}){const [k,w,x,z,f,sp]=g,e=person(k,x,z,f,rnd(360));const gun=w==='rifle'||w==='arif';e.hold(w);Object.assign(e,{T:{r:.38},hp:gun?RB.hpR:RB.hp,gun,wp:w,spot:sp?[X(sp[0]),Z(sp[1]),(f%1?Math.ceil(f):f)*5]:null,st:'idle',ai:0,aw:0,n:RB.MAG,mode:'low',mt:0,lt:0,lost:0,flT:0,hurt:0,d:0,t:rnd(9),...o});if(sp&&!(f%1)&&!o.run)e.yaw=Math.atan2(P.x-e.x,P.z-e.z);M.reb.push(e);PO[gun?'rifle':'club'](e,e.t,0);e.pose();return e}
 const squad=(n,o)=>REB[n].map(g=>rebel(g,o)),alive=L2=>(L2||M.reb).filter(e=>e.hp>0&&!e.leave&&!e.wv).length;
 const wake=e=>{if(!e.aw&&e.hp>0&&!e.wait){e.aw=1;e.wkT=M.time;e.mt=rnd(.5,.1);e.lt=0;if(e.onw){const f=e.onw;e.onw=null;f(e)}}};
 // THE RULE ABOVE EVERY SCRIPT (GA v0.30): nobody ignores the player. Whoever he comes within 7 m of in plain sight, or within 2.5 m of from any side (no wall between), or on whom he holds the helmet's
 // light for .7 s within 12 m, wakes, whatever `wait`, `idle`, `walkTo` or `range` say; so does everyone within 15 m on his floor when he fires (M.shoot). His cue is then skipped and the story goes on.
 // Not those at the front doors (wv, leave). `blind`: his back is turned, so he does not see. `veil()`: a drawn curtain is between them. `onw`: what else happens when he wakes
 const alarm=e=>{if(e.aw||e.hp<=0||e.wv||e.leave)return;e.wait=0;e.walkTo=e.idle=null;cue(e);wake(e);e.mt=rnd(.14,.04)};
 function notice(e,dt){const l=near2(e,P);if(l>12.5)return false;
  if(l<2.5&&Math.abs(e.y-P.y)<1.5){if(e.see)return true;v1.set(e.x,e.y+1.95,e.z);v2.set(P.x,e.y+1.95,P.z).sub(v1).normalize();if(G.coverDist(v1,v2,l)>=l-.1)return true}
  if(e.see&&e.see<7&&!e.blind)return true;
  let lit=0;if(DK.on&&DK.U.dkA.value.y>.5&&!(e.veil&&e.veil())){e.head(v3);v3.y-=.12;v2.copy(v3).sub(cam.position).normalize();cam.getWorldDirection(v1);if(v1.dot(v2)>.90&&sees(v3.x,v3.y,v3.z,12))lit=1}
  return (e.lit=lit?(e.lit||0)+dt:0)>.65}
 const eye=(e,o)=>o.set(e.x,e.y+(e.mode==='panic'?.8:1.45),e.z);
 function los(e){eye(e,v1);v2.set(P.x,P.y+P.eh-.12,P.z).sub(v1);const d=v2.length();if(d>45)return 0;v2.divideScalar(d);return G.coverDist(v1,v2,d)>=d-.35?d:0}
 const TR=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(G.boxG,new THREE.MeshBasicMaterial({color:0xffe7a8}));m.visible=false;scene.add(m);TR.push({m,t:0})}
 const FLM=new THREE.MeshBasicMaterial({color:0xffd36b,side:2}),flG=new THREE.CircleGeometry(.16,5);
 const tracer=(a,b)=>{const q=TR.find(t=>t.t<=0)||TR[0];q.t=.07;q.m.visible=true;q.m.position.copy(a).add(b).multiplyScalar(.5);q.m.scale.set(.010,.010,a.distanceTo(b));q.m.lookAt(b)};
 // a shot at Dunn or Petrov: it goes past them into whatever is behind
 function shotAt(e,q){const mz=new THREE.Vector3(0,.02,.82).applyMatrix4(e.J.gun.matrixWorld);v2.set(q.x+rnd(.8,.35)*(Math.random()<.5?-1:1),q.y+rnd(1.7,.5),q.z+rnd(.5,-.5)).sub(mz).normalize();const l=Math.min(60,G.coverDist(mz,v2,60)),h=mz.clone().addScaledVector(v2,l);SF.gun(.2+.5*far(e.x,e.z,e.y));tracer(mz,h);if(l<59)G.burst(h.x,h.y,h.z,0xd8d0c4,4,2.4);G.burst(mz.x,mz.y,mz.z,0xffd36b,3,2);q.duck2=.5}
 const seesOne=(e,q)=>{eye(e,v1);v2.set(q.x,q.y+1.2,q.z).sub(v1);const d=v2.length();if(d>26)return 0;v2.divideScalar(d);return G.coverDist(v1,v2,d)>=d-.5?d:0};
 // in the lobby they go from cover to cover, each time nearer, to different sides; those who carry a pipe or a shovel go for the player or for Dunn
 const covPick=e=>{let b=null,bs=1e9;e.want=Math.max(5,(e.want||14)-3.2);for(const c of COV){const x=X(c[0]),z=Z(c[1]),dp=Math.hypot(x-P.x,z-P.z);if(dp<4||M.reb.some(o=>o!==e&&o.hp>0&&(o.cv===c||near2(o,{x,z})<1.1))||M.ally.some(a=>near2(a,{x,z})<1.6))continue;const de=Math.hypot(x-e.x,z-e.z),s=Math.abs(dp-e.want)*1.2+de*.45+rnd(4);if(s<bs){bs=s;b=c}}e.cv=b;e.spot=b?[X(b[0]),Z(b[1]),0]:null;e.quit=0;e.lost=Math.min(e.lost,0);e.cvT=rnd(7.5,4)};
 function shot(e){if(e.at){shotAt(e,e.at);return}const mz=new THREE.Vector3(0,.02,.82).applyMatrix4(e.J.gun.matrixWorld),d=Math.hypot(P.x-e.x,P.z-e.z),mv=Math.min(1,(P.sp||0)/5),p=cl(.80-.017*d,.24,.72)*(1-.45*mv)*(P.cr?.8:1)*(e.easy?.35:1)*(e.miss?1:.35);e.miss=1;const ok=los(e)&&Math.random()<p,to=new THREE.Vector3(P.x,P.y+P.eh-.25,P.z);
  if(!ok){to.x+=rnd(.9,.35)*(Math.random()<.5?-1:1);to.y+=rnd(.7,-.3)}SF.gun(.25+.6*far(e.x,e.z,e.y));harm(e);flashAt(mz);v2.copy(to).sub(mz).normalize();const L2=Math.min(60,G.coverDist(mz,v2,60));if(!ok||L2<to.distanceTo(mz)-.4){const h=mz.clone().addScaledVector(v2,L2);tracer(mz,h);if(L2<59)G.burst(h.x,h.y,h.z,0xd8d0c4,4,2.4);if(D.glass)G.glHit(mz,h)}else{to.y-=.25;v2.copy(mz).sub(to).normalize();tracer(mz,to.addScaledVector(v2,Math.min(4,d*.5)));hurt(e,RB.ball)}G.burst(mz.x,mz.y,mz.z,0xffd36b,3,2)}
 function think(e,dt){e.t+=dt;e.hurt-=dt;if(e.hp<=0){if(e.dk<1){e.dk=Math.min(1,e.dk+dt*1.9);lie(e,e.dk);e.pose()}return}
  if(e.at&&(!M.ally.includes(e.at)||near2(e,P)<4.5&&Math.abs(e.y-P.y)<2))e.at=null;const Q=e.at||P,dx=Q.x-e.x,dz=Q.z-e.z,d=Math.hypot(dx,dz),same=Math.abs(Q.y-e.y)<1.4;e.pitch=0;if((e.lt-=dt)<=0){e.lt=.22+rnd(.1);e.see=e.veil&&e.veil()?0:los(e)}
  if(!e.aw){if(notice(e,dt))alarm(e);if((e.old1=(e.old1||0)+dt)>60&&!e.wv){wake(e);e.quit=1}if(e.see&&e.see<(e.range||RB.see)){wake(e);for(const o of M.reb)if(near2(o,e)<9&&Math.abs(o.y-e.y)<2)wake(o)}
   if(e.idle){e.idle(e,dt);return}if(e.smash){const k=(e.t*.62)%1;PO.club(e,e.t,e.gun?.0:k);if(e.gun)PO.rifle(e,e.t,0);if(k<e.pk0&&!e.gun&&d<26){SF.glass(.5*far(e.x,e.z,e.y));if(vis(e))G.burst(e.x+Math.sin(e.yaw)*.7,e.y+1.1,e.z+Math.cos(e.yaw)*.7,0x8c1420,5,3)}e.pk0=k}else if(e.walkTo){const s=step(e,1.9,dt,e.walkTo);PO[e.gun?'rifle':'club'](e,e.t,0,s>.2?{walk:e.d}:{})}else PO[e.gun?'rifle':'club'](e,e.t,0);return}
  if(e.upT>0){e.upT-=dt;PO.rummage(e,e.t,1-Math.max(0,e.upT)/1.15);if(e.upT<.55&&!e.w){e.hold(e.wp)}if(e.w){e.J.gun.position.set(-.27,1.10,.34);e.J.gun.rotation.set(-1.0,0,0)}turn(e,Math.atan2(dx,dz),e.upT<.75?dt*3:0);return}
  if(e.leave){const s=step(e,3.4,dt,e.leave);PO.rifle(e,e.t,0,{walk:e.d,run:1});if(s<.1||!zoneBit(e.x,e.y,e.z)&&(e.lost+=dt)>1.2)e.gone=1;return}
  if(!e.gun){// ---- a farmhand
   if(e.sw>0){swing(e,dt,d,same);if(d<4&&same)turn(e,Math.atan2(dx,dz),dt*3);if(e.sw>=.62&&!e.sd){e.sd=1;harm(e);pop(700,.12,.18,0,'bandpass',1.2);if(d<2.15&&same&&!e.at){hurt(e,RB.melee);pop(180,.5,.12);G.shake(.35)}}if(e.sw>=1){e.sw=0;e.cd=.55}PO.club(e,e.t,e.sw||0);return}
   e.cd=(e.cd||0)-dt;if(d<1.75&&same){e.fs=0;turn(e,Math.atan2(dx,dz),dt*5);if(e.cd<=0&&!M.still&&M.time-(e.wkT||0)>.25){e.sw=.001;e.sd=0}PO.club(e,e.t,0);return}
   if(e.pen&&e.pen()){turn(e,Math.atan2(dx,dz),dt*4);PO.club(e,e.t,0);return} // the ward's doors are shut between them: he waits for him
   // held up for a second: another way round, for a moment
   if(e.det&&((e.detT-=dt)<=0||Math.hypot(e.det[0]-e.x,e.det[1]-e.z)<.4))e.det=null;
   const s=step(e,RB.run*(e.hurt>0?.45:1),dt,e.det||(e.at?[e.at.x,e.at.z,e.at.y]:null));PO.club(e,e.t,0,{walk:e.d,run:1});if(s<.3)PO.club(e,e.t,0);if((e.fs=s<.5?(e.fs||0)+dt:0)>.9){e.fs=0;e.det=detour(e);e.detT=1.1}return}
  // ---- a rifleman
  // He is a farmer in a panic: after one or two shots he changes place (move), close by he backs away while he aims, very close he swings the gun; he stands still only to aim, to work the bolt, to
  // reload, or down behind something that really hides him. e.idl: how long he has stood about
  e.mt-=dt;const face=()=>turn(e,Math.atan2(dx,dz),dt*4.5),mine=e.see&&!e.at&&same;
  if(e.mode==='panic'){PO.panic(e,e.t);if(e.mt<=0){e.mode='low';e.mt=.35;if(e.see)move(e,d,1)}return}
  if(e.sw>0){swing(e,dt,d,same);if(d<4&&same)turn(e,Math.atan2(dx,dz),dt*3);if(e.sw>=.62&&!e.sd){e.sd=1;harm(e);pop(700,.12,.18,0,'bandpass',1.2);if(d<2.15&&same&&!e.at){hurt(e,RB.melee);pop(180,.5,.12);G.shake(.35)}}PO.butt(e,e.t,Math.min(1,e.sw));if(e.sw>=1){e.sw=0;e.cd=1.1;e.idl=0;if(e.mode!=='rl')e.mt=Math.max(e.mt,.3)}return}
  e.cd=(e.cd||0)-dt;if(mine&&d<2&&e.cd<=0&&!M.still&&M.time-(e.wkT||0)>.25){e.sw=.001;e.sd=0;e.mv=null;e.duck=0;if(e.mode==='rl')e.mt+=1.05;else{e.mode='low';e.mt=1.3}PO.butt(e,e.t,0);return}
  if(e.mode==='rl'){face();PO.rifle(e,e.t,0,{rl:cl(1-e.mt/RB.RL,.01,1)});if(e.mt<=0){e.mode='low';e.n=RB.MAG;e.mt=.4}return}
  if(e.mode==='up'){face();const k=cl(1-e.mt/RB.RA,0,1),u=ss(0,.55,k);if(mine&&d<6&&away(e,1.15,dt)>.3)PO.backoff(e,e.t,u,e.bk);else PO.rifle(e,e.t,u);if(M.still||!e.see&&!e.at&&k<.5||onLine(e,Q)){e.mode='low';e.mt=.3;return}if(e.mt<=0&&(e.at||turnOk(e))){e.pose();shot(e);e.n--;e.shs=(e.shs||0)+1;e.mode='bolt';e.mt=RB.BO}return}
  if(e.mode==='bolt'){const k=1-e.mt/RB.BO;PO.rifle(e,e.t,1-ss(.05,.3,k)*.75,{rl:k>.2&&k<.8?.3+k*.3:0});if(k<.1)e.J.tor.rotation.x-=.12;if(e.mt<=0){e.at=null;e.mode=e.n>0?'low':'rl';e.idl=0;e.duck=0;if(e.n<=0){e.mt=RB.RL;return}if(e.see&&e.shs>=(e.shN||1)&&move(e,d,0))return;e.duck=e.spot&&Math.random()<.55&&hides(e.x,e.y,e.z);e.mt=e.duck?rnd(2.6,1.3):rnd(.8,.2)}return}
  // on his way to the place he picked: in a hurry, not steady
  if(e.mv){const l=Math.hypot(e.mv[0]-e.x,e.mv[1]-e.z),s=step(e,RB.walk*(1.3+.25*Math.sin(e.t*6)),dt,e.mv);PO.rifle(e,e.t,0,{walk:e.d,run:1});e.mvs=s<.4?(e.mvs||0)+dt:0;if(l<.3||(e.mvT-=dt)<=0||e.mvs>.35){e.mv=null;e.mvs=e.idl=0;e.mt=Math.min(Math.max(e.mt,.05),.35)}return}
  // low: to his spot, or after you when he has not seen you for a while
  // not more guns up at a time than AIM says (the living only). Some of them shoot at Dunn and Petrov instead
  const room=()=>{let n=0;for(const o of M.reb)if(o.mode==='up'&&!o.at&&o.hp>0)n++;return n<aimMax()&&!M.still||(e.mt=rnd(.7,.3),false)};
  if(e.adv){if((e.cvT=(e.cvT||0)-dt)<=0&&P.y<3)covPick(e);if(hidT>3.2&&!e.quit&&P.y<3){e.quit=1;e.spot=null;e.cvT=rnd(6,4)}
   if(e.mt<=0&&(!e.see||Math.random()<.02)&&(e.aT=(e.aT||0)-dt)<=0){e.aT=.6;const q=M.ally.find(a=>Math.random()<.7&&seesOne(e,a));if(q&&Math.random()<.6&&!onLine(e,q)){e.at=q;e.mode='up';e.mt=RB.RA;return}}}
  const farS=e.see>32;if(farS&&!e.adv&&e.spot){e.spot=null;e.quit=1} // he sees you from too far to shoot: he comes closer
  e.lost=e.see?0:e.lost+dt;const sp=e.spot&&e.lost<4.5&&!e.quit?e.spot:null,ds=sp?Math.hypot(sp[0]-e.x,sp[1]-e.z):0;if(e.spot&&e.lost>=4.5)e.quit=1;
  // somebody on his line: to the side until it is clear
  if(mine&&!farS&&!(e.duck&&e.mt>0)&&onLine(e,P)){face();e.asT=(e.asT||0)+dt;if(e.asT>2.2&&(e.asT=0,move(e,d,0)))return;if(aside(e,dt))e.idl=0;else e.idl=(e.idl||0)+dt;PO.aside(e,e.t,.15,e.ad);return}e.asT=0;
  if(sp&&ds>.5&&!(e.see&&e.see<9)){const s=step(e,RB.walk*1.35,dt,sp);e.ns=s<.2?(e.ns||0)+dt:0;if(e.ns>1)e.spot=null;PO.rifle(e,e.t,0,{walk:e.d,run:1});if(e.see&&e.mt<=-1.6&&room()){e.mode='up';e.mt=RB.RA}return}
  if(e.see&&!farS||e.duck&&e.mt>0){face();if(d<6)e.duck=0;if(e.mt<=.1)e.duck=0;if(e.mt<=0&&e.see&&e.see<34&&room()){e.mode='up';e.mt=RB.RA;return}
   e.kn=cl((e.kn||0)+(e.duck&&e.mt>.35?dt:-dt)*3.5,0,1);if(mine&&d<6&&!e.kn&&away(e,1.6,dt)>.4){e.idl=0;PO.backoff(e,e.t,.12,e.bk);return}
   if(!e.duck&&(e.idl=(e.idl||0)+dt)>.75){if(!move(e,d,0)&&aside(e,dt)){PO.aside(e,e.t,.12,e.ad);if(e.idl>1.3)e.idl=0;return}}PO.rifle(e,e.t,.12,{low:.42*e.kn});return}
  if(!sp){const v=e.adv?RB.run*.9:RB.walk,s=step(e,v,dt);PO.rifle(e,e.t,0,{walk:e.d,run:e.adv?1:0});if((e.fs=s<.4?(e.fs||0)+dt:0)>.9){e.fs=0;if(e.mv=detour(e))e.mvT=1.1}return}face();PO.rifle(e,e.t,.1)}
 // ---- where a rifleman goes
 // who stands between him and the one he aims at: 1 a civilian (he never shoots then), 2 another rebel
 function onLine(e,q){const dx=q.x-e.x,dz=q.z-e.z,l=Math.hypot(dx,dz)||1,f=(o,w,a,b)=>{if(Math.abs(o.y-e.y)>1.7&&Math.abs(o.y-q.y)>1.7)return false;const x=o.x-e.x,z=o.z-e.z,t=(x*dx+z*dz)/l;return t>a&&t<l-b&&Math.abs(x*dz-z*dx)/l<w};
  for(const c of M.civ)if(f(c.f,.7,.3,0))return 1;for(const o of M.reb)if(o!==e&&o.hp>0&&f(o,.36,.5,.5))return 2;return 0}
 // a small step without turning: off walls, off the others, never over an edge. How fast it went
 function shift(e,vx,vz,dt){const x0=e.x,z0=e.z;e.x+=vx*dt;e.z+=vz*dt;for(const o of M.reb)if(o!==e&&o.hp>0&&Math.abs(o.y-e.y)<1.2){const ax=e.x-o.x,az=e.z-o.z,l=Math.hypot(ax,az)||1e-3;if(l<.75){e.x+=ax/l*(.75-l)*4*dt;e.z+=az/l*(.75-l)*4*dt}}G.pushOutL(e,.34);const y=G.floorL(e.x,e.z,e.y,.3);if(Math.abs(y-e.y)>.3){e.x=x0;e.z=z0;return 0}e.y=y;return Math.hypot(e.x-x0,e.z-z0)/dt}
 const away=(e,v,dt)=>{const x=e.x-P.x,z=e.z-P.z,l=Math.hypot(x,z)||1,s=shift(e,x/l*v,z/l*v,dt);e.bk=(e.bk||0)+s*dt;return s};
 const aside=(e,dt)=>{const x=e.x-P.x,z=e.z-P.z,l=Math.hypot(x,z)||1,w=e.as||(e.as=Math.random()<.5?1:-1),s=shift(e,z/l*w*1.5,-x/l*w*1.5,dt);e.ad=(e.ad||0)+s*w*dt;if(s<.5&&(e.ab=(e.ab||0)+dt)>.15){e.as=-w;e.ab=0}else if(s>=.5)e.ab=0;return s>=.5};
 // does something there really hide a man who ducks?
 const hides=(x,y,z)=>{v1.set(P.x,P.y+P.eh-.1,P.z);v2.set(x,y+.95,z).sub(v1);const l=v2.length();return G.coverDist(v1,v2.divideScalar(l),l)<l-.3};
 // can he walk there in a straight line, on this floor, with nobody there?
 function open(e,x,z){if(G.nodeOf(x,z,e.y)<0||G.lineHit(e,x,z))return false;const l=Math.hypot(x-e.x,z-e.z),n=Math.ceil(l/.5);for(let i=1;i<=n;i++)if(Math.abs(G.floorL(e.x+(x-e.x)*i/n,e.z+(z-e.z)*i/n,e.y,.1)-e.y)>.25)return false;const near=o=>Math.hypot(o.x-x,o.z-z)<1;return !M.reb.some(o=>o!==e&&o.hp>0&&(near(o)||o.mv&&Math.hypot(o.mv[0]-x,o.mv[1]-z)<1))&&!M.civ.some(c=>near(c.f)&&Math.abs(c.f.y-e.y)<1.5)}
 // a new place: a few steps to the side, or cover close by. hide: he wants cover
 function move(e,d,hide){const a0=Math.atan2(e.x-P.x,e.z-P.z),want=hide||d<6||Math.random()<.4;let b=null,bs=1e9;for(let i=0;i<14;i++){const a=i<8?a0+(i%2?1:-1)*(PI/2+rnd(.5,-.6)):a0+rnd(PI,-PI),r=i<8?rnd(2.8,1.2):rnd(5,1.8),x=e.x+Math.sin(a)*r,z=e.z+Math.cos(a)*r,dp=Math.hypot(x-P.x,z-P.z);if(dp<4.5&&dp<d+.6||dp>30||!open(e,x,z))continue;
   v1.set(P.x,P.y+P.eh-.1,P.z);v2.set(x,e.y+1.45,z).sub(v1);const l=v2.length(),see=G.coverDist(v1,v2.divideScalar(l),l)>=l-.3,s=rnd(2)+r*.25+(see?0:want?2:4)+(hides(x,e.y,z)?(want?-4:-1):0)+(onLine({x,z,y:e.y},P)?3:0);if(s<bs){bs=s;b=[x,z,e.y]}}
  if(!b)return false;e.mv=b;e.mvT=2;e.mvs=0;e.shs=0;e.shN=Math.random()<.5?1:2;e.idl=0;if(e.spot){e.spot=b;e.cv=null}return true}
 // round whatever holds him up
 function detour(e){for(let i=0;i<14;i++){const a=rnd(PI,-PI),r=rnd(3.4,1.4),x=e.x+Math.sin(a)*r,z=e.z+Math.cos(a)*r;if(open(e,x,z))return [x,z,e.y]}return null}
 const FARB=20;
 const vis=e=>zoneBit(e.x,e.y,e.z);
 // ---- the fallen. Before a body falls a place is found for it: 1.8 m of even floor, level or along a stair's slope (it then lies along the slope), with no wall, furniture or loose thing in it.
 // It turns and slides there while it falls. So does the gun, and whatever else is dropped
 const smallNear=(x,z,y)=>{const L=[];for(const b of D.sm||[])if(b[4]<y+1.1&&b[5]>y-.7&&b[0]<x+3.2&&b[1]>x-3.2&&b[2]<z+3.2&&b[3]>z-3.2)L.push(b);for(const [a,c,r] of A.loose(x,z,y))L.push([a-r,a+r,c-r,c+r,y,y+.4]);
  for(const b of bodies)if(Math.abs(b.fy-y)<1&&near2(b.f,{x,z})<3)for(let t=.2;t<1.8;t+=.35){const f=b.f,h=(f.pt||0)>0?1:-1,a=f.x+Math.sin(f.yaw)*h*t,c=f.z+Math.cos(f.yaw)*h*t;L.push([a-.12,a+.12,c-.12,c+.12,b.fy-.6,b.fy+.9])}return L};
 const inner=(L,x,z,y,lo,hi)=>{for(const b of L)if(x>b[0]-.04&&x<b[1]+.04&&z>b[2]-.04&&z<b[3]+.04&&b[4]<y+hi&&b[5]>y+lo)return true;for(const q of G.solNear(x,z))if(G.sIn(q,x,z,.05)&&q.b<y+hi&&G.sTop(q,x,z)>y+lo)return true;return false};
 // how a body lies with its feet at x, z and its head toward a: null, or the slope toward its head
 function even(x,z,y0,a,L){const dx=Math.sin(a),dz=Math.cos(a),H2=[];let y=y0;for(let i=0;i<11;i++){const t=i*.185,h=G.floorL(x+dx*t,z+dz*t,y+.05,0);if(Math.abs(h-y)>.13)return null;H2.push(y=h)}const s=(H2[10]-H2[0])/1.85;if(Math.abs(s)>.42)return null;for(let i=0;i<11;i++)if(Math.abs(H2[i]-H2[0]-s*i*.185)>.035)return null;
  for(let i=0;i<11;i++){const t=i*.185,w=i>4&&i<10?.62:.30,q=H2[0]+s*t;for(const k of [-w,-w/2,0,w/2,w]){const X2=x+dx*t+dz*k,Z2=z+dz*t-dx*k;if(Math.abs(k)<.32&&Math.abs(G.floorL(X2,Z2,q+.05,0)-q)>.04||Math.abs(G.floorL(X2,Z2,q+.05,0)-q)>.05||inner(L,X2,Z2,q,.07,.42))return null}}return s}
 function fit(e,v){const y0=G.floorL(e.x,e.z,e.y,.3),L=smallNear(e.x,e.z,y0),N=e.yaw;for(const r of [0,.35,.7,1.05,1.4,1.8])for(let q=0;q<(r?10:1);q++){const b=N+PI+q*2*PI/10,x=e.x+Math.sin(b)*r,z=e.z+Math.cos(b)*r;let y=y0;if(r){let ok=1;for(let t=.35;t<=r+.01;t+=.35){const h=G.floorL(e.x+Math.sin(b)*t,e.z+Math.cos(b)*t,y+.05,0);if(Math.abs(h-y)>.2||inner([],e.x+Math.sin(b)*t,e.z+Math.cos(b)*t,h,.4,1.2)){ok=0;break}y=h}if(!ok)continue}
   for(let i=0;i<24;i++){const a=i<16?N+(v===1?0:PI)+(i%2?1:-1)*((i+1)>>1)*PI/8:Math.round(N/(PI/2))*PI/2+(i-16)*PI/4,s=even(x,z,y,a,L);if(s==null)continue;const d=Math.atan2(Math.sin(a-N),Math.cos(a-N)),fw=Math.abs(d)<PI/2,vv=fw?1:v===1?0:v,yaw=fw?a:a+PI;return {x,z,y,v:vv,yaw:N+Math.atan2(Math.sin(yaw-N),Math.cos(yaw-N)),pt:(fw?1:-1)*(PI/2-.02-Math.atan(s)),s}}}
  M.noFit=(M.noFit||0)+1;return {x:e.x,z:e.z,y:y0,v,yaw:N,pt:(v===1?1:-1)*(PI/2-.02),s:0}}
 const lie=(e,k)=>{const f=e.ft,q=k*k,w=ss(0,1,k);PO.dead(e,k,e.v);e.pitch=f.pt*q;e.x=f.x0+(f.x-f.x0)*w;e.z=f.z0+(f.z-f.z0)*w;e.yaw=f.yaw0+(f.yaw-f.yaw0)*w;e.y=f.y0+(f.y-f.y0)*w+((e.dy||0)+[.04,.045,.04,.06][e.v||0]*q)/Math.cos(Math.atan(f.s))};
 const falls=(e,v)=>{const f=fit(e,v);e.v=f.v;e.fy=f.y;e.pt=f.pt;e.ft={...f,x0:e.x,z0:e.z,y0:e.y,yaw0:e.yaw};bodies.push({f:e,fy:+f.y.toFixed(3),v:f.v});bleed(e)};
 // a dropped thing: flat on the floor or the slope beside him, clear of everything. len: how long it is
 const nUp=new THREE.Vector3(),q0=new THREE.Quaternion(),q2=new THREE.Quaternion(),eu=new THREE.Euler();
 function lay(m,x0,z0,y0,len,rx,rz,lift){{const g=m.geometry;g.computeBoundingBox();const b=g.boundingBox;len=Math.max(-b.min.z,b.max.z)}y0=G.floorL(x0,z0,y0,0);const L=smallNear(x0,z0,y0);for(let i=0;i<60;i++){const r=.55+.06*i,b=i*2.4,x=x0+Math.sin(b)*r,z=z0+Math.cos(b)*r,a=i*1.7,y=G.floorL(x,z,y0+.35,0);if(Math.abs(y-y0)>1)continue;const gx=(G.floorL(x+.12,z,y+.05,0)-G.floorL(x-.12,z,y+.05,0))/.24,gz=(G.floorL(x,z+.12,y+.05,0)-G.floorL(x,z-.12,y+.05,0))/.24;if(Math.hypot(gx,gz)>.5)continue;let ok=1,h0=y0;for(let t=.09;t<r&&ok;t+=.09){const X2=x0+Math.sin(b)*t,Z2=z0+Math.cos(b)*t,h5=G.floorL(X2,Z2,h0+.05,0);if(Math.abs(h5-h0)>.12)ok=0;h0=h5;if(G.solNear(X2,Z2).some(q=>G.sIn(q,X2,Z2,0)&&q.b<y0+.5&&G.sTop(q,X2,Z2)>Math.max(y,y0)+.35))ok=0}if(Math.abs(h0-y)>.12)ok=0;const L5=len+.05,nt=Math.ceil(L5/.09);for(let j=-nt;j<=nt&&ok;j++)for(const w of [-.14,0,.14]){const t=j/nt*L5,X2=x+Math.sin(a)*t+Math.cos(a)*w,Z2=z+Math.cos(a)*t-Math.sin(a)*w,h=y+gx*(X2-x)+gz*(Z2-z);if(Math.abs(G.floorL(X2,Z2,h+.05,0)-h)>.03||inner(L,X2,Z2,h,.03,.25))ok=0}if(!ok)continue;
   nUp.set(-gx,1,-gz).normalize();q0.setFromUnitVectors(e0,nUp);m.quaternion.copy(q0).multiply(q2.setFromEuler(eu.set(0,a,0))).multiply(new THREE.Quaternion().setFromEuler(eu.set(rx,0,rz)));m.position.set(x,y,z).addScaledVector(nUp,lift);return {x,z,y}}
  m.position.set(x0,y0+lift,z0);m.rotation.set(rx,0,rz);return {x:x0,z:z0,y:y0}}
 function kill(e,head){if(e.hp<=0&&e.dead)return;e.hp=0;e.dead=1;e.dk=0;M.kills++;e.flash(0);const w=e.wp;e.hold(null);M.dead=(M.dead||0)+1;falls(e,e.vv!=null?e.vv:head?0:Math.random()*4|0);M.stats[e.gun?'rifle':'farm']=(M.stats[e.gun?'rifle':'farm']||0)+1;const mid=[e.ft.x+Math.sin(e.ft.yaw)*Math.sign(e.pt)*.9,e.ft.z+Math.cos(e.ft.yaw)*Math.sign(e.pt)*.9];
  // what he held falls beside him; the first one's rifle and now and then a few rounds can be picked up
  if(w){const o={G:0};if(w==='arif'){o.kind='rifle';o.m=new THREE.Mesh(rifG,MAT);Object.assign(o,lay(o.m,...mid,e.fy,.45,0,PI/2,.05))}else{o.m=new THREE.Mesh(F.thingG(w),MAT);Object.assign(o,lay(o.m,...mid,e.fy,w==='shovel'?.62:.48,0,w==='rifle'?PI/2:0,.045))}scene.add(o.m);M.drops.push(o)}
  if(M.rf&&w==='rifle'&&(M.dropN=(M.dropN||0)+1)%2===1){const q={kind:'ammo',m:new THREE.Mesh(amG,MAT)};Object.assign(q,lay(q.m,mid[0]+.3,mid[1]-.3,e.fy,.12,0,0,.004));scene.add(q.m);M.drops.push(q)}
  for(const o of M.reb)if(o!==e&&o.hp>0&&near2(o,e)<9&&Math.abs(o.y-e.y)<2){wake(o);if(o.gun&&o.mode!=='rl'&&!o.wait&&Math.random()<.33&&!o.brave){o.mode='panic';o.mv=null;o.mt=rnd(1.2,.7)}}}
 const rifG=F.thingG('arif');
 // the flat marks under the fallen: one shape for all of them, filled in as they fall
 const BN=44,BT=9,blG=new THREE.BufferGeometry(),blA=new THREE.BufferAttribute(new Float32Array(BN*BT*9),3);blG.setAttribute('position',blA);const blM=new THREE.Mesh(blG,new THREE.MeshBasicMaterial({color:0x5e1016,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));blM.frustumCulled=false;let bln=0;
 const mark=(x,y,z,sd=1)=>{const i=bln++%BN,R=k=>.24+.26*(Math.abs(Math.sin(k*7.3+sd*3.1+x*5+z*3))),A=blA.array;for(let k=0;k<BT;k++){const a=k/BT*2*PI,b=(k+1)/BT*2*PI,o=(i*BT+k)*9,q=[0,0,Math.cos(b)*R((k+1)%BT),Math.sin(b)*R((k+1)%BT),Math.cos(a)*R(k),Math.sin(a)*R(k)];for(let j=0;j<3;j++){A[o+j*3]=x+q[j*2];{const fy=G.floorL(A[o+j*3],z+q[j*2+1],y+.3,0);A[o+j*3+1]=(Math.abs(fy-y)<.4?fy:y)+.016}A[o+j*3+2]=z+q[j*2+1]}}blA.needsUpdate=true};
 // under his chest, wherever he fell
 const bleed=e=>{const f=e.ft||e,s=Math.sign(e.pt||-1)*1.15,x=f.x+Math.sin(f.yaw)*s,z=f.z+Math.cos(f.yaw)*s;mark(x,G.floorL(x,z,(e.fy==null?f.y:e.fy)+.5,0),z,f.yaw)};
 const amG=F.S.geo(F.draw(b=>{b.bx('B',0,.06,0,.20,.12,.13);b.bx('B-',0,.125,0,.205,.015,.135,{o:.5});for(let i=0;i<4;i++)b.co('H',[-.06+i*.04,.12,0],[-.06+i*.04,.165,0],.011,.009,{n:6,o:.4})}),G.CUN,.004);
 yield;
 // ---- Dunn and Petrov --------------------------------------------------------------------------------------------------------------------------------------------------------
 // Dunn: a heavy shotgun, up the middle, whoever comes close. Petrov: a long rifle, from the side or a little higher, those at the back. They go from cover to cover on their own, look where they
 // shoot, reload behind something, and move toward M.front when a push ends. Never through the player's line: they wait for it to be clear. A third of the kills between them: when they are ahead they miss more
 const AL={dunn:{n:6,rl:3.0,cd:[1.7,1.15],far:15,best:7,sp:4.4,spots:DSP},petrova:{n:5,rl:2.7,cd:[2.9,2.1],far:40,best:15,sp:4.6,spots:PSP}};
 function ally(k,x,z,f,deg){const e=person(k,x,z,f,deg);Object.assign(e,{T:{r:.38},ali:1,k,cd:rnd(2,1),up:0,d:0,rl:0,n:AL[k].n,kl:0,mvT:0,low:0,rk:0});M.ally.push(e);allyT(e,0);e.pose();return e}
 const share=()=>{const a=M.ally.reduce((n,e)=>n+(e.kl||0),0)+(M.klOff||0),t=(M.dead||0)-(M.dead0||0);return t<3?.3:a/t};
 // is this place between the player's eye and what he aims at?
 const inLine=(x,z,y)=>{const dx=x-P.x,dz=z-P.z,l=Math.hypot(dx,dz);if(l>16||l<.01||Math.abs(y-P.y)>2.4)return false;const f=-dx*Math.sin(P.yaw)-dz*Math.cos(P.yaw),s=Math.abs(dx*Math.cos(P.yaw)-dz*Math.sin(P.yaw));return f>.2&&s<.55+f*.05};
 function spotFor(e,T2){const q=AL[e.k];let b=null,bs=1e9;for(const c of q.spots){const x=X(c[0]),z=Z(c[1]),y=c[2]||0,me=near2(e,{x,z});if(Math.hypot(x-P.x,z-P.z)<1.8||M.ally.some(a=>a!==e&&(a.sp3===c||near2(a,{x,z})<1.6))||inLine(x,z,y))continue;let s=me*.35+rnd(2.5);if(T2){const d=near2(T2,{x,z});s+=Math.abs(d-q.best)*(d<q.best?1.6:.9);v1.set(x,y+1.4,z);v2.set(T2.x,T2.y+1.1,T2.z).sub(v1);const l=v2.length();if(G.coverDist(v1,v2.divideScalar(l),l)<l-.6)s+=6}if(M.front)s+=Math.hypot(x-X(M.front[0]),z-Z(M.front[1]))*(T2?.25:1.1);if(e.k==='petrova'&&c[2])s-=1.5;if(s<bs){bs=s;b=c}}if(b){e.sp3=b;e.goal=[X(b[0]),Z(b[1]),b[2]||0]}}
 function allyT(e,dt){e.t+=dt;e.pitch=0;if(e.act){e.act(e,dt);return}const q=AL[e.k];e.duck2=Math.max(0,(e.duck2||0)-dt);
  // whom: Dunn the nearest, Petrov the one farthest back
  if((e.lk=(e.lk||0)-dt)<=0){e.lk=.25;let b=null,bs=1e9;for(const r of M.reb)if(r.hp>0&&r.aw&&!r.leave&&Math.abs(r.y-e.y)<4){const d=near2(r,e);if(d>q.far)continue;eye(e,v1);v2.set(r.x,r.y+1.1,r.z).sub(v1).normalize();if(G.coverDist(v1,v2,d)<d-.6)continue;const s=e.k==='dunn'?d:d<3.5?-9:-d*.5+(r.gun?0:4);if(s<bs){bs=s;b=r}}e.tg=b}
  const b=e.tg&&e.tg.hp>0?e.tg:e.tg=null,bd=b?near2(b,e):99;
  if(e.auto&&!e.goal&&(e.mvT-=dt)<=0&&e.rl<=0){let n=b;if(!n){let d=1e9;for(const r of M.reb)if(r.hp>0&&r.aw&&!r.wv){const l=near2(r,e);if(l<d){d=l;n=r}}}const o=e.sp3;spotFor(e,n);if(e.sp3===o)e.goal=null;e.mvT=rnd(7,4)}
  if(e.goal){// on the way. Not across the player's line while he fights: he waits, low, till it is clear
   const hx=Math.sin(e.yaw),hz=Math.cos(e.yaw),nx=e.x+hx*.7,nz=e.z+hz*.7;if(e.auto&&!inLine(e.x,e.z,e.y)&&inLine(nx,nz,e.y)&&(e.wt=(e.wt||0)+dt)<3){e.low=cl(e.low+dt*4,0,1);PO.rifle(e,e.t,.1,{low:.42*e.low});return}
   const s=step(e,e.sp||q.sp,dt,e.goal);e.wt=Math.max(0,(e.wt||0)-dt*.5);e.low=cl(e.low-dt*5,0,1);const l=Math.hypot(e.goal[0]-e.x,e.goal[1]-e.z);
   // somebody right in front of Dunn: he shoots from where he is
   const st=e.k==='dunn'&&b&&bd<5.5&&e.rl<=0&&e.cd<=.3;PO.rifle(e,e.t,0,s>.25?{walk:e.d,run:1}:{});if(l<.35||(e.stk||0)>1.2||st&&e.auto){e.goal=null;e.stk=0;e.mvT=Math.max(e.mvT,st?1.6:rnd(6,3.5))}if(!st)return}
  // never in the player's way, nor in his line: a step aside
  const px=e.x-P.x,pz=e.z-P.z,pl=Math.hypot(px,pz)||1;if(pl<1.15&&Math.abs(P.y-e.y)<1.2){e.x+=px/pl*2.6*dt;e.z+=pz/pl*2.6*dt;G.pushOutL(e,.34)}else if(e.auto&&pl<9&&inLine(e.x,e.z,e.y)){const s=(e.x-P.x)*Math.cos(P.yaw)-(e.z-P.z)*Math.sin(P.yaw)>=0?1:-1,x0=e.x,z0=e.z;e.x+=Math.cos(P.yaw)*s*1.9*dt;e.z-=Math.sin(P.yaw)*s*1.9*dt;G.pushOutL(e,.34);e.d+=Math.hypot(e.x-x0,e.z-z0);if(Math.hypot(e.x-x0,e.z-z0)<dt*.6)e.mvT=Math.min(e.mvT,.2)}
  {const fy=G.floorL(e.x,e.z,e.y,.3);if(Math.abs(fy-e.y)<.7)e.y=fy}
  if(e.rl>0){e.rl-=dt;e.low=cl(e.low+dt*3,0,1);PO.rifle(e,e.t,0,{rl:cl(1-e.rl/q.rl,.01,1),low:.42*e.low});if(e.rl<=0)e.n=q.n;return}
  if(!b&&e.n<q.n*.6&&!M.reb.some(r=>r.hp>0&&r.aw&&near2(r,e)<9)){e.rl=q.rl;snd('reload',.3*far(e.x,e.z,e.y));return}
  e.cd-=dt;if(b)turn(e,Math.atan2(b.x-e.x,b.z-e.z),dt*5);else if(M.front&&e.auto)turn(e,Math.atan2(X(M.front[0])-e.x,Z(M.front[1])-e.z),dt*2);e.up=cl(e.up+(b&&e.cd<.7?1:-1)*dt*3.4,0,1);const dn=b&&e.cd<.9?0:e.duck2>0?1:b?.8:.35;e.low+=cl(dn-e.low,-dt*3.2,dt*3.2);
  if(e.kk>0){e.kk=Math.max(0,e.kk-dt*3)}PO.rifle(e,e.t,e.up,{low:.42*e.low});if(e.kk>0){e.J.tor.rotation.x-=.16*e.kk}
  if(b&&e.cd<=0&&e.up>.95&&e.low<.2){let a=Math.atan2(b.x-e.x,b.z-e.z)-e.yaw;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>.12)return;e.cd=rnd(...q.cd);e.kk=1;e.pose();const mz=new THREE.Vector3(0,.02,.75).applyMatrix4(e.J.gun.matrixWorld),sh=share(),luck=sh>.36?.10:sh>.32?.45:sh<.25?1.35:1;G.burst(mz.x,mz.y,mz.z,0xffd36b,4,2.4);e.fired=(e.fired||0)+1;
   if(e.k==='dunn'){SF.sg(.35+.5*far(e.x,e.z,e.y));for(let i=0;i<4;i++){v2.set(b.x+rnd(.35,-.35),b.y+rnd(1.5,.8),b.z+rnd(.35,-.35));tracer(mz,v2)}const ok=Math.random()<(bd<5?.85:bd<9?.6:.3)*luck;if(ok){b.hp-=bd<6?70:36;b.hurt=.6}}
   else{SF.lr(.3+.45*far(e.x,e.z,e.y));const ok=Math.random()<.62*luck;v2.set(b.x+(ok?0:rnd(.8,-.8)),b.y+1.25,b.z+(ok?0:rnd(.5,-.5)));tracer(mz,v2);if(ok)b.hp-=80}
   if(b.hp<=0&&!b.dead){e.kl++;kill(b)}else if(b.hp>0&&b.hp<(b.gun?RB.hpR:RB.hp)){b.flash(1);b.flT=.07}if(--e.n<=0){e.rl=q.rl;snd('reload',.3*far(e.x,e.z,e.y))}}}
 // ---- shooting: the player's shots are worked out here, against these people and the building's own cover -------------------------------------------------------------------------
 const ray=new THREE.Vector3(),pt=new THREE.Vector3();
 // the first thing along a line: {t, e, w} for a person, {t} for a wall
 function trace(o,d){let best={t:G.coverDist(o,d,80)};const test=(e,q,pad)=>{const h=q.hit(o,d,pad);if(h&&h.t<best.t)best={t:h.t,e,w:h.w}};for(const e of M.reb)if(e.hp>0&&Math.abs(e.y-P.y)<8)test(e,e,.02);for(const c of M.civ){if(Math.abs(c.f.y-P.y)>8)continue;test(c,c.f,-.012);if(c.kid)test(c,c.kid,0)}for(const f of M.extra)test({civ:1},f,-.012);if(host){if(host.r.hp>0)test(host.r,host.r,.02);test(host.m,host.m.f,-.03)}return best}
 M.trace=trace;
 M.shoot=g=>{cam.updateMatrixWorld();cam.getWorldDirection(ray);flashAt(cam.position);const o=cam.position;let h=trace(o,ray);
  // a thumb's help: close beside a rebel, with nobody else on that line, the shot goes to him. Never at the hostage's man or the last one
  if(G.touch()&&!h.e&&!host){let ba=.062;for(const e of M.reb)if(e.hp>0){e.head(v1);v3.set(e.x,(e.y+v1.y)/2+.25,e.z);for(const q of [v1,v3]){v2.copy(q).sub(o);const l=v2.length();if(l>45)continue;v2.divideScalar(l);const a=ray.angleTo(v2);if(a<ba){const t=trace(o,v2.clone());if(t.e===e){ba=a;h=t;pt.copy(v2)}}}}if(h.e)ray.copy(pt)}
  pt.copy(o).addScaledVector(ray,Math.min(h.t,80));if(D.glass)G.glHit(o,pt);
  // the old man: no shot hurts him. One at him, or into whatever is beside him, and his moment begins (ending)
  if(old&&old.on&&!endK&&!h.e){v3.set(old.x,old.y+.55,old.z).sub(o);const l=Math.max(0,v3.dot(ray));if(v3.addScaledVector(ray,-l).length()<.55&&Math.abs(h.t-l)<2.2||Math.hypot(pt.x-old.x,pt.y-old.y-.5,pt.z-old.z)<1.5)old.call=1}
  for(const e of M.reb)if(!e.aw&&e.hp>0&&Math.abs(e.y-P.y)<3){const l=near2(e,P);if(l<15&&!e.wv)alarm(e);else if(l<(e.ear||26))wake(e)}
  if(!h.e){if(h.t<79)G.burst(pt.x,pt.y,pt.z,0xcfc6b8,5,2.6);return}
  if(h.e.civ){lose('civ');return}if(M.door&&M.door.w.includes(h.e)&&!M.door.shot){M.door.shot=1;if(h.e.wv===2)h.e=M.door.w[0]}else if(h.e.wv===2)return;
  const e=h.e,head=h.w==='h',dmg=g.dmg*(head?9:1);G.hit(head);G.burst(pt.x,pt.y,pt.z,0x7a1019,3,1.8);if(e===(host&&host.r)){host.shot=1;return}
  e.hp-=dmg;e.hurt=.45;e.wait=0;e.flash(1);e.flT=.07;wake(e);if(e.hp<=0){G.killFx();kill(e,head)}else if(e.gun&&e.mode==='up'&&Math.random()<.5){e.mode='low';e.mt=.5}else if(e.gun&&!e.brave&&Math.random()<.18){e.mode='panic';e.mv=null;e.sw=0;e.mt=1.2}};
 M.slot=i=>!(M.hold||i===1&&!M.rf);
 // ---- losing and leaving ------------------------------------------------------------------------------------------------------------------------------------------------------
 function lose(why){if(M.lost)return;M.lost=why;mute();(M.losses=M.losses||[]).push(why);G.dropInputs();hush(1);G.state('paused');try{document.exitPointerLock()}catch(e){}$('hurt').style.opacity=0;card(why==='civ'?'You shot a civilian.':'','',[['Try again',()=>M.start(M.cp)],['Leave',()=>M.quit()]])}
 M.died=()=>lose('dead');
 M.quit=()=>{off();if(cam.fov!==75){cam.fov=75;cam.updateProjectionMatrix()}G.msnEnd()};
 const hush=v=>{if(SD)SD.mute(v)};
 const watch=()=>{if(SD)hush(document.hidden||G.state()!=='play'?1:0)};let wid=0;
 function clear(){tasks=[];mute();dkEnd();for(const e of [...M.reb,...M.ally])e.free();for(const b of bodies)if(!M.reb.includes(b.f))b.f.free();for(const c of M.civ)free(c);for(const o of M.drops)scene.remove(o.m);if(host){host.r.free();free(host.m);if(host.gun)scene.remove(host.gun)}if(old)old.free();if(gid)gid.free();if(CRT)scene.remove(CRT);if(CR2)scene.remove(CR2);CR2=null;M.lead=0;M.mk=M.pg=null;M.pt=0;if(slv){scene.remove(slv);slv=null}
  blA.array.fill(0);blA.needsUpdate=true;bln=0;for(const f of M.extra)f.free();M.extra=[];M.reb=[];M.ally=[];M.two=null;M.civ=[];M.drops=[];bodies=[];host=old=gid=CRT=cam2=null;M.hitE=null;M.door=null;for(const t of TR){t.t=0;t.m.visible=false}for(const m of MKS)m.style.display='none';for(const e of [oB,pR,sB])e.classList.remove('on');M.obj='';prT=objT=subT=0;goalP=null;endK=0;carry.visible=false;G.gun.visible=true;document.body.classList.remove('msnc','msne')}
 function off(){clear();A.off();document.body.classList.remove('msn','msnh','msn1','msnc','msne');ui.remove();bl.remove();cd.remove();G.hemi.intensity=hem0;G.sun.intensity=sun0;hem0=0;clearInterval(wid);if(SD){SD.end();SD=null}if(M.lbl)M.lbl.textContent=M.lbl0;M.lost=0;cam.remove(carry);scene.remove(blM);for(const t of TR)scene.remove(t.m)}
 const light=()=>{G.hemi.intensity=hem0*(1-.27*mood)*(1-lamp)*(1-dark);G.sun.intensity=sun0*(1-.35*mood)*(1-lamp)*(1-dark)};
 const setMood=v=>{mood=v;light();const m=D;scene.fog.color.setHex(v?0xb9aea2:m.sky);[scene.fog.near,scene.fog.far]=v?[16,70]:m.fog||[18,75];scene.background.setHex(v?0xb9aea2:m.sky)};
 // ---- starting, from a checkpoint -------------------------------------------------------------------------------------------------------------------------------------------
 M.start=n=>{const S=SAV.get().m1||{},t0=performance.now();if(!S.v&&n>=5&&n===S.cp)n++;n=CPS[n]?n:0;const c=CPS[n];if(!hem0){hem0=G.hemi.intensity;sun0=G.sun.intensity;document.body.append(ui,bl,cd);cam.add(carry);for(const t of TR)scene.add(t.m);scene.add(blM);M.lbl=document.querySelector('#hud .tl .lbl');M.lbl0=M.lbl.textContent;M.lbl.textContent='Health';wid=setInterval(watch,200);if(AC())SD=C.sound(AC(),G.out())}
  clear();cd.style.display='none';M.lost=0;G.state('play');G.reset();G.cuWear(SUIT);G.armR.geometry=AS[0];G.armL.geometry=AS[1];document.body.classList.add('msn');M.cp=n;if(n===0){M.time=0;M.kills=0;M.photo=0;M.dump=0;S.aid=null;S.bd=null}else{M.time=M.time||S.t||0;M.photo=S.ph}
  Object.assign(M,{hold:n===0,still:false,sp:n===0?.62:1,aim:1,atk:n>0?1:0,dropN:0,said:[]});mood=lamp=dark=darkT=hidT=cough=0;quiet=0;M.front=null;M.klOff=0;M.dead0=M.dead||0;setMood(n>0?1:0);A.set(c.on);A.smoke(n>0);A.aid(n>0?1:0);if(n>0&&S.aid)A.aids.forEach((a,i)=>{if(S.aid[i])A.use(a)});
  M.rf=c.rf?1:0;L.cur=0;L.swapTo=0;L.ammo={pistol:12,rifle:0};L.res={rifle:0};if(M.rf){const am=Math.max(c.am,S.am||0);L.ammo.rifle=Math.min(30,am);L.res.rifle=Math.min(90,am-L.ammo.rifle);L.cur=L.swapTo=1}G.showModel();
  for(const [k,x,y,z,yw,v,pt] of n>1&&S.bd||[]){const f=fig(k);f.put(x,y,z,yw);PO.dead(f,1,v);if(pt)f.pitch=pt;f.pt=f.pitch;f.fy=y;f.y=y+(f.dy||0)+[.04,.045,.04,.06][v||0];f.pose();f.dead=1;f.hp=0;f.dk=1;bodies.push({f,fy:y,v});bleed(f)}
  if(n>0)for(const h of HIDE)if(n<5||!inDark(h))civ(...h.slice(0,5),'hide',h[5]);
  const [x,z,f,deg]=c.at;P.x=X(x);P.z=Z(z);P.y=f*5;P.yaw=yawOf(deg);P.pitch=0;P.vy=0;P.ground=true;P.y=G.floorL(P.x,P.z,f*5+.5,.3);cam.position.set(P.x,P.y+1.6,P.z);cam.rotation.set(0,P.yaw,0);D.cz=-9;M.pz=G.clZone(cam.position.x,cam.position.y,cam.position.z);black(0);if(n>0)save();cls();
  go(STAGES[n]());if(SD){SD.set('room',.5);SD.set('murmur',n?0:.5)}amb=n===4||n===6?1:n>0&&n<4?.5:0;watch();G.lock();M.ms=performance.now()-t0};
 const cls=()=>{const b=document.body.classList;b.toggle('msnh',!!M.hold);b.toggle('msn1',!M.rf)};
 // ---- the story ----------------------------------------------------------------------------------------------------------------------------------------------------------------
 const face=(q,dt,k=3)=>turn(q,Math.atan2(P.x-q.x,P.z-q.z),dt*k);
 const gideon=(x,z,f,deg)=>{gid=person('gideon',x,z,f,deg);gid.T={r:.38};gid.pz='stand';return gid};
 // ---- Gideon on the walk: he lifts a crate of his own and goes ahead, at the player's own speed, about three metres in front; waits and looks back when the player falls behind (never in a
 // doorway or on a stair), steps out of the way when the player comes close, and sets his crate down beside the other
 const setBox2=()=>{if(CR2){CR2.position.set(X(29.22),10+tableH,Z(12.72));CR2.rotation.y=-.12}};
 const held=(g,h,f)=>{const B={body:1};g.r.arm('L',[.27,h,f-.10],[1,-.6,-.5],[-1.2,0,0],B);g.r.arm('R',[-.27,h,f-.10],[-1,-.6,-.5],[-1.2,0,0],B);if(CR2){CR2.position.set(g.x+Math.sin(g.yaw)*f,g.y+h,g.z+Math.cos(g.yaw)*f);CR2.rotation.y=g.yaw}};
 const noStop=g=>{const x=g.x+37.5,z=g.z+21;return NOSTOP.some(([a,b,c,d,f,h])=>x>a&&x<b&&z>c&&z<d&&g.y>f*5-.6&&g.y<h*5+.6)};
 const ahead=(w,q)=>{const F2=field(X(w[0]),Z(w[1]),w[2]*5),n=G.nodeOf(q.x,q.z,q.y);return F2&&n>=0?F2.dist[n]:9999};
 function leadG(g,dt){
  if(g.pz==='lift'){g.lf+=dt/1.7;const k=Math.min(1,g.lf),b=k<.45?ss(0,.42,k):1-ss(.5,1,k);if(k<.35){turn(g,Math.atan2(X(5.5)-g.x,Z(30.2)-g.z),dt*3)}PO.stand(g,g.t);g.r.hips(0,-.34*b,-.10*b,[.25*b,0,0]);g.r.back(.75*b,0,0);g.r.head(.1,0,0);if(k<.45){const B={body:1};g.r.arm('L',[.27,1.0-.78*b,.42],[1,-.6,-.5],[-.8,0,0],B);g.r.arm('R',[-.27,1.0-.78*b,.42],[-1,-.6,-.5],[-.8,0,0],B)}else{if(!g.lh){g.lh=1;hit('cloth',.8);hit('soft',.8)}const u=ss(.45,1,k);held(g,.17+.91*u,.52-.12*u)}if(k>=1){g.pz='lead';g.wi=0;g.idle=0;M.lead=1}return}
  if(g.pz==='set'){g.lf+=dt/1.1;const k=Math.min(1,g.lf);turn(g,0,dt*3);PO.stand(g,g.t);g.r.back(.30*ss(0,.7,k)*(1-ss(.8,1,k)),0,0);if(k<.8){const u=ss(0,.75,k),x0=g.x+Math.sin(g.yaw)*.40,z0=g.z+Math.cos(g.yaw)*.40;held(g,1.08+.06*Math.sin(u*PI),.40);CR2.position.x+=(X(29.22)-x0)*u;CR2.position.z+=(Z(12.72)-z0)*u;CR2.position.y+=(10+tableH-g.y-1.08)*u;CR2.rotation.y=g.yaw*(1-u)-.12*u}else{setBox2();if(!g.st1){g.st1=1;hit('door',.5)}}if(k>=1){g.pz='back';g.lf=0}return}
  if(g.pz==='back'){const s=step(g,1.5,dt,[X(27.6),Z(11.62),10]);g.lf+=dt;if(s>.2){PO.walk(g)}else PO.stand(g,g.t);if(Math.hypot(g.x-X(27.6),g.z-Z(11.62))<.2||g.lf>4)g.pz='label';return}
  const E2=[29.2,11.72,2],last=g.wi>=WAY.length-1;let w=last?E2:WAY[g.wi];const l=Math.hypot(g.x-X(w[0]),g.z-Z(w[1]));if(!last&&l<1.7&&Math.abs(g.y-w[2]*5)<1.2){g.wi++;return}if(last&&l<.2){g.pz='set';g.lf=0;return}
  let pd=ahead(w,P),gd=ahead(w,g);if(!last&&(g.ck=(g.ck||0)-dt)<=0){g.ck=.4;const n=WAY[g.wi+1];if(ahead(n,P)+3<ahead(n,g)&&pd>gd+3){g.wi++;return}}const L=pd-gd,d=near2(g,P);
  // his speed: the player's own, a little more when he is too close behind, less when he falls back
  let v=cl((P.sp||0)+(3.0-L)*2.4,0,6.6);if((P.sp||0)<.4&&L>1.9)v=0;if(L>5.2)v=0;if(last)v=Math.max(v,2.2);if(v<1&&noStop(g))v=2.4;g.v=(g.v||0)+(v-(g.v||0))*Math.min(1,dt*5);
  let s=0;if(g.v>.25)s=step(g,g.v,dt,[X(w[0]),Z(w[1]),w[2]*5]);
  // out of the player's way
  if(d<1.4&&Math.abs(P.y-g.y)<1.3){const ax=(g.x-P.x)/(d||1),az=(g.z-P.z)/(d||1),hx=Math.sin(g.yaw),hz=Math.cos(g.yaw),mv2=g.v>.25,fx=mv2?hz:Math.cos(P.yaw),fz=mv2?-hx:-Math.sin(P.yaw);if(!g.sd||(g.sdT=(g.sdT||0)-dt)<=0){g.sd=ax*fx+az*fz>=0?1:-1;g.sdT=1.5}const k=(1.5-d)*6*dt,q=d<.8?(.8-d)*8*dt:0,ox=g.x,oz=g.z;g.x+=fx*g.sd*k+ax*q;g.z+=fz*g.sd*k+az*q;G.pushOutL(g,.34);if(Math.hypot(g.x-ox,g.z-oz)<k*.3)g.sd=-g.sd;const d2=near2(g,P);if(d2<.8){g.x=P.x+(g.x-P.x)/(d2||1)*.8;g.z=P.z+(g.z-P.z)/(d2||1)*.8;G.pushOutL(g,.34)}const fy=G.floorL(g.x,g.z,g.y,.3);if(Math.abs(fy-g.y)<.6)g.y=fy}
  g.idle=s>.3?0:g.idle+dt;if(s>.3)g.r.walk(g.d,{step:.62,arms:0,lean:.05});else{PO.stand(g,g.t);if(g.idle>.5)face(g,dt,1.7)}held(g,1.08+(s>.3?.012*Math.sin(g.d*10):0),.40);if(g.idle>.35){let a=Math.atan2(P.x-g.x,P.z-g.z)-g.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));g.J.hed.rotation.y+=cl(a,-1.1,1.1)*ss(.35,.8,g.idle)}}
 const markTo=(x,z,f,y)=>{goalP=x==null?null:[X(x),Z(z),f*5,y]};
 const fightOver=L2=>()=>!alive(L2);
 const STAGES=[
 // 0: the crate, the walk, the cold room
 function*(){for(const c of DAY)civ(...c);black(1);M.still=true;G.gun.visible=false;
  const g=gideon(5.9,31.2,0,90);CRT=crate();scene.add(CRT);g.crate=1;CR2=crate();scene.add(CR2);CR2.position.set(X(5.5),.17,Z(30.2));CR2.rotation.y=PI/2;yield .5;hit('helmet',.8);yield .8;hit('clasp',1);yield .35;hit('hiss',.6);yield .25;
  for(let k=1;k>0;k-=.055){black(Math.max(0,k));yield}black(0);M.still=false;yield .5;yield*say('Gideon','Third floor. Since you\'re standing there.',3,g);
  // the crate changes hands
  g.crate=0;scene.remove(CRT);CRT=null;carry.visible=true;carry.position.y=-.5;hit('cloth');hit('soft');for(let i=0;i<14;i++){carry.position.y=-.5*(1-(i+1)/14);yield}M.carry=1;g.pz='lift';g.lf=0;
  objective('Take the blood to cold storage.');yield .8;const y0=P.yaw;go(walkTalk());go(partyTalk());markTo(...WAY[0]);let lk=0;prompt(T()?'Drag on the right to look around':'Move the mouse to look around',9);const y1=P.yaw;yield()=>(lk+=.02)>7||Math.abs(P.yaw-y1)>.5;const px=P.x,pz=P.z;prompt(T()?'Left thumb moves':'W A S D to move',8);
  let i=0;while(i<WAY.length){const w=WAY[i];markTo(...w);yield()=>{for(let j=WAY.length-1;j>=i;j--)if(at(WAY[j][0],WAY[j][1],j===WAY.length-1?1.6:3.4,WAY[j][2])){i=j;return true}return P.y>9&&i<6&&(i=5)<0};if(Math.hypot(P.x-px,P.z-pz)>4)prompt('');i++}M.lead=0;
  // set down on the table: the label can be read
  markTo();prompt('');M.carry=0;M.sp=1;carry.visible=false;CRT=crate();scene.add(CRT);CRT.position.set(X(28.6),10+tableH,Z(12.75));CRT.rotation.y=.25+Math.atan2(P.x-X(28.6),P.z-Z(12.75));hit('door',.5);yield 1.2;let gw=0;yield()=>g.pz==='label'||(gw+=M.dt)>14;if(g.pz!=='label'){g.box=0;setBox2();g.put(X(27.6),10,Z(11.6),yawOf(75));g.pz='label'}yield .4;
  yield*say('Crowe','Why\'s he need the type?');g.pz='talk';yield*say('Gideon','They send labels. I stick them on.',0,g);g.pz='sign';hit('paper',.6);yield 2.2;g.pz='talk';yield*say('Gideon','Truck\'s Thursday. They want an escort this time. You around?',4.2,g);yield*say('Crowe','Thursday\'s fine.');yield 1.1;
  go(STAGES[1](1))},
 // 1: the attack, then the third floor
 function*(fresh){if(fresh){SF.quake();G.shake(1);M.atk=1;if(SD)SD.set('murmur',0);for(let i=0;i<26;i++)G.burst(P.x+rnd(9,-9),P.y+4.4,P.z+rnd(6,-6),0xd6cdbf,3,1.2);go(flicker(3.2));yield .5;SF.glass(.5);SF.scream(.8);yield .4;G.shake(.6);SF.alarm(4);if(gid){const g=gid;g.pz='run';hit('cloth')}yield 1.0;
   setMood(1);yield()=>swapScene();yield 1.6}
  else{yield .4}
  M.hold=false;G.gun.visible=true;L.cur=L.swapTo=0;G.showModel();cls();L.swapT=.3;snd('swap');check(1);if(fresh){amb=.5}yield*say('Dunn (radio)','Front doors. Two trucks. Thirty of them, maybe more.',4);objective('Get down to the lobby.');route(57.6,11,2);prompt(T()?'Drag on the right to aim. FIRE shoots':'Click to shoot',6);
  yield()=>!at(16.5,9,99,2)||P.z>Z(18.6)||P.x>X(33);const a=squad('first',{easy:1,brave:1,range:26,vv:0})[0];a.walkTo=[X(33),Z(20.4),10];a.hp=40;yield()=>!alive([a])||P.y<8;yield .4;const rf=M.drops.find(d=>d.kind==='rifle');yield()=>M.rf||P.x>X(47)||P.y<9;prompt(M.rf?(T()?'SWAP changes weapon. RELOAD when it is quiet':'Q changes weapon. R reloads'):'',6);yield()=>P.x>X(34)||P.y<9;
  const b=P.y<8?[]:squad('third',{range:30});for(const e of b){e.aw=1;e.brave=0}yield()=>!alive(b)||P.y<8;route(71.6,16.5,1);yield()=>P.y<6;go(STAGES[2](1))},
 // 2: the second floor, two groups, and what can be seen from the balcony
 function*(fresh){if(fresh){giveRifle();check(2)}route(70,16.5,1);const a=squad('second1',{range:22});yield()=>P.z>Z(13.4)||!alive(a);prompt(T()?'CROUCH behind cover':'C crouches behind cover',5);yield()=>!alive(a)||P.x<X(55);const b=squad('second2',{range:20});route(39,24.4,1);yield()=>!alive(a)&&(!alive(b)||P.x<X(47));
  yield()=>P.y<4.4||!alive(a.concat(b))&&P.y<6&&at(39,24,5.5,1);
  // he ran past some of them: they come down after him, and the lobby waits until there is room for its own
  for(const e of a.concat(b))if(e.hp>0){wake(e);e.quit=1}yield()=>alive(a.concat(b))<=2;go(STAGES[3](1))},
 // 3: the lobby
 function*(fresh){if(fresh)check(3);markTo();const d=ally('dunn',47.6,30.1,0,250),p=ally('petrova',48.7,31.9,0,280);objective('Clear the lobby.');yield*doors();markTo();d.auto=p.auto=1;d.mvT=.2;p.mvT=.9;M.front=[39,36.5];SF.gun(.3);SF.scream(.5);
  // the first push: the front doors
  M.dead0=M.dead||0;M.klOff=-(d.kl+p.kl)||0;yield*push('lobby1',.28);yield()=>alive()<=2;M.front=[39,29];d.mvT=p.mvT=0;yield 3.2;
  // the second: the other truck, in the ambulance bay; they come by both doors of the corridor
  SF.crash();G.shake(.9);A.set([...CPS[3].on,'bay']);go(flicker(.8));yield 1.0;M.front=[37,25.5];yield*push('lobby2',.3);yield()=>alive()<=4;yield .6;
  // the third: the front and the Tithe hall together
  M.front=[33,34];SF.scream(.4);yield*push('lobby3',.25);yield()=>!alive();M.front=[37,37];d.mvT=p.mvT=0;yield 2.2;
  markTo(45,35,0);yield()=>P.y<1.5;yield*say('Petrov','They walked right past the pharmacy.',0,p);yield .5;SF.lift();G.shake(.18);yield 2.6;d.auto=p.auto=0;M.allyK=[d.kl,p.kl,(M.dead||0)-(M.dead0||0)];yield*say('Dunn','Wards.',1.3,d);d.goal=[X(12),Z(33),0];d.sp=4.4;yield*say('Petrov','Back stairs.',1.6,p);p.goal=[X(63),Z(4),1];p.sp=4.4;go(gone(d),gone(p));
  objective('Protect the blood in cold storage.');yield .5;giveRifle();go(STAGES[4](1))},
 // 4: the same way back, alone
 function*(fresh){A.set(CPS[4].on);for(const c of M.civ)if(c.f.y>1&&Math.hypot(c.f.x-X(45.5),c.f.z-Z(2.3))<0){}M.cp=Math.max(M.cp,3);if(fresh)check(4);else objective('Protect the blood in cold storage.');amb=1;ambT=4;route(39,23.8,1);
  // two at the top of the stairs, who come down them
  const a=squad('back1',{range:0,ear:0});yield()=>P.y>.9&&P.x>X(35.5)&&P.x<X(42.5);SF.steps(.8);for(const e of a)wake(e);yield()=>P.y>4.5&&P.z<Z(26.6)&&P.x>X(35.5)&&P.x<X(42.6);go(STAGES[5](1))},
 // 5: lights out: from the top of Stair A round by Ward 1, Gideon's room and the supply room, then the hostage
 function*(fresh){yield*lightsOut(fresh);yield .5;route(66,18,1);amb=0;quiet=1;if(SD)SD.set('room',.2);
  // 7: the man at the foot of the stairs
  hostage();yield()=>Math.hypot(P.x-host.r.x,P.z-host.r.z)<17&&sees(host.r.x,host.r.y+1.5,host.r.z)&&P.y>3;markTo();yield .3;go(shouts());yield()=>host.shot;host.done=1;host.r.hp=0;snd('kmark');yield 2.4;quiet=0;yield()=>!host||host.m.up;A.set(CPS[6].on);check(6);go(STAGES[6](1))},
 // 6: up to the cold room
 function*(fresh){if(!fresh)objective('Protect the blood in cold storage.');amb=1;ambT=6;if(SD)SD.set('room',.5);route(57,12,2);
  // two on the upper stair
  const s=squad('backB',{range:0,ear:0});yield()=>P.y>8.6||P.x>X(68)&&P.z<Z(13.2);yield .35;SF.steps(.9);for(const e of s)wake(e);yield()=>P.y>8.6||!alive(s);
  const a=squad('back3',{range:0,ear:0});route(16.5,20.4,2);yield()=>P.x<X(57.5)&&P.z>Z(14.6)&&P.y>9||!alive(a);yield .25;wake(a[0]);yield()=>!alive(a.concat(s));yield 1.2;
  // the lamps are out in the west half of the hall: one stands at its far end
  darkT=.50;SF.spit(.8);const f=squad('backD',{range:0,ear:0,brave:1});const b=squad('back4',{range:0,ear:0});yield()=>P.x<X(47.4)||!alive(f);wake(f[0]);yield()=>P.x<X(43)||!alive(f);wake(b[1]);wake(b[0]);yield fightOver(b.concat(f));yield 1;darkT=0;amb=0;
  // the hall is quiet: Petrov, once. He can walk on meanwhile
  if(!M.dump){M.dump=1;go(say('Petrov (radio)','They\'re not taking it. They\'re dumping it.',3.6))}yield()=>at(16.5,20.6,3.2,2);go(STAGES[7](1))},
 // 7: the red room, the last one
 function*(fresh){if(fresh)check(7);markTo();amb=0;if(G.warmEnd)G.warmEnd('stitches');if(SD)SD.set('room',.3);oldMan();const w=squad('cold',{range:15});w.forEach((e,i)=>{e.yaw=yawOf([200,150,10,200][i]);e.smash=1;e.pk0=0;e.ear=30});route(16.5,16.6,2);yield()=>P.z<Z(18.2)||w.some(e=>e.aw);markTo();yield .7;for(const e of w)wake(e);yield()=>!alive();yield .5;
  // he coughs; the marker is at his feet. The other two come up behind
  const zv=inView(X(16.8),11.2,Z(21))&&sees(X(16.8),11.3,Z(21))?24.2:20.6,d=person('dunn',16.2,zv,2,180),p=person('petrova',17.6,zv+.7,2,180);M.ally.push(d,p);M.two=[d,p];stand2(d,15.35,17.35,.1);stand2(p,17.0,17.55,.4);cough=.01;markTo(12.4,13.0,2);
  old.on=1;yield()=>old.call||Math.hypot(P.x-old.x,P.z-old.z)<4&&P.y>9&&P.z<Z(17.8);yield*ending()}];
 const tableH=.992;
 // the third floor's far end of the script: 1.2 s of guessing where the marker should lead
 const route=(x,z,f)=>markTo(x,z,f);
 const giveRifle=()=>{if(M.rf)return;M.rf=1;L.ammo.rifle=24;L.res.rifle=0;cls()};
 function*flicker(s){for(let t=0;t<s;t+=.07){lamp=Math.random()<.45?rnd(.55,.2):0;light();yield .07}lamp=0;light()}
 const cap=10;
 // ---- lights out ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
 // All of it runs in the player's order: at his pace nobody comes before the ones before him are down (calm), and no civilian shows while a rebel is up. But nothing waits for ever for one rebel: calm counts
 // only those awake who see the player or have a short way to him, and when() goes on after 8 s even so. Who has noticed the player (alarm) needs no cue any more. Each rebel is seen or heard (cue) a second or more before he
 // can do harm; M.cues keeps both times for dev/m1test.js. Rebels: REB.dark; the civilians' places are here
 const DARK=[.15,.205,.40],inDark=h=>h[3]===1&&h[2]<14&&h[1]<54,spP=V();let dkF=0,dkSp=0,dkG=0,dkB=2,dkO=null,dkN=null;
 const calm=()=>{let F2=null;return !M.reb.some(e=>{if(e.hp<=0||!e.aw||e.leave)return false;if(e.see&&e.see<26)return true;if(near2(e,P)>10||Math.abs(e.y-P.y)>3)return false;F2=F2||G.navFieldL(.4);const n=G.nodeOf(e.x,e.z,e.y);return n>=0&&F2.dist[n]<12})},when=f=>{let t=0;return ()=>f()&&(calm()||(t+=M.dt)>8)};
 const cue=(e,s)=>{if(e.hp>0&&e.cue==null){e.cue=M.time;if(s)s()}},harm=e=>{if(e.no!=null&&e.har==null){e.har=M.time;(M.cues=M.cues||[]).push([e.no,+(e.har-(e.cue==null?1e9:e.cue)).toFixed(2)])}},flashAt=p=>{if(DK.on){dkF=.075;DK.lamp(3,p.x,p.y,p.z,11,[.95,.80,.55])}};
 // things that move: two curtains (z: from, to; it opens toward `to`), a drip stand on wheels, the desk lamp's bulb, the lens of the rebel's lamp
 const CTG=F.S.geo(F.draw(b=>{for(let i=0;i<14;i++)b.bx(i%2?'T':'T-',(i%2)*.06-.03,1.36,.09+i*.18,.05,2.12,.19,{o:.5});b.co('M',[0,2.47,0],[0,2.47,2.54],.018,.018,{n:6})}),{...G.CUN,T:0x86bdb5,'T-':0x5f9c95},.004),
  DRG=F.S.geo(F.draw(b=>{for(const x of [.625,1.875]){b.bx('G-',x,1.5,0,1.23,2.98,.09);for(const s of [1,-1]){b.bx('N',x+(x<1?.34:-.34),1.75,s*.05,.17,.62,.015,{o:.5});b.bx('M',x,1.02,s*.075,.9,.055,.045,{o:.6});b.bx('M',x,.17,s*.048,1.12,.26,.008,{o:0})}}}),{...G.CUN,...A.PAL},.004),
  IVG=F.S.geo(F.draw(b=>{for(const a of [0,1.26,2.51,3.77,5.03]){b.co('M',[0,.09,0],[Math.cos(a)*.27,.07,Math.sin(a)*.27],.016,.014,{n:6});b.co('S',[Math.cos(a)*.27-.02,.035,Math.sin(a)*.27],[Math.cos(a)*.27+.02,.035,Math.sin(a)*.27],.035,.035,{n:8})}b.co('M',[0,.08,0],[0,1.85,0],.014,.012,{n:7});b.co('M',[-.16,1.82,0],[.16,1.82,0],.010,.010,{n:6});b.bx('W',.13,1.64,0,.13,.24,.05,{o:.6});b.hose('W',[[.13,1.52,0],[.10,1.1,.05],[.16,.8,0]],.006)}),G.CUN,.004),
  BUL=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),new THREE.MeshBasicMaterial({color:0xffe2a0})),LEN=new THREE.Mesh(new THREE.CircleGeometry(.055,12),new THREE.MeshBasicMaterial({color:0xfff6da,side:2}));
 function dkEnd(){M.dkc=null;M.dkr=null;A.lamps=0;if(DK.on)DK.set(0);if(dkO){for(const k in dkO)scene.remove(dkO[k].m||dkO[k]);dkO=null}dkN=null;scene.remove(BUL,LEN);dkF=dkSp=0}
 const curtain=(x,z0,dir)=>{const m=new THREE.Mesh(CTG,MAT);m.position.set(X(x),5,Z(z0));m.scale.z=dir;scene.add(m);return {m,dir,k:1,to:1,sh:0,t:0}};
 // civilians. up: from behind something, both hands high; run: a few steps across the beam, and down behind something again
 const upCiv=(k,x,z,deg)=>{const c=civ(k,x,z,1,deg,'stand');c.k=0;c.run=(o,dt)=>{const f=o.f;if(o.go){o.k=Math.min(1,o.k+dt*2.3);o.w=(o.w||0)+dt;turn(f,Math.atan2(P.x-f.x,P.z-f.z),dt*3)}PO.yield(f,o.t,ss(0,1,o.k))};M.dkc.push(c);return c};
 const runCiv=(k,x,z,deg,to)=>{const c=civ(k,x,z,1,deg,'stand');c.f.T={r:.34};c.run=(o,dt)=>{const f=o.f;if(o.go&&!o.in){const s=step(f,4.4,dt,[X(to[0]),Z(to[1]),5]);o.gt=(o.gt||0)+dt;if(Math.hypot(f.x-X(to[0]),f.z-Z(to[1]))<.35||o.gt>9)o.in=1;if(s>.2){PO.hurry(f);if((o.fs=(o.fs||0)+s*dt)>.8){o.fs=0;SF.steps(.5*far(f.x,f.z,f.y))}return}}o.in||!o.go?PO.hide(f,o.t,0):PO.stand(f,o.t)};M.dkc.push(c);return c};
 const drk=(i,o={})=>{const e=rebel(REB.dark[i],{range:.4,ear:5,old1:-1e9,wait:1,no:i,...o});M.dkr.push(e);return e},rise=(e,m,t)=>{cue(e);e.wait=0;wake(e);if(m&&e.gun){e.mode=m;e.mt=t}},down=e=>e.hp<=0;
 const lens=e=>{if(!e||down(e)){DK.lamp(0);LEN.visible=false;return}const j=e.J.gun;j.updateWorldMatrix(true,false);v1.set(.0,-.06,.62).applyMatrix4(j.matrixWorld);const y=e.yaw+(e.lk1||0),d=[Math.sin(y)*.993,-.10,Math.cos(y)*.993];LEN.position.copy(v1);LEN.lookAt(v1.x+d[0],v1.y+d[1],v1.z+d[2]);LEN.visible=vis(e);if(e.z>Z(22.2))DK.hole('h',Z(22),X(12),X(17),8);else DK.hole();DK.lamp(0,v1.x,v1.y,v1.z,17,[1.0,.93,.74],d,.955)};
 function dkTick(dt){DK.tick();lens(dkN);if(dkF>0&&(dkF-=dt)<=0)DK.lamp(3);const t=M.time,w=.86+.10*Math.sin(t*11)+.07*Math.sin(t*17.3);DK.lamp(1,X(33.9),5.75,Z(15.0),6.2*w,[1.0,.50,.18]);
  // the desk lamp in Gideon's room, on its last legs; anywhere else the lamp that spits
  const g=P.x>X(25)&&P.x<X(42.6)&&P.z<Z(14),on=Math.sin(t*2.1)+Math.sin(t*5.3+1)*.6+Math.sin(t*13.7)*.5>-.95;BUL.visible=g&&on;if(g&&on)DK.lamp(2,X(40.18),6.10,Z(1.45),5.2,[1.05,.80,.46]);else if(dkSp>0){dkSp-=dt;DK.lamp(2,spP.x,spP.y,spP.z,7,[.75,.80,1.0])}else DK.lamp(2);
  if(dkO)for(const k of ['a','b']){const c=dkO[k];c.t+=dt;c.k+=cl(c.to-c.k,-dt*2.6,dt*2.6);c.sh=Math.max(0,c.sh-dt);c.m.scale.z=c.dir*(c.k+(c.sh>0?Math.sin(c.t*9)*.025:0));c.m.rotation.z=c.sh>0?Math.sin(c.t*7)*.035:0}
  // glass under the boots, the breath of those who wait close by, whispering behind the shut door of Gideon's room
  const l=Math.hypot(P.x-(dkO.px||P.x),P.z-(dkO.pz||P.z));dkO.px=P.x;dkO.pz=P.z;if((dkG+=l)>.62){dkG=0;for(const k of ['attack','dark'])for(const q of A.SETS[k])if(q[0]==='glass'&&q[3]===1&&Math.hypot(X(q[1])-P.x,Z(q[2])-P.z)<1.5){SF.crunch(1);break}}
  if((dkB-=dt)<=0){dkB=2.1;const e=M.dkr.find(e=>e.hp>0&&!e.aw&&near2(e,P)<9.5);if(e){SF.breath(1.25-near2(e,P)/9);if((e.no===0||e.no===6)&&near2(e,P)<8)cue(e)}else if(Math.hypot(P.x-X(33),P.z-Z(13))<6.5&&P.z>Z(14))SF.whisper(1.2*far(X(33),Z(13),5))}}
 function*lightsOut(fresh){
  if(M.noDk){A.set(CPS[6].on.filter(k=>k!=='red'));if(fresh)check(5);return} // (dev/m1test.js: straight to the hostage)
  if(fresh){quiet=1;markTo();SF.down();yield*flicker(.6);DK.set(1);DK.strips(0);DK.level(1,0);DK.U.dkB.value.set(.012,.018,.035)}
  A.set(CPS[5].on);A.lamps=1;M.dkc=[];M.dkr=[];M.cues=[];M.ck=0;for(const c of M.civ.slice())if(HIDE.some(h=>inDark(h)&&c.f.y>4&&c.f.y<9&&Math.hypot(c.f.x-X(h[1]),c.f.z-Z(h[2]))<.6)){free(c);M.civ.splice(M.civ.indexOf(c),1)}
  // who fell where the ceiling or a door comes down now is under it
  for(const b of bodies)if(Math.abs(b.fy-5)<1&&(Math.abs(b.f.x-X(44.2))<2.2||Math.abs(b.f.z-Z(39))<2.6&&Math.abs(b.f.x-X(31.2))<2.2))b.f.put(b.f.x,-60,b.f.z).pose();
  const LV=[1,-1].map(d=>{const m=new THREE.Mesh(DRG,MAT);m.position.set(X(d>0?3:8),5,Z(14));m.scale.x=d;scene.add(m);return m}),swing=k=>{LV[0].rotation.y=k*1.5;LV[1].rotation.y=-k*1.5};
  dkO={l0:LV[0],l1:LV[1],a:curtain(8.16,.62,1),b:curtain(12.26,13.68,-1),iv:new THREE.Mesh(IVG,MAT)};dkO.iv.position.set(X(24.0),5,Z(5.6));scene.add(dkO.iv,BUL,LEN);BUL.position.set(X(40.18),6.12,Z(1.12));LEN.visible=BUL.visible=false;
  const R=[0,1,2,3,4,5,6].map(i=>drk(i,i===0||i===4||i===6?{easy:1}:{})),[r0,r1,r2,r3,r4,r5,r6]=R;for(const e of [r0,r6])e.idle=(o,dt)=>{PO.panic(o,o.t)};r0.yaw=yawOf(80);r1.yaw=yawOf(180);r3.yaw=yawOf(265);r3.idle=(o,dt)=>PO.club(o,o.t,0);r4.yaw=yawOf(270);r5.yaw=yawOf(0);r6.yaw=yawOf(260);
  // what comes with it when one of them wakes, by his cue or before it: the lamp on r1's rifle, r2 gets up from the cabinet, r3 tears the curtain aside
  r1.onw=()=>{dkN=r1};r2.blind=1;r2.onw=()=>{r2.upT=1.15;SF.tray(1)};r3.veil=()=>dkO.b.k>.5&&(P.x-X(12.26))*(r3.x-X(12.26))<0;r3.onw=()=>{r3.veil=null;dkO.b.to=.2;SF.rings(1)};
  for(const e of [r2,r3])e.pen=()=>A.st.gate.on;
  r2.hold(null);r2.yaw=yawOf(180);r2.idle=(o,dt)=>PO.rummage(o,o.t,0);
  const c1=runCiv('med1',37.6,15.6,90,[28.6,16.3]),c2=upCiv('gown2',10.0,15.0,90),c3=upCiv('gown1',9.3,2.1,270),c4=upCiv('med3',19.0,9.9,270),c5=runCiv('med4',48.4,2.6,200,[43.5,11.7]),c6=upCiv('med5',51.2,12.5,250);
  if(fresh){SF.doors();yield .35;SF.crash();G.shake(1);for(let i=0;i<26;i++)G.burst(X(43)+rnd(.8,-.8),5+rnd(4),Z(15.5+rnd(9)),0x8d95a6,3,1.6);yield 1.0;pop(300,.4,.10);DK.strips(1);for(let k=0;k<1;k+=.12){DK.U.dkB.value.set(...DARK).multiplyScalar(.12+.88*k);yield .05}DK.U.dkB.value.set(...DARK);yield .25;snd('tink');DK.level(1,1);quiet=0;check(5)}
  else{DK.set(1);DK.level(1,1);DK.U.dkB.value.set(...DARK);yield .1}
  M.sp=.54;amb=0;quiet=1;if(SD)SD.set('room',.25);yield when(()=>true);route(5.5,14.9,1);const goes=c=>{c.go=1;M.ck=(M.ck||0)+1};
  // the corridor: somebody in white runs across; a scared one behind a cart; a lamp swings round the corner of Ward 2; bare hands beside a bed
  yield when(()=>P.z<Z(23));yield .9;SF.steps(.7);goes(c1);yield()=>P.x<X(30.4);cue(r0,()=>SF.breath(1));yield()=>P.x<X(28.6)||r0.aw||down(r0);if(!down(r0)&&!r0.aw)rise(r0,'panic',1.15);
  yield when(()=>P.x<X(25));if(!down(r1)&&!r1.aw){dkN=r1;cue(r1,()=>SF.steps(.8));r1.walkTo=[X(14.7),Z(19.8),5];let t=0;yield()=>r1.aw||down(r1)||r1.z<Z(20.4)||(t+=M.dt)>5;r1.walkTo=null;if(!down(r1)&&!r1.aw){t=0;yield()=>{turn(r1,Math.atan2(P.x-r1.x,P.z-r1.z),M.dt*1.6);return (t+=M.dt)>.7||r1.aw||down(r1)};if(!down(r1))rise(r1)}}
  yield when(()=>P.x<X(15.4));if(down(r1))dkN=null;hit('cloth',1);goes(c2);
  // Ward 1: a man with his back to him, going through a cabinet; a curtain, and it is a patient; a curtain, and it is not; hands behind a bed; the hole in the wall
  // the ward's fire doors are shut: whispering behind them, bare feet running off; then he puts his shoulder to them, three times
  yield when(()=>P.z<Z(16.4)&&P.x>X(2.6)&&P.x<X(8.6));markTo();SF.whisper(1.3);yield 1.5;SF.steps(.6);yield 1.0;M.still=true;yield .35;for(const [k0,k1,w] of [[0,.05,.95],[.05,.13,1.0],[.13,1,0]]){SF.doors();hit('soft',1);G.shake(.45);for(let q=0;q<1;q+=k1>.9?.045:.2){swing(k0+(k1-k0)*(1-(1-q)*(1-q)));yield .001}swing(k1);yield w}SF.cry(.35);A.set([...CPS[5].on.filter(k=>k!=='gate'),'open']);M.still=false;route(5.5,12.2,1);
  yield()=>P.z<Z(13.9)&&P.x<X(24)||P.x>X(25)&&P.z<Z(14);route(23.4,6.2,1);if(!down(r2)&&!r2.aw){cue(r2,()=>SF.tray(.6));let t=0;yield()=>{if((t+=M.dt)>1.7){t=0;hit('paper',.5)}return r2.aw||down(r2)||near2(r2,P)<4.4||P.x>X(9.5)};if(!down(r2)&&!r2.aw)rise(r2)}
  yield when(()=>P.x>X(5.4)&&P.z<Z(11));yield .3;dkO.a.sh=.7;SF.rings(1);yield .7;dkO.a.to=.2;goes(c3);
  yield when(()=>P.x>X(8.2));if(!down(r3)&&!r3.aw){dkO.b.sh=1.2;cue(r3,()=>SF.rings(.8));yield 1.1;if(!down(r3)&&!r3.aw){dkO.b.to=.2;SF.rings(1);yield .35;if(!down(r3)&&!r3.aw){r3.idle=null;rise(r3)}}}dkO.b.to=.2;
  yield when(()=>P.x>X(12.4));SF.tray(.9);yield .8;goes(c4);
  // the wall: hammering from the other side, dust with every blow, and it breaks
  yield when(()=>P.x>X(15.6));const blow=n=>{for(let i=0;i<n;i++)G.burst(X(24.7),5.4+rnd(2),Z(5.3+rnd(1.9)),0xb9b0a0,4,1.4)};cue(r4);for(const w of [1.5,1.4,1.15,1.0,.75,.9]){pop(95,1,.35);pop(420,.35,.10,.01,'bandpass',2);G.shake(.16);blow(2);yield w}
  yield()=>P.x<X(23.9)||P.z>Z(9)||P.z<Z(3.6);SF.crash();G.shake(.7);blow(9);A.set([...CPS[5].on.filter(k=>k!=='gate'&&k!=='whole'),'open','hole']);route(26.3,6.2,1);yield .5;
  if(!down(r4)){SF.roll(1);const m=dkO.iv,a=[m.position.x,m.position.z];if(!r4.aw)r4.walkTo=[X(23.4),Z(6.2),5];go((function*(){for(let k=0;k<1;k+=.018){const q=1-(1-k)*(1-k);m.position.x=a[0]-3.3*q;m.position.z=a[1]+1.2*q;m.rotation.y=q*5;yield()=>true;yield .001}})());let t=0;yield()=>r4.aw||down(r4)||r4.x<X(24.4)||(t+=M.dt)>6;r4.walkTo=null;if(!down(r4)&&!r4.aw)rise(r4,'panic',.7)}
  yield when(()=>P.x>X(25.2)&&P.z<Z(14));
  // Gideon's room: nobody. The lamp on his desk still flickers
  // his own lamp gives out as well: a slap at the helmet, twice, and it is back
  route(43.3,5.6,1);yield()=>P.x>X(28.6);for(const k of [0,1,.3,1,0]){DK.level(1,k);snd('tink');yield .10}M.sp=.38;yield 3.4;hit('cloth',1.3);yield .25;DK.level(1,.8);yield .12;DK.level(1,0);yield 1.8;hit('cloth',1.5);yield .2;for(const k of [.5,0,1]){DK.level(1,k);yield .09}snd('tink');M.sp=.54;yield()=>P.x>X(42.4);route(48,13.2,1);
  // the supply room: white, running; two at once; hands up behind a bed
  SF.steps(.8);goes(c5);yield 1.1;yield()=>c5.in||(c5.gt||0)>2.6;if(!down(r5)&&!r5.aw||!down(r6)&&!r6.aw){cue(r5,()=>{SF.tray(.7);SF.breath(1)});cue(r6);yield 1.25;if(!down(r5)&&!r5.aw)rise(r5);yield .6;if(!down(r6)&&!r6.aw){r6.idle=null;rise(r6,'panic',1.2)}}
  yield when(()=>P.z>Z(8.4));hit('cloth',1);goes(c6);yield when(()=>P.z>Z(11.8)&&P.x>X(45.4));
  // the lights come back
  markTo();SF.up();for(const k of [0,1,.2,1,0,.6,0]){DK.level(k,k);yield .09}DK.set(0);A.lamps=0;M.sp=1;scene.remove(BUL,LEN);dkN=null;for(const e of R)if(e.hp>0){if(e.aw&&!down(e)&&(e.see||near2(e,P)<8))e.tail=1;else{e.free();M.reb.splice(M.reb.indexOf(e),1)}}M.dkr=[]; // tail: he ran past this one, who comes after him, and is gone once lost for good
  quiet=0}
 // a push: they come in one after another, never more than ten alive, and not while the player looks at the very spot
 function*push(n,every){const L2=[];for(const g of REB[n]){let w=0;yield()=>alive()<cap&&((w+=M.dt)>4||!(inView(X(g[2]),g[4]*5+1.2,Z(g[3]))&&sees(X(g[2]),g[4]*5+1.4,Z(g[3]))));const e=rebel(g,{run:1,adv:1});e.aw=1;e.lost=-6;if(!e.gun&&M.ally.length&&Math.random()<.45)e.at=M.ally[0];L2.push(e);M.maxA=Math.max(M.maxA||0,alive());yield rnd(every*1.4,every*.6)}return L2}
 function*walkTalk(){yield()=>at(...DESK,9.6,0);const w=M.civ[0],c=M.civ[1];yield .2;hit('paper',.4);yield*say('Woman','I was one day late.',2.4,w.f);yield*say('Clerk','Then it\'s half water till the first.',3.2,c.f)}
 function*partyTalk(){for(;;){yield .5;const d=Math.hypot(P.x-X(45.5),P.z-Z(3));if(SD&&!M.atk)SD.set('murmur',.35+.65*cl(1-(d-4)/22,0,1)*(P.y<3?1:.2));if(M.atk)return}}
 // the ordinary day is swapped for the attack as soon as nobody is in sight of the player: those he can see run off first
 let swp=0;function swapScene(){if(!M.atk)return false;for(const c of M.civ.slice()){if(c.pose==='hide')continue;const s=vis(c.f)&&inView(c.f.x,c.f.y+1,c.f.z)&&sees(c.f.x,c.f.y+1.2,c.f.z);if(!s){free(c);M.civ.splice(M.civ.indexOf(c),1)}else if(!c.run)runOff(c,[X(57),Z(9),10])}
  if(M.civ.some(c=>c.pose!=='hide'))return false;if(P.y>9&&P.x<X(33.4)&&P.z<Z(18.4)){A.set(CPS[1].on);A.smoke(1);A.aid(2);for(const h of HIDE)civ(...h.slice(0,5),'hide',h[5]);return true}return false}
 // running for it: along the routes to a spot, gone once out of sight
 const runOff=(c,to,sp=4.6)=>{const f=c.f;f.T={r:.34};c.gT=0;c.run=(o,dt)=>{const s=step(f,sp,dt,to);PO.hurry(f);if(s<.2)PO.stand(f,o.t);o.gT+=dt;if(o.gT>.8&&(!vis(f)||!inView(f.x,f.y+1,f.z)&&near2(f,P)>5||Math.hypot(f.x-to[0],f.z-to[1])<.8&&!sees(f.x,f.y+1,f.z)||o.gT>25))o.gone=1}};
 function*gone(e){yield 1.2;let n=0;yield()=>!e.goal||!(vis(e)&&sees(e.x,e.y+1.2,e.z))||(n+=.016)>14;e.free();M.ally.splice(M.ally.indexOf(e),1)}
 // the front doors: two hold them open, a line of patients hurries out, one carries an old woman. They only shoot if shot at; the fight starts when they are gone
 function*doors(){const w=squad('doors',{range:0,ear:0}),[h1,h2,cr]=w;h1.yaw=yawOf(255);h2.yaw=yawOf(105);const D2=M.door={shot:0,w};for(const e of w)e.wv=1;
  // the one who is carried: across his arms
  const wo=person('wom3',30,34,0,0);cr.y=0;cr.cy=wo;M.extra.push(wo);cr.wv=2;const OUT=[[30.4,47.0],[47.8,47.0]],Q=[];
  const add=(k,x,z,i)=>{const c=civ(k,x,z,0,90,'stand');c.f.T={r:.34};c.wp=[[X(38.4+(i%3)*.6),Z(40.6)],[X(39+(i%2?.7:-.7)),Z(43.8)],[X(OUT[i%2][0]),Z(OUT[i%2][1])]];c.run=(o,dt)=>{const f=o.f,q=D2.go||D2.shot?o.wp[0]:null,s=q?step(f,o.sv||2.5,dt,[q[0],q[1],0]):0;if(q&&Math.hypot(f.x-q[0],f.z-q[1])<.8)o.wp.shift();if(!o.wp.length)o.gone=1;s>.2?PO.hurry(f):PO.stand(f,o.t)};Q.push(c)};
  add('gown2',36.6,40.2,0);add('man1',34.0,39.9,1);add('wom2',43.2,40.4,2);add('late',35.2,38.6,3);markTo(39,39.6,0);yield()=>P.y<4.4||D2.shot;D2.go=1;markTo();let n=0;const q=[['clerk',28.2,36.2],['gown1',47.0,40.2],['med1',25.4,33.4],['man2',50.6,40.0]];
  yield .2;go(say('Rebel','Go on. Get out.',2.2,h1));cr.st1=1;let t=0;
  while((Q.some(c=>!c.gone)||n<q.length||!cr.gone)&&!D2.shot&&t<16){yield .25;t+=.25;if(n<q.length&&t>.6*(n+1)){add(q[n][0],q[n][1],q[n][2],4+n);n++}}
  if(D2.shot){for(const c of Q)c.sv=4.8;for(const e of [h1,h2]){e.wv=0;e.adv=1;e.range=RB.see;wake(e)}cr.sv=4.6;yield()=>h1.hp<=0&&h2.hp<=0||(t+=M.dt)>40}
  else{for(const e of [h1,h2]){e.wv=0;e.aw=1;e.leave=[X(e===h1?49.4:28.6),Z(47),0]}yield()=>(t+=M.dt)>24||[h1,h2].every(e=>e.gone||e.hp<=0)}M.door=null;yield .5}
 // he carries her out: to the doors, past them, and off
 function carrier(e,dt){e.t+=dt;const wp=e.wq||(e.wq=[[X(35.0),Z(40.0)],[X(38.8),Z(40.8)],[X(39),Z(44)],[X(30.6),Z(47)]]);let s=0;if(e.st1&&wp.length){s=step(e,e.sv||2.7,dt,[wp[0][0],wp[0][1],0]);if(Math.hypot(e.x-wp[0][0],e.z-wp[0][1])<.7)wp.shift();if(!wp.length)e.gone=1}PO.carrier(e,e.t,s>.2?e.d:null);const w=e.cy;w.put(e.x+Math.sin(e.yaw)*.36+Math.cos(e.yaw)*-.92,e.y+1.10,e.z+Math.cos(e.yaw)*.36-Math.sin(e.yaw)*-.92,e.yaw+PI/2);w.t=(w.t||0)+dt;PO.carried(w,w.t);w.pose()}
 // the hostage: his head leans out past hers, by .19 to .27 m, and never goes back behind it
 function hostage(){const r=person('hat',HOST.x,HOST.z,HOST.f,270),m=civ('med5',HOST.x-.3,HOST.z,HOST.f,270,'held');M.civ.pop();m.held=1;r.hold('pistol');r.hp=1;r.T={r:.38};host={r,m,t:0,side:1};poseHost(0);return host}
 function poseHost(dt){const h=host,r=h.r,m=h.m.f;h.t+=dt;if(!h.done){turn(r,Math.atan2(P.x-r.x,P.z-r.z),dt*2+(dt?0:9));m.yaw=r.yaw;const sx=Math.cos(r.yaw),sz=-Math.sin(r.yaw),fx=Math.sin(r.yaw),fz=Math.cos(r.yaw),t=h.t,k=.165+.036*Math.sin(t*.9)+.012*Math.sin(t*2.3),tr=Math.sin(t*23)*.004;
   PO.stand(m,t);m.x=r.x+fx*.27+tr;m.z=r.z+fz*.27;const q=m.r,B={body:1};q.back(-.10,0,.06);q.head(-.12,-.12,.10);q.arm('L',[.02,1.36,.17],[1,-.7,.2],[-.8,0,0],B);q.arm('R',[-.02,1.32,.18],[-1,-.7,.2],[-.8,0,0],B);m.sc=1;m.J.root.scale.setScalar(.95);
   PO.stand(r,t);const w=r.r,j=r.J.gun;w.hips(-.075-k*.25,-.02,0,[0,0,.05]);w.back(.04,.0,.20+k*.62);w.head(0,.10,-.12-tr*3);w.arm('L',[-.03,1.33+tr,.47],[1,-.2,.1],[-.2,0,0],B);w.arm('R',[-.40,1.62+tr,.17],[-1,-.5,-.2],[0,0,0],B);j.position.set(-.395,1.655+tr,.18);j.rotation.set(0,PI/2-.0,0);return}
  // after the shot: he drops; she goes to her knees, then runs
  h.dt=(h.dt||0)+dt;const k=Math.min(1,h.dt*1.9);if(!r.ft)falls(r,0);r.r.stand&&0;lie(r,k);h.fy=r.fy;if(!h.gun){r.hold(null);const g=h.gun=new THREE.Mesh(F.thingG('pistol-open'),MAT);g.rotation.set(0,.7,PI/2);const sx=Math.cos(r.yaw),sz=-Math.sin(r.yaw);g.position.set(r.x-sx*1.0+Math.sin(r.yaw)*.35,h.fy+.025,r.z-sz*1.0+Math.cos(r.yaw)*.35);{const t=r.ft,c=Math.sign(r.pt);lay(g,t.x+Math.sin(t.yaw)*c*1.3+Math.cos(t.yaw)*.3,t.z+Math.cos(t.yaw)*c*1.3-Math.sin(t.yaw)*.3,h.fy,.12,0,PI/2,.025)}scene.add(g);pop(2100,.10,.05,.45,'bandpass',4)}
  if(h.dt<1.75){const n=ss(.05,.55,h.dt),q=m.r;q.hips(0,-.50*n,0,[.1*n,0,0]);q.back(.35*n,0,0);q.head(.45*n,0,0);q.foot('L',[.12,.12,-.30*n],[.1,-.2,1],.9*n);q.foot('R',[-.12,.12,-.34*n],[-.1,-.2,1],.9*n);q.arm('L',[.16,.78-.2*n+.3*(1-n),.40],[1,.2,-.4],[-.7,0,0],{body:1});q.arm('R',[-.14,.78-.2*n+.3*(1-n),.42],[-1,.2,-.4],[-.7,0,0],{body:1});if(h.dt>1.6)h.m.up=0}
  else if(!h.m.run){h.m.up=1;m.J.root.scale.setScalar(1);const near=P.x<r.x-3;runOff(h.m,[X(8),Z(9.5),5],4.9)}else h.m.run(h.m,dt)}
 function*shouts(){yield*say('Rebel','Come closer and I\'ll shoot!',3,host&&host.r);let t=0;yield()=>(t+=.0166)>10||!host||host.shot;if(host&&!host.shot)yield*say('Rebel','I\'ll do it! I will!',2.6,host.r)}
 // ---- the end --------------------------------------------------------------------------------------------------------------------------------------------------------------------
 function oldMan(){old=person('old',OLDP.x,OLDP.z,OLDP.f,OLDP.yaw);old.r.fast=0;old.hp=1;old.on=0;old.low=1;old.st=0;old.arm=0;old.lookAt=0;PO.slump(old,0);old.pose();const g=new THREE.Mesh(F.thingG('rifle'),MAT);lay(g,old.x+.72,old.z-.55,old.y,.48,0,PI/2,.045);scene.add(g);M.drops.push({m:g,x:0,z:0,y:-99});
  // his left sleeve, which he pulls back himself
  slv=new THREE.Mesh(F.S.geo(F.draw(b=>cloth(b,'P','P-',.27,.062,.050)),F.S.pal(0x8a8171,0x55504a,0x6d5a45,0),.004),MAT);slv.matrixAutoUpdate=false;slv.frustumCulled=false;scene.add(slv)}
 // o.arm 0-1: the forearm held out, palm up; o.pull 0-1: the sleeve drawn back to the elbow. The right hand takes the cuff from outside and above and goes back along the arm with it, never through it
 function poseOld(dt){const o=old;o.t+=dt;if(o.hp>0||!o.fallen){o.pitch=0;PO.slump(o,o.t);if(o.on&&o.low>0)o.low=Math.max(0,o.low-dt*.7);if(o.low>0){const q=ss(0,1,o.low);o.r.back(.10+.34*q,0,.03);o.r.head(.16+.42*q,0,.03);const B={body:1};o.r.arm('L',[.27,.36+.03*q,.30],[1,-.1,-.3],[0,0,0],B);o.r.arm('R',[-.41,.16,.15],[-1,-.1,-.3],[0,0,0],B)}o.r.foot('R',[-.19,.12,.68],[-.3,1,.3],0,-.2);const B={body:1},a=ss(0,1,o.arm||0),p=ss(0,1,o.pull||0),L4=(u,v,k)=>u+(v-u)*k;if(o.cg>0){o.cg-=dt;const c=Math.abs(Math.sin(o.cg*11))*.13*Math.min(1,o.cg*2);o.r.back(.10+c,0,.03);o.r.head(.16+c*1.4,0,.03)}
   if(o.lookAt){const y=Math.atan2(cam.position.x-o.x,cam.position.z-o.z)-o.yaw;o.J.hed.rotation.set(.16-.50*o.lookAt+.26*(o.dn||0),cl(Math.atan2(Math.sin(y),Math.cos(y)),-.8,.8)*o.lookAt,.02)}else if(o.dn)o.J.hed.rotation.x+=.18*o.dn;
   if(a>0){const H=[L4(.27,.35,a)+.06*Math.sin(a*PI),L4(.36,.75,a),L4(.30,.33,a)+.06*Math.sin(a*PI)];o.r.arm('L',H,[L4(1,.25,a),L4(-.1,-1,a),L4(-.3,.25,a)],[L4(0,-.25,a),0,0],B);
    // the inner side of the forearm turned to whoever stands in front of him
    {const f=o.J.faL;o.J.root.updateMatrixWorld(true);const c=new THREE.Vector3().copy(cam.position).applyMatrix4(new THREE.Matrix4().copy(f.matrixWorld).invert());f.rotateY(Math.atan2(c.x,c.z)*ss(.1,1,a))}o.J.root.updateMatrixWorld(true);
    // the cuff in his own space: from the wrist back to the elbow
    const m=new THREE.Matrix4().copy(o.J.root.matrixWorld).invert(),w=new THREE.Vector3().setFromMatrixPosition(o.J.haL.matrixWorld).applyMatrix4(m),e=new THREE.Vector3().setFromMatrixPosition(o.J.faL.matrixWorld).applyMatrix4(m),d=e.clone().sub(w).normalize(),l=e.distanceTo(w),r0=p<=0?L4(.30,.075,ss(.2,1,a)):p<1?.075:.075,q=w.clone().addScaledVector(d,.03+(l*.80-.03)*p),n=new THREE.Vector3(-1,-.1,.25);n.addScaledVector(d,-n.dot(d)).normalize();q.addScaledVector(n,r0+.055);
    const g=ss(.15,1,a),R=[L4(-.41,q.x,g)-.05*Math.sin(PI*Math.min(1,a*1.25)),L4(.18,q.y,g)+.26*Math.sin(PI*Math.min(1,a*1.25)),L4(.15,q.z,g)];o.r.arm('R',R,[-1,.05,-.1],[-.5*g,0,.25*g],B)}}
  else{const k=o.fk=Math.min(1,(o.fk||0)+dt*2.6),e=k*k;PO.slump(o,0);o.r.foot('R',[-.19,.12,.68],[-.3,1,.3],0,-.2);o.r.back(.10+.30*e,0,.22*e);o.r.head(.16+.55*e,.2*e,.25*e);{const u=1-ss(0,.55,k),B={body:1},L6=(a,b)=>b+(a-b)*u;o.r.arm('L',[L6(.35,.30),L6(.75,.13),L6(.33,.30)+.05*Math.sin(PI*u)],[1,-.3,-.3+.5*u],[-.25*u,0,0],B);o.r.arm('R',[L6(.20,-.41)-.16*Math.sin(PI*u),L6(.52,.16)+.30*Math.sin(PI*u),L6(.34,.15)+.05*Math.sin(PI*u)],[-1,-.05,-.2],[-.4*u,0,.2*u],B)}}
  o.pose();if(slv){slv.visible=vis(o);const p=ss(0,1,o.pull||0);slv.matrix.copy(o.J.faL.matrixWorld).multiply(new THREE.Matrix4().makeScale(1+.22*p,1-.78*p,1+.22*p));slv.matrixWorld.copy(slv.matrix)}}
 // Dunn and Petrov come to the doorway and stand there
 function stand2(e,x,z,dl){let w=dl;const gx=X(x),gz=Z(z);e.to2=[gx,gz];e.act=(q,dt)=>{w-=dt;const l=Math.hypot(gx-q.x,gz-q.z);if(w<0&&l>.06&&!q.set2){const s=Math.min(l,3.0*dt);q.x+=(gx-q.x)/l*s;q.z+=(gz-q.z)/l*s;q.d+=s;turn(q,Math.atan2(gx-q.x,gz-q.z),dt*4);PO.rifle(q,q.t,0,{walk:q.d});if((q.sf=(q.sf||0)+s)>.66){q.sf=0;hit('step',.4*far(q.x,q.z,q.y))}return}
   if(old)turn(q,Math.atan2(old.x-q.x,old.z-q.z),dt*2.4);if(q.rel){q.rk=Math.min(1,(q.rk||0)+dt/2.0);PO.rifle(q,q.t,0,{rl:cl(q.rk,.01,1)});q.J.hed.rotation.x+=.25}else PO.rifle(q,q.t,0);if(q.floor){q.fk=Math.min(1,(q.fk||0)+dt*2.2);q.J.hed.rotation.x+=.62*ss(0,1,q.fk);q.J.hed.rotation.y-=.25*q.fk}}}
 // the way to a spot on this floor, along the routing grid, its corners rounded: {L: [x, z, how far along], len}
 function wayTo(T2){const F2=field(T2[0],T2[1],P.y),L=[[P.x,P.z]],b={x:P.x,z:P.z,y:P.y,T:{r:.4}};let n=G.nodeOf(b.x,b.z,b.y);for(let i=0;i<160&&F2&&n>=0;i++){if(Math.hypot(b.x-T2[0],b.z-T2[1])<1.2&&!G.lineHit({x:b.x,z:b.z,y:P.y,T:b.T},...T2))break;const u=G.downL(F2.dist,n);if(u<0)break;n=u;b.x=G.ncx(n);b.z=G.ncz(n);L.push([b.x,b.z])}L.push(T2);
  let Q=[];for(let i=1;i<L.length;i++){const [a,c]=[L[i-1],L[i]],m=Math.max(1,Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/.25));for(let j=0;j<m;j++)Q.push([a[0]+(c[0]-a[0])*j/m,a[1]+(c[1]-a[1])*j/m])}Q.push(T2);for(let r=0;r<14;r++)Q=Q.map((q,i)=>{if(!i||i===Q.length-1)return q;const o={x:(Q[i-1][0]+q[0]*2+Q[i+1][0])/4,z:(Q[i-1][1]+q[1]*2+Q[i+1][1])/4,y:P.y,T:b.T};G.pushOutL(o,.36);return [o.x,o.z]});
  let l=0;return {L:Q.map((q,i)=>{if(i)l+=Math.hypot(q[0]-Q[i-1][0],q[1]-Q[i-1][1]);return [...q,l]}),get len(){return l}}}
 // from losing control to the shot: under four seconds (M.endT). Everything runs on one clock
 function*ending(){M.hold=M.still=true;G.setCrouchOff();G.dropInputs();document.body.classList.add('msne');cls();markTo();for(const m of MKS)m.style.display='none';prompt('');oB.classList.remove('on');sB.classList.remove('on');subT=0;mute();cough=0;old.cg=0;if(SD)SD.set('room',.15);
  // from farther off, or with the crates between them: he lowers the gun and walks up to him by himself, along the floor, in about two seconds
  const T2=[old.x+.02,old.z-1.30],far0=Math.hypot(P.x-old.x,P.z-old.z)>4.6||P.z>old.z-.35;endK=1;M.gunLow=0;if(far0){const W=wayTo(T2),len=W.len;let w=0,sf=0;const T=cl(.55+len*.10,.9,2.2);cam2={way:W,p0:[P.x,P.z],T2,q0:cam.quaternion.clone(),k:0,dur:T,tx:old.x+.02,ty:old.y+.80,tz:old.z};yield()=>{w+=M.dt;M.gunLow=ss(0,.45,w);if((sf+=M.dt)>.36){sf=0;hit('step',.5)}return cam2.k>=1}}const low0=M.gunLow;
  cam2={p0:[P.x,P.z],T2,q0:cam.quaternion.clone(),k:0,dur:.85,tx:old.x+.02,ty:old.y+.80,tz:old.z};for(const e of M.two||[])if(Math.hypot(e.x-e.to2[0],e.z-e.to2[1])>.1&&!(inView(e.x,e.y+1,e.z)&&sees(e.x,e.y+1.2,e.z))){e.x=e.to2[0];e.z=e.to2[1];e.yaw=Math.atan2(old.x-e.x,old.z-e.z)}
  let t=0;const [d,p]=M.two||[],until=s=>()=>(t+=M.dt)>=s;
  hit('cloth',1);{let gone2=0;yield()=>{t+=M.dt;M.gunLow=t<2.55?Math.max(low0,ss(0,.4,t)):1-ss(2.55,2.86,t);if(t>.5&&L.cur!==0){L.cur=L.swapTo=0;G.showModel()}old.arm=cl(t/.55,0,1);old.pull=cl((t-.42)/.75,0,1);old.dn=ss(.1,.5,t)*(1-ss(1.2,1.6,t));old.lookAt=ss(1.2,1.6,t);
    if(!gone2&&t>1.55){gone2=1;const w='You ever had to give\u2014';sB.textContent='';el('',sB,'b').textContent='Old man';sB.append(w);sB.classList.add('on');M.say='Old man: '+w;(M.said=M.said||[]).push(M.say);subT=9;voice('Old man|'+w)}return t>=2.95};
   sB.classList.remove('on');sB.style.transition='none';subT=0;M.endT=t;mute();snd('pistol');M.fl=.05;P.kick=1;old.hp=0;old.fallen=1;v1.set(old.x,old.y+.72,old.z);G.burst(v1.x,v1.y,v1.z,0x7a1019,5,1.8)}
  t=0;cam2.k2=0;if(d)d.floor=1;let rl2=0;yield()=>{t+=M.dt;M.gunLow=ss(.35,.8,t);if(!rl2&&t>.3){rl2=1;if(p)p.rel=1;snd('reload',.5)}return t>=2};sB.style.transition='';black(1);hush(1);M.done=1;cam2=null;cam.fov=75;cam.updateProjectionMatrix();
  const o=SAV.get(),m=o.m1=o.m1||{};Object.assign(m,{done:1,over:1,seen:1,t:Math.round(M.time),best:Math.min(m.best||1e9,Math.round(M.time)),ph:M.photo?1:m.ph||0,cp:0,bd:null,aid:null});SAV.set(o);
  // the closing scene (stitches.js), then the card
  G.state('paused');const s=Math.round(M.time),end=()=>{black(1);card('The Clinic',(s/60|0)+':'+String(s%60).padStart(2,'0'),[['Continue',()=>M.quit()]])};if(G.sceneOver)G.sceneOver('stitches',end);else end()}
 // ---- a step of the game --------------------------------------------------------------------------------------------------------------------------------------------------------
 M.clamp=(x0,z0)=>{if(host&&!host.done&&Math.abs(P.y-host.r.y)<2.2){const dx=P.x-host.r.x,dz=P.z-host.r.z,d=Math.hypot(dx,dz);if(d<HOST.r){const d0=Math.hypot(x0-host.r.x,z0-host.r.z);if(d<d0||d<HOST.r-.6){const k=Math.min(HOST.r,Math.max(d0,d)+.04);P.x=host.r.x+dx/d*k;P.z=host.r.z+dz/d*k;G.pushOutL(P,.5)}M.stop=1}}
  const o=(e,r)=>{if(Math.abs(e.y-P.y)>1.3)return;const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz);if(d<r&&d>1e-4){P.x=e.x+dx/d*r;P.z=e.z+dz/d*r}};for(const e of M.reb)if(e.hp>0)o(e,.62);if(!M.atk)for(const c of M.civ)if(c.pose!=='walk')o(c.f,.55);if(M.dkc)for(const c of M.dkc)o(c.f,.55);if(gid&&!/run|lead|lift|set|back/.test(gid.pz))o(gid,.6)};
 const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e0=new THREE.Vector3(0,1,0);
 M.cam=dt=>{M.pz=G.clZone(cam.position.x,cam.position.y,cam.position.z);if(!cam2)return;const c=cam2;c.k=Math.min(1,c.k+dt/c.dur);const k=ss(0,1,c.k),b=Math.sin(M.time*1.5)*.006;G.setCrouchOff();P.x=c.p0[0]+(c.T2[0]-c.p0[0])*k;P.z=c.p0[1]+(c.T2[1]-c.p0[1])*k;P.y=old.y;P.vy=0;cam.position.set(P.x,P.y+1.6-.22*k+b,P.z);cam.fov=75-23*k;cam.updateProjectionMatrix();v1.set(c.tx,c.ty,c.tz);if(c.way){const w=c.way,l=k*w.len;let i=1;while(i<w.L.length-1&&w.L[i][2]<l)i++;const a=w.L[i-1],q=w.L[i],u=cl((l-a[2])/Math.max(1e-6,q[2]-a[2]),0,1);P.x=a[0]+(q[0]-a[0])*u;P.z=a[1]+(q[1]-a[1])*u;cam.fov=75;cam.updateProjectionMatrix();cam.position.set(P.x,P.y+1.6+Math.abs(Math.sin(l*2.1))*.035,P.z);m4.lookAt(cam.position,v1,e0);cam.quaternion.copy(c.q0).slerp(q4.setFromRotationMatrix(m4),ss(0,.55,c.k));return}m4.lookAt(cam.position,v1,e0);q4.setFromRotationMatrix(m4);cam.quaternion.copy(c.q0).slerp(q4,k);if(c.k2!=null){c.k2=Math.min(1,c.k2+dt/.75);v1.set(c.tx+1.75,c.ty-.16,c.tz+1.95);m4.lookAt(cam.position,v1,e0);cam.quaternion.slerp(q4.setFromRotationMatrix(m4),ss(0,1,c.k2));cam.fov=52+10*ss(0,1,c.k2);cam.updateProjectionMatrix()}};
 M.gun=dt=>{if(M.carry){const s=Math.sin(P.walk),m=Math.min(1,(P.sp||0)/4);carry.position.x=Math.sin(P.walk*.5)*.012*m;carry.position.y=s*.012*m}if(M.hold&&!endK)G.gun.visible=false;if(endK&&M.gunLow!=null){G.gun.position.x=G.GX*(1-.62*(1-M.gunLow));G.gun.position.y=G.GY-.42*M.gunLow+.045*(1-M.gunLow);G.gun.rotation.x=-.55*M.gunLow+P.kick*.06;if(M.fl>0){M.fl-=dt;G.flash.visible=true}else G.flash.visible=false}};
 M.tick=dt=>{if(M.lost){G.state('paused');return}M.dt=dt;if(M.done&&G.state()!=='play')return;M.time+=dt;
  for(const t of tasks.slice()){let n=0;while(n++<20){if(typeof t.w==='function'){if(!t.w())break}else if(t.w>0){t.w-=dt;break}const r=t.i.next();if(M.lost||G.state()!=='play')return;if(r.done){tasks.splice(tasks.indexOf(t),1);break}t.w=r.value==null?1e-9:r.value;if(r.value==null)break}}
  if(voT>0&&(voT-=dt)<=0)spk=null;if(spk&&(spk.hp<=0||host&&spk===host.r&&host.done))mute();VX.tick();if(subT>0&&(subT-=dt)<=0)sB.classList.remove('on');if(objT>0&&(objT-=dt)<=0)oB.classList.remove('on');if(prT>0&&(prT-=dt)<=0)pR.classList.remove('on');for(const t of TR)if(t.t>0&&(t.t-=dt)<=0)t.m.visible=false;
  // everyone: moved always, posed and drawn only where the player could see them
  for(const e of M.reb){if(e.flT>0&&(e.flT-=dt)<=0)e.flash(0);if(e.wv===2&&e.hp>0){carrier(e,dt);e.pose();e.show(vis(e));if(e.cy)e.cy.show(vis(e));continue}if(e.wv&&e.hp>0){e.t+=dt;PO.rifle(e,e.t,0);e.r.arm('L',[.34,1.52+.05*Math.sin(e.t*5),.30+.16*Math.sin(e.t*5)],[1,-.6,-.2],[-1,0,0],{body:1});e.pose();e.show(vis(e));continue}if(e.dead&&e.dk>=1){e.show(vis(e)&&near2(e,P)<FARB);continue}think(e,dt);if(M.lost)return;e.pose();e.show(vis(e))}
  for(const e of M.reb)if(e.tail&&e.hp>0&&(e.tl=e.see?0:(e.tl||0)+dt)>6&&!sees(e.x,e.y+1.2,e.z))e.gone=1;
  for(const e of M.reb.slice())if(e.gone){if(e.cy){M.extra.splice(M.extra.indexOf(e.cy),1);e.cy.free()}e.free();M.reb.splice(M.reb.indexOf(e),1)}for(const b of bodies)if(!M.reb.includes(b.f)&&b.f!==(host&&host.r))b.f.show(vis(b.f)&&near2(b.f,P)<FARB);
  for(const c of M.civ.slice()){const f=c.f,v=vis(f)&&near2(f,P)<(M.atk?22:44);f.show(v);if(c.kid)c.kid.show(v);if(v||c.run||c.pose==='walk'){poseCiv(c,dt);f.pose()}if(c.gone){free(c);M.civ.splice(M.civ.indexOf(c),1)}else if(v&&c.pose==='hide'&&c.a===1&&(c.cr=(c.cr||rnd(4))-dt)<0){c.cr=rnd(5,2.5);if(near2(f,P)<9)SF.cry(1.2-near2(f,P)/9)}}
  for(const e of M.ally){allyT(e,dt);if(!M.ally.includes(e))continue;e.pose();e.show(vis(e))}
  if(gid){const g=gid;g.t+=dt;g.pitch=0;if(/lift|lead|set|back/.test(g.pz))leadG(g,dt);else if(g.pz==='label'){turn(g,yawOf(75),dt*2);PO.work(g,g.t,{h:1.08});if(near2(g,P)<4)g.J.hed.rotation.y+=.2}else if(g.pz==='sign'){PO.work(g,g.t*1.6,{h:1.08})}else if(g.pz==='talk'){face(g,dt);PO.talk(g,g.t)}else if(g.pz==='run'){const s=step(g,5.2,dt,[X(56.4),Z(10.5),10]);PO.hurry(g);g.rt=(g.rt||0)+dt;if(g.rt>1.2&&!(vis(g)&&sees(g.x,g.y+1.2,g.z))||g.rt>16){g.free();gid=null}}else{face(g,dt);PO.stand(g,g.t);if(g.crate){const B={body:1};g.r.arm('L',[.27,1.08,.30],[1,-.6,-.5],[-1.2,0,0],B);g.r.arm('R',[-.27,1.08,.30],[-1,-.6,-.5],[-1.2,0,0],B)}}if(gid){g.pose();g.show(vis(g));if(g.crate&&CRT){CRT.position.set(g.x+Math.sin(g.yaw)*.40,g.y+1.08,g.z+Math.cos(g.yaw)*.40);CRT.rotation.y=g.yaw}}}
  if(host){poseHost(dt);host.r.pose();host.r.show(vis(host.r)&&near2(host.r,P)<40);const f=host.m.f;f.pose();f.show(vis(f));if(host.m.gone&&host.done){f.free();const h=host;host=null;M.reb.push(Object.assign(h.r,{dead:1,hp:0,dk:1,fy:h.r.fy}));if(h.gun)M.drops.push({m:h.gun,x:0,z:0,y:-99})}}
  if(old){poseOld(dt);old.show(vis(old))}
  // things on the floor and on the walls
  for(const o of M.drops.slice()){o.m.visible=zoneBit(o.m.position.x,o.m.position.y,o.m.position.z)&&near2(o.m.position,P)<(o.kind?20:11);if(!o.kind||Math.abs(P.y-o.y)>1.2||Math.hypot(P.x-o.x,P.z-o.z)>1.25)continue;if(o.kind==='rifle'){if(!M.rf){giveRifle();L.swapTo=1;L.swapT=.45;snd('swap')}}else{if(!M.rf||L.res.rifle>=90)continue;L.res.rifle+=8;snd('tink')}scene.remove(o.m);M.drops.splice(M.drops.indexOf(o),1)}
  if(M.atk)for(const a of A.aids)if(!a.used&&P.hp<100&&Math.abs(P.y-a.y)<1.2&&Math.hypot(P.x-a.x,P.z-a.z)<1.35){A.use(a);P.hp=Math.min(100,P.hp+60);snd('reload',.6);(M.stats.aid=(M.stats.aid||0)+1)}
  A.tick(M.time,cam.position,(x,y,z)=>{G.burst(x,y,z,0xffd36b,5,2.2);SF.spit(.9*far(x,z,y));if(DK.on){dkSp=.16;spP.set(x,y-.2,z)}});
  if(Math.abs(dark-darkT)>.002){dark+=cl(darkT-dark,-dt*.45,dt*.9);light()}hidT=M.reb.some(e=>e.adv&&e.hp>0&&e.see)?0:hidT+dt;
  if(cough>0&&old&&old.hp>0&&!endK&&(cough-=dt)<=0){cough=rnd(3.6,2.4);SF.cough(.45+.55*far(old.x,old.z,old.y));old.cg=.9}
  // a look at the photo from close by, for a second
  if(!M.atk&&!M.photo){v1.set(X(PHOTO[0])-cam.position.x,2.05-cam.position.y,Z(PHOTO[1])-cam.position.z);const d=v1.length();cam.getWorldDirection(v2);photoT=d<3.4&&P.x<X(PHOTO[0])&&v1.angleTo(v2)<.42?photoT+dt:0;if(photoT>1)M.photo=1}
  if(DK.on)dkTick(dt);else if(dkO){const v=P.y<9&&P.x<X(56);for(const k in dkO){const o=dkO[k]&&(dkO[k].m||dkO[k]);if(o&&o.isMesh)o.visible=v}}
  // far off: shots through the walls, a click on the radio
  if(amb&&!quiet&&(ambT-=dt)<=0){ambT=rnd(13,5)/amb;const q=Math.random();if(M.cp<4||q<.42)SF.muffle();else if(q<.62)SF.afar(1);else if(q<.82){for(let i=0;i<3;i++)go((function*(k){yield k;SF.drip(1)})(i*1.1+rnd(.3)))}else{SF.cry(.7);go((function*(){yield 1.3;SF.cry(.6)})())}if(amb===1&&!M.rad&&M.cp>=4&&Math.random()<.6){M.rad=1;go((function*(){yield 2;SF.radio()})())}}
  // the crosshair: an open circle on anyone who must not be shot; slower near the hostage's man
  let cv=false;if(!M.hold){cam.updateMatrixWorld();cam.getWorldDirection(ray);const h=trace(cam.position,ray);cv=!!(h.e&&h.e.civ);M.aimE=h.e||null;let k=1;if(host&&!host.done){host.r.head(v1);v2.copy(v1).sub(cam.position).normalize();const a=ray.angleTo(v2);k=a<.035?.38:a<.10?.38+.62*(a-.035)/.065:1}M.aim=k}else M.aim=1;document.body.classList.toggle('msnc',cv);
  marks(dt);if(P.y<-20){P.y=1}};
 // the marker: a small diamond on a fixed place (PLACES) with the way there in metres. It stays until the player has reached that place, then jumps to the next one on the way to the goal.
 // On the walk Gideon leads, so it only comes after 8 seconds of standing still or going the wrong way. Red: the last rebels, when they are out of sight for long
 const sp=new THREE.Vector3();function putMark(m,x,y,z,red,d){sp.set(x,y,z).project(cam);const [w,h]=G.V();let a=sp.x,b=sp.y;const bh=sp.z>1;if(bh){a=-a;b=-b}const k=Math.max(Math.abs(a)/.86,Math.abs(b)/.62);if(bh||k>1){const q=k||1;a/=q;b/=q}const X2=a*w/2,Y2=b*h/2;m.style.display='block';m.style.opacity=red?1:(.22+.73*ss(45,120,Math.hypot(X2,Y2))).toFixed(2);m.style.transform=`translate(${Math.round(w/2+X2)}px,${Math.round(h/2-Y2)}px)`;m.classList.toggle('r',!!red);const t=d==null?'':Math.round(d)+' m';if(m.t0!==t)m.tx.textContent=m.t0=t}
 const pick=()=>{const [x,z,y,h]=goalP,F2=field(x,z,y);let n=G.nodeOf(P.x,P.z,P.y);if(F2&&n>=0&&F2.dist[n]<30000)for(let i=0;i<150;i++){const nx=G.ncx(n),nz=G.ncz(n),ny=D.NV.H[n];for(const p of PLACES){const px=X(p[0]),pz=Z(p[1]),py=p[2]*5;if(Math.abs(ny-py)>1||Math.hypot(nx-px,nz-pz)>2.2||Math.hypot(P.x-px,P.z-pz)<3.2&&Math.abs(P.y-py)<1.5)continue;if(Math.hypot(px-x,pz-z)<3.5&&Math.abs(py-y)<1)break;return {x:px,y:py+1.35,z:pz,fy:py,g:goalP}}const u=G.downL(F2.dist,n);if(u<0)break;n=u}return {x,y:y+(h||1.35),z,fy:y,g:goalP,end:1}};
 function marks(dt){const Q=M.reb.filter(e=>e.hp>0&&e.aw&&!e.leave&&!e.wv);let used=0;const hid=Q.length&&Q.length<=3&&!Q.some(e=>e.see);seenT=hid?seenT+dt:0;if(seenT>7){for(const e of Q)if(used<3)putMark(MKS[used++],e.x,e.y+1.9,e.z,1)}
  if(!goalP)M.mk=null;else{let m=M.mk;const d=m?Math.hypot(P.x-m.x,P.z-m.z):0;if(!m||m.g!==goalP||!m.end&&d<2.6&&Math.abs(P.y-m.fy)<1.5)m=M.mk=pick();
   // he went round it, or another way: after two seconds the place on his way now
   else if((M.mT=(M.mT||0)-dt)<=0){M.mT=.5;const q=pick();if(q.x!==m.x||q.z!==m.z||q.fy!==m.fy){if((M.mO=(M.mO||0)+.5)>=2){m=M.mk=q;M.mO=0}}else M.mO=0}
   const F2=M.atk?null:field(goalP[0],goalP[1],goalP[2]);let show=!Q.some(e=>e.see)&&!used;
   if(F2){const n=G.nodeOf(P.x,P.z,P.y),v=n>=0?F2.dist[n]:0;if(M.pg!==goalP){M.pg=goalP;M.pb=v;if(!M.lead)M.pt=0}if(v<M.pb-(M.pt>8?3:.8)){M.pb=v;M.pt=0}else{M.pt+=dt;if(v>M.pb+6)M.pb=v-6}show=M.lead&&M.pt>8}
   if(show)putMark(MKS[used++],m.x,m.y,m.z,0,Math.hypot(P.x-m.x,P.z-m.z,P.y-m.fy))}
  for(;used<3;used++)MKS[used].style.display='none'}
 // a look ahead for the graphics card: every material drawn once out of sight, so nothing stutters when it first comes
 {const f=fig('cap');f.put(0,-40,0,0).pose();const o=new THREE.Mesh(labG,lab);scene.add(o);yield;try{G.renderer.compile(scene,cam)}catch(e){}scene.remove(o);f.free()}yield;yield*DK.warm();
 {const J=VX.load(VX.keys('m1-')),a=performance.now();while(J.n&&performance.now()-a<4000)yield} // the voices, before it starts; one that is missing leaves its subtitle alone
 cam.remove(carry);for(const t of TR)scene.remove(t.m);
 M.COV=COV;M.fit=fit;M.kill=kill;M.lie=lie;M.rebel=rebel;M.mark=()=>blG;M.DSP=DSP;M.PSP=PSP;M.host=()=>host;M.oldM=()=>old;M.goal=()=>goalP;M.WAY=WAY;M.HIDE=HIDE;M.CPS=CPS;M.HOST=HOST;M.REBS=REB;M.save=save;M.bodies=()=>bodies;M.task=()=>tasks.length;M.gidF=()=>gid;M.los=los;M.sees=sees;M.RB=RB;M.DK=DK;M.dkO=()=>dkO;M.dkR=()=>M.dkr;M.dkC=()=>M.dkc;return C.m1=M};
})();
