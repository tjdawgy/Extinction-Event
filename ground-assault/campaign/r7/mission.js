// Solo Op campaign, mission 1: "The Clinic", played. index.html lends what it needs (msnG) and asks this file at a few places (MSN: the shots, a death, Quit, every step); folk.js has the people and
// their poses, clinicset.js what changes in the building. Places are the plan's metres (x 0-75, z 0-42) and a floor (0-2).
// The story runs top to bottom in STAGES, one per checkpoint: 0 the walk, 1 the attack and the third floor, 2 the second floor, 3 the lobby, 4 the way back, 5 after the hostage, 6 the cold room and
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
 for(const k of ['old','gideon','dunn','petrova',...F.REB,...F.CIV]){F.look(k);yield}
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
  doors:[['plate','rifle',54.2,34.5,0,[54.2,34.5]],['weld','rifle',54.2,38.6,0,[54.2,38.6]]],
  lobby1:[['hat','rifle',37.4,46.5,0,[31.9,37.7]],['cap','pipe',40.6,47.5,0],['jacket','rifle',14,32.4,0,[25.6,34]],['miner','rifle',12,30.6,0,[24.6,27.6]],['wrap','shovel',60,32.2,0]],lobby2:[['poncho','rifle',38.4,47.5,0,[29.0,30.6]],['bib','pipe',41,46.5,0]],
  bay:[['weld','rifle',11,11,0,[30,24.4]],['hood','pipe',12.4,10,0],['plate','rifle',10,9,0,[27.4,29.2]],['cap','shovel',13.2,11.4,0],['miner','rifle',9.4,11.4,0,[24.4,27.6]]],
  back1:[['hood','pipe',30.6,22.0,1]],back2:[['hat','rifle',50.4,16.2,1,[50.4,16.2]],['miner','shovel',47.6,11.4,1]],back3:[['wrap','pipe',48.9,17.9,2]],back4:[['jacket','rifle',35,23.4,2,[35,23.4]],['cap','shovel',36.4,16.6,2]],
  cold:[['weld','pipe',14.2,5.6,2],['bib','rifle',25.2,9.6,2,[25.2,9.6]],['poncho','shovel',6.0,13.4,2],['hat','rifle',29.4,14.0,2,[29.4,14.0]]]};
 const HOST={x:72,z:15.7,f:1,r:8},OLDP={x:7.0,z:8.35,f:2,yaw:0},TABLE=[28.6,12.6],DESK=[46.4,34.6],PHOTO=[35.9,27.3];
 // the way up with the crates, by the photo and the desk: Gideon leads along it (leadG), and the marker follows the same list
 const WAY=[[32.4,31.2,0],[43.2,35.2,0],[39,39.2,0],[39,24.2,1],[71.6,16.5,1],[57,12.4,2],[16.5,19.6,2],[26.9,12.5,2]];
 // the places the marker may stand on: the foot and the top of every stair, and the doorways: [x, z, floor]
 const PLACES=[[23,32.5,0],[39,39.6,0],[39,23.8,1],[72.6,10.5,1],[72,14,1],[57,10.5,2],[56.1,14.4,2],[16.5,18,2],[55.4,3.7,0],[71.2,3.7,1],[19.7,38.8,1],[3.9,38.8,2],[23,29.6,1],[64.5,22,0],[49,22,0],[29,22,0],[9.5,22,0],[57.4,14,0],[45.5,14,0],[12.5,14,0],[55,26,0],[55,36.5,0],[56.1,14,1],[48,14,1],[23,32.5,2],[11.5,26,2]];
 // on the walk Gideon never stands still in a doorway or on a stair: [x0, x1, z0, z1, from floor, to floor]
 const NOSTOP=[[21.2,24.8,29,36,0,0],[35,43,36.4,41.8,0,0],[35.4,42.6,21.6,40,0,1],[69.4,75,8,15.8,1,1],[56,72,6.6,14.4,1,2],[53.8,58.6,8.6,16.2,2,2],[13.4,19.6,16,20.4,2,2]];
 // where each checkpoint starts: [x, z, floor, facing (degrees: 0 = -z, 90 = -x as the game turns)], the building's state, and the least ammunition it gives back
 const CPS=[{at:[8.6,31.2,0,90],on:['b']},{at:[25.6,12.7,2,120],on:['b','attack']},{at:[72,9.6,1,180],on:['b','attack'],rf:1,am:24},{at:[39,23.6,1,180],on:['b','attack'],rf:1,am:40},{at:[43,35,0,20],on:['b','attack','bay','late'],rf:1,am:40},{at:[66.5,18,1,-70],on:['b','attack','bay','late','red'],rf:1,am:30},{at:[16.6,21.4,2,0],on:['b','attack','bay','late','red'],rf:1,am:40}];
 const LOOKC={a:['veteran','veteran','veteran','veteran','veteran','veteran'],c:['Gunmetal','Black','Dark red','Gold']};
 // ---- the player's own arms: full armour on both: plated gauntlets (cast.js CGL) and the Veteran's forearm, in his gunmetal, black and dark red -------------------------------------------------------------------------------
 const ST=G.CUS.findIndex(s=>s.id==='veteran'),COL=LOOKC.c.map(n=>G.CUC.findIndex(c=>c[0]===n)),AT=G.CUS[ST],APAL={...G.cuPal(COL),R:0xc98558,C:0x9c5a40},SUIT={a:LOOKC.a.map(()=>ST),c:COL,w:0,e:0};
 const {cloth,hand,CGL,steel}=F.cast,armGeo=f=>{const g=G.cuGeo(F.draw(b=>{f(b);steel(b,0)}),.0045);G.cuPaint(g,APAL);return g};
 // the hands on a gun, in each hand's own space, as the game's (index.html, cuFp), with a plate over every length of finger
 const FIN=[b=>{for(let i=0;i<3;i++){const y=.012-i*.037;b.bx('P',.0775,y,.003,.010,.029,.032,{o:.7});b.bx('P',-.036,y,-.0805,.034,.028,.010,{o:.7});b.bx('Q',-.070,y,-.032,.010,.026,.046,{o:.6})}b.co('P',[.066,.047,.010],[.067,.055,-.042],.0245,.022,{n:7,o:.7});b.co('P',[-.018,.047,.066],[-.048,.053,.036],.029,.026,{n:7,o:.7});b.co('T',[.03,-.055,.075],[.03,-.052,.090],.053,.053,{n:9,o:.6})},
  b=>{for(let i=0;i<4;i++){const z=-.047+i*.031;b.bx('P',.1035,.026,z,.010,.050,.0265,{o:.7});b.bx('P',.076,-.0525,z,.038,.010,.0265,{o:.7});b.bx('Q',.087,.0595,z,.024,.010,.022,{o:.6})}b.co('P',[-.057,-.022,.041],[-.080,.006,.024],.0325,.0285,{n:7,o:.7});b.co('P',[-.084,.018,.014],[-.081,.038,-.022],.0245,.021,{n:7,o:.7})}];
 const AS=[0,1].map(i=>armGeo(b=>{const W=G.CUWR[i],E=i?[-.36,-.15,.22]:[.1,-.17,.36];(i?G.cuPalm:G.cuFist)(b,CGL);FIN[i](b);const d=E.map((v,k)=>v-W[k]),l=Math.hypot(...d),e=W.map((v,k)=>v+d[k]/l*.31);b.co('S',e,W,.048,.044,{n:8});b.limb(e,W,i?[-.6,.8,0]:[.5,.85,0],n=>AT.fo(b,n,i));if(i){const S=[e[0]-.16,e[1]-.24,e[2]+.12];b.co('S',S,e,.064,.05,{n:8});b.el('S',...e,.05,.05,.05);b.limb(S,e,[-.8,.6,0],n=>AT.up(b,n,1))}}));
 const armMesh=(s,E,W,up,curl)=>armGeo(b=>b.limb(E,W,up,n=>{b.co('S',[0,0,0],[0,-n,0],.050,.044,{n:9});AT.fo(b,n,s>0?1:0);b.el('S',0,0,0,.055,.05,.055);b.at([0,-n,0],[0,0,0],()=>hand(b,s,curl,CGL,{fine:1}))}));
 const MAT=G.em(0),fp=(...g)=>{const o=new THREE.Group();for(const q of g){const m=new THREE.Mesh(q,MAT);m.frustumCulled=false;o.add(m)}o.visible=false;cam.add(o);return o};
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
  muffle(){const n=2+Math.random()*5|0;for(let i=0;i<n;i++)pop(210,.20,.16,i*rnd(.24,.12))},radio(){pop(2400,.05,.05,0,'bandpass',3);pop(1700,.035,.22,.05,'bandpass',.6);pop(2600,.05,.04,.28,'bandpass',4)},lift(){pop(120,.55,3.4,0,'lowpass',2);tone('sawtooth',41,47,.05,3.2);for(let i=0;i<5;i++)pop(500,.10,.10,.5+i*.6,'bandpass',4)},cry(v){tone('sine',420+rnd(80),330,.018*v,.28);tone('sine',400+rnd(80),310,.014*v,.24,.38)},gun(v){pop(1500,.75*v,.10,0,'lowpass',.6,300);pop(260,.8*v,.28)},steps(v){hit('soft',v)}};
 // ---- the state of the mission ------------------------------------------------------------------------------------------------------------------------------------------------
 const M={hold:true,still:false,sp:1,aim:1,cp:0,lost:0,time:0,kills:0,rf:0,reb:[],civ:[],ally:[],drops:[],stats:{},say:'',F,A};let tasks=[],bodies=[],amb=0,ambT=5,quiet=0,objT=0,prT=0,subT=0,lamp=0,hem0=0,sun0=0,mood=0,host=null,old=null,gid=null,cam2=null,goalP=null,endK=0,photoT=0,seenT=0,CRT=null,CR2=null,slv=null;
 const fl=y=>cl(Math.round(y/5),0,2),near2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),at=(x,z,r,f)=>Math.hypot(P.x-X(x),P.z-Z(z))<r&&(f==null||Math.abs(P.y-f*5)<1.6);
 const zoneBit=(x,y,z)=>{const m=G.CLPV?G.CLPV[M.pz]:-1;return !!(m>>>G.clZone(x,y+.6,z)&1)};
 const v1=V(),v2=V(),v3=V();const sees=(x,y,z,far=60)=>{v1.set(x,y,z).sub(v2.copy(cam.position));const d=v1.length();if(d>far)return false;v1.divideScalar(d);return G.coverDist(v2,v1,d)>=d-.15};
 const inView=(x,y,z)=>{v3.set(x,y,z).project(cam);return v3.z<1&&Math.abs(v3.x)<1.05&&Math.abs(v3.y)<1.1};
 const save=()=>{const o=SAV.get(),m=o.m1=o.m1||{};Object.assign(m,{cp:M.cp,over:0,t:Math.round(M.time),rf:M.rf,am:M.rf?L.ammo.rifle+L.res.rifle:0,aid:A.aids.map(a=>a.used),ph:M.photo?1:m.ph||0,bd:bodies.slice(-26).map(b=>[b.f.k,+b.f.x.toFixed(2),b.fy,+b.f.z.toFixed(2),+b.f.yaw.toFixed(2),b.v])});SAV.set(o)};
 const check=n=>{if(n<=M.cp)return;M.cp=n;save()};
 // subtitles, the objective, the short prompts
 const say=function*(who,text,s){sB.textContent='';el('',sB,'b').textContent=who;sB.append(text);sB.classList.add('on');M.say=who+': '+text;(M.said=M.said||[]).push(M.say);subT=s||1.2+text.length*.055;yield()=>subT<=0;yield .35};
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
 const RB={hp:46,hpR:58,run:4.7,walk:2.9,melee:13,ball:17,RA:.95,BO:.95,MAG:5,RL:2.6,see:24};
 function rebel(g,o={}){const [k,w,x,z,f,sp]=g,e=person(k,x,z,f,rnd(360));const gun=w==='rifle'||w==='arif';e.hold(w);Object.assign(e,{T:{r:.38},hp:gun?RB.hpR:RB.hp,gun,wp:w,spot:sp?[X(sp[0]),Z(sp[1]),(f%1?Math.ceil(f):f)*5]:null,st:'idle',ai:0,aw:0,n:RB.MAG,mode:'low',mt:0,lt:0,lost:0,flT:0,hurt:0,d:0,t:rnd(9),...o});if(sp&&!(f%1)&&!o.run)e.yaw=Math.atan2(P.x-e.x,P.z-e.z);M.reb.push(e);PO[gun?'rifle':'club'](e,e.t,0);e.pose();return e}
 const squad=(n,o)=>REB[n].map(g=>rebel(g,o)),alive=L2=>(L2||M.reb).filter(e=>e.hp>0).length;
 const wake=e=>{if(!e.aw&&e.hp>0){e.aw=1;e.mt=rnd(.5,.1);e.lt=0}};
 const eye=(e,o)=>o.set(e.x,e.y+(e.mode==='panic'?.8:1.45),e.z);
 function los(e){eye(e,v1);v2.set(P.x,P.y+P.eh-.12,P.z).sub(v1);const d=v2.length();if(d>45)return 0;v2.divideScalar(d);return G.coverDist(v1,v2,d)>=d-.35?d:0}
 const TR=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(G.boxG,new THREE.MeshBasicMaterial({color:0xffe7a8}));m.visible=false;scene.add(m);TR.push({m,t:0})}
 const FLM=new THREE.MeshBasicMaterial({color:0xffd36b,side:2}),flG=new THREE.CircleGeometry(.16,5);
 const tracer=(a,b)=>{const q=TR.find(t=>t.t<=0)||TR[0];q.t=.07;q.m.visible=true;q.m.position.copy(a).add(b).multiplyScalar(.5);q.m.scale.set(.010,.010,a.distanceTo(b));q.m.lookAt(b)};
 function shot(e){const mz=new THREE.Vector3(0,.02,.82).applyMatrix4(e.J.gun.matrixWorld),d=Math.hypot(P.x-e.x,P.z-e.z),mv=Math.min(1,(P.sp||0)/5),p=cl(.80-.017*d,.24,.72)*(1-.45*mv)*(P.cr?.8:1)*(e.easy?.35:1)*(e.miss?1:.35);e.miss=1;const ok=los(e)&&Math.random()<p,to=new THREE.Vector3(P.x,P.y+P.eh-.25,P.z);
  if(!ok){to.x+=rnd(.9,.35)*(Math.random()<.5?-1:1);to.y+=rnd(.7,-.3)}SF.gun(.25+.6*far(e.x,e.z,e.y));v2.copy(to).sub(mz).normalize();const L2=Math.min(60,G.coverDist(mz,v2,60));if(!ok||L2<to.distanceTo(mz)-.4){const h=mz.clone().addScaledVector(v2,L2);tracer(mz,h);if(L2<59)G.burst(h.x,h.y,h.z,0xd8d0c4,4,2.4);if(D.glass)G.glHit(mz,h)}else{to.y-=.25;v2.copy(mz).sub(to).normalize();tracer(mz,to.addScaledVector(v2,Math.min(4,d*.5)));G.hurtPlayer(RB.ball,{x:e.x,z:e.z})}G.burst(mz.x,mz.y,mz.z,0xffd36b,3,2)}
 function think(e,dt){e.t+=dt;e.hurt-=dt;if(e.hp<=0){if(e.dk<1){e.dk=Math.min(1,e.dk+dt*1.9);e.pitch=0;PO.dead(e,e.dk,e.v);e.y=e.fy+(e.dy||0);e.pose()}return}
  const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz),same=Math.abs(P.y-e.y)<1.4;e.pitch=0;if((e.lt-=dt)<=0){e.lt=.22+rnd(.1);e.see=los(e)}
  if(!e.aw){if((e.old1=(e.old1||0)+dt)>60&&!e.wv){wake(e);e.quit=1}if(e.see&&e.see<(e.range||RB.see)){wake(e);for(const o of M.reb)if(near2(o,e)<9&&Math.abs(o.y-e.y)<2)wake(o)}
   if(e.smash){const k=(e.t*.62)%1;PO.club(e,e.t,e.gun?.0:k);if(e.gun)PO.rifle(e,e.t,0);if(k<e.pk0&&!e.gun&&d<26){SF.glass(.5*far(e.x,e.z,e.y));if(vis(e))G.burst(e.x+Math.sin(e.yaw)*.7,e.y+1.1,e.z+Math.cos(e.yaw)*.7,0x8c1420,5,3)}e.pk0=k}else if(e.walkTo){const s=step(e,1.9,dt,e.walkTo);PO[e.gun?'rifle':'club'](e,e.t,0,s>.2?{walk:e.d}:{})}else PO[e.gun?'rifle':'club'](e,e.t,0);return}
  if(e.leave){const s=step(e,3.4,dt,e.leave);PO.rifle(e,e.t,0,{walk:e.d,run:1});if(s<.1||!zoneBit(e.x,e.y,e.z)&&(e.lost+=dt)>1.2)e.gone=1;return}
  if(!e.gun){// ---- a farmhand
   if(e.sw>0){e.sw+=dt/1.05;if(d<4&&same)turn(e,Math.atan2(dx,dz),dt*3);if(e.sw>=.62&&!e.sd){e.sd=1;pop(700,.12,.18,0,'bandpass',1.2);if(d<2.15&&same){G.hurtPlayer(RB.melee,{x:e.x,z:e.z});pop(180,.5,.12);G.shake(.35)}}if(e.sw>=1){e.sw=0;e.cd=.55}PO.club(e,e.t,e.sw||0);return}
   e.cd=(e.cd||0)-dt;if(d<1.75&&same){turn(e,Math.atan2(dx,dz),dt*5);if(e.cd<=0){e.sw=.001;e.sd=0}PO.club(e,e.t,0);return}
   const s=step(e,RB.run*(e.hurt>0?.45:1),dt);PO.club(e,e.t,0,{walk:e.d,run:1});if(s<.3)PO.club(e,e.t,0);return}
  // ---- a rifleman
  e.mt-=dt;const face=()=>turn(e,Math.atan2(dx,dz),dt*4.5);
  if(e.mode==='panic'){PO.panic(e,e.t);if(e.mt<=0){e.mode='low';e.mt=.35}return}
  if(e.mode==='rl'){face();PO.rifle(e,e.t,0,{rl:cl(1-e.mt/RB.RL,.01,1)});if(e.mt<=0){e.mode='low';e.n=RB.MAG;e.mt=.4}return}
  if(e.mode==='up'){face();const k=cl(1-e.mt/RB.RA,0,1);PO.rifle(e,e.t,ss(0,.55,k));if(!e.see&&k<.5){e.mode='low';e.mt=.3;return}if(e.mt<=0){e.pose();shot(e);e.n--;e.mode='bolt';e.mt=RB.BO}return}
  if(e.mode==='bolt'){const k=1-e.mt/RB.BO;PO.rifle(e,e.t,1-ss(.05,.3,k)*.75,{rl:k>.2&&k<.8?.3+k*.3:0});if(k<.1)e.J.tor.rotation.x-=.12;if(e.mt<=0){e.mode=e.n>0?'low':'rl';e.duck=e.n>0&&e.spot&&Math.random()<.55;e.mt=e.n>0?(e.duck?rnd(2.6,1.3):rnd(.8,.2)):RB.RL}return}
  // low: to his spot, or after you when he has not seen you for a while
  e.lost=e.see?0:e.lost+dt;const sp=e.spot&&e.lost<4.5&&!e.quit?e.spot:null,ds=sp?Math.hypot(sp[0]-e.x,sp[1]-e.z):0;if(e.spot&&e.lost>=4.5)e.quit=1;
  if(sp&&ds>.5&&!(e.see&&e.see<9)){const s=step(e,RB.walk*1.35,dt,sp);e.ns=s<.2?(e.ns||0)+dt:0;if(e.ns>1.5)e.spot=null;PO.rifle(e,e.t,0,{walk:e.d,run:1});if(e.see&&e.mt<=-1.6){e.mode='up';e.mt=RB.RA}return}
  if(e.see||e.duck&&e.mt>0){face();e.kn=cl((e.kn||0)+(e.duck&&e.mt>.35?dt:-dt)*3.5,0,1);PO.rifle(e,e.t,.12,{low:.42*e.kn});if(e.mt<=.1)e.duck=0;if(e.mt<=0&&e.see&&e.see<34){e.mode='up';e.mt=RB.RA}return}
  if(!sp){step(e,RB.walk,dt);PO.rifle(e,e.t,0,{walk:e.d});return}face();PO.rifle(e,e.t,.1)}
 const FARB=23;
 const vis=e=>zoneBit(e.x,e.y,e.z);
 function kill(e,head){if(e.hp<=0&&e.dead)return;e.hp=0;e.dead=1;e.dk=0;e.fy=G.floorL(e.x,e.z,e.y,.3);e.v=e.vv!=null?e.vv:head?0:Math.random()*4|0;M.kills++;e.flash(0);const w=e.wp;e.hold(null);bodies.push({f:e,fy:+e.fy.toFixed(2),v:e.v});bleed(e,e.fy,e.v);M.stats[e.gun?'rifle':'farm']=(M.stats[e.gun?'rifle':'farm']||0)+1;
  // what he held falls beside him; the first one's rifle and now and then a few rounds can be picked up
  const a=e.yaw+1.2,px=e.x+Math.sin(a)*.6,pz=e.z+Math.cos(a)*.6,o={x:px,z:pz,y:e.fy,G:0};if(w==='arif'){o.kind='rifle';o.m=new THREE.Mesh(rifG,MAT);o.m.rotation.set(0,1.1,PI/2)}else{o.m=new THREE.Mesh(F.thingG(w),MAT);o.m.rotation.set(0,rnd(6),w==='rifle'?PI/2:0)}o.m.position.set(px,e.fy+.05,pz);scene.add(o.m);M.drops.push(o);
  if(M.rf&&w==='rifle'&&(M.dropN=(M.dropN||0)+1)%2===1){const q={kind:'ammo',x:e.x-Math.sin(a)*.5,z:e.z-Math.cos(a)*.5,y:e.fy,m:new THREE.Mesh(amG,MAT)};q.m.position.set(q.x,e.fy+.02,q.z);scene.add(q.m);M.drops.push(q)}
  for(const o of M.reb)if(o!==e&&o.hp>0&&near2(o,e)<9&&Math.abs(o.y-e.y)<2){wake(o);if(o.gun&&o.mode!=='rl'&&Math.random()<.33&&!o.brave){o.mode='panic';o.mt=rnd(2.0,1.2)}}}
 const rifG=F.thingG('arif');
 // the flat marks under the fallen: one shape for all of them, filled in as they fall
 const BN=44,BT=9,blG=new THREE.BufferGeometry(),blA=new THREE.BufferAttribute(new Float32Array(BN*BT*9),3);blG.setAttribute('position',blA);const blM=new THREE.Mesh(blG,new THREE.MeshBasicMaterial({color:0x5e1016,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));blM.frustumCulled=false;let bln=0;
 const mark=(x,y,z,sd=1)=>{const i=bln++%BN,R=k=>.24+.26*(Math.abs(Math.sin(k*7.3+sd*3.1+x*5+z*3))),A=blA.array;for(let k=0;k<BT;k++){const a=k/BT*2*PI,b=(k+1)/BT*2*PI,o=(i*BT+k)*9,q=[0,0,Math.cos(b)*R((k+1)%BT),Math.sin(b)*R((k+1)%BT),Math.cos(a)*R(k),Math.sin(a)*R(k)];for(let j=0;j<3;j++){A[o+j*3]=x+q[j*2];A[o+j*3+1]=y+.016;A[o+j*3+2]=z+q[j*2+1]}}blA.needsUpdate=true};
 // under his chest, wherever he fell
 const bleed=(f,y,v)=>{const s=(v===1?1:-1)*1.15;mark(f.x+Math.sin(f.yaw)*s,y,f.z+Math.cos(f.yaw)*s,f.yaw)};
 const amG=F.S.geo(F.draw(b=>{b.bx('B',0,.06,0,.20,.12,.13);b.bx('B-',0,.125,0,.205,.015,.135,{o:.5});for(let i=0;i<4;i++)b.co('H',[-.06+i*.04,.12,0],[-.06+i*.04,.165,0],.011,.009,{n:6,o:.4})}),G.CUN,.004);
 yield;
 // ---- Dunn and Petrova --------------------------------------------------------------------------------------------------------------------------------------------------------
 function ally(k,x,z,f,deg){const e=person(k,x,z,f,deg);Object.assign(e,{T:{r:.38},ali:1,st:'hold',cd:rnd(2,1),up:0,d:0,rl:0,n:14});M.ally.push(e);allyT(e,0);e.pose();return e}
 function allyT(e,dt){e.t+=dt;e.pitch=0;if(e.act){e.act(e,dt);return}
  if(e.goal){const s=step(e,e.sp||3.6,dt,e.goal);const l=Math.hypot(e.goal[0]-e.x,e.goal[1]-e.z);PO.rifle(e,e.t,0,s>.25?{walk:e.d,run:e.sp>3}:{});if(l<.35||(e.stk||0)>1.5){e.x+=0;e.goal=null;e.stk=0}return}
  // never in the player's way: a step aside when he comes close
  const px=e.x-P.x,pz=e.z-P.z,pl=Math.hypot(px,pz)||1;if(pl<1.05&&Math.abs(P.y-e.y)<1.2){e.x+=px/pl*2.4*dt;e.z+=pz/pl*2.4*dt;G.pushOutL(e,.34)}
  let b=null,bd=22;for(const r of M.reb)if(r.hp>0&&r.aw&&Math.abs(r.y-e.y)<1.5){const d=near2(r,e);if(d<bd){eye(e,v1);v2.set(r.x,r.y+1.1,r.z).sub(v1).normalize();if(G.coverDist(v1,v2,d)>=d-.6){bd=d;b=r}}}
  if(e.rl>0){e.rl-=dt;PO.rifle(e,e.t,0,{rl:cl(1-e.rl/2.2,.01,1),low:.34});return}
  e.cd-=dt;if(b)turn(e,Math.atan2(b.x-e.x,b.z-e.z),dt*4);e.up=cl(e.up+(b&&e.cd<.5?1:-1)*dt*3.2,0,1);PO.rifle(e,e.t,e.up,{low:.34*(1-e.up)});
  if(b&&e.cd<=0&&e.up>.95){e.cd=rnd(2.3,1.0);e.pose();const mz=new THREE.Vector3(0,.02,.6).applyMatrix4(e.J.gun.matrixWorld);const hitK=Math.random()<.34;v2.set(b.x+(hitK?0:rnd(.7,-.7)),b.y+1.2,b.z);tracer(mz,v2);G.burst(mz.x,mz.y,mz.z,0xffd36b,2,2);snd('shot',.45*far(e.x,e.z,e.y)+.1);if(--e.n<=0){e.n=14;e.rl=2.2}
   if(hitK){const last=b.hp<=17;if(last&&(e.kl||0)>=1){}else{b.hp-=17;b.hurt=.4;if(b.hp<=0){e.kl=(e.kl||0)+1;kill(b)}}}}}
 // ---- shooting: the player's shots are worked out here, against these people and the building's own cover -------------------------------------------------------------------------
 const ray=new THREE.Vector3(),pt=new THREE.Vector3();
 // the first thing along a line: {t, e, w} for a person, {t} for a wall
 function trace(o,d){let best={t:G.coverDist(o,d,80)};const test=(e,q,pad)=>{const h=q.hit(o,d,pad);if(h&&h.t<best.t)best={t:h.t,e,w:h.w}};for(const e of M.reb)if(e.hp>0&&Math.abs(e.y-P.y)<8)test(e,e,.02);for(const c of M.civ){if(Math.abs(c.f.y-P.y)>8)continue;test(c,c.f,-.012);if(c.kid)test(c,c.kid,0)}if(host){if(host.r.hp>0)test(host.r,host.r,.02);test(host.m,host.m.f,-.03)}if(old&&old.hp>0)test(old,old,.02);return best}
 M.trace=trace;
 M.shoot=g=>{cam.updateMatrixWorld();cam.getWorldDirection(ray);const o=cam.position;let h=trace(o,ray);
  // a thumb's help: close beside a rebel, with nobody else on that line, the shot goes to him. Never at the hostage's man or the last one
  if(G.touch()&&!h.e&&!host){let ba=.062;for(const e of M.reb)if(e.hp>0){e.head(v1);v3.set(e.x,(e.y+v1.y)/2+.25,e.z);for(const q of [v1,v3]){v2.copy(q).sub(o);const l=v2.length();if(l>45)continue;v2.divideScalar(l);const a=ray.angleTo(v2);if(a<ba){const t=trace(o,v2.clone());if(t.e===e){ba=a;h=t;pt.copy(v2)}}}}if(h.e)ray.copy(pt)}
  pt.copy(o).addScaledVector(ray,Math.min(h.t,80));if(D.glass)G.glHit(o,pt);
  for(const e of M.reb)if(!e.aw&&e.hp>0&&near2(e,P)<(e.ear||26)&&Math.abs(e.y-P.y)<3)wake(e);if(M.door)M.door.shot=1;
  if(!h.e){if(h.t<79)G.burst(pt.x,pt.y,pt.z,0xcfc6b8,5,2.6);return}
  if(h.e.civ){lose('civ');return}
  const e=h.e,head=h.w==='h',dmg=g.dmg*(head?9:1);G.hit(head);G.burst(pt.x,pt.y,pt.z,0x7a1019,3,1.8);if(e===(host&&host.r)){host.shot=1;return}if(e===old){old.hp=0;old.shotEarly=1;return}
  e.hp-=dmg;e.hurt=.45;e.flash(1);e.flT=.07;wake(e);if(e.hp<=0){G.killFx();kill(e,head)}else if(e.gun&&e.mode==='up'&&Math.random()<.5){e.mode='low';e.mt=.5}else if(e.gun&&!e.brave&&Math.random()<.18){e.mode='panic';e.mt=1.3}};
 M.slot=i=>!(M.hold||i===1&&!M.rf);
 // ---- losing and leaving ------------------------------------------------------------------------------------------------------------------------------------------------------
 function lose(why){if(M.lost)return;M.lost=why;(M.losses=M.losses||[]).push(why);G.dropInputs();hush(1);G.state('paused');try{document.exitPointerLock()}catch(e){}$('hurt').style.opacity=0;card(why==='civ'?'You shot a civilian.':'','',[['Try again',()=>M.start(M.cp)],['Leave',()=>M.quit()]])}
 M.died=()=>lose('dead');
 M.quit=()=>{off();G.msnEnd()};
 const hush=v=>{if(SD)SD.mute(v)};
 const watch=()=>{if(SD)hush(document.hidden||G.state()!=='play'?1:0)};let wid=0;
 function clear(){tasks=[];for(const e of [...M.reb,...M.ally])e.free();for(const b of bodies)if(!M.reb.includes(b.f))b.f.free();for(const c of M.civ)free(c);for(const o of M.drops)scene.remove(o.m);if(host){host.r.free();free(host.m);if(host.gun)scene.remove(host.gun)}if(old)old.free();if(gid)gid.free();if(CRT)scene.remove(CRT);if(CR2)scene.remove(CR2);CR2=null;M.lead=0;M.mk=M.pg=null;M.pt=0;if(slv){scene.remove(slv);slv=null}
  blA.array.fill(0);blA.needsUpdate=true;bln=0;M.reb=[];M.ally=[];M.civ=[];M.drops=[];bodies=[];host=old=gid=CRT=cam2=null;M.door=null;for(const t of TR){t.t=0;t.m.visible=false}for(const m of MKS)m.style.display='none';for(const e of [oB,pR,sB])e.classList.remove('on');M.obj='';prT=objT=subT=0;goalP=null;endK=0;carry.visible=false;G.gun.visible=true;document.body.classList.remove('msnc','msne')}
 function off(){clear();A.off();document.body.classList.remove('msn','msnh','msn1','msnc','msne');ui.remove();bl.remove();cd.remove();G.hemi.intensity=hem0;G.sun.intensity=sun0;hem0=0;clearInterval(wid);if(SD){SD.end();SD=null}if(M.lbl)M.lbl.textContent=M.lbl0;M.lost=0;cam.remove(carry);scene.remove(blM);for(const t of TR)scene.remove(t.m)}
 const light=()=>{G.hemi.intensity=hem0*(1-.27*mood)*(1-lamp);G.sun.intensity=sun0*(1-.35*mood)*(1-lamp)};
 const setMood=v=>{mood=v;light();const m=D;scene.fog.color.setHex(v?0xb9aea2:m.sky);[scene.fog.near,scene.fog.far]=v?[16,70]:m.fog||[18,75];scene.background.setHex(v?0xb9aea2:m.sky)};
 // ---- starting, from a checkpoint -------------------------------------------------------------------------------------------------------------------------------------------
 M.start=n=>{const c=CPS[n]||CPS[0],S=SAV.get().m1||{},t0=performance.now();n=CPS[n]?n:0;if(!hem0){hem0=G.hemi.intensity;sun0=G.sun.intensity;document.body.append(ui,bl,cd);cam.add(carry);for(const t of TR)scene.add(t.m);scene.add(blM);M.lbl=document.querySelector('#hud .tl .lbl');M.lbl0=M.lbl.textContent;M.lbl.textContent='Health';wid=setInterval(watch,200);if(AC())SD=C.sound(AC(),G.out())}
  clear();cd.style.display='none';M.lost=0;G.state('play');G.reset();G.cuWear(SUIT);G.armR.geometry=AS[0];G.armL.geometry=AS[1];document.body.classList.add('msn');M.cp=n;if(n===0){M.time=0;M.kills=0;M.photo=0;S.aid=null;S.bd=null}else{M.time=M.time||S.t||0;M.photo=S.ph}
  Object.assign(M,{hold:n===0,still:false,sp:n===0?.62:1,aim:1,atk:n>0?1:0,dropN:0,said:[]});mood=lamp=0;quiet=0;setMood(n>0?1:0);A.set(c.on);A.smoke(n>0);A.aid(n>0?1:0);if(n>0&&S.aid)A.aids.forEach((a,i)=>{if(S.aid[i])A.use(a)});
  M.rf=c.rf?1:0;L.cur=0;L.swapTo=0;L.ammo={pistol:12,rifle:0};L.res={rifle:0};if(M.rf){const am=Math.max(c.am,S.am||0);L.ammo.rifle=Math.min(30,am);L.res.rifle=Math.min(90,am-L.ammo.rifle);L.cur=L.swapTo=1}G.showModel();
  for(const [k,x,y,z,yw,v] of n>1&&S.bd||[]){const f=fig(k);f.put(x,y,z,yw);PO.dead(f,1,v);f.y=y+(f.dy||0);f.pose();f.dead=1;f.hp=0;f.dk=1;bodies.push({f,fy:y,v});bleed(f,y,v)}
  if(n>0)for(const h of HIDE)civ(...h.slice(0,5),'hide',h[5]);
  const [x,z,f,deg]=c.at;P.x=X(x);P.z=Z(z);P.y=f*5;P.yaw=yawOf(deg);P.pitch=0;P.vy=0;P.ground=true;P.y=G.floorL(P.x,P.z,f*5+.5,.3);cam.position.set(P.x,P.y+1.6,P.z);cam.rotation.set(0,P.yaw,0);D.cz=-9;M.pz=G.clZone(cam.position.x,cam.position.y,cam.position.z);black(0);if(n>0)save();cls();
  go(STAGES[n]());if(SD){SD.set('room',.5);SD.set('murmur',n?0:.5)}amb=n===4||n===5?1:n>0&&n<4?.5:0;watch();G.lock();M.ms=performance.now()-t0};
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
  for(let k=1;k>0;k-=.055){black(Math.max(0,k));yield}black(0);M.still=false;yield .5;yield*say('Gideon','Third floor. Since you\'re standing there.',3);
  // the crate changes hands
  g.crate=0;scene.remove(CRT);CRT=null;carry.visible=true;carry.position.y=-.5;hit('cloth');hit('soft');for(let i=0;i<14;i++){carry.position.y=-.5*(1-(i+1)/14);yield}M.carry=1;g.pz='lift';g.lf=0;
  objective('Take the crate to cold storage.');yield .8;const y0=P.yaw;go(walkTalk());go(partyTalk());markTo(...WAY[0]);let lk=0;prompt(T()?'Drag on the right to look around':'Move the mouse to look around',9);const y1=P.yaw;yield()=>(lk+=.02)>7||Math.abs(P.yaw-y1)>.5;const px=P.x,pz=P.z;prompt(T()?'Left thumb moves':'W A S D to move',8);
  let i=0;while(i<WAY.length){const w=WAY[i];markTo(...w);yield()=>{for(let j=WAY.length-1;j>=i;j--)if(at(WAY[j][0],WAY[j][1],j===WAY.length-1?1.6:3.4,WAY[j][2])){i=j;return true}return P.y>9&&i<6&&(i=5)<0};if(Math.hypot(P.x-px,P.z-pz)>4)prompt('');i++}M.lead=0;
  // set down on the table: the label can be read
  markTo();prompt('');M.carry=0;M.sp=1;carry.visible=false;CRT=crate();scene.add(CRT);CRT.position.set(X(28.6),10+tableH,Z(12.75));CRT.rotation.y=.25+Math.atan2(P.x-X(28.6),P.z-Z(12.75));hit('door',.5);yield 1.2;let gw=0;yield()=>g.pz==='label'||(gw+=M.dt)>14;if(g.pz!=='label'){g.box=0;setBox2();g.put(X(27.6),10,Z(11.6),yawOf(75));g.pz='label'}yield .4;
  yield*say('Crowe','Why\'s he need the type?');g.pz='talk';yield*say('Gideon','They send labels. I stick them on.');g.pz='sign';hit('paper',.6);yield 2.2;g.pz='talk';yield*say('Gideon','Truck\'s Thursday. They want an escort this time. You around?',4.2);yield*say('Crowe','Thursday\'s fine.');yield 1.1;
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
  go(doors());yield()=>P.y<4.4||!alive(a.concat(b))&&P.y<6&&at(39,24,5.5,1);
  // he ran past some of them: they come down after him, and the lobby waits until there is room for its own
  for(const e of a.concat(b))if(e.hp>0){wake(e);e.quit=1}yield()=>alive(a.concat(b))<=2;go(STAGES[3](1))},
 // 3: the lobby
 function*(fresh){if(fresh)check(3);markTo();const d=ally('dunn',47.6,30.1,0,250),p=ally('petrova',48.7,31.9,0,280);SF.gun(.3);const w=squad('lobby1',{run:1});for(const e of w){e.aw=1;e.lost=-6}objective('Clear the lobby.');yield()=>alive(w)<=3;yield 2.2;const w2=squad('lobby2',{run:1});for(const e of w2){e.aw=1;e.lost=-6}
  const wa=w.concat(w2);yield()=>alive(wa)<=2;yield 3.2;SF.crash();G.shake(.9);A.set([...CPS[3].on,'bay']);go(flicker(.8));yield 1.0;const w3=squad('bay',{run:1});for(const e of w3){e.aw=1;e.lost=-9}const all=wa.concat(w3);yield fightOver(all);yield 1.6;const lk=e=>{e.look=1};
  markTo(45,35,0);yield()=>P.y<1.5;yield*say('Petrova','They walked right past the pharmacy.');yield .5;SF.lift();G.shake(.18);yield 2.6;yield*say('Dunn','Wards.',1.3);d.goal=[X(12),Z(33),0];d.sp=4.4;yield*say('Petrova','Back stairs.',1.6);p.goal=[X(63),Z(4),1];p.sp=4.4;go(gone(d),gone(p));
  objective('Get back to cold storage.');yield .5;giveRifle();go(STAGES[4](1))},
 // 4: the same way back, alone
 function*(fresh){A.set(CPS[4].on);for(const c of M.civ)if(c.f.y>1&&Math.hypot(c.f.x-X(45.5),c.f.z-Z(2.3))<0){}M.cp=Math.max(M.cp,3);if(fresh)check(4);else objective('Get back to cold storage.');amb=1;ambT=4;route(39,23.8,1);yield()=>P.y>1.2&&at(39,31,8);const a=squad('back1',{range:12});route(39,23.8,1);yield()=>at(39,23,4,1);for(const e of a)wake(e);yield fightOver(a);
  yield 1;route(66,18,1);const b=squad('back2',{range:17});b[1].ear=9;yield()=>P.x>X(42)||!alive(b);yield()=>P.x>X(45.5)||!alive(b);wake(b[1]);yield fightOver(b);yield .8;amb=0;quiet=1;if(SD)SD.set('room',.2);
  // 7: the man at the foot of the stairs
  hostage();yield()=>Math.hypot(P.x-host.r.x,P.z-host.r.z)<17&&sees(host.r.x,host.r.y+1.5,host.r.z)&&P.y>3;markTo();yield .3;go(shouts());yield()=>host.shot;host.done=1;host.r.hp=0;snd('kmark');yield 2.4;quiet=0;yield()=>!host||host.m.up;A.set(CPS[5].on);check(5);go(STAGES[5](1))},
 // 5: up to the cold room
 function*(fresh){if(!fresh)objective('Get back to cold storage.');amb=1;ambT=6;if(SD)SD.set('room',.5);route(57,12,2);yield()=>P.y>8.6;const a=squad('back3',{range:14});route(16.5,20.4,2);yield()=>P.x<X(57.5)&&P.z>Z(14.6)||!alive(a);wake(a[0]);yield fightOver(a);yield 1.2;const b=squad('back4',{range:18});yield()=>P.x<X(48)||!alive(b);wake(b[1]);yield fightOver(b);amb=0;yield()=>at(16.5,20.6,3.2,2);go(STAGES[6](1))},
 // 6: the red room, the last one
 function*(fresh){if(fresh)check(6);markTo();amb=0;if(SD)SD.set('room',.3);oldMan();const w=squad('cold',{range:15});w.forEach((e,i)=>{e.yaw=yawOf([200,150,10,200][i]);e.smash=1;e.pk0=0;e.ear=30});route(16.5,16.6,2);yield()=>P.z<Z(18.2)||w.some(e=>e.aw);markTo();yield .7;for(const e of w)wake(e);yield fightOver(w);yield .8;
  yield()=>old.hp<=0||Math.hypot(P.x-old.x,P.z-old.z)<4&&P.y>9&&sees(old.x,old.y+.9,old.z,6);yield*ending()}];
 const tableH=.992;
 // the third floor's far end of the script: 1.2 s of guessing where the marker should lead
 const route=(x,z,f)=>markTo(x,z,f);
 const giveRifle=()=>{if(M.rf)return;M.rf=1;L.ammo.rifle=24;L.res.rifle=0;cls()};
 function*flicker(s){for(let t=0;t<s;t+=.07){lamp=Math.random()<.45?rnd(.55,.2):0;light();yield .07}lamp=0;light()}
 function*walkTalk(){yield()=>at(...DESK,9.6,0);const w=M.civ[0],c=M.civ[1];yield .2;hit('paper',.4);yield*say('Woman','I was one day late.',2.4);yield*say('Clerk','Then it\'s half water till the first.',3.2)}
 function*partyTalk(){for(;;){yield .5;const d=Math.hypot(P.x-X(45.5),P.z-Z(3));if(SD&&!M.atk)SD.set('murmur',.35+.65*cl(1-(d-4)/22,0,1)*(P.y<3?1:.2));if(M.atk)return}}
 // the ordinary day is swapped for the attack as soon as nobody is in sight of the player: those he can see run off first
 let swp=0;function swapScene(){if(!M.atk)return false;for(const c of M.civ.slice()){if(c.pose==='hide')continue;const s=vis(c.f)&&inView(c.f.x,c.f.y+1,c.f.z)&&sees(c.f.x,c.f.y+1.2,c.f.z);if(!s){free(c);M.civ.splice(M.civ.indexOf(c),1)}else if(!c.run)runOff(c,[X(57),Z(9),10])}
  if(M.civ.some(c=>c.pose!=='hide'))return false;if(P.y>9&&P.x<X(33.4)&&P.z<Z(18.4)){A.set(CPS[1].on);A.smoke(1);A.aid(2);for(const h of HIDE)civ(...h.slice(0,5),'hide',h[5]);return true}return false}
 // running for it: along the routes to a spot, gone once out of sight
 const runOff=(c,to,sp=4.6)=>{const f=c.f;f.T={r:.34};c.gT=0;c.run=(o,dt)=>{const s=step(f,sp,dt,to);PO.hurry(f);if(s<.2)PO.stand(f,o.t);o.gT+=dt;if(o.gT>.8&&(!vis(f)||!inView(f.x,f.y+1,f.z)&&near2(f,P)>5||Math.hypot(f.x-to[0],f.z-to[1])<.8&&!sees(f.x,f.y+1,f.z)||o.gT>25))o.gone=1}};
 function*gone(e){yield 1.2;let n=0;yield()=>!e.goal||!(vis(e)&&sees(e.x,e.y+1.2,e.z))||(n+=.016)>14;e.free();M.ally.splice(M.ally.indexOf(e),1)}
 // from the balcony: two hold a door of the lobby and wave the patients out. They only shoot if shot at
 function*doors(){yield()=>P.x<X(52)&&P.z>Z(18.5)&&P.y>4;if(M.cp>2)return;const w=squad('doors',{range:0,ear:0});w[0].yaw=yawOf(200);w[1].yaw=yawOf(320);const D2=M.door={shot:0,w};w.forEach((e,i)=>{e.wv=1});const Q=[['gown2',46,36.4],['wom3',44.2,36.9],['man1',42.0,36.2],['wom2',40.2,37.2]].map(([k,x,z])=>{const c=civ(k,x,z,0,90,'stand');c.f.T={r:.34};runOff(c,[X(64),Z(43.6),0],1.7);return c});
  let t=0;yield()=>(t+=.016)>9||D2.shot||w.some(e=>e.hp<58);if(D2.shot&&(w.some(e=>e.hp<58))){for(const e of w){e.wv=0;e.range=RB.see;wake(e)}for(const c of Q)if(!c.gone)runOff(c,[X(64),Z(43.6),0],4.6)}else for(const e of w){e.wv=0;e.aw=1;e.leave=[X(64),Z(43.8),0]}
  yield()=>w.every(e=>e.gone||e.hp<=0);M.door=null}
 // the hostage: his head leans out past hers, by .19 to .27 m, and never goes back behind it
 function hostage(){const r=person('hat',HOST.x,HOST.z,HOST.f,270),m=civ('med5',HOST.x-.3,HOST.z,HOST.f,270,'held');M.civ.pop();m.held=1;r.hold('pistol');r.hp=1;r.T={r:.38};host={r,m,t:0,side:1};poseHost(0);return host}
 function poseHost(dt){const h=host,r=h.r,m=h.m.f;h.t+=dt;if(!h.done){turn(r,Math.atan2(P.x-r.x,P.z-r.z),dt*2+(dt?0:9));m.yaw=r.yaw;const sx=Math.cos(r.yaw),sz=-Math.sin(r.yaw),fx=Math.sin(r.yaw),fz=Math.cos(r.yaw),t=h.t,k=.165+.036*Math.sin(t*.9)+.012*Math.sin(t*2.3),tr=Math.sin(t*23)*.004;
   PO.stand(m,t);m.x=r.x+fx*.27+tr;m.z=r.z+fz*.27;const q=m.r,B={body:1};q.back(-.10,0,.06);q.head(-.12,-.12,.10);q.arm('L',[.02,1.36,.17],[1,-.7,.2],[-.8,0,0],B);q.arm('R',[-.02,1.32,.18],[-1,-.7,.2],[-.8,0,0],B);m.sc=1;m.J.root.scale.setScalar(.95);
   PO.stand(r,t);const w=r.r,j=r.J.gun;w.hips(-.075-k*.25,-.02,0,[0,0,.05]);w.back(.04,.0,.20+k*.62);w.head(0,.10,-.12-tr*3);w.arm('L',[-.03,1.33+tr,.47],[1,-.2,.1],[-.2,0,0],B);w.arm('R',[-.40,1.62+tr,.17],[-1,-.5,-.2],[0,0,0],B);j.position.set(-.395,1.655+tr,.18);j.rotation.set(0,PI/2-.0,0);return}
  // after the shot: he drops; she goes to her knees, then runs
  h.dt=(h.dt||0)+dt;const k=Math.min(1,h.dt*1.9);r.pitch=0;PO.dead(r,k,0);if(!h.fy)h.fy=G.floorL(r.x,r.z,r.y,.3);r.y=h.fy+(r.dy||0);if(!h.gun){r.hold(null);const g=h.gun=new THREE.Mesh(F.thingG('pistol-open'),MAT);g.rotation.set(0,.7,PI/2);const sx=Math.cos(r.yaw),sz=-Math.sin(r.yaw);g.position.set(r.x-sx*1.0+Math.sin(r.yaw)*.35,h.fy+.025,r.z-sz*1.0+Math.cos(r.yaw)*.35);scene.add(g);bodies.push({f:r,fy:+h.fy.toFixed(2),v:0});bleed(r,h.fy,0);pop(2100,.10,.05,.45,'bandpass',4)}
  if(h.dt<1.75){const n=ss(.05,.55,h.dt),q=m.r;q.hips(0,-.50*n,0,[.1*n,0,0]);q.back(.35*n,0,0);q.head(.45*n,0,0);q.foot('L',[.12,.12,-.30*n],[.1,-.2,1],.9*n);q.foot('R',[-.12,.12,-.34*n],[-.1,-.2,1],.9*n);q.arm('L',[.16,.78-.2*n+.3*(1-n),.40],[1,.2,-.4],[-.7,0,0],{body:1});q.arm('R',[-.14,.78-.2*n+.3*(1-n),.42],[-1,.2,-.4],[-.7,0,0],{body:1});if(h.dt>1.6)h.m.up=0}
  else if(!h.m.run){h.m.up=1;m.J.root.scale.setScalar(1);const near=P.x<r.x-3;runOff(h.m,[X(8),Z(9.5),5],4.9)}else h.m.run(h.m,dt)}
 function*shouts(){yield*say('Rebel','Come closer and I\'ll shoot!',3);let t=0;yield()=>(t+=.0166)>10||!host||host.shot;if(host&&!host.shot)yield*say('Rebel','I\'ll do it! I will!',2.6)}
 // ---- the end --------------------------------------------------------------------------------------------------------------------------------------------------------------------
 function oldMan(){old=person('old',OLDP.x,OLDP.z,OLDP.f,OLDP.yaw);old.hp=1;old.st=0;old.arm=0;old.lookAt=0;PO.slump(old,0);old.pose();const g=new THREE.Mesh(F.thingG('rifle'),MAT);g.position.set(old.x+.62,old.y+.05,old.z+.45);g.rotation.set(0,.25,PI/2);scene.add(g);M.drops.push({m:g,x:0,z:0,y:-99});
  // his left sleeve, which he pulls back himself
  slv=new THREE.Mesh(F.S.geo(F.draw(b=>cloth(b,'P','P-',.27,.062,.050)),F.S.pal(0x8a8171,0x55504a,0x6d5a45,0),.004),MAT);slv.matrixAutoUpdate=false;slv.frustumCulled=false;scene.add(slv)}
 // o.arm 0-1: the forearm offered; o.pull 0-1: the sleeve drawn back to the elbow
 function poseOld(dt){const o=old,f=o;o.t+=dt;if(o.hp>0||!o.fallen&&!o.shotEarly){o.pitch=0;PO.slump(o,o.t);const B={body:1},a=o.arm,p=o.pull||0;if(o.lookAt){const y=Math.atan2(cam.position.x-o.x,cam.position.z-o.z)-o.yaw;o.J.hed.rotation.set(.16-.50*o.lookAt+.34*(o.dn||0),cl(Math.atan2(Math.sin(y),Math.cos(y)),-.8,.8)*o.lookAt,.02)}
   if(a>0){const e=ss(0,1,a);o.r.arm('L',[.26-.24*e,.16+.40*e,.30+.12*e],[1,-.8+.5*e,-.3+.5*e],[0,0,0],{body:1});if(p>0&&p<1){o.r.arm('R',[.06+.20*ss(0,1,p),.58-.02*p,.50-.04*p],[-1,-.5,.1],[-.6,0,-.3],B)}}}
  else{const k=o.fk=Math.min(1,(o.fk||0)+dt*2.6),e=k*k;PO.slump(o,0);o.r.back(.10+.50*e,0,.30*e);o.r.head(.16+.50*e,.2*e,.25*e);o.r.arm('L',[.26,.13,.30],[1,-.1,-.3],[0,0,0],{body:1})}
  o.pose();if(slv){slv.visible=vis(o);const p=ss(0,1,o.pull||0);slv.matrix.copy(o.J.faL.matrixWorld).multiply(new THREE.Matrix4().makeScale(1+.25*p,1-.74*p,1+.25*p));slv.matrixWorld.copy(slv.matrix)}}
 function*ending(){M.hold=M.still=true;G.setCrouchOff();G.dropInputs();document.body.classList.add('msne');cls();for(const m of MKS)m.style.display='none';const early=old.hp<=0;if(early)old.shotEarly=1;prompt('');oB.classList.remove('on');if(SD)SD.set('room',.15);
  // a place to stand in front of him, eased into; the eyes stay Crowe's
  const T2=[old.x+.20,old.z+2.05],p0=[P.x,P.z],c0=cam.rotation.clone(),q0=cam.quaternion.clone();cam2={p0,T2,q0,k:0,tx:old.x,ty:old.y+.86,tz:old.z,on:1};const G2=G.gun;endK=1;let t=0;const tick=function*(s){for(let u=0;u<s;){yield;u+=M.dt;t+=M.dt}};cam2.dur=1.5;M.gunLow=0;go((function*(){for(let k=0;k<1;k+=M.dt/.9){M.gunLow=ss(0,1,k);yield}M.gunLow=1})());
  if(!early){yield*tick(1.5);for(let k=0;k<1;k+=M.dt/.7){old.lookAt=ss(0,1,k);yield}yield*tick(.6);
   // his eyes go to the bare forearm
   bare.visible=true;for(let k=0;k<1;k+=M.dt/.8){bare.position.set(-.05,-.42*(1-ss(0,1,k)),0);old.dn=.45*ss(0,1,k);cam2.ty=old.y+.86-.06*k;yield}hit('cloth',.6);yield*tick(1.5);for(let k=0;k<1;k+=M.dt/.7){bare.position.y=-.42*ss(0,1,k);old.dn=.45*(1-ss(0,1,k));yield}bare.visible=false;
   for(let k=0;k<1;k+=M.dt/.9){old.arm=k;yield}hit('cloth',1);for(let k=0;k<1;k+=M.dt/1.1){old.pull=k;yield}old.pull=1;yield*tick(1.1)}
  else{yield*tick(1.2);old.fallen=1}
  // Dunn and Petrova: in from the door, on either side, and stop
  const sx=old.x,sz=old.z,d=person('dunn',OLDP.x-4.2,OLDP.z+3.4,2,0),p=person('petrova',OLDP.x+5.4,OLDP.z+2.6,2,0);d.x=sx-3.9;p.x=sx+4.6;d.z=sz+1.05;p.z=sz+1.15;M.ally.push(d,p);const gt=(e,x,z,dl)=>{let w=dl;e.act=(q,dt)=>{w-=dt;const l=Math.hypot(x-q.x,z-q.z);if(w<0&&l>.06){const s=Math.min(l,1.75*dt);q.x+=(x-q.x)/l*s;q.z+=(z-q.z)/l*s;q.d+=s;turn(q,Math.atan2(x-q.x,z-q.z),dt*4);PO.rifle(q,q.t,0,{walk:q.d});if((q.sf=(q.sf||0)+s)>.66){q.sf=0;hit('step',.5)}}else{turn(q,Math.atan2(sx-q.x,sz-.1-q.z),dt*2.4);PO.rifle(q,q.t,0);if(q.floor){q.fk=Math.min(1,(q.fk||0)+dt*1.6);q.J.hed.rotation.x+=.62*ss(0,1,q.fk);q.J.hed.rotation.y-=.25*q.fk}if(q.rel){q.rk=Math.min(1,(q.rk||0)+dt/2.2);if(q.rk<1)PO.rifle(q,q.t,0,{rl:Math.max(.01,q.rk)});q.J.hed.rotation.x+=.25}}}};
  gt(d,sx-1.75,sz+.40,0);gt(p,sx+1.95,sz+.42,.35);yield*tick(2.6);
  if(!early){// up, once, down
   L.cur=L.swapTo=0;G.showModel();G.gun.visible=true;M.gunLow=1;for(let k=0;k<1;k+=M.dt/.26){M.gunLow=1-ss(0,1,k);yield}M.gunLow=0;yield*tick(.10);snd('pistol');G.flash.visible=true;M.fl=.05;P.kick=1;old.hp=0;old.fallen=1;yield*tick(.32);for(let k=0;k<1;k+=M.dt/.4){M.gunLow=ss(0,1,k);yield}G.gun.visible=false}
  d.floor=1;yield .35;p.rel=1;snd('reload',.5);yield*tick(3);black(1);hush(1);yield .9;
  const o=SAV.get(),m=o.m1=o.m1||{};M.done=1;Object.assign(m,{done:1,over:1,seen:1,t:Math.round(M.time),best:Math.min(m.best||1e9,Math.round(M.time)),ph:M.photo?1:m.ph||0,cp:0,bd:null,aid:null});SAV.set(o);
  // ==== the closing scene of the next build goes here: play it now, then show the card ====
  G.state('paused');const s=Math.round(M.time);card('The Clinic',(s/60|0)+':'+String(s%60).padStart(2,'0'),[['Continue',()=>M.quit()]])}
 // ---- a step of the game --------------------------------------------------------------------------------------------------------------------------------------------------------
 M.clamp=(x0,z0)=>{if(host&&!host.done&&Math.abs(P.y-host.r.y)<2.2){const dx=P.x-host.r.x,dz=P.z-host.r.z,d=Math.hypot(dx,dz);if(d<HOST.r){const d0=Math.hypot(x0-host.r.x,z0-host.r.z);if(d<d0||d<HOST.r-.6){const k=Math.min(HOST.r,Math.max(d0,d)+.04);P.x=host.r.x+dx/d*k;P.z=host.r.z+dz/d*k;G.pushOutL(P,.5)}M.stop=1}}
  const o=(e,r)=>{if(Math.abs(e.y-P.y)>1.3)return;const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz);if(d<r&&d>1e-4){P.x=e.x+dx/d*r;P.z=e.z+dz/d*r}};for(const e of M.reb)if(e.hp>0)o(e,.62);if(!M.atk)for(const c of M.civ)if(c.pose!=='walk')o(c.f,.55);if(gid&&!/run|lead|lift|set|back/.test(gid.pz))o(gid,.6)};
 const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e0=new THREE.Vector3(0,1,0);
 M.cam=dt=>{M.pz=G.clZone(cam.position.x,cam.position.y,cam.position.z);if(!cam2)return;const c=cam2;c.k=Math.min(1,c.k+dt/c.dur);const k=ss(0,1,c.k),b=Math.sin(M.time*1.5)*.006;P.x=c.p0[0]+(c.T2[0]-c.p0[0])*k;P.z=c.p0[1]+(c.T2[1]-c.p0[1])*k;P.y=old.y;P.vy=0;cam.position.set(P.x,P.y+1.6-.16*k+b,P.z);v1.set(c.tx,c.ty,c.tz);m4.lookAt(cam.position,v1,e0);q4.setFromRotationMatrix(m4);cam.quaternion.copy(c.q0).slerp(q4,k)};
 M.gun=dt=>{if(M.carry){const s=Math.sin(P.walk),m=Math.min(1,(P.sp||0)/4);carry.position.x=Math.sin(P.walk*.5)*.012*m;carry.position.y=s*.012*m}if(M.hold&&!endK)G.gun.visible=false;if(endK&&M.gunLow!=null){G.gun.position.x=G.GX*(1-.62*(1-M.gunLow));G.gun.position.y=G.GY-.42*M.gunLow+.045*(1-M.gunLow);G.gun.rotation.x=-.55*M.gunLow+P.kick*.06;if(M.fl>0){M.fl-=dt;G.flash.visible=true}else G.flash.visible=false}};
 M.tick=dt=>{if(M.lost){G.state('paused');return}M.dt=dt;if(M.done&&G.state()!=='play')return;M.time+=dt;
  for(const t of tasks.slice()){let n=0;while(n++<20){if(typeof t.w==='function'){if(!t.w())break}else if(t.w>0){t.w-=dt;break}const r=t.i.next();if(M.lost||G.state()!=='play')return;if(r.done){tasks.splice(tasks.indexOf(t),1);break}t.w=r.value==null?1e-9:r.value;if(r.value==null)break}}
  if(subT>0&&(subT-=dt)<=0)sB.classList.remove('on');if(objT>0&&(objT-=dt)<=0)oB.classList.remove('on');if(prT>0&&(prT-=dt)<=0)pR.classList.remove('on');for(const t of TR)if(t.t>0&&(t.t-=dt)<=0)t.m.visible=false;
  // everyone: moved always, posed and drawn only where the player could see them
  for(const e of M.reb){if(e.flT>0&&(e.flT-=dt)<=0)e.flash(0);if(e.wv){e.t+=dt;PO.rifle(e,e.t,0);e.r.arm('L',[.34,1.52+.05*Math.sin(e.t*5),.30+.16*Math.sin(e.t*5)],[1,-.6,-.2],[-1,0,0],{body:1});e.pose();e.show(vis(e));continue}if(e.dead&&e.dk>=1){e.show(vis(e)&&near2(e,P)<FARB);continue}think(e,dt);if(M.lost)return;e.pose();e.show(vis(e))}
  for(const e of M.reb.slice())if(e.gone){e.free();M.reb.splice(M.reb.indexOf(e),1)}for(const b of bodies)if(!M.reb.includes(b.f)&&b.f!==(host&&host.r))b.f.show(vis(b.f)&&near2(b.f,P)<FARB);
  for(const c of M.civ.slice()){const f=c.f,v=vis(f)&&near2(f,P)<(M.atk?22:44);f.show(v);if(c.kid)c.kid.show(v);if(v||c.run||c.pose==='walk'){poseCiv(c,dt);f.pose()}if(c.gone){free(c);M.civ.splice(M.civ.indexOf(c),1)}else if(v&&c.pose==='hide'&&c.a===1&&(c.cr=(c.cr||rnd(4))-dt)<0){c.cr=rnd(5,2.5);if(near2(f,P)<9)SF.cry(1.2-near2(f,P)/9)}}
  for(const e of M.ally){allyT(e,dt);if(!M.ally.includes(e))continue;e.pose();e.show(vis(e))}
  if(gid){const g=gid;g.t+=dt;g.pitch=0;if(/lift|lead|set|back/.test(g.pz))leadG(g,dt);else if(g.pz==='label'){turn(g,yawOf(75),dt*2);PO.work(g,g.t,{h:1.08});if(near2(g,P)<4)g.J.hed.rotation.y+=.2}else if(g.pz==='sign'){PO.work(g,g.t*1.6,{h:1.08})}else if(g.pz==='talk'){face(g,dt);PO.talk(g,g.t)}else if(g.pz==='run'){const s=step(g,5.2,dt,[X(56.4),Z(10.5),10]);PO.hurry(g);g.rt=(g.rt||0)+dt;if(g.rt>1.2&&!(vis(g)&&sees(g.x,g.y+1.2,g.z))||g.rt>16){g.free();gid=null}}else{face(g,dt);PO.stand(g,g.t);if(g.crate){const B={body:1};g.r.arm('L',[.27,1.08,.30],[1,-.6,-.5],[-1.2,0,0],B);g.r.arm('R',[-.27,1.08,.30],[-1,-.6,-.5],[-1.2,0,0],B)}}if(gid){g.pose();g.show(vis(g));if(g.crate&&CRT){CRT.position.set(g.x+Math.sin(g.yaw)*.40,g.y+1.08,g.z+Math.cos(g.yaw)*.40);CRT.rotation.y=g.yaw}}}
  if(host){poseHost(dt);host.r.pose();host.r.show(vis(host.r)&&near2(host.r,P)<40);const f=host.m.f;f.pose();f.show(vis(f));if(host.m.gone&&host.done){f.free();const h=host;host=null;M.reb.push(Object.assign(h.r,{dead:1,hp:0,dk:1}));if(h.gun)M.drops.push({m:h.gun,x:0,z:0,y:-99})}}
  if(old){poseOld(dt);old.show(vis(old))}
  // things on the floor and on the walls
  for(const o of M.drops.slice()){o.m.visible=zoneBit(o.m.position.x,o.m.position.y,o.m.position.z)&&(o.kind||near2(o.m.position,P)<13);if(!o.kind||Math.abs(P.y-o.y)>1.2||Math.hypot(P.x-o.x,P.z-o.z)>1.25)continue;if(o.kind==='rifle'){if(!M.rf){giveRifle();L.swapTo=1;L.swapT=.45;snd('swap')}}else{if(!M.rf||L.res.rifle>=90)continue;L.res.rifle+=8;snd('tink')}scene.remove(o.m);M.drops.splice(M.drops.indexOf(o),1)}
  if(M.atk)for(const a of A.aids)if(!a.used&&P.hp<100&&Math.abs(P.y-a.y)<1.2&&Math.hypot(P.x-a.x,P.z-a.z)<1.35){A.use(a);P.hp=Math.min(100,P.hp+60);snd('reload',.6);(M.stats.aid=(M.stats.aid||0)+1)}
  A.tick(M.time);
  // a look at the photo from close by, for a second
  if(!M.atk&&!M.photo){v1.set(X(PHOTO[0])-cam.position.x,2.05-cam.position.y,Z(PHOTO[1])-cam.position.z);const d=v1.length();cam.getWorldDirection(v2);photoT=d<3.4&&P.x<X(PHOTO[0])&&v1.angleTo(v2)<.42?photoT+dt:0;if(photoT>1)M.photo=1}
  // far off: shots through the walls, a click on the radio
  if(amb&&!quiet&&(ambT-=dt)<=0){ambT=rnd(13,5)/amb;SF.muffle();if(amb===1&&!M.rad&&M.cp>=4&&Math.random()<.6){M.rad=1;go((function*(){yield 2;SF.radio()})())}}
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
 {const f=fig('cap');f.put(0,-40,0,0).pose();const o=new THREE.Mesh(labG,lab);scene.add(o);yield;try{G.renderer.compile(scene,cam)}catch(e){}scene.remove(o);f.free()}yield;
 cam.remove(carry);for(const t of TR)scene.remove(t.m);
 M.host=()=>host;M.oldM=()=>old;M.goal=()=>goalP;M.WAY=WAY;M.HIDE=HIDE;M.CPS=CPS;M.HOST=HOST;M.REBS=REB;M.save=save;M.bodies=()=>bodies;M.task=()=>tasks.length;M.gidF=()=>gid;M.los=los;M.sees=sees;M.RB=RB;return C.m1=M};
})();
