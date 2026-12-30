/* profilecard chunk: lazy-loaded by app.js on first use. */
function profileCardHexRgb(hex){
  const m=/^#([0-9a-f]{6})$/i.exec(hex||'');if(!m)return null;
  const n=parseInt(m[1],16);return [n>>16&255,n>>8&255,n&255];
}
function profileCardReadable(hex){
  const rgb=profileCardHexRgb(hex);if(!rgb)return '#ffffff';
  const lum=(0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2])/255;
  return lum<0.32?'#ffffff':hex;
}
function profileCardLoadImage(src){
  return new Promise(resolve=>{
    if(!src||typeof src!=='string')return resolve(null);
    const img=new Image();
    if(/^https?:/i.test(src))img.crossOrigin='anonymous';
    img.onload=()=>resolve(img);
    img.onerror=()=>resolve(null);
    img.src=src;
  });
}
function profileCardDrawCover(ctx,img,x,y,w,h){
  const scale=Math.max(w/img.width,h/img.height);
  const dw=img.width*scale,dh=img.height*scale;
  ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
}
const PROFILE_CARD_PRESETS={
  'preset:violet-stars':['#4c1d95','#170a38'],
  'preset:pink-waves':['#db2777','#3b0764'],
  'preset:sky':['#0284c7','#0c1a4b'],
  'preset:navy-circles':['#1e3a8a','#070d2b']};
async function profileCardData(scope,cid,uid){
  if(scope==='member'){
    /* Per-community card: always fetch THIS community fresh (never reuse
       a cached commData from another community, e.g. السعودية) and use
       only this membership's local identity, REP, level and role. */
    const d=await api('/api/communities/'+cid),c=d.community||{};
    const m=(d.members||[]).find(x=>x.id===uid)||(d.leftMembers||[]).find(x=>x.id===uid);
    if(!m)throw new Error(L('هذا العضو مو في المجتمع','This member is not in the community'));
    return {scope:'member',communityName:c.name||'',communityLogo:c.logo||'',
      communityColor:commThemeColor(c),
      name:memberDisplayName(m,L('عضو','Member')),username:m.username||'',avatar:m.avatar||'',
      accent:m.accentLocal||m.accent||m.color||'#7c5cff',
      cover:'',bg:m.bgLocal||'',frame:effectiveFrame(m),
      role:m.role||null,roleBadgeVisible:m.roleBadgeVisible!==false,
      roleBadgeColors:m.roleBadgeColors,plus:!!m.plus&&m.plusLogoVisible!==false,plusLogoVisible:m.plusLogoVisible!==false,
      rep:m.rep||0,level:m.noLevel?0:(m.level||1),followers:m.followers||0,following:m.following||0};
  }
  /* Global card: global profile only. No community REP/level may leak in
     (the server's u.reputation/u.level aggregate every community, which
     made the global card look like the السعودية community card). */
  const d=await api('/api/users/'+uid),u=d.user,gp=d.globalProfile||{};
  return {scope:'global',communityName:'',communityLogo:'',communityColor:'',
    name:gp.name||u.name||L('عضو','Member'),username:u.username||'',avatar:gp.avatar||'',
    accent:gp.accent||u.accent||u.color||'#7c5cff',
    cover:gp.cover||'',bg:'',frame:effectiveFrame(u),
    role:null,roleBadgeVisible:true,roleBadgeColors:undefined,plus:!!u.plus&&u.plusLogoVisible!==false,plusLogoVisible:u.plusLogoVisible!==false,
    rep:0,level:0,followers:u.followers||0,following:u.following||0};
}
function profileCardFrameRings(frame){
  const css=frameCss(frame)||'';
  const rings=[];let m;const re=/0 0 0 (\d+(?:\.\d+)?)px (#[0-9a-f]{3,8})/gi;
  while((m=re.exec(css)))rings.push({width:+m[1],color:m[2]});
  return rings;
}
function profileCardDrawPlusFrame(ctx,cx,cy,r){
  const grad=ctx.createLinearGradient(cx-r,cy-r,cx+r*.7,cy+r);
  grad.addColorStop(0,'#f7d154');grad.addColorStop(0.4,'#eab308');
  grad.addColorStop(0.72,'#b8860b');grad.addColorStop(1,'#f0bd3a');
  ctx.save();
  ctx.shadowColor='rgba(245,197,66,.45)';ctx.shadowBlur=14;ctx.shadowOffsetY=3;
  ctx.beginPath();ctx.arc(cx,cy,r+8,0,Math.PI*2);
  ctx.strokeStyle=grad;ctx.lineWidth=8;ctx.stroke();
  ctx.restore();
}
function profileCardDrawPlus(ctx,x,y,w){
  /* Same mark as the profile's plusMark() SVG (viewBox 48x40, gold
     gradient splusGold, golden drop-shadow). The gradient must be
     built in the mark's local coordinates AFTER translate/scale:
     building it from the card-space x/y made the canvas sample the
     far pale end of the gradient, so the badge looked washed out. */
  const s=w/48;
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  const grad=ctx.createLinearGradient(0,0,48*0.7,40);
  grad.addColorStop(0,'#ffe9a3');grad.addColorStop(0.35,'#f3c94e');
  grad.addColorStop(0.65,'#d99a16');grad.addColorStop(1,'#f0bd3a');
  const shine=ctx.createLinearGradient(2,0,30,16);
  shine.addColorStop(0,'rgba(255,255,255,0)');
  shine.addColorStop(0.5,'rgba(255,251,232,.55)');
  shine.addColorStop(1,'rgba(255,255,255,0)');
  const strokeMark=style=>{
    ctx.strokeStyle=style;ctx.lineCap='round';ctx.lineJoin='round';
    ctx.lineWidth=7;ctx.beginPath();
    ctx.moveTo(31.5,8.5);ctx.bezierCurveTo(25,3.8,13.5,4.2,10.8,10.6);
    ctx.bezierCurveTo(8.4,16.4,14.5,19.4,21,22.2);
    ctx.bezierCurveTo(27.8,25.1,31.6,28,29.6,32.4);
    ctx.bezierCurveTo(27.4,37.3,16.2,38,10.2,33.2);ctx.stroke();
    ctx.lineWidth=6.2;ctx.beginPath();
    ctx.moveTo(39.5,3.5);ctx.lineTo(39.5,15.5);
    ctx.moveTo(33.5,9.5);ctx.lineTo(45.5,9.5);ctx.stroke();
  };
  ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=2.2;ctx.shadowOffsetY=1.4;
  strokeMark(grad);
  ctx.shadowColor='rgba(255,211,77,.45)';ctx.shadowBlur=3.4;ctx.shadowOffsetY=0;
  strokeMark(grad);
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  strokeMark(shine);
  ctx.restore();
}
async function renderProfileCardBlob(data){
  const W=1080,H=1350,canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d');
  const bgSrc=(data.cover&&!/^#/.test(data.cover))?data.cover
    :(data.bg&&/^(data:|https?:)/.test(data.bg))?data.bg:'';
  const bgImg=bgSrc?await profileCardLoadImage(bgSrc):null;
  if(bgImg){
    profileCardDrawCover(ctx,bgImg,0,0,W,H);
  }else{
    const preset=PROFILE_CARD_PRESETS[data.bg];
    const base=(data.cover&&/^#/.test(data.cover))?data.cover
      :(data.bg&&/^#/.test(data.bg))?data.bg:null;
    const grad=ctx.createLinearGradient(0,0,W*0.35,H);
    if(preset){grad.addColorStop(0,preset[0]);grad.addColorStop(1,preset[1]);}
    else if(base){grad.addColorStop(0,base);grad.addColorStop(0.58,'#1d154d');grad.addColorStop(1,'#120d2e');}
    else{grad.addColorStop(0,'#34246f');grad.addColorStop(0.48,'#1d154d');grad.addColorStop(1,'#120d2e');}
    ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
    const glow=(x,y,r,color)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);};
    glow(W*0.88,H*0.04,430,'rgba(124,92,255,.38)');
    glow(W*0.05,H*0.42,360,'rgba(46,166,255,.22)');
    glow(W*0.82,H*0.92,420,'rgba(124,92,255,.25)');
  }
  const shade=ctx.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'rgba(10,6,32,.10)');
  shade.addColorStop(0.52,'rgba(10,6,32,.28)');
  shade.addColorStop(1,'rgba(10,6,32,.78)');
  ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  /* Scope chip: a community card is branded with ITS community (logo +
     name + theme colour); the global card says so and names no community. */
  {
    const chipText=data.scope==='member'?(data.communityName||L('مجتمع','Community','Comunidad'))
      :L('الملف العالمي','Global profile','Perfil global');
    const chipColor=data.scope==='member'?(data.communityColor||'#5b3df0'):'#2563eb';
    ctx.font='900 40px system-ui,-apple-system,"Segoe UI",Arial,sans-serif';
    const textW=Math.min(W-260,ctx.measureText(chipText).width);
    const logoImg=data.scope==='member'&&data.communityLogo
      ?await profileCardLoadImage(data.communityLogo):null;
    const logoS=logoImg?56:0,chipH=84,chipW=textW+64+(logoS?logoS+18:0);
    const chipX=(W-chipW)/2,chipY=64;
    ctx.save();
    ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=24;ctx.shadowOffsetY=8;
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(chipX,chipY,chipW,chipH,chipH/2);
    else ctx.rect(chipX,chipY,chipW,chipH);
    ctx.fillStyle='rgba(10,6,32,.66)';ctx.fill();
    ctx.restore();
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(chipX,chipY,chipW,chipH,chipH/2);
    else ctx.rect(chipX,chipY,chipW,chipH);
    ctx.lineWidth=3;ctx.strokeStyle=chipColor;ctx.stroke();
    const rtlChip=/[\u0600-\u06FF]/.test(chipText);
    if(logoImg){
      const lx=rtlChip?chipX+chipW-14-logoS:chipX+14,ly=chipY+(chipH-logoS)/2;
      ctx.save();ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(lx,ly,logoS,logoS,16);else ctx.rect(lx,ly,logoS,logoS);
      ctx.clip();profileCardDrawCover(ctx,logoImg,lx,ly,logoS,logoS);ctx.restore();
    }
    ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.direction=rtlChip?'rtl':'ltr';
    ctx.shadowColor='rgba(0,0,0,.65)';ctx.shadowBlur=10;ctx.shadowOffsetY=2;
    ctx.fillText(chipText,W/2+(logoS?(rtlChip?-(logoS+18)/2:(logoS+18)/2):0),chipY+chipH/2+2,textW);
    ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  }
  // Avatar with its frame rings
  const cx=W/2,cy=405,r=185;
  const rings=profileCardFrameRings(data.frame);
  ctx.save();
  ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=54;ctx.shadowOffsetY=24;
  ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);
  ctx.fillStyle=data.accent||'#7c5cff';ctx.fill();
  ctx.restore();
  const avatarImg=data.avatar?await profileCardLoadImage(data.avatar):null;
  ctx.save();
  ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
  if(avatarImg)profileCardDrawCover(ctx,avatarImg,cx-r,cy-r,r*2,r*2);
  else{
    const ag=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);
    ag.addColorStop(0,data.accent||'#7c5cff');ag.addColorStop(1,'#241a52');
    ctx.fillStyle=ag;ctx.fillRect(cx-r,cy-r,r*2,r*2);
    ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='900 190px system-ui,-apple-system,"Segoe UI",Arial,sans-serif';
    ctx.fillText([...String(data.name||'؟')][0]||'؟',cx,cy+8);
  }
  ctx.restore();
  if(data.frame==='frame-plus'){
    profileCardDrawPlusFrame(ctx,cx,cy,r);
  }else if(rings.length){
    [...rings].reverse().forEach(ring=>{
      ctx.beginPath();ctx.arc(cx,cy,r+ring.width*3.2,0,Math.PI*2);
      ctx.lineWidth=Math.max(7,ring.width*3.2);ctx.strokeStyle=ring.color;
      ctx.shadowColor=ring.color;ctx.shadowBlur=22;ctx.stroke();ctx.shadowBlur=0;
    });
  }else{
    ctx.beginPath();ctx.arc(cx,cy,r+5,0,Math.PI*2);
    ctx.lineWidth=10;ctx.strokeStyle='rgba(255,255,255,.88)';ctx.stroke();
  }
  // Name (wrapped/shrunk to fit), then role chip and/or S+ below it
  const name=String(data.name||'').trim()||L('عضو','Member');
  const arabic=/[\u0600-\u06FF]/.test(name);
  ctx.direction=arabic?'rtl':'ltr';
  ctx.textAlign='center';ctx.textBaseline='middle';
  const fontFor=size=>`900 ${size}px system-ui,-apple-system,"Segoe UI",Arial,sans-serif`;
  let size=96;ctx.font=fontFor(size);
  const nameMaxW=data.plus?W-280:W-150;
  while(size>46&&ctx.measureText(name).width>nameMaxW){size-=6;ctx.font=fontFor(size);}
  let lines=[name];
  if(ctx.measureText(name).width>nameMaxW){
    const words=name.split(/\s+/);lines=['',''];
    words.forEach(word=>{
      const trial=lines[0]?lines[0]+' '+word:word;
      if(!lines[1]&&ctx.measureText(trial).width<=nameMaxW)lines[0]=trial;
      else lines[1]=lines[1]?lines[1]+' '+word:word;
    });
    if(!lines[1])lines=[lines[0]];
    while(size>40&&Math.max(...lines.map(l=>ctx.measureText(l).width))>nameMaxW){size-=5;ctx.font=fontFor(size);}
  }
  const lineH=size*1.22,nameY=cy+r+92;
  /* Name + S+ are one centred group, badge on the inline-end side
     exactly like the profile (left in Arabic UI, right otherwise),
     sized off the name font like .name-badge.plus.profile
     (21x18 beside a 25px name) and centred on the name's cap height. */
  const splusW=data.plus?Math.round(size*0.88):0,plusGap=data.plus?Math.round(size*0.16):0;
  const firstW=ctx.measureText(lines[0]).width,groupW=firstW+plusGap+splusW;
  const badgeLeft=lang==='ar';
  const nameX=data.plus?(badgeLeft?cx+(splusW+plusGap)/2:cx-(splusW+plusGap)/2):cx;
  ctx.fillStyle=profileCardReadable(data.accent);
  ctx.shadowColor='rgba(0,0,0,.72)';ctx.shadowBlur=24;ctx.shadowOffsetY=5;
  lines.forEach((line,i)=>ctx.fillText(line,i===0?nameX:cx,nameY+i*lineH));
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  if(data.plus){
    const plusH=splusW*40/48;
    profileCardDrawPlus(ctx,badgeLeft?cx-groupW/2:cx+groupW/2-splusW,
      nameY-plusH/2-size*0.04,splusW);
  }
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  const showRole=data.roleBadgeVisible!==false&&['agent','leader','curator'].includes(data.role);
  const roleText=showRole?roleLabel(data.role):'';
  const badgeY=nameY+lines.length*lineH+58;
  let roleW=0;
  ctx.font='900 40px system-ui,-apple-system,"Segoe UI",Arial,sans-serif';
  if(roleText)roleW=ctx.measureText(roleText).width+58;
  const plusW=0,gap=0;
  let bx=cx-(roleW+gap+plusW)/2;
  if(roleText){
    const color=roleBadgeColor(data,data.role);
    const rg=ctx.createLinearGradient(bx,badgeY-34,bx+roleW,badgeY+34);
    rg.addColorStop(0,color);rg.addColorStop(1,'#120d2e');
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(bx,badgeY-34,roleW,68,34);
    else ctx.rect(bx,badgeY-34,roleW,68);
    ctx.fillStyle=rg;ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.stroke();
    const rgb=profileCardHexRgb(color);
    const lum=rgb?(0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2])/255:0;
    ctx.fillStyle=lum>0.72?'#111827':'#ffffff';
    ctx.direction=/[\u0600-\u06FF]/.test(roleText)?'rtl':'ltr';
    ctx.fillText(roleText,bx+roleW/2,badgeY+2);
    bx+=roleW+gap;
  }
  // Level bar (community cards only; global has no community level)
  const showLevel=data.scope==='member';
  const level=Math.max(1,Math.min(20,Math.round(+data.level)||1));
  const rep=Math.max(0,+data.rep||0);
  const prevRep=REP_LEVELS[level-1]||0,nextRep=REP_LEVELS[level]||200000;
  const pct=level>=20?100:Math.min(100,Math.max(8,(rep-prevRep)/Math.max(1,nextRep-prevRep)*100));
  const hasBadge=!!roleText;
  const levelY=badgeY+(hasBadge?96:34),levelW=440,levelH=78,levelX=cx-levelW/2;
  const rtl=lang==='ar';
  if(showLevel){
  ctx.save();
  ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=26;ctx.shadowOffsetY=10;
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(levelX,levelY-levelH/2,levelW,levelH,levelH/2);
  else ctx.rect(levelX,levelY-levelH/2,levelW,levelH);
  ctx.fillStyle='rgba(10,6,32,.62)';ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(levelX,levelY-levelH/2,levelW,levelH,levelH/2);
  else ctx.rect(levelX,levelY-levelH/2,levelW,levelH);
  ctx.clip();
  const fillW=levelW*pct/100;
  const fillGrad=ctx.createLinearGradient(rtl?levelX+levelW:levelX,0,rtl?levelX:levelX+levelW,0);
  fillGrad.addColorStop(0,'#19d3ff');fillGrad.addColorStop(0.55,'#2ea6ff');fillGrad.addColorStop(1,'#7c5cff');
  ctx.fillStyle=fillGrad;
  ctx.fillRect(rtl?levelX+levelW-fillW:levelX,levelY-levelH/2,fillW,levelH);
  ctx.restore();
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(levelX,levelY-levelH/2,levelW,levelH,levelH/2);
  else ctx.rect(levelX,levelY-levelH/2,levelW,levelH);
  ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.45)';ctx.stroke();
  const badgeImg=await profileCardLoadImage('/lv/'+Math.max(1,Math.min(20,Math.round(+level)||1))+'.webp');
  const badgeW=104,badgeH=104;
  const badgeCx=rtl?levelX+levelW-6:levelX+6;
  if(badgeImg)ctx.drawImage(badgeImg,badgeCx-badgeW/2,levelY-badgeH/2,badgeW,badgeH);
  ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.direction=rtl?'rtl':'ltr';
  ctx.font='900 42px system-ui,-apple-system,"Segoe UI",Arial,sans-serif';
  ctx.shadowColor='rgba(0,0,0,.65)';ctx.shadowBlur=12;ctx.shadowOffsetY=3;
  ctx.fillText(L('المستوى '+level,'Level '+level),cx+(rtl?-26:26),levelY+2);
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  }
  // Stats bar: (Popularity) / Following / Followers, like the profile card
  const statsY=showLevel?levelY+82:badgeY+150,statsH=196,statsX=90,statsW=W-180;
  ctx.save();
  ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=34;ctx.shadowOffsetY=14;
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(statsX,statsY,statsW,statsH,54);
  else ctx.rect(statsX,statsY,statsW,statsH);
  const statsGrad=ctx.createLinearGradient(statsX,statsY,statsX+statsW,statsY+statsH);
  statsGrad.addColorStop(0,'rgba(23,17,58,.92)');statsGrad.addColorStop(1,'rgba(11,8,32,.94)');
  ctx.fillStyle=statsGrad;ctx.fill();
  ctx.restore();
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(statsX,statsY,statsW,statsH,54);
  else ctx.rect(statsX,statsY,statsW,statsH);
  ctx.lineWidth=2.5;ctx.strokeStyle='rgba(255,255,255,.28)';ctx.stroke();
  const fmt=n=>Math.max(0,Math.round(+n)||0).toLocaleString('en-US');
  const stats=showLevel?[[fmt(rep),L('(الشعبية)','(Popularity)')],
    [fmt(data.following),L('المتابَعون','Following')],
    [fmt(data.followers),L('المتابِعون','Followers')]]
    :[[fmt(data.following),L('المتابَعون','Following')],
    [fmt(data.followers),L('المتابِعون','Followers')]];
  const colW=statsW/stats.length;
  stats.forEach(([num,label],i)=>{
    const colCx=rtl?statsX+statsW-colW*(i+0.5):statsX+colW*(i+0.5);
    if(i>0){
      const dx=rtl?statsX+statsW-colW*i:statsX+colW*i;
      ctx.beginPath();ctx.moveTo(dx,statsY+34);ctx.lineTo(dx,statsY+statsH-34);
      ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.22)';ctx.stroke();
    }
    ctx.fillStyle='#ffffff';ctx.direction='ltr';
    ctx.font='900 64px system-ui,-apple-system,"Segoe UI",Arial,sans-serif';
    ctx.fillText(num,colCx,statsY+72);
    ctx.fillStyle='#d1d5db';ctx.direction=rtl?'rtl':'ltr';
    ctx.font='700 36px system-ui,-apple-system,"Segoe UI",Arial,sans-serif';
    ctx.fillText(label,colCx,statsY+140);
  });
  return new Promise((resolve,reject)=>{
    canvas.toBlob(blob=>blob?resolve(blob):reject(new Error(L('تعذر إنشاء الصورة','Could not create the image'))),'image/png');
  });
}

/* Full-page view of another member's profile photo: the photo large
   with their equipped frame on it, their name, the frame's name and,
   at the bottom, the frame price with a buy/equip button. */
function frameItemById(id){
  if(!id)return null;
  return [...(boot?.store||[]),...(boot?.boostFrames||[])].find(i=>i.id===id)||null;
}
function closeOtherProfilePhoto(){
  const el=document.getElementById('otherPhotoPage');if(el)el.remove();
  otherPhotoState=null;
  document.removeEventListener('keydown',otherPhotoKeydown);
}
function otherPhotoKeydown(e){if(e.key==='Escape')closeOtherProfilePhoto();}
async function openOtherProfilePhoto(scope,cid,uid){
  if(!uid||uid===me.id)return;
  closeOtherProfilePhoto();
  const page=document.createElement('div');
  page.className='other-photo-page';page.id='otherPhotoPage';
  page.setAttribute('role','dialog');page.setAttribute('aria-modal','true');
  page.setAttribute('aria-label',L('صورة البروفايل','Profile photo','Foto de perfil'));
  page.innerHTML=`<div class="other-photo-inner">
    <div class="other-photo-head"><h2>${L('صورة البروفايل','Profile photo','Foto de perfil')}</h2>
      <button type="button" class="other-photo-close" aria-label="${L('إغلاق','Close','Cerrar')}" onclick="closeOtherProfilePhoto()">✕</button></div>
    <div class="other-photo-loading">${L('جارٍ التحميل…','Loading…','Cargando…')}</div></div>`;
  document.body.appendChild(page);
  document.addEventListener('keydown',otherPhotoKeydown);
  try{
    await Promise.all([ensureCatalog('store'),ensureCatalog('boost')]);
    const data=await profileCardData(scope,cid,uid);
    if(!document.getElementById('otherPhotoPage'))return;
    otherPhotoState={scope,cid,uid,data};
    renderOtherProfilePhoto();
  }catch(e){closeOtherProfilePhoto();toast(e.message||L('تعذر فتح الصورة','Could not open the photo','No se pudo abrir la foto'));}
}
function renderOtherProfilePhoto(){
  const st=otherPhotoState,page=document.getElementById('otherPhotoPage');
  if(!st||!page)return;
  const data=st.data,item=frameItemById(data.frame);
  const size=Math.max(168,Math.min(232,Math.round(Math.min(window.innerWidth,480)*0.54)));
  const stageH=Math.round(size*(item&&item.img?1.78:1.32));
  const frameName=item?(item.boostFrame?L(item.name,item.nameEn||item.name):storeItemName(item)):'';
  let card='';
  if(item&&item.boostFrame){
    card=`<div class="other-photo-card">
      <div class="other-photo-price"><span>${L('إطار بوست','Boost frame','Marco de impulso')}</span>
        <span class="amount">${(+item.threshold||0).toLocaleString('en-US')} ${L('بوست','boosts','impulsos')}</span></div>
      ${st.cid?`<button type="button" class="other-photo-buy" onclick="closeOtherProfilePhoto();openBoostsPage(${st.cid})">${L('عرض إطارات البوست','View boost frames','Ver marcos de impulso')}</button>`:''}
    </div>
    <p class="other-photo-note">${item.needsContribution?L('ينفتح لمن شارك بالبوستات في هذا المجتمع','Unlocks for members who boosted in this community','Se desbloquea para quienes impulsaron esta comunidad'):L('ينفتح لكل أعضاء المجتمع عند بلوغ العدد','Unlocks for all community members at that total','Se desbloquea para todos los miembros al llegar al total')}</p>`;
  }else if(item&&item.plus){
    const owned=!!me.plus,equipped=me.frame===item.id;
    card=`<div class="other-photo-card">
      <div class="other-photo-price"><span>${L('إطار حصري','Exclusive frame','Marco exclusivo')}</span>
        <span class="amount">Ruckus+</span></div>
      <button type="button" class="other-photo-buy" ${equipped?'disabled':''} onclick="buyOtherPhotoFrame()">${equipped?'✓ '+L('مجهّز عندك','Equipped','Equipado'):owned?L('تجهيز الإطار','Equip frame','Equipar marco'):L('اشترك في Ruckus+','Subscribe to Ruckus+','Suscribirse a Ruckus+')}</button>
    </div>
    <p class="other-photo-note">${L('هذا الإطار خاص بمشتركي Ruckus+','This frame is for Ruckus+ subscribers','Este marco es para suscriptores de Ruckus+')}</p>`;
  }else if(item){
    const owned=(me.owned||[]).includes(item.id),equipped=me.frame===item.id;
    const price=me.plus&&item.plusPrice!==undefined?item.plusPrice:item.price;
    card=`<div class="other-photo-card">
      <div class="other-photo-price"><span>${L('سعر الإطار','Frame price','Precio del marco')}</span>
        <span class="amount">${price<item.price?`<span class="old">${item.price}</span>`:''}<img decoding="async" src="${RIYAL_COIN}" alt="">${price}</span></div>
      <button type="button" class="other-photo-buy" ${equipped?'disabled':''} onclick="buyOtherPhotoFrame()">${equipped?'✓ '+L('مجهّز عندك','Equipped','Equipado'):owned?L('تجهيز الإطار','Equip frame','Equipar marco'):L('شراء الإطار','Buy frame','Comprar marco')}</button>
    </div>
    <p class="other-photo-note">${L('يُضاف الإطار لمجموعتك وتقدر تجهّزه من بروفايلك','The frame is added to your collection and you can equip it from your profile','El marco se añade a tu colección y puedes equiparlo desde tu perfil')}</p>`;
  }
  page.innerHTML=`<div class="other-photo-inner">
    <div class="other-photo-head"><h2>${L('صورة البروفايل','Profile photo','Foto de perfil')}</h2>
      <button type="button" class="other-photo-close" aria-label="${L('إغلاق','Close','Cerrar')}" onclick="closeOtherProfilePhoto()">✕</button></div>
    <div class="other-photo-stage" style="height:${stageH}px">${avatar({name:data.name,avatar:data.avatar,accent:data.accent,color:data.accent,frame:data.frame,frameLocal:data.frame,plus:data.plus,plusLogoVisible:data.plusLogoVisible!==false,online:false},size,'margin:0 auto',{frame:true,noDot:true})}</div>
    <div class="other-photo-name" data-no-i18n>${esc(data.name)}</div>
    ${data.username?`<div class="other-photo-username" dir="ltr">${esc(data.username)}</div>`:''}
    ${frameName?`<div class="other-photo-frame-chip" data-no-i18n>${esc(frameName)}</div>`:''}
    ${card}
  </div>`;
}
async function buyOtherPhotoFrame(){
  const st=otherPhotoState;if(!st)return;
  const item=frameItemById(st.data.frame);if(!item)return;
  if(item.plus&&!me.plus){closeOtherProfilePhoto();openPlusSheet();return;}
  const btn=document.querySelector('.other-photo-buy');
  if(btn){btn.disabled=true;btn.textContent=L('جارٍ الشراء…','Buying…','Comprando…');}
  try{
    const d=await post('/api/store/buy',{itemId:item.id});me=d.user;
    toast((me.owned||[]).includes(item.id)?L('تم شراء الإطار وتجهيزه','Frame bought and equipped','Marco comprado y equipado'):L('تم تجهيز الإطار','Frame equipped','Marco equipado'));
    renderOtherProfilePhoto();
  }catch(e){toast(e.message);renderOtherProfilePhoto();}
}
function profileCardTitle(uid){return uid===me.id?L('صوّر بروفايلك','Snap your profile','Fotografía tu perfil','Fotografe seu perfil','Сфотографируй свой профиль'):L('صور البروفايل','Profile picture','Foto de perfil','Foto de perfil','Фото профиля');}
async function openProfileCard(scope,cid,uid,white){
  white=!!white;
  openSheet(`<h3>${profileCardTitle(uid)}</h3>
    <div class="profile-card-loading">${L('جارٍ إنشاء الصورة…','Creating image…')}</div>`,null,white);
  try{
    const data=await profileCardData(scope,cid,uid);
    const blob=await renderProfileCardBlob(data);
    if(profileCardState&&profileCardState.url)URL.revokeObjectURL(profileCardState.url);
    const safe=String(data.name||'profile').trim().replace(/[^\p{L}\p{N}_-]+/gu,'-').replace(/^-+|-+$/g,'')||'profile';
    profileCardState={blob,url:URL.createObjectURL(blob),uid,
      fileName:'saudimino-'+safe+'.png',name:data.name};
    const canShare=!!(navigator.canShare&&navigator.share);
    openSheet(`<h3>${profileCardTitle(uid)}</h3>
      <img decoding="async" class="profile-card-preview" src="${profileCardState.url}" alt="${esc(L('بطاقة بروفايل ','Profile card of ','Tarjeta de perfil de ')+data.name)}">
      <div class="profile-card-actions">
        <a class="btn primary" href="${profileCardState.url}" download="${esc(profileCardState.fileName)}">${icon('download',18)} ${L('تحميل PNG','Download PNG')}</a>
        ${canShare?`<button class="btn" onclick="shareProfileCard()">${icon('share',18)} ${L('مشاركة','Share')}</button>`:''}
      </div>
      <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,null,white);
  }catch(e){closeSheet();toast(e.message||L('تعذر إنشاء الصورة','Could not create the image'));}
}
async function shareProfileCard(){
  const st=profileCardState;if(!st)return;
  try{
    const file=new File([st.blob],st.fileName,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:profileCardTitle(st.uid)});
    }else if(navigator.share){
      await navigator.share({title:profileCardTitle(st.uid),text:st.name});
    }else toast(L('المشاركة غير مدعومة على هذا الجهاز','Sharing is not supported on this device'));
  }catch(e){if(e&&e.name!=='AbortError')toast(L('تعذر المشاركة','Could not share'));}
}
window.__profileCardChunk={openProfileCard,shareProfileCard,openOtherProfilePhoto,closeOtherProfilePhoto};
