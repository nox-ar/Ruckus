const STORE_ITEM_NAMES={'frame-gold':['Golden frame','Marco dorado'],'frame-rose':['Rose frame','Marco rosa'],'frame-neon':['Neon frame','Marco de neón'],'frame-violet':['Violet frame','Marco violeta'],'frame-saudi':['Saudi frame','Marco saudí'],'frame-fire':['Fire frame','Marco de fuego'],'frame-crystal':['Violet crystal frame','Marco de cristal violeta'],'frame-spider':['Black spider frame','Marco de araña negra'],'frame-princess':['Pink princess frame','Marco de princesa rosa'],'frame-mooncat':['Moon cat frame','Marco de gato lunar'],'frame-roses':['Roses frame','Marco de rosas'],'frame-sleepyhead':['sleepyhead','sleepyhead'],'frame-ruckus-royal':['Royal Neon Ruckus frame','Marco Royal Neon Ruckus'],'frame-ruckus-wings':['Winged Neon Ruckus frame','Marco Neon Ruckus alado'],'frame-ruckus-diamond':['Diamond Neon Ruckus frame','Marco Diamond Neon Ruckus'],'style-gold':['Golden name','Nombre dorado'],'style-neon':['Neon name','Nombre de neón'],'style-rose':['Rose name','Nombre rosa'],'style-rainbow':['Rainbow name','Nombre arcoíris'],'bubble-sky':['Sky bubble','Burbuja celeste'],'bubble-rose':['Rose bubble','Burbuja rosa'],'bubble-night':['Night bubble','Burbuja nocturna'],'bubble-saudi':['Saudi bubble','Burbuja saudí'],'bubble-lightning':['Lightning bubble','Burbuja de rayo'],'bubble-bows':['Pink bows bubble','Burbuja de lazos rosas'],'effect-sparkle':['Sparkle effect','Efecto destello'],'effect-neon':['Neon effect','Efecto neón'],'effect-fire':['Fire effect','Efecto de fuego'],'set-sky':['Sky set','Conjunto celeste'],'set-royal':['Royal set','Conjunto real'],'frame-plus':['Exclusive Ruckus+ frame','Marco exclusivo Ruckus+'],'bubble-plus':['Exclusive Ruckus+ bubble','Burbuja exclusiva Ruckus+']};
function storeItemName(i){const n=i&&STORE_ITEM_NAMES[i.id];return n?L(i.name,n[0],n[1]):(i?i.name:'');}
function storeFavs(){try{return new Set(JSON.parse(localStorage.getItem('saudiminoStoreFavs')||'[]'));}catch(e){return new Set();}}
function toggleStoreFav(id){const f=storeFavs();if(f.has(id))f.delete(id);else f.add(id);
  try{localStorage.setItem('saudiminoStoreFavs',JSON.stringify([...f]));}catch(e){}
  renderStore(storeCid);}
function openCommunityStore(cid){storeCid=cid;renderStore(cid);}

/* Frame cards + preview sheet, matching the owner's reference video:
   two-column cards, preview on the member's own avatar, NEW pill and
   heart, name / Avatar frame / price; tapping opens a big preview
   sheet with description, Created by @maker, price and green Buy. */
function framePriceHtml(i){
  const plusPrice=i.plusPrice!==undefined?i.plusPrice:Math.round(i.price*0.7);
  if(i.price===0)return `<b>${L('مجاني','Free','Gratis')}</b>`;
  return `<s>${i.price}</s><img src="${RIYAL_COIN}" alt=""><b>${plusPrice}</b><span class="plus-badge" title="Ruckus+">${plusMark()}</span>`;
}
function toggleFrameFav(id,btn){
  const f=storeFavs();if(f.has(id))f.delete(id);else f.add(id);
  try{localStorage.setItem('saudiminoStoreFavs',JSON.stringify([...f]));}catch(e){}
  if(btn){btn.classList.toggle('on',f.has(id));btn.innerHTML=icon(f.has(id)?'heart':'heart-o',17);}
  if(me)renderStore(storeCid);
}
function openFrameCreator(uid){closeSheet();openGlobalProfile(uid);}
async function buyFrameFromSheet(id){
  if(!me){guestGoAuth('signup');return;}
  try{const d=await post('/api/store/buy',{itemId:id});me=d.user;
    toast(L('تم الشراء والتجهيز','Bought and equipped'));closeSheet();renderStore(storeCid);}
  catch(e){toast(e.message);}
}
function frameShareUrl(id){return location.origin+'/#frame/'+encodeURIComponent(id);}
async function shareFrame(id){
  const i=(boot.store||[]).find(x=>x.id===id);if(!i)return;
  const url=frameShareUrl(id),title=storeItemName(i);
  if(navigator.share){try{await navigator.share({title,text:title,url});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  if(navigator.clipboard){try{await navigator.clipboard.writeText(url);toast(L('تم نسخ رابط الإطار','Frame link copied','Enlace del marco copiado'));return;}catch(e){}}
  toast(url);
}
async function openFrameLink(id){storeTab='Frames';await renderStore(null);openFrameSheet(id);}
function openFrameSheet(id){
  const i=(boot.store||[]).find(x=>x.id===id);if(!i)return;
  const guest=!me;
  const owned=!guest&&me.owned.includes(i.id),locked=i.plus&&(guest||!me.plus),eq=!guest&&me.frame===i.id;
  const fav=storeFavs().has(i.id);
  const creator=i.creator?(!guest&&i.creatorUser
    ?`<button type="button" class="frame-creator-pill" onclick="openFrameCreator(${i.creatorUser.id})">${avatar({...i.creatorUser,frame:'',frameLocal:'none'},24)}<span>${L('صانع الإطار','Created by','Creado por')} <b dir="ltr">${esc(i.creatorUser.username)}</b></span><span class="frame-creator-arrow">›</span></button>`
    :`<span class="frame-creator-pill">${L('صانع الإطار','Created by','Creado por')} <b dir="ltr">@${esc(i.creator)}</b></span>`):'';
  const buyBtn=guest
    ?`<button type="button" class="frame-buy" onclick="guestGoAuth('signup')">${icon('store',18)} ${L('شراء','Buy','Comprar')}</button>`
    :locked
    ?`<button type="button" class="frame-buy" style="background:#f5c542;color:#3a2a00" onclick="openPlusSheet()">${L('حصري Ruckus+','Ruckus+ exclusive','Exclusivo Ruckus+')}</button>`
    :owned?(eq?`<button type="button" class="frame-buy" disabled>✓ ${L('مجهّز','Equipped','Equipado')}</button>`
      :`<button type="button" class="frame-buy" onclick="buyFrameFromSheet('${i.id}')">${L('تجهيز','Equip','Equipar')}</button>`)
    :`<button type="button" class="frame-buy" onclick="buyFrameFromSheet('${i.id}')">${icon('store',18)} ${L('شراء','Buy','Comprar')}</button>`;
  openSheet(`<div class="ip-grab"></div>
   <div class="frame-sheet-head"><b>${L('إطار أفتار','Avatar frame','Marco de avatar')}</b>
    <button type="button" class="ip-x" aria-label="${L('إغلاق','Close','Cerrar')}" onclick="closeSheet()">✕</button></div>
   <div class="frame-sheet-preview"><span class="frame-sheet-preview-label">${L('معاينة','Preview','Vista previa')}</span>
    ${avatar({...(guest?{name:'Ruckus',color:'#7c5cff'}:me),frame:i.id,frameLocal:'',plus:true},118,'',{noDot:true})}</div>
   <div class="frame-sheet-kind">◎ ${L('إطار أفتار','Avatar frame','Marco de avatar')}</div>
   <div class="frame-sheet-name" data-no-i18n>${esc(storeItemName(i))}</div>
   ${i.desc?`<p class="frame-sheet-desc">${esc(L(i.desc,i.descEn||i.desc))}</p>`:''}
   ${creator}
   ${i.exclusive||i.featured?`<div><span class="frame-new-pill">NEW</span></div>`:''}
   <div class="frame-sheet-foot">
    <div class="frame-sheet-price"><small>${L('السعر','Price','Precio')}</small><span class="frame-price">${framePriceHtml(i)}</span></div>
    <button type="button" class="frame-heart${fav?' on':''}" aria-label="${L('المفضلة','Favorite','Favorito')}" onclick="toggleFrameFav('${i.id}',this)">${icon(fav?'heart':'heart-o',19)}</button>
    <button type="button" class="frame-share" aria-label="${L('مشاركة الإطار','Share frame','Compartir marco')}" title="${L('مشاركة الإطار','Share frame','Compartir marco')}" onclick="shareFrame('${i.id}')">${icon('share',19)}</button>
    ${buyBtn}
   </div>`,'frame-preview-sheet');
}
async function renderStore(cid=null){
  if(cid)storeCid=cid;
  if(storeTab==='Featured')storeTab='Exclusive';
  if(isCommunityLocked()&&storeCid!==lockedCommunityId){guardGlobalNavigation();return openCommunity(lockedCommunityId,commTab||'trend',true);}
  await refreshBoot();syncGlobalNav();
  recordScreen(storeCid?{type:'store',cid:storeCid}:{type:'tab',tab:'store'});
  const favs=storeFavs();
  const equipped=i=>i.kind==='frame'?me.frame===i.id:i.kind==='bubble'?me.bubble===i.id
    :i.kind==='effect'?me.effect===i.id:i.kind==='style'?me.nameStyle===i.id
    :i.kind==='set'&&i.parts&&me.frame===i.parts.frame&&me.bubble===i.parts.bubble&&me.nameStyle===i.parts.style;
  const kindLabel=i=>({frame:L('إطار أفتار','Avatar frame','Marco de avatar'),bubble:L('فقاعة شات','Chat bubble','Burbuja de chat'),
    set:L('مجموعة كاملة','Full set','Conjunto completo'),effect:L('تأثير اسم','Name effect','Efecto de nombre'),style:L('أسلوب اسم','Nick style','Estilo de nombre')}[i.kind]||'');
  const preview=i=>{
    if(i.kind==='frame')return avatar({...me,frame:i.id,frameLocal:'',plus:true},72,(i.img||i.trial)?'margin:16px auto':'margin:0 auto',{noDot:true});
    if(i.kind==='bubble')return `<div class="bubble" style="display:inline-block;font-size:calc(15px*var(--fs,1));padding:12px 18px;${i.css}">${L('أهلًا!','Hello!','¡Hola!')}</div>`;
    if(i.kind==='set')return `${avatar({...me,frame:i.parts.frame},58,'margin:0 auto',{noDot:true})}
      <div class="bubble" style="display:inline-block;margin-top:9px;${bubbleCss(i.parts.bubble)}">${L('مجموعة كاملة','Full set','Conjunto completo')}</div>
      <div style="margin-top:5px;font-size:calc(14px*var(--fs,1));font-weight:900;${styleCss(i.parts.style)};${effectCss(i.parts.effect)}">${esc(me.name)}</div>`;
    return `<div style="font-size:calc(19px*var(--fs,1));font-weight:900;padding:14px 0;${i.css}">${esc(me.name)}</div>`;
  };
  const cell=i=>{
    const owned=me.owned.includes(i.id),locked=i.plus&&!me.plus,eq=equipped(i);
    if(i.kind==='frame'){
      const fav=favs.has(i.id);
      return `<div class="store-card frame-card${eq?' sel':''}" onclick="openFrameSheet('${i.id}')">
        <div class="frame-preview">${i.exclusive||i.featured?'<span class="store-new">NEW</span>':''}
          <button type="button" class="frame-heart-btn${fav?' on':''}" aria-label="${L('المفضلة','Favorite','Favorito')}" onclick="event.stopPropagation();toggleFrameFav('${i.id}',this)">${icon(fav?'heart':'heart-o',17)}</button>
          ${avatar({...me,frame:i.id,frameLocal:'',plus:true},78,'',{noDot:true})}</div>
        <div class="frame-card-name" data-no-i18n>${esc(storeItemName(i))}${i.plus?' <span class="plus-badge" title="Ruckus+">'+plusMark()+'</span>':''}</div>
        <div class="frame-card-kind">${L('إطار أفتار','Avatar frame','Marco de avatar')}</div>
        ${i.creator?`<div class="store-card-creator" dir="auto">${L('صانع الإطار','Frame creator','Creador del marco')} <span dir="ltr">@${esc(i.creator)}</span></div>`:''}
        <div class="frame-price">${locked?`<b>Ruckus+</b>`:owned?`<b class="frame-owned">✓ ${eq?L('مجهّز','Equipped','Equipado'):L('مملوك','Owned','Tuyo')}</b>`:framePriceHtml(i)}</div>
      </div>`;
    }
    const plusPrice=i.plusPrice!==undefined?i.plusPrice:Math.round(i.price*0.7);
    const priceRow=locked
      ?`<button class="store-buy-full" style="background:#f5c542" onclick="openPlusSheet()">${L('حصري Ruckus+','Ruckus+ exclusive','Exclusivo Ruckus+')}</button>`
      :owned
      ?(eq?`<span class="store-owned-full">✓ ${L('مملوك','Owned','Tuyo')}</span>`
          :`<button class="store-buy-full" onclick="buyEquip('${i.id}')">${L('مملوك — تجهيز','Owned — equip','Tuyo — equipar')}</button>`)
      :i.price===0
      ?`<button class="store-buy-full" onclick="buyEquip('${i.id}')">${L('مجاني','Free','Gratis')}</button>`
      :`<button class="store-buy-full" onclick="buyEquip('${i.id}')"><img src="${RIYAL_COIN}" alt="" style="width:26px;height:26px;border-radius:50%;object-fit:cover">${plusPrice} <s style="display:inline-flex;align-items:center;gap:3px"><span class="plus-badge" style="display:inline-flex">${plusMark()}</span>${i.price}</s></button>`;
    return `<div class="store-card${eq?' sel':''}">
      <div class="store-preview">${i.exclusive||i.featured?'<span class="store-new">'+L('جديد','New','Nuevo')+'</span>':''}
        <button type="button" class="store-fav${favs.has(i.id)?' on':''}" aria-label="${L('المفضلة','Favorite','Favorito')}" onclick="toggleStoreFav('${i.id}')">${icon(favs.has(i.id)?'heart':'heart-o',16)}</button>
        ${preview(i)}</div>
      <div class="store-card-name" data-no-i18n>${esc(storeItemName(i))}${i.plus?' <span class="plus-badge" title="Ruckus+">'+plusMark()+'</span>':''}</div>
      <div class="store-card-kind">${kindLabel(i)}</div>
      ${i.creator?`<div class="store-card-creator" dir="auto">${L('صانع الإطار','Frame creator','Creador del marco')} <span dir="ltr">@${esc(i.creator)}</span></div>`:''}
      <div class="store-price-row">${priceRow}</div></div>`;
  };
  const plainCard=(previewHtml,name,kind,rowHtml,sel)=>`<div class="store-card${sel?' sel':''}">
      <div class="store-preview">${previewHtml}</div>
      <div class="store-card-name" data-no-i18n>${name}</div>
      <div class="store-card-kind">${kind}</div>
      <div class="store-price-row">${rowHtml}</div></div>`;
  const visible=items=>items;
  const grid=items=>{const v=visible(items);
    return `<div class="store-grid2">${v.length?v.map(cell).join('')
      :`<div class="store-empty">${L('لا عناصر هنا بعد.','No items here yet.','Aún no hay artículos aquí.')}</div>`}</div>`;};
  const NEW_BUBBLES=['bubble-lightning','bubble-bows'];
  const byKind=k=>boot.store.filter(i=>i.kind===k&&!i.hidden)
    .sort((a,b)=>(NEW_BUBBLES.includes(b.id)?1:0)-(NEW_BUBBLES.includes(a.id)?1:0));
  let body='';
  if(storeTab==='Exclusive'){
    body=grid(boot.store.filter(i=>i.exclusive&&!i.hidden&&['frame','bubble','effect','style'].includes(i.kind))
      .sort((a,b)=>(NEW_BUBBLES.includes(b.id)?1:0)-(NEW_BUBBLES.includes(a.id)?1:0)));
  }else if(storeTab==='Frames'){
    body=`<div class="store-grid2">${plainCard(avatar({...me,frame:'',frameLocal:'none'},72,'margin:0 auto',{noDot:true}),
        L('بدون إطار','No frame','Sin marco'),L('إطار أفتار','Avatar frame','Marco de avatar'),
        !me.frame?`<span class="store-owned">✓ ${L('مملوك','Owned','Tuyo')}</span>`
          :`<span class="store-free">${L('مجاني','Free','Gratis')}</span><button class="store-buy" aria-label="${L('إزالة الإطار','Remove frame','Quitar marco')}" onclick="removeGlobalFrame()">+</button>`,!me.frame)}
      ${visible(byKind('frame')).map(cell).join('')}</div>`;
  }else if(storeTab==='Bubbles'){
    body=`<div class="store-grid2">${plainCard(`<div class="bubble basic-bubble" style="display:inline-block;font-size:calc(15px*var(--fs,1));padding:12px 18px">${L('أهلًا!','Hello!','¡Hola!')}</div>`,
        L('الفقاعة الأساسية','Basic bubble','Burbuja básica'),L('فقاعة شات','Chat bubble','Burbuja de chat'),
        !me.bubble?`<span class="store-owned">✓ ${L('مملوك','Owned','Tuyo')}</span>`
          :`<span class="store-free">${L('مجاني','Free','Gratis')}</span><button class="store-buy" aria-label="${L('استخدام الأساسية','Use basic','Usar la básica')}" onclick="removeGlobalBubble()">+</button>`,!me.bubble)}
      ${visible(byKind('bubble')).map(cell).join('')}</div>`;
  }else if(storeTab==='Sets'){
    body=grid(byKind('set'));
  }else{
    body=grid([...byKind('effect'),...byKind('style')]);
  }
  const cats=[['Exclusive','S',L('حصري','Exclusive','Exclusivo'),'#7c3aed'],
    ['Frames','<span class="sc-ring"></span>',L('إطارات','Frames','Marcos'),'#8b5cf6'],
    ['Bubbles',icon('chat',22),L('فقاعات','Bubbles','Burbujas'),'#1597e8'],
    ['Sets',icon('layers',22),L('مجموعات','Sets','Conjuntos'),'#0ea5a4'],
    ['Effects',icon('sparkles',22),L('تأثيرات','Effects','Efectos'),'#ec4899']];
  view.innerHTML=(storeCid?`<div class="topbar"><button class="icon-btn" title="${L('رجوع للمجتمع','Back to community','Volver a la comunidad')}" aria-label="${L('رجوع للمجتمع','Back to community','Volver a la comunidad')}" onclick="navBack()">${icon('back',20)}</button>
  <b class="grow" style="font-size:calc(16px*var(--fs,1))">${L('متجر المجتمع','Community store','Tienda de la comunidad')}</b>
  <button type="button" title="${L('بروفايلي','My profile','Mi perfil')}" aria-label="${L('بروفايلي','My profile','Mi perfil')}" onclick="openMemberProfile(${storeCid},me.id)" style="background:none;border:0;padding:0;cursor:pointer;flex:none">${avatar(me,30)}</button>
  <button class="icon-btn" title="${L('تنبيهات المجتمع','Community notifications','Notificaciones de la comunidad')}" onclick="openNotifications(${storeCid})">${icon('bell',18)}</button></div>`:'')+`
  <div class="store-head">
    <div class="store-title">${L('المتجر','Store','Tienda')}</div>
    <button type="button" class="wheel-mini" title="${L('عجلة الحظ','Lucky wheel','Ruleta de la suerte')}" aria-label="${L('عجلة الحظ','Lucky wheel','Ruleta de la suerte')}" onclick="openWheel(storeCid)">${icon('wheel',20)}<span>${L('عجلة الحظ','Lucky wheel','Ruleta de la suerte')}</span></button>
    <button type="button" class="store-balance" title="${L('محفظتي','My wallet','Mi billetera')}" aria-label="${L('فتح محفظة العملات','Open coin wallet','Abrir billetera')}" onclick="openWallet(${storeCid?`'community:${storeCid}'`:"'store'"})">
      <img src="${RIYAL_COIN}" alt=""><span>${Number(me.coins||0).toLocaleString(locale())}</span></button>
    ${storeCid?'':`<button type="button" title="${L('بروفايلي','My profile','Mi perfil')}" aria-label="${L('بروفايلي','My profile','Mi perfil')}" onclick="openGlobalProfile(me.id)" style="background:none;border:0;padding:0;cursor:pointer;flex:none">${avatar(me,30)}</button>`}
  </div>
  <div class="store-cats">${cats.map(([t,glyph,label,color])=>`<button type="button" class="store-cat${storeTab===t?' on':''}" style="--sc:${color}" onclick="storeTab='${t}';renderStore(storeCid)"><span class="sc-tile">${glyph}</span><span>${label}</span></button>`).join('')}</div>
  ${body}
  <p class="muted" style="text-align:center;margin:14px">Ruckus</p>`;
}
function openPlusSheet(){
  const plan=(boot&&boot.plusPlan)||{price:500,days:30};
  const active=!!me.plus,until=+me.plusUntil||0;
  openSheet(`<div class="plus-sheet"><div class="plus-sheet-logo">${plusMark()}</div>
   <h3>${L('اشتراكي العالمي — Ruckus+','My global subscription — Ruckus+')}</h3>
   <p class="plus-status">${active?L('عضويتك فعّالة حتى','Your membership is active until')+' '+new Date(until).toLocaleDateString(locale(),{dateStyle:'long'}):L('ما عندك اشتراك فعال حاليًا.','You don’t have an active subscription yet.')}</p>
   <div class="plus-feats">
   <div class="plus-feat"><i></i>${L('شارة R+ ذهبية لامعة بجانب اسمك','Shiny golden R+ badge next to your name')}</div>
   <div class="plus-feat"><i></i>${L('إطار وفقاعة حصريان','Exclusive frame & bubble')}</div>
   <div class="plus-feat"><i></i>${L('عجلة حظ يومية بجوائز ريالات وشعبية','Daily lucky wheel with coin and popularity prizes')}</div></div>
   <p class="plus-price">${L('السعر:','Price:')} ${plan.price} ${L('عملة','coins')} ${L('لمدة','for')} ${plan.days} ${L('يومًا','days')}</p>
   <p class="plus-note">${L('بالعملات داخل الموقع فقط، بدون دفع حقيقي.','With in-site coins only, no real payment.')}</p>
   <button class="btn gold" style="width:100%" onclick="renewGlobalPlus()">${active?L('تجديد الاشتراك','Renew subscription'):L('اشترك الآن','Subscribe now')}</button>
   <button class="btn" style="width:100%;margin-top:9px;border-radius:8px;padding:14px;background:#111827;color:#fff" onclick="window.open('https://ruckusar.gumroad.com/l/ebatlc?wanted=true'+(me&&me.email?'&email='+encodeURIComponent(me.email):''),'_blank')">🔒 ${L('اشترك بالبطاقة — 9.99 ريال شهريًا','Subscribe by card — SAR 9.99/month')}</button>
   <p class="plus-note">${L('دفع آمن وموثوق عبر Gumroad، بيانات بطاقتك ما تمر علينا. اكتب يوزرك عند الدفع.','Safe trusted checkout via Gumroad; your card details never pass through us. Enter your username at checkout.')}</p>
   <button class="plus-cancel" onclick="closeSheet()">${L('إلغاء','Cancel')}</button></div>`);
}
function playPlusSparkle(){
  try{
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    const ctx=playPlusSparkle.ctx||(playPlusSparkle.ctx=new AC());
    if(ctx.state==='suspended')ctx.resume();
    const t0=ctx.currentTime+.02;
    [1318.5,1760,2217.5,2637,3520].forEach((f,i)=>{
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';o.frequency.value=f;
      const t=t0+i*.11;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.015);
      g.gain.exponentialRampToValueAtTime(.0001,t+.55);
      o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.6);
    });
  }catch(e){}
}
function showPlusCelebration(){
  document.querySelectorAll('.plus-celebrate').forEach(e=>e.remove());
  const el=document.createElement('div');el.className='plus-celebrate';
  el.setAttribute('role','dialog');el.setAttribute('aria-label','Ruckus+');
  let sparks='';
  for(let i=0;i<26;i++){const a=(i/26)*Math.PI*2,d=90+((i*53)%130);
    sparks+=`<span class="plus-spark" style="left:50%;top:42%;--dx:${Math.round(Math.cos(a)*d)}px;--dy:${Math.round(Math.sin(a)*d)}px;animation-delay:${(i%7)*.06}s"></span>`;}
  el.innerHTML=sparks+`<div class="plus-celebrate-logo">${plusMark()}</div>
   <div class="plus-celebrate-title">${L('تفعّلت عضوية Ruckus+','Ruckus+ activated')}</div>
   <div class="plus-celebrate-sub">${me.plusUntil?L('فعّالة حتى','Active until')+' '+new Date(me.plusUntil).toLocaleDateString(locale(),{dateStyle:'long'}):''}</div>`;
  el.onclick=()=>el.remove();
  document.body.appendChild(el);
  playPlusSparkle();
  setTimeout(()=>{if(el.isConnected)el.remove();},3200);
}
async function renewGlobalPlus(){
 try{const d=await post('/api/store/plus');me=d.user;closeSheet();await openGlobalProfile(me.id);showPlusCelebration();}
 catch(e){toast(e.message);}
}
async function buyEquip(itemId){
  try{const d=await post('/api/store/buy',{itemId});me=d.user;toast(L('تم الشراء والتجهيز','Bought and equipped'));renderStore(storeCid);}
  catch(e){toast(e.message);}
}
async function removeGlobalFrame(){
  try{const d=await post('/api/store/equip',{itemId:'',kind:'frame'});me=d.user;toast(L('أُزيل الإطار','Frame removed'));renderStore(storeCid);}
  catch(e){toast(e.message);}
}
async function removeGlobalBubble(){
  try{const d=await post('/api/store/equip',{itemId:'',kind:'bubble'});me=d.user;toast(L('رجعت للفقاعة الأساسية','Back to the basic bubble'));renderStore(storeCid);}
  catch(e){toast(e.message);}
}
let wheelState=null,wheelCid=null,wheelRotation=0,wheelSpinning=false;
const WHEEL_COLORS=['#1597e8','#22c55e','#f59e0b','#ec4899','#7c3aed','#0ea5a4','#e5484d','#f97316','#a855f7','#eab308'];
function wheelTickSound(){
  try{
    const ctx=wheelTickSound.ctx||(wheelTickSound.ctx=new (window.AudioContext||window.webkitAudioContext)());
    let t=ctx.currentTime;
    for(let i=0;i<22;i++){const o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=900-i*18;
      g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.045);
      o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.05);t+=.16+i*.012;}
    const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(660,t);
    o.frequency.exponentialRampToValueAtTime(1180,t+.35);g.gain.setValueAtTime(.06,t);
    g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.5);
  }catch(e){}
}
async function openWheel(cid=null){
  wheelCid=cid||storeCid||(isCommunityLocked()?lockedCommunityId:null);
  recordScreen({type:'wheel',cid:wheelCid});
  view.innerHTML=`<div class="wheel-page"><div class="topbar" style="background:transparent">
    <button class="icon-btn" aria-label="${L('رجوع','Back')}" onclick="renderStore(wheelCid)">${icon('back',20)}</button>
    <b class="grow" style="font-size:calc(17px*var(--fs,1))">${L('عجلة الحظ اليومية','Daily lucky wheel')}</b>
    <span>${icon('coins',20)} <b id="wheelCoins">${me.coins}</b></span></div>
    <p class="wheel-status">${L('جارٍ تحميل العجلة…','Loading the wheel…')}</p></div>`;
  try{
    const d=await api('/api/store/wheel');
    wheelState=d.wheel;renderWheel('');
  }catch(e){toast(e.message);renderStore(wheelCid);}
}
function renderWheel(result){
  const w=wheelState;if(!w)return;
  const seg=360/w.prizes.length;
  const gradient=w.prizes.map((p,i)=>`${WHEEL_COLORS[i%WHEEL_COLORS.length]} ${i*seg}deg ${(i+1)*seg}deg`).join(',');
  const labels=w.prizes.map((p,i)=>{
    const a=(i+.5)*seg;
    return `<div class="wheel-label" style="transform:rotate(${a}deg) translateY(calc(min(84vw,340px) / -2 + 40px))">${esc(L(p.label,p.labelEn))}</div>`;
  }).join('');
  const doubleLeft=w.repDoubleUntil>Date.now()?Math.ceil((w.repDoubleUntil-Date.now())/60000):0;
  const wheelComms=w.communities||[];
  const pending=w.pendingPrize;
  const wheelPicker=pending?`<button type="button" class="wheel-pending" onclick="openWheelClaim()">${L('عندك جائزة معلقة: ','Pending prize: ')}${esc(L(pending.label,pending.labelEn))} — ${L('اختر المجتمع','Choose community')}</button>`:'';
  view.innerHTML=`<div class="wheel-page"><div class="topbar" style="background:transparent">
    <button class="icon-btn" aria-label="${L('رجوع للمتجر','Back to store')}" onclick="renderStore(wheelCid)">${icon('back',20)}</button>
    <b class="grow" style="font-size:calc(17px*var(--fs,1))">${L('عجلة الحظ اليومية','Daily lucky wheel')}</b>
    <span>${icon('coins',20)} <b id="wheelCoins">${me.coins}</b></span></div>
    <div class="wheel-wrap"><div class="wheel-pointer"></div>
      <div class="wheel-disc" id="wheelDisc" style="background:conic-gradient(from ${-seg/2}deg,${gradient});transform:rotate(${wheelRotation}deg)">${labels}</div>
      <button class="wheel-hub" id="wheelSpinBtn" ${w.spinsAvailable&&!wheelSpinning?'':'disabled'} onclick="spinWheel()">${wheelSpinning?L('تلف…','Spinning…'):w.spinsAvailable?L('لفّ','Spin'):L('بكرة','Tomorrow')}</button>
    </div>
    ${wheelPicker}
    <div class="wheel-result" id="wheelResult">${esc(result||'')}</div>
    <p class="wheel-status">${w.unlimited
      ?L('عجلة لانهائية لحساب المطور ∞ جرّب براحتك','Unlimited spins for the developer account ∞')
      :w.spinsAvailable
      ?L('عندك '+w.spinsAvailable+' لفة متاحة'+(w.extraSpins?' (منها '+w.extraSpins+' إضافية)':''),'You have '+w.spinsAvailable+' spin(s) available')
      :L('لفيت اليوم، ارجع بكرة للفة جديدة','You spun today — come back tomorrow')}
      ${wheelComms.length?'<br>'+L('إذا طلعت لك جائزة شعبية بتختار مجتمعها بعد اللفة','If you win popularity you will pick its community after the spin'):L('ما انضميت لمجتمع بعد، جوائز الشعبية تتحول لريالات.','You have not joined a community yet; popularity prizes convert to coins.')}
      ${doubleLeft?'<br>'+L('مضاعفة الشعبية شغالة، باقي '+doubleLeft+' دقيقة','Popularity x2 active, '+doubleLeft+' min left'):''}</p>
    <div class="wheel-prizes">${w.prizes.map(p=>`<div class="wheel-prize"><b>${esc(L(p.label,p.labelEn))}</b></div>`).join('')}</div>
    <p class="wheel-status" style="margin-top:12px">${L('الجوائز الكبيرة نادرة، والنتيجة تنحسم في الخادم.','Big prizes are rare; the result is decided on the server.')}</p>
  </div>`;
  window.scrollTo(0,0);
}
function openWheelClaim(){
  const w=wheelState;if(!w||!w.pendingPrize)return;
  const comms=w.communities||[];
  openSheet(`<div role="dialog" aria-modal="true" aria-label="${L('اختيار المجتمع','Choose community')}" style="text-align:center">
    <div style="font-size:calc(34px*var(--fs,1))">🎉</div>
    <h3 style="margin:6px 0">${L('فزت بـ','You won ')}${esc(L(w.pendingPrize.label,w.pendingPrize.labelEn))}!</h3>
    <p class="muted" style="line-height:1.8">${L('اختر المجتمع اللي تنضاف له الجائزة','Choose the community this prize goes to')}</p>
    <div class="wheel-community-chips" style="margin:14px 0">${comms.map(c=>`<button type="button" class="wheel-community-chip" style="background:#7c3aed18;border-color:#7c3aed55;color:inherit" onclick="claimWheelPrize(${c.id})"><span class="wheel-community-logo">${c.logo?`<img src="${c.logo}" alt="">`:commIcon(c,32)}</span><span>${esc(c.name)}</span></button>`).join('')}</div>
    <button type="button" class="btn ghost" onclick="closeSheet()">${L('بعدين','Later')}</button>
    <p class="muted" style="font-size:calc(12px*var(--fs,1));margin-top:8px">${L('جائزتك محفوظة وما تضيع لو أغلقت النافذة','Your prize is saved even if you close this')}</p></div>`);
}
async function claimWheelPrize(cid){
  try{
    const d=await post('/api/store/wheel/claim',{communityId:cid});
    wheelState=d.wheel;me.coins=d.coins;closeSheet();renderWheel(d.message);toast(d.message);if(d.pendingPrize)openWheelClaim();
  }catch(e){toast(e.message);}
}
async function spinWheel(){
  if(wheelSpinning||!wheelState||!wheelState.spinsAvailable)return;
  wheelSpinning=true;renderWheel('');
  let d;
  try{d=await post('/api/store/wheel/spin',{});}
  catch(e){wheelSpinning=false;toast(e.message);renderWheel('');return;}
  const seg=360/wheelState.prizes.length;
  const targetMod=(360-(d.prize.index+.5)*seg)%360;
  const currentMod=((wheelRotation%360)+360)%360;
  wheelRotation+=360*6+((targetMod-currentMod)+360)%360;
  const disc=document.getElementById('wheelDisc');
  if(disc)disc.style.transform='rotate('+wheelRotation+'deg)';
  wheelTickSound();
  const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(()=>{
    wheelSpinning=false;wheelState=d.wheel;me.coins=d.coins;
    renderWheel(d.message);toast(d.message);if(d.pendingPrize)openWheelClaim();
  },reduced?700:4750);
}
window.__storeChunk={renderStore,openCommunityStore,openPlusSheet,openWheel,showPlusCelebration,openFrameLink,openFrameSheet,shareFrame};
