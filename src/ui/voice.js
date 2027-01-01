/* ---------- Who speaks in the campaign (v3.43) ----------
   Mission 2's lines (M2L in src/ui/mission2.js) all come over a radio: a sound made in code, no spoken words. The player is shared with
   ground-assault/ (its CAMPAIGN.md, "Voices") and can still play a recorded clip. Between the two marks: written by tools/voices/make.py from tools/voices/lines.json and player.js, never by hand. */
/*<voices>*/
const VOT={};
// Plays what is heard when somebody speaks in the campaign. This text is tools/voices/player.js: make.py copies it, with the table VOT above it ("speaker|words": [file, seconds]), into
// ground-assault/index.html and src/ui/voice.js. Change it there and run make.py --tables. E: dir (where the clips are), ctx() (the page's AudioContext, once a tap has started it), out() (the gain
// the voices go into), duck() (the gain every other sound and the music go through: a third lower while a clip speaks), radio (1: every line of this page comes over a radio).
// A line with a clip (a recording of a real person; there is none now) plays it. Without one, a line over a radio, whose speaker is marked "(radio)", makes the wordless sound of radioPcm; anyone
// else is silent: play() gives 0 and only the subtitle stands. A clip that is missing or not loaded yet counts as none.
// radioPcm: a soldier's radio with no word in it: a buzz through two vowels that change with every syllable, squeezed, 450 to 2,600 Hz, static under it, a click before and a soft burst after.
// RMEN: pitch in Hz, seconds a syllable, how much of that sounds, how uneven (0 to 1). '' is anyone else
const RLOUD=.028,RMEN={Dravec:[82,.235,.80,.04],Petrov:[104,.165,.52,.10],Dunn:[118,.185,.74,.30],Soldier:[148,.145,.70,.14],'':[130,.170,.70,.14]},
syllables=w=>{w=w.toLowerCase().replace(/[^a-z]/g,'').replace(/^(may|some)be/,'$1bi').replace(/([^aeiouy]|[aeiou]r)e$/,'$1').replace(/([^aeiousxzc])es$/,'$1').replace(/([^aeioudt])ed$/,'$1');return Math.max(1,(w.match(/[aeiouy]+/g)||[]).length)},
radioPcm=(who,words,sr)=>{const [hz,pace,duty,odd]=RMEN[who]||RMEN[''];let h=7;for(const c of who+words)h=h*31+c.charCodeAt(0)|0;const rnd=()=>(h=Math.imul(h,1103515245)+12345|0,(h>>>16&32767)/16384-1);
 // the syllables: [start, end, pitch at its start, at its end, which vowel]
 const S=[];let t=.08;for(const q of words.match(/[^.?!]+[.?!]*/g)){const a=S.length,n=q.split(/\s+/).reduce((n,w)=>n+(/[a-z]/i.test(w)?syllables(w):0),0);let i=0;
  for(const w of q.split(/\s+/)){if(!/[a-z]/i.test(w))continue;for(let k=syllables(w);k--;i++){const l=pace*(1+odd*rnd()*.6),p=1.06-.12*i/n+odd*rnd()*.25;S.push([t,t+l*duty,p,p*.97,(h>>>8)%6]);t+=l}if(/,$/.test(w))t+=.12}
  if(S.length>a){const e=S[S.length-1];if(/\?/.test(q)){e[2]=1.04;e[3]=1.42}else{e[2]=.94;e[3]=.72}t+=.27}}
 const end=S.length?S[S.length-1][1]+.05:.1,N=Math.ceil((end+.14)*sr),x=new Float32Array(N),VW=[[560,1150],[480,1750],[640,1020],[460,2050],[520,900],[500,1500]],A=[0,0],B=[0,0];let ph=0,f=hz,env=0,i=0,v0=500,v1=1400;
 for(let k=0;k<N;k++){const T=k/sr;while(i<S.length-1&&T>=S[i+1][0])i++;const s=S[i]||[9,9,1,1,0],on=T>=s[0]&&T<s[1],u=Math.min(1,Math.max(0,(T-s[0])/(s[1]-s[0]))),n=rnd();
  f+=(hz*(s[2]+(s[3]-s[2])*u)-f)*60/sr;ph=(ph+f/sr)%1;env+=((on?1:0)-env)*(on?80:55)/sr;v0+=(VW[s[4]][0]-v0)*35/sr;v1+=(VW[s[4]][1]-v1)*35/sr;const src=ph*2-1+n*.12;let y=0;
  for(const [Z,F,Q,G] of [[A,v0,4,1.2],[B,v1,6,.9]]){const c=2*Math.sin(Math.PI*F/sr);Z[1]+=c*Z[0];Z[0]+=c*(src-Z[1]-Z[0]/Q);y+=Z[0]*G}
  y=Math.tanh(y*env*1.6);x[k]=y*.8+n*(T<.012?.9:T>end?.42*Math.exp((end-T)/.035):.035)}
 for(const [hp,F] of [[1,450],[1,450],[0,2600],[0,2600]]){const w=2*Math.PI*F/sr,c=Math.cos(w),a=Math.sin(w)/1.414,g=1/(1+a),b=(hp?1+c:1-c)/2*g;let x1=0,x2=0,y1=0,y2=0;for(let k=0;k<N;k++){const z=x[k],y=b*(z+x2)+(hp?-2:2)*b*x1+2*c*g*y1-(1-a)*g*y2;x2=x1;x1=z;y2=y1;y1=y;x[k]=y}}
 // every man equally loud while he speaks
 let pw=0,pn=1;for(const [a,b] of S)for(let k=a*sr|0;k<b*sr;k++){pw+=x[k]*x[k];pn++}const g=RLOUD/Math.sqrt(pw/pn||1);for(let k=0;k<N;k++)x[k]*=g*Math.min(1,(N-k)/(.01*sr));return x};
try{localStorage.removeItem('extinctionEvent.voices')}catch(e){} // v3.42's switch "Voices" is gone: nothing may stay off because of it
const makeVox=E=>{const B={},RB={},LOW=.64;let cur=null;
 const dec=b=>{const a=E.ctx();if(!a||!b.raw)return null;const r=b.raw;b.raw=null;return new Promise((y,n)=>{const p=a.decodeAudioData(r,y,n);if(p&&p.catch)p.catch(n)}).then(d=>{b.buf=d})};
 const duck=v=>{const d=E.duck(),a=E.ctx();if(d&&a)try{d.gain.cancelScheduledValues(a.currentTime);d.gain.setTargetAtTime(v,a.currentTime,v<1?.07:.22)}catch(e){}};
 const cut=c=>{const a=E.ctx(),s=c.s;c.s=null;if(!s)return;s.onended=null;try{c.g.gain.cancelScheduledValues(a.currentTime);c.g.gain.setTargetAtTime(0,a.currentTime,.003);s.stop(a.currentTime+.015)}catch(e){}};
 const go=c=>{const a=E.ctx(),s=c.s=a.createBufferSource(),g=c.g=a.createGain();s.buffer=c.b;g.gain.value=c.vol();s.connect(g);g.connect(E.out());s.onended=()=>{if(c.s===s){c.s=null;s.disconnect();g.disconnect();if(cur===c){cur=null;duck(1)}}};c.t=a.currentTime;s.start(0,Math.min(c.off,c.b.duration));if(!c.r)duck(LOW)};
 const V={cur:()=>cur&&cur.k,log:[],
  // gives {n}: how many of them are still on their way
  load(L){const J={n:0};for(const k of L){if(!VOT[k]||B[k]&&!B[k].bad)continue;const b=B[k]={};J.n++;fetch(E.dir+VOT[k][0]+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(r=>{b.raw=r;return dec(b)}).catch(()=>{b.bad=1}).then(()=>{J.n--})}return J},
  keys:p=>Object.keys(VOT).filter(k=>VOT[k][0].startsWith(p)),
  // k: "speaker|words". vol: how loud (0 to 1) at this moment, for someone who stands somewhere. Gives the seconds it is heard
  play(k,vol){V.stop();const a=E.ctx();if(!a||!E.out())return 0;let b=B[k]&&B[k].buf,r=0;if(!b){if(B[k]){const p=dec(B[k]);if(p)p.catch(()=>{B[k].bad=1})}const [,who,rad,words]=/^(.*?)( \(radio\))?\|(.*)$/.exec(k)||[];if(!words||!rad&&!E.radio)return 0;
    try{r=1;if(!(b=RB[k])){const d=radioPcm(who,words,24000);b=a.createBuffer(1,d.length,24000);b.getChannelData(0).set(d);RB[k]=b}}catch(e){return 0}}
   if(a.state!=='running')try{const p=a.resume();if(p&&p.catch)p.catch(()=>{})}catch(e){}
   cur={k,r,b,off:0,vol:vol||(()=>1)};try{go(cur)}catch(e){cur=null;duck(1);return 0}V.log.push(k);return b.duration},
  // pause and go on where it was
  hold(v){const c=cur,a=E.ctx();if(!c||!a)return;if(v&&c.s){c.off+=Math.max(0,a.currentTime-c.t);cut(c);duck(1)}else if(!v&&!c.s)go(c)},
  stop(){const c=cur;cur=null;if(c){cut(c);duck(1)}},
  tick(){const c=cur,a=E.ctx();if(c&&c.s)c.g.gain.setTargetAtTime(c.vol(),a.currentTime,.1)}};return V};
/*</voices>*/
const VOX = makeVox({ radio: 1, dir: 'ground-assault/campaign/voice/', ctx: () => SND.ctx, out: () => SND.voxBus, duck: () => SND.duck });
