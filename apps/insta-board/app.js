// インスタ投稿ボード（arrch_fujita）
// データは data/board.json（server.py が読み書き）。Claude も同じファイルを直す。
(function () {
  const { slideHTML, esc } = window.FJ;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const STATUS = [['idea', 'ネタ'], ['editing', '編集中'], ['ready', '完成'], ['scheduled', '予約済み'], ['posted', '投稿済み']];
  const SL = Object.fromEntries(STATUS);
  const SERIES = {
    qa: { name: '浜松の家づくり Q&A', pillar: 'qa' }, jun: { name: '平屋の順番', pillar: 'jun' },
    koko: { name: 'ここを見て', pillar: 'koko' }, ren: { name: '浜松の平屋ができるまで（連載）', pillar: 'koko' },
    self: { name: '自己紹介（柱の外）' }, other: { name: 'その他' }, old: { name: '開設前の投稿' }
  };
  const PILLAR = { qa: '① Q&A', koko: '② ここを見て', jun: '③ 平屋の順番' };
  const FORMAT = { carousel: 'カルーセル', reel: 'リール', single: '1枚' };
  const CHECKS = [
    'だれのどんな悩みを解くか1行で言える。言い切り・あおりがなく、注意点も書いた',
    'シリーズ名と番号が表紙とキャプションにある。数字の回は本文に時点がある',
    'AIで作った本物そっくりの画像・動画には、Instagramの「AI情報」ラベルを付ける',
    '数字に条件・出典・時点がある。ARRCHの数字は公式サイトのURLと確認日を記録した',
    '写真・図は、自分で撮った・作った・会社の了承済みのもの（モデルハウス、ホームページの施工事例の家）だけ',
    '写り込み：お客様・ご家族、表札、車のナンバー、ほかの棟、電話番号、社内の資料がない',
    '位置情報：カメラの設定、写真の位置情報、投稿の場所タグの3か所が切れている',
    '施主さまの家（連載）の回は、直前に最終の画像を見ていただき了承を得た',
    '柱③は、町名・土地の実例・坪単価・物件が入っていない',
    '他社・同業・特定の人を悪く言っていない'
  ];
  const STYPES = { cover: '表紙', photo: '写真＋文', text: '文字', answer: '答えの帯', flow: '順番の図', lands: '土地の図', end: '最後の1枚', image: '画像そのまま' };

  let B = null, MT = 0, dirty = false, saving = false, view = (innerWidth < 820 ? 'swipe' : 'dash'), selId = null;
  let saveTimer = null, curEdit = null;

  // ---------- 共通 ----------
  const toast = (t, ms = 2400) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), ms); };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const ds = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const pd = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const md = s => { const d = pd(s); return d ? `${d.getMonth() + 1}/${d.getDate()}（${'日月火水木金土'[d.getDay()]}）` : '日付なし'; };
  const monday = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); const k = (x.getDay() + 6) % 7; x.setDate(x.getDate() - k); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const uid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const live = () => B.posts.filter(p => p.series !== 'old' && p.status !== 'trash');
  const byId = id => B.posts.find(p => p.id === id);
  const tagCount = s => (String(s || '').match(/#[^\s#]+/g) || []).length;
  const gShow = () => (B.settings.gridShow = B.settings.gridShow || { idea: true, editing: true });
  const copyText = p => (String(p.caption || '') + (p.tags ? '\n\n' + p.tags : '')).trim();

  function fitAll(root = document) {
    $$('[data-fit]', root).forEach(el => {
      const r = el.parentElement.getBoundingClientRect(); if (!r.width) return;
      if (el.dataset.fit === 'crop') { const s = r.height / 1350; el.style.transform = `scale(${s})`; el.style.left = (r.width - 1080 * s) / 2 + 'px'; }
      else { el.style.transform = `scale(${r.width / 1080})`; el.style.left = '0px'; }
    });
  }
  const thumb = (p, mode = 'w') => `<div class="sl" data-fit="${mode}">${slideHTML((p.slides || [])[0] || { t: 'todo', text: p.title })}</div>`;

  // ---------- データの置き場（手元のサーバー／携帯版の Firebase） ----------
  const IS_LOCAL = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  const LOCALAPI = {
    mode: 'local',
    load: async () => (await fetch('/api/board')).json(),
    photos: async () => (await (await fetch('/api/photos')).json()).photos,
    uploadPhoto: async (name, f) => {
      const bm = await createImageBitmap(f); const W = Math.min(1600, bm.width), H = Math.round(bm.height * W / bm.width);
      const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(bm, 0, 0, W, H);
      const r = await fetch('/api/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, data: c.toDataURL('image/jpeg', 0.88) }) });
      return (await r.json()).path;
    },
    memoFile: async f => {
      const r = await fetch('/api/memofile?name=' + encodeURIComponent(f.name), { method: 'POST', body: f });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      return { path: j.path, type: (f.type.startsWith('video') || /\.(mov|mp4|m4v|webm)$/i.test(f.name)) ? 'video' : 'image', name: f.name };
    }
  };
  let API = LOCALAPI;
  const IMG = p => (window.FJ_IMG ? window.FJ_IMG(p) : p) || '';

  // ---------- 読み込み・保存 ----------
  async function load(silent) {
    const j = API.first ? { board: API.first, mtime: 0 } : await API.load(); API.first = null;
    B = j.board; MT = j.mtime; dirty = false;
    norm();
    setSave('保存済み');
    if (!silent) render(); else { render(); if (curEdit) openEditor(curEdit); }
  }
  function norm() {
    B.posts.forEach((p, i) => { p.slides = p.slides || []; p.checks = p.checks || {}; if (p.order == null) p.order = i; });
    B.tasks = B.tasks || []; B.memos = B.memos || []; B.mita = B.mita || []; B.log = B.log || []; B.settings = B.settings || {}; B.settings.profile = B.settings.profile || {}; B.settings.pillarTarget = B.settings.pillarTarget || { qa: 40, koko: 30, jun: 30 };
  }
  function setSave(t, cls = '') { const e = $('#save'); e.textContent = t; e.className = 'save ' + cls; }
  function touch() { dirty = true; setSave('保存待ち…', 'dirty'); clearTimeout(saveTimer); saveTimer = setTimeout(save, 700); }
  async function save(force) {
    if (saving) { clearTimeout(saveTimer); saveTimer = setTimeout(save, 400); return; }
    saving = true; clearTimeout(saveTimer);
    if (API.mode === 'fb') {
      try { await API.save(B); dirty = false; const t = new Date(); setSave(`保存しました ${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`); return true; }
      catch (e) { setSave('保存できません（電波を確かめてください）', 'err'); return false; }
      finally { saving = false; }
    }
    try {
      const r = await fetch('/api/board', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ base: force ? 0 : MT, board: B }) });
      if (r.status === 409) { conflict(); return false; }
      const j = await r.json(); MT = j.mtime; dirty = false;
      const t = new Date(); setSave(`保存しました ${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`);
      return true;
    } catch (e) { setSave('保存できません（黒い画面が閉じていないか確かめてください）', 'err'); return false; }
    finally { saving = false; }
  }
  function conflict() {
    setSave('保存を止めています', 'err');
    $('#banner').innerHTML = `<div class="b warn">別のところ（Claude など）がデータを直しました。<button class="sm" id="cf1">読み直す（この画面の直しは消えます）</button><button class="sm" id="cf2">この画面の内容で上書きする</button></div>`;
    $('#cf1').onclick = () => { $('#banner').innerHTML = ''; load(true); };
    $('#cf2').onclick = async () => { $('#banner').innerHTML = ''; await save(true); renderBanner(); };
  }
  setInterval(async () => {
    if (!B || saving || API.mode !== 'local') return;
    try { const j = await (await fetch('/api/mtime')).json(); if (Math.abs(j.mtime - MT) > 0.001) { if (!dirty) { await load(true); toast('ファイルの変更（Claude など）を読み込みました'); } else conflict(); } } catch (e) { }
  }, 4000);

  // ---------- 画面の切り替え ----------
  $('#nav').onclick = e => { const a = e.target.closest('a'); if (!a) return; view = a.dataset.v; $$('#nav a').forEach(x => x.classList.toggle('on', x === a)); render(); };
  function render() {
    renderBanner();
    document.querySelectorAll('#nav a').forEach(x => x.classList.toggle('on', x.dataset.v === view));
    const nm = B.memos.filter(x => x.status === 'new').length; $('#nbmemo').textContent = nm ? nm : '';
    const m = $('#main');
    ({ dash: renderDash, swipe: renderSwipe, memo: renderMemo, grid: renderGrid, stock: renderStock, plan: renderPlan, set: renderSet })[view](m);
    requestAnimationFrame(() => fitAll(m));
  }
  window.addEventListener('resize', () => fitAll());
  document.fonts && document.fonts.ready.then(() => fitAll());
  function renderBanner() {
    const s = B.settings; const b = $('#banner');
    if (b.querySelector('.warn')) return;
    if (!s.companyCheckDone) {
      const left = Math.round((pd(s.companyCheckDue) - today()) / 864e5);
      b.innerHTML = `<div class="b">会社の確認（SNSの決まり・会社名とロゴ・撮影・写真の使い方）が済むまでは投稿しません。期限 ${md(s.companyCheckDue)}${left >= 0 ? `、あと${left}日` : '（期限を過ぎています）'}。<button class="sm" id="ccdone">確認が済んだ</button></div>`;
      $('#ccdone').onclick = () => { if (confirm('会社の確認が済んだことにしますか？')) { s.companyCheckDone = true; touch(); render(); } };
    } else b.innerHTML = '';
  }

  // ---------- 数字の計算 ----------
  function stats() {
    const s = B.settings, t = today(), L = live();
    const start = monday(pd(s.startDate) || t);
    const curW = monday(t);
    const posted = L.filter(p => p.status === 'posted');
    const weekOf = p => p.date ? Math.floor((monday(pd(p.date)) - start) / (7 * 864e5)) : null;
    const nowIdx = Math.floor((curW - start) / (7 * 864e5));
    const postedIn = i => posted.filter(p => weekOf(p) === i).length;
    // 続いた週：今週が目標を満たしていれば今週から、まだなら先週から数える
    let streak = 0; let i = postedIn(nowIdx) >= s.minWeekly ? nowIdx : nowIdx - 1;
    for (; i >= 0; i--) { if (postedIn(i) >= s.minWeekly) streak++; else break; }
    const stock = L.filter(p => p.status === 'ready' || p.status === 'scheduled');
    const upcoming = L.filter(p => p.status !== 'posted' && p.date && pd(p.date) >= t).sort((a, b) => a.date.localeCompare(b.date));
    const counts = Object.fromEntries(STATUS.map(([k]) => [k, L.filter(p => p.status === k).length]));
    const pil = { qa: 0, koko: 0, jun: 0 }; L.filter(p => p.status !== 'idea').forEach(p => { const k = (SERIES[p.series] || {}).pillar; if (k) pil[k]++; });
    const pilTotal = Object.values(pil).reduce((a, b) => a + b, 0);
    const monthMita = B.mita.filter(m => m.date && m.date.slice(0, 7) === ds(t).slice(0, 7)).length;
    return { s, t, start, nowIdx, weekOf, postedIn, posted, streak, stock, upcoming, counts, pil, pilTotal, monthMita, thisWeek: postedIn(nowIdx), beforeStart: t < start };
  }
  function ring(v, max, size = 58) {
    const r = size / 2 - 5, c = 2 * Math.PI * r, f = Math.min(1, max ? v / max : 0);
    return `<svg class="ring" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#eef0f4" stroke-width="6"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${f >= 1 ? '#b0904f' : '#5b6879'}" stroke-width="6" stroke-dasharray="${c * f} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`;
  }

  // ---------- ダッシュボード ----------
  function renderDash(m) {
    const st = stats(), s = st.s;
    const daysTo = Math.round((st.start - st.t) / 864e5);
    const nx = st.upcoming[0];
    const left = Math.max(0, s.weeklyGoal - st.thisWeek);
    const msg = st.beforeStart ? `開始まで、あと${daysTo}日。ストックは${st.stock.length}本です。`
      : left ? `今週は、あと${left}本で目標です。` : '今週の目標を達成しました。';
    const tasksOf = o => B.tasks.filter(t => t.owner === o);
    const prog = o => { const a = tasksOf(o); return a.length ? Math.round(a.filter(t => t.status === 'done').length / a.length * 100) : 0; };
    const badges = [
      ['01', '最初の投稿', st.posted.length >= 1], ['S4', 'ストック4本', st.stock.length >= 4],
      ['W4', '4週つづけた', st.streak >= 4], ['10', '10本投稿', st.posted.length >= 10],
      ['見', '「見ました」1件', B.mita.length >= 1], ['W12', '12週つづけた', st.streak >= 12],
      ['見10', '「見ました」10件', B.mita.length >= 10], ['30', '30本投稿', st.posted.length >= 30]
    ];
    // 13週のカレンダー
    let weeks = '';
    for (let i = 0; i < 13; i++) {
      const w0 = addDays(st.start, i * 7);
      const ps = live().filter(p => st.weekOf(p) === i);
      const pc = st.postedIn(i);
      const cls = [i === st.nowIdx ? 'now' : '', pc >= s.minWeekly ? 'ok' : (i < st.nowIdx ? 'miss' : '')].join(' ');
      weeks += `<div class="wk ${cls}" title="${ps.map(p => esc(p.no + ' ' + p.title)).join('\n')}">${w0.getMonth() + 1}/${w0.getDate()}<div class="dots">${ps.map(p => `<span class="dot ${p.status === 'posted' ? 'posted' : (p.status === 'ready' || p.status === 'scheduled') ? 'ready' : 'plan'}"></span>`).join('')}</div></div>`;
    }
    const nmemo = B.memos.filter(x => x.status === 'new').length;
    const nreq = live().filter(p => (p.reqs || []).some(r => !r.done)).length, nfix = live().filter(p => p.fixedAt && (!p.judge || p.fixedAt > p.judge.at)).length;
    m.innerHTML = `${nreq || nfix ? `<div class="memoalert">${nfix ? `Claude が直した投稿が ${nfix} 件あります。` : ''}${nreq ? `直し待ち（Claude）が ${nreq} 件です。` : ''}<a data-go2="swipe">見る</a></div>` : ''}${nmemo ? `<div class="memoalert">新しいメモが ${nmemo} 件あります。Claude が次に見たときに投稿のネタにします。<a data-go="memo">メモを見る</a></div>` : ''}
    <div class="kpis">
      <div class="kpi ${left ? '' : 'hi'}"><div class="lbl">This week</div>${ring(st.thisWeek, s.weeklyGoal)}<div class="v">${st.thisWeek}<small>/ ${s.weeklyGoal} 本</small></div><div class="ks">今週の投稿（最低 ${s.minWeekly} 本）</div></div>
      <div class="kpi ${st.streak >= 4 ? 'hi' : ''}"><div class="lbl">Streak</div><div class="v">${st.streak}<small>週</small></div><div class="ks">続けて投稿できた週</div></div>
      <div class="kpi"><div class="lbl">Stock</div><div class="v">${st.stock.length}<small>本</small></div><div class="ks">完成・予約済みで未投稿。<br>あと約 ${(st.stock.length / s.weeklyGoal).toFixed(1)} 週分</div></div>
      <div class="kpi hi"><div class="lbl">Mita</div><div class="v">${B.mita.length}<small>件</small></div><div class="ks">「インスタを見ました」（今月 ${st.monthMita}）<br><button class="sm" id="mita1">＋1 記録する</button></div></div>
      <div class="kpi"><div class="lbl">Next</div>${nx ? `<div class="next"><div class="tile th" style="width:52px;aspect-ratio:3/4">${thumb(nx, 'crop')}</div><div><div style="font-size:15px;margin-top:4px">${md(nx.date)}</div><div class="ks">${esc(nx.no)} ${esc(nx.title)}<br>${SL[nx.status]}</div></div></div>` : '<div class="ks">予定日の入った投稿がありません</div>'}</div>
    </div>
    <div class="dgrid">
      <div class="card"><h2 class="sec" style="margin-bottom:4px">13週の予定</h2><div class="msg">${msg}</div>
        <div class="weeks">${weeks}</div>
        <div class="legend"><span><i style="background:#5b6879"></i>投稿済み</span><span><i style="background:#c9d0db;border-color:#c9d0db"></i>完成・予約</span><span><i style="border-style:dashed"></i>ネタ・編集中</span><span><i style="outline:2px solid #b0904f;border:none"></i>今週</span></div>
        <h2 class="sec" style="margin-top:20px">次の4本</h2>
        <div class="nx4">${st.upcoming.slice(0, 4).map(p => `<div class="n4" data-id="${p.id}"><div class="tile">${thumb(p, 'crop')}</div><div class="n4t">${md(p.date)}<br><b>${esc(p.no)}</b> ${esc(p.title)}<br><span class="tg4 ${p.status}">${SL[p.status]}</span></div></div>`).join('') || '<div class="muted">予定日の入った投稿がありません</div>'}</div>
      </div>
      <div class="card"><h2 class="sec">柱のバランス</h2>
        ${Object.keys(PILLAR).map(k => { const pct = st.pilTotal ? Math.round(st.pil[k] / st.pilTotal * 100) : 0; return `<div class="pl"><span>${PILLAR[k]}</span><span>${st.pil[k]}本・${pct}%（目標 ${s.pillarTarget[k]}%）</span></div><div class="bar"><i style="width:${pct}%"></i><b style="left:${s.pillarTarget[k]}%"></b></div>`; }).join('')}
        <div class="muted">ネタを除いた投稿で数えています。自己紹介は柱の外です。金の線が目標です。</div>
        <h2 class="sec" style="margin-top:18px">ストックの流れ</h2>
        <div class="funnel">${STATUS.map(([k, n]) => `<div class="${k}"><b>${st.counts[k]}</b>${n}</div>`).join('')}</div>
      </div>
    </div>
    <div class="dgrid3">
      ${['Claude', '藤田'].map(o => `<div class="card"><h2 class="sec">${o === 'Claude' ? 'Claude の作業' : '藤田さんのやること'}</h2>
        <div class="progress"><div class="bar"><i style="width:${prog(o)}%"></i></div><span class="muted">${prog(o)}%</span></div>
        <ul class="tl">${tasksOf(o).sort((a, b) => (a.status === 'done') - (b.status === 'done') || String(a.due).localeCompare(String(b.due))).slice(0, 7).map(t => `<li class="${t.status === 'done' ? 'done' : ''}"><span class="who ${o === 'Claude' ? 'c' : ''}">${t.status === 'done' ? '済' : t.status === 'doing' ? '進行中' : '未着手'}</span>${esc(t.title)}<span class="due ${t.status !== 'done' && t.due && pd(t.due) < st.t ? 'late' : ''}">${t.due ? md(t.due) : ''}</span></li>`).join('')}</ul></div>`).join('')}
      <div class="card"><h2 class="sec">バッジ</h2><div class="badges">${badges.map(([ic, n, got]) => `<div class="bdg ${got ? 'got' : ''}"><span class="ic">${ic}</span>${n}</div>`).join('')}</div>
        <div class="muted" style="margin-top:10px">物差しはフォロワー数ではなく「インスタを見ました」の件数と、届いた人あたりの送信・保存です。</div></div>
    </div>`;
    const gb = m.querySelector('[data-go2]'); if (gb) gb.onclick = () => document.querySelector('#nav a[data-v=swipe]').click();
    const ga = m.querySelector('[data-go]'); if (ga) ga.onclick = () => $(`#nav a[data-v=memo]`).click();
    $$('.n4', m).forEach(e => e.onclick = () => openEditor(e.dataset.id));
    $('#mita1').onclick = () => { const note = prompt('「インスタを見ました」を1件記録します。メモ（お客様のお名前は書かないでください）', ''); if (note === null) return; B.mita.push({ date: ds(today()), note }); touch(); render(); toast('1件記録しました'); };
  }

  // ---------- グリッド ----------
  function gridPosts() {
    const all = B.posts.filter(p => p.status !== 'trash');
    const gs = gShow(); const ok = p => p.series === 'old' || (p.status === 'idea' ? gs.idea : p.status === 'editing' ? gs.editing : true);
    const vis = all.filter(ok);
    const key = p => p.series === 'old' ? -1000 + p.order : p.order;
    const pins = vis.filter(p => p.pinned && p.series !== 'old').sort((a, b) => key(a) - key(b)).slice(0, 3);
    const rest = vis.filter(p => !pins.includes(p)).sort((a, b) => key(b) - key(a));
    return { pins, rest };
  }
  const ICON_CAR = '<svg class="ic" viewBox="0 0 24 24"><rect x="7" y="3" width="14" height="14" fill="none" stroke="#fff" stroke-width="2"/><path d="M3 7v14h14" fill="none" stroke="#fff" stroke-width="2"/></svg>';
  const ICON_REEL = '<svg class="ic" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" fill="none" stroke="#fff" stroke-width="2"/><path d="M10 8l6 4-6 4z" fill="#fff"/></svg>';
  const ICON_PIN = '<svg class="ic" viewBox="0 0 24 24"><path d="M14 3l7 7-3 1-4 4 1 5-2 1-4-5-5 5-1-1 5-5-5-4 1-2 5 1 4-4z" fill="#fff"/></svg>';
  function tileHTML(p, isPin) {
    if (p.series === 'old' && !(p.slides || []).length) return `<div class="tile old nodrag" data-id="${p.id}">今ある<br>投稿</div>`;
    const drag = !(isPin || p.status === 'posted' || p.series === 'old');
    const ic = isPin ? ICON_PIN : p.format === 'reel' ? ICON_REEL : (p.slides.length > 1 ? ICON_CAR : '');
    const nv = (p.variants || []).length;
    const stl = p.status === 'posted' ? '' : `<span class="st ${p.status}">${SL[p.status]}${p.date ? ' ' + md(p.date).replace(/（.）/, '') : ''}${nv ? '・' + (nv + 1) + '案' : ''}</span>`;
    return `<div class="tile ${drag ? '' : 'nodrag'} ${p.id === selId ? 'sel' : ''}" data-id="${p.id}">${thumb(p, 'crop')}${ic}${stl}${p.status === 'idea' ? '<div class="dim"></div>' : ''}</div>`;
  }
  function phoneHTML(inner) {
    const s = B.settings, pr = s.profile || {};
    const { pins: _a, rest: _b } = gridPosts(); const n = _a.length + _b.length;
    return `<div class="phone"><div class="ig-top">${esc(s.account)}<span style="font-weight:400">＋ ≡</span></div>
      <div class="ig-prof"><div class="ig-av" style="${pr.avatar ? `background-image:url('${esc(IMG(pr.avatar))}')` : ''}">${pr.avatar ? '' : '本人の<br>写真'}</div>
      <div class="ig-stats"><div><b>${n}</b><span>投稿</span></div><div><b>${pr.followers || 0}</b><span>フォロワー</span></div><div><b>${pr.following || 0}</b><span>フォロー中</span></div></div></div>
      <div class="ig-name"><span class="n">${esc(pr.name)}</span>\n${esc(pr.bio)}\n<span class="link">${esc(pr.link)}</span></div>
      <div class="ig-btns"><div>プロフィールを編集</div><div>プロフィールをシェア</div></div>
      <div class="ig-hl">${[['Q&A', '#5b6879', '#fff', 'Q&A'], ['順番', '#f6f7f9', '#5b6879', '平屋の順番'], ['見る', '#eef0f4', '#5b6879', 'ここを見て'], ['？', '#fff', '#5b6879', '質問箱']].map(([a, bg, c, l]) => `<div class="h"><div class="c"><div style="background:${bg};color:${c}">${a}</div></div>${l}</div>`).join('')}</div>
      <div class="ig-tabs"><div class="on">投稿</div><div>リール</div><div>タグ</div></div>${inner}</div>`;
  }
  function renderGrid(m) {
    const { pins, rest } = gridPosts();
    if (!selId || !byId(selId)) selId = (pins[0] || rest[0] || {}).id;
    m.innerHTML = `<div class="gwrap"><div>
      <div class="gtools"><span class="muted">グリッドに出す：</span><label class="chk"><input type="checkbox" id="gsi" ${gShow().idea ? 'checked' : ''}>ネタ（${live().filter(p => p.status === 'idea').length}）</label><label class="chk"><input type="checkbox" id="gse" ${gShow().editing ? 'checked' : ''}>編集中（${live().filter(p => p.status === 'editing').length}）</label><span class="muted">完成・予約・投稿済みはいつも出ます</span><button class="sm" id="gnew">＋ 新しい投稿</button></div>
      ${phoneHTML(`<div class="ig-grid" id="igrid">${pins.map(p => tileHTML(p, true)).join('')}${rest.map(p => tileHTML(p, false)).join('')}</div>`)}
      <div class="muted" style="margin-top:8px;line-height:1.7">四角をドラッグすると、投稿の順番が変わります（予定日も順番に合わせて入れ替わります）。固定（ピン）・投稿済みは動きません。グリッドは縦長（3:4）なので、投稿（4:5）の左右が少し切れて見えます。</div>
      </div><div class="gside" id="gside"></div></div>`;
    $('#gsi').onchange = e => { gShow().idea = e.target.checked; touch(); render(); }; $('#gse').onchange = e => { gShow().editing = e.target.checked; touch(); render(); };
    $('#gnew').onclick = () => newPost();
    $('#igrid').onclick = e => { const t = e.target.closest('.tile'); if (!t) return; selId = t.dataset.id; $$('.tile', m).forEach(x => x.classList.toggle('sel', x === t)); renderSide(); if (innerWidth < 820) $('#gside').scrollIntoView({ behavior: 'smooth' }); };
    if (window.Sortable) Sortable.create($('#igrid'), {
      animation: 160, delay: 250, delayOnTouchOnly: true, filter: '.nodrag', preventOnFilter: false, ghostClass: 'ghost',
      onMove: ev => !ev.related.classList.contains('nodrag') || false,
      onEnd: () => {
        const ids = $$('#igrid .tile:not(.nodrag)').map(t => t.dataset.id).reverse(); // 左上が新しい
        const ps = ids.map(byId);
        const orders = ps.map(p => p.order).sort((a, b) => a - b);
        const dates = ps.map(p => p.date).filter(Boolean).sort();
        ps.forEach((p, i) => { p.order = orders[i]; if (dates.length === ps.length) p.date = dates[i]; });
        touch(); render(); toast(dates.length === ps.length ? '順番と予定日を入れ替えました' : '順番を入れ替えました（予定日のない投稿があるので、日付はそのまま）');
      }
    });
    renderSide();
  }
  function renderSide() {
    const g = $('#gside'); if (!g) return; const p = byId(selId);
    if (!p) { g.innerHTML = '<div class="muted">投稿を選んでください</div>'; return; }
    g.innerHTML = `<div class="hint">インスタで開いたときの見え方です。左右の矢印で1枚ずつめくれます。キャプションは「続きを読む」で全文になります。</div>
      <div class="row" style="align-items:flex-start;gap:22px"><div id="pv"></div><div style="flex:1;min-width:220px">${postInfo(p)}</div></div>`;
    postView($('#pv'), p);
    bindPostActions(g, p);
  }
  function postInfo(p) {
    const cl = (p.caption || '').length, tg = tagCount(p.tags), ck = Object.values(p.checks || {}).filter(Boolean).length;
    return `<div class="lbl">${esc((SERIES[p.series] || {}).name || '')}</div>
      <div style="font-family:'Shippori Mincho',serif;font-size:19px;margin:4px 0 8px">${esc(p.no)} ${esc(p.title)}</div>
      <div class="pinfo"><b>状態</b> <select id="pst" style="width:auto;padding:2px 6px">${STATUS.map(([k, n]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${n}</option>`).join('')}</select><br>
      <b>予定日</b> ${md(p.date)}　<b>形式</b> ${FORMAT[p.format] || ''}（${p.slides.length}枚）<br>
      <b>キャプション</b> ${cl} 字 ${cl > 2200 ? '<span style="color:#c0392b">（2,200字を超えています）</span>' : ''}<br>
      <b>ハッシュタグ</b> ${tg} 個 ${tg > 5 ? '<span style="color:#b0904f">（決まりは5個まで）</span>' : ''}<br>
      <b>投稿前の10項目</b> ${ck} / 10 ${ck === 10 ? '<span style="color:#b0904f">すべて確認済み</span>' : ''}<br>
      ${p.notes ? `<b>メモ</b> ${esc(p.notes)}` : ''}</div>
      ${(p.variants || []).length ? `<div class="vnote">この投稿には ${(p.variants || []).length + 1} つのパターンがあります。<button class="sm pri" data-a="cmp">パターンを見比べる</button></div>` : ''}
      <div class="pact"><button class="pri" data-a="edit">編集する</button><button data-a="zip">画像をまとめて保存</button><button data-a="one">この1枚を保存</button><button data-a="copy">投稿文をコピー</button></div>
      <div class="muted" style="margin-top:8px">画像は 1080×1350 の PNG です。まとめて保存は ZIP（投稿文のテキストも入ります）。1枚に2秒ほどかかります。</div>`;
  }
  function bindPostActions(root, p) {
    root.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
      const a = b.dataset.a;
      if (a === 'edit') openEditor(p.id);
      if (a === 'cmp') openCompare(p);
      if (a === 'vadd') { p.variants = p.variants || []; p.variants.push({ label: String.fromCharCode(66 + p.variants.length) + '案', note: '今の案を複製', caption: p.caption, tags: p.tags, slides: JSON.parse(JSON.stringify(p.slides)) }); touch(); toast('今の案をパターンとして複製しました。見比べる画面で採用を切り替えられます'); openCompare(p); }
      if (a === 'copy') { await navigator.clipboard.writeText(copyText(p)); toast('投稿文（キャプション＋ハッシュタグ）をコピーしました'); }
      if (a === 'zip') exportPost(p, null, b);
      if (a === 'one') exportPost(p, (root.querySelector('.stage') || {})._idx || 0, b);
    });
    const st = root.querySelector('#pst'); if (st) st.onchange = () => { p.status = st.value; touch(); render(); };
  }
  async function exportPost(p, idx, btn) {
    if (!p.slides.length) { toast('画像がまだありません'); return; }
    if (dirty) { const ok = await save(); if (!ok) return; }
    const old = btn.textContent; btn.disabled = true; btn.textContent = '作っています…';
    if (API.mode === 'fb') { try { await clientExport(p, idx, btn); } catch (e) { toast('画像を作れませんでした: ' + e.message, 5000); } finally { btn.disabled = false; btn.textContent = old; } return; }
    try {
      const r = await fetch(`/api/export?id=${encodeURIComponent(p.id)}${idx != null ? '&i=' + idx : ''}`);
      if (!r.ok) throw new Error((await r.json()).error || r.status);
      const cd = r.headers.get('Content-Disposition') || ''; const m = cd.match(/filename\*=UTF-8''(.+)$/);
      const name = m ? decodeURIComponent(m[1]) : 'post';
      const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      toast('保存しました（ダウンロード フォルダ）: ' + name, 4000);
    } catch (e) { toast('画像を作れませんでした: ' + e.message, 5000); }
    finally { btn.disabled = false; btn.textContent = old; }
  }

  // 携帯版：画像をこの端末の中で作る（1080×1350 PNG）
  const loadJS = src => new Promise((ok, ng) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ng(new Error('部品を読み込めません')); document.head.appendChild(s); });
  async function fontCSS(text) {
    const chars = [...new Set(text + '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.|・、。')].join('');
    const fams = ['Gilda+Display', 'Shippori+Mincho:wght@400;500', 'Zen+Kaku+Gothic+New:wght@400;500;700'];
    let out = '';
    for (const f of fams) {
      try {
        let css = await (await fetch(`https://fonts.googleapis.com/css2?family=${f}&text=${encodeURIComponent(chars)}&display=block`)).text();
        for (const m of [...css.matchAll(/url\((https:[^)]+)\)/g)]) {
          const b = await (await fetch(m[1])).blob();
          const d = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
          css = css.split(m[1]).join(d);
        }
        out += css;
      } catch (e) { }
    }
    return out;
  }
  async function clientExport(p, idx, btn) {
    await loadJS('https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js');
    const list = idx != null ? [idx] : p.slides.map((_, i) => i);
    const holder = document.createElement('div'); holder.style.cssText = 'position:fixed;left:-30000px;top:0;width:1080px;overflow:hidden';
    document.body.appendChild(holder);
    const base = `${p.no || ''}_${p.title || ''}`.replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 40);
    const files = [];
    try {
      holder.innerHTML = list.map(i => slideHTML(p.slides[i])).join('');
      const css = await fontCSS(holder.textContent);
      await Promise.all([...holder.querySelectorAll('img')].map(im => im.decode().catch(() => { })));
      const nodes = [...holder.children];
      for (let k = 0; k < nodes.length; k++) {
        btn.textContent = `作っています ${k + 1}/${nodes.length}`;
        const blob = await htmlToImage.toBlob(nodes[k], { width: 1080, height: 1350, pixelRatio: 1, fontEmbedCSS: css });
        files.push(new File([blob], `${base}_${String(list[k] + 1).padStart(2, '0')}.png`, { type: 'image/png' }));
      }
    } finally { holder.remove(); }
    if (/Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files })) {
      try { await navigator.share({ files }); toast('共有の画面を開きました。「画像を保存」で写真に入ります', 4000); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    for (const f of files) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); await new Promise(r => setTimeout(r, 300)); }
    toast(`${files.length}枚を保存しました`, 4000);
  }

  // インスタで開いたときの投稿
  function postView(el, p, opt = {}) {
    const pr = B.settings.profile || {};
    let idx = opt.idx || 0, open = false;
    const full = copyText(p);
    const cut = (() => { const lines = full.split('\n'); let s = lines.slice(0, 2).join('\n'); if (s.length > 80) s = s.slice(0, 80); return s.length < full.length ? s : null; })();
    const capHTML = t => esc(t).replace(/(#[^\s#]+)/g, '<span class="tg">$1</span>');
    el.innerHTML = `<div class="igpost"><div class="ph"><div class="mini" style="${pr.avatar ? `background-image:url('${esc(IMG(pr.avatar))}')` : ''}"></div><div>${esc(B.settings.account)}${p.ai ? '<div style="font-size:11px;font-weight:400;color:#737373">AI情報</div>' : ''}</div><span class="more">…</span></div>
      <div class="stage">${p.format === 'reel' ? '<span class="reelmark">リールの場面</span>' : ''}<button class="nav2 p">‹</button><button class="nav2 n">›</button><span class="cnt"></span></div>
      <div class="dots2"></div>
      <div class="acts"><svg viewBox="0 0 24 24"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.7-8 11-8 11z" fill="none" stroke="#000" stroke-width="1.8"/></svg><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1114 5.3L20 21l-4-1.2A8 8 0 014 12z" fill="none" stroke="#000" stroke-width="1.8"/></svg><svg viewBox="0 0 24 24"><path d="M3 4l18 8-18 8 3-8z" fill="none" stroke="#000" stroke-width="1.8"/></svg><svg class="sv" viewBox="0 0 24 24"><path d="M6 3h12v18l-6-5-6 5z" fill="none" stroke="#000" stroke-width="1.8"/></svg></div>
      <div class="capt"></div><div class="pdate">${p.date ? md(p.date) : ''}</div></div>`;
    const stage = el.querySelector('.stage');
    const draw = () => {
      stage._idx = idx;
      stage.querySelectorAll('.sl').forEach(x => x.remove());
      const d = document.createElement('div'); d.className = 'sl'; d.innerHTML = slideHTML(p.slides[idx] || { t: 'todo', text: '画像がまだありません' }); stage.appendChild(d);
      const w = stage.getBoundingClientRect().width || 420; d.style.transform = `scale(${w / 1080})`;
      const n = Math.max(1, p.slides.length);
      stage.querySelector('.cnt').textContent = `${idx + 1}/${n}`;
      stage.querySelectorAll('.nav2').forEach(b => b.style.display = n > 1 ? 'block' : 'none');
      el.querySelector('.dots2').innerHTML = n > 1 ? p.slides.map((_, k) => `<i class="${k === idx ? 'on' : ''}"></i>`).join('') : '';
      const c = el.querySelector('.capt');
      c.innerHTML = full ? `<b>${esc(B.settings.account)}</b> ` + (open || !cut ? capHTML(full) : capHTML(cut) + '<span class="more">… 続きを読む</span>') : '<span style="color:#aaa">キャプションはまだありません</span>';
      const mo = c.querySelector('.more'); if (mo) mo.onclick = () => { open = true; draw(); };
      if (opt.onSlide) opt.onSlide(idx);
    };
    stage.querySelector('.p').onclick = () => { idx = (idx - 1 + p.slides.length) % p.slides.length; draw(); };
    stage.querySelector('.n').onclick = () => { idx = (idx + 1) % p.slides.length; draw(); };
    requestAnimationFrame(draw);
    return { go: i => { idx = Math.max(0, Math.min(i, p.slides.length - 1)); draw(); }, cur: () => idx };
  }

  // ---------- ネタ帳 ----------
  let fSeries = '', fText = '';
  function renderStock(m) {
    const L = live().filter(p => (!fSeries || p.series === fSeries) && (!fText || (p.title + p.caption + p.no + p.notes).includes(fText)));
    m.innerHTML = `<div class="filters"><select id="fs" style="width:220px"><option value="">すべてのシリーズ</option>${Object.entries(SERIES).filter(([k]) => k !== 'old').map(([k, v]) => `<option value="${k}" ${fSeries === k ? 'selected' : ''}>${v.name}</option>`).join('')}</select>
      <input id="ft" placeholder="ことばで探す" value="${esc(fText)}" style="width:220px"><button class="pri" id="snew">＋ 新しいネタ</button>
      <span class="muted">カードをドラッグして、状態を変えられます。カードを押すと編集します。</span></div>
      <div class="kan">${STATUS.map(([k, n]) => { const ps = L.filter(p => p.status === k).sort((a, b) => String(a.date || '9').localeCompare(String(b.date || '9'))); return `<div class="col"><h3>${n}<span>${ps.length}</span></h3><div class="list" data-st="${k}">${ps.map(cardHTML).join('')}</div></div>`; }).join('')}</div>`;
    $('#fs').onchange = e => { fSeries = e.target.value; render(); };
    $('#ft').oninput = e => { fText = e.target.value; clearTimeout(m._t); m._t = setTimeout(() => { render(); const i = $('#ft'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 300); };
    $('#snew').onclick = () => newPost();
    $$('.list', m).forEach(l => {
      l.onclick = e => { const c = e.target.closest('.kc'); if (c) openEditor(c.dataset.id); };
      if (window.Sortable) Sortable.create(l, { group: 'k', animation: 150, delay: 250, delayOnTouchOnly: true, onAdd: ev => { const p = byId(ev.item.dataset.id); p.status = ev.to.dataset.st; touch(); render(); toast(`「${SL[p.status]}」にしました`); } });
    });
  }
  function cardHTML(p) {
    const ck = Object.values(p.checks || {}).filter(Boolean).length;
    return `<div class="kc" data-id="${p.id}"><div class="th">${thumb(p)}</div><div><div class="no">${esc(p.no)}</div><div class="tt">${esc(p.title)}</div>
      <div class="meta">${md(p.date)}・${FORMAT[p.format] || ''}<span class="ck ${ck === 10 ? 'full' : ''}">確認 ${ck}/10</span></div></div></div>`;
  }
  function newPost() {
    const maxO = Math.max(0, ...live().map(p => p.order));
    const p = { id: uid(), title: '新しいネタ', series: 'qa', no: '', format: 'carousel', status: 'idea', date: '', pinned: false, ai: false, order: maxO + 1, caption: '', tags: '', notes: '', checks: {}, slides: [{ t: 'cover', style: 'full', photo: '', no: '', nm: '浜松の家づくり', title: '題名', lead: '', navy: true }] };
    B.posts.push(p); touch(); openEditor(p.id);
  }

  // ---------- 編集 ----------
  function openEditor(id) {
    const p = byId(id); if (!p) return; curEdit = id;
    const mb = $('#mbox'); $('#modal').classList.add('on');
    let pv = null, curSlide = 0;
    const field = (lab, key, type = 'text', obj = p, extra = '') => `<label class="f">${lab}</label>${type === 'area' ? `<textarea data-k="${key}" rows="${extra || 3}">${esc(obj[key] || '')}</textarea>` : `<input data-k="${key}" type="${type}" value="${esc(obj[key] || '')}">`}`;
    mb.innerHTML = `<div class="mhead"><span class="ttl2">${esc(p.no)} ${esc(p.title)}</span>
      <button data-a="cmp">パターン（${(p.variants || []).length + 1}）</button><button data-a="vadd">今の案を複製して別パターンに</button><button data-a="zip">画像をまとめて保存</button><button data-a="copy">投稿文をコピー</button><button class="ghost" id="etrash">ゴミ箱へ</button><button class="pri" id="eclose">閉じる</button></div>
      <div class="ed"><div id="eform">
        <div class="card"><div class="g3">
          <div style="grid-column:span 2">${field('題名（自分用）', 'title')}</div><div>${field('番号（Q.001 など）', 'no')}</div>
          <div><label class="f">シリーズ</label><select data-k="series">${Object.entries(SERIES).filter(([k]) => k !== 'old').map(([k, v]) => `<option value="${k}" ${p.series === k ? 'selected' : ''}>${v.name}</option>`).join('')}</select></div>
          <div><label class="f">形式</label><select data-k="format">${Object.entries(FORMAT).map(([k, v]) => `<option value="${k}" ${p.format === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
          <div><label class="f">状態</label><select data-k="status">${STATUS.map(([k, n]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
          <div>${field('予定日', 'date', 'date')}</div>
          <div><label class="f">固定（ピン）</label><label style="display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" data-k="pinned" style="width:auto" ${p.pinned ? 'checked' : ''}>プロフィールの上に固定</label></div>
          <div><label class="f">AI情報ラベル</label><label style="display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" data-k="ai" style="width:auto" ${p.ai ? 'checked' : ''}>本物そっくりのAI画像を使う</label></div>
        </div></div>
        <div class="card" style="margin-top:12px">
          <label class="f">キャプション（改行はそのまま投稿に出ます）</label><textarea data-k="caption" rows="12">${esc(p.caption)}</textarea><div class="cc" id="ccap"></div>
          ${field('ハッシュタグ（半角スペースで区切る。決まりは5個まで）', 'tags')}<div class="cc" id="ctag"></div>
          ${field('メモ（自分用。投稿には出ません）', 'notes', 'area', p, 3)}
          ${(p.reqs || []).length ? `<div class="reqs"><div class="lbl">見たときに頼んだ直し</div>${p.reqs.map(r => `<div class="rq ${r.done ? 'done' : ''}"><span>${esc(fmtAt(r.at))}・${esc(r.from || '')}</span>${esc(r.text)}${r.done ? `<br><small>Claude：${esc(r.claudeNote || '直しました')}</small>` : ''}</div>`).join('')}</div>` : ''}
          ${p.fromMemo && memoById(p.fromMemo) ? `<div class="frommemo">もとのメモ（${esc(fmtAt(memoById(p.fromMemo).at))}）: ${esc(memoById(p.fromMemo).text || '')} ${(memoById(p.fromMemo).files || []).map(fileThumb).join('')}</div>` : ''}
        </div>
        <div class="card" style="margin-top:12px"><div style="display:flex;align-items:center;gap:8px"><h2 class="sec" style="flex:1;margin:0;border:none;padding:0">画像（${p.slides.length}枚）</h2>
          <select id="addt" style="width:150px">${Object.entries(STYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><button class="sm" id="adds">＋ 1枚足す</button></div>
          <div class="muted" style="margin:6px 0">文の中の **ことば** は太字（紺）になります。行を分けると改行になります。箇条書きは1行に1つ。</div>
          <div class="slides" id="slist"></div></div>
        <div class="card checks" style="margin-top:12px"><h2 class="sec">投稿前の10項目</h2>${CHECKS.map((c, i) => `<label><input type="checkbox" data-ck="${i}" ${p.checks[i] ? 'checked' : ''}>${i + 1}. ${esc(c)}</label>`).join('')}</div>
      </div>
      <div><div class="prev"><div id="epv"></div><div class="capprev-note">右の見え方は入力と同時に変わります。保存は自動です。</div></div></div></div>`;

    const counts = () => { const cl = (p.caption || '').length, tg = tagCount(p.tags); $('#ccap').textContent = `${cl} / 2,200 字`; $('#ccap').className = 'cc ' + (cl > 2200 ? 'over' : ''); $('#ctag').textContent = `${tg} 個（上限30、決まりは5個まで）`; $('#ctag').className = 'cc ' + (tg > 5 ? 'over' : ''); };
    const refresh = () => { pv = postView($('#epv'), p, { idx: curSlide }); counts(); $('.ttl2', mb).textContent = `${p.no} ${p.title}`; };
    let rt = null; const soon = () => { clearTimeout(rt); rt = setTimeout(refresh, 180); };

    $('#eform').addEventListener('input', e => {
      const k = e.target.dataset.k; if (k) { p[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; touch(); soon(); }
      const ck = e.target.dataset.ck; if (ck != null) { p.checks[ck] = e.target.checked; touch(); }
    });
    $('#eform').addEventListener('change', e => { if (e.target.dataset.k === 'status' || e.target.dataset.k === 'pinned') touch(); });
    $('#eclose').onclick = () => { $('#modal').classList.remove('on'); curEdit = null; render(); };
    $('#etrash').onclick = () => { if (!confirm('この投稿をゴミ箱に入れますか？（設定の画面から戻せます）')) return; p.status = 'trash'; touch(); $('#modal').classList.remove('on'); curEdit = null; render(); };
    bindPostActions(mb.querySelector('.mhead'), p);
    $('#adds').onclick = () => { const t = $('#addt').value; p.slides.push(defaultSlide(t, p)); touch(); drawSlides(p.slides.length - 1); refresh(); };
    function drawSlides(openI) {
      const L = $('#slist');
      L.innerHTML = p.slides.map((s, i) => `<div class="sc ${i === openI ? 'open' : ''}" data-i="${i}"><div class="sh"><span class="n">${String(i + 1).padStart(2, '0')}</span><div class="th"><div class="sl" data-fit="w">${slideHTML(s)}</div></div><span class="ty">${STYPES[s.t] || s.t}${s.title ? '：' + esc(String(s.title).replace(/\n/g, ' ').slice(0, 24)) : ''}</span>
        <button class="sm ghost" data-m="up">↑</button><button class="sm ghost" data-m="down">↓</button><button class="sm ghost" data-m="dup">複製</button><button class="sm ghost" data-m="del">×</button></div><div class="sb">${slideForm(s)}</div></div>`).join('');
      requestAnimationFrame(() => fitAll(L));
      $$('.sc', L).forEach(sc => {
        const i = +sc.dataset.i, s = p.slides[i];
        sc.querySelector('.sh').onclick = e => {
          const mv = e.target.dataset.m;
          if (mv === 'up' && i > 0) { [p.slides[i - 1], p.slides[i]] = [p.slides[i], p.slides[i - 1]]; touch(); drawSlides(i - 1); refresh(); return; }
          if (mv === 'down' && i < p.slides.length - 1) { [p.slides[i + 1], p.slides[i]] = [p.slides[i], p.slides[i + 1]]; touch(); drawSlides(i + 1); refresh(); return; }
          if (mv === 'dup') { p.slides.splice(i + 1, 0, JSON.parse(JSON.stringify(s))); touch(); drawSlides(i + 1); refresh(); return; }
          if (mv === 'del') { if (confirm(`${i + 1}枚目を外しますか？`)) { p.slides.splice(i, 1); touch(); drawSlides(-1); curSlide = 0; refresh(); } return; }
          if (mv) return;
          const was = sc.classList.contains('open'); $$('.sc', L).forEach(x => x.classList.remove('open')); if (!was) sc.classList.add('open');
          curSlide = i; if (pv) pv.go(i);
        };
        sc.querySelector('.sb').addEventListener('input', e => {
          const k = e.target.dataset.s; if (!k) return;
          let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
          if (k === 'items' || k === 'steps') v = v.split('\n').filter(x => x.trim() !== '');
          if (k === 'on') v = v === '' ? -1 : (+v - 1);
          s[k] = v; touch(); curSlide = i;
          const th = sc.querySelector('.th .sl'); th.innerHTML = slideHTML(s);
          if (k === 'style' || k === 't') { drawSlides(i); }
          soon();
        });
        sc.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => pickPhoto(path => { s.photo = path; touch(); drawSlides(i); refresh(); }));
      });
    }
    drawSlides(-1); refresh();
  }
  function defaultSlide(t, p) {
    const nm = (SERIES[p.series] || {}).name || '';
    return ({
      cover: { t, style: 'full', photo: '', no: p.no, nm: nm.replace(/（.*）/, ''), title: p.title, lead: '', navy: true },
      photo: { t, photo: '', k: '01', title: '見出し', items: ['ひとこと'] },
      text: { t, k: '01', title: '見出し', items: ['ひとこと'], box: '', bg: 'white' },
      answer: { t, label: 'ANSWER', text: '答え', sub: '' },
      flow: { t, k: '→', title: '順番', steps: ['01|ひとつめ', '02|ふたつめ', '03|みっつめ'], on: -1, arrows: true, bg: 'pale' },
      lands: { t, k: '01', title: '見出し', box: '' },
      end: { t, photo: '' },
      image: { t, photo: '' }
    })[t];
  }
  function slideForm(s) {
    const inp = (lab, k, type = 'text') => `<label class="f">${lab}</label><input data-s="${k}" type="${type}" value="${esc(s[k] == null ? '' : s[k])}">`;
    const area = (lab, k, rows = 3, val) => `<label class="f">${lab}</label><textarea data-s="${k}" rows="${rows}">${esc(val != null ? val : (s[k] || ''))}</textarea>`;
    const photo = (lab = '写真') => `<label class="f">${lab}</label><div class="ph-pick"><div class="pv" style="${s.photo ? `background-image:url('${esc(IMG(s.photo))}')` : ''}"></div><button class="sm" data-pick="1">写真を選ぶ・足す</button><span class="muted">${esc(s.photo || 'なし')}</span></div>`;
    const bg = () => `<label class="f">背景</label><select data-s="bg"><option value="white" ${s.bg !== 'pale' ? 'selected' : ''}>白</option><option value="pale" ${s.bg === 'pale' ? 'selected' : ''}>薄いグレー（上に紺の線）</option></select>`;
    switch (s.t) {
      case 'cover': return `<label class="f">表紙の形</label><select data-s="style"><option value="full" ${s.style === 'full' ? 'selected' : ''}>写真いっぱい（Q&A向け）</option><option value="split" ${s.style === 'split' ? 'selected' : ''}>上に写真・下に題名（平屋の順番向け）</option><option value="label" ${s.style === 'label' ? 'selected' : ''}>写真に短い一言（ここを見て向け）</option></select>
        ${photo()}<div class="g2"><div>${inp('番号', 'no')}</div><div>${inp('シリーズ名', 'nm')}</div></div>${area('題名', 'title', 3)}
        ${s.style === 'full' ? inp('小さな一言', 'lead') + `<label style="display:flex;gap:6px;align-items:center;margin-top:8px;font-size:12px"><input type="checkbox" data-s="navy" style="width:auto" ${s.navy ? 'checked' : ''}>下を紺に暗くする</label>` : ''}
        ${s.style === 'label' ? inp('右上の札（空なら出さない）', 'soon') : ''}`;
      case 'photo': return `${photo()}<div class="g2"><div>${inp('番号・英字（01 など）', 'k')}</div><div>${inp('左上の札（空なら出さない）', 'tag')}</div></div>${area('見出し', 'title', 2)}${area('箇条書き（1行に1つ）', 'items', 3, (s.items || []).join('\n'))}`;
      case 'text': return `${inp('番号・英字', 'k')}${area('見出し', 'title', 2)}${area('箇条書き（1行に1つ）', 'items', 4, (s.items || []).join('\n'))}${area('下の箱（「小見出し｜本文」の形もできます。空なら出さない）', 'box', 2)}${bg()}`;
      case 'answer': return `${inp('帯の英字', 'label')}${area('答え', 'text', 3)}${inp('下の一言', 'sub')}`;
      case 'flow': return `${inp('番号・英字', 'k')}${area('見出し', 'title', 2)}${area('段（1行に1つ。「番号|文」の形）', 'steps', 4, (s.steps || []).join('\n'))}<div class="g2"><div>${inp('金色で強調する段（1から。空なら無し）', 'on')}</div><div><label class="f">矢印</label><label style="display:flex;gap:6px;align-items:center;margin-top:8px;font-size:12px"><input type="checkbox" data-s="arrows" style="width:auto" ${s.arrows ? 'checked' : ''}>段の間に ↓ を出す</label></div></div>${bg()}`;
      case 'lands': return `${inp('番号・英字', 'k')}${area('見出し', 'title', 2)}${area('下の箱', 'box', 2)}`;
      case 'end': return `${photo('背景の写真（暗くして使います）')}${area('大きい文（空なら決まりの文）', 'm1', 2)}${area('小さい文（空なら決まりの文）', 'm2', 2)}`;
      case 'image': return `${photo('画像（Canva などで作った完成品）')}<div class="muted" style="margin-top:6px">1080×1350（4:5）の画像を選んでください。そのまま1枚として出ます。</div>`;
      default: return '';
    }
  }
  async function pickPhoto(cb) {
    const j = { photos: await API.photos() };
    const ov = document.createElement('div'); ov.className = 'modal on'; ov.style.zIndex = 60;
    ov.innerHTML = `<div class="mbox" style="max-width:900px"><div class="mhead"><span class="ttl2">写真を選ぶ</span><label class="sm" style="border:1px solid #cfd4db;padding:4px 10px;cursor:pointer;background:#fff">写真を足す<input type="file" accept="image/*" style="display:none" id="pup"></label><button id="pcl">閉じる</button></div>
      <div style="padding:14px"><div class="muted">使える写真は、モデルハウスと、ホームページの施工事例に載っている家だけです（別の画角は可）。人・表札・車のナンバーが写った写真は使いません。</div>
      <div class="pgrid">${j.photos.map(p => `<div data-p="${esc(p)}" title="${esc(p)}" style="background-image:url('${esc(IMG(p))}')"></div>`).join('')}</div></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#pcl').onclick = close;
    ov.querySelector('.pgrid').onclick = e => { const d = e.target.closest('[data-p]'); if (d) { cb(d.dataset.p); close(); } };
    ov.querySelector('#pup').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      toast('写真を足しています…');
      const path = await API.uploadPhoto(f.name, f); cb(path); close(); toast('写真を足しました');
    };
  }

  // ---------- 見る（流し見して、完成・要改善・取り止めを選ぶ） ----------
  let swQ = null, swI = 0, swUndo = [];
  const pendingReqs = p => (p.reqs || []).filter(r => !r.done);
  const fixedNew = p => p.fixedAt && (!p.judge || p.fixedAt > p.judge.at);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function swBuild() {
    const c = live().filter(p => (p.status === 'editing' || p.status === 'ready') && !pendingReqs(p).length);
    const g1 = shuffle(c.filter(fixedNew)), g2 = shuffle(c.filter(p => !fixedNew(p) && !p.judge)), g3 = shuffle(c.filter(p => !fixedNew(p) && p.judge));
    swQ = g1.concat(g2, g3).map(p => p.id); swI = 0;
  }
  const todayKey = () => ds(today());
  function renderSwipe(m) {
    if (!swQ) swBuild();
    while (swI < swQ.length && !(byId(swQ[swI]) && ['editing', 'ready'].includes(byId(swQ[swI]).status))) swI++;
    const seen = ((B.settings.seen || {})[todayKey()]) || 0;
    const waiting = live().filter(p => pendingReqs(p).length).length;
    const p = byId(swQ[swI]);
    const top = `<div class="swtop"><span>今日 <b>${seen}</b> 件 見ました</span><span>のこり ${Math.max(0, swQ.length - swI)}</span><span class="muted">直し待ち ${waiting}</span><button class="sm ghost" id="swundo" ${swUndo.length ? '' : 'disabled'}>1つ戻す</button></div>`;
    if (!p) {
      m.innerHTML = `<div class="swp">${top}<div class="swdone"><div class="t">ぜんぶ見ました</div><div class="muted">直してほしいことは、Claude が次に動くときに直します。直した投稿は、またここに出ます。</div><button class="pri" id="swagain">もう一度、最初から</button></div></div>`;
      $('#swagain').onclick = () => { swBuild(); render(); };
      $('#swundo').onclick = swUndoFn;
      return;
    }
    const ser = (SERIES[p.series] || {}).name || '';
    const badges = [`<span class="bdg2">${esc(ser)}</span>`, `<span class="bdg2 st-${p.status}">${SL[p.status]}</span>`]
      .concat(fixedNew(p) ? ['<span class="bdg2 fx">Claude が直しました</span>'] : [])
      .concat((p.variants || []).length ? [`<span class="bdg2">${(p.variants || []).length + 1}案</span>`] : []).join('');
    const lastFix = (p.reqs || []).filter(r => r.done).slice(-1)[0];
    m.innerHTML = `<div class="swp">${top}
      <div class="swcard" id="swcard"><div class="swstamp" id="swstamp"></div>
        <div class="swbadges">${badges}<span class="swno">${esc(p.no)} ・ ${md(p.date)}</span></div>
        ${lastFix && fixedNew(p) ? `<div class="swfix">前に頼んだこと：${esc(lastFix.text)}<br>Claude：${esc(lastFix.claudeNote || '直しました')}</div>` : ''}
        <div id="swpv"></div></div>
      <textarea id="swnote" rows="2" placeholder="直したいこと（例：2枚目をもっと短く、表紙の写真を外観に）"></textarea>
      <div class="swbtns"><button class="b-drop" data-v="drop"><span>×</span>取り止め</button><button class="b-fix" data-v="fix"><span>✎</span>要改善</button><button class="b-ok" data-v="ok"><span>✓</span>完成</button></div>
      <div class="swhint">右へ払う＝完成、左へ払う＝要改善。画像の左右を押すとめくれます。<a id="swedit">自分で直す</a></div></div>`;
    const pv = postView($('#swpv'), p);
    // 画像の左右を押してめくる
    const stage = $('#swpv .stage');
    stage.addEventListener('click', e => { if (e.target.closest('button') || stage._moved) return; const r = stage.getBoundingClientRect(); const i = stage._idx || 0; pv.go(e.clientX - r.left < r.width / 2 ? i - 1 : i + 1); });
    $('#swundo').onclick = swUndoFn;
    $('#swedit').onclick = () => openEditor(p.id);
    $$('.swbtns button', m).forEach(b => b.onclick = () => swJudge(p, b.dataset.v));
    // 払う
    const card = $('#swcard'); let x0 = null, y0 = 0, dx = 0;
    card.addEventListener('pointerdown', e => { if (e.target.closest('button,textarea,a,.capt')) return; x0 = e.clientX; y0 = e.clientY; dx = 0; stage._moved = false; card.style.transition = 'none'; });
    card.addEventListener('pointermove', e => {
      if (x0 == null) return; dx = e.clientX - x0; if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - y0)) return;
      stage._moved = true; card.style.transform = `translateX(${dx}px) rotate(${dx / 25}deg)`;
      const st = $('#swstamp'); st.className = 'swstamp on ' + (dx > 0 ? 'ok' : 'fix'); st.textContent = dx > 0 ? '完成' : '要改善'; st.style.opacity = Math.min(1, Math.abs(dx) / 120);
    });
    const end = () => {
      if (x0 == null) return; x0 = null; card.style.transition = '';
      if (dx > 110) swJudge(p, 'ok'); else if (dx < -110) swJudge(p, 'fix');
      else { card.style.transform = ''; $('#swstamp').style.opacity = 0; }
      setTimeout(() => stage._moved = false, 50);
    };
    card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end); card.addEventListener('pointerleave', end);
  }
  function swJudge(p, v) {
    const note = ($('#swnote').value || '').trim();
    if (v === 'fix' && !note) {
      const c = $('#swcard'); c.style.transform = ''; $('#swstamp').style.opacity = 0;
      const t = $('#swnote'); t.classList.add('need'); t.focus(); setTimeout(() => t.classList.remove('need'), 900);
      toast('どこを直したいか、一言書いてください（音声入力でも）'); return;
    }
    swUndo.push({ id: p.id, status: p.status, judge: p.judge ? Object.assign({}, p.judge) : null, reqs: (p.reqs || []).length, i: swI, drop: p.dropReason });
    if (swUndo.length > 20) swUndo.shift();
    const at = new Date().toISOString();
    p.judge = { v, at };
    if (note && v !== 'drop') { p.reqs = p.reqs || []; p.reqs.push({ at, text: note, done: false, from: v === 'ok' ? '完成（少し直す）' : '要改善' }); }
    if (v === 'ok') p.status = 'ready';
    if (v === 'fix') p.status = 'editing';
    if (v === 'drop') { p.status = 'trash'; if (note) p.dropReason = note; }
    B.settings.seen = B.settings.seen || {}; B.settings.seen[todayKey()] = (B.settings.seen[todayKey()] || 0) + 1;
    touch();
    const c = $('#swcard'), st = $('#swstamp');
    st.className = 'swstamp on ' + v; st.textContent = { ok: '完成', fix: '要改善', drop: '取り止め' }[v]; st.style.opacity = 1;
    c.style.transition = 'transform .35s ease, opacity .35s ease';
    c.style.transform = v === 'ok' ? 'translateX(120%) rotate(12deg)' : v === 'fix' ? 'translateX(-120%) rotate(-12deg)' : 'translateY(60%) scale(.8)';
    c.style.opacity = 0;
    setTimeout(() => { swI++; render(); window.scrollTo(0, 0); }, 330);
  }
  function swUndoFn() {
    const u = swUndo.pop(); if (!u) return;
    const p = byId(u.id); if (!p) return;
    p.status = u.status; p.judge = u.judge; p.reqs = (p.reqs || []).slice(0, u.reqs); p.dropReason = u.drop;
    const k = todayKey(); if (B.settings.seen && B.settings.seen[k]) B.settings.seen[k]--;
    swI = u.i; touch(); render(); toast('1つ戻しました');
  }

  // ---------- パターンの見比べ ----------
  function openCompare(p) {
    p.variants = p.variants || [];
    const ov = document.createElement('div'); ov.className = 'modal on'; ov.style.zIndex = 60;
    const cols = [{ label: p.adoptedLabel || 'A案（採用中）', note: '今グリッドに出ている案', caption: p.caption, tags: p.tags, slides: p.slides, main: true }].concat(p.variants.map((v, i) => Object.assign({ vi: i }, v)));
    ov.innerHTML = `<div class="mbox" style="max-width:${Math.min(1500, 380 * cols.length + 80)}px"><div class="mhead"><span class="ttl2">パターンを見比べる：${esc(p.no)} ${esc(p.title)}</span><button id="cvadd">今の案を複製して足す</button><button class="pri" id="ccl">閉じる</button></div>
      <div class="cmp">${cols.map((c, k) => `<div class="cmpc ${c.main ? 'main' : ''}"><div class="cl">${esc(c.main ? (p.adoptedLabel ? p.adoptedLabel + '（採用中）' : 'A案（採用中）') : c.label || '別案')}</div><div class="cn">${esc(c.note || '')}</div><div class="cpv" data-k="${k}"></div>
        <div class="muted" style="margin:6px 0">${c.slides.length}枚・キャプション ${String(c.caption || '').length}字・タグ ${tagCount(c.tags)}個</div>
        ${c.main ? '<div class="adopted">グリッドにはこの案が出ています</div>' : `<button class="pri sm" data-adopt="${c.vi}">この案を採用する</button> <button class="sm ghost" data-vdel="${c.vi}">この案を外す</button>`}</div>`).join('')}</div>
      <div class="muted" style="padding:0 16px 16px">採用すると、今の案は別案として残ります（いつでも戻せます）。別案の中身を直したいときは、採用してから編集してください。</div></div>`;
    document.body.appendChild(ov);
    cols.forEach((c, k) => postView(ov.querySelector(`.cpv[data-k="${k}"]`), Object.assign({}, p, { caption: c.caption, tags: c.tags, slides: c.slides, format: c.format || p.format })));
    const close = () => { ov.remove(); if (curEdit) openEditor(curEdit); else render(); };
    ov.querySelector('#ccl').onclick = close;
    ov.querySelector('#cvadd').onclick = () => { p.variants.push({ label: String.fromCharCode(66 + p.variants.length) + '案', note: '今の案を複製', caption: p.caption, tags: p.tags, slides: JSON.parse(JSON.stringify(p.slides)) }); touch(); ov.remove(); openCompare(p); };
    ov.querySelectorAll('[data-adopt]').forEach(b => b.onclick = () => {
      const i = +b.dataset.adopt, v = p.variants[i];
      const old = { label: p.adoptedLabel || 'A案', note: '前に採用していた案', caption: p.caption, tags: p.tags, slides: p.slides, format: p.format };
      p.caption = v.caption; p.tags = v.tags; p.slides = v.slides; p.adoptedLabel = v.label; if (v.format) p.format = v.format;
      p.variants.splice(i, 1, old); touch(); toast(`「${v.label}」を採用しました`); ov.remove(); openCompare(p);
    });
    ov.querySelectorAll('[data-vdel]').forEach(b => b.onclick = () => { if (!confirm('この案を外しますか？')) return; p.variants.splice(+b.dataset.vdel, 1); touch(); ov.remove(); openCompare(p); });
  }

  // ---------- メモ（思いついたネタ） ----------
  const memoById = id => (B.memos || []).find(m => m.id === id);
  const fmtAt = s => { const d = new Date(s); return isNaN(d) ? '' : `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const fileThumb = f => f.type === 'video'
    ? (API.mode === 'fb' ? `<button class="mf vbtn" data-video="${esc(f.path)}">▶ 動画<br><small>${esc(f.name || '')}</small></button>` : `<video class="mf" src="${esc(f.local || f.path)}" controls preload="metadata"></video>`)
    : /\.heic$/i.test(f.path) ? `<a class="mf heic" href="${esc(f.path)}" target="_blank">HEIC画像<br>${esc(f.name || '')}</a>` : `<img class="mf" src="${esc(IMG(f.path))}" loading="lazy" data-big="${esc(f.path)}">`;
  const MSL = { new: '新しい', used: 'ネタにした', skip: '見送り' };
  function memoForm(box, onDone) {
    let files = [];
    box.innerHTML = `<textarea id="mtx" rows="3" placeholder="思いついたことを、一言でも（例：接客で「平屋は寒い？」と聞かれた。床の写真が使えそう）"></textarea>
      <div class="drop" id="mdrop">画像・動画をここに落とす、または <label class="lk">選ぶ<input type="file" id="mfile" multiple accept="image/*,video/*" style="display:none"></label>（何個でも）</div>
      <div class="mfl" id="mfl"></div>
      <div class="row" style="align-items:center"><button class="pri" id="msave">メモを残す</button><span class="muted">Ctrl＋Enter でも残せます。お客様のお名前・顔・表札・車のナンバーが写るものは入れないでください。</span></div>`;
    const fl = box.querySelector('#mfl');
    const draw = () => fl.innerHTML = files.map((f, i) => `<span class="fchip">${f.type.startsWith('video') ? '動画' : '画像'}：${esc(f.name)}（${(f.size / 1048576).toFixed(1)}MB）<b data-i="${i}">×</b></span>`).join('');
    const add = list => { files = files.concat([...list].filter(f => /^(image|video)\//.test(f.type) || /\.(heic|mov|mp4)$/i.test(f.name))); draw(); };
    fl.onclick = e => { if (e.target.dataset.i) { files.splice(+e.target.dataset.i, 1); draw(); } };
    box.querySelector('#mfile').onchange = e => add(e.target.files);
    const dz = box.querySelector('#mdrop');
    dz.ondragover = e => { e.preventDefault(); dz.classList.add('on'); }; dz.ondragleave = () => dz.classList.remove('on');
    dz.ondrop = e => { e.preventDefault(); dz.classList.remove('on'); add(e.dataTransfer.files); };
    const tx = box.querySelector('#mtx');
    tx.addEventListener('paste', e => { const it = [...(e.clipboardData || {}).files || []]; if (it.length) add(it); });
    const go = async () => {
      const text = tx.value.trim(); if (!text && !files.length) { toast('文か、画像・動画を入れてください'); return; }
      const btn = box.querySelector('#msave'); btn.disabled = true;
      const out = [];
      try {
        for (let i = 0; i < files.length; i++) {
          const f = files[i]; btn.textContent = `送っています ${i + 1}/${files.length}…`;
          out.push(await API.memoFile(f, (a, n) => btn.textContent = `動画を送っています ${Math.round(a / n * 100)}%`));
        }
      } catch (e) { toast('ファイルを置けませんでした: ' + e.message, 5000); btn.disabled = false; btn.textContent = 'メモを残す'; return; }
      B.memos.push({ id: 'm' + Date.now().toString(36), at: new Date().toISOString(), text, files: out, status: 'new' });
      touch(); toast('メモを残しました。Claude が次に見たときに、投稿のネタにします'); files = []; tx.value = ''; draw();
      btn.disabled = false; btn.textContent = 'メモを残す'; onDone && onDone();
    };
    box.querySelector('#msave').onclick = go;
    tx.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) go(); };
    setTimeout(() => tx.focus(), 50);
  }
  let memoFilter = 'new';
  function renderMemo(m) {
    const all = B.memos.filter(x => x.status !== 'trash');
    const list = all.filter(x => memoFilter === 'all' || x.status === memoFilter).slice().reverse();
    m.innerHTML = `<div class="mwrap"><div class="card"><h2 class="sec">思いついたネタをメモ</h2><div id="mform"></div></div>
      <div class="card mhow"><h2 class="sec">このあとの流れ</h2><ol>
        <li>思いついたら、ここか右下の「＋ メモ」に一言・写真・動画を残す</li>
        <li>Claude が次に動くとき（「インスタのメモを見て」と頼まれたとき。定期実行を決めたらその時刻）に、新しいメモを読み、投稿のネタ（下書きつき）にしてグリッドに出す</li>
        <li>ネタにしたメモは「ネタにした」になり、どの投稿になったかが分かる</li></ol>
        <div class="muted">動画はそのままでは投稿にしません。Claude が中身を見られないので、どこを使うかを一言添えてください（例：「0:05〜0:12 の中庭の光」）。</div></div></div>
      <div class="filters" style="margin-top:14px"><div class="seg" id="mfil">${[['new', '新しい'], ['used', 'ネタにした'], ['skip', '見送り'], ['all', 'すべて']].map(([k, n]) => `<button data-k="${k}" class="${memoFilter === k ? 'on' : ''}">${n}（${k === 'all' ? all.length : all.filter(x => x.status === k).length}）</button>`).join('')}</div></div>
      <div class="mlist">${list.map(x => {
        const p = x.postId && byId(x.postId);
        return `<div class="mi ${x.status}" data-id="${x.id}"><div class="mh"><span class="mat">${esc(fmtAt(x.at))}</span><span class="mst ${x.status}">${MSL[x.status] || x.status}</span>${p ? `<a class="mlink" data-open="${p.id}">→ ${esc(p.no)} ${esc(p.title)}</a>` : ''}</div>
          <textarea class="mtext" rows="2">${esc(x.text || '')}</textarea>
          ${(x.files || []).length ? `<div class="mfs">${x.files.map(fileThumb).join('')}</div>` : ''}
          ${x.claudeNote ? `<div class="cnote">Claude：${esc(x.claudeNote)}</div>` : ''}
          <div class="row">${x.status === 'new' ? '<button class="sm" data-m="mk">自分でネタにする</button><button class="sm ghost" data-m="skip">見送り</button>' : '<button class="sm ghost" data-m="back">「新しい」に戻す</button>'}<button class="sm ghost" data-m="del">消す</button></div></div>`;
      }).join('') || '<div class="muted" style="padding:20px">ありません</div>'}</div>`;
    memoForm($('#mform'), () => render());
    $('#mfil').onclick = e => { const b = e.target.closest('button'); if (b) { memoFilter = b.dataset.k; render(); } };
    $$('.mi', m).forEach(el => {
      const x = memoById(el.dataset.id);
      el.querySelector('.mtext').oninput = e => { x.text = e.target.value; touch(); };
      const lk = el.querySelector('[data-open]'); if (lk) lk.onclick = () => openEditor(lk.dataset.open);
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
        const a = b.dataset.m;
        if (a === 'skip') x.status = 'skip';
        if (a === 'back') x.status = 'new';
        if (a === 'del') { if (!confirm('このメモを消しますか？（画像・動画のファイルは memo フォルダに残ります）')) return; x.status = 'trash'; }
        if (a === 'mk') {
          const img = (x.files || []).find(f => f.type === 'image' && !/\.heic$/i.test(f.path));
          const maxO = Math.max(0, ...live().map(q => q.order));
          const np = { id: uid(), title: (x.text || 'メモから').split('\n')[0].slice(0, 30), series: 'qa', no: '', format: 'carousel', status: 'idea', date: '', pinned: false, ai: false, order: maxO + 1, caption: '', tags: '', notes: 'もとのメモ: ' + (x.text || ''), checks: {}, fromMemo: x.id,
            slides: [{ t: 'cover', style: 'full', photo: img ? img.path : '', no: '', nm: '浜松の家づくり', title: (x.text || '').split('\n')[0].slice(0, 20), lead: '', navy: true }] };
          B.posts.push(np); x.status = 'used'; x.postId = np.id; touch(); openEditor(np.id); return;
        }
        touch(); render();
      });
    });
  }
  $('#qmemo').onclick = () => {
    const ov = document.createElement('div'); ov.className = 'modal on'; ov.style.zIndex = 70;
    ov.innerHTML = `<div class="mbox" style="max-width:640px"><div class="mhead"><span class="ttl2">思いついたネタをメモ</span><button class="pri" id="qcl">閉じる</button></div><div style="padding:16px" id="qf"></div></div>`;
    document.body.appendChild(ov);
    ov.querySelector('#qcl').onclick = () => ov.remove();
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    memoForm(ov.querySelector('#qf'), () => { ov.remove(); render(); });
  };

  // ---------- 予定と進み具合 ----------
  function renderPlan(m) {
    const col = o => {
      const ts = B.tasks.filter(t => t.owner === o); const done = ts.filter(t => t.status === 'done').length; const pct = ts.length ? Math.round(done / ts.length * 100) : 0;
      return `<div class="card"><h2 class="sec">${o === 'Claude' ? 'Claude の作業' : '藤田さんのやること'}</h2>
        <div class="progress"><div class="bar"><i style="width:${pct}%"></i></div><span class="muted">${done} / ${ts.length}（${pct}%）</span></div>
        ${ts.sort((a, b) => (a.status === 'done') - (b.status === 'done') || String(a.due).localeCompare(String(b.due))).map(t => `<div class="tk ${t.status === 'done' ? 'done' : ''}" data-id="${t.id}"><input type="checkbox" data-f="done" ${t.status === 'done' ? 'checked' : ''}><input type="text" data-f="title" value="${esc(t.title)}"><input type="date" data-f="due" value="${esc(t.due || '')}"><select data-f="status">${[['todo', '未着手'], ['doing', '進行中'], ['done', '済']].map(([k, n]) => `<option value="${k}" ${t.status === k ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="sm ghost" data-f="del">×</button></div>`).join('')}
        <button class="sm" data-add="${o}" style="margin-top:10px">＋ 足す</button></div>`;
    };
    m.innerHTML = `<div class="pgrid2">${col('Claude')}${col('藤田')}</div>
      <div class="pgrid2" style="margin-top:14px">
        <div class="card"><h2 class="sec">作業の記録</h2><div class="row"><input id="lgt" placeholder="やったこと（例：Q.003 の下書きを作った）"><button class="sm" id="lga">記録</button></div>
          <ul class="loglist">${B.log.slice().reverse().slice(0, 30).map(l => `<li><span>${md(l.date)}</span>${esc(l.text)}</li>`).join('')}</ul></div>
        <div class="card"><h2 class="sec">「インスタを見ました」の記録</h2><div class="muted">お客様のお名前は書かず、件数とひとことだけを残します。</div>
          <div class="row" style="margin-top:8px"><input id="mtt" placeholder="ひとこと（例：Q.001 を見て来場）"><button class="sm" id="mta">＋1</button></div>
          <ul class="loglist">${B.mita.slice().reverse().map((x, i) => `<li><span>${md(x.date)}</span>${esc(x.note || '')}</li>`).join('') || '<li><span></span>まだありません</li>'}</ul></div>
      </div>`;
    $$('.tk', m).forEach(r => {
      const t = B.tasks.find(x => x.id === r.dataset.id);
      r.oninput = e => { const f = e.target.dataset.f; if (f === 'title' || f === 'due') { t[f] = e.target.value; touch(); } };
      r.onchange = e => { const f = e.target.dataset.f; if (f === 'done') { t.status = e.target.checked ? 'done' : 'todo'; touch(); render(); } if (f === 'status') { t.status = e.target.value; touch(); render(); } };
      r.querySelector('[data-f=del]').onclick = () => { if (confirm('この行を外しますか？')) { B.tasks = B.tasks.filter(x => x !== t); touch(); render(); } };
    });
    $$('[data-add]', m).forEach(b => b.onclick = () => { B.tasks.push({ id: 't' + Date.now().toString(36), title: '', owner: b.dataset.add, due: '', status: 'todo' }); touch(); render(); });
    $('#lga').onclick = () => { const v = $('#lgt').value.trim(); if (!v) return; B.log.push({ date: ds(today()), text: v }); touch(); render(); };
    $('#mta').onclick = () => { B.mita.push({ date: ds(today()), note: $('#mtt').value.trim() }); touch(); render(); toast('1件記録しました'); };
  }

  // ---------- 設定 ----------
  function renderSet(m) {
    const s = B.settings, pr = s.profile;
    const trash = B.posts.filter(p => p.status === 'trash');
    m.innerHTML = `<div class="pgrid2"><div class="card"><h2 class="sec">プロフィール（グリッドの見え方）</h2>
      <label class="f">アカウント名</label><input data-p="account" value="${esc(s.account)}">
      <label class="f">名前</label><input data-pr="name" value="${esc(pr.name)}">
      <label class="f">自己紹介</label><textarea data-pr="bio" rows="4">${esc(pr.bio)}</textarea>
      <label class="f">リンク</label><input data-pr="link" value="${esc(pr.link)}">
      <div class="g2"><div><label class="f">フォロワー</label><input type="number" data-pr="followers" value="${pr.followers || 0}"></div><div><label class="f">フォロー中</label><input type="number" data-pr="following" value="${pr.following || 0}"></div></div>
      <label class="f">アイコンの写真</label><div class="ph-pick"><div class="pv" style="border-radius:50%;${pr.avatar ? `background-image:url('${esc(IMG(pr.avatar))}')` : ''}"></div><button class="sm" id="avp">写真を選ぶ・足す</button></div>
      </div><div class="card"><h2 class="sec">目標</h2>
      <div class="g2"><div><label class="f">週の目標（本）</label><input type="number" data-p="weeklyGoal" value="${s.weeklyGoal}"></div><div><label class="f">最低（本）</label><input type="number" data-p="minWeekly" value="${s.minWeekly}"></div></div>
      <label class="f">開始日（アカウントを伝え始める週）</label><input type="date" data-p="startDate" value="${esc(s.startDate)}">
      <div class="g3">${Object.keys(PILLAR).map(k => `<div><label class="f">${PILLAR[k]}（%）</label><input type="number" data-pt="${k}" value="${s.pillarTarget[k]}"></div>`).join('')}</div>
      <label class="f">会社の確認の期限</label><input type="date" data-p="companyCheckDue" value="${esc(s.companyCheckDue)}">
      <label style="display:flex;gap:6px;align-items:center;margin-top:10px"><input type="checkbox" id="ccd" style="width:auto" ${s.companyCheckDone ? 'checked' : ''}>会社の確認が済んだ</label>
      <h2 class="sec" style="margin-top:20px">ゴミ箱（${trash.length}）</h2>${trash.map(p => `<div class="row" style="align-items:center;padding:4px 0"><span style="flex:1">${esc(p.no)} ${esc(p.title)}</span><button class="sm" data-rs="${p.id}">ネタ帳に戻す</button></div>`).join('') || '<div class="muted">空です</div>'}
      <h2 class="sec" style="margin-top:20px">携帯版（Firebase）</h2><div id="syncbox" class="syncbox"></div>
      ${API.mode === 'local' ? '<h2 class="sec" style="margin-top:20px">データ</h2><div class="muted">データは data/board.json です。保存のたびに直前の版を data/backup/ に残します（10個を順に上書き）。</div>' : ''}
      </div></div>`;
    m.oninput = e => {
      const t = e.target;
      if (t.dataset.p) { s[t.dataset.p] = t.type === 'number' ? +t.value : t.value; touch(); }
      if (t.dataset.pr) { pr[t.dataset.pr] = t.type === 'number' ? +t.value : t.value; touch(); }
      if (t.dataset.pt) { s.pillarTarget[t.dataset.pt] = +t.value; touch(); }
    };
    drawSync();
    $('#ccd').onchange = e => { s.companyCheckDone = e.target.checked; touch(); renderBanner(); };
    $('#avp').onclick = () => pickPhoto(p => { pr.avatar = p; touch(); render(); });
    $$('[data-rs]', m).forEach(b => b.onclick = () => { byId(b.dataset.rs).status = 'idea'; touch(); render(); });
  }

  function drawSync() {
    const box = $('#syncbox'); if (!box) return;
    if (API.mode === 'fb') { box.innerHTML = `<div class="muted">ログイン中：${esc(API.user)}。パソコンの手元のアプリや Claude の直しは、自動で届きます。</div><button class="sm" id="lgout">ログアウト</button>`; $('#lgout').onclick = () => API.logout(); return; }
    if (!window.FBSYNC) { box.innerHTML = '<div class="muted">携帯版の設定（firebase-config.js）がまだです。</div>'; return; }
    box.innerHTML = `<div class="muted">携帯版が正本です。パソコンで直す前に「取り込む」、直したら「送る」を押します（Claude も同じ）。</div>
      <div class="row" style="margin-top:8px"><button class="pri" id="syncPull">携帯版から取り込む</button><button id="syncPush">携帯版へ送る</button></div><div class="muted" id="syncMsg" style="margin-top:6px">${FBSYNC.user() ? 'ログイン中：' + esc(FBSYNC.user()) : '押すと Google のログインが出ます'}</div>`;
    const msg = t => $('#syncMsg').textContent = t;
    $('#syncPull').onclick = async () => {
      if (dirty && !confirm('この画面でまだ保存していない直しは消えます。取り込みますか？')) return;
      try { msg('取り込んでいます…'); const r = await FBSYNC.pull(msg); B = r.board; norm(); await save(true); render(); msg(`取り込みました（投稿 ${B.posts.length}件、メモ ${B.memos.length}件、画像 ${r.images}枚を手元に置きました）`); toast('携帯版から取り込みました'); }
      catch (e) { msg('取り込めませんでした：' + (e.code || e.message)); }
    };
    $('#syncPush').onclick = async () => {
      try { if (dirty) await save(); msg('送っています…'); const r = await FBSYNC.push(B, msg); await save(true); msg(`送りました（直した所 ${r.docs}件、画像 ${r.images}枚）`); toast('携帯版へ送りました'); }
      catch (e) { msg('送れませんでした：' + (e.code || e.message)); }
    };
  }
  window.addEventListener('fbsync', () => drawSync());

  // キーボード: 編集中の Esc で閉じる
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal').classList.contains('on') && !document.querySelector('.modal[style*="z-index: 60"]')) { $('#eclose') && $('#eclose').click(); } });
  window.addEventListener('beforeunload', e => { if (dirty) { save(); e.preventDefault(); e.returnValue = ''; } });

  // 動画は押したときに読み込む（携帯版）／画像は大きく見る
  document.addEventListener('click', async e => {
    const v = e.target.closest('[data-video]');
    if (v && API.videoURL) { v.textContent = '読み込み中…'; const u = await API.videoURL(v.dataset.video); const el = document.createElement('video'); el.className = 'mf'; el.src = u; el.controls = true; el.autoplay = true; v.replaceWith(el); }
    const im = e.target.closest('img[data-big]');
    if (im) { const ov = document.createElement('div'); ov.className = 'modal on bigimg'; ov.style.zIndex = 80; ov.innerHTML = `<img src="${im.src}">`; ov.onclick = () => ov.remove(); document.body.appendChild(ov); }
  });
  const fail = () => { $('#main').innerHTML = '<div class="card">データを読めませんでした。「起動.bat」から開いてください（ファイルを直接開くと動きません）。</div>'; };
  if (IS_LOCAL) load().catch(fail);
  else {
    $('#save').textContent = 'ログイン待ち';
    const go = () => { API = window.FBAPI; document.body.classList.add('fbmode'); load().then(() => API.watch(nb => { if (dirty || saving) return; B = nb; norm(); render(); if (curEdit && byId(curEdit)) openEditor(curEdit); toast('ほかの端末（Claude など）の更新を読み込みました'); })); };
    if (window.FBAPI) go(); else window.addEventListener('fbready', go, { once: true });
  }
})();
