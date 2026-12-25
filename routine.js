const drawing=(i,w)=>'<img src="poses/'+i+'.svg" alt="'+catalog[i][0]+'" style="width:'+w+'px;vertical-align:middle;margin:5px auto;max-width:100%">'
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
function routineState(){
 const p=run.plan||basePlan
 const per=roundSeconds(p),total=per*p.rounds
 const elapsed=run.ms+(run.start?Date.now()-run.start:0)
 const sec=Math.max(0,Math.floor(elapsed/1000))
 const round=Math.floor(sec/per)
 if(sec>=total)return {finished:true,p,total}
 let offset=sec%per,i=0
 while(offset>=p.items[i].work+p.items[i].rest){
 offset-=p.items[i].work+p.items[i].rest
 i++
 }
 const item=p.items[i],rest=offset>=item.work
 const span=rest?item.rest:item.work
 const remain=item.work+(rest?item.rest:0)-offset
 const next=i+1<p.items.length?p.items[i+1]:round+1<p.rounds?p.items[0]:null
 return {p,total,round,item,i,next,rest,span,remain,elapsed,sec}
}
function skipPosition(){
 if(!run||saving)return
 const state=routineState()
 if(state.finished)return
 const {sec,elapsed,rest,item,remain,next}=state
 if(!next&&!rest&&!confirm('¿Saltar la última posición y finalizar la sesión parcial?'))return
 const target=(sec+remain+(rest?0:item.rest))*1000
 const actual=run.ms+(run.start?Date.now()-run.start:0)
 run.jumped=(run.jumped||0)+Math.max(0,target-Math.max(actual,elapsed))
 if(!rest)run.skipped=(run.skipped||0)+1
 run.ms=target
 if(run.start)run.start=Date.now()
 storeRun()
}
function drawRoutine(){
 const box=document.getElementById('mobility')
 if(!box)return
 if(!run){box.innerHTML=planView();return}
 const {finished,p,round,i,item,next,rest,span,remain}=routineState()
 if(finished){completeRoutine();return}
 const phase=[round,i,rest,!!run.start].join('-')
 if(previous!==phase){
 previous=phase
 const [name,,hint]=catalog[item.pose]
 const coming=next?catalog[next.pose][0]:''
 box.innerHTML=`<div class="playing">
 <small>Serie ${round+1}/${p.rounds} · Posición ${i+1}/${p.items.length} · ${!run.start?'En pausa':rest?'Descanso':'En movimiento'}</small>
 <h2>${rest?(next?'Descanso':'Descanso final'):name}</h2>
 ${drawing(rest&&next?next.pose:item.pose,205)}
 <div id="countRing"><div></div></div>
 <p>${rest?(next?'Prepara la siguiente posición.':'Respira y relájate.'):hint}</p>
 <small>${next?'Siguiente · '+coming:'Última posición'}</small></div>
 <div class="row"><button class="active" onclick="pauseRoutine()">${run.start?'Pausar':'Continuar'}</button>
 <button onclick="skipPosition()">${rest?'Saltar descanso':'Saltar'} ⏭</button></div>
 <button class="finish" onclick="stopRoutine()">Terminar</button>`
 }
 const ring=$('countRing')
 ring.style.background='conic-gradient('+(rest?'#c08c32':'#22644f')+' '+remain/span*100+'%,#e6efe7 0)'
 ring.firstChild.textContent=prettyTime(remain).padStart(5,'0')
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
 view.scrollTop=0;run={plan:structuredClone(plan()),start:Date.now(),ms:0,id:crypto.randomUUID()}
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
 const selected=run.plan||basePlan
 const totalMs=planMs(selected)
 const end=run.start?run.start+totalMs-run.ms:Date.now()
 const partial=!!run.skipped
 const worked=Math.max(0,totalMs-(run.jumped||0))
 await save(make('exercise',{routine:partial?'partial':'mobility',completedDay:dayKey(new Date(end)),id:run.id,text:selected.text+(partial?' · Parcial ('+run.skipped+(run.skipped===1?' posición saltada)':' posiciones saltadas)'):''),ms:worked,time:end}))
 done=partial?2:1;run=null;lock?.release();storeRun()
 }catch{run.start=0;run.ms=planMs(run.plan||basePlan)-1000;storeRun();alert('No se pudo guardar. Libera espacio y pulsa Continuar.')}
 finally{saving=false}
}
setInterval(()=>{if(run?.start&&db){
 if(Date.now()-run.start+run.ms>=planMs(run.plan||basePlan))completeRoutine()
 else drawRoutine()
}},200)

