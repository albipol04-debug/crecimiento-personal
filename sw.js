const cacheName='mi-crecimiento-v16'
const root=self.registration.scope
self.addEventListener('install',event=>event.waitUntil(
 caches.open(cacheName).then(cache=>cache.addAll(['./','design.js?v=16','mobile.css?v=16','streak.js','icons.js','routine.js?v=16','pages.js?v=14','listen.js','openai.js?v=15','review.js?v=10','app.js?v=16','manifest.webmanifest','logo180.png','logo192.png','logo512.png',...Array.from({length:18},(_,i)=>'poses/'+i+'.svg')]))
))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(root))return
 event.respondWith(fetch(req).catch(async()=>{
 const cache=await caches.open(cacheName)
 return await cache.match(req.mode==='navigate'?root:req)||Response.error()
 }))
})
