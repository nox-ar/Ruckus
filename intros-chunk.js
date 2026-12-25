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
window.__rkIntrosPlay=function(kind,finish){
  var done=false,url=null;
  function end(){if(done)return;done=true;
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
  }
  if((window.__rkIntroVideoData||{})[kind]){play();return;}
  var sc=document.createElement('script');
  sc.src='/chunk/intro-'+kind+'.js?v=1';
  sc.onload=play;sc.onerror=end;
  document.head.appendChild(sc);
};
})();
