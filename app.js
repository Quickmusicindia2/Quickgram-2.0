import { Capacitor } from "@capacitor/core";
import { GoogleAuth } from "@codetrix-studio/capacitor-google-auth";
import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithCredential, signInWithPopup, onAuthStateChanged, signOut, getRedirectResult, sendPasswordResetEmail } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, getDocs, query, where, orderBy, limit, serverTimestamp, updateDoc, deleteDoc, onSnapshot, arrayUnion, arrayRemove } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDL3otcaTjCGQ0JQAieCHIpXHkf6fNggBU",
  authDomain: "quickgram-28049.firebaseapp.com",
  projectId: "quickgram-28049",
  storageBucket: "quickgram-28049.firebasestorage.app",
  messagingSenderId: "1093661213076",
  appId: "1:1093661213076:web:9b791ebd8134f116e24f81",
  measurementId: "G-2530N7MDBD"
};

const WEB_CLIENT_ID = "1093661213076-tssqa0a18ehi4c3j8rv9rah1o8m54dfs.apps.googleusercontent.com";
const ANDROID_CLIENT_ID = "1093661213076-44k7v4aqk5skjdql980anv72pepl4fh6.apps.googleusercontent.com";
const configured = !Object.values(firebaseConfig).some(v => String(v).includes("PASTE_"));

// QuickGram - Cloudflare Upload - Original Quality + Fast
const CLOUDFLARE_WORKER_URL = "https://quickgram-upload.dangerking0d.workers.dev";

// ===== QUICKGRAM TOP GRADE UI - Instagram jaisa premium look =====
function ensureTopGradeUI() {
  if (document.getElementById('qg-top-ui')) return;
  const st = document.createElement('style');
  st.id = 'qg-top-ui';
  st.textContent = `
    :root { --qg-blue:#0095f6; --qg-pink:#ff2e63; --qg-grad:linear-gradient(135deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5); }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif !important; }
    body.light-theme { background:#fafafa !important; color:#111 !important; }
    body:not(.light-theme) { background:#000 !important; color:#fafafa !important; --bg:#000; --panel:#121216; --panel2:#1c1c22; --txt:#fafafa; --muted:#a1a1aa; --line:#27272f; }
    body:not(.light-theme) .post, body:not(.light-theme) article.post, body:not(.light-theme) .card { background:#121216 !important; border:1px solid #23232b !important; color:#fafafa !important; }
    body:not(.light-theme) .sheet { background:#18181f !important; color:#fafafa !important; }
    body:not(.light-theme) .field, body:not(.light-theme) input.field, body:not(.light-theme) textarea.field { background:#1c1c24 !important; border:1px solid #2e2e38 !important; color:#fff !important; }
    body:not(.light-theme) .btn2 { background:#23232d !important; color:#fff !important; }
    body.light-theme .post, body.light-theme article.post, body.light-theme .card { border-radius:16px !important; overflow:hidden !important; box-shadow:0 2px 12px rgba(0,0,0,0.06) !important; border:1px solid #efefef !important; background:#fff !important; margin-bottom:14px !important; }
    .postimg img, .postimg video { border-radius:0 !important; object-fit:cover !important; }
    .posthead { padding:10px 12px !important; }
    .posthead b { font-size:13.5px !important; letter-spacing:.1px !important; }
    .actions { padding:8px 10px 4px !important; gap:6px !important; }
    .actions button { font-size:21px !important; transition:transform .12s ease !important; }
    .actions button:active { transform:scale(1.25) !important; }
    .caption { padding:0 12px 10px !important; font-size:13.5px !important; line-height:1.45 !important; }
    .btn { background:var(--qg-blue) !important; color:#fff !important; border-radius:12px !important; font-weight:700 !important; padding:11px 16px !important; box-shadow:0 4px 14px rgba(0,149,246,.28) !important; border:none !important; }
    body.light-theme .btn2 { border-radius:12px !important; font-weight:600 !important; padding:10px 14px !important; background:#efefef !important; border:none !important; }
    .btn:active, .btn2:active { transform:scale(.97) !important; }
    body.light-theme .field, body.light-theme input.field, body.light-theme textarea.field { border-radius:12px !important; padding:11px 12px !important; border:1px solid #dbdbdb !important; background:#fafafa !important; font-size:14px !important; }
    .field:focus { border-color:var(--qg-blue) !important; outline:none !important; box-shadow:0 0 0 3px rgba(0,149,246,.12) !important; }
    .tile { border-radius:0 !important; padding:0 !important; background:var(--panel2,#efefef) !important; overflow:hidden !important; }
    .tile img { margin:0 !important; transition:transform .2s ease !important; }
    .tile:active img { transform:scale(1.05) !important; }
    .ig-qcard, .ig-mitem { border-radius:12px !important; }
    .ig-mitem { padding:12px 10px !important; font-size:14px !important; }
    .h-btn { width:36px !important; height:36px !important; display:grid !important; place-items:center !important; border-radius:50% !important; }
    #feedList { padding:6px 8px 90px !important; }
    .qg-feed-video-wrap { border-radius:12px !important; overflow:hidden !important; }
    .small.muted, .xs.muted { color:#8e8e8e !important; }
    ::-webkit-scrollbar { width:0; height:0; }
  `;
  document.head.appendChild(st);
}
window.toggleAppTheme = () => {
  const isNowLight = !document.body.classList.contains('light-theme');
  document.body.classList.toggle('light-theme', isNowLight);
  try { localStorage.setItem('qg_theme', isNowLight ? 'light' : 'dark'); } catch (_) {}
  const b = document.getElementById('themeToggleBtn');
  if (b) b.textContent = isNowLight ? '☀️ Light Mode' : '🌙 Dark Mode';
};
(function initAppTheme() {
  try {
    const saved = localStorage.getItem('qg_theme');
    if (saved === 'dark') document.body.classList.remove('light-theme');
    else if (saved === 'light') document.body.classList.add('light-theme');
    document.addEventListener('DOMContentLoaded', () => {
      const b = document.getElementById('themeToggleBtn');
      const isLight = document.body.classList.contains('light-theme');
      if (b) b.textContent = isLight ? '☀️ Light Mode' : '🌙 Dark Mode';
    });
  } catch (_) {}
})();
try { ensureTopGradeUI(); } catch (_) {}
document.addEventListener('DOMContentLoaded', () => { try { ensureTopGradeUI(); } catch (_) {} });
async function uploadToCloudflare(file, fileName) {
  const form = new FormData();
  form.append("file", file);
  form.append("name", fileName);
  const res = await fetch(CLOUDFLARE_WORKER_URL, { method: "POST", body: form });
  const data = await res.json();
  return data.url;
}

// Cloudflare helper - DataURL -> File -> R2. Fail hone par original DataURL wapas dega, app nahi tootega.
async function uploadDataUrlToCloudflare(dataUrl, fileName) {
  try {
    if (!dataUrl || !(dataUrl.startsWith('data:') || dataUrl.startsWith('blob:'))) return dataUrl || '';
    const blob = await (await fetch(dataUrl)).blob();
    const ext = (blob.type && blob.type.split('/')[1]) ? blob.type.split('/')[1].split(';')[0] : 'jpg';
    const safeName = fileName || ("file-" + Date.now() + "." + ext);
    const file = new File([blob], safeName, { type: blob.type || "application/octet-stream" });
    const url = await uploadToCloudflare(file, safeName);
    return url || dataUrl;
  } catch (e) { return dataUrl; }
}

// Firestore Halka Karne Wala - Purani bhari photo ko Cloudflare pe shift karega, post DELETE nahi hogi.
// Sirf apni post ko shift karega, dusre ki post ko haath nahi lagayega.
// Instagram jaisa Feed - Full Screen + Mic Button + Auto Play/Pause
function ensureFeedInstagramCSS() {
  if (document.getElementById('qgFeedInstaCSS')) return;
  const st = document.createElement('style');
  st.id = 'qgFeedInstaCSS';
  st.textContent = `
    #feedList .post { margin: 0 0 12px; border-bottom: 1px solid #eee; }
    #feedList .postimg { background: #000; margin: 0; line-height: 0; }
    #feedList .postimg img, #feedList .postimg video { width: 100% !important; display: block; object-fit: cover; background: #000; }
    #feedList .postimg video { aspect-ratio: 4/5; max-height: 80vh; }
    .qg-feed-video-wrap { position: relative; line-height: 0; background: #000; }
    .qg-reel-end-overlay button { font-size: 14px; }
    .qg-mic-btn { position: absolute; right: 10px; bottom: 10px; width: 28px; height: 28px; border-radius: 50%; border: none; background: transparent !important; background-color: transparent !important; box-shadow: none !important; color: #fff; font-size: 15px; cursor: pointer; z-index: 5; display: grid; place-items: center; padding: 0; text-shadow: 0 1px 4px rgba(0,0,0,0.9); filter: drop-shadow(0 1px 3px rgba(0,0,0,0.7)); }
    .qg-feed-loading { text-align: center; padding: 40px 20px; color: #888; }
  `;
  document.head.appendChild(st);
}
window.qgToggleFeedMic = (btn, vidId) => {
  const v = document.getElementById(vidId);
  if (!v) return;
  v.muted = !v.muted;
  btn.textContent = v.muted ? '🔇' : '🔊';
};
// Feed wali Reel pe tap -> Reels wale Feed me kholo, usi Reel pe
window.qgOpenReelFromFeed = (reelId) => {
  go('reels');
  setTimeout(() => {
    const el = document.querySelector(`[data-reelid="${reelId}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 400);
};
// Reel khatam hone pe - Watch Again / More Reels wala overlay dikhao (Instagram jaisa)
window.qgShowReelEndOverlay = (reelId, vidId) => {
  const wrap = document.getElementById('wrap-' + vidId);
  if (!wrap) return;
  let ov = wrap.querySelector('.qg-reel-end-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'qg-reel-end-overlay';
    ov.style.cssText = 'position:absolute;inset:0;background:rgba(0,0,0,0.55);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;z-index:6;';
    ov.innerHTML = `<button onclick="event.stopPropagation();document.getElementById('${vidId}').play();this.parentNode.style.display='none';" style="background:#fff;color:#000;border:none;padding:10px 18px;border-radius:20px;font-weight:700;cursor:pointer">▶ Watch Again</button><button onclick="event.stopPropagation();qgOpenReelFromFeed('${reelId}')" style="background:#0095f6;color:#fff;border:none;padding:10px 18px;border-radius:20px;font-weight:700;cursor:pointer">▶ Watch More Reels</button>`;
    wrap.appendChild(ov);
  }
  ov.style.display = 'flex';
};

function qgSetupFeedVideoObserver() {
  const vids = document.querySelectorAll('#feedList video');
  if (!('IntersectionObserver' in window) || !vids.length) return;
  try { if (window._qgFeedObserver) window._qgFeedObserver.disconnect(); } catch (_) {}
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      const v = en.target;
      if (en.isIntersecting) { v.play().catch(() => {}); }
      else { v.pause(); }
    });
  }, { threshold: 0.5 });
  vids.forEach(v => obs.observe(v));
  window._qgFeedObserver = obs;
}

async function migrateOldPostToCloudflare(postId, postData) {
  try {
    if (!postData || postData.authorId !== user?.uid) return;
    const img = postData.imageData || '';
    if (!img || !img.startsWith('data:')) return;
    const doneKey = 'qg_migrated_' + postId;
    if (localStorage.getItem(doneKey)) return;
    localStorage.setItem(doneKey, '1');
    const url = await uploadDataUrlToCloudflare(img, "migrated-" + postId + ".jpg");
    if (url && url !== img && url.startsWith('http')) {
      await updateDoc(doc(db, 'posts', postId), { imageData: url });
    }
  } catch (e) {}
}

let app, auth, db, user = null, signup = false, commentPost = null;
let selectedImageData = '', selectedAvatarData = '', selectedStoryData = '';
let selectedPostImages = [];
let activeCommentReply = null;
let activeShareTarget = null;
let activeChatId = null, chatUnsub = null;
let activeStories = [], currentStoryIdx = 0, storyTimer = null;
let viewedUserId = null, viewedUserName = '', blockedSet = new Set(), savedSet = new Set();

if (configured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);

  try { getRedirectResult(auth).then(function(res){}).catch(function(){}); } catch(e){}
  // LOGIN FLASH FIX: Jab tak Firebase ye na bataye ki user logged in hai ya nahi,
  // tab tak Login screen mat dikhao. Splash dikhao.
  window._qgAuthDecided = false;
  onAuthStateChanged(auth, async u => {
    window._qgAuthDecided = true;
    var _sp = document.getElementById('qg-splash');
    if(_sp) _sp.remove();
    user = u;
    if (u) {
      const allowed = await ensureUser();
      if (!allowed) return;
      await Promise.all([loadBlockedSet(), loadSavedSet()]);
      await loadProfile();
      go('feed');
      loadRequests();
      startIncomingCallListener();
      startLiveStreamsBannerListener();
      startPresenceTracking();
      requestAllAppPermissions();
    } else {
      stopPresenceTracking();
      if (chatUnsub) { chatUnsub(); chatUnsub = null; }
  if (chatOtherUserUnsub) { chatOtherUserUnsub(); chatOtherUserUnsub = null; }
      if (window._callListenerUnsub) { window._callListenerUnsub(); window._callListenerUnsub = null; }
      document.body.classList.remove('in-chat');
      document.getElementById('nav')?.classList.add('hidden');
      document.getElementById('mainHeader')?.classList.add('hidden');
      document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'auth'));
    }
  });
} else {
  document.getElementById('authMsg').textContent = "Setup needed: add your Firebase Web App config in app.js before using real accounts.";
}

const $ = id => document.getElementById(id);

window.openCreateAccountModal = function() {
  const m = document.getElementById('createAccountModal');
  if (m) {
    m.classList.remove('hidden');
    m.style.setProperty('display', 'flex', 'important');
  }
  const msg = document.getElementById('modalAuthMsg');
  if (msg) msg.textContent = '';
};

window.closeCreateAccountModal = function() {
  const m = document.getElementById('createAccountModal');
  if (m) {
    m.classList.add('hidden');
    m.style.setProperty('display', 'none', 'important');
  }
};

function bindAuthButtonsDirect() {
  const toggleBtn = document.getElementById('authToggle');
  if (toggleBtn && !toggleBtn.dataset.boundModal) {
    toggleBtn.dataset.boundModal = '1';
    toggleBtn.addEventListener('click', function(ev) {
      ev.preventDefault();
      window.openCreateAccountModal();
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bindAuthButtonsDirect);
} else {
  bindAuthButtonsDirect();
}
setTimeout(bindAuthButtonsDirect, 300);

window.$ = $;

function syncBottomNavVisibility(screenId) {
  const nav = $('nav');
  const isChat = screenId === 'chat';
  document.body.classList.toggle('in-chat', isChat);
  if (!nav) return;
  if (!user || isChat || screenId === 'auth') {
    nav.classList.add('hidden');
  } else {
    nav.classList.remove('hidden');
  }
}

if (window.visualViewport) {
  const onViewportChange = () => {
    if (!document.body.classList.contains('in-chat')) {
      const appEl = $('appRoot');
      if (appEl) { appEl.style.height = ''; appEl.style.transform = ''; }
      return;
    }
    const vv = window.visualViewport;
    const appEl = $('appRoot');
    if (appEl) {
      appEl.style.height = `${vv.height}px`;
      appEl.style.transform = `translateY(${Math.max(0, vv.offsetTop)}px)`;
    }
    const box = $('messages');
    if (box) box.scrollTop = box.scrollHeight;
  };
  window.visualViewport.addEventListener('resize', onViewportChange);
  window.visualViewport.addEventListener('scroll', onViewportChange);
}


window.submitCreateAccountModal = async () => {
  const msgEl = document.getElementById('modalAuthMsg');
  if (!configured) {
    if (msgEl) msgEl.textContent = 'Firebase is not configured yet.';
    return;
  }
  const name = (document.getElementById('modalDisplayName')?.value || '').trim();
  const uname = (document.getElementById('modalUsernameInput')?.value || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  const emailVal = (document.getElementById('modalEmail')?.value || '').trim();
  const passVal = document.getElementById('modalPassword')?.value || '';

  if (name.length < 2) {
    if (msgEl) msgEl.textContent = 'Enter a valid full name.';
    return;
  }
  if (uname.length < 3) {
    if (msgEl) msgEl.textContent = 'Username must be at least 3 characters (letters, numbers, underscores).';
    return;
  }
  if (!emailVal.includes('@')) {
    if (msgEl) msgEl.textContent = 'Enter a valid email address.';
    return;
  }
  if (passVal.length < 8) {
    if (msgEl) msgEl.textContent = 'Use a password with at least 8 characters.';
    return;
  }

  try {
    if (msgEl) msgEl.textContent = 'Creating account...';
    const cred = await createUserWithEmailAndPassword(auth, emailVal, passVal);
    try {
      const unameSnap = await getDocs(query(collection(db, 'users'), where('username', '==', uname), limit(1)));
      if (!unameSnap.empty && unameSnap.docs[0].id !== cred.user.uid) {
        if (msgEl) msgEl.textContent = 'Username @' + uname + ' is already taken. Choose another.';
        return;
      }
    } catch (_) {}
    await setDoc(doc(db, 'users', cred.user.uid), {
      displayName: name,
      username: uname,
      email: emailVal,
      bio: '',
      website: '',
      isPrivate: true,
      createdAt: serverTimestamp()
    });
    window.closeCreateAccountModal();
  } catch (e) {
    if (msgEl) msgEl.textContent = e.message || 'Could not create account.';
  }
};

window.toggleAuth = () => {
  signup = !signup;
  if ($('authSubtitle')) {
    $('authSubtitle').textContent = signup
      ? 'Create an account to see photos and stories from your friends.'
      : 'Log in to see photos and stories from your friends.';
  }
  $('nameField')?.classList.toggle('hidden', !signup);
  if ($('email')) {
    $('email').placeholder = signup ? 'Email address' : 'Email address or Username';
  }
  if ($('password')) {
    $('password').placeholder = signup ? 'Password (min 8 chars)' : 'Password';
  }
  if ($('authSubmitBtn')) {
    $('authSubmitBtn').textContent = signup ? 'Create an account' : 'Log in';
  }
  if ($('authToggle')) {
    $('authToggle').textContent = signup
      ? 'Already have an account? Log in.'
      : "Don't have an account? Create an account.";
  }
  if ($('authMsg')) $('authMsg').textContent = '';
};

window.authAction = async () => {
  const msgEl = $('authMsg');
  if (!configured) { if (msgEl) msgEl.textContent = 'Firebase is not configured yet.'; return; }
  let identifier = ($('email')?.value || '').trim();
  let password = $('password')?.value || '';
  if (!identifier) { if (msgEl) msgEl.textContent = 'Please enter your email address or username.'; return; }
  if (password.length < 8) { if (msgEl) msgEl.textContent = 'Use a password with at least 8 characters.'; return; }
  if (msgEl) msgEl.textContent = 'Logging in...';
  try {
    if (signup) {
      let name = $('displayName').value.trim();
      let uname = $('usernameInput').value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (name.length < 2) throw Error('Enter a valid full name.');
      if (uname.length < 3) throw Error('Username must be at least 3 characters (letters, numbers, underscores).');

      const unameSnap = await getDocs(query(collection(db, 'users'), where('username', '==', uname), limit(1)));
      if (!unameSnap.empty) throw Error('Username @' + uname + ' is already taken. Choose another.');

      let loginEmail = identifier;
      if (!loginEmail.includes('@')) throw Error('Enter a valid email address for registration.');

      let cred = await createUserWithEmailAndPassword(auth, loginEmail, password);
      await setDoc(doc(db, 'users', cred.user.uid), {
        displayName: name,
        username: uname,
        email: loginEmail,
        bio: '',
        website: '',
        isPrivate: true,
        createdAt: serverTimestamp()
      });
    } else {
      let loginEmail = identifier;
      if (!loginEmail.includes('@')) {
        const cleanUname = loginEmail.replace(/^@+/, '').toLowerCase();
        try {
          const qSnap = await getDocs(query(collection(db, 'users'), where('username', '==', cleanUname), limit(1)));
          if (qSnap.empty) throw Error('Username not found. Try logging in with your email address.');
          loginEmail = qSnap.docs[0].data().email;
          if (!loginEmail) throw Error('Please login using your registered email address.');
        } catch (lookupErr) {
          if (String(lookupErr?.code || lookupErr?.message || '').includes('permission')) {
            throw Error('Username lookup blocked by Firestore rules. Please enter your registered Email address to log in.');
          }
          throw lookupErr;
        }
      }
      await signInWithEmailAndPassword(auth, loginEmail, password);
    }
    $('authMsg').textContent = '';
  } catch (e) { $('authMsg').textContent = e.message; }
};

function maskEmailForReset(em) {
  const parts = String(em || '').split('@');
  if (parts.length !== 2) return em;
  const name = parts[0];
  const shown = name.slice(0, Math.min(2, name.length));
  return `${shown}${'*'.repeat(Math.max(2, name.length - shown.length))}@${parts[1]}`;
}

window.openForgotPasswordModal = () => {
  const m = $('forgotPasswordModal');
  if (!m) return;
  const typed = ($('email')?.value || '').trim();
  if ($('fpIdentifierInput')) $('fpIdentifierInput').value = typed;
  if ($('fpStatusMsg')) { $('fpStatusMsg').textContent = ''; $('fpStatusMsg').style.color = '#dc2626'; }
  m.classList.remove('hidden');
  m.style.display = 'flex';
  setTimeout(() => $('fpIdentifierInput')?.focus(), 50);
};

window.closeForgotPasswordModal = () => {
  const m = $('forgotPasswordModal');
  if (!m) return;
  m.classList.add('hidden');
  m.style.display = 'none';
};

window.submitForgotPassword = async () => {
  const inp = $('fpIdentifierInput');
  const msg = $('fpStatusMsg');
  const btn = $('fpSendBtn');
  const raw = (inp?.value || '').trim();
  if (!msg || !btn) return;
  if (!raw) {
    msg.style.color = '#dc2626';
    msg.textContent = 'Please enter your username or email address.';
    return;
  }
  btn.disabled = true;
  btn.textContent = 'Sending...';
  msg.style.color = '#6b7280';
  msg.textContent = 'Finding account & sending verification email...';
  try {
    let targetEmail = raw;
    if (!raw.includes('@')) {
      const cleanUname = raw.replace(/^@+/, '').toLowerCase();
      const qSnap = await getDocs(query(collection(db, 'users'), where('username', '==', cleanUname), limit(1)));
      if (qSnap.empty) {
        throw new Error(`No account found with username @${cleanUname}.`);
      }
      targetEmail = qSnap.docs[0].data()?.email || '';
      if (!targetEmail) {
        throw new Error('No email address is linked to this account.');
      }
    }
    await sendPasswordResetEmail(auth, targetEmail);
    msg.style.color = '#16a34a';
    msg.textContent = `✓ Password reset email sent to ${maskEmailForReset(targetEmail)}! Check your Inbox or Spam folder to set a new password.`;
  } catch (e) {
    msg.style.color = '#dc2626';
    msg.textContent = e?.message || 'Could not send reset email.';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Send Reset Verification';
  }
};

async function enforceBanLockoutIfNeeded(userData) {
  if (!userData || !userData.isBanned || isCurrentUserAdmin()) return false;
  // Auto-unban if temporary ban duration has expired
  if (userData.bannedUntil && userData.bannedUntil !== 'permanent' && Number(userData.bannedUntil) <= Date.now()) {
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        isBanned: false,
        banReason: '',
        banDurationDays: 0,
        banDurationLabel: '',
        bannedUntil: 0,
        unbannedAt: Date.now()
      });
    } catch (_) {}
    return false;
  }
  const durPart = (userData.bannedUntil && userData.bannedUntil !== 'permanent')
    ? `Banned until ${new Date(Number(userData.bannedUntil)).toLocaleDateString()} (${userData.banDurationLabel || 'Temporary'})`
    : 'Permanently Banned';
  const reasonPart = userData.banReason ? `Reason: ${userData.banReason}` : 'Policy violation';
  const fullMsg = `${durPart} — ${reasonPart}`;
  stopPresenceTracking();
  try { await GoogleAuth.signOut(); } catch (_) {}
  try { await signOut(auth); } catch (_) {}
  const msgEl = $('authMsg');
  if (msgEl) msgEl.textContent = `Account suspended — ${fullMsg}`;
  const rEl = $('bannedNoticeReason');
  if (rEl) rEl.textContent = fullMsg;
  $('bannedNoticeModal')?.classList.add('show');
  return true;
}

async function ensureUser() {
  let r = doc(db, 'users', user.uid), s = await getDoc(r);
  if (!s.exists()) {
    const fallbackName = user.displayName || (user.email ? user.email.split('@')[0] : 'Member');
    let baseUname = (user.email ? user.email.split('@')[0] : 'user').toLowerCase().replace(/[^a-z0-9_]/g, '') + Math.floor(Math.random() * 900 + 100);
    await setDoc(r, {
      displayName: fallbackName,
      username: baseUname,
      email: user.email || '',
      photoURL: user.photoURL || '',
      bio: '',
      website: '',
      isPrivate: true,
      createdAt: serverTimestamp()
    });
  } else {
    const uData = s.data() || {};
    if (await enforceBanLockoutIfNeeded(uData)) return false;
    if (user.email && !uData.email) {
      await updateDoc(r, { email: user.email });
    }
  }
  return true;
}

async function loadBlockedSet() {
  if (!user) return;
  try {
    const snap = await getDocs(collection(db, 'users', user.uid, 'blocked'));
    blockedSet = new Set(snap.docs.map(d => d.id));
  } catch (_) { blockedSet = new Set(); }
}

async function loadSavedSet() {
  if (!user) return;
  try {
    const snap = await getDocs(collection(db, 'users', user.uid, 'saved'));
    savedSet = new Set(snap.docs.map(d => d.id));
  } catch (_) { savedSet = new Set(); }
}

let googleAuthInitialized = false;

// FIXED: GoogleAuth.initialize me Web Client ID hi jata hai (serverClientId).
// Android wala ID capacitor.config.json ke androidClientId me jata hai.
// Dono ko mix karne se hi [code: 10] aata tha.
function initNativeGoogleAuth() {
  if (googleAuthInitialized) return;
  try {
    GoogleAuth.initialize({
      clientId: WEB_CLIENT_ID,
      serverClientId: WEB_CLIENT_ID,
      androidClientId: ANDROID_CLIENT_ID,
      scopes: ['profile', 'email'],
      grantOfflineAccess: true
    });
    googleAuthInitialized = true;
  } catch (e) {
    console.warn('GoogleAuth init failed:', e);
  }
}

try {
  if (Capacitor?.isNativePlatform && Capacitor.isNativePlatform()) {
    initNativeGoogleAuth();
  }
} catch (_) {}

window.googleLogin = async () => {
  const msgEl = document.getElementById('authMsg');
  if (msgEl) msgEl.textContent = 'Opening Google Sign-In...';
  try {
    const isNative = Capacitor?.isNativePlatform ? Capacitor.isNativePlatform() : !!window.Capacitor;

    if (isNative) {
      initNativeGoogleAuth();
      const gUser = await GoogleAuth.signIn();
      const idToken = gUser?.authentication?.idToken || gUser?.idToken || null;
      const accessToken = gUser?.authentication?.accessToken || gUser?.accessToken || null;
      if (!idToken && !accessToken) {
        if (msgEl) msgEl.textContent = 'Google se token nahi mila. Dobara try karo.';
        return;
      }
      const cred = GoogleAuthProvider.credential(idToken, accessToken);
      await signInWithCredential(auth, cred);
      if (msgEl) msgEl.textContent = '';
      return;
    }

    const provider2 = new GoogleAuthProvider();
    provider2.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, provider2);
    if (msgEl) msgEl.textContent = '';
  } catch (e) {
    console.warn('Google login failed:', e);
    const errCode = e?.code ? ' [code: ' + e.code + ']' : '';
    const errTxt = String(e?.message || e?.error || JSON.stringify(e) || '');
    let friendly = 'Google Sign-In error: ' + errTxt + errCode;
    if (String(errTxt + errCode).includes('10')) {
      friendly = 'Google Sign-In error [code: 10] - SHA-1 / Android OAuth Client mismatch hai. capacitor.config.json me androidClientId check karo.';
    }
    if (msgEl) msgEl.textContent = friendly;
  }
};

window.stopAllReelsAudio = () => {
  document.querySelectorAll('#reelsList video').forEach(v => {
    try { v.pause(); v.muted = true; } catch (_) {}
  });
  document.querySelectorAll('#reelsList audio.reel-bg-audio').forEach(a => {
    try { a.pause(); } catch (_) {}
  });
  if (typeof window.stopSharedPostAndPreviewAudio === 'function') window.stopSharedPostAndPreviewAudio();
};

let presenceHeartbeatTimer = null;
let chatOtherUserUnsub = null;

function isUserDocActiveNow(ud) {
  if (!ud || ud.isOnline !== true) return false;
  const lastMs = Number(ud.lastActiveMs || 0);
  return lastMs > 0 && (Date.now() - lastMs) < 120000;
}

async function setMyOnlinePresence(online = true) {
  if (!user) return;
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      isOnline: !!online,
      lastActiveMs: Date.now()
    });
  } catch (_) {}
}

function startPresenceTracking() {
  stopPresenceTracking();
  if (!user) return;
  setMyOnlinePresence(true);
  presenceHeartbeatTimer = setInterval(() => {
    if (user && !document.hidden) setMyOnlinePresence(true);
  }, 45000);
}

function stopPresenceTracking() {
  if (presenceHeartbeatTimer) {
    clearInterval(presenceHeartbeatTimer);
    presenceHeartbeatTimer = null;
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopAllReelsAudio();
    setMyOnlinePresence(false);
  } else if (user) {
    setMyOnlinePresence(true);
  }
});
window.addEventListener('pagehide', () => { stopAllReelsAudio(); setMyOnlinePresence(false); });
window.addEventListener('beforeunload', () => { setMyOnlinePresence(false); });
window.addEventListener('blur', stopAllReelsAudio);

let screenHistoryStack = ['feed'];
let lastHomeBackPressTs = 0;
let suppressNextHistoryPush = false;

function showBackToast(msg) {
  let toast = $('backExitToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'backExitToast';
    toast.style.cssText = 'position:fixed;bottom:76px;left:50%;transform:translateX(-50%);background:rgba(24,24,24,0.92);color:#fff;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:700;z-index:95;border:1px solid rgba(255,255,255,0.2);box-shadow:0 6px 20px rgba(0,0,0,0.5);pointer-events:none;transition:opacity .2s ease';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  toast.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.classList.add('hidden'), 200);
  }, 1800);
}

function getCurrentActiveScreenId() {
  const activeSec = document.querySelector('.screen.active');
  return activeSec ? activeSec.id : 'feed';
}

window.handleQuickgramBackButton = () => {
  const nowTs = Date.now();
  if (nowTs - (window._qgLastBackAt || 0) < 350) return;
  window._qgLastBackAt = nowTs;

  // 1. Close topmost open modal/overlay first
  const fpM = $('forgotPasswordModal');
  if (fpM && !fpM.classList.contains('hidden')) {
    window.closeForgotPasswordModal();
    return;
  }
  const createAccM = $('createAccountModal');
  if (createAccM && !createAccM.classList.contains('hidden')) {
    window.closeCreateAccountModal();
    return;
  }
  const qgSheetM = $('qgSheet');
  if (qgSheetM && qgSheetM.classList.contains('show')) {
    qgSheetM.classList.remove('show');
    return;
  }
  if ($('qgIncomingFull')?.classList.contains('show')) {
    $('qgIncomingFull').classList.remove('show');
    return;
  }
  for (const mid of ['liveEndSummaryModal', 'liveEndConfirmModal', 'liveLinksModal', 'liveDetailsModal', 'liveAudienceModal', 'liveCamSettingsModal']) {
    if ($(mid)?.classList.contains('show')) {
      if (mid === 'liveEndSummaryModal') window.closeLiveSummaryModal();
      else $(mid).classList.remove('show');
      return;
    }
  }
  if ($('liveStudioModal')?.classList.contains('show')) {
    stopOrLeaveLiveStream();
    return;
  }
  if ($('liveModal')?.classList.contains('show')) {
    closeLiveModal();
    return;
  }
  if ($('createReelModal')?.classList.contains('show')) {
    closeCreateReelModal();
    return;
  }
  if ($('callOverlay')?.classList.contains('show')) {
    $('callOverlay').classList.remove('show');
    const mini = $('qgMiniCall');
    if (mini) mini.classList.add('show');
    return;
  }
  if ($('storyViewer')?.classList.contains('show')) {
    closeStoryViewer();
    return;
  }
  if ($('storyEditorModal')?.classList.contains('show')) {
    $('storyEditorModal').classList.remove('show');
    return;
  }
  if ($('createStoryModal')?.classList.contains('show')) {
    closeStoryGallery();
    return;
  }

  const openModals = [...document.querySelectorAll('.modal.show')];
  if (openModals.length > 0) {
    const topModal = openModals[openModals.length - 1];
    topModal.classList.remove('show');
    return;
  }

  const currScreen = getCurrentActiveScreenId();
  if (currScreen === 'chat') {
    closeChat();
    return;
  }

  // 2. Any other screen -> back to feed
  if (currScreen !== 'feed') {
    screenHistoryStack = ['feed'];
    suppressNextHistoryPush = true;
    go('feed');
    return;
  }

  // 3. On home feed: require pressing Back twice within 2 seconds to exit/minimize app
  if (nowTs - lastHomeBackPressTs < 2000) {
    lastHomeBackPressTs = 0;
    try {
      if (window.Capacitor?.Plugins?.App && typeof window.Capacitor.Plugins.App.exitApp === 'function') {
        window.Capacitor.Plugins.App.exitApp();
      } else if (window.Capacitor?.Plugins?.App && typeof window.Capacitor.Plugins.App.minimizeApp === 'function') {
        window.Capacitor.Plugins.App.minimizeApp();
      }
    } catch (_) {}
  } else {
    lastHomeBackPressTs = nowTs;
    showBackToast('Press back again to exit Quickgram');
  }
};

window.go = id => {
  if (id !== 'reels') stopAllReelsAudio();
  if ($('storyViewer')?.classList.contains('show')) closeStoryViewer();
  if (id !== 'chat' && chatUnsub) { chatUnsub(); chatUnsub = null; }

  const prevActive = getCurrentActiveScreenId();
  if (!suppressNextHistoryPush && id !== 'auth') {
    if (id === 'feed') {
      screenHistoryStack = ['feed'];
    } else if (prevActive !== id) {
      if (screenHistoryStack[screenHistoryStack.length - 1] !== id) {
        screenHistoryStack.push(id);
      }
    }
  }
  suppressNextHistoryPush = false;

  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  const navOrder = ['feed', 'reels', 'inbox', 'discover', 'profile'];
  document.querySelectorAll('.tab').forEach((t, i) => t.classList.toggle('active', navOrder[i] === id));
  syncBottomNavVisibility(id);
  if ($('appRoot') && id !== 'chat') {
    $('appRoot').style.height = '';
    $('appRoot').style.transform = '';
  }
  $('mainHeader').classList.toggle('hidden', id !== 'feed');
  if (id === 'feed') { autoPublishDueScheduledPosts(); loadStories(); loadFeed(); }
  if (id === 'discover') { searchUsers(); loadExplore(); }
  if (id === 'inbox') loadChats();
  if (id === 'profile') loadProfile();
  if (id === 'notifications') { loadRequests(); loadActivity(); }
  if (id === 'reels') loadReels();
  if (id === 'settings') { syncAdminControlsVisibility(); syncSubscriptionUI(); }
  if (typeof window.qgRefreshIncomingVisibility === 'function') window.qgRefreshIncomingVisibility();
};

window.logout = async () => {
  stopPresenceTracking();
  await setMyOnlinePresence(false);
  try { await GoogleAuth.signOut(); } catch (_) {}
  await signOut(auth);
};

function compressImage(file, maxDim, quality, cb) {
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let w = img.width, h = img.height;
      if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
      else if (h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      cb(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function formatLinkifiedText(raw) {
  let s = esc(raw || '');
  s = s.replace(/(^|\s)#([a-zA-Z0-9_]+)/g, '$1<span class="qg-link-tag" onclick="event.stopPropagation();openHashtagExplore(\'$2\')">#$2</span>');
  s = s.replace(/(^|\s)@([a-zA-Z0-9_.]+)/g, '$1<span class="qg-link-tag" onclick="event.stopPropagation();openUserProfileByUsername(\'$2\')">@$2</span>');
  return s;
}

window.openUserProfileByUsername = async uname => {
  const clean = String(uname || '').replace(/^@+/, '').trim().toLowerCase();
  if (!clean) return;
  try {
    const qSnap = await getDocs(query(collection(db, 'users'), where('username', '==', clean), limit(1)));
    if (!qSnap.empty) { openUserProfile(qSnap.docs[0].id); return; }
  } catch (_) {}
  go('discover');
  if ($('searchBox')) { $('searchBox').value = clean; searchUsers(); }
};

window.openHashtagExplore = tag => {
  const clean = String(tag || '').replace(/^#+/, '').trim();
  go('discover');
  if ($('searchBox')) {
    $('searchBox').value = '#' + clean;
    searchUsers();
  }
};

window.renderCarouselCreateStrip = () => {
  const strip = $('carouselCreateStrip');
  const mainImg = $('photoPreview');
  const wrap = $('photoPreviewWrap');
  if (!strip || !wrap || !mainImg) return;
  if (!selectedPostImages.length) {
    wrap.classList.add('hidden');
    strip.classList.add('hidden');
    strip.innerHTML = '';
    mainImg.src = '';
    selectedImageData = '';
    return;
  }
  selectedImageData = selectedPostImages[0];
  mainImg.src = selectedImageData;
  wrap.classList.remove('hidden');
  if (selectedPostImages.length > 1) {
    strip.classList.remove('hidden');
    strip.innerHTML = selectedPostImages.map((src, i) => `
      <div class="qg-carousel-thumb" onclick="if($('photoPreview'))$('photoPreview').src='${src}'">
        <img src="${src}" alt="Slide ${i + 1}">
        <button type="button" onclick="event.stopPropagation();removeCarouselPhoto(${i})">✕</button>
      </div>
    `).join('');
  } else {
    strip.classList.add('hidden');
    strip.innerHTML = '';
  }
};

window.removeCarouselPhoto = idx => {
  selectedPostImages.splice(idx, 1);
  renderCarouselCreateStrip();
};

window.handlePhotoSelect = event => {
  const files = [...(event.target.files || [])].slice(0, 10);
  event.target.value = '';
  if (!files.length) return;
  if (files.length === 1 && typeof window.openUnifiedStudioWithFile === 'function') {
    window.openUnifiedStudioWithFile(files[0], 'post');
    return;
  }
  $('postMsg').textContent = `Preparing ${files.length} photo(s)...`;
  Promise.all(files.map(f => new Promise(res => compressImage(f, 1080, 0.9, url => res(url)))))
    .then(urls => {
      selectedPostImages = urls.filter(Boolean);
      $('postMsg').textContent = '';
      renderCarouselCreateStrip();
    });
};

window.clearPhoto = () => {
  selectedImageData = '';
  selectedPostImages = [];
  if ($('photoInput')) $('photoInput').value = '';
  if ($('photoPreview')) $('photoPreview').src = '';
  if ($('carouselCreateStrip')) { $('carouselCreateStrip').innerHTML = ''; $('carouselCreateStrip').classList.add('hidden'); }
  $('photoPreviewWrap')?.classList.add('hidden');
};

window.openEditProfile = async () => {
  const s = await getDoc(doc(db, 'users', user.uid));
  const d = s.data() || {};
  const name = d.displayName || user.displayName || '';
  const photo = d.photoURL || user.photoURL || '';
  $('editNameInput').value = name;
  $('editUsernameInput').value = d.username || '';
  if ($('editPronounsInput')) $('editPronounsInput').value = d.pronouns || '';
  $('editBioInput').value = d.bio || '';
  if ($('editBioCount')) $('editBioCount').textContent = `${(d.bio || '').length}/150`;
  $('editLinkInput').value = d.website || '';
  if ($('editGenderInput')) $('editGenderInput').value = d.gender || '';
  const avPrev = $('editAvatarPreview');
  if (avPrev) {
    const ch = esc((name || 'Q')[0].toUpperCase());
    avPrev.innerHTML = photo ? `<img src="${esc(photo)}" alt="${ch}" onerror="const p=this.parentElement;this.remove();if(p)p.textContent='${ch}'">` : ch;
  }
  selectedAvatarData = '';
  $('editProfileModal').classList.add('show');
};

window.handleAvatarSelect = event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    initCropper(e.target.result, 'avatar');
  };
  reader.readAsDataURL(file);
};

window.saveProfile = async () => {
  const newName = $('editNameInput').value.trim();
  const newUname = $('editUsernameInput').value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  const newBio = $('editBioInput').value.trim();
  const newLink = $('editLinkInput').value.trim();
  const newPronouns = ($('editPronounsInput')?.value || '').trim();
  const newGender = ($('editGenderInput')?.value || '').trim();
  if (newName.length < 2) { alert('Name must be at least 2 characters.'); return; }
  if (newUname.length < 3) { alert('Username must be at least 3 characters.'); return; }
  $('saveProfileBtn').disabled = true;
  try {
    const curr = await getDoc(doc(db, 'users', user.uid));
    if (curr.data()?.username !== newUname) {
      const unameSnap = await getDocs(query(collection(db, 'users'), where('username', '==', newUname), limit(1)));
      if (!unameSnap.empty) throw Error('Username @' + newUname + ' is already taken.');
    }
    const updateData = {
      displayName: newName,
      username: newUname,
      bio: newBio,
      website: newLink,
      pronouns: newPronouns,
      gender: newGender
    };
    if (selectedAvatarData) updateData.photoURL = selectedAvatarData;
    await updateDoc(doc(db, 'users', user.uid), updateData);
    $('editProfileModal').classList.remove('show');
    if (typeof window.qgToast === 'function') window.qgToast('Profile updated ✓');
    await loadProfile();
  } catch (e) { alert(e.message); }
  finally { $('saveProfileBtn').disabled = false; }
};

window.shareOwnProfile = () => {
  const name = $('myName').textContent || 'Quickgram';
  if (navigator.share) navigator.share({ title: name + ' on Quickgram', text: 'Follow me on Quickgram!' });
  else alert('Profile: ' + name + ' on Quickgram');
};

function avatarHtml(photoURL, name, cls = 'avatar') {
  const ch = esc((name || 'Q').trim()[0]?.toUpperCase() || 'Q');
  return photoURL
    ? `<div class="${cls}"><img src="${esc(photoURL)}" alt="${ch}" onerror="const p=this.parentElement;this.remove();if(p)p.textContent='${ch}'"></div>`
    : `<div class="${cls}">${ch}</div>`;
}

let selectedStoryMediaType = 'image';
let selectedStoryVideoData = '';
let selectedStoryVideoFile = null;
let storyVideoMuted = false;
let storyVidTrimStart = 0;
let storyVidTrimEnd = 15;
let storyVidDuration = 15;
let storyVidSpeed = 1;
let storyEditorMusicEl = null;
let selectedStoryFilterCss = 'none';
let selectedStoryFilterName = 'Normal';

function isVideoFile(file) {
  if (!file) return false;
  if (file.type && String(file.type).toLowerCase().startsWith('video/')) return true;
  return /\.(mp4|mov|webm|mkv|m4v|3gp|avi)$/i.test(file.name || '');
}

function getMusicTasteMap() {
  try {
    return JSON.parse(localStorage.getItem('qg_music_taste_' + (user?.uid || 'anon')) || '{}') || {};
  } catch (_) {
    return {};
  }
}

function recordMusicTasteSignal(audioId = '', title = '', artist = '', weight = 1) {
  try {
    const key = 'qg_music_taste_' + (user?.uid || 'anon');
    const map = getMusicTasteMap();
    const w = Math.max(1, Number(weight) || 1);
    if (audioId) map['id:' + audioId] = (map['id:' + audioId] || 0) + w * 2;
    const cleanArtist = String(artist || '').trim().toLowerCase();
    if (cleanArtist && cleanArtist !== 'quickgram music') {
      map['art:' + cleanArtist] = (map['art:' + cleanArtist] || 0) + w * 1.5;
    }
    String(title || '').toLowerCase().split(/\s+/).filter(t => t.length >= 3).forEach(tok => {
      map['tok:' + tok] = (map['tok:' + tok] || 0) + w * 0.6;
    });
    localStorage.setItem(key, JSON.stringify(map));
  } catch (_) {}
}

function rankTracksPersonalizedForUser(tracks = []) {
  const map = getMusicTasteMap();
  const uidStr = String(user?.uid || 'guest');
  let uidHash = 0;
  for (let i = 0; i < uidStr.length; i++) uidHash = ((uidHash * 31) + uidStr.charCodeAt(i)) >>> 0;
  return tracks.map(t => {
    let score = 0;
    if (t.audioId && map['id:' + t.audioId]) score += map['id:' + t.audioId];
    const art = String(t.artist || '').trim().toLowerCase();
    if (art && map['art:' + art]) score += map['art:' + art];
    String(t.title || '').toLowerCase().split(/\s+/).filter(w => w.length >= 3).forEach(tok => {
      if (map['tok:' + tok]) score += map['tok:' + tok];
    });
    const uses = Number(t.usesCount || 0);
    score += Math.min(8, uses * 0.4);
    const trackSeed = String(t.audioId || t.title || '').split('').reduce((a, ch) => ((a * 17) + ch.charCodeAt(0)) >>> 0, 7);
    const personalTie = ((trackSeed ^ uidHash) % 97) / 1000;
    return { ...t, _personalScore: score + personalTie };
  }).sort((a, b) => (b._personalScore - a._personalScore) || (b.createdMs - a.createdMs));
}

function stopStoryEditorBgMusic() {
  if (storyEditorMusicEl) {
    try { storyEditorMusicEl.pause(); storyEditorMusicEl.currentTime = 0; } catch (_) {}
    storyEditorMusicEl = null;
  }
}

function playStoryEditorBgMusic() {
  stopStoryEditorBgMusic();
  if (!selectedStoryMusicUrl || !$('storyEditorModal')?.classList.contains('show')) return;
  const a = new Audio(selectedStoryMusicUrl);
  a.loop = true;
  attachLoopedMusicRange(a, Number(selectedStoryMusicStartSec || 0), Number(selectedStoryMusicDurationSec || 15));
  storyEditorMusicEl = a;
  a.play().catch(() => {});
}
let selectedStoryMusic = '';
let selectedStoryMusicUrl = '';
let selectedStoryMusicId = '';
let selectedStoryMusicStartSec = 0;
let selectedStoryMusicDurationSec = 15;
let selectedStoryMusicStyle = 'card'; // 'card' | 'disc' | 'pill' | 'none'
let selectedStoryMusicPos = { x: 50, y: 24 };
let selectedStoryMusicScale = 1;
let selectedStoryInteractive = null; // { type: 'poll'|'quiz'|'question'|'slider', question, options, correctIdx, emoji }

function renderStoryFloatingMusicHtml(trackLabel = '', style = 'card', isEditor = false) {
  if (!trackLabel) return '';
  const parts = String(trackLabel).split(' — ');
  const songTitle = esc((parts[0] || trackLabel).trim());
  const songArtist = esc((parts[1] || 'Quickgram Music').trim());
  if (style === 'none') {
    return isEditor
      ? `<div class="se-sticker-badge" style="font-size:11px;padding:5px 10px;opacity:0.85">🎵 Top Ticker Only (tap style)</div>`
      : '';
  }
  if (style === 'disc') {
    return `
      <div class="sf-music-disc-box">
        <div class="sf-vinyl"></div>
        <div class="sf-disc-marquee"><span class="sv-marquee-inner" style="padding-left:0">🎵 ${songTitle} • ${songArtist} &nbsp;&nbsp;&nbsp; 🎵 ${songTitle} • ${songArtist}</span></div>
        <div class="xs" style="opacity:.75">${songArtist}</div>
      </div>`;
  }
  if (style === 'pill') {
    return `<div class="se-sticker-badge" style="display:flex;align-items:center;gap:7px;white-space:nowrap"><span>🎵</span><span>${songTitle} — ${songArtist}</span></div>`;
  }
  // default: 'card' (Album Photo/Art + Details + Equalizer)
  return `
    <div class="sf-music-card">
      <div class="sf-music-art">🎵</div>
      <div style="min-width:0;flex:1">
        <div style="font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${songTitle}</div>
        <div style="font-size:11px;opacity:.78;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${songArtist}</div>
      </div>
      <div class="sf-eq"><span></span><span></span><span></span></div>
    </div>`;
}

window.cycleStoryMusicStickerStyle = () => {
  if (!selectedStoryMusic) return;
  const order = ['card', 'disc', 'pill', 'none'];
  const idx = order.indexOf(selectedStoryMusicStyle);
  selectedStoryMusicStyle = order[(idx + 1) % order.length];
  syncStoryBadges();
  const labels = { card: '🖼 Album Card', disc: '💿 Spinning Disc', pill: '🎵 Floating Pill', none: '🚫 Top Ticker Only' };
  if (typeof window.qgToast === 'function') window.qgToast(`Music style: ${labels[selectedStoryMusicStyle]}`);
};

function applyStoryMusicFloatTransform(el, pos = selectedStoryMusicPos, scale = selectedStoryMusicScale) {
  if (!el) return;
  const x = Number(pos?.x ?? 50);
  const y = Number(pos?.y ?? 24);
  const sc = Math.max(0.55, Math.min(2.2, Number(scale || 1)));
  el.style.left = x + '%';
  el.style.top = y + '%';
  el.style.transform = `translate(-50%,-50%) scale(${sc})`;
}

function bindStoryMusicFloatDrag() {
  const el = $('seMusicOverlay');
  const wrap = document.querySelector('#storyEditorModal .se-canvas-wrap');
  if (!el || !wrap || el._dragBound) return;
  el._dragBound = true;
  let dragging = false, moved = false, startX = 0, startY = 0, baseX = 50, baseY = 24;
  let pinchStartDist = 0, pinchStartScale = 1;

  const getTouchDist = touches => Math.hypot(
    touches[0].clientX - touches[1].clientX,
    touches[0].clientY - touches[1].clientY
  );

  el.addEventListener('touchstart', e => {
    e.stopPropagation();
    if (e.touches.length >= 2) {
      dragging = false;
      moved = true;
      pinchStartDist = getTouchDist(e.touches);
      pinchStartScale = selectedStoryMusicScale || 1;
    } else if (e.touches.length === 1) {
      pinchStartDist = 0;
      dragging = true;
      moved = false;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      baseX = selectedStoryMusicPos.x;
      baseY = selectedStoryMusicPos.y;
    }
  }, { passive: true });

  el.addEventListener('touchmove', e => {
    if (!$('storyEditorModal')?.classList.contains('show')) return;
    if (e.touches.length >= 2 && pinchStartDist > 0) {
      e.preventDefault();
      e.stopPropagation();
      const d = getTouchDist(e.touches);
      selectedStoryMusicScale = Number(Math.max(0.55, Math.min(2.2, pinchStartScale * (d / pinchStartDist))).toFixed(2));
      applyStoryMusicFloatTransform(el);
    } else if (e.touches.length === 1 && dragging) {
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      const r = wrap.getBoundingClientRect();
      const nx = Math.max(8, Math.min(92, baseX + (dx / Math.max(r.width, 1)) * 100));
      const ny = Math.max(10, Math.min(88, baseY + (dy / Math.max(r.height, 1)) * 100));
      selectedStoryMusicPos = { x: Number(nx.toFixed(1)), y: Number(ny.toFixed(1)) };
      applyStoryMusicFloatTransform(el);
    }
  }, { passive: false });

  el.addEventListener('touchend', () => {
    pinchStartDist = 0;
    if (moved) {
      el._suppressNextClick = true;
      setTimeout(() => { el._suppressNextClick = false; }, 140);
    }
    dragging = false;
  });

  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    e.stopPropagation();
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    baseX = selectedStoryMusicPos.x;
    baseY = selectedStoryMusicPos.y;
  });
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || !dragging || !$('storyEditorModal')?.classList.contains('show')) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
    if (!moved) return;
    const r = wrap.getBoundingClientRect();
    const nx = Math.max(8, Math.min(92, baseX + (dx / Math.max(r.width, 1)) * 100));
    const ny = Math.max(10, Math.min(88, baseY + (dy / Math.max(r.height, 1)) * 100));
    selectedStoryMusicPos = { x: Number(nx.toFixed(1)), y: Number(ny.toFixed(1)) };
    applyStoryMusicFloatTransform(el);
  });
  window.addEventListener('pointerup', e => {
    if (e.pointerType === 'touch' || !dragging) return;
    dragging = false;
    if (moved) {
      el._suppressNextClick = true;
      setTimeout(() => { el._suppressNextClick = false; }, 140);
    }
  });
  el.addEventListener('wheel', e => {
    e.preventDefault();
    e.stopPropagation();
    selectedStoryMusicScale = Number(Math.max(0.55, Math.min(2.2, (selectedStoryMusicScale || 1) + (e.deltaY < 0 ? 0.08 : -0.08))).toFixed(2));
    applyStoryMusicFloatTransform(el);
  }, { passive: false });
}
let selectedStoryMention = '';
let storyAiLabelEnabled = false;
let storyAudienceMode = 'followers';

let selectedPostMusic = { id: '', title: '', artist: '', url: '', startSec: 0, durSec: 30 };
let selectedReelAudioStartSec = 0, selectedReelAudioDurSec = 30;
let activeStoryAudioEl = null;
let activePostAudioEl = null;
let activePostAudioId = '';
let activeLibraryPreviewEl = null;
let activeLibraryPreviewUrl = '';
let activeLibraryPreviewBtn = null;

function fmtMmSs(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function attachLoopedMusicRange(audioEl, startSec = 0, durSec = 30) {
  if (!audioEl) return;
  const start = Math.max(0, Number(startSec) || 0);
  const dur = Math.max(5, Number(durSec) || 30);
  const end = start + dur;
  const seekToStart = () => {
    try {
      const target = (isFinite(audioEl.duration) && audioEl.duration > 1 && start >= audioEl.duration) ? 0 : start;
      audioEl.currentTime = target;
    } catch (_) {}
  };
  audioEl.addEventListener('loadedmetadata', seekToStart, { once: true });
  seekToStart();
  audioEl.addEventListener('timeupdate', () => {
    if (audioEl.currentTime < start - 0.3 || audioEl.currentTime >= end) {
      seekToStart();
    }
  });
}

let mcwState = null;

function renderMcwWaveformBars(totalDur) {
  const wrap = $('mcwWaveWrap');
  if (!wrap) return;
  const barCount = 46;
  const seedHeights = [];
  for (let i = 0; i < barCount; i++) {
    const h = 24 + Math.round(Math.abs(Math.sin(i * 0.63 + 1.1) * 32 + Math.cos(i * 1.15) * 16));
    seedHeights.push(Math.min(62, Math.max(16, h)));
  }
  const existingBox = $('mcwWindowBox');
  wrap.innerHTML = seedHeights.map((h, i) => `<div class="mcw-bar" data-idx="${i}" style="height:${h}px"></div>`).join('') + '<div id="mcwWindowBox" class="mcw-window-box"></div>';
  bindMcwWaveformDrag();
  updateMcwHighlightUI(totalDur);
}

function updateMcwHighlightUI(totalDurOverride = null) {
  if (!mcwState) return;
  const total = Math.max(mcwState.clipSec, Number(totalDurOverride || mcwState.totalDur) || 60);
  const start = Math.max(0, Math.min(total - mcwState.clipSec, mcwState.startSec));
  mcwState.startSec = start;
  const leftPct = (start / total) * 100;
  const widthPct = Math.min(100 - leftPct, Math.max(8, (mcwState.clipSec / total) * 100));
  const winBox = $('mcwWindowBox');
  if (winBox) {
    winBox.style.left = `${leftPct}%`;
    winBox.style.width = `${widthPct}%`;
  }
  const wrap = $('mcwWaveWrap');
  if (wrap) {
    const bars = wrap.querySelectorAll('.mcw-bar');
    bars.forEach((b, i) => {
      const pct = (i / Math.max(1, bars.length - 1)) * 100;
      b.classList.toggle('in-win', pct >= leftPct && pct <= leftPct + widthPct);
    });
  }
  if ($('mcwRangeLbl')) $('mcwRangeLbl').textContent = `${fmtMmSs(start)} – ${fmtMmSs(start + mcwState.clipSec)}`;
  if ($('mcwStartTimeLbl')) $('mcwStartTimeLbl').textContent = fmtMmSs(start);
  if ($('mcwTotalTimeLbl')) $('mcwTotalTimeLbl').textContent = fmtMmSs(total);
  const slider = $('mcwOffsetSlider');
  if (slider) {
    slider.max = String(Math.max(0, Number((total - mcwState.clipSec).toFixed(1))));
    slider.value = String(Number(start.toFixed(1)));
  }
}

function bindMcwWaveformDrag() {
  const wrap = $('mcwWaveWrap');
  if (!wrap || wrap._mcwBound) return;
  wrap._mcwBound = true;
  let dragging = false;
  const moveAt = clientX => {
    if (!mcwState) return;
    const r = wrap.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(r.width, 1)));
    const maxStart = Math.max(0, mcwState.totalDur - mcwState.clipSec);
    setMusicClipStartSec(Math.min(maxStart, frac * mcwState.totalDur));
  };
  wrap.addEventListener('pointerdown', e => { dragging = true; moveAt(e.clientX); });
  window.addEventListener('pointermove', e => { if (dragging && $('musicClipWindowModal')?.classList.contains('show')) moveAt(e.clientX); });
  window.addEventListener('pointerup', () => { dragging = false; });
}

window.setMcwMusicStyle = style => {
  selectedStoryMusicStyle = style || 'card';
  if (mcwState) mcwState.musicStyle = selectedStoryMusicStyle;
  document.querySelectorAll('#mcwStyleRow .mcw-style-pill').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-mstyle') === selectedStoryMusicStyle);
  });
};

window.openMusicClipWindow = ({ audioId = '', title = 'Song', artist = '', url = '', defaultDur = 30, startSec = 0, showStylePicker = false, musicStyle = 'card', onConfirm = null }) => {
  if (!url) {
    if (onConfirm) onConfirm({ audioId, title, artist, url, startSec: 0, clipSec: defaultDur, musicStyle });
    return;
  }
  window.stopSharedPostAndPreviewAudio();
  closeMusicClipWindow(true);
  const aud = new Audio(url);
  mcwState = {
    audioId, title, artist, url,
    clipSec: defaultDur === 15 ? 15 : 30,
    startSec: Number(startSec) || 0,
    totalDur: 60,
    musicStyle: musicStyle || selectedStoryMusicStyle || 'card',
    audio: aud,
    onConfirm
  };
  if ($('mcwTrackTitle')) $('mcwTrackTitle').textContent = title;
  if ($('mcwTrackArtist')) $('mcwTrackArtist').textContent = artist || 'Quickgram Music';
  $('mcwDur15')?.classList.toggle('active', mcwState.clipSec === 15);
  $('mcwDur30')?.classList.toggle('active', mcwState.clipSec === 30);
  const styleRow = $('mcwStyleRow');
  if (styleRow) {
    styleRow.classList.toggle('hidden', !showStylePicker);
    if (showStylePicker) window.setMcwMusicStyle(mcwState.musicStyle);
  }
  if ($('mcwPlayBtn')) $('mcwPlayBtn').textContent = '❚❚ Pause';

  renderMcwWaveformBars(60);
  $('musicClipWindowModal')?.classList.add('show');

  aud.addEventListener('loadedmetadata', () => {
    if (!mcwState || mcwState.audio !== aud) return;
    const realDur = (isFinite(aud.duration) && aud.duration > 2) ? aud.duration : 60;
    mcwState.totalDur = realDur;
    if (realDur < mcwState.clipSec) mcwState.clipSec = Math.max(5, Math.floor(realDur));
    updateMcwHighlightUI(realDur);
    try { aud.currentTime = mcwState.startSec; } catch (_) {}
  });
  aud.addEventListener('timeupdate', () => {
    if (!mcwState || mcwState.audio !== aud) return;
    if (aud.currentTime >= mcwState.startSec + mcwState.clipSec || aud.currentTime < mcwState.startSec - 0.4) {
      try { aud.currentTime = mcwState.startSec; } catch (_) {}
    }
  });
  aud.play().catch(() => {
    if ($('mcwPlayBtn')) $('mcwPlayBtn').textContent = '▶ Play';
  });
};

window.setMusicClipDuration = sec => {
  if (!mcwState) return;
  mcwState.clipSec = Math.min(mcwState.totalDur || 30, Number(sec) === 15 ? 15 : 30);
  $('mcwDur15')?.classList.toggle('active', Number(sec) === 15);
  $('mcwDur30')?.classList.toggle('active', Number(sec) !== 15);
  updateMcwHighlightUI();
  if (mcwState.audio) {
    try { mcwState.audio.currentTime = mcwState.startSec; } catch (_) {}
  }
};

window.setMusicClipStartSec = val => {
  if (!mcwState) return;
  const maxStart = Math.max(0, (mcwState.totalDur || 60) - mcwState.clipSec);
  mcwState.startSec = Math.max(0, Math.min(maxStart, Number(val) || 0));
  updateMcwHighlightUI();
  if (mcwState.audio) {
    try {
      mcwState.audio.currentTime = mcwState.startSec;
      if (mcwState.audio.paused) {
        mcwState.audio.play().catch(() => {});
        if ($('mcwPlayBtn')) $('mcwPlayBtn').textContent = '❚❚ Pause';
      }
    } catch (_) {}
  }
};

window.toggleMusicClipPlay = () => {
  if (!mcwState || !mcwState.audio) return;
  if (mcwState.audio.paused) {
    mcwState.audio.play().catch(() => {});
    if ($('mcwPlayBtn')) $('mcwPlayBtn').textContent = '❚❚ Pause';
  } else {
    mcwState.audio.pause();
    if ($('mcwPlayBtn')) $('mcwPlayBtn').textContent = '▶ Play';
  }
};

window.closeMusicClipWindow = (silent = false) => {
  if (mcwState?.audio) {
    try { mcwState.audio.pause(); mcwState.audio.currentTime = 0; } catch (_) {}
  }
  mcwState = null;
  if (!silent) $('musicClipWindowModal')?.classList.remove('show');
};

window.confirmMusicClipWindow = () => {
  if (!mcwState) { $('musicClipWindowModal')?.classList.remove('show'); return; }
  const payload = {
    audioId: mcwState.audioId,
    title: mcwState.title,
    artist: mcwState.artist,
    url: mcwState.url,
    startSec: Number(mcwState.startSec.toFixed(1)),
    clipSec: mcwState.clipSec,
    musicStyle: mcwState.musicStyle || selectedStoryMusicStyle || 'card'
  };
  const cb = mcwState.onConfirm;
  closeMusicClipWindow(false);
  if (cb) cb(payload);
};

window.stopSharedPostAndPreviewAudio = () => {
  if (activeLibraryPreviewEl) {
    try { activeLibraryPreviewEl.pause(); activeLibraryPreviewEl.currentTime = 0; } catch (_) {}
    if (activeLibraryPreviewBtn) activeLibraryPreviewBtn.textContent = '▶';
    activeLibraryPreviewEl = null; activeLibraryPreviewUrl = ''; activeLibraryPreviewBtn = null;
  }
  if (activePostAudioEl) {
    try { activePostAudioEl.pause(); activePostAudioEl.currentTime = 0; } catch (_) {}
    document.querySelectorAll('.post-music-play').forEach(b => { b.textContent = '▶ Play'; });
    activePostAudioEl = null; activePostAudioId = '';
  }
};

function stopStoryBgAudio() {
  if (activeStoryAudioEl) {
    try { activeStoryAudioEl.pause(); activeStoryAudioEl.currentTime = 0; } catch (_) {}
    activeStoryAudioEl = null;
  }
  $('svMusicPill')?.classList.add('hidden');
  $('svTopMusicMarquee')?.classList.add('hidden');
  $('svFloatingMusic')?.classList.add('hidden');
}

window.toggleSharedAudioPreview = (url, btn) => {
  if (!url) return;
  if (activeLibraryPreviewEl && activeLibraryPreviewUrl === url) {
    window.stopSharedPostAndPreviewAudio();
    return;
  }
  window.stopSharedPostAndPreviewAudio();
  const a = new Audio(url);
  a.loop = true;
  activeLibraryPreviewEl = a;
  activeLibraryPreviewUrl = url;
  activeLibraryPreviewBtn = btn || null;
  if (btn) btn.textContent = '❚❚';
  a.play().catch(() => { if (btn) btn.textContent = '▶'; });
};

async function fetchQuickgramMusicLibrary() {
  try {
    const snap = await getDocs(query(collection(db, 'audioTracks'), limit(80)));
    return snap.docs
      .map(d => {
        const t = d.data() || {};
        return {
          audioId: d.id,
          title: t.title || 'Untitled Track',
          artist: t.artist || t.creatorName || 'Quickgram Music',
          audioUrl: t.audioUrl || t.audioData || '',
          isAdminTrack: !!t.isAdminTrack,
          createdMs: t.createdAt?.seconds ? t.createdAt.seconds * 1000 : Number(t.createdAtMs || 0)
        };
      })
      .filter(t => !!t.audioUrl)
      .sort((a, b) => (Number(b.isAdminTrack) - Number(a.isAdminTrack)) || (b.createdMs - a.createdMs));
  } catch (_) {
    return [];
  }
}

function getCloseFriendsSet() {
  try {
    const arr = JSON.parse(localStorage.getItem('qg_close_friends') || '[]');
    return new Set((Array.isArray(arr) ? arr : []).map(x => typeof x === 'string' ? x : x?.uid).filter(Boolean));
  } catch (_) {
    return new Set();
  }
}

async function syncCloseFriendsToFirestore(listArr) {
  try { localStorage.setItem('qg_close_friends', JSON.stringify(listArr || [])); } catch (_) {}
  if (!user) return;
  try {
    const uids = (listArr || []).map(x => typeof x === 'string' ? x : x?.uid).filter(Boolean);
    await updateDoc(doc(db, 'users', user.uid), { closeFriendsUids: uids });
  } catch (_) {}
}

window.toggleViewedCloseFriend = async () => {
  if (!viewedUserId || !user) return;
  let arr = [];
  try { arr = JSON.parse(localStorage.getItem('qg_close_friends') || '[]'); } catch (_) { arr = []; }
  const idx = arr.findIndex(x => (typeof x === 'string' ? x : x?.uid) === viewedUserId);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push({ uid: viewedUserId, name: viewedUserName || 'Friend' });
  await syncCloseFriendsToFirestore(arr);
  const cfBtn = $('upCloseFriendBtn');
  const isNowCF = idx < 0;
  if (cfBtn) {
    cfBtn.textContent = isNowCF ? '💚 Close Friend' : '💚';
    cfBtn.classList.toggle('active-state', isNowCF);
  }
  if (typeof window.qgToast === 'function') window.qgToast(isNowCF ? 'Added to Close Friends 💚' : 'Removed from Close Friends');
};

window.qgOpenCloseFriends = async () => {
  if (!user) return;
  const openList = async () => {
    const [uSnap, folSnap] = await Promise.all([
      getDocs(query(collection(db, 'users'), limit(80))),
      getDocs(collection(db, 'users', user.uid, 'followers')).catch(() => ({ docs: [] }))
    ]);
    const cfSet = getCloseFriendsSet();
    const folIds = new Set(folSnap.docs.map(d => d.id));
    const users = uSnap.docs
      .map(d => ({ uid: d.id, ...d.data() }))
      .filter(u => u.uid !== user.uid && !blockedSet.has(u.uid))
      .sort((a, b) => (Number(cfSet.has(b.uid)) - Number(cfSet.has(a.uid))) || (Number(folIds.has(b.uid)) - Number(folIds.has(a.uid))));

    const rowsHtml = users.slice(0, 40).map(u => {
      const added = cfSet.has(u.uid);
      return `<div class="row" style="padding:8px 4px;border-bottom:1px solid var(--line)">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
          ${avatarHtml(u.photoURL, u.displayName)}
          <div style="min-width:0"><b>${esc(u.displayName || 'Member')}</b><div class="xs muted">${u.username ? '@' + esc(u.username) : ''}</div></div>
        </div>
        <button type="button" class="${added ? 'btn qg-btn-green' : 'btn2'}" style="padding:6px 12px;font-size:12px" onclick="toggleCfFromManager('${esc(u.uid)}', '${esc(u.displayName || 'Friend').replace(/'/g, "\\'")}', this)">${added ? '💚 Added' : 'Add'}</button>
      </div>`;
    }).join('') || '<div class="muted small" style="padding:14px;text-align:center">No users found.</div>';

    window.qgOpenSheet?.('Close Friends 💚', `<p class="muted small" style="margin:0 0 10px">Only Close Friends can view your green-ring stories.</p><div style="max-height:52vh;overflow-y:auto">${rowsHtml}</div>`);
  };
  openList();
};

window.toggleCfFromManager = async (uid, name, btn) => {
  let arr = [];
  try { arr = JSON.parse(localStorage.getItem('qg_close_friends') || '[]'); } catch (_) { arr = []; }
  const idx = arr.findIndex(x => (typeof x === 'string' ? x : x?.uid) === uid);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push({ uid, name });
  await syncCloseFriendsToFirestore(arr);
  const added = idx < 0;
  if (btn) {
    btn.className = added ? 'btn qg-btn-green' : 'btn2';
    btn.textContent = added ? '💚 Added' : 'Add';
  }
  if (typeof window.qgToast === 'function') window.qgToast(added ? 'Added to Close Friends 💚' : 'Removed from Close Friends');
};

window.toggleStoryAudienceMode = () => {
  storyAudienceMode = (storyAudienceMode === 'close_friends') ? 'followers' : 'close_friends';
  [$('seAudienceBtn'), $('seAudienceBtn2')].forEach(btn => {
    if (!btn) return;
    if (storyAudienceMode === 'close_friends') {
      btn.textContent = btn.id === 'seAudienceBtn2' ? '💚' : '💚 Close Friends';
      btn.classList.add('active');
    } else {
      btn.textContent = btn.id === 'seAudienceBtn2' ? '🌍' : '🌍 Followers';
      btn.classList.remove('active');
    }
  });
  if (typeof window.qgToast === 'function') {
    window.qgToast(storyAudienceMode === 'close_friends' ? 'Audience: Close Friends 💚' : 'Audience: All Followers 🌍');
  }
};

const STORY_FILTERS = [
  { name: 'Normal', css: 'none' },
  { name: 'Bright', css: 'brightness(1.18) contrast(1.06)' },
  { name: 'Warm', css: 'sepia(0.28) saturate(1.3)' },
  { name: 'Vignette', css: 'contrast(1.16) brightness(0.92)' },
  { name: 'Bliss', css: 'saturate(1.45) brightness(1.06)' },
  { name: 'Prism', css: 'hue-rotate(25deg) contrast(1.12)' },
  { name: 'B&W', css: 'grayscale(1) contrast(1.15)' }
];

const STORY_TRACKS = [
  'Kesariya — Arijit Singh',
  'Perfect — Ed Sheeran',
  'Raataan Lambiyan — Jubin Nautiyal',
  'Night Changes — One Direction',
  'Tum Hi Ho — Arijit Singh',
  'Lofi Chill Beats — Quickgram Audio'
];

function renderStoryFilterStrip() {
  const strip = $('seFilterStrip');
  if (!strip) return;
  strip.innerHTML = STORY_FILTERS.map(f => `
    <div class="se-fitem ${selectedStoryFilterName === f.name ? 'active' : ''}" onclick="applyStoryFilter('${f.name}', '${f.css}')">
      <div class="se-fcircle" style="filter:${f.css === 'none' ? 'none' : f.css}">${esc(f.name.slice(0, 3))}</div>
      <div class="se-fname">${esc(f.name)}</div>
    </div>
  `).join('');
}

async function renderStoryMusicList(filterTxt = '') {
  const box = $('storyMusicList');
  if (!box) return;
  const qRaw = (typeof filterTxt === 'string' && filterTxt !== '') ? filterTxt : ($('storyMusicSearchInp')?.value || '');
  const qLower = qRaw.trim().toLowerCase();
  box.innerHTML = '<div class="muted small" style="padding:10px;text-align:center">Loading uploaded Music Library...</div>';
  const dbTracks = await fetchQuickgramMusicLibrary();
  if (!dbTracks.length) {
    box.innerHTML = '<div class="muted small" style="padding:14px;text-align:center">No songs uploaded yet. Upload songs from the Admin Music tab!</div>';
    return;
  }
  const ranked = rankTracksPersonalizedForUser(dbTracks);
  const renderRow = (t, isSuggested = false) => {
    const label = `${t.title}${t.artist ? ' — ' + t.artist : ''}`;
    const active = selectedStoryMusic === label;
    const safeLabel = esc(label).replace(/'/g, "\\'");
    const safeUrl = esc(t.audioUrl || '').replace(/'/g, "\\'");
    const safeId = esc(t.audioId || '').replace(/'/g, "\\'");
    const safeTitle = esc(t.title || '').replace(/'/g, "\\'");
    const safeArt = esc(t.artist || '').replace(/'/g, "\\'");
    const playBtn = t.audioUrl
      ? `<button type="button" class="se-tool-btn" style="padding:4px 9px;font-size:11px;margin-right:6px" onclick="event.stopPropagation();recordMusicTasteSignal('${safeId}','${safeTitle}','${safeArt}',1);toggleSharedAudioPreview('${safeUrl}', this)">▶</button>`
      : '';
    return `<div class="se-music-row ${active ? 'selected' : ''}" onclick="selectStoryMusicTrack('${safeLabel}', '${safeUrl}', '${safeId}')">
      <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${isSuggested ? '✨' : '🎵'} <b>${esc(label)}</b></span>
      <span style="display:flex;align-items:center;flex-shrink:0">${playBtn}<span style="font-size:12px;color:#4da6ff">${active ? '✓ Selected' : 'Add'}</span></span>
    </div>`;
  };
  if (qLower) {
    const matches = ranked.filter(t => t.title.toLowerCase().includes(qLower) || (t.artist || '').toLowerCase().includes(qLower));
    box.innerHTML = matches.length
      ? matches.map(t => renderRow(t, false)).join('')
      : `<div class="muted small" style="padding:14px;text-align:center">No songs matching "${esc(qRaw)}"</div>`;
    return;
  }
  const suggested = ranked.slice(0, Math.min(4, ranked.length));
  const sugIds = new Set(suggested.map(s => s.audioId));
  const others = ranked.filter(t => !sugIds.has(t.audioId));
  let html = `<div class="xs" style="color:#60a5fa;font-weight:800;margin:4px 2px 6px">✨ Suggested For You</div>`;
  html += suggested.map(t => renderRow(t, true)).join('');
  if (others.length) {
    html += `<div class="xs muted" style="font-weight:700;margin:10px 2px 6px">🎵 All Uploaded Songs</div>`;
    html += others.map(t => renderRow(t, false)).join('');
  }
  box.innerHTML = html;
}

// ===== Story Editor - Instagram jaisa Zoom / Drag / Fit =====
// Pehle: cover ki wajah se photo kat jaati thi, ek side chipak jaati thi
// Ab: default Fit (poori photo dikhegi), pinch / slider se zoom, drag se set karo
let storyZoom = 1, storyPanX = 0, storyPanY = 0, storyRotate = 0;
let _storyPinchDist = 0, _storyPinchZoom = 1, _storyDragX = 0, _storyDragY = 0, _storyDragPanX = 0, _storyDragPanY = 0, _storyDragging = false;

function applyStoryZoom() {
  const media = document.querySelector('#seMediaBox .se-media');
  if (media) media.style.transform = `translate(${storyPanX}px, ${storyPanY}px) scale(${storyZoom}) rotate(${storyRotate}deg)`;
  const slider = $('seZoomSlider'), label = $('seZoomLabel');
  if (slider) slider.value = String(storyZoom);
  if (label) label.textContent = Math.round(storyZoom * 100) + '%';
}
window.toggleStoryAdjustBar = () => {
  const bar = $('seAdjustBar');
  if (!bar) return;
  const willShow = bar.classList.contains('hidden');
  if (willShow) {
    closeStoryEditorSubPanels();
    $('seFilterStrip')?.classList.add('hidden');
  }
  bar.classList.toggle('hidden', !willShow);
  if (selectedStoryMediaType === 'video') {
    $('seVideoBar')?.classList.toggle('hidden', willShow);
  }
};

function syncStoryVideoControlsUI() {
  const isVid = selectedStoryMediaType === 'video';
  $('seVideoBar')?.classList.toggle('hidden', !isVid);
  $('seTopVidMuteBtn')?.classList.toggle('hidden', !isVid);
  if (!isVid) return;
  const mTop = $('seTopVidMuteBtn');
  if (mTop) mTop.textContent = storyVideoMuted ? '🔇 Muted' : '🔊 Sound ON';
  const mBtn = $('seVidMuteBtn');
  if (mBtn) {
    mBtn.textContent = storyVideoMuted ? '🔇 Video Muted' : '🔊 Video Audio ON';
    mBtn.classList.toggle('active', storyVideoMuted);
  }
  const spBtn = $('seVidSpeedBtn');
  if (spBtn) spBtn.textContent = storyVidSpeed + 'x';
  const vid = $('seStoryVideoEl');
  const pBtn = $('seVidPlayBtn');
  if (pBtn && vid) pBtn.textContent = vid.paused ? '▶ Play' : '❚❚ Pause';
  const sEl = $('seVidTrimStart'), eEl = $('seVidTrimEnd'), lbl = $('seVidTrimLbl');
  const maxD = Math.max(2, Number(storyVidDuration || 15));
  if (sEl) { sEl.max = String(maxD); sEl.value = String(storyVidTrimStart); }
  if (eEl) { eEl.max = String(maxD); eEl.value = String(Math.min(maxD, storyVidTrimEnd)); }
  if (lbl) lbl.textContent = `${fmtMmSs(storyVidTrimStart)} – ${fmtMmSs(Math.min(maxD, storyVidTrimEnd))}`;
}

window.toggleStoryEditorVideoPlay = () => {
  const vid = $('seStoryVideoEl');
  if (!vid) return;
  if (vid.paused) vid.play().catch(() => {});
  else vid.pause();
  syncStoryVideoControlsUI();
};

window.toggleStoryVideoMute = () => {
  storyVideoMuted = !storyVideoMuted;
  const vid = $('seStoryVideoEl');
  if (vid) vid.muted = storyVideoMuted;
  syncStoryVideoControlsUI();
  if (typeof window.qgToast === 'function') {
    window.qgToast(storyVideoMuted ? '🔇 Video original audio muted' : '🔊 Video original audio unmuted');
  }
};

window.cycleStoryVideoSpeed = () => {
  const speeds = [1, 1.5, 2, 0.75];
  const idx = speeds.indexOf(storyVidSpeed);
  storyVidSpeed = speeds[(idx + 1) % speeds.length];
  const vid = $('seStoryVideoEl');
  if (vid) vid.playbackRate = storyVidSpeed;
  syncStoryVideoControlsUI();
};

window.onStoryVideoTrimChange = () => {
  const sEl = $('seVidTrimStart'), eEl = $('seVidTrimEnd');
  if (!sEl || !eEl) return;
  let st = parseFloat(sEl.value) || 0;
  let en = parseFloat(eEl.value) || storyVidDuration;
  if (st >= en - 1) {
    if (document.activeElement === sEl) en = Math.min(storyVidDuration, st + 1);
    else st = Math.max(0, en - 1);
  }
  if (en - st > 30) en = st + 30;
  storyVidTrimStart = Number(st.toFixed(1));
  storyVidTrimEnd = Number(en.toFixed(1));
  const vid = $('seStoryVideoEl');
  if (vid) {
    try { vid.currentTime = storyVidTrimStart; } catch (_) {}
  }
  syncStoryVideoControlsUI();
};
window.setStoryZoom = (v) => {
  storyZoom = Math.min(3, Math.max(0.65, v || 1));
  const boxR = $('seMediaBox')?.getBoundingClientRect();
  const maxPanX = boxR ? Math.max(80, Math.abs(storyZoom - 1) * boxR.width * 0.5 + 80) : 120;
  const maxPanY = boxR ? Math.max(120, Math.abs(storyZoom - 1) * boxR.height * 0.5 + 120) : 180;
  storyPanX = Math.max(-maxPanX, Math.min(maxPanX, storyPanX));
  storyPanY = Math.max(-maxPanY, Math.min(maxPanY, storyPanY));
  applyStoryZoom();
};
window.changeStoryZoom = (d) => { setStoryZoom(storyZoom + d); };
window.resetStoryZoom = () => { storyZoom = 1; storyPanX = 0; storyPanY = 0; storyRotate = 0; applyStoryZoom(); };
function setupStoryZoomGestures() {
  const box = $('seMediaBox');
  if (!box || box._zoomBound) return;
  box._zoomBound = true;
  let pinchDist = 0, pinchZoom = 1, pinchCX = 0, pinchCY = 0, pinchPanX = 0, pinchPanY = 0, pinchAngle = 0, pinchRotate = 0;
  let dragX = 0, dragY = 0, dragPanX = 0, dragPanY = 0, dragging = false;
  const clampPan = (px, py, zm) => {
    const r = box.getBoundingClientRect();
    const maxX = Math.max(80, Math.abs(zm - 1) * r.width * 0.5 + 80);
    const maxY = Math.max(120, Math.abs(zm - 1) * r.height * 0.5 + 120);
    return [Math.max(-maxX, Math.min(maxX, px)), Math.max(-maxY, Math.min(maxY, py))];
  };
  box.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      dragging = false;
      pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) || 1;
      pinchZoom = storyZoom; pinchPanX = storyPanX; pinchPanY = storyPanY; pinchRotate = storyRotate;
      pinchAngle = Math.atan2(e.touches[1].clientY - e.touches[0].clientY, e.touches[1].clientX - e.touches[0].clientX) * 180 / Math.PI;
      const r = box.getBoundingClientRect();
      pinchCX = ((e.touches[0].clientX + e.touches[1].clientX) / 2) - (r.left + r.width / 2);
      pinchCY = ((e.touches[0].clientY + e.touches[1].clientY) / 2) - (r.top + r.height / 2);
    } else if (e.touches.length === 1) {
      dragging = true; dragX = e.touches[0].clientX; dragY = e.touches[0].clientY; dragPanX = storyPanX; dragPanY = storyPanY;
    }
  }, { passive: true });
  box.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchDist > 0) {
      e.preventDefault();
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      const newZoom = Math.min(3, Math.max(0.65, pinchZoom * (d / pinchDist)));
      const curAngle = Math.atan2(e.touches[1].clientY - e.touches[0].clientY, e.touches[1].clientX - e.touches[0].clientX) * 180 / Math.PI;
      let dAngle = curAngle - pinchAngle;
      if (dAngle > 180) dAngle -= 360; if (dAngle < -180) dAngle += 360;
      storyRotate = Math.max(-45, Math.min(45, pinchRotate + dAngle));
      const ratio = newZoom / Math.max(storyZoom, 0.1);
      let nx = pinchCX - (pinchCX - pinchPanX) * ratio;
      let ny = pinchCY - (pinchCY - pinchPanY) * ratio;
      [nx, ny] = clampPan(nx, ny, newZoom);
      storyZoom = newZoom; storyPanX = nx; storyPanY = ny;
      applyStoryZoom();
    } else if (e.touches.length === 1 && dragging) {
      e.preventDefault();
      const dx = e.touches[0].clientX - dragX, dy = e.touches[0].clientY - dragY;
      const [nx, ny] = clampPan(dragPanX + dx, dragPanY + dy, storyZoom);
      storyPanX = nx; storyPanY = ny; applyStoryZoom();
    }
  }, { passive: false });
  box.addEventListener('touchend', () => { dragging = false; pinchDist = 0; });
  box.addEventListener('mousedown', (e) => {
    dragging = true; dragX = e.clientX; dragY = e.clientY; dragPanX = storyPanX; dragPanY = storyPanY;
  });
  window.addEventListener('mousemove', (e) => {
    if (!dragging || !$('storyEditorModal')?.classList.contains('show')) return;
    const [nx, ny] = clampPan(dragPanX + (e.clientX - dragX), dragPanY + (e.clientY - dragY), storyZoom);
    storyPanX = nx; storyPanY = ny; applyStoryZoom();
  });
  window.addEventListener('mouseup', () => { dragging = false; });
  box.addEventListener('wheel', (e) => { e.preventDefault(); setStoryZoom(storyZoom + (e.deltaY < 0 ? 0.12 : -0.12)); }, { passive: false });
  box.addEventListener('dblclick', () => { resetStoryZoom(); });
}

function refreshStoryEditorCanvas() {
  const box = $('seMediaBox');
  if (!box) return;
  const flt = selectedStoryFilterCss || 'none';
  if (selectedStoryMediaType === 'video' && selectedStoryVideoData) {
    box.innerHTML = `<video id="seStoryVideoEl" src="${selectedStoryVideoData}" autoplay loop playsinline ${storyVideoMuted ? 'muted' : ''} class="se-media" style="filter:${flt}"></video>`;
    const vid = $('seStoryVideoEl');
    if (vid) {
      vid.playbackRate = storyVidSpeed || 1;
      vid.muted = !!storyVideoMuted;
      vid.onloadedmetadata = () => {
        const realD = (isFinite(vid.duration) && vid.duration > 1) ? Number(vid.duration.toFixed(1)) : 15;
        storyVidDuration = realD;
        if (storyVidTrimEnd > realD || storyVidTrimEnd === 15) {
          storyVidTrimEnd = Math.min(realD, 30);
        }
        try { vid.currentTime = storyVidTrimStart; } catch (_) {}
        syncStoryVideoControlsUI();
      };
      vid.ontimeupdate = () => {
        if (vid.currentTime >= storyVidTrimEnd || vid.currentTime < Math.max(0, storyVidTrimStart - 0.3)) {
          try { vid.currentTime = storyVidTrimStart; } catch (_) {}
        }
      };
      vid.play().catch(() => {
        storyVideoMuted = true;
        vid.muted = true;
        syncStoryVideoControlsUI();
        vid.play().catch(() => {});
      });
    }
    syncStoryVideoControlsUI();
  } else if (selectedStoryMediaType === 'image' && selectedStoryData) {
    box.innerHTML = `<img src="${selectedStoryData}" alt="Story Preview" class="se-media" style="filter:${flt}">`;
  } else {
    const txt = $('storyTextInput')?.value.trim() || 'Tap Aa to write your story';
    box.innerHTML = `<div class="textcard" style="width:100%;height:100%;display:grid;place-items:center;padding:24px;font-size:24px;filter:${flt}">${esc(txt)}</div>`;
  }
  syncStoryTextOverlay();
  syncStoryBadges();
  // Instagram jaisa Blur BG - wahi photo peeche blur hoke bharegi, kala nahi dikhega
  const blurBg = $('seBlurBg');
  if (blurBg) {
    const bgSrc = selectedStoryMediaType === 'image' ? selectedStoryData : (selectedStoryMediaType === 'video' ? '' : '');
    blurBg.style.backgroundImage = bgSrc ? `url("${bgSrc}")` : 'none';
  }
  // Caption input ko bhi sync rakho
  const cap = $('seCaptionInput');
  if (cap && $('storyTextInput')) cap.value = $('storyTextInput').value || '';
  applyStoryZoom();
  setupStoryZoomGestures();
}

function syncStoryTextOverlay() {
  const el = $('seTextOverlay');
  if (!el) return;
  const txt = $('storyTextInput')?.value.trim() || '';
  if (txt && selectedStoryMediaType !== 'text') {
    el.textContent = txt;
    el.classList.remove('hidden');
  } else {
    el.classList.add('hidden');
  }
}

function syncStoryBadges() {
  const mEl = $('seMusicOverlay');
  if (mEl) {
    if (selectedStoryMusic) {
      mEl.innerHTML = renderStoryFloatingMusicHtml(selectedStoryMusic, selectedStoryMusicStyle, true);
      applyStoryMusicFloatTransform(mEl, selectedStoryMusicPos, selectedStoryMusicScale);
      mEl.classList.remove('hidden');
      mEl.onclick = e => {
        e.stopPropagation();
        if (mEl._suppressNextClick) return;
        window.cycleStoryMusicStickerStyle();
      };
      bindStoryMusicFloatDrag();
    } else {
      mEl.innerHTML = '';
      mEl.classList.add('hidden');
    }
  }
  const uEl = $('seMentionOverlay');
  const uLbl = $('seMentionLabel');
  if (uEl && uLbl) {
    if (selectedStoryMention) { uLbl.textContent = selectedStoryMention.replace(/^@/, ''); uEl.classList.remove('hidden'); }
    else { uEl.classList.add('hidden'); }
  }
  const aiEl = $('seAiLabelBadge');
  if (aiEl) {
    aiEl.classList.toggle('hidden', !storyAiLabelEnabled);
  }
}

window.closeStoryGallery = () => {
  stopAllStoryMedia();
  $('createStoryModal')?.classList.remove('show');
};

window.closeStoryEditorSubPanels = () => {
  ['sePanelText', 'sePanelSticker', 'sePanelMention', 'sePanelMusic', 'sePanelMore'].forEach(id => {
    $(id)?.classList.add('hidden');
  });
};

// Instagram jaisa - Effects dabane pe hi Filter Strip khulega
window.toggleStoryEditorPanel = panelKey => {
  if (panelKey === 'filter') {
    const strip = $('seFilterStrip');
    if (strip) {
      const opening = strip.classList.contains('hidden');
      strip.classList.toggle('hidden');
      if (opening) $('seAdjustBar')?.classList.add('hidden');
    }
    return;
  }
  const map = {
    text: 'sePanelText',
    sticker: 'sePanelSticker',
    mention: 'sePanelMention',
    music: 'sePanelMusic',
    more: 'sePanelMore'
  };
  const targetId = map[panelKey];
  if (!targetId) return;
  const targetEl = $(targetId);
  const wasOpen = targetEl && !targetEl.classList.contains('hidden');
  closeStoryEditorSubPanels();
  if (!wasOpen && targetEl) {
    $('seAdjustBar')?.classList.add('hidden');
    targetEl.classList.remove('hidden');
    if (panelKey === 'music') {
      if ($('storyMusicSearchInp')) $('storyMusicSearchInp').value = '';
      renderStoryMusicList('');
    }
    if (panelKey === 'mention') searchStoryMentionUsers($('storyMentionInput')?.value || '');
    if (panelKey === 'text') $('storyTextInput')?.focus();
  }
};

window.applyStoryFilter = (name, css) => {
  selectedStoryFilterName = name;
  selectedStoryFilterCss = css;
  renderStoryFilterStrip();
  refreshStoryEditorCanvas();
};

window.selectStoryMusicTrack = (track, audioUrl = '', audioId = '') => {
  if (selectedStoryMusic === track && !audioUrl) {
    selectedStoryMusic = '';
    selectedStoryMusicUrl = '';
    selectedStoryMusicId = '';
    selectedStoryMusicStartSec = 0;
    selectedStoryMusicDurationSec = 15;
    window.stopSharedPostAndPreviewAudio();
    stopStoryEditorBgMusic();
    renderStoryMusicList();
    syncStoryBadges();
    return;
  }
  const [songTitle, songArtist] = String(track || '').split(' — ');
  if (audioId || songTitle) recordMusicTasteSignal(audioId, songTitle, songArtist, 3);
  if (!audioUrl) {
    selectedStoryMusic = track;
    selectedStoryMusicUrl = '';
    selectedStoryMusicId = '';
    selectedStoryMusicStartSec = 0;
    selectedStoryMusicDurationSec = 15;
    stopStoryEditorBgMusic();
    renderStoryMusicList();
    syncStoryBadges();
    return;
  }
  openMusicClipWindow({
    audioId,
    title: songTitle || track,
    artist: songArtist || 'Quickgram Music',
    url: audioUrl,
    defaultDur: 15,
    startSec: selectedStoryMusicId === audioId ? selectedStoryMusicStartSec : 0,
    showStylePicker: true,
    musicStyle: selectedStoryMusicStyle || 'card',
    onConfirm: ({ startSec, clipSec, musicStyle }) => {
      selectedStoryMusic = track;
      selectedStoryMusicUrl = audioUrl;
      selectedStoryMusicId = audioId;
      selectedStoryMusicStartSec = startSec;
      selectedStoryMusicDurationSec = clipSec;
      if (musicStyle) selectedStoryMusicStyle = musicStyle;
      if (selectedStoryMediaType === 'video' && !storyVideoMuted) {
        storyVideoMuted = true;
        const vid = $('seStoryVideoEl');
        if (vid) vid.muted = true;
        syncStoryVideoControlsUI();
      }
      playStoryEditorBgMusic();
      renderStoryMusicList();
      syncStoryBadges();
      closeStoryEditorSubPanels();
      if (typeof window.qgToast === 'function') window.qgToast(`Music clip ${fmtMmSs(startSec)}–${fmtMmSs(startSec + clipSec)} added 🎵`);
    }
  });
};

window.setCustomStoryMusic = val => {
  selectedStoryMusic = val.trim();
  selectedStoryMusicUrl = '';
  selectedStoryMusicId = '';
  selectedStoryMusicStartSec = 0;
  selectedStoryMusicDurationSec = 15;
  syncStoryBadges();
};

window.openInteractiveStickerForm = type => {
  const form = $('seInteractiveForm');
  if (!form) return;
  form.classList.remove('hidden');
  if (type === 'poll') {
    form.innerHTML = `
      <b class="small" style="display:block;margin-bottom:6px">📊 Poll Sticker</b>
      <input id="seStkQ" class="field" maxlength="80" placeholder="Ask a question..." style="margin-bottom:6px">
      <div style="display:flex;gap:6px;margin-bottom:8px">
        <input id="seStkOpt1" class="field" value="YES" maxlength="20" style="margin:0;flex:1">
        <input id="seStkOpt2" class="field" value="NO" maxlength="20" style="margin:0;flex:1">
      </div>
      <div style="display:flex;gap:6px"><button type="button" class="se-tool-btn" style="flex:1;justify-content:center;background:#0095f6" onclick="saveInteractiveSticker('poll')">Add Poll ✓</button><button type="button" class="se-tool-btn" onclick="clearInteractiveSticker()">Remove</button></div>`;
  } else if (type === 'quiz') {
    form.innerHTML = `
      <b class="small" style="display:block;margin-bottom:6px">❓ Quiz Sticker</b>
      <input id="seStkQ" class="field" maxlength="80" placeholder="Ask a quiz question..." style="margin-bottom:6px">
      <input id="seStkOpt1" class="field" placeholder="Option A (Correct)" maxlength="30" style="margin-bottom:6px">
      <input id="seStkOpt2" class="field" placeholder="Option B" maxlength="30" style="margin-bottom:6px">
      <input id="seStkOpt3" class="field" placeholder="Option C (optional)" maxlength="30" style="margin-bottom:8px">
      <div style="display:flex;gap:6px"><button type="button" class="se-tool-btn" style="flex:1;justify-content:center;background:#0095f6" onclick="saveInteractiveSticker('quiz')">Add Quiz ✓</button><button type="button" class="se-tool-btn" onclick="clearInteractiveSticker()">Remove</button></div>`;
  } else if (type === 'question') {
    form.innerHTML = `
      <b class="small" style="display:block;margin-bottom:6px">💬 Question Sticker</b>
      <input id="seStkQ" class="field" value="Ask me anything..." maxlength="80" placeholder="Prompt..." style="margin-bottom:8px">
      <div style="display:flex;gap:6px"><button type="button" class="se-tool-btn" style="flex:1;justify-content:center;background:#0095f6" onclick="saveInteractiveSticker('question')">Add Box ✓</button><button type="button" class="se-tool-btn" onclick="clearInteractiveSticker()">Remove</button></div>`;
  } else {
    form.innerHTML = `
      <b class="small" style="display:block;margin-bottom:6px">🔥 Emoji Slider</b>
      <input id="seStkQ" class="field" value="Rate this vibe!" maxlength="80" placeholder="Prompt..." style="margin-bottom:6px">
      <div style="display:flex;gap:6px;margin-bottom:8px;justify-content:center">
        ${['🔥', '❤️', '😂', '😮', '💯'].map(em => `<button type="button" class="se-tool-btn" onclick="$('seStkEmoji').value='${em}'">${em}</button>`).join('')}
        <input id="seStkEmoji" type="hidden" value="🔥">
      </div>
      <div style="display:flex;gap:6px"><button type="button" class="se-tool-btn" style="flex:1;justify-content:center;background:#0095f6" onclick="saveInteractiveSticker('slider')">Add Slider ✓</button><button type="button" class="se-tool-btn" onclick="clearInteractiveSticker()">Remove</button></div>`;
  }
};

window.saveInteractiveSticker = type => {
  const q = ($('seStkQ')?.value || '').trim() || (type === 'question' ? 'Ask me anything...' : 'What do you think?');
  if (type === 'poll') {
    selectedStoryInteractive = {
      type: 'poll',
      question: q,
      options: [($('seStkOpt1')?.value || 'YES').trim(), ($('seStkOpt2')?.value || 'NO').trim()]
    };
  } else if (type === 'quiz') {
    const opts = [$('seStkOpt1')?.value, $('seStkOpt2')?.value, $('seStkOpt3')?.value].map(x => (x || '').trim()).filter(Boolean);
    if (opts.length < 2) { alert('Enter at least 2 quiz options.'); return; }
    selectedStoryInteractive = { type: 'quiz', question: q, options: opts, correctIdx: 0 };
  } else if (type === 'question') {
    selectedStoryInteractive = { type: 'question', question: q };
  } else {
    selectedStoryInteractive = { type: 'slider', question: q, emoji: $('seStkEmoji')?.value || '🔥' };
  }
  syncStoryInteractivePreview();
  closeStoryEditorSubPanels();
};

window.clearInteractiveSticker = () => {
  selectedStoryInteractive = null;
  syncStoryInteractivePreview();
  $('seInteractiveForm')?.classList.add('hidden');
};

function syncStoryInteractivePreview() {
  const prev = $('seInteractivePreview');
  if (!prev) return;
  if (!selectedStoryInteractive) { prev.classList.add('hidden'); prev.innerHTML = ''; return; }
  const s = selectedStoryInteractive;
  let bodyHtml = `<div class="sv-interactive-q">${esc(s.question)}</div>`;
  if (s.type === 'poll' || s.type === 'quiz') {
    bodyHtml += (s.options || []).map((o, i) => `<div class="sv-opt-btn"><span>${esc(o)}</span>${s.type === 'quiz' && i === s.correctIdx ? '<span style="color:#16a34a">✓</span>' : ''}</div>`).join('');
  } else if (s.type === 'question') {
    bodyHtml += `<div style="background:#f3f4f6;color:#6b7280;border-radius:10px;padding:9px;font-size:12px">Type something...</div>`;
  } else {
    bodyHtml += `<div style="font-size:20px">${esc(s.emoji || '🔥')} ━━━━━━━</div>`;
  }
  prev.innerHTML = bodyHtml;
  prev.classList.remove('hidden');
}

window.insertStorySticker = stickerTxt => {
  const inp = $('storyTextInput');
  if (inp) {
    inp.value = (inp.value ? inp.value + ' ' : '') + stickerTxt;
  }
  closeStoryEditorSubPanels();
  refreshStoryEditorCanvas();
};

window.searchStoryMentionUsers = async q => {
  const clean = (q || '').trim().replace(/^@/, '').toLowerCase();
  const box = $('storyMentionResults');
  if (!box) return;
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(25)));
    const matches = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter(u => u.id !== user?.uid && (!clean || (u.username || '').toLowerCase().includes(clean) || (u.displayName || '').toLowerCase().includes(clean)))
      .slice(0, 8);
    if (!matches.length) {
      box.innerHTML = '<div class="muted small" style="padding:8px">No matching users.</div>';
      return;
    }
    box.innerHTML = matches.map(u => {
      const handle = u.username || u.displayName || 'user';
      return `<div class="se-music-row" onclick="pickStoryMention('@${esc(handle).replace(/'/g, "\'")}')">
        <span><b>@${esc(handle)}</b> <span class="muted small">${esc(u.displayName || '')}</span></span>
        <span style="color:#4da6ff;font-size:12px">Mention</span>
      </div>`;
    }).join('');
  } catch (_) {}
};

window.pickStoryMention = handle => {
  selectedStoryMention = handle.replace(/^@/, '');
  closeStoryEditorSubPanels();
  syncStoryBadges();
};

window.toggleStoryAiLabel = () => {
  storyAiLabelEnabled = !storyAiLabelEnabled;
  const st = $('seAiLabelStatus');
  if (st) st.textContent = storyAiLabelEnabled ? 'ON' : 'OFF';
  syncStoryBadges();
};

window.openStoryEditor = (mode, payloadData = '', fileObj = null) => {
  selectedStoryMediaType = mode;
  selectedStoryData = mode === 'image' ? payloadData : '';
  selectedStoryVideoData = mode === 'video' ? payloadData : '';
  selectedStoryVideoFile = mode === 'video' ? fileObj : null;
  storyVideoMuted = false;
  storyVidTrimStart = 0;
  storyVidTrimEnd = 15;
  storyVidDuration = 15;
  storyVidSpeed = 1;
  stopStoryEditorBgMusic();
  storyZoom = 1; storyPanX = 0; storyPanY = 0; storyRotate = 0;
  selectedStoryFilterCss = 'none';
  selectedStoryFilterName = 'Normal';
  selectedStoryMusic = '';
  selectedStoryMusicUrl = '';
  selectedStoryMusicId = '';
  selectedStoryMusicStartSec = 0;
  selectedStoryMusicDurationSec = 15;
  selectedStoryMusicStyle = 'card';
  selectedStoryMusicPos = { x: 50, y: 24 };
  selectedStoryMusicScale = 1;
  selectedStoryInteractive = null;
  syncStoryInteractivePreview();
  $('seInteractiveForm')?.classList.add('hidden');
  selectedStoryMention = '';
  storyAiLabelEnabled = false;
  storyAudienceMode = 'followers';
  [$('seAudienceBtn'), $('seAudienceBtn2')].forEach(b => {
    if (!b) return;
    b.textContent = b.id === 'seAudienceBtn2' ? '🌍' : '🌍 Followers';
    b.classList.remove('active');
  });
  if ($('seAiLabelStatus')) $('seAiLabelStatus').textContent = 'OFF';
  if ($('storyCustomMusicInput')) $('storyCustomMusicInput').value = '';
  if ($('storyMusicSearchInp')) $('storyMusicSearchInp').value = '';
  if ($('storyMentionInput')) $('storyMentionInput').value = '';
  closeStoryGallery();
  closeStoryEditorSubPanels();
  $('seFilterStrip')?.classList.add('hidden');
  $('seAdjustBar')?.classList.toggle('hidden', mode !== 'image');
  syncStoryVideoControlsUI();
  renderStoryFilterStrip();
  refreshStoryEditorCanvas();
  $('storyEditorModal').classList.add('show');
};

window.backToStoryGallery = () => {
  stopStoryEditorBgMusic();
  window.stopSharedPostAndPreviewAudio();
  stopAllStoryMedia();
  $('storyEditorModal')?.classList.remove('show');
  $('createStoryModal')?.classList.add('show');
};

window.openStoryCamera = () => {
  try { window.QuickgramPermissions?.requestAll(); } catch (_) {}
  const camInp = $('storyCameraInput');
  if (camInp) { camInp.value = ''; camInp.click(); }
};

window.openStoryGalleryPicker = () => {
  const galInp = $('storyMediaInput');
  if (galInp) { galInp.value = ''; galInp.click(); }
};

window.openTextOnlyStoryEditor = () => {
  $('storyTextInput').value = '';
  openStoryEditor('text', '');
  toggleStoryEditorPanel('text');
};

function stopAllStoryMedia() {
  stopStoryEditorBgMusic();
  document.querySelectorAll('#seMediaBox video, #svMedia video').forEach(v => {
    try { v.pause(); v.muted = true; v.currentTime = 0; v.removeAttribute('src'); v.load(); } catch (_) {}
  });
  const seBox = $('seMediaBox');
  if (seBox) seBox.innerHTML = '';
  const svBox = $('svMedia');
  if (svBox) svBox.innerHTML = '';
}

// ===== Instagram Add to Story Studio, Live Camera, Camera Settings, Templates & Collage =====
let sessionStoryGalleryItems = []; // { id, type:'image'|'video', src, thumb, file, durationSec }
let sgGalleryFilterMode = 'all'; // 'all' | 'video' | 'photo'
let sgMultiSelectMode = false;
let sgSelectedIds = [];
let sgIdbLoaded = false;

const QG_TRANSPARENT_POSTER = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

function extractVideoMetaAndThumb(videoUrl) {
  return new Promise(resolve => {
    const tv = document.createElement('video');
    tv.muted = true;
    tv.playsInline = true;
    tv.preload = 'metadata';
    let done = false;
    const finish = (dur = 12, thumb = '') => {
      if (done) return;
      done = true;
      resolve({ durationSec: dur, thumb });
    };
    const timer = setTimeout(() => finish(12, ''), 4500);
    tv.onloadedmetadata = () => {
      const dur = (isFinite(tv.duration) && tv.duration > 0.2) ? Math.round(tv.duration) : 12;
      try {
        tv.currentTime = Math.min(0.4, Math.max(0.05, (tv.duration || 1) * 0.1));
      } catch (_) {
        clearTimeout(timer);
        finish(dur, '');
      }
    };
    tv.onseeked = () => {
      clearTimeout(timer);
      const dur = (isFinite(tv.duration) && tv.duration > 0.2) ? Math.round(tv.duration) : 12;
      try {
        const w = tv.videoWidth || 360, h = tv.videoHeight || 640;
        const scale = Math.min(1, 360 / Math.max(w, 1));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * scale));
        c.height = Math.max(1, Math.round(h * scale));
        c.getContext('2d').drawImage(tv, 0, 0, c.width, c.height);
        finish(dur, c.toDataURL('image/jpeg', 0.78));
      } catch (_) {
        finish(dur, '');
      }
    };
    tv.onerror = () => { clearTimeout(timer); finish(12, ''); };
    tv.src = videoUrl;
  });
}

function openDeviceGalleryIdb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error('No IDB'));
    const req = indexedDB.open('qg_device_gallery_v1', 1);
    req.onupgradeneeded = () => {
      const dbRef = req.result;
      if (!dbRef.objectStoreNames.contains('items')) dbRef.createObjectStore('items', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveItemToDeviceGalleryIdb(itemObj) {
  try {
    const idb = await openDeviceGalleryIdb();
    const tx = idb.transaction('items', 'readwrite');
    tx.objectStore('items').put({
      id: itemObj.id,
      type: itemObj.type,
      file: itemObj.file || null,
      thumb: itemObj.thumb || (itemObj.type === 'image' ? itemObj.src : ''),
      durationSec: itemObj.durationSec || 0,
      addedAt: Date.now()
    });
  } catch (_) {}
}

async function loadSavedDeviceGalleryItems() {
  if (sgIdbLoaded) return;
  sgIdbLoaded = true;
  try {
    const idb = await openDeviceGalleryIdb();
    const rows = await new Promise(res => {
      const tx = idb.transaction('items', 'readonly');
      const req = tx.objectStore('items').getAll();
      req.onsuccess = () => res(req.result || []);
      req.onerror = () => res([]);
    });
    rows.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
    const existingIds = new Set(sessionStoryGalleryItems.map(x => x.id));
    for (const r of rows.slice(0, 36)) {
      if (existingIds.has(r.id)) continue;
      let src = r.thumb || '';
      if (r.file instanceof Blob) {
        src = URL.createObjectURL(r.file);
      }
      if (!src) continue;
      sessionStoryGalleryItems.push({
        id: r.id,
        type: r.type,
        src,
        thumb: r.thumb || '',
        file: r.file || null,
        durationSec: r.durationSec || 0
      });
    }
    if ($('createStoryModal')?.classList.contains('show')) renderStoryCreationGrid();
  } catch (_) {}
}

window.pickDeviceFolderForStoryGallery = async () => {
  if (!window.showDirectoryPicker) {
    openStoryGalleryPicker();
    return;
  }
  try {
    const dirHandle = await window.showDirectoryPicker();
    const loaded = [];
    for await (const [, handle] of dirHandle.entries()) {
      if (handle.kind !== 'file') continue;
      const file = await handle.getFile();
      if (!isVideoFile(file) && !file.type.startsWith('image/')) continue;
      const id = 'dir_' + (file.name || '') + '_' + (file.size || 0);
      if (sessionStoryGalleryItems.some(x => x.id === id)) continue;
      if (isVideoFile(file)) {
        const url = URL.createObjectURL(file);
        const meta = await extractVideoMetaAndThumb(url);
        const obj = { id, type: 'video', src: url, thumb: meta.thumb, file, durationSec: meta.durationSec };
        loaded.push(obj);
        saveItemToDeviceGalleryIdb(obj);
      } else {
        const thumb = await new Promise(res => compressImage(file, 960, 0.88, d => res(d)));
        const obj = { id, type: 'image', src: thumb, thumb, file, durationSec: 0 };
        loaded.push(obj);
        saveItemToDeviceGalleryIdb(obj);
      }
      if (loaded.length >= 24) break;
    }
    if (loaded.length) {
      sessionStoryGalleryItems.unshift(...loaded);
      renderStoryCreationGrid();
      if (typeof window.qgToast === 'function') window.qgToast(`Loaded ${loaded.length} device items ✓`);
    } else {
      alert('No photos or videos found in selected folder.');
    }
  } catch (e) {
    if (e?.name !== 'AbortError') openStoryGalleryPicker();
  }
};

function getCameraSettingsObj() {
  const def = {
    alwaysFrontCamera: false,
    toolbarSide: 'left',
    storyAllowReplies: 'everyone',
    storyAllowShare: true,
    storySaveArchive: true,
    storySaveGallery: false,
    reelsAllowRemix: true,
    reelsShowCaptions: true,
    reelsShareToFeed: true,
    liveAllowComments: true,
    liveSaveArchive: true
  };
  try {
    const saved = JSON.parse(localStorage.getItem('qg_cam_settings_' + (user?.uid || 'anon')) || '{}');
    return { ...def, ...(saved || {}) };
  } catch (_) { return def; }
}

function saveCameraSettingsObj(obj) {
  try { localStorage.setItem('qg_cam_settings_' + (user?.uid || 'anon'), JSON.stringify(obj)); } catch (_) {}
  if (user) {
    setDoc(doc(db, 'users', user.uid), { cameraSettings: obj }, { merge: true }).catch(() => {});
  }
}

window.renderStoryCreationGrid = () => {
  const grid = $('sgMediaGrid');
  if (!grid) return;
  grid.classList.toggle('multi-on', sgMultiSelectMode);
  $('sgSelectModeBtn')?.classList.toggle('active', sgMultiSelectMode);
  const allItems = sessionStoryGalleryItems.filter(it => {
    if (sgGalleryFilterMode === 'video') return it.type === 'video';
    if (sgGalleryFilterMode === 'photo') return it.type === 'image';
    return true;
  });

  const cameraTileHtml = `
    <div class="ig-as-tile ig-as-cam-tile" onclick="openLiveStoryCamera()" title="Open Live Camera">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M9 3L7.17 5H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2h-3.17L15 3H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/><circle cx="12" cy="13" r="3"/>
      </svg>
    </div>`;

  const browseTileHtml = `
    <div class="ig-as-tile" style="background:linear-gradient(160deg,#1f2330,#14151a);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;padding:6px" onclick="openStoryGalleryPicker()">
      <span style="font-size:24px;line-height:1">🖼️</span>
      <span style="font-size:11px;font-weight:700;color:#e5e7eb;line-height:1.2">Gallery</span>
      <span style="font-size:9.5px;color:#9ca3af;line-height:1.2">Photos &amp; Videos</span>
    </div>`;

  const itemsHtml = allItems.map(it => {
    const pickIdx = sgSelectedIds.indexOf(it.id);
    const isPicked = pickIdx >= 0;
    const safeId = esc(it.id).replace(/'/g, "\\'");
    const durTag = it.type === 'video' ? `<span class="ig-as-dur">${fmtMmSs(it.durationSec || 12)}</span>` : '';
    const mediaEl = it.type === 'video'
      ? (it.thumb
          ? `<img src="${it.thumb}" alt="Video thumbnail">`
          : `<video src="${it.src}" poster="${QG_TRANSPARENT_POSTER}" muted playsinline preload="metadata"></video><span style="position:absolute;inset:0;display:grid;place-items:center;font-size:22px;color:rgba(255,255,255,0.85);pointer-events:none">▶</span>`)
      : `<img src="${it.src}" alt="Gallery item">`;
    return `
      <div class="ig-as-tile ${isPicked ? 'picked' : ''}" onclick="onStoryGalleryTileTap('${safeId}')">
        ${mediaEl}
        ${durTag}
        <div class="ig-as-chk">${isPicked ? (pickIdx + 1) : ''}</div>
      </div>`;
  }).join('');

  grid.innerHTML = cameraTileHtml + browseTileHtml + itemsHtml;
  const bar = $('sgMultiSelectBar');
  if (bar) bar.classList.toggle('hidden', !sgMultiSelectMode || !sgSelectedIds.length);
  if ($('sgMultiCountLbl')) $('sgMultiCountLbl').textContent = `${sgSelectedIds.length} selected`;
};

window.openCreateStory = () => {
  stopAllStoryMedia();
  if (typeof stopAllReelsAudio === 'function') stopAllReelsAudio();
  selectedStoryData = '';
  selectedStoryVideoData = '';
  selectedStoryVideoFile = null;
  selectedStoryMediaType = 'image';
  sgMultiSelectMode = false;
  sgSelectedIds = [];
  if ($('storyCameraInput')) $('storyCameraInput').value = '';
  if ($('storyMediaInput')) $('storyMediaInput').value = '';
  if ($('storyTextInput')) $('storyTextInput').value = '';
  $('createStoryModal').classList.add('show');
  renderStoryCreationGrid();
  loadSavedDeviceGalleryItems();
};

window.toggleStoryGallerySelectMode = () => {
  sgMultiSelectMode = !sgMultiSelectMode;
  if (!sgMultiSelectMode) sgSelectedIds = [];
  renderStoryCreationGrid();
};

window.openStoryRecentsMenu = () => {
  const folderRow = window.showDirectoryPicker
    ? `<div class="ig-mitem" onclick="$('postModal').classList.remove('show');pickDeviceFolderForStoryGallery()"><span>📁</span><span><b>Load Device Folder (Auto-Grid)</b></span></div>`
    : '';
  const html = `
    <div class="ig-mlist">
      <div class="ig-mitem" onclick="$('postModal').classList.remove('show');openStoryGalleryPicker()"><span>📱</span><span><b>Pick from Phone / Google Photos</b></span></div>
      ${folderRow}
      <div class="ig-mitem" onclick="$('postModal').classList.remove('show');setStoryRecentsFilter('all','Recents')"><span>🗂️</span><span>All Recents</span></div>
      <div class="ig-mitem" onclick="$('postModal').classList.remove('show');setStoryRecentsFilter('video','Videos')"><span>🎬</span><span>Videos Only</span></div>
      <div class="ig-mitem" onclick="$('postModal').classList.remove('show');setStoryRecentsFilter('photo','Photos')"><span>📷</span><span>Photos Only</span></div>
    </div>`;
  window.qgOpenSheet?.('Recents', html);
};

window.setStoryRecentsFilter = (mode, label) => {
  sgGalleryFilterMode = mode || 'all';
  if ($('sgRecentsLabel')) $('sgRecentsLabel').textContent = label || 'Recents';
  renderStoryCreationGrid();
};

window.onStoryGalleryTileTap = itemId => {
  const item = sessionStoryGalleryItems.find(x => x.id === itemId);
  if (!item) return;
  if (sgMultiSelectMode) {
    const idx = sgSelectedIds.indexOf(itemId);
    if (idx >= 0) sgSelectedIds.splice(idx, 1);
    else if (sgSelectedIds.length < 6) sgSelectedIds.push(itemId);
    renderStoryCreationGrid();
    return;
  }
  if (item.type === 'video') {
    openStoryEditor('video', item.src, item.file || null);
  } else {
    openStoryEditor('image', item.src);
  }
};

window.openGallerySelectionInEditor = () => {
  const firstId = sgSelectedIds[0];
  if (!firstId) return;
  sgMultiSelectMode = false;
  onStoryGalleryTileTap(firstId);
};

window.createCollageFromGallerySelection = () => {
  const imgs = sgSelectedIds
    .map(id => sessionStoryGalleryItems.find(x => x.id === id))
    .filter(x => x && x.type === 'image')
    .map(x => x.src);
  sgMultiSelectMode = false;
  sgSelectedIds = [];
  openStoryCollageModal(imgs);
};

window.handleStoryGalleryFilesPicked = async event => {
  const files = Array.from(event.target.files || []);
  event.target.value = '';
  if (!files.length) return;
  const added = [];
  for (const file of files.slice(0, 12)) {
    const id = 'gal_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    if (isVideoFile(file)) {
      const url = URL.createObjectURL(file);
      const meta = await extractVideoMetaAndThumb(url);
      const obj = { id, type: 'video', src: url, thumb: meta.thumb, file, durationSec: meta.durationSec };
      sessionStoryGalleryItems.unshift(obj);
      saveItemToDeviceGalleryIdb(obj);
      added.push(obj);
    } else {
      const dataUrl = await new Promise(res => compressImage(file, 1080, 0.92, d => res(d)));
      const obj = { id, type: 'image', src: dataUrl, thumb: dataUrl, file, durationSec: 0 };
      sessionStoryGalleryItems.unshift(obj);
      saveItemToDeviceGalleryIdb(obj);
      added.push(obj);
    }
  }
  renderStoryCreationGrid();
  if (added.length === 1 && !sgMultiSelectMode) {
    const one = added[0];
    openStoryEditor(one.type, one.src, one.file || null);
  } else if (added.length > 1) {
    sgMultiSelectMode = true;
    sgSelectedIds = added.slice(0, 6).map(x => x.id);
    renderStoryCreationGrid();
  }
};

window.handleStoryMediaSelect = async event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  if (isVideoFile(file)) {
    const instantUrl = URL.createObjectURL(file);
    openStoryEditor('video', instantUrl, file);
  } else {
    compressImage(file, 1080, 0.92, dataUrl => {
      openStoryEditor('image', dataUrl);
    });
  }
};

// ===== Live Story Camera (Real Viewfinder + Front/Rear + Boomerang + Hands-Free + Left/Right Toolbar) =====
let lscStream = null;
let lscFacingFront = false;
let lscFlashOn = false;
let lscMode = 'normal';
let lscRecorder = null;
let lscChunks = [];
let lscHoldTimer = null;
let lscIsRecording = false;
let lscRecordedAtMs = 0;
let lscJustStoppedVideoMs = 0;

function stopLscStream() {
  if (lscStream) {
    try { lscStream.getTracks().forEach(t => t.stop()); } catch (_) {}
    lscStream = null;
  }
}

async function startLscStream() {
  stopLscStream();
  const v = $('lscVideoPreview');
  if (!v || !navigator.mediaDevices?.getUserMedia) return false;
  try {
    lscStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: lscFacingFront ? 'user' : 'environment' },
      audio: true
    }).catch(() => navigator.mediaDevices.getUserMedia({
      video: { facingMode: lscFacingFront ? 'user' : 'environment' },
      audio: false
    }));
    v.srcObject = lscStream;
    v.classList.toggle('mirrored', lscFacingFront);
    await v.play().catch(() => {});
    return true;
  } catch (_) {
    return false;
  }
}

function applyCameraSettingsToLiveUi() {
  const cfg = getCameraSettingsObj();
  const tb = $('lscToolbar');
  if (tb) {
    tb.classList.toggle('left', cfg.toolbarSide !== 'right');
    tb.classList.toggle('right', cfg.toolbarSide === 'right');
  }
}

window.openLiveStoryCamera = async () => {
  const cfg = getCameraSettingsObj();
  lscFacingFront = !!cfg.alwaysFrontCamera;
  lscMode = 'normal';
  lscFlashOn = false;
  setLiveCameraMode('normal');
  applyCameraSettingsToLiveUi();
  $('liveStoryCameraModal')?.classList.add('show');
  const ok = await startLscStream();
  if (!ok) {
    $('liveStoryCameraModal')?.classList.remove('show');
    openStoryCamera(); // Fallback to native Android camera input
  }
};

window.closeLiveStoryCamera = () => {
  clearTimeout(lscHoldTimer);
  if (lscIsRecording) { try { lscRecorder?.stop(); } catch (_) {} lscIsRecording = false; }
  stopLscStream();
  $('liveStoryCameraModal')?.classList.remove('show');
};

window.flipLiveStoryCamera = async () => {
  lscFacingFront = !lscFacingFront;
  await startLscStream();
};

window.toggleLiveCameraFlash = async () => {
  lscFlashOn = !lscFlashOn;
  const btn = $('lscFlashBtn');
  if (btn) btn.classList.toggle('active', lscFlashOn);
  try {
    const track = lscStream?.getVideoTracks?.()[0];
    if (track?.applyConstraints) {
      await track.applyConstraints({ advanced: [{ torch: lscFlashOn }] });
    }
  } catch (_) {}
};

window.setLiveCameraMode = mode => {
  lscMode = mode || 'normal';
  document.querySelectorAll('#liveStoryCameraModal .lsc-modes button').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-cmode') === lscMode);
  });
  $('lscBoomBtn')?.classList.toggle('active', lscMode === 'boomerang');
  $('lscHandsFreeBtn')?.classList.toggle('active', lscMode === 'handsfree');
  $('lscDualBtn')?.classList.toggle('active', lscMode === 'dual');
};

function capturePhotoFromLiveCamera() {
  const v = $('lscVideoPreview');
  if (!v || !v.videoWidth) return;
  const c = document.createElement('canvas');
  c.width = v.videoWidth;
  c.height = v.videoHeight;
  const ctx = c.getContext('2d');
  if (lscFacingFront) {
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(v, 0, 0, c.width, c.height);
  const dataUrl = c.toDataURL('image/jpeg', 0.92);
  sessionStoryGalleryItems.unshift({ id: 'cam_' + Date.now(), type: 'image', src: dataUrl, durationSec: 0 });
  closeLiveStoryCamera();
  openStoryEditor('image', dataUrl);
}

function beginLiveCameraVideoRec(autoStopMs = 0) {
  if (!lscStream || lscIsRecording) return;
  lscChunks = [];
  try {
    lscRecorder = new MediaRecorder(lscStream);
  } catch (_) {
    capturePhotoFromLiveCamera();
    return;
  }
  lscRecorder.ondataavailable = e => { if (e.data && e.data.size > 0) lscChunks.push(e.data); };
  lscRecorder.onstop = () => {
    lscIsRecording = false;
    $('lscShutterBtn')?.classList.remove('recording');
    if (!lscChunks.length) return;
    const blob = new Blob(lscChunks, { type: 'video/webm' });
    const file = new File([blob], `story-cam-${Date.now()}.webm`, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    sessionStoryGalleryItems.unshift({ id: 'camv_' + Date.now(), type: 'video', src: url, file, durationSec: autoStopMs ? Math.round(autoStopMs / 1000) : 6 });
    closeLiveStoryCamera();
    openStoryEditor('video', url, file);
  };
  lscIsRecording = true;
  lscRecordedAtMs = Date.now();
  $('lscShutterBtn')?.classList.add('recording');
  lscRecorder.start(120);
  if (autoStopMs > 0) {
    setTimeout(() => {
      if (lscIsRecording && lscRecorder?.state === 'recording') {
        try { lscRecorder.stop(); } catch (_) {}
      }
    }, autoStopMs);
  }
}

window.startLiveCameraHoldRecord = () => {
  clearTimeout(lscHoldTimer);
  lscHoldTimer = setTimeout(() => {
    beginLiveCameraVideoRec(15000);
  }, 260);
};

window.stopLiveCameraHoldRecord = () => {
  clearTimeout(lscHoldTimer);
  if (lscIsRecording && lscRecorder?.state === 'recording' && lscMode !== 'handsfree') {
    lscJustStoppedVideoMs = Date.now();
    try { lscRecorder.stop(); } catch (_) {}
  }
};

window.handleLiveCameraShutterTap = async () => {
  if (Date.now() - lscJustStoppedVideoMs < 600) return;
  if (Date.now() - lscRecordedAtMs < 400 && lscIsRecording) return;
  if (lscIsRecording && lscMode === 'handsfree') {
    try { lscRecorder?.stop(); } catch (_) {}
    return;
  }
  if (lscMode === 'boomerang') {
    beginLiveCameraVideoRec(2200);
    return;
  }
  if (lscMode === 'handsfree') {
    const cd = $('lscCountdownOverlay');
    if (cd) {
      cd.classList.add('show');
      for (const n of ['3', '2', '1']) {
        cd.textContent = n;
        await new Promise(r => setTimeout(r, 800));
      }
      cd.classList.remove('show');
    }
    beginLiveCameraVideoRec(15000);
    return;
  }
  capturePhotoFromLiveCamera();
};

// ===== Camera Settings Modal (Screenshot 2: Story / Reels / Live / Controls / Left-Right Side) =====
let activeCamSettingsSubPage = 'main'; // 'main' | 'story' | 'reels' | 'live'

window.openCameraSettingsModal = () => {
  activeCamSettingsSubPage = 'main';
  renderCameraSettingsBody();
  $('cameraSettingsModal')?.classList.add('show');
};

window.doneCameraSettingsModal = () => {
  $('cameraSettingsModal')?.classList.remove('show');
  applyCameraSettingsToLiveUi();
};

window.renderCameraSettingsBody = () => {
  const body = $('cameraSettingsBody');
  const title = $('csTitle');
  if (!body) return;
  const cfg = getCameraSettingsObj();

  if (activeCamSettingsSubPage === 'story') {
    if (title) title.textContent = 'Story controls';
    body.innerHTML = `
      <div class="cs-nav-row" onclick="activeCamSettingsSubPage='main';renderCameraSettingsBody()"><span style="font-size:20px">←</span><b>Back to Camera settings</b></div>
      <div class="cs-ctrl-row" onclick="$('cameraSettingsModal').classList.remove('show');qgOpenCloseFriends()"><span>Close Friends 💚</span><span style="color:#4da6ff">Manage ›</span></div>
      <div class="cs-ctrl-row" onclick="toggleCameraSetting('storyAllowShare')"><span>Allow sharing to messages</span><div class="cs-switch ${cfg.storyAllowShare ? 'on' : ''}"></div></div>
      <div class="cs-ctrl-row" onclick="toggleCameraSetting('storySaveArchive')"><span>Save story to archive</span><div class="cs-switch ${cfg.storySaveArchive ? 'on' : ''}"></div></div>
      <div class="cs-ctrl-row" onclick="toggleCameraSetting('storySaveGallery')"><span>Save story to gallery</span><div class="cs-switch ${cfg.storySaveGallery ? 'on' : ''}"></div></div>`;
    return;
  }
  if (activeCamSettingsSubPage === 'reels') {
    if (title) title.textContent = 'Reels controls';
    body.innerHTML = `
      <div class="cs-nav-row" onclick="activeCamSettingsSubPage='main';renderCameraSettingsBody()"><span style="font-size:20px">←</span><b>Back to Camera settings</b></div>
      <div class="cs-ctrl-row" onclick="toggleCameraSetting('reelsAllowRemix')"><span>Allow remixing by default</span><div class="cs-switch ${cfg.reelsAllowRemix ? 'on' : ''}"></div></div>
      <div class="cs-ctrl-row" onclick="toggleCameraSetting('reelsShowCaptions')"><span>Show auto captions</span><div class="cs-switch ${cfg.reelsShowCaptions ? 'on' : ''}"></div></div>
      <div class="cs-ctrl-row" onclick="toggleCameraSetting('reelsShareToFeed')"><span>Share Reels to Feed</span><div class="cs-switch ${cfg.reelsShareToFeed ? 'on' : ''}"></div></div>`;
    return;
  }
  if (activeCamSettingsSubPage === 'live') {
    if (title) title.textContent = 'Live controls';
    body.innerHTML = `
      <div class="cs-nav-row" onclick="activeCamSettingsSubPage='main';renderCameraSettingsBody()"><span style="font-size:20px">←</span><b>Back to Camera settings</b></div>
      <div class="cs-ctrl-row" onclick="toggleCameraSetting('liveAllowComments')"><span>Allow Live comments</span><div class="cs-switch ${cfg.liveAllowComments ? 'on' : ''}"></div></div>
      <div class="cs-ctrl-row" onclick="toggleCameraSetting('liveSaveArchive')"><span>Save Live to archive</span><div class="cs-switch ${cfg.liveSaveArchive ? 'on' : ''}"></div></div>`;
    return;
  }

  if (title) title.textContent = 'Camera settings';
  body.innerHTML = `
    <div class="cs-nav-row" onclick="activeCamSettingsSubPage='story';renderCameraSettingsBody()">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9" stroke-dasharray="4 3"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
      <span style="flex:1">Story</span><span style="opacity:.6;font-size:20px">›</span>
    </div>
    <div class="cs-nav-row" onclick="activeCamSettingsSubPage='reels';renderCameraSettingsBody()">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><polygon points="10 8.5 16 12 10 15.5 10 8.5" fill="currentColor"/></svg>
      <span style="flex:1">Reels</span><span style="opacity:.6;font-size:20px">›</span>
    </div>
    <div class="cs-nav-row" onclick="activeCamSettingsSubPage='live';renderCameraSettingsBody()">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19.1 4.9a10 10 0 0 1 0 14.2M4.9 19.1a10 10 0 0 1 0-14.2"/></svg>
      <span style="flex:1">Live</span><span style="opacity:.6;font-size:20px">›</span>
    </div>

    <div class="cs-sec-hdr">Controls</div>
    <div class="cs-ctrl-row" onclick="toggleCameraSetting('alwaysFrontCamera')">
      <span>Always start on front camera</span>
      <div class="cs-switch ${cfg.alwaysFrontCamera ? 'on' : ''}"></div>
    </div>

    <div class="cs-sec-hdr">Camera tools</div>
    <div class="cs-subtxt">Choose which side of the screen you want your camera toolbar to be on.</div>
    <div class="cs-ctrl-row" onclick="setCameraToolbarSide('left')">
      <span>Left side</span>
      <div class="cs-radio ${cfg.toolbarSide !== 'right' ? 'on' : ''}"></div>
    </div>
    <div class="cs-ctrl-row" onclick="setCameraToolbarSide('right')">
      <span>Right side</span>
      <div class="cs-radio ${cfg.toolbarSide === 'right' ? 'on' : ''}"></div>
    </div>`;
};

window.toggleCameraSetting = key => {
  const cfg = getCameraSettingsObj();
  cfg[key] = !cfg[key];
  saveCameraSettingsObj(cfg);
  renderCameraSettingsBody();
};

window.setCameraToolbarSide = side => {
  const cfg = getCameraSettingsObj();
  cfg.toolbarSide = side === 'right' ? 'right' : 'left';
  saveCameraSettingsObj(cfg);
  renderCameraSettingsBody();
  applyCameraSettingsToLiveUi();
};

// ===== Story Templates & Story Music Start & Story Collage Studio =====
const STORY_TEMPLATES_DATA = [
  { id: 'add_yours', title: 'Add Yours: Song of the Day', bg: 'linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)', text: '🎵 My Song of the Day:', openMusic: true },
  { id: 'this_that', title: 'This or That 📊', bg: 'linear-gradient(135deg,#0f172a,#1e3a8a)', text: 'Help me choose! 👇', sticker: { type: 'poll', question: 'Morning Coffee or Chai?', options: ['☕ Coffee', '🍵 Masala Chai'] } },
  { id: 'mood_check', title: 'Mood Slider 🔥', bg: 'linear-gradient(135deg,#3b0764,#be185d)', text: 'Rate today\'s vibe', sticker: { type: 'slider', question: 'How is your day going?', emoji: '🔥' } },
  { id: 'ama', title: 'Ask Me Anything 💬', bg: 'linear-gradient(135deg,#134e4a,#0f766e)', text: 'Drop a question below ✨', sticker: { type: 'question', question: 'Ask me anything...' } },
  { id: 'weekend', title: 'Weekend Dump ✨', bg: 'linear-gradient(135deg,#1f2937,#4b5563)', text: 'Weekend Vibes ✨ • Tap to add photo/music' },
  { id: 'quiz_me', title: 'Quick Quiz ❓', bg: 'linear-gradient(135deg,#7c2d12,#ea580c)', text: 'How well do you know me?', sticker: { type: 'quiz', question: 'My favorite hangout time?', options: ['Morning', 'Late Night', 'Evening'], correctIdx: 1 } }
];

window.openStoryTemplatesModal = () => {
  const grid = $('storyTemplatesGrid');
  if (grid) {
    grid.innerHTML = STORY_TEMPLATES_DATA.map(t => `
      <div class="stpl-card" style="background:${t.bg}" onclick="applyStoryTemplate('${t.id}')">
        <div style="font-size:15px;font-weight:800">${esc(t.title)}</div>
        <div class="xs" style="opacity:.85">Tap to use template →</div>
      </div>`).join('');
  }
  $('storyTemplatesModal')?.classList.add('show');
};

function makeTemplateCanvasDataUrl(bgCss, headline) {
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1920;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 1080, 1920);
  const cols = bgCss.match(/#[0-9a-fA-F]{3,8}/g) || ['#4f46e5', '#ec4899'];
  g.addColorStop(0, cols[0]);
  g.addColorStop(1, cols[cols.length - 1] || cols[0]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1080, 1920);
  return c.toDataURL('image/jpeg', 0.9);
}

window.applyStoryTemplate = id => {
  const tpl = STORY_TEMPLATES_DATA.find(x => x.id === id);
  if (!tpl) return;
  $('storyTemplatesModal')?.classList.remove('show');
  const bgImg = makeTemplateCanvasDataUrl(tpl.bg, tpl.title);
  openStoryEditor('image', bgImg);
  if ($('storyTextInput')) $('storyTextInput').value = tpl.text || '';
  if ($('seCaptionInput')) $('seCaptionInput').value = tpl.text || '';
  if (tpl.sticker) {
    selectedStoryInteractive = tpl.sticker;
    syncStoryInteractivePreview();
  }
  refreshStoryEditorCanvas();
  if (tpl.openMusic) setTimeout(() => toggleStoryEditorPanel('music'), 150);
};

window.openStoryDirectMusic = () => {
  const bgImg = makeTemplateCanvasDataUrl('linear-gradient(135deg,#1e1b4b,#9d174d)', 'Music');
  openStoryEditor('image', bgImg);
  setTimeout(() => toggleStoryEditorPanel('music'), 120);
};

let collageLayout = '4';
let collageImages = [];
let collagePickSlotIdx = 0;

window.openStoryCollageModal = (seedImgs = []) => {
  collageLayout = seedImgs.length === 2 ? '2v' : (seedImgs.length === 3 ? '3' : (seedImgs.length > 4 ? '6' : '4'));
  collageImages = Array.isArray(seedImgs) ? [...seedImgs] : [];
  $('storyCollageModal')?.classList.add('show');
  renderCollageCanvas();
};

window.closeStoryCollageModal = () => {
  $('storyCollageModal')?.classList.remove('show');
};

window.setCollageLayout = layout => {
  collageLayout = layout || '4';
  document.querySelectorAll('#storyCollageModal .se-vid-pill').forEach(b => {
    b.classList.toggle('active', b.getAttribute('onclick')?.includes(`'${collageLayout}'`));
  });
  renderCollageCanvas();
};

function getCollageGridSpec(layout) {
  if (layout === '2v') return { count: 2, cols: '1fr 1fr', rows: '1fr' };
  if (layout === '2h') return { count: 2, cols: '1fr', rows: '1fr 1fr' };
  if (layout === '3') return { count: 3, cols: '1fr 1fr', rows: '1fr 1fr', spanFirstCol: true };
  if (layout === '6') return { count: 6, cols: '1fr 1fr', rows: '1fr 1fr 1fr' };
  return { count: 4, cols: '1fr 1fr', rows: '1fr 1fr' };
}

function renderCollageCanvas() {
  const frame = $('scolFrame');
  if (!frame) return;
  const spec = getCollageGridSpec(collageLayout);
  frame.style.gridTemplateColumns = spec.cols;
  frame.style.gridTemplateRows = spec.rows;
  let html = '';
  for (let i = 0; i < spec.count; i++) {
    const src = collageImages[i] || '';
    const extraStyle = (spec.spanFirstCol && i === 0) ? 'grid-row:span 2' : '';
    html += `<div class="scol-cell" style="${extraStyle}" onclick="pickSingleCollageSlot(${i})">${src ? `<img src="${src}" alt="Cell ${i + 1}">` : '<span>+</span>'}</div>`;
  }
  frame.innerHTML = html;
}

window.pickSingleCollageSlot = idx => {
  collagePickSlotIdx = idx;
  const inp = $('collageSlotInput');
  if (inp) { inp.value = ''; inp.click(); }
};

window.handleSingleCollageSlotPicked = event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  compressImage(file, 900, 0.9, dataUrl => {
    collageImages[collagePickSlotIdx] = dataUrl;
    renderCollageCanvas();
  });
};

window.handleCollageFilesPicked = async event => {
  const files = Array.from(event.target.files || []).slice(0, 6);
  event.target.value = '';
  if (!files.length) return;
  for (let i = 0; i < files.length; i++) {
    const d = await new Promise(res => compressImage(files[i], 900, 0.9, u => res(u)));
    collageImages[i] = d;
  }
  if (files.length === 2) collageLayout = '2v';
  else if (files.length === 3) collageLayout = '3';
  else if (files.length >= 5) collageLayout = '6';
  else collageLayout = '4';
  renderCollageCanvas();
};

window.finishStoryCollageToEditor = async () => {
  const spec = getCollageGridSpec(collageLayout);
  const filled = collageImages.filter(Boolean);
  if (!filled.length) { alert('Tap + to add at least 1 photo to your collage.'); return; }
  const W = 1080, H = 1920, gap = 8;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, W, H);

  let rects = [];
  if (collageLayout === '2v') {
    const cw = (W - gap * 3) / 2;
    rects = [{ x: gap, y: gap, w: cw, h: H - gap * 2 }, { x: cw + gap * 2, y: gap, w: cw, h: H - gap * 2 }];
  } else if (collageLayout === '2h') {
    const ch = (H - gap * 3) / 2;
    rects = [{ x: gap, y: gap, w: W - gap * 2, h: ch }, { x: gap, y: ch + gap * 2, w: W - gap * 2, h: ch }];
  } else if (collageLayout === '3') {
    const cw = (W - gap * 3) / 2;
    const ch = (H - gap * 3) / 2;
    rects = [{ x: gap, y: gap, w: cw, h: H - gap * 2 }, { x: cw + gap * 2, y: gap, w: cw, h: ch }, { x: cw + gap * 2, y: ch + gap * 2, w: cw, h: ch }];
  } else if (collageLayout === '6') {
    const cw = (W - gap * 3) / 2;
    const ch = (H - gap * 4) / 3;
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 2; col++) {
        rects.push({ x: gap + col * (cw + gap), y: gap + r * (ch + gap), w: cw, h: ch });
      }
    }
  } else {
    const cw = (W - gap * 3) / 2;
    const ch = (H - gap * 3) / 2;
    rects = [
      { x: gap, y: gap, w: cw, h: ch },
      { x: cw + gap * 2, y: gap, w: cw, h: ch },
      { x: gap, y: ch + gap * 2, w: cw, h: ch },
      { x: cw + gap * 2, y: ch + gap * 2, w: cw, h: ch }
    ];
  }

  for (let i = 0; i < Math.min(spec.count, rects.length); i++) {
    const src = collageImages[i] || collageImages[i % filled.length];
    if (!src) continue;
    await new Promise(res => {
      const img = new Image();
      img.onload = () => {
        const b = rects[i];
        const scale = Math.max(b.w / img.width, b.h / img.height);
        const dw = img.width * scale, dh = img.height * scale;
        ctx.save();
        ctx.beginPath();
        ctx.rect(b.x, b.y, b.w, b.h);
        ctx.clip();
        ctx.drawImage(img, b.x + (b.w - dw) / 2, b.y + (b.h - dh) / 2, dw, dh);
        ctx.restore();
        res();
      };
      img.onerror = res;
      img.src = src;
    });
  }
  const collageUrl = c.toDataURL('image/jpeg', 0.92);
  closeStoryCollageModal();
  openStoryEditor('image', collageUrl);
};

window.buildCurrentStoryDraft = () => {
  const baseText = $('storyTextInput')?.value.trim() || '';
  const parts = [];
  if (baseText) parts.push(baseText);
  if (selectedStoryMention) parts.push(`@${selectedStoryMention}`);
  if (selectedStoryMusic) parts.push(`🎵 ${selectedStoryMusic}`);
  if (storyAiLabelEnabled) parts.push('✨ AI label');
  return {
    id: 'draft_' + Date.now(),
    imageData: selectedStoryMediaType === 'image' ? selectedStoryData : (selectedStoryMediaType === 'video' ? selectedStoryVideoData : ''),
    videoData: selectedStoryMediaType === 'video' ? selectedStoryVideoData : '',
    mediaType: selectedStoryMediaType,
    filterCss: selectedStoryFilterCss,
    text: parts.join(' • ')
  };
};

// ===== Instagram WYSIWYG - Editor me jo dikha, wahi Story me lagega =====
// 1080x1920 canvas pe pehle Blur BG, phir wahi Zoom / Pan / Rotate wali photo banake upload karenge
function renderStoryCanvasForPublish() {
  return new Promise((resolve) => {
    if (selectedStoryMediaType !== 'image' || !selectedStoryData) return resolve(null);
    // Agar kuch change hi nahi kiya to original hi bhejo - quality same rahegi
    if (storyZoom === 1 && storyPanX === 0 && storyPanY === 0 && storyRotate === 0 && (!selectedStoryFilterCss || selectedStoryFilterCss === 'none')) return resolve(null);
    const img = new Image();
    img.onload = () => {
      try {
        const W = 1080, H = 1920;
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d');
        // 1. Blur BG - poora canvas bharo
        ctx.filter = 'blur(40px) brightness(0.75)';
        // Cover draw for BG
        const bgScale = Math.max(W / img.width, H / img.height) * 1.15;
        const bgW = img.width * bgScale, bgH = img.height * bgScale;
        ctx.drawImage(img, (W - bgW) / 2, (H - bgH) / 2, bgW, bgH);
        ctx.filter = selectedStoryFilterCss && selectedStoryFilterCss !== 'none' ? selectedStoryFilterCss : 'none';
        // 2. Foreground - Editor wala Zoom / Pan / Rotate (actual preview box ratio se exact WYSIWYG)
        const boxR = $('seMediaBox')?.getBoundingClientRect();
        const scaleX = boxR?.width ? (W / boxR.width) : (W / 390);
        const scaleY = boxR?.height ? (H / boxR.height) : (H / 844);
        ctx.save();
        ctx.translate(W / 2 + storyPanX * scaleX, H / 2 + storyPanY * scaleY);
        ctx.rotate(storyRotate * Math.PI / 180);
        ctx.scale(storyZoom, storyZoom);
        // Contain draw
        const fgScale = Math.min(W / img.width, H / img.height);
        const fgW = img.width * fgScale, fgH = img.height * fgScale;
        ctx.drawImage(img, -fgW / 2, -fgH / 2, fgW, fgH);
        ctx.restore();
        resolve(c.toDataURL('image/jpeg', 0.92));
      } catch (e) { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = selectedStoryData;
  });
}

window.publishStory = async () => {
  const baseText = $('storyTextInput')?.value.trim() || '';
  const extraParts = [];
  if (selectedStoryMention) extraParts.push(`@${selectedStoryMention}`);
  if (storyAiLabelEnabled) extraParts.push('✨ AI label');
  const combinedText = [baseText, ...extraParts].filter(Boolean).join(' • ');

  const hasMedia = (selectedStoryMediaType === 'image' && !!selectedStoryData) || (selectedStoryMediaType === 'video' && !!selectedStoryVideoData);
  if (!hasMedia && !combinedText && !selectedStoryMusic) {
    alert('Choose a photo/video or write text for your story.');
    return;
  }

  // FIX: Editor ka photo mat udaao - sirf video pause karo, warna upload hote waqt kala screen dikhta hai
  document.querySelectorAll('#seMediaBox video, #svMedia video').forEach(v => { try { v.pause(); } catch (_) {} });
  const btn = $('publishStoryBtn');
  if (btn) btn.disabled = true;
  const toast = $('storyUploadToast');
  const prog = $('storyUploadProg');
  if (toast) toast.classList.remove('hidden');
  if (prog) prog.textContent = '20%';
  try {
    if (prog) prog.textContent = '55%';
    const me = await getDoc(doc(db, 'users', user.uid));
    const md = me.data() || {};
    if (prog) prog.textContent = '80%';
    // WYSIWYG - Editor wala Zoom/Pan/Rotate wali photo hi upload hogi, original nahi
    let finalStoryImage = selectedStoryData;
    try { const composed = await renderStoryCanvasForPublish(); if (composed) finalStoryImage = composed; } catch (_) {}
    const storyImageUrl = (selectedStoryMediaType === 'image' && finalStoryImage) ? await uploadDataUrlToCloudflare(finalStoryImage, "story-" + Date.now() + ".jpg") : '';
    let finalVideoSrc = selectedStoryVideoData;
    if (selectedStoryMediaType === 'video' && selectedStoryVideoFile) {
      const needsRender = storyVidTrimStart > 0.2
        || storyVidTrimEnd < (storyVidDuration - 0.3)
        || Math.abs(storyVidSpeed - 1) > 0.05
        || (selectedStoryFilterCss && selectedStoryFilterCss !== 'none')
        || storyVideoMuted
        || selectedStoryVideoFile.size > 4 * 1024 * 1024;
      if (needsRender) {
        if (prog) prog.textContent = 'Rendering video...';
        try {
          finalVideoSrc = await compressVideoToDataUrl(selectedStoryVideoFile, 30, storyVidTrimStart, storyVidTrimEnd, selectedStoryFilterCss, storyVidSpeed, storyVideoMuted, true);
        } catch (_) {}
      }
    }
    const storyVideoUrl = (selectedStoryMediaType === 'video' && finalVideoSrc)
      ? (selectedStoryVideoFile && finalVideoSrc === selectedStoryVideoData
          ? await uploadToCloudflare(selectedStoryVideoFile, "story-" + Date.now() + ".mp4").catch(() => uploadDataUrlToCloudflare(finalVideoSrc, "story-" + Date.now() + ".mp4"))
          : await uploadDataUrlToCloudflare(finalVideoSrc, "story-" + Date.now() + ".mp4"))
      : '';
    await addDoc(collection(db, 'stories'), {
      authorId: user.uid,
      authorName: md.displayName || user.displayName || 'Member',
      authorPhoto: md.photoURL || user.photoURL || '',
      mediaType: selectedStoryMediaType,
      imageData: selectedStoryMediaType === 'image' ? (storyImageUrl || finalStoryImage || '') : '',
      videoData: selectedStoryMediaType === 'video' ? (storyVideoUrl || finalVideoSrc || '') : '',
      filterCss: selectedStoryFilterCss || 'none',
      videoMuted: !!storyVideoMuted,
      trimStartSec: Number(storyVidTrimStart || 0),
      trimEndSec: Number(storyVidTrimEnd || 15),
      videoSpeed: Number(storyVidSpeed || 1),
      music: selectedStoryMusic || '',
      musicUrl: selectedStoryMusicUrl || '',
      musicId: selectedStoryMusicId || '',
      musicStartSec: Number(selectedStoryMusicStartSec || 0),
      musicDurationSec: Number(selectedStoryMusicDurationSec || 15),
      musicStyle: selectedStoryMusicStyle || 'card',
      musicPosX: Number(selectedStoryMusicPos.x || 50),
      musicPosY: Number(selectedStoryMusicPos.y || 24),
      musicScale: Number(selectedStoryMusicScale || 1),
      interactiveSticker: selectedStoryInteractive || null,
      mention: selectedStoryMention || '',
      aiLabeled: !!storyAiLabelEnabled,
      audience: storyAudienceMode || 'followers',
      allowedCloseFriends: storyAudienceMode === 'close_friends' ? [...getCloseFriendsSet()] : [],
      text: combinedText,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
      createdAt: serverTimestamp()
    });
    if (prog) prog.textContent = '100%';
    setTimeout(() => { if (toast) toast.classList.add('hidden'); }, 700);
    $('storyEditorModal')?.classList.remove('show');
    closeStoryGallery();
    loadStories();
  } catch (e) {
    alert(e.message);
    if (toast) toast.classList.add('hidden');
  } finally {
    if (btn) btn.disabled = false;
  }
};

let groupedStoryUsers = [], currentUserGroupIdx = 0;

async function loadStories() {
  if (!user) return;
  try {
    let myProfilePhoto = user.photoURL || '';
    let myProfileName = user.displayName || 'Your story';
    try {
      const meDoc = await getDoc(doc(db, 'users', user.uid));
      if (meDoc.exists()) {
        const md = meDoc.data() || {};
        myProfilePhoto = md.photoURL || myProfilePhoto;
        myProfileName = md.displayName || myProfileName;
      }
    } catch (_) {}

    const following = await getDocs(collection(db, 'users', user.uid, 'following'));
    const ids = [user.uid, ...following.docs.map(x => x.id)].filter(id => !blockedSet.has(id));
    const now = Date.now();
    let list = [];
    for (let i = 0; i < ids.length; i += 10) {
      const batch = ids.slice(i, i + 10);
      const snap = await getDocs(query(collection(db, 'stories'), where('authorId', 'in', batch), limit(50)));
      const cfSet = getCloseFriendsSet();
      snap.docs.forEach(d => {
        const data = d.data();
        if ((data.expiresAt || 0) <= now) return;
        const isClose = data.audience === 'close_friends';
        const isAuthor = data.authorId === user.uid;
        if (isClose && !isAuthor) {
          const allowed = Array.isArray(data.allowedCloseFriends) ? data.allowedCloseFriends : null;
          if (allowed ? !allowed.includes(user.uid) : !cfSet.has(data.authorId)) return;
        }
        list.push({ id: d.id, ...data });
      });
    }
    list.sort((a, b) => (a.expiresAt || 0) - (b.expiresAt || 0));
    const map = new Map();
    list.forEach(st => {
      if (!map.has(st.authorId)) {
        map.set(st.authorId, {
          authorId: st.authorId,
          authorName: st.authorName,
          authorPhoto: st.authorPhoto,
          stories: []
        });
      }
      const grp = map.get(st.authorId);
      grp.authorName = st.authorName || grp.authorName;
      grp.authorPhoto = st.authorPhoto || grp.authorPhoto;
      grp.stories.push(st);
    });

    const groups = [...map.values()];
    let myGrpIdx = groups.findIndex(g => g.authorId === user.uid);
    let myGrp;
    if (myGrpIdx !== -1) {
      myGrp = groups.splice(myGrpIdx, 1)[0];
      if (!myGrp.authorPhoto && myProfilePhoto) myGrp.authorPhoto = myProfilePhoto;
      groups.unshift(myGrp);
    } else {
      myGrp = {
        authorId: user.uid,
        authorName: myProfileName,
        authorPhoto: myProfilePhoto,
        stories: []
      };
      groups.unshift(myGrp);
    }

    groupedStoryUsers = groups;

renderStoriesBar();
  } catch (_) {}
}

function getStorySeenSet() {
  if (!user) return new Set();
  try {
    return new Set(JSON.parse(localStorage.getItem('qg_seen_stories_' + user.uid) || '[]'));
  } catch (_) {
    return new Set();
  }
}

function getStoryTrackingKeys(st) {
  if (!st) return [];
  const keys = [];
  if (st.id) keys.push(String(st.id));
  const ts = st.createdAt?.seconds ? String(st.createdAt.seconds) : (st.createdAt ? String(st.createdAt) : '');
  const sig = `${st.authorId || ''}_${ts}_${(st.text || '').slice(0, 24)}_${st.mediaType || 'image'}`;
  if (sig !== '__image') keys.push(sig);
  return keys;
}

function isSingleStorySeen(st, seenSet) {
  const keys = getStoryTrackingKeys(st);
  if (!keys.length) return false;
  return keys.some(k => seenSet.has(k));
}

function markSingleStorySeen(st) {
  if (!st || !user) return;
  const keys = getStoryTrackingKeys(st);
  if (!keys.length) return;
  try {
    const seenKey = 'qg_seen_stories_' + user.uid;
    const curSeen = getStorySeenSet();
    keys.forEach(k => curSeen.add(k));
    localStorage.setItem(seenKey, JSON.stringify([...curSeen]));
  } catch (_) {}
}

function renderStoriesBar() {
  const bar = $('storiesBar');
  if (!bar || !user) return;
  const seenStoryIds = getStorySeenSet();
  const groups = Array.isArray(groupedStoryUsers) ? groupedStoryUsers : [];
  const liveList = Array.isArray(window.activeLiveStreamsList) ? window.activeLiveStreamsList : [];
  if (!groups.length && !liveList.length) return;

  const liveHtml = liveList.map(ls => `
    <div class="story" onclick="watchLiveBroadcast('${esc(ls.id)}')">
      <div class="story-ring-wrap">
        <div class="story-ring-neon">
          <div class="story-inner-white">${avatarHtml(ls.hostPhoto || '', ls.hostName || 'Live', 'bubble')}</div>
        </div>
        <div class="story-live-tag">${ls.audience === 'practice' ? 'TEST' : 'LIVE'}</div>
      </div>
      <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700">${esc(ls.hostName || 'Live')}</div>
    </div>`).join('');

  bar.innerHTML = groups.map((grp, gIdx) => {
    const isMe = grp.authorId === user.uid;
    const storiesArr = grp.stories || [];
    const hasStories = storiesArr.length > 0;
    const hasUnseen = hasStories && storiesArr.some(s => !isSingleStorySeen(s, seenStoryIds));
    const hasUnseenCf = hasUnseen && storiesArr.some(s => !isSingleStorySeen(s, seenStoryIds) && s.audience === 'close_friends');
    const ringClass = hasUnseenCf ? 'story-ring-cf' : (hasUnseen ? 'story-ring-neon' : 'story-ring-seen');
    let clickAction = hasStories ? `viewUserStories(${gIdx})` : (isMe ? 'openCreateStory()' : `viewUserStories(${gIdx})`);
    let plusBadge = '';
    if (isMe) {
      plusBadge = `<div onclick="event.stopPropagation();openCreateStory()" style="position:absolute;bottom:1px;right:1px;z-index:2;width:21px;height:21px;border-radius:50%;background:#0095f6;color:#fff;border:2px solid #ffffff;display:grid;place-items:center;font-weight:900;font-size:13px;line-height:1">+</div>`;
    }
    return `
    <div class="story" onclick="${clickAction}">
      <div class="story-ring-wrap">
        <div class="${ringClass}">
          <div class="story-inner-white">${avatarHtml(grp.authorPhoto, grp.authorName, 'bubble')}</div>
        </div>
        ${plusBadge}
      </div>
      <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(isMe ? 'Your story' : grp.authorName)}</div>
    </div>` + (gIdx === 0 ? liveHtml : '');
  }).join('');
}

window.viewUserStories = gIdx => {
  window._activeHighlightContext = null;
  currentUserGroupIdx = gIdx;
  activeStories = groupedStoryUsers[gIdx]?.stories || [];
  currentStoryIdx = 0;
  renderStoryViewer();
  $('storyViewer').classList.add('show');
};

function formatStoryAge(createdAt) {
  const sec = createdAt?.seconds ? Math.max(1, Math.floor(Date.now() / 1000 - createdAt.seconds)) : 44;
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  return `${hr}h`;
}

async function recordAndCountStoryView(st, isMine) {
  if (!st || !user) return;
  try {
    if (!isMine) {
      const meSnap = await getDoc(doc(db, 'users', user.uid));
      const md = meSnap.data() || {};
      await setDoc(doc(db, 'stories', st.id, 'views', user.uid), {
        uid: user.uid,
        displayName: md.displayName || user.displayName || 'Member',
        username: md.username || '',
        photoURL: md.photoURL || user.photoURL || '',
        viewedAt: serverTimestamp()
      }, { merge: true });
    } else {
      const vSnap = await getDocs(collection(db, 'stories', st.id, 'views'));
      const lbl = $('svActivityLabel');
      if (lbl) lbl.textContent = vSnap.size > 0 ? `Activity (${vSnap.size})` : 'Activity';
    }
  } catch (_) {}
}

function startStoryProgressAnimation(durationMs) {
  const fill = document.getElementById('activeStoryProgFill');
  if (!fill) return;
  fill.style.transition = 'none';
  fill.style.width = '0%';
  void fill.offsetWidth;
  requestAnimationFrame(() => {
    fill.style.transition = `width ${Math.max(1000, durationMs)}ms linear`;
    fill.style.width = '100%';
  });
}

window.toggleStoryViewerAudioMute = () => {
  const lbl = $('svMusicMuteLbl');
  const vid = $('activeStoryVideo');
  if (activeStoryAudioEl) {
    activeStoryAudioEl.muted = !activeStoryAudioEl.muted;
    if (lbl) lbl.textContent = activeStoryAudioEl.muted ? '🔇' : '🔊';
  } else if (vid) {
    vid.muted = !vid.muted;
    if (lbl) lbl.textContent = vid.muted ? '🔇' : '🔊';
  }
};

function renderStoryViewer() {
  if (storyTimer) { clearTimeout(storyTimer); storyTimer = null; }
  stopStoryBgAudio();
  document.querySelectorAll('#svMedia video').forEach(v => {
    try { v.pause(); v.muted = true; } catch (_) {}
  });

  const st = activeStories[currentStoryIdx];
  if (!st) { closeStoryViewer(); return; }
markSingleStorySeen(st);
  renderStoriesBar();

  $('storyProgRow').innerHTML = activeStories.map((_, i) => {
    const initWidth = i < currentStoryIdx ? '100%' : '0%';
    const fillId = i === currentStoryIdx ? 'id="activeStoryProgFill"' : '';
    return `<div class="story-prog-seg"><div ${fillId} class="story-prog-fill" style="width:${initWidth};transition:none"></div></div>`;
  }).join('');

  const cfTag = st.audience === 'close_friends' ? ' <span style="color:#25D366;font-size:12px">💚</span>' : '';
  const cachedBadge = st.authorId ? verifiedBadgeHtml(getCachedBadgeArg(st.authorId), true, st.authorId) : '';
  $('svName').innerHTML = `${esc(st.authorName || 'Member')}${cachedBadge}${cfTag}`;
  if (st.authorId && !verifiedUsersCache.has(st.authorId)) {
    checkUserVerifiedById(st.authorId).then(b => {
      if (activeStories[currentStoryIdx]?.id === st.id && $('svName')) {
        $('svName').innerHTML = `${esc(st.authorName || 'Member')}${verifiedBadgeHtml(getCachedBadgeArg(st.authorId) || b, true, st.authorId)}${cfTag}`;
      }
    });
  }
  $('svTime').textContent = formatStoryAge(st.createdAt);
  $('svAvatar').innerHTML = st.authorPhoto ? `<img src="${st.authorPhoto}" alt="Avatar">` : esc((st.authorName || 'Q')[0].toUpperCase());

  const flt = st.filterCss || 'none';
  const isVideoStory = !!(st.videoData || st.mediaType === 'video');

  if (isVideoStory) {
    const vSrc = st.videoData || st.imageData || '';
    const vStart = Number(st.trimStartSec || 0);
    const vEnd = Number(st.trimEndSec || 30);
    const vSpeed = Number(st.videoSpeed || 1);
    const shouldMuteVid = !!st.videoMuted || !!st.musicUrl;
    $('svMedia').innerHTML = `<video id="activeStoryVideo" src="${vSrc}" autoplay playsinline ${shouldMuteVid ? 'muted' : ''} style="width:100%;height:100%;object-fit:contain;background:#000;filter:${flt}"></video>`;
    const vidEl = $('activeStoryVideo');
    if (vidEl) {
      vidEl.muted = shouldMuteVid;
      vidEl.playbackRate = vSpeed;
      let started = false;
      const beginVideoSync = () => {
        if (started) return;
        started = true;
        if (vStart > 0.2) {
          try { vidEl.currentTime = vStart; } catch (_) {}
        }
        const rawDur = (vidEl.duration && isFinite(vidEl.duration) && vidEl.duration > 0.5) ? vidEl.duration : 15;
        const effectiveEnd = Math.min(rawDur, vEnd > vStart ? vEnd : rawDur);
        const clipMs = Math.min(30000, Math.max(1500, ((effectiveEnd - vStart) / Math.max(0.5, vSpeed)) * 1000));
        startStoryProgressAnimation(clipMs);
        if (storyTimer) clearTimeout(storyTimer);
        storyTimer = setTimeout(() => nextStory(), clipMs + 150);
      };
      vidEl.ontimeupdate = () => {
        if (vEnd > vStart && vidEl.currentTime >= vEnd) {
          if (storyTimer) clearTimeout(storyTimer);
          nextStory();
        }
      };
      vidEl.onloadedmetadata = beginVideoSync;
      vidEl.onplaying = beginVideoSync;
      vidEl.onended = () => {
        if (storyTimer) clearTimeout(storyTimer);
        nextStory();
      };
      vidEl.play().catch(() => {
        vidEl.muted = true;
        vidEl.play().catch(() => {});
        beginVideoSync();
      });
    }
  } else if (st.imageData) {
    $('svMedia').innerHTML = `<img src="${st.imageData}" alt="Story" style="width:100%;height:100%;object-fit:contain;background:#000;filter:${flt}">`;
    startStoryProgressAnimation(5000);
    storyTimer = setTimeout(() => nextStory(), 5000);
  } else {
    $('svMedia').innerHTML = `<div class="textcard" style="font-size:24px;width:100%;height:100%;display:grid;place-items:center;padding:24px;filter:${flt}">${esc(st.text || '')}</div>`;
    startStoryProgressAnimation(5000);
    storyTimer = setTimeout(() => nextStory(), 5000);
  }

  let cleanBottomText = (st.imageData || isVideoStory) ? (st.text || '') : '';
  if (cleanBottomText && (st.music || cleanBottomText.includes('🎵'))) {
    cleanBottomText = cleanBottomText
      .split(' • ')
      .filter(part => !part.trim().startsWith('🎵'))
      .join(' • ')
      .trim();
  }
  $('svCaption').textContent = cleanBottomText;
  const isMine = st.authorId === user.uid;
  $('svReplyBar').classList.toggle('hidden', isMine);
  $('svQuickReactBar')?.classList.toggle('hidden', isMine);
  const ownerAct = $('svOwnerActions');
  if (ownerAct) ownerAct.classList.toggle('hidden', !isMine);
  const lbl = $('svActivityLabel');
  if (lbl) lbl.textContent = 'Activity';
  const mPill = $('svMusicPill');
  const mTitle = $('svMusicTitle');
  const mMute = $('svMusicMuteLbl');
  const mTopMarq = $('svTopMusicMarquee');
  const mTopMarqTxt = $('svTopMusicMarqueeTxt');
  const mFloat = $('svFloatingMusic');
  const hasAnyMusic = !!(st.musicUrl || st.music);
  if (hasAnyMusic) {
    const mStyle = st.musicStyle || 'card';
    const labelStr = (st.music || 'Music').replace(/^[\s\-•]+/, '').trim();
    if (mTopMarq && mTopMarqTxt) {
      const cleanMarq = `${labelStr}   •   ${labelStr}`;
      mTopMarqTxt.textContent = cleanMarq;
      mTopMarq.classList.remove('hidden');
    }
    mPill?.classList.add('hidden');
    if (mFloat) {
      const floatHtml = renderStoryFloatingMusicHtml(labelStr, mStyle, false);
      if (floatHtml) {
        mFloat.innerHTML = floatHtml;
        applyStoryMusicFloatTransform(mFloat, { x: st.musicPosX ?? 50, y: st.musicPosY ?? 24 }, st.musicScale ?? 1);
        mFloat.classList.remove('hidden');
      } else {
        mFloat.innerHTML = '';
        mFloat.classList.add('hidden');
      }
    }
    if (st.musicUrl) {
      if (isVideoStory && $('activeStoryVideo')) $('activeStoryVideo').muted = true;
      activeStoryAudioEl = new Audio(st.musicUrl);
      activeStoryAudioEl.loop = true;
      attachLoopedMusicRange(activeStoryAudioEl, Number(st.musicStartSec || 0), Number(st.musicDurationSec || 15));
      activeStoryAudioEl.play().catch(() => {
        if (activeStoryAudioEl) activeStoryAudioEl.muted = true;
      });
    }
  } else {
    mPill?.classList.add('hidden');
    mTopMarq?.classList.add('hidden');
    mFloat?.classList.add('hidden');
  }
  renderStoryViewerInteractive(st);
  recordAndCountStoryView(st, isMine);
}

let storyHoldPaused = false;
window.pauseStoryHold = () => {
  if (storyHoldPaused) return;
  storyHoldPaused = true;
  if (storyTimer) { clearTimeout(storyTimer); storyTimer = null; }
  const vid = $('activeStoryVideo');
  if (vid && !vid.paused) try { vid.pause(); } catch (_) {}
  if (activeStoryAudioEl && !activeStoryAudioEl.paused) try { activeStoryAudioEl.pause(); } catch (_) {}
};

window.resumeStoryHold = () => {
  if (!storyHoldPaused) return;
  storyHoldPaused = false;
  const st = activeStories[currentStoryIdx];
  if (!st || !$('storyViewer')?.classList.contains('show')) return;
  const vid = $('activeStoryVideo');
  if (vid && vid.paused) try { vid.play().catch(() => {}); } catch (_) {}
  if (activeStoryAudioEl && activeStoryAudioEl.paused) try { activeStoryAudioEl.play().catch(() => {}); } catch (_) {}
  if (!vid) {
    if (storyTimer) clearTimeout(storyTimer);
    storyTimer = setTimeout(() => nextStory(), 3200);
  }
};

window.handleStoryStageTap = e => {
  const box = $('svMedia');
  if (!box) { nextStory(); return; }
  const r = box.getBoundingClientRect();
  const relX = (e?.clientX || r.right) - r.left;
  if (relX < r.width * 0.3) prevStory();
  else nextStory();
};

window.prevStory = () => {
  if (currentStoryIdx > 0) {
    currentStoryIdx--;
    renderStoryViewer();
  } else if (currentUserGroupIdx > 0) {
    currentUserGroupIdx--;
    activeStories = groupedStoryUsers[currentUserGroupIdx]?.stories || [];
    currentStoryIdx = Math.max(0, activeStories.length - 1);
    renderStoryViewer();
  }
};

window.sendStoryQuickReaction = async emoji => {
  const st = activeStories[currentStoryIdx];
  if (!st || !user || st.authorId === user.uid || !emoji) return;
  try {
    const meSnap = await getDoc(doc(db, 'users', user.uid));
    const md = meSnap.data() || {};
    await setDoc(doc(db, 'stories', st.id, 'views', user.uid), {
      uid: user.uid,
      displayName: md.displayName || user.displayName || 'Member',
      photoURL: md.photoURL || user.photoURL || '',
      reaction: emoji,
      viewedAt: serverTimestamp()
    }, { merge: true });
    const chatId = [user.uid, st.authorId].sort().join('_');
    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      senderId: user.uid,
      senderName: md.displayName || 'Member',
      text: `Reacted ${emoji} to your story`,
      seen: false,
      hiddenFor: [],
      createdAt: serverTimestamp()
    });
    if (typeof window.qgToast === 'function') window.qgToast(`Sent ${emoji}`);
  } catch (_) {}
};

async function renderStoryViewerInteractive(st) {
  const card = $('svInteractiveCard');
  if (!card) return;
  if (!st?.interactiveSticker) { card.classList.add('hidden'); card.innerHTML = ''; return; }
  const s = st.interactiveSticker;
  let views = [];
  try {
    const snap = await getDocs(collection(db, 'stories', st.id, 'views'));
    views = snap.docs.map(d => ({ uid: d.id, ...d.data() }));
  } catch (_) {}
  const myView = views.find(v => v.uid === user?.uid) || {};
  let bodyHtml = `<div class="sv-interactive-q">${esc(s.question || '')}</div>`;

  if (s.type === 'poll' || s.type === 'quiz') {
    const picked = typeof myView.voteIdx === 'number' ? myView.voteIdx : -1;
    const totalVotes = views.filter(v => typeof v.voteIdx === 'number').length;
    bodyHtml += (s.options || []).map((opt, idx) => {
      const cnt = views.filter(v => v.voteIdx === idx).length;
      const pct = totalVotes > 0 ? Math.round((cnt / totalVotes) * 100) : 0;
      let cls = 'sv-opt-btn';
      if (picked >= 0) {
        if (s.type === 'quiz') {
          if (idx === s.correctIdx) cls += ' correct';
          else if (idx === picked) cls += ' wrong';
        } else if (idx === picked) cls += ' picked';
      }
      const pctTag = picked >= 0 ? `<span style="position:relative;z-index:2">${pct}%</span>` : '';
      const fillBar = picked >= 0 ? `<div class="sv-opt-fill" style="width:${pct}%"></div>` : '';
      return `<button type="button" class="${cls}" onclick="submitStoryInteractiveVote('${esc(st.id)}', ${idx})">${fillBar}<span style="position:relative;z-index:2">${esc(opt)}</span>${pctTag}</button>`;
    }).join('');
  } else if (s.type === 'question') {
    if (myView.questionReply) {
      bodyHtml += `<div style="background:#dcfce7;color:#166534;padding:8px 10px;border-radius:10px;font-size:12px;font-weight:700">✓ Replied: "${esc(myView.questionReply)}"</div>`;
    } else {
      bodyHtml += `<div style="display:flex;gap:6px"><input id="svQuestionInp" class="field" style="margin:0;flex:1;padding:8px 10px;font-size:12.5px" placeholder="Write answer..." onfocus="pauseStoryHold()" onblur="resumeStoryHold()"><button type="button" class="btn" style="width:auto;padding:8px 12px;font-size:12px" onclick="submitStoryQuestionReply('${esc(st.id)}')">Send</button></div>`;
    }
  } else if (s.type === 'slider') {
    const val = typeof myView.sliderValue === 'number' ? myView.sliderValue : 65;
    const vals = views.filter(v => typeof v.sliderValue === 'number').map(v => v.sliderValue);
    const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : val;
    bodyHtml += `<div style="display:flex;align-items:center;gap:8px"><span style="font-size:20px">${esc(s.emoji || '🔥')}</span><input type="range" min="0" max="100" value="${val}" style="flex:1;accent-color:#d62976" onchange="submitStorySliderVote('${esc(st.id)}', this.value)"><span class="xs muted">${avg}%</span></div>`;
  }
  card.innerHTML = bodyHtml;
  card.classList.remove('hidden');
}

window.submitStoryInteractiveVote = async (storyId, idx) => {
  if (!user || !storyId) return;
  try {
    const md = (await getDoc(doc(db, 'users', user.uid))).data() || {};
    await setDoc(doc(db, 'stories', storyId, 'views', user.uid), {
      uid: user.uid,
      displayName: md.displayName || user.displayName || 'Member',
      photoURL: md.photoURL || user.photoURL || '',
      voteIdx: idx,
      viewedAt: serverTimestamp()
    }, { merge: true });
    if (activeStories[currentStoryIdx]?.id === storyId) {
      await renderStoryViewerInteractive(activeStories[currentStoryIdx]);
    }
  } catch (_) {}
};

window.submitStoryQuestionReply = async storyId => {
  const txt = ($('svQuestionInp')?.value || '').trim();
  if (!txt || !user || !storyId) return;
  try {
    const md = (await getDoc(doc(db, 'users', user.uid))).data() || {};
    await setDoc(doc(db, 'stories', storyId, 'views', user.uid), {
      uid: user.uid,
      displayName: md.displayName || user.displayName || 'Member',
      photoURL: md.photoURL || user.photoURL || '',
      questionReply: txt,
      viewedAt: serverTimestamp()
    }, { merge: true });
    if (activeStories[currentStoryIdx]?.id === storyId) {
      await renderStoryViewerInteractive(activeStories[currentStoryIdx]);
    }
    if (typeof window.qgToast === 'function') window.qgToast('Reply sent ✓');
  } catch (_) {}
};

window.submitStorySliderVote = async (storyId, val) => {
  if (!user || !storyId) return;
  try {
    const md = (await getDoc(doc(db, 'users', user.uid))).data() || {};
    await setDoc(doc(db, 'stories', storyId, 'views', user.uid), {
      uid: user.uid,
      displayName: md.displayName || user.displayName || 'Member',
      photoURL: md.photoURL || user.photoURL || '',
      sliderValue: Number(val),
      viewedAt: serverTimestamp()
    }, { merge: true });
    if (activeStories[currentStoryIdx]?.id === storyId) {
      await renderStoryViewerInteractive(activeStories[currentStoryIdx]);
    }
  } catch (_) {}
};

window.nextStory = () => {
  if (currentStoryIdx + 1 < activeStories.length) {
    currentStoryIdx++;
    renderStoryViewer();
  } else if (currentUserGroupIdx + 1 < groupedStoryUsers.length) {
    viewUserStories(currentUserGroupIdx + 1);
  } else {
    closeStoryViewer();
  }
};

window.deleteCurrentStory = async () => {
  const st = activeStories[currentStoryIdx];
  if (!st || !confirm('Delete this story?')) return;
  await deleteDoc(doc(db, 'stories', st.id));
  activeStories.splice(currentStoryIdx, 1);
  if (activeStories.length > 0) {
    if (currentStoryIdx >= activeStories.length) currentStoryIdx = activeStories.length - 1;
    renderStoryViewer();
  } else {
    closeStoryViewer();
  }
  loadStories();
};

window.sendStoryReply = async () => {
  const st = activeStories[currentStoryIdx];
  const txt = $('storyReplyInput').value.trim();
  if (!st || !txt || st.authorId === user.uid) return;
  $('storyReplyInput').value = '';
  const chatId = [user.uid, st.authorId].sort().join('_');
  await addDoc(collection(db, 'chats', chatId, 'messages'), {
    senderId: user.uid,
    text: `Replied to story: "${txt}"`,
    seen: false,
    hiddenFor: [],
    createdAt: serverTimestamp()
  });
  createActivityNotification(st.authorId, `replied to your story: "${txt.slice(0, 40)}"`, 'story', st.id || '').catch(() => {});
  alert('Reply sent to ' + st.authorName + '!');
};

window.closeStoryViewer = () => {
  if (storyTimer) { clearTimeout(storyTimer); storyTimer = null; }
  stopStoryBgAudio();
  stopAllStoryMedia();
  $('storyViewer')?.classList.remove('show');
  renderStoriesBar();
};

function formatProfileLinkInner(website) {
  const cleanUrl = String(website || '').replace(/^https?:\/\//i, '').replace(/\/$/, '');
  return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(cleanUrl)}</span>`;
}

let activeSavedCollectionFilter = 'All';

window.switchProfileTab = tab => {
  const active = tab === 'reels' ? 'reels' : (tab === 'saved' ? 'saved' : 'posts');
  $('tabMyPosts')?.classList.toggle('active', active === 'posts');
  $('tabMyReels')?.classList.toggle('active', active === 'reels');
  $('tabSavedPosts')?.classList.toggle('active', active === 'saved');
  $('myPosts')?.classList.toggle('hidden', active !== 'posts');
  $('myReelsGrid')?.classList.toggle('hidden', active !== 'reels');
  $('savedPostsWrap')?.classList.toggle('hidden', active !== 'saved');
  if (active === 'reels') loadMyReelsGrid();
  else if (active === 'saved') loadSavedPostsGrid();
};

window.setSavedCollectionFilter = col => {
  activeSavedCollectionFilter = col || 'All';
  loadSavedPostsGrid();
};

window.createNewSavedCollection = () => {
  const name = prompt('New Collection Name (e.g. Travel, Memes, Ideas):');
  if (!name || !name.trim()) return;
  const clean = name.trim().slice(0, 28);
  let customCols = [];
  try { customCols = JSON.parse(localStorage.getItem('qg_custom_cols_' + (user?.uid || 'a')) || '[]'); } catch (_) {}
  if (!customCols.includes(clean)) customCols.push(clean);
  try { localStorage.setItem('qg_custom_cols_' + (user?.uid || 'a'), JSON.stringify(customCols)); } catch (_) {}
  activeSavedCollectionFilter = clean;
  loadSavedPostsGrid();
};

window.assignSavedItemCollection = async (savedDocId) => {
  if (!user || !savedDocId) return;
  let customCols = ['Favorites', 'Travel', 'Inspiration'];
  try {
    const arr = JSON.parse(localStorage.getItem('qg_custom_cols_' + user.uid) || '[]');
    customCols = Array.from(new Set([...customCols, ...arr]));
  } catch (_) {}
  const picked = prompt(`Enter Collection name (${customCols.join(', ')}):`, customCols[0] || 'Favorites');
  if (!picked || !picked.trim()) return;
  const colName = picked.trim().slice(0, 28);
  try {
    const arr = JSON.parse(localStorage.getItem('qg_custom_cols_' + user.uid) || '[]');
    if (!arr.includes(colName)) { arr.push(colName); localStorage.setItem('qg_custom_cols_' + user.uid, JSON.stringify(arr)); }
    await setDoc(doc(db, 'users', user.uid, 'saved', savedDocId), { collectionName: colName }, { merge: true });
    if (typeof window.qgToast === 'function') window.qgToast(`Moved to ${colName} 📁`);
    loadSavedPostsGrid();
  } catch (e) { alert(e.message); }
};

async function loadSavedPostsGrid() {
  const grid = $('savedPostsGrid');
  const colBar = $('savedCollectionsBar');
  if (!grid || !user) return;
  grid.innerHTML = '<div class="muted small" style="padding:16px;grid-column:1/-1;text-align:center">Loading saved...</div>';
  const savedDocsSnap = await getDocs(collection(db, 'users', user.uid, 'saved')).catch(() => ({ docs: [] }));
  savedSet = new Set(savedDocsSnap.docs.map(d => d.id));
  const savedMetaMap = new Map(savedDocsSnap.docs.map(d => [d.id, d.data() || {}]));

  let customCols = [];
  try { customCols = JSON.parse(localStorage.getItem('qg_custom_cols_' + user.uid) || '[]'); } catch (_) {}
  const dbCols = savedDocsSnap.docs.map(d => d.data()?.collectionName).filter(Boolean);
  const allCols = ['All', 'Favorites', ...Array.from(new Set([...customCols, ...dbCols])).filter(c => c !== 'All' && c !== 'Favorites')];
  if (colBar) {
    colBar.innerHTML = allCols.map(c => `<button type="button" class="qg-saved-col-pill ${activeSavedCollectionFilter === c ? 'active' : ''}" onclick="setSavedCollectionFilter('${esc(c).replace(/'/g, "\\'")}')">${esc(c)}</button>`).join('') +
      `<button type="button" class="qg-saved-col-pill" onclick="createNewSavedCollection()">+ Collection</button>`;
  }

  const matchingKeys = [...savedSet].filter(k => {
    if (activeSavedCollectionFilter === 'All') return true;
    return (savedMetaMap.get(k)?.collectionName || '') === activeSavedCollectionFilter;
  });

  if (!matchingKeys.length) {
    grid.innerHTML = `<div class="muted small" style="padding:24px;grid-column:1/-1;text-align:center">No saved items in "${esc(activeSavedCollectionFilter)}".</div>`;
    return;
  }
  const resolved = await Promise.all(matchingKeys.map(async key => {
    const isReel = key.startsWith('reel_');
    const targetId = isReel ? key.slice(5) : key;
    const snap = await getDoc(doc(db, isReel ? 'reels' : 'posts', targetId)).catch(() => null);
    return snap?.exists() ? { key, isReel, targetId, data: snap.data() } : null;
  }));
  const valid = resolved.filter(Boolean);
  grid.innerHTML = valid.map(item => {
    const data = item.data;
    const colBtn = `<span class="qg-tile-pin" style="bottom:6px;top:auto;right:6px;cursor:pointer" onclick="event.stopPropagation();assignSavedItemCollection('${esc(item.key)}')" title="Move to Collection">📁</span>`;
    if (item.isReel) {
      const thumb = data.coverData || (data.mediaType !== 'video' ? data.mediaData : '');
      return `<div class="tile" onclick="qgOpenReelFromFeed('${item.targetId}')">${colBtn}${thumb ? `<img src="${esc(thumb)}" alt="Saved Reel">` : `<video src="${esc(data.mediaData)}" muted playsinline preload="metadata"></video>`}<span class="ig-reel-tile-play">▶</span></div>`;
    }
    return data.imageData
      ? `<div class="tile" onclick="openSinglePost('${item.targetId}')">${colBtn}<img src="${data.imageData}" alt="Post"></div>`
      : `<div class="tile" onclick="openSinglePost('${item.targetId}')">${colBtn}${esc((data.caption || 'Post').slice(0, 35))}</div>`;
  }).join('') || '<div class="muted small" style="padding:24px;grid-column:1/-1;text-align:center">No saved items available.</div>';
}

async function loadProfile() {
  let s = await getDoc(doc(db, 'users', user.uid)), d = s.data() || {};
  if (await enforceBanLockoutIfNeeded(d)) return;
  const name = d.displayName || user.displayName || 'Member';
  const photo = d.photoURL || user.photoURL || '';
  const isPrivate = d.isPrivate !== false;
  const uname = d.username ? d.username : '';
  const selfVerActive = isAccountBadgeActive(d);
  const selfTier = getAccountVerifiedTier(d);
  verifiedUsersCache.set(user.uid, selfVerActive);
  verifiedTierCache.set(user.uid, selfTier);
  $('profLockIco')?.classList.toggle('hidden', !isPrivate);
  if ($('profTopUsername')) {
    $('profTopUsername').innerHTML = `${esc(uname || name)}${verifiedBadgeHtml(selfTier || selfVerActive, true, user.uid)}`;
  }
  const pBtn = $('privacyToggleBtn');
  if (pBtn) { pBtn.textContent = isPrivate ? 'Private 🔒' : 'Public 🌐'; pBtn.classList.toggle('active-state', isPrivate); }
  syncAdminControlsVisibility();
  syncSubscriptionUI(d);
  $('myName').innerHTML = `${esc(name)}${verifiedBadgeHtml(selfTier || selfVerActive, false, user.uid)}`;
  $('myBio').textContent = d.bio || '';
  const linkEl = $('myLink');
  if (linkEl) {
    if (d.website) {
      linkEl.innerHTML = formatProfileLinkInner(d.website);
      linkEl.href = d.website.startsWith('http') ? d.website : 'https://' + d.website;
      linkEl.classList.remove('hidden');
    } else {
      linkEl.innerHTML = '';
      linkEl.classList.add('hidden');
    }
  }
  const myCh = esc((name || 'Q')[0].toUpperCase());
  if (photo) $('myAvatar').innerHTML = `<img src="${esc(photo)}" alt="${myCh}" onerror="const p=this.parentElement;this.remove();if(p)p.textContent='${myCh}'">`;
  else $('myAvatar').textContent = myCh;
  const navPic = $('navProfilePic');
  if (navPic) {
    if (photo) navPic.innerHTML = `<img src="${photo}" alt="Profile" style="width:100%;height:100%;object-fit:cover;display:block">`;
    else navPic.textContent = (name || 'Q')[0].toUpperCase();
  }

  let p = await getDocs(query(collection(db, 'posts'), where('authorId', '==', user.uid), limit(30)));
  const sortedPosts = p.docs.filter(d => !d.data().isArchived).sort((a, b) => {
    const pinDiff = Number(!!b.data().isPinned) - Number(!!a.data().isPinned);
    if (pinDiff !== 0) return pinDiff;
    return (b.data().createdAt?.seconds || 0) - (a.data().createdAt?.seconds || 0);
  });
  $('postCount').textContent = sortedPosts.length;
  $('myPosts').innerHTML = sortedPosts.map(x => {
    const data = x.data();
    const pinBadge = data.isPinned ? `<span class="qg-tile-pin" title="Pinned">📌</span>` : '';
    const multiBadge = (Array.isArray(data.mediaList) && data.mediaList.length > 1) ? `<span class="qg-tile-pin" style="left:6px;right:auto">❐</span>` : '';
    return data.imageData
      ? `<div class="tile" onclick="openSinglePost('${x.id}')">${pinBadge}${multiBadge}<img src="${data.imageData}" alt="Post"></div>`
      : `<div class="tile" onclick="openSinglePost('${x.id}')">${pinBadge}${esc((data.caption || 'Post').slice(0, 35))}</div>`;
  }).join('');
  let f = await getDocs(collection(db, 'users', user.uid, 'followers'));
  let g = await getDocs(collection(db, 'users', user.uid, 'following'));
  $('followerCount').textContent = f.size;
  $('followingCount').textContent = g.size;
  await loadUserHighlights(user.uid, 'myHighlightsBar', true);
}

window.openUserProfile = async uid => {
  if (!uid || uid === user.uid) { go('profile'); return; }
  viewedUserId = uid;
  go('userProfile');
  $('upPosts').innerHTML = '<div class="muted small" style="padding:16px;text-align:center">Loading profile...</div>';
  try {
    const [uSnap, pSnap, fSnap, gSnap, isFollowingSnap, isFollowerSnap, reqSnap] = await Promise.all([
      getDoc(doc(db, 'users', uid)),
      getDocs(query(collection(db, 'posts'), where('authorId', '==', uid), limit(30))).catch(() => ({ docs: [] })),
      getDocs(collection(db, 'users', uid, 'followers')).catch(() => ({ size: 0 })),
      getDocs(collection(db, 'users', uid, 'following')).catch(() => ({ size: 0 })),
      getDoc(doc(db, 'users', user.uid, 'following', uid)).catch(() => ({ exists: () => false })),
      getDoc(doc(db, 'users', user.uid, 'followers', uid)).catch(() => ({ exists: () => false })),
      getDoc(doc(db, 'followRequests', uid + '_' + user.uid)).catch(() => ({ exists: () => false }))
    ]);
    const ud = uSnap.exists() ? uSnap.data() : {};
    const name = ud.displayName || 'Member';
    const topUname = ud.username ? '@' + ud.username : name;
    viewedUserName = name;
    const targetIsPrivate = ud.isPrivate !== false;
    $('upHeaderName').textContent = topUname + (targetIsPrivate ? ' 🔒' : '');
    const viewedVerActive = isAccountBadgeActive(ud);
    const viewedTier = getAccountVerifiedTier(ud);
    verifiedUsersCache.set(uid, viewedVerActive);
    verifiedTierCache.set(uid, viewedTier);
    $('upName').innerHTML = `${esc(name)}${verifiedBadgeHtml(viewedTier || viewedVerActive, false, uid)}`;
    $('upBio').textContent = ud.bio || '';
    const upLinkEl = $('upLink');
    if (upLinkEl) {
      if (ud.website) {
        upLinkEl.innerHTML = formatProfileLinkInner(ud.website);
        upLinkEl.href = ud.website.startsWith('http') ? ud.website : 'https://' + ud.website;
        upLinkEl.classList.remove('hidden');
      } else {
        upLinkEl.innerHTML = '';
        upLinkEl.classList.add('hidden');
      }
    }
    const upCh = esc((name || 'Q')[0].toUpperCase());
    if (ud.photoURL) $('upAvatar').innerHTML = `<img src="${esc(ud.photoURL)}" alt="${upCh}" onerror="const p=this.parentElement;this.remove();if(p)p.textContent='${upCh}'">`;
    else $('upAvatar').textContent = upCh;
    $('upFollowerCount').textContent = fSnap?.size || 0;
    $('upFollowingCount').textContent = gSnap?.size || 0;
    const isFollowing = isFollowingSnap?.exists() || false;
    const isMutual = isFollowing && (isFollowerSnap?.exists() || false);
    const canMsgViewedUser = isMutual || (!targetIsPrivate && !blockedSet.has(uid));
    $('upMsgBtn').classList.toggle('hidden', !canMsgViewedUser);
    const isCf = getCloseFriendsSet().has(uid);
    const cfBtn = $('upCloseFriendBtn');
    if (cfBtn) {
      cfBtn.textContent = isCf ? '💚 Close Friend' : '💚';
      cfBtn.classList.toggle('active-state', isCf);
    }
    const isFav = getFavoriteUsersSet().has(uid);
    const favBtn = $('upFavoriteBtn');
    if (favBtn) {
      favBtn.textContent = isFav ? '⭐ Favorite' : '☆';
      favBtn.classList.toggle('active-state', isFav);
    }
    const isRequested = reqSnap?.exists() || false;
    const isBlocked = blockedSet.has(uid);
    $('upBlockBtn').textContent = isBlocked ? 'Unblock' : 'Block';
    if (isFollowing) {
      $('upFollowWrap').innerHTML = `<button class="btn2 active-state" style="width:100%" onclick="unfollowUser('${uid}').then(()=>openUserProfile('${uid}'))">Following</button>`;
    } else if (isRequested) {
      $('upFollowWrap').innerHTML = `<button class="btn2 active-state" style="width:100%" onclick="cancelRequest('${uid}').then(()=>openUserProfile('${uid}'))">Requested</button>`;
    } else {
      $('upFollowWrap').innerHTML = `<button class="btn" style="padding:8px" onclick="followUser('${uid}').then(()=>openUserProfile('${uid}'))">Follow</button>`;
    }
    const upHl = $('upHighlightsBar');
    if (upHl) {
      if (!isFollowing && targetIsPrivate) {
        upHl.classList.add('hidden');
        upHl.innerHTML = '';
      } else {
        await loadUserHighlights(uid, 'upHighlightsBar', false);
        upHl.classList.toggle('hidden', !upHl.innerHTML.trim());
      }
    }
    const docs = (pSnap?.docs || []).filter(d => !d.data().isArchived);
    const sorted = docs.sort((a, b) => {
      const pinDiff = Number(!!b.data().isPinned) - Number(!!a.data().isPinned);
      if (pinDiff !== 0) return pinDiff;
      return (b.data().createdAt?.seconds || 0) - (a.data().createdAt?.seconds || 0);
    });
    $('upPostCount').textContent = sorted.length;
    if (!isFollowing && targetIsPrivate) {
      $('upPosts').innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:32px 16px"><div style="font-size:28px;margin-bottom:8px">🔒</div><b>This Account is Private</b><div class="muted small">Follow this account to see their photos and posts.</div></div>';
    } else {
      $('upPosts').innerHTML = sorted.map(x => {
        const data = x.data();
        const pinBadge = data.isPinned ? `<span class="qg-tile-pin" title="Pinned">📌</span>` : '';
        const multiBadge = (Array.isArray(data.mediaList) && data.mediaList.length > 1) ? `<span class="qg-tile-pin" style="left:6px;right:auto">❐</span>` : '';
        return data.imageData
          ? `<div class="tile" onclick="openSinglePost('${x.id}')">${pinBadge}${multiBadge}<img src="${data.imageData}" alt="Post"></div>`
          : `<div class="tile" onclick="openSinglePost('${x.id}')">${pinBadge}${esc((data.caption || 'Post').slice(0, 35))}</div>`;
      }).join('') || '<div class="muted small" style="padding:20px;grid-column:1/-1;text-align:center">No posts yet.</div>';
    }
  } catch (e) {
    $('upPosts').innerHTML = `<div class="card muted">Error loading profile: ${esc(e.message)}</div>`;
  }
};

window.messageViewedUser = () => {
  if (viewedUserId) openChat(viewedUserId, viewedUserName || 'Chat');
};

window.openSinglePost = async postId => {
  const [pSnap, likeSnap] = await Promise.all([
    getDoc(doc(db, 'posts', postId)),
    getDoc(doc(db, 'posts', postId, 'likes', user.uid))
  ]);
  if (!pSnap.exists()) return;
  $('singlePostContainer').innerHTML = postHtml(postId, pSnap.data(), likeSnap.exists());
  $('postModal').classList.add('show');
};

let activeFeedFilterMode = 'all'; // 'all' | 'favorites'

function getFavoriteUsersSet() {
  try {
    const arr = JSON.parse(localStorage.getItem('qg_favorites_' + (user?.uid || 'anon')) || '[]');
    return new Set(Array.isArray(arr) ? arr.filter(Boolean) : []);
  } catch (_) { return new Set(); }
}

window.toggleViewedFavoriteUser = async () => {
  if (!viewedUserId || !user) return;
  const set = getFavoriteUsersSet();
  if (set.has(viewedUserId)) set.delete(viewedUserId);
  else set.add(viewedUserId);
  const arr = [...set];
  try { localStorage.setItem('qg_favorites_' + user.uid, JSON.stringify(arr)); } catch (_) {}
  setDoc(doc(db, 'users', user.uid), { favoriteUids: arr }, { merge: true }).catch(() => {});
  const isNow = set.has(viewedUserId);
  const favBtn = $('upFavoriteBtn');
  if (favBtn) {
    favBtn.textContent = isNow ? '⭐ Favorite' : '☆';
    favBtn.classList.toggle('active-state', isNow);
  }
  if (typeof window.qgToast === 'function') window.qgToast(isNow ? 'Added to Favorites ⭐' : 'Removed from Favorites');
};

window.toggleFeedModeMenu = () => {
  const m = $('feedModeMenu');
  if (!m) { go('feed'); return; }
  m.classList.toggle('hidden');
};

window.setFeedFilterMode = mode => {
  activeFeedFilterMode = mode === 'favorites' ? 'favorites' : 'all';
  $('feedModeMenu')?.classList.add('hidden');
  const lbl = $('feedHeaderLogoLabel');
  if (lbl) lbl.textContent = activeFeedFilterMode === 'favorites' ? 'Favorites' : 'Quickgram';
  go('feed');
  loadFeed();
};

let suggestedUsersCache = [];
let hideSuggestedForSession = false;

function getDismissedSuggestedSet() {
  try {
    const arr = JSON.parse(localStorage.getItem('qg_dismissed_sug_' + (user?.uid || 'anon')) || '[]');
    return new Set(Array.isArray(arr) ? arr : []);
  } catch (_) { return new Set(); }
}

function addDismissedSuggestedUid(uid) {
  try {
    const set = getDismissedSuggestedSet();
    set.add(uid);
    localStorage.setItem('qg_dismissed_sug_' + (user?.uid || 'anon'), JSON.stringify([...set].slice(-80)));
  } catch (_) {}
}

window.dismissSuggestedUserCard = (uid, btn) => {
  if (!uid) return;
  addDismissedSuggestedUid(uid);
  suggestedUsersCache = suggestedUsersCache.filter(x => x.uid !== uid);
  const card = btn?.closest?.('.qg-sug-card');
  if (card) card.remove();
  const rail = document.getElementById('qgSugRail');
  if (rail && !rail.children.length) {
    rail.closest('.qg-sug-wrap')?.remove();
  }
};

window.toggleSuggestedFollowBtn = async (uid, followsYou, btn) => {
  if (!uid || !user || !btn) return;
  const isAlready = btn.classList.contains('following');
  btn.disabled = true;
  try {
    if (isAlready) {
      await unfollowUser(uid);
      btn.classList.remove('following');
      btn.textContent = followsYou ? 'Follow back' : 'Follow';
    } else {
      await followUser(uid);
      btn.classList.add('following');
      btn.textContent = btn.getAttribute('data-priv') === '1' ? 'Requested' : 'Following';
    }
  } catch (e) {
    alert(e.message);
  } finally {
    btn.disabled = false;
  }
};

window.openSuggestedMenuOptions = () => {
  window.qgOpenSheet?.('Suggested for you', `
    <div class="ig-mlist">
      <div class="ig-mitem" onclick="$('postModal').classList.remove('show');hideSuggestedForSession=false;loadFeed()"><span>🔄</span><span><b>Refresh suggestions</b></span></div>
      <div class="ig-mitem" onclick="$('postModal').classList.remove('show');hideSuggestedForSession=true;document.querySelector('.qg-sug-wrap')?.remove()"><span>🙈</span><span>Hide Suggested for now</span></div>
    </div>`);
};

window.openSeeAllSuggestedModal = () => {
  $('userListTitle').textContent = 'Suggested for you';
  const listHtml = suggestedUsersCache.length
    ? suggestedUsersCache.map(s => {
        const subLbl = s.mutualCount > 0
          ? `${s.mutualCount} mutual${s.mutualCount > 1 ? 's' : ''}`
          : (s.followsYou ? 'Follows you' : 'Suggested for you');
        const btnText = s.followsYou ? 'Follow back' : 'Follow';
        return `<div class="row" style="cursor:pointer;justify-content:space-between;align-items:center;gap:10px" onclick="$('userListModal').classList.remove('show');openUserProfile('${s.uid}')">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
            ${avatarHtml(s.photoURL, s.name)}
            <div style="min-width:0">
              <b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(s.label)}${verifiedBadgeHtml(isAccountBadgeActive(s), true, s.uid)}</b>
              <div class="xs muted">${esc(subLbl)}</div>
            </div>
          </div>
          <button type="button" class="btn qg-btn-blue" data-priv="${s.isPrivate !== false ? '1' : '0'}" style="padding:7px 14px;font-size:12.5px" onclick="event.stopPropagation();toggleSuggestedFollowBtn('${s.uid}', ${!!s.followsYou}, this)">${btnText}</button>
        </div>`;
      }).join('')
    : '<div class="muted small" style="text-align:center;padding:20px">No more suggestions right now.</div>';
  $('userListContent').innerHTML = listHtml;
  $('userListModal').classList.add('show');
};

async function buildSuggestedForYouHtml(followingIdsArr = []) {
  if (hideSuggestedForSession || !user) return '';
  try {
    const followingSet = new Set(followingIdsArr);
    const dismissedSet = getDismissedSuggestedSet();
    const [uSnap, myFolSnap] = await Promise.all([
      getDocs(query(collection(db, 'users'), limit(50))),
      getDocs(collection(db, 'users', user.uid, 'followers')).catch(() => ({ docs: [] }))
    ]);
    const myFollowersSet = new Set(myFolSnap.docs.map(d => d.id));
    const userById = new Map();
    uSnap.docs.forEach(d => userById.set(d.id, { uid: d.id, ...d.data() }));

    const candidates = uSnap.docs
      .map(d => ({ uid: d.id, ...d.data() }))
      .filter(u => u.uid !== user.uid && !followingSet.has(u.uid) && !blockedSet.has(u.uid) && !dismissedSet.has(u.uid));

    if (!candidates.length) return '';

    const enriched = await Promise.all(candidates.slice(0, 24).map(async u => {
      const followsYou = myFollowersSet.has(u.uid);
      let mutualList = [];
      try {
        const cfSnap = await getDocs(query(collection(db, 'users', u.uid, 'followers'), limit(25)));
        mutualList = cfSnap.docs
          .map(x => x.id)
          .filter(mid => mid !== user.uid && (followingSet.has(mid) || myFollowersSet.has(mid)));
      } catch (_) {}
      const mutualAvatars = mutualList.slice(0, 3).map(mid => {
        const mu = userById.get(mid) || {};
        return { name: mu.displayName || 'F', photoURL: mu.photoURL || '' };
      });
      const label = u.username ? u.username : (u.displayName || 'Member');
      return {
        ...u,
        label,
        name: u.displayName || 'Member',
        followsYou,
        mutualCount: mutualList.length,
        mutualAvatars,
        _rank: (followsYou ? 100 : 0) + mutualList.length * 10 + (u.photoURL ? 2 : 0)
      };
    }));

    suggestedUsersCache = enriched.sort((a, b) => b._rank - a._rank);
    const cardsHtml = suggestedUsersCache.slice(0, 14).map(s => {
      const ch = esc((s.label || 'Q')[0].toUpperCase());
      const avHtml = s.photoURL
        ? `<img src="${esc(s.photoURL)}" alt="${ch}" onerror="const p=this.parentElement;this.remove();if(p)p.textContent='${ch}'">`
        : ch;
      const stackHtml = s.mutualAvatars.length
        ? `<div class="qg-sug-mstack">${s.mutualAvatars.map(m => m.photoURL ? `<img src="${esc(m.photoURL)}" alt="">` : `<span>${esc((m.name || 'Q')[0].toUpperCase())}</span>`).join('')}</div>`
        : '';
      const mutualTxt = s.mutualCount > 0
        ? `${s.mutualCount} mutual${s.mutualCount > 1 ? 's' : ''}`
        : (s.followsYou ? 'Follows you' : 'Suggested for you');
      const btnText = s.followsYou ? 'Follow back' : 'Follow';
      return `
        <div class="qg-sug-card">
          <button type="button" class="qg-sug-dismiss" onclick="dismissSuggestedUserCard('${s.uid}', this)" title="Dismiss">✕</button>
          <div class="qg-sug-av" onclick="openUserProfile('${s.uid}')">${avHtml}</div>
          <div class="qg-sug-name" onclick="openUserProfile('${s.uid}')">${esc(s.label)}${verifiedBadgeHtml(isAccountBadgeActive(s), true, s.uid)}</div>
          <div class="qg-sug-mutual">${stackHtml}<span>${esc(mutualTxt)}</span></div>
          <button type="button" class="qg-sug-follow-btn" data-priv="${s.isPrivate !== false ? '1' : '0'}" onclick="toggleSuggestedFollowBtn('${s.uid}', ${!!s.followsYou}, this)">${btnText}</button>
        </div>`;
    }).join('');

    return `
      <div class="qg-sug-wrap">
        <div class="qg-sug-hdr">
          <span class="qg-sug-title">Suggested for you</span>
          <div class="qg-sug-actions">
            <button type="button" class="qg-sug-seeall" onclick="openSeeAllSuggestedModal()">See all</button>
            <button type="button" class="qg-sug-more" onclick="openSuggestedMenuOptions()" aria-label="More">⋮</button>
          </div>
        </div>
        <div id="qgSugRail" class="qg-sug-rail">${cardsHtml}</div>
      </div>`;
  } catch (_) {
    return '';
  }
}

async function loadFeed() {
  if (!user) return;
  ensureFeedInstagramCSS();
  try {
    let following = await getDocs(collection(db, 'users', user.uid, 'following'));
    let ids = [user.uid, ...following.docs.map(x => x.id)].filter(id => !blockedSet.has(id));
    if (activeFeedFilterMode === 'favorites') {
      const favSet = getFavoriteUsersSet();
      ids = ids.filter(id => favSet.has(id));
      if (!ids.length) {
        $('feedList').innerHTML = '<div style="text-align:center;padding:44px 20px"><h3>⭐ No Favorites Yet</h3><p class="muted small">Open any friend\'s profile and tap ☆ to add them to your Favorites feed.</p><button type="button" class="btn" style="width:auto;margin-top:8px" onclick="setFeedFilterMode(\'all\')">Back to Following</button></div>';
        return;
      }
    }
    let docs = [];
    for (let i = 0; i < ids.length; i += 10) {
      let batch = ids.slice(i, i + 10);
      let snap = await getDocs(query(collection(db, 'posts'), where('authorId', 'in', batch), limit(30)));
      docs.push(...snap.docs);
    }
    docs = docs.filter(d => !hiddenPostsSet.has(d.id) && !d.data().isArchived);
    // Instagram jaisa MIX Feed - Post + Reel ek hi Feed me, time ke hisaab se sorted
    let reelDocs = [];
    try {
      const reelSnap = await getDocs(query(collection(db, 'reels'), limit(30)));
      reelDocs = reelSnap.docs.filter(d => !blockedSet.has(d.data().authorId) && ids.includes(d.data().authorId));
    } catch (_) {}
    const mixed = [
      ...docs.map(d => ({ kind: 'post', id: d.id, data: d.data(), ts: d.data().createdAt?.seconds || 0 })),
      ...reelDocs.map(d => ({ kind: 'reel', id: d.id, data: d.data(), ts: d.data().createdAt?.seconds || 0 }))
    ].sort((a, b) => b.ts - a.ts);
    // Background me purani bhari photo ko Cloudflare pe shift karo - feed rukegi nahi
    setTimeout(() => { docs.forEach(d => migrateOldPostToCloudflare(d.id, d.data())); }, 1500);
    const authorIds = [...new Set(mixed.map(m => m.data.authorId).filter(Boolean))];
    await Promise.all(authorIds.map(aid => checkUserVerifiedById(aid)));
    const [htmlList, sugHtml] = await Promise.all([
      Promise.all(mixed.map(async m => {
        if (m.kind === 'reel') {
          const likeSnap = await getDoc(doc(db, 'reels', m.id, 'likes', user.uid));
          return feedReelHtml(m.id, m.data, likeSnap.exists());
        }
        const likeSnap = await getDoc(doc(db, 'posts', m.id, 'likes', user.uid));
        return postHtml(m.id, m.data, likeSnap.exists());
      })),
      activeFeedFilterMode === 'all' ? buildSuggestedForYouHtml(ids) : Promise.resolve('')
    ]);
    if (sugHtml) {
      if (htmlList.length >= 2) htmlList.splice(2, 0, sugHtml);
      else htmlList.push(sugHtml);
    }
    $('feedList').innerHTML = htmlList.join('') || '<div style="text-align:center;padding:40px 20px"><h3>Welcome to Quickgram</h3><p class="muted small">Tap ＋ below to share your first photo or ⌕ to discover people!</p></div>';
    setTimeout(qgSetupFeedVideoObserver, 200);
  } catch (e) { $('feedList').innerHTML = `<div class="card muted">Feed error: ${esc(e.message)}</div>`; }
}

// Instagram Style Action SVGs
const igSvgLike = (liked) => liked
  ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="#ff3040"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`
  : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
const igSvgComment = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>`;
const igSvgShare = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`;
const igSvgSave = (saved) => saved
  ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`
  : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`;

// Feed me Reel ka card - Instagram jaisa, photo wali post jaisa hi dikhega, video khud chalega
function feedReelHtml(id, r, isLiked) {
  const isSaved = savedSet.has('reel_' + id);
  const vidId = 'feedvid-' + id;
  const mediaHtml = r.mediaType === 'video'
    ? `<div class="qg-feed-video-wrap" id="wrap-${vidId}" onclick="qgOpenReelFromFeed('${id}')"><video id="${vidId}" src="${r.mediaData}" autoplay muted playsinline preload="metadata" onended="qgShowReelEndOverlay('${id}','${vidId}')"></video><button class="qg-mic-btn" onclick="event.stopPropagation();qgToggleFeedMic(this,'${vidId}')">🔇</button><div class="xs muted" style="position:absolute;left:12px;bottom:12px;color:#fff;background:rgba(0,0,0,0.5);padding:4px 8px;border-radius:12px">Tap to open in Reels</div></div>`
    : `<img src="${r.mediaData}" alt="Reel" onclick="qgOpenReelFromFeed('${id}')">`;
  const locHtml = '';
  return `<article class="post" id="feed-reel-${id}">
    <div class="posthead">
      <div style="display:flex;align-items:center;gap:10px;cursor:pointer" class="grow" onclick="openUserProfile('${r.authorId}')">
        ${avatarHtml(r.authorPhoto, r.authorName)}
        <div class="grow"><b style="font-size:13px">${esc(r.authorName || 'Member')}${verifiedBadgeHtml(getCachedBadgeArg(r.authorId), true, r.authorId)}</b><div class="xs muted">🎬 Reel • ${esc(r.audio || 'Original Audio')}</div></div>
      </div>
      <button class="h-btn" style="font-size:20px;font-weight:700" onclick="openReelOptions('${id}', ${r.authorId === user.uid})">⋮</button>
    </div>
    <div class="postimg" ondblclick="triggerHeartBurst(this);likeReel('${id}', true)">${mediaHtml}</div>
    <div class="actions">
      <button data-like-reel="${id}" onclick="likeReel('${id}')">${igSvgLike(isLiked)}</button>
      <button onclick="openReelComments('${id}')">${igSvgComment}</button>
      <button onclick="sharePost('${id}')">${igSvgShare}</button>
      <button data-save-reel="${id}" style="margin-left:auto;opacity:${isSaved ? '1' : '0.6'}" onclick="toggleSaveReel('${id}')">${igSvgSave(isSaved)}</button>
    </div>
    <div class="caption" style="font-weight:700;font-size:13px;cursor:pointer" data-reel-likecnt="${id}" onclick="openLikesListModal('reel','${id}')">${r.hideLikeCount ? 'Likes' : (r.likeCount || 0) + ' likes'}</div>
    ${r.caption ? `<div class="caption"><b>${esc(r.authorName || 'Member')}</b> ${formatLinkifiedText(r.caption)}</div>` : ''}
  </article>`;
}

async function loadExplore() {
  if (!user) return;
  const grid = $('exploreGrid');
  try {
    const [usersSnap, postsSnap, reelsSnap] = await Promise.all([
      getDocs(query(collection(db, 'users'), limit(60))),
      getDocs(query(collection(db, 'posts'), limit(60))),
      getDocs(query(collection(db, 'reels'), limit(40))).catch(() => ({ docs: [] }))
    ]);
    const publicUsers = new Map();
    usersSnap.docs.forEach(u => {
      const ud = u.data() || {};
      cacheUserVerification(u.id, ud);
      if (ud.isPrivate === false && !blockedSet.has(u.id)) {
        publicUsers.set(u.id, ud);
      }
    });
    const BOOST_SEC = 72 * 3600;
    const items = [
      ...postsSnap.docs.filter(p => publicUsers.has(p.data().authorId) && !p.data().isArchived).map(p => ({ kind: 'post', id: p.id, d: p.data() })),
      ...reelsSnap.docs.filter(r => !blockedSet.has(r.data().authorId)).map(r => ({ kind: 'reel', id: r.id, d: r.data() }))
    ];
    items.sort((a, b) => {
      const ad = a.d, bd = b.d;
      const aBoost = (getAccountVerifiedTier(publicUsers.get(ad.authorId)) === 'creator_699' || publicUsers.get(ad.authorId)?.creatorReachBoost) ? BOOST_SEC : 0;
      const bBoost = (getAccountVerifiedTier(publicUsers.get(bd.authorId)) === 'creator_699' || publicUsers.get(bd.authorId)?.creatorReachBoost) ? BOOST_SEC : 0;
      return ((bd.createdAt?.seconds || 0) + bBoost) - ((ad.createdAt?.seconds || 0) + aBoost);
    });

    grid.innerHTML = items.slice(0, 36).map(item => {
      const data = item.d;
      if (item.kind === 'reel') {
        const thumb = data.coverData || (data.mediaType !== 'video' ? data.mediaData : '');
        return `<div class="tile" onclick="qgOpenReelFromFeed('${item.id}')">${thumb ? `<img src="${esc(thumb)}" alt="Explore Reel">` : `<video src="${esc(data.mediaData)}" muted playsinline preload="metadata"></video>`}<span class="ig-reel-tile-play">▶</span></div>`;
      }
      const multiBadge = (Array.isArray(data.mediaList) && data.mediaList.length > 1) ? `<span class="qg-tile-pin" style="left:6px;right:auto">❐</span>` : '';
      return data.imageData
        ? `<div class="tile" onclick="openSinglePost('${item.id}')">${multiBadge}<img src="${data.imageData}" alt="Explore"></div>`
        : `<div class="tile" onclick="openSinglePost('${item.id}')">${esc((data.caption || 'Post').slice(0, 35))}</div>`;
    }).join('') || '<div class="muted small" style="grid-column:1/-1;text-align:center;padding:24px">No public posts or reels yet.</div>';
  } catch (_) {}
}

window.toggleSavePost = async id => {
  if (!user) return;
  const ref = doc(db, 'users', user.uid, 'saved', id);
  const btns = document.querySelectorAll(`[data-save="${id}"]`);
  if (savedSet.has(id)) {
    await deleteDoc(ref);
    savedSet.delete(id);
    btns.forEach(b => { b.innerHTML = igSvgSave(false); b.style.opacity = '0.6'; });
  } else {
    await setDoc(ref, { postId: id, savedAt: serverTimestamp() });
    savedSet.add(id);
    btns.forEach(b => { b.innerHTML = igSvgSave(true); b.style.opacity = '1'; });
  }
};

window.togglePostFeedMusic = (postId, audioUrl, btn, startSec = 0, durSec = 30) => {
  if (!audioUrl) return;
  if (activePostAudioEl && activePostAudioId === postId) {
    window.stopSharedPostAndPreviewAudio();
    return;
  }
  window.stopSharedPostAndPreviewAudio();
  const a = new Audio(audioUrl);
  a.loop = true;
  attachLoopedMusicRange(a, Number(startSec || 0), Number(durSec || 30));
  activePostAudioEl = a;
  activePostAudioId = postId;
  if (btn) btn.textContent = '⏸ Pause';
  a.play().catch(() => { if (btn) btn.textContent = '▶ Play'; });
};

window.clearPostMusicSelection = () => {
  selectedPostMusic = { id: '', title: '', artist: '', url: '', startSec: 0, durSec: 30 };
  if ($('postPickedMusicLbl')) $('postPickedMusicLbl').textContent = 'No song selected';
  $('postMusicClearBtn')?.classList.add('hidden');
};

window.onPostCarouselScroll = (track, postId, total) => {
  if (!track || !total) return;
  const idx = Math.max(0, Math.min(total - 1, Math.round(track.scrollLeft / Math.max(track.clientWidth, 1))));
  const badge = document.getElementById('carbadge-' + postId);
  if (badge) badge.textContent = `${idx + 1}/${total}`;
  const dotsWrap = document.getElementById('cardots-' + postId);
  if (dotsWrap) {
    [...dotsWrap.children].forEach((d, i) => d.classList.toggle('active', i === idx));
  }
};

function postHtml(id, p, isLiked) {
  const isSaved = savedSet.has(id);
  const slides = (Array.isArray(p.mediaList) && p.mediaList.length > 0)
    ? p.mediaList.filter(Boolean)
    : (p.imageData ? [p.imageData] : []);
  let mediaHtml = '';
  let dotsHtml = '';
  if (slides.length > 1) {
    mediaHtml = `
      <div class="qg-carousel">
        <span id="carbadge-${esc(id)}" class="qg-carousel-badge">1/${slides.length}</span>
        <div class="qg-carousel-track" onscroll="onPostCarouselScroll(this, '${esc(id)}', ${slides.length})">
          ${slides.map((src, idx) => `<div class="qg-carousel-slide"><img src="${src}" alt="Slide ${idx + 1}"></div>`).join('')}
        </div>
      </div>`;
    dotsHtml = `<div id="cardots-${esc(id)}" class="qg-carousel-dots">${slides.map((_, i) => `<span class="qg-carousel-dot ${i === 0 ? 'active' : ''}"></span>`).join('')}</div>`;
  } else if (slides.length === 1) {
    mediaHtml = `<img src="${slides[0]}" alt="Post photo">`;
  } else {
    mediaHtml = `<div class="textcard">${formatLinkifiedText(p.caption || '')}</div>`;
  }
  const captionBlock = slides.length > 0 && p.caption
    ? `<div class="caption"><b>${esc(p.authorName || 'Member')}</b> ${formatLinkifiedText(p.caption)}</div>`
    : '';
  const locHtml = p.location ? `<div class="xs muted">${esc(p.location)}</div>` : '';
  const musicTitle = p.musicTitle || p.audio || '';
  const musicArtist = p.musicArtist || p.audioCreatorName || '';
  const musicUrl = p.musicUrl || p.audioData || '';
  const mStart = Number(p.musicStartSec || 0);
  const mDur = Number(p.musicDurationSec || 30);
  const isPlayingThis = activePostAudioId === id && activePostAudioEl && !activePostAudioEl.paused;
  const musicBarHtml = (musicUrl || musicTitle)
    ? `<div class="post-music-bar">
         <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">🎵 <b>${esc(musicTitle || 'Music')}</b>${musicArtist ? ' • ' + esc(musicArtist) : ''}</span>
         ${musicUrl ? `<button type="button" class="post-music-play" onclick="togglePostFeedMusic('${esc(id)}', '${esc(musicUrl).replace(/'/g, "\\'")}', this, ${mStart}, ${mDur})">${isPlayingThis ? '⏸ Pause' : '▶ Play'}</button>` : ''}
       </div>`
    : '';
  return `<article class="post" id="post-${id}">
    <div class="posthead">
      <div style="display:flex;align-items:center;gap:10px;cursor:pointer" class="grow" onclick="$('postModal').classList.remove('show');openUserProfile('${p.authorId}')">
        ${avatarHtml(p.authorPhoto, p.authorName)}
        <div class="grow"><b style="font-size:13px">${esc(p.authorName || 'Member')}${verifiedBadgeHtml(getCachedBadgeArg(p.authorId), true, p.authorId)}</b>${locHtml}</div>
      </div>
      <button class="h-btn" style="font-size:20px;font-weight:700" onclick="openPostOptions('${id}')">⋮</button>
    </div>
    ${musicBarHtml}
    <div class="postimg" ondblclick="triggerHeartBurst(this);likePost('${id}', true)">${mediaHtml}</div>
    ${dotsHtml}
    <div class="actions">
      <button data-like="${id}" onclick="likePost('${id}')">${igSvgLike(isLiked)}</button>
      <button onclick="openComments('${id}')">${igSvgComment}</button>
      <button onclick="sharePost('${id}')">${igSvgShare}</button>
      <button data-save="${id}" style="margin-left:auto;opacity:${isSaved ? '1' : '0.6'}" onclick="toggleSavePost('${id}')">${igSvgSave(isSaved)}</button>
    </div>
    <div class="caption" style="font-weight:700;font-size:13px;cursor:pointer" data-likecnt="${id}" onclick="openLikesListModal('post','${id}')">${p.hideLikeCount ? 'Likes' : (p.likeCount || 0) + ' likes'}</div>
    ${p.shareCount ? `<div class="caption xs muted" data-sharecnt="${id}" style="${p.hideShareCount ? 'display:none' : ''}">${p.shareCount} shares</div>` : ''}
    ${captionBlock}
  </article>`;
}


let isCreatePostScheduled = false;

window.toggleCreatePostSchedule = () => {
  if (!isCreatePostScheduled && !hasCreatorProAccess()) {
    let existing = [];
    try { existing = JSON.parse(localStorage.getItem('qg_scheduled') || '[]'); } catch (_) {}
    if (existing.length >= 1) {
      if (typeof window.qgToast === 'function') window.qgToast('Unlimited Scheduled Posts is a Creator Pro feature 🚀');
      openVerifiedPlansModal();
      return;
    }
  }
  isCreatePostScheduled = !isCreatePostScheduled;
  const btn = $('schedulePostToggleBtn');
  const box = $('schedulePostFields');
  if (btn) {
    btn.textContent = isCreatePostScheduled ? 'Schedule: ON' : 'Schedule: OFF';
    btn.classList.toggle('active-state', isCreatePostScheduled);
  }
  if (box) {
    box.classList.toggle('hidden', !isCreatePostScheduled);
  }
  if (isCreatePostScheduled && $('schedulePostTimeInput') && !$('schedulePostTimeInput').value) {
    const dt = new Date(Date.now() + 3600 * 1000);
    const pad = n => String(n).padStart(2, '0');
    $('schedulePostTimeInput').value = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
  }
};

window.saveCurrentPostAsDraft = async () => {
  if (!user) return;
  const caption = $('caption').value.trim();
  const loc = $('postLocation').value.trim();
  if (!caption && !selectedImageData) {
    $('postMsg').textContent = 'Write a caption or select a photo to save draft.';
    return;
  }
  let drafts = [];
  try { drafts = JSON.parse(localStorage.getItem('qg_drafts') || '[]'); } catch (_) {}
  if (!hasCreatorProAccess() && drafts.length >= 1) {
    if (typeof window.qgToast === 'function') window.qgToast('Unlimited Drafts is a Creator Pro feature 🚀');
    openVerifiedPlansModal();
    return;
  }
  drafts.unshift({
    id: 'draft_' + Date.now(),
    caption,
    location: loc,
    imageData: selectedImageData || '',
    createdAt: Date.now()
  });
  localStorage.setItem('qg_drafts', JSON.stringify(drafts));
  $('caption').value = '';
  $('postLocation').value = '';
  clearPhoto();
  $('postMsg').textContent = '';
  if (typeof window.qgToast === 'function') window.qgToast('Saved to Drafts 💾');
};

window.openDraftsAndScheduledModal = () => {
  let drafts = [], scheduled = [];
  try { drafts = JSON.parse(localStorage.getItem('qg_drafts') || '[]'); } catch (_) {}
  try { scheduled = JSON.parse(localStorage.getItem('qg_scheduled') || '[]'); } catch (_) {}

  const schedHtml = scheduled.length ? scheduled.map(s => `
    <div class="qg-plan-card" style="margin-bottom:8px;padding:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div style="min-width:0">
          <b class="small" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">🗓️ ${esc(s.caption || 'Photo Post')}</b>
          <div class="xs muted">Scheduled: ${esc(s.when || new Date(s.scheduledAt).toLocaleString())}</div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0">
          <button type="button" class="btn qg-btn-blue" style="padding:6px 10px!important;font-size:11.5px!important" onclick="publishSavedItemNow('scheduled','${esc(s.id)}')">Publish</button>
          <button type="button" class="btn2 btn-danger" style="padding:6px 10px;font-size:11.5px" onclick="deleteSavedQueueItem('scheduled','${esc(s.id)}')">✕</button>
        </div>
      </div>
    </div>`).join('') : '<div class="xs muted" style="padding:8px 0">No scheduled posts yet.</div>';

  const draftsHtml = drafts.length ? drafts.map(d => `
    <div class="qg-plan-card" style="margin-bottom:8px;padding:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div style="min-width:0">
          <b class="small" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">💾 ${esc(d.caption || 'Photo Draft')}</b>
          <div class="xs muted">Saved ${new Date(d.createdAt).toLocaleDateString()}</div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0">
          <button type="button" class="btn2" style="padding:6px 10px;font-size:11.5px" onclick="loadDraftIntoComposer('${esc(d.id)}')">Edit</button>
          <button type="button" class="btn2 btn-danger" style="padding:6px 10px;font-size:11.5px" onclick="deleteSavedQueueItem('draft','${esc(d.id)}')">✕</button>
        </div>
      </div>
    </div>`).join('') : '<div class="xs muted" style="padding:8px 0">No drafts saved yet.</div>';

  $('verifiedPlansBody').innerHTML = `
    <div style="margin-bottom:10px">
      <b class="small">Scheduled Queue (${scheduled.length})</b>
      <div style="margin-top:6px">${schedHtml}</div>
    </div>
    <div>
      <b class="small">Saved Drafts (${drafts.length})</b>
      <div style="margin-top:6px">${draftsHtml}</div>
    </div>
    ${!hasCreatorProAccess() ? '<div class="xs muted" style="margin-top:10px">Free accounts allow 1 draft & 1 scheduled post. Upgrade to <b>Creator Pro</b> for unlimited batch scheduling!</div>' : ''}
  `;
  $('verifiedPlansModal')?.classList.add('show');
};

window.loadDraftIntoComposer = (draftId) => {
  let drafts = [];
  try { drafts = JSON.parse(localStorage.getItem('qg_drafts') || '[]'); } catch (_) {}
  const d = drafts.find(x => x.id === draftId);
  if (!d) return;
  $('caption').value = d.caption || '';
  $('postLocation').value = d.location || '';
  if (d.imageData) {
    selectedImageData = d.imageData;
    $('photoPreview').src = d.imageData;
    $('photoPreviewWrap').classList.remove('hidden');
  }
  drafts = drafts.filter(x => x.id !== draftId);
  localStorage.setItem('qg_drafts', JSON.stringify(drafts));
  $('verifiedPlansModal')?.classList.remove('show');
  go('create');
};

window.deleteSavedQueueItem = (kind, itemId) => {
  const key = kind === 'scheduled' ? 'qg_scheduled' : 'qg_drafts';
  let list = [];
  try { list = JSON.parse(localStorage.getItem(key) || '[]'); } catch (_) {}
  list = list.filter(x => x.id !== itemId);
  localStorage.setItem(key, JSON.stringify(list));
  openDraftsAndScheduledModal();
};

window.publishSavedItemNow = async (kind, itemId) => {
  if (!user) return;
  const key = kind === 'scheduled' ? 'qg_scheduled' : 'qg_drafts';
  let list = [];
  try { list = JSON.parse(localStorage.getItem(key) || '[]'); } catch (_) {}
  const item = list.find(x => x.id === itemId);
  if (!item) return;
  try {
    const me = await getDoc(doc(db, 'users', user.uid));
    const md = me.data() || {};
    await addDoc(collection(db, 'posts'), {
      authorId: user.uid,
      authorName: md.displayName || item.authorName || user.displayName || 'Member',
      authorPhoto: md.photoURL || item.authorPhoto || user.photoURL || '',
      caption: item.caption || '',
      location: item.location || '',
      imageData: item.imageData || '',
      likeCount: 0,
      createdAt: serverTimestamp()
    });
    localStorage.setItem(key, JSON.stringify(list.filter(x => x.id !== itemId)));
    $('verifiedPlansModal')?.classList.remove('show');
    if (typeof window.qgToast === 'function') window.qgToast('Post published! ✅');
    go('feed');
  } catch (e) {
    alert(e.message);
  }
};

async function autoPublishDueScheduledPosts() {
  if (!user) return;
  const now = Date.now();
  try {
    let list = [];
    try { list = JSON.parse(localStorage.getItem('qg_scheduled') || '[]'); } catch (_) {}
    if (Array.isArray(list) && list.length) {
      const due = list.filter(x => x.authorId === user.uid && Number(x.scheduledAt || 0) <= now);
      if (due.length) {
        const remaining = list.filter(x => !(x.authorId === user.uid && Number(x.scheduledAt || 0) <= now));
        localStorage.setItem('qg_scheduled', JSON.stringify(remaining));
        const me = await getDoc(doc(db, 'users', user.uid));
        const md = me.data() || {};
        for (const item of due) {
          await addDoc(collection(db, 'posts'), {
            authorId: user.uid,
            authorName: md.displayName || item.authorName || 'Member',
            authorPhoto: md.photoURL || item.authorPhoto || '',
            caption: item.caption || '',
            location: item.location || '',
            imageData: item.imageData || '',
            musicTitle: item.musicTitle || '',
            musicArtist: item.musicArtist || '',
            musicUrl: item.musicUrl || '',
            musicId: item.musicId || '',
            likeCount: 0,
            createdAt: serverTimestamp()
          });
        }
        if (typeof window.qgToast === 'function') window.qgToast(`${due.length} scheduled post published automatically!`);
      }
    }
  } catch (_) {}

  try {
    let rList = [];
    try { rList = JSON.parse(localStorage.getItem('qg_scheduled_reels') || '[]'); } catch (_) {}
    if (Array.isArray(rList) && rList.length) {
      const dueR = rList.filter(x => x.authorId === user.uid && Number(x.scheduledAt || 0) <= now);
      if (dueR.length) {
        const remR = rList.filter(x => !(x.authorId === user.uid && Number(x.scheduledAt || 0) <= now));
        localStorage.setItem('qg_scheduled_reels', JSON.stringify(remR));
        for (const sr of dueR) {
          await addDoc(collection(db, 'reels'), {
            authorId: sr.authorId,
            authorName: sr.authorName || 'Member',
            authorPhoto: sr.authorPhoto || '',
            mediaData: sr.mediaData || '',
            mediaType: sr.mediaType || 'video',
            coverData: sr.coverData || '',
            caption: sr.caption || '',
            location: sr.location || '',
            taggedUsers: sr.taggedUsers || '',
            audio: sr.audio || 'Original Audio',
            audioId: sr.audioId || '',
            audioData: sr.audioData || '',
            audioCreatorName: sr.audioCreatorName || 'Member',
            muteOriginalAudio: !!sr.muteOriginalAudio,
            filterCss: sr.filterCss || 'none',
            cropMode: sr.cropMode || 'cover',
            zoom: sr.zoom || 1,
            overlayText: sr.overlayText || '',
            likeCount: 0,
            createdAt: serverTimestamp()
          });
        }
        if (typeof window.qgToast === 'function') window.qgToast(`${dueR.length} scheduled reel published! 🎬`);
      }
    }
  } catch (_) {}
}

window.createPost = async () => {
  if (!user) return;
  let caption = $('caption').value.trim();
  let loc = $('postLocation').value.trim();
  if (!caption && !selectedImageData) { $('postMsg').textContent = 'Select a photo or write a caption.'; return; }

  if (isCreatePostScheduled) {
    const whenVal = $('schedulePostTimeInput')?.value || '';
    if (!whenVal) { $('postMsg').textContent = 'Select date and time to schedule the post.'; return; }
    $('publishBtn').disabled = true;
    $('postMsg').textContent = 'Scheduling post...';
    try {
      const me = await getDoc(doc(db, 'users', user.uid));
      const md = me.data() || {};
      const scheduledImageUrl = selectedImageData ? await uploadDataUrlToCloudflare(selectedImageData, "post-" + Date.now() + ".jpg") : '';
      const item = {
        id: 'sched_' + Date.now(),
        authorId: user.uid,
        authorName: md.displayName || user.displayName || 'Member',
        authorPhoto: md.photoURL || user.photoURL || '',
        caption,
        location: loc,
        imageData: scheduledImageUrl || selectedImageData || '',
        musicTitle: selectedPostMusic.title || '',
        musicArtist: selectedPostMusic.artist || '',
        musicUrl: selectedPostMusic.url || '',
        musicId: selectedPostMusic.id || '',
        when: whenVal.replace('T', ' '),
        scheduledAt: new Date(whenVal).getTime() || (Date.now() + 3600 * 1000),
        createdAt: Date.now()
      };
      let existing = [];
      try { existing = JSON.parse(localStorage.getItem('qg_scheduled') || '[]'); } catch (_) {}
      existing.unshift(item);
      localStorage.setItem('qg_scheduled', JSON.stringify(existing));

      $('caption').value = '';
      $('postLocation').value = '';
      clearPhoto();
      clearPostMusicSelection();
      if (isCreatePostScheduled) window.toggleCreatePostSchedule();
      $('postMsg').textContent = '';
      if (typeof window.qgToast === 'function') window.qgToast('Post scheduled for ' + item.when);
      go('feed');
    } catch (e) {
      $('postMsg').textContent = e.message;
    } finally {
      $('publishBtn').disabled = false;
    }
    return;
  }

  if (!caption && !selectedImageData && !selectedPostImages.length) { $('postMsg').textContent = 'Select a photo or write a caption.'; return; }
  $('publishBtn').disabled = true;
  $('postMsg').textContent = 'Sharing...';
  try {
    let me = await getDoc(doc(db, 'users', user.uid));
    const md = me.data() || {};
    const localList = selectedPostImages.length ? selectedPostImages : (selectedImageData ? [selectedImageData] : []);
    const uploadedList = localList.length
      ? await Promise.all(localList.map((imgData, idx) => uploadDataUrlToCloudflare(imgData, `post-${Date.now()}-${idx}.jpg`)))
      : [];
    const finalList = uploadedList.map((u, idx) => u || localList[idx]).filter(Boolean);
    await addDoc(collection(db, 'posts'), {
      authorId: user.uid,
      authorName: md.displayName || user.displayName || 'Member',
      authorPhoto: md.photoURL || user.photoURL || '',
      caption,
      location: loc,
      imageData: finalList[0] || '',
      mediaList: finalList,
      musicTitle: selectedPostMusic.title || '',
      musicArtist: selectedPostMusic.artist || '',
      musicUrl: selectedPostMusic.url || '',
      musicId: selectedPostMusic.id || '',
      musicStartSec: Number(selectedPostMusic.startSec || 0),
      musicDurationSec: Number(selectedPostMusic.durSec || 30),
      likeCount: 0,
      createdAt: serverTimestamp()
    });
    $('caption').value = ''; $('postLocation').value = ''; clearPhoto(); clearPostMusicSelection(); $('postMsg').textContent = '';
    go('feed');
  } catch (e) { $('postMsg').textContent = e.message; }
  finally { $('publishBtn').disabled = false; }
};

window.deletePost = async id => {
  if (!confirm('Delete this post?')) return;
  try { await deleteDoc(doc(db, 'posts', id)); $('postModal').classList.remove('show'); loadFeed(); loadProfile(); }
  catch (e) { alert(e.message); }
};

// Archive - Post ko profile/feed se chhupao, delete mat karo
window.archivePost = async id => {
  if (!confirm('Archive this post? Ye sirf aapko dikhega, sabse chhup jayega.')) return;
  try { await updateDoc(doc(db, 'posts', id), { isArchived: true, archivedAt: serverTimestamp() }); $('postModal').classList.remove('show'); loadFeed(); loadProfile(); window.qgToast('Post archived 📦'); }
  catch (e) { alert(e.message); }
};
window.unarchivePost = async id => {
  try { await updateDoc(doc(db, 'posts', id), { isArchived: false, archivedAt: null }); loadFeed(); loadProfile(); openArchive(); window.qgToast('Post wapas aa gaya ✅'); }
  catch (e) { alert(e.message); }
};
// Post - Like Count Hide / Show - ek hi button se ON-OFF
window.togglePostHideLike = async id => {
  try {
    const snap = await getDoc(doc(db, 'posts', id));
    if (!snap.exists()) return;
    const cur = !!snap.data().hideLikeCount;
    await updateDoc(doc(db, 'posts', id), { hideLikeCount: !cur });
    loadFeed(); loadProfile();
    window.qgToast(!cur ? 'Like Count Hidden 👁️' : 'Like Count Shown ✅');
  } catch (e) { alert(e.message); }
};
window.togglePostHideShare = async id => {
  try {
    const snap = await getDoc(doc(db, 'posts', id));
    if (!snap.exists()) return;
    const cur = !!snap.data().hideShareCount;
    await updateDoc(doc(db, 'posts', id), { hideShareCount: !cur });
    loadFeed(); loadProfile();
    window.qgToast(!cur ? 'Share Count Hidden 👁️' : 'Share Count Shown ✅');
  } catch (e) { alert(e.message); }
};
// Reel - Like Count Hide / Show - ek hi button se ON-OFF
window.toggleReelHideLike = async id => {
  try {
    const snap = await getDoc(doc(db, 'reels', id));
    if (!snap.exists()) return;
    const cur = !!snap.data().hideLikeCount;
    await updateDoc(doc(db, 'reels', id), { hideLikeCount: !cur });
    loadFeed(); loadReels();
    window.qgToast(!cur ? 'Like Count Hidden 👁️' : 'Like Count Shown ✅');
  } catch (e) { alert(e.message); }
};
window.toggleReelHideShare = async id => {
  try {
    const snap = await getDoc(doc(db, 'reels', id));
    if (!snap.exists()) return;
    const cur = !!snap.data().hideShareCount;
    await updateDoc(doc(db, 'reels', id), { hideShareCount: !cur });
    loadFeed(); loadReels();
    window.qgToast(!cur ? 'Share Count Hidden 👁️' : 'Share Count Shown ✅');
  } catch (e) { alert(e.message); }
};
// Settings > Archive kholne pe sirf archived posts dikhao
window.openArchive = async () => {
  if (!user) return;
  try {
    const snap = await getDocs(query(collection(db, 'posts'), where('authorId', '==', user.uid), limit(30)));
    const archived = snap.docs.filter(d => d.data().isArchived).sort((a,b) => (b.data().createdAt?.seconds||0)-(a.data().createdAt?.seconds||0));
    const html = archived.length ? archived.map(d => {
      const data = d.data();
      return `<div class="card" style="display:flex;gap:10px;align-items:center;padding:10px;margin-bottom:10px">
        ${data.imageData ? `<img src="${data.imageData}" style="width:64px;height:64px;object-fit:cover;border-radius:10px">` : `<div style="width:64px;height:64px;display:grid;place-items:center;background:#eee;border-radius:10px">📦</div>`}
        <div style="flex:1;min-width:0"><b style="font-size:13px">${esc((data.caption||'Post').slice(0,50))}</b><div class="xs muted">Archived</div></div>
        <button class="btn2" style="width:auto;padding:7px 12px;font-size:12px" onclick="unarchivePost('${d.id}')">Unarchive</button>
      </div>`;
    }).join('') : '<div class="muted small" style="padding:20px;text-align:center">Koi archived post nahi hai.<br>Post ke 3-dot me jaake Archive dabao.</div>';
    $('singlePostContainer').innerHTML = `<div style="padding:4px"><h3 style="margin:0 0 12px">📦 Archive</h3>${html}</div>`;
    $('postModal').classList.add('show');
  } catch (e) { alert(e.message); }
};

window.likePost = async (id, onlyAdd = false) => {
  try {
    let l = doc(db, 'posts', id, 'likes', user.uid), s = await getDoc(l);
    if (s.exists()) { if (onlyAdd) return; await deleteDoc(l); }
    else {
      await setDoc(l, { userId: user.uid, createdAt: serverTimestamp() });
      getDoc(doc(db, 'posts', id)).then(p => {
        if (p.exists()) {
          const pd = p.data() || {};
          createActivityNotification(pd.authorId, 'liked your post ❤️', 'post', id);
          if (pd.musicId || pd.musicTitle) recordMusicTasteSignal(pd.musicId || '', pd.musicTitle || '', pd.musicArtist || '', 2);
        }
      }).catch(() => {});
    }
    // Like ho gaya - UI turant badlo
    document.querySelectorAll(`[data-like="${id}"]`).forEach(b => b.innerHTML = igSvgLike(!s.exists()));
    // likeCount update alag se - agar Rules ne roka to bhi Like fail nahi hoga
    try {
      let all = await getDocs(collection(db, 'posts', id, 'likes'));
      await updateDoc(doc(db, 'posts', id), { likeCount: all.size });
      // FIX: Agar Malik ne Hide kiya hai to number mat dikhao, 'Likes' hi likho
      let isHidden = false;
      try { const f = await getDoc(doc(db, 'posts', id)); isHidden = !!f.data()?.hideLikeCount; } catch (_) {}
      document.querySelectorAll(`[data-likecnt="${id}"]`).forEach(c => c.textContent = isHidden ? 'Likes' : `${all.size} likes`);
    } catch (_) {}
  } catch (e) {
    // Agar likes subcollection pe bhi permission nahi hai to sahi message dikhao
    if (String(e.message).includes('permission') || String(e.message).includes('Missing')) {
      try { window.qgToast && window.qgToast('Like ke liye Rules update karne honge - niche wali Rules file Firebase me daalo ⚠️'); } catch(_){}
      alert('Like nahi hua: Firebase Rules me Likes ki permission nahi hai.\n\nFirebase Console > Firestore > Rules me jaake LIKE wali Rules daalo, Publish dabao, phir dobara Like karo.');
    } else { alert(e.message); }
  }
};

window.replyToComment = (commentId, authorName) => {
  activeCommentReply = { id: commentId, authorName };
  $('commentReplyBar')?.classList.remove('hidden');
  if ($('commentReplyTxt')) $('commentReplyTxt').textContent = `Replying to ${authorName}`;
  $('commentText')?.focus();
};

window.cancelCommentReply = () => {
  activeCommentReply = null;
  $('commentReplyBar')?.classList.add('hidden');
};

window.pinPostComment = async (postId, commentId, alreadyPinned) => {
  try {
    await updateDoc(doc(db, 'posts', postId), { pinnedCommentId: alreadyPinned ? '' : commentId });
    if (typeof window.qgToast === 'function') window.qgToast(alreadyPinned ? 'Comment unpinned' : 'Comment pinned 📌');
    await openComments(postId);
  } catch (e) { alert(e.message); }
};

window.deletePostComment = async (postId, commentId) => {
  try {
    await deleteDoc(doc(db, 'posts', postId, 'comments', commentId));
    await openComments(postId);
  } catch (e) { alert(e.message); }
};

window.openComments = async id => {
  commentPost = id;
  cancelCommentReply();
  const [pSnap, s] = await Promise.all([
    getDoc(doc(db, 'posts', id)).catch(() => null),
    getDocs(query(collection(db, 'posts', id, 'comments'), orderBy('createdAt', 'asc'), limit(80)))
  ]);
  const postData = pSnap?.exists() ? (pSnap.data() || {}) : {};
  const isPostOwner = postData.authorId === user?.uid;
  const pinnedId = postData.pinnedCommentId || '';
  const allDocs = s.docs.map(x => ({ id: x.id, ...x.data() }));
  const parents = allDocs.filter(c => !c.parentId).sort((a, b) => Number(b.id === pinnedId) - Number(a.id === pinnedId));
  const repliesByParent = new Map();
  allDocs.filter(c => !!c.parentId).forEach(r => {
    if (!repliesByParent.has(r.parentId)) repliesByParent.set(r.parentId, []);
    repliesByParent.get(r.parentId).push(r);
  });

  const renderComm = (c, isReply = false) => {
    const isPinned = !isReply && c.id === pinnedId;
    const isMine = c.authorId === user?.uid;
    const pinBtn = (!isReply && isPostOwner) ? `<button type="button" onclick="pinPostComment('${esc(id)}', '${esc(c.id)}', ${isPinned})">${isPinned ? 'Unpin' : 'Pin 📌'}</button>` : '';
    const delBtn = isMine ? `<button type="button" style="color:#ed4956" onclick="deletePostComment('${esc(id)}', '${esc(c.id)}')">Delete</button>` : '';
    const repBtn = !isReply ? `<button type="button" onclick="replyToComment('${esc(c.id)}', '${esc(c.authorName || 'Member').replace(/'/g, "\\'")}')">Reply</button>` : '';
    return `
      <div class="${isReply ? 'qg-comm-reply' : 'qg-comm-row'}">
        ${isPinned ? '<div class="qg-comm-pin-tag">📌 Pinned by author</div>' : ''}
        <div><b style="cursor:pointer" onclick="$('commentModal').classList.remove('show');openUserProfile('${esc(c.authorId || '')}')">${esc(c.authorName || 'Member')}</b> ${formatLinkifiedText(c.text || '')}</div>
        <div class="qg-comm-actions">${repBtn}${pinBtn}${delBtn}</div>
      </div>
    `;
  };

  $('commentList').innerHTML = parents.map(c => renderComm(c, false) + (repliesByParent.get(c.id) || []).map(r => renderComm(r, true)).join('')).join('') || '<p class="muted small">No comments yet.</p>';
  $('commentModal').classList.add('show');
};

window.sendComment = async () => {
  let text = $('commentText').value.trim();
  if (!text) return;
  const btn = $('sendCommentBtn');
  if (btn) btn.disabled = true;
  try {
    let me = await getDoc(doc(db, 'users', user.uid));
    const myName = me.data()?.displayName || 'Member';
    const docPayload = { authorId: user.uid, authorName: myName, text, createdAt: serverTimestamp() };
    if (activeCommentReply?.id) {
      docPayload.parentId = activeCommentReply.id;
      docPayload.replyToName = activeCommentReply.authorName || '';
    }
    await addDoc(collection(db, 'posts', commentPost, 'comments'), docPayload);
    getDoc(doc(db, 'posts', commentPost)).then(p => { if (p.exists()) createActivityNotification(p.data().authorId, `commented: "${text.slice(0, 40)}"`, 'post', commentPost); }).catch(() => {});
    $('commentText').value = '';
    cancelCommentReply();
    await openComments(commentPost);
  } finally {
    if (btn) btn.disabled = false;
  }
};

function getDiscoverSearchHistory() {
  try { return JSON.parse(localStorage.getItem('qg_search_history_' + (user?.uid || 'a')) || '[]'); }
  catch (_) { return []; }
}
function saveDiscoverSearchTerm(term) {
  const clean = (term || '').trim();
  if (!clean || clean.length < 2) return;
  let arr = getDiscoverSearchHistory().filter(x => x.toLowerCase() !== clean.toLowerCase());
  arr.unshift(clean);
  arr = arr.slice(0, 8);
  try { localStorage.setItem('qg_search_history_' + (user?.uid || 'a'), JSON.stringify(arr)); } catch (_) {}
}
window.renderDiscoverSearchHistory = () => {
  const box = $('discoverSearchHistoryBox');
  if (!box) return;
  const q = ($('searchBox')?.value || '').trim();
  const arr = getDiscoverSearchHistory();
  if (q || !arr.length) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  box.classList.remove('hidden');
  box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><span class="xs muted" style="font-weight:700">RECENT SEARCHES</span><button type="button" style="background:none;border:0;color:var(--blue);font-size:11.5px;font-weight:700;cursor:pointer" onclick="clearDiscoverSearchHistory()">Clear all</button></div><div style="display:flex;gap:6px;flex-wrap:wrap">${arr.map(t => `<button type="button" class="btn2" style="padding:5px 10px;font-size:12px" onclick="if($('searchBox')){$('searchBox').value='${esc(t).replace(/'/g, "\\'")}';searchUsers();}">${esc(t)}</button>`).join('')}</div>`;
};
window.clearDiscoverSearchHistory = () => {
  try { localStorage.removeItem('qg_search_history_' + (user?.uid || 'a')); } catch (_) {}
  renderDiscoverSearchHistory();
};

window.searchUsers = async () => {
  if (!user) return;
  let rawTxt = ($('searchBox').value || '').trim();
  renderDiscoverSearchHistory();
  let qtext = rawTxt.toLowerCase();
  if (qtext.length >= 2) {
    clearTimeout(window._qgSearchSaveTimer);
    window._qgSearchSaveTimer = setTimeout(() => saveDiscoverSearchTerm(rawTxt), 700);
  }
  const isTagSearch = qtext.startsWith('#');
  let cleanQuery = (qtext.startsWith('@') || isTagSearch) ? qtext.slice(1) : qtext;

  if (isTagSearch) {
    const [postsSnap, reelsSnap] = await Promise.all([
      getDocs(query(collection(db, 'posts'), limit(80))),
      getDocs(query(collection(db, 'reels'), limit(50))).catch(() => ({ docs: [] }))
    ]);
    const tagTerm = '#' + cleanQuery;
    const matchedPosts = postsSnap.docs.filter(d => !blockedSet.has(d.data().authorId) && !d.data().isArchived && (d.data().caption || '').toLowerCase().includes(tagTerm));
    const matchedReels = reelsSnap.docs.filter(d => !blockedSet.has(d.data().authorId) && (d.data().caption || '').toLowerCase().includes(tagTerm));
    const pHtml = matchedPosts.map(x => `<div class="row" style="cursor:pointer" onclick="openSinglePost('${x.id}')"><div style="min-width:0;flex:1"><b>#${esc(cleanQuery)} • Post by ${esc(x.data().authorName || 'Member')}</b><div class="muted small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.data().caption || '')}</div></div><span class="muted">›</span></div>`).join('');
    const rHtml = matchedReels.map(x => `<div class="row" style="cursor:pointer" onclick="qgOpenReelFromFeed('${x.id}')"><div style="min-width:0;flex:1"><b>🎬 #${esc(cleanQuery)} • Reel by ${esc(x.data().authorName || 'Member')}</b><div class="muted small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.data().caption || '')}</div></div><span class="muted">›</span></div>`).join('');
    $('usersList').innerHTML = (pHtml + rHtml) || `<div class="muted small" style="padding:14px">No posts or reels found with #${esc(cleanQuery)}.</div>`;
    return;
  }

  const [usersSnap, followingSnap, sentReqSnap] = await Promise.all([
    getDocs(query(collection(db, 'users'), limit(100))),
    getDocs(collection(db, 'users', user.uid, 'following')),
    getDocs(query(collection(db, 'followRequests'), where('from', '==', user.uid)))
  ]);
  const followingSet = new Set(followingSnap.docs.map(d => d.id));
  const requestedSet = new Set(sentReqSnap.docs.map(d => d.data().to));
  const filtered = usersSnap.docs.filter(x => {
    if (x.id === user.uid || blockedSet.has(x.id)) return false;
    const ud = x.data();
    const dName = (ud.displayName || '').toLowerCase();
    const uName = (ud.username || '').toLowerCase();
    return dName.includes(qtext) || uName.includes(qtext) || (cleanQuery && uName.includes(cleanQuery));
  });
  $('usersList').innerHTML = filtered.map(x => {
    const ud = x.data();
    cacheUserVerification(x.id, ud);
    const isFollowing = followingSet.has(x.id);
    const isRequested = requestedSet.has(x.id);
    let btnHtml = `<button class="btn" style="width:auto;padding:7px 16px" onclick="followUser('${x.id}')">Follow</button>`;
    if (isFollowing) btnHtml = `<button class="btn2 active-state" onclick="unfollowUser('${x.id}')">Following</button>`;
    else if (isRequested) btnHtml = `<button class="btn2 active-state" onclick="cancelRequest('${x.id}')">Requested</button>`;
    const subText = ud.username ? '@' + ud.username + (ud.bio ? ' • ' + ud.bio : '') : (ud.bio || 'Quickgram');
    return `<div class="row">
      <div style="display:flex;align-items:center;gap:10px;min-width:0;cursor:pointer" class="grow" onclick="openUserProfile('${x.id}')">
        ${avatarHtml(ud.photoURL, ud.displayName)}
        <div class="grow">
          <b>${esc(ud.displayName || 'Member')}${verifiedBadgeHtml(getCachedBadgeArg(x.id), true, x.id)}</b>
          <div class="muted small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(subText)}</div>
        </div>
      </div>
      ${btnHtml}
    </div>`;
  }).join('') || '<div class="muted small" style="padding:14px">No users found.</div>';
};

window.togglePrivacy = async () => {
  if (!user) return;
  try {
    const uRef = doc(db, 'users', user.uid);
    const snap = await getDoc(uRef);
    const currentPrivate = snap.data()?.isPrivate !== false;
    await updateDoc(uRef, { isPrivate: !currentPrivate });
    await loadProfile();
  } catch (e) { alert(e.message); }
};

window.followUser = async uid => {
  try {
    const [meSnap, targetSnap] = await Promise.all([getDoc(doc(db, 'users', user.uid)), getDoc(doc(db, 'users', uid))]);
    const targetIsPrivate = targetSnap.data()?.isPrivate !== false;
    if (!targetIsPrivate) {
      await setDoc(doc(db, 'users', uid, 'followers', user.uid), { uid: user.uid, createdAt: serverTimestamp() });
      await setDoc(doc(db, 'users', user.uid, 'following', uid), { uid, createdAt: serverTimestamp() });
    } else {
      const md = meSnap.data() || {};
      await setDoc(doc(db, 'followRequests', uid + '_' + user.uid), {
        from: user.uid,
        fromName: md.displayName || user.displayName || 'Member',
        fromPhoto: md.photoURL || user.photoURL || '',
        to: uid,
        createdAt: serverTimestamp()
      });
    }
    searchUsers(); loadProfile();
  } catch (e) { alert(e.message); }
};

window.cancelRequest = async uid => {
  try { await deleteDoc(doc(db, 'followRequests', uid + '_' + user.uid)); searchUsers(); }
  catch (e) { alert(e.message); }
};

window.unfollowUser = async uid => {
  if (!confirm('Unfollow this user?')) return;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'following', uid));
    await deleteDoc(doc(db, 'users', uid, 'followers', user.uid));
    searchUsers(); loadProfile();
  } catch (e) { alert(e.message); }
};

window.toggleBlockViewedUser = async () => {
  if (!viewedUserId) return;
  const isBlocked = blockedSet.has(viewedUserId);
  if (isBlocked) {
    await deleteDoc(doc(db, 'users', user.uid, 'blocked', viewedUserId));
    blockedSet.delete(viewedUserId);
    alert('User unblocked.');
  } else {
    if (!confirm('Block this account?')) return;
    const uSnap = await getDoc(doc(db, 'users', viewedUserId));
    await setDoc(doc(db, 'users', user.uid, 'blocked', viewedUserId), { uid: viewedUserId, displayName: uSnap.data()?.displayName || 'Member', createdAt: serverTimestamp() });
    await deleteDoc(doc(db, 'users', user.uid, 'following', viewedUserId)).catch(() => {});
    await deleteDoc(doc(db, 'users', viewedUserId, 'followers', user.uid)).catch(() => {});
    blockedSet.add(viewedUserId);
    alert('User blocked.');
  }
  openUserProfile(viewedUserId);
};

window.showBlocked = async () => {
  const snap = await getDocs(collection(db, 'users', user.uid, 'blocked'));
  $('blockedList').innerHTML = snap.docs.map(d => `<div class="row"><span>${esc(d.data().displayName || 'Member')}</span><button class="btn2" onclick="unblockFromList('${d.id}')">Unblock</button></div>`).join('') || '<p class="muted small">No blocked accounts.</p>';
  $('blockedModal').classList.add('show');
};

window.unblockFromList = async uid => {
  await deleteDoc(doc(db, 'users', user.uid, 'blocked', uid));
  blockedSet.delete(uid);
  showBlocked();
};

async function loadRequests() {
  if (!user) return;
  let s = await getDocs(query(collection(db, 'followRequests'), where('to', '==', user.uid)));
  $('notifBadge')?.classList.toggle('hidden', s.empty);
  const bubble = $('qgHeartNotifBubble');
  if (bubble && !s.empty) {
    if ($('qgHeartNotifCount')) $('qgHeartNotifCount').textContent = String(s.size);
    bubble.classList.remove('hidden');
    clearTimeout(window._qgHeartBubbleTimer);
    window._qgHeartBubbleTimer = setTimeout(() => bubble.classList.add('hidden'), 4200);
  }

  const items = await Promise.all(s.docs.map(async x => {
    const d = x.data();
    let senderName = d.fromName, senderPhoto = d.fromPhoto || '';
    if (!senderName) {
      const uSnap = await getDoc(doc(db, 'users', d.from));
      senderName = uSnap.data()?.displayName || 'Member';
      senderPhoto = uSnap.data()?.photoURL || '';
    }
    return `<div class="row">
      <div style="display:flex;align-items:center;gap:10px;cursor:pointer" onclick="openUserProfile('${d.from}')">
        ${avatarHtml(senderPhoto, senderName)}
        <div><b>${esc(senderName)}</b><div class="muted small">requested to follow you</div></div>
      </div>
      <div style="display:flex;gap:6px">
        <button class="btn" style="width:auto;padding:7px 14px" onclick="acceptRequest('${x.id}','${d.from}')">Confirm</button>
        <button class="btn2" onclick="declineRequest('${x.id}')">Delete</button>
      </div>
    </div>`;
  }));
  $('requests').innerHTML = items.join('') || '<div class="muted small" style="padding:12px 16px">No pending follow requests.</div>';
}

async function createActivityNotification(toUid, text, kind = 'activity', targetId = '') {
  if (!user || !toUid || toUid === user.uid) return;
  try {
    const me = (await getDoc(doc(db, 'users', user.uid))).data() || {};
    await addDoc(collection(db, 'notifications'), {
      toUid,
      fromUid: user.uid,
      fromName: me.displayName || user.displayName || 'Member',
      fromPhoto: me.photoURL || user.photoURL || '',
      text,
      kind,
      targetId,
      read: false,
      createdAtMs: Date.now(),
      createdAt: serverTimestamp()
    });
  } catch (_) {}
}

async function loadActivity() {
  if (!user) return;
  const [nSnap, fSnap] = await Promise.all([
    getDocs(query(collection(db, 'notifications'), where('toUid', '==', user.uid), limit(30))).catch(() => ({ docs: [] })),
    getDocs(collection(db, 'users', user.uid, 'followers')).catch(() => ({ docs: [] }))
  ]);

  const notifs = nSnap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAtMs || b.createdAt?.seconds * 1000 || 0) - (a.createdAtMs || a.createdAt?.seconds * 1000 || 0));

  const nHtml = notifs.map(n => {
    const clickAct = n.kind === 'post' && n.targetId
      ? `openSinglePost('${esc(n.targetId)}')`
      : (n.kind === 'reel' && n.targetId ? `qgOpenReelFromFeed('${esc(n.targetId)}')` : `openUserProfile('${esc(n.fromUid || '')}')`);
    const age = n.createdAtMs ? formatChatRelTime(Number(n.createdAtMs)) : '';
    return `<div class="row" style="cursor:pointer" onclick="${clickAct}">
      <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">${avatarHtml(n.fromPhoto, n.fromName)}<div style="min-width:0"><b>${esc(n.fromName || 'Member')}</b> <span class="muted">${esc(n.text || '')}</span>${age ? ` <span class="xs muted">${age}</span>` : ''}</div></div>
    </div>`;
  }).join('');

  const recent = fSnap.docs.slice(0, 12);
  const fHtml = (await Promise.all(recent.map(async d => {
    const uSnap = await getDoc(doc(db, 'users', d.id));
    const ud = uSnap.data() || {};
    return `<div class="row" style="cursor:pointer" onclick="openUserProfile('${d.id}')">
      <div style="display:flex;align-items:center;gap:10px">${avatarHtml(ud.photoURL, ud.displayName)}<div><b>${esc(ud.displayName || 'Member')}</b> <span class="muted">started following you.</span></div></div>
    </div>`;
  }))).join('');

  $('activityFeed').innerHTML = (nHtml + fHtml) || '<div class="muted small" style="padding:12px 16px">No recent activity.</div>';
}

window.acceptRequest = async (id, from) => {
  await setDoc(doc(db, 'users', user.uid, 'followers', from), { uid: from, createdAt: serverTimestamp() });
  await setDoc(doc(db, 'users', from, 'following', user.uid), { uid: user.uid, createdAt: serverTimestamp() });
  await deleteDoc(doc(db, 'followRequests', id));
  loadRequests(); loadProfile();
};

window.declineRequest = async id => {
  await deleteDoc(doc(db, 'followRequests', id));
  loadRequests();
};

window.reportPost = async id => {
  let reason = prompt('Why are you reporting this post?');
  if (!reason) return;
  await addDoc(collection(db, 'reports'), { reporterId: user.uid, postId: id, reason: reason.slice(0, 300), createdAt: serverTimestamp(), status: 'open' });
  alert('Thanks for letting us know.');
};

window.reportPrompt = async () => {
  let reason = prompt('Describe the problem:');
  if (reason) await addDoc(collection(db, 'reports'), { reporterId: user.uid, reason: reason.slice(0, 300), createdAt: serverTimestamp(), status: 'open' });
};

let shareSheetUsersCache = [];

window.openShareSheet = async (kind, id) => {
  if (!user || !id) return;
  try {
    const colName = kind === 'reel' ? 'reels' : 'posts';
    const snap = await getDoc(doc(db, colName, id));
    const d = snap.exists() ? (snap.data() || {}) : {};
    activeShareTarget = { kind, id, data: d };
    if ($('qgShareSheetTitle')) $('qgShareSheetTitle').textContent = kind === 'reel' ? 'Share Reel' : 'Share Post';
    const sBtn = $('qgShareStoryBtn');
    if (sBtn) sBtn.classList.toggle('hidden', kind !== 'post' || !d.imageData);
    if ($('qgShareDmSearch')) $('qgShareDmSearch').value = '';
    $('qgShareSheetModal')?.classList.add('show');
    if (!shareSheetUsersCache.length) {
      const uSnap = await getDocs(query(collection(db, 'users'), limit(60)));
      shareSheetUsersCache = uSnap.docs.map(x => ({ uid: x.id, ...x.data() })).filter(x => x.uid !== user.uid && !blockedSet.has(x.uid));
    }
    renderShareSheetUsers('');
  } catch (e) { alert(e.message); }
};

window.renderShareSheetUsers = (qTxt = '') => {
  const box = $('qgShareDmList');
  if (!box) return;
  const ql = (qTxt || '').trim().toLowerCase().replace(/^@/, '');
  const list = shareSheetUsersCache.filter(u => !ql || (u.displayName || '').toLowerCase().includes(ql) || (u.username || '').toLowerCase().includes(ql)).slice(0, 20);
  box.innerHTML = list.map(u => `
    <div class="row" style="padding:8px 4px;border-bottom:1px solid var(--line)">
      <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
        ${avatarHtml(u.photoURL, u.displayName)}
        <div style="min-width:0"><b class="small">${esc(u.displayName || 'Member')}</b><div class="xs muted">${u.username ? '@' + esc(u.username) : ''}</div></div>
      </div>
      <button type="button" class="btn qg-btn-blue" style="padding:6px 12px;font-size:12px" onclick="sendSharedItemToDm('${esc(u.uid)}', '${esc(u.displayName || 'Member').replace(/'/g, "\\'")}', this)">Send</button>
    </div>
  `).join('') || '<div class="muted small" style="padding:12px;text-align:center">No users found.</div>';
};

window.sendSharedItemToDm = async (targetUid, targetName, btn) => {
  if (!activeShareTarget || !targetUid) return;
  if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
  try {
    const { kind, id, data } = activeShareTarget;
    const chatId = [user.uid, targetUid].sort().join('_');
    const meSnap = await getDoc(doc(db, 'users', user.uid));
    const md = meSnap.data() || {};
    await setDoc(doc(db, 'chats', chatId), { participants: [user.uid, targetUid], lastMessage: `Shared a ${kind}`, updatedAt: serverTimestamp() }, { merge: true });
    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      senderId: user.uid,
      senderName: md.displayName || user.displayName || 'Member',
      text: `${kind === 'reel' ? '🎬' : '📷'} Shared ${kind} by ${data.authorName || 'Member'}`,
      sharedPost: {
        kind,
        id,
        authorName: data.authorName || 'Member',
        caption: (data.caption || '').slice(0, 80),
        thumb: data.coverData || data.imageData || (kind === 'reel' && data.mediaType === 'image' ? data.mediaData : '')
      },
      seen: false,
      hiddenFor: [],
      createdAt: serverTimestamp()
    });
    if (kind === 'post') {
      try { await updateDoc(doc(db, 'posts', id), { shareCount: (data.shareCount || 0) + 1 }); } catch (_) {}
    }
    if (btn) { btn.textContent = 'Sent ✓'; btn.style.background = '#188038'; }
    if (typeof window.qgToast === 'function') window.qgToast(`Sent to ${targetName} ✓`);
  } catch (e) {
    if (btn) { btn.disabled = false; btn.textContent = 'Send'; }
    alert(e.message);
  }
};

window.executeShareToStory = () => {
  if (!activeShareTarget || activeShareTarget.kind !== 'post') return;
  const d = activeShareTarget.data || {};
  $('qgShareSheetModal')?.classList.remove('show');
  $('postModal')?.classList.remove('show');
  openStoryEditor('image', d.imageData || '');
  if ($('storyTextInput')) {
    $('storyTextInput').value = `@${(d.authorName || 'creator').replace(/\s+/g, '')} ${(d.caption || '').slice(0, 60)}`.trim();
    syncStoryTextOverlay();
  }
};

window.executeExternalShare = async () => {
  if (!activeShareTarget) return;
  const { kind, id, data } = activeShareTarget;
  const url = `${location.origin}/#${kind}-${id}`;
  if (kind === 'post') {
    try { await updateDoc(doc(db, 'posts', id), { shareCount: (data.shareCount || 0) + 1 }); } catch (_) {}
  }
  $('qgShareSheetModal')?.classList.remove('show');
  if (navigator.share) navigator.share({ title: `Quickgram ${kind}`, url }).catch(() => {});
  else {
    try { await navigator.clipboard?.writeText(url); } catch (_) {}
    if (typeof window.qgToast === 'function') window.qgToast('Link copied ✓');
    else alert('Link: ' + url);
  }
};

window.sharePost = async id => {
  await openShareSheet('post', id);
};

let currentInboxTab = 'primary';
let inboxSelectMode = false;
let selectedChatIds = new Set();
let allInboxThreads = [];
let messageRequestThreads = [];
let mutualFriendsCache = [];
let activeChatMeta = { isGroup: false, otherUid: '', name: '', members: [], theme: 'default', nickname: '' };
let activeCallDocId = null;
let activeCallUnsub = null;
let localCallStream = null;
let callMicEnabled = true;
let callCamEnabled = true;
let callTimerInterval = null;
let callSeconds = 0;

function getLocalChatPrefsMap() {
  try {
    return JSON.parse(localStorage.getItem('qg_chat_prefs_' + (user?.uid || 'anon')) || '{}');
  } catch (_) { return {}; }
}

function saveLocalChatPrefsMap(mapObj) {
  try {
    localStorage.setItem('qg_chat_prefs_' + (user?.uid || 'anon'), JSON.stringify(mapObj || {}));
  } catch (_) {}
}

async function loadChatPrefsMap() {
  const localMap = getLocalChatPrefsMap();
  if (!user) return localMap;
  try {
    const snap = await getDocs(collection(db, 'users', user.uid, 'chatFolders'));
    const merged = { ...localMap };
    snap.docs.forEach(d => {
      merged[d.id] = { ...(merged[d.id] || {}), ...d.data() };
    });
    saveLocalChatPrefsMap(merged);
    return merged;
  } catch (_) {
    return localMap;
  }
}

async function setChatPref(chatId, patchObj) {
  if (!chatId) return;
  const localMap = getLocalChatPrefsMap();
  localMap[chatId] = { ...(localMap[chatId] || {}), ...patchObj };
  saveLocalChatPrefsMap(localMap);
  if (user) {
    try {
      await setDoc(doc(db, 'users', user.uid, 'chatFolders', chatId), {
        ...patchObj,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (_) {}
  }
}

let activeHoldChatThread = null;

window.closeChatRowActionModal = () => {
  activeHoldChatThread = null;
  $('chatRowActionModal')?.classList.remove('show');
};

window.openChatRowActionMenu = thread => {
  if (!thread || !thread.chatId) return;
  activeHoldChatThread = thread;
  const currentFolder = thread.folder || 'primary';
  let html = '';
  if (currentFolder !== 'general') {
    html += `<div class="ig-mitem" onclick="moveActiveHoldChatTo('general')"><span>📥</span><span><b>Move to General</b></span></div>`;
  }
  if (currentFolder !== 'primary') {
    html += `<div class="ig-mitem" onclick="moveActiveHoldChatTo('primary')"><span>💬</span><span><b>Move to Primary</b></span></div>`;
  }
  html += `<div class="ig-mitem danger" onclick="deleteActiveHoldChatRow()"><span>🗑</span><span><b>Delete Chat</b></span></div>`;

  $('chatRowActionTitle').textContent = thread.name || 'Chat options';
  $('chatRowActionBody').innerHTML = html;
  $('chatRowActionModal')?.classList.add('show');
};

window.moveActiveHoldChatTo = async targetFolder => {
  const t = activeHoldChatThread;
  closeChatRowActionModal();
  if (!t || !t.chatId) return;
  await setChatPref(t.chatId, { folder: targetFolder, deleted: false });
  allInboxThreads = allInboxThreads.map(item =>
    item.chatId === t.chatId ? { ...item, folder: targetFolder } : item
  );
  renderInboxThreads();
};

window.deleteActiveHoldChatRow = async () => {
  const t = activeHoldChatThread;
  closeChatRowActionModal();
  if (!t || !t.chatId) return;
  await setChatPref(t.chatId, { deleted: true });
  allInboxThreads = allInboxThreads.filter(item => item.chatId !== t.chatId);
  renderInboxThreads();
};

function attachHoldToChatRow(rowEl, thread) {
  let pressTimer = null;
  let moved = false;

  const startPress = () => {
    moved = false;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      if (!moved) openChatRowActionMenu(thread);
    }, 450);
  };

  const cancelPress = () => {
    clearTimeout(pressTimer);
  };

  rowEl.addEventListener('pointerdown', startPress);
  rowEl.addEventListener('pointermove', () => { moved = true; cancelPress(); });
  rowEl.addEventListener('pointerup', cancelPress);
  rowEl.addEventListener('pointercancel', cancelPress);
  rowEl.addEventListener('contextmenu', e => {
    e.preventDefault();
    cancelPress();
    openChatRowActionMenu(thread);
  });
}

async function getMutualFriendsList() {
  if (!user) return [];
  const [followingSnap, followersSnap] = await Promise.all([
    getDocs(collection(db, 'users', user.uid, 'following')),
    getDocs(collection(db, 'users', user.uid, 'followers'))
  ]);
  const followerIds = new Set(followersSnap.docs.map(d => d.id));
  const mutualIds = followingSnap.docs.map(d => d.id).filter(id => followerIds.has(id) && !blockedSet.has(id));
  const friends = await Promise.all(mutualIds.map(async uid => {
    const uSnap = await getDoc(doc(db, 'users', uid));
    const ud = uSnap.data() || {};
    cacheUserVerification(uid, ud);
    return {
      uid,
      name: ud.displayName || 'Member',
      username: ud.username || '',
      photoURL: ud.photoURL || '',
      isOnlineNow: isUserDocActiveNow(ud),
      lastActiveMs: Number(ud.lastActiveMs || 0)
    };
  }));
  mutualFriendsCache = friends;
  return friends;
}

async function loadFriendsNotesBar(friends) {
  const bar = $('friendsNotesBar');
  if (!bar || !user) return;
  try {
    const meSnap = await getDoc(doc(db, 'users', user.uid));
    const md = meSnap.data() || {};
    const myPhoto = md.photoURL || user.photoURL || '';
    const myName = md.displayName || user.displayName || 'You';

    const now = Date.now();
    const myNoteSnap = await getDoc(doc(db, 'notes', user.uid));
    const myNoteData = (myNoteSnap.exists() && (myNoteSnap.data().expiresAt || 0) > now) ? myNoteSnap.data() : null;

    let html = `
      <div class="note-item ${myNoteData ? 'has-note' : ''}" onclick="openMyNoteEditor()">
        <div class="note-bubble">${esc(myNoteData?.text || 'Note...')}</div>
        <div class="note-av">${myPhoto ? `<img src="${esc(myPhoto)}" alt="Y" onerror="const p=this.parentElement;this.remove();if(p)p.textContent='${esc(myName[0].toUpperCase())}'">` : esc(myName[0].toUpperCase())}</div>
        <div class="note-name">Your note</div>
      </div>`;

    const friendNotes = await Promise.all((friends || []).map(async f => {
      try {
        const nSnap = await getDoc(doc(db, 'notes', f.uid));
        if (nSnap.exists() && (nSnap.data().expiresAt || 0) > now) {
          return { friend: f, note: nSnap.data() };
        }
      } catch (_) {}
      return null;
    }));

    friendNotes.filter(Boolean).forEach(({ friend, note }) => {
      const fCh = esc((friend.name || 'Q')[0].toUpperCase());
      html += `
        <div class="note-item has-note" onclick="viewFriendNote('${friend.uid}', '${esc(friend.name).replace(/'/g, "\'")}', '${esc(note.text || '').replace(/'/g, "\'")}')">
          <div class="note-bubble">${esc(note.text || '')}</div>
          <div class="note-av">${friend.photoURL ? `<img src="${esc(friend.photoURL)}" alt="${fCh}" onerror="const p=this.parentElement;this.remove();if(p)p.textContent='${fCh}'">` : fCh}</div>
          <div class="note-name">${esc(friend.name)}</div>
        </div>`;
    });

    bar.innerHTML = html;
  } catch (_) {}
}

window.openMyNoteEditor = async () => {
  const snap = await getDoc(doc(db, 'notes', user.uid));
  const existing = (snap.exists() && (snap.data().expiresAt || 0) > Date.now()) ? (snap.data().text || '') : '';
  $('noteModalTitle').textContent = 'Share a 24h Note (Friends only)';
  $('noteModalBody').innerHTML = `
    <input id="myNoteInput" class="field" maxlength="60" value="${esc(existing)}" placeholder="Share what's on your mind (up to 60 chars)...">
    <div style="display:flex;gap:8px;margin-top:8px">
      ${existing ? `<button class="btn2 btn-danger" style="flex:1" onclick="deleteMyNote()">Delete Note</button>` : ''}
      <button class="btn" style="flex:2" onclick="saveMyNote()">Share Note</button>
    </div>`;
  $('noteModal').classList.add('show');
};

window.saveMyNote = async () => {
  const text = $('myNoteInput')?.value.trim() || '';
  if (!text) { alert('Write a short note first.'); return; }
  await setDoc(doc(db, 'notes', user.uid), {
    uid: user.uid,
    text,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000,
    createdAt: serverTimestamp()
  });
  $('noteModal').classList.remove('show');
  await loadFriendsNotesBar(mutualFriendsCache);
};

window.deleteMyNote = async () => {
  await deleteDoc(doc(db, 'notes', user.uid));
  $('noteModal').classList.remove('show');
  await loadFriendsNotesBar(mutualFriendsCache);
};

window.viewFriendNote = (uid, name, text) => {
  $('noteModalTitle').textContent = `${name}'s Note`;
  $('noteModalBody').innerHTML = `
    <div style="padding:14px;border-radius:14px;background:#242424;color:#fff;font-size:15px;margin-bottom:12px">"${esc(text)}"</div>
    <div style="display:flex;gap:8px">
      <input id="noteQuickReplyInp" class="field" style="margin:0;flex:1" maxlength="200" placeholder="Reply to ${esc(name)}'s note...">
      <button class="btn" style="width:auto;padding:0 16px" onclick="replyToFriendNote('${uid}', '${esc(name).replace(/'/g, "\'")}', '${esc(text).replace(/'/g, "\'")}')">Send</button>
    </div>`;
  $('noteModal').classList.add('show');
};

window.replyToFriendNote = async (uid, name, noteText) => {
  const rep = $('noteQuickReplyInp')?.value.trim();
  if (!rep) return;
  const cid = [user.uid, uid].sort().join('_');
  await addDoc(collection(db, 'chats', cid, 'messages'), {
    senderId: user.uid,
    text: `Replied to note "${noteText}": ${rep}`,
    seen: false,
    hiddenFor: [],
    createdAt: serverTimestamp()
  });
  $('noteModal').classList.remove('show');
  openChat(uid, name);
};

window.switchInboxTab = tab => {
  currentInboxTab = tab;
  ['primary', 'general', 'channels', 'groups', 'requests'].forEach(t => {
    $('itab-' + t)?.classList.toggle('active', t === tab);
  });
  renderInboxThreads();
};

async function renderInboxChannelsTab(q = '') {
  const box = $('chatList');
  if (!box) return;
  let chList = [];
  try {
    const snap = await getDocs(query(collection(db, 'broadcastChannels'), limit(30)));
    chList = snap.docs.map(d => ({ id: d.id, ...d.data(), fromFirestore: true }));
  } catch (_) {}
  try {
    const localCh = JSON.parse(localStorage.getItem('qg_channels') || '[]');
    if (Array.isArray(localCh)) {
      localCh.forEach(lc => {
        if (!chList.some(fc => fc.id === lc.id)) chList.push(lc);
      });
    }
  } catch (_) {}
  if (q) {
    chList = chList.filter(c => (c.name || '').toLowerCase().includes(q));
  }
  const canCreateCh = hasCreatorProAccess();
  const createBtnHtml = `<div style="padding:10px 14px 4px"><button type="button" class="btn" onclick="openBroadcastChannelCreator()">${canCreateCh ? '+ Create Broadcast Channel' : '🔒 Create Broadcast Channel (PRO)'}</button></div>`;
  if (!chList.length) {
    box.innerHTML = createBtnHtml + `<div style="text-align:center;padding:28px 20px"><b>No Channels Yet</b><p class="muted small">Creator Pro users can launch Broadcast Channels to send updates to followers.</p></div>`;
    return;
  }
  box.innerHTML = createBtnHtml + chList.map(c => {
    const lastMsg = (c.msgs && c.msgs.length) ? c.msgs[c.msgs.length - 1].text : 'Tap to open channel';
    return `<div class="row" style="cursor:pointer;justify-content:space-between;align-items:center;gap:10px" onclick="openBroadcastChannelSheet('${esc(c.id)}')">
      <div style="display:flex;align-items:center;gap:10px;min-width:0">
        <div class="avatar" style="display:grid;place-items:center;font-size:16px">📢</div>
        <div style="min-width:0">
          <b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.name || 'Channel')}</b>
          <div class="muted small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(lastMsg)}</div>
        </div>
      </div>
      <span class="muted">›</span>
    </div>`;
  }).join('');
}

window.openBroadcastChannelCreator = async () => {
  if (!hasCreatorProAccess()) {
    if (typeof window.qgToast === 'function') window.qgToast('Broadcast Channels unlock with Creator Pro 🚀');
    openVerifiedPlansModal();
    return;
  }
  const name = prompt('Channel name? (e.g. Behind the Scenes)');
  if (!name || !name.trim()) return;
  const cleanName = name.trim();
  const initMsg = { text: 'Welcome to ' + cleanName + ' 🎉', at: Date.now(), authorId: user?.uid || '' };
  try {
    await addDoc(collection(db, 'broadcastChannels'), {
      name: cleanName,
      ownerId: user.uid,
      ownerName: currentUserPlanData?.displayName || user.displayName || 'Creator',
      msgs: [initMsg],
      createdAt: serverTimestamp()
    });
  } catch (_) {
    let localCh = [];
    try { localCh = JSON.parse(localStorage.getItem('qg_channels') || '[]'); } catch (_) {}
    localCh.unshift({ id: 'ch' + Date.now(), name: cleanName, ownerId: user?.uid || '', msgs: [initMsg] });
    localStorage.setItem('qg_channels', JSON.stringify(localCh));
  }
  if (typeof window.qgToast === 'function') window.qgToast('Broadcast Channel created! 📢');
  renderInboxChannelsTab();
};

window.openBroadcastChannelSheet = async (chId) => {
  let ch = null;
  try {
    const s = await getDoc(doc(db, 'broadcastChannels', chId));
    if (s.exists()) ch = { id: s.id, ...s.data(), fromFirestore: true };
  } catch (_) {}
  if (!ch) {
    try {
      const localCh = JSON.parse(localStorage.getItem('qg_channels') || '[]');
      ch = localCh.find(c => c.id === chId) || null;
    } catch (_) {}
  }
  if (!ch) {
    if (typeof window.qgOpenChannel === 'function') window.qgOpenChannel(chId);
    return;
  }
  const isOwner = !ch.ownerId || ch.ownerId === user?.uid;
  const msgsHtml = (ch.msgs || []).map(m => `<div class="qg-plan-card" style="padding:10px 12px;margin-bottom:8px"><div>${esc(m.text)}</div><div class="xs muted" style="margin-top:4px">${new Date(m.at || Date.now()).toLocaleString()}</div></div>`).join('') || '<div class="muted small">No broadcasts yet.</div>';
  $('verifiedPlansBody').innerHTML = `
    <div style="font-weight:700;font-size:16px;margin-bottom:10px">📢 ${esc(ch.name || 'Channel')}</div>
    <div style="max-height:40vh;overflow:auto;margin-bottom:10px">${msgsHtml}</div>
    ${isOwner ? `<div style="display:flex;gap:8px"><input id="qgFsChInp" class="field" style="margin:0;flex:1" placeholder="Send update to followers..."><button type="button" class="btn qg-btn-blue" onclick="sendBroadcastChannelMsg('${esc(ch.id)}', ${!!ch.fromFirestore})">Send</button></div>` : '<div class="xs muted" style="text-align:center">Only the creator can post in this broadcast channel.</div>'}
  `;
  $('verifiedPlansModal')?.classList.add('show');
};

window.sendBroadcastChannelMsg = async (chId, isFirestore) => {
  const inp = $('qgFsChInp');
  const txt = inp?.value.trim();
  if (!txt) return;
  const msgObj = { text: txt, at: Date.now(), authorId: user?.uid || '' };
  if (isFirestore) {
    try {
      const ref = doc(db, 'broadcastChannels', chId);
      const s = await getDoc(ref);
      const msgs = s.exists() ? (s.data().msgs || []) : [];
      msgs.push(msgObj);
      await updateDoc(ref, { msgs });
    } catch (_) {}
  } else {
    try {
      const localCh = JSON.parse(localStorage.getItem('qg_channels') || '[]');
      const found = localCh.find(c => c.id === chId);
      if (found) {
        found.msgs = found.msgs || [];
        found.msgs.push(msgObj);
        localStorage.setItem('qg_channels', JSON.stringify(localCh));
      }
    } catch (_) {}
  }
  await openBroadcastChannelSheet(chId);
  renderInboxChannelsTab();
};

window.toggleInboxSelectMode = () => {
  inboxSelectMode = !inboxSelectMode;
  selectedChatIds.clear();
  const bar = $('inboxSelectBar');
  if (bar) bar.classList.toggle('hidden', !inboxSelectMode);
  if ($('inboxSelectedCount')) $('inboxSelectedCount').textContent = '0 selected';
  renderInboxThreads();
};

window.toggleSelectChatRow = chatId => {
  if (selectedChatIds.has(chatId)) selectedChatIds.delete(chatId);
  else selectedChatIds.add(chatId);
  if ($('inboxSelectedCount')) $('inboxSelectedCount').textContent = `${selectedChatIds.size} selected`;
  renderInboxThreads();
};

window.bulkDeleteSelectedChats = async () => {
  if (!selectedChatIds.size) return;
  const ids = [...selectedChatIds];
  for (const cid of ids) {
    await setChatPref(cid, { deleted: true });
  }
  allInboxThreads = allInboxThreads.filter(t => !selectedChatIds.has(t.chatId));
  toggleInboxSelectMode();
};

window.filterInboxChats = () => renderInboxThreads();

window.acceptMessageRequest = async (chatId, otherUid, otherName, otherPhoto = '') => {
  await setChatPref(chatId, { folder: 'primary', deleted: false, requestAccepted: true });
  const reqItem = messageRequestThreads.find(r => r.chatId === chatId);
  messageRequestThreads = messageRequestThreads.filter(r => r.chatId !== chatId);
  allInboxThreads.unshift({
    chatId,
    isGroup: false,
    isRequest: false,
    folder: 'primary',
    otherUid,
    name: otherName || reqItem?.name || 'Member',
    photoURL: otherPhoto || reqItem?.photoURL || '',
    members: [user.uid, otherUid]
  });
  switchInboxTab('primary');
  openChat(otherUid, otherName || reqItem?.name || 'Member', otherPhoto || reqItem?.photoURL || '');
};

window.deleteMessageRequest = async chatId => {
  await setChatPref(chatId, { deleted: true });
  messageRequestThreads = messageRequestThreads.filter(r => r.chatId !== chatId);
  renderInboxThreads();
};

function formatChatRelTime(ms) {
  if (!ms) return '';
  const sec = Math.max(1, Math.floor((Date.now() - ms) / 1000));
  if (sec < 60) return 'now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  return `${Math.floor(hr / 24)}d`;
}

function summarizeThreadMsg(m, isMe) {
  if (!m) return 'Tap to send a message';
  const prefix = isMe ? 'You: ' : '';
  if (m.imageData) return `${prefix}📷 Photo`;
  if (m.videoData) return `${prefix}🎬 Video`;
  if (m.audioData) return `${prefix}🎤 Voice message`;
  if (m.locationData) return `${prefix}📍 Location`;
  if (m.text) return `${prefix}${m.text}`;
  return `${prefix}Sent a message`;
}

function renderInboxThreads() {
  const q = ($('inboxSearchInput')?.value || '').trim().toLowerCase();
  if (currentInboxTab === 'primary' && $('inboxTabsRow')) {
    $('inboxTabsRow').scrollLeft = 0;
  }

  if (currentInboxTab === 'channels') {
    renderInboxChannelsTab(q);
    return;
  }

  if (currentInboxTab === 'requests') {
    const reqItems = q
      ? messageRequestThreads.filter(r => (r.name || '').toLowerCase().includes(q) || (r.lastMessage || '').toLowerCase().includes(q))
      : messageRequestThreads;

    if (!reqItems.length) {
      $('chatList').innerHTML = `<div style="text-align:center;padding:36px 20px"><b>No Message Requests</b><p class="muted small">When your account is Public and someone who does not follow you sends a message, their request appears here.</p></div>`;
      return;
    }

    $('chatList').innerHTML = reqItems.map(r => `
      <div class="msg-req-card">
        <div style="display:flex;align-items:center;gap:10px;cursor:pointer" onclick="openUserProfile('${r.otherUid}')">
          ${avatarHtml(r.photoURL, r.name)}
          <div style="min-width:0;flex:1">
            <b>${esc(r.name)}</b>
            <div class="xs muted">Wants to send you a message</div>
            <div class="small" style="margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">"${esc(r.lastMessage || 'Sent a message')}"</div>
          </div>
        </div>
        <div class="msg-req-actions">
          <button class="btn" style="flex:1;padding:8px" onclick="acceptMessageRequest('${r.chatId}', '${r.otherUid}', '${esc(r.name).replace(/'/g, "\'")}', '${esc(r.photoURL || '').replace(/'/g, "\'")}')">Accept</button>
          <button class="btn2 btn-danger" style="flex:1;padding:8px" onclick="deleteMessageRequest('${r.chatId}')">Delete</button>
        </div>
      </div>`).join('');
    return;
  }

  let items = allInboxThreads.filter(t => {
    if (t.deleted) return false;
    const f = t.folder || 'primary';
    if (currentInboxTab === 'groups') return !!t.isGroup;
    if (currentInboxTab === 'general') return !t.isGroup && f === 'general';
    return f === 'primary' || !!t.isGroup;
  });
  if (q) items = items.filter(t => (t.name || '').toLowerCase().includes(q));

  if (!items.length) {
    const emptyMsg = currentInboxTab === 'groups'
      ? 'Tap ✏️ at top-right to create a Group Chat & Group Video Call.'
      : (currentInboxTab === 'general'
          ? 'Press and hold any chat row to move it to General.'
          : 'Follow friends and have them follow you back to chat & video call.');
    $('chatList').innerHTML = `<div style="text-align:center;padding:36px 20px"><b>No ${currentInboxTab === 'groups' ? 'Groups' : (currentInboxTab === 'general' ? 'General Chats' : 'Messages')} Yet</b><p class="muted small">${emptyMsg}</p></div>`;
    return;
  }

  $('chatList').innerHTML = items.map((t, idx) => {
    const sel = selectedChatIds.has(t.chatId);
    const clickAction = inboxSelectMode
      ? `toggleSelectChatRow('${t.chatId}')`
      : (t.isGroup
          ? `openGroupChat('${t.chatId}', '${esc(t.name).replace(/'/g, "\'")}', ${JSON.stringify(t.members || []).replace(/"/g, '&quot;')})`
          : `openChat('${t.otherUid}', '${esc(t.name).replace(/'/g, "\'")}', '${esc(t.photoURL || '').replace(/'/g, "'")}')`);
    const badge = t.isGroup ? `<span style="font-size:10px;background:#0095f6;color:#fff;padding:1.5px 6px;border-radius:6px;margin-left:5px;font-weight:700">GROUP • ${(t.members || []).length}</span>` : verifiedBadgeHtml(getCachedBadgeArg(t.otherUid), true, t.otherUid);
    const checkBox = inboxSelectMode ? `<span style="font-size:18px;margin-right:6px">${sel ? '☑️' : '⬜'}</span>` : '';
    const relTime = formatChatRelTime(t.lastTimeMs);
    const subText = t.lastPreview
      ? `${esc(t.lastPreview)}${relTime ? ` · ${relTime}` : ''}`
      : (t.isGroup
          ? 'Group chat • Tap to message'
          : (t.isOnlineNow
              ? 'Active now'
              : (t.lastActiveMs ? `Active ${formatChatRelTime(t.lastActiveMs)} ago` : 'Tap to message')));
    return `<div class="row chat-thread-row" data-tidx="${idx}" style="cursor:pointer;${sel ? 'background:rgba(0,149,246,0.14)' : ''}" onclick="${clickAction}">
      <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1">
        ${checkBox}
        <div class="chat-av-wrap">
          ${avatarHtml(t.photoURL, t.name)}
          ${!t.isGroup && t.isOnlineNow ? '<span class="chat-online-dot"></span>' : ''}
        </div>
        <div style="min-width:0;flex:1">
          <div style="display:flex;align-items:center"><b style="font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${t.unreadFromOther ? 'font-weight:800' : 'font-weight:600'}">${esc(t.name)}</b>${badge}</div>
          <div class="small" style="margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${t.unreadFromOther ? 'color:var(--txt);font-weight:700' : 'color:var(--muted)'}">${subText}</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        ${t.unreadFromOther ? '<span class="chat-unread-dot"></span>' : ''}
        <button type="button" class="h-btn" style="padding:6px;opacity:.75" onclick="event.stopPropagation();${t.isGroup ? `openGroupChat('${t.chatId}', '${esc(t.name).replace(/'/g, "\'")}', ${JSON.stringify(t.members || []).replace(/"/g, '&quot;')});startCall('video')` : `openChat('${t.otherUid}', '${esc(t.name).replace(/'/g, "\'")}', '${esc(t.photoURL || '').replace(/'/g, "'")}');startCall('video')`}" title="Video Call" aria-label="Video Call"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg></button>
      </div>
    </div>`;
  }).join('');

  $('chatList').querySelectorAll('.chat-thread-row[data-tidx]').forEach(rowEl => {
    const idx = Number(rowEl.getAttribute('data-tidx'));
    const t = items[idx];
    if (t) attachHoldToChatRow(rowEl, t);
  });
}

async function loadChats() {
  if (!user) return;
  $('inboxBadge')?.classList.add('hidden');
  $('chatList').innerHTML = '<div class="muted small" style="padding:16px">Loading messages...</div>';
  try {
    const [meSnap, prefsMap, followingSnap, followersSnap] = await Promise.all([
      getDoc(doc(db, 'users', user.uid)),
      loadChatPrefsMap(),
      getDocs(collection(db, 'users', user.uid, 'following')),
      getDocs(collection(db, 'users', user.uid, 'followers'))
    ]);
    const md = meSnap.data() || {};
    const myIsPublic = md.isPrivate === false;
    if ($('inboxUsernameHdr')) $('inboxUsernameHdr').textContent = md.username ? `@${md.username}` : (md.displayName || 'Messages');

    const followingIds = new Set(followingSnap.docs.map(d => d.id));
    const followerIds = new Set(followersSnap.docs.map(d => d.id));
    const friends = await getMutualFriendsList();
    await loadFriendsNotesBar(friends);

    const directThreads = friends
      .map(f => {
        const cid = [user.uid, f.uid].sort().join('_');
        const pref = prefsMap[cid] || {};
        return {
          chatId: cid,
          isGroup: false,
          isRequest: false,
          folder: pref.folder || 'primary',
          deleted: !!pref.deleted,
          otherUid: f.uid,
          name: f.name,
          photoURL: f.photoURL,
          isOnlineNow: !!f.isOnlineNow,
          lastActiveMs: Number(f.lastActiveMs || 0),
          members: [user.uid, f.uid]
        };
      })
      .filter(t => !t.deleted);

    // Discover incoming message requests when my account is Public from non-mutual users
    const foundRequests = [];
    if (myIsPublic) {
      try {
        const usersSnap = await getDocs(query(collection(db, 'users'), limit(60)));
        const candidateUsers = usersSnap.docs
          .filter(d => d.id !== user.uid && !blockedSet.has(d.id) && !(followingIds.has(d.id) && followerIds.has(d.id)));

        for (const uDoc of candidateUsers) {
          const otherUid = uDoc.id;
          const cid = [user.uid, otherUid].sort().join('_');
          const pref = prefsMap[cid] || {};
          if (pref.deleted || pref.requestAccepted) continue;

          try {
            const mSnap = await getDocs(query(collection(db, 'chats', cid, 'messages'), orderBy('createdAt', 'desc'), limit(5)));
            const incomingMsg = mSnap.docs.map(x => x.data()).find(m => m.senderId === otherUid);
            if (incomingMsg) {
              const ud = uDoc.data() || {};
              foundRequests.push({
                chatId: cid,
                isGroup: false,
                isRequest: true,
                otherUid,
                name: ud.displayName || 'Member',
                photoURL: ud.photoURL || '',
                lastMessage: incomingMsg.text || (incomingMsg.imageData ? '📷 Sent a photo' : 'Sent a message')
              });
            }
          } catch (_) {}
        }
      } catch (_) {}
    }
    messageRequestThreads = foundRequests;

    let groupThreads = [];
    try {
      const gSnap = await getDocs(query(collection(db, 'groupChats'), where('members', 'array-contains', user.uid), limit(30)));
      groupThreads = gSnap.docs
        .map(d => {
          const gd = d.data();
          const pref = prefsMap[d.id] || {};
          return {
            chatId: d.id,
            isGroup: true,
            isRequest: false,
            folder: pref.folder || 'primary',
            deleted: !!pref.deleted,
            otherUid: '',
            name: gd.name || 'Friends Group',
            photoURL: '',
            members: gd.members || []
          };
        })
        .filter(t => !t.deleted);
    } catch (_) {}

    allInboxThreads = [...groupThreads, ...directThreads];
    await Promise.all(allInboxThreads.map(async t => {
      try {
        const mSnap = await getDocs(query(collection(db, 'chats', t.chatId, 'messages'), orderBy('createdAt', 'desc'), limit(1)));
        if (!mSnap.empty) {
          const lm = mSnap.docs[0].data();
          t.lastPreview = summarizeThreadMsg(lm, lm.senderId === user.uid);
          t.lastTimeMs = lm.createdAt?.seconds ? lm.createdAt.seconds * 1000 : (lm.createdAtMs || 0);
          t.unreadFromOther = lm.senderId !== user.uid && lm.seen !== true;
        }
      } catch (_) {}
    }));
    const hasAnyUnread = allInboxThreads.some(t => !!t.unreadFromOther);
    $('inboxBadge')?.classList.toggle('hidden', !hasAnyUnread);
    $('inboxHeaderBadge')?.classList.toggle('hidden', !hasAnyUnread);
    allInboxThreads.sort((a, b) => (b.lastTimeMs || 0) - (a.lastTimeMs || 0));
    renderInboxThreads();
  } catch (e) { $('chatList').innerHTML = `<div class="card muted">Error: ${esc(e.message)}</div>`; }
}

window.openNewChatComposer = async () => {
  const friends = mutualFriendsCache.length ? mutualFriendsCache : await getMutualFriendsList();
  window._composerPickedUids = new Set();
  $('groupNameInput').value = '';
  const list = $('newChatFriendsList');
  if (!friends.length) {
    list.innerHTML = '<div class="muted small" style="padding:14px;text-align:center">Follow friends and have them follow you back first.</div>';
  } else {
    list.innerHTML = friends.map(f => `
      <div class="row" style="cursor:pointer" id="cmp-row-${f.uid}" onclick="toggleComposerFriend('${f.uid}')">
        <div style="display:flex;align-items:center;gap:10px">
          ${avatarHtml(f.photoURL, f.name)}
          <div><b>${esc(f.name)}</b>${f.username ? `<div class="muted small">@${esc(f.username)}</div>` : ''}</div>
        </div>
        <span id="cmp-chk-${f.uid}" style="font-size:18px">⬜</span>
      </div>`).join('');
  }
  $('newChatModal').classList.add('show');
};

window.toggleComposerFriend = uid => {
  const s = window._composerPickedUids || new Set();
  if (s.has(uid)) s.delete(uid);
  else s.add(uid);
  window._composerPickedUids = s;
  const chk = $('cmp-chk-' + uid);
  if (chk) chk.textContent = s.has(uid) ? '☑️' : '⬜';
};

window.confirmNewChatOrGroup = async () => {
  const picked = Array.from(window._composerPickedUids || []);
  if (!picked.length) { alert('Select at least 1 friend.'); return; }
  $('newChatModal').classList.remove('show');
  if (picked.length === 1 && !$('groupNameInput').value.trim()) {
    const f = mutualFriendsCache.find(x => x.uid === picked[0]);
    openChat(picked[0], f?.name || 'Friend', f?.photoURL || '');
    return;
  }
  const gName = $('groupNameInput').value.trim() || 'Friends Group';
  const members = Array.from(new Set([user.uid, ...picked]));
  const ref = await addDoc(collection(db, 'groupChats'), {
    name: gName,
    members,
    createdBy: user.uid,
    createdAt: serverTimestamp()
  });
  openGroupChat(ref.id, gName, members);
};

// =========================================================================
// SINGLE-MESSAGE LONG-PRESS MENU (Unsend if Unseen, Delete for everyone, Delete for me)
// =========================================================================
let messagesCacheMap = new Map();
let activeHoldMsgId = null;

window.closeMsgActionModal = () => {
  activeHoldMsgId = null;
  $('msgActionModal')?.classList.remove('show');
};

let chatMetaUnsub = null;
let replyingToChatMsg = null;
let chatTypingClearTimer = null;
let chatLastTypingSentMs = 0;

function setTypingHeartbeat(isTyping) {
  if (!activeChatId || !user) return;
  const now = Date.now();
  if (isTyping && now - chatLastTypingSentMs < 2000) return;
  chatLastTypingSentMs = isTyping ? now : 0;
  setDoc(doc(db, 'chats', activeChatId), {
    typing: { [user.uid]: isTyping ? now : 0 }
  }, { merge: true }).catch(() => {});
}

window.reactToChatMessage = async (msgId, emoji) => {
  closeMsgActionModal();
  if (!activeChatId || !msgId || !user || !emoji) return;
  const m = messagesCacheMap.get(msgId) || {};
  const next = { ...(m.reactions && typeof m.reactions === 'object' ? m.reactions : {}) };
  if (next[user.uid] === emoji) delete next[user.uid];
  else next[user.uid] = emoji;
  try {
    await updateDoc(doc(db, 'chats', activeChatId, 'messages', msgId), {
      reactions: next,
      liked: Object.values(next).includes('❤️')
    });
  } catch (e) { alert(e.message); }
};

window.replyToChatMessage = msgId => {
  const m = messagesCacheMap.get(msgId);
  if (!m) return;
  const preview = (m.text || (m.imageData ? '📷 Photo' : m.videoData ? '🎬 Video' : m.audioData ? '🎤 Voice message' : m.locationData ? '📍 Location' : 'Message')).slice(0, 70);
  replyingToChatMsg = { id: msgId, senderName: m.senderName || 'Member', text: preview };
  if ($('chatReplyTxt')) $('chatReplyTxt').textContent = `Replying to ${replyingToChatMsg.senderName}: ${preview}`;
  $('chatReplyBar')?.classList.remove('hidden');
  $('messageText')?.focus();
};

window.cancelChatMessageReply = () => {
  replyingToChatMsg = null;
  $('chatReplyBar')?.classList.add('hidden');
};

window.openSharedItemFromDm = (kind, id) => {
  if (!id) return;
  if (kind === 'reel') {
    go('reels');
  } else if (typeof window.openSinglePost === 'function') {
    window.openSinglePost(id);
  }
};

window.openMessageActionMenu = msgId => {
  const m = messagesCacheMap.get(msgId);
  if (!m || !user) return;
  activeHoldMsgId = msgId;
  const isMe = m.senderId === user.uid;
  const isSeen = !!m.seen;
  const myReact = (m.reactions && m.reactions[user.uid]) || (m.liked && !isMe ? '❤️' : '');
  const reactRow = `<div style="display:flex;justify-content:space-around;gap:6px;padding:8px 6px 12px;border-bottom:1px solid var(--line);margin-bottom:6px">
    ${['❤️', '😂', '😮', '😢', '😡', '👍'].map(em => `<button type="button" onclick="reactToChatMessage('${msgId}','${em}')" style="font-size:22px;background:${myReact === em ? 'rgba(0,149,246,0.22)' : 'rgba(255,255,255,0.06)'};border:${myReact === em ? '1.5px solid var(--blue)' : '1px solid transparent'};border-radius:999px;width:40px;height:40px;cursor:pointer">${em}</button>`).join('')}
  </div>`;

  let itemsHtml = reactRow;
  itemsHtml += `<div class="ig-mitem" onclick="closeMsgActionModal();replyToChatMessage('${msgId}')"><span>↩️</span><span><b>Reply</b></span></div>`;
  if (m.imageData || m.videoData) {
    const isVid = !!(m.videoData || m.mediaType === 'video');
    itemsHtml += `<div class="ig-mitem" onclick="closeMsgActionModal();openChatMediaViewer('${msgId}')"><span>${isVid ? '🎬' : '🔍'}</span><span><b>${isVid ? 'Play Video' : 'View & Zoom Photo'}</b></span></div>`;
    itemsHtml += `<div class="ig-mitem" onclick="closeMsgActionModal();openChatMediaViewer('${msgId}');setTimeout(()=>downloadActiveChatMedia(),120)"><span>⬇️</span><span><b>Download ${isVid ? 'Video' : 'Photo'}</b></span></div>`;
  }
  if (isMe) {
    if (!isSeen) {
      itemsHtml += `<div class="ig-mitem danger" onclick="executeMessageAction('unsend','${msgId}')"><span>↩️</span><span><b>Unsend</b></span></div>`;
    }
    itemsHtml += `<div class="ig-mitem danger" onclick="executeMessageAction('delete_everyone','${msgId}')"><span>🗑</span><span><b>Delete for everyone</b></span></div>`;
    itemsHtml += `<div class="ig-mitem" onclick="executeMessageAction('delete_me','${msgId}')"><span>🙈</span><span>Delete for me</span></div>`;
  } else {
    itemsHtml += `<div class="ig-mitem danger" onclick="executeMessageAction('delete_me','${msgId}')"><span>🗑</span><span>Delete for me</span></div>`;
  }

  $('msgActionTitle').textContent = isMe ? (isSeen ? 'Seen message options' : 'Unseen message options') : 'Message options';
  $('msgActionBody').innerHTML = itemsHtml;
  $('msgActionModal').classList.add('show');
};

window.executeMessageAction = async (action, msgId) => {
  closeMsgActionModal();
  if (!activeChatId || !msgId) return;
  const msgRef = doc(db, 'chats', activeChatId, 'messages', msgId);
  try {
    if (action === 'unsend' || action === 'delete_everyone') {
      await deleteDoc(msgRef);
    } else if (action === 'delete_me') {
      const m = messagesCacheMap.get(msgId) || {};
      const nextHidden = Array.from(new Set([...(m.hiddenFor || []), user.uid]));
      await updateDoc(msgRef, { hiddenFor: nextHidden });
    }
  } catch (e) {
    alert(e.message);
  }
};

function attachHoldToMessageEl(el, msgId, isMe, currentLiked) {
  let pressTimer = null;
  let moved = false;

  const startPress = () => {
    moved = false;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      if (!moved) openMessageActionMenu(msgId);
    }, 450);
  };

  const cancelPress = () => {
    clearTimeout(pressTimer);
  };

  el.addEventListener('pointerdown', startPress);
  el.addEventListener('pointermove', () => { moved = true; cancelPress(); });
  el.addEventListener('pointerup', cancelPress);
  el.addEventListener('pointercancel', cancelPress);
  el.addEventListener('contextmenu', e => {
    e.preventDefault();
    cancelPress();
    openMessageActionMenu(msgId);
  });

  if (!isMe) {
    el.addEventListener('dblclick', () => toggleChatHeart(msgId, currentLiked));
  }
}


let chatVanishMode = false;
let vanishSeenMsgIds = new Set();

window.toggleChatVanishMode = (forceState = null, skipSync = false) => {
  const nextVal = (typeof forceState === 'boolean') ? forceState : !chatVanishMode;
  chatVanishMode = nextVal;
  const banner = $('vanishModeBanner');
  if (banner) banner.classList.toggle('hidden', !chatVanishMode);
  const msgInp = $('messageText');
  if (msgInp) {
    msgInp.placeholder = chatVanishMode ? '👻 Vanish message...' : 'Message...';
  }
  if (!skipSync && activeChatId) {
    setDoc(doc(db, 'chats', activeChatId), { vanishMode: chatVanishMode }, { merge: true }).catch(() => {});
  }
  if (!skipSync && typeof window.qgToast === 'function') {
    window.qgToast(chatVanishMode ? '👻 Vanish Mode ON' : 'Vanish Mode OFF');
  }
};

async function cleanupVanishSeenMessages() {
  if (!chatVanishMode || !activeChatId || !vanishSeenMsgIds.size) {
    vanishSeenMsgIds.clear();
    return;
  }
  const ids = [...vanishSeenMsgIds];
  vanishSeenMsgIds.clear();
  for (const mid of ids) {
    try {
      await deleteDoc(doc(db, 'chats', activeChatId, 'messages', mid));
    } catch (_) {}
  }
}

(function attachChatSwipeUpForVanish() {
  let startY = 0;
  let startTime = 0;
  let tracking = false;

  document.addEventListener('touchstart', e => {
    const chatSec = $('chat');
    if (!chatSec || !chatSec.classList.contains('active')) return;
    if (!e.touches || e.touches.length !== 1) return;
    const t = e.touches[0];
    // Start near bottom area of chat screen
    if (t.clientY > window.innerHeight * 0.62) {
      startY = t.clientY;
      startTime = Date.now();
      tracking = true;
    } else {
      tracking = false;
    }
  }, { passive: true });

  document.addEventListener('touchend', e => {
    if (!tracking) return;
    tracking = false;
    const chatSec = $('chat');
    if (!chatSec || !chatSec.classList.contains('active')) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dy = startY - t.clientY;
    const dt = Date.now() - startTime;
    if (dy > 110 && dt < 700) {
      window.toggleChatVanishMode();
    }
  }, { passive: true });
})();

function bindMessagesStream(chatId) {
  if (chatUnsub) chatUnsub();
  messagesCacheMap.clear();
  const q = query(collection(db, 'chats', chatId, 'messages'), orderBy('createdAt', 'asc'), limit(120));
  chatUnsub = onSnapshot(q, snap => {
    const box = $('messages');
    if (!box) return;
    const visibleDocs = [];

    snap.docs.forEach(d => {
      const m = d.data();
      messagesCacheMap.set(d.id, m);

      if (m.senderId !== user.uid && !m.seen) {
        updateDoc(doc(db, 'chats', chatId, 'messages', d.id), { seen: true }).catch(() => {});
        if (chatVanishMode) vanishSeenMsgIds.add(d.id);
      } else if (chatVanishMode && m.seen) {
        vanishSeenMsgIds.add(d.id);
      }

      if (Array.isArray(m.hiddenFor) && m.hiddenFor.includes(user.uid)) return;
      visibleDocs.push({ id: d.id, ...m });
    });

    if (!visibleDocs.length) {
      box.innerHTML = '<div class="muted small" style="text-align:center;margin-top:20px">Say hi 👋 • Tap 📹 above for Video Call</div>';
      return;
    }

    box.innerHTML = visibleDocs.map(m => {
      const isMe = m.senderId === user.uid;
      const cls = isMe ? 'me' : 'them';
      const senderTag = (!isMe && activeChatMeta.isGroup && m.senderName) ? `<div class="xs" style="font-weight:700;opacity:0.75;margin-bottom:2px">${esc(m.senderName)}</div>` : '';
      const imgTag = m.imageData
        ? `<div class="chat-media-tap" onclick="event.stopPropagation();openChatMediaViewer('${m.id}')" ondblclick="event.stopPropagation()"><img src="${m.imageData}" alt="Chat photo" style="cursor:zoom-in"></div>`
        : '';
      const vidTag = m.videoData
        ? `<div class="chat-media-tap chat-video-thumb" onclick="event.stopPropagation();openChatMediaViewer('${m.id}')" ondblclick="event.stopPropagation()"><video src="${m.videoData}" muted playsinline preload="metadata"></video><div class="chat-video-play-pill"><div class="chat-video-play-circle">▶</div></div><span class="chat-media-dl-chip">⬇ Video</span></div>`
        : '';
      const audTag = m.audioData
        ? `<div class="chat-audio-bubble" onclick="event.stopPropagation()"><div class="xs" style="font-weight:700;opacity:.85">🎤 Voice message${m.durationSec ? ` (${m.durationSec}s)` : ''}</div><audio controls preload="metadata" src="${m.audioData}"></audio></div>`
        : '';
      let locTag = '';
      if (m.locationData) {
        const ld = m.locationData;
        const isLiveActive = ld.mode === 'live' && ld.liveActive && (!ld.expiresAt || ld.expiresAt > Date.now());
        const qParam = ld.lat && ld.lng ? `${ld.lat},${ld.lng}` : (ld.query || 'Location');
        const mapsUrl = `https://www.google.com/maps?q=${encodeURIComponent(qParam)}`;
        const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(qParam)}&z=15&output=embed`;
        const liveHeader = ld.mode === 'live'
          ? (isLiveActive
              ? `<div class="xs" style="font-weight:800;display:flex;align-items:center;justify-content:space-between"><span><span class="chat-loc-live-dot"></span>LIVE LOCATION</span>${isMe ? `<button type="button" style="background:rgba(0,0,0,0.4);color:#fff;border:0;border-radius:999px;padding:2px 8px;font-size:10px;font-weight:700;cursor:pointer" onclick="event.stopPropagation();stopLiveLocationShare('${activeChatId}','${m.id}')">Stop</button>` : ''}</div>`
              : `<div class="xs" style="opacity:.75;font-weight:700">🛰️ Live location ended</div>`)
          : `<div class="xs" style="font-weight:800">📍 ${esc(ld.label || 'Current Location')}</div>`;
        locTag = `<div class="chat-loc-card" onclick="event.stopPropagation()">
          ${liveHeader}
          <div class="chat-loc-map-box"><iframe src="${embedUrl}" loading="lazy"></iframe></div>
          <div class="xs" style="opacity:.88">${esc(ld.coordsText || qParam)}</div>
          <a href="${mapsUrl}" target="_blank" rel="noopener" class="chat-loc-open-btn">Open in Google Maps ↗</a>
        </div>`;
      }
      const replyTag = (m.replyTo && m.replyTo.text)
        ? `<div style="border-left:3px solid rgba(255,255,255,0.6);padding:4px 8px;margin-bottom:5px;border-radius:6px;background:rgba(0,0,0,0.18);font-size:11px;line-height:1.3"><b>${esc(m.replyTo.senderName || 'Reply')}</b><div style="opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.replyTo.text)}</div></div>`
        : '';
      let sharedTag = '';
      if (m.sharedPost && m.sharedPost.id) {
        const sp = m.sharedPost;
        const spKind = esc(sp.kind || 'post').replace(/'/g, "\\'");
        const spId = esc(sp.id).replace(/'/g, "\\'");
        sharedTag = `<div onclick="event.stopPropagation();openSharedItemFromDm('${spKind}','${spId}')" style="cursor:pointer;border:1px solid rgba(255,255,255,0.2);border-radius:10px;overflow:hidden;margin-bottom:5px;background:rgba(0,0,0,0.22);min-width:170px;max-width:230px">
          ${sp.thumb ? `<img src="${esc(sp.thumb)}" alt="Shared" style="width:100%;max-height:150px;object-fit:cover;display:block">` : ''}
          <div style="padding:7px 9px">
            <div style="font-size:11px;font-weight:700">${sp.kind === 'reel' ? '🎬 Reel' : '📷 Post'} • ${esc(sp.authorName || 'Member')}</div>
            ${sp.caption ? `<div style="font-size:11px;opacity:.82;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(sp.caption)}</div>` : ''}
          </div>
        </div>`;
      }
      const reactCounts = {};
      if (m.reactions && typeof m.reactions === 'object') {
        Object.values(m.reactions).filter(Boolean).forEach(em => { reactCounts[em] = (reactCounts[em] || 0) + 1; });
      }
      if (!Object.keys(reactCounts).length && m.liked) reactCounts['❤️'] = 1;
      const reactEntries = Object.entries(reactCounts);
      const heartTag = reactEntries.length
        ? `<div class="msg-meta" style="display:flex;gap:4px;flex-wrap:wrap">${reactEntries.map(([em, c]) => `<span style="background:rgba(255,255,255,0.16);border-radius:999px;padding:1px 6px;font-size:11px">${em}${c > 1 ? ' ' + c : ''}</span>`).join('')}</div>`
        : '';
      return `<div class="msg ${cls}" data-msgid="${m.id}">${senderTag}${replyTag}${sharedTag}${imgTag}${vidTag}${audTag}${locTag}${(locTag || sharedTag) ? '' : esc(m.text || '')}${heartTag}</div>`;
    }).join('');

    box.querySelectorAll('.msg[data-msgid]').forEach(el => {
      const mid = el.getAttribute('data-msgid');
      const m = messagesCacheMap.get(mid);
      if (m) attachHoldToMessageEl(el, mid, m.senderId === user.uid, !!m.liked);
    });

    box.scrollTop = box.scrollHeight;
  });
}

function bindChatMetaStream(chatId, baseName = '') {
  if (chatMetaUnsub) { chatMetaUnsub(); chatMetaUnsub = null; }
  $('chatTypingIndicator')?.classList.add('hidden');
  chatMetaUnsub = onSnapshot(doc(db, 'chats', chatId), snap => {
    if (activeChatId !== chatId) return;
    const d = snap.exists() ? (snap.data() || {}) : {};
    if (typeof d.vanishMode === 'boolean' && d.vanishMode !== chatVanishMode) {
      window.toggleChatVanishMode(d.vanishMode, true);
    }
    const typingMap = d.typing || {};
    const now = Date.now();
    const someoneTyping = Object.entries(typingMap).some(([uid, ts]) => uid !== user?.uid && (now - Number(ts || 0)) < 6500);
    const typEl = $('chatTypingIndicator');
    if (typEl) {
      typEl.textContent = `${baseName || activeChatMeta.name || 'Friend'} is typing...`;
      typEl.classList.toggle('hidden', !someoneTyping);
    }
  }, () => {});
  loadChatPrefsMap().then(prefs => {
    if (activeChatId !== chatId) return;
    const pref = prefs[chatId] || {};
    activeChatMeta.theme = pref.theme || '';
    activeChatMeta.nickname = pref.nickname || '';
    if ($('messages')) $('messages').style.background = pref.theme || '';
    if (pref.nickname && $('chatTitle')) $('chatTitle').textContent = pref.nickname;
  }).catch(() => {});
}

window.openChat = (otherUid, otherName, otherPhoto = '') => {
  activeChatId = [user.uid, otherUid].sort().join('_');
  activeChatMeta = { isGroup: false, otherUid, name: otherName, members: [user.uid, otherUid], theme: 'default', nickname: '' };
  cancelChatMessageReply();
  if ($('messages')) $('messages').style.background = '';
  $('chatTitle').textContent = otherName;
  checkUserVerifiedById(otherUid).then(isV => {
    if (activeChatMeta.otherUid === otherUid && $('chatTitle') && !activeChatMeta.nickname) {
      $('chatTitle').innerHTML = `${esc(otherName)}${verifiedBadgeHtml(getCachedBadgeArg(otherUid) || isV, true, otherUid)}`;
    }
  });
  $('chatSubtitle').textContent = 'Tap for details';
  if (chatOtherUserUnsub) { chatOtherUserUnsub(); chatOtherUserUnsub = null; }
  chatOtherUserUnsub = onSnapshot(doc(db, 'users', otherUid), uSnap => {
    if (!uSnap.exists() || activeChatMeta.otherUid !== otherUid) return;
    const ud = uSnap.data() || {};
    if (isUserDocActiveNow(ud)) {
      $('chatSubtitle').innerHTML = `<span style="color:#22c55e;font-weight:700">● Active now</span> • Tap for details`;
    } else if (ud.lastActiveMs) {
      $('chatSubtitle').textContent = `Active ${formatChatRelTime(Number(ud.lastActiveMs))} ago • Tap for details`;
    } else {
      $('chatSubtitle').textContent = 'Offline • Tap for details';
    }
  }, () => {});
  const chHdr = esc((otherName || 'Q')[0].toUpperCase());
  $('chatHeaderAvatar').innerHTML = otherPhoto ? `<img src="${esc(otherPhoto)}" alt="${chHdr}" onerror="const p=this.parentElement;this.remove();if(p)p.textContent='${chHdr}'">` : chHdr;
  $('messages').innerHTML = '<div class="muted small" style="text-align:center">Loading...</div>';
  go('chat');
  bindChatMetaStream(activeChatId, otherName);
  bindMessagesStream(activeChatId);
};

window.openGroupChat = (groupId, groupName, members = []) => {
  activeChatId = groupId;
  activeChatMeta = { isGroup: true, otherUid: '', name: groupName, members, theme: 'default', nickname: '' };
  cancelChatMessageReply();
  if ($('messages')) $('messages').style.background = '';
  $('chatTitle').textContent = groupName;
  $('chatSubtitle').textContent = `${members.length} members • Group Video Call ready`;
  $('chatHeaderAvatar').textContent = '👥';
  $('messages').innerHTML = '<div class="muted small" style="text-align:center">Loading group messages...</div>';
  go('chat');
  bindChatMetaStream(activeChatId, groupName);
  bindMessagesStream(activeChatId);
};

window.closeChat = () => {
  setTypingHeartbeat(false);
  clearTimeout(chatTypingClearTimer);
  cleanupVanishSeenMessages();
  cancelVoiceRecord();
  closeChatLiveCamera();
  cancelChatMessageReply();
  chatVanishMode = false;
  $('vanishModeBanner')?.classList.add('hidden');
  $('chatTypingIndicator')?.classList.add('hidden');
  if ($('messages')) $('messages').style.background = '';
  if ($('messageText')) { $('messageText').value = ''; $('messageText').placeholder = 'Message...'; }
  syncChatInputBarState();
  if (chatUnsub) { chatUnsub(); chatUnsub = null; }
  if (chatOtherUserUnsub) { chatOtherUserUnsub(); chatOtherUserUnsub = null; }
  if (chatMetaUnsub) { chatMetaUnsub(); chatMetaUnsub = null; }
  $('chatExtrasDrawer')?.classList.add('hidden');
  $('chatStickerTray')?.classList.add('hidden');
  go('inbox');
};

window.toggleChatExtrasDrawer = () => {
  $('chatStickerTray')?.classList.add('hidden');
  $('chatExtrasDrawer')?.classList.toggle('hidden');
  const box = $('messages');
  if (box) box.scrollTop = box.scrollHeight;
};

window.syncChatInputBarState = () => {
  const txt = ($('messageText')?.value || '').trim();
  const hasText = txt.length > 0;
  $('chatPillTools')?.classList.toggle('hidden', hasText);
  $('chatSendBtn')?.classList.toggle('hidden', !hasText);
  clearTimeout(chatTypingClearTimer);
  if (hasText) {
    setTypingHeartbeat(true);
    chatTypingClearTimer = setTimeout(() => setTypingHeartbeat(false), 4000);
  } else {
    setTypingHeartbeat(false);
  }
};

window.toggleChatStickerTray = () => {
  $('chatExtrasDrawer')?.classList.add('hidden');
  $('chatStickerTray')?.classList.toggle('hidden');
  const box = $('messages');
  if (box) box.scrollTop = box.scrollHeight;
};

window.sendChatSticker = async (emoji) => {
  $('chatStickerTray')?.classList.add('hidden');
  if (!activeChatId || !user || !emoji) return;
  try {
    await addDoc(collection(db, 'chats', activeChatId, 'messages'), {
      senderId: user.uid,
      senderName: user.displayName || 'Member',
      text: emoji,
      seen: false,
      hiddenFor: [],
      createdAt: serverTimestamp()
    });
  } catch (e) { alert(e.message); }
};

window.sendQuickHeart = async () => {
  if (!activeChatId || !user) return;
  await addDoc(collection(db, 'chats', activeChatId, 'messages'), {
    senderId: user.uid,
    senderName: user.displayName || 'Member',
    text: '❤️',
    seen: false,
    hiddenFor: [],
    createdAt: serverTimestamp()
  });
};

let selectedChatLocState = { lat: null, lng: null, query: '', label: 'Current Location' };
let selectedLiveLocMinutes = 15;
let activeLiveLocWatchId = null;
let activeLiveLocEndTimer = null;

function updateChatLocModalPreview() {
  const qParam = (selectedChatLocState.lat != null && selectedChatLocState.lng != null)
    ? `${selectedChatLocState.lat},${selectedChatLocState.lng}`
    : (selectedChatLocState.query || 'India');
  const frame = $('chatLocMapFrame');
  if (frame) frame.src = `https://maps.google.com/maps?q=${encodeURIComponent(qParam)}&z=16&output=embed`;
  const link = $('chatLocOpenMapsLink');
  if (link) link.href = `https://www.google.com/maps?q=${encodeURIComponent(qParam)}`;
  const lbl = $('chatLocCoordsLabel');
  if (lbl) {
    lbl.textContent = (selectedChatLocState.lat != null)
      ? `📍 ${selectedChatLocState.lat}, ${selectedChatLocState.lng}`
      : (selectedChatLocState.query ? `📍 ${selectedChatLocState.query}` : 'Pick or search location');
  }
  const sub = $('chatCurrLocSub');
  if (sub) {
    sub.textContent = selectedChatLocState.query
      ? `Send: ${selectedChatLocState.query}`
      : (selectedChatLocState.lat != null ? `GPS: ${selectedChatLocState.lat}, ${selectedChatLocState.lng}` : 'Accurate GPS pin on Google Maps');
  }
}

window.setLiveLocDuration = (mins) => {
  selectedLiveLocMinutes = mins;
  [15, 60, 480].forEach(m => {
    $('locDur' + m)?.classList.toggle('active', m === mins);
  });
};

window.searchChatMapPlace = () => {
  const raw = ($('chatLocSearchInp')?.value || '').trim();
  if (!raw) return;
  // Parse coordinates from pasted Google Maps URLs like @26.9124,75.7873 or ?q=26.9124,75.7873
  const coordMatch = raw.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (coordMatch) {
    selectedChatLocState = {
      lat: Number(coordMatch[1]).toFixed(5),
      lng: Number(coordMatch[2]).toFixed(5),
      query: '',
      label: 'Pinned Location'
    };
  } else {
    selectedChatLocState = {
      lat: null,
      lng: null,
      query: raw,
      label: raw
    };
  }
  updateChatLocModalPreview();
};

window.openChatLocationPicker = () => {
  $('chatExtrasDrawer')?.classList.add('hidden');
  if (!activeChatId || !user) return;
  if ($('chatLocSearchInp')) $('chatLocSearchInp').value = '';
  selectedChatLocState = { lat: null, lng: null, query: '', label: 'Current Location' };
  setLiveLocDuration(selectedLiveLocMinutes || 15);
  $('chatLocationModal')?.classList.add('show');
  if ('geolocation' in navigator) {
    if ($('chatLocCoordsLabel')) $('chatLocCoordsLabel').textContent = 'Detecting GPS...';
    navigator.geolocation.getCurrentPosition(
      pos => {
        selectedChatLocState = {
          lat: pos.coords.latitude.toFixed(5),
          lng: pos.coords.longitude.toFixed(5),
          query: '',
          label: 'Current Location'
        };
        updateChatLocModalPreview();
      },
      () => {
        if ($('chatLocCoordsLabel')) $('chatLocCoordsLabel').textContent = 'Search a place or paste Google Maps link';
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  }
};
window.sendQuickChatLocation = window.openChatLocationPicker;

window.sendChatLocationChoice = async (mode = 'current') => {
  if (!activeChatId || !user) return;
  const targetChatId = activeChatId;
  $('chatLocationModal')?.classList.remove('show');

  let { lat, lng, query: qTxt, label } = selectedChatLocState;
  if (lat == null && !qTxt && 'geolocation' in navigator) {
    try {
      const pos = await new Promise((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 6000 })
      );
      lat = pos.coords.latitude.toFixed(5);
      lng = pos.coords.longitude.toFixed(5);
    } catch (_) {}
  }

  const isLive = mode === 'live';
  const coordsText = (lat != null && lng != null) ? `${lat}, ${lng}` : (qTxt || 'Shared Location');
  const durationMs = (selectedLiveLocMinutes || 15) * 60 * 1000;
  const expiresAt = isLive ? (Date.now() + durationMs) : 0;

  try {
    const docRef = await addDoc(collection(db, 'chats', targetChatId, 'messages'), {
      senderId: user.uid,
      senderName: user.displayName || 'Member',
      text: isLive ? `🛰️ Live Location (${coordsText})` : `📍 ${label || 'Location'} (${coordsText})`,
      locationData: {
        mode,
        lat: lat || '',
        lng: lng || '',
        query: qTxt || '',
        label: isLive ? 'Live Location' : (label || 'Current Location'),
        coordsText,
        liveActive: isLive,
        expiresAt,
        updatedAt: Date.now()
      },
      seen: false,
      hiddenFor: [],
      createdAt: serverTimestamp()
    });

    if (isLive && 'geolocation' in navigator) {
      if (activeLiveLocWatchId != null) navigator.geolocation.clearWatch(activeLiveLocWatchId);
      if (activeLiveLocEndTimer) clearTimeout(activeLiveLocEndTimer);
      activeLiveLocWatchId = navigator.geolocation.watchPosition(async pos => {
        const nLat = pos.coords.latitude.toFixed(5);
        const nLng = pos.coords.longitude.toFixed(5);
        try {
          await updateDoc(doc(db, 'chats', targetChatId, 'messages', docRef.id), {
            'locationData.lat': nLat,
            'locationData.lng': nLng,
            'locationData.coordsText': `${nLat}, ${nLng}`,
            'locationData.updatedAt': Date.now()
          });
        } catch (_) {}
      }, () => {}, { enableHighAccuracy: true, maximumAge: 5000 });

      activeLiveLocEndTimer = setTimeout(() => {
        stopLiveLocationShare(targetChatId, docRef.id);
      }, durationMs);
    }
    if (typeof window.qgToast === 'function') {
      window.qgToast(isLive ? `Live location shared for ${selectedLiveLocMinutes} min 🛰️` : 'Location sent 📍');
    }
  } catch (e) {
    alert(e.message);
  }
};

window.stopLiveLocationShare = async (chatId, msgId) => {
  if (activeLiveLocWatchId != null) {
    try { navigator.geolocation.clearWatch(activeLiveLocWatchId); } catch (_) {}
    activeLiveLocWatchId = null;
  }
  if (activeLiveLocEndTimer) {
    clearTimeout(activeLiveLocEndTimer);
    activeLiveLocEndTimer = null;
  }
  if (chatId && msgId) {
    try {
      await updateDoc(doc(db, 'chats', chatId, 'messages', msgId), {
        'locationData.liveActive': false
      });
    } catch (_) {}
  }
  if (typeof window.qgToast === 'function') window.qgToast('Live location stopped');
};

window.sendQuickSavedReply = async () => {
  $('chatExtrasDrawer')?.classList.add('hidden');
  if (!activeChatId || !user) return;
  await addDoc(collection(db, 'chats', activeChatId, 'messages'), {
    senderId: user.uid,
    senderName: user.displayName || 'Member',
    text: 'Hey! Join on Video Call? 📹',
    seen: false,
    hiddenFor: [],
    createdAt: serverTimestamp()
  });
};

window.openChatDetailsModal = () => {
  $('cdTitle').textContent = activeChatMeta.name || 'Chat Details';
  $('chatDetailsBody').innerHTML = `
    <div class="ig-sheet-top">
      <button class="ig-qcard" onclick="$('chatDetailsModal').classList.remove('show');startCall('audio')"><span class="ico">📞</span><span>Audio Call</span></button>
      <button class="ig-qcard" onclick="$('chatDetailsModal').classList.remove('show');startCall('video')"><span class="ico">📹</span><span>Video Call</span></button>
      <button class="ig-qcard" onclick="$('chatDetailsModal').classList.remove('show');openNewChatComposer()"><span class="ico">👥</span><span>New Group</span></button>
    </div>
    <div class="ig-mlist">
      <div class="ig-mitem" onclick="applyChatThemeColor('#1a1026')"><span>🎨</span><span>Theme: Midnight Purple</span></div>
      <div class="ig-mitem" onclick="applyChatThemeColor('#0e221b')"><span>🌿</span><span>Theme: Emerald Dark</span></div>
      <div class="ig-mitem" onclick="applyChatThemeColor('')"><span>🔄</span><span>Theme: Default</span></div>
      <div class="ig-mitem" onclick="setChatNickname()"><span>✏️</span><span>Set Nickname</span></div>
    </div>`;
  $('chatDetailsModal').classList.add('show');
};

window.applyChatThemeColor = async bg => {
  const box = $('messages');
  if (box) box.style.background = bg || '';
  activeChatMeta.theme = bg || '';
  if (activeChatId) await setChatPref(activeChatId, { theme: bg || '' });
  $('chatDetailsModal')?.classList.remove('show');
};

window.setChatNickname = async () => {
  const nick = prompt('Enter nickname for this chat (blank to reset):', activeChatMeta.nickname || activeChatMeta.name || '');
  if (nick === null) { $('chatDetailsModal')?.classList.remove('show'); return; }
  const clean = nick.trim().slice(0, 40);
  activeChatMeta.nickname = clean;
  if ($('chatTitle')) $('chatTitle').textContent = clean || activeChatMeta.name || 'Chat';
  if (activeChatId) await setChatPref(activeChatId, { nickname: clean });
  $('chatDetailsModal')?.classList.remove('show');
};

window.sendMessage = async () => {
  if (!activeChatId || !user) return;
  const input = $('messageText');
  const text = input.value.trim();
  if (!text) return;
  const replySnap = replyingToChatMsg ? { ...replyingToChatMsg } : null;
  input.value = '';
  cancelChatMessageReply();
  syncChatInputBarState();
  $('chatStickerTray')?.classList.add('hidden');
  $('chatExtrasDrawer')?.classList.add('hidden');
  try {
    const payload = {
      senderId: user.uid,
      senderName: user.displayName || 'Member',
      text,
      seen: false,
      hiddenFor: [],
      createdAt: serverTimestamp()
    };
    if (replySnap) payload.replyTo = replySnap;
    await addDoc(collection(db, 'chats', activeChatId, 'messages'), payload);
    setDoc(doc(db, 'chats', activeChatId), {
      participants: activeChatMeta.members || [user.uid],
      lastMessage: text.slice(0, 80),
      lastSenderId: user.uid,
      updatedAt: serverTimestamp()
    }, { merge: true }).catch(() => {});
  } catch (e) { alert(e.message); }
};

// =========================================================================
// HOLD-TO-RECORD VOICE MESSAGE & LIVE CAMERA CAPTURE IN CHAT
// =========================================================================
let chatVoiceRecorder = null;
let chatVoiceStream = null;
let chatVoiceChunks = [];
let chatVoiceRecTimer = null;
let chatVoiceStartMs = 0;
let chatVoiceCanceled = false;

let chatVoiceGlobalReleaseBound = false;
function bindGlobalVoiceRelease() {
  if (chatVoiceGlobalReleaseBound) return;
  chatVoiceGlobalReleaseBound = true;
  const onRelease = () => {
    if (chatVoiceRecorder && chatVoiceRecorder.state === 'recording') {
      finishHoldVoiceRecord();
    } else if (!chatVoiceCanceled && chatVoiceStartMs > 0 && Date.now() - chatVoiceStartMs < 5000) {
      chatVoiceCanceled = true;
    }
  };
  window.addEventListener('pointerup', onRelease);
  window.addEventListener('touchend', onRelease);
}

window.startHoldVoiceRecord = async (ev) => {
  if (ev) ev.preventDefault();
  if (!activeChatId || !user || chatVoiceRecorder) return;
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    alert('Voice recording is not supported on this browser.');
    return;
  }
  bindGlobalVoiceRelease();
  chatVoiceCanceled = false;
  chatVoiceStartMs = Date.now();
  try {
    chatVoiceStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (chatVoiceCanceled) {
      chatVoiceStream.getTracks().forEach(t => t.stop());
      chatVoiceStream = null;
      return;
    }
    chatVoiceChunks = [];
    chatVoiceRecorder = new MediaRecorder(chatVoiceStream);
    chatVoiceRecorder.ondataavailable = e => { if (e.data && e.data.size > 0) chatVoiceChunks.push(e.data); };
    chatVoiceRecorder.onstop = async () => {
      const streamRef = chatVoiceStream;
      chatVoiceStream = null;
      if (streamRef) streamRef.getTracks().forEach(t => t.stop());
      const durSec = Math.max(1, Math.round((Date.now() - chatVoiceStartMs) / 1000));
      const wasCanceled = chatVoiceCanceled || (Date.now() - chatVoiceStartMs < 400);
      const chunks = [...chatVoiceChunks];
      chatVoiceChunks = [];
      chatVoiceRecorder = null;
      chatVoiceStartMs = 0;
      clearInterval(chatVoiceRecTimer);
      $('chatVoiceRecBar')?.classList.add('hidden');
      $('chatMicBtn')?.classList.remove('recording');
      if (wasCanceled || !chunks.length) {
        if (!chatVoiceCanceled && typeof window.qgToast === 'function') {
          window.qgToast('Hold mic button to record voice 🎙️');
        }
        return;
      }
      const mime = chunks[0].type || 'audio/webm';
      const ext = mime.includes('mp4') ? 'm4a' : (mime.includes('ogg') ? 'ogg' : 'webm');
      const blob = new Blob(chunks, { type: mime });
      if (typeof window.qgToast === 'function') window.qgToast('Sending voice message...');
      let audioUrl = '';
      try {
        const audioFile = new File([blob], `chat-voice-${Date.now()}.${ext}`, { type: mime });
        audioUrl = await uploadToCloudflare(audioFile, audioFile.name);
      } catch (_) {}
      if (!audioUrl) {
        audioUrl = await new Promise((res) => {
          const r = new FileReader();
          r.onload = () => res(r.result);
          r.onerror = () => res('');
          r.readAsDataURL(blob);
        });
      }
      if (!audioUrl) return;
      try {
        await addDoc(collection(db, 'chats', activeChatId, 'messages'), {
          senderId: user.uid,
          senderName: user.displayName || 'Member',
          text: '',
          audioData: audioUrl,
          mediaType: 'audio',
          durationSec: durSec,
          seen: false,
          hiddenFor: [],
          createdAt: serverTimestamp()
        });
        if (typeof window.qgToast === 'function') window.qgToast('Voice message sent ✓');
      } catch (err) { alert(err.message); }
    };
    chatVoiceRecorder.start();
    $('chatMicBtn')?.classList.add('recording');
    $('chatVoiceRecBar')?.classList.remove('hidden');
    if ($('chatVoiceRecTime')) $('chatVoiceRecTime').textContent = 'Recording 0:00';
    chatVoiceRecTimer = setInterval(() => {
      const sec = Math.floor((Date.now() - chatVoiceStartMs) / 1000);
      const m = Math.floor(sec / 60);
      const s = String(sec % 60).padStart(2, '0');
      if ($('chatVoiceRecTime')) $('chatVoiceRecTime').textContent = `Recording ${m}:${s}`;
    }, 250);
  } catch (err) {
    chatVoiceCanceled = true;
    alert('Microphone access denied or unavailable.');
  }
};

window.finishHoldVoiceRecord = () => {
  if (chatVoiceRecorder && chatVoiceRecorder.state === 'recording') {
    try { chatVoiceRecorder.stop(); } catch (_) {}
  } else {
    chatVoiceCanceled = true;
  }
};

window.cancelVoiceRecord = () => {
  chatVoiceCanceled = true;
  clearInterval(chatVoiceRecTimer);
  if (chatVoiceRecorder && chatVoiceRecorder.state === 'recording') {
    try { chatVoiceRecorder.stop(); } catch (_) {}
  }
  if (chatVoiceStream) {
    chatVoiceStream.getTracks().forEach(t => t.stop());
    chatVoiceStream = null;
  }
  chatVoiceRecorder = null;
  $('chatVoiceRecBar')?.classList.add('hidden');
  $('chatInputPill')?.classList.remove('hidden');
  $('chatMicBtn')?.classList.remove('recording');
};

let chatLiveCamStream = null;
let chatLiveCamFacing = 'environment';
let capturedChatCamDataUrl = '';

window.openChatLiveCamera = async () => {
  if (!activeChatId || !user) return;
  if (!navigator.mediaDevices?.getUserMedia) {
    $('chatCameraFallbackInput')?.click();
    return;
  }
  try {
    if (chatLiveCamStream) {
      chatLiveCamStream.getTracks().forEach(t => t.stop());
    }
    chatLiveCamStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: chatLiveCamFacing }
    });
    const vid = $('chatLiveCamVideo');
    const prev = $('chatLiveCamPreview');
    if (vid) {
      vid.srcObject = chatLiveCamStream;
      vid.classList.remove('hidden');
      vid.style.transform = chatLiveCamFacing === 'user' ? 'scaleX(-1)' : 'none';
      vid.play().catch(() => {});
    }
    if (prev) prev.classList.add('hidden');
    capturedChatCamDataUrl = '';
    $('chatCamShutterBtn')?.classList.remove('hidden');
    $('chatCamRetakeBtn')?.classList.add('hidden');
    $('chatCamSendBtn')?.classList.add('hidden');
    $('chatLiveCameraModal')?.classList.add('show');
  } catch (_) {
    $('chatCameraFallbackInput')?.click();
  }
};

window.flipChatLiveCamera = async () => {
  chatLiveCamFacing = chatLiveCamFacing === 'environment' ? 'user' : 'environment';
  await openChatLiveCamera();
};

window.captureChatLivePhoto = () => {
  const vid = $('chatLiveCamVideo');
  const prev = $('chatLiveCamPreview');
  if (!vid || !vid.videoWidth) return;
  const c = document.createElement('canvas');
  c.width = vid.videoWidth;
  c.height = vid.videoHeight;
  const ctx = c.getContext('2d');
  if (chatLiveCamFacing === 'user') {
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(vid, 0, 0, c.width, c.height);
  capturedChatCamDataUrl = c.toDataURL('image/jpeg', 0.85);
  vid.classList.add('hidden');
  if (prev) {
    prev.src = capturedChatCamDataUrl;
    prev.classList.remove('hidden');
  }
  $('chatCamShutterBtn')?.classList.add('hidden');
  $('chatCamRetakeBtn')?.classList.remove('hidden');
  $('chatCamSendBtn')?.classList.remove('hidden');
};

window.retakeChatLivePhoto = () => {
  capturedChatCamDataUrl = '';
  $('chatLiveCamPreview')?.classList.add('hidden');
  $('chatLiveCamVideo')?.classList.remove('hidden');
  $('chatCamShutterBtn')?.classList.remove('hidden');
  $('chatCamRetakeBtn')?.classList.add('hidden');
  $('chatCamSendBtn')?.classList.add('hidden');
};

window.closeChatLiveCamera = () => {
  if (chatLiveCamStream) {
    chatLiveCamStream.getTracks().forEach(t => t.stop());
    chatLiveCamStream = null;
  }
  capturedChatCamDataUrl = '';
  $('chatLiveCameraModal')?.classList.remove('show');
};

window.sendCapturedChatPhoto = async () => {
  if (!capturedChatCamDataUrl || !activeChatId || !user) return;
  const dataUrl = capturedChatCamDataUrl;
  closeChatLiveCamera();
  if (typeof window.qgToast === 'function') window.qgToast('Sending photo...');
  try {
    const uploadedUrl = await uploadDataUrlToCloudflare(dataUrl, `chat-cam-${Date.now()}.jpg`);
    await addDoc(collection(db, 'chats', activeChatId, 'messages'), {
      senderId: user.uid,
      senderName: user.displayName || 'Member',
      text: '',
      imageData: uploadedUrl || dataUrl,
      mediaType: 'image',
      seen: false,
      hiddenFor: [],
      createdAt: serverTimestamp()
    });
  } catch (e) { alert(e.message); }
};

window.sendChatPhoto = async event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file || !activeChatId || !user) return;
  $('chatExtrasDrawer')?.classList.add('hidden');

  if (file.type.startsWith('video/')) {
    if (typeof window.qgToast === 'function') window.qgToast('Sending video... 🎬');
    try {
      const ext = (file.name && file.name.includes('.')) ? file.name.split('.').pop() : 'mp4';
      let videoUrl = '';
      try {
        videoUrl = await uploadToCloudflare(file, `chat-vid-${Date.now()}.${ext}`);
      } catch (_) {}
      if (!videoUrl) {
        if (file.size <= 700 * 1024) {
          videoUrl = await new Promise((res, rej) => {
            const r = new FileReader();
            r.onload = () => res(r.result);
            r.onerror = rej;
            r.readAsDataURL(file);
          });
        } else {
          alert('Video upload failed or file is too large offline. Please check internet connection.');
          return;
        }
      }
      await addDoc(collection(db, 'chats', activeChatId, 'messages'), {
        senderId: user.uid,
        senderName: user.displayName || 'Member',
        text: '',
        videoData: videoUrl,
        mediaType: 'video',
        seen: false,
        hiddenFor: [],
        createdAt: serverTimestamp()
      });
      if (typeof window.qgToast === 'function') window.qgToast('Video sent ✓');
    } catch (e) {
      alert(e.message);
    }
    return;
  }

  compressImage(file, 1200, 0.82, async dataUrl => {
    try {
      if (typeof window.qgToast === 'function') window.qgToast('Sending photo...');
      const uploadedUrl = await uploadDataUrlToCloudflare(dataUrl, `chat-img-${Date.now()}.jpg`);
      await addDoc(collection(db, 'chats', activeChatId, 'messages'), {
        senderId: user.uid,
        senderName: user.displayName || 'Member',
        text: '',
        imageData: uploadedUrl || dataUrl,
        mediaType: 'image',
        seen: false,
        hiddenFor: [],
        createdAt: serverTimestamp()
      });
    } catch (e) { alert(e.message); }
  });
};

// =========================================================================
// CHAT MEDIA VIEWER (PHOTO PINCH/DOUBLE-TAP ZOOM + PHOTO/VIDEO DOWNLOAD)
// =========================================================================
let activeChatMediaState = { kind: 'image', url: '', sender: '', scale: 1, tx: 0, ty: 0 };

function applyChatMediaTransform() {
  const img = $('cmvStage')?.querySelector('img');
  if (img) {
    img.style.transform = `translate(${activeChatMediaState.tx}px, ${activeChatMediaState.ty}px) scale(${activeChatMediaState.scale})`;
  }
  const lbl = $('cmvZoomLabel');
  if (lbl) lbl.textContent = `${Math.round(activeChatMediaState.scale * 100)}%`;
}

window.adjustChatMediaZoom = (delta) => {
  if (activeChatMediaState.kind !== 'image') return;
  const next = Math.min(4, Math.max(1, Number((activeChatMediaState.scale + delta).toFixed(2))));
  activeChatMediaState.scale = next;
  if (next === 1) {
    activeChatMediaState.tx = 0;
    activeChatMediaState.ty = 0;
  }
  applyChatMediaTransform();
};

window.resetChatMediaZoom = () => {
  activeChatMediaState.scale = 1;
  activeChatMediaState.tx = 0;
  activeChatMediaState.ty = 0;
  applyChatMediaTransform();
};

window.openChatMediaViewer = (msgId) => {
  const m = messagesCacheMap.get(msgId);
  if (!m) return;
  const isVideo = !!(m.videoData || m.mediaType === 'video');
  const url = isVideo ? (m.videoData || m.imageData) : m.imageData;
  if (!url) return;

  activeChatMediaState = {
    kind: isVideo ? 'video' : 'image',
    url,
    sender: m.senderName || 'Chat Media',
    scale: 1,
    tx: 0,
    ty: 0
  };

  if ($('cmvSenderName')) $('cmvSenderName').textContent = activeChatMediaState.sender;
  if ($('cmvHint')) $('cmvHint').textContent = isVideo ? 'Tap Download to save video' : 'Pinch, drag or double-tap to zoom';
  $('cmvZoomBar')?.classList.toggle('hidden', isVideo);

  const stage = $('cmvStage');
  if (!stage) return;

  if (isVideo) {
    stage.innerHTML = `<video src="${url}" controls autoplay playsinline></video>`;
  } else {
    stage.innerHTML = `<img src="${url}" alt="Chat Photo" draggable="false">`;
    const img = stage.querySelector('img');
    if (img) {
      let lastTap = 0;
      let startDist = 0;
      let startScale = 1;
      let dragStartX = 0, dragStartY = 0, baseTx = 0, baseTy = 0, dragging = false;

      stage.ontouchstart = (e) => {
        if (e.touches.length === 2) {
          dragging = false;
          startDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          startScale = activeChatMediaState.scale;
        } else if (e.touches.length === 1) {
          const now = Date.now();
          if (now - lastTap < 280) {
            if (activeChatMediaState.scale > 1.05) {
              resetChatMediaZoom();
            } else {
              activeChatMediaState.scale = 2.5;
              applyChatMediaTransform();
            }
            lastTap = 0;
            return;
          }
          lastTap = now;
          if (activeChatMediaState.scale > 1) {
            dragging = true;
            dragStartX = e.touches[0].clientX;
            dragStartY = e.touches[0].clientY;
            baseTx = activeChatMediaState.tx;
            baseTy = activeChatMediaState.ty;
          }
        }
      };
      stage.ontouchmove = (e) => {
        if (e.touches.length === 2 && startDist > 0) {
          e.preventDefault();
          const dist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          activeChatMediaState.scale = Math.min(4, Math.max(1, startScale * (dist / startDist)));
          if (activeChatMediaState.scale === 1) {
            activeChatMediaState.tx = 0;
            activeChatMediaState.ty = 0;
          }
          applyChatMediaTransform();
        } else if (e.touches.length === 1 && dragging && activeChatMediaState.scale > 1) {
          e.preventDefault();
          activeChatMediaState.tx = baseTx + (e.touches[0].clientX - dragStartX);
          activeChatMediaState.ty = baseTy + (e.touches[0].clientY - dragStartY);
          applyChatMediaTransform();
        }
      };
      stage.ontouchend = () => { dragging = false; startDist = 0; };

      // Desktop double-click + wheel + drag support
      img.ondblclick = () => {
        if (activeChatMediaState.scale > 1.05) resetChatMediaZoom();
        else { activeChatMediaState.scale = 2.5; applyChatMediaTransform(); }
      };
      stage.onwheel = (e) => {
        e.preventDefault();
        adjustChatMediaZoom(e.deltaY < 0 ? 0.25 : -0.25);
      };
    }
  }
  applyChatMediaTransform();
  $('chatMediaViewerModal')?.classList.add('show');
};

window.closeChatMediaViewer = () => {
  const modal = $('chatMediaViewerModal');
  if (modal) modal.classList.remove('show');
  const stage = $('cmvStage');
  if (stage) {
    stage.querySelectorAll('video').forEach(v => { try { v.pause(); } catch (_) {} });
    stage.ontouchstart = null;
    stage.ontouchmove = null;
    stage.ontouchend = null;
    stage.onwheel = null;
    stage.innerHTML = '';
  }
};

window.downloadActiveChatMedia = async () => {
  const { url, kind } = activeChatMediaState;
  if (!url) return;
  const btn = $('cmvDownloadBtn');
  const orig = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }
  const ext = kind === 'video' ? 'mp4' : 'jpg';
  const filename = `Quickgram_${kind}_${Date.now()}.${ext}`;
  try {
    let hrefUrl = url;
    let revokeLater = false;
    if (!url.startsWith('data:')) {
      const resp = await fetch(url);
      const blob = await resp.blob();
      hrefUrl = URL.createObjectURL(blob);
      revokeLater = true;
    }
    const a = document.createElement('a');
    a.href = hrefUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      if (revokeLater) URL.revokeObjectURL(hrefUrl);
    }, 1000);
    if (typeof window.qgToast === 'function') window.qgToast(`Downloaded ${kind} to device ✓`);
  } catch (_) {
    try {
      window.open(url, '_blank');
      if (typeof window.qgToast === 'function') window.qgToast('Opened media for download');
    } catch (err) {
      alert('Download failed: ' + err.message);
    }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = orig || '⬇ Download'; }
  }
};

// =========================================================================
// 1-ON-1 & GROUP AUDIO / VIDEO CALLING ENGINE (WebRTC + Firestore Signaling)
// =========================================================================
let callFacingMode = 'user';
let peerConnections = new Map();
let remoteStreams = new Map();
let iceCandidateSubs = [];
let sentCandidateKeys = new Set();
let appliedAnswerKeys = new Set();
let appliedOfferKeys = new Set();
let callMediaNotice = '';
let callLocalMainView = false;
let callRingAudioCtx = null;
let callRingInterval = null;
let callNoAnswerTimer = null;
let latestActiveCallData = null;
let lastRenderedCallGridSig = '';

function startCallRingbackTone(isIncoming = false) {
  stopCallRingbackTone();
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    callRingAudioCtx = new AudioCtx();
    if (callRingAudioCtx.state === 'suspended') {
      callRingAudioCtx.resume().catch(() => {});
    }
    const playPulse = (freq1, freq2, durSec, delaySec = 0) => {
      if (!callRingAudioCtx) return;
      const now = callRingAudioCtx.currentTime + delaySec;
      const osc1 = callRingAudioCtx.createOscillator();
      const osc2 = callRingAudioCtx.createOscillator();
      const gain = callRingAudioCtx.createGain();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq1, now);
      osc2.frequency.setValueAtTime(freq2, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durSec);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(callRingAudioCtx.destination);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + durSec + 0.02);
      osc2.stop(now + durSec + 0.02);
    };
    const playBurst = () => {
      try {
        if (isIncoming) {
          playPulse(523.25, 659.25, 0.38, 0);
          playPulse(523.25, 659.25, 0.38, 0.48);
        } else {
          playPulse(440, 480, 1.1, 0);
        }
      } catch (_) {}
    };
    playBurst();
    callRingInterval = setInterval(playBurst, isIncoming ? 2100 : 2500);
  } catch (_) {}
}

function stopCallRingbackTone() {
  if (callRingInterval) {
    clearInterval(callRingInterval);
    callRingInterval = null;
  }
  if (callRingAudioCtx) {
    callRingAudioCtx.close().catch(() => {});
    callRingAudioCtx = null;
  }
}

function startCallNoAnswerTimeout(callId, timeoutMs = 35000) {
  clearCallNoAnswerTimeout();
  callNoAnswerTimer = setTimeout(async () => {
    stopCallRingbackTone();
    if (activeCallDocId === callId) {
      if ($('callStatusText')) $('callStatusText').textContent = 'No answer';
      await endActiveCall();
    }
  }, timeoutMs);
}

function clearCallNoAnswerTimeout() {
  if (callNoAnswerTimer) {
    clearTimeout(callNoAnswerTimer);
    callNoAnswerTimer = null;
  }
}

window.toggleCallPiPSwap = () => {
  callLocalMainView = !callLocalMainView;
  lastRenderedCallGridSig = '';
  if (latestActiveCallData) {
    renderCallParticipantsGrid(latestActiveCallData);
  }
};

window.minimizeActiveCall = () => {
  $('callOverlay')?.classList.remove('show');
  const mini = $('qgMiniCall');
  const txt = $('qgMiniCallText');
  if (txt) {
    const label = latestActiveCallData?.isGroup ? (latestActiveCallData.chatName || 'Group Call') : ($('callTitleName')?.textContent || 'In Call');
    txt.textContent = `${latestActiveCallData?.callType === 'video' ? '📹' : '📞'} ${label}`;
  }
  if (mini) mini.classList.add('show');
};

const RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' }
  ]
};

let incomingRingActiveId = null;

let activeCallNotification = null;

function closeIncomingCallNotification() {
  if (activeCallNotification) {
    try { activeCallNotification.close(); } catch (_) {}
    activeCallNotification = null;
  }
  try { if (navigator.vibrate) navigator.vibrate(0); } catch (_) {}
}

function triggerIncomingCallNotification(ringing) {
  try {
    if (navigator.vibrate) navigator.vibrate([350, 200, 350, 200, 350]);
  } catch (_) {}
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      closeIncomingCallNotification();
      const title = `${ringing.callType === 'video' ? '📹 Incoming Video Call' : '📞 Incoming Audio Call'}${ringing.isGroup ? ' (Group)' : ''}`;
      const body = ringing.isGroup ? `${ringing.chatName} • ${ringing.callerName}` : `${ringing.callerName || 'Friend'} is calling you on Quickgram`;
      activeCallNotification = new Notification(title, {
        body,
        tag: 'qg-call-' + ringing.id,
        requireInteraction: true
      });
      activeCallNotification.onclick = () => {
        try { window.focus(); } catch (_) {}
        closeIncomingCallNotification();
      };
    }
  } catch (_) {}
}

function startIncomingCallListener() {
  if (!user) return;
  if (window._callListenerUnsub) window._callListenerUnsub();
  const q = query(collection(db, 'calls'), where('participants', 'array-contains', user.uid), limit(25));
  window._callListenerUnsub = onSnapshot(q, snap => {
    const now = Date.now();
    const ringing = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter(c => {
        if (!c || (c.status !== 'ringing' && !(c.isGroup && c.status === 'active'))) return false;
        if (c.callerId === user.uid) return false;
        if (activeCallDocId === c.id) return false;
        if (Array.isArray(c.joinedUids) && c.joinedUids.includes(user.uid)) return false;
        if (Array.isArray(c.declinedUids) && c.declinedUids.includes(user.uid)) return false;
        if ((now - (c.startedAtMs || now)) >= 120000) return false;
        return Array.isArray(c.participants) ? c.participants.includes(user.uid) : true;
      })
      .sort((a, b) => (b.startedAtMs || 0) - (a.startedAtMs || 0))[0];

    const banner = $('incomingCallBanner');
    if (ringing && banner) {
      const isNewRing = incomingRingActiveId !== ringing.id;
      incomingRingActiveId = ringing.id;
      window._pendingIncomingCall = ringing;
      $('incCallType').textContent = `${ringing.callType === 'video' ? '📹 INCOMING VIDEO CALL' : '📞 INCOMING AUDIO CALL'}${ringing.isGroup ? ' (GROUP)' : ''}`;
      const callerDisplay = ringing.isGroup ? `${ringing.chatName} • ${ringing.callerName}` : (ringing.callerName || 'Friend');
      $('incCallerName').textContent = callerDisplay;
      if ($('incCallerAvatar')) {
        $('incCallerAvatar').textContent = (ringing.callerName || ringing.chatName || 'Q')[0].toUpperCase();
      }
      banner.classList.add('show');
      if (isNewRing) {
        startCallRingbackTone(true);
        triggerIncomingCallNotification(ringing);
      }
    } else {
      if (incomingRingActiveId) {
        incomingRingActiveId = null;
        stopCallRingbackTone();
        closeIncomingCallNotification();
      }
      if (banner) banner.classList.remove('show');
      window._pendingIncomingCall = null;
    }
  }, err => {
    console.warn('Incoming call listener error:', err);
  });
}

window.requestAllAppPermissions = async (forcePrompt = false) => {
  if (window._permsRequestedOnce && !forcePrompt) return;
  window._permsRequestedOnce = true;

  // 1. Notifications Permission (Android 13+ POST_NOTIFICATIONS & Web Notification)
  try {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  } catch (_) {}

  // 2. Native Android Bridge (if MainActivity exposes QuickgramPermissions)
  try {
    if (window.QuickgramPermissions && typeof window.QuickgramPermissions.requestAll === 'function') {
      window.QuickgramPermissions.requestAll();
    }
  } catch (_) {}

  // 3. Location Permission prompt
  try {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(() => {}, () => {}, { timeout: 5000 });
    }
  } catch (_) {}

  // 4. Camera & Microphone initial check (on explicit prompt or first call)
  if (forcePrompt && navigator.mediaDevices?.getUserMedia) {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      s.getTracks().forEach(t => t.stop());
    } catch (_) {}
  }
};

async function setupLocalMediaForCall(isVideo) {
  callMediaNotice = '';
  try {
    if (window.QuickgramPermissions && typeof window.QuickgramPermissions.requestAll === 'function') {
      window.QuickgramPermissions.requestAll();
    }
    if (localCallStream) {
      localCallStream.getTracks().forEach(t => t.stop());
      localCallStream = null;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      callMediaNotice = 'Media devices unavailable in this browser context';
      return null;
    }
    const constraints = {
      audio: true,
      video: isVideo ? { facingMode: callFacingMode } : false
    };
    localCallStream = await navigator.mediaDevices.getUserMedia(constraints);
    localCallStream.getAudioTracks().forEach(t => { t.enabled = callMicEnabled; });
    if (isVideo) {
      localCallStream.getVideoTracks().forEach(t => { t.enabled = callCamEnabled; });
    }
    return localCallStream;
  } catch (err) {
    if (isVideo) {
      try {
        localCallStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        callCamEnabled = false;
        $('btnCallCam')?.classList.add('off');
        callMediaNotice = 'Camera unavailable • Audio connected';
        return localCallStream;
      } catch (_) {}
    }
    callMediaNotice = (err && err.name === 'NotAllowedError')
      ? 'Mic/Camera permission denied • Allow in browser/app settings'
      : 'Mic/Camera not accessible on this device';
    localCallStream = null;
    return null;
  }
}

async function createPeerConnectionFor(callId, remoteUid, isVideo) {
  if (peerConnections.has(remoteUid)) return peerConnections.get(remoteUid);
  const pc = new RTCPeerConnection(RTC_CONFIG);
  peerConnections.set(remoteUid, pc);

  if (localCallStream) {
    localCallStream.getTracks().forEach(track => {
      pc.addTrack(track, localCallStream);
    });
  }

  pc.ontrack = event => {
    const stream = event.streams?.[0] || new MediaStream([event.track]);
    remoteStreams.set(remoteUid, stream);
    attachRemoteStreamToDom(remoteUid, stream, isVideo);
  };

  pc.onicecandidate = async event => {
    if (!event.candidate || !user) return;
    const candObj = event.candidate.toJSON ? event.candidate.toJSON() : {
      candidate: event.candidate.candidate,
      sdpMid: event.candidate.sdpMid,
      sdpMLineIndex: event.candidate.sdpMLineIndex
    };
    const key = `${callId}_${remoteUid}_${candObj.candidate}`;
    if (sentCandidateKeys.has(key)) return;
    sentCandidateKeys.add(key);
    try {
      await addDoc(collection(db, 'calls', callId, 'candidates'), {
        fromUid: user.uid,
        toUid: remoteUid,
        candidate: candObj,
        createdAt: serverTimestamp()
      });
    } catch (_) {}
  };

  const candSub = onSnapshot(collection(db, 'calls', callId, 'candidates'), snap => {
    snap.docChanges().forEach(async change => {
      if (change.type !== 'added') return;
      const cd = change.doc.data();
      if (cd.fromUid === remoteUid && cd.toUid === user.uid && cd.candidate) {
        try {
          if (pc.remoteDescription) {
            await pc.addIceCandidate(new RTCIceCandidate(cd.candidate));
          } else {
            pc._pendingCandidates = pc._pendingCandidates || [];
            pc._pendingCandidates.push(cd.candidate);
          }
        } catch (_) {}
      }
    });
  });
  iceCandidateSubs.push(candSub);

  return pc;
}

async function flushPendingCandidates(pc) {
  if (!pc || !pc.remoteDescription || !pc._pendingCandidates?.length) return;
  const list = [...pc._pendingCandidates];
  pc._pendingCandidates = [];
  for (const c of list) {
    try { await pc.addIceCandidate(new RTCIceCandidate(c)); } catch (_) {}
  }
}

function attachRemoteStreamToDom(remoteUid, stream, isVideo) {
  const tile = $('call-tile-' + remoteUid);
  if (!tile) return;
  const speakerMuted = $('btnCallSpeaker')?.classList.contains('off') || false;
  let mediaEl = tile.querySelector('video, audio');
  if (isVideo) {
    if (!mediaEl || mediaEl.tagName !== 'VIDEO') {
      if (mediaEl) mediaEl.remove();
      mediaEl = document.createElement('video');
      mediaEl.autoplay = true;
      mediaEl.playsInline = true;
      mediaEl.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1';
      tile.insertBefore(mediaEl, tile.firstChild);
    }
    if (mediaEl.srcObject !== stream) mediaEl.srcObject = stream;
    mediaEl.muted = speakerMuted;
    mediaEl.play().catch(() => {});
  } else {
    if (!mediaEl || mediaEl.tagName !== 'AUDIO') {
      if (mediaEl) mediaEl.remove();
      mediaEl = document.createElement('audio');
      mediaEl.autoplay = true;
      mediaEl.playsInline = true;
      tile.appendChild(mediaEl);
    }
    if (mediaEl.srcObject !== stream) mediaEl.srcObject = stream;
    mediaEl.muted = speakerMuted;
    mediaEl.play().catch(() => {});
  }
}

function renderCallParticipantsGrid(callData) {
  latestActiveCallData = callData;
  const grid = $('callParticipantsGrid');
  if (!grid) return;
  const isVideo = callData.callType === 'video';
  const joinedSet = new Set(callData.joinedUids || [callData.callerId]);
  const allP = callData.participants || [user.uid];
  const isGroupCall = !!callData.isGroup || allP.length > 2;

  // Hide camera & flip buttons cleanly in Audio-only calls
  if ($('btnCallCam')) $('btnCallCam').style.display = isVideo ? 'grid' : 'none';
  if ($('btnCallFlip')) $('btnCallFlip').style.display = isVideo ? 'grid' : 'none';

  // For 1-on-1 Audio Calls, show only the remote participant centered (clean voice call UI)
  const visibleP = (!isVideo && !isGroupCall)
    ? allP.filter(uid => uid !== user.uid)
    : allP;
  const finalP = visibleP.length ? visibleP : [user.uid];

  const sig = `${isVideo}|${isGroupCall}|${callLocalMainView}|${callCamEnabled}|${callFacingMode}|${finalP.join(',')}`;
  grid.classList.toggle('group-mode', isGroupCall);

  if (lastRenderedCallGridSig === sig && grid.children.length === finalP.length) {
    // Update status labels in-place without destroying <video>/<audio> elements
    finalP.forEach(uid => {
      const tile = $('call-tile-' + uid);
      if (!tile) return;
      const isSelf = uid === user.uid;
      const isJoined = joinedSet.has(uid);
      const label = isSelf ? 'You' : (callData.participantNames?.[uid] || (callData.isGroup ? 'Group Member' : callData.chatName || 'Friend'));
      const statusSub = isSelf
        ? (callMediaNotice || (isVideo && callCamEnabled ? 'Camera On' : 'Mic On'))
        : (isJoined ? 'Connected' : 'Ringing...');
      const lblEl = tile.querySelector('.call-tile-label');
      if (lblEl) lblEl.textContent = `${label} • ${statusSub}`;
    });
    return;
  }

  lastRenderedCallGridSig = sig;
  grid.innerHTML = finalP.map(uid => {
    const isSelf = uid === user.uid;
    const isJoined = joinedSet.has(uid);
    const label = isSelf ? 'You' : (callData.participantNames?.[uid] || (callData.isGroup ? 'Group Member' : callData.chatName || 'Friend'));
    const statusSub = isSelf
      ? (callMediaNotice || (isVideo && callCamEnabled ? 'Camera On' : 'Mic On'))
      : (isJoined ? 'Connected' : 'Ringing...');

    let slotCls = '';
    let tapAttr = '';
    if (!isGroupCall) {
      if (!isVideo) {
        slotCls = 'main-slot';
      } else {
        const isPip = callLocalMainView ? !isSelf : isSelf;
        slotCls = isPip ? 'pip-slot' : 'main-slot';
        if (isPip) {
          tapAttr = ' onclick="toggleCallPiPSwap()" title="Tap to swap view"';
        }
      }
    }
    const mirrorCls = (isSelf && callFacingMode === 'user') ? ' mirror-video' : '';

    return `<div class="call-tile ${slotCls}${mirrorCls}" id="call-tile-${uid}"${tapAttr}>
      ${isSelf && isVideo && callCamEnabled ? `<video id="selfCallVideo" autoplay muted playsinline></video>` : `<div class="call-tile-avatar">${esc(label[0]?.toUpperCase() || 'U')}</div>`}
      <div class="call-tile-label">${esc(label)} • ${esc(statusSub)}</div>
    </div>`;
  }).join('');

  if (isVideo && callCamEnabled && localCallStream) {
    const vEl = $('selfCallVideo');
    if (vEl) {
      vEl.srcObject = localCallStream;
      vEl.play().catch(() => {});
    }
  }

  remoteStreams.forEach((stream, rUid) => {
    attachRemoteStreamToDom(rUid, stream, isVideo);
  });
}

window.startCall = async (callType = 'video') => {
  if (!activeChatId || !user) return;
  const isVideo = callType === 'video';
  callMicEnabled = true;
  callCamEnabled = isVideo;
  $('btnCallMic')?.classList.remove('off');
  $('btnCallCam')?.classList.toggle('off', !isVideo);
  $('btnCallSpeaker')?.classList.remove('off');

  const meSnap = await getDoc(doc(db, 'users', user.uid));
  const myName = meSnap.data()?.displayName || user.displayName || 'Member';
  const participants = activeChatMeta.isGroup
    ? Array.from(new Set([user.uid, ...(activeChatMeta.members || [])]))
    : [user.uid, activeChatMeta.otherUid].filter(Boolean);

  const participantNames = { [user.uid]: myName };
  if (!activeChatMeta.isGroup && activeChatMeta.otherUid) {
    participantNames[activeChatMeta.otherUid] = activeChatMeta.name;
  } else {
    mutualFriendsCache.forEach(f => { participantNames[f.uid] = f.name; });
    await Promise.all(participants.map(async pid => {
      if (pid === user.uid || participantNames[pid]) return;
      try {
        const ps = await getDoc(doc(db, 'users', pid));
        if (ps.exists()) participantNames[pid] = ps.data().displayName || ps.data().username || 'Member';
      } catch (_) {}
    }));
  }

  await setupLocalMediaForCall(isVideo);

  const callPayload = {
    chatId: activeChatId,
    chatName: activeChatMeta.name || 'Chat',
    isGroup: !!activeChatMeta.isGroup,
    callType,
    callerId: user.uid,
    callerName: myName,
    participants,
    participantNames,
    joinedUids: [user.uid],
    declinedUids: [],
    offers: {},
    answers: {},
    pairOffers: {},
    pairAnswers: {},
    status: 'ringing',
    startedAtMs: Date.now(),
    createdAt: serverTimestamp()
  };

  const cRef = await addDoc(collection(db, 'calls'), callPayload);
  activeCallDocId = cRef.id;

  const offers = {};
  for (const rUid of participants) {
    if (rUid === user.uid) continue;
    const pc = await createPeerConnectionFor(cRef.id, rUid, isVideo);
    const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: isVideo });
    await pc.setLocalDescription(offer);
    offers[rUid] = { type: offer.type, sdp: offer.sdp };
  }
  if (Object.keys(offers).length > 0) {
    await updateDoc(doc(db, 'calls', cRef.id), { offers });
  }

  try {
    await addDoc(collection(db, 'chats', activeChatId, 'messages'), {
      senderId: user.uid,
      senderName: myName,
      text: `${isVideo ? '📹 Started a video call' : '📞 Started an audio call'}${activeChatMeta.isGroup ? ' with the group' : ''}`,
      seen: false,
      hiddenFor: [],
      createdAt: serverTimestamp()
    });
  } catch (_) {}

  openCallOverlay(cRef.id, { ...callPayload, offers });
};

function openCallOverlay(callId, initialData) {
  callLocalMainView = false;
  lastRenderedCallGridSig = '';
  $('qgMiniCall')?.classList.remove('show');
  $('callModeBadge').textContent = `${initialData.callType === 'video' ? '📹 VIDEO CALL' : '📞 AUDIO CALL'}${initialData.isGroup ? ' • GROUP' : ''}`;
  $('callTitleName').textContent = initialData.isGroup ? initialData.chatName : (initialData.callerId === user.uid ? initialData.chatName : initialData.callerName);
  $('callStatusText').textContent = callMediaNotice || (initialData.isGroup ? `Ringing ${initialData.participants.length} group members...` : 'Ringing...');
  $('callOverlay').classList.add('show');
  renderCallParticipantsGrid(initialData);

  if (initialData.callerId === user.uid && initialData.status === 'ringing') {
    startCallRingbackTone(false);
    startCallNoAnswerTimeout(callId, 35000);
  }

  if (callTimerInterval) clearInterval(callTimerInterval);
  callSeconds = 0;

  if (activeCallUnsub) activeCallUnsub();
  activeCallUnsub = onSnapshot(doc(db, 'calls', callId), async snap => {
    if (!snap.exists()) { cleanupCallUI(); return; }
    const data = snap.data();
    if (data.status === 'ended') {
      stopCallRingbackTone();
      clearCallNoAnswerTimeout();
      $('callStatusText').textContent = 'Call ended';
      setTimeout(() => cleanupCallUI(), 700);
      return;
    }
    renderCallParticipantsGrid(data);
    const isVid = data.callType === 'video';

    // 1. Caller receives legacy answers[peerUid]
    if (data.callerId === user.uid && data.answers) {
      for (const [peerUid, ans] of Object.entries(data.answers)) {
        const pc = peerConnections.get(peerUid);
        const ansKey = `legacy_${callId}_${peerUid}_${ans.sdp?.slice(0, 40)}`;
        if (pc && ans && !pc.currentRemoteDescription && !appliedAnswerKeys.has(ansKey)) {
          appliedAnswerKeys.add(ansKey);
          try {
            await pc.setRemoteDescription(new RTCSessionDescription(ans));
            await flushPendingCandidates(pc);
          } catch (_) {}
        }
      }
    }

    // 2. Group mesh: respond to incoming pairOffers["fromUid__myUid"]
    if (data.pairOffers) {
      for (const [pairKey, offer] of Object.entries(data.pairOffers)) {
        const parts = pairKey.split('__');
        if (parts.length !== 2 || parts[1] !== user.uid) continue;
        const fromUid = parts[0];
        if (!offer?.sdp || appliedOfferKeys.has(pairKey)) continue;
        appliedOfferKeys.add(pairKey);
        try {
          const pc = await createPeerConnectionFor(callId, fromUid, isVid);
          if (!pc.currentRemoteDescription) {
            await pc.setRemoteDescription(new RTCSessionDescription(offer));
            await flushPendingCandidates(pc);
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            await updateDoc(doc(db, 'calls', callId), {
              [`pairAnswers.${pairKey}`]: { type: answer.type, sdp: answer.sdp }
            });
          }
        } catch (_) {}
      }
    }

    // 3. Group mesh: apply incoming pairAnswers["myUid__peerUid"]
    if (data.pairAnswers) {
      for (const [pairKey, ans] of Object.entries(data.pairAnswers)) {
        const parts = pairKey.split('__');
        if (parts.length !== 2 || parts[0] !== user.uid) continue;
        const peerUid = parts[1];
        const pc = peerConnections.get(peerUid);
        const ansKey = `pair_${callId}_${pairKey}_${ans.sdp?.slice(0, 40)}`;
        if (pc && ans?.sdp && !pc.currentRemoteDescription && !appliedAnswerKeys.has(ansKey)) {
          appliedAnswerKeys.add(ansKey);
          try {
            await pc.setRemoteDescription(new RTCSessionDescription(ans));
            await flushPendingCandidates(pc);
          } catch (_) {}
        }
      }
    }

    const joinedCount = (data.joinedUids || []).length;
    if (joinedCount >= 2) {
      stopCallRingbackTone();
      clearCallNoAnswerTimeout();
      if (!callTimerInterval) {
        callTimerInterval = setInterval(() => {
          callSeconds++;
          const m = String(Math.floor(callSeconds / 60)).padStart(2, '0');
          const s = String(callSeconds % 60).padStart(2, '0');
          $('callStatusText').textContent = data.isGroup ? `${joinedCount} in call • ${m}:${s}` : `Connected • ${m}:${s}`;
        }, 1000);
      }
    }
  });
}

window.acceptIncomingCall = async () => {
  stopCallRingbackTone();
  closeIncomingCallNotification();
  clearCallNoAnswerTimeout();
  const c = window._pendingIncomingCall;
  incomingRingActiveId = null;
  window._pendingIncomingCall = null;
  $('incomingCallBanner')?.classList.remove('show');
  if (!c || !c.id) return;

  activeCallDocId = c.id;
  callMicEnabled = true;
  callCamEnabled = c.callType === 'video';
  $('btnCallMic')?.classList.remove('off');
  $('btnCallCam')?.classList.toggle('off', !callCamEnabled);
  $('btnCallSpeaker')?.classList.remove('off');

  // Set up local media first so PeerConnections attach tracks cleanly
  try {
    await setupLocalMediaForCall(callCamEnabled);
  } catch (_) {}

  openCallOverlay(c.id, { ...c, status: 'active' });
  if ($('callStatusText')) $('callStatusText').textContent = 'Connecting...';

  const isVid = c.callType === 'video';
  try {
    const pc = await createPeerConnectionFor(c.id, c.callerId, isVid);
    const myOffer = c.offers?.[user.uid];
    if (myOffer && myOffer.sdp) {
      await pc.setRemoteDescription(new RTCSessionDescription(myOffer));
      await flushPendingCandidates(pc);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await updateDoc(doc(db, 'calls', c.id), {
        [`answers.${user.uid}`]: { type: answer.type, sdp: answer.sdp }
      });
    }
  } catch (err) {
    console.warn('WebRTC answer warning:', err);
  }

  // Group mesh: send offers to any already-joined non-caller members
  try {
    const freshSnap = await getDoc(doc(db, 'calls', c.id));
    const fresh = freshSnap.exists() ? freshSnap.data() : c;
    const otherJoined = (fresh.joinedUids || []).filter(uid => uid !== user.uid && uid !== c.callerId);
    const pairOffersUpdate = {};
    for (const peerUid of otherJoined) {
      const existingFromPeer = fresh.pairOffers?.[`${peerUid}__${user.uid}`];
      if (existingFromPeer) continue;
      const pcPeer = await createPeerConnectionFor(c.id, peerUid, isVid);
      const offer = await pcPeer.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: isVid });
      await pcPeer.setLocalDescription(offer);
      pairOffersUpdate[`pairOffers.${user.uid}__${peerUid}`] = { type: offer.type, sdp: offer.sdp };
    }
    await updateDoc(doc(db, 'calls', c.id), {
      status: 'active',
      joinedUids: arrayUnion(user.uid),
      ...pairOffersUpdate
    });
  } catch (_) {}
};

window.declineIncomingCall = async () => {
  stopCallRingbackTone();
  closeIncomingCallNotification();
  clearCallNoAnswerTimeout();
  const c = window._pendingIncomingCall;
  incomingRingActiveId = null;
  $('incomingCallBanner')?.classList.remove('show');
  if (!c) return;
  if (!c.isGroup) {
    try { await updateDoc(doc(db, 'calls', c.id), { status: 'ended' }); } catch (_) {}
  } else {
    try { await updateDoc(doc(db, 'calls', c.id), { declinedUids: arrayUnion(user.uid) }); } catch (_) {}
  }
  window._pendingIncomingCall = null;
};

window.toggleCallMic = () => {
  callMicEnabled = !callMicEnabled;
  $('btnCallMic')?.classList.toggle('off', !callMicEnabled);
  if (localCallStream) localCallStream.getAudioTracks().forEach(t => { t.enabled = callMicEnabled; });
};

window.toggleCallCam = () => {
  callCamEnabled = !callCamEnabled;
  $('btnCallCam')?.classList.toggle('off', !callCamEnabled);
  if (localCallStream) localCallStream.getVideoTracks().forEach(t => { t.enabled = callCamEnabled; });
  lastRenderedCallGridSig = '';
  if (latestActiveCallData) renderCallParticipantsGrid(latestActiveCallData);
};

window.flipCallCamera = async () => {
  const targetMode = (callFacingMode === 'user') ? 'environment' : 'user';
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
  try {
    if (localCallStream) {
      localCallStream.getVideoTracks().forEach(t => {
        try { t.stop(); } catch (_) {}
      });
    }

    let newStream = null;
    try {
      newStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { exact: targetMode } }
      });
    } catch (_) {
      try {
        newStream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: targetMode } }
        });
      } catch (__) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter(d => d.kind === 'videoinput');
        const currentLabel = localCallStream?.getVideoTracks()?.[0]?.label || '';
        const altDevice = videoInputs.find(d => d.label && d.label !== currentLabel) || videoInputs[videoInputs.length - 1];
        if (altDevice && altDevice.deviceId) {
          newStream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: { deviceId: { exact: altDevice.deviceId } }
          });
        }
      }
    }

    if (!newStream) return;
    const newVideoTrack = newStream.getVideoTracks()[0];
    if (!newVideoTrack) return;

    callFacingMode = targetMode;
    callCamEnabled = true;
    $('btnCallCam')?.classList.remove('off');
    newVideoTrack.enabled = true;

    if (!localCallStream) {
      localCallStream = new MediaStream([newVideoTrack]);
    } else {
      localCallStream.getVideoTracks().forEach(t => {
        try { localCallStream.removeTrack(t); } catch (_) {}
      });
      localCallStream.addTrack(newVideoTrack);
    }

    peerConnections.forEach(pc => {
      const sender = pc.getSenders().find(s => !s.track || s.track.kind === 'video');
      if (sender) {
        sender.replaceTrack(newVideoTrack).catch(() => {});
      } else {
        try { pc.addTrack(newVideoTrack, localCallStream); } catch (_) {}
      }
    });

    if (latestActiveCallData) {
      renderCallParticipantsGrid(latestActiveCallData);
    } else {
      const vEl = $('selfCallVideo');
      if (vEl) {
        vEl.srcObject = localCallStream;
        vEl.play().catch(() => {});
      }
    }
  } catch (err) {
    console.warn('Camera flip failed:', err);
  }
};

window.toggleCallSpeaker = () => {
  $('btnCallSpeaker')?.classList.toggle('off');
  document.querySelectorAll('#callParticipantsGrid audio, #callParticipantsGrid video').forEach(el => {
    if (el.id !== 'selfCallVideo') {
      el.muted = $('btnCallSpeaker')?.classList.contains('off') || false;
    }
  });
};

function cleanupCallUI() {
  stopCallRingbackTone();
  closeIncomingCallNotification();
  clearCallNoAnswerTimeout();
  callLocalMainView = false;
  latestActiveCallData = null;
  lastRenderedCallGridSig = '';
  if (activeCallUnsub) { activeCallUnsub(); activeCallUnsub = null; }
  iceCandidateSubs.forEach(u => { try { u(); } catch (_) {} });
  iceCandidateSubs = [];
  peerConnections.forEach(pc => { try { pc.close(); } catch (_) {} });
  peerConnections.clear();
  remoteStreams.clear();
  sentCandidateKeys.clear();
  appliedAnswerKeys.clear();
  appliedOfferKeys.clear();
  callMediaNotice = '';
  if (callTimerInterval) { clearInterval(callTimerInterval); callTimerInterval = null; }
  if (localCallStream) { localCallStream.getTracks().forEach(t => t.stop()); localCallStream = null; }
  activeCallDocId = null;
  $('qgMiniCall')?.classList.remove('show');
  $('callOverlay')?.classList.remove('show');
}

window.endActiveCall = async () => {
  const cid = activeCallDocId;
  const wasGroup = !!latestActiveCallData?.isGroup;
  const joinedOthers = (latestActiveCallData?.joinedUids || []).filter(uid => uid !== user?.uid);
  cleanupCallUI();
  if (cid) {
    try {
      if (wasGroup && joinedOthers.length > 1) {
        await updateDoc(doc(db, 'calls', cid), { joinedUids: arrayRemove(user.uid) });
      } else {
        await updateDoc(doc(db, 'calls', cid), { status: 'ended' });
      }
    } catch (_) {}
  }
};

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const QUICKGRAM_ADMIN_UID = "IWXhMlb9M2YxyTYIcv3gmlvwVFA2";
let verifiedUsersCache = new Map();

function isCurrentUserAdmin() {
  return !!user && user.uid === QUICKGRAM_ADMIN_UID;
}

let verifiedTierCache = new Map();

function getAccountVerifiedTier(uData) {
  if (!uData || !uData.isVerified) return '';
  const exp = uData.verifiedUntil;
  if (exp && exp !== 0 && exp !== 'lifetime' && Number(exp) <= Date.now()) {
    return '';
  }
  if (uData.verifiedTier === 'creator_699' || String(uData.verifiedPlan || '').includes('699') || String(uData.verifiedPlan || '').includes('creator')) {
    return 'creator_699';
  }
  return 'starter_99';
}

function isAccountBadgeActive(uData) {
  return !!getAccountVerifiedTier(uData);
}

let currentUserPlanData = {};

let _qgBadgeGradIdx = 0;

function verifiedBadgeHtml(activeOrTier, small = false, uid = '') {
  let tier = '';
  if (typeof activeOrTier === 'string') {
    tier = activeOrTier;
  } else if (activeOrTier) {
    tier = 'starter_99';
  }
  if (!tier) return '';
  const isPro = tier === 'creator_699';
  const extraCls = `${small ? 'qg-vbadge-sm' : ''} ${isPro ? 'qg-vbadge-pro' : ''}`.trim();
  const proTag = isPro ? `<span class="qg-creator-tag">PRO</span>` : '';
  const safeUid = esc(uid || '').replace(/'/g, "\\'");
  const tapAttr = uid ? ` onclick="event.stopPropagation();openIdentityShieldModal('${safeUid}')"` : '';
  const gid = `qgv_${++_qgBadgeGradIdx}`;
  const fillAttr = isPro ? `url(#${gid})` : '#0095f6';
  const defsHtml = isPro
    ? `<defs><linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#0095f6"/><stop offset="55%" stop-color="#4f5bd5"/><stop offset="100%" stop-color="#c13584"/></linearGradient></defs>`
    : '';
  // Authentic scalloped verified seal SVG with crisp white checkmark
  const svgHtml = `<svg viewBox="0 0 24 24" aria-label="Verified">${defsHtml}<path fill="${fillAttr}" d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.67-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.34 2.19c-1.39-.46-2.9-.2-3.91.81s-1.27 2.52-.81 3.91C2.63 9.33 1.75 10.57 1.75 12s.88 2.67 2.19 3.34c-.46 1.39-.2 2.9.81 3.91s2.52 1.27 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.67-.88 3.34-2.19c1.39.46 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34z"/><path fill="#ffffff" d="M10.45 15.65a1 1 0 0 1-.71-.29l-2.65-2.65a1 1 0 1 1 1.42-1.42l1.94 1.95 4.94-4.95a1 1 0 0 1 1.42 1.42l-5.65 5.65a1 1 0 0 1-.71.29z"/></svg>`;
  return `<span class="qg-vbadge ${extraCls}"${tapAttr} title="${isPro ? 'Creator Pro Verified' : 'Starter Verified'}">${svgHtml}</span>${proTag}`;
}

function getCachedBadgeArg(uid) {
  return verifiedTierCache.get(uid) || verifiedUsersCache.get(uid) || false;
}

function hasCreatorProAccess(uData = currentUserPlanData) {
  if (isCurrentUserAdmin()) return true;
  const tier = getAccountVerifiedTier(uData);
  return tier === 'creator_699' || !!uData?.proInsightsEnabled || !!uData?.creatorReachBoost;
}

function hasVerifiedPlanAccess(uData = currentUserPlanData) {
  return isCurrentUserAdmin() || isAccountBadgeActive(uData);
}

async function cacheUserVerification(uid, uData) {
  if (!uid) return false;
  const tier = getAccountVerifiedTier(uData);
  const active = !!tier;
  verifiedUsersCache.set(uid, active);
  verifiedTierCache.set(uid, tier);
  if (user && uid === user.uid && uData) currentUserPlanData = uData;
  return active;
}

async function checkUserVerifiedById(uid) {
  if (!uid) return false;
  if (verifiedUsersCache.has(uid)) return getCachedBadgeArg(uid);
  try {
    const s = await getDoc(doc(db, 'users', uid));
    const uData = s.exists() ? s.data() : {};
    const tier = getAccountVerifiedTier(uData);
    const active = !!tier;
    verifiedUsersCache.set(uid, active);
    verifiedTierCache.set(uid, tier);
    return tier || active;
  } catch (_) {
    return false;
  }
}

async function syncSubscriptionUI(uData = null) {
  if (!user) return;
  let d = uData;
  if (!d) {
    try {
      const s = await getDoc(doc(db, 'users', user.uid));
      d = s.exists() ? s.data() : {};
    } catch (_) { d = currentUserPlanData || {}; }
  }
  currentUserPlanData = d || {};
  const tier = getAccountVerifiedTier(d);
  const isPro = hasCreatorProAccess(d);
  const isVerified = hasVerifiedPlanAccess(d);

  const dashEl = $('creatorDashboardCard');
  if (dashEl) dashEl.classList.toggle('hidden', !isPro);

  const statusEl = $('settingsPlanStatus');
  if (statusEl) {
    if (isCurrentUserAdmin()) {
      statusEl.innerHTML = `<span style="color:#0095f6;font-weight:700">Admin Unlimited Access ✓ PRO</span>`;
    } else if (tier) {
      const untilTxt = (d.verifiedUntil && d.verifiedUntil !== 'lifetime')
        ? ` • Valid until ${new Date(Number(d.verifiedUntil)).toLocaleDateString()}`
        : ' • Lifetime';
      statusEl.innerHTML = `<span style="color:#0095f6;font-weight:700">${tier === 'creator_699' ? 'Creator Pro ✓ PRO' : 'Starter Verified ✓'}</span>${esc(untilTxt)}`;
    } else {
      statusEl.textContent = 'Free Plan • Upgrade for ✓ Badge & Pro tools';
    }
  }

  const supRow = $('prioritySupportRow');
  const supSub = $('prioritySupportSub');
  const supBtn = $('prioritySupportBtn');
  if (supRow) supRow.classList.toggle('hidden', !isPro);
  if (supSub && supBtn) {
    if (isCurrentUserAdmin()) {
      supSub.textContent = 'Open Inbox to reply to subscriber support chats';
      supBtn.textContent = 'Support Queue';
    } else if (isPro) {
      supSub.textContent = 'Active • Direct 1-on-1 priority chat with Admin';
      supBtn.textContent = 'Chat Now';
    }
  }
}

window.openIdentityShieldModal = async (targetUid = '') => {
  const uid = targetUid || user?.uid;
  if (!uid) return;
  let d = (uid === user?.uid && currentUserPlanData && Object.keys(currentUserPlanData).length) ? currentUserPlanData : null;
  if (!d) {
    try {
      const s = await getDoc(doc(db, 'users', uid));
      d = s.exists() ? s.data() : {};
    } catch (_) { d = {}; }
  }
  const tier = getAccountVerifiedTier(d);
  const active = !!tier;
  const untilTxt = (d.verifiedUntil && d.verifiedUntil !== 'lifetime')
    ? new Date(Number(d.verifiedUntil)).toLocaleDateString()
    : (active ? 'Lifetime' : 'Not active');
  const featuresHtml = tier === 'creator_699'
    ? '<li>🚀 Verified ✓ + PRO Badge across Feed, Reels, Search & Chat</li><li>📈 Reels & Explore Reach Boost Active</li><li>🗓️ Unlimited Scheduled Posts & Drafts</li><li>📊 Full Insights & Analytics Dashboard</li><li>📢 Broadcast Channels & Pinned Highlights</li><li>⚡ 24/7 Priority VIP Support</li>'
    : (active
        ? '<li>✓ Verified ✓ Badge on Profile, Posts, Reels & Chat</li><li>🛡 Identity Shield & Account Trust Protection</li><li>🔗 Bio Link & Story Highlights Enabled</li>'
        : '<li>Upgrade to Starter Verified (₹99) or Creator Pro (₹699) to protect your identity and unlock creator tools.</li>');

  $('verifiedPlansBody').innerHTML = `
    <div class="card" style="margin:0 0 12px;padding:16px;text-align:center">
      <div style="font-size:36px;margin-bottom:6px">${active ? '🛡️' : '🔒'}</div>
      <b style="font-size:16px">${esc(d.displayName || 'Quickgram Account')}${verifiedBadgeHtml(tier || active)}</b>
      <div class="xs muted" style="margin-top:4px">${d.username ? '@' + esc(d.username) + ' • ' : ''}${active ? (tier === 'creator_699' ? 'Creator Pro Verified' : 'Starter Verified') : 'Unverified Account'}</div>
      <div class="xs" style="margin-top:8px;font-weight:700;color:${active ? '#188038' : '#737373'}">
        ${active ? `✓ Authentic Identity Shield Active (${esc(untilTxt)})` : 'Identity Shield Inactive'}
      </div>
    </div>
    <div class="qg-plan-card" style="margin-bottom:12px">
      <b class="small">Included Plan Protections & Perks</b>
      <ul class="qg-plan-features">${featuresHtml}</ul>
    </div>
    ${uid === user?.uid ? `<button type="button" class="btn" onclick="openVerifiedPlansModal()">${active ? 'Manage / Upgrade Plan' : 'Get Verified Now'}</button>` : ''}
  `;
  $('verifiedPlansModal')?.classList.add('show');
};

function syncAdminControlsVisibility() {
  const row = $('adminVerificationRow');
  if (!row) return;
  const isAdmin = isCurrentUserAdmin();
  // Double lock: class + inline style, taaki koi CSS isko sabko na dikha de
  row.classList.toggle('hidden', !isAdmin);
  row.style.display = isAdmin ? 'flex' : 'none';
  // Agar admin nahi hai to modal bhi band kar do
  if (!isAdmin) {
    const m = $('adminVerificationModal');
    if (m) m.classList.remove('show');
  }
}
// Settings khulte hi turant check karo - profile load ka wait mat karo
const _origGo = typeof go === 'function' ? go : null;

// Settings screen dikhte hi Admin check - har baar
document.addEventListener('click', (e) => {
  const t = e.target.closest && e.target.closest('[onclick*="go(\'settings\')"]');
  if (t) setTimeout(syncAdminControlsVisibility, 50);
});


window.openVerifiedPlansModal = async () => {
  let d = {};
  if (user) {
    try {
      const s = await getDoc(doc(db, 'users', user.uid));
      if (s.exists()) d = s.data() || {};
    } catch (_) {}
  }
  const activeTier = getAccountVerifiedTier(d);
  const introAlreadyUsed = !!d.starterIntroUsed;
  const starterPrice = introAlreadyUsed ? 300 : 99;
  const starterPlanKey = introAlreadyUsed ? 'starter_300_renewal' : 'starter_99_intro';

  const expText = activeTier
    ? ((d.verifiedUntil && d.verifiedUntil !== 'lifetime')
        ? `Active until ${new Date(Number(d.verifiedUntil)).toLocaleDateString()} (${activeTier === 'creator_699' ? 'Creator Pro ₹699' : (d.verifiedPlan === 'starter_300_renewal' ? 'Starter ₹300' : 'Starter ₹99 intro')})`
        : `Active (${activeTier === 'creator_699' ? 'Creator Pro ₹699' : 'Starter'})`)
    : 'Not verified yet';

  const dismantleBtnHtml = activeTier
    ? `<button type="button" class="btn btn-danger" style="margin-top:10px" onclick="dismantleVerifiedPlan()">Dismantle / Cancel Plan Anytime</button>`
    : '';

  $('verifiedPlansBody').innerHTML = `
    <div class="small muted" style="margin-bottom:12px">Current Status: <b>${esc(expText)}</b></div>

    <div class="qg-plan-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div>
          <span class="qg-plan-badge-starter">${introAlreadyUsed ? 'Renewal' : 'First 30 Days'}</span>
          <b style="font-size:15px;margin-left:6px">Starter Verified</b>
        </div>
        <b style="font-size:16px;color:#0095f6">₹${starterPrice} <span class="xs muted">/ 30 days</span></b>
      </div>
      <div class="xs muted" style="margin-top:4px">${introAlreadyUsed ? '30-day ₹99 intro completed • Continuation is ₹300 per 30 days • Cancel anytime' : '₹99 for first 30 days only • ₹300/30 days after 30 days if continued • Cancel anytime'}</div>
      <ul class="qg-plan-features">
        <li>✓ <b>Verified ✓ Badge</b> on Profile, Posts, Reels & Chat</li>
        <li>✓ <b>Account Trust & Identity Shield</b> against fake accounts</li>
        <li>✓ <b>Bio Link & Story Highlight Slot</b> for everyday creators</li>
        <li>✓ <b>Cancel / Dismantle Anytime</b> if you don't want to continue</li>
      </ul>
      <button type="button" class="btn" onclick="activateVerifiedPlan('${starterPlanKey}', 30, 'starter_99')">${activeTier === 'starter_99' ? `Continue / Renew — ₹${starterPrice} (30 Days)` : `Get Starter — ₹${starterPrice} (30 Days)`}</button>
    </div>

    <div class="qg-plan-card" style="border-color:#0095f6">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div>
          <span class="qg-plan-badge-pro">Best for Creators</span>
          <b style="font-size:15px;margin-left:6px">Creator Pro Verified</b>
        </div>
        <b style="font-size:16px;color:#ff3040">₹699 <span class="xs muted">/ 365 days</span></b>
      </div>
      <div class="xs muted" style="margin-top:4px">Built for growing & big creators who want reach, tools & growth</div>
      <ul class="qg-plan-features">
        <li>🚀 <b>Verified ✓ + PRO Badge</b> across Feed, Reels & Search</li>
        <li>📈 <b>Reels & Explore Reach Boost</b> for higher views & discovery</li>
        <li>🗓️ <b>Unlimited Scheduled Posts & Drafts</b> for batch content</li>
        <li>📊 <b>Full Insights & Analytics</b> (reach, engagement & best posting times)</li>
        <li>📢 <b>Broadcast Channel & Pinned Highlights</b> for audience growth</li>
        <li>⚡ <b>Early Creator Features & Priority Support</b></li>
      </ul>
      <button type="button" class="btn" style="background:linear-gradient(90deg,#0095f6,#833ab4)" onclick="activateVerifiedPlan('creator_699', 365, 'creator_699')">${activeTier === 'creator_699' ? 'Renew Creator Pro — ₹699' : 'Get Creator Pro — ₹699'}</button>
    </div>
    ${dismantleBtnHtml}
  `;
  $('verifiedPlansModal')?.classList.add('show');
};

const DEFAULT_QUICKGRAM_UPI_ID = "vikram@upi";
let pendingUpiScreenshotData = "";

function getQuickgramUpiId() {
  try {
    return (localStorage.getItem("qg_upi_id") || DEFAULT_QUICKGRAM_UPI_ID).trim();
  } catch (_) {
    return DEFAULT_QUICKGRAM_UPI_ID;
  }
}

function getQuickgramUpiQr() {
  try {
    return localStorage.getItem("qg_upi_qr") || "";
  } catch (_) {
    return "";
  }
}

window.saveQuickgramUpiSettings = async () => {
  if (!isCurrentUserAdmin()) {
    alert(`Admin access is restricted.`);
    return;
  }
  const upiVal = ($('qgAdminUpiInput')?.value || '').trim();
  if (!upiVal || !upiVal.includes('@')) {
    alert('Please enter a valid UPI ID (example: name@upi).');
    return;
  }
  try {
    localStorage.setItem("qg_upi_id", upiVal);
    if (user) {
      // FIX: Agar is phone me QR nahi hai to Firestore wala purana QR mat mitao
      let keepQr = getQuickgramUpiQr() || '';
      try {
        const oldSnap = await getDoc(doc(db, 'appConfig', 'upi'));
        if (oldSnap.exists() && oldSnap.data().qrData && !keepQr) keepQr = oldSnap.data().qrData;
      } catch (_) {}
      await setDoc(doc(db, 'appConfig', 'upi'), {
        upiId: upiVal,
        qrData: keepQr,
        updatedAt: serverTimestamp()
      }, { merge: true });
    }
    alert('UPI settings saved: ' + upiVal);
  } catch (e) {
    alert(e.message);
  }
};

window.handleAdminQrUpload = event => {
  const file = event.target.files?.[0];
  if (!file) return;
  compressImage(file, 700, 0.8, async dataUrl => {
    try {
      localStorage.setItem("qg_upi_qr", dataUrl);
      const prev = $('qgAdminQrPreview');
      if (prev) prev.innerHTML = `<img src="${dataUrl}" alt="QR Code" style="width:120px;height:120px;object-fit:contain;border-radius:8px;background:#fff;padding:4px">`;
      if (user && isCurrentUserAdmin()) {
        // FIX: Agar is phone me UPI nahi hai to Firestore wala asli UPI mat mitao, default mat likho
        let keepUpi = getQuickgramUpiId();
        try {
          const oldSnap2 = await getDoc(doc(db, 'appConfig', 'upi'));
          if (oldSnap2.exists() && oldSnap2.data().upiId && oldSnap2.data().upiId !== DEFAULT_QUICKGRAM_UPI_ID) keepUpi = oldSnap2.data().upiId;
        } catch (_) {}
        await setDoc(doc(db, 'appConfig', 'upi'), {
          upiId: keepUpi,
          qrData: dataUrl,
          updatedAt: serverTimestamp()
        }, { merge: true });
      }
      alert('QR Code updated!');
    } catch (e) {
      alert(e.message);
    }
  });
};

window.handleUtrScreenshotSelect = event => {
  const file = event.target.files?.[0];
  if (!file) return;
  compressImage(file, 900, 0.78, dataUrl => {
    pendingUpiScreenshotData = dataUrl;
    const box = $('upiScreenshotPreview');
    if (box) {
      box.innerHTML = `<img src="${dataUrl}" alt="Payment Screenshot" style="max-width:100%;max-height:160px;border-radius:8px;border:1px solid var(--line)">`;
    }
  });
};

window.copyQuickgramUpiId = () => {
  const upiId = getQuickgramUpiId();
  navigator.clipboard?.writeText(upiId);
  alert('UPI ID copied: ' + upiId);
};

window.payViaUpiApp = (upiUrl) => {
  // WebView me normal <a href> kaam nahi karta, isliye direct system se kholte hai
  try {
    // Sabse pehle Capacitor / System browser se kholo
    const opened = window.open(upiUrl, '_system');
    if (opened) return;
  } catch (_) {}
  try {
    // Fallback 1: hidden link click
    const a = document.createElement('a');
    a.href = upiUrl;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 500);
  } catch (_) {}
  try {
    // Fallback 2: direct location
    window.location.href = upiUrl;
  } catch (_) {}
};

window.openUpiPaymentForm = (planKey, days, tierKey, amountRupees, planTitle) => {
  pendingUpiScreenshotData = "";
  let upiId = getQuickgramUpiId();
  let qrSrc = getQuickgramUpiQr();

  const upiIntentUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent('Quickgram')}&am=${encodeURIComponent(String(amountRupees))}&cu=INR&tn=${encodeURIComponent(planTitle)}`;

  const qrBlockHtml = qrSrc
    ? `<img src="${qrSrc}" alt="Quickgram UPI QR" style="width:168px;height:168px;object-fit:contain;background:#fff;padding:8px;border-radius:12px;border:1px solid var(--line);display:block;margin:8px auto">`
    : `<div style="width:168px;height:168px;margin:8px auto;border-radius:12px;border:1px dashed var(--line);display:grid;place-items:center;text-align:center;padding:10px;background:#fff;color:#111" class="xs"><b>QR Code</b><br>Scan UPI ID:<br><b>${esc(upiId)}</b><br>Pay ₹${amountRupees}</div>`;

  $('verifiedPlansBody').innerHTML = `
    <div class="card" style="margin:0;padding:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <b>${esc(planTitle)}</b>
        <b style="color:#0095f6;font-size:16px">₹${amountRupees}</b>
      </div>
      <div class="small muted" style="margin-bottom:8px">1. Neeche diye gaye QR ya UPI ID par <b>₹${amountRupees}</b> pay karein.</div>
      ${qrBlockHtml}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(0,149,246,0.08);padding:8px 10px;border-radius:10px;margin:8px 0">
        <div class="small">UPI ID: <b id="activeUpiIdText">${esc(upiId)}</b></div>
        <button type="button" class="btn2" style="padding:5px 10px;font-size:12px" onclick="copyQuickgramUpiId()">Copy UPI</button>
      </div>
      <button type="button" class="btn" style="width:100%;padding:12px;font-size:15px;font-weight:700;margin-bottom:10px;background:#0095f6;color:#fff" onclick="payViaUpiApp('${esc(upiIntentUrl)}')">Pay ₹${amountRupees} via UPI App - GPay / PhonePe / Paytm</button>
      <div class="small muted" style="text-align:center;margin-bottom:10px">Button dabate hi aapka UPI App khul jayega, Amount aur UPI ID pehle se bhara hoga, bas PIN daalna hai.</div>

      <div class="small muted" style="margin-bottom:4px">2. Payment ke baad <b>UTR / Reference Number</b> aur <b>Screenshot</b> submit karein:</div>
      <input id="upiUtrInput" class="field" placeholder="Enter 12-digit UTR / Ref Number *" style="margin-bottom:8px">
      <input id="upiRefNoteInput" class="field" placeholder="Optional: Sender Name / Bank Ref / Note" style="margin-bottom:8px">
      <label class="btn2" style="display:block;text-align:center;margin-bottom:8px;cursor:pointer">
        📷 Upload Payment Screenshot
        <input type="file" accept="image/*" class="hidden" onchange="handleUtrScreenshotSelect(event)">
      </label>
      <div id="upiScreenshotPreview" style="text-align:center;margin-bottom:8px"></div>

      <button type="button" id="submitUpiProofBtn" class="btn" onclick="submitUpiPaymentProof('${esc(planKey)}', ${Number(days)}, '${esc(tierKey)}', ${Number(amountRupees)}, '${esc(planTitle)}')">Submit UTR & Screenshot</button>
      <button type="button" class="btn2" style="width:100%;margin-top:8px" onclick="openVerifiedPlansModal()">← Back to Plans</button>
    </div>
  `;

  if (user) {
    getDoc(doc(db, 'appConfig', 'upi')).then(snap => {
      if (snap.exists()) {
        const cfg = snap.data() || {};
        if (cfg.upiId) {
          try { localStorage.setItem("qg_upi_id", cfg.upiId); } catch (_) {}
          const el = $('activeUpiIdText');
          if (el) el.textContent = cfg.upiId;
        }
        if (cfg.qrData) {
          try { localStorage.setItem("qg_upi_qr", cfg.qrData); } catch (_) {}
          // FIX: Agar pehle QR khali tha to ab Firestore wala QR photo bhi dikhao
          if (!qrSrc) {
            const bodyEl = $('verifiedPlansBody');
            const oldBox = bodyEl?.querySelector('div.xs');
            if (oldBox) oldBox.outerHTML = `<img src="${cfg.qrData}" alt="Quickgram UPI QR" style="width:168px;height:168px;object-fit:contain;background:#fff;padding:8px;border-radius:12px;border:1px solid var(--line);display:block;margin:8px auto">`;
          }
        }
      }
    }).catch(() => {});
  }
};

window.submitUpiPaymentProof = async (planKey, days, tierKey, amountRupees, planTitle) => {
  if (!user) return;
  const utrVal = ($('upiUtrInput')?.value || '').trim();
  const refNote = ($('upiRefNoteInput')?.value || '').trim();
  if (!utrVal || utrVal.length < 6) {
    alert('Please enter a valid UTR / Reference number.');
    return;
  }
  const btn = $('submitUpiProofBtn');
  if (btn) btn.disabled = true;

  try {
    const isCreatorPro = tierKey === 'creator_699';
    const isIntro99 = !isCreatorPro && planKey === 'starter_99_intro';

    await addDoc(collection(db, 'paymentSubmissions'), {
      uid: user.uid,
      userName: user.displayName || '',
      userEmail: user.email || '',
      upiIdUsed: getQuickgramUpiId(),
      planKey,
      days: Number(days),
      tierKey,
      amountRupees: Number(amountRupees),
      planTitle,
      utrNumber: utrVal,
      referenceNote: refNote,
      screenshotData: pendingUpiScreenshotData || '',
      status: 'pending',
      createdAt: serverTimestamp()
    });

    await updateDoc(doc(db, 'users', user.uid), {
      lastPaymentUtr: utrVal,
      lastPaymentRefNote: refNote,
      lastPaymentAmount: Number(amountRupees),
      lastPaymentStatus: 'pending_verification',
      starterIntroUsed: isIntro99 ? true : (planKey === 'starter_300_renewal' ? true : false)
    });

    pendingUpiScreenshotData = "";
    $('verifiedPlansModal')?.classList.remove('show');
    alert('✓ UTR & Screenshot submitted! Verification ke baad aapka plan activate ho jayega.');
  } catch (e) {
    alert(e.message);
  } finally {
    if (btn) btn.disabled = false;
  }
};

window.activateVerifiedPlan = async (planKey, days, tierKey = 'starter_99') => {
  if (!user) return;
  const isCreatorPro = tierKey === 'creator_699';
  const isIntro99 = !isCreatorPro && planKey === 'starter_99_intro';
  const amountRupees = isCreatorPro ? 699 : (isIntro99 ? 99 : 300);
  const planTitle = isCreatorPro ? 'Creator Pro Verified (365 Days)' : (isIntro99 ? 'Starter Verified — First 30 Days' : 'Starter Verified — 30 Days Renewal');

  if (isCurrentUserAdmin()) {
    try {
      const untilMs = Date.now() + Number(days) * 24 * 60 * 60 * 1000;
      await updateDoc(doc(db, 'users', user.uid), {
        isVerified: true,
        verifiedTier: tierKey,
        verifiedUntil: untilMs,
        verifiedPlan: planKey,
        starterIntroUsed: isIntro99 ? true : (planKey === 'starter_300_renewal' ? true : false),
        creatorReachBoost: isCreatorPro,
        unlimitedScheduling: isCreatorPro,
        proInsightsEnabled: isCreatorPro
      });
      verifiedUsersCache.set(user.uid, true);
      verifiedTierCache.set(user.uid, tierKey);
      $('verifiedPlansModal')?.classList.remove('show');
      await loadProfile();
      alert('✓ Admin plan activated!');
      return;
    } catch (e) {
      alert(e.message);
      return;
    }
  }

  openUpiPaymentForm(planKey, days, tierKey, amountRupees, planTitle);
};

window.dismantleVerifiedPlan = async () => {
  if (!user) return;
  if (!confirm('Dismantle / cancel your Verified plan now?')) return;
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      isVerified: false,
      verifiedTier: '',
      verifiedUntil: 0,
      verifiedPlan: '',
      creatorReachBoost: false,
      unlimitedScheduling: false,
      proInsightsEnabled: false
    });
    verifiedUsersCache.set(user.uid, false);
    verifiedTierCache.set(user.uid, '');
    $('verifiedPlansModal')?.classList.remove('show');
    await loadProfile();
    alert('Verified plan dismantled/cancelled.');
  } catch (e) {
    alert(e.message);
  }
};


// ===== Royal VIP Admin Command Center (UPI & Pay, Creator Pro Badges, ID Ban, Profile Editor) =====
let activeAdminTab = 'upi';
let activeAdminUpiFilter = 'all';
let activeAdminBanFilter = 'all';
let adminSearchQuery = '';
let adminUsersCache = [];
let adminSubmissionsCache = [];
let adminMusicCache = [];
let adminReportsCache = [];
let adminEditingProfileUid = '';
let adminEditingPhotoData = null; // null = keep existing, '' = remove, dataUrl = new photo
let adminBanPromptUid = '';
let adminBanDurationDays = 7; // 7, 60, 90, 365, or 0 for Permanent

function isUserCurrentlyBanned(u) {
  if (!u || !u.isBanned) return false;
  if (u.bannedUntil && u.bannedUntil !== 'permanent') {
    return Number(u.bannedUntil) > Date.now();
  }
  return true;
}

function adminAvatarHtml(u) {
  const name = u?.displayName || u?.username || 'Q';
  const ch = esc(name.trim()[0]?.toUpperCase() || 'Q');
  return u?.photoURL
    ? `<div class="vip-av"><img src="${esc(u.photoURL)}" alt="${ch}" onerror="const p=this.parentElement;this.remove();if(p)p.textContent='${ch}'"></div>`
    : `<div class="vip-av">${ch}</div>`;
}

function getFilteredAdminUsers(queryTxt = adminSearchQuery) {
  const qLower = (queryTxt || '').trim().toLowerCase().replace(/^@/, '');
  return adminUsersCache
    .filter(u => {
      if (!qLower) return true;
      return (u.displayName || '').toLowerCase().includes(qLower)
        || (u.username || '').toLowerCase().includes(qLower)
        || (u.email || '').toLowerCase().includes(qLower)
        || (u.uid || '').toLowerCase().includes(qLower);
    })
    .slice(0, 40);
}

window.refreshAdminCommandCenter = async () => {
  if (!isCurrentUserAdmin()) return;
  try {
    const [uSnap, pSnap, upiSnap, mSnap, rSnap] = await Promise.all([
      getDocs(query(collection(db, 'users'), limit(120))),
      getDocs(query(collection(db, 'paymentSubmissions'), limit(80))),
      getDoc(doc(db, 'appConfig', 'upi')).catch(() => null),
      getDocs(query(collection(db, 'audioTracks'), limit(100))).catch(() => null),
      getDocs(query(collection(db, 'reports'), limit(80))).catch(() => null)
    ]);
    adminUsersCache = uSnap.docs.map(d => ({ uid: d.id, ...d.data() }));
    adminSubmissionsCache = pSnap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => {
        const ta = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : Number(a.createdAtMs || 0);
        const tb = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : Number(b.createdAtMs || 0);
        return tb - ta;
      });
    if (mSnap) {
      adminMusicCache = mSnap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const ta = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : Number(a.createdAtMs || 0);
          const tb = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : Number(b.createdAtMs || 0);
          return tb - ta;
        });
    }
    if (rSnap) {
      adminReportsCache = rSnap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const ta = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : 0;
          const tb = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : 0;
          return tb - ta;
        });
    }
    if (upiSnap && upiSnap.exists()) {
      const cfg = upiSnap.data() || {};
      try {
        if (cfg.upiId) localStorage.setItem('qg_upi_id', cfg.upiId);
        if (cfg.qrData) localStorage.setItem('qg_upi_qr', cfg.qrData);
      } catch (_) {}
    }
  } catch (e) {
    if (typeof window.qgToast === 'function') window.qgToast('Sync warning: ' + (e.message || 'Check connection'));
  }
  renderAdminCommandCenterShell();
};

window.switchAdminTab = tab => {
  activeAdminTab = tab || 'upi';
  adminBanPromptUid = '';
  if (tab !== 'profiles') {
    adminEditingProfileUid = '';
    adminEditingPhotoData = null;
  }
  renderAdminCommandCenterShell();
};

window.setAdminUpiFilter = flt => {
  activeAdminUpiFilter = flt || 'all';
  renderAdminActiveTabContent();
};

window.setAdminBanFilter = flt => {
  activeAdminBanFilter = flt || 'all';
  renderAdminActiveTabContent();
};

window.onAdminSearchInput = val => {
  adminSearchQuery = val || '';
  renderAdminActiveTabContent(true);
};

function renderAdminCommandCenterShell() {
  const body = $('adminVerificationBody');
  if (!body) return;
  const pendingCount = adminSubmissionsCache.filter(x => (x.status || 'pending') === 'pending').length;
  const vipCount = adminUsersCache.filter(u => isAccountBadgeActive(u)).length;
  const banCount = adminUsersCache.filter(u => isUserCurrentlyBanned(u)).length;

  const tabs = [
    { key: 'upi', ico: '₹', label: 'UPI' },
    { key: 'badges', ico: '👑', label: 'Pro' },
    { key: 'bans', ico: '🚫', label: 'Ban ID' },
    { key: 'profiles', ico: '✏️', label: 'Profile' },
    { key: 'music', ico: '🎵', label: 'Music' },
    { key: 'reports', ico: '🛡️', label: 'Reports' }
  ];

  body.innerHTML = `
    <div class="vip-stats-grid">
      <div class="vip-stat" onclick="switchAdminTab('upi')">
        <div class="vip-stat-val">${pendingCount}</div>
        <div class="vip-stat-lbl">Pending UPI</div>
      </div>
      <div class="vip-stat" onclick="switchAdminTab('badges')">
        <div class="vip-stat-val">${vipCount}</div>
        <div class="vip-stat-lbl">VIP Badges</div>
      </div>
      <div class="vip-stat" onclick="switchAdminTab('bans')">
        <div class="vip-stat-val">${banCount}</div>
        <div class="vip-stat-lbl">Banned IDs</div>
      </div>
    </div>
    <div class="vip-tabs">
      ${tabs.map(t => `<button type="button" class="vip-tab ${activeAdminTab === t.key ? 'active' : ''}" onclick="switchAdminTab('${t.key}')"><span class="vip-tab-ico">${t.ico}</span><span>${t.label}</span></button>`).join('')}
    </div>
    <div id="adminTabContent"></div>
  `;
  renderAdminActiveTabContent();
}

function renderAdminActiveTabContent(preserveFocus = false) {
  const box = $('adminTabContent');
  if (!box) return;
  if (activeAdminTab === 'upi') renderAdminUpiTab(box, preserveFocus);
  else if (activeAdminTab === 'badges') renderAdminBadgesTab(box, preserveFocus);
  else if (activeAdminTab === 'bans') renderAdminBansTab(box, preserveFocus);
  else if (activeAdminTab === 'profiles') renderAdminProfilesTab(box, preserveFocus);
  else if (activeAdminTab === 'music') renderAdminMusicTab(box, preserveFocus);
  else if (activeAdminTab === 'reports') renderAdminReportsTab(box, preserveFocus);
}

function renderAdminReportsTab(box, preserveFocus = false) {
  const qLower = (adminSearchQuery || '').trim().toLowerCase();
  const rows = adminReportsCache.filter(r => {
    if (!qLower) return true;
    return (r.reason || '').toLowerCase().includes(qLower)
      || (r.postId || '').toLowerCase().includes(qLower)
      || (r.reporterId || '').toLowerCase().includes(qLower)
      || (r.status || 'open').toLowerCase().includes(qLower);
  });
  const openCount = adminReportsCache.filter(r => (r.status || 'open') === 'open').length;

  const listHtml = rows.length
    ? rows.map(r => {
        const st = r.status || 'open';
        const stCls = st === 'open' ? 'vip-st-ban' : 'vip-st-ok';
        const safeId = esc(r.id).replace(/'/g, "\\'");
        const safePostId = esc(r.postId || '').replace(/'/g, "\\'");
        const reporterUser = adminUsersCache.find(u => u.uid === r.reporterId);
        const reporterLbl = reporterUser ? (reporterUser.username ? `@${reporterUser.username}` : reporterUser.displayName) : (r.reporterId || 'User').slice(0, 12);
        return `
          <div class="vip-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
              <b style="color:#fff;font-size:13px">${r.postId ? 'Reported Post' : 'App / User Report'}</b>
              <span class="vip-status ${stCls}">${esc(st.toUpperCase())}</span>
            </div>
            <div style="font-size:13px;color:#e5e7eb;margin-bottom:6px">"${esc(r.reason || 'No reason provided')}"</div>
            <div class="vip-muted" style="margin-bottom:10px">By: ${esc(reporterLbl)}${r.postId ? ` • Post: ${esc(r.postId.slice(0, 10))}` : ''}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${r.postId ? `<button type="button" class="vip-btn-ghost" onclick="openSinglePost('${safePostId}')">👁 View Post</button>` : ''}
              ${r.postId ? `<button type="button" class="vip-btn-ban" onclick="adminResolveReport('${safeId}','delete_post','${safePostId}')">🗑 Delete Post</button>` : ''}
              ${st === 'open' ? `<button type="button" class="vip-btn-ok" onclick="adminResolveReport('${safeId}','dismiss','${safePostId}')">✓ Dismiss</button>` : ''}
              <button type="button" class="vip-btn-ghost" onclick="adminResolveReport('${safeId}','remove','${safePostId}')">✕ Remove</button>
            </div>
          </div>
        `;
      }).join('')
    : `<div class="vip-card" style="text-align:center;padding:22px"><div class="vip-muted">No reports found. Community looks clean!</div></div>`;

  if (!preserveFocus || !$('adminReportsListWrap')) {
    box.innerHTML = `
      <div class="vip-card">
        <div class="vip-card-title">
          <span>🛡️ Moderation Reports Queue</span>
          <span class="vip-status ${openCount ? 'vip-st-ban' : 'vip-st-ok'}">${openCount} Open</span>
        </div>
        <div class="vip-muted">Review reported posts &amp; feedback, preview content, delete violating posts, or dismiss reports.</div>
      </div>
      <input id="adminReportsSearchInp" class="vip-input" style="margin-bottom:10px" value="${esc(adminSearchQuery)}" placeholder="Search reason, post ID, reporter..." oninput="onAdminSearchInput(this.value)">
      <div id="adminReportsListWrap">${listHtml}</div>
    `;
  } else {
    $('adminReportsListWrap').innerHTML = listHtml;
  }
}

window.adminResolveReport = async (reportId, action, targetPostId = '') => {
  if (!isCurrentUserAdmin() || !reportId) return;
  try {
    if (action === 'delete_post' && targetPostId) {
      if (!confirm('Delete this reported post permanently?')) return;
      await deleteDoc(doc(db, 'posts', targetPostId)).catch(() => {});
      await updateDoc(doc(db, 'reports', reportId), { status: 'resolved', resolvedAt: serverTimestamp() });
      const item = adminReportsCache.find(r => r.id === reportId);
      if (item) item.status = 'resolved';
      if (typeof window.qgToast === 'function') window.qgToast('Post deleted & report resolved ✓');
    } else if (action === 'dismiss') {
      await updateDoc(doc(db, 'reports', reportId), { status: 'dismissed', resolvedAt: serverTimestamp() });
      const item = adminReportsCache.find(r => r.id === reportId);
      if (item) item.status = 'dismissed';
      if (typeof window.qgToast === 'function') window.qgToast('Report dismissed');
    } else if (action === 'remove') {
      await deleteDoc(doc(db, 'reports', reportId));
      adminReportsCache = adminReportsCache.filter(r => r.id !== reportId);
      if (typeof window.qgToast === 'function') window.qgToast('Report removed');
    }
    renderAdminCommandCenterShell();
  } catch (e) {
    alert('Report action failed: ' + (e.message || 'error'));
  }
};

function renderAdminMusicTab(box, preserveFocus = false) {
  const qLower = (adminSearchQuery || '').trim().toLowerCase();
  const tracks = adminMusicCache.filter(t => {
    if (!qLower) return true;
    return (t.title || '').toLowerCase().includes(qLower)
      || (t.artist || t.creatorName || '').toLowerCase().includes(qLower);
  });

  const listHtml = tracks.length
    ? tracks.map(t => {
        const url = t.audioUrl || t.audioData || '';
        const safeUrl = esc(url).replace(/'/g, "\\'");
        const safeId = esc(t.id).replace(/'/g, "\\'");
        const isPlaying = activeLibraryPreviewUrl && activeLibraryPreviewUrl === url;
        return `
          <div class="vip-card">
            <div class="vip-user-row">
              <div class="vip-av" style="background:linear-gradient(135deg,#2b1c47,#12131c);font-size:18px">🎵</div>
              <div style="min-width:0;flex:1">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                  <b style="color:#fff">${esc(t.title || 'Untitled')}</b>
                  <span class="vip-status ${t.isAdminTrack ? 'vip-st-gold' : 'vip-st-ok'}">${t.isAdminTrack ? 'CLOUDFLARE' : 'CREATOR'}</span>
                </div>
                <div class="vip-muted">${esc(t.artist || t.creatorName || 'Quickgram Music')} • Story / Post / Reel Ready</div>
              </div>
              <div style="display:flex;gap:6px;flex-shrink:0">
                ${url ? `<button type="button" class="vip-btn-gold" onclick="toggleSharedAudioPreview('${safeUrl}', this)">${isPlaying ? '❚❚' : '▶'}</button>` : ''}
                <button type="button" class="vip-btn-ban" onclick="adminDeleteMusicTrack('${safeId}')">🗑</button>
              </div>
            </div>
          </div>
        `;
      }).join('')
    : `<div class="vip-card" style="text-align:center;padding:20px"><div class="vip-muted">No music tracks uploaded yet. Upload your first MP3/M4A above!</div></div>`;

  if (!preserveFocus || !$('adminMusicListWrap')) {
    box.innerHTML = `
      <div class="vip-card">
        <div class="vip-card-title">
          <span>☁️ Upload Music to Cloudflare</span>
          <span class="vip-status vip-st-gold">${adminMusicCache.length} Tracks</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          <input id="adminMusicTitleInp" class="vip-input" maxlength="60" placeholder="Song / Track Title *">
          <input id="adminMusicArtistInp" class="vip-input" maxlength="50" placeholder="Artist / Singer Name (optional)">
          <label class="vip-btn-ghost" style="width:100%;cursor:pointer;padding:10px 12px">
            🎧 Select Audio File (MP3, M4A, AAC, WAV)
            <input type="file" id="adminMusicFileInp" accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg" class="hidden" onchange="onAdminMusicFilePicked(event)">
          </label>
          <div id="adminMusicFileMeta" class="vip-muted" style="text-align:center"></div>
          <button id="adminMusicUploadBtn" type="button" class="vip-btn-gold" style="width:100%;padding:11px;font-size:13px" onclick="adminUploadMusicTrack()">Upload to Cloudflare &amp; Publish ☁️</button>
        </div>
      </div>
      <input id="adminMusicSearchInp" class="vip-input" style="margin-bottom:10px" value="${esc(adminSearchQuery)}" placeholder="Search Cloudflare music library..." oninput="onAdminSearchInput(this.value)">
      <div id="adminMusicListWrap">${listHtml}</div>
    `;
  } else {
    $('adminMusicListWrap').innerHTML = listHtml;
  }
}

window.onAdminMusicFilePicked = event => {
  const file = event.target.files?.[0];
  const meta = $('adminMusicFileMeta');
  if (!file) { if (meta) meta.textContent = ''; return; }
  const cleanTitle = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 60);
  if ($('adminMusicTitleInp') && !$('adminMusicTitleInp').value.trim()) {
    $('adminMusicTitleInp').value = cleanTitle;
  }
  const mb = (file.size / (1024 * 1024)).toFixed(2);
  if (meta) meta.textContent = `Selected: ${file.name} (${mb} MB)`;
};

window.adminUploadMusicTrack = async () => {
  if (!isCurrentUserAdmin()) return;
  const fileInp = $('adminMusicFileInp');
  const file = fileInp?.files?.[0];
  if (!file) { alert('Please select an audio file first.'); return; }
  const title = ($('adminMusicTitleInp')?.value || '').trim() || file.name.replace(/\.[^.]+$/, '').slice(0, 60);
  const artist = ($('adminMusicArtistInp')?.value || '').trim() || 'Quickgram Music';
  const btn = $('adminMusicUploadBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Uploading to Cloudflare...'; }
  try {
    const ext = (file.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp3';
    const safeName = `music-${Date.now()}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}.${ext}`;
    const cfUrl = await uploadToCloudflare(file, safeName);
    if (!cfUrl || !String(cfUrl).startsWith('http')) {
      throw Error('Cloudflare upload failed — no public URL returned.');
    }
    const trackId = 'music_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const trackDoc = {
      title,
      artist,
      creatorId: user.uid,
      creatorName: artist,
      creatorPhoto: '',
      audioUrl: cfUrl,
      audioData: cfUrl,
      isAdminTrack: true,
      source: 'cloudflare',
      usesCount: 0,
      createdAtMs: Date.now(),
      createdAt: serverTimestamp()
    };
    await setDoc(doc(db, 'audioTracks', trackId), trackDoc);
    adminMusicCache.unshift({ id: trackId, ...trackDoc });
    if (fileInp) fileInp.value = '';
    if (typeof window.qgToast === 'function') window.qgToast('Music uploaded to Cloudflare 🎵 ✓');
    renderAdminCommandCenterShell();
  } catch (e) {
    alert('Music upload failed: ' + e.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Upload to Cloudflare & Publish ☁️'; }
  }
};

window.adminDeleteMusicTrack = async trackId => {
  if (!isCurrentUserAdmin() || !trackId) return;
  if (!confirm('Remove this song from Quickgram Music Library?')) return;
  try {
    await deleteDoc(doc(db, 'audioTracks', trackId));
    adminMusicCache = adminMusicCache.filter(t => t.id !== trackId);
    window.stopSharedPostAndPreviewAudio();
    if (typeof window.qgToast === 'function') window.qgToast('Song deleted');
    renderAdminCommandCenterShell();
  } catch (e) { alert('Delete failed: ' + e.message); }
};

function renderAdminUpiTab(box, preserveFocus = false) {
  const curUpi = getQuickgramUpiId();
  const curQr = getQuickgramUpiQr();
  const approvedTotal = adminSubmissionsCache
    .filter(p => p.status === 'approved')
    .reduce((sum, p) => sum + Number(p.amountRupees || 0), 0);
  const qLower = (adminSearchQuery || '').trim().toLowerCase();
  const filteredSubs = adminSubmissionsCache.filter(p => {
    const st = p.status || 'pending';
    if (activeAdminUpiFilter !== 'all' && st !== activeAdminUpiFilter) return false;
    if (!qLower) return true;
    return (p.userName || '').toLowerCase().includes(qLower)
      || (p.utrNumber || '').toLowerCase().includes(qLower)
      || (p.referenceNote || '').toLowerCase().includes(qLower)
      || (p.uid || '').toLowerCase().includes(qLower);
  });

  const subsHtml = filteredSubs.length
    ? filteredSubs.map(p => {
        const st = p.status || 'pending';
        const stClass = st === 'approved' ? 'vip-st-ok' : (st === 'rejected' ? 'vip-st-ban' : 'vip-st-pend');
        const stLabel = st === 'approved' ? 'APPROVED ✓' : (st === 'rejected' ? 'REJECTED' : 'PENDING');
        const ts = p.createdAt?.seconds ? new Date(p.createdAt.seconds * 1000).toLocaleString() : 'Recent';
        const imgHtml = p.screenshotData ? `<div style="margin:8px 0"><img src="${p.screenshotData}" alt="Proof" style="max-width:100%;max-height:170px;border-radius:10px;border:1px solid rgba(212,175,55,0.28);cursor:pointer" onclick="this.style.maxHeight=this.style.maxHeight==='none'?'170px':'none'"></div>` : '';
        const actionRow = st === 'pending'
          ? `<div style="display:flex;gap:8px;margin-top:8px">
               <button type="button" class="vip-btn-emerald" style="flex:1" onclick="approveUtrSubmission('${esc(p.id)}', '${esc(p.uid)}', '${esc(p.planKey)}', ${Number(p.days || 30)}, '${esc(p.tierKey || 'starter_99')}')">Approve &amp; Activate ✓</button>
               <button type="button" class="vip-btn-ban" onclick="rejectUtrSubmission('${esc(p.id)}')">Reject ✕</button>
             </div>`
          : '';
        return `
          <div class="vip-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
              <div style="min-width:0">
                <b style="color:#fff;font-size:14px">${esc(p.userName || p.uid || 'User')}</b>
                <div class="vip-muted" style="margin-top:2px">₹${esc(p.amountRupees || 0)} • ${esc(p.planTitle || p.planKey || 'Verified Plan')}</div>
              </div>
              <span class="vip-status ${stClass}">${stLabel}</span>
            </div>
            <div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,0.35);border:1px solid rgba(255,255,255,0.08);font-size:12px">
              <div>UTR / Ref: <b style="color:#fceabb;font-family:monospace">${esc(p.utrNumber || 'N/A')}</b></div>
              ${p.upiIdUsed ? `<div class="vip-muted">Paid to: ${esc(p.upiIdUsed)}</div>` : ''}
              ${p.referenceNote ? `<div class="vip-muted">Note: ${esc(p.referenceNote)}</div>` : ''}
              <div class="vip-muted">${esc(ts)} • UID: ${esc((p.uid || '').slice(0, 12))}...</div>
            </div>
            ${imgHtml}
            ${actionRow}
          </div>
        `;
      }).join('')
    : `<div class="vip-card" style="text-align:center;padding:20px"><div class="vip-muted">No UPI submissions match "${esc(activeAdminUpiFilter)}".</div></div>`;

  if (!preserveFocus || !$('adminUpiListWrap')) {
    box.innerHTML = `
      <div class="vip-card">
        <div class="vip-card-title">
          <span>💳 Receiving UPI &amp; QR Setup</span>
          <span class="vip-status vip-st-gold">Revenue: ₹${approvedTotal.toLocaleString()}</span>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <input id="qgAdminUpiInput" class="vip-input" style="flex:1" value="${esc(curUpi)}" placeholder="yourname@upi">
          <button type="button" class="vip-btn-gold" onclick="saveQuickgramUpiSettings()">Save UPI</button>
        </div>
        <div style="display:flex;gap:8px;align-items:center;margin-top:8px">
          <label class="vip-btn-ghost" style="flex:1;cursor:pointer">
            📷 Upload / Change QR Code
            <input type="file" accept="image/*" class="hidden" onchange="handleAdminQrUpload(event)">
          </label>
          ${curQr ? `<button type="button" class="vip-btn-ban" onclick="clearAdminUpiQr()">Remove QR</button>` : ''}
        </div>
        <div id="qgAdminQrPreview" style="text-align:center;margin-top:10px">${curQr ? `<img src="${curQr}" alt="QR" style="width:120px;height:120px;object-fit:contain;background:#fff;padding:6px;border-radius:12px;border:2px solid rgba(212,175,55,0.5)">` : ''}</div>
      </div>

      <div class="vip-subpills">
        ${['all', 'pending', 'approved', 'rejected'].map(f => `<button type="button" class="vip-subpill ${activeAdminUpiFilter === f ? 'active' : ''}" onclick="setAdminUpiFilter('${f}')">${f[0].toUpperCase() + f.slice(1)}</button>`).join('')}
      </div>
      <input id="adminUpiSearchInp" class="vip-input" style="margin-bottom:10px" value="${esc(adminSearchQuery)}" placeholder="Search UTR number, name, note, or UID..." oninput="onAdminSearchInput(this.value)">
      <div id="adminUpiListWrap">${subsHtml}</div>
    `;
  } else {
    $('adminUpiListWrap').innerHTML = subsHtml;
  }
}

window.clearAdminUpiQr = async () => {
  if (!isCurrentUserAdmin()) return;
  try {
    localStorage.removeItem('qg_upi_qr');
    await setDoc(doc(db, 'appConfig', 'upi'), { upiId: getQuickgramUpiId(), qrData: '', updatedAt: serverTimestamp() }, { merge: true });
    if (typeof window.qgToast === 'function') window.qgToast('QR Code removed');
    renderAdminActiveTabContent();
  } catch (e) { alert(e.message); }
};

function renderAdminBadgesTab(box, preserveFocus = false) {
  const rows = getFilteredAdminUsers();
  const listHtml = rows.length
    ? rows.map(u => {
        const isV = isAccountBadgeActive(u);
        const uTier = getAccountVerifiedTier(u);
        const untilTxt = (u.verifiedUntil && u.verifiedUntil !== 'lifetime') ? new Date(Number(u.verifiedUntil)).toLocaleDateString() : (isV ? 'Lifetime' : '');
        const badgeTag = isV
          ? `${verifiedBadgeHtml(uTier, true, u.uid)} <span class="vip-status vip-st-gold">${esc(uTier === 'creator_699' ? 'Creator Pro' : 'Starter')} • ${esc(untilTxt)}</span>`
          : `<span class="vip-muted">Standard Account</span>`;
        const revokeBtn = isV ? `<button type="button" class="vip-btn-ban" onclick="adminRevokeVerification('${esc(u.uid)}')">Remove ✓</button>` : '';
        return `
          <div class="vip-card">
            <div class="vip-user-row">
              ${adminAvatarHtml(u)}
              <div style="min-width:0;flex:1">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                  <b style="color:#fff">${esc(u.displayName || 'Member')}</b>
                  ${u.username ? `<span class="vip-muted">@${esc(u.username)}</span>` : ''}
                </div>
                <div class="vip-muted" style="word-break:break-all;font-size:11px">UID: ${esc(u.uid)}</div>
                <div style="margin-top:4px;display:flex;align-items:center;gap:6px;flex-wrap:wrap">${badgeTag}</div>
              </div>
            </div>
            <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">
              <button type="button" class="vip-btn-ghost" style="flex:1" onclick="adminGrantFreeVerification('${esc(u.uid)}', 30, 'free_30d', 'starter_99')">Starter 30d ✓</button>
              <button type="button" class="vip-btn-pro" style="flex:1" onclick="adminGrantFreeVerification('${esc(u.uid)}', 365, 'creator_699_free', 'creator_699')">Creator Pro ✓</button>
              <button type="button" class="vip-btn-gold" style="flex:1" onclick="adminGrantFreeVerification('${esc(u.uid)}', 0, 'free_lifetime', 'creator_699')">Lifetime PRO 👑</button>
              ${revokeBtn}
            </div>
          </div>
        `;
      }).join('')
    : `<div class="vip-card" style="text-align:center;padding:20px"><div class="vip-muted">No matching users found.</div></div>`;

  if (!preserveFocus || !$('adminBadgesListWrap')) {
    box.innerHTML = `
      <input id="adminUserSearchInp" class="vip-input" style="margin-bottom:10px" value="${esc(adminSearchQuery)}" placeholder="Search user for Creator Pro / Verified badge..." oninput="onAdminSearchInput(this.value)">
      <div id="adminBadgesListWrap">${listHtml}</div>
    `;
  } else {
    $('adminBadgesListWrap').innerHTML = listHtml;
  }
}

function renderAdminBansTab(box, preserveFocus = false) {
  const rows = getFilteredAdminUsers().filter(u => activeAdminBanFilter === 'banned' ? isUserCurrentlyBanned(u) : true);
  const banDurations = [
    { days: 7, label: '7 Days' },
    { days: 60, label: '60 Days' },
    { days: 90, label: '90 Days' },
    { days: 365, label: '365 Days' },
    { days: 0, label: 'Permanent' }
  ];
  const listHtml = rows.length
    ? rows.map(u => {
        const isSelfOrAdmin = u.uid === user?.uid || u.uid === QUICKGRAM_ADMIN_UID || (u.email || '').toLowerCase() === 'dangerking0d@gmail.com';
        const isBanned = isUserCurrentlyBanned(u);
        const untilTxt = (u.bannedUntil && u.bannedUntil !== 'permanent')
          ? `Ends ${new Date(Number(u.bannedUntil)).toLocaleDateString()}`
          : 'Permanent';
        const durBadge = isBanned ? ` • ${esc(u.banDurationLabel || untilTxt)}${(u.bannedUntil && u.bannedUntil !== 'permanent') ? ' (' + untilTxt + ')' : ''}` : '';
        const promptOpen = adminBanPromptUid === u.uid && !isBanned;
        const reasonLine = isBanned
          ? `<div style="margin-top:6px;padding:7px 10px;border-radius:10px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);font-size:12px;color:#fca5a5">Reason: ${esc(u.banReason || 'Policy violation')}${durBadge}</div>`
          : '';
        const promptHtml = promptOpen
          ? `<div style="margin-top:10px;padding:11px;border-radius:12px;background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.35)">
               <div class="vip-muted" style="margin-bottom:6px;font-weight:700;color:#fca5a5">Select Ban Duration:</div>
               <div class="vip-subpills" style="margin-bottom:8px">
                 ${banDurations.map(d => `<button type="button" class="vip-subpill ${Number(adminBanDurationDays) === d.days ? 'active' : ''}" onclick="setAdminBanDuration(${d.days})">${d.label}</button>`).join('')}
               </div>
               <div class="vip-muted" style="margin-bottom:6px;font-weight:700;color:#d7d2c4">Reason:</div>
               <div class="vip-subpills" style="margin-bottom:6px">
                 ${['Fake / Spam Account', 'Abuse / Harassment', 'Payment Fraud'].map(r => `<button type="button" class="vip-subpill" onclick="const inp=$('adminBanReasonInp');if(inp)inp.value='${r}'">${r}</button>`).join('')}
               </div>
               <input id="adminBanReasonInp" class="vip-input" placeholder="Enter ban reason..." style="margin-bottom:8px">
               <div style="display:flex;gap:8px">
                 <button type="button" class="vip-btn-ghost" style="flex:1" onclick="toggleAdminBanPrompt('')">Cancel</button>
                 <button type="button" class="vip-btn-ban" style="flex:1" onclick="adminBanUser('${esc(u.uid)}')">Ban (${adminBanDurationDays > 0 ? adminBanDurationDays + 'd' : 'Permanent'}) 🚫</button>
               </div>
             </div>`
          : '';
        const actionBtn = isSelfOrAdmin
          ? `<span class="vip-status vip-st-gold">ADMIN PROTECTED</span>`
          : (isBanned
              ? `<button type="button" class="vip-btn-emerald" onclick="adminUnbanUser('${esc(u.uid)}')">Unban ID ✓</button>`
              : `<button type="button" class="vip-btn-ban" onclick="toggleAdminBanPrompt('${esc(u.uid)}')">Ban ID 🚫</button>`);
        return `
          <div class="vip-card">
            <div class="vip-user-row">
              ${adminAvatarHtml(u)}
              <div style="min-width:0;flex:1">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                  <b style="color:#fff">${esc(u.displayName || 'Member')}</b>
                  <span class="vip-status ${isBanned ? 'vip-st-ban' : 'vip-st-ok'}">${isBanned ? 'BANNED' : 'ACTIVE'}</span>
                </div>
                <div class="vip-muted">${u.username ? '@' + esc(u.username) + ' • ' : ''}${esc(u.email || u.uid)}</div>
              </div>
              ${actionBtn}
            </div>
            ${reasonLine}
            ${promptHtml}
          </div>
        `;
      }).join('')
    : `<div class="vip-card" style="text-align:center;padding:20px"><div class="vip-muted">No ${activeAdminBanFilter === 'banned' ? 'banned' : 'matching'} users found.</div></div>`;

  if (!preserveFocus || !$('adminBansListWrap')) {
    box.innerHTML = `
      <div class="vip-subpills">
        <button type="button" class="vip-subpill ${activeAdminBanFilter === 'all' ? 'active' : ''}" onclick="setAdminBanFilter('all')">All Users</button>
        <button type="button" class="vip-subpill ${activeAdminBanFilter === 'banned' ? 'active' : ''}" onclick="setAdminBanFilter('banned')">Banned Only</button>
      </div>
      <input id="adminBanSearchInp" class="vip-input" style="margin-bottom:10px" value="${esc(adminSearchQuery)}" placeholder="Search user to Ban or Unban..." oninput="onAdminSearchInput(this.value)">
      <div id="adminBansListWrap">${listHtml}</div>
    `;
  } else {
    $('adminBansListWrap').innerHTML = listHtml;
  }
}

window.setAdminBanDuration = days => {
  adminBanDurationDays = Number(days || 0);
  const typedReason = $('adminBanReasonInp')?.value || '';
  renderAdminActiveTabContent();
  if (typedReason && $('adminBanReasonInp')) $('adminBanReasonInp').value = typedReason;
};

window.toggleAdminBanPrompt = uid => {
  adminBanPromptUid = (adminBanPromptUid === uid) ? '' : uid;
  if (adminBanPromptUid) adminBanDurationDays = 7;
  renderAdminActiveTabContent();
};

window.adminBanUser = async targetUid => {
  if (!isCurrentUserAdmin() || !targetUid) return;
  if (targetUid === user?.uid || targetUid === QUICKGRAM_ADMIN_UID) {
    alert('Admin account cannot be banned.');
    return;
  }
  const reason = ($('adminBanReasonInp')?.value || '').trim() || 'Violated Quickgram community guidelines';
  const durDays = Number(adminBanDurationDays || 0);
  const bannedUntil = durDays > 0 ? (Date.now() + durDays * 24 * 60 * 60 * 1000) : 'permanent';
  const banDurationLabel = durDays > 0 ? `${durDays} Days` : 'Permanent';
  try {
    const patch = {
      isBanned: true,
      banReason: reason,
      banDurationDays: durDays,
      banDurationLabel,
      bannedUntil,
      bannedAt: Date.now(),
      bannedBy: user.uid,
      isOnline: false
    };
    await updateDoc(doc(db, 'users', targetUid), patch);
    adminBanPromptUid = '';
    const idx = adminUsersCache.findIndex(u => u.uid === targetUid);
    if (idx !== -1) Object.assign(adminUsersCache[idx], patch);
    if (typeof window.qgToast === 'function') window.qgToast(`User ID banned (${banDurationLabel}) 🚫`);
    renderAdminCommandCenterShell();
  } catch (e) { alert('Ban failed: ' + e.message); }
};

window.adminUnbanUser = async targetUid => {
  if (!isCurrentUserAdmin() || !targetUid) return;
  try {
    const patch = {
      isBanned: false,
      banReason: '',
      banDurationDays: 0,
      banDurationLabel: '',
      bannedUntil: 0,
      unbannedAt: Date.now()
    };
    await updateDoc(doc(db, 'users', targetUid), patch);
    const idx = adminUsersCache.findIndex(u => u.uid === targetUid);
    if (idx !== -1) Object.assign(adminUsersCache[idx], patch);
    if (typeof window.qgToast === 'function') window.qgToast('User ID unbanned ✓');
    renderAdminCommandCenterShell();
  } catch (e) { alert('Unban failed: ' + e.message); }
};

function renderAdminProfilesTab(box, preserveFocus = false) {
  if (adminEditingProfileUid) {
    const u = adminUsersCache.find(x => x.uid === adminEditingProfileUid);
    if (!u) {
      adminEditingProfileUid = '';
    } else {
      const previewPhoto = adminEditingPhotoData === '' ? '' : (adminEditingPhotoData || u.photoURL || '');
      const ch = esc((u.displayName || u.username || 'Q').trim()[0]?.toUpperCase() || 'Q');
      const avMarkup = previewPhoto
        ? `<img src="${esc(previewPhoto)}" alt="${ch}" style="width:100%;height:100%;object-fit:cover;display:block">`
        : ch;
      box.innerHTML = `
        <div class="vip-card">
          <div class="vip-card-title">
            <span>✏️ Editing User Profile</span>
            <button type="button" class="vip-btn-ghost" onclick="closeAdminProfileEditor()">← Back to List</button>
          </div>
          <div class="vip-muted" style="margin-bottom:12px;word-break:break-all">UID: ${esc(u.uid)} ${u.email ? '• ' + esc(u.email) : ''}</div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-bottom:14px">
            <div id="adminEditAvatarPreview" style="width:78px;height:78px;border-radius:50%;overflow:hidden;border:2px solid #d4af37;background:linear-gradient(135deg,#3b2d10,#151720);color:#fceabb;display:grid;place-items:center;font-size:28px;font-weight:900">${avMarkup}</div>
            <div style="display:flex;gap:8px">
              <label class="vip-btn-gold" style="cursor:pointer">
                📷 Change Photo
                <input type="file" id="adminTargetPhotoInp" accept="image/*" class="hidden" onchange="handleAdminTargetPhoto(event)">
              </label>
              <button type="button" class="vip-btn-ghost" onclick="removeAdminTargetPhoto()">Remove Photo</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:9px">
            <div>
              <div class="vip-muted" style="margin-bottom:4px">Display Name</div>
              <input id="adminEditNameInp" class="vip-input" value="${esc(u.displayName || '')}" maxlength="40" placeholder="Full Name">
            </div>
            <div>
              <div class="vip-muted" style="margin-bottom:4px">Username</div>
              <input id="adminEditUnameInp" class="vip-input" value="${esc(u.username || '')}" maxlength="30" placeholder="username">
            </div>
            <div>
              <div class="vip-muted" style="margin-bottom:4px">Bio</div>
              <textarea id="adminEditBioInp" class="vip-input" rows="2" maxlength="150" placeholder="Bio">${esc(u.bio || '')}</textarea>
            </div>
            <div>
              <div class="vip-muted" style="margin-bottom:4px">Website / Link</div>
              <input id="adminEditLinkInp" class="vip-input" value="${esc(u.website || '')}" maxlength="120" placeholder="https://...">
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <div>
                <div class="vip-muted" style="margin-bottom:4px">Pronouns</div>
                <input id="adminEditPronounsInp" class="vip-input" value="${esc(u.pronouns || '')}" maxlength="25" placeholder="he/him">
              </div>
              <div>
                <div class="vip-muted" style="margin-bottom:4px">Privacy</div>
                <select id="adminEditPrivacyInp" class="vip-input">
                  <option value="private" ${u.isPrivate !== false ? 'selected' : ''}>Private</option>
                  <option value="public" ${u.isPrivate === false ? 'selected' : ''}>Public</option>
                </select>
              </div>
            </div>
            <button id="adminSaveProfileBtn" type="button" class="vip-btn-gold" style="width:100%;padding:12px;font-size:13.5px;margin-top:4px" onclick="adminSaveUserProfile('${esc(u.uid)}')">Save Profile Changes ✓</button>
          </div>
        </div>
      `;
      return;
    }
  }

  const rows = getFilteredAdminUsers();
  const listHtml = rows.length
    ? rows.map(u => `
        <div class="vip-card">
          <div class="vip-user-row">
            ${adminAvatarHtml(u)}
            <div style="min-width:0;flex:1">
              <b style="color:#fff">${esc(u.displayName || 'Member')}</b>
              <div class="vip-muted">${u.username ? '@' + esc(u.username) + ' • ' : ''}${esc((u.bio || 'No bio').slice(0, 42))}</div>
            </div>
            <button type="button" class="vip-btn-gold" onclick="openAdminEditUserProfile('${esc(u.uid)}')">Edit ✏️</button>
          </div>
        </div>
      `).join('')
    : `<div class="vip-card" style="text-align:center;padding:20px"><div class="vip-muted">No matching users found.</div></div>`;

  if (!preserveFocus || !$('adminProfilesListWrap')) {
    box.innerHTML = `
      <input id="adminProfileSearchInp" class="vip-input" style="margin-bottom:10px" value="${esc(adminSearchQuery)}" placeholder="Search user to edit Name, Username, Bio or Photo..." oninput="onAdminSearchInput(this.value)">
      <div id="adminProfilesListWrap">${listHtml}</div>
    `;
  } else {
    $('adminProfilesListWrap').innerHTML = listHtml;
  }
}

window.openAdminEditUserProfile = targetUid => {
  adminEditingProfileUid = targetUid || '';
  adminEditingPhotoData = null;
  renderAdminActiveTabContent();
};

window.closeAdminProfileEditor = () => {
  adminEditingProfileUid = '';
  adminEditingPhotoData = null;
  renderAdminActiveTabContent();
};

window.handleAdminTargetPhoto = event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  compressImage(file, 600, 0.9, dataUrl => {
    adminEditingPhotoData = dataUrl;
    const prev = $('adminEditAvatarPreview');
    if (prev) prev.innerHTML = `<img src="${dataUrl}" alt="Avatar" style="width:100%;height:100%;object-fit:cover;display:block">`;
  });
};

window.removeAdminTargetPhoto = () => {
  adminEditingPhotoData = '';
  const u = adminUsersCache.find(x => x.uid === adminEditingProfileUid);
  const ch = esc((u?.displayName || u?.username || 'Q').trim()[0]?.toUpperCase() || 'Q');
  const prev = $('adminEditAvatarPreview');
  if (prev) prev.innerHTML = ch;
};

window.adminSaveUserProfile = async targetUid => {
  if (!isCurrentUserAdmin() || !targetUid) return;
  const newName = ($('adminEditNameInp')?.value || '').trim();
  const newUname = ($('adminEditUnameInp')?.value || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  const newBio = ($('adminEditBioInp')?.value || '').trim();
  const newLink = ($('adminEditLinkInp')?.value || '').trim();
  const newPronouns = ($('adminEditPronounsInp')?.value || '').trim();
  const isPrivate = ($('adminEditPrivacyInp')?.value || 'private') === 'private';

  if (newName.length < 2) { alert('Name must be at least 2 characters.'); return; }
  if (newUname.length < 3) { alert('Username must be at least 3 characters.'); return; }

  const btn = $('adminSaveProfileBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }
  try {
    const targetDoc = await getDoc(doc(db, 'users', targetUid));
    const curData = targetDoc.exists() ? (targetDoc.data() || {}) : {};
    if (curData.username !== newUname) {
      const unameSnap = await getDocs(query(collection(db, 'users'), where('username', '==', newUname), limit(1)));
      if (!unameSnap.empty && unameSnap.docs[0].id !== targetUid) {
        throw Error('Username @' + newUname + ' is already taken.');
      }
    }
    const patch = {
      displayName: newName,
      username: newUname,
      bio: newBio,
      website: newLink,
      pronouns: newPronouns,
      isPrivate
    };
    if (adminEditingPhotoData !== null) patch.photoURL = adminEditingPhotoData;

    await updateDoc(doc(db, 'users', targetUid), patch);
    const idx = adminUsersCache.findIndex(x => x.uid === targetUid);
    if (idx !== -1) Object.assign(adminUsersCache[idx], patch);
    adminEditingProfileUid = '';
    adminEditingPhotoData = null;
    if (typeof window.qgToast === 'function') window.qgToast('User profile updated ✓');
    renderAdminCommandCenterShell();
    if (targetUid === user?.uid) await loadProfile();
  } catch (e) {
    alert('Profile update failed: ' + e.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Save Profile Changes ✓'; }
  }
};

window.renderAdminPendingUtrSubmissions = async () => {
  await refreshAdminCommandCenter();
};

window.approveUtrSubmission = async (subId, targetUid, planKey, days, tierKey) => {
  if (!isCurrentUserAdmin() || !targetUid) return;
  try {
    const isCreatorPro = tierKey === 'creator_699';
    const isIntro99 = !isCreatorPro && planKey === 'starter_99_intro';
    const untilMs = Date.now() + Number(days || 30) * 24 * 60 * 60 * 1000;
    await updateDoc(doc(db, 'users', targetUid), {
      isVerified: true,
      verifiedTier: tierKey,
      verifiedUntil: untilMs,
      verifiedPlan: planKey,
      starterIntroUsed: isIntro99 ? true : (planKey === 'starter_300_renewal' ? true : false),
      creatorReachBoost: isCreatorPro,
      unlimitedScheduling: isCreatorPro,
      proInsightsEnabled: isCreatorPro,
      lastPaymentStatus: 'approved'
    });
    await updateDoc(doc(db, 'paymentSubmissions', subId), { status: 'approved', reviewedAt: Date.now() });
    verifiedUsersCache.set(targetUid, true);
    verifiedTierCache.set(targetUid, tierKey);
    if (typeof window.qgToast === 'function') window.qgToast('✓ Plan approved & activated!');
    await refreshAdminCommandCenter();
  } catch (e) {
    alert(e.message);
  }
};

window.rejectUtrSubmission = async subId => {
  if (!isCurrentUserAdmin() || !subId) return;
  try {
    await updateDoc(doc(db, 'paymentSubmissions', subId), { status: 'rejected', reviewedAt: Date.now() });
    if (typeof window.qgToast === 'function') window.qgToast('Submission rejected');
    await refreshAdminCommandCenter();
  } catch (e) { alert(e.message); }
};

window.openPrioritySupportChat = async () => {
  if (!user) return;
  if (isCurrentUserAdmin()) {
    switchInboxTab('primary');
    go('inbox');
    return;
  }
  let d = currentUserPlanData;
  try {
    const s = await getDoc(doc(db, 'users', user.uid));
    if (s.exists()) d = s.data() || {};
  } catch (_) {}
  if (!hasCreatorProAccess(d)) {
    if (typeof window.qgToast === 'function') window.qgToast('Priority VIP Support is exclusive to Creator Pro ⚡');
    openVerifiedPlansModal();
    return;
  }
  openChat(QUICKGRAM_ADMIN_UID, 'Quickgram VIP Support (Admin)');
};

window.openProInsightsModal = async () => {
  if (!user) return;
  let d = currentUserPlanData;
  try {
    const s = await getDoc(doc(db, 'users', user.uid));
    if (s.exists()) d = s.data() || {};
  } catch (_) {}
  if (!hasCreatorProAccess(d)) {
    $('verifiedPlansBody').innerHTML = `
      <div class="card" style="margin:0 0 12px;padding:18px;text-align:center">
        <div style="font-size:38px;margin-bottom:8px">📊</div>
        <b style="font-size:16px">Creator Pro Insights & Analytics</b>
        <p class="muted small" style="margin:8px 0 14px">Unlock real-time reach, engagement rate, top performing posts & best posting times with Creator Pro Verified.</p>
        <button type="button" class="btn" style="background:linear-gradient(90deg,#0095f6,#833ab4)" onclick="openVerifiedPlansModal()">Upgrade to Creator Pro — ₹699</button>
      </div>`;
    $('verifiedPlansModal')?.classList.add('show');
    return;
  }

  $('verifiedPlansBody').innerHTML = '<div class="muted small" style="text-align:center;padding:24px">Calculating real-time analytics...</div>';
  $('verifiedPlansModal')?.classList.add('show');
  try {
    const [postsSnap, reelsSnap, folSnap] = await Promise.all([
      getDocs(query(collection(db, 'posts'), where('authorId', '==', user.uid), limit(50))),
      getDocs(query(collection(db, 'reels'), where('authorId', '==', user.uid), limit(50))),
      getDocs(collection(db, 'users', user.uid, 'followers'))
    ]);
    const posts = postsSnap.docs.map(x => ({ id: x.id, kind: 'Post', ...x.data() }));
    const reels = reelsSnap.docs.map(x => ({ id: x.id, kind: 'Reel', ...x.data() }));
    const allItems = [...posts, ...reels];
    const totalLikes = allItems.reduce((sum, it) => sum + Number(it.likeCount || 0), 0);
    const totalShares = allItems.reduce((sum, it) => sum + Number(it.shareCount || 0) + Number(it.repostCount || 0), 0);
    const estReach = Math.max(folSnap.size * 3, allItems.length * 45 + totalLikes * 7 + totalShares * 14);
    const engRate = estReach > 0 ? (((totalLikes + totalShares) / estReach) * 100).toFixed(1) : '0.0';
    const topItem = allItems.slice().sort((a, b) => (Number(b.likeCount || 0) + Number(b.shareCount || 0)) - (Number(a.likeCount || 0) + Number(a.shareCount || 0)))[0];
    const boostStatus = d.creatorReachBoost || isCurrentUserAdmin() ? '🚀 Reach Boost Active' : 'Standard';

    $('verifiedPlansBody').innerHTML = `
      <div class="card" style="margin:0 0 10px;padding:12px;background:linear-gradient(135deg,rgba(0,149,246,0.12),rgba(131,58,180,0.12))">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b>📊 Professional Dashboard</b>
          <span class="qg-plan-badge-pro">${boostStatus}</span>
        </div>
        <div class="xs muted" style="margin-top:4px">Real-time account performance & creator growth metrics</div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
        <div class="qg-plan-card" style="margin:0;text-align:center"><b style="font-size:20px;color:#0095f6">${estReach.toLocaleString()}</b><div class="xs muted">Accounts Reached</div></div>
        <div class="qg-plan-card" style="margin:0;text-align:center"><b style="font-size:20px;color:#ff3040">${engRate}%</b><div class="xs muted">Engagement Rate</div></div>
        <div class="qg-plan-card" style="margin:0;text-align:center"><b style="font-size:18px">${totalLikes} ❤️</b><div class="xs muted">Total Likes (${posts.length}P • ${reels.length}R)</div></div>
        <div class="qg-plan-card" style="margin:0;text-align:center"><b style="font-size:18px">${folSnap.size} 👥</b><div class="xs muted">Followers • ${totalShares} Shares</div></div>
      </div>
      <div class="qg-plan-card" style="margin-bottom:10px">
        <b class="small">🏆 Top Performing Content</b>
        <div class="xs muted" style="margin-top:4px">${topItem ? `${topItem.kind}: "${esc((topItem.caption || 'Media').slice(0, 60))}" • ${topItem.likeCount || 0} likes` : 'Share posts or reels to see top performance'}</div>
      </div>
      <div class="qg-plan-card" style="margin-bottom:0">
        <b class="small">⏰ Best Time to Post</b>
        <div class="xs muted" style="margin-top:4px">Peak audience activity: <b>7:00 PM – 9:30 PM IST</b> (Reels earn 2.4× higher Explore reach with Creator Pro)</div>
      </div>
    `;
  } catch (e) {
    $('verifiedPlansBody').innerHTML = `<div class="muted small" style="padding:16px">${esc(e.message)}</div>`;
  }
};
window.qgOpenInsights = window.openProInsightsModal;

window.openAdminVerificationPanel = async (searchQ = '', tab = 'upi') => {
  if (!isCurrentUserAdmin()) {
    alert(`Admin access is restricted.`);
    return;
  }
  activeAdminTab = tab || activeAdminTab || 'upi';
  adminSearchQuery = searchQ || '';
  adminEditingProfileUid = '';
  adminEditingPhotoData = null;
  adminBanPromptUid = '';
  $('adminVerificationBody').innerHTML = '<div style="text-align:center;padding:36px;color:#d4af37;font-weight:700">Loading Royal VIP Command Center...</div>';
  $('adminVerificationModal')?.classList.add('show');
  await refreshAdminCommandCenter();
};

window.renderAdminVerificationUsers = async (filterTxt = '') => {
  adminSearchQuery = filterTxt || '';
  renderAdminActiveTabContent();
};

window.adminGrantFreeVerification = async (targetUid, days, planLabel, tierKey = 'starter_99') => {
  if (!isCurrentUserAdmin()) {
    alert(`Only admin can grant free verification.`);
    return;
  }
  try {
    const isCreatorPro = tierKey === 'creator_699' || String(planLabel).includes('creator') || String(planLabel).includes('lifetime');
    const finalTier = isCreatorPro ? 'creator_699' : 'starter_99';
    const untilVal = (Number(days) > 0) ? (Date.now() + Number(days) * 24 * 60 * 60 * 1000) : 'lifetime';
    const patch = {
      isVerified: true,
      verifiedTier: finalTier,
      verifiedUntil: untilVal,
      verifiedPlan: planLabel,
      creatorReachBoost: isCreatorPro,
      unlimitedScheduling: isCreatorPro,
      proInsightsEnabled: isCreatorPro
    };
    await updateDoc(doc(db, 'users', targetUid), patch);
    verifiedUsersCache.set(targetUid, true);
    verifiedTierCache.set(targetUid, finalTier);
    const idx = adminUsersCache.findIndex(x => x.uid === targetUid);
    if (idx !== -1) Object.assign(adminUsersCache[idx], patch);
    if (typeof window.qgToast === 'function') window.qgToast(`✓ ${isCreatorPro ? 'Creator Pro ✓ PRO' : 'Starter Verified ✓'} granted!`);
    renderAdminCommandCenterShell();
    if (targetUid === user?.uid) await loadProfile();
  } catch (e) {
    alert('Failed to update verification: ' + e.message);
  }
};

window.adminRevokeVerification = async targetUid => {
  if (!isCurrentUserAdmin()) return;
  try {
    const patch = {
      isVerified: false,
      verifiedTier: '',
      verifiedUntil: 0,
      verifiedPlan: '',
      creatorReachBoost: false,
      unlimitedScheduling: false,
      proInsightsEnabled: false
    };
    await updateDoc(doc(db, 'users', targetUid), patch);
    verifiedUsersCache.set(targetUid, false);
    verifiedTierCache.set(targetUid, '');
    const idx = adminUsersCache.findIndex(x => x.uid === targetUid);
    if (idx !== -1) Object.assign(adminUsersCache[idx], patch);
    if (typeof window.qgToast === 'function') window.qgToast('Verification badge removed');
    renderAdminCommandCenterShell();
    if (targetUid === user?.uid) await loadProfile();
  } catch (e) {
    alert('Failed to revoke verification: ' + e.message);
  }
};


window.triggerHeartBurst = el => {
  const h = document.createElement('div');
  h.className = 'heart-burst';
  h.textContent = '❤️';
  el.appendChild(h);
  setTimeout(() => h.remove(), 700);
};

window.toggleChatHeart = async (msgId, currentLiked) => {
  if (!activeChatId) return;
  try {
    await updateDoc(doc(db, 'chats', activeChatId, 'messages', msgId), { liked: !currentLiked });
  } catch (_) {}
};

// Reels / Short Videos + Creator Audio System
let selectedReelData = '', selectedReelType = '';
let selectedReelAudioId = '', selectedReelAudioUrl = '', selectedReelAudioCreator = '';
window.reelsGlobalUnmuted = true;
let activeAudioPreviewEl = null;

function stopAudioPreviewEl() {
  if (activeAudioPreviewEl) {
    try { activeAudioPreviewEl.pause(); activeAudioPreviewEl.currentTime = 0; } catch (_) {}
    activeAudioPreviewEl = null;
  }
}

window.closeAudioTrackModal = () => {
  stopAudioPreviewEl();
  $('audioTrackModal')?.classList.remove('show');
};

window.syncManualReelAudioTitle = val => {
  const clean = (val || '').trim() || 'Original Audio';
  if (!selectedReelAudioUrl) {
    selectedReelAudioId = '';
    selectedReelAudioCreator = '';
  }
  const badge = $('reelPickedAudioBadge');
  if (badge) badge.textContent = `Track: ${clean}`;
  if ($('rsTimelineAudioLbl')) $('rsTimelineAudioLbl').textContent = clean;
};

window.handleReelAudioFileSelect = event => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (file.size > 1.5 * 1024 * 1024) {
    alert('Audio file must be under 1.5 MB (around 30 seconds MP3/M4A).');
    event.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = async e => {
    selectedReelAudioUrl = e.target.result;
    const trackTitle = file.name.replace(/\.[^.]+$/, '').slice(0, 48) || 'Original Song';
    $('reelAudioInput').value = trackTitle;
    selectedReelAudioId = 'track_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    selectedReelAudioCreator = user?.displayName || 'Creator';
    const badge = $('reelPickedAudioBadge');
    if (badge) badge.textContent = `Track: ${trackTitle}`;
    if ($('rsTimelineAudioLbl')) $('rsTimelineAudioLbl').textContent = trackTitle;
    if (reelStudioState.mode === 'reel' && selectedReelType === 'video') {
      reelStudioState.muteOriginalAudio = true;
      syncStudioAudioAndVideoMute();
    }
    try {
      const me = await getDoc(doc(db, 'users', user.uid));
      const md = me.data() || {};
      await setDoc(doc(db, 'audioTracks', selectedReelAudioId), {
        title: trackTitle,
        creatorId: user.uid,
        creatorName: md.displayName || user.displayName || 'Creator',
        creatorPhoto: md.photoURL || user.photoURL || '',
        audioData: selectedReelAudioUrl,
        usesCount: 0,
        createdAt: serverTimestamp()
      });
    } catch (_) {}
  };
  reader.readAsDataURL(file);
};

let musicPickerTargetMode = 'reel';

window.openReelSoundLibraryPicker = async (targetMode = 'reel') => {
  musicPickerTargetMode = targetMode || 'reel';
  window.stopSharedPostAndPreviewAudio();
  $('reelAudioPickerModal').classList.add('show');
  await renderReelSoundLibraryList('');
};

window.renderReelSoundLibraryList = async (filterTxt = '') => {
  const box = $('reelSoundLibraryList');
  if (!box) return;
  box.innerHTML = '<div class="muted small" style="padding:12px">Loading uploaded music library...</div>';
  const qLower = (filterTxt || '').trim().toLowerCase();
  try {
    const items = rankTracksPersonalizedForUser(await fetchQuickgramMusicLibrary());
    const filtered = qLower
      ? items.filter(it => it.title.toLowerCase().includes(qLower) || (it.artist || '').toLowerCase().includes(qLower))
      : items;

    if (!filtered.length) {
      box.innerHTML = '<div class="muted small" style="padding:16px;text-align:center">No uploaded songs found yet. Admin can upload songs in the Admin Music tab!</div>';
      return;
    }

    const renderReelMusicRow = (it, isSug = false) => {
      const safeId = esc(it.audioId).replace(/'/g, "\\'");
      const safeTitle = esc(it.title).replace(/'/g, "\\'");
      const safeCreator = esc(it.artist || 'Quickgram Music').replace(/'/g, "\\'");
      const safeUrl = esc(it.audioUrl || '').replace(/'/g, "\\'");
      const previewBtn = it.audioUrl
        ? `<button type="button" class="btn2" style="padding:6px 10px;margin-right:6px" onclick="event.stopPropagation();recordMusicTasteSignal('${safeId}','${safeTitle}','${safeCreator}',1);toggleSharedAudioPreview('${safeUrl}', this)">▶</button>`
        : '';
      return `
        <div class="row" style="cursor:pointer;border-bottom:1px solid var(--line);gap:8px" onclick="recordMusicTasteSignal('${safeId}','${safeTitle}','${safeCreator}',3);pickLibraryAudioForReel('${safeId}', '${safeTitle}', '${safeCreator}', '${safeUrl}')">
          <div style="min-width:0;flex:1">
            <b>${isSug ? '✨' : '🎵'} ${esc(it.title)}</b>
            <div class="muted small">${esc(it.artist || 'Quickgram Music')}</div>
          </div>
          <div style="display:flex;align-items:center;flex-shrink:0">
            ${previewBtn}
            <button type="button" class="btn2" style="padding:6px 12px">Select</button>
          </div>
        </div>
      `;
    };

    if (qLower) {
      box.innerHTML = filtered.map(it => renderReelMusicRow(it, false)).join('');
    } else {
      const sug = filtered.slice(0, Math.min(4, filtered.length));
      const sugIds = new Set(sug.map(x => x.audioId));
      const rest = filtered.filter(x => !sugIds.has(x.audioId));
      let html = `<div class="xs" style="color:var(--blue);font-weight:800;padding:6px 2px 2px">✨ Suggested For You</div>`;
      html += sug.map(it => renderReelMusicRow(it, true)).join('');
      if (rest.length) {
        html += `<div class="xs muted" style="font-weight:700;padding:10px 2px 2px">🎵 All Uploaded Songs</div>`;
        html += rest.map(it => renderReelMusicRow(it, false)).join('');
      }
      box.innerHTML = html;
    }
  } catch (e) {
    box.innerHTML = `<div class="muted small" style="padding:12px">${esc(e.message)}</div>`;
  }
};

window.pickLibraryAudioForReel = async (audioId, title, creatorName, directUrl = '') => {
  window.stopSharedPostAndPreviewAudio();
  let resolvedUrl = directUrl || '';
  if (!resolvedUrl && audioId) {
    try {
      const tDoc = await getDoc(doc(db, 'audioTracks', audioId));
      if (tDoc.exists()) resolvedUrl = tDoc.data().audioUrl || tDoc.data().audioData || '';
    } catch (_) {}
  }

  $('reelAudioPickerModal')?.classList.remove('show');
  openMusicClipWindow({
    audioId,
    title: title || 'Song',
    artist: creatorName || 'Quickgram Music',
    url: resolvedUrl,
    defaultDur: 30,
    startSec: 0,
    onConfirm: ({ startSec, clipSec }) => {
      if (musicPickerTargetMode === 'post') {
        selectedPostMusic = { id: audioId || '', title: title || 'Song', artist: creatorName || '', url: resolvedUrl || '', startSec, durSec: clipSec };
        if ($('postPickedMusicLbl')) $('postPickedMusicLbl').textContent = `${title} (${fmtMmSs(startSec)}–${fmtMmSs(startSec + clipSec)})`;
        $('postMusicClearBtn')?.classList.remove('hidden');
        if (typeof window.qgToast === 'function') window.qgToast(`Added music clip: ${title} 🎵`);
        return;
      }
      selectedReelAudioId = audioId;
      selectedReelAudioCreator = creatorName;
      selectedReelAudioUrl = resolvedUrl;
      selectedReelAudioStartSec = startSec;
      selectedReelAudioDurSec = clipSec;
      if ($('reelAudioInput')) $('reelAudioInput').value = title;
      const badge = $('reelPickedAudioBadge');
      if (badge) badge.textContent = `🎵 ${title} (${fmtMmSs(startSec)}–${fmtMmSs(startSec + clipSec)})`;
      if ($('rsTimelineAudioLbl')) $('rsTimelineAudioLbl').textContent = `${title} (${clipSec}s)`;
      if (reelStudioState.mode === 'reel' && selectedReelType === 'video' && resolvedUrl) {
        reelStudioState.muteOriginalAudio = true;
        syncStudioAudioAndVideoMute();
      }
    }
  });
};

window.openAudioTrackPage = async (audioId, audioTitle, authorName, authorPhoto = '', sourceReelId = '') => {
  stopAllReelsAudio();
  stopAudioPreviewEl();
  const modal = $('audioTrackModal');
  const body = $('audioTrackModalBody');
  if (!modal || !body) return;
  modal.classList.add('show');
  body.innerHTML = '<div class="muted small" style="padding:20px;text-align:center">Loading reels using this audio...</div>';

  try {
    let trackAudioData = '';
    if (audioId) {
      try {
        const tSnap = await getDoc(doc(db, 'audioTracks', audioId));
        if (tSnap.exists()) trackAudioData = tSnap.data().audioData || '';
      } catch (_) {}
    }

    const snap = await getDocs(query(collection(db, 'reels'), limit(60)));
    const matchingReels = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter(r => !blockedSet.has(r.authorId))
      .filter(r => {
        if (audioId && r.audioId === audioId) return true;
        if (sourceReelId && r.id === sourceReelId) return true;
        return (r.audio || '').trim().toLowerCase() === (audioTitle || '').trim().toLowerCase();
      })
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

    if (!trackAudioData) {
      const withData = matchingReels.find(r => r.audioData);
      if (withData) trackAudioData = withData.audioData;
    }

    const artHtml = authorPhoto ? `<img src="${authorPhoto}" alt="Audio">` : '🎵';
    const previewBtnHtml = trackAudioData
      ? `<button type="button" class="btn2" id="audioModalPlayBtn" onclick="toggleAudioModalPreview()">▶ Preview Track</button>`
      : '';

    const gridHtml = matchingReels.length
      ? matchingReels.map(r => {
          const media = r.mediaType === 'video'
            ? `<video src="${r.mediaData}" muted playsinline preload="metadata"></video>`
            : `<img src="${r.mediaData}" alt="Reel">`;
          return `<div class="audio-reel-thumb" onclick="closeAudioTrackModal();jumpToReelCard('${r.id}')">
            ${media}
            <div class="audio-reel-views">▶ ${r.likeCount || 0}</div>
          </div>`;
        }).join('')
      : '<div class="muted small" style="grid-column:1/-1;text-align:center;padding:18px">No reels yet on this audio. Be the first!</div>';

    body.innerHTML = `
      <div class="audio-track-hdr">
        <div class="audio-track-art">${artHtml}</div>
        <div style="flex:1;min-width:0">
          <b style="font-size:16px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(audioTitle || 'Original Audio')}</b>
          <div class="muted small" style="margin:3px 0">Original audio by <b>${esc(authorName || 'Creator')}</b></div>
          <div class="xs muted">${matchingReels.length} ${matchingReels.length === 1 ? 'reel' : 'reels'}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:12px">
        ${previewBtnHtml}
        <button type="button" class="btn" style="flex:1" onclick="useAudioForNewReel('${esc(audioId || ('reel_audio_' + sourceReelId)).replace(/'/g, "\\'")}', '${esc(audioTitle || 'Original Audio').replace(/'/g, "\\'")}', '${esc(authorName || 'Creator').replace(/'/g, "\\'")}')">🎵 Use Audio</button>
      </div>
      <div class="audio-reels-grid">${gridHtml}</div>
    `;

    if (trackAudioData) {
      activeAudioPreviewEl = new Audio(trackAudioData);
      activeAudioPreviewEl.loop = true;
    }
  } catch (e) {
    body.innerHTML = `<div class="muted small" style="padding:16px">Error: ${esc(e.message)}</div>`;
  }
};

window.toggleAudioModalPreview = () => {
  if (!activeAudioPreviewEl) return;
  const btn = $('audioModalPlayBtn');
  if (activeAudioPreviewEl.paused) {
    activeAudioPreviewEl.play().catch(() => {});
    if (btn) btn.textContent = '⏸ Pause';
  } else {
    activeAudioPreviewEl.pause();
    if (btn) btn.textContent = '▶ Preview Track';
  }
};

window.useAudioForNewReel = async (audioId, title, creatorName) => {
  closeAudioTrackModal();
  openCreateReel();
  await pickLibraryAudioForReel(audioId, title, creatorName);
};

window.jumpToReelCard = reelId => {
  const card = document.querySelector(`.reel-card[data-reelid="${reelId}"]`);
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

window.handleReelTap = (event, vid) => {
  // Agar Like / Comment / Share / Save / Follow / Profile jaise button pe click hai to Sound mat badlo
  if (event && event.target && event.target.closest && event.target.closest('button, a, .reel-side, .reel-disc, .reel-audio-link')) return;
  if (event) event.stopPropagation();
  if (!vid) return;
  clearTimeout(vid._tapTimer);
  // 220ms ruk jao - taaki Double-Tap (Like) aur Single-Tap (Sound) me farak rahe
  vid._tapTimer = setTimeout(() => {
    const card = vid.closest('.reel-card');
    const bgAud = card?.querySelector('audio.reel-bg-audio');
    const muteOrig = card?.dataset?.muteOrig === '1';
    const toast = card?.querySelector('.mute-toast');

    if (bgAud && muteOrig) {
      // Original video audio stays muted; toggle the overlay Cloudflare song!
      vid.muted = true;
      bgAud.muted = !bgAud.muted;
      const isNowMuted = bgAud.muted;
      window.reelsGlobalUnmuted = !isNowMuted;
      if (!isNowMuted && bgAud.paused) bgAud.play().catch(() => {});
      if (vid.paused) vid.play().catch(() => {});
      if (toast) {
        toast.textContent = isNowMuted ? '🔇 Muted' : '🔊 Music On';
        toast.classList.add('show');
        clearTimeout(toast._t);
        toast._t = setTimeout(() => toast.classList.remove('show'), 900);
      }
      return;
    }

    const currentlyMuted = bgAud ? (vid.muted && bgAud.muted) : vid.muted;
    if (currentlyMuted) {
      vid.muted = !!bgAud && muteOrig ? true : false;
      vid.volume = 1.0;
      if (bgAud) { bgAud.muted = false; if (bgAud.paused) bgAud.play().catch(() => {}); }
      window.reelsGlobalUnmuted = true;
      if (vid.paused) vid.play().catch(() => {});
      if (toast) {
        toast.textContent = '🔊 Sound On';
        toast.classList.add('show');
        clearTimeout(toast._t);
        toast._t = setTimeout(() => toast.classList.remove('show'), 900);
      }
    } else {
      vid.muted = true;
      if (bgAud) bgAud.muted = true;
      if (vid.paused) vid.play().catch(() => {});
      if (toast) {
        toast.textContent = '🔇 Muted';
        toast.classList.add('show');
        clearTimeout(toast._t);
        toast._t = setTimeout(() => toast.classList.remove('show'), 900);
      }
    }
  }, 220);
};
window.toggleReelMute = vid => window.handleReelTap(null, vid);

const REEL_STUDIO_FILTERS = [
  { key: 'normal', name: 'Original', css: '' },
  { key: 'clarendon', name: 'Clarendon', css: 'contrast(1.18) saturate(1.28)' },
  { key: 'juno', name: 'Juno', css: 'sepia(0.1) contrast(1.12) saturate(1.38) brightness(1.03)' },
  { key: 'lark', name: 'Lark', css: 'brightness(1.08) contrast(0.95) saturate(1.16)' },
  { key: 'warm', name: 'Warmth', css: 'sepia(0.24) saturate(1.25) brightness(1.04)' },
  { key: 'teal', name: 'Teal', css: 'hue-rotate(-14deg) contrast(1.14) saturate(1.22)' },
  { key: 'moody', name: 'Moody', css: 'contrast(1.25) brightness(0.9) saturate(0.84)' },
  { key: 'noir', name: 'B&W', css: 'grayscale(1) contrast(1.24)' },
  { key: 'vivid', name: 'Vivid', css: 'saturate(1.48) contrast(1.1)' }
];

const STUDIO_ADJ_LABELS = {
  brightness: 'Exposure',
  contrast: 'Contrast',
  saturate: 'Saturation',
  warmth: 'Warmth',
  vignette: 'Vignette'
};

let reelStudioState = {
  mode: 'reel',
  step: 0,
  file: null,
  previewUrl: '',
  filterThumbUrl: '',
  duration: 0,
  trimStart: 0,
  trimEnd: 30,
  cropMode: 'cover',
  zoom: 1,
  rotateDeg: 0,
  flipH: false,
  speed: 1,
  previewMuted: false,
  muteOriginalAudio: false,
  filterKey: 'normal',
  activeAdj: 'brightness',
  adj: { brightness: 0, contrast: 0, saturate: 0, warmth: 0, vignette: 0 },
  overlayText: '',
  textStyle: 'box',
  textColor: '#ffffff',
  textPos: 50,
  coverData: '',
  isScheduled: false,
  audience: 'everyone',
  hideLike: false,
  hideShare: false,
  allowRemix: true
};

function getStudioCombinedFilterCss() {
  const fObj = REEL_STUDIO_FILTERS.find(x => x.key === reelStudioState.filterKey) || REEL_STUDIO_FILTERS[0];
  const a = reelStudioState.adj;
  const parts = [];
  if (fObj.css) parts.push(fObj.css);
  if (a.brightness) parts.push(`brightness(${(1 + a.brightness / 100).toFixed(2)})`);
  if (a.contrast) parts.push(`contrast(${(1 + a.contrast / 100).toFixed(2)})`);
  if (a.saturate) parts.push(`saturate(${(1 + a.saturate / 80).toFixed(2)})`);
  if (a.warmth > 0) parts.push(`sepia(${(a.warmth / 100).toFixed(2)})`);
  else if (a.warmth < 0) parts.push(`hue-rotate(${Math.round(a.warmth * 0.6)}deg)`);
  return parts.length ? parts.join(' ') : 'none';
}

function fmtStudioSec(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const mins = Math.floor(s / 60);
  const rem = (s % 60).toFixed(1).padStart(4, '0');
  return `${String(mins).padStart(2, '0')}:${rem}`;
}

function resetReelStudioState(keepMode = false) {
  const prevMode = keepMode ? reelStudioState.mode : 'reel';
  if (reelStudioState.previewUrl && reelStudioState.previewUrl.startsWith('blob:')) {
    try { URL.revokeObjectURL(reelStudioState.previewUrl); } catch (_) {}
  }
  reelStudioState = {
    mode: prevMode,
    step: 0,
    file: null,
    previewUrl: '',
    filterThumbUrl: '',
    duration: 0,
    trimStart: 0,
    trimEnd: 30,
    cropMode: prevMode === 'post' ? '4-5' : 'cover',
    zoom: 1,
    rotateDeg: 0,
    flipH: false,
    speed: 1,
    previewMuted: false,
    muteOriginalAudio: false,
    filterKey: 'normal',
    activeAdj: 'brightness',
    adj: { brightness: 0, contrast: 0, saturate: 0, warmth: 0, vignette: 0 },
    overlayText: '',
    textStyle: 'box',
    textColor: '#ffffff',
    textPos: 50,
    coverData: '',
    isScheduled: false,
    audience: 'everyone',
    hideLike: false,
    hideShare: false,
    allowRemix: true
  };
  if ($('rsOverlayTextInp')) $('rsOverlayTextInp').value = '';
  if ($('reelEditOverlayText')) { $('reelEditOverlayText').textContent = ''; $('reelEditOverlayText').classList.add('hidden'); }
  if ($('reelLocationInput')) $('reelLocationInput').value = '';
  if ($('reelTagInput')) $('reelTagInput').value = '';
  if ($('reelScheduleToggleBtn')) { $('reelScheduleToggleBtn').textContent = 'OFF'; $('reelScheduleToggleBtn').classList.remove('active-state'); }
  $('reelScheduleFields')?.classList.add('hidden');
  if ($('reelAudienceBtn')) $('reelAudienceBtn').textContent = 'Everyone 🌐';
  if ($('reelHideLikeOptBtn')) $('reelHideLikeOptBtn').textContent = 'OFF';
  if ($('reelHideShareOptBtn')) $('reelHideShareOptBtn').textContent = 'OFF';
  if ($('reelAllowRemixBtn')) { $('reelAllowRemixBtn').textContent = 'ON'; $('reelAllowRemixBtn').classList.add('active-state'); }
  $('reelCoverScrubBox')?.classList.add('hidden');
  $('reelCoverPreviewImg')?.classList.add('hidden');
  $('reelCoverPlaceholder')?.classList.remove('hidden');
  if ($('rsZoomRange')) $('rsZoomRange').value = '1';
  if ($('rsZoomLbl')) $('rsZoomLbl').textContent = '1.0×';
  if ($('rsTimelineAudioLbl')) $('rsTimelineAudioLbl').textContent = 'Original Audio';
  if ($('rsSpeedBadge')) $('rsSpeedBadge').textContent = '1.0×';
  if ($('rsSpeedReadout')) $('rsSpeedReadout').textContent = '1.0×';
  if ($('rsPreviewMuteBtn')) $('rsPreviewMuteBtn').textContent = '🔊 Sound';
  if ($('rsMuteOrigBtn')) {
    $('rsMuteOrigBtn').textContent = '🔊 Original Video Audio: ON';
    $('rsMuteOrigBtn').classList.remove('active');
  }
  if (typeof window.stopStudioMusicPreview === 'function') window.stopStudioMusicPreview();
  if ($('rsFilmstripThumbs')) $('rsFilmstripThumbs').innerHTML = '';
}

window.setStudioMode = (mode) => {
  const target = mode === 'post' ? 'post' : 'reel';
  if (target === 'post' && selectedReelType === 'video') {
    if (typeof window.qgToast === 'function') window.qgToast('Video clips publish in Reel format 🎬');
    return;
  }
  reelStudioState.mode = target;
  $('studioModePickPost')?.classList.toggle('active', target === 'post');
  $('studioModePickReel')?.classList.toggle('active', target === 'reel');
  $('studioModeEditPost')?.classList.toggle('active', target === 'post');
  $('studioModeEditReel')?.classList.toggle('active', target === 'reel');

  if ($('studioPickHeading')) {
    $('studioPickHeading').textContent = target === 'post' ? 'New Post Studio' : 'Quickgram Pro Studio';
  }
  if ($('studioShareHeading')) {
    $('studioShareHeading').textContent = target === 'post' ? 'New Post' : 'New Reel';
  }
  if ($('publishReelBtn')) {
    $('publishReelBtn').textContent = target === 'post' ? 'Share Post' : 'Share Reel';
  }
  $('studioShareAudioCard')?.classList.remove('hidden');
  $('studioShareMoreOptsCard')?.classList.toggle('hidden', target === 'post');
  $('reelCoverEditPillBtn')?.classList.toggle('hidden', target === 'post');

  if (reelStudioState.step === 1 && selectedReelType === 'image') {
    if (target === 'post' && reelStudioState.cropMode === 'cover') setReelCropAspect('4-5');
    if (target === 'reel' && reelStudioState.cropMode === '4-5') setReelCropAspect('cover');
  }
};

window.openUnifiedStudio = (mode = 'reel') => {
  stopAllReelsAudio();
  reelStudioState.mode = mode === 'post' ? 'post' : 'reel';
  resetReelStudioState(true);
  selectedReelData = ''; selectedReelType = '';
  selectedReelAudioId = ''; selectedReelAudioUrl = ''; selectedReelAudioCreator = '';
  if ($('reelMediaInput')) $('reelMediaInput').value = '';
  if ($('reelCustomAudioFile')) $('reelCustomAudioFile').value = '';
  if ($('reelCaptionInput')) $('reelCaptionInput').value = '';
  if ($('reelAudioInput')) $('reelAudioInput').value = '';
  if ($('reelPickedAudioBadge')) $('reelPickedAudioBadge').textContent = 'Track: Original Audio';
  if ($('reelMediaStatus')) $('reelMediaStatus').textContent = 'Ready';
  setStudioMode(reelStudioState.mode);
  setReelStudioStep(0);
  $('createReelModal')?.classList.add('show');
};

window.openUnifiedStudioWithFile = (file, mode = 'post') => {
  if (!file) return;
  openUnifiedStudio(mode);
  handleReelMediaSelect({ target: { files: [file], value: '' } });
};

window.openCreateReel = () => window.openUnifiedStudio('reel');

window.setReelStudioStep = (step) => {
  reelStudioState.step = step;
  $('reelStepPick')?.classList.toggle('hidden', step !== 0);
  $('reelStepEdit')?.classList.toggle('hidden', step !== 1);
  $('reelStepShare')?.classList.toggle('hidden', step !== 2);
  const editVid = $('reelEditFrame')?.querySelector('video');
  if (editVid) {
    if (step === 1) {
      editVid.muted = !!(reelStudioState.previewMuted || reelStudioState.muteOriginalAudio);
      editVid.play().catch(() => {});
    } else {
      editVid.pause();
    }
  }
  if (step === 1 && selectedReelAudioUrl && typeof window.syncStudioAudioAndVideoMute === 'function') {
    window.syncStudioAudioAndVideoMute();
  } else if (step !== 1 && typeof window.stopStudioMusicPreview === 'function') {
    window.stopStudioMusicPreview();
  }
};

window.closeCreateReelModal = () => {
  const editVid = $('reelEditFrame')?.querySelector('video');
  if (editVid) { try { editVid.pause(); } catch (_) {} }
  if (typeof window.stopStudioMusicPreview === 'function') window.stopStudioMusicPreview();
  window.stopSharedPostAndPreviewAudio();
  resetReelStudioState(false);
  $('createReelModal')?.classList.remove('show');
};

window.resetProStudioEdits = () => {
  reelStudioState.zoom = 1;
  reelStudioState.rotateDeg = 0;
  reelStudioState.flipH = false;
  reelStudioState.filterKey = 'normal';
  reelStudioState.adj = { brightness: 0, contrast: 0, saturate: 0, warmth: 0, vignette: 0 };
  reelStudioState.speed = 1;
  reelStudioState.overlayText = '';
  if ($('rsOverlayTextInp')) $('rsOverlayTextInp').value = '';
  if ($('rsZoomRange')) $('rsZoomRange').value = '1';
  if ($('rsZoomLbl')) $('rsZoomLbl').textContent = '1.0×';
  setStudioSpeed(1);
  selectAdjustParam(reelStudioState.activeAdj);
  setReelCropAspect(reelStudioState.mode === 'post' ? '4-5' : 'cover');
  renderReelFilterChips();
  updateReelOverlayText('');
  applyReelEditVisuals();
  if (typeof window.qgToast === 'function') window.qgToast('Edits reset');
};

window.switchReelEditPanel = (panel) => {
  const panels = [
    ['adjust', 'Adjust'],
    ['filter', 'Filter'],
    ['crop', 'Crop'],
    ['trim', 'Trim'],
    ['speed', 'Speed'],
    ['audio', 'Audio'],
    ['text', 'Text']
  ];
  panels.forEach(([key, idSuffix]) => {
    $('rsTab' + idSuffix)?.classList.toggle('active', key === panel);
    $('rsPanel' + idSuffix)?.classList.toggle('hidden', key !== panel);
  });
};

window.selectAdjustParam = (param) => {
  const key = STUDIO_ADJ_LABELS[param] ? param : 'brightness';
  reelStudioState.activeAdj = key;
  document.querySelectorAll('#rsAdjustPills .rs-chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.adj === key);
  });
  const slider = $('rsAdjSlider');
  if (slider) {
    slider.min = key === 'vignette' ? '0' : '-50';
    slider.max = key === 'vignette' ? '80' : '50';
    slider.value = String(reelStudioState.adj[key] || 0);
  }
  if ($('rsAdjParamName')) $('rsAdjParamName').textContent = STUDIO_ADJ_LABELS[key];
  if ($('rsAdjValLbl')) $('rsAdjValLbl').textContent = String(reelStudioState.adj[key] || 0);
};

window.updateAdjustParam = (val) => {
  const key = reelStudioState.activeAdj || 'brightness';
  reelStudioState.adj[key] = Number(val) || 0;
  if ($('rsAdjValLbl')) $('rsAdjValLbl').textContent = String(reelStudioState.adj[key]);
  applyReelEditVisuals();
};

function applyReelEditVisuals() {
  const frame = $('reelEditFrame');
  if (!frame) return;
  frame.classList.remove('ar-9-16', 'ar-4-5', 'ar-1-1', 'ar-16-9', 'fit-mode');
  if (reelStudioState.cropMode === 'cover') frame.classList.add('ar-9-16');
  else if (reelStudioState.cropMode === '4-5') frame.classList.add('ar-4-5');
  else if (reelStudioState.cropMode === 'square') frame.classList.add('ar-1-1');
  else if (reelStudioState.cropMode === '16-9') frame.classList.add('ar-16-9');
  else frame.classList.add('ar-9-16', 'fit-mode');

  const combinedCss = getStudioCombinedFilterCss();
  const media = frame.querySelector('video, img');
  if (media) {
    media.style.filter = combinedCss;
    const sx = reelStudioState.flipH ? -reelStudioState.zoom : reelStudioState.zoom;
    const sy = reelStudioState.zoom;
    media.style.transform = `scale(${sx}, ${sy}) rotate(${reelStudioState.rotateDeg}deg)`;
  }
  if ($('rsVignetteLayer')) {
    $('rsVignetteLayer').style.opacity = String((reelStudioState.adj.vignette || 0) / 100);
  }
  const ov = $('reelEditOverlayText');
  if (ov) {
    ov.className = `rs-overlay-txt st-${reelStudioState.textStyle} ${reelStudioState.overlayText.trim() ? '' : 'hidden'}`;
    ov.style.color = reelStudioState.textColor;
    ov.style.top = `${reelStudioState.textPos}%`;
  }
  const tlText = $('rsTimelineTextLane');
  if (tlText) {
    tlText.classList.toggle('hidden', !reelStudioState.overlayText.trim());
    if ($('rsTimelineTextLbl')) $('rsTimelineTextLbl').textContent = reelStudioState.overlayText.trim().slice(0, 22);
  }
}

function renderReelFilterChips() {
  const box = $('rsFilterChips');
  if (!box) return;
  const thumbSrc = reelStudioState.filterThumbUrl || (selectedReelType === 'image' ? (selectedReelData || reelStudioState.previewUrl) : '');
  box.innerHTML = REEL_STUDIO_FILTERS.map(f => `
    <button type="button" class="rs-filter-card ${f.key === reelStudioState.filterKey ? 'active' : ''}" onclick="setReelFilter('${f.key}')">
      ${thumbSrc
        ? `<img src="${thumbSrc}" alt="${esc(f.name)}" style="filter:${esc(f.css || 'none')}">`
        : `<div style="width:54px;height:54px;border-radius:8px;background:#22222c;border:2px solid #2b2b36;display:grid;place-items:center;font-size:11px;font-weight:700">${esc(f.name.slice(0, 3))}</div>`}
      <span>${esc(f.name)}</span>
    </button>
  `).join('');
}

window.setReelFilter = (key) => {
  reelStudioState.filterKey = key || 'normal';
  renderReelFilterChips();
  applyReelEditVisuals();
};

window.setReelCropAspect = (mode) => {
  reelStudioState.cropMode = mode || 'cover';
  $('rsAspectCover')?.classList.toggle('active', mode === 'cover');
  $('rsAspect45')?.classList.toggle('active', mode === '4-5');
  $('rsAspectSquare')?.classList.toggle('active', mode === 'square');
  $('rsAspect169')?.classList.toggle('active', mode === '16-9');
  $('rsAspectFit')?.classList.toggle('active', mode === 'fit');
  applyReelEditVisuals();
};

window.setReelCropZoom = (val) => {
  reelStudioState.zoom = Math.min(2.5, Math.max(1, Number(val) || 1));
  if ($('rsZoomLbl')) $('rsZoomLbl').textContent = `${reelStudioState.zoom.toFixed(1)}×`;
  applyReelEditVisuals();
};

window.rotateStudioMedia = () => {
  reelStudioState.rotateDeg = (reelStudioState.rotateDeg + 90) % 360;
  applyReelEditVisuals();
};

window.flipStudioMedia = () => {
  reelStudioState.flipH = !reelStudioState.flipH;
  $('rsFlipBtn')?.classList.toggle('active', reelStudioState.flipH);
  applyReelEditVisuals();
};

window.setStudioSpeed = (spd) => {
  const val = Number(spd) || 1;
  reelStudioState.speed = val;
  if ($('rsSpeedBadge')) $('rsSpeedBadge').textContent = `${val}×`;
  if ($('rsSpeedReadout')) $('rsSpeedReadout').textContent = `${val}×`;
  document.querySelectorAll('#rsPanelSpeed .rs-chip').forEach(b => {
    b.classList.toggle('active', Number(b.dataset.spd) === val);
  });
  const vid = $('reelEditFrame')?.querySelector('video');
  if (vid) vid.playbackRate = val;
};

let studioMusicPreviewEl = null;

window.stopStudioMusicPreview = () => {
  if (studioMusicPreviewEl) {
    try { studioMusicPreviewEl.pause(); studioMusicPreviewEl.currentTime = 0; } catch (_) {}
    studioMusicPreviewEl = null;
  }
};

window.syncStudioAudioAndVideoMute = () => {
  const vid = $('reelEditFrame')?.querySelector('video');
  const shouldMuteVid = !!(reelStudioState.previewMuted || reelStudioState.muteOriginalAudio);
  if (vid) vid.muted = shouldMuteVid;
  const mBtn = $('rsMuteOrigBtn');
  if (mBtn) {
    mBtn.textContent = reelStudioState.muteOriginalAudio
      ? '🔇 Original Video Audio: MUTED (Music Only)'
      : '🔊 Original Video Audio: ON';
    mBtn.classList.toggle('active', !!reelStudioState.muteOriginalAudio);
  }
  if ($('rsPreviewMuteBtn')) {
    $('rsPreviewMuteBtn').textContent = shouldMuteVid ? '🔇 Video Muted' : '🔊 Sound';
  }
  window.stopStudioMusicPreview();
  if (selectedReelAudioUrl && reelStudioState.step === 1 && !reelStudioState.previewMuted) {
    const a = new Audio(selectedReelAudioUrl);
    a.loop = true;
    attachLoopedMusicRange(a, selectedReelAudioStartSec, selectedReelAudioDurSec);
    studioMusicPreviewEl = a;
    a.play().catch(() => {});
  }
};

window.toggleMuteOriginalVideoAudio = () => {
  reelStudioState.muteOriginalAudio = !reelStudioState.muteOriginalAudio;
  window.syncStudioAudioAndVideoMute();
};

window.toggleStudioPreviewMute = () => {
  reelStudioState.previewMuted = !reelStudioState.previewMuted;
  window.syncStudioAudioAndVideoMute();
};

window.resetStudioAudioTrack = () => {
  selectedReelAudioId = '';
  selectedReelAudioUrl = '';
  selectedReelAudioCreator = '';
  reelStudioState.muteOriginalAudio = false;
  window.stopStudioMusicPreview();
  if ($('reelAudioInput')) $('reelAudioInput').value = '';
  if ($('reelPickedAudioBadge')) $('reelPickedAudioBadge').textContent = 'Track: Original Audio';
  if ($('rsTimelineAudioLbl')) $('rsTimelineAudioLbl').textContent = 'Original Audio';
  window.syncStudioAudioAndVideoMute();
};

window.updateReelOverlayText = (txt) => {
  reelStudioState.overlayText = String(txt || '');
  const el = $('reelEditOverlayText');
  if (el) el.textContent = reelStudioState.overlayText;
  applyReelEditVisuals();
};

window.setStudioTextStyle = (style) => {
  reelStudioState.textStyle = style || 'box';
  document.querySelectorAll('#rsPanelText [data-tst]').forEach(b => {
    b.classList.toggle('active', b.dataset.tst === reelStudioState.textStyle);
  });
  applyReelEditVisuals();
};

window.setStudioTextColor = (color, btn) => {
  reelStudioState.textColor = color || '#ffffff';
  document.querySelectorAll('#rsPanelText .rs-swatch').forEach(b => b.classList.remove('active'));
  btn?.classList.add('active');
  applyReelEditVisuals();
};

window.cycleStudioTextPos = () => {
  const order = [22, 50, 78];
  const labels = { 22: 'Top', 50: 'Mid', 78: 'Bot' };
  const idx = order.indexOf(reelStudioState.textPos);
  reelStudioState.textPos = order[(idx + 1) % order.length];
  if ($('rsTextPosBtn')) $('rsTextPosBtn').textContent = labels[reelStudioState.textPos];
  applyReelEditVisuals();
};

function updateStudioTimelineUI(vid) {
  const dur = Math.max(0.1, reelStudioState.duration || (vid ? vid.duration : 0) || 1);
  const cur = vid ? vid.currentTime : 0;
  if ($('rsTimecodeLbl')) {
    $('rsTimecodeLbl').textContent = `${fmtStudioSec(cur)} / ${fmtStudioSec(dur)}`;
  }
  if ($('rsPlayheadLine')) {
    const pct = Math.min(100, Math.max(0, (cur / dur) * 100));
    $('rsPlayheadLine').style.left = `${pct}%`;
  }
  if ($('rsTrimHighlight')) {
    const sPct = Math.min(100, Math.max(0, (reelStudioState.trimStart / dur) * 100));
    const ePct = Math.min(100, Math.max(sPct + 1, (reelStudioState.trimEnd / dur) * 100));
    $('rsTrimHighlight').style.left = `${sPct}%`;
    $('rsTrimHighlight').style.width = `${Math.max(2, ePct - sPct)}%`;
  }
  const pb = $('rsPlayPauseBtn');
  if (pb && vid) {
    pb.innerHTML = vid.paused
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
  }
}

window.seekStudioTimeline = (event) => {
  const wrap = $('rsFilmstripWrap');
  const vid = $('reelEditFrame')?.querySelector('video');
  if (!wrap || !vid) return;
  const rect = wrap.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / Math.max(1, rect.width)));
  const targetSec = ratio * (reelStudioState.duration || vid.duration || 1);
  vid.currentTime = Math.min(reelStudioState.trimEnd, Math.max(reelStudioState.trimStart, targetSec));
  updateStudioTimelineUI(vid);
};

window.setTrimPointFromPlayhead = (which) => {
  const vid = $('reelEditFrame')?.querySelector('video');
  if (!vid) return;
  const cur = Number((vid.currentTime || 0).toFixed(1));
  if (which === 'start' && $('rsTrimStart')) {
    $('rsTrimStart').value = String(Math.min(cur, reelStudioState.trimEnd - 1));
  } else if (which === 'end' && $('rsTrimEnd')) {
    $('rsTrimEnd').value = String(Math.max(cur, reelStudioState.trimStart + 1));
  }
  updateReelTrim();
};

window.toggleReelEditPlay = () => {
  const vid = $('reelEditFrame')?.querySelector('video');
  if (!vid) return;
  if (vid.paused) vid.play().catch(() => {});
  else vid.pause();
  updateStudioTimelineUI(vid);
};

window.updateReelTrim = () => {
  let s = Number($('rsTrimStart')?.value || 0);
  let e = Number($('rsTrimEnd')?.value || 30);
  if (e <= s + 0.5) {
    e = Math.min(reelStudioState.duration || 30, s + 1);
    if ($('rsTrimEnd')) $('rsTrimEnd').value = String(e);
  }
  reelStudioState.trimStart = s;
  reelStudioState.trimEnd = e;
  if ($('rsTrimLabel')) $('rsTrimLabel').textContent = `${s.toFixed(1)}s – ${e.toFixed(1)}s`;
  const vid = $('reelEditFrame')?.querySelector('video');
  if (vid && (vid.currentTime < s || vid.currentTime > e)) {
    vid.currentTime = s;
  }
  updateStudioTimelineUI(vid);
};

async function extractStudioThumbnails(objUrl, dur) {
  const container = $('rsFilmstripThumbs');
  if (!container || !objUrl) return;
  container.innerHTML = '';
  const ruler = $('rsTimelineRuler');
  if (ruler) {
    ruler.innerHTML = `<span>0s</span><span>${Math.round(dur * 0.33)}s</span><span>${Math.round(dur * 0.66)}s</span><span>${dur.toFixed(1)}s</span>`;
  }
  const v = document.createElement('video');
  v.src = objUrl;
  v.muted = true;
  v.playsInline = true;
  v.onloadedmetadata = async () => {
    const count = 7;
    const c = document.createElement('canvas');
    c.width = 72;
    c.height = 104;
    const ctx = c.getContext('2d');
    for (let i = 0; i < count; i++) {
      await new Promise(res => {
        v.onseeked = () => {
          try {
            ctx.drawImage(v, 0, 0, c.width, c.height);
            const url = c.toDataURL('image/jpeg', 0.55);
            if (i === 0) {
              reelStudioState.filterThumbUrl = url;
              renderReelFilterChips();
            }
            const img = document.createElement('img');
            img.src = url;
            container.appendChild(img);
          } catch (_) {}
          res();
        };
        v.currentTime = Math.min(dur - 0.05, Math.max(0.05, (dur / count) * i + 0.1));
      });
    }
  };
}

function renderReelEditStage() {
  const frame = $('reelEditFrame');
  if (!frame) return;
  const oldMedia = frame.querySelector('video, img');
  if (oldMedia) oldMedia.remove();

  const isVideo = selectedReelType === 'video';
  $('rsVideoTransport')?.classList.toggle('hidden', !isVideo);
  $('rsNleTimeline')?.classList.toggle('hidden', !isVideo);
  $('rsTabTrim')?.classList.toggle('hidden', !isVideo);
  $('rsTabSpeed')?.classList.toggle('hidden', !isVideo);

  if (isVideo) {
    const vid = document.createElement('video');
    vid.src = reelStudioState.previewUrl;
    vid.autoplay = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.muted = reelStudioState.previewMuted;
    vid.playbackRate = reelStudioState.speed || 1;
    vid.ontimeupdate = () => {
      if (vid.currentTime >= reelStudioState.trimEnd || vid.currentTime < reelStudioState.trimStart) {
        vid.currentTime = reelStudioState.trimStart;
      }
      updateStudioTimelineUI(vid);
    };
    vid.onplay = () => updateStudioTimelineUI(vid);
    vid.onpause = () => updateStudioTimelineUI(vid);
    frame.prepend(vid);
    $('rsTrimBox')?.classList.remove('hidden');
    $('rsPhotoTrimNote')?.classList.add('hidden');
    updateStudioTimelineUI(vid);
  } else {
    const img = document.createElement('img');
    img.src = selectedReelData || reelStudioState.previewUrl;
    img.alt = 'Studio preview';
    frame.prepend(img);
    $('rsTrimBox')?.classList.add('hidden');
    $('rsPhotoTrimNote')?.classList.remove('hidden');
    reelStudioState.filterThumbUrl = img.src;
  }
  renderReelFilterChips();
  selectAdjustParam(reelStudioState.activeAdj || 'brightness');
  switchReelEditPanel(isVideo ? 'trim' : 'adjust');
  setReelCropAspect(reelStudioState.cropMode);
  applyReelEditVisuals();
}

function bakeEditedPhotoToDataUrl(srcUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        let outW = 1080, outH = 1350;
        const aspect = reelStudioState.cropMode;
        if (aspect === 'cover') { outW = 1080; outH = 1920; }
        else if (aspect === '4-5') { outW = 1080; outH = 1350; }
        else if (aspect === 'square') { outW = 1080; outH = 1080; }
        else if (aspect === '16-9') { outW = 1280; outH = 720; }
        else {
          const r = img.height / Math.max(1, img.width);
          outW = 1080;
          outH = Math.round(outW * r);
        }
        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, outW, outH);

        ctx.save();
        const combined = getStudioCombinedFilterCss();
        if (combined && combined !== 'none') ctx.filter = combined;
        ctx.translate(outW / 2, outH / 2);
        ctx.rotate((reelStudioState.rotateDeg * Math.PI) / 180);
        const sx = (reelStudioState.flipH ? -1 : 1) * reelStudioState.zoom;
        const sy = reelStudioState.zoom;
        ctx.scale(sx, sy);

        const imgAspect = img.width / Math.max(1, img.height);
        const boxAspect = outW / outH;
        let dw, dh;
        if (aspect === 'fit') {
          if (imgAspect > boxAspect) { dw = outW; dh = outW / imgAspect; }
          else { dh = outH; dw = outH * imgAspect; }
        } else {
          if (imgAspect > boxAspect) { dh = outH; dw = outH * imgAspect; }
          else { dw = outW; dh = outW / imgAspect; }
        }
        ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
        ctx.restore();

        const vig = (reelStudioState.adj.vignette || 0) / 100;
        if (vig > 0.02) {
          const grad = ctx.createRadialGradient(outW / 2, outH / 2, outW * 0.25, outW / 2, outH / 2, Math.max(outW, outH) * 0.72);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(1, `rgba(0,0,0,${Math.min(0.9, vig)})`);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, outW, outH);
        }

        const txt = (reelStudioState.overlayText || '').trim();
        if (txt) {
          ctx.save();
          const fSize = Math.round(outW * 0.048);
          ctx.font = `800 ${fSize}px -apple-system, BlinkMacSystemFont, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const ty = outH * (reelStudioState.textPos / 100);
          if (reelStudioState.textStyle === 'box') {
            const metrics = ctx.measureText(txt);
            const bw = Math.min(outW * 0.86, metrics.width + fSize * 1.4);
            const bh = fSize * 1.7;
            ctx.fillStyle = 'rgba(0,0,0,0.72)';
            ctx.beginPath();
            ctx.roundRect(outW / 2 - bw / 2, ty - bh / 2, bw, bh, 18);
            ctx.fill();
          }
          ctx.fillStyle = reelStudioState.textColor || '#ffffff';
          ctx.shadowColor = 'rgba(0,0,0,0.85)';
          ctx.shadowBlur = 10;
          ctx.fillText(txt, outW / 2, ty, outW * 0.82);
          ctx.restore();
        }
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      } catch (_) {
        resolve(srcUrl);
      }
    };
    img.onerror = () => resolve(srcUrl);
    img.src = srcUrl;
  });
}

function compressVideoToDataUrl(file, maxDurSec = 30, startSec = 0, endSec = 30, filterCss = 'none', speed = 1, muteOriginal = false, ignoreReelTransforms = false) {
  return new Promise((resolve, reject) => {
    const isTrimmed = startSec > 0.2 || (endSec > 0 && endSec < maxDurSec - 0.3);
    const hasSpeed = Math.abs(speed - 1) > 0.05;
    const useRot = ignoreReelTransforms ? 0 : (reelStudioState.rotateDeg || 0);
    const useFlip = ignoreReelTransforms ? false : !!reelStudioState.flipH;
    const useVignette = ignoreReelTransforms ? 0 : (reelStudioState.adj?.vignette || 0);
    const hasTransform = useRot !== 0 || useFlip || useVignette > 0;
    if (file.size <= 700 * 1024 && !isTrimmed && !hasSpeed && !hasTransform && !muteOriginal && (!filterCss || filterCss === 'none')) {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
      return;
    }
    const url = URL.createObjectURL(file);
    const vid = document.createElement('video');
    vid.src = url;
    vid.playsInline = true;
    vid.muted = !!muteOriginal;
    vid.playbackRate = speed || 1;
    vid.onloadedmetadata = () => {
      const actualEnd = Math.min(vid.duration || 10, endSec || maxDurSec, startSec + maxDurSec);
      const dur = Math.max(1, actualEnd - startSec);
      const scale = Math.min(1, 720 / Math.max(vid.videoWidth || 720, 1));
      const canvas = document.createElement('canvas');
      const rotated = useRot % 180 !== 0;
      const baseW = Math.round((vid.videoWidth || 360) * scale);
      const baseH = Math.round((vid.videoHeight || 640) * scale);
      canvas.width = rotated ? baseH : baseW;
      canvas.height = rotated ? baseW : baseH;
      const ctx = canvas.getContext('2d');

      const stream = canvas.captureStream(20);
      if (!muteOriginal) {
        try {
          const vidStream = vid.captureStream ? vid.captureStream() : (vid.mozCaptureStream ? vid.mozCaptureStream() : null);
          if (vidStream && vidStream.getAudioTracks().length > 0) {
            vidStream.getAudioTracks().forEach(t => stream.addTrack(t));
          } else {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const srcNode = audioCtx.createMediaElementSource(vid);
            const dest = audioCtx.createMediaStreamDestination();
            srcNode.connect(dest);
            dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
          }
        } catch (_) {}
      }

      const outDur = dur / Math.max(0.5, speed || 1);
      const targetBits = Math.min(1200000, Math.floor((1536 * 1024 * 8) / Math.max(outDur, 1)));
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus') ? 'video/webm;codecs=vp8,opus' : 'video/webm';
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: targetBits });
      const chunks = [];
      rec.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      rec.onstop = () => {
        URL.revokeObjectURL(url);
        const blob = new Blob(chunks, { type: 'video/webm' });
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      };

      let raf;
      const drawFrame = () => {
        if (vid.paused || vid.ended || vid.currentTime >= actualEnd) {
          if (rec.state !== 'inactive') { try { vid.pause(); rec.stop(); } catch (_) {} }
          return;
        }
        ctx.save();
        ctx.filter = filterCss && filterCss !== 'none' ? filterCss : 'none';
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((useRot * Math.PI) / 180);
        if (useFlip) ctx.scale(-1, 1);
        ctx.drawImage(vid, -baseW / 2, -baseH / 2, baseW, baseH);
        ctx.restore();
        const pct = Math.min(100, Math.round(((vid.currentTime - startSec) / dur) * 100));
        if ($('reelMediaStatus')) $('reelMediaStatus').textContent = `Rendering ${Math.max(0, pct)}%`;
        raf = requestAnimationFrame(drawFrame);
      };

      vid.onended = () => { cancelAnimationFrame(raf); if (rec.state !== 'inactive') rec.stop(); };
      vid.currentTime = startSec;
      vid.onseeked = () => {
        vid.onseeked = null;
        rec.start(250);
        vid.play().then(drawFrame).catch(err => { URL.revokeObjectURL(url); reject(err); });
      };
      setTimeout(() => {
        if (!vid.paused) vid.pause();
        cancelAnimationFrame(raf);
        if (rec.state !== 'inactive') rec.stop();
      }, outDur * 1000 + 800);
    };
    vid.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read video file.')); };
  });
}

window.handleReelMediaSelect = async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  const maxBytes = 20 * 1024 * 1024;
  if (file.size > maxBytes) {
    alert('File size must be 20 MB or less.');
    if (event.target) event.target.value = '';
    return;
  }
  if (file.type.startsWith('video/')) {
    const objUrl = URL.createObjectURL(file);
    const tempVid = document.createElement('video');
    tempVid.preload = 'metadata';
    tempVid.onloadedmetadata = () => {
      const dur = tempVid.duration || 0;
      if (dur > 30.5) {
        URL.revokeObjectURL(objUrl);
        alert('Video must be 30 seconds or shorter (selected: ' + Math.round(dur) + 's).');
        if (event.target) event.target.value = '';
        return;
      }
      if (reelStudioState.mode === 'post') setStudioMode('reel');
      reelStudioState.file = file;
      reelStudioState.previewUrl = objUrl;
      reelStudioState.duration = dur;
      reelStudioState.trimStart = 0;
      reelStudioState.trimEnd = dur;
      reelStudioState.cropMode = 'cover';
      selectedReelType = 'video';
      selectedReelData = 'pending_video';
      if ($('rsTrimStart')) { $('rsTrimStart').max = String(Math.max(1, dur - 0.5)); $('rsTrimStart').value = '0'; }
      if ($('rsTrimEnd')) { $('rsTrimEnd').max = String(dur); $('rsTrimEnd').value = String(dur); }
      if ($('rsTrimLabel')) $('rsTrimLabel').textContent = `0.0s – ${dur.toFixed(1)}s`;
      if ($('reelMediaStatus')) $('reelMediaStatus').textContent = `CLIP • ${dur.toFixed(1)}s`;
      renderReelEditStage();
      setReelStudioStep(1);
      extractStudioThumbnails(objUrl, dur);
    };
    tempVid.src = objUrl;
  } else {
    compressImage(file, 1440, 0.94, dataUrl => {
      selectedReelData = dataUrl;
      selectedReelType = 'image';
      reelStudioState.file = file;
      reelStudioState.previewUrl = dataUrl;
      reelStudioState.coverData = dataUrl;
      reelStudioState.cropMode = reelStudioState.mode === 'post' ? '4-5' : 'cover';
      if ($('reelMediaStatus')) $('reelMediaStatus').textContent = reelStudioState.mode === 'post' ? 'PHOTO POST' : 'PHOTO REEL';
      renderReelEditStage();
      setReelStudioStep(1);
    });
  }
};

window.goToReelShareStep = async () => {
  setReelStudioStep(2);
  setStudioMode(reelStudioState.mode);
  if (selectedReelType === 'image') {
    const baked = await bakeEditedPhotoToDataUrl(selectedReelData || reelStudioState.previewUrl);
    reelStudioState.coverData = baked;
    selectedReelData = baked;
    $('reelCoverVideoScrubWrap')?.classList.add('hidden');
    if ($('reelCoverPreviewImg')) {
      $('reelCoverPreviewImg').src = baked;
      $('reelCoverPreviewImg').classList.remove('hidden');
    }
    $('reelCoverPlaceholder')?.classList.add('hidden');
    return;
  }
  if (selectedReelType === 'video' && !reelStudioState.coverData) {
    $('reelCoverVideoScrubWrap')?.classList.remove('hidden');
    if ($('reelCoverTimeSlider')) {
      $('reelCoverTimeSlider').min = String(reelStudioState.trimStart);
      $('reelCoverTimeSlider').max = String(reelStudioState.trimEnd || 30);
      $('reelCoverTimeSlider').value = String(reelStudioState.trimStart);
    }
    captureReelCoverAtTime(reelStudioState.trimStart);
  } else if (reelStudioState.coverData) {
    $('reelCoverVideoScrubWrap')?.classList.toggle('hidden', selectedReelType !== 'video');
    if ($('reelCoverPreviewImg')) {
      $('reelCoverPreviewImg').src = reelStudioState.coverData;
      $('reelCoverPreviewImg').classList.remove('hidden');
    }
    $('reelCoverPlaceholder')?.classList.add('hidden');
  }
};

window.toggleReelCoverPicker = () => {
  $('reelCoverScrubBox')?.classList.toggle('hidden');
};

window.captureReelCoverAtTime = (sec) => {
  if (!reelStudioState.previewUrl || selectedReelType !== 'video') return;
  const v = document.createElement('video');
  v.src = reelStudioState.previewUrl;
  v.muted = true;
  v.playsInline = true;
  v.onloadedmetadata = () => { v.currentTime = Math.min(v.duration || 0, Math.max(0, Number(sec) || 0)); };
  v.onseeked = () => {
    const c = document.createElement('canvas');
    c.width = Math.min(480, v.videoWidth || 360);
    c.height = Math.round(c.width * ((v.videoHeight || 640) / Math.max(1, v.videoWidth || 360)));
    const ctx = c.getContext('2d');
    const combined = getStudioCombinedFilterCss();
    if (combined && combined !== 'none') ctx.filter = combined;
    ctx.drawImage(v, 0, 0, c.width, c.height);
    const coverUrl = c.toDataURL('image/jpeg', 0.8);
    reelStudioState.coverData = coverUrl;
    if ($('reelCoverPreviewImg')) {
      $('reelCoverPreviewImg').src = coverUrl;
      $('reelCoverPreviewImg').classList.remove('hidden');
    }
    $('reelCoverPlaceholder')?.classList.add('hidden');
  };
};

window.handleReelCustomCoverSelect = (event) => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  compressImage(file, 720, 0.84, dataUrl => {
    reelStudioState.coverData = dataUrl;
    if ($('reelCoverPreviewImg')) {
      $('reelCoverPreviewImg').src = dataUrl;
      $('reelCoverPreviewImg').classList.remove('hidden');
    }
    $('reelCoverPlaceholder')?.classList.add('hidden');
    if (typeof window.qgToast === 'function') window.qgToast('Custom cover updated ✓');
  });
};

window.appendReelHashtag = (tag) => {
  const inp = $('reelCaptionInput');
  if (!inp) return;
  const cur = inp.value.trim();
  if (!cur.includes(tag)) {
    inp.value = cur ? `${cur} ${tag}` : tag + ' ';
  }
  inp.focus();
};

window.toggleReelScheduleMode = () => {
  const queueKey = reelStudioState.mode === 'post' ? 'qg_scheduled' : 'qg_scheduled_reels';
  if (!reelStudioState.isScheduled && !hasCreatorProAccess()) {
    let existing = [];
    try { existing = JSON.parse(localStorage.getItem(queueKey) || '[]'); } catch (_) {}
    if (existing.length >= 1) {
      if (typeof window.qgToast === 'function') window.qgToast('Unlimited Scheduled Posts is a Creator Pro feature 🚀');
      openVerifiedPlansModal();
      return;
    }
  }
  reelStudioState.isScheduled = !reelStudioState.isScheduled;
  const btn = $('reelScheduleToggleBtn');
  if (btn) {
    btn.textContent = reelStudioState.isScheduled ? 'ON' : 'OFF';
    btn.classList.toggle('active-state', reelStudioState.isScheduled);
  }
  $('reelScheduleFields')?.classList.toggle('hidden', !reelStudioState.isScheduled);
  if (reelStudioState.isScheduled && $('reelScheduleTimeInput') && !$('reelScheduleTimeInput').value) {
    const dt = new Date(Date.now() + 3600 * 1000);
    const pad = n => String(n).padStart(2, '0');
    $('reelScheduleTimeInput').value = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
  }
};

window.toggleReelAudience = () => {
  reelStudioState.audience = reelStudioState.audience === 'everyone' ? 'followers' : 'everyone';
  if ($('reelAudienceBtn')) {
    $('reelAudienceBtn').textContent = reelStudioState.audience === 'everyone' ? 'Everyone 🌐' : 'Followers 👥';
  }
};

window.toggleReelShareOpt = (key) => {
  reelStudioState[key] = !reelStudioState[key];
  const map = { hideLike: 'reelHideLikeOptBtn', hideShare: 'reelHideShareOptBtn', allowRemix: 'reelAllowRemixBtn' };
  const btn = $(map[key]);
  if (btn) {
    btn.textContent = reelStudioState[key] ? 'ON' : 'OFF';
    btn.classList.toggle('active-state', !!reelStudioState[key]);
  }
};

window.saveStudioDraft = async () => {
  if (!user || !selectedReelData) { alert('Select a photo or video first.'); return; }
  if (reelStudioState.mode === 'post') {
    let drafts = [];
    try { drafts = JSON.parse(localStorage.getItem('qg_drafts') || '[]'); } catch (_) {}
    if (!hasCreatorProAccess() && drafts.length >= 1) {
      if (typeof window.qgToast === 'function') window.qgToast('Unlimited Drafts is a Creator Pro feature 🚀');
      openVerifiedPlansModal();
      return;
    }
    const bakedImg = await bakeEditedPhotoToDataUrl(selectedReelData || reelStudioState.previewUrl);
    drafts.unshift({
      id: 'draft_' + Date.now(),
      caption: $('reelCaptionInput')?.value.trim() || '',
      location: $('reelLocationInput')?.value.trim() || '',
      imageData: bakedImg,
      createdAt: Date.now()
    });
    localStorage.setItem('qg_drafts', JSON.stringify(drafts));
    closeCreateReelModal();
    if (typeof window.qgToast === 'function') window.qgToast('Post saved to Drafts 💾');
    return;
  }

  let drafts = [];
  try { drafts = JSON.parse(localStorage.getItem('qg_reel_drafts') || '[]'); } catch (_) {}
  if (!hasCreatorProAccess() && drafts.length >= 1) {
    if (typeof window.qgToast === 'function') window.qgToast('Unlimited Reel Drafts is a Creator Pro feature 🚀');
    openVerifiedPlansModal();
    return;
  }
  let finalData = selectedReelData;
  if (selectedReelType === 'video' && reelStudioState.file && finalData === 'pending_video') {
    finalData = await compressVideoToDataUrl(reelStudioState.file, 30, reelStudioState.trimStart, reelStudioState.trimEnd, getStudioCombinedFilterCss(), reelStudioState.speed);
  }
  drafts.unshift({
    id: 'rd_' + Date.now(),
    caption: $('reelCaptionInput')?.value.trim() || '',
    location: $('reelLocationInput')?.value.trim() || '',
    audio: $('reelAudioInput')?.value.trim() || 'Original Audio',
    mediaData: finalData,
    mediaType: selectedReelType,
    coverData: reelStudioState.coverData || '',
    createdAt: Date.now()
  });
  localStorage.setItem('qg_reel_drafts', JSON.stringify(drafts));
  closeCreateReelModal();
  if (typeof window.qgToast === 'function') window.qgToast('Reel saved to Drafts 💾');
};
window.saveReelAsDraft = window.saveStudioDraft;

window.openStudioDraftsModal = () => {
  if (reelStudioState.mode === 'post') {
    openDraftsAndScheduledModal();
    return;
  }
  let drafts = [], sched = [];
  try { drafts = JSON.parse(localStorage.getItem('qg_reel_drafts') || '[]'); } catch (_) {}
  try { sched = JSON.parse(localStorage.getItem('qg_scheduled_reels') || '[]'); } catch (_) {}
  const listHtml = [...sched.map(s => `
    <div class="qg-plan-card" style="padding:10px;margin-bottom:8px">
      <b>🗓️ ${esc(s.caption || 'Scheduled Reel')}</b>
      <div class="xs muted">Scheduled: ${esc(s.when || '')} ${s.location ? '• 📍 ' + esc(s.location) : ''}</div>
    </div>`), ...drafts.map(d => `
    <div class="qg-plan-card" style="padding:10px;margin-bottom:8px">
      <b>💾 ${esc(d.caption || 'Reel Draft')}</b>
      <div class="xs muted">${d.location ? '📍 ' + esc(d.location) + ' • ' : ''}${new Date(d.createdAt).toLocaleDateString()}</div>
    </div>`)].join('') || '<div class="muted small" style="text-align:center;padding:18px">No Reel drafts or scheduled reels yet.</div>';
  $('verifiedPlansBody').innerHTML = listHtml;
  $('verifiedPlansModal')?.classList.add('show');
};
window.openReelDraftsModal = window.openStudioDraftsModal;

window.publishStudioItem = async () => {
  if (!user) return;
  const isPost = reelStudioState.mode === 'post' && selectedReelType === 'image';
  const caption = $('reelCaptionInput').value.trim();
  const audio = $('reelAudioInput').value.trim() || 'Original Audio';
  const location = $('reelLocationInput')?.value.trim() || '';
  const taggedUsers = $('reelTagInput')?.value.trim() || '';
  if (!selectedReelData) { alert('Please select a photo or video first.'); return; }
  const combinedCss = getStudioCombinedFilterCss();
  const btn = $('publishReelBtn');
  btn.disabled = true;
  btn.textContent = reelStudioState.isScheduled ? 'Scheduling...' : 'Sharing...';
  try {
    const me = await getDoc(doc(db, 'users', user.uid));
    const md = me.data() || {};

    if (isPost) {
      const bakedImg = await bakeEditedPhotoToDataUrl(selectedReelData || reelStudioState.previewUrl);
      const postImageUrl = bakedImg ? await uploadDataUrlToCloudflare(bakedImg, 'post-' + Date.now() + '.jpg') : '';
      const studioPostTitle = ($('reelAudioInput')?.value || '').trim() || selectedPostMusic.title || '';
      const studioPostUrl = selectedReelAudioUrl || selectedPostMusic.url || '';
      const studioPostArtist = selectedReelAudioCreator || selectedPostMusic.artist || '';
      const studioPostMusicId = selectedReelAudioId || selectedPostMusic.id || '';
      if (reelStudioState.isScheduled) {
        const whenVal = $('reelScheduleTimeInput')?.value || '';
        if (!whenVal) { alert('Select date & time to schedule this Post.'); return; }
        let existing = [];
        try { existing = JSON.parse(localStorage.getItem('qg_scheduled') || '[]'); } catch (_) {}
        existing.unshift({
          id: 'sched_' + Date.now(),
          authorId: user.uid,
          authorName: md.displayName || user.displayName || 'Member',
          authorPhoto: md.photoURL || user.photoURL || '',
          caption,
          location,
          imageData: postImageUrl || bakedImg,
          musicTitle: studioPostTitle,
          musicArtist: studioPostArtist,
          musicUrl: studioPostUrl,
          musicId: studioPostMusicId,
          when: whenVal.replace('T', ' '),
          scheduledAt: new Date(whenVal).getTime() || (Date.now() + 3600 * 1000),
          createdAt: Date.now()
        });
        localStorage.setItem('qg_scheduled', JSON.stringify(existing));
        closeCreateReelModal();
        if (typeof window.qgToast === 'function') window.qgToast('Post scheduled for ' + whenVal.replace('T', ' ') + ' 🗓️');
        go('feed');
        return;
      }

      await addDoc(collection(db, 'posts'), {
        authorId: user.uid,
        authorName: md.displayName || user.displayName || 'Member',
        authorPhoto: md.photoURL || user.photoURL || '',
        caption: taggedUsers ? `${caption}${caption ? ' ' : ''}${taggedUsers}` : caption,
        location,
        imageData: postImageUrl || bakedImg,
        musicTitle: studioPostTitle,
        musicArtist: studioPostArtist,
        musicUrl: studioPostUrl,
        musicId: studioPostMusicId,
        likeCount: 0,
        createdAt: serverTimestamp()
      });
      closeCreateReelModal();
      if (typeof window.qgToast === 'function') window.qgToast('Post shared! ✅');
      go('feed');
      return;
    }

    let rawMedia = selectedReelData;
    if (selectedReelType === 'video' && reelStudioState.file && rawMedia === 'pending_video') {
      rawMedia = await compressVideoToDataUrl(reelStudioState.file, 30, reelStudioState.trimStart, reelStudioState.trimEnd, combinedCss, reelStudioState.speed);
    } else if (selectedReelType === 'image') {
      rawMedia = await bakeEditedPhotoToDataUrl(selectedReelData || reelStudioState.previewUrl);
    }
    const finalAudioId = selectedReelAudioId || ('audio_' + audio.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32));
    const reelMediaUrl = rawMedia ? await uploadDataUrlToCloudflare(rawMedia, 'reel-' + Date.now() + (selectedReelType === 'video' ? '.mp4' : '.jpg')) : '';
    const coverUrl = reelStudioState.coverData ? await uploadDataUrlToCloudflare(reelStudioState.coverData, 'reel-cover-' + Date.now() + '.jpg') : '';

    if (reelStudioState.isScheduled) {
      const whenVal = $('reelScheduleTimeInput')?.value || '';
      if (!whenVal) { alert('Select date & time to schedule this Reel.'); return; }
      let existing = [];
      try { existing = JSON.parse(localStorage.getItem('qg_scheduled_reels') || '[]'); } catch (_) {}
      existing.unshift({
        id: 'sr_' + Date.now(),
        authorId: user.uid,
        authorName: md.displayName || user.displayName || 'Member',
        authorPhoto: md.photoURL || user.photoURL || '',
        mediaData: reelMediaUrl || rawMedia,
        mediaType: selectedReelType,
        coverData: coverUrl || reelStudioState.coverData || '',
        caption,
        location,
        taggedUsers,
        audio,
        audioId: finalAudioId,
        audioData: selectedReelAudioUrl || '',
        audioCreatorName: selectedReelAudioCreator || md.displayName || user.displayName || 'Member',
        muteOriginalAudio: !!reelStudioState.muteOriginalAudio,
        filterCss: combinedCss,
        cropMode: reelStudioState.cropMode,
        zoom: reelStudioState.zoom,
        overlayText: reelStudioState.overlayText || '',
        audience: reelStudioState.audience,
        hideLikeCount: !!reelStudioState.hideLike,
        hideShareCount: !!reelStudioState.hideShare,
        allowRemix: !!reelStudioState.allowRemix,
        when: whenVal.replace('T', ' '),
        scheduledAt: new Date(whenVal).getTime() || (Date.now() + 3600 * 1000)
      });
      localStorage.setItem('qg_scheduled_reels', JSON.stringify(existing));
      closeCreateReelModal();
      if (typeof window.qgToast === 'function') window.qgToast('Reel scheduled for ' + whenVal.replace('T', ' ') + ' 🗓️');
      go('feed');
      return;
    }

    await addDoc(collection(db, 'reels'), {
      authorId: user.uid,
      authorName: md.displayName || user.displayName || 'Member',
      authorPhoto: md.photoURL || user.photoURL || '',
      mediaData: reelMediaUrl || rawMedia,
      mediaType: selectedReelType,
      coverData: coverUrl || reelStudioState.coverData || '',
      caption,
      location,
      taggedUsers,
      audio,
      audioId: finalAudioId,
      audioData: selectedReelAudioUrl || '',
      audioCreatorName: selectedReelAudioCreator || md.displayName || user.displayName || 'Member',
      musicStartSec: Number(selectedReelAudioStartSec || 0),
      musicDurationSec: Number(selectedReelAudioDurSec || 30),
      muteOriginalAudio: !!reelStudioState.muteOriginalAudio,
      filterCss: combinedCss,
      cropMode: reelStudioState.cropMode,
      zoom: reelStudioState.zoom,
      overlayText: reelStudioState.overlayText || '',
      audience: reelStudioState.audience,
      hideLikeCount: !!reelStudioState.hideLike,
      hideShareCount: !!reelStudioState.hideShare,
      allowRemix: !!reelStudioState.allowRemix,
      likeCount: 0,
      createdAt: serverTimestamp()
    });
    closeCreateReelModal();
    go('reels');
  } catch (e) {
    alert('Upload error: ' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = reelStudioState.mode === 'post' ? 'Share Post' : 'Share Reel';
  }
};
window.publishReel = window.publishStudioItem;

let currentReelFilter = 'all', activeCommentReelId = null;

window.switchReelFilter = mode => {
  currentReelFilter = mode;
  $('reelTabAll')?.classList.toggle('active', mode === 'all');
  $('reelTabFriends')?.classList.toggle('active', mode === 'friends');
  loadReels();
};

async function loadReels() {
  if (!user) return;
  const list = $('reelsList');
  list.innerHTML = '<div style="height:75vh;display:grid;place-items:center" class="muted">Loading Reels...</div>';
  try {
    const [snap, followingSnap] = await Promise.all([
      getDocs(query(collection(db, 'reels'), limit(40))),
      getDocs(collection(db, 'users', user.uid, 'following'))
    ]);
    const followingSet = new Set(followingSnap.docs.map(d => d.id));

    let docs = snap.docs
      .filter(d => !blockedSet.has(d.data().authorId))
      .sort((a, b) => (b.data().createdAt?.seconds || 0) - (a.data().createdAt?.seconds || 0));

    if (currentReelFilter === 'friends') {
      docs = docs.filter(d => followingSet.has(d.data().authorId) || d.data().authorId === user.uid);
    }

    if (!docs.length) {
      list.innerHTML = `<div style="height:75vh;display:grid;place-items:center;text-align:center;padding:24px"><div><div style="font-size:42px;margin-bottom:10px">🎬</div><b>${currentReelFilter === 'friends' ? 'No Friends Reels Yet' : 'No Reels Yet'}</b><p class="muted small">Tap ＋ at the top-left to share a Reel!</p></div></div>`;
      return;
    }

    const reelAuthorIds = [...new Set(docs.map(d => d.data().authorId).filter(Boolean))];
    await Promise.all(reelAuthorIds.map(aid => checkUserVerifiedById(aid)));
    if (currentReelFilter === 'all') {
      const BOOST_SEC = 72 * 3600;
      docs.sort((a, b) => {
        const aBoost = verifiedTierCache.get(a.data().authorId) === 'creator_699' ? BOOST_SEC : 0;
        const bBoost = verifiedTierCache.get(b.data().authorId) === 'creator_699' ? BOOST_SEC : 0;
        return ((b.data().createdAt?.seconds || 0) + bBoost) - ((a.data().createdAt?.seconds || 0) + aBoost);
      });
    }
    const html = await Promise.all(docs.map(async d => {
      const r = d.data();
      const [likeSnap, commSnap] = await Promise.all([
        getDoc(doc(db, 'reels', d.id, 'likes', user.uid)),
        getDocs(query(collection(db, 'reels', d.id, 'comments'), limit(100)))
      ]);
      const isLiked = likeSnap.exists();
      const isSaved = savedSet.has('reel_' + d.id);
      const isMine = r.authorId === user.uid;
      const isFollowing = followingSet.has(r.authorId);

      const mediaStyle = `filter:${esc(r.filterCss || 'none')};object-fit:${r.cropMode === 'fit' ? 'contain' : 'cover'};transform:scale(${Number(r.zoom || 1)})`;
      const posterAttr = r.coverData ? ` poster="${esc(r.coverData)}"` : '';
      const mediaTag = r.mediaType === 'video'
        ? `<video src="${r.mediaData}"${posterAttr} autoplay loop playsinline style="${mediaStyle}"></video><div class="mute-toast">🔇 Muted</div>`
        : `<img src="${r.mediaData}" alt="Reel" style="${mediaStyle}">`;

      const followPill = isMine ? '' : `<button class="reel-follow-btn ${isFollowing ? 'following' : ''}" onclick="toggleReelFollow('${r.authorId}', this)">${isFollowing ? 'Following' : 'Follow'}</button>`;
      const discThumb = r.authorPhoto ? `<img src="${r.authorPhoto}" alt="Audio">` : `🎵`;
      const safeAudioId = esc(r.audioId || ('reel_audio_' + d.id)).replace(/'/g, "\\'");
      const safeAudioTitle = esc(r.audio || 'Original Audio').replace(/'/g, "\\'");
      const safeAudioCreator = esc(r.audioCreatorName || r.authorName || 'Member').replace(/'/g, "\\'");
      const safeAudioPhoto = esc(r.authorPhoto || '').replace(/'/g, "\\'");
      const openAudioCall = `event.stopPropagation();openAudioTrackPage('${safeAudioId}', '${safeAudioTitle}', '${safeAudioCreator}', '${safeAudioPhoto}', '${d.id}')`;
      const bgAudioTag = r.audioData ? `<audio class="reel-bg-audio" src="${r.audioData}" loop preload="auto"></audio>` : '';
      const overlayTextTag = r.overlayText ? `<div class="rs-overlay-txt">${esc(r.overlayText)}</div>` : '';
      const locMetaLine = [r.location ? `📍 ${esc(r.location)}` : '', r.taggedUsers ? `👥 ${esc(r.taggedUsers)}` : ''].filter(Boolean).join(' • ');
      const muteOrigAttr = (r.muteOriginalAudio || !!r.audioData) ? '1' : '0';

      return `<div class="reel-card" data-reelid="${d.id}" data-mute-orig="${muteOrigAttr}" data-music-start="${Number(r.musicStartSec || 0)}" data-music-dur="${Number(r.musicDurationSec || 30)}" onclick="handleReelTap(event, this.querySelector('video'))" ondblclick="clearTimeout(this.querySelector('video')?._tapTimer);triggerHeartBurst(this);likeReel('${d.id}', true)">
        ${mediaTag}
        ${overlayTextTag}
        ${bgAudioTag}
        <div class="reel-overlay">
          <div></div>
          <div class="reel-bottom">
            <div style="flex:1;min-width:0;padding-right:8px">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
                <div style="display:flex;align-items:center;gap:8px;cursor:pointer" onclick="openUserProfile('${r.authorId}')">
                  ${avatarHtml(r.authorPhoto, r.authorName)}
                  <div>
                    <b style="font-size:14px">${esc(r.authorName || 'Member')}${verifiedBadgeHtml(getCachedBadgeArg(r.authorId), true, r.authorId)}</b>
                    <div class="xs reel-audio-link" style="opacity:.92" onclick="${openAudioCall}">🎵 ${esc(r.audio || 'Original Audio')}</div>
                  </div>
                </div>
                ${followPill}
              </div>
              <div style="font-size:13px;line-height:1.35;max-height:38px;overflow:hidden">${formatLinkifiedText(r.caption || '')}</div>
              ${locMetaLine ? `<div class="xs" style="opacity:.82;margin-top:3px">${locMetaLine}</div>` : ''}
            </div>
            <div class="reel-side">
              <button class="reel-act ${isLiked ? 'liked' : ''}" id="reellike-${d.id}" onclick="likeReel('${d.id}')">
                <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                <span id="reelcnt-${d.id}">${r.hideLikeCount ? 'Likes' : (r.likeCount || 'Likes')}</span>
              </button>
              <button class="reel-act" onclick="openReelComments('${d.id}')">
                <svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                <span id="reelcommcnt-${d.id}">${commSnap.size}</span>
              </button>
              <button class="reel-act" onclick="repostReel('${d.id}', this)">
                <svg viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
                <span style="${r.hideShareCount ? 'display:none' : ''}">${r.repostCount || 0}</span>
              </button>
              <button class="reel-act" onclick="shareReel('${d.id}')">
                <svg viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              </button>
              <button class="reel-act ${isSaved ? 'saved' : ''}" id="reelsave-${d.id}" onclick="toggleSaveReel('${d.id}')">
                <svg viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
              </button>
              <button class="reel-act" onclick="openReelOptions('${d.id}', ${isMine})">
                <svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.5" fill="#fff"/><circle cx="12" cy="12" r="1.5" fill="#fff"/><circle cx="12" cy="19" r="1.5" fill="#fff"/></svg>
              </button>
              <div class="reel-disc" onclick="${openAudioCall}" title="View Audio & Reels">${discThumb}</div>
            </div>
          </div>
        </div>
      </div>`;
    }));
    list.innerHTML = html.join('');
    setupReelAutoPause();
  } catch (e) { list.innerHTML = `<div class="card muted">Reels error: ${esc(e.message)}</div>`; }
}

window.toggleReelFollow = async (authorId, btn) => {
  if (btn.classList.contains('following')) {
    await unfollowUser(authorId);
    btn.classList.remove('following');
    btn.textContent = 'Follow';
  } else {
    await followUser(authorId);
    btn.classList.add('following');
    btn.textContent = 'Following';
  }
};

window.openReelComments = async id => {
  activeCommentReelId = id;
  const s = await getDocs(query(collection(db, 'reels', id, 'comments'), orderBy('createdAt', 'asc'), limit(50)));
  $('reelCommentList').innerHTML = s.docs.map(x => `<p style="margin:8px 0"><b>${esc(x.data().authorName)}</b> ${esc(x.data().text)}</p>`).join('') || '<p class="muted small">No comments yet.</p>';
  const cnt = $('reelcommcnt-' + id);
  if (cnt) cnt.textContent = s.size;
  $('reelCommentModal').classList.add('show');
};

window.sendReelComment = async () => {
  const text = $('reelCommentText').value.trim();
  if (!text || !activeCommentReelId) return;
  const btn = $('sendReelCommentBtn');
  if (btn) btn.disabled = true;
  try {
    const me = await getDoc(doc(db, 'users', user.uid));
    await addDoc(collection(db, 'reels', activeCommentReelId, 'comments'), {
      authorId: user.uid,
      authorName: me.data()?.displayName || 'Member',
      text,
      createdAt: serverTimestamp()
    });
    getDoc(doc(db, 'reels', activeCommentReelId)).then(r => {
      if (r.exists()) createActivityNotification(r.data().authorId, `commented on your reel: "${text.slice(0, 40)}"`, 'reel', activeCommentReelId);
    }).catch(() => {});
    $('reelCommentText').value = '';
    await openReelComments(activeCommentReelId);
  } finally {
    if (btn) btn.disabled = false;
  }
};

window.repostReel = async (id, btn) => {
  try {
    const rRef = doc(db, 'reels', id);
    const snap = await getDoc(rRef);
    const next = (snap.data()?.repostCount || 0) + 1;
    await updateDoc(rRef, { repostCount: next });
    const span = btn.querySelector('span');
    // FIX: Agar Malik ne Hide Share kiya hai to Repost dabane ke baad bhi number mat dikhao
    if (span) {
      if (snap.data()?.hideShareCount) { span.style.display = 'none'; }
      else { span.style.display = ''; span.textContent = next; }
    }
  } catch (_) {}
};

window.shareReel = id => {
  openShareSheet('reel', id);
};

window.toggleSaveReel = async id => {
  const key = 'reel_' + id;
  const ref = doc(db, 'users', user.uid, 'saved', key);
  const btn = $('reelsave-' + id);
  const feedBtns = document.querySelectorAll(`[data-save-reel="${id}"]`);
  if (savedSet.has(key)) {
    await deleteDoc(ref);
    savedSet.delete(key);
    btn?.classList.remove('saved');
    feedBtns.forEach(b => { b.innerHTML = igSvgSave(false); b.style.opacity = '0.6'; });
  } else {
    await setDoc(ref, { reelId: id, savedAt: serverTimestamp() });
    savedSet.add(key);
    btn?.classList.add('saved');
    feedBtns.forEach(b => { b.innerHTML = igSvgSave(true); b.style.opacity = '1'; });
  }
};

window.openReelOptions = async (id, isMinePassed) => {
  let hideLike = false, hideShare = false, authorId = '';
  let isMine = !!isMinePassed;
  try {
    const s = await getDoc(doc(db, 'reels', id));
    if (s.exists()) {
      hideLike = !!s.data().hideLikeCount;
      hideShare = !!s.data().hideShareCount;
      authorId = s.data().authorId || '';
      if (authorId) isMine = authorId === user.uid;
    }
  } catch (_) {}
  const isSaved = savedSet.has('reel_' + id);
  const topCards = `
    <div class="ig-sheet-top">
      <button class="ig-qcard" onclick="toggleSaveReel('${id}');$('reelOptionsModal').classList.remove('show')">
        <span class="ico">${igSvgSave(isSaved)}</span><span>${isSaved ? 'Saved' : 'Save'}</span>
      </button>
      <button class="ig-qcard" onclick="$('reelOptionsModal').classList.remove('show');shareReel('${id}')">
        <span class="ico">${igSvgShare}</span><span>Share</span>
      </button>
      <button class="ig-qcard" onclick="$('reelOptionsModal').classList.remove('show');navigator.clipboard?.writeText(location.origin+'/#reel-${id}');if(window.qgToast)qgToast('Reel link copied ✓')">
        <span class="ico"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></span><span>Copy link</span>
      </button>
    </div>`;

  const mineExtra = isMine ? `
    <div class="ig-mlist">
      <div class="ig-mitem" onclick="$('reelOptionsModal').classList.remove('show');toggleReelHideLike('${id}')">
        <span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></span>
        <span>${hideLike ? 'Unhide like count' : 'Hide like count'}</span>
      </div>
      <div class="ig-mitem" onclick="$('reelOptionsModal').classList.remove('show');toggleReelHideShare('${id}')">
        <span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg></span>
        <span>${hideShare ? 'Unhide share count' : 'Hide share count'}</span>
      </div>
    </div>` : '';

  const bottomList = `
    <div class="ig-mlist" style="margin-bottom:0">
      ${authorId ? `<div class="ig-mitem" onclick="$('reelOptionsModal').classList.remove('show');showAboutAccount('${authorId}')"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span><span>About this account</span></div>` : ''}
      ${isMine
        ? `<div class="ig-mitem danger" onclick="$('reelOptionsModal').classList.remove('show');deleteReel('${id}')"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></span><span>Delete Reel</span></div>`
        : `<div class="ig-mitem danger" onclick="$('reelOptionsModal').classList.remove('show');reportPost('${id}')"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></span><span>Report Reel</span></div>`}
    </div>`;

  $('reelOptionsBody').innerHTML = topCards + mineExtra + bottomList;
  $('reelOptionsModal').classList.add('show');
};

function setupReelAutoPause() {
  const observer = new IntersectionObserver(entries => {
    const isReelsActive = $('reels')?.classList.contains('active');
    entries.forEach(entry => {
      const vid = entry.target.querySelector('video');
      const bgAud = entry.target.querySelector('audio.reel-bg-audio');
      const muteOrig = entry.target.dataset?.muteOrig === '1';
      if (isReelsActive && entry.isIntersecting && entry.intersectionRatio >= 0.6) {
        if (vid) {
          vid.muted = !!(bgAud && muteOrig) || !!bgAud;
          vid.volume = 1.0;
          window.reelsGlobalUnmuted = true;
          const toast = entry.target.querySelector('.mute-toast');
          if (toast) toast.classList.remove('show');
          vid.play().catch(() => { vid.muted = true; vid.play().catch(() => {}); });
        }
        if (bgAud) {
          bgAud.muted = false;
          if (!bgAud._qgRangeBound) {
            bgAud._qgRangeBound = true;
            attachLoopedMusicRange(bgAud, Number(entry.target.dataset?.musicStart || 0), Number(entry.target.dataset?.musicDur || 30));
          } else {
            try { bgAud.currentTime = Number(entry.target.dataset?.musicStart || 0); } catch (_) {}
          }
          bgAud.play().catch(() => {});
        }
      } else {
        if (vid) {
          vid.pause();
          vid.muted = true;
        }
        if (bgAud) {
          bgAud.pause();
        }
      }
    });
  }, { root: $('reelsList'), threshold: [0.2, 0.6] });

  document.querySelectorAll('#reelsList .reel-card').forEach(card => observer.observe(card));
}

window.likeReel = async (id, onlyAdd = false) => {
  try {
    const l = doc(db, 'reels', id, 'likes', user.uid), s = await getDoc(l);
    if (s.exists()) { if (onlyAdd) return; await deleteDoc(l); }
    else {
      await setDoc(l, { userId: user.uid, createdAt: serverTimestamp() });
      getDoc(doc(db, 'reels', id)).then(r => {
        if (r.exists()) {
          const rd = r.data() || {};
          createActivityNotification(rd.authorId, 'liked your reel ❤️', 'reel', id);
          if (rd.audioId || rd.audio) recordMusicTasteSignal(rd.audioId || '', rd.audio || '', rd.audioCreatorName || '', 2);
        }
      }).catch(() => {});
    }
    // Like ho gaya - UI turant badlo (Reels tab + Home Feed dono me)
    const nowLiked = !s.exists();
    const btn = $('reellike-' + id), cnt = $('reelcnt-' + id);
    if (btn) btn.classList.toggle('liked', nowLiked);
    document.querySelectorAll(`[data-like-reel="${id}"]`).forEach(b => { b.innerHTML = igSvgLike(nowLiked); });
    // likeCount alag se - Rules ne roka to bhi Like fail nahi hoga
    try {
      const all = await getDocs(collection(db, 'reels', id, 'likes'));
      await updateDoc(doc(db, 'reels', id), { likeCount: all.size });
      let isHidden = false;
      try { const f = await getDoc(doc(db, 'reels', id)); isHidden = !!f.data()?.hideLikeCount; } catch (_) {}
      if (cnt) cnt.textContent = isHidden ? 'Likes' : (all.size || 'Likes');
      document.querySelectorAll(`[data-reel-likecnt="${id}"]`).forEach(c => {
        c.textContent = isHidden ? 'Likes' : `${all.size} likes`;
      });
    } catch (_) {}
  } catch (e) {
    if (String(e.message).includes('permission') || String(e.message).includes('Missing')) {
      try { window.qgToast && window.qgToast('Like ke liye Rules update karne honge - niche wali Rules file Firebase me daalo ⚠️'); } catch(_){}
      alert('Like nahi hua: Firebase Rules me Likes ki permission nahi hai.\n\nFirebase Console > Firestore > Rules me jaake LIKE wali Rules daalo, Publish dabao, phir dobara Like karo.');
    } else { alert(e.message); }
  }
};

window.deleteReel = async id => {
  if (!confirm('Delete this Reel?')) return;
  await deleteDoc(doc(db, 'reels', id));
  loadReels();
};

let hiddenPostsSet = new Set(JSON.parse(localStorage.getItem('qg_hidden_posts') || '[]'));
let editingPostId = null;

window.togglePinPostToProfile = async id => {
  if (!user || !id) return;
  try {
    const snap = await getDoc(doc(db, 'posts', id));
    if (!snap.exists()) return;
    const nowPinned = !!snap.data().isPinned;
    if (!nowPinned) {
      const mine = await getDocs(query(collection(db, 'posts'), where('authorId', '==', user.uid), limit(40)));
      const pinnedCount = mine.docs.filter(d => !!d.data().isPinned).length;
      if (pinnedCount >= 3) {
        alert('You can pin up to 3 posts on your profile. Unpin one first.');
        return;
      }
    }
    await updateDoc(doc(db, 'posts', id), { isPinned: !nowPinned });
    if (typeof window.qgToast === 'function') window.qgToast(nowPinned ? 'Unpinned from profile' : 'Pinned to profile 📌');
    loadProfile();
  } catch (e) { alert(e.message); }
};

window.openPostOptions = async id => {
  const snap = await getDoc(doc(db, 'posts', id));
  if (!snap.exists()) return;
  const p = snap.data();
  const isMine = p.authorId === user.uid;
  const isSaved = savedSet.has(id);

  const topCards = `
    <div class="ig-sheet-top">
      <button class="ig-qcard" onclick="toggleSavePost('${id}');$('postOptionsModal').classList.remove('show')">
        <span class="ico">${igSvgSave(isSaved)}</span><span>${isSaved ? 'Saved' : 'Save'}</span>
      </button>
      <button class="ig-qcard" onclick="$('postOptionsModal').classList.remove('show');sharePost('${id}')">
        <span class="ico">${igSvgShare}</span><span>Share</span>
      </button>
      <button class="ig-qcard" onclick="$('postOptionsModal').classList.remove('show');showPostQR('${id}', '${esc(p.authorName || 'Member').replace(/'/g, "\'")}')">
        <span class="ico"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3z"/><path d="M17 17h4v4h-4z"/><path d="M14 20h2"/></svg></span><span>QR code</span>
      </button>
    </div>`;

  const ownerItems = isMine ? `
    <div class="ig-mlist">
      <div class="ig-mitem" onclick="$('postOptionsModal').classList.remove('show');openEditPost('${id}')"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></span><span>Edit</span></div>
      <div class="ig-mitem" onclick="$('postOptionsModal').classList.remove('show');togglePinPostToProfile('${id}')"><span class="ig-mico">📌</span><span>${p.isPinned ? 'Unpin from your profile' : 'Pin to your profile'}</span></div>
      <div class="ig-mitem" onclick="$('postOptionsModal').classList.remove('show');${p.isArchived ? `unarchivePost('${id}')` : `archivePost('${id}')`}"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg></span><span>${p.isArchived ? 'Unarchive' : 'Archive'}</span></div>
      <div class="ig-mitem" onclick="$('postOptionsModal').classList.remove('show');togglePostHideLike('${id}')"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></span><span>${p.hideLikeCount ? 'Unhide like count' : 'Hide like count'}</span></div>
      <div class="ig-mitem" onclick="$('postOptionsModal').classList.remove('show');togglePostHideShare('${id}')"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg></span><span>${p.hideShareCount ? 'Unhide share count' : 'Hide share count'}</span></div>
      <div class="ig-mitem danger" onclick="$('postOptionsModal').classList.remove('show');deletePost('${id}')"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></span><span>Delete</span></div>
    </div>` : '';

  const generalItems = `
    <div class="ig-mlist">
      <div class="ig-mitem" onclick="$('postOptionsModal').classList.remove('show');showWhySeeingPost('${esc(p.authorName || 'Member').replace(/'/g, "\'")}', ${isMine})"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg></span><span>Why you're seeing this post</span></div>
      ${!isMine ? `<div class="ig-mitem" onclick="$('postOptionsModal').classList.remove('show');markNotInterested('${id}')"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><line x1="1" y1="1" x2="23" y2="23"/></svg></span><span>Not interested</span></div>` : ''}
      <div class="ig-mitem" onclick="$('postOptionsModal').classList.remove('show');showAboutAccount('${p.authorId}')"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span><span>About this account</span></div>
      ${!isMine ? `<div class="ig-mitem danger" onclick="$('postOptionsModal').classList.remove('show');reportPost('${id}')"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></span><span>Report</span></div>` : ''}
    </div>
    <div class="ig-mlist" style="margin-bottom:0">
      <div class="ig-mitem" onclick="$('postOptionsModal').classList.remove('show');showContentPrefs()"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span><span>Manage content preferences</span></div>
    </div>`;

  $('postOptionsBody').innerHTML = topCards + ownerItems + generalItems;
  $('postOptionsModal').classList.add('show');
};

window.showPostQR = (id, authorName) => {
  const url = `${location.origin}/#post-${id}`;
  $('postInfoBody').innerHTML = `
    <div style="text-align:center;font-weight:700;margin-bottom:8px">Post QR Code</div>
    <div class="qr-box">
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(url)}" alt="QR Code" style="width:180px;height:180px;margin:auto;display:block">
      <div style="font-weight:800;margin-top:10px;font-size:15px">@${esc(authorName)}</div>
      <div style="font-size:11px;color:#555;margin-top:4px;word-break:break-all">${esc(url)}</div>
    </div>
    <button class="btn" onclick="sharePost('${id}')">Share Link</button>`;
  $('postInfoModal').classList.add('show');
};

window.showWhySeeingPost = (authorName, isMine) => {
  $('postInfoBody').innerHTML = `
    <div style="text-align:center;font-weight:700;padding-bottom:10px;border-bottom:1px solid var(--line)">Why you're seeing this post</div>
    <div style="padding:14px 4px;line-height:1.5">
      ${isMine
        ? 'You are seeing this post because <b>you shared it</b> on Quickgram.'
        : `You are seeing this post because you follow <b>${esc(authorName)}</b> on Quickgram.`}
    </div>`;
  $('postInfoModal').classList.add('show');
};

window.markNotInterested = id => {
  hiddenPostsSet.add(id);
  localStorage.setItem('qg_hidden_posts', JSON.stringify([...hiddenPostsSet]));
  const el = $('post-' + id);
  if (el) el.innerHTML = `<div class="card" style="text-align:center"><div style="font-weight:700;margin-bottom:4px">Post hidden</div><div class="muted small" style="margin-bottom:10px">We'll show fewer posts like this.</div><button class="btn2" onclick="undoNotInterested('${id}')">Undo</button></div>`;
};

window.undoNotInterested = id => {
  hiddenPostsSet.delete(id);
  localStorage.setItem('qg_hidden_posts', JSON.stringify([...hiddenPostsSet]));
  loadFeed();
};

window.showAboutAccount = async uid => {
  const snap = await getDoc(doc(db, 'users', uid));
  const d = snap.data() || {};
  const joined = d.createdAt?.seconds ? new Date(d.createdAt.seconds * 1000).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '2026';
  $('postInfoBody').innerHTML = `
    <div style="text-align:center;font-weight:700;padding-bottom:10px;border-bottom:1px solid var(--line)">About this account</div>
    <div style="text-align:center;padding:16px 0">
      <div style="display:inline-block">${avatarHtml(d.photoURL, d.displayName)}</div>
      <div style="font-weight:700;font-size:16px;margin-top:8px">${esc(d.displayName || 'Member')}</div>
      <div class="muted small">${esc(d.bio || '')}</div>
    </div>
    <div class="row"><span>📅 Date joined</span><b>${joined}</b></div>
    <div class="row"><span>🔒 Account status</span><b>${d.isPrivate !== false ? 'Private' : 'Public'}</b></div>`;
  $('postInfoModal').classList.add('show');
};

window.showContentPrefs = () => {
  $('postInfoBody').innerHTML = `
    <div style="text-align:center;font-weight:700;padding-bottom:10px;border-bottom:1px solid var(--line)">Content preferences</div>
    <div class="row"><span>Hidden ("Not interested") posts</span><b>${hiddenPostsSet.size}</b></div>
    <button class="btn2" style="width:100%;margin-top:10px" onclick="hiddenPostsSet.clear();localStorage.removeItem('qg_hidden_posts');$('postInfoModal').classList.remove('show');loadFeed()">Reset hidden posts</button>`;
  $('postInfoModal').classList.add('show');
};

window.openEditPost = async id => {
  editingPostId = id;
  const snap = await getDoc(doc(db, 'posts', id));
  const d = snap.data() || {};
  $('editPostCaptionInput').value = d.caption || '';
  $('editPostLocInput').value = d.location || '';
  $('editPostModal').classList.add('show');
};

window.saveEditedPost = async () => {
  if (!editingPostId) return;
  const btn = $('saveEditPostBtn');
  btn.disabled = true;
  try {
    await updateDoc(doc(db, 'posts', editingPostId), {
      caption: $('editPostCaptionInput').value.trim(),
      location: $('editPostLocInput').value.trim()
    });
    $('editPostModal').classList.remove('show');
    loadFeed();
    loadProfile();
  } catch (e) { alert(e.message); }
  finally { btn.disabled = false; }
};

const LIVE_FILTERS = [
  { key: 'normal', name: 'Normal', icon: '⚪', css: 'none', glow: false, tint: '' },
  { key: 'pleasant', name: 'Pleasant ×1', icon: '🌿', css: 'brightness(1.06) contrast(1.05) saturate(1.22)', glow: true, tint: 'rgba(120,220,180,0.08)' },
  { key: 'beauty', name: 'Soft Glow', icon: '✨', css: 'brightness(1.1) contrast(0.94) saturate(1.12) blur(0.4px)', glow: true, tint: 'rgba(255,220,190,0.1)' },
  { key: 'smooth', name: 'Skin Smooth', icon: '🌸', css: 'brightness(1.08) contrast(0.9) saturate(1.06) blur(0.8px)', glow: true, tint: 'rgba(255,195,215,0.09)' },
  { key: 'paris', name: 'Paris', icon: '🗼', css: 'brightness(1.12) contrast(0.94) saturate(1.2)', glow: false, tint: 'rgba(255,210,180,0.1)' },
  { key: 'warm', name: 'Golden', icon: '🌅', css: 'sepia(0.22) saturate(1.36) brightness(1.06) hue-rotate(-6deg)', glow: false, tint: 'rgba(255,165,80,0.12)' },
  { key: 'tropic', name: 'Tropic', icon: '🌴', css: 'contrast(1.08) saturate(1.42) hue-rotate(6deg)', glow: false, tint: 'rgba(0,210,180,0.08)' },
  { key: 'cinema', name: 'Cinema', icon: '🎬', css: 'contrast(1.22) saturate(0.92) hue-rotate(-10deg)', glow: false, tint: 'rgba(20,90,120,0.14)' },
  { key: 'rose', name: 'Rose', icon: '🌹', css: 'saturate(1.25) brightness(1.05) hue-rotate(-14deg)', glow: true, tint: 'rgba(255,80,140,0.1)' },
  { key: 'neon', name: 'Neon', icon: '💎', css: 'hue-rotate(18deg) saturate(1.45) contrast(1.12)', glow: false, tint: 'rgba(90,120,255,0.12)' },
  { key: 'noir', name: 'B&W', icon: '🖤', css: 'grayscale(1) contrast(1.24) brightness(1.04)', glow: false, tint: '' },
  { key: 'blur', name: 'Blur', icon: '🌫️', css: 'blur(9px) brightness(1.02)', glow: false, tint: '' }
];

window.activeLiveStreamsList = [];
let activeLiveStreamId = null;
let activeLiveHostId = '';
let activeLiveIsHost = false;
let activeLiveStreamObj = null;
let liveFacingMode = localStorage.getItem('qg_cam_always_front') === '0' ? 'environment' : 'user';
let liveMicOn = true;
let liveCamOn = true;
let liveDocUnsub = null;
let liveCommentsUnsub = null;
let liveStreamsFeedUnsub = null;
let liveHostPeersUnsub = null;
let liveViewerPeerUnsub = null;
let liveViewerPc = null;
let liveViewerCandQueue = [];
let liveViewerAddedHostCands = 0;
const liveHostPeerConns = new Map();
let lastLiveHeartTs = 0;
let liveHeartbeatTimer = null;
let liveFeedFreshnessTimer = null;
let liveSessionStartedAtMs = 0;
let liveSessionHeartCount = 0;
let liveSessionCommentCount = 0;
let liveSessionMeta = {};
const liveSessionPeakViewers = new Set();
let liveCachedSnapshots = [];
let activeLiveFilterKey = 'normal';
let livePrePreviewStream = null;
let liveAudienceMode = 'everyone';
let liveDetailsState = { title: '', brandPartner: '' };
let liveLinkState = { type: 'none', url: '' };
let liveDraftLinkType = 'none';
let liveCamAlwaysFront = localStorage.getItem('qg_cam_always_front') !== '0';
let liveCamToolsSide = localStorage.getItem('qg_cam_tools_side') || 'left';

function applyLiveCameraSettingsToDom() {
  $('livePreToolsRail')?.classList.toggle('right-side', liveCamToolsSide === 'right');
  $('camSettingFrontToggle')?.classList.toggle('on', !!liveCamAlwaysFront);
  $('camSideRadioLeft')?.classList.toggle('on', liveCamToolsSide === 'left');
  $('camSideRadioRight')?.classList.toggle('on', liveCamToolsSide === 'right');
}

window.openLiveCameraSettings = () => {
  applyLiveCameraSettingsToDom();
  $('liveCamSettingsModal')?.classList.add('show');
};

window.toggleCamSettingFront = () => {
  liveCamAlwaysFront = !liveCamAlwaysFront;
  localStorage.setItem('qg_cam_always_front', liveCamAlwaysFront ? '1' : '0');
  applyLiveCameraSettingsToDom();
};

window.setCamSettingToolsSide = (side) => {
  liveCamToolsSide = side === 'right' ? 'right' : 'left';
  localStorage.setItem('qg_cam_tools_side', liveCamToolsSide);
  applyLiveCameraSettingsToDom();
};

window.openLiveDetailsModal = async () => {
  if ($('liveTitleInput')) $('liveTitleInput').value = liveDetailsState.title || '';
  if ($('liveBrandPartnerInput')) $('liveBrandPartnerInput').value = liveDetailsState.brandPartner || '';
  const av = $('liveDetailsAvatar');
  if (av && user) {
    let p = user.photoURL || '', n = user.displayName || 'Q';
    try {
      const s = await getDoc(doc(db, 'users', user.uid));
      if (s.exists()) { p = s.data().photoURL || p; n = s.data().displayName || n; }
    } catch (_) {}
    av.innerHTML = p ? `<img src="${esc(p)}" style="width:100%;height:100%;object-fit:cover">` : esc(n.slice(0, 1).toUpperCase());
  }
  $('liveDetailsModal')?.classList.add('show');
};

window.saveLiveDetailsSheet = () => {
  liveDetailsState.title = ($('liveTitleInput')?.value || '').trim();
  liveDetailsState.brandPartner = ($('liveBrandPartnerInput')?.value || '').trim();
  $('liveDetailsActiveDot')?.classList.toggle('hidden', !liveDetailsState.title && !liveDetailsState.brandPartner);
  $('liveDetailsModal')?.classList.remove('show');
  if (typeof window.qgToast === 'function' && (liveDetailsState.title || liveDetailsState.brandPartner)) {
    window.qgToast('Live details added ✓');
  }
};

window.openLiveLinksModal = () => {
  liveDraftLinkType = liveLinkState.type || 'none';
  selectLiveLinkType(liveDraftLinkType);
  if (liveLinkState.type === 'url' && $('liveLinkUrlInp')) $('liveLinkUrlInp').value = liveLinkState.url || '';
  if (liveLinkState.type === 'whatsapp' && $('liveLinkWaInp')) $('liveLinkWaInp').value = liveLinkState.rawPhone || '';
  $('liveLinksModal')?.classList.add('show');
};

window.selectLiveLinkType = (t) => {
  liveDraftLinkType = t || 'none';
  $('liveLinkRadUrl')?.classList.toggle('on', liveDraftLinkType === 'url');
  $('liveLinkRadWa')?.classList.toggle('on', liveDraftLinkType === 'whatsapp');
  $('liveLinkRadNone')?.classList.toggle('on', liveDraftLinkType === 'none');
  $('liveLinkUrlWrap')?.classList.toggle('hidden', liveDraftLinkType !== 'url');
  $('liveLinkWaWrap')?.classList.toggle('hidden', liveDraftLinkType !== 'whatsapp');
};

window.confirmLiveLinkSelection = () => {
  if (liveDraftLinkType === 'url') {
    let val = ($('liveLinkUrlInp')?.value || '').trim();
    if (!val) { alert('Please enter a URL.'); return; }
    if (!/^https?:\/\//i.test(val)) val = 'https://' + val;
    liveLinkState = { type: 'url', url: val, rawPhone: '' };
  } else if (liveDraftLinkType === 'whatsapp') {
    const raw = ($('liveLinkWaInp')?.value || '').replace(/[^0-9]/g, '');
    if (!raw || raw.length < 7) { alert('Please enter a valid WhatsApp number with country code.'); return; }
    liveLinkState = { type: 'whatsapp', url: `https://wa.me/${raw}`, rawPhone: raw };
  } else {
    liveLinkState = { type: 'none', url: '', rawPhone: '' };
  }
  $('liveLinkActiveDot')?.classList.toggle('hidden', liveLinkState.type === 'none');
  $('liveLinksModal')?.classList.remove('show');
  if (typeof window.qgToast === 'function' && liveLinkState.type !== 'none') window.qgToast('Live link attached ✓');
};

window.openLiveAudienceModal = () => {
  $('liveAudRadEveryone')?.classList.toggle('on', liveAudienceMode === 'everyone');
  $('liveAudRadCf')?.classList.toggle('on', liveAudienceMode === 'close_friends');
  $('liveAudRadPractice')?.classList.toggle('on', liveAudienceMode === 'practice');
  $('liveAudienceModal')?.classList.add('show');
};

window.setLiveAudienceMode = (mode) => {
  liveAudienceMode = mode === 'close_friends' ? 'close_friends' : (mode === 'practice' ? 'practice' : 'everyone');
  const map = {
    everyone: { icon: '🌐', label: 'Everyone' },
    close_friends: { icon: '⭐', label: 'Close Friends' },
    practice: { icon: '🔒', label: 'Practice' }
  };
  const cfg = map[liveAudienceMode];
  if ($('liveAudPillIcon')) $('liveAudPillIcon').textContent = cfg.icon;
  if ($('liveAudPillLabel')) $('liveAudPillLabel').textContent = cfg.label;
  $('liveAudienceModal')?.classList.remove('show');
};

function spawnFloatingLiveHeart(emoji = '❤️') {
  const studio = $('liveStudioModal');
  if (!studio || !studio.classList.contains('show')) return;
  const h = document.createElement('div');
  h.className = 'live-floating-heart';
  h.textContent = emoji;
  h.style.right = `${18 + Math.floor(Math.random() * 42)}px`;
  studio.appendChild(h);
  setTimeout(() => { try { h.remove(); } catch (_) {} }, 1250);
}

function renderLiveFilterStrips() {
  const html = LIVE_FILTERS.map(f => `
    <button type="button" class="live-f-chip ${f.key === activeLiveFilterKey ? 'active' : ''}" onclick="selectLiveFilter('${f.key}')">
      <div class="live-f-orb" style="${f.tint ? 'background:' + f.tint + ';border-color:rgba(255,255,255,0.65)' : ''}">${f.icon}</div>
      <span class="live-f-name">${esc(f.name)}</span>
    </button>
  `).join('');
  if ($('livePreFilterStrip')) $('livePreFilterStrip').innerHTML = html;
  if ($('liveActiveFilterStrip')) $('liveActiveFilterStrip').innerHTML = html;
}

function applyActiveLiveFilterToDom() {
  const f = LIVE_FILTERS.find(x => x.key === activeLiveFilterKey) || LIVE_FILTERS[0];
  [$('livePreCamVideo'), $('liveCameraVideo')].forEach(v => {
    if (v) v.style.filter = f.css;
  });
  [$('livePreGlowLayer'), $('liveActiveGlowLayer')].forEach(g => {
    if (g) g.classList.toggle('active', !!f.glow);
  });
  const col = $('livePreColorLayer');
  if (col) {
    col.style.background = f.tint || 'transparent';
    col.style.opacity = f.tint ? '1' : '0';
  }
  const lbl = $('livePreFilterLabel');
  if (lbl) lbl.textContent = f.name;
  renderLiveFilterStrips();
}

window.selectLiveFilter = async (key) => {
  activeLiveFilterKey = key || 'normal';
  applyActiveLiveFilterToDom();
  if (activeLiveStreamId && activeLiveIsHost) {
    const f = LIVE_FILTERS.find(x => x.key === activeLiveFilterKey) || LIVE_FILTERS[0];
    try {
      await updateDoc(doc(db, 'liveStreams', activeLiveStreamId), {
        filterCss: f.css,
        filterName: f.name,
        filterGlow: !!f.glow
      });
    } catch (_) {}
  }
};

window.toggleLiveFiltersTray = () => {
  const tray = $('liveActiveFilterStrip');
  const btn = $('liveFxBtn');
  if (!tray) return;
  renderLiveFilterStrips();
  const willShow = tray.classList.contains('hidden');
  tray.classList.toggle('hidden', !willShow);
  btn?.classList.toggle('active-fx', willShow);
};

async function attachLivePreCameraStream(mode = 'user') {
  try {
    if (livePrePreviewStream) {
      livePrePreviewStream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
      livePrePreviewStream = null;
    }
    if (!navigator.mediaDevices?.getUserMedia) return false;
    let stream = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { exact: mode } } });
    } catch (_) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: mode } } });
      } catch (_) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
      }
    }
    livePrePreviewStream = stream;
    const vid = $('livePreCamVideo');
    if (vid) {
      vid.srcObject = stream;
      vid.classList.toggle('mirrored', mode === 'user');
      vid.play().catch(() => {});
    }
    return true;
  } catch (_) {
    const lbl = $('livePreFilterLabel');
    if (lbl) lbl.textContent = '📷 Camera preview unavailable (allow permission or tap LIVE)';
    return false;
  }
}

window.flipLivePreCamera = async () => {
  liveFacingMode = liveFacingMode === 'user' ? 'environment' : 'user';
  await attachLivePreCameraStream(liveFacingMode);
};

window.closeLiveModal = () => {
  if (livePrePreviewStream) {
    livePrePreviewStream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
    livePrePreviewStream = null;
  }
  const vid = $('livePreCamVideo');
  if (vid) vid.srcObject = null;
  $('liveModal')?.classList.remove('show');
};

async function attachLiveCameraStream(mode = 'user') {
  try {
    if (livePrePreviewStream) {
      livePrePreviewStream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
      livePrePreviewStream = null;
    }
    if (activeLiveStreamObj) {
      activeLiveStreamObj.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
      activeLiveStreamObj = null;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return false;
    }

    let stream = null;
    const attempts = [
      { audio: true, video: { facingMode: { exact: mode } } },
      { audio: true, video: { facingMode: { ideal: mode } } },
      { audio: true, video: true },
      { audio: false, video: true },
      { audio: true, video: false }
    ];
    for (const constraints of attempts) {
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (stream) break;
      } catch (_) {}
    }
    if (!stream) return false;

    activeLiveStreamObj = stream;
    stream.getAudioTracks().forEach(t => { t.enabled = liveMicOn; });
    stream.getVideoTracks().forEach(t => { t.enabled = liveCamOn; });

    // Hot-swap tracks on active viewer WebRTC peer connections (e.g. during camera flip)
    const vTrack = stream.getVideoTracks()[0] || null;
    const aTrack = stream.getAudioTracks()[0] || null;
    liveHostPeerConns.forEach(({ pc }) => {
      if (!pc) return;
      try {
        pc.getSenders().forEach(sender => {
          if (sender.track?.kind === 'video' && vTrack) sender.replaceTrack(vTrack).catch(() => {});
          if (sender.track?.kind === 'audio' && aTrack) sender.replaceTrack(aTrack).catch(() => {});
        });
      } catch (_) {}
    });

    const vidEl = $('liveCameraVideo');
    const fbEl = $('liveVideoFallback');
    const hasVid = stream.getVideoTracks().length > 0;
    if (vidEl) {
      vidEl.srcObject = stream;
      vidEl.muted = true;
      vidEl.classList.toggle('mirrored', mode === 'user');
      vidEl.classList.toggle('hidden', !hasVid || !liveCamOn);
      vidEl.play().catch(() => {});
    }
    if (fbEl) {
      fbEl.classList.toggle('hidden', hasVid && liveCamOn);
      if (!hasVid) {
        if ($('liveFallbackHost')) $('liveFallbackHost').textContent = $('liveHostNameHud')?.textContent || 'Live Audio';
        if ($('liveFallbackSub')) $('liveFallbackSub').textContent = 'Camera unavailable • Live audio active';
      }
    }
    applyActiveLiveFilterToDom();
    return true;
  } catch (err) {
    console.warn('Live camera error:', err);
    return false;
  }
}

function startHostWebRtcPeers(streamId) {
  if (liveHostPeersUnsub) { liveHostPeersUnsub(); liveHostPeersUnsub = null; }
  const peersCol = collection(db, 'liveStreams', streamId, 'peers');
  liveHostPeersUnsub = onSnapshot(peersCol, snap => {
    snap.docs.forEach(async d => {
      const data = d.data() || {};
      const viewerUid = d.id;
      if (!data.offer) return;

      let entry = liveHostPeerConns.get(viewerUid);
      if (!entry) {
        const pc = new RTCPeerConnection(RTC_CONFIG);
        entry = { pc, addedViewerCands: 0, answered: false };
        liveHostPeerConns.set(viewerUid, entry);

        if (activeLiveStreamObj) {
          activeLiveStreamObj.getTracks().forEach(track => {
            try { pc.addTrack(track, activeLiveStreamObj); } catch (_) {}
          });
        }
        pc.onicecandidate = async ev => {
          if (!ev.candidate || activeLiveStreamId !== streamId) return;
          const cObj = ev.candidate.toJSON ? ev.candidate.toJSON() : {
            candidate: ev.candidate.candidate,
            sdpMid: ev.candidate.sdpMid,
            sdpMLineIndex: ev.candidate.sdpMLineIndex
          };
          try {
            await updateDoc(doc(db, 'liveStreams', streamId, 'peers', viewerUid), {
              hostCandidates: arrayUnion(cObj)
            });
          } catch (_) {}
        };
      }

      if (!entry.answered && !data.answer) {
        entry.answered = true;
        try {
          await entry.pc.setRemoteDescription(new RTCSessionDescription(data.offer));
          const ans = await entry.pc.createAnswer();
          await entry.pc.setLocalDescription(ans);
          await updateDoc(doc(db, 'liveStreams', streamId, 'peers', viewerUid), {
            answer: { type: ans.type, sdp: ans.sdp }
          });
        } catch (e) {
          console.warn('Host WebRTC answer error:', e);
        }
      }

      const vCands = Array.isArray(data.viewerCandidates) ? data.viewerCandidates : [];
      while (entry.addedViewerCands < vCands.length) {
        const c = vCands[entry.addedViewerCands++];
        try {
          if (entry.pc.remoteDescription) {
            await entry.pc.addIceCandidate(new RTCIceCandidate(c));
          }
        } catch (_) {}
      }
    });
  }, () => {});
}

async function startViewerWebRtcPeer(streamId) {
  if (liveViewerPeerUnsub) { liveViewerPeerUnsub(); liveViewerPeerUnsub = null; }
  if (liveViewerPc) { try { liveViewerPc.close(); } catch (_) {} liveViewerPc = null; }
  if (!user) return;

  liveViewerCandQueue = [];
  liveViewerAddedHostCands = 0;

  const pc = new RTCPeerConnection(RTC_CONFIG);
  liveViewerPc = pc;
  try {
    pc.addTransceiver('video', { direction: 'recvonly' });
    pc.addTransceiver('audio', { direction: 'recvonly' });
  } catch (_) {}

  const peerRef = doc(db, 'liveStreams', streamId, 'peers', user.uid);
  const remoteStream = new MediaStream();

  pc.ontrack = ev => {
    const srcStream = ev.streams?.[0];
    if (srcStream) {
      srcStream.getTracks().forEach(t => {
        if (!remoteStream.getTracks().some(rt => rt.id === t.id)) remoteStream.addTrack(t);
      });
    } else if (ev.track) {
      remoteStream.addTrack(ev.track);
    }
    const vidEl = $('liveCameraVideo');
    const fbEl = $('liveVideoFallback');
    if (vidEl) {
      vidEl.srcObject = remoteStream;
      vidEl.muted = false;
      vidEl.classList.remove('mirrored', 'hidden');
      vidEl.play().catch(() => {
        vidEl.muted = true;
        vidEl.play().catch(() => {});
      });
    }
    if (fbEl) fbEl.classList.add('hidden');
  };

  pc.onicecandidate = ev => {
    if (!ev.candidate) return;
    const cObj = ev.candidate.toJSON ? ev.candidate.toJSON() : {
      candidate: ev.candidate.candidate,
      sdpMid: ev.candidate.sdpMid,
      sdpMLineIndex: ev.candidate.sdpMLineIndex
    };
    if (liveViewerPeerUnsub) {
      updateDoc(peerRef, { viewerCandidates: arrayUnion(cObj) }).catch(() => {});
    } else {
      liveViewerCandQueue.push(cObj);
    }
  };

  try {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await setDoc(peerRef, {
      viewerId: user.uid,
      offer: { type: offer.type, sdp: offer.sdp },
      viewerCandidates: liveViewerCandQueue,
      hostCandidates: [],
      createdAt: Date.now()
    });
    liveViewerCandQueue = [];

    liveViewerPeerUnsub = onSnapshot(peerRef, async snap => {
      const pd = snap.data();
      if (!pd) return;
      if (pd.answer && !pc.remoteDescription) {
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(pd.answer));
        } catch (_) {}
      }
      const hCands = Array.isArray(pd.hostCandidates) ? pd.hostCandidates : [];
      while (liveViewerAddedHostCands < hCands.length && pc.remoteDescription) {
        const c = hCands[liveViewerAddedHostCands++];
        try { await pc.addIceCandidate(new RTCIceCandidate(c)); } catch (_) {}
      }
    }, () => {});
  } catch (e) {
    console.warn('Viewer WebRTC setup failed:', e);
  }
}

async function syncLiveFollowButton(hostId) {
  const fBtn = $('liveFollowHostBtn');
  if (!fBtn || !user || !hostId || hostId === user.uid) {
    fBtn?.classList.add('hidden');
    return;
  }
  fBtn.classList.remove('hidden');
  try {
    const fSnap = await getDoc(doc(db, 'users', user.uid, 'following', hostId));
    const isF = fSnap.exists();
    fBtn.textContent = isF ? 'Following' : 'Follow';
    fBtn.classList.toggle('following', isF);
  } catch (_) {}
}

window.toggleFollowLiveHost = async () => {
  if (!user || !activeLiveHostId || activeLiveHostId === user.uid) return;
  const fBtn = $('liveFollowHostBtn');
  if (!fBtn) return;
  fBtn.disabled = true;
  try {
    const fRef = doc(db, 'users', user.uid, 'following', activeLiveHostId);
    const revRef = doc(db, 'users', activeLiveHostId, 'followers', user.uid);
    const ex = await getDoc(fRef);
    if (ex.exists()) {
      await deleteDoc(fRef);
      await deleteDoc(revRef).catch(() => {});
      fBtn.textContent = 'Follow';
      fBtn.classList.remove('following');
    } else {
      await setDoc(fRef, { uid: activeLiveHostId, createdAt: serverTimestamp() });
      await setDoc(revRef, { uid: user.uid, createdAt: serverTimestamp() }).catch(() => {});
      fBtn.textContent = 'Following';
      fBtn.classList.add('following');
    }
    loadProfile();
  } catch (_) {}
  finally { fBtn.disabled = false; }
};

function applyLiveMetaToStudioHud(d = {}) {
  const pill = $('liveTopPillBadge');
  if (pill) pill.textContent = d.audience === 'practice' ? 'PRACTICE' : 'LIVE';
  if ($('liveTopicLabel')) $('liveTopicLabel').textContent = d.title ? `🎬 ${d.title}` : '';
  const brandEl = $('liveBrandHudTag');
  if (brandEl) {
    brandEl.textContent = d.brandPartner ? `🤝 Paid partnership with ${d.brandPartner}` : '';
    brandEl.classList.toggle('hidden', !d.brandPartner);
  }
  const linkEl = $('livePinnedLinkChip');
  if (linkEl) {
    if (d.linkUrl) {
      linkEl.href = d.linkUrl;
      linkEl.innerHTML = d.linkType === 'whatsapp'
        ? `<span>💬</span><span>Chat on WhatsApp ↗</span>`
        : `<span>🔗</span><span>${esc(d.linkUrl.replace(/^https?:\/\//i, '').slice(0, 32))} ↗</span>`;
      linkEl.classList.remove('hidden');
    } else {
      linkEl.classList.add('hidden');
    }
  }
}

function subscribeToLiveRoom(streamId, isHost, initialMeta = {}) {
  if (liveDocUnsub) { liveDocUnsub(); liveDocUnsub = null; }
  if (liveCommentsUnsub) { liveCommentsUnsub(); liveCommentsUnsub = null; }

  activeLiveStreamId = streamId;
  activeLiveHostId = initialMeta.hostId || '';
  activeLiveIsHost = isHost;
  liveSessionStartedAtMs = initialMeta.startedAtMs || Date.now();
  liveSessionHeartCount = 0;
  liveSessionCommentCount = 0;
  liveSessionMeta = { ...initialMeta };
  liveSessionPeakViewers.clear();
  (initialMeta.viewers || []).forEach(v => { if (v && v !== activeLiveHostId) liveSessionPeakViewers.add(v); });

  if (liveHeartbeatTimer) { clearInterval(liveHeartbeatTimer); liveHeartbeatTimer = null; }
  if (isHost) {
    liveHeartbeatTimer = setInterval(() => {
      if (!activeLiveStreamId || !activeLiveIsHost) return;
      const camLive = !!(liveCamOn && activeLiveStreamObj?.getVideoTracks().some(t => t.enabled && t.readyState === 'live'));
      updateDoc(doc(db, 'liveStreams', activeLiveStreamId), {
        lastHeartbeatMs: Date.now(),
        camActive: camLive
      }).catch(() => {});
    }, 10000);
  }

  $('liveStudioModal')?.classList.add('show');
  $('liveHostNameHud').textContent = initialMeta.hostName || 'Live Host';
  $('liveViewerCountBadge').textContent = `👁 ${Math.max(1, (initialMeta.viewers || []).length || 1)}`;
  applyLiveMetaToStudioHud(initialMeta);
  syncLiveFollowButton(activeLiveHostId);
  if ($('liveEndOrLeaveBtn')) {
    $('liveEndOrLeaveBtn').textContent = isHost ? 'End Live' : 'Leave';
  }
  if ($('liveFxBtn')) $('liveFxBtn').classList.toggle('hidden', !isHost);
  if ($('liveFlipBtn')) $('liveFlipBtn').classList.toggle('hidden', !isHost);
  if ($('liveMicBtn')) $('liveMicBtn').classList.toggle('hidden', !isHost);
  if ($('liveCamBtn')) $('liveCamBtn').classList.toggle('hidden', !isHost);
  $('liveActiveFilterStrip')?.classList.add('hidden');
  $('liveFxBtn')?.classList.remove('active-fx');
  applyActiveLiveFilterToDom();

  if (isHost) {
    startHostWebRtcPeers(streamId);
  } else {
    const vidEl = $('liveCameraVideo');
    const fbEl = $('liveVideoFallback');
    if (vidEl) { vidEl.srcObject = null; vidEl.classList.remove('mirrored'); }
    if (fbEl) {
      fbEl.classList.remove('hidden');
      $('liveFallbackHost').textContent = `🔴 ${initialMeta.hostName || 'Creator'} is LIVE`;
      $('liveFallbackSub').textContent = 'Connecting to live stream...';
    }
    startViewerWebRtcPeer(streamId);
  }

  liveDocUnsub = onSnapshot(doc(db, 'liveStreams', streamId), snap => {
    if (!snap.exists()) {
      cleanupLiveStudioUI();
      return;
    }
    const d = snap.data();
    liveSessionMeta = { ...liveSessionMeta, ...d };
    if (d.hostId && !activeLiveHostId) {
      activeLiveHostId = d.hostId;
      syncLiveFollowButton(d.hostId);
    }
    if (Array.isArray(d.viewers)) {
      d.viewers.forEach(v => { if (v && v !== (d.hostId || activeLiveHostId)) liveSessionPeakViewers.add(v); });
    }
    const vCount = Array.isArray(d.viewers) ? Math.max(1, d.viewers.length) : 1;
    if ($('liveViewerCountBadge')) $('liveViewerCountBadge').textContent = `👁 ${vCount}`;
    if ($('liveHostNameHud')) $('liveHostNameHud').textContent = d.hostName || 'Live Host';
    applyLiveMetaToStudioHud(d);

    if (!isHost) {
      const vidEl = $('liveCameraVideo');
      if (vidEl && d.filterCss) vidEl.style.filter = d.filterCss;
      if ($('liveActiveGlowLayer')) $('liveActiveGlowLayer').classList.toggle('active', !!d.filterGlow);
    }

    if (typeof d.heartCount === 'number' && d.heartCount > liveSessionHeartCount) {
      liveSessionHeartCount = d.heartCount;
    }
    if (d.lastHeartAt && d.lastHeartAt > lastLiveHeartTs) {
      lastLiveHeartTs = d.lastHeartAt;
      if (typeof d.heartCount !== 'number') liveSessionHeartCount += 1;
      spawnFloatingLiveHeart('❤️');
    }

    if (d.status === 'ended') {
      if (!isHost) alert((d.hostName || 'Host') + ' ended the live broadcast.');
      cleanupLiveStudioUI();
    }
  });

  const cQuery = query(collection(db, 'liveStreams', streamId, 'comments'), orderBy('createdAt', 'asc'), limit(60));
  liveCommentsUnsub = onSnapshot(cQuery, snap => {
    liveSessionCommentCount = snap.docs.length;
    const box = $('liveChatMessagesList');
    if (!box) return;
    box.innerHTML = snap.docs.map(docSnap => {
      const cm = docSnap.data();
      return `<div class="live-chat-msg"><b>${esc(cm.senderName || 'Viewer')}:</b> ${esc(cm.text || '')}</div>`;
    }).join('');
    box.scrollTop = box.scrollHeight;
  }, () => {});
}

function cleanupLiveStudioUI() {
  if (liveHeartbeatTimer) { clearInterval(liveHeartbeatTimer); liveHeartbeatTimer = null; }
  if (liveDocUnsub) { liveDocUnsub(); liveDocUnsub = null; }
  if (liveCommentsUnsub) { liveCommentsUnsub(); liveCommentsUnsub = null; }
  if (liveHostPeersUnsub) { liveHostPeersUnsub(); liveHostPeersUnsub = null; }
  if (liveViewerPeerUnsub) { liveViewerPeerUnsub(); liveViewerPeerUnsub = null; }
  if (liveViewerPc) { try { liveViewerPc.close(); } catch (_) {} liveViewerPc = null; }
  liveHostPeerConns.forEach(({ pc }) => { try { pc?.close(); } catch (_) {} });
  liveHostPeerConns.clear();
  if (activeLiveStreamObj) {
    activeLiveStreamObj.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
    activeLiveStreamObj = null;
  }
  const vidEl = $('liveCameraVideo');
  if (vidEl) { vidEl.srcObject = null; vidEl.classList.remove('hidden'); }
  $('liveVideoFallback')?.classList.add('hidden');
  if ($('liveChatMessagesList')) $('liveChatMessagesList').innerHTML = '';
  activeLiveStreamId = null;
  activeLiveHostId = '';
  activeLiveIsHost = false;
  $('liveEndConfirmModal')?.classList.remove('show');
  $('liveFollowHostBtn')?.classList.add('hidden');
  $('livePinnedLinkChip')?.classList.add('hidden');
  $('liveBrandHudTag')?.classList.add('hidden');
  $('liveActiveFilterStrip')?.classList.add('hidden');
  $('liveFxBtn')?.classList.remove('active-fx');
  $('liveStudioModal')?.classList.remove('show');
}

function formatLiveDurationClock(ms) {
  const totalSec = Math.max(1, Math.floor((Number(ms) || 0) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

window.closeLiveSummaryModal = () => {
  $('liveEndSummaryModal')?.classList.remove('show');
};

window.openLiveModal = async () => {
  if (typeof stopAllReelsAudio === 'function') stopAllReelsAudio();
  liveDetailsState = { title: '', brandPartner: '' };
  liveLinkState = { type: 'none', url: '', rawPhone: '' };
  $('liveDetailsActiveDot')?.classList.add('hidden');
  $('liveLinkActiveDot')?.classList.add('hidden');
  if ($('liveTitleInput')) $('liveTitleInput').value = '';
  if ($('liveBrandPartnerInput')) $('liveBrandPartnerInput').value = '';
  liveFacingMode = liveCamAlwaysFront ? 'user' : 'environment';
  activeLiveFilterKey = 'normal';
  setLiveAudienceMode('everyone');
  applyLiveCameraSettingsToDom();
  renderLiveFilterStrips();
  applyActiveLiveFilterToDom();
  $('liveModal')?.classList.add('show');
  await attachLivePreCameraStream(liveFacingMode);
};

window.startLiveBroadcast = async () => {
  if (!user) {
    alert('Please sign in first to start a Live broadcast.');
    return;
  }
  const btn = $('goLiveStartBtn');
  if (btn) btn.disabled = true;
  try {
    // End any previous lingering stream by this user so ghost LIVE badges never stick
    try {
      const staleSnap = await getDocs(query(collection(db, 'liveStreams'), where('hostId', '==', user.uid), limit(10)));
      staleSnap.docs.forEach(sd => {
        if (sd.data().status === 'live') updateDoc(sd.ref, { status: 'ended', camActive: false }).catch(() => {});
      });
    } catch (_) {}

    const title = (liveDetailsState.title || $('liveTitleInput')?.value || '').trim();
    const brandPartner = (liveDetailsState.brandPartner || $('liveBrandPartnerInput')?.value || '').trim();
    const me = await getDoc(doc(db, 'users', user.uid));
    const md = me.data() || {};
    const hostName = md.displayName || user.displayName || 'Member';
    const hostPhoto = md.photoURL || user.photoURL || '';
    const fObj = LIVE_FILTERS.find(x => x.key === activeLiveFilterKey) || LIVE_FILTERS[0];
    const cfArr = liveAudienceMode === 'close_friends' ? [...getCloseFriendsSet()] : [];

    liveMicOn = true;
    liveCamOn = true;
    $('liveMicBtn')?.classList.remove('off');
    $('liveCamBtn')?.classList.remove('off');

    closeLiveModal();
    const camOk = await attachLiveCameraStream(liveFacingMode);
    const hasLiveCamTrack = !!(camOk && activeLiveStreamObj?.getVideoTracks().some(t => t.enabled));
    const nowMs = Date.now();

    const payload = {
      hostId: user.uid,
      hostName,
      hostPhoto,
      title,
      brandPartner,
      linkType: liveLinkState.type || 'none',
      linkUrl: liveLinkState.url || '',
      audience: liveAudienceMode,
      allowedCloseFriends: cfArr,
      filterCss: fObj.css,
      filterName: fObj.name,
      filterGlow: !!fObj.glow,
      camActive: hasLiveCamTrack,
      lastHeartbeatMs: nowMs,
      status: 'live',
      viewers: [user.uid],
      lastHeartAt: 0,
      startedAtMs: nowMs,
      createdAt: serverTimestamp()
    };

    const sRef = await addDoc(collection(db, 'liveStreams'), payload);

    subscribeToLiveRoom(sRef.id, true, payload);
    if (!camOk) {
      $('liveVideoFallback')?.classList.remove('hidden');
      if ($('liveFallbackHost')) $('liveFallbackHost').textContent = `🔴 ${hostName} is LIVE`;
      if ($('liveFallbackSub')) $('liveFallbackSub').textContent = 'Camera/Mic unavailable — live chat active';
    }
  } catch (e) {
    alert('Could not start live: ' + e.message);
    cleanupLiveStudioUI();
  } finally {
    if (btn) btn.disabled = false;
  }
};

window.watchLiveBroadcast = async streamId => {
  if (!streamId || !user) return;
  if (typeof stopAllReelsAudio === 'function') stopAllReelsAudio();
  try {
    const snap = await getDoc(doc(db, 'liveStreams', streamId));
    if (!snap.exists() || snap.data().status !== 'live') {
      alert('This live stream has ended.');
      return;
    }
    const data = snap.data();
    const nextViewers = Array.from(new Set([...(data.viewers || []), user.uid]));
    await updateDoc(doc(db, 'liveStreams', streamId), { viewers: nextViewers }).catch(() => {});
    subscribeToLiveRoom(streamId, false, { ...data, viewers: nextViewers });
  } catch (e) {
    alert('Unable to join live: ' + e.message);
  }
};

window.flipLiveStreamCamera = async () => {
  if (!activeLiveIsHost) return;
  liveFacingMode = liveFacingMode === 'user' ? 'environment' : 'user';
  await attachLiveCameraStream(liveFacingMode);
};

window.toggleLiveStreamMic = () => {
  if (!activeLiveIsHost) return;
  liveMicOn = !liveMicOn;
  $('liveMicBtn')?.classList.toggle('off', !liveMicOn);
  if (activeLiveStreamObj) {
    activeLiveStreamObj.getAudioTracks().forEach(t => { t.enabled = liveMicOn; });
  }
};

window.toggleLiveStreamCam = () => {
  if (!activeLiveIsHost) return;
  liveCamOn = !liveCamOn;
  $('liveCamBtn')?.classList.toggle('off', !liveCamOn);
  if (activeLiveStreamObj) {
    activeLiveStreamObj.getVideoTracks().forEach(t => { t.enabled = liveCamOn; });
  }
  const vidEl = $('liveCameraVideo');
  const fbEl = $('liveVideoFallback');
  if (vidEl) vidEl.classList.toggle('hidden', !liveCamOn);
  if (fbEl) {
    fbEl.classList.toggle('hidden', liveCamOn);
    if (!liveCamOn) {
      $('liveFallbackHost').textContent = $('liveHostNameHud')?.textContent || 'Host';
      $('liveFallbackSub').textContent = 'Camera paused • Audio is live';
    }
  }
  if (activeLiveStreamId) {
    updateDoc(doc(db, 'liveStreams', activeLiveStreamId), {
      camActive: !!liveCamOn,
      lastHeartbeatMs: Date.now()
    }).catch(() => {});
  }
};

window.sendLiveChatComment = async () => {
  if (!activeLiveStreamId || !user) return;
  const inp = $('liveChatInput');
  const txt = (inp?.value || '').trim();
  if (!txt) return;
  inp.value = '';
  try {
    let senderName = user.displayName || 'Member';
    try {
      const me = await getDoc(doc(db, 'users', user.uid));
      if (me.exists() && me.data()?.displayName) senderName = me.data().displayName;
    } catch (_) {}
    await addDoc(collection(db, 'liveStreams', activeLiveStreamId, 'comments'), {
      senderId: user.uid,
      senderName,
      text: txt,
      createdAt: serverTimestamp()
    });
  } catch (_) {}
};

window.sendLiveHeartReaction = async () => {
  const nowMs = Date.now();
  lastLiveHeartTs = nowMs;
  liveSessionHeartCount += 1;
  spawnFloatingLiveHeart('❤️');
  if (!activeLiveStreamId) return;
  try {
    await updateDoc(doc(db, 'liveStreams', activeLiveStreamId), {
      lastHeartAt: nowMs,
      heartCount: liveSessionHeartCount
    });
  } catch (_) {}
};

window.confirmHostEndLiveNow = async () => {
  $('liveEndConfirmModal')?.classList.remove('show');
  const sid = activeLiveStreamId;
  const elapsedMs = Math.max(1000, Date.now() - (liveSessionStartedAtMs || Date.now()));
  const viewerTotal = liveSessionPeakViewers.size;
  const commentsTotal = liveSessionCommentCount;
  const heartsTotal = liveSessionHeartCount;
  const meta = { ...liveSessionMeta };

  cleanupLiveStudioUI();
  if (sid) {
    try {
      await updateDoc(doc(db, 'liveStreams', sid), {
        status: 'ended',
        camActive: false,
        endedAtMs: Date.now(),
        durationMs: elapsedMs
      });
    } catch (_) {}
  }

  const av = $('liveSumAvatar');
  if (av) {
    const p = meta.hostPhoto || user?.photoURL || '';
    const n = meta.hostName || user?.displayName || 'Live';
    av.innerHTML = p ? `<img src="${esc(p)}" style="width:100%;height:100%;object-fit:cover">` : esc(n.slice(0, 1).toUpperCase());
  }
  if ($('liveSumHostTitle')) $('liveSumHostTitle').textContent = meta.hostName || 'Your Live Broadcast';
  if ($('liveSumTopic')) $('liveSumTopic').textContent = meta.title ? `🎬 ${meta.title}` : 'Live session summary';
  if ($('liveSumViewers')) $('liveSumViewers').textContent = String(viewerTotal);
  if ($('liveSumDuration')) $('liveSumDuration').textContent = formatLiveDurationClock(elapsedMs);
  if ($('liveSumComments')) $('liveSumComments').textContent = String(commentsTotal);
  if ($('liveSumHearts')) $('liveSumHearts').textContent = String(heartsTotal);
  $('liveEndSummaryModal')?.classList.add('show');
};

window.stopOrLeaveLiveStream = async () => {
  const sid = activeLiveStreamId;
  const isHost = activeLiveIsHost;
  if (!sid) {
    cleanupLiveStudioUI();
    return;
  }
  if (isHost) {
    $('liveEndConfirmModal')?.classList.add('show');
    return;
  }
  cleanupLiveStudioUI();
  if (user) {
    try {
      await deleteDoc(doc(db, 'liveStreams', sid, 'peers', user.uid)).catch(() => {});
      const snap = await getDoc(doc(db, 'liveStreams', sid));
      if (snap.exists()) {
        const filtered = (snap.data().viewers || []).filter(uid => uid !== user.uid);
        await updateDoc(doc(db, 'liveStreams', sid), { viewers: filtered });
      }
    } catch (_) {}
  }
};

function refreshVisibleLiveStories() {
  const now = Date.now();
  const activeStreams = liveCachedSnapshots.filter(s => {
    if (s.status !== 'live') return false;
    // Never show host their own live bubble in Stories bar (host is already in live studio)
    if (s.hostId === user?.uid) return false;
    if (s.audience === 'practice') return false;
    // Require active live camera + fresh host heartbeat (< 35s)
    if (s.camActive !== true) return false;
    const lastBeat = s.lastHeartbeatMs || s.startedAtMs || 0;
    if ((now - lastBeat) >= 35000) return false;
    if (s.audience === 'close_friends') {
      return Array.isArray(s.allowedCloseFriends) && s.allowedCloseFriends.includes(user?.uid);
    }
    return true;
  }).sort((a, b) => (b.startedAtMs || 0) - (a.startedAtMs || 0));

  window.activeLiveStreamsList = activeStreams;
  renderStoriesBar();
}

function startLiveStreamsBannerListener() {
  if (liveStreamsFeedUnsub) { liveStreamsFeedUnsub(); liveStreamsFeedUnsub = null; }
  if (liveFeedFreshnessTimer) { clearInterval(liveFeedFreshnessTimer); liveFeedFreshnessTimer = null; }
  const q = query(collection(db, 'liveStreams'), limit(20));
  liveStreamsFeedUnsub = onSnapshot(q, snap => {
    $('liveFeedActiveBanner')?.remove();
    liveCachedSnapshots = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    // Clean up any leftover own live stream if host is no longer broadcasting
    if (user && !activeLiveStreamId) {
      liveCachedSnapshots.forEach(s => {
        if (s.hostId === user.uid && s.status === 'live') {
          updateDoc(doc(db, 'liveStreams', s.id), { status: 'ended', camActive: false }).catch(() => {});
        }
      });
    }
    refreshVisibleLiveStories();
  }, () => {});
  liveFeedFreshnessTimer = setInterval(refreshVisibleLiveStories, 15000);
}

if (!window._liveUnloadBound) {
  window._liveUnloadBound = true;
  const endHostOnUnload = () => {
    if (activeLiveStreamId && activeLiveIsHost) {
      try {
        updateDoc(doc(db, 'liveStreams', activeLiveStreamId), { status: 'ended', camActive: false });
      } catch (_) {}
    }
  };
  window.addEventListener('pagehide', endHostOnUnload);
  window.addEventListener('beforeunload', endHostOnUnload);
}

window.unfollowFromList = async uid => {
  if (!user || !uid) return;
  if (!confirm('Unfollow this user?')) return;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'following', uid));
    await deleteDoc(doc(db, 'users', uid, 'followers', user.uid)).catch(() => {});
    loadProfile();
    await openMyList('following');
  } catch (e) {
    alert(e.message);
  }
};

window.openLikesListModal = async (kind, id) => {
  if (!id || !user) return;
  const colName = kind === 'reel' ? 'reels' : 'posts';
  $('userListTitle').textContent = 'Likes';
  $('userListContent').innerHTML = '<div class="muted small" style="text-align:center;padding:16px">Loading...</div>';
  $('userListModal').classList.add('show');
  try {
    const [likesSnap, myFolSnap] = await Promise.all([
      getDocs(collection(db, colName, id, 'likes')),
      getDocs(collection(db, 'users', user.uid, 'following'))
    ]);
    if (likesSnap.empty) {
      $('userListContent').innerHTML = '<div class="muted small" style="text-align:center;padding:20px">No likes yet.</div>';
      return;
    }
    const myFolSet = new Set(myFolSnap.docs.map(x => x.id));
    const list = await Promise.all(likesSnap.docs.map(async d => {
      const uid = d.id;
      const uSnap = await getDoc(doc(db, 'users', uid));
      const ud = uSnap.data() || {};
      const isMe = uid === user.uid;
      const isFol = myFolSet.has(uid);
      const actBtn = isMe ? '' : `<button type="button" class="${isFol ? 'btn2' : 'btn qg-btn-blue'}" style="padding:6px 12px;font-size:12px" onclick="event.stopPropagation();toggleFollowFromLikesModal('${uid}', this)">${isFol ? 'Following' : 'Follow'}</button>`;
      return `<div class="row" style="cursor:pointer;justify-content:space-between;align-items:center;gap:10px" onclick="$('userListModal').classList.remove('show');openUserProfile('${uid}')">
        <div style="display:flex;align-items:center;gap:10px;min-width:0">${avatarHtml(ud.photoURL, ud.displayName)}<div style="min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ud.displayName || 'Member')}${verifiedBadgeHtml(isAccountBadgeActive(ud), true, uid)}</b><div class="muted small">@${esc(ud.username || 'user')}</div></div></div>
        ${actBtn}
      </div>`;
    }));
    $('userListContent').innerHTML = list.join('');
  } catch (e) {
    $('userListContent').innerHTML = `<div class="muted small" style="text-align:center;padding:16px">Error: ${esc(e.message)}</div>`;
  }
};

window.toggleFollowFromLikesModal = async (uid, btn) => {
  if (!uid || !user) return;
  const followingAlready = btn?.textContent?.trim() === 'Following';
  if (followingAlready) {
    await unfollowUser(uid);
    if (btn) { btn.className = 'btn qg-btn-blue'; btn.textContent = 'Follow'; }
  } else {
    await followUser(uid);
    if (btn) { btn.className = 'btn2'; btn.textContent = 'Following'; }
  }
};

window.openUserFollowList = async (uid, type) => {
  if (!uid) return;
  if (uid === user?.uid) { window.openMyList(type); return; }
  $('userListTitle').textContent = type === 'followers' ? 'Followers' : 'Following';
  $('userListContent').innerHTML = '<div class="muted small" style="text-align:center;padding:16px">Loading...</div>';
  $('userListModal').classList.add('show');
  try {
    const snap = await getDocs(collection(db, 'users', uid, type));
    if (snap.empty) {
      $('userListContent').innerHTML = `<div class="muted small" style="text-align:center;padding:20px">No ${type} yet.</div>`;
      return;
    }
    const list = await Promise.all(snap.docs.map(async d => {
      const uSnap = await getDoc(doc(db, 'users', d.id));
      const ud = uSnap.data() || {};
      return `<div class="row" style="cursor:pointer;align-items:center;gap:10px" onclick="$('userListModal').classList.remove('show');openUserProfile('${d.id}')">
        <div style="display:flex;align-items:center;gap:10px;min-width:0">${avatarHtml(ud.photoURL, ud.displayName)}<div style="min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ud.displayName || 'Member')}</b><div class="muted small">@${esc(ud.username || 'user')}</div></div></div>
      </div>`;
    }));
    $('userListContent').innerHTML = list.join('');
  } catch (e) {
    $('userListContent').innerHTML = `<div class="muted small" style="text-align:center;padding:16px">Error: ${esc(e.message)}</div>`;
  }
};

window.openAboutAccountModal = async uid => {
  if (!uid) return;
  try {
    const uSnap = await getDoc(doc(db, 'users', uid));
    const ud = uSnap.data() || {};
    const joined = ud.createdAt?.seconds
      ? new Date(ud.createdAt.seconds * 1000).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
      : 'Quickgram Member';
    const verTxt = isAccountBadgeActive(ud) ? 'Verified ✓' : 'Standard Account';
    const html = `
      <div style="text-align:center;padding:8px 4px 14px">
        <div style="display:inline-grid;place-items:center;margin-bottom:10px">${avatarHtml(ud.photoURL, ud.displayName)}</div>
        <div style="font-size:17px;font-weight:800">@${esc(ud.username || ud.displayName || 'user')}</div>
        <p class="xs muted" style="margin:6px auto 12px;max-width:290px">To help keep our community authentic, we display key information about accounts on Quickgram.</p>
      </div>
      <div class="row"><span>📅 Date joined</span><b>${esc(joined)}</b></div>
      <div class="row"><span>🌍 Account based in</span><b>${esc(ud.location || ud.country || 'India')}</b></div>
      <div class="row"><span>🛡 Verification</span><b>${verTxt}</b></div>`;
    window.qgOpenSheet?.('About this account', html);
  } catch (e) { alert(e.message); }
};

window.removeFollowerFromList = async targetUid => {
  if (!targetUid || !user) return;
  if (!confirm('Remove this follower?')) return;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'followers', targetUid));
    await deleteDoc(doc(db, 'users', targetUid, 'following', user.uid)).catch(() => {});
    if (typeof window.qgToast === 'function') window.qgToast('Follower removed');
    openMyList('followers');
    loadProfile();
  } catch (e) { alert(e.message); }
};

window.openMyList = async type => {
  $('userListTitle').textContent = type === 'followers' ? 'Followers' : 'Following';
  $('userListContent').innerHTML = '<div class="muted small" style="text-align:center;padding:16px">Loading...</div>';
  $('userListModal').classList.add('show');
  try {
    const snap = await getDocs(collection(db, 'users', user.uid, type));
    if (snap.empty) {
      $('userListContent').innerHTML = `<div class="muted small" style="text-align:center;padding:20px">No ${type} yet.</div>`;
      return;
    }
    const isFollowingList = type === 'following';
    const list = await Promise.all(snap.docs.map(async d => {
      const uSnap = await getDoc(doc(db, 'users', d.id));
      const ud = uSnap.data() || {};
      const actionBtnHtml = isFollowingList
        ? `<button type="button" class="btn2" style="padding:6px 12px;font-size:12px" onclick="event.stopPropagation();unfollowFromList('${d.id}')">Unfollow</button>`
        : `<button type="button" class="btn2" style="padding:6px 12px;font-size:12px" onclick="event.stopPropagation();removeFollowerFromList('${d.id}')">Remove</button>`;
      return `<div class="row" style="cursor:pointer;justify-content:space-between;align-items:center;gap:10px" onclick="$('userListModal').classList.remove('show');openUserProfile('${d.id}')">
        <div style="display:flex;align-items:center;gap:10px;min-width:0">${avatarHtml(ud.photoURL, ud.displayName)}<div style="min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ud.displayName || 'Member')}</b><div class="muted small">@${esc(ud.username || 'user')}</div></div></div>
        ${actionBtnHtml}
      </div>`;
    }));
    $('userListContent').innerHTML = list.join('');
  } catch (e) {
    $('userListContent').innerHTML = `<div class="muted small" style="text-align:center;padding:16px">Error: ${esc(e.message)}</div>`;
  }
};

// Photo Cropper Logic - Instagram-style circular profile crop + pinch/drag/zoom + 1:1/4:5/Original post crop
let activeCropType = null;
let rawCropImage = null;
let cropCanvas, cropCtx;
let minCropScale = 1, cropScale = 1, cropOffsetX = 0, cropOffsetY = 0;
let cropSize = 1080;
let cropW = 1080, cropH = 1080;
let cropAspectMode = 'original'; // post ke liye default 'original', avatar ke liye 'square'
let isDragging = false, isCropInteracting = false, startX = 0, startY = 0;
let pinchStartDist = 0, pinchStartZoom = 1, pinchMidX = 0, pinchMidY = 0;
let cropGridTimer = null;

function computeCropSize() {
  const iw = rawCropImage.width || 1080, ih = rawCropImage.height || 1080;
  if (activeCropType === 'avatar') { cropW = 600; cropH = 600; cropSize = 600; return; }
  if (cropAspectMode === 'square') { cropW = 1080; cropH = 1080; }
  else if (cropAspectMode === 'portrait') { cropW = 864; cropH = 1080; }
  else {
    const s = Math.min(1, 1080 / Math.max(iw, ih));
    cropW = Math.max(1, Math.round(iw * s));
    cropH = Math.max(1, Math.round(ih * s));
  }
  cropSize = Math.max(cropW, cropH);
}

function clampCropOffsets() {
  if (!rawCropImage) return;
  const sw = (rawCropImage.width || 1) * cropScale;
  const sh = (rawCropImage.height || 1) * cropScale;
  cropOffsetX = sw <= cropW ? (cropW - sw) / 2 : Math.min(0, Math.max(cropW - sw, cropOffsetX));
  cropOffsetY = sh <= cropH ? (cropH - sh) / 2 : Math.min(0, Math.max(cropH - sh, cropOffsetY));
}

function syncCropZoomSlider() {
  const slider = document.getElementById('cropZoomSlider');
  if (!slider || !minCropScale) return;
  const ratio = Math.max(1, Math.min(4, cropScale / minCropScale));
  slider.value = ratio.toFixed(2);
}

function pulseCropGrid(keepAlive = false) {
  isCropInteracting = true;
  if (cropGridTimer) clearTimeout(cropGridTimer);
  if (!keepAlive) {
    cropGridTimer = setTimeout(() => { isCropInteracting = false; drawCrop(); }, 350);
  }
}

window.resetCropTransform = () => {
  if (!rawCropImage) return;
  const iw = rawCropImage.width || 1, ih = rawCropImage.height || 1;
  minCropScale = Math.max(cropW / iw, cropH / ih);
  cropScale = minCropScale;
  cropOffsetX = (cropW - iw * cropScale) / 2;
  cropOffsetY = (cropH - ih * cropScale) / 2;
  clampCropOffsets();
  syncCropZoomSlider();
  isCropInteracting = false;
  drawCrop();
};

window.setCropZoom = (zoomRatio, anchorX = cropW / 2, anchorY = cropH / 2) => {
  if (!rawCropImage || !minCropScale) return;
  const clampedRatio = Math.max(1, Math.min(4, parseFloat(zoomRatio) || 1));
  const nextScale = minCropScale * clampedRatio;
  if (cropScale > 0) {
    cropOffsetX = anchorX - ((anchorX - cropOffsetX) / cropScale) * nextScale;
    cropOffsetY = anchorY - ((anchorY - cropOffsetY) / cropScale) * nextScale;
  }
  cropScale = nextScale;
  clampCropOffsets();
  syncCropZoomSlider();
  pulseCropGrid();
  drawCrop();
};

function ensureCropAspectButtons() {
  const slot = document.getElementById('cropAspectSlot');
  if (!slot) return;
  if (activeCropType !== 'post') {
    slot.style.display = 'none';
    return;
  }
  slot.style.display = 'block';
  if (!document.getElementById('qgCropAspectBar')) {
    const bar = document.createElement('div');
    bar.id = 'qgCropAspectBar';
    bar.style.cssText = 'display:flex;gap:8px;justify-content:center;margin:0 0 4px;';
    const mk = (label, mode) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.type = 'button';
      b.dataset.mode = mode;
      b.style.cssText = 'padding:6px 14px;border-radius:20px;border:1px solid #333;background:#1a1a1a;color:#fff;font-size:13px;font-weight:600;cursor:pointer;';
      b.onclick = () => window.setCropAspect(mode);
      return b;
    };
    bar.appendChild(mk('Original', 'original'));
    bar.appendChild(mk('1:1', 'square'));
    bar.appendChild(mk('4:5', 'portrait'));
    slot.appendChild(bar);
  }
  updateCropAspectButtons();
}

function updateCropAspectButtons() {
  document.querySelectorAll('#qgCropAspectBar button').forEach(b => {
    const on = b.dataset.mode === cropAspectMode;
    b.style.background = on ? '#0095f6' : '#1a1a1a';
    b.style.color = '#fff';
    b.style.borderColor = on ? '#0095f6' : '#333';
  });
}

function layoutCropCanvas() {
  if (!cropCanvas || !rawCropImage) return;
  computeCropSize();
  cropCanvas.width = cropW;
  cropCanvas.height = cropH;
  const maxDisp = Math.min(340, Math.round(window.innerWidth * 0.88));
  const scaleDisp = Math.min(maxDisp / cropW, maxDisp / cropH);
  cropCanvas.style.width = Math.max(120, Math.round(cropW * scaleDisp)) + 'px';
  cropCanvas.style.height = Math.max(120, Math.round(cropH * scaleDisp)) + 'px';
  window.resetCropTransform();
}

window.setCropAspect = (mode) => {
  if (!rawCropImage) return;
  cropAspectMode = mode;
  layoutCropCanvas();
  updateCropAspectButtons();
};

window.initCropper = (dataUrl, type) => {
  activeCropType = type;
  cropAspectMode = (type === 'post' ? 'original' : 'square');
  const titleEl = document.getElementById('cropModalTitle');
  const hintEl = document.getElementById('cropHintText');
  if (titleEl) titleEl.textContent = type === 'avatar' ? 'Edit profile photo' : 'Crop post';
  if (hintEl) hintEl.textContent = type === 'avatar' ? 'Move and scale to fit the circle' : 'Drag & pinch to adjust';
  rawCropImage = new Image();
  rawCropImage.onload = () => {
    cropCanvas = document.getElementById('cropCanvas');
    cropCtx = cropCanvas.getContext('2d');
    bindCropCanvasEvents();
    document.getElementById('cropModal').classList.add('show');
    ensureCropAspectButtons();
    layoutCropCanvas();
  };
  rawCropImage.onerror = () => {
    rawCropImage = null;
    if (typeof window.qgToast === 'function') window.qgToast('Could not load this image');
  };
  rawCropImage.src = dataUrl;
};

function drawCrop() {
  if (!cropCtx || !rawCropImage) return;
  cropCtx.fillStyle = '#000';
  cropCtx.fillRect(0, 0, cropW, cropH);
  cropCtx.save();
  cropCtx.translate(cropOffsetX, cropOffsetY);
  cropCtx.scale(cropScale, cropScale);
  cropCtx.drawImage(rawCropImage, 0, 0);
  cropCtx.restore();

  if (activeCropType === 'avatar') {
    const cx = cropW / 2, cy = cropH / 2, r = Math.min(cropW, cropH) / 2 - 2;
    // Instagram-style dimmed corners outside the circular profile cutout
    cropCtx.save();
    cropCtx.beginPath();
    cropCtx.rect(0, 0, cropW, cropH);
    cropCtx.arc(cx, cy, r, 0, Math.PI * 2, true);
    cropCtx.fillStyle = 'rgba(0, 0, 0, 0.64)';
    cropCtx.fill('evenodd');
    // Rule-of-thirds grid clipped inside the circle while adjusting
    if (isCropInteracting) {
      cropCtx.beginPath();
      cropCtx.arc(cx, cy, r, 0, Math.PI * 2);
      cropCtx.clip();
      cropCtx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      cropCtx.lineWidth = Math.max(1.5, cropW / 320);
      for (let i = 1; i <= 2; i++) {
        const gx = (cropW / 3) * i, gy = (cropH / 3) * i;
        cropCtx.beginPath(); cropCtx.moveTo(gx, 0); cropCtx.lineTo(gx, cropH); cropCtx.stroke();
        cropCtx.beginPath(); cropCtx.moveTo(0, gy); cropCtx.lineTo(cropW, gy); cropCtx.stroke();
      }
    }
    cropCtx.restore();
    // Crisp white Instagram crop ring
    cropCtx.save();
    cropCtx.beginPath();
    cropCtx.arc(cx, cy, r, 0, Math.PI * 2);
    cropCtx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    cropCtx.lineWidth = Math.max(2, cropW / 220);
    cropCtx.stroke();
    cropCtx.restore();
    return;
  }

  if (cropAspectMode === 'original' && !isCropInteracting) return;
  if (isCropInteracting) {
    cropCtx.save();
    cropCtx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    cropCtx.lineWidth = Math.max(1.5, Math.max(cropW, cropH) / 360);
    for (let i = 1; i <= 2; i++) {
      const gx = (cropW / 3) * i, gy = (cropH / 3) * i;
      cropCtx.beginPath(); cropCtx.moveTo(gx, 0); cropCtx.lineTo(gx, cropH); cropCtx.stroke();
      cropCtx.beginPath(); cropCtx.moveTo(0, gy); cropCtx.lineTo(cropW, gy); cropCtx.stroke();
    }
    cropCtx.restore();
  }
}

window.cancelCrop = () => {
  isDragging = false;
  isCropInteracting = false;
  pinchStartDist = 0;
  document.getElementById('cropModal').classList.remove('show');
  rawCropImage = null;
};

window.applyCrop = () => {
  if (!rawCropImage) return;
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = cropW;
  exportCanvas.height = cropH;
  const eCtx = exportCanvas.getContext('2d');
  eCtx.fillStyle = '#000';
  eCtx.fillRect(0, 0, cropW, cropH);
  eCtx.translate(cropOffsetX, cropOffsetY);
  eCtx.scale(cropScale, cropScale);
  eCtx.drawImage(rawCropImage, 0, 0);
  const croppedDataUrl = exportCanvas.toDataURL('image/jpeg', 0.92);
  isDragging = false;
  isCropInteracting = false;
  pinchStartDist = 0;
  document.getElementById('cropModal').classList.remove('show');
  rawCropImage = null;
  if (activeCropType === 'post') {
    selectedImageData = croppedDataUrl;
    document.getElementById('photoPreview').src = selectedImageData;
    document.getElementById('photoPreviewWrap').classList.remove('hidden');
    document.getElementById('postMsg').textContent = '';
  } else if (activeCropType === 'avatar') {
    selectedAvatarData = croppedDataUrl;
    const avPrev = $('editAvatarPreview');
    if (avPrev) avPrev.innerHTML = `<img src="${croppedDataUrl}" alt="Avatar">`;
    if (typeof window.qgToast === 'function') window.qgToast('Photo ready — tap Done to save ✓');
  }
};

function bindCropCanvasEvents() {
  const c = document.getElementById('cropCanvas');
  if (!c || c._qgBound) return;
  c._qgBound = true;
  const clientToCanvas = (clientX, clientY) => {
    const r = c.getBoundingClientRect();
    const sx = cropW / Math.max(r.width, 1);
    const sy = cropH / Math.max(r.height, 1);
    return { x: (clientX - r.left) * sx, y: (clientY - r.top) * sy };
  };

  c.addEventListener('mousedown', e => {
    if (!rawCropImage) return;
    const pt = clientToCanvas(e.clientX, e.clientY);
    isDragging = true;
    startX = pt.x - cropOffsetX;
    startY = pt.y - cropOffsetY;
    pulseCropGrid(true);
    drawCrop();
  });
  window.addEventListener('mousemove', e => {
    if (!isDragging || !rawCropImage) return;
    const pt = clientToCanvas(e.clientX, e.clientY);
    cropOffsetX = pt.x - startX;
    cropOffsetY = pt.y - startY;
    clampCropOffsets();
    drawCrop();
  });
  window.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    pulseCropGrid(false);
  });

  c.addEventListener('wheel', e => {
    if (!rawCropImage || !minCropScale) return;
    e.preventDefault();
    const pt = clientToCanvas(e.clientX, e.clientY);
    const currRatio = cropScale / minCropScale;
    const delta = e.deltaY < 0 ? 0.14 : -0.14;
    window.setCropZoom(currRatio + delta, pt.x, pt.y);
  }, { passive: false });

  c.addEventListener('touchstart', e => {
    if (!rawCropImage) return;
    if (e.touches.length === 1) {
      e.preventDefault();
      pinchStartDist = 0;
      const pt = clientToCanvas(e.touches[0].clientX, e.touches[0].clientY);
      isDragging = true;
      startX = pt.x - cropOffsetX;
      startY = pt.y - cropOffsetY;
      pulseCropGrid(true);
      drawCrop();
    } else if (e.touches.length === 2) {
      e.preventDefault();
      isDragging = false;
      const [t0, t1] = [e.touches[0], e.touches[1]];
      pinchStartDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY) || 1;
      pinchStartZoom = minCropScale ? (cropScale / minCropScale) : 1;
      const mid = clientToCanvas((t0.clientX + t1.clientX) / 2, (t0.clientY + t1.clientY) / 2);
      pinchMidX = mid.x; pinchMidY = mid.y;
      pulseCropGrid(true);
      drawCrop();
    }
  }, { passive: false });

  c.addEventListener('touchmove', e => {
    if (!rawCropImage) return;
    if (e.touches.length === 1 && isDragging) {
      e.preventDefault();
      const pt = clientToCanvas(e.touches[0].clientX, e.touches[0].clientY);
      cropOffsetX = pt.x - startX;
      cropOffsetY = pt.y - startY;
      clampCropOffsets();
      drawCrop();
    } else if (e.touches.length === 2 && pinchStartDist > 0) {
      e.preventDefault();
      const [t0, t1] = [e.touches[0], e.touches[1]];
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY) || pinchStartDist;
      const mid = clientToCanvas((t0.clientX + t1.clientX) / 2, (t0.clientY + t1.clientY) / 2);
      const nextZoom = Math.max(1, Math.min(4, pinchStartZoom * (dist / pinchStartDist)));
      const nextScale = minCropScale * nextZoom;
      if (cropScale > 0) {
        cropOffsetX = mid.x - ((pinchMidX - cropOffsetX) / cropScale) * nextScale;
        cropOffsetY = mid.y - ((pinchMidY - cropOffsetY) / cropScale) * nextScale;
      }
      cropScale = nextScale;
      pinchMidX = mid.x; pinchMidY = mid.y;
      clampCropOffsets();
      syncCropZoomSlider();
      pulseCropGrid(true);
      drawCrop();
    }
  }, { passive: false });

  c.addEventListener('touchend', e => {
    if (e.touches.length === 1) {
      pinchStartDist = 0;
      const pt = clientToCanvas(e.touches[0].clientX, e.touches[0].clientY);
      isDragging = true;
      startX = pt.x - cropOffsetX;
      startY = pt.y - cropOffsetY;
    } else if (e.touches.length === 0) {
      isDragging = false;
      pinchStartDist = 0;
      pulseCropGrid(false);
    }
  });
}
setTimeout(bindCropCanvasEvents, 400);

window.closeStorySubModal = modalId => {
  $(modalId)?.classList.remove('show');
  if ($('storyViewer')?.classList.contains('show')) {
    if (storyTimer) clearTimeout(storyTimer);
    storyTimer = setTimeout(() => nextStory(), 4000);
  }
};

window.openStoryActivity = async () => {
  const st = activeStories[currentStoryIdx];
  if (!st) return;
  if (storyTimer) clearTimeout(storyTimer);
  $('storyViewersCountTitle').textContent = '👁 Loading viewers...';
  $('storyViewersList').innerHTML = '<div class="muted small" style="padding:14px;text-align:center">Checking views...</div>';
  $('storyActivityModal').classList.add('show');
  try {
    const snap = await getDocs(collection(db, 'stories', st.id, 'views'));
    const count = snap.size;
    $('storyViewersCountTitle').textContent = `👁 Seen by ${count} ${count === 1 ? 'person' : 'people'}`;
    if (count === 0) {
      $('storyViewersList').innerHTML = '<div class="muted small" style="padding:20px;text-align:center">No viewers yet. When followers view your story, their names will appear here.</div>';
    } else {
      const stk = st.interactiveSticker;
      $('storyViewersList').innerHTML = snap.docs.map(d => {
        const v = d.data();
        const extras = [];
        if (v.reaction) extras.push(v.reaction);
        if (typeof v.voteIdx === 'number' && stk?.options?.[v.voteIdx]) extras.push(`Voted: ${stk.options[v.voteIdx]}`);
        if (v.questionReply) extras.push(`"${v.questionReply}"`);
        if (typeof v.sliderValue === 'number') extras.push(`${stk?.emoji || '🔥'} ${v.sliderValue}%`);
        const rightTxt = extras.length ? extras.join(' • ') : 'Viewed';
        return `<div class="row" style="cursor:pointer" onclick="closeStorySubModal('storyActivityModal');closeStoryViewer();openUserProfile('${v.uid || d.id}')">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
            ${avatarHtml(v.photoURL, v.displayName)}
            <div style="min-width:0">
              <b>${esc(v.displayName || 'Member')}</b>
              ${v.username ? `<div class="muted small">@${esc(v.username)}</div>` : ''}
            </div>
          </div>
          <span class="muted small" style="max-width:45%;text-align:right">${esc(rightTxt)}</span>
        </div>`;
      }).join('');
    }
  } catch (e) {
    $('storyViewersCountTitle').textContent = '👁 Story Views';
    $('storyViewersList').innerHTML = `<div class="muted small" style="padding:14px">${esc(e.message)}</div>`;
  }
};

window.openStoryShare = () => {
  if (storyTimer) clearTimeout(storyTimer);
  $('storyShareModal').classList.add('show');
};

window.shareStoryWhatsApp = () => {
  const st = activeStories[currentStoryIdx];
  const url = `${location.origin}/#story-${st?.id || ''}`;
  const msg = encodeURIComponent(`Check out ${st?.authorName || 'my'} story on Quickgram: ${url}`);
  window.open(`https://wa.me/?text=${msg}`, '_blank');
};

window.copyStoryLink = () => {
  const st = activeStories[currentStoryIdx];
  const url = `${location.origin}/#story-${st?.id || ''}`;
  navigator.clipboard?.writeText(url);
  alert('Story link copied!');
  closeStorySubModal('storyShareModal');
};

window.nativeShareStory = () => {
  const st = activeStories[currentStoryIdx];
  const url = `${location.origin}/#story-${st?.id || ''}`;
  if (navigator.share) {
    navigator.share({ title: `${st?.authorName || 'Quickgram'} Story`, text: st?.text || 'Watch story on Quickgram', url }).catch(() => {});
  } else {
    copyStoryLink();
  }
};

let userHighlightsCache = [];
let selectedHighlightStoryIds = new Set();
let candidateHighlightStories = [];

function renderHighlightsBar(containerId, highlights, includeNewBtn) {
  const bar = $(containerId);
  if (!bar) return;
  const newBtnHtml = includeNewBtn ? `
    <div class="hl-item" onclick="openHighlightCreator()">
      <div class="hl-ring new-btn"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></div>
      <div class="hl-label">New</div>
    </div>` : '';

  const hlHtml = (highlights || []).map((hl, idx) => {
    const firstItem = (hl.items && hl.items[0]) || {};
    const thumb = firstItem.imageData
      ? `<img src="${firstItem.imageData}" alt="${esc(hl.title || 'Highlight')}">`
      : `<div class="hl-thumb-text">${esc((firstItem.text || hl.title || '★').slice(0, 14))}</div>`;
    const pinBadge = hl.pinned ? `<div class="hl-pin-badge" title="Pinned Highlight">📌</div>` : '';
    return `
      <div class="hl-item" onclick="openHighlightViewer('${containerId}', ${idx})">
        ${pinBadge}
        <div class="hl-ring">${thumb}</div>
        <div class="hl-label">${esc(hl.title || 'Highlight')}</div>
      </div>`;
  }).join('');

  bar.innerHTML = newBtnHtml + hlHtml;
  if (!includeNewBtn) {
    bar.classList.toggle('hidden', !highlights || highlights.length === 0);
  }
}

async function loadUserHighlights(uid, containerId, includeNewBtn) {
  if (!uid) return;
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'highlights'));
    const list = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => {
        if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
        return (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0);
      });
    if (includeNewBtn) userHighlightsCache = list;
    else window._visitedHighlightsCache = list;
    renderHighlightsBar(containerId, list, includeNewBtn);
  } catch (_) {
    if (includeNewBtn) renderHighlightsBar(containerId, [], true);
  }
}

window.openHighlightCreator = async (preselectedStory = null) => {
  if (storyTimer) clearTimeout(storyTimer);
  if (!user) return;
  selectedHighlightStoryIds = new Set();
  candidateHighlightStories = [];
  $('highlightTitleInput').value = preselectedStory?.text ? preselectedStory.text.slice(0, 20) : '';

  const seenIds = new Set();
  if (preselectedStory) {
    const pid = preselectedStory.id || ('current_' + Date.now());
    candidateHighlightStories.push({ ...preselectedStory, id: pid });
    selectedHighlightStoryIds.add(pid);
    seenIds.add(pid);
  }

  try {
    const stSnap = await getDocs(query(collection(db, 'stories'), where('authorId', '==', user.uid), limit(40)));
    stSnap.docs.forEach(d => {
      if (!seenIds.has(d.id)) {
        seenIds.add(d.id);
        candidateHighlightStories.push({ id: d.id, ...d.data() });
      }
    });
  } catch (_) {}

  userHighlightsCache.forEach(hl => {
    (hl.items || []).forEach(it => {
      const sid = it.id || ('hl_item_' + Math.random().toString(36).slice(2, 8));
      if (!seenIds.has(sid)) {
        seenIds.add(sid);
        candidateHighlightStories.push({ ...it, id: sid });
      }
    });
  });

  const grid = $('highlightStoryPicker');
  if (!candidateHighlightStories.length) {
    grid.innerHTML = '<div class="muted small" style="grid-column:1/-1;padding:16px;text-align:center">No stories found yet. Share a story first or enter a highlight name.</div>';
  } else {
    grid.innerHTML = candidateHighlightStories.map(st => {
      const sel = selectedHighlightStoryIds.has(st.id);
      const inner = st.imageData
        ? `<img src="${st.imageData}" alt="Story">`
        : `<div style="width:100%;height:100%;display:grid;place-items:center;padding:8px;font-size:11px;color:#fff;text-align:center">${esc(st.text || 'Story')}</div>`;
      return `
        <div class="hl-pick-card ${sel ? 'selected' : ''}" id="hlpick-${st.id}" onclick="toggleHighlightStoryPick('${st.id}')">
          ${inner}
          <div class="hl-pick-check">${sel ? '✓' : ''}</div>
        </div>`;
    }).join('');
  }

  $('createHighlightModal').classList.add('show');
};

window.toggleHighlightStoryPick = id => {
  const card = $('hlpick-' + id);
  if (!card) return;
  const check = card.querySelector('.hl-pick-check');
  if (selectedHighlightStoryIds.has(id)) {
    selectedHighlightStoryIds.delete(id);
    card.classList.remove('selected');
    if (check) check.textContent = '';
  } else {
    selectedHighlightStoryIds.add(id);
    card.classList.add('selected');
    if (check) check.textContent = '✓';
  }
};

window.saveStoryHighlight = async () => {
  if (!user) return;
  const title = $('highlightTitleInput').value.trim() || 'Highlight';
  const chosenItems = candidateHighlightStories
    .filter(st => selectedHighlightStoryIds.has(st.id))
    .map(st => ({
      id: st.id,
      imageData: st.imageData || '',
      text: st.text || '',
      authorId: user.uid,
      authorName: st.authorName || user.displayName || 'Member',
      authorPhoto: st.authorPhoto || user.photoURL || '',
      savedAt: Date.now()
    }));

  if (!chosenItems.length && !title) {
    alert('Please select at least one story or enter a highlight name.');
    return;
  }

  const btn = $('saveHighlightBtn');
  if (btn) btn.disabled = true;
  try {
    await addDoc(collection(db, 'users', user.uid, 'highlights'), {
      title,
      items: chosenItems,
      createdAt: serverTimestamp()
    });
    $('createHighlightModal').classList.remove('show');
    await loadUserHighlights(user.uid, 'myHighlightsBar', true);
    alert(`⭐ "${title}" added to Highlights! It stays permanently even after 24 hours.`);
  } catch (e) {
    alert(e.message);
  } finally {
    if (btn) btn.disabled = false;
  }
};

window.openStoryHighlight = () => {
  const st = activeStories[currentStoryIdx];
  if (!st) return;
  openHighlightCreator(st);
};

window.openHighlightViewer = (containerId, idx) => {
  const list = containerId === 'myHighlightsBar' ? userHighlightsCache : (window._visitedHighlightsCache || []);
  const hl = list[idx];
  if (!hl) return;
  window._activeHighlightContext = { id: hl.id, pinned: !!hl.pinned, isMine: containerId === 'myHighlightsBar' };
  const items = (hl.items && hl.items.length > 0)
    ? hl.items.map(it => ({
        id: it.id,
        authorId: it.authorId || user.uid,
        authorName: hl.title || 'Highlight',
        authorPhoto: it.imageData || it.authorPhoto || '',
        imageData: it.imageData || '',
        text: it.text || hl.title || '',
        createdAt: hl.createdAt
      }))
    : [{
        id: hl.id,
        authorId: user.uid,
        authorName: hl.title || 'Highlight',
        authorPhoto: '',
        imageData: '',
        text: hl.title || 'Highlight',
        createdAt: hl.createdAt
      }];

  groupedStoryUsers = [{
    authorId: user.uid,
    authorName: hl.title || 'Highlight',
    authorPhoto: items[0]?.authorPhoto || '',
    stories: items
  }];
  currentUserGroupIdx = 0;
  activeStories = items;
  currentStoryIdx = 0;
  renderStoryViewer();
  $('storyViewer').classList.add('show');
};

window.saveCurrentStoryMedia = () => {
  const st = activeStories[currentStoryIdx];
  if (!st?.imageData) { alert('No image available to save.'); return; }
  const a = document.createElement('a');
  a.href = st.imageData;
  a.download = `quickgram-story-${st.id || Date.now()}.jpg`;
  a.click();
  closeStorySubModal('storyMoreModal');
};

window.togglePinHighlight = async (hlId) => {
  if (!user || !hlId) return;
  if (!hasCreatorProAccess()) {
    closeStorySubModal('storyMoreModal');
    $('storyViewer')?.classList.remove('show');
    if (typeof window.qgToast === 'function') window.qgToast('Pinned Highlights is a Creator Pro feature 📌');
    openVerifiedPlansModal();
    return;
  }
  const hl = userHighlightsCache.find(x => x.id === hlId);
  const nextPinned = !(hl?.pinned);
  try {
    await updateDoc(doc(db, 'users', user.uid, 'highlights', hlId), { pinned: nextPinned });
    closeStorySubModal('storyMoreModal');
    $('storyViewer')?.classList.remove('show');
    await loadUserHighlights(user.uid, 'myHighlightsBar', true);
    if (typeof window.qgToast === 'function') window.qgToast(nextPinned ? 'Highlight pinned 📌' : 'Highlight unpinned');
  } catch (e) {
    alert(e.message);
  }
};

window.openStoryMore = () => {
  const st = activeStories[currentStoryIdx];
  if (!st) return;
  if (storyTimer) clearTimeout(storyTimer);
  const isMine = st.authorId === user.uid;
  const hlCtx = window._activeHighlightContext;
  const topCards = isMine ? `
    <div class="ig-sheet-top">
      <button class="ig-qcard" onclick="saveCurrentStoryMedia()">
        <span class="ico"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></span><span>Save</span>
      </button>
      <button class="ig-qcard" onclick="closeStorySubModal('storyMoreModal');openStoryShare()">
        <span class="ico">${igSvgShare}</span><span>Share</span>
      </button>
      <button class="ig-qcard" onclick="closeStorySubModal('storyMoreModal');openStoryHighlight()">
        <span class="ico"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span><span>Highlight</span>
      </button>
    </div>` : `
    <div class="ig-sheet-top">
      <button class="ig-qcard" onclick="closeStorySubModal('storyMoreModal');openStoryShare()">
        <span class="ico">${igSvgShare}</span><span>Share</span>
      </button>
      <button class="ig-qcard" onclick="closeStorySubModal('storyMoreModal');copyStoryLink()">
        <span class="ico"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></span><span>Copy link</span>
      </button>
      <button class="ig-qcard danger" onclick="closeStorySubModal('storyMoreModal');reportPost('${st.id}')">
        <span class="ico"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></span><span>Report</span>
      </button>
    </div>`;

  const pinItemHtml = (hlCtx && hlCtx.isMine)
    ? `<div class="ig-mitem" onclick="togglePinHighlight('${esc(hlCtx.id)}')"><span class="ig-mico">📌</span><span style="flex:1">${hlCtx.pinned ? 'Unpin Highlight' : 'Pin Highlight'}</span><span class="qg-creator-tag">PRO</span></div>`
    : '';

  const listItems = isMine
    ? `<div class="ig-mlist" style="margin-bottom:0">
        ${pinItemHtml}
        <div class="ig-mitem" onclick="closeStorySubModal('storyMoreModal');shareStoryWhatsApp()"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#25D366" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg></span><span>Share to WhatsApp</span></div>
        <div class="ig-mitem" onclick="closeStorySubModal('storyMoreModal');copyStoryLink()"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></span><span>Copy Story Link</span></div>
        <div class="ig-mitem danger" onclick="closeStorySubModal('storyMoreModal');deleteCurrentStory()"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></span><span>Delete</span></div>
      </div>`
    : `<div class="ig-mlist" style="margin-bottom:0">
        <div class="ig-mitem" onclick="closeStorySubModal('storyMoreModal');shareStoryWhatsApp()"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#25D366" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg></span><span>Share to WhatsApp</span></div>
        <div class="ig-mitem" onclick="closeStorySubModal('storyMoreModal');showAboutAccount('${st.authorId || ''}')"><span class="ig-mico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span><span>About this account</span></div>
      </div>`;

  $('storyMoreBody').innerHTML = topCards + listItems;
  $('storyMoreModal').classList.add('show');
};


// LOGIN FLASH FIX: Ye wala setTimeout hi Login jhalak ka asli kaaran tha.
// Ye 400ms me bina check kiye hi 'auth' screen ko active kar deta tha,
// isliye pehle se logged in hone par bhi Login dikh jata tha.
// Ab ye Login nahi dikhayega - sirf Q wala Splash dikhayega, jab tak Firebase check na ho jaye.
(function(){
  // Sabhi screen pehle se chhupao, taaki Login jhalak na dikhe
  try{
    document.querySelectorAll('.screen').forEach(function(s){ s.classList.remove('active'); });
    var _nav = document.getElementById('nav'); if(_nav) _nav.classList.add('hidden');
    var _mh = document.getElementById('mainHeader'); if(_mh) _mh.classList.add('hidden');
  }catch(e){}
  // Q wala Splash banao
  if(!document.getElementById('qg-splash')){
    var _s = document.createElement('div');
    _s.id = 'qg-splash';
    _s.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#fff;display:flex;align-items:center;justify-content:center;flex-direction:column;';
    _s.innerHTML = '<div style="font-family:cursive;font-size:48px;font-weight:bold;background:linear-gradient(45deg,#833ab4,#fd1d1d,#fcb045);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Quickgram</div><div style="margin-top:12px;width:28px;height:28px;border:3px solid #eee;border-top:3px solid #fd1d1d;border-radius:50%;animation:qgspin 0.8s linear infinite;"></div><style>@keyframes qgspin{to{transform:rotate(360deg)}}</style>';
    document.body.appendChild(_s);
  }
  // Safety: Agar 4 sec me bhi Firebase se jawab na aaye, tabhi Login dikhao, usse pehle nahi
  setTimeout(function(){
    if(!window._qgAuthDecided){
      var _sp2 = document.getElementById('qg-splash'); if(_sp2) _sp2.remove();
      var _auth = document.getElementById('auth');
      if(_auth && !document.querySelector('.screen.active')){
        _auth.classList.add('active');
      }
    }
  }, 4000);
})();

setTimeout(() => {
  const m = document.getElementById('createAccountModal');
  if (m && m.classList.contains('hidden')) {
    m.style.display = 'none';
  }
}, 200);

// =========================================================================
// SHARE QUICKGRAM APP + DIRECT APP DOWNLOAD LANDING (?download=1)
// =========================================================================
window._deferredPwaPrompt = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  window._deferredPwaPrompt = e;
});

function getQuickgramPublicBaseUrl() {
  const href = String(window.location.href || '');
  if (!href || /^(capacitor:|file:|https?:\/\/(localhost|127\.0\.0\.1|10\.|192\.168\.))/i.test(href)) {
    return 'https://quickmusicindia2.github.io/Quickgram-2.0/';
  }
  return `${window.location.origin}${window.location.pathname}`;
}

window.getQuickgramAppShareUrl = () => {
  const base = getQuickgramPublicBaseUrl();
  const ref = user?.uid ? encodeURIComponent(user.displayName || user.uid.slice(0, 12)) : '';
  return `${base}?download=1${ref ? '&ref=' + ref : ''}`;
};

window.openShareAppModal = () => {
  const url = window.getQuickgramAppShareUrl();
  const inp = $('shareAppUrlInput');
  if (inp) inp.value = url;
  $('shareAppModal')?.classList.add('show');
};

window.copyQuickgramShareLink = async () => {
  const url = window.getQuickgramAppShareUrl();
  try {
    await navigator.clipboard.writeText(url);
    if (typeof window.qgToast === 'function') window.qgToast('App download link copied ✓');
  } catch (_) {
    prompt('Copy Quickgram App Link:', url);
  }
};

window.shareQuickgramAppNative = async () => {
  const url = window.getQuickgramAppShareUrl();
  const sharePayload = {
    title: 'Quickgram — Download App',
    text: 'Join me on Quickgram! Download & install the app from this link:',
    url
  };
  if (navigator.share) {
    try {
      await navigator.share(sharePayload);
      $('shareAppModal')?.classList.remove('show');
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  await window.copyQuickgramShareLink();
};

window.shareQuickgramToWhatsApp = () => {
  const url = window.getQuickgramAppShareUrl();
  const msg = encodeURIComponent(`Join me on Quickgram! Tap here to download the app: ${url}`);
  window.open(`https://wa.me/?text=${msg}`, '_blank', 'noopener');
};

window.shareQuickgramToInstagramOrCopy = async () => {
  await window.copyQuickgramShareLink();
  if (typeof window.qgToast === 'function') {
    window.qgToast('Link copied! Paste in Instagram DM, Story or Bio 📸');
  }
};

window.openAppDownloadLanding = async (inviterName = '') => {
  const sub = $('appDownloadInviteSub');
  if (sub) {
    sub.textContent = inviterName
      ? `${inviterName} invited you to Quickgram! Download Android APK or install the Web App.`
      : 'Photos, Reels, Stories with Music & HD Video Calls — install directly on your phone.';
  }
  try {
    const dlSnap = await getDoc(doc(db, 'appConfig', 'appDownload')).catch(() => null);
    const apkUrl = dlSnap?.exists() ? (dlSnap.data()?.apkUrl || '') : '';
    const apkBtn = $('appDirectApkBtn');
    if (apkBtn && apkUrl) apkBtn.href = apkUrl;
  } catch (_) {}
  $('appDownloadLandingModal')?.classList.add('show');
};

window.handleDirectApkDownloadClick = () => {
  if (typeof window.qgToast === 'function') window.qgToast('Opening Quickgram APK Download 📲');
};

window.triggerQuickgramPwaInstall = async () => {
  if (window._deferredPwaPrompt) {
    try {
      window._deferredPwaPrompt.prompt();
      await window._deferredPwaPrompt.userChoice;
      window._deferredPwaPrompt = null;
      $('appDownloadLandingModal')?.classList.remove('show');
      return;
    } catch (_) {}
  }
  alert('To install on your phone:\n• Android Chrome: Tap browser menu (⋮) -> "Install app" / "Add to Home screen"\n• iPhone Safari: Tap Share icon -> "Add to Home Screen"');
};

(function checkSharedDownloadInviteOnBoot() {
  try {
    const params = new URLSearchParams(window.location.search || '');
    if (params.has('download') || params.has('invite')) {
      const refName = params.get('ref') || '';
      setTimeout(() => {
        window.openAppDownloadLanding(refName);
      }, 900);
    }
  } catch (_) {}
})();
