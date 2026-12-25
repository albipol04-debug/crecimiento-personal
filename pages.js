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
