/* Notifications chunk: sheet, scope lists, settings, push toggles.
   Loaded lazily by app.js on first openNotifications. */

function notifScopeHeadHtml(){
  let ic,name;
  if(notifState.scope==='official'){ic=icon('announce',19);name=L('الإشعارات الرسمية','Official notifications','Notificaciones oficiales');}
  else if(notifState.scope==='global'){ic=icon('globe',19);name=L('الإشعارات العالمية','Global notifications','Notificaciones globales');}
  else{
    const c=(boot.myCommunities||[]).find(x=>x.id===notifState.cid)||(boot.communities||[]).find(x=>x.id===notifState.cid);
    ic=c?commIcon(c,36):icon('users',19);name=c?c.name:'';
  }
  return `<span class="notif-scope-ic">${ic}</span>
    <b class="grow ell notif-scope-name">${esc(name)}</b>
    <button type="button" class="notif-mark" onclick="markAllNotifsRead()">${L('تحديد الكل كمقروء','Mark all as read','Marcar todo como leído')}</button>`;
}
function renderNotifSheet(){
  const wrap=document.getElementById('notifWrap');if(!wrap)return;
  const filters=[['all',L('الكل','All','Todo')],['mentions',L('المنشنات','Mentions','Menciones')],
    ['comments',L('التعليقات','Comments','Comentarios')],['likes',L('الإعجاب','Likes','Me gusta')]];
  wrap.innerHTML=`<nav class="notif-rail" id="notifRail" aria-label="${L('نطاقات الإشعارات','Notification scopes','Ámbitos de notificaciones')}">${notifRailHtml()}</nav>
  <div class="notif-main">
    <div class="notif-head">
      <button type="button" class="notif-back" onclick="closeSheet()" aria-label="${L('رجوع','Back','Atrás')}">${icon('back',20)}</button>
      <b class="grow" style="text-align:center;font-size:calc(17px*var(--fs,1))">${L('الإشعارات','Notifications','Notificaciones')}</b>
      <button type="button" class="notif-settings-ic" onclick="openNotifSettings(${notifState.scope==='community'?notifState.cid:'null'})"
        aria-label="${L('إعدادات إشعارات الجوال','Push Notification Settings','Ajustes de notificaciones')}">${icon('settings',19)}</button>
      <button type="button" class="notif-clear-txt" onclick="clearAllNotifs()">${L('مسح الكل','Clear All','Borrar todo')}</button>
    </div>
    <div class="notif-scope-row">${notifScopeHeadHtml()}</div>
    ${notifState.scope==='official'?'':`<div class="notif-filters">${filters.map(([f,label])=>
      `<button type="button" class="notif-filter ${notifState.filter===f?'on':''}" data-f="${f}" aria-pressed="${notifState.filter===f}"
        onclick="setNotifFilter('${f}')">${label}</button>`).join('')}</div>`}
    <div id="notifList"></div>
  </div>`;
  renderNotifList();
}
function renderNotifList(){
  const box=document.getElementById('notifList');if(!box)return;
  const f=notifState.filter;
  let list=(notifState.list||[]).filter(n=>!isChatNotif(n));
  if(f!=='all'&&notifState.scope!=='official')list=list.filter(n=>notifCatOf(n)===f);
  if(!list.length){box.innerHTML=`<p class="muted" style="text-align:center;padding:26px 0">${L('لا إشعارات بعد','No notifications yet','Sin notificaciones todavía')}</p>`;return;}
  const startToday=new Date();startToday.setHours(0,0,0,0);
  const groups=[[L('اليوم','Today','Hoy'),list.filter(n=>n.createdAt>=startToday.getTime())],
    [L('هذا الأسبوع','This week','Esta semana'),list.filter(n=>n.createdAt<startToday.getTime()&&n.createdAt>=Date.now()-7*86400e3)],
    [L('أقدم','Older','Anteriores'),list.filter(n=>n.createdAt<Date.now()-7*86400e3)]];
  box.innerHTML=groups.filter(g=>g[1].length).map(g=>
    `<div class="notif-group">${g[0]}</div>`+g[1].map(notifCardHtml).join('')).join('');
}
function setNotifFilter(f){
  notifState.filter=f;
  document.querySelectorAll('.notif-filter').forEach(b=>{b.classList.toggle('on',b.dataset.f===f);b.setAttribute('aria-pressed',String(b.dataset.f===f));});
  renderNotifList();
}
function notifScopeBody(){return notifState.scope==='community'
  ?{scope:'community',communityId:notifState.cid}:{scope:notifState.scope};}
function applyNotifCounts(counts){
  if(!counts)return;
  notifState.counts=counts;boot.notifCounts=counts;boot.unread=counts.total||0;
  renderNotifRail();syncGlobalNav();
}
let notifScopeSeq=0;
async function fetchNotifScope(scope,cid){
  const seq=++notifScopeSeq;
  const q='scope='+scope+(scope==='community'?'&communityId='+cid:'');
  const d=await api('/api/notifications?'+q,{fresh:true});
  if(seq!==notifScopeSeq)return false;
  notifState.scope=scope;notifState.cid=scope==='community'?cid:null;
  notifState.list=d.notifications||[];notifState.counts=d.counts||notifState.counts;
  boot.notifCounts=notifState.counts;boot.unread=(notifState.counts&&notifState.counts.total)||0;
}
async function markNotifScopeSeen(){
  const counts=notifCounts();
  const had=notifState.scope==='official'?counts.official
    :notifState.scope==='global'?counts.global:(counts.communities||{})[notifState.cid]||0;
  if(!had)return;
  try{const d=await post('/api/notifications/read',notifScopeBody());applyNotifCounts(d.counts);}
  catch(e){}
}
async function switchNotifScope(scope,cid){
  if(notifState.scope===scope&&(scope!=='community'||notifState.cid===cid))return;
  notifState.filter='all';
  let okFetch;try{okFetch=await fetchNotifScope(scope,cid);}
  catch(e){toast(e.message);return;}
  if(okFetch===false)return;
  renderNotifSheet();
  markNotifScopeSeen();
}
async function markAllNotifsRead(){
  try{const d=await post('/api/notifications/read',notifScopeBody());applyNotifCounts(d.counts);}
  catch(e){toast(e.message);return;}
  notifState.list.forEach(n=>n.read=true);
  renderNotifList();
  toast(L('تحدد الكل كمقروء','All marked as read','Todo marcado como leído'));
}
async function clearAllNotifs(){
  if(!confirm(L('مسح كل إشعارات هذا النطاق؟ ما تقدر ترجعها.','Clear all notifications in this scope? This cannot be undone.','¿Borrar todas las notificaciones de este ámbito? No se puede deshacer.')))return;
  try{const d=await post('/api/notifications/clear',notifScopeBody());applyNotifCounts(d.counts);}
  catch(e){toast(e.message);return;}
  notifState.list=[];
  renderNotifList();
  toast(L('انمسحت الإشعارات','Notifications cleared','Notificaciones borradas'));
}
async function openNotificationsScope(scope,cid){
  notifState.filter='all';
  await fetchNotifScope(scope,cid);
  openSheet('<div class="notif-wrap" id="notifWrap"></div>','notif-sheet',true);
  renderNotifSheet();
  markNotifScopeSeen();
}
async function openNotifications(scopeCid=null){
  /* Fresh counts/communities first; global opens on Global, inside a
     community the bell opens that community (owner's choice). */
  await refreshBoot(true);
  if(isCommunityLocked()&&!checkLockedMembershipFromBoot())return;
  const cid=isCommunityLocked()?lockedCommunityId:(scopeCid||null);
  try{await openNotificationsScope(cid?'community':'global',cid);}
  catch(e){toast(e.message);}
}
async function reopenNotifications(){const r=notifState.returnScope||{scope:'global',cid:null};try{await openNotificationsScope(r.scope,r.cid);}catch(e){toast(e.message);}}
function notifSwitchHtml(on,onclick,label,sub,dim){
  return `<div class="notif-pref ${dim?'dim':''}">
    <span class="grow"><b>${label}</b>${sub?`<br><span class="muted" style="font-size:calc(12px*var(--fs,1))">${sub}</span>`:''}
    ${on?'':`<br><span class="notif-off-label">${L('ما يوصلك','You will not receive these')}</span>`}</span>
    <button type="button" class="switch ${on?'on':''}" role="switch" aria-checked="${!!on}"
      aria-label="${label}" onclick="${onclick}"></button></div>`;
}
async function loadPushDevice(){
  const box=document.getElementById('pushDevice');if(!box)return;
  if(!pushSupported()){
    const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
    const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
    box.innerHTML=`<div class="card" style="margin:0 0 12px"><b>${icon('bell',16)} ${L('إشعارات Push','Push notifications')}</b>
      <p class="muted" style="margin-top:6px;line-height:1.8">${ios&&!standalone
        ?L('على الآيفون: أضف Saudimino للشاشة الرئيسية أولًا (مشاركة ← إضافة إلى الشاشة الرئيسية)، ثم افتحه من الأيقونة وفعّل الإشعارات من هنا.','On iPhone: add Saudimino to your Home Screen first (Share → Add to Home Screen), open it from the icon, then enable notifications here.')
        :L('متصفحك الحالي ما يدعم إشعارات Push. جرّب تثبيت Saudimino كتطبيق أو متصفحًا أحدث.','This browser does not support push notifications. Try installing Saudimino as an app or a newer browser.')}</p></div>`;
    return;
  }
  try{pushCfg=await api('/api/push/config',{fresh:true});}catch(e){pushCfg=null;}
  const sub=await ensurePushSubscription();
  const perm=window.__RUCKUS_NATIVE__?(sub?'granted':'default'):Notification.permission;
  box.innerHTML=`<div class="card" style="margin:0 0 12px">
    <div class="row"><b class="grow">${icon('bell',16)} ${L('إشعارات Push على هذا الجهاز','Push on this device')}</b>
    <span class="chip" style="background:${sub?'#22c55e26':'#ffffff14'};color:${sub?'#4ade80':'#b9b3e6'}">${sub?L('مفعّلة ✓','On ✓'):L('غير مفعّلة','Off')}</span></div>
    <p class="muted" style="margin-top:6px;line-height:1.8">${perm==='denied'
      ?L('الإشعارات محظورة من إعدادات المتصفح لهذا الموقع — اسمح بها من إعدادات الموقع ثم ارجع هنا.','Notifications are blocked in this site\'s browser settings — allow them there, then come back.')
      :L('اختر تحت وش يوصلك ووش ما يوصلك، حتى والموقع مقفل.','Choose below what reaches you and what does not, even when the site is closed.')}</p>
    <div class="row" style="gap:8px;margin-top:10px">
      ${sub?`<button class="btn grow" onclick="sendTestPush(this)">${L('إرسال إشعار تجريبي','Send a test notification')}</button>
             <button class="btn grow" onclick="disablePush()">${L('إيقاف على هذا الجهاز','Turn off on this device')}</button>`
           :`<button class="btn primary grow" ${perm==='denied'?'disabled':''} onclick="enablePush()">${icon('bell',16)} ${L('تفعيل إشعارات Push','Enable push notifications')}</button>`}
    </div></div>`;
  const exact=document.getElementById('notifExact');
  if(exact)exact.innerHTML=notifExactHtml();
}
function notifExactHtml(){
  const prefs=(pushCfg&&pushCfg.prefs)||{};
  return PUSH_CATS.map(([k,ar,en])=>notifSwitchHtml(prefs[k]!==false,
    `togglePushPref('${k}',${prefs[k]===false})`,L(ar,en),'',false)).join('');
}
async function openNotifSettings(cid=null){
  notifState.returnScope={scope:notifState.scope,cid:notifState.cid};
  notifState.cid=cid;
  const comm=cid?(boot.communities||[]).find(c=>c.id===cid):null;
  const np=(comm&&comm.notifyPrefs)||{all:!(comm&&comm.notifyMuted),memberActivity:true,leaderBroadcasts:true};
  const mine=(boot.myCommunities&&boot.myCommunities.length?boot.myCommunities:(boot.communities||[]).filter(c=>c.joined));
  openSheet(`<div class="notif-head">
      <span style="width:44px"></span>
      <b class="grow" style="text-align:center;font-size:calc(16px*var(--fs,1))">${L('إعدادات إشعارات الجوال','Push Notification Settings')}</b>
      <button class="notif-back" onclick="reopenNotifications()" aria-label="${L('رجوع','Back')}">${icon('back',20)}</button>
    </div>
    <div id="pushDevice"></div>
    ${comm?`<div class="row" style="gap:8px;margin:4px 0 6px">${commIcon(comm,30)}<b class="grow ell">${esc(comm.name)}</b></div>
      ${notifSwitchHtml(np.all!==false,`toggleCommunityNotify(${cid},'all',${np.all===false})`,
        L('كل إشعارات هذا المجتمع','All notifications from this Community'),'',false)}
      ${notifSwitchHtml(np.memberActivity!==false,`toggleCommunityNotify(${cid},'memberActivity',${np.memberActivity===false})`,
        L('نشاط الأعضاء','Notifications from other members’ activities'),
        L('إشعارات منشورات الأعضاء وتعليقاتهم وإعجابهم','Push notifications for others’ posts and comments'),np.all===false)}
      ${notifSwitchHtml(np.leaderBroadcasts!==false,`toggleCommunityNotify(${cid},'leaderBroadcasts',${np.leaderBroadcasts===false})`,
        L('بث القادة','Broadcasts from Leaders'),
        L('إشعارات يرسلها قادة هذا المجتمع','Push notifications sent by Leaders of this Community'),np.all===false)}`
    :`<div class="notif-group">${L('إشعارات كل مجتمع','Per-community notifications')}</div>
      ${mine.length?mine.map(c=>`<button class="mrow" onclick="openNotifSettings(${c.id})">${commIcon(c,34)}
        <span class="grow"><b>${esc(commDisplayName(c))}</b><br><span class="muted">${(c.notifyPrefs&&c.notifyPrefs.all===false)||c.notifyMuted?L('مكتومة — ما يوصلك منها شي','Muted — nothing reaches you'):L('مفعّلة','On')}</span></span>${icon('chev',16)}</button>`).join('')
        :`<p class="muted">${L('انضم لمجتمع أولًا عشان تضبط إشعاراته.','Join a community first to set its notifications.')}</p>`}`}
    <div class="notif-group" style="margin-top:16px">${L('وش يوصلك بالضبط؟','Exactly what reaches you?')}</div>
    <div id="notifExact">${notifExactHtml()}</div>`,null,true);
  loadPushDevice();
}
async function toggleCommunityNotify(cid,key,on){
  try{
    const d=await post(`/api/communities/${cid}/notify-prefs`,{prefs:{[key]:!!on}});
    [(boot.communities||[]),(boot.myCommunities||[])].forEach(list=>list.forEach(c=>{
      if(c.id===cid){c.notifyPrefs=d.notifyPrefs;c.notifyMuted=d.notifyMuted;}}));
    toast(L('انحفظت اختياراتك','Your choices are saved'));
    openNotifSettings(cid);
  }catch(e){toast(e.message);}
}
async function enablePush(){
  try{
    if(window.__RUCKUS_NATIVE__&&window.__RUCKUS_REGISTER_PUSH__){
      const ok=await window.__RUCKUS_REGISTER_PUSH__();
      if(!ok)throw new Error(L('ما انسمح بالإشعارات','Notification permission was not granted'));
      setPushState('on');
      toast(L('تفعّلت إشعارات Push ✓','Push notifications enabled ✓'));
      loadPushDevice();return;
    }
    const perm=await Notification.requestPermission();
    if(perm!=='granted'){toast(L('ما انسمح بالإشعارات','Notification permission was not granted','No se concedió el permiso de notificaciones'));loadPushDevice();return;}
    const reg=await navigator.serviceWorker.ready;
    pushCfg=await api('/api/push/config',{fresh:true});
    let sub=await ensurePushSubscription();
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlB64ToBytes(pushCfg.publicKey)});
    await post('/api/push/subscribe',{subscription:sub.toJSON()});
    setPushState('on');
    toast(L('تفعّلت إشعارات Push ✓','Push notifications enabled ✓','Notificaciones push activadas ✓'));
  }catch(e){toast(e.message||L('تعذر تفعيل الإشعارات','Could not enable notifications','No se pudieron activar las notificaciones'));}
  loadPushDevice();
}
async function sendTestPush(btn){
  if(btn)btn.disabled=true;
  try{
    const d=await post('/api/push/test',{});
    if(d.accepted>0)toast(L('انرسل الإشعار التجريبي — شيك إشعارات جوالك','Test notification sent — check your phone notifications'));
    else if(d.skipped==='no-subscription')toast(L('ما فيه جهاز مسجل للإشعارات بعد — فعّلها أولًا','No device is registered for notifications yet — enable them first'));
    else toast(L('ما وصل الإشعار التجريبي — جرّب تفعيل الإشعارات من جديد','The test notification did not arrive — try enabling notifications again'));
  }catch(e){toast(e.message);}
  if(btn)btn.disabled=false;
}
async function disablePush(){
  try{
    if(window.__RUCKUS_NATIVE__){
      const token=localStorage.getItem('ruckus_fcm_token')||'';
      if(token)await api('/api/push/fcm-token',{method:'DELETE',body:JSON.stringify({token})}).catch(()=>{});
    }
    const sub=await currentPushSub();
    if(sub){await post('/api/push/unsubscribe',{endpoint:sub.endpoint});await sub.unsubscribe();}
    setPushState('off');
    pushPromptSnooze(30);
    toast(L('أوقفت إشعارات Push على هذا الجهاز','Push notifications turned off on this device'));
  }catch(e){toast(e.message);}
  loadPushDevice();
}
async function togglePushPref(k,on){
  try{const d=await post('/api/push/prefs',{prefs:{[k]:!!on}});if(pushCfg)pushCfg.prefs=d.prefs;
    const exact=document.getElementById('notifExact');if(exact)exact.innerHTML=notifExactHtml();
    toast(L('انحفظت اختياراتك','Your choices are saved'));}
  catch(e){toast(e.message);loadPushDevice();}
}

window.__notifChunk={switchNotifScope,openNotifications,openNotificationsScope,reopenNotifications,openNotifSettings,enablePush,renderNotifSheet,renderNotifList};
