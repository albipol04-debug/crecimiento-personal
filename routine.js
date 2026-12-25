const drawing=(i,w)=>'<img src="poses/'+i+'.svg" alt="'+steps[i][0]+'" style="width:'+w+'px;vertical-align:middle;margin:5px auto;max-width:100%">'
const moves=[
 ['Postura del niño',223,'Lleva la cadera hacia los talones y alarga los brazos.'],
 ['Perro boca abajo',351,'Eleva la cadera y alterna la flexión de las rodillas.'],
 ['Sentadilla',397,'Baja con los pies apoyados y mantén el pecho abierto.'],
 ['Postura de la diosa',457,'Separa los pies, gira las puntas hacia fuera y flexiona las rodillas.'],
 ['Zancada de corredor',519,'Adelanta la pierna indicada y deja la otra atrás.',633],
 ['Flexión con piernas abiertas',861,'Inclina el tronco desde la cadera con las piernas separadas.'],
 ['Sentadilla cosaca',989,'Desplaza el peso hacia la pierna indicada y extiende la otra.',1333],
 ['Postura de la paloma',1405,'Flexiona la pierna indicada delante y extiende la otra hacia atrás.',1096],
 ['Plancha con rodillas al pecho',1166,'Desde la plancha, alterna las rodillas hacia el pecho.'],
 ['Círculos de brazos',1579,'Dibuja círculos suaves con ambos brazos.'],
 ['Cuádriceps en zancada',695,'Apoya la rodilla del lado indicado sobre una esterilla. Acerca el talón al glúteo sin forzar.',586],
 ['Guerrero III',749,'Apóyate en la pierna indicada e inclina el tronco al elevar la otra. Usa la pared si necesitas equilibrio.',1222],
 ['Postura del cachorro',1499,'De rodillas, alarga los brazos hacia delante y baja el pecho manteniendo la cadera sobre las rodillas.']
]
const positions=moves.flatMap(([name,t,hint,left])=>left?[[name+' · derecha',t,hint],[name+' · izquierda',left,hint]]:[[name,t,hint]])
const steps=[...positions,...positions],totalMs=steps.length*40000
const link=t=>'https://www.youtube.com/watch?v=dkNnTCD0LYI&t='+t+'s'
const routineKey='crecimiento.mobility.v2'
let run=JSON.parse(localStorage.getItem(routineKey)),audioCtx,lock,previous='',saving=false,done=false
function mountRoutine(){
 const h=view.querySelector('h1')
 const box=document.createElement('section')
 box.id='mobility'
 h.after(box)
 const free=document.createElement('details')
 free.innerHTML='<summary>Cronómetro libre</summary>'
 while(box.nextSibling&&box.nextSibling.tagName!=='ARTICLE')free.append(box.nextSibling)
 box.after(free);free.open=!!(timer.start||timer.ms);if(free.open&&!run)box.before(free);if(all('exercise').length)free.insertAdjacentHTML('afterend','<h2>Sesiones recientes</h2>')
 previous=''
 drawRoutine()
}
function drawRoutine(){
 const box=document.getElementById('mobility')
 if(!box)return
 if(!run){
 box.innerHTML='<header style="padding-top:0">' + landscape() + '<div><h2>Movilidad para escalada</h2><small>13 ejercicios · 2 series · 24 min</small></div></header>'+
 (done?'<p role="status">¡Rutina completada y guardada!</p>':'')+
 '<p>18 posiciones por serie. Haz 30 s por lado y descansa 10 s después de cada posición.</p><button class="active" style="width:100%" onclick="beginRoutine()">Empezar rutina</button><details><summary>Ver las 18 posiciones</summary>'+
 positions.map(([name,t],i)=>'<a style="display:block;color:#22644f;padding:10px 0" target="_blank" rel="noopener" href="'+link(t)+'">'+drawing(i,68)+' '+(i+1)+'. '+name+' ↗</a>').join('')+'</details><small>Adaptación de <a style="color:inherit" href="'+link(0)+'" target="_blank" rel="noopener">Hooper’s Beta en YouTube</a>. Muévete sin dolor y sin forzar.</small><hr style="border:0;border-top:1px solid #dfe4dc;margin:22px 0">'
 return
 }
 const seconds=Math.floor((run.ms+(run.start?Date.now()-run.start:0))/1000)
 if(seconds>=totalMs/1000){completeRoutine();return}
 const i=Math.floor(seconds/40),rest=seconds%40>=30,remain=(rest?40:30)-seconds%40
 const phase=i+'-'+rest+'-'+!!run.start
 if(previous===phase){
 const ring=box.querySelector('div div')
 ring.style.background='conic-gradient('+(rest?'#c08c32':'#22644f')+' '+remain/(rest?10:30)*100+'%,#e6efe7 0)'
 ring.firstChild.textContent='00:'+String(remain).padStart(2,'0')
 return
 }
 previous=phase
 const [name,t,hint]=steps[i]
 box.innerHTML='<div style="text-align:center;padding:15px 0"><small>Serie '+(1+Math.floor(i/positions.length))+'/2 · Posición '+(i%positions.length+1)+'/'+positions.length+' · '+(!run.start?'En pausa':rest?'Descanso':'En movimiento')+'</small><h2 style="margin:15px 0">'+(rest?(steps[i+1]?'Prepara la siguiente':'Descanso final'):name)+'</h2>'+drawing((rest&&steps[i+1]?i+1:i)%positions.length,215)+'<div style="margin:auto;display:grid;place-items:center;width:178px;height:178px;border-radius:50%;background:conic-gradient('+(rest?'#c08c32':'#22644f')+' '+remain/(rest?10:30)*100+'%,#e6efe7 0)"><div style="background:white;border-radius:50%;width:156px;line-height:156px;font-size:48px;font-variant-numeric:tabular-nums">00:'+String(remain).padStart(2,'0')+'</div></div><p>'+(rest?'Respira y prepara la siguiente posición.':hint)+'</p><small>'+(steps[i+1]?'Siguiente · '+steps[i+1][0]:'Última posición')+'</small></div><div class="row"><button class="active" onclick="pauseRoutine()">'+(run.start?'Pausar':'Continuar')+'</button><button onclick="stopRoutine()">Terminar</button></div><p></p>'
}
function storeRun(){
 if(run)localStorage.setItem(routineKey,JSON.stringify(run))
 else localStorage.removeItem(routineKey)
 previous=''
 drawRoutine()
}
async function keepAwake(){
 try{if(run?.start&&navigator.wakeLock&&!lock) {
 lock=await navigator.wakeLock.request('screen')
 lock.onrelease=()=>lock=null
 }}catch{}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)keepAwake()})
function beginRoutine(){
 if(timer.start)toggleTimer()
 done=false
 view.scrollTop=0;run={start:Date.now(),ms:0,id:crypto.randomUUID()}
 storeRun();keepAwake()
}
function pauseRoutine(){
 if(run.start){run.ms+=Date.now()-run.start;run.start=0;lock?.release()}
 else{run.start=Date.now();keepAwake()}
 storeRun()
}
function stopRoutine(){
 if(confirm('¿Salir sin guardar esta rutina?')){run=null;lock?.release();storeRun()}
}
async function completeRoutine(){
 if(saving||!db||!run)return
 saving=true
 try{
 const end=run.start+totalMs-run.ms
 await save(make('exercise',{routine:'mobility',completedDay:dayKey(new Date(end)),id:run.id,text:'Movilidad para escalada',ms:totalMs,time:end}))
 done=true;run=null;lock?.release();storeRun()
 }catch{run.start=0;run.ms=totalMs-1000;storeRun();alert('No se pudo guardar. Libera espacio y pulsa Continuar.')}
 finally{saving=false}
}
setInterval(()=>{if(run?.start&&db){
 if(Date.now()-run.start+run.ms>=totalMs)completeRoutine()
 else drawRoutine()
}},200)
