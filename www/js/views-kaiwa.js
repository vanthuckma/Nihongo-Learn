'use strict';
/* Hội thoại kaiwa (nghe, nhập vai, shadowing) và kho mẫu câu theo tình huống. */
/* Mỗi bài hội thoại có hình minh họa riêng (biểu tượng chính + phụ trên nền màu theo chủ đề). */
const DLG_ART = {
  d0: ['🐞', '💻'], d1: ['🏭', '👷'], d2: ['🧰', '📋'], d3: ['📅', '🏥'], d4: ['🗓️', '🤝'], d5: ['📐', '📄'], d6: ['📡', '🔍'], d7: ['🎫', '🚄'],
  d8: ['🎛️', '⚡'], d9: ['🧪', '💻'], d10: ['☕', '🕑'], d11: ['🗺️', '🚶'], d12: ['📏', '⚙️'],
  'k6-first-day': ['🙇', '🏢'], 'k6-chorei': ['🦺', '📣'], 'k6-crane': ['🏗️', '⚠️'], 'k6-machine-stop': ['🛑', '⚙️'], 'k6-sensor': ['📟', '🔦'],
  'k6-progress': ['📊', '👔'], 'k6-spec': ['📝', '💬'], 'k6-review': ['👀', '⌨️'], 'k6-phone': ['☎️', '📝'], 'k6-late': ['⏰', '🚃'],
  'k6-leave': ['🏖️', '📨'], 'k6-teach': ['👨‍🏫', '🔧'], 'k6-apology': ['🙏', '📦'], 'k6-nomikai': ['🍻', '🏮'], 'k6-clinic': ['🩺', '💊'],
  'k6-apartment': ['🏠', '🔑'], 'k6-cityhall': ['🏛️', '📄'], 'k6-delivery': ['🚚', '📦'],
  'k61-delay': ['⏳', '📈'], 'k61-ask-again': ['❓', '👂'], 'k61-meeting': ['🙋', '📊'], 'k61-overtime': ['🌙', '💼'], 'k61-visitor': ['🤝', '🍵'],
  'k61-plc-change': ['🖥️', '🔌'], 'k61-alarm': ['🚨', '📞'], 'k61-ky': ['⛑️', '☀️'], 'k61-hiyari': ['😰', '⚠️'], 'k61-defect': ['🔎', '🏷️'],
  'k61-standup': ['🧑‍💻', '⏱️'], 'k61-incident': ['🔥', '🖧'], 'k61-lunch': ['🍱', '😊'], 'k61-supermarket': ['🛒', '🥬'], 'k61-train': ['🚉', '🗺️'],
  'k61-izakaya': ['🍢', '🍶'], 'k61-neighbor': ['👋', '♻️'], 'k61-bank': ['🏦', '💴'], 'k61-salon': ['💇', '✂️'], 'k61-phone-contract': ['📱', '✍️'],
};
const CAT_PHOTO = { 'IT & tự động hóa': 'dlg-it', 'Điện & PLC': 'dlg-electric', 'Công trường & xây dựng': 'dlg-electric', 'Cơ khí & nhà máy': 'dlg-mech', 'Văn phòng & khách hàng': 'dlg-office', 'Đời sống': 'dlg-daily' };
/** Ảnh minh họa lớn: ảnh riêng của bài (images/dlg/<id>.jpg) nếu có, không thì ảnh theo chủ đề. */
const DLG_PHOTO = new Set([]);
function dialogArt(d, big) {
  const src = DLG_PHOTO.has(d.id) ? `images/dlg/${d.id}.jpg` : `images/${CAT_PHOTO[d.cat] || 'dlg-daily'}.jpg`;
  return `<span class="dlg-art ${big ? 'big' : ''}" aria-hidden="true"><img src="${src}" alt="" loading="lazy"></span>`;
}

Views.kaiwa = {
  title: args => args[0] ? (DB.dialogs.find(d => d.id === args[0])?.title || 'Hội thoại') : 'Hội thoại',
  back: args => args[0] ? 'kaiwa' : null,
  filter: '',
  render(main, args) { args[0] ? this.detail(main, args[0]) : this.list(main); },

  list(main) {
    const { esc, icon } = UI;
    const cats = [...new Set(DB.dialogs.map(d => d.cat))];
    const f = this.filter;
    const doneN = DB.dialogs.filter(d => Store.s.done[d.id]).length;
    main.innerHTML = `<p class="muted">${doneN}/${DB.dialogs.length} bài đã học · Nghe cả bài, nhập vai một nhân vật, hoặc shadowing từng câu.</p>
      <a class="card link-card" href="#/shadow">${icon('mic')}<span><b>🔁 Shadowing — luyện nói như người bản xứ</b><small>Nghe → nói đuổi theo → ghi âm so sánh → chấm điểm, có mẹo phát âm từng câu</small></span>${icon('next')}</a>
      <div class="chips scroll"><button class="chip-btn ${!f ? 'on' : ''}" data-f="">Tất cả</button>${cats.map(c => `<button class="chip-btn ${f === c ? 'on' : ''}" data-f="${esc(c)}">${esc(DB.cat(c).icon)} ${esc(DB.cat(c).short)}</button>`).join('')}</div>
      <div class="dlg-grid">${DB.dialogs.filter(d => !f || d.cat === f).map(d => `<a class="dlg-card ${Store.s.done[d.id] ? 'done' : ''}" href="#/kaiwa/${d.id}" style="--c:${DB.cat(d.cat).color}">
        ${dialogArt(d)}
        <div class="dlg-txt"><span class="dlg-meta">${esc(DB.cat(d.cat).short)} · ${esc(d.level)} · ${d.lines.length} câu</span><b>${esc(d.title)}</b>${d.jp ? `<small lang="ja">${esc(d.jp)}</small>` : ''}</div>
        ${Store.s.done[d.id] ? `<span class="done-badge">${icon('check')}</span>` : ''}</a>`).join('')}</div>
      <a class="card link-card" href="#/phrases">${icon('phrase')}<span><b>Kho mẫu câu theo tình huống</b><small>Chào hỏi, 報連相, điện thoại, họp, an toàn 現場, bệnh viện…</small></span>${icon('next')}</a>`;
    main.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { this.filter = b.dataset.f; this.list(main); });
  },

  detail(main, id) {
    const { esc, icon } = UI;
    const d = DB.dialogs.find(x => x.id === id);
    if (!d) { main.innerHTML = '<p>Không tìm thấy bài hội thoại.</p>'; return; }
    const st = { mode: 'listen', vi: true, rate: Store.settings.rate };
    const roleName = r => d.roles?.[r] || r;
    main.innerHTML = `
      <section class="dlg-head card" style="--c:${DB.cat(d.cat).color}">
        ${dialogArt(d, true)}
        <div><p class="eyebrow">${UI.chip(d.cat)} <span class="chip">${esc(d.level)}</span></p><h2>${esc(d.title)}</h2>${d.jp ? `<p lang="ja" class="muted">${esc(d.jp)}</p>` : ''}
        <p class="small">👤 A: ${esc(roleName('A'))} · 👤 B: ${esc(roleName('B'))}</p>${d.note ? `<p class="small muted">💡 ${esc(d.note)}</p>` : ''}</div>
      </section>
      <div class="dlg-tools">
        <div class="seg" id="modes">${[['listen', '🎧 Nghe'], ['A', '🎭 Vai A'], ['B', '🎭 Vai B'], ['shadow', '🔁 Shadowing']].map(([v, l]) => `<button data-mode="${v}" class="${v === 'listen' ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="row tight"><label class="switch"><input type="checkbox" id="vi" checked> Dịch</label>
        <select id="rate" aria-label="Tốc độ">${[0.6, 0.8, 0.95, 1.1].map(r => `<option value="${r}" ${Math.abs(r - st.rate) < .01 ? 'selected' : ''}>${r === 0.6 ? '🐢 0.6×' : r + '×'}</option>`).join('')}</select></div>
      </div>
      <p class="muted small" id="modeHelp"></p>
      <div class="row"><button class="btn" id="start">${icon('play')} Phát cả bài</button><button class="btn ghost" id="stop">${icon('stop')} Dừng</button></div>
      <div class="chat" id="chat">${d.lines.map((l, i) => `<div class="bubble ${l.r === 'B' ? 'right' : 'left'}" data-i="${i}">
        <span class="who">${esc(roleName(l.r))}</span>
        <p class="jp" lang="ja">${esc(l.jp)}</p><p class="tr">${esc(l.vi)}</p>
        <div class="b-actions">${UI.sayBtn(l.jp, '', 'icon-btn sm', l.r === 'B' ? 'b' : 'a')}</div>
      </div>`).join('')}</div>
      <div id="turn"></div>
      <a class="card link-card" href="#/shadow/${encodeURIComponent(d.id)}">${icon('mic')}<span><b>Luyện shadowing từng câu</b><small>Lặp câu, nói chậm, ghi âm giọng bạn để so với giọng mẫu, chấm điểm phát âm</small></span>${icon('next')}</a>
      <button class="btn wide ${Store.s.done[d.id] ? 'ghost' : ''}" id="finish">${Store.s.done[d.id] ? '✓ Đã học bài này' : 'Hoàn thành bài (+10 XP)'}</button>`;

    const chat = main.querySelector('#chat'), bubbles = [...chat.children], turn = main.querySelector('#turn');
    const help = { listen: 'Nghe cả bài hoặc chạm 🔊 ở từng câu. Tắt “Dịch” để luyện nghe hiểu.', A: `Bạn đóng vai A (${roleName('A')}). Câu của bạn bị ẩn — hãy tự nói rồi so với mẫu.`, B: `Bạn đóng vai B (${roleName('B')}). Câu của bạn bị ẩn — hãy tự nói rồi so với mẫu.`, shadow: 'Máy đọc từng câu rồi dừng để bạn nói lặp lại theo đúng ngữ điệu.' };
    const setHelp = () => { main.querySelector('#modeHelp').textContent = help[st.mode]; main.querySelector('#start').innerHTML = `${icon('play')} ${st.mode === 'listen' ? 'Phát cả bài' : st.mode === 'shadow' ? 'Bắt đầu shadowing' : 'Bắt đầu nhập vai'}`; };
    setHelp();
    const highlight = i => bubbles.forEach((b, j) => { b.classList.toggle('now', i === j); if (i === j) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
    const reset = () => { Speech.stop(); turn.innerHTML = ''; bubbles.forEach(b => b.classList.remove('hidden', 'now', 'revealed', 'future')); };
    main.querySelector('#vi').onchange = e => { chat.classList.toggle('no-vi', !e.target.checked); };
    main.querySelector('#rate').onchange = e => { st.rate = +e.target.value; Store.settings.rate = st.rate; Store.save(); };
    main.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
      st.mode = b.dataset.mode; main.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('on', x === b)); reset(); setHelp();
      if (st.mode === 'A' || st.mode === 'B') bubbles.forEach((el, i) => { if (d.lines[i].r === st.mode) el.classList.add('hidden'); });
    });
    main.querySelector('#stop').onclick = () => { Speech.stop(); highlight(-1); turn.innerHTML = ''; };
    main.querySelector('#start').onclick = async () => {
      reset();
      if (st.mode === 'listen') {
        await Speech.sequence(d.lines.map((l, i) => ({ text: l.jp, role: l.r === 'B' ? 'b' : 'a', el: bubbles[i] })), { onLine: highlight, gap: 450 });
      } else if (st.mode === 'shadow') {
        await Speech.sequence(d.lines.map((l, i) => ({ text: l.jp, role: l.r === 'B' ? 'b' : 'a', el: bubbles[i] })), { onLine: i => { highlight(i); turn.innerHTML = i >= 0 ? '<p class="turn-tip">🔁 Nghe rồi nói lặp lại…</p>' : ''; }, pauseFor: l => 1200 + [...l.text].length * 170 / st.rate });
        turn.innerHTML = '';
      } else roleplay(st.mode);
    };

    async function roleplay(me) {
      bubbles.forEach((el, i) => { if (d.lines[i].r === me) el.classList.add('hidden'); el.classList.add('future'); });
      let scores = [];
      for (let i = 0; i < d.lines.length; i++) {
        const l = d.lines[i], el = bubbles[i]; el.classList.remove('future'); highlight(i);
        if (l.r !== me) { const ok = await Speech.say(l.jp, { role: l.r === 'B' ? 'b' : 'a', el }); if (!ok) return; await new Promise(r => setTimeout(r, 250)); continue; }
        const r = await new Promise(resolve => {
          turn.innerHTML = `<div class="turn card"><p class="eyebrow">Đến lượt bạn (${esc(roleName(me))})</p><p class="vi">“${esc(l.vi)}”</p>
            <div class="row center">${Speech.canListen ? `<button class="btn mic" id="tMic">${icon('mic')} Nói</button>` : ''}<button class="btn ghost" id="tShow">${icon('eye')} Xem câu mẫu</button><button class="btn ghost" id="tStop">${icon('stop')}</button></div><div id="tRes"></div></div>`;
          turn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          const reveal = async (score) => {
            el.classList.remove('hidden'); el.classList.add('revealed');
            turn.querySelector('#tRes').innerHTML = `${score != null ? `<p class="score-inline ${score >= 85 ? 'great' : score >= 60 ? 'ok' : 'bad'}">${score} điểm</p>` : ''}<button class="btn" id="tNext">Tiếp ${icon('next')}</button>`;
            turn.querySelector('#tNext').onclick = () => resolve(score ?? -1);
            await Speech.say(l.jp, { role: me === 'B' ? 'b' : 'a', el });
          };
          turn.querySelector('#tShow').onclick = () => reveal(null);
          turn.querySelector('#tStop').onclick = () => resolve('stop');
          const mic = turn.querySelector('#tMic');
          if (mic) mic.onclick = async () => {
            mic.classList.add('listening'); mic.disabled = true;
            try { const heard = await Speech.listen(); reveal(heard.length ? Speech.similarity(heard, [l.jp]) : 0); }
            catch (e) { UI.toast('Không dùng được micro: ' + e.message); reveal(null); }
            finally { mic.classList.remove('listening'); mic.disabled = false; }
          };
        });
        if (r === 'stop') { turn.innerHTML = ''; highlight(-1); return; }
        if (r >= 0) scores.push(r);
      }
      highlight(-1);
      const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
      turn.innerHTML = `<div class="card finish"><div class="big-emoji">🎭</div><h3 lang="ja">${UI.cheer()}</h3><p>Bạn đã hoàn thành vai ${esc(roleName(me))}${avg != null ? ` · điểm phát âm trung bình <b>${avg}</b>` : ''}.</p></div>`;
      complete();
    }
    function complete() {
      if (!Store.s.done[d.id]) { Store.markDone(d.id); Store.addXP(10); App.refreshStats(); UI.confetti(); UI.toast('+10 XP · ' + UI.cheer()); }
      const b = main.querySelector('#finish'); b.textContent = '✓ Đã học bài này'; b.classList.add('ghost');
    }
    main.querySelector('#finish').onclick = () => { if (Store.s.done[d.id]) { Store.markDone(d.id, false); App.render(); } else complete(); };
  },
};

Views.phrases = {
  title: args => args[0] ? (DB.phrases.find(p => p.id === args[0])?.name || 'Mẫu câu') : 'Mẫu câu kaiwa',
  back: args => args[0] ? 'phrases' : 'learn',
  render(main, args) {
    const { esc, icon, sayBtn } = UI;
    if (!args[0]) {
      main.innerHTML = `<p class="muted">Những câu người Nhật dùng nhiều nhất, xếp theo tình huống. Chạm để nghe, đánh dấu ⭐ để ôn bằng flashcard.</p>
        <div class="sit-grid">${DB.phrases.map(s => `<a class="sit" href="#/phrases/${s.id}"><span class="sit-ic">${esc(s.icon)}</span><b>${esc(s.name)}</b><small lang="ja">${esc(s.jp)} · ${s.items.length} câu</small></a>`).join('')}</div>`;
      return;
    }
    const s = DB.phrases.find(p => p.id === args[0]);
    if (!s) { main.innerHTML = '<p>Không tìm thấy.</p>'; return; }
    main.innerHTML = `<section class="card sit-head"><span class="sit-ic big">${esc(s.icon)}</span><div><h2>${esc(s.name)}</h2><p lang="ja" class="muted">${esc(s.jp)}</p>${s.desc ? `<p class="small">${esc(s.desc)}</p>` : ''}</div></section>
      <div class="row"><a class="btn" href="#/study/sit:${s.id}">${icon('cards')} Học bằng flashcard</a><button class="btn ghost" id="playAll">${icon('play')} Nghe tất cả</button><button class="btn ghost" id="stopAll">${icon('stop')}</button></div>
      <div class="phrase-list">${s.items.map((p, i) => `<div class="phrase" data-i="${i}">
        <div class="ph-main"><p class="jp" lang="ja">${esc(p.jp)}</p><p class="vi">${esc(p.vi)}</p>${p.note ? `<p class="note">💡 ${esc(p.note)}</p>` : ''}</div>
        <div class="ph-act">${sayBtn(p.jp, '', 'icon-btn')}<button class="icon-btn star ${Store.s.stars[p.id] ? 'on' : ''}" data-star="${p.id}" aria-label="Đánh dấu">${icon('star')}</button></div></div>`).join('')}</div>`;
    const els = [...main.querySelectorAll('.phrase')];
    main.querySelector('#playAll').onclick = () => Speech.sequence(s.items.map((p, i) => ({ text: p.jp, el: els[i] })), { gap: 900, onLine: i => { if (i >= 0) els[i].scrollIntoView({ block: 'center', behavior: 'smooth' }); } });
    main.querySelector('#stopAll').onclick = () => Speech.stop();
    main.addEventListener('click', e => { const b = e.target.closest('[data-star]'); if (b) b.classList.toggle('on', Store.toggleStar(b.dataset.star)); });
  },
};
