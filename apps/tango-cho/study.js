"use strict";
/* 学習機能: 問題帖・用語帖・学習時間・カレンダー・苦手分析・模試・本番形式・条文。
   index.html の部品（V・A・go・render・esc・I など）の上に足す。記録は KEY2 に保存する */
const KEY2 = "benkyo-v1";
const SUBJ = ["計画", "環境・設備", "法規", "構造", "施工"], CODE = { "計画": "pl", "環境・設備": "en", "法規": "la", "構造": "st", "施工": "co", "共通": "xx" };
const WORKS = ["ARRCHのこと", "銀行・お金のこと", "土地のこと"];
const FULLS = [20, 20, 30, 30, 25], MINS = { "計画": 60, "環境・設備": 60, "法規": 105, "構造": 90, "施工": 75 };
const FIELDS = [...SUBJ, "模試・総合", ...WORKS, "英語・その他"], KINDS = ["問題", "単語・用語", "講義・テキスト", "過去問・模試", "その他"];
const GROUPS = { smart: "○×（スマート問題集）", select: "4択（セレクト過去問）", past: "年度別 過去問", mock: "合格模試", "new": "新傾向" };
const BYID = Object.assign(Object.create(null), Object.fromEntries((window.EX?.index || []).map(u => [u.id, u])));
const WORK = window.WORK || { q: [], c: [], updated: "" };
const isD = s => typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(new Date(s + "T00:00"));
const int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
const strip = h => { const t = document.createElement("template"); t.innerHTML = h; return t.content.textContent; };
const secs = n => { const m = Math.round(n / 60); return m < 60 ? `${m}分` : `${Math.floor(m / 60)}時間${m % 60 ? m % 60 + "分" : ""}`; };
const hrs = n => (n / 3600).toFixed(n < 36000 ? 1 : 0);
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const jd = s => { const d = new Date(s + "T00:00"); return `${d.getMonth() + 1}月${d.getDate()}日（${"日月火水木金土"[d.getDay()]}）`; };

function cleanG(x) {
  const o = { v: 1, q: {}, c: {}, log: {}, fl: {}, memo: {}, mock: [], own: [], tries: [], df: {}, ut: {}, bk: "", exd: null, ex: { name: "一級建築士 学科試験", date: "2027-07-25", tent: true, goal: 0, pass: [11, 11, 16, 16, 13, 94], aim: [15, 15, 25, 25, 20] }, set: { size: 10, mix: true }, tm: null };
  if (!x || typeof x !== "object") return o;
  const id = k => k.length < 80 && !["__proto__", "constructor", "prototype"].includes(k);
  for (const [k, r] of Object.entries(x.q || {})) if (id(k) && Array.isArray(r) && int(r[0], 1, 6) && isD(r[1]) && int(r[2], 1, 1e6) && int(r[3], 0, r[2])) o.q[k] = [r[0], r[1], r[2], r[3], r[4] ? 1 : 0, isD(r[5]) ? r[5] : r[1], isD(r[6]) ? r[6] : ""];
  for (const [k, r] of Object.entries(x.c || {})) if (id(k) && Array.isArray(r) && int(r[0], 1, 6) && isD(r[1])) o.c[k] = [r[0], r[1]];
  for (const [d, e] of Object.entries(x.log || {})) if (isD(d) && e && typeof e === "object") for (const [k, r] of Object.entries(e)) { const [s, t] = k.split("|"); if (FIELDS.includes(s) && KINDS.includes(t) && Array.isArray(r) && r.every(n => int(n, 0, 1e7)) && r.length === 3) (o.log[d] ??= {})[k] = r.slice(); }
  for (const k of Object.keys(x.fl || {})) if (id(k)) o.fl[k] = 1;
  for (const [k, m] of Object.entries(x.memo || {})) if (id(k) && typeof m === "string" && m) o.memo[k] = m.slice(0, 2000);
  for (const m of Array.isArray(x.mock) ? x.mock : []) if (m && isD(m.d) && Array.isArray(m.sc) && m.sc.length === 5 && m.sc.every((n, i) => n === null || int(n, 0, FULLS[i]))) o.mock.push({ id: /^[a-z0-9]{3,40}$/.test(m.id) ? m.id : uid(), d: m.d, n: String(m.n || "模試").slice(0, 60), sc: m.sc.slice(), memo: String(m.memo || "").slice(0, 500) });
  for (const [k, f] of Object.entries(x.df || {})) if (id(k) && FIELDS.includes(f)) o.df[k] = f;
  for (const [k, n] of Object.entries(x.ut || {})) if (id(k) && int(n, 0, 1e8)) o.ut[k] = n;
  if (isD(x.bk)) o.bk = x.bk;
  const d = x.exd, du = d && BYID[d.u], nums = (l, n, m) => Array.isArray(l) && l.length === n && l.every(v => int(v, 0, m)) ? l.slice() : null;
  if (du && nums(d.ans, du.n, 5) && int(d.i, 0, du.n - 1) && Number.isFinite(d.t0)) { const z = Array(du.n).fill(0); o.exd = { u: d.u, ans: d.ans.slice(), i: d.i, t0: d.t0, at: Number.isFinite(d.at) ? d.at : d.t0, el: int(d.el, 0, 360000) ? d.el : 0, lim: int(d.lim, 60, 36000) ? d.lim : (du.min || MINS[du.s]) * 60, lg: int(d.lg, 0, 360000) ? d.lg : 0, pz: int(d.pz, 0, 999) ? d.pz : 0, ov: d.ov ? 1 : 0, a0: nums(d.a0, du.n, 5), mk: nums(d.mk, du.n, 1) || z, qt: nums(d.qt, du.n, 360000) || z.slice() }; }
  // 過去問を1回解くごとの記録。ans は1問1文字の解答（紙で解いた回は空）
  const ti = new Set(), tk = new Set(); for (const t of Array.isArray(x.tries) ? x.tries : []) if (t && /^[a-z0-9]{3,40}$/.test(t.id) && !ti.has(t.id) && !(t.k && tk.has(t.k)) && /^[a-z0-9]{4,12}$/.test(t.u) && isD(t.d) && int(t.n, 1, 60) && int(t.sc, 0, t.n)) { ti.add(t.id); tk.add(t.k); o.tries.push({ id: t.id, k: Number.isFinite(t.k) ? t.k : 0, u: t.u, d: t.d, t: Number.isFinite(t.t) ? t.t : 0, n: t.n, sc: t.sc, s2: int(t.s2, 0, t.n) ? t.s2 : t.sc, sec: int(t.sec, 0, 360000) ? t.sec : 0, lim: int(t.lim, 0, 36000) ? t.lim : 0, pz: int(t.pz, 0, 999) ? t.pz : 0, ans: typeof t.ans === "string" && t.ans.length === t.n && /^[0-5]+$/.test(t.ans) ? t.ans : "", qt: nums(t.qt, t.n, 360000) || [] }); }
  if (o.exd && o.tries.some(t => t.k === o.exd.t0)) o.exd = null;                  // 採点ずみの回は、途中に戻さない
  const seen = new Set();
  for (const b of Array.isArray(x.own) ? x.own.slice(0, 200) : []) if (b && typeof b.n === "string" && b.n.trim() && Array.isArray(b.qs)) { const bi = /^own[a-z0-9]{3,40}$/.test(b.id) && !seen.has(b.id) ? b.id : "own" + uid(), qs = []; seen.add(bi); for (const q of b.qs.slice(0, 1000)) if (q && typeof q.q === "string" && typeof q.a === "string" && q.q.trim() && q.a.trim()) { const qi = /^own[a-z0-9]{3,40}$/.test(q.id) && !seen.has(q.id) ? q.id : "own" + uid(); seen.add(qi); qs.push({ id: qi, q: q.q.slice(0, 1000), a: q.a.slice(0, 1000), e: String(q.e || "").slice(0, 1000) }); } o.own.push({ id: bi, s: FIELDS.includes(b.s) ? b.s : "英語・その他", n: b.n.trim().slice(0, 40), qs }); }
  const e = x.ex || {}; if (isD(e.date)) o.ex.date = e.date; if (typeof e.name === "string" && e.name) o.ex.name = e.name.slice(0, 40); if (typeof e.tent === "boolean") o.ex.tent = e.tent; if (int(e.goal, 0, 9999)) o.ex.goal = e.goal;
  if (Array.isArray(e.pass) && e.pass.length === 6 && e.pass.every((n, i) => int(n, 0, [...FULLS, 125][i]))) o.ex.pass = e.pass.slice(); if (Array.isArray(e.aim) && e.aim.length === 5 && e.aim.every((n, i) => int(n, 0, FULLS[i]))) o.ex.aim = e.aim.slice();
  if ([5, 10, 20, 50].includes(x.set?.size)) o.set.size = x.set.size; if (typeof x.set?.mix === "boolean") o.set.mix = x.set.mix;
  if (x.tm && FIELDS.includes(x.tm.s) && KINDS.includes(x.tm.k) && Number.isFinite(x.tm.t)) o.tm = { s: x.tm.s, k: x.tm.k, t: x.tm.t, p: Object.fromEntries(Object.entries(x.tm.p || {}).filter(([i, n]) => { const [d, s, k] = i.split("|"); return isD(d) && FIELDS.includes(s) && KINDS.includes(k) && int(n, 0, 1e6); })) };
  return o;
}
let G; try { G = cleanG(JSON.parse(localStorage.getItem(KEY2))); } catch (e) { G = cleanG(null); broken = "前の学習記録を読み込めませんでした。新しい記録で始めます。"; try { const o = localStorage.getItem(KEY2); if (o) localStorage.setItem(KEY2 + "-broken", o); } catch (_) {} }
function saveG() { try { localStorage.setItem(KEY2, JSON.stringify(G)); delete unsaved.G; return true; } catch (e) { unsaved.G = "学習の記録を保存できませんでした。空き容量をご確認ください。"; return false; } }
const LIVE = ["quiz", "card", "result", "qz", "ex", "lc", "qres", "edit", "add", "mockAdd", "exam", "ownEdit", "tryAdd"];
addEventListener("storage", e => { if (e.key === KEY2 && e.newValue) { try { G = cleanG(JSON.parse(e.newValue)); regOwn(); } catch (_) {} if (!LIVE.includes(view.name)) render(); } });

/* ===== 学習時間 ===== */
function addLog(d, s, k, sec, n = 0, ok = 0) { const r = (G.log[d] ??= {})[s + "|" + k] ??= [0, 0, 0]; r[0] += Math.round(sec); r[1] += n; r[2] += ok; }
// 時計で計っている間は二重に足さず、控えておく（時計を取り消したときに記録へ戻す）
function logT(d, s, k, sec, n = 0, ok = 0) { if (G.tm) { const p = G.tm.p ??= {}, i = d + "|" + s + "|" + k; p[i] = (p[i] || 0) + Math.round(sec); sec = 0; } addLog(d, s, k, sec, n, ok); }
const dOf = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
function logSpan(a, b, s, k) { while (a < b) { const d = new Date(a), e = Math.min(b, new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime()); addLog(dOf(a), s, k, (e - a) / 1000); a = e; } }
// 1問にかけた時間。席を離れた分を数えないよう上限をつける
const spent = (t, max) => Math.min(max, Math.max(0, (Date.now() - t) / 1000));
function total(f = () => true, from = "", to = "9") { let s = 0, n = 0, ok = 0; for (const [d, e] of Object.entries(G.log)) if (d >= from && d <= to) for (const [k, r] of Object.entries(e)) { const [a, b] = k.split("|"); if (f(a, b)) { s += r[0]; n += r[1]; ok += r[2]; } } return { s, n, ok }; }
const dayTotal = d => total(undefined, d, d);
const isExamField = s => SUBJ.includes(s) || s === "模試・総合";
const studied = d => { const t = G.log[d]; return !!(t && Object.values(t).some(r => r[0] || r[1])) || !!S.log[d]; };
function streakG() { let n = 0, i = studied(day()) ? 0 : -1; while (studied(day(i))) { n++; i--; } return n; }
const daysTo = d => Math.round((new Date(d + "T00:00") - new Date(day() + "T00:00")) / 864e5);
// 英語などの単語帖の時間も入れる
const grade0 = grade; grade = function (d, w, ok, quick) { const t = run?.q?.t || Date.now(); grade0(d, w, ok, quick); logT(day(), G.df[d.id] || "英語・その他", "単語・用語", spent(t, 60), 1, ok ? 1 : 0); saveG(); };

/* ===== 問題のデータ ===== */
const got = {}, POOL = Object.create(null);
function load(name) { return got[name] ??= new Promise((res, rej) => { const s = document.createElement("script"); s.onload = () => { if (/^[qc]_/.test(name)) (window.EX[name] || []).forEach(q => POOL[q.id] = q); res(); }; s.onerror = () => { delete got[name]; rej(new Error(name)); }; if (typeof CLOUD === "undefined") { s.src = `data/exam/${name}.js`; document.head.append(s); } else CLOUD.url(name).then(u => { s.src = u; document.head.append(s); }, s.onerror); }); }
WORK.q.forEach(q => POOL[q.id] = { ...q, w_: 1, q: "<p>" + esc(q.q) + "</p>", e: "<p>" + esc(q.e).replace(/\n/g, "<br>") + "</p>", o: q.o?.map(esc), a: q.k === "tx" ? esc(q.a) : q.a });
WORK.c.forEach(c => POOL[c.id] = { ...c, w_: 1, b: "<p>" + esc(c.b) + "</p>" });
const OTHER = "英語・その他", br = t => esc(t).replace(/\n/g, "<br>");
const oxOf = a => /^[○◯〇oOｏＯ]$/.test(a) ? "o" : /^[×✕xXｘＸ]$/.test(a) ? "x" : null;
// 文の似かた（2文字ずつの重なり）。問題文を少し直しただけなら、同じ問題とみなす
const alike = (a, b) => { const g = t => new Set([...t].slice(1).map((c, i) => [...t][i] + c)), x = g(a), y = g(b), n = [...x].filter(i => y.has(i)).length; return x.size + y.size ? 2 * n / (x.size + y.size) >= .6 : false; };
function regOwn() { for (const k of Object.keys(POOL)) if (k.startsWith("own")) delete POOL[k]; for (const b of G.own) for (const q of b.qs) { const o = oxOf(q.a); POOL[q.id] = { id: q.id, own: 1, s: b.s || OTHER, u: b.n, k: o ? "ox" : "tx", q: `<p>${br(q.q)}</p>`, a: o || br(q.a), e: q.e ? `<p>${br(q.e)}</p>` : "" }; } }
regOwn();
const base = id => id.split("#")[0];
const subjOf = id => { const q = base(id); if (q.startsWith("law:")) return "法規"; const u = BYID[q.split("-")[0]]; return u ? (u.s === "共通" ? "模試・総合" : u.s) : POOL[q]?.s || "英語・その他"; };
const need = id => { const q = base(id); if (q.startsWith("law:")) return "lawtext"; const u = BYID[q.split("-")[0]]; return u ? (u.g === "lec" ? "c_" : "q_") + CODE[u.s] : null; };
async function ready(ids) { await Promise.all([...new Set(ids.map(need).filter(Boolean))].map(load)); }
const units = (s, g) => { const l = Object.values(BYID).filter(u => u.s === s && (g ? u.g === g : u.g !== "lec")); return g === "past" ? l.sort((a, b) => b.y - a.y) : l; };
const uName = u => u.u.includes(u.s) ? u.u : `${u.s}・${u.u}`;
const uq = u => Array.from({ length: u.n }, (_, i) => `${u.id}-${i + 1}`);
const limbs = s => (window.EX["q_" + CODE[s]] || []).filter(q => q.m && q.o?.length === q.m.length).flatMap(q => [...q.m].map((_, i) => `${q.id}#${i + 1}`));
const exists = id => { const b = base(id), u = BYID[b.split("-")[0]]; return u ? +b.split("-")[1] <= u.n : !!POOL[b]; };
const dueQ = () => { const t = day(); return Object.keys(G.q).filter(k => G.q[k][1] <= t && exists(k)); };
const dueW = () => decks().reduce((n, d) => n + pick(d, "due").length, 0) + dueC().length;
const dueC = () => { const t = day(); return Object.keys(G.c).filter(k => G.c[k][1] <= t && (k.startsWith("law:") || exists(k))); };
const unitKey = id => { const b = base(id), u = BYID[b.split("-")[0]]; return u ? u.id : b.startsWith("law:") ? "law" : POOL[b] ? POOL[b].s + "|" + POOL[b].u : ""; }, unitName = k => k === "law" ? "条文" : BYID[k] ? uName(BYID[k]) : k.split("|").join("・");
function addUnit(id, sec) { const k = unitKey(id); if (k && k.length < 80) G.ut[k] = (G.ut[k] || 0) + Math.round(sec); }
function gradeQ(id, ok, sure, sec, kind = "問題") {
  const r = G.q[id], t = day(); let lv = !ok ? 1 : !sure ? 2 : !r ? 3 : r[1] <= t ? Math.min(6, r[0] + 1) : Math.max(2, r[0]);
  const keep = r && ok && sure && r[1] > t && r[0] >= lv;           // 復習日より前の正解では、間隔を延ばさない
  G.q[id] = [lv, keep ? r[1] : day(ok && !sure ? 1 : DAYS[lv]), (r?.[2] || 0) + 1, (r?.[3] || 0) + (ok ? 1 : 0), ok ? 1 : 0, t, r ? r[6] || "" : t];
  addUnit(id, sec); logT(t, subjOf(id), kind, sec, 1, ok ? 1 : 0); return saveG();
}

/* ===== 出題 ===== */
let R = null;       // { ids, i, res:[{id,ok}], back, title, kind, t, done, pick, sure }
async function open_(ids, o) {
  if (!ids.length) return;
  try { await ready(ids); } catch (e) { return go(view.name, { ...view, msg: "問題のデータを読み込めませんでした。data フォルダが同じ場所にあるかご確認ください。" }); }
  R = { ids, i: 0, res: [], ...o }; ask_(o.v || "qz");
}
function ask_(v) { Object.assign(R, { t: Date.now(), done: false, pick: null, sure: true, saw: false, prev: null, spent: 0 }); const dir = [...SES].includes(view.name) ? "next" : "up"; view = { name: v }; render(dir); $("#app h1")?.focus({ preventScroll: true }); }
const sizeUp = ids => (G.set.mix ? shuffle(ids) : ids).slice(0, G.set.size);
const unlook = () => { R = R.hold; view = { name: "qres" }; render("same"); };
function next_() { if (R.look) return unlook(); if (++R.i < R.ids.length) ask_(view.name); else { view = { name: "qres" }; render("same"); } }
const quit = () => { if (R.look) return unlook(); const b = R.back; if (view.name === "qz" || view.name === "lc") { const t = spent(R.t, 180); if (!R.done && t > 20) { logT(day(), subjOf(R.ids[R.i]), view.name === "lc" ? "単語・用語" : "問題", t); saveG(); } } R = null; go(b.name, b); };
const settled_ = () => Date.now() - R.t > 350;
function item(id) { const q = POOL[base(id)], n = +id.split("#")[1]; if (!q) return null; return n ? { ...q, k: "ox", lb: n, q: q.q + `<p><b>この記述は正しいか</b></p><p>${q.o[n - 1]}</p>`, a: q.m[n - 1], o: null } : q; }
function pickA(v) {
  if (R.done || !settled_()) return; const id = R.ids[R.i], q = item(id), ok = right(q, v);
  R.prev = G.q[id] ? [...G.q[id]] : null; R.done = true; R.pick = v; R.ok = ok; R.sec = spent(R.t, 300);
  gradeQ(id, ok, true, R.sec, R.kind || "問題"); R.res.push({ id, ok }); render(); $("#live").textContent = ok ? "正解" : "不正解。正解は" + ansT(q); $('[data-a="nextQ"]')?.focus({ preventScroll: true });
}
// 公式に、正答が2つになった問題と、全員に得点を与えた問題がある
const right = (q, v) => q.a2 ? q.a2.length > 3 || q.a2.includes(+v) : String(v) === String(q.a);
const ansT = q => q.a2 ? (q.a2.length > 3 ? "なし（全員に得点）" : q.a2.join("か")) : q.k === "ox" ? (q.a === "o" ? "○" : "×") : q.a;
// 「自信がなかった」: 正解でも翌日にもう一度出す
function unsure() { const id = R.ids[R.i]; R.sure = !R.sure; const p = R.prev, t = day(), cur = G.q[id]; let lv = 3; if (p) lv = p[1] <= t ? Math.min(6, p[0] + 1) : Math.max(2, p[0]); G.q[id] = R.sure ? [lv, p && p[1] > t && p[0] >= lv ? p[1] : day(DAYS[lv]), ...cur.slice(2)] : [2, day(1), ...cur.slice(2)]; saveG(); render(); }
function selfA(ok) { const id = R.ids[R.i]; if (R.done) return; R.done = true; R.ok = ok; gradeQ(id, ok, true, spent(R.t, 300)); R.res.push({ id, ok }); next_(); }
function knowC(ok) { const id = R.ids[R.i], r = G.c[id], t = day(), lv = !ok ? 1 : !r ? 3 : r[1] <= t ? Math.min(6, r[0] + 1) : Math.max(2, r[0]); if (!(r && ok && r[1] > t && r[0] >= lv)) G.c[id] = [lv, day(DAYS[lv])]; const sp = spent(R.t, 180); addUnit(id, sp); logT(t, subjOf(id), "単語・用語", sp, 1, ok ? 1 : 0); saveG(); R.res.push({ id, ok }); next_(); }

/* 条文 */
const LAWS = () => window.EX.lawref?.laws || [];
const lawName = r => `${LAWS()[r[0]].t}　第${r[1].replace(/^(\d+)/, "$1条").replace(/_/g, "の")}${r[2] ? `第${r[2]}項` : ""}${r[3] ? "第" + String(r[3]).replace(/^(\d+)/, "$1号").replace(/_/g, "の") : ""}`;
const lawUrl = r => `https://laws.e-gov.go.jp/law/${LAWS()[r[0]].id}#Mp-At_${r[1]}`;
const kan = n => { const k = "〇一二三四五六七八九", t = Math.floor(n / 10), o = n % 10; return (t ? (t > 1 ? k[t] : "") + "十" : "") + (o ? k[o] : ""); };
async function showLaw(r) {
  const g = $("#sheet"), L = LAWS()[r[0]]; try { await load("lawtext"); } catch (e) { open(lawUrl(r), "_blank", "noopener"); return; }
  const a = window.EX.lawtext[r[0]]?.[r[1]]; g.querySelector("b").textContent = lawName(r);
  g.querySelector(".in2").innerHTML = `<p class="sub" style="margin:0 0 12px">${a?.[0] || ""}</p>${+r[4] ? `<p class="msg">${+r[4] === 1 ? "解説の条番号は古いため、同じ内容の今の条文につなぎました。" : "解説の引用と今の条文の文が合いません。改正で変わった可能性があるので、解説と見比べてください。"}</p>` : ""}<div class="rich">${a?.[1] || ""}</div><p class="sub" style="margin-top:14px">e-Gov法令検索の条文（${L.rev} 施行の版）</p><a class="btn" style="text-decoration:none;margin-top:12px" href="${lawUrl(r)}" target="_blank" rel="noopener">e-Govで開く</a>`;
  g.showModal(); g.querySelector(".in2").scrollTop = 0; let hit = r[2] ? g.querySelector(`[data-n="${r[2]}"]`) : null; hit?.classList.add("hit");
  if (r[3]) { const k = String(r[3]).split("_").map(n => kan(+n)).join("の"), all = [...g.querySelectorAll(".rich > p")]; for (let i = hit ? all.indexOf(hit) + 1 : 0; i < all.length && !(hit && all[i].dataset.n); i++) if (all[i].classList.contains("i1") && all[i].querySelector("b")?.textContent.trim() === k) { all[i].classList.add("hit"); hit = all[i]; break; } }
  hit?.scrollIntoView({ block: "center" });
}
const newLaw = q => q.nw ? `<div class="nw"><p><b>${{ "ウ": "法改正の補足", "エ": "条文の番号や引用を直しました", "オ": "この問題について" }[q.nw[0]] || "法改正に合わせて直しました"}</b></p><p>${esc(q.nw[1])}</p><p class="sub">${esc(q.nw[2])}　<a href="${esc(q.nw[3])}" target="_blank" rel="noopener">公式の資料を開く</a></p></div>` : "";
const lawChips = (id, q) => { const x = window.EX.lawref?.ref[base(id)] || []; const t = q.law || []; return x.length || t.length ? `<p class="sub" style="margin-top:16px">関連する条文</p><div class="chips" style="margin-top:6px">${x.map(r => `<button class="chip" data-a="law" data-r="${r.join(",")}">${esc(lawName(r))}</button>`).join("")}${t.map(s => `<span class="chip" style="color:var(--ink)">${esc(s)}</span>`).join("")}</div>` : ""; };

/* ===== 画面の部品 ===== */
Object.assign(DEPTH, { top: 0, qhome: 0, rec: 0, home: 0, qsub: 1, wsub: 1, csub: 1, add: 1, exam: 1, ana: 1, mock: 1, kako: 1, tryAdd: 3, search: 1, cunit: 2, qunit: 2, mockAdd: 2, own: 1, ownEdit: 2, saved: 1, widget: 2 }); SES.push("qz", "ex", "lc", "qres");
const T4 = { top: ["ホーム", '<path d="M4 11 12 4.5 20 11v8.5h-5.5V14h-5v5.5H4z"/>'], qhome: ["問題", '<path d="M6 3.5h12v17H6zM9 8h6M9 12h6M9 16h3.5"/>'], home: ["単語", '<path d="M8 7.5h12v12H8zM16 7.5v-3H4v12h4"/>'], rec: ["記録", '<path d="M5 20v-7M12 20V5M19 20v-10"/>'] };
const tabs = document.createElement("nav"); tabs.id = "tabs"; tabs.setAttribute("aria-label", "メニュー"); tabs.innerHTML = Object.entries(T4).map(([k, [t, p]]) => `<button data-t="${k}">${I(p)}${t}</button>`).join(""); document.body.append(tabs);
tabs.onclick = e => { const b = e.target.closest("button"); if (b) { if (view.name === b.dataset.t) scrollTo({ top: 0, behavior: "smooth" }); else go(b.dataset.t); } };
const render0 = render; render = function (dir) { render0(dir); tint(); const on = own(T4, view.name); tabs.hidden = !on; $("#app").classList.toggle("tab", on); $("#app").classList.toggle("wide", ["qz", "ex", "lc"].includes(view.name)); tabs.querySelectorAll("button").forEach(b => b.dataset.t === view.name ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")); };
const li = (t, sub, v, attr, dis) => `<button class="li" ${attr} ${dis ? "disabled" : ""}><span class="t">${t}${sub ? `<span class="sub">${sub}</span>` : ""}</span>${v !== "" ? `<span class="v">${v}</span>` : ""}${GO}</button>`;
const thin = (v, bad) => `<span class="thin${bad ? " bad" : ""}" style="display:block"><i style="--v:${v}"></i></span>`;
function prog(ids) { let d = 0, ok = 0, n = 0, l = 0; for (const i of ids) { const r = G.q[i]; if (r) { d++; n += r[2]; ok += r[3]; l += r[4]; } } return { d, n, ok, l, all: ids.length }; }
const progC = ids => ids.filter(i => G.c[i] && G.c[i][0] >= 3).length;
const doneIn = () => { const o = {}; for (const [k, r] of Object.entries(G.q)) if (!k.includes("#")) { const u = k.split("-")[0]; if (BYID[u]) { const e = o[u] ??= [0, 0]; e[0]++; e[1] += r[4]; } } return o; };
const xh = (title, right) => `<header class="nav"><button class="gb" data-a="quit" aria-label="やめる">${CLOSE}</button><div class="pg" role="progressbar" aria-label="進み具合" aria-valuemin="0" aria-valuemax="${R.ids.length}" aria-valuenow="${R.i}"><i data-g="pg2" style="--v:${(R.i + (R.done ? 1 : 0)) / R.ids.length * 100}"></i></div>${right}</header>`;
const FLAG = I('<path d="M6 21V4h12l-2.5 4.5L18 13H6"/>');
const allNew = () => SUBJ.flatMap(s => [...units(s, "smart"), ...units(s, "select")].flatMap(uq)).filter(i => !G.q[i]);
// 試験45日前までに、○×とセレクト過去問をひと通り終える1日の量
const quota = () => { const x = daysTo(G.ex.date), d = x > 45 ? x - 45 : x, n = allNew().length; return n ? Math.ceil((n + newToday()) / Math.max(1, d)) : 0; };
const newToday = () => Object.entries(G.q).filter(([k, r]) => r[6] === day() && !k.includes("#") && ["smart", "select"].includes(BYID[k.split("-")[0]]?.g)).length;

const export0 = A.export; A.export = () => { const t = G.tm, L = JSON.stringify(G.log); G.tm = null; for (const [i, n] of Object.entries(t?.p || {})) { const [d, s, k] = i.split("|"); addLog(d, s, k, n); } G.bk = day(); export0(); G.tm = t; G.log = JSON.parse(L); saveG(); render(); };
const set0 = V.settings; V.settings = () => set0().replace('控えを書き出す</span>', `控えを書き出す<span class="sub">${G.bk ? "最後に書き出した日 " + G.bk.replaceAll("-", "/") : "まだ書き出していません"}</span></span>`);
const needBk = () => { const n = Object.keys(G.log).filter(d => d > (G.bk || "")).length; return n >= 10 && (!G.bk || daysTo(G.bk) <= -14); };
Object.assign(V, {
  top() {
    const e = G.ex, n = daysTo(e.date), t = total(isExamField), today = dayTotal(day()), d1 = dueQ().length, d2 = dueW(), q = Math.max(0, quota() - newToday());
    const wk = Array.from({ length: 7 }, (_, i) => day(i - 6));
    return top_("ホーム", "", `<button class="gb" data-a="settings" aria-label="設定">${TUNE}</button>`) + msgBox() + (needBk() ? `<button class="msg" data-a="settings" style="display:block;width:100%;text-align:left">記録の控えをしばらく書き出していません。ここから設定を開き、「控えを書き出す」を押してください。</button>` : "") +
      `<button class="group pad" data-a="exam" id="count"><span class="sub">${esc(e.name)}まで</span>${n >= 0 ? `<span class="hero"><span>あと</span><b>${n}</b><span>日</span></span>` : `<span class="hero"><b style="font-size:28px;line-height:36px">試験日を過ぎました</b></span>`}<span class="sub">${e.date.slice(0, 4)}年${jd(e.date)} ${e.tent ? '<span class="pill w">予想日・公式発表前</span>' : ""}</span>
      <span class="two"><span><b>${secs(t.s)}</b><span class="sub">試験勉強の累計${e.goal ? `（目標 ${e.goal}時間）` : ""}</span></span><span><b>${secs(today.s)}</b><span class="sub">今日の勉強</span></span></span>${e.goal ? thin(Math.min(100, t.s / 36 / e.goal)) + (n > 0 && t.s < e.goal * 3600 ? `<span class="sub" style="display:block;margin-top:8px">目標まで1日あたり ${secs((e.goal * 3600 - t.s) / n)}</span>` : "") : ""}</button>
      ${exdBox()}${goalBox()}
      <h2>今日やること</h2><div class="group">${li("問題の復習", "忘れるころに、もう一度出します", d1 + "問", 'data-a="dueQ"', !d1)}${li("新しい問題", quota() ? `試験${n > 45 ? "45日前" : "日"}までにひと通り終える量は、1日${quota()}問` : "ひと通り終わりました", q + "問", 'data-a="todayNew"', !q)}${li("単語・用語の復習", "", d2 + "語", 'data-a="dueC"', !d2)}</div>
      <h2>時間をはかる</h2><div class="group pad">${G.tm ? `<p class="sub" style="text-align:center">${esc(G.tm.s)}・${esc(G.tm.k)}</p><p class="run" id="clk">0:00:00</p><div class="row"><button class="btn" data-a="tmDrop">取り消す</button><button class="btn main" data-a="tmStop">終えて記録する</button></div>` : `<div class="row"><select id="ts" aria-label="分野">${FIELDS.map(s => `<option>${s}</option>`).join("")}</select><select id="tk" aria-label="勉強の種類">${KINDS.map((s, i) => `<option ${i === 2 ? "selected" : ""}>${s}</option>`).join("")}</select></div><button class="btn" style="margin-top:12px" data-a="tmStart">はかり始める</button>`}</div><p class="note">問題と単語を解いた時間は自動で入ります。テキストや動画の時間をはかるときに使ってください。</p>
      <h2>この7日間</h2><div class="group pad"><div class="nums tri" style="margin-bottom:0"><div><b>${streakG()}</b><span class="sub">続けた日数</span></div><div><b>${hrs(total(undefined, wk[0]).s)}</b><span class="sub">7日間の時間</span></div><div><b>${total(undefined, wk[0]).n}</b><span class="sub">7日間の回答</span></div></div></div>`;
  },
  qhome() {
    const di = doneIn(), row = s => { const u = units(s), all = u.reduce((n, x) => n + x.n, 0), d = u.reduce((n, x) => n + (di[x.id]?.[0] || 0), 0); return `<button class="li" data-a="qsub" data-s="${s}"><span class="t"><b>${s}</b><span class="sub">解いた ${d} / ${all}問</span>${thin(pct(d, all))}</span>${GO}</button>`; };
    const sv = Object.keys(G.fl).filter(exists).length, ng = Object.keys(G.q).filter(k => !G.q[k][4] && exists(k)).length;
    return top_("問題帖", "", `<button class="gb" data-a="search" aria-label="探す">${I('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20.5 20.5"/>')}</button>`) + msgBox() +
      `<h2 style="margin-top:0">一級建築士</h2><div class="group">${SUBJ.map(row).join("")}</div>
      <div class="group" style="margin-top:16px">${li("<b>過去問を時間を計って解く</b>", "点数の推移と、合格ライン・目標までの差", G.tries.length + "回", 'data-a="kako"')}</div>
      <h2>会社の仕事</h2><div class="group">${WORKS.map(s => { const ids = WORK.q.filter(q => q.s === s).map(q => q.id), p = prog(ids); return `<button class="li" data-a="wsub" data-s="${s}"><span class="t"><b>${s}</b><span class="sub">解いた ${p.d} / ${p.all}問</span>${thin(pct(p.d, p.all))}</span>${GO}</button>`; }).join("")}</div><p class="note">社内のナレッジからAIが作った問題です。最終更新 ${esc(WORK.updated)}</p>
      <h2>その他の勉強</h2><div class="group">${G.own.map(b => { const p = prog(b.qs.map(q => q.id)); return `<button class="li" data-a="own" data-i="${b.id}"><span class="t"><b>${esc(b.n)}</b><span class="sub">解いた ${p.d} / ${p.all}問</span>${thin(pct(p.d, p.all))}</span>${GO}</button>`; }).join("")}<button class="li act" data-a="ownEdit"><span class="t">問題帖を作る</span></button></div>
      <h2>解き直す</h2><div class="group">${li("最後にまちがえた問題", "", ng + "問", 'data-a="wrong"', !ng)}${li("印をつけた問題", "", sv + "問", 'data-a="flagged"', !sv)}</div>
      <h2>出し方</h2><div class="group"><div class="li col">1回に出す問題の数${segs("qsz", [[5, "5問"], [10, "10問"], [20, "20問"], [50, "50問"]], G.set.size, 'data-a="qsize"')}</div><div class="li"><span class="t" id="mx">順番をまぜる</span><button class="sw" role="switch" aria-checked="${G.set.mix}" aria-labelledby="mx" data-a="qmix" data-g="mix" style="--v:${+G.set.mix}"><i></i></button></div></div>`;
  },
  qsub() {
    const s = view.s, g = view.g || "smart", us = g === "limb" ? [] : units(s, g), di = doneIn(), list = [["smart", "○×"], ["limb", "肢別"], ["select", "4択"], ["past", "過去問"], ["more", "ほか"]];
    const show = g === "more" ? [...units(s, "mock"), ...units(s, "new")] : us, ids = g === "limb" ? limbs(s) : show.flatMap(uq), p = prog(ids), nw = ids.filter(i => !G.q[i]).length, ng = ids.filter(i => G.q[i] && !G.q[i][4]).length, du = ids.filter(i => G.q[i] && G.q[i][1] <= day()).length;
    const load_ = g === "limb" && !window.EX["q_" + CODE[s]];
    return top_(s, "qhome") + msgBox() + segs("qg", list, g, 'data-a="qg"') +
      `<p class="note" style="margin:10px 4px 0">${{ smart: "一文が正しいかを答えます。覚える段階に向いています。", limb: "過去問の4つの選択肢を、1つずつ○×で答えます。", select: "分野ごとに選んだ過去問です。", past: "年度ごとに、本番と同じ時間でも解けます。", more: "合格模試と、新しい傾向の問題です。" }[g]}</p>` +
      (load_ ? `<p class="msg" style="margin-top:16px">読み込んでいます。</p>` : `<div class="group" style="margin-top:16px">${li("新しい問題を解く", "", nw + "問", 'data-a="go" data-k="new"', !nw)}${li("復習する", "", du + "問", 'data-a="go" data-k="due"', !du)}${li("まちがえた問題だけ", "", ng + "問", 'data-a="go" data-k="ng"', !ng)}</div>
      <p class="note">解いた ${p.d} / ${p.all}問${p.n ? `・正解率 ${pct(p.ok, p.n)}%` : ""}</p>`) +
      (show.length ? `<h2>${g === "past" ? "年度" : "単元"}から選ぶ</h2><div class="group">${show.map(u => { const d = di[u.id] || [0, 0]; return `<button class="li" data-a="qunit" data-u="${u.id}"><span class="t">${esc(u.u)}<span class="sub">${d[0]} / ${u.n}問${d[0] ? `・最後に正解 ${pct(d[1], d[0])}%` : ""}${(t => t.length ? `・${t.length}回・最高${Math.max(...t.map(x => x.sc))}点` : "")(triesOf(u.id).filter(okT))}</span>${d[0] ? thin(pct(d[0], u.n)) : ""}</span>${GO}</button>`; }).join("")}</div>` : "") +
      (g === "past" && s === "法規" ? `<p class="msg" style="margin-top:16px">古い年度の解説は、作られたときの条番号や基準のままのことがあります。「関連する条文」で今の条文を確かめてください。</p>` : "");
  },
  qunit() {
    const u = BYID[view.u], ids = uq(u), p = prog(ids), nw = ids.filter(i => !G.q[i]).length, ng = ids.filter(i => G.q[i] && !G.q[i][4]).length, real = ["past", "mock"].includes(u.g);
    return top_(u.u, "qsubBack") + msgBox() + `<p class="sub" style="margin:-10px 4px 16px">${GROUPS[u.g]}・${u.n}問${p.n ? `・正解率 ${pct(p.ok, p.n)}%` : ""}</p>
      ${real ? tryBox(u) + `<h2>時間を計らずに解く</h2>` : ""}<div class="group">${li("はじめから順に", "", u.n + "問", 'data-a="uq" data-k="all"')}${li("まだの問題だけ", "", nw + "問", 'data-a="uq" data-k="new"', !nw)}${li("まちがえた問題だけ", "", ng + "問", 'data-a="uq" data-k="ng"', !ng)}</div>
      <h2>問題の番号</h2><div class="group pad"><div class="grid">${ids.map((i, n) => { const r = G.q[i]; return `<button data-a="one" data-i="${i}" ${r ? (r[4] ? 'class="a"' : 'style="background:#d70015;color:#fff"') : ""} aria-label="${n + 1}問目 ${r ? (r[4] ? "正解" : "まちがい") : "まだ"}">${n + 1}</button>`; }).join("")}</div></div><p class="note">緑は最後に正解、赤は最後にまちがい</p>`;
  },
  own() {
    const b = G.own.find(b => b.id === view.i); if (!b) return V.qhome(); const ids = b.qs.map(q => q.id), p = prog(ids), c = f => ids.filter(f).length, nw = c(i => !G.q[i]), du = c(i => G.q[i] && G.q[i][1] <= day()), ng = c(i => G.q[i] && !G.q[i][4]);
    return top_(b.n, "qhome", `<button class="gb txt" data-a="ownEdit" data-i="${b.id}">編集</button>`) + msgBox() + `<p class="sub" style="margin:-10px 4px 16px">解いた ${p.d} / ${p.all}問${p.n ? `・正解率 ${pct(p.ok, p.n)}%` : ""}</p><div class="group">${li("新しい問題を解く", "", nw + "問", 'data-a="ownGo" data-k="new"', !nw)}${li("復習する", "", du + "問", 'data-a="ownGo" data-k="due"', !du)}${li("まちがえた問題だけ", "", ng + "問", 'data-a="ownGo" data-k="ng"', !ng)}${li("全部を解く", "", ids.length + "問", 'data-a="ownGo" data-k="all"', !ids.length)}</div>`;
  },
  ownEdit() {
    const b = G.own.find(b => b.id === view.i), o = view.o || { s: b?.s || OTHER, n: b?.n || "", t: b ? b.qs.map(ownText).join("\n\n") : "" };
    return top_(b ? "問題帖を編集" : "問題帖を作る", b ? "ownBack" : "qhome") + msgBox() + `<div class="group pad"><div class="fld"><label for="on">名前</label><input type="text" id="on" maxlength="40" value="${esc(o.n)}" placeholder="例: 宅建、FP、社内研修"></div><div class="fld"><label for="os">分野</label><p class="sub">勉強時間と苦手分析は、この分野に入ります。</p><select id="os">${FIELDS.map(s => `<option ${o.s === s ? "selected" : ""}>${s}</option>`).join("")}</select></div><div class="fld"><label for="ot">問題と答え</label><p class="sub">「問」「答」「解説」で始めます。解説は無くても構いません。答えを○か×にすると、○×問題になります。</p><textarea id="ot" style="min-height:300px" placeholder="問 建ぺい率とは何か。&#10;答 敷地面積に対する建築面積の割合。&#10;解説 建築基準法第53条。&#10;&#10;問 容積率は、延べ面積の敷地面積に対する割合である。&#10;答 ○">${esc(o.t)}</textarea></div></div><button class="btn main" style="margin-top:20px" data-a="ownSave">保存する</button>${b ? `<button class="btn red" data-a="ownDel">この問題帖を消す</button>` : ""}`;
  },
  wsub() {
    const s = view.s, qs = WORK.q.filter(q => q.s === s), ids = qs.map(q => q.id), p = prog(ids), k = f => ids.filter(f).length, us = [...new Set(qs.map(q => q.u))], fresh = qs.filter(q => q.add >= day(-14) && q.add > WORK.q.reduce((a, b) => a < b.add ? a : b.add, "9")).map(q => q.id);
    return top_(s, "qhome") + `<p class="sub" style="margin:-10px 4px 16px">解いた ${p.d} / ${p.all}問${p.n ? `・正解率 ${pct(p.ok, p.n)}%` : ""}</p><div class="group">${fresh.length ? li("この2週間で増えた問題", "", fresh.length + "問", 'data-a="wgo" data-k="fresh"') : ""}${li("新しい問題を解く", "", k(i => !G.q[i]) + "問", 'data-a="wgo" data-k="new"', !k(i => !G.q[i]))}${li("復習する", "", k(i => G.q[i] && G.q[i][1] <= day()) + "問", 'data-a="wgo" data-k="due"', !k(i => G.q[i] && G.q[i][1] <= day()))}${li("まちがえた問題だけ", "", k(i => G.q[i] && !G.q[i][4]) + "問", 'data-a="wgo" data-k="ng"', !k(i => G.q[i] && !G.q[i][4]))}</div>
      <h2>単元から選ぶ</h2><div class="group">${us.map(u => { const x = prog(qs.filter(q => q.u === u).map(q => q.id)); return `<button class="li" data-a="wgo" data-k="unit" data-u="${esc(u)}"><span class="t">${esc(u)}<span class="sub">${x.d} / ${x.all}問</span></span>${GO}</button>`; }).join("")}</div>`;
  },
  qz() {
    const id = R.ids[R.i], q = item(id), d = R.done, u = BYID[base(id).split("-")[0]], c = v => !d ? "" : right(q, v) && v !== "-" ? "ok" : String(v) === String(R.pick) ? "ng" : "dim", ic = v => !d ? "" : right(q, v) ? `<span class="ic">${CHECK}</span><span class="sr">正解</span>` : String(v) === String(R.pick) ? `<span class="ic">${CROSS}</span><span class="sr">あなたの答え</span>` : "";
    const b = (v, t, x = "") => `<button class="ch ${c(v)}" ${x} data-a="pickA" data-v="${v}" ${d ? "disabled" : ""}>${t}${ic(v)}</button>`, n = q.o?.length || q.no || 4;
    const body = q.k === "ox" ? `<div class="ox">${b("o", '<span class="o">○</span>', 'aria-label="正しい"')}${b("x", '<span class="x">×</span>', 'aria-label="誤り"')}</div>` : q.k === "tx" ? (R.saw ? "" : `<textarea class="memo" id="mine" aria-label="自分の答え" placeholder="自分の言葉で書いてみる（書かずに頭の中で答えても構いません）">${esc(R.mine || "")}</textarea><button class="btn main" style="margin-top:14px" data-a="see">答えを見る</button>`) : q.o?.length ? `<div class="chs">${q.o.map((o, i) => b(i + 1, `<span class="no">${i + 1}</span><span class="tx">${o}</span>`)).join("")}</div>` : `<div class="nos ${n > 4 ? "f" : ""}">${Array.from({ length: n }, (_, i) => b(i + 1, i + 1)).join("")}</div>`;
    const fl = `<button class="gb" data-a="flag" aria-pressed="${!!G.fl[base(id)]}" aria-label="印をつける" ${G.fl[base(id)] ? 'style="background:var(--blue);color:#fff"' : ""}>${FLAG}</button>`;
    const src = u ? `${uName(u)}　問${q.n}${q.lb ? `の${q.lb}` : ""}` : `${q.s}・${q.u}`, more = d || R.saw;
    return xh("", fl) + (G.tm ? `<p class="sub" style="text-align:center;margin:-6px 0 10px">時計で「${esc(G.tm.s)}」の時間を計測中</p>` : "") + `<h1 class="sr" tabindex="-1">${R.i + 1}問目</h1><div class="qx"><p class="cnt">${R.i + 1} / ${R.ids.length}　${esc(src)}</p>${q.t ? `<p class="sub" style="margin-bottom:8px">${esc(q.t)}</p>` : ""}<div class="rich">${q.q}</div></div>${body}` +
      (more ? `<section class="exp"><h3>${q.k === "tx" ? "答えの例" : `<span class="mk ${R.ok ? "" : "n"}">${R.ok ? CHECK : CROSS}</span>${R.ok ? "正解" : `正解は ${ansT(q)}`}`}</h3>${q.k === "tx" ? `${R.mine ? `<div class="rich"><div class="bx"><p>自分の答え</p><p>${esc(R.mine).replace(/\n/g, "<br>")}</p></div></div>` : ""}<div class="rich"><p>${q.a}</p></div>${q.e ? '<h3 style="margin-top:14px">押さえる点</h3>' : ""}` : ""}<div class="rich">${q.e}</div>${newLaw(q)}${lawChips(id, q)}
        ${q.w_ ? `<p class="sub" style="margin-top:14px">${q.chk ? '<span class="pill w">要確認</span> 時期や窓口で変わる内容です。使う前に確かめてください。<br>' : ""}出典 ${esc(q.src.replace("ナレッジ/", ""))}</p>` : ""}
        <textarea class="memo" id="memo" maxlength="2000" aria-label="メモ" placeholder="メモ（まちがえた理由など）">${esc(G.memo[base(id)] || "")}</textarea></section>
        <div class="stick">${R.look ? `<button class="btn main" data-a="nextQ">結果に戻る</button>` : q.k === "tx" ? `<div class="row"><button class="btn" data-a="selfA" data-v="0">まだ</button><button class="btn main" data-a="selfA" data-v="1">言えた</button></div>` : `<div class="row">${R.ok ? `<button class="btn" data-a="unsure" aria-pressed="${!R.sure}">${R.sure ? "自信がなかった" : "明日また出します"}</button>` : ""}<button class="btn main" data-a="nextQ">次へ</button></div>`}</div>` : `<p class="note" style="text-align:center;margin-top:14px"><button class="btn plain" data-a="${q.k === "tx" ? "see" : "giveUp"}" ${q.k === "tx" ? "hidden" : ""}>わからない</button></p>`);
  },
  lc() {
    const id = R.ids[R.i], c = card_(id), u = BYID[id.split("-")[0]];
    return xh("", '<span class="gap"></span>') + `<h1 class="sr" tabindex="-1">${R.i + 1}枚目</h1><div class="qx"><p class="cnt">${R.i + 1} / ${R.ids.length}　${esc(u ? uName(u) : c.u)}</p><div class="${c.w.length > 24 ? "word long" : "word mid"}" style="text-align:left">${esc(c.w)}</div></div>` +
      (R.saw ? `<section class="exp" style="margin-top:0"><div class="rich">${c.b}</div>${newLaw(c)}${c.law_ ? "" : lawChips(id, c)}${c.w_ ? `<p class="sub" style="margin-top:14px">${c.chk ? '<span class="pill w">要確認</span> ' : ""}出典 ${esc(c.src.replace("ナレッジ/", ""))}</p>` : ""}</section><div class="stick"><div class="row"><button class="btn" data-a="knowC" data-v="0">まだ</button><button class="btn main" data-a="knowC" data-v="1">覚えた</button></div></div>` : `<div class="stick" style="margin-top:auto"><p class="sub" style="text-align:center;margin-bottom:12px">思い出してから、めくってください</p><button class="btn main" data-a="see">めくる</button></div>`);
  },
  qres() {
    if (R.ex) return exRes(); const n = R.res.length, ok = R.res.filter(r => r.ok).length, ng = n - ok, lc = R.v === "lc";
    return `<header class="nav"><button class="gb" data-a="quit" aria-label="閉じる">${CLOSE}</button></header><h1 class="sr" tabindex="-1">結果 ${n}問中${ok}問</h1><div class="ring" aria-hidden="true">${I(`<circle cx="60" cy="60" r="50"/><circle class="v" pathLength="1" data-g="ring2" data-from="0" style="--v:${ok / n}" cx="60" cy="60" r="50"/>`, 120)}<div><b>${ok}</b><span class="sub">${n}${lc ? "枚" : "問"}中</span></div></div>
      <p class="lead">${ng ? "まちがえた分は、今日の復習にも出ます。" : "全部できました。"}</p>
      <div>${ng ? `<button class="btn main" data-a="again">${ng}${lc ? "枚" : "問"}をもう一度</button>` : ""}<button class="btn ${ng ? "plain" : "main"}" data-a="quit">終わる</button></div>
      <h2>今回の${lc ? "用語" : "問題"}</h2><div class="group">${R.res.map(r => { const q = lc ? card_(r.id) : item(r.id); return `<button class="li" data-a="${lc ? "" : "review"}" data-i="${r.id}" ${lc ? "disabled style=opacity:1" : ""}><span class="t"><span class="sub">${esc(lc ? "" : (q.t || q.u || ""))}</span>${esc((lc ? q.w : strip(q.lb ? q.q.split("</b></p>").pop() : q.q)).slice(0, 60))}</span><span class="mk ${r.ok ? "" : "n"}">${r.ok ? CHECK : CROSS}</span><span class="sr">${r.ok ? "正解" : "まちがい"}</span></button>`; }).join("")}</div>`;
  },
  ex: () => R.ps ? exPause() : exAsk(),
  rec() {
    const m = view.m || day().slice(0, 7), [y, mo] = m.split("-").map(Number), first = new Date(y, mo - 1, 1).getDay(), last = new Date(y, mo, 0).getDate(), t = total(), te = total(isExamField), ex_ = d => total(undefined, d, d).s;
    const wk = Array.from({ length: 8 }, (_, i) => { const s = new Date(); s.setDate(s.getDate() - (s.getDay() + 6) % 7 - (7 - i) * 7); const f = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, a = f(s); s.setDate(s.getDate() + 6); return { a, s: total(undefined, a, f(s)).s }; }), mx = Math.max(3600, ...wk.map(w => w.s));
    const bars = (list, f) => { const v = list.map(k => [k, total((a, b) => f(a, b) === k).s]).filter(x => x[1]), M = Math.max(1, ...v.map(x => x[1])); return v.length ? v.map(([k, s]) => `<div class="li" data-s="${k}"><span class="t">${k}${thin(s / M * 100)}</span><span class="v">${secs(s)}</span></div>`).join("") : `<div class="li"><span class="t sub">まだ記録がありません</span></div>`; };
    const sel = view.d, sl = sel && G.log[sel];
    return top_("記録", "", `<button class="gb txt" data-a="add">時間を足す</button>`) + msgBox() +
      `<section class="group pad"><div class="two quad" style="margin:0"><span><b>${secs(t.s)}</b><span class="sub">勉強時間の累計</span></span><span><b>${secs(te.s)}</b><span class="sub">うち試験勉強</span></span><span><b>${secs(total(undefined, day().slice(0, 7) + "-01").s)}</b><span class="sub">今月</span></span><span><b>${Object.keys({ ...G.log, ...S.log }).filter(studied).length}日</b><span class="sub">勉強した日</span></span></div></section>
      <div class="group" style="margin-top:16px">${li("苦手分析", "分野ごとの正解率と、まちがえやすい問題", "", 'data-a="ana"')}${li("過去問の点数の推移", "合格ライン・目標までの差", G.tries.length + "回", 'data-a="kako"')}${li("模試の点数", "学校などで受けた模試を入れる", G.mock.length + "回", 'data-a="mock"')}</div>
      <h2>カレンダー</h2><div class="group pad"><div style="display:flex;align-items:center;justify-content:space-between;margin:-4px 0 8px"><button class="gb" data-a="mon" data-v="-1" aria-label="前の月">${BACK}</button><b>${y}年${mo}月</b><button class="gb" data-a="mon" data-v="1" aria-label="次の月"><span style="transform:scaleX(-1)">${BACK}</span></button></div>
      <div class="cal">${[..."日月火水木金土"].map(c => `<span>${c}</span>`).join("")}${"<i></i>".repeat(first)}${Array.from({ length: last }, (_, i) => { const d = `${m}-${pad(i + 1)}`, s = ex_(d), l = s >= 7200 ? 3 : s >= 2700 ? 2 : s || studied(d) ? 1 : 0; return `<button class="l${l} ${d === day() ? "td" : ""} ${d === sel ? "on" : ""}" data-a="pickD" data-d="${d}" aria-label="${mo}月${i + 1}日 ${secs(s)}">${i + 1}</button>`; }).join("")}</div>
      <p class="sub" style="margin-top:12px;font-size:13px">色が濃いほど長く勉強した日（薄い 45分未満、中 2時間未満、濃い 2時間以上）</p></div>
      ${sel ? `<h2>${jd(sel)}</h2><div class="group">${sl ? Object.entries(sl).map(([k, r]) => `<div class="li"><span class="t">${esc(k.replace("|", "・"))}${r[1] ? `<span class="sub">${r[1]}問・正解 ${r[2]}</span>` : ""}</span><span class="v">${secs(r[0])}</span><button class="gi w" style="color:var(--red-t)" data-a="delLog" data-d="${sel}" data-k="${esc(k)}" aria-label="この記録を消す">消す</button></div>`).join("") : `<div class="li"><span class="t sub">記録はありません</span></div>`}</div>` : ""}
      <h2>週ごとの時間</h2><div class="group pad"><div class="cols">${wk.map((w, i) => `<button class="${i === 7 ? "now" : ""}" data-a="pickW" data-d="${w.a}" title="${jd(w.a)}からの1週間 ${secs(w.s)}" aria-label="${jd(w.a)}からの1週間 ${secs(w.s)}">${w.s ? hrs(w.s) : ""}<i style="--v:${w.s / mx * 104}"></i>${i === 7 ? "今週" : +w.a.slice(5, 7) + "/" + +w.a.slice(8)}</button>`).join("")}</div><p class="sub" style="font-size:13px;margin-top:8px">数字は時間。日付は週の月曜日</p></div>
      <h2>分野ごとの時間</h2><div class="group">${bars(FIELDS, a => a)}</div><h2>勉強の種類ごとの時間</h2><div class="group">${bars(KINDS, (a, b) => b)}</div>${(() => { const l = Object.entries(G.ut).filter(x => x[1]).sort((a, b) => b[1] - a[1]), all = view.ua; return l.length ? `<h2>単元ごとの時間</h2><div class="group">${(all ? l : l.slice(0, 10)).map(([k, n]) => `<div class="li"><span class="t">${esc(unitName(k))}${thin(n / l[0][1] * 100)}</span><span class="v">${secs(n)}</span></div>`).join("")}${l.length > 10 && !all ? `<button class="li act" data-a="utAll"><span class="t">すべての単元を見る（${l.length}）</span></button>` : ""}</div><p class="note">問題と用語をこのアプリで解いた時間です。</p>` : ""; })()}`;
  },
  add() {
    const o = view.o || {};
    return top_("時間を足す", "rec") + msgBox() + `<div class="group pad"><div class="fld"><label for="ad">日付</label><input type="date" id="ad" max="${day()}" value="${esc(o.d || day())}"></div><div class="fld"><label for="as">分野</label><select id="as">${FIELDS.map(s => `<option ${o.s === s ? "selected" : ""}>${s}</option>`).join("")}</select></div><div class="fld"><label for="ak">勉強の種類</label><select id="ak">${KINDS.map((s, i) => `<option ${(o.k ? o.k === s : i === 2) ? "selected" : ""}>${s}</option>`).join("")}</select></div><div class="fld"><label for="ah">時間</label><div class="hm"><input type="number" id="ah" inputmode="numeric" min="0" max="23" value="${esc(o.h ?? 1)}" aria-label="時間"><span>時間</span><input type="number" inputmode="numeric" id="am" min="0" max="59" value="${esc(o.m ?? 0)}" aria-label="分"><span>分</span></div></div></div><button class="btn main" style="margin-top:20px" data-a="addSave">記録する</button><p class="note">アプリを使う前の勉強時間も、ここから足せます。</p>`;
  },
  exam() {
    const e = G.ex; return top_("試験の設定", "topv") + msgBox() + `<div class="group pad"><div class="fld"><label for="en">試験の名前</label><input type="text" id="en" maxlength="40" value="${esc(e.name)}"></div><div class="fld"><label for="ed">試験日</label><input type="date" id="ed" value="${e.date}"></div><div class="fld"><label for="eg">目標の勉強時間（合計・時間）</label><p class="sub">決めると、1日に必要な時間が出ます。0なら出しません。</p><input type="number" inputmode="numeric" id="eg" min="0" max="9999" value="${e.goal}"></div><div class="fld"><label>合格基準点</label><p class="sub">初めは令和8年の公表値（総得点94点）です。</p><div class="five">${SUBJ.map((s, i) => `<div><label for="p${i}">${s === "環境・設備" ? "環・設" : s}</label><input type="number" inputmode="numeric" id="p${i}" min="0" max="${FULLS[i]}" value="${e.pass[i]}"></div>`).join("")}</div><label for="p5" style="margin-top:12px">総得点（125点満点）</label><input type="number" inputmode="numeric" id="p5" min="0" max="125" value="${e.pass[5]}"></div><div class="fld"><label>自分の目標点</label><p class="sub">初めは合計100点です。過去問の点数のグラフに、目標の線として出ます。</p><div class="five">${SUBJ.map((s, i) => `<div><label for="g${i}">${s === "環境・設備" ? "環・設" : s}</label><input type="number" inputmode="numeric" id="g${i}" min="0" max="${FULLS[i]}" value="${e.aim[i]}"></div>`).join("")}</div></div></div>
      <div class="group"><div class="li"><span class="t" id="tn">予想日として表示する</span><button class="sw" role="switch" aria-checked="${e.tent}" aria-labelledby="tn" data-a="tent" data-g="tent" style="--v:${+e.tent}"><i></i></button></div></div><p class="note">令和9年の試験日は、まだ公式に発表されていません（2026年12月時点）。例年の7月の第4日曜から、7月25日としています。発表されたら直してください。</p>
      <button class="btn main" style="margin-top:20px" data-a="examSave">保存する</button><div class="group" style="margin-top:16px">${li("携帯のウィジェット", "", "", 'data-a="widget"')}</div>`;
  },
  widget() {
    return top_("携帯のウィジェット", "exam") + msgBox() + `<p class="msg">試験までの日数だけなら、今すぐ使えます。勉強時間などの数字も出すには、携帯でこのアプリを開き、この画面の「今の数字を送る」を押します。iPhoneの実物では試していません。</p><div class="group pad"><p>1. App Storeで「Scriptable」を入れる</p><p style="margin-top:10px">2. Scriptableに新しいスクリプトを作り、名前を「勉強ウィジェット」にして、コードを貼る（下の「コードをコピーする」で写し、メモアプリなどで携帯へ送ります）</p><p style="margin-top:10px">3. ホーム画面にScriptableのウィジェットを置き、「勉強ウィジェット」を選ぶ</p><p style="margin-top:10px">4. 携帯でこの画面を開き、「今の数字を送る」を押すと、勉強時間なども出ます</p></div><button class="btn main" style="margin-top:20px" data-a="wCode">コードをコピーする</button>${/iPhone|iPad/.test(navigator.userAgent) ? `<button class="btn" data-a="wSend">今の数字を送る</button>` : ""}<p class="note">ウィジェットには、試験までの日数、累計時間、今日の時間、続けた日数、復習の数が出ます。日数は毎日自動で変わります。それ以外は、送ったときの数字です。</p>`;
  },
  ana() {
    const by = s => { let d = 0, n = 0, ok = 0, l = 0; for (const [k, r] of Object.entries(G.q)) if (exists(k) && subjOf(k) === s) { d++; n += r[2]; ok += r[3]; l += r[4]; } return { s, d, n, ok, l }; };
    const four = s => { let d = 0, l = 0; for (const [k, r] of Object.entries(G.q)) { const u = !k.includes("#") && BYID[k.split("-")[0]]; if (u && u.s === s && u.g !== "smart") { d++; l += r[4]; } } return { d, l }; }, f4 = SUBJ.map(four), rows = SUBJ.map(by), wr = WORKS.map(by).filter(r => r.d), un = {}; for (const [k, r] of Object.entries(G.q)) { const u = BYID[k.split("-")[0]]; if (u && exists(k)) { const key = u.g === "past" || u.g === "mock" ? null : u.id; if (key) { const e = un[key] ??= [0, 0, 0]; e[0] += r[2]; e[1] += r[3]; e[2]++; } } else if (POOL[k]) { const e = un["w|" + POOL[k].s + "|" + POOL[k].u] ??= [0, 0, 0]; e[0] += r[2]; e[1] += r[3]; e[2]++; } }
    const weak = Object.entries(un).filter(([, e]) => e[2] >= 5).map(([k, e]) => ({ k, p: pct(e[1], e[0]), n: e[2] })).sort((a, b) => a.p - b.p).slice(0, 10), often = Object.entries(G.q).filter(([k, r]) => r[2] - r[3] >= 2 && exists(k)).sort((a, b) => (b[1][2] - b[1][3]) - (a[1][2] - a[1][3])).slice(0, 50).map(x => x[0]);
    const enough = f4.every(r => r.d >= 20), est = f4.map((r, i) => r.d ? r.l / r.d * FULLS[i] : 0), sum = Math.round(est.reduce((a, b) => a + b, 0)), untouched = SUBJ.flatMap(s => units(s, "smart")).filter(u => !un[u.id]).length;
    const wk = [0, 1, 2, 3].map(i => { const t = total(isExamField, day(-7 * i - 6), day(-7 * i)); return t; }), name = k => k.startsWith("w|") ? k.split("|")[2] : BYID[k].u;
    return top_("苦手分析", "rec") + `<h2 style="margin-top:0">科目ごと</h2><div class="group">${rows.map((r, i) => `<button class="li" data-a="qsub" data-s="${r.s}"><span class="t">${r.s}<span class="sub">${r.d}問を解いた・正解率 ${r.n ? pct(r.ok, r.n) + "%" : "－"}</span>${thin(pct(r.l, r.d), r.d >= 10 && r.l / r.d * FULLS[i] < G.ex.pass[i])}</span><span class="v">${r.d ? pct(r.l, r.d) + "%" : "－"}</span>${GO}</button>`).join("")}</div><p class="note">右の数字と棒は、それぞれの問題を最後に解いたときの正解の割合です。橙は、合格基準点の割合に届いていない科目です。○×は当てずっぽうでも半分当たるため、高めに出ます。</p>
      <h2>今の実力の目安</h2><div class="group pad">${enough ? `<div class="hero"><b>${sum}</b><span>点 / 125点</span></div><p class="sub">合格基準点 ${G.ex.pass[5]}点${sum >= G.ex.pass[5] ? "を超えています" : `まで あと${G.ex.pass[5] - sum}点`}。4択の問題を最後に解いたときの正解の割合を、配点に当てた単純な計算です。同じ問題を繰り返すと高めに出るため、模試の点も合わせて見てください。</p>` : `<p class="sub">5科目とも、4択（過去問・模試を含む）を20問以上解くと出ます。今は ${SUBJ.map((s, i) => `${s} ${f4[i].d}問`).join("、")}。</p>`}</div>
      <h2>苦手な単元</h2><div class="group">${weak.length ? weak.map(w => `<button class="li" data-a="weakGo" data-k="${esc(w.k)}"><span class="t">${esc(name(w.k))}<span class="sub">${w.n}問を解いた</span>${thin(w.p, w.p < 60)}</span><span class="v">${w.p}%</span>${GO}</button>`).join("") : `<div class="li"><span class="t sub">1つの単元で5問以上解くと出ます</span></div>`}</div>
      <h2>くり返しまちがえる問題</h2><div class="group">${li("2回以上まちがえた問題を解く", "", often.length + "問", 'data-a="often"', !often.length)}</div>
      <h2>最近の正解率</h2><div class="group">${wk.map((t, i) => `<div class="li"><span class="t">${["この7日間", "1週前", "2週前", "3週前"][i]}<span class="sub">${t.n}問</span></span><span class="v">${t.n ? pct(t.ok, t.n) + "%" : "－"}</span></div>`).join("")}</div>
      ${wr.length ? `<h2>会社の仕事</h2><div class="group">${wr.map(r => `<button class="li" data-a="wsub" data-s="${r.s}"><span class="t">${r.s}<span class="sub">${r.d}問を解いた</span>${thin(pct(r.l, r.d))}</span><span class="v">${pct(r.l, r.d)}%</span>${GO}</button>`).join("")}</div>` : ""}<p class="note">○×の問題集で、まだ手をつけていない単元は ${untouched}個です。</p>`;
  },
  mock() {
    const ms = [...G.mock].sort((a, b) => a.d < b.d ? -1 : 1), full = ms.filter(m => m.sc.every(x => x !== null)), sum = m => m.sc.reduce((a, b) => a + (b || 0), 0), P = G.ex.pass, show = full.slice(-8), X = i => show.length < 2 ? 160 : 24 + i * 272 / (show.length - 1), Y = v => 130 - v / 125 * 120, lastM = full.at(-1);
    return top_("模試の点数", "rec", `<button class="gb txt" data-a="mockAdd">足す</button>`) + msgBox() + (show.length ? `<div class="group pad"><div class="plot">${`<svg viewBox="0 0 320 156" role="img" aria-label="総得点の移り変わり"><path class="pass" d="M0 ${Y(P[5])}H320"/><text x="0" y="${Y(P[5]) - 7}">合格基準点 ${P[5]}</text>${show.length > 1 ? `<path class="ln" d="M${show.map((m, i) => `${X(i)} ${Y(sum(m))}`).join("L")}"/>` : ""}${show.map((m, i) => `<circle class="dot" cx="${X(i)}" cy="${Y(sum(m))}" r="5"><title>${esc(m.n)} ${m.d} ${sum(m)}点</title></circle><text class="big" x="${X(i)}" y="${Y(sum(m)) - 11}" text-anchor="middle">${sum(m)}</text><text x="${X(i)}" y="152" text-anchor="middle">${+m.d.slice(5, 7)}/${+m.d.slice(8)}</text>`).join("")}</svg>`}</div></div>
      <h2>直近の結果の見立て</h2><div class="group">${SUBJ.map((s, i) => `<div class="li" data-s="${s}"><span class="t">${s}<span class="sub">基準 ${P[i]}点 / ${FULLS[i]}点</span>${thin(lastM.sc[i] / FULLS[i] * 100, lastM.sc[i] < P[i])}</span><span class="v">${lastM.sc[i]}点・${lastM.sc[i] >= P[i] ? `+${lastM.sc[i] - P[i]}` : `あと${P[i] - lastM.sc[i]}`}</span></div>`).join("")}</div><p class="note">${esc(judge(lastM))}</p>` : `<p class="msg">5科目の点数を入れると、グラフと科目ごとの見立てが出ます。</p>`) +
      `<h2>これまでの結果</h2><div class="group">${ms.length ? ms.reverse().map(m => `<button class="li" data-a="mockAdd" data-i="${m.id}"><span class="t"><b>${esc(m.n)}</b><span class="sub">${m.d.replaceAll("-", "/")}　${SUBJ.map((s, i) => m.sc[i] === null ? "" : `${s === "環境・設備" ? "環設" : s}${m.sc[i]}`).filter(Boolean).join("・")}</span>${m.memo ? `<span class="sub">${esc(m.memo)}</span>` : ""}</span><span class="v">${sum(m)}点</span>${GO}</button>`).join("") : `<div class="li"><span class="t sub">まだありません</span></div>`}</div>`;
  },
  mockAdd() {
    const m = view.o || G.mock.find(x => x.id === view.i) || { d: day(), n: "", sc: [null, null, null, null, null], memo: "" };
    return top_(view.i ? "点数を直す" : "点数を足す", "mock") + msgBox() + `<div class="group pad"><div class="fld"><label for="mn">名前</label><input type="text" id="mn" maxlength="60" value="${esc(m.n)}" placeholder="例: ○○学院 公開模試 第1回"></div><div class="fld"><label for="md">受けた日</label><input type="date" id="md" max="${day()}" value="${esc(m.d)}"></div><div class="fld"><label>点数</label><p class="sub">受けていない科目は空けておきます。</p><div class="five">${SUBJ.map((s, i) => `<div><label for="m${i}">${s === "環境・設備" ? "環・設" : s}<br>/${FULLS[i]}</label><input type="number" inputmode="numeric" id="m${i}" min="0" max="${FULLS[i]}" value="${esc(m.sc[i] ?? "")}"></div>`).join("")}</div></div><div class="fld"><label for="mm">メモ（順位・偏差値・反省など）</label><textarea id="mm" maxlength="500" style="min-height:88px">${esc(m.memo)}</textarea></div></div><button class="btn main" style="margin-top:20px" data-a="mockSave">保存する</button>${view.i ? `<button class="btn red" data-a="mockDel">この結果を消す</button>` : ""}`;
  },
  search() {
    const k = (view.k || "").trim(), hit = view.hit || [];
    return top_("問題を探す", "qhome") + msgBox() + `<label for="sk" class="sr">探す言葉</label><input type="text" id="sk" value="${esc(view.k || "")}" placeholder="例: 避難階段、つなぎ融資" enterkeyhint="search"><button class="btn main" style="margin:12px 0 20px" data-a="find">探す</button>${k ? `<p class="sub" style="margin:0 4px 10px">${hit.length >= 100 ? "最初の100件" : hit.length + "件"}</p>${hit.length ? `<div class="group">${hit.map(h => `<button class="li" data-a="hit" data-i="${h.id}"><span class="t"><span class="sub">${esc(h.s)}</span>${esc(h.t)}</span>${GO}</button>`).join("")}</div>` : ""}` : ""}`;
  },
  home() {
    const due = decks().reduce((n, d) => n + pick(d, "due").length, 0) + dueC().length, dk = d => { const c = counts(d); return `<button class="li" data-a="deck" data-id="${esc(d.id)}"><span class="t"><b>${esc(d.name)}</b><span class="sub">${d.note ? esc(d.note) + "・" : ""}覚えた ${c[4]} / ${d.words.length}</span>${bar(c, d.words.length || 1, d.id)}</span>${GO}</button>`; };
    const cs = [...SUBJ, "共通"].map(s => { const u = units(s, "lec"), n = u.reduce((a, x) => a + x.n, 0), k = Object.entries(G.c).filter(([i, r]) => r[0] >= 3 && BYID[i.split("-")[0]]?.s === s).length; return n ? `<button class="li" data-a="csub" data-s="${s}"><span class="t"><b>${s === "共通" ? "新しい傾向の対策" : s}</b><span class="sub">覚えた ${k} / ${n}</span>${thin(pct(k, n))}</span>${GO}</button>` : ""; }).join("");
    return top_("単語帖", "") + msgBox() + `<button class="btn main" data-a="dueC" ${due ? "" : "disabled"}>${due ? `今日の復習 ${due}語` : "今日の復習はありません"}</button>
      <h2>一級建築士の用語と要点</h2><div class="group">${cs}${li("<b>条文</b>", "建築基準法・施行令・建築士法の全条", "", 'data-a="csub" data-s="条文"')}</div>
      <h2>会社の仕事の用語</h2><div class="group">${WORKS.map(s => { const ids = WORK.c.filter(c => c.s === s).map(c => c.id), k = progC(ids); return `<button class="li" data-a="csub" data-s="${s}"><span class="t"><b>${s}</b><span class="sub">覚えた ${k} / ${ids.length}</span>${thin(pct(k, ids.length))}</span>${GO}</button>`; }).join("")}</div>
      <h2>英語</h2><div class="group">${BUILTIN.map(dk).join("")}</div><h2>自分の単語帖</h2><div class="group">${S.decks.map(dk).join("")}<button class="li act" data-a="newDeck"><span class="t">単語帖を作る</span></button></div>`;
  },
  csub() {
    const s = view.s, gs = cgroups(s); if (!gs) return top_(s, "home") + `<p class="msg">読み込んでいます。</p>`; const all = gs.flatMap(g => g.ids), nw = all.filter(i => !G.c[i]).length, wk = all.filter(i => G.c[i]?.[0] <= 2).length;
    return top_(s === "共通" ? "新しい傾向の対策" : s, "home") + msgBox() + `<div class="group">${li("新しい用語を覚える", "", nw + "枚", 'data-a="cgo" data-k="new"', !nw)}${li("まだの用語だけ", "", wk + "枚", 'data-a="cgo" data-k="weak"', !wk)}</div>${s === "条文" ? `<p class="note">e-Gov法令検索の条文です。条の番号と見出しを見て、中身を思い出す使い方をします。</p>` : ""}
      <h2>${s === "条文" ? "法令" : "単元"}から選ぶ</h2><div class="group">${gs.map((g, i) => { const k = progC(g.ids); return `<button class="li" data-a="cgo" data-k="unit" data-i="${i}"><span class="t">${esc(g.n)}<span class="sub">覚えた ${k} / ${g.ids.length}</span>${k ? thin(pct(k, g.ids.length)) : ""}</span>${GO}</button>`; }).join("")}</div>`;
  }
});
function judge(m) { const P = G.ex.pass, bad = SUBJ.filter((_, i) => m.sc[i] < P[i]), s = m.sc.reduce((a, b) => a + b, 0), room = SUBJ.map((n, i) => [n, FULLS[i] - m.sc[i]]).sort((a, b) => b[1] - a[1])[0]; return (bad.length ? `科目の基準に届いていないのは${bad.join("・")}です。総得点が足りても不合格になるため、先に上げます。` : "科目ごとの基準はすべて超えています。") + (s < P[5] ? `総得点はあと${P[5] - s}点。落とした点が一番多いのは${room[0]}（${room[1]}点）です。` : "総得点も基準を超えています。"); }
function cgroups(s) {
  if (WORKS.includes(s)) { const c = WORK.c.filter(c => c.s === s); return [...new Set(c.map(x => x.u))].map(u => ({ n: u, ids: c.filter(x => x.u === u).map(x => x.id) })); }
  if (s === "条文") { const T = window.EX.lawtext; if (!T) return null; return LAWS().map((l, i) => [l, i]).filter(([l]) => ["建築基準法", "建築基準法施行令", "建築士法"].includes(l.t)).flatMap(([l, i]) => { const k = Object.keys(T[i]).sort((a, b) => { const x = a.split("_").map(Number), y = b.split("_").map(Number); for (let j = 0; j < 4; j++) if ((x[j] || 0) !== (y[j] || 0)) return (x[j] || 0) - (y[j] || 0); return 0; }), out = []; for (let j = 0; j < k.length; j += 30) { const p = k.slice(j, j + 30), f = a => "第" + a.replace(/^(\d+)/, "$1条").replace(/_/g, "の"); out.push({ n: `${l.t}　${f(p[0])}〜${f(p.at(-1))}`, ids: p.map(a => `law:${i}:${a}`) }); } return out; }); }
  return units(s, "lec").map(u => ({ n: u.u, ids: uq(u) }));
}
function card_(id) { if (!id.startsWith("law:")) return POOL[id]; const [, i, a] = id.split(":"), x = window.EX.lawtext[i][a]; return { w: lawName([+i, a, 0, 0]) + (x[0] ? `（${strip(x[0])}）` : ""), b: x[1], u: "条文", law_: 1 }; }

/* 自分の単語帖にも分野をつける（元の画面に1項目足す） */
const edit0 = V.edit; V.edit = () => { const f = view.id ? G.df[view.id] : view.df; return edit0().replace('<div class="fld"><label for="tx">', `<div class="fld"><label for="df">分野</label><p class="sub">勉強時間は、この分野に入ります。</p><select id="df">${FIELDS.map(s => `<option ${(f || OTHER) === s ? "selected" : ""}>${s}</option>`).join("")}</select></div><div class="fld"><label for="tx">`); };

/* ===== 色 ===== */
// 分野ごとの色（明るい色＝印と棒、濃い色＝白い文字を載せるボタン）と絵。色だけに頼らず、必ず名前を添える
const HUE = {
  "計画": ["#0a84ff", "#0067d1", '<path d="M4 20V9l8-5 8 5v11zM9.5 20v-6h5v6"/>'], "環境・設備": ["#00b3a4", "#007a70", '<path d="M12 3.5c3.5 4 5.5 6.7 5.5 9.5a5.5 5.5 0 0 1-11 0c0-2.8 2-5.5 5.5-9.500z"/>'],
  "法規": ["#7a5cff", "#5b3fd6", '<path d="M12 4v16M7.5 20h9M5 7h14M5 7l-2.5 6h5zM19 7l-2.5 6h5z"/>'], "構造": ["#ff3b6b", "#cc1f4d", '<path d="M4 20V5h16v15M4 11h16M4 11l8-6 8 6"/>'], "施工": ["#ff9500", "#a85400", '<path d="M4 17.500h16M6 17.500V14a6 6 0 0 1 12 0v3.500M10 8.500V13M14 8.500V13"/>'],
  "ARRCHのこと": ["#b5835a", "#83593a", '<path d="M4 11 12 4.5 20 11v8.500H4z"/>'], "銀行・お金のこと": ["#30b957", "#1c7a39", '<path d="M7 5l5 7 5-7M12 12v7.500M7.5 12.500h9M7.5 16h9"/>'], "土地のこと": ["#8fb300", "#5a7100", '<path d="M12 20.500c4-4.5 6-7.5 6-10.500a6 6 0 0 0-12 0c0 3 2 6 6 10.500zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>'],
  "模試・総合": ["#64748b", "#475569", '<path d="M6 3.500h12v17H6zM9 13l2 2 4-5"/>'], "英語・その他": ["#c04ad9", "#9330ab", '<path d="M5 5h14v11h-7l-4 3.500V16H5z"/>'], "条文": ["#7a5cff", "#5b3fd6", '<path d="M6 4h10a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2zM9.5 8.500h5M9.5 12h5"/>'], "共通": ["#64748b", "#475569", '<path d="M12 4v16M4 12h16"/>']
}, ACTS = {
  dueQ: ["#ff9500", '<path d="M19 12a7 7 0 1 1-2.5-5.400M17 3v4h-4"/>'], todayNew: ["#0a84ff", '<path d="M12 5v14M5 12h14"/>'], dueC: ["#30b957", '<path d="M8 7.500h12v12H8zM16 7.500v-3H4v12h4"/>'], wrong: ["#ff3b6b", '<path d="M7 7l10 10M17 7 7 17"/>'], flagged: ["#ff9500", '<path d="M6 20.500V4h11l-2.5 4L17 12H6"/>'],
  fresh: ["#c04ad9", '<path d="M12 3.5l2.3 6.2 6.2 2.3-6.2 2.3L12 20.5l-2.3-6.2L3.5 12l6.2-2.3z"/>'],
  ana: ["#7a5cff", '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>'], kako: ["#ff3b6b", '<path d="M4 19.5h16M6 16l4-5 3.500 2.500L19 6M19 10V6h-4"/>'], exResume: ["#0a84ff", '<path d="M8 5.500v13l10-6.500z"/>'], mock: ["#ff9500", '<path d="M4 17l5-6 4 3 7-8M20 11V6h-5"/>']
};
const tile = (c, p) => `<span class="tl" style="--tc:${c}" aria-hidden="true">${I(p)}</span>`, paint = (e, h) => { e.classList.add("hu"); e.style.setProperty("--hv", h[0]); e.style.setProperty("--hd", h[1]); };
const nowS = () => ["qsub", "wsub", "csub"].includes(view.name) ? view.s : ["qunit", "tryAdd"].includes(view.name) ? BYID[view.u]?.s : view.name === "qres" && R?.ex ? R.ex.s : ["qz", "ex", "lc"].includes(view.name) && R?.ids[R.i] ? (R.ids[R.i].startsWith("law:") ? "条文" : R.ids[R.i].startsWith("own") ? "英語・その他" : subjOf(R.ids[R.i])) : "";
function tint() {
  const app = $("#app"), h = own(HUE, nowS()) ? HUE[nowS()] : null, score = ["ana", "mock", "kako"].includes(view.name);
  app.classList.remove("hu"); app.style.removeProperty("--hv"); app.style.removeProperty("--hd"); if (h) paint(app, h); app.classList.toggle("score", score);
  app.querySelectorAll(".li").forEach(e => { const s = e.dataset.s, k0 = e.dataset.a, k = ["go", "uq", "wgo", "cgo", "ownGo"].includes(k0) ? { all: "todayNew", new: "todayNew", due: "dueQ", ng: "wrong", weak: "wrong", fresh: "fresh" }[e.dataset.k] : k0, x = s && own(HUE, s) ? HUE[s] : null; if (x) { if (!score) paint(e, x); e.insertAdjacentHTML("afterbegin", tile(x[0], x[2])); } else if (k && own(ACTS, k)) e.insertAdjacentHTML("afterbegin", tile(...ACTS[k])); });
}

/* ===== 過去問: 時間を計って解く・点数の推移・目標までの差 ===== */
let exT = null;
const mmss = n => { const l = Math.max(0, Math.round(n)); return `${Math.floor(l / 60)}:${pad(l % 60)}`; }, idx = s => SUBJ.indexOf(s), short = s => s === "環境・設備" ? "環・設" : s;
// 本番と違う時間で解いた回（短い・長い）は記録に残すが、今の位置・総得点・目印の計算には入れない
const stdOf = u => u.min || MINS[u.s], okT = t => !t.lim || t.lim === stdOf(BYID[t.u]) * 60, limT = t => okT(t) ? "" : `${Math.round(t.lim / 60)}分で挑戦`;
const triesOf = u => G.tries.filter(t => t.u === u).sort(tOrd), triesS = s => G.tries.filter(t => BYID[t.u]?.s === s && BYID[t.u].n === FULLS[idx(s)]).sort(tOrd);
function tOrd(a, b) { return a.d === b.d ? a.t - b.t : a.d < b.d ? -1 : 1; }
const lineOf = u => u.ps ?? G.ex.pass[idx(u.s)];                                     // その年の合格基準点（模試は設定の基準点）
const real_ = () => Object.values(BYID).filter(u => u.g === "past");
const avg3 = l => l.length ? l.slice(-3).reduce((a, t) => a + t.sc, 0) / Math.min(3, l.length) : null, r1 = n => Math.round(n * 10) / 10;
// 今の位置: 科目ごとの直近3回の平均。5科目そろうと合計が出る
const nowAt = () => { const v = SUBJ.map(s => avg3(triesS(s).filter(okT))); return { v, sum: v.every(x => x !== null) ? r1(v.reduce((a, b) => a + b, 0)) : null }; };
const aimSum = () => G.ex.aim.reduce((a, b) => a + b, 0);
const gapT = (v, line) => v >= line ? (r1(v - line) ? `+${r1(v - line)}点` : "ちょうど") : `あと${r1(line - v)}点`;
// 点数の帯。上に合格ライン、下に目標の目印を置く
const track = (v, full, pass, aim) => `<span class="trk" role="img" aria-label="${v === null ? "まだ記録がありません" : r1(v) + "点"}。合格ライン${pass}点、目標${aim}点、満点${full}点"><span class="bar"><i style="width:${v === null ? 0 : v / full * 100}%"></i></span><em class="up" style="left:${pass / full * 100}%"><b>合格 ${pass}</b></em><em class="dn" style="left:${aim / full * 100}%"><b>目標 ${aim}</b></em></span>`;

function exTick() {
  clearInterval(exT); exT = setInterval(() => {
    const c = $("#clk");
    if (view.name === "ex" && R && !R.ps) {
      const now = Date.now(), dt = (now - (R.tk || now)) / 1000; R.tk = now;
      const dy = day(); if (dy !== R.dy) { logEx(R.dy); R.dy = dy; }
      if (dt > 15) return pauseEx("パソコンや携帯が休んでいたので、時計を止めました。");
      R.el += dt; R.qt[R.i] += dt; if (R.el - (R.sv || 0) >= 10) { R.sv = R.el; if (gone(true)) return; keepEx(); }
      const left = R.lim - R.el; if (left <= 0 && !R.ov) return timeUp(); if (left <= 300 && !R.ov && !R.w5 && R.lim > 300) { R.w5 = 1; $("#live").textContent = "残り5分です"; }
      if (c) { c.textContent = R.ov ? `超過 ${mmss(-left)}` : mmss(left); c.classList.toggle("last", !R.ov && left <= 300); if (R.el - (R.la || 0) > 30) { R.la = R.el; c.parentNode.setAttribute("aria-label", clkT()); } const p = $("#tbar"); if (p) p.style.width = Math.max(0, left / R.lim * 100) + "%"; const w = $("#pace"); if (w) w.textContent = pace(); }
    } else if (view.name === "top" && G.tm && c) { const l = Math.floor((Date.now() - G.tm.t) / 1000); c.textContent = `${Math.floor(l / 3600)}:${pad(Math.floor(l / 60) % 60)}:${pad(l % 60)}`; }
  }, 250);
}
exTick();
// 解いた数に合わせた時間のゆとり
function pace() { const n = R.ans.filter(Boolean).length; if (R.ov) return "時間内の点数は、もう決まっています"; if (n < 3) return `1問の目安 ${Math.floor(R.lim / R.ids.length / 60)}分${pad(Math.round(R.lim / R.ids.length % 60))}秒`; const d = Math.round((n / R.ids.length * R.lim - R.el) / 60); return d > 0 ? `目安より${d}分早い` : d < 0 ? `目安より${-d}分おそい` : "目安どおり"; }
const clkT = () => R.ov ? "一時停止。時間を超えて解いています" : `一時停止。残り${Math.ceil((R.lim - R.el) / 60)}分`;
// 計っている間は、携帯の画面が自動で消えないようにする（使えない端末では何もしない）
let lock = null; async function awake(on) { try { if (!on) { const l = lock; lock = null; await l?.release(); } else if (!lock && navigator.wakeLock) { const l = await navigator.wakeLock.request("screen"); if (view.name === "ex" && R && !R.ps && !lock) { lock = l; l.addEventListener("release", () => { if (lock === l) lock = null; }); } else l.release(); } } catch (e) {} }
// ほかの画面・端末で同じ回が進んでいれば読み直し、終わっていれば閉じる
// hold: 計っている途中に見つけたときは、読み直したうえで時計を止める
function gone(hold) {
  const x = G.exd, u = R.ex, out = m => { awake(false); $("#dlg").open && $("#dlg").close("no"); R = null; go("qunit", { u: u.id, g: u.g, msg: m }); return true; };
  if (G.tries.some(t => t.k === R.t0)) return out("この回は、ほかの画面で採点ずみです。");
  if (!x) return out("この回は、ほかの画面でやめています。");
  if (x.t0 !== R.t0) { logEx(); saveG(); return out("ほかの画面で別の回を始めたため、この画面の回は閉じました。解いた時間は残しています。"); }
  if (x.at > R.at || x.at === R.at && x.el > R.el + 1) { Object.assign(R, x, { ans: x.ans.slice(), mk: x.mk.slice(), qt: x.qt.slice(), tk: Date.now() }); if (hold) { R.ps = "ほかの画面で続けていたため、この画面の時計を止めました。"; awake(false); $("#dlg").open && $("#dlg").close("no"); render("same"); return true; } }
  return false;
}
const nextAt = () => Math.max(Date.now(), (R.at || 0) + 1);                 // 端末の時計がずれていても、あとの操作が必ず新しくなる
const act = f => { if (!R || R.ps || gone(true)) return; R.at = nextAt(); f(); };                // 人が操作した時刻で、どちらの画面が新しいかを決める
const dropEx = () => { const x = G.exd, n = x ? x.el - x.lg : 0; if (n > 0) { const u = BYID[x.u]; G.ut[u.id] = (G.ut[u.id] || 0) + n; logT(day(), u.s, "過去問・模試", n); } G.exd = null; };   // 消す回の、まだ入れていない時間を残す
const keepEx = () => { const f = l => l.map(n => Math.round(n)); G.exd = { u: R.ex.id, ans: R.ans, i: R.i, t0: R.t0, at: R.at, el: R.ov || R.ps === "up" ? Math.round(R.el) : Math.min(Math.round(R.el), R.lim - 1), lim: R.lim, lg: R.lg, pz: R.pz, ov: R.ov, a0: R.a0, mk: R.mk, qt: f(R.qt) }; saveG(); };
const logEx = (d = R.dy) => { const n = Math.round(R.el) - R.lg; if (n > 0) { R.lg += n; addUnit(R.ids[0], n); logT(d, R.ex.s, "過去問・模試", n); } };   // 止めるたびに、その日の勉強時間へ入れる
const upEx = (u, x) => { R = { ids: uq(u), res: [], title: u.u, back: { name: "qunit", u: u.id, g: u.g }, ex: u, t: Date.now(), dy: day(), v: "ex", ...x }; view = { name: "ex" }; };
async function startEx(u, min) {
  const k0 = G.exd?.t0;
  if (G.exd && !await confirm_(`途中の「${uName(BYID[G.exd.u])}」の解答が消えます。新しく始めますか。`, "新しく始める")) return;
  try { await ready(uq(u)); } catch (e) { return go("qunit", { u: u.id, g: view.g, msg: "問題を読み込めませんでした。" }); }
  if (G.exd && G.exd.t0 !== k0) return render();
  dropEx(); upEx(u, { i: 0, ans: Array(u.n).fill(0), mk: Array(u.n).fill(0), qt: Array(u.n).fill(0), t0: Date.now(), at: Date.now(), el: 0, lim: (min || u.min || MINS[u.s]) * 60, lg: 0, pz: 0, ov: 0, a0: null }); keepEx(); render("up"); awake(true);
}
async function resumeEx() {
  const x = G.exd, u = BYID[x.u]; try { await ready(uq(u)); } catch (e) { return go(view.name, { ...view, msg: "問題を読み込めませんでした。" }); }
  upEx(u, { ...x, ans: x.ans.slice(), mk: x.mk.slice(), qt: x.qt.slice() }); if (x.el >= x.lim && !x.ov) { R.ps = "up"; R.a0 ??= R.ans.slice(); } else { R.at = nextAt(); keepEx(); awake(true); } render("up");
}
function pauseEx(why) { if (!R || R.ps || gone(true)) return; if (!why) R.at = nextAt(); R.ps = why || "止めています"; R.pz++; awake(false); logEx(); keepEx(); if ($("#dlg").open) $("#dlg").close("no"); render("same"); }
function timeUp() { if (gone(true)) return; R.a0 = R.ans.slice(); R.el = R.lim; R.ps = "up"; awake(false); logEx(); keepEx(); if ($("#dlg").open) $("#dlg").close("no"); render("same"); $("#live").textContent = "時間になりました"; }
function exAsk() {
  const q = item(R.ids[R.i]), n = q.o?.length || q.no || 4, sel = R.ans[R.i], b = (v, t) => `<button class="ch ${sel === v ? "sel" : ""}" aria-pressed="${sel === v}" data-a="exA" data-v="${v}">${t}</button>`, a = R.ans.filter(Boolean).length, left = R.lim - R.el, mk = R.mk.filter(Boolean).length;
  return `<header class="nav exn"><button class="gb" data-a="exLeave" aria-label="止めて戻る">${CLOSE}</button><button class="clk" data-a="exPause" aria-label="${clkT()}"><span aria-hidden="true">${I('<path d="M9 6v12M15 6v12"/>')}</span><b id="clk" class="${left <= 300 && !R.ov ? "last" : ""}">${R.ov ? "超過 " + mmss(-left) : mmss(left)}</b></button><button class="gb txt" data-a="exEnd">採点</button><span class="tbar" aria-hidden="true"><i id="tbar" style="width:${Math.max(0, left / R.lim * 100)}%"></i></span></header><h1 class="sr" tabindex="-1">${R.i + 1}問目</h1>
    <div class="qx"><p class="cnt" style="display:flex;justify-content:space-between;gap:12px"><span>No.${q.n}　${esc(uName(R.ex))}</span><span class="sub" id="pace">${pace()}</span></p><div class="rich">${q.q}</div></div>${q.o?.length ? `<div class="chs">${q.o.map((o, i) => b(i + 1, `<span class="no">${i + 1}</span><span class="tx">${o}</span>`)).join("")}</div>` : `<div class="nos ${n > 4 ? "f" : ""}">${Array.from({ length: n }, (_, i) => b(i + 1, i + 1)).join("")}</div>`}
    <div class="row three" style="margin-top:18px"><button class="btn" data-a="exMove" data-v="-1" ${R.i ? "" : "disabled"}>前へ</button><button class="btn" data-a="exMark" aria-pressed="${!!R.mk[R.i]}" ${R.mk[R.i] ? 'style="background:var(--orange);color:#1d1d1f"' : ""}>あとで見直す</button><button class="btn" data-a="exMove" data-v="1" ${R.i < R.ids.length - 1 ? "" : "disabled"}>次へ</button></div>
    <h2>解答の状況（${a} / ${R.ids.length}${mk ? `・見直し ${mk}` : ""}）</h2><div class="group pad"><div class="grid">${R.ids.map((_, i) => `<button data-a="exGo" data-v="${i}" ${i === R.i ? 'aria-current="true"' : ""} class="${R.ans[i] ? "a" : ""} ${i === R.i ? "c" : ""} ${R.mk[i] ? "m" : ""}" aria-label="${i + 1}問目 ${R.ans[i] ? "解答ずみ" : "まだ"}${R.mk[i] ? " 見直す" : ""}">${i + 1}</button>`).join("")}</div></div>`;
}
function exPause() {
  const up = R.ps === "up", a = R.ans.filter(Boolean).length, left = R.lim - R.el;
  return `<header class="nav"><button class="gb" data-a="exLeave" aria-label="戻る">${CLOSE}</button></header><div class="pz"><h1 tabindex="-1">${up ? "時間になりました" : "一時停止中"}</h1><p class="sub">${up ? "ここまでの解答で点数が決まります。続けて解いても、記録する点数は時間内の分です。" : esc(R.ps === "止めています" ? "時計は止まっています。問題は隠しています。" : R.ps)}</p>
    <p class="big">${up ? mmss(R.lim) : R.ov ? "超過 " + mmss(-left) : mmss(left)}</p><p class="sub">${up ? "解いた時間" : R.ov ? "" : "残り時間"}</p>
    <div class="group pad" style="text-align:left;margin-top:24px"><p><b>${esc(uName(R.ex))}</b></p><p class="sub">${a} / ${R.ids.length}問に解答ずみ${R.mk.some(Boolean) ? `・見直し ${R.mk.filter(Boolean).length}問` : ""}</p>${thin(a / R.ids.length * 100)}</div></div>
    <div style="margin-top:20px">${up ? `<button class="btn main" data-a="exFin">採点する</button><button class="btn" data-a="exOver">続けて解く</button>` : `<button class="btn main" data-a="exGoOn">再開する</button><button class="btn" data-a="exEnd">ここまでで採点する</button>`}<button class="btn red" data-a="exDrop">この回をやめて消す</button></div>`;
}
function finish() {
  if (!R || gone()) return; awake(false); $("#dlg").open && $("#dlg").close("no"); const u = R.ex, L = R.a0 || R.ans, none = !R.ans.some(Boolean); logEx(); G.exd = null; R.ps = 0; R.done = true;
  R.res = R.ids.map((id, i) => { const q = item(id), all = q.a2?.length > 3, ok = all || !!R.ans[i] && right(q, R.ans[i]); if (R.ans[i]) gradeQ(id, ok, true, 0, "過去問・模試"); return { id, ok, no: !R.ans[i], in: all || !!L[i] && right(q, L[i]) }; });
  R.none = none; if (!none) { const t = { id: uid(), k: R.t0, u: u.id, d: dOf(Date.now()), t: Date.now(), n: u.n, sc: R.res.filter(r => r.in).length, s2: R.res.filter(r => r.ok).length, sec: Math.round(Math.min(R.el, R.ov ? 360000 : R.lim)), lim: R.lim, pz: R.pz, ans: R.ans.join(""), qt: R.qt.map(n => Math.round(n)) }; G.tries.push(t); R.try = t; }
  saveG(); view = { name: "qres" }; render("same"); scrollTo(0, 0);
}
// 結果のことば。責めず、次にすることが分かるように書く
function word(u, t, old) {
  const best = old.length ? Math.max(...old.map(x => x.sc)) : null, last = old.at(-1), p = lineOf(u);
  if (!last) return t.sc >= p ? "1回目で、合格ラインに届きました。" : "1回目の記録ができました。ここが出発点です。";
  if (t.sc > best) return `自己ベストを${t.sc - best}点更新しました。`; if (t.sc === best) return "自己ベストと同じ点数です。";
  return t.sc >= last.sc ? (t.sc === last.sc ? "前回と同じ点数です。まちがえた問題を解き直すと、次の1点につながります。" : `前回より${t.sc - last.sc}点上がりました。`) : `前回より${last.sc - t.sc}点下がりました。忘れていた所が見つかった回です。下のボタンから解き直せます。`;
}
function exRes() {
  const u = R.ex, t = R.try, n = R.ids.length, ng = R.res.filter(r => !r.ok).length, k = idx(u.s), sc = t ? t.sc : R.res.filter(r => r.in).length, old = triesOf(u.id).filter(x => x !== t && x.id !== t?.id), p = lineOf(u), aim = G.ex.aim[k], first = old[0], last = old.at(-1), slow = R.qt.map((s, i) => [s, i]).filter(x => x[0] >= 60).sort((a, b) => b[0] - a[0]).slice(0, 3);
  const df = (a, b) => `${b - a > 0 ? "+" : ""}${b - a}点`, no = R.res.filter(r => r.no).length;
  return `<header class="nav"><button class="gb" data-a="quit" aria-label="閉じる">${CLOSE}</button></header><p class="sub" style="text-align:center">${esc(uName(u))}${old.length ? `・${old.length + 1}回目` : ""}</p><h1 class="sr" tabindex="-1">結果 ${n}点満点で${sc}点</h1>
    <p class="scn" aria-hidden="true"><b>${sc}</b><span>/ ${n}点</span></p><p class="lead">${R.none ? "解答がないため、記録には入れていません。" : word(u, t, old)}</p>
    <div class="group pad">${track(sc, n, p, Math.min(aim, n))}<div class="two" style="margin:10px 0 0"><span><b>${gapT(sc, p)}</b><span class="sub">${u.g === "past" ? "この年の" : ""}合格ラインとの差</span></span><span><b>${gapT(sc, aim)}</b><span class="sub">自分の目標との差</span></span></div></div>
    ${t ? `<div class="group pad"><div class="two" style="margin:0">${last ? `<span><b>${df(last.sc, sc)}</b><span class="sub">前回とくらべて</span></span><span><b>${df(first.sc, sc)}</b><span class="sub">1回目とくらべて</span></span>` : ""}<span><b>${secs(t.sec)}</b><span class="sub">かかった時間（${secs(t.lim)}中）</span></span><span><b>${t.pz}回</b><span class="sub">一時停止</span></span></div></div>` : ""}
    ${t && t.s2 !== t.sc ? `<p class="note">時間を超えて解いた分を入れると${t.s2}点です。</p>` : ""}${no ? `<p class="note">答えなかった${no}問は、問題ごとの記録には入れていません。</p>` : ""}
    <div style="margin-top:16px">${ng ? `<button class="btn main" data-a="again">まちがえた${ng}問を解き直す</button>` : ""}<button class="btn" data-a="kako">点数の推移を見る</button><button class="btn plain" data-a="quit">終わる</button></div>
    <h2>問題ごとの結果</h2><div class="group pad"><div class="grid">${R.res.map((r, i) => `<button data-a="review" data-i="${r.id}" class="${r.ok ? "a" : "x"}" aria-label="${i + 1}問目 ${r.ok ? "正解" : r.no ? "答えていない" : "まちがい"}">${i + 1}</button>`).join("")}</div></div><p class="note">緑は正解、赤はまちがいか未解答です。押すと、問題と解説を見られます。</p>
    ${slow.length ? `<h2>時間がかかった問題</h2><div class="group">${slow.map(([s, i]) => li(`No.${i + 1}`, R.res[i].ok ? "正解" : R.res[i].no ? "答えていない" : "まちがい", mmss(s), `data-a="review" data-i="${R.ids[i]}"`)).join("")}</div>` : ""}`;
}

/* 過去問の入口・推移 */
const exdBox = () => { const x = G.exd; if (!x) return ""; const u = BYID[x.u], left = x.lim - x.el; return `<h2>途中の過去問</h2><div class="group">${li(`<b>${esc(uName(u))}</b>`, `${x.ans.filter(Boolean).length} / ${u.n}問に解答ずみ・${x.ov ? "時間を超えて解いています" : left > 0 ? `残り${mmss(left)}で止まっています` : "時間になりました"}`, "再開", 'data-a="exResume"')}<button class="li act red" data-a="exDrop"><span class="t">やめて消す</span></button></div>`; };
function goalBox() {
  const { v, sum } = nowAt(), P = G.ex.pass, n = v.filter(x => x !== null).length;
  return `<h2>合格ラインと目標まで</h2><button class="group pad" data-a="kako" style="display:block;width:100%;text-align:left">${sum === null ? `<span class="sub">過去問を5科目とも解くと、総得点の今の位置が出ます（${n} / 5科目）</span>${thin(n * 20)}` : `<span class="hero"><span>${sum >= P[5] ? "合格ラインより" : "合格ラインまで"}</span><b style="font-size:40px;line-height:46px">${r1(Math.abs(sum - P[5]))}</b><span>点${sum >= P[5] ? "上" : ""}</span></span>${track(sum, 125, P[5], aimSum())}`}<span class="more">過去問を解く・推移を見る${GO}</span></button>`;
}
// 単元の画面の上: 時間を決めて始める・これまでの回
function tryBox(u) {
  const l = triesOf(u.id), m = view.min || u.min || MINS[u.s], std = u.min || MINS[u.s], lk = l.filter(okT), best = lk.length ? Math.max(...lk.map(t => t.sc)) : null, p = lineOf(u), aim = Math.min(G.ex.aim[idx(u.s)] ?? u.n, u.n);
  return `<div class="group pad"><div class="stp"><button class="gb" data-a="minStep" data-v="-5" aria-label="5分減らす" ${m <= 5 ? "disabled" : ""}>${I('<path d="M6 12h12"/>')}</button><span><b>${m}分</b><span class="sub">${m === std ? "本番の時間" : `本番は${std}分です`}</span></span><button class="gb" data-a="minStep" data-v="5" aria-label="5分増やす" ${m >= 300 ? "disabled" : ""}>${I('<path d="M12 6v12M6 12h12"/>')}</button></div>
    ${G.exd?.u === u.id ? `<button class="btn main" data-a="exResume">続きから再開する</button><button class="btn" data-a="exam_">はじめから計って解く</button>` : `<button class="btn main" data-a="exam_">時間を計って解く</button>`}${m === std ? "" : `<p class="sub" style="margin-top:12px">本番と違う時間の回は、点数は残りますが「今の位置」の計算には入りません。</p>`}</div>
    ${l.length ? `<h2>これまでの点数</h2><div class="group pad">${track(best, u.n, p, aim)}<div class="two" style="margin:10px 0 0"><span><b>${best === null ? "まだ" : best + "点"}</b><span class="sub">${best === null ? "本番の時間での最高" : `最高・${gapT(best, p)}（合格ライン）`}</span></span><span><b>${l.at(-1).sc}点</b><span class="sub">前回・${jd(l.at(-1).d)}</span></span></div></div>
    <div class="group">${l.map((t, i) => `<div class="li"><span class="t">${i + 1}回目<span class="sub">${t.d.replaceAll("-", "/")}${t.sec ? "・" + secs(t.sec) : ""}${t.pz ? `・停止${t.pz}回` : ""}${limT(t) && "・" + limT(t)}${t.lim ? "" : "・紙で解いた"}</span></span><span class="v">${t.sc}点${i ? `（${t.sc - l[i - 1].sc >= 0 ? "+" : ""}${t.sc - l[i - 1].sc}）` : ""}</span><button class="gi w" style="color:var(--red-t)" data-a="tryDel" data-i="${t.id}" aria-label="${i + 1}回目の記録を消す">消す</button></div>`).reverse().join("")}</div>` : `<p class="note">${u.g === "past" ? `この年の合格基準点は、${esc(u.s)}が${u.ps}点、総得点が${u.pt}点でした。` : ""}途中で一時停止でき、閉じても続きから再開できます。</p>`}<div class="group">${li("紙で解いた点数を入れる", "", "", 'data-a="tryAdd"')}</div>`;
}
// 1年分がそろうごとの総得点（1周目、2周目…）
const years = () => [...new Set(real_().map(u => u.y))].sort((a, b) => b - a);
function rounds() { const o = []; for (const y of years()) { const us = SUBJ.map(s => real_().find(u => u.y === y && u.s === s)); if (us.some(u => !u)) continue; const l = us.map(u => triesOf(u.id).filter(okT)), k = Math.min(...l.map(x => x.length)); for (let i = 0; i < k; i++) o.push({ d: l.map(x => x[i].d).sort().at(-1), t: Math.max(...l.map(x => x[i].t)), sc: l.reduce((a, x) => a + x[i].sc, 0), nm: `${us[0].u.split(" ")[0]}・${i + 1}周目`, k: i, pt: us[0].pt, sub: l.map((x, j) => `${short(SUBJ[j])}${x[i].sc}`).join("・") }); } return o.sort(tOrd); }
function steps() {
  const T = G.tries.filter(t => BYID[t.u] && okT(t)), ps = t => t.sc >= lineOf(BYID[t.u]), S_ = f => SUBJ.filter(s => T.some(t => BYID[t.u].s === s && f(t))).length, { v, sum } = nowAt(), rd = rounds();
  return [["過去問を1科目解く", Math.min(1, T.length), 1], ["1科目で合格ラインに届く", S_(ps) ? 1 : 0, 1], ["5科目を1回ずつ解く", S_(() => true), 5], ["5科目とも合格ラインに届く", S_(ps), 5], ["1年分の総得点で合格ラインに届く", rd.some(r => r.sc >= r.pt) ? 1 : 0, 1], ["5科目とも自分の目標に届く", v.filter((x, i) => x !== null && x >= G.ex.aim[i]).length, 5]];
}
// 次に解くとよい回: 合格ラインまで遠い科目で、解いた回数の少ない年度。直近2年分は仕上げ用に後へ回す
function nextTry() {
  const { v, sum } = nowAt(), T = sum !== null && v.every((x, i) => x >= G.ex.pass[i]), ys = years(), late = new Set(ys.slice(0, 2)), s = SUBJ.map((s, i) => [s, v[i] === null ? 9 : T ? FULLS[i] - v[i] : (G.ex.pass[i] - v[i]) / FULLS[i], i]).sort((a, b) => b[1] - a[1] || a[2] - b[2])[0], rest = u => { const l = triesOf(u.id); return l.length && daysTo(l.at(-1).d) > -14 ? 1 : 0; };
  const u = real_().filter(u => u.s === s[0]).sort((a, b) => rest(a) - rest(b) || triesOf(a.id).length - triesOf(b.id).length || late.has(a.y) - late.has(b.y) || b.y - a.y)[0];
  return u && { u, why: v[s[2]] === null ? `${s[0]}は、まだ点数がありません。` : T ? (sum < G.ex.pass[5] ? `科目ごとの基準は超えています。総得点はあと${r1(G.ex.pass[5] - sum)}点で、伸びしろが一番大きい科目です。` : "合格ラインを超えています。伸びしろが一番大きい科目で、余裕を広げます。") : s[1] > 0 ? `合格ラインまで一番遠い科目です（あと${r1(G.ex.pass[s[2]] - v[s[2]])}点）。` : "合格ラインに一番近い科目です。" };
}
const monOf = d => { const x = new Date(d + "T00:00"); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return dOf(x); }, addD = (d, n) => { const x = new Date(d + "T00:00"); x.setDate(x.getDate() + n); return dOf(x); }, dd = (a, b) => Math.round((new Date(b + "T00:00") - new Date(a + "T00:00")) / 864e5);
// 上に点数、下に勉強時間。横の軸（週）は同じ
function chart(s) {
  const all = s === "総合", k = idx(s), full = all ? 125 : FULLS[k], pass = all ? G.ex.pass[5] : G.ex.pass[k], aim = all ? aimSum() : G.ex.aim[k], P = all ? [...rounds(), ...G.mock.filter(m => m.sc.every(x => x !== null)).map(m => ({ d: m.d, t: 0, sc: m.sc.reduce((a, b) => a + b, 0), nm: m.n, mock: 1, k: 0, sub: m.sc.map((n, j) => short(SUBJ[j]) + n).join("・") }))].sort(tOrd) : triesS(s).map(t => { const l = triesOf(t.u); return { ...t, k: l.indexOf(t), nm: `${BYID[t.u].u.split(" ")[0]}・${l.indexOf(t) + 1}回目`, sub: [t.sec && secs(t.sec), limT(t)].filter(Boolean).join("・") }; });
  const w1 = monOf(day()), w0 = P.length ? monOf(P[0].d) : w1, nW = Math.min(60, Math.max(8, dd(w0, w1) / 7 + 1)), from = addD(w1, -7 * (nW - 1)), show = P.filter(p => p.d >= from), W = 320, X = d => 6 + (dd(from, d) + .5) / (nW * 7) * (W - 12), lo = Math.max(0, Math.floor(Math.min(pass, ...show.map(p => p.sc)) - full * .1)), Y = v => 128 - (v - lo) / (full - lo) * 112;
  const day_ = {}; show.forEach(p => { (day_[p.d] ??= []).push(p); }); const xy = show.map(p => { const g = day_[p.d], j = g.indexOf(p); return [Math.max(8, Math.min(W - 8, X(p.d) + (j - (g.length - 1) / 2) * 7)), Y(p.sc)]; }), best = show.length ? show.reduce((a, p, i) => p.sc >= show[a].sc ? i : a, 0) : -1, L = show.length - 1, cur = view.pt != null && show[view.pt] ? view.pt : L;
  const wk = Array.from({ length: nW }, (_, i) => { const a = addD(from, i * 7); return { a, s: total(f => all ? isExamField(f) : f === s, a, addD(a, 6)).s }; }), mx = Math.max(3600, ...wk.map(w => w.s)), bw = (W - 12) / nW, cr = Math.min(3, bw * .32), lab = i => i === nW - 1 ? "今週" : +wk[i].a.slice(5, 7) + "/" + +wk[i].a.slice(8), sum = wk.reduce((a, w) => a + w.s, 0), c = show[cur];
  const near = Math.abs(Y(aim) - Y(pass)) < 13;
  return `<div class="plot ch2">${show.length ? `<svg viewBox="0 0 ${W} 146" role="img" aria-label="${s}の点数の推移。${show.map(p => `${p.d} ${p.nm} ${p.sc}点`).join("、")}"><path class="aim" d="M0 ${Y(aim)}H${W}"/><path class="pass" d="M0 ${Y(pass)}H${W}"/><text x="0" y="${Y(aim) - 5}">目標 ${aim}</text><text x="0" y="${Y(pass) + (near ? 13 : -5)}">合格 ${pass}</text>
    ${xy.length > 1 ? `<path class="ln" d="M${xy.map(p => p.map(r1).join(" ")).join("L")}"/>` : ""}${xy.map((p, i) => `<g data-a="pt" data-v="${i}"><circle cx="${p[0]}" cy="${p[1]}" r="13" fill="transparent" stroke="none"/>${show[i].mock ? `<path class="dot" d="M${p[0]} ${p[1] - 6}l6 6-6 6-6-6z"/>` : `<circle class="dot ${show[i].k ? "re" : ""} ${i === cur ? "on" : ""}" cx="${p[0]}" cy="${p[1]}" r="${i === cur ? 6 : 4.5}"/>`}<title>${esc(show[i].nm)} ${show[i].d} ${show[i].sc}点</title></g>${i === L || i === best ? `<text class="big" x="${Math.min(W - 10, Math.max(10, p[0]))}" y="${[aim, pass].some(n => Math.abs(p[1] - 16 - Y(n)) < 9) ? p[1] + 21 : p[1] - 11}" text-anchor="middle">${show[i].sc}</text>` : ""}`).join("")}</svg><div class="tip"><button class="gb" data-a="pt" data-f="prev" data-v="${cur - 1}" aria-label="前の回" ${cur ? "" : "disabled"}>${BACK}</button><p aria-live="polite"><b>${c.sc}点</b>　${esc(c.nm)}<span class="sub">${jd(c.d)}${c.sub ? "・" + c.sub : ""}・合格ラインとの差 ${gapT(c.sc, pass)}</span></p><button class="gb nx" data-a="pt" data-f="next" data-v="${cur + 1}" aria-label="次の回" ${cur < L ? "" : "disabled"}>${BACK}</button></div>${P.length > show.length ? `<p class="note" style="margin:8px 0 0">これより前に${P.length - show.length}回あります（科目ごとの画面で見られます）。</p>` : ""}` : `<p class="sub" style="padding:18px 0">${P.length ? `この期間の前に${P.length}回あります。` : all ? "同じ年度の5科目がそろうか、模試の5科目の点数を入れると、総得点の線が出ます。" : "まだ点数がありません。1回解くと、ここに点がつきます。"}</p>`}
    <p class="sub" style="margin-top:14px">${all ? "試験勉強" : s}の時間（週ごと・合計 ${secs(sum)}）</p><svg viewBox="0 0 ${W} 74" role="img" aria-label="週ごとの勉強時間。${wk.filter(w => w.s).map(w => `${w.a}の週 ${secs(w.s)}`).join("、") || "まだありません"}">${wk.map((w, i) => { const h = w.s / mx * 44; return `<g><rect x="${6 + i * bw}" y="0" width="${bw}" height="58" fill="transparent" stroke="none"/>${w.s ? `<path class="col" d="M${6 + i * bw + bw * .18} 58v${-Math.max(0, h - cr)}q0 -${cr} ${cr} -${cr}h${Math.max(0, bw * .64 - cr * 2)}q${cr} 0 ${cr} ${cr}v${Math.max(0, h - cr)}z"/>` : ""}<title>${jd(w.a)}からの1週間 ${secs(w.s)}</title></g>${w.s && (w.s === mx || i === nW - 1) ? `<text x="${6 + (i + .5) * bw}" y="${54 - h}" text-anchor="middle">${hrs(w.s)}</text>` : ""}`; }).join("")}<path class="ax" d="M0 58.500H${W}"/><text x="4" y="71">${lab(0)}</text><text x="${W - 4}" y="71" text-anchor="end">${lab(nW - 1)}</text></svg>
    <p class="note" style="margin:6px 0 0">${all ? "丸は過去問1年分（塗りつぶしは1周目、白抜きは2周目から）、ひし形は模試です。" : "塗りつぶしの丸はその年度の1回目、白抜きは2回目からです。"}棒の数字は時間です。</p></div>`;
}
Object.assign(V, {
  kako() {
    const { v, sum } = nowAt(), P = G.ex.pass, A_ = G.ex.aim, s = view.s || "総合", st = steps(), dn = st.filter(x => x[1] >= x[2]).length, nx = st.find(x => x[1] < x[2]), rec = nextTry(), ys = years(), U = real_(), did = U.filter(u => triesOf(u.id).some(okT)), okN = did.filter(u => Math.max(...triesOf(u.id).filter(okT).map(t => t.sc)) >= u.ps).length, seg = [["総合", "総合"], ...SUBJ.map(s => [s, short(s)])], fst = SUBJ.map(s => triesS(s).filter(t => okT(t) && triesOf(t.u)[0] === t)), f1 = fst.every(l => l.length) ? Math.round(fst.reduce((a, l) => a + avg3(l), 0)) : null;
    return top_("過去問", "topv") + msgBox() + `<section class="group pad" id="count"><span class="sub">今の位置（直近3回の平均）</span>${sum === null ? `<span class="hero"><b>${v.filter(x => x !== null).length}</b><span>/ 5科目に点数がつきました</span></span><span class="sub">5科目とも1回ずつ解くと、総得点が出ます。</span>` : `<span class="hero"><b>${sum}</b><span>点 / 125点</span></span>${track(sum, 125, P[5], aimSum())}<span class="two" style="margin-bottom:0"><span><b>${gapT(sum, P[5])}</b><span class="sub">合格ライン ${P[5]}点</span></span><span><b>${gapT(sum, aimSum())}</b><span class="sub">自分の目標 ${aimSum()}点</span></span></span>`}</section>
      ${sum !== null && f1 !== null && Math.abs(f1 - sum) >= 1 ? `<p class="note">初めて解いた回だけの平均では ${f1}点です。同じ年度を繰り返すと点は上がりやすいので、本番の見込みはこちらも合わせて見てください。</p>` : ""}${exdBox()}
      ${rec && !G.exd ? `<h2>次の1回</h2><div class="group" data-s="${rec.u.s}">${li(`<b>${esc(rec.u.u)}</b>`, `${rec.why}${rec.u.min || MINS[rec.u.s]}分・${rec.u.n}問`, "", `data-a="qunit" data-u="${rec.u.id}" data-s="${rec.u.s}"`)}</div>` : ""}
      <h2>科目ごとの差</h2><div class="group">${SUBJ.map((s, i) => `<button class="li" data-a="kakoS" data-s="${s}" data-v="${s}" style="--hv:${HUE[s][0]}"><span class="t"><span style="display:flex;justify-content:space-between;gap:8px"><b>${s}</b><b class="gap_">${v[i] === null ? "まだ" : r1(v[i]) + "点"}</b></span>${track(v[i], FULLS[i], P[i], A_[i])}<span class="sub">${v[i] === null ? "1回解くと、合格ラインまでの差が出ます" : `合格ライン ${gapT(v[i], P[i])}・目標 ${gapT(v[i], A_[i])}`}</span></span></button>`).join("")}</div>
      <h2 id="sui">点数と勉強時間の推移</h2><div class="group pad" id="chart" style="--hv:${s === "総合" ? "var(--blue)" : HUE[s][0]}">${segs("ks", seg, s, 'data-a="kakoS"')}${chart(s)}</div>
      <h2>ここまでの歩み（${dn} / ${st.length}）</h2><div class="group pad"><div class="stps" aria-hidden="true">${st.map(x => `<i class="${x[1] >= x[2] ? "on" : ""}">${x[1] >= x[2] ? CHECK : ""}</i>`).join("")}</div><p style="margin-top:12px"><b>${nx ? "次の目印" : "すべて届きました"}</b></p><p class="sub">${nx ? `${nx[0]}${nx[2] > 1 ? `（${nx[1]} / ${nx[2]}科目）` : ""}` : "この調子で、間をあけて解き直していきます。"}</p></div>
      <h2>年度と科目から選ぶ</h2><div class="group pad mapw"><p class="sub" style="margin-bottom:10px">${U.length}回分のうち ${did.length}回分に挑戦・${okN}回分で合格ライン</p><table class="map"><thead><tr><th scope="col"><span class="sr">年度</span></th>${SUBJ.map(s => `<th scope="col">${short(s)}</th>`).join("")}</tr></thead><tbody>${ys.map(y => `<tr><th scope="row">${esc(U.find(u => u.y === y).u.split(" ")[0].replace("令和", "R").replace("平成", "H").replace("元", "1").replace("年", ""))}</th>${SUBJ.map(s => { const u = U.find(u => u.y === y && u.s === s); if (!u) return "<td></td>"; const l = triesOf(u.id), m = l.filter(okT), b = m.length ? Math.max(...m.map(t => t.sc)) : null, c = b === null ? "" : b >= A_[idx(s)] ? "g3" : b >= u.ps ? "g2" : "g1"; return `<td><button class="${c}" data-a="qunit" data-u="${u.id}" aria-label="${esc(uName(u))} ${b === null ? (l.length ? `本番の時間ではまだ・${l.length}回` : "まだ") : `最高${b}点・${l.length}回`}">${b === null ? "－" : b}${l.length ? `<small>${l.length}回</small>` : ""}</button></td>`; }).join("")}</tr>`).join("")}</tbody></table><p class="lgd"><span><i class="g1"></i>挑戦した</span><span><i class="g2"></i>合格ライン</span><span><i class="g3"></i>目標</span></p></div><p class="note">数字は最高点です。マスの色は、その年の合格基準点と、自分の目標点（設定で変えられます）で決まります。</p>
      <div class="group">${li("目標点と合格基準点を変える", "", "", 'data-a="exam"')}${li("学校などの模試の点数を入れる", "", G.mock.length + "回", 'data-a="mock"')}</div>
      <p class="note">問題は、公益財団法人 建築技術教育普及センターが公表した「学科の試験」の問題と、お手元の教材によるものです。令和2〜6年・令和8年の正答と、平成29年からの合格基準点は、同センターの公表値です。平成24〜28年の合格基準点は、試験の学校などが載せている値です。自分の学習のためだけに使ってください。</p>`;
  },
  tryAdd() {
    const u = BYID[view.u], o = view.o || {}; return top_("紙で解いた点数", "tryBack") + msgBox() + `<p class="sub" style="margin:-10px 4px 16px">${esc(uName(u))}</p><div class="group pad"><div class="fld"><label for="td">解いた日</label><input type="date" id="td" max="${day()}" value="${esc(o.d || day())}"></div><div class="fld"><label for="tp">点数（${u.n}点満点）</label><input type="number" inputmode="numeric" id="tp" min="0" max="${u.n}" value="${esc(o.p ?? "")}"></div><div class="fld"><label for="tt">かかった時間（分）</label><p class="sub">入れると、勉強時間にも足します。空けておいても構いません。</p><input type="number" inputmode="numeric" id="tt" min="0" max="600" value="${esc(o.m ?? "")}"></div></div><button class="btn main" style="margin-top:20px" data-a="trySave">記録する</button>`;
  }
});

/* 自分の問題帖 */
async function leaveOwn() { if (view.name !== "ownEdit") return true; const b = G.own.find(b => b.id === view.i), n = val("on"), t = val("ot"); return n === (b?.n || "") && t === (b ? b.qs.map(ownText).join("\n\n") : "") || await confirm_("書いた内容を保存せずに戻りますか。\n書いた内容は消えます。", "保存せず戻る"); }
const ownText = q => `問 ${q.q}\n答 ${q.a}${q.e ? `\n解説 ${q.e}` : ""}`;
function ownParse(t) {
  const out = [], bad = []; let c = null, k = "";
  t.replace(/\r/g, "").split("\n").forEach((l, i) => { const m = /^\s*(問題?|答え?|解説)[\s　:：.．、]+(.*)$/.exec(l) || /^\s*(問題?|答え?|解説)()$/.exec(l); if (m) { k = m[1][0] === "問" ? "q" : m[1][0] === "答" ? "a" : "e"; if (k === "q") out.push(c = { q: "", a: "", e: "", l: i + 1 }); if (!c) { bad.push(i + 1); return; } c[k] = m[2]; } else if (c) c[k] += "\n" + l; else if (l.trim()) bad.push(i + 1); });
  for (const q of out) { for (const x of ["q", "a", "e"]) q[x] = q[x].trim(); if (!q.q || !q.a) bad.push(q.l); }
  return { out, bad: [...new Set(bad)].sort((a, b) => a - b) };
}

/* ===== 操作 ===== */
const keepMemo = () => { const m = $("#memo"); if (m && R) { const id = base(R.ids[R.i]), t = m.value.trim(); if (t) G.memo[id] = t.slice(0, 2000); else delete G.memo[id]; saveG(); } };
document.addEventListener("input", e => { if (e.target.id === "memo") keepMemo(); if (e.target.id === "mine" && R) R.mine = e.target.value; });
const bk = () => ({ ...view, msg: "" }), sub_ = async (s, g) => { go("qsub", { s, g }); if (g === "limb" && !window.EX["q_" + CODE[s]]) { try { await load("q_" + CODE[s]); } catch (e) { view.msg = "問題を読み込めませんでした。"; } if (view.name === "qsub" && view.s === s) render(); } };
const val = i => $("#" + i).value, num_ = i => { const v = val(i).trim(); return v === "" ? null : Number(v); };
const save0 = A.saveDeck, delD0 = A.delDeck; A.saveDeck = b => { const f = val("df"), had = new Set(S.decks.map(d => d.id)), i = view.id; save0(b); const d = i ? deckOf(i) : S.decks.find(d => !had.has(d.id)); if (d) { G.df[d.id] = f; saveG(); } else { view.df = f; if ($("#df")) $("#df").value = f; } };
Object.assign(A, {
  utAll: () => { view.ua = 1; render(); },
  own: b => go("own", { i: b.dataset.i }), ownBack: async () => { if (await leaveOwn()) go("own", { i: view.i }); }, ownEdit: b => go("ownEdit", { i: b.dataset.i }),
  ownGo: b => { const k = b.dataset.k, ids = G.own.find(x => x.id === view.i).qs.map(q => q.id).filter(i => k === "all" || (k === "new" ? !G.q[i] : k === "due" ? G.q[i] && G.q[i][1] <= day() : G.q[i] && !G.q[i][4])); open_(k === "all" ? ids : sizeUp(ids), { back: bk() }); },
  ownSave: async () => { const o = { s: val("os"), n: val("on").trim(), t: val("ot") }, i = view.i, r = ownParse(o.t), m = !o.n ? "名前を入れてください。" : r.bad.length ? `${r.bad.slice(0, 5).join("・")}行目を確かめてください。「問」と「答」が1組になっていないようです。` : !r.out.length ? "問題を1つ以上入れてください。" : r.out.length > 1000 ? "1冊に入るのは1000問までです。" : r.out.some(q => q.q.length > 1000 || q.a.length > 1000 || q.e.length > 1000) ? "1つの文は1000字までです。" : ""; if (m) return go("ownEdit", { i, o, msg: m });
    let b = G.own.find(b => b.id === i); const was = b ? b.qs.map((q, j) => ({ ...q, j })) : [], take = f => { const j = was.findIndex(f); return j >= 0 ? was.splice(j, 1)[0].id : null; };
    const same = r.out.map(q => take(w => w.q === q.q)), ids = same.map((x, j) => x || take(w => w.a === r.out[j].a && !oxOf(w.a)) || take(w => alike(w.q, r.out[j].q)) || "own" + uid());
    const lost = was.filter(q => G.q[q.id] || G.memo[q.id]).length; if (lost && !await confirm_(`${lost}問分の記録が消えます。保存しますか。\n問題を消したか、大きく書きかえたためです。`, "保存する")) return;
    const qs = r.out.map((q, j) => ({ id: ids[j], q: q.q, a: q.a, e: q.e })); was.forEach(q => { delete G.q[q.id]; delete G.fl[q.id]; delete G.memo[q.id]; }); if (b) { const f = b.s + "|" + b.n, t = o.s + "|" + o.n; if (f !== t && G.ut[f]) { G.ut[t] = (G.ut[t] || 0) + G.ut[f]; delete G.ut[f]; } b.n = o.n; b.s = o.s; b.qs = qs; } else G.own.push(b = { id: "own" + uid(), s: o.s, n: o.n, qs }); regOwn(); const done = saveG(); go("own", { i: b.id, msg: done ? `${qs.length}問を保存しました。` : "" }); },
  ownDel: async () => { const i = view.i, b = G.own.find(b => b.id === i); if (!await confirm_(`「${b.n}」を消しますか。\n${b.qs.length}問とその記録が消え、元に戻せません。`)) return; b.qs.forEach(q => { delete G.q[q.id]; delete G.fl[q.id]; delete G.memo[q.id]; }); G.own = G.own.filter(x => x.id !== i); regOwn(); saveG(); go("qhome"); },
  topv: () => go("top"), qhome: async () => { if (await leaveOwn()) go("qhome"); }, rec: () => go("rec"), home: () => go("home"), exam: () => go("exam"), ana: () => go("ana"), mock: () => go("mock"), search: () => go("search"), widget: () => go("widget"),
  qsub: b => sub_(b.dataset.s, "smart"), wsub: b => go("wsub", { s: b.dataset.s }), qsubBack: () => sub_(BYID[view.u].s, { mock: "more", new: "more" }[view.g || BYID[view.u].g] || view.g || BYID[view.u].g), qunit: b => go("qunit", { u: b.dataset.u, g: view.g || BYID[b.dataset.u].g }),
  qg: b => { const s = view.s; view.g = b.dataset.v; render(); if (view.g === "limb" && !window.EX["q_" + CODE[s]]) load("q_" + CODE[s]).catch(() => { view.msg = "問題を読み込めませんでした。"; }).then(() => { if (view.name === "qsub") render(); }); },
  qsize: b => { G.set.size = +b.dataset.v; saveG(); render(); }, qmix: () => { G.set.mix = !G.set.mix; saveG(); render(); },
  go: b => { const s = view.s, g = view.g || "smart", k = b.dataset.k, ids = (g === "limb" ? limbs(s) : (g === "more" ? [...units(s, "mock"), ...units(s, "new")] : units(s, g)).flatMap(uq)).filter(i => k === "new" ? !G.q[i] : k === "due" ? G.q[i] && G.q[i][1] <= day() : G.q[i] && !G.q[i][4]); open_(k === "new" && g !== "limb" ? ids.slice(0, G.set.size) : sizeUp(ids), { back: bk() }); },
  uq: b => { const ids = uq(BYID[view.u]), k = b.dataset.k; open_(ids.filter(i => k === "all" || (k === "new" ? !G.q[i] : G.q[i] && !G.q[i][4])), { back: bk() }); }, one: b => open_([b.dataset.i], { back: bk() }), exam_: () => startEx(BYID[view.u], view.min),
  wgo: b => { const k = b.dataset.k, min = WORK.q.reduce((a, q) => a < q.add ? a : q.add, "9"), ids = WORK.q.filter(q => q.s === view.s && (k === "unit" ? q.u === b.dataset.u : k === "fresh" ? q.add >= day(-14) && q.add > min : k === "new" ? !G.q[q.id] : k === "due" ? G.q[q.id] && G.q[q.id][1] <= day() : G.q[q.id] && !G.q[q.id][4])).map(q => q.id); open_(k === "unit" ? shuffle(ids) : sizeUp(ids), { back: bk() }); },
  dueQ: () => open_(sizeUp(dueQ()), { back: bk() }), wrong: () => open_(sizeUp(Object.keys(G.q).filter(k => !G.q[k][4] && exists(k))), { back: bk() }), flagged: () => open_(Object.keys(G.fl).filter(exists), { back: bk() }),
  todayNew: () => { const pool = allNew(), n = Math.min(Math.max(1, quota() - newToday()), 50), by = SUBJ.map(s => pool.filter(i => subjOf(i) === s)), out = []; for (let i = 0; out.length < n && by.some(l => l.length); i++) { const l = by[i % 5]; if (l.length) out.push(l.shift()); } open_(out, { back: bk() }); },
  dueC: () => { const c = dueC(); if (c.length) open_(shuffle(c).slice(0, 20), { back: bk(), v: "lc" }); else start({ id: null, kind: "due", type: "quiz" }); },
  often: () => open_(Object.entries(G.q).filter(([k, r]) => r[2] - r[3] >= 2 && exists(k)).sort((a, b) => (b[1][2] - b[1][3]) - (a[1][2] - a[1][3])).slice(0, 50).map(x => x[0]), { back: bk() }),
  weakGo: b => { const k = b.dataset.k; if (k.startsWith("w|")) { const [, s, u] = k.split("|"); open_(shuffle(Object.values(POOL).filter(q => q.k && q.s === s && q.u === u && (q.w_ || q.own)).map(q => q.id)), { back: bk() }); } else go("qunit", { u: k }); },
  csub: async b => { const s = b.dataset.s; go("csub", { s }); if (s === "条文" && !window.EX.lawtext) { try { await load("lawtext"); } catch (e) { view.msg = "条文を読み込めませんでした。"; } if (view.name === "csub") render(); } },
  cgo: b => { const gs = cgroups(view.s), k = b.dataset.k, all = k === "unit" ? gs[+b.dataset.i].ids : gs.flatMap(g => g.ids); open_(k === "unit" ? all : all.filter(i => k === "new" ? !G.c[i] : G.c[i]?.[0] <= 2).slice(0, G.set.size), { back: bk(), v: "lc" }); },
  quit: () => { keepMemo(); quit(); }, pickA: b => pickA(b.dataset.v), giveUp: () => pickA("-"), nextQ: () => { if (R.done) { keepMemo(); R.mine = ""; next_(); } }, unsure: () => { keepMemo(); unsure(); }, see: () => { if (!settled_()) return; R.saw = true; render(); if (view.name === "lc") scrollTo(0, 0); }, selfA: b => { keepMemo(); R.mine = ""; selfA(b.dataset.v === "1"); }, knowC: b => knowC(b.dataset.v === "1"),
  flag: () => { keepMemo(); const id = base(R.ids[R.i]); if (G.fl[id]) delete G.fl[id]; else G.fl[id] = 1; saveG(); render(); }, law: b => showLaw(b.dataset.r.split(",").map((x, i) => i === 1 || (i === 3 && x !== "0") ? x : +x)),
  again: () => { const ids = R.res.filter(r => !r.ok).map(r => r.id), v = R.v === "lc" ? "lc" : "qz", b = R.back; open_(shuffle(ids), { back: b, v }); }, review: b => { const o = R; R = { ids: [b.dataset.i], i: 0, res: [], back: o.back }; const i = b.dataset.i, old = o.res.find(r => r.id === i); Object.assign(R, { t: Date.now(), done: true, ok: old.ok, pick: o.ans ? o.ans[o.ids.indexOf(i)] : null, sure: true, saw: item(i).k === "tx", look: 1, hold: o }); view = { name: "qz" }; render("next"); },
  exA: b => act(() => { const v = +b.dataset.v; R.ans[R.i] = R.ans[R.i] === v ? 0 : v; keepEx(); render(); }), exMark: () => act(() => { R.mk[R.i] = R.mk[R.i] ? 0 : 1; keepEx(); render(); }),
  exMove: b => act(() => { R.i += +b.dataset.v; keepEx(); render("next"); $("#app h1").focus({ preventScroll: true }); }), exGo: b => act(() => { R.i = +b.dataset.v; keepEx(); render("next"); $("#app h1").focus({ preventScroll: true }); }),
  exPause: () => pauseEx(), exGoOn: () => { if (gone()) return; if (R.el >= R.lim && !R.ov) { R.ps = "up"; R.a0 ??= R.ans.slice(); return render("same"); } R.ps = 0; R.at = nextAt(); R.tk = Date.now(); R.dy = day(); keepEx(); awake(true); render("same"); }, exOver: () => { if (gone()) return; R.a0 ??= R.ans.slice(); R.ov = 1; R.ps = 0; R.at = nextAt(); R.tk = Date.now(); R.dy = day(); awake(true); keepEx(); render("same"); }, exFin: () => finish(), exResume: () => resumeEx(),
  exLeave: () => { if (!R.ps) pauseEx(); if (!R) return; const b = R.back; R = null; go(b.name, b); },
  exDrop: async () => { if (view.name === "ex" && R && gone(true)) return; const k0 = G.exd?.t0; if (!await confirm_("この回をやめて消しますか。\n解答は残りません。解いた時間は、勉強時間に残ります。", "消す")) return; if (view.name === "ex" && R) { if (gone()) return; } else if (G.exd?.t0 !== k0) return render(); const b = view.name === "ex" && R?.back; dropEx(); awake(false); saveG(); if (b) { R = null; go(b.name, b); } else render(); },
  exEnd: async () => { if (!R || gone(true)) return; const n = R.ans.filter(x => !x).length, me = R; if (await confirm_(`採点しますか。\n${n ? `まだ答えていない問題が${n}問あります。採点すると0点として数え、「今の位置」の計算にも入ります。` : "すべて解答ずみです。"}`, "採点する", false) && R === me && view.name === "ex") finish(); },
  kako: () => { R = null; go("kako"); }, kakoS: b => { const jump = !b.closest("#chart"); view.s = b.dataset.v; view.pt = null; render(); if (jump) $("#sui")?.scrollIntoView({ block: "start", behavior: "smooth" }); }, pt: b => { view.pt = +b.dataset.v; render(); },
  minStep: b => { const u = BYID[view.u]; view.min = Math.min(300, Math.max(5, (view.min || u.min || MINS[u.s]) + +b.dataset.v)); render(); },
  tryAdd: () => go("tryAdd", { u: view.u, g: view.g }), tryBack: () => go("qunit", { u: view.u, g: view.g }),
  trySave: () => { const u = BYID[view.u], g = view.g, o = { d: val("td"), p: val("tp"), m: val("tt") }, p = num_("tp"), m = num_("tt") ?? 0, e = !isD(o.d) || o.d > day() ? "今日までの日付を入れてください。" : p === null || !int(p, 0, u.n) ? `点数は、0〜${u.n}の整数で入れてください。` : !int(m, 0, 600) ? "時間は、0〜600分の整数で入れてください。" : ""; if (e) return go("tryAdd", { u: u.id, g, o, msg: e }); G.tries.push({ id: uid(), u: u.id, d: o.d, t: Date.now(), n: u.n, sc: p, s2: p, sec: m * 60, lim: 0, pz: 0, ans: "", qt: [] }); if (m) { addLog(o.d, u.s, "過去問・模試", m * 60); G.ut[u.id] = (G.ut[u.id] || 0) + m * 60; } go("qunit", { u: u.id, g, msg: saveG() ? `${p}点を記録しました。` : "" }); },
  tryDel: async b => { const i = b.dataset.i, t = G.tries.find(t => t.id === i), paper = t && !t.lim; if (!t || !await confirm_(`この回の点数を消しますか。\n元に戻せません。${paper ? (t.sec ? "いっしょに入れた勉強時間も引きます。" : "") : "勉強時間と、問題ごとの覚え具合は残ります。"}`, "消す")) return; if (paper && t.sec) { const s = BYID[t.u].s, r = G.log[t.d]?.[s + "|過去問・模試"]; if (r) r[0] = Math.max(0, r[0] - t.sec); G.ut[t.u] = Math.max(0, (G.ut[t.u] || 0) - t.sec); } G.tries = G.tries.filter(t => t.id !== i); saveG(); render(); },
  tmStart: () => { G.tm = { s: val("ts"), k: val("tk"), t: Date.now() }; saveG(); render(); }, tmDrop: async () => { if (await confirm_("はかった時間を取り消しますか。\nその間に解いた問題の時間は残ります。", "取り消す") && G.tm) { const p = G.tm.p || {}; G.tm = null; for (const [i, n] of Object.entries(p)) { const [d, s, k] = i.split("|"); addLog(d, s, k, n); } saveG(); render(); } },
  tmStop: async () => { const t = G.tm, now = Date.now(), sec = Math.round((now - t.t) / 1000); if (sec > 4 * 3600 && !await confirm_(`${secs(sec)}になっています。このまま記録しますか。\n止め忘れなら「時間を直す」を押すと、正しい時間を入れられます。`, "記録する", false, "時間を直す")) { if (view.name === "top" && G.tm) go("add", { tm: 1, o: { d: dOf(t.t), s: t.s, k: t.k, h: 1, m: 0 } }); return; } if (!G.tm) return; G.tm = null; logSpan(t.t, now, t.s, t.k); view.msg = !saveG() ? "" : `${t.s}を${secs(sec)}記録しました。`; render(); },
  add: () => go("add"), addSave: () => { const o = { d: val("ad"), s: val("as"), k: val("ak"), h: val("ah"), m: val("am") }, h = Number(o.h || 0), m = Number(o.m || 0); if (!isD(o.d) || o.d > day()) return go("add", { tm: view.tm, o, msg: "今日までの日付を入れてください。" }); if (!int(h, 0, 23) || !int(m, 0, 59) || !(h + m)) return go("add", { tm: view.tm, o, msg: "時間を入れてください（1日23時間59分まで）。" }); if (view.tm && G.tm) { const p = G.tm.p || {}; G.tm = null; for (const [i, n] of Object.entries(p)) { const [d, s, k] = i.split("|"); if (d !== o.d) addLog(d, s, k, n); } } addLog(o.d, o.s, o.k, h * 3600 + m * 60); const done = saveG(); go("rec", { m: o.d.slice(0, 7), d: o.d, msg: done ? `${o.s}を${secs(h * 3600 + m * 60)}足しました。` : "" }); },
  mon: b => { const [y, m] = (view.m || day().slice(0, 7)).split("-").map(Number), d = new Date(y, m - 1 + +b.dataset.v, 1); view.m = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; view.d = null; render(); }, pickD: b => { view.d = view.d === b.dataset.d ? null : b.dataset.d; view.msg = ""; render(); }, pickW: b => { const e = new Date(b.dataset.d + "T00:00"); e.setDate(e.getDate() + 6); view.m = (dOf(e) > day() ? day() : dOf(e)).slice(0, 7); view.d = null; render(); },
  delLog: async b => { const { d, k } = b.dataset; if (!await confirm_(`${k.replace("|", "・")}の記録を消しますか。\n${jd(d)}の時間と問題数が減ります。問題ごとの覚え具合は残ります。`)) return; if (G.log[d]) { delete G.log[d][k]; if (!Object.keys(G.log[d]).length) delete G.log[d]; } saveG(); render(); },
  tent: () => { const k = ["en", "ed", "eg", "p0", "p1", "p2", "p3", "p4", "p5", "g0", "g1", "g2", "g3", "g4"].map(i => [i, val(i)]); G.ex.tent = !G.ex.tent; saveG(); render(); k.forEach(([i, v]) => $("#" + i).value = v); },
  examSave: () => { const e = { ...G.ex, name: val("en").trim(), date: val("ed"), goal: num_("eg") ?? 0, pass: [0, 1, 2, 3, 4, 5].map(i => num_("p" + i)), aim: [0, 1, 2, 3, 4].map(i => num_("g" + i)) }; const m = !e.name ? "試験の名前を入れてください。" : !isD(e.date) ? "試験日を入れてください。" : !int(e.goal, 0, 9999) ? "目標時間は0〜9999の整数で入れてください。" : !e.pass.every((n, i) => int(n, 0, [...FULLS, 125][i])) ? "合格基準点は、満点までの整数で入れてください。" : !e.aim.every((n, i) => int(n, 0, FULLS[i])) ? "目標点は、満点までの整数で入れてください。" : ""; if (m) { const k = ["en", "ed", "eg", "p0", "p1", "p2", "p3", "p4", "p5", "g0", "g1", "g2", "g3", "g4"].map(i => [i, val(i)]); view.msg = m; render(); k.forEach(([i, v]) => $("#" + i).value = v); return scrollTo(0, 0); } if (e.date !== G.ex.date) e.tent = G.ex.tent; G.ex = e; go("top", { msg: saveG() ? "試験の設定を保存しました。" : "" }); },
  mockAdd: b => go("mockAdd", { i: b.dataset.i }), mockSave: () => { const o = { d: val("md"), n: val("mn").trim(), sc: [0, 1, 2, 3, 4].map(i => num_("m" + i)), memo: val("mm").trim() }, i = view.i, m = !o.n ? "名前を入れてください。" : !isD(o.d) || o.d > day() ? "今日までの日付を入れてください。" : o.sc.every(x => x === null) ? "点数を1科目以上入れてください。" : !o.sc.every((n, j) => n === null || int(n, 0, FULLS[j])) ? "点数は、満点までの整数で入れてください。" : ""; if (m) return go("mockAdd", { i, o, msg: m }); const x = G.mock.find(x => x.id === i); if (x) Object.assign(x, o); else G.mock.push({ id: uid(), ...o }); go("mock", { msg: saveG() ? "保存しました。" : "" }); },
  mockDel: async () => { const i = view.i; if (!await confirm_("この結果を消しますか。\n元に戻せません。")) return; G.mock = G.mock.filter(m => m.id !== i); saveG(); go("mock"); },
  find: async () => { const k = val("sk").trim(); if (!k) return; view.k = k; view.msg = "探しています。"; view.hit = []; render(); try { await Promise.all(SUBJ.map(s => load("q_" + CODE[s]))); view.msg = ""; } catch (e) { view.msg = "一部の問題を読み込めませんでした。"; } if (view.name !== "search") return; const w = k.normalize("NFKC").toLowerCase().split(/\s+/), hit = []; for (const q of [...G.own.flatMap(b => b.qs.map(q => POOL[q.id])), ...WORK.q.map(q => POOL[q.id]), ...SUBJ.flatMap(s => window.EX["q_" + CODE[s]] || [])]) { const h = [q.q, ...(q.o || []), q.e, q.t || ""].join(" ").replace(/<[^>]+>/g, "").normalize("NFKC").toLowerCase(); if (w.every(x => h.includes(x))) { hit.push({ id: q.id, s: q.f ? `${uName(BYID[q.f])} 問${q.n}` : `${q.s}・${q.u}`, t: strip(q.q).slice(0, 70) }); if (hit.length >= 100) break; } } view.hit = hit; render(); },
  hit: b => open_([b.dataset.i], { back: bk() }),
  wSend: async () => { const t = JSON.stringify({ app: "benkyo-widget", name: G.ex.name, date: G.ex.date, tent: G.ex.tent, total: total(isExamField).s, today: dayTotal(day()).s, day: day(), streak: streakG(), due: dueQ().length + dueW() }); const ok = await copy(t); view.msg = ok ? "数字をコピーしました。Scriptableが開いたら、そのまま取り込まれます。" : "コピーできませんでした。"; render(); if (ok && /iPhone|iPad/.test(navigator.userAgent)) location.href = "scriptable:///run/" + encodeURIComponent("勉強ウィジェット"); },
  wCode: async () => { view.msg = await copy((window.WIDGET_CODE || "").replace("/*試験*/null", JSON.stringify({ name: G.ex.name, date: G.ex.date, tent: G.ex.tent }))) ? "コードをコピーしました。" : "コピーできませんでした。"; render(); },
  sheetX: () => $("#sheet").close()
});
async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const x = document.createElement("textarea"); x.value = t; document.body.append(x); x.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (_) {} x.remove(); return ok; } }
document.body.insertAdjacentHTML("beforeend", `<dialog id="sheet" aria-labelledby="sht"><div class="hd"><b id="sht"></b><button class="gb" aria-label="閉じる">${CLOSE}</button></div><div class="in2"></div></dialog>`);
$("#sheet").onclick = e => { if (e.target.id === "sheet" || e.target.closest(".hd button")) $("#sheet").close(); };
document.addEventListener("keydown", e => {
  if ($("#dlg").open || $("#sheet").open || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { if (e.key === "Enter" && e.target.id === "sk" && !e.isComposing) A.find(); return; }
  if (view.name === "ex" && !R.ps) { const k = e.key, n = item(R.ids[R.i]); if (/^[1-5]$/.test(k) && +k <= (n.o?.length || n.no || 4)) A.exA({ dataset: { v: k } }); else if (k === "ArrowLeft" && R.i) A.exMove({ dataset: { v: -1 } }); else if (k === "ArrowRight" && R.i < R.ids.length - 1) A.exMove({ dataset: { v: 1 } }); }
  else if (view.name === "qz" && !R.done) { const q = item(R.ids[R.i]), k = e.key.toLowerCase(); if (q.k === "ox" && (k === "o" || k === "1")) pickA("o"); else if (q.k === "ox" && (k === "x" || k === "2")) pickA("x"); else if (q.k === "ch" && /^[1-5]$/.test(k) && +k <= (q.o?.length || q.no)) pickA(k); }
  else if (view.name === "qz" && R.done && e.key === "Enter" && e.target.tagName !== "BUTTON") A.nextQ();
  else if (view.name === "lc") { if (!R.saw && (e.key === " " || e.key === "Enter") && e.target.tagName !== "BUTTON") { e.preventDefault(); A.see(); } else if (R.saw && e.key === "ArrowLeft") knowC(false); else if (R.saw && e.key === "ArrowRight") knowC(true); }
});
// 画面を離れている間は、問題の時間に入れない
let today_ = day(); setInterval(() => { if (day() !== today_) { today_ = day(); if (["top", "rec", "home", "qhome"].includes(view.name)) render(); } }, 20000);
let hidAt = 0; document.addEventListener("visibilitychange", () => { if (document.hidden) { hidAt = Date.now(); if (view.name === "ex" && R && !R.ps) pauseEx("画面を離れたので、時計を止めました。"); } else if (hidAt && R && ["qz", "lc"].includes(view.name)) { R.t += Date.now() - hidAt; hidAt = 0; } });
view = { name: "top" }; render();
load("lawref").catch(() => {});
addEventListener("pagehide", () => { if (view.name === "ex" && R && !R.ps) pauseEx("画面を閉じたので、時計を止めました。"); });
