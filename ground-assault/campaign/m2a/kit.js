// Solo Op campaign, mission 2 (campaign/m2a/, CAMPAIGN.md): what its scenes need beside the shared stage, cast and props of campaign/r10/, which are only used and never changed.
// Made here: the grounds of this mission, people and vehicles in one draw each, dust on everybody but one, the light inside a cab, poses, more sounds.
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}};
// the grounds, by uSet: 10 the square, 11 the motor pool, 12 the edge of the green, 13 the road through the desert, 14 the ridge and the valley under it
const MYG=`vec3 pave(vec2 p,float d,vec3 a,float s){float w=.01+d*.0012,h=h21(floor(p/s));vec3 c=a*(.965+.07*h);float j=min(min(fract(p.x/s),1.-fract(p.x/s)),min(fract(p.y/s),1.-fract(p.y/s)))*s;c*=1.-.15*(1.-st(.025,j,w))*(1.-smoothstep(30.,110.,d));c*=1.-.05*st(.62,vn(p*.33+9.),.04+d*.002);return c;}
vec3 lawn(vec2 p,float d){float a=vn(p*vec2(.09,.14))*.6+vn(p*vec2(.3,.45))*.4;vec3 c=mix(vec3(.27,.44,.20),vec3(.34,.52,.24),st(.5,a,.03+d*.002));return c*(1.-.10*(1.-smoothstep(8.,50.,d))*st(.70,vn(p*vec2(5.,4.)),.05+d*.01));}
vec3 set10(vec2 p,float d){vec3 c=pave(p,d,vec3(.80,.77,.70),1.5);float w=.02+d*.001;c=mix(c,vec3(.66,.63,.58),1.-st(.16,abs(length(p-vec2(0.,1.))-6.2),w));
 float g=max(st(15.,abs(p.x),w),0.)*st(-7.,p.y,w)*(1.-st(40.,p.y,w));c=mix(c,lawn(p,d),g);
 float e=vn(p*1.3)*.5+vn(p*4.)*.2;c*=1.-.20*(1.-st(1.75+e*.7,length((p-vec2(0.,3.0))*vec2(1.,1.25)),.05))*step(1.2,p.y);return c;}
vec3 set11(vec2 p,float d){vec3 c=pave(p,d,vec3(.70,.63,.56),6.);float n=vn(p*vec2(.16,.05))*.6+vn(p*vec2(.7,.25))*.4;c=mix(c,vec3(.72,.50,.37),.62*st(.47,n,.10));c=mix(c,vec3(.68,.44,.31),.5*st(.66,n,.06));
 float t=min(abs(abs(p.x)-1.15),10.);c*=1.-.15*(1.-st(.34,t+(vn(p*vec2(1.,.4))-.5)*.25,.05+d*.001));float l=abs(p.x+2.72);c=mix(c,vec3(.88,.83,.72),(1.-st(.085,l,.012+d*.0009))*(1.-.75*st(.60,vn(p*vec2(3.,2.)),.06+d*.01)));
 c=mix(c,lawn(p,d),st(58.,abs(p.x+4.),.1));return c;}
vec3 field(vec2 q,float d,vec2 s){vec2 i=floor(q/s),f=fract(q/s)*s;float h=h21(i+vec2(17.,3.)),w=.25+d*.0016;vec3 c=mix(vec3(.24,.42,.18),vec3(.31,.51,.22),step(.25,h));c=mix(c,vec3(.43,.58,.27),step(.55,h));c=mix(c,vec3(.57,.64,.32),step(.82,h));
 float ro=step(.5,fract((h>.5?f.x:f.y)/2.6));c*=1.-.12*ro*(1.-smoothstep(140.,420.,d));float l=min(min(f.x,s.x-f.x),min(f.y,s.y-f.y));c=mix(vec3(.66,.66,.50),c,st(.8,l,w));return c;}
vec3 set12(vec2 p,float d){float w=.10+d*.0010;vec3 r=desert(p*1.1,d*.5);vec3 g=field(p+vec2(13.,210.),d,vec2(44.,35.));float ca=abs(p.y+17.5);g=mix(vec3(.47,.66,.70),g,st(2.2,ca,w));
 vec3 c=mix(g,r,st(0.,p.y,w));c=mix(c,vec3(.80,.77,.70),1.-st(.7,abs(p.y+.7),w));float ro=abs(p.x);vec3 k=p.y<0.?vec3(.78,.74,.66):vec3(.66,.34,.22);c=mix(k,c,st(4.,ro+(p.y<0.?0.:(vn(p*.3)-.5)*1.3),w));
 if(p.y>0.)c*=1.-.14*(1.-st(.5,abs(ro-1.15),w));return c;}
vec3 set13(vec2 p,float d){vec3 c=desert(p,d);float r=abs(p.x);c=mix(vec3(.70,.37,.235),c,st(3.3,r+(vn(p*.5)-.5)*1.2,.10+d*.002));c*=1.-.17*(1.-st(.34,abs(r-1.15)+(vn(p*vec2(1.,.3))-.5)*.16,.03+d*.001));return c;}
vec3 set14(vec2 p,float d){vec3 c=desert(p,d);if(p.y<20.)return c;
 // the valley: a patch of green round the pump house (0, 128), its rows, wet lines between them, the dirt road that leaves it
 vec2 q=p-vec2(-4.,126.);float w=.05+d*.0011;float e=(vn(p*.16)-.5)*7.+(vn(p*.6)-.5)*2.;float b=max(abs(q.x)-46.,abs(q.y)-25.)+e;
 c=mix(c,vec3(.50,.27,.17),1.-st(4.,b,w*3.));vec3 g=mix(vec3(.30,.46,.19),vec3(.38,.55,.22),st(.5,vn(p*.22),.06));
 vec2 f=vec2(fract(q.x/2.2),0.);float row=abs(f.x-.5)*2.2;float in1=(1.-st(0.,max(abs(q.x+24.)-17.,abs(q.y+2.)-17.),w))+(1.-st(0.,max(abs(q.x-27.)-14.,abs(q.y-5.)-13.),w));
 g=mix(g,mix(vec3(.46,.27,.17),vec3(.25,.47,.18),1.-st(.62,row,.05+d*.0012)),clamp(in1,0.,1.));c=mix(g,c,st(0.,b,w*2.));
 // the yard, and the road: out of the yard to the right and away
 float y=max(abs(q.x-3.)-9.,abs(q.y+1.)-13.)+(vn(p*.5)-.5)*2.;c=mix(vec3(.72,.44,.29),c,st(0.,y,w*2.));
 float rz=113.+.0042*(p.x-5.)*(p.x-5.)*.9+2.*sin(p.x*.06);float rr=abs(p.y-rz);if(p.x>3.)c=mix(vec3(.76,.48,.32),c,st(2.1,rr+(vn(p*.7)-.5)*.5,w));return c;}
vec3 gcol(vec2 p,float d){return uSet<10.5?set10(p,d):uSet<11.5?set11(p,d):uSet<12.5?set12(p,d):uSet<13.5?set13(p,d):set14(p,d);}`;
const VS=`attribute vec3 color;attribute float un;uniform vec4 uPl;uniform vec3 uL;
#ifdef BONES
attribute float bn;uniform mat4 uB[16];
#endif
#ifdef WHEEL
attribute vec3 wh;uniform float uRoll;
#endif
varying vec3 vC,vN,vW,vO;varying float vU;
void main(){vec3 p=position,n=normal;
#ifdef WHEEL
if(wh.z>0.){float a=uRoll/wh.z,c=cos(a),s=sin(a);vec2 q=p.yz-wh.xy;p.yz=wh.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
#endif
vO=position;
#ifdef BONES
mat4 B=uB[int(bn+.5)];vec4 w=B*vec4(p,1.);vN=mat3(B)*n;vO+=vec3(bn*3.7,0.,bn*1.3);
#else
vec4 w=modelMatrix*vec4(p,1.);vN=mat3(modelMatrix)*n;
#endif
#ifdef SHADOW
float t=max(0.,(dot(uPl.xyz,w.xyz)-uPl.w)/dot(uPl.xyz,uL));w.xyz-=uL*t;w.xyz+=uPl.xyz*.012;
#else
vC=color;vU=un;
#endif
vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
// uGrime: 0 to 1 how dusty (from the ground up, and where dust can lie), below 0: polished, with one hard small light on each plate that faces the sun
const GRI=`varying vec3 vO;uniform float uGrime,uIn;uniform vec3 uCab;
float dh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float dn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(dh(i),dh(i+e.yxx),f.x),mix(dh(i+e.xyx),dh(i+e.yyx),f.x),f.y),mix(mix(dh(i+e.xxy),dh(i+e.yxy),f.x),mix(dh(i+e.xyy),dh(i+e.yyy),f.x),f.y),f.z);}
float bx1(float a,float b,float x){return smoothstep(a-.006,a+.006,x)*(1.-smoothstep(b-.006,b+.006,x));}
`;
const GRK=`vec3 k=vC;
if(uIn>.5){vec3 q=vW-uCab;float sx=uL.x>0.?1.14:-1.14,s=0.;vec3 h=q+uL*((sx-q.x)/uL.x);s=bx1(2.03,2.70,h.y)*max(bx1(1.10,2.10,h.z),bx1(.14,.92,h.z));if(uL.z>0.){h=q+uL*((2.24-q.z)/uL.z);s=max(s,bx1(2.06,2.72,h.y)*(bx1(-1.06,-.04,h.x)+bx1(.04,1.06,h.x)));}l*=s;}
if(uGrime>0.&&vU<.95){float h=vW.y,q=dn(vO*vec3(8.,6.,8.)+3.)*.62+dn(vO*vec3(25.,21.,25.))*.38,c=uGrime*(.95*(1.-smoothstep(.05,2.1,h))+.16+.20*smoothstep(.5,.95,n.y));k=mix(k,vec3(.66,.47,.37),.52*smoothstep(-.05,.05,q-1.+c));}
if(uGrime<0.&&vU<.95){k+=.20*smoothstep(.972,.976,dot(n,normalize(uL+normalize(uCam-vW))));}`;
C.m2kit=S=>{const {THREE,V,U,M,G}=S,T=THREE,M4=T.Matrix4,Q=T.Quaternion,K={};
 for(const m of [M.gnd,M.sh])m.fragmentShader=m.fragmentShader.replace(/vec3 gcol\(vec2 p,float d\)\{[^}]*\}/,()=>MYG);
 if(!/set14/.test(M.sh.fragmentShader))throw new Error('the ground of stage.js has changed');
 U.uRoll={value:0};U.uIn={value:0};U.uCab={value:V()};
 const FS=M.obj.fragmentShader.replace('void main(){',()=>GRI+'void main(){').replace('vec3 k=vC;',()=>GRK),SF=M.sh.fragmentShader;let nm=0;
 const keep=m=>{M['m2_'+nm++]=m;return m};
 const mat=(grime,def={},u={})=>keep(new T.ShaderMaterial({uniforms:{...U,uGrime:{value:grime},...u},vertexShader:VS,fragmentShader:FS,defines:def}));
 const shm=(def={},u={})=>keep(new T.ShaderMaterial({uniforms:{...U,...u},vertexShader:VS,fragmentShader:SF,defines:{SHADOW:1,...def},side:T.DoubleSide,depthFunc:T.LessDepth,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
 K.mat=mat;K.veh=mat(.5,{WHEEL:1});K.vehSh=shm({WHEEL:1});K.thing=mat(.5);K.clean=mat(0);K.polish=mat(-1);
 // shadows on another level than y = 0 (the valley)
 K.shAt=y=>shm({},{uPl:{value:new T.Vector4(0,1,0,y)}});
 // a mesh with its shadow in materials of one's own
 K.mesh=(g,m=K.thing,sh=M.sh)=>{const o=new T.Mesh(g,m);if(sh){const s=new T.Mesh(S.inner(g),sh);s.frustumCulled=false;s.renderOrder=2;o.add(s)}return o};
 // several shapes joined into one: L: [geometry, matrix or null, extra number(s)]; ex: the extra attribute's name and size
 const join=(L,ex,q=1)=>{let n=0;for(const [g] of L)n+=g.attributes.position.count;const A=new Float32Array(n*3),N=new Float32Array(n*3),C3=new Float32Array(n*3),X=new Float32Array(n),E=new Float32Array(n*q),I=[],v=V();let j=0;
  for(const [g,m,e] of L){const t=g.attributes,p=t.position.array,o=t.normal.array,c=t.color.array,u=t.un.array;for(let i=0;i<u.length;i++,j++){v.fromArray(p,i*3);if(m)v.applyMatrix4(m);v.toArray(A,j*3);v.fromArray(o,i*3);if(m)v.transformDirection(m);v.toArray(N,j*3);C3[j*3]=c[i*3];C3[j*3+1]=c[i*3+1];C3[j*3+2]=c[i*3+2];X[j]=u[i];if(q===1)E[j]=e||0;else if(e)for(let b=0;b<q;b++)E[j*q+b]=e[b];if(u[i]<.99)I.push(j)}}
  const g=new T.BufferGeometry();for(const [k,a,b] of [['position',A,3],['normal',N,3],['color',C3,3],['un',X,1],...(ex?[[ex,E,q]]:[])])g.setAttribute(k,new T.BufferAttribute(a,b));g.userData.in=I;g.computeBoundingSphere();
  const s=new T.BufferGeometry();s.setAttribute('position',g.attributes.position);if(ex)s.setAttribute(ex,g.attributes[ex]);s.setIndex(I);s.boundingSphere=g.boundingSphere;g.userData.sh2=s;return g};K.join=join;
 // ---- people: every shape of a jointed body (cast.js) joined once and moved by its joints on the graphics chip: one draw and one for the shadow. K.solid() shows the single shapes again (the body check)
 const JN=['root','pel','tor','hed','uaL','uaR','faL','faR','haL','haR','thL','thR','shL','shR','ftL','ftR'],inv=m=>m.clone().invert(),ZERO=new M4().makeScale(0,0,0);K.people=[];
 const jointOf=(r,o)=>{for(;o;o=o.parent){const i=JN.findIndex(k=>r.J[k]===o);if(i>=0)return i}return 0};
 const drawn=(r,g,grime)=>{const uB={value:JN.map(()=>new M4())},m=new T.Mesh(g,mat(grime,{BONES:1},{uB})),s=new T.Mesh(g.userData.sh2,shm({BONES:1},{uB}));m.frustumCulled=s.frustumCulled=false;s.renderOrder=2;m.add(s);m.matrixAutoUpdate=false;S.scene.add(m);r.hide={};r.body=m;r.shadow=s;
  // which are shown, and where their joints are now
  r.sync=()=>{let on=true;for(let o=r.g;o&&on;o=o.parent)on=o.visible;m.visible=on;if(!on)return;r.g.updateWorldMatrix(true,true);JN.forEach((k,i)=>uB.value[i].copy(r.hide[k]?ZERO:r.J[k].matrixWorld));m.matrixWorld.identity()};K.people.push(r);S.scene.add(r.g);return r};
 K.person=(r,grime=.8)=>{r.g.updateMatrixWorld(true);const L=[];r.baked=[];r.g.traverse(o=>{if(!o.isMesh||o.material!==M.obj||!o.geometry.attributes.un)return;const j=jointOf(r,o),rel=inv(r.J[JN[j]].matrixWorld).multiply(o.matrixWorld);L.push([o.geometry,rel,j]);r.baked.push([o.geometry,rel,j]);o.visible=false;o.userData.own=1});return drawn(r,join(L,'bn'),grime)};
 // another one in the same clothes: shares the shape
 K.twin=(cast,src,grime=.8)=>{const r=cast.rig({},src.pal,{maps:src.maps});r.baked=src.baked;return drawn(r,src.body.geometry,grime)};
 K.solid=()=>{for(const r of K.people){if(r.solid)continue;r.solid=1;let own=0;r.g.traverse(o=>{if(o.userData.own){o.visible=true;own=1}});if(!own)for(const [g,m,j] of r.baked){const o=new T.Mesh(g,M.obj);o.matrixAutoUpdate=false;o.matrix.copy(m);r.J[JN[j]].add(o)}}};
 K.sync=()=>{for(const r of K.people){r.sync();if(r.solid)for(const k of ['haL','haR'])r.J[k].visible=!r.hide[k]}};
 // ---- poses
 const sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)},lp=(a,b,k)=>a+(b-a)*k,l3=(a,b,k)=>a.map((v,i)=>lp(v,b[i],k));Object.assign(K,{sm,lp,l3});
 // through keys [time, value(s)], smoothly
 K.keys=(L,t)=>{if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<=L[i][0]){const k=sm(L[i-1][0],L[i][0],t),a=L[i-1][1],b=L[i][1];return Array.isArray(a)?l3(a,b,k):lp(a,b,k)}return L[L.length-1][1]};
 const BJ=JN.slice(1),snap=r=>[r.J.pel.position.clone(),...BJ.map(k=>r.J[k].quaternion.clone())];
 // between two poses: 0 the first, 1 the second
 K.blend=(r,a,b,k)=>{if(k<=0)return a();if(k>=1)return b();a();const A=snap(r);b();const B=snap(r);r.J.pel.position.copy(A[0]).lerp(B[0],k);BJ.forEach((n,i)=>r.J[n].quaternion.copy(A[i+1]).slerp(B[i+1],k));return r};
 K.put=(r,x,y,z,yaw=0)=>{r.g.position.set(x,y,z);r.g.rotation.y=yaw;r.g.visible=true;return r};
 // the body's space from the world's
 K.toBody=(r,p)=>{r.g.updateWorldMatrix(true,false);return V(p.x,p.y,p.z).applyMatrix4(inv(r.g.matrixWorld))};
 // sits: h: the hip joints above the feet's floor, d: how far ahead the feet are, hands on the thighs unless o.arms is 0
 K.sit=(r,h=.52,d=.46,o={})=>{r.hips(0,h-.94,0,[o.tip||0,0,0]);r.back(o.lean==null?.05:o.lean,o.turn||0,0);r.head(o.nod||0,o.look||0,0);for(const [k,s] of [['L',1],['R',-1]]){r.foot(k,[s*(o.wide||.17),.12,d],[s*.12,.6,1],0,s*.10);if(o.arms!==0)r.arm(k,[s*.20,h+.155,.335],[s*1,-.3,-.5],[-.15,0,0],{body:1})}return r};
 // the hand k holds on to something drawn with its own hand (grip: a group whose local point w is the wrist)
 K.hold=(r,k,grip,w,el,o={})=>{grip.updateWorldMatrix(true,false);const p=K.toBody(r,w.clone().applyMatrix4(grip.matrixWorld));r.arm(k,[p.x,p.y,p.z],el,[0,0,0],{body:1,exact:1,...o});r.hide['ha'+k]=1;return r};
 K.basis=(p,y,z)=>{const Y=y.clone().normalize(),X=V().crossVectors(Y,z).normalize(),Z=V().crossVectors(X,Y);return new M4().makeBasis(X,Y,Z).setPosition(p)};
 // the stage's dust (props.js) in the paler colour of a paved yard
 K.pale=d=>{const c=d.g.geometry.attributes.color,a=c.array,n=Math.min(a.length,d.g.geometry.drawRange.count*3);for(let i=0;i<n;i+=3){const l=(a[i]+a[i+1]+a[i+2])/3;a[i]=.30+.62*l;a[i+1]=.27+.58*l;a[i+2]=.24+.55*l}};
 // dust that hangs low over the ground between the wheels: wide flat patches, drifting. Along the column from z0, len metres
 K.haze=(P,n)=>{const T=P.paint(n*34,{order:6}),C2=[0xcfc0ae,0xbfab98].map(h=>S.hex(h)),c=V();return {g:T.g,set(t,z0,len){T.begin();for(let i=0;i<n;i++){const h=q=>{const v=Math.sin(i*127.1+q*311.7)*43758.5453;return v-Math.floor(v)},k=(t/(5+3*h(1))+h(2))%1,s=(.28+.50*h(3))*Math.sin(k*Math.PI),x=(h(4)<.5?-1.5:1.4)+(h(5)-.5)*.9-k*.9,z=z0+h(6)*len+k*1.2;if(s<.04)continue;const f=Math.min(.6,Math.hypot(x-S.cam.position.x,z-S.cam.position.z)/260);for(let v=0;v<2;v++){const r=s*(v?.72:1);T.poly(x,.04+s*.16,z,16,j=>{const a=j/16*6.283,b=r*(.86+.20*Math.abs(Math.sin(a*2.5+i+t*.25)));return [Math.cos(a)*b*1.7+(v?s*.22:0),Math.sin(a)*b*.34+(v?s*.06:0)]},c.copy(C2[1-v]).lerp(S.U.uFogC.value,f),v*.02,.02)}}T.end()}}};
 // ---- sounds of this mission, beside the stage's. They go silent with the stage's own (pause halts the machine itself)
 K.sound=()=>{const s=S.snd,AC=G.AC();if(!s||s.m2||!AC||!G.out())return;s.m2=1;const out=AC.createGain();out.connect(G.out());const len=AC.sampleRate*4,nb=AC.createBuffer(1,len,AC.sampleRate),d=nb.getChannelData(0);let b=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;b=(b+.04*w)/1.04;d[i]=w*.5+b*4}
  const pop=(f,q,v,l,ty='lowpass',at=0,up=.008)=>{const o=AC.createBufferSource(),F=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+at;o.buffer=nb;o.loop=true;F.type=ty;F.frequency.value=f;F.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+up);g.gain.exponentialRampToValueAtTime(.0008,t+l);o.connect(F);F.connect(g);g.connect(out);o.start(t,Math.random()*3);o.stop(t+l+.02)};
  // twenty engines at once: a hard jolt, then saws that climb through an opening filter, and settle
  const start=()=>{const t=AC.currentTime,F=AC.createBiquadFilter(),g=AC.createGain();F.type='lowpass';F.frequency.setValueAtTime(120,t);F.frequency.exponentialRampToValueAtTime(900,t+1.5);F.frequency.exponentialRampToValueAtTime(330,t+4.6);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.34,t+.20);g.gain.linearRampToValueAtTime(.50,t+1.5);g.gain.exponentialRampToValueAtTime(.0008,t+5.4);F.connect(g);g.connect(out);
   for(const [f,v] of [[27,.20],[31.5,.20],[36,.16],[41.5,.14],[55,.12],[63,.10],[83,.07]]){const o=AC.createOscillator(),q=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.72,t);o.frequency.linearRampToValueAtTime(f*1.55,t+1.4);o.frequency.linearRampToValueAtTime(f*1.12,t+3.6);q.gain.value=v;o.connect(q);q.connect(F);o.start(t);o.stop(t+5.5)}
   pop(90,.8,1.2,.9);pop(260,.8,.7,.5,'lowpass',.02);pop(420,.5,.75,5.0,'lowpass',.1,1.1);for(let i=0;i<16;i++)pop(500+Math.random()*1300,4,.16,.16,'bandpass',.03+i*.035+Math.random()*.03)};
  const H={start,bigstep:()=>{pop(75,1,.7,.42);pop(400,1,.14,.2,'bandpass',.02);pop(1400,5,.06,.25,'bandpass',.05)},pull:()=>{for(let i=0;i<7;i++)pop(2100+i*130,6,.22,.03,'bandpass',i*.055);pop(700,1.5,.30,.28,'bandpass',.30);pop(160,1,.35,.14,'lowpass',.42)},
   scrub:()=>pop(1900,.9,.085,.17,'bandpass',0,.06),brake:()=>{pop(1900,14,.13,1.1,'bandpass',0,.25);pop(5200,.6,.16,.7,'highpass',1.0,.02);pop(120,1,.5,.35,'lowpass',.95)},radio:()=>{pop(2400,1.5,.16,.07,'bandpass');pop(3200,.7,.05,.5,'bandpass',.05)},spray:()=>pop(5200,.9,.020,.15,'bandpass',0,.05)};
  const hit=s.hit,end=s.end,mute=s.mute;s.hit=(k,v)=>H[k]?H[k](v):hit(k,v);s.mute=m=>{mute(m);try{out.gain.setTargetAtTime(m?0:1,AC.currentTime,.05)}catch(e){}};s.end=()=>{end();try{out.gain.setTargetAtTime(0,AC.currentTime,.08)}catch(e){}setTimeout(()=>{try{out.disconnect()}catch(e){}},600)}};
 return K};
})();
