/* Four launch intros designed by Grok (xAI API, grok-4.3) to match the
   owner's reference clips exactly; reviewed and corrected in-house:
   audio clock/scheduling, panel timing, delayed logo reveals, elegant
   frame draw, neon grid, double-done guard. Lazy chunk: loaded only
   when the weighted pick chooses one or from developer test buttons.
   All colours come from --at-* theme vars; logo is the real app logo
   via --rk-logo. */

(function() {
  if (window.__rkIntrosPlay) return;
  const style = document.createElement('style');
  style.textContent = `
    .rk4-wrap{position:fixed;inset:0;z-index:10050;background:var(--at-bg);overflow:hidden}
    .rk4-skip{position:absolute;top:calc(env(safe-area-inset-top,0px)+12px);inset-inline-end:16px;padding:6px 14px;border-radius:999px;background:color-mix(in srgb,var(--at-surface)80%,transparent);color:var(--at-text);font-size:13px;border:1px solid color-mix(in srgb,var(--at-surface2)60%,transparent);cursor:pointer}
    .rk4-audio{position:absolute;top:calc(env(safe-area-inset-top,0px)+12px);inset-inline-end:92px;padding:6px 12px;border-radius:999px;background:color-mix(in srgb,var(--at-surface)70%,transparent);color:var(--at-muted);font-size:12px;border:1px solid color-mix(in srgb,var(--at-surface2)50%,transparent)}
    .rk4-logo{width:30vw;height:30vw;border-radius:24%;background-image:var(--rk-logo,url(/ruckus-logo-electric.webp));background-size:contain;background-position:center;background-repeat:no-repeat;position:relative}
    .rk4-name{font-weight:800;color:#fff;font-size:28px;letter-spacing:-0.5px;margin-top:16px}
    .rk4-tag{font-size:14px;color:color-mix(in srgb,var(--at-text)65%,transparent);margin-top:4px}
    .rk4-panel{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;transition:transform .85s cubic-bezier(.32,.72,0,1),opacity .4s}
    .rk4-geom{position:absolute;border:1.5px solid color-mix(in srgb,var(--at-primary)40%,#fff);border-radius:999px;opacity:.35}
    .rk4-conf{position:absolute;width:8px;height:8px;background:var(--at-accent2);border-radius:2px}
    .rk4-ring{position:absolute;border:1px solid color-mix(in srgb,var(--at-primary)30%,transparent);border-radius:50%}
    .rk4-star{position:absolute;width:3px;height:3px;background:#fff;border-radius:50%;box-shadow:0 0 4px #fff}
    .rk4-orbit{position:absolute;border:1px solid color-mix(in srgb,var(--at-accent2)25%,transparent);border-radius:50%}
    .rk4-bubble{position:absolute;padding:4px 10px;border-radius:999px;background:color-mix(in srgb,var(--at-surface)90%,transparent);font-size:11px;color:var(--at-text);white-space:nowrap}
    .rk4-avatar{position:absolute;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;border:1px solid color-mix(in srgb,var(--at-primary)50%,transparent)}
    .rk4-grid{position:absolute;left:-20%;right:-20%;bottom:-6%;height:52%;background-image:linear-gradient(to bottom,color-mix(in srgb,var(--at-primary)12%,transparent) 1px,transparent 1px),linear-gradient(to right,color-mix(in srgb,var(--at-primary)8%,transparent) 1px,transparent 1px);background-size:28px 28px;transform:perspective(600px) rotateX(62deg);transform-origin:bottom}
    .rk4-neon-ring{position:absolute;border:1.5px dashed color-mix(in srgb,var(--at-primary)70%,transparent);border-radius:50%;box-shadow:0 0 18px color-mix(in srgb,var(--at-primary)60%,transparent)}
    .rk4-flicker{animation:rk4-flick 120ms infinite alternate}
    @keyframes rk4-flick{from{opacity:1}to{opacity:.6}}
    .rk4-elegant-frame{position:absolute;border:1px solid color-mix(in srgb,var(--at-primary)55%,transparent);border-radius:22%}
  `;
  document.head.appendChild(style);

  let currentTimers = [];
  let audioCtx = null;
  let audioEnabled = false;
  let scheduledSounds = [];
  let startTime = 0;
  let finished = false;

  function createAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      return false;
    }
    audioEnabled = true;
    return true;
  }

  function playSound(type, when) {
    const t = startTime + when;
    scheduledSounds.push({type, time: t});
    if (!audioEnabled || !audioCtx) return;
    const now = audioCtx.currentTime;
    if (t <= now) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'whoosh') {
      osc.type = 'sawtooth';
      osc.frequency.value = 180;
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      gain.gain.value = 0.18;
      gain.gain.linearRampToValueAtTime(0.001, t + 0.7);
      osc.start(t);
      osc.stop(t + 0.75);
    } else if (type === 'pop') {
      osc.type = 'sine';
      osc.frequency.value = 620;
      gain.gain.value = 0.22;
      gain.gain.linearRampToValueAtTime(0.001, t + 0.18);
      osc.start(t);
      osc.stop(t + 0.22);
    } else if (type === 'ding') {
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.value = 0.3;
      gain.gain.linearRampToValueAtTime(0.001, t + 0.9);
      osc.start(t);
      osc.stop(t + 0.95);
    } else if (type === 'neon') {
      osc.type = 'square';
      osc.frequency.value = 140;
      filter.type = 'bandpass';
      filter.frequency.value = 210;
      gain.gain.value = 0.09;
      gain.gain.linearRampToValueAtTime(0.001, t + 1.4);
      osc.start(t);
      osc.stop(t + 1.5);
    } else if (type === 'soft') {
      osc.type = 'sine';
      osc.frequency.value = 520;
      gain.gain.value = 0.12;
      gain.gain.linearRampToValueAtTime(0.001, t + 1.1);
      osc.start(t);
      osc.stop(t + 1.2);
    }
  }

  function clearAll() {
    currentTimers.forEach(id => clearTimeout(id));
    currentTimers = [];
    scheduledSounds = [];
    if (audioCtx) {
      audioCtx.close();
      audioCtx = null;
    }
    audioEnabled = false;
  }

  function endIntro(wrap, done) {
    if (finished) return;
    finished = true;
    clearAll();
    if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
    if (done) done();
  }

  function scheduleEnd(wrap, done, ms) {
    const id = setTimeout(() => endIntro(wrap, done), ms);
    currentTimers.push(id);
  }

  function makeWrap() {
    const wrap = document.createElement('div');
    wrap.className = 'rk4-wrap';
    return wrap;
  }

  function addSkipAndAudio(wrap, onSkip) {
    const skip = document.createElement('div');
    skip.className = 'rk4-skip';
    skip.textContent = 'تخطي';
    skip.onclick = onSkip;

    const audioBtn = document.createElement('div');
    audioBtn.className = 'rk4-audio';
    audioBtn.textContent = 'الصوت';
    audioBtn.style.display = 'none';
    audioBtn.onclick = (e) => {
      e.stopPropagation();
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().then(() => {
          audioEnabled = true;
          audioBtn.style.display = 'none';
          const now = audioCtx.currentTime;
          scheduledSounds.forEach(s => {
            if (s.time > now) playSound(s.type, s.time - startTime);
          });
        });
      }
    };

    wrap.appendChild(skip);
    wrap.appendChild(audioBtn);
    return {skip, audioBtn};
  }

  function preloadLogo(doneEarly) {
    const img = new Image();
    img.src = '/ruckus-logo-electric.webp';
    img.onload = () => {};
    img.onerror = () => doneEarly();
  }

  function createLogo() {
    const el = document.createElement('div');
    el.className = 'rk4-logo';
    return el;
  }

  // BOLD
  function playBold(wrap, done) {
    const colors = ['var(--at-primary)', 'var(--at-accent2)', 'color-mix(in srgb,var(--at-accent2)55%,#fff)'];
    const texts = [
      {text:'مجتمعات', dark:false},
      {text:'دردشة', dark:true, sub:'دردش • العب • شارك'},
      {text:'ألعاب', dark:true, sub:'العب مع مجتمعك'}
    ];
    let i = 0;
    function showPanel() {
      if (i >= 3) {
        finishBold();
        return;
      }
      const p = document.createElement('div');
      p.className = 'rk4-panel';
      p.style.background = colors[i];
      p.style.transform = 'translateX(100%)';
      const txt = document.createElement('div');
      txt.style.fontSize = '42px';
      txt.style.fontWeight = '800';
      txt.style.color = texts[i].dark ? '#111' : '#fff';
      txt.textContent = texts[i].text;
      p.appendChild(txt);
      if (texts[i].sub) {
        const sub = document.createElement('div');
        sub.style.marginTop = '18px';
        sub.style.padding = '6px 22px';
        sub.style.borderRadius = '999px';
        sub.style.background = i===1 ? '#222' : 'var(--at-primary)';
        sub.style.color = i===1 ? '#fff' : '#fff';
        sub.style.fontSize = '13px';
        sub.textContent = texts[i].sub;
        p.appendChild(sub);
      }
      for (let g=0; g<7; g++) {
        const sh = document.createElement('div');
        const kind = g % 3;
        sh.style.cssText = 'position:absolute;pointer-events:none;opacity:.55;left:'+(6+((g*37)%86))+'%;top:'+(8+((g*23)%78))+'%';
        if (kind === 0) sh.style.cssText += ';width:74px;height:74px;border:3px solid color-mix(in srgb,var(--at-primary)45%,#fff);border-radius:50%';
        else if (kind === 1) sh.style.cssText += ';width:64px;height:14px;border-radius:999px;background:color-mix(in srgb,var(--at-accent2)55%,#fff);transform:rotate(-24deg)';
        else { sh.textContent = '+'; sh.style.cssText += ';font-size:30px;font-weight:900;color:color-mix(in srgb,var(--at-primary)50%,#fff)'; }
        p.appendChild(sh);
        sh.animate([{transform:'translateY(0) rotate(0deg)'},{transform:'translateY(-26px) rotate(14deg)'}],{duration:850,easing:'ease-out'});
      }
      wrap.appendChild(p);
      requestAnimationFrame(() => {
        p.style.transition = 'transform .85s cubic-bezier(.32,.72,0,1)';
        p.style.transform = 'translateX(0)';
      });
      const id = setTimeout(() => {
        p.style.transition = 'transform .45s ease, opacity .45s';
        p.style.transform = 'translateX(-100%)';
        p.style.opacity = '0';
        const id2 = setTimeout(() => {
          p.remove();
          i++;
          showPanel();
        }, 230);
        currentTimers.push(id2);
      }, 620);
      currentTimers.push(id);
    }
    playSound('whoosh',0.05); playSound('whoosh',0.9); playSound('whoosh',1.75);
    showPanel();

    function finishBold() {
      const dark = document.createElement('div');
      dark.style.cssText = 'position:absolute;inset:0;background:var(--at-bg)';
      wrap.appendChild(dark);
      // rings
      for (let r=0;r<3;r++) {
        const ring = document.createElement('div');
        ring.className = 'rk4-ring';
        ring.style.cssText = `width:${180+r*70}px;height:${180+r*70}px;left:50%;top:42%;transform:translate(-50%,-50%)`;
        dark.appendChild(ring);
        ring.animate([{transform:'translate(-50%,-50%) scale(0.6)',opacity:0.3},{transform:'translate(-50%,-50%) scale(1.3)',opacity:0}],{duration:1200,delay:r*180});
      }
      // confetti
      for (let c=0;c<26;c++) {
        const conf = document.createElement('div');
        conf.className = 'rk4-conf';
        conf.style.left = Math.random()*100+'%';
        conf.style.top = '-10px';
        conf.style.background = c%3===0 ? 'var(--at-primary)' : 'var(--at-accent2)';
        dark.appendChild(conf);
        conf.animate([{transform:`translateY(${380+Math.random()*120}px) rotate(${Math.random()*360}deg)`}],{duration:1250+Math.random()*400,delay:80});
      }
      const logo = createLogo();
      logo.style.position = 'absolute';
      logo.style.left = '50%';
      logo.style.top = '42%';
      logo.style.transform = 'translate(-50%,-50%) scale(0.6)';
      dark.appendChild(logo);
      logo.animate([{transform:'translate(-50%,-50%) scale(0.6)'},{transform:'translate(-50%,-50%) scale(1.18)'},{transform:'translate(-50%,-50%) scale(1)'}],{duration:620,easing:'cubic-bezier(.34,1.56,.64,1)'});
      const name = document.createElement('div');
      name.className = 'rk4-name';
      name.style.position = 'absolute';
      name.style.left = '50%';
      name.style.top = '58%';
      name.style.transform = 'translateX(-50%)';
      name.textContent = 'Ruckus';
      dark.appendChild(name);
      const tag = document.createElement('div');
      tag.className = 'rk4-tag';
      tag.style.position = 'absolute';
      tag.style.left = '50%';
      tag.style.top = '63%';
      tag.style.transform = 'translateX(-50%)';
      tag.style.background = 'color-mix(in srgb,var(--at-surface)85%,#fff)';
      tag.style.color = '#111';
      tag.style.padding = '4px 18px';
      tag.style.borderRadius = '999px';
      tag.textContent = '• أهلًا بك في Ruckus •';
      dark.appendChild(tag);
      playSound('pop',2.6);
      playSound('ding',3.1);
      scheduleEnd(wrap, done, 1250);
    }
  }

  // LIVELY
  function playLively(wrap, done) {
    const bg = document.createElement('div');
    bg.style.cssText = 'position:absolute;inset:0;background:linear-gradient(var(--at-bg),var(--at-bg2))';
    wrap.appendChild(bg);
    for (let s=0;s<18;s++) {
      const star = document.createElement('div');
      star.className = 'rk4-star';
      star.style.left = Math.random()*100+'%';
      star.style.top = Math.random()*58+'%';
      star.style.opacity = 0.3+Math.random()*0.4;
      bg.appendChild(star);
    }
    const items = [];
    const labels = ['أهلًا!','حيّاكم','من يلعب؟'];
    for (let i=0;i<3;i++) {
      const b = document.createElement('div');
      b.className = 'rk4-bubble';
      b.textContent = labels[i];
      b.style.left = (22+i*26)+'%';
      b.style.top = (28+i*11)+'%';
      wrap.appendChild(b);
      items.push(b);
    }
    for (let i=0;i<5;i++) {
      const av = document.createElement('div');
      av.className = 'rk4-avatar';
      av.style.background = i%2 ? 'var(--at-primary)' : 'var(--at-accent2)';
      av.innerHTML = i===0?'♥':i===1?'★':i===2?'♛':'◉';
      av.style.left = (18+i*15)+'%';
      av.style.top = (48+i*7)+'%';
      wrap.appendChild(av);
      items.push(av);
    }
    items.forEach((el,idx) => {
      el.animate([{transform:'translateY(0)'},{transform:'translateY(-22px)'}],{duration:680,delay:idx*120,iterations:2,direction:'alternate'});
      const id = setTimeout(() => {
        el.style.transition = 'all .45s cubic-bezier(.5,0,.8,.4)';
        el.style.left = '50%';
        el.style.top = '42%';
        el.style.opacity = '0';
        el.style.transform = 'translate(-50%,-50%) scale(0.2)';
      }, 1750);
      currentTimers.push(id);
    });
    const logo = createLogo();
    logo.style.position = 'absolute';
    logo.style.left = '50%';
    logo.style.top = '42%';
    logo.style.transform = 'translate(-50%,-50%) scale(0.55)';
    logo.style.opacity = '0';
    wrap.appendChild(logo);
    const lid = setTimeout(() => {
      logo.style.opacity = '1';
      logo.animate([{transform:'translate(-50%,-50%) scale(0.55)'},{transform:'translate(-50%,-50%) scale(1.22)'},{transform:'translate(-50%,-50%) scale(1)'}],{duration:580,easing:'cubic-bezier(.34,1.56,.64,1)',fill:'forwards'});
      name.style.transition = 'opacity .4s'; name.style.opacity = '1';
      tag.style.transition = 'opacity .4s .15s'; tag.style.opacity = '1';
    }, 2150);
    currentTimers.push(lid);
    const name = document.createElement('div');
    name.className = 'rk4-name';
    name.style.position = 'absolute';
    name.style.left = '50%';
    name.style.top = '57%';
    name.style.transform = 'translateX(-50%)';
    name.style.opacity = '0';
    name.textContent = 'Ruckus';
    wrap.appendChild(name);
    const tag = document.createElement('div');
    tag.className = 'rk4-tag';
    tag.style.position = 'absolute';
    tag.style.left = '50%';
    tag.style.top = '63%';
    tag.style.transform = 'translateX(-50%)';
    tag.style.opacity = '0';
    tag.textContent = 'مجتمعك، على طريقتك';
    wrap.appendChild(tag);
    playSound('pop',0.3);
    playSound('pop',0.7);
    playSound('whoosh',1.9);
    playSound('ding',2.6);
    scheduleEnd(wrap, done, 3800);
  }

  // ELEGANT
  function playElegant(wrap, done) {
    const bg = document.createElement('div');
    bg.style.cssText = 'position:absolute;inset:0;background:var(--at-bg)';
    wrap.appendChild(bg);
    const size = '30vw';
    const frame = document.createElementNS('http://www.w3.org/2000/svg','svg');
    frame.setAttribute('viewBox','0 0 100 100');
    frame.style.cssText = `position:absolute;width:${size};height:${size};left:50%;top:42%;transform:translate(-50%,-50%)`;
    const rect = document.createElementNS('http://www.w3.org/2000/svg','rect');
    rect.setAttribute('x','2'); rect.setAttribute('y','2');
    rect.setAttribute('width','96'); rect.setAttribute('height','96');
    rect.setAttribute('rx','23'); rect.setAttribute('fill','none');
    rect.setAttribute('stroke','var(--at-primary)'); rect.setAttribute('stroke-width','1.2');
    rect.setAttribute('stroke-dasharray','340'); rect.setAttribute('stroke-dashoffset','340');
    rect.style.filter = 'drop-shadow(0 0 6px var(--at-primary))';
    frame.appendChild(rect);
    bg.appendChild(frame);
    requestAnimationFrame(() => {
      rect.style.transition = 'stroke-dashoffset 1.5s ease-in-out';
      rect.setAttribute('stroke-dashoffset','0');
    });
    const logo = createLogo();
    logo.style.position = 'absolute';
    logo.style.left = '50%';
    logo.style.top = '42%';
    logo.style.transform = 'translate(-50%,-50%) scale(0.9)';
    logo.style.opacity = '0';
    wrap.appendChild(logo);
    const name = document.createElement('div');
    name.className = 'rk4-name';
    name.style.position = 'absolute';
    name.style.left = '50%';
    name.style.top = '58%';
    name.style.transform = 'translateX(-50%)';
    name.style.opacity = '0';
    name.textContent = 'Ruckus';
    wrap.appendChild(name);
    const tag = document.createElement('div');
    tag.className = 'rk4-tag';
    tag.style.position = 'absolute';
    tag.style.left = '50%';
    tag.style.top = '64%';
    tag.style.transform = 'translateX(-50%)';
    tag.style.opacity = '0';
    tag.textContent = 'مساحة لمجتمعاتك';
    wrap.appendChild(tag);
    const id1 = setTimeout(() => {
      frame.style.transition = 'opacity .8s';
      frame.style.opacity = '.35';
      logo.style.transition = 'opacity .6s, transform .6s';
      logo.style.opacity = '1';
      logo.style.transform = 'translate(-50%,-50%) scale(1)';
      const id2 = setTimeout(() => {
        name.style.transition = 'opacity .5s';
        name.style.opacity = '1';
        const id3 = setTimeout(() => {
          tag.style.transition = 'opacity .45s';
          tag.style.opacity = '1';
        }, 420);
        currentTimers.push(id3);
      }, 380);
      currentTimers.push(id2);
    }, 1550);
    currentTimers.push(id1);
    playSound('soft',1.1);
    playSound('ding',2.4);
    scheduleEnd(wrap, done, 3800);
  }

  // NEON
  function playNeon(wrap, done) {
    const bg = document.createElement('div');
    bg.style.cssText = 'position:absolute;inset:0;background:var(--at-bg)';
    wrap.appendChild(bg);
    const grid = document.createElement('div');
    grid.className = 'rk4-grid';
    bg.appendChild(grid);
    const line = document.createElement('div');
    line.style.cssText = 'position:absolute;left:0;top:48%;height:2px;width:0;background:linear-gradient(to right,transparent,var(--at-primary),transparent)';
    bg.appendChild(line);
    line.animate([{width:'0%'},{width:'100%'}],{duration:680});
    for (let r=0;r<3;r++) {
      const ring = document.createElement('div');
      ring.className = 'rk4-neon-ring';
      ring.style.cssText = `width:${140+r*90}px;height:${140+r*90}px;left:50%;top:42%;transform:translate(-50%,-50%)`;
      bg.appendChild(ring);
      ring.animate([{transform:'translate(-50%,-50%) rotate(0deg)'},{transform:'translate(-50%,-50%) rotate(360deg)'}],{duration:1600+r*300,iterations:2});
    }
    const logo = createLogo();
    logo.style.position = 'absolute';
    logo.style.left = '50%';
    logo.style.top = '42%';
    logo.style.transform = 'translate(-50%,-50%)';
    logo.style.boxShadow = '0 0 32px var(--rk-logo-glow), 0 0 52px var(--at-primary)';
    logo.style.opacity = '0';
    bg.appendChild(logo);
    const name = document.createElement('div');
    name.className = 'rk4-name';
    name.style.position = 'absolute';
    name.style.left = '50%';
    name.style.top = '58%';
    name.style.transform = 'translateX(-50%)';
    name.style.textShadow = '0 0 12px var(--at-primary)';
    name.style.opacity = '0';
    name.textContent = 'Ruckus';
    bg.appendChild(name);
    const tag = document.createElement('div');
    tag.className = 'rk4-tag';
    tag.style.position = 'absolute';
    tag.style.left = '50%';
    tag.style.top = '64%';
    tag.style.transform = 'translateX(-50%)';
    tag.style.opacity = '0';
    tag.textContent = '• انطلق إلى عالمك •';
    bg.appendChild(tag);
    const nid = setTimeout(() => {
      logo.style.transition = 'opacity .25s';
      logo.style.opacity = '1';
      logo.classList.add('rk4-flicker');
      const nid2 = setTimeout(() => logo.classList.remove('rk4-flicker'), 720);
      currentTimers.push(nid2);
      name.style.transition = 'opacity .4s .2s'; name.style.opacity = '1';
      tag.style.transition = 'opacity .4s .45s'; tag.style.opacity = '1';
    }, 1350);
    currentTimers.push(nid);
    playSound('neon',0.4);
    playSound('whoosh',0.9);
    playSound('ding',2.3);
    scheduleEnd(wrap, done, 3800);
  }

  window.__rkIntrosPlay = function(kind, done) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (done) done();
      return;
    }
    finished = false;
    const wrap = makeWrap();
    preloadLogo(() => endIntro(wrap, done));
    document.body.appendChild(wrap);
    const {audioBtn} = addSkipAndAudio(wrap, () => endIntro(wrap, done));
    wrap.onpointerdown = (e) => {
      if (e.target === audioBtn) return;
      endIntro(wrap, done);
    };
    const ok = createAudio();
    startTime = audioCtx ? audioCtx.currentTime : 0;
    if (!ok) audioBtn.style.display = 'block';
    if (kind === 'bold') playBold(wrap, done);
    else if (kind === 'lively') playLively(wrap, done);
    else if (kind === 'elegant') playElegant(wrap, done);
    else if (kind === 'neon') playNeon(wrap, done);
    else endIntro(wrap, done);
    scheduleEnd(wrap, done, 4600);
  };
})();
