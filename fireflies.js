'use strict';
const fireflyCanvas=$('fireflyCanvas'),fireflyContext=fireflyCanvas.getContext('2d');
let fireflyPolling=false,fireflyWanted=null,fireflySending=false,fireflyPreview=[];
function firefliesActive(){return reachable&&state.connected&&state.mode==='MANUAL'&&state.animation===26;}
function paintFireflies(points){
 fireflyContext.fillStyle='#030704';fireflyContext.fillRect(0,0,480,480);
 for(const [x,y,size,glow] of points){fireflyContext.fillStyle='rgb('+Math.round(glow*.75)+','+glow+','+Math.round(glow/18)+')';fireflyContext.fillRect(x*20,y*20,size*20,size*20);}
}
function renderFireflies(){if(!firefliesActive())fireflyWanted=null;}
async function pollFireflies(){
 if(fireflyPolling||!firefliesActive()||document.hidden)return;
 fireflyPolling=true;
 try{const result=await api('/api/fireflies');if(firefliesActive()&&result.active){fireflyPreview=result.points;paintFireflies(fireflyPreview);}}
 catch(e){$('fireflyStatus').textContent=describeError(e);}finally{fireflyPolling=false;}
}
$('startFireflies').onclick=async()=>{await action('/api/fireflies/start',{},'Responsive fireflies ready. Tap to scatter them.');if(firefliesActive()){$('fireflyStatus').textContent='Tap anywhere near the lights to scatter them.';pollFireflies();}};
async function sendFireflyTouch(){
 if(fireflySending||!fireflyWanted||!firefliesActive()||busy)return;
 fireflySending=true;const point=fireflyWanted;fireflyWanted=null;
 try{await requestSerial('/api/fireflies/scatter',point);$('fireflyStatus').textContent='Watch them scatter, then slowly settle back into drifting.';pollFireflies();}
 catch(e){$('fireflyStatus').textContent=describeError(e);}finally{fireflySending=false;if(fireflyWanted)sendFireflyTouch();}
}
function touchFireflies(e){
 e.preventDefault();if(!firefliesActive()){$('fireflyStatus').textContent='Tap Start responsive fireflies first.';return;}
 const r=fireflyCanvas.getBoundingClientRect();fireflyWanted={x:Math.max(0,Math.min(23,Math.floor((e.clientX-r.left)*24/r.width))),y:Math.max(0,Math.min(23,Math.floor((e.clientY-r.top)*24/r.height)))};sendFireflyTouch();
}
fireflyCanvas.addEventListener('pointerdown',e=>{fireflyCanvas.setPointerCapture(e.pointerId);touchFireflies(e);});
fireflyCanvas.addEventListener('pointermove',e=>{if(e.buttons)touchFireflies(e);});
setInterval(pollFireflies,350);paintFireflies([]);
