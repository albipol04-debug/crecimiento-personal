function stretchStats(sessions,now=new Date()){
 const today=dayKey(now)
 const dates=new Set(sessions.filter(s=>s.routine==='mobility'||(!s.routine&&s.text==='Movilidad para escalada'&&s.ms===390000)).map(s=>s.completedDay||dayKey(new Date(s.time))).filter(k=>k<=today))
 let last=-Infinity,best=0,length=0
 for(const k of [...dates].sort()){
 const ordinal=Date.parse(k)/86400000
 length=ordinal===last+1?length+1:1
 best=Math.max(best,length)
 last=ordinal
 }
 return {dates,today,best,current:Date.parse(today)/86400000-last<=1?length:0}
}
function streakCard(sessions){
 const {dates,today,best,current}=stretchStats(sessions)
 const complete=dates.has(today)
 const label=n=>n+(n===1?' día':' días')
 const monday=new Date(today+'T12:00:00')
 monday.setDate(monday.getDate()-(monday.getDay()+6)%7)
 const week=Array.from('LMXJVSD',(letter,i)=>{
 const d=new Date(monday);d.setDate(d.getDate()+i)
 const key=dayKey(d),done=dates.has(key)
 return `<div aria-label="${date(d)}${done?', completada':''}" class="${key===today?'today ':''}${done?'checked':''}">${letter}<span>${done?'✓':d.getDate()}</span></div>`
 }).join('')
 return `<section class="card pad streak" data-day="${today}">
 <div class="row"><h2>Estiramientos</h2>${icon('flame')}</div>
 <div class="row counters"><div><strong>${label(current)}</strong><small>Racha actual</small></div><div><strong>${label(best)}</strong><small>Récord</small></div></div>
 <div class="week">${week}</div>
 <p>${complete?'¡Rutina de hoy completada!':current?'Completa la rutina hoy para llegar a '+label(current+1)+'.':'Completa la rutina de movilidad para empezar una racha.'}</p>
 ${complete?'':'<button class="active wide" onclick="show(1)">'+(run?'Volver a la rutina':'Ir a la rutina')+'</button>'}
 <details><summary>Calendario mensual</summary><div id="month">${monthView(0,dates,today)}</div><small>Cuenta una rutina guiada completa por día. El cronómetro libre no suma días.</small></details>
 </section><h2>Lectura</h2>`
}
function monthView(offset,dates,today){
 const now=new Date(today+'T12:00:00'),d=new Date(now.getFullYear(),now.getMonth()+offset,1,12)
 const title=d.toLocaleDateString('es',{month:'long',year:'numeric'})
 const month=d.getMonth()
 let cells='',count=0
 while(d.getMonth()===month){
 const key=dayKey(d),done=dates.has(key)
 if(done)count++
 cells+=`<div style="grid-column:${(d.getDay()+6)%7+1}" class="${key===today?'today ':''}${done?'checked':''}"><span>${d.getDate()}</span></div>`
 d.setDate(d.getDate()+1)
 }
 return `<div class="monthbar"><button aria-label="Mes anterior" onclick="changeMonth(${offset-1})">‹</button><b>${title}</b><button aria-label="Mes siguiente" ${offset===0?'disabled':''} onclick="changeMonth(${offset+1})">›</button></div><div class="week">${Array.from('LMXJVSD',c=>'<div>'+c+'</div>').join('')}${cells}</div><small>${count} ${count===1?'día completado':'días completados'} este mes</small>`
}
function changeMonth(offset){
 const {dates,today}=stretchStats(all('exercise'))
 $('month').innerHTML=monthView(offset,dates,today)
}
function updateDay(){
 const card=document.querySelector('.streak')
 if(card&&card.dataset.day!==dayKey())show(2)
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateDay()})
setInterval(updateDay,30000)
