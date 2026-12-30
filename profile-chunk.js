/* Profile chunk: global/community profile editors, follow lists,
   blocked list, achievements, ranks, leaderboards. Loaded lazily
   by app.js on first open. gpe/pe state lives in app.js. */

function upeRow(iconName,color,label,sub,onclick,extra=''){
  return `<button type="button" class="upe-row${iconName?'':' no-ic'}" onclick="${onclick}">${iconName?`<span class="upe-ic" style="color:${color}">${icon(iconName,32,color)}</span>`:''}<span class="upe-label">${label}${sub?`<small>${sub}</small>`:''}</span>${extra||`<span class="upe-chev">${icon('chev',20,'#64748b')}</span>`}</button>`;
}
function upeBgSquare(v){
  const st=v?(v.startsWith('#')?`background:${esc(v)}`:`background-image:url("${esc(v)}")`):'';
  return `<span class="upe-sq" style="${st}"></span>`;
}
function upeMenu(scope,bioHtml=''){
  const d=upeState(scope).draft;
  const bg=scope==='global'?d.cover:d.bg;
  const gal=d.gallery||[];
  const thumb=gal.length?`<span class="upe-thumb" style="background-image:url("${esc(gal[0])}")"></span>`:'<span class="upe-thumb"></span>';
  const accent=/^#[0-9a-f]{6}$/i.test(d.accent||'')?d.accent:'#7c5cff';
  return `<div class="upe-menu">
   ${upeRow('palette','#1597e8',L('الخلفية','Background','Fondo'),L('(اختياري)','(Optional)','(Opcional)'),'upeOpen(\''+scope+'\',\'bg\')',upeBgSquare(bg))}
   <div class="upe-gap"></div>
   ${upeRow('palette','#8a90a3',L('لون التمييز','Accent Color','Color de acento'),accent.toLowerCase()==='#7c5cff'?L('الافتراضي','Default','Predeterminado'):accent,'upeOpen(\''+scope+'\',\'accent\')',`<span class="upe-sq" style="background:${accent}"></span>`)}
   <div class="upe-gap"></div>
   ${upeRow(null,'',L('شارات البروفايل','Profile badges','Insignias del perfil'),'','upeOpen(\''+scope+'\',\'badges\')')}
   <div class="upe-gap"></div>
   ${upeRow(null,'',L('بروفايلات محفوظة','Saved profiles','Perfiles guardados'),'','upeOpen(\''+scope+'\',\'saved\')')}
   <div class="upe-gap lg"></div>
   <button type="button" class="upe-row" onclick="upeOpen('${scope}','gallery')"><span class="upe-ic" style="color:#0369a1">${icon('camera',32,'#0369a1')}</span>${thumb}<span class="upe-label" style="text-align:end">${L('المعرض','Gallery','Galería')} (${gal.length})</span><span class="upe-chev" style="margin-inline-start:0">${icon('chev',20,'#64748b')}</span></button>
   <div class="upe-gap lg"></div>
   <div class="upe-bio-head">${L('النبذة','Bio','Bio')}</div>
   <div class="upe-bio-box">${bioHtml}</div>
   <div class="upe-gap"></div>
   ${upeRow('layers','#14b8a6',L('النبذة بالصور','Bio images','Imágenes de la bio'),'','upeOpen(\''+scope+'\',\'bioImages\')')}
   <div class="upe-gap"></div>
   ${upeRow('book','#8b5cf6',L('الخط','Font','Fuente'),profileFontName(d.font||'default'),'upeOpen(\''+scope+'\',\'font\')')}
   <div class="upe-gap"></div>
   ${upeRow('scroll','#e5484d',L('الألقاب','Titles','Títulos'),'','upeOpen(\''+scope+'\',\'titles\')')}
  </div>`;
}
function upeState(scope){return scope==='global'?gpe:pe;}
function upeSync(scope){if(scope==='global')gpeSync();else peSyncFromInputs();}
function upeRender(scope){if(scope==='global')renderGlobalProfileEditor();else renderProfileEditor();}
function upeSnapshot(scope){
  const d=upeState(scope).draft;
  return {name:scope==='global'?d.name:d.localName,bio:d.bio,title:d.title,avatar:d.avatar,
    cover:scope==='global'?d.cover:'',bg:scope==='global'?d.cover:d.bg,accent:d.accent,
    frame:d.frame,badges:[...(d.badges||[])],tint:false,donationCoinVisible:d.donationCoinVisible!==false,
    inviteCountVisible:d.inviteCountVisible===true,roleBadgeVisible:d.roleBadgeVisible!==false,plusLogoVisible:d.plusLogoVisible!==false,
    font:d.font||'default',bioImages:[...(d.bioImages||[])],gallery:[...(d.gallery||[])],
    note:{...(d.note||{text:'',color:'#ffffff'})}};
}
function upeApplySnapshot(scope,i){
  const st=upeState(scope),sv=(st.draft.savedProfiles||[])[i];if(!sv)return;
  const x=sv.snapshot||{},d=st.draft;
  if(scope==='global'){d.name=x.name||d.name;d.cover=x.cover||x.bg||'';}
  else{d.localName=x.name||'';d.bg=x.bg||x.cover||'';}
  d.bio=x.bio||'';d.title=x.title||'';d.avatar=x.avatar||'';d.accent=x.accent||d.accent;
  d.frame=x.frame||(scope==='global'?'none':'');d.badges=[...(x.badges||[])];d.tint=false;
  d.donationCoinVisible=x.donationCoinVisible!==false;d.inviteCountVisible=x.inviteCountVisible===true;
  d.roleBadgeVisible=x.roleBadgeVisible!==false;d.plusLogoVisible=x.plusLogoVisible!==false;d.font=x.font||'default';
  d.bioImages=[...(x.bioImages||[])];d.gallery=[...(x.gallery||[])];
  d.note={...(x.note||{text:'',color:'#ffffff'})};
  closeSheet();upeRender(scope);toast(L('انطبق البروفايل المحفوظ — احفظ للتثبيت','Saved profile applied — save to keep it','Perfil guardado aplicado — guarda para mantenerlo'));
}
function upeSaveCurrent(scope){
  upeSync(scope);const st=upeState(scope),d=st.draft;
  d.savedProfiles=d.savedProfiles||[];
  if(d.savedProfiles.length>=10){toast(L('الحد 10 بروفايلات محفوظة','Limit is 10 saved profiles','El límite es 10 perfiles guardados'));return;}
  const name=String((scope==='global'?d.name:(d.localName||me.name))||me.name||'').trim().slice(0,40);
  d.savedProfiles.push({id:'sp'+Date.now(),name,snapshot:upeSnapshot(scope),createdAt:Date.now()});
  upeOpen(scope,'saved');
}
function upeDeleteSaved(scope,i){const d=upeState(scope).draft;d.savedProfiles.splice(i,1);upeOpen(scope,'saved');}
async function upeAddImages(scope,field,input,max){
  const files=[...(input.files||[])];if(!files.length)return;upeSync(scope);
  const d=upeState(scope).draft;d[field]=d[field]||[];
  for(const f of files){
    if(d[field].length>=max){toast(L('وصلت الحد الأقصى','Limit reached','Límite alcanzado'));break;}
    try{d[field].push(await fileToDataUrl(f,700));}catch(e){toast(L('تعذر قراءة صورة','Could not read an image','No se pudo leer una imagen'));}
  }
  upeOpen(scope,field);
}
function upeRemoveImage(scope,field,i){upeState(scope).draft[field].splice(i,1);upeOpen(scope,field);}
function upeImagesSheet(scope,field,max,title){
  const d=upeState(scope).draft,arr=d[field]||[];
  return `<h3>${title}</h3><p class="upe-sheet-sub">${arr.length} / ${max}</p>
   <div class="upe-card pad"><div class="pe-gallery">${arr.map((g,i)=>`<span><img decoding="async" src="${esc(g)}" alt=""><button type="button" aria-label="${L('حذف','Delete','Eliminar')}" onclick="upeRemoveImage('${scope}','${field}',${i})">✕</button></span>`).join('')}
   ${arr.length<max?`<label class="pe-gal-add" aria-label="${L('إضافة صورة','Add image','Añadir imagen')}">＋<input type="file" accept="image/*" multiple class="hidden" onchange="upeAddImages('${scope}','${field}',this,${max})"></label>`:''}</div></div>
   <button class="btn primary" style="width:100%;margin-top:14px;justify-content:center" onclick="closeSheet();upeRender('${scope}')">${L('حفظ','Save','Guardar')}</button>`;
}
function upeBadgesSheet(scope){
  const st=upeState(scope),d=st.draft,isC=scope==='community';
  const role=isC?st.member.role:'';
  const hasRole=isC&&(['agent','leader','curator'].includes(role)||st.member.coordinatorHere||(st.member.coordinators||[]).length>0||st.member.supportTeam);
  const nm=isC?(d.localName||me.name):d.name;
  const previewUser={...me,name:nm,localName:isC?nm:'',avatar:d.avatar,accent:d.accent,accentLocal:d.accent,frame:d.frame,frameLocal:d.frame,plus:!!me.plus,plusLogoVisible:d.plusLogoVisible!==false,online:true};
  const chips=`<div class="upe-chip-preview">
    <div class="upe-preview-id">${avatar(previewUser,52,'',{noDot:true})}
      <span class="grow"><span class="upe-preview-name">${esc(nm)}${d.plusLogoVisible!==false&&me.plus?`<span style="width:25px;height:21px;display:inline-flex;flex:none">${plusMark()}</span>`:''}</span>
      <span class="upe-preview-user" dir="ltr">${esc(me.username||'')}</span></span></div>
    <div class="upe-preview-chips">
    ${d.donationCoinVisible?`<span class="badge-chip coin"><img decoding="async" src="${RIYAL_COIN}" alt="" style="width:18px;height:18px;border-radius:50%"> ${L('عملة','Coin','Moneda')}</span>`:''}
    ${d.inviteCountVisible?`<span class="badge-chip invites">${icon('users',16)} ${L('دعوات','Invites','Invitaciones')}</span>`:''}
    ${hasRole&&d.roleBadgeVisible?`<span class="badge-chip role">${esc(role==='agent'?L('وكيل','Agent','Agente'):role==='leader'?L('قائد','Leader','Líder'):role==='curator'?L('منسق','Curator','Curador'):st.member.coordinator||(st.member.coordinators||[])[0]||L('الدعم الفني','Support','Soporte'))}</span>`:''}
    ${(d.badges||[]).map(b=>`<span class="badge-chip sel">${icon('medal',16)} ${esc(achievementBadgeLabel(b))}</span>`).join('')}
    </div>
   </div>`;
  const sw=(key,ic,color,label,sub)=>`<div class="upe-sheet-row"><span class="upe-row-icon" style="color:${color}">${ic}</span><span class="grow"><b>${label}</b><br><span class="muted">${sub}</span></span>
    <label class="pe-switch"><input type="checkbox" ${d[key]?'checked':''} aria-label="${label}" onchange="upeState('${scope}').draft.${key}=this.checked;upeOpen('${scope}','badges')"><i></i></label></div>`;
  let ach='';
  if(isC){
    ach=`<div class="upe-ach-head"><b>${L('شارات الإنجاز','Achievement badges','Insignias de logros')}</b><span>${L('حتى 3','up to 3','hasta 3')}</span></div>
    <div class="upe-ach-grid">${st.badgeOptions.length?st.badgeOptions.map(b=>`<button type="button" class="badge-chip ${d.badges.includes(b.label)?'sel':''}" onclick="peToggleBadge(${jsArg(b.label)});upeOpen('community','badges')">${badgeIcon(b.icon)} ${esc(achievementBadgeLabel(b))}</button>`).join('')
      :`<p class="muted">${L('لا شارات مفتوحة بعد','No badges unlocked yet','Aún no hay insignias')}</p>`}
    ${d.badges.filter(b=>!st.badgeOptions.some(x=>x.label===b)).map(b=>`<button type="button" class="badge-chip sel" onclick="peToggleBadge(${jsArg(b)});upeOpen('community','badges')">${icon('medal',16)} ${esc(achievementBadgeLabel(b))} ✕</button>`).join('')}</div>`;
  }
  return `<h3>${L('شارات البروفايل','Profile badges','Insignias del perfil')}</h3>
   <p class="upe-sheet-sub">${L('اختر وش يظهر بجانب اسمك','Choose what shows next to your name','Elige qué se muestra junto a tu nombre')}</p>${chips}
   <div class="upe-card">
   ${sw('donationCoinVisible',`<img decoding="async" src="${RIYAL_COIN}" alt="" style="width:32px;height:32px;border-radius:50%;object-fit:cover">`,'#2563eb',L('عملة التبرع','Donation coin','Moneda de donación'),L('إظهار عملة الريال في بروفايلك','Show the riyal coin on your profile','Muestra la moneda en tu perfil'))}
   ${sw('inviteCountVisible',icon('users',20),'#10b981',L('عدد الدعوات','Invite count','Número de invitaciones'),L('إظهار عدد من انضموا بدعوتك','Show how many joined via your invites','Muestra cuántos se unieron por ti'))}
   ${hasRole?sw('roleBadgeVisible',icon('crown',32,'#7c3aed'),'#7c3aed',L('شارة الدور','Role badge','Insignia de rol'),L('إظهار شريحة دورك بجانب اسمك','Show your role chip next to your name','Muestra tu rol junto a tu nombre')):''}
   ${me.plus?sw('plusLogoVisible',`<span style="width:34px;height:28px;display:inline-flex;flex:none">${plusMark()}</span>`,'#f59e0b',L('لوقو العضوية','Membership logo','Logo de membresía'),L('إخفاء اللوقو الذهبي بجانب اسمك','Hide the gold logo next to your name','Oculta el logo dorado junto a tu nombre')):''}
   </div>
   ${ach}
   <button class="btn primary" style="width:100%;margin-top:18px;justify-content:center" onclick="closeSheet();upeRender('${scope}')">${L('حفظ','Save','Guardar')}</button>`;
}
function upeBarStyle(bg,accent){
  const lum=hex=>{const n=parseInt(hex.slice(1),16);return (0.299*(n>>16)+0.587*((n>>8)&255)+0.114*(n&255))/255;};
  if(bg&&bg.startsWith('#')&&/^#[0-9a-f]{6}$/i.test(bg))return `background:${bg};color:${lum(bg)>0.62?'#171a2e':'#fff'}`;
  if(bg)return `background-image:linear-gradient(rgba(10,8,30,.38),rgba(10,8,30,.38)),url("${esc(bg)}");color:#fff`;
  const ac=/^#[0-9a-f]{6}$/i.test(accent||'')?accent:'#eef0f7';
  return `background:${ac};color:${lum(ac)>0.62?'#171a2e':'#fff'}`;
}
function upeSavedBar(scope,sv,i){
  const x=sv.snapshot||{};
  const nm=x.name||sv.name||'';
  const sub=sv.name&&sv.name!==nm?sv.name:'';
  const av={...me,name:nm,localName:nm,avatar:x.avatar||'',accent:x.accent||'#7c5cff',accentLocal:x.accent||'#7c5cff',frame:x.frame||'',frameLocal:x.frame||'',plusLogoVisible:x.plusLogoVisible!==false,online:true};
  return `<div class="upe-saved-bar" style="${upeBarStyle(x.bg||x.cover||'',x.accent)}">${avatar(av,48,'',{noDot:true})}
    <span class="grow" style="min-width:0"><span class="upe-saved-name">${esc(nm)}</span>${sub?`<br><span class="upe-saved-sub">${esc(sub)}</span>`:''}</span>
    <button class="btn" onclick="upeApplySnapshot('${scope}',${i})">${L('تطبيق','Apply','Aplicar')}</button>
    <button class="btn red" onclick="upeDeleteSaved('${scope}',${i})">${L('حذف','Delete','Eliminar')}</button></div>`;
}
function upeOpen(scope,section){
  upeSync(scope);const st=upeState(scope),d=st.draft,isC=scope==='community';
  let html='';
  if(section==='frame'){
    html=`<h3>${L('اختيار الإطار','Choose frame','Elegir marco')}</h3>${isC?peItemPicker('frame','frame',L('إطارك في هذا المجتمع','Your frame here','Tu marco aquí')):gpeFramePicker()}
     <button class="btn" style="width:100%;margin-top:12px;justify-content:center" onclick="closeSheet();upeRender('${scope}')">${L('تم','Done','Listo')}</button>`;
  }else if(section==='bg'){
    const cur=isC?d.bg:d.cover;
    html=`<h3>${L('الخلفية','Background','Fondo')}</h3><div class="upe-card pad"><div class="row" style="gap:8px;flex-wrap:wrap">
     <label class="btn">${icon('image',18)} ${L('صورة','Image','Imagen')}<input type="file" accept="image/*" class="hidden" onchange="upeSetBg('${scope}',this)"></label>
     <label class="btn">${icon('camera',18)} ${L('كاميرا','Camera','Cámara')}<input type="file" accept="image/*" capture="environment" class="hidden" onchange="upeSetBg('${scope}',this)"></label>
     <span class="row" style="gap:6px"><input type="color" id="upe-bgcolor" value="${cur&&cur.startsWith('#')?esc(cur):'#3b2a7a'}" style="width:48px;height:38px;padding:2px;margin:0">
     <button class="btn" onclick="upeSetBgColor('${scope}')">${L('لون','Color','Color')}</button></span>
     ${cur?`<button class="btn red" onclick="upeClearBg('${scope}')">${L('حذف','Remove','Quitar')}</button>`:''}</div></div>`;
  }else if(section==='accent'){
    html=`<h3>${L('لون التمييز','Accent color','Color de acento')}</h3>
     <div class="upe-card pad"><div class="row"><span class="grow"><b style="color:${esc(displayNameColorValue(d.accent))}">${esc(isC?(d.localName||me.name):d.name)}</b></span>
     <input type="color" value="${esc(d.accent)}" style="width:64px;height:42px;padding:2px;margin:0" oninput="upeState('${scope}').draft.accent=this.value" onchange="upeOpen('${scope}','accent')"></div></div>
     <button class="btn primary" style="width:100%;margin-top:14px;justify-content:center" onclick="closeSheet();upeRender('${scope}')">${L('حفظ','Save','Guardar')}</button>`;
  }else if(section==='badges'){html=upeBadgesSheet(scope);
  }else if(section==='saved'){
    const arr=d.savedProfiles||[];
    const curBg=isC?d.bg:d.cover;
    html=`<h3>${L('بروفايلات محفوظة','Saved profiles','Perfiles guardados')}</h3>
     ${arr.length?arr.map((sv,i)=>upeSavedBar(scope,sv,i)).join('')
      :`<div class="upe-card"><p class="muted" style="padding:14px 0">${L('لا نسخ محفوظة بعد','No saved versions yet','Aún no hay versiones guardadas')}</p></div>`}
     <button class="btn" style="width:100%;margin-top:14px;justify-content:center;min-height:52px;font-weight:900;${upeBarStyle(curBg,d.accent)}" onclick="upeSaveCurrent('${scope}')">${L('حفظ الشكل الحالي','Save current look','Guardar aspecto actual')}</button>`;
  }else if(section==='gallery'){html=upeImagesSheet(scope,'gallery',9,L('المعرض','Gallery','Galería'));
  }else if(section==='bioImages'){html=upeImagesSheet(scope,'bioImages',6,L('النبذة بالصور','Bio images','Imágenes de la bio'));
  }else if(section==='font'){
    html=`<h3>${L('خط البروفايل','Profile font','Fuente del perfil')}</h3><div class="upe-card">`+PROFILE_FONTS.map(([id,ar,en,es])=>
     `<button type="button" class="upe-font-opt ${(d.font||'default')===id?'sel':''}" style="${profileFontCss(id)}" onclick="upeState('${scope}').draft.font='${id}';upeOpen('${scope}','font')"><span class="grow">${L(ar,en,es)}</span><span>${esc(isC?(d.localName||me.name):d.name)}</span></button>`).join('')
     +`</div><button class="btn primary" style="width:100%;margin-top:14px;justify-content:center" onclick="closeSheet();upeRender('${scope}')">${L('حفظ','Save','Guardar')}</button>`;
  }else if(section==='titles'){
    if(isC&&['agent','leader','curator'].includes(st.member.role)){
      closeSheet();openEditTitles(st.cid,me.id,true);return;
    }
    html=`<h3>${L('الألقاب','Titles','Títulos')}</h3><div class="upe-card pad">
     ${isC&&st.member.titles&&st.member.titles.length?profileTitlesHtml(st.member.titles,false):`<p class="muted" style="text-align:center;padding:10px 0">${L('لا يوجد لديك ألقاب','You have no titles','No tienes títulos')}</p>`}
     ${peField(L('اللقب','Title','Título'),`<input id="upe-title" maxlength="60" value="${esc(d.title)}" oninput="upeState('${scope}').draft.title=this.value">`,'','upe-title')}
     ${isC?`<p class="muted">${L('الألقاب الملونة حتى 20 يضبطها إشراف المجتمع','Colored titles (up to 20) are set by community moderation','Los títulos de colores (hasta 20) los pone la moderación')}</p>`:''}</div>
     <button class="btn primary" style="width:100%;margin-top:14px;justify-content:center" onclick="closeSheet();upeRender('${scope}')">${L('حفظ','Save','Guardar')}</button>`;
  }else if(section==='note'){html=upeNoteSheet(scope);
  }
  openSheet(html,'upe-sheet');
}
async function upeSetBg(scope,input){
  const f=input.files&&input.files[0];if(!f)return;
  try{const v=await fileToDataUrl(f,1600);const d=upeState(scope).draft;if(scope==='global')d.cover=v;else d.bg=v;closeSheet();upeRender(scope);}
  catch(e){toast(L('تعذر قراءة الصورة','Could not read the image','No se pudo leer la imagen'));}
}
function upeSetBgColor(scope){const v=$('#upe-bgcolor').value;const d=upeState(scope).draft;if(scope==='global')d.cover=v;else d.bg=v;closeSheet();upeRender(scope);}
function upeClearBg(scope){const d=upeState(scope).draft;if(scope==='global')d.cover='';else d.bg='';closeSheet();upeRender(scope);}
function upeNoteSheet(scope){
  const d=upeState(scope).draft;
  return `<h3>${L('النوت','Note','Nota')}</h3><div class="upe-card pad">
   ${peField(L('نص النوت','Note text','Texto de la nota'),`<input id="upe-noteText" maxlength="60" value="${esc(d.note.text||'')}" oninput="upeState('${scope}').draft.note.text=this.value">`,'','upe-noteText')}
   <label class="pe-label">${L('لون النوت','Note color','Color de la nota')}</label>
   <div class="row" style="flex-wrap:wrap;gap:8px">${['#ffffff','#fde68a','#fbcfe8','#bbf7d0','#bfdbfe','#ddd6fe','#fecaca','#111827'].map(cl=>`<button type="button" aria-label="${cl}" onclick="upeState('${scope}').draft.note.color='${cl}';upeOpen('${scope}','note')" style="width:34px;height:34px;border-radius:50%;background:${cl};border:${d.note.color===cl?'3px solid #2ea6ff':'2px solid #00000022'}"></button>`).join('')}
    <input type="color" value="${esc(d.note.color||'#ffffff')}" style="width:48px;height:38px;padding:2px;margin:0" oninput="upeState('${scope}').draft.note.color=this.value"></div>
   <button class="btn primary" style="width:100%;margin-top:14px;justify-content:center" onclick="closeSheet();upeRender('${scope}')">${L('حفظ','Save','Guardar')}</button></div>`;
}
async function openBlockedList(){
  let blocked=[];
  try{blocked=(await api('/api/profile/privacy')).blocked||[];}catch(e){toast(e.message);return;}
  openSheet(`<h3>${L('المحظورون','Blocked','Bloqueados')}</h3>
   ${blocked.length?blocked.map(u=>`<div class="mrow">${avatar(u,36)}<span class="grow">${nameTextHtml(u,u.name)}<br><span class="muted">${esc(u.username)}</span></span><button class="btn green" onclick="unblockFromList(${u.id})">${L('إلغاء الحظر','Unblock','Desbloquear')}</button></div>`).join(''):`<p class="muted">${L('ما حظرت أحدًا','You have not blocked anyone','No has bloqueado a nadie')}</p>`}
   <button class="sheet-item" onclick="closeSheet()">${L('إغلاق','Close','Cerrar')}</button>`,null,true);
}
async function unblockFromList(uid){
  try{await post(`/api/users/${uid}/block`,{blocked:false});
    if(typeof globalProfileBlocked!=='undefined')globalProfileBlocked[uid]=false;
    toast(L('تم إلغاء الحظر','User unblocked','Usuario desbloqueado'));openBlockedList();}
  catch(e){toast(e.message);}
}

async function openGlobalProfileEditor(focusId=''){
  if(isCommunityLocked())return guardGlobalNavigation();
  clearTimers();
  await ensureCatalog('store');
  const d=await api('/api/users/'+me.id);const gp=d.globalProfile||{};
  if(d.user){me.username=d.user.username;me.frame=d.user.frame||'';me.owned=d.user.owned||me.owned;me.plus=!!d.user.plus;me.plusLogoVisible=d.user.plusLogoVisible!==false;}
  gpe={draft:{name:gp.name||me.name,username:String(me.username||'').replace(/^@/,''),frame:me.frame||'none',
    avatar:gp.avatar||'',accent:gp.accent||'#7c5cff',bio:gp.bio||'',title:gp.title||'',
    cover:gp.cover||'',music:(gp.profileSong&&gp.profileSong.title)||gp.music||'',donationCoinVisible:gp.donationCoinVisible!==false,inviteCountVisible:gp.inviteCountVisible===true,plusLogoVisible:me.plusLogoVisible!==false,font:gp.font||'default',bioImages:[...(gp.bioImages||[])],gallery:[...(gp.gallery||[])],savedProfiles:JSON.parse(JSON.stringify(gp.savedProfiles||[])),tint:false,note:{...(gp.note||{text:'',color:'#ffffff'})},badges:[],roleBadgeVisible:true},
    saving:false,usernameStatus:'',usernameState:''};
  renderGlobalProfileEditor();
  if(focusId==='note'){focusId=null;}
  if(focusId){const el=document.getElementById(focusId);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>el.focus({preventScroll:true}),350);}}
}
let gpeUsernameTimer=null;
function gpeCheckUsername(){
  if(!gpe)return;gpeSync();
  const raw=String(gpe.draft.username||'').trim().replace(/^@+/,'').toLowerCase();
  const st=$('#gpe-username-status');
  const set=(cls,msg)=>{gpe.usernameState=cls;gpe.usernameStatus=msg;if(st){st.className='gpe-user-status '+cls;st.textContent=msg;}};
  clearTimeout(gpeUsernameTimer);
  if(!/^[a-z0-9_]{3,24}$/.test(raw)){set('bad',L('3-24 حرفًا إنجليزيًا صغيرًا أو رقمًا أو _','3-24 lowercase letters, numbers or _'));return;}
  if('@'+raw===String(me.username||'').toLowerCase()){set('ok',L('هذا يوزرك الأساسي الحالي','This is your current main username'));return;}
  set('',L('جارٍ فحص التوفر…','Checking availability…'));
  gpeUsernameTimer=setTimeout(async()=>{
    try{
      const r=await api('/api/profile/username-available?username='+encodeURIComponent(raw));
      if(!gpe||String(gpe.draft.username||'').trim().replace(/^@+/,'').toLowerCase()!==raw)return;
      if(r.mine)set('ok',L('هذا يوزرك الأساسي الحالي','This is your current main username'));
      else if(r.available)set('ok','@'+raw+' '+L('متاح','is available'));
      else set('bad','@'+raw+' '+L('مستخدم من قبل، جرّب غيره','is taken, try another'));
    }catch(e){set('bad',e.message);}
  },400);
}
function gpePickFrame(id){if(!gpe)return;gpeSync();gpe.draft.frame=id;renderGlobalProfileEditor();if($('#sheetWrap').classList.contains('open'))upeOpen('global','frame');}
function gpeFramePicker(){
  const d=gpe.draft,cur=d.frame||'none';
  const owned=(boot&&boot.store||[]).filter(i=>i.kind==='frame'&&(me.owned||[]).includes(i.id)&&(!i.plus||me.plus));
  const cell=(id,name,inner)=>`<button type="button" class="pe-pick ${cur===id?'sel':''}" aria-pressed="${cur===id}" onclick="gpePickFrame('${id}')">
    ${cur===id?`<span class="pick-check" aria-hidden="true">${icon('check',16)}</span>`:''}${inner}<span>${esc(name)}</span></button>`;
  return `<label class="pe-label">${L('إطار البروفايل العالمي','Global profile frame')}</label><div class="pe-picks">
    ${cell('none',L('بدون إطار','No frame','Sin marco'),avatar({...me,avatar:d.avatar,frame:'',frameLocal:'none'},44,'margin:0 auto'))}
    ${owned.map(i=>cell(i.id,storeItemName(i),avatar({...me,avatar:d.avatar,frame:i.id,frameLocal:i.id,plus:true,plusLogoVisible:true},44,(i.img||i.trial)?'margin:14px auto':'margin:0 auto',{frame:true,noDot:true}))).join('')}
    <button type="button" class="pe-pick" style="border:1.5px dashed #ffffff44" title="${L('إطارات المتجر','Store frames')}" aria-label="${L('إطارات المتجر','Store frames')}" onclick="gpeSync();storeCid=null;storeTab='Frames';renderStore(null)">${icon('store',30)}<span>${L('إطارات المتجر','Store frames')}</span></button>
  </div>`;
}
function gpeSync(){
  if(!gpe)return;const d=gpe.draft,get=id=>{const el=$('#'+id);return el?el.value:undefined;};
  const map={'gpe-name':'name','gpe-username':'username','gpe-bio':'bio','gpe-title':'title','gpe-accent':'accent'};
  for(const[id,key]of Object.entries(map)){const v=get(id);if(v!==undefined)d[key]=v;}
  const dc=$('#gpe-donationCoin');if(dc)d.donationCoinVisible=dc.checked;
}
function renderGlobalProfileEditor(){
  if(!gpe)return;recordScreen({type:'globalEditor'});const d=gpe.draft;
  const u={...me,name:d.name,avatar:d.avatar,accent:d.accent,online:true,frame:d.frame==='none'?'':d.frame,frameLocal:d.frame,plusLogoVisible:d.plusLogoVisible!==false};
  const coverStyle=d.cover?(d.cover.startsWith('#')?`background:${esc(d.cover)}`:`background-image:url(${d.cover});background-size:cover;background-position:center`):'';
  view.innerHTML=`<div class="upe-page">
    <div class="upe-head"><button class="btn primary" onclick="gpeSave()" ${gpe.saving?'disabled':''}>${gpe.saving?L('جارٍ الحفظ…','Saving…','Guardando…'):L('حفظ','Save','Guardar')}</button>
      <h2 class="grow" style="font-size:calc(16px*var(--fs,1));text-align:center">${L('تعديل البروفايل','Edit profile','Editar perfil')}</h2>
      <button class="icon-btn" aria-label="${L('رجوع','Back','Volver')}" onclick="gpeCancel()">›</button></div>
    <div class="upe-cover" style="${coverStyle}"></div>
    <div class="upe-top">
      <span style="position:relative;display:inline-block"><button type="button" class="pe-avatar-btn" title="${L('تغيير صورة البروفايل','Change profile picture','Cambiar foto')}" aria-label="${L('تغيير صورة البروفايل','Change profile picture','Cambiar foto')}" onclick="gpeChooseAvatar()">${avatar(u,92,'',{noDot:true})}</button></span>
      <div class="gp-name" style="${profileFontCss(d.font)}"><span style="color:${esc(displayNameColorValue(d.accent))}">${esc(d.name)}</span>${nameBadge({...me,role:null,coordinators:[],coordinator:'',supportTeam:false,plusLogoVisible:d.plusLogoVisible!==false,frame:d.frame==='none'?'':d.frame,frameLocal:d.frame},null,true)}</div>
      <div class="gp-username" dir="ltr" id="gpe-username-preview">@${esc(String(d.username||'').replace(/^@/,''))}</div>
      <button type="button" class="upe-frame-btn" onclick="upeOpen('global','frame')">${L('اختيار الإطار','Choose frame','Elegir marco')}</button>
    </div>
    ${peField(L('الاسم','Name','Nombre'),`<input id="gpe-name" maxlength="40" value="${esc(d.name)}" style="${profileFontCss(d.font)}">`,'','gpe-name')}
    ${peField(L('اسم المستخدم الأساسي','Main username','Nombre de usuario'),`<div class="gpe-username"><span>@</span><input id="gpe-username" dir="ltr" maxlength="24" value="${esc(String(d.username||'').replace(/^@/,''))}" oninput="gpeSync();gpeCheckUsername();const pv=document.getElementById('gpe-username-preview');if(pv)pv.textContent='@'+this.value.replace(/^@+/,'')"></div>`,'','gpe-username')}
    <div id="gpe-username-status" class="gpe-user-status ${esc(gpe.usernameState||'')}">${esc(gpe.usernameStatus||'')}</div>
    <div class="pe-note">${icon('home',18)} ${L('بروفايلك العالمي المستقل — ما يغيّر بروفايلك داخل أي مجتمع.','Your independent global profile — it does not change any community profile.','Tu perfil global independiente.')}</div>
    ${upeMenu('global',`<textarea id="gpe-bio" rows="4" maxlength="500" style="${profileFontCss(d.font)}" placeholder="${L('عرّف بنفسك هنا…','Introduce yourself here…','Preséntate aquí…')}">${esc(d.bio)}</textarea><div class="upe-bio-count" id="gpe-bio-count">${(d.bio||'').length}/500</div>`)}
  </div>`;
  for(const id of['gpe-name','gpe-bio']){const el=$('#'+id);if(el)el.oninput=()=>{gpeSync();const c=$('#gpe-bio-count');if(c&&id==='gpe-bio')c.textContent=el.value.length+'/500';};}
}
function gpeCancel(){gpe=null;return navBackInternal(()=>openGlobalProfile(me.id));}
function gpeChooseAvatar(){
  if(!gpe)return;gpeSync();
  openSheet(`<h3>${L('صورة البروفايل العالمي','Global profile picture')}</h3><div class="upe-card pad"><div class="row" style="gap:8px;flex-wrap:wrap">
   <label class="btn">${icon('image',18)} ${L('من الاستديو','From gallery')}<input type="file" accept="image/*" class="hidden" onchange="gpeSetAvatar(this)"></label>
   <label class="btn">${icon('camera',18)} ${L('الكاميرا','Camera')}<input type="file" accept="image/*" capture="environment" class="hidden" onchange="gpeSetAvatar(this)"></label>
   ${gpe.draft.avatar?`<button class="btn red" onclick="gpe.draft.avatar='';closeSheet();renderGlobalProfileEditor()">${L('إزالة الصورة الحالية','Remove current picture')}</button>`:''}
   <button class="btn" onclick="closeSheet()">${L('إلغاء','Cancel')}</button></div></div>`,'upe-sheet');
}
async function gpeSetAvatar(input){
  const f=input.files&&input.files[0];if(!f||!gpe)return;
  try{gpe.draft.avatar=await avatarFileToDataUrl(f);closeSheet();renderGlobalProfileEditor();}
  catch(e){toast(L('تعذر قراءة الصورة','Could not read the image'));}
}
async function gpeSetCover(input){
  const f=input.files&&input.files[0];if(!f||!gpe)return;gpeSync();
  try{gpe.draft.cover=await fileToDataUrl(f,1600);renderGlobalProfileEditor();}
  catch(e){toast(L('تعذر قراءة الصورة','Could not read the image'));}
}
async function gpeSave(){
  if(!gpe||gpe.saving)return;gpeSync();
  if(gpe.draft.name.trim().length<2){toast(L('الاسم قصير','Name is too short'));return;}
  const username=String(gpe.draft.username||'').trim().replace(/^@+/,'').toLowerCase();
  if(!/^[a-z0-9_]{3,24}$/.test(username)){toast(L('اسم المستخدم الأساسي: 3-24 حرفًا إنجليزيًا صغيرًا أو رقمًا أو _','Main username: 3-24 lowercase letters, numbers or _'));const el=$('#gpe-username');if(el)el.focus();return;}
  if(gpe.usernameState==='bad'&&'@'+username!==String(me.username||'').toLowerCase()){toast(gpe.usernameStatus||L('اسم المستخدم غير متاح','Username unavailable'));return;}
  gpe.saving=true;renderGlobalProfileEditor();
  try{
    const r=await post('/api/profile',{name:gpe.draft.name.trim(),username,frame:gpe.draft.frame||'none',
      bio:gpe.draft.bio,title:gpe.draft.title,
      accent:gpe.draft.accent,avatar:gpe.draft.avatar,cover:gpe.draft.cover,
      donationCoinVisible:gpe.draft.donationCoinVisible,inviteCountVisible:gpe.draft.inviteCountVisible,plusLogoVisible:gpe.draft.plusLogoVisible,font:gpe.draft.font,bioImages:gpe.draft.bioImages,gallery:gpe.draft.gallery,savedProfiles:gpe.draft.savedProfiles,tint:false,note:gpe.draft.note});
    if(r.user)me={...me,...r.user};
    if(r.globalProfile)me.globalProfile=r.globalProfile;
    gpe=null;navReplaceNext=true;toast(L('انحفظ بروفايلك العالمي','Global profile saved'));openGlobalProfile(me.id);
  }catch(e){gpe.saving=false;renderGlobalProfileEditor();toast(e.message);}
}

async function openFollowList(uid,tab='followers',cid=null){
  if(isCommunityLocked())cid=lockedCommunityId;
  followListState={uid,tab:tab==='following'?'following':'followers',cid:cid||null,query:'',data:null,loading:true,error:''};
  renderFollowListSheet();
  try{
    const d=await api(`/api/users/${uid}/follows${cid?`?communityId=${cid}`:''}`);
    if(!followListState||followListState.uid!==uid)return;
    followListState.data=d;followListState.loading=false;
    syncFollowStats(uid,d.counts);
    renderFollowListSheet();
  }catch(e){
    if(!followListState||followListState.uid!==uid)return;
    followListState.loading=false;followListState.error=e.message;
    renderFollowListSheet();
  }
}
function followListTab(tab){
  if(!followListState)return;
  followListState.tab=tab;
  renderFollowListSheet();
}
function followListSearch(value){
  if(!followListState)return;
  followListState.query=value;
  const box=document.querySelector('#followListRows');
  if(box)box.innerHTML=followRowsHtml();
}
function followRowsHtml(){
  const st=followListState;if(!st)return '';
  if(st.loading)return '<div class="follow-empty">جارٍ التحميل…</div>';
  if(st.error)return `<div class="follow-empty">${esc(st.error)}<br><button class="btn primary" style="margin-top:10px" onclick="openFollowList(${st.uid},'${st.tab}',${st.cid||'null'})">إعادة المحاولة</button></div>`;
  const rows=(st.data||{})[st.tab]||[];
  if(!rows.length)return `<div class="follow-empty">${st.tab==='followers'?L('لا متابِعين بعد','No followers yet'):L('لا يتابع أحدًا بعد','Not following anyone yet')}</div>`;
  return rows.map(u=>{
    const nm=memberDisplayName(u);
    let col=u.accentLocal||u.accent||u.color||'#111';
    if(['#fff','#ffffff','white','#7c5cff','#7c3aed','#cfc9f5'].includes(String(col).toLowerCase()))col='#111';
    return `<div class="follow-row" role="button" tabindex="0" aria-label="${esc(nm)}"
      onclick="openFollowProfile(${u.id},${u.isMember?'true':'false'})"
      onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openFollowProfile(${u.id},${u.isMember?'true':'false'})}">
      ${avatar(u,58)}
      <b style="color:${esc(col)};${styleCss(u.nameStyle)};${effectCss(u.effect)}">${nameTextHtml(u,nm)}${nameBadge(u)}${lvBadge(u.level,24)}</b>
    </div>`;
  }).join('');
}
function renderFollowListSheet(){
  const st=followListState;if(!st)return;
  closeSheet();
  const title=st.tab==='followers'?L('المتابِعون','Followers','Seguidores'):L('المتابَعون','Following','Siguiendo');
  const headBg=st.cid&&curComm&&curComm.id===st.cid?commThemeDark(curComm):'var(--at-primary,#4a0e24)';
  view.innerHTML=`<div class="follow-page">
    <div class="follow-page-head" style="background:${headBg}">
      <button type="button" class="follow-page-back" aria-label="${L('رجوع','Back')}" onclick="followListState=null;navBack()">‹</button>
      <h2>${title}</h2><span style="width:42px;flex:none"></span>
    </div>
    <div id="followListRows">${followRowsHtml()}</div>
  </div>`;
  pageScrollTo(0);
}
async function toggleFollowFromList(uid,btn){
  const st=followListState;if(!st)return;
  btn.disabled=true;
  try{
    await toggleFollow(uid,st.cid);
    const d=await api(`/api/users/${st.uid}/follows${st.cid?`?communityId=${st.cid}`:''}`);
    if(!followListState||followListState.uid!==st.uid)return;
    st.data=d;
    syncFollowStats(st.uid,d.counts);
    renderFollowListSheet();
  }catch(e){toast(e.message);btn.disabled=false;}
}
function openFollowProfile(uid,isMember){
  const cid=(followListState&&followListState.cid)||(isCommunityLocked()?lockedCommunityId:null);
  closeSheet();followListState=null;
  if(cid&&isMember)return openMemberProfile(cid,uid);
  if(cid)return openChatProfile(uid,cid);
  return openGlobalProfile(uid);
}

const peDirty=()=>pe&&JSON.stringify(pe.draft)!==JSON.stringify(pe.initial);
function peField(label,input,hint,errId){
  return `<label class="pe-label">${label}</label>${input}
   <div class="pe-hint"><span>${hint||''}</span><span id="${errId||''}-count"></span></div>
   <div class="pe-err" id="${errId||''}-err"></div>`;
}
async function chooseCommunityProfileToEdit(tabName='basics'){
  await refreshBoot();
  const joined=((boot.myCommunities&&boot.myCommunities.length)?boot.myCommunities:(boot.communities||[]).filter(c=>c.joined)).filter(c=>c.joined&&!c.archived);
  if(!joined.length){toast(L('انضم لمجتمع أولًا — تحرير البروفايل داخل كل مجتمع فقط','Join a community first — profile editing is inside each community only','Únete primero a una comunidad: el perfil se edita dentro de cada comunidad','Entre em uma comunidade primeiro — o perfil é editado dentro de cada comunidade','Сначала вступите в сообщество — профиль редактируется внутри каждого сообщества'));return;}
  if(joined.length===1)return openProfileEditor('community',joined[0].id,tabName);
  openSheet(`<h3>اختر المجتمع</h3><p class="muted" style="margin-bottom:8px">تحرير البروفايل داخل كل مجتمع فقط، ولكل مجتمع بروفايله الخاص.</p>
    ${joined.map(c=>`<button class="sheet-item" onclick="closeSheet();openProfileEditor('community',${c.id},'${tabName}')">${esc(commDisplayName(c))}</button>`).join('')}
    <button class="sheet-item" onclick="closeSheet()">إلغاء</button>`,null,true);
}
async function openProfileEditor(scope,cid=null,tabName='basics',focusId=''){
  if(isCommunityLocked())cid=lockedCommunityId;
  if(!cid)return chooseCommunityProfileToEdit(tabName);
  clearTimers();await refreshBoot();await ensureCatalog('store');
  if(isCommunityLocked()&&!checkLockedMembershipFromBoot())return;
  let privacy={blocked:[]};
  try{privacy=await api('/api/profile/privacy');}catch(e){}
  const d=await api('/api/communities/'+cid),community=d.community;commData=d;
  if(!validateCommunityAccess(community)){if(!isCommunityLocked())openCommunityInfo(cid);return;}
  curComm=community;syncGlobalNav();
  const member=d.members.find(x=>x.id===me.id);
  if(!member){toast(L('انضم للمجتمع أولًا','Join the community first','Únete primero a la comunidad','Entre na comunidade primeiro','Сначала вступите в сообщество'));return openCommunity(cid);}
  let badgeOptions=[];
  try{const a=await api(`/api/communities/${cid}/achievements`);badgeOptions=a.badges.filter(b=>b.unlocked);}catch(e){}
  const draft={
    localName:(member.profileReset&&member.localName==='عضو مخالف')?'':(member.localName||''),bio:member.bioLocal||'',title:member.titleLocal||'',music:(member.profileSong&&member.profileSong.title)||member.musicLocal||'',
    avatar:member.avatar||'',note:{...(member.noteLocal||{text:'',color:'#ffffff'})},bg:member.bgLocal||'',
    accent:member.accentLocal||me.accent||'#7c5cff',frame:member.frameLocal||'',
    badges:[...(member.badgesLocal||[])],tint:false,donationCoinVisible:member.donationCoinVisible!==false,inviteCountVisible:member.inviteCountVisible===true,roleBadgeVisible:member.roleBadgeVisible!==false,plusLogoVisible:member.plusLogoVisible!==false,font:member.fontLocal||'default',bioImages:[...(member.bioImagesLocal||[])],gallery:[...(member.galleryLocal||member.gallery||[])],savedProfiles:JSON.parse(JSON.stringify(member.savedProfilesLocal||[])),notifyMuted:!!community.notifyMuted
  };
  pe={scope:'community',cid,community,member,badgeOptions,privacy,tab:tabName,draft,
    initial:JSON.parse(JSON.stringify(draft)),saving:false,errors:{}};
  renderProfileEditor();
  if(tabName==='note'){upeOpen('community','note');return;}
  if(focusId){const el=document.getElementById(focusId);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>el.focus({preventScroll:true}),350);}}
}
function pePreviewUser(){
  const d=pe.draft;
  return {...me,avatar:d.avatar,localName:d.localName||(pe.member.profileReset?L('عضو مخالف','Violating Member'):me.name),profileReset:!!pe.member.profileReset&&!d.localName,accent:d.accent,accentLocal:d.accent,
    frame:'',frameLocal:d.frame,online:true,roleBadgeVisible:d.roleBadgeVisible,plusLogoVisible:d.plusLogoVisible!==false,
    roleBadgeColors:pe.member.roleBadgeColors};
}
function pePreview(){
  const d=pe.draft,u=pePreviewUser();
  return `<div class="pe-preview" style="${profileCoverStyle(d.bg,'')}">
    <div style="position:relative;display:inline-block">${noteBubble(d.note,'')}<button type="button" class="pe-avatar-btn" title="تغيير صورة البروفايل" aria-label="تغيير صورة البروفايل" onclick="peChooseAvatar()">${avatar(u,108,'margin:0 auto',{noDot:true})}</button></div>
    <div style="font-size:calc(16px*var(--fs,1));margin-top:7px">${nameHtml(u,null,pe.member.role)}</div>
    <div class="muted">${esc(me.username)}${d.title?' • '+esc(d.title):''}</div>
    ${d.bio?`<p style="font-size:calc(12px*var(--fs,1));line-height:1.7;margin:7px 10px 0">${esc(d.bio)}</p>`:''}
    ${d.music?`<div class="muted" style="margin-top:5px">${icon('music',18)} ${esc(d.music)}</div>`:''}
    ${d.badges.length?`<div style="margin-top:7px">${d.badges.map(b=>`<span class="badge-chip">${icon('medal',18)} ${esc(achievementBadgeLabel(b))}</span>`).join('')}</div>`:''}
    <div class="muted" style="margin-top:7px">${L('السمعة (الشعبية) REP:','Reputation (popularity) REP:','Reputación (popularidad) REP:','Reputação (popularidade) REP:','Репутация (популярность) REP:')} <b style="color:#fff">${pe.member.rep}</b></div>
    <div style="margin-top:9px;display:flex;align-items:center;justify-content:center;gap:8px;min-height:40px">${d.donationCoinVisible?`<img decoding="async" src="${RIYAL_COIN}" alt="" style="width:40px;height:40px;border-radius:50%;object-fit:cover;filter:drop-shadow(0 6px 14px #ff9f1a66)"><span style="font-size:calc(12px*var(--fs,1));font-weight:800">${L('عملة التبرع ظاهرة في بروفايلك','Donation coin shown on your profile')}</span>`:`<span class="muted" style="font-size:calc(12px*var(--fs,1))">${L('عملة التبرع مخفية في هذا المجتمع','Donation coin hidden in this community')}</span>`}</div>
  </div>`;
}
function peItemPicker(field,kind,label){
  const items=(boot.store||[]).filter(i=>i.kind===kind&&(me.owned||[]).includes(i.id)&&(!i.plus||me.plus)),cur=pe.draft[field];
  const cell=(id,name,inner)=>`<button type="button" class="pe-pick ${cur===id?'sel':''}" aria-pressed="${cur===id}" onclick="pePickItem('${field}','${id}',true)">
    ${cur===id?`<span class="pick-check" aria-hidden="true">${icon('check',16)}</span>`:''}${inner}<span>${esc(name)}</span>${cur===id?'':`<small>${id==='none'?L('إزالة الإطار','Remove frame','Quitar marco'):L('مملوك','Owned','Tuyo')}</small>`}</button>`;
  return `<label class="pe-label">${label}</label><div class="pe-picks">
    ${cell('none',L('بدون إطار','No frame','Sin marco'),icon('ban',24))}
    ${items.map(i=>cell(i.id,storeItemName(i),avatar({...pePreviewUser(),frame:i.id,frameLocal:i.id,plus:true,plusLogoVisible:true},44,i.img?'margin:11px auto':'margin:0 auto',{frame:true,noDot:true}))).join('')}
    <button type="button" class="pe-pick" style="border:1.5px dashed #ffffff44" title="${L('إطارات المتجر','Store frames')}" aria-label="${L('إطارات المتجر','Store frames')}" onclick="peSyncFromInputs();storeTab='Frames';openCommunityStore(pe.cid)">${icon('store',30)}<span>${L('إطارات المتجر','Store frames')}</span></button>
  </div>`;
}
async function pePickItem(field,id,owned){
  if(id&&!owned){
    if(!confirm(L('هذا العنصر غير مملوك. تشتريه الحين؟ تغييراتك غير المحفوظة بتبقى، وتجهيزه هنا لهذا المجتمع.','You do not own this item. Buy it now? Your unsaved changes will stay, and equipping it here is for this community.','No tienes este artículo. ¿Comprarlo ahora? Tus cambios sin guardar se mantendrán y equiparlo aquí es para esta comunidad.','Você não tem este item. Comprar agora? Suas alterações não salvas ficarão, e equipá-lo aqui é para esta comunidade.','У вас нет этого предмета. Купить сейчас? Несохранённые изменения останутся, а экипировка здесь — для этого сообщества.')))return;
    try{const d=await post('/api/store/buy',{itemId:id});me=d.user;toast(L('تم الشراء','Purchased','Comprado','Comprado','Куплено'));}
    catch(e){toast(e.message);return;}
  }
  pe.draft[field]=id;renderProfileEditor();if(field==='frame'&&$('#sheetWrap').classList.contains('open'))upeOpen('community','frame');
}
function renderProfileEditor(){
  if(!pe)return;recordScreen({type:'profileEditor',cid:pe.cid,tab:pe.tab});
  const d=pe.draft,u=pePreviewUser();
  const coverStyle=profileCoverStyle(d.bg,'');
  view.innerHTML=`<div class="upe-page">
    <div class="upe-head"><button class="btn primary" id="pe-save" onclick="peSave()" ${pe.saving?'disabled':''}>${pe.saving?L('جارٍ الحفظ…','Saving…','Guardando…'):L('حفظ','Save','Guardar')}</button>
      <h2 class="grow" style="font-size:calc(16px*var(--fs,1));text-align:center">${L('تعديل البروفايل','Edit profile','Editar perfil')}</h2>
      <button class="icon-btn" aria-label="${L('رجوع','Back','Volver')}" onclick="peCancel()">›</button></div>
    <div class="upe-cover" style="${coverStyle}"></div>
    <div class="upe-top">
      <div style="position:relative;display:inline-block">${noteBubble(d.note,"upeOpen('community','note')")}<button type="button" class="pe-avatar-btn" title="${L('تغيير صورة البروفايل','Change profile picture','Cambiar foto')}" aria-label="${L('تغيير صورة البروفايل','Change profile picture','Cambiar foto')}" onclick="peChooseAvatar()">${avatar(u,92,'',{noDot:true})}</button></div>
      <div class="gp-name" style="${profileFontCss(d.font)}">${nameHtml(u,null,pe.member.role)}</div>
      <div class="gp-username" dir="ltr">${esc(me.username)}</div>
      <button type="button" class="upe-frame-btn" onclick="upeOpen('community','frame')">${L('اختيار الإطار','Choose frame','Elegir marco')}</button>
    </div>
    ${peField(L('الاسم','Name','Nombre'),`<input id="pe-localName" maxlength="40" value="${esc(d.localName)}" style="${profileFontCss(d.font)}" placeholder="${pe.member.profileReset?L('اكتب اسمك الجديد','Write your new name','Escribe tu nuevo nombre'):L('اتركه فاضي لاستخدام اسم حسابك','Leave empty to use your account name','Vacío usa tu nombre de cuenta')}">`,L('خاص بهذا المجتمع فقط','Only in this community','Solo en esta comunidad'),'pe-localName')}
    <div class="pe-note">${icon('home',18)} ${L('بروفايلك داخل','Your profile in','Tu perfil en')} <b>${esc(pe.community.name)}</b> ${L('فقط — ما يغيّر بروفايلك العالمي.','only — it does not change your global profile.','solo.')}</div>
    ${upeMenu('community',`<textarea id="pe-bio" rows="4" maxlength="500" style="${profileFontCss(d.font)}" placeholder="${L('عرّف بنفسك هنا…','Introduce yourself here…','Preséntate aquí…')}">${esc(d.bio)}</textarea><div class="upe-bio-count" id="pe-bio-count">${(d.bio||'').length}/500</div><div class="pe-err" id="pe-bio-err"></div>`)}
    <div class="muted" id="pe-dirty" style="margin-top:12px;text-align:center">${peDirty()?L('● تغييرات غير محفوظة','● Unsaved changes','● Cambios sin guardar'):L('لا تغييرات','No changes','Sin cambios')}</div>
  </div>`;
  peBindInputs();peShowErrors();
}
function peSyncFromInputs(){
  if(!pe)return;const d=pe.draft,get=id=>{const el=$('#'+id);return el?el.value:undefined;};
  const map={'pe-localName':'localName','pe-bio':'bio','pe-title':'title','pe-accent':'accent'};
  for(const[id,key]of Object.entries(map)){const v=get(id);if(v!==undefined)d[key]=v;}
  const nt=get('pe-noteText');if(nt!==undefined)d.note.text=nt;
  const nc=get('pe-noteColor');if(nc!==undefined)d.note.color=nc;
  const dc=$('#pe-donationCoin');if(dc)d.donationCoinVisible=dc.checked;const ic=$('#pe-inviteCount');if(ic)d.inviteCountVisible=ic.checked;
  const rb=$('#pe-roleBadge');if(rb)d.roleBadgeVisible=rb.checked;
}
function peValidate(){
  const d=pe.draft,errors={};
  if(d.localName&&d.localName.trim().length<2)errors.localName='الاسم داخل المجتمع قصير';
  if((d.bio||'').length>500)errors.bio='النبذة أطول من 500 حرف';
  if(d.badges.length>3)errors.badges='اختر 3 شارات كحد أقصى';
  pe.errors=errors;return errors;
}
function peShowErrors(){
  const map={localName:'pe-localName',bio:'pe-bio',title:'pe-title',badges:'pe-badges',frame:'pe-badges',bg:'pe-localName',accent:'pe-localName'};
  for(const[field,msg]of Object.entries(pe.errors||{})){const el=$('#'+(map[field]||'pe-localName')+'-err');if(el)el.textContent=msg;}
}
function peBindInputs(){
  const limits={'pe-localName':40,'pe-bio':500,'pe-title':60,'pe-noteText':60};
  for(const[id,max]of Object.entries(limits)){
    const el=$('#'+id);if(!el)continue;
    const count=()=>{const c=$('#'+id+'-count');if(c)c.textContent=el.value.length+'/'+max;};
    count();
    el.oninput=()=>{peSyncFromInputs();peValidate();count();
      const pv=$('#pe-preview');if(pv)pv.innerHTML=pePreview();
      const dirty=$('#pe-dirty');if(dirty)dirty.textContent=peDirty()?'● تغييرات غير محفوظة':'لا تغييرات';
      document.querySelectorAll('.pe-err').forEach(x=>x.textContent='');peShowErrors();};
  }
  for(const id of['pe-accent','pe-noteColor','pe-donationCoin','pe-inviteCount','pe-roleBadge']){
    const el=$('#'+id);if(el)el.oninput=el.onchange=()=>{peSyncFromInputs();const pv=$('#pe-preview');if(pv)pv.innerHTML=pePreview();
      const dirty=$('#pe-dirty');if(dirty)dirty.textContent=peDirty()?'● تغييرات غير محفوظة':'لا تغييرات';};
  }
}
function peSetTab(t){peSyncFromInputs();pe.tab=t;renderProfileEditor();}
function peCancel(){
  peSyncFromInputs();
  if(peDirty()&&!confirm(L('عندك تغييرات غير محفوظة. تلغي وترجع بدون حفظ؟','You have unsaved changes. Discard and go back without saving?','Tienes cambios sin guardar. ¿Descartar y volver sin guardar?','Você tem alterações não salvas. Descartar e voltar sem salvar?','Есть несохранённые изменения. Отбросить и вернуться без сохранения?')))return;
  const cid=pe.cid;pe=null;return navBackInternal(()=>openMemberProfile(cid,me.id));
}
function peChooseAvatar(){
  if(!pe)return;peSyncFromInputs();
  openSheet(`<h3>صورة البروفايل</h3><div class="upe-card pad"><div class="row" style="gap:8px;flex-wrap:wrap">
   <label class="btn">${icon('image',18)} من الاستديو<input type="file" accept="image/*" class="hidden" onchange="peSetAvatar(this)"></label>
   <label class="btn">${icon('camera',18)} الكاميرا<input type="file" accept="image/*" capture="environment" class="hidden" onchange="peSetAvatar(this)"></label>
   ${pe.draft.avatar?`<button class="btn red" onclick="peRemoveAvatar()">إزالة الصورة الحالية</button>`:''}
   <button class="btn" onclick="closeSheet()">إلغاء</button></div></div>`,'upe-sheet');
}
async function peSetAvatar(input){
  const f=input.files&&input.files[0];if(!f||!pe)return;
  try{pe.draft.avatar=await avatarFileToDataUrl(f);closeSheet();renderProfileEditor();}
  catch(e){toast(L('تعذر قراءة الصورة','Could not read the image','No se pudo leer la imagen','Não foi possível ler a imagem','Не удалось прочитать изображение'));}
}
function peRemoveAvatar(){if(!pe)return;pe.draft.avatar='';closeSheet();renderProfileEditor();}
async function peSetImage(field,input,max){
  const f=input.files[0];if(!f)return;peSyncFromInputs();
  pe.draft[field]=await fileToDataUrl(f,max);renderProfileEditor();
}
function peSetBgColor(){peSyncFromInputs();pe.draft.bg=$('#pe-bgcolor').value;renderProfileEditor();}
function peClearBg(){peSyncFromInputs();pe.draft.bg='';renderProfileEditor();}
function peToggleBadge(label){peSyncFromInputs();
  const i=pe.draft.badges.indexOf(label);
  if(i>=0)pe.draft.badges.splice(i,1);
  else if(pe.draft.badges.length<3)pe.draft.badges.push(label);
  else{pe.errors={badges:'اختر 3 شارات كحد أقصى'};renderProfileEditor();return;}
  renderProfileEditor();}
async function peToggleNotify(){
  peSyncFromInputs();
  try{const d=await post(`/api/communities/${pe.cid}/notify-mute`,{});pe.draft.notifyMuted=d.notifyMuted;pe.initial.notifyMuted=d.notifyMuted;renderProfileEditor();}
  catch(e){toast(e.message);}
}
async function peUnblock(uid){
  peSyncFromInputs();
  try{await post(`/api/users/${uid}/block`,{blocked:false});pe.privacy.blocked=pe.privacy.blocked.filter(u=>u.id!==uid);toast(L('أُلغي الحظر','Block removed','Bloqueo eliminado','Bloqueio removido','Блокировка снята'));renderProfileEditor();}
  catch(e){toast(e.message);}
}
async function peSave(){
  if(!pe||pe.saving)return;
  peSyncFromInputs();
  const errors=peValidate();
  if(Object.keys(errors).length){if(errors.localName||errors.bio)pe.tab='basics';renderProfileEditor();toast(L('راجع الحقول المعلّمة','Check the highlighted fields','Revisa los campos marcados','Verifique os campos destacados','Проверьте выделенные поля'));return;}
  const d=pe.draft,cid=pe.cid;pe.saving=true;renderProfileEditor();
  try{
    const r=await post(`/api/communities/${cid}/member-profile`,{
      localName:d.localName.trim(),bio:d.bio,title:d.title,avatar:d.avatar,note:d.note,bg:d.bg,accent:d.accent,
      frame:d.frame,badges:d.badges,tint:false,donationCoinVisible:d.donationCoinVisible,inviteCountVisible:d.inviteCountVisible,plusLogoVisible:d.plusLogoVisible,font:d.font,bioImages:d.bioImages,gallery:d.gallery,savedProfiles:d.savedProfiles,
      ...((['agent','leader','curator'].includes(pe.member.role)||pe.member.coordinatorHere||(pe.member.coordinators||[]).length>0||pe.member.supportTeam)?{roleBadgeVisible:d.roleBadgeVisible}:{})});
    me=r.user;pe=null;navReplaceNext=true;toast(L('انحفظ بروفايلك في هذا المجتمع','Your profile was saved in this community','Tu perfil se guardó en esta comunidad','Seu perfil foi salvo nesta comunidade','Профиль сохранён в этом сообществе'));openMemberProfile(cid,me.id);
  }catch(e){
    pe.saving=false;pe.errors=e.field?{[e.field]:e.message}:{};
    if(e.field==='localName'||e.field==='bio')pe.tab='basics';
    renderProfileEditor();toast(e.message);
  }
}
/* Legacy entry points: community profile editing helpers. The global profile has its own editor (openGlobalProfileEditor). */
function openGlobalEdit(){openGlobalProfileEditor();}
function openMoreOptions(cid){openProfileEditor('community',cid);}
function openFrames(cid){if(cid)openProfileEditor('community',cid,'look');else chooseCommunityProfileToEdit('look');}
function openBadges(cid){openProfileEditor('community',cid,'look');}
async function editMyNote(){chooseCommunityProfileToEdit('note');}
async function editMemberNote(cid){openProfileEditor('community',cid,'note');}
async function openAchievements(cid,uid=me.id){
  clearTimers();
  const d=await api(`/api/communities/${cid}/achievements?userId=${uid}`);
  const comm=await api('/api/communities/'+cid);const c=comm.community;
  if(!validateCommunityAccess(c)){if(!isCommunityLocked())openCommunityInfo(cid);return;}
  curComm=c;recordCommunityScreen({type:'achievements',cid,uid});syncGlobalNav();
  const days=[...Array(98)].map((_,i)=>new Date(new Date(sectionDayKey(communitySectionKey(c))+'T12:00:00Z').getTime()-(97-i)*864e5).toISOString().slice(0,10));
  const checked=new Set(d.checkins);
  const pct=d.level>=20?100:Math.min(100,(d.rep-d.prevRep)/Math.max(1,d.nextRep-d.prevRep)*100);
  view.innerHTML=`
  <div class="${c.saudi?'sadu':''}" style="min-height:100vh;${c.saudi?'':`background:linear-gradient(180deg,${commThemeColor(c)},${commThemeDark(c)})`};padding:calc(12px + var(--sat)) 12px 12px">
   <div class="row"><button class="icon-btn" onclick="navBack()">‹</button>
   <h2 class="grow" style="text-align:center;font-size:calc(16px*var(--fs,1))">${L('الإنجازات','Achievements','Logros')}</h2><span style="width:30px"></span></div>
   <div style="text-align:center;margin-top:18px">
     <div style="display:flex;justify-content:center;margin:0 auto">${lvBadge(d.level,104)}</div>
     <div style="font-size:calc(16px*var(--fs,1));margin-top:9px">${L('المستوى '+d.level,'Level '+d.level,'Nivel '+d.level)}</div>
     <div class="repbar"><div class="fillb" style="width:${pct}%"></div><span class="lt"><span>${L('الشعبية','Popularity','Popularidad')}</span><bdi dir="ltr">${d.rep.toLocaleString('en-US')} / ${d.nextRep.toLocaleString('en-US')} REP</bdi></span></div>
     <p class="muted" style="color:#ffffffcc;line-height:1.7;margin:8px 4px 0">${d.isMe?L('التفاعل يرفع شعبيتك ومستواك وترتيبك.','Activity raises your popularity, level and rank.','La actividad sube tu popularidad, nivel y rango.'):L('التفاعل يرفع شعبية العضو ومستواه وترتيبه.','Activity raises this member’s popularity, level and rank.','La actividad sube la popularidad, el nivel y el rango de este miembro.')}</p>
     <button onclick="openRanks(${cid},${d.level},${uid})" style="text-decoration:underline;margin-top:9px;font-size:calc(13px*var(--fs,1))">${L('كل الرتب','See All Ranks','Todos los rangos')}</button>
   </div>
   <hr style="border-color:#ffffff33;margin:20px 0">
   <h3 style="text-align:center;font-size:calc(15px*var(--fs,1))">${L('نشاط تسجيل الحضور','Check-In Activity','Actividad de registro')}</h3>
   <div class="check-grid">${days.map(day=>`<i class="${checked.has(day)?'on':''}" title="${day}"></i>`).join('')}</div>
   <p class="muted" style="display:flex;align-items:center;justify-content:center;gap:6px;text-align:center">${icon('flame',18)}<span>${L('سلسلة الحضور:','Check-in streak:','Racha de registro:')}</span><bdi>${d.streak}</bdi><span>${L('يوم',d.streak===1?'day':'days',d.streak===1?'día':'días')}</span></p>
   <h3 style="text-align:center;font-size:calc(15px*var(--fs,1));margin-top:22px">${L('عرض الشارات','Badge showcase','Insignias')}</h3>
   <p class="muted" style="text-align:center;color:#ffffffbb">${d.isMe?L('اختر حتى 3 شارات لعرضها في بروفايلك','Pick up to 3 badges to show on your profile','Elige hasta 3 insignias para tu perfil'):L('الشارات المعروضة في هذا البروفايل','Badges shown on this profile','Insignias de este perfil')}</p>
   <div style="text-align:center;margin-top:10px">${d.badges.map(b=>
   `<button class="badge-chip ${b.unlocked?'':'locked'} ${(d.selected||[]).includes(b.label)?'sel':''}" onclick="${d.isMe&&b.unlocked?`openBadges(${cid})`:`toast('${b.unlocked?L('شارة مفتوحة','Badge unlocked','Insignia desbloqueada'):L('هذا الإنجاز مقفل بعد','This achievement is still locked','Este logro aún está bloqueado')}')`}">${badgeIcon(b.icon)} ${esc(achievementBadgeLabel(b))}</button>`).join('')}</div>
   ${peakBadgesHtml(d.peakBadges)}
   <h3 style="text-align:center;font-size:calc(15px*var(--fs,1));margin-top:26px">${d.isMe?L('إحصاءاتي','My Stats','Mis estadísticas'):L('الإحصاءات','Stats','Estadísticas')}</h3>
   <p class="muted" style="text-align:center;color:#ffffffbb">${L('تتحدث الأرقام بتأخير بسيط','Numbers refresh with a short delay','Las cifras se actualizan con un breve retraso')}</p>
   ${d.isMe?`   <div class="stat-circle" style="border-color:#12d67c"><b data-minutes24 data-cid="${cid}">${d.stats.minutes24}</b><span>${L('دقيقة','Minutes','Minutos')}</span><span class="muted" style="color:#ffffffbb">${L('آخر 24 ساعة','Last 24 Hours','Últimas 24 horas')}</span></div>
   <div class="stat-circle" style="border-color:#19b6ff"><b data-minutes7 data-cid="${cid}">${d.stats.minutes7}</b><span>${L('دقيقة','Minutes','Minutos')}</span><span class="muted" style="color:#ffffffbb">${L('آخر 7 أيام','Last 7 Days','Últimos 7 días')}</span></div>`:``}
   <div class="stat-circle" style="border-color:#f5d90a"><b>${d.stats.posts}</b><span>${L('منشور','Posts Created','Publicaciones')}</span><span class="muted" style="color:#ffffffbb">${L('كل الوقت','All Time','Total')}</span></div>
   <p class="muted" style="text-align:center;color:#ffffffcc">${L('دقائق التفاعل كل الوقت في هذا المجتمع:','Total active minutes in this community:','Minutos activos totales en esta comunidad:')} <bdi><b data-minutes-all data-cid="${cid}">${d.stats.minutesAll||0}</b></bdi></p>
   ${repRulesHtml(d.repRules,d.repDailyCap)}
   <h3 style="text-align:center;font-size:calc(15px*var(--fs,1));margin-top:20px">${L('آخر نقاط الشعبية','Latest popularity points','Últimos puntos de popularidad')}</h3>
   <div class="card" style="background:#00000044">${(d.ledger||[]).map(e=>`<div class="row" style="padding:7px 0;border-bottom:1px solid #ffffff14">
     <span class="grow">${esc(repRuleText(d.repRules.find(r=>r.key===e.reason)||{key:e.reason,label:e.reason,note:''})[0])}<br><span class="muted">${new Date(e.createdAt).toLocaleString(locale())}</span></span>
     <b dir="ltr" style="white-space:nowrap;color:${e.points>=0?'#22c55e':'#ff8a8a'}">${e.points>0?'+':''}${e.points} REP</b></div>`).join('')||`<p class="muted">${L('لا نقاط مسجلة بعد','No points recorded yet','Aún no hay puntos')}</p>`}</div>
  </div>`;
  pageScrollTo(0);
}
function openRanks(cid,myLevel,uid=me.id){
  if(isCommunityLocked()&&lockedCommunityId!==cid){guardGlobalNavigation();return openCommunity(lockedCommunityId,commTab||'trend',true);}
  recordScreen({type:'ranks',cid,uid,level:myLevel});
  view.innerHTML=`
  <div style="padding:calc(12px + var(--sat)) 0 12px">
   <div class="row" style="padding:0 12px"><button class="icon-btn" onclick="navBack()">‹</button>
   <h2 class="grow" style="text-align:center;font-size:calc(16px*var(--fs,1))">${L('كل الرتب','All Ranks','Todos los rangos')}</h2><span style="width:30px"></span></div>
   <div style="margin-top:12px">${REP_LEVELS.map((rep,i)=>{const l=i+1;return `
     <div class="rank-row" style="${l===myLevel?'background:#2ea6ff22':''}">
       <div style="width:64px;display:flex;align-items:center;justify-content:center;flex:none">${lvBadge(l,62)}</div>
       <div class="grow"><b style="font-size:calc(15px*var(--fs,1))">${L('المستوى '+l,'Level '+l,'Nivel '+l)}</b>
       <div class="muted"><bdi dir="ltr">${l===1?'&lt;5':rep.toLocaleString('en-US')} REP</bdi> ${L('نقطة شعبية','popularity points','puntos de popularidad')}</div></div>
       ${l===myLevel?`<span class="chip on">${uid===me.id?L('أنت هنا','You are here','Estás aquí'):L('المستوى الحالي','Current level','Nivel actual')}</span>`:''}
     </div>`;}).join('')}</div>
  </div>`;
  pageScrollTo(0);
}

let _lbSwipeDir=0;
function lbGo(cid,tab){
  const order=['active24','active7','streaks','quizzes','fame'];
  _lbSwipeDir=Math.sign(order.indexOf(tab)-order.indexOf(lbTab));
  lbTab=tab;return openLeaderboards(cid);
}
function bindLeaderboardSwipe(cid,keys){
  const tabsEl=document.querySelector('.lb-tabs');
  const active=tabsEl&&tabsEl.querySelector('.lb-tab.on');
  if(tabsEl&&active)tabsEl.scrollTo({left:active.offsetLeft-(tabsEl.clientWidth-active.offsetWidth)/2,behavior:'smooth'});
  const body=document.getElementById('lbBody');
  if(!body)return;
  if(_lbSwipeDir){
    body.classList.add(_lbSwipeDir>0
      ?(lang==='ar'?'comm-slide-from-left':'comm-slide-from-right')
      :(lang==='ar'?'comm-slide-from-right':'comm-slide-from-left'));
    _lbSwipeDir=0;
  }
  let sx=0,sy=0,st=0,tracking=false;
  body.addEventListener('touchstart',e=>{
    if(e.touches.length!==1||e.target.closest('input,textarea,select,video')){tracking=false;return;}
    sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now();tracking=true;
  },{passive:true});
  body.addEventListener('touchend',e=>{
    if(!tracking)return;tracking=false;
    const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(Date.now()-st>800||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.6)return;
    const i=keys.indexOf(lbTab);if(i<0)return;
    const next=(lang==='ar'?dx>0:dx<0)?i+1:i-1;
    if(next<0||next>=keys.length)return;
    lbGo(cid,keys[next]);
  },{passive:true});
}
let lbTab='active24';
let lbExpandedGroups=new Set(),lbGen=0,lbTimer=null;
async function openLeaderboards(cid){
  const lbEntry=!document.querySelector('[data-lb-cid]');
  const gen=++lbGen;
  const prevScrollY=lbEntry?0:window.scrollY;
  clearTimers();
  const d=await api(`/api/communities/${cid}/leaderboard`);
  const comm=await api('/api/communities/'+cid);
  if(gen!==lbGen)return; /* a newer open/poll superseded this one */
  if(!validateCommunityAccess(comm.community)){
    if(comm.community.previewable&&!isCommunityLocked())previewCommunityId=cid;
    else{clearTimers();if(!isCommunityLocked())openCommunityInfo(cid);return;}
  }
  curComm=comm.community;recordCommunityScreen({type:'leaderboards',cid});syncGlobalNav();
  const rankMods=modulesOf(comm.community).ranking;
  const allTabs=[['active24',L('الأكثر نشاطًا','Most Active','Más activos','Mais ativos','Самые активные'),L('آخر 24 ساعة','Last 24 Hrs','Últimas 24 h','Últimas 24 h','За 24 часа'),'#e8762d'],
    ['active7',L('الأكثر نشاطًا','Most Active','Más activos','Mais ativos','Самые активные'),L('آخر 7 أيام','Last 7 Days','Últimos 7 días','Últimos 7 dias','За 7 дней'),'#2ea6d6'],
    ['streaks',L('تسجيل الحضور','Check In','Registro','Check-in','Отметки'),L('السلاسل','Streaks','Rachas','Sequências','Серии'),'#8b2fe0'],
    ['quizzes',L('الاختبارات','Quizzes','Cuestionarios','Questionários','Викторины'),L('كل الوقت','All Time','Siempre','Sempre','За всё время'),'#1b2a4a'],
    ['fame',L('قاعة الشرف','Hall of Fame','Salón de la fama','Hall da fama','Зал славы'),L('كل الوقت','All Time','Siempre','Sempre','За всё время'),'#3a4a5e']];
  const tabOn={active24:rankMods.tabs.active24!==false,active7:rankMods.tabs.active7!==false,
    streaks:rankMods.tabs.streaks!==false,quizzes:rankMods.tabs.quizzes!==false,hof:rankMods.tabs.hof!==false};
  const tabs=rankMods.leaderboards===false?[]:allTabs.filter(t=>tabOn[t[0]==='fame'?'hof':t[0]]);
  if(tabs.length&&!tabs.some(t=>t[0]===lbTab))lbTab=tabs[0][0];
  const cur=tabs.find(t=>t[0]===lbTab);
  const val=r=>lbTab==='active24'?L(`${r.minutes24}+ دقيقة`,`${r.minutes24}+ Mins`,`${r.minutes24}+ min`,`${r.minutes24}+ min`,`${r.minutes24}+ мин`)
    :lbTab==='active7'?L(`${r.minutes7}+ دقيقة`,`${r.minutes7}+ Mins`,`${r.minutes7}+ min`,`${r.minutes7}+ min`,`${r.minutes7}+ мин`)
    :lbTab==='quizzes'?L(`${r.quizPoints.toLocaleString(locale())} نقطة`,`${r.quizPoints.toLocaleString(locale())} Points`,`${r.quizPoints.toLocaleString(locale())} puntos`,`${r.quizPoints.toLocaleString(locale())} pontos`,`${r.quizPoints.toLocaleString(locale())} очков`)
    :lbTab==='fame'?L(`${r.rep.toLocaleString(locale())} سمعة`,`${r.rep.toLocaleString(locale())} REP`,`${r.rep.toLocaleString(locale())} REP`,`${r.rep.toLocaleString(locale())} REP`,`${r.rep.toLocaleString(locale())} REP`)
    :streakLabel(r.streak);
  const key=r=>lbTab==='active24'?r.minutes24:lbTab==='active7'?r.minutes7:lbTab==='quizzes'?r.quizPoints:lbTab==='fame'?r.rep:r.streak;
  const rows=d.rows.slice().sort((a,b)=>key(b)-key(a));
  const sub={active24:L('الترتيب حسب الوقت المقضي','Ranked by time spent.','Ordenado por tiempo','Ordenado por tempo','Рейтинг по времени'),
    active7:L('الترتيب حسب الوقت المقضي','Ranked by time spent.','Ordenado por tiempo','Ordenado por tempo','Рейтинг по времени'),
    streaks:L('الترتيب حسب سلسلة تسجيل الحضور','Ranked by Check In Streak.','Ordenado por racha','Ordenado por sequência','Рейтинг по серии отметок'),
    quizzes:L('الترتيب حسب نقاط الاختبارات','Ranked by quiz points.','Ordenado por puntos','Ordenado por pontos','Рейтинг по очкам викторин'),
    fame:L('الترتيب بالسمعة (شعبية العضو) REP','Ranked by reputation (REP)','Ordenado por reputación','Ordenado por reputação','Рейтинг по репутации')}[lbTab];
  let body='';
  if(lbTab==='streaks'){
    const groups={};
    rows.forEach(r=>{const w=Math.floor(r.streak/7);const label=r.streak>=7
      ?L(`سلسلة ${w} ${w===1?'أسبوع':w===2?'أسبوعين':'أسابيع'}`,`${w} Week Streak`,`Racha de ${w} semanas`,`Sequência de ${w} semanas`,`Серия ${w} нед.`)
      :streakLabel(r.streak);(groups[label]=groups[label]||[]).push(r);});
    body=Object.entries(groups).map(([label,ms])=>{const expanded=lbExpandedGroups.has(cid+':'+label);return `
      <div class="card" style="background:#ffffff22;text-align:center">
        <div style="font-size:calc(30px*var(--fs,1))">${icon('star',24).repeat(Math.min(5,Math.max(1,Math.floor((ms[0].streak||0)/7))))}</div>
        <b>${esc(label)}</b>
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:14px">
        ${ms.map((m,mi)=>`<div class="${mi>=20?'lb-streak-extra ':''}${me&&m.id===me.id?'lb-my-cell':''}" style="${mi>=20&&!expanded?'display:none;':''}cursor:pointer" onclick="openMemberProfile(${cid},${m.id})">${avatar(m,48,'margin:0 auto')}
          <div class="ell" style="font-size:calc(10.5px*var(--fs,1));margin-top:4px">${lbNameHtml(m,m.level)}</div></div>`).join('')}
    </div>${ms.length>20&&!expanded?`<button class="btn" style="margin-top:14px;border:1.5px solid #fff" onclick="lbExpandGroup(${cid},this)">${L('عرض الكل','See All','Ver todo','Ver tudo','Показать всех')} (${ms.length})</button>`:''}
      </div>`;}).join('')||`<div class="card muted">${L('لا سلاسل حضور بعد','No check-in streaks yet','Aún no hay rachas de registro','Ainda não há sequências de check-in','Пока нет серий отметок')}</div>`;
  }else{
    const top=[rows[1],rows[0],rows[2]], ranks=[2,1,3], colors=['#4b5563','#f5d90a','#c98a3d'];
    body=`<div class="podium">${top.map((r,i)=>r?`<div onclick="openMemberProfile(${cid},${r.id})" style="cursor:pointer">
        ${avatar(r,i===1?92:72,'margin:0 auto',{noAppBadge:true})}
        <div class="podium-name">${lbNameHtml(r,r.level)}</div>
        <div class="muted podium-val${lbTab==='quizzes'?' two':''}" style="color:#ffffffcc">${val(r)}${lbTab==='quizzes'?`<br>${L(`${r.quizCount} اختبار ملعوب`,`${r.quizCount} quizzes played`,`${r.quizCount} cuestionarios jugados`,`${r.quizCount} questionários jogados`,`${r.quizCount} викторин сыграно`)}`:''}</div>
        <div class="rank-num" style="background:${colors[i]};color:${i===1?'#3a2a00':'#fff'}">${ranks[i]}</div></div>`:'<div></div>').join('')}</div>
    <div>${rows.map((r,i)=>`<button class="lb-row${me&&r.id===me.id?' lb-my-row':''}" onclick="openMemberProfile(${cid},${r.id})">
      <b style="font-size:calc(16px*var(--fs,1));width:26px">${i+1}</b>${avatar(r,44,'',{noAppBadge:true})}
      <span class="grow">${lbNameHtml(r,r.level)}</span>
      <span style="text-align:end">${val(r)}${lbTab==='quizzes'?`<br><span class="muted">${L(`${r.quizCount} اختبار ملعوب`,`${r.quizCount} quizzes played`,`${r.quizCount} cuestionarios jugados`,`${r.quizCount} questionários jogados`,`${r.quizCount} викторин сыграно`)}</span>`:''}</span></button>`).join('')}
    ${rows.length<=3?`<p class="muted" style="text-align:center;padding:14px">${L('الترتيب يكبر مع نشاط الأعضاء','Rankings grow with member activity','La clasificación crece con la actividad','O ranking cresce com a atividade','Рейтинг растёт с активностью')}</p>`:''}</div>`;
  }
  view.innerHTML=`
  <div data-lb-cid="${cid}" style="${(comm.community.themePrimaryBg||comm.community.leaderboardBg)?`background-image:linear-gradient(180deg,#120d2e66,#120d2ecc 420px),url(${comm.community.themePrimaryBg||comm.community.leaderboardBg});background-size:cover;background-position:top center`:`background:linear-gradient(180deg,${cur[3]},#2e2350 340px)`};min-height:100vh;padding-bottom:70px">
   <div class="row" style="padding:calc(12px + var(--sat)) 12px 12px"><button class="icon-btn" onclick="navBack()">‹</button>
   <h2 class="grow" style="text-align:center;font-size:calc(16px*var(--fs,1))">${L('لوحات الصدارة','Leaderboards','Clasificaciones','Classificações','Таблицы лидеров')}</h2><span style="width:30px"></span></div>
   <div class="lb-tabs">${tabs.map(([t,l,s])=>`<button class="lb-tab ${lbTab===t?'on':''}" data-lb-tab="${t}" onclick="lbGo(${cid},'${t}')">${l}<small>${s}</small></button>`).join('')}</div>
   <p style="text-align:center;color:#ffffffcc;font-size:calc(12px*var(--fs,1));margin-top:4px">${sub}</p>
   <div style="text-align:center"><button class="chip" onclick="openRepRules()">${L('كيف تُحسب الدقائق والسمعة (الشعبية)؟','How are minutes and reputation (popularity) calculated?','¿Cómo se calculan los minutos y la reputación (popularidad)?','Como os minutos e a reputação (popularidade) são calculados?','Как считаются минуты и репутация (популярность)?')}</button></div>
   <div class="mountains"></div>
   <div class="lb-body" id="lbBody">${body}</div>
  </div>`;
  bindLeaderboardSwipe(cid,tabs.map(t=>t[0]));
  if(lbEntry)pageScrollTo(0);
  else if(prevScrollY)window.scrollTo(0,prevScrollY);
  /* Exactly one poll timer: concurrent opens (poll + manual refresh)
     used to each register one because clearTimers ran before the
     awaits. Replace, never stack. */
  if(lbTimer&&lbTimer.clear)lbTimer.clear();
  lbTimer=every(10000,async()=>{if(isCommunityLocked()&&lockedCommunityId===cid)openLeaderboards(cid);});
}
function lbExpandGroup(cid,btn){
  const card=btn.closest('.card');
  const label=card&&card.querySelector('b')?card.querySelector('b').textContent.trim():'';
  lbExpandedGroups.add(cid+':'+label);
  if(card)card.querySelectorAll('.lb-streak-extra').forEach(e=>e.style.display='');
  btn.remove();
}

window.__profileChunk={openBlockedList,openGlobalProfileEditor,openFollowList,chooseCommunityProfileToEdit,openProfileEditor,openGlobalEdit,openMoreOptions,openFrames,openBadges,editMyNote,editMemberNote,openAchievements,openRanks,openLeaderboards,renderGlobalProfileEditor,renderProfileEditor,gpeCancel,peCancel};
