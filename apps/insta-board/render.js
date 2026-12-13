// 投稿の1枚を HTML にする（アプリと書き出しで共通）
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // **太字** と改行だけを扱う
  const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  const IMG = p => (window.FJ_IMG ? window.FJ_IMG(p) : p) || '';
  const cv = p => p && IMG(p) ? `<div class="cv" style="background-image:url('${esc(IMG(p))}')"></div>` : '<div class="cv"></div>';
  const ser = (no, nm) => `<div class="ser"><span class="no">${esc(no)}</span><span class="nm">${esc(nm)}</span></div>`;
  const foot = '<div class="foot"><b>ARRCH</b><span>ADVISOR FUJITA</span></div>';
  const lands = () => '<div class="lands"><div class="l"><div class="lot" style="width:300px;height:330px"><div class="bld" style="width:180px;height:150px">2階建て</div></div><div style="margin-top:14px">同じ広さでも</div></div><div class="l"><div class="lot" style="width:430px;height:420px"><div class="bld" style="width:330px;height:220px">平屋</div></div><div style="margin-top:14px">広い土地が要りやすい</div></div></div>';
  // 箱の文は「3〜11秒｜本文」のように｜の前を小見出しにできる
  const box = b => { if (!b) return ''; const m = String(b).split('｜'); return `<div class="box">${m.length > 1 ? `<span class="k">${esc(m[0])}</span>${fmt(m.slice(1).join('｜'))}` : fmt(b)}</div>`; };
  const items = (a, cls) => (a && a.length) ? `<ul class="${cls || ''}">${a.map(i => `<li>${fmt(i)}</li>`).join('')}</ul>` : '';

  function slideHTML(s) {
    s = s || {};
    switch (s.t) {
      case 'cover':
        if (s.style === 'full') return `<div class="s full ${s.navy ? 'navy' : ''}">${cv(s.photo)}<div class="shade"></div>${ser(s.no, s.nm)}<div class="ttl">${fmt(s.title)}</div><div class="lead">${fmt(s.lead)}</div>${foot}</div>`;
        if (s.style === 'label') return `<div class="s lbl">${cv(s.photo)}${ser(s.no, s.nm)}${s.soon ? `<div class="soon">${esc(s.soon)}</div>` : ''}<div class="cap2">${fmt(s.title)}</div></div>`;
        return `<div class="s split">${cv(s.photo)}<div class="pnl"></div>${ser(s.no, s.nm)}<div class="ttl">${fmt(s.title)}</div>${foot}</div>`;
      case 'photo':
        return `<div class="s pp">${cv(s.photo)}${s.tag ? `<div class="tagk">${esc(s.tag)}</div>` : ''}<div class="bx"><div class="k">${esc(s.k)}</div><div class="t">${fmt(s.title)}</div>${items(s.items)}</div></div>`;
      case 'text':
        return `<div class="s ${s.bg === 'pale' ? 'pale' : ''}"><div class="h"><div class="num">${esc(s.k)}</div><div class="t">${fmt(s.title)}</div></div>${items(s.items, 'tx')}${box(s.box)}</div>`;
      case 'answer':
        return `<div class="s"><div class="q"><span class="k">${esc(s.label || 'ANSWER')}</span>${fmt(s.text)}</div>${s.sub ? `<ul class="tx" style="top:900px"><li>${fmt(s.sub)}</li></ul>` : ''}</div>`;
      case 'flow': {
        const st = (s.steps || []).map((x, i) => { const [n, t] = String(x).includes('|') ? String(x).split('|') : [String(i + 1).padStart(2, '0'), x]; return `<div class="st ${i === s.on ? 'on' : ''}"><span class="n">${esc(n)}</span><span class="tx2">${esc(t)}</span></div>`; });
        return `<div class="s ${s.bg === 'pale' ? 'pale' : ''}"><div class="h"><div class="num">${esc(s.k)}</div><div class="t">${fmt(s.title)}</div></div><div class="flow ${st.length >= 6 ? 'f6' : st.length >= 5 ? 'f5' : ''}">${st.join(`<div class="ar">${s.arrows ? '↓' : ''}</div>`)}</div></div>`;
      }
      case 'lands':
        return `<div class="s"><div class="h"><div class="num">${esc(s.k)}</div><div class="t">${fmt(s.title)}</div></div>${lands()}${box(s.box)}</div>`;
      case 'end':
        return `<div class="s end">${cv(s.photo)}<div class="shade"></div><svg class="mk" viewBox="0 0 24 30"><path d="M3 2h18v26l-9-7-9 7z" fill="none" stroke="#fff" stroke-width="1.4"/></svg><div class="m1">${fmt(s.m1 || '保存して、\nご家族に送ってください')}</div><div class="m2">${fmt(s.m2 || 'あとで見返せるように、\nシリーズで書いていきます')}</div><div class="sig">ARRCH ADVISOR<span>藤田がまとめています</span></div></div>`;
      case 'image':
        return `<div class="s img">${s.photo ? `<img src="${esc(IMG(s.photo))}">` : ''}</div>`;
      default:
        return `<div class="s todo"><div class="tdx">${fmt(s.text || 'まだ作っていません')}</div></div>`;
    }
  }
  window.FJ = Object.assign(window.FJ || {}, { slideHTML, esc, fmt });
})();
