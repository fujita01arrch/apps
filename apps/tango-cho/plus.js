"use strict";
/* 続けるための仕組み: 教材の棚・おまかせ・すぐ復習・ほめる・連続日数・お休みチケット・ニュース・ブックマーク。
   study.js の部品（V・A・G・R・open_ など）の上に足す */
const NEWS = window.NEWS || { items: [], updated: "" };
const BOOKS = [
  { id: "exam", n: "一級建築士試験", s: "計画", tag: "資格", d: "問題・要点・過去問" }, { id: "arrch", n: "ARRCH", s: "ARRCHのこと", tag: "会社", d: "商品・仕様・進め方" },
  { id: "jiji", n: "建築時事", s: "建築時事", tag: "時事", d: "法改正・賞・業界の動き" }, { id: "yogo", n: "建築専門用語", s: "建築専門用語", tag: "用語", d: "現場・図面・構造・設備" },
  { id: "kaisha", n: "浜松の住宅会社", s: "浜松の住宅会社", tag: "競合", d: "会社ごとの特徴と比べ方" }, { id: "bank", n: "お金・銀行", s: "銀行・お金のこと", tag: "会社", d: "ローン・税・補助金" },
  { id: "land", n: "土地", s: "土地のこと", tag: "会社", d: "規制・農地・手続き" }, { id: "eng", n: "英語・自分の単語帖", s: "英語・その他", tag: "語学", d: "単語の4択とカード" }
].filter(b => b.id === "exam" || b.id === "eng" || WORK.q.some(x => x.s === b.s) || WORK.c.some(x => x.s === b.s));   // 中身がまだ無い教材は出さない
const bookOf = s => BOOKS.find(b => b.s === s) || (SUBJ.includes(s) || s === "条文" || s === "共通" || s === "模試・総合" ? BOOKS[0] : BOOKS.at(-1)), bookBy = i => BOOKS.find(b => b.id === i) || BOOKS[0];
Object.assign(DEPTH, { news: 0, book: 1, marks: 1, own: 1, pals: 1, ownEdit: 2, qsub: 2, csub: 2, deck: 2, list: 3, edit: 3, qunit: 3, tryAdd: 4 });
const MARK = I('<path d="M7 4h10v16l-5-4-5 4z"/>'), STAR = I('<path d="M12 4l2.500 5.200 5.700.800-4.100 4 1 5.700L12 17l-5.100 2.700 1-5.700-4.100-4 5.700-.800z"/>');
const nm = () => { const n = (G.set.name || WORK.me || "").trim(); return n ? n + "、" : ""; };
const nToday = () => dayTotal(day()).n, any = l => l[Math.floor(Math.random() * l.length)];
const nf = n => n.toLocaleString("ja-JP");

/* ===== いえまる（絵は ie.js）=====
   いえまる=一級建築士の全体、科目の仲間=その科目、あーちまるとペット=会社の仕事の教材、家=会社の仕事の教材の全体。
   科目の仲間はレベル制で、解いた量の経験値で上がる。いえまると家はステージ制で、家1軒が1ステージ。試験勉強と会社の仕事で解いた分の点をためて、100%で完成して次へ進む。
   勉強が空くと経験値が減り、科目の仲間はいなくなる。好感度があるうちは、いなくなる代わりに好感度が下がる。
   どれも解答の記録（G.log・G.q・G.c）から毎回計算する。覚えておくのは、見せた姿（G.ie）だけ。育った姿は、レベルが下がっても戻さない */
const IW = IE.WHO, CO_ = Object.keys(IW).filter(k => k !== "main"), IKEYS = ["main", "home", ...CO_], BK = Object.fromEntries(CO_.filter(k => IW[k].b).map(k => [k, BOOKS.find(b => b.id === IW[k].b)?.s])), ieN = k => k === "home" ? IE.HOUSE.length : IW[k].st.length, ieL = (k, n) => k === "home" ? IE.HOUSE[n - 1] : IW[k].st[n - 1][0], ieNm = k => k === "home" ? "住む家" : IW[k].n, ieOf = k => k === "main" || k === "home" ? "試験勉強と会社の仕事" : IW[k].s || BOOKS.find(b => b.id === IW[k].b)?.n || "";
const WS = Object.fromEntries([...WORK.q, ...WORK.c].map(x => [x.id, x.s]));
const ieT = (() => { const o = {}; for (const u of Object.values(BYID)) if (SUBJ.includes(u.s) && u.g !== "lec") o[u.s] = (o[u.s] || 0) + u.n; for (const k in SQ) { const s = subjOf(k); o[s] = (o[s] || 0) + SQ[k]; } for (const x of [...WORK.q, ...WORK.c]) o[x.s] = (o[x.s] || 0) + 1; return o; })();
const gk = k => k === "home" ? "sitex" : k + "x";   // 見せた姿の保存の名前（12/24に速さを見直したとき、前の名前から変えた）
// 数の決まり。速さの試算は 02_work/いえまる/速さの試算.js
const FREE = 2, CUT = .92, AWAY = 5, RETN = 10, HRT = 10;   // 減らずにすむ日数／1日に残る割合／いなくなる日数／帰ってくる問題数／1日に下がる好感度
const PT = [0, .02, .05, .1, .3, 1, 1];                   // いえまると家、教材の割合。覚え具合ごとに、1問のうちどれだけ覚えたと数えるか（1=まちがえた。初めて解いた時も少し上がる）
const BIG = k => k === "main" || k === "home";
// ステージ。1問解くと1点、正解でさらに1点、問題が育つたびに GP の差（たどり着いた一番上の段階で数えるので、まちがえても減らない）。試験日や日数では決めない。試算は 02_work/いえまる/ステージの試算.js
const GP = [0, 0, 0, 3, 6, 16, 16], STW = [300, 450, 600, 750, 900, 1050, 1200, 1300, 1300, 1300, 1300, 1300, 1300, 1300, 1300, 1300], STN = STW.length, HD = i => i < 1 ? 0 : IE.HDONE[i - 1];
const inSt = f => isExamField(f) || !!BK[kidOf(f)];
function ptsOf() {
  let x = 0, n = 0; for (const e of Object.values(G.log)) for (const [i, r] of Object.entries(e)) if (inSt(i.split("|")[0])) { x += r[1] + r[2]; n += r[1]; }
  for (const o of [G.q, G.c]) for (const i in o) if (inSt(WS[i] || subjOf(i))) x += GP[G.pk[i] || o[i][0]] || 0;
  return { x: Math.max(0, x - (G.ut.dup || 0)), n };
}
// いまのステージ。s=何番目 f=そのステージの進み（0〜1） left=完成までの点 end=全部できた
const stAt = x => { let s = 1; while (s < STN && x >= STW[s - 1]) x -= STW[s++ - 1]; const f = Math.min(1, x / STW[s - 1]); return { s, f, left: Math.max(0, STW[s - 1] - x), end: s === STN && f >= 1 }; };
const homeN = ({ s, f }) => s === 1 ? 1 + Math.floor(f * (HD(1) - 1) + 1e-9) : HD(s - 1) + Math.floor(f * (HD(s) - HD(s - 1)) + 1e-9), mainN = ({ s, f }) => Math.min(ieN("main"), 1 + Math.floor((s - 1 + f) * 2 + 1e-9)), stOfN = n => 1 + IE.HDONE.findIndex(d => n <= d);
const lvM = () => 100, lvX = k => IW[k].s ? 6e4 : 12e3, xpAt = (k, l) => l < 2 ? 0 : Math.ceil(lvX(k) * ((l - 1) / 99) ** 1.8 - 1e-6), lvOf = (k, x) => { let a = 1, b = 100; while (a < b) { const m = (a + b + 1) >> 1; x >= xpAt(k, m) ? a = m : b = m - 1; } return a; };
const shOf = (k, x) => 1 + Math.floor((lvOf(k, x) - 1) * (ieN(k) - 1) / 99 + 1e-9), shT = (k, n) => k === "home" ? `STAGE ${stOfN(n)}` : k === "main" ? `STAGE ${Math.floor(n / 2)}の${n % 2 ? 100 : 50}%` : `Lv.${1 + Math.ceil((n - 1) * 99 / (ieN(k) - 1) - 1e-9)}`;   // 姿と、その姿になる条件
// 1日ごとにたどる。D[日]=[解いた数, 正解, 1問2分を超えた勉強の分（テキストや過去問の時間）]。f=いまのステージの%に掛ける数（休むと減り、解くと戻る。完成したステージは減らない）
function life(D, ds, used, k) {
  const big = BIG(k), t = day(), o = { x: 0, f: 1, pk: 0, aff: 0, miss: 0, gone: false, back: 0, met: false };
  for (const d of ds) {
    const e = D[d], c = e ? e[0] + Math.floor(e[2] / 5) : 0;
    if (c) {
      o.met = true; o.miss = 0; if (o.gone && (o.back += c) >= RETN) { o.gone = false; o.back = 0; }
      if (!big) o.x = Math.min(lvX(k), o.x + e[0] * 10 + e[1] * 10 + e[2] * 5); o.pk = Math.max(o.pk, o.x); o.f = Math.min(1, o.f + c * .005); if (!o.gone) o.aff = Math.min(100, o.aff + Math.min(5, c));
    } else if (o.met && d < t && !used[d]) {
      o.miss++; if (o.miss > FREE) { o.x = Math.round(o.x * CUT); o.f *= CUT; }
      if (o.miss >= AWAY && !o.gone) { if (o.aff > 0) o.aff = Math.max(0, o.aff - HRT); else if (!big) { o.gone = true; o.back = 0; } }
    }
  }
  return o;
}
function ieS() {
  const days = Object.keys(G.log).filter(d => d <= day()).sort(), ds = [], used = chain().used, K = Object.fromEntries(IKEYS.map(k => [k, {}])), o = {}, P = ptsOf(), st = stAt(P.x); K.all = {};
  if (days.length) for (const d = new Date(days[0] + "T00:00"), t = day(); ;) { const s = dOf(d.getTime()); if (s > t) break; ds.push(s); d.setDate(d.getDate() + 1); }
  for (const d of days) for (const [i, r] of Object.entries(G.log[d])) { const s = i.split("|")[0], k = kidOf(s); for (const w of [k, isExamField(s) ? "main" : BK[k] ? "home" : "", inSt(s) ? "all" : ""]) if (w) { const e = K[w][d] ??= [0, 0, 0]; e[0] += r[1]; e[1] += r[2]; e[2] += Math.floor(Math.max(0, r[0] - r[1] * 120) / 60); } }
  const all = life(K.all, ds, used, "main");
  for (const k of IKEYS) {
    const v = life(K[k], ds, used, k), big = BIG(k), was = Math.max(Math.min(ieN(k), G.ie[gk(k)] || 0), big ? 1 : 0), w = v.miss >= 8 ? 3 : v.miss >= AWAY ? 2 : v.miss > FREE ? 1 : 0;
    if (big) { o[k] = { x: P.x, q: P.n, st, lv: st.s, met: v.met, aff: v.aff, gone: false, back: 0, miss: v.miss, down: all.miss > FREE ? "・減少中" : all.f < .995 ? "・回復中" : "", w, was, n: Math.max(was, (k === "home" ? homeN : mainN)(st)), to: st.end ? 100 : Math.min(99, Math.floor(st.f * all.f * 100 + 1e-6)), left: st.end ? 0 : Math.ceil(st.left) }; continue; }
    const x = v.x, lv = lvOf(k, x), top = lv >= lvM(k), lo = xpAt(k, lv), hi = top ? 0 : xpAt(k, lv + 1);
    o[k] = { x, lv, met: v.met, aff: v.aff, gone: v.gone, back: Math.max(0, RETN - v.back), miss: v.miss, down: v.miss > FREE ? "・減少中" : "", w, was, n: Math.max(was, v.met ? shOf(k, v.pk) : 0), to: top ? 100 : Math.max(0, Math.min(99, Math.floor((x - lo) / (hi - lo) * 100 + 1e-6))), left: top ? 0 : hi - x };
  }
  return o;
}
const refit = () => { if (G.ie.mainx || !Object.keys(G.ie).length) return; const s = ieS(); for (const k of IKEYS) { const o = G.ie[k === "home" ? "site" : k]; if (o) G.ie[gk(k)] = Math.max(1, Math.min(o, s[k].n)); } G.ie.mainx ??= 1; saveG(); };   // 前の名前の記録は、新しい速さに合わせて引きつぐ
// 育つ場面。家はステージごとに分けて、完成した姿を必ず1枚見せる
const grown = (s = ieS()) => IKEYS.filter(k => s[k].n > s[k].was && !s[k].gone).flatMap(k => { const l = []; let a = s[k].was; if (k === "home") for (const d of IE.HDONE) if (d > a && d < s[k].n) { l.push({ k, a, b: d }); a = d; } return [...l, { k, a, b: s[k].n }]; });
// 完成したステージの日付（dn+a〜o）と、それまでに解いた数（sc+a〜o）を残す
const markSt = (s = ieS()) => { const n = s.home.st.end ? STN : s.home.st.s - 1; let c = 0; for (let i = 0; i < n; i++) { const l = "abcdefghijklmnop"[i]; if (!G.ie["dn" + l]) { G.ie["dn" + l] = +day().replaceAll("-", ""); G.ie["sc" + l] = s.home.q; c = 1; } } if (c) saveG(); };
const seeN = k => Math.max(Math.min(ieN(k), G.ie[gk(k)] || 0), k === "main" || k === "home" ? 1 : 0);   // 画面に出す姿（育つ場面を見たあとの姿）
const lv_ = o => o.st ? `STAGE ${o.lv}` : `Lv.${o.lv}`, nxt = (k, o) => BIG(k) ? o.left ? `${o.to}%・あと${nf(o.left)}点` : STN + "軒すべて完成" : o.left ? `次まで ${nf(o.left)}` : "いちばん上のレベル", hrt = o => `<span class="hrt" role="img" aria-label="好感度 ${o.aff}（100まで）">${Array.from({ length: 5 }, (_, i) => `<i style="--h:${Math.max(0, Math.min(100, (o.aff - i * 20) * 5))}%"></i>`).join("")}</span>`;
const kidOf = s => CO_.find(k => (IW[k].s || BK[k]) === s), MOOD = { cool: "proud" };
function chara(m = "smile", size = 84, k = "main") { if (!seeN(k)) k = "main"; return IE.fig(k, seeN(k), MOOD[m] || m, Math.round(size * 1.16)); }
// いま解いている分野の仲間（まざっているときは、いえまる）
const who_ = () => { if (!R || !R.ids?.length) return "main"; const s = new Set(R.ids.map(i => WS[i] || subjOf(i))); const k = s.size === 1 && kidOf([...s][0]); return k && !ieS()[k].gone ? k : "main"; };
const say_ = (m, t, sub = "") => `<div class="sayb">${chara(m)}<p><b>${t}</b>${sub ? `<span class="sub">${sub}</span>` : ""}</p></div>`;

/* ===== 連続日数とお休みチケット。日ごとの記録から毎回計算する（2台で使っても食い違わない） =====
   7日続くたびに1枚（2枚まで）。休んだ日は自動で1枚使い、連続日数を守る */
function chain() {
  const ds = [...new Set([...Object.keys(G.log), ...Object.keys(S.log)])].filter(studied).sort(), t = day(), o = { run: 0, best: 0, tk: 0, used: {}, got: "" }; if (!ds.length) return o;
  for (const d = new Date(ds[0] + "T00:00"); ; d.setDate(d.getDate() + 1)) {
    const k = dOf(d); if (k > t) break;
    if (studied(k)) { o.run++; o.best = Math.max(o.best, o.run); if (o.run % 7 === 0 && o.tk < 2) { o.tk++; o.got = k; } }
    else if (k < t) { if (o.run && o.tk) { o.tk--; o.used[k] = 1; } else o.run = 0; }
  }
  return o;
}
streakG = () => chain().run;
const week7 = c => `<div class="wk7">${Array.from({ length: 7 }, (_, i) => { const d = day(i - 6), on = studied(d), u = c.used[d]; return `<span class="${on ? "on" : u ? "tk" : i === 6 ? "now" : ""}"><i>${on ? CHECK : u ? "休" : ""}</i>${"日月火水木金土"[new Date(d + "T00:00").getDay()]}<span class="sr">${on ? "勉強した" : u ? "お休みチケットを使った" : i === 6 ? "今日はまだ" : "休み"}</span></span>`; }).join("")}</div>`;

/* ===== 覚え具合 ===== */
const stq = r => r ? stage({ lv: r[0] }) : 0, stores = { s: () => G.c, q: () => G.q, cq: () => G.c, lc: () => G.c };
const sUnit = u => u.sids ??= (u.sq || "").split(",").filter(Boolean).flatMap(x => { const [k, n] = x.split(":"); return Array.from({ length: +n }, (_, i) => `${k.includes("-") ? k : u.id + "-" + k}#${i}`); });
const modeOf = (b, m) => b === "exam" ? (m === "q" ? "q" : "s") : m === "s" || !m ? "q" : m;   // 試験は一問一答と問題、ほかの教材は問題・用語
const idsOf = (b, m, u) => b === "exam" ? (m === "s" ? (u ? sUnit(BYID[u] || {}) : SUBJ.flatMap(s => units(s, "lec").flatMap(sUnit))) : m === "q" ? SUBJ.flatMap(s => [...units(s, "smart"), ...units(s, "select")].flatMap(uq)) : SUBJ.flatMap(s => units(s, "lec").flatMap(uq))) : (m === "q" ? WORK.q : WORK.c).filter(x => x.s === bookBy(b).s && (!u || x.u === u)).map(x => x.id);
// 段階ごとの数。c.w=覚えた割合の分子（たどり着いた一番上の段階で数えるので、まちがえても下がらない）
const tally = (ids, st) => { const c = [0, 0, 0, 0, 0]; c.w = 0; ids.forEach(i => { const r = st[i]; c[stq(r)]++; if (r) c.w += PT[G.pk[i] || r[0]]; }); return c; };
const counts0 = counts; counts = function (d) { const c = counts0(d); c.w = d.words.reduce((n, w) => n + (PT[rec(d, w)?.lv] || 0), 0); return c; };
const good = c => c[3] + c[4];                                     // ほぼ覚えた＋覚えた
// おまかせ: 忘れるころの問題 → 新しい問題 → 苦手な順、で組む（AIではなく決まりで選ぶ）
function omakase(ids, st, n) {
  const t = day(), due = ids.filter(i => st[i] && st[i][1] <= t).sort((a, b) => st[a][1] === st[b][1] ? st[a][0] - st[b][0] : st[a][1] < st[b][1] ? -1 : 1), nw = ids.filter(i => !st[i]), rest = ids.filter(i => st[i] && st[i][1] > t).sort((a, b) => st[a][0] - st[b][0]);
  const a = due.slice(0, nw.length ? Math.ceil(n * .6) : n); return shuffle([...a, ...nw, ...due.slice(a.length), ...rest].slice(0, n));
}
function choose(p, seen = new Set()) {
  let ids = idsOf(p.b, p.m, p.u); const st = stores[p.m](); if (p.m === "s" && p.f === "all") return pickS(ids, seen, G.set.size);
  if (p.b === "exam" && p.m === "q" && p.f === "all") { const by = SUBJ.map(s => shuffle(idsOf("exam", "q").filter(i => subjOf(i) === s && !st[i] && !seen.has(i))).slice(0, 10)); const due = ids.filter(i => st[i] && !seen.has(i)), mix = []; for (let i = 0; i < 10; i++) by.forEach(l => l[i] && mix.push(l[i])); return omakase([...due, ...mix], st, G.set.size); }
  if (p.m === "cq") ids = ids.filter(canCq);
  ids = ids.filter(i => !seen.has(i)); if (p.f === "bm") ids = ids.filter(i => G.fl[base(i)]); else if (p.f !== "all") ids = ids.filter(i => stq(st[i]) === +p.f);
  return p.m === "s" ? pickS(ids, seen, G.set.size, true) : p.f === "all" ? omakase(ids, st, G.set.size) : sizeUp(ids);
}
async function startBook(p, seen) {
  const ids = choose(p, seen); if (!ids.length) return go("book", { ...p, s: field(p.b), u: null, msg: "この条件で出せる問題はありません。" });
  G.last = ["book", p.b, p.m, p.u || "", p.f].join("|"); saveG();
  return open_(ids, { back: p.back || { name: "book", b: p.b, m: p.m, f: p.f, s: field(p.b) }, v: { s: "sb", q: "qz", cq: "cq", lc: "lc" }[p.m], bk: p, seen: seen || new Set(), scope: p.b === "exam" && !(p.m === "s" && p.u) ? null : idsOf(p.b, p.m, p.u), name: (p.b === "exam" ? BYID[p.u]?.u : p.u) || bookBy(p.b).n });
}
const field = b => b === "exam" || b === "eng" ? "" : bookBy(b).s;

/* ===== 1回分の流れ: 解く → まちがえた分をすぐ復習（全部できるまで）→ 結果 ===== */
let CATCH = null, LASTACT = null, REV = 0;   // REV=「復習する」から始めた印
const open0 = open_; open_ = function (ids, o) {
  if (CATCH) { CATCH.ids = ids; return; } if (!ids.length) return;
  const st = ["lc", "cq", "sb"].includes(o.v) ? G.c : G.q, scope = o.scope || ids;
  o = { ...o, st: o.v || "qz", scope, snap: tally(scope, st), n0: nToday(), ie0: ieS(), rev: REV, acc: 0, re: LASTACT, seen: o.seen || new Set(LASTACT?.seen || []) }; REV = 0; ids.forEach(i => o.seen.add(i)); return open0(ids, o);
};
const again_ = k => { const f = A[k]; A[k] = b => { const me = CATCH ? null : { k, d: { ...b?.dataset }, v: { ...view }, seen: b?.seen }; if (me && k === "go") { G.last = ["go", view.s, view.g || "smart", me.d.k].join("|"); saveG(); } LASTACT = me; try { return f(b); } finally { LASTACT = null; } }; };
["go", "todayNew", "ownGo", "cgo", "dueQ", "dueC"].forEach(again_);
// 同じ選び方で、まだ出していない次の分
function nextIds(o) {
  if (o.bk) return choose(o.bk, o.seen); if (!o.re || (o.re.k === "dueC" && !dueC().length) || (o.re.k === "todayNew" && quota() <= newToday())) return [];
  const v = view; CATCH = { ids: [] }; try { view = { ...o.re.v }; A[o.re.k]({ dataset: o.re.d, seen: o.seen }); return CATCH.ids.filter(i => !o.seen.has(i)); } catch (e) { return []; } finally { view = v; CATCH = null; }
}
const logT0 = logT; logT = (d, s, k, sec, n = 0, ok = 0) => (R ? R.rv : run?.rv) ? logT0(d, s, k, sec, 0, 0) : logT0(d, s, k, sec, n, ok);
const lap = () => { if (!R.rv) R.acc = (R.acc || 0) + (R.sec ?? spent(R.t, 180)); };
next_ = function () {
  stop(); if (R.look) return unlook(); if (R.v2 !== R.i + "/" + (R.rv || 0)) { R.v2 = R.i + "/" + (R.rv || 0); lap(); } R.sec = undefined;
  if (++R.i < R.ids.length) return ask_(view.name);
  if (!R.rv) { R.first = R.res; R.ids0 = R.ids; } R.bad = R.res.filter(r => !r.ok).map(r => r.id);
  if (R.bad.length) { view = { name: "rvw" }; render("same"); } else done_();
};
function done_() { const c = chain(); if (c.got === day() && G.tkS !== day()) { G.tkS = day(); saveG(); view = { name: "ticket", c }; return render("same"); } toRes(); }
function toRes() { markSt(); const o = R || run, g = o.gv ? [] : grown(); if (g.length) { o.gv = 1; view = { name: "grow", g, to: "res" }; return render("same"); } if (run && !R) { run.res = run.first || run.res; view = { name: "result" }; } else { R.res = R.first || R.res; R.ids = R.ids0 || R.ids; view = { name: "qres" }; } FX = 1; render("same"); }
let FX = 0;
// 英語・自分の単語帖も同じ流れ
const begin0 = begin; begin = function (items, src) { R = null; const d = src.id ? deckOf(src.id) : null; begin0(items, src); Object.assign(run, { acc: 0, n0: nToday(), ie0: ieS(), rev: REV, snap: d ? null : null, d }); REV = 0; if (d) run.snap = snapW ?? counts(d); snapW = null; if (src.id) { G.last = ["deck", src.id, src.kind, src.type].join("|"); saveG(); } };
let snapW = null;
next = function () {
  stop(); if (++run.i < run.items.length) return ask(); if (!run.rv) run.first = run.res; run.bad = run.res.filter(r => !r.ok).map(({ d, w }) => ({ d, w }));
  if (run.bad.length) { view = { name: "rvw" }; render("same"); } else done_();
};
A.next = () => next();
const grade1 = grade; grade = function (d, w, ok, quick) { if (run && !run.rv) run.acc = (run.acc || 0) + spent(run.q?.t || Date.now(), 60); const ms = Date.now() - (run?.q?.t || Date.now()); grade1(d, w, ok, quick); if (run?.rv && S.log[day()] > 1) { S.log[day()]--; save(); } if (view.name === "quiz") cheer(ok, ms < 1600 ? 2 : ms < 3200 ? 1 : 0); };

/* ほめ言葉と連続正解 */
function cheer(ok, sp) {
  const c = G.cb; c.n = ok ? c.n + 1 : 0; c.b = Math.max(c.b, c.n); saveG(); if (!ok) return;
  document.querySelectorAll(".cheer").forEach(e => e.remove()); const e = document.createElement("div"); e.className = "cheer ch_" + sp; e.setAttribute("aria-hidden", "true");
  e.innerHTML = `<b>${["Good", "Great", "Excellent"][sp]}</b>${c.n > 1 ? `<span>${c.n} COMBO</span>` : ""}`; document.body.append(e); setTimeout(() => e.remove(), 1200);
}
const pick0 = pickA; pickA = function (v) { const was = R.done; pick0(v); if (!was && R.done) { const q = item(R.ids[R.i]), base_ = 4 + (strip(q.q + (q.o || []).join("")).length) / 11; cheer(R.ok, R.sec < base_ * .55 ? 2 : R.sec < base_ ? 1 : 0); } };

/* ===== 用語の4択 ===== */
const body = c => c.t_ ??= strip(c.b).replace(/\s+/g, " ").trim().replace(/^(.{20,}?)【正しい記述】.*$/, "$1");
const ODD = /おける[のはをがに、]|[^ぁ-ん]をする(こと|た|と)|をを|[、にの]を|[をが]の[一-龠]/, SENT = /[。？?]|(こと|する|した|ない|とき|である|場合|か)$/;   // 元の教材で語が抜けた文と、文の形の見出しは4択に使わない
const DULL = /ポイント|について|まとめ|^[（(]?\d|この単元|正しい記述|その他|概要/;
const canCq = id => { const c = card_(id); return !!c && (c.w_ || (!DULL.test(c.w) && c.w.length <= 40 && !SENT.test(c.w) && body(c).length >= 20 && !ODD.test(body(c)) && shown(c).replace(/[◯\s、。・（）()]/g, "").length >= 15)); };
function opts_(id) {
  if (R.oid === id) return R.opts; const c = card_(id), u = unitKey(id), all = (c.w_ ? WORK.c.filter(x => x.s === c.s).map(x => x.id) : (window.EX["c_" + CODE[subjOf(id)]] || []).map(x => x.id)).filter(i => i !== id && canCq(i));
  const same = all.filter(i => unitKey(i) === u), other = all.filter(i => unitKey(i) !== u), pool = c.w_ ? [...shuffle(same), ...shuffle(other)] : [...shuffle(other), ...shuffle(same)], out = [id];
  const tail = w => w.split(" › ").pop(), hitW = (a, b) => { a = tail(a); b = tail(b); return a.includes(b) || b.includes(a); };
  for (const i of pool) { if (out.length === 4) break; const x = card_(i); if (!out.some(o => hitW(card_(o).w, x.w) || shown(card_(o)) === shown(x))) out.push(i); }
  R.oid = id; R.dir = G.set.cdir; return R.opts = shuffle(out);
}
// カードの問いかけ。「この単元のポイント」のような見出しは、何の単元かを添えて聞く
const askC = (c, id) => { const u = BYID[id.split("-")[0]]; return c.law_ ? "この条文には、何が書いてありますか。" : !c.w_ && DULL.test(c.w) ? `「${esc(u ? u.u : c.u)}」について、次の内容を思い出してください。` : "次の用語の意味を、思い出してください。"; };
const cut_ = (t, n) => t.length > n ? t.slice(0, n) + "…" : t;
// 答えの手がかりになるので、用語と3文字以上重なる言葉は伏せる
const mask = c => c.m_ ??= (() => {
  const w = c.w.split(" › ").pop().replace(/[（(].*$/, "").trim(); const b = body(c).replace(/^よみ\s*[：:][^。]*。\s*/, ""); let t = w.length > 1 ? b.split(w).join("◯◯") : b;   // 読みがなは答えが分かるので、選択肢には出さない
  for (let n = Math.min(14, c.w.length); n > 2; n--) for (let i = 0; i + n <= c.w.length; i++) { const p = c.w.slice(i, i + n); if (/[一-龠ァ-ヶA-Za-z0-9]/.test(p) && !/[◯›\s]/.test(p) && t.includes(p)) t = t.split(p).join("◯◯"); }
  return t.replace(/(◯◯[のやと・]?)+(?=◯◯)/g, "");
})();
const shown = c => cut_(mask(c), 84);
function gradeC(id, ok, quick, sec) { const r = G.c[id], t = day(), lv = !ok ? 1 : !r ? (quick ? 3 : 2) : r[1] <= t ? (quick ? Math.min(6, r[0] + 1) : Math.max(2, r[0])) : Math.max(2, r[0]); keepPk(id, r, lv); if (!(r && ok && r[1] > t && r[0] >= lv)) G.c[id] = [lv, day(DAYS[lv])]; addUnit(id, sec); logT(t, subjOf(id), "単語・用語", sec, 1, ok ? 1 : 0); saveG(); }
A.cqA = b => { if (R.done || !settled_()) return; const id = R.ids[R.i], v = +b.dataset.v, ok = R.opts[v] === id; R.done = true; R.pick = v; R.ok = ok; R.sec = spent(R.t, 180); gradeC(id, ok, R.sec < 9, R.sec); R.res.push({ id, ok }); cheer(ok, R.sec < 4 ? 2 : R.sec < 9 ? 1 : 0); render(); $("#live").textContent = ok ? "正解" : "正解は " + card_(id).w; $('[data-a="nextQ"]')?.focus({ preventScroll: true }); if (ok && G.set.anext) later(() => next_(), 1300); };

Object.assign(V, {
  cq() {
    const id = R.ids[R.i], c = card_(id), o = opts_(id), d = R.done, m = R.dir === "m", u = BYID[id.split("-")[0]];
    const row = (i, j) => { const x = card_(i), k = !d ? "" : i === id ? "ok" : j === R.pick ? "ng" : "dim"; return `<button class="ch ${k}" data-a="cqA" data-v="${j}" ${d ? "disabled" : ""}><span class="no">${j + 1}</span><span class="tx">${esc(m ? x.w.split(" › ").pop() : shown(x))}</span>${k === "ok" ? `<span class="ic">${CHECK}</span><span class="sr">正解</span>` : k === "ng" ? `<span class="ic">${CROSS}</span><span class="sr">あなたの答え</span>` : ""}</button>`; };
    return xh("", mkBtn(id)) + `<h1 class="sr" tabindex="-1">${R.i + 1}問目</h1><div class="qx"><p class="cnt">${R.i + 1} / ${R.ids.length}　${esc(u ? uName(u) : c.s + "・" + c.u)}</p>${m ? `<p class="ask_">この説明に当てはまる用語は、どれですか。</p><div class="rich" style="margin-top:8px">${esc(cut_(mask(c), 240))}</div>` : `<p class="ask_">${c.w_ ? "次の用語の意味は、どれですか。" : "次の項目の説明は、どれですか。"}</p><div class="word mid" style="text-align:left">${esc(c.w)}</div>`}</div><div class="chs">${o.map(row).join("")}</div>` +
      (d ? `<section class="exp"><h3><span class="mk ${R.ok ? "" : "n"}">${R.ok ? CHECK : CROSS}</span>${esc(c.w)}</h3><div class="rich">${c.b}</div>${newLaw(c)}${lawChips(id, c)}${c.w_ ? srcOf(c) : ""}</section><div class="stick"><button class="btn main" data-a="nextQ">次へ</button></div>` : `<p style="text-align:center;margin-top:14px"><button class="btn plain" data-a="cqA" data-v="-1">わからない</button></p>`);
  },
  // 結果の前にはさむ、まちがえた分の復習
  rvw() {
    const w = !R, n = w ? run.bad.length : R.bad.length, rd = (w ? run.rv : R.rv) || 0, lc = w || R.st !== "qz";
    const it = w ? run.bad.map(x => [x.w.w, x.w.m]) : R.bad.map(i => { if (lc) { const c = card_(i); return [c.w.split(" › ").pop(), body(c)]; } const q = item(i); return [strip(q.lb ? q.q.split("</b></p>").pop() : q.q), q.k === "tx" ? strip(q.a) : q.k === "ox" ? "答え " + ansT(q) : `答え ${q.o?.length && !q.a2 ? strip(q.o[q.a - 1]) : ansT(q)}`]; });
    return `<header class="nav"><button class="gb" data-a="quit2" aria-label="やめる">${CLOSE}</button></header><h1 class="sr" tabindex="-1">復習</h1>${say_(rd ? "fight" : "smile", rd ? `あと${n}つ。覚えきるまで、もう少しです` : `もう一度やって、${n}つを覚えます`, "まちがえた直後にもう一度やると、残りやすくなります。")}
      <div class="rvc ${lc && R?.st !== "sb" ? "" : "one"}">${it.map(([a, b]) => `<div><b>${esc(cut_(a, lc && R?.st !== "sb" ? 40 : 90))}</b><span>${esc(cut_(b, lc ? 60 : 80))}</span></div>`).join("")}</div>
      <div class="stick"><button class="btn main glow" data-a="rvGo">復習を始める</button><button class="btn plain" data-a="rvSkip">結果画面へ</button></div>`;
  },
  ticket() { const c = view.c; return `<div class="tkp"><h1 tabindex="-1">${c.run}日続きました</h1>${chara("joy", 132)}<div class="tkc"><span class="sub">お休みチケット</span><b>1枚</b></div><p>${esc(nm())}おめでとうございます。勉強を休んだ日に自動で1枚使い、連続日数を守ります。</p><p class="sub">持っている枚数 ${c.tk}枚（2枚まで。7日続くごとに1枚）</p><button class="btn main" data-a="tkOk">受け取る</button></div>`; },
  result() {
    const o = run, d = o.d; return resPage({ n: o.res.length, list: o.res.map(r => ({ k: "w", id: `w:${r.d.id}/${r.w.id}`, t: r.w.w, sub: r.w.m, ok: r.ok, d: r.d, w: r.w })), acc: o.acc, name: d?.name || "復習", c: d ? counts(d) : null, snap: d ? o.snap : null, unit: "語", more: nextItems().length ? Math.min(nextItems().length, S.set.size) : 0, moreA: "more", exit: "exit", again: "retry" });
  },
  qres() {
    if (R.ex) return exRes(); const lc = R.st !== "qz", st = lc ? G.c : G.q; R.nx ??= nextIds(R);
    return resPage({ n: R.res.length, list: R.res.map(r => { const q = lc ? card_(r.id) : item(r.id); return { k: lc ? "c" : "q", id: r.id, t: lc ? cut_(q.w, 70) : cut_(strip(q.lb ? q.q.split("</b></p>").pop() : q.q), 60), sub: lc ? cut_(body(q), 46) + (r.un ? "（明日もう一度）" : "") : [q.t || q.u || "", r.un ? "自信がなかった（明日もう一度）" : ""].filter(Boolean).join("・"), ok: r.ok }; }), acc: R.acc, name: R.scope.length <= R.ids.length ? `今回の${R.ids.length}${lc && R.st !== "sb" ? "枚" : "問"}` : R.name || (R.back?.s && (R.back.name === "qsub" || R.back.name === "csub") ? R.back.s : "今回の問題"), c: tally(R.scope, st), snap: R.snap, unit: lc && R.st !== "sb" ? "枚" : "問", more: R.nx.length, moreA: "moreQ", exit: "quit", again: "again" });
  }
});
const LINES = { a: ["完ぺきです", "お見事です", "文句なしの出来です", "すばらしい集中力です"], b: ["いい調子です", "着実に進んでいます", "力がついてきました"], c: ["ここからが伸びどころです", "向き合えたことが前進です", "復習までやりきりました"] };
function resPage(o) {
  const ok = o.list.filter(x => x.ok).length, ng = o.n - ok, r = o.n ? ok / o.n : 0, t = r === 1 ? "a" : r >= .6 ? "b" : "c", tot = nToday(), goal = G.set.goal, was = (R || run).n0 ?? tot, left = Math.max(0, goal - tot), all = o.c?.reduce((a, b) => a + b, 0) || 0, line = (R || run).line ??= any(LINES[t]);
  const row = x => `<div class="li rl"><button class="t" data-a="peek" data-k="${x.k}" data-i="${esc(x.id)}"><b>${esc(x.t)}</b>${x.sub ? `<span class="sub">${esc(x.sub)}</span>` : ""}</button>${x.k === "w" && x.d.lang && canSpeak ? `<button class="gi" data-a="sayW" data-i="${esc(x.id)}" aria-label="音声">${SOUND}</button>` : ""}${stBtn(x.k, x.id)}${mkBtn(x.k === "q" ? base(x.id) : x.id, 1)}</div>`;
  const part = (h, l) => l.length ? `<h2>${h}<span class="sub">　${l.length}${o.unit}</span></h2><div class="group">${l.map(row).join("")}</div>` : "";
  return `<header class="nav"><button class="gb" data-a="${o.exit}" aria-label="閉じる">${CLOSE}</button></header><div class="resh">${chara({ a: "cool", b: "joy", c: "fight" }[t], 104, who_())}<h1 tabindex="-1">${esc(nm())}${line}</h1></div>
    <section class="group pad res3"><div><b><span data-cnt="${ok}">${ok}</span><small> / ${o.n}</small></b><span class="sub">わかった数</span></div><div><b>${mmss(o.acc || 0)}</b><span class="sub">解答時間</span></div><div><b><span data-cnt="${tot}" data-from="${was}">${tot}</span></b><span class="sub">今日の累計</span></div></section>
    <section class="group pad"><p class="gl">${left ? `<span>今日の目標まで、あと<b>${left}</b>問</span>` : `<b>今日の目標を達成しました</b>`}<span class="sub">${tot} / ${goal}問</span></p><span class="fat"><i data-g="goal" data-from="${Math.min(100, was / goal * 100)}" style="--v:${Math.min(100, tot / goal * 100)}"></i></span></section>
    ${o.c && all ? `<section class="group pad"><p class="gl"><b>${esc(o.name)}</b><span class="sub">${all > 300 ? `解いた ${nf(all - o.c[0])} / ${nf(all)}問` : `<span data-cnt="${pct(o.c.w, all)}" data-from="${pct((o.snap || o.c).w, all)}">${pct(o.c.w, all)}</span>%`}</span></p><span class="fat gr"><i data-g="bk" data-from="${o.snap ? o.snap.w / all * 100 : 0}" style="--v:${o.c.w / all * 100}"></i></span><div class="st5">${[4, 3, 2, 1].map(i => { const df = o.snap ? o.c[i] - o.snap[i] : 0; return `<span><i class="s${i}"></i>${STAGES[i]}<b>${o.c[i]}</b>${df ? `<em class="${(i > 2) === (df > 0) ? "up" : "dn"}">${df > 0 ? "+" : ""}${df}</em>` : ""}</span>`; }).join("")}</div></section>` : ""}
    ${gainP((R || run).ie0)}
    <div class="rbtn">${(R || run).rev && dueN() ? `<button class="btn blue glow" data-a="revGo">次の復習へ（残り${nf(dueN())}問）</button>` : ""}${o.more ? `<button class="btn main glow" data-a="${o.moreA}">次の${o.more}${o.unit}へ進む</button>` : ""}${ng ? `<button class="btn blue" data-a="${o.again}">まちがえた${ng}${o.unit}を復習</button>` : ""}<button class="btn ${o.more || (R || run).rev && dueN() ? "plain" : "main"}" data-a="${o.exit}">終わる</button></div>
    ${part("わからなかった", o.list.filter(x => !x.ok))}${ng ? `<button class="btn" style="margin-top:12px" data-a="mkAll">${ng}${o.unit}をブックマークに入れる</button>` : ""}${part("わかった", o.list.filter(x => x.ok))}<p class="note">右の札を押すと、覚え具合を「苦手」と「覚えた」で切り替えられます。</p>`;
}

// 結果に出す経験値。その回で動いた仲間だけ
function gainP(a) {
  if (!a) return ""; const b = ieS(), l = ["home", ...CO_].filter(k => Math.abs(b[k].x - a[k].x) > 1e-9 || a[k].gone !== b[k].gone); if (!l.length) return "";
  return `<h2>ステージと経験値</h2><section class="group pad gn">${l.map(k => { const p = a[k], q = b[k], d = q.x - p.x, up = q.lv > p.lv, h = k === "home"; return `<div class="gnr ${h ? "stg" : ""}">${h ? IE.home(seeN(k), 64) : `<span class="${q.gone ? "sil" : ""}">${IE.fig(k, Math.max(1, seeN(k)), up ? "joy" : "smile", 58)}</span>`}<div><p class="gl"><b>${h ? "" : ieNm(k) + "　"}${lv_(q)}${up ? `<em class="lvu">${h ? "次のステージへ" : "レベルアップ"}</em>` : ""}</b><span class="sub">${h ? `<span class="pc" data-cnt="${q.to}" data-from="${up ? 0 : Math.min(p.to, q.to)}">${q.to}</span>%　` : ""}${d >= 0 ? "+" : ""}${nf(d)}${h ? "点" : ""}</span></p><span class="fat ${h ? "gr" : ""}"><i data-g="gn_${k}" data-from="${up ? 0 : Math.min(p.to, q.to)}" style="--v:${q.to}"></i></span>${h ? `<p class="sub">${q.left ? `「${IE.HNAME[q.lv - 1]}」の完成まで、あと${nf(q.left)}点` : STN + "軒すべて完成しました"}</p>` : p.gone && !q.gone ? '<p class="sub"><b>帰ってきました</b></p>' : q.gone ? `<p class="sub">あと${q.back}問で帰ってきます</p>` : q.aff > p.aff ? `<p class="sub">好感度 +${q.aff - p.aff}</p>` : ""}</div></div>`; }).join("")}</section>`;
}

/* 覚え具合の札・ブックマーク・下のお知らせ */
const recOf = (k, id) => { if (k === "q") return G.q[id]?.[0]; if (k === "c") return G.c[id]?.[0]; const [d, w] = id.slice(2).split(/\/(.*)/s); return S.prog[d]?.[w]?.lv; };
const stBtn = (k, id) => { const s = stage(recOf(k, id) && { lv: recOf(k, id) }); return `<button class="stb s_${s}" data-a="stT" data-k="${k}" data-i="${esc(id)}" aria-label="覚え具合 ${STAGES[s]}。押すと切り替え">${STAGES[s]}</button>`; };
A.stT = b => { const { k, i } = b.dataset, up = recOf(k, i) <= 4, lv = up ? 5 : 1, due = day(DAYS[lv]); if (k !== "w") G.pk[i] ??= recOf(k, i) || 1; if (k === "q") { if (!G.q[i]) return; G.q[i][0] = lv; G.q[i][1] = due; } else if (k === "c") G.c[i] = [lv, due]; else { const [d, w] = i.slice(2).split(/\/(.*)/s); (S.prog[d] ??= {})[w] = { lv, due }; save(); } saveG(); render(); toast(up ? "「覚えた」にしました" : "「苦手」にしました。今日の復習に出ます"); };
const mkBtn = (id, sm) => `<button class="${sm ? "gi" : "gb"} mkb" data-a="mk" data-i="${esc(id.startsWith("w:") ? id : base(id))}" aria-pressed="${!!G.fl[base(id)]}" aria-label="ブックマーク">${MARK}</button>`;
const setMk = (id, on) => { if (on) G.fl[id] = 1; else delete G.fl[id]; saveG(); document.querySelectorAll(`[data-a=mk][data-i="${CSS.escape(id)}"]`).forEach(x => x.setAttribute("aria-pressed", on)); };
A.mk = b => { const id = b.dataset.i.startsWith("w:") ? b.dataset.i : base(b.dataset.i), on = !G.fl[id]; setMk(id, on); toast(on ? "ブックマークに入れました" : "ブックマークから外しました", () => setMk(id, !on)); };
A.flag = () => { const id = base(R.ids[R.i]), on = !G.fl[id]; keepMemo(); setMk(id, on); render(); toast(on ? "ブックマークに入れました" : "ブックマークから外しました", () => { setMk(id, !on); render(); }); };
A.mkAll = () => { const l = (R ? R.res.filter(r => !r.ok).map(r => base(r.id)) : run.res.filter(r => !r.ok).map(r => `w:${r.d.id}/${r.w.id}`)).filter(i => !G.fl[i]); l.forEach(i => G.fl[i] = 1); saveG(); render(); toast(l.length ? `${l.length}件をブックマークに入れました` : "すべて入っています", l.length ? () => { l.forEach(i => delete G.fl[i]); saveG(); render(); } : null); };
let toT = 0; const tst = document.createElement("div"); tst.id = "toast"; tst.setAttribute("role", "status"); tst.hidden = true; document.body.append(tst);
function toast(t, undo) { clearTimeout(toT); tst.innerHTML = `<span>${esc(t)}</span>${undo ? "<button>取り消す</button>" : ""}`; ($("#sheet").open ? $("#sheet") : document.body).append(tst); tst.hidden = false; if (undo) tst.querySelector("button").onclick = () => { undo(); tst.hidden = true; }; toT = setTimeout(() => tst.hidden = true, 4000); }
const srcOf = q => `<p class="sub" style="margin-top:14px">${q.chk ? '<span class="pill w">要確認</span> 時期や窓口で変わる内容です。使う前に確かめてください。<br>' : ""}出典 ${/^https?:\/\//.test(q.src) ? `<a href="${esc(q.src)}" target="_blank" rel="noopener">${esc(q.by || new URL(q.src).hostname)}</a>` : esc(q.src.replace("ナレッジ/", ""))}</p>`;
function sheet(t, h) { const g = $("#sheet"); g.querySelector("b").textContent = t; g.querySelector(".in2").innerHTML = h; if (!g.open) g.showModal(); g.querySelector(".in2").scrollTop = 0; }
$("#sheet").addEventListener("click", e => { const b = e.target.closest(".in2 [data-a]"); if (b) A[b.dataset.a](b); });

Object.assign(A, {
  rvGo: () => { if (R) { Object.assign(R, { ids: shuffle(R.bad), i: 0, res: [], rv: (R.rv || 0) + 1, oid: null, v2: "" }); ask_(R.st); } else { Object.assign(run, { items: shuffle(run.bad), i: 0, res: [], rv: (run.rv || 0) + 1 }); ask(); } },
  rvSkip: () => done_(), tkOk: () => toRes(), quit2: () => R ? quit() : A.exit(),
  moreQ: () => { const o = R; if (o.bk) return startBook(o.bk, o.seen); const ids = o.nx; if (ids?.length) { LASTACT = { ...o.re, seen: o.seen }; try { open_(ids, { back: o.back, v: o.st, name: o.name, scope: o.scope?.length > o.ids.length ? o.scope : undefined }); } finally { LASTACT = null; } } },
  again: () => { const o = R; REV = o.rev || 0; open_(shuffle(o.res.filter(r => !r.ok).map(r => r.id)), { back: o.back, v: o.ex ? "qz" : o.st, name: o.name, scope: o.ex ? null : o.scope }); },
  peek: b => { const { k, i } = b.dataset; if (k === "q") return A.review(b); if (k === "w") { const [d, w] = i.slice(2).split(/\/(.*)/s), x = deckOf(d)?.words.find(y => y.id === w); return x && sheet(x.w, `<p class="mean_">${esc(x.m)}</p>${ex(x)}`); } const c = card_(i); sheet(c.s_ ? "正しい文" : c.w, `<div class="rich">${c.b}</div>${newLaw(c)}${c.w_ ? srcOf(c) : ""}`); },
  sayW: b => { const [d, w] = b.dataset.i.slice(2).split(/\/(.*)/s), x = deckOf(d); speak(x.words.find(y => y.id === w).w, x.lang); },
  exit: () => { const s = run.src; s.back ? go(s.back) : s.id ? go("deck", { id: s.id, type: s.type }) : go("top"); },
  // 教材
  book: b => go("book", { b: b.dataset.i, s: field(b.dataset.i) }), bm_: b => { view.m = b.dataset.v; view.f = "all"; view.msg = ""; render(); }, bf: b => { view.f = b.dataset.v; view.msg = ""; render(); },
  bGo: b => startBook({ b: view.b, m: modeOf(view.b, view.m), u: b.dataset.u || "", f: view.f || "all" }), cdir: b => { G.set.cdir = b.dataset.v; saveG(); render(); },
  fav: () => { const i = view.b, on = !G.fb[i]; if (on) G.fb[i] = 1; else delete G.fb[i]; saveG(); render(); toast(on ? "お気に入りに入れました" : "お気に入りから外しました"); },
  wsub: b => { const k = bookOf(b.dataset.s).id; go("book", { b: k, s: field(k) }); }, home: () => go("home"),
  qhome: async () => { if (!await leaveOwn()) return; if (view.name === "qsub") go("book", { b: "exam", s: "" }); else go("qhome"); }, omaS: () => { const s = view.s, ids = [...units(s, "smart"), ...units(s, "select")].flatMap(uq); G.last = ["omaS", s].join("|"); saveG(); open_(omakase(ids, G.q, G.set.size), { back: { ...view, msg: "" }, name: s, scope: ids }); },
  marks: () => go("marks"), mkGo: b => { const m = marks(), k = b.dataset.k, back = { name: "marks" }; if (k === "w") { const it = m.w.map(i => { const [d, w] = i.slice(2).split(/\/(.*)/s); return { d: deckOf(d), w: deckOf(d)?.words.find(x => x.id === w) }; }).filter(x => x.w); begin(shuffle(it).slice(0, S.set.size), { id: null, kind: "all", type: "quiz", seen: new Set(), back }); } else open_(k === "s" ? pickS(m.s.map(sNext), new Set(), G.set.size, true) : sizeUp(k === "c" ? m.c.filter(i => POOL[i]?.w_) : m[k]), { back, v: { q: "qz", s: "sb", c: "lc" }[k] }); }, flagged: () => go("marks"),
  resume: () => resumeLast(), goal: b => { G.set.goal = +b.dataset.v; saveG(); render(); }, anext: () => { G.set.anext = !G.set.anext; saveG(); render(); }
});
again_("omaS");
document.addEventListener("change", e => { if (e.target.id === "nm_") { G.set.name = e.target.value.trim().slice(0, 12); saveG(); toast("呼び名を保存しました"); } if (e.target.id === "nco") { view.co = e.target.value; render(); } });
// 単語帖のトップは、教材のページにまとめた
const goA = go; go = function (n, o = {}) { if (typeof n === "object") return goA(n.name, n); if (n === "home") { const c = view.name === "csub", b = c ? bookOf(view.s).id : "eng"; return goA("book", { b, s: field(b), m: c ? "lc" : undefined, ...o }); } return goA(n, o); };
function lastOf() {
  const [t, a, b, c, d] = G.last.split("|"); if (t === "book" && BOOKS.some(x => x.id === a) && stores[b]) return { t: (a === "exam" ? BYID[c]?.u : c) || bookBy(a).n, sub: `${bookBy(a).n}・${{ s: "一問一答", q: "問題", cq: "用語の4択", lc: "用語のカード" }[modeOf(a, b)]}`, f: () => startBook({ b: a, m: modeOf(a, b), u: c, f: d === "bm" ? "bm" : "all" }) };
  if (t === "go" && SUBJ.includes(a)) return { t: a, sub: "一級建築士・" + ({ smart: "○×", limb: "肢別", select: "4択", past: "過去問", more: "ほか" }[b] || ""), f: async () => { if (b === "limb") try { await load("q_" + CODE[a]); } catch (e) {} view = { name: "qsub", s: a, g: b }; CATCH = { ids: [] }; let n = 0; try { A.go({ dataset: { k: c } }); n = CATCH.ids.length; } finally { CATCH = null; } if (n) A.go({ dataset: { k: c } }); else go("qsub", { s: a, g: b, msg: "この条件の問題は終わりました。" }); } };
  if (t === "omaS" && SUBJ.includes(a)) return { t: a, sub: "一級建築士・おまかせ", f: () => { view = { name: "qsub", s: a, g: "smart" }; A.omaS(); } };
  if (t === "sSub" && SUBJ.includes(a)) return { t: a, sub: "一級建築士・一問一答", f: () => { view = { name: "csub", s: a }; A.sSub(); } };
  if (t === "deck" && deckOf(a)) return { t: deckOf(a).name, sub: c === "card" ? "カードめくり" : "4択テスト", f: () => { const s = { id: a, kind: pick(deckOf(a), b).length ? b : "all", type: c === "card" ? "card" : "quiz" }; start(s); } };
  return null;
}
function resumeLast() { if (G.exd) return A.exResume(); lastOf()?.f(); }
// 復習中の色と札、数字の動き、紙吹雪、ニュースの数
const renderA = render; render = function (dir) {
  renderA(dir); if (!SES.includes(view.name) || ["result", "qres", "rvw", "ticket", "grow"].includes(view.name)) document.querySelectorAll(".cheer").forEach(e => e.remove()); const rv = view.name === "rvw" || !!(SES.includes(view.name) && !["result", "qres", "ticket", "grow", "ex"].includes(view.name) && (R ? R.rv && !R.look : run?.rv)); document.documentElement.classList.toggle("rv", rv); if (dir && ["rvw", "qres", "ticket", "grow"].includes(view.name)) $("#app h1")?.focus({ preventScroll: true });
  if (rv && view.name !== "rvw") $("#app .cnt")?.insertAdjacentHTML("beforebegin", `<span class="pill rvp">さっきまちがえた${R && R.st === "qz" ? "問題" : R && R.st === "sb" ? "文" : "言葉"}</span>`);
  const n = NEWS.items.filter(x => !G.nr[x.id]).length, t = tabs.querySelector("[data-t=news]"); let bd = t.querySelector(".bdg"); if (n) { if (!bd) t.append(bd = Object.assign(document.createElement("span"), { className: "bdg" })); bd.textContent = n > 99 ? "99+" : n; bd.setAttribute("aria-label", `未読${n}件`); } else bd?.remove();
  if (dir && !still.matches) document.querySelectorAll("#app [data-cnt]").forEach(e => { const b = +e.dataset.cnt, a = +(e.dataset.from ?? 0), n = +(e.dataset.d || 0), t0 = performance.now(); if (a === b) return; const f = t => { const p = Math.max(0, Math.min(1, (t - t0) / 800)); e.textContent = (a + (b - a) * (1 - (1 - p) ** 3)).toFixed(n); if (p < 1 && e.isConnected) requestAnimationFrame(f); else e.textContent = b.toFixed(n); }; e.textContent = a.toFixed(n); requestAnimationFrame(f); setTimeout(() => e.textContent = b.toFixed(n), 1000); });
  // 答えたあとに、いえまるか分野の仲間が、よろこぶ・考える
  if (R && ["sb", "qz", "cq", "lc"].includes(view.name)) { const m = $("#app .nav .mkb"); if (m && !$("#app .rpb")) m.insertAdjacentHTML("beforebegin", `<button class="gb rpb" data-a="rep" aria-pressed="${G.rp.some(r => r.q === R.ids[R.i] && !r.st)}" aria-label="おかしい所を報告する">${FLAG}</button>`); }
  whyShow(); tmShow(); jrShow();
  if (R?.done && ["sb", "qz", "cq"].includes(view.name) && !R.look) { const h = $("#app .exp h3"); if (h && !h.querySelector(".chara")) h.insertAdjacentHTML("beforeend", `<span class="rk">${chara(R.ok ? "joy" : "think", 62, who_())}</span>`); const e = h?.parentNode, id = R.ids[R.i], g = (view.name === "qz" ? G.q : G.c)[id], n = g && daysTo(g[1]); if (e && g && !e.querySelector(".nxr")) h.insertAdjacentHTML("afterend", `<p class="nxr">${n > 0 ? `次の復習は${n === 1 ? "明日" : n + "日後"}` : "今日、もう一度復習します"}</p>`); }
  if (view.name === "grow" && !still.matches && dir) confetti();
  if (FX && ["result", "qres"].includes(view.name)) { FX = 0; const l = (R || run).res, r = l.filter(x => x.ok).length / l.length; if ((r >= .6 || (R || run).rv) && !still.matches) confetti(); }
};
function confetti() { const b = document.createElement("div"); b.className = "conf"; b.setAttribute("aria-hidden", "true"); const c = ["#ff9500", "#34c759", "#0a84ff", "#ff5f8f", "#ffd60a", "#7a5cff"]; b.innerHTML = Array.from({ length: 54 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 6]};--x:${Math.random() * 120 - 60}px;--r:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * .5}s;animation-duration:${1.6 + Math.random() * 1.4}s"></i>`).join(""); document.body.append(b); setTimeout(() => b.remove(), 3800); }
document.addEventListener("keydown", e => { if (view.name !== "cq" || $("#dlg").open || $("#sheet").open || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (!R.done && /^[1-4]$/.test(e.key) && R.opts[e.key - 1]) A.cqA({ dataset: { v: e.key - 1 } }); else if (R.done && e.key === "Enter" && e.target.tagName !== "BUTTON") A.nextQ(); });

/* ===== 教材の棚・教材のページ・ブックマーク ===== */
const cover = b => { const h = HUE[b.s], ids = b.id === "eng" ? null : [...idsOf(b.id, "q"), ...idsOf(b.id, b.id === "exam" ? "s" : "lc")], cs = ids ? [tally(ids, { ...G.c, ...G.q })] : decks().map(counts), all = ids ? ids.length : decks().reduce((n, d) => n + d.words.length, 0), did = all - cs.reduce((n, c) => n + c[0], 0), p = all ? did / all * 100 : 0; return `<button class="cov" style="--tc:${h[0]};--td:${h[1]}" data-a="book" data-i="${b.id}"><span class="cv"><span class="tg">${b.tag}</span>${G.fb[b.id] ? `<span class="fv">${STAR}</span>` : ""}${I(h[2])}<b>${b.n}</b></span><span class="sub">${b.d}</span><span class="cp"><span class="thin" style="display:block;--acc:${h[0]}"><i style="--v:${p}"></i></span><span class="sub">${nf(did)} / ${nf(all)}</span></span></button>`; };
const rp = p => `<span class="r2">${p < 100 ? p2(p) : 100}<small>%</small></span>`;
// 丸。解いた分に、覚え具合の色を付ける（数が少なくても見えるように、1つの色は最低0.8%の幅）
const arc = c => { const n = c.reduce((a, b) => a + b, 0) || 1; let a = 0; return "background:conic-gradient(" + [4, 3, 2, 1].filter(i => c[i]).map(i => { const b = a; a = Math.min(100, a + Math.max(.8, c[i] / n * 100)); return `var(--s${i}) ${b}% ${a}%`; }).concat(`var(--fill) ${a}%`).join(",") + ")"; };
const ring = (c, t) => `<span class="rg" style="${arc(c)}" aria-hidden="true"><b>${t}</b></span>`;
const gone_ = i => { const b = base(i); return !isS(i) && b.includes(".") && !!BYID[b.split("-")[0]]; };   // 教材を入れ直して無くなった文（記録は残し、数えない）
const marks = () => { const o = { q: [], s: [], c: [], w: [], n: Object.values(G.nb).sort((a, b) => a.p < b.p ? 1 : -1) }; for (const i of Object.keys(G.fl)) if (gone_(i)) continue; else if (i.startsWith("w:")) { const [d, w] = i.slice(2).split(/\/(.*)/s); if (deckOf(d)?.words.some(x => x.id === w)) o.w.push(i); } else if (isS(i)) o.s.push(i); else if (i.startsWith("law:") || BYID[i.split("-")[0]]?.g === "lec" || POOL[i]?.w) o.c.push(i); else if (exists(i)) o.q.push(i); return o; };
const lis = (t, sub, v, a, dis) => `<button class="li" ${a} ${dis ? "disabled" : ""}><span class="t">${t}${sub ? `<span class="sub">${sub}</span>` : ""}</span>${v}</button>`;
Object.assign(V, {
  qhome() {
    const fb = BOOKS.filter(b => G.fb[b.id]), m = marks(), n = m.q.length + m.s.length + m.c.length + m.w.length + m.n.length, ng = Object.keys(G.q).filter(k => !G.q[k][4] && exists(k)).length;
    return top_("教材", "", `<button class="gb" data-a="search" aria-label="探す">${I('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20.5 20.5"/>')}</button>`) + msgBox() + (fb.length ? `<h2 style="margin-top:0">お気に入り</h2><div class="shf">${fb.map(cover).join("")}</div>` : "") +
      `<h2 ${fb.length ? "" : 'style="margin-top:0"'}>すべての教材</h2><div class="cvs">${BOOKS.map(cover).join("")}</div>
      <div class="group" style="margin-top:20px">${li("<b>過去問を時間を計って解く</b>", "点数の推移と、合格ライン・目標までの差", G.tries.length + "回", 'data-a="kako"')}${li("ブックマーク", "問題・用語・単語・ニュース", n + "件", 'data-a="flagged"')}${li("最後にまちがえた問題", "", ng + "問", 'data-a="wrong"', !ng)}</div>
      <h2>自分で作った問題帖</h2><div class="group">${G.own.map(b => { const p = prog(b.qs.map(q => q.id)); return `<button class="li" data-a="own" data-i="${b.id}"><span class="t"><b>${esc(b.n)}</b><span class="sub">解いた ${p.d} / ${p.all}問</span>${thin(pct(p.d, p.all))}</span>${GO}</button>`; }).join("")}<button class="li act" data-a="ownEdit"><span class="t">問題帖を作る</span></button></div>
      <h2>出し方</h2><div class="group"><div class="li col">1回に出す数${segs("qsz", [[5, "5"], [10, "10"], [20, "20"], [50, "50"]], G.set.size, 'data-a="qsize"')}</div><div class="li"><span class="t" id="mx">順番をまぜる</span><button class="sw" role="switch" aria-checked="${G.set.mix}" aria-labelledby="mx" data-a="qmix" data-g="mix" style="--v:${+G.set.mix}"><i></i></button></div></div><p class="note">会社の仕事の教材は社内のナレッジから、時事・用語・住宅会社は公開ページからAIが作りました。最終更新 ${esc(WORK.updated)}</p>`;
  },
  book() {
    const b = bookBy(view.b), m = modeOf(view.b, view.m), xm = b.id === "exam", f = view.f || "all", h = HUE[b.s], st = stores[m](), fav = `<button class="gb mkb" data-a="fav" aria-pressed="${!!G.fb[b.id]}" aria-label="お気に入り">${STAR}</button>`, head_ = top_(b.n, "qhome", fav) + msgBox();
    if (b.id === "eng") { const dk = d => { const c = counts(d), p = pct(c.w, d.words.length); return `<button class="li" data-a="deck" data-id="${esc(d.id)}">${ring(c, rp(p))}<span class="t"><b>${esc(d.name)}</b><span class="sub">${d.note ? esc(d.note) + "・" : ""}覚えた ${c[4]} / ${d.words.length}</span></span>${GO}</button>`; }, due = decks().reduce((n, d) => n + pick(d, "due").length, 0); return head_ + `<button class="btn main ${due ? "glow" : ""}" data-a="reviewAll" ${due ? "" : "disabled"}>${due ? `今日の復習 ${due}語` : "今日の復習はありません"}</button><h2>英語</h2><div class="group">${BUILTIN.map(dk).join("")}</div><h2>自分の単語帖</h2><div class="group">${S.decks.map(dk).join("")}<button class="li act" data-a="newDeck"><span class="t">単語帖を作る</span></button></div>`; }
    const ids = m === "cq" ? idsOf(b.id, m).filter(canCq) : idsOf(b.id, m), c = tally(ids, st), bmN = ids.filter(i => G.fl[base(i)]).length, n = f === "all" ? ids.length : f === "bm" ? bmN : c[f], us = b.id === "exam" ? [] : [...new Set((m === "q" ? WORK.q : WORK.c).filter(x => x.s === b.s).map(x => x.u))];
    const chips = [["all", "おまかせ", ids.length], ["bm", "保存済み", bmN], ...[0, 1, 2, 3, 4].map(i => [String(i), STAGES[i], c[i]])];
    const ch = b.id === "exam" ? SUBJ.map((s, i) => { const x = m === "q" ? [...units(s, "smart"), ...units(s, "select")].flatMap(uq) : units(s, "lec").flatMap(sUnit), t = tally(x, st); return `<button class="li" data-a="${m === "q" ? "qsub" : "csub"}" data-s="${s}">${ring(t, i + 1)}<span class="t"><b>${s}</b><span class="sub">解いた ${nf(x.length - t[0])} / ${nf(x.length)}問</span></span>${GO}</button>`; }).join("") : us.map((u, i) => { const x = idsOf(b.id, m, u), t = tally(x, st); return `<button class="li" data-a="bGo" data-u="${esc(u)}">${ring(t, i + 1)}<span class="t"><b>${esc(u)}</b><span class="sub">覚えた ${good(t)} / ${x.length}${t[1] ? `・苦手 ${t[1]}` : ""}</span></span>${GO}</button>`; }).join("");
    const fresh = b.id === "exam" ? 0 : (m === "q" ? WORK.q : WORK.c).filter(x => x.s === b.s && x.add >= day(-14)).length;
    return head_ + segs("bm", xm ? [["s", "一問一答"], ["q", "過去問・問題"]] : [["q", "問題"], ["cq", "用語の4択"], ["lc", "用語のカード"]], m, 'data-a="bm_"') +
      `<section class="group pad mst"><span class="rg big" style="${arc(c)}" aria-hidden="true"><b>${nf(ids.length - c[0])}<small>問</small><small class="cap">解いた数</small></b></span><div class="st5 v">${[4, 3, 2, 1, 0].map(i => `<span><i class="s${i}"></i>${STAGES[i]}<b>${nf(c[i])}</b></span>`).join("")}</div></section>
      <p class="sub lbl">出す範囲</p><div class="chips sc_">${chips.map(([k, t, x]) => `<button class="chip ${f === k ? "on" : ""}" data-a="bf" data-v="${k}" aria-pressed="${f === k}" ${x ? "" : "disabled"}>${t}<small>${nf(x)}</small></button>`).join("")}</div>
      ${m === "cq" ? `<div style="margin-top:12px">${segs("cdir", [["w", "用語から意味"], ["m", "意味から用語"]], G.set.cdir, 'data-a="cdir"')}</div>` : ""}
      <button class="btn main glow" style="margin-top:16px" data-a="bGo" data-u="" ${n ? "" : "disabled"}>${f === "all" ? "おまかせで" : ""}${Math.min(G.set.size, n)}${m === "q" || xm ? "問" : "枚"}を始める</button><p class="note" style="text-align:center">${m === "s" && f === "all" ? "一文を読んで、正しいか誤りかを答えます。覚えてきた文は、大事な言葉を隠して出します。" : f === "all" ? "忘れるころの分と新しい分を、ちょうどよく混ぜて出します。" : `「${chips.find(x => x[0] === f)[1]}」だけから出します。`}</p>
      ${b.id === "exam" ? `<div class="group" style="margin-top:18px">${li("<b>過去問を時間を計って解く</b>", "15年分・5科目", G.tries.length + "回", 'data-a="kako"')}</div>` : ""}<h2>${b.id === "exam" ? "科目" : "章"}</h2><div class="group">${ch}${b.id === "exam" && m !== "q" ? li("<b>条文を読む</b>", "建築基準法・施行令・建築士法の全条", "", 'data-a="csub" data-s="条文"') + li("<b>新しい傾向の対策を読む</b>", "要点", "", 'data-a="csub" data-s="共通"') : ""}</div>${fresh && fresh < ids.length ? `<p class="note">この2週間で${fresh}件増えました。</p>` : ""}`;
  },
  marks() {
    const m = marks(), n = m.q.length + m.s.length + m.c.length + m.w.length + m.n.length, v_ = view, ns = m.s.slice(0, 200).filter(i => !POOL[i]); if (ns.length && !v_.ld) { v_.ld = 1; ready(ns).then(() => { if (view === v_) render(); }).catch(() => {}); }
    const g = (t, k, u) => m[k].length ? `<h2>${t}<span class="sub">　${m[k].length}${u}</span></h2><div class="group">${k === "c" && m.c.every(i => !POOL[i]?.w_) ? "" : li(`<b>${t}を復習する</b>`, "", "", `data-a="mkGo" data-k="${k}"`)}${m[k].slice(0, 200).map(i => { const w = k === "w" ? deckOf(i.slice(2).split("/")[0]).words.find(x => x.id === i.slice(2).split(/\/(.*)/s)[1]) : null, q = w ? null : POOL[i], u_ = BYID[i.split("-")[0]]; return `<div class="li rl"><button class="t" data-a="mkSee" data-k="${k}" data-i="${esc(i)}"><b>${esc(w ? w.w : q ? cut_(strip(q.w || q.q || q.t), 60) : u_ ? `${uName(u_)}　${i.split("-")[1]}` : i.startsWith("law:") ? !LAWS().length ? "条文" : lawName([+i.split(":")[1], i.split(":")[2], 0, 0]) : "")}</b><span class="sub">${esc(w ? w.m : q ? (q.w_ ? q.s + "・" + q.u : u_ ? uName(u_) : "") : "")}</span></button>${mkBtn(i, 1)}</div>`; }).join("")}</div>` : "";
    return top_("ブックマーク", "qhome") + msgBox() + (n ? g("問題", "q", "問") + g("一問一答", "s", "文") + g("用語", "c", "枚") + g("単語", "w", "語") + (m.n.length ? `<h2>ニュース<span class="sub">　${m.n.length}件</span></h2><div class="nws">${m.n.map(nCard).join("")}</div>` : "") : `<div class="emp">${chara("smile", 120)}<p><b>まだありません</b></p><p class="sub">問題や用語、ニュースの ${MARK} を押すと、ここに集まります。</p></div>`);
  }
});
A.mkSee = async b => { const { k, i } = b.dataset; if (k === "q") return open_([i], { back: { name: "marks" } }); if (k === "s") return open_([sNext(i)], { back: { name: "marks" }, v: "sb" }); if (k === "c") { try { await ready([i]); } catch (e) { return; } } A.peek(b); };
const qsub0 = V.qsub; V.qsub = () => qsub0().replace("</p>", `</p><button class="btn main glow" style="margin-top:14px" data-a="omaS">おまかせで${G.set.size}問を始める</button><p class="note" style="text-align:center">○×と4択から、復習と新しい問題を混ぜて出します。</p>`);
const qz0 = V.qz; V.qz = () => { const id = base(R.ids[R.i]), q = POOL[id]; let h = qz0().replace(/<button class="gb" data-a="flag"[\s\S]*?<\/button>/, `<button class="gb mkb" data-a="flag" aria-pressed="${!!G.fl[id]}" aria-label="ブックマーク">${MARK}</button>`); if (q?.w_) h = h.replace(/<p class="sub" style="margin-top:14px">(?:<span class="pill w">要確認<\/span>[^<]*<br>)?出典 [^<]*<\/p>/, () => srcOf(q)); return h; };
const lc0 = V.lc; V.lc = () => { const id = R.ids[R.i], c = card_(id); let h = lc0().replace('<span class="gap"></span></header>', mkBtn(id) + "</header>").replace(/<div class="word (long|mid)"/, `<p class="ask_">${askC(c, id)}</p>$&`); if (c.w_) h = h.replace(/<p class="sub" style="margin-top:14px">(?:<span class="pill w">要確認<\/span> )?出典 [^<]*<\/p>/, () => srcOf(c)); return h; };
for (const k of ["quiz", "card"]) { const f = V[k]; V[k] = () => { const { d, w } = cur(); const m = run.q.mode, t = k === "card" ? (run.q.flip ? "" : "この言葉の意味を、思い出してください。") : m === "ja" ? "この意味に合う言葉は、どれですか。" : m === "ear" ? "聞こえた言葉の意味は、どれですか。" : "次の言葉の意味は、どれですか。"; return f().replace('<span class="gap"></span>', mkBtn(`w:${d.id}/${w.id}`)).replace(/(<p class="cnt"[^>]*>[^<]*<\/p>)/, `$1<p class="ask_ c">${t}</p>`); }; }
const deck0 = V.deck; V.deck = () => deck0().replace('class="btn main"', 'class="btn main glow"');
const st0 = V.settings; V.settings = () => st0().replace("<h2>記録の控え</h2>", `${G.rp.length ? `<h2>報告した問題</h2><div class="group"><button class="li" data-a="reps"><span class="t">報告と、その結果<span class="sub">確認待ち ${G.rp.filter(r => !r.st).length}件・済み ${G.rp.filter(r => r.st).length}件</span></span></button></div>` : ""}<h2>続ける</h2><div class="group"><div class="li col"><label for="nm_" style="font-size:17px;font-weight:400">呼び名</label><input type="text" id="nm_" maxlength="12" value="${esc(G.set.name || WORK.me || "")}" placeholder="例: ○○さん"></div><div class="li col">1日の目標（問題と用語の数）${segs("goal", [[10, "10"], [20, "20"], [30, "30"], [50, "50"], [100, "100"]], G.set.goal, 'data-a="goal"')}</div><div class="li"><span class="t" id="ax">用語と単語は自動で次へ</span><button class="sw" role="switch" aria-checked="${G.set.anext}" aria-labelledby="ax" data-a="anext" data-g="anext" style="--v:${+G.set.anext}"><i></i></button></div></div><h2>記録の控え</h2>`);

/* ===== ホーム ===== */
function hello(c) {
  const h = new Date().getHours(), n = nToday(), ds = [...new Set([...Object.keys(G.log), ...Object.keys(S.log)])].filter(d => d < day() && studied(d)).sort().at(-1), gap = ds ? -daysTo(ds) : 0;
  if (n >= G.set.goal) return ["cool", `${nm()}今日の目標を達成しました`, "ここから先は、明日の自分への貯金です。"]; if (n) return ["joy", `${nm()}いい調子です`, `今日の目標まで、あと${G.set.goal - n}問です。`];
  if (gap >= 3) return ["sad", `${nm()}お久しぶりです。待っていました`, "今日は5問だけでも大丈夫です。"]; return [h < 5 || h >= 22 ? "sleep" : "smile", nm() + (h < 5 ? "遅くまでお疲れさまです" : h < 11 ? "おはようございます" : h < 18 ? "こんにちは" : "お疲れさまです"), c.run ? `${c.run}日続いています。今日も1問から始めましょう。` : "1問から始めましょう。"];
}
// 試験日から逆算: 45日前までに問題をひと通り終える前提で、1日の数と時間を出す
/* 合格までの逆算。残っている仕事を、いまの覚え具合・正答率から時間に直し、残りの日数で割る（週に1日は休む計算）
   ○×と4択: 「覚えた」になるまで復習する回数を正答率から見積もる。過去問15年分は2周。1問の時間は仮の値（○×1.5分、4択3分、復習1分、過去問は本番の時間＋解説1問1分） */
const PASSH = [700, 1000];   // 最低合格ラインと合格ラインの勉強時間（藤田さん指示 2026-12-24）。テキスト・法令集・講義も入れた合計
function gyaku() {
  const n = daysTo(G.ex.date), t = total(isExamField), p = (t.ok + 30) / (t.n + 50), r = (1 + p) / 2;   // 解いた数が少ないうちは60%に近づけて見る。復習の正答率は、1回目と100%の中間
  // e[l]=覚え具合 l から「覚えた」(5) まで、あと何回解くか。まちがえると1へ戻る
  let c = 0, m = 1; const w = [[0, 0]]; for (let l = 4; l >= 1; l--) { [c, m] = [1 + r * (l === 4 ? 0 : c), (1 - r) + r * (l === 4 ? 0 : m)]; w[l] = [c, m]; } const N1 = w[1][0] / (1 - w[1][1]), e = l => l >= 5 ? 0 : w[l][0] + w[l][1] * N1, first = p * e(3) + (1 - p) * e(1);
  let nw = 0, n2 = 0, ns = 0, rv = 0; for (const s of SUBJ) for (const g of ["smart", "select"]) for (const i of units(s, g).flatMap(uq)) { const q = G.q[i]; if (q) rv += e(Math.max(1, q[0])); else { nw++; ns += g === "smart" ? 90 : 180; if (g !== "smart") n2++; rv += first; } }
  const qn = Object.entries(G.q).reduce((a, [k, x]) => a + (SUBJ.includes(subjOf(k)) ? x[2] : 0), 0); const rv0 = rv, cq = Math.min(rv / 2, Math.max(0, t.n - qn)); rv -= cq;   // 一問一答で解いた分は、復習の半分までに数える
  let k = 0, ps = 0; for (const u of SUBJ.flatMap(s => units(s, "past"))) { const l = Math.max(0, 2 - triesOf(u.id).filter(okT).length); k += l; ps += l * ((u.min || MINS[u.s]) * 60 + u.n * 60); }
  const sec = ns + rv * 60 + ps, wd = Math.max(1, n * 6 / 7), lo = Math.max(sec, PASSH[0] * 3600 - t.s), hi = Math.max(lo, PASSH[1] * 3600 - t.s);   // 問題だけで目安を超えるときは、問題の時間を下限にする
  // いまのペース: この7日（始めて7日たたないうちは、始めてからの日数）の試験勉強の平均
  const f = Object.keys(G.log).filter(d => Object.keys(G.log[d]).some(x => isExamField(x.split("|")[0]))).sort()[0], sp = f ? Math.min(7, 1 - daysTo(f)) : 1, from = day(1 - sp), pace = f ? total(isExamField, from).s / sp : 0;
  return { n, p, r, ok: t.ok, wd, first, e1: e(1), e3: e(3), n2, rv0, cq, tn: t.n, nw, rv: Math.round(rv), k, ns, rs: rv * 60, ps, sec, lo, hi, done: t.s, day: lo / wd, dayH: hi / wd, rd: Math.ceil(rv / wd), wk: Math.ceil(k / Math.max(1, n / 7)), pace, sp, to: lo ? Math.min(100, Math.floor((t.s + pace * n) / (t.s + lo) * 100)) : 100, toH: hi ? Math.min(100, Math.floor((t.s + pace * n) / (t.s + hi) * 100)) : 100 };
}
const hm = s => { const m = Math.max(1, Math.round(s / 300) * 5); return m < 60 ? `${m}分` : `${Math.floor(m / 60)}時間${m % 60 ? `${m % 60}分` : ""}`; };
// 試験の週をのぞいた、残りの週末（土日）の回数。今日が土日なら、この週末も数える
const wkE = (e = G.ex.date) => { const d = new Date(day() + "T00:00"), z = new Date(e + "T00:00"); let n = 0; d.setDate(d.getDate() + (d.getDay() ? 7 - d.getDay() : 0)); while (d < z) { n++; d.setDate(d.getDate() + 7); } return n; };
// 今週（月曜から）の試験勉強
const wkS = () => total(isExamField, day(-((new Date(day() + "T00:00").getDay() + 6) % 7))).s;
function plan() {
  const x = gyaku(); if (x.n < 1) return ""; if (x.lo < 60) return "問題も過去問もひと通り終わりました。復習で仕上げます。";
  return `<span class="gyk"><span class="sub">合格までの逆算（週に1日休む計算）</span><span class="g5"><span>最低合格ライン<small>${PASSH[0]}時間</small></span><b>1日 ${hm(x.day)}</b></span><span class="g5"><span>合格ライン<small>${nf(PASSH[1])}時間</small></span><b>1日 ${hm(x.dayH)}</b></span><span class="lnb" style="--v:${Math.min(100, x.done / 36 / PASSH[1])};--m:${PASSH[0] / PASSH[1] * 100}"><i></i></span><span class="sub">いままでの勉強 ${x.done < 36e3 ? Math.floor(x.done / 360) / 10 : nf(Math.floor(x.done / 3600))}時間（線のところが最低合格ライン）</span><span class="g3"><span><b>${quota()}問</b>新しい問題／日</span><span><b>${nf(x.rd)}問</b>復習／日</span><span><b>${x.wk === 5 ? "1年分" : `${x.wk}科目`}</b>過去問／週${x.wk === 5 ? "（5科目）" : ""}</span></span><span class="g2">いまは1日平均${x.pace ? hm(x.pace) : "0分"}。${x.to >= 100 ? x.toH >= 100 ? "このペースなら合格ラインに届きます。" : `最低合格ラインには届くペースです。合格ラインには${x.toH}%です。` : `このままだと、試験日までに最低合格ラインの${x.to}%、合格ラインの${x.toH}%です。`}</span><span class="g4"><span>今週 ${wkS() ? hm(wkS()) : "0分"} / ${hm(x.day * 6)}（最低合格ラインの分）</span>${thin(Math.min(100, wkS() / (x.day * 6) * 100))}</span></span>`;
}
/* 合格までの道のり: 残り・逆算・予定表・科目のかたより。日付は令和8年の実績から、同じ曜日の並びで出した予想 */
// [しるし, 時期の頭, 終わり, 題, 説明]。しるしは G.ie の ck+しるし に残す（奇数=ずみ。2台で比べて大きい方を取るため、押すたびに1足す）
const ROAD = [["a", "01-04", "01-31", "法令集を用意して、線を引く", "法規は法令集を見て解けます。例年、その年の1月1日に施行されている法令で出題されるので、2027年版をそろえます。書き込みは、目次・見出し・関連条文の番号・線など、決められた範囲だけです。"],
  ["b", "03-01", "03-31", "受験資格と、申込みに要るものを確かめる", "申込みは短い期間だけです。顔写真や卒業を示す書類など、要るものを先に確かめます。"],
  ["c", "04-01", "04-14", "受験を申し込む", "令和8年は4月1日〜14日、インターネットだけの受付でした。逃すと、その年は受けられません。"],
  ["d", "05-01", "05-31", "過去問の1周目を終える", "5科目を1回ずつ解くと、いまの点数と足りない科目がわかります。"],
  ["e", "06-01", "06-10", "新しい問題を解き終える", "ここから先は、復習と過去問の2周目だけにします。"],
  ["f", "06-01", "06-30", "公開模試を受ける", "本番と同じ時間・会場で受けます。点数は「記録」の模試に入れられます。日程は学校ごとに違うので、春に申し込みます。"],
  ["g", "07-01", "07-24", "5科目を1日で通して解く", "本番は1日で5科目、合わせて6時間半です。過去問1年分を、朝から通して解きます。"],
  ["h", "07-25", "07-25", "学科の試験", ""], ["i", "10-10", "10-10", "設計製図の試験", "学科に受かった人だけが進みます。課題は、令和8年は7月24日に発表されました。"]];
const ckd = k => (G.ie["ck" + k] || 0) % 2 === 1;
V.road = () => {
  const x = gyaku(), y = +G.ex.date.slice(0, 4), H = s => `${nf(Math.round(s / 3600))}時間`, T = day(), dt = m => m === "07-25" ? G.ex.date : `${y}-${m}`, sh = d => `${+d.slice(5, 7)}月${+d.slice(8)}日`, nx = ROAD.find(r => !ckd(r[0]) && dt(r[2]) >= T);
  const sb = SUBJ.map((s, i) => { const t = total(a => a === s), w = total(a => a === s, day(-13)); return { s, n: t.n, p: t.n ? Math.floor(t.ok / t.n * 100) : null, w: w.n, f: FULLS[i], l: G.ex.pass[i] }; }), sw = sb.reduce((a, b) => a + b.w, 0), thinS = sb.filter(b => b.w / Math.max(1, sw) < b.f / 125 * .5).map(b => b.s);
  return top_("合格までの道のり", "topv") + `<section class="group pad" id="count">${x.n > 0 ? `<span class="sub">試験日をのぞいて、残りの週末は</span><span class="hero"><span>あと</span><b>${wkE()}</b><span>回</span></span><span class="sub">${G.ex.date.slice(0, 4)}年${jd(G.ex.date)}まで${x.n}日 ${G.ex.tent ? '<span class="pill w">予想日・公式発表前</span>' : ""}</span>${plan()}` : '<span class="hero"><b style="font-size:28px;line-height:36px">試験日を過ぎました</b></span>'}</section>
    <h2>予定表</h2><div class="group rd">${ROAD.map(r => { const a = dt(r[1]), b = dt(r[2]), ex = "hi".includes(r[0]), on = ckd(r[0]), late = !on && !ex && b < T; return `<${ex ? "div" : "button"} class="li ${r === nx ? "nx" : ""}" ${ex ? "" : `data-a="roadCk" data-i="${r[0]}" aria-pressed="${on}"`}><i class="ck ${ex ? "ex" : on ? "on" : ""}">${on ? CHECK_ : ""}</i><span class="t"><small>${a === b ? sh(a) : `${sh(a)}〜${sh(b)}`}${late ? '<em>過ぎています</em>' : r === nx ? "<em class=\"nw\">次はこれ</em>" : ""}</small><b>${r[3]}</b>${r[4] ? `<span class="sub">${r[4]}</span>` : ""}</span></${ex ? "div" : "button"}>`; }).join("")}</div><p class="note">日付は、令和8年の日程から出した予想です。令和9年の日程は、建築技術教育普及センターの発表で必ず確かめてください。押すと「ずみ」になります。</p>
    <h2>科目のかたより</h2><div class="group">${sb.map(b => `<button class="li" data-a="ieGo" data-s="${b.s}"><span class="t"><b>${b.s}</b><span class="sub">${b.f}点満点・${b.l}点より下だと不合格</span></span><span class="v">${b.n ? `${nf(b.n)}問・正解${b.p}%` : "まだ0問"}</span></button>`).join("")}</div><p class="note">合格するには、総得点${G.ex.pass[5]}点と、5科目それぞれの基準点の両方が要ります（令和8年の基準）。1科目でも下回ると不合格です。${thinS.length ? `<b>この2週間、${thinS.join("・")}が手薄です。</b>` : ""}</p>
    ${x.n < 1 ? "" : `<h2>逆算の中身</h2><div class="group"><button class="li" data-a="calc"><span class="t"><b>計算のしかたを全部見る</b><span class="sub">週末の回数・1日の時間・問題数・過去問・いまのペース</span></span>${GO}</button>${[["新しい問題", `○×と4択の残り ${nf(x.nw)}問を1回ずつ`, x.ns], ["復習", `「覚えた」になるまで、あと約${nf(x.rv)}問`, x.rs], ["年度別の過去問", `15年分を2周。あと${x.k}回（1科目で1回）`, x.ps]].map(([a, b, s]) => `<div class="li"><span class="t">${a}<span class="sub">${b}</span></span><span class="v">${H(s)}</span></div>`).join("")}<div class="li"><span class="t">テキスト・法令集・講義など<span class="sub">2つのラインまでの残り。時間をはかるか、手で足して記録します</span></span><span class="v">${x.lo > x.sec ? H(x.lo - x.sec) : "0時間"}〜${H(x.hi - x.sec)}</span></div><div class="li"><span class="t"><b>合計</b><span class="sub">週に1日休む計算</span></span><span class="v">${H(x.lo)}〜${H(x.hi)}</span></div></div><p class="note">復習の回数は、正答率${Math.round(x.p * 100)}%で見積もっています。${x.tn < 200 ? `まだ${nf(x.tn)}問しか解いていないので、低めに見ています。` : ""}1問の時間は、○×1分半・4択3分・復習1分、過去問は本番の時間に、解説を読む1問1分を足した仮定です。一問一答を解いた分は、復習の半分までに数えます。</p><p class="note">最低合格ラインを合わせて700時間、合格ラインを1,000時間として計算しています。左の数字が最低合格ライン、右が合格ラインまでの残りです。</p>`}<div class="group">${`<button class="li" data-a="exam"><span class="t">試験日・合格基準点を直す</span>${GO}</button>`}</div>`;
};
const CHECK_ = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// 計算のしかた: 画面に出る数字を、いまの記録を入れた式で全部見せる
A.calc = () => go("calc");
V.calc = () => {
  const x = gyaku(), H = s => nf(Math.round(s / 360) / 10), D = v => nf(Math.round(v * 10) / 10), t = total(isExamField), nt = newToday(), z = x.n > 45 ? x.n - 45 : x.n, w = x.n / 7, us = SUBJ.map(s => units(s, "past")), ys = years(), nx = nextTry(), pn = us.reduce((a, l) => a + l.length, 0), M = u => u.min || MINS[u.s];
  const sec = (h, l, a, n = "") => `<h2>${h}</h2><div class="group pad cal">${l.map(([k, f]) => `<p><span class="sub">${k}</span>${f}</p>`).join("")}<p class="ans">${a}</p>${n ? `<p class="sub nt_">${n}</p>` : ""}</div>`;
  if (x.n < 1) return top_("計算のしかた", "road") + '<p class="group pad">試験日を過ぎています。</p>';
  return top_("計算のしかた", "road") + `<p class="note" style="margin-top:0">いまの記録を入れた式です。解くたびに変わります。</p>` +
    sec("残りの週末", [["試験日", `${G.ex.date.slice(0, 4)}年${jd(G.ex.date)}`], ["数え方", "今日から試験日の前までにある、土日の組の数。試験日のある週末は入れません"]], `週末はあと ${wkE()}回（${x.n}日）`) +
    sec("1日の勉強時間", [["勉強できる日", `${x.n}日 × 6/7（週に1日休む）＝ ${D(x.wd)}日`], ["いままでの試験勉強", `${H(x.done)}時間`], ["最低合格ライン", x.lo > PASSH[0] * 3600 - x.done + 1 ? `問題を全部解く時間のほうが長いので、${H(x.lo)}時間 ÷ ${D(x.wd)}日` : `（${PASSH[0]} − ${H(x.done)}）時間 ÷ ${D(x.wd)}日`], ["合格ライン", `（${nf(PASSH[1])} − ${H(x.done)}）時間 ÷ ${D(x.wd)}日`]], `1日 ${hm(x.day)}／${hm(x.dayH)}`, "5分きざみに丸めています。") +
    sec("新しい問題", [["残り", `○×（スマート問題集）${nf(x.nw - x.n2)}問 ＋ 4択（セレクト過去問）${nf(x.n2)}問 ＝ ${nf(x.nw)}問`], ["終える日", x.n > 45 ? `試験の45日前まで。${x.n} − 45 ＝ ${z}日` : `試験日まで。${z}日`], ["式", `（残り ${nf(x.nw)} ＋ 今日解いた新しい問題 ${nt}）÷ ${z}日 × 7/6（週に1日休む）`]], `1日 ${quota()}問`, `時間は、○×1分半・4択3分で ${H(x.ns)}時間。`) +
    sec("復習", [["正答率", `（正解 ${nf(x.ok)} ＋ 30）÷（解いた ${nf(x.tn)} ＋ 50）＝ ${Math.round(x.p * 100)}%。解いた数が少ないうちは、60%に近づけて見ます`], ["復習のときの正答率", `${Math.round(x.p * 100)}%と100%の真ん中で ${Math.round(x.r * 100)}%`], ["「覚えた」になるまでの復習", `1回目に正解した問題は平均${D(x.e3)}回、まちがえた問題は平均${D(x.e1)}回。ならすと1問${D(x.first)}回`], ["全部の復習", `新しい問題 ${nf(x.nw)}問 × ${D(x.first)}回 ＋ 解いた問題の残り ＝ 約${nf(Math.round(x.rv0))}回`], ["一問一答で解いた分", `${nf(Math.round(x.cq))}回を引いて、約${nf(x.rv)}回`], ["式", `${nf(x.rv)} ÷ ${D(x.wd)}日`]], `1日 ${nf(x.rd)}問`, `まちがえると1段目に戻る決まりで計算しています。時間は、1問1分で ${H(x.rs)}時間。`) +
    sec("年度別の過去問", [["1回の中身", "1年度の1科目を、時間を計って全部解く"], ["範囲", `${ys.at(-1)}年〜${ys[0]}年の${ys.length}年分 × 5科目 ＝ ${pn}回`], ["2周する", `${pn} × 2 ＝ ${pn * 2}回。本番の時間で解いた分を引いて、あと${x.k}回`], ["式", `${x.k}回 ÷ ${D(w)}週 ＝ ${D(x.k / w)} → 切り上げ`]], `週に${x.wk}回${x.wk === 5 ? "（1年分の5科目）" : ""}`, `時間は、本番の時間に解説を1問1分で足して ${H(x.ps)}時間。`) +
    `<div class="group">${us.map((l, i) => { const u = l[0], d = l.reduce((a, u) => a + Math.min(2, triesOf(u.id).filter(okT).length), 0); return `<div class="li"><span class="t">${SUBJ[i]}<span class="sub">1回 ${u.n}問・${M(u)}分</span></span><span class="v">${d} / ${l.length * 2}回</span></div>`; }).join("")}<div class="li"><span class="t"><b>1年分の合計</b><span class="sub">${us.reduce((a, l) => a + l[0].n, 0)}問</span></span><span class="v">${hm(us.reduce((a, l) => a + M(l[0]), 0) * 60)}</span></div>${nx ? `<button class="li" data-a="kako"><span class="t">次に解くとよい回<span class="sub">まだ解いていない科目と、合格ラインから遠い科目が先。新しい2年分は仕上げ用に後です</span></span><span class="v">${esc(nx.u.u)}</span>${GO}</button>` : ""}</div>` +
    sec("いまのペース", [["1日の平均", `この${x.sp}日の試験勉強 ${hm(x.pace * x.sp)} ÷ ${x.sp}日 ＝ ${x.pace ? hm(x.pace) : "0分"}`], ["試験日までの見込み", `いままで ${H(x.done)}時間 ＋ ${D(x.pace / 60)}分 × ${x.n}日 ＝ ${H(x.done + x.pace * x.n)}時間`], ["くらべる相手", `最低合格ライン ${H(x.done + x.lo)}時間、合格ライン ${H(x.done + x.hi)}時間`]], `${x.to}%／${x.toH}%`, "会社の仕事と英語の時間は入りません。") +
    sec("今週の目標", [["式", `最低合格ラインの1日 ${hm(x.day)} × 6日`], ["今週", "月曜から日曜まで"]], `${wkS() ? hm(wkS()) : "0分"} / ${hm(x.day * 6)}`) +
    sec("700時間・1,000時間の内わけ", [["新しい問題", `${H(x.ns)}時間`], ["復習", `${H(x.rs)}時間`], ["年度別の過去問", `${H(x.ps)}時間`], ["いままでの勉強", `${H(x.done)}時間`], ["テキスト・法令集・講義など（残り）", `${H(x.lo - x.sec)}〜${H(x.hi - x.sec)}時間`]], `合わせて ${H(x.done + x.lo)}〜${H(x.done + x.hi)}時間`, "1問にかける時間は仮の値です。") +
    sec("ステージ", [["1問解く", "1点"], ["正解", "さらに1点"], ["復習で育つ", "ほぼ覚えた 3点・もう1段 3点・覚えた 10点"], ["いまの点", `${nf(ptsOf().x)}点`], ["必要な点", STW.map((n, i) => `${i + 1}:${nf(n)}`).join("　")]], (o => `STAGE ${o.lv}・${o.to}%${o.left ? `（あと${nf(o.left)}点）` : ""}`)(ieS().home), "試験日とは関係なく、解いた分だけ進みます。");
};
A.road = () => go("road"); A.roadCk = b => { const k = "ck" + b.dataset.i; if ((G.ie[k] || 0) < 30) G.ie[k] = (G.ie[k] || 0) + 1; else G.ie[k] = 29; saveG(); render("same"); };
const roadP = () => { const T = day(), y = G.ex.date.slice(0, 4), r = ROAD.find(r => !ckd(r[0]) && (r[2] === "07-25" ? G.ex.date : `${y}-${r[2]}`) >= T); return r ? `<div class="group">${li(`<b>${r[3]}</b>`, `次の予定・${+r[1].slice(0, 2)}月${+r[1].slice(3)}日${r[1] === r[2] ? "" : `〜${+r[2].slice(0, 2)}月${+r[2].slice(3)}日`}`, "", 'data-a="road"')}</div>` : ""; };
/* ===== 建築事例の要点・写真・地図 =====
   計画の問題で、答えが出たあとに、文に出てくる建物の名前ごとのボタンを出す。名前の一覧は data/exam/jirei.js（jireiMap は、地図で正しく開くと確かめた事例だけの、地図で引く言葉） */
const jrC = new Map(), jrM = x => jrC.get(x) || (jrC.set(x, x.slice(2)), jrC.get(x));
const jrFind = t => { const o = []; for (const [n, q, m, a] of (window.EX.jirei || []).flatMap(x => jrM(x).map(k => [x[0], x[1], k, jrM(x)])).sort((a, b) => b[2].length - a[2].length)) { const i = t.indexOf(m); if (i < 0) continue; t = t.replaceAll(m, "□".repeat(m.length)); if (!o.some(x => x[0] === n)) o.push([n, q, i, a]); } return o.sort((a, b) => a[2] - b[2]).slice(0, 6); };
const jrUrl = q => "https://www.google.com/search?udm=2&q=" + encodeURIComponent(q), jrMap = n => { const q = window.EX.jireiMap?.[n]; return q ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q) : ""; };
const jrA = (cl, u, t, l) => u ? `<a class="${cl}" target="_blank" rel="noopener noreferrer" href="${esc(u)}" aria-label="${esc(l)}">${t}</a>` : "";
async function jrShow() {
  const id = R?.ids?.[R.i], e = $("#app .exp"); if (!id || !e || !["sb", "qz", "cq", "lc"].includes(view.name) || subjOf(id) !== "計画" || e.querySelector(".jr")) return;
  if (!window.EX.jirei) try { await load("jirei"); } catch (x) { return; }
  if (!e.isConnected || e.querySelector(".jr")) return;
  const q = view.name === "sb" ? sv(id) : view.name === "qz" ? POOL[base(id)] : card_(id), t = strip(view.name === "sb" ? (e.querySelector(".st2")?.innerHTML || q.t) : view.name === "qz" ? [q.q, ...(q.o || []), q.e || ""].join("。") : q.w + "。" + q.b), l = jrFind(t); if (!l.length) return;
  e.insertAdjacentHTML("beforeend", `<div class="jr"><p class="sub">事例を見る</p>${l.map(([n, k]) => `<div class="jr1"><b>${esc(n)}</b><button class="chip" data-a="jrPage" data-v="${esc(n)}" aria-label="${esc(n)}の要点を読む">要点</button>${jrA("chip", jrUrl(k), "写真", n + "の写真を見る")}${jrA("chip", jrMap(n), "地図", n + "をGoogleマップで見る")}</div>`).join("")}</div>`);
}

/* ===== なぜ？ =====
   決まり・数字の理由。why.js の why = {問題id: [[[問い, 答え]…], [[出典, URL]…], 理由まで資料で確かめたか]}、whyS = {一問一答の文id: [問題id, 使う番号]}。作り方は 02_work/exam/なぜ/書き方.md */
const whySrc = l => l.filter(s => /^https?:\/\//.test(s[1])).map(s => `<a href="${esc(s[1])}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a>`).join("、");
async function whyShow() {
  const id = R?.ids?.[R.i], n = view.name; if (!id || !["sb", "qz"].includes(n) || subjOf(id) !== "施工" || !$("#app .exp")) return;
  if (!window.EX.why) try { await load("why"); } catch (x) { return; }
  const e = $("#app .exp"); if (!e || R?.ids?.[R.i] !== id || view.name !== n || e.querySelector(".why")) return;
  const b = base(id), s = n === "sb" ? window.EX.whyS[b] : [b], w = s && window.EX.why[s[0]]; if (!w) return; const l = s[1] ? s[1].map(i => w[0][i]).filter(Boolean) : w[0]; if (!l.length) return;
  const h = `<div class="why"><h4>なぜ？</h4><dl>${l.map(([k, t]) => `<dt>${esc(k)}</dt><dd>${esc(t)}</dd>`).join("")}</dl><p class="sub">${w[1].length ? `${w[2] ? "根拠" : "参考"} ${whySrc(w[1])}。` : ""}AIが作りました。${w[2] ? "" : "理由を書いた資料での裏づけは取れていません。"}</p></div>`, t = e.querySelector(".tm") || (n === "sb" ? e.querySelector('[data-a="sSrc"]') : e.querySelector("#memo"));
  t ? t.insertAdjacentHTML("beforebegin", h) : e.insertAdjacentHTML("beforeend", h);
}
/* ===== 用語を検索 =====
   答えが出たあとに、問題文と解説に出てくる主要な用語（terms.js の一覧と、会社の仕事の用語カードの見出し）を4つまで選び、Google検索のボタンを出す */
let tmD; const tmDic = () => { if (tmD) return tmD; tmD = new Map(); (window.TERMS || []).forEach((l, i) => l.split("|").forEach(w => tmD.set(w, i))); for (const c of WORK.c) { if (c.s === "ARRCHのこと") continue; const w = c.w.replace(/[（(].*$/, "").trim(); if (!/^(逃げ|見切|散り|見付け|弾性|有効幅|上棟|納まり)$/.test(w) && w.length >= (c.s === "建築専門用語" ? 2 : 3) && w.length < 21 && !tmD.has(w)) tmD.set(w, 1); } return tmD; };
let tmI; const tmIdx = () => { if (tmI) return tmI; tmI = new Map(); for (const w of tmDic().keys()) { const k = w.slice(0, 2); (tmI.get(k) || tmI.set(k, []).get(k)).push(w); } tmI.forEach(l => l.sort((a, b) => b.length - a.length)); return tmI; };
// 長い言葉を先に取る。英字・カタカナ・漢字の途中では切らない
const tmKind = c => !c ? 0 : /[ァ-ヶー]/.test(c) ? 1 : /[A-Za-zＡ-Ｚａ-ｚ0-9０-９]/.test(c) ? 2 : /[一-龥々]/.test(c) ? 3 : 0;
const tmScan = t => { const o = []; for (let i = 0; i < t.length - 1; i++) { const w = (tmIdx().get(t.slice(i, i + 2)) || []).find(w => { if (!t.startsWith(w, i)) return false; const a = tmKind(t[i - 1]), z = tmKind(t[i + w.length]), s = tmKind(w[0]), e = tmKind(w.at(-1)); return !(a && a === s && (a < 3 || w.length < 3)) && !(z && z === e && (z < 3 || w.length < 3)); }); if (w) { o.push([w, i]); i += w.length - 1; } } return o; };
// 「越屋根は、…」「グラウティングとは…」のように、文の主語になっている言葉も用語とみなす
const tmSub = t => { const w = (t.trim().match(/^[「『]?([^、。「」『』（）()\s]{2,18}?)[」』]?(?:[（(][^）)]*[）)])?(?:とは|は、)/) || [])[1]; return w && w.length > 2 && /^[一-龥々ァ-ヶーA-Za-zＡ-Ｚ・\-]+([りきけげえいみめ][一-龥々ァ-ヶー]+)?$/.test(w) && !/(者|側|部分|場合|方向|以上|以下|以外|等|時|内|後|前|面|型|計画|建築物|事務所|病院|図書館|美術館|住宅|学校|工事|高齢者|国|大臣|知事|コンクリート)$/.test(w) ? w : ""; };
const tmFind = (q, e, skip) => { const sb = tmSub(q), m = new Map(sb && !skip(sb) ? [[sb, { w: sb, q: 1, n: 1, i: 0, sb: 1 }]] : []), put = (t, p) => { for (const [w] of tmScan(t)) { const x = m.get(w) || { w, q: 0, n: 0, i: m.size }; x.n++; if (p) x.q = 1; m.set(w, x); } }; put(q, 1); put(e, 0); return [...m.values()].filter(x => !skip(x.w) && !(sb && x.w !== sb && sb.includes(x.w))).map(x => ({ ...x, v: -(tmDic().get(x.w) ?? 2) + (x.sb ? 4 : 0) + x.q * 3 + Math.min(3, x.n) })).sort((a, b) => b.v - a.v || a.i - b.i).slice(0, 4).sort((a, b) => a.i - b.i).map(x => x.w); };
const tmUrl = (w, s) => "https://www.google.com/search?q=" + encodeURIComponent(w + (s === "浜松の住宅会社" ? "" : s === "銀行・お金のこと" ? " とは 住宅ローン" : WORKS.includes(s) ? " とは 住宅" : " とは 建築"));
function tmShow() {
  const id = R?.ids?.[R.i], e = $("#app .exp"); if (!id || !e || !["sb", "qz", "cq", "lc"].includes(view.name) || e.querySelector(".tm")) return;
  const s = subjOf(id), n = view.name, q = n === "sb" ? sv(id) : n === "qz" ? POOL[base(id)] : card_(id); if (!q || s === "英単語") return;
  const jr = s === "計画" ? window.EX.jirei || [] : [], l = n === "sb" ? tmFind(strip(q.t), [q.b, q.why].map(x => strip(x || "")).join("。"), w => jr.some(x => x.slice(2).includes(w))) : n === "qz" ? tmFind(strip([q.q, ...(q.o || [])].join("。")), strip(q.e || ""), w => jr.some(x => x.slice(2).includes(w))) : tmFind(q.w, strip(q.b || ""), w => jr.some(x => x.slice(2).includes(w)));
  if (!l.length) return; const h = `<div class="tm"><p class="sub">用語を検索</p><div class="chips">${l.map(w => jrA("chip", tmUrl(w, s), I('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>') + `<span>${esc(w)}</span>`, w + "をGoogleで検索する")).join("")}</div></div>`, mm = e.querySelector("#memo");
  mm ? mm.insertAdjacentHTML("beforebegin", h) : e.insertAdjacentHTML("beforeend", h);
}

// 建物ごとのまとめ。計画の一問一答の正しい文と、過去問の「最も不適当なもの」で答えではない選択肢（＝正しい文）から、その建物の文を集める（事例の単元を先に）
const jrFacts = m => { const o = [], key = t => t.replace(/[（(][^）)]*[）)]|[\s、。・「」]/g, ""); const S = [...(window.EX.s_pl || [])].sort((a, b) => /^(f10d77|226705)/.test(b.id) - /^(f10d77|226705)/.test(a.id)).map(x => x.t), Q = (window.EX.q_pl || []).filter(q => q.o?.length === 4 && +q.a >= 1 && /不適当/.test(q.q)).flatMap(q => q.o.filter((_, i) => i !== q.a - 1)); for (const x of [...S, ...Q]) { const t = strip(x).replace(/\s+/g, " ").trim(); if (!m.some(k => t.includes(k)) || !jrFind(t).some(j => j[3] === m)) continue; const k = key(t); if (!o.some(y => y.k.includes(k) || k.includes(y.k))) o.push({ k, t }); } return o.slice(0, 12).map(x => x.t); };
// なぜ試験に出るのか。jireiWhy = {名前: [背景, 建築・歴史での価値, 試験で問われる所, [[出典の名前, URL]…]]}
const jrWhy = n => { const w = window.EX.jireiWhy?.[n]; return w ? `<h3 class="jrh">なぜ試験に出るのか</h3><dl class="jrw">${["背景", "建築・歴史での価値", "試験で問われる所"].map((t, i) => w[i] ? `<dt>${t}</dt><dd>${esc(w[i])}</dd>` : "").join("")}</dl><p class="sub jrs">出典 ${w[3].filter(x => /^https?:\/\//.test(x[1])).map(x => `<a href="${esc(x[1])}" target="_blank" rel="noopener noreferrer">${esc(x[0])}</a>`).join("、")}。この説明はAIが作りました。</p>` : ""; };
A.jrPage = async b => { const x = window.EX.jirei.find(x => x[0] === b.dataset.v); if (!x) return; const [n, q] = x, m = jrM(x); try { await Promise.all([load("s_pl"), load("q_pl")]); } catch (e) { return toast("読み込めませんでした。電波を確かめてください"); } const l = jrFacts(m);
  sheet(n, `<div class="jr2">${jrA("btn", jrUrl(q), "写真を見る", n + "の写真を見る")}${jrA("btn", jrMap(n), "地図で見る", n + "をGoogleマップで見る")}</div>` + jrWhy(n) + (l.length ? `<h3 class="jrh">試験に出た要点</h3><ul class="jrl">${l.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : `<p class="sub">この事例を説明した試験の文は、まだ教材にありません。</p>`)); };

/* ===== 問題のおかしい所の報告 =====
   解いている画面の旗から送る。G.rp に残り、毎朝の自動更新（9:25ごろ）でClaudeが読み、直して rpDone で結果を返す */
const RPK = ["問題文", "答え・選択肢", "解説", "情報が古い", "その他"]; let RP = null;
const rpX = id => { try { const q = view.name === "sb" ? { q: sv(id).t } : view.name === "qz" ? item(id) : { q: card_(id).w }; return cut_(strip(q.q), 120); } catch (e) { return ""; } };
Object.assign(A, {
  rep: () => { const id = R.ids[R.i], o = G.rp.find(r => r.q === id && !r.st); RP = { q: id, v: view.name, x: rpX(id), id: o?.id, k: new Set(o?.k.split("、") || []) }; sheet("おかしい所を報告", `<p class="sub">${esc(RP.x)}</p><p class="rpq">どこがおかしいですか</p><div class="chips rpc">${RPK.map(k => `<button class="chip ${RP.k.has(k) ? "on" : ""}" data-a="repK" data-v="${k}" aria-pressed="${RP.k.has(k)}">${k}</button>`).join("")}</div><label class="rpq" for="rpn">ひとこと（なくても送れます）</label><textarea id="rpn" rows="3" maxlength="300" placeholder="例: 源泉徴収票ではなく、事前審査だと思う">${esc(o?.n || "")}</textarea><p class="sub">お客様の名前は書かないでください。</p><button class="btn main" data-a="repGo">報告する</button>`); },
  repK: b => { const v = b.dataset.v; RP.k.has(v) ? RP.k.delete(v) : RP.k.add(v); b.classList.toggle("on", RP.k.has(v)); b.setAttribute("aria-pressed", RP.k.has(v)); },
  repGo: () => { const n = $("#rpn").value.trim().slice(0, 300); if (!RP.k.size && !n) return toast("どこがおかしいか、1つ選んでください"); const r = { id: RP.id || "r" + uid(), q: RP.q, v: RP.v, k: RPK.filter(k => RP.k.has(k)).join("、") || "その他", n, x: RP.x, d: day(), st: 0, m: "", sn: 0 }, i = G.rp.findIndex(x => x.id === r.id); i < 0 ? G.rp.push(r) : G.rp[i] = r; saveG(); $("#sheet").close(); $("#app .rpb")?.setAttribute("aria-pressed", "true"); toast("報告しました。次の朝の更新で確かめます"); },
  reps: () => { G.rp.forEach(r => { if (r.st) r.sn = 1; }); saveG(); go("reps"); }
});
// 毎朝の自動更新が使う。rpNew()=まだ見ていない報告、rpDone(番号, 1=直した/2=直さなかった, 結果の文)
const rpNew = () => G.rp.filter(r => !r.st), rpDone = (id, st, m) => { const r = G.rp.find(x => x.id === id); if (!r || ![1, 2].includes(st) || !m) return false; Object.assign(r, { st, m: String(m).slice(0, 300), sn: 0 }); saveG(); return true; };
const rpMsg = () => { const l = G.rp.filter(r => r.st && !r.sn); return l.length ? `<button class="msg" data-a="reps" style="display:block;width:100%;text-align:left">報告した問題を確かめました（${l.length}件）。結果を見る</button>` : ""; };
V.reps = () => top_("報告した問題", "settings") + (G.rp.length ? [...G.rp].reverse().map(r => `<section class="group pad rp_"><p><span class="pill ${r.st === 1 ? "" : "w"}">${["確認待ち", "直しました", "直しませんでした"][r.st]}</span><span class="sub">　${jd(r.d)}・${esc(r.k)}</span></p><p>${esc(r.x)}</p>${r.n ? `<p class="sub">報告: ${esc(r.n)}</p>` : ""}${r.m ? `<p><b>結果</b>　${esc(r.m)}</p>` : ""}</section>`).join("") : `<p class="group pad">報告はまだありません。</p>`);

/* ===== 復習（忘却曲線） =====
   覚え具合ごとに、次に復習する日を延ばす（DAYS。当日・翌日・3日・7日・14日・30日。正解で1つ進み、まちがえると当日に戻る）。
   思い出せる見込みは、復習する日にちょうど9割になる曲線（FSRSで使われている式）で見積もる目安。本人の成績で合わせた値ではない。まちがえた問題は、答えを見た直後でも5割とみなす */
const keepR = (r, ago) => (r[0] < 2 ? .5 : 1) * (1 + 19 / 81 * Math.max(0, ago) / Math.max(.5, DAYS[r[0]])) ** -.5, agoOf = r => Math.max(0, DAYS[r[0]] - daysTo(r[1])), dueN = () => dueQ().length + dueS().length + dueW();
const memL = () => [...Object.keys(G.q).filter(exists).map(k => G.q[k]), ...Object.keys(G.c).filter(k => isS(k) ? exists(k) : !k.startsWith("law:") && !BYID[k.split("-")[0]] && exists(k)).map(k => G.c[k]), ...decks().flatMap(d => d.words.map(w => rec(d, w)).filter(Boolean).map(r => [r.lv, r.due]))].filter(r => r[1]);
// 忘れかけの順（思い出せる見込みが低い順）。同じくらいなら混ぜる
const urg = (ids, st) => shuffle(ids).map(i => [keepR(st[i], agoOf(st[i])), i]).sort((a, b) => a[0] - b[0]);
A.revGo = () => {
  const n = G.set.size, av = l => l.slice(0, n).reduce((a, x) => a + x[0], 0) / Math.min(n, l.length), wd = decks().flatMap(d => pick(d, "due").map(w => { const r = rec(d, w), q = [r.lv, r.due]; return [keepR(q, agoOf(q)), w.id]; })).sort((a, b) => a[0] - b[0]);
  const [v, l] = [["qz", urg(dueQ(), G.q)], ["sb", urg(dueS(), G.c)], ["lc", urg(dueC(), G.c)], ["w", wd]].filter(x => x[1].length).sort((a, b) => av(a[1]) - av(b[1]))[0] || []; if (!v) return go("mem");
  REV = 1; if (v === "w") return start({ id: null, kind: "due", type: "quiz" });
  const x = l.map(i => i[1]), p = v === "sb" && pickS(x.slice(0, n * 3), new Set(), n);   // 一問一答は、同じ解説の文を続けて出さない
  open_(p?.length ? p : shuffle(x.slice(0, n)), { back: { name: "top" }, v, name: "復習" });
};
A.mem = () => go("mem");
const nextR = () => { const t = day(), l = memL().map(r => r[1]).filter(d => d > t).sort()[0]; return l ? [daysTo(l), memL().filter(r => r[1] === l).length] : null; };
function revBtn() {
  const n = dueN(), x = n ? null : nextR(); if (!n && !x) return "";
  return `${n ? `<button class="btn blue big2 rvb" data-a="revGo"><span><small>忘れかけの問題</small>復習する</span><small>${nf(n)}問</small></button>` : ""}<button class="btn plain memb" data-a="mem">${n ? "記憶の段階を見る" : `次の復習は${x[0] === 1 ? "明日" : x[0] + "日後"}に${nf(x[1])}問・記憶の段階を見る`}</button>`;
}
V.mem = () => {
  const l = memL(), n = dueN(), N = ["当日もう一度", "翌日に確認", "3日後に確認", "1週間後に確認", "2週間後に確認", "1か月後に確認"], S_ = ["まちがえた", "覚えたて", "ほぼ覚えた", "ほぼ覚えた", "覚えた", "覚えた"], cnt = [1, 2, 3, 4, 5, 6].map(i => l.filter(r => r[0] === i).length), mx = Math.max(1, ...cnt), av = d => l.reduce((a, r) => a + keepR(r, agoOf(r) + d), 0) / l.length * 100, P = Array.from({ length: 15 }, (_, d) => l.length ? av(d) : 0), t = day(), W = Array.from({ length: 7 }, (_, i) => i ? l.filter(r => daysTo(r[1]) === i).length : n), wm = Math.max(1, ...W), lo = Math.min(50, Math.floor(P[14] / 10) * 10), X = d => 8 + d * 20.5, Y = p => 12 + (100 - p) / (100 - lo) * 96;
  if (!l.length) return top_("記憶の段階", "topv") + `<p class="group pad">問題を解くと、覚え具合と次に復習する日が、ここに出ます。</p>`;
  return top_("記憶の段階", "topv") + (n ? `<button class="btn blue big2" data-a="revGo"><span><small>忘れかけの順に出します</small>復習する</span><small>${nf(n)}問</small></button>` : `<p class="group pad"><b>いま復習する問題はありません</b><span class="sub" style="display:block">忘れかけたころに、また出します。</span></p>`) +
    `<h2>思い出せる見込み</h2><section class="group pad"><p class="gl"><b>今日 ${Math.round(P[0])}%</b><span class="sub">学んだ${nf(l.length)}問の平均</span></p><svg class="fgt" viewBox="0 0 304 136" role="img" aria-label="復習しない場合の見込み。今日${Math.round(P[0])}%、7日後${Math.round(P[7])}%、14日後${Math.round(P[14])}%"><path class="g" d="M8 ${Y(100)}H295M8 ${Y((100 + lo) / 2)}H295M8 ${Y(lo)}H295"/><path class="l" d="M${P.map((p, d) => `${X(d).toFixed(1)} ${Y(p).toFixed(1)}`).join("L")}"/>${[0, 7, 14].map(d => `<circle cx="${X(d)}" cy="${Y(P[d])}" r="4.5"/><text x="${d ? X(d) - (d > 7 ? 2 : 0) : 8}" y="${Y(P[d]) + (Y(P[d]) > 88 ? -10 : 19)}" text-anchor="${d ? d > 7 ? "end" : "middle" : "start"}" class="v">${Math.round(P[d])}%</text><text x="${d ? X(d) : 8}" y="130" text-anchor="${d ? d > 7 ? "end" : "middle" : "start"}">${d ? d + "日後" : "今日"}</text>`).join("")}</svg><p class="sub">このまま復習しない場合の見込みです。忘却曲線の式で計算した目安で、実際の正答率ではありません。まちがえた問題は、当日でも5割とみなします。</p></section>
    <h2>記憶の段階</h2><section class="group pad mstg">${cnt.map((c, i) => `<div><span class="t"><b>${N[i]}</b><small>${S_[i]}</small></span><span class="fat"><i class="s${[1, 2, 3, 3, 4, 4][i]}" style="--v:${c / mx * 100}"></i></span><em>${nf(c)}</em></div>`).join("")}<p class="sub">復習の日に正解すると下の段へ進み（4択の用語で時間がかかったときは、そのまま）、次の復習までの間が延びます。まちがえると「当日もう一度」に戻ります。</p></section>
    <h2>これからの復習</h2><div class="group pad"><div class="g7" role="img" aria-label="${W.map((c, i) => `${i ? i + "日後" : "今日"} ${c}問`).join("、")}">${W.map((c, i) => `<span><em>${c || ""}</em><i style="height:${c / wm * 120}px"></i>${i ? +day(i).slice(5, 7) + "/" + +day(i).slice(8) : "今日"}</span>`).join("")}</div></div>
    <h2>種類ごとに復習する</h2><div class="group">${[["問題", dueQ().length, "dueQ", "問"], ["一問一答", dueS().length, "dueS_", "問"], ["用語・単語", dueW(), "dueC", "語"]].map(([a, c, k, u]) => lis(a, "", `<span class="v">${nf(c)}${u}</span><span class="st_ ${c ? "" : "off"}">${c ? "開始" : "完了"}</span>`, `data-a="${k}"`, !c)).join("")}</div>`;
};
V.top = () => {
  const e = G.ex, n = daysTo(e.date), t = total(isExamField), today = dayTotal(day()), c = chain(), q = Math.max(0, quota() - newToday()), L = lastOf(), [m, a, b] = hello(c), goal = G.set.goal, nw = NEWS.items.filter(x => !G.nr[x.id]).length, go_ = (on, x) => `<span class="st_ ${on ? "" : "off"}">${on ? x || "開始" : "完了"}</span>`;
  return top_("ホーム", "", `<button class="gb" data-a="settings" aria-label="設定">${TUNE}</button>`) + msgBox() + (needBk() ? `<button class="msg" data-a="settings" style="display:block;width:100%;text-align:left">記録の控えをしばらく書き出していません。ここから設定を開き、「控えを書き出す」を押してください。</button>` : "") + rpMsg() + scene(m, esc(a), b) + revBtn() +
    `<section class="group pad stk"><div class="stt"><span class="fire"><b data-cnt="${c.run}">${c.run}</b><small>日連続</small></span><span class="sub">自己ベスト ${c.best}日<br>お休みチケット ${c.tk}枚</span></div>${week7(c)}<p class="gl" style="margin-top:16px"><b>今日 ${today.n}問</b><span class="sub">目標 ${goal}問</span></p><span class="fat"><i data-g="goal" style="--v:${Math.min(100, today.n / goal * 100)}"></i></span></section>
    ${L || G.exd ? `<button class="btn main big2 glow" data-a="resume"><span><small>前回の続き</small>${esc(G.exd ? "過去問 " + uName(BYID[G.exd.u]) : L.t)}</span><small>${esc(G.exd ? "途中から再開" : L.sub)}</small></button>` : ""}
    <h2>今日やるもの</h2><div class="group tdy">${lis("一問一答（一級建築士）", "正しいか誤りかを、一文ずつ答えます", go_(1), 'data-a="sGo"')}${lis("新しい問題（一級建築士）", quota() ? `1日${quota()}問（週6日）で、試験${n > 45 ? "45日前" : "日"}までにひと通り終わります` : "ひと通り終わりました", (q ? `<span class="v">${q}問</span>` : "") + go_(q), 'data-a="todayNew"', !q)}${NEWS.items.length ? lis("ニュースを読む", "", (nw ? `<span class="v">${nw}件</span>` : "") + go_(nw, "読む"), 'data-a="news"') : ""}</div>
    ${NEWS.items.length ? `<h2>新しいニュース</h2><div class="nws">${[...NEWS.items].sort(byP).filter(x => x.c === "local").slice(0, 2).concat([...NEWS.items].sort(byP).filter(x => x.c === "arch").slice(0, 2)).map(nCard).join("")}</div><button class="btn" style="margin-top:12px" data-a="news">ニュースをすべて見る</button>` : ""}
    <h2>試験まで</h2><button class="group pad" data-a="road" id="count"><span class="sub">${esc(e.name)}まで</span>${n >= 0 ? `${wkE() ? `<span class="hero"><span>週末はあと</span><b>${wkE()}</b><span>回</span><span class="wk">${n}日</span></span>` : `<span class="hero"><span>あと</span><b>${n}</b><span>日</span></span>`}` : `<span class="hero"><b style="font-size:28px;line-height:36px">試験日を過ぎました</b></span>`}<span class="sub">${e.date.slice(0, 4)}年${jd(e.date)} ${e.tent ? '<span class="pill w">予想日・公式発表前</span>' : ""}</span><span class="two"><span><b>${secs(t.s)}</b><span class="sub">試験勉強の累計${e.goal ? `（目標 ${e.goal}時間）` : ""}</span></span><span><b>${secs(today.s)}</b><span class="sub">今日の勉強</span></span></span>${e.goal ? thin(Math.min(100, t.s / 36 / e.goal)) : ""}${plan()}</button>${roadP()}
    ${G.exd ? exdBox() : ""}${goalBox()}
    <h2>時間をはかる</h2><div class="group pad">${G.tm ? `<p class="sub" style="text-align:center">${esc(G.tm.s)}・${esc(G.tm.k)}</p><p class="run" id="clk">0:00:00</p><div class="row"><button class="btn" data-a="tmDrop">取り消す</button><button class="btn main" data-a="tmStop">終えて記録する</button></div>` : `<div class="row"><select id="ts" aria-label="分野">${FIELDS.map(s => `<option>${s}</option>`).join("")}</select><select id="tk" aria-label="勉強の種類">${KINDS.map((s, i) => `<option ${i === 2 ? "selected" : ""}>${s}</option>`).join("")}</select></div><button class="btn" style="margin-top:12px" data-a="tmStart">はかり始める</button>`}</div><p class="note">問題と用語を解いた時間は自動で入ります。テキストや動画の時間をはかるときに使ってください。</p>`;
};
/* ===== ホームの住まいの場面・育つ場面・なかまのページ ===== */
// ステージの場面。いまのステージが先頭で、右へ払うと前のステージ（並びは右から左なので、はじめからいまのステージが見える）
const slide = (i, now, tot, pic, body) => `<div class="isl" ${now ? "" : 'data-old="1"'}><div class="ish"><span><b>STAGE ${i}</b><span class="sub">${IE.HNAME[i - 1]}</span></span><span class="isb">${i > 1 && tot > 1 && i > now0 - tot + 1 ? `<button class="gb" data-a="stMv" data-d="-1" aria-label="STAGE ${i - 1}を見る">${BACK_}</button>` : ""}${i < now0 ? `<button class="gb nx" data-a="stMv" data-d="1" aria-label="STAGE ${i + 1}を見る">${BACK_}</button>` : ""}</span></div>${pic}${body}</div>`;
let now0 = 1; const BACK_ = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function slides(m, s) {
  const o = s.home, see = seeN("home"), old = IE.HDONE.filter((d, i) => d <= see && i + 1 < o.lv).length; now0 = o.lv;
  const bar = (p, l, f, g) => `<span class="gl"><b>${l}</b><span class="pc_"><span ${g ? `data-cnt="${p}"` : ""}>${p}</span><small>%</small></span></span><span class="fat gr"><i ${g ? 'data-g="ie_home"' : ""} style="--v:${p}"></i></span><span class="sub">${f}</span>`;
  const l = [slide(o.lv, 1, old + 1, `<button class="ieo" data-a="pals" aria-label="なかまを見る">${stageP(m, s)}</button>`, `<button class="iep" data-a="pals">${bar(o.to, "このステージ", o.n > see ? "変化があります" : o.left ? `あと${nf(o.left)}点で完成${o.down}` : STN + "軒すべて完成しました", 1)}</button>`)];
  for (let i = old; i >= 1; i--) { const c = "abcdefghijklmnop"[i - 1], d = String(G.ie["dn" + c] || ""), n = G.ie["sc" + c]; l.push(slide(i, 0, old + 1, `<div class="ieo" role="img" aria-label="STAGE ${i} ${IE.HNAME[i - 1]}の完成した姿">${IE.scene(HD(i), {}, "joy", Math.min(ieN("main"), 2 * i + 1), "", 0)}</div>`, `<div class="iep">${bar(100, '<em class="okp">完成</em>', d ? `${+d.slice(0, 4)}年${+d.slice(4, 6)}月${+d.slice(6)}日・ここまでに${nf(n || 0)}問` : "")}</div>`)); }
  return `<div class="isw" tabindex="${old ? 0 : -1}" aria-label="ステージの絵。左右に動かすと前のステージが見られます">${l.join("")}</div>`;
}
A.stMv = b => { const w = b.closest(".isw"); w.scrollBy({ left: +b.dataset.d * w.clientWidth, behavior: still.matches ? "auto" : "smooth" }); };
// ホームに出る仲間は、いちばん最近に勉強した分野の子が1人だけ。ペットは出会った子が、それぞれの場所にいる。全員に会えるのは「なかま」のページ
const buddy = s => { const l = [G.lf?.[0]]; for (const d of Object.keys(G.log).sort().reverse()) { const e = {}; for (const [k, r] of Object.entries(G.log[d])) { const s = k.split("|")[0]; e[s] = (e[s] || 0) + r[1]; } l.push(...Object.keys(e).filter(s => e[s]).sort((a, b) => e[b] - e[a])); if (l.length > 12) break; } return l.map(s => s && kidOf(s)).find(k => k && s[k].n && !s[k].gone) || ""; };
// 最後に解いた分野を残す
let DUP = 0; const keepPk1 = keepPk; keepPk = (id, r, lv) => { DUP = r && lv > 1 && r[1] > day() ? 1 : 0; return keepPk1(id, r, lv); };   // 復習の日より前に、同じ問題にまた正解した分は、点から引く
const logT1 = logT; logT = (d, s, k, sec, n = 0, ok = 0) => { if (n && DUP && inSt(s) && !(R ? R.rv : run?.rv)) G.ut.dup = (G.ut.dup || 0) + n + ok; if (n) DUP = 0; if (n && kidOf(s)) G.lf = [s, Date.now()]; return logT1(d, s, k, sec, n, ok); };
const stageP = (m, s = ieS()) => { const b = buddy(s); if (s.main.w > 1 && !["joy", "cool"].includes(m)) m = "sad"; return IE.scene(seeN("home"), Object.fromEntries(CO_.filter(k => IW[k].pet).map(k => [k, s[k].gone ? 0 : seeN(k)])), MOOD[m] || m, seeN("main"), b && [b, Math.max(1, seeN(b))], Math.max(s.home.w, s.main.w)); };
function scene(m, a, b) {
  refit(); markSt();
  const s = ieS(), g = grown(s), wl = [s.main.w && s.main.met && "一級建築士", s.home.w && s.home.met && "会社の仕事"].filter(Boolean); if (wl.length && m !== "cool") b = `${wl.join("と")}の勉強が空いて、庭の草が伸びています。`;
  return `<section class="iec"><p class="iesay"><b>${a}</b><span class="sub">${b}</span></p>${slides(m, s)}${g.length ? `<button class="btn main glow" data-a="growGo">${g.length > 1 ? `${g.length}つの変化があります` : `${ieNm(g[0].k)}に変化があります`}</button>` : ""}</section>${careP(s)}`;
}
// 気にかけたい仲間。いなくなった子、今日解かないと下がる子の順に、2人まで
const goBtn = k => IW[k].s ? `data-a="ieGo" data-s="${IW[k].s}"` : `data-a="book" data-i="${IW[k].b}"`;
function careP(s) {
  const urg_ = k => s[k].gone ? 1 : s[k].miss >= AWAY - 1 ? 2 : 0;   // 今日が期限の子を先に
  const l = CO_.filter(k => s[k].met && (s[k].gone || s[k].miss >= FREE)).sort((a, b) => urg_(b) - urg_(a) || !!IW[b].s - !!IW[a].s || s[b].miss - s[a].miss), row = (k, t, u) => `<button class="ieh_" ${goBtn(k)}><span class="${s[k].gone || !s[k].met ? "sil" : ""}">${IE.fig(k, Math.max(1, seeN(k)), s[k].met ? "sad" : "smile", 54)}</span><span class="t"><b>${t}</b><span class="sub">${u}</span></span><span class="st_">開始</span></button>`;
  if (l.length) return l.slice(0, 2).map(k => { const o = s[k], n = ieNm(k), f = ieOf(k); return o.gone ? row(k, `${n}がいなくなりました`, `${f}をあと${o.back}問解くと帰ってきます`) : o.miss < AWAY - 1 ? row(k, `${n}が待っています`, `${f}が${o.miss}日空きました。今日解かないと経験値が減ります`) : row(k, `${n}がさみしそうです`, o.aff ? `${f}を今日解かないと、好感度が下がります` : `${f}を今日解かないと、いなくなります`); }).join("") + (l.length > 2 ? `<button class="btn plain" data-a="pals">ほか${l.length - 2}人のようすを見る</button>` : "");
  const z = SUBJ.map(kidOf).find(k => !s[k].met); return z && s.main.met ? row(z, `${IW[z].s}の仲間がまだいません`, "1問解くとやってきます") : "";
}
// 家は、いまの姿から新しい姿まで、間の工事を順に見せる
function buildUp(a, b) { const l = Array.from({ length: Math.min(9, b - a) }, (_, i, z = Math.min(9, b - a)) => Math.round(a + (b - a) * (i + 1) / z)), v = view; let i = 0; const f = () => { const e = $(".gwp.h .nw1"); if (!e || view !== v || i >= l.length) return; e.innerHTML = IE.home(l[i], 300); e.classList.toggle("end", i === l.length - 1); const t = $(".gwn"); if (t) { t.textContent = ieL("home", l[i]); t.nextElementSibling.textContent = IE.HSAY[l[i] - 1]; } i++; setTimeout(f, 750); }; setTimeout(f, 650); }
V.grow = () => {
  const v = view, x = v.g[v.i || 0], { k, a, b } = x, h = k === "home", mv = h && a && !still.matches, c = mv ? a : b, pic = (n, c) => `<span class="${c}">${h ? IE.home(n, 300) : IE.fig(k, n, c === "nw1" ? "joy" : "smile", c === "nw1" ? 210 : 104)}</span>`;
  if (mv) buildUp(a, b);
  return `<div class="grw"><p class="cnt">${v.g.length > 1 ? `${(v.i || 0) + 1} / ${v.g.length}` : ""}</p><h1 tabindex="-1">${h && IE.HDONE.includes(b) ? `STAGE ${stOfN(b)} 完成` : a ? `${ieNm(k)}が${h ? "変わりました" : "育ちました"}` : `${ieNm(k)}がやってきました`}</h1><div class="gwp ${h ? "h" : ""}">${a && !h ? pic(a, "od1") : ""}${pic(c, "nw1")}</div><p class="gwn">${esc(ieL(k, c))}</p>${h ? `<p class="sub">${IE.HSAY[c - 1]}</p>` : ""}<p class="sub">${h ? shT(k, b) : `${shT(k, c)}からの姿です`}</p><div class="stick"><button class="btn main" data-a="growNx">${(v.i || 0) + 1 < v.g.length ? "次を見る" : "つづける"}</button>${v.g.length - (v.i || 0) > 2 ? `<button class="btn" data-a="growAll">まとめて受け取る</button>` : ""}</div></div>`;
};
const palRow = (k, s) => { const n = seeN(k), o = s[k]; return `<button class="pal" data-a="palSee" data-i="${k}">${n && !o.gone ? (k === "home" ? IE.home(n, 104) : chara(o.w ? "sad" : "smile", 84, k)) : `<span class="sil">${IE.fig(k, n || 1, "smile", 98)}</span>`}<b>${n ? `${ieNm(k)}　${lv_(o)}` : "？"}</b><span class="sub">${ieOf(k)}</span>${o.gone ? `<small class="ng_">いなくなりました<br>あと${o.back}問で帰ってきます</small>` : n ? `${k === "home" ? "" : hrt(o)}<span class="fat"><i style="--v:${o.to}"></i></span><small>${nxt(k, o)}${o.down}</small>` : "<small>1問解くと出会えます</small>"}</button>`; };
V.pals = () => { const s = ieS(), G_ = (t, l, n = "") => `<h2>${t}</h2>${n ? `<p class="note" style="margin:-4px 4px 10px">${n}</p>` : ""}<div class="pls">${l.map(k => palRow(k, s)).join("")}</div>`; return top_("なかま", "topv") + `<div class="iec">${stageP("joy", s)}</div>${G_("いえまると家", ["main", "home"], "解いた分だけ進みます。家が1軒完成すると、次のステージへ進みます。")}${G_("一級建築士の仲間", CO_.filter(k => IW[k].s), "その科目を解いた分だけ上がります。")}${G_("会社の仕事の仲間", CO_.filter(k => IW[k].b && ieT[BK[k]]))}
  <h2>育ち方の決まり</h2><div class="group pad rule"><p><b>ステージ（いえまると家）</b>家1軒が1ステージで、全部で${STN}あります。1問解くと1点、正解ならさらに1点。復習で「ほぼ覚えた」に進むと3点、もう1段進むと3点、「覚えた」になると10点が入ります。試験勉強と会社の仕事が対象です。100%で完成し、次のステージが0%から始まります。いえまるは、50%と100%で育ちます。</p><p><b>ステージに必要な点</b>STAGE 1は${STW[0]}点で、だんだん増え、STAGE 8からは${nf(STW[7])}点で同じです。まちがえても点は減りません。復習の日より前に、同じ問題にもう一度正解しても、点は入りません。</p><p><b>科目の仲間</b>1問解くと10、正解ならさらに10の経験値が入ります。テキストや動画の時間は、1分で5です。まちがえた直後の復習では入りません。</p><p><b>勉強が空いたとき</b>${FREE}日までは減りません。${FREE + 1}日目から、毎日${Math.round((1 - CUT) * 100)}%ずつ、経験値と、いまのステージの%が減ります。ステージの減った分は、解くと戻ります（1日分は約16問）。完成したステージは減りません。</p><p><b>いなくなるとき</b>その科目が${AWAY}日空くと、仲間がいなくなります。${RETN}問解くと帰ってきます。いえまるは、いなくなりません。</p><p><b>好感度</b>1問で1、1日に5まで上がります。好感度があるうちは、いなくなる代わりに1日${HRT}ずつ下がります。</p><p>お休みチケットを使った日は、空いた日に数えません。育った姿と建てた家は、レベルが下がっても戻りません。</p></div>`; };
Object.assign(A, {
  pals: () => go("pals"), growGo: () => { const g = grown(); if (!g.length) return go("top"); view = { name: "grow", g, to: "top" }; render("same"); },
  growNx: () => { const v = view; for (const x of v.g.slice(0, (v.i || 0) + 1)) G.ie[gk(x.k)] = Math.max(G.ie[gk(x.k)] || 0, x.b); saveG(); if ((v.i || 0) + 1 < v.g.length) { view = { ...v, i: (v.i || 0) + 1 }; return render("same"); } v.to === "res" ? toRes() : go("top"); },
  growAll: () => { view.i = view.g.length - 1; A.growNx(); },
  ieGo: b => { view = { name: "csub", s: b.dataset.s }; A.sSub(); },
  palSee: b => { const k = b.dataset.i, n = seeN(k), s = ieS()[k], N = ieN(k); sheet(n ? `${ieNm(k)}　${lv_(s)}` : "まだ出会っていません", `<p class="sub">${ieOf(k)}の勉強で育ちます。${n ? `${BIG(k) ? `STAGE ${s.lv}は${nxt(k, s)}` : `経験値 ${nf(s.x)}${s.left ? `・次のレベルまで ${nf(s.left)}` : ""}`}${n < N && k !== "home" ? s.n > n ? "・変化があります" : `・次の姿は、${shT(k, n + 1)}から` : ""}` : ""}</p>${n && k !== "home" ? `<p class="sub">好感度 ${s.aff} / 100${s.gone ? `　いなくなりました。あと${s.back}問で帰ってきます` : s.miss ? `　${s.miss}日空いています` : ""}</p>` : ""}${k === "home" ? `<p class="sub">${esc(ieL(k, n))}</p><div class="alb hs">${IE.HDONE.map((d, i) => `<div class="${n <= d && (!i || n > IE.HDONE[i - 1]) ? "now" : ""}">${n >= d ? IE.home(d, 132) : '<span class="qq">？</span>'}<small>${i + 1}${n >= d ? "　" + IE.HNAME[i] : n > (IE.HDONE[i - 1] || 0) ? "　いま" : ""}</small></div>`).join("")}</div>` : ""}<div class="alb"${k === "home" ? " hidden" : ""}>${k === "home" ? "" : Array.from({ length: N }, (_, i) => `<div class="${i + 1 === n ? "now" : ""}"${i + 1 === n ? ' aria-current="true"' : ""}>${i < n ? s.gone ? `<span class="sil">${IE.fig(k, i + 1, "smile", 86)}</span>` : IE.fig(k, i + 1, "smile", 86) : '<span class="qq">？</span>'}<small>${i + 1 === n ? "いま　" : ""}${i + 1}${i < n ? "　" + esc(ieL(k, i + 1)) : ""}</small></div>`).join("")}</div>`); }
});
/* 記録: 覚えた数・累計・7日間のグラフ */
const rec0 = V.rec; V.rec = () => {
  const c = chain(), al = total(), kd = k => total((a, b) => b === k).n, w = decks().reduce((n, d) => n + counts(d)[4], 0) + Object.entries(G.c).filter(([k, r]) => !isS(k) && !gone_(k) && stq(r) === 4).length, sv4 = Object.entries(G.c).filter(([k, r]) => isS(k) && stq(r) > 2).length, q = Object.values(G.q).filter(r => stq(r) === 4).length, g = G.set.goal, ds = Array.from({ length: 7 }, (_, i) => day(i - 6)), ns = ds.map(d => dayTotal(d).n), mx = Math.max(g * 1.25, ...ns);
  return rec0().replace("<h2>カレンダー</h2>", `<h2>続けた日数</h2><section class="group pad stk"><div class="stt"><span class="fire"><b>${c.run}</b><small>日連続</small></span><span class="sub">自己ベスト ${c.best}日<br>お休みチケット ${c.tk}枚<br>連続正解の最高 ${G.cb.b}回</span></div>${week7(c)}</section>
    <h2>この7日間の問題数</h2><div class="group pad"><div class="g7" role="img" aria-label="${ds.map((d, i) => jd(d) + " " + ns[i] + "問").join("、")}。目標は${g}問">${ds.map((d, i) => `<span class="${ns[i] >= g ? "hit" : ""}"><em>${ns[i] || ""}</em><i style="height:${ns[i] / mx * 120}px"></i>${i === 6 ? "今日" : +d.slice(5, 7) + "/" + +d.slice(8)}</span>`).join("")}<u style="bottom:${g / mx * 120 + 20}px"><b>目標 ${g}</b></u></div></div>
    <button class="btn" style="margin-top:12px" data-a="mem">記憶の段階を見る</button><h2>覚えた数</h2><section class="group pad"><div class="two quad" style="margin:0"><span><b>${nf(w)}</b><span class="sub">覚えた用語と単語</span></span><span><b>${nf(q)}</b><span class="sub">得意になった問題</span></span><span><b>${nf(al.n)}</b><span class="sub">これまでの回答（合計）</span></span><span><b>${nf(sv4)}</b><span class="sub">一問一答で覚えた問題</span></span></div></section><h2>カレンダー</h2>`);
};

/* ===== ニュース ===== */
const NC = { local: "浜松の住宅会社", arch: "建築業界" }, byP = (a, b) => a.p === b.p ? (a.add < b.add ? 1 : -1) : a.p < b.p ? 1 : -1, md = d => d ? `${+d.slice(5, 7)}/${+d.slice(8)}` : "", evEnd = x => x.ev?.e || x.ev?.s || "";
const evT = x => !x.ev || !evEnd(x) ? "" : x.k === "プロポーザル・コンペ" ? `締切 ${md(evEnd(x))}` : x.ev.s && x.ev.e && x.ev.s !== x.ev.e ? `${md(x.ev.s)}〜${md(x.ev.e)}` : md(x.ev.s || x.ev.e);
const nBtn = (id, sm) => `<button class="${sm ? "gi" : "gb"} mkb" data-a="nmk" data-i="${esc(id)}" aria-pressed="${!!G.nb[id]}" aria-label="ニュースを保存">${MARK}</button>`;
const nCard = x => `<article class="nw_ ${G.nr[x.id] ? "" : "new"}"><button data-a="nOpen" data-i="${esc(x.id)}"><span class="nh"><span class="pill k_${x.c}">${esc(x.k)}</span>${x.co ? `<span class="sub">${esc(x.co)}</span>` : ""}</span><b>${esc(x.t)}</b><span class="nb_">${esc(x.b)}</span><span class="sub">${x.p.replaceAll("-", "/")}・${esc(x.by)}${evT(x) ? `・<strong>${evT(x)}</strong>` : ""}</span></button>${nBtn(x.id, 1)}</article>`;
const nBy = id => NEWS.items.find(x => x.id === id) || G.nb[id];
V.news = () => {
  const c = view.c || "local", all = c === "bm" ? Object.values(G.nb).sort(byP) : NEWS.items.filter(x => x.c === c).sort(byP), ks = [...new Set(all.map(x => x.k))], cos = c === "local" ? [...new Set(all.map(x => x.co).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ja")) : [], list = all.filter(x => (!view.k || x.k === view.k) && (!view.co || x.co === view.co)), up = c === "arch" && !view.k ? all.filter(x => evEnd(x) >= day()).sort((a, b) => evEnd(a) < evEnd(b) ? -1 : 1).slice(0, 8) : [], un = list.filter(x => !G.nr[x.id]).length, show = list.slice(0, view.n || 30);
  return top_("ニュース", "") + msgBox() + segs("nc", [...Object.entries(NC), ["bm", "保存"]], c, 'data-a="nc"') + `<div class="chips sc_">${[["", "すべて", all.length], ...ks.map(k => [k, k, all.filter(x => x.k === k).length])].map(([k, t, n]) => `<button class="chip ${(view.k || "") === k ? "on" : ""}" data-a="nk" data-v="${esc(k)}" aria-pressed="${(view.k || "") === k}">${esc(t)}<small>${n}</small></button>`).join("")}</div>${cos.length > 1 ? `<label for="nco" class="sr">会社で絞る</label><select id="nco" style="margin-top:12px"><option value="">すべての会社</option>${cos.map(x => `<option ${view.co === x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>` : ""}` +
    (up.length ? `<h2>これからの予定と締切</h2><div class="group">${up.map(x => `<button class="li" data-a="nOpen" data-i="${esc(x.id)}"><span class="dt_"><b>${md(evEnd(x))}</b><small>${x.k === "プロポーザル・コンペ" ? "締切" : x.ev.s && (!x.ev.e || x.ev.s === x.ev.e) ? "開催" : "まで"}</small></span><span class="t">${esc(x.t)}<span class="sub">${esc([x.ev.at, evT(x)].filter(Boolean).join("・"))}</span></span>${GO}</button>`).join("")}</div>` : "") +
    `<p class="nst sub"><span>${c === "bm" ? "保存した記事" : `最終更新 ${esc(NEWS.updated || "－")}`}・未読 ${un}件</span>${un ? '<button data-a="nAll">すべて読んだことにする</button>' : ""}</p>` + (show.length ? `<div class="nws">${show.map(nCard).join("")}</div>${list.length > show.length ? `<button class="btn" style="margin-top:14px" data-a="nMore">もっと見る（残り${list.length - show.length}件）</button>` : ""}` : `<div class="emp">${chara("smile", 110)}<p class="sub">${c === "bm" ? `気になる記事の ${MARK} を押すと、ここに残ります。元の一覧から消えても読めます。` : NEWS.items.length ? "該当するニュースはありません。" : "ニュースはまだ入っていません。次の更新で届きます。"}</p></div>`) + `<p class="note">公開ページをAIが読んで短くまとめたものです。大事な判断の前に、元の記事を確かめてください。</p>`;
};
Object.assign(A, {
  news: () => go("news"), nc: b => { Object.assign(view, { c: b.dataset.v, k: "", co: "", n: 30 }); render(); }, nk: b => { view.k = b.dataset.v; view.n = 30; render(); }, nMore: () => { view.n = (view.n || 30) + 30; render(); },
  nAll: () => { const c = view.c || "local"; (c === "bm" ? Object.values(G.nb) : NEWS.items.filter(x => x.c === c && (!view.k || x.k === view.k) && (!view.co || x.co === view.co))).forEach(x => G.nr[x.id] = 1); saveG(); render(); },
  nmk: b => { const id = b.dataset.i, set = on => { if (on) { const x = keep_ || nBy(id); G.nb[id] = JSON.parse(JSON.stringify(x)); } else delete G.nb[id]; saveG(); if (view.name === "marks" || view.c === "bm") render(); document.querySelectorAll(`[data-a=nmk][data-i="${CSS.escape(id)}"]`).forEach(e => e.setAttribute("aria-pressed", on)); }, keep_ = nBy(id), on = !G.nb[id]; set(on); toast(on ? "ニュースを保存しました" : "保存を外しました", () => set(!on)); },
  nOpen: b => { const x = nBy(b.dataset.i); if (!x) return; if (!G.nr[x.id]) { G.nr[x.id] = 1; saveG(); render(); } const ev = x.ev && evEnd(x) ? `<p class="evb"><b>${x.k === "プロポーザル・コンペ" ? "締切" : "日程"}</b>${[x.ev.s, x.ev.e].filter((d, i, l) => d && l.indexOf(d) === i).map(jd).join("〜")}${x.ev.at ? `<br><b>場所</b>${esc(x.ev.at)}` : ""}</p>` : "";
    sheet(x.t, `<p class="sub" style="margin:0 0 12px"><span class="pill k_${x.c}">${esc(x.k)}</span>　${esc([x.co, x.p.replaceAll("-", "/") + " 公表"].filter(Boolean).join("・"))}</p><div class="rich"><p>${esc(x.b).replace(/\n/g, "<br>")}</p></div>${ev}${x.w ? `<div class="nw see"><p><b>見どころ（AIの見立て）</b></p><p>${esc(x.w)}</p></div>` : ""}<div class="row" style="margin-top:16px;align-items:center"><a class="btn blue" style="text-decoration:none" href="${esc(x.url)}" target="_blank" rel="noopener">元の記事を開く（${esc(x.by)}）</a>${nBtn(x.id)}</div>`); }
});
/* ===== 一問一答: 一文を読んで、正しいか誤りかを答える =====
   1つの問題は、正しい文 t の「1か所」（a）。出すたびに、正しい文か、a を b に変えた文のどちらかを選ぶ。
   日を分けて覚えてきたら（段階3から）、a を隠して思い出す穴うめを混ぜる */
const sv = id => { const [b, n] = id.split("#"), x = POOL[b], [a, w, why, c] = x.v[+n || 0]; return { t: x.t, a, b: w, why, c, chk: x.chk }; };
const sWith = (s, h) => { const i = s.t.indexOf(s.a); return esc(s.t.slice(0, i)) + h + esc(s.t.slice(i + s.a.length)); };
const cardOf = id => base(id).split(".")[0];
function sCard(id) { const s = sv(id); return { w: s.t, s_: 1, u: "一問一答", t_: `「${s.a}」 ${s.why}`, b: `<p>${sWith(s, `<mark>${esc(s.a)}</mark>`)}</p><p class="sub">${esc(s.why)}</p>` }; }
// 文のしるしから、次に聞く1か所を選ぶ（覚えていない所から）
const sNext = b => Array.from({ length: SQ[base(b)] || 1 }, (_, i) => `${base(b)}#${i}`).sort((x, y) => (G.c[x]?.[0] || 0) - (G.c[y]?.[0] || 0))[0];
/* 出す順: 復習の時期が来た分（6割まで）→ 新しい分。科目をまぜ、過去問に出た文を先にし、同じカードの文は1回に1つまで。
   今日・昨日に答えを見た文の別の所は、答えが残っているので後の日に回す */
function pickS(ids, seen, n, all) {
  const st = G.c, t = day(), fresh_ = new Set(), used = new Set(), due = [], nw = [], rest = [];
  for (const i of ids) { const r = st[i]; if (r && r[0] <= 2 && r[1] >= t) fresh_.add(cardOf(i)); if (seen.has(i)) used.add(cardOf(i)); }
  for (const i of shuffle(ids)) if (!seen.has(i)) { const r = st[i]; if (!r) nw.push(i); else if (r[1] <= t) due.push(i); else rest.push(i); }
  due.sort((a, b) => st[a][1] < st[b][1] ? -1 : st[a][1] > st[b][1] ? 1 : st[a][0] - st[b][0]);
  const mix = [], weave = l_ => { const by = {}; for (const i of l_) (by[subjOf(i)] ??= [[], []])[base(i).includes(".k") ? 1 : 0].push(i);
  const q = Object.values(by).map(([p, k]) => { const o = []; let a = 0, b = 0; while (a < p.length || b < k.length) { for (let j = 0; j < 2 && a < p.length; j++) o.push(p[a++]); if (b < k.length) o.push(k[b++]); } return o; });
  for (let i = 0, m = Math.max(0, ...q.map(l => l.length)); i < m; i++) for (const l of shuffle(q)) if (l[i]) mix.push(l[i]); };
  weave(nw.filter(i => i.endsWith("#0"))); weave(nw.filter(i => !i.endsWith("#0")));   // まず全部の文を1回ずつ。同じ文の2か所め以降は、その後
  const out = [], put = (l, lim, strict) => { for (const i of l) { if (out.length >= lim) break; const c = cardOf(i); if (out.includes(i) || used.has(c) || (strict && fresh_.has(c))) continue; used.add(c); out.push(i); } };
  if (!all) { put(due, mix.length ? Math.ceil(n * .6) : n); put(mix, n, true); put(due, n); }
  // 足りないときは、同じカードから2つめ、3つめと足す（1巡ごとに分けて並べるので、すぐ隣には来にくい）
  const rounds = [shuffle(out)]; for (let k = out.length; k < n; k = out.length) { used.clear(); put(due, n); put(mix, n); put(rest, n); if (out.length === k) break; rounds.push(shuffle(out.slice(k))); }
  const r = rounds.flat(); for (let i = 1; i < r.length; i++) if (cardOf(r[i]) === cardOf(r[i - 1])) { const j = r.findIndex((x, j) => j > i && cardOf(x) !== cardOf(r[i - 1])); if (j > 0) [r[i], r[j]] = [r[j], r[i]]; else { const x = r[i], c = cardOf(x), at = r.findIndex((y, k) => k < i && cardOf(y) !== c && (!k || cardOf(r[k - 1]) !== c)); if (at >= 0) { r.splice(i, 1); r.splice(at, 0, x); } } } return r;
}
// この1回を、どの形で聞くか。o=正しい文 x=誤りの文 f=穴うめ
function sForm() {
  const k = `${R.i}/${R.rv || 0}`; if (R.fk === k) return R.fm; const id = R.ids[R.i], s = sv(id), lv = G.c[id]?.[0] || 0;
  R.fk = k; return R.fm = s.c && (R.rv || (lv >= 3 && Math.random() < (lv > 3 ? .7 : .5))) ? "f" : Math.random() < .5 ? "o" : "x";
}
function gradeS(ok, sec) {
  const id = R.ids[R.i], r = G.c[id], t = day(), lv = !ok ? 1 : !r ? 2 : r[1] <= t ? Math.min(6, r[0] + 1) : Math.max(2, r[0]);   // ○×は勘でも当たるので、1回の正解では「覚えた」に近づけない
  R.keep = r ? [...r] : null; keepPk(id, r, lv); if (!(r && ok && r[1] > t && r[0] >= lv)) G.c[id] = [lv, day(DAYS[lv])];
  addUnit(id, sec); logT(t, subjOf(id), "問題", sec, 1, ok ? 1 : 0); saveG(); R.done = true; R.ok = ok; R.sec = sec; R.res.push({ id, ok });
}
V.sb = () => {
  const id = R.ids[R.i], s = sv(id), f = sForm(), d = R.done, u = BYID[id.split("-")[0]], hit = `<mark>${esc(s.a)}</mark>`;
  const b = (v, t, x) => `<button class="ch ${!d ? "" : f === v ? "ok" : R.pick === v ? "ng" : "dim"}" ${x} data-a="sbA" data-v="${v}" ${d ? "disabled" : ""}>${t}${!d ? "" : f === v ? `<span class="ic">${CHECK}</span><span class="sr">正解</span>` : R.pick === v ? `<span class="ic">${CROSS}</span><span class="sr">あなたの答え</span>` : ""}</button>`;
  const ask = f === "f" ? "［　］に入る言葉を、思い出してください。" : "この文は、正しいですか。", txt = f === "f" ? sWith(s, R.saw ? hit : '<span class="blk"><span class="sr">かくれた言葉</span></span>') : f === "x" ? sWith(s, d ? `<s>${esc(s.b)}</s>` : esc(s.b)) : d ? sWith(s, hit) : esc(s.t);
  const why = `<p>${esc(s.why)}</p>${s.chk ? `<p class="sub"><span class="pill w">要確認</span> ${esc(s.chk)}</p>` : ""}`, more = `<button class="btn plain" data-a="sSrc" style="margin-top:6px">元の${BYID[id.split("-")[0]]?.g === "lec" ? "要点" : "過去問"}を読む</button>`;
  return xh("", mkBtn(id)) + `<h1 class="sr" tabindex="-1">${R.i + 1}問目</h1><div class="qx"><p class="cnt">${R.i + 1} / ${R.ids.length}　${esc(u ? uName(u) : "")}</p><p class="ask_">${ask}</p><p class="st1">${txt}</p></div>` +
    (f === "f" ? (R.saw ? `<section class="exp">${why}${more}</section><div class="stick"><div class="row"><button class="btn" data-a="sbF" data-v="0">出てこなかった</button><button class="btn main" data-a="sbF" data-v="1">思い出せた</button></div></div>` : `<div class="stick" style="margin-top:auto"><button class="btn main" data-a="see">答えを見る</button></div>`)
      : `<div class="ox">${b("o", '<span class="o">○</span>', 'aria-label="正しい"')}${b("x", '<span class="x">×</span>', 'aria-label="誤り"')}</div>` + (d ? `<section class="exp"><h3><span class="mk ${R.ok ? "" : "n"}">${R.ok ? CHECK : CROSS}</span>${R.ok ? "正解" : f === "o" ? "この文は正しい" : "この文は誤り"}</h3>${f === "x" ? `<p class="st2">${sWith(s, hit)}</p>` : ""}${why}${more}</section><div class="stick"><div class="row">${R.ok ? `<button class="btn" data-a="sbU">自信がなかった</button>` : ""}<button class="btn main" data-a="nextQ">次へ</button></div></div>` : `<p style="text-align:center;margin-top:14px"><button class="btn plain" data-a="sbA" data-v="-">わからない</button></p>`));
};
Object.assign(A, {
  sbA: b => { if (R.done || !settled_()) return; const v = b.dataset.v, f = sForm(), ok = v === f; R.pick = v; gradeS(ok, spent(R.t, 180)); const n = 3 + sv(R.ids[R.i]).t.length / 11; cheer(ok, R.sec < n * .6 ? 2 : R.sec < n ? 1 : 0); render(); $("#live").textContent = (ok ? "正解。" : "不正解。") + (f === "o" ? "この文は正しい" : "この文は誤り"); $('[data-a="nextQ"]')?.focus({ preventScroll: true }); },
  sbF: b => { if (R.done || Date.now() - (R.sawAt || 0) < 350) return; const ok = b.dataset.v === "1"; gradeS(ok, spent(R.t, 180)); cheer(ok, 0); next_(); },
  sbU: () => { if (!R.done || !R.ok) return; const id = R.ids[R.i], x = R.res.at(-1); unPk(id); G.c[id] = [2, day(1)]; if (x?.id === id) x.un = 1; saveG(); next_(); },
  sSrc: async () => { const id = R.ids[R.i], c = cardOf(id); try { await ready([c]); } catch (e) { return toast("要点を読み込めませんでした"); } const p = POOL[c]; if (view.name === "sb" && p?.k) return sheet("元の過去問", `<div class="rich">${p.q}${(p.o || []).map((o, i) => `<p>${i + 1}　${o}</p>`).join("")}<p><b>正解 ${ansT(p)}</b></p>${p.e}</div>${newLaw(p)}${lawChips(c, p)}`); if (view.name === "sb" && p) sheet(POOL[c].w, `<div class="rich">${POOL[c].b}</div>${newLaw(POOL[c])}`); },
  sGo: () => startBook({ b: "exam", m: "s", u: "", f: "all" }),
  dueS_: b => open_(pickS(dueS(), b?.seen || new Set(), G.set.size), { back: { name: "top" }, v: "sb", name: "一問一答" }),
  read: b => go("read", { s: view.s, i: +b.dataset.i }), sUnitGo: b => startBook({ b: "exam", m: "s", u: b.dataset.u, f: "all", back: { ...view, msg: "" } })
});
document.addEventListener("keydown", e => { if (view.name !== "sb" || $("#dlg").open || $("#sheet").open || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === "BUTTON" && e.key === "Enter") return; const v = { 1: "o", 2: "x", o: "o", x: "x" }[e.key.toLowerCase()], f_ = !R.done && R.saw && sForm() === "f"; if (f_ && ["ArrowLeft", "ArrowRight", "1", "2"].includes(e.key)) { e.preventDefault(); return A.sbF({ dataset: { v: e.key === "ArrowRight" || e.key === "1" ? "1" : "0" } }); } if (!R.done && v && sForm() !== "f") A.sbA({ dataset: { v } }); else if (e.key === "Enter") { if (R.done) A.nextQ(); else if (sForm() === "f" && !R.saw) A.see(); } });
/* 単元の一覧と、要点を読む画面（読んだら、すぐ思い出す） */
Object.assign(DEPTH, { read: 3 });
const csub0 = V.csub; V.csub = () => {
  const s = view.s; if (WORKS.includes(s)) return csub0(); const gs = cgroups(s), law = s === "条文"; if (!gs) return csub0();
  const all = SUBJ.includes(s) ? units(s, "lec").flatMap(sUnit) : [];
  return top_(s === "共通" ? "新しい傾向の対策" : s, "home") + msgBox() + (all.length ? `<button class="btn main glow" data-a="sSub">おまかせで${Math.min(G.set.size, all.length)}問を始める</button><p class="note" style="text-align:center">単元をまぜて出します。</p>` : law ? `<p class="note">e-Gov法令検索の条文です。問題で迷ったときに読み返せます。</p>` : "") + `<h2>${law ? "法令" : "単元"}</h2><div class="group">${gs.map((g, i) => { const u = units(s, "lec")[i], q = law || !u ? [] : sUnit(u), t = tally(q, G.c); return `<button class="li" data-a="read" data-i="${i}">${q.length ? ring(t, rp(pct(t.w, q.length))) : ""}<span class="t"><b>${esc(g.n)}</b><span class="sub">${q.length ? `覚えた ${good(t)} / ${q.length}問${t[1] ? `・苦手 ${t[1]}` : ""}` : `${g.ids.length}${law ? "条" : "項目"}`}</span></span>${GO}</button>`; }).join("")}</div>`;
};
A.sSub = b => { const s = view.s, ids = units(s, "lec").flatMap(sUnit), p = pickS(ids, b?.seen || new Set(), G.set.size); if (!CATCH) { G.last = ["sSub", s].join("|"); saveG(); } open_(p, { back: { ...view, msg: "" }, v: "sb", name: s, scope: ids }); };
["sSub", "dueS_"].forEach(again_);
V.read = () => {
  const g = cgroups(view.s)?.[view.i], v = view; if (!g) return top_("要点", "home"); const u = view.s === "条文" ? null : units(view.s, "lec")[view.i], q = u ? sUnit(u) : [], miss = g.ids.some(i => !i.startsWith("law:") && !POOL[i]);
  if (miss && !v.ld) { v.ld = 1; ready(g.ids).then(() => { if (view === v) { v.ng = 1; render(); } }).catch(() => { if (view === v) { v.ng = 1; v.msg = "要点を読み込めませんでした。電波のよい所で、もう一度押してください。"; render(); } }); }
  return top_(g.n, "csub") + msgBox() + (q.length ? `<button class="btn main glow" data-a="sUnitGo" data-u="${u.id}">この単元の一問一答 ${Math.min(G.set.size, q.length)}問</button><p class="note" style="text-align:center">読む前に解いても、読んですぐ解いても構いません。思い出すほど残ります。</p>` : "") +
    (miss ? v.ng ? `<button class="btn" data-a="read" data-i="${view.i}">もう一度読み込む</button>` : `<p class="msg">読み込んでいます。</p>` : `<h2>要点</h2>${g.ids.map(i => { const c = card_(i); return `<section class="exp rd"><h3>${esc(c.w)}</h3><div class="rich">${c.b}</div>${newLaw(c)}${c.law_ ? "" : lawChips(i, c)}</section>`; }).join("")}`);
};

Object.assign(ACTS, { sGo: ["#7a5cff", '<path d="M5 12.500l4 4 10-10"/>'], dueS_: ["#7a5cff", '<path d="M5 12.500l4 4 10-10"/>'], news: ["#e2553d", '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7.5 9h6M7.5 12.500h6"/>'], mkGo: ["#ff9500", '<path d="M8 5.500v13l10-6.500z"/>'] });
// 今ある記事だけ、読んだ印を持つ
{ const has = new Set(NEWS.items.map(x => x.id)); for (const k of Object.keys(G.nr)) if (!has.has(k) && !G.nb[k] && +(k.match(/^n-(\d{4})/)?.[1] || 9999) < new Date().getFullYear() - 1) delete G.nr[k]; }   // 読んだ印は、2年前より古い記事の分だけ片づける
view = { name: "top" }; render();
