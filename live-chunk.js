/* live chunk: lazy-loaded by app.js on first use. */
async function liveBlockParticipant(uid){
  if(!confirm(L('حظر هذا العضو؟','Block this member?','¿Bloquear a este miembro?','Bloquear este membro?','Заблокировать участника?')))return;
  try{await post(`/api/users/${uid}/block`,{blocked:true});closeSheet();
    toast(L('تم حظر المستخدم','User blocked','Usuario bloqueado','Usuário bloqueado','Пользователь заблокирован'));}
  catch(e){toast(e.message);}
}
function openGoLive(cid,dmUserId){
  if(isCommunityLocked())cid=lockedCommunityId;
  openStartLiveSheet({cid:cid||null,roomId:null});
}
const LIVE_FEATURE_KEYS_CLIENT={voice:'liveVoice',screen:'liveScreening',video:'liveVideo'};
function liveTypeOnClient(type){
  if(me&&me.isDeveloper)return true;
  return featureOnClient('live')&&featureOnClient(LIVE_FEATURE_KEYS_CLIENT[type]||'live');
}
function liveTypeOffMessage(type){
  return {voice:L('اللايف الصوتي متوقف مؤقتًا من إدارة التطبيق','Voice live is paused by the app admin'),
    screen:L('غرفة المشاهدة متوقفة مؤقتًا من إدارة التطبيق','Screening room is paused by the app admin'),
    video:L('البث المباشر متوقف مؤقتًا من إدارة التطبيق','Live stream is paused by the app admin')}[type]
    ||L('اللايف متوقف مؤقتًا','Live is paused for now');
}
function openStartLiveSheet(ctx){
  const first=['voice','screen','video'].find(liveTypeOnClient)||'voice';
  liveSheetState={cid:ctx.cid||null,roomId:ctx.roomId||null,type:first,askToTalk:true};
  renderLiveSheet();
}
const LIVE_TYPES=[
  ['voice','mic','صوتي','Voice','محادثة صوتية مع الأعضاء','Voice Chat with members','بدء لايف صوتي','Start voice live'],
  ['screen','tv','غرفة مشاهدة','Screening Room','مشاهدة فيديوهات معًا','Watch videos together','بدء غرفة مشاهدة','Start screening room'],
  ['video','video','بث مباشر','Live Stream','محادثة فيديو مع الأعضاء','Video Chat with members','بدء بث مباشر','Start live stream']
];
function renderLiveSheet(){
  const st=liveSheetState;if(!st)return;
  const availableTypes=LIVE_TYPES.filter(([type])=>liveTypeOnClient(type))
    .filter(([type])=>{const cm=curComm&&typeof modulesOf==='function'?modulesOf(curComm).chat:null;
      return !cm||(type==='screen'?cm.screening:cm.live);});
  if(!availableTypes.some(x=>x[0]===st.type)&&availableTypes.length)st.type=availableTypes[0][0];
  const cur=LIVE_TYPES.find(x=>x[0]===st.type)||LIVE_TYPES[0];
  openSheet(`<div class="ls-handle"></div>
   <div class="ls-head"><h3>${L('بدء لايف','Start a live')}</h3>
     <button class="ls-close" onclick="closeSheet()" title="${L('إغلاق','Close')}" aria-label="${L('إغلاق','Close')}">${icon('x',20)}</button></div>
   <div class="ls-sub">${L('ما نوع اللايف؟','What kind of live?')}</div>
   ${availableTypes.length?availableTypes.map(([type,ic,ar,en,arSub,enSub])=>`<button class="live-opt ${st.type===type?'on':''}" role="radio" aria-checked="${st.type===type}" onclick="selectLiveType('${type}')">
     <span class="lo-ic">${icon(ic,24)}</span>
     <span><b>${L(ar,en)}</b><small>${L(arSub,enSub)}</small></span>
     <span class="lo-radio"></span></button>`).join('')
     :`<p class="muted" style="text-align:center;padding:18px">${L('كل أنواع اللايف متوقفة مؤقتًا من إدارة التطبيق','All live types are paused by the app admin')}</p>`}
   ${availableTypes.length?`<div class="live-ask">
     <span class="lo-ic">${icon('hand',24)}</span>
     <span><b>${L('طلب التحدث','Ask to talk')}</b>
     <small>${L('الأعضاء يحتاجون موافقة المضيف ليصبحوا متحدثين صوتيين','Members require approval to be a Voice Participant')}</small></span>
     <button class="live-switch ${st.askToTalk?'on':''}" role="switch" aria-checked="${st.askToTalk}" aria-label="${L('طلب التحدث','Ask to talk')}" onclick="toggleAskToTalk()"></button>
   </div>
   <button class="live-start-btn" onclick="startLiveFromSheet()">${icon('broadcast',20)} ${L(cur[6],cur[7])}</button>`:''}`,'live-sheet');
}
function selectLiveType(type){if(!liveTypeOnClient(type)){toast(liveTypeOffMessage(type));return;}if(liveSheetState){liveSheetState.type=type;renderLiveSheet();}}
function toggleAskToTalk(){if(liveSheetState){liveSheetState.askToTalk=!liveSheetState.askToTalk;renderLiveSheet();}}
async function startLiveFromSheet(){
  const st=liveSheetState;if(!st)return;
  if(!liveTypeOnClient(st.type)){toast(liveTypeOffMessage(st.type));return;}
  if(st.type==='screen'){
    if(st.roomId){openScreenQueueCreate({cid:st.cid,roomId:st.roomId,askToTalk:st.askToTalk});return;}
    await pickScreenChat(st);return;
  }
  if(!st.roomId){await pickScreenChat(st);return;}
  try{
    const d=await post('/api/live',{type:st.type,communityId:st.cid,roomId:st.roomId,askToTalk:st.askToTalk});
    liveSheetState=null;closeSheet();
    if(st.type==='voice'&&st.roomId){
      voiceLiveCache=d.live;rtc.liveId=d.live.id;rtc.muted=true;rtc.hand=false;
      if(chatState&&chatState.target==='room'&&chatState.id===st.roomId){
        if(chatState.room){chatState.room.live=chatState.room.live||{};chatState.room.live.voice={id:d.live.id,participants:1,hostId:me.id};}
        voiceRoomPanel(chatState.room,st.cid,true);
      }else await openRoom(st.roomId,st.cid);
      startVoice(d.live.id,1);
      return;
    }
    openLive(d.live.id);
  }catch(e){toast(e.message);}
}
async function pickScreenChat(st){
  const gen=sheetGen;
  try{
    const d=await api('/api/my-chats');
    if(!sheetGenAlive(gen))return;
    const rooms=(d.rooms||[]).filter(r=>!r.archived&&(r.canManageRoom||r.canStartLive)&&(!st.cid||r.communityId===st.cid)
      &&(r.kind!=='admin'||r.canModerate));
    if(!rooms.length){toast(L('اللايف يبدأ من شات أنت هوسته أو مساعد فيه أو وكيل/قائد مجتمعه — ما عندك شات مؤهل هنا','Live starts from a chat you host, co-host, or lead — none eligible here'));return;}
    openSheet(`<div class="ls-handle"></div>
     <div class="ls-head"><h3>${L('اختر الشات للمشاهدة','Choose the chat for screening')}</h3>
       <button class="ls-close" onclick="closeSheet()" title="${L('إغلاق','Close')}" aria-label="${L('إغلاق','Close')}">${icon('x',20)}</button></div>
     <div class="ls-sub">${L('المشغّل بيطلع فوق الشات نفسه، والشات يبقى مثل ما هو.','The player appears above that same chat, and the chat stays as it is.')}</div>
     ${rooms.map(r=>`<button class="sheet-item" onclick="chooseScreenChat(${r.id},${r.communityId})">${icon('chats',18)} <span class="grow" dir="auto">${esc(r.name)}</span><span class="muted">${esc(r.communityName||'')}</span></button>`).join('')}`,'live-sheet');
  }catch(e){toast(e.message);}
}
function chooseScreenChat(roomId,cid){
  const st=liveSheetState||{askToTalk:true,type:'screen'};
  if(st.type&&st.type!=='screen'){st.roomId=roomId;st.cid=cid;startLiveFromSheet();return;}
  liveSheetState=null;
  openScreenQueueCreate({cid,roomId,askToTalk:st.askToTalk!==false});
}
async function startLive(type,cid){
  if(!liveTypeOnClient(type)){toast(liveTypeOffMessage(type));return;}
  liveSheetState={cid:cid||null,roomId:null,type,askToTalk:true};
  await pickScreenChat(liveSheetState);
}
/* ---------- Screening room playlist (Add Videos flow) ---------- */
const SCR_FILE_MAX=900*1024,SCR_QUEUE_MAX=1350*1024;
function scrFmtDur(sec){sec=Math.max(0,Math.round(+sec||0));if(!sec)return '';const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),x=sec%60;return h?h+':'+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0'):m+':'+String(x).padStart(2,'0');}
function scrYtId(url){
  let u=String(url||'').trim();
  if(!/^https?:\/\//i.test(u)&&/^(www\.|m\.)?(youtube\.com|youtube-nocookie\.com|youtu\.be)\//i.test(u))u='https://'+u;
  try{const x=new URL(u);const host=x.hostname.toLowerCase().replace(/^www\./,'').replace(/^m\./,'');
    const seg=x.pathname.split('/').filter(Boolean);let id='';
    if(host==='youtu.be')id=seg[0]||'';
    else if(host==='youtube.com'||host==='youtube-nocookie.com'){
      if(seg[0]==='watch')id=x.searchParams.get('v')||'';
      else if(['shorts','live','embed','clip','v'].includes(seg[0]))id=seg[1]||'';
    }
    return /^[\w-]{6,20}$/.test(id)?id:'';
  }catch(e){return '';}
}
function scrNormalizeUrl(url){let u=String(url||'').trim();if(!/^https?:\/\//i.test(u)&&/^(www\.|m\.)?(youtube\.com|youtube-nocookie\.com|youtu\.be)\//i.test(u))u='https://'+u;return u;}
function scrKindOf(url){
  const u=String(url||'');
  if(/^data:video\//i.test(u))return 'phone-video';
  if(/^data:audio\//i.test(u))return 'phone-music';
  if(scrYtId(u))return 'youtube';
  if(/soundcloud\.com\//i.test(u))return 'soundcloud';
  if(/twitch\.tv\//i.test(u))return 'twitch';
  if(/kick\.com\//i.test(u))return 'kick';
  if(/drive\.google\.com\//i.test(u))return 'drive';
  if(/\.(mp4|webm|mov)(\?|#|$)/i.test(u))return 'video-file';
  if(/\.(mp3|m4a|ogg|wav)(\?|#|$)/i.test(u))return 'audio-file';
  return 'link';
}
function scrSourceLabel(item){
  const k=item.kind||scrKindOf(item.url);
  return {youtube:'YouTube',soundcloud:'SoundCloud',twitch:'Twitch',kick:'Kick',drive:'Drive',
    'phone-video':L('فيديو من الجهاز','Phone video'),'phone-music':L('موسيقى من الجهاز','Phone music'),
    'video-file':L('ملف فيديو','Video file'),'audio-file':L('ملف صوتي','Audio file'),link:L('رابط','Link')}[k]||'Link';
}
function scrThumbHtml(item){
  const yt=scrYtId(item.url);
  const thumb=item.thumbnail||(yt?'https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg':'');
  const audio=(item.kind||'').includes('music')||(item.kind||'').includes('audio')||item.kind==='soundcloud';
  return `<span class="scr-thumb">${thumb?`<img decoding="async" src="${esc(thumb)}" alt="" loading="lazy">`:icon(audio?'music':'video',30)}${item.duration?`<span class="scr-dur">${scrFmtDur(item.duration)}</span>`:''}</span>`;
}
function openScreenQueueCreate(ctx){
  scrState={mode:'create',ctx:ctx||{},liveId:null,queue:[],view:'list',results:[],query:'',error:'',currentIndex:0,readonly:false};
  renderScreenSheet();
}
function openScreenQueueEdit(live,readonly){
  if(live.serverNow&&live._clockOffset===undefined)live._clockOffset=live.serverNow-Date.now();
  const cur=(live.queue||[])[live.currentIndex||0];
  scrState={mode:'edit',ctx:{},liveId:live.id,queue:JSON.parse(JSON.stringify(live.queue||[])),
    view:'list',results:[],query:'',error:'',currentIndex:live.currentIndex||0,readonly:!!readonly,
    origCurrentId:cur?cur.id:null,origPlaying:!!(live.videoState&&live.videoState.playing),
    origPosition:scrSyncPosition(live)};
  renderScreenSheet();
}
function scrHead(title,backFn){
  const st=scrState;
  return `<div class="scr-head">
    ${st.view==='list'
      ?`<button class="scr-clear" ${st.queue.length&&!st.readonly?'':'disabled'} onclick="scrClearAll()">${st.queue.length?L('مسح الكل','Clear All'):''}</button>`
      :`<button class="scr-clear" onclick="${backFn||'scrBackToList()'}">${L('رجوع','Back')}</button>`}
    <h3>${title}</h3>
    <button class="scr-chev" onclick="closeSheet()" title="${L('إغلاق','Close')}" aria-label="${L('إغلاق','Close')}">${icon('chev',22)}</button></div>`;
}
function renderScreenSheet(){
  const st=scrState;if(!st)return;
  let html='';
  if(st.view==='add'){
    const cards=[
      ['youtube','#ff0033','search',L('بحث يوتيوب','Search YouTube'),L('أضف عدة دون مغادرة','Add several without leaving')],
      ['link','#1d7fd6','link',L('لصق رابط يوتيوب','Paste a YouTube link'),'YouTube'],
      ['phone-music','#a855f7','music',L('موسيقى الجهاز','Phone music'),L('أغنية واحدة كل مرة','One song at a time')]
    ];
    html=scrHead(L('إضافة إلى القائمة','Add to the list'))+`
     <div class="scr-add-grid">${cards.map(([kind,color,ic,t,sub])=>`
       <button class="scr-add-card" onclick="scrPickSource('${kind}')">
         <span class="scr-add-ic" style="background:${color}">${icon(ic,26)}</span>
         <b>${t}</b><span>${sub}</span></button>`).join('')}</div>
     <p class="scr-note">${L('التشغيل من يوتيوب، وملفات الجهاز صوت فقط حتى 900KB للملف.','Playback is from YouTube; device files are audio only, up to 900KB each.')}</p>
     <button class="scr-cancel" onclick="scrBackToList()">${L('إلغاء','Cancel')}</button>`;
  }else if(st.view==='search'){
    html=scrHead(L('بحث يوتيوب','Search YouTube'))+`
     <div class="scr-search">
       <div class="scr-search-row"><input id="scrQ" value="${esc(st.query)}" placeholder="${L('ابحث في يوتيوب…','Search YouTube…')}"
         oninput="scrState.query=this.value" onkeydown="if(event.key==='Enter')scrSearch()">
       <button onclick="scrSearch()">${st.searching?'…':L('بحث','Search')}</button></div>
       ${st.error?`<p class="scr-note" style="color:#e5484d">${esc(st.error)}</p>`:''}
       <div>${st.results.map((r,i)=>{
         const added=st.queue.some(q=>q.url===r.url);
         return `<div class="scr-result">${scrThumbHtml(r)}
           <span class="scr-row-main"><b>${esc(r.title)}</b><span>YouTube - ${esc(r.channel||'')}</span></span>
           <button class="scr-add-btn ${added?'added':''}" onclick="scrToggleResult(${i})">${added?L('أُضيف ✓','Added ✓'):L('إضافة','Add')}</button></div>`;}).join('')}
       </div>
       ${st.results.length?`<p class="scr-note">${L('تقدر تضيف عدة فيديوهات دون مغادرة هذي الورقة.','You can add several videos without leaving this sheet.')}</p>`:''}
     </div>`;
  }else if(st.view==='link'){
    html=scrHead(L('لصق رابط','Paste a link'))+`
     <div class="scr-link">
       <input id="scrLink" dir="ltr" placeholder="https://www.youtube.com/watch?v=…" onkeydown="if(event.key==='Enter')scrPasteAdd()">
       <p class="scr-note">${L('رابط يوتيوب فقط','YouTube links only')}</p>
       ${st.error?`<p class="scr-note" style="color:#e5484d">${esc(st.error)}</p>`:''}
       <button class="scr-start on" style="width:100%;margin:16px 0 0" onclick="scrPasteAdd()">${L('إضافة إلى القائمة','Add to the list')}</button>
     </div>`;
  }else{
    const rows=st.queue.map((item,i)=>`
      <div class="scr-row" ${st.mode==='edit'&&!st.readonly?`onclick="closeSheet();scrPlayIndex(${i})" style="cursor:pointer"`:''}>${scrThumbHtml(item)}
        <span class="scr-row-main"><b>${esc(item.title||L('فيديو','Video'))}</b>
        <span>${esc(scrSourceLabel(item))}${item.channel?' - '+esc(item.channel):''}</span>
        ${st.mode==='edit'&&i===st.currentIndex?`<span class="scr-now">${L('يُشغَّل الآن','Now playing')}</span>`:''}</span>
        ${st.readonly?'':`<span class="scr-grip">
          <button onclick="scrMove(${i},-1)" aria-label="${L('نقل لأعلى','Move up')}">▲</button>
          ${icon('menu',20)}
          <button onclick="scrMove(${i},1)" aria-label="${L('نقل لأسفل','Move down')}">▼</button></span>
        <button class="scr-remove" onclick="scrRemove(${i})" aria-label="${L('حذف','Remove')}">${icon('x',18)}</button>`}
      </div>`).join('');
    const emptyCount=Math.max(1,3-st.queue.length);
    const empties=st.readonly
      ?`<p class="scr-note" style="padding:26px">${L('القائمة فاضية — المضيف ما أضاف فيديوهات بعد.','The list is empty — the host has not added videos yet.')}</p>`
      :Array.from({length:emptyCount},()=>`
        <button class="scr-row" onclick="scrOpenAdd()">
          <span class="scr-thumb">${icon('video',30)}</span>
          <span class="scr-empty-label">${L('إضافة فيديو','Add a Video')}</span></button>`).join('');
    html=scrHead(L('إضافة فيديوهات','Add Videos'))+`
     <div class="scr-rows">${rows}${empties}</div>
     ${st.readonly?'':`<button class="scr-start ${st.queue.length||st.mode==='edit'?'on':''}" ${st.queue.length||st.mode==='edit'?'':'disabled'} onclick="scrStart()">
       ${st.mode==='edit'?(st.queue.length?L('حفظ القائمة','Save list'):L('إفراغ القائمة','Clear the list')):L('ابدأ','Start')}</button>`}`;
  }
  const gen=openSheet(html,'screen-sheet');
  if(st.view==='search'){const i=$('#scrQ');if(i&&!st.results.length)setTimeout(()=>i.focus(),60);}
  if(st.view==='link'){const i=$('#scrLink');if(i)setTimeout(()=>i.focus(),60);}
  return gen;
}
function scrOpenAdd(){if(scrState&&!scrState.readonly){scrState.view='add';scrState.error='';renderScreenSheet();}}
function scrBackToList(){if(scrState){scrState.view='list';scrState.error='';renderScreenSheet();}}
function scrClearAll(){if(scrState){scrState.queue=[];scrState.currentIndex=0;renderScreenSheet();}}
function scrRemove(i){if(!scrState)return;scrState.queue.splice(i,1);
  if(i<scrState.currentIndex)scrState.currentIndex--;
  scrState.currentIndex=Math.max(0,Math.min(scrState.currentIndex,Math.max(0,scrState.queue.length-1)));
  renderScreenSheet();}
function scrMove(i,dir){
  const st=scrState;if(!st)return;const j=i+dir;
  if(j<0||j>=st.queue.length)return;
  [st.queue[i],st.queue[j]]=[st.queue[j],st.queue[i]];
  if(st.currentIndex===i)st.currentIndex=j;else if(st.currentIndex===j)st.currentIndex=i;
  renderScreenSheet();
}
function scrPickSource(kind){
  const st=scrState;if(!st)return;
  if(kind==='youtube'){st.view='search';st.error='';renderScreenSheet();return;}
  if(kind==='link'){st.view='link';st.error='';renderScreenSheet();return;}
  const input=document.createElement('input');
  input.type='file';
  input.accept=kind==='phone-music'?'audio/*':'video/*';
  input.multiple=kind!=='phone-music';
  input.onchange=()=>scrAddFiles([...input.files],kind);
  input.click();
}
function scrFileDuration(file,kind){
  return new Promise(resolve=>{
    try{
      const el=document.createElement(kind==='phone-music'?'audio':'video');
      const url=URL.createObjectURL(file);
      el.preload='metadata';el.src=url;
      el.onloadedmetadata=()=>{URL.revokeObjectURL(url);resolve(Math.round(el.duration||0));};
      el.onerror=()=>{URL.revokeObjectURL(url);resolve(0);};
      setTimeout(()=>resolve(0),2500);
    }catch(e){resolve(0);}
  });
}
async function scrAddFiles(files,kind){
  const st=scrState;if(!st||!files.length)return;
  const gen=sheetGen;
  const picked=kind==='phone-music'?files.slice(0,1):files;
  let skipped=0,tooBig=0;const addedIds=[];
  let queueBytes=st.queue.reduce((n,q)=>n+(+q.mediaSize||0),0);
  for(const file of picked){
    if(file.size>SCR_FILE_MAX||queueBytes+file.size>SCR_QUEUE_MAX){tooBig++;continue;}
    // Raw binary upload (no base64): the server stores the file outside
    // the app state and the queue references it by hash.
    const mime=file.type||(kind==='phone-music'?'audio/mpeg':'video/mp4');
    const up=await fetch('/api/screen-media',{method:'POST',headers:{'Content-Type':mime},body:file})
      .then(async r=>{const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'upload failed');return d;})
      .catch(e=>{toast(e.message);return null;});
    if(!up||!up.mediaHash){skipped++;continue;}
    queueBytes+=up.mediaSize||file.size;
    const duration=await scrFileDuration(file,kind);
    const fid='q'+Date.now()+'-'+st.queue.length;addedIds.push(fid);
    st.queue.push({id:fid,url:'',mediaHash:up.mediaHash,mediaMime:up.mediaMime,mediaSize:up.mediaSize,
      kind,source:kind,title:file.name.replace(/\.[^.]+$/,''),channel:'',thumbnail:'',duration});
  }
  st.view='list';if(sheetGenAlive(gen))renderScreenSheet();
  if(st.mode==='edit'&&addedIds.length){
    try{await scrPersistEdit();toast(L('انضاف للقائمة ✓','Added to the list ✓'));}
    catch(e){st.queue=st.queue.filter(q=>!addedIds.includes(q.id));toast(e.message);if(sheetGenAlive(gen))renderScreenSheet();}
  }
  if(tooBig)toast(L('تخطينا '+tooBig+' ملف: ملفات الجهاز صوت فقط والحد 900KB للملف','Skipped '+tooBig+' file(s): device files are audio only, 900KB per file'));
}
async function scrSearch(){
  const st=scrState;if(!st||st.searching)return;
  const q=(st.query||'').trim();if(!q)return;
  st.searching=true;st.error='';const gen=renderScreenSheet();
  try{
    const d=await api('/api/youtube-search?q='+encodeURIComponent(q));
    st.results=d.results||[];
    if(!st.results.length)st.error=L('لا نتائج — جرّب كلمة ثانية أو الصق الرابط','No results — try another word or paste the link');
  }catch(e){st.results=[];st.error=e.message;}
  st.searching=false;if(sheetGenAlive(gen))renderScreenSheet();
}
/* In edit mode (room already running) an Add must reach the server at
   once: the sheet can be swiped/closed straight from search, and a
   queue that only lives in scrState is silently discarded then —
   the user saw "Added ✓" but the video never joined the room. */
async function scrPersistEdit(){
  const st=scrState;if(!st||st.mode!=='edit')return;
  const cur=st.queue[st.currentIndex];
  const same=cur&&st.origCurrentId&&cur.id===st.origCurrentId;
  const playing=cur?(same?st.origPlaying:true):false;
  const payload={queue:st.queue,currentIndex:st.currentIndex,playing};
  if(!same)payload.position=0;
  if(scrLiveCache&&scrLiveCache.id===st.liveId&&scrLiveCache.videoState)
    payload.baseSeq=scrLiveCache.videoState.seq||0;
  const d=await post('/api/live/'+st.liveId+'/video',payload);
  st.origCurrentId=cur?cur.id:null;st.origPlaying=playing;
  if(!same)st.origPosition=0;
  if(scrLiveCache&&scrLiveCache.id===st.liveId){
    if(d&&d.live){scrLiveCache=d.live;scrLiveCache._clockOffset=(d.live.serverNow||Date.now())-Date.now();}
    scrRoomSig='';
    scrDockRefresh(true);
  }
}
async function scrToggleResult(i){
  const st=scrState;if(!st||st.saving)return;const r=st.results[i];if(!r)return;
  const at=st.queue.findIndex(q=>q.url===r.url);
  let removed=null;
  if(at>=0)removed=st.queue.splice(at,1)[0];
  else if(st.queue.length>=50){toast(L('القائمة حدها 50 عنصرًا','The list holds up to 50 items'));return;}
  else st.queue.push({...r,id:'q'+Date.now()+'-'+st.queue.length});
  const gen=renderScreenSheet();
  if(st.mode!=='edit')return;
  st.saving=true;
  try{await scrPersistEdit();toast(removed?L('انشال من القائمة','Removed from the list'):L('انضاف للقائمة ✓','Added to the list ✓'));}
  catch(e){
    if(removed)st.queue.splice(Math.min(at,st.queue.length),0,removed);
    else{const k=st.queue.findIndex(q=>q.url===r.url);if(k>=0)st.queue.splice(k,1);}
    toast(e.message);
    if(scrState===st&&sheetGenAlive(gen))renderScreenSheet();
  }
  st.saving=false;
}
async function scrPasteAdd(){
  const st=scrState;if(!st)return;
  const gen=sheetGen;
  const url=scrNormalizeUrl(($('#scrLink')?$('#scrLink').value:''));
  if(!scrYtId(url)){st.error=L('الصق رابط يوتيوب صحيح — التشغيل من يوتيوب فقط','Paste a valid YouTube link — playback is from YouTube only');renderScreenSheet();return;}
  const kind=scrKindOf(url);
  const yt=scrYtId(url);
  const item={id:'q'+Date.now()+'-'+st.queue.length,url,kind,source:kind,
    title:yt?'YouTube':(url.split('/').filter(Boolean).pop()||'Video').slice(0,80),
    channel:'',thumbnail:yt?'https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg':'',duration:0};
  /* Best-effort title/channel from the public oEmbed endpoints; the item
     is added either way with a sensible fallback title. */
  try{
    const ep=kind==='youtube'?'https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(url)
      :kind==='soundcloud'?'https://soundcloud.com/oembed?format=json&url='+encodeURIComponent(url):'';
    if(ep){
      const r=await fetch(ep);if(r.ok){const d=await r.json();
        if(d.title)item.title=d.title;
        if(d.author_name)item.channel=d.author_name;
        if(d.thumbnail_url)item.thumbnail=d.thumbnail_url;}
    }
  }catch(e){}
  if(!sheetGenAlive(gen))return;
  st.queue.push(item);st.view='list';st.error='';const gen2=renderScreenSheet();
  if(st.mode==='edit'){
    try{await scrPersistEdit();toast(L('انضاف للقائمة ✓','Added to the list ✓'));}
    catch(e){const k=st.queue.findIndex(q=>q.id===item.id);if(k>=0)st.queue.splice(k,1);toast(e.message);if(sheetGenAlive(gen2))renderScreenSheet();}
  }
}
async function scrStart(){
  const st=scrState;if(!st||(!st.queue.length&&st.mode!=='edit'))return;
  try{
    if(st.mode==='edit'){
      await scrPersistEdit();
      const roomId=scrLiveCache&&scrLiveCache.roomId,cid=scrLiveCache&&scrLiveCache.communityId;
      scrState=null;closeSheet();
      if(scrDockLiveId){scrRoomSig='';scrDockRefresh(true);}
      else if(roomId)openRoom(roomId,cid);
    }else{
      const d=await post('/api/live',{type:'screen',communityId:st.ctx.cid||null,roomId:st.ctx.roomId||null,
        queue:st.queue,askToTalk:st.ctx.askToTalk!==false});
      if(d.existing)toast(L('فيه غرفة مشاهدة شغالة أصلًا — دخلتك عليها وقائمتك ما استبدلتها','A screening room is already running — joined it; your list did not replace it'));
      const roomId=st.ctx.roomId,cid=st.ctx.cid;
      scrState=null;liveSheetState=null;closeSheet();
      if(roomId)openRoom(roomId,cid);
    }
  }catch(e){toast(e.message);}
}
/* ---------- Screening live screen helpers ---------- */
function scrSyncPosition(l){
  const vs=l.videoState||{};
  const serverNow=Date.now()+(+l._clockOffset||0);return Math.max(0,Math.floor((+vs.position||0)+(vs.playing?Math.max(0,(serverNow-(+vs.updatedAt||serverNow))/1000):0)));
}
function scrEmbedUrl(item,l){
  const url=item.url,kind=item.kind||scrKindOf(url),playing=l.videoState&&l.videoState.playing;
  const start=scrSyncPosition(l);
  if(kind==='youtube'){const id=scrYtId(url);return id?'https://www.youtube.com/embed/'+id+'?autoplay='+(playing?1:0)+'&start='+start+'&rel=0&playsinline=1&mute=1&controls=0&modestbranding=1&enablejsapi=1&origin='+encodeURIComponent(location.origin):'';}
  if(kind==='soundcloud')return 'https://w.soundcloud.com/player/?url='+encodeURIComponent(url)+'&auto_play='+(playing?'true':'false')+'&visual=true';
  if(kind==='twitch'){
    const m=url.match(/twitch\.tv\/(?:videos\/(\d+)|([\w]+))/i);
    if(!m)return '';
    return 'https://player.twitch.tv/?'+(m[1]?'video='+m[1]:'channel='+m[2])+'&parent='+encodeURIComponent(location.hostname)+'&autoplay='+(playing?'true':'false');
  }
  if(kind==='kick'){const m=url.match(/kick\.com\/([\w-]+)/i);return m?'https://player.kick.com/'+m[1]+'?autoplay='+(playing?'true':'false'):'';}
  if(kind==='drive'){const m=url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);return m?'https://drive.google.com/file/d/'+m[1]+'/preview':'';}
  return '';
}
function scrPlayerHtml(l){
  const queue=l.queue||[],item=queue[l.currentIndex||0];
  if(!item)return `<div class="scr-player"><div class="scr-audio-box">${icon('tv',40)}
    <b>${L('المضيف ما أضاف فيديوهات بعد','The host has not added videos yet')}</b>
    ${l.hostId===me.id?`<button class="btn green" onclick="scrOpenQueue()">${L('إضافة فيديوهات','Add Videos')}</button>`:''}</div></div>`;
  const kind=item.kind||scrKindOf(item.url);
  const key=esc((l.currentIndex||0)+'|'+item.url.slice(0,120));
  const embed=scrEmbedUrl(item,l);
  let inner='';
  if(embed)inner=`<iframe id="scrYtFrame" onload="scrYtListen(this)" src="${esc(embed)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen title="${esc(item.title||'Video')}"></iframe>`;
  else if(kind==='phone-video'||kind==='video-file')inner=`<video src="${esc(item.url)}" playsinline ${l.videoState.playing?'autoplay':''} data-scr-media></video>`;
  else if(kind==='phone-music'||kind==='audio-file')inner=`<div class="scr-audio-box">${icon('music',44)}<b>${esc(item.title||'')}</b><audio src="${esc(item.url)}" ${l.videoState.playing?'autoplay':''} data-scr-media></audio></div>`;
  else inner=`<div class="scr-audio-box">${icon('link',40)}<b>${esc(item.title||L('رابط','Link'))}</b>
    <a class="btn green" href="${esc(safeHttpUrl(item.url))}" target="_blank" rel="noopener">${L('فتح الرابط','Open link')}</a></div>`;
  const playing=!!(l.videoState&&l.videoState.playing);
  const pos=scrSyncPosition(l),dur=+item.duration||0;
  const pct=dur?Math.min(100,pos/dur*100):0;
  return `<div class="scr-player-wrap"><div class="scr-player" data-scr-player="${key}">${inner}</div>
   <div class="scr-ov">
    <div class="scr-ov-top">
      <button class="scr-ov-btn" onclick="scrOpenQueue()" aria-label="${L('قائمة التشغيل','Playlist')}"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5h18v2.4H3zM3 10.8h18v2.4H3zM3 16.6h11v2.4H3z"/><path d="M17.5 15.2v7l6-3.5z"/></svg></button>
      <span class="scr-ov-title" id="scrOvTitle" dir="auto">${esc(item.title||L('فيديو','Video'))}</span>
      <button class="scr-ov-btn" onclick="scrFullscreen()" aria-label="${L('ملء الشاشة','Fullscreen')}"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h6v2.4H6.4V10H4zM14 4h6v6h-2.4V6.4H14zM4 14h2.4v3.6H10V20H4zM17.6 14H20v6h-6v-2.4h3.6z"/></svg></button>
    </div>
    <button class="scr-ov-center" id="scrCenterBtn" onclick="scrCenterTap()" aria-label="${L('تشغيل','Play')}"><svg width="58" height="58" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg></button>
    <div class="scr-ov-bottom">
      <span id="scrPosTime">${scrFmtDur(pos)||'0:00'}</span>
      <div class="scr-progress" onclick="scrSeek(event)"><div class="scr-progress-track">
        <div class="scr-progress-fill" id="scrProgFill" style="width:${pct}%"></div>
        <div class="scr-progress-dot" id="scrProgDot" style="left:${pct}%"></div>
      </div></div>
      <span id="scrDurTime">${dur?scrFmtDur(dur):'--:--'}</span>
      <button class="scr-ov-btn" id="scrVolBtn" onclick="scrToggleMutePlayer()" aria-label="${L('الصوت','Volume')}">${scrPlayerMuted?'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 4.5v-15L8 9H4z"/><path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>':'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 4.5v-15L8 9H4z"/><path d="M16 8.8a4.6 4.6 0 0 1 0 6.4M18.4 6a8.4 8.4 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'}</button>
    </div>
   </div></div>`;
}
/* iOS blocks unmuted autoplay, so the embed starts muted (mute=1) and
   actually plays; the first tap on the player unmutes with sound inside
   the tap gesture. scrYtState is the real YouTube player state from the
   iframe API, so the centre icon never claims "playing" over a thumbnail. */
const SCR_VOL_OFF='<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 4.5v-15L8 9H4z"/><path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
const SCR_VOL_ON='<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 4.5v-15L8 9H4z"/><path d="M16 8.8a4.6 4.6 0 0 1 0 6.4M18.4 6a8.4 8.4 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
function scrYtCmd(func,args){
  const f=$('#scrYtFrame');if(!f||!f.contentWindow)return;
  f.contentWindow.postMessage(JSON.stringify({event:'command',func,args:args||[]}),'https://www.youtube.com');
}
function scrYtListen(f){
  if(!f||!f.contentWindow)return;
  f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'https://www.youtube.com');
}
function scrSetCenterIcon(){
  const b=$('#scrCenterBtn');if(!b)return;
  const playing=scrYtState===1||scrYtState===3;
  b.innerHTML=playing
    ?'<svg width="54" height="54" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>'
    :'<svg width="58" height="58" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
  b.setAttribute('aria-label',playing?L('إيقاف','Pause'):L('تشغيل','Play'));
  b.style.opacity=playing?'0':'1';
}
function scrSetMutedUI(){
  const b=$('#scrVolBtn');if(b)b.innerHTML=scrPlayerMuted?SCR_VOL_OFF:SCR_VOL_ON;
}
/* Play with sound; must run synchronously inside a tap for iOS. */
function scrPlayAudible(){
  scrPlayerMuted=false;scrSetMutedUI();
  const media=document.querySelector('[data-scr-media]');
  if(media){media.muted=false;media.play().catch(()=>{});return;}
  scrYtCmd('unMute');scrYtCmd('setVolume',[100]);scrYtCmd('playVideo');
}
function scrLoadYtItem(item,idx,playing,mutedFirst){
  const id=item&&scrYtId(item.url);if(!id||!$('#scrYtFrame'))return false;
  if(mutedFirst){scrPlayerMuted=true;scrSetMutedUI();scrYtCmd('mute');}
  scrYtState=null;scrSetCenterIcon();
  scrYtCmd(playing?'loadVideoById':'cueVideoById',[{videoId:id,startSeconds:scrLiveCache?scrSyncPosition(scrLiveCache):0}]);
  const holder=document.querySelector('[data-scr-player]');
  if(holder)holder.dataset.scrPlayer=idx+'|'+item.url.slice(0,120);
  const t=$('#scrOvTitle');if(t)t.textContent=item.title||L('فيديو','Video');
  const d=$('#scrDurTime');if(d)d.textContent=item.duration?scrFmtDur(item.duration):'--:--';
  return true;
}
function scrCenterTap(){
  const l=scrLiveCache;if(!l)return;
  const isHost=l.hostId===me.id;
  const serverPlaying=!!(l.videoState&&l.videoState.playing);
  const media=document.querySelector('[data-scr-media]');
  const actuallyPlaying=media?!media.paused:(scrYtState===1||scrYtState===3);
  if(serverPlaying&&!actuallyPlaying){scrPlayAudible();return;}
  if(serverPlaying&&scrPlayerMuted){scrPlayAudible();return;}
  if(isHost)scrHostControl('toggle');else scrResync();
}
function scrFullscreen(){
  const w=document.querySelector('.scr-player-wrap');if(!w)return;
  if(w.requestFullscreen)w.requestFullscreen().catch(()=>{});
  else if(w.webkitRequestFullscreen)w.webkitRequestFullscreen();
}
function scrToggleMutePlayer(){
  if(scrPlayerMuted){scrPlayAudible();return;}
  scrPlayerMuted=true;scrSetMutedUI();
  scrYtCmd('mute');
  const media=document.querySelector('[data-scr-media]');if(media)media.muted=true;
}
async function scrSeek(e){
  const l=scrLiveCache;if(!l||l.hostId!==me.id)return;
  const item=(l.queue||[])[l.currentIndex||0];const mediaEl=document.querySelector('[data-scr-media]');
  const dur=(item&&+item.duration)||(mediaEl&&isFinite(mediaEl.duration)?mediaEl.duration:0);
  if(!dur)return;
  const r=e.currentTarget.getBoundingClientRect();
  const ratio=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));
  const target=Math.floor(dur*ratio);
  scrYtCmd('seekTo',[target,true]);
  if(mediaEl){try{mediaEl.currentTime=target;}catch(e){}if(l.videoState.playing)mediaEl.play().catch(()=>{});}
  if(l.videoState.playing)scrYtCmd('playVideo');
  try{await scrVideoPost(l,{currentIndex:l.currentIndex||0,playing:!!l.videoState.playing,position:target});
    scrRoomSig='';scrDockRefresh(true);}catch(err){toast(err.message);}
}
function scrOpenQueue(){
  if(!scrLiveCache)return;
  openScreenQueueEdit(scrLiveCache,scrLiveCache.hostId!==me.id);
}
/* Host playback writes carry the seq they were based on; a stale
   device gets 409 + the current state instead of silently rewinding
   everyone, and resyncs to it. */
async function scrVideoPost(l,payload){
  try{
    const d=await post('/api/live/'+l.id+'/video',
      {...payload,baseSeq:l.videoState?(l.videoState.seq||0):0});
    if(d&&d.live){scrLiveCache=d.live;scrLiveCache._clockOffset=(d.live.serverNow||Date.now())-Date.now();}
    return d;
  }catch(e){
    if(e.status===409&&e.data&&e.data.live){
      scrLiveCache=e.data.live;
      scrLiveCache._clockOffset=(e.data.live.serverNow||Date.now())-Date.now();
      scrRoomSig='';scrDockRefresh(true);
    }
    throw e;
  }
}
async function scrHostControl(action){
  const l=scrLiveCache;if(!l||l.hostId!==me.id)return;
  const queue=l.queue||[];let idx=l.currentIndex||0;
  let playing=l.videoState&&l.videoState.playing,position=scrSyncPosition(l);
  if(action==='next'){if(idx>=queue.length-1){toast(L('هذا آخر عنصر في القائمة','This is the last item'));return;}idx++;playing=true;position=0;}
  if(action==='prev'){if(idx<=0){toast(L('هذا أول عنصر في القائمة','This is the first item'));return;}idx--;playing=true;position=0;}
  if(action==='toggle'){playing=!playing;const cur=queue[idx];if(playing&&cur&&cur.duration&&position>=cur.duration-1)position=0;}
  if(action==='next'||action==='prev')scrLoadYtItem(queue[idx],idx,true,false);
  else if(action==='toggle'){
    if(playing)scrPlayAudible();
    else{scrYtCmd('pauseVideo');const m=document.querySelector('[data-scr-media]');if(m)m.pause();}
  }
  try{
    await scrVideoPost(l,{currentIndex:idx,playing,position});
    scrRoomSig='';scrDockRefresh(true);
  }catch(e){toast(e.message);}
}
async function scrPlayIndex(i){
  const l=scrLiveCache;if(!l||l.hostId!==me.id)return;
  scrLoadYtItem((l.queue||[])[i],i,true,false);
  try{await scrVideoPost(l,{currentIndex:i,playing:true,position:0});
    scrRoomSig='';scrDockRefresh(true);}
  catch(e){toast(e.message);}
}
function scrResync(){
  const l=scrLiveCache;if(!l)return;
  if($('#scrYtFrame')){
    scrYtCmd('seekTo',[scrSyncPosition(l),true]);
    if(l.videoState&&l.videoState.playing)scrPlayAudible();else scrYtCmd('pauseVideo');
    toast(L('تزامنت مع المضيف','Synced with the host'));return;
  }
  const slot=$('#scrPlayerSlot');if(!slot)return;
  scrPlayerMuted=true;scrYtState=null;
  slot.innerHTML=scrPlayerHtml(l);scrBindMedia(l);
  toast(L('تزامنت مع المضيف','Synced with the host'));
}
window.addEventListener('message',e=>{
  if(!/^https:\/\/(www\.)?youtube(-nocookie)?\.com$/.test(e.origin||''))return;
  let d=e.data;try{if(typeof d==='string')d=JSON.parse(d);}catch(err){return;}
  const state=d&&d.info&&d.info.playerState;
  if(d&&d.info&&typeof d.info.currentTime==='number')scrYtCurrentTime=d.info.currentTime;
  if(typeof state==='number'){scrYtState=state;scrSetCenterIcon();}
  if(state!==0)return;
  const l=scrLiveCache;if(!l||l.hostId!==me.id||l.type!=='screen')return;
  const guard=l.id+'|'+(l.currentIndex||0)+'|'+(l.videoState&&l.videoState.updatedAt||0);
  if(scrEndedGuard===guard)return;scrEndedGuard=guard;
  if((l.currentIndex||0)<(l.queue||[]).length-1)scrHostControl('next');
  else scrHostControl('toggle');
});
function scrBindMedia(l){
  const media=document.querySelector('[data-scr-media]');
  if(!media)return;
  if(!media.dataset.scrBound){
    media.dataset.scrBound='1';
    media.addEventListener('ended',()=>{if(scrLiveCache&&scrLiveCache.hostId===me.id)scrHostControl('next');});
  }
  media.muted=scrPlayerMuted;
  const pos=scrSyncPosition(l);
  if(Math.abs((media.currentTime||0)-pos)>4&&pos>0){try{media.currentTime=pos;}catch(e){}}
  if(l.videoState&&l.videoState.playing&&media.paused)media.play().catch(()=>{});
}
/* Screening room inside the chat (video spec): player pinned above the
   room messages, chat + composer stay below it. The panel lives in the
   floating head wrap, so head-space sync reserves its height. */
/* Floating mini player: the panel lives in #scrDock, a persistent node
   outside #view, so navigating never detaches the YouTube iframe (Safari
   reloads a reparented iframe back to its thumbnail). In the hosting chat
   the dock is positioned exactly over #scrDockSlot, a placeholder that
   reserves the head space; pressing back (or navigating anywhere else)
   shrinks the dock to just the clip, floating over the app while the
   user browses. Tap the clip to unmute/play as before, the expand button
   returns to the chat, X leaves (host: end-room confirm), and the mini
   clip can be dragged to either side. A dock poll keeps presence (REP
   accrual), sync and end detection alive while mini. */
function scrDockEl(){return $('#scrDock');}
function scrDockPanelEl(){return $('#scrDockPanel');}
function scrInRoomPanel(l){return !!(l&&scrDockMode==='room'&&scrDockLiveId===l.id&&$('#scrDockSlot'));}
function scrDockAppRect(){
  const app=$('#app'),r=app?app.getBoundingClientRect():null;
  const width=Math.min(window.innerWidth,r&&r.width?r.width:window.innerWidth);
  const left=r?Math.max(0,Math.min(r.left,window.innerWidth-width)):(window.innerWidth-width)/2;
  return{left,width,right:left+width};
}
function scrDockPlace(instant){
  const dock=scrDockEl();if(!dock||scrDockMode==='hidden')return;
  if(instant)dock.classList.add('no-anim');
  dock.classList.add('on');
  dock.classList.toggle('mini',scrDockMode==='mini');
  dock.classList.toggle('room',scrDockMode==='room');
  if(scrDockMode==='room'){
    const slot=$('#scrDockSlot');
    if(slot){
      const r=slot.getBoundingClientRect();
      dock.style.left=(r.left+10)+'px';dock.style.top=(r.top+4)+'px';
      dock.style.width=Math.max(0,r.width-20)+'px';
      const need=dock.offsetHeight+10;
      if(Math.abs(slot.offsetHeight-need)>1){
        slot.style.height=need+'px';syncChatHeadSpace();
        requestAnimationFrame(()=>scrDockPlace());
      }
      if(instant){void dock.offsetWidth;dock.classList.remove('no-anim');}
      return;
    }
    /* No slot: only stay full-size while the hosting chat itself is
       (re)loading. On any other screen (settings/profile/...) shrink
       to mini instead of covering it at full size. */
    if(scrDockWantRoom&&chatState&&chatState.target==='room'&&scrLiveCache&&chatState.id===scrLiveCache.roomId){if(instant)dock.classList.remove('no-anim');return;}
    scrDockMode='mini';scrDockWantRoom=false;dock.classList.remove('room');dock.classList.add('mini');
  }
  const app=scrDockAppRect();
  const w=Math.min(210,Math.max(158,app.width*0.47));
  dock.style.width=w+'px';
  const h=dock.offsetHeight||Math.round(w*9/16);
  let x=scrDockPos?scrDockPos.x:app.right-w-12;
  let y=scrDockPos?scrDockPos.y:window.innerHeight-h-92;
  x=Math.min(Math.max(x,app.left+8),Math.max(app.left+8,app.right-w-8));
  const kb=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb'))||0;
  y=Math.min(Math.max(y,54),Math.max(54,window.innerHeight-h-78-kb));
  dock.style.left=x+'px';dock.style.top=y+'px';
  scrDockPos={x,y};
  if(instant){void dock.offsetWidth;dock.classList.remove('no-anim');}
}
function scrDockSetMode(mode){
  if(scrDockMode==='hidden'||!scrDockLiveId)return;
  scrDockMode=mode;scrDockWantRoom=mode==='room';
  scrDockPlace();
}
function scrDockExpand(){
  const l=scrLiveCache;if(!l||!l.roomId)return;
  scrDockWantRoom=true;scrDockMode='room';
  openRoom(l.roomId,l.communityId);
}
function scrDockClose(){
  const l=scrLiveCache;if(!l)return;
  if(l.hostId===me.id)scrEndConfirm();else scrLeaveLive();
}
function scrDockClear(){
  scrDockMode='hidden';scrDockLiveId=0;scrDockWantRoom=false;
  scrRoomJoinedId=0;scrRoomSig='';scrLiveCache=null;
  if(scrDockPollInt){clearInterval(scrDockPollInt);scrDockPollInt=null;}
  const dock=scrDockEl();if(dock)dock.classList.remove('on','mini','room');
  const panel=scrDockPanelEl();if(panel)panel.innerHTML='';
  const slot=$('#scrDockSlot');if(slot)slot.style.height='0px';
}
function scrDockStartPoll(){
  if(scrDockPollInt)return;
  scrDockPollInt=setInterval(()=>{if(!document.hidden&&scrDockLiveId)scrDockRefresh(false);},2500);
}
async function scrDockRefresh(force){
  const id=scrDockLiveId||(scrLiveCache&&scrLiveCache.id);if(!id)return;
  if(!force&&Date.now()-scrRoomFetchAt<2400&&scrLiveCache&&scrLiveCache.id===id){scrDockPlace();return;}
  scrRoomFetchAt=Date.now();
  try{
    if(scrLeftLiveIds.has(id)){scrDockClear();return;}
    if(scrRoomJoinedId!==id){
      try{await post('/api/live/'+id+'/join',{clientId:rtcClientId()});scrRoomJoinedId=id;scrDockPresenceAt=Date.now();}
      catch(e){if(scrJoinErrorShownId!==id){scrJoinErrorShownId=id;toast(e.message);}return;}
    }
    else if(Date.now()-scrDockPresenceAt>15000){scrDockPresenceAt=Date.now();post('/api/live/'+id+'/presence',{muted:rtc.muted,hand:rtc.hand,clientId:rtcClientId()}).catch(()=>{});}
    const d=await api(rtcLiveUrl(id));const l=d.live;
    if(scrDockLiveId!==id)return;
    if(!l||l.ended){
      const wasParticipant=!!(scrLiveCache&&scrLiveCache.participants.some(x=>x.userId===me.id));
      const summary=l&&l.summary;
      scrDockClear();scrSyncComposer(null);
      if(chatState&&chatState.target==='room'&&chatState.room&&chatState.room.live&&chatState.room.live.screen&&chatState.room.live.screen.id===id)chatState.room.live.screen=null;
      syncLiveHeadBars();
      if(summary&&wasParticipant&&scrSummaryShownId!==id){scrSummaryShownId=id;scrShowSummary(summary);}
      return;
    }
    const prevLive=scrLiveCache&&scrLiveCache.id===l.id?scrLiveCache:null;
    l._clockOffset=(l.serverNow||Date.now())-Date.now();scrLiveCache=l;scrDockLiveId=l.id;
    rtcSyncPeerPermissions(l);
    scrDockStartPoll();
    const panel=scrDockPanelEl();if(!panel)return;
    const queue=l.queue||[],isHost=l.hostId===me.id,cid=l.communityId;
    const hostPart=l.participants.find(x=>x.userId===l.hostId);
    const sig=[l.id,l.currentIndex,l.videoState&&l.videoState.playing,l.videoState&&l.videoState.updatedAt,
      l.participants.map(x=>x.userId+(x.muted?'m':'')+(x.hand?'h':'')).join(','),
      queue.map(q=>q.id+q.title).join(','),rtc.muted?'rm':'ru',l.myCanTalk===false?'nc':'ct',l.screenShare?l.screenShare.userId:0,rtc.screenSharing?'ss':''].join('|');
    if(!scrTimerInt)scrTimerInt=setInterval(scrTickTimer,1000);
    if(sig===scrRoomSig&&panel.innerHTML){scrDockPlace();return;}
    scrRoomSig=sig;
    const oldPlayer=panel.querySelector('[data-scr-player]');
    const curItem0=queue[l.currentIndex||0];
    const newKey=curItem0?(l.currentIndex||0)+'|'+curItem0.url.slice(0,120):'';
    /* Never detach/reparent the player on a poll: Safari reloads the
       YouTube iframe and it falls back to the thumbnail. Update the
       strip in place and drive the existing player with commands. */
    if(oldPlayer&&panel.querySelector('.scr-room-panel')){
      const cnt=panel.querySelector('.scr-count');if(cnt)cnt.innerHTML='<i></i>'+l.participants.length;
      const wrap=panel.querySelector('.scr-host-wrap');
      if(wrap){const badge=wrap.querySelector('.scr-mute-badge');
        if(hostPart&&hostPart.muted&&!badge){const b=document.createElement('span');b.className='scr-mute-badge';b.innerHTML=icon('mic-off',15);wrap.insertBefore(b,wrap.querySelector('.scr-host-pill'));}
        else if((!hostPart||!hostPart.muted)&&badge)badge.remove();}
      scrSyncComposer(l,cid);
      if(oldPlayer.dataset.scrPlayer!==newKey){
        if(curItem0&&scrLoadYtItem(curItem0,l.currentIndex||0,!!(l.videoState&&l.videoState.playing),true)){
          scrDockPlace();return;
        }
      }else{
        const t=$('#scrOvTitle');if(t&&curItem0)t.textContent=curItem0.title||L('فيديو','Video');
        if(prevLive&&$('#scrYtFrame')){
          const wasPlaying=!!(prevLive.videoState&&prevLive.videoState.playing);
          const nowPlaying=!!(l.videoState&&l.videoState.playing);
          if(wasPlaying!==nowPlaying){
            if(nowPlaying){scrPlayerMuted=true;scrSetMutedUI();scrYtCmd('mute');scrYtCmd('seekTo',[scrSyncPosition(l),true]);scrYtCmd('playVideo');}
            else scrYtCmd('pauseVideo');
          }else if(nowPlaying&&(l.videoState.updatedAt||0)!==(prevLive.videoState&&prevLive.videoState.updatedAt||0)
              &&Math.abs(scrSyncPosition(l)-scrSyncPosition(prevLive))>4){
            scrYtCmd('seekTo',[scrSyncPosition(l),true]);
          }
        }
        scrBindMedia(l);syncScreenShareEls();
        scrDockPlace();return;
      }
    }
    const wasHidden=scrDockMode==='hidden'||!panel.innerHTML;
    if(scrDockMode==='hidden')scrDockMode='room';
    scrPlayerMuted=true;scrYtState=null;
    panel.innerHTML=`<div class="scr-room-panel">
      <div class="scr-vid-strip">
        <span class="scr-host-wrap"><button class="chat-avatar-btn" onclick="openChatProfile(${l.hostId},${cid})">${hostAvatar(hostPart?hostPart.user:l.host,54,true)}</button>
          ${hostPart&&hostPart.muted?`<span class="scr-mute-badge">${icon('mic-off',15)}</span>`:''}
          <span class="scr-host-pill">♛ Host</span></span>
        <div class="scr-vid-pill">
          <button class="scr-count" onclick="scrMembers()" aria-label="${L('الأعضاء','Members')}"><i></i>${l.participants.length}</button>
          <button class="scr-plus" onclick="scrOpenQueue()" aria-label="${isHost?L('إضافة فيديوهات','Add Videos'):L('قائمة التشغيل','Playlist')}">+</button>
          ${screenShareBtnHtml(l)}
          <span class="scr-timer" id="scrTimer">⏱ ${scrFmtElapsed(Date.now()-(l._clockOffset||0)-(l.startedAt||l.createdAt||Date.now()))}</span>
        </div>
      </div>
      ${screenShareSlotHtml(l)}
      <div id="scrPlayerSlot">${scrPlayerHtml(l)}</div>
    </div>`;
    scrSyncComposer(l,cid);syncScreenShareEls();
    scrSetMutedUI();scrSetCenterIcon();
    scrBindMedia(l);
    const curItem=queue[l.currentIndex||0];
    if(isHost&&curItem&&curItem.duration&&l.videoState.playing&&scrSyncPosition(l)>curItem.duration+3){
      const guard='dur|'+l.id+'|'+(l.currentIndex||0)+'|'+(l.videoState.updatedAt||0);
      if(scrEndedGuard!==guard){scrEndedGuard=guard;
        if((l.currentIndex||0)<queue.length-1)scrHostControl('next');else scrHostControl('toggle');}
    }
    scrDockPlace(wasHidden);
  }catch(e){/* dock retries on next poll */}
}
async function scrRoomPanel(r,cid,force){
  const bar=$('#roomScreenBar');if(!bar||!r)return;
  const screen=r.live&&r.live.screen;
  if(!screen){
    const hadBar=!!bar.innerHTML;
    if(hadBar)bar.innerHTML='';
    if(scrDockLiveId&&scrLiveCache&&scrLiveCache.roomId===r.id){
      const prev=scrLiveCache;
      scrDockClear();scrSyncComposer(null);
      if(prev.type==='screen'&&scrSummaryShownId!==prev.id&&prev.participants.some(x=>x.userId===me.id)){
        scrSummaryShownId=prev.id;
        api(rtcLiveUrl(prev.id)).then(d=>{if(d.live&&d.live.ended)scrShowSummary(d.live.summary);}).catch(()=>{});
      }
    }
    syncLiveHeadBars(r);
    return;
  }
  if(scrLeftLiveIds.has(screen.id)){
    if(!bar.innerHTML){bar.innerHTML=`<div class="room-live-actions"><button class="go-live-pill active" onclick="scrRejoin(${screen.id})">${icon('film',17)}<span>${L('انضم لغرفة المشاهدة','Join screening room')}</span></button></div>`;syncChatHeadSpace();}
    return;
  }
  if(!$('#scrDockSlot'))bar.innerHTML='<div id="scrDockSlot" class="scr-dock-slot"></div>';
  if(scrDockLiveId!==screen.id){scrDockLiveId=screen.id;scrRoomSig='';scrDockMode='room';scrDockWantRoom=true;}
  else if(scrDockWantRoom)scrDockMode='room';
  await scrDockRefresh(force);
  scrDockPlace();syncChatHeadSpace();
}
/* Drag the mini clip around; it snaps to the nearer side. A plain tap
   still reaches the player (unmute/play), so capture only starts once
   the finger actually moves. */
(function scrDockBindDrag(){
  const dock=scrDockEl();if(!dock)return;
  let drag=null;
  dock.addEventListener('pointerdown',e=>{
    if(scrDockMode!=='mini'||e.target.closest('.scr-mini-btn'))return;
    drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:dock.offsetLeft,y:dock.offsetTop,moved:false};
  });
  dock.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
    if(!drag.moved&&Math.hypot(dx,dy)<7)return;
    if(!drag.moved){drag.moved=true;dock.classList.add('dragging');
      try{dock.setPointerCapture(e.pointerId);}catch(err){}}
    const app=scrDockAppRect(),w=dock.offsetWidth,h=dock.offsetHeight;
    const x=Math.min(Math.max(drag.x+dx,app.left+6),Math.max(app.left+6,app.right-w-6));
    const y=Math.min(Math.max(drag.y+dy,50),Math.max(50,window.innerHeight-h-74));
    dock.style.left=x+'px';dock.style.top=y+'px';scrDockPos={x,y};
    e.preventDefault();
  });
  const end=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const moved=drag.moved;drag=null;dock.classList.remove('dragging');
    if(moved){
      scrDockDraggedAt=Date.now();
      const app=scrDockAppRect(),w=dock.offsetWidth;
      const cx=dock.offsetLeft+w/2;
      scrDockPos={x:cx<app.left+app.width/2?app.left+10:app.right-w-10,y:dock.offsetTop};
      scrDockPlace();
    }
  };
  dock.addEventListener('pointerup',end);
  dock.addEventListener('pointercancel',end);
  dock.addEventListener('click',e=>{
    if(Date.now()-scrDockDraggedAt<350){e.preventDefault();e.stopPropagation();}
  },true);
  window.addEventListener('resize',()=>scrDockPlace());
})();
/* No live buttons in the composer row (invite/mic/end/dots removed by
   request); invite/end stay in the live menu, and the donate coin sits
   in the chat head beside search. Emoji + voice mic stay as normal. */
function scrSyncComposer(l,cid){
  document.body.classList.remove('scr-live-on');
  const slot=document.querySelector('.chat-screen .composer #scrLiveBtns');
  if(slot)slot.remove();
  syncLiveMicBtn(l);
}
/* During a screening/voice-live session you cannot record a voice
   message anyway, so the composer's voice-record button becomes the
   session mic mute/unmute button; it reverts when the session ends. */
function syncLiveMicBtn(l){
  const btn=document.querySelector('.chat-screen .composer #micBtn')||$('#micBtn');
  if(!btn)return;
  const mp=l&&l.participants?l.participants.find(x=>x.userId===me.id):null;
  if(!l||l.ended||!mp){
    const eb=$('#liveEndBtn');if(eb)eb.remove();
    if(btn.dataset.liveMic){btn.innerHTML=btn.dataset.voiceHtml||btn.innerHTML;
      btn.setAttribute('onclick',btn.dataset.voiceOnclick||'');
      btn.title=L('رسالة صوتية','Voice message');btn.setAttribute('aria-label',btn.title);
      btn.style.color='';btn.style.opacity='';delete btn.dataset.liveMic;}
    return;
  }
  if(!btn.dataset.liveMic){btn.dataset.voiceHtml=btn.innerHTML;btn.dataset.voiceOnclick=btn.getAttribute('onclick')||'';}
  const ct=l.myCanTalk!==undefined?l.myCanTalk:(l.hostId===me.id||!l.askToTalk||mp.role==='speaker');
  btn.dataset.liveMic=String(l.id);
  btn.innerHTML=icon(rtc.muted?'mic-off':'mic',27);
  btn.setAttribute('onclick',`toggleMute(${l.id},${ct?1:0})`);
  btn.title=rtc.muted?L('افتح الميكروفون','Unmute'):L('اكتم الميكروفون','Mute');
  btn.setAttribute('aria-label',btn.title);
  btn.style.color=rtc.muted?'#e5484d':'#22c55e';
  btn.style.opacity=ct?'':'0.45';
  let eb=$('#liveEndBtn');
  if(!eb){eb=document.createElement('button');eb.id='liveEndBtn';eb.className='composer-mic';
    eb.style.color='#e5484d';btn.after(eb);}
  const isHost=l.hostId===me.id;
  eb.innerHTML=icon('x',27);
  eb.title=isHost?L('إنهاء الجلسة','End session'):L('مغادرة الجلسة','Leave session');
  eb.setAttribute('aria-label',eb.title);
  eb.onclick=()=>{const cid=(chatState&&chatState.cid)||l.communityId;
    if(l.type==='screen'){if(isHost)scrEndConfirm();else scrLeaveLive();}
    else voiceLeaveConfirm(cid);};
}
function scrRejoin(id){scrLeftLiveIds.delete(id);scrJoinErrorShownId=0;scrRoomJoinedId=0;
  if(chatState&&chatState.target==='room'&&chatState.room)scrRoomPanel(chatState.room,chatState.cid,true);}
async function scrLeaveLive(){
  const l=scrLiveCache;if(!l)return;
  scrLeftLiveIds.add(l.id);
  stopVoice();
  await post('/api/live/'+l.id+'/leave').catch(()=>{});
  scrSummaryShownId=l.id;scrDockClear();
  const bar=$('#roomScreenBar');if(bar)bar.innerHTML='';
  scrSyncComposer(null);syncLiveHeadBars();
  toast(L('غادرت غرفة المشاهدة','Left the screening room'));
}
function scrFmtElapsed(ms){const t=Math.max(0,Math.floor(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),x=t%60;
  return (h?h+':'+String(m).padStart(2,'0'):String(m).padStart(2,'0'))+':'+String(x).padStart(2,'0');}
function scrTickTimer(){
  const el=$('#scrTimer');const l=scrLiveCache;
  if(!el||!l){clearInterval(scrTimerInt);scrTimerInt=null;return;}
  const curItem=(l.queue||[])[l.currentIndex||0];
  if(l.videoState&&l.videoState.playing&&curItem&&curItem.duration&&scrSyncPosition(l)>curItem.duration+3&&l.hostId===me.id){
    const guard='dur|'+l.id+'|'+(l.currentIndex||0)+'|'+(l.videoState.updatedAt||0);
    if(scrEndedGuard!==guard){scrEndedGuard=guard;
      if((l.currentIndex||0)<(l.queue||[]).length-1)scrHostControl('next');else scrHostControl('toggle');}
  }
  if(l.videoState&&l.videoState.playing&&scrYtState===1&&scrYtCurrentTime!=null&&Math.abs(scrSyncPosition(l)-scrYtCurrentTime)>4){
    scrYtCmd('seekTo',[scrSyncPosition(l),true]);scrYtCurrentTime=scrSyncPosition(l);
  }
  {const media=document.querySelector('[data-scr-media]');
   if(media&&l.videoState&&l.videoState.playing&&!media.paused
     &&Math.abs((media.currentTime||0)-scrSyncPosition(l))>4){
     try{media.currentTime=scrSyncPosition(l);}catch(e){}}}
  el.textContent='⏱ '+scrFmtElapsed(Date.now()-(l._clockOffset||0)-(l.startedAt||l.createdAt||Date.now()));
  const item=(l.queue||[])[l.currentIndex||0];
  if(item){const pos=scrSyncPosition(l),dur=+item.duration||0;
    const t=$('#scrPosTime');if(t)t.textContent=scrFmtDur(pos)||'0:00';
    if(dur){const pct=Math.min(100,pos/dur*100);
      const f=$('#scrProgFill');if(f)f.style.width=pct+'%';
      const d=$('#scrProgDot');if(d)d.style.left=pct+'%';}}
}
function scrShowSummary(sum,type){
  if(!sum)return;
  openSheet(`<h3>${type==='voice'?L('انتهت الدردشة الصوتية','Voice chat ended'):L('انتهت غرفة المشاهدة','Screening room ended')}</h3>
   <div class="scr-summary">
    <div><b dir="ltr">${scrFmtElapsed(sum.durationMs||0)}</b><span>${L('المدة','Duration')}</span></div>
    <div><b>+${sum.repEarned||0}</b><span>${L('شعبيتك المكتسبة','Your REP earned')}</span></div>
    <div><b>${sum.entrants||0}</b><span>${L('عدد الداخلين','People who joined')}</span></div>
   </div>
   ${sum.repTotal&&sum.repTotal!==sum.repEarned?`<p class="muted" style="text-align:center">${L('مجموع شعبية الداخلين','Total REP earned by everyone')}: +${sum.repTotal}</p>`:''}
   <button class="btn primary" style="width:100%" onclick="closeSheet()">${L('تمام','OK')}</button>`);
}
function scrEndConfirm(){
  openSheet(`<h3>${L('إنهاء غرفة المشاهدة؟','End the screening room?')}</h3>
   <p class="muted" style="text-align:center">${L('بيوقف التشغيل عند الكل وتختفي اللوحة من الشات.','Playback stops for everyone and the panel leaves the chat.')}</p>
   <button class="btn red" style="width:100%;margin:12px 0 8px" onclick="scrEndLive()">${L('إنهاء الغرفة','End room')}</button>
   <button class="btn" style="width:100%" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`);
}
async function scrEndLive(){
  const l=scrLiveCache;if(!l)return;
  closeSheet();
  const d=await post('/api/live/'+l.id+'/leave').catch(()=>null);
  scrSummaryShownId=l.id;
  scrDockClear();
  const bar=$('#roomScreenBar');if(bar){bar.innerHTML='';syncChatHeadSpace();}
  scrSyncComposer(null);
  if(d&&d.summary)scrShowSummary(d.summary);
  else toast(L('انتهت غرفة المشاهدة','Screening room ended'));
}
async function scrInvite(cid){
  const l=scrLiveCache;if(!l)return;
  const cur=(l.queue||[])[l.currentIndex||0];
  const yt=cur?scrYtId(cur.url):'';
  const thumb=cur&&(cur.thumbnail||(yt?'https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg':''));
  openSheet(`<div class="scr-invite">
    <div class="row"><button class="icon-btn" style="color:#fff" onclick="closeSheet()" aria-label="${L('رجوع','Back')}">${icon('back',24)}</button>
    <h3>${L('دعوة','Invite')}</h3></div>
    <button class="scr-invite-all" onclick="scrInviteAll(${cid})">${icon('user-plus',20)} ${L('دعوة أعضاء آخرين للانضمام','Invite other members to join')}</button>
    <div id="scrInviteList"><p class="muted" style="text-align:center;padding:18px;color:#ffffff99">…</p></div>
    ${thumb?`<span class="scr-mini"><img decoding="async" src="${esc(thumb)}" alt=""></span>`:''}
  </div>`);
  try{
    const comm=await api('/api/communities/'+(cid||l.communityId));
    const inLive=new Set(l.participants.map(x=>x.userId));
    const members=(comm.members||[]).filter(m=>m.id!==me.id);
    const box=$('#scrInviteList');if(!box)return;
    box.innerHTML=members.length?members.map(m=>`<div class="scr-invite-row">${avatar(m,42)}
      <span class="grow"><b dir="auto">${nameTextHtml(m)}</b>${nameBadge(m)}<br>
      <span style="color:#ffffff99;font-size:calc(12px*var(--fs,1))">${inLive.has(m.id)?L('بالغرفة الآن','In the room now'):m.online?L('متصل الآن','Online now'):''}</span></span>
      ${inLive.has(m.id)?`<button class="scr-invite-btn" disabled>${L('انضم','Joined')}</button>`
        :`<button class="scr-invite-btn" id="scrInv-${m.id}" onclick="scrInviteOne(${m.id})">${L('دعوة','Invite')}</button>`}
    </div>`).join('')
    :`<p class="muted" style="text-align:center;padding:18px;color:#ffffff99">${L('ما فيه أعضاء ثانيين بالمجتمع بعد','No other members in this community yet')}</p>`;
  }catch(e){const box=$('#scrInviteList');if(box)box.innerHTML='<p class="muted" style="text-align:center;padding:18px">'+esc(e.message)+'</p>';}
}
async function scrInviteOne(uid){
  const l=scrLiveCache;if(!l)return;
  const btn=$('#scrInv-'+uid);if(btn)btn.disabled=true;
  try{
    const d=await post('/api/live/'+l.id+'/invite',{userIds:[uid]});
    if(btn){btn.textContent=d.invited?L('أُرسلت ✓','Sent ✓'):L('بالغرفة','In room');}
    if(d.invited)toast(L('وصلته الدعوة','Invitation sent'));
  }catch(e){if(btn)btn.disabled=false;toast(e.message);}
}
async function scrInviteAll(cid){
  const l=scrLiveCache;if(!l)return;
  try{
    const comm=await api('/api/communities/'+(cid||l.communityId));
    const inLive=new Set(l.participants.map(x=>x.userId));
    const ids=(comm.members||[]).filter(m=>m.id!==me.id&&!inLive.has(m.id)).slice(0,20).map(m=>m.id);
    if(!ids.length){toast(L('كل الأعضاء بالغرفة أصلًا','Everyone is already in the room'));return;}
    const d=await post('/api/live/'+l.id+'/invite',{userIds:ids});
    toast(L('أُرسلت الدعوة إلى '+d.invited+' عضو','Invitation sent to '+d.invited+' member(s)'));
    scrInvite(cid);
  }catch(e){toast(e.message);}
}
function scrLiveMenu(){
  const l=scrLiveCache;if(!l)return;
  const canTalk=l.myCanTalk!==undefined?l.myCanTalk:(l.hostId===me.id||!l.askToTalk||(l.participants.find(p=>p.userId===me.id)||{}).role==='speaker');
  openSheet(`<h3>${esc(l.title)}</h3>
   ${l.hostId===me.id&&(l.queue||[]).length?`<button class="sheet-item" onclick="closeSheet();scrHostControl('toggle')">${icon(l.videoState.playing?'pause':'play',18)} ${l.videoState.playing?L('إيقاف للكل','Pause for everyone'):L('تشغيل للكل','Play for everyone')}</button>
   <button class="sheet-item" onclick="closeSheet();scrHostControl('prev')"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h2.6v14H6zM19 5.5v13L9.5 12z"/></svg> ${L('السابق','Previous')}</button>
   <button class="sheet-item" onclick="closeSheet();scrHostControl('next')"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.4 5H18v14h-2.6zM5 5.5v13L14.5 12z"/></svg> ${L('التالي','Next')}</button>`:''}
   ${l.hostId===me.id&&(rtc.screenSharing||screenShareSupported())?`<button class="sheet-item" onclick="closeSheet();toggleScreenShare(${l.id})">${icon('cast',18)} ${rtc.screenSharing?L('إيقاف مشاركة الشاشة','Stop screen sharing'):L('مشاركة الشاشة','Share screen')}</button>`:''}
   <button class="sheet-item" onclick="scrOpenQueue()">${icon('film',18)} ${l.hostId===me.id?L('إضافة فيديوهات / تعديل القائمة','Add Videos / edit list'):L('قائمة التشغيل','Playlist')}</button>
   <button class="sheet-item" onclick="closeSheet();toggleHand(${l.id})">${icon('hand',18)} ${L('رفع يد','Raise hand')}</button>
   <button class="sheet-item" onclick="closeSheet();startVoice(${l.id},${canTalk?1:0})">${icon('headphones',18)} ${L('تفعيل الصوت','Enable sound')}</button>
   ${l.hostId===me.id?`<button class="sheet-item" onclick="scrInvite(${l.communityId||'null'})">${icon('user-plus',18)} ${L('دعوة أعضاء','Invite members')}</button>`:''}
   ${l.hostId!==me.id?`<button class="sheet-item" onclick="closeSheet();reportTarget('live',${l.id},${l.communityId||'null'})">${icon('flag',18)} ${L('إبلاغ عن اللايف','Report live','Denunciar directo','Denunciar live','Жалоба на эфир')}</button>`:''}
   ${l.hostId!==me.id?`<button class="sheet-item" style="color:#e5484d" onclick="closeSheet();scrLeaveLive()">${icon('x',18)} ${L('مغادرة غرفة المشاهدة','Leave screening room')}</button>`:''}
   <button class="sheet-item" onclick="scrMembers()">${icon('users',18)} ${L('الأعضاء والمتحدثون','Members & speakers')}</button>
   ${l.hostId===me.id?`<button class="sheet-item" style="color:#e5484d" onclick="scrEndConfirm()"><svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 16.4c-.3-.8-1.6-1.2-3.9-2-1-.3-1.8.2-2.4.9-.3.4-.8.5-1.3.3-2.1-.9-3.9-2.7-4.8-4.8-.2-.5-.1-1 .3-1.3.7-.6 1.2-1.4.9-2.4-.8-2.3-1.2-3.6-2-3.9C6.4 3 5 4.6 5 6.2 5 13.4 10.6 19 17.8 19c1.6 0 3.2-1.4 3.2-2.6z" transform="rotate(135 12 12)"/></svg> ${L('إنهاء الغرفة','End room')}</button>`:''}
   ${l.askToTalk?`<p class="muted" style="text-align:center;padding:10px">${L('طلب التحدث مفعّل — ارفع يدك وانتظر موافقة المضيف','Ask to talk is on — raise your hand and wait for host approval')}</p>`:''}`);
}
function scrMembers(){
  const l=scrLiveCache;if(!l)return;
  const row=p=>`<div class="mrow">${avatar(p.user,40)}
    <span class="grow"><b>${esc(p.user?memberDisplayName(p.user):L('عضو','Member'))}</b>${nameBadge(p.user)}<br>
    <span class="muted">${p.userId===l.hostId?'Host':p.role==='speaker'?L('متحدث','Speaker'):L('مستمع','Listener')}${p.muted?' • '+L('مكتوم','Muted'):''}${p.hand?' • '+L('رافع يده','Hand raised'):''}</span></span>
    ${l.hostId===me.id&&p.userId!==me.id?`<button class="chip" onclick="closeSheet();liveRole(${l.id},${p.userId},'${p.role==='speaker'?'listener':'speaker'}')">${p.role==='speaker'?L('إنزال','Demote'):L('تصعيد','Promote')}</button><button class="chip" style="color:#e5484d" onclick="closeSheet();liveKick(${l.id},${p.userId})">${L('طرد','Kick')}</button>`:''}
    ${p.userId!==me.id?`<button class="chip" onclick="reportTarget('user',${p.userId},${l.communityId||'null'})">${L('إبلاغ','Report','Denunciar','Denunciar','Жалоба')}</button><button class="chip" style="color:#e5484d" onclick="liveBlockParticipant(${p.userId})">${L('حظر','Block','Bloquear','Bloquear','Блок')}</button>`:''}</div>`;
  openSheet(`<h3>${L('الأعضاء','Members')} (${l.participants.length})</h3>
   <h2 class="sec" style="margin-inline:0">${L('المتحدثون','Speakers')}</h2>
   ${l.participants.filter(p=>p.role==='speaker').map(row).join('')||'<p class="muted">—</p>'}
   <h2 class="sec" style="margin-inline:0">${L('المستمعون','Listeners')} (${l.participants.filter(p=>p.role!=='speaker').length})</h2>
   ${l.participants.filter(p=>p.role!=='speaker').map(row).join('')||'<p class="muted">—</p>'}`);
}
function scrSearchChat(){
  const l=scrLiveCache;if(!l||!l.roomId)return;
  closeSheet();openRoomSearch(l.roomId,l.communityId);
}
function scrCoinTap(){
  const l=scrLiveCache;if(!l)return;
  if(l.hostId===me.id){openWallet(l.communityId?'community:'+l.communityId:'global:'+me.id);return;}
  const host=l.participants.find(p=>p.userId===l.hostId);
  if(host&&host.user)donateProfileCache[l.hostId]={id:l.hostId,name:memberDisplayName(host.user),username:host.user.username||'',avatar:host.user.avatar||'',color:host.user.color,accent:host.user.accent,frame:host.user.frame,plus:!!host.user.plus,plusLogoVisible:host.user.plusLogoVisible!==false,online:true};
  openDonate(l.hostId,l.communityId||null);
}
/* ---------- Voice chat in the chat (reference clip) ----------
   Host avatar outside a long translucent pill (count + plus), below it
   a translucent panel of dashed + circles. Tapping a dashed circle (or
   the plus) opens Invite with the group members; the invite arrives
   for them with accept / decline, and accepting fills a circle. */
async function voiceRoomPanel(r,cid,force){
  const bar=$('#roomVoiceBar');if(!bar||!r)return;
  const voice=r.live&&r.live.voice;
  if(!voice){
    if(bar.innerHTML)bar.innerHTML='';
    if(voiceLiveCache&&voiceLiveCache.roomId===r.id){
      const prev=voiceLiveCache;voiceLiveCache=null;voiceRoomSig='';stopVoice();
      if(voiceSummaryShownId!==prev.id&&prev.participants.some(x=>x.userId===me.id)){
        voiceSummaryShownId=prev.id;
        api(rtcLiveUrl(prev.id)).then(d=>{if(d.live&&d.live.ended&&d.live.summary)scrShowSummary(d.live.summary,'voice');}).catch(()=>{});
      }
    }
    syncLiveHeadBars(r);
    return;
  }
  const nowMs=Date.now();
  if(!force&&voiceLiveCache&&voiceLiveCache.id===voice.id&&nowMs-voiceFetchAt<2000)return;
  voiceFetchAt=nowMs;
  let l;
  try{const d=await api(rtcLiveUrl(voice.id));l=d.live;
    if(l.ended){const wasPart=voiceLiveCache&&voiceLiveCache.id===l.id&&voiceLiveCache.participants.some(x=>x.userId===me.id);
      voiceLiveCache=null;voiceRoomSig='';stopVoice();bar.innerHTML='';if(r.live)r.live.voice=null;syncLiveHeadBars(r);
      if(wasPart&&l.summary&&voiceSummaryShownId!==l.id){voiceSummaryShownId=l.id;scrShowSummary(l.summary,'voice');}
      return;}
    if(d.signals&&d.signals.length)await handleSignals(d.signals,l);
  }catch(e){if(/403|410|انتهت|عضو|انضم/.test(e.message||'')){voiceLiveCache=null;voiceRoomSig='';stopVoice();}return;}
  if(!$('#roomVoiceBar'))return;
  voiceLiveCache=l;rtc.liveId=l.id;
  const mePart0=l.participants.find(p=>p.userId===me.id);
  rtcSyncPeerPermissions(l);
  if(mePart0&&!rtc.stream)rtc.muted=!!mePart0.muted;
  if(l.participants.some(p=>p.userId===me.id)&&nowMs-voicePresenceAt>20000){
    voicePresenceAt=nowMs;
    post('/api/live/'+l.id+'/presence',{muted:rtc.muted,hand:rtc.hand,clientId:rtcClientId()}).catch(()=>{});
  }
  if(l.participants.some(p=>p.userId===me.id)){connectVoicePeers(l);rtc.liveId=l.id;if(typeof rtcStartPoll==='function')rtcStartPoll();}
  const sig=JSON.stringify([l.participants.map(p=>[p.userId,p.role,p.muted,p.hand]),
    (l.invites||[]).map(x=>x.userId),l.myInvite?l.myInvite.fromId:0,rtc.muted,l.screenShare?l.screenShare.userId:0,!!rtc.screenSharing]);
  if(sig!==voiceRoomSig||force||!bar.innerHTML){voiceRoomSig=sig;renderVoicePanel(l,cid,r);}
  if(l.myInvite&&voicePromptShownId!==l.id)showVoiceInvitePrompt(l,cid);
}
function renderVoicePanel(l,cid,room){
  const bar=$('#roomVoiceBar');if(!bar)return;
  const host=l.participants.find(p=>p.userId===l.hostId);
  const speakers=l.participants.filter(p=>p.role==='speaker'&&p.userId!==l.hostId);
  const pending=(l.invites||[]).filter(x=>!l.participants.some(p=>p.userId===x.userId));
  const mePart=l.participants.find(p=>p.userId===me.id);
  const canTalk=l.myCanTalk!==undefined?l.myCanTalk:(l.hostId===me.id||!l.askToTalk||(mePart&&mePart.role==='speaker'));
  const canInvite=l.hostId===me.id||!!(room&&room.canManageRoom);
  const filled=speakers.length+pending.length;
  const total=Math.max(6,Math.ceil((filled+1)/3)*3);
  const slotSpeaker=p=>`<button class="voice-slot ${p.muted?'':'speaking'}" onclick="${p.userId===me.id?`toggleMute(${l.id},1)`:`openChatProfile(${p.userId},${cid})`}" aria-label="${p.userId===me.id?(p.muted?L('افتح مايكك','Unmute your mic'):L('اكتم مايكك','Mute your mic')):''}">
    <span class="vs-circle">${avatar(p.user,58,'',{frame:true,noDot:true})}
    <span class="vs-mic" style="${p.muted?'':'background:#22c55e'}">${icon(p.muted?'mic-off':'mic',12)}</span></span>
    <span class="vs-name" dir="auto">${esc(p.user?memberDisplayName(p.user):L('عضو','Member'))}</span>
    ${p.hand?`<span class="vs-sub">${icon('hand',12)} ${L('رافع يده','Hand raised')}</span>`:''}</button>`;
  const slotPending=x=>`<div class="voice-slot pending">
    <span class="vs-circle">${avatar(x.user,58,'',{frame:true,noDot:true})}</span>
    <span class="vs-name" dir="auto">${esc(x.user?memberDisplayName(x.user):L('عضو','Member'))}</span>
    <span class="vs-sub">${L('مدعو…','Invited…')}</span></div>`;
  const slotEmpty=()=>canInvite?`<button class="voice-slot empty" onclick="voiceInvite(${cid})" aria-label="${L('دعوة عضو للدردشة الصوتية','Invite a member to voice chat')}">
    <span class="vs-circle">+</span><span class="vs-name">&nbsp;</span></button>`
    :`<div class="voice-slot empty"><span class="vs-circle">+</span><span class="vs-name">&nbsp;</span></div>`;
  let slots=speakers.map(slotSpeaker).join('')+pending.map(slotPending).join('');
  for(let i=filled;i<total;i++)slots+=slotEmpty();
  bar.innerHTML=`<div class="voice-room-panel">
   <div class="scr-vid-strip">
     <span class="scr-host-wrap">${host?hostAvatar(host.user,62,true):avatar(null,62)}<span class="scr-host-pill">♛ Host</span></span>
     <div class="scr-vid-pill">
       <button class="scr-count" onclick="voiceMembers(${cid})" aria-label="${L('الحاضرون','Participants')}"><i></i>${l.participants.length}</button>
       ${canInvite?`<button class="scr-plus" onclick="voiceInvite(${cid})" aria-label="${L('دعوة أعضاء','Invite members')}">+</button>`:''}
       <span style="flex:1"></span>
       ${screenShareBtnHtml(l)}
       ${mePart?`<button class="voice-pill-btn" onclick="rtcEnableSound()" aria-label="${L('تفعيل الصوت','Enable sound')}">${icon('headphones',22)}</button>`
       :`<button class="voice-join-btn" onclick="voiceJoin(${l.id},${cid})">${L('انضم للصوتية','Join voice')}</button>`}
     </div>
   </div>
   ${screenShareSlotHtml(l)}
   <div class="voice-slots"><div class="voice-slots-grid">${slots}</div><div class="voice-grip"></div></div>
  </div>`;
  syncChatHeadSpace();syncLiveMicBtn(l);voiceDockSync(l);syncScreenShareEls();
}
/* Floating voice mini window: leaving the chat keeps the session (and
   its audio/presence poll) running; the dock carries mic, end/leave
   and a tap back into the chat. Hidden inside the session's own chat,
   where the full panel already sits. */
function voiceDockSync(l){
  const dock=$('#voiceDock');if(!dock)return;
  const sess=l&&l.type==='voice'?l:voiceLiveCache;
  const mePart=sess&&sess.participants?sess.participants.find(p=>p.userId===me.id):null;
  const inOwnChat=!!(sess&&chatState&&chatState.target==='room'&&chatState.id===sess.roomId&&$('#roomVoiceBar'));
  if(!sess||sess.ended||!mePart||inOwnChat){dock.classList.remove('on');dock.innerHTML='';dock._sig='';return;}
  const host=sess.participants.find(p=>p.userId===sess.hostId);
  const canTalk=sess.myCanTalk!==undefined?sess.myCanTalk:(sess.hostId===me.id||!sess.askToTalk||mePart.role==='speaker');
  const sig=[sess.id,sess.participants.length,rtc.muted,canTalk,sess.hostId===me.id].join('|');
  if(dock._sig!==sig){dock._sig=sig;
    dock.innerHTML=`<div class="voice-dock-inner">
     <button type="button" class="voice-dock-main" onclick="voiceDockOpen()" aria-label="${L('رجوع للشات','Back to chat')}">
      ${host?avatar(host.user,38,'',{frame:true,noDot:true}):''}
      <span style="min-width:0"><b>${L('لايف صوتي','Voice live')}</b><span>${sess.participants.length} ${L('حاضر','present')} • ${L('اضغط للرجوع للشات','Tap to return to chat')}</span></span>
     </button>
     <button type="button" class="voice-dock-btn ${rtc.muted?'muted':'live'}" ${canTalk?'':'disabled style="opacity:.45"'} onclick="toggleMute(${sess.id},${canTalk?1:0})" aria-label="${rtc.muted?L('افتح الميكروفون','Unmute'):L('اكتم الميكروفون','Mute')}">${icon(rtc.muted?'mic-off':'mic',20)}</button>
     <button type="button" class="voice-dock-btn end" onclick="voiceLeaveConfirm(${sess.communityId})" aria-label="${sess.hostId===me.id?L('إنهاء الدردشة الصوتية','End voice chat'):L('مغادرة الدردشة الصوتية','Leave voice chat')}">${icon('x',20)}</button>
    </div>`;}
  dock.classList.add('on');
}
function voiceDockOpen(){
  const sess=voiceLiveCache;if(!sess||!sess.roomId)return;
  openRoom(sess.roomId,sess.communityId);
}
async function voiceJoin(id,cid){
  try{
    await post('/api/live/'+id+'/join',{clientId:rtcClientId()});
    const d=await api(rtcLiveUrl(id));voiceLiveCache=d.live;voiceRoomSig='';
    if(d.signals&&d.signals.length)await handleSignals(d.signals,d.live);
    const mePart=d.live.participants.find(p=>p.userId===me.id);
    if(mePart)rtc.muted=!!mePart.muted;
    const canTalk=d.live.myCanTalk!==undefined?d.live.myCanTalk:(d.live.hostId===me.id||!d.live.askToTalk||(mePart&&mePart.role==='speaker'));
    rtc.muted=true; /* joining never opens the mic — explicit tap only */
    if(chatState&&chatState.target==='room')voiceRoomPanel(chatState.room,cid,true);
    startVoice(id,canTalk?1:0);
  }catch(e){toast(e.message);}
}
function voiceLeaveConfirm(cid){
  const l=voiceLiveCache;if(!l)return;
  if(l.hostId!==me.id){voiceLeave(cid);return;}
  openSheet(`<h3>${L('إنهاء الدردشة الصوتية للكل؟','End voice chat for everyone?')}</h3>
   <div class="voice-invite-actions">
     <button class="vi-decline" onclick="closeSheet()">${L('لا','No')}</button>
     <button class="vi-accept" onclick="closeSheet();voiceLeave(${cid})">${L('نعم','Yes')}</button>
   </div>`);
}
async function voiceLeave(cid){
  const l=voiceLiveCache;if(!l)return;
  rtc.autoWatchOptOut=l.id;
  stopVoice();
  const d=await post('/api/live/'+l.id+'/leave').catch(()=>null);
  voiceLiveCache=null;voiceRoomSig='';voiceSummaryShownId=l.id;
  const bar=$('#roomVoiceBar');if(bar)bar.innerHTML='';
  syncLiveMicBtn(null);
  if(chatState&&chatState.target==='room'&&chatState.room&&chatState.room.live)chatState.room.live.voice=null;
  syncLiveHeadBars();
  if(d&&d.summary)scrShowSummary(d.summary,'voice');
  else toast(l.hostId===me.id?L('انتهت الدردشة الصوتية','Voice chat ended'):L('غادرت الدردشة الصوتية','Left voice chat'));
}
function voiceMembers(cid){
  const l=voiceLiveCache;if(!l)return;
  const row=p=>`<div class="mrow">${avatar(p.user,40)}
    <span class="grow"><b dir="auto">${esc(p.user?memberDisplayName(p.user):L('عضو','Member'))}</b>${nameBadge(p.user)}<br>
    <span class="muted">${p.userId===l.hostId?'Host':p.role==='speaker'?L('متحدث','Speaker'):L('مستمع','Listener')}${p.muted?' • '+L('مكتوم','Muted'):''}${p.hand?' • '+L('رافع يده','Hand raised'):''}</span></span>
    ${l.hostId===me.id&&p.userId!==me.id?`<button class="chip" onclick="closeSheet();liveRole(${l.id},${p.userId},'${p.role==='speaker'?'listener':'speaker'}')">${p.role==='speaker'?L('إنزال','Demote'):L('تصعيد','Promote')}</button><button class="chip" style="color:#e5484d" onclick="closeSheet();liveKick(${l.id},${p.userId})">${L('طرد','Kick')}</button>`:''}
    ${p.userId!==me.id?`<button class="chip" onclick="reportTarget('user',${p.userId},${l.communityId||'null'})">${L('إبلاغ','Report','Denunciar','Denunciar','Жалоба')}</button><button class="chip" style="color:#e5484d" onclick="liveBlockParticipant(${p.userId})">${L('حظر','Block','Bloquear','Bloquear','Блок')}</button>`:''}</div>`;
  openSheet(`<h3>${L('الحاضرون','Participants')} (${l.participants.length})</h3>
   ${l.participants.map(row).join('')}
   ${(l.invites||[]).length?`<h2 class="sec" style="margin-inline:0">${L('مدعوون بانتظار الرد','Invited, waiting')}</h2>
   ${l.invites.map(x=>`<div class="mrow">${avatar(x.user,40)}<span class="grow"><b dir="auto">${esc(x.user?memberDisplayName(x.user):L('عضو','Member'))}</b><br><span class="muted">${L('وصلته الدعوة','Invitation sent')}</span></span></div>`).join('')}`:''}`);
}
async function voiceLiveMenu(id,roomId,cid){
  let l=voiceLiveCache&&voiceLiveCache.id===id?voiceLiveCache:null;
  if(!l){try{l=(await api(rtcLiveUrl(id))).live;voiceLiveCache=l;}catch(e){toast(e.message);return;}}
  const mePart=l.participants.find(p=>p.userId===me.id);
  if(!mePart){voiceJoin(id,cid);return;}
  const canTalk=l.myCanTalk!==undefined?l.myCanTalk:(l.hostId===me.id||!l.askToTalk||mePart.role==='speaker');
  openSheet(`<h3>${L('الدردشة الصوتية','Voice chat')}</h3>
   <button class="sheet-item" onclick="closeSheet();toggleMute(${l.id},${canTalk?1:0})">${icon(rtc.muted?'mic':'mic-off',18)} ${rtc.muted?L('افتح الميكروفون','Unmute'):L('كتم الميكروفون','Mute')}</button>
   <button class="sheet-item" onclick="closeSheet();toggleHand(${l.id})">${icon('hand',18)} ${L('رفع يد','Raise hand')}</button>
   ${l.hostId===me.id&&(rtc.screenSharing||screenShareSupported())?`<button class="sheet-item" onclick="closeSheet();toggleScreenShare(${l.id})">${icon('cast',18)} ${rtc.screenSharing?L('إيقاف مشاركة الشاشة','Stop screen sharing'):L('مشاركة الشاشة','Share screen')}</button>`:''}
   <button class="sheet-item" onclick="voiceInvite(${cid})">${icon('user-plus',18)} ${L('دعوة أعضاء القروب','Invite group members')}</button>
   <button class="sheet-item" onclick="voiceMembers(${cid})">${icon('users',18)} ${L('الحاضرون','Participants')}</button>
   ${l.hostId!==me.id?`<button class="sheet-item" onclick="closeSheet();reportTarget('live',${l.id},${l.communityId||cid||'null'})">${icon('flag',18)} ${L('إبلاغ عن اللايف','Report live','Denunciar directo','Denunciar live','Жалоба на эфир')}</button>`:''}
   <button class="sheet-item" style="color:#e5484d" onclick="closeSheet();voiceLeaveConfirm(${cid})">${icon('x',18)} ${l.hostId===me.id?L('إنهاء الدردشة الصوتية','End voice chat'):L('مغادرة الدردشة الصوتية','Leave voice chat')}</button>`);
}
async function voiceInvite(cid){
  const l=voiceLiveCache;if(!l)return;
  if(!l.participants.some(p=>p.userId===me.id)&&l.hostId!==me.id){toast(L('انضم للدردشة الصوتية أولًا عشان تدعو','Join the voice chat first to invite'));return;}
  openSheet(`<div class="scr-invite">
    <div class="row"><button class="icon-btn" style="color:#fff" onclick="closeSheet()" aria-label="${L('رجوع','Back')}">${icon('back',24)}</button>
    <h3>${L('دعوة','Invite')}</h3></div>
    <button class="scr-invite-all" onclick="voiceInviteAll(${cid})">${icon('user-plus',20)} ${L('دعوة أعضاء آخرين للانضمام','Invite other members to join')}</button>
    <div id="voiceInviteList"><p class="muted" style="text-align:center;padding:18px;color:#ffffff99">…</p></div>
  </div>`);
  try{
    let members=[];
    if(l.roomId&&chatState&&chatState.target==='room'&&chatState.id===l.roomId&&chatState.mentionMembers)
      members=chatState.mentionMembers.filter(m=>m.joined);
    else{
      const comm=await api('/api/communities/'+(cid||l.communityId));
      members=comm.members||[];
    }
    members=members.filter(m=>m.id!==me.id);
    const inLive=new Set(l.participants.map(x=>x.userId));
    const pendingIds=new Set((l.invites||[]).map(x=>x.userId));
    const box=$('#voiceInviteList');if(!box)return;
    box.innerHTML=members.length?members.map(m=>`<div class="scr-invite-row">${avatar(m,42)}
      <span class="grow"><b dir="auto">${nameTextHtml(m)}</b>${nameBadge(m)}<br>
      <span style="color:#ffffff99;font-size:calc(12px*var(--fs,1))">${inLive.has(m.id)?L('بالصوتية الآن','In voice now'):pendingIds.has(m.id)?L('وصلته الدعوة وبانتظار رده','Invited, waiting for reply'):m.online?L('متصل الآن','Online now'):''}</span></span>
      ${inLive.has(m.id)?`<button class="scr-invite-btn" disabled>${L('انضم','Joined')}</button>`
        :pendingIds.has(m.id)?`<button class="scr-invite-btn" disabled>${L('مدعو ✓','Invited ✓')}</button>`
        :`<button class="scr-invite-btn" id="voiceInv-${m.id}" onclick="voiceInviteOne(${m.id},${cid})">${L('دعوة','Invite')}</button>`}
    </div>`).join('')
    :`<p class="muted" style="text-align:center;padding:18px;color:#ffffff99">${L('ما فيه أعضاء ثانيين بالقروب بعد','No other members in this group yet')}</p>`;
  }catch(e){const box=$('#voiceInviteList');if(box)box.innerHTML='<p class="muted" style="text-align:center;padding:18px">'+esc(e.message)+'</p>';}
}
async function voiceInviteOne(uid,cid){
  const l=voiceLiveCache;if(!l)return;
  const btn=$('#voiceInv-'+uid);if(btn)btn.disabled=true;
  try{
    const d=await post('/api/live/'+l.id+'/invite',{userIds:[uid]});
    if(btn)btn.textContent=(d.pending||[]).includes(uid)?L('مدعو ✓','Invited ✓'):L('بالصوتية','In voice');
    if(d.invited)toast(L('وصلته الدعوة — يقدر يقبل أو يرفض','Invitation sent — they can accept or decline'));
    voiceRoomSig='';if(chatState&&chatState.target==='room')voiceRoomPanel(chatState.room,cid,true);
  }catch(e){if(btn)btn.disabled=false;toast(e.message);}
}
async function voiceInviteAll(cid){
  const l=voiceLiveCache;if(!l)return;
  try{
    let members=[];
    if(l.roomId&&chatState&&chatState.target==='room'&&chatState.id===l.roomId&&chatState.mentionMembers)
      members=chatState.mentionMembers.filter(m=>m.joined);
    else{const comm=await api('/api/communities/'+(cid||l.communityId));members=comm.members||[];}
    const inLive=new Set(l.participants.map(x=>x.userId));
    const pendingIds=new Set((l.invites||[]).map(x=>x.userId));
    const ids=members.filter(m=>m.id!==me.id&&!inLive.has(m.id)&&!pendingIds.has(m.id)).slice(0,20).map(m=>m.id);
    if(!ids.length){toast(L('كل أعضاء القروب بالصوتية أو مدعوين أصلًا','Everyone is already in voice or invited'));return;}
    const d=await post('/api/live/'+l.id+'/invite',{userIds:ids});
    toast(L('أُرسلت الدعوة إلى '+d.invited+' عضو','Invitation sent to '+d.invited+' member(s)'));
    voiceRoomSig='';if(chatState&&chatState.target==='room')voiceRoomPanel(chatState.room,cid,true);
    voiceInvite(cid);
  }catch(e){toast(e.message);}
}
function showVoiceInvitePrompt(l,cid){
  if(!l||!l.myInvite)return;
  voicePromptShownId=l.id;
  const from=l.myInvite.from;
  openSheet(`<div class="voice-invite-card">
    <div class="vi-ava">${avatar(from,72,'',{frame:true,noDot:true})}</div>
    <h3 style="margin:0 0 6px"><span dir="auto">${esc(from?memberDisplayName(from):L('عضو','Member'))}</span></h3>
    <p class="muted" style="margin:0">${L('يدعوك للدردشة الصوتية هنا — إذا قبلت بتصير متحدثًا معهم','invites you to the voice chat here — accept to join as a speaker')}</p>
    <div class="voice-invite-actions">
      <button class="vi-decline" onclick="voiceInviteRespond(${l.id},0,${cid||'null'})">${L('رفض','Decline')}</button>
      <button class="vi-accept" onclick="voiceInviteRespond(${l.id},1,${cid||'null'})">${L('قبول','Accept')}</button>
    </div></div>`);
}
async function voiceInviteRespond(id,accept,cid){
  try{
    const d=await post('/api/live/'+id+'/invite-respond',{accept:!!accept});
    closeSheet();voicePromptShownId=0;voiceRoomSig='';
    if(accept){
      voiceLiveCache=d.live;rtc.liveId=id;
      if(d.live.roomId){
        if(chatState&&chatState.target==='room'&&chatState.id===d.live.roomId)voiceRoomPanel(chatState.room,cid||d.live.communityId,true);
        else await openRoom(d.live.roomId,d.live.communityId);
      }else openLive(id);
      rtc.muted=true;startVoice(id,1);
      toast(L('انضممت للدردشة الصوتية 🎙','You joined the voice chat 🎙'));
    }else{
      toast(L('رفضت الدعوة','Invitation declined'));
      if(chatState&&chatState.target==='room')voiceRoomPanel(chatState.room,cid,true);
    }
  }catch(e){toast(e.message);}
}
async function openLive(id){
  try{
    const pre=await api(rtcLiveUrl(id));
    if(pre.signals&&pre.signals.length)await handleSignals(pre.signals,pre.live);
    if(pre.live&&pre.live.type==='voice'&&pre.live.roomId){await openRoom(pre.live.roomId,pre.live.communityId);return;}
    if(pre.live&&pre.live.type==='screen'){
      if(pre.live.roomId){await openRoom(pre.live.roomId,pre.live.communityId);return;}
      toast(L('المشاهدة تصير داخل شات — ادخل الشات اللي فيه المشاهدة','Screening happens inside a chat — open the chat hosting it'));
      if(pre.live.communityId)await openCommunity(pre.live.communityId,'chats',true);
      return;
    }
  }catch(e){toast(e.message);return;}
  recordScreen({type:'live',id});
  clearTimers();rtc.liveId=id;
  await post(`/api/live/${id}/join`,{clientId:rtcClientId()}).catch(()=>{});
  async function load(first){
    const draftEl=$('#lbody'),draft=draftEl?draftEl.value:'',scrollY=window.scrollY;
    const draftFocus=draftEl&&document.activeElement===draftEl;
    const draftCaret=draftFocus?draftEl.selectionStart:null;
    const d=await api(rtcLiveUrl(id));const l=d.live;
    if(l.communityId){
      const comm=await api('/api/communities/'+l.communityId);
      if(!validateCommunityAccess(comm.community)){clearTimers();stopVoice();if(!isCommunityLocked())openCommunityInfo(l.communityId);return;}
      curComm=comm.community;syncGlobalNav();
    }else if(isCommunityLocked()){guardGlobalNavigation();return openCommunity(lockedCommunityId,'chats',true);}
    await handleSignals(d.signals||[],l);if(l.participants.some(p=>p.userId===me.id))connectVoicePeers(l);
    const speakers=l.participants.filter(p=>p.role==='speaker'),listeners=l.participants.filter(p=>p.role!=='speaker');
    const myPart=l.participants.find(p=>p.userId===me.id);
    const canTalk=l.myCanTalk!==undefined?l.myCanTalk:(l.hostId===me.id||!l.askToTalk||(myPart&&myPart.role==='speaker'));
    rtcSyncPeerPermissions(l);
    const partHtml=p=>`<div class="live-part"><button class="chat-avatar-btn" title="عرض البروفايل" onclick="openChatProfile(${p.userId},${l.communityId||'null'})">${hostAvatar(p.user,54,p.userId===l.hostId,p.muted?'':'speaking')}</button>
      <span class="ell chat-name-link" onclick="openChatProfile(${p.userId},${l.communityId||'null'})" style="max-width:76px;font-size:calc(11px*var(--fs,1))">${esc(p.user?memberDisplayName(p.user):L('عضو','Member'))}</span>${nameBadge(p.user)}
      <span class="muted">${p.muted?icon('mic-off',16):''}${p.hand?icon('hand',16):''}</span>
      ${l.hostId===me.id&&p.userId!==me.id?`<button class="chip" onclick="liveRole(${l.id},${p.userId},'${p.role==='speaker'?'listener':'speaker'}')">${p.role==='speaker'?'إنزال':'تصعيد'}</button>`:''}</div>`;
    scrLiveCache=l;
    const chatHtml=l.messages.map(m=>`<div class="comment row" style="align-items:flex-start">
       <button class="chat-avatar-btn" title="عرض البروفايل" onclick="openChatProfile(${m.authorId},${l.communityId||'null'})">${avatar(m.author,28,'',{frame:true,noDot:true})}</button>
       <span class="grow"><b class="chat-name-link" onclick="openChatProfile(${m.authorId},${l.communityId||'null'})">${esc(m.author?memberDisplayName(m.author):L('عضو','Member'))}</b>${m.author&&m.author.level?' '+lvBadge(m.author.level):''}${chatNameBadge(m.author)}<br><span class="msg-text" dir="auto">${esc(m.body)}</span></span></div>`).join('');
    const partsHtml=`<h2 class="sec" style="margin-inline:0">${L('المتحدثون','Speakers')}</h2>
     <div class="scr-parts">${speakers.map(partHtml).join('')||'<p class="muted">—</p>'}</div>
     <h2 class="sec" style="margin-inline:0">${L('المستمعون','Listeners')} (${listeners.length})</h2>
     <div class="scr-parts">${listeners.map(partHtml).join('')||'<p class="muted">—</p>'}</div>
     ${l.askToTalk&&!canTalk?`<p class="muted" style="text-align:center;margin:8px 0 0">${icon('hand',16)} ${L('طلب التحدث مفعّل — ارفع يدك وانتظر موافقة المضيف عشان تتكلم','Ask to talk is on — raise your hand and wait for the host to approve you')}</p>`:''}`;
    view.innerHTML=`
    <div style="padding:calc(12px + var(--sat)) 12px 12px">
     <div class="row"><span class="live-tag">LIVE</span><b class="grow" style="font-size:calc(15px*var(--fs,1))">${esc(l.title)}</b>
     <button class="btn red" onclick="leaveLive(${l.id})">${L('مغادرة','Leave','Salir','Sair','Покинуть')}</button></div>
     ${l.type==='video'?`<div style="margin:12px 0">
       <video id="remoteVideo" class="screen" autoplay playsinline controls></video>
       <div class="muted" style="margin:6px 0">${L('فيديو/شاشة المضيف تظهر هنا عند بدء البث.','The host video/screen appears here when the stream starts.','El video/pantalla del anfitrión aparece aquí al iniciar.','O vídeo/tela do anfitrião aparece aqui ao iniciar.','Видео/экран ведущего появится здесь при старте.')}</div>
       ${l.hostId===me.id?`<video id="localVideo" class="screen" autoplay muted playsinline style="max-height:190px"></video>
       <div class="row" style="flex-wrap:wrap;margin-top:9px">
         <button class="btn primary" onclick="startHostVideo(${l.id},'camera')">${icon('video',18)} ${L('تشغيل الكاميرا','Start camera','Activar cámara','Ligar câmera','Включить камеру')}</button>
         ${(rtc.screenSharing||screenShareSupported())?`<button class="btn" style="background:${rtc.screenSharing?'#e5484d':'#7c3aed'}" onclick="toggleScreenShare(${l.id})">${icon('cast',18)} ${rtc.screenSharing?L('إيقاف مشاركة الشاشة','Stop screen sharing'):L('مشاركة الشاشة','Share screen','Compartir pantalla','Compartilhar tela','Поделиться экраном')}</button>`:''}
         <button class="btn red" onclick="stopHostVideo(${l.id})">${L('إيقاف الفيديو','Stop video','Detener video','Parar vídeo','Остановить видео')}</button>
       </div>`:`<p class="muted">${L('المضيف فقط يقدر يشغّل الكاميرا أو يشارك الشاشة.','Only the host can start the camera or share the screen.','Solo el anfitrión puede activar la cámara o compartir pantalla.','Só o anfitrião pode ligar a câmera ou compartilhar a tela.','Только ведущий может включить камеру или поделиться экраном.')}</p>`}
     </div>`:''}
     ${partsHtml}
     <div class="row" style="justify-content:center;gap:10px;margin:18px 0">
       <button class="btn ${rtc.muted?'red':'green'}" ${canTalk?'':'disabled style="opacity:.45"'} onclick="toggleMute(${l.id},${canTalk?1:0})">${rtc.muted?icon('mic-off',18)+' '+L('افتح الميكروفون','Unmute','Activar micrófono','Ativar microfone','Включить микрофон'):icon('mic',18)+' '+L('كتم','Mute','Silenciar','Silenciar','Выключить микрофон')}</button>
       <button class="btn" onclick="toggleHand(${l.id})">${icon('hand',18)} ${L('رفع يد','Raise hand','Levantar la mano','Levantar a mão','Поднять руку')}</button>
       <button class="btn primary" onclick="startVoice(${l.id},${canTalk?1:0})">${icon('headphones',18)} ${L('تفعيل الصوت','Enable audio','Activar audio','Ativar áudio','Включить звук')}</button>
     </div>
     <h2 class="sec" style="margin-inline:0">${L('دردشة الغرفة','Room chat','Chat de la sala','Chat da sala','Чат комнаты')}</h2>
     <div id="liveMsgs">${chatHtml}</div>
     <div style="height:70px"></div>
     <div class="composer"><input id="lbody" placeholder="${L('اكتب في الغرفة…','Write in the room…','Escribe en la sala…','Escreva na sala…','Напишите в комнате…')}">
       <button class="btn primary" id="lsend">إرسال</button></div>
    </div>`;
    if(draft){const input=$('#lbody');if(input)input.value=draft;}
    if(draftFocus&&!first){const input=$('#lbody');if(input){input.focus({preventScroll:true});
      try{input.setSelectionRange(draftCaret,draftCaret);}catch(e){}}}
    if(!first)window.scrollTo(0,scrollY);
    const lv=$('#localVideo');if(lv&&rtc.videoStream)lv.srcObject=rtc.videoStream;
    const rv=$('#remoteVideo');if(rv&&rtc.remoteVideoStream)rv.srcObject=rtc.remoteVideoStream;
    syncScreenShareEls();
    const sendMsg=async()=>{const v=$('#lbody').value.trim();if(!v)return;await post(`/api/live/${l.id}/message`,{body:v});load(false);};
    const sendBtn=$('#lsend');if(sendBtn)sendBtn.onclick=sendMsg;$('#lbody').onkeydown=e=>{if(e.key==='Enter')sendMsg();};
    if(first)post(`/api/live/${l.id}/presence`,{muted:rtc.muted,hand:rtc.hand,clientId:rtcClientId()});
  }
  await load(true);
  every(3500,()=>load(false));
  every(20000,async()=>{await post(`/api/live/${id}/presence`,{muted:rtc.muted,hand:rtc.hand,clientId:rtcClientId()});});
}
async function liveRole(id,uid,role){await post(`/api/live/${id}/role`,{userId:uid,role});if(scrLiveCache&&scrLiveCache.id===id&&scrLiveCache.type==='screen'){scrRoomSig='';if(chatState&&chatState.target==='room')scrRoomPanel(chatState.room,chatState.cid,true);scrMembers();}else if(voiceLiveCache&&voiceLiveCache.id===id&&voiceLiveCache.type==='voice'&&voiceLiveCache.roomId){voiceRoomSig='';if(chatState&&chatState.target==='room'&&chatState.id===voiceLiveCache.roomId)voiceRoomPanel(chatState.room,voiceLiveCache.communityId,true);else voiceDockSync();}
else openLive(id);}
async function liveKick(id,uid){
  try{await post(`/api/live/${id}/kick`,{userId:uid});toast(L('انطرد من الجلسة','Kicked from the session'));}
  catch(e){toast(e.message);return;}
  if(rtc.pcs[uid]){try{rtc.pcs[uid].close();}catch(e){}delete rtc.pcs[uid];}
  if(rtc.audioEls[uid]){rtc.audioEls[uid].remove();delete rtc.audioEls[uid];}
  if(scrLiveCache&&scrLiveCache.id===id&&scrLiveCache.type==='screen'){scrRoomSig='';if(chatState&&chatState.target==='room')scrRoomPanel(chatState.room,scrLiveCache.communityId,true);}
  else if(voiceLiveCache&&voiceLiveCache.id===id&&voiceLiveCache.roomId){voiceRoomSig='';if(chatState&&chatState.target==='room')voiceRoomPanel(chatState.room,voiceLiveCache.communityId,true);}
}
async function setVideo(id){scrOpenQueue();}
async function toggleMute(id,canTalk=1){
  if(!canTalk){toast(L('طلب التحدث مفعّل — ارفع يدك وانتظر موافقة المضيف','Ask to talk is on — raise your hand and wait for host approval'));return;}
  if(!rtc.stream||rtc.muted){
    rtc.muted=false;
    const ok=await startVoice(id,1);
    if(!ok||!rtc.stream||!rtc.stream.getAudioTracks().some(t=>t.readyState==='live'&&t.enabled)){
      rtc.muted=true;
      try{await post(`/api/live/${id}/presence`,{muted:true,hand:rtc.hand,clientId:rtcClientId()});}catch(e){}
    }else{
      try{await post(`/api/live/${id}/presence`,{muted:false,hand:rtc.hand,clientId:rtcClientId()});}catch(e){}
    }
  }else{
    const prev=rtc.muted;rtc.muted=true;
    rtc.stream.getAudioTracks().forEach(t=>t.enabled=false);
    try{await post(`/api/live/${id}/presence`,{muted:true,hand:rtc.hand,clientId:rtcClientId()});}
    catch(e){rtc.muted=prev;rtc.stream.getAudioTracks().forEach(t=>t.enabled=!rtc.muted);toast(e.message||L('تعذر تحديث حالة الميكروفون','Could not update microphone state'));return;}
  }
  if(scrLiveCache&&scrLiveCache.id===id&&scrLiveCache.type==='screen'){scrRoomSig='';if(chatState&&chatState.target==='room')scrRoomPanel(chatState.room,chatState.cid,true);}
  else if(voiceLiveCache&&voiceLiveCache.id===id&&voiceLiveCache.type==='voice'&&voiceLiveCache.roomId){voiceRoomSig='';if(chatState&&chatState.target==='room'&&chatState.id===voiceLiveCache.roomId)voiceRoomPanel(chatState.room,voiceLiveCache.communityId,true);else voiceDockSync();}
  else openLive(id);
}
async function toggleHand(id){const prev=rtc.hand;rtc.hand=!rtc.hand;try{await post(`/api/live/${id}/presence`,{muted:rtc.muted,hand:rtc.hand,clientId:rtcClientId()});}catch(e){rtc.hand=prev;toast(e.message||L('تعذر تحديث رفع اليد','Could not update hand raise'));return;}if(scrLiveCache&&scrLiveCache.id===id&&scrLiveCache.type==='screen'){scrRoomSig='';if(chatState&&chatState.target==='room')scrRoomPanel(chatState.room,chatState.cid,true);}else if(voiceLiveCache&&voiceLiveCache.id===id){voiceRoomSig='';if(chatState&&chatState.target==='room')voiceRoomPanel(chatState.room,voiceLiveCache.communityId,true);}else openLive(id);}
async function leaveLive(id){stopVoice();await post(`/api/live/${id}/leave`).catch(()=>{});return navBackInternal(()=>{if(isCommunityLocked())openCommunity(lockedCommunityId,'chats');else if(dmContext&&dmContext.cid)openCommunityDMs(dmContext.cid);else setTab('chats',true,{reset:true});});}
async function rtcEnableSound(){
  const els=Object.values(rtc.audioEls);
  if(!els.length){toast(L('ما في صوت شغال الحين','No audio playing right now','No hay audio ahora','Nenhum áudio tocando agora','Сейчас нет звука'));return;}
  const res=await Promise.allSettled(els.map(a=>Promise.resolve().then(()=>a.play())));
  if(res.some(r=>r.status==='fulfilled'))toast(L('فعّلت الصوت','Sound enabled'));
  else toast(L('ما قدر المتصفح يشغّل الصوت','The browser could not enable sound','El navegador no pudo activar el sonido','O navegador não conseguiu ativar o som','Браузер не смог включить звук'));
}
/* Established peer connections bypass signaling, so permission changes
   (demote / room-mute / kick) are also enforced on the receiving side:
   a peer who may not talk (or reports muted) is silenced locally, a
   non-host video track is dropped, and losing my own talk permission
   closes my mic track at once. */
function rtcSyncPeerPermissions(l){
  if(!l||rtc.liveId!==l.id)return;
  if(l.myCanTalk===false&&!rtc.muted){
    rtc.muted=true;
    if(rtc.stream)rtc.stream.getAudioTracks().forEach(t=>t.enabled=false);
  }
  for(const peerId of Object.keys(rtc.audioEls)){
    const p=(l.participants||[]).find(x=>x.userId===+peerId);
    const audible=!!p&&!p.muted&&(p.userId===l.hostId||p.role==='speaker'||!l.askToTalk);
    const el=rtc.audioEls[peerId];
    el.muted=!audible;
    if(audible)el.play().catch(()=>{});
  }
  if(rtc.remoteVideoStream&&rtc.remoteVideoPeerId&&(!rtcIsSelfPeer(rtc.remoteVideoPeerId)&&rtc.remoteVideoPeerId!==l.hostId
      ||(l.type!=='video'&&!(l.screenShare&&l.screenShare.userId===rtcPeerUserId(rtc.remoteVideoPeerId))))){
    rtc.remoteVideoStream=null;rtc.remoteVideoPeerId=0;
    const rv=$('#remoteVideo');if(rv)rv.srcObject=null;
    syncScreenShareEls();
  }
}
function rtcStartPoll(){
  if(rtc.pollInt)return;
  rtc.pollInt=setInterval(async()=>{
    if(!rtc.liveId||document.hidden)return;
    try{
      const d=await api(rtcLiveUrl(rtc.liveId));const l=d.live;
      if(!l||l.ended){
        const wasVoice=voiceLiveCache&&l&&voiceLiveCache.id===l.id&&voiceLiveCache.participants.some(p=>p.userId===me.id);
        if(wasVoice){voiceLiveCache=null;voiceRoomSig='';}
        stopVoice();
        if(wasVoice&&l.summary&&voiceSummaryShownId!==l.id){voiceSummaryShownId=l.id;scrShowSummary(l.summary,'voice');}
        return;}
      if(!l.participants.some(p=>p.userId===me.id)){stopVoice();return;}
      if(l.type==='voice'){voiceLiveCache=l;voiceDockSync(l);}
      rtcSyncPeerPermissions(l);
      if(d.signals&&d.signals.length)await handleSignals(d.signals,l);
      await connectVoicePeers(l);
      if(Date.now()-rtc.presenceAt>15000){rtc.presenceAt=Date.now();
        post('/api/live/'+l.id+'/presence',{muted:rtc.muted,hand:rtc.hand,clientId:rtcClientId()}).catch(()=>{});}
    }catch(e){if(/403|410|انتهت/.test(e.message||''))stopVoice();}
  },2500);
}
function stopVoice(){rtc.gen=(rtc.gen||0)+1;rtc.micPromise=null;
  if(rtc.screenSharing&&rtc.liveId)sendScreenShareStop(rtc.liveId);
  rtc.screenSharing=false;stopScreenShareHeartbeat();
  {const plugin=screenSharePlugin();if(plugin)plugin.stop().catch(()=>{});}
  if(rtc.screenFrameHandle){try{rtc.screenFrameHandle.remove();}catch(e){}rtc.screenFrameHandle=null;}
  if(rtc.screenStopHandle){try{rtc.screenStopHandle.remove();}catch(e){}rtc.screenStopHandle=null;}if(rtc.pollInt){clearInterval(rtc.pollInt);rtc.pollInt=null;}const vd=$('#voiceDock');if(vd){vd.classList.remove('on');vd.innerHTML='';vd._sig='';}
  Object.values(rtc.pcs).forEach(pc=>{try{pc.close()}catch(e){}});rtc.pcs={};rtc.pcPromises={};rtc.makingOffer={};rtc.iceQueue={};
  Object.values(rtc.audioEls).forEach(a=>{try{a.pause();a.srcObject=null;a.remove();}catch(e){}});rtc.audioEls={};
  if(rtc.stream){rtc.stream.getTracks().forEach(t=>t.stop());rtc.stream=null;}
  if(rtc.videoStream){rtc.videoStream.getTracks().forEach(t=>t.stop());rtc.videoStream=null;}
  rtc.remoteVideoStream=null;rtc.remoteVideoPeerId=0;rtc.liveId=null;rtc.muted=true;rtc.hand=false;rtc.iceServers=null;rtc.icePromise=null;rtc.seenSignals=new Set();}

/* ---------- Screen sharing (web getDisplayMedia / Android MediaProjection) ----------
   One sharer per session: the live host, claimed server-side so two
   shares can never run at once. The video track rides the existing
   mesh peer connections next to the mic audio. iPhone (Safari and the
   iOS app) can watch but not share — no button is offered there. */
function screenSharePlugin(){return window.__RUCKUS_SCREEN_SHARE__||null;}
/* Per-device RTC identity. Participants/signals were keyed by userId
   only, so the same account on a second device (host phone + iPhone)
   was deduped into one participant and the host skipped sending the
   screen track to "itself" — the second device saw a black panel
   even after joining. Each tab/device now carries a clientId and
   self-device peers are keyed 'self:<clientId>'. */
function rtcClientId(){
  if(rtc.clientId)return rtc.clientId;
  try{rtc.clientId=sessionStorage.getItem('ruckus-rtc-client')||'';}catch(e){}
  if(!rtc.clientId){
    rtc.clientId=(window.crypto&&crypto.randomUUID?crypto.randomUUID()
      :Date.now().toString(36)+Math.random().toString(36).slice(2,12)).replace(/[^A-Za-z0-9_-]/g,'');
    try{sessionStorage.setItem('ruckus-rtc-client',rtc.clientId);}catch(e){}
  }
  return rtc.clientId;
}
function rtcLiveUrl(id){return '/api/live/'+id+'?clientId='+encodeURIComponent(rtcClientId());}
function rtcPeerUserId(peerKey){return String(peerKey).startsWith('self:')?me.id:+peerKey;}
function rtcPeerClientId(peerKey){return String(peerKey).startsWith('self:')?String(peerKey).slice(5):null;}
function rtcIsSelfPeer(peerKey){return String(peerKey).startsWith('self:');}
function screenShareFeatureOn(){
  return (me&&me.isDeveloper)||(featureOnClient('live')&&featureOnClient('liveScreenShare'));
}
function screenShareSupported(){
  if(!screenShareFeatureOn())return false;
  if(screenSharePlugin())return true;
  return !isNativeApp()&&!!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia);
}
function screenShareBtnHtml(l){
  if(!l||l.hostId!==me.id)return '';
  const on=!!rtc.screenSharing;
  if(!on&&!screenShareSupported())return '';
  const label=on?L('إيقاف مشاركة الشاشة','Stop screen sharing'):L('مشاركة الشاشة','Share screen');
  return `<button class="voice-pill-btn ${on?'end':''}" data-screen-share-btn onclick="toggleScreenShare(${l.id})" aria-label="${label}" title="${label}">${icon('cast',22)}</button>`;
}
function screenShareSlotHtml(l){
  const sharing=!!rtc.screenSharing||!!(l&&l.screenShare);
  return `<div class="screen-share-slot" data-screen-share-slot ${sharing?'':'hidden'}></div>`;
}
function screenShareVideoEl(){
  if(!rtc.screenVideoEl){
    const v=document.createElement('video');
    v.className='screen-share-video';v.autoplay=true;v.muted=true;v.playsInline=true;
    v.setAttribute('playsinline','');
    v.title=L('اضغط للتكبير','Tap to enlarge');
    v.onclick=()=>{try{if(v.requestFullscreen)v.requestFullscreen();}catch(e){}};
    rtc.screenVideoEl=v;
  }
  return rtc.screenVideoEl;
}
/* A viewer with no peer connection can never receive the host's
   video track and the share panel stayed black (seen on iPhone
   2027-01-01; the user had in fact joined, so joining alone was not
   the whole story — see ensureScreenSharePeers for the late-joiner
   renegotiation gap). When a share is live and its panel is on
   screen, make sure this device is joined and polling signals,
   muted/recvonly, so watching just works; leaving manually opts
   out for that session. The same account on a second device is a
   viewer too when another device is the sharer. */
function maybeAutoWatchScreen(l){
  /* Guests cannot join a live session (join requires an account), so
     never fire a doomed silent voiceJoin for them; the panel itself
     tells them to sign in (see syncScreenShareEls). */
  if(!me||!l||!l.screenShare||rtc.screenSharing)return;
  if(l.screenShare.userId===me.id&&(!l.screenShare.clientId||l.screenShare.clientId===rtcClientId()))return;
  if(rtc.autoWatchOptOut===l.id)return;
  const joined=(l.participants||[]).some(p=>p.userId===me.id);
  if(joined&&rtc.liveId===l.id&&rtc.pollInt)return;
  const now=Date.now();
  if(rtc.autoWatchAt&&now-rtc.autoWatchAt<8000)return;
  rtc.autoWatchAt=now;
  if(joined){rtc.muted=true;startVoice(l.id,0).catch(()=>{});}
  else voiceJoin(l.id,l.communityId).catch(()=>{});
}
function syncScreenShareEls(){
  document.querySelectorAll('[data-screen-share-btn]').forEach(b=>{
    b.classList.toggle('end',!!rtc.screenSharing);
    const label=rtc.screenSharing?L('إيقاف مشاركة الشاشة','Stop screen sharing'):L('مشاركة الشاشة','Share screen');
    b.setAttribute('aria-label',label);b.title=label;
  });
  const slots=[...document.querySelectorAll('[data-screen-share-slot]')];
  if(!slots.length)return;
  const l=voiceLiveCache||scrLiveCache;
  const sharing=!!rtc.screenSharing||!!(l&&l.screenShare)||!!rtc.remoteVideoStream;
  const stream=rtc.screenSharing?rtc.videoStream:rtc.remoteVideoStream;
  slots.forEach(slot=>{slot.hidden=!sharing;});
  if(!sharing)return;
  const visible=slots.filter(x=>x.offsetParent!==null);
  const slot=visible[visible.length-1]||slots[slots.length-1];
  let tag=slot.querySelector('.screen-share-tag');
  if(!tag){tag=document.createElement('span');tag.className='screen-share-tag';slot.appendChild(tag);}
  if(!me){
    /* Guest: watching needs an account; say so instead of a silent
       black panel and a failing auto-join. */
    tag.textContent=L('سجّل دخولك عشان تشاهد مشاركة الشاشة','Sign in to watch the screen share');
    return;
  }
  if(l&&l.screenShare&&l.screenShare.userId===me.id&&!rtc.screenSharing&&!rtc.screenStarting
    &&(!l.screenShare.clientId||l.screenShare.clientId===rtcClientId())){
    /* Server still shows our share but this device stopped: a stop
       request was lost. Re-send it (throttled) so the claim clears. */
    sendScreenShareStop(l.id);
  }
  if(!stream){
    tag.textContent=L('جارٍ الاتصال بمشاركة الشاشة…','Connecting to the screen share…');
    if(visible.length)maybeAutoWatchScreen(l);
    return;
  }
  const v=screenShareVideoEl();
  if(v.srcObject!==stream)v.srcObject=stream;
  if(v.parentNode!==slot)slot.appendChild(v);
  if(tag.parentNode!==slot)slot.appendChild(tag);
  tag.textContent=rtc.screenSharing?L('أنت تشارك شاشتك','You are sharing your screen'):L('مشاركة شاشة المضيف','Host screen share');
  v.muted=true;v.playsInline=true;
  v.play().catch(()=>{});
}
function refreshLivePanels(id){
  voiceRoomSig='';scrRoomSig='';
  if(chatState&&chatState.target==='room'&&chatState.room){
    if(voiceLiveCache&&voiceLiveCache.id===id)voiceRoomPanel(chatState.room,chatState.cid,true);
    if(scrLiveCache&&scrLiveCache.id===id&&scrLiveCache.type==='screen')scrRoomPanel(chatState.room,chatState.cid,true);
  }
  syncScreenShareEls();
}
async function attachVideoToPeers(liveId,stream){
  const d=await api(rtcLiveUrl(liveId));
  if(d.signals&&d.signals.length)await handleSignals(d.signals,d.live);
  await ensureScreenSharePeers(d.live,stream);
}
/* The host must (re)offer the screen track to every joined viewer,
   not only to whoever was present when sharing started. A viewer who
   joins AFTER the share began offers audio only; the host's answer
   cannot add a video m-line that was not in that offer, so without
   a fresh host offer the joined viewer kept a black panel forever
   (iPhone, 2027-01-01 — joining did not fix it). This runs on every
   poll while sharing: any peer whose connection lacks the video
   track, or whose remote description has no video section, gets the
   track attached and a new offer. Same-account second devices are
   peers too ('self:<clientId>'). */
async function ensureScreenSharePeers(l,stream){
  stream=stream||rtc.videoStream;
  if(!l||!stream||!rtc.screenSharing)return;
  const track=stream.getVideoTracks()[0];if(!track)return;
  const targets=[];
  for(const part of l.participants||[]){
    if(part.userId!==me.id)targets.push(part.userId);
    else for(const dev of part.devices||[])
      if(dev&&dev!==rtcClientId())targets.push('self:'+dev);
  }
  for(const peerKey of targets){
    try{
      const pc=rtc.pcs[peerKey]||await newPC(l.id,peerKey);
      if(pc.connectionState==='closed')continue;
      let sender=pc.getSenders().find(x=>x.track===track);
      if(!sender){
        const old=pc.getSenders().find(x=>x.track&&x.track.kind==='video')
          ||pc.getTransceivers().map(t=>t.sender).find(x=>x.track&&x.track.kind==='video');
        if(old&&old.track!==track)await old.replaceTrack(track).catch(()=>{});
        else if(!old)pc.addTrack(track,stream);
        sender=pc.getSenders().find(x=>x.track===track);
        if(sender&&sender.setParameters){try{const prm=sender.getParameters();prm.encodings=[{maxBitrate:1800000,maxFramerate:20}];prm.degradationPreference='maintain-resolution';await sender.setParameters(prm);}catch(e){}}
        await makeOffer(l.id,peerKey);
        continue;
      }
      const remoteHasVideo=!!(pc.remoteDescription&&/(^|\n)m=video /.test(pc.remoteDescription.sdp||''));
      if(!remoteHasVideo&&pc.signalingState==='stable'){
        rtc.screenOfferAt=rtc.screenOfferAt||{};
        if(Date.now()-(rtc.screenOfferAt[peerKey]||0)>4000){
          rtc.screenOfferAt[peerKey]=Date.now();
          await makeOffer(l.id,peerKey);
        }
      }
    }catch(e){}
  }
}
/* Android: the native plugin captures via MediaProjection (system
   consent + foreground service) and streams JPEG frames over the
   Capacitor bridge; they are drawn to a canvas whose captureStream
   feeds the same WebRTC mesh as the web display track. */
async function androidScreenStream(plugin,liveId){
  const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1280;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#000';ctx.fillRect(0,0,canvas.width,canvas.height);
  let drawing=false,pending=null;
  const draw=async(frame)=>{
    if(drawing){pending=frame;return;}
    drawing=true;
    try{
      const bytes=Uint8Array.from(atob(frame.data),c=>c.charCodeAt(0));
      const bmp=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'}));
      if(canvas.width!==bmp.width||canvas.height!==bmp.height){canvas.width=bmp.width;canvas.height=bmp.height;}
      ctx.drawImage(bmp,0,0);bmp.close();
    }catch(e){}
    drawing=false;
    if(pending){const f=pending;pending=null;draw(f);}
  };
  rtc.screenFrameHandle=await plugin.addListener('frame',draw);
  rtc.screenStopHandle=await plugin.addListener('stopped',()=>{
    if(rtc.screenSharing)stopScreenShare(liveId,true);
  });
  try{await plugin.start();}
  catch(e){
    if(rtc.screenFrameHandle){try{rtc.screenFrameHandle.remove();}catch(err){}rtc.screenFrameHandle=null;}
    if(rtc.screenStopHandle){try{rtc.screenStopHandle.remove();}catch(err){}rtc.screenStopHandle=null;}
    throw e;
  }
  return canvas.captureStream(15);
}
/* Lease renewal + reliable stop. The server expires a share claim
   ~60s after the last renewal, so renew every 20s while sharing;
   and a stop is retried with backoff instead of one silent catch —
   a lost stop used to leave the server claiming a share forever
   while the host stayed in the room. */
function startScreenShareHeartbeat(liveId){
  stopScreenShareHeartbeat();
  rtc.screenHeartbeat=setInterval(()=>{
    if(!rtc.screenSharing){stopScreenShareHeartbeat();return;}
    post('/api/live/'+liveId+'/screen-share',{sharing:true,clientId:rtcClientId()}).catch(()=>{});
  },20000);
}
function stopScreenShareHeartbeat(){
  if(rtc.screenHeartbeat){clearInterval(rtc.screenHeartbeat);rtc.screenHeartbeat=null;}
}
function sendScreenShareStop(liveId){
  const nowMs=Date.now();
  if(rtc.screenStopAt&&nowMs-rtc.screenStopAt<4000)return;
  rtc.screenStopAt=nowMs;
  let attempt=0;
  const send=()=>{
    post('/api/live/'+liveId+'/screen-share',{sharing:false,clientId:rtcClientId()})
      .catch(()=>{ if(++attempt<5)setTimeout(send,Math.min(16000,1000*Math.pow(2,attempt))); });
  };
  send();
}
async function toggleScreenShare(liveId){
  if(rtc.screenSharing)return stopScreenShare(liveId,false);
  return startScreenShare(liveId);
}
async function startScreenShare(liveId){
  if(rtc.screenStarting||rtc.screenSharing)return;
  if(!screenShareFeatureOn()){toast(L('مشاركة الشاشة متوقفة مؤقتًا من إدارة التطبيق','Screen sharing is paused by the app admin'));return;}
  rtc.screenStarting=true;
  const plugin=screenSharePlugin();
  try{
    let stream;
    if(plugin)stream=await androidScreenStream(plugin,liveId);
    else if(screenShareSupported())
      stream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:15,max:30}},audio:false});
    else throw new Error(L('مشاركة الشاشة غير مدعومة في هذا المتصفح — تقدر تشاهد بس','Screen sharing is not supported in this browser — you can watch only'));
    try{await post('/api/live/'+liveId+'/screen-share',{sharing:true,clientId:rtcClientId()});}
    catch(e){stream.getTracks().forEach(t=>t.stop());if(plugin)plugin.stop().catch(()=>{});throw e;}
    if(rtc.videoStream)rtc.videoStream.getTracks().forEach(t=>t.stop());
    rtc.videoStream=stream;rtc.screenSharing=true;rtc.liveId=liveId;
    startScreenShareHeartbeat(liveId);
    stream.getVideoTracks().forEach(t=>{t.onended=()=>{if(rtc.screenSharing)stopScreenShare(liveId,true);};});
    const lv=$('#localVideo');if(lv)lv.srcObject=stream;
    await attachVideoToPeers(liveId,stream);
    toast(L('بدأت مشاركة الشاشة','Screen sharing started'));
    refreshLivePanels(liveId);
    if(scrLiveCache&&scrLiveCache.id===liveId&&scrLiveCache.type==='video')openLive(liveId);
  }catch(e){
    if(e&&e.name==='NotAllowedError')toast(L('أُلغيت مشاركة الشاشة','Screen sharing cancelled'));
    else toast((e&&e.message)||L('ما قدرنا نبدأ مشاركة الشاشة','Could not start screen sharing'));
  }finally{rtc.screenStarting=false;}
}
async function stopScreenShare(liveId,fromSystem){
  if(!rtc.screenSharing&&!rtc.videoStream)return;
  rtc.screenSharing=false;stopScreenShareHeartbeat();
  if(rtc.videoStream){rtc.videoStream.getTracks().forEach(t=>t.stop());rtc.videoStream=null;}
  const plugin=screenSharePlugin();if(plugin)plugin.stop().catch(()=>{});
  if(rtc.screenFrameHandle){try{rtc.screenFrameHandle.remove();}catch(e){}rtc.screenFrameHandle=null;}
  if(rtc.screenStopHandle){try{rtc.screenStopHandle.remove();}catch(e){}rtc.screenStopHandle=null;}
  Object.values(rtc.pcs).forEach(pc=>pc.getSenders().filter(x=>x.track&&x.track.kind==='video')
    .forEach(x=>x.replaceTrack(null).catch(()=>{})));
  if(liveId)sendScreenShareStop(liveId);
  toast(L('توقفت مشاركة الشاشة','Screen sharing stopped'));
  refreshLivePanels(liveId);
  if(scrLiveCache&&scrLiveCache.id===liveId&&scrLiveCache.type==='video')openLive(liveId);
}
async function startHostVideo(liveId,mode){
  if(mode==='screen')return startScreenShare(liveId);
  const gen=rtc.gen||0;
  try{
    {
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('الكاميرا غير مدعومة في هذا المتصفح');
      var stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});
    }
    if(gen!==(rtc.gen||0)){stream.getTracks().forEach(t=>t.stop());return;}
    if(rtc.videoStream)rtc.videoStream.getTracks().forEach(t=>t.stop());
    rtc.videoStream=stream;
    const lv=$('#localVideo');if(lv)lv.srcObject=stream;
    const d=await api(rtcLiveUrl(liveId));if(d.signals&&d.signals.length)await handleSignals(d.signals,d.live);
    for(const part of d.live.participants){if(part.userId===me.id)continue;
      const pc=rtc.pcs[part.userId]||await newPC(liveId,part.userId);
      stream.getTracks().forEach(track=>{
        const sender=pc.getSenders().find(x=>x.track&&x.track.kind===track.kind);
        if(sender)sender.replaceTrack(track);else pc.addTrack(track,stream);
      });
      await makeOffer(liveId,part.userId);
    }
  toast(mode==='screen'?'بدأت مشاركة الشاشة ':'بدأ بث الكاميرا ');
    openLive(liveId);
 }catch(e){toast('ما قدرنا نشغّل الفيديو: '+e.message);}
}
async function stopHostVideo(liveId){
  if(rtc.screenSharing)return stopScreenShare(liveId,false);
  if(rtc.videoStream){rtc.videoStream.getTracks().forEach(t=>t.stop());rtc.videoStream=null;}
  Object.values(rtc.pcs).forEach(pc=>pc.getSenders().filter(x=>x.track&&x.track.kind==='video').forEach(x=>x.replaceTrack(null).catch(()=>{})));
 toast(L('توقف الفيديو','Video stopped','Video detenido','Vídeo parado','Видео остановлено'));
  if(liveId)openLive(liveId);
}
async function rtcIceServers(liveId){
  if(rtc.iceServers)return rtc.iceServers;
  if(!rtc.icePromise)rtc.icePromise=api('/api/live/ice-servers?liveId='+encodeURIComponent(liveId||rtc.liveId||''))
    .then(d=>Array.isArray(d.iceServers)&&d.iceServers.length?d.iceServers:null)
    .catch(()=>null);
  const fetched=await rtc.icePromise;
  if(fetched)rtc.iceServers=fetched;else rtc.icePromise=null; /* retry TURN next peer */
  return rtc.iceServers||[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}];
}
function rtcRemoteAudio(peerId,stream){
  let a=rtc.audioEls[peerId];
  if(!a){
    a=document.createElement('audio');
    a.autoplay=true;a.playsInline=true;a.setAttribute('playsinline','');
    a.style.display='none';document.body.appendChild(a);rtc.audioEls[peerId]=a;
  }
  if(a.srcObject!==stream)a.srcObject=stream;
  a.play().catch(()=>{});
  return a;
}
function rtcAttachMic(pc){
  if(!rtc.stream)return;
  const track=rtc.stream.getAudioTracks()[0];if(!track)return;
  const transceiver=pc.getTransceivers().find(t=>(t.receiver&&t.receiver.track&&t.receiver.track.kind==='audio')||(t.sender&&t.sender.track&&t.sender.track.kind==='audio'));
  if(transceiver){
    transceiver.direction='sendrecv';
    if(transceiver.sender.track!==track)transceiver.sender.replaceTrack(track).catch(()=>{});
  }else pc.addTrack(track,rtc.stream);
}
async function ensureMic(){
  if(rtc.stream&&rtc.stream.getAudioTracks().some(t=>t.readyState==='live')){
    rtc.stream.getAudioTracks().forEach(t=>t.enabled=!rtc.muted);return rtc.stream;
  }
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error(L('المايك غير مدعوم في هذا المتصفح','Microphone not supported in this browser'));
  const gen=rtc.gen||0;
  if(!rtc.micPromise)rtc.micPromise=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})
    .finally(()=>{rtc.micPromise=null;});
  const micStream=await rtc.micPromise;
  if(gen!==(rtc.gen||0)){micStream.getTracks().forEach(t=>t.stop());throw new Error(L('توقف الميكروفون','Microphone stopped'));}
  rtc.stream=micStream;
  rtc.stream.getAudioTracks().forEach(t=>t.enabled=!rtc.muted);
  Object.entries(rtc.pcs).forEach(([k,pc])=>{if(!rtcIsSelfPeer(k))rtcAttachMic(pc);});
  return rtc.stream;
}
async function startVoice(liveId,canTalk=1){
  rtc.liveId=liveId;rtcStartPoll();
  try{
    if(canTalk&&!rtc.muted)await ensureMic();
    else if(canTalk&&rtc.stream)rtc.stream.getAudioTracks().forEach(t=>t.enabled=!rtc.muted);
    const d=await api(rtcLiveUrl(liveId));
    if(d.live&&d.live.ended){stopVoice();return false;}
    if(d.signals&&d.signals.length)await handleSignals(d.signals,d.live);
    await connectVoicePeers(d.live,true);
    rtc.presenceAt=Date.now();
    post('/api/live/'+liveId+'/presence',{muted:rtc.muted,hand:rtc.hand,clientId:rtcClientId()}).catch(()=>{});
    Object.values(rtc.audioEls).forEach(a=>a.play().catch(()=>{}));
    if(canTalk&&!rtc.muted)toast(L('المايك شغال','Microphone on'));
    return true;
  }catch(e){rtc.muted=true;toast(L('ما قدرنا نوصل للميكروفون: ','Could not reach the microphone: ')+e.message);return false;}
}
async function connectVoicePeers(l,forceOffer){
  if(!l||!Array.isArray(l.participants))return;
  if(!l.participants.some(p=>p.userId===me.id))return;
  rtc.liveId=l.id;
  const ids=new Set(l.participants.map(p=>p.userId));
  const myDevices=new Set(((l.participants.find(p=>p.userId===me.id)||{}).devices||[]));
  for(const peerId of Object.keys(rtc.pcs)){
    const keep=rtcIsSelfPeer(peerId)?myDevices.has(rtcPeerClientId(peerId)):ids.has(+peerId);
    if(!keep){try{rtc.pcs[peerId].close();}catch(e){}delete rtc.pcs[peerId];
      if(rtc.audioEls[peerId]){rtc.audioEls[peerId].remove();delete rtc.audioEls[peerId];}}
  }
  for(const p of l.participants){
    if(p.userId===me.id)continue;
    let pc=rtc.pcs[p.userId];
    if(!pc||pc.connectionState==='closed'||pc.connectionState==='failed'){
      if(pc){try{pc.close();}catch(e){}delete rtc.pcs[p.userId];}
      pc=await newPC(l.id,p.userId);
      if(me.id<p.userId)await makeOffer(l.id,p.userId);
    }else if(forceOffer&&rtc.stream){
      rtcAttachMic(pc);
      await makeOffer(l.id,p.userId);
    }
  }
  /* Late joiners and second devices get the screen track here, on
     every poll, not only at share start. */
  if(rtc.screenSharing)await ensureScreenSharePeers(l);
}
async function newPC(liveId,peerId){
  if(rtc.pcs[peerId]&&rtc.pcs[peerId].connectionState!=='closed')return rtc.pcs[peerId];
  if(rtc.pcPromises[peerId])return rtc.pcPromises[peerId];
  rtc.pcPromises[peerId]=(async()=>{
  const pc=new RTCPeerConnection({iceServers:await rtcIceServers(liveId)});
  rtc.pcs[peerId]=pc;rtc.iceQueue[peerId]=rtc.iceQueue[peerId]||[];
  const selfPeer=rtcIsSelfPeer(peerId);
  const audioTrack=selfPeer?null:(rtc.stream&&rtc.stream.getAudioTracks()[0]);
  pc.addTransceiver(audioTrack||'audio',{direction:audioTrack?'sendrecv':'recvonly',streams:audioTrack&&rtc.stream?[rtc.stream]:[]});
  if(rtc.videoStream)rtc.videoStream.getTracks().forEach(t=>pc.addTrack(t,rtc.videoStream));
  pc.onnegotiationneeded=()=>{if(rtc.screenSharing||me.id<rtcPeerUserId(peerId))makeOffer(liveId,peerId).catch(()=>{});};
  pc.ontrack=e=>{
    if(e.track&&e.track.kind==='video'){
      rtc.remoteVideoPeerId=peerId;
      rtc.remoteVideoStream=e.streams[0]||new MediaStream([e.track]);
      e.track.onunmute=()=>syncScreenShareEls();
      const rv=$('#remoteVideo');if(rv)rv.srcObject=rtc.remoteVideoStream;
      e.track.onended=()=>{if(rtc.remoteVideoPeerId===peerId){rtc.remoteVideoStream=null;rtc.remoteVideoPeerId=0;syncScreenShareEls();}};
      syncScreenShareEls();
    }else if(!rtcIsSelfPeer(peerId))rtcRemoteAudio(peerId,e.streams[0]||new MediaStream([e.track]));
  };
  pc.onicecandidate=e=>{if(e.candidate)post(`/api/live/${liveId}/signal`,{toId:rtcPeerUserId(peerId),toClientId:rtcPeerClientId(peerId),fromClientId:rtcClientId(),data:{ice:e.candidate}}).catch(()=>{});};
  pc.oniceconnectionstatechange=()=>{
    if(pc.iceConnectionState==='failed'&&(rtc.screenSharing||me.id<rtcPeerUserId(peerId))){
      try{pc.restartIce();}catch(e){}
      makeOffer(liveId,peerId).catch(()=>{});
    }
  };
  return pc;
  })().finally(()=>{delete rtc.pcPromises[peerId];});
  return rtc.pcPromises[peerId];
}
async function makeOffer(liveId,peerId){
  const pc=rtc.pcs[peerId]||await newPC(liveId,peerId);
  /* Renegotiation (e.g. adding the screen-share video track) must
     not be dropped just because an audio offer is in flight or the
     signaling state is not stable yet: queue one more offer and
     retry once stable instead of returning silently — a dropped
     video offer left joined viewers with a black panel. */
  if(rtc.makingOffer[peerId]||pc.signalingState!=='stable'){
    rtc.offerAgain=rtc.offerAgain||{};rtc.offerAgain[peerId]=true;
    setTimeout(()=>{if(rtc.pcs[peerId]===pc&&rtc.offerAgain[peerId]&&pc.signalingState==='stable'&&!rtc.makingOffer[peerId]){rtc.offerAgain[peerId]=false;makeOffer(liveId,peerId);}},1200);
    return;
  }
  try{
    rtc.makingOffer[peerId]=true;
    const offer=await pc.createOffer();await pc.setLocalDescription(offer);
    await post(`/api/live/${liveId}/signal`,{toId:rtcPeerUserId(peerId),toClientId:rtcPeerClientId(peerId),fromClientId:rtcClientId(),data:{sdp:pc.localDescription}});
  }catch(e){rtc.offerAgain=rtc.offerAgain||{};rtc.offerAgain[peerId]=true;}
  finally{
    rtc.makingOffer[peerId]=false;
    if(rtc.offerAgain&&rtc.offerAgain[peerId]){
      rtc.offerAgain[peerId]=false;
      if(pc.signalingState==='stable')makeOffer(liveId,peerId);
      else setTimeout(()=>{if(rtc.pcs[peerId]===pc&&pc.signalingState==='stable')makeOffer(liveId,peerId);},1200);
    }
  }
}
async function handleSignals(signals,l){
  if(!l||!Array.isArray(signals))return;
  rtc.liveId=l.id;
  const fresh=signals.filter(s=>!s.id||!rtc.seenSignals.has(s.id));
  fresh.forEach(s=>{if(s.id)rtc.seenSignals.add(s.id);});
  if(rtc.seenSignals.size>500)rtc.seenSignals=new Set([...rtc.seenSignals].slice(-250));
  const ackIds=fresh.map(s=>s.id).filter(Boolean);
  if(ackIds.length)post(`/api/live/${l.id}/signal-ack`,{ids:ackIds,clientId:rtcClientId()}).catch(()=>{});
  for(const s of fresh){
    try{
      if(s.fromId===me.id&&(!s.fromClientId||s.fromClientId===rtcClientId()))continue;
      const peerKey=s.fromId===me.id?'self:'+s.fromClientId:s.fromId;
      const pc=rtc.pcs[peerKey]||await newPC(l.id,peerKey);
      if(s.data&&s.data.sdp){
        const polite=rtcIsSelfPeer(peerKey)?rtcClientId()<s.fromClientId:me.id<s.fromId;
        const collision=s.data.sdp.type==='offer'&&(rtc.makingOffer[peerKey]||pc.signalingState!=='stable');
        if(collision&&!polite){
          /* Ignoring a colliding offer is only safe if our own
             pending offer carries everything (e.g. the screen
             track); queue a fresh offer once stable so a dropped
             video renegotiation heals instead of staying black. */
          if(rtc.screenSharing){rtc.offerAgain=rtc.offerAgain||{};rtc.offerAgain[peerKey]=true;}
          continue;
        }
        if(collision)await pc.setLocalDescription({type:'rollback'});
        await pc.setRemoteDescription(new RTCSessionDescription(s.data.sdp));
        const queued=rtc.iceQueue[peerKey]||[];rtc.iceQueue[peerKey]=[];
        for(const ice of queued)await pc.addIceCandidate(new RTCIceCandidate(ice)).catch(()=>{});
        if(s.data.sdp.type==='offer'){
          const mePart=l.participants.find(p=>p.userId===me.id);
          const canTalk=l.myCanTalk!==undefined?l.myCanTalk:(l.hostId===me.id||!l.askToTalk||(mePart&&mePart.role==='speaker'));
          if(canTalk&&!rtc.muted&&!rtc.stream&&!rtcIsSelfPeer(peerKey)){try{await ensureMic();}catch(e){}}
          if(!rtcIsSelfPeer(peerKey))rtcAttachMic(pc);
          const answer=await pc.createAnswer();await pc.setLocalDescription(answer);
          await post(`/api/live/${l.id}/signal`,{toId:s.fromId,toClientId:s.fromClientId||null,fromClientId:rtcClientId(),data:{sdp:pc.localDescription}});
        }
        /* Answering an audio-only offer cannot add our screen
           video; offer it now that signaling is stable again. */
        if(rtc.screenSharing)ensureScreenSharePeers(l).catch(()=>{});
      }else if(s.data&&s.data.ice){
        if(pc.remoteDescription)await pc.addIceCandidate(new RTCIceCandidate(s.data.ice)).catch(()=>{});
        else (rtc.iceQueue[peerKey]=rtc.iceQueue[peerKey]||[]).push(s.data.ice);
      }
    }catch(e){}
  }
}
window.__liveChunk={openLive,openGoLive,openStartLiveSheet,startLive,scrRoomPanel,voiceRoomPanel,scrLiveMenu,voiceLiveMenu,leaveLive,stopVoice,scrDockSetMode,voiceDockSync,scrDockClear};
