// 저장소 — Firebase(실제) · 메모리(시험용, 주소에 ?mem=1) 두 가지를 같은 모양으로 씀
// 데이터 위치: crm/{지점}/... — PLAN·T와 같은 Firebase 프로젝트 · 같은 로그인 · 규칙은 plant-src/firebase/firestore.rules
export const DEL = { __del: true };

const FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
const CONFIG = {
  apiKey: 'AIzaSyBKEazd3bS0xe3kf22wvOmKoU6jHmtkZPk',
  authDomain: 'yeongbal-plant.firebaseapp.com',
  projectId: 'yeongbal-plant',
  storageBucket: 'yeongbal-plant.firebasestorage.app',
  messagingSenderId: '1039637490828',
  appId: '1:1039637490828:web:4e5b06004f7352a40a5fa9'
};
export const OWNER = 'ringo9204@gmail.com';
// 누가 언제 고쳤는지 — 모든 문서에 _by · _at 를 같이 남김
let who = '';
const stamp = d => Object.assign({}, d, { _by: who, _at: Date.now() });

function deepMerge(a, b) {
  const o = Object.assign({}, a);
  for (const [k, v] of Object.entries(b)) {
    if (v && v.__del) delete o[k];
    else if (v && typeof v === 'object' && !Array.isArray(v) && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) o[k] = deepMerge(o[k], v);
    else o[k] = v;
  }
  return o;
}
const clone = v => JSON.parse(JSON.stringify(v));

// ---------- 메모리 (시험 · 시연) ----------
function memStore(seed) {
  const KEY = 'crm_mem_v1';
  let db = {};
  try { db = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { db = {}; }
  if (!Object.keys(db).length && seed) db = clone(seed);
  const subs = new Set();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { } };
  const fire = () => { persist(); for (const s of subs) s.run(); };
  const colOf = p => p.split('/').slice(0, -1).join('/');
  const docsIn = col => Object.keys(db).filter(k => colOf(k) === col).map(k => ({ id: k.split('/').pop(), data: clone(db[k]) }));
  const match = (d, w) => w.every(([f, op, v]) => op === '==' ? d[f] === v : op === '>=' ? (d[f] ?? '') >= v : op === '<=' ? (d[f] ?? '') <= v : true);
  let user = null; const authSubs = new Set();
  return {
    kind: 'mem',
    onUser(cb) { authSubs.add(cb); setTimeout(() => cb(user), 0); },
    // 시험용: 주소에 &as=staff 를 붙이면 원장이 아닌 선생님 계정으로 들어감
    async signIn() { const staff = new URLSearchParams(location.search).get('as') === 'staff'; user = staff ? { email: 'teacher@test.local', name: '시험 선생님' } : { email: OWNER, name: '시험 계정' }; authSubs.forEach(f => f(user)); },
    async signOut() { user = null; authSubs.forEach(f => f(user)); },
    async staffList() { return ((db['public/staff'] || {}).list || []).map(x => ({ e: x.e, n: x.n })); },
    async signInPw(e, pw) { const x = ((db['public/staff'] || {}).list || []).find(o => o.e === e); if (!x || pw !== '1234') throw { code: 'auth/wrong-password' }; user = { email: e, name: x.n }; authSubs.forEach(f => f(user)); },
    async isStaff() { return true; },
    watchDoc(path, cb) { const s = { run: () => cb(db[path] ? clone(db[path]) : null) }; subs.add(s); setTimeout(s.run, 0); return () => subs.delete(s); },
    watchCol(col, where, cb) { const s = { run: () => cb(docsIn(col).filter(d => match(d.data, where || []))) }; subs.add(s); setTimeout(s.run, 0); return () => subs.delete(s); },
    async getDoc(path) { return db[path] ? clone(db[path]) : null; },
    async getCol(col, where) { return docsIn(col).filter(d => match(d.data, where || [])); },
    setWho(e) { who = e; },
    async set(path, data) { db[path] = clone(stamp(data)); fire(); },
    async merge(path, data) { db[path] = deepMerge(db[path] || {}, stamp(data)); fire(); },
    async del(path) { delete db[path]; fire(); },
    async batch(ops) { for (const o of ops) { if (o.del) delete db[o.path]; else db[o.path] = o.merge ? deepMerge(db[o.path] || {}, clone(o.data)) : clone(o.data); } fire(); },
    reset() { db = seed ? clone(seed) : {}; fire(); }
  };
}

const APPMODE = (() => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } })(); /* 폰 홈 화면에서 연 앱 */

// ---------- Firebase ----------
// pub = 공개 화면(form.html) — 로그인 모듈을 아예 안 붙여서 직원이 로그인한 브라우저에서도 로그인 없는 사람과 똑같이 동작
async function fbStore(pub) {
  const [{ initializeApp }, A, F] = await Promise.all([
    import(FB + 'firebase-app.js'), pub ? null : import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js')
  ]);
  const app = initializeApp(CONFIG, pub ? 'pub' : undefined);
  const auth = pub ? null : A.getAuth(app);
  if (auth) A.getRedirectResult(auth).catch(() => { }); /* 같은 창 로그인에서 돌아온 경우 마무리 */
  let fs;
  try { fs = pub ? F.getFirestore(app) : F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
  catch (e) { fs = F.getFirestore(app); }
  const ref = p => F.doc(fs, p);
  const q = (col, where) => (where && where.length) ? F.query(F.collection(fs, col), ...where.map(w => F.where(...w))) : F.collection(fs, col);
  const fix = o => { const r = {}; for (const [k, v] of Object.entries(o)) r[k] = (v && v.__del) ? F.deleteField() : (v && typeof v === 'object' && !Array.isArray(v)) ? fix(v) : v; return r; };
  return {
    kind: 'fb',
    onUser(cb) { A.onAuthStateChanged(auth, u => cb(u ? { email: u.email, name: u.displayName || u.email, verified: u.emailVerified } : null)); },
    // 폰 홈 화면 앱(전체 화면)에서는 새 창 로그인이 막히는 기기가 있어 그때만 같은 창으로 넘겨 로그인 · 돌아오면 onAuthStateChanged가 받음
    async signIn() {
      const pv = new A.GoogleAuthProvider();
      try { await A.signInWithPopup(auth, pv); }
      catch (e) { if (APPMODE && /popup-blocked|popup-closed-by-user|cancelled-popup-request|operation-not-supported|web-storage/.test((e && e.code) || '')) return A.signInWithRedirect(auth, pv); throw e; }
    },
    async signOut() { await A.signOut(auth); },
    // PLAN·T와 같은 원장 · 선생님 계정(이름 고르고 비밀번호) — 목록은 PLAN·T 「원장 · 선생님 계정」이 만든 public/staff
    async staffList() { try { const s = await F.getDoc(ref('public/staff')); return s.exists() ? (s.data().list || []).map(x => ({ e: x.e, n: x.n })) : []; } catch (e) { return []; } },
    async signInPw(e, pw) { await A.signInWithEmailAndPassword(auth, e, pw); },
    async isStaff(email) {
      if (email === OWNER) return true;
      try { const m = await F.getDoc(ref('members/' + email)); return m.exists() && (m.data().kind || '') !== 'stu'; } catch (e) { return false; }
    },
    watchDoc(path, cb, err) { return F.onSnapshot(ref(path), s => cb(s.exists() ? s.data() : null), err); },
    watchCol(col, where, cb, err) { return F.onSnapshot(q(col, where), s => cb(s.docs.map(d => ({ id: d.id, data: d.data() }))), err); },
    async getDoc(path) { const s = await F.getDoc(ref(path)); return s.exists() ? s.data() : null; },
    async getCol(col, where) { const s = await F.getDocs(q(col, where)); return s.docs.map(d => ({ id: d.id, data: d.data() })); },
    setWho(e) { who = e; },
    set: (path, data) => F.setDoc(ref(path), stamp(data)),
    merge: (path, data) => F.setDoc(ref(path), fix(stamp(data)), { merge: true }),
    del: path => F.deleteDoc(ref(path)),
    // ops: { path, data } 통째로 · { path, data, merge: true } 칸만 · { path, del: true } 지움 — 400개씩 나눠 씀
    async batch(ops) {
      for (let i = 0; i < ops.length; i += 400) {
        const b = F.writeBatch(fs);
        for (const o of ops.slice(i, i + 400)) o.del ? b.delete(ref(o.path)) : o.merge ? b.set(ref(o.path), fix(o.data), { merge: true }) : b.set(ref(o.path), o.data);
        await b.commit();
      }
    }
  };
}

export async function openStore(seed, pub = false) {
  const mem = new URLSearchParams(location.search).has('mem');
  return mem ? memStore(seed) : fbStore(pub);
}
