let studioStack=[],studioRestoreY=0,studioCurrent=null,studioData=null,studioNavSeq=0,studioTab='dashboard',studioStatsTab='overall';
function studioScrollTo(y){pageScrollTo(y);const seq=pageScrollSeq,t=Math.max(0,+y||0);
 [60,180].forEach(ms=>setTimeout(()=>{if(seq===pageScrollSeq&&document.querySelector('.studio-wrap,.studio-menu-wrap,.studio-black,.studio-gen-wrap')){
  try{window.scrollTo({left:0,top:t,behavior:'instant'});}catch(e){window.scrollTo(0,t);}}},ms));}
function studioBack(cid,fallbackTab){
  let entry=null;
  while(studioStack.length){const e=studioStack.pop();if(e.cid===cid){entry=e;break;}}
  if(entry){studioRestoreY=entry.y||0;openLeaderStudio(cid,entry.tab,'back');}
  else{studioRestoreY=0;openLeaderStudio(cid,fallbackTab||'dashboard','back');}
}
function permissionsHtml(perms){
  const names={agent:icon('crown',18)+' '+L('الوكيل','Agent'),leader:icon('crown',18)+' '+L('القائد','Leader'),curator:icon('shield',18)+' '+L('المنسق','Curator'),member:icon('smile',18)+' '+L('العضو','Member')};
  return `<div class="card" style="margin:12px 0"><b>${L('مصفوفة الصلاحيات — الوكيل ← القادة ← المنسقون ← الأعضاء','Permissions — Agent → Leaders → Curators → Members')}</b>
  ${Object.entries(perms||boot?.permissions||{}).map(([role,items])=>`<h3 style="margin:13px 0 6px;font-size:calc(13px*var(--fs,1))">${names[role]||role}</h3>
    ${items.map(x=>`<div class="muted" style="padding:3px 0">${icon('check',18)} ${esc(x)}</div>`).join('')}`).join('')}</div>`;
}
let studioRoleColorDraft=null,studioRoleColorCid=null;
function studioRoleBadgePreview(role,color){
  return nameBadge({roleBadgeColors:{[role]:color}},role);
}
function studioRoleColorsHtml(c){
  const current={...DEFAULT_ROLE_BADGE_COLORS,...(c.roleBadgeColors||{})};
  if(studioRoleColorCid!==c.id||!studioRoleColorDraft){studioRoleColorCid=c.id;studioRoleColorDraft={...current};}
  const rows=[['agent',L('الوكيل','Agent')],['leader',L('القائد','Leader')],['curator',L('المنسق','Curator')]];
  if(c.role!=='agent'){
    return `<div class="card role-color-editor" data-role-color-editor>
      <b>${icon('palette',18)} ${L('ألوان شارات الأدوار','Role badge colors')}</b>
      <p class="muted" style="line-height:1.8;margin:7px 0">${L('تغيير ألوان الشارات للوكيل فقط. هذي ألوان المجتمع الحالية:','Only the Agent can change badge colors. Current community colors:')}</p>
      <div class="row" style="gap:8px;flex-wrap:wrap">${rows.map(([role])=>studioRoleBadgePreview(role,current[role])).join('')}</div>
    </div>`;
  }
  return `<div class="card role-color-editor" data-role-color-editor>
    <b>${icon('palette',18)} ${L('ألوان شارات الأدوار','Role badge colors')}</b>
    <p class="muted" style="line-height:1.8;margin:7px 0">${L('اختر لون شارة الوكيل والقائد والمنسق، وشاهد المعاينة الحية ثم احفظ. تتطبق على أعضاء المجتمع في كل المواضع فورًا.','Choose the Agent, Leader, and Curator badge colors, preview live, then save. They apply to community members everywhere instantly.')}</p>
    ${rows.map(([role,label])=>`<div class="role-color-row" data-role-color-row="${role}">
      <span class="role-color-name">${label}</span>
      <span data-role-color-preview="${role}">${studioRoleBadgePreview(role,studioRoleColorDraft[role])}</span>
      <span class="role-color-swatches">${ROLE_BADGE_COLOR_PRESETS.map(color=>`<button type="button" class="role-color-btn ${studioRoleColorDraft[role]===color?'sel':''}" data-role-color-btn="${role}:${color}" style="background:${color}" title="${color}" aria-label="${label} ${color}" onclick="setStudioRoleColor('${role}','${color}')"></button>`).join('')}
      <label class="role-color-custom"><input type="color" data-role-color-custom="${role}" value="${esc(studioRoleColorDraft[role])}" oninput="setStudioRoleColor('${role}',this.value)" aria-label="${L('لون مخصص','Custom color')} ${label}">${L('لون مخصص','Custom color')}</label></span>
    </div>`).join('')}
    <button class="btn gold block" style="margin-top:12px" onclick="saveStudioRoleColors(${c.id})">${L('حفظ ألوان الشارات','Save badge colors')}</button>
  </div>`;
}
function setStudioRoleColor(role,color){
  if(!studioRoleColorDraft||!/^#[0-9a-f]{6}$/i.test(color||''))return;
  studioRoleColorDraft[role]=color.toLowerCase();
  const preview=document.querySelector(`[data-role-color-preview="${role}"]`);
  if(preview)preview.innerHTML=studioRoleBadgePreview(role,studioRoleColorDraft[role]);
  document.querySelectorAll(`[data-role-color-btn^="${role}:"]`).forEach(btn=>{
    btn.classList.toggle('sel',btn.dataset.roleColorBtn===role+':'+studioRoleColorDraft[role]);
  });
  const custom=document.querySelector(`[data-role-color-custom="${role}"]`);
  if(custom&&custom.value.toLowerCase()!==studioRoleColorDraft[role])custom.value=studioRoleColorDraft[role];
}
async function saveStudioRoleColors(cid){
  if(!studioRoleColorDraft)return;
  try{
    const d=await post(`/api/communities/${cid}/role-badge-colors`,{...studioRoleColorDraft});
    studioRoleColorDraft={...d.roleBadgeColors};studioRoleColorCid=cid;
    await refreshBoot();toast(L('انحفظت ألوان الشارات وتطبقت فورًا','Badge colors saved and applied instantly'));
    openLeaderStudio(cid,'roles');
  }catch(e){toast(e.message);}
}
/* ===== Leader studio: one clear control room for the community =====
   Sections in a logical order with settings search, a sticky save bar
   when a form is dirty, and a Layout section
   that reorders community pages, rooms, and pinned/featured posts
   (drag the grip or use the arrows; saved server-side for everyone). */
let studioDirty=false,studioLayoutDraft=null;
const STUDIO_SECTIONS=()=>[
 ['overview',L('محفظة المجتمع','Community wallet'),'coins',L('محفظة تبرعات رصيد سجل','wallet donations balance history')],
 ['layout',L('تخطيط الصفحة الرئيسية','Home Page Layout'),'layers',L('ترتيب صفحات تبويبات غرف منشورات مميزة مثبتة افتراضية alias start','order pages tabs alias start page layout')],
 ['sidenav',L('تنقل القائمة الجانبية','Side Panel Navigation'),'menu',L('قائمة جانبية مستويان صفحات لون أيقونات','side panel navigation levels pages icon color')],
 ['modules',L('إدارة الوحدات','Manage Modules'),'layers',L('وحدات موديولات دردشة منشورات ويكي تصنيفات ترتيب مميز VIP','modules chat posts wiki categories ranking featured vip')],
 ['welcome',L('رسالة الترحيب','Welcome message'),'announce',L('رسالة ترحيب أعضاء جدد أعلى صفحة المجتمع','welcome message new members community home')],
 ['identity',L('الهوية','Identity'),'palette',L('اسم شعار بانر غلاف لون أيقونة تصنيف لغة','name logo banner cover color icon category language')],
 ['commIcon',L('أيقونة المجتمع','Community icon'),'image',L('أيقونة شعار صورة المجتمع تغيير','community icon logo image change')],
 ['commCover',L('صورة الغلاف','Cover image'),'image',L('غلاف صورة تغيير','cover image change')],
 ['theme',L('الثيم والبانرات','Theme & banners'),'palette',L('ثيم لون خلفية أساسية ثانوية شعار بانرات تدرج نشر','theme color primary secondary background logo banners gradient publish')],
 ['designSizes',L('مقاسات التصاميم','Design sizes'),'ruler',L('مقاسات تصاميم أيقونة غلاف بانر بطاقة معلومات فقاعة إطار','design sizes icon cover banner card info bubble frame')],
 ['titleColors',L('ألوان الألقاب','Title colors'),'palette',L('ألوان ألقاب شارات وكيل قائد منسق','title badge colors agent leader curator')],
 ['modHistory',L('سجل الإشراف','Moderation history'),'scroll',L('سجل إشراف إجراءات تاريخ أيام','moderation history actions log days')],
 ['rules',L('القوانين والدستور','Rules & constitution'),'scroll',L('وصف قوانين دستور','description rules constitution')],
 ['genName',L('اسم المجتمع','Community name'),'pencil',L('اسم المجتمع تغيير','community name change')],
 ['genId',L('معرّف المجتمع','Community ID'),'link',L('معرّف رابط المجتمع slug','community id slug link')],
 ['genTagline',L('الشعار القصير','Tagline'),'note',L('شعار قصير سطر تعريف','tagline short line')],
 ['genTopics',L('المواضيع','Topics'),'layers',L('مواضيع تصنيف اهتمامات','topics categories interests')],
 ['genDesc',L('الوصف','Description'),'note',L('وصف المجتمع صورة','description image')],
 ['genLang',L('اللغة','Language'),'globe',L('لغة عربي english','language arabic english')],
 ['privacy',L('الخصوصية والظهور','Privacy & visibility'),'lock',L('خصوصية ظهور بحث إدراج استكشف دعوة انضمام موافقة خاص','privacy visibility search listing explore invite join approval private')],
 ['members',L('الأعضاء والحالات','Members & status'),'users',L('أعضاء حظر كتم طرد تحذير طلبات انضمام','members ban mute kick warn join requests')],
 ['roles',L('الأدوار','Roles'),'shield',L('وكيل قائد منسق ترقية ألوان شارات نقل قيادة وكالة','agent leader curator promote badge colors transfer')],
 ['leaders',L('القادة','Leaders'),'crown',L('قادة وكيل إضافة قائد إزالة نقل وكالة ترقية تخفيض','leaders agent add leader remove transfer agency promote demote')],
 ['curators',L('المنسقون','Curators'),'shield',L('منسقون إضافة منسق إزالة ترقية تخفيض','curators add curator remove promote demote')],
 ['rooms',L('الغرف','Rooms'),'chat',L('غرف دردشة إنشاء أرشفة حذف','rooms chat create archive delete')],
 ['content',L('المحتوى','Content'),'note',L('منشورات مثبت مميز مخفي حذف','posts pinned featured hidden delete')],
 ['reports',L('البلاغات والسجل','Reports & log'),'flag',L('بلاغات سجل إجراءات إشراف','reports audit moderation log')],
 ['announce',L('الإعلانات والبوست','Announcements & boost'),'announce',L('إعلان رسمي بوست إشعار الأعضاء تنبيه','announcement boost notify members')],
 ['broadcastCompose',L('بث جديد','New broadcast'),'announce',L('بث إشعار push رسالة الأعضاء','broadcast push compose')],
 ['broadcastRecent',L('البثوث الأخيرة','Recent broadcasts'),'announce',L('بثوث سابقة مجدولة','broadcasts recent scheduled')],
 ['broadcastDetail',L('تفاصيل البث','Broadcast details'),'announce',L('تفاصيل بث أرقام وصول','broadcast details stats')],
 ['events',L('الفعاليات الرسمية','Official events'),'calendar',L('فعاليات رسمية أحداث','official events')],
 ['appeals',L('الطعون','Appeals'),'shield',L('طعون فك حظر كتم','appeals unban unmute')],
 ['memberListAll',L('كل الأعضاء','All members'),'users',L('كل الأعضاء قائمة','all members list')],
 ['memberListNew',L('الأعضاء الجدد','New members'),'users',L('أعضاء جدد','new members')],
 ['memberListBanned',L('المحظورون','Banned members'),'users',L('محظورون حظر','banned members')],
];
const STUDIO_GROUPS=()=>[
 ['dashboard',L('لوحة التحكم','Dashboard'),'chart-up'],
 ['customize',L('التخصيص','Customize'),'tools'],
 ['membersHub',L('الأعضاء','Members'),'users'],
 ['stats',L('الإحصائيات','Stats'),'chart']];
const STUDIO_GROUP_OF={dashboard:'dashboard',overview:'dashboard',
 customize:'customize',layout:'customize',sidenav:'customize',modules:'customize',identity:'customize',commIcon:'customize',commCover:'customize',theme:'customize',designSizes:'customize',titleColors:'customize',rules:'customize',
 privacy:'customize',genName:'customize',genId:'customize',genTagline:'customize',genTopics:'customize',genDesc:'customize',genLang:'customize',rooms:'customize',content:'customize',danger:'customize',
 membersHub:'membersHub',members:'membersHub',broadcastCompose:'membersHub',broadcastRecent:'membersHub',broadcastDetail:'membersHub',events:'membersHub',appeals:'membersHub',memberListAll:'membersHub',memberListNew:'membersHub',memberListBanned:'membersHub',roles:'membersHub',leaders:'membersHub',curators:'membersHub',announce:'membersHub',welcome:'membersHub',
 reports:'membersHub',stats:'stats',modHistory:'stats'};
const studioGroupOf=tab=>tab.startsWith('module:')?'customize':(STUDIO_GROUP_OF[tab]||'dashboard');
const studioIsLanding=tab=>STUDIO_GROUPS().some(([g])=>g===tab);
function studioSectionLabel(tab){
  if(tab.startsWith('module:')){const m=MODULE_DEFS()[tab.slice(7)];return m?m.label:L('إعدادات الوحدة','Module settings');}
  const g=STUDIO_GROUPS().find(([x])=>x===tab);if(g)return g[1];
  const sec=[...STUDIO_SECTIONS(),['danger',L('منطقة الخطر','Danger zone')]].find(([x])=>x===tab);
  return sec?sec[1]:'RCM';
}
function studioBottomBarHtml(c,d){
  const group=studioGroupOf(studioTab);
  const pending=(d.joinRequests||[]).length+(d.reports||[]).filter(r=>r.status==='open').length;
  return `<nav class="studio-bottombar" aria-label="${L('أقسام RCM','RCM sections')}">
   ${STUDIO_GROUPS().map(([g,l,ic])=>`<button class="${group===g?'on':''}" onclick="openLeaderStudio(${c.id},'${g}','reset')">${icon(ic,20)}<span>${l}</span>${g==='membersHub'&&pending?`<span class="cnt">${pending}</span>`:''}</button>`).join('')}
  </nav>`;
}
function studioRowHtml(cid,tab,label,sub='',badge=0,val=''){
  return `<button class="studio-row" onclick="openLeaderStudio(${cid},'${tab}')">
   <span class="grow" style="min-width:0">${label}${sub?`<span class="sub">${sub}</span>`:''}</span>
   ${val?`<span class="val">${esc(val)}</span>`:''}
   ${badge?`<span class="studio-badge">${badge}</span>`:''}
   <span class="studio-chev">‹</span></button>`;
}
function studioGroupHead(title){return `<div class="studio-grouphead">${title}</div>`;}
function studioPrivacyLabel(c){
  return c.privacy==='approval'?L('يتطلب موافقة','Approval required')
    :c.privacy==='closed'?L('مغلق','Closed'):L('عام','Public');
}
function studioDashboardHtml(c,d){
  const pending=(d.joinRequests||[]).length;
  const openReports=(d.reports||[]).filter(r=>r.status==='open').length;
  const link=location.origin+'/c/'+(c.slug||'');
  const steps=[
   [!!(c.cover||c.banner),L('أضف صورة غلاف','Add a cover image'),'identity'],
   [!!c.logo,L('أضف شعار المجتمع','Add the community logo'),'identity'],
   [!!(c.color),L('أكمل ثيم مجتمعك','Complete your theme'),'identity'],
   [!!((c.topics||[]).length||c.category),L('أضف مواضيع لمجتمعك','Add topics to your community'),'genTopics'],
   [!!(c.description),L('صِف مجتمعك','Describe your community'),'genDesc'],
   [(c.listing||'listed')==='listed',L('أرسل المجتمع للإدراج في صفحة استكشف','Submit to be listed on the Explore page'),'privacy'],
   [(d.rooms||[]).length>0,L('أنشئ غرف دردشة','Create chat rooms'),'rooms'],
   [!!(c.welcomeMessage),L('اكتب رسالة ترحيب','Write a welcome message'),'welcome']];
  return `
  <div class="studio-hero" style="${commCoverBg(c)}">
    <div class="row" style="align-items:center;gap:13px">
      ${commLogo(c,74)}
      <span class="grow" style="min-width:0">
        <span class="studio-hero-name">${esc(c.name)}</span>
        <div class="studio-hero-meta">${c.members||0} ${L('عضو','Members')}</div>
        <span class="studio-hero-chip">${studioPrivacyLabel(c)}</span>
      </span>
    </div>
  </div>
  <div class="studio-idbar"><span>${L('معرّف المجتمع:','Community ID:')}</span><b class="grow ell">${esc(c.slug||('community-'+c.id))}</b>
    <button aria-label="${L('نسخ المعرّف','Copy ID')}" onclick="studioCopyText('${esc(c.slug||('community-'+c.id))}')">${icon('pencil',17)}</button></div>
  <button class="studio-linkbar" onclick="studioCopyText('${esc(link)}')"><span class="u">${esc(link)}</span>${icon('link',18)}</button>
  ${(c.invitePermission!=='leaders'||['agent','leader'].includes(c.role))?`<button class="studio-bigbtn solid" onclick="shareComm('${esc(c.slug||'')}')">${L('دعوة الأعضاء','Invite members')}</button>`:''}
  <button class="studio-bigbtn outline" onclick="studioSwitchCommunity(${c.id})">${L('تبديل المجتمع','Switch community')}</button>
  ${(pending||openReports)?`${studioGroupHead(L('يحتاج انتباهك','Needs your attention'))}
  <div class="studio-rows">
    ${pending?studioRowHtml(c.id,'members',L('طلبات الانضمام','Join requests'),'',pending):''}
    ${openReports?studioRowHtml(c.id,'reports',L('بلاغات مفتوحة','Open reports'),'',openReports):''}
  </div>`:''}
  ${studioGroupHead(L('الخطوات التالية','Next steps'))}
  <div class="studio-rows">
    ${steps.map(([done,label,tab])=>`<button class="studio-row" onclick="openLeaderStudio(${c.id},'${tab}')">
      <span class="studio-step-dot ${done?'done':''}">${done?'✓':''}</span>
      <span class="grow">${label}</span><span class="studio-chev">‹</span></button>`).join('')}
  </div>
  ${studioListingBtnHtml(c)}
  ${studioGroupHead(L('المجتمع','Community'))}
  <div class="studio-rows">
    ${studioRowHtml(c.id,'overview',L('محفظة المجتمع','Community wallet'),L('رصيد التبرعات وسجلها','Donation balance & history'))}
  </div>`;
}
function studioCustomizeHtml(c,d){
  const m=modulesOf(c),defs=MODULE_DEFS();
  const tileIds=['chat','posts','wiki','categories','ranking'];
  const modules=tileIds.map(id=>[id,defs[id].icon,defs[id].label,defs[id].color]);
  return `
  ${studioGroupHead(L('الوحدات النشطة','Active modules'))}
  <div class="studio-modules">
    ${modules.map(([id,ic,l,color])=>`<button class="studio-module" style="background:${m.enabled[id]?color:'#94a3b8'}" onclick="openLeaderStudio(${c.id},'${m.enabled[id]?'module:'+id:'modules'}')">${icon(ic,22)}<span>${l}</span></button>`).join('')}
    <button class="studio-module" style="background:#475569" onclick="openLeaderStudio(${c.id},'modules')">${icon('layers',27)}<span>${L('عرض المزيد','See More','Ver más')}</span></button>
  </div>
  <button class="studio-bigbtn outline" style="margin-top:12px" onclick="openLeaderStudio(${c.id},'modules')">${L('إدارة الوحدات','Manage Modules','Gestionar módulos')}</button>
  ${studioGroupHead(L('التنقل','Navigation'))}
  <div class="studio-rows">
    ${studioRowHtml(c.id,'layout',L('تخطيط الصفحة الرئيسية','Home page layout'),L('ترتيب الصفحات والغرف والمثبّت والمميز','Order pages, rooms, pinned & featured'))}
    ${studioRowHtml(c.id,'sidenav',L('تنقل القائمة الجانبية','Side panel navigation'),L('مستويان وإظهار الصفحات ولون الأيقونات','Two levels, page visibility & icon color'))}
    ${studioRowHtml(c.id,'rooms',L('غرف الدردشة','Chat rooms'),L('إنشاء وأرشفة وحذف الغرف','Create, archive & delete rooms'))}
    ${studioRowHtml(c.id,'content',L('المحتوى','Content'),L('تثبيت وتمييز وإخفاء المنشورات','Pin, feature & hide posts'))}
  </div>
  ${studioGroupHead(L('المظهر','Appearance'))}
  <div class="studio-rows">
    ${studioRowHtml(c.id,'commIcon',L('أيقونة المجتمع','Community icon'),L('المقاس المعتمد','Adopted size'),0,'1024×1024')}
    ${studioRowHtml(c.id,'commCover',L('صورة الغلاف','Cover image'),L('صورة بداية المجتمع','Community start image'),0,'900×1600')}
    ${studioRowHtml(c.id,'theme',L('بانر المجتمع','Community banner'),L('البانرات والتدرج','Banners & gradient'),0,'1600×900')}
    ${studioRowHtml(c.id,'theme',L('الثيم','Theme'),L('لون الثيم والخلفيتان والشعار','Theme color, backgrounds & logo'))}
  </div>
  <button class="studio-row studio-row-gold" onclick="openLeaderStudio(${c.id},'designSizes')">
    <span class="theme-ic" style="background:#22c55e">${icon('ruler',20)}</span>
    <span class="grow" style="min-width:0">${L('مقاسات التصاميم','Design sizes')}<span class="sub">${L('صفحة خاصة بكل المقاسات المعتمدة','A dedicated page with every adopted size')}</span></span>
    <span class="studio-new-badge">${L('جديد','New')}</span><span class="studio-chev">‹</span></button>
  <div class="studio-rows">
    ${studioRowHtml(c.id,'titleColors',L('ألوان الألقاب','Title colors'),L('لون شارة كل دور بجانب الاسم','Badge color for each role next to the name'))}
  </div>
  ${studioGroupHead(L('عام','General'))}
  <div class="studio-rows">
    ${studioRowHtml(c.id,'genName',L('الاسم','Name'),'',0,c.name)}
    ${studioRowHtml(c.id,'genId',L('معرّف المجتمع','Community ID'),'',0,c.slug||'')}
    ${studioRowHtml(c.id,'genTagline',L('الشعار القصير','Tagline'),'',0,c.tagline||'')}
    ${studioRowHtml(c.id,'genTopics',L('المواضيع','Topics'),'',0,(c.topics&&c.topics.length?c.topics.join('، '):c.category||''))}
    ${studioRowHtml(c.id,'genDesc',L('الوصف','Description'))}
    ${studioRowHtml(c.id,'rules',L('القوانين والدستور','Rules & constitution'))}
    ${studioRowHtml(c.id,'genLang',L('اللغة','Language'),'',0,c.language==='English'?'English':c.language==='Spanish'?'Español':L('العربية','Arabic','Árabe'))}
    ${studioRowHtml(c.id,'privacy',L('الخصوصية والظهور','Privacy / visibility'),'',0,studioPrivacyLabel(c))}
    ${studioRowHtml(c.id,'welcome',L('رسالة الترحيب','Welcome message'),'',0,c.welcomeMessage||'')}
  </div>
  ${c.role==='agent'?`${studioGroupHead(L('الدعم والخطر','Support & danger'))}
  <div class="studio-rows">
    ${studioRowHtml(c.id,'danger',L('منطقة الخطر','Danger zone'),L('أرشفة أو حذف المجتمع نهائيًا','Archive or permanently delete the community'))}
  </div>`:''}`;
}
function studioMembersHubHtml(c,d){
  const pending=(d.joinRequests||[]).length;
  const openReports=(d.reports||[]).filter(r=>r.status==='open').length;
  const banned=(d.members||[]).filter(m=>m.status==='banned').length;
  const leaders=(d.members||[]).filter(m=>m.role==='leader').length;
  const curators=(d.members||[]).filter(m=>m.role==='curator').length;
  return `
  ${studioGroupHead(L('البث عبر إشعارات الجوال','Broadcast via push notifications'))}
  <div class="studio-rows">
    ${studioRowHtml(c.id,'broadcastCompose',L('إنشاء','Compose'),L('أرسل إشعار جوال لكل الأعضاء','Send a push notification to all members'))}
    ${studioRowHtml(c.id,'broadcastRecent',L('البثوث الأخيرة','Recent Broadcasts'),L('شوف البثوث الحالية والسابقة','See current and historical Broadcasts'))}
  </div>
  ${studioGroupHead(L('المميزات','Features'))}
  <div class="studio-rows">
    ${studioRowHtml(c.id,'rules',L('القوانين والدستور','Guidelines & constitution'))}
    ${studioRowHtml(c.id,'events',L('الفعاليات الرسمية','Official events'))}
    <div class="studio-row"><span class="grow">${L('رسالة الترحيب','Welcome Message')}
      <span class="sub">${c.welcomeMessage?esc(c.welcomeMessage.slice(0,60)):L('لا نص بعد — اكتبه من قسم رسالة الترحيب','No text yet')}</span></span>
      <button class="btn" onclick="openLeaderStudio(${c.id},'welcome')">${L('تعديل النص','Edit text')}</button>
      <span class="studio-gen-switch"><input type="checkbox" ${c.welcomeEnabled!==false?'checked':''}
        onchange="toggleWelcomeMessage(${c.id},this.checked)"><i></i></span></div>
  </div>
  ${studioGroupHead(L('الأعضاء','Members'))}
  <div class="studio-rows">
    ${studioRowHtml(c.id,'memberListAll',L('كل الأعضاء','All Members'),'',0,String((d.members||[]).length))}
    ${studioRowHtml(c.id,'memberListNew',L('الأعضاء الجدد','New Members'),L('انضموا آخر 7 أيام','Joined in the last 7 days'))}
    ${studioRowHtml(c.id,'memberListBanned',L('الأعضاء المحظورون','Banned Members'),'',(d.bannedMembers||[]).length)}
    ${studioRowHtml(c.id,'members',L('طلبات الانضمام','Join Request'),'',pending)}
    ${studioRowHtml(c.id,'appeals',L('الطعون','Appeals'),L('طلبات فك الحظر والكتم','Ban & mute appeals'),(d.appeals||[]).filter(a=>a.status==='pending').length)}
  </div>
  ${studioGroupHead(L('فريق الإدارة','Management team'))}
  <div class="studio-rows">
    ${studioRowHtml(c.id,'leaders',L('الوكيل والقادة','Agent & leaders'),'',0,String(leaders+((d.members||[]).some(m=>m.role==='agent')?1:0)))}
    ${studioRowHtml(c.id,'curators',L('المنسقون','Curators'),'',0,String(curators))}
    ${studioRowHtml(c.id,'roles',L('الأدوار المعلقة والترقيات','Pending roles & promotions'),L('الترقية والتنزيل من قسم الأدوار فقط','Promote & demote only from Roles'))}
  </div>`;
}
function studioStatsHtml(c,d){
  const a=d.analytics||{};
  const seg=`<div class="studio-seg">
    <button class="${studioStatsTab==='overall'?'on':''}" onclick="studioStatsTab='overall';openLeaderStudio(${c.id},'stats')">${L('العامة','Overall')}</button>
    <button class="${studioStatsTab==='moderation'?'on':''}" onclick="studioStatsTab='moderation';openLeaderStudio(${c.id},'stats')">${L('الإشراف','Moderation')}</button>
  </div>`;
  if(studioStatsTab==='moderation'){
    const reports=d.reports||[],members=d.members||[],audit=d.audit||[];
    const since7=Date.now()-7*864e5;
    // Leaders list = management team only (agent/leaders/curators).
    // Regular members' audit actions never enter this list or its total.
    const staffIds=new Set(members.filter(m=>['agent','leader','curator'].includes(m.role)).map(m=>m.id));
    const staffAudit7=audit.filter(x=>x.createdAt>=since7&&staffIds.has(x.actorId));
    const byActor={};
    staffAudit7.forEach(x=>{byActor[x.actorId]=(byActor[x.actorId]||0)+1;});
    const modLeaders=(a.moderation&&a.moderation.leaders)||[];
    const leaders=modLeaders.length
      ?modLeaders.map(m=>({m,n:m.modActions7||0,minutes:m.minutes7||0}))
      :Object.entries(byActor).map(([uid,n])=>({m:members.find(m=>m.id===+uid),n,minutes:0}))
        .filter(x=>x.m&&staffIds.has(x.m.id)).sort((x,y)=>y.n-x.n);
    const rows=[
     [L('بلاغات مفتوحة','Open reports'),reports.filter(r=>r.status==='open').length],
     [L('بلاغات مغلقة','Closed reports'),reports.filter(r=>r.status!=='open').length],
     [L('مجموع التحذيرات','Total warnings'),members.reduce((s,m)=>s+(m.warnings||0),0)],
     [L('مجموع الضربات','Total strikes'),members.reduce((s,m)=>s+(m.strikes||0),0)],
     [L('أعضاء محظورون','Banned members'),members.filter(m=>m.status==='banned').length],
     [L('أعضاء مكتومون الآن','Muted right now'),members.filter(m=>m.mutedUntil>Date.now()).length],
     [L('إجراءات إشرافية آخر 7 أيام','Moderation actions, last 7 days'),staffAudit7.length]];
    return `${seg}
    ${studioGroupHead(L('إحصائيات الإشراف','Moderation stats'))}
    <div class="studio-rows">${rows.map(([l,n])=>`<div class="studio-stat-row"><span>${l}</span><span class="n">${n}</span></div>`).join('')}</div>
    ${studioGroupHead(L('القادة','Leaders'))}
    <p class="muted" style="padding:0 4px 8px">${L('عدد إجراءات الإشراف (آخر 7 أيام)','Number of moderation actions (Last 7 Days)')}: ${(a.moderation&&a.moderation.actions7)??staffAudit7.length}</p>
    <div class="studio-rows">
      ${leaders.map(({m,n,minutes})=>`<button class="studio-row" onclick="window._modHistActor=${m.id};openLeaderStudio(${c.id},'modHistory')">${avatar(m,42)}
        <span class="grow" style="min-width:0">${nameHtml(m,m.level)}<span class="sub">${roleLabel(m.role)} • ${L('الوقت المستغرق','Time Spent')}: ${minutes||0}+ Mins</span></span>
        <span class="val" style="font-size:calc(15px*var(--fs,1));font-weight:800;color:#55556e">${n}</span><span class="studio-chev">‹</span></button>`).join('')
        ||`<div class="studio-stat-row"><span class="muted">${L('لا إجراءات إشرافية آخر 7 أيام','No moderation actions in the last 7 days')}</span></div>`}
    </div>
    <div class="studio-rows" style="margin-top:12px">
      <button class="studio-row" onclick="window._modHistActor=null;openLeaderStudio(${c.id},'modHistory')"><span class="grow">${L('سجل الإشراف','Moderation history')}<span class="sub">${L('كل الإجراءات مجمعة بالأيام','All actions grouped by day')}</span></span><span class="studio-chev">‹</span></button>
      ${studioRowHtml(c.id,'reports',L('البلاغات','Reports'))}
    </div>`;
  }
  const trend=a.trend||[];
  const maxTrend=Math.max(1,...trend.map(t=>(t.joined||0)+(t.posts||0)+(t.messages||0)+(t.checkins||0)));
  const o=a.overall||{};
  const rows=[
   [L('أعضاء جدد اليوم','New Members Today'),o.newMembersToday??a.joined24??0],
   [L('إجمالي المنشورات المنشأة','Total Posts Created'),o.totalPosts??0],
   [L('إجمالي الوقت المستغرق (ساعات)','Total Time Spent (Hours)'),o.totalHours??0],
   [L('الأعضاء النشطون يوميًا','Daily Active Members'),o.dailyActive??0],
   [L('الأعضاء النشطون أسبوعيًا','Weekly Active Members'),o.weeklyActive??a.activeUnique7??0],
   [L('الأعضاء النشطون شهريًا','Monthly Active Members'),o.monthlyActive??0],
   [L('إجمالي الأعضاء','Total Members'),o.totalMembers??a.members??0],
   [L('منشورات آخر 7 أيام','Posts, last 7 days'),a.posts7||0],
   [L('رسائل آخر 7 أيام','Messages, last 7 days'),a.messages7||0],
   [L('متصلون الآن','Online now'),a.online||0]];
  return `${seg}
  ${studioGroupHead(L('إحصائياتك العامة','Your overall stats'))}
  <div class="studio-rows">${rows.map(([l,n])=>`<div class="studio-stat-row"><span>${l}</span><span class="n">${n}</span></div>`).join('')}</div>
  ${studioGroupHead(L('نشاط آخر 7 أيام','Activity, last 7 days'))}
  <div class="studio-bars">
    ${trend.map(t=>{const total=(t.joined||0)+(t.posts||0)+(t.messages||0)+(t.checkins||0);
      return `<div class="studio-bar-col" title="${esc(t.day)}: ${total}"><div class="studio-bar" style="height:${Math.max(4,Math.round(total/maxTrend*78))}px"></div><span>${esc(String(t.day).slice(5))}</span></div>`;}).join('')}
  </div>
  <p class="muted" style="padding:10px 4px;line-height:1.8">${L('إحصائياتك العامة تتحدث يوميًا!','Your overall stats are updated daily!')} <button class="chip" onclick="toast('${L('الأرقام من بيانات مجتمعك الفعلية: الانضمام والمنشورات ووقت النشاط والحضور.','Numbers come from your real community data: joins, posts, activity time and check-ins.')}')">Learn more</button></p>
`;
}
function studioCopyText(text){
  if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(text).then(()=>toast(L('تم النسخ ✓','Copied ✓'))).catch(()=>toast(text));
  else toast(text);
}
function studioSwitchCommunity(cid){
  const mine=(((boot&&boot.myCommunities&&boot.myCommunities.length)?boot.myCommunities:(boot&&boot.communities)||[])).filter(x=>x.joined&&!x.archived&&['agent','leader'].includes(x.role));
  if(mine.length<=1){toast(L('ما عندك مجتمع ثاني تقوده حاليًا','You do not lead another community yet'));return;}
  openSheet(`<div class="sheet-head"><b>${L('تبديل المجتمع','Switch community')}</b>
    <button class="icon-btn" onclick="closeSheet()">${icon('x',18)}</button></div>
   ${mine.map(x=>`<button class="mrow" onclick="closeSheet();openLeaderStudio(${x.id},'dashboard','reset')">${commLogo(x,42)}
     <span class="grow">${esc(x.name)}<br><span class="muted">${x.members||0} ${L('عضو','Members')} • ${roleLabel(x.role)}</span></span>
     ${x.id===cid?icon('check',18):'<span class="studio-chev">‹</span>'}</button>`).join('')}`);
}
function studioMenu(cid,isAgent){
  openSheet(`<div class="sheet-head"><b>${L('خيارات RCM','RCM options')}</b>
    <button class="icon-btn" onclick="closeSheet()">${icon('x',18)}</button></div>
   <button class="mrow" onclick="closeSheet();studioSwitchCommunity(${cid})">${icon('refresh',19)}<span class="grow">${L('تبديل المجتمع','Switch community')}</span></button>
   <button class="mrow" onclick="closeSheet();openCommunity(${cid})">${icon('home',19)}<span class="grow">${L('فتح المجتمع','Open community')}</span></button>
   ${isAgent?`<button class="mrow" style="color:#e5484d" onclick="closeSheet();openLeaderStudio(${cid},'danger')">${icon('alert',19)}<span class="grow">${L('منطقة الخطر','Danger zone')}</span></button>`:''}`);
}
function filterStudioSections(q,cid){
  q=String(q||'').trim().toLowerCase();
  const box=document.getElementById('studioSearchResults');if(!box)return;
  if(!q){box.innerHTML='';box.classList.add('hidden');return;}
  const secs=[...STUDIO_GROUPS().map(([t,l,ic])=>[t,l,ic,l]),
    ...STUDIO_SECTIONS(),
    ...(studioData&&studioData.community&&studioData.community.role==='agent'
      ?[['danger',L('منطقة الخطر','Danger zone'),'alert',L('أرشفة حذف مجتمع','archive delete community')]]:[])];
  const hits=secs.filter(([t,l,ic,kw])=>(l+' '+kw).toLowerCase().includes(q)).slice(0,6);
  box.innerHTML=hits.length
    ?hits.map(([t,l,ic])=>`<button onclick="openLeaderStudio(${cid},'${t}')">${icon(ic,18)} ${l}</button>`).join('')
    :`<button disabled>${L('لا قسم يطابق بحثك','No section matches your search')}</button>`;
  box.classList.remove('hidden');
}
function studioSearchEnter(cid,input){
  const q=String(input.value||'').trim().toLowerCase();if(!q)return;
  const first=document.querySelector('#studioSearchResults button:not([disabled])');
  if(first)first.click();
}
function markStudioDirty(){
  studioDirty=true;
  const bar=document.getElementById('studioSaveBar');
  if(bar)bar.classList.remove('hidden');
}
function studioSaveBarHtml(cid){
  return `<div class="studio-savebar ${studioDirty?'':'hidden'}" id="studioSaveBar">
   <span class="grow" style="font-size:calc(12px*var(--fs,1));font-weight:800">${L('عندك تغييرات غير محفوظة','You have unsaved changes')}</span>
   <button class="btn" onclick="window._homeDraft=null;window._sideDraft=null;studioDirty=false;openLeaderStudio(${cid},studioTab)">${L('تجاهل','Discard')}</button>
   <button class="btn gold" id="studioSaveBtn" onclick="saveStudioForm(${cid})">${icon('check',16)} ${L('حفظ','Save')}</button></div>`;
}
function orderRowHtml(kind,id,title,sub,idx,total,extra=''){
  return `<div class="order-row" data-order-kind="${kind}" data-order-id="${esc(String(id))}">
   <span class="grip" data-grip title="${L('اسحب للترتيب','Drag to reorder')}" aria-hidden="true">⠿</span>
   <span class="num">${idx+1}</span>
   <span class="grow" style="min-width:0"><b style="font-size:calc(13px*var(--fs,1))">${title}</b>${sub?`<br><span class="muted">${sub}</span>`:''}</span>
   ${extra}
   <span class="order-btns">
    <button type="button" aria-label="${L('تقديم','Move up')}" ${idx===0?'disabled':''} onclick="moveOrderRow(this,-1)">↑</button>
    <button type="button" aria-label="${L('تأخير','Move down')}" ${idx===total-1?'disabled':''} onclick="moveOrderRow(this,1)">↓</button>
   </span></div>`;
}
function refreshOrderRows(kind){
  const rows=[...document.querySelectorAll(`[data-order-kind="${kind}"]`)];
  rows.forEach((r,i)=>{
    r.querySelector('.num').textContent=i+1;
    const btns=r.querySelectorAll('.order-btns button');
    const locked=r.dataset.orderKind==='tab'&&r.dataset.orderId==='trend';
    if(btns[0])btns[0].disabled=i===0||locked||(rows[i-1]&&rows[i-1].dataset.orderId==='trend');
    if(btns[1])btns[1].disabled=i===rows.length-1||locked;
  });
}
function moveOrderRow(btn,dir){
  const row=btn.closest('[data-order-kind]');if(!row)return;
  const sib=dir<0?row.previousElementSibling:row.nextElementSibling;
  if(!sib||sib.dataset.orderKind!==row.dataset.orderKind)return;
  if(row.dataset.orderKind==='tab'&&(row.dataset.orderId==='trend'||sib.dataset.orderId==='trend'))return; // Trend fixed first
  if(dir<0)row.parentNode.insertBefore(row,sib);else row.parentNode.insertBefore(sib,row);
  refreshOrderRows(row.dataset.orderKind);markStudioDirty();
}
function bindOrderDrag(){
  document.querySelectorAll('[data-grip]').forEach(grip=>{
    grip.addEventListener('pointerdown',e=>{
      const row=grip.closest('[data-order-kind]');if(!row)return;
      if(row.dataset.orderKind==='tab'&&row.dataset.orderId==='trend')return; // Trend fixed first
      e.preventDefault();row.classList.add('dragging');
      const kind=row.dataset.orderKind;
      const move=ev=>{
        const rows=[...document.querySelectorAll(`[data-order-kind="${kind}"]`)];
        for(const other of rows){
          if(other===row)continue;
          if(kind==='tab'&&other.dataset.orderId==='trend')continue;
          const r=other.getBoundingClientRect(),mid=r.top+r.height/2;
          if(ev.clientY<mid&&row.compareDocumentPosition(other)&Node.DOCUMENT_POSITION_FOLLOWING){
            row.parentNode.insertBefore(row,other);break;}
          if(ev.clientY>mid&&row.compareDocumentPosition(other)&Node.DOCUMENT_POSITION_PRECEDING){
            row.parentNode.insertBefore(other,row);break;}
        }
        refreshOrderRows(kind);
      };
      const up=()=>{row.classList.remove('dragging');markStudioDirty();
        document.removeEventListener('pointermove',move);
        document.removeEventListener('pointerup',up);};
      document.addEventListener('pointermove',move);
      document.addEventListener('pointerup',up);
    });
  });
}
const orderIds=kind=>[...document.querySelectorAll(`[data-order-kind="${kind}"]`)].map(r=>r.dataset.orderId);
function editStudioPage(cid,pageId){
  const pg=(window._studioPages||[]).find(x=>x.id===pageId);if(!pg)return;
  $('#stPageTitle').value=pg.title;$('#stPageBody').value=pg.body||'';$('#stPageId').value=pageId;
  $('#stPageBtn').textContent=L('حفظ تعديل الصفحة','Save page edit');
  $('#stPageTitle').focus();
}
async function saveStudioPage(cid){
  const title=($('#stPageTitle')||{}).value||'',body=($('#stPageBody')||{}).value||'';
  const pageId=+($('#stPageId')||{}).value||0;
  if(!title.trim()){toast(L('اكتب عنوان الصفحة أولًا','Write a page title first'));return;}
  try{
    await post(`/api/communities/${cid}/pages`,{title,body,pageId});
    toast(pageId?L('انحفظ تعديل الصفحة ✓','Page edit saved ✓'):L('انضافت الصفحة وصارت تبويبًا في المجتمع ✓','Page added as a community tab ✓'));
    studioDirty=false;openLeaderStudio(cid,'layout');
  }catch(e){toast(e.message);}
}
async function deleteStudioPage(cid,pageId){
  const pg=(window._studioPages||[]).find(x=>x.id===pageId);
  if(!confirm(L('حذف صفحة «'+(pg?pg.title:'')+'» نهائيًا؟','Delete page "'+(pg?pg.title:'')+'" permanently?')))return;
  try{
    await post(`/api/communities/${cid}/pages-delete`,{pageId});
    toast(L('انحذفت الصفحة ✓','Page deleted ✓'));
    studioDirty=false;openLeaderStudio(cid,'layout');
  }catch(e){toast(e.message);}
}
async function deleteStudioTab(cid,tab){
  const label=(window._studioTabLabels||{})[tab]||tab;
  const builtIn=!tab.startsWith('page:');
  if(!confirm(builtIn
    ?L('حذف صفحة «'+label+'» من المجتمع؟ تقدر تسترجعها من RCM متى ما بغيت.','Delete the "'+label+'" page from the community? You can restore it from RCM anytime.')
    :L('حذف صفحة «'+label+'» نهائيًا؟','Delete page "'+label+'" permanently?')))return;
  try{
    await post(`/api/communities/${cid}/tabs-delete`,{tab});
    toast(L('انحذفت الصفحة من المجتمع ✓','Page deleted from the community ✓'));
    studioDirty=false;openLeaderStudio(cid,'layout');
  }catch(e){toast(e.message);}
}
async function restoreStudioTab(cid,tab){
  try{
    await post(`/api/communities/${cid}/tabs-restore`,{tab});
    toast(L('رجعت الصفحة للمجتمع ✓','Page restored to the community ✓'));
    studioDirty=false;openLeaderStudio(cid,'layout');
  }catch(e){toast(e.message);}
}
/* ===== Home Page Layout + Side Panel Navigation (studio) ===== */
function homeDraftOf(c){
  if(!window._homeDraft||window._homeDraft.cid!==c.id)
    window._homeDraft={cid:c.id,layout:homeLayoutOf(c).map(e=>({key:e.key,alias:e.alias||''})),
      start:communityStartTab(c),urlPages:(c.urlPages||[]).map(x=>({...x})),edit:false};
  return window._homeDraft;
}
function homeDraftLabel(c,key){
  const d=homeDraftOf(c);
  const entry=d.layout.find(e=>e.key===key);
  if(entry&&entry.alias)return entry.alias;
  if(c.pageAliases&&c.pageAliases[key])return c.pageAliases[key];
  const pages=HOME_PAGES();if(pages[key])return pages[key].label;
  if(key.startsWith('page:')){const pg=(c.customPages||[]).find(x=>'page:'+x.id===key);return pg?pg.title:key;}
  if(key.startsWith('url:')){const pg=d.urlPages.find(x=>'url:'+x.id===key);return pg?pg.title:key;}
  if(key.startsWith('room:')){
    const r=(window._studioRooms||[]).find(x=>'room:'+x.id===key);
    return r?r.name:L('غرفة دردشة','Chatroom','Sala de chat');}
  if(key.startsWith('category:'))return POST_CATEGORY_LABELS()[key.slice(9)]||key.slice(9);
  return key;
}
function homeLayoutHtml(c,d){
  const draft=homeDraftOf(c);
  window._studioRooms=d.rooms||[];
  const row=(e,i)=>{
    const meta=homePageIcon(e.key);
    return `<div class="order-row">
     <span class="num">${i+1}</span>
     <span class="menu-ic" style="background:${esc(meta.color)};flex:none">${icon(meta.icon,18)}</span>
     <button type="button" class="grow" style="text-align:start;background:none;border:0;color:inherit;font:inherit;cursor:pointer;min-width:0"
       onclick="homePageDialog(${c.id},'${e.key}')">
       <b style="font-size:calc(13.5px*var(--fs,1))" dir="auto">${esc(homeDraftLabel(c,e.key))}</b>
       ${draft.start===e.key?`<span class="chip" style="background:#2ea6ff;color:#fff;font-weight:900;margin-inline-start:6px">${L('صفحة البداية','Start Page','Página inicial')}</span>`:''}
     </button>
     ${draft.edit?`<span class="order-btns">
       <button type="button" aria-label="${L('تقديم','Move up')}" ${i===0?'disabled':''} onclick="homeMove(${c.id},${i},-1)">↑</button>
       <button type="button" aria-label="${L('تأخير','Move down')}" ${i===draft.layout.length-1?'disabled':''} onclick="homeMove(${c.id},${i},1)">↓</button>
       <button type="button" aria-label="${L('حذف','Delete')}" style="color:#e5484d" onclick="homeRemove(${c.id},'${e.key}')">✕</button>
     </span>`:''}
    </div>`;};
  const adds=[];
  for(let i=draft.layout.length;i<10;i++)
    adds.push(`<button type="button" class="order-row" style="width:100%;cursor:pointer;color:#16a34a;font-weight:900" onclick="homeSelectPage(${c.id})">
      <span class="num">${i+1}</span><span class="grow" style="text-align:start">${L('إضافة...','Add...','Añadir...')}</span>${icon('plus',18)}</button>`);
  return `<div class="studio-sec">
    <div class="row"><h3 class="grow" style="margin:0">${icon('layers',17)} ${L('تخطيط الصفحة الرئيسية','Home Page Layout','Diseño de la página principal')}</h3>
    <button class="btn" onclick="homeToggleEdit(${c.id})">${draft.edit?L('تم','Done','Listo'):L('تعديل','Edit','Editar')}</button></div>
    <p class="hint">${L('اضغط أي صفحة لتغيير اسمها المستعار أو جعلها صفحة البداية. Edit للحذف والترتيب، ثم احفظ من الشريط أسفل الشاشة.','Tap a page to set its alias or make it the start page. Edit to delete and reorder, then save below.','Toca una página para cambiar su alias o hacerla inicial.')}</p>
    <div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:8px 2px">TAB ENTRIES (MAX 10)</div>
    ${draft.layout.map(row).join('')}${adds.join('')}
    <button class="btn primary block" style="margin-top:12px" onclick="openLeaderStudio(${c.id},'modules')">${L('إدارة الوحدات','Manage Modules','Gestionar módulos')}</button>
  </div>`;
}
function homeRerender(cid){const d=window._homeDraft;openLeaderStudio(cid,'layout').then(()=>{if(d&&d.dirty)markStudioDirty();});}
function homeToggleEdit(cid){
  const c=curComm;if(!c)return;const d=homeDraftOf(c);d.edit=!d.edit;homeRerender(cid);
}
function homeMove(cid,i,dir){
  const d=homeDraftOf(curComm);const j=i+dir;
  if(j<0||j>=d.layout.length)return;
  [d.layout[i],d.layout[j]]=[d.layout[j],d.layout[i]];
  homeDraftOf(curComm).dirty=true;markStudioDirty();homeRerender(cid);
}
function homeRemove(cid,key){
  const d=homeDraftOf(curComm);
  if(d.layout.length<=1){toast(L('لا يمكن حذف آخر صفحة','You cannot delete the last page','No puedes eliminar la última página'));return;}
  d.layout=d.layout.filter(e=>e.key!==key);
  if(d.start===key)d.start=d.layout[0].key;
  homeDraftOf(curComm).dirty=true;markStudioDirty();homeRerender(cid);
}
function homeAddKey(cid,key){
  const d=homeDraftOf(curComm);
  if(d.layout.some(e=>e.key===key)){toast(L('الصفحة موجودة أصلًا','Page already added','La página ya está'));return;}
  if(d.layout.length>=10){toast(L('وصلت حد الصفحات (10)','Page limit reached (10)','Límite de páginas (10)'));return;}
  d.layout.push({key,alias:''});markStudioDirty();closeSheet();homeRerender(cid);
}
function homePageDialog(cid,key){
  const c=curComm,d=homeDraftOf(c),entry=d.layout.find(e=>e.key===key);if(!entry)return;
  openSheet(`<h3 dir="auto">${esc(homeDraftLabel(c,key))}</h3>
   <label class="lbl" for="homeAlias">${L('اسم مستعار','Alias','Alias')}</label>
   <input id="homeAlias" maxlength="40" value="${esc(entry.alias||'')}" placeholder="${L('أضف اسمًا مستعارًا...','Add an alias...','Añade un alias...')}">
   <label class="row" style="gap:9px;margin:14px 2px;cursor:pointer">
     <input type="checkbox" id="homeStart" ${d.start===key?'checked':''} style="width:20px;height:20px">
     <span><b>${L('اجعلها صفحة البداية','Set as the start page','Establecer como página inicial')}</b></span></label>
   <div class="row" style="gap:9px">
     <button class="btn grow" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar')}</button>
     <button class="btn primary grow" onclick="homePageDialogDone(${cid},'${key}')">${L('تم','Done','Listo')}</button>
   </div>`);
}
function homePageDialogDone(cid,key){
  const d=homeDraftOf(curComm),entry=d.layout.find(e=>e.key===key);if(!entry)return;
  entry.alias=($('#homeAlias')||{}).value.trim().slice(0,40);
  if(($('#homeStart')||{}).checked)d.start=key;
  markStudioDirty();closeSheet();homeRerender(cid);
}
function homeSelectPage(cid){
  const c=curComm,d=homeDraftOf(c);
  const inLayout=new Set(d.layout.map(e=>e.key));
  const defs=Object.keys(HOME_PAGES()).filter(k=>k!=='home'&&!inLayout.has(k));
  const rooms=(window._studioRooms||[]).filter(r=>!r.archived&&!inLayout.has('room:'+r.id));
  const cats=Object.keys(POST_CATEGORY_LABELS()).filter(cat=>!inLayout.has('category:'+cat));
  const customs=(c.customPages||[]).filter(pg=>!inLayout.has('page:'+pg.id));
  const modulePages=MODULE_AVAILABLE_CLIENT.filter(id=>modulesOf(c).enabled[id]&&!inLayout.has('module:'+id));
  const row=(key,label,meta)=>`<button class="menu-item" style="color:inherit" onclick="homeAddKey(${cid},'${key}')">
    <span class="menu-ic" style="background:${esc(meta.color)}">${icon(meta.icon,18)}</span>
    <span class="grow" dir="auto">${esc(label)}</span>${icon('plus',16)}</button>`;
  openSheet(`<h3>${L('اختر صفحة','Select a Page','Selecciona una página')}</h3>
   <div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:10px 2px">DEFAULT PAGES</div>
   ${defs.map(k=>row(k,HOME_PAGES()[k].label,HOME_PAGES()[k])).join('')||`<p class="muted">${L('كل الصفحات الافتراضية مضافة','All default pages are added','Todas las páginas están añadidas')}</p>`}
   ${customs.length?`<div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:14px 2px">${L('صفحات مخصصة','CUSTOM PAGES','PÁGINAS PERSONALIZADAS')}</div>
   ${customs.map(pg=>row('page:'+pg.id,pg.title,{icon:'note',color:'#ec4899'})).join('')}`:''}
   ${modulePages.length?`<div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:14px 2px">${L('صفحات الوحدات','MODULE PAGES','PÁGINAS DE MÓDULOS')}</div>
   ${modulePages.map(id=>row('module:'+id,MODULE_DEFS()[id].label,MODULE_DEFS()[id])).join('')}`:''}
   <div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:14px 2px">ADD NEW PAGE</div>
   <p class="hint">${L('اختر من غرف الدردشة العامة الموجودة','Pick from existing Public Chatrooms','Elige salas públicas existentes')}</p>
   ${rooms.map(r=>row('room:'+r.id,r.name,{icon:'chat',color:'#22c55e'})).join('')||`<p class="muted">${L('لا غرف متاحة للإضافة','No rooms available to add','No hay salas disponibles')}</p>`}
   <p class="hint" style="margin-top:12px">${L('اختر من تصنيفات المنشورات الموجودة','Pick from existing Post Categories','Elige categorías existentes')}</p>
   ${cats.map(cat=>row('category:'+cat,POST_CATEGORY_LABELS()[cat],{icon:'layers',color:'#6366f1'})).join('')}
   <p class="hint" style="margin-top:12px">${L('إدخال رابط','Input URL','Introducir URL')}</p>
   <input id="homeUrlTitle" maxlength="40" placeholder="${L('اسم الصفحة','Page name','Nombre de la página')}">
   <input id="homeUrl" dir="ltr" style="text-align:left" placeholder="https://…">
   <button class="btn primary block" onclick="homeAddUrl(${cid})">${L('إضافة الرابط','Add URL','Añadir URL')}</button>
   <p class="hint" style="margin-top:14px">${L('فعّل الوحدات اللي تحتاجها من إدارة الوحدات — التفعيل يضيف الصفحة للتخطيط وإلغاؤه يحذفها.','Enable the modules you need in Manage Modules — enabling adds the page, disabling removes it.','Activa los módulos que necesites.')}</p>
   <button class="btn block" onclick="homeManageModules(${cid})">${L('إدارة الوحدات','Manage Modules','Gestionar módulos')}</button>`);
}
function homeAddUrl(cid){
  const d=homeDraftOf(curComm);
  const title=($('#homeUrlTitle')||{}).value.trim(),url=($('#homeUrl')||{}).value.trim();
  if(!title){toast(L('اكتب اسم الصفحة','Write a page name','Escribe un nombre'));return;}
  let parsed;try{parsed=new URL(url);}catch(e){parsed=null;}
  if(!parsed||parsed.protocol!=='https:'){toast(L('الرابط لازم يكون https صحيحًا','The URL must be a valid https link','La URL debe ser https válida'));return;}
  if(d.layout.length>=10){toast(L('وصلت حد الصفحات (10)','Page limit reached (10)','Límite de páginas (10)'));return;}
  const id=Math.max(0,...d.urlPages.map(x=>x.id))+1;
  d.urlPages.push({id,title,url:parsed.toString()});
  d.layout.push({key:'url:'+id,alias:''});
  markStudioDirty();closeSheet();homeRerender(cid);
}
function homeManageModules(cid){
  const c=curComm,d=homeDraftOf(c);
  const inLayout=new Set(d.layout.map(e=>e.key));
  const keys=Object.keys(HOME_PAGES()).filter(k=>k!=='home');
  openSheet(`<h3>${L('إدارة الوحدات','Manage Modules','Gestionar módulos')}</h3>
   <p class="hint">${L('التفعيل يضيف الصفحة لتخطيط الصفحة الرئيسية وإلغاؤه يحذفها منه (بحد 10 صفحات).','Enabling adds the page to the home layout; disabling removes it (max 10 pages).','Activar añade la página; desactivar la quita (máx. 10).')}</p>
   ${keys.map(k=>{const meta=HOME_PAGES()[k],on=inLayout.has(k);
     return `<button class="menu-item" style="color:inherit" onclick="homeToggleModule(${cid},'${k}')">
      <span class="menu-ic" style="background:${esc(meta.color)}">${icon(meta.icon,18)}</span>
      <span class="grow" dir="auto">${esc(meta.label)}</span>
      <span class="chip" style="${on?'background:#22c55e;color:#fff;font-weight:900':''}">${on?L('مفعّلة','On','Activado'):L('مطفأة','Off','Desactivado')}</span></button>`;}).join('')}
   <button class="btn primary block" style="margin-top:12px" onclick="closeSheet();homeRerender(${cid})">${L('تم','Done','Listo')}</button>`);
}
function homeToggleModule(cid,key){
  const d=homeDraftOf(curComm);
  if(d.layout.some(e=>e.key===key)){
    if(d.layout.length<=1){toast(L('لا يمكن حذف آخر صفحة','You cannot delete the last page','No puedes eliminar la última página'));return;}
    d.layout=d.layout.filter(e=>e.key!==key);
    if(d.start===key)d.start=d.layout[0].key;
  }else{
    if(d.layout.length>=10){toast(L('وصلت حد الصفحات (10)','Page limit reached (10)','Límite de páginas (10)'));return;}
    d.layout.push({key,alias:''});
  }
  homeDraftOf(curComm).dirty=true;markStudioDirty();homeManageModules(cid);
}
/* Side Panel Navigation draft */
function sideDraftOf(c){
  if(!window._sideDraft||window._sideDraft.cid!==c.id){
    const nav=sideNavOf(c);
    window._sideDraft={cid:c.id,top:nav.top.slice(),second:nav.second.slice(),
      hidden:nav.hidden.slice(),iconColor:nav.iconColor||'',aliases:{...(c.pageAliases||{})}};
  }
  return window._sideDraft;
}
function sideNavStudioHtml(c){
  const d=sideDraftOf(c);
  const row=(key,level,i,total)=>{
    const meta=homePageIcon(key);
    const label=key==='home'?L('الرئيسية','Home','Inicio'):homePageLabel(c,key);
    return `<div class="order-row">
     ${key==='home'?'<span style="width:18px;flex:none"></span>':'<span class="grip" aria-hidden="true">⠿</span>'}
     <span class="menu-ic" style="background:${esc(d.iconColor||meta.color)};flex:none">${icon(meta.icon,18)}</span>
     <span class="grow" style="min-width:0"><b style="font-size:calc(13.5px*var(--fs,1))" dir="auto">${esc(label)}</b></span>
     ${key==='home'?`<span class="chip" style="flex:none">${L('ثابت','Fixed','Fijo')}</span>`:`<span class="order-btns">
       <button type="button" aria-label="${L('تقديم','Move up')}" ${i===0||(level==='top'&&i===1)?'disabled':''} onclick="sideMove(${c.id},'${level}',${i},-1)">↑</button>
       <button type="button" aria-label="${L('تأخير','Move down')}" ${i===total-1?'disabled':''} onclick="sideMove(${c.id},'${level}',${i},1)">↓</button>
       <button type="button" aria-label="${level==='top'?L('انقل للمستوى الثاني','Move to Second Level'):L('انقل للمستوى الأول','Move to Top Level')}"
         onclick="sideMoveLevel(${c.id},'${key}')">${level==='top'?'⇩':'⇧'}</button>
     </span>`}
    </div>`;};
  return `<div class="studio-sec">
    <div class="row"><h3 class="grow" style="margin:0">${icon('menu',17)} ${L('تنقل القائمة الجانبية','Side Panel Navigation','Navegación lateral')}</h3>
    <button class="btn" onclick="window._sideDraft=null;studioDirty=false;openLeaderStudio(${c.id},'sidenav')">${L('إلغاء','Cancel','Cancelar')}</button>
    <button class="btn gold" id="sideSaveBtn" onclick="saveStudioForm(${c.id})">${L('حفظ','Save','Guardar')}</button></div>
    <p class="hint">${L('رتّب الصفحات داخل المستويين أو انقلها بينهما بالأسهم، ثم احفظ. Home ثابت أولًا.','Order pages within each level or move them between levels with the arrows, then save. Home stays first.','Ordena las páginas y guarda. Inicio queda primero.')}</p>
    <div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:10px 2px">TOP LEVEL</div>
    ${d.top.map((k,i)=>row(k,'top',i,d.top.length)).join('')}
    <div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:14px 2px">SECOND LEVEL</div>
    ${d.second.map((k,i)=>row(k,'second',i,d.second.length)).join('')||`<p class="muted">${L('لا صفحات بالمستوى الثاني','No second-level pages','Sin páginas de segundo nivel')}</p>`}
    <button class="btn primary block" style="margin-top:14px" onclick="sideAddRemove(${c.id})">${L('إضافة / إزالة صفحات','Add / Remove Pages','Añadir / quitar páginas')}</button>
    <div class="row" style="margin-top:16px;gap:10px">
      <span class="grow"><b>${L('لون أيقونات موحّد','Overwrite Icon Color','Color de iconos')}</b><br>
      <span class="muted">${L('يوحّد لون كل أيقونات القائمة الجانبية','One color for all side panel icons','Un color para todos los iconos')}</span></span>
      <input type="color" value="${esc(d.iconColor||'#bcbc29')}" style="width:52px;height:42px;padding:3px;flex:none"
        onchange="sideIconColor(${c.id},this.value)" aria-label="${L('لون أيقونات موحّد','Overwrite Icon Color','Color de iconos')}">
      <input dir="ltr" value="${esc(d.iconColor||'')}" placeholder="#bcbc29" maxlength="7"
        style="width:96px;flex:none;text-align:left" onchange="sideIconColorHex(${c.id},this.value)"
        aria-label="Hex">
      <button type="button" title="${L('إلغاء اللون','Clear color','Quitar color')}" aria-label="${L('إلغاء اللون','Clear color','Quitar color')}"
        onclick="sideIconColor(${c.id},'')"
        style="width:42px;height:42px;flex:none;border-radius:8px;border:1.5px solid #cbd5e1;background:linear-gradient(to top right,transparent calc(50% - 1.5px),#e5484d calc(50% - 1.5px),#e5484d calc(50% + 1.5px),transparent calc(50% + 1.5px)),#fff;cursor:pointer"></button>
    </div>
  </div>`;
}
function sideRerender(cid){const d=window._sideDraft;openLeaderStudio(cid,'sidenav').then(()=>{if(d&&d.dirty)markStudioDirty();});}
function sideMove(cid,level,i,dir){
  const d=sideDraftOf(curComm),list=d[level],j=i+dir;
  if(j<0||j>=list.length||list[j]==='home')return;
  [list[i],list[j]]=[list[j],list[i]];
  sideDraftOf(curComm).dirty=true;markStudioDirty();sideRerender(cid);
}
function sideMoveLevel(cid,key){
  const d=sideDraftOf(curComm);
  if(d.top.includes(key)){d.top=d.top.filter(k=>k!==key);d.second.unshift(key);}
  else{d.second=d.second.filter(k=>k!==key);d.top.push(key);}
  sideDraftOf(curComm).dirty=true;markStudioDirty();sideRerender(cid);
}
function sideIconColor(cid,color){
  const d=sideDraftOf(curComm);d.iconColor=color||'';
  sideDraftOf(curComm).dirty=true;markStudioDirty();sideRerender(cid);
}
function sideIconColorHex(cid,value){
  const v=String(value||'').trim();
  if(!/^#[0-9a-fA-F]{6}$/.test(v)){toast(L('اكتب لون hex مثل #bcbc29','Write a hex color like #bcbc29','Escribe un color hex como #bcbc29'));sideRerender(cid);return;}
  sideIconColor(cid,v.toLowerCase());
}
function sideAllKeys(c){
  const keys=[...Object.keys(HOME_PAGES()).filter(k=>k!=='home')];
  for(const e of homeLayoutOf(c))if(!keys.includes(e.key))keys.push(e.key);
  return keys;
}
function sideAddRemove(cid){
  const c=curComm,d=sideDraftOf(c);
  const shown=new Set([...d.top,...d.second]);
  const order=['constitution','trend','latest','recommended','following','chats','mychats',
    'leaderboards','categories','images','blogs','links','polls','questions','quizzes',
    'shared','wiki','external','stories'];
  const extra=sideAllKeys(c).filter(k=>!order.includes(k));
  const subHtml=key=>{
    if(window._sideSub!==key)return '';
    let items=[];
    if(key==='quizzes')items=(window._studioPosts||[]).filter(p=>p.type==='quiz')
      .map(p=>esc(p.title||(p.body||'').slice(0,60)||L('اختبار','Quiz','Cuestionario')));
    if(key==='shared')items=(c.wikiFolders||[]).map(f=>esc(f.label));
    return `<div style="padding:4px 14px 10px 52px">${items.length
      ?items.map(t=>`<div class="muted" dir="auto" style="padding:4px 0">• ${t}</div>`).join('')
      :`<div class="muted">${L('لا صفحات فرعية بعد — تظهر هنا وداخل تبويبها','No subpages yet — they show here and inside its tab','Sin subpáginas todavía')}</div>`}</div>`;
  };
  const row=key=>{
    const meta=homePageIcon(key),on=shown.has(key);
    const label=(d.aliases&&d.aliases[key])||homePageLabel(c,key);
    return `<div class="menu-item" style="color:inherit;cursor:default">
      <span class="menu-ic" style="background:${esc(d.iconColor||meta.color)}">${icon(meta.icon,18)}</span>
      <button type="button" class="grow" style="text-align:start;background:none;border:0;color:inherit;font:inherit;cursor:pointer;min-width:0"
        onclick="sideAliasDialog(${cid},'${key}')"><span dir="auto">${esc(label)}</span>
        ${(key==='quizzes'||key==='shared')?`<br><span class="muted" style="font-size:calc(11.5px*var(--fs,1))">${L('إظهار الصفحات الفرعية...','Show subpages...','Mostrar subpáginas...')}</span>`:''}
      </button>
      ${(key==='quizzes'||key==='shared')?`<button class="btn" style="flex:none;padding:6px 9px" onclick="sideShowSub(${cid},'${key}')">${window._sideSub===key?'▾':'▸'}</button>`:''}
      <button type="button" class="chip" style="flex:none;cursor:pointer;${on?'background:#22c55e;color:#fff;font-weight:900':''}"
        onclick="sideTogglePage(${cid},'${key}')">${on?L('ظاهرة','Shown','Visible'):L('مخفية','Hidden','Oculta')}</button>
    </div>${subHtml(key)}`;
  };
  const rooms=(window._studioRooms||[]).filter(r=>!r.archived&&!shown.has('room:'+r.id)&&!d.hidden.includes('room:'+r.id));
  const cats=Object.keys(POST_CATEGORY_LABELS()).filter(cat=>!shown.has('category:'+cat)&&!d.hidden.includes('category:'+cat));
  openSheet(`<h3>${L('كل الصفحات','All Pages','Todas las páginas')}</h3>
   <p class="hint">${L('اضغط الصفحة لتغيير اسمها المستعار، والشارة لإظهارها أو إخفائها من القائمة الجانبية.','Tap a page to set its alias; tap the chip to show or hide it in the side panel.','Toca una página para su alias y la etiqueta para mostrarla u ocultarla.')}</p>
   <div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:10px 2px">DEFAULT PAGES</div>
   ${order.map(row).join('')}
   ${extra.length?`<div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:14px 2px">${L('صفحاتك المضافة','YOUR ADDED PAGES','TUS PÁGINAS')}</div>${extra.map(row).join('')}`:''}
   <div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:14px 2px">ADD NEW PAGE</div>
   <p class="hint">${L('اختر من غرف الدردشة العامة الموجودة','Pick from existing Public Chatrooms','Elige salas públicas existentes')}</p>
   ${rooms.map(r=>`<button class="menu-item" style="color:inherit" onclick="sideAddNewKey(${cid},'room:${r.id}')">
     <span class="menu-ic" style="background:#22c55e">${icon('chat',18)}</span><span class="grow" dir="auto">${esc(r.name)}</span>${icon('plus',16)}</button>`).join('')
     ||`<p class="muted">${L('لا غرف متاحة للإضافة','No rooms available','No hay salas disponibles')}</p>`}
   <p class="hint" style="margin-top:12px">${L('اختر من تصنيفات المنشورات الموجودة','Pick from existing Post Categories','Elige categorías existentes')}</p>
   ${cats.map(cat=>`<button class="menu-item" style="color:inherit" onclick="sideAddNewKey(${cid},'category:${cat}')">
     <span class="menu-ic" style="background:#6366f1">${icon('layers',18)}</span><span class="grow">${esc(POST_CATEGORY_LABELS()[cat])}</span>${icon('plus',16)}</button>`).join('')}
   <p class="hint" style="margin-top:12px">${L('إدخال رابط','Input URL','Introducir URL')}</p>
   <input id="sideUrlTitle" maxlength="40" placeholder="${L('اسم الصفحة','Page name','Nombre de la página')}">
   <input id="sideUrl" dir="ltr" style="text-align:left" placeholder="https://…">
   <button class="btn primary block" onclick="sideAddUrl(${cid})">${L('إضافة الرابط','Add URL','Añadir URL')}</button>
   <button class="btn block" style="margin-top:12px" onclick="closeSheet();openLeaderStudio(${cid},'layout')">${L('إدارة الوحدات','Manage Modules','Gestionar módulos')}</button>
   <button class="btn primary block" style="margin-top:10px" onclick="closeSheet();sideRerender(${cid})">${L('تم','Done','Listo')}</button>`);
}
function sideShowSub(cid,key){
  window._sideSub=window._sideSub===key?null:key;
  sideAddRemove(cid);
}
function sideAddNewKey(cid,key){
  const d=sideDraftOf(curComm);
  d.hidden=d.hidden.filter(k=>k!==key);
  if(!d.top.includes(key)&&!d.second.includes(key))d.second.push(key);
  d.dirty=true;markStudioDirty();sideAddRemove(cid);
}
async function sideAddUrl(cid){
  const title=($('#sideUrlTitle')||{}).value.trim(),url=($('#sideUrl')||{}).value.trim();
  if(!title){toast(L('اكتب اسم الصفحة','Write a page name','Escribe un nombre'));return;}
  let parsed;try{parsed=new URL(url);}catch(e){parsed=null;}
  if(!parsed||parsed.protocol!=='https:'){toast(L('الرابط لازم يكون https صحيحًا','The URL must be a valid https link','La URL debe ser https válida'));return;}
  try{
    const res=await post(`/api/communities/${cid}/pages`,{title,url:parsed.toString()});
    if(curComm&&curComm.id===cid)Object.assign(curComm,res.community);
    const pg=(res.community.urlPages||[]).slice(-1)[0];
    window._homeDraft=null;
    if(pg)sideAddNewKey(cid,'url:'+pg.id);
  }catch(e){toast(e.message);}
}
function sideAliasDialog(cid,key){
  const c=curComm,d=sideDraftOf(c);
  const current=(d.aliases&&d.aliases[key])
    ||(homeLayoutOf(c).find(e=>e.key===key)||{}).alias||'';
  openSheet(`<h3 dir="auto">${esc(homePageLabel(c,key))}</h3>
   <label class="lbl" for="sideAlias">${L('اسم مستعار','Alias','Alias')}</label>
   <input id="sideAlias" maxlength="40" value="${esc(current)}" placeholder="${L('أضف اسمًا مستعارًا...','Add an alias...','Añade un alias...')}">
   <div class="row" style="gap:9px;margin-top:14px">
     <button class="btn grow" onclick="sideAddRemove(${cid})">${L('إلغاء','Cancel','Cancelar')}</button>
     <button class="btn primary grow" onclick="sideAliasDone(${cid},'${key}')">${L('تم','Done','Listo')}</button>
   </div>`);
}
function sideAliasDone(cid,key){
  const d=sideDraftOf(curComm);
  const alias=($('#sideAlias')||{}).value.trim().slice(0,40);
  d.aliases=d.aliases||{};
  if(alias)d.aliases[key]=alias;else delete d.aliases[key];
  if(window._homeDraft&&window._homeDraft.cid===cid){
    const entry=window._homeDraft.layout.find(e=>e.key===key);
    if(entry)entry.alias=alias;
  }
  d.dirty=true;markStudioDirty();sideAddRemove(cid);
}
function sideTogglePage(cid,key){
  const d=sideDraftOf(curComm);
  if(d.top.includes(key)||d.second.includes(key)){
    d.top=d.top.filter(k=>k!==key);d.second=d.second.filter(k=>k!==key);
    if(!d.hidden.includes(key))d.hidden.push(key);
  }else{
    d.hidden=d.hidden.filter(k=>k!==key);d.second.push(key);
  }
  sideDraftOf(curComm).dirty=true;markStudioDirty();sideAddRemove(cid);
}
/* ===== Manage Modules (studio) ===== */
const MODULE_DEFS=()=>({
 chat:{label:L('الدردشة','Chat','Chat'),icon:'chat',color:'#22c55e'},
 posts:{label:L('المنشورات','Posts','Publicaciones'),icon:'note',color:'#0ea5e9'},
 wiki:{label:'Wiki',icon:'book',color:'#f59e0b'},
 categories:{label:L('تصنيفات المنشورات','Post Categories','Categorías'),icon:'layers',color:'#f97316'},
 ranking:{label:L('ترتيب الأعضاء','Member Ranking','Ranking de miembros'),icon:'crown',color:'#a855f7'},
 featured:{label:L('المميز','Featured','Destacado'),icon:'star',color:'#f59e0b'},
 shared:{label:L('المجلد المشترك','Shared Folder','Carpeta compartida'),icon:'folder',color:'#eab308'},
 external:{label:L('المحتوى الخارجي','External Content','Contenido externo'),icon:'globe',color:'#06b6d4'},
 vip:{label:'VIP',icon:'gem',color:'#ec4899'},
 rp:{label:L('مواقع RP','RP locations','Ubicaciones RP'),icon:'compass',color:'#64748b'},
 characters:{label:L('الشخصيات والأوراق','Characters and sheets','Personajes y fichas'),icon:'users',color:'#64748b'},
 narration:{label:L('السرد','Narration','Narración'),icon:'book',color:'#64748b'},
 turns:{label:L('الأدوار والمشاهد','Turns & scenes','Turnos y escenas'),icon:'film',color:'#64748b'},
 dice:{label:L('النرد والفحوص','Dice and checks','Dados y pruebas'),icon:'dice',color:'#64748b'},
 progression:{label:L('التقدم','Progression','Progreso'),icon:'chart-up',color:'#64748b'},
 writing:{label:L('قواعد الكتابة','Writing rules','Reglas de escritura'),icon:'pencil',color:'#64748b'},
 world:{label:L('العالم','World','Mundo'),icon:'globe',color:'#64748b'}
});
function modulesOf(c){
  const m=(c&&c.modules)||{};
  const enabled={};
  for(const id of MODULE_ORDER)
    enabled[id]=m.enabled&&m.enabled[id]!==undefined?!!m.enabled[id]
      :!MODULE_AVAILABLE_CLIENT.includes(id);
  return {...m,enabled,
    descriptions:m.descriptions||{},pages:m.pages||{},
    chat:{screening:true,live:true,roomPermission:'anyone',...(m.chat||{})},
    posts:{types:{...(m.posts&&m.posts.types||{})}},
    wiki:{curation:true,...(m.wiki||{})},
    categoriesList:Array.isArray(m.categoriesList)&&m.categoriesList.length?m.categoriesList
      :Object.keys(POST_CATEGORY_LABELS()).map(id=>({id,label:''})),
    ranking:{titles:[],leaderboards:true,tabs:{},...(m.ranking||{})},
    featured:{featurePosts:true,layout:1,featureMembers:true,featureRooms:true,...(m.featured||{})},
    shared:{uploadPerm:'anyone',managePerm:'leaders',minLevel:1,items:[],...(m.shared||{})},
    external:{sources:[],...(m.external||{})},
    vip:{members:[],...(m.vip||{})}};
}
function moduleDraftOf(c){
  if(!window._moduleDraft||window._moduleDraft.cid!==c.id)
    window._moduleDraft={cid:c.id,data:JSON.parse(JSON.stringify(modulesOf(c)))};
  return window._moduleDraft;
}
async function saveModules(cid,backTab){
  const draft=moduleDraftOf(curComm);
  try{
    const d=await post(`/api/communities/${cid}/modules`,{modules:draft.data});
    if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
    window._moduleDraft=null;window._homeDraft=null;window._sideDraft=null;
    drawerHtmlCache.clear();
    await refreshBoot().catch(()=>{});
    toast(L('انحفظت الوحدات ✓','Modules saved ✓','Módulos guardados ✓'));
    openLeaderStudio(cid,backTab||'modules');
  }catch(e){toast(e.message);}
}
function modulesGridHtml(c){
  const m=modulesOf(c),defs=MODULE_DEFS();
  const tile=id=>{
    const on=m.enabled[id],def=defs[id];
    return `<button class="studio-module" style="background:${on?def.color:'#94a3b8'};opacity:${on?1:.75}"
      onclick="${on?`openLeaderStudio(${c.id},'module:${id}')`:`activateModule(${c.id},'${id}')`}">
      ${icon(def.icon,27)}<span>${esc(def.label)}</span>
      <small style="font-size:calc(10px*var(--fs,1));font-weight:800">${on?L('مفعّلة','Enabled','Activado'):L('متاحة — اضغط للتفعيل','Available — tap to enable','Disponible')}</small>
    </button>`;};
  const enabled=MODULE_ORDER.filter(id=>m.enabled[id]);
  const available=MODULE_ORDER.filter(id=>!m.enabled[id]);
  return `<div class="studio-sec">
    <h3>${icon('layers',17)} ${L('إدارة الوحدات','Manage Modules','Gestionar módulos')}</h3>
    <div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:8px 2px">ENABLED</div>
    <div class="studio-modules">${enabled.map(tile).join('')}</div>
    <div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:16px 2px">AVAILABLE</div>
    <div class="studio-modules">${available.map(tile).join('')||`<p class="muted">${L('كل الوحدات مفعّلة','All modules enabled','Todos activados')}</p>`}</div>
    <p class="hint" style="margin-top:12px">${L('الضغط على وحدة مفعّلة يفتح إعداداتها، والضغط على متاحة يفعّلها وتصير صفحتها قابلة للإضافة من تخطيط الصفحة الرئيسية والقائمة الجانبية.','Tap an enabled module for its settings; tap an available one to enable it and add its page from Home Page Layout or the side panel.','Toca un módulo activado para ajustes; uno disponible para activarlo.')}</p>
  </div>`;
}
async function activateModule(cid,id){
  const draft=moduleDraftOf(curComm);
  draft.data.enabled[id]=true;
  await saveModules(cid,'module:'+id);
}
async function deactivateModule(cid,id){
  const def=MODULE_DEFS()[id];
  if(!confirm(L('تعطيل وحدة «'+def.label+'»؟ بتنشال صفحاتها من تخطيط الصفحة الرئيسية والقائمة الجانبية.',
    'Deactivate the "'+def.label+'" module? Its pages leave the home layout and side panel.',
    '¿Desactivar el módulo?')))return;
  const draft=moduleDraftOf(curComm);
  draft.data.enabled[id]=false;
  await saveModules(cid,'modules');
}
function moduleSwitch(cid,path,label,sub){
  const draft=moduleDraftOf(curComm);
  const val=path.split('.').reduce((o,k)=>o&&o[k],draft.data);
  return `<div class="studio-gen-row">
    <span class="grow"><b>${label}</b>${sub?`<span class="sub">${sub}</span>`:''}</span>
    <span class="studio-gen-switch"><input type="checkbox" ${val?'checked':''}
      onchange="moduleSet(${cid},'${path}',this.checked)"><i></i></span></div>`;
}
function moduleSet(cid,path,value){
  const draft=moduleDraftOf(curComm);
  const parts=path.split('.');let o=draft.data;
  for(const k of parts.slice(0,-1)){o[k]=o[k]||{};o=o[k];}
  o[parts[parts.length-1]]=value;
}
function modulePermSelect(cid,path,label,options){
  const draft=moduleDraftOf(curComm);
  const val=path.split('.').reduce((o,k)=>o&&o[k],draft.data);
  return `<div class="studio-gen-row"><span class="grow"><b>${label}</b></span>
    <select style="width:auto;flex:none" onchange="moduleSet(${cid},'${path}',this.value)">
    ${options.map(([v,l])=>`<option value="${v}" ${val===v?'selected':''}>${l}</option>`).join('')}
    </select></div>`;
}
function moduleSettingsHtml(c,d,id){
  const draft=moduleDraftOf(c),m=draft.data,def=MODULE_DEFS()[id];
  window._studioMembers=d.members||[];
  let extra='';
  const anyoneLeaders=[['anyone',L('الجميع','Anyone','Todos')],['leaders',L('القادة فقط','Leaders only','Solo líderes')]];
  if(id==='chat'){
    extra=moduleSwitch(c.id,'chat.screening',L('غرفة المشاهدة','Screening Room','Sala de proyección'),
        L('إطفاؤها يمنع بدء المشاهدة بالشات','Off prevents starting screening in chat','Apagado impide iniciar proyección'))
      +moduleSwitch(c.id,'chat.live',L('البث المباشر','Live Stream','Transmisión en vivo'),
        L('إطفاؤه يمنع بدء اللايف الصوتي والفيديو','Off prevents starting voice/video live','Apagado impide el directo'))
      +modulePermSelect(c.id,'chat.roomPermission',L('صلاحية إنشاء الغرف العامة','Public Chatroom Permission','Permiso de salas públicas'),anyoneLeaders);
  }else if(id==='posts'){
    const labels={story:L('قصة','Story','Historia'),image:L('منشور صورة','Image Post','Imagen'),
      blog:L('مدونة','Blog','Blog'),quiz:L('اختبار','Quiz','Cuestionario'),
      question:L('سؤال','Question','Pregunta'),link:L('رابط ويب','Web Link','Enlace'),
      poll:L('استطلاع','Poll','Encuesta'),wiki:L('مدخل ويكي','Wiki Entry','Wiki'),
      chatroom:L('غرفة عامة','Public Chatroom','Sala pública')};
    extra=`<div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:10px 2px">POST TYPES</div>`
      +Object.keys(labels).map(t=>{
        m.posts.types[t]=m.posts.types[t]||{on:true,perm:'anyone'};
        return moduleSwitch(c.id,'posts.types.'+t+'.on',labels[t])
          +modulePermSelect(c.id,'posts.types.'+t+'.perm',L('الصلاحية','Permission','Permiso'),anyoneLeaders);
      }).join('');
  }else if(id==='wiki'){
    extra=moduleSwitch(c.id,'wiki.curation',L('تفعيل تنسيق الويكي','Enable Wiki Curation','Activar curación wiki'),
      L('إطفاؤه يوقف تسليم الويكي للكاتالوج','Off stops wiki catalog submissions','Apagado detiene envíos al catálogo'));
  }else if(id==='categories'){
    extra=`<div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:10px 2px">CATEGORIES</div>
    <div id="moduleCats">${m.categoriesList.map((cat,i)=>`<div class="order-row">
      <span class="grow"><b dir="auto">${esc(cat.label||POST_CATEGORY_LABELS()[cat.id]||cat.id)}</b></span>
      <span class="order-btns">
        <button type="button" ${i===0?'disabled':''} onclick="moduleCatMove(${c.id},${i},-1)">↑</button>
        <button type="button" ${i===m.categoriesList.length-1?'disabled':''} onclick="moduleCatMove(${c.id},${i},1)">↓</button>
        <button type="button" style="color:#e5484d" onclick="moduleCatDelete(${c.id},${i})">✕</button>
      </span></div>`).join('')}</div>
    <div class="row" style="gap:8px;margin-top:10px">
      <input class="grow" id="moduleCatName" maxlength="40" placeholder="${L('تصنيف جديد…','New category…','Nueva categoría…')}">
      <button class="btn primary" style="flex:none" onclick="moduleCatAdd(${c.id})">${L('إضافة','Add','Añadir')}</button>
    </div>
    <p class="hint">${L('تظهر بصفحة تصنيفات المنشورات وباختيار تصنيف المنشور.','Shows on the Post Categories page and in the post category picker.','Aparece en categorías y al publicar.')}</p>`;
  }else if(id==='ranking'){
    const titles=m.ranking.titles&&m.ranking.titles.length===20?m.ranking.titles
      :Array.from({length:20},(_,i)=>'Level '+(i+1));
    const thresholds=[0,5,10,25,50,100,200,500,1000,2000,3000,5000,7000,10000,20000,40000,60000,100000,150000,200000];
    extra=`<div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:10px 2px">${L('عناوين الترتيب','Ranking Titles','Títulos de ranking')}</div>
    ${titles.map((t,i)=>`<div class="order-row">${lvBadge(i+1,30)}
      <input class="grow" maxlength="40" value="${esc(t)}" data-rank-title="${i}"
        onchange="moduleRankTitle(${c.id},${i},this.value)">
      <span class="muted" style="flex:none">${i===0?'&lt;5':thresholds[i].toLocaleString(locale())} REP</span></div>`).join('')}
    <button class="btn block" style="margin-top:10px" onclick="moduleRankReset(${c.id})">${L('إعادة للافتراضي','Reset to default','Restablecer')}</button>`
    +moduleSwitch(c.id,'ranking.leaderboards','Leaderboards')
    +moduleSwitch(c.id,'ranking.tabs.active24','Most Active 24h')
    +moduleSwitch(c.id,'ranking.tabs.active7','Most Active 7d')
    +moduleSwitch(c.id,'ranking.tabs.streaks','Check-In Streaks')
    +moduleSwitch(c.id,'ranking.tabs.quizzes','Quizzes')
    +moduleSwitch(c.id,'ranking.tabs.hof','Hall of Fame');
  }else if(id==='featured'){
    extra=moduleSwitch(c.id,'featured.featurePosts',L('تمييز المنشورات','Feature Posts','Destacar publicaciones'))
      +`<div class="studio-gen-row"><span class="grow"><b>${L('تخطيط صفحة المميز','Featured Feed Layout','Diseño destacado')}</b>
        <span class="sub">${L('شكل عرض منشورات صفحة المميز','How featured posts are laid out','Cómo se muestran')}</span></span>
        <select style="width:auto;flex:none" onchange="moduleSet(${c.id},'featured.layout',+this.value)">
        ${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${m.featured.layout===n?'selected':''}>${n}</option>`).join('')}
        </select></div>`
      +moduleSwitch(c.id,'featured.featureMembers',L('تمييز الأعضاء','Feature Members','Destacar miembros'),
        L('قسم المميزين بقائمة الأعضاء','Featured members section','Sección de destacados'))
      +moduleSwitch(c.id,'featured.featureRooms',L('تمييز الغرف العامة','Feature Public Chatrooms','Destacar salas'),
        L('بطاقات الدردشات المتفاعلة فوق المجتمع','Active chat cards above the community','Tarjetas de chats activos'));
  }else if(id==='shared'){
    const perms=[['anyone',L('الجميع','Anyone','Todos')],
      ['ranking',L('أعضاء بمستوى ترتيب أدنى','Only members of a minimum ranking level','Nivel mínimo')],
      ['leaders',L('القادة والمنسقون فقط','Only Leaders and Curators','Solo líderes y curadores')]];
    extra=modulePermSelect(c.id,'shared.uploadPerm',L('صلاحية الرفع','Uploading Permission','Permiso de subida'),perms)
      +modulePermSelect(c.id,'shared.managePerm',L('صلاحية إدارة الألبوم','Album Management Permission','Permiso de gestión'),perms)
      +`<div class="studio-gen-row"><span class="grow"><b>${L('أدنى مستوى ترتيب','Minimum ranking level','Nivel mínimo')}</b></span>
        <input type="number" min="1" max="20" value="${m.shared.minLevel||1}" style="width:80px;flex:none"
          onchange="moduleSet(${c.id},'shared.minLevel',Math.min(20,Math.max(1,+this.value||1)))"></div>
      <p class="hint">${L('صلاحية الرفع ما تتجاوز صلاحية الإدارة، وتنطبق على رفع صور صفحة المجلد المشترك.','Upload permission cannot exceed management permission; applies to Shared Folder uploads.','El permiso de subida no supera el de gestión.')}</p>`;
  }else if(id==='external'){
    extra=`<div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:10px 2px">${L('المصادر النشطة','Active Sources','Fuentes activas')}</div>
    ${(m.external.sources||[]).map((src,i)=>`<div class="order-row">
      <span class="menu-ic" style="background:#06b6d4;flex:none">${icon(src.kind==='youtube'?'film':src.kind==='reddit'?'users':'globe',18)}</span>
      <span class="grow" style="min-width:0"><b dir="auto">${esc(src.title||src.kind)}</b><br>
      <span class="muted" dir="ltr" style="word-break:break-all">${esc(src.url)}</span></span>
      <button class="btn danger" style="flex:none" onclick="moduleSourceDelete(${c.id},${i})">${L('حذف','Delete','Eliminar')}</button>
    </div>`).join('')||`<p class="muted">${L('لا مصادر بعد','No sources yet','Sin fuentes')}</p>`}
    <select id="moduleSourceKind">
      <option value="youtube">YouTube</option><option value="reddit">Reddit</option><option value="rss">RSS</option>
    </select>
    <input id="moduleSourceTitle" maxlength="80" placeholder="${L('اسم المصدر','Source name','Nombre de la fuente')}">
    <input id="moduleSourceUrl" dir="ltr" style="text-align:left" placeholder="https://…">
    <button class="btn primary block" onclick="moduleSourceAdd(${c.id})">${L('إضافة مصدر','Add source','Añadir fuente')}</button>
    <p class="hint">${L('تظهر المصادر بصفحة المحتوى الخارجي والضغط يفتحها.','Sources show on the External Content page and open on tap.','Las fuentes aparecen en Contenido externo.')}</p>`;
  }else if(id==='vip'){
    const members=d.members||[];
    extra=`<div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:10px 2px">VIP LIST</div>
    ${members.map(mem=>{
      const on=(m.vip.members||[]).includes(mem.id);
      return `<div class="order-row">${avatar(mem,36)}
        <span class="grow" dir="auto"><b>${esc(memberDisplayName(mem))}</b>
        ${on?'<span class="chip" style="background:#ec4899;color:#fff;font-weight:900">VIP</span>':''}</span>
        <button class="btn ${on?'danger':'primary'}" style="flex:none" onclick="moduleVipToggle(${c.id},${mem.id})">
        ${on?L('إزالة','Remove','Quitar'):L('إضافة VIP','Add VIP','Añadir VIP')}</button></div>`;}).join('')
      ||`<p class="muted">${L('لا أعضاء بعد','No members yet','Sin miembros')}</p>`}`;
  }else if(MODULE_AVAILABLE_CLIENT.includes(id)){
    extra=`<label class="lbl" for="modulePageBody">${L('محتوى صفحة الوحدة','Module page content','Contenido de la página')}</label>
    <textarea id="modulePageBody" rows="6" maxlength="5000"
      onchange="moduleSet(${c.id},'pages.${id}',this.value)">${esc(m.pages[id]||'')}</textarea>
    <p class="hint">${L('أضف صفحة الوحدة من تخطيط الصفحة الرئيسية أو القائمة الجانبية، والمحتوى هنا يحرره القادة.','Add this module page from Home Page Layout or the side panel; leaders edit its content here.','Añade la página desde el diseño principal o el panel lateral.')}</p>`;
  }
  return `<div class="studio-sec">
    <div class="row"><span class="menu-ic" style="background:${esc(def.color)};flex:none">${icon(def.icon,20)}</span>
    <h3 class="grow" style="margin:0">${esc(def.label)}</h3>
    <button class="btn" onclick="window._moduleDraft=null;openLeaderStudio(${c.id},'modules')">${L('إلغاء','Cancel','Cancelar')}</button>
    <button class="btn gold" onclick="saveModules(${c.id},'module:${id}')">${L('حفظ','Save','Guardar')}</button></div>
    <label class="lbl" for="moduleDesc">${L('الوصف','Description','Descripción')}</label>
    <textarea id="moduleDesc" rows="3" maxlength="600"
      onchange="moduleSet(${c.id},'descriptions.${id}',this.value)">${esc(m.descriptions[id]||'')}</textarea>
    ${extra}
    <button class="btn red block" style="margin-top:18px" onclick="deactivateModule(${c.id},'${id}')">${L('تعطيل الوحدة','Deactivate Module','Desactivar módulo')}</button>
  </div>`;
}
function moduleCatAdd(cid){
  const draft=moduleDraftOf(curComm);
  const name=($('#moduleCatName')||{}).value.trim();if(!name)return;
  draft.data.categoriesList.push({id:'',label:name});
  openLeaderStudio(cid,'module:categories');
}
function moduleCatDelete(cid,i){
  const draft=moduleDraftOf(curComm);
  if(draft.data.categoriesList.length<=1){toast(L('لازم يبقى تصنيف واحد على الأقل','Keep at least one category','Deja al menos una categoría'));return;}
  draft.data.categoriesList.splice(i,1);
  openLeaderStudio(cid,'module:categories');
}
function moduleCatMove(cid,i,dir){
  const draft=moduleDraftOf(curComm),list=draft.data.categoriesList,j=i+dir;
  if(j<0||j>=list.length)return;
  [list[i],list[j]]=[list[j],list[i]];
  openLeaderStudio(cid,'module:categories');
}
function moduleRankTitle(cid,i,value){
  const draft=moduleDraftOf(curComm);
  if(!Array.isArray(draft.data.ranking.titles)||draft.data.ranking.titles.length!==20)
    draft.data.ranking.titles=Array.from({length:20},(_,n)=>'Level '+(n+1));
  draft.data.ranking.titles[i]=value.trim()||('Level '+(i+1));
}
function moduleRankReset(cid){
  const draft=moduleDraftOf(curComm);
  draft.data.ranking.titles=Array.from({length:20},(_,n)=>'Level '+(n+1));
  openLeaderStudio(cid,'module:ranking');
}
function moduleSourceAdd(cid){
  const draft=moduleDraftOf(curComm);
  const kind=($('#moduleSourceKind')||{}).value||'rss';
  const title=($('#moduleSourceTitle')||{}).value.trim();
  const url=($('#moduleSourceUrl')||{}).value.trim();
  let parsed;try{parsed=new URL(url);}catch(e){parsed=null;}
  if(!parsed||parsed.protocol!=='https:'){toast(L('الرابط لازم يكون https صحيحًا','The URL must be a valid https link','La URL debe ser https válida'));return;}
  draft.data.external.sources=draft.data.external.sources||[];
  draft.data.external.sources.push({id:Math.max(0,...draft.data.external.sources.map(x=>x.id||0))+1,
    kind,title:title||kind,url:parsed.toString()});
  openLeaderStudio(cid,'module:external');
}
function moduleSourceDelete(cid,i){
  const draft=moduleDraftOf(curComm);
  draft.data.external.sources.splice(i,1);
  openLeaderStudio(cid,'module:external');
}
function moduleVipToggle(cid,userId){
  const draft=moduleDraftOf(curComm);
  draft.data.vip.members=draft.data.vip.members||[];
  const i=draft.data.vip.members.indexOf(userId);
  if(i>=0)draft.data.vip.members.splice(i,1);else draft.data.vip.members.push(userId);
  openLeaderStudio(cid,'module:vip');
}
/* ===== Broadcasts / events / appeals / member lists (studio) ===== */
function broadcastComposeHtml(c,d){
  const audience=(d.members||[]).length;
  window._broadcastDeeplink=window._broadcastDeeplink||null;
  const rooms=d.rooms||[],posts=(d.posts||[]).slice(0,20);
  return `<div class="studio-sec">
    <h3>${icon('announce',17)} ${L('بث جديد','New Broadcast','Nueva difusión')}</h3>
    <div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:8px 2px">
      ${L('كيف بيشوفه الأعضاء (تقريبًا)','HOW MEMBERS WILL SEE IT (APPROX.)','CÓMO LO VERÁN')}</div>
    <div class="card" style="display:flex;gap:11px;align-items:flex-start;margin:0 0 14px">
      ${commIcon(c,44)}
      <span class="grow" style="min-width:0"><b dir="auto">${esc(c.name)}</b>
      <span class="muted" style="float:inline-end">${L('الآن','now','ahora')}</span><br>
      <span id="broadcastPreview" dir="auto">${L('رسالتك بتظهر هنا…','Your message shows here…','Tu mensaje aquí…')}</span></span>
    </div>
    <label class="lbl" for="broadcastMsg">MESSAGE <span class="muted" id="broadcastCount">120</span></label>
    <textarea id="broadcastMsg" rows="3" maxlength="120"
      placeholder="${L('اكتب رسالة البث…','Write the broadcast message…','Escribe el mensaje…')}"
      oninput="broadcastInput(this)"></textarea>
    <label class="lbl" for="broadcastLink">${L('أضف رابطًا داخليًا لهذا البث','Add a deeplink to this Broadcast','Añade un enlace interno')}</label>
    <select id="broadcastLink" onchange="broadcastPickLink(this)">
      <option value="">${L('بدون رابط','No deeplink','Sin enlace')}</option>
      <option value="community">${L('المجتمع','Community','Comunidad')}: ${esc(c.name)}</option>
      ${rooms.map(r=>`<option value="chat:${r.id}">${L('شات','Chat','Chat')}: ${esc(r.name)}</option>`).join('')}
      ${posts.map(p=>`<option value="post:${p.id}">${L('منشور','Post','Publicación')}: ${esc((p.title||p.body||'').slice(0,40))}</option>`).join('')}
      ${homeLayoutOf(c).map(e=>`<option value="page:${esc(e.key)}">${L('صفحة','Page','Página')}: ${esc(homePageLabel(c,e.key))}</option>`).join('')}
    </select>
    <div style="font-size:calc(11px*var(--fs,1));font-weight:900;letter-spacing:1px;color:#888;margin:14px 2px">DELIVERY TIME</div>
    <div class="row" style="gap:8px;flex-wrap:wrap">
      ${[['asap','ASAP'],['tomorrow',L('بكرة 9:00 صباحًا','Tomorrow 9:00 AM','Mañana 9:00')],['custom',L('مخصص','Customize','Personalizar')]]
        .map(([v,l])=>`<button class="chip ${(window._broadcastWhen||'asap')===v?'on':''}"
          onclick="window._broadcastWhen='${v}';openLeaderStudio(${c.id},'broadcastCompose')">${l}</button>`).join('')}
    </div>
    ${(window._broadcastWhen==='custom')?`<input type="datetime-local" id="broadcastAt" style="margin-top:10px">`:''}
    <p class="hint" style="margin-top:12px">${L('كل مجتمع يقدر يرسل حتى 5 بثوث باليوم.','Each community can send up to 5 broadcasts per day.','Cada comunidad puede enviar hasta 5 difusiones al día.')}
      <button class="chip" onclick="toast('${L('البث يوصل Push لجوال الأعضاء المفعّلين للإشعارات، ويحترم كتم المجتمع ومفاتيح إشعارات كل عضو.','Broadcasts push to members with notifications on, respecting community mute and each member switch.','Las difusiones respetan los ajustes de cada miembro.')}')">Learn more</button></p>
    <div class="row" style="margin-top:14px;gap:10px">
      <span class="grow"><b>${L('الجمهور','Audience','Audiencia')}</b><br>
      <span class="muted">${L('كل الأعضاء','All Members','Todos los miembros')} (${audience})</span></span>
      <button class="btn primary" id="broadcastSend" disabled onclick="sendBroadcast(${c.id})">${L('إرسال','Send','Enviar')}</button>
    </div>
  </div>`;
}
function broadcastInput(el){
  const preview=$('#broadcastPreview'),count=$('#broadcastCount'),send=$('#broadcastSend');
  if(preview)preview.textContent=el.value||L('رسالتك بتظهر هنا…','Your message shows here…','Tu mensaje aquí…');
  if(count)count.textContent=120-el.value.length;
  if(send)send.disabled=!el.value.trim();
}
function broadcastPickLink(sel){
  const v=sel.value;
  if(!v){window._broadcastDeeplink=null;return;}
  const label=sel.options[sel.selectedIndex].textContent;
  if(v==='community')window._broadcastDeeplink={kind:'community',id:0,label};
  else if(v.startsWith('chat:'))window._broadcastDeeplink={kind:'chat',id:+v.slice(5),label};
  else if(v.startsWith('post:'))window._broadcastDeeplink={kind:'post',id:+v.slice(5),label};
  else if(v.startsWith('page:'))window._broadcastDeeplink={kind:'page',tab:v.slice(5),label};
}
async function sendBroadcast(cid){
  const message=($('#broadcastMsg')||{}).value.trim();
  if(!message)return;
  let deliverAt=Date.now();
  const when=window._broadcastWhen||'asap';
  if(when==='tomorrow'){
    const d=new Date();d.setDate(d.getDate()+1);d.setHours(9,0,0,0);deliverAt=d.getTime();
  }else if(when==='custom'){
    const v=($('#broadcastAt')||{}).value;
    deliverAt=v?new Date(v).getTime():Date.now();
    if(!deliverAt||deliverAt<Date.now()){toast(L('اختر وقتًا بالمستقبل','Pick a future time','Elige una hora futura'));return;}
  }
  try{
    const d=await post(`/api/communities/${cid}/broadcasts`,
      {message,deliverAt,deeplink:window._broadcastDeeplink});
    window._broadcastDeeplink=null;window._broadcastWhen='asap';
    toast(d.broadcast.status==='completed'
      ?L('انرسل البث ✓ وصل '+d.broadcast.received+' عضو','Broadcast sent ✓ reached '+d.broadcast.received+' members','Difusión enviada ✓')
      :L('انجدول البث ✓','Broadcast scheduled ✓','Difusión programada ✓'));
    openLeaderStudio(cid,'broadcastRecent');
  }catch(e){toast(e.message);}
}
function broadcastRecentHtml(c,d){
  const list=(d.broadcasts||[]).slice().sort((a,b)=>b.createdAt-a.createdAt);
  const today=new Date().toDateString();
  const sentToday=list.filter(b=>new Date(b.createdAt).toDateString()===today).length;
  const canSend=Math.max(0,5-sentToday);
  const current=list.filter(b=>b.status==='scheduled');
  const historical=list.filter(b=>b.status==='completed');
  const row=b=>`<button class="studio-row" onclick="window._broadcastDetail=${b.id};openLeaderStudio(${c.id},'broadcastDetail')">
    <span class="grow" style="min-width:0"><b dir="auto">${esc(b.message)}</b>
    <span class="sub">${b.status==='completed'
      ?L('اكتمل','Completed','Completado')+' • '+new Date(b.sentAt||b.createdAt).toLocaleString(locale())
        +' • '+b.received+' '+L('وصلهم','received','recibidos')
      :L('مجدول','Scheduled','Programado')+' • '+new Date(b.deliverAt).toLocaleString(locale())}</span></span>
    <span class="studio-chev">‹</span></button>`;
  return `<div class="studio-sec">
    <div class="row"><span class="grow"><b>${L('تقدر ترسل','Can send','Puedes enviar')} +${canSend}</b><br>
    <span class="muted">${L('كل مجتمع يقدر يرسل حتى 5 بثوث باليوم.','Each community can send up to 5 broadcasts per day.','Hasta 5 difusiones al día.')}</span></span>
    <button class="btn green" onclick="openLeaderStudio(${c.id},'broadcastCompose')">${L('بث جديد','New Broadcast','Nueva difusión')}</button></div>
  </div>
  ${studioGroupHead('CURRENT')}
  <div class="studio-rows">${current.map(row).join('')
    ||`<div class="studio-stat-row"><span class="muted">${L('لا بثوث حالية','No current Broadcasts','Sin difusiones actuales')}</span></div>`}</div>
  ${studioGroupHead('HISTORICAL')}
  <div class="studio-rows">${historical.map(row).join('')
    ||`<div class="studio-stat-row"><span class="muted">${L('لا بثوث سابقة بعد','No past broadcasts yet','Sin difusiones anteriores')}</span></div>`}</div>`;
}
function broadcastDetailHtml(c,d){
  const b=(d.broadcasts||[]).find(x=>x.id===window._broadcastDetail);
  if(!b)return `<div class="studio-sec"><p class="muted">${L('البث غير موجود','Broadcast not found','Difusión no encontrada')}</p></div>`;
  const creator=(d.members||[]).find(m=>m.id===b.createdBy);
  const audience=(d.members||[]).length;
  const line=(label,value)=>`<div class="studio-stat-row"><span>${label}</span><span class="n" style="font-size:calc(13px*var(--fs,1))">${value}</span></div>`;
  return `<div class="studio-sec">
    <h3>${L('التفاصيل','Details','Detalles')}</h3>
    <p dir="auto" style="font-size:calc(16px*var(--fs,1));font-weight:800;line-height:1.7">${esc(b.message)}</p>
    <div class="row" style="gap:10px;margin:12px 0">${commIcon(c,40)}<b dir="auto">${esc(c.name)}</b></div>
    <div class="studio-rows" style="border-radius:8px;overflow:hidden">
      ${line('Status',b.status==='completed'
        ?`<span class="chip" style="background:#22c55e;color:#fff;font-weight:900">${L('اكتمل','Completed','Completado')}</span>`
        :`<span class="chip" style="background:#f59e0b;color:#fff;font-weight:900">${L('مجدول','Scheduled','Programado')}</span>`)}
      ${line(L('الجمهور','Audience','Audiencia'),L('كل الأعضاء','All Members','Todos')+' ('+audience+')')}
      ${line(L('وصلهم','Received','Recibidos'),b.received)}
      ${line(L('الفتح من البث','Opens from Broadcast','Aperturas'),L('قريبًا','Coming soon','Pronto'))}
      ${line('Exp. Delivery Time',new Date(b.deliverAt).toLocaleString(locale()))}
      ${line(L('انرسل في','Sent at','Enviado'),b.sentAt?new Date(b.sentAt).toLocaleString(locale()):'—')}
      ${line(L('أنشأه','Created By','Creado por'),creator
        ?`<span class="row" style="gap:7px;justify-content:flex-end">${avatar(creator,28)}<b dir="auto">${esc(memberDisplayName(creator))}</b></span>`:'—')}
      ${b.deeplink&&b.deeplink.label?line('Deeplink',esc(b.deeplink.label)):''}
    </div>
    <p class="hint" style="margin-top:12px">Counts members with notifications on and a registered phone who were sent the notification. It does not mean they opened it.</p>
  </div>`;
}
function studioEventsHtml(c,d){
  const events=(c.events||[]).slice().sort((a,b)=>a.startsAt-b.startsAt);
  return `<div class="studio-sec">
    <h3>${icon('calendar',17)} ${L('الفعاليات الرسمية','Official events','Eventos oficiales')}</h3>
    ${events.map(e=>`<div class="order-row"><span class="grow" style="min-width:0">
      <b dir="auto">${esc(e.title)}</b><br>
      <span class="muted">${new Date(e.startsAt).toLocaleString(locale())}</span>
      ${e.description?`<br><span dir="auto">${esc(e.description)}</span>`:''}</span>
      <button class="btn danger" style="flex:none" onclick="deleteStudioEvent(${c.id},${e.id})">${L('حذف','Delete','Eliminar')}</button></div>`).join('')
      ||`<p class="muted">${L('لا فعاليات رسمية بعد','No official events yet','Sin eventos oficiales')}</p>`}
    <label class="lbl" for="eventTitle">${L('عنوان الفعالية','Event title','Título del evento')}</label>
    <input id="eventTitle" maxlength="100">
    <label class="lbl" for="eventAt">${L('الوقت','Time','Hora')}</label>
    <input type="datetime-local" id="eventAt">
    <label class="lbl" for="eventDesc">${L('الوصف','Description','Descripción')}</label>
    <textarea id="eventDesc" rows="3" maxlength="1000"></textarea>
    <button class="btn primary block" onclick="createStudioEvent(${c.id})">${L('إنشاء فعالية','Create event','Crear evento')}</button>
  </div>`;
}
async function createStudioEvent(cid){
  const title=($('#eventTitle')||{}).value.trim();
  if(!title){toast(L('اكتب عنوان الفعالية','Write an event title','Escribe un título'));return;}
  const at=($('#eventAt')||{}).value;
  try{
    const d=await post(`/api/communities/${cid}/events`,
      {title,startsAt:at?new Date(at).getTime():Date.now(),
       description:($('#eventDesc')||{}).value.trim()});
    if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
    toast(L('انشئت الفعالية ✓','Event created ✓','Evento creado ✓'));
    openLeaderStudio(cid,'events');
  }catch(e){toast(e.message);}
}
async function deleteStudioEvent(cid,id){
  try{
    const d=await post(`/api/communities/${cid}/events`,{deleteId:id});
    if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
    openLeaderStudio(cid,'events');
  }catch(e){toast(e.message);}
}
function studioAppealsHtml(c,d){
  const appeals=(d.appeals||[]).slice().sort((a,b)=>b.at-a.at);
  return `<div class="studio-sec">
    <h3>${icon('shield',17)} ${L('الطعون','Appeals','Apelaciones')}</h3>
    ${appeals.map(a=>`<div class="card" style="margin:0 0 10px">
      <div class="row" style="gap:9px">${a.user?avatar(a.user,38):''}
      <span class="grow"><b dir="auto">${esc(a.user?a.user.name:L('عضو','Member','Miembro'))}</b><br>
      <span class="muted">${a.kind==='ban'?L('طعن حظر','Ban appeal','Apelación de baneo'):L('طعن كتم','Mute appeal','Apelación de silencio')}
      • ${new Date(a.at).toLocaleString(locale())}</span></span>
      <span class="chip" style="${a.status==='pending'?'background:#f59e0b;color:#fff;font-weight:900':a.status==='accepted'?'background:#22c55e;color:#fff;font-weight:900':''}">
      ${a.status==='pending'?L('قيد المراجعة','Pending','Pendiente'):a.status==='accepted'?L('مقبول','Accepted','Aceptada'):L('مرفوض','Rejected','Rechazada')}</span></div>
      <p dir="auto" style="line-height:1.8;margin-top:9px">${esc(a.text)}</p>
      ${a.status==='pending'?`<div class="row" style="gap:9px">
        <button class="btn green grow" onclick="decideAppeal(${c.id},${a.id},true)">${L('قبول وفك','Accept & lift','Aceptar')}</button>
        <button class="btn red grow" onclick="decideAppeal(${c.id},${a.id},false)">${L('رفض','Reject','Rechazar')}</button>
      </div>`:''}
    </div>`).join('')||`<p class="muted">${L('لا طعون بعد','No appeals yet','Sin apelaciones')}</p>`}
  </div>`;
}
async function decideAppeal(cid,appealId,accept){
  try{
    await post(`/api/communities/${cid}/appeals-decide`,{appealId,accept});
    toast(accept?L('انقبل الطعن ✓','Appeal accepted ✓','Apelación aceptada ✓')
      :L('انرفض الطعن','Appeal rejected','Apelación rechazada'));
    openLeaderStudio(cid,'appeals');
  }catch(e){toast(e.message);}
}
function studioMemberListHtml(c,d,kind){
  const since7=Date.now()-7*864e5;
  const list=kind==='banned'?(d.bannedMembers||[])
    :kind==='new'?(d.members||[]).filter(m=>m.joinedAt>=since7)
      .sort((a,b)=>b.joinedAt-a.joinedAt)
    :(d.members||[]);
  const title=kind==='banned'?L('الأعضاء المحظورون','Banned Members','Miembros baneados')
    :kind==='new'?L('الأعضاء الجدد','New Members','Miembros nuevos')
    :L('كل الأعضاء','All Members','Todos los miembros');
  return `<div class="studio-sec"><h3>${icon('users',17)} ${title} (${list.length})</h3>
    ${list.map(m=>`<button class="studio-row" onclick="openMemberProfile(${c.id},${m.id})">${avatar(m,42)}
      <span class="grow" style="min-width:0">${nameHtml(m,m.level)}
      <span class="sub">${roleLabel(m.role)}${m.joinedAt?' • '+new Date(m.joinedAt).toLocaleDateString(locale()):''}</span></span>
      <span class="studio-chev">‹</span></button>`).join('')
      ||`<p class="muted">${L('لا أعضاء هنا','No members here','Sin miembros aquí')}</p>`}
  </div>`;
}
async function toggleWelcomeMessage(cid,enabled){
  try{
    const d=await post(`/api/communities/${cid}/welcome-toggle`,{enabled});
    if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
    toast(enabled?L('اشتغلت رسالة الترحيب ✓','Welcome message on ✓','Mensaje activado ✓')
      :L('انطفت رسالة الترحيب','Welcome message off','Mensaje desactivado'));
    openLeaderStudio(cid,'membersHub');
  }catch(e){toast(e.message);}
}
async function saveStudioForm(cid){
  const btn=document.getElementById('studioSaveBtn');
  if(btn){btn.disabled=true;btn.textContent=L('جارٍ الحفظ…','Saving…');}
  try{
    if(studioTab==='layout'){
      const draft=homeDraftOf(curComm);
      const roomOrder=orderIds('room').map(Number);
      const postOrder=orderIds('post').map(Number);
      const payload={homeLayout:draft.layout,startTab:draft.start,urlPages:draft.urlPages,
        roomOrder,postOrder};
      const d=await post(`/api/communities/${cid}/layout`,payload);
      if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
      window._homeDraft=null;
      drawerHtmlCache.clear();
      toast(L('انحفظ تخطيط الصفحة الرئيسية وتطبّق على المجتمع ✓','Home page layout saved and applied ✓','Diseño guardado ✓'));
  }else if(studioTab==='sidenav'){
      const draft=sideDraftOf(curComm);
      const payload={sideNav:{top:draft.top,second:draft.second,hidden:draft.hidden,iconColor:draft.iconColor},
        pageAliases:draft.aliases||{}};
      const d=await post(`/api/communities/${cid}/layout`,payload);
      if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
      window._sideDraft=null;
      drawerHtmlCache.clear();
      toast(L('انحفظ تنقل القائمة الجانبية ✓','Side panel navigation saved ✓','Navegación lateral guardada ✓'));
    }else{
      const val=id=>{const el=document.getElementById(id);return el?el.value:undefined;};
      const payload={};
      const fields={stName:'name',stTag:'tagline',stIcon:'icon',stColor:'color',stCat:'category',
        stLang:'language',stDesc:'description',stRules:'rules',stPrivacy:'privacy',stWelcome:'welcomeMessage'};
      for(const [id,key] of Object.entries(fields)){const v=val(id);if(v!==undefined)payload[key]=v;}
      if(window._studioLogoData!=null)payload.logo=window._studioLogoData;
      if(window._studioBannerData!=null)payload.banner=window._studioBannerData;
      const d=await post(`/api/communities/${cid}/update`,payload);
      if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
      window._studioLogoData=null;window._studioBannerData=null;
      toast(L('انحفظت إعدادات المجتمع ✓','Community settings saved ✓'));
    }
    studioDirty=false;
    await refreshBoot().catch(()=>{});
    openLeaderStudio(cid,studioTab);
  }catch(e){
    toast(e.message);
    if(btn){btn.disabled=false;btn.textContent=L('حفظ','Save');}
  }
}

/* ===== Studio inner menus: community icon / cover / theme / title
   colors / moderation history (grouped by day) ===== */
function studioMenuBack(cid,tab){
  return `<button class="studio-black-back" aria-label="${L('رجوع','Back')}" onclick="studioBack(${cid},'${tab}')"><span class="studio-chev" style="color:#fff;font-size:calc(26px*var(--fs,1))">‹</span></button>`;
}
async function studioMenuImage(cid,field,input,max,tab){
  const f=input.files&&input.files[0];input.value='';if(!f)return;
  try{
    const data=field==='logo'?await cropFileToDataUrl(f,1024,1024)
      :field==='cover'?await cropFileToDataUrl(f,900,1600)
      :await fileToDataUrl(f,max);
    const d=await post(`/api/communities/${cid}/update`,{[field]:data});
    if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
    await refreshBoot().catch(()=>{});
    toast(L('انحفظت الصورة ✓','Image saved ✓'));
    openLeaderStudio(cid,tab);
  }catch(e){toast(e.message||L('تعذر قراءة الصورة','Could not read the image'));}
}
async function studioMenuDelete(cid,field,tab){
  if(!confirm(L('حذف الصورة الحالية؟','Delete the current image?')))return;
  try{
    const d=await post(`/api/communities/${cid}/update`,{[field]:''});
    if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
    await refreshBoot().catch(()=>{});
    toast(L('انحذفت الصورة','Image deleted'));
    openLeaderStudio(cid,tab);
  }catch(e){toast(e.message);}
}
const THEME_SLOTS={primary:[900,1600],secondary:[900,1600],headerLogo:[1000,200],
  headerBanner:[1600,900],sideBanner:[900,1600],cardBanner:[1000,1500],
  infoBanner:[900,1600],leaderboardBg:[900,1600]};
function studioThemeDraft(c){
  if(!window._thDraft||window._thDraft.cid!==c.id)
    window._thDraft={cid:c.id,preset:c.themePreset||'',color:c.color||'#5b3df0',gradient:c.themeGradient||'#120d2e',
      primary:c.themePrimaryBg||'',secondary:c.themeSecondaryBg||'',
      headerLogo:c.headerLogo||'',headerBanner:c.banner||'',sideBanner:c.sideBanner||'',
      cardBanner:c.cardBanner||'',infoBanner:c.infoBanner||'',leaderboardBg:c.leaderboardBg||''};
  return window._thDraft;
}
/* Ready-made identity themes from the identity file — now public:
   every member picks their own in Appearance. Colors are the file palettes. */
const DEV_THEME_PRESETS={
 sadu:{name:['سدو حديث','Modern Sadu','Sadu moderno'],desc:['تراثي جريء ودافئ','Bold, warm heritage','Herencia cálida'],
  bg:'#171310',surface:'#241c16',primary:'#d64c38',accent:'#e8b34b',text:'#f7efe3',muted:'#c9b8a3',gradient:'#e8b34b'},
 oasis:{name:['واحة','Oasis','Oasis'],desc:['هادئ وطبيعي ومرحّب','Calm, natural, welcoming','Calmo y natural'],
  bg:'#f4f1e4',surface:'#ffffff',primary:'#177e5a',accent:'#0d7d8c',text:'#17352a',muted:'#52665c',gradient:'#0d7d8c'},
 riyadh:{name:['ليل الرياض','Riyadh Night','Noche de Riad'],desc:['أفق مضيء وسهر','City lights and late nights','Luces de la ciudad'],
  bg:'#0b0d12',surface:'#161a22',primary:'#f5b301',accent:'#3ec6e0',text:'#f4f6f8',muted:'#9aa5b1',gradient:'#3ec6e0'},
 paper:{name:['ورق وحبر','Paper & Ink','Papel y tinta'],desc:['كتابة وثقافة بهدوء','Calm writing and culture','Escritura y cultura'],
  bg:'#faf6ec',surface:'#ffffff',primary:'#1a1a1a',accent:'#b5341f',text:'#1a1a1a',muted:'#6b6257',gradient:'#b5341f'},
 lemon:{name:['ليمون كهربائي','Electric Lemon','Limón eléctrico'],desc:['طاقة شبابية صريحة','Bold youthful energy','Energía juvenil'],
  bg:'#101408',surface:'#1b210e',primary:'#b6f09c',accent:'#d8ff3e',text:'#f2f7e8',muted:'#a9b894',gradient:'#d8ff3e'},
 trustblue:{name:['أزرق موثوق','Trust Blue','Azul de confianza'],desc:['وضوح وأمان ومهنية','Clear, safe, professional','Claro y profesional'],
  bg:'#f2f6fc',surface:'#ffffff',primary:'#1450b4',accent:'#007a5c',text:'#12263a',muted:'#4f6070',gradient:'#007a5c'},
 desert:{name:['صحراء ذهبية','Golden Desert','Desierto dorado'],desc:['فخامة رملية هادئة','Calm sandy luxury','Lujo arenoso'],
  bg:'#221708',surface:'#33230f',primary:'#d9a441',accent:'#e4572e',text:'#fbf3e2',muted:'#cbb28a',gradient:'#e4572e'},
 natgreen:{name:['أخضر وطني حديث','Modern National Green','Verde nacional moderno'],desc:['وطنية راسخة بهدوء','Calm, rooted national pride','Orgullo nacional'],
  bg:'#04301f',surface:'#0a4530',primary:'#1a9e5f',accent:'#e8c766',text:'#f2faf4',muted:'#a9cbb6',gradient:'#e8c766'},
 pastel:{name:['باستيل ناعم','Soft Pastel','Pastel suave'],desc:['لطيف وودود وخفيف','Gentle, friendly, light','Suave y ligero'],
  bg:'#fff6f1',surface:'#ffffff',primary:'#b83a5f',accent:'#6d5bd0',text:'#3a2e3f',muted:'#6e5a72',gradient:'#6d5bd0'},
 jeddah:{name:['بحر جدة','Jeddah Sea','Mar de Yeda'],desc:['منعش وشبابي وساحلي','Fresh, youthful, coastal','Fresco y costero'],
  bg:'#062a3a',surface:'#0b3d52',primary:'#0e93a8',accent:'#e85d3d',text:'#effafc',muted:'#a8cbd3',gradient:'#062a3a'}};
async function studioThemePick(cid,which,input){
  const f=input.files&&input.files[0];input.value='';if(!f)return;
  try{
    const slot=THEME_SLOTS[which]||[900,1600];
    const data=await cropFileToDataUrl(f,slot[0],slot[1],which==='headerBanner'?320000:220000);
    if(window._thDraft&&window._thDraft.cid===cid)window._thDraft[which]=data;
    openLeaderStudio(cid,'theme');
  }catch(e){toast(L('تعذر قراءة الصورة','Could not read the image'));}
}
function studioThemeClear(cid,which){
  if(window._thDraft&&window._thDraft.cid===cid)window._thDraft[which]='';
  openLeaderStudio(cid,'theme');
}
async function studioThemePublish(cid,btn){
  const t=window._thDraft;if(!t||t.cid!==cid)return;
  if(btn)btn.disabled=true;
  try{
    const d=await post(`/api/communities/${cid}/update`,
      {color:t.color,themeGradient:t.gradient,themePrimaryBg:t.primary,themeSecondaryBg:t.secondary,
       headerLogo:t.headerLogo,banner:t.headerBanner,sideBanner:t.sideBanner,
       cardBanner:t.cardBanner,infoBanner:t.infoBanner,leaderboardBg:t.leaderboardBg});
    if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
    window._thDraft=null;
    await refreshBoot().catch(()=>{});
    toast(L('اننشر الثيم ✓','Theme published ✓'));
    openLeaderStudio(cid,'theme');
  }catch(e){toast(e.message);if(btn)btn.disabled=false;}
}
async function studioTitleColor(cid,role,value){
  const colors={};
  document.querySelectorAll('[data-title-color]').forEach(el=>{colors[el.dataset.titleColor]=el.value;});
  colors[role]=value;
  try{
    const d=await post(`/api/communities/${cid}/role-badge-colors`,colors);
    studioRoleColorDraft={...d.roleBadgeColors};studioRoleColorCid=cid;
    Object.entries(d.roleBadgeColors).forEach(([r,col])=>{
      document.querySelectorAll(`[data-title-badge="${r}"]`).forEach(el=>{el.innerHTML=studioRoleBadgePreview(r,col);});
    });
    await refreshBoot().catch(()=>{});
    toast(L('انحفظ لون اللقب وتطبق فورًا ✓','Title color saved and applied instantly ✓'));
  }catch(e){toast(e.message);openLeaderStudio(cid,'titleColors');}
}
function modHistRel(ts){
  const diff=Math.max(0,Date.now()-ts),min=Math.floor(diff/60000);
  if(min<1)return L('الآن','just now');
  if(min<60)return L(`قبل ${min} دقيقة`,`${min} min ago`);
  const h=Math.floor(min/60);
  if(h<24)return L(`قبل ${h} ساعة`,`${h} hour${h===1?'':'s'} ago`);
  const d=Math.floor(h/24);
  return L(`قبل ${d} يوم`,`${d} day${d===1?'':'s'} ago`);
}
function modHistChipClass(action){
  if(action==='strike')return 'red';
  if(action==='reset-profile')return 'orange';
  if(['role-leader','role-curator','role-offer-leader','role-offer-curator','role-offer-agent',
    'join-approved','join-accepted','broadcast','notify-members','unban','unmute'].includes(action))return 'green';
  if(['ban','kick','post-delete','message-delete','room-delete','community-delete'].includes(action))return 'red';
  if(['warning','warn','mute','hide-posts'].includes(action))return 'orange';
  return 'light';
}
function modHistoryHtml(audit,actorId=null){
  let rows=(audit||[]).slice().sort((a,b)=>b.createdAt-a.createdAt);
  if(actorId)rows=rows.filter(a=>a.actorId===actorId);
  if(!rows.length)return `<div class="modhist-row"><span class="muted">${L('لا إجراءات إشرافية مسجلة بعد','No moderation actions recorded yet')}</span></div>`;
  const dayKey=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();};
  const today=dayKey(Date.now()),yesterday=dayKey(Date.now()-864e5);
  let html='',lastDay='';
  for(const a of rows){
    const k=dayKey(a.createdAt);
    if(k!==lastDay){
      lastDay=k;
      const label=k===today?L('اليوم','Today'):k===yesterday?L('أمس','Yesterday')
        :new Date(a.createdAt).toLocaleDateString(locale(),{day:'numeric',month:'long',year:'numeric'});
      html+=`<div class="modhist-day">${esc(label)}</div>`;
    }
    const actor=a.actor||{name:L('عضو','Member')};
    const chip=modActionLabel(a.action)+(a.target&&a.target.name?' — '+a.target.name:'');
    html+=`<div class="modhist-row">${avatar(actor,46)}
      <span style="min-width:0"><span class="modhist-name">${esc(actor.name||L('عضو','Member'))}</span>
      <div class="modhist-time">${modHistRel(a.createdAt)}${a.reason?' • '+esc(a.reason):''}</div></span>
      <span class="modhist-chip ${modHistChipClass(a.action)}">${esc(chip)}</span></div>`;
  }
  return html;
}


/* ===== Studio General menus: name / ID / tagline / topics /
   description / language / privacy & visibility ===== */
const GEN_TABS=['genName','genId','genTagline','genTopics','genDesc','genLang','privacy'];
function studioListingLabel(c){
  return c.listing==='pending'?L('بانتظار مراجعة الإدراج','Listing review pending')
    :c.listing==='rejected'?L('انرفض الإدراج','Listing rejected')
    :c.listing==='unlisted'?L('غير مدرج','Unlisted'):L('مدرج في استكشف','Listed on Explore');
}
function studioListingBtnHtml(c){
  const st=c.listing||'listed';
  if(st==='listed')return `<button class="studio-bigbtn outline" disabled style="opacity:.75">${L('المجتمع مدرج في استكشف','Community is listed on Explore')} ✓</button>`;
  if(st==='pending')return `<button class="studio-bigbtn outline" disabled style="opacity:.75">${L('طلب الإدراج بانتظار المراجعة…','Listing request awaiting review…')}</button>`;
  return `${st==='rejected'&&c.listingRejectReason?`<p class="studio-gen-note" style="color:#e5484d;margin:0 2px 10px">${L('انرفض إدراج المجتمع. السبب: ','Listing was rejected. Reason: ')}${esc(c.listingRejectReason)}</p>`:''}
  <button class="studio-bigbtn outline" onclick="studioSubmitListing(${c.id})">${L('إرسال المجتمع للإدراج','Submit community to be listed')}</button>`;
}
async function studioSubmitListing(cid){
  if(!confirm(L('إرسال المجتمع للإدراج في صفحة استكشف؟ يوصل الطلب لإدارة الموقع للقبول أو الرفض مع السبب.','Submit this community to be listed on Explore? The request goes to site management for approval or rejection with a reason.')))return;
  try{
    const d=await post(`/api/communities/${cid}/submit-listing`,{});
    if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
    await refreshBoot().catch(()=>{});
    toast(L('انرسل طلب الإدراج ✓ بانتظار المراجعة','Listing request sent ✓ awaiting review'));
    openLeaderStudio(cid,studioTab);
  }catch(e){toast(e.message);}
}
async function studioUnlist(cid){
  if(!confirm(L('إلغاء إدراج المجتمع من استكشف؟ بيختفي من صفحة استكشف عن غير الأعضاء، وتقدر تعيد إرساله للإدراج بعدين.','Unlist this community from Explore? It will disappear from Explore for non-members; you can submit it again later.')))return;
  try{
    const d=await post(`/api/communities/${cid}/update`,{listing:'unlisted'});
    if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
    await refreshBoot().catch(()=>{});
    toast(L('انلغى إدراج المجتمع من استكشف','Community unlisted from Explore'));
    openLeaderStudio(cid,studioTab);
  }catch(e){toast(e.message);}
}
function genMarkDirty(){const b=document.getElementById('genSaveBtn');if(b)b.disabled=false;}
function genCount(input,cntId,max){
  const el=document.getElementById(cntId);if(el)el.textContent=Math.max(0,max-input.value.length);
  genMarkDirty();
}
function genSlugInput(input){
  const el=document.getElementById('genSlugLink');
  if(el)el.textContent=location.origin+'/c/'+(input.value.trim()||'…');
  genCount(input,'genCnt',25);
}
function genTopicsHtml(){
  const list=window._genTopics||[];
  return list.map((t,i)=>`<span class="studio-topic-chip">${esc(t)}<button type="button" aria-label="${L('حذف الموضوع','Remove topic')}" onclick="genRemoveTopic(${i})">✕</button></span>`).join('')
    ||`<span class="studio-gen-note" style="margin:0">${L('لا مواضيع بعد — أضف أول موضوع تحت.','No topics yet — add the first one below.')}</span>`;
}
function genRefreshTopics(){
  const box=document.getElementById('genTopicChips');if(box)box.innerHTML=genTopicsHtml();
  const cnt=document.getElementById('genCnt');if(cnt)cnt.textContent=(window._genTopics||[]).length+'/10';
}
function genAddTopic(){
  const input=document.getElementById('genTopicInput');if(!input)return;
  const v=input.value.trim().slice(0,30);if(!v)return;
  window._genTopics=window._genTopics||[];
  if(window._genTopics.length>=10){toast(L('الحد الأقصى 10 مواضيع','Maximum 10 topics'));return;}
  if(window._genTopics.some(t=>t.toLowerCase()===v.toLowerCase())){toast(L('الموضوع موجود أصلًا','Topic already added'));return;}
  window._genTopics.push(v);input.value='';genRefreshTopics();genMarkDirty();
}
function genRemoveTopic(i){
  (window._genTopics||[]).splice(i,1);genRefreshTopics();genMarkDirty();
}
async function genDescImage(input){
  const f=input.files&&input.files[0];input.value='';if(!f)return;
  try{
    window._genDescImg=await fileToDataUrl(f,900);
    const img=document.getElementById('genDescImg');
    if(img){img.src=window._genDescImg;img.classList.remove('hidden');}
    const del=document.getElementById('genDescImgDel');if(del)del.classList.remove('hidden');
    genMarkDirty();
  }catch(e){toast(L('تعذر قراءة الصورة','Could not read the image'));}
}
function genDescImageDelete(){
  window._genDescImg='';
  const img=document.getElementById('genDescImg');if(img)img.classList.add('hidden');
  const del=document.getElementById('genDescImgDel');if(del)del.classList.add('hidden');
  genMarkDirty();
}
function genPick(group,value,btn){
  window._genState=window._genState||{};
  window._genState[group]=value;
  document.querySelectorAll(`[data-gen-group="${group}"]`).forEach(el=>el.classList.toggle('on',el===btn));
  genMarkDirty();
}
function studioGenBodyHtml(c){
  const tab=studioTab;
  window._genState={privacy:c.privacy||'public',language:['English','Spanish'].includes(c.language)?c.language:'Arabic',
    invitePermission:c.invitePermission||'anyone'};
  if(tab==='genName')return `
    <div class="studio-gen-label">${L('اسم المجتمع','Community name')}<span class="cnt" id="genCnt">${Math.max(0,30-(c.name||'').length)}</span></div>
    <input class="studio-gen-input" id="genName" maxlength="30" value="${esc(c.name)}" oninput="genCount(this,'genCnt',30)">
    <p class="studio-gen-note">${L('تغيير اسم المجتمع لا يغيّر رابط المجتمع ولا معرّفه.','Changing the community name does not change its link or ID.')}</p>`;
  if(tab==='genId')return `
    <div class="studio-gen-label">${L('معرّف المجتمع','Community ID')}<span class="cnt" id="genCnt">${Math.max(0,25-(c.slug||'').length)}</span></div>
    <input class="studio-gen-input" id="genSlug" maxlength="25" dir="ltr" style="text-align:left" value="${esc(c.slug||'')}" oninput="genSlugInput(this)">
    <div class="studio-gen-link" id="genSlugLink">${esc(location.origin+'/c/'+(c.slug||''))}</div>
    <p class="studio-gen-note">${L('المعرّف هو رابط مجتمعك المباشر. حروف وأرقام وشرطة وشرطة سفلية فقط، يبدأ بحرف أو رقم، من 3 إلى 25 حرفًا، ودون شرطتين متتاليتين.','The ID is your community direct link. Letters, numbers, dashes and underscores only, starting with a letter or number, 3–25 characters, no double dashes.')}</p>`;
  if(tab==='genTagline')return `
    <div class="studio-gen-label">${L('الشعار القصير','Tagline')}<span class="cnt" id="genCnt">${Math.max(0,80-(c.tagline||'').length)}</span></div>
    <input class="studio-gen-input" id="genTag" maxlength="80" value="${esc(c.tagline||'')}" oninput="genCount(this,'genCnt',80)">
    <p class="studio-gen-note">${L('سطر واحد قصير يعرّف بمجتمعك ويظهر تحت اسمه في البطاقات وصفحة المعلومات.','One short line that introduces your community, shown under its name on cards and the info page.')}</p>`;
  if(tab==='genTopics'){
    window._genTopics=(c.topics&&c.topics.length?c.topics:(c.category?[c.category]:[])).slice(0,10);
    return `
    <div class="studio-gen-label">${L('المواضيع','Topics')}<span class="cnt" id="genCnt">${window._genTopics.length}/10</span></div>
    <div class="studio-topic-chips" id="genTopicChips">${genTopicsHtml()}</div>
    <div class="row" style="gap:8px">
      <input class="studio-gen-input grow" id="genTopicInput" maxlength="30" placeholder="${L('اكتب موضوعًا… مثال: ألعاب','Type a topic… e.g. Games')}"
        onkeydown="if(event.key==='Enter'){event.preventDefault();genAddTopic();}">
      <button class="btn primary" style="flex:none;padding:0 18px" onclick="genAddTopic()">${L('إضافة','Add')}</button>
    </div>
    <p class="studio-gen-note">${L('المواضيع تساعد الأعضاء يلقون مجتمعك في البحث والمقترحة. أول موضوع هو تصنيف المجتمع الأساسي.','Topics help members find your community in search and suggestions. The first topic is the main category.')}</p>`;
  }
  if(tab==='genDesc'){
    window._genDescImg=null;
    return `
    <div class="studio-gen-label">${L('وصف المجتمع','Community description')}</div>
    <textarea class="studio-gen-input" id="genDesc" rows="7" maxlength="2000" oninput="genMarkDirty()">${esc(c.description||'')}</textarea>
    <label class="btn block" style="text-align:center;margin-top:12px;background:#fff;border:1px solid #e2e4f0;color:#7c3aed;font-weight:800">${icon('image',17)} ${L('إدراج صورة','Insert image')}
      <input type="file" accept="image/*" class="hidden" onchange="genDescImage(this)"></label>
    <img id="genDescImg" class="studio-gen-img ${c.descriptionImage?'':'hidden'}" src="${esc(c.descriptionImage||'')}" alt="">
    <button id="genDescImgDel" class="btn danger block ${c.descriptionImage?'':'hidden'}" style="margin-top:10px" onclick="genDescImageDelete()">${L('حذف صورة الوصف','Delete description image')}</button>
    <p class="studio-gen-note">${L('الوصف وصورته يظهران في صفحة معلومات المجتمع وصفحة الدستور.','The description and its image show on the community info and constitution pages.')}</p>`;
  }
  if(tab==='genLang'){
    const opt=(v,l,sub)=>`<button class="studio-gen-row ${window._genState.language===v?'on':''}" data-gen-group="language" onclick="genPick('language','${v}',this)">
      <span class="grow"><b>${l}</b><span class="sub">${sub}</span></span><span class="studio-gen-check">✓</span></button>`;
    return `
    <div class="studio-gen-label">${L('لغة المجتمع','Community language')}</div>
    ${opt('Arabic',L('العربية','Arabic'),L('لغة المجتمع الأساسية العربية','The community main language is Arabic'))}
    ${opt('English','English',L('لغة المجتمع الأساسية English','The community main language is English','El idioma principal es inglés'))}
    ${opt('Spanish','Español',L('لغة المجتمع الأساسية الإسبانية','The community main language is Spanish','El idioma principal es español'))}
    <p class="studio-gen-note">${L('تظهر اللغة في بطاقة المجتمع وصفحة معلوماته وتساعد الأعضاء يلقونه.','The language shows on the community card and info page and helps members find it.')}</p>`;
  }
  // privacy & visibility
  const popt=(v,l,sub)=>`<button class="studio-gen-row ${window._genState.privacy===v?'on':''}" data-gen-group="privacy" onclick="genPick('privacy','${v}',this)">
    <span class="grow"><b>${l}</b><span class="sub">${sub}</span></span><span class="studio-gen-check">✓</span></button>`;
  const iopt=(v,l,sub)=>`<button class="studio-gen-row ${window._genState.invitePermission===v?'on':''}" data-gen-group="invitePermission" onclick="genPick('invitePermission','${v}',this)">
    <span class="grow"><b>${l}</b><span class="sub">${sub}</span></span><span class="studio-gen-check">✓</span></button>`;
  const st=c.listing||'listed';
  return `
    <div class="studio-gen-label">${L('خصوصية الانضمام','Joining privacy')}</div>
    ${popt('public',L('مفتوح','Open'),L('أي عضو يقدر ينضم فورًا.','Anyone can join instantly.'))}
    ${popt('approval',L('يتطلب موافقة','Approval required'),L('طلبات الانضمام توصلك في قسم الأعضاء لقبولها أو رفضها.','Join requests land in Members for approval.'))}
    ${popt('closed',L('خاص','Private'),L('لا انضمام جديد — الأعضاء الحاليون يبقون.','No new joins — current members stay.'))}
    <div class="studio-gen-label" style="margin-top:20px">${L('الظهور','Visibility')}</div>
    <div class="studio-gen-row">
      <span class="grow"><b>${L('الظهور في البحث','Show in search')}</b>
      <span class="sub">${L('يظهر المجتمع في بحث المجتمعات لغير الأعضاء.','The community appears in community search for non-members.')}</span></span>
      <span class="studio-gen-switch"><input type="checkbox" id="genSearchable" ${c.searchable!==false?'checked':''} onchange="genMarkDirty()"><i></i></span>
    </div>
    <div class="studio-gen-row">
      <span class="grow"><b>${L('إخفاء المجتمع','Hide community','Ocultar comunidad')}</b>
      <span class="sub">${L('إذا أخفيته ما يشوفه إلا المنضمون له، ويختفي عن استكشف والبحث وغير المنضمين.','When hidden, only joined members can see it; it disappears from Explore, search and non-members.','Solo los miembros unidos pueden verla.')}</span></span>
      <span class="studio-gen-switch"><input type="checkbox" id="genHidden" ${c.hiddenFromNonMembers?'checked':''} onchange="genMarkDirty()"><i></i></span>
    </div>
    <div class="studio-gen-row">
      <span class="grow"><b>${L('الإدراج في استكشف','Explore listing')}</b>
      <span class="sub">${studioListingLabel(c)}${st==='rejected'&&c.listingRejectReason?' — '+L('السبب: ','Reason: ')+esc(c.listingRejectReason):''}</span></span>
      ${st==='listed'?`<button class="btn" style="flex:none" onclick="studioUnlist(${c.id})">${L('إلغاء الإدراج','Unlist')}</button>`
        :st==='pending'?`<span class="chip" style="flex:none">${L('بانتظار المراجعة','Pending review')}</span>`
        :`<button class="btn primary" style="flex:none" onclick="studioSubmitListing(${c.id})">${L('إرسال للإدراج','Submit')}</button>`}
    </div>
    <div class="studio-gen-label" style="margin-top:20px">${L('صلاحية الدعوة','Invite permission')}</div>
    ${iopt('anyone',L('الجميع','Everyone'),L('أي عضو يقدر يشارك رابط دعوة المجتمع.','Any member can share the community invite link.'))}
    ${iopt('leaders',L('القادة فقط','Leaders only'),L('مشاركة رابط الدعوة للوكيل والقادة فقط.','Only the Agent and Leaders can share the invite link.'))}
    ${(window.studioJoinPending||0)?`<button class="btn gold block" style="margin-top:6px" onclick="openLeaderStudio(${c.id},'members')">${window.studioJoinPending} ${L('طلب انضمام بانتظارك في قسم الأعضاء','join requests waiting in Members')}</button>`:''}`;
}
async function genSave(cid){
  const btn=document.getElementById('genSaveBtn');
  if(btn)btn.disabled=true;
  const val=id=>{const el=document.getElementById(id);return el?el.value:undefined;};
  const payload={};
  try{
    if(studioTab==='genName'){
      const name=(val('genName')||'').trim();
      if(!name)throw new Error(L('اسم المجتمع ما يصير فاضي','Community name cannot be empty'));
      payload.name=name;
    }else if(studioTab==='genId'){
      const slug=(val('genSlug')||'').trim();
      if(!/^[A-Za-z0-9][A-Za-z0-9_-]{2,24}$/.test(slug)||/[-_]{2}/.test(slug))
        throw new Error(L('المعرّف لازم 3–25 حرفًا: حروف وأرقام وشرطة وشرطة سفلية، يبدأ بحرف أو رقم، ودون شرطتين متتاليتين','ID must be 3–25 characters: letters, numbers, dashes and underscores, starting with a letter or number, no double dashes'));
      payload.slug=slug;
    }else if(studioTab==='genTagline'){
      payload.tagline=(val('genTag')||'').trim();
    }else if(studioTab==='genTopics'){
      payload.topics=(window._genTopics||[]).slice(0,10);
    }else if(studioTab==='genDesc'){
      payload.description=(val('genDesc')||'').trim();
      if(window._genDescImg!=null)payload.descriptionImage=window._genDescImg;
    }else if(studioTab==='genLang'){
      payload.language=['English','Spanish'].includes((window._genState||{}).language)?window._genState.language:'Arabic';
    }else if(studioTab==='privacy'){
      const st=window._genState||{};
      payload.privacy=st.privacy||'public';
      payload.invitePermission=st.invitePermission||'anyone';
      const sw=document.getElementById('genSearchable');
      if(sw)payload.searchable=!!sw.checked;
      const hd=document.getElementById('genHidden');
      if(hd)payload.hiddenFromNonMembers=!!hd.checked;
    }
    const d=await post(`/api/communities/${cid}/update`,payload);
    if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
    await refreshBoot().catch(()=>{});
    toast(L('انحفظ ✓','Saved ✓'));
    studioBack(cid,'customize');
  }catch(e){toast(e.message);if(btn)btn.disabled=false;}
}

async function openLeaderStudio(cid,tabName,nav){
  clearTimers();studioTab=tabName||'dashboard';
  const inStudio=!!document.querySelector('.studio-wrap,.studio-menu-wrap,.studio-black,.studio-gen-wrap');
  if(!inStudio)showRcmSplash();
  if(nav==='reset'||!inStudio)studioStack=[];
  else if(nav!=='back'&&studioCurrent&&studioCurrent.cid===cid&&studioCurrent.tab!==studioTab)
    studioStack.push({cid:studioCurrent.cid,tab:studioCurrent.tab,y:window.scrollY});
  else if(studioCurrent&&studioCurrent.cid!==cid)studioStack=[];
  /* New section = top, always. Back = its saved spot. Re-opening the
     same section (refresh after save) keeps the current spot. The
     restore value is consumed here so a failed/slow load can never
     leak an old position into the next section. */
  const studioTargetY=nav==='back'?(studioRestoreY||0)
    :(inStudio&&studioCurrent&&studioCurrent.cid===cid&&studioCurrent.tab===studioTab?window.scrollY:0);
  studioRestoreY=null;
  const studioSeq=++studioNavSeq;
  studioDirty=false;window._studioLogoData=null;window._studioBannerData=null;
  let d;
  try{d=studioData=await api(`/api/communities/${cid}/studio`);if(studioSeq!==studioNavSeq)return;}
  catch(e){toast(e.message);return;}
  const c=d.community,a=d.analytics;
  /* RCM for a community from another section also keeps the member's
     chosen section fixed (same rule as openCommunity). */
  if(c.archived&&c.role==='agent'&&lockedCommunityId!==c.id){curComm=c;recordScreen({type:'studio',cid,tab:studioTab});syncGlobalNav();}
  else if(!validateCommunityAccess(c)){if(!isCommunityLocked())openCommunityInfo(cid);return;}
  else{curComm=c;recordCommunityScreen({type:'studio',cid,tab:studioTab});syncGlobalNav();}
  if(studioTab==='danger'&&c.role!=='agent')studioTab='customize';
  if(!studioIsLanding(studioTab)&&!STUDIO_SECTIONS().some(([t])=>t===studioTab)&&studioTab!=='danger'&&!studioTab.startsWith('module:'))studioTab='dashboard';
  studioCurrent={cid,tab:studioTab};
  let body='';
  if(studioTab==='dashboard'){body=studioDashboardHtml(c,d);}
  else if(studioTab==='customize'){body=studioCustomizeHtml(c,d);}
  else if(studioTab==='membersHub'){body=studioMembersHubHtml(c,d);}
  else if(studioTab==='stats'){body=studioStatsHtml(c,d);}
  else if(studioTab==='broadcastCompose'){body=broadcastComposeHtml(c,d);}
  else if(studioTab==='broadcastRecent'){body=broadcastRecentHtml(c,d);}
  else if(studioTab==='broadcastDetail'){body=broadcastDetailHtml(c,d);}
  else if(studioTab==='events'){body=studioEventsHtml(c,d);}
  else if(studioTab==='appeals'){body=studioAppealsHtml(c,d);}
  else if(studioTab==='memberListAll'){body=studioMemberListHtml(c,d,'all');}
  else if(studioTab==='memberListNew'){body=studioMemberListHtml(c,d,'new');}
  else if(studioTab==='memberListBanned'){body=studioMemberListHtml(c,d,'banned');}
  else if(studioTab==='modules'){body=modulesGridHtml(c);}
  else if(studioTab.startsWith('module:')){body=moduleSettingsHtml(c,d,studioTab.slice(7));}
  else if(GEN_TABS.includes(studioTab)){
    window.studioJoinPending=(d.joinRequests||[]).length;
    body=studioGenBodyHtml(c);
  }
  else if(studioTab==='commIcon'||studioTab==='commCover'){
    const isIcon=studioTab==='commIcon';
    const img=isIcon?c.logo:c.cover;
    body=`<div class="studio-black">
      <div class="studio-black-head">${studioMenuBack(c.id,'customize')}
        <span class="studio-black-title">${isIcon?L('أيقونة المجتمع','Community icon'):L('صورة الغلاف','Cover image')}</span>
        <label class="studio-change-btn">${L('تغيير','Change')}
          <input type="file" accept="image/*" class="hidden" onchange="studioMenuImage(${c.id},'${isIcon?'logo':'cover'}',this,${isIcon?1024:1170},'${studioTab}')"></label>
      </div>
      <div class="studio-black-main">
        <div class="${isIcon?'studio-black-icon':'studio-black-cover'}" ${isIcon&&!img?`style="background:${esc(c.color||'#5b3df0')};color:#fff;font-size:calc(84px*var(--fs,1));font-weight:900"`:''}>
          ${img?`<img src="${esc(img)}" alt="">`
            :isIcon?esc((c.name||'S').trim().charAt(0))
            :`<span style="color:#fff">${icon('image',54)}</span>`}
        </div>
      </div>
      <div class="studio-black-cap">${isIcon?L('غيّر أيقونة مجتمعك','Change your community icon'):L('غيّر صورة الغلاف','Change the cover image')}</div>
      <div class="studio-black-size">${L('المقاس الموصى به','Recommended size')} ${isIcon?'1024×1024':'900×1600'}</div>
      ${img?`<button class="studio-black-del" onclick="studioMenuDelete(${c.id},'${isIcon?'logo':'cover'}','${studioTab}')">${L('حذف الصورة الحالية','Delete current image')}</button>`:''}
    </div>`;
  }
  else if(studioTab==='designSizes'){
    const S=(name,where,size,ratio,color,w,hh)=>`<div class="dsizes-row">
      <span class="dsizes-shape" style="width:${w}px;height:${hh}px;border-color:${color};background:${color}33"></span>
      <span class="grow" style="min-width:0"><span class="dsizes-name">${name}</span>
      <span class="dsizes-where" style="display:block">${where}</span></span>
      <span class="dsizes-size"><span class="dsizes-pill" style="color:${color};border-color:${color};background:${color}22">${size}</span>
      <span class="dsizes-ratio" style="display:block">${ratio}</span></span></div>`;
    body=`<div class="dsizes-wrap">
    <p class="dsizes-sub">${L('المقاسات المعتمدة لتصاميم المجتمع','The adopted sizes for community designs')}</p>
    <div class="dsizes-head">${L('المجتمع','Community')}</div>
    ${S(L('أيقونة المجتمع','Community icon'),L('أيقونة المجتمع في كل مكان','The community icon everywhere'),'1024×1024','1:1','#2ea6ff',34,34)}
    ${S(L('صورة الغلاف','Cover image'),L('صورة بداية المجتمع','Community start image'),'900×1600','9:16','#ec4899',20,36)}
    ${S(L('بانر الرأس','Header banner'),L('أعلى صفحة المجتمع واستكشف','Top of the community page & Explore'),'1600×900','16:9','#f59e0b',40,23)}
    ${S(L('بانر البطاقة','Card banner'),L('بطاقة المجتمع في القوائم واستكشف','Community card in lists & Explore'),'1000×1500','2:3','#14b8a6',24,36)}
    ${S(L('بانر المعلومات','Info banner'),L('خلفية صفحة معلومات المجتمع','Background of the community info page'),'900×1600','9:16','#a855f7',20,36)}
    <div class="dsizes-head">${L('الثيم','Theme')}</div>
    ${S(L('الخلفية الأساسية','Primary background'),L('خلفية شريط عنوان المجتمع','Background of the community title bar'),'900×1600','9:16','#8b5cf6',20,36)}
    ${S(L('الخلفية الثانوية','Secondary background'),L('خلفية القائمة الجانبية','Background of the side panel'),'900×1600','9:16','#2ea6ff',20,36)}
    ${S(L('شعار الرأس','Header logo'),L('لوقو عريض أعلى المجتمع','Wide logo at the top of the community'),'1000×200','5:1','#f5c542',42,9)}
    ${S(L('خلفية الليدربورد','Leaderboard background'),L('خلفية صفحة المتصدرين','Background of the leaderboard page'),'900×1600','9:16','#22c55e',20,36)}
    <div class="dsizes-head">${L('عناصر','Elements')}</div>
    ${S(L('فقاعة شات','Chat bubble'),L('شفافة، والذيل أسفل اليمين','Transparent, tail at bottom right'),'512×384','4:3','#ec4899',34,26)}
    ${S(L('إطار أفتار','Avatar frame'),L('شفاف الوسط','Transparent center'),'320×320','1:1','#f59e0b',30,30)}
    <div class="dsizes-note"><b>${L('الرفع يقصّ تلقائيًا على النسبة،','Uploads auto-crop to the ratio,')}</b><br>
    ${L('والضغط خفيف عشان ما تثقل البيانات.','and compression stays light so data stays light.')}</div>
    </div>`;
  }
  else if(studioTab==='theme'){
    const t=studioThemeDraft(c);
    const panel=(bg,cap)=>`<div><div class="studio-theme-panel" style="background:${bg}">
        <span class="tp-logo">${c.logo?`<img src="${esc(c.logo)}" alt="">`:commIcon(c,52)}</span>
        <span class="tp-name">${esc(c.name)}</span>
        <span class="tp-bars"><span class="tp-bar" data-theme-accent style="background:${esc(t.color)}"></span>
        <span class="tp-bar"></span><span class="tp-bar" style="margin-bottom:2px"></span></span>
      </div><div class="studio-theme-cap">${cap}</div></div>`;
    const bgOf=(img)=>img?`url(${img}) center/cover`:`linear-gradient(160deg,${esc(t.color)},${esc(t.gradient||'#171233')})`;
    const imgRow=(which,ic,color,label,sub,size)=>`<div class="studio-row" style="cursor:default">
      <span class="theme-ic" style="background:${color}">${icon(ic,20)}</span>
      <span class="grow" style="min-width:0">${label}<span class="sub">${sub}</span></span>
      <span class="theme-thumb">${t[which]?`<img src="${esc(t[which])}" alt="">`:icon('image',18)}</span>
      <span class="studio-size-pill" style="color:${color};border-color:${color};background:${color}22">${size}</span>
      <label class="btn" style="flex:none;padding:8px 11px">${t[which]?L('تغيير','Change'):L('اختيار','Choose')}
        <input type="file" accept="image/*" class="hidden" onchange="studioThemePick(${c.id},'${which}',this)"></label>
      ${t[which]?`<button class="btn danger" style="flex:none;padding:8px 10px" onclick="studioThemeClear(${c.id},'${which}')">${icon('trash',15)}</button>`:''}
    </div>`;
    body=`<div class="theme-dark">
    ${studioGroupHead(L('تعديل الثيم','Edit theme'))}
    <div class="studio-rows">
      <div class="studio-row" style="cursor:default">
        <span class="theme-ic" style="background:#8b5cf6">${icon('palette',20)}</span>
        <span class="grow" style="min-width:0">${L('لون الثيم','Theme color')}<span class="sub">${L('لون مجتمعك الأساسي','Your community main color')}</span></span>
        <input type="color" value="${esc(t.color)}" style="width:52px;height:40px;padding:3px;margin:0;flex:none"
          oninput="window._thDraft.color=this.value;document.querySelectorAll('[data-theme-accent]').forEach(el=>el.style.background=this.value)">
        <b dir="ltr" style="font-size:calc(12px*var(--fs,1))">${esc(t.color)}</b>
      </div>
      ${imgRow('primary','image','#2ea6ff',L('الخلفية الأساسية','Primary background'),L('خلفية شريط عنوان المجتمع','Background of the community title bar'),'900×1600')}
      ${imgRow('secondary','image','#a855f7',L('الخلفية الثانوية','Secondary background'),L('خلفية القائمة الجانبية','Background of the side panel'),'900×1600')}
      ${imgRow('headerLogo','star','#f5c542',L('شعار الرأس','Header logo'),L('لوقو عريض أعلى المجتمع','Wide logo at the top of the community'),'1000×200')}
      ${imgRow('leaderboardBg','crown','#22c55e',L('خلفية الليدربورد','Leaderboard background'),L('خلفية صفحة المتصدرين','Background of the leaderboard page'),'900×1600')}
    </div>
    ${studioGroupHead(L('البانرات والتدرج','Banners & gradient'))}
    <div class="studio-rows">
      ${imgRow('headerBanner','image','#f59e0b',L('بانر الرأس','Header banner'),L('أعلى صفحة المجتمع واستكشف','Top of the community page & Explore'),'1600×900')}
      ${imgRow('sideBanner','image','#14b8a6',L('بانر القائمة الجانبية','Side menu banner'),L('خلفية القائمة الجانبية','The side menu background'),'900×1600')}
      ${imgRow('cardBanner','image','#ec4899',L('بانر البطاقة','Card banner'),L('بطاقة المجتمع في استكشف','The community card in Explore'),'1000×1500')}
      ${imgRow('infoBanner','image','#22c55e',L('بانر المعلومات','Info banner'),L('خلفية صفحة معلومات المجتمع','Background of the community info page'),'900×1600')}
      <div class="studio-row" style="cursor:default">
        <span class="theme-ic" style="background:linear-gradient(135deg,#8b5cf6,#ec4899)">${icon('palette',20)}</span>
        <span class="grow" style="min-width:0">${L('تدرج الثيم','Theme gradient')}<span class="sub">${L('من لون الثيم لهذا اللون، على الخلفية والقائمة الجانبية','From the theme color to this one, on the background and side menu')}</span></span>
        <input type="color" value="${esc(t.gradient||'#120d2e')}" style="width:52px;height:40px;padding:3px;margin:0;flex:none"
          oninput="window._thDraft.gradient=this.value">
        <b dir="ltr" style="font-size:calc(12px*var(--fs,1))">${esc(t.gradient||'#120d2e')}</b>
      </div>
    </div>
    <div class="theme-mini-grid">
      <button class="theme-mini" onclick="openLeaderStudio(${c.id},'commCover')">
        <span class="theme-thumb" style="width:30px;height:44px">${c.cover?`<img src="${esc(c.cover)}" alt="">`:icon('image',16)}</span>
        <span><b>${L('صورة الغلاف','Cover image')}</b><span class="sz" style="color:#ec4899">900×1600</span></span></button>
      <button class="theme-mini" onclick="openLeaderStudio(${c.id},'commIcon')">
        <span class="theme-thumb">${c.logo?`<img src="${esc(c.logo)}" alt="">`:icon('image',16)}</span>
        <span><b>${L('أيقونة المجتمع','Community icon')}</b><span class="sz" style="color:#2ea6ff">1024×1024</span></span></button>
    </div>
    <div class="studio-sec" style="margin-top:14px;background:#171233;border-color:#ffffff1a;color:#fff"><h3 style="color:#fff">${icon('eye',17)} ${L('معاينة حية','Live preview')}</h3>
      <div class="studio-theme-prev">
        ${panel(bgOf(t.primary||c.cover),L('رأس المجتمع','Community header'))}
        ${panel(bgOf(t.sideBanner||t.secondary),L('القائمة الجانبية','Side panel'))}
      </div>
      <p class="hint" style="color:#b9b3e6">${L('التغييرات مسودة حتى تنشر الثيم.','Changes are a draft until you publish the theme.')}</p>
      <button class="studio-publish" onclick="studioThemePublish(${c.id},this)">${L('انشر الثيم','Publish theme')}</button>
    </div>
    </div>`;
  }
  else if(studioTab==='titleColors'){
    const colors={...DEFAULT_ROLE_BADGE_COLORS,...(c.roleBadgeColors||{})};
    const rows=[['agent',L('الوكيل','Agent')],['leader',L('قائد','Leader')],['curator',L('منسق','Curator')]];
    body=`
    ${c.role!=='agent'?`<p class="studio-gen-note" style="margin:0 2px 12px">${L('ألوان الألقاب يغيّرها وكيل المجتمع فقط — هذي الألوان الحالية.','Only the Agent can change title colors — these are the current ones.')}</p>`:''}
    <div class="studio-rows" style="border-radius:8px;overflow:hidden">
      ${rows.map(([role,label])=>`<div class="studio-row" style="cursor:default">
        <span class="grow">${label}</span>
        <span data-title-badge="${role}">${studioRoleBadgePreview(role,colors[role])}</span>
        <input type="color" class="title-color-sq" data-title-color="${role}" value="${esc(colors[role])}"
          ${c.role!=='agent'?'disabled':''} onchange="studioTitleColor(${c.id},'${role}',this.value)">
      </div>`).join('')}
    </div>
    <div class="studio-sec" style="margin-top:12px"><h3>${icon('eye',17)} ${L('مثال','Example')}</h3>
      <p class="hint">${L('كذا تظهر شارة اللقب بجانب اسم العضو في المجتمع. التغيير ينحفظ وينعكس فورًا.','This is how the title badge appears next to a member name. Changes save and apply instantly.')}</p>
      <div class="row" style="gap:8px;flex-wrap:wrap">${rows.map(([role])=>`<span data-title-badge="${role}">${studioRoleBadgePreview(role,colors[role])}</span>`).join('')}</div>
    </div>`;
  }
  else if(studioTab==='modHistory'){
    body=`<div class="studio-rows" style="border-radius:8px;overflow:hidden">${modHistoryHtml(d.audit)}</div>`;
  }
  else if(studioTab==='overview'){
    const w=d.communityWallet||{coins:0,donations:[]};
    const todayStart=new Date();todayStart.setHours(0,0,0,0);
    const todayIn=(w.donations||[]).filter(x=>x.createdAt>=todayStart.getTime())
      .reduce((sum,x)=>sum+(+x.communityShare||0),0);
    body=`<div class="studio-sec" style="text-align:center">
      <h3 style="justify-content:center">${icon('coins',17)} ${L('محفظة المجتمع','Community wallet')}</h3>
      <div style="font-size:calc(34px*var(--fs,1));font-weight:900;margin:8px 0 2px">${(w.coins||0).toLocaleString(locale())}</div>
      <div class="muted">${L('ريال في محفظة المجتمع','coins in the community wallet')}</div>
      <span class="chip" style="margin-top:10px;background:#22c55e22;color:#16a34a;font-weight:900">${L('دخل اليوم','Income today')}: +${todayIn.toLocaleString(locale())}</span>
    </div>
    <div class="studio-sec"><h3>${icon('gift',17)} ${L('كيف تدخل المحفظة؟','How does the wallet earn?')}</h3>
      <p class="hint" style="margin:0">${L('من كل تبرع داخل المجتمع: 90٪ للشخص و10٪ لمحفظة المجتمع. مثال: تبرّع 100 ← 90 للشخص + 10 للمحفظة.','From every donation inside the community: 90% to the person and 10% to the community wallet. Example: donate 100 → 90 to the person + 10 to the wallet.')}</p>
    </div>
    ${studioGroupHead(L('سجل التبرعات','Donation history'))}
    <div class="studio-rows">
      ${(w.donations||[]).slice(0,20).map(x=>`<div class="studio-row" style="cursor:default">
        <span class="grow" style="min-width:0"><b>${esc(x.from?x.from.name:L('عضو','Member'))}</b> ${L('تبرّع لـ','donated to')} <b>${esc(x.to?x.to.name:L('عضو','Member'))}</b>
        <span class="sub">${(+x.amount||0).toLocaleString(locale())} ${L('ريال','coins')} • ${new Date(x.createdAt).toLocaleString(locale())}</span></span>
        <span class="chip" style="background:#22c55e22;color:#16a34a;font-weight:900;flex:none">+${(+x.communityShare||0).toLocaleString(locale())}</span>
      </div>`).join('')||`<div class="studio-row" style="cursor:default"><span class="grow muted">${L('لا تبرعات بعد — أول تبرع داخل المجتمع بيظهر هنا.','No donations yet — the first in-community donation will show here.')}</span></div>`}
    </div>`;
  }else if(studioTab==='welcome'){
    body=`<div class="studio-sec"><h3>${icon('announce',17)} ${L('رسالة الترحيب','Welcome message')}</h3>
    <p class="hint">${L('تظهر أعلى صفحة المجتمع لكل الأعضاء. اتركها فاضية عشان تطفيها.','Shown at the top of the community page for all members. Leave it empty to turn it off.')}</p>
    <label class="lbl" for="stWelcome">${L('نص الرسالة','Message text')}</label>
    <textarea id="stWelcome" rows="3" maxlength="300" oninput="document.getElementById('welcomeCount').textContent=this.value.length+' / 300';markStudioDirty()">${esc(c.welcomeMessage||'')}</textarea>
    <div class="row"><span class="muted grow" id="welcomeCount">${(c.welcomeMessage||'').length} / 300</span>
    <span class="chip">${c.welcomeMessage?L('مفعّلة','On'):L('مطفأة','Off')}</span></div>
    ${c.welcomeMessage?`<div class="card" style="margin:12px 0 0;border-color:#f5c54255"><b>${icon('announce',16)} ${esc(c.welcomeMessage)}</b></div>`:''}
    </div>`;
  }else if(studioTab==='layout'){
    window._studioPages=c.customPages||[];
    window._studioRooms=d.rooms||[];
    const pinnedFeatured=(d.posts||[]).filter(p=>p.pinned||p.featured);
    body=homeLayoutHtml(c,d)+`
    <div class="studio-sec"><h3>${icon('plus',17)} ${L('صفحة مخصصة','Custom page')}</h3>
    <input type="hidden" id="stPageId" value="0">
    <label class="lbl" for="stPageTitle">${L('عنوان الصفحة','Page title')}</label>
    <input id="stPageTitle" maxlength="40" placeholder="${L('مثال: قوانين الفعاليات','e.g. Event rules')}">
    <label class="lbl" for="stPageBody">${L('محتوى الصفحة','Page content')}</label>
    <textarea id="stPageBody" rows="4" maxlength="4000"></textarea>
    <button class="btn primary block" id="stPageBtn" onclick="saveStudioPage(${c.id})">${L('إضافة الصفحة','Add page')}</button>
    ${(c.customPages||[]).map(pg=>`<div class="order-row" style="margin-top:9px"><span class="grow"><b style="font-size:calc(13px*var(--fs,1))">${esc(pg.title)}</b></span>
      <button class="btn" onclick="editStudioPage(${c.id},${pg.id})">${L('تعديل','Edit')}</button>
      <button class="btn danger" onclick="deleteStudioPage(${c.id},${pg.id})">${L('حذف','Delete')}</button></div>`).join('')}
    </div>
    <div class="studio-sec"><h3>${icon('chat',17)} ${L('ترتيب الغرف','Room order')}</h3>
    ${(d.rooms||[]).map((r,i)=>orderRowHtml('room',r.id,esc(r.name),r.archived?L('مؤرشفة','Archived'):'',i,(d.rooms||[]).length)).join('')
      ||`<p class="muted">${L('لا غرف بعد','No rooms yet')}</p>`}
    </div>
    <div class="studio-sec"><h3>${icon('pin',17)} ${L('ترتيب المثبّت والمميز','Pinned & featured order')}</h3>
    ${pinnedFeatured.map((p,i)=>orderRowHtml('post',p.id,esc(p.title||(p.body||'').slice(0,60)||L('منشور','Post')),
        (p.pinned?L('مثبّت','Pinned'):L('مميز','Featured'))+' • '+esc(p.author?p.author.name:''),i,pinnedFeatured.length)).join('')
        ||`<p class="muted">${L('لا منشورات مثبّتة أو مميزة بعد','No pinned or featured posts yet')}</p>
           <button class="btn primary" onclick="openLeaderStudio(${c.id},'content')">${L('روح لقسم المحتوى','Go to Content')}</button>`}
    </div>`;
  }else if(studioTab==='sidenav'){
    window._studioRooms=d.rooms||[];window._studioPosts=d.posts||[];
    body=sideNavStudioHtml(c);
  }else if(studioTab==='identity'){
    body=`<div class="studio-sec"><h3>${icon('palette',17)} ${L('هوية المجتمع','Community identity')}</h3>
    <div class="row" style="align-items:flex-end;gap:10px">
      <span class="grow"><label class="lbl" for="stIcon">${L('الأيقونة','Icon')}</label><input id="stIcon" value="${esc(c.icon||'svg:chat')}" maxlength="24" style="margin:0"></span>
      <span><label class="lbl" for="stColor">${L('لون المجتمع','Community color')}</label><input type="color" id="stColor" value="${esc(c.color)}" style="width:64px;height:42px;padding:3px;margin:0"></span>
    </div>
    <label class="lbl">${L('الشعار Logo','Logo')}</label>
    <div class="row" style="gap:8px;flex-wrap:wrap">
      <label class="btn grow" style="text-align:center">${icon('image',18)} ${L('من الاستديو','From gallery')}<input type="file" accept="image/*" class="hidden" id="stLogo"></label>
      <label class="btn grow" style="text-align:center">${icon('camera',18)} ${L('كاميرا','Camera')}<input type="file" accept="image/*" capture="environment" class="hidden" id="stLogoCam"></label>
      <button class="btn" id="stLogoDel">${icon('trash',16)} ${L('حذف الشعار','Delete logo')}</button>
    </div>
    </div>
    <div class="studio-sec"><h3>${icon('image',17)} ${L('بانر المجتمع','Community banner')}</h3>
    <div class="studio-banner-preview" id="studioBannerPreview">${studioBannerPreviewHtml(c)}</div>
    <p class="muted" style="text-align:center;margin:10px 0 12px;font-size:calc(13px*var(--fs,1))">${L('المقاس المعتمد','Adopted size')} 1600 × 900</p>
    <label class="btn primary block" style="text-align:center">${L('رفع بانر من الجهاز','Upload banner')}<input type="file" accept="image/*" class="hidden" id="stBanner"></label>
    <div class="row" style="gap:8px;margin-top:8px">
      <label class="btn grow" style="text-align:center">${L('كاميرا','Camera')}<input type="file" accept="image/*" capture="environment" class="hidden" id="stBannerCam"></label>
      <button class="btn danger grow" id="stBannerDel">${L('حذف البانر','Delete banner')}</button>
    </div></div>`;
  }else if(studioTab==='rules'){
    body=`<div class="studio-sec"><h3>${icon('scroll',17)} ${L('القوانين والدستور','Rules & constitution')}</h3>
    <p class="hint">${L('القوانين تظهر في صفحة الدستور ومعلومات المجتمع لكل الأعضاء والزوار. وصف المجتمع من قسم «الوصف» في التخصيص.','Rules show on the Constitution page and community info for members and visitors. The description lives in Customize → Description.')}</p>
    <label class="lbl" for="stRules">${L('القوانين والدستور','Rules & constitution')}</label>
    <textarea id="stRules" rows="7">${esc(c.rules||'')}</textarea>
    <div class="row"><span class="muted grow" id="rulesCount"></span>
    <button class="btn" onclick="openCommunity(${c.id},'constitution')">${icon('eye',16)} ${L('معاينة صفحة الدستور','Preview constitution page')}</button></div>
    </div>`;
  }else if(studioTab==='members'){
    body=`<div class="studio-sec"><h3>${icon('plus',17)} ${L('طلبات الانضمام','Join requests')} (${d.joinRequests.length})</h3>
    ${d.joinRequests.map(r=>`<div class="mrow">${avatar(r.user,40)}<span class="grow">${nameHtml(r.user)}<br><span class="muted">${new Date(r.createdAt).toLocaleString(locale())}</span></span>
      <button class="btn green" onclick="joinDecision(${c.id},${r.id},'approve')">${L('قبول','Accept')}</button>
      <button class="btn red" onclick="joinDecision(${c.id},${r.id},'reject')">${L('رفض','Reject')}</button></div>`).join('')||`<p class="muted">${L('لا طلبات معلقة','No pending requests')}</p>`}</div>
    <div class="studio-sec"><h3>${icon('users',17)} ${L('الأعضاء والحالات','Members & status')} (${d.members.length})</h3>
    <input class="member-search" type="search" placeholder="${L('ابحث عن عضو…','Search members…')}" oninput="filterStudioMembers(this.value)">
    <div class="row" style="flex-wrap:wrap;margin-bottom:11px" id="memberFilterChips">
      ${[['all',L('الكل','All')],['banned',L('محظورون','Banned')],['muted',L('مكتومون','Muted')],['warned',L('محذّرون','Warned')],['admin',L('الإدارة','Admins')]]
        .map(([f,l],i)=>`<button class="chip ${i===0?'on':''}" data-member-filter="${f}" onclick="setStudioMemberFilter('${f}',this)">${l}</button>`).join('')}
    </div>
    <div id="studioMemberList">
    ${d.members.map(m=>{
      const state=m.status==='banned'?'banned':m.mutedUntil>Date.now()?'muted':(m.warnings>0?'warned':'active');
      return `<div class="card" data-member-row data-state="${state}" data-admin="${['agent','leader','curator'].includes(m.role)?1:0}"
        data-search="${esc((memberDisplayName(m)+' '+(m.username||'')+' '+roleLabel(m.role)).toLowerCase())}" style="margin:0 0 9px">
      <div class="row">${avatar(m,42)}<span class="grow">${nameHtml(m,m.level)}<br>
      <span class="muted">${m.role==='agent'?icon('crown',16)+' '+roleLabel(m.role):m.role==='leader'?icon('crown',16)+' '+roleLabel(m.role):m.role==='curator'?icon('shield',16)+' '+roleLabel(m.role):roleLabel(m.role)} • ${m.status==='banned'?icon('ban',16)+' '+L('محظور','Banned'):m.mutedUntil>Date.now()?icon('mic-off',16)+' '+L('مكتوم حتى ','Muted until ')+new Date(m.mutedUntil).toLocaleString(locale()):L('نشط','Active')} • ${L('تحذيرات','Warnings')} ${m.warnings||0} • ${L('ضربات','Strikes')} ${m.strikes||0}</span></span></div>
      ${m.id!==me.id&&roleRank(m.role)<roleRank(c.role)?`<div class="row" style="flex-wrap:wrap;margin-top:9px">
        <button class="btn" onclick="moderateMember(${c.id},${m.id},'warn',true)">${L('تحذير','Warn')}</button>
        <button class="btn" onclick="moderateMember(${c.id},${m.id},'mute',true)">${L('كتم ساعة','Mute 1h')}</button>
        <button class="btn" onclick="moderateMember(${c.id},${m.id},'unmute',true)">${L('فك كتم','Unmute')}</button>
        <button class="btn red" onclick="moderateMember(${c.id},${m.id},'kick',true)">${L('طرد','Kick')}</button>
        ${m.status==='banned'?`<button class="btn green" onclick="moderateMember(${c.id},${m.id},'unban',true)">${L('فك حظر','Unban')}</button>`
          :`<button class="btn red" onclick="moderateMember(${c.id},${m.id},'ban',true)">${L('حظر','Ban')}</button>`}
      </div>`:''}</div>`;}).join('')}
    </div>
    <p id="studioMemberNone" class="muted hidden" style="text-align:center;padding:12px">${L('لا أعضاء يطابقون البحث أو الفلتر','No members match the search or filter')}</p>
    </div>`;
  }else if(studioTab==='leaders'||studioTab==='curators'){
    body=studioRolePageHtml(c,d,studioTab==='leaders'?'leader':'curator');
  }else if(studioTab==='roles'){
    const roleRow=m=>`<div class="card" data-role-row data-search="${esc((memberDisplayName(m)+' '+(m.username||'')+' '+roleLabel(m.role)).toLowerCase())}" style="margin:0 0 9px">
      <div class="row">${avatar(m,42)}<span class="grow">${nameHtml(m,m.level)}<br>
      <span class="muted">${m.role==='agent'?icon('crown',16)+' '+roleLabel(m.role):m.role==='leader'?icon('crown',16)+' '+roleLabel(m.role):m.role==='curator'?icon('shield',16)+' '+roleLabel(m.role):roleLabel(m.role)}${m.id===me.id?' • '+L('أنت','You'):''}${m.status==='banned'?' • '+L('محظور','Banned'):''}</span>${m.pendingRoleOffer?`<br><span class="chip" style="background:#f5c54222;color:#b45309;border:1px solid #f5c54288">${icon('crown',13)} ${L('عرض ترقية إلى ','Promotion offer to ')}${esc(roleLabel(m.pendingRoleOffer.role))}${L(' — بانتظار قبوله',' — awaiting acceptance')}</span>`:''}</span></div>
      ${m.id!==me.id&&m.role!=='agent'?`<div class="row" style="flex-wrap:wrap;margin-top:9px">
        ${roleButtonsHtml(c.id,m,c.role,'studioRole')}
        ${m.pendingRoleOffer?`<button class="btn red" onclick="cancelRoleOffer(${c.id},${m.id})">${L('إلغاء عرض الترقية','Cancel promotion offer')}</button>`:''}
        ${c.role==='agent'?`<button class="btn gold" onclick="transferLeadership(${c.id},${m.id},'${esc(c.name).replace(/'/g,'')}','leader')">${L('نقل القيادة له','Make Leader')}</button>
        <button class="btn gold" onclick="transferLeadership(${c.id},${m.id},'${esc(c.name).replace(/'/g,'')}','agent')">${L('نقل الوكالة له','Transfer agency')}</button>`:''}
      </div>`:''}</div>`;
    const roleGroup=(role,title,empty)=>{const list=d.members.filter(m=>m.role===role);
      return `<div data-role-group><h2 class="sec" style="margin-inline:0">${title} (${list.length})</h2>
      ${list.map(roleRow).join('')||`<p class="muted" data-role-empty>${empty}</p>`}</div>`;};
    body=`<div class="studio-sec" style="border-color:#f5d90a66">
      <h3>${icon('shield',17)} ${L('الأدوار','Roles')}</h3>
      <p class="hint">${c.role==='agent'
        ?L('من هنا فقط ترقّي وتنزّل القادة والمنسقين وتنقل القيادة أو الوكالة. الترقية عرض يوصل العضو أعلى المجتمع ويقبل أو يرفض، والتنزيل يتطبق فورًا. المنسق لا يقدر يكتم أحدًا.','Only here can you promote/demote Leaders and Curators and transfer leadership or agency. A promotion is an offer the member accepts or rejects at the top of the community; demotions apply instantly. Curators cannot mute anyone.')
        :L('من هنا فقط ترقّي وتنزّل المنسقين. الترقية عرض يوصل العضو أعلى المجتمع ويقبل أو يرفض، والتنزيل يتطبق فورًا. تعيين القادة ونقل القيادة لوكيل المجتمع فقط، والمنسق لا يقدر يكتم أحدًا.','Only here can you promote/demote Curators. A promotion is an offer the member accepts or rejects at the top of the community; demotions apply instantly. Appointing Leaders and transferring leadership are for the Agent only, and Curators cannot mute anyone.')}</p>
      <input id="studioRoleSearch" type="search" placeholder="${L('ابحث بالاسم أو اسم المستخدم…','Search by name or username…')}" oninput="filterStudioRoles(this.value)" style="margin:0">
    </div>
    ${studioRoleColorsHtml(c)}
    ${roleGroup('agent',L('الوكيل','Agent'),L('لا وكيل','No agent'))}
    ${roleGroup('leader',L('القادة','Leaders'),L('لا قادة بعد','No leaders yet'))}
    ${roleGroup('curator',L('المنسقون','Curators'),L('لا منسقين بعد','No curators yet'))}
    ${roleGroup('member',L('الأعضاء','Members'),L('لا أعضاء','No members'))}
    <p id="studioRoleNoResults" class="muted" style="display:none;text-align:center;padding:14px">${L('لا نتائج مطابقة','No matching results')}</p>`;
  }else if(studioTab==='rooms'){
    body=`<div class="studio-sec"><h3>${icon('plus',17)} ${L('غرفة جديدة','New room')}</h3>
      <input id="stRoomName" placeholder="${L('اسم الغرفة','Room name')}" style="margin-top:4px">
      <input id="stRoomDesc" placeholder="${L('الوصف','Description')}">
      <button class="btn primary block" onclick="studioCreateRoom(${c.id})">${L('إنشاء غرفة','Create room')}</button>
      <p class="hint" style="margin:9px 0 0">${L('ترتيب ظهور الغرف من قسم «ترتيب الصفحات».','Room display order lives in Page layout.')}</p></div>
    ${d.rooms.map(r=>`<div class="card" style="margin:0 0 9px"><div class="row"><span class="grow"><b>${esc(r.name)}</b>
      <br><span class="muted">${esc(r.description||'')} • ${r.messagesCount} ${L('رسالة','messages')} ${r.archived?'• '+L('مؤرشفة','archived'):''}</span></span></div>
      <div class="row" style="flex-wrap:wrap;margin-top:9px">
      <button class="btn" onclick="openRoom(${r.id},${c.id})">${L('فتح','Open')}</button>
      ${r.canManageRoom?`<button class="btn" onclick="renameRoom(${r.id},${c.id})">${L('تعديل الاسم/الوصف','Edit name/description')}</button>`:''}
      <button class="btn" onclick="archiveRoom(${r.id},${c.id},${r.archived?'false':'true'})">${r.archived?L('إلغاء الأرشفة','Unarchive'):L('أرشفة','Archive')}</button>
      <button class="btn red" onclick="deleteRoom(${r.id},${c.id})">${L('حذف','Delete')}</button></div></div>`).join('')}`;
  }else if(studioTab==='content'){
    body=`<div class="studio-sec"><h3>${icon('note',17)} ${L('المحتوى','Content')}</h3>
    <div class="row" style="flex-wrap:wrap;margin-bottom:11px">
      ${[['all',L('الكل','All')],['pinned',L('المثبّت','Pinned')],['featured',L('المميز','Featured')],['hidden',L('المخفي','Hidden')]]
        .map(([f,l],i)=>`<button class="chip ${i===0?'on':''}" data-content-filter="${f}" onclick="setStudioContentFilter('${f}',this)">${l}</button>`).join('')}
      <span class="grow"></span>
      <button class="btn" onclick="openLeaderStudio(${c.id},'layout')">${icon('layers',15)} ${L('ترتيب المثبّت والمميز','Order pinned & featured')}</button>
    </div>
    <div id="studioContentList">
    ${d.posts.map(p=>`<div class="card" data-content-row data-pinned="${p.pinned?1:0}" data-featured="${p.featured?1:0}" data-hidden="${p.hidden?1:0}" style="margin:0 0 9px">
      <b>${esc(p.title||(p.body||'').slice(0,60)||L('منشور','Post'))}</b>
      <div class="muted" style="margin:5px 0">${esc(p.author?p.author.name:'عضو')} • ${icon('flame',18)} ${L('تفاعل','engagement')} ${p.engagement||0} ${p.pinned?'• '+icon('pin',14)+' '+L('مثبت','Pinned'):''} ${p.featured?'• '+icon('star',14)+' '+L('مميز','Featured'):''} ${p.hidden?'• '+icon('eye-off',14)+' '+L('مخفي','Hidden'):''}</div>
      <div class="row" style="flex-wrap:wrap">
      <button class="btn" onclick="studioPostAction(${c.id},${p.id},'pin')">${p.pinned?L('إلغاء التثبيت','Unpin'):L('تثبيت','Pin')}</button>
      <button class="btn" onclick="studioPostAction(${c.id},${p.id},'feature')">${p.featured?L('إلغاء التمييز','Unfeature'):L('تمييز','Feature')}</button>
      <button class="btn" onclick="studioPostAction(${c.id},${p.id},'hide')">${p.hidden?L('إظهار','Show'):L('إخفاء','Hide')}</button>
      <button class="btn red" onclick="studioPostAction(${c.id},${p.id},'delete')">${L('حذف','Delete')}</button></div></div>`).join('')||`<p class="muted">${L('لا منشورات','No posts')}</p>`}
    </div>
    <p id="studioContentNone" class="muted hidden" style="text-align:center;padding:12px">${L('لا محتوى في هذا الفلتر','Nothing in this filter')}</p>
    </div>`;
  }else if(studioTab==='reports'){
    body=`<div class="studio-sec"><h3>${icon('flag',17)} ${L('البلاغات','Reports')}</h3>${reportsHtml(d.reports,c.id,true)}</div>
    ${studioGroupHead(L('سجل الإشراف','Moderation history'))}
    <div class="studio-rows" style="border-radius:8px;overflow:hidden">${modHistoryHtml(d.audit)}</div>`;
  }else if(studioTab==='announce'){
    body=`<div class="studio-sec"><h3>${icon('bell',17)} ${L('إرسال إشعار للأعضاء','Send a notification to members')}</h3>
      <p class="hint">${L('يوصل أعضاء المجتمع إشعار جوال لمن فعّل الإشعارات، وما يظهر في قائمة الإشعارات.','Members get a phone push if they enabled notifications; it does not appear in the notifications list.')}</p>
      <label class="muted" style="display:block;margin-top:8px">${L('عنوان الإشعار (إجباري)','Notification title (required)')}</label>
      <input id="leaderNotifyTitle" maxlength="60" placeholder="${L('مثال: فعالية الليلة في المجتمع','e.g. Event tonight in the community')}" oninput="lnCount(this,'leaderNotifyTitleCount',60)">
      <div id="leaderNotifyTitleCount" class="muted" style="text-align:end;font-size:calc(12px*var(--fs,1))">0 / 60</div>
      <label class="muted" style="display:block;margin-top:6px">${L('نص الإشعار (اختياري)','Notification text (optional)')}</label>
      <textarea id="leaderNotifyBody" rows="3" maxlength="180" placeholder="${L('اكتب نص الإشعار (اختياري)…','Write the notification text (optional)…')}" oninput="lnCount(this,'leaderNotifyBodyCount',180)"></textarea>
      <div id="leaderNotifyBodyCount" class="muted" style="text-align:end;font-size:calc(12px*var(--fs,1))">0 / 180</div>
      <div class="row" style="margin:10px 0;padding:10px 12px;border-radius:8px;background:#ffffff10">
        <span style="color:#4ade80">${icon('users',18)}</span>
        <b class="grow">${L('المستلمون: كل أعضاء المجتمع','Recipients: all community members')}${c.members?' ('+c.members+')':''}</b></div>
      <button id="leaderNotifyBtn" class="btn gold block" onclick="sendLeaderNotify(${c.id})">${icon('announce',16)} ${L('إرسال الإشعار لكل الأعضاء','Send to all members')}</button>
      <p class="hint" style="margin-top:8px">${L('يحترم كتم إشعارات المجتمع وإعدادات الإشعارات عند كل عضو.','Respects each member\'s community mute and notification settings.')}</p></div>
    <div class="studio-sec"><h3>${icon('announce',17)} ${L('إعلان رسمي','Official announcement')}</h3>
      <input id="annTitle" placeholder="${L('عنوان الإعلان','Announcement title')}" style="margin-top:4px">
      <textarea id="annBody" rows="4" placeholder="${L('نص الإعلان','Announcement text')}"></textarea>
      <button class="btn gold block" onclick="sendAnnouncement(${c.id})">${L('نشر الإعلان وتثبيته','Publish & pin announcement')}</button></div>
    <div class="studio-sec"><h3>${icon('rocket',17)} ${L('بوست المجتمع','Community boost')}</h3>
      <p class="hint">${L('البوست الحالي:','Current boosts:')} ${c.boosts||0}. ${L('البوست يدعم نشاط المجتمع وترتيبه في المميزة بوزن محدود ويتناقص مع الوقت.','Boosting supports community activity and featured ranking with a capped, decaying weight.')}</p>
      <button class="btn primary block" onclick="boostComm(${c.id}).then(()=>openLeaderStudio(${c.id},'announce'))">${L('بوست بـ50 عملة','Boost for 50 coins')}</button></div>`;
  }else if(studioTab==='danger'){
    body=`<div class="studio-sec" style="border:1.5px solid #e5484d"><h3 style="color:#ff8a8a">${icon('alert',17)} ${L('منطقة الخطر','Danger zone')}</h3>
      <p class="hint">${L('الأرشفة توقف الانضمام والنشر والدردشة مع بقاء البيانات. الحذف نهائي ويحذف المجتمع ومنشوراته وغرفه ورسائله وعضوياته.','Archiving stops joining, posting, and chatting while keeping data. Deletion is permanent and removes the community, its posts, rooms, messages, and memberships.')}</p>
      <button class="btn block" onclick="archiveCommunity(${c.id},${c.archived?'false':'true'},'${esc(c.name).replace(/'/g,'')}')">${c.archived?L('إلغاء أرشفة المجتمع','Unarchive community'):L('أرشفة المجتمع','Archive community')}</button>
      <button class="btn red block" style="margin-top:10px" onclick="deleteCommunity(${c.id},'${esc(c.name).replace(/'/g,'')}')">${L('حذف المجتمع نهائيًا','Delete community permanently')}</button></div>
    <p class="muted" style="line-height:1.8">${L('نقل القيادة والوكالة من قسم «الأدوار» ويحتاج كتابة اسم المجتمع للتأكيد.','Transfer leadership/agency from Roles; type the community name to confirm.')}</p>`;
  }
  const isBlackMenu=studioTab==='commIcon'||studioTab==='commCover';
  const isGenScreen=GEN_TABS.includes(studioTab);
  const isMenuScreen=isBlackMenu||isGenScreen||studioTab==='theme'||studioTab==='titleColors'||studioTab==='modHistory'||studioTab==='leaders'||studioTab==='curators';
  if(isMenuScreen){
    if(isGenScreen){
      view.innerHTML=`<div class="studio-gen-wrap">
        <header class="studio-gen-head">
          <button onclick="studioBack(${c.id},'customize')">${L('إلغاء','Cancel')}</button>
          <span class="t">${studioSectionLabel(studioTab)}</span>
          <button class="save" id="genSaveBtn" disabled onclick="genSave(${c.id})">${L('حفظ','Save')}</button>
        </header>
        <div class="studio-gen-body">${body}</div>
      </div>`;
    }
    else if(isBlackMenu){view.innerHTML=body;}
    else{
      const isRolePage=studioTab==='leaders'||studioTab==='curators';
      const menuBackTab=studioTab==='modHistory'?'stats':isRolePage?'membersHub':'customize';
      const roleCount=isRolePage?(d.members||[]).filter(m=>studioTab==='leaders'?['agent','leader'].includes(m.role):m.role==='curator').length:0;
      view.innerHTML=`<div class="studio-menu-wrap">
        <header class="studio-menu-head">
          <button class="studio-head-btn" aria-label="${L('رجوع','Back')}" onclick="studioBack(${c.id},'${menuBackTab}')"><span class="studio-chev" style="color:#fff;font-size:calc(24px*var(--fs,1))">‹</span></button>
          <span class="studio-head-title" style="flex:1;text-align:center">${isRolePage?studioSectionLabel(studioTab)+' ('+roleCount+')':studioSectionLabel(studioTab)}</span>
          ${isRolePage?`<button class="studio-head-btn" aria-label="${L('مساعدة','Help')}" onclick="studioRoleHelp('${studioTab==='leaders'?'leader':'curator'}')"><span style="width:30px;height:30px;border-radius:50%;background:#fff;color:#2a0a4a;display:flex;align-items:center;justify-content:center;font-size:calc(19px*var(--fs,1));font-weight:900">؟</span></button>`:'<span style="width:44px"></span>'}
        </header>
        <div style="${isRolePage?'padding:0':'padding:6px 14px 0'}">${body}</div>
      </div>`;
    }
    studioScrollTo(studioTargetY);
    return;
  }
  const landing=studioIsLanding(studioTab);
  view.innerHTML=`<div class="studio-wrap">
    <div class="studio-head">
      <div class="studio-head-row">
        ${landing
          ?`<button class="studio-head-btn" aria-label="${L('إغلاق RCM','Close RCM')}" onclick="navBack()">${icon('x',18)}</button>`
          :`<button class="studio-head-btn" aria-label="${L('رجوع','Back')}" onclick="studioBack(${c.id},'${studioGroupOf(studioTab)}')"><span class="studio-chev" style="color:#fff;font-size:calc(24px*var(--fs,1))">‹</span></button>`}
        <span class="studio-head-title">${studioSectionLabel(studioTab)}</span>
        <button class="studio-head-btn" aria-label="${L('خيارات RCM','RCM options')}" onclick="studioMenu(${c.id},${c.role==='agent'})">•••</button>
      </div>
      <div class="studio-search-wrap">
        <input class="studio-search" type="search" placeholder="${L('ابحث في إعدادات القادة… مثال: حظر، ترتيب، ألوان','Search leader settings… e.g. ban, order, colors')}"
          oninput="filterStudioSections(this.value,${c.id})" onkeydown="if(event.key==='Enter')studioSearchEnter(${c.id},this)">
        <div id="studioSearchResults" class="studio-search-results hidden"></div>
      </div>
    </div>
    <div class="studio-body">${body}</div>
    ${studioSaveBarHtml(c.id)}
    ${studioBottomBarHtml(c,d)}
  </div>`;
  studioScrollTo(studioTargetY);
  bindOrderDrag();
  if(studioTab==='identity'){
    const sync=()=>{
      // No live identity preview in this section: only the banner box
      // refreshes, showing the banner image alone.
      const bp=document.getElementById('studioBannerPreview');
      if(bp)bp.innerHTML=studioBannerPreviewHtml({...c,
        banner:window._studioBannerData===null?(c.banner||''):window._studioBannerData});
      markStudioDirty();
    };
    ['stIcon','stColor'].forEach(id=>{
      const el=document.getElementById(id);if(el)el.oninput=sync;});
    const bindImg=(id,set,label,proc)=>{const el=document.getElementById(id);if(!el)return;
      el.onchange=async e=>{const f=e.target.files[0];if(!f)return;
        try{set(proc?await proc(f):await fileToDataUrl(f,900));sync();
          toast(L('تم اختيار ','Selected ')+label+L(' — اضغط حفظ عشان يتطبق',' — tap Save to apply'));}
        catch(err){toast(L('تعذر قراءة الصورة','Could not read the image'));}
        e.target.value='';};};
    bindImg('stLogo',v=>window._studioLogoData=v,L('الشعار','logo'));
    bindImg('stLogoCam',v=>window._studioLogoData=v,L('الشعار','logo'));
    bindImg('stBanner',v=>window._studioBannerData=v,L('البانر','banner'),bannerFileToDataUrl);
    bindImg('stBannerCam',v=>window._studioBannerData=v,L('البانر','banner'),bannerFileToDataUrl);
    $('#stLogoDel').onclick=()=>{window._studioLogoData='';sync();toast(L('سيُحذف الشعار عند الحفظ','Logo will be deleted on save'));};
    $('#stBannerDel').onclick=()=>{window._studioBannerData='';sync();toast(L('سيُحذف البانر عند الحفظ','Banner will be deleted on save'));};
  }
  if(studioTab==='rules'){
    const count=()=>{const el=document.getElementById('rulesCount');if(!el)return;
      el.textContent=L('القوانين ','Rules ')+($('#stRules').value.length)+L(' حرف',' chars');};
    ['stRules'].forEach(id=>{const el=document.getElementById(id);
      if(el)el.oninput=()=>{count();markStudioDirty();};});
    count();
  }
}
let studioMemberFilter='all',studioMemberQuery='';
function setStudioMemberFilter(f,btn){
  studioMemberFilter=f;
  document.querySelectorAll('[data-member-filter]').forEach(b=>b.classList.toggle('on',b===btn));
  applyStudioMemberFilter();
}
function filterStudioMembers(q){studioMemberQuery=String(q||'').trim().toLowerCase();applyStudioMemberFilter();}
function applyStudioMemberFilter(){
  let any=false;
  document.querySelectorAll('[data-member-row]').forEach(r=>{
    const f=studioMemberFilter;
    const showF=f==='all'||(f==='admin'?r.dataset.admin==='1':r.dataset.state===f);
    const show=showF&&(!studioMemberQuery||(r.dataset.search||'').includes(studioMemberQuery));
    r.style.display=show?'':'none';if(show)any=true;});
  const none=document.getElementById('studioMemberNone');
  if(none)none.classList.toggle('hidden',any);
}
function setStudioContentFilter(f,btn){
  document.querySelectorAll('[data-content-filter]').forEach(b=>b.classList.toggle('on',b===btn));
  let any=false;
  document.querySelectorAll('[data-content-row]').forEach(r=>{
    const show=f==='all'||r.dataset[f]==='1';
    r.style.display=show?'':'none';if(show)any=true;});
  const none=document.getElementById('studioContentNone');
  if(none)none.classList.toggle('hidden',any);
}
function reportsHtml(reports,cid,inStudio=false){
  return (reports||[]).map(r=>`<div class="card" style="margin:0 0 9px">
    <div class="row"><b class="grow">${r.status==='open'?icon('flag',16)+' بلاغ مفتوح':icon('check',16)+' '+esc(r.status)}</b><span class="muted">${new Date(r.createdAt).toLocaleString(locale())}</span></div>
    <p style="line-height:1.8;margin:7px 0">النوع: ${esc(r.targetType)} #${r.targetId}<br>
    المُبلّغ: ${esc(r.reporter?r.reporter.name:'عضو')} • المستهدف: ${esc(r.targetUser?r.targetUser.name:'—')}<br>السبب: ${esc(r.reason)}</p>
    ${r.status==='open'?`<div class="row"><button class="btn green" onclick="resolveReport(${cid},${r.id},'resolved',${inStudio})">حل البلاغ</button>
    <button class="btn" onclick="resolveReport(${cid},${r.id},'dismissed',${inStudio})">رفض/إغلاق</button></div>`:''}
  </div>`).join('')||'<p class="muted">لا بلاغات</p>';
}
function auditHtml(audit){
  return `<div class="card" style="margin:0">${(audit||[]).map(a=>`<div style="padding:8px 0;border-bottom:1px solid #ffffff12">
    <b>${esc(typeof modActionLabel==='function'?modActionLabel(a.action):a.action)}</b> <span class="muted">بواسطة ${esc(a.actor?a.actor.name:'عضو')} • ${new Date(a.createdAt).toLocaleString(locale())}</span>
    ${a.reason?`<div class="muted">السبب: ${esc(a.reason)}</div>`:''}</div>`).join('')||'<p class="muted">لا إجراءات مسجلة بعد</p>'}</div>`;
}
async function resolveReport(cid,rid,status,inStudio){
  const resolution=prompt('ملاحظة الحل (اختيارية)','تمت المراجعة');if(resolution===null)return;
 try{await post(`/api/reports/${rid}/resolve`,{status,resolution});toast('تم تحديث البلاغ');
    if(inStudio)openLeaderStudio(cid,'reports');else openModerationTools(cid);
 }catch(e){toast(e.message);}
}
/* Leaders / Curators pages (approved preview): white page, big avatar,
   name, level badge and role chip; «+ إضافة قائد/منسق» opens a member
   picker (promotion stays an accept/reject offer), tapping a row opens
   the white action sheet (view profile / transfer agency / remove). */
function studioRolePageHtml(c,d,kind){
  const members=d.members||[];
  const list=kind==='leader'
    ?members.filter(m=>['agent','leader'].includes(m.role))
      .sort((a,b)=>roleRank(b.role)-roleRank(a.role)||(b.rep||0)-(a.rep||0))
    :members.filter(m=>m.role==='curator').sort((a,b)=>(b.rep||0)-(a.rep||0));
  const canAdd=kind==='leader'?c.role==='agent':['agent','leader'].includes(c.role);
  const addBtn=canAdd?`<button class="studio-role-add" onclick="openStudioAddRole(${c.id},'${kind}')"><span class="plus">+</span>${kind==='leader'?L('إضافة قائد','Add Leader'):L('إضافة منسق','Add Curator')}</button>`:'';
  const row=m=>`<button class="studio-role-row" onclick="openStudioRoleSheet(${c.id},${m.id},'${kind}')">
    ${avatar(m,64,'',{noDot:true})}
    <span style="min-width:0"><span class="studio-role-name">${esc(memberDisplayName(m))}</span>
    ${m.pendingRoleOffer?`<span class="studio-role-pending">${L('عرض ترقية إلى ','Promotion offer to ')}${esc(roleLabel(m.pendingRoleOffer.role))}${L(' — بانتظار قبوله',' — awaiting acceptance')}</span>`:''}</span>
    ${lvBadge(m.level,22)}
    <span class="studio-role-chip ${kind==='curator'?'curator':''}">${kind==='leader'?L('قائد','Leader'):L('منسق','Curator')}</span>
    ${m.role==='agent'?`<span class="studio-role-chip agent">${L('الوكيل','Agent')}</span>`:''}
  </button>`;
  if(kind==='curator'&&!list.length){
    return `<div class="studio-role-page" style="padding-top:0">
      ${addBtn}
      <div style="border-top:1px solid #e8e8e8;margin:0 -18px"></div>
      <div class="studio-role-empty">
        <h3>${L('ما عندك منسقين بعد','You don\'t have any curators yet')}</h3>
        <p>${L('يساعد المنسقون في إدارة المجتمع ومراجعة المحتوى المخالف','Curators will help you run your Community by finding great content and removing off-topic posts')}</p>
      </div>
    </div>`;
  }
  return `<div class="studio-role-page">
    ${list.map(row).join('')}
    ${addBtn}
    ${!canAdd?`<p class="studio-role-note">${L('تعيين القادة وإزالتهم لوكيل المجتمع فقط.','Appointing and removing Leaders is for the Agent only.')}</p>`:''}
  </div>`;
}
function studioRoleHelp(kind){
  openSheet(`<div class="sheet-head"><b>${kind==='leader'?L('القادة','Leaders'):L('المنسقون','Curators')}</b>
    <button class="icon-btn" onclick="closeSheet()">${icon('x',18)}</button></div>
   <p style="line-height:1.9;margin:4px 2px">${kind==='leader'
     ?L('القادة يديرون المجتمع مع الوكيل. إضافة قائد ترسل للعضو عرض ترقية يطلع له أعلى المجتمع ويقبل أو يرفض، وإزالة القائد تنزّله لعضو فورًا. نقل الوكالة من ضغط القائد.','Leaders run the community with the Agent. Adding a Leader sends a promotion offer the member accepts or rejects at the top of the community; removing a Leader demotes them to Member instantly. Transfer agency from a Leader row.')
     :L('المنسقون يساعدون في إدارة المجتمع ومراجعة المحتوى المخالف، ولا يقدرون يكتمون أحدًا. إضافة منسق ترسل للعضو عرض ترقية يطلع له أعلى المجتمع ويقبل أو يرفض، وإزالة المنسق تنزّله لعضو فورًا.','Curators help run the community and review off-topic content, and cannot mute anyone. Adding a Curator sends a promotion offer the member accepts or rejects at the top of the community; removing a Curator demotes them to Member instantly.')}</p>
   <button class="sheet-item" onclick="closeSheet()">${L('تمام','Done')}</button>`);
}
function openStudioRoleSheet(cid,uid,kind){
  const d=studioData,c=d&&d.community,m=d&&(d.members||[]).find(x=>x.id===uid);
  if(!c||!m)return;
  const page=kind==='leader'?'leaders':'curators';
  const isAgent=c.role==='agent';
  const rows=[`<button class="role-action-row" onclick="closeSheet();openMemberProfile(${cid},${uid})">${L('عرض البروفايل','View Profile')}</button>`];
  if(kind==='leader'&&isAgent&&m.role!=='agent'&&m.id!==me.id)
    rows.push(`<button class="role-action-row" onclick="closeSheet();transferLeadership(${cid},${uid},'${esc(c.name).replace(/'/g,"\\'")}','agent','leaders')">${L('نقل الوكالة','Transfer Agent Status')}</button>`);
  if(kind==='curator'&&isAgent&&m.id!==me.id)
    rows.push(`<button class="role-action-row" onclick="closeSheet();studioRole(${cid},${uid},'leader','curators')">${L('ترقية لقائد','Promote to Leader')}</button>`);
  if(m.pendingRoleOffer&&(isAgent||m.pendingRoleOffer.role!=='leader'))
    rows.push(`<button class="role-action-row" onclick="closeSheet();cancelRoleOffer(${cid},${uid},'${page}')">${L('إلغاء عرض الترقية','Cancel promotion offer')}</button>`);
  if(kind==='leader'&&isAgent&&m.role==='leader'&&m.id!==me.id)
    rows.push(`<button class="role-action-row" onclick="closeSheet();studioRole(${cid},${uid},'member','leaders')">${L('إزالة القائد','Remove Leader')}</button>`);
  if(kind==='curator'&&['agent','leader'].includes(c.role)&&m.id!==me.id)
    rows.push(`<button class="role-action-row" onclick="closeSheet();studioRole(${cid},${uid},'member','curators')">${L('إزالة المنسق','Remove Curator')}</button>`);
  openSheet(`<div class="role-action-card">${rows.join('')}</div>
   <div class="role-action-card"><button class="role-action-row cancel" onclick="closeSheet()">${L('إلغاء','Cancel')}</button></div>`);
  $('#sheet').classList.add('role-action-sheet');
}
function openStudioAddRole(cid,kind){
  const d=studioData,c=d&&d.community;
  if(!c)return;
  const page=kind==='leader'?'leaders':'curators';
  const eligible=(d.members||[])
    .filter(m=>m.id!==me.id&&(kind==='leader'?['member','curator'].includes(m.role):m.role==='member'))
    .sort((a,b)=>roleRank(b.role)-roleRank(a.role)||(b.rep||0)-(a.rep||0));
  const row=m=>`<button class="role-add-row" data-add-role-row data-search="${esc((memberDisplayName(m)+' '+(m.username||'')).toLowerCase())}"
      ${m.pendingRoleOffer&&m.pendingRoleOffer.role===kind?'disabled style="opacity:.55"':''}
      onclick="closeSheet();studioRole(${cid},${m.id},'${kind}','${page}')">
    ${avatar(m,44,'',{noDot:true})}
    <span class="grow" style="min-width:0"><b>${esc(memberDisplayName(m))}</b>
    <span class="muted" style="display:block;font-size:calc(12px*var(--fs,1))">${esc(m.username||'')} • ${roleLabel(m.role)}${m.pendingRoleOffer?L(' • عرض ترقية معلّق',' • promotion offer pending'):''}</span></span>
    ${lvBadge(m.level,20)}
  </button>`;
  openSheet(`<div class="role-add-sheet-head"><div class="sheet-head" style="padding:0"><b>${kind==='leader'?L('إضافة قائد','Add Leader'):L('إضافة منسق','Add Curator')}</b>
    <button class="icon-btn" onclick="closeSheet()">${icon('x',18)}</button></div>
   <p class="muted" style="line-height:1.8;margin:6px 0 10px">${L('اختر عضوًا وبيوصله عرض ترقية أعلى المجتمع يقبله أو يرفضه، والدور ما يتغير إلا بعد قبوله.','Pick a member and they get a promotion offer at the top of the community to accept or reject; the role changes only after they accept.')}</p>
   <input type="search" placeholder="${L('ابحث بالاسم أو اسم المستخدم…','Search by name or username…')}" oninput="filterStudioAddRole(this.value)" style="margin:0"></div>
   <div>${eligible.map(row).join('')||`<p class="muted" style="text-align:center;padding:18px">${L('لا أعضاء متاحين للترقية حاليًا','No members available to promote right now')}</p>`}</div>
   <p id="studioAddRoleNone" class="muted hidden" style="text-align:center;padding:14px">${L('لا نتائج مطابقة','No matching results')}</p>`);
}
function filterStudioAddRole(q){
  q=String(q||'').trim().toLowerCase();let any=false;
  document.querySelectorAll('[data-add-role-row]').forEach(r=>{
    const show=!q||(r.dataset.search||'').includes(q);r.style.display=show?'':'none';if(show)any=true;});
  const none=document.getElementById('studioAddRoleNone');
  if(none)none.classList.toggle('hidden',any);
}
async function studioRole(cid,uid,role,returnTab='roles'){
 try{const r=await post(`/api/communities/${cid}/role`,{userId:uid,role});await refreshBoot();
  toast(r.offer?L('وصل عرض الترقية للعضو، بيطلع له أعلى المجتمع ويقبل أو يرفض','Promotion offer sent — it appears at the top of the community for them to accept or reject')
    :L('تم تحديث الدور وتطبيقه فورًا: ','Role updated and applied instantly: ')+roleLabel(role));
  openLeaderStudio(cid,returnTab);}
 catch(e){toast(e.message);}
}
async function cancelRoleOffer(cid,uid,returnTab='roles'){
 try{await post(`/api/communities/${cid}/role-offer`,{decision:'cancel',userId:uid});toast(L('أُلغي عرض الترقية','Promotion offer cancelled'));openLeaderStudio(cid,returnTab);}
 catch(e){toast(e.message);}
}
function filterStudioRoles(q){
  q=String(q||'').trim().toLowerCase();let any=false;
  document.querySelectorAll('[data-role-group]').forEach(g=>{let visible=0;
    g.querySelectorAll('[data-role-row]').forEach(r=>{const show=!q||(r.dataset.search||'').includes(q);r.style.display=show?'':'none';if(show)visible++;});
    const empty=g.querySelector('[data-role-empty]');if(empty)empty.style.display=q?'none':'';
    g.style.display=(!q||visible)?'':'none';if(visible)any=true;});
  const none=document.getElementById('studioRoleNoResults');if(none)none.style.display=(q&&!any)?'':'none';
}
async function moderateMember(cid,uid,action,inStudio=false){
  if(action==='warn')return openWarningStrike(cid,uid);
  if(action==='ban')return openBanConfirm(cid,uid);
  const needsReason=['warn','mute','kick','ban','hide-posts'].includes(action);
  const reason=needsReason?prompt('سبب الإجراء (إلزامي للكتم/الطرد/الحظر)','مخالفة قوانين المجتمع'):''; 
  if(reason===null)return;
 try{await post(`/api/communities/${cid}/moderate`,{action,userId:uid,reason,durationMinutes:60});toast('تم تنفيذ الإجراء');
    if(inStudio)openLeaderStudio(cid,'members');else openModerationTools(cid);
 }catch(e){toast(e.message);}
}
async function joinDecision(cid,rid,decision){
 try{await post(`/api/communities/${cid}/join-request`,{requestId:rid,decision});toast(decision==='approve'?'قُبل الطلب ':'رُفض الطلب');openLeaderStudio(cid,'members');}
 catch(e){toast(e.message);}
}
async function transferLeadership(cid,uid,communityName,kind='leader',returnTab='roles'){
  const confirm=prompt((kind==='agent'?L('لنقل وكالة المجتمع اكتب اسم المجتمع حرفيًا: ','To transfer the community agency, type the community name exactly: '):L('لنقل القيادة اكتب اسم المجتمع حرفيًا: ','To transfer leadership, type the community name exactly: '))+communityName,'');
  if(confirm===null)return;
 try{await post(`/api/communities/${cid}/transfer`,{userId:uid,confirm,kind});await refreshBoot();toast(L('وصل عرض الترقية للعضو، بيطلع له أعلى المجتمع ويقبل أو يرفض','Promotion offer sent — it appears at the top of the community for them to accept or reject'));openLeaderStudio(cid,returnTab);}
 catch(e){toast(e.message);}
}
async function studioCreateRoom(cid){
  try{await post(`/api/communities/${cid}/rooms`,{name:$('#stRoomName').value,description:$('#stRoomDesc').value});
  toast('انشئت الغرفة');openLeaderStudio(cid,'rooms');}catch(e){toast(e.message);}
}
async function renameRoom(rid,cid){
  const name=prompt('اسم الغرفة الجديد','');if(name===null)return;
  const description=prompt('وصف الغرفة','');if(description===null)return;
 try{await post(`/api/rooms/${rid}/update`,{name,description});toast('تم تحديث الغرفة');openLeaderStudio(cid,'rooms');}
 catch(e){toast(e.message);}
}
async function archiveRoom(rid,cid,archived){
 try{await post(`/api/rooms/${rid}/update`,{archived});toast('تم تحديث أرشفة الغرفة');openLeaderStudio(cid,'rooms');}
 catch(e){toast(e.message);}
}
async function deleteRoom(rid,cid){
  if(!confirm('حذف الغرفة ورسائلها نهائيًا؟'))return;
 try{await post(`/api/rooms/${rid}/delete`);toast('حُذفت الغرفة');openLeaderStudio(cid,'rooms');}
 catch(e){toast(e.message);}
}
async function studioPostAction(cid,pid,action){
  const reason=(action==='hide'||action==='delete')?prompt('سبب الإجراء','محتوى مخالف'):''; 
  if(reason===null)return;
 try{await post(`/api/posts/${pid}/${action}`,{reason});toast('تم تحديث المنشور');openLeaderStudio(cid,'content');}
 catch(e){toast(e.message);}
}
function lnCount(el,id,max){const n=document.getElementById(id);if(n)n.textContent=el.value.length+' / '+max;}
async function sendLeaderNotify(cid){
  const titleEl=$('#leaderNotifyTitle'),bodyEl=$('#leaderNotifyBody'),btn=$('#leaderNotifyBtn');
  const title=(titleEl?titleEl.value:'').trim().slice(0,60),text=(bodyEl?bodyEl.value:'').trim().slice(0,180);
  if(!title){toast(L('اكتب عنوان الإشعار أولًا','Write the notification title first'));return;}
  if(!confirm(L('إرسال هذا الإشعار لكل أعضاء المجتمع؟','Send this notification to all community members?')))return;
  if(btn)btn.disabled=true;
  try{const d=await post(`/api/communities/${cid}/notify-members`,{title,body:text});
    const extra=[];
    if(d.pushAccepted)extra.push(L('Push وصل '+d.pushAccepted+' جهاز','Push accepted by '+d.pushAccepted+' device(s)'));
    if(d.mutedSkipped)extra.push(L(d.mutedSkipped+' كاتم إشعارات المجتمع',d.mutedSkipped+' muted the community'));
    if(d.pushNoSubscription)extra.push(L(d.pushNoSubscription+' ما فعّل Push',d.pushNoSubscription+' without Push enabled'));
    if(d.pushCategoryOff)extra.push(L(d.pushCategoryOff+' موقف بقية التنبيهات',d.pushCategoryOff+' with Other notifications off'));
    if(d.pushFailed)extra.push(L('تعذر Push لـ'+d.pushFailed+' جهاز','Push failed for '+d.pushFailed+' device(s)'));
    toast(d.sent
      ?L('أُرسل البث إلى '+d.sent+' عضو ✓'+(extra.length?' — '+extra.join('، '):''),
         'Broadcast sent to '+d.sent+' members ✓'+(extra.length?' — '+extra.join(', '):''))
      :L('ما وصل لأحد: '+(extra.join('، ')||'لا أعضاء نشطين غيرك'),
         'Delivered to nobody: '+(extra.join(', ')||'no other active members')));
    if(titleEl){titleEl.value='';lnCount(titleEl,'leaderNotifyTitleCount',60);}
    if(bodyEl){bodyEl.value='';lnCount(bodyEl,'leaderNotifyBodyCount',180);}
  }catch(e){toast(e.message);}
  finally{if(btn)btn.disabled=false;}
}
async function sendAnnouncement(cid){
  try{await post(`/api/communities/${cid}/announcement`,{title:$('#annTitle').value,body:$('#annBody').value});
  toast('نُشر الإعلان ');openCommunity(cid,'trend');}catch(e){toast(e.message);}
}
async function archiveCommunity(cid,archived,communityName){
  const confirm=prompt('اكتب اسم المجتمع للتأكيد: '+communityName,'');if(confirm===null)return;
  try{const d=await post(`/api/communities/${cid}/archive`,{archived,confirm});await refreshBoot();
  if(archived)exitCommunityMode('communities','أُرشف المجتمع، رجعناك للعالمي');
  else{toast('أُلغيت الأرشفة ');openCommunity(cid);}}
 catch(e){toast(e.message);}
}
async function deleteCommunity(cid,communityName){
  const confirm=prompt('حذف نهائي! اكتب اسم المجتمع حرفيًا: '+communityName,'');if(confirm===null)return;
 try{await post(`/api/communities/${cid}/delete`,{confirm});await refreshBoot();exitCommunityMode('communities','حُذف المجتمع، رجعناك للعالمي');}
 catch(e){toast(e.message);}
}
async function openModerationTools(cid){
  clearTimers();
  try{modData=await api(`/api/communities/${cid}/moderation`);}
 catch(e){toast(e.message);return;}
  const d=modData,c=d.community;
  if(!validateCommunityAccess(c)){if(!isCommunityLocked())openCommunityInfo(cid);return;}
  curComm=c;recordCommunityScreen({type:'moderation',cid});syncGlobalNav();
  view.innerHTML=`<div style="padding:calc(12px + var(--sat)) 12px 80px">
    <div class="row"><button class="btn" onclick="navBack()">‹ رجوع</button><span class="grow"></span>
    ${['agent','leader'].includes(c.role)?`<button class="btn gold" onclick="openLeaderStudio(${c.id})">${rcmMark(22,true)} <span class="rcm-entry-name">${'RCM'}${rcmMark(18,true)}</span></button>`:''}</div>
    <h1 style="font-size:calc(19px*var(--fs,1));text-align:center;margin:16px 0 4px">${icon('shield',18)} أدوات الإشراف</h1>
    <p class="muted" style="text-align:center">${esc(c.name)} • بلاغات ومحتوى وأعضاء، بدون إعدادات هوية المجتمع</p>
    <h2 class="sec" style="margin-inline:0">البلاغات</h2>${reportsHtml(d.reports,c.id,false)}
    <h2 class="sec" style="margin-inline:0">محتوى مثبت/مميز/مخفي</h2>
    ${d.posts.map(p=>`<div class="card" style="margin:0 0 9px"><b>${esc(p.title||p.body.slice(0,60))}</b>
      <div class="muted" style="margin:5px 0">${p.pinned?icon('pin',14)+' مثبت ':''}${p.featured?icon('star',14)+' مميز ':''}${p.hidden?icon('eye-off',14)+' مخفي':''}</div>
      <div class="row" style="flex-wrap:wrap">
      <button class="btn" onclick="modPostAction(${c.id},${p.id},'pin')">${p.pinned?'إلغاء التثبيت':'تثبيت'}</button>
      <button class="btn" onclick="modPostAction(${c.id},${p.id},'feature')">${p.featured?'إلغاء التمييز':'تمييز'}</button>
      <button class="btn" onclick="modPostAction(${c.id},${p.id},'hide')">${p.hidden?'إظهار':'إخفاء'}</button>
      <button class="btn red" onclick="modPostAction(${c.id},${p.id},'delete')">حذف</button></div></div>`).join('')||'<p class="muted">لا محتوى إشرافي خاص</p>'}
    <h2 class="sec" style="margin-inline:0">أعضاء مكتومون/محظورون/محذّرون</h2>
    ${d.members.map(m=>`<div class="card" style="margin:0 0 9px"><div class="row">${avatar(m,40)}
      <span class="grow">${nameHtml(m,m.level)}<br><span class="muted">${m.status==='banned'?icon('ban',16)+' محظور':m.mutedUntil>Date.now()?icon('mic-off',16)+' مكتوم':'نشط'} • تحذيرات ${m.warnings||0} • ضربات ${m.strikes||0}</span></span></div>
      ${roleRank(m.role)<roleRank(c.role)?`<div class="row" style="flex-wrap:wrap;margin-top:9px">
      <button class="btn" onclick="moderateMember(${c.id},${m.id},'warn')">${L('تحذير','Warn')}</button>
      ${c.role!=='curator'?`<button class="btn" onclick="moderateMember(${c.id},${m.id},'mute')">${L('كتم ساعة','Mute 1h')}</button>
      <button class="btn" onclick="moderateMember(${c.id},${m.id},'unmute')">${L('فك كتم','Unmute')}</button>`:''}
      <button class="btn red" onclick="moderateMember(${c.id},${m.id},'kick')">${L('طرد','Kick')}</button></div>`:''}</div>`).join('')||`<p class="muted">${L('لا أعضاء بحالات إشرافية','No members with moderation status')}</p>`}
    <h2 class="sec" style="margin-inline:0">سجل الإجراءات</h2>${auditHtml(d.audit)}
    ${permissionsHtml(d.permissions)}
  </div>`;
  pageScrollTo(0);
}
async function modPostAction(cid,pid,action){
  const reason=(action==='hide'||action==='delete')?prompt('سبب الإجراء','محتوى مخالف'):''; 
  if(reason===null)return;
 try{await post(`/api/posts/${pid}/${action}`,{reason});toast('تم تحديث المنشور');openModerationTools(cid);}
 catch(e){toast(e.message);}
}


/* ===== Developer settings (owner account only) =====
   Entry is the gold drawer item inside a community, shown only when the
   server flags this account as the developer. Every tool re-checks on
   the server; other members never see the item or the page. */
let devData=null,devCid=null,devAcctFilter='all',devAcctQuery='',devSection=null,devStoreTab='frame';
window.__rcmChunk={openLeaderStudio,studioRole,openModerationTools};
