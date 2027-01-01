// Yalnız statik uygulama kabuğu önbelleğe alınır; kullanıcı/API cevapları alınmaz.
const CACHE = 'tamisim-static-v134';
const ROOT_URL = self.registration.scope;
const HTML_URL = new URL('./index.html', ROOT_URL).href;
const SHELL = [
  './locale.js', './app.js', './vendor/supabase.js', './config.js', './turkiye-locations.js',
  './manifest.webmanifest', './icon-192.png', './icon-512.png',
];
const HERO_TYPES = new Map(['webp','png'].map(ext=>[new URL('./hero-person.'+ext,ROOT_URL).href,'image/'+ext]));
for (const width of [480,840]) HERO_TYPES.set(new URL('./hero-person-'+width+'.webp',ROOT_URL).href,'image/webp');
const SHELL_URLS = new Set(SHELL.map((path) => new URL(path, self.registration.scope).href));
// İki giriş adresi tek bir anonim, statik HTML kopyasını paylaşır.
function fetchHtml() {
  return fetch(HTML_URL, { mode: 'same-origin', credentials: 'omit', redirect: 'error', cache: 'no-store' });
}

function isPublicHtml(res) {
  const vary = res.headers.get('vary') || '';
  return res.url === HTML_URL && res.status === 200 &&
    /^text\/html(?:\s*;|$)/i.test(res.headers.get('content-type') || '') &&
    !/\b(?:private|no-store)\b/i.test(res.headers.get('cache-control') || '') &&
    vary.split(',').every(name => ['', 'accept-encoding', 'origin'].includes(name.trim().toLowerCase()));
}

self.addEventListener('install', (e) => {
  const assets = [...SHELL_URLS].map((url) =>
    new Request(url, { integrity: url.endsWith('/vendor/supabase.js') ? 'sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p' : '', cache: 'reload', credentials: 'omit', redirect: 'error' })
  );
  e.waitUntil((async () => {
    const html = await fetchHtml();
    if (!isPublicHtml(html)) throw new Error('Statik index.html önbelleğe alınamadı.');
    const cache = await caches.open(CACHE);
    await cache.addAll(assets);
    await cache.put(HTML_URL, html);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => /^tamisim-static-(?:v|recovery-)\d+$/.test(k) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Only static shell resources are eligible. Never mask authentication or authorization errors.
const transient=status=>[500,502,503,504].includes(status);
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('authorization')) return;
  if (req.url === ROOT_URL || req.url === HTML_URL) {
    if (req.mode !== 'navigate') return;
    e.respondWith((async () => {
      let res;
      try {
        res = await fetchHtml();
      } catch (_) {
        const cache = await caches.open(CACHE);
        return (await cache.match(HTML_URL)) || Response.error();
      }
      if (transient(res.status)) {
        const cache=await caches.open(CACHE);
        return (await cache.match(HTML_URL)) || res;
      }
      if (isPublicHtml(res)) {
        await caches.open(CACHE).then(cache => cache.put(HTML_URL, res.clone())).catch(() => {});
      }
      return res;
    })());
    return;
  }
  // Yalnız açıkça listelenen statik URL'ler. Sorgulu URL'ler ve API yanıtları önbelleğe girmez.
  // A missing promotional image must not block installation of the app shell.
  if (HERO_TYPES.has(req.url) && req.destination === 'image') {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const stored = await cache.match(req.url);
      if (stored) return stored;
      const image = await fetch(req.url, {credentials:'omit', redirect:'error'});
      if (image.status === 200 && image.headers.get('content-type')?.startsWith(HERO_TYPES.get(req.url)) &&
          !/private|no-store/i.test(image.headers.get('cache-control') || '')) {
        await cache.put(req.url, image.clone()).catch(() => {});
      }
      return image;
    })());
    return;
  }
  if (!SHELL_URLS.has(req.url)) return;
  e.respondWith((async () => {
    try {
      const response=await fetch(req, { cache: 'no-store' });
      if (!transient(response.status)) return response;
      const cache=await caches.open(CACHE);
      return (await cache.match(req.url)) || response;
    } catch (_) {
      const cache = await caches.open(CACHE);
      return (await cache.match(req.url)) || Response.error();
    }
  })());
});
