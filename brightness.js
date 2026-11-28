'use strict';
let brightnessWanted=null,brightnessSending=false,brightnessTimer=null,brightnessEditing=false;
function brightnessLabel(value){$('brightnessValue').textContent=Math.round(value/255*100)+'%';}
function renderBrightness(){
 const connected=reachable&&state.connected, supported=Number.isInteger(state.brightness);
 $('brightness').disabled=!connected||!supported||busy;
 if(!brightnessEditing&&!brightnessSending&&brightnessWanted===null){
  if(supported){$('brightness').value=String(state.brightness);brightnessLabel(state.brightness);}else $('brightnessValue').textContent='—';
 }
 $('brightnessStatus').textContent=!connected?'Connect the cap to adjust brightness.':!supported?'Upload the updated cap sketch to enable brightness control.':'Adjusts the whole cap. Power limiting stays on.';
}
async function flushBrightness(){
 if(brightnessSending||brightnessWanted===null||busy||!reachable||!state.connected)return;
 brightnessSending=true;
 try{
  while(brightnessWanted!==null&&!busy&&reachable&&state.connected){
   const value=brightnessWanted;brightnessWanted=null;
   const result=await requestSerial('/api/brightness',{value});
   if(Number.isInteger(result.state?.brightness))state.brightness=result.state.brightness;
  }
 }catch(e){brightnessWanted=null;$('brightnessStatus').textContent=describeError(e);}
 finally{brightnessSending=false;brightnessEditing=false;if(brightnessWanted===null&&Number.isInteger(state.brightness))brightnessLabel(state.brightness);}
}
$('brightness').addEventListener('input',()=>{
 if($('brightness').disabled)return;
 brightnessEditing=true;brightnessWanted=Number($('brightness').value);brightnessLabel(brightnessWanted);
 if(!brightnessTimer)brightnessTimer=setTimeout(()=>{brightnessTimer=null;flushBrightness();},120);
});
$('brightness').addEventListener('change',()=>{brightnessEditing=false;if(brightnessTimer)clearTimeout(brightnessTimer);brightnessTimer=null;flushBrightness();});
$('brightness').addEventListener('pointercancel',()=>{brightnessEditing=false;flushBrightness();});
renderBrightness();
