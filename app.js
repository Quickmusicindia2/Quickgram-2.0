import { SocialLogin } from "@capgo/capacitor-social-login";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithCredential, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, getDocs, query, where, orderBy, limit, serverTimestamp, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDL3otcaTjCGQ0JQAieCHIpXHkf6fNggBU",
  authDomain: "quickgram-28049.firebaseapp.com",
  projectId: "quickgram-28049",
  storageBucket: "quickgram-28049.firebasestorage.app",
  messagingSenderId: "1093661213076",
  appId: "1:1093661213076:web:9b791ebd8134f116e24f81",
  measurementId: "G-2530N7MDBD"
};

const WEB_CLIENT_ID = "1093661213076-tamc8b00krg3eq1esrn2kavn1673iqmo.apps.googleusercontent.com";
const configured = !Object.values(firebaseConfig).some(v => String(v).includes("PASTE_"));

let app, auth, db, user = null, signup = true, commentPost = null, selectedImageData = '';

if (configured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);

  onAuthStateChanged(auth, async u => {
    user = u;
    if (u) {
      document.getElementById('nav').classList.remove('hidden');
      await ensureUser();
      await loadProfile();
      go('feed');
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
window.$ = $;

window.toggleAuth = () => {
  signup = !signup;
  $('authHeading').textContent = signup ? 'Create your account' : 'Welcome back';
  $('nameField').classList.toggle('hidden', !signup);
  document.querySelector('#auth .btn').textContent = signup ? 'Create account' : 'Log in';
  $('authToggle').textContent = signup ? 'I already have an account' : 'Create a new account';
};

window.authAction = async () => {
  if (!configured) {
    $('authMsg').textContent = 'Firebase is not configured yet.';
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
    if (!socialLoginInitialized) {
      await SocialLogin.initialize({
        google: {
          webClientId: WEB_CLIENT_ID
        }
      });
      socialLoginInitialized = true;
    }

    const res = await SocialLogin.login({
      provider: 'google',
      options: {}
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
  if (id === 'profile') loadProfile();
  if (id === 'notifications') loadRequests();
};

window.logout = async () => {
  try {
    await SocialLogin.logout({ provider: 'google' });
  } catch (_) {}
  await signOut(auth);
};

// Photo selection & auto-compression (keeps image under ~200KB for fast free loading)
window.handlePhotoSelect = event => {
  const file = event.target.files?.[0];
  if (!file) return;
  $('postMsg').textContent = 'Optimizing photo...';
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX = 900;
      let w = img.width, h = img.height;
      if (w > h && w > MAX) { h = Math.round(h * MAX / w); w = MAX; }
      else if (h > MAX) { w = Math.round(w * MAX / h); h = MAX; }
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      selectedImageData = canvas.toDataURL('image/jpeg', 0.72);
      $('photoPreview').src = selectedImageData;
      $('photoPreviewWrap').classList.remove('hidden');
      $('postMsg').textContent = '';
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
};

window.clearPhoto = () => {
  selectedImageData = '';
  $('photoInput').value = '';
  $('photoPreview').src = '';
  $('photoPreviewWrap').classList.add('hidden');
};

async function loadProfile() {
  let s = await getDoc(doc(db, 'users', user.uid)), d = s.data() || {};
  const name = d.displayName || user.displayName || 'Member';
  $('myName').textContent = name;
  $('myEmail').textContent = user.email || '';
  if (d.photoURL || user.photoURL) {
    $('myAvatar').innerHTML = `<img src="${esc(d.photoURL || user.photoURL)}" alt="Avatar">`;
  } else {
    $('myAvatar').textContent = (name || 'Q')[0].toUpperCase();
  }
  let p = await getDocs(query(collection(db, 'posts'), where('authorId', '==', user.uid), limit(30)));
  const sortedPosts = p.docs.sort((a, b) => (b.data().createdAt?.seconds || 0) - (a.data().createdAt?.seconds || 0));
  $('postCount').textContent = sortedPosts.length;
  $('myPosts').innerHTML = sortedPosts.map(x => {
    const data = x.data();
    return data.imageData
      ? `<div class="tile"><img src="${data.imageData}" alt="Post"></div>`
      : `<div class="tile">${esc((data.caption || 'Post').slice(0, 35))}</div>`;
  }).join('');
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
    const htmlList = await Promise.all(docs.map(async s => {
      const likeSnap = await getDoc(doc(db, 'posts', s.id, 'likes', user.uid));
      return postHtml(s.id, s.data(), likeSnap.exists());
    }));
    $('feedList').innerHTML = htmlList.join('') || '<div class="card muted">No posts yet. Tap ⊞ below to share your first photo!</div>';
  } catch (e) {
    $('feedList').innerHTML = `<div class="card muted">Feed error: ${esc(e.message)}</div>`;
  }
}

function postHtml(id, p, isLiked) {
  const isMine = p.authorId === user.uid;
  const mediaHtml = p.imageData
    ? `<img src="${p.imageData}" alt="Post photo">`
    : `<div class="textcard">${esc(p.caption || '')}</div>`;
  const captionBlock = p.imageData && p.caption
    ? `<div class="caption"><b>${esc(p.authorName || 'Member')}</b> ${esc(p.caption)}</div>`
    : '';
  return `<article class="post" id="post-${id}">
    <div class="posthead">
      <div class="avatar">${esc((p.authorName || 'Q')[0].toUpperCase())}</div>
      <div class="grow"><b>${esc(p.authorName || 'Member')}</b><div class="muted small">Quickgram</div></div>
      <button class="icon" onclick="${isMine ? `deletePost('${id}')` : `reportPost('${id}')`}">${isMine ? '🗑' : '⋯'}</button>
    </div>
    <div class="postimg" ondblclick="likePost('${id}', true)">${mediaHtml}</div>
    <div class="actions">
      <button id="likebtn-${id}" onclick="likePost('${id}')">${isLiked ? '❤️' : '♡'}</button>
      <button onclick="openComments('${id}')">💬</button>
      <button onclick="sharePost('${id}')">↗</button>
    </div>
    <div class="caption muted small" id="likecount-${id}">${p.likeCount || 0} likes</div>
    ${captionBlock}
  </article>`;
}

window.createPost = async () => {
  if (!user) return;
  let caption = $('caption').value.trim();
  if (!caption && !selectedImageData) {
    $('postMsg').textContent = 'Select a photo or write a caption before publishing.';
    return;
  }
  $('publishBtn').disabled = true;
  $('postMsg').textContent = 'Publishing...';
  try {
    let me = await getDoc(doc(db, 'users', user.uid));
    await addDoc(collection(db, 'posts'), {
      authorId: user.uid,
      authorName: me.data()?.displayName || user.displayName || 'Member',
      caption,
      imageData: selectedImageData || '',
      likeCount: 0,
      createdAt: serverTimestamp()
    });
    $('caption').value = '';
    clearPhoto();
    $('postMsg').textContent = '';
    go('feed');
  } catch (e) {
    $('postMsg').textContent = e.message;
  } finally {
    $('publishBtn').disabled = false;
  }
};

window.deletePost = async id => {
  if (!confirm('Delete this post permanently?')) return;
  try {
    await deleteDoc(doc(db, 'posts', id));
    loadFeed();
    loadProfile();
  } catch (e) {
    alert(e.message);
  }
};

window.likePost = async (id, onlyAdd = false) => {
  try {
    let l = doc(db, 'posts', id, 'likes', user.uid), s = await getDoc(l);
    if (s.exists()) {
      if (onlyAdd) return;
      await deleteDoc(l);
    } else {
      await setDoc(l, { userId: user.uid, createdAt: serverTimestamp() });
    }
    let all = await getDocs(collection(db, 'posts', id, 'likes'));
    await updateDoc(doc(db, 'posts', id), { likeCount: all.size });
    const btn = $('likebtn-' + id);
    const cnt = $('likecount-' + id);
    if (btn) btn.textContent = !s.exists() ? '❤️' : '♡';
    if (cnt) cnt.textContent = `${all.size} likes`;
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
  await addDoc(collection(db, 'posts', commentPost, 'comments'), { authorId: user.uid, authorName: me.data()?.displayName || 'Member', text, createdAt: serverTimestamp() });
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
  if (!user) return;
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

window.showBlocked = () => alert('Blocked-user controls will be added in Settings.');

window.sharePost = id => {
  let url = location.href + '#post-' + id;
  if (navigator.share) navigator.share({ title: 'Quickgram post', url });
  else alert('Post link: ' + url);
};

async function loadChats() {
  if (!user) return;
  $('chatList').innerHTML = '<div class="card muted">Chat starts only with accepted connections. Mutual-follow chat is coming in the next step!</div>';
}

window.sendMessage = () => alert('Messaging UI will be enabled in Phase 3.');

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
                            
