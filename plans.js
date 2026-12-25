const extraMoves=[
 ['Mariposa sentada','Junta las plantas de los pies y relaja las rodillas hacia los lados.'],
 ['Estiramiento en V','Sentado, separa las piernas e inclínate un poco hacia delante.'],
 ['Pinza sentada','Alarga la espalda y lleva las manos hacia las piernas sin forzar.'],
 ['Esfinge','Boca abajo, apoya los antebrazos y eleva suavemente el pecho.'],
 ['Gato','A cuatro apoyos, redondea la espalda al soltar el aire.'],
 ['Vaca','A cuatro apoyos, abre el pecho y deja bajar suavemente el abdomen.'],
 ['Puente de glúteos','Boca arriba, flexiona las rodillas y eleva la pelvis con los pies apoyados.'],
 ['Rodillas al pecho','Tumbado boca arriba, acerca las dos rodillas al pecho sin tirar del cuello.'],
 ['Extensión de hombros','De pie, entrelaza las manos detrás de la espalda y alarga los brazos.'],
 ['Flexión de pie','Dobla suavemente las rodillas y relaja el tronco hacia delante.']
]
const hipMoves=[
 ['Sentadilla con apertura','Sujétate a una silla estable. Baja con las rodillas alineadas con los pies, abre suavemente las caderas y vuelve a subir.'],
 ...['derecha','izquierda'].map(side=>['Balanceo en zancada · '+side,'Adelanta la pierna '+side+' y apoya la otra rodilla. Alterna una zancada corta con llevar la cadera atrás y estirar la pierna adelantada.']),
 ...['derecha','izquierda'].map(side=>['Balanceo de aductores · '+side,'A cuatro apoyos, extiende la pierna '+side+' hacia el lado. Lleva la cadera atrás y vuelve despacio sin redondear la espalda.']),
 ['Rana en antebrazos','Desde cuatro apoyos, separa las rodillas sobre una esterilla, con los pies hacia fuera. Apoya los antebrazos sin forzar la apertura.'],
 ['Rotaciones 90/90','Siéntate con los pies separados y las manos apoyadas detrás. Gira ambas rodillas de lado a lado lentamente, sin obligarlas a tocar el suelo.'],
 ...['derecha','izquierda'].map(side=>['Rodilla cruzada · '+side,'Boca arriba, acerca la rodilla '+side+' al pecho y guíala suavemente hacia el lado contrario. Mantén los hombros apoyados.'])
]
const hipPlan={type:'plan',id:'hips',text:'Apertura y movilidad de cadera',rounds:1,items:hipMoves.map((_,i)=>({pose:28+i,work:30,rest:10}))}

const catalog=[...positions,...[...extraMoves,...hipMoves].map(([name,hint])=>[name,null,hint])]
const basePlan={type:'plan',id:'base',text:'Movilidad para escalada',rounds:2,items:positions.map((_,pose)=>({pose,work:30,rest:10}))}
const plans=()=>[all('plan').find(p=>p.id==='base')||basePlan,all('plan').find(p=>p.id==='hips')||hipPlan,...all('plan').filter(p=>!['base','hips'].includes(p.id))]
const plan=()=>plans().find(p=>p.id===localStorage.getItem('stretchPlan'))||plans()[0]
const roundSeconds=p=>p.items.reduce((s,x)=>s+x.work+x.rest,0)
const planMs=p=>roundSeconds(p)*p.rounds*1000
const prettyTime=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
function choosePlan(id){
 localStorage.setItem('stretchPlan',id)
 done=false;drawRoutine()
}
function planView(){
 const p=plan()
 return `<header>${landscape()}<div><small>Mis entrenamientos</small>
 <details id="choose"><summary>${drawing(p.items[0].pose,60)}<span>${esc(p.text)}</span></summary>
 ${plans().map(o=>`<button class="poseLine" aria-pressed="${p.id===o.id}" onclick="choosePlan('${o.id}')"><span>${esc(o.text)}<small>${prettyTime(planMs(o)/1000)} · ${o.items.length} posiciones</small><span class="thumbs">${o.items.slice(0,4).map(x=>drawing(x.pose,54)).join('')}</span></span>${p.id===o.id?'✓':''}</button>`).join('')}
 </details>
 <div class="metrics"><div>${p.items.length}<small>Posiciones</small></div><div>${p.rounds}<small>${p.rounds===1?"Serie":"Series"}</small></div><div>${prettyTime(planMs(p)/1000)}<small>Min : seg</small></div></div></div></header>
 ${done?'<p role="status">'+(done===2?'Sesión parcial guardada.':'¡Rutina completada y guardada!')+'</p>':''}
 <button class="active wide" onclick="beginRoutine()">Empezar rutina</button>
 <div class="row planButtons"><button onclick="editPlan(true)">Editar rutina</button><button onclick="editPlan(false)">＋ Crear rutina</button></div>
 <button class="generate wide" onclick="generator()">Generar rutina personalizada</button>
 <details><summary>Ver posiciones y tiempos</summary>
 ${p.items.map(({pose,work,rest},i)=>`<div class="poseLine">${drawing(pose,64)}<span>${i+1}. ${esc(catalog[pose][0])}<small>${work} s · Descanso ${rest} s</small></span>${catalog[pose][1]?'<a aria-label="Ver vídeo" target="_blank" rel="noopener" href="'+link(catalog[pose][1])+'">↗</a>':''}</div>`).join('')}
 <small>Muévete sin dolor y sin forzar. ${p.items.some(x=>x.pose>=28)?'Referencias de cadera · <a target="_blank" rel="noopener" href="https://health.clevelandclinic.org/hip-opening-stretches">Cleveland Clinic</a> y <a target="_blank" rel="noopener" href="https://www.fitandwell.com/exercise/flexibility/best-hip-mobility-moves">Fit&amp;Well</a>.':''}</small></details>`
}
let draft
function editPlan(editing,source){
 draft=editing?structuredClone(plan()):make('plan',{text:'',rounds:1,items:[]})
 if(source)draft=make("plan",{text:copyName(source.text),rounds:source.rounds,items:structuredClone(source.items)})
 const first=draft.items[0]||{work:30,rest:10}
 form.innerHTML=`<h2 tabindex="-1" autofocus>${editing?'Editar rutina':'Nueva rutina'}</h2>
 ${editing?'<button class="wide" type="button" id="copyDraft" onclick="saveAsCopy()">Crear una copia</button>':''}
 <label>Nombre<input id="planTitle" maxlength="80" required placeholder="Ej. Movilidad de mañana"></label>
 <div class="row"><label>Series<input id="rounds" type="number" inputmode="numeric" min="1" max="99" required value="${draft.rounds}"></label>
 <label>Ejercicio (s)<input id="work" type="number" inputmode="numeric" min="1" max="3600" required value="${first.work}"></label>
 <label>Descanso (s)<input id="rest" type="number" inputmode="numeric" min="0" max="3600" required value="${first.rest}"></label></div>
 <small>Los tiempos se aplican al añadir posiciones. También puedes cambiarlos una a una.</small>
 <button type="button" class="wide" onclick="applyTimes()">Aplicar tiempos a todas</button>
 <details id="catalog"><summary>${drawing(18,54)}<span>Añadir ejercicios</span></summary>
 <button type="button" class="wide" onclick="const search=this.nextElementSibling;search.value=search.value==='cadera'?'':'cadera';search.oninput({target:search});this.textContent=search.value?'Ver todos los ejercicios':'Filtrar por cadera'">Filtrar por cadera</button>
 <input type="search" placeholder="Buscar por nombre" aria-label="Buscar ejercicio">
 <div id="choices">${catalog.map(([name,,hint],pose)=>`<div class="choice">
 <button class="poseLine" type="button" aria-label="Añadir ${name}" onclick="appendMove(${pose})">${drawing(pose,92)}<span>${name}<small>${hint}</small></span></button>
 <div class="quantity"><button type="button" aria-label="Quitar una repetición de ${name}" onclick="subtractMove(${pose})">−</button>
 <output aria-live="polite" aria-label="Repeticiones de ${name}">0</output>
 <button type="button" aria-label="Sumar una repetición de ${name}" onclick="appendMove(${pose})">+</button></div></div>`).join('')}</div>
 <button type="button" class="wide" onclick="closeCatalog()">Ver mi selección</button></details>
 <h3>Mis posiciones</h3><div id="order"></div>
 ${editing?'<button type="button" class="danger" onclick="removePlan()">'+(['base','hips'].includes(draft.id)?'Restaurar rutina original':'Eliminar rutina')+'</button>':''}
 <footer><b id="total" aria-live="polite"></b><div class="row"><button type="button" onclick="modal.close()">Cancelar</button><button id="savePlan" class="active">Guardar</button></div></footer>`
 $('planTitle').value=draft.text
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 $('catalog').querySelector('input').oninput=e=>Array.from($('choices').children).forEach((b,i)=>b.hidden=!normalize(catalog[i][0]+(i>=28?' cadera':'')).includes(normalize(e.target.value)))
 $('catalog').ontoggle=()=>{if($('catalog')?.open)$('catalog').scrollIntoView({block:'start'})}
 form.oninput=updateTotal
 modal.addEventListener('close',()=>{form.oninput=null},{once:true})
 form.onsubmit=async e=>{
 e.preventDefault()
 draft.text=$('planTitle').value.trim()
 if(!draft.text||!draft.items.length)return alert('Añade un nombre y al menos un ejercicio.')
 if(plans().some(p=>p.id!==draft.id&&p.text.toLowerCase()===draft.text.toLowerCase()))return alert('Ya existe una rutina con ese nombre.')
 draft.time=Date.now()
 try{localStorage.setItem('stretchPlan',draft.id);done=false;await save(draft);modal.close()}catch{alert('No se pudo guardar la rutina.')}
 }
 drawOrder()
 modal.showModal();modal.scrollTop=0
}
async function removePlan(){
 if(!confirm(['base','hips'].includes(draft.id)?'¿Restaurar los ejercicios y tiempos originales?':'¿Eliminar esta rutina? Se conservarán tus sesiones.'))return
 await save(draft,true);modal.close()
}
function updateTotal(){
 if(!$('rounds'))return
 draft.rounds=Number($('rounds').value)
 $('total').textContent=draft.items.length+(draft.items.length===1?' posición · ':' posiciones · ')+prettyTime(planMs(draft)/1000)+' en total'
 $('savePlan').disabled=!draft.items.length
}
function drawOrder(){
 Array.from($('choices').children).forEach((btn,idx)=>{
 const count=draft.items.filter(x=>x.pose===idx).length
 btn.querySelector('output').textContent=count
 btn.querySelector('.quantity button').disabled=count===0
 btn.classList.toggle('picked',!!count)
 })
 $('order').innerHTML=draft.items.map(({pose,work,rest},i)=>`<section class="ordered">
 <div class="poseLine">${drawing(pose,54)}<strong>${i+1}. ${esc(catalog[pose][0])}</strong></div>
 <div class="controls">
 ${['work','rest'].map(k=>`<label>${k==='work'?'Activo':'Pausa'} (s)<input type="number" inputmode="numeric" required min="${k==='work'?1:0}" max="3600" value="${k==='work'?work:rest}" oninput="draft.items[${i}].${k}=Number(this.value)"></label>`).join('')}
 <button type="button" aria-label="Subir posición" ${i?'':'disabled'} onclick="moveItem(${i},-1)">↑</button>
 <button type="button" aria-label="Bajar posición" ${i<draft.items.length-1?'':'disabled'} onclick="moveItem(${i},1)">↓</button>
 <button type="button" aria-label="Quitar posición" onclick="moveItem(${i},0)">×</button></div></section>`).join('')||'<p>Elige tu primera posición del catálogo.</p>'
 updateTotal()
}
function moveItem(i,dir){
 const [x]=draft.items.splice(i,1)
 if(dir)draft.items.splice(i+dir,0,x)
 drawOrder()
}
function validTimes(){return $('work').reportValidity()&&$('rest').reportValidity()}
function times(){return {work:Number($('work').value),rest:Number($('rest').value)}}
function applyTimes(){
 if(!validTimes())return
 draft.items.forEach(x=>Object.assign(x,times()))
 drawOrder()
}

function subtractMove(pose){
 for(let i=draft.items.length-1;i>=0;i--){
 if(draft.items[i].pose===pose){moveItem(i,0);return}
 }
}
function appendMove(pose){
 if(!validTimes())return
 draft.items.push({pose,...times()})
 drawOrder()
}
function closeCatalog(){
 $('catalog').open=false
 $('catalog').scrollIntoView({block:'start'})
}

function savedVersion(session){
 if(session.snapshot)return session.snapshot
 if(session.routine==='free')return null
 const name=session.text.split(' · Parcial (')[0]
 return plans().find(p=>p.text===name)||null
}
function sessionHistory(){
 const list=all('exercise')
 if(!list.length)return '<p class="card pad">Al terminar una rutina podrás repetirla desde aquí.</p>'
 let day=''
 return list.map(s=>{
 const d=date(s.time),heading=day===d?'':'<b>'+icon('calendar-days')+d+'</b>'
 day=d
 const p=savedVersion(s)
 const time=new Date(s.time).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})
 return heading+`<section class="card pad past">
 <strong>${esc(s.text)}</strong><small>${time} · ${duration(s.ms||0)}</small>
 ${p?`<div class="thumbs">${p.items.slice(0,4).map(x=>drawing(x.pose,50)).join('')}</div>
 <small>${p.items.length} posiciones · ${p.rounds} ${p.rounds===1?'serie':'series'} · ${prettyTime(planMs(p)/1000)}</small>
 ${!s.snapshot?'<small>Sesión antigua. Solo está disponible la rutina actual con ese nombre.</small>':''}
 ${s.routine==='partial'?'<small>Al repetir se incluyen las posiciones saltadas.</small>':''}
 <button class="active wide" onclick="repeatSession('${s.id}')">${icon('rotate-ccw')}${s.snapshot?'Repetir rutina':'Repetir versión actual'}</button>`:'<small>Sesión anterior sin ejercicios guardados.</small>'}
 <details><summary>Detalles y opciones</summary>
 ${p?''+p.items.map((x,i)=>'<div class="poseLine">'+drawing(x.pose,55)+'<span>'+(i+1)+'. '+esc(catalog[x.pose][0])+'<small>'+x.work+' s · Descanso '+x.rest+' s</small></span></div>').join('')+'<button class="wide" onclick="copySession(\''+s.id+'\')">Guardar como nueva rutina</button>':''}
 <div class="row"><button onclick="edit('${s.id}')">Renombrar</button><button onclick="erase('${s.id}')">Eliminar</button></div></details></section>`
 }).join('')
}
function repeatSession(id){
 if(run||saving)return
 const p=savedVersion(rows.find(s=>s.id===id))
 if(p)beginRoutine(p)
}
function copySession(id){
 const p=savedVersion(rows.find(s=>s.id===id))
 if(p)editPlan(false,p)
}
function copyName(name){
 const root=name.slice(0,65)
 let title=root+' · Copia',i=2
 while(plans().some(p=>p.text.toLowerCase()===title.toLowerCase()))title=root+' · Copia '+i++
 return title
}
function saveAsCopy(){
 $('planTitle').value=copyName($('planTitle').value.trim()||draft.text)
 draft.id=crypto.randomUUID()
 $('copyDraft').remove()
 form.querySelector('.danger')?.remove()
 form.querySelector('h2').textContent='Nueva copia'
 modal.scrollTop=0
 $('planTitle').select()
}
