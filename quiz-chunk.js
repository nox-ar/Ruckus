/* quiz chunk: lazy-loaded by app.js on first use. */
function closeQuizRankings(pid){
  const st=quizPlay[pid];if(st){stopQuizTimer(st);if(st.countTimer)clearInterval(st.countTimer);if(st.advanceTimer)clearTimeout(st.advanceTimer);delete quizPlay[pid];}
  const el=document.getElementById('quizOverlay');if(el)el.remove();
}
function quizShareWrapText(ctx,text,maxWidth,maxLines){
  const words=String(text||'').split(/\s+/).filter(Boolean);const lines=[];let line='';
  for(const w of words){const t=line?line+' '+w:w;
    if(ctx.measureText(t).width<=maxWidth||!line)line=t;
    else{lines.push(line);line=w;if(lines.length===maxLines)break;}}
  if(line&&lines.length<maxLines)lines.push(line);
  if(lines.length===maxLines&&words.join(' ').length>lines.join(' ').length)
    lines[maxLines-1]=lines[maxLines-1].replace(/\s+\S*$/,'')+'…';
  return lines;
}
function loadQuizShareAvatar(src){
  return new Promise(resolve=>{
    if(!src)return resolve(null);
    const img=new Image();
    if(/^https?:\/\//.test(src)&&!src.startsWith(location.origin))img.crossOrigin='anonymous';
    img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=src;
    setTimeout(()=>resolve(img.complete&&img.naturalWidth?img:null),4000);
  });
}
async function makeQuizShareImage(p,result,beaten,mine){
  const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#17102e');g.addColorStop(.55,'#0b0b12');g.addColorStop(1,'#241047');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  const cols=['#2dd4bf','#f472b6','#a3e635','#38bdf8','#facc15','#a78bfa'];
  let seed=42;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
  for(let i=0;i<130;i++){x.globalAlpha=.35+rnd()*.6;x.fillStyle=cols[i%cols.length];
    x.beginPath();x.arc(rnd()*W,rnd()*H,4+rnd()*9,0,7);x.fill();}
  x.globalAlpha=1;x.textAlign='center';x.direction='rtl';
  x.fillStyle='#a78bfa';x.font='900 54px system-ui, Arial';x.fillText('Ruckus',W/2,104);
  x.fillStyle='#ffffff';x.font='800 40px system-ui, Arial';
  x.fillText(L('نتيجتي في الاختبار','My quiz result','Mi resultado','Meu resultado','Мой результат'),W/2,176);
  const name=(mine&&mine.user&&(mine.user.localName||mine.user.name))||(me&&(me.name))||'';
  const avatarSrc=(mine&&mine.user&&mine.user.avatar)||(me&&me.avatar)||'';
  const img=await loadQuizShareAvatar(avatarSrc);
  const cx=W/2,cy=380,r=118;
  x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();
  if(img){const sc=Math.max((r*2)/img.naturalWidth,(r*2)/img.naturalHeight);
    x.drawImage(img,cx-img.naturalWidth*sc/2,cy-img.naturalHeight*sc/2,img.naturalWidth*sc,img.naturalHeight*sc);}
  else{x.fillStyle='#7c5cff';x.fillRect(cx-r,cy-r,r*2,r*2);
    x.fillStyle='#fff';x.font='900 110px system-ui, Arial';x.textBaseline='middle';
    x.fillText((name||'R').trim().slice(0,1).toUpperCase(),cx,cy+6);x.textBaseline='alphabetic';}
  x.restore();
  x.lineWidth=10;x.strokeStyle='#00c853';x.beginPath();x.arc(cx,cy,r+5,0,7);x.stroke();
  x.fillStyle='#fff';x.font='900 58px system-ui, Arial';
  x.fillText(quizShareWrapText(x,name,900,1)[0]||'',W/2,592);
  x.fillStyle='#d6d6e8';x.font='700 44px system-ui, Arial';
  quizShareWrapText(x,p.title||L('اختبار','Quiz'),880,2).forEach((ln,i)=>x.fillText(ln,W/2,672+i*58));
  x.fillStyle='#ffffff';x.font='900 190px system-ui, Arial';
  x.fillText(String(+result.points||0),W/2,960);
  x.fillStyle='#a7f3c9';x.font='800 42px system-ui, Arial';
  x.fillText(L('نقطة','points','puntos','pontos','очков'),W/2,1024);
  x.fillStyle='#ffffff';x.font='800 46px system-ui, Arial';
  x.fillText(`${+result.correctCount||0}/${+result.total||0} • ${L(`هزمت ${beaten}% من اللاعبين`,`Beat ${beaten}% of players`,`Superó al ${beaten}%`,`Venceu ${beaten}%`,`Опередил ${beaten}%`)}`,W/2,1136);
  x.fillStyle='#8a8798';x.font='700 34px system-ui, Arial';
  x.fillText('ruckusar.site',W/2,1268);
  let url=c.toDataURL('image/jpeg',.88);
  for(const q of [.8,.72,.62,.52]){if(url.length<400000)break;url=c.toDataURL('image/jpeg',q);}
  return url;
}
function closeQuizSharePreview(){const el=document.getElementById('quizSharePreview');if(el)el.remove();quizShareCard=null;}
function saveQuizShareImage(){
  if(!quizShareCard)return;
  const a=document.createElement('a');a.href=quizShareCard.image;a.download='ruckus-quiz-result.jpg';a.click();
}
async function nativeShareQuizImage(){
  if(!quizShareCard)return;
  try{
    const blob=await(await fetch(quizShareCard.image)).blob();
    const file=new File([blob],'ruckus-quiz-result.jpg',{type:'image/jpeg'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Ruckus'});return;}
    const a=document.createElement('a');a.href=quizShareCard.image;a.download='ruckus-quiz-result.jpg';a.click();
  }catch(e){if(e&&e.name!=='AbortError')toast(e.message);}
}
async function shareQuizResult(pid,btn){
  if(btn&&btn.disabled)return;if(btn)btn.disabled=true;
  try{
    let p=(window._postCache||{})[pid];
    try{const d=await api('/api/posts/'+pid);if(d.post){p=d.post;window._postCache=window._postCache||{};window._postCache[pid]=p;}}catch(e){if(!p)throw e;}
    if(!p||!p.quizResult){toast(L('العب الاختبار أولًا عشان تشارك نتيجتك','Play the quiz first to share your result','Juega primero para compartir tu resultado','Jogue primeiro para compartilhar seu resultado','Сначала пройдите викторину'));return;}
    if(previewGate(p.communityId))return;
    const top=(p.quizTopPlayers||[]).slice().sort((a,b)=>(b.points||0)-(a.points||0));
    const mine=top.find(x=>me&&x.user&&x.user.id===me.id)||null;
    const myScore=+p.quizResult.points||0;
    const beaten=top.length>1?Math.round(top.filter(x=>(+x.points||0)<myScore).length/(top.length-1)*100):0;
    const image=await makeQuizShareImage(p,p.quizResult,beaten,mine);
    quizShareCard={pid,image};
    closeQuizSharePreview();quizShareCard={pid,image};
    const el=document.createElement('div');el.id='quizSharePreview';el.className='quiz-share-preview';
    el.innerHTML=`<div class="quiz-share-card">
      <img decoding="async" src="${image}" alt="">
      <div class="quiz-share-actions">
        <button type="button" class="primary" onclick="nativeShareQuizImage()">${L('مشاركة','Share','Compartir','Compartilhar','Поделиться')}</button>
        <button type="button" onclick="saveQuizShareImage()">${L('حفظ الصورة','Save image','Guardar imagen','Salvar imagem','Сохранить картинку')}</button>
        <button type="button" onclick="closeQuizSharePreview()">${L('إلغاء','Cancel','Cancelar','Cancelar','Отмена')}</button>
      </div></div>`;
    document.body.appendChild(el);
  }catch(e){toast(e.message);}
  finally{if(btn)btn.disabled=false;}
}
async function openQuizRankings(pid){
  let p=(window._postCache||{})[pid];
  try{const d=await api('/api/posts/'+pid);if(d.post){p=d.post;window._postCache=window._postCache||{};window._postCache[pid]=p;}}catch(e){if(!p){toast(e.message);return;}}
  if(!p)return;
  const top=(p.quizTopPlayers||[]).slice().sort((a,b)=>(b.points||0)-(a.points||0));
  const result=p.quizResult||null;
  const myScore=result?+result.points||0:0;
  const attempts=result?Math.max(1,+result.attempts||1):0;
  const beaten=result&&top.length>1?Math.round(top.filter(x=>(+x.points||0)<myScore).length/(top.length-1)*100):0;
  const medal=i=>i<3?`<span class="quiz-medal m${i+1}">${i+1}</span>`:`<span class="quiz-rank-num">${String(i+1).padStart(2,'0')}</span>`;
  const el=quizOverlay(pid);
  el.innerHTML=`<div class="quiz-rank-page" dir="ltr">
    <div class="quiz-confetti" aria-hidden="true"></div>
    <button class="quiz-rank-close" onclick="closeQuizRankings(${pid})" aria-label="${L('إغلاق','Close','Cerrar','Fechar','Закрыть')}">${icon('x',24)}</button>
    <div class="quiz-rank-hero">
      <div class="quiz-rank-score-label">${L('نتيجتك','Your Score','Tu puntuación','Sua pontuação','Ваш результат')}</div>
      <div class="quiz-rank-score">${myScore.toLocaleString()}</div>
      <div class="quiz-rank-last">${L(`آخر نتيجة: ${myScore} (لُعب ${attempts} مرة)`,`Last Score: ${myScore} (Played ${attempts} times)`,`Última puntuación: ${myScore} (jugado ${attempts} veces)`,`Última pontuação: ${myScore} (jogado ${attempts} vezes)`,`Последний результат: ${myScore} (сыграно ${attempts} раз)`)}</div>
      <div class="quiz-pyramid"><div class="quiz-pyramid-text"><b>${beaten}%</b><span>${L(`هزمت ${beaten}% من اللاعبين`,`You defeated ${beaten}% of players`,`Superaste al ${beaten}% de jugadores`,`Você venceu ${beaten}% dos jogadores`,`Вы опередили ${beaten}% игроков`)}</span></div></div>
      <div class="quiz-rank-actions">
        <button type="button" onclick="shareQuizResult(${pid},this)">${icon('share',20)}<span>${L('مشاركة','Share','Compartir','Compartilhar','Поделиться')}</span></button>
        <button type="button" onclick="startQuiz(${pid})">${icon('refresh',20)}<span>${L('إعادة اللعب','Replay','Repetir','Jogar de novo','Играть снова')}</span></button>
      </div>
      <div class="quiz-rank-note">${L('تُحسب النقاط حسب السرعة والدقة','Scores are calculated based on speed and accuracy','Las puntuaciones se calculan según la velocidad y la precisión','As pontuações são calculadas com base na velocidade e precisão','Очки начисляются за скорость и точность')}</div>
    </div>
    <section class="quiz-top-players">
      <div class="quiz-top-head"><span class="quiz-top-title">${icon('crown',24)} ${L('أفضل اللاعبين','Top Players','Mejores jugadores','Melhores jogadores','Лучшие игроки')}</span><span>${L('النقاط','Score','Puntuación','Pontuação','Очки')}</span></div>
      ${top.length?top.map((x,i)=>`<div class="quiz-top-row${me&&x.user&&x.user.id===me.id?' mine':''}">${medal(i)}${avatar(x.user,44,'',{noDot:true})}<span class="quiz-top-name" dir="auto">${nameTextHtml(x.user)}${x.user&&x.user.level?lvBadge(x.user.level,22):''}</span><span class="quiz-top-points"><span class="quiz-check">${icon('check',13,'#ffffff')}</span><b>${(+x.points||0).toLocaleString()}</b></span></div>`).join('')
        :`<div class="quiz-rankings-empty">${L('لا لاعبين بعد','No players yet','Aún no hay jugadores','Ainda não há jogadores','Пока нет игроков')}</div>`}
    </section>
  </div>`;
  el.scrollTop=0;
}
function quizCoverHtml(p){
  const src=p.coverMedia||p.inlineImage||p.image||'';
  if(src&&String(src).startsWith('data:video/'))
    return `<div class="quiz-cover has-media"><video src="${esc(src)}" muted playsinline preload="metadata"></video></div>`;
  if(src)return `<div class="quiz-cover has-media"><img decoding="async" src="${esc(src)}" alt=""></div>`;
  return `<div class="quiz-cover"><span>${esc(p.title||L('اختبار','Quiz','Cuestionario','Questionário','Викторина'))}</span></div>`;
}
function quizSectionHtml(p){
  const qs=p.quizQuestions||[];
  const played=+p.quizPlayedCount||0;
  return `<div class="quiz-post">
    ${quizCoverHtml(p)}
    <div class="quiz-meta">${L(`لُعب ${played} مرة`,`Played ${played} times`,`Jugado ${played} veces`,`Jogado ${played} vezes`,`Сыграно ${played} раз`)} • ${L(`${qs.length} أسئلة`,`${qs.length} Questions`,`${qs.length} preguntas`,`${qs.length} perguntas`,`${qs.length} вопросов`)}</div>
    <div id="quizPlay-${p.id}" class="quiz-start-wrap">
      <button class="quiz-start" onclick="startQuiz(${p.id})">${icon('play',22)}<span>${L('ابدأ الاختبار','Start Quiz','Iniciar cuestionario','Iniciar questionário','Начать викторину')}</span></button>
    </div>
    ${quizTopPlayersHtml(p)}
    ${p.body?`<div class="quiz-description">${esc(p.body)}</div>`:''}
  </div>`;
}
function quizOverlay(pid){
  let el=document.getElementById('quizOverlay');
  if(!el){el=document.createElement('div');el.id='quizOverlay';el.className='quiz-overlay';document.body.appendChild(el);}
  el.dataset.pid=pid;return el;
}
function closeQuizOverlay(pid){
  const st=quizPlay[pid];if(st){stopQuizTimer(st);if(st.countTimer)clearInterval(st.countTimer);if(st.advanceTimer)clearTimeout(st.advanceTimer);delete quizPlay[pid];}
  const el=document.getElementById('quizOverlay');if(el)el.remove();
  if(isCommunityLocked())openCommunity(lockedCommunityId,commTab,true);else render();
}
function startQuiz(pid){
  const p=(window._postCache||{})[pid];if(!p)return;
  if(previewGate(p.communityId))return;
  const done=p.quizProgress||[];
  const order=(p.quizQuestions||[]).map((_,i)=>i).filter(i=>done[i]===null||done[i]===undefined);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  if(!order.length)order.push(...(p.quizQuestions||[]).map((_,i)=>i));
  if(!order.length)return;
  const old=quizPlay[pid];if(old){stopQuizTimer(old);if(old.countTimer)clearInterval(old.countTimer);if(old.advanceTimer)clearTimeout(old.advanceTimer);}
  const st={order,idx:0,total:(p.quizQuestions||[]).length,answered:(p.quizQuestions||[]).length-order.length,
    locked:true,timer:null,countTimer:null,deadline:0,startedAt:0,points:0};
  quizPlay[pid]=st;
  const el=quizOverlay(pid);
  let n=3;
  const draw=()=>{
    if(quizPlay[pid]!==st)return;
    el.innerHTML=`<button class="quiz-close" onclick="closeQuizOverlay(${pid})" aria-label="${L('إغلاق','Close')}">${icon('x',22)}</button>
      <div class="quiz-countdown"><div class="quiz-count-num">${n}</div><div>${L('استعد','Get ready')}</div></div>`;
  };
  draw();
  st.countTimer=setInterval(()=>{
    n--;
    if(n<=0){clearInterval(st.countTimer);st.countTimer=null;renderQuizPlay(pid);}
    else draw();
  },800);
}
function stopQuizTimer(st){if(st&&st.timer){clearInterval(st.timer);st.timer=null;}}
function renderQuizPlay(pid){
  const p=(window._postCache||{})[pid],st=quizPlay[pid],el=document.getElementById('quizOverlay');
  if(!p||!st||!el)return;
  stopQuizTimer(st);st.locked=false;
  const qi=st.order[st.idx],q=p.quizQuestions[qi];
  const letters=['A','B','C','D','E','F'];
  el.innerHTML=`<div class="quiz-timer"><div class="quiz-timer-fill" id="quizTimer-${pid}"></div></div>
    <div class="quiz-play-head"><span>${st.answered+1} / ${st.total}</span>
      <span class="quiz-clock" id="quizClock-${pid}">${QUIZ_SECONDS}</span>
      <button class="quiz-close inline" onclick="closeQuizOverlay(${pid})" aria-label="${L('إغلاق','Close')}">${icon('x',20)}</button></div>
    <div class="quiz-stage">
      <div class="quiz-q">${esc(q.text)}</div>
      ${q.image?`<img decoding="async" class="quiz-qimg" src="${q.image}" alt="">`:''}
      <div class="quiz-grid">${q.options.map((o,oi)=>`<button class="quiz-opt" id="quizOpt-${pid}-${oi}" onclick="answerQuiz(${pid},${oi})">
        <span class="quiz-letter">${letters[oi]||oi+1}</span><span>${esc(o)}</span></button>`).join('')}</div>
      <div class="quiz-play-foot" id="quizFoot-${pid}">${L('الأسرع يأخذ نقاطًا أكثر','Faster answers earn more points')}</div>
    </div>`;
  st.startedAt=Date.now();st.deadline=st.startedAt+QUIZ_SECONDS*1000;
  const tick=()=>{
    if(quizPlay[pid]!==st||st.locked)return stopQuizTimer(st);
    const left=st.deadline-Date.now();
    const fill=document.getElementById('quizTimer-'+pid),clock=document.getElementById('quizClock-'+pid);
    if(!fill||!clock)return stopQuizTimer(st);
    fill.style.width=Math.max(0,Math.min(100,left/(QUIZ_SECONDS*10)))+'%';
    fill.classList.toggle('low',left<=3000);
    clock.textContent=Math.max(0,Math.ceil(left/1000));
    if(left<=0){stopQuizTimer(st);answerQuiz(pid,-1);}
  };
  tick();st.timer=setInterval(tick,100);
}
async function replayQuiz(pid,btn){
  if(btn&&btn.disabled)return;if(btn)btn.disabled=true;
  try{
    await post(`/api/posts/${pid}/quiz-reset`,{});
    const p=(window._postCache||{})[pid];if(p)p.quizProgress=null;
    startQuiz(pid);
  }catch(e){toast(e.message);if(btn)btn.disabled=false;}
}
function advanceQuiz(pid,st,d,choice){
  if(quizPlay[pid]!==st)return;
  const failed=choice===-1||(d&&d.correct===false);
  if(failed){
    if(d&&d.post&&window._postCache)window._postCache[pid]=d.post;
    const post=(window._postCache||{})[pid]||{};
    const total=Math.max(1,st.total||(post.quizQuestions||[]).length||1);
    const at=Math.max(1,Math.min(total,st.answered||1));
    const pct=Math.round(at/total*100);
    const author=post.author||{};
    const el=document.getElementById('quizOverlay');if(!el)return;
    el.innerHTML=`<button class="quiz-close" onclick="closeQuizOverlay(${pid})" aria-label="${L('إغلاق','Close')}">${icon('x',22)}</button>
      <div class="quiz-fail">
        <div class="quiz-fail-title">${esc(post.title||L('اختبار','Quiz'))}</div>
        <div class="quiz-created-by"><span>Created By</span>${avatar(author,34)}<b>${nameTextHtml(author,L('عضو','Member'))}</b></div>
        <div class="quiz-fail-track" aria-label="${at} / ${total}">
          <div class="quiz-fail-fill" style="width:${pct}%"></div>
          <div class="quiz-fail-pin" style="left:${pct}%">${avatar(me,42)}<span class="quiz-fail-x">×</span></div>
        </div>
        <div class="quiz-fail-count">${at} / ${total}</div>
        <div class="quiz-fail-actions">
          <button class="btn primary" onclick="openQuizRankings(${pid})">See Results</button>
          <button class="btn" onclick="replayQuiz(${pid},this)">Replay</button>
        </div>
      </div>`;
    return;
  }
  if(d&&d.done){
    if(d.post&&window._postCache)window._postCache[pid]=d.post;
    const pct=d.total?Math.round(d.correctCount/d.total*100):0;
    const el=document.getElementById('quizOverlay');if(!el)return;
    el.innerHTML=`<button class="quiz-close" onclick="closeQuizOverlay(${pid})" aria-label="${L('إغلاق','Close')}">${icon('x',22)}</button>
      <div class="quiz-finish">
        <div class="quiz-finish-title">${L('انتهى الاختبار','Quiz finished')}</div>
        <div class="quiz-progress-line"><div style="width:${pct}%"></div></div>
        <div class="quiz-finish-score">${d.correctCount} / ${d.total}</div>
        <div class="quiz-finish-points">${d.points} ${L('نقطة','points')}</div>
        <div class="quiz-finish-actions">
          <button class="btn primary" onclick="openQuizRankings(${pid})">${L('عرض النتائج','View results')}</button>
          <button class="btn" onclick="startQuiz(${pid})">${L('إعادة اللعب','Play again')}</button>
        </div>
        <div class="quiz-play-foot">${L('آخر نتيجة هي المحسوبة','Your latest result counts')}</div>
      </div>`;
    return;
  }
  st.idx++;
  if(st.idx<st.order.length)renderQuizPlay(pid);
  else openQuizRankings(pid);
}
async function answerQuiz(pid,choice){
  const p=(window._postCache||{})[pid],st=quizPlay[pid];if(!p||!st||st.locked)return;
  st.locked=true;stopQuizTimer(st);
  const qi=st.order[st.idx];
  const elapsedMs=choice===-1?QUIZ_SECONDS*1000:Math.min(QUIZ_SECONDS*1000,Date.now()-st.startedAt);
  document.querySelectorAll(`#quizOverlay .quiz-opt`).forEach(b=>{b.disabled=true;b.classList.add('dim');});
  let d=null;
  try{
    d=await Promise.race([
      post(`/api/posts/${pid}/quiz-answer`,{questionIndex:qi,choice,elapsedMs}),
      new Promise((_,reject)=>setTimeout(()=>reject(new Error(L('تأخر الرد، حاول مرة ثانية','Response timed out, try again'))),8000))
    ]);
  }catch(e){
    if(quizPlay[pid]!==st)return;
    /* The answer may already be recorded (lost response / timer race):
       never strand the player on a wrong answer — move on. */
    if(/جاوبت على هذا السؤال/.test(e&&e.message||'')){
      try{const fresh=await api('/api/posts/'+pid);
        if(fresh.post){window._postCache[pid]=fresh.post;
          if(fresh.post.quizResult&&!fresh.post.quizProgress){
            const r=fresh.post.quizResult;
            d={done:true,post:fresh.post,correctCount:r.correctCount,total:r.total,points:r.points,earned:0,correctIndex:-1};
          }
        }
      }catch(_){}
      if(!d)d={done:false,earned:0,correctIndex:-1};
    }else{
      toast(e.message);
      st.locked=false;
      renderQuizPlay(pid);
      return;
    }
  }
  try{
    const good=document.getElementById(`quizOpt-${pid}-${d.correctIndex}`);
    if(good){good.classList.remove('dim');good.classList.add('correct');}
    if(choice>=0&&choice!==d.correctIndex){
      const bad=document.getElementById(`quizOpt-${pid}-${choice}`);
      if(bad){bad.classList.remove('dim');bad.classList.add('wrong');}
    }
    st.points+=(+d.earned||0);st.answered++;
    const foot=document.getElementById('quizFoot-'+pid);
    if(foot)foot.textContent=choice===-1?L('انتهى الوقت — صفر نقطة','Time up — 0 points'):(d.earned?`+${d.earned} ${L('نقطة','points')}`:L('إجابة خاطئة — صفر نقطة','Wrong answer — 0 points'));
  }finally{
    /* A wrong answer or timeout ends the run at this question (Amino rule). */
    if(st.advanceTimer)clearTimeout(st.advanceTimer);
    st.advanceTimer=setTimeout(()=>advanceQuiz(pid,st,d,choice),1200);
  }
}
window.__quizChunk={openQuizRankings,startQuiz,shareQuizResult,closeQuizRankings};
