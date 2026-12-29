import { readdirSync, writeFileSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== 'sw.js')
  .map((f) => f.parentPath.slice(4) + '/' + f.name)
  .sort()
const hash = createHash('sha256')
hash.update(readFileSync(new URL(import.meta.url)))
files.forEach((path) => hash.update(path).update(readFileSync('dist' + path)))
const version = hash.digest('hex').slice(0, 14)
writeFileSync(
  'dist/sw.js',
  `const FILES=${JSON.stringify(files.map((s) => '.' + s))};
const PREFIX='bitlearn:'+self.registration.scope+':';
const KEY=PREFIX+'${version}';
const olderCaches=async()=>(await caches.keys()).filter(name=>name.startsWith(PREFIX)&&name!==KEY);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(KEY);
 try {
  await cache.addAll(FILES.map(f=>new Request(f,{cache:'reload'})));
 } catch(error) {
  await caches.delete(KEY);
  throw error;
 }
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Keep the previous build's bundles available to tabs that still have it open.
 const older=await olderCaches();
 await Promise.all(older.slice(0,-1).map(name=>caches.delete(name)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)) return;
 event.respondWith((async()=>{
  // A PDF opened in its own tab is a navigation too. Keep its cached content type.
  const key=req.mode==='navigate'&&!new URL(req.url).pathname.endsWith('.pdf')?'./index.html':req;
  const current=await caches.match(key,{cacheName:KEY,ignoreVary:true});
  if(current) return current;
  if(req.url.startsWith(self.registration.scope+'assets/')) {
   const previous=(await olderCaches()).at(-1);
   if(previous) {
    const asset=await caches.match(req,{cacheName:previous,ignoreVary:true});
    if(asset) return asset;
   }
  }
  return fetch(req);
 })());
});`,
)
