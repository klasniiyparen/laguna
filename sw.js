const version='laguna-shell-3'
const root=new URL('./',self.location.href).href
const files=['index.html','supabase.js','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','maskable.png'].map(p=>root+p)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('laguna-shell-')&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request
 const url=new URL(request.url)
 const clean=url.origin+url.pathname
 const key=clean===root?files[0]:clean
 if(request.method!=='GET'||!files.includes(key)||url.searchParams.has('laguna-update'))return
 event.respondWith((async()=>{
 const cache=await caches.open(version)
 if(key===files[0]){
 const html=await cache.match(key)
 if(html)return html
 }
 try{
 const response=await fetch(request,{cache:'no-cache'})
 if(response.ok&&!response.redirected){
 try{await cache.put(key,response.clone())}catch{}
 return response
 }
 return await cache.match(key)||response
 }catch{return await cache.match(key)||Response.error()}
 })())
})


