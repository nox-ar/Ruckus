/* roominfo chunk: lazy-loaded by app.js on first use. */
/* ===== معلومات وإعدادات غرفة الدردشة ===== */
const notifyLabel=v=>({all:L('كل الرسائل','All messages'),mentions:L('المنشن والردود فقط','Mentions & replies only'),mute:L('مكتومة','Muted')}[v]||L('المنشن والردود فقط','Mentions & replies only'));
function roomBannerHtml(r,c,height=158){
  const banner=r.banner||r.cover;
  return `<div class="room-banner ${!banner&&c.saudi?'sadu':''}" style="height:${height}px;${banner?`background-image:linear-gradient(180deg,#00000033,#00000077),url(${banner})`:c.saudi?'':`background:linear-gradient(150deg,${commThemeColor(c)},${commThemeDark(c)})`}">
    ${!banner&&c.saudi?`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:.9">${saudiIcon(74)}</div>`:''}
    <div class="rb-name">${esc(r.name)}</div>
    <div class="rb-sub">${esc(commDisplayName(c))}${r.description?' • '+esc(r.description):''}</div>
  </div>`;
}
function formatRoomText(t){
  return esc(t||'').replace(/\n/g,'<br>');
}
const slowLabel=v=>!v?L('إيقاف','Off'):v<60?v+' s':v<3600?(v/60)+' min':'1 h';
const fxLabel=v=>({all:L('كل التأثيرات','All effects'),featured:L('المميز فقط','Featured only'),off:L('إيقاف','Off')}[v]||L('كل التأثيرات','All effects'));
/* One tap from room settings straight back to the chat itself: unwind the
   nav stack to that room's entry when it is below, otherwise replace the
   settings entry with the chat so Back there never returns here. */
async function backToRoomChat(roomId,cid){
  for(let i=navStack.length-1;i>=0;i--){
    const d=navStack[i].desc;
    if(d&&d.type==='room'&&d.roomId===roomId){navStack=navStack.slice(0,i+1);await restoreNavEntry(navTop());return;}
  }
  if(navStack.length)navStack.pop();
  await openRoom(roomId,cid);
}
async function toggleRoomBlock(roomId,cid,blocked){
  if(blocked&&!confirm(L('حجب القروب عن الجميع؟ ما أحد بيقدر يرسل فيه.','Block this group for everyone? No one will be able to post.')))return;
  try{await post('/api/rooms/'+roomId+'/update',{blocked});
    toast(blocked?L('انحجب القروب','Group blocked'):L('انفك حجب القروب','Group unblocked'));
    openRoomInfo(roomId,cid);
  }catch(e){toast(e.message);}
}
async function openRoomInfo(roomId,cid){
  clearTimers();
  const d=await api('/api/rooms/'+roomId+'/info');
  roomInfoData=d;const r=d.room,c=d.community;
  if(!validateCommunityAccess(c)){if(!isCommunityLocked())openCommunityInfo(c.id);return;}
  curComm=c;recordCommunityScreen({type:'roomInfo',cid:c.id,roomId});syncGlobalNav();
  curRoomFx={roomId,fullScreenEffects:r.fullScreenEffects||'all',propsEnabled:r.propsEnabled!==false};
  const host=r.host;
  const prefs=r.myPrefs||{notify:r.notify,pinned:r.pinned,bubble:r.myBubble};
  const canManageRoom=!!(r.canManageRoom||r.isHost||r.isCoHost);
  const canInvite=r.membersCanInvite!==false||canManageRoom;
  const chev='<span class="chev">›</span>';
  const row=(ic,label,sub,onclick,extra='')=>`<button class="set-row" onclick="${onclick}"><span class="set-ic">${icon(ic,21)}</span><span class="grow">${label}${sub?`<small>${sub}</small>`:''}</span>${extra}${chev}</button>`;
  const switchRow=(ic,label,sub,field,on)=>`<div class="set-row"><span class="set-ic">${icon(ic,21)}</span><span class="grow">${label}${sub?`<small>${sub}</small>`:''}</span><button class="switch ${on?'on':''}" onclick="toggleRoomSetting(${roomId},${cid},'${field}',this)" aria-label="${label}"></button></div>`;
  /* Chat-info surface only (owner screenshot 2026-12-31): no green
     online dot and no host crown here; other surfaces keep both. */
  const memberChip=m=>`<button class="room-member-chip" onclick="openMemberProfile(${cid},${m.id})">
    ${avatar(m,52,'',{noDot:true})}
    <span class="nm">${nameTextHtml(m)}</span></button>`;
  view.innerHTML=`
  <div class="room-info">
    <div style="position:relative">
      ${roomBannerHtml(r,c,190)}
      <div class="row room-top-actions">
        <button class="icon-btn" onclick="backToRoomChat(${roomId},${cid})" title="${L('عودة للشات','Back to chat')}" aria-label="${L('عودة للشات','Back to chat')}">${icon('back',22)}</button><span class="grow"></span>
        <button class="icon-btn" onclick="roomInfoMenu(${roomId},${cid})" aria-label="${L('إجراءات إضافية','More actions')}">⋯</button>
      </div>
    </div>
    <div class="host-wrap" style="background:#fff;padding-bottom:18px">
      ${host?avatar(host,92,'',{noDot:true}):avatar(null,92)}
      <div style="margin-top:9px;font-size:calc(17px*var(--fs,1));font-weight:800;color:#14161c">${host?nameTextHtml(host):L('بدون هوست','No host')}</div>
      <div style="color:#8a8f9c;font-weight:700;margin-top:2px;font-size:calc(13.5px*var(--fs,1))">${L('الهوست','Host')}</div>
      <p class="room-host-note">${L('الهوست مسؤول عن إدارة هذه الغرفة ومتابعة التزام الجميع بقوانين المجتمع وآداب الحوار في Ruckus.','The host manages this room and makes sure everyone follows the community rules and Ruckus chat etiquette.')}</p>
    </div>
    <div class="room-members-row">
      ${canInvite?`<button class="room-member-chip" onclick="inviteToRoom(${roomId},${cid})"><span class="room-invite-dot">${icon('plus',22)}</span><span class="nm">${L('دعوة','Invite')}</span></button>`:''}
      ${d.members.map(memberChip).join('')}
    </div>
    <div class="room-set-group">
      ${row('search',L('بحث في الشات','Search in chat'),'','openRoomSearch('+roomId+','+cid+')')}
      ${row('star',L('الرسائل المفضلة','Favorite messages'),'','openFavMessages('+roomId+','+cid+')')}
      <button class="set-row danger" onclick="openClearChat(${roomId},${cid})"><span class="set-ic">${icon('trash',21)}</span><span class="grow">${L('مسح الشات','Clear chat')}</span>${chev}</button>
    </div>
    <div class="room-set-group">
      ${row('bell',L('إشعارات هذه الغرفة','Notifications for this room'),notifyLabel(prefs.notify),'openRoomNotify('+roomId+','+cid+')')}
      <div class="set-row"><span class="set-ic">${icon('pin',21)}</span><span class="grow">${L('تثبيت في دردشاتي','Pin to My Chats')}</span><button class="switch ${prefs.pinned?'on':''}" onclick="toggleRoomPin(${roomId},${cid},this)" aria-label="${L('تثبيت في دردشاتي','Pin to My Chats')}"></button></div>
      ${row('chat',L('أسلوب فقاعة الشات','Chat Bubble Style'),'','openRoomBubble('+roomId+','+cid+')','<span class="bubble-preview" style="'+bubbleCss(prefs.bubble==='basic'?'':(prefs.bubble||''))+'">Aa</span>')}
    </div>
    ${canManageRoom?`<div class="room-set-group">
      ${row('announce',L('الإعلان','Announcement'),roomAnnouncements(r).length?esc(roomAnnouncements(r)[0].text.slice(0,60)):'','openRoomAnnouncement('+roomId+','+cid+')')}
      ${row('scroll',L('قوانين الشات','Chat rules'),L('كل القوانين تنطبق','All rules apply'),'openRoomRules('+roomId+','+cid+')')}
      ${row('user',L('شخصيات تمثيل الأدوار','Role-play personas'),L('تحدث في هذا المجتمع باسم وصورة آخرين','Chat in this community with another name and photo'),'openRoomPersonas('+roomId+','+cid+')')}
      ${row('sparkles',L('وضع RPG','RPG mode'),L('فئات وأدوات ومستويات ومبارزات وتجارة','Classes, items, levels, duels and trades'),'openRoomRpg('+roomId+','+cid+')')}
      ${row('bot',L('البوتات','Bots'),L('بوتات ترد في هذا الشات','Bots that answer in this chat'),'openRoomBots('+roomId+','+cid+')')}
      ${row('image',L('تغيير الخلفية','Change Background'),'','openRoomBackground('+roomId+','+cid+')','<span class="bg-preview" style="'+(r.background?bgCss(r.background):'background:linear-gradient(150deg,'+esc(c.color)+',#241a52)')+'"></span>')}
      ${switchRow('eye',L('عرض فقط','View Only'),'','viewOnly',r.viewOnly)}
      ${switchRow('users',L('الأعضاء يقدرون يدعون','Members Can Invite'),'','membersCanInvite',r.membersCanInvite!==false)}
      ${row('clock',L('الوضع البطيء','Slow mode'),slowLabel(r.slowMode||0),'openSlowMode('+roomId+','+cid+')')}
      ${row('sparkles',L('تأثيرات ملء الشاشة','Full-screen effects'),fxLabel(r.fullScreenEffects),'openFxMode('+roomId+','+cid+')')}
    </div>`:''}
    ${r.isHost?`<div class="room-set-group">
      ${row('crown',L('نقل الهوست','Transfer Host'),r.hostTransferRequest?L('طلب نقل معلّق بانتظار القبول','A transfer request is pending'):L('اطلب من عضو أن يصير الهوست الجديد','Ask a member to become the new host'),'openTransferHost('+roomId+','+cid+')')}
      ${row('shield',L('إضافة مساعد هوست','Add Co-host'),L('تقدر تضيف حتى 50 مساعد هوست','You can add up to 50 Co-hosts')+' • '+((r.coHosts||[]).length)+'/50','openCoHosts('+roomId+','+cid+')')}
      ${switchRow('coins',L('تفعيل الهدايا','Enable Props'),'','propsEnabled',r.propsEnabled!==false)}
      ${switchRow('globe',L('النشر عالميًا','Publish to Global'),'','publishGlobal',!!r.publishGlobal)}
      ${switchRow('globe',L('ترجمة المحادثة','Translate conversation'),'','translateConversation',!!r.translateConversation)}
      ${row('ban',L('طرد عضو من الغرفة','Remove from chat'),'','openRoomKickList('+roomId+','+cid+')')}
    </div>`:''}
    ${r.canBlockRoom?`<div class="room-set-group">
      <div class="set-row" style="font-weight:900">${icon('shield',21)}<span class="grow">${L('إشراف','Moderation')}</span></div>
      ${row('crown',L('نقل الهوست','Transfer Host'),r.hostTransferRequest?L('طلب نقل معلّق بانتظار القبول','A transfer request is pending'):L('انقل الهوست لعضو آخر','Transfer host to another member'),'openTransferHost('+roomId+','+cid+')')}
      <button class="set-row danger" onclick="toggleRoomBlock(${roomId},${cid},${r.blocked?'false':'true'})"><span class="set-ic">${icon('ban',21)}</span><span class="grow">${r.blocked?L('فك حجب القروب','Unblock group'):L('حجب القروب','Block group')}<small>${r.blocked?L('يرجع القروب يشتغل للجميع','The group works for everyone again'):L('قروب مخالف — ينحظر عن الجميع','Violating group — blocked for everyone')}</small></span>${chev}</button>
    </div>`:''}
    ${r.joined?`<button class="leave-conv" onclick="leaveChat(${roomId},${cid})">${L('مغادرة المحادثة','Leave Conversation')}</button>`:''}
  </div>`;
  window.scrollTo(0,0);
}
async function toggleRoomSetting(roomId,cid,field,btn){
  const on=!btn.classList.contains('on');
  try{const d=await post('/api/rooms/'+roomId+'/update',{[field]:on});
    btn.classList.toggle('on',on);
    if(roomInfoData)roomInfoData.room[field]=on;
    if(curRoomFx&&curRoomFx.roomId===roomId&&field==='propsEnabled')curRoomFx.propsEnabled=on;
    toast(L('انحفظ الإعداد','Setting saved'));
  }catch(e){toast(e.message);}
}
function openSlowMode(roomId,cid){
  const cur=roomInfoData?roomInfoData.room.slowMode||0:0;
  const opt=v=>`<button class="sheet-item" onclick="setRoomField(${roomId},${cid},'slowMode',${v})">${cur===v?icon('check',18):'○'} ${slowLabel(v)}</button>`;
  openSheet(`<h3>${icon('clock',18)} ${L('الوضع البطيء','Slow mode')}</h3>
    <p class="muted" style="line-height:1.8">${L('فاصل إلزامي بين رسائل العضو الواحد. الهوست والمساعدون والقائد والمنسقون مستثنون.','A required gap between one member’s messages. Host, co-hosts, leader, and curators are exempt.')}</p>
    ${[0,5,10,30,60,300,900,3600].map(opt).join('')}
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,null,true);
}
function openFxMode(roomId,cid){
  const cur=roomInfoData?roomInfoData.room.fullScreenEffects||'all':'all';
  const opt=v=>`<button class="sheet-item" onclick="setRoomField(${roomId},${cid},'fullScreenEffects','${v}')">${cur===v?icon('check',18):'○'} ${fxLabel(v)}</button>`;
  openSheet(`<h3>${icon('sparkles',18)} ${L('تأثيرات ملء الشاشة','Full-screen effects')}</h3>
    <p class="muted" style="line-height:1.8">${L('تتحكم بأنميشنات التبرع والاحتفال داخل هذه الغرفة. «المميز فقط» يعني التبرعات الكبيرة (500) فقط.','Controls donation and celebration animations in this room. “Featured only” means big donations (500) only.')}</p>
    ${['all','off'].map(opt).join('')}
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,null,true);
}
async function setRoomField(roomId,cid,field,value){
  try{await post('/api/rooms/'+roomId+'/update',{[field]:value});closeSheet();
    if(curRoomFx&&curRoomFx.roomId===roomId&&field==='fullScreenEffects')curRoomFx.fullScreenEffects=value;
    toast(L('انحفظ الإعداد','Setting saved'));openRoomInfo(roomId,cid);
  }catch(e){toast(e.message);}
}
function openRoomBackground(roomId,cid){
  const r=roomInfoData?roomInfoData.room:null;if(!r)return;
  openSheet(`<h3>${icon('image',18)} ${L('تغيير الخلفية','Change Background')}</h3>
    <p class="muted" style="line-height:1.8">${L('خلفية تظهر خلف رسائل هذه الغرفة للجميع.','A background shown behind this room’s messages for everyone.')}</p>
    ${bgPickerHtml(r.background||'','pickRoomBg')}
    <button class="btn block" style="margin-top:12px" onclick="closeSheet()">${L('إغلاق','Close')}</button>`);
}
async function pickRoomBg(val){
  const d=roomInfoData;if(!d)return;const roomId=d.room.id,cid=d.community.id;
  if(val==='upload'){pickImage(async img=>{try{await post('/api/rooms/'+roomId+'/update',{background:img});closeSheet();toast(L('انحفظت الخلفية','Background saved'));openRoomInfo(roomId,cid);}catch(e){toast(e.message);}},900);return;}
  try{await post('/api/rooms/'+roomId+'/update',{background:val});if(roomInfoData)roomInfoData.room.background=val;closeSheet();toast(L('انحفظت الخلفية','Background saved'));openRoomInfo(roomId,cid);}
  catch(e){toast(e.message);}
}
async function openCoHosts(roomId,cid){
  const d=roomInfoData;if(!d)return;const r=d.room;
  const co=new Set(r.coHosts||[]),muted=new Set(r.mutedUsers||[]);
  const rows=d.members.filter(m=>m.id!==r.hostId).map(m=>`<div class="mrow">${avatar(m,38)}
    <span class="grow"><b>${nameTextHtml(m)}</b><br><span class="muted">${co.has(m.id)?L('مساعد هوست','Co-host'):muted.has(m.id)?L('مكتوم في الغرفة','Muted in room'):esc(m.username||'')}</span></span>
    <button class="btn ${co.has(m.id)?'red':'primary'}" onclick="toggleCoHost(${roomId},${cid},${m.id},'${co.has(m.id)?'remove':'add'}')">${co.has(m.id)?L('إزالة','Remove'):L('إضافة','Add')}</button>
    ${!co.has(m.id)?`<button class="btn" onclick="toggleRoomMute(${roomId},${cid},${m.id},${muted.has(m.id)?'false':'true'})">${muted.has(m.id)?L('فك كتم','Unmute'):L('كتم','Mute')}</button>`:''}
    <button class="btn red" onclick="kickFromRoom(${roomId},${cid},${m.id},${jsArg(memberDisplayName(m))})">${L('طرد','Kick')}</button>
  </div>`).join('');
  openSheet(`<h3>${icon('shield',18)} ${L('مساعدو الهوست','Co-hosts')} (${co.size}/50)</h3>
    <p class="muted" style="line-height:1.8">${L('مساعد الهوست يقدر يعدل الإعلان والقوانين ويمسح الشات للجميع ويكتم الأعضاء داخل الغرفة.','Co-hosts can edit the announcement and rules, clear the chat for everyone, and mute members in the room.')}</p>
    ${rows||'<p class="muted" style="text-align:center;padding:14px">'+L('لا أعضاء آخرين بعد','No other members yet')+'</p>'}
    <button class="btn block" style="margin-top:12px" onclick="closeSheet()">${L('إغلاق','Close')}</button>`);
}
async function toggleCoHost(roomId,cid,userId,action){
  try{const d=await post('/api/rooms/'+roomId+'/co-hosts',{userId,add:action==='add'});
    if(roomInfoData&&d.room)roomInfoData.room.coHosts=d.room.coHosts;
    toast(action==='add'?L('صار مساعد هوست','Now a co-host'):L('أُزيل مساعد الهوست','Co-host removed'));
    openCoHosts(roomId,cid);
  }catch(e){toast(e.message);}
}
async function toggleRoomMute(roomId,cid,userId,muted){
  try{const d=await post('/api/rooms/'+roomId+'/mute',{userId,muted});
    if(roomInfoData&&d.room)roomInfoData.room.mutedUsers=d.room.mutedUsers;
    toast(muted?L('انكتم في الغرفة','Muted in room'):L('انفك كتمه','Unmuted'));
    openCoHosts(roomId,cid);
  }catch(e){toast(e.message);}
}

function roomInfoMenu(roomId,cid){
  const r=roomInfoData&&roomInfoData.room;
  const c=roomInfoData?roomInfoData.community:curComm;
  openSheet(`<h3>${L('إجراءات الغرفة','Room actions')}</h3>
    ${r&&(r.canManageRoom||r.isHost||r.isCoHost)?`<button class="sheet-item" onclick="closeSheet();openEditRoom(${roomId},${cid})">${icon('pencil',18)} ${L('تحرير الغرفة','Edit room')}</button>`:''}
    <button class="sheet-item" onclick="closeSheet();copyChatLink(${roomId},${cid})">${icon('link',18)} ${L('نسخ رابط الشات','Copy chat link')}</button>
    <button class="sheet-item" onclick="closeSheet();inviteToRoom(${roomId},${cid})">${icon('share',18)} ${L('مشاركة ودعوة','Share & invite')}</button>
    <button class="sheet-item" onclick="closeSheet();openRoomRules(${roomId},${cid})">${icon('scales',18)} ${L('الوصف والقوانين','Description & rules')}</button>
    ${r&&r.hostId!==me.id?`<button class="sheet-item" onclick="reportTarget('room',${roomId},${cid})">${icon('flag',18)} ${L('إبلاغ عن الغرفة','Report room')}</button>`:''}
    ${r&&(r.canModerate||r.canBlockRoom)?`<button class="sheet-item" onclick="openRoomModeration(${roomId},${cid})">${icon('shield',18)} ${L('إشراف','Moderation')}<span class="chev" style="margin-inline-start:auto">›</span></button>`:''}
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,null,true);
}
/* Moderation list inside the room three-dots menu: gathers the tools
   that already exist, each row gated by its current permission (the
   server enforces the same powers; hiding a row is never the guard). */
function openRoomModeration(roomId,cid){
  const r=roomInfoData&&roomInfoData.room;if(!r)return;
  const row=(ic,label,sub,onclick,danger)=>`<button class="sheet-item" ${danger?'style="color:#e5484d"':''} onclick="${onclick}">${icon(ic,18)} ${label}${sub?`<br><span class="muted" style="font-size:12.5px">${sub}</span>`:''}<span class="chev" style="margin-inline-start:auto">›</span></button>`;
  openSheet(`<h3>${icon('shield',18)} ${L('إشراف','Moderation')}</h3>
    ${r.canPushBroadcast?row('bell',L('بث الدردشة Push','Broadcast chat Push'),L('إشعار لكل أعضاء المجتمع يدعوهم هنا','Push inviting all community members here'),`openRoomPushSheet(${roomId},${cid})`):''}
    ${row('users',L('أعضاء الغرفة','Room members'),'',`openRoomModMembers(${roomId},${cid})`)}
    ${r.canMuteRoom?row('mute',L('كتم عضو','Mute a member'),L('داخل هذه الغرفة فقط','In this room only'),`openRoomModMembers(${roomId},${cid},'mute')`):''}
    ${r.canKickRoom?row('ban',L('طرد عضو من الغرفة','Kick a member'),L('مؤقت أو مؤبد، مو حظر مجتمع','Temporary or permanent, not a community ban'),`openRoomModKick(${roomId},${cid})`,true):''}
    ${r.canModerate?row('trash',L('حذف رسائل','Delete messages'),L('آخر رسائل الغرفة','Latest room messages'),`openRoomModMessages(${roomId},${cid},'delete')`,true):''}
    ${r.canModerate?row('pin',L('تثبيت تصويت','Pin a poll'),r.pinnedPoll?esc(r.pinnedPoll.question||''):L('يثبّت أعلى الشات','Pinned at the top of chat'),`openRoomModMessages(${roomId},${cid},'pin')`):''}
    ${r.canModerate?row('trash',L('مسح الشات','Clear chat'),L('للكل أو من عندك فقط','For everyone or just for you'),`openClearChat(${roomId},${cid})`,true):''}
    ${r.isCommunityMod?row('flag',L('البلاغات وأدوات الإشراف','Reports & moderation tools'),L('مركز بلاغات المجتمع','Community flag center'),`closeSheet();openModerationTools(${cid})`):''}
    ${(r.canManageRoom||r.isHost||r.isCoHost)?row('settings',L('إعدادات الغرفة الإشرافية','Room moderation settings'),L('عرض فقط، وضع بطيء، إعلان وقوانين','View only, slow mode, announcement & rules'),`openRoomModSettings(${roomId},${cid})`):''}
    ${r.canBlockRoom?row('ban',r.blocked?L('فك حجب القروب','Unblock group'):L('حجب القروب','Block group'),r.blocked?L('يرجع القروب يشتغل للجميع','The group works for everyone again'):L('قروب مخالف — ينحظر عن الجميع','Violating group — blocked for everyone'),`closeSheet();toggleRoomBlock(${roomId},${cid},${r.blocked?'false':'true'})`,true):''}
    <button class="sheet-item" onclick="roomInfoMenu(${roomId},${cid})">${L('رجوع','Back')}</button>`,null,true);
}
function openRoomModMembers(roomId,cid,mode){
  const d=roomInfoData;if(!d)return;const r=d.room;
  const co=new Set(r.coHosts||[]),muted=new Set(r.mutedUsers||[]);
  const rows=d.members.map(m=>`<div class="mrow">${avatar(m,38)}
    <span class="grow"><b>${nameTextHtml(m)}</b><br><span class="muted">${m.id===r.hostId?L('الهوست','Host'):co.has(m.id)?L('مساعد هوست','Co-host'):muted.has(m.id)?L('مكتوم في الغرفة','Muted in room'):esc(m.username||'')}</span></span>
    ${r.canMuteRoom&&m.id!==me.id&&m.id!==r.hostId&&!co.has(m.id)?`<button class="btn" onclick="toggleRoomMuteFromMod(${roomId},${cid},${m.id},${muted.has(m.id)?'false':'true'},'${mode||''}')">${muted.has(m.id)?L('فك كتم','Unmute'):L('كتم','Mute')}</button>`:''}
    ${r.canKickRoom&&m.id!==me.id&&m.id!==r.hostId&&!(!r.isHost&&co.has(m.id))?`<button class="btn red" onclick="openRoomModKickOne(${roomId},${cid},${m.id},${jsArg(memberDisplayName(m))})">${L('طرد','Kick')}</button>`:''}
    <button class="btn" onclick="closeSheet();openMemberProfile(${cid},${m.id})">${L('البروفايل','Profile')}</button>
  </div>`).join('');
  openSheet(`<h3>${icon(mode==='mute'?'mute':'users',18)} ${mode==='mute'?L('كتم عضو','Mute a member'):L('أعضاء الغرفة','Room members')}</h3>
    ${rows||'<p class="muted" style="text-align:center;padding:14px">'+L('لا أعضاء بعد','No members yet')+'</p>'}
    <button class="btn block" style="margin-top:12px" onclick="openRoomModeration(${roomId},${cid})">${L('رجوع','Back')}</button>`);
}
async function toggleRoomMuteFromMod(roomId,cid,userId,muted,mode){
  try{const d=await post('/api/rooms/'+roomId+'/mute',{userId,muted});
    if(roomInfoData&&d.room)roomInfoData.room.mutedUsers=d.room.mutedUsers;
    toast(muted?L('انكتم في الغرفة','Muted in room'):L('انفك كتمه','Unmuted'));
    openRoomModMembers(roomId,cid,mode||undefined);
  }catch(e){toast(e.message);}
}
async function openRoomModKick(roomId,cid){
  try{await loadChatChunk();}catch(e){}
  openRoomKickList(roomId,cid);
}
async function openRoomModKickOne(roomId,cid,userId,name){
  try{await loadChatChunk();}catch(e){}
  kickFromRoom(roomId,cid,userId,name);
}
async function openRoomModMessages(roomId,cid,mode){
  const r=roomInfoData&&roomInfoData.room;
  let msgs=[];
  try{const d=await api('/api/rooms/'+roomId+'?limit=50');msgs=(d.messages||[]).filter(m=>mode==='pin'?m.type==='poll':m.type!=='system');}
  catch(e){toast(e.message);return;}
  const rows=msgs.slice(-30).reverse().map(m=>`<div class="mrow">${avatar(m.author,34)}
    <span class="grow" style="min-width:0"><b>${esc(m.author?memberDisplayName(m.author):L('عضو','Member'))}</b><br>
    <span class="muted ell" style="display:block">${esc(m.type==='poll'?((m.poll&&m.poll.question)||m.body||''):m.body||('['+m.type+']'))}</span></span>
    ${mode==='pin'
      ?`<button class="btn ${r&&+r.pinnedMessageId===m.id?'red':'primary'}" onclick="toggleRoomModPin(${roomId},${cid},${m.id})">${r&&+r.pinnedMessageId===m.id?L('إلغاء التثبيت','Unpin'):L('تثبيت','Pin')}</button>`
      :`<button class="btn red" onclick="deleteRoomModMessage(${roomId},${cid},${m.id})">${L('حذف','Delete')}</button>`}
  </div>`).join('');
  openSheet(`<h3>${icon(mode==='pin'?'pin':'trash',18)} ${mode==='pin'?L('تثبيت تصويت','Pin a poll'):L('حذف رسائل','Delete messages')}</h3>
    ${rows||'<p class="muted" style="text-align:center;padding:14px">'+(mode==='pin'?L('لا تصويتات في آخر الرسائل','No polls in recent messages'):L('لا رسائل بعد','No messages yet'))+'</p>'}
    <button class="btn block" style="margin-top:12px" onclick="openRoomModeration(${roomId},${cid})">${L('رجوع','Back')}</button>`);
}
async function deleteRoomModMessage(roomId,cid,mId){
  if(!confirm(L('حذف هذه الرسالة لدى الجميع؟','Delete this message for everyone?')))return;
  try{await post('/api/messages/'+mId+'/delete',{});
    toast(L('انحذفت الرسالة لدى الجميع','Message deleted for everyone'));
    openRoomModMessages(roomId,cid,'delete');
  }catch(e){toast(e.message);}
}
async function toggleRoomModPin(roomId,cid,mId){
  try{const d=await post('/api/messages/'+mId+'/pin',{});
    if(roomInfoData){roomInfoData.room.pinnedMessageId=d.pinnedMessageId;roomInfoData.room.pinnedPoll=d.pinnedPoll;}
    toast(d.pinned?L('تثبّت التصويت أعلى الشات','Poll pinned to top of chat'):L('انشال تثبيت التصويت','Poll unpinned'));
    openRoomModMessages(roomId,cid,'pin');
  }catch(e){toast(e.message);}
}
function openRoomModSettings(roomId,cid){
  const r=roomInfoData&&roomInfoData.room;if(!r)return;
  const row=(ic,label,sub,onclick)=>`<button class="sheet-item" onclick="${onclick}">${icon(ic,18)} ${label}${sub?`<br><span class="muted" style="font-size:12.5px">${sub}</span>`:''}<span class="chev" style="margin-inline-start:auto">›</span></button>`;
  openSheet(`<h3>${icon('settings',18)} ${L('إعدادات الغرفة الإشرافية','Room moderation settings')}</h3>
    <div class="set-row"><span class="set-ic">${icon('eye',21)}</span><span class="grow">${L('عرض فقط','View Only')}</span><button class="switch ${r.viewOnly?'on':''}" onclick="toggleRoomSetting(${roomId},${cid},'viewOnly',this)" aria-label="${L('عرض فقط','View Only')}"></button></div>
    <div class="set-row"><span class="set-ic">${icon('users',21)}</span><span class="grow">${L('الأعضاء يقدرون يدعون','Members Can Invite')}</span><button class="switch ${r.membersCanInvite!==false?'on':''}" onclick="toggleRoomSetting(${roomId},${cid},'membersCanInvite',this)" aria-label="${L('الأعضاء يقدرون يدعون','Members Can Invite')}"></button></div>
    ${row('clock',L('الوضع البطيء','Slow mode'),slowLabel(r.slowMode||0),`openSlowMode(${roomId},${cid})`)}
    ${row('announce',L('الإعلان','Announcement'),'',`openRoomAnnouncement(${roomId},${cid})`)}
    ${row('scroll',L('قوانين الشات','Chat rules'),'',`openRoomRules(${roomId},${cid})`)}
    ${r.isHost?row('shield',L('مساعدو الهوست','Co-hosts'),((r.coHosts||[]).length)+'/50',`openCoHosts(${roomId},${cid})`):''}
    <button class="sheet-item" onclick="openRoomModeration(${roomId},${cid})">${L('رجوع','Back')}</button>`,null,true);
}
function chatLink(roomId,cid){return publicShareUrl('/#chat/'+cid+'/'+roomId);}
async function copyChatLink(roomId,cid){
  await copyShortLink('/#chat/'+cid+'/'+roomId,L('تم نسخ رابط الشات المختصر','Short chat link copied'));
}
function shareChatLink(roomId,cid){
  return shareShortLink('/#chat/'+cid+'/'+roomId);
}
async function inviteToRoom(roomId,cid){
  const d0=roomInfoData;const c=d0?d0.community:curComm;
  const joined=new Set((d0?d0.members:[]).map(m=>m.id));
  const kickBannedIds=new Set(((d0&&d0.room&&d0.room.kickBannedUsers)||[]).map(x=>+x.userId));
  let candidates=[];
  try{const comm=await api('/api/communities/'+cid);candidates=(comm.members||[]).filter(m=>!joined.has(m.id)&&m.id!==me.id);}catch(e){}
  const link=await shortLinkFor('/#chat/'+cid+'/'+roomId);
  openSheet(`<h3>${icon('users',18)} ${L('دعوة أعضاء','Invite members')}</h3>
    ${candidates.length?candidates.slice(0,30).map(m=>`<div class="mrow">${avatar(m,38)}
      <span class="grow"><b>${nameTextHtml(m)}</b><br><span class="muted">${kickBannedIds.has(m.id)?L('مطرود مؤبدًا — دعوتك ترجّعه','Permanently kicked — your invite brings them back'):esc(m.username||'')}</span></span>
      <button class="btn primary" id="inv-${m.id}" onclick="sendRoomInvite(${roomId},${m.id},this)">${L('دعوة','Invite')}</button></div>`).join('')
      :'<p class="muted" style="text-align:center;padding:12px;line-height:1.8">'+L('كل أعضاء المجتمع منضمون لهذه الغرفة، أو لا أعضاء آخرين بعد.','All community members already joined this room, or there are no others yet.')+'</p>'}
    <p class="muted" style="line-height:1.8;margin-top:12px">${L('أو شارك رابط الشات نفسه، وفتحه يودي لهذه الغرفة مباشرة.','Or share the chat link itself; opening it lands in this room directly.')}</p>
    <input readonly value="${esc(link)}" onclick="this.select()">
    <button class="btn primary block" onclick="shareChatLink(${roomId},${cid})">${L('مشاركة رابط الشات','Share chat link')}</button>
    <button class="btn block" style="margin-top:9px" onclick="copyChatLink(${roomId},${cid})">${L('نسخ رابط الشات','Copy chat link')}</button>
    <button class="btn block" style="margin-top:9px" onclick="closeSheet()">${L('إغلاق','Close')}</button>`);
}
async function sendRoomInvite(roomId,userId,btn){
  try{await post('/api/rooms/'+roomId+'/invite',{userId});
    if(btn){btn.disabled=true;btn.textContent=L('أُرسلت','Sent');}
    toast(L('وصلته الدعوة','Invite sent'));
  }catch(e){toast(e.message);}
}

async function toggleFavMessage(roomId,messageId,btn){
  const st=chatState,m=st?st.messages.find(x=>x.id===messageId):null;
  try{const d=await post(`/api/rooms/${roomId}/favorites`,{messageId,favorite:m?!m.favorite:undefined});
    if(m)m.favorite=!!d.favorite;
    if(btn)btn.innerHTML=d.favorite?icon('star',16):icon('star-o',16);
  toast(d.favorite?'أضيفت للمفضلة':'أزيلت من المفضلة');
 }catch(e){toast(e.message);}
}
function openRoomSearch(roomId,cid){
  openSheet(`<h3>${icon('search',18)} ${L('بحث في الشات','Search in chat','Buscar en el chat','Buscar no chat','Поиск в чате')}</h3>
    <input id="roomQ" placeholder="${L('اكتب كلمة للبحث في رسائل الغرفة','Type to search room messages','Escribe para buscar mensajes','Digite para buscar mensagens','Введите для поиска сообщений')}">
    <button class="btn primary block" id="roomSearchGo">${L('بحث','Search','Buscar','Buscar','Поиск')}</button>
    <div id="roomSearchRes" style="margin-top:12px"></div>`);
  let seq=0;
  const run=async()=>{
    const mySeq=++seq;const q=$('#roomQ').value.trim();if(!q)return;
    try{const d=await api(`/api/rooms/${roomId}/search?q=${encodeURIComponent(q)}`);
      if(mySeq!==seq||!$('#roomSearchRes'))return;
      $('#roomSearchRes').innerHTML=d.results.length?d.results.map(m=>`
        <button class="mrow" onclick="closeSheet();openRoom(${roomId},${cid},${m.id})">${avatar(m.author,34)}
        <span class="grow"><b>${esc(m.author?m.author.name:'عضو')}</b><br><span class="muted ell" style="display:block">${esc(m.body)}</span></span>
        <span class="muted">${new Date(m.createdAt).toLocaleDateString(locale())}</span></button>`).join('')
        :'<p class="muted" style="text-align:center;padding:16px">'+L('لا نتائج مطابقة','No matching results','Sin resultados','Sem resultados','Нет результатов')+'</p>';
  }catch(e){toast(e.message);}
  };
  $('#roomSearchGo').onclick=run;
  $('#roomQ').onkeydown=e=>{if(e.key==='Enter')run();};
  setTimeout(()=>{const i=$('#roomQ');if(i)i.focus();},60);
}
async function openFavMessages(roomId,cid){
  try{const d=await api(`/api/rooms/${roomId}/favorites`);
    openSheet(`<h3>${icon('star',18)} Favorite messages • الرسائل المفضلة</h3>
      ${d.messages.length?d.messages.map(m=>`<div class="mrow">${avatar(m.author,34)}
        <span class="grow" onclick="closeSheet();openRoom(${roomId},${cid},${m.id})" style="cursor:pointer">
        <b>${esc(m.author?m.author.name:'عضو')}</b><br><span class="muted ell" style="display:block">${esc(m.body)}</span></span>
        <button class="btn" onclick="toggleFavMessage(${roomId},${m.id});setTimeout(()=>openFavMessages(${roomId},${cid}),350)">إلغاء ${icon('star',18)}</button></div>`).join('')
        :'<p class="muted" style="text-align:center;padding:18px;line-height:1.9">لا رسائل مفضلة بعد.<br>اضغط مطوّلًا على أي رسالة في الغرفة واختر «تفضيل الرسالة».</p>'}
      <button class="btn block" style="margin-top:12px" onclick="closeSheet()">إغلاق</button>`);
 }catch(e){toast(e.message);}
}
function openClearChat(roomId,cid){
  const r=roomInfoData&&roomInfoData.room;
  openSheet(`<div style="text-align:center;padding:6px 4px"><h3>Clear chat</h3>
    <p style="line-height:1.9">${r?r.messagesCount||0:0} messages will be removed from this chat.</p>
    <p style="line-height:1.9">"Clear for me" hides them only for you.</p>
    <p style="line-height:1.9">"Clear for everyone" deletes them for all members.</p>
    <p style="line-height:1.9">Your starred messages are not deleted.</p>
    <button class="sheet-item" style="text-align:center;color:#888" onclick="closeSheet()">Cancel</button>
    <button class="sheet-item" style="text-align:center;color:#e5484d" onclick="clearChat(${roomId},${cid},'me')">Clear for me</button>
    ${r&&r.canModerate?`<button class="sheet-item" style="text-align:center;color:#e5484d" onclick="clearChat(${roomId},${cid},'all')">Clear for everyone</button>`:''}</div>`);
}
async function clearChat(roomId,cid,scope){
  if(scope==='all'&&!confirm(L('متأكد؟ سيُمسح الشات للجميع ولا يمكن التراجع.','Are you sure? The chat will be cleared for everyone and cannot be undone.','¿Seguro? El chat se borrará para todos y no se podrá deshacer.','Tem certeza? O chat será apagado para todos e não poderá ser desfeito.','Вы уверены? Чат будет очищен для всех, отменить нельзя.')))return;
  try{await post(`/api/rooms/${roomId}/clear`,{scope});closeSheet();
  toast(scope==='all'?'مُسح الشات للجميع':'مُسح الشات من عندك فقط');
    openRoom(roomId,cid);
 }catch(e){toast(e.message);}
}
function openRoomNotify(roomId,cid){
  const cur=roomInfoData&&roomInfoData.room?roomInfoData.room.myPrefs.notify:'mentions';
  const opt=(v,l,sub)=>`<button class="sheet-item" style="text-align:start" onclick="setRoomNotify(${roomId},${cid},'${v}')">
    ${cur===v?icon('check',18):'○'} ${l}<br><span class="muted">${sub}</span></button>`;
  openSheet(`<h3>${icon('bell',18)} Notifications for this room</h3>
    ${opt('all','كل الرسائل','إشعار عند كل رسالة جديدة في الغرفة')}
    ${opt('mentions','المنشن والردود فقط','Only mentions and replies — إشعار إذا ذُكرت بـ @ أو رُد على رسالتك')}
    ${opt('mute','كتم إشعارات الغرفة','لن تصلك إشعارات من هذه الغرفة')}
    <p class="muted" style="margin:14px 4px 8px">${L('كتم لفترة','Mute for a while')}</p>
    <div style="display:flex;gap:8px">${[[1,'1 hour'],[8,'8 hours'],[168,'1 week']].map(x=>`<button class="btn" onclick="setRoomMuteFor(${roomId},${cid},${x[0]})">${x[1]}</button>`).join('')}</div>
    <button class="sheet-item" onclick="closeSheet()">إلغاء</button>`,null,true);
}
async function setRoomNotify(roomId,cid,notify){
 try{await post(`/api/rooms/${roomId}/settings`,{notify});closeSheet();toast(L('انحفظ إعداد الإشعارات ','Notification setting saved ','Ajuste de notificaciones guardado ','Configuração de notificações salva ','Настройка уведомлений сохранена '));openRoomInfo(roomId,cid);}
 catch(e){toast(e.message);}
}
async function toggleRoomPin(roomId,cid,btn){
  const on=!btn.classList.contains('on');
  try{await post(`/api/rooms/${roomId}/settings`,{pinned:on});
  btn.classList.toggle('on',on);toast(on?'ثُبتت الغرفة أعلى دردشاتي ':'أُلغي تثبيت الغرفة');
    if(roomInfoData)roomInfoData.room.myPrefs.pinned=on;
 }catch(e){toast(e.message);}
}
const BUBBLE_COLORS=['#2ea6ff','#7c3aed','#ec4899','#22c55e','#f59e0b','#ef4444','#0ea5e9','#111827'];
async function openRoomBubble(roomId,cid,fromChat=false){
  await ensureCatalog('store');
  const prefs=(roomInfoData&&roomInfoData.room?roomInfoData.room.myPrefs:(chatState&&chatState.target==='room'&&chatState.id===roomId&&chatState.room?chatState.room.myPrefs:null))||{};
  bubblePickCtx={kind:'room',roomId,cid,fromChat,cur:prefs.bubble||'',color:prefs.bubbleColor||'#2ea6ff',changed:false,showColors:false,showNote:false};
  renderBubblePickPage();
}
async function openDmBubble(userId,cid,fromChat=false){
  await ensureCatalog('store');
  const prefs=(dmSettingsData?dmSettingsData.prefs:(chatState&&chatState.target==='dm'&&chatState.id===userId?chatState.myPrefs:null))||{};
  bubblePickCtx={kind:'dm',userId,cid,fromChat,cur:prefs.bubble||'',color:prefs.bubbleColor||'#2ea6ff',changed:false,showColors:false,showNote:false};
  renderBubblePickPage();
}
function renderBubblePickPage(){
  const c=bubblePickCtx;if(!c)return;
  clearTimers();closeSheet();
  const basicOn=c.cur==='basic'||!c.cur;
  const NEW_BUBBLES=['bubble-lightning','bubble-bows'];
  const all=(boot.store||[]).filter(i=>i.kind==='bubble'&&!i.hidden&&(!i.plus||me.plus))
    .sort((a,b)=>(NEW_BUBBLES.includes(b.id)?1:0)-(NEW_BUBBLES.includes(a.id)?1:0));
  const tile=(id,inner,name,extra='')=>`<button type="button" class="bp-tile${(id==='basic'?basicOn:c.cur===id)?' sel':''}" onclick="pickBubbleHere('${id}')">${(id==='basic'?basicOn:c.cur===id)?`<span class="bp-check">${icon('check',17)}</span>`:''}${inner}<span class="bp-name" data-no-i18n>${name}</span>${extra}</button>`;
  view.innerHTML=`<div class="bp-page">
    <div class="bp-head"><button class="bp-back" onclick="bubblePickDone()" aria-label="${L('رجوع','Back')}">‹</button>
      <h2>${L('اختر فقاعتك','Pick your bubble','Elige tu burbuja')}</h2>
      <button class="bp-done${c.changed?' changed':''}" onclick="bubblePickDone()">${L('تم','Done','Listo')}</button></div>
    <button class="bp-row" onclick="bubblePickCtx.showNote=!bubblePickCtx.showNote;renderBubblePickPage()"><span>${L('إعدادات فقاعة الشات','Chat Bubble Settings','Ajustes de burbuja')}</span><span class="bp-gear">${icon('gear',26)}</span></button>
    ${c.showNote?`<div class="bp-note">${L('فقاعتك المختارة هنا تظهر على رسائلك في هذه المحادثة فقط.','Your bubble picked here shows on your messages in this chat only.')}</div>`:''}
    <button class="bp-row" onclick="bubblePickCtx.showColors=!bubblePickCtx.showColors;renderBubblePickPage()"><span>${L('لون الفقاعة','Color bubble','Color de burbuja')}</span><span class="bp-gear">${icon('gear',26)}</span></button>
    ${c.showColors?`<div class="bp-colors">${BUBBLE_COLORS.map(col=>`<button type="button" class="bp-color${c.color===col?' sel':''}" style="background:${col}" onclick="pickBubbleColor('${col}')" aria-label="${col}"></button>`).join('')}</div>`:''}
    <div class="bp-grid">
      ${tile('basic',`<span class="bubble basic-bubble" style="display:inline-block;background:${c.color}!important;color:#fff!important">${L('أهلًا!','Hello!','¡Hola!')}</span>`,L('الفقاعة الأساسية','Basic bubble','Burbuja básica'))}
      ${all.map(i=>{const owned=me.owned.includes(i.id)||(i.plus&&me.plus);
        return tile(i.id,`<span class="bubble" style="display:inline-block;${bubbleCss(i.id)}">${L('أهلًا!','Hello!','¡Hola!')}</span>`,esc(storeItemName(i)),owned?'':`<span class="bp-price">${i.price} ${L('ريال','coins')}</span>`);}).join('')}
    </div>
    <button class="bp-more" onclick="storeTab='Bubbles';openCommunityStore(${c.cid||'null'})">${icon('store',22)} ${L('المزيد من فقاعات الشات','More Chat Bubbles','Más burbujas')}</button>
  </div>`;
  pageScrollTo(0);
}
async function saveBubblePick(patch){
  const c=bubblePickCtx;
  if(c.kind==='room'){await post(`/api/rooms/${c.roomId}/settings`,patch);
    if(roomInfoData&&roomInfoData.room)Object.assign(roomInfoData.room.myPrefs,patch);
    if(chatState&&chatState.target==='room'&&chatState.id===c.roomId&&chatState.room&&chatState.room.myPrefs)Object.assign(chatState.room.myPrefs,patch);
  }else if(c.kind==='group'){await post('/api/private-groups/'+c.groupId+'/settings',patch);
    if(pgSettingsData&&pgSettingsData.groupId===c.groupId)Object.assign(pgSettingsData.prefs,patch);
    if(chatState&&chatState.target==='group'&&chatState.id===c.groupId){chatState.myPrefs=chatState.myPrefs||{};Object.assign(chatState.myPrefs,patch);}
  }else{await post('/api/dms/'+c.userId+'/settings',{...patch,communityId:c.cid||undefined});
    if(dmSettingsData)Object.assign(dmSettingsData.prefs,patch);
    if(chatState&&chatState.target==='dm'&&chatState.id===c.userId){chatState.myPrefs=chatState.myPrefs||{};Object.assign(chatState.myPrefs,patch);}}
}
async function pickBubbleHere(id){
  const c=bubblePickCtx;if(!c)return;
  try{
    if(id!=='basic'&&!me.owned.includes(id)){
      const it=(boot.store||[]).find(i=>i.id===id);
      if(!(it&&it.plus&&me.plus)){const d=await post('/api/store/buy',{itemId:id});me=d.user;await refreshBoot();}
    }
    await saveBubblePick({bubble:id});c.cur=id;c.changed=true;renderBubblePickPage();
    toast(L('انحفظ أسلوب الفقاعة','Bubble style saved'));
  }catch(e){toast(e.message);}
}
async function pickBubbleColor(col){
  const c=bubblePickCtx;if(!c)return;
  try{await saveBubblePick({bubble:'basic',bubbleColor:col});c.cur='basic';c.color=col;c.changed=true;renderBubblePickPage();}
  catch(e){toast(e.message);}
}
function bubblePickDone(){
  const c=bubblePickCtx;bubblePickCtx=null;if(!c)return;
  if(c.fromChat){if(c.kind==='room')openRoom(c.roomId,c.cid);else if(c.kind==='group')openPrivateGroup(c.groupId);else openDM(c.userId,c.cid?{cid:c.cid}:null);}
  else if(c.kind==='room')openRoomInfo(c.roomId,c.cid);
  else if(c.kind==='group')openPrivateGroupSettings(c.groupId);
  else openDmSettings(c.userId,c.cid);
}

async function setRoomMuteFor(roomId,cid,hours){try{await post('/api/rooms/'+roomId+'/settings',{muteForHours:hours});closeSheet();toast(L('انكتمت الإشعارات مؤقتًا','Muted for a while'));openRoomInfo(roomId,cid);}catch(e){toast(e.message);}}
function openRoomPersonas(roomId,cid){openSheet(`<h3>Role-play personas</h3><p class="muted" style="line-height:1.9">${L('إنشاء الشخصيات متوقف حاليًا.','Persona creation is paused for now.')}</p><button class="btn block" onclick="closeSheet()">إغلاق</button>`);}
function openRoomRpg(roomId,cid){openSheet(`<h3>RPG mode</h3><p class="muted" style="line-height:1.9">${L('وضع RPG متوقف حاليًا — فئات وأدوات ومستويات ومبارزات وتجارة.','RPG mode is paused for now — classes, items, levels, duels and trades.')}</p><button class="btn block" onclick="closeSheet()">إغلاق</button>`);}
function openRoomBots(roomId,cid){const r=roomInfoData?roomInfoData.room:{};openSheet(`<h3>Bots</h3><p class="muted" style="line-height:1.9">Ai Ruckus ${L('يرد عند منشنه أو الرد عليه في هذا الشات.','answers when mentioned or replied to in this chat.')}</p><div class="set-row"><span class="grow">Ai Ruckus</span><button class="switch ${r.botsEnabled!==false?'on':''}" onclick="toggleRoomSetting(${roomId},${cid},'botsEnabled',this)"></button></div><button class="btn block" style="margin-top:12px" onclick="closeSheet()">إغلاق</button>`);}
function openRoomAnnouncement(roomId,cid){
  const r=roomInfoData?roomInfoData.room:null;if(!r)return;
  const can=!!(r.canManageRoom||r.isHost||r.isCoHost);
  const cur=roomAnnouncements(r).map(x=>x.text).join('\n');
  clearTimers();closeSheet();
  view.innerHTML=`<div style="background:#fff;min-height:100dvh;color:#111">
   <div style="background:#141033;color:#fff;display:flex;align-items:center;gap:10px;padding:14px 16px">
    <button class="icon-btn" onclick="openRoomInfo(${roomId},${cid})">${icon('back',22)}</button>
    <b class="grow" style="font-size:18px">Announcement</b>
    ${can?`<button style="color:#fff;font-weight:800" onclick="saveAnnouncementPage(${roomId},${cid})">Save</button>`:''}</div>
   <textarea id="roomAnnPage" maxlength="500" ${can?'':'readonly'} placeholder="Add your Announcement here..." style="width:100%;min-height:55dvh;border:none;outline:none;padding:18px;font:inherit;font-size:17px;box-sizing:border-box;resize:none">${esc(cur)}</textarea>
   <div class="muted" style="text-align:right;padding:0 16px"><span id="roomAnnCount">${cur.length}</span>/500</div></div>`;
  const ta=document.getElementById('roomAnnPage');
  if(ta){ta.oninput=()=>{document.getElementById('roomAnnCount').textContent=ta.value.length;};if(can)setTimeout(()=>ta.focus(),60);}
}
function saveAnnouncementPage(roomId,cid){
  const text=(document.getElementById('roomAnnPage')||{}).value||'';
  openSheet(`<div style="text-align:center;padding:8px 4px"><p style="font-weight:700">Save changes to Announcement?</p>
   <button class="sheet-item" style="text-align:center;color:#2563eb" onclick="doSaveAnnouncement(${roomId},${cid},false)">Save Only</button>
   <button class="sheet-item" style="text-align:center;color:#2563eb" onclick="doSaveAnnouncement(${roomId},${cid},true)">Save and Notify Members</button>
   <button class="sheet-item" style="text-align:center;color:#888" onclick="closeSheet()">Cancel</button></div>`);
  window.__annDraft=text;
}
async function doSaveAnnouncement(roomId,cid,notifyMembers){
  const texts=String(window.__annDraft||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean).slice(0,10);
  try{const d=await post('/api/rooms/'+roomId+'/update',{announcements:texts,announceNotify:!!notifyMembers});
   if(roomInfoData&&d.room)roomInfoData.room=d.room;closeSheet();toast(L('انحفظ الإعلان','Announcement saved'));openRoomInfo(roomId,cid);
  }catch(e){toast(e.message);}
}
async function saveRoomAnnouncements(roomId,cid,texts){
  const d=await post(`/api/rooms/${roomId}/update`,{announcements:texts});
  if(roomInfoData&&d.room)roomInfoData.room=d.room;
  const st=chatState;
  if(st&&st.target==='room'&&st.id===roomId&&d.room){st.room={...st.room,...d.room};setRoomBars(st.room,cid);}
  openRoomAnnouncement(roomId,cid);
}
async function addRoomAnnouncement(roomId,cid){
  const r=roomInfoData?roomInfoData.room:null;if(!r)return;
  const text=($('#roomAnn')||{}).value?$('#roomAnn').value.trim():'';
  if(!text){toast(L('اكتب الإعلان أولًا','Write the announcement first'));return;}
  const texts=roomAnnouncements(r).map(a=>a.text);
  if(texts.length>=10){toast(L('الحد الأقصى 10 إعلانات','Maximum 10 announcements'));return;}
  try{await saveRoomAnnouncements(roomId,cid,[...texts,text]);toast(L('انضاف الإعلان','Announcement added'));}
  catch(e){toast(e.message);}
}
async function deleteRoomAnnouncement(roomId,cid,idx){
  const r=roomInfoData?roomInfoData.room:null;if(!r)return;
  const texts=roomAnnouncements(r).map(a=>a.text);
  texts.splice(idx,1);
  try{await saveRoomAnnouncements(roomId,cid,texts);toast(L('انحذف الإعلان','Announcement deleted'));}
  catch(e){toast(e.message);}
}
function openRoomRules(roomId,cid){
  const r=roomInfoData?roomInfoData.room:null;if(!r)return;
  openSheet(`<h3>${icon('scales',18)} Chat rules • قوانين الشات</h3>
    <div class="card" style="margin:0 0 12px;white-space:pre-wrap;line-height:1.9">${esc(r.rules||'احترام جميع الأعضاء، ممنوع الإساءة أو السبام، والالتزام بموضوع الغرفة وقوانين المجتمع.')}</div>
    ${(r.canManageRoom||r.isHost||r.isCoHost)?`<textarea id="roomRules" rows="6" placeholder="${L('اكتب قوانين الشات','Write chat rules','Escribe las reglas del chat','Escreva as regras do chat','Напишите правила чата')}">${esc(r.rules||'')}</textarea>
    <button class="btn primary block" onclick="saveRoomField(${roomId},${cid},'rules','roomRules')">حفظ القوانين</button>`:''}
    <button class="btn block" style="margin-top:9px" onclick="closeSheet()">إغلاق</button>`);
}
async function saveRoomField(roomId,cid,field,inputId){
  try{await post(`/api/rooms/${roomId}/update`,{[field]:document.getElementById(inputId).value});
  closeSheet();toast(L('انحفظ ','Saved ','Guardado ','Salvo ','Сохранено '));openRoomInfo(roomId,cid);
 }catch(e){toast(e.message);}
}
function openEditRoom(roomId,cid){
  const d=roomInfoData;if(!d)return;const r=d.room,c=d.community;
  let bannerData=r.banner||r.cover||'';
  openSheet(`<h3>${icon('pencil',18)} تحرير الغرفة</h3>
    <div id="roomPreview">${roomBannerHtml(r,c,120)}</div>
    <label class="muted">اسم الغرفة</label><input id="erName" value="${esc(r.name)}">
    <label class="muted">وصف قصير يظهر تحت الاسم</label><input id="erDesc" value="${esc(r.description||'')}">
    <label class="muted">الوصف الطويل في صفحة المعلومات</label>
    <textarea id="erLong" rows="7" placeholder="${L('اكتب وصف الغرفة وقوانينها وروابطها المساعدة','Write the room description, rules and helpful links','Escribe la descripción, reglas y enlaces útiles','Escreva a descrição, regras e links úteis','Напишите описание комнаты, правила и полезные ссылки')}">${esc(r.longDescription||'')}</textarea>
    <label class="muted">${L('إعلانات الغرفة (كل سطر إعلان، حتى 10)','Room announcements (one per line, up to 10)','Anuncios de la sala (uno por línea, hasta 10)','Anúncios da sala (um por linha, até 10)','Объявления комнаты (по одному в строке, до 10)')}</label>
    <textarea id="erAnn" rows="3" placeholder="Announcement">${esc(r.announcement||'')}</textarea>
    <label class="muted">قوانين الشات</label>
    <textarea id="erRules" rows="5" placeholder="Chat rules">${esc(r.rules||'')}</textarea>
    <div class="row" style="flex-wrap:wrap">
      <label class="btn" style="cursor:pointer">${icon('image',18)} بانر من الاستديو<input type="file" accept="image/*" id="erBanner" class="hidden"></label>
      <label class="btn" style="cursor:pointer">${icon('camera',18)} كاميرا<input type="file" accept="image/*" capture="environment" id="erBannerCam" class="hidden"></label>
      <button class="btn red" id="erBannerDel">حذف البانر</button>
    </div>
    <p class="muted" style="margin-top:8px;line-height:1.8">${L('المعاينة أعلى النموذج تتحدث مع الاسم والوصف والبانر قبل الحفظ.','The preview above updates with the name, description and banner before saving.','La vista previa se actualiza con el nombre, la descripción y el banner antes de guardar.','A prévia acima atualiza com nome, descrição e banner antes de salvar.','Предпросмотр выше обновляется с названием, описанием и баннером до сохранения.')}</p>
    <button class="btn primary block" id="erSave" style="margin-top:12px">حفظ تحرير الغرفة</button>
    <button class="btn block" style="margin-top:9px" onclick="closeSheet()">إلغاء</button>`);
  const preview=()=>{
    const tmp={...r,name:$('#erName').value||r.name,description:$('#erDesc').value,banner:bannerData,cover:bannerData};
    $('#roomPreview').innerHTML=roomBannerHtml(tmp,c,120);
  };
  $('#erName').oninput=preview;$('#erDesc').oninput=preview;
  const onFile=async e=>{const f=e.target.files[0];if(!f)return;
  bannerData=await fileToDataUrl(f,1600);preview();toast(L('تم اختيار البانر، اضغط حفظ','Banner selected — tap Save','Banner elegido: toca Guardar','Banner selecionado — toque em Salvar','Баннер выбран — нажмите «Сохранить»'));};
  $('#erBanner').onchange=onFile;$('#erBannerCam').onchange=onFile;
 $('#erBannerDel').onclick=()=>{bannerData='';preview();toast(L('سيُحذف البانر عند الحفظ','The banner will be deleted when you save','El banner se eliminará al guardar','O banner será excluído ao salvar','Баннер будет удалён при сохранении'));};
  $('#erSave').onclick=async()=>{
    try{await post(`/api/rooms/${roomId}/update`,{
      name:$('#erName').value,description:$('#erDesc').value,longDescription:$('#erLong').value,
      announcement:$('#erAnn').value,rules:$('#erRules').value,banner:bannerData});
   closeSheet();toast(L('انحفظ تحرير الغرفة ','Room edits saved ','Edición de la sala guardada ','Edição da sala salva ','Изменения комнаты сохранены '));openRoomInfo(roomId,cid);
  }catch(e){toast(e.message);}
  };
}
function openTransferHost(roomId,cid){
  const d=roomInfoData;if(!d)return;
  const others=d.members.filter(m=>m.id!==d.room.hostId);
  const pending=d.room.hostTransferRequest;
  openSheet(`<h3>${icon('crown',18)} ${L('نقل الهوست','Transfer Host')}</h3>
    <p class="muted" style="line-height:1.9">${L('يصل العضو طلب نقل، وإذا قبله يصير هو الهوست الجديد. إذا رفض يبقى الهوست الحالي.','The member gets a transfer request; if they accept they become the new host. If they decline, the current host stays.')}</p>
    ${pending?`<p class="muted" style="text-align:center;padding:8px">${L('يوجد طلب معلّق حاليًا — إرسال طلب جديد يستبدله.','A request is currently pending — sending a new one replaces it.')}</p>`:''}
    ${others.length?others.map(m=>`<button class="mrow" onclick="transferHost(${roomId},${cid},${m.id})">${avatar(m,38)}
      <span class="grow"><b>${nameTextHtml(m)}</b><br><span class="muted">${esc(m.username||'')}${m.roleBadgeVisible===false?'':' • '+roleLabel(m.role)}</span></span>${lvBadge(m.level)}</button>`).join('')
      :'<p class="muted" style="padding:14px;text-align:center">'+L('لا أعضاء آخرين لنقل الهوست إليهم','No other members to transfer to')+'</p>'}
    <button class="btn block" style="margin-top:12px" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`);
}
async function transferHost(roomId,cid,userId){
  if(!confirm(L('إرسال طلب نقل الهوست لهذا العضو؟','Send a host transfer request to this member?')))return;
  try{await post('/api/rooms/'+roomId+'/transfer-host',{userId});closeSheet();
    toast(L('أُرسل طلب النقل — بانتظار قبول العضو','Transfer request sent — waiting for the member to accept'));
    openRoomInfo(roomId,cid);
  }catch(e){toast(e.message);}
}

async function openDmSettings(userId,cid=null){
  clearTimers();
  let d;try{d=await api('/api/dms/'+userId+'?limit=1&read=0'+(cid?'&communityId='+cid:''));}
  catch(e){toast(e.message);return;}
  const o=d.other,prefs=d.myPrefs||{notify:'all',pinned:false,bubble:'',background:''};
  dmSettingsData={userId,cid,other:o,prefs};
  const chev='<span class="chev">›</span>';
  const row=(ic,label,sub,onclick,extra='')=>`<button class="set-row" onclick="${onclick}"><span class="set-ic">${icon(ic,21)}</span><span class="grow">${label}${sub?`<small>${sub}</small>`:''}</span>${extra}${chev}</button>`;
  const chip=(u,label,onclick)=>`<button class="room-member-chip" onclick="${onclick}">${avatar(u,52)}<span class="nm">${esc(label)}</span></button>`;
  view.innerHTML=`<div class="room-info">
    <div class="mc-head" style="background:#fff"><button class="icon-btn" aria-label="${L('عودة للمحادثة','Back to chat')}" onclick="openDM(${userId},${cid?'{cid:'+cid+'}':'null'})">${icon('back',22)}</button>
      <h2>${L('إعدادات المحادثة','Chat settings')}</h2><span style="width:38px"></span></div>
    <div class="room-members-row" style="margin-top:0;border-top:none">
      ${chip(me,L('أنت','You'),`openChatProfile(${me.id},${cid||'null'})`)}
      ${chip(o,memberDisplayName(o),`openChatProfile(${o.id},${cid||'null'})`)}
      <button class="room-member-chip" onclick="dmSettingsPlus(${userId},${cid||'null'})"><span class="room-invite-dot">${icon('plus',22)}</span><span class="nm">${L('إضافة','Add')}</span></button>
    </div>
    ${o.isAiBot?`<div class="room-set-group">${row('edit',L('اسم البوت عندك','Bot name for you'),nameTextHtml(o),'renameAiBot('+userId+','+(cid||'null')+')')}${row('image',L('صورة البوت عندك','Bot picture for you'),'', 'changeAiBotAvatar('+userId+','+(cid||'null')+')','<img decoding="async" src="'+esc(o.avatar||'')+'" alt="" style="width:34px;height:34px;object-fit:cover;border-radius:50%">')}</div>`:''}
    <div class="room-set-group">
      ${row('search',L('بحث في الشات','Search in chat'),'','openDmSearch('+userId+','+(cid||'null')+')')}
      ${row('star',L('الرسائل المفضلة','Favorite messages'),'','openDmFavMessages('+userId+','+(cid||'null')+')')}
      <button class="set-row danger" onclick="openDmClear(${userId},${cid||'null'})"><span class="set-ic">${icon('trash',21)}</span><span class="grow">${L('مسح الشات','Clear chat')}</span>${chev}</button>
    </div>
    <div class="room-set-group">
      ${row('bell',L('إشعارات هذه الغرفة','Notifications for this room'),notifyLabel(prefs.notify),'openDmNotify('+userId+','+(cid||'null')+')')}
      <div class="set-row"><span class="set-ic">${icon('pin',21)}</span><span class="grow">${L('تثبيت في دردشاتي','Pin to My Chats')}</span><button class="switch ${prefs.pinned?'on':''}" onclick="toggleDmPin(${userId},this,${cid||'null'})" aria-label="${L('تثبيت في دردشاتي','Pin to My Chats')}"></button></div>
      ${row('chat',L('ستايل فقاعة الشات','Chat Bubble Style'),'','openDmBubble('+userId+','+(cid||'null')+')','<span class="bubble-preview" style="'+bubbleCss(prefs.bubble==='basic'?'':(prefs.bubble||''))+'">Aa</span>')}
      ${row('image',L('تغيير الخلفية','Change Background'),'','openDmBackground('+userId+','+(cid||'null')+')','<span class="bg-preview" style="'+(prefs.background?bgCss(prefs.background):'background:linear-gradient(150deg,#7c3aed,#241a52)')+'"></span>')}
    </div>
    <div class="room-set-group">
      ${row('ban',o.blockedByMe?L('إلغاء الحظر','Unblock'):L('حظر','Block'),'','blockUser('+o.id+','+(!o.blockedByMe)+')')}
      ${row('flag',L('بلاغ','Report'),'','reportTarget(\'user\','+o.id+','+(cid||'null')+')')}
    </div>
    <button class="leave-conv" onclick="openDmLeave(${userId},${cid||'null'})">${L('مغادرة المحادثة','Leave Conversation')}</button>
    <div style="height:30px"></div>
  </div>`;
  window.scrollTo(0,0);
}
function renameAiBot(userId,cid){
  const cur=(boot&&boot.aiBot&&boot.aiBot.customName)||'';
  openSheet(`<h3>${icon('edit',18)} ${L('اسم البوت عندك','Bot name for you')}</h3>
    <p style="color:#666;font-size:14px;margin:4px 0 12px">${L('سمّه بكيفك، الاسم يبان عندك بس. اتركه فاضي يرجع Ai Ruckus','Name it your way — only you see it. Leave empty for Ai Ruckus')}</p>
    <input id="aiBotNameInp" maxlength="30" value="${esc(cur)}" placeholder="Ai Ruckus" style="width:100%;padding:13px;border:1px solid #ddd;border-radius:8px;font:inherit;font-size:16px;box-sizing:border-box">
    <button class="btn block" style="margin-top:12px" onclick="saveAiBotName(${userId},${cid||'null'})">${L('حفظ','Save')}</button>`);
  setTimeout(()=>{const i=document.getElementById('aiBotNameInp');if(i)i.focus();},50);
}
async function saveAiBotName(userId,cid){
  const name=(document.getElementById('aiBotNameInp')||{}).value||'';
  try{const r=await api('/api/profile/ai-bot-name',{method:'POST',body:JSON.stringify({name})});
    if(boot&&boot.aiBot){boot.aiBot.name=r.name;boot.aiBot.customName=r.aiBotName;}
    if(me)me.aiBotName=r.aiBotName;
    closeSheet();toast(L('انحفظ الاسم','Name saved'));openDmSettings(userId,cid);
  }catch(e){toast(e.message);}
}
function changeAiBotAvatar(userId,cid){
  const cur=(boot&&boot.aiBot&&boot.aiBot.customAvatar)||'';
  openSheet(`<h3>${icon('image',18)} ${L('صورة البوت عندك','Bot picture for you')}</h3>
    <p style="color:#666;font-size:14px;margin:4px 0 12px">${L('اختر صورة للبوت، تظهر عندك بس بدل الروبوت','Pick a picture for the bot — only you see it instead of the robot')}</p>
    <div style="text-align:center;margin:8px 0"><img decoding="async" src="${esc((boot&&boot.aiBot&&boot.aiBot.avatar)||'/ai-robot.png?v=1')}" alt="" style="max-width:120px;max-height:120px;width:auto;height:auto;object-fit:contain;background:transparent"></div>
    <button class="btn block" onclick="pickAiBotAvatar(${userId},${cid||'null'})">${L('اختيار صورة','Choose picture')}</button>
    ${cur?`<button class="btn block" style="margin-top:10px;background:#f3f4f6;color:#111" onclick="saveAiBotAvatar(${userId},${cid||'null'},'')">${L('رجّع الروبوت','Back to the robot')}</button>`:''}`);
}
function pickAiBotAvatar(userId,cid){
  pickImage(img=>saveAiBotAvatar(userId,cid,img),400,true);
}
async function saveAiBotAvatar(userId,cid,avatar){
  try{const r=await api('/api/profile/ai-bot-avatar',{method:'POST',body:JSON.stringify({avatar})});
    if(boot&&boot.aiBot){boot.aiBot.avatar=r.avatar;boot.aiBot.customAvatar=r.aiBotAvatar;}
    if(me)me.aiBotAvatar=r.aiBotAvatar;
    closeSheet();toast(L('انحفظت الصورة','Picture saved'));openDmSettings(userId,cid);
  }catch(e){toast(e.message);}
}
function dmSettingsPlus(userId,cid){
  openSheet(`<h3>${icon('plus',18)} ${L('إضافة','Add')}</h3>
    <button class="sheet-item" onclick="closeSheet();openChatProfile(${userId},${cid||'null'})">${icon('user',18)} ${L('عرض البروفايل','View profile')}</button>
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,null,true);
}
function openDmNotify(userId,cid){
  const cur=dmSettingsData?dmSettingsData.prefs.notify:'all';
  const opt=(v,l,sub)=>`<button class="sheet-item" style="text-align:start" onclick="setDmNotify(${userId},${cid||'null'},'${v}')">${cur===v?icon('check',18):'○'} ${l}<br><span class="muted">${sub}</span></button>`;
  openSheet(`<h3>${icon('bell',18)} ${L('إشعارات هذه الغرفة','Notifications for this room')}</h3>
    ${opt('all',L('كل الرسائل','All messages'),L('إشعار عند كل رسالة جديدة','Notify on every new message'))}
    ${opt('mentions',L('المنشن فقط','Mentions only'),L('إشعار إذا ذُكرت بـ @ فقط','Notify only when mentioned'))}
    ${opt('mute',L('كتم الإشعارات','Mute notifications'),L('لن تصلك إشعارات من هذه المحادثة','No notifications from this chat'))}
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,null,true);
}
async function setDmNotify(userId,cid,notify){
  try{await post('/api/dms/'+userId+'/settings',{notify,communityId:cid||undefined});closeSheet();toast(L('انحفظ إعداد الإشعارات','Notification setting saved'));openDmSettings(userId,cid);}
  catch(e){toast(e.message);}
}
async function toggleDmPin(userId,btn,cid=null){
  const on=!btn.classList.contains('on');
  try{await post('/api/dms/'+userId+'/settings',{pinned:on,communityId:cid||undefined});btn.classList.toggle('on',on);
    if(dmSettingsData)dmSettingsData.prefs.pinned=on;
    toast(on?L('ثُبتت المحادثة أعلى دردشاتي','Chat pinned to top of My Chats'):L('أُلغي تثبيت المحادثة','Chat unpinned'));}
  catch(e){toast(e.message);}
}
function openDmBackground(userId,cid){
  const cur=dmSettingsData?dmSettingsData.prefs.background:'';
  openSheet(`<h3>${icon('image',18)} ${L('تغيير الخلفية','Change Background')}</h3>
    <p class="muted" style="line-height:1.8">${L('خلفية تظهر خلف رسائل هذه المحادثة عندك.','A background shown behind this chat’s messages for you.')}</p>
    ${bgPickerHtml(cur||'','pickDmBg')}
    <button class="btn block" style="margin-top:12px" onclick="closeSheet()">${L('إغلاق','Close')}</button>`);
}
async function pickDmBg(val){
  const d=dmSettingsData;if(!d)return;
  if(val==='upload'){pickImage(async img=>{try{await post('/api/dms/'+d.userId+'/settings',{background:img,communityId:d.cid||undefined});closeSheet();toast(L('انحفظت الخلفية','Background saved'));openDmSettings(d.userId,d.cid);}catch(e){toast(e.message);}},900);return;}
  try{await post('/api/dms/'+d.userId+'/settings',{background:val,communityId:d.cid||undefined});if(dmSettingsData)dmSettingsData.prefs.background=val;if(chatState&&chatState.target==='dm'&&chatState.id===d.userId)chatState.myPrefs={...(chatState.myPrefs||{}),background:val};closeSheet();toast(L('انحفظت الخلفية','Background saved'));openDmSettings(d.userId,d.cid);}
  catch(e){toast(e.message);}
}
async function toggleGroupFavMessage(groupId,messageId){
  const st=chatState;const m=st?st.messages.find(x=>x.id===messageId):null;
  try{const d=await post('/api/private-groups/'+groupId+'/favorites',{messageId,favorite:m?!m.favorite:undefined});
    if(m){m.favorite=d.favorite;const row=document.getElementById('msg-'+messageId);
      if(row)row.outerHTML=safeMsgRow(m,null,null,{dm:false});}
    toast(d.favorite?L('أُضيفت للمفضلة','Added to favorites'):L('أُزيلت من المفضلة','Removed from favorites'));
  }catch(e){toast(e.message);}
}
async function toggleDmFavMessage(userId,messageId,btn){
  const st=chatState,m=st?st.messages.find(x=>x.id===messageId):null;
  try{const d=await post('/api/dms/'+userId+'/favorites',{messageId,favorite:m?!m.favorite:undefined,communityId:st&&st.target==='dm'?st.cid||undefined:undefined});
    if(m)m.favorite=!!d.favorite;
    if(btn)btn.innerHTML=d.favorite?icon('star',16):icon('star-o',16);
    toast(d.favorite?L('أضيفت للمفضلة','Added to favorites'):L('أزيلت من المفضلة','Removed from favorites'));}
  catch(e){toast(e.message);}
}
async function openDmFavMessages(userId,cid){
  try{const d=await api('/api/dms/'+userId+'/favorites'+(cid?'?communityId='+cid:''));
    openSheet(`<h3>${icon('star',18)} ${L('الرسائل المفضلة','Favorite messages')}</h3>
      ${d.messages.length?d.messages.map(m=>`<div class="mrow">${avatar(m.author,34)}
        <span class="grow" onclick="closeSheet();openDM(${userId},${cid?'{cid:'+cid+'}':'null'},${m.id})" style="cursor:pointer">
        <b>${esc(m.author?m.author.name:'عضو')}</b><br><span class="muted ell" style="display:block">${esc(m.body)}</span></span>
        <button class="btn" onclick="toggleDmFavMessage(${userId},${m.id});setTimeout(()=>openDmFavMessages(${userId},${cid||'null'}),350)">${L('إلغاء','Remove')} ${icon('star',18)}</button></div>`).join('')
        :'<p class="muted" style="text-align:center;padding:18px;line-height:1.9">'+L('لا رسائل مفضلة بعد. اضغط مطوّلًا على أي رسالة واختر «تفضيل الرسالة».','No favorite messages yet. Long-press any message and choose Favorite message.')+'</p>'}
      <button class="btn block" style="margin-top:12px" onclick="closeSheet()">${L('إغلاق','Close')}</button>`);
  }catch(e){toast(e.message);}
}
function openDmClear(userId,cid){
  openSheet(`<h3>${icon('trash',18)} ${L('مسح الشات','Clear chat')}</h3>
    <p class="muted" style="line-height:1.9">${L('تختفي الرسائل القديمة من شاشتك فقط وتبقى عند الطرف الثاني.','Old messages disappear from your screen only and stay with the other person.')}</p>
    <button class="btn red block" style="margin-top:12px" onclick="clearDmChat(${userId},${cid||'null'})">${L('مسح الشات من عندي فقط','Clear chat for me only')}</button>
    <button class="btn block" style="margin-top:9px" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`);
}
async function clearDmChat(userId,cid){
  try{await post('/api/dms/'+userId+'/clear',{communityId:cid||undefined});closeSheet();toast(L('مُسح الشات من عندك فقط','Chat cleared for you only'));openDM(userId,cid?{cid}:null);}
  catch(e){toast(e.message);}
}
function openDmLeave(userId,cid){
  openSheet(`<h3>${icon('back',18)} ${L('مغادرة المحادثة','Leave Conversation')}</h3>
    <p class="muted" style="line-height:1.9">${L('يظهر عند الطرف الثاني إنك غادرت المحادثة، وما تقدرون تسولفون إلا بدعوة جديدة يقبلها أو يرفضها. وإذا غادر هو بعد، ينحذف الشات نهائيًا.','The other person will see that you left, and you can only chat again through a new invitation they accept or decline. If they leave too, the chat is deleted for good.','La otra persona verá que saliste, y solo podrán chatear de nuevo con una invitación que acepte o rechace. Si también sale, el chat se elimina.')}</p>
    <button class="btn red block" style="margin-top:12px" onclick="leaveDmChat(${userId},${cid||'null'})">${L('مغادرة المحادثة','Leave Conversation')}</button>
    <button class="btn block" style="margin-top:9px" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`);
}
async function leaveDmChat(userId,cid){
  try{const d=await post('/api/dms/'+userId+'/leave',{communityId:cid||undefined});closeSheet();myChatsCache=null;
    toast(d&&d.deleted?L('غادرتما المحادثة — انحذف الشات','You both left — the chat was deleted','Ambos salieron: el chat se eliminó')
      :L('غادرت المحادثة — بيظهر عنده إنك غادرت','You left — they will see that you left','Saliste: verá que saliste'));
    if(cid)openCommunityDMs(cid);else renderChats();}
  catch(e){toast(e.message);}
}


function openDmInviteDialog(userId,cid){
  const comm=cid?((curComm&&curComm.id===cid)?curComm:((boot&&boot.communities)||[]).find(x=>x.id===cid)):null;
  const scope=isAiBotDm(userId)?L('شات واحد بكل المجتمعات والعالمي','One chat in every community and global','Un solo chat en todas las comunidades y global')
    :cid?L('محادثة خاصة بمجتمع ','Private chat in ','Chat privado en ')+esc(comm?comm.name:'')
    :L('محادثة خاصة عالمية','Global private chat','Chat privado global');
  openSheet(`<div class="dm-invite-dialog"><h3>${L('إرسال دعوة محادثة','Send Chat Invite','Enviar invitación de chat')}</h3>
    <span class="dm-invite-scope">${scope}</span>
    <textarea id="dmInviteMsg" maxlength="300" placeholder="${L('رسالة الدعوة (اختيارية)','Invite message (optional)','Mensaje de invitación (opcional)')}"></textarea>
    <div class="dm-invite-dialog-foot"><button class="cancel" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar')}</button><button class="send" onclick="dmInviteSend(${userId},${cid||'null'},this)">${L('إرسال','Send','Enviar')}</button></div></div>`,'dm-invite-sheet');
  setTimeout(()=>{const t=document.getElementById('dmInviteMsg');if(t)t.focus();},80);
}
function dmInviteSend(userId,cid,btn){
  const t=document.getElementById('dmInviteMsg');
  dmInviteAction(userId,cid,'send',btn,t?t.value.trim():'');
}
async function dmInviteAction(userId,cid,action,btn,message){
  if(btn)btn.disabled=true;
  try{
    await post('/api/dms/'+userId+'/invite',{action,communityId:cid||undefined,message:action==='send'?(message||''):undefined});
    closeSheet();
    myChatsCache=null;
    toast(action==='accept'?L('قبلت الدعوة — بدأت المحادثة','Invitation accepted — chat started')
      :action==='decline'?L('رفضت الدعوة','Invitation declined')
      :action==='cancel'?L('أُلغيت الدعوة','Invitation cancelled')
      :L('أُرسلت دعوة المحادثة','Chat invitation sent'));
    await openDM(userId,cid?{cid}:null);
  }catch(e){if(btn)btn.disabled=false;toast(e.message);}
}
async function openPrivateGroupSettings(groupId){
  clearTimers();
  let d;try{d=await api('/api/private-groups/'+groupId+'?limit=1&read=0');}
  catch(e){toast(e.message);return;}
  const g=d.group,prefs=d.myPrefs||{notify:'all',pinned:false,bubble:'',background:''};
  pgSettingsData={groupId,g,prefs};
  const owner=g.myStatus==='owner';
  const chev='<span class="chev">›</span>';
  const row=(ic,label,sub,onclick,extra='')=>`<button class="set-row" onclick="${onclick}"><span class="set-ic">${icon(ic,21)}</span><span class="grow">${label}${sub?`<small>${sub}</small>`:''}</span>${extra}${chev}</button>`;
  const chip=(u,label,onclick)=>`<button class="room-member-chip" onclick="${onclick}">${avatar(u,52)}<span class="nm">${esc(label)}</span></button>`;
  view.innerHTML=`<div class="room-info">
    <div class="mc-head" style="background:#fff"><button class="icon-btn" aria-label="${L('عودة للمحادثة','Back to chat')}" onclick="openPrivateGroup(${groupId})">${icon('back',22)}</button>
      <h2>${L('إعدادات المحادثة','Chat settings')}</h2><span style="width:38px"></span></div>
    <div class="room-members-row" style="margin-top:0;border-top:none">
      ${g.members.map(m=>chip(m,m.id===me.id?L('أنت','You'):memberDisplayName(m),`openChatProfile(${m.id},null)`)).join('')}
      ${owner?`<button class="room-member-chip" onclick="openPrivateGroupInvite(${groupId})"><span class="room-invite-dot">${icon('plus',22)}</span><span class="nm">${L('إضافة','Add')}</span></button>`:''}
    </div>
    <div class="room-set-group">
      ${row('search',L('بحث في الشات','Search in chat'),'','openPrivateGroupSearch('+groupId+')')}
      ${row('star',L('الرسائل المفضلة','Favorite messages'),'','openPrivateGroupFavMessages('+groupId+')')}
      <button class="set-row danger" onclick="openPrivateGroupClear(${groupId})"><span class="set-ic">${icon('trash',21)}</span><span class="grow">${L('مسح الشات','Clear chat')}</span>${chev}</button>
    </div>
    <div class="room-set-group">
      ${row('bell',L('إشعارات هذه الغرفة','Notifications for this room'),notifyLabel(prefs.notify),'openPrivateGroupNotify('+groupId+')')}
      <div class="set-row"><span class="set-ic">${icon('pin',21)}</span><span class="grow">${L('تثبيت في دردشاتي','Pin to My Chats')}</span><button class="switch ${prefs.pinned?'on':''}" onclick="togglePrivateGroupPin(${groupId},this)" aria-label="${L('تثبيت في دردشاتي','Pin to My Chats')}"></button></div>
      ${row('chat',L('ستايل فقاعة الشات','Chat Bubble Style'),'','openGroupBubble('+groupId+')','<span class="bubble-preview" style="'+bubbleCss(prefs.bubble==='basic'?'':(prefs.bubble||''))+'">Aa</span>')}
      ${row('image',L('تغيير الخلفية','Change Background'),'','openPrivateGroupBackground('+groupId+')','<span class="bg-preview" style="'+(prefs.background?bgCss(prefs.background):'background:linear-gradient(150deg,#7c3aed,#241a52)')+'"></span>')}
    </div>
    ${owner?`<div class="room-set-group">
      <div class="set-row"><span class="set-ic">${icon('edit',21)}</span><span class="grow">${L('اسم القروب','Group name','Nombre del grupo')}</span></div>
      <div style="display:flex;gap:8px;padding:0 14px 14px"><input id="pgRename" maxlength="60" value="${esc(g.name||'')}" placeholder="${L('اسم القروب','Group name','Nombre del grupo')}" style="flex:1">
      <button class="btn primary" onclick="renamePrivateGroup(${groupId})">${L('حفظ الاسم','Save name','Guardar nombre')}</button></div>
    </div>`:''}
    ${!owner&&g.myStatus==='member'?`<button class="leave-conv" onclick="leavePrivateGroup(${groupId})">${L('مغادرة القروب','Leave group','Salir del grupo')}</button>`:''}
    <div style="height:30px"></div>
  </div>`;
  window.scrollTo(0,0);
}
function openPrivateGroupNotify(groupId){
  const cur=pgSettingsData?pgSettingsData.prefs.notify:'all';
  const opt=(v,l,sub)=>`<button class="sheet-item" style="text-align:start" onclick="setPrivateGroupNotify(${groupId},'${v}')">${cur===v?icon('check',18):'○'} ${l}<br><span class="muted">${sub}</span></button>`;
  openSheet(`<h3>${icon('bell',18)} ${L('إشعارات هذه الغرفة','Notifications for this room')}</h3>
    ${opt('all',L('كل الرسائل','All messages'),L('إشعار عند كل رسالة جديدة','Notify on every new message'))}
    ${opt('mentions',L('المنشن فقط','Mentions only'),L('إشعار إذا ذُكرت بـ @ فقط','Notify only when mentioned'))}
    ${opt('mute',L('كتم الإشعارات','Mute notifications'),L('لن تصلك إشعارات من هذه المحادثة','No notifications from this chat'))}
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,null,true);
}
async function setPrivateGroupNotify(groupId,notify){
  try{await post('/api/private-groups/'+groupId+'/settings',{notify});closeSheet();toast(L('انحفظ إعداد الإشعارات','Notification setting saved'));openPrivateGroupSettings(groupId);}
  catch(e){toast(e.message);}
}
async function togglePrivateGroupPin(groupId,btn){
  const on=!btn.classList.contains('on');
  try{await post('/api/private-groups/'+groupId+'/settings',{pinned:on});btn.classList.toggle('on',on);
    if(pgSettingsData)pgSettingsData.prefs.pinned=on;
    toast(on?L('ثُبتت المحادثة أعلى دردشاتي','Chat pinned to top of My Chats'):L('أُلغي تثبيت المحادثة','Chat unpinned'));}
  catch(e){toast(e.message);}
}
function openPrivateGroupBackground(groupId){
  const cur=pgSettingsData?pgSettingsData.prefs.background:'';
  openSheet(`<h3>${icon('image',18)} ${L('تغيير الخلفية','Change Background')}</h3>
    <p class="muted" style="line-height:1.8">${L('خلفية تظهر خلف رسائل هذه المحادثة عندك.','A background shown behind this chat’s messages for you.')}</p>
    ${bgPickerHtml(cur||'','pickPrivateGroupBg')}
    <button class="btn block" style="margin-top:12px" onclick="closeSheet()">${L('إغلاق','Close')}</button>`);
}
async function pickPrivateGroupBg(val){
  const d=pgSettingsData;if(!d)return;
  if(val==='upload'){pickImage(async img=>{try{await post('/api/private-groups/'+d.groupId+'/settings',{background:img});closeSheet();toast(L('انحفظت الخلفية','Background saved'));openPrivateGroupSettings(d.groupId);}catch(e){toast(e.message);}},900);return;}
  try{await post('/api/private-groups/'+d.groupId+'/settings',{background:val});if(pgSettingsData)pgSettingsData.prefs.background=val;if(chatState&&chatState.target==='group'&&chatState.id===d.groupId)chatState.myPrefs={...(chatState.myPrefs||{}),background:val};closeSheet();toast(L('انحفظت الخلفية','Background saved'));openPrivateGroupSettings(d.groupId);}
  catch(e){toast(e.message);}
}
async function openPrivateGroupFavMessages(groupId){
  try{const d=await api('/api/private-groups/'+groupId+'/favorites');
    openSheet(`<h3>${icon('star',18)} ${L('الرسائل المفضلة','Favorite messages')}</h3>
      ${d.messages.length?d.messages.map(m=>`<div class="mrow">${avatar(m.author,34)}
        <span class="grow" onclick="closeSheet();openPrivateGroup(${groupId},${m.id})" style="cursor:pointer">
        <b>${esc(m.author?m.author.name:'عضو')}</b><br><span class="muted ell" style="display:block">${esc(m.body)}</span></span></div>`).join('')
        :'<p class="muted" style="text-align:center;padding:18px;line-height:1.9">'+L('لا رسائل مفضلة بعد. اضغط مطوّلًا على أي رسالة واختر «تفضيل الرسالة».','No favorite messages yet. Long-press any message and choose Favorite message.')+'</p>'}
      <button class="btn block" style="margin-top:12px" onclick="closeSheet()">${L('إغلاق','Close')}</button>`);}
  catch(e){toast(e.message);}
}
function openPrivateGroupClear(groupId){
  openSheet(`<h3>${icon('trash',18)} ${L('مسح الشات','Clear chat')}</h3>
    <p class="muted" style="line-height:1.9">${L('تختفي الرسائل القديمة من شاشتك فقط وتبقى عند البقية.','Old messages disappear from your screen only and stay with the others.')}</p>
    <button class="btn red block" style="margin-top:12px" onclick="clearPrivateGroupChat(${groupId})">${L('مسح الشات من عندي فقط','Clear chat for me only')}</button>
    <button class="btn block" style="margin-top:9px" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`);
}
async function clearPrivateGroupChat(groupId){
  try{await post('/api/private-groups/'+groupId+'/clear',{});closeSheet();toast(L('مُسح الشات من عندك فقط','Chat cleared for you only'));openPrivateGroup(groupId);}
  catch(e){toast(e.message);}
}
async function renamePrivateGroup(groupId){
  const name=($('#pgRename')||{}).value||'';
  try{await post('/api/private-groups/'+groupId+'/settings',{name});toast(L('انحفظ اسم القروب','Group name saved','Nombre guardado'));openPrivateGroupSettings(groupId);}
  catch(e){toast(e.message);}
}
async function togglePrivateGroupSetting(groupId,key,value){
  try{await post('/api/private-groups/'+groupId+'/settings',{[key]:value});closeSheet();openPrivateGroup(groupId);}
  catch(e){toast(e.message);}
}
async function leavePrivateGroup(groupId){
  if(!confirm(L('متأكد تغادر القروب؟','Leave this group?','¿Salir de este grupo?')))return;
  try{await post('/api/private-groups/'+groupId+'/leave',{});closeSheet();
    await refreshMyChats().catch(()=>{});tab='chats';renderChats(true);}
  catch(e){toast(e.message);}
}
function openPrivateGroupSearch(groupId){
  openSheet(`<h3>${icon('search',18)} ${L('بحث في المحادثة','Search in conversation')}</h3>
    <input id="pgQ" placeholder="${L('اكتب كلمة للبحث في الرسائل','Type a word to search messages')}">
    <button class="btn primary block" id="pgSearchGo">${L('بحث','Search')}</button>
    <div id="pgSearchRes" style="margin-top:12px"></div>`);
  let seq=0;
  const run=async()=>{
    const mySeq=++seq;const q=$('#pgQ').value.trim();if(!q)return;
    try{const d=await api('/api/private-groups/'+groupId+'/search?q='+encodeURIComponent(q));
      if(mySeq!==seq||!$('#pgSearchRes'))return;
      $('#pgSearchRes').innerHTML=d.results.length?d.results.map(m=>`
        <div class="mrow">${avatar(m.author,34)}
        <span class="grow"><b>${esc(m.author?m.author.name:'عضو')}</b><br><span class="muted ell" style="display:block">${esc(m.body)}</span></span>
        <span class="muted">${new Date(m.createdAt).toLocaleDateString(locale())}</span></div>`).join('')
        :'<p class="muted" style="text-align:center;padding:16px">'+L('لا نتائج مطابقة','No matching results')+'</p>';
    }catch(e){toast(e.message);}
  };
  $('#pgSearchGo').onclick=run;
  $('#pgQ').onkeydown=e=>{if(e.key==='Enter')run();};
  setTimeout(()=>{const i=$('#pgQ');if(i)i.focus();},60);
}
function openDmSearch(userId,cid){
  openSheet(`<h3>${icon('search',18)} ${L('بحث في المحادثة','Search in conversation')}</h3>
    <input id="dmQ" placeholder="${L('اكتب كلمة للبحث في الرسائل','Type a word to search messages')}">
    <button class="btn primary block" id="dmSearchGo">${L('بحث','Search')}</button>
    <div id="dmSearchRes" style="margin-top:12px"></div>`);
  let seq=0;
  const run=async()=>{
    const mySeq=++seq;const q=$('#dmQ').value.trim();if(!q)return;
    try{const d=await api('/api/dms/'+userId+'/search?q='+encodeURIComponent(q)+(cid?'&communityId='+cid:''));
      if(mySeq!==seq||!$('#dmSearchRes'))return;
      $('#dmSearchRes').innerHTML=d.results.length?d.results.map(m=>`
        <button class="mrow" onclick="closeSheet();openDM(${userId},${cid?'{cid:'+cid+'}':'null'},${m.id})">${avatar(m.author,34)}
        <span class="grow"><b>${esc(m.author?m.author.name:'عضو')}</b><br><span class="muted ell" style="display:block">${esc(m.body)}</span></span>
        <span class="muted">${new Date(m.createdAt).toLocaleDateString(locale())}</span></button>`).join('')
        :'<p class="muted" style="text-align:center;padding:16px">'+L('لا نتائج مطابقة','No matching results')+'</p>';
    }catch(e){toast(e.message);}
  };
  $('#dmSearchGo').onclick=run;
  $('#dmQ').onkeydown=e=>{if(e.key==='Enter')run();};
  setTimeout(()=>{const i=$('#dmQ');if(i)i.focus();},60);
}
window.__roomInfoChunk={openRoomInfo,openRoomSearch,openDmSettings,openPrivateGroupSettings,openDmInviteDialog,dmInviteAction,renderBubblePickPage,openRoomBubble,openDmBubble};
