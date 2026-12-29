let gameFilter='All';
async function openCommunityGames(cid){
  clearTimers();
  const d=await api('/api/communities/'+cid);
  if(!validateCommunityAccess(d.community)){if(!isCommunityLocked())openCommunityInfo(cid);return;}
  curComm=d.community;gameComm=d.community;recordCommunityScreen({type:'games',cid});syncGlobalNav();
  renderGames();
}
/* ---------- in-game chat (match, invite lobby, bot) ---------- */
let gameChatOpen=false,gameChatDraft='',gameMoveBusy=false,gameActionBusy=false,gameLobbyPollKey='',gameLobbyFetchPromise=null;
let botChatMessages=[],botChatOpen=false;
const GAME_QUICK=['لعبة حلوة!','دورك يا بطل','قربت أفوز','حظ أوفر','ريماتش؟','شكرًا على اللعب'];
function gameChatMessagesHtml(chat){
  const msgs=(chat&&chat.messages)||[];
  if(!msgs.length)return '<p class="muted" style="text-align:center;padding:8px">ابدأ الشات مع خصمك — رسالة، عبارة سريعة، أو ملصق.</p>';
  return msgs.map(m=>{
    const mine=m.authorId===me.id;
    const st=m.type==='sticker'?stickerById(m.sticker):null;
    return `<div class="game-chat-msg ${mine?'me':''}"><small>${esc(mine?'أنت':((m.author&&memberDisplayName(m.author))||'خصمك'))}</small>
      ${m.image?stickerArt({custom:true,image:m.image,label:m.body},72):st?stickerArt(st,64):`<span class="msg-text" dir="auto">${esc(m.body)}</span>`}
      ${!mine&&gameMatch?`<button title="إبلاغ عن الرسالة" style="float:inline-end;opacity:.75" onclick="reportGameChat(${gameMatch.id},${m.id})">${icon('flag',14)}</button>`:''}
    </div>`;
  }).join('');
}
function gameChatHtml(context,chat,opponent){
  const unread=(chat&&chat.unread)||0;
  const stickers=(boot&&boot.stickers||[]).filter(s=>s.owned).slice(0,14);
  return `<section class="game-chat" data-game-chat="${esc(context)}">
    <button class="game-chat-head" onclick="toggleGameChat('${esc(context)}')">${icon('chat',20)}
      <span class="grow">شات اللعبة${opponent?' مع '+esc(memberDisplayName(opponent)):''}</span>
      ${unread&&!gameChatOpen?`<span class="game-chat-badge" data-game-chat-badge>${unread}</span>`:''}
      ${icon(gameChatOpen?'x':'plus',18)}</button>
    ${gameChatOpen?`<div class="game-chat-body">
      <div class="game-chat-list" data-game-chat-list>${gameChatMessagesHtml(chat)}</div>
      <div class="game-chat-quick">${GAME_QUICK.map(q=>`<button onclick="sendGameChat('${esc(context)}',{quick:'${q}'})">${q}</button>`).join('')}</div>
      ${stickers.length?`<div class="game-chat-stickers">${stickers.map(st=>`<button title="${esc(st.label)}" onclick="sendGameChat('${esc(context)}',{sticker:'${st.id}'})">${stickerArt(st,42)}</button>`).join('')}</div>`:''}
      <div class="game-chat-form">
        <input data-game-chat-input maxlength="300" placeholder="${L('اكتب لخصمك…','Write to your opponent…','Escribe a tu rival…','Escreva para seu oponente…','Напишите сопернику…')}" value="${esc(gameChatDraft)}"
          oninput="gameChatDraft=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault();sendGameChat('${esc(context)}',{})}">
        <button class="btn green" onclick="sendGameChat('${esc(context)}',{})">${icon('send',18)} إرسال</button>
      </div>
      ${opponent&&opponent.id!==me.id?`<div class="row" style="justify-content:center;gap:8px;margin-top:8px">
        <button class="btn" onclick="reportTarget('user',${opponent.id},${gameScopeId()||'null'})">${icon('flag',16)} إبلاغ عن اللاعب</button>
        <button class="btn red" onclick="blockGameOpponent(${opponent.id})">${icon('ban',16)} حظر</button></div>`:''}
    </div>`:''}
  </section>`;
}
function scrollGameChat(){
  const list=document.querySelector('[data-game-chat-list]');
  if(list)list.scrollTop=list.scrollHeight;
}
function updateGameChatDom(chat){
  const list=document.querySelector('[data-game-chat-list]');
  if(list){
    const nearBottom=list.scrollHeight-list.scrollTop-list.clientHeight<70;
    list.innerHTML=gameChatMessagesHtml(chat);
    if(nearBottom||gameChatOpen)list.scrollTop=list.scrollHeight;
  }
  const badge=document.querySelector('[data-game-chat-badge]');
  if(badge)badge.textContent=(chat&&chat.unread)||'';
}
async function markGameChatRead(context){
  const [kind,id]=context.split(':');
  try{
    if(kind==='match')await post(`/api/games/matches/${id}/chat-read`);
    else if(kind==='invite')await post(`/api/games/invites/${id}/chat-read`);
  }catch(e){}
}
async function toggleGameChat(context){
  gameChatOpen=!gameChatOpen;
  if(context.startsWith('bot')){const el=$('#botGameChat');if(el)el.innerHTML=botChatHtml(); }
  else if(gameMatch&&context==='match:'+gameMatch.id)renderGameMatch();
  else renderGameLobby();
  if(gameChatOpen){scrollGameChat();await markGameChatRead(context);
    if(gameMatch&&gameMatch.chat)gameMatch.chat.unread=0;
    const input=document.querySelector('[data-game-chat-input]');if(input)input.focus();}
}
async function sendGameChat(context,payload){
  if(gameActionBusy)return;
  const body={...payload};
  if(!body.quick&&!body.sticker){body.text=gameChatDraft.trim();if(!body.text)return toast('اكتب رسالة أولًا');}
  gameActionBusy=true;
  try{
    const [kind,id]=context.split(':');
    if(kind==='match'){
      const d=await post(`/api/games/matches/${id}/chat`,body);
      gameMatch=d.match;gameChatDraft='';renderGameMatch();scrollGameChat();
    }else if(kind==='invite'){
      const d=await post(`/api/games/invites/${id}/chat`,body);
      gameChatDraft='';await fetchGameLobby(true);renderGameLobby();scrollGameChat();
    }
  }catch(e){toast(e.message+' — جرّب الإرسال مرة ثانية');}
  finally{gameActionBusy=false;}
}
async function reportGameChat(matchId,msgId){
  const reason=prompt('سبب الإبلاغ عن رسالة شات اللعبة:','إساءة في شات اللعبة');
  if(reason===null)return;
  try{await post('/api/report',{targetType:'game-chat',targetId:msgId,matchId,reason});toast('وصل بلاغك، شكرًا');}
  catch(e){toast(e.message);}
}
function blockGameOpponent(uid){
  openConfirmSheet({
    title:L('حظر هذا اللاعب؟','Block this player?','¿Bloquear a este jugador?'),
    text:L('بيوقف الشات والدعوات بينكم، وتقدر تفك الحظر بعدين.','Chat and invites between you will stop. You can unblock later.','Se detendrán el chat y las invitaciones entre ustedes. Puedes desbloquear después.'),
    confirmLabel:L('حظر','Block','Bloquear'),
    onConfirm:async()=>{
      try{await post(`/api/users/${uid}/block`,{blocked:true});
        if(typeof globalProfileBlocked!=='undefined')globalProfileBlocked[uid]=true;
        toast(L('تم الحظر','Blocked','Bloqueado'));}
      catch(e){toast(e.message);}
    }});
}
function botChatHtml(){
  const chat={messages:botChatMessages,unread:0};
  const stickers=(boot&&boot.stickers||[]).filter(s=>s.owned).slice(0,14);
  return `<section class="game-chat" id="botGameChatInner">
    <button class="game-chat-head" onclick="toggleBotChat()">${icon('chat',20)}<span class="grow">شات مع البوت</span>${icon(botChatOpen?'x':'plus',18)}</button>
    ${botChatOpen?`<div class="game-chat-body"><div class="game-chat-list" data-game-chat-list>${gameChatMessagesHtml(chat)}</div>
      <div class="game-chat-quick">${GAME_QUICK.map(q=>`<button onclick="sendBotChat({quick:'${q}'})">${q}</button>`).join('')}</div>
      ${stickers.length?`<div class="game-chat-stickers">${stickers.map(st=>`<button title="${esc(st.label)}" onclick="sendBotChat({sticker:'${st.id}'})">${stickerArt(st,42)}</button>`).join('')}</div>`:''}
      <div class="game-chat-form"><input data-game-chat-input maxlength="300" placeholder="${L('اكتب للبوت…','Write to the bot…','Escribe al bot…','Escreva para o bot…','Напишите боту…')}" value="${esc(gameChatDraft)}"
        oninput="gameChatDraft=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault();sendBotChat({})}">
        <button class="btn green" onclick="sendBotChat({})">${icon('send',18)} إرسال</button></div>
    </div>`:''}</section>`;
}
function toggleBotChat(){
  botChatOpen=!botChatOpen;gameChatOpen=botChatOpen;
  const el=$('#botGameChat');if(el)el.innerHTML=botChatHtml();
  if(botChatOpen)scrollGameChat();
}
function sendBotChat(payload){
  const text=payload.quick||(payload.sticker?(stickerById(payload.sticker)||{}).label:'')||gameChatDraft.trim();
  if(!text)return toast('اكتب رسالة أولًا');
  botChatMessages.push({id:botChatMessages.length+1,authorId:me.id,type:payload.sticker?'sticker':'text',body:text,sticker:payload.sticker||'',author:{name:me.name}});
  gameChatDraft='';
  const el=$('#botGameChat');if(el)el.innerHTML=botChatHtml();scrollGameChat();
  const replies=['لعبة حلوة! كمّل، دورك.','أنا مركز معك، لا تستعجل.','حركة ذكية! نشوف مين يفوز.','تمام، أنا جاهز للريماتش بعدها.'];
  setTimeout(()=>{
    botChatMessages.push({id:botChatMessages.length+1,authorId:0,type:'text',body:replies[Math.floor(Math.random()*replies.length)],author:{name:'البوت'}});
    const box=$('#botGameChat');if(box){box.innerHTML=botChatHtml();scrollGameChat();}
  },650);
}

/* ===== Real-player games lobby ===== */
let gameInviteSelection=new Set(),gameInviteSearch='',gameCheckersSelected=null,gameCrazyPending=null,gameLobbySignature='',gameChessSelected=null;
let gameLobbyTab='play',gamePrivateOpen=false,botLevel='normal';
const gameFavs=()=>{try{return new Set(JSON.parse(localStorage.getItem('ruckus-fav-games')||'[]'));}catch(e){return new Set();}};
function toggleGameFav(){const s=gameFavs();s.has(currentGame)?s.delete(currentGame):s.add(currentGame);try{localStorage.setItem('ruckus-fav-games',JSON.stringify([...s]));}catch(e){}const b=$('#glFavBtn');if(b){b.classList.toggle('fav',s.has(currentGame));b.textContent=s.has(currentGame)?'♥':'♡';}toast(s.has(currentGame)?'انضافت للمفضلة ♥':'انشالت من المفضلة');}
const GAME_META={
  xo:{name:'إكس أو',icon:'xo',bot:'playXO()',how:'حط علامتك X في خانة فاضية بالتناوب، وأول من يصفّ ثلاث علامات بخط واحد (أفقي أو عمودي أو قطري) يفوز.'},
  memory:{name:'الذاكرة',icon:'cards',bot:'playMemory()',how:'اقلب بطاقتين كل مرة وطابِق الأزواج المتشابهة. اللي يجمع أزواج أكثر يفوز، وركّز على أماكن البطاقات اللي شفتها.'},
  dice:{name:'النرد',icon:'dice',bot:'playDice()',how:'اختر رقمًا من 1 إلى 6 ثم ارمِ النرد؛ إذا طلع رقمك فزت بالجولة.'},
  connect:{name:'أربع في صف',icon:'connect',bot:'playConnect()',how:'أسقط قرصك في عمود، وأول من يصفّ أربعة أقراص بلونه بخط واحد — أفقي أو عمودي أو قطري — يفوز. انتبه لخصمك واقطع عليه قبل ما يكمل أربعة!'},
  checkers:{name:'الداما',icon:'checkers',bot:'playCheckers()',how:'حرّك قطعك قطريًا للأمام، واقفز فوق قطع خصمك لأسرها — الأسر إجباري ومتسلسل. اللي يأسر كل قطع خصمه أو يمنعه من الحركة يفوز، والقطعة اللي توصل آخر صف تصير ملكة.'},
  crazy:{name:'ثمانية مجنونة',icon:'cards',bot:'playCrazyEights()',how:'العب ورقة تطابق اللي على الطاولة باللون أو الرقم، والثمانية ورقة حرة تغيّر بها اللون. أول من يخلص أوراقه يفوز، وإذا ما عندك ورقة مناسبة اسحب.'},
  rps:{name:'حجر ورقة مقص',icon:'xo',bot:'playRps()',how:'اختر حجر أو ورقة أو مقص بنفس وقت خصمك: الحجر يكسر المقص، والمقص يقص الورقة، والورقة تغلّف الحجر. الأول يوصل 3 نقاط يفوز بالمباراة.'},
  chess:{name:'شطرنج',icon:'crown',bot:'playChess()',how:'شطرنج مبسط: حرّك قطعك بقوانينها المعتادة (الجندي خطوة أو خطوتين أول مرة ويأكل قطريًا ويترقّى وزيرًا، والحصان على شكل L، والفيل والقلعة والوزير منزلقة، والملك خطوة). أسر ملك خصمك يفوزك، بدون كش أو تبييت.'}
};
const gameScopeId=()=>isCommunityLocked()?lockedCommunityId:(gameComm?gameComm.id:null);
async function fetchGameLobby(force=false,summary=false){
  if(gameLobbyFetchPromise&&!force)return gameLobbyFetchPromise;
  const cid=gameScopeId();
  const qs=new URLSearchParams();if(cid)qs.set('communityId',cid);if(summary)qs.set('summary','1');
  gameLobbyFetchPromise=api('/api/games/lobby'+(qs.toString()?'?'+qs:''))
    .then(d=>{
      if(summary&&gameLobby){
        gameLobby={...gameLobby,...d,candidates:gameLobby.candidates,followers:gameLobby.followers,
          following:gameLobby.following,members:gameLobby.members,community:gameLobby.community,games:gameLobby.games,leaderboards:gameLobby.leaderboards};
        return gameLobby;
      }
      gameLobby=d;return d;
    }).finally(()=>{gameLobbyFetchPromise=null;});
  return gameLobbyFetchPromise;
}
function gameLobbySig(d){
  if(!d)return '';
  const inv=i=>[i.id,i.status,i.chat&&i.chat.lastId,i.chat&&i.chat.unread].join(':');
  return JSON.stringify([
    d.queue?[d.queue.id,d.queue.game,Math.floor((Date.now()-d.queue.createdAt)/30000)]:null,
    d.incomingInvites.map(inv),d.outgoingInvites.map(inv),
    d.activeMatches.map(m=>[m.id,m.version,m.chatUnread]),
    (d.candidates||[]).map(u=>[u.id,u.blocked])
  ]);
}
function gameHeader(title,backFn,iconName){
  const cid=gameScopeId();
  return `<div class="topbar"><button class="icon-btn" onclick="${backFn}">‹</button>
    <h2 style="font-size:calc(16px*var(--fs,1))" class="grow">${iconName?icon(iconName,20):''} ${esc(title)}</h2>
    ${cid?`<button class="icon-btn" onclick="openDrawer(${cid})">${icon('menu',18)}</button>`:''}</div>`;
}
function gameLobbyHeader(meta){
  const fav=gameFavs().has(currentGame);
  return `<div class="gl-head"><button class="gl-iconbtn" aria-label="رجوع" onclick="navBack()">←</button>
    <h2>${esc(gameDisplayName(currentGame,meta.name))}</h2>
    <button id="glFavBtn" class="gl-iconbtn ${fav?'fav':''}" aria-label="المفضلة" onclick="toggleGameFav()">${fav?'♥':'♡'}</button></div>`;
}
function gameInviteButtons(inv){
  return `<div class="row" style="gap:7px;margin-top:8px">
    <button class="btn green grow" onclick="acceptGameInvite(${inv.id})">${inv.requiresJoin?'انضم والعب':'قبول واللعب'}</button>
    <button class="btn grow" onclick="rejectGameInvite(${inv.id})">رفض</button></div>`;
}
async function renderGames(){
  recordScreen(isCommunityLocked()?{type:'games',cid:lockedCommunityId}:{type:'tab',tab:'games'});
  clearTimers();
  if(isCommunityLocked()&&(!gameComm||gameComm.id!==lockedCommunityId))gameComm=curComm&&curComm.id===lockedCommunityId?curComm:{id:lockedCommunityId,name:'المجتمع'};
  syncGlobalNav();
  const games=[
    {id:'xo',cat:'Board',icon:'xo',name:'إكس أو',bg:'linear-gradient(150deg,#7c3aed,#2a1e63)'},
    {id:'memory',cat:'Cards',icon:'cards',name:'الذاكرة',bg:'linear-gradient(150deg,#0ea5a4,#134e4a)'},
    {id:'dice',cat:'Dice',icon:'dice',name:'النرد',bg:'linear-gradient(150deg,#e8762d,#7c2d12)'},
    {id:'connect',cat:'Board',icon:'connect',name:'أربع في صف',bg:'linear-gradient(150deg,#2563eb,#172554)'},
    {id:'checkers',cat:'Board',icon:'checkers',name:'الداما',bg:'linear-gradient(150deg,#9a5a2e,#3b2110)'},
    {id:'crazy',cat:'Cards',icon:'cards',name:'ثمانية مجنونة',bg:'linear-gradient(150deg,#db2777,#500724)'},
    {id:'rps',cat:'Board',icon:'xo',name:'حجر ورقة مقص',bg:'linear-gradient(150deg,#db2777,#500724)'},
    {id:'chess',cat:'Board',icon:'crown',name:'شطرنج',bg:'linear-gradient(150deg,#374151,#111827)'}];
  const shown=games.filter(g=>gameFilter==='All'||g.cat===gameFilter);
  view.innerHTML=(gameComm&&isCommunityLocked()?gameHeader('ألعاب '+gameComm.name,'navBack()'):topbar())
  +`<h2 class="sec">الألعاب ${icon('gamepad',18)}${gameComm?` — ألعاب مجتمع ${esc(gameComm.name)}`:''}</h2>
  <p class="muted" style="padding:0 12px;line-height:1.8">كل لعبة تبدأ من لوبي لاعبين حقيقيين: مطابقة، دعوة متابِعينك، أو تحدّي عضو. البوت خيار صريح أخير، ما يبدأ من نفسه.</p>
  <div id="gameLobbySummary"><div class="card muted">جاري تحميل دعواتك ومبارياتك…</div></div>
  <div class="tabs">${['All','Board','Dice','Cards'].map(t=>`<button class="tab ${gameFilter===t?'on':''}" onclick="gameFilter='${t}';renderGames()">${t}</button>`).join('')}</div>
  <div class="game-grid" style="margin-top:10px">
    ${shown.map(g=>`<div class="game-card" style="background:${g.bg};padding:0;overflow:hidden" onclick="openGameLobby('${g.id}')"><img loading="lazy" decoding="async" src="/game-${g.id}.jpg?v=3" style="width:100%;height:110px;object-fit:cover;display:block"><div style="padding:10px"><b>${esc(gameDisplayName(g.id,g.name))}</b><div class="muted">لاعب حقيقي • ادعُ متابِعينك</div><div class="muted">${g.cat}</div></div></div>`).join('')}
  </div>`;
  try{
    const d=await fetchGameLobby();
    const el=$('#gameLobbySummary');if(!el)return;
    el.innerHTML=`<div class="card"><div class="row"><b class="grow">سجلّك ضد لاعبين حقيقيين</b><span class="chip">${icon('trophy',18)} ${d.stats.wins} فوز</span><span class="chip">خسارة ${d.stats.losses}</span><span class="chip">تعادل ${d.stats.draws}</span></div>
      ${d.incomingInvites.length?`<h3 style="margin:12px 0 6px">دعوات وصلتك</h3>${d.incomingInvites.map(inv=>`<div class="comment"><b>${esc(inv.from?inv.from.name:'لاعب')}</b> دعاك للعب ${esc(gameDisplayName(inv.game,inv.gameName))}${inv.communityName?' في '+esc(inv.communityName):''}${inv.requiresJoin?' — الدعوة تشمل الانضمام للمجتمع':''}${gameInviteButtons(inv)}</div>`).join('')}`:''}
      ${d.activeMatches.length?`<h3 style="margin:12px 0 6px">مباريات جارية</h3>${d.activeMatches.map(m=>`<button class="btn primary block" style="margin-top:7px" onclick="openGameMatch(${m.id})">كمّل ${esc(gameDisplayName(m.game,m.gameName))} ضد ${esc((m.players.find(p=>p.id!==me.id)||{}).name||'لاعب')}</button>`).join('')}`:''}
      ${d.queue?`<p class="muted" style="margin-top:10px">أنت في قائمة انتظار ${esc(gameDisplayName(d.queue.game,d.queue.gameName))}… <button class="btn" onclick="openGameLobby('${d.queue.game}')">افتح اللوبي</button></p>`:''}
    </div>`;
  }catch(e){const el=$('#gameLobbySummary');if(el)el.innerHTML=`<div class="card muted">${esc(e.message)}</div>`;}
  let summarySig=gameLobbySig(gameLobby);
  every(6000,async()=>{
    if(currentGame||gameMatch)return 15000;
    const d=await fetchGameLobby(false,true);
    const sig=gameLobbySig(d);
    if(sig!==summarySig&&!currentGame)renderGames();
    summarySig=sig;return document.hidden?15000:6000;
  });
}
function gameCandidateRow(u,kind){
  const cid=gameScopeId();
  const outside=cid&&!u.isMember;
  const pending=(gameLobby.outgoingInvites||[]).some(i=>i.toId===u.id&&i.game===currentGame);
  const checked=gameInviteSelection.has(kind+':'+u.id);
  return `<label class="mrow game-candidate" data-search="${esc((u.name+' '+u.username).toLowerCase())}" style="${u.blocked?'opacity:.45':''}">
    <input type="checkbox" style="width:auto;margin:0" ${checked?'checked':''} ${u.blocked||pending?'disabled':''}
      onchange="toggleGameInvitee('${kind}',${u.id},this.checked)">
    ${avatar(u,40)}
    <span class="grow">${nameHtml(u,u.level)}<br><span class="muted">${esc(u.username)} • ${u.online?'<span class="online-dot-ui"></span> متصل الآن':'غير متصل'}${u.isFollower?' • يتابعك':''}${u.isFollowing?' • تتابع':''}${cid?(u.isMember?' • عضو بالمجتمع':' • خارج المجتمع — دعوة انضمام ثم لعب'):''}${u.blocked?' • محظور':''}${pending?' • الدعوة معلقة':''}</span></span>
    ${pending?'<span class="chip">مرسلة</span>':outside?'<span class="chip">انضمام + لعب</span>':''}
  </label>`;
}
function toggleGameInvitee(kind,id,on){
  const key=kind+':'+id;
  if(on)gameInviteSelection.add(key);else gameInviteSelection.delete(key);
 document.querySelectorAll('.game-send-count').forEach(el=>el.textContent=gameInviteSelection.size);
}
function filterGameCandidates(q){
  gameInviteSearch=q;
  document.querySelectorAll('.game-candidate').forEach(el=>{
    el.style.display=el.dataset.search.includes(q.trim().toLowerCase())?'flex':'none';
  });
}
async function openGameLobby(game,keepSelection=false){
  recordScreen({type:'gameLobby',game,cid:isCommunityLocked()?lockedCommunityId:null});
  clearTimers();gameLobbyPollKey='';currentGame=game;gameMatch=null;gameChatOpen=false;gameChatDraft='';if(!keepSelection){gameLobbyTab='play';gamePrivateOpen=false;}
  if(!keepSelection){gameInviteSelection=new Set();gameInviteSearch='';}
  view.innerHTML=gameLobbyHeader(GAME_META[game])+'<div class="card muted">جاري فتح اللوبي…</div>';
  try{await fetchGameLobby();renderGameLobby(true);}
  catch(e){view.innerHTML=gameLobbyHeader(GAME_META[game])+`<div class="card muted">${esc(e.message)}</div>`;}
}
function renderGameLobby(fromTop){
  const appEl=document.querySelector('#app');const prevScroll=appEl?appEl.scrollTop:0;if(appEl&&fromTop)appEl.scrollTop=0;
  const d=gameLobby,meta=GAME_META[currentGame],cid=gameScopeId();
  const queue=d.queue&&d.queue.game===currentGame?d.queue:null;
  const active=d.activeMatches.find(m=>m.game===currentGame);
  const incoming=d.incomingInvites.filter(i=>i.game===currentGame);
  const outgoing=d.outgoingInvites.filter(i=>i.game===currentGame);
  const followers=d.followers||[];
  const followerMembers=followers.filter(u=>!cid||u.isMember);
  const followerOutside=cid?followers.filter(u=>!u.isMember):[];
  const challenge=(d.candidates||[]).filter(u=>!cid||u.isMember);
  const elapsed=queue?Math.floor((Date.now()-queue.createdAt)/1000):0;
  const gs=(d.stats&&d.stats.byGame&&d.stats.byGame[currentGame])||{played:0,wins:0,losses:0,draws:0};
  const level=1+Math.floor(gs.wins/5),levelPct=Math.round((gs.wins%5)/5*100);
  const rating=Math.max(100,1200+gs.wins*15-gs.losses*10);
  const tabBtn=(id,label)=>`<button class="${gameLobbyTab===id?'on':''}" onclick="gameLobbyTab='${id}';renderGameLobby()">${label}</button>`;
  let body='';
  if(gameLobbyTab==='board'){
    const lb=(d.leaderboards&&d.leaderboards[currentGame])||[];
    const recent=(d.recentMatches||[]).filter(m=>m.game===currentGame);
    body=`<div class="gl-sec">المتصدرون في ${esc(gameDisplayName(currentGame,meta.name))}${cid?' داخل المجتمع':''}</div>
    <div class="gl-card">${lb.length?lb.map((r,i)=>`<div class="gl-lb-row"><span class="gl-rank">${i+1}</span>${avatar(r.user,38)}<span class="grow"><b>${esc(r.user.name)}</b>${r.user.id===me.id?' (أنت)':''}<br><span class="muted">${r.played} مباراة</span></span><b>${icon('trophy',18)} ${r.wins} فوز</b></div>`).join('')
      :'<p class="muted" style="margin:0">ما فيه مباريات منتهية في هذي اللعبة بعد — العب أول مباراة وتصدّر القائمة!</p>'}</div>
    <div class="gl-sec">سجلّك في اللعبة</div>
    <div class="gl-card"><div class="row" style="gap:8px;flex-wrap:wrap"><span class="chip">${gs.played} مباراة</span><span class="chip">${icon('trophy',18)} ${gs.wins} فوز</span><span class="chip">${gs.losses} خسارة</span><span class="chip">${gs.draws} تعادل</span>${gs.played?`<span class="chip">نسبة الفوز ${Math.round(gs.wins/gs.played*100)}٪</span>`:''}</div>
    ${recent.length?`<h3 style="margin:14px 0 4px">آخر مبارياتك</h3>${recent.map(m=>{const o=m.players.find(x=>x.id!==me.id);return `<div class="gl-lb-row"><span class="grow">ضد <b>${esc(o?o.name:'لاعب')}</b></span><b>${m.draw?'تعادل':m.winnerId===me.id?'فزت 🎉':'خسرت'}</b></div>`;}).join('')}`:''}</div>`;
  }else if(gameLobbyTab==='how'){
    body=`<div class="gl-sec">كيف تلعب ${esc(gameDisplayName(currentGame,meta.name))}؟</div>
    <div class="gl-card"><p style="line-height:1.9;margin:0">${esc(meta.how||'العب ضد لاعب حقيقي أو ادعُ أصدقاءك، وأول من يحقق شرط الفوز يكسب المباراة.')}</p>
    <p class="muted" style="line-height:1.9;margin:12px 0 0">طرق اللعب: مباراة سريعة ضد لاعب حقيقي، أو طاولة خاصة تدعو فيها متابِعينك وأصدقاءك، أو تدريب ضد البوت بمستوى سهل أو عادي.${cid?' المباريات هنا بين أعضاء المجتمع فقط، والخروج للعالمي من Exit.':''}</p></div>`;
  }else{
    body=`
    ${active?`<div class="gl-card"><div class="gl-row"><span class="gl-disc">🎮</span><span class="grow"><b>عندك مباراة جارية</b><div class="muted">كمّلها من وين وقفت</div></span><button class="gl-join" onclick="openGameMatch(${active.id})">كمّل</button></div></div>`:''}
    ${incoming.length?`<div class="gl-sec">دعوات وصلتك</div>${incoming.map(inv=>`<div class="gl-card"><b>${esc(inv.from?inv.from.name:'لاعب')}</b> دعاك للعب ${esc(gameDisplayName(inv.game,inv.gameName))}${inv.requiresJoin?' — تشمل الانضمام للمجتمع ثم اللعب':''}${gameInviteButtons(inv)}</div>`).join('')}`:''}
    <button class="gl-card gl-private" onclick="gamePrivateOpen=!gamePrivateOpen;renderGameLobby()">
      <span class="gl-row"><span class="gl-disc">${icon('lock',26)}</span>
      <span class="grow"><b style="font-size:calc(16px*var(--fs,1))">طاولة خاصة مع الأصدقاء</b><div class="muted">ادعُ متابِعينك أو تحدَّ عضوًا${outgoing.length?` • عندك ${outgoing.length} دعوة معلقة`:''}</div></span>
      <span style="font-size:22px">${gamePrivateOpen?'⌄':'‹'}</span></span>
    </button>
    ${gamePrivateOpen?`
    <div class="gl-card">
      <h3 style="margin:0 0 6px">${icon('announce',18)} ادعُ متابِعيني</h3>
      <p class="muted" style="line-height:1.8;margin:0 0 10px">اختر واحدًا أو عدة من اللي يتابعونك، وأرسل لهم دعوة دفعة واحدة. أول واحد يقبل يبدأ المباراة، وباقي الدعوات تُلغى لأن المقعد امتلأ.</p>
      <input placeholder="${L('ابحث في متابِعينك…','Search your followers…','Busca entre tus seguidores…','Busque entre seus seguidores…','Поиск среди подписчиков…')}" value="${esc(gameInviteSearch)}" oninput="filterGameCandidates(this.value)">
      ${cid?`<b>متابِعينك داخل المجتمع</b>${followerMembers.map(u=>gameCandidateRow(u,'followers')).join('')||'<p class="muted" style="padding:8px 0">ما عندك متابِعين أعضاء هنا بعد</p>'}
        ${followerOutside.length?`<b style="display:block;margin-top:12px">متابِعينك خارج المجتمع</b><p class="muted">دعوتهم هنا تعني: ينضمون للمجتمع أولًا ثم تبدأ المباراة، بدون ما تطلع أنت للعالمي.</p>${followerOutside.map(u=>gameCandidateRow(u,'followers')).join('')}`:''}`
      :followers.map(u=>gameCandidateRow(u,'followers')).join('')||'<p class="muted">ما عندك متابِعين بعد — جرّب المباراة السريعة أو تحدّي عضو</p>'}
      <button class="btn green block" style="margin-top:12px" onclick="sendGameInvites('followers')">إرسال الدعوة (<span class="game-send-count">${gameInviteSelection.size}</span>)</button>
    </div>
    <div class="gl-card">
      <h3 style="margin:0 0 6px">تحدَّ عضوًا / صديقًا</h3>
      <p class="muted" style="margin:0 0 10px">${cid?'أعضاء هذا المجتمع فقط.':'اللي تتابعهم ومتابِعينك.'}</p>
      ${challenge.slice(0,40).map(u=>gameCandidateRow(u,'challenge')).join('')||'<p class="muted">لا لاعبين متاحين للتحدي هنا</p>'}
      <button class="btn primary block" style="margin-top:12px" onclick="sendGameInvites('challenge')">إرسال التحدي (<span class="game-send-count">${gameInviteSelection.size}</span>)</button>
    </div>
    ${(()=>{const inv=incoming[0]||outgoing[0];if(!inv)return '';const other=inv.fromId===me.id?inv.to:inv.from;
      return gameChatHtml('invite:'+inv.id,inv.chat,other);})()}
    ${outgoing.length?`<div class="gl-sec">دعواتك المعلقة</div>${outgoing.map(inv=>`<div class="gl-card"><div class="row">${avatar(inv.to,38)}<span class="grow"><b>${esc(inv.to?inv.to.name:'لاعب')}</b><br><span class="muted">${inv.status==='waiting-join'?'قبل وينتظر موافقة الانضمام':'بانتظار القبول'} • تنتهي ${new Date(inv.expiresAt).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'})}</span></span>
      <button class="btn red" onclick="cancelGameInvite(${inv.id})">إلغاء</button></div></div>`).join('')}`:''}
    `:''}
    <div class="gl-sec">ابحث عن خصم</div>
    <div class="gl-card">
      ${queue?`<div style="text-align:center"><div style="font-size:34px">⏳</div>
        <b>ندور لك على لاعب حقيقي…</b><p class="muted">انتظرت <span id="queueElapsed">${elapsed}</span> ثانية</p>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn red" onclick="cancelGameQueue()">إلغاء الانتظار</button>
        ${elapsed>=30?`<button class="btn" onclick="startBotGame('${currentGame}','normal')">العب ضد البوت بدل الانتظار</button>`:''}</div></div>`
      :`<div class="gl-row"><span class="gl-disc"><img src="/game-${currentGame}.jpg?v=3" alt=""></span>
        <span class="grow"><b style="font-size:calc(16px*var(--fs,1))">مباراة سريعة</b><div class="muted">1 ضد 1 • لاعب حقيقي${cid?' من المجتمع':''}</div></span>
        <button class="gl-join" onclick="joinGameQueue()">انضم</button></div>`}
    </div>
    <div class="gl-sec">تدريب</div>
    <div class="gl-card">
      <div class="gl-row"><span class="gl-disc">${icon('bot',28)}</span>
      <span class="grow"><b style="font-size:calc(16px*var(--fs,1))">العب ضد البوت</b><div class="muted">تبدأ فورًا، بدون انتظار</div></span></div>
      <div class="gl-botbtns">
        <button class="gl-easy" onclick="startBotGame('${currentGame}','easy')">سهل</button>
        <button class="gl-normal" onclick="startBotGame('${currentGame}','normal')">عادي</button>
      </div>
    </div>`;
  }
  view.innerHTML=gameLobbyHeader(meta)+`
  <div class="gl-wrap">
    <div class="gl-banner">
      <img src="/game-${currentGame}.jpg?v=3" alt="">
      <div class="gl-banner-shade"></div>
      <div class="gl-elo">نقاطي <b>${rating}</b></div>
      <div class="gl-banner-body">
        <div class="gl-level"><span class="gl-star">★<span>${level}</span></span>
          <span class="grow"><b style="font-size:calc(17px*var(--fs,1))">مستوى ${level}</b>
          <span class="gl-bar" style="display:block"><i style="width:${levelPct}%"></i></span>
          <span>مباريات: ${gs.played} • فوز: ${gs.wins}</span></span>
        </div>
      </div>
    </div>
    ${cid?`<p class="muted" style="margin:10px 4px 0">ألعاب مجتمع ${esc(gameComm?gameComm.name:'')} — المباريات بين أعضاء المجتمع فقط، والخروج للعالمي من Exit.</p>`:''}
    <div class="gl-tabs">${tabBtn('play','العب')}${tabBtn('board','المتصدرون')}${tabBtn('how','كيف تلعب')}</div>
    ${body}
  </div>`;
  if(appEl&&!fromTop)appEl.scrollTop=prevScroll;
  gameLobbySignature=gameLobbySig(d);
  const pollKey=currentGame+':'+(cid||'global');
  if(gameLobbyPollKey!==pollKey){
    gameLobbyPollKey=pollKey;
    every(2200,async()=>{
      if(gameLobbyPollKey!==pollKey||!currentGame||gameMatch)return 15000;
      const before=gameLobbySignature;
      await fetchGameLobby(false,true);
      const activeNow=gameLobby.activeMatches.find(m=>m.game===currentGame);
      if(activeNow){gameLobbyPollKey='';return openGameMatch(activeNow.id);}
      const sig=gameLobbySig(gameLobby);
      const q=gameLobby.queue&&gameLobby.queue.game===currentGame?gameLobby.queue:null;
      const el=$('#queueElapsed');if(el&&q)el.textContent=Math.floor((Date.now()-q.createdAt)/1000);
      if(sig!==before){
        gameLobbySignature=sig;
        const activeEl=document.activeElement;
        const typing=activeEl&&(activeEl.matches('input,textarea')||activeEl.type==='checkbox');
        const inv=gameLobby.incomingInvites.find(i=>i.game===currentGame)||gameLobby.outgoingInvites.find(i=>i.game===currentGame);
        if(typing&&inv)updateGameChatDom(inv.chat);
        else if(!typing)renderGameLobby();
      }
      return document.hidden?15000:(q||gameLobby.incomingInvites.length?2200:gameLobby.outgoingInvites.length?3200:6000);
    });
  }
}
async function joinGameQueue(){
  if(gameActionBusy)return;gameActionBusy=true;
  try{
    const d=await post('/api/games/queue',{game:currentGame,communityId:gameScopeId()});
    if(d.match)return openGameMatch(d.match.id);
  toast('دخلت قائمة الانتظار — ندور لاعب حقيقي ⏳');
    await fetchGameLobby(true);renderGameLobby();
 }catch(e){toast(e.message+' — جرّب مرة ثانية');}
 finally{gameActionBusy=false;}
}
async function cancelGameQueue(){
  await post('/api/games/queue/cancel',{game:currentGame,communityId:gameScopeId()}).catch(()=>{});
  await fetchGameLobby();renderGameLobby();
}
async function sendGameInvites(kind){
  if(gameActionBusy)return;
  const ids=[...gameInviteSelection].filter(k=>k.startsWith(kind+':')).map(k=>+k.split(':')[1]);
 if(!ids.length)return toast(kind==='followers'?'اختر واحدًا من متابِعينك أولًا':'اختر لاعبًا لتحديه أولًا');
  gameActionBusy=true;
  try{
    const d=await post('/api/games/invites',{game:currentGame,communityId:gameScopeId(),userIds:ids,kind});
    gameInviteSelection=new Set();
  toast(`انرسلت ${d.invites.length} دعوة أول قبول يبدأ المباراة`);
  if(d.skipped&&d.skipped.length)toast('بعض الدعوات ما انرسلت: '+d.skipped.map(x=>x.reason).join('، '));
    await fetchGameLobby(true);renderGameLobby();
 }catch(e){toast(e.message+' — جرّب مرة ثانية');}
 finally{gameActionBusy=false;}
}
async function acceptGameInvite(id){
  if(gameActionBusy)return;gameActionBusy=true;
  try{
    const d=await post(`/api/games/invites/${id}/accept`);
    closeSheet();
  if(d.needsJoin){toast(d.message||'طلب الانضمام أُرسل');if(currentGame)await openGameLobby(currentGame,true);return;}
    if(d.match){
      if(d.match.communityId&&!isCommunityLocked()){
        const comm=await api('/api/communities/'+d.match.communityId);
        if(comm.community.joined){gameComm=comm.community;enterCommunityMode(comm.community);}
      }
      return openGameMatch(d.match.id);
    }
 }catch(e){toast(e.message);}
 finally{gameActionBusy=false;}
}
async function rejectGameInvite(id){
 try{await post(`/api/games/invites/${id}/reject`);closeSheet();toast('رفضت الدعوة');
    if(currentGame&&gameLobby){await fetchGameLobby();renderGameLobby();}else renderGames();
 }catch(e){toast(e.message);}
}
async function cancelGameInvite(id){
  try{await post(`/api/games/invites/${id}/cancel`);await fetchGameLobby();renderGameLobby();}
 catch(e){toast(e.message);}
}
function startBotGame(game,level){
  botLevel=level||'normal';
  clearTimers();gameLobbyPollKey='';gameMatch=null;botChatOpen=false;gameChatOpen=false;gameChatDraft='';
  botChatMessages=[{id:1,authorId:0,type:'text',body:'أهلًا! أنا البوت، العب وكلمني من شات اللعبة إذا حبيت.',author:{name:'البوت'}}];
  ({xo:playXO,memory:playMemory,dice:playDice,connect:playConnect,checkers:playCheckers,crazy:playCrazyEights,rps:playRps,chess:playChess}[game]||playXO)();
}
async function openGameMatch(id){
  recordScreen({type:'gameMatch',id,cid:isCommunityLocked()?lockedCommunityId:null});
  clearTimers();gameCheckersSelected=null;gameCrazyPending=null;
  view.innerHTML='<div class="card muted">جاري فتح المباراة…</div>';
  try{
    const d=await api('/api/games/matches/'+id);gameMatch=d.match;currentGame=d.match.game;
    if(d.match.communityId){
      if(!gameComm||gameComm.id!==d.match.communityId)gameComm={id:d.match.communityId,name:d.match.communityName};
      if(!isCommunityLocked()){
        const comm=await api('/api/communities/'+d.match.communityId);
        if(comm.community.joined){gameComm=comm.community;enterCommunityMode(comm.community);}
      }
    }
    renderGameMatch();
    every(900,async()=>{
      if(!gameMatch||gameMatch.id!==id)return 15000;
      const nd=await api('/api/games/matches/'+id+'?sinceVersion='+(gameMatch.version||0));
      if(nd.unchanged){
        const t=$('#matchTurnTimer');
        if(t&&gameMatch.status==='active'){
          const absentFor=Math.floor(((nd.serverNow||Date.now())-(nd.opponentLastSeen||nd.serverNow))/1000);
          t.textContent=nd.opponentOnline?'الخصم متصل':Math.max(0,120-absentFor)+' ثانية قبل اعتبار الانقطاع';
        }
        return document.hidden?15000:(gameMatch.status!=='active'?5000:gameMatch.turn===me.id?2600:900);
      }
      const prev=gameMatch;
      const boardSig=m=>JSON.stringify([m.status,m.turn,m.state,m.rematch,m.winnerId,m.draw]);
      const boardChanged=boardSig(prev)!==boardSig(nd.match);
      gameMatch=nd.match;
      if(gameMatch.rematchMatchId&&gameMatch.rematchMatchId!==id)return openGameMatch(gameMatch.rematchMatchId);
      if(boardChanged)renderGameMatch();
      else updateGameChatDom(gameMatch.chat);
      return document.hidden?15000:(gameMatch.status!=='active'?5000:gameMatch.turn===me.id?2600:900);
    });
  }catch(e){view.innerHTML=`<div class="card muted">${esc(e.message)}</div><div style="padding:0 12px"><button class="btn green" onclick="openGameMatch(${id})">إعادة المحاولة</button> <button class="btn" onclick="navBack()">رجوع</button></div>`;}
}
function matchPlayerCard(p,match){
  const turn=match.status==='active'&&match.turn===p.id;
  return `<div style="flex:1;text-align:center;padding:10px 4px;border-radius:8px;${turn?'background:#22c55e22;outline:2px solid #22c55e':''}">
    <div style="display:flex;justify-content:center">${avatar(p,48)}</div>
    <div style="margin-top:5px">${nameHtml(p,p.level)}</div>
    <div class="muted">${p.id===me.id?'أنت':'خصمك'} • ${p.online?'<span class="online-dot-ui"></span> متصل':'غير متصل'}${turn?' • دوره':''}</div></div>`;
}
function renderGameMatch(){
  const m=gameMatch,meta=GAME_META[m.game],mine=m.turn===me.id&&m.status==='active';
  const other=m.players.find(p=>p.id!==me.id);
  let status='';
  if(m.status==='finished')status=m.draw?'تعادل':m.winnerId===me.id?'فزت':'خسرت — فاز '+esc(other?other.name:'خصمك');
  else status=mine?'دورك الحين':'بانتظار حركة '+esc(other?other.name:'خصمك')+'…';
  if(m.finishReason==='resign')status+=' (انسحاب)';
  if(m.finishReason==='disconnect')status+=' (انقطاع الخصم)';
  let board='';
  const s=m.state;
  if(m.game==='xo'){
    board=`<div class="xo">${s.board.map((v,i)=>`<button ${!mine||v?'disabled':''} onclick="gameMove({index:${i}})" style="color:${v==='X'?'#2ea6ff':'#ff6fae'}">${v}</button>`).join('')}</div>
    <p class="muted" style="text-align:center">رمزك <b>${m.players[0].id===me.id?'X':'O'}</b></p>`;
  }else if(m.game==='connect'){
    board=`<div style="display:grid;grid-template-columns:repeat(7,min(44px,calc((100vw - 74px)/7)));gap:5px;justify-content:center;margin:14px auto;background:#1d4ed8;padding:10px;border-radius:8px;width:fit-content">
      ${s.board.map((v,i)=>`<button ${!mine?'disabled':''} onclick="gameMove({column:${i%7}})" style="width:100%;aspect-ratio:1;border-radius:50%;background:${v===1?'#e5484d':v===2?'#f5d90a':'#120d2e'}"></button>`).join('')}</div>
      <p class="muted" style="text-align:center">لونك ${m.players[0].id===me.id?'<span class="piece-dot piece-red"></span>':'<span class="piece-dot piece-yellow"></span>'} — اضغط أي عمود</p>`;
  }else if(m.game==='checkers'){
    const pIndex=m.players[0].id===me.id?0:1;
    const legal=mine?clientCheckersMoves(s.board,pIndex,s.mustFrom):[];
    const hints=gameCheckersSelected!==null?legal.filter(x=>x.from===gameCheckersSelected):[];
    board=`<div class="checkers">${s.board.map((v,i)=>{
      const r=Math.floor(i/8),c=i%8,piece=v==='p'?'<span class="piece-dot piece-white" style="width:26px;height:26px"></span>':v==='P'?icon('crown',24):v==='c'?'<span class="piece-dot piece-black" style="width:26px;height:26px"></span>':v==='C'?icon('crown',24):'';
      return `<button class="${(r+c)%2?'dark':'light'} ${gameCheckersSelected===i?'sel':''} ${hints.some(h=>h.to===i)?'hint':''}" onclick="gameCheckersTap(${i})">${piece}</button>`;
    }).join('')}</div><p class="muted" style="text-align:center">قطعك ${pIndex===0?'<span class="piece-dot piece-white"></span>':'<span class="piece-dot piece-black"></span>'} • الأكل إجباري${s.mustFrom!==null&&s.mustFrom!==undefined?' • أكمل الأكل المتسلسل':''}</p>`;
  }else if(m.game==='crazy'){
    const top=s.discard[s.discard.length-1];
    const cardHtml=(card,i,clickable)=>{
      const red=card.s==='♥'||card.s==='♦';
      const playable=card.r==='8'||card.s===s.activeSuit||card.r===top.r;
      return `<button class="playing-card ${red?'red':''}" ${clickable&&mine&&playable?`onclick="gameCrazyPlay(${i})"`:'disabled'}><span>${card.r}</span><span style="font-size:calc(22px*var(--fs,1))">${card.s}</span></button>`;
    };
    board=`<div class="card" style="margin-inline:0;text-align:center">
      <div class="muted">بطاقات الخصم: ${s.opponentCount} ${icon('card-back',18)} (مخفية عنك)</div>
      <div style="margin:14px 0">${cardHtml(top,-1,false)}</div>
      <div>النوع الحالي: <b style="font-size:calc(20px*var(--fs,1))">${s.activeSuit}</b> • الرزمة: ${s.deckCount}</div>
      <p class="muted" style="margin-top:7px">${esc(s.lastAction||'')}</p>
      ${gameCrazyPending!==null?`<div style="margin-top:12px"><b>اختر النوع الجديد:</b><div class="row" style="justify-content:center;margin-top:8px">${['♠','♥','♦','♣'].map(suit=>`<button class="btn primary" onclick="gameCrazySuit('${suit}')">${suit}</button>`).join('')}</div></div>`:''}
    </div><h3 style="text-align:center;margin:12px 0 8px">بطاقاتك (${s.myHand.length})</h3>
    <div style="display:flex;gap:7px;flex-wrap:wrap;justify-content:center">${s.myHand.map((c,i)=>cardHtml(c,i,true)).join('')}</div>
    <div style="text-align:center;margin-top:14px"><button class="btn" ${!mine||gameCrazyPending!==null?'disabled':''} onclick="gameMove({action:'draw'})">اسحب بطاقة</button></div>`;
  }else if(m.game==='memory'){
    board=`<div class="row" style="justify-content:center;gap:14px"><span class="chip">نقاطك ${s.scores[me.id]||0}</span><span class="chip">نقاط الخصم ${s.scores[other.id]||0}</span></div>
    <div class="mem">${s.cards.map((card,i)=>`<button class="${card!=='؟'?'open':''}" ${!mine||(s.matched&&s.matched[i])||s.selected===i?'disabled':''} onclick="gameMove({index:${i}})">${card==='؟'?'؟':icon(card,32)}</button>`).join('')}</div>
    <p class="muted" style="text-align:center">طابِق زوجًا وتكمل دورك، وإذا أخطأت ينتقل الدور</p>`;
  }else if(m.game==='dice'){
    board=`<div style="text-align:center;padding:18px 0"><div style="font-size:calc(88px*var(--fs,1))">${s.lastRoll?diceFace(s.lastRoll,88):icon('dice',64)}</div>
    <div class="row" style="justify-content:center;gap:12px"><span class="chip">نقاطك ${s.scores[me.id]||0}</span><span class="chip">الهدف ${s.target}</span><span class="chip">الخصم ${s.scores[other.id]||0}</span></div>
    <p class="muted" style="margin:12px 0">ارمِ واجمع النقاط، والـ6 يعطيك رمية إضافية</p>
    <button class="btn green" style="padding:12px 28px" ${!mine?'disabled':''} onclick="gameMove({action:'roll'})">${icon('dice',18)} ارمِ النرد</button></div>`;
  }else if(m.game==='rps'){
    const names={rock:'🪨 حجر',paper:'📄 ورقة',scissors:'✂️ مقص'};
    const lr=s.lastRound;
    board=`<div style="text-align:center;padding:14px 0">
    <div class="row" style="justify-content:center;gap:12px"><span class="chip">نقاطك ${s.scores[me.id]||0}</span><span class="chip">الأول لـ${s.target}</span><span class="chip">الخصم ${s.scores[other.id]||0}</span></div>
    ${lr?`<p style="margin:16px 0;font-size:calc(18px*var(--fs,1))">الجولة ${lr.round}: أنت ${names[lr.picks[me.id]]} — الخصم ${names[lr.picks[other.id]]}<br><b>${lr.winnerId===null?'تعادل':lr.winnerId===me.id?'فزت بالجولة 🎉':'خسرت الجولة'}</b></p>`:'<p class="muted" style="margin:16px 0">اختر، واختيارك مخفي عن خصمك لين يختار هو بعد</p>'}
    ${s.myPick?`<p class="muted">اخترت ${names[s.myPick]} — بانتظار خصمك…</p>`:s.opponentPicked?'<p class="muted">خصمك اختار، دورك تختار</p>':''}
    <div class="row" style="justify-content:center;gap:10px;margin-top:14px;flex-wrap:wrap">${Object.keys(names).map(k=>`<button class="btn primary" style="padding:14px 18px;font-size:calc(17px*var(--fs,1))" ${!mine||s.myPick?'disabled':''} onclick="gameMove({pick:'${k}'})">${names[k]}</button>`).join('')}</div></div>`;
  }else if(m.game==='chess'){
    const pIndex=m.players[0].id===me.id?0:1;
    const glyphs={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
    const legal=mine?clientChessMoves(s.board,pIndex):[];
    const hints=gameChessSelected!==null?legal.filter(x=>x.from===gameChessSelected):[];
    board=`<div style="display:grid;grid-template-columns:repeat(8,min(42px,calc((100vw - 28px)/8)));gap:0;justify-content:center;margin:14px auto;width:fit-content;border-radius:8px;overflow:hidden">
      ${s.board.map((v,i)=>{const r=Math.floor(i/8),c=i%8,white=v&&v===v.toUpperCase();
        return `<button onclick="gameChessTap(${i})" style="width:100%;aspect-ratio:1;font-size:30px;line-height:1;border:0;cursor:pointer;background:${gameChessSelected===i?'#22c55e':hints.some(h=>h.to===i)?'#f59e0b':(r+c)%2?'#769656':'#eeeed2'};color:${white?'#fff':'#111'};text-shadow:0 1px 2px #0008">${v?glyphs[v.toLowerCase()]:''}</button>`;}).join('')}
    </div><p class="muted" style="text-align:center">قطعك ${pIndex===0?'البيضاء':'السوداء'} • اضغط قطعتك ثم خانة الهدف • أسر الملك يفوز، والجندي يترقى وزيرًا تلقائيًا</p>`;
  }
  view.innerHTML=gameHeader(gameDisplayName(m.game,meta.name),'navBack()',meta.icon)+`
  <div style="padding:4px 12px 26px">
    <div class="row" style="gap:8px">${m.players.map(p=>matchPlayerCard(p,m)).join('<div style="align-self:center;font-weight:900">ضد</div>')}</div>
    <h3 style="text-align:center;margin:12px 0 4px">${status}</h3>
    ${m.status==='active'?`<p class="muted" style="text-align:center">حالة الخصم: <span id="matchTurnTimer">${other&&other.online?'الخصم متصل':'بانتظار اتصال الخصم…'}</span></p>`:''}
    ${board}
    ${gameChatHtml('match:'+m.id,m.chat,other)}
    ${m.status==='active'?`<div style="text-align:center;margin-top:16px"><button class="btn red" onclick="resignGameMatch()">${icon('flag',18)} انسحاب / استسلام</button></div>`
    :`<div class="row" style="justify-content:center;margin-top:16px;flex-wrap:wrap">
        <button class="btn green" onclick="rematchGame()">${m.rematch&&m.rematch[me.id]?'بانتظار موافقة الخصم على الريماتش…':icon('refresh',18)+' ريماتش'}</button>
        <button class="btn primary" onclick="navBack()">رجوع للوبي</button>
        <button class="btn" onclick="${m.communityId?`openCommunity(${m.communityId})`:'renderGames()'}">${m.communityId?'رجوع للمجتمع':'كل الألعاب'}</button></div>
      ${m.rewarded?'<p class="muted" style="text-align:center;margin-top:10px">'+icon('coins',16)+' انحسبت مكافأة العملات والسمعة لهذه المباراة</p>':''}`}
  </div>`;
}
async function gameMove(move){
  if(gameMoveBusy||!gameMatch)return;
  gameMoveBusy=true;
  const matchId=gameMatch.id,version=gameMatch.version;
  document.querySelectorAll('.xo button,.mem button,.checkers button,.playing-card').forEach(b=>b.disabled=true);
  try{
    const clientMoveId='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);
    const d=await post(`/api/games/matches/${matchId}/move`,{move,clientMoveId,expectedVersion:version});
    gameMatch=d.match;gameCheckersSelected=null;gameCrazyPending=null;gameChessSelected=null;renderGameMatch();
    if(gameMatch.game==='memory'&&gameMatch.state.lastPair&&!gameMatch.state.lastPair.matched){
      const v=gameMatch.version;
      setTimeout(()=>{if(gameMatch&&gameMatch.id===matchId&&gameMatch.version===v)renderGameMatch();},1650);
    }
  }catch(e){
    if(e.data&&e.data.match){gameMatch=e.data.match;renderGameMatch();}
    toast(e.message+' — اللوحة محدثة، جرّب مرة ثانية');
  }finally{
    gameMoveBusy=false;
    if(gameMatch&&gameMatch.id===matchId&&gameMatch.version===version)renderGameMatch();
  }
}
function clientCheckersMoves(board,pIndex,onlyFrom){
  const mine=v=>pIndex===0?(v==='p'||v==='P'):(v==='c'||v==='C');
  const caps=[],steps=[];
  for(let idx=0;idx<64;idx++){
    if(onlyFrom!==null&&onlyFrom!==undefined&&idx!==onlyFrom)continue;
    const v=board[idx];if(!v||!mine(v))continue;
    const r=Math.floor(idx/8),c=idx%8;
    const dirs=(v==='P'||v==='C')?[[-1,-1],[-1,1],[1,-1],[1,1]]:(pIndex===0?[[-1,-1],[-1,1]]:[[1,-1],[1,1]]);
    for(const[dr,dc]of dirs){
      const r1=r+dr,c1=c+dc,r2=r+2*dr,c2=c+2*dc;
      if(r1<0||r1>7||c1<0||c1>7)continue;
      const mid=board[r1*8+c1];
      if(!mid)steps.push({from:idx,to:r1*8+c1});
      else if(!mine(mid)&&r2>=0&&r2<8&&c2>=0&&c2<8&&!board[r2*8+c2])caps.push({from:idx,to:r2*8+c2,capture:r1*8+c1});
    }
  }
  return caps.length?caps:steps;
}
function clientChessMoves(board,pIndex,onlyFrom){
  const mine=v=>pIndex===0?v===v.toUpperCase():v===v.toLowerCase();const moves=[];
  for(let idx=0;idx<64;idx++){if(onlyFrom!==null&&onlyFrom!==undefined&&idx!==onlyFrom)continue;
    const v=board[idx];if(!v||!mine(v))continue;const r=Math.floor(idx/8),c=idx%8,t=v.toLowerCase();
    const push=(rr,cc)=>{if(rr<0||rr>7||cc<0||cc>7)return false;const to=rr*8+cc,target=board[to];
      if(target&&mine(target))return false;moves.push({from:idx,to,capture:target||''});return !target;};
    if(t==='p'){const dir=pIndex===0?-1:1,start=pIndex===0?6:1;
      if(r+dir>=0&&r+dir<8&&!board[(r+dir)*8+c]){moves.push({from:idx,to:(r+dir)*8+c,capture:''});
        if(r===start&&!board[(r+2*dir)*8+c])moves.push({from:idx,to:(r+2*dir)*8+c,capture:''});}
      for(const dc of[-1,1]){const rr=r+dir,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&board[rr*8+cc]&&!mine(board[rr*8+cc]))moves.push({from:idx,to:rr*8+cc,capture:board[rr*8+cc]});}
    }else if(t==='n'){for(const[dr,dc]of[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])push(r+dr,c+dc);}
    else if(t==='k'){for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if(dr||dc)push(r+dr,c+dc);}
    else{const dirs=t==='b'?[[-1,-1],[-1,1],[1,-1],[1,1]]:t==='r'?[[-1,0],[1,0],[0,-1],[0,1]]:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
      for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(push(rr,cc)){rr+=dr;cc+=dc;}}}}
  return moves;
}
function gameChessTap(i){
  const m=gameMatch;if(!m||m.status!=='active'||m.turn!==me.id)return;
  const pIndex=m.players[0].id===me.id?0:1;
  const legal=clientChessMoves(m.state.board,pIndex);
  if(gameChessSelected!==null&&legal.some(x=>x.from===gameChessSelected&&x.to===i)){
    const from=gameChessSelected;gameChessSelected=null;return gameMove({from,to:i});
  }
  if(legal.some(x=>x.from===i)){gameChessSelected=i;renderGameMatch();}
  else toast('اختر قطعة تقدر تتحرك');
}
function gameCheckersTap(i){
  const m=gameMatch;if(!m||m.status!=='active'||m.turn!==me.id)return;
  const pIndex=m.players[0].id===me.id?0:1;
  const legal=clientCheckersMoves(m.state.board,pIndex,m.state.mustFrom);
  if(gameCheckersSelected!==null&&legal.some(x=>x.from===gameCheckersSelected&&x.to===i)){
    return gameMove({from:gameCheckersSelected,to:i});
  }
  if(legal.some(x=>x.from===i)){gameCheckersSelected=i;renderGameMatch();}
 else toast(legal.some(x=>x.capture)?'عندك أكل إجباري':'اختر قطعة تقدر تتحرك');
}
function gameCrazyPlay(i){
  const card=gameMatch.state.myHand[i];
  if(card&&card.r==='8'){gameCrazyPending=i;renderGameMatch();return;}
  gameMove({index:i});
}
function gameCrazySuit(suit){gameMove({index:gameCrazyPending,suit});}
async function resignGameMatch(){
  if(gameActionBusy||!confirm('متأكد تبي تنسحب؟ بيُحسب فوز للخصم'))return;
  gameActionBusy=true;
  try{const d=await post(`/api/games/matches/${gameMatch.id}/resign`);gameMatch=d.match;renderGameMatch();}
  catch(e){toast(e.message+' — جرّب مرة ثانية');}
  finally{gameActionBusy=false;}
}
async function rematchGame(){
  if(gameActionBusy)return;gameActionBusy=true;
  try{
    const d=await post(`/api/games/matches/${gameMatch.id}/rematch`,{accept:true});
    if(d.rematchMatch&&d.rematchMatch.id!==gameMatch.id)return openGameMatch(d.rematchMatch.id);
  gameMatch=d.match;renderGameMatch();toast('طلبت ريماتش — بانتظار موافقة الخصم');
 }catch(e){toast(e.message+' — جرّب مرة ثانية');}
 finally{gameActionBusy=false;}
}
function playRps(){
  let my=0,bot=0,over=false;
  const names={rock:'🪨 حجر',paper:'📄 ورقة',scissors:'✂️ مقص'},beats={rock:'scissors',paper:'rock',scissors:'paper'};
  function draw(msg){
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px;text-align:center"><button class="btn" onclick="openGameLobby(currentGame||'rps',true)" style="float:inline-start">‹ لوبي اللعبة</button>
     <h2 style="margin:34px 0 6px">${gameDisplayName('rps')}</h2><p class="muted">الأول لـ3 يفوز — أنت ${my} • البوت ${bot}</p>
     <p style="margin:18px 0;font-size:calc(18px*var(--fs,1))">${msg}</p>
     <div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap">${Object.keys(names).map(k=>`<button class="btn primary rpsPick" data-k="${k}" style="padding:14px 18px" ${over?'disabled':''}>${names[k]}</button>`).join('')}</div>
     ${over?'<button class="btn green" style="margin-top:16px" onclick="playRps()">العب مرة ثانية</button>':''}
     <div id="botGameChat" style="text-align:right;margin-top:18px">${botChatHtml()}</div></div>`;
    document.querySelectorAll('.rpsPick').forEach(b=>b.onclick=()=>{
      const mine=b.dataset.k,botPick=Object.keys(names)[Math.floor(Math.random()*3)];
      let r='تعادل';
      if(mine!==botPick){if(beats[mine]===botPick){my++;r='فزت بالجولة 🎉';}else{bot++;r='خسرت الجولة';}}
      if(my>=3){over=true;r+=' — فزت بالمباراة 🏆';gameReward();}
      else if(bot>=3){over=true;r+=' — فاز البوت';}
      draw('أنت '+names[mine]+' — البوت '+names[botPick]+'<br><b>'+r+'</b>');
    });
  }
  draw('اختر واحدًا');
}
function playChess(){
  const back=['r','n','b','q','k','b','n','r'];let board=Array(64).fill(''),selected=null,over=false,msg='دورك — أنت الأبيض، أسر ملك البوت يفوز';
  for(let c=0;c<8;c++){board[c]=back[c];board[8+c]='p';board[48+c]='P';board[56+c]=back[c].toUpperCase();}
  const glyphs={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
  function apply(m){let v=board[m.from];board[m.from]='';if(v==='P'&&m.to<8)v='Q';if(v==='p'&&m.to>=56)v='q';board[m.to]=v;return m.capture;}
  function draw(){
    const legal=over?[]:clientChessMoves(board,0);
    const hints=selected!==null?legal.filter(x=>x.from===selected):[];
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px;text-align:center"><button class="btn" onclick="openGameLobby(currentGame||'chess',true)" style="float:inline-start">‹ لوبي اللعبة</button>
     <h2 style="margin:34px 0 6px">${gameDisplayName('chess')}</h2><p class="muted">${msg}</p>
     <div style="display:grid;grid-template-columns:repeat(8,min(42px,calc((100vw - 28px)/8)));justify-content:center;margin:14px auto;width:fit-content;border-radius:8px;overflow:hidden">
     ${board.map((v,i)=>{const r=Math.floor(i/8),c=i%8,white=v&&v===v.toUpperCase();
       return `<button class="chessSq" data-i="${i}" style="width:100%;aspect-ratio:1;font-size:30px;line-height:1;border:0;cursor:pointer;background:${selected===i?'#22c55e':hints.some(h=>h.to===i)?'#f59e0b':(r+c)%2?'#769656':'#eeeed2'};color:${white?'#fff':'#111'};text-shadow:0 1px 2px #0008">${v?glyphs[v.toLowerCase()]:''}</button>`;}).join('')}
     </div>${over?'<button class="btn green" onclick="playChess()">العب مرة ثانية</button>':''}
     <div id="botGameChat" style="text-align:right;margin-top:18px">${botChatHtml()}</div></div>`;
    document.querySelectorAll('.chessSq').forEach(b=>b.onclick=()=>{
      if(over)return;const i=+b.dataset.i;
      if(selected!==null&&legal.some(x=>x.from===selected&&x.to===i)){
        const m=legal.find(x=>x.from===selected&&x.to===i);selected=null;
        if(apply(m)==='k'){over=true;msg='فزت — أسرت ملك البوت 🏆';gameReward();return draw();}
        const botMoves=clientChessMoves(board,1);
        if(!botMoves.length){over=true;msg='تعادل — البوت ما عنده حركة';return draw();}
        const caps=botMoves.filter(x=>x.capture),pool=caps.length&&Math.random()<(botLevel==='easy'?0.2:0.8)?caps:botMoves;
        const bm=pool[Math.floor(Math.random()*pool.length)];
        if(apply(bm)==='K'){over=true;msg='خسرت — البوت أسر ملكك';return draw();}
        if(!clientChessMoves(board,0).length){over=true;msg='تعادل — ما عندك حركة';return draw();}
        msg='دورك';return draw();
      }
      if(legal.some(x=>x.from===i)){selected=i;draw();}
    });
  }
  draw();
}
function playCheckers(){
  // player: p/P at bottom, cpu: c/C at top. Captures mandatory, multi-jumps, kings move one diagonal any direction.
 let board=Array.from({length:8},()=>Array(8).fill('')),selected=null,over=false,msg='دورك — أنت ، الأكل إجباري إذا توفر';
  for(let r=0;r<3;r++)for(let c=0;c<8;c++)if((r+c)%2)board[r][c]='c';
  for(let r=5;r<8;r++)for(let c=0;c<8;c++)if((r+c)%2)board[r][c]='p';
  const mine=v=>v==='p'||v==='P', cpu=v=>v==='c'||v==='C';
  function movesFor(r,c,onlyCaptures=false){
    const v=board[r][c];if(!v)return[];
    const dirs=(v==='P'||v==='C')?[[-1,-1],[-1,1],[1,-1],[1,1]]:(mine(v)?[[-1,-1],[-1,1]]:[[1,-1],[1,1]]);
    const caps=[],steps=[];
    for(const[dr,dc]of dirs){
      const r1=r+dr,c1=c+dc,r2=r+2*dr,c2=c+2*dc;
      if(r1>=0&&r1<8&&c1>=0&&c1<8&&!board[r1][c1])steps.push({from:[r,c],to:[r1,c1]});
      if(r2>=0&&r2<8&&c2>=0&&c2<8&&board[r1]&&board[r1][c1]&&mine(board[r1][c1])!==mine(v)&&!board[r2][c2])
        caps.push({from:[r,c],to:[r2,c2],capture:[r1,c1]});
    }
    return onlyCaptures?caps:(caps.length?caps:steps);
  }
  function allMoves(isPlayer){
    let caps=[],steps=[];
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){
      const v=board[r][c];if(!v||mine(v)!==isPlayer)continue;
      const ms=movesFor(r,c);ms.forEach(m=>(m.capture?caps:steps).push(m));
    }
    return caps.length?caps:steps;
  }
  function apply(m){
    const[fr,fc]=m.from,[tr,tc]=m.to;let v=board[fr][fc];board[fr][fc]='';
    if(m.capture)board[m.capture[0]][m.capture[1]]='';
    if(v==='p'&&tr===0)v='P';if(v==='c'&&tr===7)v='C';
    board[tr][tc]=v;return v;
  }
  function counts(){let a=0,b=0;board.flat().forEach(v=>{if(mine(v))a++;if(cpu(v))b++;});return[a,b];}
  function finish(){
    const[a,b]=counts();
  if(!b||!allMoves(false).length){over=true;msg='فزت في الداما ';gameReward();return true;}
  if(!a||!allMoves(true).length){over=true;msg='خسرت في الداما ';return true;}
    return false;
  }
  function cpuTurn(){
    if(finish())return draw();
    let moves=allMoves(false);
    let m=moves[Math.floor(Math.random()*moves.length)];
    apply(m);
    while(m.capture){
      const more=movesFor(m.to[0],m.to[1],true);
      if(!more.length)break;
      m=more[Math.floor(Math.random()*more.length)];apply(m);
    }
  msg='دورك — أنت ';finish();draw();
  }
  function draw(){
    const legal=over?[]:allMoves(true);
    const hints=selected?legal.filter(m=>m.from[0]===selected[0]&&m.from[1]===selected[1]):[];
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px"><button class="btn" onclick="openGameLobby(currentGame||'xo',true)">‹ لوبي اللعبة</button>
    <h2 style="text-align:center;margin:14px 0 4px">${gameDisplayName('checkers')} ${icon('checkers',20)}</h2>
    <p class="muted" style="text-align:center">${msg}<br>قطعك ${counts()[0]} • قطع البوت ${counts()[1]}</p>
    <div class="checkers">${board.map((row,r)=>row.map((v,c)=>{
      const hint=hints.some(m=>m.to[0]===r&&m.to[1]===c);
      const piece=v==='p'?'<span class="piece-dot piece-white" style="width:26px;height:26px"></span>':v==='P'?icon('crown',24):v==='c'?'<span class="piece-dot piece-black" style="width:26px;height:26px"></span>':v==='C'?icon('crown',24):'';
      return `<button class="${(r+c)%2?'dark':'light'} ${selected&&selected[0]===r&&selected[1]===c?'sel':''} ${hint?'hint':''}" onclick="checkersTap(${r},${c})">${piece}</button>`;
    }).join('')).join('')}</div>
    <div style="text-align:center"><button class="btn primary" onclick="playCheckers()">لعبة جديدة ضد البوت</button></div><div id="botGameChat">${botChatHtml()}</div></div>`;
  }
  window.checkersTap=(r,c)=>{
    if(over)return;
    const legal=allMoves(true);
    if(selected){
      const m=legal.find(x=>x.from[0]===selected[0]&&x.from[1]===selected[1]&&x.to[0]===r&&x.to[1]===c);
      if(m){
        apply(m);
    if(m.capture&&movesFor(r,c,true).length){selected=[r,c];msg='أكل متسلسل! كمل الأكل بنفس القطعة';draw();return;}
    selected=null;if(finish())return draw();msg='البوت يفكر…';draw();setTimeout(cpuTurn,450);return;
      }
    }
  if(mine(board[r][c])&&legal.some(m=>m.from[0]===r&&m.from[1]===c)){selected=[r,c];msg='اختر الخانة الخضراء';}
    else{selected=null;msg=legal.some(m=>m.capture)?'عندك أكل إجباري، اختر قطعة تقدر تأكل':'اختر قطعة بيضاء تقدر تتحرك';}
    draw();
  };
  draw();
}
function playCrazyEights(){
  const suits=['♠','♥','♦','♣'],ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  let deck=suits.flatMap(s=>ranks.map(r=>({s,r}))).sort(()=>Math.random()-.5);
 let player=deck.splice(0,7),cpu=deck.splice(0,7),discard=[deck.pop()],activeSuit=discard[0].s,over=false,msg='طابِق النوع أو الرقم، والـ8 تغيّر النوع',pendingEight=null;
  const top=()=>discard[discard.length-1];
  const playable=card=>card.r==='8'||card.s===activeSuit||card.r===top().r;
  function ensureDeck(){
    if(deck.length)return true;
    if(discard.length<=1)return false;
    const t=discard.pop();deck=discard.sort(()=>Math.random()-.5);discard=[t];return true;
  }
  function cpuTurn(){
    if(over)return;
    let i=cpu.findIndex(playable);
    if(i<0&&ensureDeck()){cpu.push(deck.pop());i=cpu.findIndex(playable);}
    if(i>=0){
      const card=cpu.splice(i,1)[0];discard.push(card);
      activeSuit=card.r==='8'?suits[Math.floor(Math.random()*4)]:card.s;
      msg=`البوت لعب ${card.r}${card.s}${card.r==='8'?' وغيّر النوع إلى '+activeSuit:''}`;
  }else msg='البوت ما عنده لعبة، دورك';
  if(!cpu.length){over=true;msg='البوت خلّص بطاقاته، خسرت ';}
    draw();
  }
  function cardHtml(card,i,clickable){
    const red=card.s==='♥'||card.s==='♦';
    return `<button class="playing-card ${red?'red':''}" ${clickable?`onclick="crazyPlay(${i})" ${playable(card)?'':'disabled'}`:'disabled'}><span>${card.r}</span><span style="font-size:calc(22px*var(--fs,1))">${card.s}</span></button>`;
  }
  function draw(){
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px"><button class="btn" onclick="openGameLobby(currentGame||'xo',true)">‹ لوبي اللعبة</button>
    <h2 style="text-align:center;margin:14px 0 4px">${gameDisplayName('crazy')} ${icon('cards',20)}</h2>
    <p class="muted" style="text-align:center">${msg}</p>
    <div class="card" style="text-align:center;margin-top:12px">
      <div class="muted">بطاقات البوت: ${cpu.length} ${icon('card-back',18)}</div>
      <div style="margin:14px 0">${cardHtml(top(),-1,false)}</div>
      <div>النوع الحالي: <b style="font-size:calc(20px*var(--fs,1))">${activeSuit}</b> • في الرزمة: ${deck.length}</div>
      ${pendingEight!==null?`<div style="margin-top:12px"><b>اختر النوع الجديد:</b><div class="row" style="justify-content:center;margin-top:8px">
        ${suits.map(s=>`<button class="btn primary" onclick="crazySuit('${s}')">${s}</button>`).join('')}</div></div>`:''}
    </div>
    <h3 style="text-align:center;margin:12px 0 8px">بطاقاتك (${player.length})</h3>
    <div style="display:flex;gap:7px;flex-wrap:wrap;justify-content:center">${player.map((c,i)=>cardHtml(c,i,!over&&pendingEight===null)).join('')}</div>
    <div class="row" style="justify-content:center;margin-top:16px">
      <button class="btn" onclick="crazyDraw()" ${over||pendingEight!==null?'disabled':''}>اسحب بطاقة</button>
      <button class="btn primary" onclick="playCrazyEights()">لعبة جديدة ضد البوت</button></div><div id="botGameChat">${botChatHtml()}</div></div>`;
  }
  window.crazyPlay=i=>{
    if(over||pendingEight!==null||!playable(player[i]))return;
  if(player[i].r==='8'){pendingEight=i;msg='اختر نوعًا جديدًا';draw();return;}
    const card=player.splice(i,1)[0];discard.push(card);activeSuit=card.s;
  if(!player.length){over=true;msg='خلّصت بطاقاتك، فزت ';gameReward();draw();return;}
  msg='البوت يفكر…';draw();setTimeout(cpuTurn,500);
  };
  window.crazySuit=suit=>{
    const card=player.splice(pendingEight,1)[0];pendingEight=null;discard.push(card);activeSuit=suit;
  if(!player.length){over=true;msg='خلّصت بطاقاتك، فزت ';gameReward();draw();return;}
  msg='غيّرت النوع إلى '+suit+'، البوت يفكر…';draw();setTimeout(cpuTurn,500);
  };
  window.crazyDraw=()=>{
    if(over||pendingEight!==null)return;
  if(!ensureDeck()){msg='خلصت الرزمة';draw();return;}
  player.push(deck.pop());msg='سحبت بطاقة، دور البوت';draw();setTimeout(cpuTurn,500);
  };
  draw();
}
async function gameReward(){try{const d=await post('/api/games/reward',{communityId:gameComm?gameComm.id:null});me.coins=d.coins;toast('ربحت 5 عملات ');}catch(e){}}
function playXO(){
  let board=Array(9).fill(''),over=false;
  const win=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const winner=b=>{for(const w of win)if(b[w[0]]&&b[w[0]]===b[w[1]]&&b[w[1]]===b[w[2]])return b[w[0]];return b.every(x=>x)?'draw':'';};
  function draw(msg){
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px"><button class="btn" onclick="openGameLobby(currentGame||'xo',true)">‹ لوبي اللعبة</button>
    <h2 style="text-align:center;margin:14px 0 4px">${gameDisplayName('xo')} ${icon('xo',20)}</h2><p class="muted" style="text-align:center">${msg||'دورك — أنت X'}</p>
    <div class="xo">${board.map((v,i)=>`<button onclick="xoMove(${i})" style="color:${v==='X'?'#2ea6ff':'#ff6fae'}">${v}</button>`).join('')}</div>
    <div style="text-align:center"><button class="btn primary" onclick="playXO()">لعبة جديدة ضد البوت</button></div><div id="botGameChat">${botChatHtml()}</div></div>`;
  }
  window.xoMove=i=>{
    if(over||board[i])return;board[i]='X';
    let w=winner(board);
    if(!w){
      const empty=board.map((v,j)=>v?'':j).filter(x=>x!=='');
      let move=botLevel==='easy'&&Math.random()<0.6?undefined:empty.find(j=>{const b=[...board];b[j]='O';return winner(b)==='O';});
      if(move===undefined)move=empty.find(j=>{const b=[...board];b[j]='X';return winner(b)==='X';});
      if(move===undefined)move=empty[Math.floor(Math.random()*empty.length)];
      board[move]='O';w=winner(board);
    }
    if(w){over=true;draw(w==='draw'?'تعادل!':w==='X'?'فزت':'خسرت');if(w==='X')gameReward();}
    else draw();
  };
  draw();
}
function playMemory(){
  const icons=['palm','star','moon','coffee','ball','gamepad','gem','crown'];
  let cards=[...icons,...icons].sort(()=>Math.random()-.5).map((ic,i)=>({ic,open:false,done:false}));
  let first=null,lock=false,matched=0;
  function draw(){
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px"><button class="btn" onclick="openGameLobby(currentGame||'xo',true)">‹ لوبي اللعبة</button>
    <h2 style="text-align:center;margin:14px 0 4px">${gameDisplayName('memory')} ${icon('cards',18)}</h2>
    <p class="muted" style="text-align:center">طابِق ${matched} من ${icons.length} أزواج</p>
    <div class="mem">${cards.map((c,i)=>`<button class="${c.open||c.done?'open':''}" onclick="memFlip(${i})">${c.open||c.done?icon(c.ic,32):'؟'}</button>`).join('')}</div>
    <div style="text-align:center"><button class="btn primary" onclick="playMemory()">لعبة جديدة ضد البوت</button></div><div id="botGameChat">${botChatHtml()}</div></div>`;
  }
  window.memFlip=i=>{
    if(lock||cards[i].open||cards[i].done)return;cards[i].open=true;
    if(first===null){first=i;draw();return;}
    if(cards[first].ic===cards[i].ic){cards[first].done=cards[i].done=true;matched++;first=null;draw();
   if(matched===icons.length){toast('أنهيت اللعبة ');gameReward();}}
    else{lock=true;draw();setTimeout(()=>{cards[first].open=cards[i].open=false;first=null;lock=false;draw();},750);}
  };
  draw();
}
function playDice(){
  view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px;text-align:center"><button class="btn" onclick="openGameLobby(currentGame||'dice',true)" style="float:inline-start">‹ لوبي اللعبة</button>
   <h2 style="margin:34px 0 6px">${gameDisplayName('dice')} ${icon('dice',18)}</h2><p class="muted">اختر رقمًا ثم ارمِ النرد</p>
   <div id="diceFace" style="margin:18px 0">${icon('dice',64)}</div>
   <div class="row" style="justify-content:center;gap:8px">${[1,2,3,4,5,6].map(n=>`<button class="btn dicePick" data-n="${n}">${n}</button>`).join('')}</div>
   <p id="diceMsg" class="muted" style="margin-top:16px"></p><div id="botGameChat" style="text-align:right">${botChatHtml()}</div></div>`;
  let pick=0;
  document.querySelectorAll('.dicePick').forEach(b=>b.onclick=()=>{
    pick=+b.dataset.n;
    document.querySelectorAll('.dicePick').forEach(x=>x.classList.toggle('primary',x===b));
    let n=0;
  const iv=setInterval(()=>{$('#diceFace').innerHTML=diceFace(1+Math.floor(Math.random()*6),88);if(++n>9){clearInterval(iv);
      const roll=1+Math.floor(Math.random()*6);$('#diceFace').innerHTML=diceFace(roll,88);
   $('#diceMsg').textContent=roll===pick?'صح! فزت ':'طلع '+roll+' — حاول مرة ثانية';
      if(roll===pick)gameReward();}},70);
  });
}
function playConnect(){
  const R=6,C=7;let board=Array.from({length:R},()=>Array(C).fill(0)),over=false;
  function drop(col,who){for(let r=R-1;r>=0;r--)if(!board[r][col]){board[r][col]=who;return r;}return -1;}
  function won(who){for(let r=0;r<R;r++)for(let c=0;c<C;c++){
    for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){
      let ok=true;for(let k=0;k<4;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=R||cc<0||cc>=C||board[rr][cc]!==who){ok=false;break;}}
      if(ok)return true;}}return false;}
  function draw(msg){
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px"><button class="btn" onclick="openGameLobby(currentGame||'xo',true)">‹ لوبي اللعبة</button>
    <h2 style="text-align:center;margin:14px 0 4px">${gameDisplayName('connect')} ${icon('connect',20)}</h2>
    <p class="muted" style="text-align:center">${msg||'دورك — اضغط عمودًا'}</p>
    <div style="display:grid;grid-template-columns:repeat(7,min(44px,calc((100vw - 74px)/7)));gap:5px;justify-content:center;margin:14px 0;background:#1d4ed8;padding:10px;border-radius:8px;width:fit-content;margin-inline:auto">
    ${board.flatMap((row,r)=>row.map((v,c)=>`<button onclick="connMove(${c})" style="width:100%;aspect-ratio:1;border-radius:50%;background:${v===1?'#e5484d':v===2?'#f5d90a':'#120d2e'}"></button>`)).join('')}
    </div><div style="text-align:center"><button class="btn primary" onclick="playConnect()">لعبة جديدة ضد البوت</button></div><div id="botGameChat">${botChatHtml()}</div></div>`;
  }
  window.connMove=c=>{
    if(over||drop(c,1)<0)return;
    if(won(1)){over=true;draw('فزت');gameReward();return;}
    const cols=[...Array(C).keys()].filter(x=>board[0][x]===0);
    if(!cols.length){over=true;draw('تعادل');return;}
    let pickCol=cols[Math.floor(Math.random()*cols.length)];
    if(botLevel!=='easy'){
      const sim=(c,who)=>{const r=drop(c,who);const w=r>=0&&won(who);if(r>=0)board[r][c]=0;return w;};
      pickCol=cols.find(c=>sim(c,2))??cols.find(c=>sim(c,1))??pickCol;
    }
    drop(pickCol,2);
    if(won(2)){over=true;draw('خسرت');return;}
    draw();
  };
  draw();
}
/* ---------- My Wallet ---------- */
window.__gamesChunk={openCommunityGames,renderGames,openGameLobby,renderGameLobby,acceptGameInvite,rejectGameInvite,openGameMatch,startBotGame};
