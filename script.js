const $=id=>document.getElementById(id);
const story=PHOTO_CATALOG.map(p=>[p.chapter,p.title,p.description]);
const effects=['Focus','Film strips','Afterimage','Memory tides','Paper fragments','Chronological dissolve'];
const chapterInfo=[['I','Childhood','images/frame-01.jpg'],['II','Everyday life','images/frame-05.jpg'],['III','The sea','images/frame-07.jpg'],['IV','Away from home','images/frame-10.jpg']];
let filter='all',stock='original',grain=.38,exposure=1;
const processed=document.createElement('canvas');let processedKey='';
function adjusted(im){
 let key=im.src+'|'+stock+'|'+exposure;
 if(key===processedKey)return processed;
 processed.width=im.width;processed.height=im.height;
 const c=processed.getContext('2d');
 let look=stock==='warm'?' sepia(.45) saturate(1.15)':stock==='mono'?' grayscale(1) contrast(1.08)':stock==='cyan'?' sepia(.35) hue-rotate(145deg) saturate(.8)':'';
 c.filter='brightness('+exposure+')'+look;c.drawImage(im,0,0);processedKey=key;return processed;
}

const canvas=$('canvas'),ctx=canvas.getContext('2d');
let images=[],index=0,effect=0,width=0,height=0,ratio=1,particles=[],time=0,last=performance.now(),focus=.15,held=false,latched=false,mouse={x:-1000,y:-1000},kept=-1,lost=new Set(),auto=false,autoStart=0,ac=null,amp=null,muted=true;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand=(a,b)=>a+Math.random()*(b-a),mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function load(src){return new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src;});}
const framePath=i=>PHOTO_CATALOG[i].file;
async function start(){
 let arr=await Promise.all(story.map((_,i)=>load(framePath(i))));
 images=arr.map((im,i)=>({im,meta:story[i],number:i})).filter(x=>x.im);
 if(arr.some(im=>!im))$('missing').hidden=false;
 if(images.length){$('missing').hidden=true;createPrints();createChapters();refreshRails();updateCount();select(0);}
}
function createPrints(){
 $('prints').replaceChildren();$('progress').replaceChildren();
 images.forEach((p,i)=>{
  let b=document.createElement('button');b.className='print';b.style.setProperty('--tilt',[-2,1.3,-.6,2.1,1,-1.5][i%6]+'deg');
  let im=document.createElement('img');im.src=p.im.src;im.alt=p.meta[1];let s=document.createElement('span');s.textContent=p.meta[1];let n=document.createElement('small');n.textContent='FRAME '+String(p.number+1).padStart(2,'0');
  b.append(im,s,n);b.dataset.chapter=p.meta[0];b.hidden=filter!=='all'&&filter!==p.meta[0];b.onclick=()=>{auto=false;select(i);$('film').scrollIntoView({behavior:'smooth'});};$('prints').append(b);
  let dot=document.createElement('button');dot.setAttribute('aria-label','Frame '+(i+1));dot.onclick=()=>{auto=false;select(i);};$('progress').append(dot);
 });
}
function select(i){
 if(!images.length)return;index=(i+images.length)%images.length;focus=.12;latched=false;held=false;autoStart=time;build();update();
}
function update(){
 let p=images[index];if(!p)return;
 $('frame').textContent=String(index+1).padStart(2,'0')+' / '+String(images.length).padStart(2,'0');
 $('act').textContent='CHAPTER '+p.meta[0];$('sceneIndex').textContent=String(index+1).padStart(2,'0');$('sceneTitle').textContent=p.meta[1];$('sceneText').textContent=p.meta[2];
 $('effect').textContent=effects[effect].toUpperCase();$('effectSelect').selectedIndex=effect;
 $('hold').setAttribute('aria-pressed',held||latched);$('play').textContent=auto?'STOP AUTO':'AUTO PLAY';
 [...$('progress').children].forEach((b,j)=>{b.className=(j===index?'active ':'')+(lost.has(j)?'lost':'');});
 [...$('prints').children].forEach((b,j)=>b.classList.toggle('lost',lost.has(j)));
 $('keep').textContent=kept===index?'MEMORY KEPT':'KEEP MEMORY';
 $('kept').textContent=kept<0?'No memory kept yet.':images[kept].meta[1];$('keptImage').replaceChildren();if(kept>=0){const thumb=document.createElement('img');thumb.src=images[kept].im.src;thumb.alt='Kept memory';$('keptImage').append(thumb);}
}
function resize(){
 let r=canvas.getBoundingClientRect();width=r.width;height=r.height;ratio=Math.min(2,devicePixelRatio);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);build();
}
function build(){
 particles=[];let p=images[index];if(!p||!width||!height)return;
 let im=p.im,s=Math.min(width*.86/im.width,height*.81/im.height),iw=im.width*s,ih=im.height*s,ox=(width-iw)/2,oy=(height-ih)/2-12;
 let tile=Math.max(10,Math.sqrt(iw*ih/1050)),cols=Math.ceil(iw/tile),rows=Math.ceil(ih/tile);
 if(effect===1){cols=66;rows=9;}
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  let tw=iw/cols,th=ih/rows,x=ox+(i+.5)*tw,y=oy+(j+.5)*th;
  particles.push({x,y,tw,th,sx:i*im.width/cols,sy:j*im.height/rows,sw:im.width/cols,sh:im.height/rows,px:x+rand(-width*.15,width*.15),py:y+rand(-height*.15,height*.15),phase:rand(0,6.28),depth:rand(.5,1.6),angle:rand(-1,1),seed:Math.random(),hold:0});
 }
}
function draw(now){
 let dt=Math.min(.05,(now-last)/1000);last=now;time+=dt;
 if(auto&&images.length&&time-autoStart>8){select(index+1);auto=true;update();}
 let target=held||latched||(auto&&time-autoStart>1&&time-autoStart<6)?1:kept===index?.86:.2;
 focus=mix(focus,target,1-Math.exp(-dt*(target>focus?2.8:.7)));
 ctx.fillStyle='#171b13';ctx.fillRect(0,0,width,height);
 if(images[index]){
  const im=adjusted(images[index].im),spread=1-focus,forgot=lost.has(index);
  const backdrop=ctx.createRadialGradient(width/2,height/2,0,width/2,height/2,Math.max(width,height)*.68);backdrop.addColorStop(0,'#403c27');backdrop.addColorStop(1,'#10140e');ctx.fillStyle=backdrop;ctx.fillRect(0,0,width,height);
  if(effect===5&&images.length>1){
    const old=images[(index+images.length-1)%images.length].im;
    const sc=Math.min(width*.86/old.width,height*.81/old.height);
    ctx.save();ctx.globalAlpha=.3*spread;ctx.drawImage(old,(width-old.width*sc)/2,(height-old.height*sc)/2-12,old.width*sc,old.height*sc);ctx.restore();
  }
  for(const f of particles){
   let dx=mouse.x-f.x,dy=mouse.y-f.y,d=Math.hypot(dx,dy);let near=d<155?1-d/155:0;
   f.hold=mix(f.hold,near*.94,1-Math.exp(-dt*4));let local=clamp(focus+f.hold*(1-focus),0,1),v=1-local;
   let x=f.x,y=f.y,a=0,sz=1;
   if(effect===0){x+=Math.sin(f.phase)*width*.19*v;y+=Math.cos(f.phase)*height*.2*v;sz=.62+.38*local;a=f.angle*.65*v;}
   else if(effect===1){x+=Math.sin(f.phase)*width*.43*v;y+=Math.cos(f.phase)*height*.1*v;a=f.angle*.3*v;sz=.86+.14*local;}
   else if(effect===2){x+=Math.cos(f.phase+time*.3)*width*.25*v;y+=Math.sin(f.phase+time*.3)*height*.19*v;sz=.5+.5*local;}
   else if(effect===3){x+=Math.sin(f.y*.027+time*.8)*width*.27*v;y+=Math.cos(f.x*.027+time*.5)*height*.15*v;sz=.8+.2*local;}
   else if(effect===4){x+=Math.sin(f.phase)*width*.4*v;y+=Math.cos(f.phase)*height*.42*v;sz=.55+.45*local;a=f.angle*1.45*v;}
   else {let drift=(f.x/width-.5);x+=drift*width*.65*v;y+=Math.sin(f.phase+time*.24)*height*.23*v;sz=.72+.28*local;}

   if(!reduce){x+=Math.sin(time*.32+f.phase)*16*v*f.depth;y+=Math.cos(time*.35+f.phase)*12*v*f.depth;}
   let t=1-Math.exp(-dt*(4+f.depth));f.px=mix(f.px,x,t);f.py=mix(f.py,y,t);
   if(forgot&&f.seed>.73)continue;
   ctx.save();ctx.translate(f.px,f.py);ctx.rotate(a);ctx.globalAlpha=.5+.5*local;
   
   if((effect===2||effect===5)&&v>.4){ctx.globalAlpha=.12;ctx.drawImage(im,f.sx,f.sy,f.sw,f.sh,-f.tw/2-12*v,-f.th/2+8*v,f.tw,f.th);ctx.globalAlpha=.5+.5*local;}
   ctx.drawImage(im,f.sx,f.sy,f.sw,f.sh,-f.tw*sz/2,-f.th*sz/2,f.tw*sz+.6,f.th*sz+.6);
   ctx.restore();
  }
  let vignette=ctx.createRadialGradient(width/2,height/2,Math.min(width,height)*.26,width/2,height/2,Math.max(width,height)*.75);vignette.addColorStop(0,'#0000');vignette.addColorStop(1,'#0009');ctx.fillStyle=vignette;ctx.fillRect(0,0,width,height);
  if(!reduce){ctx.globalAlpha=.2*grain;ctx.fillStyle='#f6daba';for(let i=0;i<30+grain*130;i++)ctx.fillRect(rand(0,width),rand(0,height),rand(.5,1.5),rand(.5,2));ctx.globalAlpha=1;}
  $('recallMeter').textContent=Math.round(focus*100*(forgot?.73:1))+'% RECALLED';$('hint').textContent=forgot?'MISSING FRAGMENTS':focus>.91?'IMAGE IN FOCUS':held||latched?'REASSEMBLING':'HOLD THE PHOTO TO REMEMBER';
 }

 requestAnimationFrame(draw);
}
function keepMemory(){if(!images.length||kept===index)return;if(kept>=0)lost.add(kept);kept=index;lost.delete(index);update();}
$('enter').onclick=()=>$('story').scrollIntoView({behavior:'smooth'});$('previous').onclick=()=>{auto=false;select(index-1);};$('next').onclick=()=>{auto=false;select(index+1);};
$('hold').onclick=()=>{auto=false;latched=!latched;update();};
$('effectSelect').onchange=e=>{effect=e.target.selectedIndex;build();update();};
$('stock').onchange=e=>{stock=e.target.value;};$('grain').oninput=e=>{grain=Number(e.target.value)/100;};$('exposure').oninput=e=>{exposure=Number(e.target.value)/100;};
$('reset').onclick=()=>{auto=false;kept=-1;lost.clear();select(0);};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('film').requestFullscreen();}catch(e){$('full').textContent='UNAVAILABLE';}};
document.querySelectorAll('.filter-row button').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('.filter-row button').forEach(x=>x.classList.toggle('active',x===b));[...$('prints').children].forEach(x=>x.hidden=filter!=='all'&&x.dataset.chapter!==filter);});
function createChapters(){const container=$('chapters');container.replaceChildren();chapterInfo.forEach(([roman,name,num])=>{let p=images.find(x=>PHOTO_CATALOG[x.number].file===num)||images.find(x=>x.meta[0]===roman);if(!p)return;let b=document.createElement('button');b.className='chapter';let im=document.createElement('img');im.src=p.im.src;im.alt=name;let text=document.createElement('b');text.textContent=name;let badge=document.createElement('span');badge.textContent='ACT '+roman;b.append(im,badge,text);b.onclick=()=>{auto=false;select(images.indexOf(p));$('film').scrollIntoView({behavior:'smooth'});};container.append(b);});}
$('keep').onclick=keepMemory;$('play').onclick=()=>{auto=!auto;autoStart=time;update();};
$('still').onclick=()=>{let a=document.createElement('a');a.download='mien-ky-uc-'+(index+1)+'.png';a.href=canvas.toDataURL('image/png');a.click();};
canvas.onpointerdown=e=>{auto=false;held=true;canvas.setPointerCapture(e.pointerId);update();};canvas.onpointerup=()=>{held=false;update();};canvas.onpointercancel=()=>{held=false;update();};canvas.onpointermove=e=>{let r=canvas.getBoundingClientRect();mouse={x:e.clientX-r.left,y:e.clientY-r.top};};canvas.onpointerleave=()=>mouse={x:-1000,y:-1000};
canvas.ondblclick=keepMemory;
$('pick').onchange=async e=>{let arr=await Promise.all([...e.target.files].map(f=>load(URL.createObjectURL(f))));images=arr.filter(Boolean).map((im,i)=>({im,meta:story[i%story.length],number:i}));if(images.length){$('missing').hidden=true;createPrints();createChapters();select(0);}};
window.addEventListener('keydown',e=>{if(e.target.matches('button,input,a,select'))return;if(e.code==='Space'&&$('film').getBoundingClientRect().top<window.innerHeight&&$('film').getBoundingClientRect().bottom>0){e.preventDefault();held=true;update();}if(e.key==='ArrowRight')select(index+1);if(e.key==='ArrowLeft')select(index-1);if(e.key.toLowerCase()==='k')keepMemory();});
window.addEventListener('keyup',e=>{if(e.code==='Space'){held=false;update();}});window.addEventListener('blur',()=>{held=false;update();});
new ResizeObserver(resize).observe(canvas);resize();requestAnimationFrame(draw);start();


function updateCount(){
 document.querySelectorAll('[data-photo-count]').forEach(el=>el.textContent=PHOTO_CATALOG.length);
 document.querySelectorAll('[data-photo-number]').forEach(el=>el.textContent=String(PHOTO_CATALOG.length).padStart(3,'0'));
}
function refreshRails(){
 const preferred=['frame-20.jpg','frame-21.jpg','frame-22.jpg','frame-14.jpg','frame-18.jpg','frame-19.jpg'];
 const picks=preferred.map(n=>PHOTO_CATALOG.findIndex(p=>p.file==='images/'+n));
 const additions=PHOTO_CATALOG.map((p,i)=>p.file.startsWith('blob:')?i:-1).filter(i=>i>=0);
 const picked=[...new Set([...additions,...picks,...PHOTO_CATALOG.map((_,i)=>i)])].filter(i=>i>=0);
 for(const [side,ids] of [['railLeft',picked.slice(0,3)],['railRight',picked.slice(3,6)]]){
  const rail=$(side);if(!rail)continue;rail.replaceChildren();
  if(side==='railLeft'){let poster=document.createElement('img');poster.src='decor/saigon-retro-poster.webp';poster.alt='Saigon retro collage poster';poster.className='rail-poster';rail.append(poster);}
  ids.forEach(i=>{const p=PHOTO_CATALOG[i];let b=document.createElement('button');b.className='rail-print';let im=document.createElement('img');im.src=p.file;im.alt=p.title;let t=document.createElement('span');t.textContent='NO. '+String(i+1).padStart(2,'0')+' / '+p.title;b.append(im,t);b.onclick=()=>{let k=images.findIndex(x=>x.number===i);if(k>=0){auto=false;select(k);$('film').scrollIntoView({behavior:'smooth'});}};rail.append(b);});
 }
}
$('addPhotos').onchange=async e=>{
 const chosen=[...e.target.files];let added=0;
 for(const f of chosen){
   const path=URL.createObjectURL(f);const im=await load(path);if(!im){URL.revokeObjectURL(path);continue;}
   const title=f.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ');
   const chapter=$('addChapter').value;const p={file:path,chapter,title,description:''};
   PHOTO_CATALOG.push(p);story.push([chapter,title,'']);images.push({im,meta:story[story.length-1],number:story.length-1});added++;
 }
 if(added){createPrints();createChapters();refreshRails();updateCount();update();window.dispatchEvent(new Event('photo-catalog-updated'));}
 $('importStatus').textContent=added?added+' photo(s) added for this session.':'No supported photos were added.';e.target.value='';
};
