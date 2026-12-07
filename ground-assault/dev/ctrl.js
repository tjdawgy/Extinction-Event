const K=require('./kit');(async()=>{const br=await K.chromium.launch();
 {const {page,errs}=await K.open(br);await K.deploy(page,'spire','bloomhost');
 const r=await page.evaluate(async()=>{GA.hold(1);const tl=document.getElementById('touch'),T=(id,el)=>{const b=el.getBoundingClientRect();return new Touch({identifier:id,target:el,clientX:b.left+b.width/2,clientY:b.top+b.height/2})};
  const ev=(type,t,el)=>el.dispatchEvent(new TouchEvent(type,{changedTouches:[t],touches:[t],bubbles:true,cancelable:true}));
  const wait=ms=>new Promise(r=>setTimeout(r,ms));const fire=document.getElementById('fire'),jump=document.getElementById('jump');const out={};
  await wait(300);const y0=GA.P.y;const f=T(1,fire);ev('touchstart',f,fire);await wait(100);const j=T(2,jump);ev('touchstart',j,jump);await wait(250);out.jumpWhileFiring=GA.P.y>y0+.2||GA.P.vy>0;ev('touchend',j,jump);
  // slide the Fire thumb onto Jump
  const jb=jump.getBoundingClientRect(),m=new Touch({identifier:1,target:fire,clientX:jb.left+jb.width/2,clientY:jb.top+jb.height/2});ev('touchmove',m,fire);await wait(250);out.slideJump=GA.P.y>y0+.2;
  ev('touchend',m,fire);await wait(400);const y1=GA.P.y;const j2=T(3,jump);ev('touchstart',j2,jump);await wait(150);out.jumpAfterRelease=GA.P.y>y1+.2;ev('touchend',j2,jump);return out});
 console.log('touch',JSON.stringify(r),'errors',errs.length)}
 {const {page,errs}=await K.open(br,{touch:false});await K.deploy(page,'spire','bloomhost');
 const r=await page.evaluate(async()=>{GA.hold(1);const wait=ms=>new Promise(r=>setTimeout(r,ms));await wait(300);const y0=GA.P.y;GA.firing=true;dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));await wait(200);const a=GA.P.y>y0+.2;
  GA.firing=false;await wait(300);const y1=GA.P.y;dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));await wait(150);return {spaceWhileMouseHeld:a,spaceAfter:GA.P.y>y1+.2}});
 console.log('desk',JSON.stringify(r),'errors',errs.length)}
 await br.close();K.close()})();
