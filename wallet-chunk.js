/* wallet chunk: lazy-loaded by app.js on first use. */
async function openWallet(returnAction){
  if(returnAction)walletReturn=returnAction;
  clearTimers();closeDrawer();closeSheet();closeChatProfile();
  try{const d=await api('/api/wallet');walletData=d.wallet;me.coins=walletData.coins;me.plus=walletData.plus;me.plusUntil=walletData.plusUntil;}
  catch(e){toast(e.message);return;}
  walletPage='main';renderWallet();
}
function walletBack(){
  // One step back to wherever the wallet was opened from; the stored
  // return action is only a fallback when there is no previous screen.
  return navBackInternal(()=>{
    const a=walletReturn||'discover';
    if(a==='store')return renderStore();
    if(a.startsWith('member:')){const[,cid,uid]=a.split(':');return openMemberProfile(+cid,+uid);}
    if(a.startsWith('global:'))return openGlobalProfile(+a.split(':')[1]);
    if(a.startsWith('community:'))return openCommunity(+a.split(':')[1]);
    if(isCommunityLocked())return openCommunity(lockedCommunityId,commTab||'trend',true);
    return setTab('discover',true,{reset:true});
  });
}
function walletHeader(title,backAction){
  return `<div class="wallet-head"><button class="wallet-head-btn" aria-label="${L('رجوع','Back','Volver','Voltar','Назад')}" onclick="${backAction}">${icon('back',27)}</button>
    <h1>${esc(title)}</h1><button class="wallet-head-btn" aria-label="${L('مساعدة المحفظة','Wallet help','Ayuda de la billetera','Ajuda da carteira','Справка о кошельке')}" onclick="walletHelp()">${icon('help',27)}</button></div>`;
}
function walletHelp(){
  openSheet(`<h3>${L('محفظتي','My Wallet','Mi billetera','Minha carteira','Мой кошелёк')}</h3><p class="muted" style="line-height:1.9;color:#3d4463">${L('عملات Ruckus تنكسب من عجلة الحظ اليومية وتسجيل الحضور والألعاب والهدايا، وتنصرف في المتجر وحزم الملصقات والبوست وRuckus+. شراء الحزم بالريال غير مفعّل بعد، فما ينخصم منك شيء عند الضغط على أسعار SAR. كل حركة تنحفظ في السجل.','Ruckus coins are earned from the daily wheel, check-ins, games and gifts, and spent in the store, sticker packs, boosts and Ruckus+. Buying packs with SAR is not enabled yet, so tapping SAR prices charges you nothing. Every movement is saved in History.','Las monedas Ruckus se ganan en la ruleta diaria, registros, juegos y regalos, y se gastan en la tienda, stickers, impulsos y Ruckus+. Comprar con SAR aún no está activado. Todo movimiento se guarda en el historial.','Moedas Ruckus vêm da roleta diária, check-ins, jogos e presentes, e são gastas na loja, figurinhas, boosts e Ruckus+. Comprar com SAR ainda não está ativo. Todo movimento fica no histórico.','Монеты Ruckus зарабатываются в ежедневном колесе, за отметки, игры и подарки и тратятся в магазине, на стикеры, бусты и Ruckus+. Покупка за SAR пока не включена. Все операции сохраняются в истории.')}</p>
  <button class="sheet-item" onclick="closeSheet()">${L('تمام','Done','Listo','Pronto','Готово')}</button>`);
}
function renderWallet(){
  if(!walletData)return;
  recordScreen({type:'wallet',page:walletPage||'main',returnAction:walletReturn,cid:isCommunityLocked()?lockedCommunityId:null});
  if(walletPage==='history')return renderWalletHistory();
  if(walletPage==='subscriptions')return renderWalletSubscriptions();
  if(walletPage==='gifts')return renderWalletGifts();
  const w=walletData,s=w.supporter,e=w.earn;
  const earnRow=(title,sub,count,action,label,done)=>`<div class="wallet-earn">
    <span class="wallet-earn-coin">${icon('coins',24)}</span><div class="grow"><b>${title}</b><div>${sub}</div></div>
    <span class="wallet-count">${count}</span><button class="wallet-earn-btn" ${done?'disabled':''} onclick="${action}">${label}</button></div>`;
  view.innerHTML=`<div class="wallet-page">
   <div class="wallet-top">${walletHeader(L('محفظتي','My Wallet','Mi billetera','Minha carteira','Мой кошелёк'),'walletBack()')}
    <div class="wallet-balance">${icon('coins',64)}<b>${w.coins}</b></div>
    <div class="wallet-total">${L('إجمالي العملات','Total Coins','Monedas totales','Total de moedas','Всего монет')}</div>
    <button class="wallet-plus" onclick="walletPage='subscriptions';renderWallet()">
      <span class="wallet-plus-badge">${plusMark()}Ruckus+</span>
      <span>${w.plus?L('عضوية Ruckus+ مفعّلة — اضغط لعرض مزاياك.','Your Ruckus+ is active — tap to see your benefits.','Tu Ruckus+ está activo: toca para ver tus ventajas.','Seu Ruckus+ está ativo: toque para ver os benefícios.','Ваш Ruckus+ активен — нажмите, чтобы увидеть преимущества.'):L('اضغط هنا لعرض مزايا Ruckus+.','Tap here to see your Ruckus+ benefits.','Toca aquí para ver tus ventajas Ruckus+.','Toque aqui para ver os benefícios do Ruckus+.','Нажмите, чтобы увидеть преимущества Ruckus+.')}</span>
      <span class="wallet-plus-arrow">${icon('back',22)}</span></button>
   </div>
   <div class="wallet-tabs">
     <button onclick="walletPage='subscriptions';renderWallet()"><span class="wallet-tab-ic green">${icon('refresh',24)}</span>${L('الاشتراكات','Subscriptions','Suscripciones','Assinaturas','Подписки')}</button>
     <button onclick="walletPage='history';renderWallet()"><span class="wallet-tab-ic blue">${icon('history',24)}</span>${L('السجل','History','Historial','Histórico','История')}</button>
   </div>
   <div class="wallet-section-title">${L('اكسب عملات','Earn Coins','Gana monedas','Ganhe moedas','Заработать монеты')}</div>
   ${earnRow(L('عجلة الحظ اليومية','Daily lucky wheel'),L('لفة واحدة كل يوم وجوائز ريالات وشعبية','One spin a day for coin and popularity prizes'),e.wheel&&e.wheel.unlimited?L('لانهائية ∞','Unlimited ∞'):e.wheel&&e.wheel.spinsAvailable?e.wheel.spinsAvailable+' '+L('لفة متاحة','spin available'):L('رجع بكرة','Come back tomorrow'),'openWheel(isCommunityLocked()?lockedCommunityId:null)',L('العب','Spin'),!(e.wheel&&e.wheel.spinsAvailable))}
   ${earnRow(L('سجّل حضورك في المجتمعات','Check in to communities','Regístrate en comunidades','Faça check-in nas comunidades','Отмечайтесь в сообществах'),L('اكسب 10 عملات عن كل مجتمع','Earn 10 coins per community','Gana 10 monedas por comunidad','Ganhe 10 moedas por comunidade','10 монет за каждое сообщество'),e.checkinDone+'/'+e.checkinTotal+' '+L('اليوم','today','hoy','hoje','сегодня'),'walletCheckinAll()',e.checkinTotal&&e.checkinDone>=e.checkinTotal?L('تم','Done','Listo','Pronto','Готово'):L('تسجيل الحضور','Check in','Registrar','Check-in','Отметиться'),!e.checkinTotal||e.checkinDone>=e.checkinTotal)}
   ${earnRow(L('شاهد إعلان واكسب','Watch ads & earn'),L('شاهد إعلانات بدون حد، وكل إعلان يعطيك من 2 إلى 5 ريالات على حسب طوله','Watch unlimited ads; each gives 2 to 5 coins depending on its length'),L('لانهائية ∞','Unlimited ∞'),'openRewardedAdTest()',L('شاهد','Watch'),false)}
   <div class="wallet-supporter">
     <div class="row"><span style="color:#555">${icon('star-o',20)}</span><b>${L('مستوى الداعم','Supporter level','Nivel de apoyo','Nível de apoiador','Уровень поддержки')}</b><span class="grow"></span><span>${s.points} ${L('نقطة','points','puntos','pontos','очков')}</span></div>
     <p>${L('شكرًا لدعمك Ruckus. صرف العملات في المتجر وحزم الملصقات والبوست والهدايا وRuckus+ يكسبك نقاط داعم. عند 50 نقطة توصل المستوى 1؛ وإذا انطلق شراء العملات بالمال الحقيقي، مستويات الداعم بتضيف عملات إضافية على مشترياتك.','Thanks for supporting Ruckus. Spending coins in the store, on sticker packs, boosts, gifts and Ruckus+ earns supporter points. At 50 points you reach level 1; when real-money coin purchases launch, supporter levels will add bonus coins to those purchases.','Gracias por apoyar a Ruckus. Gastar monedas en la tienda, stickers, impulsos, regalos y Ruckus+ te da puntos de apoyo. Con 50 puntos llegas al nivel 1; cuando se lance la compra con dinero real, los niveles de apoyo añadirán monedas extra.','Obrigado por apoiar o Ruckus. Gastar moedas na loja, figurinhas, boosts, presentes e Ruckus+ rende pontos de apoiador. Com 50 pontos você chega ao nível 1; quando a compra com dinheiro real lançar, os níveis darão moedas extras.','Спасибо за поддержку Ruckus. Траты монет в магазине, на стикеры, бусты, подарки и Ruckus+ дают очки поддержки. На 50 очках — уровень 1; когда запустится покупка за реальные деньги, уровни поддержки будут добавлять бонусные монеты.')}</p>
     <div class="wallet-progress"><i style="width:${s.progress}%"></i></div>
     <p>${s.nextLevel?L('باقي '+s.pointsToNext+' نقطة للمستوى '+s.nextLevel+' (+'+s.nextBonusPercent+'٪ عملات إضافية على مشترياتك الجاية). كل صرف عملات موثق يضيف نقاطًا.',s.pointsToNext+' points to level '+s.nextLevel+' (+'+s.nextBonusPercent+'% future purchase bonus). Every documented coin spend adds points.','Faltan '+s.pointsToNext+' puntos para el nivel '+s.nextLevel+' (+'+s.nextBonusPercent+'% de bono en compras futuras). Cada gasto de monedas suma puntos.','Faltam '+s.pointsToNext+' pontos para o nível '+s.nextLevel+' (+'+s.nextBonusPercent+'% de bônus em compras futuras). Cada gasto de moedas soma pontos.','Осталось '+s.pointsToNext+' очков до уровня '+s.nextLevel+' (+'+s.nextBonusPercent+'% бонус к будущим покупкам). Каждая трата монет добавляет очки.'):L('وصلت مستوى الداعم '+s.level+' (+'+s.bonusPercent+'٪ عملات إضافية على مشترياتك الجاية).','You reached Supporter level '+s.level+' (+'+s.bonusPercent+'% future purchase bonus).','Llegaste al nivel de apoyo '+s.level+' (+'+s.bonusPercent+'% de bono en compras futuras).','Você alcançou o nível de apoiador '+s.level+' (+'+s.bonusPercent+'% de bônus em compras futuras).','Вы достигли уровня поддержки '+s.level+' (+'+s.bonusPercent+'% бонус к будущим покупкам).')}</p>
   </div>
   ${isNativeAndroidApp()?'':`<div class="wallet-section-title">${L('اشترِ عملات','Buy Coins','Comprar monedas','Comprar moedas','Купить монеты')}</div>
   <div class="wallet-packs">${w.packs.map(p=>`<div class="wallet-pack">
      <span class="wallet-pack-coin">${icon('coins',32)}</span>
      <div class="grow"><b>${p.coins} ${L('عملة','Coins','monedas','moedas','монет')}</b>${p.bonus?`<div>${p.base} + ${p.bonus}</div>`:''}</div>
      <button onclick="walletBuyPack('${p.id}')">SAR ${p.priceSar.toFixed(2)}</button></div>`).join('')}</div>
   <p class="wallet-pay-note">${L('الدفع آمن عبر Gumroad بالبطاقة أو Apple Pay — اكتب يوزرك في Ruckus عند الدفع عشان توصلك العملات تلقائيًا.','Secure payment via Gumroad by card or Apple Pay — enter your Ruckus username at checkout so coins arrive automatically.')}</p>`}
   <button class="wallet-store-btn" onclick="walletVisitStore()">${icon('star',18)} ${L('زيارة المتجر','Visit the store','Visitar la tienda','Visitar a loja','Перейти в магазин')} ${icon('star',18)}</button>
  </div>`;
  window.scrollTo(0,0);
}
async function walletReload(page){
  const d=await api('/api/wallet');walletData=d.wallet;me.coins=walletData.coins;me.plus=walletData.plus;me.plusUntil=walletData.plusUntil;
  walletPage=page||'main';renderWallet();
}

async function walletOwnerMint(){
  const amount=Math.trunc(+(($('#ownerMintAmount')||{}).value)||0);
  if(amount<1){toast(L('أدخل مبلغًا موجبًا صحيحًا','Enter a valid positive amount'));return;}
  if(!confirm(L('تأكيد إضافة ','Confirm adding ')+amount+L(' عملة إلى رصيدك؟',' coins to your balance?')))return;
  try{
    const d=await post('/api/wallet/owner-mint',{amount});
    walletData=d.wallet;me.coins=d.coins;walletPage='main';renderWallet();
    toast(L('انضافت ','Added ')+amount+L(' عملة إلى رصيدك',' coins to your balance'));
  }catch(e){toast(e.message);}
}
async function walletCheckinAll(){
  try{const d=await post('/api/checkin-all');me.coins=d.coins;toast(d.count?L('سجلت حضورك في '+d.count+' مجتمع'+(d.reward?' وربحت '+d.reward+' ريالات':' — ريالات الحضور مرة واحدة باليوم'),'Checked in to '+d.count+' communities'+(d.reward?' and earned '+d.reward+' coins':' — check-in coins are once a day'),'Registro en '+d.count+' comunidades'+(d.reward?' y ganaste '+d.reward+' monedas':' — las monedas de registro son una vez al día')):L('حضورك مسجل اليوم خلاص','Already checked in today','Ya registraste hoy'));await refreshBoot();await walletReload('main');}
  catch(e){toast(e.message);}
}
function walletPlayGames(){
  if(isCommunityLocked())return openCommunityGames(lockedCommunityId);
  gameComm=null;setTab('games',true);
}
function walletBuyPack(id){
  if(isNativeAndroidApp())return;
  const p=(walletData&&walletData.packs||[]).find(x=>x.id===id);
  if(!p||!p.gumroad){toast(L('الدفع غير متاح حاليًا','Payment unavailable'));return;}
  const url=p.gumroad+'?wanted=true'+(me&&me.email?'&email='+encodeURIComponent(me.email):'');
  openSheet(`<div style="text-align:center;padding:4px 2px">
   <div style="font-size:40px">🔒</div>
   <h3 style="margin:6px 0">${L('دفع آمن وموثوق','Safe & trusted checkout')}</h3>
   <p class="muted" style="line-height:1.9">${L('بتدفع '+p.coins+' عملة بـ'+p.priceSar.toFixed(2)+' ريال عبر Gumroad، منصة دفع عالمية موثوقة. بيانات بطاقتك ما تمر علينا ولا تنحفظ عندنا، والدفع مشفّر بالكامل.','You pay SAR '+p.priceSar.toFixed(2)+' for '+p.coins+' coins via Gumroad, a trusted global checkout. Your card details never pass through or get stored by us, and payment is fully encrypted.')}</p>
   <p class="muted" style="line-height:1.9">${L('اكتب يوزرك في Ruckus عند الدفع عشان توصلك العملات.','Enter your Ruckus username at checkout so coins reach you.')}</p>
   <button class="btn gold" style="width:100%;border-radius:8px;padding:15px" onclick="window.open('${url}','_blank');closeSheet()">${L('متابعة للدفع الآمن','Continue to secure checkout')}</button>
   <button class="plus-cancel" onclick="closeSheet()">${L('إلغاء','Cancel')}</button></div>`);
}
function walletVisitStore(){
  if(isCommunityLocked()){toast(L('المتجر العالمي بعد Exit من القائمة الجانبية — داخل المجتمع تقدر تشتري حزم الملصقات من لوحة الملصقات','The global store is after Exit in the side menu — inside a community you can buy sticker packs from the sticker panel','La tienda global está tras Salir en el menú lateral; dentro de una comunidad puedes comprar stickers desde el panel','A loja global fica após Sair no menu lateral — dentro da comunidade você compra figurinhas pelo painel','Глобальный магазин — после Exit в боковом меню; внутри сообщества стикеры покупаются в панели стикеров'));return;}
  tab='store';document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab==='store'));renderStore();
}
const WALLET_TX_TITLES={
 'Ruckus+ Membership':['عضوية Ruckus+','Ruckus+ Membership','Membresía Ruckus+','Assinatura Ruckus+','Подписка Ruckus+'],
 'Props Sent':['هدية مرسلة','Props Sent','Props enviados','Props enviados','Подарок отправлен'],
 'Props Received':['هدية مستلمة','Props Received','Props recibidos','Props recebidos','Подарок получен'],
 'تبرع مرسل':['تبرع مرسل','Donation sent','Donación enviada','Doação enviada','Донат отправлен'],
 'تبرع مستلم':['تبرع مستلم','Donation received','Donación recibida','Doação recebida','Донат получен'],
 'عملات ترحيبية':['عملات ترحيبية','Welcome coins','Monedas de bienvenida','Moedas de boas-vindas','Приветственные монеты'],
 'زيادة عملات خاصة':['زيادة عملات خاصة','Private coin top-up','Recarga privada de monedas','Recarga privada de moedas','Личное пополнение монет']};
function walletTxTitle(x){
  const row=WALLET_TX_TITLES[String(x.title||'').trim()];
  return row?L(row[0],row[1],row[2],row[3],row[4]):(x.title||'');
}
function walletTxRow(x){
  const other=x.counterparty;
  const visual=other?avatar(other,48):`<span class="wallet-tx-ic">${icon(x.gift?'gift':x.amount>0?'coins':'store',24)}</span>`;
  const time=new Date(x.createdAt).toLocaleTimeString(locale(),{hour:'numeric',minute:'2-digit'});
  return `<div class="wallet-tx">${visual}<div class="grow"><b>${esc(walletTxTitle(x))}</b><div>${esc(x.description||x.communityName||'')}</div></div>
    <div class="wallet-tx-side"><span>${time}</span><b class="${x.amount>0?'plus':'minus'}">${x.amount>0?'+':''}${x.amount}</b></div></div>`;
}
function walletGroupedHistory(list){
  if(!list.length)return '<p class="wallet-empty">'+L('لا حركات عملات بعد — أول مكافأة أو شراء بيظهر هنا.','No coin activity yet — your first reward or purchase will appear here.','Aún no hay movimientos: tu primera recompensa o compra aparecerá aquí.','Nenhum movimento ainda: sua primeira recompensa ou compra aparecerá aqui.','Операций пока нет — первая награда или покупка появится здесь.')+'</p>';
  const groups={};
  list.forEach(x=>{
    const d=new Date(x.createdAt),today=new Date(),yesterday=new Date(Date.now()-864e5);
    const key=d.toDateString()===today.toDateString()?L('اليوم','Today','Hoy','Hoje','Сегодня')
      :d.toDateString()===yesterday.toDateString()?L('أمس','Yesterday','Ayer','Ontem','Вчера')
      :d.toLocaleDateString(locale(),{day:'numeric',month:'long',year:'numeric'});
    (groups[key]=groups[key]||[]).push(x);
  });
  return Object.entries(groups).map(([day,rows])=>`<div class="wallet-day">${esc(day)}</div>${rows.map(walletTxRow).join('')}`).join('');
}
function renderWalletHistory(){
  const w=walletData;
  view.innerHTML=`<div class="wallet-page"><div class="wallet-top compact">${walletHeader(L('السجل','History','Historial','Histórico','История'),'navBack()')}</div>
   <button class="wallet-gifts-row" onclick="walletPage='gifts';renderWallet()">
     <span class="wallet-gift-ic">${icon('gift',30)}</span><span class="grow"><b>${L('الهدايا','Gifts','Regalos','Presentes','Подарки')}</b><div>${L('الهدايا اللي وصلتك واللي أرسلتها','Gifts you received and sent','Regalos que recibiste y enviaste','Presentes que você recebeu e enviou','Подарки, которые вы получили и отправили')}</div></span>
     <span class="wallet-chevron">${icon('chev',20)}</span></button>
   ${walletGroupedHistory(w.history||[])}
  </div>`;
  window.scrollTo(0,0);
}
function renderWalletGifts(){
  const w=walletData,candidates=w.giftCandidates||[];
  view.innerHTML=`<div class="wallet-page"><div class="wallet-top compact">${walletHeader(L('الهدايا','Gifts','Regalos','Presentes','Подарки'),'navBack()')}</div>
   <div class="wallet-gift-send"><b>${L('أرسل هدية','Send a gift','Enviar un regalo','Enviar um presente','Отправить подарок')}</b><p>${L('أرسل عملات لمتابِعينك أو من تتابعهم. الهدية تنحفظ عندك وعند المستلم في السجل.','Send coins to your followers or people you follow. The gift is saved for you and the recipient in History.','Envía monedas a tus seguidores o a quienes sigues. El regalo se guarda para ti y para el destinatario en el historial.','Envie moedas para seus seguidores ou quem você segue. O presente fica salvo para você e para quem recebe no histórico.','Отправляйте монеты подписчикам или тем, на кого подписаны. Подарок сохранится у вас и получателя в истории.')}</p>
    ${candidates.length?`<select id="giftUser">${candidates.map(u=>`<option value="${u.id}">${esc(memberDisplayName(u))} ${esc(u.username||'')}</option>`).join('')}</select>
    <div class="row"><input id="giftAmount" type="number" min="1" max="1000" value="10" style="margin:0"><button class="btn gold" id="giftSendBtn" onclick="walletSendGift(this)">${L('إرسال الهدية','Send gift','Enviar regalo','Enviar presente','Отправить подарок')}</button></div>`
    :'<p>'+L('تابع عضوًا أو خلّ أحدًا يتابعك عشان تقدر ترسل له هدية.','Follow a member or get a follower so you can send them a gift.','Sigue a un miembro o consigue un seguidor para poder enviarle un regalo.','Siga um membro ou ganhe um seguidor para poder enviar um presente.','Подпишитесь на участника или дождитесь подписчика, чтобы отправлять подарки.')+'</p>'}
   </div>
   ${walletGroupedHistory(w.gifts||[])}
  </div>`;
  window.scrollTo(0,0);
}
async function walletSendGift(btn){
  if(walletGiftSending)return;
  const userId=+($('#giftUser')||{}).value,amount=Math.trunc(+($('#giftAmount')||{}).value||0);
  if(!userId||amount<1){toast(L('اختر المستلم ومبلغًا صحيحًا','Choose a recipient and a valid amount','Elige destinatario y un monto válido','Escolha o destinatário e um valor válido','Выберите получателя и сумму'));return;}
  /* One clientId per gift attempt: a double-tap or retry after a
     network failure reuses it, so the server dedupes instead of
     charging twice. Cleared only on success. */
  if(!walletGiftClientId)
    walletGiftClientId='gift'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
  walletGiftSending=true;
  const sendBtn=btn||$('#giftSendBtn');if(sendBtn)sendBtn.disabled=true;
  try{
    const d=await post('/api/wallet/gift',{userId,amount,clientId:walletGiftClientId,
      communityId:isCommunityLocked()?lockedCommunityId:null,roomId:curRoomFx?curRoomFx.roomId:null});
    walletGiftClientId='';
    walletData=d.wallet;me.coins=d.coins;toast(L('انرسلت الهدية','Gift sent','Regalo enviado','Presente enviado','Подарок отправлен'));walletPage='gifts';renderWallet();
  }catch(e){toast(serverErrorText(e.message));}
  walletGiftSending=false;
  const b=$('#giftSendBtn');if(b)b.disabled=false;
}
function renderWalletSubscriptions(){
  const w=walletData,plan=w.plusPlan||{price:500,days:30};
  const canRenew=!w.plus||(+w.plusUntil||0)-Date.now()<=3*864e5,renewOpensAt=(+w.plusUntil||0)-3*864e5;
  view.innerHTML=`<div class="wallet-page"><div class="wallet-top compact">${walletHeader(L('اشتراكاتي','My Subscriptions','Mis suscripciones','Minhas assinaturas','Мои подписки'),'navBack()')}</div>
   ${w.plus?`<div class="wallet-sub-card"><span class="wallet-plus-badge">${plusMark()}Ruckus+</span>
      <h2>${L('Ruckus+ مفعّلة','Ruckus+ active','Ruckus+ activo','Ruckus+ ativo','Ruckus+ активен')}</h2><p>${L('فعّالة حتى','Active until','Activo hasta','Ativo até','Активен до')} ${new Date(w.plusUntil).toLocaleDateString(locale(),{dateStyle:'long'})}</p>
      <ul><li>${L('شارة S+ الذهبية اللامعة بجانب اسمك','Shiny golden S+ badge next to your name','Insignia dorada S+ junto a tu nombre','Distintivo dourado S+ ao lado do seu nome','Золотой значок S+ рядом с именем')}</li><li>${L('إطار وفقاعة حصريان','Exclusive frame & bubble','Marco y burbuja exclusivos','Moldura e bolha exclusivas','Эксклюзивные рамка и пузырь')}</li><li>${L('عجلة حظ يومية بجوائز ريالات وشعبية','Daily lucky wheel with coin and popularity prizes','Ruleta diaria con premios de monedas y popularidad','Roleta diária com prêmios de moedas e popularidade','Ежедневное колесо с призами монет и популярности')}</li></ul>
      ${canRenew?'':`<p>${L('التجديد يفتح بآخر 3 أيام قبل الانتهاء، من','Renewal opens in the last 3 days before expiry, from','La renovación abre en los últimos 3 días antes de vencer, desde','A renovação abre nos últimos 3 dias antes de vencer, a partir de','Продление открывается за 3 дня до окончания, с')} ${new Date(renewOpensAt).toLocaleDateString(locale(),{dateStyle:'long'})}</p>`}
      <button class="wallet-store-btn" onclick="walletRenewPlus(this)">${L('تجديد بـ'+plan.price+' عملة','Renew for '+plan.price+' coins','Renovar por '+plan.price+' monedas','Renovar por '+plan.price+' moedas','Продлить за '+plan.price+' монет')}</button>
      ${isNativeAndroidApp()?'':`<button class="wallet-store-btn" style="background:#111827;margin-top:9px" onclick="if(!plusRenewalBlocked())window.open('https://ruckusar.gumroad.com/l/ebatlc?wanted=true'+(me&&me.email?'&email='+encodeURIComponent(me.email):''),'_blank')">🔒 ${L('جدّد بالبطاقة — 9.99 ريال شهريًا','Renew by card — SAR 9.99/month','Renovar con tarjeta — 9,99 SAR/mes','Renovar no cartão — 9,99 SAR/mês','Продлить картой — 9,99 SAR/месяц')}</button>`}</div>`
    :`<p class="wallet-empty">${L('ما عندك اشتراكات بعد.','You don’t have any subscriptions yet.','Aún no tienes suscripciones.','Você ainda não tem assinaturas.','У вас пока нет подписок.')}</p>
      <div class="wallet-sub-card"><span class="wallet-plus-badge">${plusMark()}Ruckus+</span>
      <h2>Ruckus+</h2><p>${isNativeAndroidApp()?L(plan.price+' عملة لمدة '+plan.days+' يومًا.',plan.price+' coins for '+plan.days+' days.',plan.price+' monedas por '+plan.days+' días.',plan.price+' moedas por '+plan.days+' dias.',plan.price+' монет на '+plan.days+' дн.'):L(plan.price+' عملة أو 9.99 ريال بالبطاقة لمدة '+plan.days+' يومًا.',plan.price+' coins or SAR 9.99 by card for '+plan.days+' days.',plan.price+' monedas o 9,99 SAR con tarjeta por '+plan.days+' días.',plan.price+' moedas ou 9,99 SAR no cartão por '+plan.days+' dias.',plan.price+' монет или 9,99 SAR картой на '+plan.days+' дн.')}</p>
      <ul><li>${L('شارة S+ الذهبية اللامعة بجانب اسمك','Shiny golden S+ badge next to your name','Insignia dorada S+ junto a tu nombre','Distintivo dourado S+ ao lado do seu nome','Золотой значок S+ рядом с именем')}</li><li>${L('إطار وفقاعة حصريان','Exclusive frame & bubble','Marco y burbuja exclusivos','Moldura e bolha exclusivas','Эксклюзивные рамка и пузырь')}</li><li>${L('عجلة حظ يومية بجوائز ريالات وشعبية','Daily lucky wheel with coin and popularity prizes','Ruleta diaria con premios de monedas y popularidad','Roleta diária com prêmios de moedas e popularidade','Ежедневное колесо с призами монет и популярности')}</li></ul>
      <button class="wallet-store-btn" onclick="walletRenewPlus(this)">${L('اشترك بـ'+plan.price+' عملة','Subscribe for '+plan.price+' coins','Suscribirse por '+plan.price+' monedas','Assinar por '+plan.price+' moedas','Подписаться за '+plan.price+' монет')}</button>
      ${isNativeAndroidApp()?'':`<button class="wallet-store-btn" style="background:#111827;margin-top:9px" onclick="if(!plusRenewalBlocked())window.open('https://ruckusar.gumroad.com/l/ebatlc?wanted=true'+(me&&me.email?'&email='+encodeURIComponent(me.email):''),'_blank')">🔒 ${L('اشترك بالبطاقة — 9.99 ريال شهريًا','Subscribe by card — SAR 9.99/month','Suscribirse con tarjeta — 9,99 SAR/mes','Assinar com cartão — 9,99 SAR/mês','Подписка картой — 9,99 SAR/месяц')}</button>`}</div>`}
  </div>`;
  window.scrollTo(0,0);
}
function confirmPlusCoinBuy(plan,onConfirm,onCancel){
  openConfirmSheet({
    title:L('تأكيد الشراء بالعملات','Confirm coin purchase','Confirmar compra con monedas','Confirmar compra com moedas','Подтвердить покупку за монеты'),
    text:L('بينخصم '+plan.price+' عملة من رصيدك مقابل Ruckus+ لمدة '+plan.days+' يومًا. متأكد؟',
      plan.price+' coins will be deducted from your balance for '+plan.days+' days of Ruckus+. Continue?',
      'Se descontarán '+plan.price+' monedas de tu saldo por '+plan.days+' días de Ruckus+. ¿Continuar?',
      plan.price+' moedas serão descontadas do seu saldo por '+plan.days+' dias de Ruckus+. Continuar?',
      'С баланса спишется '+plan.price+' монет за '+plan.days+' дн. Ruckus+. Продолжить?'),
    confirmLabel:L('اشترِ بـ'+plan.price+' عملة','Buy for '+plan.price+' coins','Comprar por '+plan.price+' monedas','Comprar por '+plan.price+' moedas','Купить за '+plan.price+' монет'),
    white:true,onConfirm,onCancel});
}
async function walletRenewPlus(btn){if(plusRenewalBlocked()||plusBuyBusy)return;
  const plan=(walletData&&walletData.plusPlan)||(boot&&boot.plusPlan)||{price:500,days:30};
  confirmPlusCoinBuy(plan,async()=>{
    if(plusBuyBusy)return;plusBuyBusy=true;
    const b=btn&&btn.isConnected?btn:document.querySelector('.wallet-sub-card .wallet-store-btn');
    if(b){b.disabled=true;b.dataset.plusBusy='1';}
    try{const d=await post('/api/store/plus');me=d.user;await walletReload('subscriptions');showPlusCelebration();}
    catch(e){toast(e.message);if(b&&b.isConnected)b.disabled=false;}
    finally{plusBuyBusy=false;}
  });
}

/* Store item names follow the app language (lang), never the section:
   the server sends Arabic names, so map by id for en/es. */
/* ===== Community wallet (owner video 2026-12-25) ===== */
const cwFmt=n=>(+n||0).toLocaleString(locale());
const cwCoin='<img decoding="async" class="cw-coin" src="'+RIYAL_COIN+'" alt="">';
async function openCommunityWallet(cid){
  try{const d=await api('/api/communities/'+cid+'/wallet');cwState={cid,w:d.wallet,members:d.members||[],view:'main'};renderCommunityWallet();}
  catch(e){toast(e.message||'صار خطأ');}
}
function cwHead(title,back){
  return `<div class="cw-head"><button type="button" class="cw-back" onclick="${back}" aria-label="${L('رجوع','Back','Atrás')}">‹</button><b>${title}</b><span style="width:34px"></span></div>`;
}
function renderCommunityWallet(){
  const {cid,w,view}=cwState;
  let body='';
  if(view==='main'){
    body=`${cwHead(L('محفظة المجتمع','Community wallet','Cartera de la comunidad'),'closeSheet()')}
    <div class="cw-card cw-hero">
      <div class="cw-label">${L('العملات في المحفظة','COINS IN THE WALLET','MONEDAS EN LA CARTERA')}</div>
      <div class="cw-balance">${cwCoin}<span>${cwFmt(w.coins)}</span></div>
      <div class="cw-givenow">${L('تقدر تهدي الآن','You can gift now','Puedes regalar ahora')} ${cwCoin} ${cwFmt(w.canGive)}</div>
      <p class="cw-note">${w.enabled
        ?L('تمتلئ بنفسها بـ '+w.sharePct+'٪ مما يُصرف ويُتبرع به في هذا المجتمع، زائد ما يضيفه القادة.','It fills by itself with '+w.sharePct+' % of what\'s spent and tipped in this community, plus what leaders add.','Se llena sola con el '+w.sharePct+' % de lo que se gasta y dona en esta comunidad, más lo que añaden los líderes.')
        :L('المحفظة مطفأة: ما يدخلها شيء ولا أحد يقدر يهدي منها.','The wallet is off: nothing comes in and nobody can give.','La cartera está apagada: no entra nada y nadie puede dar.')}</p>
      <div class="cw-stats">
        <div class="cw-stat"><span>${L('السقف','CAP','TOPE')}</span><b>${cwCoin} ${cwFmt(w.cap)}</b></div>
        <div class="cw-stat"><span>${L('دخل (30 يوم)','CAME IN (30 DAYS)','ENTRÓ (30 DÍAS)')}</span><b>${cwCoin} +${cwFmt(w.in30)}</b></div>
      </div>
      <div class="cw-progress"><i style="width:${w.cap>0?Math.min(100,Math.round(w.coins/w.cap*100)):0}%"></i></div>
      <p class="cw-note dim">${w.cap>0
        ?L('السقف = مدخول آخر شهر كامل ('+cwFmt(w.capInflow||w.cap)+'). أي شيء يدخل فوق السقف ينحرق، ويتحدد من جديد بعد كل شهر.','The cap equals last full month\'s inflow ('+cwFmt(w.capInflow||w.cap)+'). Anything above it burns, and it is set again after each month.','El tope es lo que entró el último mes completo ('+cwFmt(w.capInflow||w.cap)+'). Lo que entra por encima se quema y se fija de nuevo cada mes.')
        :L('السقف يبدأ 0 في أول شهر، وبعد أول شهر كامل يتحدد بمدخول ذاك الشهر.','The cap starts at 0 for the first month; after the first full month it is set by that month\'s inflow.','El tope empieza en 0 el primer mes; tras el primer mes completo se fija con lo que entró ese mes.')}</p>
    </div>
    <div class="cw-card">
      <b class="cw-sec">${L('وش تقدر تسوي','What you can do','Qué puedes hacer')}</b>
      ${w.coins===0?`<p class="cw-note">${L('المحفظة فاضية. تقدر تضيف عملات أو تنتظرها تمتلئ.','The wallet is empty. You can add coins or wait for it to fill.','La cartera está vacía. Puedes añadir monedas o esperar a que se llene.')}</p>`:''}
      ${w.isLeader?`<button type="button" class="cw-btn gold" ${w.canGive>0?'':'disabled'} onclick="cwGo('give')">${icon('gift',20)}${L('إهداء عضو','Gift a member','Regalar a un miembro')}</button>
      <button type="button" class="cw-btn" ${w.addMax>0?'':'disabled'} onclick="cwGo('add')">${cwCoin} ${L('إضافة عملات','Add coins','Añadir monedas')}</button>
      <p class="cw-note dim" style="text-align:center">${L('تجي من عملاتك الشخصية.','Comes from your personal coins.','Sale de tus monedas personales.')}</p>`
      :`<p class="cw-note">${L('الإهداء والإضافة لقادة المجتمع.','Gifting and adding are for community leaders.','Regalar y añadir es para los líderes de la comunidad.')}</p>`}
    </div>
    <button type="button" class="cw-row" onclick="cwGo('log')"><span class="cw-row-ic">${icon('clock',22)}</span><span class="grow"><b>${L('السجل العام','Public log','Registro público')}</b><small>${L('كل ما يدخل ويطلع، ظاهر لكل عضو','Everything that comes in and goes out, visible to every member','Todo lo que entra y sale, visible para cada miembro')}</small></span><span class="cw-chev">‹</span></button>
    ${w.isAgent?`<button type="button" class="cw-row" onclick="cwGo('limits')"><span class="cw-row-ic">${icon('gear',22)}</span><span class="grow"><b>${L('الحدود','Limits','Límites')}</b><small>${L('للوكيل فقط: حدود لكل قائد ولكل عضو','Only the agent: per-leader and per-member limits','Solo el agente: límites por líder y por miembro')}</small></span><span class="cw-chev">‹</span></button>`:''}`;
  }else if(view==='add'){
    body=`${cwHead(L('إضافة عملات','Add coins','Añadir monedas'),"cwGo('main')")}
    <div class="cw-card">
      <div class="cw-label">${L('المبلغ','AMOUNT','CANTIDAD')}</div>
      <input id="cwAddAmt" class="cw-amt" type="number" inputmode="numeric" min="1" max="${w.addMax}" placeholder="0">
      <button type="button" class="cw-chip" onclick="document.getElementById('cwAddAmt').value=${w.addMax}">${w.addMax}</button>
      <p class="cw-note">${L('حتى '+w.addMax+' الآن (حد 100 لكل عملية)','Up to '+w.addMax+' right now (100 per add)','Hasta '+w.addMax+' ahora (100 por vez)')}</p>
      <p class="cw-note dim">${L('العملات تطلع من رصيدك وتقعد في محفظة المجتمع. الإضافة تظهر في السجل العام.','The coins leave your balance and stay in the community wallet. The deposit shows up in the public log.','Las monedas salen de tu saldo y quedan en la cartera de la comunidad. El depósito aparece en el registro público.')}</p>
      <button type="button" class="cw-btn gold" id="cwAddBtn" onclick="cwAdd()">${cwCoin} ${L('إضافة عملات','Add coins','Añadir monedas')}</button>
    </div>`;
  }else if(view==='give'){
    const mem=cwState.members||[];
    body=`${cwHead(L('إهداء عضو','Gift a member','Regalar a un miembro'),"cwGo('main')")}
    <div class="cw-card">
      <p class="cw-note">${L('تقدر تهدي الآن','You can gift now','Puedes regalar ahora')} ${cwCoin} <b>${cwFmt(w.canGive)}</b></p>
      <input id="cwGiveSearch" class="cw-input" placeholder="${L('ابحث عن عضو','Search a member','Buscar miembro')}" oninput="cwFilterMembers(this.value)">
      <div id="cwMembers" class="cw-members">${mem.map(m=>cwMemberRow(m)).join('')||`<p class="cw-note">${L('لا أعضاء','No members','Sin miembros')}</p>`}</div>
      <div class="cw-label" style="margin-top:12px">${L('المبلغ','AMOUNT','CANTIDAD')}</div>
      <input id="cwGiveAmt" class="cw-amt" type="number" inputmode="numeric" min="1" max="${w.canGive}" placeholder="0">
      <button type="button" class="cw-btn gold" id="cwGiveBtn" onclick="cwGive()">${icon('gift',20)}${L('إهداء','Gift','Regalar')}</button>
    </div>`;
  }else if(view==='log'){
    const max=Math.max(1,...(w.inflowDaily||[0]));
    body=`${cwHead(L('السجل العام','Public log','Registro público'),"cwGo('main')")}
    <div class="cw-card">
      <div class="cw-rowline"><span class="cw-label">${L('الدخول، آخر 30 يوم','INFLOW, LAST 30 DAYS','ENTRADAS, ÚLTIMOS 30 DÍAS')}</span><b class="cw-gold">+${cwFmt(w.in30)}</b></div>
      <div class="cw-bars">${(w.inflowDaily||[]).map(v=>`<i style="height:${Math.max(3,Math.round(v/max*64))}px" title="${v}"></i>`).join('')}</div>
      <p class="cw-note dim">${L('عمود لكل يوم: وش رجّعه صرف المجتمع.','One bar per day: what the community\'s spending brought back.','Una barra por día: lo que devolvió el gasto de la comunidad.')}</p>
    </div>
    <div class="cw-card cw-log">
      ${(w.log||[]).map(x=>cwLogRow(x)).join('')||`<p class="cw-note">${L('لا حركات بعد','No movements yet','Sin movimientos aún')}</p>`}
    </div>`;
  }else if(view==='limits'){
    body=`${cwHead(L('الحدود','Limits','Límites'),"cwGo('main')")}
    <div class="cw-card">
      <div class="cw-rowline"><span><b>${L('المحفظة شغالة','Wallet on','Cartera activa')}</b><small class="cw-sub">${L('مطفأة: ما يدخلها شيء ولا أحد يقدر يعطي.','Off: nothing comes in and nobody can give.','Apagada: no entra nada y nadie puede dar.')}</small></span>
      <button type="button" id="cwEnabled" class="cw-switch ${w.enabled?'on':''}" role="switch" aria-checked="${w.enabled}" onclick="this.classList.toggle('on');this.setAttribute('aria-checked',this.classList.contains('on'))"><i></i></button></div>
      <div class="cw-label" style="margin-top:16px">${L('حصة المحفظة','SHARE FOR THE WALLET','PARTE PARA LA CARTERA')}</div>
      <div class="cw-stepper"><button type="button" onclick="cwShare(-1)">−</button><b id="cwShareVal">${w.sharePct} %</b><button type="button" onclick="cwShare(1)">+</button></div>
      <p class="cw-note dim">${L('من كل هدية ومما يُصرف في المجتمع (0 إلى 10٪). عند 0 ما يدخل شيء.','Of every prop and of what is spent in the community (0 to 10%). At 0 nothing comes in.','De cada propina y de lo que se gasta en la comunidad (0 a 10 %). En 0 no entra nada.')}</p>
      ${cwLimitField('cwLeaderDay',L('لكل قائد، كل 24 ساعة','PER LEADER, EVERY 24 H','POR LÍDER, CADA 24 H'),w.limits.leaderDay,L('أكثر ما يقدر قائد واحد يعطيه في يوم.','The most one leader can give in a day.','Lo máximo que un líder puede dar en un día.'))}
      ${cwLimitField('cwLeaderWeek',L('لكل قائد، كل 7 أيام','PER LEADER, EVERY 7 DAYS','POR LÍDER, CADA 7 DÍAS'),w.limits.leaderWeek,L('أكثر ما يقدر قائد واحد يعطيه في أسبوع.','The most one leader can give in a week.','Lo máximo que un líder puede dar en una semana.'))}
      ${cwLimitField('cwMemberMonth',L('لكل عضو، كل 30 يوم','PER MEMBER, EVERY 30 DAYS','POR MIEMBRO, CADA 30 DÍAS'),w.limits.memberMonth,L('أكثر ما يقدر عضو واحد يستلمه من المحفظة.','The most one member can receive from the wallet.','Lo máximo que un miembro puede recibir de la cartera.'))}
      <button type="button" class="cw-btn save" id="cwSaveBtn" onclick="cwSaveLimits()">${L('حفظ','Save','Guardar')}</button>
    </div>`;
  }
  openSheet(`<div class="cw-wrap">${body}</div>`,'cw-sheet');
}
function cwMemberRow(m){
  const sel=cwState.giveTo===m.id;
  return `<button type="button" class="cw-member ${sel?'sel':''}" data-name="${esc((m.name||'')+' '+(m.username||''))}" onclick="cwPick(${m.id})">
    ${m.avatar?`<img decoding="async" src="${esc(m.avatar)}" alt="">`:'<span class="cw-av"></span>'}
    <span class="grow"><b>${esc(m.name||'')}</b>${m.username?`<small>@${esc(String(m.username).replace(/^@/,''))}</small>`:''}</span>${sel?'<b class="cw-gold">✓</b>':''}</button>`;
}
function cwPick(id){cwState.giveTo=id;renderCommunityWallet();}
function cwFilterMembers(q){
  q=String(q||'').toLowerCase();
  document.querySelectorAll('#cwMembers .cw-member').forEach(el=>{
    el.style.display=el.dataset.name.toLowerCase().includes(q)?'':'none';});
}
function cwLogRow(x){
  const ago=cwAgo(x.createdAt);
  let text='';
  if(x.type==='out')text=L(esc(x.fromName)+' أهدى '+x.amount+' عملة لـ '+esc(x.toName),esc(x.fromName)+' gave '+x.amount+' coins to '+esc(x.toName),esc(x.fromName)+' dio '+x.amount+' monedas a '+esc(x.toName));
  else if(x.source==='leader-add')text=L(esc(x.fromName)+' أضاف '+x.amount+' عملة',esc(x.fromName)+' added '+x.amount+' coins',esc(x.fromName)+' añadió '+x.amount+' monedas');
  else text=L('دخل '+x.amount+' من '+(x.source==='donation'?'تبرع':'صرف')+' المجتمع','+'+x.amount+' from community '+(x.source==='donation'?'donation':'spending'),'+'+x.amount+' de '+(x.source==='donation'?'donación':'gasto')+' de la comunidad');
  return `<div class="cw-logrow">
    ${x.fromAvatar?`<img decoding="async" src="${esc(x.fromAvatar)}" alt="">`:'<span class="cw-av"></span>'}
    <span class="grow"><span>${text}</span><small>${ago}${x.burned?' · '+L('انحرق '+x.burned,'burned '+x.burned,'quemado '+x.burned):''}</small></span>
    <b class="${x.type==='in'?'cw-gold':'cw-out'}">${x.type==='in'?'+':'−'}${cwFmt(x.amount)}</b></div>`;
}
function cwAgo(ts){return relTimeText(ts,{daysOnly:true});}
function cwLimitField(id,label,val,hint){
  return `<div class="cw-label" style="margin-top:16px">${label}</div>
  <input id="${id}" class="cw-input" type="number" inputmode="numeric" min="0" value="${val}">
  <p class="cw-note dim">${hint}</p>`;
}
function cwGo(view){cwState.view=view;renderCommunityWallet();}
function cwShare(d){
  const el=document.getElementById('cwShareVal');
  let v=Math.min(10,Math.max(0,parseInt(el.textContent)||0)+d);
  el.textContent=v+' %';
}
const cwClientId=()=>'cw'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
async function cwAdd(){
  const btn=document.getElementById('cwAddBtn');if(btn.disabled)return;btn.disabled=true;
  const amount=Math.trunc(+document.getElementById('cwAddAmt').value||0);
  try{const d=await post('/api/communities/'+cwState.cid+'/wallet-add',{amount,clientId:cwState.addClientId||(cwState.addClientId=cwClientId())});
    cwState.addClientId=null;cwState.w=d.wallet;if(me)me.coins=d.coins;cwState.view='main';renderCommunityWallet();
    toast(L('انضافت للمحفظة','Added to the wallet','Añadido a la cartera'));
  }catch(e){btn.disabled=false;toast(e.message||'صار خطأ');}
}
async function cwGive(){
  const btn=document.getElementById('cwGiveBtn');if(btn.disabled)return;
  if(!cwState.giveTo){toast(L('اختر عضوًا أول','Pick a member first','Elige un miembro'));return;}
  btn.disabled=true;
  const amount=Math.trunc(+document.getElementById('cwGiveAmt').value||0);
  try{const d=await post('/api/communities/'+cwState.cid+'/wallet-give',{userId:cwState.giveTo,amount,clientId:cwState.giveClientId||(cwState.giveClientId=cwClientId())});
    cwState.giveClientId=null;cwState.w=d.wallet;cwState.view='main';renderCommunityWallet();
    toast(L('وصلته العملات','Coins sent','Monedas enviadas'));
  }catch(e){btn.disabled=false;toast(e.message||'صار خطأ');}
}
async function cwSaveLimits(){
  const btn=document.getElementById('cwSaveBtn');if(btn.disabled)return;btn.disabled=true;
  try{const d=await post('/api/communities/'+cwState.cid+'/wallet-limits',{
      enabled:document.getElementById('cwEnabled').classList.contains('on'),
      sharePct:parseInt(document.getElementById('cwShareVal').textContent)||0,
      leaderDay:+document.getElementById('cwLeaderDay').value||0,
      leaderWeek:+document.getElementById('cwLeaderWeek').value||0,
      memberMonth:+document.getElementById('cwMemberMonth').value||0});
    cwState.w=d.wallet;cwState.view='main';renderCommunityWallet();toast(L('انحفظ','Saved','Guardado'));
  }catch(e){btn.disabled=false;toast(e.message||'صار خطأ');}
}

window.__walletChunk={openWallet,renderWallet,walletReload,openCommunityWallet,renderCommunityWallet,confirmPlusCoinBuy};
