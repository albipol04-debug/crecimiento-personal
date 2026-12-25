let lastCue='',announcement=null
function enableSignals(){
 try{
 const Audio=window.AudioContext||window.webkitAudioContext
 if(Audio){
 audioCtx??=new Audio()
 if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{})
 }
 window.speechSynthesis?.getVoices()
 }catch{}
}
function silenceGuide(){
 if(announcement){
 announcement=null
 window.speechSynthesis?.cancel()
 }
}
function countdownTone(){
 if(!audioCtx||audioCtx.state!=='running')return
 const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),t=audioCtx.currentTime
 osc.frequency.value=880
 gain.gain.setValueAtTime(0,t)
 gain.gain.linearRampToValueAtTime(.22,t+.009)
 gain.gain.exponentialRampToValueAtTime(.0001,t+.16)
 osc.connect(gain).connect(audioCtx.destination)
 osc.start(t);osc.stop(t+.17)
}
function signalStep(state){
 if(!run?.start||state.finished){silenceGuide();return}
 const {round,i,rest,next,remain,span}=state
 const key=[run.id,round,i,rest?'rest':remain].join(':')
 if(key===lastCue)return
 lastCue=key
 silenceGuide()
 try{
 if(!rest){
 if(remain<=3)countdownTone()
 return
 }
 if(!next||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return
 const name=catalog[next.pose][0].replace(' · ',', ').replace('Guerrero III','Guerrero tres')
 const msg=new SpeechSynthesisUtterance((span>=5?'Siguiente. ':'')+name)
 msg.lang='es-ES'
 msg.rate=span<4?1.18:1
 msg.onend=msg.onerror=()=>{if(announcement===msg)announcement=null}
 announcement=msg
 if(speechSynthesis.paused)speechSynthesis.resume()
 speechSynthesis.speak(msg)
 }catch{}
}
