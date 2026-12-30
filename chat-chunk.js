/* Chat chunk: smooth chat engine + image editor + voice effects.
   Loaded lazily by app.js on first room/DM/group open. */
/* ===== Smooth chat engine (rooms + DMs) =====
   Incremental polling (only messages after the last known id), optimistic
   sends with retry, typing presence, day separators, same-author grouping,
   unread divider, load-older without scroll jumps, a "new messages" pill
   instead of yanking the scroll position, per-chat drafts, swipe-to-reply,
   and a composer that rides above the mobile keyboard. */
/* chatState declared in app.js so guards work pre-load */
/* Active-chat presence: while this chat is open and visible the server
   suppresses Push for its messages (they arrive on screen by polling).
   Renewed by every chat open/poll/refresh request via chatClient,
   cleared on leaving the chat, hiding the app, or pagehide. */
function chatPresenceKey(st){return !st?null:st.target==='room'?'room:'+st.id:st.target==='group'?'group:'+st.id:'dm:'+st.id+':'+(st.cid||0);}
function chatPresenceQuery(){return '&chatClient='+encodeURIComponent(heartbeatSession);}
function clearChatPresence(st){
  const key=chatPresenceKey(st);if(!key||!me)return;
  try{fetch('/api/chat-presence',{method:'POST',keepalive:true,
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({clientId:heartbeatSession,key})}).catch(()=>{});}catch(e){}
}
document.addEventListener('visibilitychange',()=>{
  if(!chatState||!me)return;
  if(document.hidden)clearChatPresence(chatState);
  else pollChat().catch(()=>{});
});
window.addEventListener('pagehide',()=>{if(chatState)clearChatPresence(chatState);});
const pendingSends=new Map();
function chatDraftKey(st){return 'saudimino-draft-'+(me?me.id:0)+'-'+st.target+'-'+st.id;}
function chatScrollEl(){return document.querySelector('.chat-scroll');}
/* reserve exactly the floating header's height at the top of the scroll
   area so the oldest messages start below it, then pass behind it */
function syncChatHeadSpace(){const scr=document.querySelector('.chat-screen');if(!scr)return;const head=scr.querySelector(':scope>.chat-head-wrap,:scope>.dm-head');if(!head)return;const apply=()=>{if(head.isConnected)scr.style.setProperty('--chat-head-h',head.offsetHeight+'px')};apply();if(window.ResizeObserver){if(scr._headRO)scr._headRO.disconnect();scr._headRO=new ResizeObserver(apply);scr._headRO.observe(head);}}
function chatIsNearBottom(){const el=chatScrollEl();return !el||el.scrollHeight-el.scrollTop-el.clientHeight<70;}
function chatScrollBottom(smooth=false){
  const el=chatScrollEl();if(!el)return;
  el.scrollTo({top:el.scrollHeight,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'});
}
function chatDayKey(ts){const d=new Date(ts);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();}
function chatDayLabel(ts){
  const d=new Date(ts),today=new Date(),y=new Date(Date.now()-864e5);
  if(chatDayKey(ts)===chatDayKey(today))return L('اليوم','Today');
  if(chatDayKey(ts)===chatDayKey(y))return L('أمس','Yesterday');
  return d.toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long'});
}
/* One malformed message must never take the whole chat down with it:
   a render throw used to blank the conversation / swallow replies. */
function safeMsgRow(m,roomId=null,cid=null,opts={}){
  try{return msgRow(m,roomId,cid,opts);}
  catch(e){return `<div class="msg-row ${m.authorId===me.id?'me':''}" id="msg-${m.id}" data-msg-id="${m.id}"><div class="msg-main"><div class="bubble basic-bubble"><span class="msg-text" dir="auto">${esc(m.body||'')}</span></div></div></div>`;}
}
function chatMessagesHtml(st){
  if(!st.messages.length)return '<p class="muted chat-empty" style="text-align:center;padding:18px">'+L('ابدأ المحادثة…','Start the conversation…')+'</p>';
  let html='',prev=null,unreadShown=false;
  const msgs=[];
  for(let i=0;i<st.messages.length;i++){
    const m=st.messages[i];
    if(m.type==='image'&&m.image&&!m.quote&&!m.pending&&!m.failed){
      const run=[m];
      while(run.length<10&&i+1<st.messages.length){
        const n=st.messages[i+1];
        if(n.type!=='image'||!n.image||n.quote||n.pending||n.failed||n.authorId!==m.authorId||n.createdAt-run[run.length-1].createdAt>120e3)break;
        run.push(n);i++;
      }
      if(run.length>1){msgs.push({...m,type:'album',body:run.length+' صور',images:run.map(x=>x.image)});continue;}
    }
    msgs.push(m);
  }
  for(const m of msgs){
    const newDay=!prev||chatDayKey(m.createdAt)!==chatDayKey(prev.createdAt);
    if(newDay)html+='<div class="day-sep"><span>'+esc(chatDayLabel(m.createdAt))+' '+new Date(m.createdAt).toLocaleTimeString(locale(),{hour:'numeric',minute:'2-digit'})+'</span></div>';
    else if(prev&&(m.createdAt-prev.createdAt)>=20*60e3)html+='<div class="day-sep"><span>'+new Date(m.createdAt).toLocaleTimeString(locale(),{hour:'numeric',minute:'2-digit'})+'</span></div>';
    let unreadSep=false;
    if(!unreadShown&&st.firstUnreadId&&m.id===st.firstUnreadId&&m.authorId!==me.id){
      html+='<div class="unread-sep"><span>'+L('رسائل جديدة','New messages')+'</span></div>';
      unreadShown=true;unreadSep=true;
    }
    const grouped=chatGroupable(prev,m)&&!newDay&&!unreadSep;
    html+=safeMsgRow(m,st.target==='room'?st.id:null,st.cid,{grouped,dm:st.target==='dm',dmUserId:st.target==='dm'?st.id:null});
    prev=m;
  }
  return html;
}
function chatRenderAll(st){
  const box=$('#msgs');if(!box)return;
  if(!st._stickerCatalogTried&&!(boot&&boot._catalog&&boot._catalog.stickers)
    &&(st.messages||[]).some(m=>m.type==='sticker'&&!m.image)){
    st._stickerCatalogTried=true;
    ensureCatalog('stickers').then(ok=>{if(ok&&chatState===st)chatRenderAll(st);});
  }
  const sc=chatScrollEl();
  if(sc&&!sc._chatBound){sc._chatBound=true;sc.addEventListener('scroll',st.onScroll,{passive:true});bindChatPullRefresh(sc);}
  box.innerHTML=chatMessagesHtml(st);hydrateLinkPreviews(box);
  box.querySelectorAll('img').forEach(im=>{if(!im.complete)im.addEventListener('load',()=>{if(chatState===st&&st.atBottom)chatScrollBottom(false);},{once:true});});
  const older=$('#loadOlderWrap');
  if(older)older.innerHTML=st.hasMore
    ?'<button class="load-older-btn" onclick="loadOlderChat()">'+(st.loadingOlder?L('جارٍ التحميل…','Loading…'):L('تحميل رسائل أقدم','Load older messages'))+'</button>':'';
}

/* ===== Pull-up-to-refresh (chat) =====
   Pulling the messages up from the very bottom (past the latest message)
   force-refreshes the conversation: a fresh (uncached) fetch of the
   latest page merged into what is already loaded, a full re-render, and
   a restarted poll timer — so a hung poll/fetch or a stale DOM recovers
   without leaving the chat. Scrolling and load-older are untouched: the
   gesture only arms at the scroll bottom, so an upward drag anywhere
   else is ordinary scrolling toward newer messages, and older messages
   already loaded stay loaded. */
function chatPtrEl(){
  let el=document.getElementById('chatPtr');
  if(!el){
    const screen=document.querySelector('.chat-screen');if(!screen)return null;
    el=document.createElement('div');el.id='chatPtr';el.className='chat-ptr';
    screen.appendChild(el);
  }
  return el;
}
function chatPtrShow(pull,ready,busy){
  const el=chatPtrEl();if(!el)return;
  const label=busy?L('جارٍ تحديث الشات…','Refreshing chat…')
    :ready?L('اترك للتحديث','Release to refresh')
    :L('اسحب لفوق للتحديث','Pull up to refresh');
  el.innerHTML=icon('refresh',16)+'<span>'+esc(label)+'</span>';
  el.classList.toggle('ready',!!ready&&!busy);
  el.classList.toggle('spin',!!busy);
  const shown=busy?1:Math.min(1,pull/72);
  el.style.opacity=shown;
  el.style.transform='translate(-50%,'+(busy?0:Math.round(14-shown*14))+'px)';
}
function chatPtrHide(){
  const el=document.getElementById('chatPtr');if(!el)return;
  el.style.opacity=0;el.style.transform='translate(-50%,14px)';
  el.classList.remove('ready','spin');
}
function bindChatPullRefresh(sc){
  if(!sc||sc._ptrBound)return;sc._ptrBound=true;
  let startX=0,anchorY=0,pull=0,tracking=false;
  sc.addEventListener('touchstart',e=>{
    const st=chatState;if(!st||st.refreshing||e.touches.length!==1){tracking=false;return;}
    const t=e.touches[0];startX=t.clientX;anchorY=t.clientY;pull=0;tracking=true;
  },{passive:true});
  sc.addEventListener('touchmove',e=>{
    if(!tracking||e.touches.length!==1)return;
    const st=chatState;if(!st||st.refreshing){tracking=false;chatPtrHide();return;}
    const t=e.touches[0];
    /* Only arm at the very bottom: anywhere else an upward drag is
       normal scrolling (and the composer/keyboard sit outside the
       scroll area, so typing is never hijacked). The anchor keeps
       resetting until the bottom is reached, so scrolling down to the
       latest message and continuing up in one touch still arms it. */
    if(sc.scrollHeight-sc.scrollTop-sc.clientHeight>2){anchorY=t.clientY;startX=t.clientX;pull=0;chatPtrHide();return;}
    const dy=anchorY-t.clientY,dx=t.clientX-startX;
    if(dy<=0){pull=0;chatPtrHide();return;}
    if(Math.abs(dx)>Math.abs(dy)*1.2){pull=0;chatPtrHide();return;}
    pull=dy*0.55;
    if(pull>6&&e.cancelable)e.preventDefault();
    chatPtrShow(pull,pull>=72,false);
  },{passive:false});
  const end=()=>{
    if(!tracking)return;tracking=false;
    const should=pull>=72;pull=0;
    if(should)refreshChat();
    else chatPtrHide();
  };
  sc.addEventListener('touchend',end,{passive:true});
  sc.addEventListener('touchcancel',()=>{tracking=false;pull=0;chatPtrHide();},{passive:true});
}
function chatBase(st){return st.target==='room'?'/api/rooms/'+st.id:st.target==='group'?'/api/private-groups/'+st.id:'/api/dms/'+st.id;}
function reopenChat(st){if(st.target==='room')return openRoom(st.id,st.cid);if(st.target==='group')return openPrivateGroup(st.id);return openDM(st.id,dmContext);}
async function refreshChat(){
  const st=chatState;if(!st||st.refreshing)return;
  st.refreshing=true;chatPtrShow(72,true,true);
  if(navigator.vibrate)navigator.vibrate(10);
  const sc=chatScrollEl();
  const wasAtBottom=st.atBottom;
  const prevTop=sc?sc.scrollTop:0,prevH=sc?sc.scrollHeight:0;
  const base=chatBase(st);
  const path=base+'?limit=80'+(st.target==='dm'&&st.cid?'&communityId='+st.cid:'')+chatPresenceQuery();
  try{
    /* Drop any hung in-flight GET for this chat so the refresh (and the
       restarted poll below) never joins a dead request, and bypass the
       short GET cache entirely. */
    for(const key of [...apiGetInFlight.keys()])
      if(key.startsWith(base))apiGetInFlight.delete(key);
    apiCacheClear();
    const d=await Promise.race([
      api(path,{fresh:true}),
      new Promise((_,rej)=>setTimeout(()=>rej(new Error(L('انتهت مهلة التحديث، حاول مرة ثانية','Refresh timed out, try again'))),15000))
    ]);
    if(chatState!==st)return;
    const pending=st.messages.filter(m=>m.pending||m.failed);
    if(st.detached){
      /* Was viewing an old window (highlight jump): refresh lands on the
         latest messages, fully replacing the detached window. */
      chatApplyPage(st,d,'initial');
      st.detached=false;st.newCount=0;
      st.messages=st.messages.concat(pending.filter(m=>!st.ids.has(m.id)));
      if(st.target==='room'&&d.room)st.room=d.room;
      chatRenderAll(st);chatUpdatePill(st);maybeHostTransferPrompt(st);
      st.atBottom=true;chatScrollBottom(false);
      if(st.unreadPending)chatMarkRead(st);
    }else{
      /* Merge the fresh latest page into what is loaded: edits update,
         deletions inside the page window disappear, new messages arrive,
         and older messages already loaded (load-older) stay put. */
      const fresh=d.messages||[];
      const pageOldest=fresh.length?fresh[0].id:0;
      const pageLatest=fresh.length?fresh[fresh.length-1].id:0;
      const goneIds=new Set(d.deletedIds||[]);
      const clearedBefore=+d.clearedBeforeId||0;
      /* Never delete by absence: a message missing from the fresh page
         may be filtered/cut server-side, not deleted. Only explicit
         deletedIds and the cleared-before watermark remove rows. */
      const kept=st.messages.filter(m=>
        !goneIds.has(m.id)
        &&!(clearedBefore&&typeof m.id==='number'&&m.id<=clearedBefore));
      const freshClientIds=new Set(fresh.map(m=>m.clientId).filter(Boolean));
      const byId=new Map();
      kept.filter(m=>!((m.pending||m.failed)&&m.clientId&&freshClientIds.has(m.clientId))).concat(fresh).forEach(m=>{const old=byId.get(m.id);
        byId.set(m.id,old&&old.quote&&!m.quote?{...m,quote:old.quote}:m);});
      st.messages=[...byId.values()].sort((a,b)=>
        (typeof a.id==='number'&&typeof b.id==='number')?a.id-b.id:(a.createdAt||0)-(b.createdAt||0));
      st.ids=new Set(st.messages.map(m=>typeof m.id==='number'?m.id:null).filter(x=>x!==null));
      const hadOlder=kept.some(m=>typeof m.id==='number'&&pageOldest&&m.id<pageOldest);
      st.hasMore=hadOlder?st.hasMore:!!d.hasMore;
      st.hasNewer=false;
      st.totalLatestId=d.totalLatestId||st.totalLatestId;
      const real=st.messages.filter(m=>typeof m.id==='number');
      st.oldestId=real.length?real[0].id:0;
      st.latestId=real.length?real[real.length-1].id:0;
      if(st.target==='room'&&d.room){st.room=d.room;
        setRoomBars(st.room,st.cid);
        maybeHostTransferPrompt(st);}
      if(st.target==='dm'&&d.other)st.other=d.other;
      if(d.mentionMembers)st.mentionMembers=d.mentionMembers;
      chatRenderAll(st);
      if(d.typing)chatSetTyping(st,d.typing);
      if(wasAtBottom){st.atBottom=true;chatScrollBottom(false);
        if(st.unreadPending)chatMarkRead(st);}
      else if(sc){sc.scrollTop=prevTop+(sc.scrollHeight-prevH);chatUpdatePill(st);}
    }
    /* Restart polling from scratch: a hung poll fetch leaves its timer
       stuck in-flight forever, which is exactly the "chat is stuck" case
       this gesture exists to fix. */
    if(st.pollHandle)st.pollHandle.clear();
    st.pollHandle=every(2500,()=>pollChat());
    toast(L('تم تحديث الشات','Chat refreshed'));
  }catch(e){
    if(chatState===st)toast(e.message||L('تعذّر تحديث الشات','Could not refresh the chat'));
  }finally{
    st.refreshing=false;
    if(chatState===st)chatPtrHide();
  }
}
function chatUpdatePill(st){
  const pill=$('#newMsgPill');if(!pill||!st)return;
  const key=st.detached?'detached':(st.newCount>0&&!st.atBottom?'n'+st.newCount:'');
  if(pill._pillKey===key)return;pill._pillKey=key;
  if(st.detached){pill.classList.add('show');
    pill.innerHTML=icon('chev',16)+' '+L('رسائل أحدث — اضغط للانتقال لآخر المحادثة','Newer messages — tap to jump to the latest');return;}
  if(st.newCount>0&&!st.atBottom){pill.classList.add('show');
    pill.innerHTML=icon('chev',16)+' '+st.newCount+' '+(st.newCount===1?L('رسالة جديدة','new message'):L('رسائل جديدة','new messages'));}
  else pill.classList.remove('show');
}
function chatSetTyping(st,users){
  st.typing=users||[];
  const bar=$('#typingBar');if(!bar)return;
  if(!st.typing.length){if(bar._typingKey){bar._typingKey='';bar.classList.remove('show');bar.innerHTML='';}return;}
  const names=st.typing.map(u=>u.name).join(L(' و',' and '));
  if(bar._typingKey===names){bar.classList.add('show');return;}
  bar._typingKey=names;
  bar.innerHTML='<span class="typing-dots"><i></i><i></i><i></i></span> '
    +esc(names)+' '+(st.typing.length>1?L('يكتبون الآن…','are typing…'):L('يكتب الآن…','is typing…'));
  bar.classList.add('show');
  if(st.atBottom)chatScrollBottom(false);
}
async function chatMarkRead(st){
  if(!st||!st.unreadPending)return;
  st.unreadPending=false;st.newCount=0;chatUpdatePill(st);
  const path=chatBase(st)+'/read';
  try{await post(path,{lastId:st.latestId||0,communityId:st.target==='dm'?st.cid||undefined:undefined});}catch(e){st.unreadPending=true;}
}
let chatScrollRaf=0;
function chatOnScroll(){
  if(chatScrollRaf)return;
  chatScrollRaf=requestAnimationFrame(()=>{chatScrollRaf=0;chatOnScrollNow();});
}
function chatOnScrollNow(){
  const st=chatState;if(!st)return;
  const wasBottom=st.atBottom;
  st.atBottom=chatIsNearBottom();
  if(st.atBottom&&!wasBottom){st.newCount=0;chatUpdatePill(st);chatMarkRead(st);}
  else chatUpdatePill(st);
  const el=chatScrollEl();if(el&&el.scrollTop<320&&st.hasMore&&!st.loadingOlder)loadOlderChat();
}
function cleanupChat(clearPresence=true){
  if(typeof closeStickerPanel==='function')closeStickerPanel();
  if(typeof clearQuote==='function')clearQuote();
  const sheet=$('#sheet');
  if(sheet&&sheet.classList.contains('host-transfer-sheet'))closeSheet();
  if(chatState&&chatState.onScroll){window.removeEventListener('scroll',chatState.onScroll);
    const el=chatScrollEl();if(el)el.removeEventListener('scroll',chatState.onScroll);}
  if(typeof scrDockMode!=='undefined'&&scrDockMode==='room'){
    /* Leaving the hosting chat for ANY other screen (chat settings,
       member profile, ...) shrinks the player to the mini clip. The
       frame delay lets a same-room reopen re-register chatState first,
       so returning to the hosting chat keeps it full-size. */
    requestAnimationFrame(()=>{if(scrDockMode==='room'&&!(chatState&&chatState.target==='room'&&scrLiveCache&&chatState.id===scrLiveCache.roomId))scrDockSetMode('mini');});
  }
  if(clearPresence)clearChatPresence(chatState);
  chatState=null;
  document.body.classList.remove('chat-open');
}
function chatInitState(target,id,cid){
  cleanupChat(chatPresenceKey(chatState)!==chatPresenceKey({target,id,cid:cid||null}));
  const st={target,id,cid:cid||null,messages:[],ids:new Set(),hasMore:false,hasNewer:false,
    detached:false,oldestId:0,latestId:0,totalLatestId:0,firstUnreadId:0,newCount:0,
    atBottom:true,loadingOlder:false,typing:[],unreadPending:false,room:null,other:null,
    mentionMembers:[],selectedMentions:[],mentionQuery:null,mentionIndex:0,mentionMatches:[],rxWatermark:0,plWatermark:0,
    lastTypingSent:0,onScroll:null,refreshing:false,pollHandle:null,hostTransferShownKey:''};
  chatState=st;
  st.onScroll=()=>chatOnScroll();
  document.body.classList.add('chat-open');
  return st;
}
/* DOM/memory window cap: loading older pages (80 at a time) used to
   grow st.messages and the rendered DOM without limit. Keep at most
   CHAT_WINDOW messages: trimming the newest side (while browsing
   older) switches to the existing detached mode with its
   jump-to-latest pill; trimming the oldest side (while at the
   bottom, live appends) just re-arms load-older. */
const CHAT_WINDOW=400;
function chatTrimWindow(st,side){
  let excess=st.messages.length-CHAT_WINDOW;
  if(excess<=0)return;
  if(side==='newest'){
    const kept=[];
    for(let i=st.messages.length-1;i>=0;i--){
      const m=st.messages[i];
      if(excess>0&&typeof m.id==='number'){excess--;st.ids.delete(m.id);
        st.totalLatestId=Math.max(st.totalLatestId||0,m.id);continue;}
      kept.unshift(m);
    }
    st.messages=kept;st.detached=true;st.hasNewer=true;
  }else{
    const kept=[];
    for(const m of st.messages){
      if(excess>0&&typeof m.id==='number'){excess--;st.ids.delete(m.id);continue;}
      kept.push(m);
    }
    if(kept.length<st.messages.length)st.hasMore=true;
    st.messages=kept;
  }
  const real=st.messages.filter(m=>typeof m.id==='number');
  st.oldestId=real.length?real[0].id:0;
  st.latestId=real.length?real[real.length-1].id:0;
}
function chatApplyPage(st,d,mode){
  st.hasMore=!!d.hasMore;st.hasNewer=!!d.hasNewer;
  st.totalLatestId=d.totalLatestId||st.totalLatestId;
  if(mode==='initial'){
    st.messages=(d.messages||[]).slice();
    st.ids=new Set(st.messages.map(m=>m.id));
    st.firstUnreadId=d.firstUnreadId||0;
    st.unreadPending=!!st.firstUnreadId;
    st.detached=!!d.hasNewer;
    st.rxWatermark=d.rxNow||st.messages.reduce((mx,m)=>Math.max(mx,m.reactionsUpdatedAt||0),0);
    st.plWatermark=d.rxNow||st.messages.reduce((mx,m)=>Math.max(mx,m.pollUpdatedAt||0),0);
  }else if(mode==='older'){
    const fresh=(d.messages||[]).filter(m=>!st.ids.has(m.id));
    fresh.forEach(m=>st.ids.add(m.id));
    st.messages=fresh.concat(st.messages);
    chatTrimWindow(st,'newest');
  }
  const real=st.messages.filter(m=>typeof m.id==='number');
  st.oldestId=real.length?real[0].id:0;
  st.latestId=real.length?real[real.length-1].id:0;
  if(d.typing)chatSetTyping(st,d.typing);
}
function chatAppendMessages(st,incoming){
  const box=$('#msgs');if(!box||!incoming||!incoming.length)return 0;
  const empty=box.querySelector('.chat-empty');if(empty)empty.remove();
  let added=0,others=0;
  for(const m of incoming){
    if(m.clientId){
      const ti=st.messages.findIndex(x=>x.clientId===m.clientId&&(x.pending||x.failed));
      if(ti>=0){const temp=st.messages[ti];
        if(temp.quote&&!m.quote)m={...m,quote:temp.quote};
        st.messages.splice(ti,1);const el=document.getElementById('msg-'+m.clientId);if(el){const sep=el.previousElementSibling;if(sep&&sep.classList.contains('day-sep'))sep.remove();el.remove();}}
    }
    if(st.ids.has(m.id)){
      /* Album merge returns the OLD message id with new images: update
         the existing row in place instead of dropping it as a dupe. */
      const ex=st.messages.find(x=>x.id===m.id);
      if(ex&&(m.type==='album'||JSON.stringify(ex.images||[])!==JSON.stringify(m.images||[]))){
        Object.assign(ex,m);
        const el=document.getElementById('msg-'+m.id);
        if(el)el.outerHTML=safeMsgRow(ex,st.target==='room'?st.id:null,st.cid,{dm:st.target==='dm',dmUserId:st.target==='dm'?st.id:null});
      }
      continue;
    }
    const prev=st.messages[st.messages.length-1];
    const newDay=!prev||chatDayKey(m.createdAt)!==chatDayKey(prev.createdAt);
    let html='';
    if(newDay)html+='<div class="day-sep"><span>'+esc(chatDayLabel(m.createdAt))+' '+new Date(m.createdAt).toLocaleTimeString(locale(),{hour:'numeric',minute:'2-digit'})+'</span></div>';
    else if(prev&&(m.createdAt-prev.createdAt)>=20*60e3)html+='<div class="day-sep"><span>'+new Date(m.createdAt).toLocaleTimeString(locale(),{hour:'numeric',minute:'2-digit'})+'</span></div>';
    const grouped=chatGroupable(prev,m)&&!newDay&&!prev.pending;
    html+=safeMsgRow(m,st.target==='room'?st.id:null,st.cid,{grouped,dm:st.target==='dm',dmUserId:st.target==='dm'?st.id:null,fresh:true});
    box.insertAdjacentHTML('beforeend',html);hydrateLinkPreviews(box);
    st.messages.push(m);st.ids.add(m.id);added++;
    if(m.type==='donation')showHostDonationFx(m);
    if(m.authorId!==me.id)others++;
    if(typeof m.id==='number')st.latestId=Math.max(st.latestId,m.id);
  }
  if(added&&st.atBottom&&st.messages.length>CHAT_WINDOW){
    chatTrimWindow(st,'oldest');
    chatRenderAll(st);chatScrollBottom(false);
  }
  if(added){
    if(st.atBottom){chatScrollBottom(true);if(others){st.unreadPending=true;chatMarkRead(st);}}
    else if(others){st.newCount+=others;st.unreadPending=true;chatUpdatePill(st);}
  }
  return added;
}
async function loadOlderChat(){
  const st=chatState;if(!st||!st.hasMore||st.loadingOlder||!st.oldestId)return;
  st.loadingOlder=true;
  const olderBtn=$('#loadOlderWrap');
  if(olderBtn)olderBtn.innerHTML='<button class="load-older-btn" disabled>'+L('جارٍ التحميل…','Loading…')+'</button>';
  const sc=chatScrollEl(),prevH=sc?sc.scrollHeight:0,prevY=sc?sc.scrollTop:0;
  try{
    const base=chatBase(st);
    const d=await api(base+'?before='+st.oldestId+'&limit=80&read=0'+(st.target==='dm'&&st.cid?'&communityId='+st.cid:'')+chatPresenceQuery());
    if(chatState!==st)return;
    chatApplyPage(st,d,'older');
    chatRenderAll(st);
    if(sc)sc.scrollTop=prevY+(sc.scrollHeight-prevH);
  }catch(e){/* keep position; user can retry with the button */}
  st.loadingOlder=false;
  const older=$('#loadOlderWrap');
  if(older&&chatState===st)older.innerHTML=st.hasMore
    ?'<button class="load-older-btn" onclick="loadOlderChat()">'+L('تحميل رسائل أقدم','Load older messages')+'</button>':'';
}
async function pollChat(){
  const st=chatState;if(!st||document.hidden)return 2500;
  const base=chatBase(st);
  const after=st.detached?(st.totalLatestId||st.latestId):st.latestId;
  const d=await api(base+'?lite=1&after='+after+'&limit=100&rxAfter='+(st.rxWatermark||0)+'&plAfter='+(st.plWatermark||0)+'&read='+(st.atBottom&&!st.detached?'1':'0')+(st.target==='dm'&&st.cid?'&communityId='+st.cid:'')+chatPresenceQuery());
  if(chatState!==st)return 2500;
  st.totalLatestId=d.totalLatestId||st.totalLatestId;
  if(d.typing)chatSetTyping(st,d.typing);
  if(st.target==='room'&&st.room&&'hostTransferRequest' in d){
    st.room.hostTransferRequest=d.hostTransferRequest;
    maybeHostTransferPrompt(st);
  }
  if(d.deletedIds&&d.deletedIds.length){
    /* Delete-for-everyone lands live in open chats, not on re-entry. */
    const gone=new Set(d.deletedIds);
    if(st.messages.some(m=>gone.has(m.id))){
      st.messages=st.messages.filter(m=>!gone.has(m.id));
      gone.forEach(id=>st.ids.delete(id));
      const sc=chatScrollEl(),y=sc?sc.scrollTop:0,wasBottom=st.atBottom;
      chatRenderAll(st);
      if(sc&&!wasBottom)sc.scrollTop=y;
    }
  }
  const supportSigBefore=st.target==='room'&&st.room?supportSig(st.room.support):'';
  if(st.target==='room'&&st.room&&('hostId' in d||'joined' in d||'canPost' in d||'clearedBeforeId' in d||'support' in d)){
    const oldHostId=st.room.hostId,oldCanPost=st.room.canPost;
    if('hostId' in d){st.room.hostId=d.hostId;st.room.host=d.host||null;st.room.isHost=!!d.isHost;}
    if('isCoHost' in d)st.room.isCoHost=!!d.isCoHost;
    if('canManageRoom' in d)st.room.canManageRoom=!!d.canManageRoom;
    if('coHosts' in d)st.room.coHosts=d.coHosts||[];
    if('viewOnly' in d)st.room.viewOnly=!!d.viewOnly;
    if('slowMode' in d)st.room.slowMode=+d.slowMode||0;
    if('archived' in d)st.room.archived=!!d.archived;
    if('name' in d&&d.name)st.room.name=d.name;
    if('canPost' in d)st.room.canPost=!!d.canPost;
    if('readOnly' in d)st.room.readOnly=d.readOnly;
    if('propsEnabled' in d){st.room.propsEnabled=d.propsEnabled!==false;
      if(curRoomFx&&curRoomFx.roomId===st.id)curRoomFx.propsEnabled=st.room.propsEnabled;}
    if('support' in d)st.room.support=d.support;
    if('kickBanned' in d)st.room.kickBanned=!!d.kickBanned;
    if('joined' in d){
      const wasJoined=!!st.room.joined;
      st.room.joined=!!d.joined;
      if(wasJoined&&!st.room.joined&&!st.leaving){
        toast(st.room.kickBanned?L('انطردت من هذه الغرفة طردًا مؤبدًا — الرجعة بدعوة من الهوست أو مساعده','Permanently kicked — only a host/co-host invite brings you back'):L('انطردت من هذه الغرفة مؤقتًا — تقدر ترجع تنضم','Temporarily kicked — you can rejoin'));
        openRoom(st.id,st.cid);return 2500;
      }
    }
    const clearedBefore=+d.clearedBeforeId||0;
    if(clearedBefore&&st.messages.some(m=>typeof m.id==='number'&&m.id<=clearedBefore)){
      st.messages=st.messages.filter(m=>typeof m.id!=='number'||m.id>clearedBefore);
      st.ids=new Set(st.messages.map(m=>m.id));
      chatRenderAll(st);
    }else if(oldHostId!==st.room.hostId){
      const sc=chatScrollEl(),y=sc?sc.scrollTop:0;
      chatRenderAll(st);if(sc)sc.scrollTop=y;
    }
    if(oldCanPost!==undefined&&oldCanPost!==st.room.canPost&&st.room.joined){
      const draftEl=$('#mbody'),draft=draftEl?draftEl.value:'';
      openRoom(st.id,st.cid).then(()=>{const i=$('#mbody');if(i&&draft){i.value=draft;chatComposerGrow(i);}});
      return 2500;
    }
    setRoomBars(st.room,st.cid);
    if(supportSig(st.room.support)!==supportSigBefore)refreshSupportDock(st);
  }
  if(st.target==='room'&&d.live&&st.room){
    /* Host/joined/props can change while the chat stays open (host
       transfer accepted, props toggled): refresh them from the poll so
       the host-donate button appears for the former host and hides for
       the new host without re-entering the room. */
    if('hostId' in d){st.room.hostId=d.hostId;st.room.host=d.host||null;st.room.isHost=!!d.isHost;}
    if('isCoHost' in d)st.room.isCoHost=!!d.isCoHost;
    if('canManageRoom' in d)st.room.canManageRoom=!!d.canManageRoom;
    if('coHosts' in d)st.room.coHosts=d.coHosts||[];
    if('kickBanned' in d)st.room.kickBanned=!!d.kickBanned;
    if('joined' in d){
      const wasJoined=!!st.room.joined;
      st.room.joined=!!d.joined;
      if(wasJoined&&!st.room.joined&&!st.leaving){
        /* Kicked by the host/co-host while inside: land back on the
           room cover with the Join bar instead of a dead composer. */
        toast(st.room.kickBanned?L('انطردت من هذه الغرفة طردًا مؤبدًا — الرجعة بدعوة من الهوست أو مساعده','Permanently kicked — only a host/co-host invite brings you back'):L('انطردت من هذه الغرفة مؤقتًا — تقدر ترجع تنضم','Temporarily kicked — you can rejoin'));
        openRoom(st.id,st.cid);return 2500;
      }
    }
    if('propsEnabled' in d){st.room.propsEnabled=d.propsEnabled!==false;
      if(curRoomFx&&curRoomFx.roomId===st.id)curRoomFx.propsEnabled=st.room.propsEnabled;}
    st.room.live=d.live;st.room.unread=d.unread||0;
    setRoomBars(st.room,st.cid);
    const badge=$('#roomUnreadBadge');
    if(badge){badge.textContent=d.unread>99?'99+':(d.unread||'');badge.style.display=d.unread?'':'none';}
  }
  if(st.target==='dm'&&d.other)st.other=d.other;
  if(st.target==='group'&&d.group){const oldStatus=st.group?st.group.myStatus:null;st.group=d.group;st.mentionMembers=d.mentionMembers||st.mentionMembers;if(oldStatus&&oldStatus!==d.group.myStatus){openPrivateGroup(st.id);return 2500;}}
  if(st.target==='dm'&&d.invite&&st.invite&&(d.invite.status!==st.invite.status
      ||(d.invite.leftMine||0)!==(st.invite.leftMine||0)||(d.invite.leftOther||0)!==(st.invite.leftOther||0))){
    openDM(st.id,dmContext);return 2500;}
  if(st.target==='dm'&&d.readUpTo){
    let changed=false;
    st.messages.forEach(m=>{if(m.authorId===me.id&&typeof m.id==='number'&&m.id<=d.readUpTo&&!m.read){m.read=true;changed=true;}});
    if(changed)document.querySelectorAll('.msg-row.me .msg-meta-bottom').forEach(el=>{
      if(el.textContent.includes(L('تم الإرسال','Sent')))
        el.innerHTML=el.innerHTML.replace('✓ '+L('تم الإرسال','Sent'),
          '<span class="read-ticks">✓✓</span> '+L('قُرئت','Read'));});
  }
  if(d.reactionUpdates&&d.reactionUpdates.length){
    for(const u of d.reactionUpdates){
      const m=st.messages.find(x=>x.id===u.id);
      if(m){m.reactions=u.reactions;m.reactionsUpdatedAt=u.reactionsUpdatedAt;patchMsgReactions(m);}
    }
    st.rxWatermark=d.reactionUpdates.length>=100
      ?Math.max(st.rxWatermark||0,...d.reactionUpdates.map(u=>u.reactionsUpdatedAt||0))
      :(d.rxNow||st.rxWatermark);
  }else if(d.rxNow)st.rxWatermark=d.rxNow;
  if(d.editedUpdates&&d.editedUpdates.length){
    for(const u of d.editedUpdates){
      const m=st.messages.find(x=>x.id===u.id);
      if(m&&(m.body!==u.body||u.type==='album')){m.body=u.body;if(u.type){m.type=u.type;m.images=u.images;m.image=u.image;}m.edited=!!u.edited;m.editedAt=u.editedAt;
        const el=document.getElementById('msg-'+m.id);
        if(el)el.outerHTML=safeMsgRow(m,st.target==='room'?st.id:null,st.cid,{dm:st.target==='dm',dmUserId:st.target==='dm'?st.id:null});}
    }
  }
  if(d.pollUpdates&&d.pollUpdates.length){
    for(const u of d.pollUpdates){
      const m=st.messages.find(x=>x.id===u.id);
      if(m){if(u.gameCard){m.gameCard=u.gameCard;m.gameUpdatedAt=u.pollUpdatedAt;patchMsgGame(m);}else{m.poll=u.poll;m.pollUpdatedAt=u.pollUpdatedAt;patchMsgPoll(m);}}
    }
    st.plWatermark=d.pollUpdates.length>=100
      ?Math.max(st.plWatermark||0,...d.pollUpdates.map(u=>u.pollUpdatedAt||0))
      :(d.rxNow||st.plWatermark);
  }else if(d.rxNow)st.plWatermark=d.rxNow;
  if(!st.detached&&d.messages&&d.messages.length)chatAppendMessages(st,d.messages);
  else if(st.detached&&st.totalLatestId>st.latestId)chatUpdatePill(st);
  return d.typing&&d.typing.length?1500:2500;
}
function chatJumpLatest(){
  const st=chatState;if(!st)return;
  if(st.detached){
    reopenChat(st);
    return;
  }
  st.newCount=0;chatUpdatePill(st);chatScrollBottom(true);
  setTimeout(()=>{st.atBottom=true;chatMarkRead(st);},350);
}
function chatOptimisticAuthor(st){
  const mine=[...st.messages].reverse().find(m=>m.authorId===me.id&&m.author);
  return mine?mine.author:me;
}
async function sendChatPayload(payload,optimistic){
  const st=chatState;
  if(!st)throw new Error(L('المحادثة غير مفتوحة','Chat is not open'));
  if(st.detached){
    await reopenChat(st);
    return sendChatPayload(payload,optimistic);
  }
  const clientId='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);
  /* Callers clearQuote() BEFORE sending, so the global is already null:
     rebuild the optimistic quote from payload.quoteId + loaded rows. */
  const qSrc=quoteMsg&&(!payload.quoteId||quoteMsg.id===payload.quoteId)?quoteMsg
    :(payload.quoteId?st.messages.find(x=>x.id===payload.quoteId):null);
  const temp={id:clientId,clientId,authorId:me.id,author:chatOptimisticAuthor(st),
    createdAt:Date.now(),pending:true,failed:false,
    ...optimistic,
    quote:qSrc?{id:qSrc.id,body:qSrc.body||'',authorName:qSrc.authorName||(qSrc.author?memberDisplayName(qSrc.author):'')}:null};
  pendingSends.set(clientId,{st,payload:{...payload,clientId},temp});
  chatAppendMessages(st,[temp]);
  st.atBottom=true;chatScrollBottom(true);
  return deliverPending(clientId);
}
async function deliverPending(clientId){
  const rec=pendingSends.get(clientId);if(!rec)return;
  const st=rec.st;
  try{
    let d,lastErr=null;
    for(let attempt=0;attempt<4;attempt++){
      try{d=await post(chatEndpoint(st.target,st.id),
        {...rec.payload,communityId:st.target==='dm'?st.cid:undefined});lastErr=null;break;}
      catch(e){lastErr=e;
        /* Retry network/timeout/5xx with the SAME clientId (the server
           dedupes), never validation errors. A deploy restart mid-send
           no longer loses the message. */
        if(e.status&&e.status<500)break;
        if(attempt<3)await new Promise(r=>setTimeout(r,1200*(attempt+1)));
      }
    }
    if(lastErr)throw lastErr;
    pendingSends.delete(clientId);
    if(d.message&&rec.temp.quote&&!d.message.quote)d.message={...d.message,quote:rec.temp.quote};
    if(chatState===st&&d.message){
      const ti=st.messages.findIndex(x=>x.clientId===clientId&&(x.pending||x.failed));
      if(ti>=0&&d.message.id!==st.messages[ti].id){
        st.messages.splice(ti,1);
        const el=document.getElementById('msg-'+clientId);if(el)el.remove();
        if(st.ids.has(d.message.id))chatRenderAll(st);
      }
      chatAppendMessages(st,[d.message]);
    }
    return d;
  }catch(e){
    rec.temp.pending=false;rec.temp.failed=true;rec.error=e.message;
    if(chatState!==st)toast(L('تعذّر إرسال رسالة: ','A message failed to send: ')+e.message);
    if(chatState===st){
      const el=document.getElementById('msg-'+clientId);
      if(el){const prev=st.messages[st.messages.indexOf(rec.temp)-1];
        const grouped=chatGroupable(prev,rec.temp);
        el.outerHTML=safeMsgRow(rec.temp,st.target==='room'?st.id:null,st.cid,{grouped,dm:st.target==='dm',dmUserId:st.target==='dm'?st.id:null});}
      toast(e.message);
    }
    throw e;
  }
}
async function retryPending(clientId){
  const rec=pendingSends.get(clientId);if(!rec)return;
  rec.temp.pending=true;rec.temp.failed=false;
  const st=rec.st;
  if(chatState===st){const el=document.getElementById('msg-'+clientId);
    if(el)el.outerHTML=safeMsgRow(rec.temp,st.target==='room'?st.id:null,st.cid,{dm:st.target==='dm',dmUserId:st.target==='dm'?st.id:null});}
  try{await deliverPending(clientId);}catch(e){}
}
function discardPending(clientId){
  const rec=pendingSends.get(clientId);if(!rec)return;
  pendingSends.delete(clientId);
  const st=rec.st,i=st.messages.indexOf(rec.temp);
  if(i>=0)st.messages.splice(i,1);
  const el=document.getElementById('msg-'+clientId);if(el)el.remove();
}
function clearQuote(){
  quoteMsg=null;
  const b=$('#quoteBar');if(b){b.innerHTML='';b.classList.remove('show');}
}
function renderQuoteBar(){
  const b=$('#quoteBar');if(!b||!quoteMsg)return;
  b.innerHTML='<span class="quote-bar-text">'+icon('chat',15)+' '
    +L('رد على','Replying to')+' <b dir="auto">'+esc(quoteMsg.authorName||'')+'</b>: '
    +'<span dir="auto">'+esc(String(quoteMsg.body||'').slice(0,60))+'</span></span>'
    +'<button type="button" class="quote-bar-x" onclick="clearQuote()" aria-label="'+L('إلغاء الرد','Cancel reply')+'">'+icon('x',15)+'</button>';
  b.classList.add('show');
}
function chatComposerGrow(input){
  if(!input)return;
  input.style.height='auto';
  input.style.height=Math.min(120,input.scrollHeight)+'px';
  const has=!!input.value.trim();
  const send=$('#send');if(send)send.classList.toggle('show',has);
  const mic=$('#micBtn');if(mic)mic.classList.toggle('hide',has);
}
function chatSendTyping(st){
  const t=Date.now();if(t-st.lastTypingSent<2500)return;
  st.lastTypingSent=t;
  const path=chatBase(st)+'/typing';
  post(path,{typing:true,chatClient:heartbeatSession,communityId:st.target==='dm'?st.cid||undefined:undefined}).catch(()=>{});
}
/* Mentions by nickname: typing @ opens suggestions of room members / the DM
   partner by their displayed nickname; picking one inserts @nickname and
   records the user id so duplicate nicknames still notify the right person. */
function mentionNickname(u){return u?(u.profileReset&&(!u.localName||u.localName==='عضو مخالف')?'عضو مخالف':memberDisplayName(u)):'';}
function chatMentionQuery(input){
  const pos=input.selectionStart==null?input.value.length:input.selectionStart;
  const before=input.value.slice(0,pos);
  const at=before.lastIndexOf('@');
  if(at<0)return null;
  if(at>0&&!/\s/.test(before[at-1]))return null;
  const q=before.slice(at+1);
  if(q.length>40||q.includes('\n')||q.includes('@'))return null;
  return {start:at,end:pos,query:q};
}
function chatMentionMatches(st,q){
  const needle=String(q||'').trim().toLowerCase();
  return (st.mentionMembers||[])
    .filter(u=>u.id!==me.id&&(st.target!=='room'||u.joined)&&(!needle
      ||mentionNickname(u).toLowerCase().includes(needle)
      ||String(u.username||'').toLowerCase().includes(needle)))
    .slice(0,8);
}
function hideMentionBox(st){
  if(st){st.mentionQuery=null;st.mentionMatches=[];st.mentionIndex=0;}
  const box=$('#mentionBox');if(box){box.classList.add('hidden');box.innerHTML='';}
}
function renderMentionBox(st){
  const box=$('#mentionBox');if(!box)return;
  if(!st.mentionQuery||!st.mentionMatches.length){box.classList.add('hidden');box.innerHTML='';return;}
  box.innerHTML=st.mentionMatches.map((u,i)=>`<button type="button" class="mention-item ${i===st.mentionIndex?'on':''}" data-mention-id="${u.id}">${avatar(u,36)}<span class="mn-name" dir="auto">${nameTextHtml(u)}</span></button>`).join('');
  box.classList.remove('hidden');
  box.querySelectorAll('[data-mention-id]').forEach(btn=>{
    btn.addEventListener('mousedown',e=>e.preventDefault());
    btn.addEventListener('click',()=>pickMention(st,+btn.dataset.mentionId));
  });
}
function updateMentionBox(st,input){
  const q=chatMentionQuery(input);
  if(!q){hideMentionBox(st);return;}
  st.mentionQuery=q;
  st.mentionMatches=chatMentionMatches(st,q.query);
  if(st.mentionIndex>=st.mentionMatches.length)st.mentionIndex=0;
  renderMentionBox(st);
}
function pickMention(st,userId){
  const input=$('#mbody');if(!input||!st.mentionQuery)return;
  const u=(st.mentionMembers||[]).find(x=>x.id===userId);if(!u||(st.target==='room'&&!u.joined))return;
  const nick=mentionNickname(u);
  const {start,end}=st.mentionQuery;
  input.value=input.value.slice(0,start)+'@'+nick+' '+input.value.slice(end);
  if(!st.selectedMentions.some(x=>x.userId===userId))
    st.selectedMentions.push({userId,name:nick});
  hideMentionBox(st);
  chatComposerGrow(input);
  try{localStorage.setItem(chatDraftKey(st),input.value);}catch(e){}
  const caret=start+nick.length+2;
  input.focus();try{input.setSelectionRange(caret,caret);}catch(e){}
}
function deriveMentions(st,text){
  const out=[],seen=new Set();
  const add=(userId,name)=>{if(userId&&userId!==me.id&&!seen.has(userId)){seen.add(userId);out.push({userId,name});}};
  const lower=text.replace(/https?:\/\/[^\s<>"']+/gi,' ').toLowerCase();
  const pool=(st.mentionMembers||[]).filter(u=>u.id!==me.id&&(st.target!=='room'||u.joined));
  const poolIds=new Set(pool.map(u=>u.id));
  (st.selectedMentions||[]).forEach(x=>{if(poolIds.has(x.userId)&&lower.includes('@'+String(x.name).toLowerCase()))add(x.userId,x.name);});
  const aliasesOf=u=>[mentionNickname(u),String(u.username||'').replace(/^@/,'')].filter(Boolean);
  const counts={};pool.forEach(u=>aliasesOf(u)
    .forEach(a=>{const k=a.toLowerCase();counts[k]=(counts[k]||0)+1;}));
  [...pool].sort((a,b)=>mentionNickname(b).length-mentionNickname(a).length)
    .forEach(u=>{const a=aliasesOf(u).find(x=>counts[x.toLowerCase()]===1
      &&lower.includes('@'+x.toLowerCase()));if(a)add(u.id,a);});
  return out.slice(0,20);
}
/* Links in chat are tappable in the text with a preview card under the
   bubble; a tap on a message never quotes it — replying is swipe-only. */
function isRuckusLink(u){
  try{const t=new URL(u);const h=t.hostname.toLowerCase();
    return ['ruckusar.site','www.ruckusar.site','saudimino.onrender.com',location.hostname.toLowerCase()].includes(h)
      &&(/^(chat|post|member|user|community|frame|story)\//.test(String(t.hash||'').replace(/^#/,''))||/^\/c\/[A-Za-z0-9_-]{3,25}\/?$/.test(t.pathname)||/^\/s\/@?[A-Za-z0-9][A-Za-z0-9_-]{1,39}\/?$/.test(t.pathname));
  }catch(e){return false;}
}
function openRuckusLink(u){
  try{const t=new URL(u);let hash=String(t.hash||'').replace(/^#/,'');
    const slug=(t.pathname.match(/^\/c\/([A-Za-z0-9_-]{3,25})\/?$/)||[])[1];
    if(!hash&&slug)hash=slug;
    if(!hash)return true;
    if(location.hash==='#'+hash)history.replaceState(null,'',location.pathname);
    location.hash=hash;return false;
  }catch(e){return true;}
}
function linkifyText(text){
  return esc(text).replace(/https?:\/\/[^\s<>"']+/gi,u=>{
    const trail=(u.match(/[).,!?؟؛:]+$/)||[''])[0];
    const href=trail?u.slice(0,-trail.length):u;
    if(isRuckusLink(href))return `<a class="msg-link" href="${href}" onclick="event.stopPropagation();return openRuckusLink(this.href)">${href}</a>${trail}`;
    return `<a class="msg-link" href="${href}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${href}</a>${trail}`;
  });
}
/* Link preview card under a chat message (restored 2026-12-25): the
   link itself stays tappable in the text and replying stays swipe-only;
   the card is fetched lazily when it scrolls into view and cached. */
const linkPreviewCache=new Map();
function firstMsgUrl(body){
  const m=String(body||'').match(/https?:\/\/[^\s<>"']+/i);if(!m)return '';
  return m[0].replace(/[).,!?؟؛:]+$/,'');
}
function linkPreviewHtml(m){
  if(!m||(m.type&&m.type!=='text'))return '';
  const url=firstMsgUrl(m.body);if(!url)return '';
  return `<a class="link-strip" data-link-preview="${esc(url)}" href="${esc(url)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" style="display:flex;min-height:2px;opacity:0"></a>`;
}
let linkPreviewObserver=null;
function hydrateLinkPreviews(root){
  const els=(root||document).querySelectorAll('[data-link-preview]:not([data-lp-done])');
  if(!els.length)return;
  if(!('IntersectionObserver' in window)){els.forEach(loadLinkPreview);return;}
  if(!linkPreviewObserver)linkPreviewObserver=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){linkPreviewObserver.unobserve(e.target);loadLinkPreview(e.target);}
  },{rootMargin:'300px'});
  els.forEach(el=>linkPreviewObserver.observe(el));
}
async function loadLinkPreview(el){
  if(!el||el.dataset.lpDone)return;el.dataset.lpDone='1';
  const url=el.dataset.linkPreview;if(!url)return;
  try{
    let d=linkPreviewCache.get(url);
    if(!d){d=await api('/api/link-preview?url='+encodeURIComponent(url));if(!(d&&d.unavailable))linkPreviewCache.set(url,d);}
    if(d&&d.internal){renderInternalLinkCard(el,d,url);return;}
    if(!d||(!d.title&&!d.image)){
      if(/#story\/\d+\/\d+/.test(url)){
        el.innerHTML='<span class="ls-body"><span class="ls-title" dir="auto">'
          +L('انتهى الستوري','Story expired','Historia caducada','Story expirado','Стори истекло')+'</span></span>';
        el.style.display='flex';el.style.opacity='1';el.style.minHeight='';
      }
      return;
    }
    el.innerHTML=(d.image?`<img decoding="async" src="${esc(d.image)}" alt="" loading="lazy" onerror="this.remove()">`:'')
      +`<span class="ls-body"><span class="ls-title" dir="auto">${esc(d.title||d.host||url)}</span>`
      +`<span class="ls-host" dir="ltr">${esc(d.host||'')}${d.danger?' · ⚠':''}</span></span>`;
    if(d.danger)el.classList.add('ls-danger');
    el.style.display='flex';el.style.opacity='1';el.style.minHeight='';
    const box=$('#msgs');if(box&&chatState&&chatState.atBottom)chatScrollBottom(false);
  }catch(e){/* preview is optional; the link itself still works */}
}
/* Internal Ruckus link card (owner-approved preview 2026-12-26):
   chat/post/wiki/community/profile/frame links show their own
   picture, name and counts; tapping opens inside the app. */
function internalCardLabel(kind){
  return kind==='story'?L('ستوري','STORY','HISTORIA','STORY','СТОРИ')
    :kind==='chat'?L('دردشة','CHAT','CHAT','CHAT','ЧАТ')
    :kind==='post'?L('منشور','POST','PUBLICACIÓN','PUBLICAÇÃO','ПОСТ')
    :kind==='wiki'?L('ويكي','WIKI','WIKI','WIKI','ВИКИ')
    :kind==='community'?L('مجتمع','COMMUNITY','COMUNIDAD','COMUNIDADE','СООБЩЕСТВО')
    :kind==='frame'?L('إطار','FRAME','MARCO','MOLDURA','РАМКА')
    :L('بروفايل','PROFILE','PERFIL','PERFIL','ПРОФИЛЬ');
}
function internalCardSub(d){ if(chatState&&chatState.cid&&d.communityId&&+d.communityId!==+chatState.cid)d.otherCommunity=true;
  const n=x=>Number(x||0).toLocaleString(locale());
  if(d.otherCommunity)return L('رابط من مجتمع آخر','Link from another community','Enlace de otra comunidad','Link de outra comunidade','Ссылка из другого сообщества');
  if(d.kind==='story')return L('اضغط لمشاهدة الستوري','Tap to view the story','Toca para ver la historia','Toque para ver o story','Нажмите, чтобы посмотреть стори');
  if(d.kind==='chat')return d.communityName||'';
  if(d.kind==='post'||d.kind==='wiki')return L(n(d.likes)+' إعجابًا و'+n(d.comments)+' تعليقًا',
    n(d.likes)+' likes · '+n(d.comments)+' comments',n(d.likes)+' me gusta · '+n(d.comments)+' comentarios',
    n(d.likes)+' curtidas · '+n(d.comments)+' comentários',n(d.likes)+' лайков · '+n(d.comments)+' комментариев')
    +(d.communityName?' · '+d.communityName:'');
  if(d.kind==='community')return '';
  if(d.kind==='frame')return d.price?L(n(d.price)+' ريالًا',n(d.price)+' coins',
    n(d.price)+' monedas',n(d.price)+' moedas',n(d.price)+' монет')
    :L('من متجر Ruckus','From the Ruckus store','De la tienda Ruckus','Da loja Ruckus','Из магазина Ruckus');
  return '@'+String(d.username||'').replace(/^@/,'')
    +(d.noLevel||!d.level?'':' · '+L('لفل '+n(d.level),'Level '+n(d.level),
    'Nivel '+n(d.level),'Nível '+n(d.level),'Уровень '+n(d.level)))
    +(d.communityName?' · '+d.communityName:'');
}
function renderInternalLinkCard(el,d,url){
  if(!d||d.unavailable||!d.title){
    if(/#story\/\d+\/\d+/.test(String(url||''))){
      el.innerHTML='<span class="ls-body"><span class="ls-title" dir="auto">'
        +L('انتهى الستوري','Story expired','Historia caducada','Story expirado','Стори истекло')+'</span></span>';
      el.style.display='flex';el.style.opacity='1';el.style.minHeight='';
    }
    return;
  }
  const initial=esc(String(d.title||'R').trim().slice(0,1).toUpperCase()||'R');
  const kind=esc(internalCardLabel(d.kind));
  const sub=`<span class="lc-sub" dir="auto">${esc(internalCardSub(d))}</span>`;
  el.className='link-card lc-glass'+(d.kind==='story'?' lc-story':d.kind==='chat'?' lc-chat':d.kind==='profile'?' lc-chat lc-profile':(d.kind==='post'||d.kind==='wiki')?' lc-tall lc-post-big':' lc-tall lc-small');
  el.removeAttribute('target');
  if(d.kind==='profile'){
    el.innerHTML=(d.image?`<img decoding="async" class="lc-round" src="${esc(d.image)}" alt="" loading="lazy">`:`<span class="lc-round lc-fallback">${initial}</span>`)
      +`<span class="lc-body"><span class="lc-title" dir="auto">${esc(d.title)}</span>`
      +`<span class="lc-sub" dir="ltr">@${esc(String(d.username||'').replace(/^@/,''))}</span></span>`;
  }else if(d.kind==='chat'){
    el.innerHTML=(d.image?`<img decoding="async" class="lc-round" src="${esc(d.image)}" alt="" loading="lazy">`:`<span class="lc-round lc-fallback">${initial}</span>`)
      +`<span class="lc-body"><span class="lc-kind">${kind}</span>`
      +`<span class="lc-title" dir="auto">${esc(d.title)}</span>`
      +`<span class="lc-pill" dir="auto">${esc(internalCardSub(d))}</span></span>`;
  }else if(d.kind==='story'){
    const mini=d.story?storyMiniHtml(d.story):'';
    el.innerHTML=(d.username?`<span class="story-preview-user" dir="ltr">@${esc(String(d.username).replace(/^@/,''))}</span>`:'')
      +(mini?`<span class="story-share-preview">${mini}</span>`
        :d.image?`<img decoding="async" class="lc-hero" src="${esc(d.image)}" alt="" loading="lazy">`:'');
  }else{
    const by=d.authorName||(d.kind==='profile'?'@'+String(d.username||'').replace(/^@/,''):'');
    const byImg=d.authorAvatar||(d.kind==='profile'?d.image:'');
    el.innerHTML=`<span class="lc-kind">${kind}</span>`
      +`<span class="lc-title" dir="auto">${esc(d.title)}</span>`
      +(by?`<span class="lc-by">${byImg?`<img decoding="async" src="${esc(byImg)}" alt="">`:''}<span dir="auto">by ${esc(by)}</span></span>`:'')
      +(d.image&&d.kind!=='profile'?`<img decoding="async" class="lc-hero" src="${esc(d.image)}" alt="" loading="lazy">`:'')
      +sub;
  }
  el.onclick=e=>{e.stopPropagation();e.preventDefault();openRuckusLink(d.target?location.origin+d.target:url);};
  el.style.display='flex';el.style.opacity='1';el.style.minHeight='';
  const box=$('#msgs');if(box&&chatState&&chatState.atBottom)chatScrollBottom(false);
}
function msgTextHtml(m,cid,profileCtx){
  const body=String(m.body||'');
  const mentions=(m.mentions||[]).filter(x=>x&&x.name&&body.includes('@'+x.name))
    .sort((a,b)=>b.name.length-a.name.length);
  if(!mentions.length)return linkifyText(body);
  let html='',rest=body;
  while(rest){
    let best=null,bestAt=-1;
    const urlRanges=[...rest.matchAll(/https?:\/\/[^\s<>"']+/gi)].map(u=>[u.index,u.index+u[0].length]);
    for(const x of mentions){let at=rest.indexOf('@'+x.name);
      while(at>=0&&urlRanges.some(r=>at>=r[0]&&at<r[1]))at=rest.indexOf('@'+x.name,at+1);
      if(at>=0&&(bestAt<0||at<bestAt||(at===bestAt&&x.name.length>best.name.length))){best=x;bestAt=at;}}
    if(!best){html+=linkifyText(rest);break;}
    html+=linkifyText(rest.slice(0,bestAt));
    html+=`<button type="button" class="mention-chip" dir="auto" title="${L('عرض البروفايل','View profile')}" onclick="event.stopPropagation();openChatProfile(${best.userId},${cid||'null'},${profileCtx})">@${esc(resetNameLabel(best.name))}</button>`;
    rest=rest.slice(bestAt+best.name.length+1);
  }
  return html;
}
function bindChatComposer(st){
  const input=$('#mbody'),send=$('#send');
  /* No early return when the composer is absent (read-only room,
     blocked DM): the message long-press/swipe binding below must
     still run so message options open by long-press everywhere. */
  try{const draft=input?localStorage.getItem(chatDraftKey(st)):null;
    if(draft&&input&&!input.value)input.value=draft;}catch(e){}
  chatComposerGrow(input);
  const doSend=async()=>{
    const v=input.value.trim();if(!v)return;
    const mentions=deriveMentions(st,v);
    st.selectedMentions=[];hideMentionBox(st);
    input.value='';chatComposerGrow(input);
    try{localStorage.removeItem(chatDraftKey(st));}catch(e){}
    const q=quoteMsg;clearQuote();
    try{await sendChatPayload({body:v,quoteId:q?q.id:null,mentionIds:mentions.map(x=>x.userId)},
      {type:'text',body:v,mentions});}
    catch(e){/* failed bubble stays with retry */}
    input.focus();
  };
  if(send)send.onclick=doSend;
  if(input)input.onkeydown=e=>{
    if(st.mentionQuery&&st.mentionMatches.length){
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();
        st.mentionIndex=(st.mentionIndex+(e.key==='ArrowDown'?1:-1)+st.mentionMatches.length)%st.mentionMatches.length;
        renderMentionBox(st);return;}
      if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();
        pickMention(st,st.mentionMatches[st.mentionIndex].id);return;}
      if(e.key==='Escape'){e.preventDefault();hideMentionBox(st);return;}
    }
    if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();doSend();}
  };
  if(input)input.oninput=()=>{
    chatComposerGrow(input);
    updateMentionBox(st,input);
    try{if(input.value)localStorage.setItem(chatDraftKey(st),input.value);
      else localStorage.removeItem(chatDraftKey(st));}catch(e){}
    if(input.value.trim())chatSendTyping(st);
  };
  /* Tapping the writing box swaps the sticker/emoji panel for the
     keyboard. Closing the panel on pointerdown alone moved the box
     down 46dvh before touchend, so iOS cancelled the tap's focus:
     the keyboard never opened and the panel came back. Take over
     the tap instead: preventDefault stops the retargeted click,
     close the panel, and focus synchronously inside the same user
     gesture so the keyboard rises directly in the panel's place. */
  if(input&&!input._panelSwapBound){input._panelSwapBound=true;
    input.addEventListener('pointerdown',e=>{
      if(!stickerPanelState)return;
      e.preventDefault();
      closeStickerPanel();
      input.focus({preventScroll:true});
      try{const n=input.value.length;input.setSelectionRange(n,n);}catch(err){}
    });}
  if(input)input.onfocus=()=>{if(stickerPanelState)closeStickerPanel();
    setTimeout(()=>{if(st.atBottom)chatScrollBottom(false);},300);};
  if(input)input.onblur=()=>setTimeout(()=>{if(chatState===st)hideMentionBox(st);},180);
  const box=$('#msgs');
  if(box&&!box._swipeBound){
    box._swipeBound=true;let sx=0,sy=0,row=null,lpTimer=null,lpFired=false,swiping=false,buzzed=false;
    const resetRow=()=>{if(row){row.classList.remove('swipe-replying');row.classList.add('swipe-reset');
      row.style.transform='';const r=row;setTimeout(()=>r.classList.remove('swipe-reset'),200);}};
    const cancelLp=()=>{if(lpTimer){clearTimeout(lpTimer);lpTimer=null;}};
    box.addEventListener('touchstart',e=>{
      const t=e.touches[0];sx=t.clientX;sy=t.clientY;lpFired=false;swiping=false;buzzed=false;
      row=e.target.closest&&!e.target.closest('.chat-avatar-btn')?e.target.closest('.msg-row'):null;
      cancelLp();
      if(row&&(/^\d+$/.test(row.dataset.msgId||'')||row.dataset.clientId)){
        const mid=row.dataset.msgId,clientId=row.dataset.clientId||'';
        lpTimer=setTimeout(()=>{lpTimer=null;lpFired=true;box._suppressClickUntil=Date.now()+600;
          const au=row.querySelector('audio');if(au&&!au.paused)au.pause();
          if(navigator.vibrate)navigator.vibrate(15);
          if(/^\d+$/.test(mid||''))openMessageMenu(+mid);else openPendingMessageMenu(clientId);},500);
      }
    },{passive:true});
    box.addEventListener('touchmove',e=>{
      if(!row)return;
      const t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-sy;
      if(Math.abs(dx)>10||Math.abs(dy)>10)cancelLp();
      /* Swipe-to-reply works in either direction and follows the finger
         on every message, photos and
         stickers included; horizontal-dominant movement stops the page
         scroll and the native image drag from stealing the gesture. */
      if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.4&&sx>44&&sx<window.innerWidth-44){
        swiping=true;e.preventDefault();
        const shift=Math.max(-92,Math.min(92,dx));
        row.classList.add('swipe-replying');row.style.transform=`translateX(${shift}px)`;
        if(Math.abs(shift)>=64&&!buzzed){buzzed=true;if(navigator.vibrate)navigator.vibrate(10);}
      }
    },{passive:false});
    box.addEventListener('touchend',e=>{
      cancelLp();
      if(!row)return;
      const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
      const inward=Math.abs(dx)>64;
      if(!lpFired&&inward&&Math.abs(dy)<64&&sx>44&&sx<window.innerWidth-44){
        const id=row.dataset.msgId,body=row.dataset.msgBody||'',author=row.dataset.msgAuthor||'';
        if(id&&/^\d+$/.test(id)){setQuote(+id,body,author);
          box._suppressClickUntil=Date.now()+600;
          if(navigator.vibrate)navigator.vibrate(12);}
      }
      resetRow();row=null;swiping=false;
    },{passive:true});
    box.addEventListener('touchcancel',()=>{cancelLp();resetRow();row=null;swiping=false;},{passive:true});
    /* The tap that ends a swipe/long-press must not also open the photo
       viewer or set a quote by bubble click. */
    box.addEventListener('click',e=>{
      if(box._suppressClickUntil&&Date.now()<box._suppressClickUntil){
        e.preventDefault();e.stopPropagation();box._suppressClickUntil=0;}
    },true);
    /* Desktop equivalent of the message long-press. */
    box.addEventListener('contextmenu',e=>{
      const r=e.target.closest&&!e.target.closest('.chat-avatar-btn')?e.target.closest('.msg-row'):null;
      if(r&&/^\d+$/.test(r.dataset.msgId||'')){e.preventDefault();openMessageMenu(+r.dataset.msgId);}
      else if(r&&r.dataset.clientId){e.preventDefault();openPendingMessageMenu(r.dataset.clientId);}
    });
  }
}
/* Keep the fixed composer above the on-screen keyboard (iOS/Android). */
if(window.visualViewport&&!window._kbBound){
  window._kbBound=true;
  const upd=()=>{
    const vv=window.visualViewport;
    const kb=Math.max(0,window.innerHeight-vv.height-vv.offsetTop);
    document.documentElement.style.setProperty('--kb',(kb>80?kb:0)+'px');
    /* iOS shifts the visual viewport down when the keyboard opens;
       pinning the chat shell to its top keeps the header on screen */
    document.documentElement.style.setProperty('--vv-top',(kb>80?vv.offsetTop:0)+'px');
    document.body.classList.toggle('kb-open',kb>80);
  };
  window.visualViewport.addEventListener('resize',upd);
  window.visualViewport.addEventListener('scroll',upd);
}


/* ===== Image editor before sending (user video 2026-12-24) =====
   Black full screen like the reference: X and undo/redo on top,
   Crop / Rotate / Draw / Text / Emoji / Blur toolbar, blue round
   send button. Draw and blur bake into the base canvas; text and
   emoji stay draggable overlays until export. */
let IE=null;
const IE_COLORS=['#ffffff','#000000','#ff3b30','#ff9500','#ffcc00','#34c759','#0a84ff','#af52de','#ff2d95'];
const IE_EMOJIS=['😀','😂','😍','😎','😭','😡','🥳','😱','❤️','🔥','👍','👏','🙏','💯','✨','🎉','😴','🤔','😏','🥺','😈','👀','💀','🫡','🌹','⭐','⚡','🍕','☕','🚗','⚽','🎮'];
const ieIcon={
 crop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>',
 rotate:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>',
 draw:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
 text:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7V4h16v3"/><path d="M12 4v16"/><path d="M9 20h6"/></svg>',
 emoji:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>',
 blur:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="1.5" opacity=".45"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5" opacity=".45"/></svg>',
 undo:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
 redo:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg>',
 send:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4 21.85 12 3.4 3.6l-.01 6.53L14 12 3.39 13.87z"/></svg>'};
function openImageEditor(imgs,onDone){
  const list=(imgs||[]).filter(Boolean);if(!list.length)return;
  IE={queue:list,idx:0,results:[],onDone,tool:'',color:'#ff9500',overlays:[],sel:-1,hist:[],future:[],ratio:0,crop:null};
  const el=document.createElement('div');el.id='imgEditor';
  el.innerHTML=`<div class="ie-top">
      <button class="ie-round" id="ieClose" aria-label="Close">✕</button>
      <span class="ie-count" id="ieCount"></span>
      <span class="ie-top-r">
        <button class="ie-round" id="ieUndo" aria-label="Undo">${ieIcon.undo}</button>
        <button class="ie-round" id="ieRedo" aria-label="Redo">${ieIcon.redo}</button>
      </span></div>
    <div class="ie-stage" id="ieStage"><div class="ie-wrap" id="ieWrap"></div></div>
    <div class="ie-sub" id="ieSub"></div>
    <div class="ie-tools" id="ieTools">${[['crop','Crop'],['rotate','Rotate'],['draw','Draw'],['text','Text'],['emoji','Emoji'],['blur','Blur']]
      .map(t=>`<button class="ie-tool" data-tool="${t[0]}">${ieIcon[t[0]]}<span>${t[1]}</span></button>`).join('')}</div>
    <button class="ie-send" id="ieSend" aria-label="Send">${ieIcon.send}</button>`;
  document.body.appendChild(el);
  el.querySelector('#ieClose').onclick=()=>ieClose(false);
  el.querySelector('#ieSend').onclick=ieSend;
  el.querySelector('#ieUndo').onclick=()=>ieStep(-1);
  el.querySelector('#ieRedo').onclick=()=>ieStep(1);
  el.querySelectorAll('.ie-tool').forEach(b=>b.onclick=()=>ieTool(b.dataset.tool));
  ieLoad();
}
function ieClose(done){
  const cb=IE&&IE.onDone,results=IE?IE.results:[];
  const el=document.getElementById('imgEditor');if(el)el.remove();
  IE=null;
  if(done&&cb)cb(results);
}
function ieLoad(){
  const img=new Image();
  img.onload=()=>{
    const cv=document.createElement('canvas');
    cv.width=img.naturalWidth;cv.height=img.naturalHeight;
    cv.getContext('2d').drawImage(img,0,0);
    IE.base=cv;IE.overlays=[];IE.sel=-1;IE.hist=[];IE.future=[];IE.tool='';IE.crop=null;IE.ratio=0;
    ieRender();
  };
  img.src=IE.queue[IE.idx];
}
function ieWrapSize(){
  const stage=document.getElementById('ieStage');
  const aw=stage.clientWidth-8,ah=stage.clientHeight-8;
  const s=Math.min(aw/IE.base.width,ah/IE.base.height);
  return{w:Math.max(40,Math.floor(IE.base.width*s)),h:Math.max(40,Math.floor(IE.base.height*s)),s};
}
function ieRender(){
  if(!IE||!IE.base)return;
  const wrap=document.getElementById('ieWrap');
  const{w,h}=ieWrapSize();
  wrap.style.width=w+'px';wrap.style.height=h+'px';
  wrap.innerHTML='';
  const cv=document.createElement('canvas');
  cv.width=IE.base.width;cv.height=IE.base.height;cv.id='ieCanvas';
  cv.getContext('2d').drawImage(IE.base,0,0);
  wrap.appendChild(cv);
  IE.overlays.forEach((o,i)=>{
    const d=document.createElement('div');
    d.className='ie-ov'+(i===IE.sel?' sel':'');
    d.textContent=o.text;
    d.style.left=(o.x*100)+'%';d.style.top=(o.y*100)+'%';
    d.style.fontSize=(o.size*h)+'px';d.style.color=o.color||'#fff';
    d.onpointerdown=e=>ieOvDrag(e,i);
    wrap.appendChild(d);
  });
  if(IE.tool==='crop'&&IE.crop)ieCropBox(wrap,w,h);
  document.getElementById('ieCount').textContent=IE.queue.length>1?(IE.idx+1)+' / '+IE.queue.length:'';
  document.getElementById('ieUndo').disabled=!IE.hist.length;
  document.getElementById('ieRedo').disabled=!IE.future.length;
  document.querySelectorAll('#ieTools .ie-tool').forEach(b=>b.classList.toggle('on',b.dataset.tool===IE.tool));
  ieSub();
  cv.onpointerdown=ieCanvasDown;
}
function ieSub(){
  const sub=document.getElementById('ieSub');if(!sub)return;
  const colors=IE_COLORS.map(c=>`<button class="ie-color ${IE.color===c?'on':''}" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('');
  if(IE.tool==='crop'){
    sub.innerHTML=[['0','Free'],['1','1:1'],['1.3333','4:3'],['1.7778','16:9']]
      .map(r=>`<button class="ie-pill ${String(IE.ratio)===r[0]?'on':''}" data-ratio="${r[0]}">${r[1]}</button>`).join('')
      +`<button class="ie-pill" id="ieCropReset">↺ Reset</button><button class="ie-pill go" id="ieCropOk">✓</button>`;
    sub.querySelectorAll('[data-ratio]').forEach(b=>b.onclick=()=>{IE.ratio=parseFloat(b.dataset.ratio);ieCropFit();ieRender();});
    sub.querySelector('#ieCropReset').onclick=()=>{IE.crop={x:0,y:0,w:1,h:1};IE.ratio=0;ieRender();};
    sub.querySelector('#ieCropOk').onclick=ieCropApply;
  }else if(IE.tool==='draw'){
    sub.innerHTML=colors;
    sub.querySelectorAll('.ie-color').forEach(b=>b.onclick=()=>{IE.color=b.dataset.c;ieSub();});
  }else if(IE.tool==='blur'){
    sub.innerHTML='<span class="ie-hint">Drag over the area you want to hide</span>';
  }else if(IE.tool==='emoji'){
    sub.innerHTML=`<div class="ie-emojis" style="flex:1">${IE_EMOJIS.map(e=>`<button data-e="${e}">${e}</button>`).join('')}</div>`;
    sub.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{
      iePush();IE.overlays.push({type:'emoji',text:b.dataset.e,x:.5,y:.45,size:.16,color:'#fff'});
      IE.sel=IE.overlays.length-1;ieRender();});
  }else if(IE.sel>=0&&IE.overlays[IE.sel]){
    const o=IE.overlays[IE.sel];
    sub.innerHTML=`<span style="font-size:13px;color:#ffffffb3">Size</span>
      <input class="ie-size" type="range" min="4" max="40" value="${Math.round(o.size*100)}">
      <button class="ie-pill" id="ieOvDel">🗑</button>`;
    sub.querySelector('.ie-size').oninput=e=>{o.size=e.target.value/100;ieRender();};
    sub.querySelector('#ieOvDel').onclick=()=>{iePush();IE.overlays.splice(IE.sel,1);IE.sel=-1;ieRender();};
  }else sub.innerHTML='';
}
function ieTool(tool){
  if(tool==='rotate'){ieRotate();return;}
  if(tool==='text'){ieText();return;}
  IE.tool=IE.tool===tool?'':tool;
  if(IE.tool==='crop'&&!IE.crop)IE.crop={x:.06,y:.06,w:.88,h:.88};
  ieRender();
}
function ieSnapshot(){return{base:IE.base.toDataURL('image/jpeg',.92),overlays:JSON.parse(JSON.stringify(IE.overlays))};}
function iePush(){IE.hist.push(ieSnapshot());if(IE.hist.length>20)IE.hist.shift();IE.future=[];}
function ieRestore(snap){
  const img=new Image();
  img.onload=()=>{const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;
    cv.getContext('2d').drawImage(img,0,0);IE.base=cv;IE.overlays=snap.overlays;IE.sel=-1;IE.crop=null;if(IE.tool==='crop')IE.tool='';ieRender();};
  img.src=snap.base;
}
function ieStep(dir){
  const from=dir<0?IE.hist:IE.future,to=dir<0?IE.future:IE.hist;
  if(!from.length)return;
  to.push(ieSnapshot());
  ieRestore(from.pop());
}
function ieRotate(){
  iePush();
  const src=IE.base,cv=document.createElement('canvas');
  cv.width=src.height;cv.height=src.width;
  const cx=cv.getContext('2d');
  cx.translate(cv.width/2,cv.height/2);cx.rotate(Math.PI/2);
  cx.drawImage(src,-src.width/2,-src.height/2);
  IE.base=cv;
  IE.overlays.forEach(o=>{const x=o.x;o.x=1-o.y;o.y=x;});
  IE.crop=null;if(IE.tool==='crop')IE.tool='';
  ieRender();
}
function ieCropFit(){
  if(!IE.ratio||!IE.crop)return;
  const ar=IE.base.width/IE.base.height;
  let w=IE.crop.w,h=w*ar/IE.ratio;
  if(h>1){h=1;w=h*IE.ratio/ar;}
  IE.crop.w=Math.min(1,w);IE.crop.h=Math.min(1,h);
  IE.crop.x=Math.min(IE.crop.x,1-IE.crop.w);IE.crop.y=Math.min(IE.crop.y,1-IE.crop.h);
}
function ieCropBox(wrap,w,h){
  const c=IE.crop,box=document.createElement('div');
  box.className='ie-crop';
  box.style.left=(c.x*w)+'px';box.style.top=(c.y*h)+'px';
  box.style.width=(c.w*w)+'px';box.style.height=(c.h*h)+'px';
  [['nw',0,0],['ne',1,0],['sw',0,1],['se',1,1]].forEach(([k,fx,fy])=>{
    const hd=document.createElement('div');hd.className='ie-handle';hd.dataset.k=k;
    hd.style.left=`calc(${fx*100}% - 11px)`;hd.style.top=`calc(${fy*100}% - 11px)`;
    hd.innerHTML=`<i style="${fx?'right:0':'left:0'};${fy?'bottom:0':'top:0'}"></i>`;
    box.appendChild(hd);
  });
  box.onpointerdown=e=>{
    e.preventDefault();e.stopPropagation();
    const k=e.target.closest('.ie-handle')?.dataset.k||'move';
    const sx=e.clientX,sy=e.clientY,orig={...IE.crop};
    const move=ev=>{
      const dx=(ev.clientX-sx)/w,dy=(ev.clientY-sy)/h;let n={...orig};
      if(k==='move'){n.x=Math.min(Math.max(0,orig.x+dx),1-orig.w);n.y=Math.min(Math.max(0,orig.y+dy),1-orig.h);}
      else{
        if(k.includes('e'))n.w=orig.w+dx;
        if(k.includes('s'))n.h=orig.h+dy;
        if(k.includes('w')){n.x=orig.x+dx;n.w=orig.w-dx;}
        if(k.includes('n')){n.y=orig.y+dy;n.h=orig.h-dy;}
        if(IE.ratio){const ar=IE.base.width/IE.base.height;n.h=n.w*ar/IE.ratio;if(k.includes('n'))n.y=orig.y+orig.h-n.h;}
        n.w=Math.min(Math.max(.08,n.w),1-n.x);n.h=Math.min(Math.max(.08,n.h),1-n.y);
        n.x=Math.max(0,n.x);n.y=Math.max(0,n.y);
      }
      IE.crop=n;ieRender();
    };
    const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);};
    addEventListener('pointermove',move);addEventListener('pointerup',up);
  };
  wrap.appendChild(box);
}
function ieCropApply(){
  const c=IE.crop;if(!c)return;
  iePush();
  const sx=Math.round(c.x*IE.base.width),sy=Math.round(c.y*IE.base.height);
  const sw=Math.max(10,Math.round(c.w*IE.base.width)),sh=Math.max(10,Math.round(c.h*IE.base.height));
  const cv=document.createElement('canvas');cv.width=sw;cv.height=sh;
  cv.getContext('2d').drawImage(IE.base,sx,sy,sw,sh,0,0,sw,sh);
  IE.base=cv;
  IE.overlays=IE.overlays.filter(o=>o.x>=c.x&&o.x<=c.x+c.w&&o.y>=c.y&&o.y<=c.y+c.h)
    .map(o=>({...o,x:(o.x-c.x)/c.w,y:(o.y-c.y)/c.h,size:o.size/c.h}));
  IE.sel=-1;IE.crop=null;IE.tool='';
  ieRender();
}
function ieCanvasDown(e){
  if(IE.tool==='draw')ieDraw(e);
  else if(IE.tool==='blur')ieBlur(e);
  else{IE.sel=-1;ieRender();}
}
function iePos(e){
  const r=document.getElementById('ieWrap').getBoundingClientRect();
  return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height,r};
}
function ieDraw(e){
  e.preventDefault();iePush();
  const cx=IE.base.getContext('2d'),view=document.getElementById('ieCanvas').getContext('2d');
  cx.strokeStyle=IE.color;view.strokeStyle=IE.color;
  cx.lineWidth=view.lineWidth=Math.max(3,IE.base.width*.012);
  cx.lineCap=view.lineCap='round';cx.lineJoin=view.lineJoin='round';
  let p=iePos(e),last={x:p.x*IE.base.width,y:p.y*IE.base.height};
  const move=ev=>{
    const q=iePos(ev),pt={x:q.x*IE.base.width,y:q.y*IE.base.height};
    [cx,view].forEach(c=>{c.beginPath();c.moveTo(last.x,last.y);c.lineTo(pt.x,pt.y);c.stroke();});
    last=pt;
  };
  const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);
    document.getElementById('ieUndo').disabled=false;};
  addEventListener('pointermove',move);addEventListener('pointerup',up);
}
function ieBlur(e){
  e.preventDefault();
  const wrap=document.getElementById('ieWrap'),start=iePos(e);
  const rect=document.createElement('div');rect.className='ie-blur-rect';wrap.appendChild(rect);
  let cur=start;
  const paint=()=>{
    const x=Math.min(start.x,cur.x),y=Math.min(start.y,cur.y);
    rect.style.left=(x*100)+'%';rect.style.top=(y*100)+'%';
    rect.style.width=(Math.abs(cur.x-start.x)*100)+'%';rect.style.height=(Math.abs(cur.y-start.y)*100)+'%';
  };
  paint();
  const move=ev=>{cur=iePos(ev);paint();};
  const up=()=>{
    removeEventListener('pointermove',move);removeEventListener('pointerup',up);rect.remove();
    const x=Math.min(start.x,cur.x)*IE.base.width,y=Math.min(start.y,cur.y)*IE.base.height;
    const w=Math.abs(cur.x-start.x)*IE.base.width,h=Math.abs(cur.y-start.y)*IE.base.height;
    if(w<12||h<12)return;
    iePush();
    /* pixelate: shrink the region hard, then blow it back up */
    const small=document.createElement('canvas');
    small.width=Math.max(2,Math.round(w/28));small.height=Math.max(2,Math.round(h/28));
    small.getContext('2d').drawImage(IE.base,x,y,w,h,0,0,small.width,small.height);
    const cx=IE.base.getContext('2d');cx.imageSmoothingEnabled=false;
    cx.drawImage(small,0,0,small.width,small.height,x,y,w,h);
    cx.imageSmoothingEnabled=true;
    ieRender();
  };
  addEventListener('pointermove',move);addEventListener('pointerup',up);
}
function ieText(){
  const el=document.getElementById('imgEditor');
  const bar=document.createElement('div');bar.className='ie-textbar';
  let color='#ffffff';
  bar.innerHTML=`<button class="ie-done">Done</button>
    <input placeholder="Type something" maxlength="120">
    <div class="ie-sub" style="justify-content:center">${IE_COLORS.map(c=>`<button class="ie-color ${c===color?'on':''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>`;
  el.appendChild(bar);
  const inp=bar.querySelector('input');inp.focus();
  bar.querySelectorAll('.ie-color').forEach(b=>b.onclick=()=>{
    color=b.dataset.c;inp.style.color=color;
    bar.querySelectorAll('.ie-color').forEach(x=>x.classList.toggle('on',x===b));inp.focus();});
  bar.querySelector('.ie-done').onclick=()=>{
    const text=inp.value.trim();bar.remove();
    if(!text)return;
    iePush();
    IE.overlays.push({type:'text',text,x:.5,y:.5,size:.09,color});
    IE.sel=IE.overlays.length-1;IE.tool='';ieRender();
  };
}
function ieOvDrag(e,i){
  e.preventDefault();e.stopPropagation();
  IE.sel=i;
  const start=iePos(e),orig={x:IE.overlays[i].x,y:IE.overlays[i].y};
  let moved=false;
  const move=ev=>{
    const p=iePos(ev);
    if(Math.abs(p.x-start.x)+Math.abs(p.y-start.y)>.004)moved=true;
    IE.overlays[i].x=Math.min(1,Math.max(0,orig.x+p.x-start.x));
    IE.overlays[i].y=Math.min(1,Math.max(0,orig.y+p.y-start.y));
    ieRender();
  };
  const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);ieRender();};
  addEventListener('pointermove',move);addEventListener('pointerup',up);
  ieRender();
}
function ieExport(){
  const cv=document.createElement('canvas');
  cv.width=IE.base.width;cv.height=IE.base.height;
  const cx=cv.getContext('2d');
  cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);
  cx.drawImage(IE.base,0,0);
  IE.overlays.forEach(o=>{
    cx.fillStyle=o.color||'#fff';
    cx.font=`800 ${Math.round(o.size*cv.height)}px Alexandria,system-ui,sans-serif`;
    cx.textAlign='center';cx.textBaseline='middle';
    cx.shadowColor='#0008';cx.shadowBlur=cv.width*.008;cx.shadowOffsetY=2;
    String(o.text).split('\n').forEach((line,j,arr)=>{
      cx.fillText(line,o.x*cv.width,o.y*cv.height+(j-(arr.length-1)/2)*o.size*cv.height*1.15,cv.width*.94);
    });
  });
  let out='';
  for(const q of [.85,.76,.68,.6,.52]){out=cv.toDataURL('image/jpeg',q);if(out.length<=260000)break;}
  return out;
}
function ieSend(){
  if(IE.tool==='crop')ieCropApply();
  IE.results.push(ieExport());
  if(IE.idx+1<IE.queue.length){IE.idx++;ieLoad();return;}
  ieClose(true);
}

function attachComposerImage(target,id,cid){
  pickImages(imgs=>{
    openImageEditor(imgs,async edited=>{
      await sendChatImages(edited,{target,id,cid:cid||null});
    });
  },900);
}
async function sendChatImages(imgs,ctx){
  const list=(imgs||[]).filter(Boolean).slice(0,10);
  if(list.length<2){if(list[0])await sendChatImage(list[0],ctx);return;}
  const st=ctx||stickerPanelState;if(!st)return;
  const q=quoteMsg;clearQuote();closeStickerPanel();
  const payload={type:'album',images:list,quoteId:q?q.id:null};
  const optimistic={type:'album',body:list.length+' صور',image:list[0],images:list};
  if(!chatState||chatState.target!==st.target||chatState.id!==st.id){
    try{await post(chatEndpoint(st.target,st.id),{...payload,communityId:st.cid||undefined});
      await reopenChat(st);
    }catch(e){toast(e.message);}
    return;
  }
  try{await sendChatPayload(payload,optimistic);}
  catch(e){/* failed bubble stays with retry */}
}
function attachComposerVideo(target,id,cid){
  pickVideo(async d=>{
    const ctx={target,id,cid:cid||null};
    const payload={type:'video',videoHash:d.videoHash,poster:d.poster,quoteId:quoteMsg?quoteMsg.id:null};
    const optimistic={type:'video',body:'مقطع',image:d.poster,video:{hash:d.videoHash,url:d.url,poster:d.poster,duration:d.duration,size:d.size,mime:d.mime}};
    clearQuote();closeStickerPanel();
    if(!chatState||chatState.target!==target||chatState.id!==id){
      try{await post(chatEndpoint(target,id),{...payload,communityId:cid||undefined});await reopenChat(ctx);}
      catch(e){toast(e.message);}
      return;
    }
    try{await sendChatPayload(payload,optimistic);}
    catch(e){/* failed bubble stays with retry */}
  });
}
async function sendChatImage(image,ctx){
  const st=ctx||stickerPanelState; if(!st||!image)return;
  if(!chatState||chatState.target!==st.target||chatState.id!==st.id){
    try{await post(chatEndpoint(st.target,st.id),{type:'image',image,quoteId:quoteMsg?quoteMsg.id:null,communityId:st.cid||undefined});
      clearQuote();closeStickerPanel();
      await reopenChat(st);
    }catch(e){toast(e.message);}
    return;
  }
  const q=quoteMsg;clearQuote();closeStickerPanel();
  try{await sendChatPayload({type:'image',image,quoteId:q?q.id:null},{type:'image',body:'صورة',image});}
  catch(e){/* failed bubble stays with retry */}
}
async function sendStickerFromPanel(stickerId){if(stickerLpFired){stickerLpFired=false;return;}
  const st=stickerPanelState; if(!st)return;
  stickerStore.set('recent',[stickerId,...stickerStore.get('recent').filter(x=>x!==stickerId)]);
  if(!chatState||chatState.target!==st.target||chatState.id!==st.id){
    try{await post(chatEndpoint(st.target,st.id),{type:'sticker',sticker:stickerId,quoteId:quoteMsg?quoteMsg.id:null,communityId:st.cid||undefined});
      clearQuote();closeStickerPanel();
      await reopenChat(st);
    }catch(e){toast(e.message);}
    return;
  }
  const q=quoteMsg;clearQuote();closeStickerPanel();
  const obj=stickerById(stickerId);
  try{await sendChatPayload({type:'sticker',sticker:stickerId,quoteId:q?q.id:null},
    {type:'sticker',body:obj?obj.label:'ملصق',sticker:stickerId,image:obj&&obj.custom?obj.image:''});}
  catch(e){/* failed bubble stays with retry */}
}
async function openStickers(target,id){
  const cid=isCommunityLocked()?lockedCommunityId:(curComm?curComm.id:null);
  return toggleStickerPanel(target,id,cid,true);
}
async function sendSticker(target,id,sticker){
  stickerPanelState={target,id,cid:isCommunityLocked()?lockedCommunityId:(curComm?curComm.id:null),tab:'faces',query:''};
  return sendStickerFromPanel(sticker);
}
/* Long-press a sticker someone sent: save it into «ملصقاتي» so it can
   be re-sent from the sticker panel. Image (custom) stickers are copied
   to the account; built-in pack stickers already live in the panel, so
   those offer adding to favorites instead of a copy. */
function stickerMsgById(mId){
  return chatState?(chatState.messages||[]).find(m=>m.id===mId&&m.type==='sticker'):null;
}
function openStickerSaveSheet(mId){
  const m=stickerMsgById(mId);if(!m)return;
  const obj=m.image?null:stickerById(m.sticker);
  const preview=m.image?stickerArt({custom:true,image:m.image,label:m.body},128)
    :obj?stickerArt(obj,110):esc(m.body||'');
  openSheet(`<h3>${L('ملصق مرسل','Sent sticker')}</h3>
  <div style="text-align:center;margin:6px 0 14px">${preview}</div>
  ${m.image?`<button class="sheet-item" onclick="saveStickerToMine(${mId},this)">${icon('plus',20)} ${L('حفظ في ملصقاتي','Save to my stickers')}</button>`
    :`<div class="muted" style="text-align:center;line-height:1.8;margin-bottom:8px">${L('هذا ملصق جاهز موجود أصلًا في لوحة الملصقات','This is a built-in sticker, already in the sticker panel')}</div>
  <button class="sheet-item" onclick="closeSheet();addStickerFav('${esc(m.sticker||'')}')">${icon('star',20)} ${L('إضافة إلى المفضلة','Add to favorites')}</button>`}
  <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`);
}
function addStickerFav(id){
  if(!id)return;
  const fav=stickerStore.get('fav');
  if(fav.includes(id)){toast(L('الملصق في مفضلتك أصلًا ⭐','This sticker is already in your favorites ⭐'));return;}
  stickerStore.set('fav',[id,...fav]);toast(L('أُضيف للمفضلة ⭐','Added to favorites ⭐'));
}
async function saveStickerToMine(mId,btn){
  const m=stickerMsgById(mId);if(!m||!m.image)return;
  if(btn)btn.disabled=true;
  try{
    await loadCustomStickers();
    if(customStickers.some(x=>x.image===m.image)){
      closeSheet();toast(L('هذا الملصق محفوظ عندك أصلًا ✓','This sticker is already in your stickers ✓'));return;
    }
    if(customStickers.length>=60){toast(L('وصلت حد ملصقاتك (60 ملصقًا) — احذف ملصقًا قديمًا أولًا','You reached your sticker limit (60) — delete an old one first'));return;}
    let image=m.image;
    if(!image.startsWith('data:image/')||image.length>350000){
      const blob=await (await fetch(image)).blob();
      image=await stickerFileToDataUrl(blob);
    }
    if(customStickers.some(x=>x.image===image)){
      closeSheet();toast(L('هذا الملصق محفوظ عندك أصلًا ✓','This sticker is already in your stickers ✓'));return;
    }
    const d=await post('/api/stickers/custom',{image,label:(m.body||L('ملصقي','My sticker')).slice(0,40)});
    customStickers=d.stickers||[d.sticker,...customStickers];customStickersLoaded=true;customStickersOwnerId=me.id;
    closeSheet();toast(L('انحفظ في ملصقاتك ✓','Saved to your stickers ✓'));
  }catch(e){toast(e.message||L('تعذر حفظ الملصق','Could not save the sticker'));}
  finally{if(btn)btn.disabled=false;}
}
/* Long-press (or right-click) a message: copy, delete for everyone,
   and — for the room host / co-hosts on someone else's message —
   delete for everyone + kick the author from the room. The server
   enforces the same powers; hiding a button is never the guard. */
function roomManagerHere(){
  const st=chatState;
  return !!(st&&st.target==='room'&&st.room&&(st.room.isHost||st.room.isCoHost||st.room.canManageRoom));
}
function openPendingMessageMenu(clientId){
  const st=chatState;if(!st||!clientId)return;
  const m=st.messages.find(x=>x.clientId===clientId);if(!m)return;
  openSheet(`<div class="msg-menu-card">
  ${m.failed?`<button class="sheet-item" onclick="closeSheet();retryPending('${clientId}')">${L('إعادة المحاولة','Retry')}</button>`:''}
  <button class="sheet-item" onclick="closeSheet();discardPending('${clientId}')">${L('حذف الرسالة','Delete message')}</button>
  </div>
  <button class="sheet-item msg-menu-cancel" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,'msg-menu-sheet');
}
function editChatMessage(mId){
  const st=chatState;const m=st?st.messages.find(x=>x.id===mId):null;if(!m)return;
  openSheet(`<h3>${L('تعديل الرسالة','Edit message')}</h3>
   <textarea id="editMsgText" rows="4" maxlength="1000" style="width:100%;box-sizing:border-box">${esc(m.body||'')}</textarea>
   <button class="btn primary block" style="margin-top:12px" onclick="saveEditMessage(${mId})">${L('حفظ','Save')}</button>
   <button class="btn block" style="margin-top:9px" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`);
  setTimeout(()=>{const t=$('#editMsgText');if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length);}},60);
}
async function saveEditMessage(mId){
  const text=(($('#editMsgText')||{}).value||'').trim();if(!text){toast(L('اكتب نص الرسالة','Write the message'));return;}
  try{const d=await post('/api/messages/'+mId+'/edit',{body:text});
    const st=chatState;const m=st?st.messages.find(x=>x.id===mId):null;
    if(m){m.body=d.message.body;m.edited=true;m.editedAt=d.message.editedAt;chatRenderAll(st);}
    closeSheet();toast(L('انحفظ التعديل','Edit saved'));
  }catch(e){toast(e.message);}
}
async function saveChatImage(mId){
  const m=chatState&&chatState.messages.find(x=>x.id===mId);if(!m||!m.image)return;
  closeSheet();
  try{
    const res=await fetch(m.image);const blob=await res.blob();
    const ext=(blob.type.split('/')[1]||'jpg').replace('jpeg','jpg');
    const file=new File([blob],'ruckus-'+mId+'.'+ext,{type:blob.type});
    const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    if(isIOS&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});return;}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    toast(L('تم حفظ الصورة','Image saved','Imagen guardada'));
  }catch(e){if(e&&e.name!=='AbortError')toast(L('تعذر حفظ الصورة','Could not save image','No se pudo guardar'));}
}
function openMessageMenu(mId){
  const st=chatState;if(!st)return;
  const m=st.messages.find(x=>x.id===mId);if(!m)return;
  const roomId=st.target==='room'?st.id:null,cid=st.cid||null;
  messageActions(mId,m.authorId===me.id,roomId,cid);
}
function messageActions(mId,mine,roomId,cid){
  const st=chatState;
  const m=st?st.messages.find(x=>x.id===mId):null;
  const room=roomId&&st&&st.target==='room'&&st.id===roomId?st.room:null;
  const manager=!!room&&(room.isHost||room.isCoHost||room.canManageRoom);
  const authorId=m?m.authorId:null;
  const authorIsHost=!!room&&authorId===room.hostId;
  const authorIsCoHost=!!room&&(room.coHosts||[]).includes(authorId);
  const canDelete=mine||(manager&&!authorIsHost);
  const canKick=manager&&!mine&&!authorIsHost&&!(!room.isHost&&authorIsCoHost);
  const authorName=m&&m.author?memberDisplayName(m.author):L('العضو','the member');
  openSheet(`${m&&m.type!=='system'&&m.type!=='donation'?reactionBarHtml(m):''}
  <div class="msg-menu-card">
  ${m&&m.type==='text'&&m.body?`<button class="sheet-item" onclick="copyChatMessage(${mId})">${L('نسخ','Copy')}</button>`:''}
  ${m&&m.type==='text'&&m.body?`<button class="sheet-item" onclick="translateMessage(${mId})">${L('ترجمة الرسالة','Translate message','Traducir mensaje')}</button>`:''}
  ${mine&&m&&m.type==='text'?`<button class="sheet-item" onclick="editChatMessage(${mId})">${L('تعديل الرسالة','Edit message')}</button>`:''}
  ${m?`<button class="sheet-item" onclick="closeSheet();${roomId?`toggleFavMessage(${roomId},${mId})`:st&&st.target==='group'?`toggleGroupFavMessage(${st.id},${mId})`:`toggleDmFavMessage(${st?st.id:'null'},${mId})`}">${m.favorite?L('إزالة من المفضلة','Remove from favorites'):L('تفضيل الرسالة','Favorite message')}</button>`:''}
  ${m&&m.type==='poll'&&roomId?`<button class="sheet-item" onclick="closeSheet();togglePinPoll(${mId})">${room&&+room.pinnedMessageId===mId?L('إلغاء تثبيت التصويت','Unpin poll','Desfijar encuesta'):L('تثبيت التصويت','Pin poll','Fijar encuesta')}</button>`:''}
  ${m&&m.type==='image'&&m.image&&!m.viewOnce?`<button class="sheet-item" onclick="saveChatImage(${mId})">${L('حفظ الصورة','Save image','Guardar imagen')}</button>`:''}
  ${m&&m.type==='sticker'?`<button class="sheet-item" onclick="openStickerSaveSheet(${mId})">${L('حفظ في ملصقاتي','Save to my stickers')}</button>`:''}
  ${canDelete?`<button class="sheet-item" onclick="deleteChatMessage(${mId},${roomId||'null'},${cid||'null'})">${L('حذف لدى الجميع','Delete for everyone')}</button>`:''}
  ${canKick?`<button class="sheet-item" onclick="kickFromRoom(${roomId},${cid||'null'},${authorId},${jsArg(authorName)})">${'Remove from chat'}</button>`:''}
  ${!mine?`<button class="sheet-item" onclick="closeSheet();reportTarget('message',${mId},${cid||'null'})">${L('إبلاغ عن الرسالة','Report message')}</button>`:''}
  ${!mine&&authorId?`<button class="sheet-item" onclick="closeSheet();blockUser(${authorId},true)">${L('حظر المرسل','Block sender','Bloquear remitente','Bloquear remetente','Заблокировать отправителя')}</button>`:''}
  </div>
  <button class="sheet-item msg-menu-cancel" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,'msg-menu-sheet');
}
/* Message reactions (idea 10): long-press shows a quick emoji bar over
   the white message menu; reactions sit as capsules under the bubble
   with a counter, mine highlighted, and tapping a capsule lists who
   reacted. Emoji are plain text rendered by each phone's own system. */
const RX_QUICK=['❤️','😂','🔥','😮','😢','👍'];
const RX_MORE=['😀','😁','🤣','😊','😍','😘','😎','🤩','🥳','😏','😌','😴','🤔','🤨','😐','🙄','😬','🥺','😭','😱','🥵','🥶','🤯','😇','🤠','🥸','😈','👻','💀','🤡','🫡','🤝','👏','🙌','💪','🙏','👌','✌️','🤞','🫶','💯','💥','✨','⭐','🌟','🎉','🎊','🏆','🥇','⚽','🎮','🎵','🍿','☕','🌹','💔','💙','💚','💛','🧡','💜','🖤','🤍'];
function myReactionEmoji(m){
  const g=(m&&m.reactions||[]).find(r=>r.mine);return g?g.emoji:'';
}
function reactionBarHtml(m){
  const mine=myReactionEmoji(m);
  return `<div class="rx-bar" role="group" aria-label="${L('ردود فعل سريعة','Quick reactions','Reacciones rápidas')}">`
    +RX_QUICK.map(e=>`<button type="button" class="${mine===e?'mine':''}" aria-label="${e}" onclick="reactToMessage(${m.id},'${e}')">${e}</button>`).join('')
    +`<button type="button" class="rx-plus" aria-label="${L('المزيد من الإيموجيات','More emojis','Más emojis')}" onclick="openReactionPicker(${m.id})">+</button></div>`;
}
function msgReactionsHtml(m){
  const list=(m&&m.reactions)||[];
  if(!list.length)return '';
  return `<div class="msg-reactions">`+list.map(r=>
    `<button type="button" class="rx-cap${r.mine?' mine':''}" title="${L('مين تفاعل','Who reacted','Quién reaccionó')}" onclick="event.stopPropagation();openReactionsWho(${m.id})"><span>${esc(r.emoji)}</span>${r.count>1?`<b>${r.count}</b>`:''}</button>`).join('')+'</div>';
}
function patchMsgReactions(m){
  const row=document.getElementById('msg-'+m.id);if(!row)return;
  const old=row.querySelector('.msg-reactions'),html=msgReactionsHtml(m);
  if(old&&html)old.outerHTML=html;
  else if(old)old.remove();
  else if(html){const b=row.querySelector('.bubble');if(b)b.insertAdjacentHTML('afterend',html);}
}
async function reactToMessage(mId,emoji){
  const st=chatState;
  const m=st?st.messages.find(x=>x.id===mId):null;
  closeSheet();
  try{
    const d=await post('/api/messages/'+mId+'/react',{emoji});
    if(m){m.reactions=d.reactions||[];m.reactionsUpdatedAt=d.reactionsUpdatedAt;patchMsgReactions(m);
      if(navigator.vibrate)navigator.vibrate(10);}
  }catch(e){toast(e.message||L('تعذر التفاعل','Could not react'));}
}
function openReactionPicker(mId){
  openSheet(`<h3>${L('اختر رد فعل','Pick a reaction','Elige una reacción')}</h3>
  <div class="rx-grid">${RX_MORE.map(e=>`<button type="button" aria-label="${e}" onclick="reactToMessage(${mId},'${e}')">${e}</button>`).join('')}</div>
  <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar')}</button>`);
}
let rxWhoFilter='all';
function openReactionsWho(mId,filter){
  const st=chatState;
  const m=st?st.messages.find(x=>x.id===mId):null;
  const list=(m&&m.reactions)||[];
  if(!list.length){closeSheet();return;}
  rxWhoFilter=filter&&list.some(r=>r.emoji===filter)?filter:'all';
  const total=list.reduce((s,r)=>s+r.count,0);
  const rows=list.filter(r=>rxWhoFilter==='all'||r.emoji===rxWhoFilter)
    .flatMap(r=>r.users.map(u=>({...u,emoji:r.emoji})));
  openSheet(`<h3>${L('مين تفاعل','Who reacted','Quién reaccionó')}</h3>
  <div class="rx-tabs">
    <button type="button" class="rx-tab${rxWhoFilter==='all'?' on':''}" onclick="openReactionsWho(${mId},'all')">${L('الكل','All','Todos')} ${total}</button>
    ${list.map(r=>`<button type="button" class="rx-tab${rxWhoFilter===r.emoji?' on':''}" onclick="openReactionsWho(${mId},${jsArg(r.emoji)})">${esc(r.emoji)} ${r.count}</button>`).join('')}
  </div>
  ${rows.map(u=>u.id===me.id
    ?`<button class="sheet-item" style="display:flex;align-items:center;gap:10px;text-align:start" onclick="reactToMessage(${mId},${jsArg(u.emoji)})">${avatar(u,38,'',{noDot:true})}<span class="grow" style="flex:1;min-width:0"><b dir="auto">${nameTextHtml(u,u.name)}</b><br><span class="muted">${L('اضغط للإلغاء','Tap to remove','Toca para quitar')}</span></span><span class="rx-user-emoji">${esc(u.emoji)}</span></button>`
    :`<div class="mrow" style="display:flex;align-items:center;gap:10px">${avatar(u,38,'',{noDot:true})}<span class="grow" style="flex:1;min-width:0"><b dir="auto">${nameTextHtml(u,u.name)}</b>${u.username?`<br><span class="muted" dir="ltr">@${esc(u.username)}</span>`:''}</span><span class="rx-user-emoji">${esc(u.emoji)}</span></div>`).join('')}
  <button class="sheet-item" onclick="closeSheet()">${L('إغلاق','Close','Cerrar')}</button>`);
}
async function copyChatMessage(mId){
  const st=chatState;
  const m=st?st.messages.find(x=>x.id===mId):null;
  const text=m?String(m.body||''):'';
  closeSheet();
  if(!text){toast(L('ما فيه نص ينسخ','Nothing to copy'));return;}
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(text);
    else{
      const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
      document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();
    }
    toast(L('اننسخت الرسالة ✓','Message copied ✓'));
  }catch(e){toast(text);}
}
function removeChatMessageLocal(mId){
  const st=chatState;if(!st)return;
  st.messages=st.messages.filter(m=>m.id!==mId);
  st.ids.delete(mId);
  const sc=chatScrollEl(),y=sc?sc.scrollTop:0,wasBottom=st.atBottom;
  chatRenderAll(st);
  if(sc&&!wasBottom)sc.scrollTop=y;
}
async function deleteChatMessage(mId,roomId,cid){
  if(!confirm(L('حذف هذه الرسالة لدى الجميع؟','Delete this message for everyone?')))return;
  try{
    await post(`/api/messages/${mId}/delete`,{});
    closeSheet();
    if(chatState){
      removeChatMessageLocal(mId);
      toast(L('انحذفت الرسالة لدى الجميع','Message deleted for everyone'));
    }else if(roomId)openRoom(roomId,cid);
    else toast(L('انحذفت الرسالة لدى الجميع','Message deleted for everyone'));
  }catch(e){toast(e.message);}
}
/* Kick a member out of the room (host / co-hosts only; the server
   refuses everyone else, the host, and co-host-on-co-host). */
function kickFromRoom(roomId,cid,userId,name){
  const cardOpen=$('#profileCardWrap').classList.contains('open');
  if(cardOpen)$('#profileCardWrap').classList.remove('open');
  pendingKick={roomId,cid,userId,cardOpen};
  openSheet(`<div style="background:#fff;color:#111;border-radius:8px;padding:22px 18px;text-align:center">
   <p style="font-size:17px;line-height:1.7">Are you sure you want to remove <b dir="auto">${esc(name||'this member')}</b> from this chat?</p>
   <label style="display:flex;align-items:center;gap:10px;justify-content:center;margin:18px 0;font-weight:700"><input type="checkbox" id="kickPrevent" style="width:22px;height:22px;accent-color:#22c55e"> Prevent this member from rejoining.</label>
   <div style="display:flex;gap:12px;direction:ltr"><button class="btn grow" style="background:#e5e7eb;color:#555" onclick="cancelKickFromRoom()">No</button>
   <button class="btn grow" style="background:#e5484d;color:#fff" onclick="doKickFromRoom(document.getElementById('kickPrevent').checked?'permanent':'temporary')">Yes</button></div></div>`,'mod-ban-sheet');
}
let pendingKick=null;
function cancelKickFromRoom(){
  const pk=pendingKick;pendingKick=null;closeSheet();
  if(pk&&pk.cardOpen&&chatCardData)renderChatProfileCard();
}
async function doKickFromRoom(mode){
  const pk=pendingKick;if(!pk)return;pendingKick=null;
  const {roomId,cid,userId}=pk;
  try{
    await post('/api/rooms/'+roomId+'/kick',{userId,mode});
    closeSheet();closeChatProfile();
    toast(mode==='permanent'?L('انطرد طردًا مؤبدًا','Permanently kicked'):L('انطرد مؤقتًا','Temporarily kicked'));
    /* Stay in the chat when the kick came from inside it; only refresh
       the room-info page when that is the screen actually showing
       (roomInfoData lingers from an earlier visit and used to yank
       the host out of the chat into settings after every kick). */
    const inThisChat=typeof chatState!=='undefined'&&chatState&&chatState.target==='room'&&chatState.id===roomId&&document.querySelector('.chat-screen');
    if(!inThisChat&&roomInfoData&&roomInfoData.room&&roomInfoData.room.id===roomId)openRoomInfo(roomId,cid);
  }catch(e){toast(e.message);}
}
function openRoomKickList(roomId,cid){
  const d=roomInfoData;if(!d)return;const r=d.room;
  const co=new Set(r.coHosts||[]);
  const rows=d.members.filter(m=>m.id!==me.id&&m.id!==r.hostId&&!(!r.isHost&&co.has(m.id))).map(m=>`<div class="mrow">${hostAvatar(m,38,m.id===r.hostId)}
    <span class="grow"><b>${nameTextHtml(m)}</b><br><span class="muted">${co.has(m.id)?L('مساعد هوست','Co-host'):esc(m.username||'')}</span></span>
    <button class="btn red" onclick="kickFromRoom(${roomId},${cid},${m.id},${jsArg(memberDisplayName(m))})">${L('طرد','Kick')}</button>
  </div>`).join('');
  openSheet(`<h3>${icon('ban',18)} ${L('طرد عضو من الغرفة','Kick a member from the room')}</h3>
    <p class="muted" style="line-height:1.8">${L('للهوست ومساعديه فقط. عند الطرد تختار: مؤقت يقدر يرجع ينضم بنفسه، أو مؤبد ما يرجع إلا بدعوة من الهوست أو مساعده. مو حظر من المجتمع.','Host and co-hosts only. When kicking you choose: temporary (they can rejoin on their own) or permanent (only a host/co-host invite brings them back). Not a community ban.')}</p>
    ${rows||'<p class="muted" style="text-align:center;padding:14px">'+L('لا أعضاء يقدرون ينطردون','No members who can be kicked')+'</p>'}
    <button class="btn block" style="margin-top:12px" onclick="closeSheet()">${L('إغلاق','Close')}</button>`);
}

/* ===== Voice effects (Instagram-style) =====
   Real Web Audio processing: the recorded blob is decoded, rendered
   through an OfflineAudioContext graph per effect, encoded as WAV and
   that processed audio is what gets previewed and sent. */
const VOICE_FX=[
 ['original','Original','M12 3v18M8 8v8M16 8v8M4 10v4M20 10v4'],
 ['disco','Disco phone','M7 4h10v16H7zM10 8h4M11 17h2'],
 ['chipmunk','Chipmunk','M5 5l4 3M19 5l-4 3M12 20c-4 0-7-3-7-7 0-3 3-6 7-6s7 3 7 6c0 4-3 7-7 7zM9.5 12h.01M14.5 12h.01'],
 ['demon','Demon','M6 4c1 3 3 4 6 4s5-1 6-4c1 5-1 8-3 10 1 3-1 6-3 6s-4-3-3-6c-2-2-4-5-3-10zM9.5 12h.01M14.5 12h.01'],
 ['pirate','Pirate','M12 4a7 7 0 0 1 7 7c0 3-2 4-3 6v3H8v-3c-1-2-3-3-3-6a7 7 0 0 1 7-7zM9.5 12h.01M14.5 12h.01M10 17v3M14 17v3'],
 ['alien','Alien','M12 3c4 0 7 4 7 9 0 5-4 9-7 9s-7-4-7-9c0-5 3-9 7-9zM8.5 12l2 1M15.5 12l-2 1'],
 ['robot','Robot','M12 4V2M6 8h12v10H6zM9.5 12h.01M14.5 12h.01M9 16h6M4 12H2M22 12h-2'],
 ['autotune','Autotune','M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3'],
 ['whisper','Whisper','M20 4c-6 0-12 5-13 13l-2 3 3-2C16 17 20 11 20 4zM6 15c3-5 7-8 11-9'],
 ['stadium','Stadium','M4 10v4l12 5V5L4 10zM8 14v5a2 2 0 0 0 4 0v-4M19 9a4 4 0 0 1 0 6'],
 ['underwater','Underwater','M3 8c3-3 6-3 9 0s6 3 9 0M3 13c3-3 6-3 9 0s6 3 9 0M3 18c3-3 6-3 9 0s6 3 9 0'],
 ['wobble','Wobble','M3 12c3-6 6 6 9 0s6 6 9 0'],
 ['fishbowl','Fishbowl','M4 6h16l-2 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L4 6zM4 10h16'],
 ['grandpa','Grandpa','M7 20v-6a5 5 0 0 1 10 0v6M5 20h4M15 20h4M9 9a3 3 0 1 0 6 0 3 3 0 0 0-6 0'],
 ['grandma','Grandma','M6 21l3-7M18 21l-3-7M12 14V8M8 8a4 4 0 1 1 8 0 4 4 0 0 1-8 0'],
];
function voiceFxWavDataUrl(buffer){
  const ch=buffer.getChannelData(0),rate=buffer.sampleRate,n=ch.length;
  let peak=0;for(let i=0;i<n;i++){const a=Math.abs(ch[i]);if(a>peak)peak=a;}
  const norm=peak>0.98?0.98/peak:1;
  const bits=(n*2+44<=500*1024)?16:8,bytes=bits/8;
  const out=new ArrayBuffer(44+n*bytes),v=new DataView(out);
  const wstr=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i));};
  wstr(0,'RIFF');v.setUint32(4,36+n*bytes,true);wstr(8,'WAVEfmt ');
  v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,rate,true);v.setUint32(28,rate*bytes,true);
  v.setUint16(32,bytes,true);v.setUint16(34,bits,true);
  wstr(36,'data');v.setUint32(40,n*bytes,true);
  for(let i=0;i<n;i++){
    const x=Math.max(-1,Math.min(1,ch[i]*norm));
    if(bits===16)v.setInt16(44+i*2,x*32767,true);
    else v.setUint8(44+i,Math.round((x+1)*127.5));
  }
  const u8=new Uint8Array(out);let bin='';
  for(let i=0;i<u8.length;i+=32768)bin+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));
  return 'data:audio/wav;base64,'+btoa(bin);
}
async function applyVoiceEffect(blob,effect){
  const AC=window.AudioContext||window.webkitAudioContext;
  const probe=new AC();
  const decoded=await probe.decodeAudioData(await blob.arrayBuffer());
  try{probe.close();}catch(e){}
  const rates={chipmunk:1.6,demon:0.68,pirate:0.85,alien:1.15,grandpa:0.78,grandma:1.25,underwater:0.92,disco:1.05,fishbowl:1.08};
  const rate=rates[effect]||1;
  const outDur=Math.min(60,decoded.duration/rate+(effect==='stadium'?1.2:effect==='disco'||effect==='fishbowl'?0.5:0.15));
  const sampleRate=Math.max(8000,Math.min(16000,Math.floor(245000/Math.max(1,outDur))));
  const ctx=new OfflineAudioContext(1,Math.ceil(outDur*sampleRate),sampleRate);
  const src=ctx.createBufferSource();src.buffer=decoded;src.playbackRate.value=rate;
  const master=ctx.createGain();master.gain.value=0.95;master.connect(ctx.destination);
  const filt=(type,freq,q)=>{const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;if(q)f.Q.value=q;return f;};
  const dist=amt=>{const w=ctx.createWaveShaper();const c=new Float32Array(256);
    for(let i=0;i<256;i++){const x=i/128-1;c[i]=Math.tanh(amt*x)/Math.tanh(amt);}w.curve=c;return w;};
  const echo=(delay,fb,wet)=>{const d=ctx.createDelay(2);d.delayTime.value=delay;
    const g=ctx.createGain();g.gain.value=fb;const w=ctx.createGain();w.gain.value=wet;
    d.connect(g);g.connect(d);d.connect(w);w.connect(master);return d;};
  const ringMod=(freq,type)=>{const g=ctx.createGain();g.gain.value=0;
    const o=ctx.createOscillator();o.type=type||'sine';o.frequency.value=freq;
    const og=ctx.createGain();og.gain.value=1;o.connect(og);og.connect(g.gain);o.start();return g;};
  const lfo=(freq,depth,target,base)=>{const o=ctx.createOscillator();o.frequency.value=freq;
    const g=ctx.createGain();g.gain.value=depth;o.connect(g);g.connect(target);o.start();};
  const reverb=(secs,wet)=>{const len=Math.floor(sampleRate*secs);
    const ir=ctx.createBuffer(1,len,sampleRate),d=ir.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.4);
    const c=ctx.createConvolver();c.buffer=ir;
    const w=ctx.createGain();w.gain.value=wet;c.connect(w);w.connect(master);return c;};
  let head=src;
  const chain=nodes=>{nodes.forEach(nd=>{head.connect(nd);head=nd;});};
  switch(effect){
    case 'chipmunk': chain([filt('highpass',300)]); break;
    case 'demon': {
      chain([dist(3),filt('lowpass',1800)]);
      const sub=ctx.createBufferSource();sub.buffer=decoded;sub.playbackRate.value=rate/2;
      const sg=ctx.createGain();sg.gain.value=0.35;
      const sd=dist(2);sub.connect(sd);sd.connect(sg);sg.connect(master);sub.start();
      break; }
    case 'pirate': chain([dist(1.6),filt('lowpass',3200)]); head.connect(echo(0.14,0.25,0.3)); break;
    case 'alien': chain([ringMod(28),filt('bandpass',1200,0.8)]); break;
    case 'robot': chain([ringMod(52,'square'),filt('bandpass',900,1.2),dist(1.4)]); break;
    case 'autotune': {
      chain([filt('highpass',180),dist(1.15)]);
      [0.012,0.024].forEach((dl,i)=>{
        const d=ctx.createDelay(0.1);d.delayTime.value=dl;
        lfo(0.6+i*0.37,0.004,d.delayTime);
        const g=ctx.createGain();g.gain.value=0.35;
        head.connect(d);d.connect(g);g.connect(master);});
      break; }
    case 'whisper': {
      chain([filt('highpass',1400),filt('peaking',3500,1)]);
      const nb=ctx.createBuffer(1,ctx.length,sampleRate),nd=nb.getChannelData(0);
      for(let i=0;i<nd.length;i++)nd[i]=(Math.random()*2-1)*0.05;
      const ns=ctx.createBufferSource();ns.buffer=nb;
      const nf=filt('bandpass',4000,0.7);ns.connect(nf);nf.connect(master);ns.start();
      master.gain.value=1.25;
      break; }
    case 'disco': {
      const bp=filt('bandpass',900,0.9);chain([bp]);
      lfo(0.5,350,bp.frequency);
      head.connect(echo(0.22,0.35,0.35));
      break; }
    case 'stadium': chain([filt('lowpass',4500)]); head.connect(reverb(2.6,0.65)); head.connect(echo(0.31,0.3,0.22)); break;
    case 'underwater': {
      const lp=filt('lowpass',520,2);chain([lp]);
      lfo(0.7,180,lp.frequency);
      head.connect(reverb(0.9,0.3));
      break; }
    case 'wobble': {
      lfo(6,0.13,src.playbackRate);
      const g=ctx.createGain();g.gain.value=0.8;chain([g]);
      lfo(6,0.2,g.gain);
      break; }
    case 'fishbowl': chain([filt('bandpass',650,6),filt('peaking',900,2)]); head.connect(echo(0.09,0.4,0.35)); master.gain.value=1.2; break;
    case 'grandpa': {
      chain([filt('lowpass',2400)]);
      const g=ctx.createGain();g.gain.value=0.9;chain([g]);lfo(4.5,0.1,g.gain);
      break; }
    case 'grandma': {
      chain([filt('highpass',350),filt('peaking',2800,1)]);
      const g=ctx.createGain();g.gain.value=0.9;chain([g]);lfo(5.5,0.12,g.gain);
      break; }
  }
  head.connect(master);
  src.start();
  const rendered=await ctx.startRendering();
  return {audio:voiceFxWavDataUrl(rendered),duration:Math.max(1,Math.min(60,Math.round(rendered.duration)))};
}
async function recordVoice(target,id){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==='undefined'){
    toast(L('التسجيل الصوتي غير مدعوم في هذا المتصفح','Voice recording is not supported in this browser','La grabación de voz no es compatible con este navegador','A gravação de voz não é compatível com este navegador','Запись голоса не поддерживается в этом браузере'));return;}
  let stream,recorder,chunks=[],started=0,timer=null,cancelled=false,holding=false,startY=0;
  openSheet(`<div class="hold-panel"><div class="voice-record-bar">
    <button type="button" class="hold-mic" id="holdMic" aria-label="Hold to talk"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>
    <div class="voice-record-txt"><div class="voice-record-title" id="recStatus">${L('اضغط مطوّلًا للتحدث','Hold to talk')}</div>
    <div class="voice-record-hint" id="recHint">${L('اسحب لأسفل للحذف','Slide down to delete')}</div></div>
    <span class="voice-record-time" id="recTime">0:00</span>
    <button type="button" class="voice-record-cancel" id="recCancel">${L('إلغاء','Cancel')}</button></div></div>`);
  const cleanup=()=>{clearInterval(timer);if(stream)stream.getTracks().forEach(t=>t.stop());};
  const stopRec=()=>{try{if(recorder&&recorder.state!=='inactive')recorder.stop();}catch(e){}};
  /* Account switch/logout stops the mic at once (app.js teardown). */
  window.__rkCancelVoiceRec=()=>{cancelled=true;holding=false;stopRec();cleanup();};
  $('#recCancel').onclick=()=>{cancelled=true;stopRec();cleanup();closeSheet();};
  const startRec=async()=>{
    if(holding)return;holding=true;
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!holding){cleanup();return;}
      const mime=['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/x-m4a','audio/aac','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus','audio/mpeg'].find(x=>{try{return MediaRecorder.isTypeSupported(x);}catch(e){return false;}});
      recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onstop=async()=>{
        cleanup();if(cancelled)return;
        const duration=Math.max(1,Math.round((Date.now()-started)/1000));
        const baseType=String(recorder.mimeType||mime||'').toLowerCase().split(';')[0].trim();
        const blobType={'audio/x-m4a':'audio/mp4','audio/m4a':'audio/mp4','audio/mp3':'audio/mpeg'}[baseType]||baseType||'audio/mp4';
        const blob=new Blob(chunks,{type:blobType});
        if(blob.size>512*1024){toast(L('الرسالة الصوتية كبيرة','Voice message is too large','El mensaje de voz es demasiado grande','A mensagem de voz é muito grande','Голосовое сообщение слишком большое'));closeSheet();return;}
        const audio=await new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result);r.readAsDataURL(blob);});
        const playSvg='<svg width="15" height="15" viewBox="0 0 24 24" fill="#fff"><path d="M8 5.5v13l11-6.5z"/></svg>';
        const pauseSvg='<svg width="15" height="15" viewBox="0 0 24 24" fill="#fff"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
        openSheet(`<div class="voice-preview-bar">
          <button type="button" class="voice-preview-del" id="voicePreviewDelete" aria-label="Delete"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m3 0-1 13a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1L6 7"/></svg></button>
          <button type="button" class="voice-preview-play" id="voicePreviewPlay" aria-label="Play">${playSvg}</button>
          <div class="voice-wave" id="voicePreviewWave">${[8,14,20,12,22,16,9,18,24,13,19,10,15,21,11,17].map((h,i)=>`<i class="${i<7?'on':''}" style="--h:${h}px"></i>`).join('')}</div>
          <span class="voice-preview-dur">${Math.floor(duration/60)}:${String(duration%60).padStart(2,'0')}</span>
          <button type="button" class="voice-preview-send" id="voicePreviewSend" aria-label="Send"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="transform:scaleX(-1)"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg></button>
          <audio id="voicePreviewAudio" preload="auto" src="${audio}"></audio></div>
          <div class="voice-fx-panel"><div class="voice-fx-title">Voice effects</div>
          <div class="voice-fx-chips">${VOICE_FX.map(([id,label,path])=>`<button type="button" class="voice-fx-chip${id==='original'?' on':''}" data-fx="${id}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>${label}</button>`).join('')}</div></div>`);
        const pa=$('#voicePreviewAudio');
        $('#voicePreviewPlay').onclick=e=>{if(pa.paused){pa.play();e.currentTarget.innerHTML=pauseSvg;}else{pa.pause();e.currentTarget.innerHTML=playSvg;}};
        pa.ontimeupdate=()=>{const bars=document.querySelectorAll('#voicePreviewWave i');const on=pa.duration?Math.round(pa.currentTime/pa.duration*bars.length):0;bars.forEach((b,i)=>b.classList.toggle('on',i<on));};
        pa.onended=()=>{$('#voicePreviewPlay').innerHTML=playSvg;document.querySelectorAll('#voicePreviewWave i').forEach((b,i)=>b.classList.toggle('on',i<7));};
        let curAudio=audio,curDuration=duration;
        const fxCache={original:{audio,duration}};
        document.querySelectorAll('.voice-fx-chip').forEach(chip=>{
          chip.onclick=async()=>{
            const fx=chip.dataset.fx;
            if(chip.classList.contains('on'))return;
            document.querySelectorAll('.voice-fx-chip').forEach(c=>c.classList.remove('on'));
            chip.classList.add('on','busy');
            try{
              if(!fxCache[fx])fxCache[fx]=await applyVoiceEffect(blob,fx);
              curAudio=fxCache[fx].audio;curDuration=fxCache[fx].duration;
              pa.src=curAudio;
              const durEl=document.querySelector('.voice-preview-dur');
              if(durEl)durEl.textContent=Math.floor(curDuration/60)+':'+String(curDuration%60).padStart(2,'0');
              pa.currentTime=0;pa.play().catch(()=>{});
              $('#voicePreviewPlay').innerHTML=pauseSvg;
            }catch(e){toast(L('ما ضبط التأثير','Effect failed'));}
            chip.classList.remove('busy');
          };
        });
        $('#voicePreviewDelete').onclick=()=>{pa.pause();closeSheet();toast(L('انحذفت','Deleted'));};
        $('#voicePreviewSend').onclick=async()=>{
          pa.pause();const q=quoteMsg;clearQuote();closeSheet();
          if(chatState&&chatState.target===target&&chatState.id===id){
            try{await sendChatPayload({type:'audio',audio:curAudio,duration:curDuration,quoteId:q?q.id:null},{type:'audio',body:'رسالة صوتية',audio:curAudio,duration:curDuration,pending:true});}catch(e){}
          }else{
            try{await post(chatEndpoint(target,id),{type:'audio',audio:curAudio,duration:curDuration,quoteId:q?q.id:null,communityId:target==='dm'?(dmContext?dmContext.cid:undefined):undefined});
              toast(L('انرسلت','Sent'));
              if(target==='room')openRoom(id,isCommunityLocked()?lockedCommunityId:(curComm?curComm.id:null));else if(target==='group')openPrivateGroup(id);else openDM(id,dmContext);
            }catch(e){toast(e.message);}
          }};
      };
      started=Date.now();recorder.start();
      const hm=$('#holdMic');if(hm)hm.classList.add('rec');
      $('#recStatus').textContent=L('اترك للإرسال','Release to send');
      timer=setInterval(()=>{const sec=Math.floor((Date.now()-started)/1000);
        const el=$('#recTime');if(el)el.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
        if(sec>=60)stopRec();},200);
    }catch(e){holding=false;cleanup();toast(L('اسمح بالميكروفون وحاول مرة ثانية','Allow microphone access and try again','Permite el micrófono e inténtalo de nuevo','Permita o microfone e tente de novo','Разрешите микрофон и попробуйте снова'));}
  };
  const hm=$('#holdMic');
  hm.addEventListener('pointerdown',e=>{e.preventDefault();startY=e.clientY;hm.setPointerCapture(e.pointerId);startRec();});
  hm.addEventListener('pointermove',e=>{if(holding&&e.clientY-startY>70){cancelled=true;holding=false;stopRec();cleanup();closeSheet();toast(L('انحذفت','Deleted'));}});
  const release=()=>{if(!holding)return;holding=false;const b=$('#holdMic');if(b)b.classList.remove('rec');stopRec();};
  hm.addEventListener('pointerup',release);hm.addEventListener('pointercancel',release);
}
window.__chatChunk={openRoom:null};
