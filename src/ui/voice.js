/* ---------- The campaign's voices (v3.42) ----------
   Recorded clips in ground-assault/campaign/voice/, shared with ground-assault/ (its CAMPAIGN.md, "Voices"); here mission 2's radio lines
   (src/ui/mission2.js). Between the two marks: written by tools/voices/make.py from tools/voices/lines.json and player.js, never by hand. */
/*<voices>*/
const VOT={
"Petrov|That's a tractor.":["m2-rts-petrov-tractor.e33b8987",1.37],
"Soldier|They're growing tomatoes up here.":["m2-rts-soldier-tomatoes.1e906a64",1.9],
"Dunn|Any good?":["m2-rts-dunn-good.ccb2034b",0.59],
"Soldier|Yeah.":["m2-rts-soldier-yeah.bca3438b",0.41],
"Soldier|That's a drill.":["m2-rts-soldier-drill.2d47fc2a",1.12],
"Dunn|They found ice.":["m2-rts-dunn-ice.78d9914c",0.78],
"Dravec|Cap it.":["m2-rts-dravec-cap.43b40339",0.8]};
// Plays the campaign's recorded voices. This text is tools/voices/player.js: make.py copies it, with the table VOT above it ("speaker|words": [file, seconds]), into ground-assault/index.html and
// src/ui/voice.js. Change it there and run make.py --tables. E: dir (where the clips are), ctx() (the page's AudioContext, once a tap has started it), out() (the gain the voices go into), duck() (the
// gain every other sound and the music go through: a third lower while someone speaks).
// A clip that is missing, not loaded yet or switched off only means silence: play() then gives 0 and the subtitle stands as long as it always did.
const VOICE_KEY='extinctionEvent.voices',makeVox=E=>{const B={},LOW=.64;let cur=null;
 const on=()=>{try{return localStorage.getItem(VOICE_KEY)!=='0'}catch(e){return true}};
 const dec=b=>{const a=E.ctx();if(!a||!b.raw)return null;const r=b.raw;b.raw=null;return new Promise((y,n)=>{const p=a.decodeAudioData(r,y,n);if(p&&p.catch)p.catch(n)}).then(d=>{b.buf=d})};
 const duck=v=>{const d=E.duck(),a=E.ctx();if(d&&a)try{d.gain.cancelScheduledValues(a.currentTime);d.gain.setTargetAtTime(v,a.currentTime,v<1?.07:.22)}catch(e){}};
 const cut=c=>{const a=E.ctx(),s=c.s;c.s=null;if(!s)return;s.onended=null;try{c.g.gain.cancelScheduledValues(a.currentTime);c.g.gain.setTargetAtTime(0,a.currentTime,.003);s.stop(a.currentTime+.015)}catch(e){}};
 const go=c=>{const a=E.ctx(),s=c.s=a.createBufferSource(),g=c.g=a.createGain();s.buffer=c.b;g.gain.value=c.vol();s.connect(g);g.connect(E.out());s.onended=()=>{if(c.s===s){c.s=null;s.disconnect();g.disconnect();if(cur===c){cur=null;duck(1)}}};c.t=a.currentTime;s.start(0,Math.min(c.off,c.b.duration));duck(LOW)};
 const V={on,cur:()=>cur&&cur.k,log:[],
  set(v){try{localStorage.setItem(VOICE_KEY,v?'1':'0')}catch(e){}if(!v)V.stop()},
  // gives {n}: how many of them are still on their way
  load(L){const J={n:0};for(const k of L){if(!VOT[k]||B[k]&&!B[k].bad)continue;const b=B[k]={};J.n++;fetch(E.dir+VOT[k][0]+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(r=>{b.raw=r;return dec(b)}).catch(()=>{b.bad=1}).then(()=>{J.n--})}return J},
  keys:p=>Object.keys(VOT).filter(k=>VOT[k][0].startsWith(p)),
  // k: "speaker|words". vol: how loud (0 to 1) at this moment, for someone who stands somewhere. Gives the clip's seconds
  play(k,vol){V.stop();const b=B[k],a=E.ctx();if(!b||!a||!E.out()||!on())return 0;if(!b.buf){const p=dec(b);if(p)p.catch(()=>{b.bad=1});return 0}if(a.state!=='running')try{const p=a.resume();if(p&&p.catch)p.catch(()=>{})}catch(e){}
   cur={k,b:b.buf,off:0,vol:vol||(()=>1)};try{go(cur)}catch(e){cur=null;duck(1);return 0}V.log.push(k);return b.buf.duration},
  // pause and go on where it was
  hold(v){const c=cur,a=E.ctx();if(!c||!a)return;if(v&&c.s){c.off+=Math.max(0,a.currentTime-c.t);cut(c);duck(1)}else if(!v&&!c.s)go(c)},
  stop(){const c=cur;cur=null;if(c){cut(c);duck(1)}},
  tick(){const c=cur,a=E.ctx();if(c&&c.s)c.g.gain.setTargetAtTime(c.vol(),a.currentTime,.1)}};return V};
/*</voices>*/
const VOX = makeVox({ dir: 'ground-assault/campaign/voice/', ctx: () => SND.ctx, out: () => SND.voxBus, duck: () => SND.duck });
