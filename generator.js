// Los índices corresponden al catálogo de posiciones. Cada pareja se programa junta.
const zones=[
 ['Cuerpo completo',[12,2,1,3,6,26,28,27,22,23,17,0,18,24,34,4,7,9,13,29,31,35]],
 ['Cadera y aductores',[18,19,24,28,33,34,3,4,7,9,29,31,35]],
 ['Hombros y espalda',[12,26,0,1,17,21,22,23,25]],
 ['Piernas',[2,3,6,19,20,27,28,4,7,13,15,29,31]],
 ['Movilidad para escalada',[12,26,2,3,1,17,28,34,18,4,7,9,13,29,31]]
]
const bilateral=new Set([4,7,9,13,15,29,31,35])
function buildSession(minutes,zone){
 const [name,available]=zones[zone]
 const seconds=minutes*60
 const rounds=minutes>=24?2:1
 const per=seconds/rounds
 const slots=Math.round(per/40)
 const work=Math.floor(per/slots)-10
 let extra=per%slots
 const items=[],used=new Map()
 let last=-1
 while(items.length<slots){
 const remaining=slots-items.length
 const options=available.filter(id=>id!==last&&(!bilateral.has(id)||(remaining>1&&items.length>0&&extra!==1)))
 const min=Math.min(...options.map(id=>used.get(id)||0))
 const pool=options.filter(id=>(used.get(id)||0)===min)
 const id=pool[Math.floor(Math.random()*pool.length)]
 const group=bilateral.has(id)?[id,id+1]:[id]
 const bonus=extra>=group.length?1:0
 for(const pose of group)items.push({pose,work:work+bonus,rest:10})
 extra-=bonus*group.length
 last=id;used.set(id,min+1)
 }
 return {text:name+' · '+minutes+' min',rounds,items}
}
function generator(){
 let suggestion
 form.innerHTML=`<h2 tabindex="-1" autofocus>Generar rutina</h2>
 <label>Duración en minutos<input id="minutes" type="number" inputmode="numeric" min="2" max="60" required value="10"></label>
 <div class="row quick">${[5,10,15,20].map(n=>`<button type="button" data-min="${n}">${n} min</button>`).join('')}</div>
 <label>Zona<select id="zone">${zones.map(([label],i)=>`<option value="${i}">${label}</option>`).join('')}</select></label>
 <small>El tiempo incluye 10 s de descanso tras cada posición. Cada lado recibe el mismo tiempo.</small>
 <button class="wide active" id="generate">Generar rutina</button>
 <section id="suggestion" aria-live="polite"></section>
 <footer class="row"><button type="button" onclick="modal.close()">Cerrar</button><button type="button" class="active" hidden id="usePlan">Editar y guardar</button></footer>`
 const reset=()=>{$('suggestion').replaceChildren();$('usePlan').hidden=true;$('generate').textContent='Generar rutina'}
 $('minutes').oninput=$('zone').onchange=reset
 form.querySelectorAll('[data-min]').forEach(b=>b.onclick=()=>{$('minutes').value=b.dataset.min;reset()})
 form.onsubmit=e=>{
 e.preventDefault()
 suggestion=buildSession(Number($('minutes').value),Number($('zone').value))
 $('suggestion').innerHTML=`<strong>${suggestion.text}</strong><small>${suggestion.items.length} posiciones · ${suggestion.rounds===1?'1 serie':'2 series'} · ${prettyTime(planMs(suggestion)/1000)}</small>
 ${suggestion.items.map(({pose,work})=>`<div class="poseLine">${drawing(pose,66)}<span>${catalog[pose][0]}<small>${work} s</small></span></div>`).join('')}`
 $('generate').textContent='Generar otra combinación'
 $('usePlan').hidden=false
 $('generate').scrollIntoView({block:'start'})
 }
 $('usePlan').onclick=()=>{
 const name=suggestion.text
 editPlan(false,suggestion)
 if(!plans().some(p=>p.text.toLowerCase()===name.toLowerCase()))$('planTitle').value=name
 }
 modal.showModal();modal.scrollTop=0
}
