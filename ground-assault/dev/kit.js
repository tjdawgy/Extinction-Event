// headless kit for Ground Assault: serve the folder, open a page at 844x390 with touch, start a match, drive the sim fast
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.env.GA_ROOT||require('path').join(__dirname,'..');
const SONGS=path.join(__dirname,'../../assets/audio'); // GA v0.11.1: the game's songs at /assets/audio, with ranges (kit.audio: a test's own answer, f => 404 | 'hang' | undefined)
let srv=null,PORT=0;const X={audio:null,page:null};
function song(q,r){const n=path.basename(q.url.split('?')[0]),w=X.audio&&X.audio(n);if(w==='hang')return;if(w){r.writeHead(w);r.end();return}
 fs.readFile(path.join(SONGS,n),(e,d)=>{if(e){r.writeHead(404);r.end();return}const m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||''),a=m?+m[1]:0,b=m&&m[2]?+m[2]:d.length-1;
  r.writeHead(m?206:200,{'content-type':'audio/mpeg','accept-ranges':'bytes','content-length':b-a+1,...(m?{'content-range':`bytes ${a}-${b}/${d.length}`}:{})});r.end(d.subarray(a,b+1))})}
async function serve(){if(srv)return;srv=http.createServer((q,r)=>{if(q.url.startsWith('/assets/audio/'))return song(q,r);if(q.url.startsWith('/__frame')){r.writeHead(200,{'content-type':'text/html'});r.end(FRAME);return}let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(X.page&&f.endsWith('index.html')?X.page:d)})});await new Promise(ok=>srv.listen(0,ok));PORT=srv.address().port}
// (GA v0.15.2) opts.ios: a stand-in for a phone's strictest WebGL: 1 = WebGL 2 with no extensions, points at most 1 px, no stencil buffer, mediump shaders;
// 2 = the same on WebGL 1 (no instancing, no 32-bit indices).
const IOS=v=>{const G=HTMLCanvasElement.prototype.getContext;window.IOSN={ext:0,med:0,inst:0};HTMLCanvasElement.prototype.getContext=function(t,o){if(!/webgl/.test(t))return G.call(this,t,o);if(v===2&&t==='webgl2')return null;const g=G.call(this,t,Object.assign({},o,{stencil:false}));if(!g||g._ios)return g;g._ios=1;
  g.getExtension=()=>{IOSN.ext++;return null};g.getSupportedExtensions=()=>[];const P=g.getParameter.bind(g);g.getParameter=k=>k===g.ALIASED_POINT_SIZE_RANGE?new Float32Array([1,1]):P(k);
  const S=g.shaderSource.bind(g);g.shaderSource=(sh,src)=>{IOSN.med++;S(sh,src.replace(/precision highp (float|int)/g,'precision mediump $1'))};
  if(g.drawElementsInstanced)for(const k of ['drawElementsInstanced','drawArraysInstanced'])g[k]=()=>{IOSN.inst++};return g}};
// (GA v0.19.1) waits until everything has been built behind the menu
async function open(browser,opts={}){await serve();const ctx=await browser.newContext({viewport:{width:opts.w||844,height:opts.h||390},hasTouch:opts.touch!==false,isMobile:opts.touch!==false,deviceScaleFactor:opts.dsf||1});
 if(opts.ios)await ctx.addInitScript(IOS,opts.ios);const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await page.goto(`http://localhost:${PORT}/index.html?test`);await page.waitForFunction(()=>window.GA&&GA.READY&&(!GA.BG||GA.BG.all),null,{timeout:30000}).catch(e=>{throw new Error('the page did not start: '+errs.slice(0,3).join(' | ')+' '+e.message.slice(0,60))});return {page,ctx,errs}}
// (GA v0.10) up: 0 real upgrade cards, 1 (default) the pick is skipped, so runs compare with older versions, 2 a random card each time
async function deploy(page,map,foe,up=1){await page.evaluate(([m,f,up])=>{GA.U.auto=up;document.querySelector(`#pMap button[data-v=${m}]`).click();document.querySelector(`#pFoe button[data-v=${f}]`).click();document.getElementById('go').click()},[map,foe,up]);await page.waitForFunction(()=>GA.state==='play');}
// in-page bot: god mode, shoots the nearest enemy it can see within range (dps), moves between posts
const BOT=`window.BOT=window.BOT||{acc:0,post:null,postT:0,ws:{},kills:0};
window.botRun=function(sec,o){o=o||{};const B=BOT,dt=1/30,V=new GA.THREE.Vector3();const n=Math.round(sec/dt);
 for(let i=0;i<n&&GA.state==='play';i++){GA.P.hp=100;
  if(o.posts&&((B.postT-=dt)<=0||(GA.map.lvl&&GA.hzAtL(GA.P.x,GA.P.z,GA.P.y)&&B.postT<28))){B.postT=o.hold||30;const p=o.posts[Math.random()*o.posts.length|0];GA.P.x=p[0];GA.P.z=p[1];GA.P.y=p[2];GA.P.vy=0}
  if(o.fixed){GA.P.x=o.fixed[0];GA.P.z=o.fixed[1];GA.P.y=o.fixed[2];GA.P.vy=0}
  if((B.acc+=dt)>=.1){B.acc=0;let best=null,bd=o.range||26;for(const e of GA.E){if(e.rise<1)continue;const d=Math.hypot(e.x-GA.P.x,e.z-GA.P.z,e.y-GA.P.y);if(d<bd&&(GA.losTo(e)||e.see||e.seeP)){bd=d;best=e}}
   if(best){GA.P.yaw=Math.atan2(GA.P.x-best.x,GA.P.z-best.z);GA.hurtEnemy(best,(o.dps||110)*.1,V.set(best.x,best.y+1,best.z));if(best.hp<=0)B.kills++}}
  const w=GA.W.n;GA.step(1,dt);if(GA.W.n!==w)B.ws[GA.W.n]=GA.t}
 return {t:GA.t,wave:GA.W.n,left:GA.W.q.length+GA.E.length+GA.WP.length}}`;
// (GA v0.19.1) the page in a frame, as the RTS opens it. q: its query ('test&preload'); cpu: slowed down that many times. ready: ms from giving the frame its address to {ga:'ready'};
// page.evaluate(()=>LOG): every message, with its time
const FRAME=`<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#000"><script>window.LOG=[];addEventListener('message',e=>{if(e.data&&e.data.ga)LOG.push([e.data.ga,performance.now()])});
window.load=(q,hid)=>{const f=document.createElement('iframe');f.id='f';f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;'+(hid||'');window.T0=performance.now();f.src='index.html?'+q;document.body.append(f)};window.say=m=>document.getElementById('f').contentWindow.postMessage(m,location.origin)</script>`;
async function frame(browser,opts={}){await serve();const ctx=opts.ctx||await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 if(opts.init)await ctx.addInitScript(opts.init);await page.goto(`http://localhost:${PORT}/__frame.html`);if(opts.cpu>1){const c=await ctx.newCDPSession(page);await c.send('Emulation.setCPUThrottlingRate',{rate:opts.cpu})}
 await page.evaluate(([q,h])=>load(q,h),[opts.q||'',opts.hid||'']);await page.waitForFunction(()=>LOG.some(l=>l[0]==='ready'),null,{timeout:90000});
 return {page,ctx,errs,f:page.frames()[1],ready:await page.evaluate(()=>LOG.find(l=>l[0]==='ready')[1]-T0)}}
module.exports={frame,kit:X,serve,port:()=>PORT,chromium,open,deploy,BOT,close:()=>srv&&srv.close()};
