"use strict";
/* いえまると仲間たちの絵。部品（体・屋根・顔・持ち物）を段階ごとに足して描く。
   IE.fig(だれ, 段階, 表情, 大きさ) で SVG、IE.home(家の段階) で住まいの絵を返す */
const IE = (() => {
  const L = "#46281a", ln = (w = 4.6) => `stroke="${L}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`, N = 'stroke="none"', F0 = 'fill="none"';
  const el = (x, y, a, b, f, s = ln(), t = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${s} ${t}/>`, p = (d, f = "none", s = ln(), t = "") => `<path d="${d}" fill="${f}" ${s} ${t}/>`;
  const rc = (x, y, w, h, r, f, s = ln(), t = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s} ${t}/>`;

  /* 顔。o.y=目の高さ、o.c=中心、o.g=目の間隔 */
  function face(m, o) {
    const { c = 99, y = 88, g = 31, eyes = 1, mouth = 1, cheek = 1, muz = 0, k = 1 } = o, a = c - g, b = c + g; let s = "";
    if (cheek) s += el(a - 18 * k, y + 15 * k, 10 * k, 6 * k, "#f58f63", N, 'opacity=".6"') + el(b + 18 * k, y + 15 * k, 10 * k, 6 * k, "#f58f63", N, 'opacity=".6"');
    if (muz) s += el(c, y + 5 * k, 15 * k, 13 * k, o.mz || "#fbe3b8", N);
    const dot = (x, dx = 0) => el(x + dx, y, 6.6 * k, 8.6 * k, L, N) + el(x + dx + 2 * k, y - 3 * k, 1.9 * k, 2.4 * k, "#fff", N), w = ln(4.8 * k), at = (x, d) => p(d, "none", w, `transform="translate(${x} ${y}) scale(${k})"`);
    if (eyes) s += m === "joy" ? at(a, "M-7-6 5 0-7 6") + at(b, "M7-6-5 0 7 6") : m === "sleep" ? at(a, "M-8-2q8 10 16 0") + at(b, "M-8-2q8 10 16 0") : m === "proud" ? at(a, "M-8 3q8-11 16 0") + at(b, "M-8 3q8-11 16 0") : m === "think" ? dot(a, 3) + dot(b, 3) : dot(a) + dot(b);
    if (eyes && m === "sad") s += at(a, "M-9-15 6-20") + at(b, "M9-15-6-20"); if (eyes && m === "fight") s += at(a, "M-9-19 7-13") + at(b, "M9-19-7-13");
    const my = y + (muz ? 8 : 11) * k, mt = (d, f = "none") => p(d, f, w, `transform="translate(${c} ${my}) scale(${k})"`);
    if (muz) s += el(c, y - 1 * k, 5 * k, 3.6 * k, L, N) + p(`M${c} ${y}V${my}`, "none", w);
    if (mouth) s += m === "joy" ? mt(muz ? "M-12-1q6 5 12 0q6 5 12 0" : "M-9-1h18") + mt("M-8 2q8 20 16 0z", "#d9503c") : m === "sad" ? mt("M-8 5q8-9 16 0") : m === "think" ? mt("M-5 3h10") : muz ? mt("M-12-1q6 9 12 0q6 9 12 0") : mt("M-9-1q9 9 18 0");
    return s;
  }
  const extra = (m, y = 30) => m === "joy" ? p(`M14 ${y + 14} 4 ${y + 6}M24 ${y} 18 ${y - 12}M6 ${y + 28}H-6`, "none", 'stroke="#f7b52c" stroke-width="6" stroke-linecap="round"') : m === "sleep" ? `<text x="176" y="${y - 4}" font-size="26" font-weight="800" fill="#7d8bb0" ${N}>z</text><text x="192" y="${y - 22}" font-size="18" font-weight="800" fill="#7d8bb0" ${N}>z</text>` : m === "think" ? `<text x="174" y="${y}" font-size="36" font-weight="800" fill="#7d8bb0" ${N}>?</text>` : m === "sad" ? p(`M178 ${y + 16}q-9 13 0 17q9-4 0-17z`, "#8ec9ef", ln(3)) : "";

  /* 持ち物と身につけるもの */
  const leaf = (x, y, r, k = 1) => p("M0 0C-6-20-30-28-44-22-40-4-22 6 0 0z", "#7cc05a", ln(4), `transform="translate(${x} ${y}) rotate(${r}) scale(${k})"`), leafR = (x, y, r, k = 1) => p("M0 0C6-20 30-28 44-22 40-4 22 6 0 0z", "#93cf6c", ln(4), `transform="translate(${x} ${y}) rotate(${r}) scale(${k})"`);
  const hand = (x, y, c, r = 0) => el(x, y, 12, 15, c, ln(), `transform="rotate(${r} ${x} ${y})"`);
  const IT = {
    pencil: c => `<g transform="rotate(-18 20 128)">${p("M12 92l8-17 8 17v54H12z", "#4f9a4a")}${p("M12 92l8-17 8 17z", "#f6dcae")}${p("M17 82l3-7 3 7z", L, N)}${rc(12, 140, 16, 11, 3, "#f08a8a")}</g>` + hand(20, 128, c, 10),
    book: c => p("M112 124q16-9 38 5q12-14 36-19v52q-22 5-36 20q-20-11-38-5z", "#4f7fc0") + p("M118 119q18-6 33 7q11-14 31-19", "#fff") + p("M150 128v53", "none", ln(4)) + p("M118 119q18-6 33 7q11-14 31-19v6q-20 5-31 19q-16-12-33-6z", "#fff", ln(3.6)) + hand(185, 142, c, 8),
    law: c => p("M116 108h54a7 7 0 0 1 7 7v58h-54a7 7 0 0 1-7-7z", "#c9463c") + rc(124, 120, 42, 21, 3, "#fbe3b8", ln(3)) + p("M137 130.500h16", "none", ln(3.4)) + p("M118 166h58", "none", 'stroke="#fff" stroke-width="5"') + hand(181, 144, c, 6),
    square: c => p("M120 172 164 98 194 166z", "#b9b1a6") + p("M146 156 163 126 174 153z", "#fff", ln(3.6)) + p("M133 160l5 3M140 148l5 3", "none", ln(2.6)) + hand(183, 126, c, 0),
    tube: c => `<g transform="rotate(17 168 112)">${rc(152, 58, 32, 118, 7, "#fff")}${el(168, 60, 16, 8, "#eef1f5")}${el(168, 60, 6, 3, "#c4ccd6", ln(2.6))}${p("M161 84v78", "none", 'stroke="#cbd8e6" stroke-width="4" stroke-linecap="round"')}</g>` + hand(185, 132, c, 0),
    tape: c => rc(16, 118, 40, 38, 13, "#f7c331") + el(36, 136, 11, 11, "#4a4a4f", ln(3.6)) + p("M56 146h108v11H56z", "#fff", ln(3.6)) + p("M68 147v5M80 147v7M92 147v5M104 147v7M116 147v5M128 147v7M140 147v5M152 147v7", "none", ln(2.2)) + p("M164 144v18", "none", ln(5)) + hand(16, 140, c, 8),
    board: c => `<g transform="rotate(-8 40 140)">${rc(4, 108, 62, 56, 5, "#a9713d")}${rc(11, 117, 48, 40, 2, "#fff", ln(3))}${rc(24, 102, 22, 11, 4, "#b9c0ca", ln(3.4))}${p("M18 126h34M18 126v24h34v-24M36 126v12M18 138h18M44 138v12", "none", 'stroke="#5d86b8" stroke-width="2.600" fill="none"')}</g>` + hand(14, 128, c, 12),
    plan: c => `<g transform="rotate(7 150 140)">${rc(118, 112, 62, 60, 3, "#eef5fd")}${p("M126 121h46v42h-46zM126 141h22M148 121v26M148 153v10M158 141h14", "none", 'stroke="#6c97cb" stroke-width="3.400" fill="none"')}</g>` + hand(182, 142, c, 0),
    wood: c => `<g transform="rotate(13 160 120)">${rc(136, 78, 44, 84, 4, "#b67a45")}${p("M146 84q6 34 0 72M158 82q-7 22 0 40t0 34M170 86q4 30-1 70", "none", 'stroke="#8a562c" stroke-width="3" fill="none"')}</g>` + hand(184, 128, c, 6),
    bulb: c => p("M156 96a23 23 0 0 1 13 42v10h-26v-10a23 23 0 0 1 13-42z", "#ffe27a") + rc(144, 146, 24, 14, 4, "#a9b0ba") + p("M150 122l6 8 6-8M156 130v14", "none", ln(3)) + p("M156 86V76M126 96l-7-6M186 96l7-6", "none", 'stroke="#f7b52c" stroke-width="5.500" stroke-linecap="round"') + hand(180, 146, c, 4),
    drop: c => el(28, 130, 18, 18, "#cfe9f7") + p("M28 116q-12 15 0 23q12-8 0-23z", "#56a8dd", ln(3)) + hand(15, 143, c, 8),
    beam: c => `<g transform="rotate(8 158 130)">${p("M126 100h60v14h-22v36h22v14h-60v-14h22v-36h-22z", "#9aa5b4")}${p("M130 105h52", "none", 'stroke="#c9d2dc" stroke-width="4"')}</g>` + hand(184, 134, c, 0),
    bolt: c => p("M16 116l16-9 16 9v18l-16 9-16-9z", "#b9c2cd") + el(32, 125, 7, 7, "#fff", ln(3.6)) + hand(18, 142, c, 10),
    hammer: c => `<g transform="rotate(16 166 120)">${rc(160, 98, 13, 78, 5, "#b67a45")}${p("M140 80h44q10 4 12 20h-12v6h-44z", "#7f8a99")}</g>` + hand(180, 140, c, 0),
    house: c => p("M118 136 148 110 178 136v34h-60z", "#fff") + p("M110 138 148 104 186 138", "none", ln(13)) + p("M110 138 148 104 186 138", "none", 'stroke="#4b8fe0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"') + rc(140, 146, 16, 24, 2, "#b67a45", ln(3.6)) + hand(184, 154, c, 0),
    ruler: c => `<g transform="rotate(-14 22 124)">${rc(12, 74, 19, 84, 3, "#ffdf8e")}${p("M12 88h8M12 100h11M12 112h8M12 124h11M12 136h8", "none", ln(2.6))}</g>` + hand(20, 134, c, 10)
  };
  const WE = {
    glass: () => el(68, 89, 15, 15, "#fff", ln(4), 'fill-opacity=".1"') + el(130, 89, 15, 15, "#fff", ln(4), 'fill-opacity=".1"') + p("M83 86q16-7 32 0", "none", ln(4)),
    belt: () => p("M15 140q84 17 168 0v14q-84 17-168 0z", "#85552f") + rc(88, 142, 22, 20, 3, "#d8b15c", ln(3.6)) + rc(95, 148, 8, 8, 1, "#85552f", ln(2.4)) + `<g transform="translate(20 0)">${p("M14 130v-14a7 7 0 1 1 9 0v14z", "#c2c9d2", ln(3.4))}${p("M28 132v-20l5-5 5 5v20z", "#f2a33a", ln(3.4))}${p("M4 146h40v20a9 9 0 0 1-9 9H13a9 9 0 0 1-9-9z", "#a8703f")}${p("M4 153h40", "none", ln(3))}</g>`,
    vest: () => p("M16 122q10 8 30 2l52 26 52-26q22 5 33-3q3 36-25 58H42q-30-22-26-57z", "#5c5a60") + p("M46 124l52 26 52-26-14-6q-38 16-76 0z", "#fff") + p("M98 150v28", "none", ln(4)) + el(106, 160, 2.6, 2.6, "#e8e2d4", N) + el(106, 171, 2.6, 2.6, "#e8e2d4", N),
    tie: () => p("M91 126h16l-4 11 6 25-10 9-10-9 6-25z", "#cf4a35", ln(3.6)),
    corb: () => p("M16 120q14 10 34 4l49 46 49-46q20 6 34-4 4 38-25 60H42q-30-22-26-60z", "#33343c") + p("M58 124l41 50 41-50q-41 16-82 0z", "#fff") + p("M50 124l49 50-22 4-34-38zM148 124l-49 50 22 4 34-38z", "#45464f") + p("M128 158h17v-7l-6-5-5 5-6-3z", "#fff", ln(2.8)) + p("M99 132l-19-11v22zM99 132l19-11v22z", "#1d1d22") + rc(94, 126, 10, 12, 3, "#1d1d22", ln(3)),
    pin: () => el(140, 152, 9, 9, "#f7c331", ln(3.4)) + p("M135 152l5-5 5 5v4h-10z", "#fff", ln(1.8)),
    bib: () => p("M30 142q68 15 138 0q4 24-14 36H44q-18-12-14-36z", "#6b5647") + p("M58 150v19h22v-19M118 150v19h22v-19", "#7f6857", ln(3.4)),
    vestS: () => p("M16 120q18 10 36 4l10 54H42q-30-22-26-58zM183 120q-18 10-36 4l-10 54h20q30-22 26-58z", "#f39a2b") + p("M24 150q14 5 32 2M174 150q-14 5-32 2", "none", 'stroke="#fff6cf" stroke-width="7"')
  };
  const HAT = {
    helmet: (t = "#fff") => p("M24 58C24 18 60-6 99-6s75 24 75 64q-75-17-150 0z", t) + p("M84-4q-5 26-3 53M115-4q5 26 3 53", "none", 'stroke="#c9d6e4" stroke-width="5" stroke-linecap="round"') + p("M12 66q87-28 174 0q4-13-9-15-78-21-156 0-13 2-9 15z", t) + p("M88 32 99 22l11 10v11H88z", "none", 'stroke="#3f7cc4" stroke-width="4.600" stroke-linejoin="round" fill="none"'),
    crownS: () => p("M80 14 76-10l13 9 10-15 10 15 13-9-4 24q-19 5-38 0z", "#ffce3a") + el(99, 4, 3.4, 3.4, "#e0533c", N),
    crown: () => p("M68 16 60-22l20 14L99-34l19 26 20-14-8 38q-31 8-62 0z", "#ffce3a") + el(99, -36, 5, 5, "#ffe48a", ln(3.4)) + el(59, -24, 4.4, 4.400, "#ffe48a", ln(3.4)) + el(139, -24, 4.400, 4.400, "#ffe48a", ln(3.4)) + el(99, 0, 6, 7, "#e0533c", ln(3)) + el(80, 3, 3.4, 3.4, "#fff3c4", N) + el(118, 3, 3.4, 3.4, "#fff3c4", N)
  };
  const cape = p("M34 104Q-2 128-6 186q26 6 48-10h116q22 16 48 10-4-58-40-82z", "#c8402f") + p("M4 176q6-34 24-52M194 176q-6-34-24-52", "none", 'stroke="#9c2c20" stroke-width="4" stroke-linecap="round" fill="none"'), knot = p("M62 116q37 20 74 0", "none", ln(12)) + p("M62 116q37 20 74 0", "none", 'stroke="#c8402f" stroke-width="5.600" stroke-linecap="round" fill="none"') + el(99, 126, 7, 7, "#ffce3a", ln(3.6));
  const laurel = [0, 1, 2, 3, 4, 5].map(i => { const a = (150 + i * 19) * Math.PI / 180, x = 99 + 108 * Math.cos(a), y = 92 - 96 * Math.sin(a) * -1; return `<g>${el(x, y, 6.500, 14, "#8cbf5a", ln(3.4), `transform="rotate(${20 - i * 24} ${x} ${y})"`)}${el(198 - x, y, 6.500, 14, "#8cbf5a", ln(3.4), `transform="rotate(${-20 + i * 24} ${198 - x} ${y})"`)}</g>`; }).join("");
  const star = (x, y, r) => p(`M${x} ${y - r}q${r * .2} ${r * .8} ${r} ${r}q-${r * .8} ${r * .2}-${r} ${r}q-${r * .2}-${r * .8}-${r}-${r}q${r * .8}-${r * .2} ${r}-${r}z`, "#ffd34d", ln(2.6)), shine = star(6, 18, 13) + star(196, 10, 15) + star(210, 70, 9) + star(-8, 76, 8);

  /* 家の妖精。f=部品の名前の並び */
  function fairy(c, f, m, o = {}) {
    const has = k => f.includes(k), [main, dark, belly, roof, rd] = c, big = has("body"); let s = "", y0 = 0;
    if (!big) {   // 種のころ
      const B = "M100 84C132 84 158 112 158 144C158 174 134 189 100 189S42 174 42 144C42 112 68 84 100 84z"; y0 = has("roof") ? 64 : has("leaf") || has("bud") ? 34 : 78;
      if (has("legs")) s += el(76, 188, 14, 8, main) + el(124, 188, 14, 8, main);
      if (has("chim")) s += `<g transform="rotate(12 140 70)">${rc(131, 58, 20, 34, 3, "#9b8f88")}${p("M131 68h20", "none", ln(3.4))}</g>`;
      s += p(B, has("raw") ? o.raw || "#d9b382" : main, N) + `<g>${p("M140 96C152 108 158 126 158 144C158 174 134 189 100 189C132 176 148 140 140 96z", has("raw") ? "#c49a66" : dark, N, 'opacity=".55"')}${has("raw") ? p("M100 84q-12 22-8 44M100 84q14 24 10 52", "none", `stroke="${c === WHO.main.c ? "#b98d58" : roof}" stroke-width="3.500" stroke-linecap="round" fill="none"`) : ""}</g>` + p(B, "none");
      if (has("legs")) s += el(76, 184, 10.500, 6, main, N) + el(124, 184, 10.500, 6, main, N);
      if (has("arms")) s += p("M46 136q-14 2-13 14t16 9", main) + p("M154 136q14 2 13 14t-16 9", main);
      if (has("roof")) s += p(o.shed ? "M40 104 160 84" : "M38 122 100 82 162 122", "none", ln(27)) + p(o.shed ? "M40 104 160 84" : "M38 122 100 82 162 122", "none", `stroke="${roof}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" fill="none"`);
      const ty = has("roof") ? (o.shed ? 82 : 70) : 86; if (has("bud")) s += p(`M100 ${ty}q-2-12 1-18`, "none", ln(11)) + p(`M100 ${ty}q-2-12 1-18`, "none", 'stroke="#7cc05a" stroke-width="4.500" stroke-linecap="round" fill="none"') + el(101, ty - 24, 7, 9, "#93cf6c", ln(4));
      if (has("leaf")) s += p(`M100 ${ty}q-4-16 1-30`, "none", ln(11)) + p(`M100 ${ty}q-4-16 1-30`, "none", 'stroke="#6fb24e" stroke-width="4.500" stroke-linecap="round" fill="none"') + leaf(101, ty - 28, 0, .95) + leafR(101, ty - 28, 0, .95) + (has("leaf3") ? leafR(101, ty - 30, -62, .7) : "");
      s += face(m, { c: 98, y: has("roof") ? 137 : 130, g: 23, k: .82, eyes: has("eyes"), mouth: has("mouth"), cheek: has("cheek"), muz: has("muz"), mz: belly });
    } else {
      const sh = o.shed, B = sh ? "M24 62C8 104 8 160 42 180H156C190 160 192 96 178 38z" : "M99 26 24 76C6 112 8 162 42 180H156C190 162 192 110 176 74z", R = sh ? "M14 66 186 34" : "M16 80 99 26 183 77"; y0 = has("crown") ? -44 : has("helmet") || has("crownS") ? -18 : has("leaf") ? -26 : 0;
      if (has("cape")) s += cape; if (has("laurel")) s += laurel;
      s += el(62, 182, 21, 14, main) + el(136, 182, 21, 14, main);
      if (has("chim") && !has("helmet")) s += `<g transform="rotate(9 150 30)">${rc(136, sh ? 2 : 4, 32, 50, 4, "#9b8f88")}${p(`M136 ${sh ? 16 : 18}h32`, "none", ln(4))}</g>`;
      s += p(B, main, N) + p(sh ? "M177 40C192 96 190 160 156 180H118C150 160 174 110 177 40z" : "M175 73C192 110 190 162 156 180H118C150 160 172 120 175 73z", dark, N, 'opacity=".5"') + (has("belly") ? p("M59.800 180A56 42 0 1 1 138.200 180z", belly, N) : "") + p(B, "none") + el(62, 178, 16.500, 11, main, N) + el(136, 178, 16.500, 11, main, N) + p("M83 180h33", "none");
      for (const k of ["vest", "vestS", "belt", "bib", "tie", "pin", "corb"]) if (has(k)) s += WE[k]();
      s += face(m, { muz: has("muz"), mz: belly, cheek: has("cheek"), eyes: 1, mouth: 1 }); if (has("glass")) s += WE.glass(); if (has("corb")) s += [68, 130].map(x => el(x, 88, 19, 19, "#fff", 'stroke="#1d1d22" stroke-width="8"', 'fill-opacity=".18"')).join("") + p("M87 84q12-6 24 0", "none", 'stroke="#1d1d22" stroke-width="7" stroke-linecap="round"'); if (has("cape")) s += knot;
      s += p(R, "none", ln(29)) + p(R, "none", `stroke="${roof}" stroke-width="19.500" stroke-linecap="round" stroke-linejoin="round" fill="none"`) + p(sh ? "M20 61 180 31" : "M20 74 99 22 176 70", "none", `stroke="${rd}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"`);
      if (has("leaf")) s += p("M99 16q-3-10 1-20", "none", ln(11)) + p("M99 16q-3-10 1-20", "none", 'stroke="#6fb24e" stroke-width="4.500" stroke-linecap="round" fill="none"') + leaf(100, -4, 0, .8) + leafR(100, -4, 0, .8);
      for (const k of ["helmet", "crownS", "crown"]) if (has(k)) s += HAT[k](o.hat);
      const lf = ["pencil", "tape", "board", "drop", "bolt", "ruler"].find(has), rt = ["book", "law", "square", "tube", "plan", "wood", "bulb", "beam", "hammer", "house"].find(has);
      if (has("arms")) s += (m === "joy" && !lf ? p("M20 122Q0 112-4 92q12-8 22 4 8 8 14 12", main) : lf ? "" : p("M22 112q-17 14-13 32 8 9 20-2", main)) + (m === "joy" && !rt ? p("M178 118q20-10 24-30-12-8-22 4-8 8-14 12", main) : rt ? "" : p("M178 112q17 14 13 32-8 9-20-2", main));
      if (lf) s += IT[lf](main); if (rt) s += IT[rt](main); if (has("shine")) s += shine;
    }
    return [s, y0];
  }

  /* 動物の仲間。1〜8段階 */
  function pet(t, n, m) {
    const P = { cat: { c: ["#8f98a8", "#747d8e", "#f4f1ea"], raw: "#cf6b6b" }, bird: { c: ["#3f5f9a", "#2f4a7d", "#fdf6ea"], raw: "#f6efe0" }, owl: { c: ["#a47148", "#865935", "#f3e0c2"], raw: "#efe0c8" }, mole: { c: ["#7a675c", "#615047", "#e9d9c8"], raw: "#a5835f" }, pig: { c: ["#f3a9ae", "#e08d95", "#fbdcdc"], raw: "#f7c9cb" } }[t], [a, d, w] = P.c; let s = "", y0 = 40;
    const k = [.62, .66, .72, .8, .86, .92, .97, 1][n - 1], B = "M100 58C146 58 168 92 168 130C168 168 142 186 100 186S32 168 32 130C32 92 54 58 100 58z", wing = t === "bird" || t === "owl";
    if (n < 3) {   // 毛糸玉・卵・土の山・貯金箱のたね
      const E = t === "mole" ? "M30 186Q42 96 100 92t70 94z" : "M100 70C136 70 158 108 158 140C158 172 132 187 100 187S42 172 42 140C42 108 64 70 100 70z"; s += p(E, P.raw);
      if (t === "cat") s += p("M52 120q46-40 98 6M46 146q50-46 108 0M62 172q40-40 82-6M80 78q30 40 14 106M124 80q-34 50-6 104", "none", 'stroke="#a94f50" stroke-width="4" stroke-linecap="round" fill="none"') + p("M150 172q26 14 40 2", "none", ln(9)) + p("M150 172q26 14 40 2", "none", 'stroke="#cf6b6b" stroke-width="4.500" stroke-linecap="round" fill="none"');
      else if (t === "mole") s += el(72, 158, 6, 4, "#86684a", N) + el(128, 140, 7, 4, "#86684a", N) + el(112, 172, 6, 4, "#86684a", N); else s += el(76, 112, 7, 9, t === "pig" ? "#ee9fa6" : "#d9c6a4", N) + el(126, 152, 8, 7, t === "pig" ? "#ee9fa6" : "#d9c6a4", N) + el(122, 104, 5, 5, t === "pig" ? "#ee9fa6" : "#d9c6a4", N);
      if (n === 2) s += (wing ? p("M52 118l14 12 14-12 14 12 14-12 14 12 14-12 12 10V150H48V126z", "#4a3a30", ln(3)) : "") + face(m, { c: 100, y: 136, g: 22, k: .82, mouth: 0, cheek: 0 }).replaceAll(wing ? `fill="${L}"` : "~", 'fill="#fff"').replaceAll(wing ? `stroke="${L}"` : "~", 'stroke="#fff"');
      return [s, 60, k];
    }
    const tail = n > 3, sp = n > 4;
    if (tail) s += t === "cat" ? p("M156 170q36 4 34-34q-1-16-13-14-9 3-5 15 3 14-14 12", a) : t === "bird" ? p("M150 160l44 4-18 9 16 13-50-6z", d) : t === "pig" ? p("M166 142q16-4 14 8t-12 4q-2-10 14-10", "none") : "";
    if (t === "cat") s += p("M46 88 44 40 84 62zM154 88l2-48-40 22z", a) + p("M54 72l-2-17 16 9zM146 72l2-17-16 9z", "#f2b3ac", N); if (t === "pig") s += p("M50 82 42 48l36 14zM150 82l8-34-36 14z", d); if (t === "mole") s += el(48, 84, 10, 10, a) + el(152, 84, 10, 10, a); if (t === "owl") s += p("M50 84 48 44 86 64zM150 84l2-40-38 20z", a);
    if (n > 3) s += el(74, 186, 16, 9, wing ? "#f0a53a" : a) + el(126, 186, 16, 9, wing ? "#f0a53a" : a);
    s += p(B, a, N) + `<g>${p("M150 72C164 88 168 110 168 130C168 168 142 186 100 186C140 172 158 130 150 72z", d, N, 'opacity=".45"')}${sp || t === "bird" ? p("M100 118C126 118 148 138 148 162Q148 170 146 174C134 183 118 186 100 186S66 183 54 174Q52 170 52 162C52 138 74 118 100 118z", w, N) : ""}${sp && t === "cat" ? p("M100 63v14M85 65l2 10M115 65l-2 10M39 118l13 3M39 134l12-2M161 118l-13 3M161 134l-12-2", "none", `stroke="${d}" stroke-width="6" stroke-linecap="round" fill="none"`) : ""}${sp && t === "owl" ? p("M76 144q8 8 16 0q8 8 16 0q8 8 16 0M84 160q8 8 16 0q8 8 16 0", "none", 'stroke="#b98d62" stroke-width="4" stroke-linecap="round" fill="none"') : ""}</g>`;
    if (t === "owl") s += el(74, 108, 25, 25, w, N) + el(126, 108, 25, 25, w, N); s += p(B, "none"); if (!wing && n > 3) s += el(74, 182, 12, 7, a, N) + el(126, 182, 12, 7, a, N);
    if (wing) s += m === "joy" ? p("M38 126Q8 116 6 88q30 4 42 24zM162 126q30-10 32-38-30 4-42 24z", d) : p("M38 116q-20 24-8 48 20-6 22-36zM162 116q20 24 8 48-20-6-22-36z", d); else if (n > 3) s += t === "mole" ? p("M36 134q-20-2-22 12t18 14 16-14zM164 134q20-2 22 12t-18 14-16-14z", "#e8b9a4") : m === "joy" ? p("M40 130Q18 120 16 102q14-6 28 14zM160 130q22-10 24-28-14-6-28 14z", a) : "";
    s += face(m, { c: 100, y: 108, g: 26, k: .9, muz: t === "cat" && sp, mz: w, mouth: !wing && t !== "pig" }); if (wing) s += p("M90 118h20l-10 14z", "#f0a53a", ln(4)); if (t === "mole") s += el(100, 114, 9, 7, "#e58f8f", ln(3.6)); if (t === "pig") s += el(100, 122, 16, 11, "#e98f98", ln(4)) + el(94, 122, 2.600, 4, L, N) + el(106, 122, 2.600, 4, L, N); if (t === "cat" && n < 5) s += el(100, 113, 4, 3, L, N);
    if (n > 5) s += t === "owl" ? el(74, 108, 19, 19, "#fff", ln(4), 'fill-opacity=".1"') + el(126, 108, 19, 19, "#fff", ln(4), 'fill-opacity=".1"') + p("M93 106q7-4 14 0", "none", ln(4)) : t === "mole" ? p("M42 82Q50 40 100 40t58 42q-58-15-116 0z", "#f7c331") + el(100, 60, 10, 10, "#fff8d8", ln(3.6)) : t === "bird" ? p("M58 142q42 22 84 0v12q-42 22-84 0z", "#e0533c") + p("M126 154l8 26h-18l-2-22z", "#e0533c") : p("M52 146q48 22 96 0", "none", ln(12)) + p("M52 146q48 22 96 0", "none", `stroke="${t === "pig" ? "#4a9a63" : "#d9503c"}" stroke-width="5.600" stroke-linecap="round" fill="none"`) + el(100, 160, 8, 8, "#ffce3a", ln(3.6));
    if (n > 6) s += t === "cat" ? p("M150 150l26 26", "none", ln(12)) + p("M150 150l26 26", "none", 'stroke="#8a5a36" stroke-width="5" stroke-linecap="round" fill="none"') + el(140, 140, 19, 19, "#dff1fb", ln(6)) + p("M130 136q3-8 11-9", "none", 'stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"') : t === "bird" ? rc(128, 134, 50, 38, 3, "#fff") + p("M136 144h34M136 153h18M136 162h18", "none", ln(3)) + rc(160, 151, 11, 13, 1, "#8ec9ef", ln(2)) : t === "owl" ? p("M124 140q14-6 26 4q12-10 28-6v32q-16-4-28 6-12-10-26-4z", "#7a5cc7") + p("M150 144v32", "none", ln(3.6)) : t === "mole" ? p("M160 176V112", "none", ln(10)) + p("M160 176V112", "none", 'stroke="#b67a45" stroke-width="4" fill="none"') + p("M146 176h28v10q-14 14-28 0z", "#a9b3bf", ln(4), 'transform="rotate(180 160 150)"') : el(148, 158, 19, 19, "#ffce3a") + p("M140 148l8 10 8-10M148 158v12M141 160h14", "none", ln(3.4));
    if (n > 7) s += `<g transform="translate(16 ${t === "mole" ? 34 : 52}) scale(.85)">${HAT.crownS()}</g>` + star(26, 40, 12) + star(180, 32, 13);
    return [s, n > 7 ? 24 : 32, k];
  }

  const B0 = ["body", "chim", "arms", "cheek", "belly", "muz"], S0 = "raw eyes mouth cheek";
  /* だれが、どの段階で、どの姿か。[呼び名, 部品, 大きさ] */
  const MAIN = [["ただの種", "raw", .55], ["目があいた種", "raw eyes", .6], ["口もできた種", "raw eyes mouth", .64], ["ほっぺが赤い種", S0, .68], ["色づいた種", "eyes mouth cheek", .72], ["小さな足", "eyes mouth cheek legs", .76], ["芽のふくらみ", "eyes mouth cheek legs bud", .8], ["ふたば", "eyes mouth cheek legs leaf", .84], ["三つ葉", "eyes mouth cheek legs leaf leaf3", .86], ["小さな屋根", "eyes mouth cheek legs leaf roof", .9], ["えんとつ", "eyes mouth cheek legs leaf roof chim", .92], ["小さな手", "eyes mouth cheek legs leaf roof chim arms", .94],
    ["大きな体", "body chim arms cheek leaf", .84], ["おなかの模様", "body chim arms cheek belly", .86], ["口もとの毛", B0.join(" "), .88], ["えんぴつを持つ", B0.join(" ") + " pencil", .9], ["本で勉強", B0.join(" ") + " book", .91], ["めがね", B0.join(" ") + " book glass", .92], ["三角定規", B0.join(" ") + " square", .93], ["図面の筒", B0.join(" ") + " tube", .94], ["腰道具", B0.join(" ") + " tube belt", .95], ["メジャー", B0.join(" ") + " tape", .96], ["ヘルメット", B0.join(" ") + " tape helmet", .97], ["現場の図面", B0.join(" ") + " helmet plan", .97],
    ["ベスト", B0.join(" ") + " vest pencil", .98], ["一級建築士", B0.join(" ") + " vest tie pin board tube", .98], ["赤いマント", B0.join(" ") + " cape plan", .99], ["小さな王冠", B0.join(" ") + " cape plan crownS", .99], ["月桂樹", B0.join(" ") + " laurel cape plan crownS", 1], ["建築マスター", B0.join(" ") + " cape plan crown shine", 1]];
  const kid = (a, b, na, nb) => [["ただの種", "raw", .55], ["目があいた種", "raw eyes", .62], ["色づいた種", "eyes mouth cheek", .7], ["ふたば", "eyes mouth cheek legs leaf", .78], ["小さな屋根", "eyes mouth cheek legs leaf roof", .86], ["小さな手", "eyes mouth cheek legs roof chim arms", .9], ["大きな体", "body chim arms cheek", .84], ["おなかの模様", "body chim arms cheek belly", .87], ["口もとの毛", B0.join(" "), .9], [na, B0.join(" ") + " " + a, .93], [nb, B0.join(" ") + " " + a + " " + b, .96], ["名人", B0.join(" ") + " " + a + " " + b + (b.includes("helmet") ? " shine" : " crownS shine"), 1]];
  const petN = l => l.map(n => [n]);
  const WHO = {
    main: { n: "いえまる", k: "一級建築士のぜんぶ", c: ["#fbb04f", "#ee9640", "#fdeac6", "#de6f3a", "#f09a68"], st: MAIN },
    pl: { n: "まどりん", s: "計画", c: ["#9cc9f3", "#79b0e4", "#eef6fe", "#2f6fc0", "#6ea2e2"], st: kid("house", "ruler", "家の模型", "ものさし") },
    en: { n: "そよまる", s: "環境・設備", c: ["#97dcc9", "#6fc6b0", "#eafaf4", "#1c8f80", "#5abdaf"], st: kid("bulb", "drop", "電球", "水のしずく") },
    la: { n: "ろっぽう", s: "法規", c: ["#c3b2f2", "#a590e2", "#f3effe", "#6546c4", "#9a80e6"], st: kid("law", "glass", "法令集", "めがね") },
    st: { n: "はしらん", s: "構造", c: ["#f7aebb", "#ea8d9f", "#fdeef1", "#c23a58", "#e27a90"], st: kid("beam", "bolt", "鉄骨", "ナット") },
    co: { n: "とんかん", s: "施工", c: ["#f6d670", "#e8bf4a", "#fff6d8", "#8a5a2b", "#b98350"], st: kid("hammer", "vestS helmet", "かなづち", "安全ベスト"), o: { hat: "#fff6c9" } },
    arrch: { n: "あーちまる", b: "arrch", c: ["#ece4d8", "#d3c7b6", "#fffdf9", "#4a4a4e", "#77777c"], st: kid("wood", "bib", "木の板", "前掛け"), o: { shed: 1 } },
    cat: { n: "みけっと", b: "kaisha", pet: 1, st: petN(["毛糸玉", "目だけの毛糸玉", "子猫", "しっぽ", "しま模様", "鈴の首輪", "虫めがね", "調べものの名人"]) },
    bird: { n: "つばめ便", b: "jiji", pet: 1, st: petN(["たまご", "ひびの中の目", "ひな", "尾羽", "ふわふわの胸", "赤いマフラー", "新聞", "知らせの名人"]) },
    owl: { n: "ことのは", b: "yogo", pet: 1, st: petN(["たまご", "ひびの中の目", "ひな", "小さな足", "胸の模様", "めがね", "辞書", "ことばの名人"]) },
    mole: { n: "つちまる", b: "land", pet: 1, st: petN(["土の山", "土の中の目", "子もぐら", "大きな手", "おなかの色", "ヘルメット", "スコップ", "土地の名人"]) },
    pig: { n: "ちょきん", b: "bank", pet: 1, st: petN(["ももいろの玉", "目だけの玉", "子ぶた", "しっぽ", "おなかの色", "緑の首輪", "コイン", "お金の名人"]) }
  };
  // 特別な家のときだけの扮装（体ができてから）。corb=ル・コルビュジエ（黒い丸めがね・蝶ネクタイ・黒い上着）
  const COS = { corb: B0.join(" ") + " corb pencil plan shine" };
  function art(w, n, m, cos) {
    const o = WHO[w]; n = Math.max(1, Math.min(o.st.length, n | 0)); const x = cos && n > 12 ? ["", COS[cos], 1] : o.st[n - 1]; let s, y0, k; if (o.pet) [s, y0, k] = pet({ cat: "cat", bird: "bird", owl: "owl", mole: "mole", pig: "pig" }[w], n, m); else { [s, y0] = fairy(o.c, x[1].split(" "), m, o.o); k = x[2]; }
    k = .36 + .64 * k;   // 種のころも見やすい大きさにする
    const e = o.pet ? n > 1 : !x[1].split(" ").includes("raw") || n > 1, h = `<g transform="translate(100 196) scale(${k}) translate(-99 -196)">${s}${e ? extra(m, y0 + 10) : ""}</g>`;
    return [h, el(99, 197, 62 * k, 6, "#7a5a3a", N, 'opacity=".16"')];
  }
  const fig = (w, n, m = "smile", size = 84, cos) => `<svg class="chara c-${m}" style="width:${size}px;height:${size}px" viewBox="-26 -50 252 252" aria-hidden="true">${art(w, n, m, cos).reverse().join("")}</svg>`;

  // 住む家と場面は ie-site.js が足す
  return { WHO, fig };
})();
