import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithCredential, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, getDocs, query, where, orderBy, limit, serverTimestamp, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyDL3otcaTjCGQ0JQAieCHIpXHkf6fNggBU",
  authDomain: "quickgram-28049.firebaseapp.com",
  projectId: "quickgram-28049",
  storageBucket: "quickgram-28049.firebasestorage.app",
  messagingSenderId: "1093661213076",
  appId: "1:1093661213076:web:9b791ebd8134f116e24f81",
  measurementId: "G-2530N7MDBD"
};

const WEB_CLIENT_ID = "1093661213076-tamc8b03krg3eqiesrn2kavnl673iqmo.apps.googleusercontent.com";
const configured = !Object.values(firebaseConfig).some(v => String(v).includes("PASTE_"));

let app, auth, db, storage, user = null, signup = true, activeChat = null, unsubMessages = null, commentPost = null;


if (configured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);

  onAuthStateChanged(auth, async u => {
    user = u;
    if (u) {
      document.getElementById('nav').classList.remove('hidden');
      await ensureUser();
      await loadProfile();
      go('feed');
      loadFeed();
      loadRequests();
    } else {
      document.getElementById('nav').classList.add('hidden');
      go('auth');
    }
  });
} else {
  document.getElementById('authMsg').textContent = "Setup needed: add your Firebase Web App config in app.js before using real accounts.";
}

const $ = id => document.getElementById(id);

window.toggleAuth = () => {
  signup = !signup;
  $('authHeading').textContent = signup ? 'Create your account' : 'Welcome back';
  $('nameField').classList.toggle('hidden', !signup);
  document.querySelector('#auth .btn').textContent = signup ? 'Create account' : 'Log in';
  $('authToggle').textContent = signup ? 'I already have an account' : 'Create a new account';
};

window.authAction = async () => {
  if (!configured) {
    $('authMsg').textContent = 'Firebase is not configured yet. Follow the README setup steps.';
    return;
  }
  let email = $('email').value.trim(), password = $('password').value, name = $('displayName').value.trim();
  if (password.length < 8) {
    $('authMsg').textContent = 'Use a password with at least 8 characters.';
    return;
  }
  try {
    if (signup) {
      if (name.length < 2) throw Error('Enter a display name (at least 2 characters).');
      let cred = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, 'users', cred.user.uid), { displayName: name, isPrivate: true, createdAt: serverTimestamp() });
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    $('authMsg').textContent = '';
  } catch (e) {
    $('authMsg').textContent = e.message;
  }
};



async function ensureUser() {
  let r = doc(db, 'users', user.uid), s = await getDoc(r);
  if (!s.exists()) {
    const fallbackName = user.displayName || (user.email ? user.email.split('@')[0] : 'Member');
    await setDoc(r, {
      displayName: fallbackName,
      photoURL: user.photoURL || '',
      isPrivate: true,
      createdAt: serverTimestamp()
    });
  }
}

let socialLoginInitialized = false;

window.googleLogin = async () => {
  $('authMsg').textContent = 'Opening Google Sign-In...';
  try {
    const SocialLogin = window.Capacitor?.Plugins?.SocialLogin;
    if (!SocialLogin) {
      throw new Error('SocialLogin plugin not loaded.');
    }
    if (!socialLoginInitialized) {
      await SocialLogin.initialize({
        google: {
          webClientId: WEB_CLIENT_ID,
          mode: 'online',
        },
      });
      socialLoginInitialized = true;
    }
    const res = await SocialLogin.login({
      provider: 'google',
    });
    const idToken = res?.result?.idToken;
    if (!idToken) {
      throw new Error('No ID token received: ' + JSON.stringify(res));
    }
    const cred = GoogleAuthProvider.credential(idToken);
    await signInWithCredential(auth, cred);
    $('authMsg').textContent = '';
  } catch (e) {
    const details = JSON.stringify(e, Object.getOwnPropertyNames(e));
    $('authMsg').textContent = 'Error: ' + (e.code || '') + ' | ' + (e.message || '') + ' | ' + details;
  }
};
      socialLoginInitialized = true;
    }
    const res = await SocialLogin.login({
      provider: 'google',
      options: {
        scopes: ['email', 'profile'],
      },
    });
    const idToken = res?.result?.idToken;
    if (!idToken) {
      throw new Error('No ID token received: ' + JSON.stringify(res));
    }
    const cred = GoogleAuthProvider.credential(idToken);
    await signInWithCredential(auth, cred);
    $('authMsg').textContent = '';
  } catch (e) {
    const details = JSON.stringify(e, Object.getOwnPropertyNames(e));
    $('authMsg').textContent = 'Error: ' + (e.code || '') + ' | ' + (e.message || '') + ' | ' + details;
  }
};
window.go = id => {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  document.querySelectorAll('.tab').forEach((t, i) => t.classList.toggle('active', ['feed', 'discover', 'create', 'inbox', 'profile'][i] === id));
  if (id === 'feed') loadFeed();
  if (id === 'discover') searchUsers();
  if (id === 'inbox') loadChats();
};

window.logout = async () => {
  try {
    if (window.Capacitor?.Plugins?.GoogleAuth) {
      await window.Capacitor.Plugins.GoogleAuth.signOut();
    }
  } catch (_) {}
  await signOut(auth);
};

async function loadProfile() {
  let s = await getDoc(doc(db, 'users', user.uid)), d = s.data() || {};
  $('myName').textContent = d.displayName || user.displayName || 'Member';
  $('myEmail').textContent = user.email || '';
  $('myAvatar').textContent = ($('myName').textContent || 'Q')[0].toUpperCase();
  let p = await getDocs(query(collection(db, 'posts'), where('authorId', '==', user.uid), limit(30)));
  $('postCount').textContent = p.size;
  $('myPosts').innerHTML = p.docs.map(x => `<div class="tile">▧</div>`).join('');
  let f = await getDocs(collection(db, 'users', user.uid, 'followers'));
  let g = await getDocs(collection(db, 'users', user.uid, 'following'));
  $('followerCount').textContent = f.size;
  $('followingCount').textContent = g.size;
}

async function loadFeed() {
  if (!user) return;
  try {
    let following = await getDocs(collection(db, 'users', user.uid, 'following'));
    let ids = [user.uid, ...following.docs.map(x => x.id)];
    let docs = [];
    for (let i = 0; i < ids.length; i += 10) {
      let batch = ids.slice(i, i + 10);
      let snap = await getDocs(query(collection(db, 'posts'), where('authorId', 'in', batch), limit(30)));
      docs.push(...snap.docs);
    }
    docs.sort((a, b) => (b.data().createdAt?.seconds || 0) - (a.data().createdAt?.seconds || 0));
    $('feedList').innerHTML = docs.map(s => postHtml(s.id, s.data())).join('') || '<div class="card muted">No posts from your connections yet. Find people you know or share your first post.</div>';
  } catch (e) {
    $('feedList').innerHTML = '<div class="card muted">Feed could not load. Check Firestore setup and indexes.</div>';
  }
}

function postHtml(id, p) {
  return `<article class="post"><div class="posthead"><div class="avatar">${esc((p.authorName || 'Q')[0].toUpperCase())}</div><div class="grow"><b>${esc(p.authorName || 'Member')}</b><div class="muted small">Quickgram</div></div><button class="icon" onclick="reportPost('${id}')">⋯</button></div><div class="postimg">${p.imageUrl ? `<img src="${p.imageUrl}" alt="Post image">` : '💜'}</div><div class="actions"><button onclick="likePost('${id}')">♡</button><button onclick="openComments('${id}')">♧</button><button onclick="sharePost('${id}')">↗</button></div><div class="caption"><b>${esc(p.authorName || 'Member')}</b> ${esc(p.caption || '')}</div><div class="caption muted small">${p.likeCount || 0} likes</div></article>`;
}

window.createPost = async () => {
  if (!user) return;
  let caption = $('caption').value.trim(), file = $('photo').files[0];
  if (!caption && !file) {
    $('postMsg').textContent = 'Add a caption or choose a photo.';
    return;
  }
  try {
    let imageUrl = '';
    if (file) {
      if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) throw Error('Choose an image under 5 MB.');
      let path = ref(storage, `postImages/${user.uid}/${Date.now()}_${file.name}`);
      await uploadBytes(path, file);
      imageUrl = await getDownloadURL(path);
    }
    let me = await getDoc(doc(db, 'users', user.uid));
    await addDoc(collection(db, 'posts'), { authorId: user.uid, authorName: me.data().displayName, caption, imageUrl, likeCount: 0, createdAt: serverTimestamp() });
    $('caption').value = '';
    $('photo').value = '';
    $('postMsg').textContent = 'Post published.';
    go('feed');
  } catch (e) {
    $('postMsg').textContent = e.message;
  }
};

window.likePost = async id => {
  try {
    let l = doc(db, 'posts', id, 'likes', user.uid), s = await getDoc(l);
    if (s.exists()) await deleteDoc(l);
    else await setDoc(l, { userId: user.uid, createdAt: serverTimestamp() });
    let all = await getDocs(collection(db, 'posts', id, 'likes'));
    await updateDoc(doc(db, 'posts', id), { likeCount: all.size });
    loadFeed();
  } catch (e) {
    alert(e.message);
  }
};

window.openComments = async id => {
  commentPost = id;
  let s = await getDocs(query(collection(db, 'posts', id, 'comments'), orderBy('createdAt', 'asc'), limit(50)));
  $('commentList').innerHTML = s.docs.map(x => `<p><b>${esc(x.data().authorName)}</b> ${esc(x.data().text)}</p>`).join('') || '<p class="muted">No comments yet.</p>';
  $('commentModal').classList.add('show');
};

window.sendComment = async () => {
  let text = $('commentText').value.trim();
  if (!text) return;
  let me = await getDoc(doc(db, 'users', user.uid));
  await addDoc(collection(db, 'posts', commentPost, 'comments'), { authorId: user.uid, authorName: me.data().displayName, text, createdAt: serverTimestamp() });
  $('commentText').value = '';
  openComments(commentPost);
};

window.searchUsers = async () => {
  if (!user) return;
  let qtext = ($('searchBox').value || '').toLowerCase();
  let s = await getDocs(query(collection(db, 'users'), limit(50)));
  $('usersList').innerHTML = s.docs.filter(x => x.id !== user.uid && (x.data().displayName || '').toLowerCase().includes(qtext)).map(x => `<div class="card row"><span>${esc(x.data().displayName || 'Member')}</span><button class="btn2" onclick="followUser('${x.id}')">Request follow</button></div>`).join('');
};

window.followUser = async uid => {
  try {
    await setDoc(doc(db, 'followRequests', uid + '_' + user.uid), { from: user.uid, to: uid, createdAt: serverTimestamp() });
    alert('Follow request sent.');
  } catch (e) {
    alert(e.message);
  }
};

async function loadRequests() {
  let s = await getDocs(query(collection(db, 'followRequests'), where('to', '==', user.uid)));
  $('requests').innerHTML = s.docs.map(x => `<div class="card row"><span>Follow request</span><button class="btn2" onclick="acceptRequest('${x.id}','${x.data().from}')">Accept</button></div>`).join('') || '<div class="card muted">No new requests.</div>';
}

window.acceptRequest = async (id, from) => {
  await setDoc(doc(db, 'users', user.uid, 'followers', from), { uid: from, createdAt: serverTimestamp() });
  await setDoc(doc(db, 'users', from, 'following', user.uid), { uid: user.uid, createdAt: serverTimestamp() });
  await deleteDoc(doc(db, 'followRequests', id));
  loadRequests();
  loadProfile();
};

window.reportPost = async id => {
  let reason = prompt('Why are you reporting this post?');
  if (!reason) return;
  await addDoc(collection(db, 'reports'), { reporterId: user.uid, postId: id, reason: reason.slice(0, 300), createdAt: serverTimestamp(), status: 'open' });
  alert('Report submitted.');
};

window.reportPrompt = async () => {
  let reason = prompt('Describe the issue (do not include private details):');
  if (reason) await addDoc(collection(db, 'reports'), { reporterId: user.uid, reason: reason.slice(0, 300), createdAt: serverTimestamp(), status: 'open' });
};

window.showBlocked = () => alert('Blocked-user management will be added in the next safety update.');

window.sharePost = id => {
  let url = location.href + '#post-' + id;
  if (navigator.share) navigator.share({ title: 'Quickgram post', url });
  else alert('Post link: ' + url);
};

async function loadChats() {
  if (!user) return;
  $('chatList').innerHTML = '<div class="card muted">Chat starts only with accepted connections. Open a connected profile to start a conversation. Chat directory setup is included in the next release.</div>';
}

window.sendMessage = () => alert('Messaging UI will be enabled after the mutual-connection chat rules are configured.');

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
