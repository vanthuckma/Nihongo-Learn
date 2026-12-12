'use strict';
/* Lưu tiến độ trên thiết bị (localStorage) + thuật toán lặp lại ngắt quãng (SRS, kiểu SM-2 rút gọn). */
const Store = (() => {
  const KEY = 'nihongo-v6', OLD = 'nihongo-v1', CUSTOM = 'nihongo-custom-v1', PACKS = 'nihongo-packs-v1';
  const MIN = 6e4, DAY = 864e5;
  const DEFAULTS = { goal: 50, newPerDay: 10, rate: 0.95, voiceA: '', voiceB: '', theme: 'auto', furigana: true, autoplay: true, direction: 'jp', name: '', fontScale: 1, admin: false };
  let s;

  const dayKey = (d = new Date()) => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const startOfDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };

  function blank() { return { v: 6, schema: SCHEMA, created: Date.now(), srs: {}, days: {}, done: {}, stars: {}, settings: { ...DEFAULTS }, quiz: { total: 0, ok: 0 }, shadow: {} }; }

  function migrateV1(o) {
    const iv = [0, 1, 3, 7, 14, 30];
    for (const [id, c] of Object.entries(o.cards || {})) {
      const lv = Math.max(0, Math.min(5, c.level | 0));
      s.srs[id] = { iv: iv[lv], ef: 2.5, reps: lv, lapses: 0, due: c.due || Date.now(), last: Date.now() };
    }
    for (const [k, v] of Object.entries(o.done || {})) if (v) s.done[/^lesson/.test(k) ? 'lesson-' + k.slice(6) : 'd' + k] = true;
    if (o.voicePrefs) { s.settings.voiceA = o.voicePrefs.a || ''; s.settings.voiceB = o.voicePrefs.b || ''; if (o.voicePrefs.rate) s.settings.rate = Number(o.voicePrefs.rate); }
    s.quiz = { total: o.total || 0, ok: o.correct || 0 };
    s.migratedFrom = 'v1';
  }

  /* Migration có phiên bản: mỗi bước nâng schema lên 1. Trước khi chạy, lưu bản gốc vào 'nihongo-premigrate-<schema cũ>'.
     Không xóa hay đổi ID thẻ trong migration — tiến độ SRS gắn với ID. */
  const SCHEMA = 7;
  const MIGRATIONS = {
    7: o => { o.srs = o.srs || {}; o.stars = o.stars || {}; o.done = o.done || {}; }, // 6 → 7: chuẩn hóa các nhánh dữ liệu, thêm số schema
  };
  function migrate(raw) {
    let from = Number(s.schema || s.v || 6);
    if (from >= SCHEMA) return;
    try { localStorage.setItem('nihongo-premigrate-' + from, raw); } catch { return; } // không sao lưu được thì không đổi cấu trúc
    upgrade(s); save(true);
  }
  function upgrade(o) { let from = Number(o.schema || o.v || 6); while (from < SCHEMA) { from++; MIGRATIONS[from]?.(o); o.schema = from; } }

  function load() {
    const raw = localStorage.getItem(KEY);
    try { s = JSON.parse(raw); } catch { s = null; }
    if (raw && (!s || typeof s !== 'object')) { try { localStorage.setItem('nihongo-corrupt-' + Date.now(), raw); } catch { /* */ } } // giữ lại dữ liệu hỏng để khôi phục tay
    if (!s || typeof s !== 'object') {
      s = blank();
      try { const o = JSON.parse(localStorage.getItem(OLD)); if (o && typeof o === 'object') migrateV1(o); } catch { /* bỏ qua */ }
      s.schema = SCHEMA;
      save(true);
    } else migrate(raw);
    const b = blank();
    for (const k of Object.keys(b)) if (s[k] == null) s[k] = b[k];
    s.settings = { ...DEFAULTS, ...s.settings };
  }

  let timer = 0;
  function save(now) {
    clearTimeout(timer);
    const write = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { UI?.toast?.('Chưa lưu được. Vui lòng thử lại.'); } };
    if (now) write(); else timer = setTimeout(write, 250);
  }
  window.addEventListener('pagehide', () => save(true));

  /* ---------- Thống kê ngày & XP ---------- */
  function today() { const k = dayKey(); return s.days[k] || (s.days[k] = { xp: 0, rev: 0, new: 0, quiz: 0, ok: 0 }); }
  function addXP(n, field) { const d = today(); d.xp += n; if (field) d[field] = (d[field] || 0) + 1; save(); }
  function streak() {
    let n = 0; const d = new Date();
    if (!(s.days[dayKey(d)]?.xp > 0)) d.setDate(d.getDate() - 1);
    while (s.days[dayKey(d)]?.xp > 0) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function bestStreak() {
    const keys = Object.keys(s.days).filter(k => s.days[k].xp > 0).sort(); let best = 0, cur = 0, prev = null;
    for (const k of keys) { const t = new Date(k + 'T00:00:00').getTime(); cur = prev && Math.round((t - prev) / DAY) === 1 ? cur + 1 : 1; best = Math.max(best, cur); prev = t; }
    return best;
  }
  const totalXP = () => Object.values(s.days).reduce((a, d) => a + (d.xp || 0), 0);
  function level() { const xp = totalXP(); let lv = 1, need = 100, acc = 0; while (xp >= acc + need) { acc += need; lv++; need = Math.round(need * 1.15); } return { lv, cur: xp - acc, need, xp }; }

  /* ---------- SRS ---------- */
  const card = id => s.srs[id];
  const isNew = id => !s.srs[id];
  const isDue = (id, now = Date.now()) => !!s.srs[id] && s.srs[id].due <= now;
  const mastered = id => (s.srs[id]?.iv || 0) >= 21;
  function schedule(c, g, now = Date.now()) {
    c = c ? { ...c } : { iv: 0, ef: 2.5, reps: 0, lapses: 0, due: now };
    if (g === 0) { if (c.reps > 0) c.lapses++; c.reps = 0; c.iv = 0; c.ef = Math.max(1.3, c.ef - 0.2); c.due = now + MIN; }
    else {
      if (g === 1) { c.iv = c.reps === 0 ? 0 : Math.max(1, Math.round(c.iv * 1.2)); c.ef = Math.max(1.3, c.ef - 0.15); }
      if (g === 2) c.iv = c.reps === 0 ? 1 : c.reps === 1 ? 3 : Math.max(c.iv + 1, Math.round(c.iv * c.ef));
      if (g === 3) { c.iv = c.reps === 0 ? 4 : Math.max(c.iv + 2, Math.round(c.iv * c.ef * 1.3)); c.ef += 0.15; }
      c.iv = Math.min(c.iv, 365);
      c.reps++;
      c.due = c.iv === 0 ? now + 10 * MIN : startOfDay(now) + c.iv * DAY + 3 * 3600e3;
    }
    c.last = now;
    return c;
  }
  function grade(id, g) {
    const wasNew = isNew(id);
    s.srs[id] = schedule(s.srs[id], g);
    addXP(g === 0 ? 1 : wasNew ? 4 : 2, wasNew ? 'new' : 'rev');
    return s.srs[id];
  }
  function previewLabel(id, g) {
    const c = schedule(s.srs[id], g), ms = c.due - Date.now();
    if (ms < 3600e3) return Math.max(1, Math.round(ms / MIN)) + ' phút';
    const d = c.iv; if (d < 30) return d + ' ngày'; if (d < 365) return Math.round(d / 30) + ' tháng'; return '1 năm';
  }
  const newToday = () => today().new || 0;

  /* ---------- Tiện ích ---------- */
  const toggleStar = id => { if (s.stars[id]) delete s.stars[id]; else s.stars[id] = Date.now(); save(); return !!s.stars[id]; };
  const markDone = (id, v = true) => { if (v) s.done[id] = Date.now(); else delete s.done[id]; save(); };

  function exportAll() {
    let custom = [], packs = []; try { custom = JSON.parse(localStorage.getItem(CUSTOM) || '[]'); packs = JSON.parse(localStorage.getItem(PACKS) || '[]'); } catch { /* */ }
    return JSON.stringify({ app: 'nihongo-pro', v: 6, exported: new Date().toISOString(), state: s, custom, packs }, null, 1);
  }
  function importAll(text) {
    const o = JSON.parse(text);
    if (!o || o.app !== 'nihongo-pro' || !o.state || typeof o.state !== 'object') throw Error('Tệp sao lưu không hợp lệ');
    try { localStorage.setItem('nihongo-preimport', JSON.stringify({ at: Date.now(), data: exportAll() })); } catch { /* */ } // giữ tiến độ hiện tại phòng khi khôi phục nhầm tệp
    s = o.state; upgrade(s); load2();
    if (Array.isArray(o.custom)) localStorage.setItem(CUSTOM, JSON.stringify(o.custom));
    if (Array.isArray(o.packs)) localStorage.setItem(PACKS, JSON.stringify(o.packs));
    save(true);
  }
  function load2() { const b = blank(); for (const k of Object.keys(b)) if (s[k] == null) s[k] = b[k]; s.settings = { ...DEFAULTS, ...s.settings }; }
  function reset() { s = blank(); save(true); }

  load();
  return {
    get s() { return s; }, get settings() { return s.settings; }, save, CUSTOM, PACKS, dayKey, startOfDay, DAY,
    today, addXP, streak, bestStreak, totalXP, level, card, isNew, isDue, mastered, grade, schedule, previewLabel, newToday,
    toggleStar, markDone, exportAll, importAll, reset,
  };
})();
