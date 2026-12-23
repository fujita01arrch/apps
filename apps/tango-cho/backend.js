// Firebaseとのやり取りだけをまとめた部品
// 接続先の値はコードに書かず、置き場（Firebase Hosting）が返すものを使う
const CK = "tango-cho-conf"; let CONFIG; try { const x = await fetch("/__/firebase/init.json"); if (!x.ok) throw 0; CONFIG = await x.json(); localStorage.setItem(CK, JSON.stringify(CONFIG)); } catch (e) { CONFIG = JSON.parse(localStorage.getItem(CK)); if (!CONFIG) throw e; }
const V = "https://www.gstatic.com/firebasejs/11.0.1/firebase-";
const [{ initializeApp }, U, F] = await Promise.all([import(V + "app.js"), import(V + "auth.js"), import(V + "firestore.js")]);
const app = initializeApp(CONFIG), auth = U.getAuth(app);
const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ cacheSizeBytes: 300 * 1048576, tabManager: F.persistentMultipleTabManager() }) });
const ref = p => F.doc(db, ...p.split("/")), out = d => { if (!d?.exists()) return null; const x = d.data(); for (const k in x) if (x[k] instanceof F.Bytes) x[k] = x[k].toUint8Array(); return x; };
const inn = x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v instanceof Uint8Array ? F.Bytes.fromUint8Array(v) : v]));
export const start = async () => { let err = null; try { await U.getRedirectResult(auth); } catch (e) { err = e; } await auth.authStateReady(); return { user: auth.currentUser?.email || null, err }; };
export const login = () => { const g = new U.GoogleAuthProvider(); g.setCustomParameters({ prompt: "select_account" }); return U.signInWithRedirect(auth, g); };
export const logout = async () => { await U.signOut(auth); await F.terminate(db); await F.clearIndexedDbPersistence(db).catch(() => {}); };
export const cached = async p => { try { return out(await F.getDocFromCache(ref(p))); } catch (e) { return null; } };
export const get = async p => out(await F.getDoc(ref(p)));
export const setAll = async l => { const b = F.writeBatch(db); l.forEach(([p, x]) => b.set(ref(p), inn(x))); await b.commit(); };
// 読んでから書く。間に別の端末が書いたときは、やり直してくれる
export const update = (p, f) => F.runTransaction(db, async t => { const n = f(out(await t.get(ref(p)))); if (n) t.set(ref(p), inn(n)); return n; });
export const watch = (p, f) => F.onSnapshot(ref(p), d => { if (!d.metadata.fromCache && !d.metadata.hasPendingWrites) f(out(d)); }, () => {});
