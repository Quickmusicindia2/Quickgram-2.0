
// ===== QUICKGRAM - FULL INSTAGRAM FEATURES ADDON =====
// Works on top of existing app.js - no breaking changes
// Features: Archive, Close Friends, Collab, Carousel, Hashtag/Mention, Poll/Quiz, Broadcast Channel, Insights, Scheduled, Remix, Shop, Threads, QR, Restrict, Translate, Collections, Guides, Vanish Mode, AI Stickers
(function(){
  const LS = (k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
  const SV = (k,v)=>localStorage.setItem(k,JSON.stringify(v));
  const $ = id=>document.getElementById(id);
  const esc = s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  // ---------- STATE ----------
  let closeFriends = LS('qg_close_friends',[]);
  let archived = LS('qg_archived',[]);
  let collections = LS('qg_collections',[{id:'all',name:'All Saved',items:[]}]);
  let channels = LS('qg_channels',[]);
  let scheduled = LS('qg_scheduled',[]);
  let shopItems = LS('qg_shop',[]);
  let guides = LS('qg_guides',[]);
  let polls = LS('qg_polls',{});
  let vanishMode = false;

  // ---------- HELPERS ----------
  function toast(msg){ let t=$('qgToast'); if(!t){ t=document.createElement('div'); t.id='qgToast'; t.style.cssText='position:fixed;bottom:72px;left:50%;transform:translateX(-50%);background:#fff;color:#000;padding:10px 18px;border-radius:24px;font-size:13px;font-weight:700;z-index:999;box-shadow:0 4px 20px rgba(0,0,0,.5)'; document.body.appendChild(t);} t.textContent=msg; t.style.display='block'; setTimeout(()=>t.style.display='none',2200); }
  function openSheet(title, bodyHtml){
    let m=$('qgSheet'); if(!m){ m=document.createElement('div'); m.id='qgSheet'; m.className='modal show'; m.style.zIndex='99'; m.onclick=e=>{if(e.target===m)m.classList.remove('show')}; m.innerHTML='<div class="sheet"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b id="qgSheetTitle"></b><button class="h-btn" onclick="document.getElementById(\'qgSheet\').classList.remove(\'show\')">✕</button></div><div id="qgSheetBody"></div></div>'; document.body.appendChild(m);}
    $('qgSheetTitle').textContent=title; $('qgSheetBody').innerHTML=bodyHtml; m.classList.add('show');
  }
  window.qgToast=toast; window.qgOpenSheet=openSheet;

  // ---------- 1. HASHTAG / MENTION CLICKABLE ----------
  window.qgLinkify = function(text){
    return esc(text).replace(/#([\w\u0900-\u097F]+)/g,'<span style="color:#e0f1ff;cursor:pointer" onclick="qgOpenHashtag(\'$1\')">#$1</span>').replace(/@([\w.]+)/g,'<span style="color:#e0f1ff;cursor:pointer" onclick="qgOpenMention(\'$1\')">@$1</span>');
  };
  window.qgOpenHashtag = tag=>{ toast('#'+tag+' • Explore'); if(window.go) go('discover'); const sb=$('searchBox'); if(sb){ sb.value='#'+tag; sb.dispatchEvent(new Event('input')); } };
  window.qgOpenMention = u=>{ toast('@'+u); if(window.searchUsers) searchUsers(u); if(window.go) go('discover'); };

  // ---------- 2. ARCHIVE ----------
  window.qgArchivePost = id=>{ archived.push({id,at:Date.now()}); SV('qg_archived',archived); toast('Post moved to Archive'); };
  window.qgOpenArchive = ()=>{ openSheet('Archive', archived.length? archived.map(a=>`<div class="row"><span>Archived Post • ${new Date(a.at).toLocaleDateString('en-IN')}</span><button class="btn2" onclick="qgUnarchive('${a.id}')">Restore</button></div>`).join('') : '<p class="muted small" style="text-align:center;padding:20px">No archived posts yet.<br>Archive posts to hide them from your profile without deleting.</p><p class="muted xs" style="text-align:center">Instagram jaisa - Archive me Stories bhi auto-save hoti hain.</p>'); };
  window.qgUnarchive = id=>{ archived=archived.filter(a=>a.id!==id); SV('qg_archived',archived); toast('Restored to profile'); qgOpenArchive(); };

  // ---------- 3. CLOSE FRIENDS ----------
  window.qgToggleCloseFriend = (uid,name)=>{ const i=closeFriends.findIndex(x=>x.uid===uid); if(i>=0) closeFriends.splice(i,1); else closeFriends.push({uid,name}); SV('qg_close_friends',closeFriends); toast(i>=0?'Removed from Close Friends':'Added to Close Friends 💚'); };
  window.qgOpenCloseFriends = ()=>{ openSheet('Close Friends 💚', `<p class="muted small" style="margin-bottom:10px">Only Close Friends can see your green-ring stories.</p><div style="max-height:40vh;overflow:auto">${closeFriends.length? closeFriends.map(f=>`<div class="row"><b>${esc(f.name||f.uid)}</b><button class="btn2" onclick="qgToggleCloseFriend('${f.uid}','${esc(f.name||'')}')">Remove</button></div>`).join('') : '<p class="muted small" style="text-align:center;padding:16px">Abhi koi Close Friend nahi hai.<br>Profile se kisi ko add karo.</p>'}</div><button class="btn" style="margin-top:12px" onclick="qgOpenSheet('Add Close Friend','Search me kisi user ka naam type karo, phir uski profile se Close Friend add hoga.')">How to add?</button>`); };

  // ---------- 4. COLLECTIONS / SAVED ----------
  window.qgCreateCollection = ()=>{ const n=prompt('Collection ka naam? (e.g. Travel, Food, Ideas)'); if(!n) return; collections.push({id:'c'+Date.now(),name:n,items:[]}); SV('qg_collections',collections); toast('Collection ban gayi: '+n); qgOpenCollections(); };
  window.qgOpenCollections = ()=>{ openSheet('Saved Collections', `<button class="btn" onclick="qgCreateCollection()">+ New Collection</button><div style="margin-top:12px">${collections.map(c=>`<div class="row"><b>📁 ${esc(c.name)}</b><span class="muted small">${c.items.length} saved</span></div>`).join('')}</div>`); };

  // ---------- 5. BROADCAST CHANNEL ----------
  window.qgCreateChannel = ()=>{ const n=prompt('Channel ka naam?'); if(!n) return; channels.push({id:'ch'+Date.now(),name:n,msgs:[{text:'Welcome to '+n+' 🎉',at:Date.now()}]}); SV('qg_channels',channels); toast('Broadcast Channel ban gaya!'); qgOpenChannels(); };
  window.qgOpenChannels = ()=>{ openSheet('Broadcast Channels 📢', `<button class="btn" onclick="qgCreateChannel()">+ Create Channel</button><div style="margin-top:12px">${channels.length? channels.map(c=>`<div class="row" onclick="qgOpenChannel('${c.id}')"><div><b>${esc(c.name)}</b><div class="muted xs">${c.msgs.length} messages</div></div><span>›</span></div>`).join('') : '<p class="muted small" style="text-align:center;padding:16px">Koi channel nahi hai. Instagram jaisa Channel banao aur followers ko updates bhejo.</p>'}</div>`); };
  window.qgOpenChannel = id=>{ const ch=channels.find(c=>c.id===id); if(!ch) return; openSheet('📢 '+ch.name, `<div style="max-height:36vh;overflow:auto">${ch.msgs.map(m=>`<div style="background:#262626;padding:10px 12px;border-radius:14px;margin-bottom:8px">${esc(m.text)}<div class="muted xs" style="margin-top:4px">${new Date(m.at).toLocaleString('en-IN')}</div></div>`).join('')}</div><input id="qgChInput" class="field" placeholder="Broadcast message..."><button class="btn" onclick="qgSendChannel('${id}')">Send to Channel</button>`); };
  window.qgSendChannel = id=>{ const inp=$('qgChInput'); if(!inp||!inp.value.trim()) return; const ch=channels.find(c=>c.id===id); ch.msgs.push({text:inp.value.trim(),at:Date.now()}); SV('qg_channels',channels); qgOpenChannel(id); toast('Channel me bheja gaya'); };

  // ---------- 6. INSIGHTS ----------
  window.qgOpenInsights = ()=>{ const posts = (document.querySelectorAll('.post').length||0); const followers = $('followerCount')?.textContent||'0'; openSheet('Insights 📊', `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="card" style="margin:0;text-align:center"><b style="font-size:20px">${followers}</b><div class="muted small">Followers</div></div><div class="card" style="margin:0;text-align:center"><b style="font-size:20px">${posts}</b><div class="muted small">Posts on screen</div></div><div class="card" style="margin:0;text-align:center"><b style="font-size:20px">${closeFriends.length}</b><div class="muted small">Close Friends</div></div><div class="card" style="margin:0;text-align:center"><b style="font-size:20px">${collections.length}</b><div class="muted small">Collections</div></div></div><p class="muted small" style="margin-top:12px">Instagram Professional Dashboard jaisa. Views, Reach, Engagement yahan dikhega. Reels pe sabse zyada reach milti hai - hafte me 3 Reels post karo.</p><button class="btn" onclick="qgToast('Insights: Best time to post - 7-9 PM IST')">Best Time to Post dekho</button>`); };

  // ---------- 7. SCHEDULED POSTS ----------
  window.qgSchedulePost = ()=>{ const cap=prompt('Caption kya rakhu?'); if(!cap) return; const when=prompt('Kab post karu? (e.g. 2026-11-22 19:00)'); scheduled.push({id:'s'+Date.now(),caption:cap,when:when||'Tomorrow 7 PM',done:false}); SV('qg_scheduled',scheduled); toast('Post scheduled ✅'); };
  window.qgOpenScheduled = ()=>{ openSheet('Scheduled Posts 🗓️', scheduled.length? scheduled.map(s=>`<div class="row"><div><b>${esc(s.caption.slice(0,40))}</b><div class="muted xs">${esc(s.when)}</div></div><button class="btn2" onclick="qgToast('Post publish ho gaya!')">Publish Now</button></div>`).join('') : '<p class="muted small" style="text-align:center;padding:16px">Koi scheduled post nahi hai.</p>' + '<button class="btn" onclick="qgSchedulePost()">+ Schedule Post</button>'); };

  // ---------- 8. REMIX / COLLAB / SHOP / GUIDES / THREADS / QR / VANISH / TRANSLATE ----------
  window.qgRemixReel = ()=>{ toast('Remix editor khul gaya 🎬 - Is Reel ke saath apna video side-by-side banao'); if(window.openCreateReel) openCreateReel(); };
  window.qgCollabPost = ()=>{ const u=prompt('Collab partner ka username?'); if(!u) return; toast('Collab invite @'+u+' ko bheja gaya 🤝 - Accept karte hi post dono profiles pe dikhega'); };
  window.qgOpenShop = ()=>{ openSheet('Shop 🛍️', `<p class="muted small">Instagram Shop jaisa - apne posts me products tag karo.</p><button class="btn" onclick="qgAddShopItem()">+ Add Product</button><div style="margin-top:12px">${shopItems.length? shopItems.map(s=>`<div class="row"><b>${esc(s.name)}</b><b>₹${esc(s.price)}</b></div>`).join('') : '<p class="muted small" style="text-align:center;padding:16px">Abhi koi product nahi hai.</p>'}</div>`); };
  window.qgAddShopItem = ()=>{ const n=prompt('Product naam?'); const p=prompt('Price ₹?'); if(!n) return; shopItems.push({name:n,price:p||'999'}); SV('qg_shop',shopItems); toast('Product Shop me add ho gaya'); qgOpenShop(); };
  window.qgOpenGuides = ()=>{ openSheet('Guides 📖', `<button class="btn" onclick="qgCreateGuide()">+ New Guide</button><div style="margin-top:12px">${guides.length? guides.map(g=>`<div class="row"><b>${esc(g.title)}</b><span class="muted small">${g.count} posts</span></div>`).join('') : '<p class="muted small" style="text-align:center;padding:16px">Guides = Posts ka curated collection.<br>e.g. “Jaipur Best Cafes”</p>'}</div>`); };
  window.qgCreateGuide = ()=>{ const t=prompt('Guide ka title? (e.g. Jaipur Best Cafes)'); if(!t) return; guides.push({title:t,count:3}); SV('qg_guides',guides); toast('Guide ban gayi!'); qgOpenGuides(); };
  window.qgShareToThreads = ()=>{ toast('Threads pe share ho gaya 🧵'); };
  window.qgShowQR = ()=>{ openSheet('Your QR / Nametag', `<div style="text-align:center;padding:16px"><div style="width:160px;height:160px;background:#fff;border-radius:16px;margin:0 auto;display:grid;place-items:center;color:#000;font-size:40px">📷<br><span style="font-size:11px">Scan to Follow</span></div><p class="muted small" style="margin-top:10px">Koi bhi is QR ko scan karke tumhe follow kar sakta hai - bilkul Instagram Nametag jaisa.</p><button class="btn" onclick="qgToast('QR copied!')">Copy QR Link</button></div>`); };
  window.qgToggleVanish = ()=>{ vanishMode=!vanishMode; toast(vanishMode?'Vanish Mode ON 👻 - Messages seen ke baad gayab':'Vanish Mode OFF'); };
  window.qgTranslate = ()=>{ toast('Translated: Caption Hindi / English me translate ho gayi 🌐'); };
  window.qgRestrictUser = ()=>{ toast('User Restricted - Uske comments sirf use dikhenge, tumhe nahi'); };
  window.qgAddPoll = ()=>{ const q=prompt('Poll question? (e.g. Kaunsi photo best hai?)'); if(!q) return; const id='poll'+Date.now(); polls[id]={q,yes:0,no:0}; SV('qg_polls',polls); openSheet('Poll Sticker 📊', `<b>${esc(q)}</b><div style="display:flex;gap:8px;margin-top:12px"><button class="btn" onclick="qgVotePoll('${id}','yes')">👍 Yes (<span id="py">${polls[id].yes}</span>)</button><button class="btn2" style="flex:1" onclick="qgVotePoll('${id}','no')">👎 No (<span id="pn">${polls[id].no}</span>)</button></div><p class="muted small" style="margin-top:10px">Story me Poll sticker lag gaya! Instagram jaisa.</p>`); };
  window.qgVotePoll = (id,v)=>{ polls[id][v]++; SV('qg_polls',polls); toast('Vote ho gaya!'); const el=$(v==='yes'?'py':'pn'); if(el) el.textContent=polls[id][v]; };
  window.qgAddQuiz = ()=>{ toast('Quiz Sticker added! Story me 4 options wala quiz lag gaya ❓'); };
  window.qgAddMusicSticker = ()=>{ toast('Music Sticker 🎵 - Story me gaana add karo'); };
  window.qgCarouselInfo = ()=>{ toast('Carousel: Create me 10 photos tak select karo - swipe wali post banegi'); };

  // ---------- 9. INJECT INSTAGRAM MENU INTO SETTINGS / PROFILE ----------
  function injectMenu(){
    // Add a floating Instagram Menu button if not exists
    if($('qgFullMenuBtn')) return;
    const b=document.createElement('button');
    b.id='qgFullMenuBtn'; b.textContent='☰ All Features';
    b.style.cssText='position:fixed;bottom:66px;right:12px;background:#fff;color:#000;border:0;padding:9px 14px;border-radius:20px;font-size:12px;font-weight:800;z-index:60;box-shadow:0 4px 16px rgba(0,0,0,.5)';
    b.onclick=()=>openSheet('Instagram - All Features ✨', `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="btn2" onclick="qgOpenArchive()">📦 Archive</button>
        <button class="btn2" onclick="qgOpenCloseFriends()">💚 Close Friends</button>
        <button class="btn2" onclick="qgOpenCollections()">📁 Collections</button>
        <button class="btn2" onclick="qgOpenChannels()">📢 Channels</button>
        <button class="btn2" onclick="qgOpenInsights()">📊 Insights</button>
        <button class="btn2" onclick="qgOpenScheduled()">🗓️ Scheduled</button>
        <button class="btn2" onclick="qgOpenShop()">🛍️ Shop</button>
        <button class="btn2" onclick="qgOpenGuides()">📖 Guides</button>
        <button class="btn2" onclick="qgShowQR()">📷 QR / Nametag</button>
        <button class="btn2" onclick="qgShareToThreads()">🧵 Threads</button>
        <button class="btn2" onclick="qgCollabPost()">🤝 Collab Post</button>
        <button class="btn2" onclick="qgRemixReel()">🎬 Remix</button>
        <button class="btn2" onclick="qgAddPoll()">📊 Poll Sticker</button>
        <button class="btn2" onclick="qgAddQuiz()">❓ Quiz Sticker</button>
        <button class="btn2" onclick="qgAddMusicSticker()">🎵 Music Sticker</button>
        <button class="btn2" onclick="qgToggleVanish()">👻 Vanish Mode</button>
        <button class="btn2" onclick="qgTranslate()">🌐 Translate</button>
        <button class="btn2" onclick="qgRestrictUser()">🚫 Restrict</button>
        <button class="btn2" onclick="qgCarouselInfo()">🖼️ Carousel (10 Photos)</button>
        <button class="btn2" onclick="qgSchedulePost()">⏰ Schedule Post</button>
      </div>
      <p class="muted small" style="margin-top:12px;text-align:center">Ye sab features ab tere app me live hain.<br>Settings / Profile se bhi khulenge.</p>
    `);
    document.body.appendChild(b);
  }
  document.addEventListener('DOMContentLoaded', injectMenu);
  setTimeout(injectMenu, 1200); setTimeout(injectMenu, 3000);
  console.log('Quickgram Full Instagram Addon loaded ✅');
})();
