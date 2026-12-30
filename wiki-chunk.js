/* wiki chunk: lazy-loaded by app.js on first use. */
async function openWikiFolder(cid,kind,folderId){
  const d=await api('/api/communities/'+cid);commData=d;const c=d.community;curComm=c;
  const isAdmin=['agent','leader','curator'].includes(c.role);
  const folder=(c.wikiFolders||[]).find(f=>f.id===folderId);
  const list=kind==='folder'?wikiApprovedEntries(cid,true).filter(p=>p.wikiCatalog.folderId===folderId)
    :kind==='curated'?wikiApprovedEntries(cid):wikiEntries(cid);
  const title=kind==='folder'?(folder?folder.label:''):kind==='curated'?L('الكل المميز','All Curated'):L('كل المداخل','All Entries');
  recordCommunityScreen({type:'wikiFolder',cid,kind,folderId});syncGlobalNav();
  view.innerHTML=`<div class="topbar"><button class="icon-btn" onclick="openCommunity(${cid},'wiki')">‹</button>
    <h2 style="font-size:calc(16px*var(--fs,1))" class="grow">${esc(title)} <span class="muted">(${list.length})</span></h2>
    ${isAdmin&&kind==='folder'&&folder?`<button class="icon-btn" title="${L('حذف المجلد','Delete folder')}" aria-label="${L('حذف المجلد','Delete folder')}" onclick="deleteWikiFolder(${cid},${folder.id})">${icon('trash',18)}</button>`:''}</div>
  <div style="padding:4px 12px">${list.map(wikiEntryCardHtml).join('')||`<div class="card muted">${L('لا مداخل هنا بعد','No entries here yet')}</div>`}</div>
  <div style="height:${isPreviewing(cid)?150:98}px"></div>${isPreviewing(cid)?previewJoinBarHtml(c):floatbarHtml(cid,d,c.joined)}`;
  pageScrollTo(0);
}
function wikiEntryHtml(p,cid){
  const m=typeof trendPostMedia==='function'?trendPostMedia(p):null;
  const mine=p.authorId===me.id;
  const hidden=!!p.hidden;
  const desc=(p.body||'').trim();
  const person=(u,when)=>`<button class="wiki-entry-person" onclick="openMemberProfile(${cid},${u.id})">${avatar(u,42)}<b>${nameTextHtml(u)}</b>${when?`<span class="when">${when}</span>`:''}</button>`;
  return `<div class="wiki-entry-page${hidden?' wiki-hidden':''}" data-post="${p.id}" data-comm="${cid}">
   <div class="wiki-entry-top">
    <button title="${L('رجوع','Back')}" aria-label="${L('رجوع','Back')}" onclick="wikiEntryBack(${cid})">${lang==='ar'?'›':'‹'}</button>
    <span class="page-top-title">${L('الويكي','Wiki')}</span>
    <button title="${L('خيارات المدخل','Entry options')}" aria-label="${L('خيارات المدخل','Entry options')}" onclick="postMenu(${p.id},${cid},${p.authorId},${!!p.canModerate},${!!p.featured},${!!p.hidden},this)" style="font-size:calc(19px*var(--fs,1));letter-spacing:2px">•••</button>
   </div>
   <div class="wiki-entry-hero">
    ${!hidden&&m&&!m.video?`<div class="wiki-entry-herobg" style="background-image:url(&quot;${esc(m.src)}&quot;)"></div>`:''}<div class="wiki-entry-herofade"></div>
    <div class="wiki-entry-cardbig${hidden?' hidden-card':''}">
     <div class="pic">${hidden?'':m&&!m.video?`<img decoding="async" src="${esc(m.src)}" alt="">`:icon('book',54)}</div>
     <div class="name">${hidden?L('محجوب','Hidden','Oculto'):esc(p.title||L('مدخل ويكي','Wiki entry'))}</div>
    </div>
    ${hidden?`<div class="wiki-hidden-caption">${L('اسم المدخل','Entry name','Nombre de la entrada')}</div><div class="wiki-hidden-title">${esc(p.title||L('مدخل ويكي','Wiki entry'))}</div>`:''}
    ${p.wikiCatalog&&p.wikiCatalog.status!=='none'?`<div class="wiki-entry-status">${wikiCatalogStatusHtml(p)}</div>`:''}
    <button class="wiki-like-btn ${p.liked?'liked':''}" onclick="likeWikiEntry(${p.id},${cid},this)">${p.liked?icon('heart',24):icon('heart-o',24)}${' '+L('إعجاب','Like','Me gusta')} <span class="cnt">${p.likes||0}</span></button>
   </div>
   <section class="wiki-entry-sec"><h3>${L('حول المدخل','About')}</h3>
    <div class="body">
     ${desc?`<div class="wiki-entry-about">${esc(desc)}</div>`:''}
     ${mine?`<button class="wiki-add-desc" style="${desc?'margin-top:16px':''}" onclick="openWikiDescription(${p.id},${cid})">+ ${desc?L('تعديل الوصف','Edit Description'):L('إضافة وصف','Add Description')}</button>`
       :desc?'':`<div class="wiki-entry-empty" style="text-align:center">${L('لا وصف بعد','No description yet')}</div>`}
     ${(p.gallery&&p.gallery.length)||(p.keywords&&p.keywords.length)||(p.infoFields&&p.infoFields.length)?`<div class="wiki-entry-extra" style="margin-top:14px">
       ${p.gallery&&p.gallery.length?`<div class="wiki-gallery">${p.gallery.map(g=>`<img decoding="async" src="${g}" alt="">`).join('')}</div>`:''}
       ${p.keywords&&p.keywords.length?`<div style="margin-top:9px">${p.keywords.map(k=>`<span class="kw-chip" style="margin-bottom:4px">${esc(k)}</span>`).join('')}</div>`:''}
       ${p.infoFields&&p.infoFields.length?`<table class="wiki-info-table">${p.infoFields.filter(f=>f.label||f.value).map(f=>`<tr><td>${esc(wikiInfoLabel(f.label))}</td><td>${esc(f.value)}</td></tr>`).join('')}</table>`:''}
      </div>`:''}
    </div>
    <div class="post-stars" aria-hidden="true"><span>✳</span><span>✳</span><span>✳</span><span>✳</span></div>
    ${isRuckusOfficialUser(p.author)?'':hidden?`<div class="give-props-wrap wiki-props-hidden">
     <button class="wiki-props-capsule" onclick="wikiEntryDonate(${p.id},${cid})"><span class="coins-top"><img decoding="async" src="${RIYAL_COIN}" alt=""><img decoding="async" src="${RIYAL_COIN}" alt=""></span><img decoding="async" src="${RIYAL_COIN}" alt=""><span class="props-total">${p.propsTotal||0}</span></button>
     ${(p.propsGiverCount||0)?`<div class="wiki-props-givers"><span class="avatars-over">${(p.propsGivers||[]).map(u=>avatar(u,46)).join('')}</span>${mine?L(p.propsGiverCount+' تبرعوا لك',p.propsGiverCount+(p.propsGiverCount===1?' user gave props to you':' users gave props to you'),p.propsGiverCount+(p.propsGiverCount===1?' usuario te dio props':' usuarios te dieron props')):L(p.propsGiverCount+' تبرعوا للكاتب',p.propsGiverCount+(p.propsGiverCount===1?' user gave props':' users gave props'),p.propsGiverCount+(p.propsGiverCount===1?' usuario dio props':' usuarios dieron props'))}</div>`:''}
    </div>`:`<div class="give-props-wrap">
     <button class="give-props-btn" onclick="wikiEntryDonate(${p.id},${cid})"><span class="props-coin"><img decoding="async" src="${RIYAL_COIN}" alt=""></span>${L('ادعم الكاتب','Give Props','Dar props','Dar props','Поддержать автора')}${p.propsTotal?` <span class="props-total">· ${p.propsTotal}</span>`:''}</button>
    </div>`}
    <section class="post-likes"><h3>${L('الإعجاب','Likes','Me gusta','Curtidas','Лайки')}<span>${p.likes||0}</span></h3>
     ${(p.likers&&p.likers.length)?`<div class="post-likers">${p.likers.map(u=>`<button title="${esc(memberDisplayName(u))}" onclick="openMemberProfile(${cid},${u.id})">${avatar(u,40)}</button>`).join('')}</div>`
       :`<div class="muted">${L('لا إعجاب بعد','No likes yet')}</div>`}
    </section>
   </section>
   <section class="wiki-entry-sec"><h3>${L('الكاتب','Author')}</h3>
    ${p.author?person(p.author,new Date(p.createdAt).toLocaleDateString(locale(),{day:'numeric',month:'short',year:'numeric'})):`<div class="wiki-entry-empty">${L('عضو','Member')}</div>`}
   </section>
   <section class="wiki-entry-sec"><h3>${L('المساهمون','Contributors')}</h3>
    ${(p.wikiContributors&&p.wikiContributors.length)?p.wikiContributors.map(u=>person(u,'')).join(''):`<div class="wiki-entry-empty">${L('لا مساهمين بعد','No contributors yet')}</div>`}
   </section>
   ${fakeAdCardHtml('post-end')}
   <section class="wiki-entry-sec"><h3>${L('التعليقات','Comments')} (${(p.commentsCount??(p.comments||[]).length)})</h3>
    <div class="wiki-entry-comments comments">
     ${commentsThreadHtml(p,cid)}
     ${commentComposerHtml(p,cid)}
    </div>
   </section>
   <div style="height:96px"></div>
  </div>${typeof postBottomBarHtml==='function'?postBottomBarHtml(p,cid):''}`;
}
async function openWikiEntry(pid,cid){
  if(postOpenGate(pid,cid))return;
  let p=(window._postCache||{})[pid]||wikiEntries(cid).find(x=>x.id===pid);
  try{const d=await api('/api/posts/'+pid);if(d.post)p=d.post;}catch(e){if(!p){toast(e.message);return;}}
  if(!p)return;
  window._postCache=window._postCache||{};window._postCache[pid]=p;
  wikiEntryState={pid,cid};startPostPresence(pid);
  closeSheet();
  recordCommunityScreen({type:'wikiEntry',cid,pid});syncGlobalNav();
  view.innerHTML=wikiEntryHtml(p,cid);
  {const box=postScrollEl();if(box)box.scrollTop=0;
   requestAnimationFrame(()=>{const b=postScrollEl();if(b&&wikiEntryState&&wikiEntryState.pid===pid)b.scrollTop=0;});}
  bindPosts(async()=>{
    try{const d=await api('/api/communities/'+cid);commData=d;curComm=d.community;
      const fresh=d.posts.find(x=>x.id===pid);if(fresh)window._postCache[pid]=fresh;}catch(e){}
    if(wikiEntryState&&wikiEntryState.pid===pid)openWikiEntry(pid,cid);
  },view);
}
async function wikiEntryBack(cid){
  wikiEntryState=null;stopPostPresence(true);
  if(navStack.length>1&&(await navBack()))return;
  openCommunity(cid,'wiki');
}
async function likeWikiEntry(pid,cid,btn){
  if(previewGate(cid))return;
  if(btn.disabled)return;btn.disabled=true;
  try{const d=await post(`/api/posts/${pid}/like`);
    if(d.post){window._postCache[pid]=d.post;applyRepUpdate(d.post.communityId,d.post.authorId,d.authorRep,d.authorLevel);openWikiEntry(pid,cid);return;}
  }catch(e){toast(e.message);}
  btn.disabled=false;
}
function wikiEntryDonate(pid,cid){
  if(previewGate(cid))return;
  const p=(window._postCache||{})[pid];if(!p)return;
  if(p.authorId===me.id){toast(L('هذا مجموع عملات دعم مدخلك','This is the total coin support for your entry'));return;}
  if(p.author)donateProfileCache[p.authorId]={id:p.authorId,name:memberDisplayName(p.author),username:p.author.username||'',avatar:p.author.avatar||'',color:p.author.color,accent:p.author.accent,frame:p.author.frame,plus:!!p.author.plus,plusLogoVisible:p.author.plusLogoVisible!==false,online:!!p.author.online};
  openDonate(p.authorId,cid,pid);
}
function postDonate(pid){
  const p=(window._postCache||{})[pid];if(!p)return;
  if(previewGate(p.communityId))return;
  if(p.authorId===me.id){toast(L('هذا مجموع عملات دعم منشورك: ','This is the total coin support for your post: ')+(p.propsTotal||0));return;}
  if(p.author)donateProfileCache[p.authorId]={id:p.authorId,name:memberDisplayName(p.author),username:p.author.username||'',avatar:p.author.avatar||'',color:p.author.color,accent:p.author.accent,frame:p.author.frame,plus:!!p.author.plus,plusLogoVisible:p.author.plusLogoVisible!==false,online:!!p.author.online};
  openDonate(p.authorId,p.communityId,pid);
}
function openWikiDescription(pid,cid){
  const p=(window._postCache||{})[pid];if(!p)return;
  openSheet(`<h3>${L('وصف المدخل','Entry description')}</h3>
   <textarea id="wikiDesc" rows="5" maxlength="1000" placeholder="${L('اكتب وصف المدخل…','Write the entry description…')}">${esc(p.body||'')}</textarea>
   <div class="row" style="margin-top:10px"><button class="btn grow" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>
   <button class="btn primary grow" onclick="saveWikiDescription(${pid},${cid})">${L('حفظ الوصف','Save description')}</button></div>`);
  const t=$('#wikiDesc');if(t)t.focus();
}
async function saveWikiDescription(pid,cid){
  const p=(window._postCache||{})[pid];if(!p)return;
  try{const d=await post(`/api/posts/${pid}/edit`,{title:p.title||'',body:$('#wikiDesc').value,scheduledAt:p.scheduledAt||0});
    if(d.post)window._postCache[pid]=d.post;
    closeSheet();toast(L('انحفظ الوصف','Description saved'));openWikiEntry(pid,cid);
  }catch(e){toast(e.message);}
}
async function toggleWikiPin(pid,cid){
  if(previewGate(cid))return;
  try{const d=await post(`/api/posts/${pid}/wiki-pin`,{});
    if(window._postCache)window._postCache[pid]=d.post;
    toast(d.post.wikiPinnedByMe?L('ثُبّت في بروفايلك','Pinned to your profile'):L('أُزيل من بروفايلك','Removed from your profile'));
    openWikiEntry(pid,cid);
  }catch(e){toast(e.message);}
}
function openWikiSubmit(pid,cid){
  closePostMenuDrop();
  openSheet(`<h3>${L('إرسال المدخل للكاتالوج','Submit entry to the catalog')}</h3>
   <p class="muted" style="line-height:1.8">${L('إذا قبلت الإدارة مدخلك بيظهر في مجلد بالكاتالوج، ويقدر الأعضاء يساهمون فيه ويثبتونه في بروفايلاتهم.','If the admins approve your entry it will appear in a catalog folder, and members can contribute to it and pin it to their profiles.')}</p>
   <textarea id="wikiNote" rows="3" maxlength="500" placeholder="${L('ملاحظة للإدارة (اختياري)','Note to the admins (optional)')}"></textarea>
   <div class="row" style="margin-top:10px"><button class="btn grow" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>
   <button class="btn primary grow" onclick="sendWikiSubmit(${pid},${cid})">${L('إرسال','Submit')}</button></div>`,null,true);
}
async function sendWikiSubmit(pid,cid){
  try{const d=await post(`/api/posts/${pid}/wiki-submit`,{note:$('#wikiNote').value});
    if(d.post){window._postCache=window._postCache||{};window._postCache[pid]=d.post;
      if(commData&&Array.isArray(commData.posts)){const i=commData.posts.findIndex(p=>p.id===pid);if(i>=0)commData.posts[i]={...commData.posts[i],...d.post};}}
    closeSheet();toast(L('وصل طلبك للإدارة، بنعلمك بالنتيجة','Your request reached the admins; we will let you know the result'));
    // Stay exactly where the member submitted from (profile, wiki
    // entry, or catalog) instead of navigating out to community wiki.
  }catch(e){toast(e.message);}
}
function openWikiSubmitPicker(cid){
  if(previewGate(cid))return;
  const mine=wikiEntries(cid).filter(p=>p.authorId===me.id);
  openSheet(`<h3>${L('أرسل مدخل الويكي حقك','Submit your wiki entry')}</h3>
   ${mine.map(p=>`<button class="wiki-pick-row" onclick="openWikiSubmit(${p.id},${cid})">${wikiEntryThumb(p)}<span class="grow">${esc(p.title||L('مدخل ويكي','Wiki entry'))}</span>${icon('chev',18)}</button>`).join('')
     ||`<p class="muted" style="line-height:1.8">${L('ما عندك مدخل ويكي جاهز للإرسال بعد. اصنع واحدًا أولًا ثم أرسله للكاتالوج.','You have no wiki entry ready to submit yet. Create one first, then submit it to the catalog.')}</p>`}
   <button class="btn primary block" style="margin-top:14px" onclick="closeSheet();openCreatePost(${cid},'wiki')">${icon('plus',16)} ${L('مدخل ويكي جديد','New wiki entry')}</button>
   <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,null,true);
}
function wikiCatalogMenu(cid){
  if(previewGate(cid))return;
  openSheet(`<h3>${L('خيارات الويكي','Wiki options')}</h3>
   <button class="sheet-item" onclick="openWikiFolderCreate(${cid})">${icon('folder',18)} ${L('إضافة مجلد','Add a folder')}</button>
   <button class="sheet-item" onclick="openWikiBackground(${cid})">${icon('image',18)} ${L('تغيير خلفية صفحة الويكي','Change wiki page background')}</button>
   <button class="sheet-item" onclick="closeSheet();openWikiSubmissions(${cid})">${icon('check',18)} ${L('طلبات الويكي','Wiki submissions')}</button>
   <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,null,true);
}
function wikiBgPickerHtml(current){
  wikiBgChoice=current||'';
  const presets=[['','#3b2a7a',L('الافتراضية','Default')],['preset:violet-stars','#4c1d95',''],['preset:pink-waves','#9d174d',''],['preset:sky','#0369a1',''],['preset:navy-circles','#1e3a8a',''],
    ['#5b1220','#5b1220',''],['#14532d','#14532d',''],['#7c2d12','#7c2d12',''],['#111827','#111827','']];
  return `<div class="row" style="flex-wrap:wrap;gap:9px;margin:10px 0" id="wikiBgRow">
   ${presets.map(([v,col])=>`<button type="button" data-bg="${v}" onclick="pickWikiBg(this,'${v}')" style="width:52px;height:52px;border-radius:8px;background:${col};border:3px solid ${wikiBgChoice===v?'#22c55e':'#ffffff33'};color:#fff;font-weight:900">${wikiBgChoice===v?'✓':''}</button>`).join('')}
   <label class="btn" style="display:inline-flex;align-items:center;gap:6px">${icon('image',16)} ${L('صورة من الجهاز','Image from device')}
     <input type="file" accept="image/*" class="hidden" onchange="wikiBgFile(this)"></label>
   <span class="muted" id="wikiBgName">${/^(data:image\/|\/img\/)/.test(String(wikiBgChoice))?L('صورة مختارة','Image chosen'):''}</span></div>`;
}
function pickWikiBg(btn,v){
  wikiBgChoice=v;
  document.querySelectorAll('#wikiBgRow [data-bg]').forEach(b=>{b.style.borderColor=b===btn?'#22c55e':'#ffffff33';b.textContent=b===btn?'✓':'';});
  const n=$('#wikiBgName');if(n)n.textContent='';
}
async function wikiBgFile(input){
  const f=input.files&&input.files[0];if(!f)return;
  wikiBgChoice=await fileToDataUrl(f,1600);
  document.querySelectorAll('#wikiBgRow [data-bg]').forEach(b=>{b.style.borderColor='#ffffff33';b.textContent='';});
  const n=$('#wikiBgName');if(n)n.textContent=L('صورة مختارة','Image chosen');
}
function openWikiFolderCreate(cid){
  openSheet(`<h3>${L('مجلد ويكي جديد','New wiki folder')}</h3>
   <input id="wikiFolderLabel" maxlength="40" placeholder="${L('اسم المجلد','Folder name')}">
   <p class="muted" style="margin-top:8px">${L('خلفية المجلد','Folder background')}</p>
   ${wikiBgPickerHtml('')}
   <div class="row"><button class="btn grow" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>
   <button class="btn primary grow" onclick="saveWikiFolder(${cid})">${L('حفظ المجلد','Save folder')}</button></div>`,null,true);
}
async function saveWikiFolder(cid){
  const label=$('#wikiFolderLabel').value.trim();
  if(!label){toast(L('اسم المجلد مطلوب','Folder name is required'));return;}
  try{await post(`/api/communities/${cid}/wiki-folders`,{label,background:wikiBgChoice});
    closeSheet();toast(L('انصنع المجلد','Folder created'));openCommunity(cid,'wiki',true);
  }catch(e){toast(e.message);}
}
async function deleteWikiFolder(cid,fid){
  if(!confirm(L('حذف هذا المجلد؟ المداخل المقبولة تبقى في الكل المميز دون مجلد.','Delete this folder? Approved entries stay in All Curated without a folder.')))return;
  try{await post(`/api/communities/${cid}/wiki-folders`,{deleteId:fid});
    toast(L('انحذف المجلد','Folder deleted'));openCommunity(cid,'wiki',true);
  }catch(e){toast(e.message);}
}
function openWikiBackground(cid){
  const c=commData&&commData.community;
  openSheet(`<h3>${L('خلفية صفحة الويكي','Wiki page background')}</h3>
   ${wikiBgPickerHtml(c?c.wikiBackground||'':'')}
   <div class="row"><button class="btn grow" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>
   <button class="btn primary grow" onclick="saveWikiBackground(${cid})">${L('حفظ الخلفية','Save background')}</button></div>`,null,true);
}
async function saveWikiBackground(cid){
  try{await post(`/api/communities/${cid}/wiki-background`,{background:wikiBgChoice});
    closeSheet();toast(L('انحفظت الخلفية','Background saved'));openCommunity(cid,'wiki',true);
  }catch(e){toast(e.message);}
}
async function openWikiSubmissions(cid,tab='pending'){
  try{
    const d=await api(`/api/communities/${cid}/wiki-submissions`);
    wikiSubState={cid,tab,...d};
    renderWikiSubmissions();
  }catch(e){toast(e.message);}
}
function renderWikiSubmissions(){
  const st=wikiSubState;if(!st)return;
  const list=st.tab==='pending'?st.pending:st.all;
  const card=p=>{
    window._postCache=window._postCache||{};window._postCache[p.id]=p;
    const cat=p.wikiCatalog||{};
    const dup=!!(p.wikiRequest&&p.wikiRequest.duplicate);
    return `<div class="wreq-card">
     <div class="wreq-main"><button class="wreq-thumb" onclick="openWikiEntry(${p.id},${st.cid})">${wikiEntryThumb(p)}<span class="wreq-thumb-name">${esc(p.title||L('مدخل ويكي','Wiki entry'))}</span></button>
      <div class="wreq-info">
       <div class="wreq-author">${avatar(p.author,22,'',{noDot:true,noFrame:true})}<span>${nameTextHtml(p.author)}</span><span class="wreq-time">${cat.submittedAt?postRelTime(cat.submittedAt):''}</span></div>
       ${dup?`<span class="wreq-dup">${L('طلب مكرر','Duplicate request')}</span>`:''}
       ${cat.note?`<p class="wreq-note">${L('ملاحظة الكاتب','Author note')}: ${esc(cat.note)}</p>`:''}
      </div></div>
     ${cat.status==='pending'?`<div class="wreq-btns">
       <button class="btn wiki-reject" onclick="rejectWiki(${p.id},${p.wikiRequest?p.wikiRequest.id:0})">${L('رفض','Reject')}</button>
       <button class="btn wiki-approve" onclick="openWikiApprove(${p.id},${p.wikiRequest?p.wikiRequest.id:0},${!!(p.wikiRequest&&p.wikiRequest.inCatalog)})">${L('قبول','Approve')}</button></div>`
     :cat.status==='approved'||cat.status==='rejected'?`<div class="wreq-strip ${cat.status}">${cat.status==='approved'?L('مقبول','Approved'):L('مرفوض','Rejected')}</div>${cat.status==='approved'&&!p.wikiRequest?`<button class="wreq-move" onclick="openWikiPickFolder(${p.id},true)">${icon('folder',16)} ${L('نقل لمجلد ثانٍ','Move to another folder')}</button>`:''}`:''}
    </div>`;};
  recordCommunityScreen({type:'wikiSubmissions',cid:st.cid});syncGlobalNav();
  view.innerHTML=`<div class="wreq-page"><div class="wreq-head">
    <div class="row"><button class="wreq-back" onclick="openCommunity(${st.cid},'wiki')" aria-label="${L('رجوع','Back')}">›</button>
    <h2>${L('طلبات الويكي','Wiki submissions')}</h2><span style="width:40px"></span></div>
    <div class="wreq-tabs">
      <button class="${st.tab==='pending'?'on':''}" onclick="openWikiSubmissions(${st.cid},'pending')">${L('المعلّقة','Pending')} ${st.pending.length}</button>
      <button class="${st.tab==='all'?'on':''}" onclick="openWikiSubmissions(${st.cid},'all')">${L('الكل','All')} ${st.all.length}</button>
    </div></div>
  <div class="wreq-list">${list.map(card).join('')||`<div class="wreq-empty">${st.tab==='pending'?L('لا طلبات معلقة','No pending submissions'):L('لا طلبات بعد','No submissions yet')}</div>`}</div></div>
  ${floatbarHtml(st.cid,commData,true)}`;
  pageScrollTo(0);
}
function wikiAlreadyDecided(e){
  if(!/انحسم|already decided/i.test(e.message||''))return false;
  openSheet(`<h3 style="text-align:center">${L('هذا الطلب انحسم أصلًا','This request was already decided')}</h3>
   <button class="sheet-item" style="justify-content:center;color:#2563eb;font-weight:900" onclick="closeSheet()">${L('حسنًا','OK')}</button>`);
  const st=wikiSubState;if(st)openWikiSubmissions(st.cid,st.tab);
  return true;
}
function openWikiApprove(pid,requestId=0,inCatalog=false){
  if(requestId&&inCatalog){
    wikiPickState={pid,move:false,folderId:0,requestId,decision:''};
    openSheet(`<p style="text-align:center;color:#9a6a00;font-weight:900;margin:0">${L('المدخل في الكاتالوج أصلًا','The entry is already in the catalog')}</p>
     <h3 style="text-align:center;line-height:1.7">${L('استبدال الموجود ولا إضافة جديد؟','Replace the existing one, or add it as new?')}</h3>
     <button class="wdup-gold" onclick="chooseWikiDuplicate('replace')">${L('استبدال الموجود','Replace existing')}</button>
     <button class="wdup-purple" onclick="chooseWikiDuplicate('add')">${L('إضافة جديد','Add as new')}</button>
     <button class="sheet-item" style="justify-content:center" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`);
    return;
  }
  openWikiPickFolder(pid,false,requestId);
}
function chooseWikiDuplicate(decision){
  if(!wikiPickState)return;
  const {pid,requestId}=wikiPickState;
  openWikiPickFolder(pid,false,requestId,decision);
}
function openWikiPickFolder(pid,move=false,requestId=0,decision=''){
  const st=wikiSubState;if(!st)return;
  wikiPickState={pid,move,folderId:0,requestId,decision};
  const folders=st.folders||[];
  openSheet(`<h3>${L('اختر المجلد','Pick a folder')}</h3>
   ${folders.map(f=>`<button class="wiki-pick-row" data-folder="${f.id}" onclick="pickWikiFolder(${f.id})">
     <span class="menu-ic" style="background:#f59e0b">${icon('folder',18)}</span>
     <span class="grow">${esc(f.label)}</span><span class="wiki-pick-radio"></span></button>`).join('')
     ||`<p class="muted" style="line-height:1.8">${L('ما فيه مجلدات بعد. اصنع مجلدًا أولًا ثم اقبل المدخل فيه.','No folders yet. Create a folder first, then approve the entry into it.')}</p>`}
   <button class="btn block" style="margin-top:12px" onclick="openWikiFolderCreate(${st.cid})">${icon('plus',16)} ${L('مجلد جديد','New folder')}</button>
   <div class="row" style="margin-top:12px"><button class="btn grow" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>
   <button class="btn wiki-approve grow" onclick="confirmWikiApprove()">${move?L('نقل','Move'):L('قبول ووضع في المجلد','Approve into folder')}</button></div>`);
}
function pickWikiFolder(fid){
  if(wikiPickState)wikiPickState.folderId=fid;
  document.querySelectorAll('[data-folder]').forEach(b=>{
    const on=+b.dataset.folder===fid;b.classList.toggle('on',on);
    const r=b.querySelector('.wiki-pick-radio');if(r)r.textContent=on?'✓':'';});
}
async function confirmWikiApprove(){
  const st=wikiSubState,pk=wikiPickState;if(!st||!pk)return;
  if(!pk.folderId){toast(L('اختر مجلدًا أولًا','Pick a folder first'));return;}
  try{const r=await post(`/api/posts/${pk.pid}/wiki-review`,{action:pk.move?'move':'approve',folderId:pk.folderId,requestId:pk.requestId||0,decision:pk.decision||''});
    closeSheet();toast((pk.move?L('اننقل المدخل','Entry moved'):pk.decision==='replace'?L('استُبدل المدخل الموجود في الكاتالوج','Existing catalog entry replaced'):pk.decision==='add'?L('أُضيف كمدخل جديد في الكاتالوج','Added as a new catalog entry'):L('قُبل المدخل وانحط في المجلد','Entry approved into the folder'))+(r&&r.repAwarded?L(' — +'+r.repAwarded+' شعبية للكاتب',' — +'+r.repAwarded+' popularity for the author'):''));
    openWikiSubmissions(st.cid,st.tab);
  }catch(e){if(!wikiAlreadyDecided(e))toast(e.message);}
}
async function rejectWiki(pid,requestId=0){
  const st=wikiSubState;if(!st)return;
  const reason=prompt(L('سبب الرفض (اختياري، يوصل للكاتب)','Rejection reason (optional, sent to the author)'),'');
  if(reason===null)return;
  try{await post(`/api/posts/${pid}/wiki-review`,{action:'reject',reason,requestId});
    toast(L('رُفض الطلب','Submission rejected'));openWikiSubmissions(st.cid,st.tab);
  }catch(e){if(!wikiAlreadyDecided(e))toast(e.message);}
}

window.__wikiChunk={openWikiFolder,openWikiEntry,openWikiSubmissions};
