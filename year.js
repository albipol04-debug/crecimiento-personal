let yearShown=new Date().getFullYear()
let activity
const activityLabels=['Sin registro','Lectura','Movilidad','Ambas']
function collectActivity(){
 const days=new Map()
 for(const r of rows){
 if(!['note','pages','exercise','book'].includes(r.type))continue
 if(r.type==='book'&&!r.finishedAt)continue
 const key=r.day||r.completedDay||dayKey(new Date(r.finishedAt||r.time))
 if(key>dayKey())continue
 const entry=days.get(key)||{kind:0,records:[],partial:false}
 entry.kind|=r.type==='exercise'?2:1
 if(r.routine==='partial')entry.partial=true
 entry.records.push(r)
 days.set(key,entry)
 }
 return days
}
function annual(){
 activity=collectActivity()
 const entries=[...activity].filter(([key])=>key.startsWith(yearShown+'-'))
 const read=entries.filter(([,a])=>a.kind&1).length
 const move=entries.filter(([,a])=>a.kind&2).length
 const now=new Date()
 const months=Array.from({length:12},(_,m)=>{
 const d=new Date(yearShown,m,1,12)
 const name=d.toLocaleDateString('es',{month:'long'})
 let cells='',count=0
 while(d.getMonth()===m){
 const k=dayKey(d),a=activity.get(k)
 if(a)count++
 cells+='<i class="kind'+(a?.kind||0)+(k>dayKey()?' future':'')+'" style="grid-column:'+((d.getDay()+6)%7+1)+'"></i>'
 d.setDate(d.getDate()+1)
 }
 return `<button class="monthTile" aria-label="${name}, ${count} días activos" onclick="inspectMonth(${m})"><span>${name.slice(0,3)} <em>${count}</em></span><span class="dots">${cells}</span></button>`
 }).join('')
 return `<div class="monthbar"><button aria-label="Año anterior" onclick="switchYear(-1)">‹</button><h2>${yearShown}</h2><button aria-label="Año siguiente" onclick="switchYear(1)" ${yearShown>=now.getFullYear()?'disabled':''}>›</button></div>
 <div class="metrics"><div>${entries.length}<small>Días activos</small></div><div>${read}<small>Lectura</small></div><div>${move}<small>Movilidad</small></div></div>
 <div class="legend">${[1,2,3,0].map(i=>'<span><i class="kind'+i+'"></i>'+activityLabels[i]+'</span>').join('')}</div>
 <div class="yearGrid">${months}</div><small>Toca un mes para ver cada día. Cuentan las páginas, los apuntes, los libros terminados y cualquier sesión de ejercicio, incluso parcial.</small>`
}
function switchYear(delta){
 yearShown+=delta
 $('annual').innerHTML=annual()
 $('readingGoal').innerHTML=goalView()
}
function inspectMonth(m){
 const d=new Date(yearShown,m,1,12)
 let cells='',last=''
 const name=d.toLocaleDateString('es',{month:'long',year:'numeric'})
 while(d.getMonth()===m){
 const k=dayKey(d),a=activity.get(k)
 if(a)last=k
 cells+=`<button type="button" class="kind${a?.kind||0}" style="grid-column:${(d.getDay()+6)%7+1}" aria-label="${date(d)}, ${activityLabels[a?.kind||0]}" data-day="${k}" ${k>dayKey()?'disabled':''}>${d.getDate()}${a?.partial?'<sup>•</sup>':''}</button>`
 d.setDate(d.getDate()+1)
 }
 form.innerHTML=`<h2 autofocus tabindex="-1">${name}</h2><div class="daysGrid">${[...'LMXJVSD'].map(l=>'<b>'+l+'</b>').join('')}${cells}</div><small>• Incluye una sesión parcial</small><section id="dayLog"></section><button class="wide" type="button" onclick="modal.close()">Cerrar</button>`
 const showLog=k=>{
 form.querySelectorAll('[data-day]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.day===k)))
 const records=activity.get(k)?.records||[]
 $('dayLog').innerHTML='<h3>'+date(new Date(k+'T12:00:00'))+'</h3>'+(records.map(r=>{
 const book=rows.find(b=>b.id===r.book)
 if(r.type==='exercise')return '<p>'+esc(r.text)+' · '+duration(r.ms)+'</p>'
 if(r.type==='book')return '<p>Libro terminado · '+esc(r.text)+'</p>'
 return '<p><strong>'+esc(book?.text||'Lectura')+'</strong><br>'+(r.type==='pages'?r.count+' páginas':esc(r.text)+(r.photo?'<img loading="lazy" alt="Apunte" src="'+r.photo+'">':''))+'</p>'
 }).join('')||'<p>Sin actividad registrada.</p>')
 }
 form.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>showLog(b.dataset.day))
 showLog(last||dayKey(new Date(yearShown,m,1)))
 modal.showModal();modal.scrollTop=0
}
function goalForYear(){
 return rows.find(r=>r.id==='goals-'+yearShown)||{id:'goals-'+yearShown,type:'goals',books:12,pages:3650}
}
function goalView(){
 const g=goalForYear(),now=new Date()
 const books=completedBooks().filter(b=>new Date(b.finishedAt).getFullYear()===yearShown).length
 const pages=all('pages').filter(r=>r.day.startsWith(yearShown+'-')&&r.day<=dayKey()).reduce((a,r)=>a+r.count,0)
 const left=(Date.UTC(yearShown+1,0,1)-Date.parse(dayKey()))/86400000
 const needed=Math.ceil((g.pages-pages)/Math.max(left,1))
 function meter(value,target,label){
 return `<div class="goalLine"><strong>${label}</strong><span>${fmt(value)} de ${fmt(target)}</span></div><progress aria-label="${label}" value="${Math.min(value,target)}" max="${target}"></progress>`
 }
 return `<h2>Reto de lectura · ${yearShown}</h2>
 ${meter(books,g.books,'Libros leídos')}${meter(pages,g.pages,'Páginas')}
 <p>${books>=g.books&&pages>=g.pages?'¡Has alcanzado las dos metas!':pages>=g.pages?'¡Objetivo de páginas conseguido!':left>0?'Desde hoy, '+fmt(needed)+(needed===1?' página al día':' páginas al día')+' para alcanzar tu meta de páginas.':'Quedaron '+fmt(g.pages-pages)+' páginas para tu meta.'}</p>
 <button class="wide" onclick="editGoals()">Editar objetivos</button>`
}
function editGoals(){
 const g=goalForYear()
 form.innerHTML=`<h2 autofocus tabindex="-1">Objetivos de ${yearShown}</h2>
 <label>Libros al año<input type="number" inputmode="numeric" id="bookTarget" min="1" max="9999" required value="${g.books}"></label>
 <label>Páginas al año<input type="number" inputmode="numeric" id="pageTarget" min="1" max="9999999" required value="${g.pages}"></label>
 <small>Los dos objetivos son independientes. Contamos las páginas registradas entre todos tus libros.</small>
 <div class="row"><button type="button" onclick="modal.close()">Cancelar</button><button class="active">Guardar</button></div>`
 form.onsubmit=async e=>{
 e.preventDefault()
 try{await save(make('goals',{...g,books:Number($('bookTarget').value),pages:Number($('pageTarget').value)}));modal.close();$('readingGoal').scrollIntoView({block:'center'})}
 catch{alert('No se pudieron guardar los objetivos.')}
 }
 modal.showModal()
}

