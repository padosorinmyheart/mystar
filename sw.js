// Records and photos stay with the browser. The worker only handles local reminders.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 e.waitUntil((async()=>{
   const win=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>c.url.startsWith(self.registration.scope))
   if(win){await win.focus();win.postMessage('reminder')}
   else await self.clients.openWindow('./?tab=2')
 })())
})
