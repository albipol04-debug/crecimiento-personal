function dayKey(d=new Date()){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function pageStats(records,today=dayKey()){
 const totals=new Map()
 for(const r of records){
  if(r.day<=today)totals.set(r.day,(totals.get(r.day)||0)+r.count)
 }
 const dates=[...totals.keys()].sort()
 const total=[...totals.values()].reduce((a,b)=>a+b,0)
 const span=dates.length?1+(Date.parse(today)-Date.parse(dates[0]))/86400000:0
 return {total,totals,dates,span,average:total/(dates.length||1),actual:total/(span||1)}
}
const fmt=(n,d=0)=>n.toLocaleString('es-ES',{maximumFractionDigits:d,useGrouping:'always'})
function recordPages(book,day=dayKey()){
 const name=rows.find(r=>r.id===book).text
 form.innerHTML=`<h2>Páginas leídas</h2><p>${esc(name)}</p>
 <label>Fecha<input id="readingDay" type="date" required min="1900-01-01" max="${dayKey()}" value="${day}"></label>
 <label>Total de páginas de este libro ese día<input id="count" type="number" inputmode="numeric" min="0" max="99999" required placeholder="Ej. 12"></label>
 <small id="previewCount"></small><p></p><div class="row"><button type="button" onclick="modal.close()">Cancelar</button><button class="active">Guardar</button></div>`
 const field=$('count'),when=$('readingDay')
 const find=()=>rows.find(r=>r.type==='pages'&&r.book===book&&r.day===when.value)
 const preview=()=>{
 const other=all('pages').filter(r=>r.day===when.value&&r.book!==book).reduce((a,r)=>a+r.count,0)
 $('previewCount').textContent='Todos los libros ese día · '+fmt(other+Number(field.value))+' páginas. '+(find()?'Al guardar se sustituye el total anterior de este libro. Usa 0 para borrarlo.':'')
 }
 when.onchange=()=>{field.value=find()?.count??'';preview()}
 field.oninput=preview;when.onchange()
 form.onsubmit=async e=>{
 e.preventDefault()
 const day=when.value,count=Number(field.value),old=find()
 try{
 if(count)await save(make('pages',{id:'pages-'+book+'-'+day,book,day,count,time:new Date(day+'T12:00:00').getTime()}))
 else if(old)await save(old,true)
 modal.close()
 }catch{alert('No se pudo guardar. Vuelve a intentarlo.')}
 }
 modal.showModal()
}
function mountPages(n){
 const records=all('pages'),s=pageStats(records)
 const today=s.totals.get(dayKey())||0
 if(n===0&&current){
 const mine=records.filter(r=>r.book===current)
 const count=mine.find(r=>r.day===dayKey())?.count||0
 view.querySelector('header').insertAdjacentHTML('afterend',`
 <section style="margin-top:16px;background:#eef3e9;border-radius:16px;padding:14px">
 <div class="row"><div><b>Hoy en este libro</b><h2>${count} ${count===1?'página':'páginas'}</h2></div>
 <button class="active" onclick="recordPages(current)">${count?'Editar páginas':'Anotar páginas'}</button></div>
 <small style="display:block;margin-top:10px">Hoy entre todos los libros · ${fmt(today)} pág.</small>
 ${s.total?'<button style="width:100%;margin-top:8px" onclick="show(2)">Si lees a diario · '+fmt(s.average*365)+' pág. al año →</button>':''}
 </section>
 ${mine.length?'<details><summary>Historial de páginas · '+fmt(mine.reduce((a,r)=>a+r.count,0))+' en total</summary>'+mine.map(r=>'<button style="display:block;width:100%;margin:5px 0" onclick="recordPages(current,\''+r.day+'\')">'+date(r.time)+' · '+r.count+' pág.</button>').join('')+'</details>':''}`)
 }
 if(n!==2)return
 const daily=s.average||10
 view.querySelector('h1').insertAdjacentHTML('afterend',`
 <section style="padding:20px;border-radius:18px;background:#174b3a;color:#fffdf7">
 <b style="color:#ffdc89">Lectura · Todos los libros</b>
 <p style="font-size:16px;margin-bottom:0">${s.total?'Si lees cada día a tu ritmo':'Ejemplo con 10 páginas al día'}</p>
 <div style="font: bold 43px Georgia">${fmt(daily*365)} <span style="font:18px Georgia">páginas al año</span></div>
 ${s.total?`<p style="font:14px/1.5 system-ui">${fmt(s.total)} páginas en ${s.dates.length} ${s.dates.length===1?"día":"días"} de lectura · ${fmt(daily,2)} pág. por día de lectura.</p>
 <div style="border-top:1px solid #ffffff44;padding-top:12px">Con tu frecuencia actual · <strong>${fmt(s.actual*365)} pág. al año</strong></div>
 <div style="font-size:13px;margin-top:6px">${fmt(s.actual,2)} pág. al día contando los días sin registro desde el primero. Ambas estimaciones usan 365 días.</div>`:'<p>Registra tus páginas en Lectura para ver tu propia estimación.</p>'}
 </section>
 <p>Hoy · ${fmt(today)} páginas entre todos tus libros</p>
 ${s.total?'<details><summary>Totales por día</summary>'+s.dates.reverse().map(d=>'<p>'+date(new Date(d+'T12:00:00'))+' · '+fmt(s.totals.get(d))+' pág.</p>').join('')+'</details>':''}`)
}

