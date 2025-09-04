const CACHE = 'weather-app-v1';
const APP_SHELL = [
'/',
'/index.html',
'/src/styles.css'
];


self.addEventListener('install', (event) => {
event.waitUntil(
caches.open(CACHE).then((cache) => cache.addAll(APP_SHELL))
);
});


self.addEventListener('activate', (event) => {
event.waitUntil(
caches.keys().then((keys) =>
Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
)
);
});


self.addEventListener('fetch', (event) => {
const { request } = event;
if (request.method !== 'GET') return;


event.respondWith(
caches.match(request).then((cached) =>
cached || fetch(request).then((resp) => {
const copy = resp.clone();
caches.open(CACHE).then((cache) => cache.put(request, copy));
return resp;
}).catch(() => cached)
)
);
});