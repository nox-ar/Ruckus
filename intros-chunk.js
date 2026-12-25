/* Four launch intros: the owner's own video clips, compressed light
   (540x1168, no audio) and loaded lazily — this player chunk only when
   the weighted launch pick lands on one of them or from the developer
   test buttons, and each clip's data chunk only for the picked intro.
   Theme: a hue-rotate filter computed from the active theme's
   --at-primary shifts the clip's blue identity to the theme color
   (blue 0deg, pink/magenta/coral/night-purple by their hue); white
   text is achromatic so it stays white. No per-theme video copies.
   Any tap or the skip button ends it; clip end, load/play failure and
   reduced-motion enter the app at once. */
(function(){
function themeFilter(){
  try{
    var raw=getComputedStyle(document.documentElement).getPropertyValue('--at-primary').trim();
    var m=/^#([0-9a-f]{6})$/i.exec(raw);
    if(!m)return'';
    var n=parseInt(m[1],16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;
    var mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
    if(d<0.08)return'saturate(.25)';
    var h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?(b-r)/d+2:(r-g)/d+4;
    h*=60;
    var rot=Math.round(h-222);
    if(rot>180)rot-=360;if(rot<-180)rot+=360;
    if(Math.abs(rot)<8)return'';
    return'hue-rotate('+rot+'deg) saturate(1.05)';
  }catch(e){return'';}
}

var audioCtx=null,soundBtn=null,cueTimers=[];
function ensureAudio(){
  try{
    if(!audioCtx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;audioCtx=new AC();}
    if(audioCtx.state==='suspended')audioCtx.resume();
    return audioCtx;
  }catch(e){return null;}
}
function tone(type,f0,f1,at,dur,vol){
  if(!audioCtx||audioCtx.state!=='running')return;
  var t0=audioCtx.currentTime+at,o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t0+dur);
  g.gain.setValueAtTime(0.0001,t0);
  g.gain.exponentialRampToValueAtTime(vol,t0+0.02);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g);g.connect(audioCtx.destination);o.start(t0);o.stop(t0+dur+0.05);
}
function whoosh(){tone('sine',320,880,0,0.45,0.05);tone('triangle',160,440,0,0.45,0.03);}
function pop(){tone('sine',520,780,0,0.16,0.07);}
function ding(){tone('sine',784,784,0,0.24,0.08);tone('sine',1175,1175,0.12,0.36,0.08);}
var CUES={bold:[[150,whoosh],[1150,pop],[2350,pop],[3300,ding]],
  lively:[[150,whoosh],[1400,pop],[3300,ding]],
  elegant:[[300,whoosh],[2100,pop],[3350,ding]],
  neon:[[150,whoosh],[1700,pop],[3300,ding]]};
function scheduleCues(kind,fromMs){
  cueTimers.forEach(clearTimeout);cueTimers=[];
  (CUES[kind]||CUES.neon).forEach(function(c){
    if(c[0]>=fromMs)cueTimers.push(setTimeout(c[1],c[0]-fromMs));
  });
}
window.__rkIntrosPlay=function(kind,finish){
  var done=false,url=null;
  function end(){if(done)return;done=true;cueTimers.forEach(clearTimeout);cueTimers=[];
    var root=document.getElementById('rkIntrosRoot');
    if(root)root.remove();
    if(url)try{URL.revokeObjectURL(url);}catch(e){}
    finish();}
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){end();return;}
  var root=document.createElement('div');
  root.id='rkIntrosRoot';
  root.style.cssText='position:fixed;inset:0;height:100dvh;overflow:hidden;z-index:10050;background:#070b28;font-family:inherit';
  var skip=document.createElement('button');
  skip.textContent='تخطي';
  skip.style.cssText='position:absolute;top:calc(env(safe-area-inset-top,0px) + 16px);inset-inline-end:16px;z-index:9;background:#ffffff22;border:1px solid #ffffff44;color:#fff;font-family:inherit;font-size:13px;font-weight:800;padding:7px 16px;border-radius:999px;backdrop-filter:blur(6px);cursor:pointer';
  root.appendChild(skip);
  document.body.appendChild(root);
  root.addEventListener('pointerdown',end);
  function play(){
    var data=(window.__rkIntroVideoData||{})[kind];
    if(!data){end();return;}
    try{
      var bin=atob(data),bytes=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      url=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
    }catch(e){end();return;}
    var v=document.createElement('video');
    v.src=url;v.muted=true;v.defaultMuted=true;v.autoplay=true;
    v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');
    v.preload='auto';
    v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block';
    var f=themeFilter();if(f)v.style.filter=f;
    v.addEventListener('ended',end);
    v.addEventListener('error',end);
    root.insertBefore(v,skip);
    var p=v.play();
    if(p&&p.catch)p.catch(function(){end();});
    ensureAudio();scheduleCues(kind,0);
    setTimeout(function(){
      if(done||soundBtn||(audioCtx&&audioCtx.state==='running'))return;
      soundBtn=document.createElement('button');
      soundBtn.type='button';soundBtn.textContent='الصوت';
      soundBtn.setAttribute('aria-label','تفعيل الصوت');
      soundBtn.style.cssText='position:absolute;top:calc(env(safe-area-inset-top,0px) + 16px);inset-inline-start:16px;z-index:9;background:#ffffff22;border:1px solid #ffffff44;color:#fff;font-family:inherit;font-size:13px;font-weight:800;padding:7px 16px;border-radius:999px;backdrop-filter:blur(6px);cursor:pointer';
      soundBtn.addEventListener('pointerdown',function(e){e.stopPropagation();});
      soundBtn.addEventListener('click',function(e){e.stopPropagation();ensureAudio();
        scheduleCues(kind,Math.round((v.currentTime||0)*1000));
        if(soundBtn){soundBtn.remove();soundBtn=null;}});
      root.appendChild(soundBtn);
    },350);
  }
  if((window.__rkIntroVideoData||{})[kind]){play();return;}
  var sc=document.createElement('script');
  sc.src='/chunk/intro-'+kind+'.js?v=1';
  sc.onload=play;sc.onerror=end;
  document.head.appendChild(sc);
};
})();
