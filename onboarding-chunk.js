/* onboarding chunk: lazy-loaded by app.js on first use. */
function maybeShowWelcomeGift(){
  if(profileSetupNeeded()){setTimeout(maybeShowWelcomeGift,800);return;}
  if(!me||me.emailVerified===false||!me.welcomeGiftPending||welcomeGiftShowing||document.getElementById('welcomeGift'))return;
  if(document.getElementById('splash')||document.documentElement.classList.contains('app-updating')){
    setTimeout(maybeShowWelcomeGift,500);return;
  }
  welcomeGiftShowing=true;
  const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ov=document.createElement('div');
  ov.className='welcome-gift';ov.id='welcomeGift';
  ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label',L('هدية ترحيبية 67 ريالًا','Welcome gift of 67 riyals'));
  ov.innerHTML=`<div class="wg-card">
    <div class="wg-title">${L('أهلًا بك معنا','Welcome aboard')}</div>
    <div class="wg-sub">${L('حصلت على هدية ترحيبية','You received a welcome gift')}</div>
    <div class="wg-coin-wrap"><img decoding="async" class="wg-coin" src="${RIYAL_COIN}" alt=""><span class="wg-shine"></span></div>
    <div class="wg-amount">+<span class="wg-count">0</span> ${L('ريال','riyals')}</div>
    <div class="wg-note">${L('تُضاف إلى محفظتك عند الاستلام','Added to your wallet when you claim it')}</div>
    <button type="button" class="wg-claim">${L('استلام الهدية','Claim gift')}</button>
  </div>`;
  document.body.appendChild(ov);
  const wrap=ov.querySelector('.wg-coin-wrap');
  if(!reduced)for(let i=0;i<14;i++){
    const sp=document.createElement('i');sp.className='wg-spark';
    const a=(i/14)*Math.PI*2,r=76+Math.random()*14;
    sp.style.left=(84+Math.cos(a)*r)+'px';sp.style.top=(84+Math.sin(a)*r)+'px';
    sp.style.animationDelay=(Math.random()*1.4)+'s';wrap.appendChild(sp);
  }
  const count=ov.querySelector('.wg-count');
  if(reduced)count.textContent='67';
  else{
    const t0=performance.now();
    const tick=t=>{const k=Math.min(1,(t-t0)/950);count.textContent=String(Math.round(67*(1-Math.pow(1-k,3))));if(k<1&&ov.isConnected)requestAnimationFrame(tick);};
    requestAnimationFrame(tick);
  }
  const btn=ov.querySelector('.wg-claim');
  btn.focus();
  btn.onclick=async ev=>{
    if(btn.disabled)return;
    btn.disabled=true;
    const rect=btn.getBoundingClientRect(),rip=document.createElement('span');
    rip.className='wg-ripple';
    rip.style.left=((ev.clientX||rect.left+rect.width/2)-rect.left)+'px';
    rip.style.top=((ev.clientY||rect.top+rect.height/2)-rect.top)+'px';
    btn.appendChild(rip);setTimeout(()=>rip.remove(),700);
    let already=false;
    try{
      const d=await post('/api/wallet/welcome-gift/claim',{});
      if(me){me.coins=d.coins;me.welcomeGiftPending=false;}
      if(boot&&boot.user){boot.user.coins=d.coins;boot.user.welcomeGiftPending=false;}
    }catch(e){
      if(e.data&&e.data.welcomeGiftPending===false){
        already=true;
        if(me){if(typeof e.data.coins==='number')me.coins=e.data.coins;me.welcomeGiftPending=false;}
        if(boot&&boot.user)boot.user.welcomeGiftPending=false;
      }else{
        btn.disabled=false;toast(e.message);return;
      }
    }
    btn.classList.add('claimed');
    btn.textContent=L('تم الاستلام ✓','Claimed ✓');
    ov.querySelector('.wg-note').textContent=L('أُضيفت إلى محفظتك','Added to your wallet');
    count.textContent='67';
    if(!already){
      try{navigator.vibrate&&navigator.vibrate(35);}catch(e){}
      if(!reduced){
        const colors=['#f5c542','#ffe9a8','#22c55e','#7c3aed','#38bdf8','#fff'];
        for(let i=0;i<38;i++){
          const cf=document.createElement('i');cf.className='wg-confetti';
          const w=5+Math.random()*6;
          cf.style.left=(Math.random()*100)+'%';cf.style.width=w+'px';cf.style.height=(w*1.7)+'px';
          cf.style.background=colors[i%colors.length];cf.style.borderRadius='2px';
          cf.style.animationDuration=(1.5+Math.random()*1.3)+'s';
          cf.style.animationDelay=(Math.random()*.35)+'s';
          ov.appendChild(cf);
        }
      }
    }
    setTimeout(()=>{ov.remove();welcomeGiftShowing=false;if(me&&me.interestsPending)setTimeout(maybeShowNewStart,350);},already?900:1700);
  };
}
function showProfileSetup(){
  if(profileSetupShowing||document.getElementById('profileSetup'))return;
  profileSetupShowing=true;
  const gp=(me&&me.globalProfile)||{};
  const draft={avatar:'',cover:gp.cover||'',username:(me.username||'').replace(/^@/,''),saving:false};
  const ov=document.createElement('div');
  ov.className='ps-root';ov.id='profileSetup';
  ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label',L('إنشاء البروفايل العالمي','Create your global profile','Crea tu perfil global'));
  function render(){
    ov.innerHTML=`<div class="ps-wrap">
      <div class="ps-title">${L('أنشئ بروفايلك العالمي','Create your global profile','Crea tu perfil global')}</div>
      <div class="ps-sub">${L('صورة شخصية ويوزر إجباريان — الخلفية اختيارية.','Add a profile picture to continue — everything else is optional and can be edited later.','Añade una foto de perfil para continuar; lo demás es opcional.')}</div>
      <div class="ps-cover" ${draft.cover?`style="background-image:url(${esc(draft.cover)})"`:''}>
        <label class="ps-cover-btn">${L('خلفية (اختياري)','Cover (optional)','Portada (opcional)')}<input type="file" accept="image/*" class="hidden" id="psCoverFile"></label>
      </div>
      <div class="ps-ava-wrap">
        <label class="ps-ava" id="psAvaBtn" title="${L('اختر صورة الملف الشخصي','Choose a profile picture','Elige una foto de perfil')}">
          ${draft.avatar?`<img decoding="async" src="${esc(draft.avatar)}" alt="">`:icon('camera',40)}
          <input type="file" accept="image/*" class="hidden" id="psAvaFile">
        </label>
        <div class="ps-ava-label">${L('صورة الملف الشخصي','Profile picture','Foto de perfil')} <span class="ps-req">${L('(إجباري)','(required)','(obligatoria)')}</span></div>
      </div>
      <div class="ps-field"><label for="psUsername">${L('اليوزر','Username','Usuario')} <span class="ps-req">${L('(إجباري)','(required)','(obligatorio)')}</span></label>
        <input id="psUsername" maxlength="24" dir="ltr" autocomplete="off" placeholder="@username" value="${esc(draft.username)}"></div>
      <button type="button" class="ps-save" id="psSave" ${draft.saving?'disabled':''}>${draft.saving?L('جارٍ الحفظ…','Saving…','Guardando…'):L('حفظ ومتابعة','Save and continue','Guardar y continuar')}</button>
      <div class="ps-err" id="psErr" role="alert"></div>
    </div>`;
    const sync=()=>{const n=ov.querySelector('#psUsername');if(n)draft.username=n.value;};
    ov.querySelector('#psAvaFile').onchange=async e=>{
      const f=e.target.files&&e.target.files[0];if(!f)return;sync();
      try{draft.avatar=await avatarFileToDataUrl(f);render();}
      catch(_){const er=ov.querySelector('#psErr');if(er)er.textContent=L('تعذر قراءة الصورة — جرّب صورة ثانية','Could not read that image — try another');}};
    ov.querySelector('#psCoverFile').onchange=async e=>{
      const f=e.target.files&&e.target.files[0];if(!f)return;sync();
      try{draft.cover=await fileToDataUrl(f,1600);render();}
      catch(_){const er=ov.querySelector('#psErr');if(er)er.textContent=L('تعذر قراءة الصورة — جرّب صورة ثانية','Could not read that image — try another');}};
    ov.querySelector('#psSave').onclick=async()=>{
      if(draft.saving)return;sync();
      const err=ov.querySelector('#psErr');
      if(!draft.avatar){
        if(err)err.textContent=L('لازم تحط صورة ملف شخصي أولًا عشان تكمل','You need a profile picture first to continue','Necesitas una foto de perfil para continuar');
        const btn=ov.querySelector('#psAvaBtn');
        if(btn){btn.classList.remove('err');void btn.offsetWidth;btn.classList.add('err');btn.scrollIntoView({behavior:'smooth',block:'center'});}
        toast(L('حط صورة ملف شخصي أولًا','Add a profile picture first','Añade una foto de perfil primero'));
        return;
      }
      draft.saving=true;render();
      try{
        const un=(draft.username||'').trim().replace(/^@+/,'').toLowerCase();
        if(!/^[a-z0-9_]{3,24}$/.test(un)){draft.saving=false;render();const er=ov.querySelector('#psErr');if(er)er.textContent=L('اليوزر إجباري: 3-24 حرفًا إنجليزيًا صغيرًا أو رقمًا أو _','Username required: 3-24 lowercase letters, numbers or _');return;}
        const r=await post('/api/profile',{username:un,cover:draft.cover||'',avatar:draft.avatar});
        if(r.user)me={...me,...r.user};
        if(r.globalProfile)me.globalProfile=r.globalProfile;
        if(me.profileSetupPending||!((me.globalProfile&&me.globalProfile.avatar)||me.avatar))
          throw new Error(L('ما انحفظت الصورة — جرّب مرة ثانية','The picture was not saved — try again','La foto no se guardó; inténtalo de nuevo'));
        profileSetupShowing=false;ov.remove();
        window.removeEventListener('popstate',trap,true);
        toast(L('انحفظ بروفايلك، أهلًا بك','Profile saved — welcome','Perfil guardado, bienvenido'));
        const back=profileSetupReturn;profileSetupReturn='';
        if(back){try{history.replaceState(null,'',back);}catch(_){}
          if(await openDeepLinkFromHash(true).catch(()=>false))return;}
        render().catch(()=>{});
        if(me.welcomeGiftPending)setTimeout(maybeShowWelcomeGift,450);
        if(me.interestsPending)setTimeout(maybeShowNewStart,600);
        if(me.assistantPending)setTimeout(maybeShowAssistant,650);
      }catch(e){
        draft.saving=false;render();
        const er=ov.querySelector('#psErr');
        if(er)er.textContent=(e&&e.message)||L('تعذر الحفظ — جرّب مرة ثانية','Could not save — try again');
      }
    };
  }
  /* Back button cannot pass the page either. */
  try{history.pushState({profileSetup:1},'',location.href);}catch(_){}
  const trap=()=>{if(!profileSetupShowing)return;
    try{history.pushState({profileSetup:1},'',location.href);}catch(_){}
    toast(L('حط صورة ملف شخصي أولًا عشان تكمل','Add a profile picture first to continue','Añade una foto de perfil para continuar'));};
  if(window.__profileSetupTrap)window.removeEventListener('popstate',window.__profileSetupTrap,true);
  window.__profileSetupTrap=trap;window.addEventListener('popstate',trap,true);
  render();
  document.body.appendChild(ov);
}

function showNewStart(replay=false){
  if(newStartShowing||document.getElementById('newStart'))return;
  newStartShowing=true;
  const selected=new Set(replay?[]:(me&&Array.isArray(me.interests)?me.interests:[]));
  const joinedNow=new Set();
  const ov=document.createElement('div');
  ov.className='new-start';ov.id='newStart';
  ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label',L('بداية العضو الجديد','New member start','Inicio de miembro nuevo'));
  ov.innerHTML=`<div class="ns-wrap">
    <div class="ns-top"><span class="ns-kicker">${L('بداية العضو الجديد','New member start','Inicio de miembro nuevo')}</span>
      <button type="button" class="ns-skip">${L('تخطي','Skip','Saltar')}</button></div>
    <div class="ns-title">${L('وش تحب؟','What do you like?','¿Qué te gusta?')}</div>
    <div class="ns-sub">${L('اختر اهتماماتك ونقترح لك مجتمعات تناسبك','Pick your interests and we will suggest communities for you','Elige tus intereses y te sugeriremos comunidades')}</div>
    <div class="ns-grid">${NEW_START_INTERESTS.map(x=>`
      <button type="button" class="ns-tile${selected.has(x.id)?' sel':''}" data-interest="${x.id}" aria-pressed="${selected.has(x.id)}">
        <span class="ns-check">${icon('check',13)}</span>
        <span class="ns-ic" style="background:${x.bg}">${icon(x.icon,24)}</span>
        <b>${L(x.ar,x.en,x.es)}</b>
      </button>`).join('')}</div>
    <div class="ns-sec">${L('مجتمعات مقترحة لك','Suggested communities for you','Comunidades sugeridas para ti')}</div>
    <div class="ns-list"></div>
    <button type="button" class="ns-continue">${L('كمّل','Continue','Continuar')}</button>
  </div>`;
  document.body.appendChild(ov);
  const listEl=ov.querySelector('.ns-list');
  function suggestions(){
    const comms=((boot&&boot.communities)||[]).filter(c=>c&&!c.archived&&!c.joined&&!joinedNow.has(c.id)
      &&(c.privacy==='public'||!c.privacy)&&c.listing!=='unlisted'&&c.listing!=='rejected');
    const score=c=>{
      const hay=((c.name||'')+' '+(c.tagline||'')+' '+(c.category||'')+' '+((c.topics||[]).join(' '))).toLowerCase();
      let s=0;
      NEW_START_INTERESTS.forEach(x=>{if(selected.has(x.id)&&x.kw.some(k=>hay.includes(k.toLowerCase())))s+=100;});
      if(c.official)s+=selected.size?5:40;
      s+=Math.min(30,(c.members||0)*0.1)+Math.min(20,(c.online||0)*2);
      return s;
    };
    return comms.map(c=>[score(c),c]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1]);
  }
  function renderList(){
    const rows=suggestions();
    /* Keep just-joined rows visible with their joined state. */
    const joinedRows=((boot&&boot.communities)||[]).filter(c=>joinedNow.has(c.id));
    const all=[...joinedRows,...rows.filter(c=>!joinedNow.has(c.id))].slice(0,3);
    listEl.innerHTML=all.length?all.map(c=>{
      const joined=joinedNow.has(c.id);
      return `<div class="ns-row">
        ${c.official||c.logo?commIcon(c,46):`<span class="ns-logo" style="background:${esc(c.color||'#7c3aed')}">${commIconInner(c,46)}</span>`}
        <span class="ns-meta"><b>${esc(commDisplayName(c))}</b><small>${c.members||0} ${L('عضو','members','miembros')}${c.online?` • ${c.online} ${L('متصل الآن','online now','en línea')}`:''}</small></span>
        <button type="button" class="ns-join${joined?' joined':''}" data-join="${c.id}" ${joined?'disabled':''}>${joined?L('انضممت ✓','Joined ✓','Unido ✓'):L('انضم','Join','Unirse')}</button>
      </div>`;}).join('')
      :`<div class="ns-empty">${L('ما فيه مجتمعات مقترحة بعد في قسمك — كمّل واكتشف بنفسك، أو أنشئ مجتمعك.','No suggested communities in your section yet — continue and explore, or create your own.','Aún no hay comunidades sugeridas en tu sección: continúa y explora, o crea la tuya.')}</div>`;
    listEl.querySelectorAll('[data-join]').forEach(btn=>{
      btn.onclick=async()=>{
        if(btn.disabled)return;
        btn.disabled=true;btn.textContent=L('جارٍ الانضمام…','Joining…','Uniéndote…');
        try{
          const d=await post(`/api/communities/${btn.dataset.join}/join`,{invitedBy:new URLSearchParams(location.search).get('by')||localStorage.getItem('rk-invited-by')||''});
          if(d.pending){
            btn.textContent=L('بانتظار الموافقة','Pending approval','Pendiente');
            toast(L('انرسل طلب انضمامك، بانتظار موافقة القائد','Your join request was sent, waiting for leader approval','Tu solicitud fue enviada, esperando aprobación'));
            return;
          }
          joinedNow.add(+btn.dataset.join);
          const c=((boot&&boot.communities)||[]).find(x=>x.id===+btn.dataset.join);
          if(c)c.joined=true;
          try{navigator.vibrate&&navigator.vibrate(25);}catch(e){}
          renderList();
          refreshBoot().catch(()=>{});
        }catch(e){btn.disabled=false;btn.textContent=L('انضم','Join','Unirse');toast(e.message);}
      };
    });
  }
  ov.querySelectorAll('.ns-tile').forEach(tile=>{
    tile.onclick=()=>{
      const id=tile.dataset.interest;
      if(selected.has(id))selected.delete(id);else selected.add(id);
      tile.classList.toggle('sel',selected.has(id));
      tile.setAttribute('aria-pressed',String(selected.has(id)));
      renderList();
    };
  });
  let finishing=false;
  async function finish(){
    if(finishing)return;finishing=true;
    const btn=ov.querySelector('.ns-continue');btn.disabled=true;
    if(!replay){
      try{
        const d=await post('/api/onboarding/interests',{interests:[...selected]});
        if(me){me.interests=d.interests;me.interestsPending=false;}
        if(boot&&boot.user){boot.user.interests=d.interests;boot.user.interestsPending=false;}
      }catch(e){finishing=false;btn.disabled=false;toast(e.message);return;}
    }
    ov.remove();newStartShowing=false;
    if(joinedNow.size)render().catch(()=>{});
    if(!replay&&me&&me.assistantPending)setTimeout(maybeShowAssistant,450);
  }
  ov.querySelector('.ns-continue').onclick=finish;
  ov.querySelector('.ns-skip').onclick=()=>{selected.clear();finish();};
  renderList();
}
function showAssistant(replay=false){
  assistantShowing=true;
  const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const steps=[
    {title:L('هلا، أنا مساعدك','Hi, I am your assistant'),
     sub:L('أعرفك على تطبيقنا بخطوات سريعة وخفيفة','A quick, light tour of our app'),
     btn:L('يلا نبدأ','Let’s start')},
    {title:L('أول شي اكتشف','First, explore'),
     sub:L('هنا تلقى المجتمعات والبانرات والمقترحة لك','Here you find communities, banners and suggestions for you'),
     btn:L('التالي','Next'),target:'#homeBanner'},
    {title:L('انضم ودردش','Join and chat'),
     sub:L('ادخل مجتمعك، سجّل حضورك وكلّم أهلك وناسك','Enter your community, check in and talk to your people'),
     btn:L('التالي','Next'),target:'[data-assistant="suggested"]'},
    {title:L('خانة المجتمعات','Communities tab'),
     sub:L('فيها بتلقى المجتمعات اللي انضميت لها، وتدخلها بسرعة بأي وقت','There you find the communities you joined, and enter them quickly anytime'),
     btn:L('التالي','Next'),go:'communities',target:'.comm-grid'},
    {title:L('المتجر','The store'),
     sub:L('فيه إطارات وفقاعات وتأثيرات للأسماء تزين فيها بروفايلك وشاتك','Frames, bubbles and name effects to decorate your profile and chat'),
     btn:L('التالي','Next'),go:'store',target:'.store-grid2,.store-grid,.store-items'},
    {title:L('خانة الألعاب','Games tab'),
     sub:L('بإمكانك تلعب وتستمتع مع الأعضاء بألعاب خفيفة','Play and have fun with members in light games'),
     btn:L('التالي','Next'),go:'games',target:'.tabs'},
    {title:L('زر تغيير الثيم','Theme button'),
     sub:L('ذي الثيمات مصغّرة قدامك — اختر اللي يعجبك وبيتغيّر التطبيق كامل على ذوقك، وزر لوحة الألوان فوق يفتحها لك بأي وقت','Here are the themes, mini — pick one and the whole app changes to your taste; the palette button up top opens them anytime'),
     btn:L('التالي','Next'),go:'discover',themes:true,target:'button[onclick="openThemePicker()"]'},
    {title:L('ولك هدية بعد','And a gift for you'),
     sub:L('لك 100 ريال + ال67 اللي استلمتها أصلًا، وهذا رصيدك فوق بالمتجر','You have 100 riyals + the 67 you already received, and this is your balance up here in the store'),
     btn:L('ابدأ التسوق','Start shopping'),coin:true,go:'store',target:'.store-balance'}
  ];
  let step=0,busy=false;
  const ov=document.createElement('div');
  ov.className='assistant-guide';ov.id='assistantGuide';
  ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label',L('مساعد بداية التطبيق','App starter assistant'));
  ov.innerHTML=`<div class="ag-sheet">
    <div class="ag-handle"></div>
    <div class="ag-top"><span class="ag-dots">${steps.map(()=>'<i></i>').join('')}</span>
      <button type="button" class="ag-skip">${L('تخطي','Skip')}</button></div>
    <div class="ag-main">
      <div class="ag-text"><div class="ag-title"></div><div class="ag-sub"></div>
        <img decoding="async" class="ag-coin" src="${RIYAL_COIN}" alt="" style="display:none"></div>
      <svg class="ag-ball" viewBox="0 0 120 120" aria-hidden="true">
        <defs><radialGradient id="agBall" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stop-color="#7dd3fc"/><stop offset="55%" stop-color="#2563eb"/><stop offset="100%" stop-color="#1e3a8a"/>
        </radialGradient></defs>
        <ellipse cx="60" cy="109" rx="30" ry="6" fill="#000" opacity=".35"/>
        <path d="M28 78 Q16 86 18 96" stroke="#38bdf8" stroke-width="9" stroke-linecap="round" fill="none"/>
        <circle cx="18" cy="98" r="7" fill="#7dd3fc"/>
        <g class="ag-arm"><path d="M90 54 Q103 44 102 32" stroke="#38bdf8" stroke-width="9" stroke-linecap="round" fill="none"/>
        <circle cx="102" cy="29" r="8" fill="#7dd3fc"/></g>
        <circle cx="60" cy="62" r="42" fill="url(#agBall)" stroke="#93c5fd" stroke-width="1.5"/>
        <ellipse cx="45" cy="40" rx="14" ry="9" fill="#fff" opacity=".35" transform="rotate(-20 45 40)"/>
        <text x="60" y="40" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">${identityRuckus()?'R':'S'}</text>
        <g class="ag-eye"><circle cx="47" cy="62" r="4.5" fill="#0b1026"/><circle cx="48.5" cy="60.5" r="1.4" fill="#fff"/></g>
        <g class="ag-eye"><circle cx="73" cy="62" r="4.5" fill="#0b1026"/><circle cx="74.5" cy="60.5" r="1.4" fill="#fff"/></g>
        <ellipse cx="38" cy="74" rx="6" ry="4" fill="#f9a8d4" opacity=".9"/>
        <ellipse cx="82" cy="74" rx="6" ry="4" fill="#f9a8d4" opacity=".9"/>
        <path d="M50 76 Q60 84 70 76" stroke="#0b1026" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text class="ag-sparkle" x="8" y="34" font-size="16" font-weight="900" fill="#facc15">+</text>
        <text class="ag-sparkle" x="100" y="66" font-size="14" font-weight="900" fill="#facc15">+</text>
      </svg>
    </div>
    <div class="ag-themes" aria-label="${L('الثيمات','Themes','Temas')}"></div>
    <button type="button" class="ag-next"></button>
  </div>`;
  document.body.appendChild(ov);
  const ring=document.createElement('div');
  ring.className='assistant-ring';ring.style.display='none';
  document.body.appendChild(ring);
  const titleEl=ov.querySelector('.ag-title'),subEl=ov.querySelector('.ag-sub'),
    coinEl=ov.querySelector('.ag-coin'),nextBtn=ov.querySelector('.ag-next'),
    themesEl=ov.querySelector('.ag-themes'),
    dots=[...ov.querySelectorAll('.ag-dots i')];
  function renderMiniThemes(){
    themesEl.innerHTML=themeCardsHtml(effectiveAppTheme(),'assistantThemePick');
  }
  function onAssistantThemePick(e){
    if(!ov.isConnected||!steps[step].themes)return;
    pickAppTheme(e.detail,()=>{if(ov.isConnected&&steps[step].themes)renderMiniThemes();});
  }
  document.addEventListener('assistant-theme-pick',onAssistantThemePick);
  function placeRing(el){
    if(!el){ring.style.display='none';ov.classList.add('ag-dim');return;}
    const r=el.getBoundingClientRect(),pad=5;
    if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth){ring.style.display='none';ov.classList.add('ag-dim');return;}
    ov.classList.remove('ag-dim');
    ring.style.display='block';
    ring.style.left=(r.left-pad)+'px';ring.style.top=(r.top-pad)+'px';
    ring.style.width=(r.width+pad*2)+'px';ring.style.height=(r.height+pad*2)+'px';
    const br=parseFloat(getComputedStyle(el).borderTopLeftRadius)||0;
    ring.style.borderRadius=Math.min(999,br+pad)+'px';
  }
  let trackToken=-1;
  function trackTarget(cur){
    trackToken=cur;
    const loop=()=>{
      if(!ov.isConnected||step!==cur||trackToken!==cur)return;
      const st=steps[step];
      if(!st.target)return;
      const el=document.querySelector(st.target);
      if(el){
        if(!el.classList.contains('assistant-target')){
          document.querySelectorAll('.assistant-target').forEach(x=>x.classList.remove('assistant-target'));
          el.classList.add('assistant-target');
        }
        placeRing(el);
      }else{ring.style.display='none';ov.classList.add('ag-dim');}
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  async function update(){
    const st=steps[step],cur=step;
    titleEl.textContent=st.title;subEl.textContent=st.sub;nextBtn.textContent=st.btn;
    try{const AC=window.AudioContext||window.webkitAudioContext;if(AC){const ac=new AC(),o=ac.createOscillator(),g=ac.createGain();o.frequency.value=520+step*90;o.type='sine';g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.25);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.25);}}catch(e){}
    coinEl.style.display=st.coin?'block':'none';
    themesEl.classList.toggle('on',!!st.themes);
    if(st.themes)renderMiniThemes();else themesEl.innerHTML='';
    dots.forEach((d,i)=>d.classList.toggle('on',i===step));
    ring.style.display='none';
    document.querySelectorAll('.assistant-target').forEach(x=>x.classList.remove('assistant-target'));
    /* Dim everything right away; placeRing lifts the full dim only
       once the bright ring is actually on the target, so a step
       never shows the page undimmed with no highlight. */
    ov.classList.add('ag-dim');
    trackTarget(cur);
    if(st.go&&tab!==st.go){
      tab=st.go;if(st.go==='store')storeCid=null;
      try{await ({discover:renderDiscover,communities:renderCommunities,games:renderGames,store:()=>renderStore(null)}[st.go]||renderDiscover)();}catch(e){}
      if(!ov.isConnected||step!==cur)return;
    }
    const el=st.target?document.querySelector(st.target):null;
    if(st.target&&!el)ov.classList.add('ag-dim');
    if(el)el.classList.add('assistant-target');
    if(el){
      const r=el.getBoundingClientRect();
      if(st.go==='store')window.scrollTo({top:0,behavior:'auto'});
      else window.scrollTo({top:Math.max(0,r.top+window.scrollY-92),behavior:reduced?'auto':'smooth'});
      placeRing(el);
    }else if(step===0){
      window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});
    }
  }
  /* The page must not move under the guide: a fixed ring over a
     scrolled page looks like it highlights the wrong thing. Lock
     user scrolling (touch, wheel, keys, pinch) for the whole tour;
     only the guide's own programmatic scrollTo moves the page, and
     the ring re-places itself on any scroll just in case. */
  document.documentElement.classList.add('assistant-lock');
  const sheetEl=ov.querySelector('.ag-sheet');
  function blockScroll(e){
    if(e.target&&e.target.closest&&e.target.closest('.ag-themes')
      &&themesEl.scrollHeight>themesEl.clientHeight+2)return;
    if(e.target&&e.target.closest&&e.target.closest('.ag-sheet')
      &&sheetEl.scrollHeight>sheetEl.clientHeight+2)return;
    if(e.cancelable)e.preventDefault();
  }
  document.addEventListener('touchmove',blockScroll,{passive:false,capture:true});
  document.addEventListener('wheel',blockScroll,{passive:false,capture:true});
  document.addEventListener('gesturestart',blockScroll,{passive:false,capture:true});
  let ringRaf=0;
  function onScroll(){
    if(ringRaf)return;
    ringRaf=requestAnimationFrame(()=>{
      ringRaf=0;
      const st=steps[step];
      if(st&&st.target&&ring.style.display!=='none')placeRing(document.querySelector(st.target));
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true,capture:true});
  function finish(){
    trackToken=-1;
    /* A developer replay (from developer settings) is just a trial:
       it must not consume the new-account flag or the seen key, so
       the owner can run it again any time and new members are
       unaffected. */
    if(!replay){
      try{localStorage.setItem(assistantSeenKey(),'1');}catch(e){}
      if(me)me.assistantPending=false;
      if(boot&&boot.user)boot.user.assistantPending=false;
      post('/api/assistant/complete',{}).catch(()=>{});
    }
    document.documentElement.classList.remove('assistant-lock');
    document.removeEventListener('touchmove',blockScroll,{capture:true});
    document.removeEventListener('wheel',blockScroll,{capture:true});
    document.removeEventListener('gesturestart',blockScroll,{capture:true});
    window.removeEventListener('scroll',onScroll,{capture:true});
    document.removeEventListener('keydown',onKey);
    document.removeEventListener('assistant-theme-pick',onAssistantThemePick);
    window.removeEventListener('resize',onResize);
    document.querySelectorAll('.assistant-target').forEach(x=>x.classList.remove('assistant-target'));
    ring.remove();ov.remove();assistantShowing=false;
  }
  function onKey(e){
    if(e.key==='Escape'){finish();return;}
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','End'].includes(e.key))e.preventDefault();
  }
  function onResize(){const st=steps[step];if(st.target)placeRing(document.querySelector(st.target));}
  document.addEventListener('keydown',onKey);
  window.addEventListener('resize',onResize);
  ov.querySelector('.ag-skip').onclick=finish;
  nextBtn.onclick=ev=>{
    if(busy)return;busy=true;
    const rect=nextBtn.getBoundingClientRect(),rip=document.createElement('span');
    rip.className='wg-ripple';
    rip.style.left=((ev.clientX||rect.left+rect.width/2)-rect.left)+'px';
    rip.style.top=((ev.clientY||rect.top+rect.height/2)-rect.top)+'px';
    nextBtn.appendChild(rip);setTimeout(()=>rip.remove(),700);
    setTimeout(()=>{
      busy=false;
      if(step>=steps.length-1)finish();
      else{step++;update();}
    },reduced?30:220);
  };
  update();
  nextBtn.focus();
}
window.__onboardingChunk={maybeShowWelcomeGift,showProfileSetup,showNewStart,showAssistant};
