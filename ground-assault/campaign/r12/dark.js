// Solo Op campaign, mission 1: the dark of "Lights out" and the light on Crowe's helmet. No lamp of the engine's is used (one more would make every material on the phone be built anew): the last line of
// each material's own drawing asks where the point lies. The hospital is drawn times deep blue, and lit again by the beam, a clear round one where the player
// looks, and by up to four small lights: 0 a rebel's lamp (a cone; it can shine through one hole in a wall, and only through it), 1 a fire, 2 a lamp that flickers, 3 the flash of a gun.
(()=>{
const C=window.GACAMP=window.GACAMP||{scenes:{}};
C.dark=G=>{if(C.dk)return C.dk;const {THREE,cam,renderer,MAPC}=G,V4=THREE.Vector4,V3=THREE.Vector3,z4=()=>[0,1,2,3].map(()=>new V4());
 const U={dkA:{value:new V4()},dkR:{value:new V4(1,1,1,1)},dkC:{value:cam.matrixWorld},dkB:{value:new V3(.15,.205,.40)},dkL:{value:z4()},dkK:{value:z4()},dkD:{value:z4()},dkH:{value:new V4()},dkH2:{value:new V4()}};
 // dkA: how dark (0-1), the beam (0-1). dkR: the picture's size, the half angles' tangents. dkL: place and reach. dkK: colour. dkD: which way and how narrow (w -1: all round). dkH: the hole's wall
 // (1 along x or 2 along z, where it runs, from, to), dkH2.x its top
 const HEAD='uniform vec4 dkA,dkR;uniform mat4 dkC;uniform vec3 dkB;uniform vec4 dkL[4],dkK[4],dkD[4],dkH,dkH2;\n',
  BODY=`#include <fog_fragment>
 if(dkA.x>.001){float dkz=1./gl_FragCoord.w;vec2 dkn=(gl_FragCoord.xy/dkR.xy*2.-1.)*dkR.zw;vec3 dkw=(dkC*vec4(dkn*dkz,-dkz,1.)).xyz;
  {float dkr=length(dkn);vec3 dkl=dkB+vec3(1.02,1.,.93)*dkA.y*(1.-smoothstep(.47,.515,dkr))*(1.-.22*smoothstep(.0,.47,dkr))/(1.+pow(dkz/19.,2.6));
   for(int i=0;i<4;i++){float r=dkL[i].w;if(r>0.){vec3 d=dkL[i].xyz-dkw;float l=length(d);if(l<r){float a=1.-l/r;a=min(1.,a*1.7);float c=dot(-d/max(l,.001),dkD[i].xyz);if(dkD[i].w>-.99)a*=smoothstep(dkD[i].w,dkD[i].w+.025,c);
     if(i==0&&dkH.x>.5){float p0=dkH.x<1.5?dkL[0].z:dkL[0].x,p1=dkH.x<1.5?dkw.z:dkw.x,t=(dkH.y-p0)/(p1-p0+.0001);if(t>0.&&t<.97){vec3 q=mix(dkL[0].xyz,dkw,t);float u=dkH.x<1.5?q.x:q.z;if(u<dkH.z||u>dkH.w||q.y>dkH2.x)a=0.;}}
     dkl+=dkK[i].xyz*a;}}}
   gl_FragColor.rgb*=mix(vec3(1.),min(dkl,vec3(1.12)),dkA.x);}}`;
 const patch=(m,base,k)=>{m.onBeforeCompile=s=>{if(base)base(s);Object.assign(s.uniforms,U);s.fragmentShader=HEAD+s.fragmentShader.replace('#include <fog_fragment>',BODY)};m.customProgramCacheKey=()=>'dk'+k;return m};
 // a dark twin of a material, the same in the light
 const TW=new Map(),DT=new Set(),twin=m=>{let t=TW.get(m);if(!t){const em=!!m.userData.em;t=m.clone();if(m.isShaderMaterial)t=m;else patch(t,em?G.emSh:null,em?'e':'p');DT.add(t);TW.set(m,t)}return t};
 const D=MAPC.clinic,DK={U,twin,patch,on:0,
  // the people and the things of the mission always wear the twin; the building and the player's own arms and gun only while it is dark
  em:twin(G.em(0)),
  dress(){if(!DK.worn)DK.worn=new Map();const f=o=>{if(!o.isMesh||!o.material||Array.isArray(o.material)||DT.has(o.material))return;DK.worn.set(o,o.material);o.material=twin(o.material)};for(const o of D.G.children)if(o.userData.ck!=null)f(o);for(const o of D.em[1])if(o.material.color&&o.material.color.getHex()===0x101a30)f(o);G.gun.traverse(f)},
  undress(){if(!DK.worn)return;for(const [o,m] of DK.worn)if(o.material===twin(m))o.material=m;DK.worn=null},
  // v: the dark itself; the red strips along the walls and the night shutters go with it
  set(v){DK.on=v?1:0;if(v)DK.dress();else{DK.undress();U.dkA.value.set(0,0,0,0);DK.lamp(0);DK.lamp(1);DK.lamp(2);DK.lamp(3)}for(const o of D.em[1])o.visible=!!v;D.cz=-9},
  strips(v){for(const o of D.em[1])o.visible=!!v},level(k,beam){U.dkA.value.x=k;U.dkA.value.y=beam},
  // a light: place, reach, colour, and for a cone which way [x,y,z] and the cosine of its half angle
  lamp(i,x,y,z,r,c,d,w){U.dkL.value[i].set(x||0,y||0,z||0,r||0);if(!r)return;U.dkK.value[i].set(c[0],c[1],c[2],0);if(d)U.dkD.value[i].set(d[0],d[1],d[2],w);else U.dkD.value[i].set(0,1,0,-1)},
  // the hole lamp 0 shines through: 'h' a wall along x at z=p, 'v' along z at x=p, from u0 to u1, up to y. Nothing: no wall between
  hole(ax,p,u0,u1,y){if(ax)U.dkH.value.set(ax==='h'?1:2,p,u0,u1);else U.dkH.value.set(0,0,0,0);U.dkH2.value.x=y||0},
  tick(){if(!DK.on)return;const s=renderer.getDrawingBufferSize(DK.v2||(DK.v2=new THREE.Vector2())),t=Math.tan(cam.fov*Math.PI/360);U.dkR.value.set(s.x,s.y,t*cam.aspect,t)},
  // every program of the dark, made ahead of time so that nothing stutters when the lamps go
  *warm(){const g=new THREE.PlaneGeometry(.01,.01),S=new Set(),L=[];g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(12),3));for(const o of D.G.children)if(o.material&&o.userData.ck!=null)S.add(o.material);for(const o of D.em[1])S.add(o.material);G.gun.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material))S.add(o.material)});
   for(const m of S){if(DT.has(m))continue;const o=new THREE.Mesh(g,twin(m));o.position.set(0,-40,0);G.scene.add(o);L.push(o);try{renderer.compile(G.scene,cam)}catch(e){}yield}for(const o of L)G.scene.remove(o);g.dispose()}};
 return C.dk=DK};
})();
