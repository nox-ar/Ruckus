/* search chunk: lazy-loaded by app.js on first use. */
async function algoliaSearch(q){
  if(!algoliaCfg||Date.now()-algoliaCfgAt>50*60*1000){algoliaCfg=await api('/api/search/config');algoliaCfgAt=Date.now();}
  if(!algoliaCfg.enabled)throw new Error('algolia off');
  const r=await fetch(algoliaCfg.host+'/1/indexes/*/queries',{method:'POST',headers:{'X-Algolia-API-Key':algoliaCfg.apiKey,'X-Algolia-Application-Id':algoliaCfg.appId,'Content-Type':'application/json'},body:JSON.stringify({requests:[{indexName:algoliaCfg.communitiesIndex,query:q,hitsPerPage:20},...(algoliaCfg.usersIndex?[{indexName:algoliaCfg.usersIndex,query:q,hitsPerPage:20}]:[])]})});
  if(!r.ok)throw new Error('algolia '+r.status);
  const d=await r.json(),res=d.results||[];
  const cids=(res[0]&&res[0].hits||[]).map(h=>h.id),uids=(res[1]&&res[1].hits||[]).map(h=>h.id);
  return api('/api/search/hydrate?communityIds='+cids.join(',')+'&userIds='+uids.join(','));
}
async function openSearch(scopeCid=null){
  const cid=isCommunityLocked()?lockedCommunityId:(scopeCid||null);
  if(cid){
    openSheet(`<h3>${L('بحث داخل المجتمع','Search in community','Buscar en la comunidad','Buscar na comunidade','Поиск в сообществе')}</h3><p class="muted" style="margin-bottom:9px">${L('النتائج من هذا المجتمع فقط. للبحث العالمي اخرج بـExit من القائمة الجانبية.','Results are from this community only. Exit from the side menu for global search.','Los resultados son solo de esta comunidad. Sal desde el menú lateral para buscar en todo.','Os resultados são só desta comunidade. Saia pelo menu lateral para buscar em tudo.','Результаты только из этого сообщества. Выйдите через боковое меню для глобального поиска.')}</p><input id="q" placeholder="${L('ابحث عن عضو أو منشور في المجتمع','Search for a member or post in the community','Busca un miembro o publicación en la comunidad','Busque um membro ou publicação na comunidade','Поиск участника или поста в сообществе')}"><div id="res"></div>`);
    $('#q').focus();
    let searchDeb=null,searchSeq=0;
    $('#q').oninput=()=>{const q=$('#q').value.trim();const seq=++searchSeq;
      clearTimeout(searchDeb);
      if(q.length<2){$('#res').innerHTML='';return;}
      searchDeb=setTimeout(async()=>{
      let d;try{d=await api('/api/search?q='+encodeURIComponent(q)+'&communityId='+cid);}
      catch(e){return;}
      if(seq!==searchSeq||!$('#res')||$('#q').value.trim()!==q)return;
      $('#res').innerHTML=
        d.users.map(u=>`<button class="mrow" onclick="closeSheet();openMemberProfile(${cid},${u.id})">${avatar(u,38)}<span class="grow">${nameHtml(u)}<br><span class="muted">${esc(u.username)}</span></span></button>`).join('')+
        d.posts.map(post=>`<button class="mrow" onclick="closeSheet();openPostPage(${post.id},${post.communityId})"><span class="grow"><b>${esc(post.title||L('منشور','Post','Publicación','Post','Пост'))}</b><br><span class="muted">${esc(post.body.slice(0,90))}</span></span></button>`).join('')||`<p class="muted">${L('لا نتائج','No results','Sin resultados','Sem resultados','Нет результатов')}</p>`;},220);};
    return;
  }
  /* Global search is a FULL PAGE (like Communities), not a bottom
     sheet: Communities is the base tab (trending before typing),
     Users is the second tab and lists the app's registered members
     (newest first) before typing. */
  clearTimers();
  recordScreen({type:'globalSearch'});
  syncGlobalNav();
  let gtab=(window.__gsearchTab==='users')?'users':'communities',gdata=null,registered=null;
  const commRow=c=>`<button class="gsearch-row" onclick="openCommunity(${c.id})">
    ${c.cover||c.cardBanner?`<img decoding="async" class="gsearch-cover" src="${c.cover||c.cardBanner}" alt="">`:`<span class="gsearch-cover" style="display:flex;align-items:center;justify-content:center;${c.official?`background:linear-gradient(165deg,${commThemeColor(c)},${commThemeDark(c)})`:''}">${commIcon(c,52)}</span>`}
    <span class="grow"><b style="font-size:16px">${esc(commDisplayName(c))}</b><br>
    <span class="gsearch-id">Ruckus ID: ${esc(c.slug||'')}</span><br>
    <span class="muted" style="color:#b9b3e6">${c.members} ${L('عضو','members','miembros')}${c.language?' | '+esc(c.language):''}</span><br>
    ${(c.topics||[]).slice(0,2).map(x=>`<span class="gsearch-tag">${esc(x)}</span>`).join('')}
    <span class="gsearch-desc" style="display:block;color:#e6e2ff;font-size:13px;margin-top:3px">${esc(c.tagline||c.description||'')}</span></span></button>`;
  const userRow=u=>`<button class="gsearch-row" style="align-items:center" onclick="openGlobalProfile(${u.id})">${avatar(u,46)}<span class="grow">${nameHtml(u)}<br><span class="muted" style="color:#b9b3e6">${esc(u.username)}</span></span></button>`;
  const render=()=>{
    if(!document.getElementById('gsearchPage'))return;
    document.querySelectorAll('.gsearch-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===gtab));
    $('#q').placeholder=gtab==='communities'?L('كلمات / رابط / معرّف Ruckus','Keywords / Link / Ruckus ID','Palabras / enlace / ID de Ruckus','Palavras / link / ID do Ruckus','Ключевые слова / ссылка / ID Ruckus'):L('ابحث عن الأشخاص بالنيك نيم أو المعرّف','Search people by nickname or ID','Busca personas por apodo o ID','Busque pessoas pelo apelido ou ID','Поиск людей по нику или ID');
    const q=$('#q').value.trim();
    if(q.length<2){
      if(gtab==='communities'){
        const comms=((boot&&boot.communities)||[]).filter(c=>!c.archived);
        $('#res').innerHTML=`<p class="gsearch-sec">${L('الرائج','Trending','Tendencias')}</p>`+comms.map(commRow).join('');
      }else if(registered===null){
        $('#res').innerHTML=`<p class="gsearch-sec">${L('جارٍ تحميل الأعضاء…','Loading members…','Cargando miembros…')}</p>`;
      }else{
        $('#res').innerHTML=`<p class="gsearch-sec">${L('الأعضاء المسجلون بالتطبيق','Registered members','Miembros registrados')} (${registered.length})</p>`
          +(registered.map(userRow).join('')||`<p class="gsearch-sec">${L('لا أعضاء بعد','No members yet','Aún no hay miembros')}</p>`);
      }
      return;
    }
    if(!gdata)return;
    $('#res').innerHTML=(gtab==='communities'?gdata.communities.map(commRow).join(''):gdata.users.map(userRow).join(''))
      ||`<p class="gsearch-sec">${L('لا نتائج','No results','Sin resultados')}</p>`;
  };
  view.innerHTML=`<div class="gsearch-page" id="gsearchPage">
    <div class="gsearch-head">
      <div class="gsearch-top">
        <button type="button" class="gsearch-back" aria-label="${L('رجوع','Back','Volver')}" onclick="navBack()">${icon('back',24)}</button>
        <input id="q" type="search" placeholder="" autocomplete="off">
        <button type="button" class="gsearch-cancel" onclick="navBack()">${L('إلغاء','Cancel','Cancelar')}</button>
      </div>
      <div class="gsearch-tabs">
        <button type="button" data-t="communities">${L('المنتديات','Communities','Comunidades')}</button>
        <button type="button" data-t="users">${L('الأعضاء','Users','Usuarios')}</button>
      </div>
    </div>
    <div class="gsearch-body"><div id="res"></div></div>
  </div>`;
  window.scrollTo(0,0);
  document.querySelectorAll('.gsearch-tabs button').forEach(b=>b.onclick=()=>{gtab=b.dataset.t;window.__gsearchTab=gtab;render();$('#q').focus();});
  let deb=null,searchSeq=0;
  $('#q').oninput=()=>{clearTimeout(deb);const q=$('#q').value.trim();const seq=++searchSeq;
    if(q.length<2){gdata=null;render();return;}
    deb=setTimeout(async()=>{
      let data=null;
      try{data=await algoliaSearch(q);}
      catch(e){try{data=await api('/api/search?q='+encodeURIComponent(q));}catch(_){data=null;}}
      /* A slower earlier query must never overwrite a newer one. */
      if(seq!==searchSeq||!document.getElementById('gsearchPage')
         ||$('#q').value.trim()!==q)return;
      gdata=data||{communities:[],users:[]};render();},220);};
  render();$('#q').focus();
  /* Registered members for the Users tab, fetched up front so the
     tab is instant; empty query = newest registered first. */
  const registeredSeq=searchSeq;
  api('/api/search?q=').then(d=>{registered=d.users||[];render();}).catch(()=>{registered=[];render();});
}

window.__searchChunk={openSearch};
