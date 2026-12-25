let speaking=null
function stopReading(){
 if(!speaking)return
 speaking=null
 speechSynthesis.cancel()
}
function mountReader(){
 const note=journalEntries().find(r=>r.text.trim())
 if(!note)return
 const area=document.createElement('section')
 area.style.marginTop='16px'
 view.querySelector('article').before(area)
 const play=document.createElement('button'),stop=document.createElement('button'),message=document.createElement('small')
 play.textContent=current===journalID?'▷ Escuchar última reflexión':'▷ Escuchar último apunte'
 stop.textContent='Detener'
 stop.hidden=true
 stop.style.display='none'
 area.append(play,stop,message)
 message.style.display='block'
 message.style.marginTop='6px'
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){
 play.disabled=true;message.textContent='La lectura en voz alta no está disponible en este navegador.';return
 }
 const synth=window.speechSynthesis
 function reset(){
 stopReading()
 stop.style.display='none';stop.hidden=true
 play.textContent=current===journalID?'▷ Escuchar última reflexión':'▷ Escuchar último apunte'
 message.textContent=''
 }
 stop.onclick=reset
 let paused=false
 play.onclick=()=>{
 if(speaking){
 if(paused)synth.resume()
 else synth.pause()
 paused=!paused
 play.textContent=paused?'Continuar':'Pausar'
 return
 }
 const parts=note.text.trim().match(/[\s\S]{1,180}(?:[.!?]\s+|\s+|$)|[\s\S]{1,180}/g)
 paused=false
 play.textContent='Pausar'
 stop.hidden=false;stop.style.display='inline-flex'
 message.textContent=date(note.time)
 function next(){
 if(!parts.length){reset();return}
 const line=speaking=new SpeechSynthesisUtterance(parts.shift())
 line.lang='es-ES'
 line.onend=()=>{if(speaking===line)next()}
 line.onerror=()=>{
 if(speaking!==line)return
 reset();message.textContent='No se pudo reproducir. Comprueba las voces del dispositivo.'
 }
 synth.speak(line)
 }
 if(synth.paused)synth.resume()
 next()
 }
}
window.addEventListener('pagehide',stopReading)
