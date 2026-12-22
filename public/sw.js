const V='tekkers-v3',CORE=['/','/index.html','/manifest.webmanifest','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(/\.mp4$/.test(u.pathname))return; // film clips are streamed in parts, straight from the server
  if(u.origin===location.origin&&u.pathname.startsWith('/api/'))return; // account and save calls always go to the server
  if(u.origin===location.origin){
    // network first for the game page so updates arrive, cache as offline fallback
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('/index.html'))));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res})));
  }
});

// push notifications: friend requests, invites, sales
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(x){d={t:'Tekkers Club',b:e.data?e.data.text():''}}
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    cs.forEach(c=>c.postMessage({push:1}));
    if(cs.some(c=>c.focused&&c.visibilityState==='visible'))return; // the game is open: it shows the bell instead
    return self.registration.showNotification(d.t||'Tekkers Club',{body:d.b||'',tag:d.tag||'tc',renotify:true,icon:'/icon-192.png',badge:'/icon-192.png',data:{url:'/?notes=1'}});
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    const c=cs.find(x=>new URL(x.url).origin===location.origin);
    if(c){c.postMessage({openNotes:1});return c.focus()}
    return self.clients.openWindow('/?notes=1');
  }));
});
