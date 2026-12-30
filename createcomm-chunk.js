/* createcomm chunk: lazy-loaded by app.js on first use. */
const CC_TYPES=[
 {id:'internet',ar:'أصدقاء الإنترنت',en:'Internet Friends',dAr:'أصدقاء المنصات والمجتمعات الرقمية',dEn:'Instagram, Tumblr, Twitter, Discord, Reddit Friends',icon:'users',bg:'linear-gradient(135deg,#3aa7e8,#1d6fd1)',feats:['Voice Chat','Polls','Wiki']},
 {id:'irl',ar:'أصدقاء الواقع',en:'Real World Friends (IRL)',dAr:'أصدقاء مقربون وزملاء',dEn:'BFFs, Classmates, Roommates',icon:'users',bg:'linear-gradient(135deg,#a98a5f,#6d5636)',feats:['Voice Chat','Polls','Wiki']},
 {id:'roleplay',ar:'تقمّص أدوار',en:'Roleplay',dAr:'كتّاب القصص',dEn:'Story Writers',icon:'chat',bg:'linear-gradient(135deg,#ef3fae,#b3127d)',feats:['Voice Chat','Polls','Wiki']},
 {id:'interest',ar:'مجتمع اهتمامات',en:'Interest Community',dAr:'معجبون وهوايات وشغف',dEn:'Fandoms, Hobbies, Passions',icon:'heart',bg:'linear-gradient(135deg,#69d92e,#2d9e12)',feats:['Voice Chat','Polls','Wiki']},
 {id:'gamer',ar:'مجموعة لاعبين',en:'Gamer Group',dAr:'فرق وبطولات وسيرفرات',dEn:'Guilds, Leagues, Servers',icon:'gamepad',bg:'linear-gradient(135deg,#f5cf3a,#d9a40f)',feats:['Voice Chat','Polls','Wiki']},
 {id:'school',ar:'مجموعة مدرسية',en:'School Group',dAr:'نوادٍ وفرق ومجموعات دراسة',dEn:'Clubs, Teams, Study Groups',icon:'book',bg:'linear-gradient(135deg,#6a6af0,#3d3fc4)',feats:['Voice Chat','Polls','Wiki']},
 {id:'art',ar:'مجتمع فني',en:'Art Community',dAr:'تصوير ورسم وجماليات',dEn:'Photography, Design, Aesthetics',icon:'image',bg:'linear-gradient(135deg,#f59a52,#e06a1e)',feats:['Voice Chat','Polls','Wiki']}];
function openCreateCommunity(){
  if(guardGlobalNavigation())return;
  CC={step:'type',type:null,openType:null,name:'',tagline:'',language:(typeof section!=='undefined'&&section==='en')?'English':(typeof section!=='undefined'&&section==='es')?'Spanish':(typeof section!=='undefined'&&section==='pt')?'Portuguese':(typeof section!=='undefined'&&section==='ru')?'Russian':'Arabic',logo:'',color:'#1d7fd1',privacy:'public'};
  ccRender();
}
function ccSyncPreview(){const n=document.getElementById('ccPvName'),t=document.getElementById('ccPvTag'),l=document.getElementById('ccPvLogo');if(n)n.textContent=CC.name||L('مجتمعي','My community');if(t)t.textContent=CC.tagline||'';if(l&&!CC.logo)l.textContent=(CC.name||'؟').trim().charAt(0)||'؟';}
function ccPreview(){const lang=CC.language==='English'?'English':CC.language==='Spanish'?'Español':CC.language==='Portuguese'?'Português':CC.language==='Russian'?'Русский':'عربي';const priv=CC.privacy==='approval'?L('يتطلب موافقة','Approval'):CC.privacy==='closed'?L('خاص','Private'):L('مفتوح','Open');return `<div class="cc-preview"><span class="pv-logo" id="ccPvLogo">${CC.logo?`<img decoding="async" src="${CC.logo}" alt="">`:esc((CC.name||'؟').trim().charAt(0)||'؟')}</span><span><b id="ccPvName">${esc(CC.name||L('مجتمعي','My community'))}</b><small id="ccPvTag">${esc(CC.tagline||'')}</small><small>${lang} · ${priv}</small></span></div>`;}
function ccHead(title,nextFn,nextOn){
  return `<div class="ccw-head"><button onclick="ccBack()" aria-label="back">‹</button><span>${title}</span>${nextFn?`<button class="next ${nextOn?'on':''}" onclick="${nextOn?nextFn:`toast(L('اكتب اسم المجتمع بحرفين على الأقل','Enter a community name of at least 2 characters'))`}">${L('التالي','Next')}</button>`:'<span style="width:30px"></span>'}</div>`;
}
function ccBack(){
  const order=['type','name','icon','theme','privacy','terms'];
  const i=order.indexOf(CC.step);
  if(i<=0){closeSheet();return;}
  CC.step=order[i-1];ccRender();
}
function ccRender(){
  if(CC.step==='type'){
    openSheet(`<div class="ccw types"><button onclick="closeSheet()" style="background:none;border:0;color:#fff;font-size:calc(26px*var(--fs,1))">‹</button>
    <h1>${L('أنشئ مجتمعك الخاص','Create Your Own Community')}</h1><div class="sub">${L('اختر النوع:','Select the type below:')}</div>
    ${CC_TYPES.map(t=>`<div class="cc-type ${CC.openType===t.id?'open':''}" style="background:${t.bg}" onclick="CC.openType=CC.openType==='${t.id}'?null:'${t.id}';ccRender()">
      <div class="row1"><span class="tic">${icon(t.icon,54)}</span><span><b>${L(t.ar,t.en)}</b><small>${L(t.dAr,t.dEn)}</small></span><span class="chev">${CC.openType===t.id?'⌄':'›'}</span></div>
      <div class="more"><p>${L('جهّز مجتمعك للنقاش والمشاركة وتنظيم فعالياتكم معًا!','Set up a Community to discuss, share, and coordinate together!')}</p>
      <ul>${t.feats.map(f=>`<li>${f}</li>`).join('')}</ul>
      <button class="cc-create" onclick="event.stopPropagation();CC.type='${t.id}';CC.step='name';ccRender()">${L('إنشاء','Create')}</button></div></div>`).join('')}
    </div>`);
  }
  else if(CC.step==='name'){
    const ok=CC.name.trim().length>=2;
    openSheet(`<div class="ccw">${ccHead(L('الإنشاء 1/3','Creation 1/3'),'ccNameNext()',ok)}${ccPreview()}
    <label>${L('سمِّ مجتمعك','Name Your Community')}</label>
    <input type="text" id="ccName" maxlength="30" value="${esc(CC.name)}" oninput="CC.name=this.value;ccSyncPreview();document.getElementById('ccNameCount').textContent=30-this.value.length;ccNameGate()">
    <div class="cc-count" id="ccNameCount">${30-CC.name.length}</div>
    <label>${L('وصف من سطر واحد لمجتمعك','One-liner to describe your Community')}</label>
    <input type="text" id="ccTag" maxlength="80" value="${esc(CC.tagline)}" oninput="CC.tagline=this.value;ccSyncPreview();document.getElementById('ccTagCount').textContent=80-this.value.length">
    <div class="cc-count" id="ccTagCount">${80-CC.tagline.length}</div>
    <div class="cc-lang">${L('لغة المجتمع:','Community language:','Idioma de la comunidad:')}
      <select class="sel" onchange="CC.language=this.value" style="background:#ffffff;color:#14213d;border:0;border-radius:8px;padding:8px 12px;font-weight:700">
        <option value="Arabic" ${CC.language==='Arabic'?'selected':''}>عربي</option>
        <option value="English" ${CC.language==='English'?'selected':''}>English</option>
        <option value="Spanish" ${CC.language==='Spanish'?'selected':''}>Español</option>
        <option value="Portuguese" ${CC.language==='Portuguese'?'selected':''}>Português</option>
        <option value="Russian" ${CC.language==='Russian'?'selected':''}>Русский</option>
      </select></div>
    </div>`);
  }
  else if(CC.step==='icon'){
    openSheet(`<div class="ccw">${ccHead(L('الإنشاء 2/3','Creation 2/3'),'CC.step=\'theme\';ccRender()',true)}
    <div class="cc-iconbox" onclick="ccIconMenu()">${CC.logo?`<img decoding="async" src="${CC.logo}" alt="">`:icon('image',70)}</div>
    <div class="cc-center">${L('أضف أيقونة مجتمعك','Add Your Community Icon')}</div>
    <div id="ccIconActions"></div></div>`);
  }
  else if(CC.step==='theme'){
    openSheet(`<div class="ccw" id="ccThemeWrap">${ccHead(L('الإنشاء 3/3','Creation 3/3'),'CC.step=\'privacy\';ccRender()',true)}
    <div class="cc-theme-icon">${CC.logo?`<img decoding="async" src="${CC.logo}" alt="">`:icon('image',60)}</div>
    <div class="cc-center"><b>${esc(CC.name)}</b><br><small>${esc(CC.tagline)}</small></div>
    <h2 class="cc-center" style="margin:44px 0 30px">${L('اختر لون ثيم مجتمعك','Choose your theme color')}</h2>
    <input type="range" class="cc-hue" min="0" max="360" value="${ccHue(CC.color)}" oninput="ccSetColor(this.value)">
    <div class="cc-swatches">${['#ff5c9d','#7c5cff','#1d7fd1','#0f9d76','#e08a1e'].map(c=>`<button style="background:${c}" class="${CC.color===c?'sel':''}" onclick="ccPickColor('${c}')" aria-label="${c}"></button>`).join('')}</div>
    <label>${L('كود اللون','Color code','Código de color')}</label>
    <div class="cc-hexrow"><span class="sw" id="ccHexSw" style="background:${CC.color}"></span><input type="text" id="ccHex" value="${CC.color}" maxlength="7" oninput="ccHexInput(this.value)"></div>
    </div>`);
  }
  else if(CC.step==='privacy'){
    const opts=[['public',L('مفتوح','Open'),L('أي أحد يقدر ينضم!','Anyone can join!'),true],
      ['approval',L('يتطلب موافقة','Approval Required'),L('يحتاج المستخدمون موافقتك للانضمام.','Users need your approval in order to join.'),false],
      ['closed',L('خاص','Private'),L('الانضمام بالدعوات التي ترسلها فقط.','Users can only join via invitations you send out.'),false]];
    openSheet(`<div class="ccw">${ccHead(L('الخصوصية','Privacy'),'CC.step=\'terms\';ccRender()',true)}${ccPreview()}
    <h1 style="font-size:calc(29px*var(--fs,1))">${L('أكّد خصوصية مجتمعك','Confirm Your Community\'s Privacy')}</h1>
    ${opts.map(o=>`<div class="cc-priv ${CC.privacy===o[0]?'sel':''}" onclick="CC.privacy='${o[0]}';ccRender()">
      ${o[3]?`<span class="tag">${L('الافتراضي','Default')}</span><br>`:''}
      ${CC.privacy===o[0]?'<span class="tick">✓</span>':''}<b>${o[1]}</b><p>${o[2]}</p></div>`).join('')}
    </div>`);
  }
  else if(CC.step==='terms'){
    const ar=CC.language==='Arabic';
    openSheet(`<div class="ccw">${ccHead(L('الشروط والاتفاق','Terms and Agreement'),'',false)}
    <ol class="cc-terms">
    <li>${L('بإنشاء هذا المجتمع توافق على شروط Saudimino وإرشاداته، وتتحمل بصفتك قائده مسؤولية متابعة أعضائه ومحتواهم وتصرفاتهم بما يوافق هذه الشروط.','By creating this Community you agree to Saudimino\'s terms and guidelines, and as its leader you are responsible for your members, their content, and their actions under them.')}</li>
    <li>${L('عند تكرار المخالفات أو البلاغات قد نزيلك من قيادة المجتمع، ولا يعفيك كونك المنشئ من القواعد؛ فقد يُحظر حسابك من المنصة.','Repeated violations or complaints may lead to removal from leadership, and being the creator does not exempt you from the rules; your account may be banned from the platform.')}</li>
    <li>${L('احترم حقوق أصحاب المحتوى ولا تنشر ما ينتهك ملكيتهم الفكرية، ونحتفظ بحق إزالة المحتوى أو المجتمعات المخالفة وتعطيل حسابات المكررين.','Respect content owners\' rights and do not post material that infringes intellectual property; we may remove infringing content or communities and disable repeat offenders\' accounts.')}</li>
    <li>${L('إذا أدرجت مجتمعك للعرض العام فأنت مسؤول عن إبقاء فريق قيادة نشط، ونحتفظ بحق إزالة أو استبدال قادة المجتمعات المدرجة.','If you list your Community publicly you are responsible for keeping an active leadership team, and we may remove or replace leaders of listed communities.')}</li>
    </ol><div class="err" id="ccErr"></div>
    <button class="cc-agree" id="ccGo" onclick="ccSubmit()">${L('أوافق وأنشئ','Agree & Create')}</button></div>`);
  }
}
function ccNameGate(){const b=document.querySelector('.ccw-head .next');if(b){const ok=CC.name.trim().length>=2;b.classList.toggle('on',ok);b.onclick=ok?ccNameNext:()=>toast(L('اكتب اسم المجتمع بحرفين على الأقل','Enter a community name of at least 2 characters'));}}
function ccNameNext(){if(CC.name.trim().length<2)return;CC.step='icon';ccRender();}
function ccIconMenu(){
  document.getElementById('ccIconActions').innerHTML=`<div class="cc-actions">
   <button onclick="document.getElementById('ccCam').click()">${L('الكاميرا','Camera')}</button>
   <button onclick="openPixabayPicker(img=>{CC.logo=img;ccRender();},()=>ccRender())">${L('بحث صور مجانية','Search free images','Buscar imágenes gratis')}</button>
   <button onclick="ccGif()">${L('بحث GIF عبر الإنترنت','Search GIFs Online')}</button>
   <button onclick="document.getElementById('ccGal').click()">${L('المعرض','Gallery')}</button></div>
   <div class="cc-actions"><button class="cancel" onclick="ccRender()">${L('إلغاء','Cancel')}</button></div>
   <input type="file" accept="image/*" capture="environment" class="hidden" id="ccCam" onchange="ccPick(this)">
   <input type="file" accept="image/*" class="hidden" id="ccGal" onchange="ccPick(this)">`;
}
async function ccPick(inp){if(inp.files[0]){CC.logo=await fileToDataUrl(inp.files[0],1600);ccRender();}}
function ccGif(){
  const url=prompt(L('الصق رابط GIF مباشر (https)','Paste a direct GIF link (https)'));
  if(url&&/^https:\/\//.test(url.trim())){CC.logo=url.trim();ccRender();}
  else if(url)toast(L('الرابط لازم يبدأ بـ https','Link must start with https'));
}
function ccHue(hex){const n=parseInt(hex.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx===mn)return 0;let h=mx===r?(g-b)/(mx-mn)%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;return Math.round(h*60<0?h*60+360:h*60);}
function ccSetColor(h){CC.color=`hsl(${h},75%,45%)`;const c=document.createElement('canvas').getContext('2d');c.fillStyle=CC.color;CC.color=c.fillStyle;ccSyncColor();}
function ccPickColor(c){CC.color=c;ccRender();}
function ccHexInput(v){v=v.trim();if(v&&v[0]!=='#')v='#'+v;if(/^#[0-9a-fA-F]{6}$/.test(v)){CC.color=v;ccSyncColor();}}
function ccSyncColor(){const sw=document.getElementById('ccHexSw'),hx=document.getElementById('ccHex');if(sw)sw.style.background=CC.color;if(hx&&hx.value!==CC.color)hx.value=CC.color;}
async function ccSubmit(){
  const btn=document.getElementById('ccGo');btn.disabled=true;
  try{
    const t=CC_TYPES.find(x=>x.id===CC.type);
    let color=CC.color;
    if(color.startsWith('hsl')){const c=document.createElement('canvas').getContext('2d');c.fillStyle=color;color=c.fillStyle;}
    const d=await post('/api/communities',{name:CC.name.trim(),tagline:CC.tagline.trim(),description:CC.tagline.trim(),icon:'svg:chat',color,category:t?t.en:'عام',language:CC.language,privacy:CC.privacy,logo:CC.logo,cover:''});
    closeSheet();openCommunity(d.community.id);
  }catch(e){btn.disabled=false;const el=document.getElementById('ccErr');if(el)el.textContent=e.message;toast(e.message);}
}

window.__createCommChunk={openCreateCommunity};
