/* Rich editors chunk: quiz/poll/question/image/blog/wiki editors.
   Loaded lazily by app.js on first openRichEditor. */


function edPickBg(val){
  if(val==='upload'){pickImage(img=>{ED.data.background=img;edQueueSave();renderRichEditor();},700);return;}
  ED.data.background=val;edQueueSave();renderRichEditor();
}
function coverMediaHtml(){
  const d=ED.data;
  if(d.coverMedia)return `<div class="ed-card">${mediaHtml(d.coverMedia,'cover-media',d.coverPoster,d.coverDuration)}
    <button class="btn red" style="margin-top:8px" onclick="ED.data.coverMedia='';ED.data.coverPoster='';ED.data.coverDuration=0;edQueueSave();renderRichEditor()">${icon('trash',15)} ${L('إزالة الوسائط','Remove media')}</button></div>`;
  return `<button type="button" class="ed-dashed gray" onclick="pickMedia((m,meta)=>{ED.data.coverMedia=m;ED.data.coverPoster=(meta&&meta.poster)||'';ED.data.coverDuration=(meta&&meta.duration)||0;edQueueSave();renderRichEditor();})">
    ${icon('camera',22)} ${L('إضافة صور أو مقاطع','Add Images or Videos','Añadir imágenes o videos','Adicionar imagens ou vídeos','Добавить фото или видео')}</button>`;
}
function inlineImageHtml(){
  const d=ED.data;
  return d.inlineImage?`<div style="margin-top:8px"><img decoding="async" src="${d.inlineImage}" style="width:100%;border-radius:8px" alt="">
    <button class="btn red" style="margin-top:6px" onclick="ED.data.inlineImage='';edQueueSave();renderRichEditor()">${icon('trash',15)} ${L('إزالة الصورة','Remove image')}</button></div>`
   :`<button type="button" class="btn" style="background:#eef2ff;color:#3730a3;margin-top:8px" onclick="pickImage(img=>{ED.data.inlineImage=img;edQueueSave();renderRichEditor();},800)">${icon('image',16)} ${L('إضافة صورة','Add image','Añadir imagen','Adicionar imagem','Добавить фото')}</button>`;
}
function categoryHtml(){
  return `<div class="ed-sec">${L('تصنيفات المنشور','Post Categories','Categorías de la publicación','Categorias da publicação','Категории поста')}</div>
  <div class="ed-card"><select class="ed-input" style="margin:0" onchange="edSet('category',this.value)">
    <option value="">${L('بدون تصنيف','No category','Sin categoría','Sem categoria','Без категории')}</option>
    ${POST_CATEGORIES.map(([k,ar,en,es,pt,ru])=>`<option value="${k}" ${ED.data.category===k?'selected':''}>${L(ar,en,es,pt,ru)}</option>`).join('')}
  </select></div>`;
}
const defaultInfo=()=>[
  {label:L('تقييمي','My Rating','Mi valoración','Minha avaliação','Моя оценка'),value:''},
  {label:L('وش يعجبني','What I Like','Lo que me gusta','O que eu gosto','Что нравится'),value:''},
  {label:L('وش ما يعجبني','Dislike','Lo que no me gusta','O que não gosto','Что не нравится'),value:''}];
/* Stored wiki entries may carry the old English default labels;
   display them in the UI language (user-typed labels untouched). */

const clone=x=>JSON.parse(JSON.stringify(x||null));
function richDataFrom(kind,src){
  src=src||{};
  const d={title:src.title||'',body:src.body||'',category:src.category||'',background:src.background||'',
    coverMedia:src.coverMedia||'',coverPoster:src.coverPoster||'',coverDuration:src.coverDuration||0,inlineImage:src.inlineImage||'',image:src.image||'',
    quizQuestions:[],options:[],optionImages:(src.optionImages||[]).slice(),
    pollDurationDays:src.pollDurationDays||7,blogBlocks:[],visibility:src.visibility||'everyone',
    durationDays:src.durationDays!==undefined?src.durationDays:(src.expiresAt?7:0),
    gallery:(src.gallery||[]).slice(),keywords:(src.keywords||[]).slice(),linkedWikiId:+src.linkedWikiId||0,linkedWikiTitle:src.linkedWikiTitle||'',
    link:src.link||'',sensitive:['blood','artistic'].includes(src.sensitive)?src.sensitive:'none',imageFormat43:!!src.imageFormat43,
    infoFields:src.infoFields&&src.infoFields.length?clone(src.infoFields):defaultInfo(),
    scheduledAt:src.scheduledAt||0};
  if(kind==='quiz'){
    d.quizQuestions=(src.rawQuizQuestions||src.quizQuestions||[]).map(q=>({id:q.id||uid(),text:q.text||'',
      image:q.image||'',options:(q.options||[]).slice(),correct:q.correct??0}));
    while(d.quizQuestions.length<7)d.quizQuestions.push({id:uid(),text:'',image:'',options:['',''],correct:0});
  }
  if(kind==='poll'){
    d.options=(src.rawOptions||(src.options||[]).map(o=>typeof o==='string'?o:o.text)).slice();
    while(d.options.length<2)d.options.push('');
    while(d.optionImages.length<d.options.length)d.optionImages.push('');
  }
  if(kind==='blog'){
    d.blogBlocks=src.blogBlocks&&src.blogBlocks.length?clone(src.blogBlocks)
      :[{id:uid(),type:'text',text:src.body||'',format:{size:'normal',bold:false,italic:false,color:'#1c1c22'}}];
    /* One paragraph only (owner 2026-12-30): a single text box, no
       adding paragraphs. Older multi-paragraph drafts merge into it. */
    const textBlocks=d.blogBlocks.filter(b=>b.type==='text');
    if(!textBlocks.length)d.blogBlocks.push({id:uid(),type:'text',text:'',format:{size:'normal',bold:false,italic:false,color:'#1c1c22'}});
    else if(textBlocks.length>1){
      textBlocks[0].text=textBlocks.map(b=>b.text||'').filter(t=>t.trim()).join('\n\n');
      d.blogBlocks=d.blogBlocks.filter(b=>b.type!=='text'||b===textBlocks[0]);
    }
    /* The selected cover is one of the blog images: make sure it is in
       the images list so it can be reordered / re-picked / deleted. */
    if(d.coverMedia&&!/^(data:video\/|\/vid\/)/.test(d.coverMedia)
       &&!d.blogBlocks.some(b=>b.type==='image'&&b.image===d.coverMedia))
      d.blogBlocks.unshift({id:uid(),type:'image',image:d.coverMedia,caption:''});
  }
  if(kind==='image'&&!d.gallery.length&&d.image)d.gallery=[d.image];
  return d;
}
/* ED declared in app.js so navigation guards work pre-load */
function openRichEditor(cid,kind,src,opts={}){
  recordScreen({type:'richEditor',cid,kind});
  clearTimers();closeSheet();closeCreateMenu();
  ED={cid,kind,postId:opts.postId||null,draftId:opts.draftId||null,
    data:richDataFrom(kind,src),qIndex:null,bgOpen:false,preview:false,activeBlock:0,
    saveTimer:null,saving:false,
    legacy:kind==='quiz'&&!!opts.postId&&((src&&(src.rawQuizQuestions||src.quizQuestions))||[]).length<7};
  renderRichEditor();window.scrollTo(0,0);
}
function edSet(field,value){ED.data[field]=value;edQueueSave();}
function edPayload(){
  const d=ED.data;
  const pairs=d.options.map((t,i)=>({t:t.trim(),img:d.optionImages[i]||''})).filter(x=>x.t);
  return {type:ED.kind,title:d.title.trim(),body:d.body,category:d.category,background:d.background,
    coverMedia:d.coverMedia,coverPoster:d.coverPoster,coverDuration:d.coverDuration,inlineImage:d.inlineImage,image:ED.kind==='image'?(d.gallery[0]||d.image||''):d.image,
    quizQuestions:d.quizQuestions.map(q=>({id:q.id,text:q.text.trim(),image:q.image,
      options:q.options.map(o=>o.trim()).filter(Boolean),correct:q.correct})),
    options:pairs.map(x=>x.t),optionImages:pairs.map(x=>x.img),
    pollDurationDays:d.pollDurationDays,blogBlocks:d.blogBlocks,visibility:d.visibility,
    durationDays:d.durationDays,gallery:d.gallery,keywords:d.keywords,infoFields:d.infoFields,linkedWikiId:d.linkedWikiId||0,linkedWikiTitle:d.linkedWikiTitle||'',
    link:d.link||'',sensitive:d.sensitive||'none',imageFormat43:!!d.imageFormat43,
    scheduledAt:d.scheduledAt};
}
function edQueueSave(){
  if(!ED||ED.postId)return;
  clearTimeout(ED.saveTimer);
  ED.saveTimer=setTimeout(async()=>{
    if(!ED||ED.saving)return;
    const p=edPayload();
    if(!p.title&&!p.body.trim()&&!p.image&&!p.gallery.length&&
       !p.quizQuestions.some(q=>q.text)&&!p.blogBlocks.some(b=>b.text&&b.text.trim()))return;
    ED.saving=true;
    try{const r=await post('/api/drafts',{...p,id:ED.draftId,communityId:ED.cid,
      options:ED.data.options,optionImages:ED.data.optionImages,
      quizQuestions:ED.data.quizQuestions});
      if(ED)ED.draftId=r.draft.id;
    }catch(e){/* autosave is best-effort; publish still validates */}
    if(ED)ED.saving=false;
  },1500);
}
function edBack(){
  if(!ED)return navBackInternal();
  const cid=ED.cid,kind=ED.kind;clearTimeout(ED.saveTimer);ED=null;
  // Back to wherever the editor was opened from (profile, trend, wiki…),
  // not always the community home.
  return navBackInternal(()=>openCommunity(cid,kind==='wiki'?'wiki':'trend',true));
}
async function edPublish(publishNow=false,btn=null){
  const d=ED.data,p=edPayload();
  if(publishNow)p.scheduledAt=0;
  if(!p.title){toast(ED.kind==='wiki'?L('اسم صفحة الويكي مطلوب','Wiki name is required','El nombre de la página wiki es obligatorio','O nome da página wiki é obrigatório','Название страницы вики обязательно'):ED.kind==='question'?L('اكتب سؤالك أولًا','Write your question first','Escribe primero tu pregunta','Escreva sua pergunta primeiro','Сначала напишите вопрос'):L('العنوان مطلوب','Title is required','El título es obligatorio','O título é obrigatório','Заголовок обязателен'));return;}
  if(ED.kind==='quiz'){
    p.quizQuestions=p.quizQuestions.filter(q=>q.text&&q.options.length>=2);
    const need=ED.legacy?1:7;
    if(p.quizQuestions.length<need){toast(L(`أكمل ${need} أسئلة على الأقل (نص وخياران لكل سؤال)`,`Complete at least ${need} questions (text + 2 options each)`));return;}
  }
  if(ED.kind==='poll'&&p.options.length<2){toast(L('أضف خيارين على الأقل','Add at least 2 options'));return;}
  if(ED.kind==='image'&&!p.gallery.length&&!p.image){toast(L('أضف صورة أولًا','Add an image first','Añade una imagen primero','Adicione uma imagem primeiro','Сначала добавьте фото'));return;}
  if(ED.kind==='poll'&&hasDuplicatePollOptions(p.options)){toast(duplicatePollOptionsMsg());return;}
  if(ED.kind==='blog'&&!p.blogBlocks.some(b=>b.type==='image'||(b.text&&b.text.trim()))){
    toast(L('اكتب شيئًا في المدونة','Write something in your blog'));return;}
  try{
    let scheduled=false;
    if(ED.postId)await post(`/api/posts/${ED.postId}/edit`,p);
    else{const r=await post(`/api/communities/${ED.cid}/posts`,{...p,draftId:ED.draftId});scheduled=!!r.scheduled;applyRepUpdate(ED.cid,me.id,r.myRep,r.myLevel);if(r.repAwarded)ED.repAwarded=r.repAwarded;}
    const cid=ED.cid,kind=ED.kind,repAwardedToast=ED.repAwarded||0;ED=null;resetNavToCommunityHome(cid,kind==='wiki'?'wiki':'trend');
    toast(scheduled?L('انحفظ الويكي مجدولًا وبينشر في وقته','Wiki scheduled — it will publish on time','Wiki programado: se publicará a su hora','Wiki agendado — será publicado na hora','Вики запланировано — опубликуется вовремя')
      :L('نُشر بنجاح','Published','Publicado','Publicado','Опубликовано')+(repAwardedToast?' • +'+repAwardedToast+' '+L('شعبية','REP','de popularidad','de popularidade','популярности'):''));
    openCommunity(cid,kind==='wiki'?'wiki':'trend',true);
  }catch(e){toast(e.message);}
}
/* My member row in THIS community only — commData may still hold a
   different community (that is how previews showed another
   community's name/avatar/level, audit item 7). */
function myCommunityMember(cid){
  if(typeof commData!=='undefined'&&commData&&commData.community
     &&commData.community.id===cid)
    return (commData.members||[]).find(m=>m.id===me.id)||null;
  return null;
}
async function edPreview(){
  const p=edPayload();
  let member=myCommunityMember(ED.cid);
  if(!member){
    try{const d=await api('/api/communities/'+ED.cid);
      member=(d.members||[]).find(m=>m.id===me.id)||null;
      if(member&&d.community){/* keep commData coherent for the editor */}
    }catch(e){/* fall back to the global profile below */}
  }
  const author=member||myGlobalUser();
  const fake={id:0,communityId:ED.cid,authorId:me.id,author,
    authorLevel:(member&&member.level)||1,type:ED.kind,preview:true,
    title:p.title,body:p.body,image:p.image,coverMedia:p.coverMedia,coverPoster:p.coverPoster,coverDuration:p.coverDuration,inlineImage:p.inlineImage,
    background:p.background,category:p.category,blogBlocks:p.blogBlocks,gallery:p.gallery,
    keywords:p.keywords,infoFields:p.infoFields,visibility:p.visibility,
    quizQuestions:p.quizQuestions.filter(q=>q.text),quizResult:null,
    options:p.options.map(t=>({text:t,votes:0})),optionImages:p.optionImages,
    pollEndsAt:Date.now()+p.pollDurationDays*864e5,pollClosed:false,myChoice:-1,linkedWikiId:p.linkedWikiId,linkedWikiTitle:p.linkedWikiTitle,link:p.link,sensitive:p.sensitive,imageFormat43:p.imageFormat43,
    likes:0,liked:false,comments:[],createdAt:Date.now(),engagement:0,communityName:''};
  openSheet(`<h3>${L('معاينة','Preview')}</h3>${postHtml(fake)}
    <button class="btn block" style="margin-top:10px" onclick="closeSheet()">${L('رجوع للتحرير','Back to editing')}</button>`);
  document.querySelectorAll('#sheet .btn.like,#sheet .btn.toggleC').forEach(b=>{b.onclick=()=>toast(L('ذي معاينة فقط — انشر المنشور عشان تتفاعل','Preview only — publish the post to interact'));});
}
function edHead(title,right){
  return `<div class="ed-head" style="background:${esc(commColor(ED.cid))}">
    <button class="ed-headbtn" onclick="edBack()" aria-label="${L('رجوع','Back')}">${icon('back',24)}</button>
    <div class="ed-title">${title}</div>${right||''}</div>`;
}
const edEyeCheck=`<button class="ed-headbtn" onclick="edPreview()" aria-label="${L('معاينة','Preview')}">${icon('eye',24)}</button>
  <button class="ed-headbtn" onclick="edPublish(false,this)" aria-label="${L('نشر','Publish')}">${icon('check',26)}</button>`;
function renderRichEditor(){
  if(!ED)return;
  ({quiz:renderQuizEditor,poll:renderPollEditor,blog:renderBlogEditor,wiki:renderWikiEditor,question:renderQuestionEditor,image:renderImageEditor}[ED.kind]||renderBlogEditor)();
}
/* ---- Quiz ---- */
const quizComplete=q=>!!(q.text.trim()&&q.options.map(o=>o.trim()).filter(Boolean).length>=2);
function renderQuizEditor(){
  const d=ED.data;
  if(ED.qIndex!==null)return renderQuizQuestion();
  view.innerHTML=`<div class="ed-screen">
   ${edHead(L('اختبار جديد','New Quiz'),edEyeCheck)}
   <div class="ed-card">
     <input class="ed-input" placeholder="${L('عنوان الاختبار','Quiz Title')}" value="${esc(d.title)}" oninput="edSet('title',this.value)">
     <textarea class="ed-input" rows="4" style="margin:0" placeholder="${L('صِف اختبارك هنا','Describe your quiz here')}" oninput="edSet('body',this.value)">${esc(d.body)}</textarea>
     ${inlineImageHtml()}
   </div>
   ${coverMediaHtml()}
   ${bgRowHtml(L('خلفية الاختبار','Quiz Background'))}
   <div class="ed-sec">${L('الأسئلة','Questions','Preguntas','Perguntas','Вопросы')} (${ED.legacy?L('سؤال واحد على الأقل','1 Minimum','Mínimo 1','Mínimo 1','Минимум 1'):L('7 على الأقل','7 Minimum','Mínimo 7','Mínimo 7','Минимум 7')})</div>
   <p style="padding:10px 14px 2px;color:#8a8a96;font-size:calc(12.5px*var(--fs,1))">${L('تُعرض الأسئلة على اللاعبين بترتيب عشوائي.','Questions are shown to players in a random order.')}</p>
   <div>${d.quizQuestions.map((q,i)=>`
     <div class="ed-row">
       <span class="num">${i+1}.</span>
       <button type="button" class="grow" style="text-align:start;color:inherit;font-size:calc(14px*var(--fs,1))" onclick="ED.qIndex=${i};renderRichEditor()">
         ${q.text.trim()?esc(q.text):`<span style="color:#a8a8b5">${L('سؤال','Question')}</span>`}
         ${quizComplete(q)?`<span class="done"> ${icon('check',17,'#ffffff')}</span>`:''}</button>
       <button type="button" onclick="edQMove(${i},-1)" aria-label="up">↑</button>
       <button type="button" onclick="edQMove(${i},1)" aria-label="down">↓</button>
       ${d.quizQuestions.length>1?`<button type="button" style="color:#e5484d" onclick="edQDelete(${i})">${icon('trash',16)}</button>`:''}
       <span style="color:#b9b9c6">${icon('chev',18)}</span>
     </div>`).join('')}</div>
   <button type="button" class="ed-dashed" onclick="ED.data.quizQuestions.push({id:uid(),text:'',image:'',options:['',''],correct:0});edQueueSave();renderRichEditor()">
     ${icon('plus',18)} ${L('إضافة سؤال','Add a Question')}</button>
   ${categoryHtml()}
   <div style="height:30px"></div></div>`;
}
function edQMove(i,dir){
  const qs=ED.data.quizQuestions,j=i+dir;
  if(j<0||j>=qs.length)return;
  [qs[i],qs[j]]=[qs[j],qs[i]];edQueueSave();renderRichEditor();
}
function edQDelete(i){ED.data.quizQuestions.splice(i,1);edQueueSave();renderRichEditor();}
function renderQuizQuestion(){
  const i=ED.qIndex,q=ED.data.quizQuestions[i];
  view.innerHTML=`<div class="ed-screen">
   <div class="ed-head" style="background:${esc(commColor(ED.cid))}">
     <button class="ed-headbtn" onclick="ED.qIndex=null;edQueueSave();renderRichEditor()" aria-label="${L('رجوع','Back')}">${icon('back',24)}</button>
     <div class="ed-title">${L('سؤال','Question')} ${i+1}</div>
     <button class="ed-headbtn" onclick="ED.qIndex=null;edQueueSave();renderRichEditor()">${icon('check',26)}</button></div>
   <div class="ed-card">
     <textarea class="ed-input" rows="3" placeholder="${L('اكتب السؤال…','Write the question…')}"
       oninput="ED.data.quizQuestions[${i}].text=this.value;edQueueSave()">${esc(q.text)}</textarea>
     ${q.image?`<img decoding="async" src="${q.image}" style="width:100%;border-radius:8px" alt="">
       <button class="btn red" style="margin-top:6px" onclick="ED.data.quizQuestions[${i}].image='';edQueueSave();renderRichEditor()">${icon('trash',15)} ${L('إزالة الصورة','Remove image')}</button>`
      :`<button type="button" class="btn" style="background:#eef2ff;color:#3730a3" onclick="pickImage(img=>{ED.data.quizQuestions[${i}].image=img;edQueueSave();renderRichEditor();},800)">${icon('image',16)} ${L('إضافة صورة للسؤال (اختياري)','Add question image (optional)')}</button>`}
   </div>
   <div class="ed-sec">${L('خيارات الإجابة — حدّد الصحيحة','Answer options — mark the correct one')}</div>
   <div>${q.options.map((o,oi)=>`
     <div class="ed-row">
       <button type="button" onclick="ED.data.quizQuestions[${i}].correct=${oi};edQueueSave();renderRichEditor()"
         aria-label="${L('الإجابة الصحيحة','Correct answer')}"
         style="width:28px;height:28px;border-radius:50%;flex:none;border:2px solid ${q.correct===oi?'#22c55e':'#c9c9d4'};background:${q.correct===oi?'#22c55e':'#fff'};color:#fff;display:flex;align-items:center;justify-content:center">
         ${q.correct===oi?icon('check',16):''}</button>
       <input class="ed-input grow" style="margin:0" placeholder="${L('خيار','Option')} ${oi+1}" value="${esc(o)}"
         oninput="ED.data.quizQuestions[${i}].options[${oi}]=this.value;edQueueSave()">
       ${q.options.length>2?`<button type="button" style="color:#e5484d" onclick="ED.data.quizQuestions[${i}].options.splice(${oi},1);if(ED.data.quizQuestions[${i}].correct>=ED.data.quizQuestions[${i}].options.length)ED.data.quizQuestions[${i}].correct=0;edQueueSave();renderRichEditor()">${icon('trash',16)}</button>`:''}
     </div>`).join('')}</div>
   ${q.options.length<6?`<button type="button" class="ed-dashed" onclick="ED.data.quizQuestions[${i}].options.push('');edQueueSave();renderRichEditor()">${icon('plus',18)} ${L('إضافة خيار','Add an option')}</button>`:''}
   <div style="padding:0 14px"><button class="btn primary block" onclick="ED.qIndex=null;edQueueSave();renderRichEditor()">${L('حفظ السؤال','Save question')}</button></div>
   <div style="height:30px"></div></div>`;
}
/* ---- Poll ---- */
function renderPollEditor(){
  const d=ED.data;
  view.innerHTML=`<div class="ed-screen">
   ${edHead(L('استطلاع جديد','New Poll'),edEyeCheck)}
   <div class="ed-card">
     <input class="ed-input" placeholder="${L('عنوان الاستطلاع','Poll Title')}" value="${esc(d.title)}" oninput="edSet('title',this.value)">
     <textarea class="ed-input" rows="4" style="margin:0" placeholder="${L('أضف وصفك هنا','Add your description here')}" oninput="edSet('body',this.value)">${esc(d.body)}</textarea>
     ${inlineImageHtml()}
   </div>
   ${coverMediaHtml()}
   ${bgRowHtml(L('اختيار الخلفية','Choose Background','Elegir fondo','Escolher fundo','Выбрать фон'))}
   <div class="ed-sec">${L('خيارات الاستطلاع','Poll Options')} (2 Minimum)</div>
   <div>${d.options.map((o,i)=>`
     <div class="ed-row">
       ${d.optionImages[i]?`<img decoding="async" class="poll-opt-img" src="${d.optionImages[i]}" alt="">`:''}
       <input class="ed-input grow" style="margin:0" placeholder="${L('خيار','Option')} ${i+1}" value="${esc(o)}"
         oninput="ED.data.options[${i}]=this.value;edQueueSave()">
       <button type="button" style="color:#7a8a99" title="${L('صورة الخيار','Option image')}"
         onclick="pickImage(img=>{ED.data.optionImages[${i}]=img;edQueueSave();renderRichEditor();},500)">${icon('image',22)}</button>
       ${d.optionImages[i]?`<button type="button" style="color:#e5484d" onclick="ED.data.optionImages[${i}]='';edQueueSave();renderRichEditor()">${icon('x',16)}</button>`:''}
       ${d.options.length>2?`<button type="button" style="color:#e5484d" onclick="ED.data.options.splice(${i},1);ED.data.optionImages.splice(${i},1);edQueueSave();renderRichEditor()">${icon('trash',16)}</button>`:''}
     </div>`).join('')}</div>
   ${d.options.length<6?`<button type="button" class="ed-dashed" onclick="ED.data.options.push('');ED.data.optionImages.push('');edQueueSave();renderRichEditor()">${icon('plus',18)} ${L('إضافة خيار آخر','Add Another Option')}</button>`:''}
   <div class="ed-sec">${L('مدة الاستطلاع','Poll Duration')}</div>
   <div class="ed-card"><select class="ed-input" style="margin:0" onchange="edSet('pollDurationDays',+this.value)">
     ${[1,3,7,14,30].map(n=>`<option value="${n}" ${d.pollDurationDays===n?'selected':''}>${n} ${L(n===1?'يوم':'أيام',n===1?'Day':'Days')}</option>`).join('')}
   </select></div>
   ${categoryHtml()}
   <div style="height:30px"></div></div>`;
}
/* ---- Question (owner reference 2026-12-30): New Question header
   with preview/publish, question, details, add image, add images or
   clips, optional background, post categories, linked wiki entry. */
function renderQuestionEditor(){
  const d=ED.data;
  const entries=(typeof wikiEntries==='function'?wikiEntries(ED.cid):[]);
  view.innerHTML=`<div class="ed-screen">
   ${edHead(L('سؤال جديد','New Question','Nueva pregunta','Nova pergunta','Новый вопрос'),edEyeCheck)}
   <div class="ed-card">
     <input class="ed-input" placeholder="${L('ما سؤالك؟','What is your question?','¿Cuál es tu pregunta?','Qual é a sua pergunta?','Какой у вас вопрос?')}" value="${esc(d.title)}" oninput="edSet('title',this.value)">
     <textarea class="ed-input" rows="4" style="margin:0" placeholder="${L('أضف تفاصيل سؤالك هنا','Add your question details here','Añade aquí los detalles de tu pregunta','Adicione aqui os detalhes da sua pergunta','Добавьте детали вопроса здесь')}" oninput="edSet('body',this.value)">${esc(d.body)}</textarea>
     ${inlineImageHtml()}
   </div>
   ${coverMediaHtml()}
   ${bgRowHtml(L('اختيار الخلفية','Choose Background','Elegir fondo','Escolher fundo','Выбрать фон'))}
   ${categoryHtml()}
   <div class="ed-sec">${L('ربط مدخل ويكي','Link a Wiki Entry','Vincular una entrada wiki','Vincular um verbete wiki','Связать статью вики')}</div>
   <div class="ed-card">${entries.length?`<select class="ed-input" style="margin:0" onchange="const o=this.options[this.selectedIndex];ED.data.linkedWikiId=+this.value||0;ED.data.linkedWikiTitle=ED.data.linkedWikiId?(o.dataset.title||''):'';edQueueSave()">
     <option value="0">${L('بدون ربط','No link','Sin vínculo','Sem vínculo','Без связи')}</option>
     ${entries.map(w=>`<option value="${w.id}" data-title="${esc(w.title||'')}" ${+d.linkedWikiId===w.id?'selected':''}>${esc(w.title||L('مدخل ويكي','Wiki entry','Entrada wiki','Verbete wiki','Статья вики'))}</option>`).join('')}
   </select>`:`<div style="color:#8a8a96;font-size:calc(13.5px*var(--fs,1))">${L('لا مداخل ويكي في هذا المجتمع بعد','No wiki entries in this community yet','Aún no hay entradas wiki en esta comunidad','Ainda não há verbetes wiki nesta comunidade','В этом сообществе пока нет статей вики')}</div>`}</div>
   <div style="height:30px"></div></div>`;
}
/* ---- Image post (owner references 2026-12-30): title, tap-to-add
   area, camera / GIF search / gallery / YouTube menu, multi-image
   grid with count, 4:3 cover-in-the-middle toggle, sensitive-content
   classification (warning label only), bottom bar with camera,
   backgrounds and post categories, background picker with color /
   camera / gallery and an HSV color picker. Published images stack
   vertically at post width — no grid, no carousel. ---- */
function sensitiveLabel(v){
  return v==='blood'?L('محتوى حساس: دم','Sensitive content: blood','Contenido sensible: sangre','Conteúdo sensível: sangue','Чувствительный контент: кровь')
    :v==='artistic'?L('محتوى حساس: عري فني','Sensitive content: artistic nudity','Contenido sensible: desnudez artística','Conteúdo sensível: nudez artística','Чувствительный контент: художественная нагота'):'';
}


let edMediaCb=null;
function edMediaMenu(cb){
  edMediaCb=cb;
  openSheet(`<h3>${L('إضافة صورة','Add an image','Añadir imagen','Adicionar imagem','Добавить фото')}</h3>
    <button class="sheet-item" onclick="edMediaPick('camera')">${icon('camera',20)} ${L('الكاميرا','Camera','Cámara','Câmera','Камера')}</button>
    <button class="sheet-item" onclick="edMediaPick('gif')">${icon('search',20)} ${L('بحث GIF','Search GIFs','Buscar GIF','Buscar GIF','Поиск GIF')}</button>
    <button class="sheet-item" onclick="edMediaPick('gallery')">${icon('image',20)} ${L('المعرض','Gallery','Galería','Galeria','Галерея')}</button>
    <button class="sheet-item" onclick="edMediaPick('youtube')">${icon('film',20)} YouTube</button>
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar','Cancelar','Отмена')}</button>`);
}
function edMediaDone(imgs,link){
  const cb=edMediaCb;edMediaCb=null;closeSheet();
  if(cb&&imgs&&imgs.length)cb(imgs,link||'');
}
function edMediaPick(kind){
  if(kind==='camera'){
    const inp=document.createElement('input');
    inp.type='file';inp.accept='image/*';inp.setAttribute('capture','environment');
    inp.onchange=async()=>{if(inp.files[0]){try{edMediaDone([await fileToDataUrl(inp.files[0],1200,false,400000)]);}catch(e){toast(L('تعذر قراءة الصورة','Could not read the image','No se pudo leer la imagen','Não foi possível ler a imagem','Не удалось прочитать фото'));}}};
    inp.click();return;
  }
  if(kind==='gallery'){pickImages(imgs=>edMediaDone(imgs),1000,400000);return;}
  if(kind==='gif')return edGifSheet();
  if(kind==='youtube')return edYoutubeSheet();
}
function edGifSheet(){
  openSheet(`<h3>${L('بحث GIF','Search GIFs','Buscar GIF','Buscar GIF','Поиск GIF')}</h3>
    <div class="row" style="gap:8px;margin-bottom:12px">
      <input id="edGifQ" class="grow" placeholder="${L('ابحث عن GIF…','Search GIFs…','Buscar GIF…','Buscar GIF…','Поиск GIF…')}" style="margin:0">
      <button class="btn primary" id="edGifGo">${L('ابحث','Search','Buscar','Buscar','Найти')}</button>
    </div>
    <div id="edGifGrid" class="ed-media-grid"></div>
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar','Cancelar','Отмена')}</button>`);
  const run=async()=>{
    const q=($('#edGifQ')||{}).value||'',grid=$('#edGifGrid');if(!grid)return;
    grid.innerHTML='<p class="muted">'+L('جارٍ البحث…','Searching…','Buscando…','Buscando…','Поиск…')+'</p>';
    try{
      const d=await api('/api/gif-search?q='+encodeURIComponent(q));
      if(!d.images||!d.images.length){grid.innerHTML='<p class="muted">'+L('لا نتائج — جرّب كلمة ثانية','No results — try another word','Sin resultados','Sem resultados','Нет результатов')+'</p>';return;}
      grid.innerHTML=d.images.map(im=>`<img decoding="async" src="${esc(im.thumb)}" alt="" loading="lazy" data-full="${esc(im.full)}">`).join('');
      grid.querySelectorAll('img').forEach(el=>el.onclick=()=>edMediaDone([el.dataset.full]));
    }catch(e){grid.innerHTML='<p class="muted">'+esc(e.message)+'</p>';}
  };
  $('#edGifGo').onclick=run;
  $('#edGifQ').addEventListener('keydown',e=>{if(e.key==='Enter')run();});
  run();
}
function edYoutubeSheet(){
  openSheet(`<h3>${L('بحث يوتيوب','Search YouTube','Buscar en YouTube','Buscar no YouTube','Поиск YouTube')}</h3>
    <div class="row" style="gap:8px;margin-bottom:12px">
      <input id="edYtQ" class="grow" placeholder="${L('ابحث في يوتيوب…','Search YouTube…','Buscar en YouTube…','Buscar no YouTube…','Поиск YouTube…')}" style="margin:0">
      <button class="btn primary" id="edYtGo">${L('ابحث','Search','Buscar','Buscar','Найти')}</button>
    </div>
    <div id="edYtList"></div>
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar','Cancelar','Отмена')}</button>`);
  const run=async()=>{
    const q=(($('#edYtQ')||{}).value||'').trim(),list=$('#edYtList');if(!list||!q)return;
    list.innerHTML='<p class="muted">'+L('جارٍ البحث…','Searching…','Buscando…','Buscando…','Поиск…')+'</p>';
    try{
      const d=await api('/api/youtube-search?q='+encodeURIComponent(q));
      const results=d.results||[];
      if(!results.length){list.innerHTML='<p class="muted">'+L('لا نتائج — جرّب كلمة ثانية','No results — try another word','Sin resultados','Sem resultados','Нет результатов')+'</p>';return;}
      list.innerHTML=results.map((r,i)=>{
        const yt=scrYtId(r.url),thumb=r.thumbnail||(yt?'https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg':'');
        return `<button class="sheet-item ed-yt-row" data-i="${i}">${thumb?`<img decoding="async" src="${esc(thumb)}" alt="">`:icon('film',22)}<span dir="auto">${esc(r.title||'YouTube')}</span></button>`;
      }).join('');
      list.querySelectorAll('.ed-yt-row').forEach(el=>el.onclick=()=>{
        const r=results[+el.dataset.i],yt=scrYtId(r.url);
        const thumb=r.thumbnail||(yt?'https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg':'');
        if(thumb)edMediaDone([thumb],r.url||'');
      });
    }catch(e){list.innerHTML='<p class="muted">'+esc(e.message)+'</p>';}
  };
  $('#edYtGo').onclick=run;
  $('#edYtQ').addEventListener('keydown',e=>{if(e.key==='Enter')run();});
  setTimeout(()=>{const i=$('#edYtQ');if(i)i.focus();},60);
}
function edImageAdd(imgs,link){
  const d=ED.data;
  d.gallery=[...(d.gallery||[]),...imgs].slice(0,8);
  d.image=d.gallery[0]||'';
  if(link)d.link=link;
  edQueueSave();renderRichEditor();
}
function edImageRemove(i){
  const d=ED.data;d.gallery.splice(i,1);d.image=d.gallery[0]||'';
  edQueueSave();renderRichEditor();
}
function edBgSheet(){
  openSheet(`<h3>${L('اختيار خلفية','Choose background','Elegir fondo','Escolher fundo','Выбрать фон')}</h3>
    <button class="sheet-item" onclick="edColorSheet()">${icon('palette',20)} ${L('منتقي لون','Color picker','Selector de color','Seletor de cor','Выбор цвета')}</button>
    <button class="sheet-item" onclick="edBgCamera()">${icon('camera',20)} ${L('الكاميرا','Camera','Cámara','Câmera','Камера')}</button>
    <button class="sheet-item" onclick="closeSheet();pickImages(imgs=>{ED.data.background=imgs[0];edQueueSave();renderRichEditor();},900,400000)">${icon('image',20)} ${L('المعرض','Gallery','Galería','Galeria','Галерея')}</button>
    <div style="margin-top:10px">${bgPickerHtml(ED.data.background,'edPickBgSheet')}</div>
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar','Cancelar','Отмена')}</button>`);
}
function edPickBgSheet(val){
  if(val==='upload'){closeSheet();pickImages(imgs=>{ED.data.background=imgs[0];edQueueSave();renderRichEditor();},900,400000);return;}
  ED.data.background=val;edQueueSave();closeSheet();renderRichEditor();
}
function edBgCamera(){
  const inp=document.createElement('input');
  inp.type='file';inp.accept='image/*';inp.setAttribute('capture','environment');
  inp.onchange=async()=>{if(inp.files[0]){try{ED.data.background=await fileToDataUrl(inp.files[0],900,false,400000);edQueueSave();closeSheet();renderRichEditor();}catch(e){toast(L('تعذر قراءة الصورة','Could not read the image'));}}};
  inp.click();
}
const hslToHex=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),
  f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));
  return '#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');};
let edColorState=null;
function edColorSheet(){
  const cur=/^#[0-9a-f]{6}$/i.test(ED.data.background||'')?ED.data.background:'#7c5cff';
  edColorState={h:ccHue(cur),s:75,l:55,hex:cur};
  openSheet(`<h3>${L('منتقي لون','Color picker','Selector de color','Seletor de cor','Выбор цвета')}</h3>
    <div id="edColorPreview" class="ed-color-preview"></div>
    <label class="ed-color-label">${L('الألوان','Colors','Colores','Cores','Цвета')}</label>
    <input type="range" id="edHue" min="0" max="360" value="${edColorState.h}" class="ed-hue">
    <label class="ed-color-label">${L('التشبع','Saturation','Saturación','Saturação','Насыщенность')}</label>
    <input type="range" id="edSat" min="0" max="100" value="${edColorState.s}">
    <label class="ed-color-label">${L('الإضاءة','Lightness','Luminosidad','Luminosidade','Яркость')}</label>
    <input type="range" id="edLight" min="0" max="100" value="${edColorState.l}">
    <div class="row" style="gap:8px;margin-top:12px">
      <input id="edHex" class="grow" dir="ltr" style="margin:0;text-align:left" value="${cur}" maxlength="7">
    </div>
    <div class="row" style="gap:8px;margin-top:14px">
      <button class="btn grow" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar','Cancelar','Отмена')}</button>
      <button class="btn primary grow" onclick="edColorSave()">${L('حفظ','Save','Guardar','Salvar','Сохранить')}</button>
    </div>`);
  const sync=()=>{
    edColorState.hex=hslToHex(edColorState.h,edColorState.s,edColorState.l);
    const pv=$('#edColorPreview'),hx=$('#edHex');
    if(pv)pv.style.background=edColorState.hex;
    if(hx&&hx.value!==edColorState.hex)hx.value=edColorState.hex;
  };
  $('#edHue').oninput=e=>{edColorState.h=+e.target.value;sync();};
  $('#edSat').oninput=e=>{edColorState.s=+e.target.value;sync();};
  $('#edLight').oninput=e=>{edColorState.l=+e.target.value;sync();};
  $('#edHex').oninput=e=>{
    let v=e.target.value.trim();if(v&&v[0]!=='#')v='#'+v;
    if(/^#[0-9a-fA-F]{6}$/.test(v)){edColorState.hex=v.toLowerCase();edColorState.h=ccHue(v);
      $('#edHue').value=edColorState.h;const pv=$('#edColorPreview');if(pv)pv.style.background=v;}
  };
  sync();
}
function edColorSave(){
  if(!edColorState)return;
  ED.data.background=edColorState.hex;edColorState=null;
  edQueueSave();closeSheet();renderRichEditor();
}
function edCategorySheet(){
  openSheet(`<h3>${L('تصنيفات المنشور','Post Categories','Categorías de la publicación','Categorias da publicação','Категории поста')}</h3>
    <button class="sheet-item" onclick="edSet('category','');closeSheet();renderRichEditor()">${L('بدون تصنيف','No category','Sin categoría','Sem categoria','Без категории')}</button>
    ${POST_CATEGORIES.map(([k,ar,en,es,pt,ru])=>`<button class="sheet-item" onclick="edSet('category','${k}');closeSheet();renderRichEditor()">${ED.data.category===k?icon('check',18):''} ${L(ar,en,es,pt,ru)}</button>`).join('')}
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar','Cancelar','Отмена')}</button>`);
}
function renderImageEditor(){
  const d=ED.data,imgs=d.gallery||[];
  const sens=[['none',L('لا','None','Ninguno','Nenhum','Нет')],
    ['blood',L('دم','Blood','Sangre','Sangue','Кровь')],
    ['artistic',L('عري فني','Artistic nudity','Desnudez artística','Nudez artística','Художественная нагота')]];
  view.innerHTML=`<div class="ed-screen ed-image-screen">
   ${edHead(L('صورة جديدة','New Image','Nueva imagen','Nova imagem','Новое фото'),edEyeCheck)}
   <div class="ed-card">
     <input class="ed-input" placeholder="${L('عنوان الصورة','Image title','Título de la imagen','Título da imagem','Заголовок фото')}" value="${esc(d.title)}" oninput="edSet('title',this.value)">
     <textarea class="ed-input" rows="3" style="margin:0" placeholder="${L('وصف الصورة (اختياري)','Image description (optional)','Descripción (opcional)','Descrição (opcional)','Описание (необязательно)')}" oninput="edSet('body',this.value)">${esc(d.body)}</textarea>
   </div>
   ${imgs.length?`<div class="ed-img-grid ${d.imageFormat43?'fmt43':''}">
     ${imgs.map((src,i)=>`<div class="ed-img-tile ${d.imageFormat43&&i===0?'cover':''}">
       <img decoding="async" src="${esc(src)}" alt="">
       ${i===0?`<span class="ed-img-count">${imgs.length}</span>`:''}
       <button type="button" class="ed-img-x" aria-label="${L('حذف','Delete','Eliminar','Excluir','Удалить')}" onclick="edImageRemove(${i})">${icon('x',15)}</button>
     </div>`).join('')}
     ${imgs.length<8?`<button type="button" class="ed-img-add" onclick="edMediaMenu(edImageAdd)">${icon('plus',24)}<span>${L('إضافة','Add','Añadir','Adicionar','Добавить')}</span></button>`:''}
   </div>`
   :`<button type="button" class="ed-img-empty" onclick="edMediaMenu(edImageAdd)">
       ${icon('image',40)}<span>${L('اضغط لإضافة صورة','Tap to add an image','Toca para añadir una imagen','Toque para adicionar uma imagem','Нажмите, чтобы добавить фото')}</span>
     </button>`}
   <div class="ed-row ed-toggle-row">
     <span class="grow">${L('تنسيق 4:3 — الغلاف بالنص','4:3 format — cover in the middle','Formato 4:3 — portada en el centro','Formato 4:3 — capa no centro','Формат 4:3 — обложка по центру')}</span>
     <button type="button" class="ed-switch ${d.imageFormat43?'on':''}" role="switch" aria-checked="${!!d.imageFormat43}"
       onclick="ED.data.imageFormat43=!ED.data.imageFormat43;edQueueSave();renderRichEditor()"><i></i></button>
   </div>
   <div class="ed-sec">${L('محتوى حساس','Sensitive content','Contenido sensible','Conteúdo sensível','Чувствительный контент')}</div>
   <div class="ed-seg">${sens.map(([v,label])=>`<button type="button" class="${(d.sensitive||'none')===v?'on':''}"
     onclick="ED.data.sensitive='${v}';edQueueSave();renderRichEditor()">${label}</button>`).join('')}</div>
   <button type="button" class="ed-row" onclick="edBgSheet()">
     <span style="color:#7a8a99">${icon('palette',24)}</span>
     <span class="grow" style="text-align:center">${L('اختيار خلفية','Choose background','Elegir fondo','Escolher fundo','Выбрать фон')}<br><small style="color:#9a9aa6">(${L('اختياري','Optional','Opcional','Opcional','Необязательно')})</small></span>
     <span class="bg-swatch ${BG_PRESET_CLASS[d.background]||''}" style="width:38px;height:38px;${d.background&&!BG_PRESET_CLASS[d.background]?bgCss(d.background):''}"></span>
   </button>
   ${categoryHtml()}
   <div style="height:96px"></div>
   <div class="ed-bottom-bar">
     <button type="button" onclick="edMediaMenu(edImageAdd)">${icon('camera',23)}<span>${L('كاميرا','Camera','Cámara','Câmera','Камера')}</span></button>
     <button type="button" onclick="edBgSheet()">${icon('palette',23)}<span>${L('خلفيات','Backgrounds','Fondos','Fundos','Фоны')}</span></button>
     <button type="button" onclick="edCategorySheet()">${icon('layers',23)}<span>${L('تصنيفات المنشور','Post Categories','Categorías','Categorias','Категории')}</span></button>
   </div></div>`;
}
/* ---- Blog images & cover (owner video 2026-12-30): images list with
   thumbnail, description, pencil edit and reorder handle; add-new menu
   camera/GIF/gallery/YouTube; tapping an image offers set-as-cover /
   delete / cancel; the cover carries an orange badge, and in the blog
   editor the cover shows Cover + Change. The selected cover is what
   profile and cards display (trendPostMedia puts coverMedia first). ---- */
function blogCoverHtml(){
  const d=ED.data;
  if(d.coverMedia&&!/^(data:video\/|\/vid\/)/.test(d.coverMedia)){
    return `<div class="blog-cover-wrap">
      <img decoding="async" src="${esc(d.coverMedia)}" alt="">
      <span class="cover-badge">${L('غلاف','Cover','Portada','Capa','Обложка')}</span>
      <button type="button" class="blog-cover-change" onclick="blogImagesSheet()">${L('تغيير','Change','Cambiar','Alterar','Изменить')}</button>
    </div>`;
  }
  return coverMediaHtml();
}
function blogAddImages(imgs,link){
  const d=ED.data;
  imgs.forEach(img=>d.blogBlocks.push({id:uid(),type:'image',image:img,caption:''}));
  if(!d.coverMedia&&imgs.length)d.coverMedia=imgs[0];
  if(link)d.link=link;
  edQueueSave();renderRichEditor();
  if(document.querySelector('#sheetWrap.open'))blogImagesSheet();
}
function blogImageBlocks(){return ED.data.blogBlocks.map((b,i)=>({b,i})).filter(x=>x.b.type==='image');}
function blogImagesSheet(){
  const d=ED.data,items=blogImageBlocks();
  openSheet(`<h3>${L('صور المدونة','Blog images','Imágenes del blog','Imagens do blog','Фото блога')}</h3>
    <div class="blog-imgs-list">
    ${items.length?items.map(({b,i},pos)=>`<div class="blog-img-row">
      <button type="button" class="blog-img-thumb" onclick="blogImageActions(${i})">
        <img decoding="async" src="${esc(b.image)}" alt="">
        ${b.image===d.coverMedia?`<span class="cover-badge">${L('غلاف','Cover','Portada','Capa','Обложка')}</span>`:''}
      </button>
      <input class="grow" placeholder="${L('وصف الصورة','Image description','Descripción','Descrição','Описание')}" value="${esc(b.caption||'')}"
        oninput="ED.data.blogBlocks[${i}].caption=this.value;edQueueSave()">
      <button type="button" class="blog-img-tool" title="${L('تعديل','Edit','Editar','Editar','Изменить')}" aria-label="${L('تعديل','Edit','Editar','Editar','Изменить')}" onclick="blogImageReplace(${i})">${icon('pencil',18)}</button>
      <span class="blog-img-grip">
        <button type="button" aria-label="up" ${pos===0?'disabled':''} onclick="blogImageMove(${i},-1)">▲</button>
        ${icon('grip',18)}
        <button type="button" aria-label="down" ${pos===items.length-1?'disabled':''} onclick="blogImageMove(${i},1)">▼</button>
      </span>
    </div>`).join('')
    :`<p class="muted">${L('لا صور بعد — أضف أول صورة','No images yet — add the first one','Aún no hay imágenes','Ainda não há imagens','Пока нет фото')}</p>`}
    </div>
    <button class="sheet-item" onclick="edMediaMenu(blogAddImages)">${icon('plus',20)} ${L('إضافة جديد','Add new','Añadir nuevo','Adicionar novo','Добавить')}</button>
    <button class="sheet-item" onclick="closeSheet();renderRichEditor()">${L('إغلاق','Close','Cerrar','Fechar','Закрыть')}</button>`);
}
function blogImageActions(i){
  const b=ED.data.blogBlocks[i];if(!b)return;
  openSheet(`<h3>${L('صورة المدونة','Blog image','Imagen del blog','Imagem do blog','Фото блога')}</h3>
    <button class="sheet-item" onclick="blogSetCover(${i})">${icon('image',20)} ${L('تعيين كصورة غلاف','Set as cover image','Establecer como portada','Definir como capa','Сделать обложкой')}</button>
    <button class="sheet-item" style="color:#e5484d" onclick="blogImageDelete(${i})">${icon('trash',20)} ${L('حذف','Delete','Eliminar','Excluir','Удалить')}</button>
    <button class="sheet-item" onclick="blogImagesSheet()">${L('إلغاء','Cancel','Cancelar','Cancelar','Отмена')}</button>`);
}
function blogSetCover(i){
  const b=ED.data.blogBlocks[i];if(!b)return;
  ED.data.coverMedia=b.image;ED.data.coverPoster='';ED.data.coverDuration=0;
  edQueueSave();blogImagesSheet();
}
function blogImageDelete(i){
  const d=ED.data,b=d.blogBlocks[i];if(!b)return;
  const wasCover=b.image===d.coverMedia;
  d.blogBlocks.splice(i,1);
  if(wasCover){const next=d.blogBlocks.find(x=>x.type==='image');d.coverMedia=next?next.image:'';}
  edQueueSave();blogImagesSheet();
}
function blogImageReplace(i){
  edMediaMenu(imgs=>{
    const b=ED.data.blogBlocks[i];if(!b||!imgs.length)return;
    const wasCover=b.image===ED.data.coverMedia;
    b.image=imgs[0];
    if(wasCover)ED.data.coverMedia=imgs[0];
    imgs.slice(1).forEach(img=>ED.data.blogBlocks.push({id:uid(),type:'image',image:img,caption:''}));
    edQueueSave();blogImagesSheet();
  });
}
function blogImageMove(i,dir){
  const bs=ED.data.blogBlocks;
  let j=i+dir;
  while(j>=0&&j<bs.length&&bs[j].type!=='image')j+=dir;
  if(j<0||j>=bs.length)return;
  [bs[i],bs[j]]=[bs[j],bs[i]];
  edQueueSave();blogImagesSheet();
}
/* ---- Blog ---- */
const BLOG_COLORS=['#1c1c22','#5b1220','#7c5cff','#0b84ff','#0a9d58','#e5484d','#f59e0b','#0fb5ba'];
/* Near-black palette inks go through CSS variables so dark app themes can
   lift them to the theme text color (see .blog-panel rules); everywhere
   else the variable fallback is the original ink. */
const BLOG_DARK_INK={'#1c1c22':'var(--blog-ink,#1c1c22)','#5b1220':'var(--blog-ink2,#5b1220)'};

function renderBlogEditor(){
  const d=ED.data;
  const member=myCommunityMember(ED.cid);
  const authorName=member?memberDisplayName(member):(myGlobalUser().name||me.name);
  const head=`<div class="ed-head" style="background:${esc(commColor(ED.cid))}">
    <button class="ed-headbtn" onclick="edBack()" aria-label="${L('رجوع','Back')}">${icon('back',24)}</button>
    <span class="grow"></span>
    <span class="seg"><button class="${ED.preview?'':'on'}" onclick="ED.preview=false;renderRichEditor()">${L('تحرير','Edit')}</button><button class="${ED.preview?'on':''}" onclick="ED.preview=true;renderRichEditor()">${L('معاينة','Preview')}</button></span>
    <span class="grow"></span>
    <button class="ed-submit" onclick="edPublish(false,this)">${L('نشر','Submit')}</button></div>`;
  if(ED.preview){
    view.innerHTML=`<div class="ed-screen">${head}
     <div class="ed-card"><h2 style="font-size:calc(20px*var(--fs,1));margin-bottom:8px">${esc(d.title)||L('بدون عنوان','Untitled')}</h2>
     <div class="row">${avatar(member||me,34)}<b>${esc(authorName)}</b></div>
     ${mediaHtml(d.coverMedia)}${blogPanelHtml(d.blogBlocks,d.coverMedia)}</div>
     <div style="height:30px"></div></div>`;
    return;
  }
  const active=d.blogBlocks[ED.activeBlock]&&d.blogBlocks[ED.activeBlock].type==='text'
    ?d.blogBlocks[ED.activeBlock]:null;
  view.innerHTML=`<div class="ed-screen">${head}
   <div class="ed-card">
     <input class="ed-input" style="font-size:calc(19px*var(--fs,1));font-weight:700;border:0;padding:4px 2px" placeholder="${L('أعطِ مدونتك عنوانًا','Give your blog a title')}" value="${esc(d.title)}" oninput="edSet('title',this.value)">
     <div class="row" style="margin-top:6px">${avatar(member||me,36)}<b>${esc(authorName)}</b></div>
   </div>
   ${blogCoverHtml()}
   <div>${d.blogBlocks.map((b,i)=>b.type==='image'
     ?`<div class="blog-block-wrap"><div class="blog-block-tools">
        <button onclick="edBlockMove(${i},-1)">↑</button><button onclick="edBlockMove(${i},1)">↓</button>
        <button style="color:#e5484d" onclick="ED.data.blogBlocks.splice(${i},1);edQueueSave();renderRichEditor()">${icon('trash',15)}</button></div>
        <img decoding="async" src="${b.image}" style="width:100%;border-radius:8px" alt="">${b.image===d.coverMedia?`<span class="cover-badge">${L('غلاف','Cover','Portada','Capa','Обложка')}</span>`:''}${b.caption?`<div class="blog-cap">${esc(b.caption)}</div>`:''}</div>`
     :`<div class="blog-block-wrap"><div class="blog-block-tools">
        <button onclick="edBlockMove(${i},-1)">↑</button><button onclick="edBlockMove(${i},1)">↓</button>
</div>
        <textarea class="ed-input" rows="4" style="border:0;margin:0;color:${esc(b.format.color)};font-weight:${b.format.bold?800:400};font-style:${b.format.italic?'italic':'normal'};font-size:${b.format.size==='heading'?19:b.format.size==='large'?16:13.5}px"
          placeholder="${L('اكتب هنا','Write here')}" onfocus="ED.activeBlock=${i};renderBlogToolbar()"
          oninput="ED.data.blogBlocks[${i}].text=this.value;edQueueSave()">${esc(b.text)}</textarea></div>`).join('')}</div>
   <div class="row" style="padding:0 14px;gap:10px">
     <button type="button" class="ed-dashed" style="margin:14px 0;flex:1" onclick="edMediaMenu(imgs=>blogAddImages(imgs))">${icon('image',18)} ${L('صورة','Add image','Imagen','Imagem','Фото')}</button>
     <button type="button" class="ed-dashed gray" style="margin:14px 0;flex:1" onclick="blogImagesSheet()">${icon('layers',18)} ${L('صور المدونة والغلاف','Blog images & cover','Imágenes y portada','Imagens e capa','Фото и обложка')}</button>
   </div>
   <div class="ed-sec">${L('خيارات المنشور','Post options')}</div>
   <div class="ed-card">
     <label style="font-size:calc(12.5px*var(--fs,1));color:#8a8a96">${L('التصنيف','Category')}</label>
     <select class="ed-input" onchange="edSet('category',this.value)">
       <option value="">${L('بدون تصنيف','No category','Sin categoría','Sem categoria','Без категории')}</option>
       ${POST_CATEGORIES.map(([k,ar,en,es,pt,ru])=>`<option value="${k}" ${d.category===k?'selected':''}>${L(ar,en,es,pt,ru)}</option>`).join('')}
     </select>
     <label style="font-size:calc(12.5px*var(--fs,1));color:#8a8a96">${L('من يراها','Who sees')}</label>
     <select class="ed-input" onchange="edSet('visibility',this.value)">
       <option value="everyone" ${d.visibility==='everyone'?'selected':''}>${L('الجميع','Everyone')}</option>
       <option value="members" ${d.visibility==='members'?'selected':''}>${L('أعضاء المجتمع','Community members')}</option>
       <option value="followers" ${d.visibility==='followers'?'selected':''}>${L('متابِعوني','My followers')}</option>
     </select>
     <label style="font-size:calc(12.5px*var(--fs,1));color:#8a8a96">${L('المدة','Duration')}</label>
     <select class="ed-input" style="margin:0" onchange="edSet('durationDays',+this.value)">
       <option value="0" ${!d.durationDays?'selected':''}>${L('دائمة','Permanent')}</option>
       ${[1,7,30].map(n=>`<option value="${n}" ${d.durationDays===n?'selected':''}>${n} ${L(n===1?'يوم':'أيام',n===1?'Day':'Days')}</option>`).join('')}
     </select>
   </div>
   <div style="height:110px"></div>
   <div id="blogToolbar">${blogToolbarHtml(active)}</div></div>`;
}
function blogToolbarHtml(active){
  const f=active?active.format:{size:'normal',bold:false,italic:false,color:'#1c1c22'};
  return `<div class="blog-toolbar">
    <button class="${f.size!=='normal'?'on':''}" title="${L('حجم النص','Text size')}" onclick="edBlogFormat('size')">Aa</button>
    <button class="${f.bold?'on':''}" style="font-weight:900" onclick="edBlogFormat('bold')">B</button>
    <button class="${f.italic?'on':''}" style="font-style:italic" onclick="edBlogFormat('italic')">I</button>
    <span class="blog-colors">${BLOG_COLORS.map(c=>`<button style="background:${c};${f.color===c?'border-color:#fff;box-shadow:0 0 0 2px #fff':''}" onclick="edBlogFormat('color','${c}')" aria-label="${c}"></button>`).join('')}</span>
    <button title="${L('إضافة صورة','Add image','Añadir imagen','Adicionar imagem','Добавить фото')}" onclick="pickImage(img=>{ED.data.blogBlocks.splice(ED.activeBlock+1,0,{id:uid(),type:'image',image:img});edQueueSave();renderRichEditor();},900)">${icon('image',20)}</button>
  </div>`;
}
function renderBlogToolbar(){
  const el=$('#blogToolbar');if(!el||!ED)return;
  const b=ED.data.blogBlocks[ED.activeBlock];
  el.innerHTML=blogToolbarHtml(b&&b.type==='text'?b:null);
}
function edBlogFormat(kind,value){
  const b=ED.data.blogBlocks[ED.activeBlock];
  if(!b||b.type!=='text'){toast(L('اختر فقرة نصية أولًا','Tap a text paragraph first'));return;}
  if(kind==='size')b.format.size=b.format.size==='normal'?'large':b.format.size==='large'?'heading':'normal';
  else if(kind==='color')b.format.color=value;
  else b.format[kind]=!b.format[kind];
  edQueueSave();renderRichEditor();
}
function edBlockMove(i,dir){
  const bs=ED.data.blogBlocks,j=i+dir;
  if(j<0||j>=bs.length)return;
  [bs[i],bs[j]]=[bs[j],bs[i]];ED.activeBlock=j;edQueueSave();renderRichEditor();
}
/* ---- Wiki ---- */
function renderWikiEditor(){
  const d=ED.data;
  const sched=d.scheduledAt&&d.scheduledAt>Date.now();
  view.innerHTML=`<div class="ed-screen">
   ${edHead(L('صفحة ويكي جديدة','New Wiki Entry'),
     `<button class="ed-headbtn" onclick="edPreview()" aria-label="${L('معاينة','Preview')}">${icon('eye',24)}</button>
      <button class="ed-headbtn" onclick="edScheduleSheet()">${icon('calendar',18)} ${L('جدولة','Schedule')}</button>
      <button class="ed-headbtn" onclick="edPublish(true,this)" aria-label="${L('نشر الآن','Publish now')}">${icon('check',26)}</button>`)}
   ${sched?`<div class="ed-card" style="background:#fff7e6;color:#8a5a00;display:flex;gap:8px;align-items:center">
     ${icon('calendar',18)}<span class="grow">${L('مجدولة للنشر','Scheduled for')} ${new Date(d.scheduledAt).toLocaleString(locale())}</span>
     <button class="btn red" onclick="ED.data.scheduledAt=0;edQueueSave();renderRichEditor()">${L('إلغاء الجدولة','Cancel schedule')}</button></div>`:''}
   <div class="wiki-main">
     <div class="wiki-main-img" style="${d.image?`background-image:url(${d.image})`:''}"
       onclick="pickImage(img=>{ED.data.image=img;edQueueSave();renderRichEditor();},700)">
       ${d.image?'':`<span class="wiki-plus">+</span>`}</div>
     <input class="ed-input grow" style="margin:0" placeholder="${L('الاسم','Name')}" value="${esc(d.title)}" oninput="edSet('title',this.value)">
     <span style="color:#b9b9c6" title="${L('الخلفية','Background')}">${icon('ban',24)}</span>
   </div>
   ${d.image?`<div style="background:#fff;padding:0 14px 10px"><button class="btn red" onclick="ED.data.image='';edQueueSave();renderRichEditor()">${icon('trash',15)} ${L('إزالة الصورة الرئيسية','Remove main image')}</button></div>`:''}
   ${bgRowHtml(L('اختيار الخلفية','Choose Background','Elegir fondo','Escolher fundo','Выбрать фон'))}
   <button type="button" class="ed-row" onclick="pickImage(img=>{ED.data.gallery.push(img);edQueueSave();renderRichEditor();},700)">
     <span style="color:#7a8a99">${icon('camera',26)}</span>
     <span class="grow" style="text-align:center">${L('إضافة المزيد إلى المعرض','Add more to the gallery')}</span><span style="width:26px"></span></button>
   ${d.gallery.length?`<div class="gallery-row">${d.gallery.map((g,i)=>`
     <span class="gallery-thumb" style="background-image:url(${g})">
       <button onclick="ED.data.gallery.splice(${i},1);edQueueSave();renderRichEditor()" aria-label="${L('حذف','Delete')}">✕</button></span>`).join('')}</div>`:''}
   <div class="ed-sec">${L('الكلمات المفتاحية','Keywords')}</div>
   <div class="ed-card">
     <div>${d.keywords.map((k,i)=>`<span class="kw-chip">${esc(k)}<button onclick="ED.data.keywords.splice(${i},1);edQueueSave();renderRichEditor()">✕</button></span>`).join('')}</div>
     <div class="row"><input id="kwInput" class="ed-input grow" style="margin:0" placeholder="${L('أضف كلمة مفتاحية…','Add a keyword…')}"
       onkeydown="if(event.key==='Enter'){event.preventDefault();edAddKeyword();}">
     <button class="btn primary" onclick="edAddKeyword()">${L('إضافة','Add')}</button></div>
   </div>
   <div class="ed-sec">${L('معلومات','Info')}</div>
   <div>${d.infoFields.map((f,i)=>`
     <div class="info-row">
       <span class="info-label"><input style="border:0;background:transparent;text-align:end;font-weight:700;color:#33506e;margin:0;padding:0"
         value="${esc(f.label)}" placeholder="${L('العنوان','Label')}" oninput="ED.data.infoFields[${i}].label=this.value;edQueueSave()"></span>
       <input value="${esc(f.value)}" placeholder="…" oninput="ED.data.infoFields[${i}].value=this.value;edQueueSave()">
       <span class="info-tools">
         <button onclick="edInfoMove(${i},-1)" aria-label="up">↑</button>
         <button onclick="edInfoMove(${i},1)" aria-label="down">↓</button>
         <span>${icon('grip',20)}</span>
         <button style="color:#e5484d" onclick="ED.data.infoFields.splice(${i},1);edQueueSave();renderRichEditor()">${icon('trash',15)}</button>
       </span>
     </div>`).join('')}</div>
   <button type="button" class="ed-row" style="justify-content:center;color:#8a8a96;font-size:calc(26px*var(--fs,1))"
     onclick="ED.data.infoFields.push({label:'',value:''});edQueueSave();renderRichEditor()" aria-label="${L('إضافة حقل','Add field')}">+</button>
   <div class="ed-sec">${L('حول','About')}</div>
   <div class="ed-card"><textarea class="ed-input" rows="5" style="margin:0;border:0"
     placeholder="${L('لماذا هو المفضل عندك، تاريخه، حقائق مثيرة أخرى، إلخ.','why it is your favorite, history, other interesting facts, etc.')}"
     oninput="edSet('body',this.value)">${esc(d.body)}</textarea></div>
   <div style="height:30px"></div></div>`;
}
function edAddKeyword(){
  const inp=$('#kwInput');const v=inp.value.trim();if(!v)return;
  if(!ED.data.keywords.some(k=>k.toLowerCase()===v.toLowerCase()))ED.data.keywords.push(v.slice(0,40));
  edQueueSave();renderRichEditor();
}
function edInfoMove(i,dir){
  const fs=ED.data.infoFields,j=i+dir;
  if(j<0||j>=fs.length)return;
  [fs[i],fs[j]]=[fs[j],fs[i]];edQueueSave();renderRichEditor();
}
function edScheduleSheet(){
  const cur=ED.data.scheduledAt&&ED.data.scheduledAt>Date.now()?ED.data.scheduledAt:Date.now()+3600e3;
  const local=new Date(cur-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16);
  openSheet(`<h3>${icon('calendar',18)} ${L('جدولة نشر الويكي','Schedule wiki publish')}</h3>
   <p class="muted" style="margin-bottom:10px">${L('بينشر تلقائيًا في الوقت المختار حتى لو ما فتحت الصفحة. قبلها يشوفه أنت بس.','It publishes automatically at the chosen time, even if you never open the page. Until then only you can see it.')}</p>
   <input type="datetime-local" id="schedAt" class="ed-input" value="${local}">
   <button class="btn primary block" onclick="edScheduleConfirm()">${L('جدولة','Schedule')}</button>
   ${ED.data.scheduledAt?`<button class="btn red block" style="margin-top:8px" onclick="ED.data.scheduledAt=0;closeSheet();edQueueSave();renderRichEditor()">${L('إلغاء الجدولة والنشر يدويًا','Cancel schedule')}</button>`:''}
   <button class="btn block" style="margin-top:8px" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,'create-post-sheet');
}
function edScheduleConfirm(){
  const v=$('#schedAt').value;const ts=v?new Date(v).getTime():0;
  if(!ts||ts<Date.now()+5000){toast(L('اختر وقتًا في المستقبل','Pick a future time'));return;}
  ED.data.scheduledAt=ts;closeSheet();
  edPublish(); // saves as scheduled; server auto-publishes at the chosen time
}
/* ---- Public Chatroom create ---- */
let RC=null;
window.__editorChunk={openRichEditor,renderRichEditor,edBack,edQueueSave};
