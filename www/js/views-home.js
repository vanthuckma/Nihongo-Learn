'use strict';
const Views = {};
/* Trang "Hôm nay": mục tiêu ngày, nhiệm vụ, chuỗi ngày học, tiến độ. */
Views.home = {
  title: 'Hôm nay',
  render(main) {
    const { icon, esc, ring, ruby, sayBtn, fmt } = UI;
    const st = Store.settings, d = Store.today(), now = Date.now();
    const dk = Store.dayKey(), seed = parseInt(DB.hash(dk), 36);
    const ofDay = (arr, salt = 0) => arr[(seed + salt) % arr.length];
    const focus = Cards.focus();
    const due = DB.words.filter(w => Store.isDue(w.id, now)).length;
    const newLeft = Math.max(0, st.newPerDay - Store.newToday());
    const newAvail = DB.words.filter(w => focus.includes(w.cat) && Store.isNew(w.id)).length;
    const lv = Store.level(), streak = Store.streak();
    const h = new Date().getHours();
    const greet = h < 11 ? ['おはようございます', 'Chào buổi sáng'] : h < 18 ? ['こんにちは', 'Chào buổi chiều'] : ['こんばんは', 'Chào buổi tối'];
    const gAll = DB.grammar.filter(x => /^N[1-5]$/.test(x.lv) && x.ex.length).sort((a, b) => b.lv.localeCompare(a.lv));
    const g = Store.s.done['day:' + dk + ':g'] && Store.s.done['day:' + dk + ':gid'] ? (gAll.find(x => x.id === Store.s.dailyG) || gAll[0]) : (gAll.find(x => !Store.s.done[x.id]) || ofDay(gAll));
    const dlg = ofDay(DB.dialogs, 3);
    const phr = ofDay(DB.words.filter(w => w.phrase), 7);
    const song = DB.songs.length ? (DB.songs.find(x => !Store.s.done[x.id] && x.kind === 'doyo' && (seed + x.id.length) % 3 === 0) || ofDay(DB.songs, 11)) : null;
    const gDone = Store.s.done['day:' + dk + ':g'], pDone = Store.s.done['day:' + dk + ':p'];
    const learned = DB.words.filter(w => Store.card(w.id)).length, mastered = DB.words.filter(w => Store.mastered(w.id)).length;
    const qz = Store.s.quiz, acc = qz.total ? Math.round(qz.ok / qz.total * 100) : 0;

    const task = (done, ic, title, sub, action) => `<div class="task ${done ? 'done' : ''}"><span class="task-ic">${done ? icon('check') : icon(ic)}</span><div class="task-body"><b>${title}</b><small>${sub}</small></div>${action}</div>`;

    const days = [...Array(7)].map((_, i) => { const x = new Date(); x.setDate(x.getDate() - 6 + i); const k = Store.dayKey(x); return { k, xp: Store.s.days[k]?.xp || 0, lbl: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][x.getDay()] }; });
    const maxXp = Math.max(st.goal, ...days.map(x => x.xp));

    main.innerHTML = `
    <section class="hero">
      <div class="hero-text">
        <p class="eyebrow">${esc(new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
        <h2 lang="ja">${greet[0]}${st.name ? '、' + esc(st.name) + 'さん' : ''}！</h2>
        <p>${greet[1]}. ${d.xp >= st.goal ? 'Bạn đã hoàn thành mục tiêu hôm nay 🎉 Học thêm chút nữa nhé!' : `Còn <b>${st.goal - d.xp} XP</b> nữa là đạt mục tiêu ngày.`}</p>

      </div>
      <div class="hero-ring">${ring(d.xp / st.goal, 120, 12)}<div class="ring-label"><b>${d.xp}</b><small>/${st.goal} XP</small></div></div>
    </section>
    <div class="stat-chips">
      <div class="schip ${streak ? 'hot' : ''}"><span>🔥</span><b>${streak} ngày</b><small>Liên tục học</small></div>
      <div class="schip"><span>📖</span><b>${fmt(learned)}</b><small>Từ đã học</small></div>
      <a class="schip" href="#/exam"><span>🎯</span><b>JLPT ${esc(st.examLv || 'N3')}</b><small>Mục tiêu · Cấp ${lv.lv}</small></a>
    </div>

    ${due ? `<a class="cta" href="#/study/due">${icon('refresh')}<span><b>Ôn ${due} thẻ đến hạn</b><small>Ôn đúng lúc giúp nhớ lâu — khoảng ${Math.max(1, Math.round(due * 8 / 60))} phút</small></span>${icon('next')}</a>`
      : newLeft && newAvail ? `<a class="cta" href="#/study/today">${icon('sparkle')}<span><b>Học ${newLeft} từ mới hôm nay</b><small>Trọng tâm: ${focus.map(c => esc(DB.cat(c).short)).join(', ')}</small></span>${icon('next')}</a>`
      : `<a class="cta alt" href="#/exam">${icon('trophy')}<span><b>Đã xong thẻ hôm nay 🎉</b><small>Làm một đề luyện thi JLPT ${esc(st.examLv || 'N3')} nhé?</small></span>${icon('next')}</a>`}

    <nav class="quick" aria-label="Lối tắt">${[['cards', 'cards', 'フラッシュカード', 'Flashcard'], ['words', 'book', '単語', 'Từ vựng'], ['kanji', null, '漢字', 'Kanji'], ['grammar', 'grammar', '文法', 'Ngữ pháp'], ['exam', 'trophy', '試験対策', 'Luyện thi'], ['music', 'music', '日本の歌', 'Bài hát']]
      .map(([h, ic, j, t], i) => `<a href="#/${h}" class="${i % 2 ? 'y' : 'g'}"><span class="q-ic">${ic ? icon(ic) : '<b lang="ja">漢</b>'}</span><b lang="ja">${j}</b><small>${t}</small></a>`).join('')}</nav>

    <h3 class="section-title">${icon('target')} Nhiệm vụ hôm nay <small class="muted">${[due === 0 && d.rev > 0, newLeft === 0, gDone, Store.s.done[dlg.id]].filter(Boolean).length}/5</small></h3>
    <div class="tasks card">
      ${task(due === 0 && d.rev > 0, 'refresh', `Ôn ${due} thẻ đến hạn`, due ? 'Lặp lại ngắt quãng giúp nhớ lâu' : d.rev ? 'Đã ôn xong, tuyệt vời!' : 'Chưa có thẻ cần ôn', due ? `<a class="btn sm" href="#/study/due">Ôn ngay</a>` : '')}
      ${task(newLeft === 0, 'sparkle', `Học ${newLeft} từ mới`, `Trọng tâm: ${focus.map(c => esc(DB.cat(c).short)).join(', ')}`, newLeft && newAvail ? `<a class="btn sm" href="#/study/today">Học</a>` : '')}
      ${task(gDone, 'grammar', `Ngữ pháp: <span lang="ja">${esc(g.p)}</span>`, esc(g.m), `<a class="btn sm ghost" href="#/grammar/${g.lv}/${g.id}">Xem</a>`)}
      ${task(Store.s.done[dlg.id], 'chat', `Hội thoại: ${esc(dlg.title)}`, `${esc(DB.cat(dlg.cat).short)} · ${dlg.lines.length} câu`, `<a class="btn sm ghost" href="#/kaiwa/${dlg.id}">Mở</a>`)}
      ${task(Store.dayKey(new Date((Store.s.shadow || {})[dlg.id]?.last || 0)) === dk, 'mic', 'Shadowing 5 phút', 'Nói đuổi theo bài hội thoại hôm nay', `<a class="btn sm ghost" href="#/shadow/${encodeURIComponent(dlg.id)}">Luyện</a>`)}
    </div>

    <div class="grid2">
      <section class="card phrase-day">
        <p class="eyebrow">${icon('phrase')} Câu nói hôm nay</p>
        <p class="jp-big" lang="ja">${esc(phr.jp)}</p>
        <p class="vi">${esc(phr.vi)}</p>${phr.ex ? `<p class="muted small">💡 ${esc(phr.ex)}</p>` : ''}
        <div class="row">${sayBtn(phr.jp, 'Nghe', 'btn ghost')}<button class="btn ${pDone ? 'ghost' : ''}" id="pDone" ${pDone ? 'disabled' : ''}>${pDone ? '✓ Đã thuộc' : 'Đã nói theo (+5 XP)'}</button></div>
      </section>
      <section class="card grammar-day">
        <p class="eyebrow">${icon('grammar')} Ngữ pháp ${esc(g.lv)}</p>
        <p class="jp-big" lang="ja">${esc(g.p)}</p>
        <p class="vi">${esc(g.m)}</p>
        <p class="example" lang="ja">${esc(g.ex[0][0])} ${sayBtn(g.ex[0][0])}</p><p class="muted small">${esc(g.ex[0][1])}</p>
        <button class="btn ${gDone ? 'ghost' : ''}" id="gDone" ${gDone ? 'disabled' : ''}>${gDone ? '✓ Đã hiểu' : 'Đã hiểu (+5 XP)'}</button>
      </section>
    </div>

    ${song ? `<a class="card song-day" href="#/music/${esc(song.id)}">
      <span class="song-day-ic">🎵</span>
      <span class="song-day-body"><span class="eyebrow">Học tiếng Nhật qua bài hát</span><b lang="ja">${esc(song.t)}</b><small>${esc(song.a)} · ${song.lyrics ? 'có lời + dịch' : 'từ vựng theo bài'} · ${DB.songs.filter(x => Store.s.done[x.id]).length}/${DB.songs.length} bài đã học</small></span>
      <span class="btn sm">Nghe</span></a>
    <p class="song-all"><a href="#/music">${icon('music')} Xem tất cả ${DB.songs.length} bài hát →</a></p>` : ''}

    <h3 class="section-title">${icon('target')} Tiến độ JLPT</h3>
    <div class="card jlpt">${['N5', 'N4', 'N3', 'N2', 'N1'].map(L => {
      const ws = DB.words.filter(w => w.cat === L), gs = DB.grammar.filter(x => x.lv === L);
      const wl = ws.filter(w => Store.card(w.id)).length, gl = gs.filter(x => Store.s.done[x.id]).length;
      const pw = ws.length ? Math.round(wl / ws.length * 100) : 0, pg = gs.length ? Math.round(gl / gs.length * 100) : 0;
      return `<div class="jl-row"><b class="jl-lv" style="--c:${DB.cat(L).color}">${L}</b>
        <a class="jl-bar" href="#/study/cat:${L}"><span>Từ vựng ${fmt(wl)}/${fmt(ws.length)}</span><i><u style="width:${pw}%"></u></i></a>
        <a class="jl-bar" href="#/grammar/${L}"><span>Ngữ pháp ${gl}/${gs.length}</span><i><u style="width:${pg}%"></u></i></a></div>`;
    }).join('')}</div>

    <details class="card more-stats"><summary>${icon('trophy')} Thành tích & thống kê chi tiết</summary>
    <div class="kpis">
      <div class="kpi"><b>${fmt(learned)}</b><span>thẻ đã học</span></div>
      <div class="kpi"><b>${fmt(mastered)}</b><span>thẻ thuộc lâu</span></div>
      <div class="kpi"><b>${Store.bestStreak()}</b><span>chuỗi dài nhất</span></div>
      <div class="kpi"><b>${acc}%</b><span>đúng khi kiểm tra</span></div>
    </div>
    <div class="week">
      <p class="eyebrow">XP 7 ngày qua</p>
      <div class="bars">${days.map(x => `<div class="barcol ${x.k === dk ? 'today' : ''}" title="${x.xp} XP"><i style="height:${Math.max(3, x.xp / maxXp * 100)}%" class="${x.xp >= st.goal ? 'hit' : ''}"></i><span>${x.lbl}</span></div>`).join('')}<div class="goal-line" style="bottom:calc(${st.goal / maxXp * 100}% * .82 + 22px)"></div></div>
    </div>

    <p class="eyebrow" style="margin-top:1rem">Tiến độ theo bộ thẻ</p>
    <div class="progress-list">
      ${DB.CATS.filter(c => c.group !== 'kana').map(c => {
        const ws = DB.words.filter(w => w.cat === c.key); if (!ws.length) return '';
        const l = ws.filter(w => Store.card(w.id)).length;
        return `<a class="prog" href="#/study/cat:${encodeURIComponent(c.key)}"><span class="prog-ic" style="--c:${c.color}">${esc(c.icon)}</span><span class="prog-name">${esc(c.label)}</span><span class="prog-bar"><i style="width:${l / ws.length * 100}%;background:${c.color}"></i></span><span class="prog-num">${l}/${ws.length}</span></a>`;
      }).join('')}
    </div></details>`;

    main.querySelector('#gDone')?.addEventListener('click', () => { Store.markDone('day:' + dk + ':g'); Store.markDone('day:' + dk + ':gid'); Store.s.dailyG = g.id; Store.markDone(g.id); Store.addXP(5); UI.toast('+5 XP · ' + UI.cheer()); App.render(); });
    main.querySelector('#pDone')?.addEventListener('click', () => { Store.markDone('day:' + dk + ':p'); Store.addXP(5); UI.toast('+5 XP · ' + UI.cheer()); App.render(); });
  },
};

/* Trang "Học": lối vào các phần học trên điện thoại. */
Views.learn = {
  title: 'Học',
  render(main) {
    const { icon } = UI;
    const kj = DB.words.filter(w => w.kanji).length;
    const tiles = [
      ['words', 'book', 'Từ vựng N5→N1', `${UI.fmt(DB.words.filter(w => /^N[1-5]$/.test(w.cat)).length)} từ chia theo cấp độ + chủ đề`, '#2f6fd6'],
      ['kanji', 'kanji', 'Kanji N5→N1', `${UI.fmt(kj)} chữ · âm Hán Việt, cách đọc, ví dụ`, '#c2453b'],
      ['grammar', 'grammar', 'Ngữ pháp N5→N1', `${DB.grammar.length} mẫu · giải thích + ví dụ có giọng đọc`, '#7a5cd6'],
      ['exam', 'trophy', 'Luyện thi JLPT', 'Thi thử N5→N1 · trọng tâm N3–N2', '#d4552f'],
      ['music', 'music', 'Học qua bài hát', `${DB.songs.length} bài dễ nghe, dễ hát · từ vựng theo bài`, '#e8833a'],
      ['phrases', 'phrase', 'Mẫu câu kaiwa', `${DB.phrases.reduce((a, s) => a + s.items.length, 0)} câu theo tình huống`, '#e04f7a'],
      ['kaiwa', 'chat', 'Hội thoại', `${DB.dialogs.length} bài · nghe, nhập vai, shadowing`, '#1f9d6b'],
      ['shadow', 'mic', 'Shadowing', 'Nói đuổi theo giọng mẫu, ghi âm so sánh, chấm điểm', '#2f8a5c'],
      ['pron', 'ear', 'Phát âm chuẩn', 'Kana, trường âm, âm ngắt, trọng âm, luyện nói', '#e0a21b'],
      ['quiz', 'quiz', 'Kiểm tra nhanh', 'Trắc nghiệm nghĩa, cách đọc, nghe hiểu, ngữ pháp', '#6b5cd6'],
      ['data', 'data', 'Từ của tôi', 'Thêm từ riêng, nhập CSV/JSON', '#6b7080'],
      ['update', 'refresh', 'Cập nhật dữ liệu', 'Cài gói từ vựng, ngữ pháp, kaiwa mới', '#3c8d5a'],
    ];
    main.innerHTML = `<div class="tiles">${tiles.map(([id, ic, t, s, c]) => `<a class="tile" href="#/${id}" style="--c:${c}"><span class="tile-ic">${ic === 'kanji' ? '<b lang="ja" style="font-size:1.35rem">漢</b>' : icon(ic)}</span><b>${t}</b><small>${s}</small></a>`).join('')}</div>`;
  },
};

/* Lần đầu mở app: chọn trình độ, thời gian học mỗi ngày, lĩnh vực công việc. */
Views.welcome = {
  title: 'Chào mừng',
  render(main) {
    const { esc } = UI;
    const st = Store.settings;
    const levels = [['N5', '🌱 Mới bắt đầu', 'Chưa biết / mới học kana'], ['N4', '🌿 Sơ cấp (N4)', 'Giao tiếp cơ bản'], ['N3', '🌸 Trung cấp (N3)', 'Làm việc được, cần nâng cao'], ['N2', '🎋 Trung cao (N2)', 'Luyện thi N2, dùng trong công việc']];
    const times = [[5, '5 phút', 30, 5], [10, '10 phút', 50, 10], [20, '20 phút', 100, 15], [30, '30 phút+', 150, 20]];
    const fields = ['IT & tự động hóa', 'Điện & PLC', 'Cơ khí & nhà máy', 'Công trường & xây dựng', 'Văn phòng & khách hàng', 'Đời sống'];
    const sel = { lv: 'N5', t: 10, f: new Set(['Đời sống']) };
    const draw = () => {
      main.innerHTML = `<section class="card welcome">
        <img class="welcome-logo" src="images/logo-full.jpg" alt="Nihongo Pro 日本語プロ — 学ぶ楽しさ、広がる未来。"><div class="flags" aria-label="Việt Nam và Nhật Bản"><span>🇻🇳</span><span class="flag-heart">🤝</span><span>🇯🇵</span></div><h2>Chào mừng đến Nihongo Pro!</h2><p class="muted small"><span lang="ja">学ぶ楽しさ、広がる未来。</span><br>Niềm vui học tập, mở rộng tương lai.</p>
        <p class="muted">Trả lời 3 câu hỏi để app chọn bài phù hợp với bạn. Có thể đổi lại trong Cài đặt.</p>
        <label class="field">Tên của bạn (để chào bằng tiếng Nhật)<input id="nm" value="${esc(st.name || '')}" placeholder="Ví dụ: Minn" maxlength="20"></label>
        <h3>1. Trình độ hiện tại</h3>
        <div class="choice-grid">${levels.map(([v, l, d]) => `<button class="choice ${sel.lv === v ? 'on' : ''}" data-lv="${v}"><b>${l}</b><small>${d}</small></button>`).join('')}</div>
        <h3>2. Mỗi ngày học bao lâu?</h3>
        <div class="choice-grid">${times.map(([v, l, g, n]) => `<button class="choice ${sel.t === v ? 'on' : ''}" data-t="${v}"><b>${l}</b><small>${n} từ mới · ${g} XP</small></button>`).join('')}</div>
        <h3>3. Bạn dùng tiếng Nhật ở đâu? (chọn nhiều)</h3>
        <div class="chips wrap">${fields.map(f => `<button class="chip-btn ${sel.f.has(f) ? 'on' : ''}" data-f="${esc(f)}">${esc(DB.cat(f).icon)} ${esc(DB.cat(f).short)}</button>`).join('')}</div>
        <button class="btn lg wide" id="go">Bắt đầu học 🚀</button>
        <p class="center"><a href="#/home" id="skip" class="small muted">Bỏ qua</a></p></section>`;
      main.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { sel.lv = b.dataset.lv; draw(); });
      main.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { sel.t = +b.dataset.t; draw(); });
      main.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const f = b.dataset.f; sel.f.has(f) ? sel.f.delete(f) : sel.f.add(f); draw(); });
      main.querySelector('#nm').oninput = e => { st.name = e.target.value.trim(); };
      const done = () => { Store.s.onboarded = true; Store.save(true); };
      main.querySelector('#skip').onclick = done;
      main.querySelector('#go').onclick = () => {
        const t = times.find(x => x[0] === sel.t);
        st.goal = t[2]; st.newPerDay = t[3];
        st.focus = [sel.lv, 'Mẫu câu kaiwa', ...sel.f];
        done(); App.refreshStats(); UI.confetti(); UI.toast('Đã thiết lập xong — がんばりましょう！'); App.go('home');
      };
    };
    draw();
  },
};
