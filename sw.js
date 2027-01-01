'use strict';
// This worker only owns this registration's static application files.
const PREFIX='bbt-'+self.registration.scope+'-',CACHE=PREFIX+'1.0.0-audit1';
const files=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png']
 .map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(files);
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 u.search='';u.hash='';
 if(req.method!=='GET'||!files.includes(u.href)||req.headers.has('authorization'))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(req);
   if(response.ok&&response.type==='basic'&&!response.redirected&&!req.url.includes('?')){
    try{await cache.put(u.href,response.clone())}catch{}
   }
   if(response.status<500)return response;
   return (await cache.match(u.href))||response;
  }catch{return (await cache.match(u.href))||Response.error()}
 })());
});
