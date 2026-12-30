// Solo Op campaign, mission 1: the people of "The Clinic", drawn in the game's own light. Every person is one shape and one draw call: the parts of a cast.js body are joined once and
// moved by their joints (a bone each, no blending). LOOKS: every look by name. Rebels: farmers and miners who picked up guns last month, a rust handprint with one finger cut short on each.
// fig(look) gives a person: put(x,y,z,yaw), pose with P.* (POSES below), then pose(); hit(o,d) tells where a shot meets the head or the body.
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}};
C.folk=function*(G){const {THREE,cuB}=G,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M4=THREE.Matrix4,PI=Math.PI,I=new M4();
 const DK=C.dark(G),MO=new THREE.MeshBasicMaterial(),S={G,THREE,V,M:{obj:MO},geos:[],hex:h=>new THREE.Color(h),A:{},
  mesh:g=>new THREE.Mesh(g,MO),
  geo(L,pal,ow=.0055){const g=G.cuGeo(L,ow);G.cuPaint(g,pal);const ln=G.CUT.indexOf('ln'),I=[];g.userData.tg.forEach((t,i)=>{if(t!==ln)I.push(i)});if(I.length<g.userData.tg.length)g.userData.in=I;return g},
  pal(P,Q,T,W,o={}){const r={...G.CUN},mix=G.cuMix;for(const [k,v] of [['P',P],['Q',Q],['T',T],['V',W]]){const d=G.cuLum(v)<.2;r[k]=v;r[k+'-']=d?mix(v,0xffffff,.14):mix(v,0x0a0c11,.34);r[k+'+']=mix(v,0xffffff,d?.3:.24)}r.X=r.Z=0xe8e6dc;return Object.assign(r,o)},
  rnd:(s=1)=>()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
 const cast=S.A.cast=C.cast(S);yield;
 const {civilian,soldier,CAST,draw,moved,hand,cloth}=cast,HP=(S.P=C.props(S),C.people(S));yield;
 const JN=['root','pel','tor','hed','uaL','uaR','faL','faR','haL','haR','thL','thR','shL','shR','ftL','ftR','gun'];
 const P0=V(0,.98,0),TO=V(0,1.04,0),HD=V(0,1.575,-.01),AT={pel:P0,tor:TO,hed:HD};
 // the near end of a held thing, as a few points: for every 4 cm of it the corners of what is there
 const backOf=L=>{const B={},a=V(),c=V(),v=V(),put=v=>{if(v.z>.12)return;const k=Math.round(v.z/.04),b=B[k]=B[k]||[9,-9,9,-9];b[0]=Math.min(b[0],v.x);b[1]=Math.max(b[1],v.x);b[2]=Math.min(b[2],v.y);b[3]=Math.max(b[3],v.y)};
  for(const [g,m] of L){const p=g.attributes.position;for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);c.fromBufferAttribute(p,i%3===2?i-2:i+1);if(m){a.applyMatrix4(m);c.applyMatrix4(m)}const n=Math.max(1,Math.ceil(Math.abs(a.z-c.z)/.03));for(let k=0;k<n;k++)put(v.copy(a).lerp(c,k/n))}}return Object.entries(B).flatMap(([k,b])=>[[b[0],b[2]],[b[1],b[2]],[b[0],b[3]],[b[1],b[3]]].map(q=>[...q,k*.04]))};
 // the skin: every mesh under every joint, in that joint's own space. ex: more shapes [joint, shapes, palette] (pel, tor, hed: drawn on the standing body)
 const inv=m=>m.clone().invert();
 function join(r,ex=[]){const J=r.J,L=[],js=new Map(JN.map((n,i)=>[J[n],i]));J.root.updateMatrixWorld(true);
  J.root.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.color)return;let q=o,vis=o.visible;while(!js.has(q)){q=q.parent;if(!q)return;vis=vis&&q.visible}if(vis)L.push([o.geometry,inv(q.matrixWorld).multiply(o.matrixWorld),js.get(q)])});
  for(const [k,s,pal,ow] of ex)if(s.length){const g=S.geo(AT[k]?moved(s,new M4().makeTranslation(-AT[k].x,-AT[k].y,-AT[k].z)):s,pal||r.pal,ow||.004);L.push([g,I,JN.indexOf(k)])}
  let n=0;for(const [g] of L)n+=g.attributes.position.count;const A=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),X=new Float32Array(n),B=new Uint16Array(n*4),W=new Float32Array(n*4),v=V();let j=0;
  for(const [g,m,b] of L){const t=g.attributes,c=t.position.count;for(let i=0;i<c;i++,j++){v.fromBufferAttribute(t.position,i).applyMatrix4(m).toArray(A,j*3);v.fromBufferAttribute(t.normal,i).transformDirection(m).toArray(N,j*3);for(let q=0;q<3;q++)K[j*3+q]=t.color.array[i*3+q];X[j]=t.un?t.un.array[i]:0;B[j*4]=b;W[j*4]=1}g.dispose()}
  const g=new THREE.BufferGeometry();for(const [k,a,q] of [['position',A,3],['normal',N,3],['color',K,3],['un',X,1],['skinIndex',B,4],['skinWeight',W,4]])g.setAttribute(k,new THREE.BufferAttribute(a,q));g.boundingSphere=new THREE.Sphere(V(0,1,0),1.9);
  // what the arms must keep out of (cast.js, clear): this body's own parts, with what it wears over them
  const pt={...r.maps.parts};for(const [k,s] of ex)if(s.length&&AT[k]&&pt[k])pt[k]=pt[k].concat(moved(s,new M4().makeTranslation(-AT[k].x,-AT[k].y,-AT[k].z)));g.maps={parts:pt};g.gp=backOf(L.filter(l=>JN[l[2]]==='gun'));return g}
 // ---- things in hands. All point along +z, held where z is 0
 const RUST='OR',HPAL=o=>({...G.CUN,OR:0xa2431d,...o});
 const print=(b,s=1)=>{const p=(L)=>b.pg(RUST,0,L.map(([x,y])=>[x*s,y*s]));p([[-.034,-.05],[.030,-.05],[.036,-.012],[.034,.008],[-.034,.008],[-.038,-.02]]);for(const [x,h,w] of [[-.027,.052,.0135],[-.0085,.064,.0145],[.0105,.060,.0145],[.028,.018,.013]])p([[x-w/2,.010],[x+w/2,.010],[x+w/2,.010+h-.006],[x,.012+h],[x-w/2,.010+h-.006]]);p([[-.036,-.030],[-.036,-.006],[-.062,.022],[-.070,.012]]);p([[-.012,-.054],[-.004,-.054],[-.006,-.088],[-.010,-.088]]);p([[.014,-.054],[.020,-.054],[.018,-.074]])};
 const THINGS={
  pipe:b=>{b.co('M',[0,0,-.12],[0,0,.62],.019,.019,{n:7});b.co('N',[0,0,.56],[0,0,.64],.028,.028,{n:7});b.co('B',[0,0,-.10],[0,0,.06],.023,.023,{n:7,o:.4})},
  shovel:b=>{b.co('C',[0,0,-.35],[0,0,.62],.017,.016,{n:7});b.co('B-',[-.06,0,-.36],[.06,0,-.36],.015,.015,{n:6});b.bx('N',0,0,.76,.19,.020,.27,{t:[1,1]});b.bx('M',0,0,.905,.15,.014,.05,{o:.6})},
  rifle:b=>{b.bx('B',0,-.035,-.20,.042,.105,.30,{t:[.9,.9]});b.bx('B-',0,-.05,-.355,.046,.125,.022,{o:.6});b.bx('B',0,-.012,.02,.045,.062,.20);b.bx('B',0,-.010,.30,.042,.046,.44);b.bx('N',0,.024,.03,.034,.036,.20);b.co('N',[0,.022,.12],[0,.022,.80],.0125,.0105,{n:8});b.bx('S',0,.050,.0,.012,.022,.03,{o:.4});b.bx('S',0,.040,.78,.007,.022,.012,{o:.3});b.co('M',[.02,.022,-.03],[.062,.006,-.045],.007,.007,{n:6,o:.5});b.el('M',.066,.004,-.046,.013,.013,.013,{o:.5});b.bx('D',0,-.075,.015,.012,.010,.075,{o:.4});b.bx('W',0,-.012,.255,.050,.054,.03,{o:0})},
  pistol:(b,open)=>{b.bx('S',0,-.050,-.012,.030,.105,.044,{r:[.22,0,0]});b.bx('N',0,.005,.060,.030,.026,.165);b.bx('M',0,.028,open?.030:.060,.033,.028,.165);if(open){b.co('S',[0,.030,.10],[0,.030,.148],.008,.008,{n:7,o:.3});b.bx('K',0,.0425,.062,.018,.002,.048,{o:0})}b.bx('N',0,-.026,.052,.010,.006,.052,{o:.4})}};
 const thing=(k,...a)=>draw(b=>THINGS[k](b,...a));
 // ---- the rebels' odd pieces of armour and gear, on the standing body
 const X={
  goggles:(b,y=1.70,up)=>{const q=up?.075:0;b.tu('S',[[.099,y+.004+q],[.099,y+.026+q]],{n:12,sz:1.1,o:.3});for(const s of [1,-1]){b.co('N',[s*.036,y+.014+q,.080],[s*.038,y+.014+q,.123],.032,.029,{n:9});b.co('wB',[s*.038,y+.014+q,.122],[s*.038,y+.014+q,.126],.023,.023,{n:9,o:0})}},
  dust:b=>{b.bx('W',0,1.648,.088,.105,.075,.062,{t:[.8,.7]});b.co('N',[.03,1.645,.10],[.045,1.642,.138],.020,.020,{n:8});b.co('N',[-.03,1.645,.10],[-.045,1.642,.138],.020,.020,{n:8})},
  weld:b=>{b.bx('G-',0,1.700,.098,.190,.250,.060,{t:[.84,.6]});b.bx('G-',0,1.785,.02,.205,.055,.20,{t:[.9,.8]});b.bx('K',0,1.738,.133,.125,.045,.012,{o:.5});b.bx('H',0,1.768,.129,.12,.006,.012,{o:0});b.st('M',.05,1.63,.02,1.60,.133,.008,.004,{o:0})},
  hard:b=>{b.tu('H',[[.112,1.735],[.114,1.77],[.100,1.835],[.055,1.875],[0,1.882]],{n:12,sz:1.14});b.tu('H',[[.140,1.732],[.112,1.744]],{n:12,sz:1.12});b.co('N',[0,1.79,.115],[0,1.79,.150],.026,.028,{n:8});b.co('W',[0,1.79,.150],[0,1.79,.153],.021,.021,{n:8,o:0})},
  pad:(b,s=1)=>{b.at([s*.215,1.46,-.005],[0,0,-s*.42],()=>{b.bx('N-',0,0,0,.155,.045,.19,{t:[.8,.85]});b.bx('N',s*.055,-.065,0,.040,.125,.175,{t:[.8,.9]});b.rvs('M',[[s*.055,-.03],[s*.055,-.10]],.092,.007)})},
  plate:b=>{b.bx('N',0,1.255,.128,.255,.265,.030,{t:[.86,1]});b.bx('G-',.06,1.31,.147,.09,.07,.010,{o:.6});b.rvs('M',[[-.10,1.35],[.10,1.35],[-.112,1.16],[.112,1.16]],.146,.007);for(const s of [1,-1])b.st('B-',s*.085,1.375,s*.10,1.49,.118,.030,.012)},
  apron:b=>{b.bx('B',0,1.17,.122,.27,.34,.018,{t:[.8,1]});b.bx('B',0,.86,.128,.31,.30,.020,{t:[.95,1]});b.bx('B-',0,.90,.142,.12,.10,.010,{o:.6});b.st('B-',.09,1.33,.07,1.50,.122,.022,.010);b.st('B-',-.09,1.33,-.07,1.50,.122,.022,.010)},
  belt:b=>{b.bx('B-',0,1.012,0,.325,.040,.225);b.pouch('B',.12,.975,.115,.085,.09,.05);b.pouch('B',-.10,.975,.118,.07,.08,.045);b.co('M',[-.175,.99,.03],[-.180,.80,.05],.011,.011,{n:6})},
  suspend:b=>{for(const s of [1,-1])b.st('S',s*.085,1.02,s*.10,1.48,.121,.030,.010);b.bx('M',.093,1.27,.129,.03,.022,.008,{o:0});b.bx('M',-.093,1.27,.129,.03,.022,.008,{o:0})},
  bib:b=>{b.bx('Q',0,1.20,.118,.235,.28,.018,{t:[.86,1]});b.bx('Q-',0,1.245,.131,.13,.09,.008,{o:.5});for(const s of [1,-1])b.st('Q',s*.085,1.32,s*.095,1.49,.118,.034,.012)},
  roll:b=>{b.co('T-',[-.17,1.40,-.17],[.17,1.30,-.17],.062,.062,{n:9});b.st('B-',-.15,1.05,.14,1.47,.122,.030,.010)},
  beard:b=>{b.el('B',0,1.625,.052,.068,.062,.062,{d:1})}};
 const shin=b=>{b.bx('N',0,-.17,.066,.105,.24,.026,{t:[1.06,1]});b.bx('N-',0,-.02,.070,.11,.08,.040,{o:.7});b.st('B-',-.06,-.12,.06,-.12,.082,.018,.006,{o:0})},brace=b=>{b.co('N',[0,-.05,0],[0,-.20,0],.068,.058,{n:7});b.co('M',[0,-.10,0],[0,-.115,0],.069,.069,{n:7,o:0})};
 // [body, extras: joint -> pieces, the handprint: where (joint, spot, how it is turned, size)]
 const SK=[0xc98f63,0xa87149,0x8a5a3c,0xd8a27a,0x6f4630,0xb98a5e];
 const REB={
  cap:[{shirt:0xb79a68,legs:0x4e617c,scarf:0x7a5a3a,skin:SK[0],hair:0x4a3423,hat:'cap'},{tor:b=>X.suspend(b),shL:shin},['tor',[.06,1.16,.136],[0,0,.2],1.25]],
  miner:[{shirt:0x6b7078,legs:0x5d626a,skin:SK[1],hair:0x1d1713,roll:'R'},{hed:b=>{X.hard(b);X.goggles(b)},tor:b=>X.belt(b),faL:brace},['tor',[-.02,1.29,.134],[0,0,-.1],1.35]],
  hat:[{shirt:0x9c8a70,legs:0x6f5a41,scarf:0x8c3b22,skin:SK[0],hair:0x3a2a1c,hat:'wide',vest:'Q'},{hed:X.beard,tor:b=>X.pad(b,-1)},['tor',[.08,1.27,.140],[0,0,.15],1.15]],
  wrap:[{shirt:0xc2ab82,legs:0x7d6a50,scarf:0xc9a368,skin:SK[4],hat:'wrap',thin:1},{hed:b=>X.goggles(b),tor:b=>X.roll(b)},['tor',[-.05,1.17,.130],[0,0,-.25],1.2]],
  weld:[{shirt:0x5c6b7d,legs:0x55626f,skin:SK[3],hair:0x2b1f16,wide:1},{hed:X.weld,tor:X.apron},['hed',[0,1.660,.1345],[0,0,.1],.72]],
  poncho:[{shirt:0x8d7a5a,legs:0x4b4a48,scarf:0x8f7350,skin:SK[2],hair:0x15100c,shawl:1,thin:1},{hed:b=>{X.dust(b);X.goggles(b,1.70,1)},shR:shin},['tor',[0,1.36,.205],[-.12,0,.1],1.5]],
  plate:[{shirt:0x7b4b34,legs:0x5a6a80,scarf:0x3f3a36,skin:SK[5],hair:0x5a3b22,long:1},{tor:X.plate},['tor',[-.045,1.235,.146],[0,0,-.12],1.3]],
  bib:[{shirt:0xc7b48e,legs:0x47587a,scarf:0xb0522b,skin:SK[3],hair:0x8a5b30,hat:'cap',roll:'L',wide:1},{hed:X.beard,tor:b=>{X.bib(b);X.pad(b,1)}},['tor',[0,1.10,.130],[0,0,0],1.3]],
  hood:[{shirt:0x64594a,legs:0x3f4650,scarf:0x59503f,skin:SK[1],hat:'hood',coat:1},{hed:X.dust,faR:brace},['tor',[.07,1.22,.128],[0,0,.3],1.25]],
  jacket:[{shirt:0x86603a,legs:0x3d4a5c,scarf:0xa89a7c,skin:SK[4],hair:0x120d0a,vest:'P'},{hed:b=>{b.tu('T',[[.093,1.745],[.096,1.775]],{n:12,sz:1.1})},tor:b=>X.belt(b),shL:shin},['tor',[0,1.33,.142],[0,0,-.18],1.3]]};
 const OLD=[{shirt:0x8a8171,legs:0x55504a,scarf:0x6d5a45,skin:0xb98a66,hair:0xb9b4aa,thin:1,coat:1,roll:'L',fine:1},{hed:b=>{b.el('B',0,1.628,.054,.066,.058,.060,{d:1})},tor:b=>X.pad(b,-1)},['tor',[.07,1.20,.126],[0,0,.2],1.2]];
 const scars=b=>{const c=['wA','C','wA'];for(let i=0;i<34;i++){const y=-.028-.0061*i,a=(i*.618%1-.5)*2.3,r=.0378-.0002*i;b.at([Math.sin(a)*r,y,Math.cos(a)*r],[0,a,0],()=>{b.q(c[i%3],0,0,.0012,.0165,.0105,i);if(i%2===0)b.q('J',0,0,.0018,.0075,.0065,0)})}};
 const print1=([k,p,r,s])=>[k,draw(b=>b.at(p,r,()=>print(b,s))),HPAL(),.002];
 // plain faces: eyes, brows, a mouth and a shaded cheek, flat on the head (none under a mask). o.fr: brows drawn up
 const face=(o,mask)=>b=>{const Y=1.70;for(const s of [1,-1]){b.at([s*.034,Y+.012,.103],[-.06,s*.32,0],()=>{b.q('W',0,0,.004,.026,.013);b.q('K',-s*.001,-.0005,.0050,.011,.013)});b.at([s*.036,Y+.037,.101],[-.1,s*.32,0],()=>b.q('B',0,0,.006,.034,.0075,s*(o.fr?-.30:.10)))}if(!mask)b.q('C',0,Y-.062,.1005,.036,.006)};
 const rebel=([o,ex,pr],more=[])=>{const r=civilian(o);if(!ex.hed||ex.hed===X.beard||o.fine)more=[...more,['hed',draw(face({},1)),{...G.CUN,B:G.cuMix(r.pal.B,0,.3)},.001]];return join(r,[...Object.entries(ex).map(([k,f])=>[k,draw(b=>f(b)),{...r.pal,Q:r.pal.Q}]),print1(pr),...more])};
 // the badge of the hospital's people: a small red drop on a white coat
 const drop=b=>b.at([.085,1.33,.132],[0,0,0],()=>b.pg('OR',0,[[0,.030],[.012,.008],[.013,-.004],[.007,-.013],[-.007,-.013],[-.013,-.004],[-.012,.008]]));
 const coat=o=>({shirt:0xeeece4,legs:0x4b535c,coat:1,fine:0,...o});
 const CIV={
  med1:[coat({skin:SK[2],hair:0x18110d,bun:1}),1],med2:[coat({skin:SK[3],hair:0x7a4f2c}),1],med3:[coat({skin:SK[4],hair:0x100c0a,hat:'cap',scarf:0x2f8a86}),1],med4:[coat({skin:SK[0],hair:0xa3a099,thin:1}),1],med5:[coat({skin:SK[5],hair:0x3a2416,long:1}),1],
  clerk:[{shirt:0x2f7f7c,legs:0x3d434c,skin:SK[0],hair:0x3b2718,vest:'W'}],
  late:[{shirt:0x9b8f7c,legs:0x5a4c40,scarf:0x8f4c3a,skin:SK[1],hair:0x261a12,shawl:1,thin:1,long:1}],
  man1:[{shirt:0x77806c,legs:0x54483c,skin:SK[2],hair:0x15100c}],man2:[{shirt:0xa88462,legs:0x46525f,scarf:0x5e5140,skin:SK[3],hair:0x8b8780,hat:'cap'}],man3:[{shirt:0x6a7a8c,legs:0x4f463d,skin:SK[4],hair:0x120e0b,vest:'Q',thin:1}],
  wom1:[{shirt:0xb06a4e,legs:0x4c5563,skin:SK[5],hair:0x1c130d,bun:1}],wom2:[{shirt:0x7f8f9f,legs:0x6b5a4a,scarf:0xc2a878,skin:SK[0],hair:0x5b3a20,hat:'wrap',thin:1}],wom3:[{shirt:0xcbbfa6,legs:0x4a4440,skin:SK[1],hair:0xb5b0a6,bun:1,shawl:1,scarf:0x6d7f86}],
  gown1:[{shirt:0xbcd3d6,legs:0xbcd3d6,skin:SK[3],hair:0x3a281b,thin:1}],gown2:[{shirt:0xbcd3d6,legs:0xaec6ca,skin:SK[2],hair:0x9d988f,thin:1}],
  child:[{shirt:0xd0923f,legs:0x4b5a70,skin:SK[1],hair:0x1c130d}]};
 // a rifle as the game holds it, turned to point along +z
 function gunGeo(k){const g=G.GM[k];g.updateMatrixWorld(true);const i=inv(g.matrixWorld),t=new M4().makeRotationY(PI),L=[],vis=g.visible;
  g.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position||!o.material.color)return;const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),n=q.attributes.position.count,c=o.material.color,K=new Float32Array(n*3);for(let j=0;j<n;j++){K[j*3]=c.r*.9;K[j*3+1]=c.g*.9;K[j*3+2]=c.b*.9}q.setAttribute('color',new THREE.BufferAttribute(K,3));L.push([q,t.clone().multiply(i).multiply(o.matrixWorld)])});g.visible=vis;return L}
 const LOOKS={},MAT=[0,0x6a2a1c].map(h=>{const m=new THREE.MeshLambertMaterial({vertexColors:true,skinning:true,emissive:h});return DK.patch(m,G.emSh,'s')});
 // what each look is made of, made when first asked for (or ahead of time, one at a time)
 const MK={old:()=>rebel(OLD,[['faL',draw(scars),{...G.CUN,wA:0x7a3b2c,C:0x8f4f3a,J:0x5e1c16},.0015],['gun',thing('rifle'),G.CUN]])};
 for(const k in REB)MK[k]=()=>rebel(REB[k]);
 for(const k in CIV)MK[k]=()=>{const [o,m]=CIV[k],r=civilian(o);return join(r,[['hed',draw(face({fr:1})),{...G.CUN,B:G.cuMix(r.pal.B,0,.3),C:G.cuMix(o.skin,0x2a0d08,.45)},.001],...(m?[['tor',draw(drop),{...G.CUN,OR:0xb3202c}]]:[])])};
 MK.gideon=()=>join(HP.gideon());
 for(const [k,w] of [['dunn','scatter'],['petrova','longshot']])MK[k]=()=>{const r=soldier(CAST[k]),gj=new THREE.Group();r.J.root.add(gj);r.J.gun=gj;for(const [q,m] of gunGeo(w)){const h=new THREE.Mesh(q,MO);h.matrixAutoUpdate=false;h.matrix.copy(m);gj.add(h)}return join(r)};
 const look=k=>LOOKS[k]||(LOOKS[k]=MK[k]());
 // the worn rifle the first one drops is the player's own Assault Rifle: its pieces in one shape
 function flatGun(k){const Q=gunGeo(k),n=Q.reduce((a,[g])=>a+g.attributes.position.count,0),A=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),v=V();let j=0;for(const [g,m] of Q){const t=g.attributes;for(let i=0;i<t.position.count;i++,j++){v.fromBufferAttribute(t.position,i).applyMatrix4(m).toArray(A,j*3);v.fromBufferAttribute(t.normal,i).transformDirection(m).toArray(N,j*3);for(let c=0;c<3;c++)K[j*3+c]=t.color.array[i*3+c]*(c===2?.8:1.05)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(A,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(K,3));return g}
 const TG={};const thingG=k=>TG[k]||(TG[k]=(()=>{if(k==='arif'){const g=flatGun('rifle');g.computeBoundingSphere();return g}const g=S.geo(thing(k.split('-')[0],k.endsWith('-open')),G.CUN,.004);g.computeBoundingSphere();return g})());const thingB=k=>TB[k]||(TB[k]=backOf([[thingG(k)]])),TB={};
 // ---- a person
 const MG=DK.em,v1=V(),v2=V(),v3=V(),q1=new THREE.Quaternion();
 function fig(k,o={}){const g=look(k),r=cast.rig({},null,{maps:g.maps}),J=r.J,gj=J.gun=new THREE.Group();r.fast=1;J.root.add(gj);J.root.rotation.order='YXZ';const m=new THREE.SkinnedMesh(g,MAT[0]);
  m.bind(new THREE.Skeleton(JN.map(n=>J[n]),JN.map(()=>I)),I);
  const f={gp:g.gp,k,r,J,m,x:0,y:0,z:0,yaw:0,pitch:0,sc:o.sc||1,d:0,t:Math.random()*20,arm:null};m.fig=f;if(o.sc)J.root.scale.setScalar(o.sc);
  // what it holds is a small shape of its own; let go (drop), it stays on the floor
  f.hold=w=>{if(f.w){gj.remove(f.w);f.w=null}if(w){f.gp=thingB(w);f.w=new THREE.Mesh(thingG(w),MG);f.wk=w;gj.add(f.w);G.scene.add(f.wm=f.wm||new THREE.Mesh(thingG(w),MG));f.wm.geometry=thingG(w);f.wm.matrixAutoUpdate=false}else if(f.wm){G.scene.remove(f.wm);f.wm=null}return f};
  f.put=(x,y,z,yaw)=>{f.x=x;f.y=y;f.z=z;if(yaw!=null)f.yaw=yaw;return f};
  f.pose=()=>{const R=J.root;R.position.set(f.x,f.y,f.z);R.rotation.set(f.pitch,f.yaw,f.roll||0);R.updateMatrixWorld(true);m.position.copy(R.position);m.updateMatrixWorld(true);if(f.wm&&f.w)f.wm.matrixWorld.copy(f.w.matrixWorld),f.wm.matrix.copy(f.w.matrixWorld);return f};
  f.show=v=>{m.visible=v;if(f.wm)f.wm.visible=v};
  f.flash=v=>{m.material=MAT[v?1:0]};
  f.head=(out=V())=>out.set(0,.115,.012).applyMatrix4(J.hed.matrixWorld);
  // where a ray meets the person: 'h' the head, 'b' the rest; null: nowhere. pad: a little extra room
  f.hit=(o,d,pad=0)=>{const s=f.sc;f.head(v1);let t=sph(o,d,v1,(.135+pad)*s),w='h';if(t==null)t=1e9;const cap=(a,b,ra)=>{v2.setFromMatrixPosition(J[a].matrixWorld);v3.setFromMatrixPosition(J[b].matrixWorld);const q=capR(o,d,v2,v3,(ra+pad)*s);if(q!=null&&q<t-.02){t=q;w='b'}};
   cap('pel','hed',.185);cap('pel','ftL',.12);cap('pel','ftR',.12);cap('uaL','haL',.075);cap('uaR','haR',.075);return t<1e8?{t,w}:null};
  f.free=()=>{G.scene.remove(m);f.hold(null);m.skeleton.dispose&&m.skeleton.dispose()};
  G.scene.add(m);r.stand();gj.position.set(0,-9,0);return f}
 function sph(o,d,c,r){const x=o.x-c.x,y=o.y-c.y,z=o.z-c.z,b=x*d.x+y*d.y+z*d.z,q=b*b-(x*x+y*y+z*z-r*r);if(q<0)return null;const t=-b-Math.sqrt(q);return t>0?t:null}
 // a ray against a rounded rod: the nearest points of the two lines, near enough
 const u1=V(),u2=V(),u3=V();
 function capR(o,d,a,b,r){u1.subVectors(b,a);u2.subVectors(o,a);const A=u1.dot(u1),B=u1.dot(d),D=u2.dot(d),E=u1.dot(u2),n=A-B*B;let s=n>1e-6?(E-B*D)/n:0;s=Math.max(0,Math.min(1,s));u3.copy(a).addScaledVector(u1,s);return sph(o,d,u3,r)}
 // ---- poses. t: seconds, for the small movements. Each sets the whole body
 const L3=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
 const legs=(r,z=0,w=.12,f=.12)=>{r.foot('L',[w,.12,z],[f,0,1],0,.12);r.foot('R',[-w,.12,-z],[-f,0,1],0,-.12)};
 // what is held stays out of the one who holds it: moved off along d (the body's way ahead, or the thing's own length) no farther than it has to be. Returns how far
 const off=(f,d,mx)=>{const j=f.J.gun;let n=0;if(f.gp&&f.ow>.002){const w=f.ow;for(const q of [.95,1]){j.position.addScaledVector(d,w*q);if(f.r.heldIn(f.gp,j)<=.0055)return f.ow=w*q;j.position.addScaledVector(d,-w*q)}}if(f.gp)for(let i=0;i<18;i++){const p=f.r.heldIn(f.gp,j);if(p<=.004)break;const s=Math.min(mx-n,p*.8+.004);if(s<=0)break;n+=s;j.position.addScaledVector(d,s)}return f.ow=n},zz=V();
 const P={
  stand(f,t){const r=f.r,s=Math.sin(t*1.7)*.006;r.hips(.012,s-.006,0,[0,0,.015]);r.back(.02+s,0,0);r.head(.03,0,0);legs(r);for(const [k,q] of [['L',1],['R',-1]])r.arm(k,[q*.42,.93+s,.05],[q*.5,-.2,-1])},
  // on a chair or a bed's edge: h the seat's height
  sit(f,t,h=.45,o={}){const r=f.r,s=Math.sin(t*1.4)*.006;r.hips(0,h+.10-.98,-.05,[-.05,0,0]);r.back(.12+s+(o.lean||0),0,0);r.head(.12+(o.nod||0),0,0);for(const [k,q] of [['L',1],['R',-1]]){r.foot(k,[q*.13,.12,.40],[q*.12,.4,1],0,q*.12);r.arm(k,o.lap?[q*.085,h+.20,.27]:[q*.15,h+.18,.34],[q*.6,-.3,-.7],[0,0,0],{body:1})}},
  lie(f,t){const r=f.r,s=Math.sin(t*1.3)*.008;f.pitch=-PI/2;r.hips(0,0,0,[0,0,0]);r.back(-.04+s,0,0);r.head(.22,0,0);legs(r,0,.10,.05);for(const [k,q] of [['L',1],['R',-1]])r.arm(k,[q*.145,1.12,.17],[q*1,-.2,-.2],[0,0,0],{body:1})},
  // hands busy at a counter or over a bed
  work(f,t,o={}){const r=f.r,a=Math.sin(t*2.1),c=Math.sin(t*3.3+1),h=o.h||1.12;r.hips(0,-.01,0,[.05,0,0]);r.back(.14,.05*a,0);r.head(.34+.05*c,.08*a,0);legs(r);r.arm('L',[.17+.03*a,h+.02*c,.36],[1,-.5,-.6],[.5,0,0],{body:1});r.arm('R',[-.15+.04*c,h+.03*a,.36],[-1,-.5,-.6],[.5,0,0],{body:1})},
  arms(f,t){P.stand(f,t);const r=f.r;r.arm('L',[-.035,1.25,.205],[1,-.4,-.4],[0,0,0],{body:1});r.arm('R',[.035,1.095,.265],[-1,-.4,-.4],[0,0,0],{body:1})},
  talk(f,t){P.stand(f,t);const r=f.r,a=Math.sin(t*2.3)*Math.sin(t*.7);r.arm('R',[-.20,1.12+.09*Math.max(0,a),.30],[-1,-.6,-.4],[-.4,0,0],{body:1});r.head(.03+.03*a,.10*a,0)},
  walk(f,t,sp=1.3){f.r.walk(f.d,{step:.62,arms:.8})},
  hurry(f,t){f.r.walk(f.d,{step:.86,arms:1.5,lean:.14})},
  // hiding: v 0 arms over the head, 1 crying into the hands, 2 one hand held up, 3 holding a child, 4 waving on, 5 curled on the side
  hide(f,t,v=0){const r=f.r,sh=Math.sin(t*9)*.006*(v===1?1.7:1);f.roll=v===5?PI/2:0;r.hips(sh,.12-.98,-.06,[-.12,0,0]);r.back(v===0?.62:v===1?.46:.22,0,0);r.head(v===0?.55:v===1?.42+sh*3:.0,0,0);for(const [k,q] of [['L',1],['R',-1]])r.foot(k,[q*.12,.12,.40],[q*.18,1,.5],0,q*.1);
   const B={body:1};if(v===0||v===5){r.arm('L',[.10,.72+sh,.40],[1,.1,.3],[-.9,0,-.6],B);r.arm('R',[-.10,.72-sh,.40],[-1,.1,.3],[-.9,0,.6],B)}
   else if(v===1){r.arm('L',[.085,.63+sh,.42],[1,-.5,.2],[-.5,0,0],B);r.arm('R',[-.085,.63+sh,.42],[-1,-.5,.2],[-.5,0,0],B)}
   else if(v===3){r.arm('L',[-.06,.60,.45],[1,.2,.1],[0,0,0],B);r.arm('R',[.04,.70,.45],[-1,.2,.1],[0,0,0],B);r.head(.25,-.25,0)}
   else{const w=v===4?Math.sin(t*6)*.10:sh;r.arm('L',[.16,.36,.36],[1,-.3,-.2],[0,0,0],B);r.arm('R',[-.24+w,.92,.42],[-1,-.5,-.2],[v===4?-.6:-1.5,0,0],B)}},
  // a rifle held low across the body, up at the shoulder (k 0-1), or worked at the bolt (rl 0-1)
  rifle(f,t,k=0,o={}){const r=f.r,s=Math.sin(t*2)*.005;if(o.walk!=null)r.walk(o.walk,{step:o.run?.82:.6,arms:0,lean:o.run?.16:.05});else{r.hips(0,-.03-(o.low||0),0,[0,0,0]);legs(r,.10,.14,.2)}
   const j=r.J.gun,kk=k*k*(3-2*k),rl=o.rl||0,dn=(o.low||0);r.back((o.walk!=null&&o.run?.18:.06)+.04*kk,-.42*kk-.12,0);r.head(.05-.03*kk,.36*kk+.12,-.10*kk);
   j.position.set(L3(-.10,-.115,kk),L3(1.13,1.475,kk)+s-dn-(rl?.12:0),L3(.24,.27,kk));j.rotation.set(L3(.42,0,kk)+(rl?-.35:0),L3(.72,.0,kk),0);
   j.updateMatrix();const sh=off(f,zz.set(-.5*kk,0,1).normalize(),.40),lg=Math.max(0,sh-.03)*.4;
   const q=j.rotation,at=(x,y,z)=>v1.set(x,y,z).applyEuler(q).add(j.position).clone(),B={body:1};const w=rl?Math.sin(rl*PI*4)*.05:0;r.arm('R',at(-.005,-.075-(rl?-.10:0),-.105+w),[-1,-.7,-.2],[-1.1,0,0],B);r.arm('L',at(.02,-.10,.215-lg),[.8,-1,.1],[-.6,0,0],B)},
  // something heavy in one hand: carried, swung back (k 0-.5) and down (.5-1)
  club(f,t,k=0,o={}){const r=f.r,j=r.J.gun,B={body:1};if(o.walk!=null)r.walk(o.walk,{step:o.run?.88:.6,arms:0,lean:o.run?.2:.05});else{r.hips(0,-.03,0,[0,0,0]);legs(r,.12,.14,.2)}
   const up=ss(0,.5,k)*(1-ss(.5,.72,k)),dn=ss(.5,.72,k)*(1-ss(.85,1,k)),H=[L3(L3(-.27,-.30,up),-.02,dn),L3(L3(1.22,1.74,up),1.02,dn),L3(L3(.20,-.02,up),.46,dn)];r.back(.10-.18*up+.42*dn,.35*up-.45*dn,0);r.head(.02,-.2*up+.3*dn,0);
   r.arm('R',H,[-1,-.2,-.5],[-.5,0,0],B);j.position.set(H[0]+.01,H[1]+.03,H[2]+.055);j.rotation.set(L3(L3(-1.0,-2.0,up),.55,dn),L3(0,.3,up),0);off(f,zz.set(0,0,1).applyQuaternion(j.quaternion),.34);r.arm('L',o.walk!=null?[.30,1.16,.18+.10*Math.sin((o.walk||0)*3.6)]:[.26,1.18,.26],[1,-.6,-.6],[-.3,0,0],B)},
  // a rifleman who backs away, the gun coming up (k): d how far he has gone; and one who shuffles to the side, his face to you
  backoff(f,t,k=0,d=0){P.rifle(f,t,k,{walk:1.2-(d%1.2)})},
  aside(f,t,k=0,d=0){P.rifle(f,t,k);const r=f.r,a=d/.55*2*PI,s=Math.sin(a),c=Math.cos(a);r.hips(0,-.05,0,[0,0,.03*s]);r.foot('L',[.17+.09*s,.12+.05*Math.max(0,c),.10],[.2,0,1],0,.12);r.foot('R',[-.17+.09*s,.12+.05*Math.max(0,-c),-.10],[-.2,0,1],0,-.12)},
  // the rifle swung with both hands, like a club: back over the shoulder (k 0-.5), down and across (.5-.72)
  butt(f,t,k=0){const r=f.r,j=r.J.gun,B={body:1},up=ss(0,.42,k)*(1-ss(.52,.70,k)),dn=ss(.52,.70,k)*(1-ss(.86,1,k)),M3=(a,u,d)=>L3(L3(a,u,up),d,dn);r.hips(0,-.03-.05*dn,0,[0,0,0]);legs(r,.12,.14,.2);r.back(.06-.16*up+.34*dn,-.12-.22*up+.10*dn,0);r.head(.05-.1*up+.05*dn,.12+.2*up-.1*dn,0);
   j.position.set(M3(-.10,-.27,-.02),M3(1.13,1.36,1.10),M3(.24,.20,.50));j.rotation.set(M3(.42,-1.55,.30),M3(.72,.12,.55),0);j.updateMatrix();off(f,zz.set(-.35*up,0,1).normalize(),.40);const q=j.rotation,at=(x,y,z)=>v1.set(x,y,z).applyEuler(q).add(j.position).clone();r.arm('R',at(-.005,-.075,-.105),[-1,-.7,-.2],[-1.1,0,0],B);r.arm('L',at(.02,-.10,.19),[.8,-1,.1],[-.6,0,0],B)},
  // hands thrown up over the face, down behind something
  panic(f,t){const r=f.r,s=Math.sin(t*14)*.008,B={body:1};r.hips(s,-.44,-.05,[.1,0,0]);r.back(.5,0,0);r.head(.4,0,0);r.foot('L',[.15,.12,.18],[.2,.3,1]);r.foot('R',[-.13,.12,-.22],[-.2,.1,1],.5);r.arm('L',[.09,1.16,.37],[1,.2,.2],[-.8,0,-.5],B);r.arm('R',[-.18,.80,.37],[-1,0,0],[-.6,0,0],B);r.J.gun.position.set(-.14,.72,.28);r.J.gun.rotation.set(.5,1.0,0)},
  // up from behind something with both hands raised: k 0 crouched, 1 on his feet
  yield(f,t,k=1){const r=f.r,s=Math.sin(t*11)*.006,B={body:1},q=1-k;r.hips(s,-.02-.44*q,-.05*q,[.1*q,0,0]);r.back(.02+.40*q,0,0);r.head(-.02+.25*q,0,0);r.foot('L',[.14,.12,.04+.14*q],[.15,.2*q,1]);r.foot('R',[-.14,.12,-.03-.19*q],[-.15,.1*q,1],.5*q);r.arm('L',[.40+s,L3(1.20,1.74,k),.24],[1,-.5,-.2],[-1.0,0,0],B);r.arm('R',[-.40+s,L3(1.20,1.74,k),.24],[-1,-.5,-.2],[-1.0,0,0],B)},
  // sat on a chair with his back to you, both hands busy in a cabinet; u 0-1: he gets up
  rummage(f,t,u=0){const r=f.r,a=Math.sin(t*2.6),c=Math.sin(t*3.7+1),B={body:1},q=1-ss(0,1,u);r.hips(0,(.46+.10-.98)*q-.02,-.05*q,[-.05*q,0,0]);r.back(.12+.16*Math.sin(Math.min(1,u)*PI)+.10*q,.05*a*q,0);r.head(.16*q+.06*c*q,.10*a*q,0);for(const [k,w] of [['L',1],['R',-1]])r.foot(k,[w*.13,.12,.38*q+w*.05*(1-q)],[w*.12,.4*q,1],0,w*.12);r.arm('L',[.19+.05*a*q,L3(1.02,1.16+.06*c,q),.22+.24*q],[1,-.6,-.4],[-.3,0,0],B);r.arm('R',[-.18+.05*c*q,L3(1.02,1.08+.07*a,q),.22+.24*q],[-1,-.6,-.4],[-.3,0,0],B)},
  // falling and lying dead: k 0-1; v: 0 on the back, 1 on the face, 2 the back, one knee up, 3 slumped to the side
  dead(f,k,v=0){const r=f.r,e=k<1?k*k:1,B={body:1},fw=v===1;f.pitch=(fw?1:-1)*(PI/2-.02)*e;f.dy=(fw?.13:.115)*e;const kn=Math.sin(Math.min(1,k)*PI)*.5;r.hips(0,-.22*kn,0,[0,0,v===3?.18*e:0]);r.back(-.05*e,(v===3?.35:.12)*e,(v===2?.10:-.06)*e);r.head(fw?-.2*e:.1*e,(v===1?.9:v===3?-.7:.5)*e,0);
   r.foot('L',[.16+.06*e,.13+(v===2?.36*e:0),v===2?.04:.04*e],[.3,.2,1],.5*e,.4*e);r.foot('R',[-.15-.08*e,.13+(v===3?.20*e:0),.02*e],[-.4,.1,1],.5*e,-.5*e);
   const z=fw?-.02:.02;r.arm('L',[L3(.35,.62,e),L3(1.1,v===1?1.62:1.18,e),z],[1,-.3,.1],[0,0,0],B);r.arm('R',[L3(-.35,-.55,e),L3(1.1,v===2?1.60:.98,e),z],[-1,-.3,.1],[0,0,0],B)},
  // someone carried across the arms (feet to the carrier's right), and the one who carries
  carried(f,t){const r=f.r,s=Math.sin(t*1.5)*.006,B={body:1};f.pitch=-PI/2;r.hips(0,0,-.02,[-.12,0,0]);r.back(.30+s,0,0);r.head(.30,.25,0);r.foot('L',[.08,.34,.10],[.1,1,.3],.7);r.foot('R',[-.08,.38,.06],[-.1,1,.3],.7);r.arm('L',[.06,1.13,.20],[1,-.2,.2],[-.3,0,0],B);r.arm('R',[-.075,1.00,.20],[-1,-.2,.2],[-.3,0,0],B)},
  carrier(f,t,w){const r=f.r,B={body:1};if(w!=null)r.walk(w,{step:.56,arms:0,lean:-.05});else P.stand(f,t);r.back(-.09,0,0);r.head(.05,0,0);r.arm('L',[.34,1.06,.44],[1,-.7,-.3],[-1.3,0,0],B);r.arm('R',[-.34,1.06,.44],[-1,-.7,-.3],[-1.3,0,0],B);r.J.gun.position.set(0,1.16,-.235);r.J.gun.rotation.set(-1.0,PI/2,0)},
  // sat down against something, legs out
  slump(f,t){const r=f.r,s=Math.sin(t*1.9)*.012,B={body:1};r.hips(0,.115-.98,0,[-.10,0,0]);r.back(.10+s,0,.03);r.head(.16,0,.03);r.foot('L',[.17,.10,.80],[.2,1,.3],-.5,.3);r.foot('R',[-.16,.12,.52],[-.2,1,.3],0,-.2);r.arm('L',[.27,.36,.30],[1,-.1,-.3],[0,0,0],B);r.arm('R',[-.41,.16,.15],[-1,-.1,-.3],[0,0,0],B)}};
 {const K=[],D=[];for(let k=0;k<=1.001;k+=.05)K.push([k]);for(const k of [0,.12,.5,1])for(let d=0;d<1.2;d+=.1)D.push([k,d]);P.butt.bc=K;P.backoff.bc=D;P.aside.bc=D} // dev/bodycheck.js
 return {S,cast,fig,look,measure:k=>cast.rig({},null,{maps:look(k).maps}).measure(),LOOKS,MK,P,JN,thing,thingG,draw,print,scars,REB:Object.keys(REB),CIV:Object.keys(CIV),MAT,V,gunGeo,join}};
})();
