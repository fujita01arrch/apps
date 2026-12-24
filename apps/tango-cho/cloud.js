// 公開版だけの部品: ログイン、教材の読み出し（Firestore）、端末どうしの記録の同期
const CLOUD = (() => {
  const gate = document.getElementById("gate"), say = (t, b, f) => { gate.hidden = false; gate.querySelector("p").textContent = t; const x = gate.querySelector("button"); x.hidden = !b; x.disabled = false; x.textContent = b || ""; x.onclick = async () => { x.disabled = true; try { await f(); } catch (e) { say("うまくいきませんでした。通信を確かめて、もう一度お試しください。（" + (e.code || e.message) + "）", b, f); } }; };
  const gz = async t => new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
  const un = async b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  let B, meta = null, imgs = {};
  const parse = s => { try { return JSON.parse(s); } catch (e) { return null; } };

  /* ----- 教材 ----- */
  // 版（h）が同じなら端末の控えを使い、違うときだけ取りに行く
  async function text(name) { const h = meta.files[name], p = "files/" + name; let x = await B.cached(p); if (!x || x.h !== h) x = await B.get(p); if (!x) throw new Error("no " + name); return un(x.gz); }
  async function url(name) { const t = (await text(name)).replaceAll('src=\\"data/exam/img/', 'data-x=\\"'); return URL.createObjectURL(new Blob([t], { type: "text/javascript" })); }
  const tag = src => new Promise((ok, ng) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => ng(new Error(src)); document.body.append(s); });
  const img = n => imgs[n] ??= (async () => { const p = "imgs/" + n.replace(".webp", ""), x = await B.cached(p) || await B.get(p); return URL.createObjectURL(new Blob([x.b], { type: "image/webp" })); })().catch(e => { delete imgs[n]; throw e; });
  const fill = r => r.querySelectorAll?.("img[data-x]").forEach(i => { const n = i.dataset.x; delete i.dataset.x; i.loading = "eager"; img(n).then(u => i.src = u, () => i.alt = "図を読み込めませんでした（通信を確かめてください）"); });
  new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && fill(n)))).observe(document.body, { childList: true, subtree: true });

  // PCで作った教材のファイル（教材.json）を入れる。変わったものだけ送る
  async function putAll(file, note) {
    const x = parse(await file.text()); if (x?.app !== "tango-cho-kyozai") throw new Error("教材のファイルではありません");
    const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), m = meta || { files: {}, imgs: [] }, have = new Set(m.imgs), nf = Object.entries(x.files).filter(([k, v]) => m.files[k] !== v.h), ni = Object.entries(x.imgs || {}).filter(([k]) => !have.has(k));
    const jobs = [...ni.map(([k, v]) => ["imgs/" + k.replace(".webp", ""), { b: b64(v) }, k]), ...nf.map(([k, v]) => ["files/" + k, { gz: b64(v.gz), h: v.h }, null, k, v.h])];
    const now = { files: { ...m.files }, imgs: [...m.imgs] }; let part = [], size = 0, done = 0;
    const flush = async () => { if (!part.length) return; await B.setAll(part.map(j => [j[0], j[1]])); part.forEach(j => { if (j[2]) now.imgs.push(j[2]); else now.files[j[3]] = j[4]; }); done += part.length; await B.setAll([["files/meta", { ...now, at: new Date().toISOString() }]]); note(`教材を入れています（${done} / ${jobs.length}）。画面を閉じないでください。`); part = []; size = 0; };
    for (const j of jobs) { const n = (j[1].b || j[1].gz).length; if (part.length >= 60 || size + n > 4e6) await flush(); part.push(j); size += n; }
    await flush(); return jobs.length;
  }
  const pick = () => new Promise(ok => { const i = document.createElement("input"); i.type = "file"; i.accept = ".json"; i.id = "kyozai"; i.style.cssText = "position:fixed;left:0;top:0;opacity:.01;z-index:99"; i.onchange = () => { i.remove(); ok(i.files[0]); }; document.getElementById("kyozai")?.remove(); document.body.append(i); i.click(); });
  const put = async () => { const f = await pick(); if (!f) return; say("教材を入れています。画面を閉じないでください。"); const n = await putAll(f, t => say(t)); say(n ? `${n}件を入れました。` : "新しい教材はありませんでした。", "はじめる", () => location.reload()); };

  /* ----- 記録の同期 ----- */
  // 前にそろえた時点（base）と比べ、両方の端末の変化を足し合わせる
  const isO = x => x && typeof x === "object" && !Array.isArray(x), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), ids = a => Array.isArray(a) && a.every(x => isO(x) && typeof x.id === "string");
  function merge(b, m, t, path = "") {
    if (/^\/[GS]\/[a-z]+$/i.test(path) && (m === undefined || t === undefined)) return m ?? t;   // 古い版の画面が知らない項目は、消さずに残す
    if (eq(m, b) || eq(m, t)) return t; if (eq(t, b)) return m;
    if (path === "/G/exd") return !m || !t ? m ?? t : m.t0 === t.t0 ? ((m.at || 0) === (t.at || 0) ? (m.el >= t.el ? m : t) : (m.at || 0) > (t.at || 0) ? m : t) : m.t0 > t.t0 ? m : t;   // 途中の過去問は混ぜず、最後に操作した方を1つ選ぶ
    if (path === "/G/cb/b") return Math.max(m || 0, t || 0);                                  // 連続正解の最高は、大きい方
    if (isO(m) && isO(t)) { const o = {}, B_ = isO(b) ? b : {}; for (const k of new Set([...Object.keys(t), ...Object.keys(m)])) { const v = merge(B_[k], m[k], t[k], path + "/" + k); if (v !== undefined) o[k] = v; } return o; }
    if (m === undefined || t === undefined) return m ?? t;                                     // 片方で消し、片方で変えたら、残す
    if (/^\/G\/log\//.test(path) && Array.isArray(m)) return m.map((n, i) => Math.max(0, n + t[i] - (b?.[i] || 0)));
    if (path.startsWith("/G/pk/")) return Math.max(+m || 0, +t || 0);
    if (path === "/G/lf") return (m?.[1] || 0) >= (t?.[1] || 0) ? m : t;
    if (/^\/G\/ut\/|^\/S\/log\//.test(path)) return Math.max(0, m + t - (b || 0));
    if (/^\/G\/[qc]\//.test(path) && Array.isArray(m)) { const last = path[3] === "q" ? 5 : m.length - 1; return (m[last] || "") + "" >= (t[last] || "") + "" ? m : t; }
    if (ids(m) && ids(t)) { const f = l => Object.fromEntries((ids(l) ? l : []).map(x => [x.id, x])), o = merge(f(b), f(m), f(t), path); return Object.values(o); }
    return m;
  }
  // 古い版の画面が送った記録には、新しい項目（過去問の点数・目標点）が無い。無い項目は「変えていない」とみなす
  function join(b, m, t) {
    const c = x => JSON.parse(JSON.stringify(x)), d = cleanG(null), B_ = c(b), T_ = c(t); if (B_.G) { B_.G.tries ??= []; (B_.G.ex ??= {}).aim ??= d.ex.aim; } if (T_.G) { if (!T_.G.tries) T_.G.exd = B_.G?.exd ?? null; T_.G.tries ??= B_.G?.tries || []; (T_.G.ex ??= {}).aim ??= B_.G?.ex?.aim || d.ex.aim; }
    // 古い版の画面は、今回足した項目を送ってこない。前にそろえた値で補う（補わないと初期値で上書きされる）
    if (B_.G && T_.G) { for (const k of ["nb", "nr", "fb", "ie", "ieR", "pk", "rp", "lf", "cb", "last", "tkS"]) { B_.G[k] ??= c(d[k]); T_.G[k] ??= c(B_.G[k]); } for (const k of ["goal", "name", "anext", "cdir"]) { (B_.G.set ??= {})[k] ??= d.set[k]; (T_.G.set ??= {})[k] ??= B_.G.set[k]; } }
    const o = merge(B_, c(m), T_), g = o.G; if (g?.exd && g.tries?.some(x => x.k === g.exd.t0)) g.exd = null;                       // 採点ずみの回は、途中に戻さない
    // いえまるの段階は、下がらない。最後に「記録を消す」をしたあとの分だけを比べ、キーごとに大きい方を取る
    if (g) { const l = [B_.G, m.G, T_.G].filter(Boolean), z = Math.max(...l.map(x => +x.ieR || 0)), e = {}; for (const x of l) if ((+x.ieR || 0) === z) for (const k in x.ie || {}) e[k] = Math.max(e[k] || 0, +x.ie[k] || 0); g.ieR = z; g.ie = e; g.lf = l.filter(x => (+x.ieR || 0) === z).map(x => x.lf).filter(Array.isArray).sort((a, b) => b[1] - a[1])[0] || ["", 0]; }
    // 読んだニュースは、減らさない（片方の古い控えが「消した」と受け取られて、未読に戻るのを防ぐ）。解いた記録も、記録を消していないかぎり残す（自分で作った問題は消せる）
    if (g) { const l = [B_.G, m.G, T_.G].filter(Boolean); if (l.every(x => (+x.ieR || 0) === (+g.ieR || 0))) { g.nr = Object.assign({}, ...l.map(x => x.nr || {})); for (const f of ["q", "c", "pk"]) for (const x of [B_.G, m.G, T_.G]) for (const k in x?.[f] || {}) if (!k.startsWith("own") && (f !== "pk" || g.q?.[k] || g.c?.[k])) (g[f] ??= {})[k] ??= x[f][k]; } }
    if (g?.tries) { const seen = new Set(); g.tries = g.tries.filter(x => !x.k || !seen.has(x.k) && seen.add(x.k)); } return o;     // 同じ回を2台で採点したら、1回にする
  }
  const BASE = "tango-cho-base"; let base = { v: 0, d: null }, timer = null, busy = false, live = false, state = "", dirty = false;
  const mine = () => JSON.parse(JSON.stringify({ S, G: { ...G, tm: null } })),   // 必ず写しを渡す（同じ実体だと、前回との差が分からず記録が消える）
     blank = () => ({ S: clean(null), G: cleanG(null) });
  const setBase = (v, d) => { base = { v, d }; try { localStorage.setItem(BASE, JSON.stringify(base)); } catch (e) {} };
  const mark = t => { state = t; const e = document.getElementById("sync"); if (e) e.textContent = t; };
  function take(d) { const tm = G.tm; S = clean(d.S); G = cleanG(d.G); G.tm = tm; regOwn(); live = false; save(); saveG(); live = true; if (!LIVE.includes(view.name)) render(); }
  async function sync() {
    if (busy) { dirty = true; return; } busy = true; dirty = false; clearTimeout(timer); timer = null; mark("同期しています");
    try {
      const me = mine(), gzd = {}; let got = null, put_ = null;
      const cur = await B.get("rec/main"), their = cur ? parse(await un(cur.gz)) : null, joined = their ? join(base.d || blank(), me, their) : me;
      if (cur && eq(joined, their)) { if (!eq(me, their)) got = joined; setBase(cur.v, their); }
      else { const z = await gz(JSON.stringify(joined)), v = (cur?.v || 0) + 1; const r = await B.update("rec/main", x => (x?.v || 0) === (cur?.v || 0) ? { v, gz: z, at: new Date().toISOString() } : null); if (!r) { dirty = true; } else { setBase(v, joined); if (!eq(joined, me)) got = joined; } }
      if (got) { const now = mine(); take(eq(now, me) ? got : join(me, now, got)); if (!eq(now, me)) dirty = true; }
      const t = new Date(); mark(`同期ずみ（${t.getHours()}:${String(t.getMinutes()).padStart(2, "0")}）`);
    } catch (e) { mark("まだ同期できていません。つながったときに送ります。"); timer = setTimeout(sync, 60000); }
    busy = false; if (dirty) timer = setTimeout(sync, 1500);
  }
  const later = () => { if (!live) return; if (view.name === "ex" && !document.hidden && typeof R !== "undefined" && R && !R.ps && !R.done) { timer ??= setTimeout(sync, 60000); return; }   // 計っている間は1分に1回
    clearTimeout(timer); timer = setTimeout(sync, 4000); };

  /* ----- 新しい版への入れかえ ----- */
  // 開いたままの画面が古い版で残らないように、画面に戻ったとき・5分ごとに版を確かめる。違えば、ホームにいるときだけ記録を送ってから読み込み直す（問題を解いている間はしない）
  const newer = (now, kyo, ver, at) => !!(ver && now && ver !== now || at && kyo && at !== kyo), tagOf = (ver, at) => (ver || "") + "|" + (at || "");
  let nextV = null, lastC = 0;
  async function check() {
    if (document.hidden || nextV || Date.now() - lastC < 20000) return; lastC = Date.now();
    try { const t = await (await fetch("sw.js", { cache: "no-store" })).text(), ver = t.match(/const C = "tango-cho-(\w+)"/)?.[1], m = await B.get("files/meta"); if (newer(window.VER, meta.at, ver, m?.at) && sessionStorage.getItem("tango-up") !== tagOf(ver, m?.at)) nextV = tagOf(ver, m?.at); } catch (e) {}
    swap();
  }
  async function swap() { if (!nextV || document.hidden || view.name !== "top" || document.querySelector("dialog[open]") || busy) return; const v = nextV; await sync(); if (!/^同期ずみ/.test(state) || view.name !== "top") return; sessionStorage.setItem("tango-up", v); sessionStorage.setItem("tango-upd", "1"); location.reload(); }

  /* ----- 始まり ----- */
  async function boot() {
    if (/\.(web\.app|github\.io)$/.test(location.hostname)) return location.replace("https://tango-cho-fujita.firebaseapp.com/");   // ログインが動く場所へ
    say("読み込んでいます。"); B = await import("./backend.js");
    const { user, err } = await B.start();
    if (!user) return say(err ? "ログインできませんでした。もう一度お試しください。（" + err.code + "）" : "許可されたGoogleアカウントでログインすると使えます。", "Googleでログイン", B.login);
    // だれが使えるかは、サーバーの決まり（firestore.rules）が判断する
    try { meta = await B.get("files/meta"); } catch (e) { if (e.code !== "permission-denied") throw e; return say("このアカウントでは使えません。", "別のアカウントでログイン", async () => { await B.logout(); location.reload(); }); } if (!meta?.files?.index) return say("教材がまだ入っていません。PCで作った「教材.json」を選んでください。", "教材を入れる", put);
    base = parse(localStorage.getItem(BASE)) || base;
    await tag(await url("index")); await tag(await url("work")); if (meta.files.news) await tag(await url("news")); if (!IE.HOUSE) await tag("ie-site.js"); if (!window.TERMS) await tag("terms.js");   // ブラウザに残った古いページから開いても、家の絵を読む
    await tag("study.js"); await tag("plus.js");
    const s0 = save, g0 = saveG; window.save = () => { const r = s0(); later(); return r; }; window.saveG = () => { const r = g0(); later(); return r; };
    const st = V.settings; V.settings = () => st().replace(/(<h2>[^<]*<\/h2>)?(?=<div class="group">)/, `<h2>この端末とほかの端末</h2><div class="group"><button class="li" data-a="syncNow"><span class="t">記録を同期する<span class="sub" id="sync">${state}</span></span></button><button class="li" data-a="kyozai"><span class="t">教材を入れかえる<span class="sub">アプリの版 ${window.VERD || ""}。PCで作った「教材.json」を選びます</span></span></button><button class="li" data-a="logout"><span class="t">ログアウトする<span class="sub">この端末から教材と記録を消します</span></span></button></div>$&`);
    A.syncNow = sync; A.kyozai = () => put().catch(e => say("入れられませんでした。（" + (e.code || e.message) + "）", "もどる", () => location.reload()));
    A.logout = async () => { await sync(); if (!await confirm_(`ログアウトしますか。\nこの端末の教材と記録を消します。${/^同期ずみ/.test(state) ? "記録はサーバーに残ります。" : "まだ送れていない記録は消えます。"}`, "ログアウト")) return; live = false; [KEY, KEY2, BASE].forEach(k => localStorage.removeItem(k)); await B.logout(); location.reload(); };
    gate.hidden = true; live = true; await sync();
    B.watch("rec/main", x => { if (x && x.v > base.v && !busy) sync(); });
    if (sessionStorage.getItem("tango-upd")) { sessionStorage.removeItem("tango-upd"); toast("アプリを新しくしました"); }
    document.addEventListener("visibilitychange", check); addEventListener("pageshow", check); setInterval(check, 300000); setInterval(swap, 2000);
    addEventListener("online", sync); document.addEventListener("visibilitychange", () => { if (document.hidden && timer) sync(); });
  }
  boot().catch(e => say("読み込めませんでした。通信を確かめてください。（" + (e.code || e.message) + "）", "もう一度", () => location.reload()));
  return { url, merge, join, newer };
})();
