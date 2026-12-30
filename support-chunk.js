/* Support chunk: contact/reports page, support desk + alerts,
   restore/delete account. Loaded lazily by app.js on first open.
   supportState/SUPPORT_TYPES/labels/resetStuckZoom live in app.js. */

const SUPPORT_EXAMPLES={
  report:{title:['مثال: عضو يرسل محتوى مخالف','e.g. A member is posting violating content','Ej.: un miembro publica contenido inapropiado'],
    details:['اكتب اسم العضو ووش صار ووين، وارفق صورة لو تقدر','Write the member’s name, what happened and where; attach a screenshot if you can','Escribe el nombre del miembro, qué pasó y dónde; adjunta una captura si puedes']},
  technical:{title:['مثال: مشكلة في تسجيل الدخول','e.g. Problem signing in','Ej.: problema al entrar'],
    details:['اكتب وش صار بالضبط ومتى بدأت المشكلة','Write exactly what happened and when it started','Escribe qué pasó exactamente y cuándo empezó']},
  suggestion:{title:['مثال: إضافة غرف صوتية للمجتمعات','e.g. Add voice rooms for communities','Ej.: añadir salas de voz a las comunidades'],
    details:['اشرح فكرتك وكيف بتفيد الأعضاء','Explain your idea and how it helps members','Explica tu idea y cómo ayuda a los miembros']},
  question:{title:['مثال: كيف أغيّر صورة بروفايلي؟','e.g. How do I change my profile photo?','Ej.: ¿cómo cambio mi foto de perfil?'],
    details:['اكتب سؤالك وبنرد عليك هنا وبالإيميل','Write your question and we’ll reply here and by email','Escribe tu pregunta y te responderemos aquí y por correo']},
  banner:{title:['طلب عرض بانر في استكشف','Explore banner request','Solicitud de banner en Explorar'],
    details:['مثال: أبغى أعرض بانر مجتمع فيديو قيمز في استكشف لمدة أسبوع','e.g. I want my Video Games community banner on Explore for a week','Ej.: quiero el banner de mi comunidad en Explorar por una semana']}};
function supportExample(t,kind){const x=SUPPORT_EXAMPLES[t]||SUPPORT_EXAMPLES.report;return L(x[kind][0],x[kind][1],x[kind][2]);}

function supportTicketHtml(t){
  /* Details (the report text, screenshot and team reply) stay hidden
     until the member taps the report card. */
  const open=!!(supportState&&supportState.openTicketId===t.id);
  return `<div class="support-ticket ${open?'open':''}">
    <button type="button" class="rk-ticket-head" aria-expanded="${open}" onclick="supportToggleTicket(${t.id})">
      <span class="rk-ticket-top"><span class="rk-ticket-code">${esc(t.code)}</span>
        <span class="support-status ${esc(t.status)}"><i></i>${supportStatusLabel(t.status)}</span></span>
      <span class="rk-ticket-title" style="display:block" data-no-i18n>${esc(t.title)}</span>
      <span class="rk-ticket-meta" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span>${supportTypeLabel(t.type)} - ${notifRelTime(t.createdAt)}</span><span class="rk-ticket-chev" aria-hidden="true">⌄</span></span>
    </button>
    ${open?`${t.details?`<div class="rk-ticket-details"><b>${t.type==='banner'?L('نص الطلب','Request text','Texto de la solicitud','Texto do pedido','Текст заявки'):L('تفاصيل البلاغ','Report details','Detalles del reporte')}</b><span data-no-i18n>${esc(t.details)}</span></div>`:''}
    ${t.image?`<img decoding="async" class="rk-ticket-img" src="${esc(t.image)}" alt="">`:''}
    ${t.reply?`<div class="rk-reply"><b>${L('رد','Reply from','Respuesta de')} <span data-no-i18n>${esc(t.repliedByName||L('فريق الدعم','Support','Soporte'))}</span> - ${L('فريق','Team','Equipo')} Ruckus</b><div class="rk-reply-text" data-no-i18n>${esc(t.reply)}</div></div>`:''}`:''}
  </div>`;
}
function supportToggleTicket(id){
  if(!supportState)return;
  supportState.openTicketId=supportState.openTicketId===id?null:id;
  const y=window.scrollY;renderSupportPage();window.scrollTo(0,y);
}
function supportSetFilter(f){supportState.filter=f;renderSupportPage();}
function supportShowList(){resetStuckZoom();supportState.view='list';supportState.sent=null;renderSupportPage();window.scrollTo(0,0);}
/* iOS auto-zoom on a focused field can stay stuck after the field is
   removed by a re-render (support submit/back), leaving the next screen
   magnified, shifted and clipped (owner screenshot 2026-12-21). Blur,
   clear any horizontal scroll, and if the visual viewport is still
   zoomed/panned, briefly pin maximum-scale=1 to snap it back to 1,
   then restore the original viewport meta so pinch zoom still works. */

async function openSupportPage(){
  closeSheet();closeDrawer();
  if(!supportState)supportState={type:'report',title:'',details:'',email:(me&&me.email)||'',image:'',communityUrl:'',communityLang:section,tickets:[],sent:null,error:'',sending:false,view:'new',filter:'all'};
  if(me&&!supportState.email)supportState.email=me.email||'';
  if(me){
    recordScreen({type:'support'});
    try{supportState.tickets=(await api('/api/support/tickets',{fresh:true})).tickets||[];}
    catch(e){supportState.error=e.message;}
    if(supportState.tickets.length&&!supportState.sent&&!supportState.title&&!supportState.details)supportState.view='list';
  }
  renderSupportPage();
  window.scrollTo(0,0);
}
function supportBack(){
  resetStuckZoom();
  if(me){navBack();}
  else renderAuth();
}
function supportSetType(t){
  supportSyncInputs();resetStuckZoom();supportState.type=t;renderSupportPage();
}
function supportSyncInputs(){
  const g=id=>{const el=document.getElementById(id);return el?el.value:null;};
  const title=g('supTitle'),details=g('supDetails'),email=g('supEmail');
  if(title!==null)supportState.title=title;
  if(details!==null)supportState.details=details;
  if(email!==null)supportState.email=email;
  const communityUrl=g('supCommunityUrl'),communityLang=g('supCommunityLang');
  if(communityUrl!==null)supportState.communityUrl=communityUrl;
  if(communityLang!==null)supportState.communityLang=communityLang;
}
function supportPickImage(){
  supportSyncInputs();resetStuckZoom();
  pickImage(dataUrl=>{supportState.image=dataUrl;renderSupportPage();},1100);
}
function supportRemoveImage(){supportSyncInputs();resetStuckZoom();supportState.image='';renderSupportPage();}
function supportPickBanner(){
  supportSyncInputs();resetStuckZoom();
  pickFile('image/png,image/jpeg,image/webp,image/gif',async f=>{
    if(f.size>16*1024*1024){supportState.error=L('ملف البانر أكبر من حد 16 ميغا','Banner file is over the 16 MB limit','El banner supera los 16 MB','O banner passa de 16 MB','Баннер больше 16 МБ');renderSupportPage();return;}
    try{
      const dims=await new Promise((res,rej)=>{const u=URL.createObjectURL(f),im=new Image();
        im.onload=()=>{const d={w:im.naturalWidth,h:im.naturalHeight};URL.revokeObjectURL(u);res(d);};
        im.onerror=e=>{URL.revokeObjectURL(u);rej(e);};im.src=u;});
      if(dims.w!==1600||dims.h!==900){
        supportState.sizePopup={w:dims.w,h:dims.h};supportState.error=L('مقاس البانر لازم يكون 1600×900 بالضبط — ملفك '+dims.w+'×'+dims.h,
          'Banner must be exactly 1600×900 — yours is '+dims.w+'×'+dims.h,
          'El banner debe ser exactamente 1600×900 — el tuyo es '+dims.w+'×'+dims.h,
          'O banner deve ser exatamente 1600×900 — o seu é '+dims.w+'×'+dims.h,
          'Баннер должен быть ровно 1600×900 — ваш '+dims.w+'×'+dims.h);
        renderSupportPage();return;}
      /* Keep the banner file exactly as uploaded (original bytes and
         name) so the team receives it as a downloadable file at full
         quality, never a recompressed preview. */
      supportState.image=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f);});
      supportState.imageName=f.name||'';
      supportState.error='';renderSupportPage();
    }catch(e){toast(L('تعذر قراءة ملف البانر','Could not read the banner file','No se pudo leer el banner','Não foi possível ler o banner','Не удалось прочитать баннер'));}
  });
}
function supportCloseSizePopup(){supportState.sizePopup=null;renderSupportPage();}
function supportNewBanner(){resetStuckZoom();supportState={...supportState,type:'banner',title:'',details:'',image:'',imageName:'',communityUrl:'',communityLang:section,sent:null,error:'',view:'new'};renderSupportPage();window.scrollTo(0,0);}
function supportNew(){
  resetStuckZoom();
  supportState={...supportState,type:'report',title:'',details:'',image:'',imageName:'',sent:null,error:'',view:'new'};
  renderSupportPage();window.scrollTo(0,0);
}
function supportCommunityUrlOk(v){
  let s=String(v||'').trim();if(!s)return false;
  if(s.startsWith('/'))s='https://ruckusar.site'+s;
  else if(!/^https?:\/\//i.test(s))s='https://'+s;
  try{const u=new URL(s);return ['ruckusar.site','www.ruckusar.site'].includes(u.hostname.toLowerCase())&&u.pathname.length>1;}catch(e){return false;}
}
async function supportSubmit(){
  const st=supportState;if(!st||st.sending)return;
  supportSyncInputs();resetStuckZoom();st.error='';
  if(st.type==='banner'&&!st.image)st.error=L('ارفع ملف البانر أولًا','Upload the banner file first','Sube primero el banner','Envie primeiro o banner','Сначала загрузите баннер');
  else if(st.type==='banner'&&!supportCommunityUrlOk(st.communityUrl))st.error=L('حط رابط مجتمعك في Ruckus','Paste your Ruckus community link','Pega el enlace de tu comunidad en Ruckus','Cole o link da sua comunidade no Ruckus','Вставьте ссылку на ваше сообщество в Ruckus');
  else if(st.type==='banner'&&!['ar','en','es','pt','ru'].includes(st.communityLang))st.error=L('اختر لغة المجتمع','Choose the community language','Elige el idioma de la comunidad','Escolha o idioma da comunidade','Выберите язык сообщества');
  else if(st.type!=='banner'&&st.title.trim().length<3)st.error=L('اكتب عنوانًا أوضح','Write a clearer title','Escribe un título más claro');
  else if(st.details.trim().length<5)st.error=st.type==='banner'?L('اكتب نص الطلب','Write your request','Escribe tu solicitud','Escreva seu pedido','Напишите запрос'):L('اكتب التفاصيل عشان نفهم المشكلة','Write the details so we understand','Escribe los detalles para entenderlo');
  else if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(st.email.trim()))st.error=L('اكتب إيميل صحيح عشان نرد عليك','Enter a valid email so we can reply','Escribe un correo válido para responderte');
  if(st.error){renderSupportPage();return;}
  st.sending=true;renderSupportPage();
  try{
    const d=await post('/api/support/tickets',{type:st.type,title:st.type==='banner'?L('طلب عرض بانر في استكشف','Explore banner request','Solicitud de banner en Explorar','Pedido de banner no Explorar','Заявка на баннер в обзоре'):st.title.trim(),
      details:st.details.trim(),replyEmail:st.email.trim(),image:st.image||'',imageName:st.type==='banner'?(st.imageName||''):'' ,
      communityUrl:st.type==='banner'?String(st.communityUrl||'').trim():'',communityLang:st.type==='banner'?(st.communityLang||section):''});
    st.sent=d.ticket;
    st.tickets=[d.ticket,...st.tickets.filter(t=>t.id!==d.ticket.id)];
  }catch(e){st.error=e.message;}
  st.sending=false;renderSupportPage();window.scrollTo(0,0);resetStuckZoom();
}
function renderSupportPage(){
  const st=supportState;if(!st)return;
  const inList=!!(me&&st.view==='list'&&!st.sent);
  const head=`<div class="rk-support-head">
    <img decoding="async" src="/icon-192.png?v=ruckus1" alt="Ruckus">
    <div class="rk-titles"><h1>${(st.sent||inList)?L('بلاغاتي','My reports','Mis reportes'):st.type==='banner'?L('طلب عرض بانر','Banner request','Solicitud de banner','Pedido de banner','Заявка на баннер'):L('تواصل معنا وبلاغ','Contact us & report','Contacto y reportes')}</h1>
    <div class="rk-sub">${st.type==='banner'&&!st.sent&&!inList?L('بانر مجتمعك في صفحة استكشف','Your community banner on Explore','El banner de tu comunidad en Explorar','O banner da sua comunidade no Explorar','Баннер вашего сообщества в обзоре'):L('تواصل معنا وبلاغ','Contact us & report','Contacto y reportes')}</div></div>
    <button type="button" class="rk-support-back" aria-label="${L('رجوع','Back','Atrás')}" onclick="supportBack()">${icon('back',22)}</button></div>`;
  let body='';
  if(inList){
    const f=st.filter||'all';
    const shown=st.tickets.filter(t=>f==='all'?true:f==='reviewing'?t.status==='reviewing':f==='waiting'?t.status==='replied':t.status==='closed');
    body=`<div class="rk-new-row"><button type="button" class="rk-new-btn" onclick="supportNew()"><span aria-hidden="true">+</span> ${L('بلاغ جديد','New report','Nuevo reporte')}</button><button type="button" class="rk-new-btn rk-boost-btn" onclick="supportNewBanner()">${L('عزز مجتمعك','Boost your community','Potencia tu comunidad','Impulsione sua comunidade','Продвигайте сообщество')}</button></div>
    <div class="rk-filters">${[['all',L('الكل','All','Todos')],['reviewing',L('قيد المراجعة','Under review','En revisión')],['waiting',L('قيد الانتظار','Waiting','En espera')],['resolved',L('تم الحل','Resolved','Resuelto')]].map(([id,label])=>`<button type="button" class="rk-filter ${f===id?'on':''}" onclick="supportSetFilter('${id}')">${label}</button>`).join('')}</div>
    ${shown.length?shown.map(supportTicketHtml).join(''):`<div class="rk-reports-empty">${L('ما فيه بلاغات هنا','No reports here','No hay reportes aquí')}</div>`}
    <div class="rk-reports-foot">${L('يوصلك رد الفريق هنا وبالإيميل','The team reply reaches you here and by email','La respuesta del equipo te llega aquí y por correo')}</div>`;
  }else if(st.sent){
    const t=st.sent;
    body=`<div class="support-card"><div class="support-ok">
      <div class="ring">✓</div>
      <h2 style="margin:0 0 6px">${t.type==='banner'?L('وصلنا طلب البانر — عزز مجتمعك','We got your banner request — Boost your community','Recibimos tu solicitud de banner — Potencia tu comunidad','Recebemos seu pedido de banner — Impulsione sua comunidade','Мы получили заявку на баннер — Продвигайте сообщество'):L('وصلنا بلاغك','We got your report','Recibimos tu reporte')}</h2>
      <p class="muted" style="margin:0">${t.type==='banner'?L('طلب عرض بانر مجتمعك في استكشف بانتظار المراجعة، وبنرد عليك بالإيميل وداخل التطبيق','Your Explore banner request is awaiting review — we’ll reply by email and inside the app','Tu solicitud de banner en Explorar espera revisión; te responderemos por correo y dentro de la app','Seu pedido de banner no Explorar aguarda revisão; responderemos por e-mail e dentro do app','Заявка на баннер в обзоре ожидает проверки; ответим по почте и в приложении'):L('بنرد عليك بالإيميل وداخل التطبيق','We’ll reply by email and inside the app','Te responderemos por correo y dentro de la app')}</p>
    </div>
    <div class="support-ticket" style="margin-top:16px">
      <div class="row"><span class="muted grow">${t.type==='banner'?L('رقم الطلب','Request number','Número de solicitud','Número do pedido','Номер заявки'):L('رقم البلاغ','Report number','Número de reporte')}</span>
        <span class="support-code">#${esc(t.code)}</span></div>
      <div class="row" style="margin-top:8px"><span class="muted grow">${L('الحالة','Status','Estado')}</span>
        <span class="support-status ${esc(t.status)}">${supportStatusLabel(t.status)}</span></div>
      ${t.emailSent?'':`<p class="support-note">${t.type==='banner'?L('انحفظ طلب البانر عندنا وبنراجعه من تعزيز المجتمعات','Your banner request is saved and we’ll review it in Community Boost','Tu solicitud de banner quedó guardada y la revisaremos en Impulso de comunidades','Seu pedido de banner foi salvo e será revisado em Impulso de comunidades','Заявка на баннер сохранена и будет проверена в продвижении сообществ'):L('انحفظ بلاغك عندنا وبنراجعه من داخل الموقع','Your report is saved with us and we’ll review it inside the site','Tu reporte quedó guardado y lo revisaremos dentro del sitio')}</p>`}
    </div></div>
    ${st.tickets.length?`<h3 style="margin:18px 2px 10px">${t.type==='banner'?L('طلباتي وبلاغاتي السابقة','My previous requests and reports','Mis solicitudes y reportes anteriores','Meus pedidos e relatos anteriores','Мои прежние заявки и жалобы'):L('بلاغاتي السابقة','My previous reports','Mis reportes anteriores')}</h3>
      ${st.tickets.map(supportTicketHtml).join('')}`:''}
    <div class="rk-new-row"><button type="button" class="rk-new-btn" onclick="supportNew()"><span aria-hidden="true">+</span> ${L('بلاغ جديد','New report','Nuevo reporte')}</button><button type="button" class="rk-new-btn rk-boost-btn" onclick="supportNewBanner()">${L('عزز مجتمعك','Boost your community','Potencia tu comunidad','Impulsione sua comunidade','Продвигайте сообщество')}</button></div>`;
  }else{
    body=`${st.type==='banner'?'':`<div class="rk-new-row" style="margin-bottom:12px"><button type="button" class="rk-new-btn" onclick="supportNew()"><span aria-hidden="true">+</span> ${L('بلاغ جديد','New report','Nuevo reporte','Novo relato','Новая жалоба')}</button><button type="button" class="rk-new-btn rk-boost-btn" onclick="supportNewBanner()">${L('عزز مجتمعك','Boost your community','Potencia tu comunidad','Impulsione sua comunidade','Продвигайте сообщество')}</button></div>`}<div class="support-card">
      ${st.type==='banner'?'':`<label>${L('وش عندك؟','What do you have?','¿Qué tienes?')}</label>
      <div class="support-types">${SUPPORT_TYPES.filter(x=>x[0]!=='banner').map(([id,ar,en,es,pt,ru])=>
        `<button type="button" class="support-type ${st.type===id?'on':''}" data-t="${id}" onclick="supportSetType('${id}')">${L(ar,en,es,pt,ru)}</button>`).join('')}</div>`}
      ${st.type==='banner'?`
      <label>${L('ملف البانر','Banner file','Archivo del banner','Arquivo do banner','Файл баннера')}</label>
      <div class="support-banner-box">
        <div class="sb-img">${st.image?`<img decoding="async" src="${esc(st.image)}" alt="">`:L('لا بانر بعد','No banner yet','Sin banner aún','Sem banner ainda','Баннера пока нет')}</div>
        <div class="sb-bar"><span>${st.image?L('انرفع البانر','Banner uploaded','Banner subido','Banner enviado','Баннер загружен'):L('ارفع بانر مجتمعك','Upload your community banner','Sube el banner de tu comunidad','Envie o banner da sua comunidade','Загрузите баннер сообщества')}</span>
        <button type="button" onclick="supportPickBanner()">${st.image?L('تغيير','Change','Cambiar','Trocar','Заменить'):L('رفع','Upload','Subir','Enviar','Загрузить')}</button></div>
      </div>
      <p class="support-note" style="text-align:start">${L('المقاس المطلوب 1600×900 بالضبط (16:9) — صورة أو متحرك، حد 16 ميغا','Required size exactly 1600×900 (16:9) — image or animated, up to 16 MB','Tamaño requerido exactamente 1600×900 (16:9) — imagen o animado, hasta 16 MB','Tamanho exigido exatamente 1600×900 (16:9) — imagem ou animado, até 16 MB','Требуемый размер ровно 1600×900 (16:9) — изображение или анимация, до 16 МБ')}</p>
      <label for="supCommunityUrl">${L('رابط المجتمع','Community link','Enlace de la comunidad','Link da comunidade','Ссылка на сообщество')}</label>
      <input id="supCommunityUrl" type="url" dir="ltr" style="text-align:left" data-no-i18n maxlength="500" placeholder="https://ruckusar.site/c/..." value="${esc(st.communityUrl||'')}">
      <label for="supCommunityLang">${L('لغة المجتمع','Community language','Idioma de la comunidad','Idioma da comunidade','Язык сообщества')}</label>
      <select id="supCommunityLang" data-no-i18n style="width:100%;max-width:100%;box-sizing:border-box;background:#f8fafc;border:1px solid #dbe3f0;border-radius:8px;color:#101828;padding:12px 13px;font-family:inherit;font-size:max(16px,calc(16px*var(--fs,1)));line-height:1.45">${[['ar','العربية'],['en','English'],['es','Español'],['pt','Português'],['ru','Русский']].map(([code,name])=>`<option value="${code}" ${(st.communityLang||section)===code?'selected':''}>${name}</option>`).join('')}</select>
      <label for="supDetails">${L('نص الطلب','Your request','Tu solicitud','Seu pedido','Ваш запрос')}</label>
      <textarea id="supDetails" maxlength="1000" data-no-i18n placeholder="${supportExample('banner','details')}">${esc(st.details)}</textarea>
      <label for="supEmail">${L('الإيميل','Email','Correo','E-mail','Почта')}</label>
      <input id="supEmail" type="email" dir="ltr" style="text-align:left" data-no-i18n placeholder="your@gmail.com" value="${esc(st.email)}">
      ${st.error?`<div class="support-err">${esc(st.error)}</div>`:''}
      <button type="button" class="support-send" ${st.sending?'disabled':''} onclick="supportSubmit()">${st.sending?L('جارٍ الإرسال…','Sending…','Enviando…','Enviando…','Отправка…'):L('إرسال الطلب','Send request','Enviar solicitud','Enviar pedido','Отправить заявку')}</button>
      <p class="support-note">${L('يصل للفريق مباشرة، ويوصلك الرد بالإيميل','Goes straight to the team; the reply reaches you by email','Llega directo al equipo; la respuesta te llega por correo','Vai direto para a equipe; a resposta chega por e-mail','Попадает напрямую команде; ответ придёт на почту')}</p>
      ${me&&st.tickets.length?`<p class="support-note"><a href="#" onclick="event.preventDefault();supportShowList()" style="color:#2563eb;font-weight:900">${L('بلاغاتي السابقة','My previous reports','Mis reportes anteriores')}</a></p>`:''}
      `:`
      <label for="supTitle">${L('العنوان','Title','Título')}</label>
      <input id="supTitle" maxlength="120" data-no-i18n placeholder="${supportExample(st.type,'title')}" value="${esc(st.title)}">
      <label for="supDetails">${L('التفاصيل','Details','Detalles')}</label>
      <textarea id="supDetails" maxlength="1000" data-no-i18n placeholder="${supportExample(st.type,'details')}">${esc(st.details)}</textarea>
      <label>${L('صورة (اختياري)','Screenshot (optional)','Captura (opcional)')}</label>
      ${st.image?`<div class="support-attach"><img decoding="async" src="${esc(st.image)}" alt="">
          <span class="grow"><b>${L('انرفقت الصورة','Screenshot attached','Captura adjunta')}</b><br>
          <span class="muted">${L('لقطة شاشة تساعدنا نفهم أسرع','A screenshot helps us understand faster','Una captura nos ayuda a entender más rápido')}</span></span>
          <button type="button" class="btn" onclick="supportRemoveImage()">${L('إزالة','Remove','Quitar')}</button></div>`
        :`<button type="button" class="support-attach" onclick="supportPickImage()">
          <span class="plus">+</span><span><b>${L('إرفاق صورة','Attach a screenshot','Adjuntar captura')}</b><br>
          <span class="muted">${L('لقطة شاشة تساعدنا نفهم أسرع','A screenshot helps us understand faster','Una captura nos ayuda a entender más rápido')}</span></span></button>`}
      <label for="supEmail">${L('إيميل الرد','Reply email','Correo de respuesta')}</label>
      <input id="supEmail" type="email" dir="ltr" style="text-align:left" data-no-i18n placeholder="your@gmail.com" value="${esc(st.email)}">
      ${st.error?`<div class="support-err">${esc(st.error)}</div>`:''}
      <button type="button" class="support-send" ${st.sending?'disabled':''} onclick="supportSubmit()">${st.sending?L('جارٍ الإرسال…','Sending…','Enviando…'):L('إرسال البلاغ','Send report','Enviar reporte')}</button>
      <p class="support-note">${L('يصل لإيميل الموقع الرسمي مباشرة','Goes straight to the official site email','Llega directo al correo oficial del sitio')}</p>
      ${me&&st.tickets.length?`<p class="support-note"><a href="#" onclick="event.preventDefault();supportShowList()" style="color:#2563eb;font-weight:900">${L('بلاغاتي السابقة','My previous reports','Mis reportes anteriores')}</a></p>`:''}
      `}
    </div>
    ${me&&st.tickets.length?`<h3 style="margin:18px 2px 10px">${L('بلاغاتي السابقة','My previous reports','Mis reportes anteriores')}</h3>
      ${st.tickets.map(supportTicketHtml).join('')}`:''}`;
  }
  const sizePop=st.sizePopup?`<div class="rk-size-pop" onclick="if(event.target===this)supportCloseSizePopup()"><div class="rk-size-card"><h3>${L('المقاس غلط','Wrong size','Tamaño incorrecto','Tamanho errado','Неверный размер')}</h3><p>${L('مقاس البانر لازم يكون 1600×900 بالضبط — ملفك '+st.sizePopup.w+'×'+st.sizePopup.h,'Banner must be exactly 1600×900 — yours is '+st.sizePopup.w+'×'+st.sizePopup.h,'El banner debe ser exactamente 1600×900 — el tuyo es '+st.sizePopup.w+'×'+st.sizePopup.h,'O banner deve ser exatamente 1600×900 — o seu é '+st.sizePopup.w+'×'+st.sizePopup.h,'Баннер должен быть ровно 1600×900 — ваш '+st.sizePopup.w+'×'+st.sizePopup.h)}</p><button type="button" onclick="supportCloseSizePopup()">${L('فهمت','Got it','Entendido','Entendi','Понятно')}</button></div></div>`:'';
  view.innerHTML=`<div class="support-page rk">${head}${body}</div>${sizePop}`;
}

function restoreAccountPage(){
  const email=document.getElementById('email')?.value||'';
  const ov=document.createElement('div');ov.id='restorePage';
  ov.style.cssText='position:fixed;inset:0;z-index:9998;background:var(--bg,#111);color:var(--fg,#fff);padding:28px 22px;overflow:auto';
  ov.innerHTML=`<button onclick="document.getElementById('restorePage').remove()" style="background:none;border:0;color:inherit;font-size:22px">‹</button>
  <h2 style="color:#22c55e;text-align:center">${L('استعادة الحساب','Restore account','Restaurar cuenta','Restaurar conta','Восстановление аккаунта')}</h2>
  <p style="text-align:center">${L('اكتب الإيميل المرتبط بحسابك وبنرسل لك كود توثيق','Enter the email linked to your account and we will send you a verification code','Escribe el correo vinculado a tu cuenta y te enviaremos un código de verificación','Digite o e-mail vinculado à sua conta e enviaremos um código de verificação','Введите почту, привязанную к аккаунту, и мы отправим код подтверждения')}</p>
  <input id="restoreEmail" type="email" value="${email}" placeholder="${L('الإيميل','Email','Correo','E-mail','Эл. почта')}" style="width:100%;padding:15px;border-radius:8px;margin:14px 0">
  <button style="width:100%;padding:14px;border-radius:8px;background:#22c55e;color:#fff;border:0;font-weight:800" onclick="sendRestoreCode()">${L('أرسل الكود','Send code','Enviar código','Enviar código','Отправить код')}</button>
  <div id="restoreCodeBox" style="display:none;margin-top:18px">
    <input id="restoreCode" inputmode="numeric" maxlength="6" placeholder="${L('كود التوثيق','Verification code','Código de verificación','Código de verificação','Код подтверждения')}" style="width:100%;text-align:center;padding:15px;border-radius:8px">
    <button style="width:100%;margin-top:12px;padding:14px;border-radius:8px;background:#22c55e;color:#fff;border:0;font-weight:800" onclick="confirmRestoreAccount()">${L('استعادة الحساب','Restore account','Restaurar cuenta','Restaurar conta','Восстановить аккаунт')}</button>
  </div>`;
  document.body.appendChild(ov);
}
async function sendRestoreCode(){
  try{await post('/api/account/restore/code',{email:document.getElementById('restoreEmail').value});document.getElementById('restoreCodeBox').style.display='block';toast(L('وصل الكود لإيميلك','The code was sent to your email','El código llegó a tu correo','O código foi enviado ao seu e-mail','Код отправлен на вашу почту'));}
  catch(e){toast(e.message||'صار خطأ');}
}
async function confirmRestoreAccount(){
  try{const d=await post('/api/account/restore',{email:document.getElementById('restoreEmail').value,code:document.getElementById('restoreCode').value});me=d.user;document.getElementById('restorePage').remove();await bootApp();toast(L('رجع حسابك 🎉','Your account is back 🎉','Tu cuenta volvió 🎉','Sua conta voltou 🎉','Ваш аккаунт восстановлен 🎉'));}
  catch(e){toast(e.message||'صار خطأ');}
}
async function deleteMyAccount(){
  openSheet(`<h3>${L('هل أنت متأكد؟','Are you sure?')}</h3>
    <div class="upe-card pad">
    <button class="btn confirm-red" onclick="deleteAccountPage()">${L('إكمال العملية','Continue')}</button>
    <button class="btn confirm-cancel" onclick="closeSheet()">${L('إلغاء','Cancel')}</button></div>`,'upe-sheet',true);
}
function deleteAccountPage(){
  closeSheet();
  const ov=document.createElement('div');ov.id='deletePage';ov.className='rkp-delete-page';
  ov.style.cssText='position:fixed;inset:0;z-index:9998;padding:28px 22px;overflow:auto';
  ov.innerHTML=`<button onclick="document.getElementById('deletePage').remove()" style="background:none;border:0;color:inherit;font-size:22px">‹</button>
    <h2 style="color:#e5484d;text-align:center">${L('حذف الحساب','Delete account')}</h2>
    <p style="text-align:center">${L('اكتب الإيميل المرتبط بحسابك وبنرسل لك كود توثيق','Enter the email linked to your account and we will send a code')}</p>
    <input id="deleteEmail" type="email" placeholder="${L('الإيميل','Email')}" style="width:100%;padding:15px;border-radius:8px;margin:14px 0">
    <button class="btn red" style="width:100%;border-radius:8px" onclick="sendDeleteCode()">${L('أرسل الكود','Send code')}</button>
    <div id="deleteCodeBox" style="display:none;margin-top:18px">
      <input id="deleteCode" inputmode="numeric" maxlength="6" placeholder="${L('كود التوثيق','Verification code')}" style="width:100%;text-align:center;padding:15px;border-radius:8px">
      <button class="btn red" style="width:100%;margin-top:12px;border-radius:8px" onclick="confirmDeleteAccount()">${L('حذف الحساب','Delete account')}</button>
    </div>`;
  document.body.appendChild(ov);
}
async function sendDeleteCode(){
  const em=document.getElementById('deleteEmail').value.trim().toLowerCase();if(me.email&&em!==me.email.toLowerCase()){toast(L('ذا مو الإيميل المرتبط بحسابك','That is not your account email'));return;}try{await post('/api/account/delete/code',{email:em});document.getElementById('deleteCodeBox').style.display='block';toast(L('وصل الرمز لإيميلك','Code sent to your email'));}
  catch(e){toast(e.message||'صار خطأ');}
}
async function confirmDeleteAccount(){
  const code=document.getElementById('deleteCode').value.trim();
  try{await post('/api/account/delete',{code});const ov=document.getElementById('deletePage');ov.innerHTML=`<div style="text-align:center;padding-top:30vh"><h2>${L('تم حذف الحساب','Account deleted')}</h2><p style="opacity:.75">${L('لديك مهلة 7 أيام قبل أن يحذف تمامًا من قاعدة البيانات','You have 7 days before it is permanently deleted from the database')}</p></div>`;setTimeout(()=>location.reload(),3500);}
  catch(e){toast(e.message||'صار خطأ');}
}

/* Private support desk: visible only to support-team rank holders (and
   developer accounts). Lists support-chat tickets; replies go to the
   support chat only, never by email. */
let supportDeskTickets=[],supportDeskTab='all',supportDeskQuery='',supportDeskOpenId=0,supportDeskWhite=false;
async function openSupportDesk(white){
  supportDeskWhite=!!white;
  supportDeskOpenId=0;
  openSheet(`<div style="padding:6px 2px"><h3 style="margin:4px 0 10px">${L('طلبات الدعم الفني','Support requests','Solicitudes de soporte')}</h3><p class="muted">${L('جارٍ التحميل…','Loading…','Cargando…')}</p></div>`,null,supportDeskWhite);
  try{const d=await api('/api/support-desk');supportDeskTickets=d.tickets||[];renderSupportDesk();}
  catch(e){toast(e.message||'صار خطأ');}
}
function sdIsNew(t){return t.status!=='closed'&&!t.claimedBy&&t.status!=='replied';}
function sdIsOpen(t){return t.status!=='closed'&&!sdIsNew(t);}
function sdStatusChip(t){
  if(t.status==='closed')return `<span class="chip" style="background:#dcfce7;color:#166534">${L('منتهية','Closed','Cerrada')}</span>`;
  if(sdIsNew(t))return `<span class="chip" style="background:#ede9fe;color:#6d28d9">${L('جديد','New','Nueva')}</span>`;
  return `<span class="chip" style="background:#fef3c7;color:#92400e">${L('قيد المعالجة','In progress','En curso')}</span>`;
}
function sdAvatar(t){
  const u=t.user||{};const initial=esc((u.name||'؟').trim().charAt(0)||'؟');
  return u.avatar?`<img decoding="async" src="${esc(u.avatar)}" alt="" style="width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none">`
    :`<span style="width:44px;height:44px;border-radius:50%;background:#ec4899;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:19px;flex:none">${initial}</span>`;
}
function sdWhen(ts){
  if(Date.now()-ts>=86400e3)return new Date(ts).toLocaleDateString(locale());
  return relTimeText(ts);
}
function sdWhiteHtml(h,white){return white?h.replaceAll('background:#fff','background:#f5f6fc').replaceAll('border:1px solid #e5e7eb','border:1px solid #e6e9f5').replaceAll('border:1px solid #d1d5db','border:1px solid #d9ddf0').replaceAll('color:#111827','color:#14172e').replaceAll('border-radius:8px','border-radius:16px'):h;}
function renderSupportDesk(){
  if(supportDeskOpenId)return renderSupportDeskDetail();
  const today=new Date();today.setHours(0,0,0,0);
  const nNew=supportDeskTickets.filter(sdIsNew).length;
  const nOpen=supportDeskTickets.filter(sdIsOpen).length;
  const nDone=supportDeskTickets.filter(t=>t.status==='closed'&&(t.updatedAt||0)>=today.getTime()).length;
  const q=supportDeskQuery.trim().toLowerCase();
  const list=supportDeskTickets.filter(t=>{
    if(supportDeskTab==='new'&&!sdIsNew(t))return false;
    if(supportDeskTab==='open'&&!sdIsOpen(t))return false;
    if(supportDeskTab==='closed'&&t.status!=='closed')return false;
    if(q&&!((t.code||'')+' '+((t.user&&t.user.username)||'')+' '+((t.user&&t.user.name)||'')+' '+(t.title||'')).toLowerCase().includes(q))return false;
    return true;
  });
  const tab=(id,label)=>`<button type="button" onclick="supportDeskTab='${id}';renderSupportDesk()" style="border:1px solid ${supportDeskTab===id?'#7c3aed':'#e5e7eb'};background:${supportDeskTab===id?'#7c3aed':'#fff'};color:${supportDeskTab===id?'#fff':'#111827'};border-radius:8px;padding:7px 14px;font-weight:900;font-family:inherit">${label}</button>`;
  const counter=(n,label,color)=>`<div style="flex:1;background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:10px;text-align:center"><div style="font-size:24px;font-weight:900;color:${color}">${n}</div><div class="muted" style="font-size:12px">${label}</div></div>`;
  const rows=list.map(t=>`<div style="border:1px solid ${sdIsNew(t)?'#7c3aed':'#e5e7eb'};border-radius:8px;padding:12px;margin:10px 0;background:#fff;color:#111827;text-align:start">
      <div style="display:flex;gap:10px;align-items:flex-start">${sdAvatar(t)}
        <div style="flex:1;min-width:0"><div style="font-weight:900">${t.user?esc(t.user.name):''}</div>
        <div class="muted" style="font-size:12px" dir="ltr">${t.user?esc(t.user.username):''}</div></div>
        ${sdStatusChip(t)}</div>
      <div style="margin-top:8px;font-size:14px">${esc(t.title||'')}</div>
      <div class="muted" style="font-size:12px;margin-top:4px"><span dir="ltr" style="color:#6d28d9;font-weight:800">${esc(t.code)}</span> · ${sdWhen(t.createdAt)}</div>
      <div style="display:flex;gap:8px;margin-top:10px">
        ${t.status==='closed'
          ?`<button type="button" onclick="supportDeskOpenId=${t.id};renderSupportDesk()" style="flex:1;border:1px solid #7c3aed;background:#fff;color:#6d28d9;border-radius:8px;padding:9px;font-weight:900;font-family:inherit">${L('فتح الطلب','Open request','Abrir')}</button>`
          :t.claimedBy
            ?`<button type="button" onclick="supportDeskOpenId=${t.id};renderSupportDesk()" style="flex:1;border:1px solid #7c3aed;background:#fff;color:#6d28d9;border-radius:8px;padding:9px;font-weight:900;font-family:inherit">${L('مع: '+esc(t.claimedByName||'')+' — الدعم','With: '+esc(t.claimedByName||''),'Con: '+esc(t.claimedByName||''))}</button>`
            :`<button type="button" onclick="supportDeskClaim(${t.id})" style="flex:1;border:0;background:#7c3aed;color:#fff;border-radius:8px;padding:9px;font-weight:900;font-family:inherit">${L('استلام الطلب','Claim request','Tomar')}</button>
              <button type="button" onclick="supportDeskOpenId=${t.id};renderSupportDesk()" style="border:1px solid #e5e7eb;background:#fff;color:#111827;border-radius:8px;padding:9px 14px;font-weight:900;font-family:inherit">${L('فتح','Open','Abrir')}</button>`}
      </div></div>`).join('');
  openSheet(sdWhiteHtml(`<div style="padding:6px 2px;max-height:80vh;overflow:auto">
    <h3 style="margin:4px 0 2px">${L('طلبات الدعم الفني','Support requests','Solicitudes de soporte')}</h3>
    <p class="muted" style="margin:0 0 10px;font-size:12px">${L('تظهر لأصحاب رتبة الدعم فقط','Support-team rank only','Solo equipo de soporte')}</p>
    <div style="display:flex;gap:8px">${counter(nNew,L('جديد','New','Nuevas'),'#7c3aed')}${counter(nOpen,L('قيد المعالجة','In progress','En curso'),'#d97706')}${counter(nDone,L('تم حلها اليوم','Resolved today','Resueltas hoy'),'#16a34a')}</div>
    <div style="display:flex;gap:6px;margin:12px 0;flex-wrap:wrap">${tab('all',L('الكل','All','Todas'))}${tab('new',L('جديدة','New','Nuevas'))}${tab('open',L('قيد المعالجة','In progress','En curso'))}${tab('closed',L('منتهية','Closed','Cerradas'))}</div>
    <input value="${esc(supportDeskQuery)}" oninput="supportDeskQuery=this.value;renderSupportDesk();const el=document.getElementById('sdSearch');el.focus();el.setSelectionRange(el.value.length,el.value.length)" id="sdSearch" placeholder="${L('ابحث برقم الطلب أو اليوزر','Search by code or username','Buscar por código o usuario')}" style="width:100%;border:1px solid #d1d5db;border-radius:8px;padding:10px;font-family:inherit;box-sizing:border-box">
    ${rows||`<p class="muted" style="text-align:center;padding:24px 0">${L('ما فيه طلبات هنا.','No requests here.','Sin solicitudes.')}</p>`}
    <div style="background:#dcfce7;color:#166534;border-radius:8px;padding:10px;text-align:center;font-weight:800;font-size:13px;margin-top:6px">${L('الرد يوصل داخل شات الدعم فقط — بدون إيميل','Replies go to the support chat only — no email','Respuesta solo en el chat — sin correo')}</div>
  </div>`,supportDeskWhite),null,supportDeskWhite);
}
function renderSupportDeskDetail(){
  const t=supportDeskTickets.find(x=>x.id===supportDeskOpenId);
  if(!t){supportDeskOpenId=0;return renderSupportDesk();}
  const closed=t.status==='closed';
  openSheet(sdWhiteHtml(`<div style="padding:6px 2px;max-height:80vh;overflow:auto;color:#111827">
    <div style="display:flex;align-items:center;gap:8px">
      <button type="button" onclick="supportDeskOpenId=0;renderSupportDesk()" style="border:0;background:none;font-size:22px;font-weight:900;color:#111827">${lang==='ar'?'›':'‹'}</button>
      <div style="flex:1"><h3 style="margin:0">${L('طلب','Request','Solicitud')} <span dir="ltr">${esc(t.code)}</span></h3>
      <div class="muted" style="font-size:12px">${t.user?esc(t.user.name):''} · ${sdWhen(t.createdAt)}</div></div>${sdStatusChip(t)}</div>
    ${closed?'':t.claimedBy
      ?`<div style="background:#ede9fe;border:1px solid #ddd6fe;border-radius:8px;padding:12px;margin:12px 0"><b>${L('مع: '+esc(t.claimedByName||'')+' — الدعم','With: '+esc(t.claimedByName||''),'Con: '+esc(t.claimedByName||''))}</b></div>`
      :`<div style="background:#ede9fe;border:1px solid #ddd6fe;border-radius:8px;padding:12px;margin:12px 0;display:flex;gap:10px;align-items:center">
          <div style="flex:1"><b>${L('طلب جديد — لم يستلمه أحد بعد','New request — unclaimed','Nueva — sin asignar')}</b>
          <div class="muted" style="font-size:12px">${L('أول من يستلمه يصير مسؤولًا عنه','First to claim owns it','Quien lo tome es responsable')}</div></div>
          <button type="button" onclick="supportDeskClaim(${t.id})" style="border:0;background:#7c3aed;color:#fff;border-radius:8px;padding:10px 14px;font-weight:900;font-family:inherit">${L('استلام الطلب','Claim','Tomar')}</button></div>`}
    ${t.summary?`<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:12px;margin:12px 0">
      <b>${L('مشكلته باختصار','Problem in brief','Problema en breve')}</b>
      <div style="white-space:pre-wrap;margin-top:6px;font-size:15px;line-height:1.8" dir="auto">${esc(t.summary)}</div>
    </div>`:''}
    <div style="background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin:12px 0">
      <b>${L('ملخص محادثة البوت','Bot conversation summary','Resumen del bot')}</b>
      <div class="muted" style="font-size:12px">${L('وصل مع الطلب تلقائيًا','Attached automatically','Adjunto automático')}</div>
      <div style="white-space:pre-wrap;margin-top:8px;font-size:13px;max-height:240px;overflow:auto">${esc(t.details||t.title||'')}</div>
    </div>
    ${t.reply?`<div style="white-space:pre-wrap;background:#f0fdf4;border-radius:8px;padding:12px;font-size:13px;margin:12px 0"><b>${L('آخر رد','Last reply','Última respuesta')}${t.repliedByName?' — '+esc(t.repliedByName):''}:</b> ${esc(t.reply)}</div>`:''}
    ${closed?`<p class="muted" style="text-align:center">${L('الطلب منتهي وانحذف محتوى جلسته من الشات.','Closed; session content was deleted from the chat.','Cerrada; contenido eliminado.')}</p>`
    :`<textarea id="sdReply-${t.id}" rows="3" placeholder="${L('اكتب ردك هنا…','Write your reply…','Escribe tu respuesta…')}" style="width:100%;border:1px solid #d1d5db;border-radius:8px;padding:10px;font-family:inherit;box-sizing:border-box"></textarea>
      <div class="muted" style="font-size:12px;margin:4px 0 10px">${L('سيصل للعضو داخل شات الدعم نفسه','Goes to the member in the support chat','Llega en el chat de soporte')}</div>
      <div style="display:flex;gap:8px">
        <button type="button" onclick="supportDeskReply(${t.id},false)" style="flex:1;border:0;background:#7c3aed;color:#fff;border-radius:8px;padding:12px;font-weight:900;font-family:inherit">${L('إرسال الرد','Send reply','Enviar')}</button>
        <button type="button" onclick="supportDeskReply(${t.id},true)" style="flex:1;border:1px solid #16a34a;background:#fff;color:#16a34a;border-radius:8px;padding:12px;font-weight:900;font-family:inherit">${L('تم الحل — إنهاء','Resolved — end','Resuelto')}</button>
      </div>
      <div style="background:#dcfce7;color:#166534;border-radius:8px;padding:10px;text-align:center;font-weight:800;font-size:13px;margin-top:10px">${L('لا يُرسل أي إيميل للعضو، وبعد الإنهاء ينحذف محتوى الجلسة من الشات','No email is sent; ending deletes the session content from the chat','Sin correo; al cerrar se borra el contenido')}</div>`}
  </div>`,supportDeskWhite),null,supportDeskWhite);
}
async function supportDeskClaim(id){
  try{
    const d=await post('/api/support-desk/claim',{id});
    const i=supportDeskTickets.findIndex(t=>t.id===id);
    if(i>=0)supportDeskTickets[i]=d.ticket;
    supportDeskOpenId=id;renderSupportDesk();
    toast(L('استلمت الطلب ✓','Request claimed ✓','Solicitud tomada ✓'));
  }catch(e){toast(e.message||'صار خطأ');}
}
async function supportDeskReply(id,close){
  const el=document.getElementById('sdReply-'+id);
  const reply=el?el.value.trim():'';
  if(!reply&&!close){toast(L('اكتب الرد أولًا','Write the reply first','Escribe la respuesta'));return;}
  try{
    const d=await post('/api/support-desk/reply',{id,reply,status:close?'closed':undefined});
    const i=supportDeskTickets.findIndex(t=>t.id===id);
    if(i>=0)supportDeskTickets[i]=d.ticket;
    if(close)supportDeskOpenId=0;
    renderSupportDesk();
    toast(close?L('انقفل الطلب وانحذف محتوى الجلسة ✓','Closed and session content deleted ✓','Cerrada y contenido eliminado ✓'):L('وصل الرد للشات ✓','Reply sent to the chat ✓','Respuesta enviada al chat ✓'));
  }catch(e){toast(e.message||'صار خطأ');}
}
/* Center-screen support alert (owner 2026-12-25): the moment a real
   support request lands, rank holders (and developer accounts) get a
   big headphones icon in the middle of the screen to claim it.
   Polls the lightweight alerts endpoint; dismissed requests stay in
   the support desk but do not pop again on this device. */
let sdAlertQueue=[],sdAlertCurrent=null,sdAlertSeen=new Set(),sdAlertSeenFor=0,sdAlertPolling=false;
function sdAlertLoadSeen(){
  sdAlertSeenFor=me?me.id:0;
  try{sdAlertSeen=new Set(JSON.parse(localStorage.getItem('ruckus-sd-alert-seen-'+sdAlertSeenFor)||'[]'));}
  catch(e){sdAlertSeen=new Set();}
}
function sdAlertMarkSeen(id){
  sdAlertSeen.add(id);
  try{localStorage.setItem('ruckus-sd-alert-seen-'+sdAlertSeenFor,JSON.stringify([...sdAlertSeen].slice(-200)));}catch(e){}
}
async function pollSupportAlerts(){
  if(sdAlertPolling||!me||!(me.supportTeam||me.isDeveloper)||document.hidden)return;
  if(sdAlertSeenFor!==me.id)sdAlertLoadSeen();
  sdAlertPolling=true;
  try{
    const d=await api('/api/support-desk/alerts');
    const alerts=d.alerts||[];
    const ids=new Set(alerts.map(a=>a.id));
    if(sdAlertCurrent&&!ids.has(sdAlertCurrent.id)){
      /* Claimed or closed by someone else while the popup was up. */
      sdAlertMarkSeen(sdAlertCurrent.id);sdAlertCurrent=null;
      document.getElementById('sdAlert')?.remove();
      toast(L('استلم الطلب عضو دعم آخر','Another support member claimed it','Otro miembro lo tomó'));
    }
    sdAlertQueue=alerts.filter(a=>!sdAlertSeen.has(a.id)&&(!sdAlertCurrent||a.id!==sdAlertCurrent.id));
    if(!sdAlertCurrent&&sdAlertQueue.length)showSupportAlert(sdAlertQueue[0]);
  }catch(e){}
  sdAlertPolling=false;
}
function showSupportAlert(a){
  sdAlertCurrent=a;
  document.getElementById('sdAlert')?.remove();
  const u=a.user||{};
  const wrap=document.createElement('div');
  wrap.id='sdAlert';wrap.className='sd-alert-wrap';
  wrap.innerHTML=`<div class="sd-alert-card" role="alertdialog" aria-label="${L('طلب دعم فني حقيقي','Real support request','Solicitud de soporte')}">
    <div class="sd-alert-icon">${icon('headphones',48,'#ffffff')}</div>
    <h3 style="margin:12px 0 4px;font-size:20px">${L('طلب دعم فني حقيقي','Real support request','Solicitud de soporte real')}</h3>
    <div style="display:flex;gap:10px;align-items:center;justify-content:center;margin:8px 0">
      ${u.avatar?`<img decoding="async" src="${esc(u.avatar)}" alt="" style="width:40px;height:40px;border-radius:50%;object-fit:cover">`
        :`<span style="width:40px;height:40px;border-radius:50%;background:#ec4899;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:17px">${esc((u.name||'؟').trim().charAt(0)||'؟')}</span>`}
      <span style="text-align:start"><b>${esc(u.name||'')}</b><br>
      <span class="muted" style="font-size:12px" dir="ltr">${esc(u.username||'')}</span></span>
    </div>
    ${(a.summary||a.title)?`<p style="margin:6px 0;font-size:15px;line-height:1.7">${esc(a.summary||a.title)}</p>`:''}
    <div class="muted" style="font-size:12px"><span dir="ltr" style="color:#6d28d9;font-weight:800">${esc(a.code||'')}</span> · ${sdWhen(a.createdAt)}</div>
    <button type="button" onclick="claimSupportAlert()" style="width:100%;border:0;background:#16a34a;color:#fff;border-radius:8px;padding:14px;font-size:16px;font-weight:900;font-family:inherit;margin-top:14px">${L('استلام الطلب','Claim request','Tomar solicitud')}</button>
    <button type="button" onclick="dismissSupportAlert()" style="width:100%;border:1px solid #e5e7eb;background:#fff;color:#374151;border-radius:8px;padding:11px;font-weight:800;font-family:inherit;margin-top:8px">${L('لاحقًا — يبقى بخانة الدعم','Later — stays in the support desk','Luego — queda en el panel')}</button>
  </div>`;
  document.body.appendChild(wrap);
  try{if(navigator.vibrate)navigator.vibrate([140,70,140]);}catch(e){}
}
function sdAlertNext(){
  sdAlertQueue=sdAlertQueue.filter(a=>!sdAlertSeen.has(a.id));
  if(sdAlertQueue.length)showSupportAlert(sdAlertQueue[0]);
  else setTimeout(pollSupportAlerts,600);
}
function dismissSupportAlert(){
  if(sdAlertCurrent)sdAlertMarkSeen(sdAlertCurrent.id);
  sdAlertCurrent=null;document.getElementById('sdAlert')?.remove();
  sdAlertNext();
}
async function claimSupportAlert(){
  const a=sdAlertCurrent;if(!a)return;
  sdAlertMarkSeen(a.id);
  try{
    const d=await post('/api/support-desk/claim',{id:a.id});
    sdAlertCurrent=null;document.getElementById('sdAlert')?.remove();
    try{const list=await api('/api/support-desk');supportDeskTickets=list.tickets||[d.ticket];}
    catch(e){supportDeskTickets=[d.ticket,...supportDeskTickets.filter(t=>t.id!==a.id)];}
    supportDeskWhite=false;supportDeskOpenId=a.id;renderSupportDesk();
    toast(L('استلمت الطلب ✓','Request claimed ✓','Solicitud tomada ✓'));
  }catch(e){
    sdAlertCurrent=null;document.getElementById('sdAlert')?.remove();
    toast(e.message||'صار خطأ');setTimeout(pollSupportAlerts,600);
  }
}

window.__supportChunk={openSupportPage,openSupportDesk,restoreAccountPage,deleteMyAccount,renderSupportPage,pollSupportAlerts};
