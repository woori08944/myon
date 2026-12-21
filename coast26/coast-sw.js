'use strict';
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const hosts=new Map();
self.addEventListener('message',e=>{
 if(e.data?.type!=='myon26-host'||!e.source?.url||new URL(e.source.url).pathname!=='/'||!e.ports.length)return;
 hosts.set(e.data.room,e.source.id);
 e.ports[0].postMessage(true)
});
function ask(host,room,path){
 return new Promise(resolve=>{
 const c=new MessageChannel();
 const timer=setTimeout(()=>{c.port1.close();resolve(null)},240000);
 c.port1.onmessage=e=>{clearTimeout(timer);c.port1.close();resolve(e.data)};
 host.postMessage({type:'myon26-read',room,path},[c.port2]);
 })
}
async function serve(req){
 const url=new URL(req.url),m=url.pathname.match(/^\/coast26\/([a-f0-9-]{36})(\/.*)$/);
 if(!m||req.method!=='GET')return new Response('',{status:404});
 const room=m[1],path=decodeURIComponent(m[2]).replace(/\/$/,'/index.html');
 const id=hosts.get(room),host=id&&await self.clients.get(id);
 let response;
 if(host)response=await ask(host,room,path);
 else{
 const candidates=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>new URL(c.url).pathname==='/');
 try{response=await Promise.any(candidates.map(async c=>{const r=await ask(c,room,path);if(!r)throw Error();hosts.set(room,c.id);return r}))}catch{}
 }
 const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
 if(!response?.bytes)return new Response('마이온에서 다시 입장해 주세요.',{status:response?.status||403,headers:{...headers,'Content-Type':'text/plain;charset=utf-8'}});
 return new Response(response.bytes,{headers:{...headers,'Content-Type':response.mime}})
}
self.addEventListener('fetch',e=>{
 if(new URL(e.request.url).origin===self.location.origin && new URL(e.request.url).pathname.startsWith('/coast26/'))e.respondWith(serve(e.request))
})
