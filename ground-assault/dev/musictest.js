// GA v0.11.1: music in a real browser with real taps. Each part has its own page; the songs are the game's own files.
const K=require('./kit');const only=process.argv[2];let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(x!==undefined?' '+(typeof x==='string'?x:JSON.stringify(x)):''))};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ST=`(()=>{const M=GA.MUS;return {live:M.d.filter(d=>d.live).map(d=>d.f),cur:M.cur&&M.cur.f,t:M.cur?+M.cur.el.currentTime.toFixed(2):-1,paused:M.cur?M.cur.el.paused:null,n:M.d.length,fix:M.fix,
 lv:M.d.map(d=>[d.f,d.gain?+d.gain.gain.value.toFixed(2):null]),snd:M.d.some(d=>{if(!d.an)return false;const b=new Float32Array(256);d.an.getFloatTimeDomainData(b);return b.some(v=>v!==0)})}})()`;
const isB=f=>/^battle/.test(f||'');
(async()=>{const br=await K.chromium.launch();
 const st=(p)=>p.evaluate(ST),till=async(p,fn,ms=9000)=>{const t=Date.now();let s;do{s=await st(p);if(fn(s))return s;await wait(100)}while(Date.now()-t<ms);return s};
 const go=async p=>{await p.tap('#go');await p.evaluate(()=>{GA.hold(1);GA.E.slice().forEach(GA.drop)})}; // nobody to die to
 const parts={
 async direct(){const {page:p,errs,ctx}=await K.open(br,{w:667,h:375});let s=await st(p);ok('nothing before the first tap',!s.cur,s.cur);
  await p.tap('#desc');s=await till(p,s=>s.t>.5&&s.snd);ok('menu: the title theme plays, with sound, after a tap',s.cur==='title-theme.mp3'&&s.t>.5&&s.snd,s.lv);
  await go(p);s=await till(p,s=>isB(s.cur)&&s.t>.3&&s.live.length===1&&s.n<=2&&!s.lv.some(l=>/title/.test(l[0])));ok('match: a battle song plays, the title has gone',isB(s.cur)&&s.t>.3&&!s.lv.some(l=>/title/.test(l[0])),s.lv);
  let both=0,same=0,mid=null;for(let i=0;i<8;i++){const was=await till(p,s=>!s.paused&&s.t>1.2&&s.n===2,9000);
   await p.evaluate(()=>{const a=GA.MUS.cur.el;a.currentTime=a.duration-3});const n=await till(p,s=>s.cur!==was.cur,6000);await wait(1000);const m=await st(p);
   if(m.lv.length>=2&&m.lv.every(l=>l[1]>.2&&l[1]<.8))both++;mid=m.lv;if(n.cur===was.cur)same++}
  const L=await p.evaluate(()=>GA.MUS.played.filter(f=>f!=='title-theme.mp3'));ok('9 songs one after another, never the same twice running',L.length>=9&&same===0&&L.every((f,i)=>!i||f!==L[i-1]),L.map(f=>f.slice(12,-4)));
  ok('every song seen',new Set(L).size===4,new Set(L).size);ok('crossfades: a second in, both songs are half way',both>=7,{both,mid});
  await p.evaluate(()=>{document.getElementById('pbtn').click()});await wait(300);const a=await st(p);ok('the pause screen keeps the battle song',isB(a.cur),a.cur);
  await p.tap('#quit');await wait(400);await p.evaluate(()=>{const b=document.getElementById('smC');if(b&&b.offsetParent)b.click()});s=await till(p,s=>/title/.test(s.cur)&&s.t>.3&&s.live.length===1&&s.snd);ok('back on the menu: the title theme',/title/.test(s.cur)&&s.snd,s.lv);
  ok('no console errors',!errs.length,errs);await ctx.close()},
 async settings(){const {page:p,errs,ctx}=await K.open(br,{w:667,h:375});await p.tap('#setO');await till(p,s=>s.t>.3);
  const set=(id,v)=>p.evaluate(([id,v])=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))},[id,v]),g=()=>p.evaluate(()=>[GA.MUSB.gain.value,GA.SFXB.gain.value].map(v=>+v.toFixed(2)));
  ok('volumes start at 50% and 100%',''+await g()==='0.5,1',await g());await set('sMus',20);await set('sSfx',0);await wait(100);ok('the sliders set the two volumes',''+await g()==='0.2,0',await g());
  const fit=await p.evaluate(()=>{const b=document.querySelector('#set .box'),r=b.getBoundingClientRect(),q=[...b.querySelectorAll('button,input')].map(e=>e.getBoundingClientRect());return {over:b.scrollHeight-b.clientHeight,in:r.top>=0&&r.bottom<=innerHeight,min:Math.min(...q.map(r=>r.height))}});ok('Settings fits 667x375 without scrolling',fit.over<=0&&fit.in&&fit.min>=40,fit);
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
  await p.tap('#tMus');await wait(500);let s=await st(p);ok('Music off: silent',!s.cur&&!s.live.length,s.live);await p.tap('#setX');await go(p);await wait(900);s=await st(p);ok('Music off stays silent in a match',!s.cur);
  const sv=await p.evaluate(()=>JSON.parse(localStorage.getItem('ga-settings')));ok('saved',sv.music===false&&sv.mus===.2&&sv.sfx===0,sv);
  await p.reload();await p.waitForFunction(()=>window.GA&&GA.READY&&(!GA.BG||GA.BG.all),null,{timeout:60000});await p.tap('#setO');await wait(300);
  ok('kept after a reload',await p.evaluate(()=>[sMus.value,sSfx.value,tMus.textContent].join())==='20,0,Off');await p.tap('#tMus');s=await till(p,s=>s.t>.3);ok('Music on again: plays',/title/.test(s.cur)&&s.t>.3,s.cur);
  await p.evaluate(()=>localStorage.setItem('ga-settings','{"mus":"loud","sfx":7,"music":3}'));await p.reload();await p.waitForFunction(()=>window.GA&&GA.READY&&(!GA.BG||GA.BG.all),null,{timeout:60000});ok('bad saved values fall back',await p.evaluate(()=>[GA.SET.mus,GA.SET.sfx,GA.SET.music].join())==='0.5,1,true');
  ok('no console errors',!errs.length,errs);await ctx.close()},
 async embedded(){await K.serve();const ctx=await br.newContext({viewport:{width:667,height:375},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(''+e));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  await p.route('**/host.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><script>window.msgs=[];addEventListener("message",e=>msgs.push(e.data.ga))</script><iframe allow="fullscreen; autoplay" style="border:0;width:667px;height:375px" src="/index.html?test"></iframe>'}));
  await p.goto(`http://localhost:${K.port()}/host.html`);await wait(500);const f=p.frames()[1];await f.waitForFunction(()=>window.GA&&GA.READY&&(!GA.BG||GA.BG.all),null,{timeout:60000});await f.tap('#desc');await wait(1500);
  let s=await st(f);ok('embedded menu: nothing plays, no song loaded',!s.cur&&s.n===0,s);await f.tap('#go');s=await till(f,s=>isB(s.cur)&&s.t>.3&&s.snd);ok('embedded match: battle music',isB(s.cur)&&s.snd,s.lv);
  await f.evaluate(()=>document.getElementById('pbtn').click());await f.tap('#quit');await wait(400);await f.evaluate(()=>{const b=document.getElementById('smC');if(b&&b.offsetParent)b.click()});await wait(1500);s=await st(f);ok('embedded, after the match: silent again',!s.cur&&!s.live.length,s);
  ok('messages to the page around it',JSON.stringify(await p.evaluate(()=>msgs)).includes('"match-start","match-end"'),await p.evaluate(()=>msgs));ok('no console errors',!errs.length,errs);await ctx.close()},
 async broken(){const net=e=>!/Failed to load resource/.test(e);
  K.kit.audio=n=>n==='battle-song-1.mp3'||n==='battle-song-metal.mp3'?404:n==='battle-song-viking.mp3'?'hang':0;let {page:p,errs,ctx}=await K.open(br);await p.evaluate(()=>{GA.MUS.stuck=1.2;GA.SET.map='rift'});await go(p);
  let s=await till(p,s=>s.cur==='battle-song-2.mp3'&&s.t>1.2,20000);ok('two missing songs and one that never arrives are skipped',s.cur==='battle-song-2.mp3'&&s.t>1.2,s);
  await p.evaluate(()=>{const a=GA.MUS.cur.el;a.currentTime=a.duration-3});await wait(4000);s=await till(p,s=>s.cur==='battle-song-2.mp3'&&s.t>1,25000);ok('and it comes back to the one that works',s.t>1,s.fix);
  ok('no script errors',!errs.filter(net).length,errs.filter(net));await ctx.close();
  K.kit.audio=()=>404;({page:p,errs,ctx}=await K.open(br));await p.tap('#desc');await wait(500);await go(p);await wait(4000);let a=await p.evaluate(()=>GA.MUS.played.length);await wait(3000);let b=await p.evaluate(()=>GA.MUS.played.length);
  ok('every song missing: a few tries, then quiet, the match runs',a>=4&&a<=6&&a===b&&await p.evaluate(()=>GA.state==='play'),{a,b});ok('no script errors',!errs.filter(net).length,errs.filter(net));await ctx.close();
  K.kit.audio=null;({page:p,errs,ctx}=await K.open(br));await ctx.setOffline(true);await p.tap('#desc');await wait(300);await go(p);await wait(1500);s=await st(p);ok('offline: silent, no errors at all',!s.cur&&!errs.length,errs);
  await ctx.setOffline(false);s=await till(p,s=>isB(s.cur)&&s.t>.3,12000);ok('back online: the music starts by itself',isB(s.cur)&&s.t>.3,s.cur);await ctx.close()}};
 for(const k in parts)if(!only||only===k){console.log('--',k);try{await parts[k]()}catch(e){ok(k+' ran',false,String(e).slice(0,300))}}
 await br.close();K.close();console.log(bad?'FAILED '+bad:'ALL OK');process.exit(bad?1:0)})();
