(() => {
 const track=document.getElementById('shopAudio'),toggle=document.getElementById('sound');
 const target=.10;
 let allowed=true,fade=0,pending=false,token=0;
 track.volume=0;
 function update(){toggle.textContent=allowed&&!track.paused?'Music: On':'Music: Off';toggle.setAttribute('aria-pressed',allowed&&!track.paused?'true':'false');}
 function ramp(to,done){cancelAnimationFrame(fade);const initial=track.volume,start=performance.now();function frame(now){const p=Math.min(1,(now-start)/700);track.volume=initial+(to-initial)*p;if(p<1)fade=requestAnimationFrame(frame);else if(done)done();}fade=requestAnimationFrame(frame);}
 async function play(){if(!allowed||pending)return;const current=++token;pending=true;try{if(track.paused){track.volume=0;await track.play();}if(!allowed||current!==token){track.pause();return;}update();ramp(target);}catch(e){update();}finally{pending=false;}}
 function pause(){allowed=false;token++;update();ramp(0,()=>{if(!allowed)track.pause();});}
 toggle.addEventListener('click',()=>{if(allowed&&(!track.paused||pending)){pause();}else{allowed=true;play();}});
 track.addEventListener('play',update);track.addEventListener('pause',update);track.addEventListener('error',()=>{toggle.textContent='Music unavailable';});
 document.addEventListener('pointerdown',e=>{if(e.target!==toggle&&allowed&&track.paused)play();},{passive:true});
 document.addEventListener('keydown',()=>{if(allowed&&track.paused)play();},{passive:true});
 // Browsers may deny audible autoplay until a first interaction.
 play();
})();
