// Работает в телефоне отдельно от страницы: открывает её без интернета и показывает уведомления о заявках.
const SKLAD = 'kabinet-d78a0a3498', OBOLOCHKA = ["./","vid.css?v=d78a0a3498","kab.css?v=d78a0a3498","nastrojki.js?v=d78a0a3498","kab.js?v=d78a0a3498","uvedomleniya.js?v=d78a0a3498","master.js?v=d78a0a3498","shrift/sofia-sans-extra-condensed-cyrillic-800-normal.woff2","shrift/sofia-sans-extra-condensed-latin-800-normal.woff2","shrift/ze-wix-madefor-text-cyrillic-400-normal.woff2","shrift/ze-wix-madefor-text-cyrillic-600-normal.woff2","shrift/ze-wix-madefor-text-latin-400-normal.woff2","shrift/ze-wix-madefor-text-latin-600-normal.woff2","znachok-192.png"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SKLAD).then((c) => c.addAll(OBOLOCHKA)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('kabinet-') && x !== SKLAD).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), moj = new URL('./', self.registration.scope);
  // Берём на себя только файлы самой страницы. Ответы сервера не сохраняем: в них бывают имена и телефоны
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(moj.pathname)) return;
  // Сначала сеть, но не дольше 4 секунд. Нет сети: то, что сохранили
  e.respondWith((async () => {
    const zapas = async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('./') : null);
    const set = fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(SKLAD).then((c) => c.put(e.request, k))); } return r; });
    try { return await Promise.race([set, new Promise((_, ne) => setTimeout(() => ne(new Error('долго')), 4000))]); } catch { return (await zapas()) || set.catch(() => Response.error()); }
  })());
});
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch { /* пустое */ }
  e.waitUntil(Promise.all([self.registration.showNotification(d.zagolovok || 'Новая заявка', { body: d.tekst || 'Откройте, чтобы ответить', icon: 'znachok-192.png', badge: 'znachok-192.png', tag: 'k' + (d.id || ''), lang: 'ru' }), self.clients.matchAll({ type: 'window' }).then((o) => o.forEach((x) => x.postMessage('novoe')))]));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((o) => { const x = o.find((y) => y.url.startsWith(self.registration.scope)); return x ? x.focus() : self.clients.openWindow(self.registration.scope + '#zayavki'); })); });
