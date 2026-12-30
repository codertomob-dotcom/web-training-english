/**
 * VocabAI Studio — Authentication & Cloud Database Sync Engine
 * Supports:
 *  1. Google Firebase (Firebase Authentication: Google + Email/Password & Cloud Firestore Modular SDK v11)
 *  2. Supabase (Supabase Auth & Postgres Table Sync with Row-Level Security)
 *  3. Local Multi-Account Vault (SHA-256 hashed multi-user accounts + isolated per-user DB out-of-the-box)
 */
(function () {
  'use strict';

  const CLOUD_CONFIG_KEY = 'vocabai_cloud_config_v1';
  const LOCAL_USERS_KEY = 'vocabai_local_users_v1';
  const LOCAL_SESSION_KEY = 'vocabai_local_session_v1';
  const LOCAL_USER_DB_PREFIX = 'vocabai_user_db_v1_';

  const SUPABASE_SETUP_SQL = `-- Chạy đoạn SQL này trong Supabase SQL Editor:
create table if not exists public.user_study_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  words jsonb not null default '[]'::jsonb,
  meta jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_study_data enable row level security;

create policy "Users read own study data"
  on public.user_study_data for select
  to authenticated
  using ( (select auth.uid()) = user_id );

create policy "Users insert own study data"
  on public.user_study_data for insert
  to authenticated
  with check ( (select auth.uid()) = user_id );

create policy "Users update own study data"
  on public.user_study_data for update
  to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

grant select, insert, update on public.user_study_data to authenticated;`;

  let currentUser = null; // { uid, email, displayName, provider }
  let syncStatus = { state: 'idle', text: 'Chưa đăng nhập', lastSyncedAt: null };
  let stateListeners = [];
  let debounceTimer = null;
  let isApplyingRemoteSnapshot = false;

  // Live SDK handles
  let fbHandles = null; // { app, auth, db, modAuth, modFs, unsubAuth, unsubSnap }
  let sbClient = null;

  // Callbacks wired by app.js
  let appBridge = {
    getLocalPayload: () => ({ words: [], meta: {} }),
    applyMergedPayload: () => {}
  };

  function getCloudConfig() {
    try {
      const raw = localStorage.getItem(CLOUD_CONFIG_KEY);
      if (!raw) return { backend: 'local-vault', firebaseConfig: null, supabaseUrl: '', supabaseKey: '' };
      return { backend: 'local-vault', firebaseConfig: null, supabaseUrl: '', supabaseKey: '', ...JSON.parse(raw) };
    } catch (_) {
      return { backend: 'local-vault', firebaseConfig: null, supabaseUrl: '', supabaseKey: '' };
    }
  }

  function saveCloudConfig(cfg) {
    const merged = { ...getCloudConfig(), ...cfg };
    localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(merged));
    return merged;
  }

  function onStatusChange(fn) {
    stateListeners.push(fn);
  }

  function emitStatus(newSyncPartial) {
    if (newSyncPartial) {
      syncStatus = { ...syncStatus, ...newSyncPartial };
    }
    stateListeners.forEach(fn => {
      try { fn({ user: currentUser, sync: syncStatus, config: getCloudConfig() }); } catch (_) {}
    });
  }

  /**
   * Smart parser accepting either JSON or raw pasted JS `const firebaseConfig = { apiKey: "..." };`
   */
  function parseFirebaseConfigInput(rawInput) {
    const text = String(rawInput || '').trim();
    if (!text) throw new Error('Vui lòng dán cấu hình firebaseConfig từ Firebase Console.');

    const braceMatch = text.match(/\{[\s\S]*\}/);
    if (!braceMatch) throw new Error('Không tìm thấy khối cấu hình { apiKey: "...", projectId: "..." }.');

    let objStr = braceMatch[0]
      .replace(/(^|[^:])\/\/.*$/gm, '$1')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/([{,]\s*)([A-Za-z0-9_]+)\s*:/g, '$1"$2":')
      .replace(/'([^']*)'/g, '"$1"')
      .replace(/,\s*\}/g, '}');

    let parsed;
    try {
      parsed = JSON.parse(objStr);
    } catch (_) {
      throw new Error('Cú pháp firebaseConfig chưa hợp lệ. Hãy copy nguyên khối firebaseConfig từ Firebase Console.');
    }

    if (!parsed.apiKey || !parsed.projectId) {
      throw new Error('Thiếu trường bắt buộc "apiKey" hoặc "projectId" trong firebaseConfig.');
    }
    return parsed;
  }

  function sanitizeForFirestore(value) {
    return JSON.parse(JSON.stringify(value ?? null));
  }

  /**
   * Intelligently merge two study payloads (words + meta) so no progress is lost on login
   */
  function mergePayloads(basePayload, incomingPayload) {
    const baseWords = Array.isArray(basePayload?.words) ? basePayload.words : [];
    const incWords = Array.isArray(incomingPayload?.words) ? incomingPayload.words : [];

    const map = new Map();
    const makeKey = w => `${String(w.word || '').trim().toLowerCase()}::${String(w.deck || '').trim().toLowerCase()}`;

    for (const w of incWords) {
      if (w && w.word) map.set(makeKey(w), { ...w });
    }
    for (const w of baseWords) {
      if (!w || !w.word) continue;
      const key = makeKey(w);
      if (!map.has(key)) {
        map.set(key, { ...w });
      } else {
        const remote = map.get(key);
        const pickLocal = (w.reps || 0) > (remote.reps || 0);
        map.set(key, {
          ...(pickLocal ? remote : w),
          ...(pickLocal ? w : remote),
          savedFromQuestion: Boolean(w.savedFromQuestion || remote.savedFromQuestion),
          notebookMastered: Boolean(w.notebookMastered || remote.notebookMastered),
          recentlyStudiedAt: Math.max(w.recentlyStudiedAt || 0, remote.recentlyStudiedAt || 0) || undefined,
          savedAt: Math.max(w.savedAt || 0, remote.savedAt || 0) || undefined
        });
      }
    }

    const bMeta = basePayload?.meta || {};
    const iMeta = incomingPayload?.meta || {};

    // Merge tenseStats taking max attempts
    const mergedTenses = { ...(iMeta.tenseStats || {}) };
    for (const [tId, st] of Object.entries(bMeta.tenseStats || {})) {
      if (!mergedTenses[tId] || (st.total || 0) > (mergedTenses[tId].total || 0)) {
        mergedTenses[tId] = { ...st };
      }
    }

    let bestExam = iMeta.bestExamScore || null;
    if (bMeta.bestExamScore && (!bestExam || bMeta.bestExamScore.score10 > bestExam.score10)) {
      bestExam = bMeta.bestExamScore;
    }

    const resolvedSound = typeof bMeta.soundEnabled === 'boolean'
      ? bMeta.soundEnabled
      : (typeof bMeta.quizSound === 'boolean'
        ? bMeta.quizSound
        : (typeof iMeta.soundEnabled === 'boolean'
          ? iMeta.soundEnabled
          : (typeof iMeta.quizSound === 'boolean' ? iMeta.quizSound : true)));

    const mergedMeta = {
      streak: Math.max(bMeta.streak || 1, iMeta.streak || 1),
      lastStudyDate: (bMeta.lastStudyDate || '') > (iMeta.lastStudyDate || '') ? bMeta.lastStudyDate : (iMeta.lastStudyDate || ''),
      theme: bMeta.theme || iMeta.theme || 'dark',
      soundEnabled: resolvedSound,
      quizSound: resolvedSound,
      tenseStats: mergedTenses,
      bestExamScore: bestExam
    };

    return {
      words: Array.from(map.values()).slice(0, 1950),
      meta: mergedMeta
    };
  }

  // ============================================================================
  // 1. FIREBASE AUTHENTICATION & CLOUD FIRESTORE (MODULAR SDK v11)
  // ============================================================================
  let pendingFirebaseRegister = false;

  function teardownFirebaseHandles() {
    if (!fbHandles) return;
    try { fbHandles.unsubSnap?.(); } catch (_) { /* ignore */ }
    try { fbHandles.unsubAuth?.(); } catch (_) { /* ignore */ }
    fbHandles = null;
  }

  function attachFirestoreSnapshotListener(fbUser) {
    if (!fbHandles || !fbUser) return;
    if (fbHandles.unsubSnap) {
      try { fbHandles.unsubSnap(); } catch (_) { /* ignore */ }
      fbHandles.unsubSnap = null;
    }
    const { db, modFs } = fbHandles;
    const userDocRef = modFs.doc(db, 'users', fbUser.uid);
    fbHandles.unsubSnap = modFs.onSnapshot(userDocRef, snap => {
      if (!snap.exists() || snap.metadata.hasPendingWrites) return;
      const data = snap.data();
      if (data && Array.isArray(data.words)) {
        isApplyingRemoteSnapshot = true;
        appBridge.applyMergedPayload({ words: data.words, meta: data.meta || {} });
        isApplyingRemoteSnapshot = false;
        const nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        emitStatus({ state: 'synced', text: `☁️ Đã đồng bộ Firestore (${nowStr})`, lastSyncedAt: Date.now() });
      }
    });
  }

  async function ensureFirebaseInitialized() {
    const cfg = getCloudConfig();
    if (!cfg.firebaseConfig?.apiKey || !cfg.firebaseConfig?.projectId) {
      throw new Error('Chưa cấu hình khóa Firebase Project. Hãy dán firebaseConfig ở tab Cấu hình Cloud trước.');
    }
    if (fbHandles && fbHandles.projectId === cfg.firebaseConfig.projectId) {
      return fbHandles;
    }

    teardownFirebaseHandles();

    const [modApp, modAuth, modFs] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js'),
      import('https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js')
    ]);

    const appName = 'vocabai_' + cfg.firebaseConfig.projectId;
    const existingApp = modApp.getApps().find(a => a.name === appName);
    const app = existingApp || modApp.initializeApp(cfg.firebaseConfig, appName);
    const auth = modAuth.getAuth(app);
    const db = modFs.getFirestore(app);

    fbHandles = {
      projectId: cfg.firebaseConfig.projectId,
      app, auth, db, modAuth, modFs,
      unsubAuth: null,
      unsubSnap: null
    };

    fbHandles.unsubAuth = modAuth.onAuthStateChanged(auth, async fbUser => {
      if (fbHandles?.unsubSnap) {
        fbHandles.unsubSnap();
        fbHandles.unsubSnap = null;
      }

      if (!fbUser) {
        if (getCloudConfig().backend === 'firebase') {
          currentUser = null;
          emitStatus({ state: 'idle', text: 'Chưa đăng nhập Firebase' });
        }
        return;
      }

      // Skip initial auth callback during registerWithEmail so displayName and Firestore write happen once
      if (pendingFirebaseRegister) return;

      currentUser = {
        uid: fbUser.uid,
        email: fbUser.email || '',
        displayName: fbUser.displayName || (fbUser.email ? fbUser.email.split('@')[0] : 'Học viên'),
        provider: 'firebase'
      };
      emitStatus({ state: 'syncing', text: '🔄 Đang tải dữ liệu Firestore...' });

      try {
        await pullAndMergeFromFirestore(fbUser);
        attachFirestoreSnapshotListener(fbUser);
      } catch (err) {
        emitStatus({ state: 'error', text: `⚠️ Lỗi Firestore: ${formatFirebaseError(err)}` });
      }
    });

    return fbHandles;
  }

  async function pullAndMergeFromFirestore(fbUser) {
    const { db, modFs } = fbHandles;
    const userDocRef = modFs.doc(db, 'users', fbUser.uid);
    const snap = await modFs.getDoc(userDocRef);
    const localPayload = appBridge.getLocalPayload();

    if (snap.exists()) {
      const remoteData = snap.data();
      const merged = mergePayloads(localPayload, {
        words: remoteData.words || [],
        meta: remoteData.meta || {}
      });
      isApplyingRemoteSnapshot = true;
      appBridge.applyMergedPayload(merged);
      isApplyingRemoteSnapshot = false;
      await pushToFirestore(fbUser, merged, true);
    } else {
      await pushToFirestore(fbUser, localPayload, false);
    }
  }

  async function pushToFirestore(fbUser, payload, existsAlready = true) {
    const { db, modFs } = fbHandles;
    const userDocRef = modFs.doc(db, 'users', fbUser.uid);
    const cleanWords = sanitizeForFirestore((payload.words || []).slice(0, 1950));
    const cleanMeta = sanitizeForFirestore(payload.meta || {});

    const docBody = {
      uid: fbUser.uid,
      email: (fbUser.email || '').slice(0, 320),
      displayName: (fbUser.displayName || currentUser?.displayName || '').slice(0, 120),
      words: cleanWords,
      meta: cleanMeta,
      updatedAt: modFs.serverTimestamp()
    };
    if (!existsAlready) {
      docBody.createdAt = modFs.serverTimestamp();
    }

    await modFs.setDoc(userDocRef, docBody, { merge: true });
    const nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    emitStatus({ state: 'synced', text: `☁️ Đã lưu Firestore (${nowStr})`, lastSyncedAt: Date.now() });
  }

  function formatFirebaseError(err) {
    const code = err?.code || '';
    const host = window.location.hostname || 'localhost';
    if (code === 'auth/unauthorized-domain') {
      return `Tên miền "${host}" chưa được cấp phép trong Firebase! Hãy vào Firebase Console → Authentication → Settings → Authorized domains → Add domain và thêm "${host}" (không kèm https:// hay cổng).`;
    }
    if (code === 'auth/operation-not-allowed') {
      return 'Phương thức đăng nhập này chưa bật! Hãy vào Firebase Console → Authentication → Sign-in method và bật Email/Password hoặc Google.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Email hoặc mật khẩu không chính xác.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'Email này đã được đăng ký. Bạn hãy chuyển sang Đăng nhập nhé!';
    }
    if (code === 'auth/weak-password') {
      return 'Mật khẩu cần có ít nhất 6 ký tự.';
    }
    if (code === 'permission-denied') {
      return 'Firestore từ chối quyền ghi (permission-denied). Hãy dán nội dung tệp firestore.rules vào mục Firestore Database → Rules trên Firebase Console!';
    }
    return err?.message || 'Lỗi kết nối dịch vụ đám mây.';
  }

  // ============================================================================
  // 2. SUPABASE AUTH & POSTGRES DATABASE
  // ============================================================================
  async function ensureSupabaseInitialized() {
    const cfg = getCloudConfig();
    if (!cfg.supabaseUrl || !cfg.supabaseKey) {
      throw new Error('Chưa nhập Supabase Project URL và Publishable/Anon Key.');
    }
    if (sbClient && sbClient._vocabUrl === cfg.supabaseUrl) return sbClient;

    const modSb = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    sbClient = modSb.createClient(cfg.supabaseUrl.trim(), cfg.supabaseKey.trim());
    sbClient._vocabUrl = cfg.supabaseUrl;

    const { data } = await sbClient.auth.getSession();
    if (data?.session?.user) {
      await handleSupabaseSessionUser(data.session.user);
    }

    sbClient.auth.onAuthStateChange(async (_event, session) => {
      if (getCloudConfig().backend !== 'supabase') return;
      if (!session?.user) {
        currentUser = null;
        emitStatus({ state: 'idle', text: 'Chưa đăng nhập Supabase' });
      } else {
        await handleSupabaseSessionUser(session.user);
      }
    });

    return sbClient;
  }

  async function handleSupabaseSessionUser(sbUser) {
    currentUser = {
      uid: sbUser.id,
      email: sbUser.email || '',
      displayName: sbUser.user_metadata?.display_name || (sbUser.email ? sbUser.email.split('@')[0] : 'Học viên'),
      provider: 'supabase'
    };
    emitStatus({ state: 'syncing', text: '🔄 Đang đồng bộ Supabase Postgres...' });

    try {
      const { data, error } = await sbClient
        .from('user_study_data')
        .select('words, meta')
        .eq('user_id', sbUser.id)
        .maybeSingle();

      if (error) throw error;
      const localPayload = appBridge.getLocalPayload();
      if (data) {
        const merged = mergePayloads(localPayload, { words: data.words || [], meta: data.meta || {} });
        isApplyingRemoteSnapshot = true;
        appBridge.applyMergedPayload(merged);
        isApplyingRemoteSnapshot = false;
        await pushToSupabase(sbUser, merged);
      } else {
        await pushToSupabase(sbUser, localPayload);
      }
    } catch (err) {
      emitStatus({ state: 'error', text: `⚠️ Lỗi bảng Supabase: ${err.message} (Hãy chạy SQL khởi tạo bảng trong tab Cấu hình)` });
    }
  }

  async function pushToSupabase(sbUser, payload) {
    const { error } = await sbClient.from('user_study_data').upsert({
      user_id: sbUser.id,
      email: sbUser.email || '',
      display_name: currentUser?.displayName || '',
      words: sanitizeForFirestore((payload.words || []).slice(0, 1950)),
      meta: sanitizeForFirestore(payload.meta || {}),
      updated_at: new Date().toISOString()
    });
    if (error) throw error;
    const nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    emitStatus({ state: 'synced', text: `☁️ Đã lưu Supabase (${nowStr})`, lastSyncedAt: Date.now() });
  }

  // ============================================================================
  // 3. LOCAL MULTI-ACCOUNT VAULT (WORKS IMMEDIATELY WITHOUT CLOUD KEYS)
  // ============================================================================
  async function hashPasswordSHA256(email, password) {
    const raw = `${email.toLowerCase().trim()}::vocabai::${password}`;
    if (window.crypto?.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return btoa(encodeURIComponent(raw));
  }

  function getLocalVaultUsers() {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
    } catch (_) {
      return [];
    }
  }

  function saveLocalVaultUsers(users) {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  }

  function restoreLocalVaultSession() {
    try {
      const uid = localStorage.getItem(LOCAL_SESSION_KEY);
      if (!uid) return;
      const userRec = getLocalVaultUsers().find(u => u.uid === uid);
      if (!userRec) return;

      currentUser = {
        uid: userRec.uid,
        email: userRec.email,
        displayName: userRec.displayName,
        provider: 'local-vault'
      };
      const rawDb = localStorage.getItem(LOCAL_USER_DB_PREFIX + userRec.uid);
      if (rawDb) {
        const parsed = JSON.parse(rawDb);
        isApplyingRemoteSnapshot = true;
        appBridge.applyMergedPayload(parsed);
        isApplyingRemoteSnapshot = false;
      }
      emitStatus({ state: 'synced', text: `💾 Đã lưu vào Tài khoản (${userRec.displayName})`, lastSyncedAt: Date.now() });
    } catch (_) {}
  }

  // ============================================================================
  // UNIFIED AUTH & SYNC PUBLIC API
  // ============================================================================
  async function registerWithEmail({ email, password, displayName }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(displayName || '').trim() || cleanEmail.split('@')[0];
    if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Vui lòng nhập địa chỉ Email hợp lệ.');
    if (!password || password.length < 6) throw new Error('Mật khẩu cần có ít nhất 6 ký tự.');

    const backend = getCloudConfig().backend;

    if (backend === 'firebase') {
      pendingFirebaseRegister = true;
      try {
        const { auth, modAuth } = await ensureFirebaseInitialized();
        const cred = await modAuth.createUserWithEmailAndPassword(auth, cleanEmail, password);
        if (cleanName) {
          await modAuth.updateProfile(cred.user, { displayName: cleanName });
        }
        currentUser = { uid: cred.user.uid, email: cleanEmail, displayName: cleanName, provider: 'firebase' };
        await pushToFirestore(cred.user, appBridge.getLocalPayload(), false);
        attachFirestoreSnapshotListener(cred.user);
        const nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        emitStatus({ state: 'synced', text: `☁️ Đã tạo & đồng bộ Firestore (${nowStr})`, lastSyncedAt: Date.now() });
        return currentUser;
      } catch (err) {
        throw new Error(formatFirebaseError(err));
      } finally {
        pendingFirebaseRegister = false;
      }
    }

    if (backend === 'supabase') {
      const sb = await ensureSupabaseInitialized();
      const { data, error } = await sb.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { display_name: cleanName } }
      });
      if (error) throw new Error(error.message);
      if (!data?.session) {
        throw new Error('Đăng ký thành công! Vui lòng kiểm tra hộp thư Email để xác nhận tài khoản Supabase của bạn.');
      }
      await handleSupabaseSessionUser(data.user);
      return currentUser;
    }

    // Local Multi-Account Vault
    const users = getLocalVaultUsers();
    if (users.some(u => u.email === cleanEmail)) {
      throw new Error('Email này đã tồn tại trên hệ thống. Bạn hãy chuyển sang Đăng nhập nhé!');
    }
    const passHash = await hashPasswordSHA256(cleanEmail, password);
    const newUser = {
      uid: 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      email: cleanEmail,
      displayName: cleanName,
      passHash,
      createdAt: Date.now()
    };
    users.push(newUser);
    saveLocalVaultUsers(users);

    // Snapshot current study progress into this new user's isolated DB
    const currentData = appBridge.getLocalPayload();
    localStorage.setItem(LOCAL_USER_DB_PREFIX + newUser.uid, JSON.stringify(currentData));
    localStorage.setItem(LOCAL_SESSION_KEY, newUser.uid);

    currentUser = { uid: newUser.uid, email: newUser.email, displayName: newUser.displayName, provider: 'local-vault' };
    emitStatus({ state: 'synced', text: `💾 Đã lưu vào Tài khoản (${newUser.displayName})`, lastSyncedAt: Date.now() });
    return currentUser;
  }

  async function loginWithEmail({ email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !password) throw new Error('Vui lòng nhập đầy đủ Email và Mật khẩu.');

    const backend = getCloudConfig().backend;

    if (backend === 'firebase') {
      try {
        const { auth, modAuth } = await ensureFirebaseInitialized();
        const cred = await modAuth.signInWithEmailAndPassword(auth, cleanEmail, password);
        if (cred?.user) {
          currentUser = {
            uid: cred.user.uid,
            email: cred.user.email || cleanEmail,
            displayName: cred.user.displayName || (cred.user.email ? cred.user.email.split('@')[0] : cleanEmail.split('@')[0]),
            provider: 'firebase'
          };
        }
        return currentUser;
      } catch (err) {
        throw new Error(formatFirebaseError(err));
      }
    }

    if (backend === 'supabase') {
      const sb = await ensureSupabaseInitialized();
      const { data, error } = await sb.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) throw new Error('Email hoặc mật khẩu không chính xác (' + error.message + ').');
      await handleSupabaseSessionUser(data.user);
      return currentUser;
    }

    // Local Multi-Account Vault
    const users = getLocalVaultUsers();
    const userRec = users.find(u => u.email === cleanEmail);
    const passHash = await hashPasswordSHA256(cleanEmail, password);
    if (!userRec || userRec.passHash !== passHash) {
      throw new Error('Email hoặc mật khẩu không chính xác.');
    }

    localStorage.setItem(LOCAL_SESSION_KEY, userRec.uid);
    currentUser = { uid: userRec.uid, email: userRec.email, displayName: userRec.displayName, provider: 'local-vault' };

    const rawDb = localStorage.getItem(LOCAL_USER_DB_PREFIX + userRec.uid);
    if (rawDb) {
      isApplyingRemoteSnapshot = true;
      appBridge.applyMergedPayload(JSON.parse(rawDb));
      isApplyingRemoteSnapshot = false;
    } else {
      localStorage.setItem(LOCAL_USER_DB_PREFIX + userRec.uid, JSON.stringify(appBridge.getLocalPayload()));
    }
    emitStatus({ state: 'synced', text: `💾 Đã tải dữ liệu của ${userRec.displayName}`, lastSyncedAt: Date.now() });
    return currentUser;
  }

  async function loginWithGoogle() {
    const backend = getCloudConfig().backend;
    if (backend === 'firebase') {
      try {
        const { auth, modAuth } = await ensureFirebaseInitialized();
        const provider = new modAuth.GoogleAuthProvider();
        const cred = await modAuth.signInWithPopup(auth, provider);
        if (cred?.user) {
          currentUser = {
            uid: cred.user.uid,
            email: cred.user.email || '',
            displayName: cred.user.displayName || (cred.user.email ? cred.user.email.split('@')[0] : 'Học viên'),
            provider: 'firebase'
          };
        }
        return currentUser;
      } catch (err) {
        throw new Error(formatFirebaseError(err));
      }
    }
    if (backend === 'supabase') {
      const sb = await ensureSupabaseInitialized();
      const { error } = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.href }
      });
      if (error) throw new Error(error.message);
      return null;
    }
    throw new Error('Đăng nhập bằng Google Popup yêu cầu chọn chế độ "🔥 Google Firebase" (hoặc Supabase) ở tab Cấu hình Cloud.');
  }

  async function logout() {
    const backend = getCloudConfig().backend;
    if (backend === 'firebase' && fbHandles) {
      await fbHandles.modAuth.signOut(fbHandles.auth);
    } else if (backend === 'supabase' && sbClient) {
      await sbClient.auth.signOut();
    }
    localStorage.removeItem(LOCAL_SESSION_KEY);
    currentUser = null;
    isApplyingRemoteSnapshot = true;
    if (typeof appBridge.resetToCleanGuest === 'function') {
      appBridge.resetToCleanGuest();
    }
    isApplyingRemoteSnapshot = false;
    emitStatus({ state: 'idle', text: 'Đã đăng xuất' });
  }

  async function syncNow() {
    if (!currentUser || isApplyingRemoteSnapshot) return;
    const payload = appBridge.getLocalPayload();

    if (currentUser.provider === 'local-vault') {
      localStorage.setItem(LOCAL_USER_DB_PREFIX + currentUser.uid, JSON.stringify(payload));
      const nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      emitStatus({ state: 'synced', text: `💾 Đã lưu DB (${nowStr})`, lastSyncedAt: Date.now() });
      return;
    }

    if (currentUser.provider === 'firebase' && fbHandles?.auth?.currentUser) {
      emitStatus({ state: 'syncing', text: '🔄 Đang lưu lên Firestore...' });
      try {
        await pushToFirestore(fbHandles.auth.currentUser, payload, true);
      } catch (err) {
        emitStatus({ state: 'error', text: `⚠️ ${formatFirebaseError(err)}` });
      }
      return;
    }

    if (currentUser.provider === 'supabase' && sbClient) {
      emitStatus({ state: 'syncing', text: '🔄 Đang lưu lên Supabase...' });
      try {
        const { data } = await sbClient.auth.getUser();
        if (data?.user) await pushToSupabase(data.user, payload);
      } catch (err) {
        emitStatus({ state: 'error', text: `⚠️ Lỗi lưu Supabase: ${err.message}` });
      }
    }
  }

  function scheduleAutoSync() {
    if (!currentUser || isApplyingRemoteSnapshot) return;
    if (currentUser.provider === 'local-vault') {
      // Instant synchronous write for local vault so reloads never miss an update
      const payload = appBridge.getLocalPayload();
      localStorage.setItem(LOCAL_USER_DB_PREFIX + currentUser.uid, JSON.stringify(payload));
      const nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      emitStatus({ state: 'synced', text: `💾 Đã lưu DB (${nowStr})`, lastSyncedAt: Date.now() });
      return;
    }
    clearTimeout(debounceTimer);
    emitStatus({ state: 'syncing', text: '⏳ Đang chờ đồng bộ...' });
    debounceTimer = setTimeout(() => { syncNow(); }, 900);
  }

  async function init(bridge) {
    if (bridge) appBridge = { ...appBridge, ...bridge };
    const cfg = getCloudConfig();
    if (currentUser && currentUser.provider !== cfg.backend) {
      currentUser = null;
      syncStatus = { state: 'idle', text: 'Chưa đăng nhập', lastSyncedAt: null };
    }
    if (cfg.backend !== 'firebase') {
      teardownFirebaseHandles();
    }
    if (cfg.backend === 'firebase' && cfg.firebaseConfig?.apiKey) {
      try { await ensureFirebaseInitialized(); } catch (err) {
        emitStatus({ state: 'error', text: `⚠️ Firebase: ${err.message}` });
      }
    } else if (cfg.backend === 'supabase' && cfg.supabaseUrl && cfg.supabaseKey) {
      try { await ensureSupabaseInitialized(); } catch (err) {
        emitStatus({ state: 'error', text: `⚠️ Supabase: ${err.message}` });
      }
    } else if (cfg.backend === 'local-vault') {
      restoreLocalVaultSession();
    }
    emitStatus();
  }

  const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isOwner(userId) {
      return request.auth != null && request.auth.uid == userId;
    }
    function isValidUserStudyDoc(data, userId) {
      let allowed = ['uid', 'email', 'displayName', 'words', 'meta', 'createdAt', 'updatedAt'];
      let required = ['uid', 'words', 'meta', 'updatedAt'];
      return data.keys().hasOnly(allowed) &&
             data.keys().hasAll(required) &&
             data.uid is string && data.uid == userId && data.uid == request.auth.uid &&
             data.words is list && data.words.size() <= 2000 &&
             data.meta is map && data.meta.keys().size() <= 20 &&
             data.updatedAt is timestamp;
    }
    match /users/{userId} {
      allow get, delete: if isOwner(userId);
      allow list: if false;
      allow create, update: if isOwner(userId) && isValidUserStudyDoc(request.resource.data, userId);
    }
    match /{document=**} { allow read, write: if false; }
  }
}`;

  window.VocabCloudSync = {
    init,
    getCloudConfig,
    saveCloudConfig,
    parseFirebaseConfigInput,
    onStatusChange,
    getCurrentUser: () => currentUser,
    getSyncStatus: () => syncStatus,
    registerWithEmail,
    loginWithEmail,
    loginWithGoogle,
    logout,
    syncNow,
    scheduleAutoSync,
    SUPABASE_SETUP_SQL,
    FIRESTORE_RULES_SNIPPET
  };
})();
