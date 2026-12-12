'use strict';
/* Bộ định tuyến (#/trang/tham-số), khung giao diện và khởi động app. */
const App = (() => {
  const VERSION = '6.2.0';
  const { icon, esc, $ } = UI;
  const NAV = [
    { id: 'home', label: 'Hôm nay', ic: 'home' },
    { id: 'cards', label: 'Flashcard', ic: 'cards' },
    { id: 'kaiwa', label: 'Hội thoại', ic: 'chat', sub: ['shadow'] },
    { id: 'learn', label: 'Học', ic: 'book', sub: ['words', 'grammar', 'phrases', 'pron', 'quiz', 'data', 'music', 'update'] },
    { id: 'settings', label: 'Cài đặt', ic: 'gear' },
  ];
  const SIDE = [
    ['home', 'Hôm nay', 'home'], ['cards', 'Flashcard', 'cards'], ['kaiwa', 'Hội thoại kaiwa', 'chat'], ['shadow', 'Shadowing', 'mic'], ['phrases', 'Mẫu câu', 'phrase'],
    ['words', 'Từ vựng', 'book'], ['grammar', 'Ngữ pháp', 'grammar'], ['pron', 'Phát âm', 'ear'], ['music', 'Nhạc tiếng Nhật', 'music'], ['quiz', 'Kiểm tra', 'quiz'],
    ['data', 'Từ của tôi', 'data'], ['update', 'Cập nhật dữ liệu', 'refresh'], ['settings', 'Cài đặt', 'gear'],
  ];
  let route = { name: 'home', args: [] };

  function parse() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    const [name, ...args] = h.split('/').filter(Boolean);
    return { name: Views[name] ? name : 'home', args };
  }
  const go = (path) => { location.hash = '#/' + path; };

  function stats() {
    const st = Store.streak(), d = Store.today(), goal = Store.settings.goal;
    return `<span class="stat flame ${st ? 'on' : ''}" title="Chuỗi ngày học">${icon('flame')}<b>${st}</b></span><span class="stat xp" title="XP hôm nay / mục tiêu">${UI.ring(d.xp / goal, 26, 4)}<b>${d.xp}</b><small>/${goal} XP</small></span>`;
  }
  function chrome() {
    const active = id => route.name === id || NAV.find(n => n.id === id)?.sub?.includes(route.name);
    $('#tabbar').innerHTML = NAV.map(n => `<a href="#/${n.id}" class="${active(n.id) ? 'active' : ''}" ${active(n.id) ? 'aria-current="page"' : ''}>${icon(n.ic)}<span>${n.label}</span></a>`).join('');
    $('#sidebar').innerHTML = `<a class="brand" href="#/home"><span class="logo">日</span><span><b>Nihongo Pro</b><small>毎日少しずつ</small></span></a>
      <div class="side-stats">${stats()}</div>
      <nav>${SIDE.map(([id, l, ic]) => `<a href="#/${id}" class="${route.name === id ? 'active' : ''}">${icon(ic)}<span>${l}</span></a>`).join('')}</nav>
      <p class="side-foot">v${VERSION} · ${UI.fmt(DB.words.length)} thẻ · ${DB.grammar.length} ngữ pháp · ${DB.dialogs.length} hội thoại</p>`;
    const v = Views[route.name];
    const title = typeof v.title === 'function' ? v.title(route.args) : v.title;
    const back = v.back ? (typeof v.back === 'function' ? v.back(route.args) : v.back) : null;
    $('#topbar').innerHTML = `${back ? `<a class="icon-btn back" href="#/${back}" aria-label="Quay lại">${icon('back')}</a>` : '<span class="logo sm">日</span>'}<h1>${esc(title)}</h1><div class="top-stats">${stats()}</div>`;
  }
  function refreshStats() { document.querySelectorAll('.top-stats, .side-stats').forEach(e => { e.innerHTML = stats(); }); }

  function render() {
    Speech.stop();
    const prev = route; route = parse();
    const v = Views[route.name];
    document.body.dataset.view = route.name;
    chrome();
    const main = $('#main');
    main.className = 'view-' + route.name;
    main.innerHTML = '';
    v.render(main, route.args);
    if (prev.name !== route.name || prev.args.join() !== route.args.join()) { window.scrollTo(0, 0); }
    document.title = (typeof v.title === 'function' ? v.title(route.args) : v.title) + ' · Nihongo Pro';
  }

  function applyTheme() {
    const t = Store.settings.theme; const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

  function boot() {
    Custom.load();
    applyTheme();
    window.addEventListener('hashchange', render);
    render();
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').then(reg => {
        if (navigator.serviceWorker.controller) setInterval(() => reg.update().catch(() => { }), 6 * 3600e3);
      }).catch(() => { });
      // Service worker mới đã kích hoạt → tải lại để dùng ngay nội dung mới (chỉ khi đã có bản cũ đang chạy).
      const hadController = !!navigator.serviceWorker.controller; let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || reloaded) return; reloaded = true;
        if (['study', 'quiz'].includes(route.name)) UI.toast('Đã tải bản cập nhật — sẽ dùng khi mở lại app', 5000);
        else { UI.toast('Đang cập nhật phiên bản mới…'); setTimeout(() => location.reload(), 800); }
      });
    }
  }
  return { VERSION, go, render, refreshStats, applyTheme, boot, get route() { return route; } };
})();
document.addEventListener('DOMContentLoaded', App.boot);
