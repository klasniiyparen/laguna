const version='laguna-shell-19'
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



self.addEventListener('push',event=>{
 let kind='activity'
 try{const data=event.data.json();if(['request','gift','test','reward','fish'].includes(data.kind))kind=data.kind}catch{}
 const [title,body]={
  request:['Лагуна · Новая заявка','Вас хотят добавить в друзья. Откройте игру, чтобы ответить.'],
  gift:['Лагуна · Подарок от друга','Загляните в раздел «Друзья», чтобы забрать подарок.'],
  test:['Лагуна · Уведомления работают','Теперь вы узнаете о подарках и заявках в друзья.'],
  reward:['Лагуна · Ежедневная награда','Подарок за вход уже ждёт вас! Заберите его в календаре.'],
  fish:['Лагуна · Время кормления','Рыбки проголодались. Загляните в аквариум, чтобы их покормить!'],
  activity:['Лагуна','Новые события в разделе «Друзья».']
 }[kind]
 event.waitUntil(self.registration.showNotification(title,{body,lang:'ru',icon:root+'icon-192.png',tag:'laguna-'+kind,data:{kind}}))
})
self.addEventListener('notificationclick',event=>{
 const kind=event.notification.data?.kind
 const dest=['reward','fish'].includes(kind)?kind:'1'
 event.notification.close()
 event.waitUntil((async()=>{
 const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true})
 const tab=tabs.find(c=>c.url.startsWith(root))
 if(tab){
  try{await tab.focus();tab.postMessage({type:'laguna-inbox',dest});return}catch{}
 }
 await self.clients.openWindow(root+'?inbox='+dest)
 })())
})










