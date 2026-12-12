// Kiểm tra dữ liệu: chạy `npm run check`
const vm = require('node:vm'), fs = require('node:fs'), assert = require('node:assert/strict');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
ctx.localStorage = { getItem: () => null };
for (const f of ['content', 'vocab-v6', 'vocab-v6b', 'vocab-jlpt', 'grammar-v6', 'grammar-v62', 'kaiwa-v6', 'kaiwa-v61', 'kaiwa-v7', 'phrases-v6', 'songs', 'kanji-jlpt']) vm.runInContext(fs.readFileSync('www/data/' + f + '.js', 'utf8'), ctx, { filename: f });
vm.runInContext(fs.readFileSync('www/js/data.js', 'utf8') + ';globalThis.DB=DB', ctx);
const DB = ctx.DB;
assert.equal(new Set(DB.words.map(w => w.id)).size, DB.words.length, 'ID từ bị trùng');
for (const w of DB.words) { assert.ok(w.jp && w.vi, 'Thiếu jp/vi: ' + w.id); }
for (const g of DB.grammar) { assert.ok(g.p && g.m, 'Ngữ pháp thiếu: ' + g.id); assert.ok(g.ex.length, 'Ngữ pháp thiếu ví dụ: ' + g.p); }
assert.equal(new Set(DB.dialogs.map(d => d.id)).size, DB.dialogs.length, 'ID hội thoại trùng');
for (const d of DB.dialogs) for (const l of d.lines) assert.ok(['A', 'B'].includes(l.r) && l.jp && l.vi, 'Dòng hội thoại lỗi: ' + d.id);
assert.equal(DB.songs.length, 50, 'Cần 50 bài hát');
assert.equal(new Set(DB.songs.map(s => s.id)).size, DB.songs.length, 'ID bài hát trùng');
for (const s of DB.songs) { assert.ok(s.t && s.a && s.why && s.vocab, 'Bài hát thiếu thông tin: ' + s.id); if (s.kind === 'pop') assert.ok(!s.lyrics, 'Không được chép lời bài có bản quyền: ' + s.id); }
for (const lv of ['N3', 'N2']) assert.ok(DB.grammar.filter(g => g.lv === lv).length >= 100, 'Thiếu ngữ pháp ' + lv);
for (const lv of ['N5', 'N4', 'N3', 'N2']) assert.ok(DB.words.filter(w => w.cat === lv).length > 500, 'Thiếu từ ' + lv);
const vj = JSON.parse(fs.readFileSync('www/version.json', 'utf8'));
assert.ok(fs.readFileSync('www/js/main.js', 'utf8').includes(`const VERSION = '${vj.version}'`), 'main.js khác version.json (version)');
assert.ok(fs.readFileSync('www/js/main.js', 'utf8').includes(`const BUILD = ${vj.build};`), 'main.js khác version.json (build)');
assert.ok(fs.readFileSync('www/sw.js', 'utf8').includes(`'nihongo-b${vj.build}'`), 'sw.js khác version.json (build)');
const K = l => DB.words.filter(w => w.cat === 'Kanji ' + l).length; for (const [l, n] of [['N5', 79], ['N4', 166], ['N3', 367], ['N2', 367], ['N1', 1200]]) assert.ok(K(l) >= n, 'Thiếu kanji ' + l + ': ' + K(l)); console.log({ kanji: ['N5', 'N4', 'N3', 'N2', 'N1'].map(K) });
console.log({ songs: DB.songs.length, N5: DB.words.filter(w => w.cat === 'N5').length, N4: DB.words.filter(w => w.cat === 'N4').length, N3: DB.words.filter(w => w.cat === 'N3').length, N2: DB.words.filter(w => w.cat === 'N2').length });
console.log({ words: DB.words.length, grammar: DB.grammar.length, dialogs: DB.dialogs.length, phrases: DB.phrases.reduce((a, s) => a + s.items.length, 0) });
