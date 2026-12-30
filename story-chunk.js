/* ===== Stories (الستوري) — Instagram-style ephemeral stories =====
   Camera (tap = photo, hold = video up to 30s), gallery, flash,
   flip camera, text with fonts, filters, layout 1/2/4, full-screen
   viewer with progress bars, like, reply into the private DM,
   24h expiry (server), gradient ring on the profile picture. */
/* Instagram filters from the instagram.css library (picturepan2,
   MIT — vendored namespaced in app.css as .story-igf-*): the class
   on the media cell does filter + colour overlay, exactly like the
   library's <figure class="filter-…">. Legacy keys stay renderable
   for old stories but are no longer offered. */
const STORY_IG_FILTERS=["1977", "aden", "amaro", "ashby", "brannan", "brooklyn", "charmes", "clarendon", "crema", "dogpatch", "earlybird", "gingham", "ginza", "hefe", "helena", "hudson", "inkwell", "juno", "kelvin", "lark", "lofi", "ludwig", "maven", "mayfair", "moon", "nashville", "perpetua", "poprocket", "reyes", "rise", "sierra", "skyline", "slumber", "stinson", "sutro", "toaster", "valencia", "vesper", "walden", "willow", "xpro-ii"];
const STORY_FILTER_DEFS=[
 ['none',L('طبيعي','Normal','Normal','Normal','Обычный'),'none'],
 ['1977','1977','none',1],
 ['aden','Aden','none',1],
 ['amaro','Amaro','none',1],
 ['ashby','Ashby','none',1],
 ['brannan','Brannan','none',1],
 ['brooklyn','Brooklyn','none',1],
 ['charmes','Charmes','none',1],
 ['clarendon','Clarendon','none',1],
 ['crema','Crema','none',1],
 ['dogpatch','Dogpatch','none',1],
 ['earlybird','Earlybird','none',1],
 ['gingham','Gingham','none',1],
 ['ginza','Ginza','none',1],
 ['hefe','Hefe','none',1],
 ['helena','Helena','none',1],
 ['hudson','Hudson','none',1],
 ['inkwell','Inkwell','none',1],
 ['juno','Juno','none',1],
 ['kelvin','Kelvin','none',1],
 ['lark','Lark','none',1],
 ['lofi','Lo-Fi','none',1],
 ['ludwig','Ludwig','none',1],
 ['maven','Maven','none',1],
 ['mayfair','Mayfair','none',1],
 ['moon','Moon','none',1],
 ['nashville','Nashville','none',1],
 ['perpetua','Perpetua','none',1],
 ['poprocket','Poprocket','none',1],
 ['reyes','Reyes','none',1],
 ['rise','Rise','none',1],
 ['sierra','Sierra','none',1],
 ['skyline','Skyline','none',1],
 ['slumber','Slumber','none',1],
 ['stinson','Stinson','none',1],
 ['sutro','Sutro','none',1],
 ['toaster','Toaster','none',1],
 ['valencia','Valencia','none',1],
 ['vesper','Vesper','none',1],
 ['walden','Walden','none',1],
 ['willow','Willow','none',1],
 ['xpro-ii','X-Pro II','none',1],
 ['warm',L('دافئ','Warm','Cálido','Quente','Тёплый'),'sepia(.35) saturate(1.3) hue-rotate(-8deg) brightness(1.05)'],
 ['cool',L('بارد','Cool','Frío','Frio','Холодный'),'saturate(1.1) hue-rotate(12deg) brightness(1.03) contrast(1.05)'],
 ['mono',L('أبيض وأسود','B&W','B/N','P&B','Ч/Б'),'grayscale(1) contrast(1.08)'],
 ['vivid',L('زاهي','Vivid','Vivo','Vivo','Яркий'),'saturate(1.65) contrast(1.12)'],
 ['fade',L('باهت','Fade','Suave','Suave','Блёклый'),'contrast(.85) brightness(1.12) saturate(.75)'],
 ['noir',L('ليلي','Noir','Noir','Noir','Нуар'),'grayscale(.6) contrast(1.35) brightness(.88)']];
const storyFilterCss=k=>(STORY_FILTER_DEFS.find(f=>f[0]===k)||STORY_FILTER_DEFS[0])[2];
const storyFilterClass=k=>STORY_IG_FILTERS.includes(k)?' story-igf story-igf-'+k:'';
function storyFilterPickerHtml(fn){
  const it=(storyDraft.items||[]).find(i=>i&&(i.src||i.poster));
  const sample=it?`<img decoding="async" src="${esc(it.type==='video'?(it.poster||''):it.src)}" alt="">`
    :'<span class="story-filter-sample"></span>';
  return `<div class="story-filter-strip">${STORY_FILTER_DEFS
    .filter(f=>f[0]==='none'||f[3]).map(f=>
    `<button class="story-filter-item${storyDraft.filter===f[0]?' on':''}"
      onclick="${fn}('${f[0]}')">
      <span class="story-filter-ring"><span class="story-filter-thumb${storyFilterClass(f[0])}">${sample}</span>
      ${storyDraft.filter===f[0]?`<span class="story-filter-check"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg></span>`:''}</span>
      <small>${f[1]}</small></button>`).join('')}</div>`;
}
function applyStoryFilterClasses(root,k){
  if(!root)return;
  root.querySelectorAll('.story-grid-cell,.story-cam-cell.filled,.story-cam-cell.current,.story-cam-wrap')
    .forEach(c=>{
      c.className=c.className.replace(/\s*story-igf(-[a-z0-9-]+)?/g,'');
      if(storyFilterClass(k))c.className+=storyFilterClass(k);});
  root.querySelectorAll('#storyStage .story-grid-cell img,#storyStage .story-grid-cell video,.story-cam-cell img,.story-cam-cell video')
    .forEach(m=>m.style.filter=storyFilterCss(k));
}
/* Instagram text fonts (owner screenshot 2026-12-29): the carousel
   names stay English like Instagram's — Modern, Classic, Signature… */
const STORY_FONT_DEFS=[
 ['modern','Modern',"'Alexandria',-apple-system,sans-serif"],
 ['classic','Classic',"Georgia,'Times New Roman',serif"],
 ['signature','Signature',"'Segoe Script','Brush Script MT','Apple Chancery',cursive"],
 ['editor','Editor',"'Outfit','Alexandria',sans-serif"],
 ['poster','Poster',"'Archivo Black','Alexandria',sans-serif"],
 ['bubble','Bubble',"'Baloo Bhaijaan 2','Alexandria',sans-serif"],
 ['deco','Deco',"'Readex Pro','Alexandria',sans-serif"],
 ['typewriter','Typewriter',"'Courier New',monospace"],
 ['strong','Strong',"'Alexandria',sans-serif"]];
const STORY_FONT_ALIAS={default:'modern',bold:'bubble',round:'deco',mono:'typewriter'};
const storyFontKey=k=>STORY_FONT_ALIAS[k]||(STORY_FONT_DEFS.some(f=>f[0]===k)?k:'modern');
const storyFontCss=k=>(STORY_FONT_DEFS.find(f=>f[0]===storyFontKey(k))||STORY_FONT_DEFS[0])[2];
const storyTextDefaults=()=>({value:'',font:'modern',color:'#ffffff',bg:false,bgMode:0,
  italic:false,outline:false,glow:false,align:'center',anim:'none',location:'',x:50,y:50,size:34});
/* Instagram text animation (owner 2026-12-29): tap the animation
   tool, pick one, it previews in the editor and plays for viewers.
   Typewriter/wave split by WORD so Arabic letters stay joined. */
const STORY_TEXT_ANIMS=[['none',()=>L('بدون','None','Ninguna','Nenhuma','Нет')],
 ['fade',()=>L('ظهور','Fade','Aparecer','Surgir','Появление')],
 ['pop',()=>L('تكبير','Pop','Zoom','Zoom','Всплытие')],
 ['slide',()=>L('انزلاق','Slide','Deslizar','Deslizar','Слайд')],
 ['type',()=>L('كتابة','Typewriter','Escribir','Digitar','Печать')],
 ['bounce',()=>L('نط','Bounce','Rebote','Quicar','Прыжок')],
 ['wave',()=>L('موجة','Wave','Onda','Onda','Волна')]];
const storyTextAnim=k=>STORY_TEXT_ANIMS.some(a=>a[0]===k)?k:'none';
function storyTextAnimInner(t){
  const v=esc(t.value||'');
  if(!['type','wave'].includes(storyTextAnim(t.anim)))return v;
  return v.split(/(\s+)/).map((w,i)=>w.trim()
    ?`<span class="story-anim-word" style="animation-delay:${(i*0.09).toFixed(2)}s">${w}</span>`:w).join('');
}
const storyInkOn=hex=>{const n=parseInt(String(hex||'#fff').slice(1),16);
  const r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  return (0.299*r+0.587*g+0.114*b)>150?'#111111':'#ffffff';};
function storyTextStyle(t){
  const mode=t.bgMode!=null?t.bgMode:(t.bg===false?0:1);
  const bg=mode===1?'background:rgba(0,0,0,.45);'
    :mode===2?`background:${esc(t.color)};color:${storyInkOn(t.color)};`:'';
  return `font-family:${storyFontCss(t.font)};color:${esc(t.color)};
    font-size:${t.size||34}px;font-style:${t.italic?'italic':'normal'};
    text-align:${['left','center','right'].includes(t.align)?t.align:'center'};
    ${t.outline?`-webkit-text-stroke:1.5px ${storyInkOn(t.color)};paint-order:stroke fill;`:''}
    ${t.glow?`text-shadow:0 0 6px ${esc(t.color)},0 0 18px ${esc(t.color)},0 2px 14px rgba(0,0,0,.5);`:''}
    ${bg}`;}
/* Instagram-style layout grids (owner 2026-12-29): pick a grid, the
   screen splits with lines, shoot each cell in turn. [id,cells,areas,cols,rows] */
const STORY_LAYOUT_DEFS=[
 ['single',1,'"a"','1fr','1fr'],
 ['v2',2,'"a b"','1fr 1fr','1fr'],
 ['h2',2,'"a" "b"','1fr','1fr 1fr'],
 ['v3',3,'"a b c"','1fr 1fr 1fr','1fr'],
 ['h3',3,'"a" "b" "c"','1fr','1fr 1fr 1fr'],
 ['bigL3',3,'"a b" "a c"','1fr 1fr','1fr 1fr'],
 ['bigT3',3,'"a a" "b c"','1fr 1fr','1.3fr 1fr'],
 ['bigB3',3,'"a b" "c c"','1fr 1fr','1fr 1.3fr'],
 ['grid4',4,'"a b" "c d"','1fr 1fr','1fr 1fr'],
 ['bigL4',4,'"a b" "a c" "a d"','1fr 1fr','1fr 1fr 1fr'],
 ['bigT4',4,'"a a a" "b c d"','1fr 1fr 1fr','1.3fr 1fr'],
 ['grid6',6,'"a b" "c d" "e f"','1fr 1fr','1fr 1fr 1fr'],
 ['grid6w',6,'"a b c" "d e f"','1fr 1fr 1fr','1fr 1fr']];
/* The seven grids in the owner's Instagram screenshot, in its order.
   Older ids stay in DEFS so published stories keep rendering. */
const STORY_GRID_PICKER=['grid4','h2','h3','bigT3','grid6','v2','bigB3'];
const storyLayoutDef=k=>{
  if(k===2||k==='2')k='v2';else if(k===4||k==='4')k='grid4';
  else if(k===1||k==='1'||!k)k='single';
  return STORY_LAYOUT_DEFS.find(d=>d[0]===k)||STORY_LAYOUT_DEFS[0];};
const storyCells=()=>storyLayoutDef(storyDraft&&storyDraft.layout)[1];
/* Areas in a style attribute need single quotes: the defs' double
   quotes terminated the attribute, so every grid/icon lost its
   template and all seven picker icons looked the same. */
const storyAreasStyle=def=>`grid-template-areas:${def[2].replace(/"/g,"'")};grid-template-columns:${def[3]};grid-template-rows:${def[4]}`;
const storyFilled=()=>storyDraft?storyDraft.items.filter(Boolean).length:0;
const storyNextSlot=()=>{const n=storyCells();
  if(storyDraft.target!=null&&storyDraft.target<n&&!storyDraft.items[storyDraft.target])
    return storyDraft.target;
  for(let i=0;i<n;i++)if(!storyDraft.items[i])return i;return -1;};
function storyLayoutThumb(def,sel){
  const areas=def[2].replace(/"/g,'').trim().split(/\s+/);
  const cells=[...new Set(areas)];
  return `<button class="story-layout-thumb${sel?' on':''}" onclick="setStoryLayout('${def[0]}')"
    aria-label="${L('لاي آوت','Layout')} ${def[1]}">
    <span class="story-layout-mini" style="${storyAreasStyle(def)}">
    ${cells.map(c=>`<i style="grid-area:${c}"></i>`).join('')}</span></button>`;}
const storyLayoutGlyph=()=>`<svg class="story-layout-glyph" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 3v18M12 12h9"/></svg>`;
function storyLayoutPickerHtml(){
  return `<div class="story-grid-picker" id="storyLayoutPicker" role="menu"
    aria-label="${L('تغيير الشبكة','Change grid','Cambiar cuadrícula','Mudar grade','Сменить сетку')}">${STORY_GRID_PICKER.map(id=>storyLayoutDef(id)).map(d=>
      storyLayoutThumb(d,storyLayoutDef(storyDraft.layout)[0]===d[0])).join('')}</div>`;}
function openStoryLayoutPicker(){
  const old=document.getElementById('storyLayoutPicker');if(old){old.remove();return;}
  closeStoryMenus();
  const el=storyEl();if(!el)return;
  el.insertAdjacentHTML('beforeend',storyLayoutPickerHtml());
  bindStorySheetDrag(document.getElementById('storyLayoutPicker'));
}
/* Ring only while there is an UNSEEN story (owner 2026-12-29):
   once viewed, the ring goes away and the member's real profile
   frame shows again. Own ring stays while own story is live. */
function refreshStoryRings(){
  /* Every member with a live story, seen or not: tapping their
     profile picture must still open the story after the ring is
     gone and the real frame is back (owner 2026-12-29). */
  const ctxCid=(typeof lockedCommunityId!=='undefined'&&lockedCommunityId)
    ||(typeof chatState!=='undefined'&&chatState&&chatState.cid)||null;
  const scoped=storyGroups.filter(g=>(g.communityId||null)===(ctxCid||null));
  window.__storyUserIds=new Set(scoped.map(g=>g.userId));
  window.__storyRingIds=new Set(scoped
    .filter(g=>g.userId===(me&&me.id)||g.stories.some(x=>!x.seen))
    .map(g=>g.userId));
  document.querySelectorAll('.avatar[data-story-uid]:not([data-story-keep])').forEach(el=>{
    el.classList.toggle('has-story',window.__storyRingIds.has(+el.dataset.storyUid));});
}
async function loadStories(force){
  if(!me){window.__storyRingIds=new Set();window.__storyUserIds=new Set();storyGroups=[];return storyGroups;}
  if(!force&&storyLoadedSection===section&&Date.now()-storyLoadedAt<60000){refreshStoryRings();return storyGroups;}
  try{
    const d=await api('/api/stories?section='+encodeURIComponent(section),{fresh:true});
    storyLoadedAt=Date.now();storyLoadedSection=section;
    const byUser=new Map();
    for(const st of (d.stories||[])){
      const key=st.userId+':'+(st.communityId||0);
      if(!byUser.has(key))byUser.set(key,{userId:st.userId,communityId:st.communityId||null,author:st.author,stories:[]});
      byUser.get(key).stories.push(st);
    }
    storyGroups=[...byUser.values()].sort((a,b)=>{
      const am=a.userId===me.id?0:1,bm=b.userId===me.id?0:1;
      const aSeen=a.stories.every(s=>s.seen)?1:0,bSeen=b.stories.every(s=>s.seen)?1:0;
      return am-bm||aSeen-bSeen||
        (b.stories[b.stories.length-1].createdAt-a.stories[a.stories.length-1].createdAt);});
    refreshStoryRings();
  }catch(e){/* ring is decorative until the list loads */}
  return storyGroups;
}
/* Profile-picture tap: while the member has a live story it opens
   the story — seen or not, ring or real frame (owner 2026-12-29:
   «للان يوديني لصورة البروفايل مو الستوري»). The old handler
   required .has-story, so once the story was viewed and the ring
   came off, the tap fell through to the profile-photo page. */
document.addEventListener('click',e=>{
  const av=e.target.closest&&e.target.closest('.avatar[data-story-uid]');
  if(!av||av.dataset.storyNoStory)return;
  const head=av.closest('.gp-avatar,.profile2-avatar,.pcard-avatar');
  /* Story entry is from the profile page only (owner 2026-12-29):
     an avatar inside chats opens the profile as usual, never the
     story directly. The ring may still show there. */
  if(!head)return;
  const uid=+av.dataset.storyUid;
  const ctxCid=(typeof lockedCommunityId!=='undefined'&&lockedCommunityId)
    ||(typeof chatState!=='undefined'&&chatState&&chatState.cid)||null;
  const hasLive=()=>storyGroups.some(g=>g.userId===uid&&(!ctxCid||(g.communityId||null)===ctxCid))
    ||!!(window.__storyUserIds&&window.__storyUserIds.has(uid));
  if(hasLive()){
    e.preventDefault();e.stopPropagation();
    openStoryViewer(uid,null,ctxCid,'profile');
    return;
  }
  /* Unknown and the story list is stale (published since boot, or
     never loaded): check fresh before letting the tap open the
     profile photo, then replay the photo tap if there is no story. */
  if(head&&me&&Date.now()-storyLoadedAt>=60000){
    e.preventDefault();e.stopPropagation();
    loadStories(true).then(()=>{
      if(hasLive()){openStoryViewer(uid,null,ctxCid,'profile');return;}
      const btn=av.closest('button.profile-avatar-tap');
      if(btn&&document.contains(btn)){
        av.dataset.storyNoStory='1';
        btn.click();
        delete av.dataset.storyNoStory;
      }
    }).catch(()=>{});
  }
},true);

/* ---------- Creator ---------- */
let storyCam=null; /* {stream,facing,flash,rec,chunks,recStarted,holdTimer,pressAt} */
/* Camera+mic permission once (owner 2026-12-29: «يطلب إذن الكاميرا
   والمايك كل مرة، خله يطلب مرة واحدة وخلاص»): iOS asks again on
   every fresh getUserMedia, and the creator re-renders often, so
   the granted stream is kept per facing for the whole session and
   reused instead of re-requested. Tracks are disabled while the
   camera screen is not showing, and released on pagehide. */
let storyCamStreams={};
let storyCamReleasedThrough=0; /* getUserMedia gens at/under this were closed: stop late streams */
function storyCamCacheGet(facing){
  const s=storyCamStreams[facing];
  if(s&&s.getVideoTracks().some(t=>t.readyState==='live'))return s;
  if(s)delete storyCamStreams[facing];
  return null;
}
function storyCamSetEnabled(stream,on){
  if(stream)stream.getTracks().forEach(t=>{try{t.enabled=on;}catch(e){}});
}
window.addEventListener('pagehide',()=>{
  Object.values(storyCamStreams).forEach(s=>
    s.getTracks().forEach(t=>{try{t.stop();}catch(e){}}));
  storyCamStreams={};
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)Object.values(storyCamStreams)
    .forEach(s=>storyCamSetEnabled(s,false));
  else if(storyCam&&storyCam.stream&&document.getElementById('storyCamVideo'))
    storyCamSetEnabled(storyCam.stream,true);
});
let storyDraft=null; /* {cid,layout,filter,items:[{type,src,poster,duration,file}],text:{...}} */
let storyCreatorOpen=false;

/* ===== Story drafts (owner 2026-12-29: «خلي تصير في مسودات
   للستوري اذا طلعت منه»): leaving the creator with anything in
   it saves a draft on this device (IndexedDB, so video Files and
   photo data URLs survive a reload), and opening the creator
   again lists the drafts to resume or delete. Publishing removes
   the draft it came from. Drafts are per account, capped at 10. */
const STORY_DRAFT_DB='rk-story-drafts';
function storyDraftDb(){
  return new Promise((res,rej)=>{
    if(!window.indexedDB)return rej(new Error('no idb'));
    const rq=indexedDB.open(STORY_DRAFT_DB,1);
    rq.onupgradeneeded=()=>{rq.result.createObjectStore('drafts',{keyPath:'id'});};
    rq.onsuccess=()=>res(rq.result);
    rq.onerror=()=>rej(rq.error);
  });
}
async function storyDraftTx(mode,fn){
  const db=await storyDraftDb();
  return new Promise((res,rej)=>{
    const tx=db.transaction('drafts',mode);
    const rq=fn(tx.objectStore('drafts'));
    tx.oncomplete=()=>{db.close();res(rq&&rq.result);};
    tx.onerror=()=>{db.close();rej(tx.error);};
    tx.onabort=()=>{db.close();rej(tx.error);};
  });
}
const storyDraftsAll=()=>storyDraftTx('readonly',st=>st.getAll())
  .then(all=>(all||[]).filter(d=>d.uid===(me&&me.id))
    .sort((a,b)=>b.updatedAt-a.updatedAt)).catch(()=>[]);
const storyDraftDelete=id=>storyDraftTx('readwrite',st=>st.delete(id)).catch(()=>{});
function storyDraftHasContent(d){
  if(!d)return false;
  if((d.items||[]).some(Boolean))return true;
  if(d.music||(d.stickers||[]).length||(d.drawStrokes||[]).length)return true;
  if(d.text&&(d.text.value||d.text.location))return true;
  const t=d.textStory;
  return !!(t&&(t.value&&t.value.trim()||(t.stickers||[]).length
    ||(t.mentions||[]).length||(t.strokes||[]).length));
}
function storyDraftSnapshot(d){
  /* structuredClone keeps video File/Blob; blob: URLs die with the
     page, so they are rebuilt from the File on resume. */
  const copy=structuredClone(d);
  (copy.items||[]).forEach(it=>{
    if(it&&it.type==='video'&&it.file)it.src='';});
  return copy;
}
async function saveStoryDraft(){
  const d=storyDraft;
  if(!me||!storyDraftHasContent(d))return false;
  try{
    if(!d.draftId)d.draftId='sd-'+Date.now().toString(36)
      +Math.random().toString(36).slice(2,8);
    const rec={id:d.draftId,uid:me.id,updatedAt:Date.now(),
      draft:storyDraftSnapshot(d)};
    await storyDraftTx('readwrite',st=>st.put(rec));
    const all=await storyDraftsAll();
    for(const old of all.slice(10))await storyDraftDelete(old.id);
    return true;
  }catch(e){return false;}
}
async function exitStoryCreator(){
  const area=document.getElementById('storyTextArea');
  if(area&&storyDraft)storyTextState().value=area.value;
  const had=storyDraftHasContent(storyDraft);
  const saved=had?await saveStoryDraft():false;
  if(had&&!saved&&!confirm(L('ما انحفظت المسودة على جهازك — تطلع وتضيع؟',
    'Draft could not be saved on your device — leave and lose it?',
    'No se pudo guardar el borrador — ¿salir y perderlo?',
    'Não foi possível salvar — sair e perder?',
    'Черновик не сохранился — выйти и потерять?')))return;
  storyCreatorOpen=false;storyDraft=null;
  closeStoryOverlay();
  if(saved)toast(L('انحفظت كمسودة — تلقاها إذا فتحت الستوري',
    'Saved as a draft — find it when you open Story',
    'Guardado como borrador','Salvo como rascunho','Сохранено как черновик'));
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&storyCreatorOpen)saveStoryDraft();});
window.addEventListener('pagehide',()=>{
  if(storyCreatorOpen)saveStoryDraft();});
function storyDraftThumb(rec){
  const d=rec.draft||{};
  const it=(d.items||[]).find(Boolean);
  if(it&&it.type==='image'&&it.src)
    return `<img decoding="async" src="${esc(it.src)}" alt="">`;
  if(it&&it.type==='video')
    return it.poster?`<img decoding="async" src="${esc(it.poster)}" alt="">`
      :'<span class="story-draft-glyph">▶</span>';
  if(d.music&&d.music.artwork)
    return `<img decoding="async" src="${esc(d.music.artwork)}" alt="">`;
  const t=d.textStory||{};
  return `<span class="story-draft-text" style="background:${storyGradientCss(t.bg||0)}">${esc((t.value||'Aa').slice(0,40))}</span>`;
}
let storyDraftList=[],storyDraftsCid=null,storyArchiveList=[],storyDraftsTab='drafts';
function storyArchiveThumb(st){
  const it=(st.items||[]).find(Boolean);
  if(it&&it.type==='image'&&it.src)return `<img decoding="async" src="${esc(it.src)}" alt="">`;
  if(it&&it.type==='video')return it.poster?`<img decoding="async" src="${esc(it.poster)}" alt="">`
    :'<span class="story-draft-glyph">▶</span>';
  if(st.music&&st.music.artwork)return `<img decoding="async" src="${esc(st.music.artwork)}" alt="">`;
  return `<span class="story-draft-text">${esc(((st.text&&st.text.value)||'Aa').slice(0,40))}</span>`;
}
async function openStoryArchive(cid){
  if(!me){toast(L('سجّل دخولك أولًا','Log in first'));return;}
  await renderStoryDrafts(cid||null,'archive',true);
}
async function renderStoryDrafts(cid,tab,force){
  storyDraftsCid=cid||null;
  storyDraftsTab=tab==='archive'?'archive':'drafts';
  storyDraftList=await storyDraftsAll();
  if(!force&&!storyDraftList.length)return false;
  try{storyArchiveList=(await api('/api/stories/archive',{fresh:true})).stories||[];}
  catch(e){storyArchiveList=[];}
  storyCreatorOpen=false;stopStoryCamera();
  const tabBtn=(k,label,n)=>`<button class="story-drafts-tab${storyDraftsTab===k?' on':''}"
    onclick="renderStoryDrafts(${cid||'null'},'${k}',true)">${label} <span>(${n})</span></button>`;
  const grid=storyDraftsTab==='archive'
    ?(storyArchiveList.length?storyArchiveList.map((st,i)=>`
       <div class="story-draft-card">
         <button class="story-draft-open" onclick="openArchivedStory(${i})"
           aria-label="${L('فتح الستوري المؤرشف','Open archived story','Abrir historia archivada','Abrir story arquivado','Открыть архивное стори')}">
           ${storyArchiveThumb(st)}
           <small>${storyTimeAgo(st.archivedAt||st.createdAt)}</small>
         </button>
         <button class="story-draft-del" onclick="deleteArchivedStory(${i})"
           aria-label="${L('حذف الستوري','Delete story','Eliminar historia','Excluir story','Удалить стори')}">✕</button>
       </div>`).join('')
      :`<p class="story-drafts-empty">${L('لا ستوريات مؤرشفة بعد — أرشف ستوريك من شريط المشاهدات وينتقل هنا','No archived stories yet — archive one from the views bar and it moves here','Aún no hay historias archivadas','Ainda não há stories arquivados','Пока нет архивных стори')}</p>`)
    :`<button class="story-draft-card new" onclick="startNewStory(${cid||'null'})">
         <span class="story-draft-plus">＋</span>
         <small>${L('ستوري جديد','New story','Nueva historia','Novo story','Новая история')}</small>
       </button>`
      +storyDraftList.map((rec,i)=>`
       <div class="story-draft-card">
         <button class="story-draft-open" onclick="resumeStoryDraft(${i})"
           aria-label="${L('أكمل المسودة','Resume draft')}">
           ${storyDraftThumb(rec)}
           <small>${storyTimeAgo(rec.updatedAt)}</small>
         </button>
         <button class="story-draft-del" onclick="deleteStoryDraft(${i})"
           aria-label="${L('حذف المسودة','Delete draft')}">✕</button>
       </div>`).join('');
  storyOverlayShell(`
   <div class="story-drafts">
     <div class="story-drafts-head">
       <button class="story-round-btn plain" onclick="closeStoryOverlay()"
         aria-label="${L('إغلاق','Close')}">✕</button>
       <b>${L('مسودات الستوري','Story drafts','Borradores','Rascunhos','Черновики')}</b>
       <span style="width:44px"></span>
     </div>
     <div class="story-drafts-tabs">
       ${tabBtn('drafts',L('المسودات','Drafts','Borradores','Rascunhos','Черновики'),storyDraftList.length)}
       ${tabBtn('archive',L('الأرشيف','Archive','Archivo','Arquivo','Архив'),storyArchiveList.length)}
     </div>
     <div class="story-drafts-grid">${grid}</div>
   </div>`);
  return true;
}
let storyGroupsBeforeArchive=null;
function openArchivedStory(i){
  const st=storyArchiveList[i];if(!st)return;
  storyGroupsBeforeArchive=storyGroups;
  storyGroups=[{userId:me.id,author:st.author,stories:storyArchiveList}];
  clearStoryViewTimers(storyViewState);
  storyViewState={gi:0,si:i,timer:null,cdTimer:null,remain:0,paused:false,archived:true};
  renderStoryViewer();
}
async function deleteArchivedStory(i){
  const st=storyArchiveList[i];if(!st)return;
  if(!confirm(L('حذف هذا الستوري نهائيًا؟','Delete this story for good?','¿Eliminar esta historia para siempre?','Excluir este story de vez?','Удалить это стори навсегда?')))return;
  try{
    await api(`/api/stories/${st.id}/delete`,{method:'POST',body:'{}'});
    toast(L('انحذف الستوري','Story deleted','Historia eliminada','Story excluído','Стори удалено'));
    await renderStoryDrafts(storyDraftsCid,'archive',true);
  }catch(e){toast(e.message);}
}
async function deleteStoryDraft(i){
  const rec=storyDraftList[i];if(!rec)return;
  await storyDraftDelete(rec.id);
  if(!await renderStoryDrafts(storyDraftsCid,'drafts'))startNewStory(storyDraftsCid);
}
function startNewStory(cid){
  storyDraft={cid:cid||null,layout:'single',filter:'none',mode:'normal',
    toolsOpen:true,items:[],stickers:[],drawStrokes:[],mentions:[],
    text:storyTextDefaults()};
  renderStoryCamera();
}
function resumeStoryDraft(i){
  const rec=storyDraftList[i];if(!rec)return;
  const d=rec.draft;
  d.draftId=rec.id;
  d.items=d.items||[];d.stickers=d.stickers||[];
  d.drawStrokes=d.drawStrokes||[];d.mentions=d.mentions||[];
  if(!d.text)d.text=storyTextDefaults();
  d.items.forEach(it=>{
    if(it&&it.type==='video'&&it.file&&!it.src)
      it.src=URL.createObjectURL(it.file);});
  storyDraft=d;
  if(d.screen==='text')renderStoryText();
  else if((d.items||[]).some(Boolean))renderStoryEditor();
  else renderStoryCamera();
}
function storyEl(){return document.getElementById('storyOverlay');}
/* Viewer timers (advance + countdown cdTimer) must die with the
   viewer. closeStoryViewer used to null storyViewState BEFORE
   closeStoryOverlay read it, so cdTimer leaked and kept ticking
   after close; every path now clears through here first. */
function clearStoryViewTimers(vs){
  if(!vs)return;
  clearTimeout(vs.timer);vs.timer=null;
  clearInterval(vs.cdTimer);vs.cdTimer=null;
}
/* internal:true is a re-render inside the overlay (storyOverlayShell):
   timers restart on the next render, the viewer state survives, and
   the camera stream stays cached-but-disabled for reuse. A real
   close clears the viewer state and RELEASES the camera. */
function closeStoryOverlay(opts){
  const internal=!!(opts&&opts.internal);
  if(typeof storyViewState!=='undefined'&&storyViewState){
    clearStoryViewTimers(storyViewState);
    if(!internal)storyViewState=null;
  }
  stopStoryCamera(!internal);
  const el=storyEl();if(el)el.remove();
  document.body.classList.remove('story-open');
}
function stopStoryCamera(release){
  const cam=storyCam;storyCam=null;
  if(cam){
    cam.discardRec=true;
    try{if(cam.rec&&cam.rec.state!=='inactive')cam.rec.stop();}catch(e){}
    clearTimeout(cam.holdTimer);clearInterval(cam.recTick);
  }
  if(release){
    /* Real close: actually stop every track (current + cached, both
       facings) and drop the cache — disabling alone left the camera
       indicator/live tracks alive after leaving the creator. A
       getUserMedia still in flight is invalidated by generation;
       its late stream is stopped in startStoryCamera, not cached. */
    try{storyCamReleasedThrough=++storyCamGen;}
    catch(e){storyCamReleasedThrough=Number.MAX_SAFE_INTEGER;}
    const streams=new Set(Object.values(storyCamStreams));
    if(cam&&cam.stream)streams.add(cam.stream);
    streams.forEach(stream=>stream.getTracks()
      .forEach(t=>{try{t.stop();}catch(e){}}));
    storyCamStreams={};
    const video=document.getElementById('storyCamVideo');
    if(video)video.srcObject=null;
    return;
  }
  if(!cam)return;
  /* Internal switch (editor/text/trimmer/flip): keep the granted
     stream for reuse (permission asked once); just disable its
     tracks while the camera screen is not showing. */
  if(cam.stream){
    if(cam.stream.getVideoTracks().some(t=>t.readyState==='live'))
      storyCamStreams[cam.facing]=cam.stream;
    storyCamSetEnabled(cam.stream,false);
  }
}
async function openStoryCreator(cid){
  if(!me){toast(L('سجّل دخولك أولًا','Log in first'));return;}
  if(await renderStoryDrafts(cid))return;
  startNewStory(cid);
}
function storyOverlayShell(inner){
  closeStoryOverlay({internal:true});
  const el=document.createElement('div');
  el.id='storyOverlay';el.className='story-overlay';
  el.innerHTML=inner;
  document.body.appendChild(el);
  document.body.classList.add('story-open');
  return el;
}
function renderStoryCamera(){
  storyCreatorOpen=true;storyDraft.screen='camera';
  const d=storyDraft;
  const el=storyOverlayShell(`
   ${storyCells()>1?'':`<div class="story-cam-wrap${storyFilterClass(d.filter)}"><video id="storyCamVideo" class="story-cam-video" autoplay playsinline muted></video></div>`}
   <div class="story-cam-fallback" id="storyCamFallback" hidden>
     <p>${L('الكاميرا مو متاحة — اختر من المعرض أو سوِّ ستوري نصي','Camera unavailable — pick from gallery or make a text story','Cámara no disponible: elige de la galería o crea una historia de texto','Câmera indisponível — escolha da galeria ou faça um story de texto','Камера недоступна — выберите из галереи или сделайте текстовое стори')}</p>
     <button type="button" class="story-cam-retry" onclick="retryStoryCamera()">${L('حاول الكاميرا والمايك مجددًا','Retry camera & microphone','Reintentar cámara y micrófono','Tentar câmera e microfone de novo','Повторить камеру и микрофон')}</button>
   </div>
   <div class="story-topbar cam">
     <button class="story-round-btn plain" onclick="exitStoryCreator()" aria-label="${L('إغلاق','Close')}">✕</button>
     <button class="story-round-btn plain${storyCam&&storyCam.flash?' on':''}" id="storyFlashBtn" onclick="toggleStoryFlash()" aria-label="${L('فلاش','Flash')}"><span class="story-flash-ic"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z"/></svg></span></button>
     <span style="width:44px" aria-hidden="true"></span>
   </div>
   ${storyCamGridHtml()}
   ${storyCells()>1?`
   <button class="story-layout-exit" onclick="setStoryLayout('single')"
     aria-label="${L('إلغاء اللاي آوت','Exit layout')}">${storyLayoutGlyph()}<i>✕</i></button>
   <button class="story-change-grid" onclick="openStoryLayoutPicker()">
     <span>${L('تغيير الشبكة','Change grid','Cambiar cuadrícula','Mudar grade','Сменить сетку')}</span>${storyLayoutGlyph()}<b>⌄</b></button>`:`
   <div class="story-side-tools${d.toolsOpen?'':' collapsed'}">
     <button class="story-tool" onclick="storyTextPrompt()"><span class="story-tool-ic text">Aa</span><small>${L('إنشاء','Create','Crear','Criar','Создать')}</small></button>
     <button class="story-tool${d.mode==='boomerang'?' on':''}" onclick="setStoryMode('boomerang')"><span class="story-tool-ic">∞</span><small>Boomerang</small></button>
     <button class="story-tool" onclick="setStoryLayout('grid4')"><span class="story-tool-ic">${storyLayoutGlyph()}</span><small>Layout</small></button>
     <button class="story-tool${d.filter!=='none'?' on':''}" onclick="openStoryEffects()"><span class="story-tool-ic">${storySparklesSvg}</span><small>${L('التأثيرات','Effects','Efectos','Efeitos','Эффекты')}</small></button>
     <button class="story-tool arrow" onclick="storyDraft.toolsOpen=!storyDraft.toolsOpen;renderStoryCamera()" aria-label="${L('المزيد','More')}"><span class="story-tool-ic">${d.toolsOpen?'⌄':'⌃'}</span></button>
   </div>`}
   <div class="story-rec-bar" id="storyRecBar" hidden><i id="storyRecFill"></i></div>
   <div class="story-zoom-badge" id="storyZoomBadge" hidden>×1.0</div>
   <div class="story-cam-bottom">
     <button class="story-gallery-btn" onclick="storyPickGallery()" aria-label="${L('المعرض','Gallery')}">${icon('image',26)}</button>
     <button class="story-shutter${storyCells()>1?' layout':''}" id="storyShutter" aria-label="${L('تصوير','Capture')}"><span>${storyCells()>1?storyLayoutGlyph():''}</span></button>
     <button class="story-round-btn big" onclick="flipStoryCamera()" aria-label="${L('قلب الكاميرا','Flip camera')}">⟳</button>
   </div>
   <p class="story-cam-hint${storyCells()>1?' story-only':''}">${storyCells()>1?L('ستوري','STORY','HISTORIA','STORY','СТОРИ')
     :d.mode==='boomerang'
     ?L('اضغط وبيتصور بوميرانغ قصير يلف','Tap for a short looping boomerang','Toca para un boomerang corto')
     :L('اضغط للصورة، مطوّل لفيديو 30 ثانية','Tap for photo, hold for a 30s video','Toca para foto, mantén para video de 30s')}</p>`);
  bindStoryPinch(el);bindStoryFilterSwipe(el,true);
  applyStoryFits([...el.querySelectorAll('.story-cam-cell')],storyDraft.items);
  const shutter=el.querySelector('#storyShutter');
  shutter.addEventListener('pointerdown',e=>{
    try{shutter.setPointerCapture(e.pointerId);}catch(err){}
    storyShutterDown(e);});
  shutter.addEventListener('pointerup',storyShutterUp);
  shutter.addEventListener('pointercancel',storyShutterUp);
  shutter.addEventListener('contextmenu',e=>e.preventDefault());
  startStoryCamera(storyCam&&storyCam.facing||'user');
}
function setStoryMode(m){
  storyDraft.mode=storyDraft.mode===m?'normal':m;
  if(storyDraft.mode==='boomerang'&&storyCells()>1)storyDraft.layout='single';
  renderStoryCamera();
}
function openStoryEffects(){
  storyPanel('storyEffectsPanel',L('الفلاتر','Filters','Filtros','Filtros','Фильтры'),
    storyEffectsBodyHtml(),
    {icon:'filter',hint:L('اختر فلترًا ليظهر على قصتك.','Pick a filter for your story.','Elige un filtro para tu historia.','Escolha um filtro para o seu story.','Выберите фильтр для истории.')});
}
function setStoryCamFilter(k){
  storyDraft.filter=k;
  const video=document.getElementById('storyCamVideo');
  if(video)video.style.filter=storyFilterCss(k);
  applyStoryFilterClasses(storyEl(),k);
  const panel=document.getElementById('storyEffectsPanel');
  if(panel){const body=panel.querySelector('.story-sheet-body');
    if(body)body.innerHTML=storyEffectsBodyHtml();}
}
function storyEffectsBodyHtml(){
  return storyFilterPickerHtml('setStoryCamFilter');
}
/* Pinch zoom (owner 2026-12-29: «زوم كاميرا الستوري يخرب الشاشة وتصغر»):
   the browser's own page zoom was shrinking the layout. The overlay
   takes touch-action:none + gesture prevention, and pinch drives the
   camera zoom instead (track constraint when supported, CSS scale
   otherwise, photo capture crops to match). */
document.addEventListener('gesturestart',e=>{
  if(document.body.classList.contains('story-open'))e.preventDefault();},{passive:false});
/* Frame aspect as drawn on screen. iOS reports the landscape sensor
   buffer (1920×1080) even while drawing it rotated portrait, so in a
   portrait screen a landscape report means the drawn frame is 9:16. */
function storyFrameAspect(video){
  const vw=video&&video.videoWidth,vh=video&&video.videoHeight;
  if(!vw||!vh)return 9/16;
  let fa=vw/vh;
  if(window.innerHeight>window.innerWidth&&fa>1)fa=1/fa;
  return fa;
}
function storyScreenSize(){
  const el=storyEl();
  return {w:(el&&el.clientWidth)||window.innerWidth,
          h:(el&&el.clientHeight)||window.innerHeight};
}
/* Zoom 1 = cover: frame fills the whole screen, sides cropped.
   Zooming OUT below 1 shrinks the frame itself until the camera's
   full field of view is visible (contain) — that floor is the
   contain/cover ratio. Transform-scaling a cover-cropped element
   could never reveal the cropped sides, so the element is sized
   to the frame aspect and scaled by resizing it. */
function storyMinZoom(video){
  const {w,h}=storyScreenSize();
  const sa=w/Math.max(1,h),fa=storyFrameAspect(video);
  return Math.min(sa,fa)/Math.max(sa,fa);
}
function storyFrameDisplaySize(video,z){
  const {w:sw,h:sh}=storyScreenSize();
  const fa=storyFrameAspect(video);
  const w0=Math.min(sw,sh*fa),h0=w0/fa;      /* contain size */
  const cover=1/storyMinZoom(video);          /* contain -> cover */
  return {w:w0*cover*z,h:h0*cover*z,sw,sh};
}
function applyStoryZoom(){
  if(!storyCam)return;
  const video=document.getElementById('storyCamVideo');
  const minZ=storyMinZoom(video);
  storyCam.zoom=Math.min(5,Math.max(minZ,storyCam.zoom||1));
  const z=storyCam.zoom;
  if(video&&storyCells()>1){
    /* In layout the video fills only its cell (cover); pinch zoom
       is applied as a capture crop, not by resizing the element. */
    video.style.width='100%';video.style.height='100%';
    video.style.left='0';video.style.top='0';
    video.style.transform=storyCam.facing==='user'?'scaleX(-1)':'';
  }else if(video){
    const d=storyFrameDisplaySize(video,z);
    video.style.width=d.w+'px';video.style.height=d.h+'px';
    video.style.left='50%';video.style.top='50%';
    video.style.transform='translate(-50%,-50%)'+(storyCam.facing==='user'?' scaleX(-1)':'');
  }
  const badge=document.getElementById('storyZoomBadge');
  if(badge){badge.hidden=Math.abs(z-1)<.01;badge.textContent='×'+z.toFixed(1);}
  /* No track zoom: capture crops by the same factor, so the photo
     matches the preview. Track zoom here would double the zoom. */
}
function bindStoryPinch(el){
  const pts=new Map();let startDist=0,startZoom=1;
  el.addEventListener('pointerdown',e=>{
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2){
      const [a,b]=[...pts.values()];
      startDist=Math.hypot(a.x-b.x,a.y-b.y)||1;
      startZoom=(storyCam&&storyCam.zoom)||1;
      if(storyCam)clearTimeout(storyCam.holdTimer);
    }
  });
  el.addEventListener('pointermove',e=>{
    if(!pts.has(e.pointerId))return;
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2&&storyCam){
      e.preventDefault();
      const [a,b]=[...pts.values()];
      const dist=Math.hypot(a.x-b.x,a.y-b.y)||1;
      storyCam.zoom=Math.min(5,Math.max(
        storyMinZoom(document.getElementById('storyCamVideo')),
        startZoom*dist/startDist));
      applyStoryZoom();
    }
  },{passive:false});
  const end=e=>{pts.delete(e.pointerId);};
  el.addEventListener('pointerup',end);
  el.addEventListener('pointercancel',end);
  el.addEventListener('touchmove',e=>{
    if(e.touches.length>1)e.preventDefault();},{passive:false});
}
function attachStoryCamStream(stream){
  const video=document.getElementById('storyCamVideo');
  const fallback=document.getElementById('storyCamFallback');
  storyCam.stream=stream;
  storyCamStreams[storyCam.facing]=stream;
  storyCamSetEnabled(stream,true);
  stream.getVideoTracks().forEach(t=>{
    t.onended=()=>{if(storyCamStreams[storyCam&&storyCam.facing]===stream)
      delete storyCamStreams[storyCam.facing];};});
  if(video){video.srcObject=stream;
    video.classList.toggle('mirror',storyCam.facing==='user');
    video.style.filter=storyFilterCss(storyDraft.filter);
    video.onloadedmetadata=()=>applyStoryZoom();
    applyStoryZoom();}
  if(fallback){fallback.hidden=true;fallback.style.display='none';}
}
let storyCamGen=0;
async function startStoryCamera(facing){
  const want=facing||'user';
  const gen=++storyCamGen;
  /* Same camera already granted this session: reuse it, no new
     permission prompt (re-renders and reopening included). */
  if(storyCam&&storyCam.facing===want&&storyCam.stream
     &&storyCam.stream.getVideoTracks().some(t=>t.readyState==='live')){
    attachStoryCamStream(storyCam.stream);return;
  }
  stopStoryCamera();
  storyCam={facing:want,flash:false,stream:null,rec:null,chunks:[],zoom:1};
  const fallback=document.getElementById('storyCamFallback');
  const cached=storyCamCacheGet(want);
  if(cached){attachStoryCamStream(cached);return;}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
    if(fallback){fallback.hidden=false;fallback.style.display='';}return;
  }
  try{
    /* Full field of view, no default zoom (owner 2026-12-29: «زوم
       تلقائي وما اقدر اسوي out zoom»). Phone cameras have only
       LANDSCAPE presets; the browser rotates the picture to match
       how the phone is held. Asking in portrait numbers
       (1080×1920 / aspectRatio 9:16) makes iOS crop the sensor
       centre — that crop IS the auto-zoom, and no pinch could undo
       it. Ask for the standard landscape 1080p preset instead: the
       device picks its real full-FOV mode and presents it portrait.
       Preview cover-fills the screen from that frame; pinch out
       below ×1 reveals the whole frame; capture matches preview. */
    const camVideo={facingMode:storyCam.facing,
      width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}};
    /* Camera+mic in ONE request, once. A mic refusal is remembered
       only for a week (timestamped) — never forever: after that, or
       on an explicit retry tap, we ask again. The legacy permanent
       '1' flag counts as expired. */
    let micRefused=false;
    try{
      const raw=localStorage.getItem('rk-story-mic-refused');
      const at=+raw||0;
      micRefused=at>0&&(Date.now()-at)<7*864e5;
      if(raw&&!micRefused)localStorage.removeItem('rk-story-mic-refused');
    }catch(e){}
    let stream=null;
    if(!micRefused){
      try{
        stream=await navigator.mediaDevices.getUserMedia(
          {video:camVideo,audio:true});
        try{localStorage.removeItem('rk-story-mic-refused');}catch(e){}
      }catch(e){
        if(e&&(e.name==='NotAllowedError'||e.name==='SecurityError')){
          try{localStorage.setItem('rk-story-mic-refused',String(Date.now()));}catch(e2){}
        }
      }
    }
    if(!stream){
      stream=await navigator.mediaDevices.getUserMedia(
        {video:camVideo,audio:false}).catch(()=>
        navigator.mediaDevices.getUserMedia(
          {video:{facingMode:storyCam.facing},audio:false}));
    }
    if(gen!==storyCamGen||!storyCam||storyCam.facing!==want){
      if(gen<=storyCamReleasedThrough||!storyCreatorOpen){
        /* Closed while asking: stop the late stream for real. */
        stream.getTracks().forEach(t=>{try{t.stop();}catch(e){}});return;
      }
      /* Creator moved on while asking: keep the grant cached for
         next time instead of throwing it away. */
      storyCamStreams[want]=stream;storyCamSetEnabled(stream,false);return;
    }
    attachStoryCamStream(stream);
  }catch(e){
    if(fallback){fallback.hidden=false;fallback.style.display='';}
  }
}
function retryStoryCamera(){
  /* Explicit user request: forget any remembered mic refusal and ask
     for camera+mic again right now. */
  try{localStorage.removeItem('rk-story-mic-refused');}catch(e){}
  const fb=document.getElementById('storyCamFallback');
  if(fb){fb.hidden=true;fb.style.display='none';}
  startStoryCamera(storyCam?storyCam.facing:'user');
}
function flipStoryCamera(){
  if(storyCam&&storyCam.rec&&storyCam.rec.state==='recording')return;
  const next=storyCam&&storyCam.facing==='user'?'environment':'user';
  startStoryCamera(next);
}
async function toggleStoryFlash(){
  if(!storyCam)return;
  storyCam.flash=!storyCam.flash;
  const btn=document.getElementById('storyFlashBtn');
  if(btn)btn.classList.toggle('on',storyCam.flash);
  const track=storyCam.stream&&storyCam.stream.getVideoTracks()[0];
  if(track&&track.getCapabilities&&track.getCapabilities().torch){
    try{await track.applyConstraints({advanced:[{torch:storyCam.flash}]});}catch(e){}
  }
}
function storyCamGridHtml(){
  const def=storyLayoutDef(storyDraft.layout);
  if(def[1]<=1)return '';
  const next=storyNextSlot();
  const areas=[...new Set(def[2].replace(/"/g,'').trim().split(/\s+/))];
  return `<div class="story-cam-grid" style="${storyAreasStyle(def)}">
   ${areas.map((a,i)=>{
     const it=storyDraft.items[i];
     /* Live camera lives INSIDE the current cell's frame only;
        other empty cells are solid with a + (tap adds a photo). */
     const inner=it?storyMediaHtml(it,storyDraft.filter)
       :i===next?`<video id="storyCamVideo" class="story-cam-video in-cell" autoplay playsinline muted></video>`
       :`<span class="story-cell-plus">+</span>`;
     return `<button class="story-cam-cell${it?' filled':i===next?' current':' waiting'}${it||i===next?storyFilterClass(storyDraft.filter):''}"
       style="grid-area:${a}" onclick="storyCellTap(${i})"
       aria-label="${L('خانة','Cell')} ${i+1}">${inner}</button>`;}).join('')}
  </div>`;
}
function storyCellTap(i){
  storyDraft.target=i;
  const filled=!!storyDraft.items[i];
  if(!filled){
    /* Tapping an empty cell adds a photo to it from the gallery.
       It also becomes the target, so cancelling leaves the live
       camera framed in this cell for the shutter. */
    /* Move the live camera into the tapped cell itself, so if the
       gallery is cancelled the shutter shoots into THIS cell —
       any cell, in any order, not just the next sequential one. */
    const cells=[...document.querySelectorAll('.story-cam-cell')];
    const video=document.getElementById('storyCamVideo');
    if(video&&cells[i]&&video.parentElement!==cells[i]){
      const prev=video.parentElement;
      cells[i].innerHTML='';cells[i].appendChild(video);
      if(prev)prev.innerHTML='<span class="story-cell-plus">+</span>';
      applyStoryZoom();
    }
    cells.forEach((c,j)=>{
      c.classList.toggle('current',j===i);
      c.classList.toggle('waiting',j!==i&&!storyDraft.items[j]);});
    const old=document.getElementById('storyCellPanel');if(old)old.remove();
    storyPickGallery(i);
    return;
  }
  openStoryCellPanel(i);
}
/* Filled-cell actions, shared by the camera grid and the editor:
   tapping a filled layout photo (owner 2026-12-29: «اذا حطيت صورة
   باللايوت كيف احذفها» — «مايطلع») must offer delete. The editor
   cell only had drag/pinch adjust, so no panel ever appeared. */
function openStoryCellPanel(i){
  const filled=!!storyDraft.items[i];
  closeStoryMenus();
  const el=storyEl();if(!el)return;
  el.insertAdjacentHTML('beforeend',`<div class="story-layout-picker" id="storyCellPanel">
    <div class="story-layout-picker-head"><b>${L('خانة','Cell','Celda')} ${i+1}</b>
    <button class="story-round-btn" onclick="document.getElementById('storyCellPanel').remove()" aria-label="${L('إغلاق','Close')}">✕</button></div>
    <div class="story-cell-actions">
      <button onclick="storyCellShoot(${i})">${icon('camera',22)}<span>${filled?L('إعادة التصوير هنا','Retake here','Repetir aquí'):L('تصوير مباشر هنا','Shoot live here','Fotografiar aquí')}</span></button>
      <button onclick="storyCellGallery(${i})">${icon('image',22)}<span>${L('صورة من المعرض','Photo from gallery','Foto de la galería')}</span></button>
      ${filled?`<button class="danger" onclick="storyCellDelete(${i})">${icon('trash',22)}<span>${L('حذف الصورة','Remove photo','Quitar foto')}</span></button>`:''}
    </div></div>`);
  bindStorySheetDrag(document.getElementById('storyCellPanel'));
}
function storyCellDelete(i){
  const inEditor=!!document.getElementById('storyPublishBtn')
    ||!!document.querySelector('.story-layout-save');
  storyDraft.items[i]=null;storyDraft.target=i;
  const panel=document.getElementById('storyCellPanel');if(panel)panel.remove();
  /* Stay in the editor while other cells are filled (the emptied
     cell shows + to refill); back to the camera when none are. */
  if(inEditor&&storyFilled())renderStoryEditor();
  else renderStoryCamera();
}
function storyCellShoot(i){
  storyDraft.items[i]=null;storyDraft.target=i;renderStoryCamera();
}
function storyCellGallery(i){
  storyDraft.target=i;
  const panel=document.getElementById('storyCellPanel');if(panel)panel.remove();
  storyPickGallery(i);
}
/* Instagram: swipe sideways on the photo cycles filters. */
function bindStoryFilterSwipe(el,isCamera){
  if(!el||el.dataset.filterSwipe)return;el.dataset.filterSwipe='1';
  let sx=0,sy=0,active=false;
  el.addEventListener('pointerdown',e=>{
    if(e.target.closest('button,input,textarea,.story-sticker,.story-text,.story-music-slot'))return;
    sx=e.clientX;sy=e.clientY;active=true;});
  el.addEventListener('pointerup',e=>{
    if(!active)return;active=false;
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(isCamera&&dy<-90&&-dy>Math.abs(dx)){storyPickGallery();return;}
    if(Math.abs(dx)>64&&Math.abs(dx)>Math.abs(dy)*1.5&&storyCells()<=1)
      cycleStoryFilter(dx<0?1:-1);});
  el.addEventListener('pointercancel',()=>{active=false;});
}
function cycleStoryFilter(dir){
  const keys=STORY_FILTER_DEFS.filter(f=>f[0]==='none'||f[3]).map(f=>f[0]);
  storyDraft.filter=keys[(keys.indexOf(storyDraft.filter)+(dir||1)+keys.length)%keys.length];
  const video=document.getElementById('storyCamVideo');
  if(video)video.style.filter=storyFilterCss(storyDraft.filter);
  applyStoryFilterClasses(storyEl(),storyDraft.filter);
  const def=STORY_FILTER_DEFS.find(f=>f[0]===storyDraft.filter);
  toast(def?def[1]:storyDraft.filter);
}
function storyShutterDown(e){
  e.preventDefault();
  if(!storyCam||!storyCam.stream){storyPickGallery();return;}
  if(storyDraft.mode==='boomerang'){
    if(storyCam.rec&&storyCam.rec.state==='recording')return;
    startStoryBoomerang();
    return;
  }
  storyCam.pressAt=Date.now();
  storyCam.holdTimer=setTimeout(()=>startStoryRecording(),350);
}
function storyShutterUp(e){
  e.preventDefault();
  if(!storyCam)return;
  clearTimeout(storyCam.holdTimer);
  if(storyCam.rec&&storyCam.rec.state==='recording'){stopStoryRecording();return;}
  if(storyDraft.mode==='boomerang')return;
  if(Date.now()-(storyCam.pressAt||0)<350)captureStoryPhoto();
}
function captureStoryPhoto(){
  const video=document.getElementById('storyCamVideo');
  if(!video||!video.videoWidth){storyPickGallery();return;}
  if(storyCam.flash&&storyCam.facing==='user'&&!captureStoryPhoto._lit){
    const f=document.createElement('div');f.className='story-flash-pop';
    document.body.appendChild(f);
    captureStoryPhoto._lit=true;
    setTimeout(()=>{f.remove();captureStoryPhoto._lit=false;
      if(document.getElementById('storyCamVideo'))captureStoryPhoto();},220);
    return;
  }
  const cv=document.createElement('canvas');
  if(storyCells()>1){
    /* Crop the frame to the current cell's aspect (what its frame
       shows), centred, honouring pinch zoom. */
    const cell=document.querySelector('.story-cam-cell.current');
    const r=cell?cell.getBoundingClientRect():null;
    const aspect=r&&r.height?r.width/r.height:1;
    const z=Math.max(1,(storyCam&&storyCam.zoom)||1);
    let sw=video.videoWidth,sh=video.videoHeight;
    if(sw/sh>aspect)sw=sh*aspect;else sh=sw/aspect;
    sw/=z;sh/=z;
    const sx=(video.videoWidth-sw)/2,sy=(video.videoHeight-sh)/2;
    const scale=Math.min(1,900/Math.max(sw,sh));
    cv.width=Math.max(2,Math.round(sw*scale));
    cv.height=Math.max(2,Math.round(sh*scale));
    const cx2=cv.getContext('2d');
    if(storyCam.facing==='user'){cx2.translate(cv.width,0);cx2.scale(-1,1);}
    cx2.drawImage(video,sx,sy,sw,sh,0,0,cv.width,cv.height);
    let src2=cv.toDataURL('image/jpeg',.88);
    if(src2.length>1100000)src2=cv.toDataURL('image/jpeg',.72);
    addStoryItem({type:'image',src:src2},false,storyNextSlot());
    return;
  }
  const cap=1080;
  const zoom=(storyCam&&storyCam.zoom)||1;
  /* Capture exactly what the preview shows, at screen aspect: the
     visible fraction of the frame (cover crop at zoom>=1, whole
     frame with black bars when pinched out below 1) drawn centred
     on a black screen-aspect canvas, so editor/viewer cover shows
     the identical picture. */
  const d=storyFrameDisplaySize(video,zoom);
  const visW=Math.min(1,d.sw/d.w),visH=Math.min(1,d.sh/d.h);
  const sw=video.videoWidth*visW,sh=video.videoHeight*visH;
  const sx=(video.videoWidth-sw)/2,sy=(video.videoHeight-sh)/2;
  cv.height=cap;cv.width=Math.max(2,Math.round(cap*d.sw/d.sh));
  const dw=cv.width*Math.min(1,d.w/d.sw),dh=cv.height*Math.min(1,d.h/d.sh);
  const dx=(cv.width-dw)/2,dy=(cv.height-dh)/2;
  const cx=cv.getContext('2d');
  cx.fillStyle='#000';cx.fillRect(0,0,cv.width,cv.height);
  if(storyCam.facing==='user'){cx.translate(cv.width,0);cx.scale(-1,1);}
  cx.drawImage(video,sx,sy,sw,sh,dx,dy,dw,dh);
  cx.setTransform(1,0,0,1,0,0);
  let src=cv.toDataURL('image/jpeg',.88);
  if(src.length>1100000)src=cv.toDataURL('image/jpeg',.72);
  addStoryItem({type:'image',src});
}
/* Real boomerang (Instagram): burst frames, then a forward-backward
   loop rendered to a clip. Falls back to a short recording where
   canvas capture is unavailable. */
async function startStoryBoomerang(){
  const cam=storyCam;
  const alive=()=>storyCreatorOpen&&storyCam===cam&&!!storyDraft;
  const video=document.getElementById('storyCamVideo');
  if(!video||!video.videoWidth||typeof MediaRecorder==='undefined'
     ||!HTMLCanvasElement.prototype.captureStream){
    startStoryRecording();setTimeout(()=>stopStoryRecording(),1600);return;
  }
  if(!cam||cam.boomerangBusy)return;cam.boomerangBusy=true;
  const bar=document.getElementById('storyRecBar'),fill=document.getElementById('storyRecFill');
  if(bar)bar.hidden=false;
  try{
    const W=720,H=1280,frames=[];
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const cx=cv.getContext('2d');
    const grab=()=>{
      const vw=video.videoWidth,vh=video.videoHeight;
      const scale=Math.max(W/vw,H/vh),dw=vw*scale,dh=vh*scale;
      cx.save();cx.filter=storyFilterCss(storyDraft.filter);
      if(storyCam.facing==='user'){cx.translate(W,0);cx.scale(-1,1);}
      cx.drawImage(video,(W-dw)/2,(H-dh)/2,dw,dh);cx.restore();
      const f=document.createElement('canvas');f.width=W;f.height=H;
      f.getContext('2d').drawImage(cv,0,0);frames.push(f);
    };
    for(let i=0;i<12;i++){
      if(!alive())return; /* exited mid-boomerang: stop quietly */
      grab();if(fill)fill.style.width=((i+1)/24*100)+'%';
      await new Promise(r=>setTimeout(r,100));
    }
    if(!alive())return;
    const seq=[...frames,...frames.slice(1,-1).reverse()];
    const stream=cv.captureStream(12);
    const mime=['video/mp4;codecs=avc1','video/mp4','video/webm']
      .find(m=>{try{return MediaRecorder.isTypeSupported(m);}catch(e){return false;}});
    const rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:5000000}:{});
    const chunks=[];
    rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
    const done=new Promise(r=>{rec.onstop=r;});
    rec.start(200);
    for(let i=0;i<seq.length;i++){
      if(!alive()){try{rec.stop();}catch(e){}return;}
      cx.filter='none';cx.drawImage(seq[i],0,0);
      if(fill)fill.style.width=(50+(i+1)/seq.length*50)+'%';
      await new Promise(r=>setTimeout(r,84));
    }
    rec.stop();await done;
    if(!alive())return;
    const type=(rec.mimeType||'video/webm').split(';')[0];
    const blob=new Blob(chunks,{type});
    if(blob.size<2000)throw new Error('empty');
    const file=new File([blob],'boomerang.'+(type==='video/mp4'?'mp4':'webm'),{type});
    addStoryItem({type:'video',src:URL.createObjectURL(blob),file,
      duration:Math.round(seq.length*84)/1000});
  }catch(e){
    if(alive())toast(L('تعذر البوميرانغ — جرّب مرة ثانية','Boomerang failed — try again','El boomerang falló — inténtalo otra vez','O boomerang falhou — tente de novo','Бумеранг не удался — попробуйте ещё раз'));
  }finally{
    cam.boomerangBusy=false;hideStoryRecBar();
  }
}
function startStoryRecording(){
  if(!storyCam||!storyCam.stream||typeof MediaRecorder==='undefined'){
    toast(L('تسجيل الفيديو مو متاح على جهازك','Video recording is not available on this device'));return;
  }
  if(storyCells()>1){
    toast(L('اللاي آوت للصور بس — المقطع ستوري لحاله','Layout is for photos — video is a single story'));
    return;
  }
  const mime=['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm']
    .find(m=>{try{return MediaRecorder.isTypeSupported(m);}catch(e){return false;}});
  const recStream=storyCam.stream;
  try{
    storyCam.chunks=[];
    storyCam.rec=new MediaRecorder(recStream,mime?{mimeType:mime,videoBitsPerSecond:5000000}:{});
  }catch(e){toast(L('تعذر بدء التسجيل','Could not start recording'));return;}
  storyCam.rec.ondataavailable=e=>{if(e.data&&e.data.size)storyCam.chunks.push(e.data);};
  const camObj=storyCam;
  storyCam.rec.onstop=()=>{
    if(camObj.discardRec||!storyDraft){hideStoryRecBar();return;}
    const type=(camObj.rec&&camObj.rec.mimeType||'video/webm').split(';')[0];
    const blob=new Blob(camObj.chunks,{type});
    const dur=Math.min(30,(Date.now()-camObj.recStarted)/1000);
    hideStoryRecBar();
    if(blob.size<2000)return;
    const file=new File([blob],'story.'+(type==='video/mp4'?'mp4':'webm'),{type});
    addStoryItem({type:'video',src:URL.createObjectURL(blob),file,duration:Math.round(dur*10)/10});
  };
  storyCam.recStarted=Date.now();
  storyCam.rec.start(250);
  const bar=document.getElementById('storyRecBar'),fill=document.getElementById('storyRecFill');
  if(bar)bar.hidden=false;
  storyCam.recTick=setInterval(()=>{
    const p=Math.min(1,(Date.now()-storyCam.recStarted)/30000);
    if(fill)fill.style.width=(p*100)+'%';
    if(p>=1)stopStoryRecording();
  },100);
}
function hideStoryRecBar(){
  if(storyCam)clearInterval(storyCam.recTick);
  const bar=document.getElementById('storyRecBar');if(bar)bar.hidden=true;
}
function stopStoryRecording(){
  if(storyCam&&storyCam.rec&&storyCam.rec.state==='recording'){
    try{storyCam.rec.stop();}catch(e){}
  }
}
function storyPickGallery(slot){
  if(storyCam&&storyCam.rec&&storyCam.rec.state==='recording')return;
  /* The tapped cell is captured up front and passed explicitly:
     the first picked photo lands in exactly that cell (replacing
     it if filled), never in the first empty cell by order. Extra
     picks fill the remaining empty cells. */
  const firstSlot=(slot!=null&&slot>=0&&slot<storyCells())?slot
    :(storyDraft.target!=null?storyDraft.target:storyNextSlot());
  const inp=document.createElement('input');
  inp.type='file';
  inp.accept='image/*,video/mp4,video/webm,video/quicktime';
  inp.multiple=storyCells()>1;
  inp.onchange=async()=>{
    const capacity=Math.max(1,storyCells()-storyFilled()
      +((firstSlot>=0&&storyDraft.items[firstSlot])?1:0));
    const files=[...(inp.files||[])].slice(0,capacity);
    let nextSlot=firstSlot;
    for(const f of files){
      if(f.type.startsWith('video/')){
        if(storyCells()>1){toast(L('اللاي آوت للصور بس','Layout is for photos only'));continue;}
        try{
          const meta=await loadVideoMeta(f);URL.revokeObjectURL(meta.url);
          openStoryTrimmer(f,meta.duration);
          return;
        }catch(e){toast(L('تعذر قراءة المقطع','Could not read the clip'));}
      }else{
        try{const at=nextSlot;
          const src=await fileToDataUrl(f,storyCells()>1?720:1080);
          addStoryItem({type:'image',src},true,at);nextSlot=-1;}
        catch(e){toast(L('تعذر قراءة الصورة','Could not read the image'));}
      }
    }
    if(storyFilled()>=storyCells())renderStoryEditor();
    else if(storyFilled())renderStoryCamera();
  };
  inp.click();
}
function addStoryItem(item,fromGallery,slot){
  if(item.type==='video'){storyDraft.layout='single';storyDraft.items=[item];storyDraft.target=null;}
  else{
    if(slot==null||slot<0||slot>=storyCells())slot=storyNextSlot();
    if(slot<0)slot=0;
    storyDraft.items[slot]=item;storyDraft.target=null;
  }
  if(storyFilled()>=storyCells())renderStoryEditor();
  else renderStoryCamera();
}
function storyTextPrompt(){
  if(!storyFilled()){renderStoryText();return;}
  if(false){
    /* text-only story on a gradient canvas */
    const cv=document.createElement('canvas');cv.width=720;cv.height=1280;
    const cx=cv.getContext('2d');
    const g=cx.createLinearGradient(0,0,720,1280);
    g.addColorStop(0,'#7c3aed');g.addColorStop(.55,'#ec2d6b');g.addColorStop(1,'#f97316');
    cx.fillStyle=g;cx.fillRect(0,0,720,1280);
    storyDraft.items=[{type:'image',src:cv.toDataURL('image/jpeg',.85)}];
    storyDraft.layout='single';storyDraft.target=null;
  }
  renderStoryEditor(true);
}
/* A story photo issued as an ImageKit URL can fail at the CDN even
   though the image itself is fine — a private (community/archived)
   story image must never have been a CDN URL at all: ImageKit fetches
   the origin /img/<hash> without the viewer's cookie and gets a 404.
   Retry once from the same origin, where the signed-in viewer's
   cookie passes the private-media check. The dataset flag stops any
   retry loop; a second failure leaves the broken icon honestly. */
function storyImgError(img){
  if(!img||img.dataset.storyFallback)return;
  const m=/^https:\/\/ik\.imagekit\.io\/ruckusar(\/img\/[a-f0-9]{32})(?:\?.*)?$/
    .exec(img.getAttribute('src')||'');
  if(!m)return;
  img.dataset.storyFallback='1';
  img.src=m[1];
}
/* Music artwork is an external URL; if it dies, show the ♪ tile the
   no-artwork case already uses, not a broken-image icon in the card. */
function storyArtError(img){
  if(img)img.outerHTML='<span class="story-music-noart">♪</span>';
}
function storyMediaHtml(item,filter,cls){
  const f=storyFilterCss(filter);
  if(item.type==='video')
    return `<video class="${cls||''}" src="${esc(item.src)}" ${item.poster?`poster="${esc(item.poster)}"`:''} playsinline loop muted autoplay style="filter:${f}"></video>`;
  return `<img decoding="async" class="${cls||''}" src="${esc(item.src)}" alt="" draggable="false" style="filter:${f}" onerror="storyImgError(this)">`;
}
function storyGridHtml(items,layout,filter){
  const def=storyLayoutDef(layout);
  const areas=[...new Set(def[2].replace(/"/g,'').trim().split(/\s+/))];
  return `<div class="story-grid" style="${storyAreasStyle(def)}">
   ${areas.map((a,i)=>{
     const it=(items||[])[i];
     return it?`<div class="story-grid-cell${storyFilterClass(filter)}" style="grid-area:${a}">${storyMediaHtml(it,filter)}</div>`
       :`<button class="story-grid-cell empty" style="grid-area:${a}" onclick="storyDraft.target=${i};storyPickGallery(${i})">+</button>`;}).join('')}
  </div>`;
}
/* Layout cell adjust (owner 2026-12-29: «لما اسحب الصورة اللي مو
   مضبوط مقاسها تتحرك عشان تتضبط»): drag a photo inside its cell
   and pinch to zoom it, like Instagram. fit={x,y,s}: image centre
   as a fraction of the cell, s = zoom over the cover size. Stored
   on the item, published, and re-applied in the viewer so the
   framing the author set is exactly what everyone sees. */
function storyFitOf(it){
  if(!it.fit||typeof it.fit!=='object')it.fit={x:.5,y:.5,s:1};
  it.fit.x=isFinite(it.fit.x)?+it.fit.x:.5;
  it.fit.y=isFinite(it.fit.y)?+it.fit.y:.5;
  it.fit.s=Math.min(4,Math.max(1,+it.fit.s||1));
  return it.fit;
}
function storyCellCover(cell,it){
  const img=cell&&cell.querySelector('img');
  if(!img||!it||it.type!=='image')return null;
  let ar=+it.ar||0;
  if(!ar&&img.naturalWidth)ar=img.naturalWidth/Math.max(1,img.naturalHeight);
  if(!ar||!isFinite(ar)){
    img.addEventListener('load',()=>applyStoryCellFit(cell,it),{once:true});
    return null;
  }
  it.ar=Math.round(ar*10000)/10000;
  const cw=cell.clientWidth,ch=cell.clientHeight;
  if(!cw||!ch)return null;
  const coverW=Math.max(cw,ch*ar),coverH=coverW/ar;
  return {img,cw,ch,coverW,coverH};
}
function applyStoryCellFit(cell,it){
  const g=storyCellCover(cell,it);if(!g)return;
  const fit=storyFitOf(it);
  const w=g.coverW*fit.s,h=g.coverH*fit.s;
  /* Clamp the centre so the photo always covers its cell — no gaps. */
  let cx=fit.x*g.cw,cy=fit.y*g.ch;
  cx=Math.min(w/2,Math.max(g.cw-w/2,cx));
  cy=Math.min(h/2,Math.max(g.ch-h/2,cy));
  fit.x=Math.round(cx/g.cw*10000)/10000;
  fit.y=Math.round(cy/g.ch*10000)/10000;
  const img=g.img;
  img.classList.add('story-fit');
  img.style.width=w+'px';img.style.height=h+'px';
  img.style.left=(cx-w/2)+'px';img.style.top=(cy-h/2)+'px';
}
function applyStoryFits(cells,items){
  (cells||[]).forEach((cell,i)=>applyStoryCellFit(cell,(items||[])[i]));
}
function bindStoryLayoutAdjust(){
  if(storyCells()<=1)return;
  const cells=[...document.querySelectorAll('#storyStage .story-grid-cell')];
  applyStoryFits(cells,storyDraft.items);
  cells.forEach((cell,i)=>{
    const it=storyDraft.items[i];
    if(!it||it.type!=='image')return;
    cell.classList.add('adjustable');
    const pts=new Map();let base=null,tap=null,tapTimer=null;
    const snapshot=()=>{
      const g=storyCellCover(cell,it);if(!g){base=null;return;}
      const fit=storyFitOf(it);
      const list=[...pts.values()],r=cell.getBoundingClientRect();
      base={...g,s:fit.s,cx:fit.x*g.cw,cy:fit.y*g.ch,left:r.left,top:r.top,
        mx:list.reduce((a,p)=>a+p.x,0)/list.length-r.left,
        my:list.reduce((a,p)=>a+p.y,0)/list.length-r.top,
        dist:list.length>1?Math.hypot(list[0].x-list[1].x,list[0].y-list[1].y)||1:0};
    };
    cell.addEventListener('pointerdown',e=>{
      e.preventDefault();
      clearTimeout(tapTimer);
      try{cell.setPointerCapture(e.pointerId);}catch(err){}
      if(!pts.size)tap={id:e.pointerId,x:e.clientX,y:e.clientY,t:Date.now(),moved:false};
      else if(tap)tap.moved=true; /* second finger = pinch, not a tap */
      pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      snapshot();
    });
    cell.addEventListener('pointermove',e=>{
      if(!pts.has(e.pointerId)||!base)return;
      e.preventDefault();
      if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>12)tap.moved=true;
      pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      const list=[...pts.values()],fit=storyFitOf(it);
      const mx=list.reduce((a,p)=>a+p.x,0)/list.length-base.left;
      const my=list.reduce((a,p)=>a+p.y,0)/list.length-base.top;
      if(list.length>1&&base.dist){
        const dist=Math.hypot(list[0].x-list[1].x,list[0].y-list[1].y)||1;
        fit.s=Math.min(4,Math.max(1,base.s*dist/base.dist));
        /* Keep the photo point under the pinch midpoint fixed. */
        const ux=(base.mx-base.cx)/(base.coverW*base.s);
        const uy=(base.my-base.cy)/(base.coverH*base.s);
        fit.x=(mx-ux*base.coverW*fit.s)/base.cw;
        fit.y=(my-uy*base.coverH*fit.s)/base.ch;
      }else{
        fit.x=(base.cx+(mx-base.mx))/base.cw;
        fit.y=(base.cy+(my-base.my))/base.ch;
      }
      applyStoryCellFit(cell,it);
    },{passive:false});
    const end=e=>{
      if(!pts.delete(e.pointerId))return;
      if(pts.size){snapshot();return;}
      base=null;
      /* A clean tap (no drag, no pinch) opens the cell actions —
         retake / gallery / delete. Delayed a beat so a double-tap
         still resets the framing instead. */
      if(e.type==='pointerup'&&tap&&tap.id===e.pointerId&&!tap.moved
        &&Date.now()-tap.t<500)
        tapTimer=setTimeout(()=>openStoryCellPanel(i),240);
      tap=null;
    };
    cell.addEventListener('pointerup',end);
    cell.addEventListener('pointercancel',end);
    cell.addEventListener('dblclick',e=>{
      e.preventDefault();clearTimeout(tapTimer);
      it.fit={x:.5,y:.5,s:1};applyStoryCellFit(cell,it);});
  });
}
function storyTextHtml(text){
  if(!text||(!text.value&&!text.location))return '';
  return `<div class="story-text story-anim-${storyTextAnim(text.anim)}" style="left:${text.x}%;top:${text.y}%;
    ${storyTextStyle(text)}">${storyTextAnimInner(text)}${
    text.location?`<span class="story-text-loc">${storySheetIcon('pin',17)}<span>${esc(text.location)}</span></span>`:''}</div>`;
}
/* ---------- Text story (Create) — Instagram-style ----------
   Gradient background changed from circles at the bottom; right-side
   tools in order: text, stickers, music, change background, then an
   arrow revealing mention, draw, download. No partnerships, ads or
   close-friends anywhere. */
const STORY_GRADIENTS=[
 ['#7c3aed','#ec2d6b','#f97316'],['#0ea5e9','#2563eb','#1e1b4b'],
 ['#f59e0b','#ef4444','#7c2d12'],['#10b981','#0d9488','#134e4a'],
 ['#ec4899','#a855f7','#312e81'],['#111827','#374151','#000000'],
 ['#facc15','#f97316','#dc2626'],['#38bdf8','#818cf8','#e879f9'],
 ['#84cc16','#16a34a','#14532d'],['#fda4af','#f43f5e','#881337']];
const storyGradientCss=i=>{const g=STORY_GRADIENTS[i%STORY_GRADIENTS.length];
  return `linear-gradient(165deg,${g[0]},${g[1]} 55%,${g[2]})`;};
function storyTextState(){
  if(!storyDraft.textStory)storyDraft.textStory={bg:0,value:'',font:'modern',
    color:'#ffffff',stickers:[],mentions:[],strokes:[],drawColor:'#ffffff',
    drawing:false,toolsOpen:false};
  return storyDraft.textStory;
}
function renderStoryText(){
  storyCreatorOpen=true;storyDraft.screen='text';
  stopStoryCamera();
  const t=storyTextState();
  const tool=(ic,label,fn,on)=>`<button class="story-tool${on?' on':''}" onclick="${fn}">
    <span class="story-tool-ic">${ic}</span><small>${label}</small></button>`;
  const el=storyOverlayShell(`
   <div class="story-text-stage" id="storyTextStage" style="background:${storyGradientCss(t.bg)}">
     <canvas id="storyDrawCanvas" class="story-draw-canvas"></canvas>
     ${storyDraft.music?`<div class="story-music-slot editable" id="storyMusicSlot" style="${storyMusicSlotStyle(storyDraft.music)}">${storyMusicHtml(storyDraft.music)}
       <button class="story-music-remove" onclick="storyDraft.music=null;renderStoryText()" aria-label="${L('إزالة','Remove')}">✕</button></div>
       <audio id="storyMusicAudio" src="${esc(storyDraft.music.streamUrl)}" loop autoplay></audio>`:''}
     <div class="story-text-stickers">${t.stickers.map((s,i)=>
       `<button onclick="storyTextState().stickers.splice(${i},1);renderStoryText()">${s}</button>`).join('')}</div>
     <textarea id="storyTextArea" class="story-text-area" maxlength="280" rows="4"
       style="font-family:${storyFontCss(t.font)};color:${t.color}"
       placeholder="${L('اكتب شيئًا…','Type something…','Escribe algo…')}">${esc(t.value)}</textarea>
     <div class="story-text-mentions">${t.mentions.map((m,i)=>
       `<button onclick="storyTextState().mentions.splice(${i},1);renderStoryText()">@${esc(m.username)} ✕</button>`).join('')}</div>
   </div>
   <div class="story-topbar cam">
     <button class="story-round-btn plain" onclick="exitStoryCreator()" aria-label="${L('إغلاق','Close')}">✕</button>
     <span></span><span style="width:44px"></span>
   </div>
   <div class="story-side-tools text-tools">
     ${tool('<span class="story-tool-ic text">Aa</span>',L('نص','Text','Texto','Texto','Текст'),"document.getElementById('storyTextArea').focus()")}
     ${tool(storyStickerSvg,L('ملصقات','Stickers','Pegatinas','Adesivos','Стикеры'),'openStoryStickers()',t.stickers.length)}
     ${tool(storyMusicSvg,L('موسيقى','Music','Música','Música','Музыка'),"storyPickContext='text';openStoryMusic()",!!storyDraft.music)}
     ${tool('<span class="story-bg-ic"></span>',L('تغيير الخلفية','Background','Fondo','Fundo','Фон'),'cycleStoryBg()')}
     <button class="story-tool arrow" onclick="storyTextState().toolsOpen=!storyTextState().toolsOpen;renderStoryText()"
       aria-label="${L('المزيد','More')}"><span class="story-tool-ic">${t.toolsOpen?'⌃':'⌄'}</span></button>
     ${t.toolsOpen?`
     ${tool('<b style="font-size:24px">@</b>',L('منشن','Mention','Mención','Menção','Упоминание'),"storyPickContext='text';openStoryMention()",t.mentions.length)}
     ${tool(storyDrawSvg,L('رسم','Draw','Dibujar','Desenhar','Рисовать'),'toggleStoryDraw()',t.drawing)}
     ${tool(icon('download',26),L('تحميل','Download','Descargar','Baixar','Скачать'),'downloadStoryText()')}`:''}
   </div>
   <div class="story-text-bottom">
     <div class="story-bg-circles">${STORY_GRADIENTS.map((g,i)=>
       `<button class="story-bg-dot${t.bg===i?' on':''}" style="background:${storyGradientCss(i)}"
         onclick="storyTextState().bg=${i};renderStoryText()" aria-label="${L('خلفية','Background')} ${i+1}"></button>`).join('')}</div>
     <div class="story-text-actions">
       <div class="story-chip-row">${STORY_FONT_DEFS.map(f=>
         `<button class="story-chip${t.font===f[0]?' on':''}" style="font-family:${f[2]}"
           onclick="storyTextState().font='${f[0]}';renderStoryText()">${f[1]}</button>`).join('')}
         ${['#ffffff','#111111','#ffd60a','#ec2d6b','#22d3ee'].map(c=>
         `<button class="story-color-dot${t.color===c?' on':''}" style="background:${c}"
           onclick="storyTextState().color='${c}';renderStoryText()" aria-label="${c}"></button>`).join('')}
       </div>
       <button class="story-publish" id="storyPublishBtn" onclick="publishStoryText()">${L('نشر الستوري','Publish story','Publicar historia')}</button>
     </div>
   </div>`);
  const area=el.querySelector('#storyTextArea');
  area.addEventListener('input',()=>{storyTextState().value=area.value;});
  bindStoryDraw();
  redrawStoryStrokes();
  bindStoryMusicTransform(el.querySelector('#storyMusicSlot'),storyDraft.music,
    el.querySelector('#storyTextStage'),
    ()=>editStoryMusic(storyDraft.music));
  bindStoryMusicAudio(storyDraft.music);
}
function cycleStoryBg(){
  const t=storyTextState();t.bg=(t.bg+1)%STORY_GRADIENTS.length;renderStoryText();
}
/* Noura unified story sheets (2026-12-29): one bottom-sheet template
   for every story menu — handle, gradient title icon, hint, fold
   chevron (folds the sheet only; the top X closes the creator).
   Line icons copied from her story-design.html sprite. */
const STORY_SHEET_ICONS={
 text:'<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
 sticker:'<path d="M14.5 20H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v7.5"/><path d="M14.5 20v-3.2a2.3 2.3 0 0 1 2.3-2.3H20"/><circle cx="9" cy="10" r=".85" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r=".85" fill="currentColor" stroke="none"/><path d="M8.8 14c1.9 1.5 4.5 1.5 6.4 0"/>',
 music:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
 sparkles:'<path d="M11 3.5 12.7 8 17 9.7l-4.3 1.7L11 16l-1.7-4.6L5 9.7 9.3 8 11 3.5Z"/><path d="m18.5 14 .8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="8.3" cy="9.3" r="1.5"/><path d="m4 17 4.6-4.6 3.2 3.2 2.3-2.3L20 19"/>',
 at:'<circle cx="12" cy="12" r="4"/><path d="M16 8v5.2a2.4 2.4 0 0 0 4.8 0V12A8.8 8.8 0 1 0 17.6 19"/>',
 pin:'<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
 link:'<path d="M10 13a5 5 0 0 0 7.1 0l2-2A5 5 0 0 0 12 4l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20l1.1-1.1"/>',
 question:'<path d="M20 15.5a4 4 0 0 1-4 4H8.5L4 23V7a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8.5Z"/><path d="M9.5 9.2a2.6 2.6 0 1 1 4 2.1c-.9.6-1.5 1.1-1.5 2.2"/><circle cx="12" cy="15.6" r=".8" fill="currentColor" stroke="none"/>',
 slider:'<path d="M4.5 13.5a7.5 7.5 0 1 1 15 0"/><path d="M12 14.7s-3.2-2-3.2-4.4a2 2 0 0 1 3.2-1.6 2 2 0 0 1 3.2 1.6c0 2.4-3.2 4.4-3.2 4.4Z"/><path d="M12 14.7v3.6"/><circle cx="12" cy="19.6" r="1.3" fill="currentColor" stroke="none"/>',
 poll:'<rect x="4" y="4" width="16" height="7" rx="2.5"/><rect x="4" y="13" width="16" height="7" rx="2.5"/><path d="M8 7.5h5M8 16.5h3"/>',
 photos:'<rect x="8" y="3" width="13" height="13" rx="3"/><path d="M5 8v10a3 3 0 0 0 3 3h10"/><circle cx="12.5" cy="8.4" r="1"/><path d="m9 13 3-3 2.2 2.2 1.3-1.3L18 13"/>',
 timer:'<circle cx="12" cy="13.2" r="7.4"/><path d="M12 9.6v3.6l2.4 1.4"/><path d="M9 3h6"/><path d="M12 3v2.6"/><path d="m18.4 6.6 1.5 1.5"/>',
 hash:'<path d="M9.5 4 7 20M17 4l-2.5 16M4.5 9h15M3.5 15h15"/>',
 filter:'<path d="M4 6h8M16 6h4M4 12h4M12 12h8M4 18h10M18 18h2"/><circle cx="14" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>'};
const storySheetIcon=(k,size)=>`<svg width="${size||21}" height="${size||21}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${STORY_SHEET_ICONS[k]||STORY_SHEET_ICONS.sparkles}</svg>`;
/* One story menu at a time (owner 2026-12-29: «القوائم مايصير
   تفتح فوق بعض») + drag any menu down to close it («نسحبهم تحت
   ويتقفلون»). Opening a menu closes every other menu; opening the
   text/draw/music-trim editors closes menus too, so nothing ever
   stacks translucent over something else. */
function closeStoryMenus(except){
  document.querySelectorAll('.story-sheet,.story-music-sheet,.story-layout-picker,.story-grid-picker,.story-viewers-sheet')
    .forEach(m=>{if(m!==except&&m.id!==except){
      if(m.id==='storyMusicPanel'&&typeof stopStoryMusicPreview==='function')stopStoryMusicPreview();
      m.remove();}});
}
function bindStorySheetDrag(sheet,onClose){
  if(!sheet||sheet.dataset.dragBound)return;
  sheet.dataset.dragBound='1';
  let startX=0,startY=0,dy=0,tracking=false,engaged=false,lastY=0,lastT=0,vel=0;
  sheet.addEventListener('click',e=>{
    if(sheet.dataset.suppressClick){delete sheet.dataset.suppressClick;
      e.preventDefault();e.stopPropagation();}},true);
  sheet.addEventListener('pointerdown',e=>{
    if(e.target.closest('input,textarea,select,label,a'))return;
    const sc=e.target.closest('.story-music-results,.story-viewers-list');
    if(sc&&sc.scrollTop>0)return;
    tracking=true;engaged=false;dy=0;vel=0;
    startX=e.clientX;startY=lastY=e.clientY;lastT=performance.now();
  });
  sheet.addEventListener('pointermove',e=>{
    if(!tracking)return;
    const dx=e.clientX-startX,rawDy=e.clientY-startY;
    if(!engaged){
      if(rawDy>8&&rawDy>Math.abs(dx)){
        engaged=true;sheet.style.transition='none';
        try{sheet.setPointerCapture(e.pointerId);}catch(err){}
      }else if(Math.abs(dx)>10||rawDy<-10){tracking=false;return;}
      else return;
    }
    dy=Math.max(0,rawDy);
    const now=performance.now();
    if(now>lastT)vel=(e.clientY-lastY)/(now-lastT);
    lastY=e.clientY;lastT=now;
    e.preventDefault();
    sheet.style.transform=`translateY(${dy}px)`;
  });
  const end=()=>{
    if(!tracking)return;tracking=false;
    if(!engaged)return;
    engaged=false;
    sheet.dataset.suppressClick='1';
    setTimeout(()=>delete sheet.dataset.suppressClick,350);
    sheet.style.transition='transform .28s ease';
    if(dy>80||(dy>32&&vel>.55)){
      sheet.style.transform='translateY(105%)';
      setTimeout(()=>{if(onClose)onClose();else{
        if(sheet.id==='storyMusicPanel')stopStoryMusicPreview();
        sheet.remove();}},290);
    }else{
      sheet.style.transform='';
      setTimeout(()=>sheet.style.transition='',300);
    }
  };
  sheet.addEventListener('pointerup',end);
  sheet.addEventListener('pointercancel',end);
}
function storyPanel(id,title,body,opts){
  opts=opts||{};
  const old=document.getElementById(id);if(old){old.remove();return null;}
  closeStoryMenus();
  const el=storyEl();if(!el)return null;
  el.insertAdjacentHTML('beforeend',`<div class="story-layout-picker story-sheet" id="${id}">
    <div class="story-sheet-handle"></div>
    <div class="story-sheet-head">
      <div class="story-sheet-title"><span class="story-sheet-title-ic">${storySheetIcon(opts.icon||'sparkles',20)}</span><h2>${title}</h2></div>
      <button class="story-sheet-fold" onclick="document.getElementById('${id}').remove()" aria-label="${L('طي القائمة','Collapse','Plegar','Recolher','Свернуть')}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>
    </div>
    ${opts.hint?`<p class="story-sheet-hint"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.8 13.6 7l4.2 1.6-4.2 1.6L12 14.4l-1.6-4.2L6.2 8.6 10.4 7 12 2.8Z"/></svg><span>${opts.hint}</span></p>`:''}
    <div class="story-sheet-body">${body}</div></div>`);
  const panel=document.getElementById(id);
  bindStorySheetDrag(panel);
  return panel;
}
function openStoryStickers(){
  const emojis=['😂','❤️','🔥','✨','🎉','👀','💯','🙌','😍','🤔','👏','🌙','⭐','🎵','⚽','🍕','☕','🌸','💜','🫶'];
  storyPanel('storyStickerPanel',L('ملصقات','Stickers','Pegatinas','Adesivos','Стикеры'),
    `<div class="story-emoji-grid">${emojis.map(e=>
      `<button onclick="storyTextState().stickers.push('${e}');renderStoryText()">${e}</button>`).join('')}</div>`,
    {icon:'sticker',hint:L('اضغط على ملصق لإضافته إلى قصتك.','Tap a sticker to add it to your story.','Toca una pegatina para añadirla a tu historia.','Toque em um adesivo para adicioná-lo ao seu story.','Нажмите на стикер, чтобы добавить его в историю.')});
}
/* Music sheet like the owner's Instagram screenshot: dark sheet with
   handle, pill search, For you/Trending/Original audio/Saved tabs,
   rows with artwork, title, artist · duration and a play preview. */
let storyMusicTab='foryou',storyMusicPreviewAudio=null,storyMusicPreviewIdx=-1;
function openStoryMusic(){
  const old=document.getElementById('storyMusicPanel');
  if(old){old.remove();stopStoryMusicPreview();return;}
  closeStoryMenus();
  const el=storyEl();if(!el)return;
  storyMusicTab='foryou';
  el.insertAdjacentHTML('beforeend',`<div class="story-music-sheet" id="storyMusicPanel">
    <div class="story-music-handle"></div>
    <div class="story-sheet-head">
      <div class="story-sheet-title"><span class="story-sheet-title-ic">${storySheetIcon('music',20)}</span><h2>${L('موسيقى','Music','Música','Música','Музыка')}</h2></div>
      <button class="story-sheet-fold" onclick="openStoryMusic()" aria-label="${L('طي القائمة','Collapse','Plegar','Recolher','Свернуть')}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>
    </div>
    <p class="story-sheet-hint"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.8 13.6 7l4.2 1.6-4.2 1.6L12 14.4l-1.6-4.2L6.2 8.6 10.4 7 12 2.8Z"/></svg><span>${L('ابحث واختر أغنية لستوريك.','Search and pick a song for your story.','Busca y elige una canción para tu historia.','Busque e escolha uma música para seu story.','Найдите и выберите песню для истории.')}</span></p>
    <div class="story-music-search">${icon('search',20)}
      <input id="storyMusicQ" placeholder="Search..." autocomplete="off">
    </div>
    <div class="story-music-tabs">
      ${[['foryou','For you'],['trending','Trending'],['original','Original audio'],['saved','Saved']]
        .map(([k,label])=>`<button class="${k==='foryou'?'on':''}" data-mtab="${k}"
          onclick="setStoryMusicTab('${k}')">${label}</button>`).join('')}
    </div>
    <div id="storyMusicResults" class="story-music-results"></div>
  </div>`);
  bindStorySheetDrag(document.getElementById('storyMusicPanel'));
  const input=document.getElementById('storyMusicQ');
  let deb=null;
  input.addEventListener('input',()=>{
    clearTimeout(deb);
    deb=setTimeout(()=>searchStoryMusic(input.value),350);});
  input.addEventListener('keydown',e=>{if(e.key==='Enter')searchStoryMusic(input.value);});
  searchStoryMusic('');
}
function setStoryMusicTab(k){
  storyMusicTab=k;stopStoryMusicPreview();
  document.querySelectorAll('[data-mtab]').forEach(b=>
    b.classList.toggle('on',b.dataset.mtab===k));
  const q=(document.getElementById('storyMusicQ')||{}).value||'';
  searchStoryMusic(q);
}
function storySavedMusic(){
  try{return JSON.parse(localStorage.getItem('rk-story-music-saved')||'[]');}catch(e){return [];}
}
let storyMusicResults=[],storyMusicSearchSeq=0;
async function searchStoryMusic(rawQ){
  const box=document.getElementById('storyMusicResults');if(!box)return;
  const seq=++storyMusicSearchSeq;
  const q=String(rawQ||'').trim();
  stopStoryMusicPreview();
  if(storyMusicTab==='saved'&&!q){
    storyMusicResults=storySavedMusic();
    renderStoryMusicResults(box);
    return;
  }
  const query=q||(storyMusicTab==='trending'?'top hits 2026'
    :storyMusicTab==='original'?'lofi':'harry styles');
  box.innerHTML=`<p class="story-music-note">${L('جارٍ البحث…','Searching…')}</p>`;
  try{
    const route=storyMusicTab==='original'
      ?'/api/music/audius/search?q=':'/api/music/spotify/search?q=';
    const d=await api(route+encodeURIComponent(query));
    if(seq!==storyMusicSearchSeq||!document.getElementById('storyMusicResults'))return;
    storyMusicResults=d.tracks||[];
    renderStoryMusicResults(box);
  }catch(e){if(seq===storyMusicSearchSeq)box.innerHTML=`<p class="story-music-note">${esc(e.message||L('تعذر البحث','Search failed'))}</p>`;}
}
function renderStoryMusicResults(box){
  box.innerHTML=storyMusicResults.length?storyMusicResults.map((t,i)=>`
    <div class="story-music-row" onclick="pickStoryMusic(${i})">
      ${t.artwork?`<img decoding="async" src="${esc(t.artwork)}" alt="">`
        :`<span class="story-music-noart-row">${icon('music',22)}</span>`}
      <span class="story-music-meta"><b>${esc(t.title)}</b>
        <small>${esc(t.artist||'')}${t.duration?' · '+storyFmtTime(t.duration):''}</small></span>
      <button class="story-music-play" data-play="${i}"
        onclick="event.stopPropagation();toggleStoryMusicPreview(${i})"
        aria-label="${L('معاينة','Preview')}">▶</button>
    </div>`).join('')
    :`<p class="story-music-note">${L('لا نتائج','No results')}</p>`;
}
function stopStoryMusicPreview(){
  if(storyMusicPreviewAudio){storyMusicPreviewAudio.pause();storyMusicPreviewAudio=null;}
  storyMusicPreviewIdx=-1;
  document.querySelectorAll('[data-play]').forEach(b=>{b.textContent='▶';b.classList.remove('on');});
}
function toggleStoryMusicPreview(i){
  const t=storyMusicResults[i];if(!t||!t.streamUrl)return;
  if(storyMusicPreviewIdx===i){stopStoryMusicPreview();return;}
  stopStoryMusicPreview();
  storyMusicPreviewIdx=i;
  storyMusicPreviewAudio=new Audio(t.streamUrl);
  storyMusicPreviewAudio.play().catch(()=>toast(L('تعذر تشغيل المعاينة','Preview failed')));
  storyMusicPreviewAudio.addEventListener('ended',stopStoryMusicPreview);
  document.querySelectorAll('[data-play]').forEach(b=>{
    const on=+b.dataset.play===i;
    b.textContent=on?'❚❚':'▶';b.classList.toggle('on',on);});
}
let storyPickContext='text';
function pickStoryMusic(i){
  const t=storyMusicResults[i];if(!t)return;
  stopStoryMusicPreview();
  try{
    const saved=storySavedMusic().filter(x=>x.streamUrl!==t.streamUrl);
    saved.unshift(t);
    localStorage.setItem('rk-story-music-saved',JSON.stringify(saved.slice(0,30)));
  }catch(e){}
  openStoryMusicTrim(t);
}

/* ===== Story music (Instagram): card / lyrics / cover / disc display
   styles with a draggable clip trim. Spotify search needs API keys
   (preview URLs are not available keyless), so tracks come from
   Audius; synced lyrics come from LRCLIB when available. ===== */
const STORY_MUSIC_STYLES=[['card',L('بطاقة بيضاء','White card')],['glass',L('شفافة','Glass')],
  ['cover',L('غلاف كبير','Big cover')],['disc',L('أسطوانة','Disc')]];
function storyMusicHtml(m,opts){
  opts=opts||{};if(!m)return '';
  const style=m.style||'card';
  const art=m.artwork?`<img decoding="async" src="${esc(m.artwork)}" alt="" onerror="storyArtError(this)">`:'<span class="story-music-noart">♪</span>';
  const eq='<span class="story-eq"><i></i><i></i><i></i><i></i></span>';
  if(style==='cover')return `<div class="story-music-display cover">
    <div class="story-music-cover-art">${art}</div>
    <b>${esc(m.title)}</b><small>${esc(m.artist||'')}</small>${eq}</div>`;
  if(style==='disc')return `<div class="story-music-display disc">
    <div class="story-music-vinyl-wrap"><div class="story-music-vinyl"><div class="story-music-vinyl-art">${art}</div></div></div>
    <b>${esc(m.title)}</b><small>${esc(m.artist||'')}</small></div>`;
  if(style==='lyrics'){
    const lines=(m.lyrics&&m.lyrics.length)?m.lyrics
      :[{t:m.start||0,text:m.title},{t:(m.start||0)+3,text:m.artist||''}];
    return `<div class="story-music-display lyrics" data-lyrics="1">
      ${lines.map((l,i)=>`<p data-lt="${l.t}" class="${i===0?'on':''}">${esc(l.text)}</p>`).join('')}
      <small>♪ ${esc(m.title)} • ${esc(m.artist||'')}</small></div>`;
  }
  return `<div class="story-music-display card${style==='glass'?' glass':''}">
    <div class="story-music-card-art">${art}</div>
    <span class="story-music-card-text"><b>${esc(m.title)}</b><small>${esc(m.artist||'')}</small></span>${eq}</div>`;
}
/* Song transform (owner 2026-12-29: «الاغاني اقدر اسوي لها تصغير
   وتكبير»): drag with one finger, pinch with two to resize, double-
   tap to reset. x/y are % of the stage, scale .5–2.2; the same
   fields ride on the music sticker and on top-level music, so the
   size/place chosen here is what publishes and what viewers see. */
function storyMusicPos(m){
  return {x:Math.min(92,Math.max(8,+m.x||50)),
    y:Math.min(92,Math.max(6,+m.y||46)),
    scale:Math.min(2.2,Math.max(.5,+m.scale||1))};
}
function storyMusicSlotStyle(m){
  const p=storyMusicPos(m||{});
  return `left:${p.x}%;top:${p.y}%;transform:translate(-50%,-50%) scale(${p.scale})`;
}
function bindStoryMusicTransform(el,obj,stage,onTap){
  if(!el||!obj||!stage)return;
  Object.assign(obj,storyMusicPos(obj));
  const home={...obj};
  const pts=new Map();let base=null,tapStart=null;
  const apply=()=>{el.style.left=obj.x+'%';el.style.top=obj.y+'%';
    el.style.transform=`translate(-50%,-50%) scale(${obj.scale})`;};
  const snap=()=>{const a=[...pts.values()];
    if(a.length===1)base={n:1,x:obj.x,y:obj.y,cx:a[0].x,cy:a[0].y};
    else if(a.length>=2)base={n:2,x:obj.x,y:obj.y,scale:obj.scale,
      cx:(a[0].x+a[1].x)/2,cy:(a[0].y+a[1].y)/2,
      d:Math.max(10,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y))};
    else base=null;};
  el.addEventListener('pointerdown',e=>{
    if(e.target.closest('.story-music-remove,.story-stk-del'))return;
    e.preventDefault();
    try{el.setPointerCapture(e.pointerId);}catch(_){}
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});snap();
    tapStart=pts.size===1?{x:e.clientX,y:e.clientY,t:Date.now()}:null;
  });
  el.addEventListener('pointermove',e=>{
    if(!pts.has(e.pointerId)||!base)return;
    e.preventDefault();
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const a=[...pts.values()],r=stage.getBoundingClientRect();
    if(base.n===2&&a.length>=2){
      const cx=(a[0].x+a[1].x)/2,cy=(a[0].y+a[1].y)/2;
      const d=Math.max(10,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y));
      obj.scale=Math.min(2.2,Math.max(.5,base.scale*d/base.d));
      obj.x=Math.min(92,Math.max(8,base.x+(cx-base.cx)/r.width*100));
      obj.y=Math.min(92,Math.max(6,base.y+(cy-base.cy)/r.height*100));
    }else if(a.length===1){
      obj.x=Math.min(92,Math.max(8,base.x+(a[0].x-base.cx)/r.width*100));
      obj.y=Math.min(92,Math.max(6,base.y+(a[0].y-base.cy)/r.height*100));
    }
    apply();
  });
  const end=e=>{
    const wasTap=e.type==='pointerup'&&onTap&&tapStart&&pts.size===1
      &&Date.now()-tapStart.t<500
      &&Math.hypot(e.clientX-tapStart.x,e.clientY-tapStart.y)<8;
    if(pts.delete(e.pointerId))snap();
    tapStart=null;
    if(wasTap)onTap();
  };
  el.addEventListener('pointerup',end);
  el.addEventListener('pointercancel',end);
  if(!onTap)el.addEventListener('dblclick',e=>{
    e.preventDefault();obj.x=home.x;obj.y=home.y;obj.scale=1;apply();});
}
function bindStoryMusicAudio(m){
  const a=document.getElementById('storyMusicAudio');if(!a||!m)return;
  const start=+m.start||0,end=start+(+m.duration||15);
  const seek=()=>{try{a.currentTime=start;}catch(e){}};
  a.addEventListener('loadedmetadata',seek);
  a.addEventListener('timeupdate',()=>{
    if(a.currentTime>=end||a.currentTime<start-.3)seek();
    document.querySelectorAll('[data-lyrics] p').forEach(p=>{
      const t=+p.dataset.lt;
      p.classList.toggle('on',a.currentTime>=t&&a.currentTime<t+4);
    });
  });
}
async function fetchStoryLyrics(title,artist){
  try{
    const q='https://lrclib.net/api/search?track_name='+encodeURIComponent(title)
      +'&artist_name='+encodeURIComponent(artist||'');
    const r=await fetch(q);if(!r.ok)return [];
    const list=await r.json();
    const hit=(Array.isArray(list)?list:[]).find(x=>x.syncedLyrics);
    if(!hit)return [];
    return hit.syncedLyrics.split('\n').map(line=>{
      const mm=line.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/);
      if(!mm||!mm[3].trim())return null;
      return {t:Math.round((+mm[1]*60+ +mm[2])*10)/10,text:mm[3].trim().slice(0,140)};
    }).filter(Boolean).slice(0,80);
  }catch(e){return [];}
}
let storyMusicTrim=null;
/* Tap the song in the editor to change its shape again (owner
   2026-12-29, like his clip): the same trim/style screen reopens
   on the existing song, keeping its place and size. */
function editStoryMusic(obj){
  if(!obj||!obj.streamUrl)return;
  openStoryMusicTrim(obj,obj);
}
function openStoryMusicTrim(t,existing){
  closeStoryMenus();
  const el=storyEl();if(!el)return;
  const a0=document.getElementById('storyMusicAudio');if(a0)a0.pause();
  storyMusicTrim={track:t,existing:existing||null,
    start:existing?+existing.start||0:0,
    duration:existing?+existing.duration||15
      :Math.min(15,t.previewDuration||t.duration||15),
    style:existing&&existing.style?existing.style:'card',
    lyrics:existing&&existing.lyrics?existing.lyrics:null,
    full:existing?Math.max(30,(+existing.start||0)+(+existing.duration||15))
      :(t.previewDuration||t.duration||180)};
  el.insertAdjacentHTML('beforeend',`<div class="story-music-trim" id="storyMusicTrim">
    <div class="story-trim-top">
      <button class="story-trim-back" onclick="closeStoryMusicTrim(false)">‹ Back</button>
      <span class="story-trim-len" id="storyMusicTrimLen"></span>
      <button class="story-te-done static" onclick="closeStoryMusicTrim(true)">${L('تمام','Done','Listo','Pronto','Готово')}</button>
    </div>
    <div class="story-music-trim-stage" id="storyMusicTrimStage"></div>
    <audio id="storyMusicTrimAudio" src="${esc(t.streamUrl)}" loop></audio>
    <div class="story-music-trim-bottom">
      <div class="story-music-times"><span id="storyMusicFrom"></span><span id="storyMusicTo"></span></div>
      <div class="story-music-wave" id="storyMusicWave">
        ${Array.from({length:48},(_,i)=>`<i style="height:${22+Math.round(58*Math.abs(Math.sin(i*1.7)))}%"></i>`).join('')}
        <div class="story-film-dim left" id="storyMusicDimL"></div>
        <div class="story-film-dim right" id="storyMusicDimR"></div>
        <div class="story-film-window" id="storyMusicWindow">
          <span class="story-film-handle left" data-handle="left"></span>
          <span class="story-film-handle right" data-handle="right"></span>
        </div>
        <div class="story-film-playhead" id="storyMusicPlayhead"></div>
      </div>
      <div class="story-music-styles" id="storyMusicStyles">
        ${STORY_MUSIC_STYLES.map(([k,label])=>`<button class="story-music-style-btn${k===storyMusicTrim.style?' on':''}"
          onclick="setStoryMusicStyle('${k}')">${label}</button>`).join('')}
      </div>
    </div>
  </div>`);
  const a=document.getElementById('storyMusicTrimAudio');
  a.addEventListener('loadedmetadata',()=>{
    if(isFinite(a.duration)&&a.duration>0)storyMusicTrim.full=a.duration;
    try{a.currentTime=storyMusicTrim.start;}catch(e){}
    layoutStoryMusicTrim();
  });
  a.addEventListener('timeupdate',()=>{
    const st=storyMusicTrim;if(!st)return;
    if(a.currentTime>=st.start+st.duration||a.currentTime<st.start-.3)
      try{a.currentTime=st.start;}catch(e){}
    const ph=document.getElementById('storyMusicPlayhead');
    if(ph)ph.style.left=(a.currentTime/st.full*100)+'%';
    document.querySelectorAll('#storyMusicTrimStage [data-lyrics] p').forEach(p=>{
      const lt=+p.dataset.lt;
      p.classList.toggle('on',a.currentTime>=lt&&a.currentTime<lt+4);});
  });
  a.play().catch(()=>{});
  bindStoryMusicTrimDrag();
  renderStoryMusicTrimStage();
  layoutStoryMusicTrim();
  fetchStoryLyrics(t.title,t.artist).then(lines=>{
    if(storyMusicTrim&&storyMusicTrim.track===t){
      storyMusicTrim.lyrics=lines;
      if(storyMusicTrim.style==='lyrics')renderStoryMusicTrimStage();
    }});
}
function storyMusicTrimObject(){
  const st=storyMusicTrim,t=st.track;
  return {title:t.title,artist:t.artist||'',artwork:t.artwork||'',streamUrl:t.streamUrl,
    start:Math.round(st.start*10)/10,duration:Math.round(st.duration*10)/10,
    style:st.style,lyrics:(st.lyrics||[]).filter(l=>
      l.t>=st.start-2&&l.t<=st.start+st.duration+2)};
}
function renderStoryMusicTrimStage(){
  const box=document.getElementById('storyMusicTrimStage');if(!box)return;
  box.innerHTML=`<div class="story-music-trim-preview">${storyMusicHtml(storyMusicTrimObject())}</div>`;
}
function setStoryMusicStyle(k){
  storyMusicTrim.style=k;
  document.querySelectorAll('#storyMusicStyles .story-music-style-btn').forEach((c,i)=>
    c.classList.toggle('on',STORY_MUSIC_STYLES[i][0]===k));
  renderStoryMusicTrimStage();
}
function layoutStoryMusicTrim(){
  const st=storyMusicTrim;if(!st)return;
  const l=st.start/st.full*100,r=(st.start+st.duration)/st.full*100;
  const win=document.getElementById('storyMusicWindow');
  if(win){win.style.left=l+'%';win.style.width=(r-l)+'%';}
  const dl=document.getElementById('storyMusicDimL'),dr=document.getElementById('storyMusicDimR');
  if(dl)dl.style.width=l+'%';
  if(dr){dr.style.left=r+'%';dr.style.width=(100-r)+'%';}
  const len=document.getElementById('storyMusicTrimLen');
  if(len)len.textContent=Math.round(st.duration)+'s';
  const from=document.getElementById('storyMusicFrom'),to=document.getElementById('storyMusicTo');
  if(from){from.textContent=storyFmtTime(st.start);from.style.left=l+'%';}
  if(to){to.textContent=storyFmtTime(st.start+st.duration);to.style.left=r+'%';}
}
function bindStoryMusicTrimDrag(){
  const strip=document.getElementById('storyMusicWave');if(!strip)return;
  strip.addEventListener('pointerdown',e=>{
    const st=storyMusicTrim;if(!st)return;
    e.preventDefault();strip.setPointerCapture(e.pointerId);
    const rect=strip.getBoundingClientRect();
    const handle=e.target.closest('[data-handle]');
    const mode=handle?handle.dataset.handle:'move';
    const sx=e.clientX,s0=st.start,d0=st.duration;
    const a=document.getElementById('storyMusicTrimAudio');
    const move=ev=>{
      const dt=(ev.clientX-sx)/rect.width*st.full;
      if(mode==='left'){
        const end=s0+d0;
        st.start=Math.min(end-5,Math.max(0,Math.max(end-30,s0+dt)));
        st.duration=end-st.start;
      }else if(mode==='right'){
        st.duration=Math.min(30,Math.max(5,Math.min(st.full-st.start,d0+dt)));
      }else{
        st.start=Math.min(st.full-d0,Math.max(0,s0+dt));
      }
      if(a)try{a.currentTime=st.start;}catch(err){}
      layoutStoryMusicTrim();
    };
    const up=()=>{strip.removeEventListener('pointermove',move);
      strip.removeEventListener('pointerup',up);strip.removeEventListener('pointercancel',up);
      if(a){try{a.currentTime=st.start;}catch(err){}a.play().catch(()=>{});}};
    strip.addEventListener('pointermove',move);
    strip.addEventListener('pointerup',up);
    strip.addEventListener('pointercancel',up);
  });
}
function closeStoryMusicTrim(done){
  const st=storyMusicTrim;if(!st)return;
  const a=document.getElementById('storyMusicTrimAudio');if(a)a.pause();
  const m=done?storyMusicTrimObject():null;
  const existing=st.existing;
  storyMusicTrim=null;
  const box=document.getElementById('storyMusicTrim');if(box)box.remove();
  if(existing){
    if(done){
      const keep={x:existing.x,y:existing.y,scale:existing.scale,
        type:existing.type};
      Object.assign(existing,m,keep);
      if(existing.type!=='music')storyDraft.music=existing;
    }
    if(storyDraft.screen==='text')renderStoryText();
    else renderStoryEditor();
    return;
  }
  if(!done)return;
  storyDraft.music=m;
  if(storyPickContext==='editor'){addStorySticker({type:'music',...m});return;}
  renderStoryText();
}

function openStoryMention(){
  const panel=storyPanel('storyMentionPanel',L('منشن','Mention','Mención','Menção','Упоминание'),`
    <div class="story-search-row">
      <input id="storyMentionQ" class="story-text-input ltr" dir="ltr" placeholder="@username" autocomplete="off">
      <button class="story-btn-search" onclick="searchStoryMention()">${L('بحث','Search','Buscar','Buscar','Найти')}</button>
    </div><div id="storyMentionResults" class="story-search-results"></div>`,
    {icon:'at',hint:L('ابحث باسم المستخدم وأضفه إلى قصتك.','Search by username and add them to your story.','Busca por nombre de usuario y añádelo a tu historia.','Busque pelo nome de usuário e adicione ao seu story.','Найдите по имени пользователя и добавьте в историю.')});
  if(panel)panel.querySelector('#storyMentionQ').addEventListener('keydown',e=>{
    if(e.key==='Enter')searchStoryMention();});
}
let storyMentionResults=[],storyMentionSeq=0;
async function searchStoryMention(){
  const q=((document.getElementById('storyMentionQ')||{}).value||'').replace(/^@/,'').trim();
  const box=document.getElementById('storyMentionResults');if(!box)return;
  if(q.length<2){box.innerHTML=`<p>${L('اكتب حرفين على الأقل','Type at least two characters')}</p>`;return;}
  box.innerHTML=`<p>${L('جارٍ البحث…','Searching…')}</p>`;
  const seq=++storyMentionSeq;
  try{
    const d=await api('/api/search?q='+encodeURIComponent(q));
    if(seq!==storyMentionSeq||!document.getElementById('storyMentionResults'))return;
    storyMentionResults=(d.users||[]).filter(u=>u.id!==(me&&me.id)).slice(0,12);
    box.innerHTML=storyMentionResults.length?storyMentionResults.map((u,i)=>`
      <button class="story-search-item" onclick="pickStoryMention(${i})">${avatar(u,38)}
        <span><b>${esc(u.name||u.username||'')}</b><small>@${esc(u.username||'')}</small></span></button>`).join('')
      :`<p>${L('لا نتائج','No results')}</p>`;
  }catch(e){box.innerHTML=`<p>${esc(e.message||L('تعذر البحث','Search failed'))}</p>`;}
}
function pickStoryMention(i){
  const u=storyMentionResults[i];if(!u)return;
  if(storyPickContext==='editor'){
    if(!storyDraft.mentions.includes(u.id))storyDraft.mentions.push(u.id);
    addStorySticker({type:'mention',userId:u.id,username:u.username||'',name:u.name||''});
    return;
  }
  if(storyPickContext==='textEditor'){
    if(!storyDraft.mentions.includes(u.id))storyDraft.mentions.push(u.id);
    const ta=document.getElementById('storyTextEditArea');
    if(ta&&!ta.value.includes('@'+u.username))ta.value=(ta.value?ta.value+' ':'')+'@'+u.username;
    storyDraft.text.value=ta?ta.value:storyDraft.text.value;
    const panel=document.getElementById('storyMentionPanel');if(panel)panel.remove();
    if(ta)ta.focus();
    return;
  }
  const t=storyTextState();
  if(!t.mentions.some(m=>m.id===u.id))t.mentions.push({id:u.id,username:u.username||''});
  renderStoryText();
}
function toggleStoryDraw(){
  const t=storyTextState();t.drawing=!t.drawing;renderStoryText();
  if(t.drawing)storyPanel('storyDrawPanel',L('رسم','Draw'),`
    <div class="story-chip-row">${['#ffffff','#111111','#ffd60a','#ec2d6b','#22d3ee','#22c55e'].map(c=>
      `<button class="story-color-dot" style="background:${c}"
        onclick="storyTextState().drawColor='${c}'" aria-label="${c}"></button>`).join('')}
      <button class="story-chip" onclick="storyTextState().strokes=[];redrawStoryStrokes()">${L('مسح الرسم','Clear drawing')}</button>
      <button class="story-chip on" onclick="toggleStoryDraw()">${L('تمام','Done')}</button></div>`);
}
function bindStoryDraw(){
  const cv=document.getElementById('storyDrawCanvas');if(!cv)return;
  const stage=document.getElementById('storyTextStage');
  const resize=()=>{cv.width=stage.clientWidth*2;cv.height=stage.clientHeight*2;redrawStoryStrokes();};
  resize();
  let cur=null;
  cv.addEventListener('pointerdown',e=>{
    if(!storyTextState().drawing)return;
    e.preventDefault();cv.setPointerCapture(e.pointerId);
    const r=cv.getBoundingClientRect();
    cur={color:storyTextState().drawColor,points:[[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]]};
    storyTextState().strokes.push(cur);
  });
  cv.addEventListener('pointermove',e=>{
    if(!cur)return;
    const r=cv.getBoundingClientRect();
    cur.points.push([(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]);
    redrawStoryStrokes();
  });
  const end=()=>{cur=null;};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
}
function redrawStoryStrokes(){
  const cv=document.getElementById('storyDrawCanvas');if(!cv)return;
  const cx=cv.getContext('2d');cx.clearRect(0,0,cv.width,cv.height);
  cx.lineCap='round';cx.lineJoin='round';
  for(const st of storyTextState().strokes){
    cx.strokeStyle=st.color;cx.lineWidth=Math.max(4,cv.width*.008);cx.beginPath();
    st.points.forEach((p,i)=>{const x=p[0]*cv.width,y=p[1]*cv.height;
      if(i===0)cx.moveTo(x,y);else cx.lineTo(x,y);});
    cx.stroke();
  }
}
function storyTextCanvas(skipMusic){
  const t=storyTextState();
  const cv=document.createElement('canvas');cv.width=720;cv.height=1280;
  const cx=cv.getContext('2d');
  const g=STORY_GRADIENTS[t.bg%STORY_GRADIENTS.length];
  const grad=cx.createLinearGradient(0,0,360,1280);
  grad.addColorStop(0,g[0]);grad.addColorStop(.55,g[1]);grad.addColorStop(1,g[2]);
  cx.fillStyle=grad;cx.fillRect(0,0,720,1280);
  cx.lineCap='round';cx.lineJoin='round';
  for(const st of t.strokes){
    cx.strokeStyle=st.color;cx.lineWidth=7;cx.beginPath();
    st.points.forEach((p,i)=>{const x=p[0]*720,y=p[1]*1280;
      if(i===0)cx.moveTo(x,y);else cx.lineTo(x,y);});
    cx.stroke();
  }
  cx.textAlign='center';
  if(t.stickers.length){cx.font='92px sans-serif';
    cx.fillText(t.stickers.join(' '),360,300);}
  const value=(t.value||'').trim();
  if(value){
    cx.fillStyle=t.color;
    cx.font=`700 54px ${storyFontCss(t.font)}`;
    const words=value.split(/\s+/),lines=[];let line='';
    for(const w of words){
      if(cx.measureText(line?line+' '+w:w).width>580&&line){lines.push(line);line=w;}
      else line=line?line+' '+w:w;
    }
    if(line)lines.push(line);
    lines.slice(0,10).forEach((l,i)=>
      cx.fillText(l,360,640-(lines.length-1)*36+i*72));
  }
  cx.font='700 34px sans-serif';cx.fillStyle='#ffffff';
  t.mentions.forEach((m,i)=>cx.fillText('@'+m.username,360,1080+i*48));
  if(storyDraft.music&&!skipMusic){
    cx.fillStyle='rgba(0,0,0,.45)';
    cx.beginPath();cx.roundRect(110,120,500,84,42);cx.fill();
    cx.fillStyle='#fff';cx.font='700 30px sans-serif';
    cx.fillText('♪ '+String(storyDraft.music.title||'').slice(0,26),360,172);
  }
  return cv;
}
function downloadStoryText(){
  const a=document.createElement('a');
  a.href=storyTextCanvas().toDataURL('image/png');
  a.download='ruckus-story.png';a.click();
  toast(L('نزلت صورة الستوري','Story image downloaded','Imagen descargada'));
}
function publishStoryText(){
  const t=storyTextState();
  if(!t.value.trim()&&!t.stickers.length&&!storyDraft.music){
    toast(L('اكتب شيئًا أولًا','Write something first'));return;}
  storyDraft.layout='single';storyDraft.target=null;
  storyDraft.items=[{type:'image',src:storyTextCanvas(true).toDataURL('image/jpeg',.88)}];
  storyDraft.mentions=t.mentions.map(m=>m.id);
  storyDraft.text=storyTextDefaults();
  renderStoryEditor();
}


/* ===== Story text editor (Instagram screenshot): Done, font carousel
   Modern/Classic/Signature…, toolbar Aa/color/italic/outline/align/
   text-background/glow above the keyboard. ===== */
const STORY_TEXT_COLORS=['#ffffff','#111111','#ffd60a','#f97316','#ec2d6b','#a855f7','#2563eb','#22d3ee','#22c55e','#fda4af'];
function storyTextEditStyle(t){
  return storyTextStyle(t)+';background:'+((t.bgMode===2)?esc(t.color):(t.bgMode===1?'rgba(0,0,0,.45)':'transparent'))+';';
}
function openStoryTextEditor(){
  const el=storyEl();if(!el||document.getElementById('storyTextEditor'))return;
  closeStoryMenus();
  const t=storyDraft.text;
  const tool=(id,html,label,on)=>`<button class="story-te-tool${on?' on':''}" data-tool="${id}"
    onclick="storyTextTool('${id}')" aria-label="${label}">${html}</button>`;
  el.insertAdjacentHTML('beforeend',`<div class="story-text-editor" id="storyTextEditor">
    <button class="story-te-close" onclick="exitStoryTextEditor()" aria-label="${L('خروج','Exit')}">✕</button>
    <button class="story-te-done" onclick="closeStoryTextEditor()">${L('تمام','Done','Listo','Pronto','Готово')}</button>
    <textarea id="storyTextEditArea" class="story-te-area" maxlength="120" rows="3"
      placeholder="${L('اكتب شيئًا…','Type something…')}">${esc(t.value||'')}</textarea>
    <div class="story-te-bottom" id="storyTeBottom">
      <div class="story-te-fonts" id="storyTeFonts">${STORY_FONT_DEFS.map(f=>
        `<button class="story-te-font${storyFontKey(t.font)===f[0]?' on':''}" data-font="${f[0]}"
          style="font-family:${f[2]}" onclick="storyTextSetFont('${f[0]}')">${f[1]}</button>`).join('')}</div>
      <div class="story-te-anims" id="storyTeAnims" hidden>
        ${STORY_TEXT_ANIMS.map(a=>`<button class="story-te-anim${storyTextAnim(t.anim)===a[0]?' on':''}"
          data-anim="${a[0]}" onclick="storyTextSetAnim('${a[0]}')">${a[1]()}</button>`).join('')}
      </div>
      <div class="story-te-colors" id="storyTeColors" hidden>
        ${STORY_TEXT_COLORS.map(c=>`<button class="story-color-dot${t.color===c?' on':''}" style="background:${c}"
          onclick="storyTextSetColor('${c}')" aria-label="${c}"></button>`).join('')}
        <label class="story-te-rainbow"><input type="color" id="storyTeColorInput" value="${esc(t.color)}"></label>
      </div>
      <div class="story-te-toolbar">
        ${tool('font','Aa',L('الخط','Font'),true)}
        ${tool('color','<span class="story-te-rainbow-dot"></span>',L('اللون','Color'))}
        ${tool('italic','<i style="font-family:Georgia,serif">A</i>',L('مائل','Italic'),t.italic)}
        ${tool('outline','<span class="story-te-outline">A</span>',L('حدود','Outline'),t.outline)}
        ${tool('align','<span class="story-te-align">☰</span>',L('المحاذاة','Alignment'))}
        ${tool('bg','<span class="story-te-bgic">A</span>',L('خلفية النص','Text background'),t.bgMode>0)}
        ${tool('glow','<span>A✦</span>',L('توهج','Glow','Brillo','Brilho','Свечение'),t.glow)}
        ${tool('anim','<span class="story-te-animic">A≋</span>',L('أنيميشن','Animation','Animación','Animação','Анимация'),storyTextAnim(t.anim)!=='none')}
      </div>
    </div>
  </div>`);
  const ta=document.getElementById('storyTextEditArea');
  const apply=()=>{
    t.value=ta.value;
    ta.style.cssText=storyTextEditStyle(t);
    document.querySelectorAll('#storyTeFonts .story-te-font').forEach(b=>
      b.classList.toggle('on',b.dataset.font===storyFontKey(t.font)));
    const on={italic:t.italic,outline:t.outline,bg:t.bgMode>0,glow:t.glow,
      anim:storyTextAnim(t.anim)!=='none'};
    ta.className='story-te-area story-anim-'+storyTextAnim(t.anim);
    const al=document.querySelector('.story-te-tool[data-tool="align"] span');
    if(al)al.textContent=t.align==='left'?'☰':t.align==='right'?'☰':'☰';
    if(al)al.style.transform=t.align==='left'?'scaleX(-1)':'';
    document.querySelectorAll('#storyTeAnims .story-te-anim').forEach(b=>
      b.classList.toggle('on',b.dataset.anim===storyTextAnim(t.anim)));
    document.querySelectorAll('.story-te-tool').forEach(b=>{
      if(b.dataset.tool in on)b.classList.toggle('on',!!on[b.dataset.tool]);});
  };
  window.__storyTeApply=apply;
  ta.addEventListener('input',apply);
  /* Pinch anywhere on the editor (not the tools) resizes the text,
     same as pinching it placed on the story. */
  bindStoryTextPinch(document.getElementById('storyTextEditor'),t,apply,ta);
  document.getElementById('storyTeColorInput').addEventListener('input',e=>storyTextSetColor(e.target.value));
  const sel=document.querySelector('#storyTeFonts .on');
  if(sel)sel.scrollIntoView({inline:'center',block:'nearest'});
  /* keep the toolbar above the keyboard */
  const vv=window.visualViewport;
  const place=()=>{
    const bottom=document.getElementById('storyTeBottom');if(!bottom)return;
    const kb=vv?Math.max(0,window.innerHeight-vv.height-vv.offsetTop):0;
    bottom.style.transform=`translateY(${-kb}px)`;
  };
  if(vv){vv.addEventListener('resize',place);vv.addEventListener('scroll',place);
    window.__storyTeCleanup=()=>{vv.removeEventListener('resize',place);vv.removeEventListener('scroll',place);};}
  apply();place();
  setTimeout(()=>{ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);},60);
}
function storyTextSetFont(k){storyDraft.text.font=k;if(window.__storyTeApply)window.__storyTeApply();}
function storyTextSetColor(c){storyDraft.text.color=c;
  document.querySelectorAll('#storyTeColors .story-color-dot').forEach((b,i)=>
    b.classList.toggle('on',STORY_TEXT_COLORS[i]===c));
  if(window.__storyTeApply)window.__storyTeApply();}
function storyTextSetAnim(k){
  storyDraft.text.anim=storyTextAnim(k);
  const ta=document.getElementById('storyTextEditArea');
  if(window.__storyTeApply)window.__storyTeApply();
  /* restart the preview animation from the top */
  if(ta){ta.style.animation='none';void ta.offsetWidth;ta.style.animation='';}
}
function storyTextTool(id){
  const t=storyDraft.text;
  if(id==='font'){const f=document.getElementById('storyTeFonts');
    if(f)f.scrollBy({left:160,behavior:'smooth'});return;}
  if(id==='color'){const c=document.getElementById('storyTeColors');if(c)c.hidden=!c.hidden;
    const a=document.getElementById('storyTeAnims');if(a)a.hidden=true;return;}
  if(id==='anim'){const a=document.getElementById('storyTeAnims');if(a)a.hidden=!a.hidden;
    const c=document.getElementById('storyTeColors');if(c)c.hidden=true;return;}
  if(id==='italic')t.italic=!t.italic;
  else if(id==='outline')t.outline=!t.outline;
  else if(id==='glow')t.glow=!t.glow;
  else if(id==='bg'){t.bgMode=((t.bgMode||0)+1)%3;t.bg=t.bgMode>0;}
  else if(id==='align'){const order=['center','left','right'];
    t.align=order[(order.indexOf(t.align||'center')+1)%3];}
  if(window.__storyTeApply)window.__storyTeApply();
}
function closeStoryTextEditor(){
  const ta=document.getElementById('storyTextEditArea');
  if(ta)storyDraft.text.value=ta.value.trim();
  if(window.__storyTeCleanup)window.__storyTeCleanup();
  const ed=document.getElementById('storyTextEditor');if(ed)ed.remove();
  renderStoryEditor();
}
/* ✕ inside the text editor (owner 2026-12-29): delete the text only
   and return to the story editor — the base photo/video stays. It used
   to jump back to the camera, which threw the whole story away. */
function exitStoryTextEditor(){
  if(window.__storyTeCleanup)window.__storyTeCleanup();
  const ed=document.getElementById('storyTextEditor');if(ed)ed.remove();
  storyDraft.text=storyTextDefaults();
  if((storyDraft.items||[]).some(Boolean))renderStoryEditor();
  else renderStoryCamera();
}
function openStoryLocationForm(ctx){
  const panel=storyPanel('storyLocationPanel',L('الموقع','Location','Ubicación','Local','Место'),`
    <div class="story-sticker-form">
      <input id="storyLocationQ" class="story-text-input" maxlength="60"
        placeholder="${L('اسم المكان…','Place name…','Nombre del lugar…','Nome do lugar…','Название места…')}"
        value="${ctx==='text'?esc(storyDraft.text.location||''):''}">
      <button class="story-publish" onclick="pickStoryLocation('${ctx}')">${L('إضافة','Add','Añadir','Adicionar','Добавить')}</button>
    </div>`,
    {icon:'pin',hint:L('اكتب اسم المكان الذي تريد إضافته.','Write the place you want to add.','Escribe el lugar que quieres añadir.','Escreva o lugar que você quer adicionar.','Напишите место, которое хотите добавить.')});
  if(panel)setTimeout(()=>panel.querySelector('#storyLocationQ').focus(),60);
}
function pickStoryLocation(ctx){
  const v=(document.getElementById('storyLocationQ')||{}).value||'';
  const label=v.trim();if(!label)return;
  const panel=document.getElementById('storyLocationPanel');if(panel)panel.remove();
  if(ctx==='text'){
    storyDraft.text.location=label;
    const ta=document.getElementById('storyTextEditArea');if(ta)ta.focus();
    return;
  }
  addStorySticker({type:'location',label});
}

/* ===== Interactive story stickers (Instagram tray): location, mention,
   music, photo, poll, emoji slider, questions, link, hashtag,
   countdown, emoji stickers + photos. Viewers actually interact:
   votes, slider values, answers and countdown reminders are stored
   server-side; the author sees results/answers. ===== */
const STORY_STICKER_TRAY=[
 ['photo','image',()=>L('صورة','Photo','Foto','Foto','Фото')],
 ['music','music',()=>L('موسيقى','Music','Música','Música','Музыка')],
 ['mention','at',()=>L('منشن','Mention','Mención','Menção','Упоминание')],
 ['location','pin',()=>L('الموقع','Location','Ubicación','Local','Место')],
 ['link','link',()=>L('رابط','Link','Enlace','Link','Ссылка')],
 ['question','question',()=>L('أسئلة','Questions','Preguntas','Perguntas','Вопросы')],
 ['slider','slider',()=>L('مدى الإعجاب','Emoji slider','Control emoji','Controle emoji','Слайдер'),'warm'],
 ['poll','poll',()=>L('تصويت','Poll','Encuesta','Enquete','Опрос'),'warm'],
 ['photos','photos',()=>L('صور','Photos','Fotos','Fotos','Фото')],
 ['emoji','sticker',()=>L('ملصقات','Stickers','Pegatinas','Adesivos','Стикеры')],
 ['countdown','timer',()=>L('عد تنازلي','Countdown','Cuenta atrás','Contagem','Обратный отсчёт')],
 ['hashtag','hash',()=>L('هاشتاق','Hashtag','Hashtag','Hashtag','Хэштег')]];
function openStoryStickerTray(){
  storyPanel('storyStickerTray',L('أدوات الستوري','Story tools','Herramientas de historia','Ferramentas do story','Инструменты истории'),
    `<div class="story-sticker-tray">${STORY_STICKER_TRAY.map(([k,ic,label,warm])=>
      `<button class="${warm?'warm':''}" onclick="openStoryStickerForm('${k}')"><span class="story-tray-ic">${storySheetIcon(ic,21)}</span><small>${label()}</small></button>`).join('')}
    </div>`,
    {icon:'sparkles',hint:L('اختر أداة لإضافتها إلى قصتك.','Pick a tool to add to your story.','Elige una herramienta para tu historia.','Escolha uma ferramenta para o seu story.','Выберите инструмент для истории.')});
}
function storyStickerField(id,ph,val,type,opts){
  opts=opts||{};
  const input=`<input id="${id}" class="story-text-input${opts.ltr?' ltr':''}" ${opts.ltr?'dir="ltr"':''} type="${type||'text'}" maxlength="120"
    placeholder="${ph}" value="${esc(val||'')}" autocomplete="off">`;
  return opts.num?`<div class="story-field-num"><span>${opts.num}</span>${input}</div>`:input;
}
function openStoryStickerForm(kind){
  const tray=document.getElementById('storyStickerTray');if(tray)tray.remove();
  if(kind==='location')return openStoryLocationForm('sticker');
  if(kind==='mention'){storyPickContext='editor';return openStoryMention();}
  if(kind==='music'){storyPickContext='editor';return openStoryMusic();}
  if(kind==='photo'||kind==='photos')return pickStoryPhotoSticker(kind==='photos');
  if(kind==='emoji'){
    const emojis=['😂','❤️','🔥','✨','🎉','👀','💯','🙌','😍','🤔','👏','🌙','⭐','🎵','⚽','🍕','☕','🌸','💜','🫶','🥳','😎','🤯','🫠','👑','💎','🌈','🍓','🐱','🚀'];
    storyPanel('storyEmojiPanel',L('ملصقات','Stickers','Pegatinas','Adesivos','Стикеры'),
      `<div class="story-emoji-grid">${emojis.map(e=>
        `<button onclick="addStorySticker({type:'emoji',emoji:'${e}'})">${e}</button>`).join('')}</div>`,
      {icon:'sticker',hint:L('اضغط على ملصق لإضافته إلى قصتك.','Tap a sticker to add it to your story.','Toca una pegatina para añadirla a tu historia.','Toque em um adesivo para adicioná-lo ao seu story.','Нажмите на стикер, чтобы добавить его в историю.')});
    return;
  }
  const forms={
    poll:[L('تصويت','Poll','Encuesta','Enquete','Опрос'),storyStickerField('stfQ',L('اسأل سؤالًا…','Ask a question…','Haz una pregunta…','Faça uma pergunta…','Задайте вопрос…'))
      +storyStickerField('stfA',L('الخيار الأول','First option'),L('نعم','Yes','Sí','Sim','Да'),'text',{num:1})
      +storyStickerField('stfB',L('الخيار الثاني','Second option'),L('لا','No','No','Não','Нет'),'text',{num:2})],
    slider:[L('مدى الإعجاب','Emoji slider','Control emoji','Controle emoji','Слайдер'),storyStickerField('stfQ',L('اسأل سؤالًا…','Ask a question…','Haz una pregunta…','Faça uma pergunta…','Задайте вопрос…'))
      +`<div class="story-emoji-grid small">${['😍','🔥','❤️','😂','👏','🤯','⭐','💯'].map((e,i)=>
        `<button class="${i===0?'on':''}" data-emoji="${e}" onclick="document.querySelectorAll('#storyStickerForm .story-emoji-grid button').forEach(b=>b.classList.toggle('on',b===this));window.__stfEmoji='${e}'">${e}</button>`).join('')}</div>`],
    question:[L('أسئلة','Questions','Preguntas','Perguntas','Вопросы'),storyStickerField('stfQ',L('اسألني أي شيء','Ask me anything','Pregúntame lo que sea','Pergunte qualquer coisa','Спросите что угодно'))],
    link:[L('رابط','Link','Enlace','Link','Ссылка'),storyStickerField('stfUrl','https://…','','text',{ltr:true})
      +storyStickerField('stfLabel',L('نص الرابط (اختياري)','Link text (optional)','Texto del enlace (opcional)','Texto do link (opcional)','Текст ссылки (необязательно)'))],
    hashtag:[L('هاشتاق','Hashtag','Hashtag','Hashtag','Хэштег'),storyStickerField('stfTag','#hashtag','','text',{ltr:true})],
    countdown:[L('عد تنازلي','Countdown','Cuenta atrás','Contagem','Обратный отсчёт'),storyStickerField('stfQ',L('اسم الحدث…','Event name…','Nombre del evento…','Nome do evento…','Название события…'))
      +storyStickerField('stfWhen','','','datetime-local')
      +`<p class="story-countdown-readable" id="stfWhenReadable"></p>`]};
  const f=forms[kind];if(!f)return;
  window.__stfEmoji='😍';
  const hints={
    poll:L('اكتب السؤال ثم عدّل الخيارين.','Write the question, then edit the two options.','Escribe la pregunta y edita las dos opciones.','Escreva a pergunta e edite as duas opções.','Напишите вопрос и измените два варианта.'),
    slider:L('اكتب سؤالك واختر رمز التفاعل.','Write your question and pick a reaction emoji.','Escribe tu pregunta y elige un emoji.','Escreva sua pergunta e escolha um emoji.','Напишите вопрос и выберите эмодзи.'),
    question:L('اكتب السؤال الذي تريد أن يجيب عليه متابعوك.','Write the question your followers will answer.','Escribe la pregunta que responderán tus seguidores.','Escreva a pergunta que seus seguidores vão responder.','Напишите вопрос для ваших подписчиков.'),
    link:L('أضف رابطًا وعنوانًا اختياريًا يظهر معه.','Add a link and an optional label to show with it.','Añade un enlace y un título opcional.','Adicione um link e um título opcional.','Добавьте ссылку и необязательную подпись.'),
    hashtag:L('أضف هاشتاقًا ليسهل العثور على قصتك.','Add a hashtag so your story is easier to find.','Añade un hashtag para encontrar tu historia.','Adicione uma hashtag para encontrar seu story.','Добавьте хэштег, чтобы историю было легче найти.'),
    countdown:L('اختر اسم الحدث ثم تاريخه ووقته.','Pick the event name, then its date and time.','Elige el nombre del evento, su fecha y hora.','Escolha o nome do evento, a data e a hora.','Выберите название события, дату и время.')};
  const panel=storyPanel('storyStickerForm',f[0],
    `<div class="story-sticker-form">${f[1]}
      <button class="story-publish" onclick="submitStoryStickerForm('${kind}')">${L('إضافة','Add','Añadir','Adicionar','Добавить')}</button>
    </div>`,{icon:kind,hint:hints[kind]});
  if(panel&&kind==='countdown'){
    const inp=panel.querySelector('#stfWhen');
    const d=new Date(Date.now()+3600e3);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());
    inp.value=d.toISOString().slice(0,16);
    const show=()=>{
      const out=panel.querySelector('#stfWhenReadable');if(!out)return;
      const when=new Date(inp.value);
      out.textContent=isNaN(when)?'':when.toLocaleString(
        {ar:'ar-EG-u-nu-latn',en:'en-US',es:'es-ES',pt:'pt-BR',ru:'ru-RU'}[typeof lang!=='undefined'?lang:'ar']||undefined,
        {day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit'});
    };
    inp.addEventListener('input',show);inp.addEventListener('change',show);show();
  }
  if(panel)setTimeout(()=>{const i=panel.querySelector('input');if(i)i.focus();},60);
}
function submitStoryStickerForm(kind){
  const v=id=>((document.getElementById(id)||{}).value||'').trim();
  let st=null;
  if(kind==='poll'){
    if(!v('stfA')||!v('stfB')){toast(L('اكتب الخيارين','Write both options','Escribe ambas opciones','Escreva as duas opções','Напишите оба варианта'));return;}
    if(hasDuplicatePollOptions([v('stfA'),v('stfB')])){toast(duplicatePollOptionsMsg());return;}
    st={type:'poll',question:v('stfQ'),options:[v('stfA'),v('stfB')]};
  }else if(kind==='slider')st={type:'slider',question:v('stfQ'),emoji:window.__stfEmoji||'😍'};
  else if(kind==='question')st={type:'question',question:v('stfQ')||L('اسألني أي شيء','Ask me anything')};
  else if(kind==='link'){
    let url=v('stfUrl');if(url&&!/^https?:\/\//i.test(url))url='https://'+url;
    try{const u=new URL(url);if(u.protocol!=='https:')throw 0;
      st={type:'link',url,label:v('stfLabel')||u.hostname.replace(/^www\./,'')};}
    catch(e){toast(L('رابط غير صالح — لازم https','Invalid link — https only'));return;}
  }else if(kind==='hashtag'){
    const tag=v('stfTag').replace(/^#+/,'').replace(/\s+/g,'');
    if(!tag){toast(L('اكتب الهاشتاق','Write the hashtag'));return;}
    st={type:'hashtag',tag};
  }else if(kind==='countdown'){
    const when=Date.parse(v('stfWhen'));
    if(!when||when<=Date.now()){toast(L('اختر وقتًا بالمستقبل','Pick a future time'));return;}
    st={type:'countdown',title:v('stfQ')||L('العد التنازلي','Countdown'),endsAt:when};
  }
  if(st)addStorySticker(st);
}
function pickStoryPhotoSticker(multi){
  const inp=document.createElement('input');
  inp.type='file';inp.accept='image/*';inp.multiple=!!multi;
  inp.onchange=async()=>{
    for(const f of [...(inp.files||[])].slice(0,multi?4:1)){
      try{addStorySticker({type:'photo',src:await fileToDataUrl(f,512,true,420000)},true);}
      catch(e){toast(L('تعذر قراءة الصورة','Could not read the image'));}
    }
    renderStoryEditor();
  };
  inp.click();
}
function addStorySticker(st,keep){
  if(!storyDraft.stickers)storyDraft.stickers=[];
  if(storyDraft.stickers.length>=12){toast(L('وصلت حد الملصقات','Sticker limit reached'));return;}
  const n=storyDraft.stickers.length;
  /* Music lands centred like the approved preview (46% down);
     other stickers stagger so they don't stack on each other. */
  st.x=50;st.y=st.type==='music'?46:Math.min(78,38+n*9);st.scale=1;
  storyDraft.stickers.push(st);
  if(!keep)renderStoryEditor();
}
function storyCountdownText(endsAt){
  let ms=+endsAt-Date.now();
  if(ms<=0)return L('انتهى','Ended');
  const d=Math.floor(ms/86400e3),h=Math.floor(ms%86400e3/3600e3),
    m=Math.floor(ms%3600e3/60e3),sec=Math.floor(ms%60e3/1e3);
  const pad=n=>String(n).padStart(2,'0');
  return (d?d+'d ':'')+pad(h)+':'+pad(m)+':'+pad(sec);
}
function storyStickerInner(st,i,opts){
  const mine=opts.mine,editor=opts.editor||opts.preview,sid=opts.storyId;
  const act=(fn)=>editor?'':`onclick="event.stopPropagation();${fn}"`;
  switch(st.type){
    case 'location':return `<button class="story-stk pill loc" ${act(`storyStickerTap(${i})`)}>${storySheetIcon('pin',19)}<span>${esc(st.label)}</span></button>`;
    case 'mention':return `<button class="story-stk pill mention" ${act(`storyStickerTap(${i})`)}>@${esc(st.username)}</button>`;
    case 'hashtag':return `<button class="story-stk pill hashtag" ${act(`storyStickerTap(${i})`)}>#${esc(st.tag)}</button>`;
    case 'link':return `<button class="story-stk pill link" ${act(`storyStickerTap(${i})`)}>${storySheetIcon('link',17)}<span>${esc(st.label||st.url)}</span></button>`;
    case 'music':return `<button class="story-stk music" ${act(`storyStickerTap(${i})`)}>${storyMusicHtml(st)}</button>`;
    case 'photo':return `<img decoding="async" class="story-stk photo" src="${esc(st.src)}" alt="" onerror="storyImgError(this)">`;
    case 'emoji':return `<span class="story-stk emoji">${esc(st.emoji)}</span>`;
    case 'poll':{
      const counts=st.counts||st.options.map(()=>0);
      const total=counts.reduce((a,b)=>a+b,0);
      const show=mine||st.myVote!=null;
      return `<div class="story-stk card poll"><b>${esc(st.question||'')}</b>
        ${st.options.map((o,oi)=>{
          const pct=total?Math.round(counts[oi]/total*100):0;
          return `<button class="story-poll-opt${st.myVote===oi?' mine':''}"
            ${editor?'':`onclick="event.stopPropagation();storyStickerVote(${sid},${i},${oi})"`}>
            ${show?`<i style="width:${pct}%"></i>`:''}<span>${esc(o)}</span>
            ${show?`<b>${pct}%</b>`:''}</button>`;}).join('')}
        ${mine?`<small>${total} ${L('صوت','votes')}</small>`:''}</div>`;}
    case 'slider':{
      const val=st.myValue!=null?st.myValue:50;
      return `<div class="story-stk card slider"><b>${esc(st.question||'')}</b>
        <div class="story-slider-wrap"><span class="story-slider-emoji" style="left:${val}%">${esc(st.emoji||'😍')}</span>
        <input type="range" min="0" max="100" value="${val}" ${editor||mine?'disabled':''}
          oninput="this.previousElementSibling.style.left=this.value+'%'"
          onchange="storyStickerSlide(${sid},${i},this.value)"
          onclick="event.stopPropagation()" onpointerdown="event.stopPropagation();pauseStoryViewer(true,'hold')" onpointerup="pauseStoryViewer(false,'hold')" onpointercancel="pauseStoryViewer(false,'hold')"></div>
        ${mine&&st.count?`<small>${L('المتوسط','Average')} ${Math.round(st.avg)}% • ${st.count}</small>`
          :st.myValue!=null?`<small>${st.myValue}%</small>`:''}</div>`;}
    case 'question':return `<div class="story-stk card question"><b>${esc(st.question||'')}</b>
      ${mine?((st.answers||[]).length
        ?st.answers.slice(-4).map(a=>`<p><b>@${esc(a.username)}</b> ${esc(a.text)}</p>`).join('')
        :`<small>${L('لا إجابات بعد','No answers yet')}</small>`)
      :editor?`<input class="story-stk-input" disabled placeholder="${L('اكتب ردك…','Type your answer…')}">`
      :`<div class="story-stk-ask"><input id="storyQ-${i}" class="story-stk-input" maxlength="200"
          placeholder="${st.myAnswered?L('أجبت — عدّل إجابتك…','Answered — edit…'):L('اكتب ردك…','Type your answer…')}"
          onclick="event.stopPropagation()" onpointerdown="event.stopPropagation()"
          onfocus="pauseStoryViewer(true,'reply')" onblur="pauseStoryViewer(false,'reply')">
        <button onclick="event.stopPropagation();storyStickerAnswer(${sid},${i})">${L('إرسال','Send')}</button></div>`}
      </div>`;
    case 'countdown':return `<div class="story-stk card countdown"><b>${esc(st.title||'')}</b>
      <span class="story-cd-time">${storyCountdownText(st.endsAt)}</span>
      ${editor?'':mine?`<small>${st.subscribers||0} ${L('ينتظرون','waiting')}</small>`
        :`<button class="story-cd-btn${st.subscribed?' on':''}"
            onclick="event.stopPropagation();storyStickerCountdown(${sid},${i})">
            ${st.subscribed?'✓ '+L('بيوصلك تنبيه','Reminder on'):L('ذكّرني','Remind me')}</button>`}
      </div>`;
    default:return '';
  }
}
function storyStickersHtml(list,opts){
  opts=opts||{};
  return (list||[]).map((st,i)=>`<div class="story-sticker${opts.editor?' editable':''}"
    data-stk="${i}" style="left:${st.x||50}%;top:${st.y||50}%;
    transform:translate(-50%,-50%) scale(${st.scale||1})">
    ${storyStickerInner(st,i,opts)}
    ${opts.editor?`<button class="story-stk-del" onclick="event.stopPropagation();storyDraft.stickers.splice(${i},1);renderStoryEditor()" aria-label="${L('حذف','Delete')}">✕</button>`:''}
  </div>`).join('');
}
function bindStoryStickerDrag(){
  const stage=document.getElementById('storyStage');if(!stage)return;
  stage.querySelectorAll('.story-sticker.editable').forEach(el=>{
    const st=storyDraft.stickers[+el.dataset.stk];if(!st)return;
    bindStoryMusicTransform(el,st,stage,
      st.type==='music'?()=>editStoryMusic(st):null);
  });
}
function currentStory(){
  const vs=storyViewState;if(!vs)return null;
  const g=storyGroups[vs.gi];return g?g.stories[vs.si]:null;
}
function refreshStoryStickers(){
  const st=currentStory(),layer=document.getElementById('storyStickersLayer');
  if(!st||!layer)return;
  const mine=st.mine||st.userId===(me&&me.id);
  layer.innerHTML=storyStickersHtml(st.stickers||[],{storyId:st.id,mine});
}
async function storyStickerAct(sid,i,value){
  const d=await api(`/api/stories/${sid}/sticker`,{method:'POST',
    body:JSON.stringify({index:i,value,section})});
  const st=currentStory();
  if(st&&st.id===sid&&d.sticker){st.stickers[i]=d.sticker;refreshStoryStickers();}
  return d;
}
async function storyStickerVote(sid,i,oi){
  try{await storyStickerAct(sid,i,oi);}catch(e){toast(e.message);}
}
async function storyStickerSlide(sid,i,val){
  try{await storyStickerAct(sid,i,+val);toast(val+'%');}catch(e){toast(e.message);}
}
async function storyStickerAnswer(sid,i){
  const inp=document.getElementById('storyQ-'+i);
  const text=inp?inp.value.trim():'';
  if(!text)return;
  try{await storyStickerAct(sid,i,text);toast(L('وصل جوابك','Answer sent'));pauseStoryViewer(false);}
  catch(e){toast(e.message);}
}
async function storyStickerCountdown(sid,i){
  try{const d=await storyStickerAct(sid,i,'toggle');
    toast(d.sticker&&d.sticker.subscribed?L('بيوصلك تنبيه عند الانتهاء','You will be reminded')
      :L('انشال التنبيه','Reminder removed'));}
  catch(e){toast(e.message);}
}
function storyStickerTap(i){
  const st=currentStory();if(!st)return;
  const stk=(st.stickers||[])[i];if(!stk)return;
  if(stk.type==='link'){{const u=safeHttpUrl(stk.url);if(u)window.open(u,'_blank','noopener');};return;}
  if(stk.type==='location'){
    window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(stk.label),'_blank','noopener');return;}
  if(stk.type==='mention'){closeStoryOverlay();openGlobalProfile(stk.userId);return;}
  if(stk.type==='hashtag'){
    closeStoryOverlay();
    if(typeof openSearch==='function'){openSearch();
      setTimeout(()=>{const q=document.getElementById('q');
        if(q){q.value='#'+stk.tag;q.dispatchEvent(new Event('input',{bubbles:true}));}},80);}
    else toast('#'+stk.tag);
    return;}
  if(stk.type==='music'){
    const a=document.getElementById('storyMusicAudio');
    if(a){if(a.paused)a.play().catch(()=>{});else a.pause();}
    return;}
}

/* ===== Story drawing (Instagram video): pens on top, colors at the
   bottom, undo, Done. Strokes are stored normalized so they replay
   identically in the viewer over photo or video. ===== */
const STORY_PENS=[
 ['pen',L('قلم','Pen'),'✎',5,1],
 ['marker',L('محدد','Marker'),'🖍',16,.45],
 ['neon',L('نيون','Neon'),'✦',6,1],
 ['eraser',L('ممحاة','Eraser'),'⌫',26,1]];
const STORY_DRAW_COLORS=['#ffffff','#111111','#ffd60a','#f97316','#ef4444','#ec2d6b','#a855f7','#2563eb','#22d3ee','#22c55e','#fda4af','#a16207'];
let storyDrawState=null;
function storyDrawSvgHtml(strokes){
  if(!strokes||!strokes.length)return '';
  const lines=strokes.map(st=>{
    const pts=(st.points||[]).map(p=>(p[0]*100).toFixed(2)+','+(p[1]*100).toFixed(2)).join(' ');
    const pen=STORY_PENS.find(p=>p[0]===st.tool)||STORY_PENS[0];
    const w=(st.width||pen[3])/4;
    const style=st.tool==='neon'
      ?`filter:drop-shadow(0 0 1.2px ${esc(st.color)}) drop-shadow(0 0 3px ${esc(st.color)})`:'';
    return `<polyline points="${pts}" fill="none" stroke="${esc(st.color)}"
      stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"
      opacity="${pen[4]}" style="${style}" vector-effect="non-scaling-stroke"/>`;
  }).join('');
  return `<svg class="story-draw-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>`;
}
function openStoryDrawEditor(){
  const el=storyEl();if(!el||document.getElementById('storyDrawEditor'))return;
  closeStoryMenus();
  if(!storyDraft.drawStrokes)storyDraft.drawStrokes=[];
  storyDrawState={tool:'pen',color:'#ffffff'};
  el.insertAdjacentHTML('beforeend',`<div class="story-draw-editor" id="storyDrawEditor">
    <canvas id="storyDrawEditCanvas"></canvas>
    <div class="story-draw-top">
      <button class="story-draw-undo" onclick="storyDrawUndo()" aria-label="${L('تراجع','Undo')}">↩</button>
      <div class="story-draw-pens">${STORY_PENS.map(p=>
        `<button data-pen="${p[0]}" class="${p[0]==='pen'?'on':''}" onclick="storyDrawSetTool('${p[0]}')"
          aria-label="${p[1]}"><span>${p[2]}</span><small>${p[1]}</small></button>`).join('')}</div>
      <button class="story-te-done static" onclick="closeStoryDrawEditor()">${L('تمام','Done','Listo','Pronto','Готово')}</button>
    </div>
    <div class="story-draw-bottom">
      <div class="story-draw-colors">${STORY_DRAW_COLORS.map(c=>
        `<button class="story-color-dot${c==='#ffffff'?' on':''}" style="background:${c}"
          onclick="storyDrawSetColor('${c}')" aria-label="${c}"></button>`).join('')}
        <label class="story-te-rainbow"><input type="color" id="storyDrawColorInput" value="#ffffff"></label>
      </div>
    </div>
  </div>`);
  const cv=document.getElementById('storyDrawEditCanvas');
  const stage=document.getElementById('storyStage');
  const r=stage.getBoundingClientRect();
  cv.width=r.width*2;cv.height=r.height*2;
  cv.style.width=r.width+'px';cv.style.height=r.height+'px';
  cv.style.left=r.left+'px';cv.style.top=r.top+'px';
  document.getElementById('storyDrawColorInput')
    .addEventListener('input',e=>storyDrawSetColor(e.target.value));
  redrawStoryDrawEdit();
  let cur=null;
  cv.addEventListener('pointerdown',e=>{
    e.preventDefault();cv.setPointerCapture(e.pointerId);
    const rect=cv.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
    if(storyDrawState.tool==='eraser'){storyDrawErase(x,y);cur='erase';return;}
    const pen=STORY_PENS.find(p=>p[0]===storyDrawState.tool);
    cur={tool:storyDrawState.tool,color:storyDrawState.color,width:pen[3],points:[[x,y]]};
    storyDraft.drawStrokes.push(cur);
    redrawStoryDrawEdit();
  });
  cv.addEventListener('pointermove',e=>{
    if(!cur)return;
    const rect=cv.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
    if(cur==='erase'){storyDrawErase(x,y);return;}
    const last=cur.points[cur.points.length-1];
    if(Math.hypot(x-last[0],y-last[1])<.004)return;
    if(cur.points.length<400)cur.points.push([x,y]);
    redrawStoryDrawEdit();
  });
  const end=()=>{cur=null;};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
}
function storyDrawErase(x,y){
  const before=storyDraft.drawStrokes.length;
  storyDraft.drawStrokes=storyDraft.drawStrokes.filter(st=>
    !(st.points||[]).some(p=>Math.hypot(p[0]-x,p[1]-y)<.045));
  if(storyDraft.drawStrokes.length!==before)redrawStoryDrawEdit();
}
function redrawStoryDrawEdit(){
  const cv=document.getElementById('storyDrawEditCanvas');if(!cv)return;
  const cx=cv.getContext('2d');cx.clearRect(0,0,cv.width,cv.height);
  cx.lineCap='round';cx.lineJoin='round';
  for(const st of storyDraft.drawStrokes||[]){
    const pen=STORY_PENS.find(p=>p[0]===st.tool)||STORY_PENS[0];
    cx.strokeStyle=st.color;cx.globalAlpha=pen[4];
    cx.lineWidth=(st.width||pen[3])*2;
    cx.shadowBlur=st.tool==='neon'?18:0;cx.shadowColor=st.color;
    cx.beginPath();
    (st.points||[]).forEach((p,i)=>{
      const x=p[0]*cv.width,y=p[1]*cv.height;
      if(i===0)cx.moveTo(x,y);else cx.lineTo(x,y);});
    if((st.points||[]).length===1)cx.lineTo(st.points[0][0]*cv.width+.1,st.points[0][1]*cv.height+.1);
    cx.stroke();
  }
  cx.globalAlpha=1;cx.shadowBlur=0;
}
function storyDrawSetTool(tool){
  storyDrawState.tool=tool;
  document.querySelectorAll('.story-draw-pens button').forEach(b=>
    b.classList.toggle('on',b.dataset.pen===tool));
}
function storyDrawSetColor(c){
  storyDrawState.color=c;
  if(storyDrawState.tool==='eraser')storyDrawSetTool('pen');
  document.querySelectorAll('.story-draw-colors .story-color-dot').forEach((b,i)=>
    b.classList.toggle('on',STORY_DRAW_COLORS[i]===c));
}
function storyDrawUndo(){
  storyDraft.drawStrokes.pop();redrawStoryDrawEdit();
}
function closeStoryDrawEditor(){
  const ed=document.getElementById('storyDrawEditor');if(ed)ed.remove();
  storyDrawState=null;
  renderStoryEditor();
}


/* ===== Story video trimmer (Instagram): Back / Done on top, preview,
   filmstrip at the bottom with a draggable selection window and
   handles, selection capped at 30 seconds. ===== */
let storyTrimState=null;
const storyFmtTime=sec=>{sec=Math.max(0,sec||0);
  return Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');};
function openStoryTrimmer(file,fullDuration,existing){
  stopStoryCamera();
  const dur=fullDuration||30;
  storyTrimState={file,full:dur,existing:!!existing,
    start:existing&&storyDraft.items[0]?storyDraft.items[0].trimStart||0:0,
    end:0,url:URL.createObjectURL(file)};
  storyTrimState.end=existing&&storyDraft.items[0]&&storyDraft.items[0].trimEnd!=null
    ?storyDraft.items[0].trimEnd:Math.min(dur,30);
  const el=storyOverlayShell(`
   <div class="story-trim">
     <div class="story-trim-top">
       <button class="story-trim-back" onclick="closeStoryTrimmer(false)">‹ Back</button>
       <span class="story-trim-len" id="storyTrimLen"></span>
       <button class="story-te-done static" onclick="closeStoryTrimmer(true)">${L('تمام','Done','Listo','Pronto','Готово')}</button>
     </div>
     <div class="story-trim-stage">
       <video id="storyTrimVideo" src="${storyTrimState.url}" playsinline loop muted autoplay></video>
       <button class="story-trim-play" id="storyTrimPlay" onclick="toggleStoryTrimPlay()" aria-label="${L('تشغيل','Play')}">❚❚</button>
     </div>
     <div class="story-trim-bottom">
       <div class="story-trim-times"><span id="storyTrimStart"></span>
         <span>${L('قص حتى 30 ثانية','Trim up to 30 seconds')}</span>
         <span id="storyTrimEnd"></span></div>
       <div class="story-filmstrip" id="storyFilmstrip">
         <div class="story-film-frames" id="storyFilmFrames"></div>
         <div class="story-film-dim left" id="storyFilmDimL"></div>
         <div class="story-film-dim right" id="storyFilmDimR"></div>
         <div class="story-film-window" id="storyFilmWindow">
           <span class="story-film-handle left" data-handle="left"></span>
           <span class="story-film-handle right" data-handle="right"></span>
         </div>
         <div class="story-film-playhead" id="storyFilmPlayhead"></div>
       </div>
     </div>
   </div>`);
  const vid=el.querySelector('#storyTrimVideo');
  vid.addEventListener('loadedmetadata',()=>{
    if(isFinite(vid.duration)&&vid.duration>0){
      storyTrimState.full=vid.duration;
      if(!existing)storyTrimState.end=Math.min(vid.duration,30);
    }
    try{vid.currentTime=storyTrimState.start;}catch(e){}
    vid.play().catch(()=>{});
    layoutStoryTrim();
    buildStoryFilmstrip();
  });
  vid.addEventListener('timeupdate',()=>{
    const st=storyTrimState;if(!st)return;
    if(vid.currentTime>=st.end||vid.currentTime<st.start-.25)
      try{vid.currentTime=st.start;}catch(e){}
    const ph=document.getElementById('storyFilmPlayhead');
    if(ph)ph.style.left=(vid.currentTime/st.full*100)+'%';
  });
  bindStoryTrimDrag();
  layoutStoryTrim();
}
function layoutStoryTrim(){
  const st=storyTrimState;if(!st)return;
  const l=st.start/st.full*100,r=st.end/st.full*100;
  const win=document.getElementById('storyFilmWindow');
  if(win){win.style.left=l+'%';win.style.width=(r-l)+'%';}
  const dl=document.getElementById('storyFilmDimL'),dr=document.getElementById('storyFilmDimR');
  if(dl)dl.style.width=l+'%';
  if(dr){dr.style.left=r+'%';dr.style.width=(100-r)+'%';}
  const set=(id,txt)=>{const e=document.getElementById(id);if(e)e.textContent=txt;};
  set('storyTrimStart',storyFmtTime(st.start));
  set('storyTrimEnd',storyFmtTime(st.end));
  set('storyTrimLen',storyFmtTime(st.end-st.start)+' / 0:30');
}
async function buildStoryFilmstrip(){
  const st=storyTrimState;if(!st)return;
  const box=document.getElementById('storyFilmFrames');if(!box)return;
  const N=12;
  box.innerHTML=Array.from({length:N},()=>'<span></span>').join('');
  const v=document.createElement('video');
  v.muted=true;v.playsInline=true;v.preload='auto';v.src=st.url;
  await new Promise(r=>{v.onloadedmetadata=r;v.onerror=r;setTimeout(r,2500);});
  const cv=document.createElement('canvas');cv.width=72;cv.height=96;
  const cx=cv.getContext('2d');
  for(let i=0;i<N;i++){
    if(!storyTrimState||storyTrimState!==st)return;
    const t=st.full*(i+.5)/N;
    await new Promise(r=>{v.onseeked=r;v.onerror=r;
      try{v.currentTime=Math.min(st.full-.05,t);}catch(e){r();}setTimeout(r,700);});
    try{
      const scale=Math.max(cv.width/(v.videoWidth||72),cv.height/(v.videoHeight||96));
      const w=(v.videoWidth||72)*scale,h=(v.videoHeight||96)*scale;
      cx.drawImage(v,(cv.width-w)/2,(cv.height-h)/2,w,h);
      const cell=box.children[i];
      if(cell)cell.style.backgroundImage=`url(${cv.toDataURL('image/jpeg',.6)})`;
    }catch(e){}
  }
}
function bindStoryTrimDrag(){
  const strip=document.getElementById('storyFilmstrip');if(!strip)return;
  strip.addEventListener('pointerdown',e=>{
    const st=storyTrimState;if(!st)return;
    e.preventDefault();strip.setPointerCapture(e.pointerId);
    const rect=strip.getBoundingClientRect();
    const handle=e.target.closest('[data-handle]');
    const mode=handle?handle.dataset.handle:'move';
    const sx=e.clientX,s0=st.start,e0=st.end;
    const vid=document.getElementById('storyTrimVideo');
    const move=ev=>{
      const dt=(ev.clientX-sx)/rect.width*st.full;
      if(mode==='left'){
        st.start=Math.min(e0-1,Math.max(0,Math.max(e0-30,s0+dt)));
        if(vid)try{vid.currentTime=st.start;}catch(err){}
      }else if(mode==='right'){
        st.end=Math.max(s0+1,Math.min(st.full,Math.min(s0+30,e0+dt)));
        if(vid)try{vid.currentTime=Math.max(st.start,st.end-.2);}catch(err){}
      }else{
        const len=e0-s0;
        st.start=Math.min(st.full-len,Math.max(0,s0+dt));
        st.end=st.start+len;
        if(vid)try{vid.currentTime=st.start;}catch(err){}
      }
      layoutStoryTrim();
    };
    const up=()=>{strip.removeEventListener('pointermove',move);
      strip.removeEventListener('pointerup',up);strip.removeEventListener('pointercancel',up);
      if(vid){try{vid.currentTime=st.start;}catch(err){}vid.play().catch(()=>{});}};
    strip.addEventListener('pointermove',move);
    strip.addEventListener('pointerup',up);
    strip.addEventListener('pointercancel',up);
  });
}
function toggleStoryTrimPlay(){
  const vid=document.getElementById('storyTrimVideo');
  const btn=document.getElementById('storyTrimPlay');
  if(!vid)return;
  if(vid.paused){vid.play().catch(()=>{});if(btn)btn.textContent='❚❚';}
  else{vid.pause();if(btn)btn.textContent='▶';}
}
function reopenStoryTrimmer(){
  const it=storyDraft.items.find(i=>i&&i.type==='video');
  if(it&&it.file)openStoryTrimmer(it.file,it.fullDuration||it.duration,true);
}
function closeStoryTrimmer(done){
  const st=storyTrimState;if(!st)return;
  const vid=document.getElementById('storyTrimVideo');
  if(vid)vid.pause();
  if(!done){
    URL.revokeObjectURL(st.url);storyTrimState=null;
    if(st.existing)renderStoryEditor();else renderStoryCamera();
    return;
  }
  const item={type:'video',src:st.url,file:st.file,
    trimStart:Math.round(st.start*10)/10,trimEnd:Math.round(st.end*10)/10,
    fullDuration:st.full,duration:Math.round((st.end-st.start)*10)/10};
  storyTrimState=null;
  storyDraft.layout='single';storyDraft.target=null;
  storyDraft.items=[item];
  renderStoryEditor();
}


/* Filters and layout stay hidden until their icon is tapped. */
function openStoryFiltersPanel(){
  storyPanel('storyFiltersPanel',L('الفلاتر','Filters','Filtros','Filtros','Фильтры'),
    storyFilterPickerHtml('setStoryFilter'),
    {icon:'filter',hint:L('اختر فلترًا ليظهر على قصتك.','Pick a filter for your story.','Elige un filtro para tu historia.','Escolha um filtro para o seu story.','Выберите фильтр для истории.')});
}
function openStoryLayoutPanel(){
  const old=document.getElementById('storyLayoutPanel');if(old){old.remove();return;}
  closeStoryMenus();
  const el=storyEl();if(!el)return;
  el.insertAdjacentHTML('beforeend',`<div class="story-grid-picker" id="storyLayoutPanel" role="menu"
    aria-label="${L('تغيير الشبكة','Change grid','Cambiar cuadrícula','Mudar grade','Сменить сетку')}">${STORY_GRID_PICKER.map(id=>storyLayoutDef(id)).map(def=>
      storyLayoutThumb(def,storyLayoutDef(storyDraft.layout)[0]===def[0])).join('')}</div>`);
  bindStorySheetDrag(document.getElementById('storyLayoutPanel'));
}

function saveStoryLayout(){
  if(storyFilled()<storyCells()){
    toast(L('كمّل كل خانات اللاي آوت أولًا','Fill every layout cell first','Completa todas las celdas'));return;}
  /* Photos lock here; text, music and stickers go above them. */
  storyDraft.layoutSaved=true;
  renderStoryEditor();
}

/* Instagram-style story icons: white outline, name beside the circle. */
const storyStickerSvg='<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M16 3v5h5"/><circle cx="9" cy="10" r=".6" fill="currentColor"/><circle cx="15" cy="10" r=".6" fill="currentColor"/><path d="M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2"/></svg>';
const storyMusicSvg='<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>';
const storySparklesSvg='<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M10 3l1.7 5.3L17 10l-5.3 1.7L10 17l-1.7-5.3L3 10l5.3-1.7L10 3Z"/><path d="M18.5 14.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6Z"/></svg>';
const storyDrawSvg='<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 17c3-7 6-10 8-10 3 0 2 5 5 5 2 0 3.5-2.5 5-6"/><path d="M4 21h16"/></svg>';
const storyLayoutSvg='<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M12 3.5v17M3.5 12h17"/></svg>';
const storySoundSvg='<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
const storyMuteSvg='<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4Z"/><path d="m16 9.5 5 5m0-5-5 5"/></svg>';
const storyTrimSvg='<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.2 7.8 20 19M8.2 16.2 20 5"/></svg>';
const storyChevronDownSvg='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 9 7 7 7-7"/></svg>';
const storyChevronUpSvg='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 15 7-7 7 7"/></svg>';
function storyEditorTool(ic,label,fn,on){
  return `<button class="story-editor-tool${on?' on':''}" onclick="${fn}" aria-label="${label}">
    <span class="story-editor-ic">${ic}</span><small>${label}</small></button>`;
}
function renderStoryEditor(focusText){
  storyCreatorOpen=true;storyDraft.screen='editor';
  stopStoryCamera();
  const d=storyDraft;
  const isVideo=!!(d.items[0]&&d.items[0].type==='video');
  /* Layout flow (owner 2026-12-29): fill the cells, adjust each
     photo, tap حفظ to lock them — only then do text/music/
     stickers appear above the locked photos. */
  const adjusting=storyCells()>1&&!d.layoutSaved;
  const el=storyOverlayShell(`
   <div class="story-stage editor-full" id="storyStage">
     ${storyGridHtml(d.items,d.layout,d.filter)}
     ${adjusting?'':`${storyDrawSvgHtml(d.drawStrokes)}
     ${storyTextHtml(d.text)}
     <div class="story-stickers-layer" id="storyStickersLayer">${storyStickersHtml(d.stickers||[],{editor:true})}</div>
     ${d.music&&!(d.stickers||[]).some(x=>x.type==='music')
       ?`<div class="story-music-slot editable" id="storyMusicSlot" style="${storyMusicSlotStyle(d.music)}">${storyMusicHtml(d.music)}
         <button class="story-music-remove" onclick="storyDraft.music=null;renderStoryEditor()" aria-label="${L('إزالة','Remove')}">✕</button></div>`:''}
     ${(()=>{const mm=d.music||(d.stickers||[]).find(x=>x.type==='music');
       return mm?`<audio id="storyMusicAudio" src="${esc(mm.streamUrl)}" loop autoplay></audio>`:'';})()}`}
     <div class="story-editor-top">
       <button class="story-round-btn plain" onclick="exitStoryCreator()" aria-label="${L('إغلاق','Close')}">✕</button>
     </div>
     ${adjusting?'':`<div class="story-editor-tools">
       ${storyEditorTool('<span class="story-tool-ic text">Aa</span>',L('نص','Text','Texto','Texto','Текст'),'openStoryTextEditor()')}
       ${storyEditorTool(storyStickerSvg,L('ملصقات','Stickers','Pegatinas','Adesivos','Стикеры'),'openStoryStickerTray()')}
       ${storyEditorTool(storyMusicSvg,L('موسيقى','Music','Música','Música','Музыка'),"storyPickContext='editor';openStoryMusic()")}
       ${storyEditorTool(storySparklesSvg,L('تأثيرات','Effects','Efectos','Efeitos','Эффекты'),'openStoryFiltersPanel()',d.filter!=='none')}
       ${d.editorMore?`
       ${storyEditorTool(storyDrawSvg,L('رسم','Draw','Dibujar','Desenhar','Рисовать'),'openStoryDrawEditor()')}
       ${storyEditorTool(storyLayoutSvg,L('لاي آوت','Layout','Diseño','Layout','Макет'),'openStoryLayoutPanel()',storyCells()>1)}
       ${isVideo?`${storyEditorTool(d.muted?storyMuteSvg:storySoundSvg,L('كتم الصوت','Mute','Silenciar','Silenciar','Без звука'),'toggleStoryMute()',d.muted)}
       ${storyEditorTool(storyTrimSvg,L('قص','Trim','Recortar','Cortar','Обрезать'),'reopenStoryTrimmer()')}`:''}`:''}
       <button class="story-editor-arrow" onclick="storyDraft.editorMore=!storyDraft.editorMore;renderStoryEditor()" aria-label="${L('المزيد','More','Más','Mais','Ещё')}"><span class="story-editor-ic">${d.editorMore?storyChevronUpSvg:storyChevronDownSvg}</span></button>
     </div>`}
     <div class="story-editor-bottom">
       ${adjusting?`<p class="story-layout-save-hint">${L('اسحب كل صورة لضبطها، وانقرها لحذفها','Drag each photo to adjust it, tap it to remove it','Arrastra cada foto para ajustarla, tócala para quitarla')}</p>
       <button class="story-layout-save" onclick="saveStoryLayout()">${L('حفظ','Save','Guardar','Salvar','Сохранить')}</button>`
       :`<div class="story-publish-row">
         <button class="story-your-story" id="storyPublishBtn" onclick="publishStory()">${avatar(me,38)}<span>${L('ستوريك','Your story','Tu historia','Seu story','Ваша история')}</span></button>
         <button class="story-publish-arrow" id="storyPublishArrow" onclick="publishStory()" aria-label="${L('نشر الستوري','Publish story')}">→</button>
       </div>`}
     </div>
   </div>`);
  if(adjusting)bindStoryLayoutAdjust();
  else{
    /* Locked photos: framing applied, no drag/tap on the cells. */
    applyStoryFits([...el.querySelectorAll('#storyStage .story-grid-cell')],d.items);
    bindStoryTextDrag();bindStoryStickerDrag();bindStoryFilterSwipe(el.querySelector('#storyStage'));
    bindStoryMusicTransform(el.querySelector('#storyMusicSlot'),d.music,
      el.querySelector('#storyStage'),()=>editStoryMusic(d.music));
    bindStoryMusicAudio(d.music||(d.stickers||[]).find(x=>x.type==='music'));
  }
  const ev=el.querySelector('.story-stage video');
  const vit=d.items.find(i=>i&&i.type==='video');
  if(ev){ev.muted=!!d.muted;}
  if(ev&&vit&&vit.trimStart!=null){
    ev.addEventListener('loadedmetadata',()=>{try{ev.currentTime=vit.trimStart;}catch(e){}});
    ev.addEventListener('timeupdate',()=>{
      if(ev.currentTime>=vit.trimEnd||ev.currentTime<vit.trimStart-.2)
        try{ev.currentTime=vit.trimStart;}catch(e){}});
  }
  if(focusText&&!adjusting)setTimeout(()=>openStoryTextEditor(),60);
}
function toggleStoryMute(){
  storyDraft.muted=!storyDraft.muted;
  renderStoryEditor();
}
/* Pinch helper: two fingers resize obj.size (14–100px) like
   Instagram. Touch events on the CONTAINER (stage/editor), not just
   the small text box: one finger on the text and the other anywhere
   else still counts — binding to the box alone meant the second
   finger usually landed outside it and nothing happened on iOS.
   Pointer events are the desktop fallback; touch wins when present
   so Android does not double-fire. */
function bindStoryTextPinch(el,obj,onChange,hit){
  if(!el||!obj)return;
  const pts=new Map();let startDist=0,startSize=0,pinching=false,lastTouch=0;
  const flagEl=hit||el;
  const dist=()=>{const [a,b]=[...pts.values()];
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));};
  const begin=()=>{
    if(hit&&![...pts.values()].some(p=>p.onHit))return false;
    if(!hit&&[...pts.values()].every(p=>p.inTools))return false;
    startDist=dist();startSize=obj.size||34;pinching=true;
    flagEl.dataset.pinched='1';return true;
  };
  const move=()=>{
    if(!pinching||pts.size!==2||!startDist)return;
    obj.size=Math.round(Math.min(100,Math.max(14,startSize*dist()/startDist)));
    if(onChange)onChange();
  };
  const end=()=>{
    if(pts.size<2){pinching=false;startDist=0;
      setTimeout(()=>{delete flagEl.dataset.pinched;},400);}
  };
  const onHit=t=>!!(hit&&t.target&&hit.contains(t.target));
  const inTools=t=>!!(t.target&&t.target.closest&&
    t.target.closest('button,input,.story-te-bottom'));
  el.addEventListener('touchstart',e=>{
    lastTouch=Date.now();
    for(const t of e.changedTouches)
      pts.set('t'+t.identifier,{x:t.clientX,y:t.clientY,
        onHit:onHit(t),inTools:inTools(t)});
    if(pts.size===2&&begin())e.preventDefault();
  },{passive:false});
  el.addEventListener('touchmove',e=>{
    lastTouch=Date.now();
    for(const t of e.changedTouches){
      const p=pts.get('t'+t.identifier);
      if(p){p.x=t.clientX;p.y=t.clientY;}}
    if(pinching){e.preventDefault();e.stopPropagation();move();}
  },{passive:false});
  const tEnd=e=>{
    lastTouch=Date.now();
    for(const t of e.changedTouches)pts.delete('t'+t.identifier);
    end();
  };
  el.addEventListener('touchend',tEnd);
  el.addEventListener('touchcancel',tEnd);
  el.addEventListener('pointerdown',e=>{
    if(Date.now()-lastTouch<800)return;
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY,
      onHit:onHit(e),inTools:inTools(e)});
    if(pts.size===2)begin();
  });
  el.addEventListener('pointermove',e=>{
    if(Date.now()-lastTouch<800||!pts.has(e.pointerId))return;
    const p=pts.get(e.pointerId);p.x=e.clientX;p.y=e.clientY;
    if(pinching){e.preventDefault();move();}
  });
  const pEnd=e=>{pts.delete(e.pointerId);end();};
  el.addEventListener('pointerup',pEnd);
  el.addEventListener('pointercancel',pEnd);
}
function bindStoryTextDrag(){
  const stage=document.getElementById('storyStage');
  const txt=stage&&stage.querySelector('.story-text');
  if(!txt)return;
  /* Drag with one finger, pinch with two to resize like Instagram;
     a clean tap opens the text editor. The box is width:max-content
     so sliding it under the side icons never re-wraps its shape. */
  bindStoryTextPinch(stage,storyDraft.text,()=>{
    txt.style.fontSize=(storyDraft.text.size||34)+'px';},txt);
  txt.addEventListener('pointerdown',e=>{
    e.preventDefault();txt.setPointerCapture(e.pointerId);
    const sx=e.clientX,sy=e.clientY;let moved=false;
    const ox=storyDraft.text.x,oy=storyDraft.text.y;
    const move=ev=>{
      if(txt.dataset.pinched)return;
      if(Math.hypot(ev.clientX-sx,ev.clientY-sy)>8)moved=true;
      const r=stage.getBoundingClientRect();
      storyDraft.text.x=Math.min(92,Math.max(8,ox+(ev.clientX-sx)/r.width*100));
      storyDraft.text.y=Math.min(92,Math.max(6,oy+(ev.clientY-sy)/r.height*100));
      txt.style.left=storyDraft.text.x+'%';txt.style.top=storyDraft.text.y+'%';
    };
    const up=e=>{txt.removeEventListener('pointermove',move);txt.removeEventListener('pointerup',up);
      txt.removeEventListener('pointercancel',up);
      const pinched=txt.dataset.pinched;delete txt.dataset.pinched;
      if(e.type==='pointerup'&&!moved&&!pinched)openStoryTextEditor();};
    txt.addEventListener('pointermove',move);
    txt.addEventListener('pointerup',up);
    txt.addEventListener('pointercancel',up);
  });
}
function setStoryFilter(k){
  storyDraft.filter=k;
  applyStoryFilterClasses(storyEl(),k);
  const panel=document.getElementById('storyFiltersPanel');
  if(panel){const body=panel.querySelector('.story-sheet-body');
    if(body)body.innerHTML=storyFilterPickerHtml('setStoryFilter');}
  else renderStoryEditor();
}
function setStoryFont(k){storyDraft.text.font=k;renderStoryEditor();}
function setStoryTextColor(c){storyDraft.text.color=c;renderStoryEditor();}
function setStoryLayout(id){
  const def=storyLayoutDef(id);
  if(storyDraft.items.some(i=>i&&i.type==='video')&&def[1]>1){
    toast(L('اللاي آوت للصور بس','Layout is for photos only'));return;
  }
  const inEditor=!!document.getElementById('storyPublishBtn')
    ||!!document.querySelector('.story-layout-save');
  storyDraft.layout=def[0];storyDraft.target=null;storyDraft.layoutSaved=false;
  storyDraft.items=storyDraft.items.slice(0,def[1]);
  if(inEditor)renderStoryEditor();else renderStoryCamera();
}
let storyPublishing=false;
async function publishStory(){
  if(storyPublishing)return;
  const d=storyDraft,btn=document.getElementById('storyPublishBtn');
  const overlayAtStart=storyEl();
  if(!storyFilled()){toast(L('اختر صورة أو مقطعًا أولًا','Pick a photo or clip first'));return;}
  if(storyFilled()<storyCells()){
    toast(L('كمّل كل خانات اللاي آوت أولًا','Fill every layout cell first','Completa todas las celdas'));return;}
  storyPublishing=true;
  if(btn)btn.disabled=true;const arw=document.getElementById('storyPublishArrow');if(arw)arw.disabled=true;
  try{
    const items=[];
    for(const it of d.items.filter(Boolean)){
      if(it.type==='video'){
        const up=await processAndUploadVideo(it.file,it.trimStart!=null?{start:it.trimStart,end:it.trimEnd}:null);
        items.push({type:'video',src:up.url,poster:up.poster||'',duration:up.duration});
      }else items.push({type:'image',src:it.src,
        ...(it.fit?{fit:{x:it.fit.x,y:it.fit.y,s:it.fit.s}}:{}),
        ...(it.ar?{ar:it.ar}:{})});
    }
    const cap=document.getElementById('storyCaptionInput');
    if(cap)d.caption=cap.value.trim();
    await api('/api/stories',{method:'POST',body:JSON.stringify({
      communityId:d.cid,section,layout:d.layout,filter:d.filter,items,
      caption:d.caption||'',muted:!!d.muted,
      music:d.music||null,mentions:d.mentions||[],
      stickers:d.stickers||[],drawStrokes:d.drawStrokes||[],
      text:(d.text.value||d.text.location)?d.text:null})});
    if(d.draftId)storyDraftDelete(d.draftId);
    if(storyDraft===d){storyCreatorOpen=false;storyDraft=null;}
    if(storyEl()===overlayAtStart)closeStoryOverlay();
    toast(L('نُشر الستوري — يختفي بعد 24 ساعة','Story published — gone in 24 hours'));
    await loadStories(true);
    if(typeof refreshBoot==='function')refreshBoot(true).catch(()=>{});
  }catch(e){
    toast(e.message||L('تعذر نشر الستوري','Could not publish the story'));
    if(btn)btn.disabled=false;const ar=document.getElementById('storyPublishArrow');if(ar)ar.disabled=false;
  }finally{storyPublishing=false;}
}

/* ---------- Viewer ---------- */
let storyViewState=null; /* {groups,gi,si,timer,startedAt,remain,paused} */
async function openStoryViewer(userId,storyId,cid,source){
  await loadStories();
  const pick=()=>{
    if(storyId){const i=storyGroups.findIndex(g=>g.stories.some(x=>x.id===storyId));if(i>=0)return i;}
    if(cid!==undefined)return storyGroups.findIndex(g=>g.userId===userId&&(g.communityId||null)===(cid||null));
    return storyGroups.findIndex(g=>g.userId===userId);
  };
  let gi=pick();
  if(gi<0){
    await loadStories(true);
    gi=pick();
  }
  if(gi<0){toast(L('ما فيه ستوري الحين','No story right now'));return;}
  const firstUnseen=storyGroups[gi].stories.findIndex(x=>!x.seen);
  const si=storyId?Math.max(0,storyGroups[gi].stories.findIndex(x=>x.id===storyId))
    :(firstUnseen>=0?firstUnseen:0);
  /* Entry source decides the end: from a profile (or a direct link)
     the viewer closes after this person's stories; from the friends'
     stories strip it continues to the next person (owner 2026-12-30). */
  clearStoryViewTimers(storyViewState);
  storyViewState={gi,si,timer:null,cdTimer:null,remain:0,paused:false,source:source||'profile',single:source!=='friends'};
  renderStoryViewer();
}
function storyTimeAgo(t){
  const m=Math.max(0,Math.floor((Date.now()-t)/60000));
  if(m<1)return L('الآن','now');
  if(m<60)return L(`قبل ${m} دقيقة`,`${m}m ago`);
  const h=Math.floor(m/60);
  return L(`قبل ${h} ساعة`,`${h}h ago`);
}
const storyArchiveSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5v2A1.5 1.5 0 0 1 19.5 9h-15A1.5 1.5 0 0 1 3 7.5v-2Z"/><path d="M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11A1.5 1.5 0 0 0 19 18.5V9M9.5 13.5h5"/></svg>';
const storyHeartSvg='<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 20.7C6.4 16.9 3 13.6 3 9.9 3 7.2 5 5 7.6 5c1.7 0 3.4.9 4.4 2.4C13 5.9 14.7 5 16.4 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7-9 10.8Z"/></svg>';
const storyCommentSvg='<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 4c4.7 0 8.5 3.4 8.5 7.6S16.7 19.2 12 19.2c-1 0-2-.2-2.9-.5L4 20l1.4-3.4C4.2 15.2 3.5 13.5 3.5 11.6 3.5 7.4 7.3 4 12 4Z"/></svg>';
const storyShareSvg='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4m0 0L8 8m4-4 4 4"/><path d="M5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7"/></svg>';
const storyPlaneSvg='<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M21 3 10.6 13.4M21 3l-6.8 18-3.6-7.6L3 9.8 21 3Z"/></svg>';
/* Send button only appears once a reply is typed (owner
   2026-12-29); clearing the field hides it again. */
function storyReplyTyped(input){
  const f=input&&input.closest('.story-reply-field');
  if(f)f.classList.toggle('has-text',!!input.value.trim());
}
function focusStoryReply(){const i=document.getElementById('storyReplyInput');if(i)i.focus();}
function sendStoryReplyCurrent(){
  const vs=storyViewState;if(!vs)return;
  const group=storyGroups[vs.gi];
  const st=group&&group.stories[vs.si];
  if(st)sendStoryReply(st);
}
function renderStoryViewer(){
  const vs=storyViewState;if(!vs)return;
  const group=storyGroups[vs.gi];
  if(!group){closeStoryOverlay();return;}
  const st=group.stories[vs.si];
  if(!st){closeStoryOverlay();return;}
  const author=group.author||{};
  const mine=st.mine||group.userId===(me&&me.id);
  const el=storyOverlayShell(`
   <div class="story-stage viewer" id="storyStage">
     ${storyGridHtml(st.items,st.layout,st.filter)}
     ${storyDrawSvgHtml(st.drawStrokes)}
     ${storyTextHtml(st.text)}
     <div class="story-stickers-layer" id="storyStickersLayer">${storyStickersHtml(st.stickers||[],{storyId:st.id,mine})}</div>
     ${st.music&&!(st.stickers||[]).some(x=>x.type==='music')
       ?`<div class="story-music-slot viewer" style="${storyMusicSlotStyle(st.music)}">${storyMusicHtml(st.music)}</div>`:''}
     ${st.music?`<audio id="storyMusicAudio" src="${esc(st.music.streamUrl)}" loop autoplay></audio>`:''}
     <div class="story-tap-zones">
       <button class="story-tap prev" onclick="storyNav(-1)" aria-label="${L('السابق','Previous')}"></button>
       <button class="story-tap next" onclick="storyNav(1)" aria-label="${L('التالي','Next')}"></button>
     </div>
   </div>
   <div class="story-progress">
     ${group.stories.map((s,i)=>`<span class="story-progress-seg"><i style="transform:scaleX(${i<vs.si?1:0})"></i></span>`).join('')}
   </div>
   <div class="story-viewer-head">
     ${avatar(author,38)}
     <span class="story-viewer-name"><b>${esc(author.name||'')}</b>
       <small>${storyTimeAgo(st.createdAt)}${mine&&st.views!=null?` • ${st.views} ${L('مشاهدة','views')}`:''}</small></span>
     <button class="story-round-btn" onclick="closeStoryViewer()" aria-label="${L('إغلاق','Close')}">✕</button>
   </div>
   ${st.caption?`<div class="story-viewer-caption">${esc(st.caption)}</div>`:''}
   ${mine?`<div class="story-viewer-foot owner">
     <button class="story-owner-activity" onclick="openStoryViewers(${st.id})"
       aria-label="${L('المشاهدات','Views','Vistas','Visualizações','Просмотры')}">
       <span class="story-owner-avatars">${(st.viewers||[]).length
         ?(st.viewers||[]).slice(0,3).map(v=>avatar(v,38)).join('')
         :`<span class="story-owner-no-viewers">${icon('eye',20)}</span>`}</span>
       <small>${L('المشاهدات','Views','Vistas','Visualizações','Просмотры')} ${st.views||0}${st.likes?` • ♥ ${st.likes}`:''}</small>
     </button>
     ${st.archived?'':`<button class="story-owner-bar-btn" onclick="openStoryShare(${st.id})"
       aria-label="${L('مشاركة الستوري','Share story','Compartir historia','Compartilhar story','Поделиться историей')}">
       ${storyShareSvg}<small>${L('مشاركة','Share','Compartir','Compartilhar','Поделиться')}</small></button>`}
     <button class="story-owner-bar-btn" onclick="openStoryOwnerMenu(${st.id})"
       aria-label="${L('المزيد','More','Más','Mais','Ещё')}">
       <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>
       <small>${L('المزيد','More','Más','Mais','Ещё')}</small></button>
   </div>`:`<div class="story-viewer-foot">
     <div class="story-reply-field">
       <input id="storyReplyInput" class="story-reply-input" maxlength="300" dir="auto" oninput="storyReplyTyped(this)"
         placeholder="${L('أرسل رسالة','Send message','Enviar mensaje','Enviar mensagem','Отправить сообщение')}">
       <button type="button" class="story-reply-send-btn" onpointerdown="event.preventDefault()"
         onclick="sendStoryReplyCurrent()"
         aria-label="${L('إرسال الرد','Send reply','Enviar respuesta','Enviar resposta','Отправить ответ')}">${storyPlaneSvg}</button>
     </div>
     <button class="story-act-btn story-like-btn${st.liked?' on':''}" id="storyLikeBtn" onclick="toggleStoryLike(${st.id})"
       aria-label="${L('إعجاب','Like','Me gusta','Curtir','Нравится')}">${storyHeartSvg}</button>
     <button class="story-act-btn story-share-btn" onclick="openStoryShare(${st.id})"
       aria-label="${L('مشاركة الستوري','Share story','Compartir historia','Compartilhar story','Поделиться историей')}">${storyShareSvg}</button>
   </div>`}`);
  if(vs.transitionDir){el.classList.add(vs.transitionDir>0?'story-slide-next':'story-slide-prev');
    const td=vs.transitionDir;vs.transitionDir=0;
    setTimeout(()=>el.classList.remove(td>0?'story-slide-next':'story-slide-prev'),450);}
  applyStoryFits([...el.querySelectorAll('.story-grid-cell')],st.items);
  const vid=el.querySelector('.story-stage video');
  if(vid){vid.muted=!!st.muted;vid.loop=false;vid.addEventListener('ended',()=>{if(storyViewState&&!storyViewState.paused)storyNav(1);});vid.play().catch(()=>{vid.muted=true;vid.play().catch(()=>{});});}
  const reply=el.querySelector('#storyReplyInput');
  if(reply){
    reply.addEventListener('focus',()=>pauseStoryViewer(true,'reply'));
    reply.addEventListener('blur',()=>pauseStoryViewer(false,'reply'));
    reply.addEventListener('keydown',e=>{
      if(e.key==='Enter'){e.preventDefault();sendStoryReply(st);}
    });
  }
  const stage=el.querySelector('#storyStage');
  bindStoryViewerGestures(stage,st,mine);
  clearInterval(vs.cdTimer);vs.cdTimer=null;
  if((st.stickers||[]).some(x=>x.type==='countdown'))
    vs.cdTimer=setInterval(()=>{
      if(storyViewState!==vs||!storyEl()){
        clearInterval(vs.cdTimer);vs.cdTimer=null;return;}
      const cur=currentStory();if(!cur)return;
      document.querySelectorAll('.story-cd-time').forEach((el,k)=>{
        const stk=(cur.stickers||[]).filter(x=>x.type==='countdown')[k];
        if(stk)el.textContent=storyCountdownText(stk.endsAt);});
    },1000);
  bindStoryMusicAudio(st.music);
  if(!st.archived)api(`/api/stories/${st.id}/view`,{method:'POST',body:JSON.stringify({section})}).catch(()=>{});
  if(!st.archived){st.seen=true;refreshStoryRings();}
  preloadNextStory();
  startStoryTimer(st);
}
function storyDurationMs(st){
  const v=(st.items||[]).find(i=>i.type==='video');
  return v?Math.min(30000,Math.max(3000,(+v.duration||5)*1000)):5000;
}
function startStoryTimer(st){
  const vs=storyViewState;if(!vs)return;
  clearTimeout(vs.timer);
  vs.total=storyDurationMs(st);vs.remain=vs.total;vs.startedAt=Date.now();vs.paused=false;vs.pauseReasons=new Set();
  animateStoryProgress(vs.remain);
  vs.timer=setTimeout(()=>storyNav(1),vs.remain);
}
function animateStoryProgress(ms){
  const vs=storyViewState;if(!vs)return;
  const segs=document.querySelectorAll('.story-progress-seg i');
  const seg=segs[vs.si];if(!seg)return;
  seg.style.transition='none';seg.style.transform='scaleX(0)';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    seg.style.transition=`transform ${ms}ms linear`;seg.style.transform='scaleX(1)';
  }));
}
function pauseStoryViewer(pause,reason){
  const vs=storyViewState;if(!vs)return;
  reason=reason||'manual';
  if(!vs.pauseReasons)vs.pauseReasons=new Set();
  if(pause)vs.pauseReasons.add(reason);else vs.pauseReasons.delete(reason);
  const want=vs.pauseReasons.size>0;
  if(!!vs.paused===want)return;
  const vid=document.querySelector('.story-stage video');
  const aud=document.getElementById('storyMusicAudio');
  const segs=document.querySelectorAll('.story-progress-seg i');
  const seg=segs[vs.si];
  if(want){
    vs.paused=true;
    vs.remain=Math.max(0,vs.remain-(Date.now()-vs.startedAt));
    clearTimeout(vs.timer);
    if(vid)vid.pause();
    if(aud&&!aud.paused){aud.dataset.wasPlaying='1';aud.pause();}
    if(seg){const f=vs.total?1-vs.remain/vs.total:0;seg.style.transition='none';seg.style.transform=`scaleX(${Math.min(1,Math.max(0,f))})`;}
  }else{
    vs.paused=false;vs.startedAt=Date.now();
    if(vid)vid.play().catch(()=>{});
    if(aud&&aud.dataset.wasPlaying){delete aud.dataset.wasPlaying;aud.play().catch(()=>{});}
    if(seg){requestAnimationFrame(()=>{seg.style.transition=`transform ${vs.remain}ms linear`;seg.style.transform='scaleX(1)';});}
    vs.timer=setTimeout(()=>storyNav(1),vs.remain);
  }
}
/* Instagram viewer gestures: tap sides = prev/next slide, hold =
   pause (chrome hides, release must NOT navigate), swipe sideways =
   prev/next person, swipe down = close, double-tap = like.
   RTL mirrors sideways directions like Instagram Arabic. */
function bindStoryViewerGestures(stage,st,mine){
  let downAt=0,sx=0,sy=0,lastTap=0,swiped=false;
  stage.addEventListener('pointerdown',e=>{
    if(e.target.closest('.story-sticker,input,button.story-act-btn'))return;
    downAt=Date.now();sx=e.clientX;sy=e.clientY;swiped=false;
    pauseStoryViewer(true,'hold');
    const ov=storyEl();if(ov)ov.classList.add('story-holding');
  });
  const end=e=>{
    const ov=storyEl();if(ov)ov.classList.remove('story-holding');
    if(!downAt)return;
    const dx=e.clientX-sx,dy=e.clientY-sy,held=Date.now()-downAt;
    downAt=0;
    pauseStoryViewer(false,'hold');
    const rtl=document.documentElement.dir==='rtl'||document.body.dir==='rtl'
      ||getComputedStyle(document.body).direction==='rtl';
    if(dy>90&&dy>Math.abs(dx)){swiped=true;closeStoryViewer();return;}
    if(dy<-90&&-dy>Math.abs(dx)){swiped=true;
      if(mine)openStoryViewers(st.id);else focusStoryReply();
      return;}
    if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.4){
      swiped=true;
      storyNavUser((dx<0?-1:1)*(rtl?-1:1)*-1);
      return;
    }
    if(held>280){swiped=true;return;}
    lastTap=Date.now();
  };
  stage.addEventListener('pointerup',end);
  stage.addEventListener('pointercancel',e=>{
    const ov=storyEl();if(ov)ov.classList.remove('story-holding');
    downAt=0;pauseStoryViewer(false,'hold');});
  /* A hold or swipe must not fall through to the tap-zone click. */
  let centerTimer=null,centerAt=0;
  stage.addEventListener('click',e=>{
    if(swiped){swiped=false;e.preventDefault();e.stopPropagation();return;}
    /* Centre double-tap likes (Instagram); side taps navigate at
       once, only a centre tap waits briefly for the second tap. */
    const r=stage.getBoundingClientRect();
    const fx=(e.clientX-r.left)/Math.max(1,r.width);
    if(mine||fx<.33||fx>.67||e.target.closest('.story-sticker,input'))return;
    e.preventDefault();e.stopPropagation();
    const now=Date.now();
    if(now-centerAt<340){
      centerAt=0;clearTimeout(centerTimer);
      showStoryHeartPop(e.clientX,e.clientY);
      if(!st.liked)toggleStoryLike(st.id);
      return;
    }
    centerAt=now;
    const rtl=getComputedStyle(document.body).direction==='rtl';
    const dir=(fx<.5?-1:1)*(rtl?-1:1);
    centerTimer=setTimeout(()=>{centerAt=0;storyNav(dir);},340);
  },true);
  stage.addEventListener('contextmenu',e=>e.preventDefault());
}
function showStoryHeartPop(x,y){
  const ov=storyEl();if(!ov)return;
  const h=document.createElement('div');
  h.className='story-heart-pop';h.innerHTML=storyHeartSvg;
  h.style.left=x+'px';h.style.top=y+'px';
  ov.appendChild(h);setTimeout(()=>h.remove(),750);
}
function storyNavUser(dir){
  const vs=storyViewState;if(!vs||vs.single)return;
  clearTimeout(vs.timer);
  const group=storyGroups[vs.gi];
  const cid=group?group.communityId||null:null;
  let gi=vs.gi+dir;
  while(gi>=0&&gi<storyGroups.length&&(storyGroups[gi].communityId||null)!==cid)gi+=dir;
  if(gi<0||gi>=storyGroups.length){closeStoryViewer();return;}
  vs.gi=gi;vs.si=0;vs.pauseReasons=new Set();vs.transitionDir=dir;
  renderStoryViewer();
}
function preloadNextStory(){
  const vs=storyViewState;if(!vs)return;
  const group=storyGroups[vs.gi];
  const nxt=group&&(group.stories[vs.si+1]
    ||(!vs.single&&storyGroups[vs.gi+1]&&storyGroups[vs.gi+1].stories[0]));
  const it=nxt&&(nxt.items||[])[0];
  if(!it)return;
  if(it.type==='image'&&it.src){const im=new Image();im.src=it.src;}
  else if(it.type==='video'&&it.poster){const im=new Image();im.src=it.poster;}
}
document.addEventListener('visibilitychange',()=>{
  if(!storyViewState)return;
  pauseStoryViewer(document.hidden,'hidden');
});
document.addEventListener('keydown',e=>{
  if(!storyViewState||!storyEl())return;
  if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;
  const rtl=getComputedStyle(document.body).direction==='rtl';
  if(e.key==='Escape')closeStoryViewer();
  else if(e.key==='ArrowRight')storyNav(rtl?-1:1);
  else if(e.key==='ArrowLeft')storyNav(rtl?1:-1);
  else if(e.key===' '){e.preventDefault();
    pauseStoryViewer(!(storyViewState.pauseReasons||new Set()).has('manual')); }
});
function storyNav(dir){
  const vs=storyViewState;if(!vs)return;
  clearTimeout(vs.timer);
  const group=storyGroups[vs.gi];
  const cid=group?group.communityId||null:null;
  vs.si+=dir;
  if(vs.si<0||(group&&vs.si>=group.stories.length)){
    if(vs.single){
      if(dir>0){closeStoryViewer();return;}
      vs.si=0;renderStoryViewer();return;
    }
    let gi=vs.gi+dir;
    while(gi>=0&&gi<storyGroups.length&&(storyGroups[gi].communityId||null)!==cid)gi+=dir;
    if(gi<0){vs.si=0;renderStoryViewer();return;}
    if(gi>=storyGroups.length){closeStoryViewer();return;}
    vs.gi=gi;vs.transitionDir=dir;
    vs.si=dir<0?storyGroups[gi].stories.length-1:0;
  }
  renderStoryViewer();
}

function openStoryViewers(id){
  const vs=storyViewState;if(!vs)return;
  const group=storyGroups[vs.gi];
  const st=group&&group.stories[vs.si];
  if(!st||st.id!==id)return;
  closeStoryMenus();
  pauseStoryViewer(true,'menu');
  const viewers=st.viewers||[];
  const sheet=document.createElement('div');
  sheet.className='story-viewers-sheet';sheet.id='storyViewersSheet';
  sheet.innerHTML=`
   <div class="story-viewers-card story-viewers-ig">
     <div class="story-viewers-grab"></div>
     <div class="story-viewers-head">
       <span class="story-viewers-count">${icon('eye',22)}<b>${st.views||0}</b></span>
       <span class="story-viewers-count likes">${icon('heart',20)}<b>${st.likes||0}</b></span>
       <span class="story-viewers-head-spacer"></span>
       <button class="story-round-btn dark" onclick="closeStoryViewers()" aria-label="${L('إغلاق','Close','Cerrar','Fechar','Закрыть')}">✕</button>
     </div>
     ${viewers.length>6?`<input class="story-viewers-search" type="search" dir="auto"
       placeholder="${L('بحث','Search','Buscar','Buscar','Поиск')}"
       oninput="filterStoryViewers(this.value)">`:''}
     <div class="story-viewers-list" id="storyViewersList">
       ${viewers.length?viewers.map(v=>`
         <button class="story-viewer-row" data-search="${esc(((v.name||'')+' '+(v.username||'')).toLowerCase())}"
           onclick="closeStoryViewer();openGlobalProfile(${v.id})">
           ${avatar(v,48)}
           <span class="story-viewer-row-name"><b dir="auto">@${esc(v.username||v.name||'')}</b>
             <small dir="auto">${esc(v.name||'')}</small></span>
           ${v.liked?'<span class="story-viewer-heart">♥</span>':''}
         </button>`).join('')
       :`<p class="story-viewers-empty">${L('لسا ما أحد شاف قصتك','No one has viewed your story yet','Nadie ha visto tu historia aún','Ninguém viu seu story ainda','Пока никто не видел вашу историю')}</p>`}
     </div>
   </div>`;
  sheet.addEventListener('click',e=>{if(e.target===sheet)closeStoryViewers();});
  document.querySelector('.story-overlay').appendChild(sheet);
  bindStorySheetDrag(sheet.querySelector('.story-viewers-card'),closeStoryViewers);
}
function filterStoryViewers(q){
  q=String(q||'').trim().toLowerCase();
  document.querySelectorAll('#storyViewersList .story-viewer-row').forEach(el=>{
    el.style.display=!q||(el.dataset.search||'').includes(q)?'':'none';});
}
function closeStoryViewers(){
  document.querySelector('.story-viewers-sheet')?.remove();
  pauseStoryViewer(false,'menu');
}

/* Owner «...» menu, Instagram-style (owner 2026-12-29): delete and
   archive live here instead of a big actions bar. */
function openStoryOwnerMenu(id){
  const vs=storyViewState;if(!vs)return;
  const group=storyGroups[vs.gi];
  const st=group&&group.stories[vs.si];
  if(!st||st.id!==id)return;
  closeStoryMenus();
  pauseStoryViewer(true,'menu');
  const sheet=document.createElement('div');
  sheet.className='story-viewers-sheet';sheet.id='storyOwnerMenuSheet';
  sheet.innerHTML=`
   <div class="story-viewers-card story-owner-menu-card">
     <div class="story-viewers-grab"></div>
     <button class="story-owner-menu-row" onclick="storyOwnerMenuAction('${st.archived?'unarchive':'archive'}',${st.id})">
       ${storyArchiveSvg}<span>${st.archived
         ?L('إلغاء الأرشفة','Unarchive','Desarchivar','Desarquivar','Из архива')
         :L('أرشيف','Archive','Archivar','Arquivar','В архив')}</span></button>
     <button class="story-owner-menu-row danger" onclick="storyOwnerMenuAction('delete',${st.id})">
       ${icon('trash',24)}<span>${L('حذف','Delete','Eliminar','Excluir','Удалить')}</span></button>
     <button class="story-owner-menu-row cancel" onclick="closeStoryOwnerMenu()">
       <span>${L('إلغاء','Cancel','Cancelar','Cancelar','Отмена')}</span></button>
   </div>`;
  sheet.addEventListener('click',e=>{if(e.target===sheet)closeStoryOwnerMenu();});
  document.querySelector('.story-overlay').appendChild(sheet);
  bindStorySheetDrag(sheet.querySelector('.story-viewers-card'),closeStoryOwnerMenu);
}
function closeStoryOwnerMenu(){
  document.getElementById('storyOwnerMenuSheet')?.remove();
  pauseStoryViewer(false,'menu');
}
async function storyOwnerMenuAction(action,id){
  document.getElementById('storyOwnerMenuSheet')?.remove();
  if(action==='delete')await deleteMyStory(id);
  else if(action==='archive')await archiveMyStory(id);
  else await unarchiveMyStory(id);
  /* Cancelled/failed: the same story is still up, resume it. */
  const vs=storyViewState;
  const group=vs&&storyGroups[vs.gi];
  const st=group&&group.stories[vs.si];
  if(st&&st.id===id&&document.querySelector('.story-overlay'))pauseStoryViewer(false,'menu');
}

async function toggleStoryLike(id){
  try{
    const d=await api(`/api/stories/${id}/like`,{method:'POST',body:JSON.stringify({section})});
    for(const g of storyGroups)for(const x of g.stories)
      if(x.id===id){x.liked=d.liked;if(d.likes!=null)x.likes=d.likes;}
    const cur=currentStory();
    if(cur&&cur.id===id){
      const btn=document.getElementById('storyLikeBtn');
      if(btn)btn.classList.toggle('on',d.liked);
    }
  }catch(e){toast(e.message);}
}
let storyReplySending=false;
async function sendStoryReply(st){
  const input=document.getElementById('storyReplyInput');
  const text=input?input.value.trim():'';
  if(!text||storyReplySending)return;
  storyReplySending=true;
  const btn=document.querySelector('.story-reply-send-btn');
  /* Immediate feedback the moment send is tapped (owner 2026-12-29:
     «لما يضغط إرسال رد الستوري يطلع تم الإرسال، ما يعلق كأنه ما
     أرسل»): the field clears, the button locks, and «جارٍ الإرسال…»
     shows at once instead of a frozen-looking viewer until the
     server answers; success swaps it for «تم الإرسال». */
  pauseStoryViewer(true,'reply');
  if(input){input.value='';storyReplyTyped(input);input.blur();}
  if(btn){btn.disabled=true;btn.classList.add('sending');}
  toast(L('جارٍ الإرسال…','Sending…'));
  try{
    const d=await api('/api/dms/'+st.userId,{method:'POST',body:JSON.stringify({
      body:text,storyReplyId:st.id,clientId:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,9)})});
    toast(d&&d.communityName
      ?L('تم الإرسال — وصل ردك بالخاص في ','Sent — reply delivered privately in ')+d.communityName
      :L('تم الإرسال — وصل ردك بالخاص','Sent — reply delivered privately'));
  }catch(e){
    const live=document.getElementById('storyReplyInput');
    if(live&&!live.value){live.value=text;storyReplyTyped(live);}
    toast(e.message||L('تعذر إرسال الرد','Could not send reply'));
  }finally{
    pauseStoryViewer(false,'reply');
    storyReplySending=false;
    if(btn){btn.disabled=false;btn.classList.remove('sending');}
  }
}

/* Share the story into a chat: rooms, private groups, or a DM.
   The message is a normal chat message carrying the story link, so
   every chat rule (join, mute, block, invite) applies unchanged and
   the link renders as a story card that opens the viewer. */
let storyShareState=null;
async function openStoryShare(storyId){
  const vs=storyViewState;if(!vs)return;
  const group=storyGroups[vs.gi];
  const st=group&&group.stories[vs.si];
  if(!st||st.id!==storyId)return;
  closeStoryMenus();
  pauseStoryViewer(true,'menu');
  storyShareState={storyId,userId:st.userId,authorName:(group.author&&group.author.name)||''};
  const sheet=document.createElement('div');
  sheet.className='story-viewers-sheet';sheet.id='storyShareSheet';
  sheet.innerHTML=`
   <div class="story-viewers-card story-share-card">
     <div class="story-sheet-handle"></div>
     <div class="story-sheet-head">
       <div class="story-sheet-title"><span class="story-sheet-title-ic">${storyShareSvg}</span><h2>${L('مشاركة الستوري','Share story','Compartir historia','Compartilhar story','Поделиться стори')}</h2></div>
       <button class="story-sheet-fold" onclick="closeStoryShare()" aria-label="${L('إغلاق','Close','Cerrar','Fechar','Закрыть')}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
     </div>
     <p class="story-sheet-hint"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.8 13.6 7l4.2 1.6-4.2 1.6L12 14.4l-1.6-4.2L6.2 8.6 10.4 7 12 2.8Z"/></svg><span>${L('اختر دردشة وينرسل لها الستوري.','Pick a chat and the story is sent there.','Elige un chat y la historia se envía ahí.','Escolha um chat e o story é enviado para lá.','Выберите чат, и стори отправится туда.')}</span></p>
     <input id="storyShareSearch" class="story-share-search" type="search" dir="auto"
       placeholder="${L('بحث في دردشاتك','Search your chats','Buscar en tus chats','Buscar nos seus chats','Поиск по чатам')}"
       oninput="filterStoryShare(this.value)">
     <div class="story-viewers-list" id="storyShareList">
       <p class="story-viewers-empty">${L('جارٍ التحميل…','Loading…','Cargando…','Carregando…','Загрузка…')}</p>
     </div>
   </div>`;
  sheet.addEventListener('click',e=>{if(e.target===sheet)closeStoryShare();});
  document.querySelector('.story-overlay').appendChild(sheet);
  bindStorySheetDrag(sheet.querySelector('.story-viewers-card'),closeStoryShare);
  try{
    const d=await api('/api/my-chats');
    if(!document.getElementById('storyShareSheet'))return;
    const rooms=d.rooms||[];
    const groups=(d.privateGroups||[]).filter(g=>g.myStatus!=='invited');
    const dms=(d.dms||[]).filter(x=>x.other&&!x.other.isAiBot
      &&(!x.invite||x.invite.status==='accepted')&&!x.leftOther);
    const row=(kind,id,cid,img,name,sub)=>`
      <button class="story-share-row" data-search="${esc((name+' '+sub).toLowerCase())}"
        onclick="sendStoryShare(this,'${kind}',${id},${cid||'null'})">
        ${img}<span class="story-viewer-row-name"><b dir="auto">${esc(name)}</b><small dir="auto">${esc(sub)}</small></span>
        <span class="story-share-plane">${storyPlaneSvg}</span>
      </button>`;
    const sec=(title,rows)=>rows.length?`<div class="story-share-sec">${title}</div>${rows.join('')}`:'';
    const html=
      sec(L('الدردشات','Chats','Chats','Chats','Чаты'),rooms.map(r=>{
        const cover=r.cover||r.banner;
        return row('room',r.id,r.communityId,
          cover?`<img decoding="async" class="story-share-thumb" src="${esc(cover)}" alt="">`:`<span class="story-share-thumb ph">${icon('chat',20)}</span>`,
          r.name||'',r.communityName||'');}))
      +sec(L('القروبات الخاصة','Private groups','Grupos privados','Grupos privados','Частные группы'),groups.map(g=>{
        const name=g.name||g.members.filter(m=>m.id!==me.id).map(m=>memberDisplayName(m)).slice(0,3).join(L('، ',', '))||L('قروب خاص','Private group','Grupo privado','Grupo privado','Частная группа');
        const faces=g.members.filter(m=>m.id!==me.id).slice(0,3);
        return row('group',g.id,null,
          `<span class="story-share-faces">${faces.map(m=>avatar(m,34)).join('')||icon('users',22)}</span>`,
          name,L('قروب خاص','Private group','Grupo privado','Grupo privado','Частная группа')); } ))
      +sec(L('الخاص','Private','Privados','Privados','Личные'),dms.map(x=>
        row('dm',x.other.id,x.communityId||null,avatar(x.other,44),
          memberDisplayName(x.other),
          x.communityId?(x.communityName||''):L('العالمي','Global','Global','Global','Все'))));
    const list=document.getElementById('storyShareList');
    if(list)list.innerHTML=html||`<p class="story-viewers-empty">${L('لا دردشات هنا بعد','No chats here yet','Aún no hay chats','Ainda não há chats','Пока нет чатов')}</p>`;
  }catch(e){
    const list=document.getElementById('storyShareList');
    if(list)list.innerHTML=`<p class="story-viewers-empty">${esc(e.message||'')}</p>`;
  }
}
function filterStoryShare(q){
  q=String(q||'').trim().toLowerCase();
  document.querySelectorAll('#storyShareList .story-share-row').forEach(el=>{
    el.style.display=!q||(el.dataset.search||'').includes(q)?'':'none';});
  document.querySelectorAll('#storyShareList .story-share-sec').forEach(sec=>{
    let el=sec.nextElementSibling,any=false;
    while(el&&!el.classList.contains('story-share-sec')){
      if(el.style.display!=='none')any=true;el=el.nextElementSibling;}
    sec.style.display=any?'':'none';});
}
function closeStoryShare(){
  document.getElementById('storyShareSheet')?.remove();
  storyShareState=null;
  pauseStoryViewer(false,'menu');
}
async function sendStoryShare(btn,kind,id,cid){
  const sh=storyShareState;if(!sh||btn.disabled)return;
  btn.disabled=true;
  const url=location.origin+'/#story/'+sh.userId+'/'+sh.storyId;
  const body=L('ستوري ','Story ','Historia de ','Story de ','Стори ')+sh.authorName+'\n'+url;
  try{
    await post(chatEndpoint(kind,id),{body,communityId:kind==='dm'?(cid||undefined):undefined});
    myChatsCache=null;
    toast(L('انرسل الستوري','Story sent','Historia enviada','Story enviado','Стори отправлено'));
    closeStoryShare();
  }catch(e){btn.disabled=false;toast(e.message||L('تعذر إرسال الستوري','Could not send the story','No se pudo enviar la historia','Não foi possível enviar o story','Не удалось отправить стори'));}
}
function closeStoryViewer(){
  const wasArchived=!!(storyViewState&&storyViewState.archived);
  clearStoryViewTimers(storyViewState);
  closeStoryOverlay(); /* also nulls storyViewState + releases camera */
  if(wasArchived){
    if(storyGroupsBeforeArchive)storyGroups=storyGroupsBeforeArchive;
    storyGroupsBeforeArchive=null;
    renderStoryDrafts(storyDraftsCid,'archive',true);
    loadStories(true);
  }
}
/* After delete/archive the viewer moves to the next story instead
   of closing; with none left it closes (archive view returns to
   the archive tab so the خانة is right there). */
async function storyViewerAfterRemove(id){
  const vs=storyViewState;
  if(!vs){closeStoryOverlay();await loadStories(true);return;}
  const group=storyGroups[vs.gi];
  if(group)group.stories=group.stories.filter(x=>x.id!==id);
  if(vs.archived)storyArchiveList=storyArchiveList.filter(x=>x.id!==id);
  if(group&&group.stories.length){
    vs.si=Math.min(vs.si,group.stories.length-1);
    renderStoryViewer();
    if(!vs.archived)loadStories(true);
    return;
  }
  const wasArchived=vs.archived;
  clearStoryViewTimers(vs);
  storyViewState=null;
  await loadStories(true);
  if(wasArchived)await renderStoryDrafts(storyDraftsCid,'archive',true);
  else closeStoryOverlay();
}
async function archiveMyStory(id){
  try{
    await api(`/api/stories/${id}/archive`,{method:'POST',body:'{}'});
    toast(L('انتقل الستوري للأرشيف','Story moved to archive','Historia archivada','Story arquivado','Стори в архиве'));
    await storyViewerAfterRemove(id);
  }catch(e){toast(e.message);}
}
async function unarchiveMyStory(id){
  try{
    await api(`/api/stories/${id}/unarchive`,{method:'POST',body:'{}'});
    toast(L('رجع الستوري من الأرشيف','Story back from archive','Historia desarchivada','Story de volta do arquivo','Стори вернулось из архива'));
    await storyViewerAfterRemove(id);
  }catch(e){toast(e.message);}
}
async function deleteMyStory(id){
  if(!confirm(L('حذف هذا الستوري؟','Delete this story?','¿Eliminar esta historia?','Excluir este story?','Удалить это стори?')))return;
  try{
    await api(`/api/stories/${id}/delete`,{method:'POST',body:'{}'});
    toast(L('انحذف الستوري','Story deleted','Historia eliminada','Story excluído','Стори удалено'));
    await storyViewerAfterRemove(id);
  }catch(e){toast(e.message);}
}
window.__storyChunk={loadStories,openStoryCreator,openStoryViewer};
