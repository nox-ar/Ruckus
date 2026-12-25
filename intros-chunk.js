/* Four launch intros (owner-supplied videos, rebuilt light): bold motion
   graphics, lively community, simple elegant, cinematic neon. Lazy chunk,
   loaded only when the weighted launch pick lands on one of them or from
   the developer test buttons. No images, no external fonts — CSS/SVG only,
   app font stack. Each runs ~3.9s; any tap or the skip button ends it. */
(function(){
var CSS=[
".rkx-root,.rkx-root *{box-sizing:border-box}",
".rkx-root{position:fixed;inset:0;height:100dvh;overflow:hidden;z-index:10050;font-family:inherit;color:#fff;transition:opacity .35s ease}",
".rkx-root.is-out{opacity:0;pointer-events:none}",
".rkx-skip{position:absolute;top:calc(env(safe-area-inset-top,0px) + 16px);inset-inline-end:16px;z-index:9;background:#ffffff22;border:1px solid #ffffff44;color:#fff;font-family:inherit;font-size:13px;font-weight:800;padding:7px 16px;border-radius:999px;backdrop-filter:blur(6px);cursor:pointer}",
".rkx-logo{width:min(42vw,164px);height:auto;display:block;border-radius:24%;filter:drop-shadow(0 18px 34px #00000066)}",
".rkx-name{font-size:40px;font-weight:900;letter-spacing:.5px;line-height:1.1}",
".rkx-tag{font-size:15px;font-weight:700;color:#c7d6ff}",
".rkx-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:18px;text-align:center;padding:24px;padding-top:20vh}",
/* ---- bold motion graphics ---- */
".rkx-bold{background:#0a1230}",
".rkx-panel{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:33vh;gap:14px;transform:translateX(102%)}",
".rkx-panel h2{font-size:58px;font-weight:900;line-height:1.15;text-shadow:0 4px 0 #00000033}",
".rkx-p1{background:linear-gradient(160deg,#2f6bff,#1d3fd6);animation:rkxSlide .55s cubic-bezier(.2,.9,.25,1) 0s both, rkxSlideOut .45s ease-in .85s both}",
".rkx-p2{background:linear-gradient(160deg,#22b8f0,#0e8fd6);animation:rkxSlide .55s cubic-bezier(.2,.9,.25,1) .8s both, rkxSlideOut .45s ease-in 1.6s both}",
".rkx-p3{background:linear-gradient(160deg,#ffd83d,#ffb800);color:#14213d;animation:rkxSlide .55s cubic-bezier(.2,.9,.25,1) 1.55s both, rkxSlideOut .45s ease-in 2.35s both}",
".rkx-p3 .rkx-pill{background:#2f6bff;color:#fff}",
".rkx-pill{background:#ffd83d;color:#14213d;font-weight:900;font-size:15px;padding:7px 18px;border-radius:999px}",
".rkx-shape{position:absolute;border-radius:999px;opacity:.85}",
"@keyframes rkxSlide{from{transform:translateX(102%)}to{transform:translateX(0)}}",
"@keyframes rkxSlideOut{from{transform:translateX(0)}to{transform:translateX(-102%)}}",
".rkx-bold-end{background:radial-gradient(circle at 50% 40%,#16265e,#070d28 75%);opacity:0;animation:rkxFadeIn .4s ease 2.45s both}",
".rkx-bold-end .rkx-logo{animation:rkxPop .55s cubic-bezier(.2,1.5,.3,1) 2.55s both}",
".rkx-bold-end .rkx-name{font-size:48px;text-shadow:0 4px 0 #2f6bff;animation:rkxRise .5s ease 2.8s both}",
".rkx-bold-end .rkx-pill{animation:rkxRise .5s ease 3.05s both}",
".rkx-confetti i{position:absolute;width:9px;height:9px;opacity:0;animation:rkxConf 1.1s ease-out both}",
"@keyframes rkxConf{0%{opacity:0;transform:translateY(-14px) rotate(0)}25%{opacity:1}100%{opacity:.9;transform:translateY(26px) rotate(160deg)}}",
"@keyframes rkxFadeIn{from{opacity:0}to{opacity:1}}",
"@keyframes rkxPop{0%{opacity:0;transform:scale(.5)}100%{opacity:1;transform:scale(1)}}",
"@keyframes rkxRise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}",
/* ---- lively community ---- */
".rkx-lively{background:radial-gradient(circle at 50% 34%,#1c3f8f,#0a1a4d 55%,#050f33)}",
".rkx-stars i{position:absolute;width:2px;height:2px;border-radius:50%;background:#dbeafe;opacity:.7;animation:rkxTw 1.6s ease-in-out infinite alternate}",
"@keyframes rkxTw{from{opacity:.25}to{opacity:.9}}",
".rkx-chip{position:absolute;display:flex;align-items:center;justify-content:center;font-weight:900;box-shadow:0 10px 24px #00000055;opacity:0;animation:rkxChipIn .6s cubic-bezier(.2,1.4,.3,1) both, rkxGather .7s ease-in 1.9s both}",
".rkx-bubble{border-radius:16px;padding:9px 16px;font-size:15px;color:#fff}",
".rkx-ava{width:52px;height:52px;border-radius:50%;font-size:22px;color:#fff;border:2px solid #ffffff55}",
".rkx-sq{width:52px;height:52px;border-radius:16px;font-size:24px;color:#fff}",
"@keyframes rkxChipIn{0%{opacity:0;transform:scale(.4) translateY(26px)}100%{opacity:1;transform:scale(1) translateY(0)}}",
"@keyframes rkxGather{to{opacity:0;transform:translate(var(--gx),var(--gy)) scale(.25)}}",
".rkx-lively-end{opacity:0;animation:rkxFadeIn .45s ease 2.45s both}",
".rkx-lively-end{padding-top:22vh}",
".rkx-lively-end .rkx-logo{animation:rkxPop .6s cubic-bezier(.2,1.5,.3,1) 2.5s both;filter:drop-shadow(0 0 34px #2ea6ff88) drop-shadow(0 18px 34px #00000066)}",
".rkx-lively-end .rkx-name{animation:rkxRise .5s ease 2.85s both}",
".rkx-lively-end .rkx-tag{animation:rkxRise .5s ease 3.1s both}",
/* ---- simple elegant ---- */
".rkx-elegant{background:radial-gradient(circle at 50% 44%,#101c44,#050a24 72%)}",
".rkx-elegant .rkx-center{padding-top:28vh}",
".rkx-elegant .rkx-logo{width:min(36vw,140px);filter:drop-shadow(0 0 30px #7c3aed99) drop-shadow(0 16px 30px #00000066)}",
".rkx-draw{width:min(36vw,140px);height:min(36vw,140px);overflow:visible}",
".rkx-draw rect{fill:none;stroke:#7db4ff;stroke-width:2.5;stroke-dasharray:420;stroke-dashoffset:420;animation:rkxStroke 1.1s ease .15s both}",
".rkx-draw text{font-size:64px;font-weight:900;fill:none;stroke:#a9c6ff;stroke-width:1.6;opacity:0;animation:rkxFadeIn .6s ease 1s both}",
"@keyframes rkxStroke{to{stroke-dashoffset:0}}",
".rkx-elegant .rkx-logo{position:absolute;opacity:0;animation:rkxFadeIn .7s ease 1.55s both}",
".rkx-elegant .rkx-name{opacity:0;animation:rkxRise .7s ease 2.2s both}",
".rkx-elegant .rkx-tag{opacity:0;animation:rkxRise .7s ease 2.6s both;color:#93a7dd}",
".rkx-ringpulse{position:absolute;width:150px;height:150px;border-radius:50%;border:1.5px solid #7db4ff66;opacity:0;animation:rkxRing 1.6s ease-out 2.3s both}",
"@keyframes rkxRing{0%{opacity:.8;transform:scale(.8)}100%{opacity:0;transform:scale(1.7)}}",
/* ---- cinematic neon ---- */
".rkx-neon{background:radial-gradient(circle at 50% 36%,#123a8f,#04103a 58%,#02081f)}",
".rkx-grid{position:absolute;left:-40%;right:-40%;bottom:-8%;height:50%;background:linear-gradient(#38bdf855 1.5px,transparent 1.5px),linear-gradient(90deg,#38bdf855 1.5px,transparent 1.5px);background-size:52px 34px;transform:perspective(340px) rotateX(62deg);transform-origin:top;opacity:0;animation:rkxFadeIn .8s ease .2s both}",
".rkx-horizon{position:absolute;left:0;right:0;bottom:42%;height:2px;background:linear-gradient(90deg,transparent,#38bdf8,#bae6fd,#38bdf8,transparent);box-shadow:0 0 22px #38bdf8;opacity:0;animation:rkxFadeIn .6s ease .35s both}",
".rkx-beam{position:absolute;left:0;right:0;top:36%;height:2px;background:linear-gradient(90deg,transparent,#7dd3fc,#fff,#7dd3fc,transparent);box-shadow:0 0 26px #38bdf8;transform:scaleX(0);animation:rkxBeam 1s ease .45s both}",
"@keyframes rkxBeam{0%{transform:scaleX(0);opacity:0}35%{opacity:1}100%{transform:scaleX(1);opacity:0}}",
".rkx-orbits{position:absolute;width:196px;height:196px;opacity:0;animation:rkxFadeIn .6s ease 1.2s both,rkxSpin 7s linear 1.2s infinite}",
".rkx-orbits i{position:absolute;inset:0;border-radius:50%;border:1.5px solid #38bdf877;border-top-color:transparent;border-bottom-color:#a855f766}",
".rkx-orbits i:nth-child(2){inset:13px;border-color:#7dd3fc55;border-left-color:transparent;transform:rotate(70deg)}",
"@keyframes rkxSpin{to{transform:rotate(360deg)}}",
".rkx-neon .rkx-logo{opacity:0;animation:rkxPop .65s cubic-bezier(.2,1.4,.3,1) 1.35s both;filter:drop-shadow(0 0 38px #38bdf8cc) drop-shadow(0 18px 34px #00000066)}",
".rkx-neon .rkx-name{opacity:0;animation:rkxRise .6s ease 2.1s both;text-shadow:0 0 26px #38bdf8}",
".rkx-neon .rkx-tag{opacity:0;animation:rkxRise .6s ease 2.5s both}",
"@media (prefers-reduced-motion:reduce){.rkx-root *{animation:none!important}}"
].join("\n");

var LOGO='<img class="rkx-logo" src="/ruckus-logo-electric.webp" alt="Ruckus" draggable="false">';
function stars(n){var h='<div class="rkx-stars" aria-hidden="true">';for(var i=0;i<n;i++){h+='<i style="left:'+((i*37)%100)+'%;top:'+((i*53)%100)+'%;animation-delay:'+((i%7)*.22)+'s"></i>';}return h+'</div>';}
function confetti(){var c=['#ffd83d','#38bdf8','#fff','#2f6bff','#4ade80'],h='<div class="rkx-confetti" aria-hidden="true">';for(var i=0;i<34;i++){h+='<i style="left:'+((i*29)%100)+'%;top:'+((i*41)%92)+'%;background:'+c[i%5]+';animation-delay:'+(2.5+(i%9)*.07)+'s;'+(i%3?'border-radius:2px':'border-radius:50%')+'"></i>';}return h+'</div>';}
function shapes(){return '<i class="rkx-shape" style="width:74px;height:16px;background:#38bdf8;top:14%;inset-inline-start:10%;transform:rotate(-24deg)"></i><i class="rkx-shape" style="width:16px;height:16px;background:#ffd83d;top:24%;inset-inline-end:14%"></i><i class="rkx-shape" style="width:56px;height:14px;background:#fff;bottom:16%;inset-inline-start:14%;transform:rotate(18deg)"></i><i class="rkx-shape" style="width:90px;height:90px;border:14px solid #ffd83d;background:none;bottom:8%;inset-inline-end:8%"></i>';}

var VIEWS={
bold:function(){return '<div class="rkx-panel rkx-p1">'+shapes()+'<h2>مجتمعات</h2></div>'
 +'<div class="rkx-panel rkx-p2">'+shapes()+'<h2 style="color:#14213d">دردشة</h2><span class="rkx-pill" style="background:#14213d;color:#fff">دردشة • العب • شارك</span></div>'
 +'<div class="rkx-panel rkx-p3">'+shapes()+'<h2>ألعاب</h2><span class="rkx-pill">العب مع مجتمعك</span></div>'
 +'<div class="rkx-center rkx-bold-end">'+confetti()+LOGO+'<div class="rkx-name">Ruckus</div><span class="rkx-pill">أهلًا بك في Ruckus</span></div>';},
lively:function(){
 var chips=[
  ['rkx-bubble','أهلًا','#2f6bff','12%','10%','0s'],
  ['rkx-sq','♛','#f59e0b','30%','7%','.1s'],
  ['rkx-ava','س','#0ea5a4','52%','6%','.18s'],
  ['rkx-ava','ن','#7c6cf0','72%','11%','.26s'],
  ['rkx-sq','♥','#ec4899','80%','24%','.34s'],
  ['rkx-bubble','حيّاكم','#6d5df0','34%','25%','.42s'],
  ['rkx-ava','ع','#38bdf8','14%','30%','.5s'],
  ['rkx-sq','★','#f97316','18%','46%','.58s'],
  ['rkx-bubble','مين يلعب؟','#0ea5e9','56%','44%','.66s'],
  ['rkx-sq','✦','#10b981','78%','42%','.74s'],
  ['rkx-ava','ر','#f472b6','38%','58%','.82s'],
  ['rkx-sq','♪','#2f6bff','64%','60%','.9s']];
 var h=stars(46);
 chips.forEach(function(c){
   var gx=(50-parseInt(c[3]))*3.4, gy=(42-parseInt(c[4]))*5.2;
   h+='<span class="rkx-chip '+c[0]+'" style="background:'+c[2]+';left:'+c[3]+';top:'+c[4]+';animation-delay:'+c[5]+',1.9s;--gx:'+gx+'px;--gy:'+gy+'px">'+c[1]+'</span>';
 });
 return h+'<div class="rkx-center rkx-lively-end">'+LOGO+'<div class="rkx-name">Ruckus</div><div class="rkx-tag">مجتمعك، على طريقتك</div></div>';},
elegant:function(){return '<div class="rkx-center">'
 +'<span class="rkx-ringpulse"></span>'
 +'<svg class="rkx-draw" viewBox="0 0 118 118" aria-hidden="true"><rect x="7" y="7" width="104" height="104" rx="26"/><text x="59" y="84" text-anchor="middle">R</text></svg>'
 +'<div style="position:relative;display:flex;justify-content:center;margin-top:calc(-1 * min(36vw,140px));height:min(36vw,140px);align-items:center">'+LOGO+'</div>'
 +'<div class="rkx-name">Ruckus</div><div class="rkx-tag">مساحة لمجتمعاتك</div></div>';},
neon:function(){return stars(40)+'<div class="rkx-grid"></div><div class="rkx-horizon"></div><div class="rkx-beam"></div>'
 +'<div class="rkx-center" style="padding-top:21vh"><div style="position:relative;display:flex;align-items:center;justify-content:center"><span class="rkx-orbits"><i></i><i></i></span>'+LOGO+'</div>'
 +'<div class="rkx-name">Ruckus</div><div class="rkx-tag">• انطلق إلى عالمك •</div></div>';}
};

window.__rkIntrosPlay=function(kind,done){
  var finished=false;
  function finish(){if(finished)return;finished=true;clearTimeout(timer);
    root.classList.add('is-out');setTimeout(function(){try{root.remove();}catch(e){}},380);
    if(typeof done==='function'){try{done();}catch(e){}}}
  if(!VIEWS[kind]){if(typeof done==='function')done();return null;}
  if(!document.getElementById('rkIntrosCss')){var st=document.createElement('style');st.id='rkIntrosCss';st.textContent=CSS;document.head.appendChild(st);}
  var old=document.getElementById('rkIntrosRoot');if(old)old.remove();
  var root=document.createElement('div');
  root.id='rkIntrosRoot';root.className='rkx-root rkx-'+kind;root.setAttribute('dir','rtl');
  root.innerHTML=VIEWS[kind]()+'<button type="button" class="rkx-skip">تخطي</button>';
  document.body.appendChild(root);
  root.addEventListener('pointerdown',function(){finish();});
  var timer=setTimeout(finish,3950);
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){clearTimeout(timer);timer=setTimeout(finish,60);}
  return{skip:finish};
};
})();
