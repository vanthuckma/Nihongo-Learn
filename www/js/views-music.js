'use strict';
/* Nhạc tiếng Nhật: 50 bài dễ nghe, dễ hát. Đồng dao có lời (phạm vi công cộng); nhạc phổ biến chỉ có từ vựng + liên kết YouTube. */
Views.music = {
  title: args => args[0] ? (DB.songs.find(s => s.id === args[0])?.t || 'Bài hát') : 'Nhạc tiếng Nhật',
  back: args => args[0] ? 'music' : 'learn',
  kind: '', lv: '',
  yt: s => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${s.t} ${s.a}`),
  vocab: s => String(s.vocab || '').trim().split('\n').map(l => { const [jp, kana = '', vi = ''] = l.split('|').map(x => x.trim()); return { jp, kana: kana === jp ? '' : kana, vi }; }).filter(x => x.jp && x.vi),
  lyrics: s => String(s.lyrics || '').trim().split('\n').map(l => { const [jp, vi = ''] = l.split('|').map(x => x.trim()); return { jp, vi }; }).filter(x => x.jp),
  render(main, args) { args[0] ? this.detail(main, args[0]) : this.list(main); },

  list(main) {
    const { esc, icon } = UI;
    const songs = DB.songs.filter(s => (!this.kind || s.kind === this.kind) && (!this.lv || s.lv === this.lv));
    const doneN = DB.songs.filter(s => Store.s.done[s.id]).length;
    const n = Cards.counts('Bài hát');
    main.innerHTML = `<section class="card music-hero">
        <span class="music-ic">${icon('music')}</span>
        <div><h2>Học tiếng Nhật qua bài hát</h2><p class="small muted">${DB.songs.length} bài · ${doneN} bài đã nghe. Đồng dao có lời đầy đủ và giọng đọc; nhạc phổ biến có từ vựng chủ đề và liên kết nghe trên YouTube.</p>
        <a class="btn sm" href="#/study/cat:${encodeURIComponent('Bài hát')}">${icon('cards')} Flashcard từ bài hát (${n.learned}/${n.total})</a></div>
      </section>
      <div class="seg" id="kind">${[['', 'Tất cả'], ['doyo', '🎐 Có lời (đồng dao)'], ['pop', '🎤 Nhạc phổ biến']].map(([v, l]) => `<button data-k="${v}" class="${this.kind === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="chips scroll">${['', 'Dễ', 'Vừa', 'Khó'].map(v => `<button class="chip-btn ${this.lv === v ? 'on' : ''}" data-lv="${v}">${v || 'Mọi độ khó'}</button>`).join('')}</div>
      <div class="song-list">${songs.map(s => `<a class="song ${Store.s.done[s.id] ? 'done' : ''}" href="#/music/${s.id}">
          <span class="song-no">${s.kind === 'doyo' ? '🎐' : '🎤'}</span>
          <span class="song-txt"><b lang="ja">${esc(s.t)}</b><small><span lang="ja">${esc(s.a)}</span> · ${esc(String(s.y))}</small></span>
          <span class="lv lv-${esc(s.lv)}">${esc(s.lv)}</span>${Store.s.done[s.id] ? `<span class="done-badge">${icon('check')}</span>` : ''}</a>`).join('') || '<p class="empty-txt">Không có bài nào.</p>'}</div>
      <p class="muted small">Lời bài hát phổ biến thuộc bản quyền của tác giả nên app không chép lại — hãy nghe trên YouTube hoặc các trang lời bài hát chính thức.</p>`;
    main.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { this.kind = b.dataset.k; this.list(main); });
    main.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { this.lv = b.dataset.lv; this.list(main); });
  },

  detail(main, id) {
    const { esc, icon, sayBtn } = UI;
    const s = DB.songs.find(x => x.id === id);
    if (!s) { main.innerHTML = '<p>Không tìm thấy bài hát.</p>'; return; }
    const lyr = this.lyrics(s), voc = this.vocab(s);
    main.innerHTML = `<section class="card song-head">
        <p class="eyebrow"><span class="chip">${s.kind === 'doyo' ? '🎐 Đồng dao · có lời' : '🎤 Nhạc phổ biến'}</span> <span class="lv lv-${esc(s.lv)}">${esc(s.lv)}</span></p>
        <h2 lang="ja">${esc(s.t)}</h2><p class="muted"><span lang="ja">${esc(s.a)}</span> · ${esc(String(s.y))}</p>
        <p>💡 ${esc(s.why)}</p>
        <div class="row"><a class="btn" href="${this.yt(s)}" target="_blank" rel="noopener">${icon('play')} Nghe trên YouTube</a>${lyr.length ? `<button class="btn ghost" id="readAll">${icon('vol')} Đọc lời chậm</button><button class="btn ghost" id="stop">${icon('stop')}</button>` : ''}</div>
      </section>
      ${lyr.length ? `<h3 class="section-title">Lời bài hát <small class="muted">(lời 1 · thuộc phạm vi công cộng)</small></h3>
      <label class="switch"><input type="checkbox" id="vi" checked> Hiện nghĩa</label>
      <div class="lyrics" id="lyr">${lyr.map(l => `<div class="lyr"><p lang="ja">${esc(l.jp)} ${sayBtn(l.jp, '', 'icon-btn sm')}</p><small class="tr">${esc(l.vi)}</small></div>`).join('')}</div>`
      : `<div class="card note-card"><p class="small">🎧 Cách học: nghe 2–3 lần để quen giai điệu → học các từ dưới đây → nghe lại và cố bắt được các từ đó → hát theo (karaoke) từng đoạn.</p></div>`}
      <h3 class="section-title">Từ vựng trong bài (${voc.length})</h3>
      <div class="word-list">${voc.map(w => `<div class="word song-word"><span class="w-jp" lang="ja">${UI.ruby(w.jp, w.kana)}</span><span class="w-vi">${esc(w.vi)}</span>${sayBtn(w.jp, '', 'icon-btn sm')}</div>`).join('')}</div>
      <div class="row"><a class="btn ghost" href="#/study/cat:${encodeURIComponent('Bài hát')}">${icon('cards')} Ôn bằng flashcard</a>
      <button class="btn ${Store.s.done[s.id] ? 'ghost' : ''}" id="done">${Store.s.done[s.id] ? '✓ Đã học bài này' : 'Đã nghe xong (+5 XP)'}</button></div>`;
    main.querySelector('#vi')?.addEventListener('change', e => main.querySelector('#lyr').classList.toggle('no-vi', !e.target.checked));
    const rows = [...main.querySelectorAll('.lyr')];
    main.querySelector('#readAll')?.addEventListener('click', () => Speech.sequence(lyr.map((l, i) => ({ text: l.jp, el: rows[i] })), { gap: 500, onLine: i => rows.forEach((r, j) => r.classList.toggle('now', i === j)) }));
    main.querySelector('#stop')?.addEventListener('click', () => { Speech.stop(); rows.forEach(r => r.classList.remove('now')); });
    main.querySelector('#done').onclick = () => { if (!Store.s.done[s.id]) { Store.markDone(s.id); Store.addXP(5); App.refreshStats(); UI.toast('+5 XP 🎵'); } this.detail(main, id); };
  },
};
