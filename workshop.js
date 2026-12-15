(() => {
 const el=id=>document.getElementById(id);
 const names=PHOTO_CATALOG.map(p=>p.title);
 const source=i=>PHOTO_CATALOG[i].file;
 const photoCache=new Map(),stickerCache=new Map();
 function getImage(path,cache){if(!cache.has(path))cache.set(path,new Promise((ok,fail)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=fail;img.src=path;}));return cache.get(path);}
 const photo=i=>getImage(source(i),photoCache);
 function fillOptions(){names.splice(0,names.length,...PHOTO_CATALOG.map(p=>p.title));for(const id of ['postPhoto','puzzlePhoto']){let node=el(id),old=node.value;node.replaceChildren();names.forEach((name,i)=>{let opt=document.createElement('option');opt.value=i;opt.textContent=String(i+1).padStart(2,'0')+'  /  '+name;node.append(opt);});if(old!==''&&Number(old)<names.length)node.value=old;}}
 fillOptions();window.addEventListener('photo-catalog-updated',fillOptions);
 const pc=el('postcardCanvas'),cx=pc.getContext('2d');pc.width=1200;pc.height=850;
 let stamp={x:1020,y:635},drag=false,offset={x:0,y:0},stampBox=null,renderToken=0;
 function fitImage(img,x,y,w,h){let sc=Math.min(w/img.width,h/img.height),iw=img.width*sc,ih=img.height*sc;cx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);}
 const colors={cream:'#f0e3bd',white:'#f6f1e3',blue:'#b8ccca',red:'#b77b66'};
 function filterFor(v){return v==='warm'?'sepia(.4) saturate(1.15)':v==='mono'?'grayscale(1) contrast(1.05)':v==='cyan'?'sepia(.3) hue-rotate(140deg) saturate(.75)':'none';}
 async function print(){
  const token=++renderToken;
  const idx=Number(el('postPhoto').value||0),kind=el('postStamp').value;
  const img=await photo(idx);
  const sticker=kind==='none'?null:await getImage('archive/'+kind+'.jpg',stickerCache);
  if(token!==renderToken)return;
  cx.fillStyle=colors[el('postPaper').value];cx.fillRect(0,0,1200,850);
  cx.fillStyle='#a24836';cx.fillRect(25,25,1150,3);cx.fillStyle='#426c70';cx.fillRect(25,32,1150,3);
  cx.font='bold 19px Arial';cx.fillStyle='#426c70';cx.fillText('THE MEMORY SHOP / PHOTO PRINT',48,66);cx.textAlign='right';cx.fillText('NO. '+String(idx+1).padStart(3,'0'),1150,66);cx.textAlign='left';
  cx.fillStyle='#d6ceb5';cx.fillRect(49,91,1102,625);cx.save();cx.filter=filterFor(el('postColor').value);fitImage(img,49,91,1102,625);cx.restore();
  let label=el('postText').value.trim()||names[idx];cx.font='italic 36px Georgia';cx.fillStyle='#3b5656';cx.fillText(label,52,775,1090);
  cx.font='bold 15px Arial';cx.fillStyle='#9c4a35';cx.fillText('PERSONAL PHOTO COLLECTION  ·  KEAN VO',54,815);
  stampBox=null;
  if(sticker){let cropH=kind==='stamp'?Math.min(sticker.height,Math.round(sticker.width*.67)):sticker.height;let w=kind==='stamp'?185:230,h=w*cropH/sticker.width;cx.save();cx.translate(stamp.x,stamp.y);cx.rotate(-.12);cx.shadowColor='#253b3650';cx.shadowOffsetX=3;cx.shadowOffsetY=5;cx.shadowBlur=4;cx.drawImage(sticker,0,0,sticker.width,cropH,-w/2,-h/2,w,h);cx.restore();stampBox={x:stamp.x-w/2,y:stamp.y-h/2,w,h};}
 }
 ['postPhoto','postColor','postPaper','postStamp'].forEach(id=>el(id).onchange=()=>{print().catch(()=>{});});
 el('postText').oninput=()=>print().catch(()=>{});
 function point(event){let r=pc.getBoundingClientRect();return{x:(event.clientX-r.left)*pc.width/r.width,y:(event.clientY-r.top)*pc.height/r.height};}
 pc.onpointerdown=e=>{let q=point(e);if(stampBox&&q.x>=stampBox.x-10&&q.x<=stampBox.x+stampBox.w+10&&q.y>=stampBox.y-10&&q.y<=stampBox.y+stampBox.h+10){drag=true;offset={x:stamp.x-q.x,y:stamp.y-q.y};pc.setPointerCapture(e.pointerId);}};
 pc.onpointermove=e=>{if(!drag)return;let q=point(e);stamp.x=Math.max(90,Math.min(1110,q.x+offset.x));stamp.y=Math.max(105,Math.min(740,q.y+offset.y));print().catch(()=>{});};
 pc.onpointerup=pc.onpointercancel=()=>{drag=false;};
 el('postSave').onclick=async()=>{await print();let a=document.createElement('a');a.download='memory-shop-postcard-'+String(Number(el('postPhoto').value)+1).padStart(2,'0')+'.png';a.href=pc.toDataURL('image/png');a.click();};
 el('postReset').onclick=()=>{el('postPhoto').value='0';el('postColor').value='original';el('postPaper').value='cream';el('postStamp').value='stamp';el('postText').value='';stamp={x:1020,y:635};print().catch(()=>{});};
 let order=[],size=3,selected=-1,moves=0,started=0,finished=0,ref=false,puzzleToken=0;
 const solved=()=>order.every((v,i)=>v===i);
 const elapsed=()=>started?Math.floor(((finished||Date.now())-started)/1000):0;
 function clock(){let s=elapsed();el('puzzleTime').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
 setInterval(clock,250);
 function renderPuzzle(){
  const board=el('puzzleBoard');board.replaceChildren();board.style.gridTemplateColumns='repeat('+size+',1fr)';board.style.gridTemplateRows='repeat('+size+',1fr)';
  let url=source(Number(el('puzzlePhoto').value||0));
  order.forEach((n,i)=>{let b=document.createElement('button');b.className='puzzle-tile'+(selected===i?' selected':'');b.setAttribute('aria-label','Puzzle tile '+(i+1));b.style.backgroundImage='url("'+url+'")';b.style.backgroundSize=(size*100)+'% '+(size*100)+'%';let col=n%size,row=Math.floor(n/size);b.style.backgroundPosition=(col/(size-1)*100)+'% '+(row/(size-1)*100)+'%';b.onclick=()=>choose(i);board.append(b);});
  el('puzzleMoves').textContent=moves;clock();
 }
 function choose(i){
  if(finished)return;
  if(selected===i){selected=-1;renderPuzzle();return;}
  if(selected<0){selected=i;renderPuzzle();return;}
  if(!started)started=Date.now();
  [order[selected],order[i]]=[order[i],order[selected]];selected=-1;moves++;
  if(solved()){finished=Date.now();el('puzzleMessage').textContent='Complete — '+moves+' moves.';}
  renderPuzzle();
 }
 async function shuffle(){
  const token=++puzzleToken;size=Number(el('puzzleSize').value||3);let idx=Number(el('puzzlePhoto').value||0);let img=await photo(idx);if(token!==puzzleToken)return;
  el('puzzleBoard').style.aspectRatio=img.width+' / '+img.height;
  order=Array.from({length:size*size},(_,i)=>i);
  for(let j=order.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[order[j],order[k]]=[order[k],order[j]];}
  if(solved()){[order[0],order[1]]=[order[1],order[0]];}
  selected=-1;moves=0;started=finished=0;ref=false;el('puzzleReference').src=source(idx);el('puzzleReference').hidden=true;el('puzzleHint').textContent='Show reference';el('puzzleMessage').textContent='Select two tiles to swap.';renderPuzzle();
 }
 el('puzzlePhoto').onchange=el('puzzleSize').onchange=el('puzzleShuffle').onclick=()=>shuffle().catch(()=>{});
 el('puzzleHint').onclick=()=>{ref=!ref;el('puzzleReference').hidden=!ref;el('puzzleHint').textContent=ref?'Hide reference':'Show reference';};
 el('puzzleSolve').onclick=()=>{if(!order.length)return;order=Array.from({length:size*size},(_,i)=>i);selected=-1;finished=Date.now();el('puzzleMessage').textContent='Solution shown. Shuffle to play again.';renderPuzzle();};
 print().catch(()=>{});shuffle().catch(()=>{});
})();

