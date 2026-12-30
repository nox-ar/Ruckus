let gameFilter='All';
async function openCommunityGames(cid){
  clearTimers();
  const d=await api('/api/communities/'+cid);
  if(!validateCommunityAccess(d.community)){if(!isCommunityLocked())openCommunityInfo(cid);return;}
  curComm=d.community;gameComm=d.community;recordCommunityScreen({type:'games',cid});syncGlobalNav();
  renderGames();
}
/* ---------- in-game chat (match, invite lobby, bot) ---------- */
let gameChatOpen=false,gameChatDraft='',gameMoveBusy=false,gameActionBusy=false,gameLobbyPollKey='',gameLobbyFetchPromise=null;
let botChatMessages=[],botChatOpen=false;
const GAME_QUICK=[['لعبة حلوة!',()=>L('لعبة حلوة!','Good game!','¡Buena partida!','Bom jogo!','Хорошая игра!')],['دورك يا بطل',()=>L('دورك يا بطل','Your turn, champ','Tu turno, campeón','Sua vez, campeão','Твой ход, чемпион')],['قربت أفوز',()=>L('قربت أفوز','Almost winning','Estoy a punto de ganar','Estou quase vencendo','Я почти выиграл')],['حظ أوفر',()=>L('حظ أوفر','Better luck next time','Mejor suerte la próxima','Mais sorte da próxima vez','Повезёт в следующий раз')],['ريماتش؟',()=>L('ريماتش؟','Rematch?','¿Revancha?','Revanche?','Реванш?')],['شكرًا على اللعب',()=>L('شكرًا على اللعب','Thanks for playing','Gracias por jugar','Obrigado por jogar','Спасибо за игру')]];
const gameQuickLabel=body=>{const q=GAME_QUICK.find(x=>x[0]===body);return q?q[1]():body;};
function gameChatMessagesHtml(chat){
  const msgs=(chat&&chat.messages)||[];
  if(!msgs.length)return '<p class="muted" style="text-align:center;padding:8px">'+L('ابدأ الشات مع خصمك — رسالة، عبارة سريعة، أو ملصق.','Start chatting with your opponent — a message, a quick phrase, or a sticker.','Empieza a chatear con tu rival: un mensaje, una frase rápida o un sticker.','Comece a conversar com seu oponente — uma mensagem, frase rápida ou figurinha.','Начните чат с соперником — сообщение, быстрая фраза или стикер.')+'</p>';
  return msgs.map(m=>{
    const mine=m.authorId===me.id;
    const st=m.type==='sticker'?stickerById(m.sticker):null;
    return `<div class="game-chat-msg ${mine?'me':''}"><small>${esc(mine?L('أنت','You','Tú','Você','Вы'):((m.author&&memberDisplayName(m.author))||L('خصمك','Your opponent','Tu rival','Seu oponente','Ваш соперник')))}</small>
      ${m.image?stickerArt({custom:true,image:m.image,label:m.body},72):st?stickerArt(st,64):`<span class="msg-text" dir="auto">${esc(m.type==='quick'?gameQuickLabel(m.body):m.body)}</span>`}
      ${!mine&&gameMatch?`<button title="${L('إبلاغ عن الرسالة','Report message','Reportar mensaje','Denunciar mensagem','Пожаловаться на сообщение')}" style="float:inline-end;opacity:.75" onclick="reportGameChat(${gameMatch.id},${m.id})">${icon('flag',14)}</button>`:''}
    </div>`;
  }).join('');
}
function gameChatHtml(context,chat,opponent){
  const unread=(chat&&chat.unread)||0;
  const stickers=(boot&&boot.stickers||[]).filter(s=>s.owned).slice(0,14);
  return `<section class="game-chat" data-game-chat="${esc(context)}">
    <button class="game-chat-head" onclick="toggleGameChat('${esc(context)}')">${icon('chat',20)}
      <span class="grow">${L('شات اللعبة','Game chat','Chat del juego','Chat do jogo','Чат игры')}${opponent?' '+L('مع','with','con','com','с')+' '+esc(memberDisplayName(opponent)):''}</span>
      ${unread&&!gameChatOpen?`<span class="game-chat-badge" data-game-chat-badge>${unread}</span>`:''}
      ${icon(gameChatOpen?'x':'plus',18)}</button>
    ${gameChatOpen?`<div class="game-chat-body">
      <div class="game-chat-list" data-game-chat-list>${gameChatMessagesHtml(chat)}</div>
      <div class="game-chat-quick">${GAME_QUICK.map(q=>`<button onclick="sendGameChat('${esc(context)}',{quick:'${q[0]}'})">${esc(q[1]())}</button>`).join('')}</div>
      ${stickers.length?`<div class="game-chat-stickers">${stickers.map(st=>`<button title="${esc(st.label)}" onclick="sendGameChat('${esc(context)}',{sticker:'${st.id}'})">${stickerArt(st,42)}</button>`).join('')}</div>`:''}
      <div class="game-chat-form">
        <input data-game-chat-input maxlength="300" placeholder="${L('اكتب لخصمك…','Write to your opponent…','Escribe a tu rival…','Escreva para seu oponente…','Напишите сопернику…')}" value="${esc(gameChatDraft)}"
          oninput="gameChatDraft=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault();sendGameChat('${esc(context)}',{})}">
        <button class="btn green" onclick="sendGameChat('${esc(context)}',{})">${icon('send',18)} ${L('إرسال','Send','Enviar','Enviar','Отправить')}</button>
      </div>
      ${opponent&&opponent.id!==me.id?`<div class="row" style="justify-content:center;gap:8px;margin-top:8px">
        <button class="btn" onclick="reportTarget('user',${opponent.id},${gameScopeId()||'null'})">${icon('flag',16)} ${L('إبلاغ عن اللاعب','Report player','Reportar jugador','Denunciar jogador','Пожаловаться на игрока')}</button>
        <button class="btn red" onclick="blockGameOpponent(${opponent.id})">${icon('ban',16)} ${L('حظر','Block','Bloquear','Bloquear','Заблокировать')}</button></div>`:''}
    </div>`:''}
  </section>`;
}
function scrollGameChat(){
  const list=document.querySelector('[data-game-chat-list]');
  if(list)list.scrollTop=list.scrollHeight;
}
function updateGameChatDom(chat){
  const list=document.querySelector('[data-game-chat-list]');
  if(list){
    const nearBottom=list.scrollHeight-list.scrollTop-list.clientHeight<70;
    list.innerHTML=gameChatMessagesHtml(chat);
    if(nearBottom||gameChatOpen)list.scrollTop=list.scrollHeight;
  }
  const badge=document.querySelector('[data-game-chat-badge]');
  if(badge)badge.textContent=(chat&&chat.unread)||'';
}
async function markGameChatRead(context){
  const [kind,id]=context.split(':');
  try{
    if(kind==='match')await post(`/api/games/matches/${id}/chat-read`);
    else if(kind==='invite')await post(`/api/games/invites/${id}/chat-read`);
  }catch(e){}
}
async function toggleGameChat(context){
  gameChatOpen=!gameChatOpen;
  if(context.startsWith('bot')){const el=$('#botGameChat');if(el)el.innerHTML=botChatHtml(); }
  else if(gameMatch&&context==='match:'+gameMatch.id)renderGameMatch();
  else renderGameLobby();
  if(gameChatOpen){scrollGameChat();await markGameChatRead(context);
    if(gameMatch&&gameMatch.chat)gameMatch.chat.unread=0;
    const input=document.querySelector('[data-game-chat-input]');if(input)input.focus();}
}
async function sendGameChat(context,payload){
  if(gameActionBusy)return;
  const body={...payload};
  if(!body.quick&&!body.sticker){body.text=gameChatDraft.trim();if(!body.text)return toast(L('اكتب رسالة أولًا','Write a message first','Escribe un mensaje primero','Escreva uma mensagem primeiro','Сначала напишите сообщение'));}
  gameActionBusy=true;
  try{
    const [kind,id]=context.split(':');
    if(kind==='match'){
      const d=await post(`/api/games/matches/${id}/chat`,body);
      gameMatch=d.match;gameChatDraft='';renderGameMatch();scrollGameChat();
    }else if(kind==='invite'){
      const d=await post(`/api/games/invites/${id}/chat`,body);
      gameChatDraft='';await fetchGameLobby(true);renderGameLobby();scrollGameChat();
    }
  }catch(e){toast(e.message+' — '+L('جرّب الإرسال مرة ثانية','try sending again','intenta enviarlo de nuevo','tente enviar novamente','попробуйте отправить ещё раз'));}
  finally{gameActionBusy=false;}
}
async function reportGameChat(matchId,msgId){
  const reason=prompt(L('سبب الإبلاغ عن رسالة شات اللعبة:','Reason for reporting this game chat message:','Motivo del reporte de este mensaje del chat del juego:','Motivo da denúncia desta mensagem do chat do jogo:','Причина жалобы на это сообщение в чате игры:'),L('إساءة في شات اللعبة','Abuse in game chat','Abuso en el chat del juego','Abuso no chat do jogo','Оскорбления в чате игры'));
  if(reason===null)return;
  try{await post('/api/report',{targetType:'game-chat',targetId:msgId,matchId,reason});toast(L('وصل بلاغك، شكرًا','Report received, thank you','Reporte recibido, gracias','Denúncia recebida, obrigado','Жалоба получена, спасибо'));}
  catch(e){toast(e.message);}
}
function blockGameOpponent(uid){
  openConfirmSheet({
    title:L('حظر هذا اللاعب؟','Block this player?','¿Bloquear a este jugador?','Bloquear este jogador?','Заблокировать этого игрока?'),
    text:L('بيوقف الشات والدعوات بينكم، وتقدر تفك الحظر بعدين.','Chat and invites between you will stop. You can unblock later.','Se detendrán el chat y las invitaciones entre ustedes. Puedes desbloquear después.','O chat e os convites entre vocês vão parar. Você pode desbloquear depois.','Чат и приглашения между вами прекратятся. Позже можно разблокировать.'),
    confirmLabel:L('حظر','Block','Bloquear','Bloquear','Заблокировать'),
    onConfirm:async()=>{
      try{await post(`/api/users/${uid}/block`,{blocked:true});
        if(typeof globalProfileBlocked!=='undefined')globalProfileBlocked[uid]=true;
        toast(L('تم الحظر','Blocked','Bloqueado','Bloqueado','Заблокировано'));}
      catch(e){toast(e.message);}
    }});
}
function botChatHtml(){
  const chat={messages:botChatMessages,unread:0};
  const stickers=(boot&&boot.stickers||[]).filter(s=>s.owned).slice(0,14);
  return `<section class="game-chat" id="botGameChatInner">
    <button class="game-chat-head" onclick="toggleBotChat()">${icon('chat',20)}<span class="grow">${L('شات مع البوت','Chat with the bot','Chat con el bot','Chat com o bot','Чат с ботом')}</span>${icon(botChatOpen?'x':'plus',18)}</button>
    ${botChatOpen?`<div class="game-chat-body"><div class="game-chat-list" data-game-chat-list>${gameChatMessagesHtml(chat)}</div>
      <div class="game-chat-quick">${GAME_QUICK.map(q=>`<button onclick="sendBotChat({quick:'${q[0]}'})">${esc(q[1]())}</button>`).join('')}</div>
      ${stickers.length?`<div class="game-chat-stickers">${stickers.map(st=>`<button title="${esc(st.label)}" onclick="sendBotChat({sticker:'${st.id}'})">${stickerArt(st,42)}</button>`).join('')}</div>`:''}
      <div class="game-chat-form"><input data-game-chat-input maxlength="300" placeholder="${L('اكتب للبوت…','Write to the bot…','Escribe al bot…','Escreva para o bot…','Напишите боту…')}" value="${esc(gameChatDraft)}"
        oninput="gameChatDraft=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault();sendBotChat({})}">
        <button class="btn green" onclick="sendBotChat({})">${icon('send',18)} ${L('إرسال','Send','Enviar','Enviar','Отправить')}</button></div>
    </div>`:''}</section>`;
}
function toggleBotChat(){
  botChatOpen=!botChatOpen;gameChatOpen=botChatOpen;
  const el=$('#botGameChat');if(el)el.innerHTML=botChatHtml();
  if(botChatOpen)scrollGameChat();
}
function sendBotChat(payload){
  const text=payload.quick||(payload.sticker?(stickerById(payload.sticker)||{}).label:'')||gameChatDraft.trim();
  if(!text)return toast(L('اكتب رسالة أولًا','Write a message first','Escribe un mensaje primero','Escreva uma mensagem primeiro','Сначала напишите сообщение'));
  botChatMessages.push({id:botChatMessages.length+1,authorId:me.id,type:payload.sticker?'sticker':payload.quick?'quick':'text',body:text,sticker:payload.sticker||'',author:{name:me.name}});
  gameChatDraft='';
  const el=$('#botGameChat');if(el)el.innerHTML=botChatHtml();scrollGameChat();
  const replies=[L('لعبة حلوة! كمّل، دورك.','Good game! Keep going, your turn.','¡Buena partida! Sigue, es tu turno.','Bom jogo! Continue, é sua vez.','Хорошая игра! Продолжай, твой ход.'),L('أنا مركز معك، لا تستعجل.','I am focused on you, take your time.','Estoy concentrado en ti, sin prisa.','Estou focado em você, sem pressa.','Я сосредоточен на тебе, не спеши.'),L('حركة ذكية! نشوف مين يفوز.','Smart move! Let us see who wins.','¡Movimiento inteligente! Veamos quién gana.','Jogada inteligente! Vamos ver quem vence.','Умный ход! Посмотрим, кто победит.'),L('تمام، أنا جاهز للريماتش بعدها.','Okay, I am ready for a rematch after this.','Vale, estoy listo para la revancha después.','Beleza, estou pronto para a revanche depois.','Хорошо, я готов к реваншу после этого.')];
  setTimeout(()=>{
    botChatMessages.push({id:botChatMessages.length+1,authorId:0,type:'text',body:replies[Math.floor(Math.random()*replies.length)],author:{name:L('البوت','Bot','Bot','Bot','Бот')}});
    const box=$('#botGameChat');if(box){box.innerHTML=botChatHtml();scrollGameChat();}
  },650);
}

/* ===== Real-player games lobby ===== */
let gameInviteSelection=new Set(),gameInviteSearch='',gameCheckersSelected=null,gameCrazyPending=null,gameLobbySignature='',gameChessSelected=null;
let gameLobbyTab='play',gamePrivateOpen=false,botLevel='normal';
const gameFavs=()=>{try{return new Set(JSON.parse(localStorage.getItem('ruckus-fav-games')||'[]'));}catch(e){return new Set();}};
function toggleGameFav(){const s=gameFavs();s.has(currentGame)?s.delete(currentGame):s.add(currentGame);try{localStorage.setItem('ruckus-fav-games',JSON.stringify([...s]));}catch(e){}const b=$('#glFavBtn');if(b){b.classList.toggle('fav',s.has(currentGame));b.textContent=s.has(currentGame)?'♥':'♡';}toast(s.has(currentGame)?L('انضافت للمفضلة ♥','Added to favorites ♥','Añadido a favoritos ♥','Adicionado aos favoritos ♥','Добавлено в избранное ♥'):L('انشالت من المفضلة','Removed from favorites','Quitado de favoritos','Removido dos favoritos','Удалено из избранного'));}
const GAME_META={
  xo:{name:'إكس أو',icon:'xo',bot:'playXO()',get how(){return L('حط علامتك X في خانة فاضية بالتناوب، وأول من يصفّ ثلاث علامات بخط واحد (أفقي أو عمودي أو قطري) يفوز.','Take turns placing your X in an empty square. The first to line up three marks in a row — horizontally, vertically or diagonally — wins.','Turnaos para poner vuestra X en una casilla vacía. El primero que alinee tres marcas en fila — horizontal, vertical o diagonal — gana.','Revezem colocando seu X em uma casa vazia. Quem alinhar três marcas em linha — horizontal, vertical ou diagonal — vence.','По очереди ставьте X в пустую клетку. Первый, кто выстроит три знака в ряд — по горизонтали, вертикали или диагонали, — побеждает.');}},
  memory:{name:'الذاكرة',icon:'cards',bot:'playMemory()',get how(){return L('اقلب بطاقتين كل مرة وطابِق الأزواج المتشابهة. اللي يجمع أزواج أكثر يفوز، وركّز على أماكن البطاقات اللي شفتها.','Flip two cards at a time and match the pairs. Whoever collects more pairs wins — remember where the cards you saw are.','Voltea dos cartas cada vez y empareja las iguales. Quien junte más pares gana: recuerda dónde estaban las cartas que viste.','Vire duas cartas por vez e combine os pares. Quem juntar mais pares vence — lembre onde estavam as cartas que você viu.','Переворачивайте по две карты и находите пары. Побеждает тот, кто соберёт больше пар, — запоминайте, где лежали увиденные карты.');}},
  dice:{name:'النرد',icon:'dice',bot:'playDice()',get how(){return L('اختر رقمًا من 1 إلى 6 ثم ارمِ النرد؛ إذا طلع رقمك فزت بالجولة.','Pick a number from 1 to 6, then roll the die. If your number comes up, you win the round.','Elige un número del 1 al 6 y tira el dado; si sale tu número, ganas la ronda.','Escolha um número de 1 a 6 e jogue o dado; se sair seu número, você vence a rodada.','Выберите число от 1 до 6 и бросьте кубик; если выпадет ваше число, вы выиграли раунд.');}},
  connect:{name:'أربع في صف',icon:'connect',bot:'playConnect()',get how(){return L('أسقط قرصك في عمود، وأول من يصفّ أربعة أقراص بلونه بخط واحد — أفقي أو عمودي أو قطري — يفوز. انتبه لخصمك واقطع عليه قبل ما يكمل أربعة!','Drop your disc into a column. The first to line up four discs of their colour in a row — horizontally, vertically or diagonally — wins. Watch your opponent and block them before they complete four!','Deja caer tu ficha en una columna. El primero que alinee cuatro fichas de su color en fila — horizontal, vertical o diagonal — gana. ¡Vigila a tu rival y bloquéalo antes de que complete cuatro!','Solte seu disco em uma coluna. Quem alinhar quatro discos da sua cor em linha — horizontal, vertical ou diagonal — vence. Fique de olho no oponente e bloqueie antes que ele complete quatro!','Опускайте фишку в колонку. Первый, кто выстроит четыре фишки своего цвета в ряд — по горизонтали, вертикали или диагонали, — побеждает. Следите за соперником и блокируйте его, пока он не собрал четыре!');}},
  checkers:{name:'الداما',icon:'checkers',bot:'playCheckers()',get how(){return L('حرّك قطعك قطريًا للأمام، واقفز فوق قطع خصمك لأسرها — الأسر إجباري ومتسلسل. اللي يأسر كل قطع خصمه أو يمنعه من الحركة يفوز، والقطعة اللي توصل آخر صف تصير ملكة.','Move your pieces diagonally forward and jump over your opponent pieces to capture them — captures are mandatory and can chain. Capture all their pieces or leave them with no move to win. A piece reaching the last row becomes a king.','Mueve tus piezas en diagonal hacia adelante y salta sobre las de tu rival para capturarlas: la captura es obligatoria y puede encadenarse. Captura todas sus piezas o déjalo sin movimientos para ganar. La pieza que llega a la última fila se convierte en dama.','Mova suas peças na diagonal para frente e pule sobre as do oponente para capturá-las — a captura é obrigatória e pode ser em cadeia. Capture todas as peças dele ou deixe-o sem movimentos para vencer. A peça que chega à última fileira vira dama.','Двигайте шашки по диагонали вперёд и перепрыгивайте через шашки соперника, чтобы их захватить, — взятие обязательно и может быть серийным. Захватите все его шашки или лишите его ходов, чтобы победить. Шашка, дошедшая до последнего ряда, становится дамкой.');}},
  crazy:{name:'ثمانية مجنونة',icon:'cards',bot:'playCrazyEights()',get how(){return L('العب ورقة تطابق اللي على الطاولة باللون أو الرقم، والثمانية ورقة حرة تغيّر بها اللون. أول من يخلص أوراقه يفوز، وإذا ما عندك ورقة مناسبة اسحب.','Play a card that matches the one on the table by suit or rank. An eight is wild and lets you change the suit. First to empty their hand wins; if you have no matching card, draw.','Juega una carta que coincida con la de la mesa en palo o número. El ocho es comodín y te permite cambiar el palo. El primero que se quede sin cartas gana; si no tienes carta válida, roba.','Jogue uma carta que combine com a da mesa no naipe ou no número. O oito é curinga e permite trocar o naipe. Quem ficar sem cartas primeiro vence; se não tiver carta válida, compre.','Ходите картой, совпадающей с картой на столе по масти или рангу. Восьмёрка — дикая карта, ею можно сменить масть. Побеждает первый, кто избавится от всех карт; если подходящей карты нет, берите из колоды.');}},
  rps:{name:'حجر ورقة مقص',icon:'xo',bot:'playRps()',get how(){return L('اختر حجر أو ورقة أو مقص بنفس وقت خصمك: الحجر يكسر المقص، والمقص يقص الورقة، والورقة تغلّف الحجر. الأول يوصل 3 نقاط يفوز بالمباراة.','Pick rock, paper or scissors at the same time as your opponent: rock crushes scissors, scissors cut paper, and paper wraps rock. First to 3 points wins the match.','Elige piedra, papel o tijera al mismo tiempo que tu rival: la piedra rompe la tijera, la tijera corta el papel y el papel envuelve la piedra. El primero que llegue a 3 puntos gana la partida.','Escolha pedra, papel ou tesoura ao mesmo tempo que seu oponente: pedra quebra tesoura, tesoura corta papel e papel embrulha pedra. Quem fizer 3 pontos primeiro vence a partida.','Выбирайте камень, ножницы или бумагу одновременно с соперником: камень ломает ножницы, ножницы режут бумагу, бумага оборачивает камень. Первый, кто наберёт 3 очка, выигрывает матч.');}},
  chess:{name:'شطرنج',icon:'crown',bot:'playChess()',get how(){return L('شطرنج مبسط: حرّك قطعك بقوانينها المعتادة (الجندي خطوة أو خطوتين أول مرة ويأكل قطريًا ويترقّى وزيرًا، والحصان على شكل L، والفيل والقلعة والوزير منزلقة، والملك خطوة). أسر ملك خصمك يفوزك، بدون كش أو تبييت.','Simplified chess: move your pieces by their usual rules (pawn one square, or two on its first move, captures diagonally and promotes to queen; knight in an L; bishop, rook and queen slide; king one square). Capturing your opponent king wins — no check or castling.','Ajedrez simplificado: mueve tus piezas con sus reglas habituales (el peón una casilla, o dos en su primer movimiento, captura en diagonal y corona a dama; el caballo en L; el alfil, la torre y la dama se deslizan; el rey una casilla). Capturar el rey rival te da la victoria, sin jaque ni enroque.','Xadrez simplificado: mova suas peças pelas regras habituais (peão uma casa, ou duas no primeiro movimento, captura na diagonal e promove a dama; cavalo em L; bispo, torre e dama deslizam; rei uma casa). Capturar o rei do oponente vence — sem xeque nem roque.','Упрощённые шахматы: двигайте фигуры по обычным правилам (пешка на одну клетку, или на две первым ходом, бьёт по диагонали и превращается в ферзя; конь буквой Г; слон, ладья и ферзь скользят; король на одну клетку). Захват короля соперника приносит победу — без шаха и рокировки.');}}
};
const gameScopeId=()=>isCommunityLocked()?lockedCommunityId:(gameComm?gameComm.id:null);
async function fetchGameLobby(force=false,summary=false){
  if(gameLobbyFetchPromise&&!force)return gameLobbyFetchPromise;
  const cid=gameScopeId();
  const qs=new URLSearchParams();if(cid)qs.set('communityId',cid);if(summary)qs.set('summary','1');
  gameLobbyFetchPromise=api('/api/games/lobby'+(qs.toString()?'?'+qs:''))
    .then(d=>{
      if(summary&&gameLobby){
        gameLobby={...gameLobby,...d,candidates:gameLobby.candidates,followers:gameLobby.followers,
          following:gameLobby.following,members:gameLobby.members,community:gameLobby.community,games:gameLobby.games,leaderboards:gameLobby.leaderboards};
        return gameLobby;
      }
      gameLobby=d;return d;
    }).finally(()=>{gameLobbyFetchPromise=null;});
  return gameLobbyFetchPromise;
}
function gameLobbySig(d){
  if(!d)return '';
  const inv=i=>[i.id,i.status,i.chat&&i.chat.lastId,i.chat&&i.chat.unread].join(':');
  return JSON.stringify([
    d.queue?[d.queue.id,d.queue.game,Math.floor((Date.now()-d.queue.createdAt)/30000)]:null,
    d.incomingInvites.map(inv),d.outgoingInvites.map(inv),
    d.activeMatches.map(m=>[m.id,m.version,m.chatUnread]),
    (d.candidates||[]).map(u=>[u.id,u.blocked])
  ]);
}
function gameHeader(title,backFn,iconName){
  const cid=gameScopeId();
  return `<div class="topbar"><button class="icon-btn" onclick="${backFn}">‹</button>
    <h2 style="font-size:calc(16px*var(--fs,1))" class="grow">${iconName?icon(iconName,20):''} ${esc(title)}</h2>
    ${cid?`<button class="icon-btn" onclick="openDrawer(${cid})">${icon('menu',18)}</button>`:''}</div>`;
}
function gameLobbyHeader(meta){
  const fav=gameFavs().has(currentGame);
  return `<div class="gl-head"><button class="gl-iconbtn" aria-label="${L('رجوع','Back','Atrás','Voltar','Назад')}" onclick="navBack()">←</button>
    <h2>${esc(gameDisplayName(currentGame,meta.name))}</h2>
    <button id="glFavBtn" class="gl-iconbtn ${fav?'fav':''}" aria-label="${L('المفضلة','Favorite','Favorito','Favorito','Избранное')}" onclick="toggleGameFav()">${fav?'♥':'♡'}</button></div>`;
}
function gameInviteButtons(inv){
  return `<div class="row" style="gap:7px;margin-top:8px">
    <button class="btn green grow" onclick="acceptGameInvite(${inv.id})">${inv.requiresJoin?L('انضم والعب','Join and play','Unirse y jugar','Entrar e jogar','Вступить и играть'):L('قبول واللعب','Accept and play','Aceptar y jugar','Aceitar e jogar','Принять и играть')}</button>
    <button class="btn grow" onclick="rejectGameInvite(${inv.id})">${L('رفض','Decline','Rechazar','Recusar','Отклонить')}</button></div>`;
}
async function renderGames(){
  recordScreen(isCommunityLocked()?{type:'games',cid:lockedCommunityId}:{type:'tab',tab:'games'});
  clearTimers();
  if(isCommunityLocked()&&(!gameComm||gameComm.id!==lockedCommunityId))gameComm=curComm&&curComm.id===lockedCommunityId?curComm:{id:lockedCommunityId,name:L('المجتمع','Community','Comunidad','Comunidade','Сообщество')};
  syncGlobalNav();
  const games=[
    {id:'xo',cat:'Board',icon:'xo',name:'إكس أو',bg:'linear-gradient(150deg,#7c3aed,#2a1e63)'},
    {id:'memory',cat:'Cards',icon:'cards',name:'الذاكرة',bg:'linear-gradient(150deg,#0ea5a4,#134e4a)'},
    {id:'dice',cat:'Dice',icon:'dice',name:'النرد',bg:'linear-gradient(150deg,#e8762d,#7c2d12)'},
    {id:'connect',cat:'Board',icon:'connect',name:'أربع في صف',bg:'linear-gradient(150deg,#2563eb,#172554)'},
    {id:'checkers',cat:'Board',icon:'checkers',name:'الداما',bg:'linear-gradient(150deg,#9a5a2e,#3b2110)'},
    {id:'crazy',cat:'Cards',icon:'cards',name:'ثمانية مجنونة',bg:'linear-gradient(150deg,#db2777,#500724)'},
    {id:'rps',cat:'Board',icon:'xo',name:'حجر ورقة مقص',bg:'linear-gradient(150deg,#db2777,#500724)'},
    {id:'chess',cat:'Board',icon:'crown',name:'شطرنج',bg:'linear-gradient(150deg,#374151,#111827)'}];
  const shown=games.filter(g=>gameFilter==='All'||g.cat===gameFilter);
  view.innerHTML=(gameComm&&isCommunityLocked()?gameHeader(L('ألعاب ','Games ','Juegos ','Jogos ','Игры ')+gameComm.name,'navBack()'):topbar())
  +`<h2 class="sec">${L('الألعاب','Games','Juegos','Jogos','Игры')} ${icon('gamepad',18)}${gameComm?` — ${L('ألعاب مجتمع','Community games','Juegos de la comunidad','Jogos da comunidade','Игры сообщества')} ${esc(gameComm.name)}`:''}</h2>
  <p class="muted" style="padding:0 12px;line-height:1.8">${L('كل لعبة تبدأ من لوبي لاعبين حقيقيين: مطابقة، دعوة متابِعينك، أو تحدّي عضو. البوت خيار صريح أخير، ما يبدأ من نفسه.','Every game starts from a real-player lobby: matchmaking, inviting your followers, or challenging a member. The bot is an explicit last option — it never starts on its own.','Cada juego empieza en un lobby de jugadores reales: emparejamiento, invitar a tus seguidores o retar a un miembro. El bot es una última opción explícita, nunca empieza solo.','Todo jogo começa em um lobby de jogadores reais: pareamento, convidar seus seguidores ou desafiar um membro. O bot é uma última opção explícita — nunca começa sozinho.','Каждая игра начинается из лобби с реальными игроками: подбор соперника, приглашение подписчиков или вызов участнику. Бот — явный последний вариант, сам он не начинается.')}</p>
  <div id="gameLobbySummary"><div class="card muted">${L('جاري تحميل دعواتك ومبارياتك…','Loading your invites and matches…','Cargando tus invitaciones y partidas…','Carregando seus convites e partidas…','Загружаем ваши приглашения и матчи…')}</div></div>
  <div class="tabs">${['All','Board','Dice','Cards'].map(t=>`<button class="tab ${gameFilter===t?'on':''}" onclick="gameFilter='${t}';renderGames()">${{All:L('الكل','All','Todo','Tudo','Все'),Board:L('لوحية','Board','Tablero','Tabuleiro','Настольные'),Dice:L('نرد','Dice','Dados','Dados','Кубики'),Cards:L('ورق','Cards','Cartas','Cartas','Карты')}[t]}</button>`).join('')}</div>
  <div class="game-grid" style="margin-top:10px">
    ${shown.map(g=>`<div class="game-card" style="background:${g.bg};padding:0;overflow:hidden" onclick="openGameLobby('${g.id}')"><img loading="lazy" decoding="async" src="/game-${g.id}.jpg?v=3" style="width:100%;height:110px;object-fit:cover;display:block"><div style="padding:10px"><b>${esc(gameDisplayName(g.id,g.name))}</b><div class="muted">${L('لاعب حقيقي • ادعُ متابِعينك','Real player • Invite your followers','Jugador real • Invita a tus seguidores','Jogador real • Convide seus seguidores','Реальный игрок • Пригласите подписчиков')}</div><div class="muted">${{Board:L('لوحية','Board','Tablero','Tabuleiro','Настольная'),Dice:L('نرد','Dice','Dados','Dados','Кубики'),Cards:L('ورق','Cards','Cartas','Cartas','Карты')}[g.cat]||g.cat}</div></div></div>`).join('')}
  </div>`;
  try{
    const d=await fetchGameLobby();
    const el=$('#gameLobbySummary');if(!el)return;
    el.innerHTML=`<div class="card"><div class="row"><b class="grow">${L('سجلّك ضد لاعبين حقيقيين','Your record vs real players','Tu registro contra jugadores reales','Seu histórico contra jogadores reais','Ваш результат против реальных игроков')}</b><span class="chip">${icon('trophy',18)} ${d.stats.wins} ${L('فوز','wins','victorias','vitórias','побед')}</span><span class="chip">${L('خسارة','Losses','Derrotas','Derrotas','Поражений')} ${d.stats.losses}</span><span class="chip">${L('تعادل','Draws','Empates','Empates','Ничьих')} ${d.stats.draws}</span></div>
      ${d.incomingInvites.length?`<h3 style="margin:12px 0 6px">${L('دعوات وصلتك','Invites for you','Invitaciones para ti','Convites para você','Приглашения для вас')}</h3>${d.incomingInvites.map(inv=>`<div class="comment"><b>${esc(inv.from?inv.from.name:L('لاعب','Player','Jugador','Jogador','Игрок'))}</b> ${L('دعاك للعب','invited you to play','te invitó a jugar','convidou você para jogar','пригласил вас сыграть')} ${esc(gameDisplayName(inv.game,inv.gameName))}${inv.communityName?' '+L('في','in','en','em','в')+' '+esc(inv.communityName):''}${inv.requiresJoin?' — '+L('الدعوة تشمل الانضمام للمجتمع','the invite includes joining the community','la invitación incluye unirse a la comunidad','o convite inclui entrar na comunidade','приглашение включает вступление в сообщество'):''}${gameInviteButtons(inv)}</div>`).join('')}`:''}
      ${d.activeMatches.length?`<h3 style="margin:12px 0 6px">${L('مباريات جارية','Ongoing matches','Partidas en curso','Partidas em andamento','Текущие матчи')}</h3>${d.activeMatches.map(m=>`<button class="btn primary block" style="margin-top:7px" onclick="openGameMatch(${m.id})">${L('كمّل','Continue','Continuar','Continuar','Продолжить')} ${esc(gameDisplayName(m.game,m.gameName))} ${L('ضد','vs','contra','contra','против')} ${esc((m.players.find(p=>p.id!==me.id)||{}).name||L('لاعب','Player','Jugador','Jogador','Игрок'))}</button>`).join('')}`:''}
      ${d.queue?`<p class="muted" style="margin-top:10px">${L('أنت في قائمة انتظار','You are in the queue for','Estás en la cola de','Você está na fila de','Вы в очереди на')} ${esc(gameDisplayName(d.queue.game,d.queue.gameName))}… <button class="btn" onclick="openGameLobby('${d.queue.game}')">${L('افتح اللوبي','Open lobby','Abrir lobby','Abrir lobby','Открыть лобби')}</button></p>`:''}
    </div>`;
  }catch(e){const el=$('#gameLobbySummary');if(el)el.innerHTML=`<div class="card muted">${esc(e.message)}</div>`;}
  let summarySig=gameLobbySig(gameLobby);
  every(6000,async()=>{
    if(currentGame||gameMatch)return 15000;
    const d=await fetchGameLobby(false,true);
    const sig=gameLobbySig(d);
    if(sig!==summarySig&&!currentGame)renderGames();
    summarySig=sig;return document.hidden?15000:6000;
  });
}
function gameCandidateRow(u,kind){
  const cid=gameScopeId();
  const outside=cid&&!u.isMember;
  const pending=(gameLobby.outgoingInvites||[]).some(i=>i.toId===u.id&&i.game===currentGame);
  const checked=gameInviteSelection.has(kind+':'+u.id);
  return `<label class="mrow game-candidate" data-search="${esc((u.name+' '+u.username).toLowerCase())}" style="${u.blocked?'opacity:.45':''}">
    <input type="checkbox" style="width:auto;margin:0" ${checked?'checked':''} ${u.blocked||pending?'disabled':''}
      onchange="toggleGameInvitee('${kind}',${u.id},this.checked)">
    ${avatar(u,40)}
    <span class="grow">${nameHtml(u,u.level)}<br><span class="muted">${esc(u.username)} • ${u.online?'<span class="online-dot-ui"></span> '+L('متصل الآن','Online now','En línea ahora','Online agora','Сейчас онлайн'):L('غير متصل','Offline','Desconectado','Offline','Не в сети')}${u.isFollower?' • '+L('يتابعك','Follows you','Te sigue','Segue você','Подписан на вас'):''}${u.isFollowing?' • '+L('تتابع','You follow','Sigues','Você segue','Вы подписаны'):''}${cid?(u.isMember?' • '+L('عضو بالمجتمع','Community member','Miembro de la comunidad','Membro da comunidade','Участник сообщества'):' • '+L('خارج المجتمع — دعوة انضمام ثم لعب','Outside the community — join invite, then play','Fuera de la comunidad: invitación para unirse y luego jugar','Fora da comunidade — convite para entrar e depois jogar','Вне сообщества — приглашение вступить, затем игра')):''}${u.blocked?' • '+L('محظور','Blocked','Bloqueado','Bloqueado','Заблокирован'):''}${pending?' • '+L('الدعوة معلقة','Invite pending','Invitación pendiente','Convite pendente','Приглашение ожидает'):''}</span></span>
    ${pending?'<span class="chip">'+L('مرسلة','Sent','Enviada','Enviado','Отправлено')+'</span>':outside?'<span class="chip">'+L('انضمام + لعب','Join + play','Unirse + jugar','Entrar + jogar','Вступить + играть')+'</span>':''}
  </label>`;
}
function toggleGameInvitee(kind,id,on){
  const key=kind+':'+id;
  if(on)gameInviteSelection.add(key);else gameInviteSelection.delete(key);
 document.querySelectorAll('.game-send-count').forEach(el=>el.textContent=gameInviteSelection.size);
}
function filterGameCandidates(q){
  gameInviteSearch=q;
  document.querySelectorAll('.game-candidate').forEach(el=>{
    el.style.display=el.dataset.search.includes(q.trim().toLowerCase())?'flex':'none';
  });
}
async function openGameLobby(game,keepSelection=false){
  recordScreen({type:'gameLobby',game,cid:isCommunityLocked()?lockedCommunityId:null});
  clearTimers();gameLobbyPollKey='';currentGame=game;gameMatch=null;gameChatOpen=false;gameChatDraft='';if(!keepSelection){gameLobbyTab='play';gamePrivateOpen=false;}
  if(!keepSelection){gameInviteSelection=new Set();gameInviteSearch='';}
  view.innerHTML=gameLobbyHeader(GAME_META[game])+'<div class="card muted">'+L('جاري فتح اللوبي…','Opening the lobby…','Abriendo el lobby…','Abrindo o lobby…','Открываем лобби…')+'</div>';
  try{await fetchGameLobby();renderGameLobby(true);}
  catch(e){view.innerHTML=gameLobbyHeader(GAME_META[game])+`<div class="card muted">${esc(e.message)}</div>`;}
}
function renderGameLobby(fromTop){
  const appEl=document.querySelector('#app');const prevScroll=appEl?appEl.scrollTop:0;if(appEl&&fromTop)appEl.scrollTop=0;
  const d=gameLobby,meta=GAME_META[currentGame],cid=gameScopeId();
  const queue=d.queue&&d.queue.game===currentGame?d.queue:null;
  const active=d.activeMatches.find(m=>m.game===currentGame);
  const incoming=d.incomingInvites.filter(i=>i.game===currentGame);
  const outgoing=d.outgoingInvites.filter(i=>i.game===currentGame);
  const followers=d.followers||[];
  const followerMembers=followers.filter(u=>!cid||u.isMember);
  const followerOutside=cid?followers.filter(u=>!u.isMember):[];
  const challenge=(d.candidates||[]).filter(u=>!cid||u.isMember);
  const elapsed=queue?Math.floor((Date.now()-queue.createdAt)/1000):0;
  const gs=(d.stats&&d.stats.byGame&&d.stats.byGame[currentGame])||{played:0,wins:0,losses:0,draws:0};
  const level=1+Math.floor(gs.wins/5),levelPct=Math.round((gs.wins%5)/5*100);
  const rating=Math.max(100,1200+gs.wins*15-gs.losses*10);
  const tabBtn=(id,label)=>`<button class="${gameLobbyTab===id?'on':''}" onclick="gameLobbyTab='${id}';renderGameLobby()">${label}</button>`;
  let body='';
  if(gameLobbyTab==='board'){
    const lb=(d.leaderboards&&d.leaderboards[currentGame])||[];
    const recent=(d.recentMatches||[]).filter(m=>m.game===currentGame);
    body=`<div class="gl-sec">${L('المتصدرون في','Leaderboard in','Clasificación en','Ranking em','Лидеры в')} ${esc(gameDisplayName(currentGame,meta.name))}${cid?' '+L('داخل المجتمع','inside the community','dentro de la comunidad','dentro da comunidade','внутри сообщества'):''}</div>
    <div class="gl-card">${lb.length?lb.map((r,i)=>`<div class="gl-lb-row"><span class="gl-rank">${i+1}</span>${avatar(r.user,38)}<span class="grow"><b>${esc(r.user.name)}</b>${r.user.id===me.id?' ('+L('أنت','You','Tú','Você','Вы')+')':''}<br><span class="muted">${r.played} ${L('مباراة','matches','partidas','partidas','матчей')}</span></span><b>${icon('trophy',18)} ${r.wins} ${L('فوز','wins','victorias','vitórias','побед')}</b></div>`).join('')
      :'<p class="muted" style="margin:0">'+L('ما فيه مباريات منتهية في هذي اللعبة بعد — العب أول مباراة وتصدّر القائمة!','No finished matches in this game yet — play the first one and top the list!','Aún no hay partidas terminadas en este juego: ¡juega la primera y lidera la lista!','Ainda não há partidas encerradas neste jogo — jogue a primeira e lidere a lista!','Завершённых матчей в этой игре пока нет — сыграйте первый и возглавите список!')+'</p>'}</div>
    <div class="gl-sec">${L('سجلّك في اللعبة','Your record in this game','Tu registro en este juego','Seu histórico neste jogo','Ваш результат в этой игре')}</div>
    <div class="gl-card"><div class="row" style="gap:8px;flex-wrap:wrap"><span class="chip">${gs.played} ${L('مباراة','matches','partidas','partidas','матчей')}</span><span class="chip">${icon('trophy',18)} ${gs.wins} ${L('فوز','wins','victorias','vitórias','побед')}</span><span class="chip">${gs.losses} ${L('خسارة','losses','derrotas','derrotas','поражений')}</span><span class="chip">${gs.draws} ${L('تعادل','draws','empates','empates','ничьих')}</span>${gs.played?`<span class="chip">${L('نسبة الفوز','Win rate','Porcentaje de victorias','Taxa de vitórias','Процент побед')} ${Math.round(gs.wins/gs.played*100)}٪</span>`:''}</div>
    ${recent.length?`<h3 style="margin:14px 0 4px">${L('آخر مبارياتك','Your recent matches','Tus partidas recientes','Suas partidas recentes','Ваши недавние матчи')}</h3>${recent.map(m=>{const o=m.players.find(x=>x.id!==me.id);return `<div class="gl-lb-row"><span class="grow">${L('ضد','vs','contra','contra','против')} <b>${esc(o?o.name:L('لاعب','Player','Jugador','Jogador','Игрок'))}</b></span><b>${m.draw?L('تعادل','Draw','Empate','Empate','Ничья'):m.winnerId===me.id?L('فزت 🎉','You won 🎉','Ganaste 🎉','Você venceu 🎉','Вы победили 🎉'):L('خسرت','You lost','Perdiste','Você perdeu','Вы проиграли')}</b></div>`;}).join('')}`:''}</div>`;
  }else if(gameLobbyTab==='how'){
    body=`<div class="gl-sec">${L('كيف تلعب','How to play','Cómo jugar a','Como jogar','Как играть в')} ${esc(gameDisplayName(currentGame,meta.name))}${L('؟','?','?','?','?')}</div>
    <div class="gl-card"><p style="line-height:1.9;margin:0">${esc(meta.how||L('العب ضد لاعب حقيقي أو ادعُ أصدقاءك، وأول من يحقق شرط الفوز يكسب المباراة.','Play against a real player or invite your friends. The first to meet the win condition takes the match.','Juega contra un jugador real o invita a tus amigos. El primero que cumpla la condición de victoria gana la partida.','Jogue contra um jogador real ou convide seus amigos. Quem cumprir a condição de vitória primeiro vence a partida.','Играйте против реального игрока или пригласите друзей. Первый, кто выполнит условие победы, выигрывает матч.'))}</p>
    <p class="muted" style="line-height:1.9;margin:12px 0 0">${L('طرق اللعب: مباراة سريعة ضد لاعب حقيقي، أو طاولة خاصة تدعو فيها متابِعينك وأصدقاءك، أو تدريب ضد البوت بمستوى سهل أو عادي.','Ways to play: a quick match against a real player, a private table where you invite your followers and friends, or training against the bot on easy or normal.','Formas de jugar: partida rápida contra un jugador real, mesa privada donde invitas a tus seguidores y amigos, o entrenamiento contra el bot en fácil o normal.','Formas de jogar: partida rápida contra um jogador real, mesa privada onde você convida seus seguidores e amigos, ou treino contra o bot no fácil ou normal.','Способы игры: быстрый матч против реального игрока, приватный стол, куда вы приглашаете подписчиков и друзей, или тренировка против бота на лёгком или обычном уровне.')}${cid?' '+L('المباريات هنا بين أعضاء المجتمع فقط، والخروج للعالمي من Exit.','Matches here are between community members only; exit to global from Exit.','Las partidas aquí son solo entre miembros de la comunidad; sal a global desde Exit.','As partidas aqui são só entre membros da comunidade; saia para o global pelo Exit.','Матчи здесь только между участниками сообщества; выход в глобальный — через Exit.'):''}</p></div>`;
  }else{
    body=`
    ${active?`<div class="gl-card"><div class="gl-row"><span class="gl-disc">🎮</span><span class="grow"><b>${L('عندك مباراة جارية','You have an ongoing match','Tienes una partida en curso','Você tem uma partida em andamento','У вас есть текущий матч')}</b><div class="muted">${L('كمّلها من وين وقفت','Pick up where you left off','Continúa donde lo dejaste','Continue de onde parou','Продолжите с того места, где остановились')}</div></span><button class="gl-join" onclick="openGameMatch(${active.id})">${L('كمّل','Continue','Continuar','Continuar','Продолжить')}</button></div></div>`:''}
    ${incoming.length?`<div class="gl-sec">${L('دعوات وصلتك','Invites for you','Invitaciones para ti','Convites para você','Приглашения для вас')}</div>${incoming.map(inv=>`<div class="gl-card"><b>${esc(inv.from?inv.from.name:L('لاعب','Player','Jugador','Jogador','Игрок'))}</b> ${L('دعاك للعب','invited you to play','te invitó a jugar','convidou você para jogar','пригласил вас сыграть')} ${esc(gameDisplayName(inv.game,inv.gameName))}${inv.requiresJoin?' — '+L('تشمل الانضمام للمجتمع ثم اللعب','includes joining the community, then playing','incluye unirse a la comunidad y luego jugar','inclui entrar na comunidade e depois jogar','включает вступление в сообщество, затем игру'):''}${gameInviteButtons(inv)}</div>`).join('')}`:''}
    <button class="gl-card gl-private" onclick="gamePrivateOpen=!gamePrivateOpen;renderGameLobby()">
      <span class="gl-row"><span class="gl-disc">${icon('lock',26)}</span>
      <span class="grow"><b style="font-size:calc(16px*var(--fs,1))">${L('طاولة خاصة مع الأصدقاء','Private table with friends','Mesa privada con amigos','Mesa privada com amigos','Приватный стол с друзьями')}</b><div class="muted">${L('ادعُ متابِعينك أو تحدَّ عضوًا','Invite your followers or challenge a member','Invita a tus seguidores o reta a un miembro','Convide seus seguidores ou desafie um membro','Пригласите подписчиков или бросьте вызов участнику')}${outgoing.length?` • ${L('عندك','You have','Tienes','Você tem','У вас')} ${outgoing.length} ${L('دعوة معلقة','pending invites','invitaciones pendientes','convites pendentes','ожидающих приглашений')}`:''}</div></span>
      <span style="font-size:22px">${gamePrivateOpen?'⌄':'‹'}</span></span>
    </button>
    ${gamePrivateOpen?`
    <div class="gl-card">
      <h3 style="margin:0 0 6px">${icon('announce',18)} ${L('ادعُ متابِعيني','Invite my followers','Invitar a mis seguidores','Convidar meus seguidores','Пригласить моих подписчиков')}</h3>
      <p class="muted" style="line-height:1.8;margin:0 0 10px">${L('اختر واحدًا أو عدة من اللي يتابعونك، وأرسل لهم دعوة دفعة واحدة. أول واحد يقبل يبدأ المباراة، وباقي الدعوات تُلغى لأن المقعد امتلأ.','Pick one or several of your followers and send them an invite in one go. The first to accept starts the match, and the other invites are cancelled because the seat is taken.','Elige a uno o varios de tus seguidores y envíales una invitación de una vez. El primero que acepte empieza la partida y las demás invitaciones se cancelan porque el asiento se ocupó.','Escolha um ou vários dos seus seguidores e envie um convite de uma vez. O primeiro que aceitar começa a partida, e os outros convites são cancelados porque o lugar foi ocupado.','Выберите одного или нескольких подписчиков и отправьте им приглашение одним разом. Первый, кто примет, начнёт матч, а остальные приглашения отменятся, потому что место занято.')}</p>
      <input placeholder="${L('ابحث في متابِعينك…','Search your followers…','Busca entre tus seguidores…','Busque entre seus seguidores…','Поиск среди подписчиков…')}" value="${esc(gameInviteSearch)}" oninput="filterGameCandidates(this.value)">
      ${cid?`<b>${L('متابِعينك داخل المجتمع','Your followers in the community','Tus seguidores en la comunidad','Seus seguidores na comunidade','Ваши подписчики в сообществе')}</b>${followerMembers.map(u=>gameCandidateRow(u,'followers')).join('')||'<p class="muted" style="padding:8px 0">'+L('ما عندك متابِعين أعضاء هنا بعد','You have no follower members here yet','Aún no tienes seguidores miembros aquí','Você ainda não tem seguidores membros aqui','У вас пока нет подписчиков-участников здесь')+'</p>'}
        ${followerOutside.length?`<b style="display:block;margin-top:12px">${L('متابِعينك خارج المجتمع','Your followers outside the community','Tus seguidores fuera de la comunidad','Seus seguidores fora da comunidade','Ваши подписчики вне сообщества')}</b><p class="muted">${L('دعوتهم هنا تعني: ينضمون للمجتمع أولًا ثم تبدأ المباراة، بدون ما تطلع أنت للعالمي.','Inviting them here means they join the community first, then the match starts — without you leaving to global.','Invitarlos aquí significa que primero se unen a la comunidad y luego empieza la partida, sin que salgas a global.','Convidá-los aqui significa que eles entram na comunidade primeiro e depois a partida começa, sem você sair para o global.','Приглашение сюда означает, что они сначала вступают в сообщество, а затем начинается матч — и вам не нужно выходить в глобальный.')}</p>${followerOutside.map(u=>gameCandidateRow(u,'followers')).join('')}`:''}`
      :followers.map(u=>gameCandidateRow(u,'followers')).join('')||'<p class="muted">'+L('ما عندك متابِعين بعد — جرّب المباراة السريعة أو تحدّي عضو','You have no followers yet — try a quick match or challenge a member','Aún no tienes seguidores: prueba la partida rápida o reta a un miembro','Você ainda não tem seguidores — tente a partida rápida ou desafie um membro','У вас пока нет подписчиков — попробуйте быстрый матч или бросьте вызов участнику')+'</p>'}
      <button class="btn green block" style="margin-top:12px" onclick="sendGameInvites('followers')">${L('إرسال الدعوة','Send invite','Enviar invitación','Enviar convite','Отправить приглашение')} (<span class="game-send-count">${gameInviteSelection.size}</span>)</button>
    </div>
    <div class="gl-card">
      <h3 style="margin:0 0 6px">${L('تحدَّ عضوًا / صديقًا','Challenge a member / friend','Retar a un miembro / amigo','Desafiar um membro / amigo','Бросить вызов участнику / другу')}</h3>
      <p class="muted" style="margin:0 0 10px">${cid?L('أعضاء هذا المجتمع فقط.','Members of this community only.','Solo miembros de esta comunidad.','Apenas membros desta comunidade.','Только участники этого сообщества.'):L('اللي تتابعهم ومتابِعينك.','People you follow and your followers.','A quienes sigues y tus seguidores.','Quem você segue e seus seguidores.','Те, на кого вы подписаны, и ваши подписчики.')}</p>
      ${challenge.slice(0,40).map(u=>gameCandidateRow(u,'challenge')).join('')||'<p class="muted">'+L('لا لاعبين متاحين للتحدي هنا','No players available to challenge here','No hay jugadores disponibles para retar aquí','Nenhum jogador disponível para desafiar aqui','Здесь нет игроков, которым можно бросить вызов')+'</p>'}
      <button class="btn primary block" style="margin-top:12px" onclick="sendGameInvites('challenge')">${L('إرسال التحدي','Send challenge','Enviar reto','Enviar desafio','Отправить вызов')} (<span class="game-send-count">${gameInviteSelection.size}</span>)</button>
    </div>
    ${(()=>{const inv=incoming[0]||outgoing[0];if(!inv)return '';const other=inv.fromId===me.id?inv.to:inv.from;
      return gameChatHtml('invite:'+inv.id,inv.chat,other);})()}
    ${outgoing.length?`<div class="gl-sec">${L('دعواتك المعلقة','Your pending invites','Tus invitaciones pendientes','Seus convites pendentes','Ваши ожидающие приглашения')}</div>${outgoing.map(inv=>`<div class="gl-card"><div class="row">${avatar(inv.to,38)}<span class="grow"><b>${esc(inv.to?inv.to.name:L('لاعب','Player','Jugador','Jogador','Игрок'))}</b><br><span class="muted">${inv.status==='waiting-join'?L('قبل وينتظر موافقة الانضمام','Accepted, waiting for join approval','Aceptó y espera la aprobación para unirse','Aceitou e aguarda aprovação para entrar','Принял, ожидает одобрения вступления'):L('بانتظار القبول','Waiting for acceptance','Esperando aceptación','Aguardando aceitação','Ожидает принятия')} • ${L('تنتهي','expires','vence','expira','истекает')} ${new Date(inv.expiresAt).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'})}</span></span>
      <button class="btn red" onclick="cancelGameInvite(${inv.id})">${L('إلغاء','Cancel','Cancelar','Cancelar','Отмена')}</button></div></div>`).join('')}`:''}
    `:''}
    <div class="gl-sec">${L('ابحث عن خصم','Find an opponent','Buscar rival','Encontrar oponente','Найти соперника')}</div>
    <div class="gl-card">
      ${queue?`<div style="text-align:center"><div style="font-size:34px">⏳</div>
        <b>${L('ندور لك على لاعب حقيقي…','Finding you a real player…','Buscándote un jugador real…','Procurando um jogador real para você…','Ищем для вас реального игрока…')}</b><p class="muted">${L('انتظرت','Waited','Has esperado','Você esperou','Вы ждёте')} <span id="queueElapsed">${elapsed}</span> ${L('ثانية','seconds','segundos','segundos','секунд')}</p>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn red" onclick="cancelGameQueue()">${L('إلغاء الانتظار','Cancel waiting','Cancelar espera','Cancelar espera','Отменить ожидание')}</button>
        ${elapsed>=30?`<button class="btn" onclick="startBotGame('${currentGame}','normal')">${L('العب ضد البوت بدل الانتظار','Play the bot instead of waiting','Jugar contra el bot en vez de esperar','Jogar contra o bot em vez de esperar','Играть с ботом вместо ожидания')}</button>`:''}</div></div>`
      :`<div class="gl-row"><span class="gl-disc"><img decoding="async" src="/game-${currentGame}.jpg?v=3" alt=""></span>
        <span class="grow"><b style="font-size:calc(16px*var(--fs,1))">${L('مباراة سريعة','Quick match','Partida rápida','Partida rápida','Быстрый матч')}</b><div class="muted">1 ${L('ضد','vs','contra','contra','против')} 1 • ${L('لاعب حقيقي','Real player','Jugador real','Jogador real','Реальный игрок')}${cid?' '+L('من المجتمع','from the community','de la comunidad','da comunidade','из сообщества'):''}</div></span>
        <button class="gl-join" onclick="joinGameQueue()">${L('انضم','Join','Unirse','Entrar','Вступить')}</button></div>`}
    </div>
    <div class="gl-sec">${L('تدريب','Training','Entrenamiento','Treino','Тренировка')}</div>
    <div class="gl-card">
      <div class="gl-row"><span class="gl-disc">${icon('bot',28)}</span>
      <span class="grow"><b style="font-size:calc(16px*var(--fs,1))">${L('العب ضد البوت','Play against the bot','Jugar contra el bot','Jogar contra o bot','Играть против бота')}</b><div class="muted">${L('تبدأ فورًا، بدون انتظار','Starts instantly, no waiting','Empieza al instante, sin esperar','Começa na hora, sem esperar','Начинается сразу, без ожидания')}</div></span></div>
      <div class="gl-botbtns">
        <button class="gl-easy" onclick="startBotGame('${currentGame}','easy')">${L('سهل','Easy','Fácil','Fácil','Лёгкий')}</button>
        <button class="gl-normal" onclick="startBotGame('${currentGame}','normal')">${L('عادي','Normal','Normal','Normal','Обычный')}</button>
      </div>
    </div>`;
  }
  view.innerHTML=gameLobbyHeader(meta)+`
  <div class="gl-wrap">
    <div class="gl-banner">
      <img decoding="async" src="/game-${currentGame}.jpg?v=3" alt="">
      <div class="gl-banner-shade"></div>
      <div class="gl-elo">${L('نقاطي','My points','Mis puntos','Meus pontos','Мои очки')} <b>${rating}</b></div>
      <div class="gl-banner-body">
        <div class="gl-level"><span class="gl-star">★<span>${level}</span></span>
          <span class="grow"><b style="font-size:calc(17px*var(--fs,1))">${L('مستوى','Level','Nivel','Nível','Уровень')} ${level}</b>
          <span class="gl-bar" style="display:block"><i style="width:${levelPct}%"></i></span>
          <span>${L('مباريات:','Matches:','Partidas:','Partidas:','Матчей:')} ${gs.played} • ${L('فوز:','Wins:','Victorias:','Vitórias:','Побед:')} ${gs.wins}</span></span>
        </div>
      </div>
    </div>
    ${cid?`<p class="muted" style="margin:10px 4px 0">${L('ألعاب مجتمع','Community games','Juegos de la comunidad','Jogos da comunidade','Игры сообщества')} ${esc(gameComm?gameComm.name:'')} — ${L('المباريات بين أعضاء المجتمع فقط، والخروج للعالمي من Exit.','matches are between community members only; exit to global from Exit.','las partidas son solo entre miembros de la comunidad; sal a global desde Exit.','as partidas são só entre membros da comunidade; saia para o global pelo Exit.','матчи только между участниками сообщества; выход в глобальный — через Exit.')}</p>`:''}
    <div class="gl-tabs">${tabBtn('play',L('العب','Play','Jugar','Jogar','Играть'))}${tabBtn('board',L('المتصدرون','Leaderboard','Clasificación','Ranking','Лидеры'))}${tabBtn('how',L('كيف تلعب','How to play','Cómo jugar','Como jogar','Как играть'))}</div>
    ${body}
  </div>`;
  if(appEl&&!fromTop)appEl.scrollTop=prevScroll;
  gameLobbySignature=gameLobbySig(d);
  const pollKey=currentGame+':'+(cid||'global');
  if(gameLobbyPollKey!==pollKey){
    gameLobbyPollKey=pollKey;
    every(2200,async()=>{
      if(gameLobbyPollKey!==pollKey||!currentGame||gameMatch)return 15000;
      const before=gameLobbySignature;
      await fetchGameLobby(false,true);
      const activeNow=gameLobby.activeMatches.find(m=>m.game===currentGame);
      if(activeNow){gameLobbyPollKey='';return openGameMatch(activeNow.id);}
      const sig=gameLobbySig(gameLobby);
      const q=gameLobby.queue&&gameLobby.queue.game===currentGame?gameLobby.queue:null;
      const el=$('#queueElapsed');if(el&&q)el.textContent=Math.floor((Date.now()-q.createdAt)/1000);
      if(sig!==before){
        gameLobbySignature=sig;
        const activeEl=document.activeElement;
        const typing=activeEl&&(activeEl.matches('input,textarea')||activeEl.type==='checkbox');
        const inv=gameLobby.incomingInvites.find(i=>i.game===currentGame)||gameLobby.outgoingInvites.find(i=>i.game===currentGame);
        if(typing&&inv)updateGameChatDom(inv.chat);
        else if(!typing)renderGameLobby();
      }
      return document.hidden?15000:(q||gameLobby.incomingInvites.length?2200:gameLobby.outgoingInvites.length?3200:6000);
    });
  }
}
async function joinGameQueue(){
  if(gameActionBusy)return;gameActionBusy=true;
  try{
    const d=await post('/api/games/queue',{game:currentGame,communityId:gameScopeId()});
    if(d.match)return openGameMatch(d.match.id);
  toast(L('دخلت قائمة الانتظار — ندور لاعب حقيقي ⏳','You joined the queue — finding a real player ⏳','Entraste en la cola: buscamos un jugador real ⏳','Você entrou na fila — procurando um jogador real ⏳','Вы в очереди — ищем реального игрока ⏳'));
    await fetchGameLobby(true);renderGameLobby();
 }catch(e){toast(e.message+' — '+L('جرّب مرة ثانية','try again','inténtalo de nuevo','tente novamente','попробуйте ещё раз'));}
 finally{gameActionBusy=false;}
}
async function cancelGameQueue(){
  await post('/api/games/queue/cancel',{game:currentGame,communityId:gameScopeId()}).catch(()=>{});
  await fetchGameLobby();renderGameLobby();
}
async function sendGameInvites(kind){
  if(gameActionBusy)return;
  const ids=[...gameInviteSelection].filter(k=>k.startsWith(kind+':')).map(k=>+k.split(':')[1]);
 if(!ids.length)return toast(kind==='followers'?L('اختر واحدًا من متابِعينك أولًا','Pick one of your followers first','Elige primero a uno de tus seguidores','Escolha primeiro um dos seus seguidores','Сначала выберите одного из подписчиков'):L('اختر لاعبًا لتحديه أولًا','Pick a player to challenge first','Elige primero a un jugador para retar','Escolha primeiro um jogador para desafiar','Сначала выберите игрока для вызова'));
  gameActionBusy=true;
  try{
    const d=await post('/api/games/invites',{game:currentGame,communityId:gameScopeId(),userIds:ids,kind});
    gameInviteSelection=new Set();
  toast(L('انرسلت ','Sent ','Se enviaron ','Enviados ','Отправлено ')+d.invites.length+L(' دعوة أول قبول يبدأ المباراة',' invites — first acceptance starts the match',' invitaciones: la primera aceptación empieza la partida',' convites — a primeira aceitação começa a partida',' приглашений — первое принятие начнёт матч'));
  if(d.skipped&&d.skipped.length)toast(L('بعض الدعوات ما انرسلت: ','Some invites were not sent: ','Algunas invitaciones no se enviaron: ','Alguns convites não foram enviados: ','Некоторые приглашения не отправлены: ')+d.skipped.map(x=>x.reason).join('، '));
    await fetchGameLobby(true);renderGameLobby();
 }catch(e){toast(e.message+' — '+L('جرّب مرة ثانية','try again','inténtalo de nuevo','tente novamente','попробуйте ещё раз'));}
 finally{gameActionBusy=false;}
}
async function acceptGameInvite(id){
  if(gameActionBusy)return;gameActionBusy=true;
  try{
    const d=await post(`/api/games/invites/${id}/accept`);
    closeSheet();
  if(d.needsJoin){toast(d.message||L('طلب الانضمام أُرسل','Join request sent','Solicitud de ingreso enviada','Pedido para entrar enviado','Запрос на вступление отправлен'));if(currentGame)await openGameLobby(currentGame,true);return;}
    if(d.match){
      if(d.match.communityId&&!isCommunityLocked()){
        const comm=await api('/api/communities/'+d.match.communityId);
        if(comm.community.joined){gameComm=comm.community;enterCommunityMode(comm.community);}
      }
      return openGameMatch(d.match.id);
    }
 }catch(e){toast(e.message);}
 finally{gameActionBusy=false;}
}
async function rejectGameInvite(id){
 try{await post(`/api/games/invites/${id}/reject`);closeSheet();toast(L('رفضت الدعوة','Invite declined','Invitación rechazada','Convite recusado','Приглашение отклонено'));
    if(currentGame&&gameLobby){await fetchGameLobby();renderGameLobby();}else renderGames();
 }catch(e){toast(e.message);}
}
async function cancelGameInvite(id){
  try{await post(`/api/games/invites/${id}/cancel`);await fetchGameLobby();renderGameLobby();}
 catch(e){toast(e.message);}
}
function startBotGame(game,level){
  botLevel=level||'normal';
  clearTimers();gameLobbyPollKey='';gameMatch=null;botChatOpen=false;gameChatOpen=false;gameChatDraft='';
  botChatMessages=[{id:1,authorId:0,type:'text',body:L('أهلًا! أنا البوت، العب وكلمني من شات اللعبة إذا حبيت.','Hi! I am the bot. Play, and talk to me in the game chat if you like.','¡Hola! Soy el bot. Juega y háblame en el chat del juego si quieres.','Oi! Eu sou o bot. Jogue e fale comigo no chat do jogo se quiser.','Привет! Я бот. Играй и пиши мне в чат игры, если хочешь.'),author:{name:L('البوت','Bot','Bot','Bot','Бот')}}];
  ({xo:playXO,memory:playMemory,dice:playDice,connect:playConnect,checkers:playCheckers,crazy:playCrazyEights,rps:playRps,chess:playChess}[game]||playXO)();
}
async function openGameMatch(id){
  recordScreen({type:'gameMatch',id,cid:isCommunityLocked()?lockedCommunityId:null});
  clearTimers();gameCheckersSelected=null;gameCrazyPending=null;
  view.innerHTML='<div class="card muted">'+L('جاري فتح المباراة…','Opening the match…','Abriendo la partida…','Abrindo a partida…','Открываем матч…')+'</div>';
  try{
    const d=await api('/api/games/matches/'+id);gameMatch=d.match;currentGame=d.match.game;
    if(d.match.communityId){
      if(!gameComm||gameComm.id!==d.match.communityId)gameComm={id:d.match.communityId,name:d.match.communityName};
      if(!isCommunityLocked()){
        const comm=await api('/api/communities/'+d.match.communityId);
        if(comm.community.joined){gameComm=comm.community;enterCommunityMode(comm.community);}
      }
    }
    renderGameMatch();
    every(900,async()=>{
      if(!gameMatch||gameMatch.id!==id)return 15000;
      const nd=await api('/api/games/matches/'+id+'?sinceVersion='+(gameMatch.version||0));
      if(nd.unchanged){
        const t=$('#matchTurnTimer');
        if(t&&gameMatch.status==='active'){
          const absentFor=Math.floor(((nd.serverNow||Date.now())-(nd.opponentLastSeen||nd.serverNow))/1000);
          t.textContent=nd.opponentOnline?L('الخصم متصل','Opponent is online','El rival está en línea','O oponente está online','Соперник онлайн'):Math.max(0,120-absentFor)+' '+L('ثانية قبل اعتبار الانقطاع','seconds before it counts as a disconnect','segundos antes de contar como desconexión','segundos antes de contar como desconexão','секунд до засчитывания отключения');
        }
        return document.hidden?15000:(gameMatch.status!=='active'?5000:gameMatch.turn===me.id?2600:900);
      }
      const prev=gameMatch;
      const boardSig=m=>JSON.stringify([m.status,m.turn,m.state,m.rematch,m.winnerId,m.draw]);
      const boardChanged=boardSig(prev)!==boardSig(nd.match);
      gameMatch=nd.match;
      if(gameMatch.rematchMatchId&&gameMatch.rematchMatchId!==id)return openGameMatch(gameMatch.rematchMatchId);
      if(boardChanged)renderGameMatch();
      else updateGameChatDom(gameMatch.chat);
      return document.hidden?15000:(gameMatch.status!=='active'?5000:gameMatch.turn===me.id?2600:900);
    });
  }catch(e){view.innerHTML=`<div class="card muted">${esc(e.message)}</div><div style="padding:0 12px"><button class="btn green" onclick="openGameMatch(${id})">${L('إعادة المحاولة','Retry','Reintentar','Tentar de novo','Повторить')}</button> <button class="btn" onclick="navBack()">${L('رجوع','Back','Atrás','Voltar','Назад')}</button></div>`;}
}
function matchPlayerCard(p,match){
  const turn=match.status==='active'&&match.turn===p.id;
  return `<div style="flex:1;text-align:center;padding:10px 4px;border-radius:8px;${turn?'background:#22c55e22;outline:2px solid #22c55e':''}">
    <div style="display:flex;justify-content:center">${avatar(p,48)}</div>
    <div style="margin-top:5px">${nameHtml(p,p.level)}</div>
    <div class="muted">${p.id===me.id?L('أنت','You','Tú','Você','Вы'):L('خصمك','Your opponent','Tu rival','Seu oponente','Ваш соперник')} • ${p.online?'<span class="online-dot-ui"></span> '+L('متصل','Online','En línea','Online','Онлайн'):L('غير متصل','Offline','Desconectado','Offline','Не в сети')}${turn?' • '+L('دوره','their turn','su turno','vez dele','его ход'):''}</div></div>`;
}
function renderGameMatch(){
  const m=gameMatch,meta=GAME_META[m.game],mine=m.turn===me.id&&m.status==='active';
  const other=m.players.find(p=>p.id!==me.id);
  let status='';
  if(m.status==='finished')status=m.draw?L('تعادل','Draw','Empate','Empate','Ничья'):m.winnerId===me.id?L('فزت','You won','Ganaste','Você venceu','Вы победили'):L('خسرت — فاز ','You lost — ','Perdiste — ganó ','Você perdeu — ','Вы проиграли — победил ')+esc(other?other.name:L('خصمك','your opponent','tu rival','seu oponente','ваш соперник'))+L('',' won','',' venceu','');
  else status=mine?L('دورك الحين','Your turn now','Tu turno ahora','Sua vez agora','Сейчас ваш ход'):L('بانتظار حركة ','Waiting for ','Esperando el movimiento de ','Aguardando a jogada de ','Ожидаем ход ')+esc(other?other.name:L('خصمك','your opponent','tu rival','seu oponente','вашего соперника'))+'…';
  if(m.finishReason==='resign')status+=' ('+L('انسحاب','resigned','abandono','desistência','сдача')+')';
  if(m.finishReason==='disconnect')status+=' ('+L('انقطاع الخصم','opponent disconnected','rival desconectado','oponente desconectado','соперник отключился')+')';
  let board='';
  const s=m.state;
  if(m.game==='xo'){
    board=`<div class="xo">${s.board.map((v,i)=>`<button ${!mine||v?'disabled':''} onclick="gameMove({index:${i}})" style="color:${v==='X'?'#2ea6ff':'#ff6fae'}">${v}</button>`).join('')}</div>
    <p class="muted" style="text-align:center">${L('رمزك','Your symbol','Tu símbolo','Seu símbolo','Ваш знак')} <b>${m.players[0].id===me.id?'X':'O'}</b></p>`;
  }else if(m.game==='connect'){
    board=`<div style="display:grid;grid-template-columns:repeat(7,min(44px,calc((100vw - 74px)/7)));gap:5px;justify-content:center;margin:14px auto;background:#1d4ed8;padding:10px;border-radius:8px;width:fit-content">
      ${s.board.map((v,i)=>`<button ${!mine?'disabled':''} onclick="gameMove({column:${i%7}})" style="width:100%;aspect-ratio:1;border-radius:50%;background:${v===1?'#e5484d':v===2?'#f5d90a':'#120d2e'}"></button>`).join('')}</div>
      <p class="muted" style="text-align:center">${L('لونك','Your colour','Tu color','Sua cor','Ваш цвет')} ${m.players[0].id===me.id?'<span class="piece-dot piece-red"></span>':'<span class="piece-dot piece-yellow"></span>'} — ${L('اضغط أي عمود','tap any column','toca cualquier columna','toque em qualquer coluna','нажмите на любую колонку')}</p>`;
  }else if(m.game==='checkers'){
    const pIndex=m.players[0].id===me.id?0:1;
    const legal=mine?clientCheckersMoves(s.board,pIndex,s.mustFrom):[];
    const hints=gameCheckersSelected!==null?legal.filter(x=>x.from===gameCheckersSelected):[];
    board=`<div class="checkers">${s.board.map((v,i)=>{
      const r=Math.floor(i/8),c=i%8,piece=v==='p'?'<span class="piece-dot piece-white" style="width:26px;height:26px"></span>':v==='P'?icon('crown',24):v==='c'?'<span class="piece-dot piece-black" style="width:26px;height:26px"></span>':v==='C'?icon('crown',24):'';
      return `<button class="${(r+c)%2?'dark':'light'} ${gameCheckersSelected===i?'sel':''} ${hints.some(h=>h.to===i)?'hint':''}" onclick="gameCheckersTap(${i})">${piece}</button>`;
    }).join('')}</div><p class="muted" style="text-align:center">${L('قطعك','Your pieces','Tus piezas','Suas peças','Ваши шашки')} ${pIndex===0?'<span class="piece-dot piece-white"></span>':'<span class="piece-dot piece-black"></span>'} • ${L('الأكل إجباري','captures are mandatory','la captura es obligatoria','a captura é obrigatória','взятие обязательно')}${s.mustFrom!==null&&s.mustFrom!==undefined?' • '+L('أكمل الأكل المتسلسل','continue the capture chain','continúa la cadena de capturas','continue a cadeia de capturas','продолжите серию взятий'):''}</p>`;
  }else if(m.game==='crazy'){
    const top=s.discard[s.discard.length-1];
    const cardHtml=(card,i,clickable)=>{
      const red=card.s==='♥'||card.s==='♦';
      const playable=card.r==='8'||card.s===s.activeSuit||card.r===top.r;
      return `<button class="playing-card ${red?'red':''}" ${clickable&&mine&&playable?`onclick="gameCrazyPlay(${i})"`:'disabled'}><span>${card.r}</span><span style="font-size:calc(22px*var(--fs,1))">${card.s}</span></button>`;
    };
    board=`<div class="card" style="margin-inline:0;text-align:center">
      <div class="muted">${L('بطاقات الخصم:','Opponent cards:','Cartas del rival:','Cartas do oponente:','Карт у соперника:')} ${s.opponentCount} ${icon('card-back',18)} (${L('مخفية عنك','hidden from you','ocultas para ti','ocultas de você','скрыты от вас')})</div>
      <div style="margin:14px 0">${cardHtml(top,-1,false)}</div>
      <div>${L('النوع الحالي:','Current suit:','Palo actual:','Naipe atual:','Текущая масть:')} <b style="font-size:calc(20px*var(--fs,1))">${s.activeSuit}</b> • ${L('الرزمة:','Deck:','Mazo:','Baralho:','Колода:')} ${s.deckCount}</div>
      <p class="muted" style="margin-top:7px">${esc(s.lastAction||'')}</p>
      ${gameCrazyPending!==null?`<div style="margin-top:12px"><b>${L('اختر النوع الجديد:','Choose the new suit:','Elige el nuevo palo:','Escolha o novo naipe:','Выберите новую масть:')}</b><div class="row" style="justify-content:center;margin-top:8px">${['♠','♥','♦','♣'].map(suit=>`<button class="btn primary" onclick="gameCrazySuit('${suit}')">${suit}</button>`).join('')}</div></div>`:''}
    </div><h3 style="text-align:center;margin:12px 0 8px">${L('بطاقاتك','Your cards','Tus cartas','Suas cartas','Ваши карты')} (${s.myHand.length})</h3>
    <div style="display:flex;gap:7px;flex-wrap:wrap;justify-content:center">${s.myHand.map((c,i)=>cardHtml(c,i,true)).join('')}</div>
    <div style="text-align:center;margin-top:14px"><button class="btn" ${!mine||gameCrazyPending!==null?'disabled':''} onclick="gameMove({action:'draw'})">${L('اسحب بطاقة','Draw a card','Robar una carta','Comprar uma carta','Взять карту')}</button></div>`;
  }else if(m.game==='memory'){
    board=`<div class="row" style="justify-content:center;gap:14px"><span class="chip">${L('نقاطك','Your points','Tus puntos','Seus pontos','Ваши очки')} ${s.scores[me.id]||0}</span><span class="chip">${L('نقاط الخصم','Opponent points','Puntos del rival','Pontos do oponente','Очки соперника')} ${s.scores[other.id]||0}</span></div>
    <div class="mem">${s.cards.map((card,i)=>`<button class="${card!=='؟'?'open':''}" ${!mine||(s.matched&&s.matched[i])||s.selected===i?'disabled':''} onclick="gameMove({index:${i}})">${card==='؟'?'؟':icon(card,32)}</button>`).join('')}</div>
    <p class="muted" style="text-align:center">${L('طابِق زوجًا وتكمل دورك، وإذا أخطأت ينتقل الدور','Match a pair to keep your turn; miss and the turn passes','Empareja un par para seguir tu turno; si fallas, pasa el turno','Combine um par para continuar sua vez; se errar, a vez passa','Найдите пару, чтобы продолжить ход; ошибётесь — ход перейдёт')}</p>`;
  }else if(m.game==='dice'){
    board=`<div style="text-align:center;padding:18px 0"><div style="font-size:calc(88px*var(--fs,1))">${s.lastRoll?diceFace(s.lastRoll,88):icon('dice',64)}</div>
    <div class="row" style="justify-content:center;gap:12px"><span class="chip">${L('نقاطك','Your points','Tus puntos','Seus pontos','Ваши очки')} ${s.scores[me.id]||0}</span><span class="chip">${L('الهدف','Target','Objetivo','Meta','Цель')} ${s.target}</span><span class="chip">${L('الخصم','Opponent','Rival','Oponente','Соперник')} ${s.scores[other.id]||0}</span></div>
    <p class="muted" style="margin:12px 0">${L('ارمِ واجمع النقاط، والـ6 يعطيك رمية إضافية','Roll and collect points; a 6 gives you an extra roll','Tira y suma puntos; un 6 te da una tirada extra','Jogue e some pontos; um 6 dá uma jogada extra','Бросайте и набирайте очки; шестёрка даёт дополнительный бросок')}</p>
    <button class="btn green" style="padding:12px 28px" ${!mine?'disabled':''} onclick="gameMove({action:'roll'})">${icon('dice',18)} ${L('ارمِ النرد','Roll the die','Tirar el dado','Jogar o dado','Бросить кубик')}</button></div>`;
  }else if(m.game==='rps'){
    const names={rock:'🪨 '+L('حجر','Rock','Piedra','Pedra','Камень'),paper:'📄 '+L('ورقة','Paper','Papel','Papel','Бумага'),scissors:'✂️ '+L('مقص','Scissors','Tijera','Tesoura','Ножницы')};
    const lr=s.lastRound;
    board=`<div style="text-align:center;padding:14px 0">
    <div class="row" style="justify-content:center;gap:12px"><span class="chip">${L('نقاطك','Your points','Tus puntos','Seus pontos','Ваши очки')} ${s.scores[me.id]||0}</span><span class="chip">${L('الأول لـ','First to','El primero a','Primeiro a','Первый до')}${s.target}</span><span class="chip">${L('الخصم','Opponent','Rival','Oponente','Соперник')} ${s.scores[other.id]||0}</span></div>
    ${lr?`<p style="margin:16px 0;font-size:calc(18px*var(--fs,1))">${L('الجولة','Round','Ronda','Rodada','Раунд')} ${lr.round}: ${L('أنت','You','Tú','Você','Вы')} ${names[lr.picks[me.id]]} — ${L('الخصم','Opponent','Rival','Oponente','Соперник')} ${names[lr.picks[other.id]]}<br><b>${lr.winnerId===null?L('تعادل','Draw','Empate','Empate','Ничья'):lr.winnerId===me.id?L('فزت بالجولة 🎉','You won the round 🎉','Ganaste la ronda 🎉','Você venceu a rodada 🎉','Вы выиграли раунд 🎉'):L('خسرت الجولة','You lost the round','Perdiste la ronda','Você perdeu a rodada','Вы проиграли раунд')}</b></p>`:'<p class="muted" style="margin:16px 0">'+L('اختر، واختيارك مخفي عن خصمك لين يختار هو بعد','Pick — your choice stays hidden from your opponent until they pick too','Elige: tu elección queda oculta a tu rival hasta que él también elija','Escolha — sua escolha fica oculta do oponente até ele escolher também','Выбирайте — ваш выбор скрыт от соперника, пока он тоже не выберет')+'</p>'}
    ${s.myPick?`<p class="muted">${L('اخترت','You picked','Elegiste','Você escolheu','Вы выбрали')} ${names[s.myPick]} — ${L('بانتظار خصمك…','waiting for your opponent…','esperando a tu rival…','aguardando seu oponente…','ожидаем соперника…')}</p>`:s.opponentPicked?'<p class="muted">'+L('خصمك اختار، دورك تختار','Your opponent picked — your turn to pick','Tu rival ya eligió, te toca elegir','Seu oponente escolheu — sua vez de escolher','Соперник выбрал — теперь ваш выбор')+'</p>':''}
    <div class="row" style="justify-content:center;gap:10px;margin-top:14px;flex-wrap:wrap">${Object.keys(names).map(k=>`<button class="btn primary" style="padding:14px 18px;font-size:calc(17px*var(--fs,1))" ${!mine||s.myPick?'disabled':''} onclick="gameMove({pick:'${k}'})">${names[k]}</button>`).join('')}</div></div>`;
  }else if(m.game==='chess'){
    const pIndex=m.players[0].id===me.id?0:1;
    const glyphs={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
    const legal=mine?clientChessMoves(s.board,pIndex):[];
    const hints=gameChessSelected!==null?legal.filter(x=>x.from===gameChessSelected):[];
    board=`<div style="display:grid;grid-template-columns:repeat(8,min(42px,calc((100vw - 28px)/8)));gap:0;justify-content:center;margin:14px auto;width:fit-content;border-radius:8px;overflow:hidden">
      ${s.board.map((v,i)=>{const r=Math.floor(i/8),c=i%8,white=v&&v===v.toUpperCase();
        return `<button onclick="gameChessTap(${i})" style="width:100%;aspect-ratio:1;font-size:30px;line-height:1;border:0;cursor:pointer;background:${gameChessSelected===i?'#22c55e':hints.some(h=>h.to===i)?'#f59e0b':(r+c)%2?'#769656':'#eeeed2'};color:${white?'#fff':'#111'};text-shadow:0 1px 2px #0008">${v?glyphs[v.toLowerCase()]:''}</button>`;}).join('')}
    </div><p class="muted" style="text-align:center">${L('قطعك','Your pieces are','Tus piezas son','Suas peças são','Ваши фигуры —')} ${pIndex===0?L('البيضاء','white','las blancas','as brancas','белые'):L('السوداء','black','las negras','as pretas','чёрные')} • ${L('اضغط قطعتك ثم خانة الهدف','tap your piece, then the target square','toca tu pieza y luego la casilla destino','toque na sua peça e depois na casa de destino','нажмите на фигуру, затем на целевую клетку')} • ${L('أسر الملك يفوز، والجندي يترقى وزيرًا تلقائيًا','capturing the king wins, and pawns promote to queen automatically','capturar el rey gana, y el peón corona a dama automáticamente','capturar o rei vence, e o peão promove a dama automaticamente','захват короля побеждает, пешка автоматически становится ферзём')}</p>`;
  }
  view.innerHTML=gameHeader(gameDisplayName(m.game,meta.name),'navBack()',meta.icon)+`
  <div style="padding:4px 12px 26px">
    <div class="row" style="gap:8px">${m.players.map(p=>matchPlayerCard(p,m)).join('<div style="align-self:center;font-weight:900">'+L('ضد','VS','VS','VS','VS')+'</div>')}</div>
    <h3 style="text-align:center;margin:12px 0 4px">${status}</h3>
    ${m.status==='active'?`<p class="muted" style="text-align:center">${L('حالة الخصم:','Opponent status:','Estado del rival:','Status do oponente:','Статус соперника:')} <span id="matchTurnTimer">${other&&other.online?L('الخصم متصل','Opponent is online','El rival está en línea','O oponente está online','Соперник онлайн'):L('بانتظار اتصال الخصم…','Waiting for opponent to connect…','Esperando a que el rival se conecte…','Aguardando o oponente conectar…','Ожидаем подключения соперника…')}</span></p>`:''}
    ${board}
    ${gameChatHtml('match:'+m.id,m.chat,other)}
    ${m.status==='active'?`<div style="text-align:center;margin-top:16px"><button class="btn red" onclick="resignGameMatch()">${icon('flag',18)} ${L('انسحاب / استسلام','Resign / surrender','Abandonar / rendirse','Desistir / render-se','Сдаться')}</button></div>`
    :`<div class="row" style="justify-content:center;margin-top:16px;flex-wrap:wrap">
        <button class="btn green" onclick="rematchGame()">${m.rematch&&m.rematch[me.id]?L('بانتظار موافقة الخصم على الريماتش…','Waiting for opponent to accept the rematch…','Esperando que el rival acepte la revancha…','Aguardando o oponente aceitar a revanche…','Ожидаем согласия соперника на реванш…'):icon('refresh',18)+' '+L('ريماتش','Rematch','Revancha','Revanche','Реванш')}</button>
        <button class="btn primary" onclick="navBack()">${L('رجوع للوبي','Back to lobby','Volver al lobby','Voltar ao lobby','Назад в лобби')}</button>
        <button class="btn" onclick="${m.communityId?`openCommunity(${m.communityId})`:'renderGames()'}">${m.communityId?L('رجوع للمجتمع','Back to community','Volver a la comunidad','Voltar à comunidade','Назад в сообщество'):L('كل الألعاب','All games','Todos los juegos','Todos os jogos','Все игры')}</button></div>
      ${m.rewarded?'<p class="muted" style="text-align:center;margin-top:10px">'+icon('coins',16)+' '+L('انحسبت مكافأة العملات والسمعة لهذه المباراة','Coin and popularity rewards for this match were counted','Se contaron las recompensas de monedas y popularidad de esta partida','As recompensas de moedas e popularidade desta partida foram contadas','Награды монетами и популярностью за этот матч начислены')+'</p>':''}`}
  </div>`;
}
async function gameMove(move){
  if(gameMoveBusy||!gameMatch)return;
  gameMoveBusy=true;
  const matchId=gameMatch.id,version=gameMatch.version;
  document.querySelectorAll('.xo button,.mem button,.checkers button,.playing-card').forEach(b=>b.disabled=true);
  try{
    const clientMoveId='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);
    const d=await post(`/api/games/matches/${matchId}/move`,{move,clientMoveId,expectedVersion:version});
    gameMatch=d.match;gameCheckersSelected=null;gameCrazyPending=null;gameChessSelected=null;renderGameMatch();
    if(gameMatch.game==='memory'&&gameMatch.state.lastPair&&!gameMatch.state.lastPair.matched){
      const v=gameMatch.version;
      setTimeout(()=>{if(gameMatch&&gameMatch.id===matchId&&gameMatch.version===v)renderGameMatch();},1650);
    }
  }catch(e){
    if(e.data&&e.data.match){gameMatch=e.data.match;renderGameMatch();}
    toast(e.message+' — '+L('اللوحة محدثة، جرّب مرة ثانية','the board is updated, try again','el tablero está actualizado, inténtalo de nuevo','o tabuleiro foi atualizado, tente novamente','доска обновлена, попробуйте ещё раз'));
  }finally{
    gameMoveBusy=false;
    if(gameMatch&&gameMatch.id===matchId&&gameMatch.version===version)renderGameMatch();
  }
}
function clientCheckersMoves(board,pIndex,onlyFrom){
  const mine=v=>pIndex===0?(v==='p'||v==='P'):(v==='c'||v==='C');
  const caps=[],steps=[];
  for(let idx=0;idx<64;idx++){
    if(onlyFrom!==null&&onlyFrom!==undefined&&idx!==onlyFrom)continue;
    const v=board[idx];if(!v||!mine(v))continue;
    const r=Math.floor(idx/8),c=idx%8;
    const dirs=(v==='P'||v==='C')?[[-1,-1],[-1,1],[1,-1],[1,1]]:(pIndex===0?[[-1,-1],[-1,1]]:[[1,-1],[1,1]]);
    for(const[dr,dc]of dirs){
      const r1=r+dr,c1=c+dc,r2=r+2*dr,c2=c+2*dc;
      if(r1<0||r1>7||c1<0||c1>7)continue;
      const mid=board[r1*8+c1];
      if(!mid)steps.push({from:idx,to:r1*8+c1});
      else if(!mine(mid)&&r2>=0&&r2<8&&c2>=0&&c2<8&&!board[r2*8+c2])caps.push({from:idx,to:r2*8+c2,capture:r1*8+c1});
    }
  }
  return caps.length?caps:steps;
}
function clientChessMoves(board,pIndex,onlyFrom){
  const mine=v=>pIndex===0?v===v.toUpperCase():v===v.toLowerCase();const moves=[];
  for(let idx=0;idx<64;idx++){if(onlyFrom!==null&&onlyFrom!==undefined&&idx!==onlyFrom)continue;
    const v=board[idx];if(!v||!mine(v))continue;const r=Math.floor(idx/8),c=idx%8,t=v.toLowerCase();
    const push=(rr,cc)=>{if(rr<0||rr>7||cc<0||cc>7)return false;const to=rr*8+cc,target=board[to];
      if(target&&mine(target))return false;moves.push({from:idx,to,capture:target||''});return !target;};
    if(t==='p'){const dir=pIndex===0?-1:1,start=pIndex===0?6:1;
      if(r+dir>=0&&r+dir<8&&!board[(r+dir)*8+c]){moves.push({from:idx,to:(r+dir)*8+c,capture:''});
        if(r===start&&!board[(r+2*dir)*8+c])moves.push({from:idx,to:(r+2*dir)*8+c,capture:''});}
      for(const dc of[-1,1]){const rr=r+dir,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&board[rr*8+cc]&&!mine(board[rr*8+cc]))moves.push({from:idx,to:rr*8+cc,capture:board[rr*8+cc]});}
    }else if(t==='n'){for(const[dr,dc]of[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])push(r+dr,c+dc);}
    else if(t==='k'){for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if(dr||dc)push(r+dr,c+dc);}
    else{const dirs=t==='b'?[[-1,-1],[-1,1],[1,-1],[1,1]]:t==='r'?[[-1,0],[1,0],[0,-1],[0,1]]:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
      for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(push(rr,cc)){rr+=dr;cc+=dc;}}}}
  return moves;
}
function gameChessTap(i){
  const m=gameMatch;if(!m||m.status!=='active'||m.turn!==me.id)return;
  const pIndex=m.players[0].id===me.id?0:1;
  const legal=clientChessMoves(m.state.board,pIndex);
  if(gameChessSelected!==null&&legal.some(x=>x.from===gameChessSelected&&x.to===i)){
    const from=gameChessSelected;gameChessSelected=null;return gameMove({from,to:i});
  }
  if(legal.some(x=>x.from===i)){gameChessSelected=i;renderGameMatch();}
  else toast(L('اختر قطعة تقدر تتحرك','Pick a piece that can move','Elige una pieza que pueda moverse','Escolha uma peça que possa se mover','Выберите фигуру, которая может ходить'));
}
function gameCheckersTap(i){
  const m=gameMatch;if(!m||m.status!=='active'||m.turn!==me.id)return;
  const pIndex=m.players[0].id===me.id?0:1;
  const legal=clientCheckersMoves(m.state.board,pIndex,m.state.mustFrom);
  if(gameCheckersSelected!==null&&legal.some(x=>x.from===gameCheckersSelected&&x.to===i)){
    return gameMove({from:gameCheckersSelected,to:i});
  }
  if(legal.some(x=>x.from===i)){gameCheckersSelected=i;renderGameMatch();}
 else toast(legal.some(x=>x.capture)?L('عندك أكل إجباري','You have a mandatory capture','Tienes una captura obligatoria','Você tem uma captura obrigatória','У вас обязательное взятие'):L('اختر قطعة تقدر تتحرك','Pick a piece that can move','Elige una pieza que pueda moverse','Escolha uma peça que possa se mover','Выберите шашку, которая может ходить'));
}
function gameCrazyPlay(i){
  const card=gameMatch.state.myHand[i];
  if(card&&card.r==='8'){gameCrazyPending=i;renderGameMatch();return;}
  gameMove({index:i});
}
function gameCrazySuit(suit){gameMove({index:gameCrazyPending,suit});}
async function resignGameMatch(){
  if(gameActionBusy||!confirm(L('متأكد تبي تنسحب؟ بيُحسب فوز للخصم','Are you sure you want to resign? It counts as a win for your opponent','¿Seguro que quieres abandonar? Contará como victoria para tu rival','Tem certeza de que quer desistir? Conta como vitória para seu oponente','Вы уверены, что хотите сдаться? Это засчитается как победа соперника')))return;
  gameActionBusy=true;
  try{const d=await post(`/api/games/matches/${gameMatch.id}/resign`);gameMatch=d.match;renderGameMatch();}
  catch(e){toast(e.message+' — '+L('جرّب مرة ثانية','try again','inténtalo de nuevo','tente novamente','попробуйте ещё раз'));}
  finally{gameActionBusy=false;}
}
async function rematchGame(){
  if(gameActionBusy)return;gameActionBusy=true;
  try{
    const d=await post(`/api/games/matches/${gameMatch.id}/rematch`,{accept:true});
    if(d.rematchMatch&&d.rematchMatch.id!==gameMatch.id)return openGameMatch(d.rematchMatch.id);
  gameMatch=d.match;renderGameMatch();toast(L('طلبت ريماتش — بانتظار موافقة الخصم','Rematch requested — waiting for opponent to accept','Revancha pedida: esperando que el rival acepte','Revanche pedida — aguardando o oponente aceitar','Реванш запрошен — ожидаем согласия соперника'));
 }catch(e){toast(e.message+' — '+L('جرّب مرة ثانية','try again','inténtalo de nuevo','tente novamente','попробуйте ещё раз'));}
 finally{gameActionBusy=false;}
}
function playRps(){
  let my=0,bot=0,over=false;
  const names={rock:'🪨 '+L('حجر','Rock','Piedra','Pedra','Камень'),paper:'📄 '+L('ورقة','Paper','Papel','Papel','Бумага'),scissors:'✂️ '+L('مقص','Scissors','Tijera','Tesoura','Ножницы')},beats={rock:'scissors',paper:'rock',scissors:'paper'};
  function draw(msg){
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px;text-align:center"><button class="btn" onclick="openGameLobby(currentGame||'rps',true)" style="float:inline-start">‹ ${L('لوبي اللعبة','Game lobby','Lobby del juego','Lobby do jogo','Лобби игры')}</button>
     <h2 style="margin:34px 0 6px">${gameDisplayName('rps')}</h2><p class="muted">${L('الأول لـ3 يفوز','First to 3 wins','El primero a 3 gana','Primeiro a 3 vence','Первый до 3 побеждает')} — ${L('أنت','You','Tú','Você','Вы')} ${my} • ${L('البوت','Bot','Bot','Bot','Бот')} ${bot}</p>
     <p style="margin:18px 0;font-size:calc(18px*var(--fs,1))">${msg}</p>
     <div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap">${Object.keys(names).map(k=>`<button class="btn primary rpsPick" data-k="${k}" style="padding:14px 18px" ${over?'disabled':''}>${names[k]}</button>`).join('')}</div>
     ${over?'<button class="btn green" style="margin-top:16px" onclick="playRps()">'+L('العب مرة ثانية','Play again','Jugar otra vez','Jogar de novo','Играть ещё раз')+'</button>':''}
     <div id="botGameChat" style="text-align:right;margin-top:18px">${botChatHtml()}</div></div>`;
    document.querySelectorAll('.rpsPick').forEach(b=>b.onclick=()=>{
      const mine=b.dataset.k,botPick=Object.keys(names)[Math.floor(Math.random()*3)];
      let r=L('تعادل','Draw','Empate','Empate','Ничья');
      if(mine!==botPick){if(beats[mine]===botPick){my++;r=L('فزت بالجولة 🎉','You won the round 🎉','Ganaste la ronda 🎉','Você venceu a rodada 🎉','Вы выиграли раунд 🎉');}else{bot++;r=L('خسرت الجولة','You lost the round','Perdiste la ronda','Você perdeu a rodada','Вы проиграли раунд');}}
      if(my>=3){over=true;r+=' — '+L('فزت بالمباراة 🏆','You won the match 🏆','Ganaste la partida 🏆','Você venceu a partida 🏆','Вы выиграли матч 🏆');gameReward();}
      else if(bot>=3){over=true;r+=' — '+L('فاز البوت','The bot won','Ganó el bot','O bot venceu','Бот победил');}
      draw(L('أنت','You','Tú','Você','Вы')+' '+names[mine]+' — '+L('البوت','Bot','Bot','Bot','Бот')+' '+names[botPick]+'<br><b>'+r+'</b>');
    });
  }
  draw(L('اختر واحدًا','Pick one','Elige uno','Escolha um','Выберите одно'));
}
function playChess(){
  const back=['r','n','b','q','k','b','n','r'];let board=Array(64).fill(''),selected=null,over=false,msg=L('دورك — أنت الأبيض، أسر ملك البوت يفوز','Your turn — you are white; capturing the bot king wins','Tu turno: eres las blancas; capturar el rey del bot gana','Sua vez — você é as brancas; capturar o rei do bot vence','Ваш ход — вы играете белыми; захват короля бота приносит победу');
  for(let c=0;c<8;c++){board[c]=back[c];board[8+c]='p';board[48+c]='P';board[56+c]=back[c].toUpperCase();}
  const glyphs={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
  function apply(m){let v=board[m.from];board[m.from]='';if(v==='P'&&m.to<8)v='Q';if(v==='p'&&m.to>=56)v='q';board[m.to]=v;return m.capture;}
  function draw(){
    const legal=over?[]:clientChessMoves(board,0);
    const hints=selected!==null?legal.filter(x=>x.from===selected):[];
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px;text-align:center"><button class="btn" onclick="openGameLobby(currentGame||'chess',true)" style="float:inline-start">‹ ${L('لوبي اللعبة','Game lobby','Lobby del juego','Lobby do jogo','Лобби игры')}</button>
     <h2 style="margin:34px 0 6px">${gameDisplayName('chess')}</h2><p class="muted">${msg}</p>
     <div style="display:grid;grid-template-columns:repeat(8,min(42px,calc((100vw - 28px)/8)));justify-content:center;margin:14px auto;width:fit-content;border-radius:8px;overflow:hidden">
     ${board.map((v,i)=>{const r=Math.floor(i/8),c=i%8,white=v&&v===v.toUpperCase();
       return `<button class="chessSq" data-i="${i}" style="width:100%;aspect-ratio:1;font-size:30px;line-height:1;border:0;cursor:pointer;background:${selected===i?'#22c55e':hints.some(h=>h.to===i)?'#f59e0b':(r+c)%2?'#769656':'#eeeed2'};color:${white?'#fff':'#111'};text-shadow:0 1px 2px #0008">${v?glyphs[v.toLowerCase()]:''}</button>`;}).join('')}
     </div>${over?'<button class="btn green" onclick="playChess()">'+L('العب مرة ثانية','Play again','Jugar otra vez','Jogar de novo','Играть ещё раз')+'</button>':''}
     <div id="botGameChat" style="text-align:right;margin-top:18px">${botChatHtml()}</div></div>`;
    document.querySelectorAll('.chessSq').forEach(b=>b.onclick=()=>{
      if(over)return;const i=+b.dataset.i;
      if(selected!==null&&legal.some(x=>x.from===selected&&x.to===i)){
        const m=legal.find(x=>x.from===selected&&x.to===i);selected=null;
        if(apply(m)==='k'){over=true;msg=L('فزت — أسرت ملك البوت 🏆','You won — you captured the bot king 🏆','Ganaste: capturaste el rey del bot 🏆','Você venceu — capturou o rei do bot 🏆','Вы победили — захватили короля бота 🏆');gameReward();return draw();}
        const botMoves=clientChessMoves(board,1);
        if(!botMoves.length){over=true;msg=L('تعادل — البوت ما عنده حركة','Draw — the bot has no move','Empate: el bot no tiene movimientos','Empate — o bot não tem jogadas','Ничья — у бота нет ходов');return draw();}
        const caps=botMoves.filter(x=>x.capture),pool=caps.length&&Math.random()<(botLevel==='easy'?0.2:0.8)?caps:botMoves;
        const bm=pool[Math.floor(Math.random()*pool.length)];
        if(apply(bm)==='K'){over=true;msg=L('خسرت — البوت أسر ملكك','You lost — the bot captured your king','Perdiste: el bot capturó tu rey','Você perdeu — o bot capturou seu rei','Вы проиграли — бот захватил вашего короля');return draw();}
        if(!clientChessMoves(board,0).length){over=true;msg=L('تعادل — ما عندك حركة','Draw — you have no move','Empate: no tienes movimientos','Empate — você não tem jogadas','Ничья — у вас нет ходов');return draw();}
        msg=L('دورك','Your turn','Tu turno','Sua vez','Ваш ход');return draw();
      }
      if(legal.some(x=>x.from===i)){selected=i;draw();}
    });
  }
  draw();
}
function playCheckers(){
  // player: p/P at bottom, cpu: c/C at top. Captures mandatory, multi-jumps, kings move one diagonal any direction.
 let board=Array.from({length:8},()=>Array(8).fill('')),selected=null,over=false,msg=L('دورك — أنت ، الأكل إجباري إذا توفر','Your turn — you are white; captures are mandatory when available','Tu turno: eres las blancas; la captura es obligatoria si está disponible','Sua vez — você é as brancas; a captura é obrigatória quando disponível','Ваш ход — вы играете белыми; взятие обязательно, если доступно');
  for(let r=0;r<3;r++)for(let c=0;c<8;c++)if((r+c)%2)board[r][c]='c';
  for(let r=5;r<8;r++)for(let c=0;c<8;c++)if((r+c)%2)board[r][c]='p';
  const mine=v=>v==='p'||v==='P', cpu=v=>v==='c'||v==='C';
  function movesFor(r,c,onlyCaptures=false){
    const v=board[r][c];if(!v)return[];
    const dirs=(v==='P'||v==='C')?[[-1,-1],[-1,1],[1,-1],[1,1]]:(mine(v)?[[-1,-1],[-1,1]]:[[1,-1],[1,1]]);
    const caps=[],steps=[];
    for(const[dr,dc]of dirs){
      const r1=r+dr,c1=c+dc,r2=r+2*dr,c2=c+2*dc;
      if(r1>=0&&r1<8&&c1>=0&&c1<8&&!board[r1][c1])steps.push({from:[r,c],to:[r1,c1]});
      if(r2>=0&&r2<8&&c2>=0&&c2<8&&board[r1]&&board[r1][c1]&&mine(board[r1][c1])!==mine(v)&&!board[r2][c2])
        caps.push({from:[r,c],to:[r2,c2],capture:[r1,c1]});
    }
    return onlyCaptures?caps:(caps.length?caps:steps);
  }
  function allMoves(isPlayer){
    let caps=[],steps=[];
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){
      const v=board[r][c];if(!v||mine(v)!==isPlayer)continue;
      const ms=movesFor(r,c);ms.forEach(m=>(m.capture?caps:steps).push(m));
    }
    return caps.length?caps:steps;
  }
  function apply(m){
    const[fr,fc]=m.from,[tr,tc]=m.to;let v=board[fr][fc];board[fr][fc]='';
    if(m.capture)board[m.capture[0]][m.capture[1]]='';
    if(v==='p'&&tr===0)v='P';if(v==='c'&&tr===7)v='C';
    board[tr][tc]=v;return v;
  }
  function counts(){let a=0,b=0;board.flat().forEach(v=>{if(mine(v))a++;if(cpu(v))b++;});return[a,b];}
  function finish(){
    const[a,b]=counts();
  if(!b||!allMoves(false).length){over=true;msg=L('فزت في الداما ','You won at checkers ','Ganaste a las damas ','Você venceu nas damas ','Вы победили в шашки ');gameReward();return true;}
  if(!a||!allMoves(true).length){over=true;msg=L('خسرت في الداما ','You lost at checkers ','Perdiste a las damas ','Você perdeu nas damas ','Вы проиграли в шашки ');return true;}
    return false;
  }
  function cpuTurn(){
    if(finish())return draw();
    let moves=allMoves(false);
    let m=moves[Math.floor(Math.random()*moves.length)];
    apply(m);
    while(m.capture){
      const more=movesFor(m.to[0],m.to[1],true);
      if(!more.length)break;
      m=more[Math.floor(Math.random()*more.length)];apply(m);
    }
  msg=L('دورك — أنت ','Your turn — you are white ','Tu turno: eres las blancas ','Sua vez — você é as brancas ','Ваш ход — вы играете белыми ');finish();draw();
  }
  function draw(){
    const legal=over?[]:allMoves(true);
    const hints=selected?legal.filter(m=>m.from[0]===selected[0]&&m.from[1]===selected[1]):[];
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px"><button class="btn" onclick="openGameLobby(currentGame||'xo',true)">‹ ${L('لوبي اللعبة','Game lobby','Lobby del juego','Lobby do jogo','Лобби игры')}</button>
    <h2 style="text-align:center;margin:14px 0 4px">${gameDisplayName('checkers')} ${icon('checkers',20)}</h2>
    <p class="muted" style="text-align:center">${msg}<br>${L('قطعك','Your pieces','Tus piezas','Suas peças','Ваших шашек')} ${counts()[0]} • ${L('قطع البوت','Bot pieces','Piezas del bot','Peças do bot','Шашек бота')} ${counts()[1]}</p>
    <div class="checkers">${board.map((row,r)=>row.map((v,c)=>{
      const hint=hints.some(m=>m.to[0]===r&&m.to[1]===c);
      const piece=v==='p'?'<span class="piece-dot piece-white" style="width:26px;height:26px"></span>':v==='P'?icon('crown',24):v==='c'?'<span class="piece-dot piece-black" style="width:26px;height:26px"></span>':v==='C'?icon('crown',24):'';
      return `<button class="${(r+c)%2?'dark':'light'} ${selected&&selected[0]===r&&selected[1]===c?'sel':''} ${hint?'hint':''}" onclick="checkersTap(${r},${c})">${piece}</button>`;
    }).join('')).join('')}</div>
    <div style="text-align:center"><button class="btn primary" onclick="playCheckers()">${L('لعبة جديدة ضد البوت','New game vs the bot','Nueva partida contra el bot','Novo jogo contra o bot','Новая игра с ботом')}</button></div><div id="botGameChat">${botChatHtml()}</div></div>`;
  }
  window.checkersTap=(r,c)=>{
    if(over)return;
    const legal=allMoves(true);
    if(selected){
      const m=legal.find(x=>x.from[0]===selected[0]&&x.from[1]===selected[1]&&x.to[0]===r&&x.to[1]===c);
      if(m){
        apply(m);
    if(m.capture&&movesFor(r,c,true).length){selected=[r,c];msg=L('أكل متسلسل! كمل الأكل بنفس القطعة','Capture chain! Keep capturing with the same piece','¡Cadena de capturas! Sigue capturando con la misma pieza','Cadeia de capturas! Continue capturando com a mesma peça','Серия взятий! Продолжайте брать той же шашкой');draw();return;}
    selected=null;if(finish())return draw();msg=L('البوت يفكر…','The bot is thinking…','El bot está pensando…','O bot está pensando…','Бот думает…');draw();setTimeout(cpuTurn,450);return;
      }
    }
  if(mine(board[r][c])&&legal.some(m=>m.from[0]===r&&m.from[1]===c)){selected=[r,c];msg=L('اختر الخانة الخضراء','Pick the green square','Elige la casilla verde','Escolha a casa verde','Выберите зелёную клетку');}
    else{selected=null;msg=legal.some(m=>m.capture)?L('عندك أكل إجباري، اختر قطعة تقدر تأكل','You have a mandatory capture — pick a piece that can capture','Tienes una captura obligatoria: elige una pieza que pueda capturar','Você tem uma captura obrigatória — escolha uma peça que possa capturar','У вас обязательное взятие — выберите шашку, которая может брать'):L('اختر قطعة بيضاء تقدر تتحرك','Pick a white piece that can move','Elige una pieza blanca que pueda moverse','Escolha uma peça branca que possa se mover','Выберите белую шашку, которая может ходить');}
    draw();
  };
  draw();
}
function playCrazyEights(){
  const suits=['♠','♥','♦','♣'],ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  let deck=suits.flatMap(s=>ranks.map(r=>({s,r}))).sort(()=>Math.random()-.5);
 let player=deck.splice(0,7),cpu=deck.splice(0,7),discard=[deck.pop()],activeSuit=discard[0].s,over=false,msg=L('طابِق النوع أو الرقم، والـ8 تغيّر النوع','Match the suit or rank; an 8 changes the suit','Coincide palo o número; el 8 cambia el palo','Combine naipe ou número; o 8 troca o naipe','Совпадение по масти или рангу; восьмёрка меняет масть'),pendingEight=null;
  const top=()=>discard[discard.length-1];
  const playable=card=>card.r==='8'||card.s===activeSuit||card.r===top().r;
  function ensureDeck(){
    if(deck.length)return true;
    if(discard.length<=1)return false;
    const t=discard.pop();deck=discard.sort(()=>Math.random()-.5);discard=[t];return true;
  }
  function cpuTurn(){
    if(over)return;
    let i=cpu.findIndex(playable);
    if(i<0&&ensureDeck()){cpu.push(deck.pop());i=cpu.findIndex(playable);}
    if(i>=0){
      const card=cpu.splice(i,1)[0];discard.push(card);
      activeSuit=card.r==='8'?suits[Math.floor(Math.random()*4)]:card.s;
      msg=L('البوت لعب ','The bot played ','El bot jugó ','O bot jogou ','Бот сыграл ')+card.r+card.s+(card.r==='8'?L(' وغيّر النوع إلى ',' and changed the suit to ',' y cambió el palo a ',' e trocou o naipe para ',' и сменил масть на ')+activeSuit:'');
  }else msg=L('البوت ما عنده لعبة، دورك','The bot has no play — your turn','El bot no tiene jugada, tu turno','O bot não tem jogada — sua vez','У бота нет хода — ваш ход');
  if(!cpu.length){over=true;msg=L('البوت خلّص بطاقاته، خسرت ','The bot emptied its hand — you lost ','El bot se quedó sin cartas, perdiste ','O bot ficou sem cartas — você perdeu ','Бот избавился от всех карт — вы проиграли ');}
    draw();
  }
  function cardHtml(card,i,clickable){
    const red=card.s==='♥'||card.s==='♦';
    return `<button class="playing-card ${red?'red':''}" ${clickable?`onclick="crazyPlay(${i})" ${playable(card)?'':'disabled'}`:'disabled'}><span>${card.r}</span><span style="font-size:calc(22px*var(--fs,1))">${card.s}</span></button>`;
  }
  function draw(){
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px"><button class="btn" onclick="openGameLobby(currentGame||'xo',true)">‹ ${L('لوبي اللعبة','Game lobby','Lobby del juego','Lobby do jogo','Лобби игры')}</button>
    <h2 style="text-align:center;margin:14px 0 4px">${gameDisplayName('crazy')} ${icon('cards',20)}</h2>
    <p class="muted" style="text-align:center">${msg}</p>
    <div class="card" style="text-align:center;margin-top:12px">
      <div class="muted">${L('بطاقات البوت:','Bot cards:','Cartas del bot:','Cartas do bot:','Карт у бота:')} ${cpu.length} ${icon('card-back',18)}</div>
      <div style="margin:14px 0">${cardHtml(top(),-1,false)}</div>
      <div>${L('النوع الحالي:','Current suit:','Palo actual:','Naipe atual:','Текущая масть:')} <b style="font-size:calc(20px*var(--fs,1))">${activeSuit}</b> • ${L('في الرزمة:','In the deck:','En el mazo:','No baralho:','В колоде:')} ${deck.length}</div>
      ${pendingEight!==null?`<div style="margin-top:12px"><b>${L('اختر النوع الجديد:','Choose the new suit:','Elige el nuevo palo:','Escolha o novo naipe:','Выберите новую масть:')}</b><div class="row" style="justify-content:center;margin-top:8px">
        ${suits.map(s=>`<button class="btn primary" onclick="crazySuit('${s}')">${s}</button>`).join('')}</div></div>`:''}
    </div>
    <h3 style="text-align:center;margin:12px 0 8px">${L('بطاقاتك','Your cards','Tus cartas','Suas cartas','Ваши карты')} (${player.length})</h3>
    <div style="display:flex;gap:7px;flex-wrap:wrap;justify-content:center">${player.map((c,i)=>cardHtml(c,i,!over&&pendingEight===null)).join('')}</div>
    <div class="row" style="justify-content:center;margin-top:16px">
      <button class="btn" onclick="crazyDraw()" ${over||pendingEight!==null?'disabled':''}>${L('اسحب بطاقة','Draw a card','Robar una carta','Comprar uma carta','Взять карту')}</button>
      <button class="btn primary" onclick="playCrazyEights()">${L('لعبة جديدة ضد البوت','New game vs the bot','Nueva partida contra el bot','Novo jogo contra o bot','Новая игра с ботом')}</button></div><div id="botGameChat">${botChatHtml()}</div></div>`;
  }
  window.crazyPlay=i=>{
    if(over||pendingEight!==null||!playable(player[i]))return;
  if(player[i].r==='8'){pendingEight=i;msg=L('اختر نوعًا جديدًا','Choose a new suit','Elige un nuevo palo','Escolha um novo naipe','Выберите новую масть');draw();return;}
    const card=player.splice(i,1)[0];discard.push(card);activeSuit=card.s;
  if(!player.length){over=true;msg=L('خلّصت بطاقاتك، فزت ','You emptied your hand — you won ','Te quedaste sin cartas, ganaste ','Você ficou sem cartas — venceu ','Вы избавились от всех карт — победа ');gameReward();draw();return;}
  msg=L('البوت يفكر…','The bot is thinking…','El bot está pensando…','O bot está pensando…','Бот думает…');draw();setTimeout(cpuTurn,500);
  };
  window.crazySuit=suit=>{
    const card=player.splice(pendingEight,1)[0];pendingEight=null;discard.push(card);activeSuit=suit;
  if(!player.length){over=true;msg=L('خلّصت بطاقاتك، فزت ','You emptied your hand — you won ','Te quedaste sin cartas, ganaste ','Você ficou sem cartas — venceu ','Вы избавились от всех карт — победа ');gameReward();draw();return;}
  msg=L('غيّرت النوع إلى ','You changed the suit to ','Cambiaste el palo a ','Você trocou o naipe para ','Вы сменили масть на ')+suit+L('، البوت يفكر…',', the bot is thinking…',', el bot está pensando…',', o bot está pensando…',', бот думает…');draw();setTimeout(cpuTurn,500);
  };
  window.crazyDraw=()=>{
    if(over||pendingEight!==null)return;
  if(!ensureDeck()){msg=L('خلصت الرزمة','The deck is empty','Se acabó el mazo','O baralho acabou','Колода закончилась');draw();return;}
  player.push(deck.pop());msg=L('سحبت بطاقة، دور البوت','You drew a card — bot turn','Robaste una carta, turno del bot','Você comprou uma carta — vez do bot','Вы взяли карту — ход бота');draw();setTimeout(cpuTurn,500);
  };
  draw();
}
async function gameReward(){try{const d=await post('/api/games/bot-reward',{communityId:gameComm?gameComm.id:null,game:currentGame||''});me.coins=d.coins;toast(L('ربحت 5 عملات ','You earned 5 coins ','Ganaste 5 monedas ','Você ganhou 5 moedas ','Вы заработали 5 монет '));}catch(e){}}
function playXO(){
  let board=Array(9).fill(''),over=false;
  const win=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const winner=b=>{for(const w of win)if(b[w[0]]&&b[w[0]]===b[w[1]]&&b[w[1]]===b[w[2]])return b[w[0]];return b.every(x=>x)?'draw':'';};
  function draw(msg){
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px"><button class="btn" onclick="openGameLobby(currentGame||'xo',true)">‹ ${L('لوبي اللعبة','Game lobby','Lobby del juego','Lobby do jogo','Лобби игры')}</button>
    <h2 style="text-align:center;margin:14px 0 4px">${gameDisplayName('xo')} ${icon('xo',20)}</h2><p class="muted" style="text-align:center">${msg||L('دورك — أنت X','Your turn — you are X','Tu turno: eres X','Sua vez — você é X','Ваш ход — вы играете X')}</p>
    <div class="xo">${board.map((v,i)=>`<button onclick="xoMove(${i})" style="color:${v==='X'?'#2ea6ff':'#ff6fae'}">${v}</button>`).join('')}</div>
    <div style="text-align:center"><button class="btn primary" onclick="playXO()">${L('لعبة جديدة ضد البوت','New game vs the bot','Nueva partida contra el bot','Novo jogo contra o bot','Новая игра с ботом')}</button></div><div id="botGameChat">${botChatHtml()}</div></div>`;
  }
  window.xoMove=i=>{
    if(over||board[i])return;board[i]='X';
    let w=winner(board);
    if(!w){
      const empty=board.map((v,j)=>v?'':j).filter(x=>x!=='');
      let move=botLevel==='easy'&&Math.random()<0.6?undefined:empty.find(j=>{const b=[...board];b[j]='O';return winner(b)==='O';});
      if(move===undefined)move=empty.find(j=>{const b=[...board];b[j]='X';return winner(b)==='X';});
      if(move===undefined)move=empty[Math.floor(Math.random()*empty.length)];
      board[move]='O';w=winner(board);
    }
    if(w){over=true;draw(w==='draw'?L('تعادل!','Draw!','¡Empate!','Empate!','Ничья!'):w==='X'?L('فزت','You won','Ganaste','Você venceu','Вы победили'):L('خسرت','You lost','Perdiste','Você perdeu','Вы проиграли'));if(w==='X')gameReward();}
    else draw();
  };
  draw();
}
function playMemory(){
  const icons=['palm','star','moon','coffee','ball','gamepad','gem','crown'];
  let cards=[...icons,...icons].sort(()=>Math.random()-.5).map((ic,i)=>({ic,open:false,done:false}));
  let first=null,lock=false,matched=0;
  function draw(){
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px"><button class="btn" onclick="openGameLobby(currentGame||'xo',true)">‹ ${L('لوبي اللعبة','Game lobby','Lobby del juego','Lobby do jogo','Лобби игры')}</button>
    <h2 style="text-align:center;margin:14px 0 4px">${gameDisplayName('memory')} ${icon('cards',18)}</h2>
    <p class="muted" style="text-align:center">${L('طابِق','Matched','Emparejados','Combinados','Найдено пар:')} ${matched} ${L('من','of','de','de','из')} ${icons.length} ${L('أزواج','pairs','','','')}</p>
    <div class="mem">${cards.map((c,i)=>`<button class="${c.open||c.done?'open':''}" onclick="memFlip(${i})">${c.open||c.done?icon(c.ic,32):'؟'}</button>`).join('')}</div>
    <div style="text-align:center"><button class="btn primary" onclick="playMemory()">${L('لعبة جديدة ضد البوت','New game vs the bot','Nueva partida contra el bot','Novo jogo contra o bot','Новая игра с ботом')}</button></div><div id="botGameChat">${botChatHtml()}</div></div>`;
  }
  window.memFlip=i=>{
    if(lock||cards[i].open||cards[i].done)return;cards[i].open=true;
    if(first===null){first=i;draw();return;}
    if(cards[first].ic===cards[i].ic){cards[first].done=cards[i].done=true;matched++;first=null;draw();
   if(matched===icons.length){toast(L('أنهيت اللعبة ','You finished the game ','Terminaste el juego ','Você terminou o jogo ','Вы завершили игру '));gameReward();}}
    else{lock=true;draw();setTimeout(()=>{cards[first].open=cards[i].open=false;first=null;lock=false;draw();},750);}
  };
  draw();
}
function playDice(){
  view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px;text-align:center"><button class="btn" onclick="openGameLobby(currentGame||'dice',true)" style="float:inline-start">‹ ${L('لوبي اللعبة','Game lobby','Lobby del juego','Lobby do jogo','Лобби игры')}</button>
   <h2 style="margin:34px 0 6px">${gameDisplayName('dice')} ${icon('dice',18)}</h2><p class="muted">${L('اختر رقمًا ثم ارمِ النرد','Pick a number, then roll the die','Elige un número y tira el dado','Escolha um número e jogue o dado','Выберите число и бросьте кубик')}</p>
   <div id="diceFace" style="margin:18px 0">${icon('dice',64)}</div>
   <div class="row" style="justify-content:center;gap:8px">${[1,2,3,4,5,6].map(n=>`<button class="btn dicePick" data-n="${n}">${n}</button>`).join('')}</div>
   <p id="diceMsg" class="muted" style="margin-top:16px"></p><div id="botGameChat" style="text-align:right">${botChatHtml()}</div></div>`;
  let pick=0;
  document.querySelectorAll('.dicePick').forEach(b=>b.onclick=()=>{
    pick=+b.dataset.n;
    document.querySelectorAll('.dicePick').forEach(x=>x.classList.toggle('primary',x===b));
    let n=0;
  const iv=setInterval(()=>{$('#diceFace').innerHTML=diceFace(1+Math.floor(Math.random()*6),88);if(++n>9){clearInterval(iv);
      const roll=1+Math.floor(Math.random()*6);$('#diceFace').innerHTML=diceFace(roll,88);
   $('#diceMsg').textContent=roll===pick?L('صح! فزت ','Correct! You won ','¡Correcto! Ganaste ','Correto! Você venceu ','Верно! Вы победили '):L('طلع ','It rolled ','Salió ','Saiu ','Выпало ')+roll+L(' — حاول مرة ثانية',' — try again',' — inténtalo de nuevo',' — tente novamente',' — попробуйте ещё раз');
      if(roll===pick)gameReward();}},70);
  });
}
function playConnect(){
  const R=6,C=7;let board=Array.from({length:R},()=>Array(C).fill(0)),over=false;
  function drop(col,who){for(let r=R-1;r>=0;r--)if(!board[r][col]){board[r][col]=who;return r;}return -1;}
  function won(who){for(let r=0;r<R;r++)for(let c=0;c<C;c++){
    for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){
      let ok=true;for(let k=0;k<4;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=R||cc<0||cc>=C||board[rr][cc]!==who){ok=false;break;}}
      if(ok)return true;}}return false;}
  function draw(msg){
    view.innerHTML=`<div style="padding:calc(14px + env(safe-area-inset-top)) 14px 14px"><button class="btn" onclick="openGameLobby(currentGame||'xo',true)">‹ ${L('لوبي اللعبة','Game lobby','Lobby del juego','Lobby do jogo','Лобби игры')}</button>
    <h2 style="text-align:center;margin:14px 0 4px">${gameDisplayName('connect')} ${icon('connect',20)}</h2>
    <p class="muted" style="text-align:center">${msg||L('دورك — اضغط عمودًا','Your turn — tap a column','Tu turno: toca una columna','Sua vez — toque em uma coluna','Ваш ход — нажмите на колонку')}</p>
    <div style="display:grid;grid-template-columns:repeat(7,min(44px,calc((100vw - 74px)/7)));gap:5px;justify-content:center;margin:14px 0;background:#1d4ed8;padding:10px;border-radius:8px;width:fit-content;margin-inline:auto">
    ${board.flatMap((row,r)=>row.map((v,c)=>`<button onclick="connMove(${c})" style="width:100%;aspect-ratio:1;border-radius:50%;background:${v===1?'#e5484d':v===2?'#f5d90a':'#120d2e'}"></button>`)).join('')}
    </div><div style="text-align:center"><button class="btn primary" onclick="playConnect()">${L('لعبة جديدة ضد البوت','New game vs the bot','Nueva partida contra el bot','Novo jogo contra o bot','Новая игра с ботом')}</button></div><div id="botGameChat">${botChatHtml()}</div></div>`;
  }
  window.connMove=c=>{
    if(over||drop(c,1)<0)return;
    if(won(1)){over=true;draw(L('فزت','You won','Ganaste','Você venceu','Вы победили'));gameReward();return;}
    const cols=[...Array(C).keys()].filter(x=>board[0][x]===0);
    if(!cols.length){over=true;draw(L('تعادل','Draw','Empate','Empate','Ничья'));return;}
    let pickCol=cols[Math.floor(Math.random()*cols.length)];
    if(botLevel!=='easy'){
      const sim=(c,who)=>{const r=drop(c,who);const w=r>=0&&won(who);if(r>=0)board[r][c]=0;return w;};
      pickCol=cols.find(c=>sim(c,2))??cols.find(c=>sim(c,1))??pickCol;
    }
    drop(pickCol,2);
    if(won(2)){over=true;draw(L('خسرت','You lost','Perdiste','Você perdeu','Вы проиграли'));return;}
    draw();
  };
  draw();
}
/* ---------- My Wallet ---------- */
window.__gamesChunk={openCommunityGames,renderGames,openGameLobby,renderGameLobby,acceptGameInvite,rejectGameInvite,openGameMatch,startBotGame};
