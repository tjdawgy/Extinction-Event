// Solo Op campaign: the stage. Plays a scene written as a list of timed shots (see CAMPAIGN.md). Loaded only when a scene is opened.
// It has a canvas and a WebGL context of its own, so nothing here can change the game's renderer, maps, caches or saves.
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}};
// ---- the look: one lit material for every object, one for the ground, one for shadows on the ground, one for the sky. Flat colours, hard edges, no glow
const NOISE=`float h21(vec2 p){p=fract(p*vec2(.12334,.45621));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float st(float e,float x,float w){return smoothstep(e-w,e+w,x);}`;
const UNI=`uniform vec3 uL,uSun,uShd,uFogC,uCam;uniform vec4 uFog,uPipe,uLeak;uniform float uSet,uT;uniform vec4 uWin,uWinB,uWinC,uFill;
float fogOf(float d){return uFog.z*(1.-exp(-max(0.,d-uFog.x)/uFog.y));}
// the shadow of the pipeline (a cylinder along x: uPipe is y, z, radius, on): worked out exactly, so it falls on people and ground alike
// a room (hall.js): the sun comes in only through its windows, so every spot looks along the light to the window wall and asks whether it meets glass. uWin: on, the wall's z, sill, top;
// uWinB: the first window's middle, from one to the next, half a width, how many; uWinC: the room from x to x, half a bar's width
float winSh(vec3 w){if(w.z<uWin.y||w.x<uWinC.x||w.x>uWinC.y)return 1.;vec3 q=w+uL*((uWin.y-w.z)/uL.z);float e=.003+.0016*distance(w,uCam),i=clamp(floor((q.x-uWinB.x)/uWinB.y+.5),0.,uWinB.w-1.),x=abs(q.x-uWinB.x-i*uWinB.y),v=(q.y-uWin.z)/(uWin.w-uWin.z);
 float b=smoothstep(uWinC.z-e,uWinC.z+e,x)*smoothstep(uWinC.z-e,uWinC.z+e,abs(v-.64)*(uWin.w-uWin.z));return b*(1.-smoothstep(uWinB.z-e,uWinB.z+e,x))*smoothstep(uWin.z-e,uWin.z+e,q.y)*(1.-smoothstep(uWin.w-e,uWin.w+e,q.y));}
float pipeSh(vec3 w){if(uWin.x>.5)return winSh(w);if(uPipe.w<.5)return 1.;vec2 q=vec2(uPipe.x-w.y,uPipe.y-w.z),l=uL.yz;float n=length(l);if(dot(q,l)<uPipe.z*n*.9)return 1.;return step(uPipe.z,abs(q.x*l.y-q.y*l.x)/n);}`;
// a living crowd (cast.js, crowd): p2, n2 a second pose; who: how late the shuffle reaches this one, its pace, its phase, its kind (0 slow changes, 1 rubs an arm, 2 talks); leg: how far down which
// leg, so the feet step one after the other and the body follows. uCr: seconds into the shot
const CROWD=`attribute vec3 p2,n2;attribute vec4 who;attribute float leg;uniform float uCr;
float ck(float t){if(who.w>1.5)return .5+.5*sin(t*who.y+who.z)*sin(t*.71+who.z*2.);if(who.w>.5)return (.5+.5*sin(t*3.3+who.z))*smoothstep(-.2,.3,sin(t*.5+who.z));return smoothstep(.22,.78,.5+.5*sin(t*who.y+who.z));}
vec3 shuf(vec3 p,float t0){float a=(uCr-t0-who.x)/1.45;if(a<=0.)return p;float b=smoothstep(.12,.88,a),f=leg>0.?smoothstep(0.,.46,a):smoothstep(.5,.96,a),h=leg>0.?a/.46:(a-.5)/.46,w=abs(leg);p.x+=.38*mix(b,f,w);p.y+=w*.055*sin(3.1416*clamp(h,0.,1.))-(1.-w)*.010*sin(3.1416*clamp(a,0.,1.));return p;}
// REACT: a third pose (p3) they fall into one after another (who.x: when, seconds into the shot), with half a step to the side (-z), one foot after the other. uRe.x: when they begin to ease again
#ifdef REACT
attribute vec3 p3,n3;uniform vec4 uRe;
float rk(){return smoothstep(0.,.75,uCr-who.x)*(1.-.45*smoothstep(0.,1.3,uCr-uRe.x-who.z*.16));}
vec3 crowd(vec3 a,float t){vec3 p=mix(mix(a,p2,ck(t)),p3,rk());float k=(uCr-who.x-.12)/.95;if(k<=0.)return p;float b=smoothstep(.1,.9,k),f=leg>0.?smoothstep(0.,.48,k):smoothstep(.48,.98,k),h=leg>0.?k/.48:(k-.48)/.5,w=abs(leg);p.z-=uRe.y*mix(b,f,w);p.y+=w*.045*sin(3.1416*clamp(h,0.,1.))-(1.-w)*.012*sin(3.1416*clamp(k,0.,1.));return p;}
#else
vec3 crowd(vec3 a,float t){return shuf(shuf(mix(a,p2,ck(t)),-4.),1.7);}
#endif
`;
const OV=`attribute vec3 color;attribute float un;
#ifdef SWAY
attribute vec2 sw;
#endif
uniform float uT;
#ifdef CROWDS
${CROWD}#endif
varying vec3 vC,vN,vW;varying float vU;
#ifdef DUSTY
varying vec3 vO;
#endif
void main(){vC=color;vU=un;vec3 p=position;
#ifdef DUSTY
vO=position;
#endif
#ifdef SWAY
p.x+=sin(uT*.8+sw.x)*sw.y*.012;p.z+=sin(uT*.53+sw.x*1.7)*sw.y*.012;
#endif
#ifdef GRASS
p.x+=sin(uT*1.9+position.x*.7+position.z)*sw.y*.1+sw.y*.12;
#endif
vec3 nn=normal;
#ifdef CROWDS
p=crowd(p,uT);nn=mix(normal,n2,ck(uT));
#ifdef REACT
nn=mix(nn,n3,rk());
#endif
nn=normalize(nn+1e-4);
#endif
vN=mat3(modelMatrix)*nn;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const OF=`varying vec3 vC,vN,vW;varying float vU;${UNI}
#ifdef DUSTY
varying vec3 vO;
float dh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float dn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(dh(i),dh(i+e.yxx),f.x),mix(dh(i+e.xyx),dh(i+e.yyx),f.x),f.y),mix(mix(dh(i+e.xxy),dh(i+e.yxy),f.x),mix(dh(i+e.xyy),dh(i+e.yyy),f.x),f.y),f.z);}
#endif
void main(){vec3 n=normalize(vN);
#ifdef TWO
if(!gl_FrontFacing)n=-n;
#endif
float a=dot(n,uL),l=smoothstep(0.,.05,a)*(.74+.26*a)*pipeSh(vW);
vec3 k=vC;
#ifdef FACE
l=.45+.55*l;
#endif
#ifdef DUSTY
// dust on the boots: soft-edged flat patches, a coat of it at the soles, less and less up the boot. In the boot's own space, so that it goes with it. DUSTY: how far its middle is off the sole
{float y=vO.y+DUSTY,h=1.-smoothstep(.01,.30,y),q=dn(vO*vec3(24.,17.,24.)+3.)*.62+dn(vO*vec3(55.,42.,55.))*.38;float e=smoothstep(-.05,.05,q-1.02+h*.92);k=mix(k,vec3(.72,.42,.28),e*(.42+.42*h));k=mix(k,vec3(.80,.52,.36),.55*smoothstep(-.04,.04,q-1.22+h*.80)*h);}
#endif
#ifdef DIM
k*=.36;
#endif
vec3 c=k*mix(uShd*(1.+.16*n.y+uFill.w*dot(n,uFill.xyz)),uSun,l);c=mix(c,vC,step(.95,vU));
#ifdef FACE
// a painted face (head.js): its light and shade are in its colours already, so the room only tints them
c=mix(vC*mix(vec3(1.0,.95,.94),vec3(1.10,1.05,1.0),l),vC,step(.95,vU));
#endif
c=mix(c,uFogC,fogOf(distance(vW,uCam)));gl_FragColor=vec4(c,1.);}`;
// the ground's colour at a spot; each set has its own (uSet). d: how far away it is, so that small patches fade into their average instead of flickering
const GND=`${NOISE}
vec3 desert(vec2 p,float d){float w=.012+d*.0006;float a=vn(p*vec2(.013,.034)+3.)*.65+vn(p*vec2(.055,.13))*.35;
 vec3 c=mix(vec3(.655,.290,.165),vec3(.735,.350,.200),st(.46,a,w));c=mix(c,vec3(.800,.415,.250),st(.63,a,w));
 float k=1.-smoothstep(25.,110.,d);float r=vn(p*vec2(.5,2.3)+vn(p*.4)*3.);c*=1.-.10*k*st(.66,r,.02+d*.004);
 float q=1.-smoothstep(8.,45.,d);c*=1.-.16*q*st(.80,vn(p*4.1+7.),.03+d*.01);c*=1.+.10*q*st(.82,vn(p*vec2(2.3,5.)+31.),.03+d*.01);return c;}
vec3 set0(vec2 p,float d){vec3 c=desert(p,d);
 // two wheel tracks along the pipeline (uLeak.z: where), as they are driven
 float t=min(abs(p.y-uLeak.z-.98),abs(p.y-uLeak.z+.98))+(vn(p*vec2(.3,1.))-.5)*.16;c*=1.-.17*(1.-st(.24,t,.02+d*.0009));
 // under the leak (uLeak.xy: where): wet ground, then a thin strip of green as far as the water runs
 float x=p.x-uLeak.x,z=p.y-uLeak.y+sin(p.x*.13)*.35,e=(vn(p*vec2(.7,1.1))-.5)*1.5+(vn(p*3.)-.5)*.5,g=smoothstep(-7.,-1.,x)*(1.-smoothstep(uLeak.w*.45,uLeak.w,x));
 float wet=1.-st(2.8*g,abs(z)+e*.8,.03+d*.0012);if(g>.001){c=mix(c,vec3(.43,.20,.13),wet);float gr=1.-st(1.75*g,abs(z)+e,.03+d*.0012);c=mix(c,mix(vec3(.30,.40,.13),vec3(.38,.49,.17),st(.5,vn(p*1.7),.1)),gr);
  float po=1.-st(.55*smoothstep(-1.5,0.,x)*(1.-smoothstep(6.,13.,x)),abs(z)+e*.2,.02);c=mix(c,vec3(.55,.60,.56),po);}
 return c;}
// the valley: red desert down to one straight line, then fields, water, the town's ground
vec3 set1(vec2 p,float d){if(p.x<330.)return desert(p,d)*(1.-.10*smoothstep(0.,200.,p.x));
 vec2 q=vec2(p.x-330.,p.y+400.);vec2 cs=vec2(92.,150.),i=floor(q/cs),f=fract(q/cs)*cs;float h=h21(i+vec2(17.,3.)),w=.6+d*.0011;
 vec3 c=mix(vec3(.27,.42,.15),vec3(.36,.52,.19),step(.25,h));c=mix(c,vec3(.50,.60,.24),step(.55,h));c=mix(c,vec3(.70,.66,.30),step(.78,h));c=mix(c,vec3(.23,.36,.16),step(.9,h));
 float ro=step(.5,fract((h>.5?f.x:f.y)/9.));c*=1.-.07*ro*(1.-smoothstep(300.,900.,d));
 float lane=min(min(f.x,cs.x-f.x),min(f.y,cs.y-f.y));c=mix(vec3(.62,.60,.40),c,st(1.4,lane,w));
 float cy=mod(i.x,3.);float ca=cy<.5?f.x:1e3;c=mix(vec3(.50,.68,.70),c,st(4.,ca,w));
 float rz=-40.+p.x*.10+95.*sin(p.x*.0052);float rw=34.+p.x*.018;float r=abs(p.y-rz);c=mix(vec3(.22,.36,.15),c,st(rw+11.,r,w*1.5));c=mix(vec3(.58,.75,.77),c,st(rw,r,w));
 float tw=smoothstep(1180.,1230.,p.x);c=mix(c,mix(vec3(.55,.56,.44),vec3(.40,.50,.26),step(.55,h21(floor(p/46.)))),tw*step(rw+16.,r));return c;}
// the hospital's front: mown green, a pale road along x and a paved walk beside it
vec3 set2(vec2 p,float d){float w=.02+d*.0012;float a=vn(p*vec2(.05,.12))*.6+vn(p*vec2(.2,.45))*.4;vec3 c=mix(vec3(.31,.44,.16),vec3(.37,.51,.19),st(.5,a,w*2.));c*=1.-.10*(1.-smoothstep(8.,50.,d))*st(.72,vn(p*vec2(5.,3.)),.05+d*.01);
 float r=abs(p.y);c=mix(c,vec3(.71,.60,.44),1.-st(4.1,r+(vn(p*.6)-.5)*.3,w));c=mix(c,vec3(.63,.52,.38),(1.-st(.3,abs(r-1.),w))*(1.-smoothstep(60.,160.,d)));
 float k=abs(p.y-uLeak.z);c=mix(c,vec3(.80,.76,.66),(1.-st(1.7,k,w)));c*=1.-.13*(1.-st(1.7,k,w))*(1.-st(.03,abs(fract(p.x/2.4)-.5)*2.4,.01+d*.0012))*(1.-smoothstep(25.,70.,d));
 // the yard before the entrance: paved from the road to the walk, in big slabs
 {float y=(1.-st(0.,max(max(39.-p.x,p.x-62.),max(p.y+2.,-7.4-p.y)),w));c=mix(c,vec3(.77,.72,.61),y);c*=1.-.10*y*(1.-st(.03,min(abs(fract(p.x/2.4)-.5),abs(fract(p.y/2.4+.3)-.5))*2.4,.01+d*.0012))*(1.-smoothstep(25.,70.,d));}
 // the painted line people follow to the door, scuffed
 float q=abs(p.y-uLeak.z+.95);if(p.x>-60.&&p.x<62.)c=mix(c,vec3(.50,.09,.11),(1.-st(.13,q,.012+d*.0008))*(1.-.55*st(.70,vn(p*vec2(3.,9.)),.05+d*.01)));return c;}
// the Tithe hall (hall.js): a pale stone floor in big slabs, the dark red line down the middle; outside its windows mown green, a paved walk that comes from far off, fields to the horizon
vec3 set3(vec2 p,float d){float w=.004+d*.0011;if(p.y>-5.65&&p.x<7.3){vec3 c=vec3(.965,.950,.910);vec2 f=abs(fract(p/vec2(1.4,1.4)+vec2(.0,.5))-.5)*1.4;float j=min(.7-f.x,.7-f.y);c*=1.-.075*(1.-st(.007,j,w));c*=1.-.018*step(.5,h21(floor(p/1.4+vec2(0.,.5))));
  float q=abs(p.y);if(p.x>-10.5&&p.x<6.86)c=mix(c,vec3(.40,.045,.065),1.-st(.085,q,w));return c;}
 float a=vn(p*vec2(.05,.12))*.6+vn(p*vec2(.2,.45))*.4;w=.03+d*.0016;vec3 c=mix(vec3(.33,.47,.17),vec3(.39,.54,.20),st(.5,a,w*2.));
 if(p.y<-34.){vec2 q=p+vec2(300.,0.),cs=vec2(46.,38.),i=floor(q/cs),f=fract(q/cs)*cs;float h=h21(i+vec2(5.,9.));vec3 k=mix(vec3(.31,.46,.17),vec3(.42,.57,.22),step(.3,h));k=mix(k,vec3(.55,.63,.27),step(.62,h));k=mix(k,vec3(.70,.66,.32),step(.85,h));float l=min(min(f.x,cs.x-f.x),min(f.y,cs.y-f.y));k*=1.-.08*step(.5,fract(f.x/3.))*(1.-smoothstep(60.,220.,d));c=mix(vec3(.60,.60,.40),k,st(.7,l,w));}
 vec2 n=vec2(.8944,-.4472);float u=dot(p-vec2(9.6,-12.),n),k=abs(u);c=mix(c,vec3(.80,.76,.66),1.-st(1.6,k,w));c=mix(c,vec3(.50,.09,.11),1.-st(.13,abs(u+.95),w*.6));return c;}
// Gideon's room (stitches.js): worn boards along x
vec3 set4(vec2 p,float d){float w=.0022+d*.0010,b=p.y/.17,i=floor(b),h=h21(vec2(i,7.)),x=p.x+h*2.3,j=floor(x/1.7);vec3 c=mix(vec3(.70,.55,.40),vec3(.77,.62,.46),h21(vec2(i,j)));float g=vn(vec2(x*1.6,p.y*46.));c*=1.-.07*st(.60,g,.05+d*.02);
 float s=min(fract(b),1.-fract(b))*.17,e=min(fract(x/1.7),1.-fract(x/1.7))*1.7;c*=1.-.34*(1.-st(.0032,min(s,e),w));return c;}
vec3 gcol(vec2 p,float d){return uSet<.5?set0(p,d):uSet<1.5?set1(p,d):uSet<2.5?set2(p,d):uSet<3.5?set3(p,d):set4(p,d);}`;
const GV=`varying vec3 vW,vN;void main(){vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const GF=`varying vec3 vW,vN;${UNI}${GND}
void main(){float d=distance(vW,uCam);vec3 c=gcol(vW.xz,d);float a=dot(normalize(vN),uL)/max(.05,uL.y);c*=mix(uShd*(1.-.09*uWin.x),vec3(1.),clamp(a,0.,1.1)*pipeSh(vW));
c=mix(c,uFogC,fogOf(d));gl_FragColor=vec4(c,1.);}`;
// a shadow: the object itself laid flat on the ground plane (uPl) along the light, in the ground's own colour in shade. Hard edges at any size
const SV=`uniform vec3 uL;uniform vec4 uPl;varying vec3 vW;
#ifdef CROWDS
uniform float uT;
${CROWD}#endif
void main(){vec3 p=position;
#ifdef CROWDS
p=crowd(p,uT);
#endif
vec4 w=modelMatrix*vec4(p,1.);float t=max(0.,(dot(uPl.xyz,w.xyz)-uPl.w)/dot(uPl.xyz,uL));w.xyz-=uL*t;w.xyz+=uPl.xyz*.012;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const SF=`varying vec3 vW;${UNI}${GND}
void main(){float d=distance(vW,uCam);vec3 c=gcol(vW.xz,d)*uShd*(1.-.09*uWin.x);
#ifdef DOORSH
// a shadow thrown by the lobby's own light (it has an uL of its own): in the room it falls only where that light comes in through the open door (hall.js, HALL.door), on a floor already in shade
if(vW.x>-7.){vec3 q=vW+uL*((-7.-vW.x)/uL.x);if(abs(q.z)>.95||q.y>2.6)discard;}c*=.80;
#endif
c=mix(c,uFogC,fogOf(d));gl_FragColor=vec4(c,1.);}`;
const KV=`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`;
const KF=`varying vec3 vD;${UNI}uniform vec3 uK0,uK1,uK2,uK3,uK4;${NOISE}
void main(){vec3 d=normalize(vD);float e=d.y,a=atan(d.z,d.x),w=.0016;vec3 c=mix(uFogC,uK0,st(.035,e,w));c=mix(c,uK1,st(.085,e,w));c=mix(c,uK2,st(.155,e,w));c=mix(c,uK3,st(.26,e,w));c=mix(c,uK4,st(.42,e,w));
 float s=vn(vec2(a*7.,e*95.))*.6+vn(vec2(a*19.+4.,e*210.))*.4;c=mix(c,uK0*1.03,st(.70,s,.012)*smoothstep(.03,.06,e)*(1.-smoothstep(.2,.3,e)));
 c=mix(c,vec3(1.,.95,.82),st(.99955,dot(d,uL),.00004));gl_FragColor=vec4(c,1.);}`;

C.stage=G=>{const {THREE}=G,V=(...a)=>new THREE.Vector3(...a),hex=h=>{const c=new THREE.Color(h);return V(c.r,c.g,c.b)};
 const U={uL:{value:V(0,1,0)},uSun:{value:V(1.24,1.06,.86)},uShd:{value:V(.47,.37,.43)},uFogC:{value:hex(0xe9bd8c)},uFog:{value:new THREE.Vector4(60,1500,.93,0)},uCam:{value:V()},uPipe:{value:new THREE.Vector4(0,0,1,0)},uLeak:{value:new THREE.Vector4(0,0,0,1)},
  uSet:{value:0},uT:{value:0},uWin:{value:new THREE.Vector4()},uWinB:{value:new THREE.Vector4(0,1,1,1)},uWinC:{value:new THREE.Vector4()},uFill:{value:new THREE.Vector4()},uRe:{value:new THREE.Vector4(99,.26,0,0)},uCr:{value:0},uPl:{value:new THREE.Vector4(0,1,0,0)},uK0:{value:hex(0xe6b182)},uK1:{value:hex(0xdca477)},uK2:{value:hex(0xcf946d)},uK3:{value:hex(0xbf8466)},uK4:{value:hex(0xab7461)}};
 const mk=(v,f,o={})=>new THREE.ShaderMaterial({uniforms:U,vertexShader:v,fragmentShader:f,...o});
 const M={obj:mk(OV,OF),crowd:mk(OV,OF,{defines:{CROWDS:1}}),crowdSh:mk(SV,SF,{defines:{CROWDS:1},side:THREE.DoubleSide,depthFunc:THREE.LessDepth,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),crowd3:mk(OV,OF,{defines:{CROWDS:1,REACT:1}}),crowd3Sh:mk(SV,SF,{defines:{CROWDS:1,REACT:1},side:THREE.DoubleSide,depthFunc:THREE.LessDepth,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),deck:mk(OV,OF,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,depthWrite:false}),two:mk(OV,OF,{defines:{TWO:1},side:THREE.DoubleSide}),sway:mk(OV,OF,{defines:{SWAY:1}}),grass:mk(OV,OF,{defines:{TWO:1,SWAY:1,GRASS:1},side:THREE.DoubleSide}),
  dim:mk(OV,OF,{defines:{DIM:1}}),face:mk(OV,OF,{defines:{FACE:1}}),cloth:mk(OV,OF,{defines:{FACE:1,TWO:1},side:THREE.DoubleSide}),dusty:mk(OV,OF,{defines:{DUSTY:'.12'}}),dustyS:mk(OV,OF,{defines:{DUSTY:'.534'}}),flat:mk(OV,OF,{depthTest:false,depthWrite:false}),gnd:mk(GV,GF),sh:mk(SV,SF,{side:THREE.DoubleSide,depthFunc:THREE.LessDepth,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),shDoor:mk(SV,SF,{defines:{DOORSH:1},uniforms:{...U,uL:{value:V(-.50,.42,.62).normalize()}},side:THREE.DoubleSide,depthFunc:THREE.LessDepth,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),sky:mk(KV,KF,{side:THREE.BackSide,depthWrite:false}),
  dust:new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),wet:new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,depthTest:false,depthWrite:false})};
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(20,2,.1,9000);{const s=new THREE.Mesh(new THREE.SphereGeometry(10,48,32),M.sky);s.frustumCulled=false;s.renderOrder=5;scene.add(s)} // drawn last: only where nothing else is
 // a shape without its outline, for its shadow: the same corners, half as many to draw
 const inner=g=>{if(!g.userData.in)return g;if(!g.userData.sh2){const q=g.userData.sh2=new THREE.BufferGeometry();q.setAttribute('position',g.attributes.position);q.setIndex(g.userData.in);q.boundingSphere=g.boundingSphere}return g.userData.sh2};
 const S={G,THREE,V,U,M,inner,scene,cam,hex,geos:[],
  // an object with its shadow on the ground
  mesh(g,mat,shadow=true){const m=new THREE.Mesh(g,mat||M.obj);if(shadow){const s=new THREE.Mesh(inner(g),M.sh);s.frustumCulled=false;s.renderOrder=2;m.add(s)}return m},
  // a finished shape from the Barracks' builder (cuB): colours by letter from a palette
  geo(L,pal,ow=.0055){const g=G.cuGeo(L,ow);G.cuPaint(g,pal);const ln=G.CUT.indexOf('ln'),I=[];g.userData.tg.forEach((t,i)=>{if(t!==ln)I.push(i)});if(I.length<g.userData.tg.length)g.userData.in=I;return g},
  // four colours of one's own as a Barracks palette (as cuPal makes from its list); more letters in o
  pal(P,Q,T,W,o={}){const r={...G.CUN},mix=G.cuMix;for(const [k,v] of [['P',P],['Q',Q],['T',T],['V',W]]){const d=G.cuLum(v)<.2;r[k]=v;r[k+'-']=d?mix(v,0xffffff,.14):mix(v,0x0a0c11,.34);r[k+'+']=mix(v,0xffffff,d?.3:.24)}r.X=r.Z=0xe8e6dc;return Object.assign(r,o)}};
 // a random stream of its own, the same every time: a scene always looks the same
 S.rnd=(s=1)=>()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 S.sun=(x,y,z)=>U.uL.value.set(x,y,z).normalize();
 return S};

// ---- the sounds, all made here: wind, an engine, footsteps, rope, water. s.set(name, 0-1, pitch) steers the steady ones
C.sound=(AC,out)=>{if(!AC||!out)return {set(){},hit(){},mute(){},end(){}};const t0=AC.currentTime,M=AC.createGain();M.gain.value=1;M.connect(out);
 const nb=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate),d=nb.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=(b+.04*w)/1.04;d[i]=w*.5+b*4}for(let i=0;i<4000;i++){const k=i/4000;d[i]=d[i]*k+d[d.length-4000+i]*(1-k)}
 const L=[],nz=(ty,f,q,to,rate=1)=>{const s=AC.createBufferSource(),F=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;s.loop=true;s.loopEnd=(d.length-4000)/AC.sampleRate;s.playbackRate.value=rate;F.type=ty;F.frequency.value=f;F.Q.value=q;g.gain.value=0;s.connect(F);F.connect(g);g.connect(to);s.start(t0,Math.random()*3);L.push(s);return {F,g}};
 const os=(ty,f,to)=>{const o=AC.createOscillator();o.type=ty;o.frequency.value=f;o.connect(to);o.start(t0);L.push(o);return o};
 // wind: a low body and a thin whistle, each swelling at its own slow pace
 const wg=AC.createGain();wg.gain.value=0;wg.connect(M);const w1=nz('lowpass',330,.4,wg),w2=nz('bandpass',620,2.2,wg,.8);w1.g.gain.value=.5;w2.g.gain.value=.10;for(const [r,a,p] of [[.11,.2,w1.g.gain],[.17,.06,w2.g.gain],[.07,190,w2.F.frequency],[.13,90,w1.F.frequency]]){const g=AC.createGain();g.gain.value=a;os('sine',r,g);g.connect(p)}
 // the engine: a slow diesel, two saws and a rattle through one filter
 const eg=AC.createGain(),ef=AC.createBiquadFilter();eg.gain.value=0;ef.type='lowpass';ef.frequency.value=260;ef.connect(eg);eg.connect(M);const eA=AC.createGain();eA.gain.value=.36;eA.connect(ef);const e1=os('sawtooth',31,eA),e2=os('square',62.4,eA);const er=nz('lowpass',420,.7,eg);er.g.gain.value=.34;const ea=AC.createGain();ea.gain.value=.14;const e3=os('sine',15.5,ea);ea.connect(eA.gain);
 const pr=nz('bandpass',1500,1.1,M);
 // a quiet room: a soft low air, a hum of something plugged in
 const rg=AC.createGain();rg.gain.value=0;rg.connect(M);nz('lowpass',210,.5,rg).g.gain.value=.5;const rh=AC.createGain();rh.gain.value=.010;rh.connect(rg);os('sine',100,rh);os('sine',151,rh);
 // a murmur of many tired voices, far off and wordless: a few hummed pitches through two vowel-like filters, each coming and going by itself. Made when first asked for
 let mg=null;const murmur=()=>{mg=AC.createGain();mg.gain.value=0;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=850;lp.connect(mg);mg.connect(M);for(let i=0;i<6;i++){const f=[98,112,131,176,203,148][i],o=os('sawtooth',f,AC.createGain()),v=AC.createGain(),a=AC.createGain();o.disconnect();v.gain.value=.10;for(const [ff,q,g] of [[430+i*37,5,1],[980+i*61,7,.4]]){const F=AC.createBiquadFilter(),G2=AC.createGain();F.type='bandpass';F.frequency.value=ff;F.Q.value=q;G2.gain.value=g;o.connect(F);F.connect(G2);G2.connect(v);const w=AC.createGain();w.gain.value=ff*.16;os('sine',1.3+i*.23,w);w.connect(F.frequency)}
  for(const [r2,am] of [[2.7+i*.31,.07],[4.3-i*.27,.05],[.23+i*.05,.08]]){const g=AC.createGain();g.gain.value=am;os('sine',r2,g);g.connect(v.gain)}const w=AC.createGain();w.gain.value=f*.05;os('sine',.4+i*.11,w);w.connect(o.frequency);v.connect(lp)}const n=nz('bandpass',620,.8,mg);n.g.gain.value=.05};
 const ramp=(p,v,s=.18)=>{try{p.setTargetAtTime(v,AC.currentTime,s)}catch(e){}};
 const pop=(f,q,v,l,ty='lowpass',at=0)=>{const s=AC.createBufferSource(),F=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+at;s.buffer=nb;F.type=ty;F.frequency.value=f;F.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+l);s.connect(F);F.connect(g);g.connect(M);s.start(t,Math.random()*3);s.stop(t+l+.02)};
 return {set(k,v,p){if(k==='murmur'){if(v>0&&!mg)murmur();if(mg)ramp(mg.gain,v*.55,.4)}else if(k==='wind')ramp(wg.gain,v*.8,.5);else if(k==='room')ramp(rg.gain,v*.42,.3);else if(k==='engine'){ramp(eg.gain,v*.5);if(p){ramp(e1.frequency,31*p);ramp(e2.frequency,62.4*p);ramp(e3.frequency,15.5*p);ramp(ef.frequency,150+150*p)}}else if(k==='pour')ramp(pr.g.gain,v*.05,.08)},
  hit(k,v=1){const t=AC.currentTime;if(k==='step'){pop(620,.8,.34*v,.13);pop(2300,.7,.10*v,.10,'bandpass',.035);pop(1700,.7,.06*v,.12,'bandpass',.09)}
   else if(k==='soft'){pop(340,.8,.24*v,.12);pop(1500,.7,.045*v,.07,'bandpass',.03)} // a shoe on stone, indoors
   else if(k==='tick'){pop(2100,7,.10*v,.030,'bandpass');pop(900,5,.05*v,.05,'bandpass',.012)}
   else if(k==='slide'){pop(700,.8,.16*v,.75,'bandpass');pop(260,1,.18*v,.7)}
   else if(k==='creak'){pop(420,9,.22*v,.16,'bandpass');pop(560,11,.16*v,.22,'bandpass',.09);pop(240,1,.18*v,.14)}
   else if(k==='paper'){for(let i=0;i<9;i++)pop(2600+Math.random()*2600,1.2,(.05+.09*Math.random())*v,.035+.05*Math.random(),'bandpass',i*.045+Math.random()*.03)}
   else if(k==='tear'){for(let i=0;i<14;i++)pop(1300+i*60,1.5,(.05+.06*Math.random())*v,.05,'bandpass',i*.03)}
   else if(k==='bite'){pop(1800,1,.12*v,.06,'bandpass');pop(900,1.4,.10*v,.09,'bandpass',.05)}
   else if(k==='door'){pop(190,1,.7*v,.24);pop(900,2,.2*v,.09,'bandpass',.02)}
   else if(k==='open'){pop(1300,3,.30*v,.05,'bandpass');pop(520,6,.34*v,.32,'bandpass',.06);pop(760,9,.20*v,.28,'bandpass',.18)}
   else if(k==='clasp'){pop(2600,6,.30*v,.035,'bandpass');pop(1250,8,.26*v,.07,'bandpass',.012);pop(3600,9,.10*v,.12,'bandpass',.02)} // a metal clasp thrown open
   else if(k==='hiss'){pop(5200,.6,.16*v,.55,'highpass');pop(2600,.8,.10*v,.38,'bandpass',.02)}
   else if(k==='helmet'){pop(230,1,.85*v,.17);pop(980,5,.22*v,.13,'bandpass',.008);pop(2100,7,.08*v,.16,'bandpass',.012);pop(300,1.2,.30*v,.10,'lowpass',.13)} // set down on a wooden table: it rocks once
   else if(k==='cloth')pop(1500,.6,.07*v,.3,'bandpass');
   else if(k==='drip'){const o=AC.createOscillator(),g=AC.createGain(),f=900+Math.random()*500;o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.7,t+.05);g.gain.setValueAtTime(.05*v,t);g.gain.exponentialRampToValueAtTime(.0005,t+.09);o.connect(g);g.connect(M);o.start(t);o.stop(t+.1);pop(420,1,.10*v,.06)}
   else if(k==='rope'){// fibres catching and slipping: a run of tiny clicks, closer together as the pull grows, through a woody filter
    const F=AC.createBiquadFilter(),g=AC.createGain();F.type='bandpass';F.frequency.setValueAtTime(520,t);F.frequency.linearRampToValueAtTime(840,t+.7*v);F.Q.value=7;g.gain.value=.8;F.connect(g);g.connect(M);let a=t;for(let i=0;i<46*v;i++){const s=AC.createBufferSource(),q=AC.createGain();s.buffer=nb;q.gain.setValueAtTime(.55*(.5+Math.random()*.5),a);q.gain.exponentialRampToValueAtTime(.001,a+.014);s.connect(q);q.connect(F);s.start(a,Math.random()*3);s.stop(a+.02);a+=.012+Math.random()*.014}}},
  mute(m){ramp(M.gain,m?0:1,.05)},
  end(){ramp(M.gain,0,.08);setTimeout(()=>{for(const s of L)try{s.stop()}catch(e){}try{M.disconnect()}catch(e){}},500)}}};

// ---- the player: black bars, titles, subtitles, Skip, the clock
const CSS=`#cmp{position:fixed;inset:0;z-index:8;background:#000;color:#fff;font:17px/1.25 var(--font);touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}
#cmp canvas{position:absolute;left:0;display:block}#cmp .bk{position:absolute;inset:0;background:#000}#cmp .bt,#cmp .bb{position:absolute;left:0;right:0;background:#000}#cmp .bt{top:0}#cmp .bb{bottom:0;display:flex;justify-content:center;align-items:flex-start;text-align:center}
#cmp .sb{padding:0 calc(var(--sa-r) + 12px) 0 calc(var(--sa-l) + 12px);white-space:nowrap;opacity:0}#cmp .sb b{color:#e6b182;font-weight:800;margin-right:10px}
#cmp .tt{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;pointer-events:none}#cmp .tt div{opacity:0;color:#fff;font-weight:700;font-size:25px;letter-spacing:.14em}#cmp .tt div+div{margin-top:12px;font-size:19px;font-weight:500;letter-spacing:.04em}
#cmp .ld{position:absolute;left:0;right:0;top:50%;margin-top:-10px;text-align:center;font-size:15px;color:#8d857c;opacity:0;animation:cmpL .3s .7s forwards}@keyframes cmpL{to{opacity:1}}
#cmp .ct{position:absolute;right:calc(var(--sa-r) + 16px);top:calc(var(--sa-t) + 12px);display:flex;gap:12px;opacity:0;visibility:hidden;transition:opacity .35s,visibility 0s .35s}#cmp .ct.on{opacity:1;visibility:visible;transition:opacity .12s}
#cmp .ct button{min-width:104px;height:48px;padding:0 20px;border:2px solid #fff;border-radius:0;background:#14100e;color:#fff;font:800 17px var(--font);-webkit-appearance:none;appearance:none;cursor:pointer;touch-action:manipulation}#cmp .ct button:active{background:#fff;color:#14100e}`;
const el=(c,p,t)=>{const e=document.createElement(t||'div');if(c)e.className=c;if(p)p.appendChild(e);return e};
// G: what the game lends (index.html, `cmpG`), name: which scene, done(err): called once, when it has ended or was skipped
// warm: made ready out of sight while the game goes on: nothing shown, heard or listened to, built by X.run(ms) a little at a time; X.go(done) then shows it
C.play=(G,name,done,warm)=>{const T=G.THREE,def=C.scenes[name];if(!document.getElementById('cmpS')){const s=document.createElement('style');s.id='cmpS';s.textContent=CSS;document.head.appendChild(s)}
 const D=el('',document.body);D.id='cmp';let R,over=false;
 try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){D.remove();done(e);return null}
 D.appendChild(R.domElement);const bk=el('bk',D),bt=el('bt',D),bb=el('bb',D),sb=el('sb',bb),tt=el('tt',D),ld=el('ld',D),ct=el('ct',D),pa=el('pa',ct,'button'),sk=el('sk',ct,'button');pa.textContent='Pause';sk.textContent='Skip';ld.textContent='Loading';if(name==='stitches')ld.style.animationDelay='4s';R.autoClear=true;R.setClearColor(0,1);
 if(warm)D.style.display='none';const VX=G.vox||{load:()=>({n:0}),play(){},hold(){},stop(){}},vkeys=d=>d.shots.flatMap(s=>(s.lines||[]).map(w=>w[2]+'|'+w[3])),VJ=VX.load(vkeys(def)); // the voices of this scene (index.html, VOX): each starts with its subtitle
 const S=C.stage(G);S.snd=warm?null:C.sound(G.AC(),G.out());const cam=S.cam,U=S.U;let W=1,H=1,ph=1,dpr=Math.min(devicePixelRatio||1,2);
 const size=()=>{if(warm){R.setPixelRatio(1);R.setSize(64,32);cam.aspect=2;return}W=innerWidth||844;H=innerHeight||390;  const t=Math.round(H*.095),low=Math.round(Math.max(H*.15,40+(parseFloat(getComputedStyle(pad).paddingBottom)||0)));ph=H-t-low;bt.style.height=t+'px';bb.style.height=low+'px';bb.style.paddingTop=Math.round((low-(parseFloat(getComputedStyle(pad).paddingBottom)||0)-22)/2)+'px';bb.style.boxSizing='border-box';
  R.setPixelRatio(dpr);R.setSize(W,ph);R.domElement.style.top=t+'px';cam.aspect=W/ph;dirty=1};
 const pad=el('',D);pad.style.cssText='position:absolute;visibility:hidden;padding-bottom:var(--sa-b)';
 let sh=[],at=0;const put=d=>{for(const s of d.shots){sh.push({...s,def:d,t0:at});at+=s.dur}};put(def);const X={S,sh,len:at,next:null,t:0,i:-1,ready:0,hold:0,paused:false,D,R,fps:[],get pr(){return dpr}};
 const stop=e=>{if(over)return;over=true;removeEventListener('resize',size);document.removeEventListener('visibilitychange',vis);removeEventListener('pagehide',away);removeEventListener('keydown',key);clearTimeout(skT);VX.stop();if(X.paused){X.paused=false;S.snd.mute(true);ac('resume')}if(S.snd)S.snd.end();
  try{S.scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const m of Object.values(S.M))m.dispose();R.dispose();R.forceContextLoss()}catch(x){}D.remove();done(e)};
 // one tap: Pause and Skip, for a few seconds. Paused: the clock stands still, and with it picture, titles and subtitles (all worked out from it); the sound machine itself is halted, so every sound stops
 // where it is and goes on from there. The buttons stay (Resume, Skip). Leaving the app or locking the phone pauses too, and it stays paused until Resume
 let skT=0,dirty=0;const ac=k=>{try{const a=G.AC(),p=a&&a[k]();if(p&&p.catch)p.catch(()=>{})}catch(e){}};
 const show=()=>{ct.classList.add('on');clearTimeout(skT);if(!X.paused)skT=setTimeout(()=>ct.classList.remove('on'),3500)};
 const pause=on=>{if(over||!X.ready||X.paused===on)return;X.paused=on;VX.hold(on);pa.textContent=on?'Resume':'Pause';ac(on?'suspend':'resume');X.now=performance.now();if(on)show();else{clearTimeout(skT);ct.classList.remove('on')}};
 const away=()=>pause(true),vis=()=>{if(document.hidden){S.snd.mute(true);away()}else{S.snd.mute(false);dirty=1}},key=e=>{if(e.code==='Escape')stop();else if((e.code==='Space'||e.code==='KeyP')&&!e.repeat){e.preventDefault();pause(!X.paused)}};X.pause=pause;
 D.addEventListener('pointerup',e=>{e.preventDefault();if(!ct.contains(e.target))show()});for(const k of ['click','pointerdown'])D.addEventListener(k,e=>e.stopPropagation());
 sk.addEventListener('click',e=>{e.stopPropagation();stop()});pa.addEventListener('click',e=>{e.stopPropagation();if(X.ready)pause(!X.paused)});R.domElement.addEventListener('webglcontextrestored',()=>{dirty=1});
 const listen=()=>{addEventListener('resize',size);document.addEventListener('visibilitychange',vis);addEventListener('pagehide',away);addEventListener('keydown',key)};if(!warm)listen();size();R.domElement.addEventListener('webglcontextlost',()=>{X.dead=1});
 // everything is built behind the black opening, a few milliseconds a frame; then every shot is drawn once out of sight, so none of them stutters when it comes
 const job=(function*(){yield*def.build(S);R.compile(S.scene,cam);yield;if(warm){const a=performance.now();while(warm&&performance.now()-a<900)yield 'w'}for(const s of sh)for(const c of s.cuts){set(s.t0+c.at+.05,true);draw();yield}{const a=performance.now();while(VJ.n&&performance.now()-a<4000)yield 'w'}X.i=-1;set(0,true)})(); // (at most 4 s for voices still on their way: then the subtitle alone)
 // a second scene that follows straight on: built and drawn once out of sight (into a tiny picture nobody sees) a few milliseconds a frame while the first one plays, most of it behind the black
 // titles. From then on it is simply more shots. If its time comes sooner than it is ready, the rest is done at once; if it can't be made, the opening ends where the first scene ends
 X.add=n=>{const d=C.scenes[n];if(over||X.next||!d)return;VX.load(vkeys(d));const k=sh.length,t0=at;put(d);X.len=at;const rt=new T.WebGLRenderTarget(64,32),N=X.next={t0,ready:0,most:0};N.job=(function*(){yield*d.build(S);for(let i=k;i<sh.length;i++)for(const c of sh[i].cuts){pose(sh[i],c.at+.05,sh[i].t0+c.at+.05,1e9);R.setRenderTarget(rt);R.render(S.scene,cam);R.setRenderTarget(null);yield}})();
  N.run=ms=>{const a=performance.now();try{do{const b=performance.now(),e=N.job.next().done;N.most=Math.max(N.most,performance.now()-b);if(e){N.ready=1;rt.dispose();return}}while(performance.now()-a<ms)}catch(e){console.error(e);R.setRenderTarget(null);sh.length=k;X.len=at=t0;N.ready=1}}};
 // the state of the whole scene at a time: everything is worked out from the clock, so any moment can be jumped to
 const L3=(a,b,k)=>a+(b-a)*k,EA={in:k=>k*k,out:k=>1-(1-k)*(1-k),io:k=>k*k*(3-2*k),lin:k=>k};
 // the picture of one moment: the camera, and whatever the scene does
 function pose(s,u,t,last){let c=s.cuts[0],n=0;s.cuts.forEach((q,j)=>{if(u>=q.at){c=q;n=j}});const e=s.cuts[n+1]?s.cuts[n+1].at:s.dur;U.uT.value=t;U.uWin.value.x=0;U.uFill.value.w=0;
  const k=EA[c.ease||'io'](Math.max(0,Math.min(1,(u-c.at-(c.wait||0))/((c.move||e-c.at)-(c.wait||0))))),[a,b,f,a2,b2,f2]=c.cam,m=(p,q)=>q?p.map((v,j)=>L3(v,q[j],k)):p;
  const p=c.path?c.path(k,u):m(a,a2),l=c.look?c.look(k,u):m(b,b2);cam.position.set(...p);cam.fov=2*Math.atan(Math.tan((f2?L3(f,f2,k):f)*Math.PI/360)/cam.aspect)*180/Math.PI;cam.near=c.near||.3;cam.updateProjectionMatrix();cam.lookAt(...l);cam.updateMatrixWorld();U.uCam.value.copy(cam.position);
  s.def.at(S,{name:s.name,n,u,v:u-c.at,k,t,last,cut:c});return n}
 function set(t,jump){if(X.next&&!X.next.ready&&t>=X.next.t0)X.next.run(1e9);let i=sh.findIndex(s=>t<s.t0+s.dur);if(i<0)i=sh.length-1;const s=sh[i],u=Math.min(s.dur,t-s.t0);let n=0;s.cuts.forEach((q,j)=>{if(u>=q.at)n=j});const id=i*10+n;
  X.t=t;X.u=u;if(id!==X.i||jump){X.i=id;X.last=u;if(!X.ready)X.last=1e9}pose(s,u,t,X.last);X.last=u;
  let bl=s.black?1:0;const fi=s.fin||0,fo=s.fout||0;if(fi&&u<fi)bl=1-u/fi;if(s.cut&&u>=s.cut)bl=1;if(fo&&u>s.dur-fo)bl=Math.max(bl,(u-s.dur+fo)/fo);bk.style.opacity=X.ready?bl:1;
  const lt=(s.titles||[]);while(tt.children.length<lt.length)el('',tt);[...tt.children].forEach((q,j)=>{const w=lt[j];if(!w){q.style.opacity=0;return}if(q.textContent!==w[2])q.textContent=w[2];q.style.opacity=Math.max(0,Math.min(1,(u-w[0])/.7,(w[1]-u)/.7))});
  const w=(s.lines||[]).find(q=>u>=q[0]&&u<q[1]),x=w?w[2]+'|'+w[3]:'';if(x!==X.sub){X.sub=x;sb.style.opacity=w?1:0;if(w&&X.ready&&!X.hold)VX.play(x);if(w){sb.textContent='';el('',sb,'b').textContent=w[2];sb.append(w[3])}}
  for(const q of ['wind','engine','pour','murmur','room']){const v=(s.snd||{})[q],r=typeof v==='function'?v(u):v||0;if(X.ready)S.snd.set(q,...(Array.isArray(r)?r:[r]))}}
 function draw(){R.render(S.scene,cam)}
 // one frame, from the game's own loop. Slow phones: the picture gets a little coarser instead of jerky
 X.frame=()=>{if(over)return;const now=performance.now(),dt=Math.min(.05,(now-(X.now||now))/1000);X.now=now;
  if(!X.ready){const a=now;try{while(performance.now()-a<14)if(job.next().done){X.ready=1;ld.remove();X.now=performance.now();break}}catch(e){console.error(e);stop(e)}return}
  if(X.hold)return;if(W<H&&matchMedia('(pointer:coarse)').matches)return VX.hold(true);if(!X.paused)VX.hold(false);
  if(X.paused){if(dirty){dirty=0;set(X.t);if(!sh[X.i/10|0].black)draw()}return}dirty=0; // resized or back from the background: the still picture once more
  X.fps.push(dt);if(X.fps.length>90){const m=X.fps.reduce((a,b)=>a+b)/X.fps.length;X.fps.length=0;if(m>.026&&dpr>1.01){dpr=Math.max(1,dpr-.5);size()}}
  if(X.t+dt>=X.len)return stop();try{set(X.t+dt);const bl=sh[X.i/10|0].black;if(!bl)draw();if(X.next&&!X.next.ready)X.next.run(bl?9:2)}catch(e){console.error(e);stop(e)}};
 X.name=name;X.most=0;X.run=ms=>{if(over||X.ready)return;const a=performance.now();try{do{const b=performance.now(),q=job.next();X.most=Math.max(X.most,performance.now()-b);if(q.done){X.ready=1;ld.remove();return}if(q.value==='w')return}while(performance.now()-a<ms)}catch(e){console.error(e);X.dead=1}};
 X.go=f=>{done=f;warm=0;S.snd=C.sound(G.AC(),G.out());D.style.display='';listen();size();X.now=performance.now();if(X.ready){X.i=-1;set(0,true)}};
 X.seek=t=>{X.hold=1;X.i=-1;set(t,true);draw()};X.stop=stop;return X};
})();
