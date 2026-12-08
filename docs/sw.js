// ورقة ركان — يعمل بدون إنترنت، ويستقبل الملفات من «مشاركة»
const CACHE = 'rakan-m-2026.12.08.1-21a1a1e9ac83';
const FILES = ["./", "fonts/amiri-arabic-400-normal.woff2", "fonts/amiri-arabic-700-normal.woff2", "fonts/arimo-latin-400-italic.woff2", "fonts/arimo-latin-400-normal.woff2", "fonts/arimo-latin-700-italic.woff2", "fonts/arimo-latin-700-normal.woff2", "fonts/arimo-latin-ext-400-italic.woff2", "fonts/arimo-latin-ext-400-normal.woff2", "fonts/arimo-latin-ext-700-italic.woff2", "fonts/arimo-latin-ext-700-normal.woff2", "fonts/caladea-latin-400-italic.woff2", "fonts/caladea-latin-400-normal.woff2", "fonts/caladea-latin-700-italic.woff2", "fonts/caladea-latin-700-normal.woff2", "fonts/caladea-latin-ext-400-italic.woff2", "fonts/caladea-latin-ext-400-normal.woff2", "fonts/caladea-latin-ext-700-italic.woff2", "fonts/caladea-latin-ext-700-normal.woff2", "fonts/carlito-latin-400-italic.woff2", "fonts/carlito-latin-400-normal.woff2", "fonts/carlito-latin-700-italic.woff2", "fonts/carlito-latin-700-normal.woff2", "fonts/carlito-latin-ext-400-italic.woff2", "fonts/carlito-latin-ext-400-normal.woff2", "fonts/carlito-latin-ext-700-italic.woff2", "fonts/carlito-latin-ext-700-normal.woff2", "fonts/cousine-latin-400-italic.woff2", "fonts/cousine-latin-400-normal.woff2", "fonts/cousine-latin-700-italic.woff2", "fonts/cousine-latin-700-normal.woff2", "fonts/cousine-latin-ext-400-italic.woff2", "fonts/cousine-latin-ext-400-normal.woff2", "fonts/cousine-latin-ext-700-italic.woff2", "fonts/cousine-latin-ext-700-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2", "fonts/ibm-plex-sans-arabic-latin-400-normal.woff2", "fonts/ibm-plex-sans-arabic-latin-600-normal.woff2", "fonts/ibm-plex-sans-arabic-latin-700-normal.woff2", "fonts/noto-naskh-arabic-arabic-400-normal.woff2", "fonts/noto-naskh-arabic-arabic-700-normal.woff2", "fonts/noto-sans-arabic-arabic-400-normal.woff2", "fonts/noto-sans-arabic-arabic-700-normal.woff2", "fonts/tinos-latin-400-italic.woff2", "fonts/tinos-latin-400-normal.woff2", "fonts/tinos-latin-700-italic.woff2", "fonts/tinos-latin-700-normal.woff2", "fonts/tinos-latin-ext-400-italic.woff2", "fonts/tinos-latin-ext-400-normal.woff2", "fonts/tinos-latin-ext-700-italic.woff2", "fonts/tinos-latin-ext-700-normal.woff2", "fonts/ui.css", "fonts/word.css", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-192.png", "icons/maskable-512.png", "index.html", "lib/docx-preview.js", "lib/html-to-image.js", "lib/jszip.min.js", "lib/pdf-lib.min.js", "lib/pdf.min.mjs", "lib/pdf.worker.min.mjs", "manifest.webmanifest"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('rakan-m-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method === 'POST' && url.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      try {
        const fd = await e.request.formData();
        const f = fd.getAll('file').find(x => x && x.size) || fd.get('file');
        if (f) {
          const c = await caches.open('rakan-share');
          await c.put('shared-file', new Response(f, { headers: { 'Content-Type': f.type || 'application/octet-stream', 'X-Name': encodeURIComponent(f.name || 'ملف') } }));
        }
      } catch (err) { }
      return Response.redirect('./?shared=1', 303);
    })());
    return;
  }
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request, { ignoreSearch: url.pathname.endsWith('/') || url.pathname.endsWith('index.html') });
    if (hit) return hit;
    try { return await fetch(e.request); }
    catch (err) { return (await c.match('./')) || Response.error(); }
  })());
});
