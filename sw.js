const cacheName='mi-crecimiento-v25'
const root=self.registration.scope
self.addEventListener('install',event=>event.waitUntil(
 caches.open(cacheName).then(cache=>cache.addAll(['./','design.js?v=24','mobile.css?v=25','streak.js','generator.js','year.js','year.css','panels.js','icons.js','routine.js?v=20','signals.js','plans.js?v=23','pages.js?v=14','listen.js?v=24','openai.js?v=15','review.js?v=10','app.js?v=25','manifest.webmanifest','logo180.png','logo192.png','logo512.png',...Array.from({length:37},(_,i)=>'poses/'+i+'.svg')]))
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

