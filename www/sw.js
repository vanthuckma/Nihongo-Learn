/* Service worker: lưu toàn bộ app để dùng offline. VERSION (số bản dựng) do update.bat tự tăng mỗi lần cập nhật. */
const VERSION = 'nihongo-b15';
const FILES = [
  './', './index.html', './manifest.json', './version.json', './css/app.css', './css/fonts.css', './icons/logo-128.png', './icons/favicon-64.png', './icons/favicon-32.png', './images/logo-full.jpg', './images/hero-deco.png',
  './fonts/bvp-400-latin.woff2', './fonts/bvp-400-vietnamese.woff2', './fonts/bvp-500-latin.woff2', './fonts/bvp-500-vietnamese.woff2', './fonts/bvp-700-latin.woff2', './fonts/bvp-700-vietnamese.woff2', './fonts/bvp-800-latin.woff2', './fonts/bvp-800-vietnamese.woff2',
  './js/data.js', './js/store.js', './js/speech.js', './js/ui.js', './js/views-home.js', './js/views-cards.js',
  './js/views-learn.js', './js/views-kaiwa.js', './js/views-settings.js', './js/views-music.js', './js/views-shadow.js', './js/views-update.js', './js/views-exam.js', './js/main.js',
  './data/content.js', './data/vocab-v6.js', './data/vocab-v6b.js', './data/grammar-v6.js', './data/kaiwa-v6.js', './data/phrases-v6.js',
  './data/vocab-jlpt.js', './data/kaiwa-v61.js', './data/kaiwa-v7.js', './data/kaiwa-v8.js', './data/id-alias.js', './data/songs.js', './data/kanji-jlpt.js', './data/grammar-v62.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/maskable-512.png',
  './images/dlg-it.jpg', './images/dlg-electric.jpg', './images/dlg-mech.jpg', './images/dlg-office.jpg', './images/dlg-daily.jpg',
  './images/kaiwa/d0.webp', './images/kaiwa/d1.webp', './images/kaiwa/d10.webp', './images/kaiwa/d11.webp', './images/kaiwa/d12.webp', './images/kaiwa/d2.webp', './images/kaiwa/d3.webp', './images/kaiwa/d4.webp', './images/kaiwa/d5.webp', './images/kaiwa/d6.webp', './images/kaiwa/d7.webp', './images/kaiwa/d8.webp', './images/kaiwa/d9.webp', './images/kaiwa/k6-apartment.webp', './images/kaiwa/k6-apology.webp', './images/kaiwa/k6-chorei.webp', './images/kaiwa/k6-cityhall.webp', './images/kaiwa/k6-clinic.webp', './images/kaiwa/k6-crane.webp', './images/kaiwa/k6-delivery.webp', './images/kaiwa/k6-first-day.webp', './images/kaiwa/k6-late.webp', './images/kaiwa/k6-leave.webp', './images/kaiwa/k6-machine-stop.webp', './images/kaiwa/k6-nomikai.webp', './images/kaiwa/k6-phone.webp', './images/kaiwa/k6-progress.webp', './images/kaiwa/k6-review.webp', './images/kaiwa/k6-sensor.webp', './images/kaiwa/k6-spec.webp', './images/kaiwa/k6-teach.webp', './images/kaiwa/k61-alarm.webp', './images/kaiwa/k61-ask-again.webp', './images/kaiwa/k61-bank.webp', './images/kaiwa/k61-defect.webp', './images/kaiwa/k61-delay.webp', './images/kaiwa/k61-hiyari.webp', './images/kaiwa/k61-incident.webp', './images/kaiwa/k61-izakaya.webp', './images/kaiwa/k61-ky.webp', './images/kaiwa/k61-lunch.webp', './images/kaiwa/k61-meeting.webp', './images/kaiwa/k61-neighbor.webp', './images/kaiwa/k61-overtime.webp', './images/kaiwa/k61-phone-contract.webp', './images/kaiwa/k61-plc-change.webp', './images/kaiwa/k61-salon.webp', './images/kaiwa/k61-standup.webp', './images/kaiwa/k61-supermarket.webp', './images/kaiwa/k61-train.webp', './images/kaiwa/k61-visitor.webp', './images/kaiwa/k7-bug.webp', './images/kaiwa/k7-nursery.webp', './images/kaiwa/k7-spec.webp', './images/kaiwa/k8-hospital.webp', './images/kaiwa/k8-redelivery.webp',
];
// Bản mới cài xong sẽ CHỜ — app hiện thông báo “Có bản cập nhật”, người dùng bấm “Cập nhật ngay” thì mới chuyển.
// cache: 'reload' = luôn tải file mới từ máy chủ (bỏ qua bộ nhớ đệm của trình duyệt/GitHub), tránh bản mới mà nội dung cũ.
// addAll là "tất cả hoặc không": thiếu một tệp (mất mạng giữa chừng) thì bản mới không cài, bản cũ vẫn chạy; xóa cache dở dang.
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).catch(err => caches.delete(VERSION).then(() => { throw err; }))));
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
