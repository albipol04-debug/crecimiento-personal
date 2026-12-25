// Los borradores de texto solo viven en la pestaña actual.
const noteDrafts=new Map()
function trackText(key){
 const field=$('text')
 if(noteDrafts.has(key))field.value=noteDrafts.get(key)
 field.dataset.draftKey=key
 modal.addEventListener('close',()=>{if(!field.dataset.dismissed)noteDrafts.delete(key)},{once:true})
}
function dismissSheet(){
 if(!modal.open)return
 const field=form.querySelector('textarea[data-draft-key]')
 if(field){
 field.dataset.dismissed='true'
 if(field.value.trim())noteDrafts.set(field.dataset.draftKey,field.value)
 else noteDrafts.delete(field.dataset.draftKey)
 }
 modal.close()
}
const grip=document.createElement('button')
grip.type='button'
grip.id='sheetGrip'
grip.setAttribute('aria-label','Cerrar panel')
modal.prepend(grip)
grip.onclick=dismissSheet
modal.addEventListener('cancel',e=>{e.preventDefault();dismissSheet()})
function outside(e){
 const r=modal.getBoundingClientRect()
 return e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
}
let backdrop=false
modal.addEventListener('pointerdown',e=>{backdrop=outside(e)})
modal.addEventListener('click',e=>{
 if(backdrop&&outside(e))dismissSheet()
 backdrop=false
})
// Esperar al clic evita mover el botón que está pulsando el usuario.
document.addEventListener('click',e=>{
 if(modal.open||e.composedPath().includes(modal))return
 for(const panel of view.querySelectorAll('details[open]')){
 if(!e.composedPath().includes(panel))panel.open=false
 }
})
let drag
function resetDrag(){
 if(drag)drag.panel.style.removeProperty('transform')
 drag=null
}
function startDrag(e,x,y){
 resetDrag()
 const target=e.target
 if(target.closest('input,textarea,select,a,button:not(#sheetGrip),label,[contenteditable]'))return
 const summary=target.closest('summary')
 const panel=modal.open?modal:summary?.closest('details[open]')
 if(!panel)return
 if(panel===modal){
 if(y<modal.getBoundingClientRect().top)return
 if(target!==grip){
 for(let node=target;node;node=node.parentElement){
 if(node.scrollTop>0)return
 if(node===modal)break
 }
 }
 }
 drag={panel,x,y,dist:0}
}
function moveDrag(e,x,y){
 if(!drag)return
 const dx=Math.abs(x-drag.x),dy=y-drag.y
 if(!drag.dist&&(dy<-5||dx>Math.max(9,dy)))return resetDrag()
 if(dy<7&&!drag.dist)return
 if(e.cancelable)e.preventDefault()
 drag.dist=Math.max(0,dy)
 if(drag.panel===modal)modal.style.transform='translateY('+drag.dist+'px)'
}
function finishDrag(e){
 if(!drag)return
 const {panel,dist}=drag
 resetDrag()
 if(dist>6&&e.cancelable)e.preventDefault()
 if(dist<50)return
 if(panel===modal)dismissSheet()
 else panel.open=false
}
document.addEventListener('touchstart',e=>{
 if(e.touches.length!==1)return resetDrag()
 const t=e.touches[0]
 startDrag(e,t.clientX,t.clientY)
},{passive:true})
document.addEventListener('touchmove',e=>{
 if(!drag||e.touches.length!==1)return
 const t=e.touches[0]
 moveDrag(e,t.clientX,t.clientY)
},{passive:false})
document.addEventListener('touchend',finishDrag,{passive:false})
document.addEventListener('touchcancel',resetDrag)
grip.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch')return
 grip.setPointerCapture(e.pointerId)
 startDrag(e,e.clientX,e.clientY)
})
grip.addEventListener('pointermove',e=>{
 if(e.pointerType!=='touch'&&grip.hasPointerCapture(e.pointerId))moveDrag(e,e.clientX,e.clientY)
})
grip.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')finishDrag(e)})
modal.addEventListener('close',resetDrag)
