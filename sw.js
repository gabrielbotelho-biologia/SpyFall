const CACHE="spyfall-v4";
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET")return;
 const url=new URL(e.request.url);
 if(url.origin!==self.location.origin)return;
 const isDoc=e.request.mode==="navigate"||url.pathname.endsWith("/")||url.pathname.endsWith("index.html");
 // Documento sempre da rede, sem cache HTTP: nunca servir index velho (Pages manda max-age=600)
 const req=isDoc?new Request(e.request,{cache:"no-store"}):new Request(e.request,{cache:"no-cache"});
 e.respondWith(fetch(req).then(res=>{
   const copy=res.clone();
   caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});
   return res;
 }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||caches.match("index.html"))));
});
