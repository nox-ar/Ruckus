/* comminfo chunk: lazy-loaded by app.js on first use. */
function showBoostInsufficient(balance){
  const bal=Math.max(0,Math.trunc(+balance||0));
  openSheet(`<div role="alertdialog" aria-modal="true" aria-labelledby="boostWarnTitle">
    <div class="boost-warn-ic">${icon('coins',32)}</div>
    <div class="boost-warn-title" id="boostWarnTitle">${L('ما عندك ريالات كافية','Not enough riyals')}</div>
    <div class="boost-warn-text">${L('البوست يحتاج 50 ريال، ورصيدك الحالي ما يكفي. ما انخصم منك شيء.','A boost costs 50 riyals and your current balance is not enough. Nothing was charged.')}</div>
    <div class="boost-warn-rows">
      <div class="boost-warn-row"><span>${L('رصيدك الحالي','Your balance')}</span><b>${bal.toLocaleString('en-US')} ${L('ريال','riyals')}</b></div>
      <div class="boost-warn-row"><span>${L('تكلفة البوست','Boost cost')}</span><b>${BOOST_COST.toLocaleString('en-US')} ${L('ريال','riyals')}</b></div>
    </div>
    <button type="button" class="boost-warn-close" onclick="closeSheet()">${L('إغلاق','Close')}</button>
  </div>`,'boost-warn-sheet');
}
async function boostComm(id,btn,stay=false){
  if(((me&&me.coins)||0)<BOOST_COST){showBoostInsufficient(me&&me.coins);return false;}
  playBoostSound();boostElectric(btn);
  try{const d=await post(`/api/communities/${id}/boost`);me.coins=d.coins;await ensureCatalog('boost');const un=(d.unlockedBoostFrames||[]).map(fid=>(boot.boostFrames||[]).find(f=>f.id===fid)).filter(Boolean);
    if(stay===true)await openBoostsPage(id,true);else if(stay!=='silent')await openCommunity(id,commTab,true);
    if(un.length)showBoostUnlock(id,un);else toast(L('عطيت المجتمع بوست','You boosted the community'));return true;}
  catch(e){if(e.data&&e.data.code==='insufficient-coins'){me.coins=e.data.coins;showBoostInsufficient(e.data.coins);}else toast(e.message);return false;}
}
/* Boosts page: big boost button on top, then the four milestone frames.
   The first unfinished frame is the current goal with its progress bar;
   later frames stay locked until the current goal is done, then the bar
   moves to the next goal. */
async function openBoostsPage(cid,keep=false){
  clearTimers();await ensureCatalog('boost');
  const d=await api('/api/communities/'+cid);commData=d;const c=d.community;
  curComm=c;recordCommunityScreen({type:'boosts',cid});syncGlobalNav();
  const total=+c.boosts||0,mine=+c.myBoosts||0;
  const myMember=(d.members||[]).find(m=>m.id===me.id);
  const equippedFrame=myMember?(myMember.frameLocal||''):'';
  const frames=(boot.boostFrames||[]).slice().sort((a,b)=>a.threshold-b.threshold);
  const goalIdx=frames.findIndex(f=>total<f.threshold);
  const rows=frames.map((f,i)=>{
    const reached=total>=f.threshold;
    const unlocked=reached&&(!f.needsContribution||mine>0);
    const isGoal=i===goalIdx;
    const pct=Math.min(100,Math.round(total/f.threshold*100));
    const chip=unlocked?`<span class="boosts-chip open">${icon('check',12)} ${L('مفتوح لك','Unlocked for you')}</span>`
      :reached?`<span class="boosts-chip goal">${icon('sparkles',12)} ${L('بوّست مرة ليفتح لك','Boost once to unlock')}</span>`
      :isGoal?`<span class="boosts-chip goal">${icon('sparkles',12)} ${L('الهدف الحالي','Current goal')}</span>`
      :`<span class="boosts-chip lock">${icon('lock',12)} ${L('مقفل','Locked')}</span>`;
    const cond=f.needsContribution?L('لمن شارك بالبوستات في هذا المجتمع','For members who boosted in this community'):L('لكل أعضاء المجتمع','For all community members');
    return `<div class="boosts-frame ${isGoal?'current':''} ${reached?'':'locked'}">
      <div style="position:relative;flex:none">${avatar({...me,frame:f.id,frameLocal:f.id,plus:true,plusLogoVisible:true},58,'margin:0')}
      ${reached?'':`<span class="pe-lock" aria-hidden="true">${icon('lock',12)}</span>`}</div>
      <div class="grow" style="min-width:0">
        <div class="row" style="gap:8px;flex-wrap:wrap"><b style="font-size:calc(14.5px*var(--fs,1))">${esc(L(f.name,f.nameEn||f.name))}</b>${chip}</div>
        <div class="muted" style="font-size:calc(12px*var(--fs,1));margin-top:3px">${(f.threshold||0).toLocaleString('en-US')} ${L('بوست','boosts')} • ${cond}</div>
        <div class="bf-bar"><i style="width:${pct}%"></i></div>
        <div class="muted" style="font-size:calc(11.5px*var(--fs,1));margin-top:5px">${total.toLocaleString('en-US')} / ${(f.threshold||0).toLocaleString('en-US')}${reached?'':` • ${L('باقي','left')} ${(f.threshold-total).toLocaleString('en-US')}`}</div>
      </div>${unlocked?(equippedFrame===f.id
        ?`<span class="boosts-using-chip">${icon('check',14)} ${L('مستخدم','In use')}</span>`
        :`<button type="button" class="boosts-use-btn" onclick="equipBoostFrame(${cid},'${f.id}',this)">${L('استخدام','Use')}</button>`):''}</div>`;
  }).join('');
  view.innerHTML=`
  <div style="padding:calc(12px + var(--sat)) 0 110px">
    <div class="row" style="padding:0 12px"><button class="icon-btn" onclick="navBack()">‹</button>
      <h2 class="grow" style="font-size:calc(16px*var(--fs,1));text-align:center">${icon('sparkles',17)} ${L('بوستات','Boosts','Impulsos','Impulsos','Бусты')} — ${esc(commDisplayName(c))}</h2><span style="width:34px"></span></div>
    <div class="boosts-hero">
      <button class="boosts-big-btn" title="${L('بوست بـ50 عملة','Boost for 50 coins')}" onclick="boostComm(${c.id},this,true)">${icon('sparkles',20)} ${L('بوستات','Boosts','Impulsos','Impulsos','Бусты')} (${total.toLocaleString(locale())})</button>
      <div class="muted" style="font-size:calc(12.5px*var(--fs,1));margin-top:10px;line-height:1.9">${L('البوست بـ50 عملة ويدعم مجتمعك ويقرّبه من الإطار الجاي','A boost costs 50 coins, supports your community and moves it toward the next frame')}<br>
      ${L('مساهمتك','Your contribution')}: <b style="color:#4ade80">${mine.toLocaleString('en-US')}</b> ${L('بوست','boosts')}</div>
    </div>
    <h2 class="sec">${L('إطارات البوست','Boost frames')}</h2>
    ${rows}
    <p class="muted" style="font-size:calc(12px*var(--fs,1));line-height:1.9;padding:4px 16px">${L('الإطارات المفتوحة تجهّزها بزر «استخدام» من هنا. إطار 250 لكل الأعضاء، والباقي لمن شارك بالبوستات.','Equip unlocked frames with the Use button here. The 250 frame is for everyone; the rest are for boost contributors.')}</p>
  </div>
  ${floatbarHtml(c.id,commData,c.joined)}`;
  if(!keep)window.scrollTo(0,0);
}
async function openCommunityInfo(id,transition=null){
  clearTimers();
  const d=await api('/api/communities/'+id);const c=d.community;
  if(isCommunityLocked()&&lockedCommunityId!==c.id){guardGlobalNavigation();return openCommunity(lockedCommunityId,commTab||'trend',true);}
  if(c.joined&&!c.archived&&!c.banned){enterCommunityMode(c);recordScreen({type:'info',cid:c.id});}
  else if(lockedCommunityId===c.id){validateCommunityAccess(c);return;}
  else recordScreen({type:'info',cid:c.id});
  curComm=c;syncGlobalNav();
  const bars=Array.from({length:7},(_,i)=>`<i style="display:inline-block;width:17px;height:15px;margin-inline-start:2px;border:1px solid #ffffff88;background:${i<c.activity?['#19d3a5','#3ecf8e','#8bd450','#d8c93a','#e8a33d','#e87a3d','#e5484d'][i]:'transparent'}"></i>`).join('');
  const applyInfoView=()=>{view.innerHTML=`
  <div class="comm-info-page ${!c.cover&&!c.infoBanner&&c.saudi?'sadu':''}" style="min-height:100vh;${c.cover||c.infoBanner?`background-image:linear-gradient(180deg,#00000033,#120d2e 62%),url(${c.cover||c.infoBanner});background-size:cover;background-position:top center`:c.saudi?'':`background:linear-gradient(170deg,${commThemeColor(c)},${commThemeDark(c)} 65%)`};padding:calc(12px + var(--sat)) 12px 12px">
   <div class="row"><button class="icon-btn" onclick="navBack()">‹</button><span class="grow"></span>
   ${(c.invitePermission!=='leaders'||leaderPowers(c))?`<button class="icon-btn" onclick="shareComm(${jsArg(c.slug)})">↗</button>`:''}
  <button class="icon-btn" aria-label="${L('خيارات المجتمع','Community options')}" onclick="communityInfoMenu(${c.id})">⋯</button></div>
   <div class="row" style="margin-top:22px;align-items:flex-start"><span class="comm-card-logo" style="position:relative;top:auto;inset-inline-start:auto;width:96px;height:96px;display:inline-block">${c.logo?`<img decoding="async" src="${c.logo}" alt="">`:commIcon(c,96)}</span>
    <div class="grow"><h2 style="font-size:calc(21px*var(--fs,1))">${esc(commDisplayName(c))}</h2>
    <div class="row" style="margin:7px 0"><span class="chip">${L('النشاط','Activity','Actividad','Atividade','Активность')}</span><span>${bars}</span></div>
    <div style="font-size:calc(14px*var(--fs,1))">${c.members} ${lang==='ar'?arPlural(c.members,'عضو','عضوان','أعضاء','عضوًا'):L('أعضاء','Members','miembros','membros','участников')}</div>
    <span class="chip" style="margin-top:6px">${esc(c.language)}</span></div></div>
   <div style="text-align:center;margin-top:26px">
     <span class="chip" data-copy-id="${esc(c.slug)}" style="background:#000a;font-size:calc(12.5px*var(--fs,1));padding:7px 14px;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none">Ruckus ID: <b>${esc(c.slug)}</b></span>
     <div style="font-size:calc(16px*var(--fs,1));margin-top:12px">${c.saudi?'Saudi Arabia':esc(c.tagline||'')}</div>
     ${c.saudi?'<span class="chip" style="margin-top:10px;border:1.5px solid #c084fc;color:#e9d5ff;background:#7c3aed55">KSA</span>':''}
   </div>
   ${c.archived?'<div class="lock-note" style="margin-top:16px">هذا المجتمع مؤرشف حاليًا.</div>':''}
   ${c.banned?'<div class="lock-note" style="margin-top:16px;background:#e5484d22;border-color:#e5484d66">أنت محظور من هذا المجتمع.</div>':''}
   <div style="margin-top:20px">${c.joined&&!c.archived?`<button class="btn primary block" onclick="openCommunity(${c.id},null,false,'zoom')">دخول المجتمع</button>`
     :agentPowers(c)&&c.archived?`<button class="btn gold block" onclick="openLeaderStudio(${c.id},'danger')">${rcmMark(22,true)} <span class="rcm-entry-name">${L('RCM — إلغاء الأرشفة','RCM — unarchive')}${rcmMark(18,true)}</span></button>`
     :c.banned?`<button class="btn primary block" onclick="showBannedCommunityModal(curComm)">${L('دخول المجتمع','Enter community')}</button>`
     :c.joinPending?`<button class="btn block" disabled>${icon('clock',16)} ${L('طلب انضمامك بانتظار موافقة القائد','Your join request is waiting for leader approval')}</button>`
     :`<button class="btn green block" onclick="joinComm(${c.id})">${c.left?L('العودة للمجتمع — كل شي محفوظ كما هو','Return to the community — everything is preserved'):L('انضم للمجتمع','Join community')}</button>`}
   ${c.previewable?`<button class="btn block" style="margin-top:10px;background:#0e7490" onclick="openCommunity(${c.id},null,false,'zoom')">${icon('eye',17)} ${L('معاينة المجتمع قبل الانضمام','Preview the community before joining')}</button>`:''}</div>
   <h2 class="sec" style="margin-inline:0">${L('الوصف','Description')}</h2>
   <p style="line-height:1.9;font-size:calc(13px*var(--fs,1));white-space:pre-wrap">${esc(c.description||'..')}</p>
   ${c.descriptionImage?`<img decoding="async" src="${esc(c.descriptionImage)}" alt="" style="width:100%;border-radius:8px;display:block;margin-top:10px">`:''}
   ${c.joined&&c.role!=='agent'?`<button class="btn block" style="margin-top:10px;background:#e5484d" onclick="leaveCommunityMembership(${c.id})">${L('مغادرة عضوية المجتمع','Leave community')}</button>`:''}
  </div>`;};
  applyCommunityTransition(transition,applyInfoView);
}
function communityInfoMenu(cid){
  const c=(boot&&boot.communities||[]).find(x=>x.id===cid)||curComm||{id:cid};
  const chev=`<span class="gp-menu-chev" aria-hidden="true">${lang==='ar'?'‹':'›'}</span>`;
  const row=(attrs,badgeCls,iconName,iconColor,label,extra='')=>`<button type="button" class="profile-menu-row gp-menu-row rkp-row" ${attrs}><span class="rkp-badge ${badgeCls}" aria-hidden="true">${icon(iconName,24,iconColor)}</span><span class="gp-menu-label">${label}</span>${extra}</button>`;
  openSheet(`<div class="rkp-handle" aria-hidden="true"></div>
   <div class="rkp-head"><h3 class="rkp-title">${L('خيارات المجتمع','Community options','Opciones de la comunidad')}</h3><button type="button" class="rkp-close" aria-label="${L('إغلاق','Close','Cerrar')}" onclick="closeSheet()">${icon('x',16,'#4b5270')}</button></div>
   <div class="rkp-group">
     ${row(`onclick="closeSheet();shareComm('${esc(c.slug||'')}')"`,'cyan','share','#0891b2',L('مشاركة رابط المجتمع','Share community link','Compartir enlace de la comunidad'))}
     ${row(`onclick="closeSheet();copyCommunityLink('${esc(c.slug||'')}')"`,'violet','link','#7c3aed',L('نسخ رابط المجتمع المختصر','Copy short community link','Copiar enlace corto de la comunidad'))}
   </div>
   ${c.joined?`<div class="rkp-group">
     ${row(`onclick="closeSheet();openCommunity(${cid},null,false,'zoom')"`,'indigo','chev','#5b5cf0',L('دخول المجتمع','Enter community','Entrar a la comunidad'),chev)}
     ${row(`onclick="closeSheet();openOnline(${cid})"`,'emerald','users','#0f9f6e',L('الأعضاء','Members','Miembros'),chev)}
   </div>`:''}
   <button type="button" class="rkp-cancel" onclick="closeSheet()">${icon('x',18,'#3d4463')}${L('إلغاء','Cancel','Cancelar')}</button>`,'rkp-sheet');
}
document.addEventListener('pointerdown',e=>{
  const el=e.target.closest&&e.target.closest('[data-copy-id]');
  if(!el)return;
  const id=el.getAttribute('data-copy-id');
  const timer=setTimeout(async()=>{
    try{await navigator.clipboard.writeText(id);toast(L('تم نسخ الآيدي','ID copied'));}
    catch(err){toast(id);}
    if(navigator.vibrate)navigator.vibrate(30);
  },550);
  const clear=()=>{clearTimeout(timer);document.removeEventListener('pointerup',clear);document.removeEventListener('pointercancel',clear);};
  document.addEventListener('pointerup',clear);document.addEventListener('pointercancel',clear);
});
window.__commInfoChunk={openBoostsPage,boostComm,openCommunityInfo,communityInfoMenu,showBoostInsufficient};
