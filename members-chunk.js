/* members chunk: lazy-loaded by app.js on first use. */
function amJoinedLabel(m){
  const t=+m.joinedAt||0;if(!t)return '';
  const days=Math.floor((Date.now()-t)/864e5);
  if(days<=0)return L('انضم اليوم','Joined today','Se unió hoy');
  if(days===1)return L('انضم أمس','Joined yesterday','Se unió ayer');
  if(days===2)return L('انضم قبل يومين','Joined 2 days ago','Se unió hace 2 días');
  if(days<7)return L('انضم قبل '+days+' أيام','Joined '+days+' days ago','Se unió hace '+days+' días');
  if(days<14)return L('انضم قبل أسبوع','Joined a week ago','Se unió hace una semana');
  if(days<30){const w=Math.floor(days/7);return L('انضم قبل '+w+' أسابيع','Joined '+w+' weeks ago','Se unió hace '+w+' semanas');}
  if(days<365){const mo=Math.max(1,Math.floor(days/30));return mo===1?L('انضم قبل شهر','Joined a month ago','Se unió hace un mes'):L('انضم قبل '+mo+' أشهر','Joined '+mo+' months ago','Se unió hace '+mo+' meses');}
  const y=Math.floor(days/365);
  return y===1?L('انضم قبل سنة','Joined a year ago','Se unió hace un año'):y===2?L('انضم قبل سنتين','Joined 2 years ago','Se unió hace 2 años'):L('انضم قبل '+y+' سنوات','Joined '+y+' years ago','Se unió hace '+y+' años');
}
function amFollowHtml(m){
  if(me&&m.id===me.id)return `<span class="am-self">${L('أنت','You','Tú')}</span>`;
  if(m.isFollowing)return `<button type="button" class="am-followed" aria-label="${L('إلغاء المتابعة','Unfollow','Dejar de seguir')}" title="${L('إلغاء المتابعة','Unfollow','Dejar de seguir')}" onclick="event.stopPropagation();amToggleFollow(${m.id},this)">${icon('check',27)}</button>`;
  return `<button type="button" class="am-follow" onclick="event.stopPropagation();amToggleFollow(${m.id},this)">+ ${L('متابعة','Follow','Seguir')}</button>`;
}
async function amToggleFollow(uid,btn){
  if(!allMembersState||btn.disabled)return;
  btn.disabled=true;
  try{
    await toggleFollow(uid,allMembersState.cid);
    const d=allMembersState.data;
    [...(d.leaders||[]),...(d.curators||[]),...(d.members||[])].forEach(m=>{if(m.id===uid)m.isFollowing=!m.isFollowing;});
    const m=[...(d.leaders||[]),...(d.curators||[]),...(d.members||[])].find(x=>x.id===uid);
    if(m&&btn.parentNode){const tmp=document.createElement('span');tmp.innerHTML=amFollowHtml(m);btn.replaceWith(tmp.firstChild);}
    myChatsCache=null;
  }catch(e){toast(e.message);btn.disabled=false;}
}
function amRowHtml(m,cid,sub){
  const nm=memberDisplayName(m);
  const go=cid?`openMemberProfile(${cid},${m.id})`:`openGlobalProfile(${m.id})`;
  const search=((m.localName||'')+' '+(m.name||'')+' '+(m.username||'')).toLowerCase();
  return `<div class="am-row" role="button" tabindex="0" data-am-search="${esc(search)}" aria-label="${esc(nm)}"
    onclick="${go}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${go}}">
    ${avatar(m,46)}
    <span class="am-main"><span class="am-name-line"><b style="color:${esc(displayNameColor(m))};${styleCss(m.nameStyle)};${effectCss(m.effect)}">${nameTextHtml(m,nm)}</b>${goldCheck(m)}${lvBadge(m.level,20)}</span>
    ${sub?`<span class="am-sub">${esc(sub)}</span>`:''}</span>
    ${amFollowHtml(m)}</div>`;
}
function amSectionHtml(title,rows){
  if(!rows.length)return '';
  return `<div class="am-sec-wrap"><div class="am-sec">${title}</div>${rows.join('')}</div>`;
}
function toggleAllMembersSearch(){
  const box=document.getElementById('amSearchBox');if(!box)return;
  box.classList.toggle('open');
  if(box.classList.contains('open')){const inp=document.getElementById('amSearch');if(inp)inp.focus();}
  else{const inp=document.getElementById('amSearch');if(inp){inp.value='';filterAllMembers('',true);}}
}
function filterAllMembers(q,immediate=false){
  const seq=++amFilterSeq;
  clearTimeout(amFilterTimer);
  if(!immediate&&String(q||'').trim()){
    amFilterTimer=setTimeout(()=>{if(seq===amFilterSeq)filterAllMembers(q,true);},140);
    return;
  }
  q=String(q||'').trim().toLowerCase();
  document.querySelectorAll('.am-sec-wrap').forEach(sec=>{
    let any=false;
    sec.querySelectorAll('.am-row').forEach(row=>{
      const show=!q||(row.dataset.amSearch||'').includes(q);
      row.style.display=show?'':'none';if(show)any=true;
    });
    sec.style.display=any?'':'none';
  });
  const empty=document.getElementById('amNoResults');
  if(empty)empty.style.display=q&&![...document.querySelectorAll('.am-row')].some(r=>r.style.display!=='none')?'':'none';
}
async function openAllMembers(cid=null){
  clearTimers();
  const req=++allMembersReqSeq;
  let d;
  try{d=await api(cid?`/api/communities/${cid}/recent-members`:'/api/recent-members');}
  catch(e){if(req===allMembersReqSeq)toast(e.message);return;}
  if(req!==allMembersReqSeq)return;
  allMembersState={cid:cid||null,data:d};
  recordScreen({type:'allMembers',cid:cid||null});
  syncGlobalNav();
  const c=d.community||null;
  const canInvite=!!(cid&&c&&c.slug&&(c.invitePermission!=='leaders'||leaderPowers(c)));
  const noteOf=m=>((m.noteLocal&&m.noteLocal.text)||(m.note&&m.note.text)||'');
  const memberSub=m=>[amJoinedLabel(m),(!cid&&m.communityName)?m.communityName:''].filter(Boolean).join(' • ');
  view.innerHTML=`<div class="am-page">
   <div class="am-head"><button type="button" class="am-iconbtn" aria-label="${L('رجوع','Back','Volver')}" onclick="navBack()">${icon('back',24)}</button>
    <h2>${L('الأعضاء','Members','Miembros')}</h2>
    <button type="button" class="am-iconbtn" aria-label="${L('بحث','Search','Buscar')}" onclick="toggleAllMembersSearch()">${icon('search',24)}</button></div>
   ${canInvite?`<button type="button" class="am-invite" onclick="shareComm(${jsArg(c.slug)})">${icon('users',22)}+ ${L('دعوة الأعضاء','Invite members','Invitar miembros')}</button>`:''}
   <div class="am-search" id="amSearchBox"><span class="am-search-ic">${icon('search',18)}</span><input id="amSearch" type="search" placeholder="${L('ابحث عن عضو…','Search members…','Buscar miembros…')}" oninput="filterAllMembers(this.value)" autocomplete="off"></div>
   ${amSectionHtml(L('القادة','Leaders','Líderes'),(d.leaders||[]).map(m=>amRowHtml(m,cid,noteOf(m))))}
   ${amSectionHtml(L('المنسقون','Curators','Curadores'),(d.curators||[]).map(m=>amRowHtml(m,cid,noteOf(m))))}
   ${amSectionHtml(cid?L('أعضاء المنتدى من الأحدث للأقدم','Forum members, newest to oldest','Miembros del foro, del más nuevo al más antiguo'):L('الأعضاء من الأحدث للأقدم','Members, newest to oldest','Miembros, del más nuevo al más antiguo'),(d.members||[]).map(m=>amRowHtml(m,cid,memberSub(m))))}
   ${!(d.total)?`<div class="am-empty">${L('لا أعضاء بعد','No members yet','Aún no hay miembros')}</div>`:''}
   <div class="am-empty" id="amNoResults" style="display:none">${L('لا نتائج مطابقة لبحثك','No results match your search','Sin resultados para tu búsqueda')}</div>
  </div>`;
  window.scrollTo(0,0);
}
async function openRecentMembers(cid=null){return openAllMembers(cid);}
async function openOnlineMembers(cid){
  const d=await api(`/api/communities/${cid}/online`);
  openSheet(`<div class="online-sheet"><h3>${icon('users',20)} ${L('الأعضاء المتصلون','Members online')} (${d.online.length})</h3>
   ${d.online.map(m=>`<button class="mrow" onclick="closeSheet();openMemberProfile(${cid},${m.id})"><span class="online-ava">${avatar(m,44,'',{frame:true})}</span><span class="grow">${nameHtml(m,m.level)}</span>${icon('chev',18)}</button>`).join('')||`<p class="muted">${L('لا أحد متصل الآن','No one online now')}</p>`}
   <button class="btn block" style="margin-top:12px" onclick="openOnline(${cid})">${L('رجوع','Back')}</button></div>`,'online-now-sheet',false);
}
async function openLiveChatting(cid){
  const d=await api(`/api/communities/${cid}/online`);
  openSheet(`<div class="online-sheet"><h3>${icon('broadcast',20)} Live Chatting (${d.liveChatting.length})</h3>
   ${d.liveChatting.map(m=>`<button class="mrow" onclick="closeSheet();openMemberProfile(${cid},${m.id})"><span class="online-ava">${avatar(m,44,'',{frame:true})}</span><span class="grow">${nameHtml(m,m.level)}</span>${icon('chev',18)}</button>`).join('')||`<p class="muted">${L('لا غرف مباشرة الآن','No live rooms now')}</p>`}
   <button class="btn block" style="margin-top:12px" onclick="openOnline(${cid})">${L('رجوع','Back')}</button></div>`,'online-now-sheet',false);
}
async function openOnline(cid){
  const d=await api(`/api/communities/${cid}/online`);
  /* Members list: no separate agent section — the agent is merged into
     Leaders, always first; under leaders/curators only the note shows —
     titles never appear in this list (owner request). */
  /* Leader/curator rows: slightly bigger avatar, then name+level side by side
     as one unit beside the avatar (never centered) — no rank name written (owner request). */
  const row=(m,extra='',lg=false)=>{const note=lg?((m.noteLocal&&m.noteLocal.text)||(m.note&&m.note.text)||''):'';const nameLine=lg?`<span class="role-name-line"><b class="role-name" style="color:${esc(displayNameColor(m))};${styleCss(m.nameStyle)};${effectCss(m.effect)}">${nameTextHtml(m)}</b>${goldCheck(m)}${m.level?lvBadge(m.level):''}${leftCommunityHtml(m)}</span>`:nameHtml(m,m.level);return `<button class="mrow${lg?' mrow-lg':''}" onclick="closeSheet();openMemberProfile(${cid},${m.id})"><span class="online-ava">${avatar(m,lg?44:40)}</span>
    <span class="grow">${nameLine}${note?`<span class="muted role-note">${esc(note)}</span>`:''}</span>${extra}</button>`;};
  openSheet(`<div class="online-sheet"><h3>${L('وش يصير الآن','What’s happening now!')}</h3>
   <div class="row"><b class="grow"><span style="color:#22c55e">●</span> ${L('الأعضاء المتصلون','Members online')} (${d.online.length})</b><button class="muted" style="font-weight:800;padding:6px 2px" onclick="openOnlineMembers(${cid})">${L('عرض الكل','See All')}</button></div>
   <div class="online-strip">${d.online.map(m=>`<div class="online-cell" onclick="closeSheet();openMemberProfile(${cid},${m.id})"><div class="online-ava">${avatar(m,44,'',{frame:true})}</div><div class="online-name"><span class="nm">${nameTextHtml(m)}</span>${lvBadge(m.level,16)}</div></div>`).join('')||'<p class="muted">لا أحد متصل الآن</p>'}</div>
   <button type="button" class="big-card" style="background:linear-gradient(135deg,#1d7fd6,#155e9e)" onclick="openChattingNow(${cid})">
     <div class="row"><b class="grow">${icon('chat',17)} ${L('يدردشون الآن','Chatting')}</b><span>${d.chatting.length} ${L('أعضاء','members')}</span><span class="chev">${icon('chev',18)}</span></div>
     <div class="avatars-over" style="margin-top:9px">${d.chatting.slice(0,8).map(m=>avatar(m,34)).join('')||`<span class="muted" style="color:#dff2ff">${L('ما فيه أحد يدردش الحين','No one is chatting right now')}</span>`}</div></button>
   <button type="button" class="big-card" style="background:linear-gradient(135deg,#7c3aed,#5b21b6);border:1.5px solid #f5d90a" onclick="openViewingNow(${cid})">
     <div class="row"><b class="grow">${icon('eye',17)} ${L('يشوفون منشورات الآن','Viewing posts now')}</b><span class="new-badge">${L('جديد','New')}</span><span>${(d.viewing||[]).length} ${L('أعضاء','members')}</span><span class="chev">${icon('chev',18)}</span></div>
     <div class="avatars-over" style="margin-top:9px">${(d.viewing||[]).slice(0,8).map(m=>avatar(m,34)).join('')||`<span class="muted" style="color:#ede9fe">${L('ما فيه أحد يشوف منشورات الحين','No one is viewing posts right now')}</span>`}</div></button>
   <button type="button" class="big-card" style="background:linear-gradient(135deg,#16a34a,#15803d);width:100%;text-align:start" onclick="openLiveChatting(${cid})">
     <div class="row"><b class="grow">Live Chatting</b><span>${d.liveChatting.length} members</span><span class="chev">${icon('chev',18)}</span></div>
     <div class="avatars-over" style="margin-top:9px">${d.liveChatting.slice(0,8).map(m=>avatar(m,34)).join('')||'<span class="muted" style="color:#dcfce7">لا غرف مباشرة الآن</span>'}</div></button>
   <div class="row" style="margin-top:8px"><b class="grow">All Members</b><span class="muted">${d.all.length}</span></div>
   ${(d.featured||[]).length?`<div class="sec-bar" style="background:#f59e0b22;color:#fbbf24">★ ${L('المميّزون','Featured')}</div>
   <div class="featured-members">${d.featured.map(m=>`<div class="featured-cell" onclick="closeSheet();openMemberProfile(${cid},${m.id})"><span class="fava">${avatar(m,48,'',{frame:true})}</span><div class="featured-name"><span>${nameTextHtml(m)}</span>${lvBadge(m.level,16)}</div></div>`).join('')}</div>`:''}
   <div class="sec-bar">${L('القادة','Leaders')}</div>${[...(d.agents||[]),...(d.leaders||[])].map(m=>row(m,'',true)).join('')||'<p class="muted">—</p>'}
   <div class="sec-bar">${L('المنسقون','Curators')}</div>${(d.curators||[]).map(m=>row(m,'',true)).join('')||`<p class="muted">${L('لا منسقين بعد','No curators yet')}</p>`}
   <div class="sec-bar">${L('انضموا مؤخرًا','Recently Joined')}</div>${(d.recent||[]).map(m=>row(m)).join('')}</div>`,'online-now-sheet',false);
  $('#sheet').dataset.dragDismiss='1';
}
/* «يدردشون الآن» (approved preview): from the online strip's blue
   card — members-chatting strip, then every chat cover full width
   with its online count and faces on the cover from outside; the
   empty chat shows «ما فيه أحد الحين». Refreshes while open. */
function chattingNowHtml(cid,d){
  const c=d.community||{id:cid};
  return `<div class="chatting-head"><button type="button" aria-label="${L('رجوع','Back')}" onclick="openOnline(${cid})">${icon('back',22)}</button>
    <div class="ttl">${icon('chat',20)} ${L('يدردشون الآن','Chatting')}</div><span style="width:30px"></span></div>
   <div class="chatting-strip"><b>${icon('chat',15)} ${L('أعضاء يدردشون','Members chatting')} (${d.chatting.length})</b>
    <div class="online-strip">${d.chatting.map(m=>`<div class="online-cell" onclick="closeSheet();openMemberProfile(${cid},${m.id})"><div class="online-ava">${avatar(m,44,'',{frame:true})}</div><div class="online-name"><span class="nm">${nameTextHtml(m)}</span>${lvBadge(m.level,16)}</div></div>`).join('')||`<p style="margin:6px 0 10px">${L('ما فيه أحد يدردش الحين','No one is chatting right now')}</p>`}</div></div>
   <div class="chatting-rooms">${(d.rooms||[]).map(r=>roomCard(r,c,{tall:true,emptyLabel:true,closeFirst:true})).join('')||`<div class="card muted">${L('لا دردشات في هذا المجتمع بعد','No chats in this community yet')}</div>`}</div>`;
}
async function openChattingNow(cid){
  const d=await api(`/api/communities/${cid}/online`);
  openSheet(`<div id="chattingNowSheet">${chattingNowHtml(cid,d)}</div>`,'online-now-sheet',false);
  clearInterval(window.__chattingNowTimer);
  window.__chattingNowTimer=setInterval(async()=>{
    const el=document.getElementById('chattingNowSheet');
    if(!el||!$('#sheetWrap').classList.contains('open')){clearInterval(window.__chattingNowTimer);return;}
    if(document.hidden)return;
    try{const nd=await api(`/api/communities/${cid}/online`,{fresh:true});
      const cur=document.getElementById('chattingNowSheet');
      if(cur&&$('#sheetWrap').classList.contains('open'))cur.innerHTML=chattingNowHtml(cid,nd);
    }catch(e){}
  },15000);
}
/* «يشوفون منشورات الآن» (approved preview): from the online strip's
   purple card — members-viewing strip, then post cards with how many
   are on each post right now and their faces; the quiet post shows
   «ما فيه أحد الحين». Tapping a post opens it. Refreshes while open. */
function viewingPostCard(p,cid){
  const n=+p.viewingNow||0,faces=p.viewingAvatars||[];
  const hues=[['#7c3aed','#241a52'],['#0e7490','#164e63'],['#be185d','#500724'],['#b45309','#451a03'],['#15803d','#052e16']];
  const g=hues[Math.abs(+p.id||0)%hues.length];
  const capsule=n?`<span class="room-online-capsule"><span class="comm-active-dot"></span>${L('يشوفونه الآن','viewing now')} ${n}</span>`
    :`<span class="room-online-none">${L('ما فيه أحد الحين','No one here now')}</span>`;
  const facesHtml=n?`<span class="room-online-avatars">${n>3?`<span class="room-online-more">+${n-3}</span>`:''}${faces.slice(0,3).map(a=>avatar(a,24)).join('')}</span>`:'';
  return `<div class="post-online-card" onclick="closeSheet();openPostPage(${p.id},${cid})">
   <div class="post-online-cover" style="${p.cover?`background-image:linear-gradient(180deg,#00000033,transparent 45%,#00000066),url(${esc(p.cover)});background-size:cover;background-position:center`:`background:linear-gradient(150deg,${g[0]},${g[1]})`}">
    <div><div class="post-online-title">${esc(p.title||p.body||L('منشور','Post'))}</div>
    ${p.author?`<div class="post-online-author">${avatar(p.author,24)}<span>${nameTextHtml(p.author)}</span></div>`:''}</div>
    <div class="post-online-bottom">${capsule}${facesHtml}</div></div></div>`;
}
function viewingNowHtml(cid,d){
  return `<div class="viewing-head"><button type="button" aria-label="${L('رجوع','Back')}" onclick="openOnline(${cid})">${icon('back',22)}</button>
    <div class="ttl">${icon('eye',20)} ${L('يشوفون منشورات الآن','Viewing posts now')}</div><span style="width:30px"></span></div>
   <div class="viewing-strip"><b>${icon('eye',15)} ${L('أعضاء يشوفون','Members viewing')} (${(d.viewing||[]).length})</b>
    <div class="online-strip">${(d.viewing||[]).map(m=>`<div class="online-cell" onclick="closeSheet();openMemberProfile(${cid},${m.id})"><div class="online-ava">${avatar(m,44,'',{frame:true})}</div><div class="online-name"><span class="nm">${nameTextHtml(m)}</span>${lvBadge(m.level,16)}</div></div>`).join('')||`<p style="margin:6px 0 10px">${L('ما فيه أحد يشوف منشورات الحين','No one is viewing posts right now')}</p>`}</div></div>
   <div class="viewing-posts">${(d.viewingPosts||[]).map(p=>viewingPostCard(p,cid)).join('')||`<div class="card muted">${L('لا منشورات في هذا المجتمع بعد','No posts in this community yet')}</div>`}</div>`;
}
async function openViewingNow(cid){
  const d=await api(`/api/communities/${cid}/online`);
  openSheet(`<div id="viewingNowSheet">${viewingNowHtml(cid,d)}</div>`,'online-now-sheet',false);
  clearInterval(window.__viewingNowTimer);
  window.__viewingNowTimer=setInterval(async()=>{
    const el=document.getElementById('viewingNowSheet');
    if(!el||!$('#sheetWrap').classList.contains('open')){clearInterval(window.__viewingNowTimer);return;}
    if(document.hidden)return;
    try{const nd=await api(`/api/communities/${cid}/online`,{fresh:true});
      const cur=document.getElementById('viewingNowSheet');
      if(cur&&$('#sheetWrap').classList.contains('open'))cur.innerHTML=viewingNowHtml(cid,nd);
    }catch(e){}
  },15000);
}
window.__membersChunk={openAllMembers,openRecentMembers,openOnlineMembers,openLiveChatting,openOnline,openChattingNow,openViewingNow};
