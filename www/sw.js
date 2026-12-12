/* Service worker: lưu toàn bộ app để dùng offline. VERSION (số bản dựng) do update.bat tự tăng mỗi lần cập nhật. */
const VERSION = 'nihongo-b10';
const FILES = [
  './', './index.html', './manifest.json', './version.json', './css/app.css', './css/fonts.css', './icons/logo-128.png', './icons/favicon-64.png', './icons/favicon-32.png', './images/logo-full.jpg', './images/hero-deco.png',
  './fonts/bvp-400-latin.woff2', './fonts/bvp-400-vietnamese.woff2', './fonts/bvp-500-latin.woff2', './fonts/bvp-500-vietnamese.woff2', './fonts/bvp-700-latin.woff2', './fonts/bvp-700-vietnamese.woff2', './fonts/bvp-800-latin.woff2', './fonts/bvp-800-vietnamese.woff2',
  './js/data.js', './js/store.js', './js/speech.js', './js/ui.js', './js/views-home.js', './js/views-cards.js',
  './js/views-learn.js', './js/views-kaiwa.js', './js/views-settings.js', './js/views-music.js', './js/views-shadow.js', './js/views-update.js', './js/views-exam.js', './js/main.js',
  './data/content.js', './data/vocab-v6.js', './data/vocab-v6b.js', './data/grammar-v6.js', './data/kaiwa-v6.js', './data/phrases-v6.js',
  './data/vocab-jlpt.js', './data/kaiwa-v61.js', './data/songs.js', './data/kanji-jlpt.js', './data/grammar-v62.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/maskable-512.png',
  './images/dlg-it.jpg', './images/dlg-electric.jpg', './images/dlg-mech.jpg', './images/dlg-office.jpg', './images/dlg-daily.jpg',
  './images/kaiwa/k6-apartment.webp', './images/kaiwa/k6-apology.webp', './images/kaiwa/k6-chorei.webp', './images/kaiwa/k6-cityhall.webp', './images/kaiwa/k6-clinic.webp', './images/kaiwa/k6-crane.webp', './images/kaiwa/k6-delivery.webp', './images/kaiwa/k6-first-day.webp', './images/kaiwa/k6-late.webp', './images/kaiwa/k6-leave.webp', './images/kaiwa/k6-machine-stop.webp', './images/kaiwa/k6-nomikai.webp', './images/kaiwa/k6-phone.webp', './images/kaiwa/k6-progress.webp', './images/kaiwa/k6-review.webp', './images/kaiwa/k6-sensor.webp', './images/kaiwa/k6-spec.webp', './images/kaiwa/k6-teach.webp',
];
// Bản mới cài xong sẽ CHỜ — app hiện thông báo “Có bản cập nhật”, người dùng bấm “Cập nhật ngay” thì mới chuyển.
// cache: 'reload' = luôn tải file mới từ máy chủ (bỏ qua bộ nhớ đệm của trình duyệt/GitHub), tránh bản mới mà nội dung cũ.
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('message', e => { if (e.data?.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nihongo-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // version.json luôn lấy từ mạng để biết có bản mới hay không.
  if (new URL(req.url).pathname.endsWith('/version.json')) { e.respondWith(fetch(req, { cache: 'no-store' }).catch(() => caches.match(req, { ignoreSearch: true }))); return; }
  // Mạng trước cho HTML (để nhận bản mới), cache trước cho phần còn lại.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; })));
});
