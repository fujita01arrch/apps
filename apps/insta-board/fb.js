// Firebase（携帯版）のデータの読み書き（2026-12-14）
// - 携帯・GitHub Pages では、これがデータの置き場（Firestore）になる
// - パソコンの手元のアプリ（127.0.0.1）では、「携帯版から取り込む／携帯版へ送る」に使う
// データの形: board/main（設定・やること・記録）、posts/{id}、memos/{id}、images/{パス}（画像を文字にしたもの）、videos/{id} と videos/{id}/c/{n}（動画を小分けにしたもの）
// 見られるのは、Firestore のルールで許したGoogleアカウントだけ（firestore.rules）
import { FIREBASE_CONFIG } from './firebase-config.js';

const V = '10.12.2';
const LOCAL = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
const ready = !!(FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey);

if (!ready) {
  if (!LOCAL) document.body.innerHTML = '<div style="padding:40px;font-family:sans-serif">携帯版の設定（firebase-config.js）がまだです。</div>';
} else {
  const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
  const A = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`);
  const F = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
  const app = initializeApp(FIREBASE_CONFIG);
  const auth = A.getAuth(app);
  const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });

  const cache = {};        // 画像のパス → data URL
  const last = { main: '', posts: {}, memos: {} };   // 最後に読んだ・送った中身（変わった所だけ送るため）
  const imgId = p => p.replace(/[\/#?\[\]]/g, '__');
  const isVideo = p => /^video:/.test(p || '');

  async function loadImages() {
    const s = await F.getDocs(F.collection(db, 'images'));
    s.forEach(d => { const x = d.data(); if (x.path && x.data) cache[x.path] = x.data; });
  }
  function assemble(main, posts, memos) {
    const b = Object.assign({ version: 1, settings: {}, tasks: [], mita: [], log: [] }, main || {});
    b.posts = posts.sort((a, c) => (a.order || 0) - (c.order || 0) || String(a.id).localeCompare(String(c.id)));
    b.memos = memos.sort((a, c) => String(a.at).localeCompare(String(c.at)));
    return b;
  }
  const mainOf = b => { const m = Object.assign({}, b); delete m.posts; delete m.memos; return m; };
  async function readAll() {
    const [m, ps, ms] = await Promise.all([F.getDoc(F.doc(db, 'board', 'main')), F.getDocs(F.collection(db, 'posts')), F.getDocs(F.collection(db, 'memos'))]);
    const posts = [], memos = [];
    ps.forEach(d => posts.push(d.data())); ms.forEach(d => memos.push(d.data()));
    const main = m.exists() ? m.data() : null;
    last.main = JSON.stringify(main || {}); last.posts = {}; last.memos = {};
    posts.forEach(p => last.posts[p.id] = JSON.stringify(p)); memos.forEach(x => last.memos[x.id] = JSON.stringify(x));
    return { exists: m.exists(), board: assemble(main, posts, memos) };
  }
  // 変わった所だけ送る（500件ずつ）
  async function writeDiff(b, full) {
    const ops = [];
    const mj = JSON.stringify(mainOf(b));
    if (full || mj !== last.main) ops.push(['board', 'main', mainOf(b), () => last.main = mj]);
    (b.posts || []).forEach(p => { const j = JSON.stringify(p); if (full || j !== last.posts[p.id]) ops.push(['posts', p.id, p, () => last.posts[p.id] = j]); });
    (b.memos || []).forEach(x => { const j = JSON.stringify(x); if (full || j !== last.memos[x.id]) ops.push(['memos', x.id, x, () => last.memos[x.id] = j]); });
    for (let i = 0; i < ops.length; i += 400) {
      const wb = F.writeBatch(db);
      ops.slice(i, i + 400).forEach(([c, id, data]) => wb.set(F.doc(db, c, id), JSON.parse(JSON.stringify(data))));
      await wb.commit();
      ops.slice(i, i + 400).forEach(o => o[3]());
    }
    return ops.length;
  }
  async function putImage(path, dataURL) {
    await F.setDoc(F.doc(db, 'images', imgId(path)), { path, data: dataURL, at: new Date().toISOString() });
    cache[path] = dataURL;
  }
  // 画像を縮めて data URL に（Firestore の1件は1MBまでなので、超えたら画質を下げる）
  async function shrink(src, maxW = 1600) {
    const bm = await createImageBitmap(src);
    const w = Math.min(maxW, bm.width), h = Math.round(bm.height * w / bm.width);
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(bm, 0, 0, w, h);
    let q = 0.85, d = c.toDataURL('image/jpeg', q);
    while (d.length > 900000 && q > 0.4) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
    if (d.length > 900000) return shrink(src, Math.round(w * 0.7));
    return d;
  }
  const b64 = buf => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  async function putVideo(file, onProgress) {
    const id = 'v' + Date.now().toString(36);
    const CH = 700 * 1024; const n = Math.ceil(file.size / CH);
    for (let i = 0; i < n; i++) {
      const buf = await file.slice(i * CH, (i + 1) * CH).arrayBuffer();
      await F.setDoc(F.doc(db, 'videos', id, 'c', String(i).padStart(4, '0')), { d: b64(buf) });
      onProgress && onProgress(i + 1, n);
    }
    await F.setDoc(F.doc(db, 'videos', id), { name: file.name, type: file.type || 'video/mp4', size: file.size, n, at: new Date().toISOString() });
    return 'video:' + id;
  }
  const vcache = {};
  async function videoBlob(path) {
    const id = path.slice(6);
    if (vcache[id]) return vcache[id];
    const meta = (await F.getDoc(F.doc(db, 'videos', id))).data();
    const s = await F.getDocs(F.collection(db, 'videos', id, 'c'));
    const parts = []; s.docs.sort((a, c) => a.id.localeCompare(c.id)).forEach(d => { const bin = atob(d.data().d); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); parts.push(u); });
    return (vcache[id] = { blob: new Blob(parts, { type: meta.type }), name: meta.name });
  }

  const login = async () => {
    if (auth.currentUser) return auth.currentUser;
    const pv = new A.GoogleAuthProvider();
    return (await A.signInWithPopup(auth, pv)).user;
  };

  if (!LOCAL) {
    // ---- 携帯・公開先：これがデータの置き場 ----
    window.FJ_IMG = p => (p && cache[p]) || (p && /^(photos|memo|fb)\//.test(p) ? '' : p);
    const gate = document.createElement('div'); gate.id = 'gate';
    gate.innerHTML = '<div class="gbox"><div class="logo">ARRCH</div><div class="gt">インスタ投稿ボード</div><button id="glogin">Googleでログイン</button><div class="gm" id="gmsg">藤田さんのアカウントだけが開けます</div></div>';
    document.body.appendChild(gate);
    gate.querySelector('#glogin').onclick = () => login().catch(e => gate.querySelector('#gmsg').textContent = 'ログインできませんでした：' + e.code);
    A.onAuthStateChanged(auth, async user => {
      if (!user) { gate.style.display = 'flex'; return; }
      gate.querySelector('#gmsg').textContent = '読み込んでいます…';
      try {
        await loadImages();
        const r = await readAll();
        if (!r.exists) { gate.querySelector('#gmsg').textContent = 'まだデータがありません。パソコンの手元のアプリの「設定」から「携帯版へ送る」をしてください。'; return; }
        gate.style.display = 'none';
        window.FBAPI = {
          mode: 'fb', user: user.email,
          load: async () => ({ board: (await readAll()).board, mtime: 0 }),
          first: r.board,
          save: async b => { await writeDiff(b); return true; },
          watch: cb => {
            let t = null;
            const fire = () => { clearTimeout(t); t = setTimeout(async () => cb((await readAll()).board), 600); };
            const changed = (snap, kind) => snap.docChanges().some(ch => { if (snap.metadata.hasPendingWrites) return false; const d = ch.doc.data(); const j = JSON.stringify(d); return kind === 'main' ? j !== last.main : j !== last[kind][d.id]; });
            F.onSnapshot(F.collection(db, 'posts'), s => { if (changed(s, 'posts')) fire(); });
            F.onSnapshot(F.collection(db, 'memos'), s => { if (changed(s, 'memos')) fire(); });
            F.onSnapshot(F.doc(db, 'board', 'main'), s => { if (!s.metadata.hasPendingWrites && s.exists() && JSON.stringify(s.data()) !== last.main) fire(); });
            F.onSnapshot(F.collection(db, 'images'), s => { s.docChanges().forEach(ch => { const x = ch.doc.data(); if (x.path) cache[x.path] = x.data; }); });
          },
          photos: async () => Object.keys(cache).filter(p => !/^memo\//.test(p)).sort(),
          uploadPhoto: async (name, file) => { const p = 'fb/' + Date.now().toString(36) + '.jpg'; await putImage(p, await shrink(file)); return p; },
          memoFile: async (f, prog) => {
            if (f.type.startsWith('video') || /\.(mov|mp4|m4v|webm)$/i.test(f.name)) {
              if (f.size > 120 * 1024 * 1024) throw new Error('動画は120MBまでです（短く切ってください）');
              return { path: await putVideo(f, prog), type: 'video', name: f.name };
            }
            const p = 'memo/' + Date.now().toString(36) + '.jpg';
            await putImage(p, await shrink(f));
            return { path: p, type: 'image', name: f.name };
          },
          videoURL: async p => URL.createObjectURL((await videoBlob(p)).blob),
          logout: () => A.signOut(auth).then(() => location.reload())
        };
        window.dispatchEvent(new Event('fbready'));
      } catch (e) {
        gate.style.display = 'flex';
        gate.querySelector('#gmsg').textContent = e.code === 'permission-denied' ? `このアカウント（${user.email}）では開けません。` : '読み込めませんでした：' + (e.code || e.message);
        gate.querySelector('#glogin').textContent = '別のアカウントでログイン';
        gate.querySelector('#glogin').onclick = () => A.signOut(auth).then(login);
      }
    });
  } else {
    // ---- パソコンの手元のアプリ：携帯版との受け渡し ----
    const fileToDataURL = blob => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
    const usedPaths = b => { const s = new Set(); const add = p => { if (p && /^(photos|memo|fb)\//.test(p)) s.add(p); };
      (b.posts || []).forEach(p => [p.slides || []].concat((p.variants || []).map(v => v.slides || [])).forEach(sl => sl.forEach(x => add(x.photo))));
      (b.memos || []).forEach(m => (m.files || []).forEach(f => add(f.path))); add((b.settings.profile || {}).avatar); return s; };
    window.FBSYNC = {
      user: () => auth.currentUser && auth.currentUser.email,
      login,
      // 携帯版へ送る：ボード全体と、使っている画像（・手元の写真すべて）、動画
      push: async (b, log) => {
        await login(); await loadImages(); await readAll().catch(() => null);
        const list = new Set([...usedPaths(b), ...(await (await fetch('/api/photos')).json()).photos]);
        let k = 0;
        for (const p of list) {
          if (cache[p]) continue;
          const r = await fetch(p); if (!r.ok) continue;
          const blob = await r.blob();
          await putImage(p, blob.size > 650000 ? await shrink(blob) : await fileToDataURL(blob)); k++;
          log && log(`画像を送っています（${k}）`);
        }
        // 手元で置いた動画（memo/〜.mp4 など）は、携帯版の動画に置き換えて送る
        for (const m of b.memos || []) for (const f of m.files || []) {
          if (f.type === 'video' && !isVideo(f.path)) {
            const r = await fetch(f.path); if (!r.ok) continue;
            const blob = await r.blob(); log && log('動画を送っています：' + f.name);
            f.local = f.path; f.path = await putVideo(new File([blob], f.name, { type: blob.type }));
          }
        }
        const n = await writeDiff(b);
        return { docs: n, images: k };
      },
      // 携帯版から取り込む：ボード全体と、携帯で足した画像・動画を手元に置く
      pull: async log => {
        await login(); await loadImages();
        const r = await readAll(); if (!r.exists) throw new Error('携帯版にデータがありません');
        const b = r.board; let k = 0;
        for (const p of usedPaths(b)) {
          const head = await fetch(p, { method: 'HEAD' });
          if (head.ok || !cache[p]) continue;
          const blob = await (await fetch(cache[p])).blob();
          await fetch('/api/putfile?path=' + encodeURIComponent(p), { method: 'POST', body: blob }); k++;
          log && log(`画像を置いています（${k}）`);
        }
        for (const m of b.memos || []) for (const f of m.files || []) {
          if (f.type === 'video' && isVideo(f.path) && !f.local) {
            const v = await videoBlob(f.path); log && log('動画を置いています：' + v.name);
            const ext = (v.name.match(/\.\w+$/) || ['.mp4'])[0].toLowerCase();
            const lp = 'memo/' + f.path.slice(6) + ext;
            await fetch('/api/putfile?path=' + encodeURIComponent(lp), { method: 'POST', body: v.blob });
            f.local = lp;
          }
        }
        return { board: b, images: k };
      }
    };
    A.onAuthStateChanged(auth, () => window.dispatchEvent(new Event('fbsync')));
  }
}
