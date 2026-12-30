/* profiletools chunk: lazy-loaded by app.js on first use. */
async function openProfileVisitors(cid=null){
  document.querySelectorAll('[data-profile-visitors][data-visitors-scope="'+(cid||'global')+'"]').forEach(b=>{
    visitorsMarkSeen(+b.dataset.visitorsToday||0,cid);
    const c=b.querySelector('.profile-visitors-count');if(c)c.remove();
  });
  openSheet(`${rkpHead(L('زوار بروفايلي','My profile visitors','Visitantes de mi perfil'),'sky','eye','#1d8fe1')}<div class="rkp-empty"><div class="rkp-empty-sub">${L('جارٍ التحميل…','Loading…','Cargando…')}</div></div>`,'rkp-sheet');
  try{renderProfileVisitors(await api('/api/profile/visitors'+(cid?'?communityId='+cid:'')),cid);}
  catch(e){toast(L('تعذر جلب الزوار','Could not load visitors'));closeSheet();}
}
function renderProfileVisitors(d,cid=null){
  visitorsMarkSeen(d.today||0,cid);
  const list=(d.visitors||[]).map(v=>`<button type="button" class="pv-row" onclick="closeSheet();${cid?`openMemberProfile(${cid},${v.id})`:`openGlobalProfile(${v.id})`}">
      ${avatar(v,42)}
      <span class="pv-main"><b>${esc(v.name)}</b><small dir="ltr">${esc(v.username||'')}</small><small> · ${visitTimeLabel(v.lastAt)}</small></span>
      <span class="pv-count">${L(v.count+' زيارة',v.count+(v.count===1?' visit':' visits'),v.count+' visitas')}</span>
    </button>`).join('');
  openSheet(`${rkpHead(L('زوار بروفايلي','My profile visitors','Visitantes de mi perfil'),'sky','eye','#1d8fe1')}
    <div class="rkp-stats">
      <div class="rkp-stat"><div class="rkp-stat-top"><span class="rkp-stat-num">${d.today||0}</span><span class="rkp-stat-ico" style="background:#e8f3ff;border-color:#d3e6fd" aria-hidden="true"><svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1d8fe1" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg></span></div><span class="rkp-stat-label">${L('زوار اليوم','Visitors today','Hoy')}</span></div>
      <div class="rkp-stat"><div class="rkp-stat-top"><span class="rkp-stat-num">${d.week||0}</span><span class="rkp-stat-ico" style="background:#f0ebff;border-color:#e2d8ff" aria-hidden="true">${icon('calendar',18,'#7c4dff')}</span></div><span class="rkp-stat-label">${L('زوار الأسبوع','Visitors this week','Esta semana')}</span></div>
    </div>
    ${!d.visible?`<div class="rkp-empty"><div class="rkp-radar" aria-hidden="true"><span class="rkp-radar-core">${icon('eye-off',24,'#6d4aff')}</span></div><p class="rkp-empty-title">${L('زيارتك مخفية','Your visits are hidden','Tus visitas están ocultas')}</p><p class="rkp-empty-sub">${L('إظهار زيارتك مقفل، فما تشوف زوارك. فعّله من تحت عشان يبانوا لك.','Your visits are hidden, so you cannot see your visitors. Turn it on below to see them.','Tus visitas están ocultas, así que no puedes ver a tus visitantes.')}</p></div>`
      :list?`<div class="rkp-list">${list}</div>`:`<div class="rkp-empty"><div class="rkp-radar" aria-hidden="true"><span class="rkp-radar-core">${icon('eye',24,'#6d4aff')}</span></div><p class="rkp-empty-title">${L('لا زوار بعد','No visitors yet','Aún no hay visitantes')}</p><p class="rkp-empty-sub">${L('أول من يزور بروفايلك بيبان هنا','Whoever visits your profile will show here','Quien visite tu perfil aparecerá aquí')}</p></div>`}
    <div class="rkp-privacy">
      <span class="rkp-privacy-text"><span class="rkp-privacy-title">${L('إظهار زيارتي للآخرين','Show my visits to others','Mostrar mis visitas')}</span>
      <span class="rkp-privacy-desc">${L('إذا قفلته ما تبان زيارتك عند أحد، وبالمقابل ما تشوف زوارك','If off, your visits stay hidden and you cannot see your visitors','Si está apagado, tus visitas se ocultan y no ves a tus visitantes')}</span></span>
      <button type="button" class="switch${d.visible?' on':''}" role="switch" aria-checked="${!!d.visible}" aria-label="${L('إظهار زيارتي للآخرين','Show my visits to others','Mostrar mis visitas')}" onclick="toggleProfileVisitVisible(this,${cid||'null'})"></button>
    </div>`,'rkp-sheet');
}
async function toggleProfileVisitVisible(btn,cid=null){
  const on=!btn.classList.contains('on');
  btn.classList.toggle('on',on);btn.setAttribute('aria-checked',String(on));
  try{
    const d=await post('/api/profile/visitors-visibility',{visible:on,communityId:cid||null});
    renderProfileVisitors(d,cid);
    document.querySelectorAll('[data-profile-visitors][data-visitors-scope="'+(cid||'global')+'"]').forEach(b=>{
      const old=b.querySelector('.profile-visitors-count');if(old)old.remove();
      const unseen=on?visitorsUnseenToday(d.today||0,cid):0;
      b.dataset.visitorsToday=d.today||0;
      if(unseen)b.insertAdjacentHTML('beforeend',`<span class="profile-visitors-count">${unseen>99?'99+':unseen}</span>`);
    });
  }catch(e){toast(L('تعذر الحفظ','Could not save'));openProfileVisitors(cid);}
}
async function openDonate(uid,cid,postId=null,opts={}){
  const target=donateProfileCache[uid]||{id:uid,name:L('عضو','Member'),username:''};
  donateState={uid,cid:cid||null,postId:postId||null,hostRoomId:opts.hostRoomId||null,target,amount:50,custom:false,customAmount:'',message:'',sending:false,donors:null,donorCount:0};
  const gen=renderDonateSheet();
  preloadDonation67();
  try{
    const d=await api('/api/wallet/donate-info?userId='+uid+(cid?'&communityId='+cid:''));
    if(!donateState||donateState.uid!==uid||!sheetGenAlive(gen))return;
    me.coins=d.coins;donateState.donors=d.donors||[];donateState.donorCount=d.donorCount||0;
    renderDonateSheet();
  }catch(e){if(donateState&&donateState.uid===uid&&sheetGenAlive(gen)){donateState=null;closeSheet();toast(e.message);}}
}
function setDonateAmount(amount){
  if(!donateState)return;
  donateState.amount=amount;donateState.custom=false;renderDonateSheet();
}
function setDonateCustom(){
  if(!donateState)return;
  donateState.custom=true;renderDonateSheet();
  const input=$('#donateAmount');if(input){input.focus();input.select();}
}
function renderDonateSheet(){
  const st=donateState;if(!st)return;
  const amounts=[10,50,100,500];
  const donorLine=st.donorCount>0
    ?`<div class="props-donors"><span class="avatars-over">${(st.donors||[]).map(d=>avatar(d,30)).join('')}</span><span>${lang==='ar'?st.donorCount+' تبرعوا لهذا الحساب':st.donorCount+(st.donorCount===1?' user gave props':' users gave props')}</span></div>`
    :`<div class="props-donors"><span>${L('كن أول من يتبرع لهذا الحساب','Be the first to give props')}</span></div>`;
  return openSheet(`
    <div class="props-decor" aria-hidden="true">
      <i style="top:34px;inset-inline-start:26px;color:#ff4fd8;font-size:calc(30px*var(--fs,1));font-weight:900">+</i>
      <i style="top:66px;inset-inline-start:104px;width:17px;height:17px;border:3px solid #19e3d3;border-radius:50%"></i>
      <i style="top:30px;inset-inline-end:34px;width:22px;height:22px;border:4px solid #ff4fd8;border-radius:50%"></i>
      <i style="top:84px;inset-inline-end:88px;color:#7c5cff;font-size:calc(24px*var(--fs,1));font-weight:900">+</i>
      <i style="top:150px;inset-inline-start:16px;width:0;height:0;border-inline-start:9px solid transparent;border-inline-end:9px solid transparent;border-bottom:15px solid #2ea6ff"></i>
      <i style="top:158px;inset-inline-end:20px;width:20px;height:12px;background:#7c3aed;transform:skewX(-24deg)"></i>
    </div>
    <button type="button" class="props-close" aria-label="${L('إغلاق','Close')}" onclick="closeSheet()">${icon('x',18)}</button>
    <div class="props-avatar">${avatar(st.target,84)}</div>
    <div class="props-title">${st.hostRoomId?L('تبرع للهوست ','Donate to host '):L('تبرع لـ ','Give Props to ')}${esc(st.target.name)}</div>
    ${donorLine}
    <div class="props-amounts">
      ${amounts.map(a=>`<button type="button" class="props-card ${!st.custom&&st.amount===a?'on':''}" data-amount="${a}" onclick="setDonateAmount(${a})">
        <span class="props-coin">${icon('coins',48)}</span>
        <span class="props-num">${icon('coins',20)}${a}</span></button>`).join('')}
      <button type="button" class="props-card ${st.custom?'on':''}" onclick="setDonateCustom()">
        <span class="props-coin">${icon('coins',48)}</span>
        <span class="props-custom">${L('مخصص','Custom')}</span></button>
    </div>
    ${st.custom?`<div class="props-custom-row">${icon('coins',26)}<input id="donateAmount" type="number" inputmode="numeric" min="1" step="1" placeholder="${L('اكتب مبلغ التبرع','Enter donation amount')}" value="${esc(st.customAmount)}" oninput="donateState.customAmount=this.value"></div>`:''}
    <input id="donateMessage" class="props-message" maxlength="160" placeholder="${L('رسالة اختيارية مع التبرع…','Optional message…')}" value="${esc(st.message)}" oninput="donateState.message=this.value">
    <button class="props-send" id="donateSend" onclick="submitDonation()">${st.hostRoomId?L('إرسال للهوست','Send to host'):L('إرسال','Send')}</button>
    <div class="props-note">${st.cid?L('10% تذهب لمحفظة المجتمع','10% goes to the community wallet'):L('يصل تبرعك كاملًا لهذا الحساب','Your donation goes in full to this account')}</div>
    <div class="props-foot">
      <div><div class="props-balance">${icon('coins',26)}<span id="donateBalance">${me.coins||0}</span></div>
      <small style="color:#9d96c9;font-size:calc(11.5px*var(--fs,1));font-weight:700">${L('العملات المتاحة','Available Coins')}</small></div>
      <button type="button" class="props-get" onclick="closeSheet();openWallet('${st.cid?'member:'+st.cid+':'+st.uid:'global:'+st.uid}')">${L('احصل على عملات','Get Coins')} ${lang==='ar'?'‹':'›'}</button>
    </div>`,'props-sheet');
}
function primeDonationAudio(amount){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!donateAudioCtx)donateAudioCtx=new AC();
    if(donateAudioCtx.state==='suspended')donateAudioCtx.resume().catch(()=>{});
  }catch(e){}
}
const DONATE_500_ANIM_MS=3000,COIN_RING_MS=950;
function stopCoinRing(){
  if(!donateCoinSoundNodes)return;
  try{donateCoinSoundNodes.master.disconnect();}catch(e){}
  donateCoinSoundNodes.oscillators.forEach(o=>{try{o.stop();}catch(e){}});
  donateCoinSoundNodes=null;
}
function stopDonationCelebration(){
  if(donateCelebration){
    clearTimeout(donateCelebration.timer);clearTimeout(donateCelebration.removeTimer);clearTimeout(donateCelebration.hardTimer);
    (donateCelebration.pulseTimers||[]).forEach(clearTimeout);
    if(donateCelebration.raf)cancelAnimationFrame(donateCelebration.raf);
    if(donateCelebration.video){try{donateCelebration.video.pause();donateCelebration.video.removeAttribute('src');donateCelebration.video.load();donateCelebration.video.remove();}catch(e){}}
    if(donateCelebration.overlay)donateCelebration.overlay.remove();
    donateCelebration=null;
  }
  stopCoinRing();
}
// Exactly 67: the wooden character clip plays with its own sound and the
// green background chroma-keyed away on a canvas, so only the character
// floats over the UI. The clip preloads while the donate sheet is open and
// starts playing unmuted inside the Send tap itself, then keeps playing
// untouched while the donation request completes.
// Preload only: fetch the bytes while the sheet is open so the clip is
// ready, but never play/pause/seek it here. The old flow played it muted
// on Send, paused+rewound it in the play() promise, then tried to replay
// it unmuted after the donate request resolved -- outside the tap gesture
// iOS rejects that, and the late pause froze the first frame with no sound.
function preloadDonation67(){
  if(donate67Prepared)return donate67Prepared;
  try{
    const video=document.createElement('video');
    video.className='donate-67-video';video.src='/donation-67.mp4?v=2';
    video.preload='auto';video.playsInline=true;
    video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
    video.setAttribute('aria-hidden','true');
    document.body.appendChild(video);video.load();
    donate67Prepared=video;
  }catch(e){}
  return donate67Prepared;
}
function discardDonation67(){
  if(!donate67Prepared)return;
  try{donate67Prepared.pause();donate67Prepared.removeAttribute('src');donate67Prepared.load();donate67Prepared.remove();}catch(e){}
  donate67Prepared=null;
}
function startDonation67(state,overlay,reduced){
  const thanks=document.createElement('div');thanks.className='donate-thanks donate-67-thanks';
  thanks.textContent=L('شكرًا لك!','Thank you!');overlay.appendChild(thanks);
  if(reduced){state.timer=setTimeout(()=>finishDonationCelebration(state),COIN_RING_MS);return;}
  const canvas=document.createElement('canvas');canvas.className='donate-67-canvas';
  canvas.width=216;canvas.height=384;overlay.insertBefore(canvas,thanks);
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const video=donate67Prepared||preloadDonation67();donate67Prepared=null;
  if(!video){playCoinSound();state.timer=setTimeout(()=>finishDonationCelebration(state),COIN_RING_MS);return;}
  state.video=video;if(!video.isConnected)document.body.appendChild(video);
  let lastDraw=0;
  const draw=now=>{
    if(donateCelebration!==state||state.ending)return;
    // Chroma-keying every animation frame froze iPhones and stalled the
    // clip mid-screen; ~30fps at 216x384 is plenty for this character.
    if(video.readyState>=2&&now-lastDraw>=33){
      lastDraw=now;
      ctx.clearRect(0,0,216,384);ctx.drawImage(video,0,0,216,384);
      const frame=ctx.getImageData(0,0,216,384),d=frame.data;
      for(let i=0;i<d.length;i+=4){
        const r=d[i],g=d[i+1],b=d[i+2],m=r>b?r:b,dom=g-m;
        if(dom>8){
          const a=dom>=38?0:255*(38-dom)/30;
          d[i+3]=a;
          d[i+1]=m+dom*(a/255)*0.25;
        }
      }
      ctx.putImageData(frame,0,0);
    }
    state.raf=requestAnimationFrame(draw);
  };
  let fallbackArmed=false;
  video.addEventListener('playing',()=>{
    if(fallbackArmed||donateCelebration!==state)return;fallbackArmed=true;
    const ms=Math.min(isFinite(video.duration)&&video.duration>0?video.duration*1000:14187,14500)+800;
    clearTimeout(state.timer);
    state.timer=setTimeout(()=>finishDonationCelebration(state),ms);
  });
  video.addEventListener('ended',()=>finishDonationCelebration(state));
  video.addEventListener('error',()=>{
    if(donateCelebration!==state||state.ending)return;
    playCoinSound();state.timer=setTimeout(()=>finishDonationCelebration(state),COIN_RING_MS);
  });
  // Play unmuted synchronously inside the Send tap (see submitDonation):
  // no seek, no reparenting, nothing that resets iOS playback afterwards.
  try{video.muted=false;video.volume=1;}catch(e){}
  video.addEventListener('pause',()=>{
    if(donateCelebration!==state||state.ending||video.ended)return;
    const q=video.play();if(q&&q.catch)q.catch(()=>{});
  });
  const p=video.play();
  if(p&&p.catch)p.catch(()=>{
    if(donateCelebration!==state||state.ending)return;
    playCoinSound();state.timer=setTimeout(()=>finishDonationCelebration(state),COIN_RING_MS);
  });
  state.raf=requestAnimationFrame(draw);
  // Hard deadline that no later event can clear or extend: whatever iOS
  // does with playback, the character is gone within 16s of the tap.
  state.hardTimer=setTimeout(()=>finishDonationCelebration(state),16000);
  state.timer=setTimeout(()=>finishDonationCelebration(state),20000);
}
function finishDonationCelebration(state){
  if(!state||donateCelebration!==state||state.ending)return;
  state.ending=true;clearTimeout(state.timer);clearTimeout(state.hardTimer);(state.pulseTimers||[]).forEach(clearTimeout);
  if(state.raf)cancelAnimationFrame(state.raf);
  if(state.video){try{state.video.pause();state.video.removeAttribute('src');state.video.load();state.video.remove();}catch(e){}state.video=null;}
  if(state.overlay)state.overlay.classList.add('ending');
  state.removeTimer=setTimeout(()=>{if(state.overlay)state.overlay.remove();if(donateCelebration===state)donateCelebration=null;},650);
}
function playCoinSound(){
  try{
    primeDonationAudio();if(!donateAudioCtx)return;
    stopCoinRing();
    const ctx=donateAudioCtx,t0=ctx.currentTime+0.02;
    const master=ctx.createGain();master.gain.setValueAtTime(0.0001,t0);
    master.gain.exponentialRampToValueAtTime(0.22,t0+0.02);
    master.gain.exponentialRampToValueAtTime(0.0001,t0+0.85);
    master.connect(ctx.destination);
    const oscillators=[];
    [2093,2637,3136,3520,4186,5274].forEach((freq,i)=>{
      const start=t0+i*0.055;
      [1,2.76].forEach((mult,j)=>{
        const osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.type=j?'sine':'triangle';osc.frequency.setValueAtTime(freq*mult,start);
        osc.frequency.exponentialRampToValueAtTime(freq*mult*0.985,start+0.16);
        gain.gain.setValueAtTime(j?0.028:0.11,start);
        gain.gain.exponentialRampToValueAtTime(0.0001,start+0.24);
        osc.connect(gain);gain.connect(master);osc.start(start);osc.stop(start+0.26);
        oscillators.push(osc);
      });
    });
    donateCoinSoundNodes={master,oscillators};
    setTimeout(()=>{if(donateCoinSoundNodes&&donateCoinSoundNodes.master===master)donateCoinSoundNodes=null;},COIN_RING_MS+100);
  }catch(e){}
}
function celebrateDonation(toRect,amount){
  stopDonationCelebration();
  if(curRoomFx&&(curRoomFx.fullScreenEffects==='off'||(curRoomFx.fullScreenEffects==='featured'&&amount<500&&amount!==67)))return null;
  const state={overlay:null,timer:null,removeTimer:null,ending:false,amount};
  donateCelebration=state;
  try{
    const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const overlay=document.createElement('div');overlay.className='donate-celebration';overlay.setAttribute('aria-hidden','true');
    state.overlay=overlay;
    const endX=toRect?toRect.left+toRect.width/2:window.innerWidth/2;
    const endY=toRect?toRect.top+toRect.height/2:window.innerHeight*0.3;
    const hero=amount>=500;
    if(amount===67){
      overlay.classList.add('donate-67');
      document.body.appendChild(overlay);
      requestAnimationFrame(()=>overlay.classList.add('on'));
      startDonation67(state,overlay,reduced);
      return state;
    }
    if(hero)overlay.classList.add('hero');
    if(hero){
      const cx=window.innerWidth/2,cy=window.innerHeight*0.38;
      const wave=document.createElement('i');wave.className='donate-ring-wave';
      wave.style.left=cx+'px';wave.style.top=cy+'px';overlay.appendChild(wave);
      const wrap=document.createElement('div');wrap.className='donate-hero-coin';
      const glow=document.createElement('i');glow.className='donate-hero-glow';wrap.appendChild(glow);
      const face=document.createElement('div');face.className='donate-hero-face';
      const coin=document.createElement('img');coin.src=RIYAL_COIN;coin.alt='';face.appendChild(coin);
      const shine=document.createElement('i');shine.className='donate-hero-shine';face.appendChild(shine);
      const glint=document.createElement('i');glint.className='donate-hero-glint';face.appendChild(glint);
      wrap.appendChild(face);overlay.appendChild(wrap);
      if(!reduced){
        for(let i=0;i<10;i++){
          const spark=document.createElement('i');spark.className='donate-sparkle';
          const angle=(Math.PI*2*i)/10;
          spark.style.left=cx+'px';spark.style.top=cy+'px';
          spark.style.setProperty('--dx',Math.cos(angle)*Math.min(168,window.innerWidth*0.36)+'px');
          spark.style.setProperty('--dy',Math.sin(angle)*Math.min(132,window.innerWidth*0.29)+'px');
          spark.style.setProperty('--delay',(1500-(i%5)*240)+'ms');
          spark.style.setProperty('--bob','1200ms');
          overlay.appendChild(spark);
        }
        // Gentle pulses while the big coin settles and shines (3s total);
        // the coin ring sounds again as it lands at 1.5s. No voice clip.
        state.pulseTimers=[1500,2100,2700].map(ms=>setTimeout(()=>{
          if(donateCelebration!==state||state.ending)return;
          overlay.classList.remove('pulse');void overlay.offsetWidth;overlay.classList.add('pulse');
          if(ms===1500)playCoinSound();
        },ms));
      }
    }
    if(!reduced&&!hero){
      for(let i=0;i<16;i++){
        const coin=document.createElement('img');coin.className='donate-fly-coin';coin.src=RIYAL_COIN;coin.alt='';
        const angle=(Math.PI*2*i)/16,radius=64+(i%3)*26;
        coin.style.left=endX+'px';coin.style.top=endY+'px';
        coin.style.setProperty('--ox',(Math.cos(angle)*radius)+'px');
        coin.style.setProperty('--oy',(Math.sin(angle)*radius*0.72)+'px');
        coin.style.setProperty('--rot',((i%2?1:-1)*(24+i*7))+'deg');
        coin.style.setProperty('--delay',(-(i%8)*170)+'ms');
        coin.style.setProperty('--bob',(1050+(i%5)*130)+'ms');
        coin.style.width=coin.style.height=(32+(i%4)*6)+'px';
        overlay.appendChild(coin);
      }
      for(let i=0;i<14;i++){
        const spark=document.createElement('i');spark.className='donate-sparkle';
        const angle=(Math.PI*2*i)/14;
        spark.style.left=endX+'px';spark.style.top=endY+'px';
        spark.style.setProperty('--dx',Math.cos(angle)*92+'px');
        spark.style.setProperty('--dy',Math.sin(angle)*70+'px');
        spark.style.setProperty('--delay',(-(i%7)*150)+'ms');
        spark.style.setProperty('--bob',(850+(i%4)*160)+'ms');
        overlay.appendChild(spark);
      }
    }
    const thanks=document.createElement('div');thanks.className='donate-thanks';
    thanks.textContent=L('شكرًا لك!','Thank you!');
    overlay.appendChild(thanks);document.body.appendChild(overlay);
    requestAnimationFrame(()=>overlay.classList.add('on'));
    // 500 and above: big-coin animation for exactly 3 seconds. Below 500
    // keeps the original celebration, ending with the short coin ring.
    const duration=amount>=500?DONATE_500_ANIM_MS:COIN_RING_MS;
    state.timer=setTimeout(()=>finishDonationCelebration(state),duration);
  }catch(e){}
  return state;
}
async function submitDonation(){
  const st=donateState;if(!st||st.sending)return;
  const amount=st.custom?Math.trunc(+(($('#donateAmount')||{}).value)||0):st.amount;
  const message=(st.message||'').trim();
  if(amount<1){toast(L('أدخل مبلغ تبرع صحيحًا','Enter a valid donation amount'));return;}
  if((me.coins||0)<amount){toast(L('عملاتك ما تكفي لإتمام التبرع','You do not have enough coins for this donation'));return;}
  st.sending=true;const btn=$('#donateSend');if(btn)btn.disabled=true;
  if(typeof resetStuckZoom==='function')resetStuckZoom();
  stopDonationCelebration();
  primeDonationAudio(amount);
  const sheetEl=$('#sheet'),avatarEl=document.querySelector('.props-avatar .avatar');
  const fromRect=sheetEl?sheetEl.getBoundingClientRect():null;
  const toRect=avatarEl?avatarEl.getBoundingClientRect():null;
  // 67 must start inside this tap: iOS only allows unmuted playback from a
  // user gesture, so waiting for the donate request killed sound+motion.
  // It keeps playing untouched on success and is stopped if the post fails.
  if(amount===67)celebrateDonation(toRect,amount);
  try{
    if(!st.clientId)st.clientId='don'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);
    const d=await post('/api/wallet/donate',{userId:st.uid,amount,message,communityId:st.cid,postId:st.postId||null,clientId:st.clientId,
      roomId:st.hostRoomId||(curRoomFx?curRoomFx.roomId:null),hostDonation:!!st.hostRoomId});
    me.coins=d.coins;closeSheet();
    if(d.message&&chatState&&chatState.target==='room'&&chatState.id===st.hostRoomId)
      chatAppendMessages(chatState,[d.message]);
    if(st.postId){const cp=(window._postCache||{})[st.postId];
      if(cp){cp.propsTotal=(cp.propsTotal||0)+amount;
        document.querySelectorAll('.props-total').forEach(el=>el.textContent=cp.propsTotal);
        document.querySelectorAll('.post-donate').forEach(el=>{el.innerHTML=`${icon('coins',18)} ${cp.propsTotal}`;});}}
    donateState=null;
    const profileAvatar=document.querySelector('.profile2-avatar .avatar');
    const celeb=amount===67?donateCelebration:celebrateDonation(profileAvatar?profileAvatar.getBoundingClientRect():toRect,amount);
    if(amount!==67)playCoinSound();
    setTimeout(()=>toast(d.communityShare>0
      ?L('وصل تبرعك: ','Donation sent: ')+d.received+L(' عملة إلى ',' coins to ')+st.target.name+L(' و',' and ')+d.communityShare+L(' لمحفظة المجتمع',' to the community wallet')
      :L('وصل تبرعك ','Your donation of ')+amount+L(' عملة إلى ',' coins reached ')+st.target.name),950);
  }catch(e){if(amount===67)stopDonationCelebration();discardDonation67();st.sending=false;if(btn)btn.disabled=false;toast(e.message);}
}
function profileModerationMenu(cid,uid,white){
  white=!!white;
  const c=commData&&commData.community&&commData.community.id===cid?commData.community:null;
  const m=commData?[...(commData.members||[]),...(commData.bannedMembers||[])].find(x=>x.id===uid):null;
  const myRole=c?(agentPowers(c)?'agent':c.myCoordinator&&c.role==='member'?'leader':c.role):null,targetRole=m?m.role:'member';
  const isSelf=uid===me.id;
  const isAdmin=['agent','leader','curator'].includes(myRole);
  const canTitles=isAdmin&&(isSelf||(targetRole!=='agent'&&roleRank(targetRole)<roleRank(myRole)));
  const canAct=moderationCanAct(c,m,uid);
  if(!canTitles){
    openSheet(`<div class="profile-menu-note">${L('لا توجد أدوات إشراف متاحة ضد هذا العضو حسب دورك.','No moderation tools are available against this member for your role.')}</div>
      <button type="button" class="profile-menu-row gp-menu-row" onclick="${isSelf?`profileSelfMenu(${cid})`:`profileOtherMenu(${cid},${uid})`}"><span class="gp-menu-ic">${icon('back',40,'#64748b')}</span><span class="gp-menu-label">${L('رجوع','Back','Volver')}</span></button>`,'profile-menu-sheet',white);
    return;
  }
  const leaderTools=['agent','leader'].includes(myRole);
  const banned=m&&m.status==='banned';
  const featured=!!(m&&m.featuredMember);
  openSheet(`
    <div class="profile-menu-head">${L('قائمة الإشراف','Moderation Menu')}</div>
    <button type="button" class="profile-menu-row gp-menu-row" data-moderation-action="titles" onclick="openEditTitles(${cid},${uid},false,${white})"><span class="gp-menu-ic">${icon('note',40,'#7c3aed')}</span><span class="gp-menu-label">${L('تعديل ألقاب هذا العضو','Edit This Member\'s Titles','Editar títulos')}</span></button>
    <button type="button" class="profile-menu-row gp-menu-row" data-moderation-action="feature" onclick="${featured?`toggleFeatureMember(${cid},${uid},false)`:`openFeatureDuration(${cid},${uid},${white})`}"><span class="gp-menu-ic">${icon('star',40,'#b45309')}</span><span class="gp-menu-label">${featured?L('إلغاء تمييز هذا العضو','Unfeature This Member'):L('تمييز هذا العضو','Feature This Member')}</span></button>
    <button type="button" class="profile-menu-row gp-menu-row" data-moderation-action="history" onclick="openModerationHistory(${cid},${uid},${white})"><span class="gp-menu-ic">${icon('history',40,'#64748b')}</span><span class="gp-menu-label">${L('تاريخ الإشراف','Moderation History','Historial de moderación')}</span></button>
    ${canAct?`
    <button type="button" class="profile-menu-row gp-menu-row" data-moderation-action="warning-strike" onclick="openWarningStrike(${cid},${uid},${white})"><span class="gp-menu-ic">${icon('alert',40,'#b45309')}</span><span class="gp-menu-label">${L('إعطاء تحذير أو ضربة','Give Warning or Strike','Dar aviso o golpe')}</span></button>
    <button type="button" class="profile-menu-row gp-menu-row" data-moderation-action="hide-profile" onclick="${m&&m.profileHidden?`moderateFromProfile(${cid},${uid},'unhide-profile')`:`openHideProfile(${cid},${uid},${white})`}"><span class="gp-menu-ic">${icon('eye-off',40,'#ea580c')}</span><span class="gp-menu-label">${m&&m.profileHidden?L('إلغاء حجب بروفايل هذا العضو','Unhide This User Profile'):L('إخفاء بروفايل هذا العضو','Hide This User Profile')}</span></button>
    ${m&&m.profileReset
      ?`<button type="button" class="profile-menu-row gp-menu-row" data-moderation-action="restore-profile" onclick="moderateFromProfile(${cid},${uid},'restore-profile')"><span class="gp-menu-ic">${icon('refresh',40,'#15803d')}</span><span class="gp-menu-label">${L('إعادة بروفايل العضو','Restore Member Profile','Restaurar perfil del miembro','Restaurar perfil do membro','Восстановить профиль участника')}</span></button>`
      :`<button type="button" class="profile-menu-row gp-menu-row" data-moderation-action="reset-profile" onclick="moderateFromProfile(${cid},${uid},'reset-profile')"><span class="gp-menu-ic">${icon('refresh',40,'#ea580c')}</span><span class="gp-menu-label">${L('إعادة تعيين بروفايل المجتمع','Reset Community Profile','Restablecer perfil')}</span></button>`}
    ${leaderTools?(banned
      ?`<button type="button" class="profile-menu-row gp-menu-row" data-moderation-action="unban" onclick="openUnban(${cid},${uid},'profile',${white})"><span class="gp-menu-ic">${icon('check',40,'#15803d')}</span><span class="gp-menu-label">${L('فك حظر هذا العضو','Unban This Member','Desbanear')}</span></button>`
      :`<button type="button" class="profile-menu-row gp-menu-row danger" data-moderation-action="ban" onclick="openBanConfirm(${cid},${uid},${white})"><span class="gp-menu-ic">${icon('ban',40,'#e5484d')}</span><span class="gp-menu-label">${L('حظر هذا العضو','Ban This Member','Banear')}</span></button>`):''}`:''}
    <button type="button" class="profile-menu-row gp-menu-row" onclick="closeSheet()"><span class="gp-menu-ic">${icon('x',40,'#64748b')}</span><span class="gp-menu-label">${L('إغلاق','Close','Cerrar')}</span></button>`,'profile-menu-sheet',white);
}
const TITLE_COLORS=['#00b578','#2f7bff','#8b5cf6','#ec4899','#f59e0b','#ef4444','#14b8a6','#eab308'];
function openFeatureDuration(cid,uid,white){
  openSheet(`<div class="feature-days-q">${L('كم تبغى تميّز هذا العضو؟','How long would you like to feature this member for?')}</div>
    <button type="button" class="feature-day-btn" onclick="toggleFeatureMember(${cid},${uid},true,1)">${L('يوم واحد','1 Day')}</button>
    <button type="button" class="feature-day-btn" onclick="toggleFeatureMember(${cid},${uid},true,2)">${L('يومان','2 Days')}</button>
    <button type="button" class="feature-cancel-btn" onclick="profileModerationMenu(${cid},${uid},${!!white})">${L('إلغاء','Cancel')}</button>`,'profile-menu-sheet',!!white);
}
async function toggleFeatureMember(cid,uid,featured,days){
  try{
    const d=await post(`/api/communities/${cid}/feature-member`,{userId:uid,featured,days});
    closeSheet();
    toast(d.featuredMember?L('صار عضوًا مميزًا ⭐','Member featured ⭐'):L('أُلغي تمييز العضو','Member unfeatured'));
    openMemberProfile(cid,uid,{keepScroll:true});
  }catch(e){toast(e.message);}
}
async function openEditTitles(cid,uid,fromEditor=false,white=false){
  try{
    const d=await api(`/api/communities/${cid}/moderation-member?userId=${uid}`);
    const titles=(d.titles&&d.titles.length?d.titles:[{text:'',color:TITLE_COLORS[0]}])
      .map(t=>({text:t.text||'',color:t.color||TITLE_COLORS[0]}));
    titlesEditState={cid,uid,member:d.member,titles,saving:false,fromEditor:!!fromEditor,white:!!white&&!fromEditor};
    renderEditTitles();
  }catch(e){toast(e.message);}
}
function renderEditTitles(){
  const st=titlesEditState;if(!st)return;
  const count=st.titles.filter(t=>t.text.trim()).length;
  openSheet(`
    <div class="titles-head">
      <button type="button" onclick="${st.fromEditor?`closeSheet();renderProfileEditor()`:`profileModerationMenu(${st.cid},${st.uid},${!!st.white})`}">${L('إلغاء','Cancel')}</button>
      <b>${L('تعديل الألقاب','Edit Titles')}</b>
      <button type="button" id="titlesSave" ${st.saving?'disabled':''} onclick="saveEditTitles()">${L('حفظ','Save')}</button>
    </div>
    <div class="titles-body">
      <div class="titles-member">${avatar(st.member,46)}
        <span class="tx"><b>${nameTextHtml(st.member)}</b><small>${L('ألقاب هذا العضو','This Member\'s Titles')}</small></span>
        <span class="titles-count" id="titlesCount">${count} ${L('من','of')} 20</span>
      </div>
      <div class="titles-list" id="titlesList">
        <span class="titles-list-hint">${L('اسحب ≡ لتغيير ترتيب الألقاب','Drag ≡ to reorder titles','Arrastra ≡ para reordenar')}</span>
        ${st.titles.map((t,i)=>`
        <div class="title-row" data-title-index="${i}">
          <button type="button" class="title-drag" aria-label="${L('سحب لتغيير الترتيب','Drag to reorder','Arrastrar para reordenar')}" onpointerdown="titleDragStart(event,${i})">≡</button>
          <span class="profile2-title-chip2" id="titleListChip${i}" style="background:${esc(t.color)};color:${noteTextColor(t.color)}">${esc(t.text.trim()||L('اللقب','Title','Título'))}</span>
          <button type="button" class="title-row-del" aria-label="${L('حذف هذا اللقب','Delete this title','Eliminar este título')}" onclick="removeTitleRow(${i})">${L('حذف','Delete','Eliminar')}</button>
        </div>`).join('')}
      </div>
      ${st.titles.map((t,i)=>`
      <div class="title-edit">
        <input type="text" maxlength="40" value="${esc(t.text)}"
          placeholder="${L('اكتب اللقب (حد 40 حرفًا)','Titles have a 40 character limit')}"
          oninput="titlesEditState.titles[${i}].text=this.value;updateTitlePreview(${i})">
        <div class="title-colors"><span>${L('لون اللقب','Title color')}</span>
          <div class="title-swatches">
            ${TITLE_COLORS.map(col=>`<button type="button" class="title-swatch${t.color===col?' sel':''}" style="background:${col}" aria-label="${col}" onclick="pickTitleColor(${i},'${col}')"></button>`).join('')}
            <input type="color" class="title-custom-color" value="${esc(t.color)}" title="${L('لون مخصص','Custom color')}"
              oninput="titlesEditState.titles[${i}].color=this.value;updateTitlePreview(${i})" onchange="renderEditTitles()">
          </div>
        </div>
        <div class="title-preview"><span>${L('معاينة','Preview')}</span>
          <span class="profile2-title-chip2" id="titlePreview${i}" style="background:${esc(t.color)};color:${noteTextColor(t.color)}">${esc(t.text.trim()||L('اللقب','Title'))}</span>
        </div>
      </div>`).join('')}
      <button type="button" class="titles-add" ${st.titles.length>=20?'disabled':''} onclick="addTitleRow()">＋ ${L('إضافة لقب آخر','Add another title')}</button>
      <div class="titles-note">${L('حتى 20 لقبًا لكل عضو، وكل لقب حدّه 40 حرفًا','Up to 20 titles per member, 40 characters each')}</div>
    </div>`,st.fromEditor?'titles-sheet upe-sheet':'titles-sheet',st.white);
}
function updateTitlePreview(i){
  const st=titlesEditState;if(!st)return;
  const t=st.titles[i];
  for(const id of ['titlePreview'+i,'titleListChip'+i]){
    const el=document.getElementById(id);
    if(el&&t){el.textContent=t.text.trim()||L('اللقب','Title','Título');el.style.background=t.color;el.style.color=noteTextColor(t.color);}
  }
  const c=document.getElementById('titlesCount');
  if(c)c.textContent=st.titles.filter(x=>x.text.trim()).length+' '+L('من','of')+' 20';
}
function titleDragStart(ev,i){
  const st=titlesEditState;if(!st||st.titles.length<2)return;
  const handle=ev.currentTarget,row=handle&&handle.closest('.title-row'),list=row&&row.parentElement;
  if(!row||!list)return;
  ev.preventDefault();
  row.classList.add('dragging');
  try{handle.setPointerCapture(ev.pointerId);}catch(e){}
  const move=e=>{
    e.preventDefault();
    const siblings=[...list.querySelectorAll('.title-row:not(.dragging)')];
    const after=siblings.find(sib=>{const r=sib.getBoundingClientRect();return e.clientY<r.top+r.height/2;});
    if(after)list.insertBefore(row,after);else list.appendChild(row);
  };
  const up=()=>{
    handle.removeEventListener('pointermove',move);
    handle.removeEventListener('pointerup',up);
    handle.removeEventListener('pointercancel',up);
    row.classList.remove('dragging');
    const order=[...list.querySelectorAll('.title-row')].map(r=>+r.dataset.titleIndex);
    if(order.length===st.titles.length&&order.some((v,idx)=>v!==idx)){
      st.titles=order.map(idx=>st.titles[idx]);
      renderEditTitles();
    }
  };
  handle.addEventListener('pointermove',move);
  handle.addEventListener('pointerup',up);
  handle.addEventListener('pointercancel',up);
}
function pickTitleColor(i,color){if(!titlesEditState)return;titlesEditState.titles[i].color=color;renderEditTitles();}
function addTitleRow(){
  const st=titlesEditState;if(!st||st.titles.length>=20)return;
  st.titles.push({text:'',color:TITLE_COLORS[st.titles.length%TITLE_COLORS.length]});
  renderEditTitles();
}
function removeTitleRow(i){
  const st=titlesEditState;if(!st)return;
  st.titles.splice(i,1);
  if(!st.titles.length)st.titles=[{text:'',color:TITLE_COLORS[0]}];
  renderEditTitles();
}
async function saveEditTitles(){
  const st=titlesEditState;if(!st||st.saving)return;
  const titles=st.titles.filter(t=>t.text.trim()).map(t=>({text:t.text.trim(),color:t.color}));
  if(titles.length>20){toast(L('الحد الأقصى 20 لقبًا لكل عضو','Maximum 20 titles per member'));return;}
  if(titles.some(t=>t.text.length>40)){toast(L('كل لقب حدّه 40 حرفًا','Each title is limited to 40 characters'));return;}
  st.saving=true;const btn=document.getElementById('titlesSave');if(btn)btn.disabled=true;
  try{
    await post(`/api/communities/${st.cid}/member-titles`,{userId:st.uid,titles});
    const cid=st.cid,uid=st.uid;titlesEditState=null;closeSheet();
    toast(L('انحفظت الألقاب','Titles saved'));
    openMemberProfile(cid,uid,{keepScroll:true});
  }catch(e){st.saving=false;if(btn)btn.disabled=false;toast(e.message);}
}
const WARN_TEMPLATES=[
 {id:'rules',name:['تنبيه: اقرأ القواعد','Notice: Read the rules'],
  text:['تذكير بقراءة قواعد المجتمع قبل متابعة النشر. هذا مجرد تنبيه وليس مخالفة.','A reminder to read the community rules before continuing to post. This is just a notice, not a violation.']},
 {id:'gambling',name:['تنبيه: اليانصيب والرهانات','Notice: Lotteries & betting'],
  text:['تنبيه: تنظيم اليانصيب أو الرهانات أو سحوبات العملات مقابل مال أو جوائز خارجية غير مسموح في Saudimino.','Notice: Running lotteries, betting, or coin draws for money or external prizes is not allowed in Saudimino.']},
 {id:'spam',name:['تنبيه: محتوى مزعج','Notice: Spammy content'],
  text:['تنبيه: المحتوى المزعج أو التكراري يخالف قواعد المجتمع، يرجى التوقف عنه.','Notice: Spammy or repetitive content breaks community rules; please stop.']},
 {id:'inappropriate',name:['تنبيه: محتوى غير لائق','Notice: Inappropriate content'],
  text:['تنبيه: المحتوى غير اللائق غير مسموح في هذا المجتمع، يرجى الالتزام بالقواعد.','Notice: Inappropriate content is not allowed in this community; please follow the rules.']},
 {id:'treatment',name:['تنبيه: معاملة الآخرين','Notice: Treatment of others'],
  text:['تنبيه: يرجى معاملة الأعضاء الآخرين باحترام والالتزام بقواعد المجتمع.','Notice: Please treat other members with respect and follow the community rules.']}];
const STRIKE_TEMPLATES=[
 {id:'gambling',name:['اليانصيب والرهانات','Lotteries & betting'],
  text:['نظّمت يانصيبًا أو رهانًا أو سحبًا يتطلب عملات أو يعد بمال أو جوائز خارجية. هذا غير مسموح في Saudimino. أُزيل النشاط وسُجّلت هذه المخالفة في ملفك.','You ran a lottery, bet, or draw requiring coins or promising money or external prizes. This is not allowed in Saudimino. The activity was removed and this violation was recorded on your file.']},
 {id:'harassment',name:['تحرش أو قلة احترام','Harassment or disrespect'],
  text:['تحرشت بعضو آخر أو عاملته بقلة احترام بما يخالف قواعد المجتمع. سُجّلت هذه المخالفة في ملفك.','You harassed or disrespected another member, breaking community rules. This violation was recorded on your file.']},
 {id:'spam',name:['محتوى مزعج','Spammy content'],
  text:['نشرت محتوى مزعجًا أو تكراريًا بما يخالف قواعد المجتمع. سُجّلت هذه المخالفة في ملفك.','You posted spammy or repetitive content, breaking community rules. This violation was recorded on your file.']},
 {id:'inappropriate',name:['محتوى غير لائق','Inappropriate content'],
  text:['نشرت محتوى غير لائق بما يخالف قواعد المجتمع. سُجّلت هذه المخالفة في ملفك.','You posted inappropriate content, breaking community rules. This violation was recorded on your file.']},
 {id:'rules',name:['مخالفة القواعد','Breaking the rules'],
  text:['خالفت قواعد المجتمع. سُجّلت هذه المخالفة في ملفك، وتكرارها قد يؤدي لإجراءات أشد.','You broke the community rules. This violation was recorded on your file, and repeating it may lead to stronger action.']}];
function modStrikesBadge(n){return `<span class="mod-strikes${n>=3?' red':n>0?' amber':''}">${n} ${L('ضربات','Strikes')}</span>`;}
function modMemberHead(m,strikes){
  return `<button type="button" class="mod-ws-x" onclick="closeSheet()" aria-label="${L('إغلاق','Close')}">×</button>
   <div class="mod-ws-to">${L('إلى:','TO:')}</div>
   <div class="mod-ws-member">${avatar(m,46)}<span>${nameTextHtml(m)}</span></div>
   ${modStrikesBadge(strikes)}`;
}
async function openWarningStrike(cid,uid,white){
  try{
    const d=await api(`/api/communities/${cid}/moderation-member?userId=${uid}`);
    warnStrikeState={cid,uid,white:true,member:d.member /* owner 2026-12-25: warning/strike white outside own profile too */,strikes:d.strikes,recent:d.recentActions||[],canStrike:!!d.canStrike,type:null,template:0,muteIdx:0};
    renderWarnStrikeChoose();
  }catch(e){toast(e.message);}
}
function renderWarnStrikeChoose(){
  const st=warnStrikeState;if(!st)return;
  const recent=st.recent.slice(0,5).map(a=>`<div class="mod-recent">${esc(modActionLabel(a.action))}
    <small>${esc(a.actor?a.actor.name:L('عضو','Member'))} · ${new Date(a.createdAt).toLocaleString(locale())}</small></div>`).join('')
    ||`<div class="mod-recent" style="color:#888">${L('لا إجراءات سابقة','No previous actions')}</div>`;
  openSheet(`${modMemberHead(st.member,st.strikes)}
   <div class="mod-ws-h">${L('إجراءات حديثة','Recent actions')}</div>${recent}
   <div class="mod-ws-h">${L('اختر النوع:','Choose type:')}</div>
   <button type="button" class="mod-type" onclick="chooseWarnStrike('warning')"><b>${L('تحذير','Warning')}</b>
     <span>${L('إرسال رسالة تحذير دون كتم العضو','Send warning message without muting member')}</span></button>
   ${st.canStrike?`<button type="button" class="mod-type" onclick="chooseWarnStrike('strike')"><b>${L('ضربة','Strike')}</b>
     <span>${L('إرسال رسالة ضربة وكتم العضو','Send strike message and mute member')}</span></button>`:''}`,'mod-ws-sheet',st.white);
}
function chooseWarnStrike(type){
  const st=warnStrikeState;if(!st)return;st.type=type;st.template=0;st.muteIdx=0;
  const templates=type==='warning'?WARN_TEMPLATES:STRIKE_TEMPLATES;
  openSheet(`${modMemberHead(st.member,st.strikes)}
   <div><span class="mod-badge ${type}">${type==='warning'?L('تحذير','Warning'):L('ضربة','Strike')}</span></div>
   <div class="mod-ws-h">${L('اختر قالب الرسالة:','Choose message template:')}</div>
   <div class="mod-templates">${templates.map((t,i)=>`<button type="button" class="mod-template${i===0?' sel':''}" data-mod-template="${i}" onclick="pickModTemplate(${i})">${esc(L(t.name[0],t.name[1]))}</button>`).join('')}</div>
   <textarea id="modWsText" class="mod-ws-text" rows="4">${esc(L(templates[0].text[0],templates[0].text[1]))}</textarea>
   ${type==='strike'?`<div class="mod-ws-h">${L('كتم العضو','Mute User')}</div>
     <div style="color:#888">${L('اكتم العضو لمدة معينة','Mute the user for certain time')}</div>
     <input id="modMuteRange" class="mod-mute-slider" type="range" min="0" max="2" step="1" value="0"
       oninput="warnStrikeState.muteIdx=+this.value">
     <div class="mod-mute-labels"><span>1h</span><span>6h</span><span>24h</span></div>`:''}
   <div class="mod-ws-foot"><button type="button" class="mod-ws-back" onclick="renderWarnStrikeChoose()">${L('رجوع','Back')}</button>
   <button type="button" id="modWsSend" class="mod-ws-send" onclick="sendWarnStrike()">${L('إرسال','Send')}</button></div>`,'mod-ws-sheet',st.white);
}
function pickModTemplate(i){
  const st=warnStrikeState;if(!st)return;st.template=i;
  const t=(st.type==='warning'?WARN_TEMPLATES:STRIKE_TEMPLATES)[i];
  document.querySelectorAll('[data-mod-template]').forEach(el=>el.classList.toggle('sel',+el.dataset.modTemplate===i));
  const ta=$('#modWsText');if(ta)ta.value=L(t.text[0],t.text[1]);
}
async function sendWarnStrike(){
  const st=warnStrikeState;if(!st||!st.type)return;
  const message=($('#modWsText')||{}).value||'';
  if(message.trim().length<3){toast(L('اكتب رسالة واضحة','Write a clear message'));return;}
  const btn=$('#modWsSend');if(btn)btn.disabled=true;
  const templates=st.type==='warning'?WARN_TEMPLATES:STRIKE_TEMPLATES;
  try{
    const d=await post(`/api/communities/${st.cid}/moderate`,{action:st.type,userId:st.uid,message:message.trim(),
      template:templates[st.template].id,durationMinutes:[60,360,1440][st.muteIdx||0]});
    const cid=st.cid,uid=st.uid;warnStrikeState=null;closeSheet();
    toast(st.type==='warning'?L('تم إرسال التحذير','Warning sent'):L('تم إرسال الضربة وكتم العضو','Strike sent and member muted'));
    openMemberProfile(cid,uid);
  }catch(e){if(btn)btn.disabled=false;toast(e.message);}
}
async function openModerationHistory(cid,uid,white){
  try{
    const d=await api(`/api/communities/${cid}/moderation-member?userId=${uid}`);
    const rows=(d.recentActions||[]).map(a=>`<div class="mod-recent">${esc(modActionLabel(a.action))}
      <small>${esc(a.actor?a.actor.name:L('عضو','Member'))} · ${new Date(a.createdAt).toLocaleString(locale())}</small>
      ${a.reason?`<div style="color:#555">${esc(a.reason)}</div>`:''}</div>`).join('')
      ||`<div class="mod-recent" style="color:#888">${L('لا إجراءات مسجلة بعد','No actions recorded yet')}</div>`;
    openSheet(`${modMemberHead(d.member,d.strikes)}
     <div class="mod-ws-h">${L('سجل الإشراف','Moderation History')}</div>${rows}
     <div class="mod-ws-foot"><button type="button" class="mod-ws-back" onclick="profileModerationMenu(${cid},${uid},${!!white})">${L('رجوع','Back')}</button></div>`,'mod-ws-sheet',!!white);
  }catch(e){toast(e.message);}
}

async function openBanConfirm(cid,uid,white){
  try{
    const d=await api(`/api/communities/${cid}/moderation-member?userId=${uid}`);
    banMemberState={cid,uid,white:true,member:d.member,strikes:d.strikes}; /* owner 2026-12-25: ban white outside own profile too */
    renderBanConfirm();
  }catch(e){toast(e.message);}
}
function renderBanConfirm(){
  const st=banMemberState;if(!st)return;
  openSheet(`<div class="mod-ban-title">${L('هل أنت متأكد؟','Are you sure?')}</div>
   <div class="mod-ban-text">${L('يفضل أن ترسل ضربة قبل أن تفكر في حظر عضو.','You should send a strike before you consider banning a member.')}</div>
   <button type="button" class="mod-ban-row orange" data-ban-action="warning-strike" onclick="openWarningStrike(${st.cid},${st.uid},${!!st.white})">${L('إعطاء تحذير أو ضربة','Give Warning or Strike')}</button>
   <button type="button" class="mod-ban-row danger" data-ban-action="ban-anyway" onclick="renderBanReason()">${L('حظر هذا العضو على أي حال','Ban This Member Anyway')}</button>
   <button type="button" class="mod-ban-row cancel" data-ban-action="cancel" onclick="profileModerationMenu(${st.cid},${st.uid},${!!st.white})">${L('إلغاء','Cancel')}</button>`,'mod-ban-sheet',st.white);
}
function renderBanReason(){
  const st=banMemberState;if(!st)return;
  const cats=[['Off Topic','خارج الموضوع'],['Bullying','تنمر'],['Sexually Explicit','محتوى جنسي صريح'],['Inappropriate Requests','طلبات غير لائقة'],['Extreme Violence','عنف شديد'],['Spam','سبام'],['Other','أخرى']];
  openSheet(`<div class="mod-ban-reason">${modMemberHead(st.member,st.strikes)}
   <div class="mod-ws-h">${L('سبب الحظر','Reason for Ban')}</div>
   ${cats.map(c=>`<button type="button" class="mod-ban-row" data-ban-cat="${c[0]}" onclick="renderBanNote('${c[0]}')">${L(c[1],c[0])}</button>`).join('')}
   <div class="mod-ws-foot"><button type="button" class="mod-ws-back" onclick="renderBanConfirm()">${L('رجوع','Back')}</button></div></div>`,'mod-ban-sheet',st.white);
}
function renderBanNote(cat){
  const st=banMemberState;if(!st)return;st.banCategory=cat;
  openSheet(`<div class="mod-ban-reason">${modMemberHead(st.member,st.strikes)}
   <div class="mod-ws-h">${L('اترك ملاحظة','Leave a Note')}</div>
   <textarea id="modBanReason" class="mod-ws-text" rows="4" maxlength="500" placeholder="${L('ملاحظة إلزامية — 3 كلمات على الأقل','Required note — at least 3 words')}"></textarea>
   <div class="muted" style="text-align:right"><span id="modBanCount">0</span>/500</div>
   <button type="button" id="modBanSend" class="mod-ban-confirm" onclick="sendBanMember()">${L('تأكيد حظر هذا العضو','Confirm Ban This Member')}</button>
   <div class="mod-ws-foot"><button type="button" class="mod-ws-back" onclick="renderBanReason()">${L('رجوع','Back')}</button></div></div>`,'mod-ban-sheet',st.white);
  const ta=$('#modBanReason');if(ta){ta.oninput=()=>{$('#modBanCount').textContent=ta.value.length;};ta.focus();}
}
async function sendBanMember(){
  const st=banMemberState;if(!st)return;
  const reason=(($('#modBanReason')||{}).value||'').trim();
  if(reason.split(/\s+/).filter(Boolean).length<3){toast(L('اكتب ملاحظة من 3 كلمات على الأقل','Write a note of at least 3 words'));return;}
  const btn=$('#modBanSend');if(btn)btn.disabled=true;
  try{
    await post(`/api/communities/${st.cid}/moderate`,{action:'ban',userId:st.uid,reason,banCategory:st.banCategory,note:reason});
    const cid=st.cid,uid=st.uid;banMemberState=null;closeSheet();
    toast(L('تم حظر العضو','Member banned'));
    openMemberProfile(cid,uid);
  }catch(e){if(btn)btn.disabled=false;toast(e.message);}
}

async function openUnban(cid,uid,from,white){
  try{
    const d=await api(`/api/communities/${cid}/moderation-member?userId=${uid}`);
    unbanMemberState={cid,uid,from:from||'profile',white:true,member:d.member,strikes:d.strikes}; /* owner 2026-12-25: unban white outside own profile too */
    const st=unbanMemberState;
    openSheet(`<div class="mod-ban-reason">${modMemberHead(st.member,st.strikes)}
     <div class="mod-ws-h">${L('فك حظر هذا العضو','Unban This Member','Desbanear')}</div>
     <div style="color:#888">${L('اكتب سبب فك الحظر إن حبيت — اختياري، وينحفظ في سجل الإشراف.','Write the reason for unbanning if you like — optional, and saved in the moderation log.')}</div>
     <textarea id="modUnbanReason" class="mod-ws-text" rows="3" maxlength="300" placeholder="${L('سبب فك الحظر (اختياري)…','Reason for unbanning (optional)…')}"></textarea>
     <div class="muted" style="text-align:right"><span id="modUnbanCount">0</span>/300</div>
     <button type="button" id="modUnbanSend" class="mod-ban-confirm" style="background:#00b36b" onclick="sendUnbanMember()">${L('تأكيد فك الحظر','Confirm Unban')}</button>
     <div class="mod-ws-foot"><button type="button" class="mod-ws-back" onclick="${st.from==='rcm'?`closeSheet();openLeaderStudio(${cid},'members')`:`profileModerationMenu(${cid},${uid},${!!st.white})`}">${L('رجوع','Back')}</button></div></div>`,'mod-ban-sheet',st.white);
    const ta=$('#modUnbanReason');if(ta){ta.oninput=()=>{$('#modUnbanCount').textContent=ta.value.length;};ta.focus();}
  }catch(e){toast(e.message);}
}
async function sendUnbanMember(){
  const st=unbanMemberState;if(!st)return;
  const reason=(($('#modUnbanReason')||{}).value||'').trim();
  const btn=$('#modUnbanSend');if(btn)btn.disabled=true;
  try{
    await post(`/api/communities/${st.cid}/moderate`,{action:'unban',userId:st.uid,reason});
    const cid=st.cid,uid=st.uid,from=st.from;unbanMemberState=null;closeSheet();
    toast(L('تم فك حظر العضو','Member unbanned'));
    if(from==='rcm')openLeaderStudio(cid,'members');else openMemberProfile(cid,uid);
  }catch(e){if(btn)btn.disabled=false;toast(e.message);}
}

async function openHideProfile(cid,uid,white){
  try{
    const d=await api(`/api/communities/${cid}/moderation-member?userId=${uid}`);
    hideProfileState={cid,uid,white:!!white,member:d.member,strikes:d.strikes};
    const st=hideProfileState;
    openSheet(`<div class="mod-ban-reason">${modMemberHead(st.member,st.strikes)}
     <div class="mod-ws-h">${L('حجب بروفايل هذا العضو','Hide This User Profile')}</div>
     <div style="color:#888">${L('اكتب سبب الحجب وحدد ما تريد حجبه، ثم اضغط موافق.','Write the reason and choose what to hide, then tap OK.')}</div>
     <textarea id="modHideReason" class="mod-ws-text" rows="3" maxlength="300"
       placeholder="${L('سبب الحجب…','Reason for hiding…')}"></textarea>
     <label class="mod-hide-check"><input type="checkbox" id="modHideName">${L('إخفاء الاسم','Hide name')}</label>
     <label class="mod-hide-check"><input type="checkbox" id="modHideAvatar">${L('إخفاء صورة البروفايل','Hide profile picture')}</label>
     <label class="mod-hide-check"><input type="checkbox" id="modHideBg">${L('إخفاء الخلفية','Hide background')}</label>
     <button type="button" id="modHideSend" class="mod-ban-confirm" onclick="sendHideProfile()">${L('موافق','OK')}</button>
     <div class="mod-ws-foot"><button type="button" class="mod-ws-back" onclick="profileModerationMenu(${cid},${uid},${!!st.white})">${L('رجوع','Back')}</button></div></div>`,'mod-ban-sheet',st.white);
    const ta=$('#modHideReason');if(ta)ta.focus();
  }catch(e){toast(e.message);}
}
async function sendHideProfile(){
  const st=hideProfileState;if(!st)return;
  const reason=(($('#modHideReason')||{}).value||'').trim();
  const hide={name:!!($('#modHideName')||{}).checked,avatar:!!($('#modHideAvatar')||{}).checked,bg:!!($('#modHideBg')||{}).checked};
  if(reason.length<3){toast(L('اكتب سبب الحجب','Write the reason for hiding'));return;}
  if(!hide.name&&!hide.avatar&&!hide.bg){toast(L('اختر ما تريد حجبه: الاسم أو صورة البروفايل أو الخلفية','Choose what to hide: name, profile picture, or background'));return;}
  const btn=$('#modHideSend');if(btn)btn.disabled=true;
  try{
    await post(`/api/communities/${st.cid}/moderate`,{action:'hide-profile',userId:st.uid,reason,hide});
    const cid=st.cid,uid=st.uid;hideProfileState=null;closeSheet();
    toast(L('تم حجب البروفايل','Profile hidden'));
    openMemberProfile(cid,uid);
  }catch(e){if(btn)btn.disabled=false;toast(e.message);}
}
async function moderateFromProfile(cid,uid,action){
  const needsReason=['warn','mute','kick','ban','hide-posts','hide-profile','reset-profile'].includes(action);
  if(action==='restore-profile'&&!confirm(L('إعادة بروفايل هذا العضو؟ بيرجع اسمه وصورته وكل شي كان قبل إعادة التعيين.','Restore this member\'s profile? Their name, picture and everything from before the reset will come back.','¿Restaurar el perfil de este miembro? Volverán su nombre, foto y todo lo anterior al restablecimiento.','Restaurar o perfil deste membro? O nome, a foto e tudo de antes da redefinição voltarão.','Восстановить профиль этого участника? Вернутся его имя, фото и всё, что было до сброса.')))return;
  if(action==='reset-profile'&&!confirm(L('إعادة تعيين بروفايل هذا العضو في المجتمع؟ ستشيل صورة بروفايله واسمه وخلفيته وكل شي ببروفايله، ويصير اسمه الظاهر «عضو مخالف» حتى يعدل بروفايله بنفسه.','Reset this member\'s community profile? Their profile picture, name, background and everything on their profile will be removed, and their displayed name becomes “Violating Member” until they edit their own profile.')))return;
  const reason=needsReason?prompt(L('سبب الإجراء','Action reason'),L('مخالفة قوانين المجتمع','Breaking community rules')):'';
  if(reason===null)return;
  if(needsReason&&reason.trim().length<3){toast(L('اكتب سببًا واضحًا للإجراء','Write a clear reason for this action'));return;}
  let durationMinutes=60;
  if(action==='mute'){
    const mins=prompt(L('مدة الكتم بالدقائق','Mute duration in minutes'),'60');
    if(mins===null)return;
    durationMinutes=Math.max(5,Math.min(43200,parseInt(mins,10)||60));
  }
  try{
    await post(`/api/communities/${cid}/moderate`,{action,userId:uid,reason,durationMinutes});
    closeSheet();toast(action==='reset-profile'?L('تمت إعادة تعيين البروفايل — صار «عضو مخالف»','Profile reset — now “Violating Member”'):action==='restore-profile'?L('رجع بروفايل العضو — اسمه وصورته وكل شي','Member profile restored — name, picture and everything','Perfil restaurado: nombre, foto y todo','Perfil restaurado — nome, foto e tudo','Профиль восстановлен — имя, фото и всё остальное'):L('تم تنفيذ الإجراء','Action completed'));
    if(action==='kick')openCommunity(cid);else openMemberProfile(cid,uid);
  }catch(e){toast(e.message);}
}
window.__profileToolsChunk={openProfileVisitors,openDonate,profileModerationMenu,openEditTitles,openWarningStrike,openBanConfirm,openUnban,openHideProfile,moderateFromProfile};
