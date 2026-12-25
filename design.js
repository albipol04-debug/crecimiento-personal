function landscape(book=false){
 return `<svg class="scene" viewBox="0 0 360 172" aria-hidden="true">
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#96d7d0"/><stop offset=".68" stop-color="#ffe7bd"/></linearGradient></defs>
 <path fill="url(#sky)" d="M0 0H360V172H0Z"/>
 <circle cx="248" cy="61" r="37" fill="#fff3bc"/>
 <path fill="#94baba" d="M0 94L70 43 90 59 141 24 197 79 218 63 267 100 313 47 360 74V172H0"/>
 <path fill="#f3f6e8" d="M104 49L141 24 176 58 147 42 150 51 130 40Z"/>
 <path fill="#589994" d="M0 76L39 57 90 94 114 76 189 115 308 63 360 100V172H0"/>
 <path fill="#277872" d="M0 81Q49 87 133 127L239 104 360 73V172H0"/>
 <path fill="#104c49" d="M0 113Q163 168 360 102V172H0"/>
 ${[2,17,31,44,55,312,328,345,358].map((x,i)=>'<path fill="#103f40" transform="translate('+x+' 150) scale('+(1.45-(i%5)*.19)+')" d="M0 -63L-10 -35H-6L-14 -17H-9L-17 0H17L9 -17H14L6 -35H10Z"/>').join('')}
 <path stroke="#245761" fill="none" stroke-width="1.7" stroke-linecap="round" d="M53 29q5 -1 8 4 2 -6 8 -6M77 19q4 -1 6 3 2 -4 6 -4"/>
 ${book?`<g transform="translate(180 140)"><ellipse cy="9" rx="114" ry="9" fill="#062c32" opacity=".45"/>
 <path fill="#de8b38" d="M-94 -36L0 -18 94 -36 104 5 0 14 -104 5Z"/>
 ${[-1,1].map(s=>'<g transform="scale('+s+' 1)"><path fill="#efcb91" d="M0 -30L84 -43 98 1 0 11Z"/><path fill="#fff9df" d="M0 -38Q38 -62 79 -53L93 -6Q39 -11 0 9Z"/><path fill="none" stroke="#ded4b0" stroke-width="2" d="M12 -29Q43 -43 70 -42 M13 -21Q45 -35 72 -34 M14 -13Q45 -27 74 -26 M14 -5Q45 -19 76 -18"/></g>').join('')}
 <path fill="#ed7453" d="M24 -48L34 -51 39 15 33 11 28 17Z"/></g>`:''}</svg>`
}
const journalID='personal'
function journalEntries(){
 return current===journalID?all('reflection'):all('note').filter(r=>r.book===current)
}
function journalActions(){return `<section class="row actions"><button onclick="note(true)">${icon('mic')}Dictar</button><button onclick="note()">${icon('pen-line')}Escribir</button><label class="button">${icon('camera')}Cámara<input hidden type="file" accept="image/*" capture="environment" onchange="photo(this.files[0])"></label></section>
 `}
function library(){
 const personal=current===journalID||(!current&&localStorage.getItem('selectedBook')===journalID)
 const tab=`<button class="personalTab ${personal?'active':''}" aria-pressed="${personal}" onclick="current=journalID;show(0)">${icon('notebook-pen')}Reflexiones personales</button>`
 return tab+libraryBody(personal)
}
function libraryBody(personal){
 const archived=completedBooks().filter(b=>b.archived)
 const recover=archived.length?'<button class="recover" onclick="recoverBooks()">'+icon('archive-restore')+'Recuperar libro ('+archived.length+')</button>':''
 const books=all('book').filter(b=>!b.archived),book=books.find(b=>b.id===current)||books.find(b=>b.id===localStorage.getItem('selectedBook'))||books[0]
 if(personal){
 current=journalID
 localStorage.setItem('selectedBook',current)
 const notes=journalEntries()
 return recover+shelf(books)+`<section class="card pad forecast"><b>Mi diario personal</b><h2 style="margin-top:8px">¿Qué te ronda la cabeza hoy?</h2><p>Guarda una idea, una experiencia o algo que quieras recordar.</p></section>
 <h2>Nueva reflexión</h2>${journalActions()}
 <h2>Mis reflexiones · ${notes.length}</h2><article>${historyList(notes)||'<p class="card pad">Tus reflexiones aparecerán aquí por fecha.</p>'}</article>`
 }
 if(!book)current=null
 if(!book&&archived.length)return recover+'<section class="welcome card">'+landscape(true)+'<div><h2>Todos tus libros están leídos</h2><p>Puedes consultar los apuntes en Progreso o recuperar un libro para seguir escribiendo.</p><button class="active wide" onclick="newBook()">Añadir otro libro</button><button class="wide" style="margin-top:10px" onclick="show(2)">Ver libros leídos</button></div></section>'
 if(!book)return `<section class="welcome card">${landscape(true)}<div><h2>Tu diario de lectura</h2><p>Empieza con el libro que tienes entre manos. Guarda tus ideas y descubre cuánto lees cada día.</p><button class="active wide" onclick="newBook()">${icon('plus')}Añadir mi primer libro</button></div></section>
 <h2>Para empezar</h2><section class="card"><button class="line" onclick="show(1)">${icon('timer')}<span>Estiramientos<small>Elige o crea tu rutina</small></span>${icon('chevron-right')}</button><button class="line" onclick="show(2)">${icon('chart-no-axes-column-increasing')}<span>Proyección anual<small>Descubre el efecto de leer a diario</small></span>${icon('chevron-right')}</button></section>`
 current=book.id
 localStorage.setItem('selectedBook',current)
 const notes=all('note').filter(r=>r.book===current),records=all('pages'),mine=records.filter(r=>r.book===current)
 const today=mine.find(r=>r.day===dayKey())?.count||0
 const total=pageStats(records).totals.get(dayKey())||0
 return `${recover}${shelf(books)}
 <section class="card book">
 <header>${book.cover?'<img alt="Portada" src="'+book.cover+'">':'<div class="cover"></div>'}<div><h2>${esc(book.text)}</h2><small>${esc(book.author)||'En lectura'}</small></div><button aria-label="Editar libro" onclick="newBook(true)">${icon('pencil')}</button></header>
 <button class="markRead" onclick="setRead(current,true)">${icon('check-circle')}Leído</button>
 <div class="row"><div><strong>${today} pág. hoy</strong><small>${fmt(total)} entre todos tus libros</small></div><button class="active" onclick="recordPages(current)">${icon(today?'pencil':'plus')}${today?'Editar':'Anotar'} páginas</button></div>
 ${mine.length?`<details><summary>Historial · ${fmt(pageStats(mine).total)} páginas</summary>${mine.map(r=>`<button class="line" onclick="recordPages(current,'${r.day}')"><span>${date(r.time)}</span>${r.count} pág.</button>`).join('')}</details>`:''}</section>
 <h2>Nuevo apunte</h2>
 ${journalActions()}<h2>Mi diario</h2><article>${historyList(notes)||'<p class="card pad">¿Qué has aprendido hoy? Tus apuntes aparecerán aquí por fecha.</p>'}</article>`
}
function progressView(){
 const records=all('pages'),s=pageStats(records),sessions=all('exercise'),notes=all('note')
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return d})
 const values=days.map(d=>s.totals.get(dayKey(d))||0),max=Math.max(1,...values)
 const history=new Map()
 for(const r of [...records,...sessions,...notes].sort((a,b)=>b.time-a.time)){
 const key=date(r.time),v=history.get(key)||[0,0,0]
 if(r.count)v[0]+=r.count
 if(r.ms)v[1]+=r.ms
 if(r.type==='note')v[2]++
 history.set(key,v)
 }
 return `<h2>Constancia anual</h2><section id="annual" class="card pad">${annual()}</section><section id="readingGoal" class="card pad">${goalView()}</section>${readShelf()}${streakCard(sessions)}<section class="forecast card pad"><b>${s.total?'Proyección anual':'Ejemplo · 10 páginas al día'}</b><strong>${fmt((s.average||10)*365)} <span>páginas</span></strong>
 <p>${s.total?'Si lees a diario las '+fmt(s.average,2)+' páginas que promedias en tus días de lectura.':'Registra tus páginas para calcular tu ritmo personal.'}</p>
 ${s.total?'<div>Con los días sin lectura desde tu primer registro, <strong>'+fmt(s.actual*365)+' pág. al año</strong>.</div>':'<button onclick="show(0)">Ir a Lectura</button>'}</section>
 <h2>Últimos 7 días</h2><section class="card pad"><strong>${fmt(values.reduce((a,b)=>a+b,0))} páginas</strong><small>Todos los libros</small>
 <div class="bars">${days.map((d,i)=>`<div>${values[i]||''}<i style="height:${Math.max(3,values[i]*75/max)}px"></i>${d.toLocaleDateString('es',{weekday:'short'}).replace('.','')}</div>`).join('')}</div></section>
 <h2>Desde el inicio</h2><div class="stats">${[[fmt(s.total),'Páginas'],[history.size,'Días activos'],[notes.length,'Apuntes'],[duration(sessions.reduce((a,r)=>a+r.ms,0)),'Ejercicio']].map(([v,t])=>'<div class="card pad"><strong>'+v+'</strong><small>'+t+'</small></div>').join('')}</div>
 ${history.size?'<h2>Actividad</h2><section class="card">'+[...history].map(([d,[p,m,n]])=>'<div class="log">'+d+'<small>'+[p&&p+' pág.',m&&duration(m)+' de ejercicio',n&&n+(n===1?' apunte':' apuntes')].filter(Boolean).join(' · ')+'</small></div>').join('')+'</section>':''}
 <p><small>Los datos se guardan en este navegador. Si los borras, perderás el historial.</small></p><button class="wide" onclick="backup()">${icon('download')}Descargar copia de mis datos</button>`
}

function completedBooks(){
 return all('book').filter(b=>b.finishedAt).sort((a,b)=>b.finishedAt-a.finishedAt)
}
async function setRead(id,archive){
 const book=rows.find(b=>b.type==='book'&&b.id===id)
 if(!book)return
 const old=current
 current=archive?null:id
 try{
 await save({...book,archived:archive,finishedAt:book.finishedAt||Date.now()})
 if(!archive&&page!==0)show(0)
 }catch{
 current=old
 alert('No se pudo actualizar el libro. Vuelve a intentarlo.')
 }
}
function recoverBooks(){
 stopReading()
 const books=completedBooks().filter(b=>b.archived)
 form.innerHTML='<h2 tabindex="-1" autofocus>Recuperar libro</h2><p>Elige un libro para volver a escribir en su diario.</p>'+
 books.map(b=>`<button type="button" class="line" onclick="modal.close();setRead('${b.id}',false)"><span>${esc(b.text)}<small>${esc(b.author)} · ${date(b.finishedAt)}</small></span>↗</button>`).join('')+
 '<button type="button" class="wide" onclick="modal.close()">Cancelar</button>'
 form.onsubmit=e=>e.preventDefault()
 modal.showModal();modal.scrollTop=0
}
function readShelf(){
 const books=completedBooks()
 return `<h2>Logros de lectura</h2><details class="card finished"><summary>Libros leídos · ${books.length}</summary>
 ${books.map(b=>`<details class="readBook" ontoggle="readNotes(this,'${b.id}')"><summary>${b.cover?'<img loading="lazy" src="'+b.cover+'" alt="">':''}<span>${esc(b.text)}<small>${esc(b.author)}</small><small>Leído el ${date(b.finishedAt).toLowerCase()}</small></span></summary>
 <button class="wide" onclick="setRead('${b.id}',false)">${b.archived?'Recuperar libro':'Abrir en Lectura'}</button>
 <div class="savedNotes"></div></details>`).join('')||'<p>Pulsa «Leído» en un libro para guardar aquí tus aprendizajes.</p>'}
 </details>`
}
function readNotes(panel,id){
 const target=panel.querySelector('.savedNotes')
 if(!panel.open){target.replaceChildren();return}
 const notes=all('note').filter(n=>n.book===id)
 target.innerHTML=notes.map(n=>`<section><small>${date(n.time)}</small><p>${esc(n.text)}</p>${n.photo?'<img loading="lazy" alt="Foto del apunte" src="'+n.photo+'">':''}</section>`).join('')||'<p>Todavía no hay apuntes.</p>'
}

function shelf(books){return `<div class="row shelf"><div id="tabs">${books.length?'':'<button onclick="newBook()">Añadir libro</button>'}${books.map(b=>`<button aria-pressed="${current===b.id}" class="${current===b.id?'active':''}" onclick="current='${b.id}';show()"><span>${esc(b.text)}</span></button>`).join('')}</div><button aria-label="Añadir libro" onclick="newBook()">${icon('plus')}</button></div>`}
