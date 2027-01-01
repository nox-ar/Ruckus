let devData=null,devCid=null,devSection=null,devGroupPage=null,devSectionReturn=null,devAcctQuery='',devAcctFilter='all',devStoreTab='frames',devModTab='all';
async function openDeveloperSettings(cid){
  if(!me||!(me.isDeveloper||me.appBadge||me.appBadgePink)){toast(L('هذه الأداة غير متاحة لحسابك','This tool is not available for your account','Esta herramienta no está disponible para tu cuenta'));return;}
  clearTimers();closeDrawer();closeSheet();closeChatProfile();
  devCid=cid||lockedCommunityId||null;devSection=null;devGroupPage=null;devSectionReturn=null;
  try{devData=(await api('/api/developer')).developer;}
  catch(e){toast(e.message);return;}
  renderDeveloperSettings();
}
async function devBack(){
  if(devSection){devSection=null;devGroupPage=devSectionReturn;devApplySection();window.scrollTo(0,0);return;}
  if(devGroupPage!=null){devShowGrid();return;}
  return navBackInternal(async()=>{
    if(devCid){await openCommunity(devCid,commTab||'trend',true);openDrawer(devCid);}
    else setTab('discover',true,{reset:true});
  });
}
function devUserOptions(selectedId,excludeMe){
  return (devData.users||[]).filter(u=>!excludeMe||u.id!==me.id)
    .map(u=>`<option value="${u.id}" data-search="${esc((memberDisplayName(u)+' '+(u.username||'')).toLowerCase())}" ${u.id===selectedId?'selected':''}>${esc(memberDisplayName(u))} ${esc(u.username||'')}${u.isMe?' — '+L('حسابي','my account','Mi cuenta'):''}</option>`).join('');
}
function devFilterUsers(inputId,selectId){
  const q=($('#'+inputId).value||'').trim().toLowerCase(),sel=$('#'+selectId);
  let firstVisible=null;
  [...sel.options].forEach(o=>{const show=!q||(o.dataset.search||'').includes(q);o.hidden=!show;if(show&&!firstVisible)firstVisible=o;});
  if(sel.selectedOptions[0]&&sel.selectedOptions[0].hidden&&firstVisible)sel.value=firstVisible.value;
  if(selectId==='devResetUser')devResetCommOptions();
}
function devResetCommOptions(){
  const uid=+($('#devResetUser')||{}).value;
  const u=(devData.users||[]).find(x=>x.id===uid);
  const sel=$('#devResetComm');if(!sel)return;
  sel.innerHTML=(u?u.memberships:[]).map(m=>
    `<option value="${m.communityId}" ${m.communityId===devCid?'selected':''}>${esc(m.communityName)} — ${m.checkedToday?L('مسجل اليوم','checked in today','registrado hoy'):L('مو مسجل اليوم','not checked in today','no registrado hoy')} • ${L('سلسلة','streak','racha')} ${m.streak}</option>`).join('')
    ||`<option value="">${L('لا عضويات','No memberships','Sin membresías')}</option>`;
}
let devDeleteTab='requests';
function devDeleteRequestsHtml(d){
  const list=d.deleteRequests||[];
  const accepted=list.filter(r=>r.status==='accepted');
  const tabs=`<div class="rk-filters">
    <button class="rk-filter ${devDeleteTab==='requests'?'on':''}" onclick="devDeleteTab='requests';renderDeveloperSettings();devOpenSection('deleterequests')">${L('الطلبات','Requests','Solicitudes','Pedidos','Заявки')}</button>
    <button class="rk-filter ${devDeleteTab==='communities'?'on':''}" onclick="devDeleteTab='communities';renderDeveloperSettings();devOpenSection('deleterequests')">${L('المجتمعات','Communities','Comunidades')}${accepted.length?' ('+accepted.length+')':''}</button>
  </div>`;
  if(devDeleteTab==='communities'){
    if(!accepted.length)return tabs+`<p>${L('ما فيه مجتمعات مقبول حذفها بعد. اللي ينقبل طلبه ينتقل هنا.','No approved deletions yet. Approved communities move here.','Aún no hay eliminaciones aprobadas. Las aceptadas pasan aquí.','Ainda não há exclusões aprovadas. As aceitas vêm para cá.','Одобренных удалений пока нет. Принятые появятся здесь.')}</p>`;
    return tabs+accepted.map(r=>`<div class="dev-acct">
      <div class="dev-acct-name" data-no-i18n>${esc(r.communityName)}</div>
      <div class="dev-acct-sub"><a href="https://ruckusar.site/c/${esc(r.slug||r.communityId)}" target="_blank" rel="noopener" dir="ltr" data-no-i18n style="color:#dc2626;font-weight:800;text-decoration:underline">https://ruckusar.site/c/${esc(r.slug||r.communityId)}</a></div>
      <div class="dev-acct-sub">${r.members} ${L('عضو','members','miembros')}</div>
      <div class="dev-acct-sub">${L('الوكيل: ','Agent: ','Agente: ')}<span data-no-i18n>${esc(r.agentName)} @${esc(r.agentUsername)}</span></div>
      <div class="dev-row" style="margin-top:9px">
        <button class="dev-btn red" onclick="devDeleteRequestDecide(${r.id},'delete')">${L('حذف المجتمع','Delete community','Eliminar comunidad','Excluir comunidade','Удалить сообщество')}</button>
      </div>
    </div>`).join('');
  }
  return tabs+devDeleteRequestsListHtml(d);
}
function devDeleteRequestsListHtml(d){
  const reqs=d.deleteRequests||[];
  if(!reqs.length)return `<p style="text-align:center;padding:14px">${L('لا طلبات حذف حاليًا','No deletion requests right now','Sin solicitudes de eliminación ahora','Sem pedidos de exclusão agora','Заявок на удаление сейчас нет')}</p>`;
  return reqs.map(r=>`<div class="dev-acct" style="align-items:flex-start"><div class="dev-acct-main">
    <div class="dev-acct-name"><span data-no-i18n>${esc(r.communityName)}</span>
      <span class="dev-acct-method ${r.status==='pending'?'linked':''}">${r.status==='pending'?L('بانتظار الرد','Awaiting reply','Esperando respuesta','Aguardando resposta','Ожидает ответа'):r.status==='replied'?L('بانتظار القرار','Pending decision','Esperando decisión','Aguardando decisão','Ожидает решения'):r.status==='deleted'?L('انحذف','Deleted','Eliminado'):L('انرفض','Rejected','Rechazado')}</span></div>
    <div class="dev-acct-sub"><a href="https://ruckusar.site/c/${esc(r.slug||r.communityId)}" target="_blank" rel="noopener" dir="ltr" data-no-i18n style="color:#dc2626;font-weight:800;text-decoration:underline">https://ruckusar.site/c/${esc(r.slug||r.communityId)}</a></div>
    <div class="dev-acct-sub">${r.members} ${L('عضو','members','miembros')}</div>
    <div class="dev-acct-sub">${L('الوكيل: ','Agent: ','Agente: ')}<span data-no-i18n>${esc(r.agentName)} @${esc(r.agentUsername)}</span></div>
    <div class="dev-acct-sub" data-no-i18n>${esc(r.agentEmail)}</div>
    <div class="dev-acct-sub">${L('أُرسل: ','Submitted: ','Enviado: ')}${devAccountDate(r.createdAt)}</div>
    ${r.reply?`<div class="dev-acct-sub" style="white-space:pre-wrap">${L('ردنا: ','Our reply: ','Nuestra respuesta: ','Nossa resposta: ','Наш ответ: ')}${esc(r.reply)}</div>`:''}
    ${r.status==='pending'?`<div class="dev-row" style="margin-top:9px;gap:8px">
      <button class="dev-btn red" onclick="devDeleteTemplate(${r.id},'accept')">${L('قالب قبول الطلب','Accept template','Plantilla de aceptación','Modelo de aceitação','Шаблон принятия')}</button>
      <button class="dev-btn green" onclick="devDeleteTemplate(${r.id},'reject')">${L('قالب رفض الطلب','Reject template','Plantilla de rechazo','Modelo de recusa','Шаблон отказа')}</button>
    </div><textarea id="devDelReply${r.id}" rows="3" placeholder="${L('اكتب الرد على الوكيل… يوصل إشعار وإيميل','Write the reply to the agent… sent as notification and email','Escribe la respuesta al agente… llega como notificación y correo','Escreva a resposta ao agente… chega como notificação e e-mail','Напишите ответ агенту… придёт уведомлением и письмом')}" style="width:100%;margin-top:9px"></textarea>
    <div class="dev-row" style="margin-top:9px">
      <button class="dev-btn blue" onclick="devDeleteRequestReply(${r.id})">${L('إرسال الرد','Send reply','Enviar respuesta')}</button>
    </div>`:''}
    ${r.status==='replied'?`<div class="dev-row" style="margin-top:9px">
      <button class="dev-btn red" onclick="devDeleteRequestDecide(${r.id},'accept')">${L('قبول الطلب','Accept request','Aceptar solicitud','Aceitar pedido','Принять заявку')}</button>
      <button class="dev-btn green" onclick="devDeleteRequestDecide(${r.id},'reject')">${L('إبقاء المجتمع','Keep community','Conservar comunidad','Manter comunidade','Оставить сообщество')}</button>
    </div>`:''}
  </div></div>`).join('');
}
function devTrashHtml(d){
  const list=d.trash||[];
  if(!list.length)return `<p>${L('السلة فارغة.','The trash is empty.','La papelera está vacía.','A lixeira está vazia.','Корзина пуста.')}</p>`;
  const kindLabel=k=>k==='community'?L('مجتمع','Community','Comunidad'):k==='room'?L('غرفة دردشة','Chat room','Sala de chat','Sala de chat','Чат-комната'):L('منشور','Post','Publicación');
  return list.map(r=>{
    const days=Math.max(0,Math.ceil((r.expiresAt-Date.now())/86400000));
    return `<div class="dev-acct">
      <div class="dev-acct-name"><span class="chip" style="background:#fee2e2;color:#991b1b">${kindLabel(r.kind)}</span> <span data-no-i18n>${esc(r.name)}</span></div>
      <div class="dev-acct-sub">${L('انحذف: ','Deleted: ','Eliminado: ','Excluído: ','Удалено: ')}${new Date(r.deletedAt).toLocaleString(locale(),{dateStyle:'medium',timeStyle:'short'})}</div>
      <div class="dev-acct-sub">${L('يبقى في السلة ','Stays in trash ','Queda en la papelera ','Fica na lixeira ','Остаётся в корзине ')}${days} ${L('يوم','days','días')}</div>
      <div class="dev-row" style="margin-top:9px">
        <button class="dev-btn green" onclick="devTrashAct(${r.id},'restore')">${L('استرجاع','Restore','Restaurar','Restaurar','Восстановить')}</button>
        <button class="dev-btn red" onclick="devTrashAct(${r.id},'purge')">${L('حذف نهائي','Delete forever','Eliminar para siempre','Excluir para sempre','Удалить навсегда')}</button>
      </div>
    </div>`;}).join('');
}
async function devTrashAct(id,action){
  if(action==='purge'&&!confirm(L('حذف نهائي من السلة؟ ما فيه استرجاع بعده أبدًا.','Delete forever from trash? No recovery after this.','¿Eliminar para siempre de la papelera? No habrá recuperación.','Excluir para sempre da lixeira? Sem recuperação.','Удалить навсегда из корзины? Восстановления не будет.')))return;
  if(action==='restore'&&!confirm(L('استرجاع العنصر مثل ما كان قبل الحذف؟','Restore it as it was before deletion?','¿Restaurarlo como estaba antes de eliminarlo?','Restaurar como estava antes da exclusão?','Восстановить как было до удаления?')))return;
  try{
    const d=await post('/api/developer/trash',{id,action});
    devData=d.developer;renderDeveloperSettings();devOpenSection('trash');
    toast(action==='restore'?L('استرجع بنجاح','Restored','Restaurado','Restaurado','Восстановлено'):L('انحذف نهائيًا','Deleted forever','Eliminado para siempre','Excluído para sempre','Удалено навсегда'));
  }catch(e){toast(e.message);}
}
async function devBackupRestore(){
  const el=document.getElementById('devBackupCid');
  const cid=el?el.value.trim():'';
  if(!cid){toast(L('اكتب آيدي المجتمع أولًا','Enter the community ID first','Escribe primero el ID de la comunidad','Digite primeiro o ID da comunidade','Сначала введите ID сообщества'));return;}
  if(!confirm(L('استرجاع المجتمع '+cid+' من النسخة الاحتياطية؟ الأعضاء واللفل بيرجعون مثل النسخة.','Restore community '+cid+' from backup? Members and levels return as in the backup.','¿Restaurar la comunidad '+cid+' desde la copia? Los miembros y niveles volverán como en la copia.','Restaurar a comunidade '+cid+' do backup? Membros e níveis voltam como no backup.','Восстановить сообщество '+cid+' из резервной копии? Участники и уровни вернутся как в копии.')))return;
  try{
    const d=await post('/api/developer/backup-restore-community',{communityId:cid});
    devData=d.developer;renderDeveloperSettings();devOpenSection('trash');
    toast(L('استرجع من '+d.file+' — أعضاء: '+d.counts.memberships+'، غرف: '+d.counts.rooms+'، رسائل: '+d.counts.messages,'Restored from '+d.file+' — members: '+d.counts.memberships+', rooms: '+d.counts.rooms+', messages: '+d.counts.messages,'Restaurado desde '+d.file+' — miembros: '+d.counts.memberships+', salas: '+d.counts.rooms+', mensajes: '+d.counts.messages,'Restaurado de '+d.file+' — membros: '+d.counts.memberships+', salas: '+d.counts.rooms+', mensagens: '+d.counts.messages,'Восстановлено из '+d.file+' — участников: '+d.counts.memberships+', комнат: '+d.counts.rooms+', сообщений: '+d.counts.messages));
  }catch(e){toast(e.message);}
}
function devDeleteTemplate(id,kind){
  const r=(devData.deleteRequests||[]).find(x=>x.id===id);if(!r)return;
  const el=document.getElementById('devDelReply'+id);if(!el)return;
  el.value=kind==='accept'
    ?'مرحبًا '+r.agentName+'،\n\nراجعنا طلب حذف مجتمعك «'+r.communityName+'» وقبلناه. بيتم حذف المجتمع نهائيًا بكل منشوراته وغرفه وعضوياته، وما فيه تراجع بعد الحذف.\n\nشكرًا لك على وقتك معنا في Ruckus.'
    :'مرحبًا '+r.agentName+'،\n\nراجعنا طلب حذف مجتمعك «'+r.communityName+'»، وللأسف ما نقدر نوافق عليه حاليًا، والمجتمع بيبقى موجود كما هو.\n\nإذا ودك تنقل الوكالة لعضو ثاني أو عندك سبب ثاني، رد علينا ونراجع طلبك من جديد.';
  el.focus();
}
async function devDeleteRequestReply(id){
  const el=document.getElementById('devDelReply'+id);
  const text=el?el.value.trim():'';
  if(!text){toast(L('اكتب الرد أولًا','Write the reply first','Escribe primero la respuesta'));return;}
  try{
    const d=await post('/api/developer/delete-request',{id,action:'reply',text});
    devData=d.developer;renderDeveloperSettings();devOpenSection('deleterequests');
    toast(L('انرسل الرد للوكيل إشعار وإيميل','Reply sent to the agent as notification and email','Respuesta enviada al agente como notificación y correo','Resposta enviada ao agente como notificação e e-mail','Ответ отправлен агенту уведомлением и письмом'));
  }catch(e){toast(e.message);}
}
async function devDeleteRequestDecide(id,action){
  if(action==='delete'&&!confirm(L('حذف المجتمع نهائيًا بكل منشوراته وغرفه وعضوياته؟ ما فيه تراجع.','Delete the community permanently with all its posts, rooms, and memberships? No undo.','¿Eliminar la comunidad para siempre con publicaciones, salas y membresías? Sin vuelta atrás.','Excluir a comunidade para sempre com publicações, salas e membros? Sem volta.','Удалить сообщество навсегда со всеми постами, комнатами и членствами? Без возврата.')))return;
  if(action==='reject'&&!confirm(L('رفض طلب الحذف؟ يوصل الوكيل إشعار والمجتمع يبقى.','Reject the deletion request? The agent is notified and the community stays.','¿Rechazar la eliminación? El agente recibe aviso y la comunidad queda.','Recusar a exclusão? O agente é avisado e a comunidade fica.','Отклонить удаление? Агент получит уведомление, сообщество останется.')))return;
  if(action==='accept'&&!confirm(L('قبول الطلب؟ بينتقل المجتمع لخانة المجتمعات ومنها تحذفه بزر الحذف.','Accept? The community moves to the Communities tab where you delete it.','¿Aceptar? La comunidad pasa a la pestaña Comunidades, donde la eliminas.','Aceitar? A comunidade vai para a aba Comunidades, onde você a exclui.','Принять? Сообщество перейдёт во вкладку «Сообщества», где его можно удалить.')))return;
  try{
    const d=await post('/api/developer/delete-request',{id,action});
    devData=d.developer;if(action==='accept')devDeleteTab='communities';renderDeveloperSettings();devOpenSection('deleterequests');
    toast(action==='delete'?L('انحذف المجتمع نهائيًا','Community deleted permanently','Comunidad eliminada para siempre','Comunidade excluída para sempre','Сообщество удалено навсегда'):action==='accept'?L('انقبل الطلب وانتقل المجتمع لخانة المجتمعات','Accepted — community moved to Communities tab','Aceptado — la comunidad pasó a la pestaña Comunidades','Aceito — a comunidade foi para a aba Comunidades','Принято — сообщество перемещено во вкладку «Сообщества»'):L('انرفض الطلب ووصل الوكيل إشعار','Request rejected, agent notified','Solicitud rechazada, agente notificado','Pedido recusado, agente notificado','Заявка отклонена, агент уведомлён'));
  }catch(e){toast(e.message);}
}
function devListingHtml(d){
  const reqs=d.listingRequests||[];
  if(!reqs.length)return `<p style="text-align:center;padding:14px">${L('لا طلبات إدراج حاليًا','No listing requests right now','Sin solicitudes de aparición ahora')}</p>`;
  return reqs.map(r=>`<div class="dev-acct" style="align-items:flex-start">
    ${r.logo?`<img decoding="async" src="${esc(r.logo)}" alt="" style="width:52px;height:52px;border-radius:8px;object-fit:cover;flex:none">`
      :`<span style="width:52px;height:52px;border-radius:8px;flex:none;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:calc(20px*var(--fs,1));background:${esc(r.color||'#5b3df0')}">${esc((r.name||'S').trim().charAt(0))}</span>`}
    <div class="dev-acct-main">
      <div class="dev-acct-name"><span data-no-i18n>${esc(r.name)}</span>
        <span class="dev-acct-method ${r.listing==='pending'?'linked':''}">${r.listing==='pending'?L('بانتظار المراجعة','Pending review','Esperando revisión'):L('انرفض','Rejected','Rechazado')}</span></div>
      <div class="dev-acct-sub"><span dir="ltr" data-no-i18n>/c/${esc(r.slug)}</span> • ${r.members} ${L('عضو','members','miembros')} • ${esc(r.language==='English'?'English':r.language==='Spanish'?'Español':r.language==='Portuguese'?'Português':r.language==='Russian'?'Русский':L('العربية','Arabic','Árabe'))}${r.agentName?' • '+L('الوكيل: ','Agent: ','Agente: ')+esc(r.agentName):''}</div>
      ${r.tagline?`<div class="dev-acct-sub" data-no-i18n>${esc(r.tagline)}</div>`:''}
      ${(r.topics||[]).length?`<div class="dev-acct-sub">${L('المواضيع: ','Topics: ','Temas: ')}${esc(r.topics.join(L('، ',', ',', ',', ',', ')))}</div>`:''}
      ${r.description?`<div class="dev-acct-sub" data-no-i18n style="white-space:pre-wrap">${esc(r.description.slice(0,300))}</div>`:''}
      <div class="dev-acct-sub">${L('أُرسل: ','Submitted: ','Enviado: ')}${devAccountDate(r.listingSubmittedAt)}</div>
      ${r.listing==='rejected'&&r.listingRejectReason?`<div class="dev-acct-sub" style="color:#e5484d">${L('سبب الرفض: ','Rejection reason: ','Motivo del rechazo: ')}${esc(r.listingRejectReason)}</div>`:''}
      ${r.listing==='pending'?`<div class="dev-row" style="margin-top:9px">
        <button class="dev-btn green" onclick="devListingReview(${r.id},'accept')">${L('قبول الإدراج','Accept listing','Aceptar aparición')}</button>
        <button class="dev-btn red" onclick="devListingReview(${r.id},'reject')">${L('رفض مع سبب','Reject with reason','Rechazar con motivo')}</button>
      </div>`:''}
    </div></div>`).join('');
}
async function devListingReview(cid,action){
  let reason='';
  if(action==='reject'){
    reason=prompt(L('سبب رفض الإدراج (يوصل وكيل المجتمع وقادته):','Reason for rejecting the listing (sent to the Agent and Leaders):','Motivo para rechazar la aparición (llega al Agente y líderes):'),'');
    if(reason===null)return;
    reason=reason.trim();
    if(!reason){toast(L('اكتب سبب الرفض أولًا','Write the rejection reason first','Escribe primero el motivo del rechazo'));return;}
  }else if(!confirm(L('قبول إدراج المجتمع في استكشف؟ بيظهر في صفحة استكشف فورًا ويوصل قادته إشعار.','Accept listing this community on Explore? It appears on Explore instantly and its leaders get a notification.','¿Aceptar que la comunidad aparezca en Explorar? Aparece al instante y sus líderes reciben aviso.')))return;
  try{
    const d=await post('/api/developer/listing-review',{communityId:cid,action,reason});
    devData=d.developer;renderDeveloperSettings();devOpenSection('listing');
    toast(action==='accept'?L('انقبل الإدراج وصار المجتمع في استكشف ✓','Listing accepted — community is on Explore ✓','Aparición aceptada; la comunidad está en Explorar ✓')
      :L('انرفض الإدراج ووصل السبب لقادة المجتمع','Listing rejected and the reason reached the leaders','Aparición rechazada y el motivo llegó a los líderes'));
  }catch(e){toast(e.message);}
}
let devSupportFilter='report';let devBoostFilter='sent';let devSupportOpenId=null;let devSupportMode='support';const devSupportDrafts={};
function devSupportSyncDrafts(){
  document.querySelectorAll('[data-dev-sup-name]').forEach(el=>{devSupportDrafts[el.dataset.devSupName]={...(devSupportDrafts[el.dataset.devSupName]||{}),staffName:el.value};});
  document.querySelectorAll('[data-dev-sup-reply]').forEach(el=>{devSupportDrafts[el.dataset.devSupReply]={...(devSupportDrafts[el.dataset.devSupReply]||{}),reply:el.value};});
}
function devSupportSetFilter(f,mode){devSupportSyncDrafts();devSupportMode=mode||'support';if(devSupportMode==='boostcomm')devBoostFilter=f;else devSupportFilter=f;devSupportOpenId=null;renderDeveloperSettings();devOpenSection(devSupportMode);}
function devSupportOpen(id,mode){devSupportSyncDrafts();devSupportMode=mode||'support';devSupportOpenId=id;renderDeveloperSettings();devOpenSection(devSupportMode);window.scrollTo(0,0);}
function devSupportBack(){devSupportSyncDrafts();devSupportOpenId=null;renderDeveloperSettings();devOpenSection(devSupportMode);}
const DEV_SUPPORT_TEMPLATES={
  report:{title:['تم اتخاذ الإجراء','Action taken','Acción tomada'],text:'شكرًا لبلاغك وحرصك على سلامة المجتمع. راجعنا الموضوع بدقة واتخذنا الإجراء المناسب، ونقدّر مساعدتك لنا في الحفاظ على بيئة آمنة للجميع.\nفريق Ruckus AR'},
  technical:{title:['تم الإصلاح','Fixed','Solucionado'],text:'شكرًا لتنبيهك عن المشكلة. فحصناها وأصلحناها، جرّب الآن وإذا استمرت معك أرسل لنا التفاصيل مرة ثانية.\nفريق Ruckus AR'},
  suggestion:{title:['شكرًا لاقتراحك','Thanks for your suggestion','Gracias por tu sugerencia'],text:'شكرًا لاقتراحك الجميل. وصلنا وندرسه بعناية، وإذا ناسب خططنا بنضيفه في تحديث قادم.\nفريق Ruckus AR'},
  question:{title:['تم الرد على استفسارك','Your question answered','Tu consulta respondida'],text:'شكرًا لتواصلك معنا. تمت مراجعة استفسارك والرد عليه، وإذا احتجت شي ثاني لا تتردد تكلمنا.\nفريق Ruckus AR'},
  banner:{title:['تم استلام طلب البانر','Banner request received','Solicitud de banner recibida'],text:'شكرًا لطلبك تعزيز مجتمعك. استلمنا ملف البانر وطلبك، وبنراجعه ونرد عليك بموعد العرض في استكشف إذا انقبل.\nفريق Ruckus AR'}
};
function devSupportTplHtml(t,draft){
  const type=DEV_SUPPORT_TEMPLATES[draft.tplType]?draft.tplType:(DEV_SUPPORT_TEMPLATES[t.type]?t.type:'report');
  const sel=draft.tplSel||'';
  const typeLabel=supportTypeLabel(type);
  return `<div class="rk-tpl" id="devSupTpl${t.id}">
    <h3>${L('قوالب الرد الجاهزة','Ready reply templates','Plantillas de respuesta')}</h3>
    <div class="rk-tpl-pills">
      <button type="button" class="rk-tpl-pill ${sel===type?'on':''}" data-tpl-card onclick="devSupportPickTemplate(${t.id},'${type}')">${L('قالب','Template','Plantilla')} ${typeLabel}</button>
      <button type="button" class="rk-tpl-pill dashed ${sel==='empty'?'on':''}" data-tpl-empty onclick="devSupportEmptyReply(${t.id})">${L('رد فاضي','Blank reply','Respuesta en blanco')}</button>
    </div>
  </div>`;
}
function devSupportPickTemplate(id,type){
  devSupportSyncDrafts();
  const tpl=DEV_SUPPORT_TEMPLATES[type];if(!tpl)return;
  devSupportDrafts[id]={...(devSupportDrafts[id]||{}),tplType:type,tplSel:type,reply:tpl.text};
  const el=document.getElementById('devSupReply'+id);if(el){el.value=tpl.text;el.focus();}
  const box=document.getElementById('devSupTpl'+id);
  if(box){const card=box.querySelector('[data-tpl-card]');if(card)card.classList.add('on');
    const empty=box.querySelector('[data-tpl-empty]');if(empty)empty.classList.remove('on');}
}
function devSupportEmptyReply(id){
  devSupportSyncDrafts();
  devSupportDrafts[id]={...(devSupportDrafts[id]||{}),tplSel:'empty',reply:''};
  const el=document.getElementById('devSupReply'+id);if(el){el.value='';el.focus();}
  const box=document.getElementById('devSupTpl'+id);
  if(box){const card=box.querySelector('[data-tpl-card]');if(card)card.classList.remove('on');
    const empty=box.querySelector('[data-tpl-empty]');if(empty)empty.classList.add('on');}
}
/* Banner requests arrive as a real file: download the original bytes
   (not the preview) under the uploader's file name. */
async function devSupportDownloadBanner(id){
  const t=((devData&&devData.supportTickets)||[]).find(x=>x.id===id);
  if(!t||!t.image)return;
  const ext=(String(t.image).match(/^data:image\/(png|jpeg|webp|gif)/)||[])[1];
  const name=t.imageName||(t.code+'-banner.'+(ext==='jpeg'?'jpg':ext||'png'));
  try{
    const r=await fetch(t.image);if(!r.ok)throw new Error(r.status);
    const blob=await r.blob();
    await downloadViaBridge({blob,filename:name,title:name});
  }catch(e){
    await downloadViaBridge({url:t.image,filename:name,title:name});
  }
}
function devBannerCommLookup(id){
  const el=document.getElementById('devBannerComm'+id);
  const out=document.getElementById('devBannerCommName'+id);
  if(!el||!out)return null;
  const raw=el.value.trim();
  const slug=(raw.match(/\/c\/([^/?#\s]+)/)||[])[1]||raw;
  const c=raw?((devData&&devData.allCommunities)||[]).find(x=>(x.slug||('community-'+x.id))===slug||x.id===+raw):null;
  out.textContent=!el.value.trim()?'':c?c.name:L('ID المجتمع غير موجود','Community ID not found','ID de comunidad no encontrado','ID da comunidade não encontrado','ID сообщества не найден');
  out.style.color=c?'#15803d':'#dc2626';
  return c;
}
async function devSupportBanner(id,action,btn){
  const commEl=document.getElementById('devBannerComm'+id);
  const daysEl=document.getElementById('devBannerDays'+id);
  const communityId=commEl?commEl.value.trim():'';
  const days=daysEl?Math.trunc(+daysEl.value)||0:0;
  if(action==='install'&&!communityId){toast(L('اكتب ID المجتمع أولًا','Enter the community ID first','Escribe el ID de la comunidad','Digite o ID da comunidade','Введите ID сообщества'));return;}
  if(action==='install'&&!devBannerCommLookup(id)){toast(L('ID المجتمع غير موجود','Community ID not found','ID de comunidad no encontrado','ID da comunidade não encontrado','ID сообщества не найден'));return;}
  if(action==='install'&&(!days||days<1)){toast(L('حدد مدة العرض بالأيام','Set the display days','Define los días de exhibición','Defina os dias de exibição','Укажите дни показа'));return;}
  if(btn)btn.disabled=true;
  try{
    const d=await post('/api/developer/support-banner',{id,action,communityId,days});
    devData=d.developer;
    devSupportMode='boostcomm';devBoostFilter=action==='reject'?'rejected':'accepted';
    renderDeveloperSettings();devOpenSection('boostcomm');
    toast(action==='install'?L('تركّب البانر وصار يعرض في استكشف ✓','Banner installed and showing on Explore ✓','Banner instalado y visible en Explorar ✓','Banner instalado e exibido no Explorar ✓','Баннер установлен и показывается в обзоре ✓')
      :action==='accept'?L('انقبل الطلب وانتقل للمقبولة ✓','Request accepted ✓','Solicitud aceptada ✓','Solicitação aceita ✓','Заявка принята ✓')
      :action==='stop'?L('توقف البانر فورًا ✓','Banner stopped immediately ✓','Banner detenido al instante ✓','Banner parado imediatamente ✓','Баннер остановлен сразу ✓')
      :L('انرفض الطلب وانتقل للمرفوضة ✓','Request rejected ✓','Solicitud rechazada ✓','Solicitação recusada ✓','Заявка отклонена ✓'));
  }catch(e){toast(e.message||e);if(btn)btn.disabled=false;}
}
async function devDisplayedBannerDelete(ticketId,communityId,btn){
  if(!confirm(L('حذف هذا البانر من استكشف فورًا؟ بيرجع البانر السابق إن وجد.','Delete this banner from Explore now? The previous banner will be restored if any.','¿Eliminar este banner de Explorar ahora? Se restaurará el banner anterior si existe.','Excluir este banner do Explorar agora? O banner anterior será restaurado, se houver.','Удалить этот баннер из обзора сейчас? Предыдущий баннер будет восстановлен, если он был.')))return;
  if(btn)btn.disabled=true;
  try{
    const d=await post('/api/developer/support-banner',{id:ticketId,action:'delete-displayed',communityId});
    devData=d.developer;
    devSupportMode='boostcomm';devBoostFilter='displayed';devSupportOpenId=null;
    renderDeveloperSettings();devOpenSection('boostcomm');
    toast(L('انحذف البانر من استكشف ✓','Banner deleted from Explore ✓','Banner eliminado de Explorar ✓','Banner excluído do Explorar ✓','Баннер удалён из обзора ✓'));
  }catch(e){toast(e.message||e);if(btn)btn.disabled=false;}
}
function devSupportHtml(d,mode){
  mode=mode||'support';
  const all=d.supportTickets||[];
  const list=mode==='boostcomm'?all.filter(t=>t.type==='banner'):all.filter(t=>t.type!=='banner');
  const cats=mode==='boostcomm'
    ?[['sent',L('الطلبات المرسلة','Sent requests','Solicitudes enviadas','Solicitações enviadas','Отправленные заявки')],['accepted',L('الطلبات المقبولة','Accepted requests','Solicitudes aceptadas','Solicitações aceitas','Принятые заявки')],['rejected',L('الطلبات المرفوضة','Rejected requests','Solicitudes rechazadas','Solicitações recusadas','Отклонённые заявки')],['displayed',L('البانرات المعروضة','Displayed banners','Banners en exhibición','Banners exibidos','Показываемые баннеры')]]
    :[['report',L('بلاغات','Reports','Reportes')],['technical',L('مشاكل تقنية','Technical problems','Problemas técnicos')],['suggestion',L('اقتراحات','Suggestions','Sugerencias')],['question',L('استفسارات','Questions','Consultas')],['resolved',L('تم حلها','Resolved','Resueltos')]];
  const open=devSupportOpenId!=null?list.find(t=>t.id===devSupportOpenId):null;
  if(open){
    const t=open;const draft=devSupportDrafts[t.id]||{};
    const staffName=draft.staffName!==undefined?draft.staffName:(t.repliedByName||(me&&me.name)||'');
    return `<button type="button" class="rk-dev-back" onclick="devSupportBack()">‹ ${mode==='boostcomm'?L('رجوع للطلبات','Back to requests','Volver a solicitudes','Voltar às solicitações','Назад к заявкам'):L('رجوع للبلاغات','Back to reports','Volver')}</button>
    <div class="rk-dev-ticket">
      <div class="rk-ticket-top"><span class="support-status ${esc(t.status)}"><i></i>${supportStatusLabel(t.status)}</span>
        <span class="rk-ticket-title" style="margin:0" data-no-i18n>${esc(t.title)}</span></div>
      <div class="rk-dev-meta-rows">
        <div><span>${L('رقم البلاغ','Report no.','N.º de reporte')}</span><b dir="ltr">${esc(t.code)}</b></div>
        <div><span>${L('العضو','Member','Miembro')}</span><b data-no-i18n>${t.user?esc(t.user.name)+' '+esc(t.user.username||''):L('زائر','Guest','Invitado')}</b></div>
        <div><span>${L('إيميل الرد','Reply email','Correo de respuesta')}</span><b dir="ltr" data-no-i18n>${esc(t.replyEmail||'')}</b></div>
        <div><span>${L('الوقت','Time','Hora')}</span><b>${notifRelTime(t.createdAt)} • ${devAccountDate(t.createdAt)}</b></div>
        ${t.type==='banner'&&t.communityUrl?`<div><span>${L('رابط المجتمع','Community link','Enlace de la comunidad','Link da comunidade','Ссылка на сообщество')}</span><b dir="ltr" data-no-i18n style="word-break:break-all"><a href="${esc(t.communityUrl)}" target="_blank" rel="noopener" style="color:#2563eb;text-decoration:underline">${esc(t.communityUrl)}</a></b></div>`:''}
        ${t.type==='banner'&&t.communityLang?`<div><span>${L('لغة المجتمع','Community language','Idioma de la comunidad','Idioma da comunidade','Язык сообщества')}</span><b data-no-i18n>${esc({ar:'العربية',en:'English',es:'Español',pt:'Português',ru:'Русский'}[t.communityLang]||t.communityLang)}</b></div>`:''}
      </div>
    </div>
    <div class="rk-dev-sec"><h3>${L('تفاصيل البلاغ','Report details','Detalles')}</h3>
      <div class="rk-dev-details" data-no-i18n>${esc(t.details)}</div>
      ${t.image&&t.type==='banner'?`<div style="display:flex;align-items:center;gap:10px;margin-top:12px;padding:12px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc">
        <span style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" data-no-i18n>${esc(t.imageName||(t.code+'-banner'))}</b>
        <span class="muted">${L('ملف البانر الأصلي 1600×900','Original banner file 1600×900','Archivo original del banner 1600×900','Arquivo original do banner 1600×900','Оригинальный файл баннера 1600×900')}</span></span>
        <button type="button" class="btn" style="flex:none" onclick="devSupportDownloadBanner(${t.id})">${L('تنزيل الملف','Download file','Descargar archivo','Baixar arquivo','Скачать файл')}</button></div>`
      :t.image?`<img decoding="async" src="${esc(t.image)}" alt="" style="max-width:100%;border-radius:8px;margin-top:10px;display:block">`:''}
    </div>
    ${t.type==='banner'?`<div class="rk-dev-ticket">
      ${!['accepted','approved','stopped','expired','rejected'].includes(t.bannerDecision)?`
      <h3 style="margin:0 0 10px">${L('قرار الطلب','Request decision','Decisión de la solicitud','Decisão da solicitação','Решение по заявке')}</h3>
      <p class="muted" style="margin:0 0 10px">${L('الرد وحده ما يغيّر شي ولا ينهي الطلب — بعد الرد حدد قبول أو رفض','Replying alone changes nothing and does not end the request — after replying, choose accept or reject','Responder no cambia nada ni cierra la solicitud: después elige aceptar o rechazar','Responder não muda nada nem encerra a solicitação: depois escolha aceitar ou recusar','Ответ сам по себе ничего не меняет и не завершает заявку — после ответа выберите принять или отклонить')}</p>
      <div class="rk-dev-actions">
        <button type="button" class="go" onclick="devSupportBanner(${t.id},'accept',this)">${L('قبول','Accept','Aceptar','Aceitar','Принять')}</button>
        <button type="button" class="end" onclick="devSupportBanner(${t.id},'reject',this)">${L('رفض','Reject','Rechazar','Recusar','Отклонить')}</button>
      </div>`
      :t.bannerDecision==='rejected'?`
      <h3 style="margin:0 0 10px">${L('الطلبات المرفوضة','Rejected requests','Solicitudes rechazadas','Solicitações recusadas','Отклонённые заявки')}</h3>
      <p class="muted" style="margin:0">${L('هذا الطلب مرفوض','This request is rejected','Esta solicitud está rechazada','Esta solicitação foi recusada','Эта заявка отклонена')}</p>`
      :`
      <h3 style="margin:0 0 10px">${L('تركيب البانر في استكشف','Install banner on Explore','Instalar banner en Explorar','Instalar banner no Explorar','Установка баннера в обзоре')}</h3>
      ${t.bannerDecision==='approved'&&t.bannerUntil>Date.now()?`<p class="muted" style="margin:0 0 10px">${L('مركّب ومعروض حتى','Installed and showing until','Instalado y visible hasta','Instalado e exibido até','Установлен и показывается до')} ${devAccountDate(t.bannerUntil)}</p>
      <div class="rk-dev-actions"><button type="button" class="end" onclick="devSupportBanner(${t.id},'stop',this)">${L('إيقاف فوري','Stop now','Detener ahora','Parar agora','Остановить сейчас')}</button></div>`
      :`${t.bannerDecision==='stopped'||t.bannerDecision==='expired'?`<p class="muted" style="margin:0 0 10px">${t.bannerDecision==='stopped'?L('موقوف','Stopped','Detenido','Parado','Остановлен'):L('انتهت مدة العرض','Display period ended','Periodo terminado','Período encerrado','Период показа завершён')}</p>`:''}
      <label>${L('ID المجتمع صاحب البانر','Banner community ID','ID de la comunidad del banner','ID da comunidade do banner','ID сообщества баннера')}</label>
      <input id="devBannerComm${t.id}" type="text" dir="ltr" value="${esc(t.bannerCommunityId?(((d.allCommunities||[]).find(c=>c.id===t.bannerCommunityId)||{}).slug||''):'' )}" placeholder="community-…" oninput="devBannerCommLookup(${t.id})" style="width:100%;margin:6px 0 4px;padding:11px;border-radius:8px">
      <div id="devBannerCommName${t.id}" style="min-height:20px;margin:0 0 8px;font-weight:800" data-no-i18n>${t.bannerCommunityId?esc(((d.allCommunities||[]).find(c=>c.id===t.bannerCommunityId)||{}).name||''):''}</div>
      <label>${L('مدة العرض (أيام)','Display days','Días de exhibición','Dias de exibição','Дней показа')}</label>
      <input id="devBannerDays${t.id}" type="number" min="1" max="365" value="${t.bannerDays||7}" style="width:100%;margin:6px 0 12px;padding:11px;border-radius:8px">
      <div class="rk-dev-actions">
        <button type="button" class="go" onclick="devSupportBanner(${t.id},'install',this)">${L('تركيب البانر','Install banner','Instalar banner','Instalar banner','Установить баннер')}</button>
        <button type="button" class="end" onclick="devSupportBanner(${t.id},'reject',this)">${L('رفض','Reject','Rechazar','Recusar','Отклонить')}</button>
      </div>`}`}
    </div>`:''}
    ${t.reply?`<div class="rk-reply" style="margin:0 0 12px"><b>${L('ردّك السابق','Your previous reply','Tu respuesta anterior')}${t.repliedByName?' — <span data-no-i18n>'+esc(t.repliedByName)+'</span>':''}</b><div class="rk-reply-text" data-no-i18n>${esc(t.reply)}</div></div>`:''}
    ${t.status==='closed'?'':`<div class="rk-dev-ticket">
      ${devSupportTplHtml(t,draft)}
      <input id="devSupName${t.id}" data-dev-sup-name="${t.id}" maxlength="60" data-no-i18n placeholder="${L('اسم الموظف','Staff name','Nombre del empleado')}" value="${esc(staffName)}">
      <textarea id="devSupReply${t.id}" data-dev-sup-reply="${t.id}" rows="5" maxlength="4000" data-no-i18n placeholder="${L('اكتب الرد لصاحب البلاغ…','Write the reply to the sender…','Escribe la respuesta…')}">${esc(draft.reply||'')}</textarea>
      <div class="rk-dev-actions">
        <button type="button" class="go" onclick="devSupportAction(${t.id},'replied',this)">${t.type==='banner'?L('رد','Reply','Responder','Responder','Ответить'):L('رد وإرسال','Reply & send','Responder y enviar')}</button>
        ${t.type==='banner'?'':`<button type="button" class="wait" onclick="devSupportAction(${t.id},'reviewing',this)">${L('قيد المراجعة','Under review','En revisión')}</button>
        <button type="button" class="end" onclick="devSupportAction(${t.id},'closed',this)">${L('إنهاء','Close','Cerrar')}</button>`}
      </div>
    </div>`}`;
  }
  const isAccepted=t=>t.type==='banner'&&['accepted','approved','stopped','expired'].includes(t.bannerDecision);
  const isRejected=t=>t.type==='banner'&&t.bannerDecision==='rejected';
  const f=mode==='boostcomm'?(cats.some(c=>c[0]===devBoostFilter)?devBoostFilter:'sent'):(cats.some(c=>c[0]===devSupportFilter)?devSupportFilter:'report');
  const shown=mode==='boostcomm'?(f==='accepted'?list.filter(isAccepted):f==='rejected'?list.filter(isRejected):list.filter(t=>!isAccepted(t)&&!isRejected(t)))
    :f==='resolved'?list.filter(t=>t.status==='closed'):list.filter(t=>t.type===f&&t.status!=='closed');
  const displayedBanners=mode==='boostcomm'?(Array.isArray(d.displayedBanners)?d.displayedBanners:list.filter(t=>t.bannerDecision==='approved'&&t.bannerUntil>Date.now()).map(t=>{const cc=(d.allCommunities||[]).find(c=>c.id===t.bannerCommunityId)||{};return {communityId:t.bannerCommunityId,communitySlug:cc.slug||'',communityName:cc.name||'',ticketId:t.id,until:t.bannerUntil,banner:''};})):[];
  const countFor=id=>mode==='boostcomm'?(id==='displayed'?displayedBanners.length:id==='accepted'?list.filter(isAccepted).length:id==='rejected'?list.filter(isRejected).length:list.filter(t=>!isAccepted(t)&&!isRejected(t)).length)
    :id==='resolved'?list.filter(t=>t.status==='closed').length:list.filter(t=>t.type===id&&t.status!=='closed').length;
  const grid=(mode==='boostcomm'?`<h3 style="margin:0 0 10px">${L('البانر','Banner','Banner','Banner','Баннер')}</h3>`:'')
    +`<div class="rk-dev-cats">${cats.map(([id,label])=>`<button type="button" class="rk-dev-cat ${id==='resolved'?'resolved':''} ${f===id?'on':''}" onclick="devSupportSetFilter('${id}','${mode}')"><span>${label}</span><span class="n">${countFor(id)}</span></button>`).join('')}</div>`;
  const head=`<div class="rk-dev-list-h">${cats.find(c=>c[0]===f)[1]}</div>`;
  if(mode==='boostcomm'&&f==='displayed'){
    if(!displayedBanners.length)return grid+head+`<div class="rk-reports-empty">${L('ما فيه بانرات معروضة الحين','No banners displayed right now','No hay banners en exhibición ahora','Nenhum banner exibido agora','Сейчас баннеры не показываются')}</div>`;
    return grid+head+displayedBanners.map(b=>{const tk=list.find(t=>t.id===b.ticketId);const src=(tk&&tk.image)||b.banner||'';
      return `<div class="rk-dev-ticket" style="margin:0 0 12px">
      ${src?`<img decoding="async" src="${esc(src)}" alt="" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px;display:block;margin:0 0 10px">`:''}
      <div class="rk-dev-meta-rows">
        <div><span>${L('المجتمع','Community','Comunidad','Comunidade','Сообщество')}</span><b data-no-i18n>${esc(b.communityName||'')} <span dir="ltr">${esc(b.communitySlug||('#'+(+b.communityId||0)))}</span></b></div>
        <div><span>${L('ينتهي العرض','Display ends','Termina la exhibición','Exibição termina','Показ заканчивается')}</span><b>${devAccountDate(b.until)}</b></div>
      </div>
      <div class="rk-dev-actions"><button type="button" class="end" onclick="devDisplayedBannerDelete(${+b.ticketId||0},${+b.communityId||0},this)">${L('حذف','Delete','Eliminar','Excluir','Удалить')}</button></div>
    </div>`;}).join('');
  }
  if(!shown.length)return grid+head+`<div class="rk-reports-empty">${mode==='boostcomm'?L('ما فيه طلبات هنا','No requests here','No hay solicitudes aquí','Nenhuma solicitação aqui','Заявок здесь нет'):L('ما فيه بلاغات هنا','No reports here','No hay reportes aquí')}</div>`;
  return grid+head+shown.map(t=>`<button type="button" class="rk-dev-row" onclick="devSupportOpen(${t.id},'${mode}')"><span class="t" data-no-i18n>${esc(t.title)}</span><span class="c">${esc(t.code)}${f==='accepted'?(t.bannerDecision==='approved'&&t.bannerUntil>Date.now()?' • '+L('حتى','until','hasta','até','до')+' '+devAccountDate(t.bannerUntil):' • '+L('بانتظار التركيب','Awaiting install','Pendiente de instalar','Aguardando instalação','Ожидает установки')):''}</span></button>`).join('')
    +`<div class="rk-dev-hint">${L('اضغط على البلاغ لفتح صفحته الكاملة','Tap a report to open its full page','Toca un reporte para abrirlo')}</div>`;
}
const devSupportBusy=new Set();
async function devSupportAction(id,status,btn){
  if(devSupportBusy.has(id))return;
  devSupportSyncDrafts();
  const el=document.getElementById('devSupReply'+id);
  const nameEl=document.getElementById('devSupName'+id);
  /* Closing / reopening must never carry the unsent reply draft: the
     server used to treat it as a reply and wait on the Brevo email
     before answering, so tapping إنهاء with a template in the box
     looked dead and the ticket stayed in its type tab. Only
     رد وإرسال sends the draft. */
  const reply=status==='replied'&&el?el.value.trim():'';
  const staffName=status==='replied'&&nameEl?nameEl.value.trim():'';
  if(status==='replied'&&!reply){toast(L('اكتب الرد أولًا','Write the reply first','Escribe primero la respuesta'));return;}
  if(status==='replied'&&!staffName){toast(L('اكتب اسم الموظف أولًا','Write the staff name first','Escribe primero el nombre del empleado'));return;}
  devSupportBusy.add(id);
  const btnLabel=btn?btn.textContent:'';
  if(btn){btn.disabled=true;btn.textContent=status==='closed'?L('جارٍ الإنهاء…','Closing…','Cerrando…'):L('جارٍ الحفظ…','Saving…','Guardando…');}
  try{
    const cur=((devData&&devData.supportTickets)||[]).find(t=>t.id===id);
    const d=await post('/api/developer/support-ticket',{id,status,reply,staffName});
    if(!d.ticket||d.ticket.status!==status)
      throw new Error(L('الخادم ما أكّد تغيير الحالة','Server did not confirm the status change','El servidor no confirmó el cambio de estado'));
    delete devSupportDrafts[id];
    if(status==='closed'){devSupportFilter='resolved';devSupportOpenId=null;}
    else if(status==='reviewing'&&cur){devSupportFilter=cur.type;devSupportOpenId=null;}
    devData=d.developer;
    /* Patch the row from the confirmed ticket too, so the counts and
       tabs move even if the developer payload is ever stale. */
    if(devData&&Array.isArray(devData.supportTickets)){
      const i=devData.supportTickets.findIndex(t=>t.id===id);
      if(i>=0)devData.supportTickets[i]={...devData.supportTickets[i],...d.ticket};
    }
    renderDeveloperSettings();devOpenSection(devSupportMode);
    toast(status==='closed'
      ?L('انحل البلاغ وراح لخانة «تم حلها» ✓','Report resolved and moved to Resolved ✓','Reporte resuelto y movido a Resueltos ✓')
      :status==='replied'
      ?(d.emailed?L('انرسل الرد — البلاغ قيد الانتظار لين تنهيه ✓','Reply sent — report is waiting until you close it ✓','Respuesta enviada; el reporte espera hasta que lo cierres ✓')
                  :L('انحفظ الرد داخل التطبيق — البلاغ قيد الانتظار لين تنهيه','Reply saved in-app — report is waiting until you close it','Respuesta guardada en la app; el reporte espera hasta que lo cierres'))
      :L('رجع البلاغ قيد المراجعة ✓','Report back under review ✓','Reporte de vuelta en revisión ✓'));
  }catch(e){
    toast((status==='closed'?L('ما انحل البلاغ: ','Could not resolve: ','No se pudo resolver: '):'')+(e.message||e));
    if(btn&&document.contains(btn)){btn.disabled=false;btn.textContent=btnLabel;}
  }finally{devSupportBusy.delete(id);}
}

/* Official outreach email (developer only): collaboration / job offer /
   free-form templates, in-app preview of the received shape, a test
   button that sends it to my own inbox, and the real send. The draft
   lives outside the render so switching dev sections keeps it. */
const DEV_OFFICIAL_TEMPLATES={
  collab:{label:['تعاون','Collaboration','Colaboración','Colaboração','Сотрудничество'],typeLabel:'عرض تعاون',
    subject:name=>'عرض تعاون مع تطبيق Ruckus',
    body:name=>'السلام عليكم '+(name||'أستاذ محمد')+'،\n\nيسعدنا التواصل معك من فريق Ruckus، ونرغب بعرض فرصة تعاون معنا تناسب خبرتك واهتماماتك.\n\nنؤمن أن وجودك معنا بيضيف قيمة حقيقية لمجتمعنا، ويسعدنا نناقش معك التفاصيل والخطوات القادمة في الوقت اللي يناسبك.\n\nبانتظار ردك، وشاكرين لك وقتك واهتمامك.'},
  job:{label:['عرض وظيفة','Job offer','Oferta de empleo','Oferta de emprego','Предложение работы'],typeLabel:'عرض وظيفة',
    subject:name=>'رسالة من فريق Ruckus',
    body:name=>'السلام عليكم '+(name||'أستاذ محمد')+'،\n\nيسعدنا التواصل معك من فريق Ruckus، ونرغب بعرض فرصة عمل معنا تناسب خبرتك واهتماماتك.\n\nنؤمن أن وجودك معنا بيضيف قيمة حقيقية لمجتمعنا، ويسعدنا نناقش معك تفاصيل الوظيفة والخطوات القادمة في الوقت اللي يناسبك.\n\nبانتظار ردك، وشاكرين لك وقتك واهتمامك.'},
  free:{label:['إيميل حر','Free-form','Libre','Livre','Свободная форма'],typeLabel:'إيميل رسمي',
    subject:name=>'',
    body:name=>'السلام عليكم '+(name||'')+'،\n\n'}
};
let devOfficial=null;
function devOfficialState(){
  if(!devOfficial){
    const t=DEV_OFFICIAL_TEMPLATES.collab;
    devOfficial={type:'collab',to:'',recipient:'',staff:(me&&me.name)||'',
      subject:t.subject(''),body:t.body(''),autoSubject:true,autoBody:true,theme:'blue'};
  }
  return devOfficial;
}
function devOfficialSync(){
  const s=devOfficialState(),g=id=>{const el=document.getElementById(id);return el?el.value:null;};
  const to=g('devOffTo'),recipient=g('devOffRecipient'),staff=g('devOffStaff'),
    subject=g('devOffSubject'),body=g('devOffBody');
  if(to!==null)s.to=to;
  if(staff!==null)s.staff=staff;
  if(subject!==null){s.autoSubject=subject===DEV_OFFICIAL_TEMPLATES[s.type].subject(s.recipient);s.subject=subject;}
  if(body!==null){s.autoBody=body===DEV_OFFICIAL_TEMPLATES[s.type].body(s.recipient);s.body=body;}
  if(recipient!==null)s.recipient=recipient;
  return s;
}
function devOfficialRecipientInput(el){
  const s=devOfficialState();
  const wasAutoBody=s.autoBody,wasAutoSubject=s.autoSubject;
  s.recipient=el.value;
  if(wasAutoBody){s.body=DEV_OFFICIAL_TEMPLATES[s.type].body(s.recipient);
    const b=document.getElementById('devOffBody');if(b)b.value=s.body;}
  if(wasAutoSubject){s.subject=DEV_OFFICIAL_TEMPLATES[s.type].subject(s.recipient);
    const b=document.getElementById('devOffSubject');if(b)b.value=s.subject;}
}
function devTeamReply(email,name){
  try{email=decodeURIComponent(email);name=decodeURIComponent(name)}catch(e){}
  const s=devOfficialState();
  s.type='free';s.to=email;s.recipient=name||'';
  s.subject='رد على تقديمك للفريق العربي — Ruckus';
  s.body='السلام عليكم '+(name||'')+'،\n\nشكرًا لتقديمك على الانضمام للفريق العربي في Ruckus.\n\n';
  s.autoSubject=false;s.autoBody=false;
  renderDeveloperSettings();devOpenSection('officialemail');
}
function devOfficialSetType(type){
  const s=devOfficialSync();
  if(!DEV_OFFICIAL_TEMPLATES[type])return;
  s.type=type;
  if(s.autoSubject)s.subject=DEV_OFFICIAL_TEMPLATES[type].subject(s.recipient);
  if(s.autoBody)s.body=DEV_OFFICIAL_TEMPLATES[type].body(s.recipient);
  renderDeveloperSettings();devOpenSection('officialemail');
}
const DEV_EMAIL_THEMES=[['blue',['أزرق','Blue','Azul','Azul','Синий'],'#2563eb'],['pink',['وردي','Pink','Rosa','Rosa','Розовый'],'#ec4899'],['magenta',['ماجنتا','Magenta','Magenta','Magenta','Маджента'],'#c026d3'],['coral',['مرجاني','Coral','Coral','Coral','Коралловый'],'#f43f5e'],['night',['ليلي','Night','Nocturno','Noturno','Ночной'],'#7c3aed']];
function devOfficialSetTheme(t){const s=devOfficialSync();s.theme=t;renderDeveloperSettings();devOpenSection('officialemail');}
function devOfficialHtml(d){
  const s=devOfficialState();
  const sender=(d.emailDiag&&d.emailDiag.senderEmail)||'ruckusar2030@gmail.com';
  return `<div class="rk-off-sender"><span class="ic">${icon('send',22)}</span>
      <div style="flex:1;min-width:0"><b>${L('يُرسل من بريد التطبيق الرسمي','Sent from the official app mailbox','Desde el correo oficial')}</b>
      <span>Ruckus &lt;${esc(sender)}&gt;</span></div></div>
    <b style="color:#101828">${L('نوع الإيميل','Email type','Tipo de correo')}</b>
    <div class="rk-off-types">${Object.keys(DEV_OFFICIAL_TEMPLATES).map(id=>
      `<button type="button" class="rk-off-type ${s.type===id?'on':''}" onclick="devOfficialSetType('${id}')">${L(...DEV_OFFICIAL_TEMPLATES[id].label)}</button>`).join('')}</div>
    <b style="color:#101828">${L('ثيم الإيميل','Email theme','Tema')}</b>
    <div class="rk-off-types">${DEV_EMAIL_THEMES.map(([id,label,c])=>`<button type="button" class="rk-off-type ${s.theme===id?'on':''}" onclick="devOfficialSetTheme('${id}')"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${c};margin-inline-end:6px;vertical-align:-1px"></span>${L(...label)}</button>`).join('')}</div>
    <div class="rk-off-form">
      <label>${L('إلى','To','Para')}</label>
      <input id="devOffTo" type="email" dir="ltr" data-no-i18n placeholder="name@example.com" value="${esc(s.to)}">
      <label>${L('اسم المستلم','Recipient name','Nombre del destinatario')}</label>
      <input id="devOffRecipient" maxlength="80" data-no-i18n placeholder="${L('مثال: أستاذ محمد','e.g. Mr. Mohammed','Ej.: Sr. Mohammed')}" value="${esc(s.recipient)}" oninput="devOfficialRecipientInput(this)">
      <label>${L('اسم الموظف المرسل','Sending staff name','Nombre del remitente')}</label>
      <input id="devOffStaff" maxlength="60" data-no-i18n placeholder="${L('اسمك اللي يظهر بتوقيع الإيميل','Your name in the email signature','Tu nombre en la firma')}" value="${esc(s.staff)}">
      <label>${L('الموضوع','Subject','Asunto')}</label>
      <input id="devOffSubject" maxlength="160" data-no-i18n placeholder="${L('عرض تعاون مع تطبيقنا','Collaboration offer','Oferta de colaboración')}" value="${esc(s.subject)}">
      <label>${L('نص الرسالة','Message','Mensaje')}</label>
      <textarea id="devOffBody" maxlength="8000" data-no-i18n>${esc(s.body)}</textarea>
    </div>
    <div class="rk-off-note">${L('القالب يعبّي النص والتوقيع تلقائيًا قبل الإرسال','The template fills the text and signature before sending','La plantilla completa el texto y la firma')}</div>
    <button type="button" class="rk-off-send" id="devOffSendBtn" onclick="devOfficialSend(false,this)">${L('إرسال الإيميل الرسمي','Send official email','Enviar correo oficial')}</button>
    <div class="rk-off-row">
      <button type="button" id="devOffTestBtn" onclick="devOfficialSend(true,this)">${L('زر تست — أرسله لإيميلي','Test — send to my email','Prueba — a mi correo')}</button>
      <button type="button" onclick="devOfficialPreview()">${L('معاينة شكل الإيميل','Preview the email','Vista previa')}</button>
    </div>`;
}
function devOfficialPreview(){
  const s=devOfficialSync(),tpl=DEV_OFFICIAL_TEMPLATES[s.type];
  const paras=s.body.split(/\n{2,}/).map(x=>x.trim()).filter(Boolean);
  const greet=paras.length&&paras[0].length<=70?paras[0]:'';
  const rest=greet?paras.slice(1):paras;
  openSheet(`<div class="rk-off-preview">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
      <b style="flex:1;min-width:0;overflow-wrap:anywhere" data-no-i18n>${esc(s.subject||tpl.typeLabel)}</b>
      <span style="background:#eff6ff;color:#2563eb;border-radius:8px;padding:4px 12px;font-weight:900;flex:none">${L('رسمي','Official','Oficial')}</span></div>
    <div class="rk-off-mail">
      <div class="rk-off-mail-head" style="background:${(DEV_EMAIL_THEMES.find(x=>x[0]===s.theme)||DEV_EMAIL_THEMES[0])[2]}"><div class="row"><img decoding="async" src="/icon-192.png?v=ruckus1" alt="">
        <span class="brand" dir="ltr">Ruckus</span></div>
        <div class="sub">${L('إيميل رسمي من فريق التطبيق','Official email from the app team','Correo oficial del equipo')}</div></div>
      <div class="rk-off-mail-body">
        <div class="rk-off-mail-type">${esc(tpl.typeLabel)}</div>
        ${greet?`<div class="rk-off-mail-greet" data-no-i18n>${esc(greet)}</div>`:''}
        ${rest.map(p=>`<div class="rk-off-mail-p" data-no-i18n>${esc(p)}</div>`).join('')}
        <div class="rk-off-mail-box"><b>${L('نوع التواصل: ','Contact type: ','Tipo: ')}${esc(s.type==='free'?'تواصل رسمي':tpl.typeLabel.replace(/^عرض /,'')+' رسمي')}</b>
          <div>${L('الرد: على هذا الإيميل مباشرة','Reply: directly to this email','Respuesta: a este correo')}</div></div>
        <span class="rk-off-mail-btn">${L('زيارة تطبيق Ruckus','Visit the Ruckus app','Visitar Ruckus')}</span>
        <div class="rk-off-mail-sign"><b data-no-i18n>${esc(s.staff||(me&&me.name)||'')}</b><span>${L('فريق Ruckus AR','Ruckus AR team','Equipo Ruckus AR')}</span></div>
      </div>
    </div>
    <div class="rk-off-mail-foot">${L('وصلك هذا الإيميل من Ruckus عبر بريدنا الرسمي','You received this from Ruckus via our official mailbox','Recibiste esto de Ruckus')}<br><span dir="ltr">ruckusar.site</span></div>
    <button type="button" class="rk-off-send" style="margin-top:14px" onclick="closeSheet()">${L('تمام','Done','Listo')}</button>
  </div>`);
}
let devOfficialBusy=false;
async function devOfficialSend(test,btn){
  if(devOfficialBusy)return;
  const s=devOfficialSync();
  if(!test&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.to.trim())){
    toast(L('اكتب إيميل المستلم صحيح','Write a valid recipient email','Escribe un correo válido'));return;}
  if(s.body.trim().length<10){
    toast(L('اكتب نص الرسالة أولًا','Write the message first','Escribe el mensaje'));return;}
  if(!test&&!confirm(L('إرسال الإيميل الرسمي إلى ','Send the official email to ','Enviar el correo oficial a ')+s.to.trim()+'؟'))return;
  devOfficialBusy=true;
  const label=btn?btn.textContent:'';
  if(btn){btn.disabled=true;btn.textContent=L('جارٍ الإرسال…','Sending…','Enviando…');}
  try{
    const d=await post('/api/developer/official-email',{test,type:s.type,to:s.to.trim(),
      recipientName:s.recipient.trim(),staffName:s.staff.trim(),
      subject:s.subject.trim(),body:s.body.trim(),theme:s.theme});
    if(devData&&d.emailDiag)devData.emailDiag=d.emailDiag;
    toast(test?L('انرسل تست الإيميل الرسمي لإيميلك ✓ شيّك بريدك','Official-email test sent to your inbox ✓','Prueba enviada a tu correo ✓')
              :L('انرسل الإيميل الرسمي ✓','Official email sent ✓','Correo oficial enviado ✓'));
  }catch(e){
    const g=e.data&&e.data.emailDiag;
    if(g&&devData)devData.emailDiag=g;
    toast(e.message);
  }finally{
    devOfficialBusy=false;
    if(btn&&document.contains(btn)){btn.disabled=false;btn.textContent=label;}
  }
}
function renderDeveloperSettings(){
  const d=devData;if(!d)return;
  recordScreen({type:'developer',cid:devCid});
  if(!isCommunityLocked()){tab='developer';syncGlobalNav();document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab==='developer'));}
  const site=d.site||siteStatus;
  view.innerHTML=`<div class="dev-page">
   <div class="dev-head"><button class="icon-btn dev-head-back" aria-label="${L('رجوع','Back','Atrás')}" onclick="devBack()">${icon('back',20)}</button>
     <h1>${icon('tools',20)} ${L('إعدادات المطور','Developer settings','Ajustes de desarrollador')}</h1>
     <span class="grow"></span>${me&&me.isDeveloper?`<span class="dev-only-pill">${L('للمطور فقط','Developer only','Solo desarrollador','Só desenvolvedor','Только для разработчика')}</span>`:''}</div>
   <div class="dev-info"><span>${L('أدوات خاصة بحسابك وحدك، ما تظهر لغيرك.','Tools for your account only, invisible to every other member.','Herramientas solo para tu cuenta, invisibles para los demás.','Ferramentas só para sua conta, invisíveis para os outros.','Инструменты только для вашего аккаунта, невидимы другим.')}</span><span class="dev-coin-pill">${icon('coins',18)}<b>${d.coins}</b></span></div>


   <input class="dev-search" id="devTileSearch" data-no-i18n placeholder="${L('ابحث في أدوات المطور…','Search developer tools…','Buscar herramientas…')}" oninput="devFilterTiles(this.value)">
   <div class="dev-list" id="devGrid">${(()=>{
     const tiles={
      accounts:['users',L('حسابات الأعضاء','Member accounts','Cuentas de miembros','Contas de membros','Аккаунты участников')],rankgrants:['crown',L('الرتب الرسمية','Official ranks','Rangos oficiales','Cargos oficiais','Официальные ранги'),'توثيق صح ازرق علامة التطبيق Ruckus Coordinator AR EN ES دعم فني رتبة منح يوزر'],
      checkin:['calendar',L('الستريك','Streak','Racha','Sequência','Серия')],gift:['gift',L('إهداء الريالات','Gift riyals','Regalar riales','Presentear riais','Подарить риялы')],
      boosts:['sparkles',L('إهداء البوستات','Gift boosts','Regalar impulsos')],coins:['coins',L('زيادة ريالاتي','Add to my riyals','Añadir a mis riales','Adicionar aos meus riais','Добавить к моим риялам')],
      popularity:['star',L('زيادة شعبية','Add popularity','Añadir popularidad')],store:['store',L('إعدادات المتجر','Store settings','Ajustes de la tienda')],
      listing:['flag',L('المجتمعات المرسلة للإدراج','Communities submitted for listing','Comunidades enviadas para aparecer')],hidecomm:['shield',L('إخفاء المجتمعات','Hide communities','Ocultar comunidades')],trash:['trash',L('سلة المحذوفات','Trash bin','Papelera','Lixeira','Корзина'),'استرجاع محذوف مجتمع غرفة منشور restore deleted'],stats:['chart',L('إحصائيات الموقع','Site statistics','Estadísticas del sitio')],linkvisits:['eye',L('الزيارات','Visits','Visitas','Visitas','Визиты'),'زيارات الرابط زوار الموقع رابط البايو visits link visitors'],
      wheel:['wheel',L('إعدادات العجلة','Wheel settings','Ajustes de la ruleta')],bots:['users',L('البوتات','Bots','Bots')],
      announce:['announce',L('الإعلان العام','Global announcement','Anuncio global')],maintenance:['tools',L('الصيانة','Maintenance','Mantenimiento','Manutenção','Обслуживание')],
      emailtest:['send',L('اختبار إرسال الإيميل','Email send test','Prueba de envío de correo')],emailverify:['shield',L('توثيق الإيميل للتسجيل','Email verification for signup','Verificación de correo al registrarse')],turnstile:['shield',L('تحقق كلاودفلير','Cloudflare check','Verificación de Cloudflare'),'تحقق كلاودفلير Cloudflare Turnstile تحقق أمني تسجيل'],support:['flag',L('البلاغات','Reports','Reportes')],deleterequests:['trash',L('طلبات حذف المجتمعات','Community deletion requests','Solicitudes de eliminación de comunidades','Pedidos de exclusão de comunidades','Заявки на удаление сообществ'),'حذف مجتمع طلبات delete community'],boostcomm:['sparkles',L('تعزيز المجتمعات','Boost communities','Potenciar comunidades','Impulsionar comunidades','Продвижение сообществ'),'تعزيز المجتمعات بانر عزز مجتمعك طلبات البانر boost banner'],officialemail:['send',L('إيميلات رسمية','Official emails','Correos oficiales')],teamar:['users',L('تقديمات الفريق العربي','Arabic team applications','Solicitudes del equipo árabe')],betafeedback:['star',L('آراء النسخة التجريبية','Beta feedback','Opiniones beta')],contentmod:['shield',L('المخالفات','Violations','Infracciones','Violações','Нарушения')],pagespeed:['chart',L('سرعة الموقع','Site speed','Velocidad del sitio')],signuprisk:['shield',L('حماية الحسابات الوهمية','Fake-account protection','Protección contra cuentas falsas')],gumroadtest:['coin',L('تجربة الدفع','Payment test','Prueba de pago','Teste de pagamento','Тест оплаты')],
      promoanim:['sparkles',L('تجربة أنميشن الترقية','Try promotion animation','Probar animación de ascenso')],lvupanim:['trophy',L('تجربة أنميشن اللفل','Try level-up animation','Probar animación de nivel')],
      modnotice:['shield',L('تجربة التحذير والضربة','Try warning & strike','Probar advertencia y falta')],peakparty:['sparkles',L('تجربة حفلة الذروة','Try peak party','Probar fiesta pico')],
      streakfix:['flame',L('تجربة تصليح الستريك','Try streak repair','Probar reparación de racha')],fakeads:['announce',L('تجربة الإعلانات الوهمية','Fake ads trial','Prueba de anuncios')],assistant:['robot',L('تجربة مساعد البداية','Try the starter assistant','Probar el asistente inicial')],newstart:['sparkles',L('تجربة بداية العضو الجديد','Try new member start','Probar inicio de nuevo miembro')],
      intros:['sparkles',L('تجربة المقدمات','Try intros','Probar intros'),'مقدمة دريك امينو سبلاش قديمة تست intro drake splash'],
      updatescreens:['sparkles',L('تجربة شاشات التحديث','Try update screens','Probar pantallas de actualización'),'شاشات التحديث تست update screens امتلاء تجميع نيون بطاقات'],
      installprompt:['sparkles',L('تجربة نافذة التثبيت','Try install prompt','Probar instalación'),'نافذة التثبيت تست install prompt ايفون اندرويد شاشة رئيسية'],
      security:['shield',L('الأمان والتحقق','Security & verification','Seguridad y verificación'),'حماية الحسابات الوهمية توثيق الإيميل للتسجيل تحقق كلاودفلير Cloudflare Turnstile signup risk email verification']};
     const count=id=>id==='trash'?(d.trash||[]).length:id==='deleterequests'?(d.deleteRequests||[]).filter(r=>['pending','replied'].includes(r.status)).length:id==='support'?(d.supportTickets||[]).filter(t=>t.type!=='banner'&&t.status!=='closed').length
       :id==='boostcomm'?(d.supportTickets||[]).filter(t=>t.type==='banner'&&!['accepted','approved','stopped','expired','rejected'].includes(t.bannerDecision)).length
       :id==='contentmod'?((d.contentModeration&&d.contentModeration.pending)||0)
       :id==='listing'?(d.listingRequests||[]).filter(r=>r.listing==='pending').length
       :id==='teamar'?(d.teamApplications||[]).filter(a=>!a.repliedAt).length
       :id==='betafeedback'?(d.betaFeedback||[]).length:id==='linkvisits'?((d.linkVisits&&d.linkVisits.today)||0):0;
     const badge=id=>{const n=count(id);
       if(n)return `<span class="dev-count">${n}</span>`;
       if(id==='fakeads'&&appSettings.fakeAdsTest)return `<span class="dev-count dev-count-on">${L('شغالة','On','Activa')}</span>`;
       return '';};
     const danger=new Set(['gumroadtest','maintenance','announce','officialemail']);
     const subs={
      accounts:L('إدارة الحسابات، البحث، والصلاحيات','Manage accounts, search, and permissions','Gestionar cuentas, búsqueda y permisos','Gerenciar contas, busca e permissões','Управление аккаунтами, поиском и правами'),
      rankgrants:L('تعيين وتعديل شارات ورتب الفريق','Assign and edit team badges and ranks','Asignar y editar insignias y rangos del equipo','Atribuir e editar selos e cargos da equipe','Назначать и редактировать значки и ранги команды'),
      hidecomm:L('التحكم بظهور المجتمعات في الاستكشاف','Control community visibility in Explore','Controlar la visibilidad en Explorar','Controlar a visibilidade em Explorar','Управление видимостью в «Исследовать»'),
      announce:L('إرسال تنبيه شامل لجميع المستخدمين','Send a banner notice to all users','Enviar un aviso a todos los usuarios','Enviar um aviso a todos os usuários','Отправить уведомление всем пользователям'),
      checkin:L('تعديل وإصلاح سلاسل النشاط اليومية','Fix daily activity streaks','Corregir rachas diarias','Corrigir sequências diárias','Исправить ежедневные серии'),
      bots:L('إدارة البوتات الآلية وصلاحياتها','Manage the test bots','Gestionar los bots de prueba','Gerenciar os bots de teste','Управление тестовыми ботами'),
      support:L('بلاغات الأعضاء والرد عليها','Member reports and replies','Reportes de miembros y respuestas','Denúncias de membros e respostas','Жалобы участников и ответы на них'),
      contentmod:L('مراجعة المحتوى المبلّغ عنه','Review reported content','Revisar contenido reportado','Revisar conteúdo denunciado','Проверка жалоб на контент'),
      boostcomm:L('طلبات بانر استكشف وتركيبها','Explore banner requests and placement','Solicitudes de banner y su instalación','Pedidos de banner e instalação','Заявки на баннер и его установка'),
      listing:L('طلبات إدراج المجتمعات في استكشف','Community listing requests for Explore','Solicitudes de inclusión en Explorar','Pedidos de listagem em Explorar','Заявки на размещение в «Исследовать»'),
      teamar:L('طلبات الانضمام للفريق العربي','Arabic team applications','Solicitudes del equipo árabe'),
      betafeedback:L('آراء مجربي النسخة التجريبية','Beta testers feedback','Opiniones de probadores beta','Opiniões dos testadores beta','Отзывы бета-тестеров'),
      officialemail:L('إرسال رسائل رسمية من فريق Ruckus','Send official Ruckus team emails','Enviar correos oficiales del equipo Ruckus','Enviar e-mails oficiais da equipe Ruckus','Отправка официальных писем команды Ruckus'),
      store:L('أسعار العناصر وإخفاؤها وحذفها','Item prices, hiding, and deletion','Precios de elementos, ocultarlos y eliminarlos','Preços dos itens, ocultar e excluir','Цены элементов, скрытие и удаление'),
      wheel:L('نسب جوائز العجلة اليومية','Daily wheel prize odds','Probabilidades de la ruleta diaria','Chances dos prêmios da roda diária','Шансы призов ежедневного колеса'),
      gift:L('إهداء الريالات لأي عضو','Gift riyals to any member','Regalar riales a cualquier miembro','Presentear riais a qualquer membro','Подарить риялы любому участнику'),
      coins:L('إضافة ريالات إلى رصيدك','Add riyals to your balance','Añadir riales a tu saldo','Adicionar riais ao seu saldo','Добавить риялы на баланс'),
      boosts:L('إهداء بوستات لمجتمع','Gift boosts to a community','Regalar impulsos a una comunidad'),
      popularity:L('زيادة شعبيتك في مجتمع','Add to your popularity in a community','Añadir a tu popularidad en una comunidad','Adicionar à sua popularidade numa comunidade','Добавить к вашей популярности в сообществе'),
      linkvisits:L('زيارات رابط الموقع ومصادرها','Site link visits and their sources','Visitas al enlace del sitio y sus fuentes','Visitas ao link do site e suas fontes','Визиты по ссылке сайта и их источники'),
      stats:L('أرقام الموقع الحقيقية الآن','Real site numbers right now','Números reales del sitio ahora','Números reais do site agora','Реальные цифры сайта сейчас'),
      pagespeed:L('قياس سرعة تحميل الموقع','Measure site loading speed','Medir la velocidad de carga','Medir a velocidade de carregamento','Измерить скорость загрузки сайта'),
      maintenance:L('إيقاف الموقع مؤقتًا للصيانة','Pause the site for maintenance','Pausar el sitio por mantenimiento','Pausar o site para manutenção','Приостановить сайт на обслуживание'),
      emailtest:L('التأكد أن إرسال الإيميل يعمل','Check that email sending works','Comprobar que el envío de correo funciona','Verificar se o envio de e-mail funciona','Проверить, что отправка почты работает'),
      security:L('التوثيق وحماية الحسابات وتحقق كلاود','Verification, account protection, Cloud check','Verificación, protección de cuentas y Cloud','Verificação, proteção de contas e Cloud','Верификация, защита аккаунтов и Cloud'),
      fakeads:L('معاينة الإعلانات كما يراها العضو','Preview ads as members see them','Vista previa de anuncios como miembro','Prévia de anúncios como membro','Предпросмотр объявлений глазами участника'),
      assistant:L('مساعد البداية كما يراه العضو الجديد','The starter assistant as new members see it','El asistente inicial como lo ve el nuevo miembro','O assistente inicial como o novo membro vê','Стартовый помощник глазами нового участника'),
      newstart:L('بداية العضو الجديد من أولها','The new member start from the top','El inicio del nuevo miembro desde cero','O começo do novo membro do zero','Старт нового участника с самого начала'),
      intros:L('مقدمات فتح التطبيق كلها','All app opening intros','Todas las intros de apertura','Todas as intros de abertura','Все интро при открытии приложения'),
      updatescreens:L('شاشات التحديث الثلاث','The three update screens','Las tres pantallas de actualización','As três telas de atualização','Три экрана обновления'),
      promoanim:L('أنميشن ترقية الأدوار','Role promotion animation','Animación de ascenso de rol','Animação de promoção de cargo','Анимация повышения роли'),
      lvupanim:L('أنميشن صعود اللفل','Level-up animation','Animación de subida de nivel','Animação de subida de nível','Анимация повышения уровня'),
      peakparty:L('احتفال رقم المتصلين الجديد','New online-record celebration','Celebración del nuevo récord en línea','Celebração do novo recorde online','Празднование нового рекорда онлайна'),
      modnotice:L('مربع التحذير والضربة','Warning and strike box','Cuadro de advertencia y falta','Caixa de advertência e falta','Окно предупреждения и страйка'),
      streakfix:L('ورقة تصليح الستريك','Streak repair sheet','Hoja de reparación de racha','Folha de reparo de sequência','Лист ремонта серии'),
      installprompt:L('نافذة تثبيت التطبيق','App install prompt','Ventana de instalación','Janela de instalação do app','Окно установки приложения'),
      gumroadtest:L('سجل تجربة الدفع وحالتها','Payment test log and status','Registro y estado de la prueba de pago','Registro e status do teste de pagamento','Журнал и статус теста оплаты')};
     const groupSubs=[L('البلاغات والطلبات والإيميلات الرسمية','Reports, requests, and official emails','Reportes, solicitudes y correos oficiales','Denúncias, pedidos e e-mails oficiais','Жалобы, заявки и официальные письма'),
      L('حسابات الأعضاء والرتب والبوتات','Member accounts, ranks, and bots','Cuentas, rangos y bots','Contas, cargos e bots','Аккаунты, ранги и боты'),
      L('العناصر والعجلة والإهداءات','Items, wheel, and gifts','Elementos, ruleta y regalos','Itens, roda e presentes','Элементы, колесо и подарки'),
      L('الزيارات والسرعة والصيانة والأمان','Visits, speed, maintenance, and security','Visitas, velocidad, mantenimiento y seguridad','Visitas, velocidade, manutenção e segurança','Визиты, скорость, обслуживание и безопасность'),
      L('تجربة الميزات قبل ما توصل الأعضاء','Try features before members get them','Probar funciones antes que los miembros','Testar recursos antes dos membros','Тестировать функции до участников')];
     const row=(id,gi)=>id==='---'?'<div class="dev-sep" aria-hidden="true"></div>':`<button type="button" class="dev-row${danger.has(id)?' dev-row-danger':''}" data-dev-group-item="${gi}" data-dev-label="${tiles[id][2]||tiles[id][1]}" onclick="${id==='security'?`devOpenMerged('security')`:id==='assistant'?'devReplayAssistant()':id==='newstart'?'devReplayNewStart()':`devOpenSection('${id}')`}"><span class="dev-row-ic">${icon(tiles[id][0],26)}</span><span class="dev-row-label"><b>${tiles[id][1]}</b>${subs[id]?`<small>${subs[id]}</small>`:''}</span>${badge(id)}${danger.has(id)?`<span class="dev-danger-pill">${L('خطر','Danger','Peligro','Perigo','Опасность')} ⚠</span>`:''}<span class="dev-row-chev" aria-hidden="true">‹</span></button>`;
     const groups=[
       [L('إيميل التطبيق','App email','Correo de la app','E-mail do app','Почта приложения'),['support','contentmod','---','boostcomm','listing','deleterequests','---','teamar','betafeedback','officialemail'],'send',false],
       [L('التحكم','Control','Control','Controle','Управление'),['accounts','rankgrants','hidecomm','trash','announce','checkin','bots'],'tools',true],
       [L('متجر التطبيق','App store','Tienda de la app','Loja do app','Магазин приложения'),['store','wheel','gift','coins','boosts','popularity'],'store',false],
       [L('برمجة الموقع','Site programming','Programación del sitio','Programação do site','Программирование сайта'),['linkvisits','stats','pagespeed','maintenance','emailtest','security'],'shield',true],
       [L('التجارب','Trials','Pruebas'),['fakeads','assistant','newstart','intros','updatescreens','promoanim','lvupanim','peakparty','modnotice','streakfix','installprompt','gumroadtest'],'sparkles',false]];
     const visibleGroups=groups.filter(g=>!g[3]||(me&&me.isDeveloper));
     const groupBadge=ids=>{const n=ids.reduce((a,id)=>a+count(id),0);return n?`<span class="dev-count">${n}</span>`:'';};
     const home=`<div id="devHome">`
       +visibleGroups.map(([title,ids,ic,devOnly])=>{const gi=groups.findIndex(g=>g[0]===title);return `<button type="button" class="dev-row dev-group-link" onclick="devOpenGroup(${gi})"><span class="dev-row-ic">${icon(ic,26)}</span><span class="dev-row-label"><b>${title}</b><small>${groupSubs[gi]||''}</small></span>${devOnly?`<span class="dev-only-pill">${L('للمطور فقط','Developer only','Solo desarrollador','Só desenvolvedor','Только для разработчика')}</span>`:''}${groupBadge(ids)}<span class="dev-row-chev" aria-hidden="true">‹</span></button>`;}).join('')
       +`</div>`;
     const pages=groups.map(([title,ids,ic,devOnly],gi)=>{
       const hasDanger=ids.some(id=>danger.has(id));
       return `<div class="dev-group-page hidden" data-dev-group-page="${gi}"><div class="dev-group-head"><h2 class="dev-list-title">${title}</h2><span class="dev-tools-pill">${ids.filter(id=>id!=='---').length} ${L('أدوات','tools','herramientas','ferramentas','инструменты')}</span><span class="grow"></span><button type="button" class="dev-section-back" onclick="devShowGrid()">${icon('back',18)} ${L('رجوع','Back','Volver')}</button></div>`
         +ids.filter(id=>id!=='announce'||(me&&me.isSiteOwner)).map(id=>row(id,gi)).join('')
         +(hasDanger?`<div class="dev-danger-note"><span class="dev-danger-note-ic">${icon('shield',22)}</span><div><b>${L('الأدوات الخطرة معلّمة','Dangerous tools are marked','Herramientas peligrosas marcadas')}</b><p>${L('إخفاء الزر ما يكفي؛ الخادم يتحقق من صلاحية المطور في كل طلب.','Hiding the button is not enough; the server checks developer permission on every request.','Ocultar el botón no basta; el servidor verifica el permiso en cada solicitud.')}</p></div></div>`:'')
         +`</div>`;}).join('');
     const searchRows=`<div id="devSearchResults" class="hidden">`+visibleGroups.map(([,ids],gi)=>ids.filter(id=>id!=='---').map(id=>row(id,gi)).join('')).join('')+`</div>`;
     return home+pages+searchRows;
   })()}</div>
   <button type="button" class="dev-section-back hidden" id="devSectionBack" onclick="devBack()">${icon('back',18)} ${L('رجوع','Back','Volver')}</button>

   <div class="dev-card" data-dev-section="accounts">
     <h2>${icon('users',18)} ${L('حسابات الأعضاء','Member accounts','Cuentas de miembros','Contas de membros','Аккаунты участников')}</h2>
     <p>${L('كل الحسابات المسجلة وطريقة تسجيلها، الأحدث أولًا. يظهر لك وحدك.','Every registered account and how it signed up, newest first. Visible to you only.','Todas las cuentas registradas y cómo se registraron, nuevas primero. Solo para ti.')}</p>
     <input id="devAcctSearch" data-no-i18n placeholder="${L('ابحث بالاسم أو اسم المستخدم أو الإيميل…','Search by name, username, or email…','Buscar por nombre, usuario o correo…')}" value="${esc(devAcctQuery)}" oninput="devAcctQuery=this.value;devRenderAccounts()">
     <div class="dev-acct-filters" id="devAcctFilters"></div>
     <div id="devAcctList"></div>
   </div>

      <div class="dev-card" data-dev-section="emailverify">
     <h2>${icon('shield',18)} ${L('توثيق الإيميل للتسجيل','Email verification for signup','Verificación de correo al registrarse')}
       <span class="grow"></span><span class="dev-status ${(boot.site&&boot.site.emailVerificationRequired!==false)?'live':''}">${(boot.site&&boot.site.emailVerificationRequired!==false)?L('شغال','On','Activado'):L('مطفي','Off','Apagado')}</span></h2>
     <p>${L('إذا شغال: التسجيل بـGmail فقط ولازم رمز توثيق يوصل للإيميل، وغير الموثّق ما يقدر يدخل كامل. إذا مطفي: التسجيل بأي إيميل وكلمة مرور بدون رمز.','On: Gmail-only signup with a verification code. Off: any email and password, no code.','Activado: registro solo con Gmail y código de verificación. Apagado: cualquier correo y contraseña, sin código.')}</p>
     <div class="dev-row" style="display:flex;align-items:center;gap:12px">
       <span class="dev-switch"><input type="checkbox" ${(boot.site&&boot.site.emailVerificationRequired!==false)?'checked':''} onchange="devToggleEmailVerify(this.checked)"><i></i></span>
       <b>${L('لازم توثيق إيميل عشان التسجيل','Email verification required for signup','Verificación de correo requerida para registrarse')}</b>
     </div>
   </div>
   <div class="dev-card" data-dev-section="turnstile">
     <h2>${icon('shield',18)} ${L('تحقق كلاودفلير للتسجيل','Cloudflare check for signup','Verificación de Cloudflare al registrarse','Verificação do Cloudflare no cadastro','Проверка Cloudflare при регистрации')}
       <span class="grow"></span><span class="dev-status ${!(boot.site&&boot.site.turnstileOff)?'live':''}">${!(boot.site&&boot.site.turnstileOff)?L('شغال','On','Activado','Ativado','Включено'):L('مطفي','Off','Desactivado','Desativado','Выключено')}</span></h2>
     <p>${L('إذا مطفي: التسجيل بدون مربع «التحقق من أنك إنسان».','When off: signup without the “verify you are human” box.','Si está desactivado: registro sin la casilla «verifica que eres humano».','Se desativado: cadastro sem a caixa «verifique que você é humano».','Если выключено: регистрация без галочки «подтвердите, что вы человек».')}</p>
     <div class="dev-row" style="display:flex;align-items:center;gap:12px">
       <span class="dev-switch"><input type="checkbox" ${!(boot.site&&boot.site.turnstileOff)?'checked':''} onchange="devToggleTurnstile(this.checked)"><i></i></span>
       <b>${L('تحقق كلاودفلير','Cloudflare check','Verificación de Cloudflare','Verificação do Cloudflare','Проверка Cloudflare')}</b>
     </div>
   </div>
   <div class="dev-card" data-dev-section="hidecomm">
     <h2>${icon('shield',18)} ${L('إخفاء المجتمعات','Hide communities','Ocultar comunidades')}</h2>
     <p>${L('المجتمع المخفي ما يشوفه إلا المنضمون له، ويختفي عن استكشف والبحث وغير المنضمين.','A hidden community is visible only to its joined members, and disappears from Explore, search and non-members.','Una comunidad oculta solo la ven sus miembros; desaparece de Explorar, búsqueda y no miembros.')}</p>
     ${(d.allCommunities||[]).map(c=>`<div class="dev-row" style="display:flex;align-items:center;gap:12px;padding:8px 0">
       <span class="grow"><b>${esc(c.name)}</b> <span class="muted">${c.members} ${L('عضو','members','miembros')}</span></span>
       <span class="dev-switch"><input type="checkbox" ${c.hidden?'checked':''} onchange="devToggleHideCommunity(${c.id},this.checked)"><i></i></span>
     </div>`).join('')}
   </div>
   <div class="dev-card" data-dev-section="signuprisk">
     <h2>${icon('shield',18)} ${L('حماية الحسابات الوهمية','Fake-account protection','Protección contra cuentas falsas')}
       <span class="grow"></span><span class="dev-status ${(boot.site&&boot.site.signupRiskCheck!==false)?'live':''}">${(boot.site&&boot.site.signupRiskCheck!==false)?L('شغالة','On','Activado'):L('مطفية','Off','Apagado')}</span></h2>
     <p>${L('يفحص كل تسجيل جديد ضد قاعدة StopForumSpam (إيميل ويوزر وIP). إذا طلع مشبوه يوصلك تنبيه للمراجعة، بدون حظر تلقائي.','Checks every new signup against StopForumSpam (email, username, IP). Suspicious ones notify you for review, with no automatic ban.','Revisa cada registro nuevo contra StopForumSpam (correo, usuario, IP). Los sospechosos te avisan para revisar, sin baneo automático.')}</p>
     <div class="dev-row" style="display:flex;align-items:center;gap:12px">
       <span class="dev-switch"><input type="checkbox" ${(boot.site&&boot.site.signupRiskCheck!==false)?'checked':''} onchange="devToggleSignupRisk(this.checked)"><i></i></span>
       <b>${L('فحص التسجيلات الجديدة','Check new signups','Revisar registros nuevos')}</b>
     </div>
   </div>

   <div class="dev-card" data-dev-section="fakeads">
     <h2>${icon('announce',18)} ${L('تجربة الإعلانات الوهمية','Fake ads trial','Prueba de anuncios')}
       <span class="grow"></span><span class="dev-status ${appSettings.fakeAdsTest?'live':''}">${appSettings.fakeAdsTest?L('شغالة','On','Activa'):L('مطفية','Off','Apagada')}</span></h2>
     <p>${L('يحط إعلانات وهمية موسومة «إعلان» بأماكن المعاينات المعتمدة عشان تشوف شكلها قبل أدسنس: استكشف بين الأقسام، ترند المجتمع بعد عدة منشورات، نهاية المنشور قبل التعليقات. ما تظهر بالتسجيل ولا الشات ولا داخل تطبيق المتجر أبدًا. ما تظهر للعامة أبدًا — لك ولحساب QA بس، وتظهر لك حتى لو عندك عضوية بلس/R+ (استثناء للتست بس، وبقية أعضاء بلس بلا إعلانات). إعلان واحد بالشاشة، وممنوعة بالخاص واللايف والمشاهدة والصوتية والدخول والإعدادات والإشعارات والمحفظة والتبرع.','Puts fake ads labeled “Ad” in the approved preview spots so you can see them before AdSense: Explore between sections, community Trend after several posts, end of post before comments. Never on signup, in chat, or inside the store app. Never visible to the public — only you and QA, and they show for you even with Plus/R+ (trial-only exception; other Plus members stay ad-free). One ad per screen; never in DMs, live, screening, voice, login, settings, notifications, wallet or donations.','Pone anuncios de prueba en los lugares aprobados. Nunca visibles para el público, solo para ti y QA, y se te muestran incluso con Plus/R+ (solo en la prueba; el resto de Plus sin anuncios).')}</p>
     <div class="dev-row" style="display:flex;align-items:center;gap:12px">
       <span class="dev-switch"><input type="checkbox" id="devFakeAdsOn" ${appSettings.fakeAdsTest?'checked':''} onchange="devToggleFakeAds(this.checked)"><i></i></span>
       <b>${L('الإعلانات الوهمية شغالة عندي','Fake ads on for me','Anuncios de prueba para mí')}</b>
     </div>
   </div>
   <div class="dev-card" data-dev-section="promoanim">
     <h2>${icon('sparkles',18)} ${L('تجربة أنميشن الترقية','Try promotion animation','Probar animación de ascenso')}</h2>
     <p>${L('يشغّل أنميشن قبول الترقية بصوته كما يطلع للعضو عند قبوله، دون تغيير دورك.','Plays the promotion-accept celebration with its sound, exactly as a member sees it on accepting, without changing your role.','Reproduce la celebración de aceptar el ascenso con su sonido, como la ve el miembro, sin cambiar tu rol.')}</p>
     <div class="dev-row"><button class="dev-btn gold" onclick="devTryPromotion('curator')">${L('تجربة منسق','Try Curator','Probar curador')}</button>
     <button class="dev-btn green" onclick="devTryPromotion('leader')">${L('تجربة قائد','Try Leader','Probar líder')}</button></div>
   </div>

   <div class="dev-card" data-dev-section="lvupanim">
     <h2>${icon('trophy',18)} ${L('تجربة أنميشن اللفل','Try level-up animation','Probar animación de nivel')}</h2>
     <p>${L('يشغّل أنميشن دخول لفل جديد بصوته كما يطلع للعضو، دون تغيير شعبيتك أو لفلك.','Plays the new-level celebration with its sound, exactly as a member sees it, without changing your REP or level.','Reproduce la celebración de nuevo nivel con su sonido, como la ve un miembro, sin cambiar tu REP ni nivel.')}</p>
     <div class="dev-row"><button class="dev-btn green" onclick="devTryLevelUp(4)">${L('تجربة لفل 4','Try level 4','Probar nivel 4')}</button>
     <button class="dev-btn gold" onclick="devTryLevelUp(20)">${L('تجربة لفل 20','Try level 20','Probar nivel 20')}</button></div>
   </div>

   <div class="dev-card" data-dev-section="peakparty">
     <h2>${icon('sparkles',18)} ${L('تجربة حفلة الذروة','Try peak party','Probar fiesta pico')}</h2>
     <p>${L('يشغّل احتفال حفلة الذروة كما يطلع للأعضاء أول مرة يوصل المجتمع الرقم (10 أو 25 أو 50 متصلًا بنفس اللحظة) — مرة وحدة بس لكل رقم وما يتكرر. التجربة ما تسجّل رقمًا ولا تعطي شارة.','Plays the peak-party celebration exactly as members see it the first time a community reaches 10, 25 or 50 online at once — once per number, never repeated. The trial records nothing and grants no badge.','Muestra la celebración tal como la ven los miembros la primera vez. La prueba no registra nada.')}</p>
     <p>${L('الشكل المعتمد: الموجة الخضراء — الرقم يعدّ من صفر للرقم بالأخضر وبدون نافذة.','Approved style: the green wave — counter in green, no window.','Estilo aprobado: la ola verde.')}</p>
     <div class="dev-row"><button class="dev-btn green" onclick="devTryPeakParty(10)">${L('تجربة 10','Try 10','Probar 10')}</button>
     <button class="dev-btn green" onclick="devTryPeakParty(25)">${L('تجربة 25','Try 25','Probar 25')}</button>
     <button class="dev-btn green" onclick="devTryPeakParty(50)">${L('تجربة 50','Try 50','Probar 50')}</button></div>
   </div>

   <div class="dev-card" data-dev-section="modnotice">
     <h2>${icon('shield',18)} ${L('تجربة التحذير والضربة','Try warning & strike','Probar advertencia y falta')}</h2>
     <p>${L('يطلع لك مربع التحذير/الضربة بالمنتصف كما يطلع للعضو عند دخوله المجتمع، ويرسل إشعار Push تجريبيًا لجوالك — دون عدّ تحذير أو ضربة ودون كتم.','Shows you the warning/strike box in the middle of the screen exactly as a member sees it on entering the community, and sends a trial Push to your phone — without counting a warning/strike or muting you.','Te muestra el cuadro de advertencia/falta en el centro como lo ve un miembro al entrar, y envía un Push de prueba a tu móvil, sin contar advertencia/falta ni silenciarte.')}</p>
     <div class="dev-row"><button class="dev-btn gold" onclick="devTryModNotice('warning')">⚠️ ${L('تجربة تحذير','Try warning','Probar advertencia')}</button>
     <button class="dev-btn" style="background:#e5484d;color:#fff" onclick="devTryModNotice('strike')">⛔ ${L('تجربة ضربة','Try strike','Probar falta')}</button></div>
   </div>

   <div class="dev-card" data-dev-section="streakfix">
     <h2>${icon('flame',18)} ${L('تجربة تصليح الستريك','Try streak repair','Probar reparación de racha')}</h2>
     <p>${L('يفتح ورقة إصلاح الستريك كما تطلع للعضو عند غيابه 3 أيام، ببيانات تجريبية آمنة: ما ينخصم شيء من رصيدك ولا يتغيّر ستريكك الحقيقي.','Opens the streak-repair sheet exactly as a member who missed 3 days sees it, with safe trial data: nothing is deducted and your real streak is untouched.','Abre la hoja de reparación tal como la ve un miembro que faltó 3 días, con datos de prueba seguros: no se descuenta nada ni cambia tu racha real.')}</p>
     <div class="dev-row"><button class="dev-btn gold" onclick="devTryStreakRepair()">${icon('flame',18)} ${L('تجربة تصليح الستريك','Try streak repair','Probar reparación de racha')}</button></div>
   </div>

   <div class="dev-card" data-dev-section="intros">
     <h2>${icon('sparkles',18)} ${L('تجربة المقدمات','Try intros','Probar intros')}</h2>
     <p>${L('عند فتح التطبيق تطلع مقدمة عشوائيًا بالنسب: الأساسية 55% وتتغير حسب الثيم، سينمائية نيون 10%، البسيطة الأنيقة 10%، الحيوية 10%، الموشن الجريء 10%، دريك 5%، وينحفظ الاختيار للجلسة. الأربع الجديدة بالأزرق الأساسي دائمًا ما تتغير مع الثيم. أي ضغطة أو زر تخطي ينهي المقدمة بتلاشي.','On launch, weighted: classic 55% (theme-adaptive), neon 10%, elegant 10%, lively 10%, bold 10%, Drake 5%, kept for the session. The four new intros are always basic blue.','Al abrir: clásica 55%, neón 10%, elegante 10%, viva 10%, motion 10%, Drake 5%.')}</p>
     <div class="dev-row"><button class="dev-btn gold" onclick="devTryIntro('old')">${L('الأساسية القديمة 55%','Old classic 55%','Clásica 55%')}</button>
     <button class="dev-btn green" onclick="devTryIntro('neon')">${L('سينمائية نيون 10%','Cinematic neon 10%','Neón 10%')}</button>
     <button class="dev-btn green" onclick="devTryIntro('elegant')">${L('البسيطة الأنيقة 10%','Simple elegant 10%','Elegante 10%')}</button></div>
     <div class="dev-row"><button class="dev-btn green" onclick="devTryIntro('lively')">${L('الحيوية 10%','Lively 10%','Viva 10%')}</button>
     <button class="dev-btn green" onclick="devTryIntro('bold')">${L('الموشن جرافيك الجريء 10%','Bold motion 10%','Motion 10%')}</button>
     <button class="dev-btn green" onclick="devTryIntro('drake')">${L('مقدمة دريك 5%','Drake intro 5%','Intro Drake 5%')}</button></div>
   </div>

   <div class="dev-card" data-dev-section="updatescreens">
     <h2>${icon('sparkles',18)} ${L('تجربة شاشات التحديث','Try update screens','Probar pantallas de actualización')}</h2>
     <p>${L('يشغّل شاشة التحديث بملء الشاشة كما تطلع للأعضاء، وهم تطلع لهم وحدة من الثلاث عشوائيًا ومحد يختار. الامتلاء والتجميع والنيون بلون ثيمك. اضغط الشاشة للإغلاق، أو تنقفل وحدها بعد 6 ثوانٍ.','Plays an update screen full-screen exactly as members see it — they get one of the three at random, nobody chooses. Fill, assemble and neon use your theme colour. Tap the screen to close, or it closes itself after 6 seconds.','Muestra una pantalla de actualización a pantalla completa tal como la ven los miembros: les sale una de las tres al azar. Toca para cerrar.')}</p>
     <div class="dev-row"><button class="dev-btn green" onclick="devTryUpdateScreen(0)">${L('الامتلاء','Fill','Relleno')}</button>
     <button class="dev-btn green" onclick="devTryUpdateScreen(1)">${L('التجميع','Assemble','Montaje')}</button>
     <button class="dev-btn green" onclick="devTryUpdateScreen(2)">${L('النيون','Neon','Neón')}</button>
     <button class="dev-btn gold" onclick="devTryUpdateScreen(-1)">${L('عشوائي','Random','Aleatoria')}</button></div>
   </div>


   <div class="dev-card" data-dev-section="installprompt">
     <h2>${icon('sparkles',18)} ${L('تجربة نافذة التثبيت','Try install prompt','Probar instalación')}</h2>
     <p>${L('تشغّل نافذة تثبيت التطبيق على الشاشة الرئيسية كما بالمعاينة، لك وحدك. ظهورها للأعضاء مطفأ وما تطلع لهم.','Plays the home-screen install prompt exactly as previewed, for you only. It is off for members and never shows to them.','Muestra el aviso de instalación solo para ti; está apagado para los miembros.')}</p>
     <div class="dev-row"><button class="dev-btn green" onclick="showInstallPrompt('ios',true)">iPhone</button>
     <button class="dev-btn green" onclick="showInstallPrompt('android',true)">Android</button></div>
   </div>

   <div class="dev-card" data-dev-section="rankgrants">
     <h2>${icon('crown',18)} ${L('الرتب الرسمية','Official ranks','Rangos oficiales','Cargos oficiais','Официальные ранги')}</h2>
     <p>${L('سبعة أشياء تُمنح وتُشال باليوزر: علامة التوثيق الزرقاء بجانب الاسم، وعلامة Ruckus البنفسجية والوردية تحت الصورة، وCoordinator لكل مجتمع رسمي (AR وEN وES) تحت الاسم، ورتبة الدعم الفني (شارة تحت الاسم وخانة طلبات الدعم الخاصة). حد Coordinator مسؤولان لكل مجتمع رسمي، وصلاحياته صلاحيات قائد داخل مجتمعه.','Six marks granted and removed by username: the blue verification check by the name, the purple and pink Ruckus badges under the avatar, and Coordinator for each official forum (AR, EN, ES) under the name. Max two Coordinators per official forum, with leader powers inside it.','Cuatro insignias por usuario: Ruckus bajo el avatar y Coordinator AR, EN y ES. Máximo dos por foro oficial.')}</p>
     ${(()=>{
       const rg=d.rankGrants||{appBadge:[],coordinators:{}};
       const block=(kind,title,holders)=>`
       <div style="border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin:10px 0;background:#fff;color:#111827">
         <b>${title}</b>
         <p style="margin:6px 0">${holders&&holders.length?holders.map(h=>`<span class="chip" style="margin:2px">${esc(h.name)} <span dir="ltr">${esc(h.username)}</span> <button type="button" style="color:#dc2626;font-weight:900" onclick="devRankGrant('${kind}',false,'${esc(h.username)}')">${L('إزالة','Remove','Quitar')}</button></span>`).join(''):L('ما أحد عنده إياها بعد.','Nobody has it yet.','Nadie la tiene aún.')}</p>
         <label>${L('اليوزر','Username','Usuario')}</label>
         <input id="devRankUser-${kind}" dir="ltr" placeholder="@username" autocomplete="off">
         <button class="dev-btn gold" onclick="devRankGrant('${kind}',true)">${L('منح','Grant','Dar')}</button>
       </div>`;
       return block('blue-check',L('علامة التوثيق الزرقاء بجانب الاسم','Blue verification check by the name','Verificación azul'),rg.blueCheck)
        +block('app-badge',L('علامة Ruckus تحت الصورة','Ruckus badge under avatar','Insignia Ruckus'),rg.appBadge)
         +block('app-badge-pink',L('علامة Ruckus الوردية تحت الصورة','Pink Ruckus badge under avatar','Insignia Ruckus rosa'),rg.appBadgePink)
         +block('coordinator-ar','Coordinator AR',(rg.coordinators||{}).ar)
         +block('coordinator-en','Coordinator EN',(rg.coordinators||{}).en)
         +block('coordinator-es','Coordinator ES',(rg.coordinators||{}).es)
         +block('coordinator-pt','Coordinator PT',(rg.coordinators||{}).pt)
         +block('coordinator-ru','Coordinator RU',(rg.coordinators||{}).ru)
         +block('support-team',L('رتبة الدعم الفني','Support team rank','Rango de soporte'),rg.supportTeam);
     })()}
   </div>

   <div class="dev-card" data-dev-section="checkin">
     <h2>${icon('calendar',18)} ${L('الستريك','Streak','Racha','Sequência','Серия')}</h2>
     <p>${L('يرجع زر الحضور الأخضر للعضو اليوم في المجتمع المختار، مع عكس مكافأة اليوم (10 عملات و5 REP) وبقاء سلسلة أمس.','Brings back the green check-in button for the member today in the chosen community, reversing today’s reward (10 coins, 5 REP) and keeping yesterday’s streak.','Devuelve el botón verde de registro hoy en la comunidad elegida, revirtiendo la recompensa de hoy (10 monedas, 5 REP) y conservando la racha de ayer.')}</p>
     <label>${L('بحث عن عضو','Search member','Buscar miembro')}</label>
     <input id="devResetSearch" placeholder="${L('ابحث بالاسم أو اسم المستخدم…','Search by name or username…','Buscar por nombre o usuario…')}" oninput="devFilterUsers('devResetSearch','devResetUser')">
     <label>${L('العضو','Member','Miembro')}</label>
     <select id="devResetUser" data-no-i18n onchange="devResetCommOptions()">${devUserOptions(me.id,false)}</select>
     <label>${L('المجتمع','Community','Comunidad')}</label>
     <select id="devResetComm" data-no-i18n></select>
     <button class="dev-btn green" onclick="devResetCheckin()">${L('رست تسجيل الحضور','Reset check-in','Reiniciar registro')}</button>
   </div>

   <div class="dev-card" data-dev-section="gift">
     <h2>${icon('gift',18)} ${L('إهداء الريالات','Gift riyals','Regalar riales','Presentear riais','Подарить риялы')}</h2>
     <p>${L('تصل العملات للعضو فورًا مع إشعار هدية من المطور وسجل في History عنده، دون خصم من رصيدك.','Coins reach the member instantly with a developer-gift notification and a History entry, with nothing deducted from your balance.','Las monedas llegan al instante con aviso de regalo del desarrollador y registro en su History, sin descontar de tu saldo.')}</p>
     <label>${L('بحث عن عضو','Search member','Buscar miembro')}</label>
     <input id="devGiftSearch" placeholder="${L('ابحث بالاسم أو اسم المستخدم…','Search by name or username…','Buscar por nombre o usuario…')}" oninput="devFilterUsers('devGiftSearch','devGiftUser')">
     <label>${L('العضو','Member','Miembro')}</label>
     <select id="devGiftUser" data-no-i18n>${devUserOptions(null,true)}</select>
     <div class="dev-row"><div><label>${L('المبلغ','Amount','Cantidad')}</label>
       <input id="devGiftAmount" type="number" inputmode="numeric" min="1" step="1" placeholder="500"></div>
     <div><label>${L('رسالة (اختياري)','Message (optional)','Mensaje (opcional)')}</label>
       <input id="devGiftMessage" maxlength="160" placeholder="${L('هدية من المطور','A gift from the developer','Un regalo del desarrollador')}"></div></div>
     <button class="dev-btn gold" onclick="devGiftCoins()">${icon('coins',18)} ${L('إرسال الهدية','Send gift','Enviar regalo')}</button>
   </div>

   <div class="dev-card" data-dev-section="boosts">
     <h2>${icon('sparkles',18)} ${L('إهداء البوستات','Gift boosts to a community','Regalar impulsos')}</h2>
     <p>${L('تزيد مجموع بوستات المجتمع فعليًا دون خصم من رصيدك ودون مساهمة لأي عضو، وتفتح إطارات البوست عند بلوغ عتباتها مع إشعاراتها، وتنحفظ في سجل المطور.','Raises the community boost total for real, with nothing deducted from your balance and no member contribution credited. Boost frames unlock at their thresholds with their notifications, and the gift is recorded in the developer log.','Sube el total de impulsos de verdad, sin descontar de tu saldo ni acreditar a ningún miembro. Los marcos se desbloquean en sus umbrales con avisos, y queda en el registro de desarrollador.')}</p>
     <label>${L('المجتمع','Community','Comunidad')}</label>
     <select id="devBoostComm" data-no-i18n>${(d.communities||[]).map(c=>`<option value="${c.id}" ${c.id===devCid?'selected':''}>${esc(c.name)}${c.archived?' — '+L('مؤرشف','archived','archivado'):''} • ${(c.boosts||0).toLocaleString('en-US')} ${L('بوست','boosts','impulsos')}</option>`).join('')||`<option value="">${L('لا مجتمعات','No communities','Sin comunidades')}</option>`}</select>
     <label>${L('عدد البوستات','Number of boosts','Número de impulsos')}</label>
     <input id="devBoostAmount" type="number" inputmode="numeric" min="1" max="1000000" step="1" placeholder="250">
     <button class="dev-btn gold" onclick="devGiftBoosts()">${icon('sparkles',18)} ${L('إهداء البوستات','Gift boosts','Regalar impulsos')}</button>
     ${(d.boostGifts||[]).length?`<label>${L('آخر إهداءات البوستات','Recent boost gifts','Regalos de impulso recientes')}</label>
     ${(d.boostGifts||[]).map(g=>`<p style="margin:4px 0">${esc(g.communityName)} — <span data-no-i18n>${esc(g.detail)}</span> • ${devAccountDate(g.createdAt)}</p>`).join('')}`:''}
   </div>

   <div class="dev-card" data-dev-section="coins">
     <h2>${icon('coins',18)} ${L('زيادة ريالاتي','Add to my riyals','Añadir a mis riales','Adicionar aos meus riais','Добавить к моим риялам')}</h2>
     <p>${L('نفس أداة محفظتك: أضف أي مبلغ موجب تختاره إلى رصيدك، وتنحفظ الحركة في History.','The same tool as in your wallet: add any positive amount you choose; the entry is saved in History.','La misma herramienta de tu cartera: añade cualquier cantidad positiva; se guarda en History.')}</p>
     <label>${L('المبلغ','Amount','Cantidad')}</label>
     <input id="devMintAmount" type="number" inputmode="numeric" min="1" step="1" placeholder="${L('المبلغ','Amount','Cantidad')}">
     <div class="dev-row"><button class="dev-btn gold" onclick="devMintCoins()">${L('إضافة','Add','Añadir')}</button>
     <button class="dev-btn" style="background:#dc2626;color:#fff" onclick="devZeroCoins()">${icon('coins',18)} ${L('تصفير قروشي','Zero my coins','Poner mis monedas a cero')}</button></div>
     <p>${L('رصيدك الحالي: ','Your current balance: ','Tu saldo actual: ')}<b>${(d.coins??me.coins??0).toLocaleString(locale())}</b> ${L('عملة. تصفير قروشي يخلي رصيدك صفرًا بعد تأكيدك، وتنحفظ الحركة في History.','coins. Zero my coins sets your balance to 0 after your confirmation, and the entry is saved in History.','monedas. Poner a cero deja tu saldo en 0 tras confirmar, y se guarda en History.')}</p>
   </div>

   <div class="dev-card" data-dev-section="popularity">
     <h2>${icon('star',18)} ${L('زيادة شعبية','Add popularity','Añadir popularidad')}</h2>
     <p>${L('تزيد شعبيتك (REP) في المجتمع المختار فورًا ويتحدّث لفلك مباشرة، دون ما تنحسب من حد الكسب اليومي.','Adds to your popularity (REP) in the chosen community instantly and updates your level right away, without counting toward the daily earning cap.','Añade a tu popularidad (REP) en la comunidad elegida al instante y actualiza tu nivel, sin contar para el límite diario.')}</p>
     <label>${L('المجتمع','Community','Comunidad')}</label>
     <select id="devRepComm" data-no-i18n>${(d.roleTrial&&d.roleTrial.memberships||[]).map(m=>`<option value="${m.communityId}" ${m.communityId===devCid?'selected':''}>${esc(m.communityName)} — ${L('شعبيتك','your REP','tu REP')}: ${(m.rep||0).toLocaleString('en-US')} • Lv${m.level||1}</option>`).join('')||`<option value="">${L('لا عضويات','No memberships','Sin membresías')}</option>`}</select>
     <label>${L('مقدار الشعبية','Popularity amount','Cantidad de popularidad')}</label>
     <div class="dev-row">${[10,50,100,500,1000,10000].map(n=>`<button type="button" class="dev-btn ghost" onclick="devRepQuick(${n})">+${n.toLocaleString('en-US')}</button>`).join('')}</div>
     <input id="devRepAmount" type="number" inputmode="numeric" min="1" max="1000000" step="1" placeholder="100" style="margin-top:8px">
     <button class="dev-btn gold" onclick="devAddRep()">${icon('star',18)} ${L('زيادة الشعبية','Add popularity','Añadir popularidad')}</button>
   </div>


   <div class="dev-card" data-dev-section="serverconfig">
     <h2>${icon('settings',18)} ${L('إعدادات السيرفر','Server config','Configuración del servidor')}</h2>
     <p>${L('بنرات وفعاليات الاستكشاف، عرض خصم المتجر، مبالغ جوائز العجلة، ريالات وشعبية الحضور، حدود وأسماء مستويات الأعضاء، شاشة البداية، ثيمات إضافية، المجتمعات المميزة، النصوص والأسئلة الشائعة، وتشغيل/إطفاء الميزات — كلها من هنا دون إصدار تطبيق. عدّل JSON واحفظ؛ القيم الافتراضية هي الحالية.','Explore banners/events, store discount offer, wheel prize amounts, check-in coins/rep, member level thresholds/names, splash, extra themes, featured communities, texts/FAQ and feature flags — all here with no app release. Edit JSON and save; defaults match current behavior.','Todo desde aquí sin nueva versión. Edita el JSON y guarda.')}</p>
     <div style="margin:12px 0">
       <b>${L('مفاتيح اللايف العامة (قاطع طوارئ للتطبيق كله)','Global live switches (app-wide kill switches)','Interruptores globales de directo')}</b>
       <p>${L('ذي فوق إعدادات RCM لكل مجتمع: إقفالها يمنع بدء جلسات جديدة في كل المجتمعات فورًا، والجلسات الجارية تكمل حتى تنتهي. إعداد RCM يبقى خاصًا بمجتمعه.','These sit above each community RCM setting: turning one off blocks new sessions everywhere instantly; running sessions continue. RCM stays per-community.','Están por encima de RCM: bloquean sesiones nuevas en todas partes; las activas continúan.')}</p>
       ${[['live',L('اللايف كله','All live','Todo el directo')],['liveVoice',L('اللايف الصوتي','Voice live','Directo de voz')],['liveScreening',L('غرفة المشاهدة','Screening room','Sala de proyección')],['liveVideo',L('البث المباشر / الفيديو','Live stream / video','Transmisión / video')],['liveScreenShare',L('مشاركة الشاشة','Screen sharing','Compartir pantalla')]].map(([key,label])=>`
       <label style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #ffffff1a">
         <span>${label}</span>
         <input type="checkbox" ${((d.serverConfig||{}).featureFlags||{})[key]!==false?'checked':''}
           onchange="devToggleLiveFeature('${key}',this.checked)">
       </label>`).join('')}
     </div>
     <textarea id="devServerConfig" rows="16" dir="ltr" style="width:100%;font-family:monospace;font-size:12px">${esc(JSON.stringify(d.serverConfig||{},null,1))}</textarea>
     <button class="dev-btn gold" onclick="devSaveServerConfig()">${L('حفظ إعدادات السيرفر','Save server config','Guardar')}</button>
   </div>

   <div class="dev-card" data-dev-section="store">
     <h2>${icon('store',18)} ${L('إعدادات المتجر','Store settings','Ajustes de la tienda')}</h2>
     <p>${L('كل عنصر في مربع وتحته إعداداته: تغيير السعر ينعكس بالمتجر فورًا، الإخفاء المؤقت يخفيه فما يقدر أحد يشتريه ويرجع بزر الإرجاع، والحذف نهائي ما يرجع. من يملك العنصر أو جهّزه يبقى عنده كما هو في كل الحالات ويقدر يجهّزه.','Every item sits in a card with its settings underneath: price changes reflect in the store instantly, temporary hide removes it from sale until restored, and delete is permanent. Owners keep and can equip the item in all cases.','Cada elemento está en una tarjeta con sus ajustes: el precio se refleja al instante, ocultar temporalmente lo retira de la venta hasta restaurarlo, y eliminar es permanente. Los dueños lo conservan y pueden equiparlo siempre.')}</p>
     <div class="dev-store-tabs">${[
       ['frame','image',L('الإطارات','Frames','Marcos')],
       ['bubble','chat',L('الفقاعات','Bubbles','Burbujas')],
       ['set','gift',L('المجموعات','Sets','Conjuntos')],
       ['effect','sparkles',L('التأثيرات','Effects','Efectos')]
     ].map(([id,ic,label])=>`<button type="button" class="dev-store-tab${devStoreTab===id?' on':''}" onclick="devOpenStoreTab('${id}')">${icon(ic,26)}<span>${label}</span></button>`).join('')}</div>

     <div class="dev-store-settings" style="margin:10px 0">
       <b>${L('إضافة قطعة جديدة من السيرفر','Add a new server catalog piece','Añadir pieza del servidor')}</b>
       <span>${L('إطار/فقاعة/اسم/تأثير/مجموعة/حزمة ملصقات/خلفية شات تظهر بالمتجر فورًا دون إصدار تطبيق. الصورة PNG/WebP/GIF حتى 1MB (GIF حتى 3MB)، والإطار 1000×1000 بوسط شفاف.','Frame/bubble/name/effect/set/sticker pack/chat background appears instantly with no app release. Image PNG/WebP/GIF up to 1MB (GIF 3MB); frames 1000×1000 with transparent center.','Aparece al instante sin nueva versión. Imagen hasta 1MB; marcos 1000×1000 con centro transparente.')}</span>
       <select id="devCatKind">
         <option value="frame">${L('إطار','Frame','Marco')}</option>
         <option value="bubble">${L('فقاعة','Bubble','Burbuja')}</option>
         <option value="style">${L('اسم','Name style','Nombre')}</option>
         <option value="effect">${L('تأثير اسم','Name effect','Efecto')}</option>
         <option value="set">${L('مجموعة','Set','Conjunto')}</option>
         <option value="sticker-pack">${L('حزمة ملصقات','Sticker pack','Pack de stickers')}</option>
         <option value="chatbg">${L('خلفية شات','Chat background','Fondo de chat')}</option>
       </select>
       <input id="devCatId" placeholder="frame-new / bubble-new / pack-new / chatbg-new">
       <input id="devCatName" placeholder="${L('الاسم','Name','Nombre')}">
       <input id="devCatPrice" type="number" min="0" max="1000000" step="1" placeholder="${L('السعر بالعملات','Price in coins','Precio')}">
       <input id="devCatDesc" placeholder="${L('الوصف (اختياري)','Description (optional)','Descripción')}">
       <input id="devCatImg" type="file" accept="image/png,image/webp,image/gif,image/jpeg" multiple>
       <div class="dev-store-price-row">
         <label>${L('لون','Color','Color')} <input id="devCatColor" type="color" value="#7c3aed"></label>
         <label>${L('لون ثانٍ','Second','Segundo')} <input id="devCatColor2" type="color" value="#241a52"></label>
         <label>${L('نص','Text','Texto')} <input id="devCatText" type="color" value="#ffffff"></label>
         <label>${L('توهج','Glow','Brillo')} <input id="devCatGlow" type="color" value="#7c3aed"></label>
       </div>
       <input id="devCatSlice" placeholder="${L('حواف فقاعة الصورة: أعلى يمين أسفل يسار (مثال 95 110 150 150)','Bubble image slice: top right bottom left','Corte de burbuja')}">
       <input id="devCatParts" placeholder="${L('أجزاء المجموعة: frame-x,bubble-x,style-x,effect-x','Set parts: frame-x,bubble-x,style-x,effect-x','Partes del conjunto')}">
       <input id="devCatCreator" placeholder="${L('يوزر الصانع (اختياري، 90% له)','Creator username (optional, 90%)','Creador')}">
       <label class="dev-exclusive-row"><b>${L('حصري','Exclusive','Exclusivo')}</b>
         <label class="dev-switch"><input id="devCatFeatured" type="checkbox"><i></i></label></label>
       <button class="dev-btn gold" onclick="devCatalogAdd()">${L('إضافة للكتالوج','Add to catalog','Añadir al catálogo')}</button>
     </div>
     ${devStoreItemsHtml(d)}
   </div>


   <div class="dev-card rk-dev-support rk-dev-danger" data-dev-section="deleterequests">
     <div class="rk-dev-support-head"><img decoding="async" src="/icon-192.png?v=ruckus1" alt="">
       <div class="rk-titles"><h2>${L('طلبات حذف المجتمعات','Community deletion requests','Solicitudes de eliminación de comunidades','Pedidos de exclusão de comunidades','Заявки на удаление сообществ')}</h2>
       <div class="rk-sub">${L('إعدادات المطور','Developer settings','Ajustes de desarrollador')}</div></div></div>
     <div class="rk-dev-support-body">
     <p>${L('طلبات حذف وصلت من وكلاء المجتمعات بعد تأكيد رمز التحقق على إيميلهم. الرد يصل الوكيل إشعارًا وإيميلًا، وبعده تقررون حذف المجتمع أو إبقاءه.','Deletion requests from community agents after email-code confirmation. Your reply reaches the agent by notification and email, then you decide to delete or keep the community.','Solicitudes de agentes tras confirmar el código por correo. Tu respuesta llega como notificación y correo; luego decides eliminar o conservar.','Pedidos de agentes após confirmar o código por e-mail. Sua resposta chega como notificação e e-mail; depois você decide excluir ou manter.','Заявки от агентов после подтверждения кода по почте. Ответ придёт уведомлением и письмом; затем вы решите — удалить или оставить.')}</p>
     ${devDeleteRequestsHtml(d)}
     </div>
   </div>

   <div class="dev-card" data-dev-section="listing">
     <h2>${icon('flag',18)} ${L('المجتمعات المرسلة للإدراج','Communities submitted for listing','Comunidades enviadas para aparecer')}</h2>
     <p>${L('طلبات إدراج المجتمعات في صفحة استكشف. القبول يظهر المجتمع في استكشف فورًا، والرفض لازم معه سبب يوصل وكيل المجتمع وقادته بإشعار.','Requests to list communities on Explore. Accepting shows the community on Explore instantly; rejecting requires a reason that reaches the Agent and Leaders by notification.','Solicitudes para aparecer en Explorar. Aceptar muestra la comunidad al instante; rechazar requiere un motivo que llega al Agente y líderes por notificación.')}</p>
     ${devListingHtml(d)}
   </div>

   <div class="dev-card" data-dev-section="stats">
     <h2>${icon('chart',18)} ${L('إحصائيات الموقع','Site statistics','Estadísticas del sitio')}</h2>
     <p>${L('أرقام حقيقية من الخادم الآن، لك وحدك.','Real numbers from the server right now, for you only.','Números reales del servidor ahora, solo para ti.')}</p>
     ${devStatsHtml(d)}
     <button class="dev-btn blue" onclick="devRefreshStats()">${L('تحديث الإحصائيات','Refresh statistics','Actualizar estadísticas')}</button>
   </div>

   <div class="dev-card" data-dev-section="linkvisits">
     <h2>${icon('eye',18)} ${L('الزيارات','Visits','Visitas','Visitas','Визиты')}</h2>
     <p>${L('كم مرة انفتح رابط الموقع ruckusar.site ومن وين جت الزيارة، لك وحدك. العدّ يبدأ من تفعيل هذي الأيقونة.','How many times the ruckusar.site link was opened and where visits came from, for you only. Counting starts when this tile was added.','Cuántas veces se abrió ruckusar.site y de dónde vinieron las visitas.')}</p>
     ${devLinkVisitsHtml(d)}
     <button class="dev-btn blue" onclick="devRefreshStats()">${L('تحديث الزيارات','Refresh visits','Actualizar visitas')}</button>
   </div>

   <div class="dev-card" data-dev-section="wheel">
     <h2>${icon('wheel',18)} ${L('إعدادات العجلة','Wheel settings','Ajustes de la ruleta')}</h2>
     <p>${L('نسب جوائز عجلة الحظ اليومية. عدّل كل نسبة ولازم المجموع يكون 100٪ بالضبط. النسب ما تظهر للأعضاء أبدًا، لا بالواجهة ولا بأي رد.','Daily lucky-wheel prize odds. Edit each percentage; the total must be exactly 100%. Odds are never shown to members, in the UI or any response.','Probabilidades de la ruleta diaria. Edita cada porcentaje; el total debe ser exactamente 100%. Nunca se muestran a los miembros, ni en la interfaz ni en respuestas.')}</p>
     ${devWheelHtml(d)}
   </div>

   <div class="dev-card" data-dev-section="bots">
     <h2>${icon('users',18)} ${L('البوتات','Bots','Bots')}
       <span class="grow"></span><span class="dev-status ${(d.testBots&&d.testBots.enabled)?'live':''}">${(d.testBots&&d.testBots.enabled)?L('مفعّلة وأونلاين','On and online','Activado y en línea'):(d.testBots&&d.testBots.deleted)?L('محذوفة','Deleted','Eliminado'):L('موقوفة','Paused','Pausado')}</span></h2>
     <p>${L('50 حسابًا موسومًا بوضوح «بوت تجريبي» في مجتمع السعودية والدردشة الرسمية، يظهرون أونلاين ويرسلون رسالة تجريبية متباعدة كل بضع دقائق. لا يتظاهرون بأنهم أشخاص حقيقيون ولا يقدر أحد يسجل دخولهم.','50 clearly labeled test-bot accounts in the Saudi community official chat, shown online and posting one spaced test message every few minutes. They never pretend to be real people and nobody can sign in as them.','50 cuentas claramente marcadas como bots de prueba en el chat oficial de la comunidad saudí, en línea y publicando un mensaje de prueba cada pocos minutos. Nunca fingen ser personas reales y nadie puede entrar como ellos.')}</p>
     <p>${L('العدد الحالي: ','Current count: ','Cantidad actual: ')}<b>${(d.testBots&&d.testBots.count)||0}</b> • ${esc((d.testBots&&d.testBots.communityName)||'')} • ${esc((d.testBots&&d.testBots.roomName)||'')} • ${L('رسائلهم: ','Their messages: ','Sus mensajes: ')}<b>${(d.testBots&&d.testBots.messages)||0}</b></p>
     <div class="dev-row">
       ${(d.testBots&&d.testBots.enabled)
         ?`<button class="dev-btn ghost" onclick="devTestBots('pause')">${L('إيقافهم (أوفلاين)','Pause (offline)','Pausar (sin conexión)')}</button>`
         :`<button class="dev-btn green" onclick="devTestBots('${(d.testBots&&d.testBots.deleted)?'restore':'resume'}')">${(d.testBots&&d.testBots.deleted)?L('استعادتهم','Restore them','Restaurarlos'):L('تشغيلهم','Resume','Reanudar')}</button>`}
       ${!(d.testBots&&d.testBots.deleted)?`<button class="dev-btn red" onclick="devTestBots('delete')">${L('حذفهم نهائيًا','Delete permanently','Eliminar para siempre')}</button>`:''}
     </div>
   </div>

   <div class="dev-card" data-dev-section="announce">
     <h2>${icon('announce',18)} ${L('الإعلان العام','Global announcement','Anuncio global')}
       <span class="grow"></span><span class="dev-status ${(site.announcement&&site.announcement.enabled)?'live':''}">${(site.announcement&&site.announcement.enabled)?L('شغال الآن','On now','Activado ahora','Ativado agora','Включено сейчас'):L('مطفي','Off','Apagado')}</span></h2>
     <p>${L('نافذة مربعة تظهر للقسم اللي تختاره أول ما يخشون التطبيق بعد شاشة البداية، مرة واحدة لكل نسخة إعلان، وتظهر في الإشعارات الرسمية. العنوان + رابط منشور أو نص، واحد منهم. لك وحدك.','A square window shown to the section you pick on entry after the splash, once per announcement version, and listed in official notifications. Title + a post link or text, one of them. Owner only.','Ventana cuadrada para la sección que elijas al entrar, tras la pantalla inicial, una vez por versión del anuncio, y en notificaciones oficiales. Título + enlace o texto, uno de ellos. Solo para ti.','Janela quadrada para a seção que você escolher ao entrar, após a tela inicial, uma vez por versão do anúncio, e nas notificações oficiais. Título + link ou texto, um deles. Só para você.','Квадратное окно для выбранного раздела при входе после заставки, один раз на версию объявления, и в официальных уведомлениях. Заголовок + ссылка или текст, что-то одно. Только для вас.')}</p>
     <input id="devAnnTitle" maxlength="120" data-no-i18n placeholder="${L('عنوان الإعلان…','Announcement title…','Título del anuncio…','Título do anúncio…','Заголовок объявления…')}" value="${esc((site.announcement&&site.announcement.title)||'')}" style="width:100%;box-sizing:border-box;margin-bottom:8px">
     <label style="display:block;margin-bottom:8px">${L('يوصل لمين؟','Who receives it?','¿Quién lo recibe?','Quem recebe?','Кто получит?')}
     <select id="devAnnSection" style="width:100%;box-sizing:border-box;margin-top:4px">
       ${[['all',L('الكل','Everyone','Todos','Todos','Все')],['ar',L('القسم العربي','Arabic section','Sección árabe','Seção árabe','Арабский раздел')],['en',L('القسم الإنجليزي','English section','Sección inglesa','Seção inglesa','Английский раздел')],['es',L('القسم الإسباني','Spanish section','Sección española','Seção espanhola','Испанский раздел')],['pt',L('القسم البرتغالي','Portuguese section','Sección portuguesa','Seção portuguesa','Португальский раздел')],['ru',L('القسم الروسي','Russian section','Sección rusa','Seção russa','Русский раздел')]].map(([v,t])=>`<option value="${v}"${((site.announcement&&site.announcement.section)||'all')===v?' selected':''}>${t}</option>`).join('')}
     </select></label>
     <input id="devAnnLink" maxlength="240" dir="ltr" data-no-i18n placeholder="${L('رابط منشور… مثال /s/p123','Post link… e.g. /s/p123','Enlace de publicación… ej. /s/p123','Link de publicação… ex. /s/p123','Ссылка на пост… напр. /s/p123')}" value="${esc((site.announcement&&site.announcement.link)||'')}" style="width:100%;box-sizing:border-box;margin-bottom:8px;text-align:left">
     <textarea id="devAnnText" rows="3" maxlength="500" data-no-i18n placeholder="${L('أو اكتب نص الإعلان…','Or write the announcement text…','O escribe el texto del anuncio…','Ou escreva o texto do anúncio…','Или напишите текст объявления…')}">${esc((site.announcement&&site.announcement.text)||'')}</textarea>
     <div class="dev-row"><button class="dev-btn blue" id="devAnnPublish" onclick="devPublishAnnouncement(this)">${L('حفظ الإعلان','Save announcement','Guardar anuncio')}</button>
     <button class="dev-btn ghost" id="devAnnClear" onclick="devClearAnnouncement(this)">${L('إيقاف الإعلان','Stop announcement','Detener anuncio')}</button></div>
   </div>

   <div class="dev-card" data-dev-section="emailtest">
     <h2>${icon('send',18)} ${L('اختبار إرسال الإيميل','Email send test','Prueba de envío de correo')}</h2>
     <p>${L('يرسل رسالة اختبار Brevo لإيميلك أنت فقط، ويعرض نتيجة Brevo أو خطأه بالضبط (حالة ورمز ورسالة) عشان نعرف ليش رموز التوثيق ما توصل.','Sends a Brevo test email to your own address only and shows Brevo\'s exact result or error (status, code, message) so we can see why verification codes are not arriving.','Envía un correo de prueba de Brevo solo a tu dirección y muestra el resultado o error exacto (estado, código, mensaje) para saber por qué no llegan los códigos.','Envia um e-mail de teste do Brevo só para você e mostra o resultado ou erro exato (status, código, mensagem) para sabermos por que os códigos não chegam.','Отправляет тестовое письмо Brevo только на вашу почту и показывает точный результат или ошибку (статус, код, сообщение), чтобы понять, почему коды не приходят.')}</p>
     <p id="devEmailDiag">${devEmailDiagText(d.emailDiag)}</p>
     <button class="dev-btn gold" onclick="devEmailTest()">${icon('send',18)} ${L('أرسل رسالة اختبار لإيميلي','Send a test email to me','Enviarme un correo de prueba')}</button>
   </div>

   <div class="dev-card rk-dev-support" data-dev-section="support">
     <div class="rk-dev-support-head"><img decoding="async" src="/icon-192.png?v=ruckus1" alt="">
       <div class="rk-titles"><h2>${L('البلاغات','Reports','Reportes')}</h2>
       <div class="rk-sub">${L('إعدادات المطور','Developer settings','Ajustes de desarrollador')}</div></div></div>
     <div class="rk-dev-support-body">
     <p>${L('رسائل صفحة التواصل والبلاغات. الرد يصل صاحبها بالإيميل وداخل التطبيق، وتتغير حالتها عنده.','Messages from the Contact & reports page. Your reply reaches the sender by email and inside the app, and their status updates.','Mensajes de contacto y reportes. Tu respuesta llega por correo y en la app.')}</p>
     ${devSupportHtml(d)}
     </div>
   </div>


   <div class="dev-card rk-dev-support rk-dev-danger" data-dev-section="trash">
     <div class="rk-dev-support-head"><img decoding="async" src="/icon-192.png?v=ruckus1" alt="">
       <div class="rk-titles"><h2>${L('سلة المحذوفات','Trash bin','Papelera','Lixeira','Корзина')}</h2>
       <div class="rk-sub">${L('إعدادات المطور','Developer settings','Ajustes de desarrollador')}</div></div></div>
     <div class="rk-dev-support-body">
     <p>${L('المجتمعات والغرف والمنشورات المحذوفة تبقى هنا 30 يوم. الاسترجاع يرجعها مثل ما كانت، والحذف النهائي يمسحها للأبد.','Deleted communities, rooms, and posts stay here for 30 days. Restore brings them back as they were; permanent deletion erases them forever.','Las comunidades, salas y publicaciones eliminadas quedan aquí 30 días. Restaurar las devuelve como estaban; eliminar para siempre las borra.','Comunidades, salas e publicações excluídas ficam aqui por 30 dias. Restaurar traz de volta como estavam; excluir para sempre apaga.','Удалённые сообщества, комнаты и посты хранятся здесь 30 дней. Восстановление вернёт как было; окончательное удаление сотрёт навсегда.')}</p>
     ${devTrashHtml(d)}
     <div style="margin-top:16px;border-top:1px solid #fecaca;padding-top:14px">
       <b>${L('استرجاع مجتمع من النسخة الاحتياطية','Restore a community from backup','Restaurar una comunidad desde la copia','Restaurar uma comunidade do backup','Восстановить сообщество из резервной копии')}</b>
       <p>${L('يرجع الأعضاء واللفل والرتب والغرف والرسائل والمنشورات من آخر نسخة احتياطية يومية فيها المجتمع. اكتب آيدي المجتمع أو رابطه.','Restores members, levels, roles, rooms, messages, and posts from the latest daily backup containing the community. Enter the community ID.','Restaura miembros, niveles, rangos, salas, mensajes y publicaciones desde la última copia diaria con la comunidad. Escribe el ID o enlace.','Restaura membros, níveis, cargos, salas, mensagens e publicações do último backup diário com a comunidade. Digite o ID ou link.','Восстанавливает участников, уровни, ранги, комнаты, сообщения и посты из последней ежедневной копии с сообществом. Введите ID или ссылку.')}</p>
       <div class="dev-row" style="gap:8px">
         <input id="devBackupCid" inputmode="numeric" placeholder="${L('آيدي المجتمع أو رابطه','Community ID or link','ID o enlace de la comunidad','ID ou link da comunidade','ID или ссылка сообщества')}" style="flex:1;padding:12px">
         <button class="dev-btn red" onclick="devBackupRestore()">${L('استرجاع من النسخة','Restore from backup','Restaurar desde la copia','Restaurar do backup','Восстановить из копии')}</button>
       </div>
     </div>
     </div>
   </div>

   <div class="dev-card rk-dev-support" data-dev-section="boostcomm">
     <div class="rk-dev-support-head"><img decoding="async" src="/icon-192.png?v=ruckus1" alt="">
       <div class="rk-titles"><h2>${L('تعزيز المجتمعات','Boost communities','Potenciar comunidades','Impulsionar comunidades','Продвижение сообществ')}</h2>
       <div class="rk-sub">${L('إعدادات المطور','Developer settings','Ajustes de desarrollador','Configurações do desenvolvedor','Настройки разработчика')}</div></div></div>
     <div class="rk-dev-support-body">
     ${devSupportHtml(d,'boostcomm')}
     </div>
   </div>

   <div class="dev-card rk-dev-support" data-dev-section="officialemail">
     <div class="rk-dev-support-head"><img decoding="async" src="/icon-192.png?v=ruckus1" alt="">
       <div class="rk-titles"><h2>${L('إيميلات رسمية','Official emails','Correos oficiales')}</h2>
       <div class="rk-sub">${L('إعدادات المطور','Developer settings','Ajustes de desarrollador')}</div></div></div>
     <div class="rk-dev-support-body">
     ${devOfficialHtml(d)}
     </div>
   </div>

   <div class="dev-card rk-dev-support" data-dev-section="teamar">
     <div class="rk-dev-support-head"><img decoding="async" src="/icon-192.png?v=ruckus1" alt="">
       <div class="rk-titles"><h2>${L('تقديمات الفريق العربي','Arabic team applications','Solicitudes del equipo árabe')}</h2>
       <div class="rk-sub">ruckusar.site/team-ar</div></div></div>
     <div class="rk-dev-support-body">
     ${(d.teamApplications||[]).length?(d.teamApplications||[]).map(a=>`<div style="border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin:10px 0;background:#fff;color:#111827">
       <b dir="ltr">${esc(a.email)}</b>${a.user?` <span class="muted">${esc(a.user.name||'')} @${esc(a.user.username||'')}</span>`:''}
       <div class="muted" style="font-size:12px">${new Date(a.updatedAt||a.createdAt).toLocaleString(locale(),{dateStyle:'medium',timeStyle:'short'})}</div>
       <p style="white-space:pre-wrap;margin:8px 0 0">${esc(a.message||'')}</p>
       ${a.repliedAt?`<span class="chip" style="background:#dcfce7;color:#166534;margin-top:10px;display:inline-block">✓ ${L('تم الرد','Replied','Respondido')}</span>`:`<button class="dev-btn green" style="margin-top:10px" onclick="devTeamReply('${encodeURIComponent(a.email)}','${encodeURIComponent((a.user&&a.user.name)||'')}')">${L('رد بالإيميل','Reply by email','Responder por correo')}</button>`}</div>`).join('')
      :`<p>${L('ما وصلت تقديمات بعد.','No applications yet.','Aún no hay solicitudes.')}</p>`}
     </div>
   </div>


   <div class="dev-card rk-dev-support" data-dev-section="betafeedback">
     <div class="rk-dev-support-head"><img decoding="async" src="/icon-192.png?v=ruckus1" alt="">
       <div class="rk-titles"><h2>${L('آراء النسخة التجريبية','Beta feedback','Opiniones beta')}</h2>
       <div class="rk-sub">ruckusar.site/beta</div></div></div>
     <div class="rk-dev-support-body">
     ${(d.betaFeedback||[]).length?`<p>${L('وصل','Received','Recibido')} <b>${(d.betaFeedback||[]).length}</b> ${L('رأي، ومتوسط التقييم','opinions, average rating','opiniones, nota media')} <b>${(((d.betaFeedback||[]).filter(f=>f.rating>0).reduce((a,f)=>a+f.rating,0)/Math.max(1,(d.betaFeedback||[]).filter(f=>f.rating>0).length))||0).toFixed(1)}</b> ⭐</p>`+(d.betaFeedback||[]).map(f=>`<div style="border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin:10px 0;background:#fff;color:#111827">
       <b>${esc(f.user?f.user.name:(f.name||L('زائر','Guest','Invitado','Visitante','Гость')))}</b>${f.user?` <span class="muted">@${esc(f.user.username||'')}</span>`:''}
       <span style="color:#f59e0b;letter-spacing:2px">${'★'.repeat(Math.max(0,Math.min(5,f.rating||0)))}${'☆'.repeat(5-Math.max(0,Math.min(5,f.rating||0)))}</span>
       <div class="muted" style="font-size:12px">${new Date(f.createdAt).toLocaleString(locale(),{dateStyle:'medium',timeStyle:'short'})}</div>
       <p style="white-space:pre-wrap;margin:8px 0 0">${esc(f.message||'')}</p></div>`).join('')
      :`<p>${L('ما وصلت آراء بعد. شارك رابط ruckusar.site/beta وبتظهر آراؤهم هنا.','No feedback yet. Share ruckusar.site/beta and opinions will appear here.','Aún no hay opiniones. Comparte ruckusar.site/beta y aparecerán aquí.')}</p>`}
     </div>
   </div>



   <div class="dev-card" data-dev-section="pagespeed">
     <h2>${icon('chart',18)} ${L('سرعة الموقع','Site speed','Velocidad del sitio')}</h2>
     <p>${L('فحص PageSpeed Insights لسرعة الموقع على الجوال من قوقل. يأخذ نحو دقيقة.','Google PageSpeed Insights check of the site speed on mobile. Takes about a minute.','Comprobación PageSpeed Insights de Google de la velocidad móvil. Tarda un minuto.')}</p>
     <div class="dev-row">
       <button class="dev-btn green" onclick="devRunPageSpeed(this)">${L('افحص السرعة الحين','Check speed now','Comprobar velocidad ahora')}</button>
       <button class="dev-btn ghost" onclick="window.open('https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fruckusar.site%2F&form_factor=mobile','_blank')">${L('التقرير الكامل','Full report','Informe completo')}</button>
     </div>
     <div id="devPageSpeedResult" style="margin-top:12px"></div>
   </div>

   <div class="dev-card rk-dev-support" data-dev-section="contentmod">
     <div class="rk-dev-support-head"><img decoding="async" src="/icon-192.png?v=ruckus1" alt="">
       <div class="rk-titles"><h2>${L('المخالفات','Violations','Infracciones','Violações','Нарушения')}</h2>
       <div class="rk-sub">OpenAI Moderation</div></div>
       <span class="grow"></span><span class="dev-status ${(d.contentModeration&&d.contentModeration.enabled)?'live':''}">${(d.contentModeration&&d.contentModeration.enabled)?L('شغال','On','Activado'):L('مطفي — ما فيه مفتاح','Off — no key','Apagado — sin clave')}</span></div>
     <div class="rk-dev-support-body">
     <p>${L('يفحص المنشورات والتعليقات ورسائل الغرف العامة والحائط (نص وصور) بعد نشرها، وإذا علّم على محتوى يوصلك تنبيه ويظهر هنا للمراجعة. ما فيه حظر أو حذف أو إخفاء تلقائي — القرار لك. الخاص والقروبات الخاصة وصور العرض مرة واحدة ما تنفحص.','Checks posts, comments, public room messages and wall comments (text and images) after publishing; flagged content notifies you and lands here for review. No automatic ban, delete or hide — you decide. DMs, private groups and view-once media are not scanned.','Revisa publicaciones, comentarios, mensajes de salas públicas y muro (texto e imágenes) tras publicar; lo marcado te avisa y llega aquí para revisar. Sin baneo, borrado ni ocultación automática: tú decides. No se revisan privados, grupos privados ni contenido de una vista.')}</p>
     ${(()=>{const cm=d.contentModeration||{},alerts=cm.alerts||[];
       const kindLabel=k=>({'post':L('منشور','Post','Publicación','Publicação','Пост'),'comment':L('تعليق','Comment','Comentario','Comentário','Комментарий'),
         'room-message':L('رسالة غرفة','Room message','Mensaje de sala','Mensagem da sala','Сообщение комнаты'),'message':L('رسالة','Message','Mensaje','Mensagem','Сообщение'),'wall':L('حائط','Wall','Muro','Mural','Стена')}[k]||k);
       /* Sections: messages / images / posts / comments+wall. Images overlap
          the others on purpose — a flagged photo shows under صور and under
          its own kind too. */
       const sections=[
         ['all',L('الكل','All','Todo','Tudo','Все'),()=>true],
         ['messages',L('رسايل','Messages','Mensajes','Mensagens','Сообщения'),a=>a.kind==='room-message'||a.kind==='message'],
         ['images',L('صور','Images','Imágenes','Imagens','Фото'),a=>!!a.hasImage],
         ['posts',L('منشورات','Posts','Publicaciones','Publicações','Посты'),a=>a.kind==='post'],
         ['comments',L('تعليقات وحائط','Comments & wall','Comentarios y muro','Comentários e mural','Комментарии и стена'),a=>a.kind==='comment'||a.kind==='wall']];
       if(!sections.some(x=>x[0]===devModTab))devModTab='all';
       const tabs=`<div style="display:flex;gap:6px;overflow-x:auto;padding:4px 0 10px;scrollbar-width:none">`+sections.map(([id,label,match])=>{
         const pend=alerts.filter(a=>a.status==='pending'&&match(a)).length;
         const on=devModTab===id;
         return `<button type="button" onclick="devSetModTab('${id}')" style="flex:none;border-radius:8px;padding:8px 14px;font-weight:900;font-size:13px;cursor:pointer;border:1px solid ${on?'#7c3aed':'#c4b5fd'};background:${on?'#7c3aed':'#fff'};color:${on?'#fff':'#4c1d95'}">${label}${pend?` <span style="background:#f59e0b;color:#111827;border-radius:8px;padding:1px 7px;font-size:11px">${pend}</span>`:''}</button>`;}).join('')+`</div>`;
       if(!alerts.length)return tabs+`<p>${L('ما فيه تنبيهات فحص بعد.','No moderation alerts yet.','Aún no hay alertas de moderación.','Ainda não há alertas de moderação.','Пока нет оповещений модерации.')}</p>`;
       const match=(sections.find(x=>x[0]===devModTab)||sections[0])[2];
       const shown=alerts.filter(match);
       if(!shown.length)return tabs+`<p>${L('ما فيه مخالفات في هذا القسم.','No violations in this section.','No hay infracciones en esta sección.','Não há violações nesta seção.','В этом разделе нарушений нет.')}</p>`;
       return tabs+`<p>${L('بانتظار المراجعة','Pending review','Esperando revisión','Esperando revisão','Ожидает проверки')}: <b>${shown.filter(a=>a.status==='pending').length}</b></p>`+shown.map(a=>`
       <div style="border:1px solid ${a.status==='pending'?'#f59e0b':'#e5e7eb'};border-radius:8px;padding:12px;margin:10px 0;background:#fff;color:#111827">
         <div class="row" style="align-items:center;gap:8px;flex-wrap:wrap">
           <b>${kindLabel(a.kind)}</b>
           <span class="chip" style="background:${a.status==='pending'?'#fef3c7':'#dcfce7'};color:#111827">${a.status==='pending'?L('بانتظار المراجعة','Pending','Esperando revisión'):L('تمت مراجعته','Reviewed','Revisado')}</span>
           ${a.hasImage?`<span class="chip">${L('فيه صورة','Has image','Tiene imagen')}</span>`:''}
           <span class="muted" style="font-size:12px">${new Date(a.createdAt).toLocaleString(locale(),{dateStyle:'medium',timeStyle:'short'})}</span>
         </div>
         <div class="muted" style="font-size:12px;margin-top:4px">${esc(a.author?a.author.name:'')}${a.author&&a.author.username?' @'+esc(a.author.username):''}${a.communityName?' • '+esc(a.communityName):''}${a.context?' • '+esc(a.context):''}</div>
         <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">${(a.categories||[]).map(c=>`<span class="chip" style="background:#fee2e2;color:#991b1b">${esc(c.label)} ${Math.round((c.score||0)*100)}٪</span>`).join('')}</div>
         <p style="white-space:pre-wrap;margin:8px 0 0;overflow-wrap:anywhere">${esc(a.excerpt||'')}</p>
         <div class="dev-row" style="margin-top:10px">
           ${a.link?`<button type="button" class="dev-btn ghost" onclick="devOpenContentModTarget(${jsArg(a.link)},${a.communityId||0},this)">${L('فتح المحتوى','Open content','Abrir contenido','Abrir conteúdo','Открыть контент')}</button>`:''}
           ${a.status==='pending'
             ?`<button class="dev-btn green" onclick="devReviewContentMod(${a.id},'reviewed')">${L('تمت المراجعة','Mark reviewed','Marcar revisado')}</button>`
             :`<button class="dev-btn ghost" onclick="devReviewContentMod(${a.id},'pending')">${L('إعادة فتح','Reopen','Reabrir')}</button>`}
         </div>
       </div>`).join('');})()}
     </div>
   </div>

   <div class="dev-card" data-dev-section="gumroadtest">
     <h2>${L('تجربة الدفع','Payment test','Prueba de pago','Teste de pagamento','Тест оплаты')}</h2>
     <p>${L('منتج تجربة بـ0 ريال يعطي عملة وحدة للحساب اللي ينكتب يوزره عند الدفع، عشان نتأكد إن التوصيل شغال.','A 0-riyal test product that gives one coin to the account whose username is entered at checkout, to verify delivery works.','Un producto de prueba de 0 riales que da una moneda a la cuenta cuyo usuario se escriba al pagar, para verificar la entrega.','Um produto de teste de 0 riais que dá uma moeda à conta cujo usuário for digitado no pagamento, para confirmar a entrega.','Тестовый товар за 0 риялов: даёт одну монету аккаунту, чей юзернейм указан при оплате, чтобы проверить доставку.')}</p>
     ${isNativeAndroidApp()?'':`<button class="btn gold" style="width:100%;border-radius:8px;padding:14px" onclick="window.open('https://ruckusar.gumroad.com/l/gsmkwo?wanted=true&price=0'+(me&&me.email?'&email='+encodeURIComponent(me.email):''),'_blank')">${L('ابدأ التجربة — 0 ريال','Start the test — 0 riyals','Iniciar la prueba — 0 riales','Iniciar o teste — 0 riais','Начать тест — 0 риялов')}</button>`}
   </div>

   <div class="dev-card danger" data-dev-section="maintenance">
     <h2>${icon('tools',18)} ${L('الصيانة','Maintenance','Mantenimiento','Manutenção','Обслуживание')}
       <span class="grow"></span><span class="dev-status ${site.maintenance.enabled?'on':''}">${site.maintenance.enabled?L('مفعّلة','On','Activado'):L('مطفأة','Off','Apagado')}</span></h2>
     <p>${L('عند التفعيل يشوف كل من عداك صفحة صيانة بشعار Saudimino ورسالتك، وما يقدر يتصفح أو يسجل دخول. أنت تقدر تدخل وتوقفها من هنا.','When on, everyone except you sees a maintenance page with the Saudimino logo and your message, and cannot browse or sign in. You can still enter and switch it off here.','Al activarlo, todos menos tú ven una página de mantenimiento con el logo Saudimino y tu mensaje, sin poder navegar ni entrar. Tú sí puedes entrar y apagarlo aquí.')}</p>
     <label class="dev-switch-row" style="cursor:pointer;padding:8px 0">
       <span class="dev-switch"><input type="checkbox" id="devMaintOn" ${site.maintenance.enabled?'checked':''} onchange="devToggleMaintenance(this)"><i></i></span>
       <b>${L('تفعيل الصيانة','Enable maintenance','Activar mantenimiento')}</b>
       <span class="muted" style="font-size:calc(12px*var(--fs,1))">${L('(يُحفظ فورًا عند الضغط)','(saves instantly on tap)','(se guarda al instante al tocar)')}</span></label>
     <label>${L('شاشة الصيانة اللي تظهر للزوار','Maintenance screen visitors see','Pantalla de mantenimiento que ven los visitantes')}</label>
    <div class="dev-row" role="radiogroup" aria-label="${L('شاشة الصيانة','Maintenance screen','Pantalla de mantenimiento')}">
      <label class="dev-btn ${site.maintenance.screen!=='v2'?'green':''}" style="display:flex;align-items:center;gap:7px;cursor:pointer"><input type="radio" name="devMaintScreen" value="v1" ${site.maintenance.screen!=='v2'?'checked':''} style="width:auto;margin:0">${L('الأولى — البنفسجية بملصقاتك','First — purple with your stickers','Primera — morada con tus stickers')}</label>
      <label class="dev-btn ${site.maintenance.screen==='v2'?'green':''}" style="display:flex;align-items:center;gap:7px;cursor:pointer"><input type="radio" name="devMaintScreen" value="v2" ${site.maintenance.screen==='v2'?'checked':''} style="width:auto;margin:0">${L('الثانية — الأخضر المزرق بجوجو وصورك','Second — teal with Jojo and your photos','Segunda — verde azulado con Jojo y tus fotos')}</label>
    </div>
    <label>${L('رسالة الصيانة','Maintenance message','Mensaje de mantenimiento')}</label>
     <textarea id="devMaintMsg" rows="3" maxlength="500" data-no-i18n placeholder="${L('نشتغل على تحسينات سريعة ونرجع لكم قريبًا.','We are making quick improvements and will be back soon.','Estamos haciendo mejoras rápidas y volveremos pronto.')}">${esc(site.maintenance.message||'')}</textarea>
      <button class="dev-btn red" onclick="devSaveMaintenance()">${L('حفظ حالة الصيانة','Save maintenance state','Guardar estado de mantenimiento')}</button>
   </div>
  </div>`;
  devResetCommOptions();devTrialSync();devRenderAccounts();devApplySection();devWheelTotal();
  window.scrollTo(0,0);
}

function devSetModTab(tab){devModTab=tab;renderDeveloperSettings();devOpenSection('contentmod');}
async function devReviewContentMod(id,status){
  try{
    const d=await post('/api/developer/content-moderation-review',{id,status});
    devData=d.developer;renderDeveloperSettings();devOpenSection('contentmod');
  }catch(e){toast(e.message);}
}
/* «فتح المحتوى» on a moderation alert must land on the flagged
   content itself. It used to go through openNotifLink, whose room
   path first renders the community, then My Chats (awaiting
   my-chats + stories), and only then the room — a slow or failed
   step left the tap looking dead on this page, and an unrecognised
   link format fell through silently. Go straight to the target,
   accept every link shape the server has stored (room:/post:/user:
   and the older /#chat// #post/ hashes), derive the community when
   the alert has none, and always say so when it cannot open. */
async function devOpenContentModTarget(link,cid,btn){
  link=String(link||'').trim();cid=+cid||0;
  const label=btn?btn.textContent:'';
  if(btn){btn.disabled=true;btn.textContent=L('جارٍ الفتح…','Opening…','Abriendo…','Abrindo…','Открываем…');}
  try{
    let m;
    if((m=link.match(/^room:(\d+)(?::(\d+))?$/))||(m=link.match(/(?:^|\/)#chat\/(\d+)\/(\d+)$/))){
      const legacy=link.includes('#chat/');
      let roomId=legacy?+m[2]:+m[1],msgId=legacy?0:(+m[2]||0);
      if(!cid&&legacy)cid=+m[1];
      if(!cid){const d=await api('/api/rooms/'+roomId);cid=d.community&&d.community.id;}
      if(!cid)throw new Error(L('المحتوى غير موجود','Content not found','Contenido no encontrado','Conteúdo não encontrado','Контент не найден'));
      await openCommunity(cid,'chats',true);
      await openRoom(roomId,cid,msgId||undefined);
      return;
    }
    if((m=link.match(/^post:(\d+)$/))||(m=link.match(/(?:^|\/)#post\/(\d+)\/(\d+)$/))){
      const legacy=link.includes('#post/');
      const pid=legacy?+m[2]:+m[1];
      if(!cid&&legacy)cid=+m[1];
      if(!cid){const d=await api('/api/posts/'+pid);cid=d.post&&d.post.communityId;}
      if(!cid)throw new Error(L('المحتوى غير موجود','Content not found','Contenido no encontrado','Conteúdo não encontrado','Контент не найден'));
      await openCommunity(cid,'trend',true);
      await openPostPage(pid,cid);
      return;
    }
    if((m=link.match(/^user:(\d+)$/))){
      if(cid)await openMemberProfile(cid,+m[1]);
      else await openGlobalProfile(+m[1]);
      return;
    }
    if(cid){await openCommunity(cid,'trend',true);return;}
    throw new Error(L('هذا البلاغ ما له محتوى ينفتح','This report has no content to open','Este reporte no tiene contenido para abrir','Esta denúncia não tem conteúdo para abrir','У этой жалобы нет контента для открытия'));
  }catch(e){
    toast((e&&e.message)||L('تعذر فتح المحتوى','Could not open the content','No se pudo abrir el contenido','Não foi possível abrir o conteúdo','Не удалось открыть контент'));
    if(btn&&document.contains(btn)){btn.disabled=false;btn.textContent=label;}
  }
}
function devOpenGroup(gi){devGroupPage=gi;devSection=null;devApplySection();window.scrollTo(0,0);}
function devFilterTiles(q){
  q=(q||'').trim().toLowerCase();
  const home=$('#devHome'),results=$('#devSearchResults');
  if(!home||!results)return;
  document.querySelectorAll('[data-dev-group-page]').forEach(el=>el.classList.add('hidden'));
  home.classList.toggle('hidden',!!q);
  results.classList.toggle('hidden',!q);
  if(!q){devApplySection();return;}
  results.querySelectorAll('.dev-row').forEach(t=>{
    t.classList.toggle('hidden',!(t.dataset.devLabel||'').toLowerCase().includes(q));});
}
/* Merged tiles (gifts / security / trials): one tile on the grid opens a
   chooser sheet; every item inside opens its original section or action. */
function devOpenMerged(kind){
  const items={
    security:[['emailverify','shield',L('التوثيق','Verification','Verificación','Verificação','Верификация')],['signuprisk','shield',L('حماية الحسابات','Account protection','Protección de cuentas','Proteção de contas','Защита аккаунтов')],['turnstile','shield',L('تحقق كلاود','Cloud check','Verificación Cloud','Verificação Cloud','Проверка Cloud')]],}[kind]||[];
  const title={security:L('الأمان والتحقق','Security & verification','Seguridad y verificación')}[kind]||'';
  const act=id=>id==='assistant'?'closeSheet();devReplayAssistant()':id==='newstart'?'closeSheet();devReplayNewStart()':`closeSheet();devOpenSection('${id}')`;
  openSheet(`<h3 style="margin:2px 2px 4px">${title}</h3><div class="dev-grid dev-merged-grid">${items.map(([id,ic,label])=>`<button type="button" class="dev-tile" onclick="${act(id)}">${icon(ic,42)}<span>${label}</span></button>`).join('')}</div>`);
}
function devApplySection(){
  const page=document.querySelector('.dev-page');if(page)page.classList.toggle('dev-section-open',!!devSection);
  const grid=$('#devGrid'),back=$('#devSectionBack'),search=$('#devTileSearch');
  if(search)search.classList.toggle('hidden',!!devSection);
  if(grid)grid.classList.toggle('hidden',!!devSection);
  if(back)back.classList.toggle('hidden',!devSection);
  const home=$('#devHome'),results=$('#devSearchResults');
  const q=search?(search.value||'').trim():'';
  if(home)home.classList.toggle('hidden',!!q||devGroupPage!=null);
  if(results)results.classList.toggle('hidden',!q);
  document.querySelectorAll('[data-dev-group-page]').forEach(el=>
    el.classList.toggle('hidden',!!q||+el.dataset.devGroupPage!==devGroupPage));
  document.querySelectorAll('[data-dev-section]').forEach(el=>el.classList.toggle('hidden',el.dataset.devSection!==devSection));
}
function devOpenSection(id){if(id==='announce'&&!(me&&me.isSiteOwner))return;const devOnlyIds=['accounts','rankgrants','hidecomm','announce','checkin','bots','linkvisits','stats','pagespeed','maintenance','emailtest','security','emailverify','signuprisk','turnstile'];if(devOnlyIds.includes(id)&&!(me&&me.isDeveloper))return;devSectionReturn=devGroupPage;devSection=id;devApplySection();window.scrollTo(0,0);}
function devShowGrid(){devSection=null;devGroupPage=null;devSectionReturn=null;const s=$('#devTileSearch');if(s)s.value='';devApplySection();window.scrollTo(0,0);}
function devAccountMethod(a){
  if(a.signupMethod==='google')return{cls:'google',label:'Google'};
  if(a.signupMethod==='email'&&a.googleLinked)return{cls:'linked',label:L('إيميل + قوقل مرتبط','Email + Google linked','Correo + Google vinculado')};
  if(a.signupMethod==='email')return{cls:'',label:L('إيميل','Email','Correo')};
  if(a.googleLinked)return{cls:'linked',label:L('قوقل مرتبط','Google linked','Google vinculado')};
  return{cls:'',label:L('غير معروف','Unknown','Desconocido')};
}
function devAccountDate(ts){
  return ts?new Date(ts).toLocaleString(locale(),{dateStyle:'medium',timeStyle:'short'}):L('غير معروف','Unknown','Desconocido');
}
function devSetAcctFilter(f){devAcctFilter=f;devRenderAccounts();}
function devRenderAccounts(){
  const list=$('#devAcctList'),filters=$('#devAcctFilters');
  if(!list||!filters||!devData)return;
  const accounts=devData.accounts||[];
  const counts=devData.accountCounts||{all:accounts.length,google:0,email:0};
  const defs=[['all',L('الكل','All','Todos'),counts.all],['google','Google',counts.google],['email',L('إيميل','Email','Correo'),counts.email]];
  filters.innerHTML=defs.map(([f,label,n])=>
    `<button class="dev-acct-filter ${devAcctFilter===f?'on':''}" onclick="devSetAcctFilter('${f}')">${label} • ${n}</button>`).join('');
  const q=devAcctQuery.trim().toLowerCase();
  const rows=accounts.filter(a=>{
    if(devAcctFilter==='google'&&!(a.signupMethod==='google'||a.googleLinked))return false;
    if(devAcctFilter==='email'&&a.signupMethod!=='email')return false;
    if(q&&!((a.name+' '+(a.username||'')+' '+(a.email||'')).toLowerCase().includes(q)))return false;
    return true;
  });
  list.innerHTML=rows.length?rows.map(a=>{
    const m=devAccountMethod(a);
    return `<div class="dev-acct">${avatar(a,42)}
     <div class="dev-acct-main">
      <div class="dev-acct-name"><span data-no-i18n>${esc(a.name)}</span>
       <span class="dev-acct-method ${m.cls}">${m.label}</span>
       ${a.isMe?`<span class="dev-acct-method" style="background:#f5d90a;color:#3a2a00">${L('حسابي','My account','Mi cuenta')}</span>`:''}</div>
      <div class="dev-acct-sub"><span dir="ltr" data-no-i18n>${esc(a.username||'')}</span> • <span dir="ltr" data-no-i18n>${esc(a.email||'—')}</span></div>
      <div class="dev-acct-sub">${L('أنشئ','Created','Creado')}: ${devAccountDate(a.createdAt)} • ${L('آخر دخول','Last login','Último acceso')}: ${devAccountDate(a.lastLoginAt)}${a.googleLinked&&a.signupMethod!=='google'?` • ${L('ربط قوقل','Google linked','Google vinculado')}: ${devAccountDate(a.googleLinkedAt)}`:''}</div>
      <div class="dev-acct-sub">${L('الجهاز','Device','Dispositivo')}: ${a.lastDevice&&a.lastDevice.label?esc(a.lastDevice.label):L('غير مسجل بعد','Not recorded yet','Aún no registrado')}${a.signupDevice&&a.signupDevice.label&&(!a.lastDevice||a.signupDevice.label!==a.lastDevice.label)?` • ${L('جهاز التسجيل','Signup device','Dispositivo de registro')}: ${esc(a.signupDevice.label)}`:''}</div>
     </div></div>`;
  }).join(''):`<div class="dev-acct-empty">${L('لا حسابات مطابقة','No matching accounts','Sin cuentas coincidentes')}</div>`;
}
function devSelectedName(selectId){
  const sel=$('#'+selectId);return sel&&sel.selectedOptions[0]?sel.selectedOptions[0].textContent:'';
}

function devTrialMembership(){
  const cid=+($('#devTrialComm')||{}).value;
  return ((devData&&devData.roleTrial&&devData.roleTrial.memberships)||[]).find(m=>m.communityId===cid)||null;
}
function devTrialSync(){
  const m=devTrialMembership(),note=$('#devTrialNote'),restore=$('#devTrialRestore'),roleSel=$('#devTrialRole');
  if(!m){if(note)note.textContent='';if(restore)restore.disabled=true;return;}
  if(roleSel)roleSel.value=m.role;
  if(restore)restore.disabled=!m.trial;
  if(note)note.innerHTML=m.trial
    ?L('تجربة نشطة: دورك الحالي ','Trial active: your current role is ','Prueba activa: tu rol actual es ')+'<b>'+roleLabel(m.role)+'</b>'+L(' ودورك الأصلي المحفوظ ',' and your saved original role is ',' y tu rol original guardado es ')+'<b>'+roleLabel(m.originalRole)+'</b>.'
    :L('دورك الحالي في هذا المجتمع: ','Your current role in this community: ','Tu rol actual en esta comunidad: ')+'<b>'+roleLabel(m.role)+'</b>.';
}
function devStatsHtml(d){
  const st=d.stats;if(!st)return `<p>${L('لا إحصائيات بعد.','No statistics yet.','Aún no hay estadísticas.')}</p>`;
  const cards=[['users',st.accounts,L('الحسابات','Accounts','Cuentas')],
    ['home',st.communities,L('المجتمعات','Communities','Comunidades')],
    ['note',st.postsToday,L('منشورات اليوم','Posts today','Publicaciones de hoy')],
    ['chat',st.messagesToday,L('رسائل اليوم','Messages today','Mensajes de hoy')],
    ['users',st.onlineNow,L('المتصلون الآن','Online now','En línea ahora')],
    ['sparkles',st.plusSubs,L('اشتراكات بلس','Plus subscriptions','Suscripciones Plus')]];
  const days=st.last7Days||[],max=Math.max(1,...days.map(x=>x.total));
  const dayName=ds=>new Date(ds+'T12:00:00').toLocaleDateString(locale(),{weekday:'short'});
  const top=st.mostActiveCommunity;
  return `<div class="dev-stat-grid">${cards.map(([ic,n,label])=>
    `<div class="dev-stat">${icon(ic,26)}<b>${(+n||0).toLocaleString(locale())}</b><span>${label}</span></div>`).join('')}</div>
   <label>${L('نشاط آخر 7 أيام (منشورات + رسائل)','Last 7 days activity (posts + messages)','Actividad de 7 días (publicaciones + mensajes)')}</label>
   <div class="dev-bars">${days.map(x=>
     `<div class="dev-bar"><b>${x.total.toLocaleString(locale())}</b><i style="height:${Math.max(3,Math.round(x.total/max*72))}px"></i><span>${dayName(x.date)}</span></div>`).join('')}</div>
   <p style="margin-top:10px">${L('أكثر مجتمع نشاطًا آخر 7 أيام: ','Most active community in the last 7 days: ','Comunidad más activa en 7 días: ')}
     ${top?`<b data-no-i18n>${esc(top.name)}</b> — ${top.total.toLocaleString(locale())} (${top.posts.toLocaleString(locale())} ${L('منشور','posts','Publicación')} + ${top.messages.toLocaleString(locale())} ${L('رسالة','messages','mensajes')})`
       :L('لا نشاط بعد','no activity yet','sin actividad aún')}</p>`;
}
function devLinkVisitsHtml(d){
  const v=d.linkVisits;if(!v)return `<p>${L('لا زيارات محسوبة بعد.','No counted visits yet.','Aún no hay visitas contadas.')}</p>`;
  const cards=[['eye',v.today,L('زيارات اليوم','Visits today','Visitas hoy')],
    ['users',v.todayUniques,L('زوار اليوم','Visitors today','Visitantes hoy')],
    ['chart',v.last7Visits,L('آخر 7 أيام','Last 7 days','Últimos 7 días')],
    ['star',v.total,L('المجموع','Total','Total')]];
  const days=v.last7Days||[],max=Math.max(1,...days.map(x=>x.visits));
  const dayName=ds=>new Date(ds+'T12:00:00').toLocaleDateString(locale(),{weekday:'short'});
  const num=n=>(+n||0).toLocaleString(locale());
  const splitDev=name=>{const parts=String(name||'').split('•').map(x=>x.trim()).filter(Boolean);
    return {main:parts[0]||L('جهاز غير معروف','Unknown device','Dispositivo desconocido'),sub:parts.slice(1).join(' • ')};};
  const listRow=(main,sub,count)=>`<div class="lv-row"><div class="lv-txt"><b data-no-i18n>${esc(main)}</b>${sub?`<span data-no-i18n>${esc(sub)}</span>`:''}</div><span class="lv-count">${num(count)}</span></div>`;
  const src=(v.sources||[]).map(x=>listRow(x.name,'',x.count)).join('');
  const devs=(v.devices||[]).map(x=>{const dv=splitDev(x.name);return listRow(dv.main,dv.sub,x.count);}).join('');
  const rel=at=>{const m=Math.max(0,Math.round((Date.now()-at)/60000));
    if(m<1)return L('الآن','now','ahora');
    if(m<60)return L('قبل '+m.toLocaleString(locale())+' دقيقة',''+m+' min ago','hace '+m+' min','há '+m+' min',m+' мин назад');
    const h=Math.round(m/60);if(h<24)return L('قبل '+h.toLocaleString(locale())+' ساعة',''+h+' h ago','hace '+h+' h','há '+h+' h',h+' ч назад');
    const dd=Math.round(h/24);return L('قبل '+dd.toLocaleString(locale())+' يوم',''+dd+' d ago','hace '+dd+' d','há '+dd+' d',dd+' дн. назад');};
  const dayKey=at=>{const t=new Date(at);return t.getFullYear()+'-'+t.getMonth()+'-'+t.getDate();};
  const todayKey=dayKey(Date.now()),yKey=dayKey(Date.now()-864e5);
  let lastDay='';
  const last=(v.last||[]).map(x=>{
    const at=+x.at||0,dt=new Date(at),k=dayKey(at);
    const head=k!==lastDay?`<div class="lv-day">${k===todayKey?L('اليوم','Today','Hoy'):k===yKey?L('أمس','Yesterday','Ayer'):dt.toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long'})}</div>`:'';
    lastDay=k;
    const dv=splitDev(x.device);
    const time=dt.toLocaleTimeString(locale(),{hour:'numeric',minute:'2-digit'});
    const meta=[dv.sub,x.source,x.path].filter(Boolean).join(' • ');
    return head+`<div class="lv-row lv-visit"><div class="lv-txt"><b data-no-i18n>${esc(dv.main)}</b>${meta?`<span data-no-i18n>${esc(meta)}</span>`:''}</div><div class="lv-when"><b>${esc(time)}</b><span>${esc(rel(at))}</span></div></div>`;
  }).join('');
  const section=(title,body)=>body?`<label class="lv-title">${title}</label><div class="lv-list">${body}</div>`:'';
  return `<div class="dev-stat-grid">${cards.map(([ic,n,label])=>
    `<div class="dev-stat">${icon(ic,26)}<b>${num(n)}</b><span>${label}</span></div>`).join('')}</div>
   <label>${L('زيارات آخر 7 أيام','Visits in the last 7 days','Visitas de los últimos 7 días')}</label>
   <div class="dev-bars">${days.map(x=>
     `<div class="dev-bar"><b>${num(x.visits)}</b><i style="height:${Math.max(3,Math.round(x.visits/max*72))}px"></i><span>${dayName(x.date)}</span></div>`).join('')}</div>
   ${section(L('أنواع الأجهزة','Device types','Tipos de dispositivo'),devs)}
   ${section(L('من وين جت الزيارات','Where visits came from','Origen de las visitas'),src)}
   ${last?`<label class="lv-title">${L('آخر الزيارات','Latest visits','Últimas visitas')}</label><div class="lv-list">${last}</div>`:`<p>${L('لسا ما انحسبت زيارة. شارك الرابط وبتظهر هنا.','No visit counted yet. Share the link and visits will appear here.','Aún no se contó ninguna visita. Comparte el enlace y aparecerán aquí.')}</p>`}`;
}
async function devRefreshStats(){
  try{devData=(await api('/api/developer')).developer;renderDeveloperSettings();toast(L('تحدّثت الإحصائيات','Statistics refreshed','Estadísticas actualizadas'));}
  catch(e){toast(e.message);}
}
function devWheelHtml(d){
  const w=d.wheel;if(!w||!w.prizes)return `<p>${L('لا إعدادات عجلة بعد.','No wheel settings yet.','Aún no hay ajustes de ruleta.')}</p>`;
  return `${w.prizes.map(p=>`<div class="dev-wheel-row">
     <div class="dev-wheel-name"><input id="devWheelName-${p.id}" type="text" maxlength="40" value="${esc(p.label)}" aria-label="${L('اسم الجائزة','Prize name','Nombre del premio')}"><span>${L('الافتراضي','Default','Predeterminado')}: ${esc(p.defaultLabel||p.label)} · ${p.defaultPercent}٪</span></div>
     <div class="dev-wheel-ctl">
       <button type="button" aria-label="−" onclick="devWheelStep('${p.id}',-0.5)">−</button>
       <input id="devWheel-${p.id}" type="number" inputmode="decimal" min="0" max="100" step="0.5" value="${p.percent}" oninput="devWheelTotal()">
       <button type="button" aria-label="+" onclick="devWheelStep('${p.id}',0.5)">+</button>
       <b>٪</b>
     </div></div>`).join('')}
   <div class="dev-wheel-total" id="devWheelTotal"></div>
   <div class="dev-row"><button class="dev-btn green" id="devWheelSave" onclick="devSaveWheel()">${L('حفظ الأسماء والنسب','Save names and odds','Guardar nombres y probabilidades')}</button>
   <button class="dev-btn ghost" onclick="devResetWheel()">${L('الافتراضي','Defaults','Predeterminado')}</button></div>
`;
}
function devWheelValues(){
  const out={};let total=0,valid=true;
  ((devData&&devData.wheel&&devData.wheel.prizes)||[]).forEach(p=>{
    const input=document.getElementById('devWheel-'+p.id);
    const v=input?Math.round((+input.value)*100)/100:NaN;
    if(!Number.isFinite(v)||v<0||v>100)valid=false;
    out[p.id]=v;total+=Number.isFinite(v)?v:0;});
  return {weights:out,total:Math.round(total*100)/100,valid};
}
function devWheelTotal(){
  const el=document.getElementById('devWheelTotal');if(!el)return;
  const {total,valid}=devWheelValues(),ok=valid&&Math.abs(total-100)<0.01;
  el.textContent=L('المجموع: ','Total: ','Total: ')+total+'٪'+(ok?' ✓':L(' — لازم يكون 100٪ بالضبط',' — must be exactly 100%',' — debe ser exactamente 100%'));
  el.classList.toggle('bad',!ok);
  const save=document.getElementById('devWheelSave');if(save)save.disabled=!ok;
}
function devWheelStep(id,delta){
  const input=document.getElementById('devWheel-'+id);if(!input)return;
  input.value=Math.max(0,Math.min(100,Math.round(((+input.value||0)+delta)*100)/100));
  devWheelTotal();
}
async function devSaveWheel(){
  const {weights,total,valid}=devWheelValues();
  if(!valid||Math.abs(total-100)>=0.01){toast(L('مجموع النسب لازم يكون 100٪ بالضبط','Odds must total exactly 100%','Las probabilidades deben sumar exactamente 100%'));return;}
  const labels={};
  for(const p of ((devData&&devData.wheel&&devData.wheel.prizes)||[])){
    const input=document.getElementById('devWheelName-'+p.id);
    const v=input?input.value.trim().slice(0,40):'';
    if(!v){toast(L('اسم كل جائزة لازم يكون مكتوبًا','Every prize needs a name','Cada premio necesita un nombre'));if(input)input.focus();return;}
    labels[p.id]=v;
  }
  try{
    const d=await post('/api/developer/wheel',{weights,labels});
    devData=d.developer;renderDeveloperSettings();toast(L('انحفظت أسماء ونسب العجلة','Wheel names and odds saved','Nombres y probabilidades de la ruleta guardados'));
  }catch(e){toast(e.message);}
}
async function devResetWheel(){
  if(!confirm(L('إرجاع أسماء ونسب العجلة للافتراضي؟','Reset wheel names and odds to defaults?','¿Restablecer nombres y probabilidades de la ruleta?')))return;
  try{
    const d=await post('/api/developer/wheel',{reset:true});
    devData=d.developer;renderDeveloperSettings();toast(L('رجعت الأسماء والنسب للافتراضي','Names and odds reset to defaults','Nombres y probabilidades restablecidos'));
  }catch(e){toast(e.message);}
}
function devStorePreview(i){
  if(i.kind==='frame')return avatar({...me,frame:i.id,frameLocal:'',plus:true},44,i.img?'margin:11px':'',{frame:true,noDot:true});
  if(i.kind==='bubble')return `<div class="bubble" style="${i.css||''}">${L('أهلًا','Hello','Hola')}</div>`;
  if(i.kind==='set'&&i.parts)return `${avatar({...me,frame:i.parts.frame,frameLocal:'',plus:true},38,'',{frame:true,noDot:true})}
    <div class="bubble" style="margin-top:5px;${bubbleCss(i.parts.bubble)}">${L('مجموعة','Set','Conjunto')}</div>
    <div style="margin-top:4px;font-size:calc(12px*var(--fs,1));font-weight:900;${styleCss(i.parts.style)};${effectCss(i.parts.effect)}">${esc(me.name)}</div>`;
  return `<div style="font-size:calc(14px*var(--fs,1));font-weight:900;padding:10px 0;${i.css||''}">${esc(me.name)}</div>`;
}
function devStoreItemsHtml(d){
  const kinds=devStoreTab==='effect'?['effect','style']:[devStoreTab];
  const items=(d.storeItems||[]).filter(i=>kinds.includes(i.kind));
  if(!items.length)return `<p>${L('لا عناصر هنا بعد.','No items here yet.','Aún no hay artículos aquí.')}</p>`;
  return `<div class="dev-store-grid">${items.map(i=>{
    const status=i.deleted?`<span class="dev-store-badge deleted-b">${L('محذوف نهائيًا','Deleted','Eliminado')}</span>`
      :i.hidden?`<span class="dev-store-badge hidden-b">${L('مخفي مؤقتًا','Temporarily hidden','Oculto temporalmente')}</span>`
      :i.hiddenByPart?`<span class="dev-store-badge hidden-b">${L('مخفي لأن جزءًا منه مخفي/محذوف','Hidden because a part is hidden/deleted','Oculto porque una parte está oculta/eliminada')}</span>`
      :`<span class="dev-store-badge">${L('ظاهر بالمتجر','In the store','En la tienda')}</span>`;
    const settings=i.deleted
      ?`<div class="dev-store-settings"><span style="font-size:calc(11.5px*var(--fs,1));color:#b9b3e6">${L('انحذف من المتجر نهائيًا، ومن يملكه أو جهّزه يبقى عنده.','Deleted from the store for good; owners keep it.','Eliminado de la tienda para siempre; los dueños lo conservan.')}</span></div>`
      :`<div class="dev-store-settings">
        <label for="devPrice-${i.id}">${L('السعر (عملة)','Price (coins)','Precio (monedas)')}${i.plus?' — '+L('حصري Ruckus+','Ruckus+ exclusive','Exclusivo Ruckus+'):''}${i.basePrice!==undefined&&i.price!==i.basePrice?' • '+L('الأصلي','was','era')+' '+i.basePrice:''}</label>
        <div class="dev-store-price-row">
          <input id="devPrice-${i.id}" type="number" inputmode="numeric" min="0" max="1000000" step="1" value="${i.price}">
          <button class="dev-btn gold" style="width:auto" onclick="devStoreItemPrice('${i.id}')">${L('تغيير السعر','Set price','Fijar precio')}</button>
        </div>
        ${i.kind!=='set'?`<div class="dev-exclusive-row"><b>${L('حصري','Exclusive','Exclusivo')}</b>
          <label class="dev-switch" title="${L('يظهر في خانة حصري بالمتجر','Show in the store Exclusive tab','Mostrar en la pestaña Exclusivo de la tienda')}">
            <input type="checkbox" ${i.exclusive?'checked':''} onchange="devStoreExclusive('${i.id}',this.checked)"><i></i></label></div>`:''}
        ${i.hidden
          ?`<button class="dev-btn green" onclick="devStoreItemAction('${i.id}','restore')">${L('إرجاع للمتجر','Restore to store','Restaurar a la tienda')}</button>`
          :`<button class="dev-btn ghost" onclick="devStoreItemAction('${i.id}','hide')">${L('إخفاء مؤقت','Hide temporarily','Ocultar temporalmente')}</button>`}
        <button class="dev-btn red" onclick="devStoreItemAction('${i.id}','delete')">${L('حذف نهائي','Delete permanently','Eliminar para siempre','Excluir para sempre','Удалить навсегда')}</button>
      </div>`;
    return `<div class="dev-store-card${i.deleted?' deleted':''}">
      <div class="dev-store-preview">${devStorePreview(i)}</div>
      <div class="dev-frame-main"><b>${esc(storeItemName(i))}${i.plus?' <span class="plus-badge" title="Ruckus+">'+plusMark()+'</span>':''}</b>
      <span>${i.plus?L('حصري Ruckus+','Ruckus+ exclusive','Exclusivo Ruckus+')+' • ':''}${i.price} ${L('عملة','coins','monedas')} • ${L('يملكه','owned by','propiedad de')} ${i.owners} • ${L('مجهّز عند','equipped by','equipado por')} ${i.equipped}</span></div>
      ${status}
      ${settings}
    </div>`;
  }).join('')}</div>`;
}

function devCatFileDataUrl(file){
  return new Promise((resolve,reject)=>{
    const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);
  });
}
async function devCatalogAdd(){
  const kind=$('#devCatKind').value,id=$('#devCatId').value.trim().toLowerCase(),
    name=$('#devCatName').value.trim(),price=Number($('#devCatPrice').value||0),
    desc=$('#devCatDesc').value.trim(),files=[...($('#devCatImg').files||[])];
  if(!id||!name){toast(L('اكتب المعرّف والاسم','Enter id and name','Escribe id y nombre'));return;}
  try{
    let d;
    if(kind==='chatbg'){
      if(!files.length){toast(L('اختر صورة الخلفية','Choose the background image','Elige la imagen'));return;}
      d=await post('/api/developer/store-catalog',{action:'add-chatbg',
        chatbg:{id,name,img:await devCatFileDataUrl(files[0])}});
      if(boot)boot.chatBgs=[...((boot.chatBgs)||[]),d.chatbg];
    }else if(kind==='sticker-pack'){
      if(!files.length){toast(L('اختر صور الملصقات','Choose sticker images','Elige stickers'));return;}
      const stickers=[];
      for(let i=0;i<files.length;i++)
        stickers.push({id:id.replace(/^pack-/,'')+'-'+(i+1),label:name+' '+(i+1),keywords:name,
          image:await devCatFileDataUrl(files[i])});
      d=await post('/api/developer/store-catalog',{action:'add-sticker-pack',pack:{id,name,price,stickers}});
    }else{
      const slice=$('#devCatSlice').value.trim().split(/[\s,]+/).filter(Boolean).map(Number);
      const parts={};
      for(const pid of $('#devCatParts').value.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean)){
        const k=pid.split('-')[0];if(['frame','bubble','style','effect'].includes(k))parts[k]=pid;
      }
      const item={id,kind,name,price,desc,featured:$('#devCatFeatured').checked,
        creator:$('#devCatCreator').value.trim(),
        render:{color:$('#devCatColor').value,color2:$('#devCatColor2').value,
          textColor:$('#devCatText').value,glowColor:$('#devCatGlow').value,
          ...(slice.length===4?{slice}:{})},
        ...(kind==='set'?{parts}:{})};
      if(files.length)item.img=await devCatFileDataUrl(files[0]);
      d=await post('/api/developer/store-catalog',{action:'add-item',item});
      if(d.store&&boot)boot.store=d.store;
    }
    devData=d.developer;renderDeveloperSettings();
    toast(L('انضافت للكتالوج وتظهر بالمتجر الحين','Added to the catalog and live in the store','Añadida al catálogo'));
  }catch(e){toast(e.message);}
}

async function devToggleLiveFeature(key,enabled){
  const cur=(devData&&devData.serverConfig)||{};
  const featureFlags={...(cur.featureFlags||{}),[key]:!!enabled};
  try{
    const d=await post('/api/developer/server-config',{config:{featureFlags}});
    devData=d.developer;
    if(boot&&boot.site)boot.site.config=d.config;
    if(typeof applyServerConfig==='function')applyServerConfig();
    renderDeveloperSettings();
    toast(enabled?L('انفتح المفتاح','Switch turned on','Activado'):L('انقفل المفتاح — الجلسات الجارية تكمل والجديد ممنوع','Switch off — running sessions continue, new ones are blocked','Desactivado'));
  }catch(e){toast(e.message);renderDeveloperSettings();}
}
async function devSaveServerConfig(){
  let config;
  try{config=JSON.parse($('#devServerConfig').value);}
  catch(e){toast(L('JSON غير صالح','Invalid JSON','JSON no válido'));return;}
  if(!confirm(L('تأكيد حفظ إعدادات السيرفر؟ تنعكس فورًا على الكل.','Save server config? It applies to everyone instantly.','¿Guardar? Aplica al instante.')))return;
  try{
    const d=await post('/api/developer/server-config',{config});
    devData=d.developer;
    if(boot&&boot.site)boot.site.config=d.config;
    if(typeof applyServerConfig==='function')applyServerConfig();
    renderDeveloperSettings();
    toast(L('انحفظت إعدادات السيرفر','Server config saved','Configuración guardada'));
  }catch(e){toast(e.message);}
}
function devOpenStoreTab(id){devStoreTab=id;renderDeveloperSettings();}
async function devStoreItemPost(itemId,payload,okMsg){
  try{
    const d=await post('/api/developer/store-items',{itemId,...payload});
    devData=d.developer;if(d.store&&boot)boot.store=d.store;
    renderDeveloperSettings();toast(okMsg);
  }catch(e){toast(e.message);}
}
async function devStoreItemPrice(itemId){
  const i=((devData&&devData.storeItems)||[]).find(x=>x.id===itemId);
  const input=document.getElementById('devPrice-'+itemId);
  const price=input?Number(input.value):NaN;
  if(!Number.isInteger(price)||price<0||price>1000000){toast(L('السعر لازم يكون عددًا صحيحًا من 0 إلى 1000000','Price must be a whole number from 0 to 1000000','El precio debe ser un número entero de 0 a 1000000'));return;}
  if(i&&price===i.price){toast(L('هذا هو السعر الحالي أصلًا','That is already the current price','Ese ya es el precio actual'));return;}
  if(!confirm(L('تأكيد تغيير سعر «','Confirm changing the price of “','Confirmar cambiar el precio de «')+(i?i.name:itemId)+L('» إلى ','” to ','» a ')+price+L(' عملة؟ ينعكس بالمتجر فورًا.',' coins? It reflects in the store instantly.',' monedas? Se refleja en la tienda al instante.')))return;
  await devStoreItemPost(itemId,{action:'price',price},L('تغيّر السعر وصار ','Price updated to ','Precio actualizado a ')+price+L(' عملة',' coins',' monedas'));
}
async function devStoreExclusive(itemId,on){
  const i=((devData&&devData.storeItems)||[]).find(x=>x.id===itemId);
  await devStoreItemPost(itemId,{action:'exclusive',exclusive:!!on},
    on?L('صار «','“','«','«','«')+(i?i.name:itemId)+L('» في خانة حصري','” is now in Exclusive','» ahora está en Exclusivo')
      :L('انشال «','“','«','«','«')+(i?i.name:itemId)+L('» من خانة حصري','” removed from Exclusive','» salió de Exclusivo'));
}
async function devStoreItemAction(itemId,action){
  const i=((devData&&devData.storeItems)||[]).find(x=>x.id===itemId);
  const name=i?i.name:itemId;
  const prompts={
    hide:L('تأكيد إخفاء «','Confirm hiding “','Confirmar ocultar «')+name+L('» مؤقتًا؟ يختفي من المتجر فما يقدر أحد يشتريه، ومن يملكه أو جهّزه يبقى عنده، وتقدر ترجعه أي وقت.','” temporarily? It leaves the store so nobody can buy it; owners keep it, and you can restore it anytime.','» temporalmente? Sale de la tienda y nadie puede comprarlo; los dueños lo conservan y puedes restaurarlo cuando quieras.'),
    restore:L('تأكيد إرجاع «','Confirm restoring “','Confirmar restaurar «')+name+L('» للمتجر؟','” to the store?','» a la tienda?'),
    delete:L('تأكيد حذف «','Confirm deleting “','Confirmar eliminar «')+name+L('» نهائيًا من المتجر؟ ما يقدر يرجع بعدها، وما يقدر أحد يشتريه، ومن يملكه أو جهّزه يبقى عنده كما هو.','” permanently from the store? It cannot come back and nobody can buy it; owners keep it as is.','» para siempre de la tienda? No puede volver ni nadie puede comprarlo; los dueños lo conservan.')};
  if(!confirm(prompts[action]||''))return;
  const ok={hide:L('انخفى العنصر مؤقتًا','Item hidden temporarily','Elemento oculto temporalmente'),
    restore:L('رجع العنصر للمتجر','Item restored to the store','Elemento restaurado a la tienda'),
    delete:L('انحذف العنصر نهائيًا من المتجر','Item deleted permanently from the store','Elemento eliminado para siempre de la tienda')};
  await devStoreItemPost(itemId,{action},ok[action]||'');
}

async function devTestBots(action){
  const prompts={
    pause:L('تأكيد إيقاف البوتات التجريبية؟ بيصيرون أوفلاين وتوقف رسائلهم، وحساباتهم تبقى.','Pause the test bots? They go offline and stop posting; their accounts stay.','¿Pausar los bots de prueba? Quedarán sin conexión y dejarán de publicar; sus cuentas quedan.'),
    resume:L('تأكيد تشغيل البوتات التجريبية؟ بيرجعون أونلاين ورسائلهم المتباعدة.','Resume the test bots? They come back online with spaced messages.','¿Reanudar los bots de prueba? Volverán en línea con mensajes espaciados.'),
    restore:L('تأكيد استعادة 50 بوتًا تجريبيًا موسومًا في مجتمع السعودية والدردشة الرسمية؟','Restore 50 labeled test bots in the Saudi community official chat?','¿Restaurar 50 bots de prueba marcados en el chat oficial saudí?'),
    delete:L('تأكيد حذف البوتات التجريبية نهائيًا مع عضوياتهم ورسائلهم؟ ما بيرجعون إلا بزر الاستعادة من هنا.','Permanently delete the test bots with their memberships and messages? They only return via Restore here.','¿Eliminar para siempre los bots de prueba con membresías y mensajes? Solo vuelven con Restaurar aquí.')};
  if(!confirm(prompts[action]||''))return;
  try{
    const d=await post('/api/developer/test-bots',{action});
    devData=d.developer;renderDeveloperSettings();
    toast(action==='delete'?L('انحذفت البوتات التجريبية','Test bots deleted','Bots de prueba eliminados'):action==='pause'?L('توقفت البوتات التجريبية','Test bots paused','Bots de prueba pausados'):L('اشتغلت البوتات التجريبية','Test bots on','Bots de prueba activados'));
  }catch(e){toast(e.message);}
}
async function devApplyRoleTrial(){
  const communityId=+($('#devTrialComm')||{}).value,role=($('#devTrialRole')||{}).value;
  if(!communityId||!role){toast(L('اختر مجتمعًا ودورًا','Choose a community and a role','Elige una comunidad y un rol'));return;}
  if(!confirm(L('تأكيد تجربة دور ','Confirm trying the role ','Confirmar probar el rol ')+roleLabel(role)+L(' في هذا المجتمع؟ تتطبق صلاحياته فورًا ودورك الأصلي محفوظ للاستعادة.',' in this community? Its powers apply instantly and your original role is saved for restore.',' en esta comunidad? Sus poderes aplican al instante y tu rol original se guarda para restaurarlo.')))return;
  try{
    const d=await post('/api/developer/role-trial',{communityId,role});
    devData=d.developer;await refreshBoot();renderDeveloperSettings();
    toast(L('صار دورك الآن: ','Your role is now: ','Tu rol ahora es: ')+roleLabel(role));
  }catch(e){toast(e.message);}
}
async function devRestoreRoleTrial(){
  const communityId=+($('#devTrialComm')||{}).value;
  if(!communityId)return;
  if(!confirm(L('تأكيد استعادة دورك الأصلي في هذا المجتمع؟','Restore your original role in this community?','¿Restaurar tu rol original en esta comunidad?')))return;
  try{
    const d=await post('/api/developer/role-trial/restore',{communityId});
    devData=d.developer;await refreshBoot();renderDeveloperSettings();
    toast(L('رجع دورك الأصلي: ','Original role restored: ','Rol original restaurado: ')+roleLabel(d.role));
  }catch(e){toast(e.message);}
}

async function devRankGrant(kind,enabled,username){
  const user=(username||(($('#devRankUser-'+kind)||{}).value)||'').trim();
  if(!user){toast(L('اكتب اليوزر أولًا','Enter the username first','Escribe el usuario'));return;}
  const label={'blue-check':L('علامة التوثيق','the verification check','la verificación'),'app-badge':L('علامة Ruckus','Ruckus badge','insignia Ruckus'),'app-badge-pink':L('علامة Ruckus الوردية','Pink Ruckus badge','insignia Ruckus rosa'),'coordinator-ar':'Coordinator AR','coordinator-en':'Coordinator EN','coordinator-es':'Coordinator ES','support-team':L('رتبة الدعم الفني','the support team rank','el rango de soporte')}[kind]||kind;
  if(!confirm((enabled?L('تأكيد منح ','Confirm granting ','Confirmar dar '):L('تأكيد إزالة ','Confirm removing ','Confirmar quitar '))+label+(enabled?L(' إلى ',' to ',' a '):L(' من ',' from ',' de '))+user+'؟'))return;
  try{
    const d=await post('/api/developer/rank-grants',{kind,enabled,username:user});
    devData=d.developer;await refreshBoot();renderDeveloperSettings();devOpenSection('rankgrants');
    toast(enabled?L('انمنحت ✓','Granted ✓','Dada ✓'):L('انشالت ✓','Removed ✓','Quitada ✓'));
  }catch(e){toast(e.message);}
}
async function devResetCheckin(){
  const userId=+($('#devResetUser')||{}).value,communityId=+($('#devResetComm')||{}).value;
  if(!userId||!communityId){toast(L('اختر عضوًا ومجتمعًا','Choose a member and a community','Elige un miembro y una comunidad'));return;}
  if(!confirm(L('تأكيد رست تسجيل حضور ','Confirm resetting check-in for ','Confirmar reiniciar el registro de ')+devSelectedName('devResetUser')+L(' اليوم؟ بيرجع زر الحضور الأخضر وتنعكس مكافأة اليوم.',' today? The green button returns and today’s reward is reversed.',' hoy? El botón verde vuelve y la recompensa de hoy se revierte.')))return;
  try{
    const d=await post('/api/developer/reset-checkin',{userId,communityId});
    devData=d.developer;renderDeveloperSettings();
    toast(L('تم رست تسجيل الحضور','Check-in reset done','Registro reiniciado'));
  }catch(e){toast(e.message);}
}
async function devGiftCoins(){
  const userId=+($('#devGiftUser')||{}).value,amount=Math.trunc(+(($('#devGiftAmount')||{}).value)||0);
  const message=($('#devGiftMessage')||{}).value.trim();
  if(!userId){toast(L('اختر عضوًا','Choose a member','Elige un miembro'));return;}
  if(amount<1){toast(L('أدخل مبلغًا موجبًا صحيحًا','Enter a valid positive amount','Escribe una cantidad válida'));return;}
  if(!confirm(L('تأكيد إهداء ','Confirm gifting ','Confirmar regalar ')+amount+L(' عملة إلى ',' coins to ',' monedas a ')+devSelectedName('devGiftUser')+L('؟ ما بينخصم شيء من رصيدك.','? Nothing is deducted from your balance.','? No se descuenta nada de tu saldo.')))return;
  try{
    const d=await post('/api/developer/gift-coins',{userId,amount,message});
    devData=d.developer;renderDeveloperSettings();
    toast(L('وصلت الهدية: ','Gift sent: ','Regalo enviado: ')+amount+L(' عملة',' coins',' monedas'));
  }catch(e){toast(e.message);}
}
async function devGiftBoosts(){
  const communityId=+($('#devBoostComm')||{}).value,amount=Math.trunc(+(($('#devBoostAmount')||{}).value)||0);
  if(!communityId){toast(L('اختر مجتمعًا','Choose a community','Elige una comunidad'));return;}
  if(amount<1||amount>1000000){toast(L('أدخل عدد بوستات موجبًا صحيحًا','Enter a valid positive number of boosts','Escribe un número válido de impulsos'));return;}
  if(!confirm(L('تأكيد إهداء ','Confirm gifting ','Confirmar regalar ')+amount.toLocaleString('en-US')+L(' بوست إلى ',' boosts to ',' impulsos a ')+devSelectedName('devBoostComm')+L('؟ بيزيد مجموع بوستات المجتمع وتنفتح الإطارات عند عتباتها.','? The community boost total will rise and frames will unlock at their thresholds.','? El total de impulsos subirá y los marcos se desbloquearán en sus umbrales.')))return;
  try{
    const d=await post('/api/developer/gift-boosts',{communityId,amount});
    devData=d.developer;await refreshBoot();renderDeveloperSettings();
    toast(L('انضافت ','Added ','Añadido ')+amount.toLocaleString('en-US')+L(' بوست — المجموع الآن ',' boosts — total is now ',' impulsos — total ahora ')+(d.boosts||0).toLocaleString('en-US'));
    await ensureCatalog('boost');const un=(d.unlockedBoostFrames||[]).map(fid=>(boot.boostFrames||[]).find(f=>f.id===fid)).filter(Boolean);
    if(un.length)showBoostUnlock(communityId,un);
  }catch(e){toast(e.message);}
}
async function devMintCoins(){
  const amount=Math.trunc(+(($('#devMintAmount')||{}).value)||0);
  if(amount<1){toast(L('أدخل مبلغًا موجبًا صحيحًا','Enter a valid positive amount','Escribe una cantidad válida'));return;}
  if(!confirm(L('تأكيد إضافة ','Confirm adding ','Confirmar añadir ')+amount+L(' عملة إلى رصيدك؟',' coins to your balance?',' monedas a tu saldo?')))return;
  try{
    const d=await post('/api/wallet/owner-mint',{amount});
    me.coins=d.coins;if(devData)devData.coins=d.coins;
    renderDeveloperSettings();
    toast(L('انضافت ','Added ','Añadido ')+amount+L(' عملة إلى رصيدك',' coins to your balance',' monedas a tu saldo'));
  }catch(e){toast(e.message);}
}
async function devZeroCoins(){
  const current=(devData&&devData.coins!=null)?devData.coins:(me.coins||0);
  if(!confirm(L('تأكيد تصفير قروشك؟ رصيدك الحالي ','Confirm zeroing your coins? Your current balance is ','¿Confirmar poner tus monedas a cero? Tu saldo actual es ')+current.toLocaleString(locale())+L(' عملة، وبيصير صفرًا. تنحفظ الحركة في History.',' coins and will become 0. The entry is saved in History.',' monedas y quedará en 0. El movimiento se guarda en History.')))return;
  try{
    const d=await post('/api/wallet/owner-zero',{});
    me.coins=d.coins;if(devData)devData.coins=d.coins;
    renderDeveloperSettings();
    toast(L('تصفّرت قروشك — رصيدك الآن صفر','Your coins are zeroed — your balance is now 0','Monedas a cero; tu saldo ahora es 0'));
  }catch(e){toast(e.message);}
}
function devRepQuick(n){const el=$('#devRepAmount');if(el){el.value=n;el.focus();}}
async function devAddRep(){
  const communityId=+($('#devRepComm')||{}).value,amount=Math.trunc(+(($('#devRepAmount')||{}).value)||0);
  if(!communityId){toast(L('اختر مجتمعًا من عضوياتك','Choose one of your communities','Elige una de tus comunidades'));return;}
  if(amount<1||amount>1000000){toast(L('أدخل مقدار شعبية موجبًا صحيحًا','Enter a valid positive popularity amount','Escribe una cantidad válida de popularidad'));return;}
  if(!confirm(L('تأكيد زيادة شعبيتك ','Confirm adding ','Confirmar añadir ')+amount.toLocaleString('en-US')+L(' في ',' REP in ',' REP en ')+devSelectedName('devRepComm')+L('؟','?','?','?','?')))return;
  try{
    const d=await post('/api/developer/add-rep',{communityId,amount});
    devData=d.developer;await refreshBoot();renderDeveloperSettings();
    toast(L('صارت شعبيتك ','Your REP is now ','Tu REP ahora es ')+(d.rep||0).toLocaleString('en-US')+' • Lv'+d.level);
    if(d.level>d.beforeLevel)showLevelUp({communityId:d.communityId,level:d.level,communityName:d.communityName});
  }catch(e){toast(e.message);}
}
function devTryLevelUp(level){showLevelUp({communityId:devCid||0,level,communityName:'',trial:true});}
function devTryPeakParty(threshold){if(!me||!me.isDeveloper)return;const c=(boot&&boot.communities||[]).find(x=>x.id===devCid)||(boot&&boot.communities||[])[0];showPeakParty({communityId:c?c.id:0,threshold,communityName:c?c.name:'',trial:true});}
function devTryStreakRepair(){
  // Safe trial: fake 3 missed days, same sheet as a real repair, but
  // confirming only simulates success — no server call, no deduction,
  // and the real streak/coins are untouched.
  const fmt=t=>new Date(t).toISOString().slice(0,10),todayMs=new Date(new Date().toISOString().slice(0,10)+'T00:00:00Z').getTime();
  const missed=[3,2,1].map(n=>fmt(todayMs-n*864e5));
  const checkins=[...Array(7)].map((_,i)=>fmt(todayMs-(10-i)*864e5)).concat([fmt(todayMs)]);
  const info={available:true,missedDays:3,missed,repairDay:missed[0],previousStreak:7,restoredStreak:8,cost:20,repairs:0,
    plusFreeAvailable:!!(me&&me.plus),plusFreeUsed:false};
  const plus=!!(me&&me.plus),plusFree=info.plusFreeAvailable,nextCost=info.cost*2,targetDay=missed[0],remaining=2;
  openSheet(`<div class="streak-fix-sheet">
    <div class="streak-fix-head"><h3>${L('أصلح ستريك حضورك','Fix Your Check-in Streak','Repara tu racha')}</h3>
      <button type="button" class="streak-fix-x" aria-label="${L('إغلاق','Close','Cerrar')}" onclick="closeSheet()">×</button></div>
    <div class="streak-fix-week">${streakWeekHtml(devCid||0,checkins,info,true,targetDay)}</div>
    <div class="streak-fix-body">
      <p>${L('تجربة آمنة: غبت 3 أيام. هذا الإصلاح يصلح يومًا واحدًا ضائعًا ('+targetDay+')، وباقي '+remaining+' يوم ضائع يحتاج إصلاحًا ثانيًا. ما بينخصم شيء ولا يتغيّر ستريكك الحقيقي.','Safe trial: you missed 3 days. This repair fixes one missing day ('+targetDay+'); '+remaining+' missing days will still need another repair. Nothing will be deducted and your real streak is untouched.','Prueba segura: faltaste 3 días. Esta reparación arregla un día ('+targetDay+'); quedan '+remaining+' días. No se descuenta nada ni cambia tu racha real.','Teste seguro: você faltou 3 dias. Este reparo corrige um dia ('+targetDay+'); restam '+remaining+' dias. Nada é descontado e sua sequência real não muda.','Безопасный тест: вы пропустили 3 дня. Этот ремонт исправит один день ('+targetDay+'); останется '+remaining+' дн. Ничего не спишется, настоящая серия не изменится.')}</p>
      <label class="streak-fix-opt ${plusFree?'':'disabled'}"><input type="radio" name="streakFixPayTrial" value="plus" ${plusFree?'checked':'disabled'}>
        <span>${L('مجاني مرة واحدة لأعضاء Ruckus+','Free once for Ruckus+ members','Gratis una vez para Ruckus+')}</span></label>
      ${plus?'':`<button type="button" class="streak-fix-learn" onclick="openPlusSheet()">${L('اعرف أكثر','Learn more','Más información')}</button>`}
      <label class="streak-fix-opt"><input type="radio" name="streakFixPayTrial" value="coins" ${plusFree?'':'checked'}>
        <span style="display:inline-flex;align-items:center;gap:7px"><img decoding="async" src="${RIYAL_COIN}" alt="" style="width:26px;height:26px;border-radius:50%;object-fit:cover">${info.cost} ${L('ريال','coins','riales')}</span>
        <span style="font-size:calc(12px*var(--fs,1));color:#999;font-weight:700">${L('ويتضاعف مع كل إصلاح: '+nextCost+' ثم '+(nextCost*2),'Doubles with each repair: '+nextCost+' then '+(nextCost*2),'Se duplica con cada reparación: '+nextCost+' y luego '+(nextCost*2),'Dobra a cada reparo: '+nextCost+' e depois '+(nextCost*2),'Удваивается с каждым ремонтом: '+nextCost+', затем '+(nextCost*2))}</span></label>
      <button type="button" class="streak-fix-go" onclick="devConfirmStreakRepairTrial()">${L('أصلح هذا اليوم (تجربة)','Go Ahead, Fix This Day (trial)','Reparar este día (prueba)')}</button>
      <div class="streak-fix-bal">${L('رصيدك '+(me.coins||0)+' ريال — بالتجربة ما ينخصم شيء.','You have '+(me.coins||0)+' coins — nothing is deducted in the trial.','Tienes '+(me.coins||0)+' riales — en la prueba no se descuenta nada.','Você tem '+(me.coins||0)+' riais — no teste nada é descontado.','У вас '+(me.coins||0)+' риялов — в тесте ничего не списывается.')}</div>
    </div></div>`);
}
function devConfirmStreakRepairTrial(){
  closeSheet();
  toast(L('انصلح يوم واحد (تجربة)! سلسلتك التجريبية صارت 8 أيام، وباقي يومان ضائعان. ما انخصم شيء.','One day repaired (trial)! Trial streak is now 8 days, 2 missing days left. Nothing was deducted.','¡Un día reparado (prueba)! Racha de prueba: 8 días, quedan 2. No se descontó nada.'));
}
let devAnnSending=false;
async function devPublishAnnouncement(btn){
  if(devAnnSending)return;
  const title=($('#devAnnTitle')||{}).value.trim();
  const text=($('#devAnnText')||{}).value.trim();
  const link=(($('#devAnnLink')||{}).value||'').trim();
  const section=($('#devAnnSection')||{}).value||'all';
  const enabled=true;
  if(!title){toast(L('اكتب عنوان الإعلان أولًا','Write the title first','Escribe primero el título','Escreva primeiro o título','Сначала напишите заголовок'));return;}
  if(text&&link){toast(L('حط رابط منشور أو نص، واحد منهم بس','Post link or text, one of them','Enlace de publicación o texto, solo uno','Link de publicação ou texto, só um','Ссылка на пост или текст, что-то одно'));return;}
  if(!text&&!link){toast(L('اكتب نص الإعلان أو حط رابط منشور','Write text or add a post link','Escribe texto o añade un enlace de publicación','Escreva texto ou adicione um link de publicação','Напишите текст или добавьте ссылку на пост'));return;}
  devAnnSending=true;
  const pub=btn||$('#devAnnPublish'),clr=$('#devAnnClear');
  if(pub)pub.disabled=true;if(clr)clr.disabled=true;
  try{
    const d=await post('/api/developer/announcement',{title,text,link,section,enabled});
    devData=d.developer;applySiteStatus(d.site);renderDeveloperSettings();
    toast(L('نُشر الإعلان العام','Global announcement published','Anuncio global publicado'));
  }catch(e){toast(e.message);}
  devAnnSending=false;
  const p2=$('#devAnnPublish'),c2=$('#devAnnClear');
  if(p2)p2.disabled=false;if(c2)c2.disabled=false;
}
async function devClearAnnouncement(btn){
  if(devAnnSending)return;
  if(!confirm(L('تأكيد إيقاف الإعلان العام؟','Stop the global announcement?','¿Detener el anuncio global?')))return;
  devAnnSending=true;
  const clr=btn||$('#devAnnClear'),pub=$('#devAnnPublish');
  if(clr)clr.disabled=true;if(pub)pub.disabled=true;
  try{
    const d=await post('/api/developer/announcement',{title:($('#devAnnTitle')||{}).value.trim(),text:($('#devAnnText')||{}).value.trim(),link:(($('#devAnnLink')||{}).value||'').trim(),section:($('#devAnnSection')||{}).value||'all',enabled:false});
    devData=d.developer;applySiteStatus(d.site);renderDeveloperSettings();
    toast(L('توقف الإعلان العام','Global announcement stopped','Anuncio global detenido'));
  }catch(e){toast(e.message);}
  devAnnSending=false;
  const p2=$('#devAnnPublish'),c2=$('#devAnnClear');
  if(p2)p2.disabled=false;if(c2)c2.disabled=false;
}
function devEmailDiagText(g){
  if(!g)return L('حالة الإرسال غير معروفة بعد.','Send status unknown yet.','Estado del envío aún desconocido.');
  if(!g.configured)return L('متغيرات Brevo غير مكتملة في بيئة الخادم.','Brevo variables are incomplete in the server environment.','Las variables de Brevo están incompletas en el servidor.');
  let t=L('المرسِل: ','Sender: ','Remitente: ')+(g.senderEmail||'—');
  if(g.lastOkAt)t+=' • '+L('آخر إرسال ناجح: ','Last successful send: ','Último envío correcto: ')+new Date(g.lastOkAt).toLocaleString(locale());
  if(g.lastError)t+=' • '+L('آخر خطأ: ','Last error: ','Último error: ')+(g.lastError.status||'')+' '+(g.lastError.code||'')+' '+(g.lastError.message||'');
  return t;
}
async function devEmailTest(){
  const el=$('#devEmailDiag');if(el)el.textContent=L('جارٍ الإرسال…','Sending…','Enviando…');
  try{
    const d=await post('/api/developer/email-test',{});
    if(devData)devData.emailDiag=d.emailDiag;
    if(el)el.textContent=devEmailDiagText(d.emailDiag);
    toast(L('انرسلت رسالة الاختبار لإيميلك ✓','Test email sent to you ✓','Correo de prueba enviado ✓'));
  }catch(e){
    const g=e.data&&e.data.emailDiag;
    if(g&&devData)devData.emailDiag=g;
    if(el)el.textContent=g?devEmailDiagText(g):e.message;
    toast(e.message);
  }
}
async function devSaveMaintenance(){
  const enabled=!!($('#devMaintOn')||{}).checked;
  const message=($('#devMaintMsg')||{}).value.trim();
  if(enabled&&!confirm(L('تأكيد تفعيل الصيانة؟ كل من عداك بينقفل عنه الموقع لين توقفها من هنا.','Enable maintenance? Everyone except you will be locked out until you switch it off here.','¿Activar mantenimiento? Todos menos tú quedarán fuera hasta apagarlo aquí.')))return;
  try{
    const screen=(document.querySelector('input[name="devMaintScreen"]:checked')||{}).value==='v2'?'v2':'v1';
    const d=await post('/api/developer/maintenance',{enabled,message,screen});
    devData=d.developer;applySiteStatus(d.site);renderDeveloperSettings();
    toast(enabled?L('تفعّلت الصيانة المؤقتة','Temporary maintenance is on','Mantenimiento temporal activado'):L('توقفت الصيانة ورجع الموقع','Maintenance is off, site is back','Mantenimiento apagado, el sitio volvió'));
  }catch(e){toast(e.message);}
}
/* The switch itself saves instantly (owner could not switch maintenance
   off: toggling alone did nothing until the separate save button). */
async function devToggleMaintenance(el){
  const enabled=!!el.checked;
  if(enabled&&!confirm(L('تأكيد تفعيل الصيانة؟ كل من عداك بينقفل عنه الموقع لين توقفها من هنا.','Enable maintenance? Everyone except you will be locked out until you switch it off here.','¿Activar mantenimiento? Todos menos tú quedarán fuera hasta apagarlo aquí.'))){el.checked=false;return;}
  const message=(($('#devMaintMsg')||{}).value||'').trim();
  el.disabled=true;
  try{
    const screen=(document.querySelector('input[name="devMaintScreen"]:checked')||{}).value==='v2'?'v2':'v1';
    const d=await post('/api/developer/maintenance',{enabled,message,screen});
    devData=d.developer;applySiteStatus(d.site);renderDeveloperSettings();
    toast(enabled?L('تفعّلت الصيانة المؤقتة','Temporary maintenance is on','Mantenimiento temporal activado'):L('توقفت الصيانة ورجع الموقع ✓','Maintenance is off, site is back ✓','Mantenimiento apagado, el sitio volvió ✓'));
  }catch(e){el.checked=!enabled;el.disabled=false;toast(e.message);}
}
window.__devChunk={openDeveloperSettings,devBack,devSupportOpen,renderDeveloperSettings,devApplySection,devOpenSection};

async function devToggleHideCommunity(cid,on){
  try{
    await post('/api/communities/'+cid+'/update',{hiddenFromNonMembers:on});
    const c=(devData.allCommunities||[]).find(x=>x.id===cid);if(c)c.hidden=on;
    await refreshBoot().catch(()=>{});
    toast(on?L('انخفى المجتمع عن غير المنضمين','Community hidden from non-members','Comunidad oculta para no miembros'):L('رجع المجتمع ظاهرًا','Community visible again','Comunidad visible de nuevo'));
  }catch(e){toast(e.message);renderDeveloperSettings();devOpenSection('hidecomm');}
}
