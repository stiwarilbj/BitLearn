import { readdirSync, writeFileSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== 'sw.js')
  .map((f) => f.parentPath.slice(4) + '/' + f.name)
  .sort()
const hash = createHash('sha256')
files.forEach((path) => hash.update(path).update(readFileSync('dist' + path)))
const version = hash.digest('hex').slice(0, 14)
writeFileSync(
  'dist/sw.js',
  `const FILES=${JSON.stringify(files.map((s) => '.' + s))};
const PREFIX='bitlearn:'+self.registration.scope+':';
const KEY=PREFIX+'${version}';
self.addEventListener('install',event=>event.waitUntil(caches.open(KEY).then(cache=>cache.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for (const name of await caches.keys()) if(name.startsWith(PREFIX)&&name!==KEY) await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)) return;
 const key=req.mode==='navigate'?'./index.html':req;
 event.respondWith(caches.open(KEY).then(async cache=>(await cache.match(key,{ignoreVary:true}))||fetch(req)));
});`,
)
