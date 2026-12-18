// Saudimino — standalone web version (full developer-version feature set)
// Render (free) + Neon PostgreSQL via DATABASE_URL; local JSON fallback for testing.
// State stays in the existing app_state JSONB row; normalize() migrates old data safely.
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATABASE_URL = process.env.DATABASE_URL || '';
const DATA_FILE = path.join(__dirname, 'data.json');
const PUBLIC_DIR = fs.existsSync(path.join(__dirname, 'public', 'index.html')) ? path.join(__dirname, 'public') : __dirname;
// Google sign-in (Google Identity Services). The Client ID is public by
// design; no Client secret is needed or used. GOOGLE_CLIENT_ID can
// override it in the deployment environment (its authorized JavaScript
// origin in Google Cloud must then match the site origin).
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '132141994143-fegr9hsrdu91flsgr1f0evig066unoea.apps.googleusercontent.com';
const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';

const REP_LEVELS = [0,5,10,25,50,100,200,500,1000,2000,3000,5000,7000,10000,20000,40000,60000,100000,150000,200000];
function levelOf(rep){ let l=1; REP_LEVELS.forEach((t,i)=>{ if(rep>=t) l=i+1; }); return Math.min(20,l); }

const STORE = [
  {id:'frame-gold',kind:'frame',name:'إطار ذهبي',price:100,css:'0 0 0 3px #f5c542,0 0 14px #f5c54288'},
  {id:'frame-rose',kind:'frame',name:'إطار وردي',price:80,css:'0 0 0 3px #ff6fae,0 0 14px #ff6fae88'},
  {id:'frame-neon',kind:'frame',name:'إطار نيون',price:150,css:'0 0 0 3px #19d3ff,0 0 16px #19d3ffaa'},
  {id:'frame-violet',kind:'frame',name:'إطار بنفسجي',price:120,css:'0 0 0 3px #9b5cff,0 0 14px #9b5cff88'},
  {id:'frame-saudi',kind:'frame',name:'إطار سعودي',price:200,css:'0 0 0 3px #0a7a42,0 0 0 6px #5b1220,0 0 14px #0a7a4288'},
  {id:'frame-fire',kind:'frame',name:'إطار ناري',price:250,css:'0 0 0 3px #ff7a18,0 0 18px #ff3d00aa'},
  {id:'style-gold',kind:'style',name:'اسم ذهبي',price:100,css:'color:#f5c542;text-shadow:0 0 8px #f5c54266'},
  {id:'style-neon',kind:'style',name:'اسم نيون',price:120,css:'color:#19d3ff;text-shadow:0 0 10px #19d3ff88'},
  {id:'style-rose',kind:'style',name:'اسم وردي',price:80,css:'color:#ff6fae'},
  {id:'style-rainbow',kind:'style',name:'اسم ملوّن',price:180,css:'background:linear-gradient(90deg,#ff6fae,#f5c542,#22c55e,#19d3ff);-webkit-background-clip:text;background-clip:text;color:transparent'},
  {id:'bubble-sky',kind:'bubble',name:'فقاعة سماوية',price:40,featured:true,css:'background:linear-gradient(135deg,#dff4ff,#a5dcff);color:#123a5c;border:1.5px solid #2ea6ff'},
  {id:'bubble-rose',kind:'bubble',name:'فقاعة وردية',price:60,css:'background:linear-gradient(135deg,#ffe3f0,#ffc2dc);color:#6b123c;border:1.5px solid #ff6fae'},
  {id:'bubble-night',kind:'bubble',name:'فقاعة ليلية',price:80,featured:true,css:'background:linear-gradient(135deg,#241a52,#120d2e);color:#fff;border:1.5px solid #7c5cff;box-shadow:0 0 12px #7c5cff55'},
  {id:'bubble-saudi',kind:'bubble',name:'فقاعة سعودية',price:90,css:'background:linear-gradient(135deg,#5b1220,#2e0a12);color:#f3e2c7;border:1.5px solid #0a7a42'},
  {id:'effect-sparkle',kind:'effect',name:'تأثير لمعة',price:50,featured:true,css:'text-shadow:0 0 8px #f5d90a,0 0 16px #f5d90a66'},
  {id:'effect-neon',kind:'effect',name:'تأثير نيون',price:80,css:'text-shadow:0 0 6px #19d3ff,0 0 14px #19d3ff,0 0 22px #2ea6ff88'},
  {id:'effect-fire',kind:'effect',name:'تأثير ناري',price:110,css:'text-shadow:0 0 6px #ffb300,0 0 14px #ff7a18,0 0 22px #ff3d0088'},
  {id:'set-sky',kind:'set',name:'مجموعة السماء',price:150,featured:true,parts:{frame:'frame-neon',bubble:'bubble-sky',style:'style-neon',effect:'effect-neon'}},
  {id:'set-royal',kind:'set',name:'المجموعة الملكية',price:220,parts:{frame:'frame-gold',bubble:'bubble-night',style:'style-gold',effect:'effect-sparkle'}},
  {id:'frame-plus',kind:'frame',name:'إطار Saudimino+ الحصري',price:0,plus:true,css:'0 0 0 3px #f5d90a,0 0 0 6px #7c3aed,0 0 18px #f5d90aaa'},
  {id:'bubble-plus',kind:'bubble',name:'فقاعة Saudimino+ الحصرية',price:0,plus:true,css:'background:linear-gradient(135deg,#7c3aed,#2a1e63);color:#fff;border:1.5px solid #f5d90a;box-shadow:0 0 14px #f5d90a66'},
];
const PLUS_PLAN={price:300,days:30};
const OWNER_COIN_EMAIL='akeelmarar10@gmail.com';
const isCoinOwner=u=>!!u&&String(u.email||'').trim().toLowerCase()===OWNER_COIN_EMAIL;
const COIN_PACKS=[
 {id:'coins-475',coins:475,base:475,bonus:0,priceSar:4.99},
 {id:'coins-1000',coins:1000,base:950,bonus:50,priceSar:12.99},
 {id:'coins-2050',coins:2050,base:1900,bonus:150,priceSar:24.99},
 {id:'coins-3650',coins:3650,base:3325,bonus:325,priceSar:49.99},
 {id:'coins-5350',coins:5350,base:4750,bonus:600,priceSar:59.99},
 {id:'coins-11000',coins:11000,base:9500,bonus:1500,priceSar:129.99}];
const SUPPORTER_LEVELS=[{level:1,points:50,bonus:5},{level:2,points:150,bonus:10},{level:3,points:300,bonus:15},{level:4,points:600,bonus:20},{level:5,points:1000,bonus:25}];
/* Sticker packs: drawn client-side as unified SVG faces/symbols (no phone emoji, no copied assets).
   Each sticker: [id,label,keywords,faceOrSymbol,bg,fg] — face names render as expressive SVG faces,
   symbol names render through the unified icon() system. */
const STICKER_PACKS=[
 {id:'pack-faces',name:'وجوه',price:0,stickers:[
  ['face-smile','ابتسامة','smile happy سعيد','smile','#ffd93b','#7a4a00'],['face-grin','ضحكة واسعة','grin teeth أسنان','grin','#ffd93b','#7a4a00'],
  ['face-wink','غمزة','wink غمزة','wink','#ffd93b','#7a4a00'],['face-cool','كول','cool sunglasses نظارة','cool','#ffd93b','#222'],
  ['face-shy','خجلان','shy blush خجل','shy','#ffd93b','#7a4a00'],['face-think','يفكر','think hmm تفكير','think','#ffd93b','#7a4a00'],
  ['face-tongue','لسان','tongue لسان','tongue','#ffd93b','#7a4a00'],['face-ok','تمام','ok good تمام','smile','#b8f1cc','#14532d']]},
 {id:'pack-laugh',name:'ضحك',price:0,stickers:[
  ['laugh-tears','ضحك بدموع','laugh tears lol ضحك دموع','laugh','#ffd93b','#7a4a00'],['laugh-rofl','ميت ضحك','rofl rolling ضحك','rofl','#ffd93b','#7a4a00'],
  ['laugh-grin','ابتسامة عريضة','grin laugh ضحك','grin','#ffe066','#7a4a00'],['laugh-sweat','ضحك متوتر','sweat nervous توتر','sweat','#ffd93b','#7a4a00'],
  ['laugh-xd','XD','xd laugh ضحك','xd','#ffd93b','#7a4a00'],['laugh-clap','تصفيق','clap bravo تصفيق','clap','#ffe9a8','#7a4a00'],
  ['laugh-party','احتفال ضحك','party laugh احتفال','party','#ffd93b','#7a4a00'],['laugh-star','نجم الضحك','star laugh نجمة','star','#fff3bf','#b8860b']]},
 {id:'pack-love',name:'حب',price:0,stickers:[
  ['love-hearts','عيون قلوب','love hearts حب قلوب','love','#ffd6e0','#c2185b'],['love-kiss','قبلة','kiss love قبلة','kiss','#ffd6e0','#c2185b'],
  ['love-heart','قلب','heart love قلب','heart','#ffe0e6','#e5484d'],['love-hug','حضن','hug love حضن','hug','#ffd6e0','#c2185b'],
  ['love-rose','وردة','rose flower وردة','flower','#ffe0e6','#c2185b'],['love-sparkle','لمعة حب','sparkle love لمعة','sparkles','#fff0f6','#d6336c'],
  ['love-shy','خجل حب','shy love خجل','shy','#ffd6e0','#c2185b'],['love-thanks','شكرًا بحب','thanks love شكرا','heart','#ffe0e6','#e5484d']]},
 {id:'pack-sad',name:'حزن',price:0,stickers:[
  ['sad-face','حزين','sad حزن','sad','#dbeafe','#1e40af'],['sad-cry','بكاء','cry tears بكاء دموع','cry','#dbeafe','#1e40af'],
  ['sad-tear','دمعة','tear sad دمعة','tear','#dbeafe','#1e40af'],['sad-plead','رجاء','plead please رجاء','plead','#e0e7ff','#3730a3'],
  ['sad-tired','تعبان','tired تعب','tired','#e5e7eb','#374151'],['sad-rain','مطر حزين','rain sad مطر','sad','#bfdbfe','#1d4ed8'],
  ['sad-broken','قلب مكسور','broken heart مكسور','broken','#ffe0e6','#9f1239'],['sad-sigh','تنهيدة','sigh تنهيدة','sigh','#e0e7ff','#3730a3']]},
 {id:'pack-angry',name:'غضب ودهشة',price:0,stickers:[
  ['angry-face','غاضب','angry mad غضب','angry','#fecaca','#991b1b'],['angry-fire','نار غضب','fire angry نار','flame','#fee2e2','#dc2626'],
  ['angry-steam','بخار','steam angry بخار','steam','#fecaca','#991b1b'],['wow-face','واو','wow surprised دهشة','wow','#fef9c3','#854d0e'],
  ['wow-shock','صدمة','shock surprised صدمة','shock','#fef9c3','#854d0e'],['wow-eyes','عيون واسعة','eyes surprised عيون','wow','#ffedd5','#9a3412'],
  ['angry-no','لا','no stop لا ممنوع','ban','#fee2e2','#b91c1c'],['wow-question','استفهام','question what سؤال','help','#e0e7ff','#3730a3']]},
 {id:'pack-sleep',name:'نوم وهدوء',price:0,stickers:[
  ['sleep-face','نعسان','sleep sleepy نوم نعسان','sleep','#e0e7ff','#3730a3'],['sleep-moon','قمر','moon night قمر ليل','moon','#1e1b4b','#fde68a'],
  ['sleep-zzz','Zzz','zzz sleep نوم','sleep','#ede9fe','#5b21b6'],['sleep-coffee','قهوة الصباح','coffee morning قهوة صباح','coffee','#fef3c7','#92400e'],
  ['sleep-calm','هادئ','calm relax هدوء','calm','#dcfce7','#166534'],['sleep-ghost','شبح لطيف','ghost شبح','ghost','#f3f4f6','#374151'],
  ['sleep-star','نجمة الليل','star night نجمة','star','#312e81','#fde68a'],['sleep-yawn','تثاؤب','yawn tired تثاؤب','yawn','#e0e7ff','#3730a3']]},
 {id:'pack-party',name:'احتفال',price:40,stickers:[
  ['party-face','حفلة','party celebrate احتفال','party','#fde68a','#92400e'],['party-cake','كيكة','cake birthday كيكة عيد','cake','#fce7f3','#9d174d'],
  ['party-gift','هدية','gift هدية','gift','#ede9fe','#5b21b6'],['party-trophy','كأس','trophy win كأس فوز','trophy','#fef9c3','#a16207'],
  ['party-rocket','انطلاق','rocket launch انطلاق','rocket','#dbeafe','#1d4ed8'],['party-crown','ملك','crown king تاج ملك','crown','#fef9c3','#a16207'],
  ['party-gem','جوهرة','gem diamond جوهرة','gem','#cffafe','#155e75'],['party-sparkle','لمعات','sparkles party لمعات','sparkles','#fae8ff','#86198f']]},
 {id:'pack-saudi',name:'سعودي',price:60,stickers:[
  ['saudi-palm','نخلة','palm saudi نخلة سعودي','palm','#dcfce7','#166534'],['saudi-coffee','قهوة عربية','coffee arabic قهوة عربية دلة','coffee','#fef3c7','#92400e'],
  ['saudi-dates','تمر','dates تمر','dates','#ffedd5','#9a3412'],['saudi-camel','جمل','camel جمل','camel','#fef3c7','#92400e'],
  ['saudi-falcon','صقر','falcon صقر','falcon','#e0e7ff','#3730a3'],['saudi-sadu','سدو','sadu pattern سدو','sadu','#4a0e1c','#f3e2c7'],
  ['saudi-moon','هلال','crescent moon هلال','moon','#14532d','#fef9c3'],['saudi-welcome','حياكم','welcome حياكم أهلا','smile','#dcfce7','#14532d']]},
 {id:'pack-hearts',name:'قلوب ونجوم',price:40,stickers:[
  ['hearts-red','قلب أحمر','heart red قلب أحمر','heart','#ffe0e6','#e5484d'],['hearts-pink','قلب وردي','heart pink قلب وردي','heart','#fce7f3','#ec4899'],
  ['hearts-gold','قلب ذهبي','heart gold قلب ذهبي','heart','#fef9c3','#d97706'],['hearts-star','نجمة','star نجمة','star','#fef9c3','#b8860b'],
  ['hearts-sparkle','لمعة','sparkles لمعة','sparkles','#fae8ff','#a21caf'],['hearts-flower','وردة','flower وردة','flower','#fce7f3','#be185d'],
  ['hearts-fire','نار','fire flame نار','flame','#fee2e2','#ea580c'],['hearts-gem','ألماسة','gem diamond ألماسة','gem','#cffafe','#0e7490']]}
];
const STICKERS=STICKER_PACKS.flatMap(p=>p.stickers.map(([id,label,keywords,art,bg,fg])=>({id,label,keywords,art,bg,fg,packId:p.id,packName:p.name,price:p.price})));
const stickerPacksFor=u=>STICKER_PACKS.map(p=>({id:p.id,name:p.name,price:p.price,owned:p.price===0||!!(u&&u.owned&&u.owned.includes(p.id)),count:p.stickers.length}));
const isPlus=u=>!!u&&+(u.plusUntil||0)>now();
const REP_RULES=[
 {key:'checkin',label:'حضور يومي',points:5,dailyCap:5,note:'مرة واحدة يوميًا لكل مجتمع'},
 {key:'activity',label:'نشاط حقيقي',points:1,dailyCap:12,note:'نقطة كل 10 دقائق نشاط موثقة، والخمول أو إخفاء الصفحة لا يحسب'},
 {key:'post',label:'منشور',points:10,dailyCap:30,note:'المنشور القصير جدًا يعطي 3 نقاط'},
 {key:'comment',label:'تعليق',points:2,dailyCap:20,note:'التعليق أقل من 10 أحرف أو المكرر لا يعطي نقاطًا'},
 {key:'like',label:'إعجاب مستلم',points:1,dailyCap:20,note:'لا نقاط لإعجاب النفس أو تكرار الإعجاب والإلغاء'},
 {key:'poll',label:'تصويت استطلاع',points:1,dailyCap:5,note:'مرة لكل استطلاع'},
 {key:'quiz',label:'اختبار',points:5,dailyCap:25,note:'5 للصحيحة و1 للمشاركة الخاطئة'},
 {key:'chat',label:'رسائل دردشة',points:1,dailyCap:10,note:'رسالة ذات معنى كل 20 ثانية على الأقل، والمكررة لا تعطي'},
 {key:'live',label:'مشاركة لايف',points:5,dailyCap:10,note:'إنشاء أو انضمام لغرفة لايف'},
 {key:'game',label:'ألعاب المجتمع',points:2,dailyCap:10,note:'عند اللعب بسياق مجتمع'},
 {key:'boost',label:'بوست مجتمع',points:2,dailyCap:4,note:'دعم المجتمع بالعملات'}];
const PERMISSIONS={
 agent:['تعيين وإزالة القادة والمنسقين','نقل قيادة المجتمع ونقل الوكالة','تعديل هوية المجتمع وغرفه ومنشوراته','حظر وفك حظر وكتم وطرد الأعضاء والقادة والمنسقين','مراجعة البلاغات وسجل المجتمع ومحفظته','أرشفة أو حذف المجتمع بتأكيد'],
 leader:['تعديل هوية وإعدادات المجتمع','تعيين وإزالة المنسقين','قبول ورفض طلبات الانضمام','حظر وفك حظر وكتم وطرد الأعضاء والمنسقين','إدارة الغرف','تثبيت وتمييز وإخفاء وحذف المحتوى','مراجعة البلاغات','إعلانات وبوست','محفظة المجتمع وسجل التبرعات'],
 curator:['تثبيت وتمييز المنشورات','إخفاء أو حذف محتوى مخالف','مراجعة البلاغات','تحذير الأعضاء','طرد عضو عادي عند الحاجة','إدارة رسائل وغرف الدردشة اليومية'],
 member:['النشر والتعليق والدردشة حسب حالة العضوية','الإبلاغ عن محتوى أو مستخدم','حظر شخصي','كتم إشعارات المجتمع']};

function emptyState(){
  return { seq:{user:0,community:0,post:0,comment:0,room:0,message:0,dm:0,live:0,notif:0,wall:0,report:0,ledger:0,audit:0,joinRequest:0,gameQueue:0,gameInvite:0,gameMatch:0,coinLedger:0,draft:0},
    users:[],sessions:[],communities:[],memberships:[],posts:[],likes:[],comments:[],rooms:[],messages:[],
    dms:[],live:[],grants:{},site:{announcement:{text:'',updatedAt:0},maintenance:{enabled:false,message:'',updatedAt:0}},notifications:[],follows:[],wall:[],favorites:[],reports:[],blocks:[],repLedger:[],auditLog:[],joinRequests:[],roomPrefs:[],favMessages:[],gameQueues:[],gameInvites:[],gameMatches:[],coinLedger:[],drafts:[] };
}
let state = emptyState(), pool = null, saveTimer = null;
const now = () => Date.now();
const dayStr = (t=now()) => new Date(t).toISOString().slice(0,10);

function normalize(){
  const e = emptyState();
  for(const k of Object.keys(e)) if(state[k]==null) state[k]=e[k];
  state.site=(state.site&&typeof state.site==='object'&&!Array.isArray(state.site))?state.site:{};
  state.site.announcement=(state.site.announcement&&typeof state.site.announcement==='object')?{text:clean(state.site.announcement.text,500),updatedAt:+state.site.announcement.updatedAt||0}:{text:'',updatedAt:0};
  state.site.maintenance=(state.site.maintenance&&typeof state.site.maintenance==='object')?{enabled:!!state.site.maintenance.enabled,message:clean(state.site.maintenance.message,500),updatedAt:+state.site.maintenance.updatedAt||0}:{enabled:false,message:'',updatedAt:0};
  for(const k of Object.keys(e.seq)) state.seq[k]=Math.max(state.seq[k]||0, ...((state[{user:'users',community:'communities',post:'posts',comment:'comments',room:'rooms',message:'messages',dm:'dms',live:'live',notif:'notifications',wall:'wall',report:'reports',ledger:'repLedger',audit:'auditLog',joinRequest:'joinRequests',gameQueue:'gameQueues',gameInvite:'gameInvites',gameMatch:'gameMatches',coinLedger:'coinLedger',draft:'drafts'}[k]]||[]).map(x=>x.id||0)), 0);
  state.users.forEach(u=>{delete u.capsuleFont;delete u.capsuleColor;Object.assign(u,{username:u.username||('@user'+u.id),avatar:u.avatar||'',cover:u.cover||'',note:u.note||{text:'',color:'#ffffff'},frame:u.frame||'',nameStyle:u.nameStyle||'',bubble:u.bubble||'',effect:u.effect||'',plusUntil:+u.plusUntil||0,coins:u.coins??100,owned:u.owned||[],title:u.title||'',music:u.music||'',visibility:u.visibility||'visible',googleSub:typeof u.googleSub==='string'?u.googleSub:'',signupMethod:['google','email'].includes(u.signupMethod)?u.signupMethod:(u.googleSub&&!u.passHash?'google':(u.passHash?'email':'')),googleLinkedAt:+u.googleLinkedAt||0,lastLoginAt:+u.lastLoginAt||0,createdAt:+u.createdAt||0,language:(u.language==='en'||u.language==='ar')?u.language:'ar',lastSeen:u.lastSeen||u.createdAt||now(),activity:u.activity||[],dailyClaim:u.dailyClaim||'',badges:u.badges||[],gallery:u.gallery||[],accent:u.accent||u.color||'#7c5cff',bg:u.bg||'',tint:!!u.tint,lastActivityAt:u.lastActivityAt||0,lastHeartbeatAt:u.lastHeartbeatAt||0,heartbeatSession:u.heartbeatSession||'',activityRemainderMs:Math.max(0,Math.min(59999,+u.activityRemainderMs||0)),heartbeatCommunityId:u.heartbeatCommunityId||null,activityTotals:u.activityTotals||{},gameRewardAt:u.gameRewardAt||0,supporterPoints:+u.supporterPoints||0,plusSince:+u.plusSince||0})});
  state.users.forEach(u=>{const gp=(u.globalProfile&&typeof u.globalProfile==='object'&&!Array.isArray(u.globalProfile))?u.globalProfile:{};
    u.globalProfile={name:typeof gp.name==='string'&&gp.name?gp.name:u.name,avatar:typeof gp.avatar==='string'?gp.avatar:(u.avatar||''),
      accent:isColor(gp.accent)?gp.accent:(u.accent||u.color||'#7c5cff'),bio:typeof gp.bio==='string'?gp.bio:(u.bio||''),
      title:typeof gp.title==='string'?gp.title:(u.title||''),cover:typeof gp.cover==='string'?gp.cover:(u.cover||''),
      music:typeof gp.music==='string'?gp.music:(u.music||''),
      profileSong:sanitizeProfileSong(gp.profileSong).song||null,
      donationCoinVisible:gp.donationCoinVisible!==undefined?!!gp.donationCoinVisible:state.memberships.some(m=>m.userId===u.id&&m.status!=='banned'&&m.donationCoinVisible!==false)||!state.memberships.some(m=>m.userId===u.id)};
    if(u.globalProfile.profileSong)u.globalProfile.music=u.globalProfile.profileSong.title;});
  state.communities.forEach(c=>Object.assign(c,{slug:c.slug||('community-'+c.id),language:c.language||'Arabic',category:c.category||'عام',rules:c.rules||'',boosts:c.boosts||0,boostEvents:c.boostEvents||[],logo:c.logo||'',cover:c.cover||c.banner||'',banner:c.banner||c.cover||'',privacy:['public','approval','closed'].includes(c.privacy)?c.privacy:'public',archived:!!c.archived,saudi:!!c.saudi||c.name==='السعودية',walletCoins:Math.max(0,Math.trunc(+c.walletCoins||0)),donationLedger:Array.isArray(c.donationLedger)?c.donationLedger.filter(x=>x&&userById(x.fromId)&&userById(x.toId)).slice(-500):[],roleBadgeColors:sanitizeRoleBadgeColors(c.roleBadgeColors)}));
  state.memberships.forEach(m=>{delete m.capsuleFont;delete m.capsuleColor;Object.assign(m,{rep:m.rep||0,checkins:m.checkins||[],localName:m.localName||'',bio:m.bio||'',title:m.title||'',music:m.music||'',note:m.note||null,bg:m.bg||'',accent:m.accent||'',frame:m.frame||'',badges:m.badges||[],tint:!!m.tint,donationCoinVisible:m.donationCoinVisible!==false,roleBadgeVisible:m.roleBadgeVisible!==false,status:m.status||'active',mutedUntil:+m.mutedUntil||0,warnings:+m.warnings||0,notifyMuted:!!m.notifyMuted,joinedAt:m.joinedAt||now()});m.wikiOrder=Array.isArray(m.wikiOrder)?[...new Set(m.wikiOrder.map(x=>+x).filter(x=>Number.isInteger(x)&&x>0))].slice(0,200):[];m.profileSong=sanitizeProfileSong(m.profileSong).song||(m.music?{source:'legacy',id:'',title:clean(m.music,160),artist:'',artwork:'',duration:0,streamUrl:'',externalUrl:''}:null);if(m.profileSong)m.music=m.profileSong.title;});
  // Community role hierarchy, scoped to each community only:
  // agent (one per community) > leaders > curators > members.
  // Legacy data had a single leader (the creator/owner): that leader
  // becomes the community agent, any other leaders stay leaders.
  state.users.forEach(u=>{u.devRoleTrials=(u.devRoleTrials&&typeof u.devRoleTrials==='object'&&!Array.isArray(u.devRoleTrials))?u.devRoleTrials:{};});
  for(const c of state.communities){
    const ms=state.memberships.filter(m=>m.communityId===c.id);
    ms.forEach(m=>{if(!['agent','leader','curator','member'].includes(m.role))m.role='member';});
    const active=ms.filter(m=>m.status!=='banned');
    let agents=active.filter(m=>m.role==='agent')
      .sort((a,b)=>((b.userId===c.ownerId)-(a.userId===c.ownerId))||(a.joinedAt-b.joinedAt));
    if(agents.length>1){agents.slice(1).forEach(m=>m.role='leader');agents=agents.slice(0,1);}
    if(agents.length){c.ownerId=agents[0].userId;continue;}
    let cand=active.find(m=>m.userId===c.ownerId)
      ||active.filter(m=>m.role==='leader').sort((a,b)=>a.joinedAt-b.joinedAt)[0]
      ||null;
    if(!cand&&(c.saudi||c.name==='السعودية')){
      const owner=state.users.find(u=>isCoinOwner(u));
      if(owner){
        cand=ms.find(m=>m.userId===owner.id)||null;
        if(!cand){cand={userId:owner.id,communityId:c.id,role:'agent',rep:0,checkins:[],status:'active',mutedUntil:0,warnings:0,notifyMuted:false,joinedAt:now()};
          state.memberships.push(cand);}
        cand.status='active';
      }
    }
    if(!cand)cand=active.slice().sort((a,b)=>a.joinedAt-b.joinedAt)[0]||null;
    if(cand){cand.role='agent';c.ownerId=cand.userId;}
  }
  state.posts.forEach(p=>{Object.assign(p,{type:p.type||'blog',options:p.options||[],correct:p.correct??-1,votes:p.votes||[],pinned:!!p.pinned,featured:!!p.featured,hidden:!!p.hidden,hideReason:p.hideReason||'',image:p.image||'',link:p.link||'',editedAt:+p.editedAt||0,
    category:POST_CATEGORIES.includes(p.category)?p.category:'',background:sanitizeBackground(p.background),coverMedia:sanitizeMedia(p.coverMedia),inlineImage:isImg(p.inlineImage)?p.inlineImage:'',
    optionImages:Array.isArray(p.optionImages)?p.optionImages:[],pollDurationDays:[1,3,7,14,30].includes(+p.pollDurationDays)?+p.pollDurationDays:7,pollEndsAt:+p.pollEndsAt||0,
    blogBlocks:sanitizeBlogBlocks(p.blogBlocks),visibility:['everyone','members','followers'].includes(p.visibility)?p.visibility:'everyone',
    expiresAt:+p.expiresAt||0,gallery:sanitizeGallery(p.gallery),keywords:sanitizeKeywords(p.keywords),infoFields:sanitizeInfoFields(p.infoFields),
    scheduledAt:+p.scheduledAt||0,publishedAt:+p.publishedAt||0,repAwarded:!!p.repAwarded});
    p.quizQuestions=sanitizeQuizQuestions(p.quizQuestions,{lenient:true}).questions;
    if(p.type==='quiz'&&!p.quizQuestions.length&&(p.options||[]).length>=2)
      p.quizQuestions=[{id:'legacy-'+p.id,text:p.title||'',image:'',options:p.options.slice(),correct:Math.max(0,Math.min(p.options.length-1,+p.correct||0))}];
    if(p.type==='poll'&&!p.pollEndsAt)p.pollEndsAt=(p.createdAt||now())+p.pollDurationDays*864e5;
  });
  state.drafts=(state.drafts||[]).filter(d=>d&&d.userId&&d.communityId).map(d=>({id:d.id,userId:d.userId,communityId:d.communityId,type:d.type||'blog',title:d.title||'',body:d.body||'',options:Array.isArray(d.options)?d.options:[],correct:+d.correct||0,image:d.image||'',link:d.link||'',
    category:POST_CATEGORIES.includes(d.category)?d.category:'',background:sanitizeBackground(d.background),coverMedia:sanitizeMedia(d.coverMedia),inlineImage:isImg(d.inlineImage)?d.inlineImage:'',
    quizQuestions:sanitizeQuizQuestions(d.quizQuestions,{lenient:true}).questions,
    optionImages:Array.isArray(d.optionImages)?d.optionImages.map(x=>isImg(x)?x:''):[],pollDurationDays:[1,3,7,14,30].includes(+d.pollDurationDays)?+d.pollDurationDays:7,
    blogBlocks:sanitizeBlogBlocks(d.blogBlocks),visibility:['everyone','members','followers'].includes(d.visibility)?d.visibility:'everyone',
    durationDays:[0,1,7,30].includes(+d.durationDays)?+d.durationDays:0,gallery:sanitizeGallery(d.gallery),keywords:sanitizeKeywords(d.keywords),
    infoFields:sanitizeInfoFields(d.infoFields),scheduledAt:+d.scheduledAt||0,
    createdAt:d.createdAt||now(),updatedAt:d.updatedAt||d.createdAt||now()}));
  const normMsg=m=>{ if(m.quoteId===undefined)m.quoteId=null; m.type=m.type||'text'; m.sticker=m.sticker||''; m.audio=m.audio||''; m.duration=+m.duration||0; m.hidden=!!m.hidden; };
  state.messages.forEach(normMsg);
  state.dms.forEach(d=>(d.messages||[]).forEach(normMsg));
  state.rooms.forEach(r=>{
    const comm=state.communities.find(c=>c.id===r.communityId);
    const leader=state.memberships.find(m=>m.communityId===r.communityId&&m.role==='agent'&&m.status!=='banned')||state.memberships.find(m=>m.communityId===r.communityId&&m.role==='leader'&&m.status!=='banned');
    Object.assign(r,{cover:r.cover||r.banner||'',banner:r.banner||r.cover||'',background:sanitizeBackground(r.background),kind:r.kind||'chat',archived:!!r.archived,
      description:r.description||'',longDescription:r.longDescription||r.description||'',announcement:r.announcement||'',
      rules:r.rules||'',creatorId:r.creatorId||null,viewOnly:!!r.viewOnly,membersCanInvite:r.membersCanInvite===undefined?true:!!r.membersCanInvite,slowMode:[0,5,10,30,60].includes(+r.slowMode)?+r.slowMode:0,fullScreenEffects:['all','featured','off'].includes(r.fullScreenEffects)?r.fullScreenEffects:'all',coHosts:Array.isArray(r.coHosts)?[...new Set(r.coHosts.map(Number).filter(Boolean))].slice(0,50):[],propsEnabled:r.propsEnabled===undefined?true:!!r.propsEnabled,mutedUsers:Array.isArray(r.mutedUsers)?[...new Set(r.mutedUsers.map(Number).filter(Boolean))]:[],hostTransferRequest:r.hostTransferRequest&&r.hostTransferRequest.userId?r.hostTransferRequest:null,
      hostId:r.hostId||r.creatorId||(comm&&comm.ownerId)||(leader&&leader.userId)||null});
  });
  state.roomPrefs.forEach(x=>{Object.assign(x,{notify:['all','mentions','mute'].includes(x.notify)?x.notify:'mentions',pinned:!!x.pinned,bubble:x.bubble||'',clearedAt:+x.clearedAt||0,clearedBeforeId:+x.clearedBeforeId||0});
    // Existing prefs predate read tracking: start caught-up so old rooms
    // do not light the Chats red dot until a genuinely new message arrives.
    if(x.lastReadId===undefined)x.lastReadId=state.messages.filter(m=>m.roomId===x.roomId).reduce((mx,m)=>Math.max(mx,m.id),0);
    x.lastReadId=+x.lastReadId||0;
    if(x.joined===undefined){const room=state.rooms.find(r=>r.id===x.roomId);
      x.joined=!!x.pinned||!!(room&&room.hostId===x.userId)||state.messages.some(m=>m.roomId===x.roomId&&m.authorId===x.userId);}
    x.joined=!!x.joined;if(!x.joined)x.pinned=false;x.joinedAt=+x.joinedAt||0;});
  // Legacy members may have sent in a room (or host it) without any
  // roomPrefs row at all; the loop above cannot migrate a missing row.
  // Create joined prefs for them so My Chats includes those rooms. An
  // existing joined:false row is an explicit leave and is never revived.
  const legacyJoined=new Map();
  state.rooms.forEach(r=>{if(r.hostId)legacyJoined.set(r.hostId+':'+r.id,{userId:r.hostId,roomId:r.id,at:r.createdAt||0});});
  state.messages.forEach(m=>{if(m.roomId&&m.authorId)legacyJoined.set(m.authorId+':'+m.roomId,{userId:m.authorId,roomId:m.roomId,at:m.createdAt||0});});
  legacyJoined.forEach(({userId,roomId,at})=>{
    if(state.roomPrefs.some(x=>x.userId===userId&&x.roomId===roomId))return;
    state.roomPrefs.push({userId,roomId,notify:'mentions',pinned:false,joined:true,joinedAt:at||now(),bubble:'',clearedAt:0,clearedBeforeId:0,
      lastReadId:state.messages.filter(m=>m.roomId===roomId).reduce((mx,m)=>Math.max(mx,m.id),0)});
  });
  state.live.forEach(l=>{l.roomId=+l.roomId||null;l.askToTalk=l.askToTalk===undefined?true:!!l.askToTalk;l.participants=l.participants||[];l.messages=l.messages||[];l.signals=l.signals||[];});
  state.messages.forEach(m=>{m.clearedAll=!!m.clearedAll;});
  state.likes.forEach(l=>{if(!l.createdAt)l.createdAt=(state.posts.find(p=>p.id===l.postId)||{}).createdAt||now();});
  state.reports.forEach(r=>{r.communityId=r.communityId||null;r.status=r.status||'open';});
  state.gameQueues.forEach(q=>{q.communityId=q.communityId||null;q.status=q.status||'waiting';q.expiresAt=+q.expiresAt||now();});
  state.gameInvites.forEach(i=>{i.communityId=i.communityId||null;i.status=i.status||'pending';i.requiresJoin=!!i.requiresJoin;i.expiresAt=+i.expiresAt||now();i.chat=Array.isArray(i.chat)?i.chat:[];i.chatRead=i.chatRead||{};});
  state.gameMatches.forEach(m=>{m.communityId=m.communityId||null;m.status=m.status||'active';m.state=m.state||{};m.moves=+m.moves||0;m.lastSeen=m.lastSeen||{};m.rematch=m.rematch||{};m.chat=Array.isArray(m.chat)?m.chat:[];m.chatRead=m.chatRead||{};m.version=+m.version||1;m.moveIds=m.moveIds||{};});
  state.coinLedger=(Array.isArray(state.coinLedger)?state.coinLedger:[])
    .filter(x=>x&&userById(x.userId)&&Number.isFinite(+x.amount)&&+x.amount!==0)
    .map(x=>({id:+x.id||nextId('coinLedger'),userId:x.userId,amount:Math.trunc(+x.amount),balanceAfter:+x.balanceAfter||0,
      type:clean(x.type,40)||'adjustment',title:clean(x.title,80)||'حركة عملات',description:clean(x.description,160),
      communityId:x.communityId||null,counterpartyId:x.counterpartyId||null,gift:!!x.gift,createdAt:+x.createdAt||now()}))
    .filter(x=>now()-x.createdAt<365*864e5).slice(-10000);
  const followMap=new Map();
  for(const f of (Array.isArray(state.follows)?state.follows:[])){
    const fromId=+f.fromId,toId=+f.toId;
    if(!fromId||!toId||fromId===toId||!userById(fromId)||!userById(toId))continue;
    const key=fromId+':'+toId,prev=followMap.get(key),createdAt=+f.createdAt||0;
    if(!prev||createdAt>prev.createdAt)followMap.set(key,{fromId,toId,createdAt:createdAt||now()});
  }
  state.follows=[...followMap.values()];
  cleanupGames();
}
function ensureRooms(c){
  const want=[['الدردشة الرسمية','الدردشة الرئيسية للمجتمع','chat'],['الإعلانات الإدارية','إعلانات إدارة المجتمع','admin'],['الدعم الفني','تواصل مع إدارة المجتمع','support']];
  for(const [name,description,kind] of want)
    if(!state.rooms.some(r=>r.communityId===c.id&&r.kind===kind))
      state.rooms.push({id:++state.seq.room,communityId:c.id,name,description,longDescription:description,announcement:'',rules:'',kind,cover:'',banner:'',background:'',hostId:c.ownerId||null,creatorId:c.ownerId||null,archived:false,createdAt:now()});
}
function seed(){
  let c = state.communities.find(x=>x.name==='السعودية');
  if(!c){
    c={id:++state.seq.community,name:'السعودية',slug:'saudi-arabia',tagline:'مجتمع السعوديين في Saudimino',
      description:'أهلًا وسهلًا بالجميع في مجتمع السعودية الأكبر',color:'#5b1220',icon:'🌴',ownerId:null,
      language:'Arabic',category:'ثقافة',rules:'احترام جميع الأعضاء، ممنوع الإساءة أو السبام.',boosts:0,boostEvents:[],logo:'',cover:'',banner:'',privacy:'public',archived:false,saudi:true,createdAt:now()};
    state.communities.push(c); console.log('Seeded community: السعودية');
  }
  c.saudi=true; c.slug=c.slug||'saudi-arabia'; c.logo=c.logo||''; c.cover=c.cover||c.banner||''; c.banner=c.banner||c.cover||'';
  state.communities.forEach(ensureRooms);
}
async function initStore(){
  if(DATABASE_URL){
    const {Pool}=require('pg');
    pool=new Pool({connectionString:DATABASE_URL,ssl:{rejectUnauthorized:false}});
    await pool.query('CREATE TABLE IF NOT EXISTS app_state (id INT PRIMARY KEY, data JSONB NOT NULL)');
    const r=await pool.query('SELECT data FROM app_state WHERE id=1');
    if(r.rows.length) state=Object.assign(emptyState(),r.rows[0].data);
    else await pool.query('INSERT INTO app_state (id,data) VALUES (1,$1)',[JSON.stringify(state)]);
    console.log('Store: PostgreSQL (Neon)');
  }else{
    if(fs.existsSync(DATA_FILE)){ try{ state=Object.assign(emptyState(),JSON.parse(fs.readFileSync(DATA_FILE,'utf8'))); }catch(e){} }
    console.log('Store: local data.json (set DATABASE_URL for production)');
  }
  normalize(); seed(); applyExistingMembersCoinGrant(); applyOwnerCheckinReset(); publishDuePosts(); save();
  setInterval(()=>{try{publishDuePosts();}catch(e){}},30000).unref();
}
function save(){
  clearTimeout(saveTimer);
  saveTimer=setTimeout(async()=>{
    try{ if(pool) await pool.query('UPDATE app_state SET data=$1 WHERE id=1',[JSON.stringify(state)]);
      else fs.writeFileSync(DATA_FILE,JSON.stringify(state));
    }catch(e){ console.error('save failed:',e.message); }
  },150);
}

// ---------- helpers ----------
const nextId=k=>++state.seq[k];
const clean=(v,max)=>String(v==null?'':v).trim().slice(0,max);
const isColor=v=>/^#[0-9a-f]{6}$/i.test(v||'');
const DEFAULT_ROLE_BADGE_COLORS={agent:'#d97706',leader:'#7c3aed',curator:'#0284c7'};
const sanitizeRoleBadgeColors=v=>({agent:isColor(v&&v.agent)?v.agent.toLowerCase():DEFAULT_ROLE_BADGE_COLORS.agent,leader:isColor(v&&v.leader)?v.leader.toLowerCase():DEFAULT_ROLE_BADGE_COLORS.leader,curator:isColor(v&&v.curator)?v.curator.toLowerCase():DEFAULT_ROLE_BADGE_COLORS.curator});
const roleBadgeColorsOf=c=>sanitizeRoleBadgeColors(c&&c.roleBadgeColors);
const isImg=v=>typeof v==='string' && (v===''||/^data:image\/(png|jpeg|webp);base64,/.test(v)) && v.length<900000;
const AUDIO_DATA_RE=/^data:audio\/(mpeg|mp3|wav|x-wav|ogg|mp4|x-m4a|aac|webm);base64,([A-Za-z0-9+/=]+)$/;
const MAX_PROFILE_AUDIO_BYTES=1250000;
function safeHttpsUrl(v,max=600){const x=clean(v,max);try{const u=new URL(x);return u.protocol==='https:'?u.toString():'';}catch(e){return '';}}
function sanitizeProfileSong(input){
  if(input===null||input===undefined||input==='')return {song:null};
  if(!input||typeof input!=='object'||Array.isArray(input))return {error:'بيانات الأغنية غير صالحة'};
  const source=clean(input.source,20),title=clean(input.title,160),artist=clean(input.artist,120);
  const duration=Math.max(0,Math.min(86400,Math.round(+input.duration||0)));
  const artwork=safeHttpsUrl(input.artwork);
  if(!title)return {error:'اسم الأغنية مطلوب'};
  if(source==='audius'){
    const id=clean(input.id,60);
    if(!/^[A-Za-z0-9_-]{3,60}$/.test(id))return {error:'معرّف أغنية Audius غير صحيح'};
    return {song:{source,id,title,artist,artwork,duration,
      streamUrl:'https://api.audius.co/v1/tracks/'+encodeURIComponent(id)+'/stream?app_name=Saudimino',
      externalUrl:safeHttpsUrl(input.externalUrl)||'https://audius.co'}};
  }
  if(source==='spotify'){
    const id=clean(input.id,40);
    if(!/^[A-Za-z0-9]{22}$/.test(id))return {error:'رابط أغنية Spotify غير صحيح'};
    return {song:{source,id,title,artist,artwork,duration,streamUrl:'',
      externalUrl:'https://open.spotify.com/track/'+id,
      embedUrl:'https://open.spotify.com/embed/track/'+id+'?utm_source=generator&theme=0'}};
  }
  if(source==='upload'){
    const audio=String(input.audioData||input.streamUrl||'');
    const m=audio.match(AUDIO_DATA_RE);
    if(!m)return {error:'اختر ملفًا صوتيًا صحيحًا (MP3 أو WAV أو OGG أو M4A أو AAC أو WebM)'};
    const bytes=Math.floor(m[2].length*3/4);
    if(bytes>MAX_PROFILE_AUDIO_BYTES)return {error:'الملف الصوتي كبير — الحد الأقصى 1.25MB'};
    return {song:{source,id:'upload',title,artist,artwork:'',duration,streamUrl:audio,externalUrl:'',mime:'audio/'+m[1],size:bytes}};
  }
  if(source==='legacy')return {song:{source,id:'',title,artist,artwork:'',duration:0,streamUrl:'',externalUrl:''}};
  return {error:'مصدر الأغنية غير مدعوم'};
}
function fetchJson(url,headers={}){
  return new Promise((resolve,reject)=>{
    const req=https.get(url,{headers:{Accept:'application/json','User-Agent':'Saudimino/1.0',...headers}},r=>{
      let d='';r.setEncoding('utf8');
      r.on('data',c=>{d+=c;if(d.length>2e6)req.destroy(new Error('response too large'));});
      r.on('end',()=>{let j=null;try{j=JSON.parse(d);}catch(e){}
        if(r.statusCode<200||r.statusCode>=300)return reject(Object.assign(new Error('upstream '+r.statusCode),{status:r.statusCode,data:j}));
        resolve(j);});
    });
    req.setTimeout(10000,()=>req.destroy(new Error('timeout')));
    req.on('error',reject);
  });
}
const normalizeUsername=v=>'@'+String(v||'').trim().replace(/^@+/,'').toLowerCase();
const validUsername=v=>/^@[a-z0-9_]{3,24}$/.test(v);
function hashPass(p,s){return crypto.scryptSync(p,s,64).toString('hex');}
function tokenHash(t){return crypto.createHash('sha256').update(t).digest('hex');}
const userById=id=>state.users.find(u=>u.id===id);

// ---------- Google sign-in: ID token verification ----------
// Full verification with no external dependency: RS256 signature against
// Google's published JWKS keys (cached per Cache-Control), plus iss, aud,
// exp/iat and email_verified claim checks. Any failure rejects the token.
let googleCertsCache={keys:null,expiresAt:0,lastForceRefreshAt:0};
function fetchGoogleCerts(force=false){
  const t=now();
  if(!force&&googleCertsCache.keys&&googleCertsCache.expiresAt>t)
    return Promise.resolve(googleCertsCache.keys);
  if(force&&googleCertsCache.keys&&t-googleCertsCache.lastForceRefreshAt<60000)
    return Promise.resolve(googleCertsCache.keys); // unknown-kid flood guard
  if(force)googleCertsCache.lastForceRefreshAt=t;
  return new Promise((resolve,reject)=>{
    const req=https.get(GOOGLE_JWKS_URL,{headers:{Accept:'application/json','User-Agent':'Saudimino/1.0'}},r=>{
      let d='';r.setEncoding('utf8');
      r.on('data',c=>{d+=c;if(d.length>1e6)req.destroy(new Error('response too large'));});
      r.on('end',()=>{
        if(r.statusCode<200||r.statusCode>=300)
          return reject(Object.assign(new Error('google certs '+r.statusCode),{upstream:true}));
        let j=null;try{j=JSON.parse(d);}catch(e){}
        const keys=new Map();
        for(const k of (j&&Array.isArray(j.keys)?j.keys:[]))
          if(k&&k.kid&&k.kty==='RSA')keys.set(String(k.kid),k);
        if(!keys.size)return reject(Object.assign(new Error('google certs empty'),{upstream:true}));
        const m=String(r.headers['cache-control']||'').match(/max-age=(\d+)/);
        const maxAgeSec=m?Math.max(60,Math.min(86400,+m[1])):3600;
        googleCertsCache={keys,expiresAt:now()+maxAgeSec*1000,lastForceRefreshAt:googleCertsCache.lastForceRefreshAt};
        resolve(keys);
      });
    });
    req.setTimeout(5000,()=>req.destroy(new Error('timeout')));
    req.on('error',e=>reject(Object.assign(e,{upstream:true})));
  });
}
function googleAuthError(message,status=401){return Object.assign(new Error(message),{status});}
async function verifyGoogleIdToken(token){
  const invalid=()=>googleAuthError('تعذر التحقق من حساب Google — جرّب مرة ثانية');
  if(typeof token!=='string'||token.length<20||token.length>10000)throw invalid();
  const parts=token.split('.');
  if(parts.length!==3)throw invalid();
  let header,payload;
  try{
    header=JSON.parse(Buffer.from(parts[0],'base64url').toString('utf8'));
    payload=JSON.parse(Buffer.from(parts[1],'base64url').toString('utf8'));
  }catch(e){throw invalid();}
  if(!header||header.alg!=='RS256'||typeof header.kid!=='string'||!header.kid)throw invalid();
  if(!payload||typeof payload!=='object')throw invalid();
  const nowSec=Math.floor(now()/1000);
  if(!['accounts.google.com','https://accounts.google.com'].includes(payload.iss))throw invalid();
  if(payload.aud!==GOOGLE_CLIENT_ID)throw invalid();
  if(!Number.isFinite(+payload.exp)||+payload.exp<=nowSec-60)throw invalid();
  if(payload.iat!==undefined&&(!Number.isFinite(+payload.iat)||+payload.iat>nowSec+300))throw invalid();
  if(payload.nbf!==undefined&&(!Number.isFinite(+payload.nbf)||+payload.nbf>nowSec+60))throw invalid();
  const sub=clean(payload.sub,255);
  const email=clean(payload.email,120).toLowerCase();
  if(!sub||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw invalid();
  if(!(payload.email_verified===true||payload.email_verified==='true'))
    throw googleAuthError('إيميل حساب Google غير موثق');
  let keys;
  try{keys=await fetchGoogleCerts();}
  catch(e){throw googleAuthError('تعذر الاتصال بـGoogle للتحقق — جرّب مرة ثانية بعد شوي',502);}
  let jwk=keys.get(header.kid);
  if(!jwk){
    try{keys=await fetchGoogleCerts(true);}catch(e){}
    jwk=keys.get(header.kid);
  }
  if(!jwk)throw invalid();
  let ok=false;
  try{
    const key=crypto.createPublicKey({key:jwk,format:'jwk'});
    ok=crypto.verify('RSA-SHA256',Buffer.from(parts[0]+'.'+parts[1]),
      {key,padding:crypto.constants.RSA_PKCS1_PADDING},
      Buffer.from(parts[2],'base64url'));
  }catch(e){ok=false;}
  if(!ok)throw invalid();
  return {sub,email,name:clean(payload.name,40),picture:safeGooglePicture(payload.picture)};
}
function safeGooglePicture(v){
  const x=safeHttpsUrl(v,600);
  if(!x||/[()'\"\\]/.test(x))return '';
  try{
    const u=new URL(x);
    if(u.username||u.password)return '';
    if(u.hostname!=='googleusercontent.com'&&!u.hostname.endsWith('.googleusercontent.com'))return '';
    return u.toString();
  }catch(e){return '';}
}
function uniqueUsernameFromEmail(email){
  let base=email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]+/g,'_').replace(/^_+|_+$/g,'');
  if(base.length<3)base=(base+'user').slice(0,20);
  base=base.slice(0,20);
  let candidate='@'+base;
  for(let n=2;state.users.some(u=>normalizeUsername(u.username)===candidate);n++){
    const suffix=String(n);
    candidate='@'+base.slice(0,24-suffix.length)+suffix;
  }
  return candidate;
}
// Resolve a verified Google identity to an account: same googleSub first,
// then link by verified email, else create. Maintenance and site bans are
// enforced before any creation/linking mutation.
function googleSignIn(claims,opts={}){
  const maintenanceOn=!!(state.site&&state.site.maintenance&&state.site.maintenance.enabled);
  let user=state.users.find(u=>u.googleSub&&u.googleSub===claims.sub)||null;
  const byEmail=state.users.find(u=>String(u.email||'').toLowerCase()===claims.email)||null;
  if(!user&&byEmail&&byEmail.googleSub&&byEmail.googleSub!==claims.sub)
    throw googleAuthError('هذا الإيميل مرتبط بحساب Google آخر',409);
  const existing=user||byEmail;
  if(existing&&(existing.banned||existing.suspended))
    throw googleAuthError('هذا الحساب محظور من الموقع',403);
  if(maintenanceOn&&!isCoinOwner(existing))
    throw Object.assign(googleAuthError('الموقع في صيانة مؤقتة',503),{maintenance:true});
  let created=false,linked=false;
  if(user){
    // Google email changed: follow it only if no other account owns it.
    if(user.email!==claims.email&&!byEmail)user.email=claims.email;
    if(!user.avatar&&claims.picture)user.avatar=claims.picture;
  }else if(byEmail){
    user=byEmail;user.googleSub=claims.sub;user.googleLinkedAt=now();
    if(!user.signupMethod)user.signupMethod='email';
    linked=true;
    if(!user.avatar&&claims.picture)user.avatar=claims.picture;
  }else{
    const name=claims.name.length>=2?claims.name:claims.email.split('@')[0];
    user={id:nextId('user'),name,username:uniqueUsernameFromEmail(claims.email),
      email:claims.email,googleSub:claims.sub,signupMethod:'google',googleLinkedAt:now(),lastLoginAt:now(),salt:null,passHash:null,
      bio:'',color:'#7c5cff',accent:'#7c5cff',avatar:claims.picture||'',cover:'',bg:'',
      note:{text:'',color:'#ffffff'},frame:'',nameStyle:'',bubble:'',effect:'',plusUntil:0,
      coins:0,supporterPoints:0,owned:[],title:'',music:'',visibility:'visible',
      language:(opts.language==='en'||opts.language==='ar')?opts.language:'ar',
      badges:[],gallery:[],tint:false,activity:[],activityTotals:{},dailyClaim:'',
      lastSeen:now(),lastActivityAt:0,lastHeartbeatAt:0,heartbeatSession:'',
      activityRemainderMs:0,heartbeatCommunityId:null,createdAt:now()};
    state.users.push(user);created=true;
    changeCoins(user,100,{type:'welcome',title:'عملات ترحيبية',description:'رصيد بداية حسابك في Saudimino'});
  }
  if(!created&&opts.languageChosen&&(opts.language==='en'||opts.language==='ar'))
    user.language=opts.language;
  touch(user,null);save();
  return {user,created,linked};
}
const memberOf=(uid,cid)=>state.memberships.find(m=>m.userId===uid&&m.communityId===cid);
const hasBlocked=(a,b)=>state.blocks.some(x=>x.fromId===a&&x.toId===b);
const eitherBlocked=(a,b)=>!!a&&!!b&&(hasBlocked(a,b)||hasBlocked(b,a));
const roleOf=(uid,cid)=>{const m=memberOf(uid,cid);return m&&m.status!=='banned'?m.role:null;};
const ROLE_RANK={member:0,curator:1,leader:2,agent:3};
const roleRank=r=>ROLE_RANK[r]??0;
const isAgent=(uid,cid)=>roleOf(uid,cid)==='agent';
// isLeader means leader-or-agent: every leader power also belongs to the
// community agent. Exact-role checks use roleOf()/isAgent() directly.
const isLeader=(uid,cid)=>['agent','leader'].includes(roleOf(uid,cid));
const isMod=(uid,cid)=>['agent','leader','curator'].includes(roleOf(uid,cid));
const isMuted=m=>!!m&&(+m.mutedUntil||0)>now();
// Donation coin visibility is per community membership (default shown).
// The global profile shows the coin only if it is enabled in at least
// one of the member's active (non-banned) memberships.
const donationCoinVisibleIn=(uid,cid)=>{const m=memberOf(uid,cid);return !!m&&m.status!=='banned'&&m.donationCoinVisible!==false;};
const donationCoinVisibleGlobal=uid=>{const u=userById(uid);return !!u&&(!u.globalProfile||u.globalProfile.donationCoinVisible!==false);};
function activeMember(uid,cid,forContent=false){
  const m=memberOf(uid,cid);
  if(!m||m.status==='banned')return null;
  if(forContent&&isMuted(m))return null;
  return m;
}
function logAudit(communityId,actorId,action,targetType,targetId,reason='',meta={}){
  state.auditLog.push({id:nextId('audit'),communityId,actorId,action,targetType,targetId,reason:clean(reason,300),meta,createdAt:now()});
  state.auditLog=state.auditLog.slice(-2000);
}
function supporterInfo(u){
  const points=Math.max(0,+u.supporterPoints||0);
  let current={level:0,points:0,bonus:0};
  for(const l of SUPPORTER_LEVELS)if(points>=l.points)current=l;
  const next=SUPPORTER_LEVELS.find(l=>points<l.points)||null;
  return {points,level:current.level,bonusPercent:current.bonus,nextLevel:next?next.level:null,
    nextPoints:next?next.points:null,nextBonusPercent:next?next.bonus:null,
    pointsToNext:next?next.points-points:0,
    progress:next?Math.min(100,Math.round((points-current.points)/Math.max(1,next.points-current.points)*100)):100};
}
function changeCoins(user,amount,opts={}){
  amount=Math.trunc(+amount||0);
  if(!user||!amount)return null;
  user.coins=(+user.coins||0)+amount;
  if(amount<0&&opts.supporter!==false)user.supporterPoints=(+user.supporterPoints||0)+Math.max(1,Math.floor(Math.abs(amount)/10));
  const entry={id:nextId('coinLedger'),userId:user.id,amount,balanceAfter:user.coins,
    type:clean(opts.type,40)||'adjustment',title:clean(opts.title,80)||'حركة عملات',
    description:clean(opts.description,160),communityId:opts.communityId||null,
    counterpartyId:opts.counterpartyId||null,gift:!!opts.gift,createdAt:now()};
  state.coinLedger.push(entry);
  state.coinLedger=state.coinLedger.filter(x=>now()-x.createdAt<365*864e5).slice(-10000);
  return entry;
}
function applyExistingMembersCoinGrant(){
  state.grants=(state.grants&&typeof state.grants==='object'&&!Array.isArray(state.grants))?state.grants:{};
  if(state.grants.coins1000ExistingMembersAt)return 0;
  // Mark first, then credit every account that exists at this first boot.
  // The flag, balances, ledger and notifications persist in the same save,
  // so restarts/redeploys cannot repeat it and later signups never receive it.
  state.grants.coins1000ExistingMembersAt=now();
  let count=0;
  for(const user of state.users){
    changeCoins(user,1000,{type:'grant-1000-existing',title:'منحة 1000 عملة',
      description:'منحة لمرة واحدة للأعضاء الموجودين في Saudimino'});
    notify(user.id,'coins','وصلك منحة 1000 عملة — تلقاها في محفظتك وسجل History','wallet',null);
    count++;
  }
  if(count)console.log('Granted 1000 coins to '+count+' existing members');
  return count;
}
function resetCheckinToday(user,membership){
  const today=dayStr();
  if(!user||!membership||!(membership.checkins||[]).includes(today))return false;
  membership.checkins=(membership.checkins||[]).filter(d=>d!==today);
  // Reverse today's check-in REP for this community only. The reversal
  // entry lets a fresh check-in today earn the points again (awardRep
  // nets reversals against its dedupe and daily cap). The streak needs
  // no stored fix: streakOf() derives it from the remaining days, so
  // yesterday's chain stays intact until the member checks in again.
  const sourceKey='checkin:'+today;
  const awarded=state.repLedger
    .filter(e=>e.userId===user.id&&e.communityId===membership.communityId&&e.sourceKey===sourceKey&&e.points>0)
    .reduce((sum,e)=>sum+e.points,0);
  const alreadyReversed=state.repLedger
    .filter(e=>e.userId===user.id&&e.communityId===membership.communityId&&e.sourceKey===sourceKey+':reversed'&&e.points<0)
    .reduce((sum,e)=>sum-e.points,0);
  const repToReverse=Math.max(0,(awarded||5)-alreadyReversed);
  if(repToReverse)awardRep(user.id,membership.communityId,-repToReverse,'checkin',sourceKey+':reversed',{bypassCap:true});
  // Reverse the 10-coin reward with its own ledger entry. Done manually
  // (not via changeCoins) so the reversal earns no Supporter points.
  const comm=state.communities.find(c=>c.id===membership.communityId);
  user.coins=(+user.coins||0)-10;
  state.coinLedger.push({id:nextId('coinLedger'),userId:user.id,amount:-10,balanceAfter:user.coins,
    type:'checkin-reset',title:'إعادة تعيين تسجيل الحضور',
    description:comm?comm.name:'',communityId:membership.communityId,counterpartyId:null,gift:false,createdAt:now()});
  state.coinLedger=state.coinLedger.filter(x=>now()-x.createdAt<365*864e5).slice(-10000);
  return true;
}
function applyOwnerCheckinReset(){
  state.grants=(state.grants&&typeof state.grants==='object'&&!Array.isArray(state.grants))?state.grants:{};
  if(state.grants.ownerCheckinResetAt)return 0;
  // One-time reset of today's check-in for the site owner's account only,
  // so the check-in button (and its animation) can be tried again today.
  // The flag is marked on this first boot whether or not a reset was
  // needed, and persists in the same save, so restarts/redeploys cannot
  // repeat it. No other account, earlier day, grant or balance is touched.
  state.grants.ownerCheckinResetAt=now();
  const owner=state.users.find(u=>isCoinOwner(u));
  if(!owner)return 0;
  const today=dayStr();
  const mine=state.memberships.filter(m=>m.userId===owner.id&&(m.checkins||[]).includes(today));
  mine.forEach(m=>resetCheckinToday(owner,m));
  if(mine.length)console.log('Reset today check-in for the owner account in '+mine.length+' communities');
  return mine.length;
}
function siteStatusView(){
  const site=state.site||{};
  return {announcement:(site.announcement&&site.announcement.text)||'',
    maintenance:{enabled:!!(site.maintenance&&site.maintenance.enabled),
      message:(site.maintenance&&site.maintenance.message)||''}};
}
function developerData(me){
  const accounts=state.users.slice()
    .sort((a,b)=>((+b.createdAt||0)-(+a.createdAt||0))||(b.id-a.id))
    .map(u=>({id:u.id,name:u.name,username:u.username,email:u.email||'',avatar:u.avatar||'',
      color:u.color,accent:u.accent,isMe:u.id===me.id,
      signupMethod:u.signupMethod||'',googleLinked:!!u.googleSub,
      googleLinkedAt:+u.googleLinkedAt||0,createdAt:+u.createdAt||0,lastLoginAt:+u.lastLoginAt||0}));
  return {coins:me.coins,site:siteStatusView(),accounts,
    accountCounts:{all:accounts.length,
      google:accounts.filter(a=>a.signupMethod==='google'||a.googleLinked).length,
      email:accounts.filter(a=>a.signupMethod==='email').length},
    communities:state.communities.map(c=>({id:c.id,name:c.name,archived:!!c.archived})),
    users:state.users.slice().sort((a,b)=>a.name.localeCompare(b.name,'ar')).map(u=>({
      id:u.id,name:u.name,username:u.username,avatar:u.avatar||'',color:u.color,accent:u.accent,
      isMe:u.id===me.id,
      memberships:state.memberships.filter(m=>m.userId===u.id&&m.status!=='banned').map(m=>({
        communityId:m.communityId,
        communityName:(state.communities.find(c=>c.id===m.communityId)||{}).name||'',
        role:m.role,checkedToday:(m.checkins||[]).includes(dayStr()),streak:streakOf(m)}))})),
    roleTrial:{memberships:state.memberships.filter(m=>m.userId===me.id&&m.status!=='banned').map(m=>({
        communityId:m.communityId,communityName:(state.communities.find(c=>c.id===m.communityId)||{}).name||'',
        role:m.role,originalRole:(me.devRoleTrials&&me.devRoleTrials[m.communityId]&&me.devRoleTrials[m.communityId].originalRole)||null,
        trial:!!(me.devRoleTrials&&me.devRoleTrials[m.communityId])}))}};
}
function coinTxView(x,meId){
  const other=x.counterpartyId?userById(x.counterpartyId):null;
  const comm=x.communityId?state.communities.find(c=>c.id===x.communityId):null;
  return {...x,counterparty:other?publicUser(other,meId):null,communityName:comm?comm.name:''};
}
function walletData(me){
  const today=dayStr();
  const mine=state.coinLedger.filter(x=>x.userId===me.id).sort((a,b)=>b.createdAt-a.createdAt);
  const todayTx=mine.filter(x=>dayStr(x.createdAt)===today);
  const joined=state.memberships.filter(m=>m.userId===me.id&&m.status!=='banned');
  const checkedToday=joined.filter(m=>(m.checkins||[]).includes(today)).length;
  const candidateIds=[...new Set([...state.follows.filter(f=>f.toId===me.id).map(f=>f.fromId),
    ...state.follows.filter(f=>f.fromId===me.id).map(f=>f.toId)])].filter(id=>id!==me.id&&!eitherBlocked(me.id,id));
  return {coins:me.coins,...(isCoinOwner(me)?{canMintCoins:true}:{}),plus:isPlus(me),plusUntil:+me.plusUntil||0,plusPlan:PLUS_PLAN,packs:COIN_PACKS,
    supporter:supporterInfo(me),paymentEnabled:false,
    earn:{dailyClaimed:me.dailyClaim===today,dailyAmount:isPlus(me)?100:50,
      checkinDone:checkedToday,checkinTotal:joined.length,checkinCoins:checkedToday*10,
      gameCoinsToday:todayTx.filter(x=>['game-match','game-reward'].includes(x.type)).reduce((sum,x)=>sum+Math.max(0,x.amount),0)},
    history:mine.slice(0,200).map(x=>coinTxView(x,me.id)),
    gifts:mine.filter(x=>x.gift).slice(0,100).map(x=>coinTxView(x,me.id)),
    giftCandidates:candidateIds.map(id=>publicUser(userById(id),me.id)).filter(Boolean).slice(0,80)};
}
function parseMessage(body,me){
  const type=['text','sticker','audio','image'].includes(body.type)?body.type:'text';
  if(type==='sticker'){
    const st=STICKERS.find(x=>x.id===body.sticker);
    if(!st) return {error:'ملصق غير معروف'};
    if(st.price>0&&!(me&&me.owned&&me.owned.includes(st.packId)))return {error:'هذه الحزمة غير مملوكة، اشترها من لوحة الملصقات بالعملات'};
    return {type,body:st.label,sticker:st.id,audio:'',image:'',duration:0};
  }
  if(type==='audio'){
    const audio=String(body.audio||'');
    const m=audio.match(/^data:audio\/(webm|ogg|mp4|mpeg|wav)(;codecs=[a-z0-9._-]+)?;base64,([A-Za-z0-9+/=]+)$/i);
    const duration=Math.round(+body.duration||0);
    if(!m) return {error:'صيغة الصوت غير مدعومة'};
    if(audio.length>700000) return {error:'الرسالة الصوتية كبيرة، الحد تقريبًا 512KB'};
    let bytes=0; try{bytes=Buffer.from(m[3],'base64').length;}catch(e){}
    if(!bytes||bytes>512*1024) return {error:'الرسالة الصوتية كبيرة أو تالفة'};
    if(duration<1||duration>60) return {error:'مدة الرسالة الصوتية لازم تكون بين ثانية و60 ثانية'};
    return {type,body:'رسالة صوتية',sticker:'',audio,image:'',duration};
  }
  if(type==='image'){
    const image=String(body.image||'');
    if(!image||!isImg(image)) return {error:'الصورة غير صالحة أو كبيرة جدًا'};
    return {type,body:'صورة',sticker:'',audio:'',image,duration:0};
  }
  const text=clean(body.body,1000);
  if(!text) return {error:'اكتب رسالة'};
  return {type,body:text,sticker:'',audio:'',image:'',duration:0};
}
function streakOf(m){
  const days=new Set(m.checkins||[]); let s=0; let d=new Date(dayStr()+'T00:00:00Z');
  if(!days.has(dayStr())) d=new Date(d-864e5);
  while(days.has(d.toISOString().slice(0,10))){s++;d=new Date(d-864e5);}
  return s;
}
function minutesIn(u,ms,communityId){
  const from=now()-ms;
  return (u.activity||[]).filter(a=>a.t>=from&&(!communityId||a.communityId===communityId)).reduce((s,a)=>s+(a.minutes||1),0);
}
function quizPoints(uid,cid){
  let pts=0,count=0;
  state.posts.filter(p=>p.type==='quiz'&&(!cid||p.communityId===cid)).forEach(p=>{
    const v=(p.votes||[]).find(v=>v.userId===uid); if(v){pts+=v.points||0;count++;}
  });
  return {points:pts,count};
}
function decayWeight(t,halfLifeHours=72){const age=Math.max(0,now()-t)/3600e3;return Math.pow(.5,age/halfLifeHours);}
function communityActivity(c){
  const cid=c.id, since=now()-7*864e5, actors=new Set(); let score=0;
  const add=(t,uid,w)=>{if(t>=since){score+=w*decayWeight(t,72);if(uid)actors.add(uid);}};
  const members=state.memberships.filter(m=>m.communityId===cid&&m.status!=='banned');
  score+=Math.log2(members.length+1)*8;
  score+=members.filter(m=>{const u=userById(m.userId);return u&&u.visibility!=='invisible'&&isRecentlyOnline(u);}).length*4;
  state.posts.filter(p=>p.communityId===cid&&!p.hidden).forEach(p=>add(p.createdAt,p.authorId,6));
  state.comments.filter(cm=>{const p=state.posts.find(x=>x.id===cm.postId);return p&&p.communityId===cid;}).forEach(cm=>add(cm.createdAt,cm.authorId,2));
  state.likes.filter(l=>{const p=state.posts.find(x=>x.id===l.postId);return p&&p.communityId===cid;}).forEach(l=>add(l.createdAt,l.userId,1));
  state.messages.filter(m=>{const r=state.rooms.find(x=>x.id===m.roomId);return r&&r.communityId===cid&&!m.hidden;}).forEach(m=>add(m.createdAt,m.authorId,.7));
  members.forEach(m=>(m.checkins||[]).forEach(d=>add(new Date(d+'T12:00:00Z').getTime(),m.userId,2)));
  state.live.filter(l=>l.communityId===cid).forEach(l=>add(l.createdAt,l.hostId,8));
  (c.boostEvents||[]).forEach(t=>{if(t>=since)score+=Math.min(10,3*decayWeight(t,48));});
  score+=Math.min(40,actors.size*4); // diversity: one person cannot carry a community
  const recentPosts7=state.posts.filter(p=>p.communityId===cid&&!p.hidden&&p.createdAt>=since).length;
  const recentMessages7=state.messages.filter(m=>{const r=state.rooms.find(x=>x.id===m.roomId);return r&&r.communityId===cid&&!m.hidden&&m.createdAt>=since;}).length;
  const recentCheckins7=members.reduce((sum,m)=>sum+(m.checkins||[]).filter(d=>new Date(d+'T12:00:00Z').getTime()>=since).length,0);
  // activityScore is an internal ranking signal only and is not exposed in community views.
  // A member's reputation (REP) is the member-level score.
  return {activityScore:Math.round(score*10)/10,uniqueActive7:actors.size,recentPosts7,recentMessages7,recentCheckins7};
}
function postEngagement(p){
  const likes=state.likes.filter(l=>l.postId===p.id);
  const comments=state.comments.filter(c=>c.postId===p.id);
  const recentLikes=likes.filter(l=>now()-l.createdAt<864e5).length;
  const recentComments=comments.filter(c=>now()-c.createdAt<864e5).length;
  const base=1+likes.length*3+comments.length*4+(p.votes||[]).length*2+(p.featured?8:0)+(p.pinned?4:0);
  const velocity=recentLikes*2+recentComments*3;
  return Math.round((base*decayWeight(p.createdAt,48)+velocity)*10)/10;
}
// Presence privacy: only the account owner may see their visibility setting,
// raw last-seen time, or that they are online while Invisible. Everyone else
// receives online=true only for a Visible user who is currently online.
const isRecentlyOnline=u=>!!u&&now()-(u.lastSeen||0)<90000;
const canSeePresence=(u,meId)=>!!u&&(meId===u.id||u.visibility!=='invisible');
const presenceOnline=(u,meId)=>isRecentlyOnline(u)&&canSeePresence(u,meId);
// Follow lists are viewer-aware: accounts in a block relationship with the
// viewer never appear, and the profile counts match the visible list lengths.
// A blocked/blocking target exposes empty lists (and zero counts) to the viewer.
function visibleFollowEdges(uid,meId,kind){
  if(meId&&meId!==uid&&eitherBlocked(meId,uid))return [];
  const userIds=new Set(state.users.map(x=>x.id)),seen=new Set(),edges=[];
  for(const f of state.follows){
    const otherId=kind==='followers'?(f.toId===uid?f.fromId:null):(f.fromId===uid?f.toId:null);
    if(!otherId||otherId===uid||seen.has(otherId)||!userIds.has(otherId))continue;
    if(meId&&eitherBlocked(meId,otherId))continue;
    seen.add(otherId);edges.push({userId:otherId,createdAt:+f.createdAt||0});
  }
  return edges.sort((a,b)=>b.createdAt-a.createdAt||b.userId-a.userId);
}
function followCounts(u,meId){
  return {followers:visibleFollowEdges(u.id,meId,'followers').length,
    following:visibleFollowEdges(u.id,meId,'following').length};
}
// Slim account view for follow lists: identity + presence dot only.
// Never carries coins, visibility, lastSeen, email, bio or gallery.
function followUserView(uid,meId,cid,followedAt){
  const u=userById(uid); if(!u)return null;
  const m=cid?memberOf(uid,cid):null;
  const member=m&&m.status!=='banned'?m:null;
  return {id:u.id,name:u.name,localName:member?member.localName||'':'',username:u.username,
    avatar:u.avatar,color:u.color,accent:u.accent,accentLocal:member?member.accent||'':'',
    frame:(u.frame==='frame-plus'&&!isPlus(u))?'':u.frame,frameLocal:member?member.frame||'':'',
    nameStyle:u.nameStyle,effect:u.effect||'',plus:isPlus(u),online:presenceOnline(u,meId),
    isMember:!!member,role:member?member.role:null,roleBadgeVisible:member?member.roleBadgeVisible!==false:true,roleBadgeColors:member?roleBadgeColorsOf(state.communities.find(c=>c.id===cid)):undefined,
    isFollowing:meId?state.follows.some(f=>f.fromId===meId&&f.toId===u.id):false,
    isFollower:meId?state.follows.some(f=>f.fromId===u.id&&f.toId===meId):false,
    followedAt:+followedAt||0};
}
function publicUser(u,meId){
  if(!u) return null;
  const fc=followCounts(u,meId);
  return {id:u.id,name:u.name,username:u.username,email:meId===u.id?u.email:undefined,bio:u.bio||'',color:u.color,accent:u.accent,avatar:u.avatar,cover:u.cover,bg:u.bg,note:u.note,frame:(u.frame==='frame-plus'&&!isPlus(u))?'':u.frame,nameStyle:u.nameStyle,bubble:(u.bubble==='bubble-plus'&&!isPlus(u))?'':(u.bubble||''),effect:u.effect||'',plus:isPlus(u),plusSince:+u.plusSince||0,plusUntil:meId===u.id?(+u.plusUntil||0):undefined,blockedByMe:meId?hasBlocked(meId,u.id):false,title:u.title,music:u.music,visibility:meId===u.id?u.visibility:undefined,language:meId===u.id?(u.language||'ar'):undefined,coins:meId===u.id?u.coins:undefined,isDeveloper:meId===u.id&&isCoinOwner(u)?true:undefined,globalProfile:meId===u.id?globalProfileView(u):undefined,owned:meId===u.id?u.owned:undefined,badges:u.badges,gallery:u.gallery,tint:u.tint,createdAt:u.createdAt,lastSeen:meId===u.id?u.lastSeen:undefined,online:presenceOnline(u,meId),
    reputation:state.memberships.filter(m=>m.userId===u.id).reduce((sum,m)=>sum+(m.rep||0),0),level:Math.max(1,...state.memberships.filter(m=>m.userId===u.id).map(m=>levelOf(m.rep||0))),followers:fc.followers,following:fc.following,
    isFollowing:meId?state.follows.some(f=>f.fromId===meId&&f.toId===u.id):false,donationCoinVisible:donationCoinVisibleGlobal(u.id)};
}
function globalProfileView(u){
  const gp=u.globalProfile||{};
  return {name:gp.name||u.name,avatar:gp.avatar||'',accent:gp.accent||u.accent||'#7c5cff',bio:gp.bio||'',title:gp.title||'',
    cover:gp.cover||'',music:gp.music||'',profileSong:gp.profileSong||null,donationCoinVisible:gp.donationCoinVisible!==false};
}
function memberView(m,meId){
  const u=userById(m.userId); if(!u) return null;
  return {...publicUser(u,meId),avatar:m.avatar!==undefined?m.avatar:u.avatar,avatarLocal:m.avatar||'',role:m.role,roleBadgeColors:roleBadgeColorsOf(state.communities.find(c=>c.id===m.communityId)),rep:m.rep,reputation:m.rep,level:levelOf(m.rep),streak:streakOf(m),joinedAt:m.joinedAt,
    localName:m.localName,bioLocal:m.bio,titleLocal:m.title,musicLocal:m.music||'',profileSong:m.profileSong||null,coins:meId===u.id?u.coins:undefined,noteLocal:m.note,bgLocal:m.bg,accentLocal:m.accent,frameLocal:m.frame,badgesLocal:m.badges,tintLocal:m.tint,
    donationCoinVisible:m.donationCoinVisible!==false,roleBadgeVisible:m.roleBadgeVisible!==false,wikiOrder:(m.wikiOrder||[]).slice(),status:m.status||'active',mutedUntil:m.mutedUntil||0,warnings:m.warnings||0,notifyMuted:!!m.notifyMuted,checkedToday:(m.checkins||[]).includes(dayStr()),checkins:m.checkins||[]};
}
function communityView(c,meId){
  const m=meId?memberOf(meId,c.id):null;
  const members=state.memberships.filter(x=>x.communityId===c.id);
  const recent=state.posts.filter(p=>p.communityId===c.id&&now()-p.createdAt<7*864e5).length
    +state.messages.filter(msg=>{const r=state.rooms.find(r=>r.id===msg.roomId);return r&&r.communityId===c.id&&now()-msg.createdAt<7*864e5;}).length;
  const act=communityActivity(c);
  const {walletCoins:_wc,donationLedger:_dl,...pub}=c;
  return {...pub,members:members.filter(x=>x.status!=='banned').length,joined:!!m&&m.status!=='banned',role:m&&m.status!=='banned'?m.role:null,
    banned:!!m&&m.status==='banned',mutedUntil:m?m.mutedUntil||0:0,notifyMuted:m?!!m.notifyMuted:false,
    uniqueActive7:act.uniqueActive7,recentPosts7:act.recentPosts7,recentMessages7:act.recentMessages7,recentCheckins7:act.recentCheckins7,activity:Math.min(7,Math.ceil(recent/3)+(members.length>1?1:0)),
    online:members.filter(x=>x.status!=='banned'&&presenceOnline(userById(x.userId),meId)).length,
    myCheckin:m?(m.checkins||[]).includes(dayStr()):false,myStreak:m?streakOf(m):0,myRep:m?m.rep:0,myLevel:m?levelOf(m.rep):1};
}

// ---------- rich post editors (quiz/poll/blog/wiki) ----------
const POST_CATEGORIES=['general','discussion','announcements','events','art','games','tech','culture','sports','other'];
const BG_PRESETS=['preset:violet-stars','preset:pink-waves','preset:sky','preset:navy-circles'];
const isSmallImg=v=>typeof v==='string'&&v.length<450000&&/^data:image\/(png|jpeg|webp);base64,/.test(v);
function sanitizeBackground(v){
  if(typeof v!=='string'||!v)return '';
  if(BG_PRESETS.includes(v)||isColor(v))return v;
  return isSmallImg(v)?v:'';
}
function sanitizeMedia(v){
  if(typeof v!=='string'||!v)return '';
  if(isSmallImg(v))return v;
  if(v.length<1400000&&/^data:video\/(mp4|webm);base64,/.test(v))return v;
  return '';
}
function sanitizeQuizQuestions(input,opts={}){
  if(!Array.isArray(input))return {questions:[]};
  const out=[];
  for(const q of input.slice(0,30)){
    if(!q||typeof q!=='object')continue;
    const text=clean(q.text,300);
    let options=(Array.isArray(q.options)?q.options:[]).map(o=>clean(o,160)).slice(0,6);
    if(!opts.lenient)options=options.filter(Boolean);
    const correct=Math.max(0,Math.min(Math.max(0,options.length-1),+q.correct||0));
    if(!opts.lenient&&(!text||options.length<2))return {error:'كل سؤال يحتاج نصًا وخيارين على الأقل'};
    out.push({id:clean(q.id,40)||('q'+(out.length+1)+'-'+Math.random().toString(36).slice(2,8)),text,
      image:isSmallImg(q.image)?q.image:'',options,correct});
  }
  return {questions:out};
}
const BLOG_COLORS=['#1c1c22','#5b1220','#7c5cff','#0b84ff','#0a9d58','#e5484d','#f59e0b','#0fb5ba'];
function sanitizeBlogBlocks(input){
  if(!Array.isArray(input))return [];
  const out=[];
  for(const b of input.slice(0,30)){
    if(!b||typeof b!=='object')continue;
    if(b.type==='image'){if(isSmallImg(b.image))out.push({id:clean(b.id,40)||('b'+out.length),type:'image',image:b.image});continue;}
    const f=b.format||{};
    out.push({id:clean(b.id,40)||('b'+out.length),type:'text',text:clean(b.text,4000),
      format:{size:['normal','large','heading'].includes(f.size)?f.size:'normal',bold:!!f.bold,italic:!!f.italic,
        color:BLOG_COLORS.includes(f.color)?f.color:'#1c1c22'}});
  }
  return out;
}
function sanitizeGallery(input){
  return (Array.isArray(input)?input:[]).filter(isSmallImg).slice(0,8);
}
function sanitizeKeywords(input){
  const raw=Array.isArray(input)?input:String(input||'').split(/[,،\n]/);
  const seen=new Set(),out=[];
  for(const k of raw){const v=clean(k,40);const key=v.toLowerCase();
    if(v&&!seen.has(key)){seen.add(key);out.push(v);}if(out.length>=12)break;}
  return out;
}
function sanitizeInfoFields(input){
  if(!Array.isArray(input))return [];
  return input.slice(0,12).map(f=>({label:clean(f&&f.label,60),value:clean(f&&f.value,300)}))
    .filter(f=>f.label||f.value);
}
function richPostFields(body,type,existing){
  const ex=existing||{};
  const fields={
    category:POST_CATEGORIES.includes(body.category)?body.category:(ex.category||''),
    background:body.background!==undefined?sanitizeBackground(body.background):(ex.background||''),
    coverMedia:body.coverMedia!==undefined?sanitizeMedia(body.coverMedia):(ex.coverMedia||''),
    inlineImage:body.inlineImage!==undefined?(isSmallImg(body.inlineImage)?body.inlineImage:''):(ex.inlineImage||''),
  };
  if(body.coverMedia&&!fields.coverMedia)return {error:'ملف الوسائط غير صالح أو كبير جدًا (صورة أو فيديو قصير حتى ~1MB)'};
  if(type==='quiz'){
    const parsed=sanitizeQuizQuestions(body.quizQuestions!==undefined?body.quizQuestions:ex.quizQuestions);
    if(parsed.error)return parsed;
    const legacyEdit=existing&&(ex.quizQuestions||[]).length<7;
    if(parsed.questions.length<(legacyEdit?1:7))
      return {error:'الاختبار يحتاج 7 أسئلة مكتملة على الأقل'};
    fields.quizQuestions=parsed.questions;
    fields.options=parsed.questions[0].options;fields.correct=parsed.questions[0].correct;
  }
  if(type==='poll'){
    const days=[1,3,7,14,30].includes(+body.pollDurationDays)?+body.pollDurationDays:(ex.pollDurationDays||7);
    fields.pollDurationDays=days;
    fields.pollEndsAt=existing&&ex.pollEndsAt&&days===ex.pollDurationDays?ex.pollEndsAt:now()+days*864e5;
    const imgs=Array.isArray(body.optionImages)?body.optionImages:(ex.optionImages||[]);
    fields.optionImages=imgs.map(x=>isSmallImg(x)?x:'').slice(0,6);
  }
  if(type==='blog'){
    fields.blogBlocks=body.blogBlocks!==undefined?sanitizeBlogBlocks(body.blogBlocks):(ex.blogBlocks||[]);
    fields.visibility=['everyone','members','followers'].includes(body.visibility)?body.visibility:(ex.visibility||'everyone');
    const days=[0,1,7,30].includes(+body.durationDays)?+body.durationDays:null;
    fields.expiresAt=days===null?(ex.expiresAt||0):(days?now()+days*864e5:0);
  }
  if(type==='wiki'){
    fields.gallery=body.gallery!==undefined?sanitizeGallery(body.gallery):(ex.gallery||[]);
    fields.keywords=body.keywords!==undefined?sanitizeKeywords(body.keywords):(ex.keywords||[]);
    fields.infoFields=body.infoFields!==undefined?sanitizeInfoFields(body.infoFields):(ex.infoFields||[]);
    const sched=+body.scheduledAt||0;
    if(sched){
      if(existing&&ex.publishedAt)return {error:'الويكي منشور أصلًا — الجدولة قبل النشر فقط'};
      if(sched<now()+5000)return {error:'اختر وقت جدولة في المستقبل'};
      if(sched>now()+366*864e5)return {error:'الجدولة بعيدة جدًا (سنة كحد أقصى)'};
      fields.scheduledAt=sched;
    }else fields.scheduledAt=0;
  }
  return {fields};
}
function canSeePost(p,viewerId){
  const isAuthor=!!viewerId&&p.authorId===viewerId;
  const mod=!!viewerId&&isMod(viewerId,p.communityId);
  if(p.hidden&&!isAuthor&&!mod)return false;
  if(p.scheduledAt&&p.scheduledAt>now()&&!p.publishedAt&&!isAuthor&&!mod)return false;
  if(p.expiresAt&&p.expiresAt<=now()&&!isAuthor&&!mod)return false;
  if(isAuthor||mod)return true;
  if(p.visibility==='members')return !!viewerId&&!!activeMember(viewerId,p.communityId);
  if(p.visibility==='followers')return !!viewerId&&state.follows.some(f=>f.fromId===viewerId&&f.toId===p.authorId);
  return true;
}
function publishDuePosts(){
  let changed=false;
  for(const p of state.posts){
    if(p.scheduledAt&&!p.publishedAt&&p.scheduledAt<=now()){
      p.publishedAt=p.scheduledAt;p.createdAt=p.scheduledAt;changed=true;
      if(!p.repAwarded){p.repAwarded=true;
        awardRep(p.authorId,p.communityId,(p.title+p.body).length>=20?10:3,'post','post:'+p.id);}
      notify(p.authorId,'post','نُشر الويكي المجدول: '+(p.title||''),'',p.communityId);
    }
  }
  if(changed)save();
  return changed;
}
function postView(p,meId){
  const a=userById(p.authorId), m=a?memberOf(a.id,p.communityId):null;
  const counts=(p.options||[]).map((o,i)=>({text:o,votes:(p.votes||[]).filter(v=>v.choice===i).length}));
  const myVote=meId?(p.votes||[]).find(v=>v.userId===meId):null;
  const canEdit=!!meId&&(p.authorId===meId||isMod(meId,p.communityId));
  const revealAnswers=canEdit||!!myVote;
  const quizQuestions=(p.quizQuestions||[]).map(q=>({id:q.id,text:q.text,image:q.image||'',options:q.options,
    correct:revealAnswers?q.correct:undefined}));
  const quizResult=myVote&&p.type==='quiz'?{correctCount:+myVote.correctCount||0,
    total:+myVote.total||quizQuestions.length,points:myVote.points||0,answers:myVote.answers||null}:null;
  return {...p,communityName:(state.communities.find(c=>c.id===p.communityId)||{}).name||'',correct:undefined,options:counts,myChoice:myVote?myVote.choice:-1,myPoints:myVote?myVote.points||0:0,
    quizQuestions,quizResult,rawQuizQuestions:canEdit?(p.quizQuestions||[]):undefined,
    pollClosed:p.type==='poll'&&!!p.pollEndsAt&&p.pollEndsAt<=now(),
    scheduled:!!(p.scheduledAt&&p.scheduledAt>now()&&!p.publishedAt),
    canEdit,rawOptions:canEdit?(p.options||[]):undefined,correctIndex:canEdit?p.correct:undefined,editedAt:+p.editedAt||0,
    author:a?(m?memberView(m,meId):publicUser(a,meId)):null,authorLevel:m?levelOf(m.rep):1,authorRole:m?m.role:null,
    engagement:postEngagement(p),canModerate:meId?isMod(meId,p.communityId):false,likes:state.likes.filter(l=>l.postId===p.id).length,liked:meId?state.likes.some(l=>l.postId===p.id&&l.userId===meId):false,
    comments:state.comments.filter(cm=>cm.postId===p.id).map(cm=>{const cmM=memberOf(cm.authorId,p.communityId);return {...cm,author:cmM?memberView(cmM,meId):publicUser(userById(cm.authorId),meId)};})};
}
function roomPref(uid,roomId,create=false){
  if(!uid)return {notify:'mentions',pinned:false,joined:false,joinedAt:0,bubble:'',clearedAt:0,clearedBeforeId:0,lastReadId:0};
  let x=state.roomPrefs.find(p=>p.userId===uid&&p.roomId===roomId);
  if(!x&&create){x={userId:uid,roomId,notify:'mentions',pinned:false,joined:false,joinedAt:0,bubble:'',clearedAt:0,clearedBeforeId:0,lastReadId:state.messages.filter(m=>m.roomId===roomId).reduce((mx,m)=>Math.max(mx,m.id),0)};state.roomPrefs.push(x);}
  return x||{notify:'mentions',pinned:false,joined:false,joinedAt:0,bubble:'',clearedAt:0,clearedBeforeId:0,lastReadId:0};
}
const canEditRoom=(uid,r)=>!!uid&&(r.hostId===uid||isLeader(uid,r.communityId));
const isRoomJoined=(uid,r)=>{
  if(!uid)return false;
  const pref=state.roomPrefs.find(p=>p.userId===uid&&p.roomId===r.id);
  // An explicit pref wins, including a host who left their own room;
  // normalize() creates joined prefs for legacy hosts/senders.
  return pref?!!pref.joined:r.hostId===uid;
};
const isCoHost=(uid,r)=>!!uid&&Array.isArray(r.coHosts)&&r.coHosts.includes(uid);
const canModRoom=(uid,r)=>canEditRoom(uid,r)||isMod(uid,r.communityId)||isCoHost(uid,r);
const liveParticipantCount=s=>s.participants.filter(p=>now()-p.lastSeen<120000).length;
function roomLiveSummary(roomId){
  const out={voice:null,screen:null,video:null};
  for(const type of ['voice','screen','video']){
    const s=state.live.find(l=>!l.ended&&l.roomId===roomId&&l.type===type);
    if(s)out[type]={id:s.id,participants:liveParticipantCount(s),hostId:s.hostId};
  }
  return out;
}
function roomLiveError(uid,room,forCreate=false){
  if(!room)return 'الغرفة غير موجودة';
  if(room.archived)return 'هذه الغرفة مؤرشفة';
  const comm=state.communities.find(c=>c.id===room.communityId);
  if(comm&&comm.archived)return 'المجتمع مؤرشف';
  if(!activeMember(uid,room.communityId,forCreate))return forCreate?'انضم للمجتمع أولًا أو أنت مكتوم/محظور':'لازم تكون عضوًا نشطًا في المجتمع';
  if(!isRoomJoined(uid,room))return 'انضم للشات أولًا عشان تدخل الصوت أو المشاهدة';
  if(room.kind==='admin'&&!canModRoom(uid,room))return 'غرفة الإعلانات الإدارية للقراءة فقط — الصوت والمشاهدة فيها لوكيل المجتمع والقادة والمنسقين';
  return null;
}
function visibleRoomMessages(r,meId){
  const pref=roomPref(meId,r.id);
  return state.messages.filter(m=>m.roomId===r.id&&!m.clearedAll&&m.id>(pref.clearedBeforeId||0)&&m.createdAt>(pref.clearedAt||0)
    &&(!m.hidden||(meId&&(m.authorId===meId||canModRoom(meId,r))))&&(!meId||!hasBlocked(meId,m.authorId)));
}
function roomView(r,meId){
  const msgs=visibleRoomMessages(r,meId);
  const last=msgs[msgs.length-1];
  const pref=roomPref(meId,r.id);
  const hostM=r.hostId?memberOf(r.hostId,r.communityId):null;
  const host=hostM?memberView(hostM,meId):(r.hostId?publicUser(userById(r.hostId),meId):null);
  return {...r,communityName:(state.communities.find(c=>c.id===r.communityId)||{}).name||'',
    host,hostLevel:hostM?levelOf(hostM.rep):1,hostRep:hostM?hostM.rep:0,
    canEdit:canEditRoom(meId,r),canModerate:canModRoom(meId,r),isHost:!!meId&&r.hostId===meId,isCoHost:isCoHost(meId,r),coHosts:(r.coHosts||[]).slice(),viewOnly:!!r.viewOnly,membersCanInvite:r.membersCanInvite!==false,slowMode:+r.slowMode||0,fullScreenEffects:r.fullScreenEffects||'all',propsEnabled:r.propsEnabled!==false,mutedUsers:(r.mutedUsers||[]).slice(),hostTransferRequest:r.hostTransferRequest||null,
    pinned:!!pref.pinned,joined:isRoomJoined(meId,r),joinedAt:+pref.joinedAt||0,notify:pref.notify,myBubble:pref.bubble||'',myPrefs:{notify:pref.notify,pinned:!!pref.pinned,joined:isRoomJoined(meId,r),joinedAt:+pref.joinedAt||0,bubble:pref.bubble||''},
    canPost:!!meId&&isRoomJoined(meId,r)&&!!activeMember(meId,r.communityId,true)&&!r.archived&&(r.kind!=='admin'||canModRoom(meId,r))&&(!r.viewOnly||canModRoom(meId,r))&&!(r.mutedUsers||[]).includes(meId),
    readOnly:r.archived?'archived':(r.kind==='admin'&&!(meId&&canModRoom(meId,r))?'admin':(!isRoomJoined(meId,r)?'join':(r.viewOnly&&!canModRoom(meId,r)?'view-only':((r.mutedUsers||[]).includes(meId)?'muted':null)))),
    live:roomLiveSummary(r.id),
    participantsCount:state.roomPrefs.filter(x=>x.roomId===r.id&&x.joined).length+(r.hostId&&!state.roomPrefs.some(x=>x.roomId===r.id&&x.userId===r.hostId)?1:0),
    messagesCount:msgs.length,unread:meId&&isRoomJoined(meId,r)?msgs.filter(m=>m.authorId!==meId&&m.id>(pref.lastReadId||0)).length:0,
    lastMessage:last?{body:last.body||'',type:last.type||'text',sticker:last.sticker||'',createdAt:last.createdAt,authorId:last.authorId,authorName:(userById(last.authorId)||{}).name||'عضو'}:null,
    active:!!last&&now()-last.createdAt<3600e3};
}
function msgView(m,meId){
  const q=m.quoteId?state.messages.find(x=>x.id===m.quoteId):null;
  const pref=m.roomId?roomPref(meId,m.roomId):null;
  const room=m.roomId?state.rooms.find(r=>r.id===m.roomId):null;
  const membership=room?memberOf(m.authorId,room.communityId):null;
  return {...m,author:membership?memberView(membership,meId):publicUser(userById(m.authorId),meId),
    favorite:!!meId&&state.favMessages.some(f=>f.userId===meId&&f.messageId===m.id),
    myBubble:meId&&m.authorId===meId&&pref?(pref.bubble||''):undefined,
    quote:q?{id:q.id,body:q.body,authorId:q.authorId,authorName:(userById(q.authorId)||{}).name||'عضو'}:null};
}
function notifyRoomMessage(room,msg,author){
  const quote=msg.quoteId?state.messages.find(x=>x.id===msg.quoteId):null;
  state.memberships.filter(m=>m.communityId===room.communityId&&m.status!=='banned'&&m.userId!==author.id&&isRoomJoined(m.userId,room)).forEach(m=>{
    if(eitherBlocked(author.id,m.userId))return;
    const u=userById(m.userId); if(!u)return;
    const pref=roomPref(m.userId,room.id);
    const mentioned=msg.body&&(msg.body.includes(u.username)||msg.body.includes('@'+u.name));
    const replied=quote&&quote.authorId===m.userId;
    if(pref.notify==='mute')return;
    if(pref.notify==='mentions'&&!mentioned&&!replied)return;
    const kind=replied?'reply':mentioned?'mention':'room-message';
    const label=replied?'رد عليك':mentioned?'ذكرك':'كتب';
    notify(m.userId,kind,`${author.name} ${label} في غرفة ${room.name}: ${(msg.body||'').slice(0,60)}`,'room:'+room.id,room.communityId);
  });
}
function notify(toId,type,text,link,communityId){
  if(!toId) return;
  if(communityId){const m=memberOf(toId,communityId);if(m&&m.notifyMuted)return;}
  state.notifications.push({id:nextId('notif'),toId,type,text,link:link||'',communityId:communityId||null,read:false,createdAt:now()});
}
function awardRep(uid,cid,pts,reason='activity',sourceKey='',opts={}){
  const m=memberOf(uid,cid); if(!m||m.status==='banned'||!pts)return 0;
  const rule=REP_RULES.find(r=>r.key===reason);
  if(pts>0&&sourceKey&&state.repLedger.filter(e=>e.userId===uid&&e.communityId===cid&&(e.sourceKey===sourceKey||e.sourceKey===sourceKey+':reversed')).reduce((sum,e)=>sum+e.points,0)>0)return 0;
  if(pts>0&&rule&&!opts.bypassCap){
    const today=dayStr();
    const earned=Math.max(0,state.repLedger.filter(e=>e.userId===uid&&e.communityId===cid&&e.reason===reason&&dayStr(e.createdAt)===today)
      .reduce((sum,e)=>sum+e.points,0));
    pts=Math.min(pts,Math.max(0,rule.dailyCap-earned));
    if(!pts)return 0;
  }
  m.rep=Math.max(0,(m.rep||0)+pts);
  state.repLedger.push({id:nextId('ledger'),userId:uid,communityId:cid,points:pts,reason,sourceKey,createdAt:now()});
  state.repLedger=state.repLedger.filter(e=>now()-e.createdAt<90*864e5).slice(-5000);
  return pts;
}
function reverseRep(sourceKey,reason='reversal'){
  const entries=state.repLedger.filter(e=>e.sourceKey===sourceKey&&e.points>0);
  let total=0;
  entries.forEach(e=>{
    if(state.repLedger.some(x=>x.sourceKey===sourceKey+':reversed'&&x.userId===e.userId))return;
    total+=awardRep(e.userId,e.communityId,-e.points,reason,sourceKey+':reversed',{bypassCap:true});
  });
  return total;
}
function send(res,code,obj,headers){
  res.writeHead(code,{'Content-Type':'application/json; charset=utf-8',...(headers||{})});
  res.end(JSON.stringify(obj));
}
function readBody(req){
  return new Promise(resolve=>{
    let d=''; req.on('data',c=>{d+=c; if(d.length>3e6) req.destroy();});
    req.on('end',()=>{try{resolve(d?JSON.parse(d):{});}catch(e){resolve({});}});
  });
}
function currentUser(req){
  const m=(req.headers.cookie||'').match(/sid=([a-f0-9]+)/); if(!m) return null;
  const s=state.sessions.find(x=>x.tokenHash===tokenHash(m[1]));
  return s?userById(s.userId)||null:null;
}
function startSession(userId){
  const u=userById(userId);if(u)u.lastLoginAt=now();
  const token=crypto.randomBytes(32).toString('hex');
  state.sessions.push({tokenHash:tokenHash(token),userId,createdAt:now()}); save();
  return {'Set-Cookie':`sid=${token}; HttpOnly; Path=/; Max-Age=${60*60*24*30}; SameSite=Lax`};
}
function touch(me,communityId){
  if(!me) return;
  me.lastSeen=now();
}
function equipItem(u,item){
  if(item.kind==='frame')u.frame=item.id;
  else if(item.kind==='bubble')u.bubble=item.id;
  else if(item.kind==='effect')u.effect=item.id;
  else if(item.kind==='set'&&item.parts){
    u.frame=item.parts.frame||u.frame;u.bubble=item.parts.bubble||u.bubble;
    u.nameStyle=item.parts.style||u.nameStyle;u.effect=item.parts.effect||u.effect;
  }
  else u.nameStyle=item.id;
}
function communityAnalytics(c){
  const cid=c.id,members=state.memberships.filter(m=>m.communityId===cid&&m.status!=='banned');
  const since24=now()-864e5,since7=now()-7*864e5;
  const posts=state.posts.filter(p=>p.communityId===cid);
  const postIds=new Set(posts.map(p=>p.id));
  const comments=state.comments.filter(cm=>postIds.has(cm.postId));
  const messages=state.messages.filter(m=>{const r=state.rooms.find(x=>x.id===m.roomId);return r&&r.communityId===cid;});
  const actors=new Set();
  posts.filter(p=>p.createdAt>=since7).forEach(p=>actors.add(p.authorId));
  comments.filter(cm=>cm.createdAt>=since7).forEach(cm=>actors.add(cm.authorId));
  messages.filter(m=>m.createdAt>=since7).forEach(m=>actors.add(m.authorId));
  members.forEach(m=>{if((m.checkins||[]).some(d=>new Date(d).getTime()>=since7))actors.add(m.userId);});
  const topMembers=members.map(m=>{
    const u=userById(m.userId);
    const rep7=state.repLedger.filter(e=>e.userId===m.userId&&e.communityId===cid&&e.createdAt>=since7).reduce((sum,e)=>sum+e.points,0);
    return {...memberView(m,null),rep7,minutes7:u?minutesIn(u,7*864e5,cid):0};
  }).sort((a,b)=>b.rep7-a.rep7||b.minutes7-a.minutes7).slice(0,10);
  const trend=[...Array(7)].map((_,i)=>{
    const day=new Date(now()-(6-i)*864e5),ds=day.toISOString().slice(0,10);
    const count=(arr,getT)=>arr.filter(x=>new Date(getT(x)).toISOString().slice(0,10)===ds).length;
    return {day:ds,
      joined:count(members,m=>m.joinedAt),
      posts:count(posts,p=>p.createdAt),
      messages:count(messages,m=>m.createdAt),
      checkins:members.filter(m=>(m.checkins||[]).includes(ds)).length};
  });
  const act=communityActivity(c);
  return {activity:communityView(c,null).activity,uniqueActive7:act.uniqueActive7,recentPosts7:act.recentPosts7,recentMessages7:act.recentMessages7,recentCheckins7:act.recentCheckins7,boosts:c.boosts||0,members:members.length,
    joined24:members.filter(m=>m.joinedAt>=since24).length,joined7:members.filter(m=>m.joinedAt>=since7).length,
    online:members.filter(m=>{const u=userById(m.userId);return u&&u.visibility!=='invisible'&&isRecentlyOnline(u);}).length,
    activeUnique7:actors.size,
    posts24:posts.filter(p=>p.createdAt>=since24).length,posts7:posts.filter(p=>p.createdAt>=since7).length,
    comments7:comments.filter(cm=>cm.createdAt>=since7).length,
    messages24:messages.filter(m=>m.createdAt>=since24).length,messages7:messages.filter(m=>m.createdAt>=since7).length,
    checkinsToday:members.filter(m=>(m.checkins||[]).includes(dayStr())).length,
    live7:state.live.filter(l=>l.communityId===cid&&l.createdAt>=since7).length,
    reportsOpen:state.reports.filter(r=>r.communityId===cid&&r.status==='open').length,
    topMembers,trend};
}
function relevantReports(cid){
  return state.reports.filter(r=>r.communityId===cid).sort((a,b)=>b.createdAt-a.createdAt)
    .map(r=>({...r,reporter:publicUser(userById(r.reporterId),null),targetUser:publicUser(userById(r.targetUserId),null)}));
}
// ---------- multiplayer games (real players first; bot is explicit client choice) ----------
const GAME_DEFS={
  xo:{name:'إكس أو',icon:'xo',cat:'Board'},
  memory:{name:'الذاكرة',icon:'cards',cat:'Cards'},
  dice:{name:'النرد',icon:'dice',cat:'Dice'},
  connect:{name:'أربع في صف',icon:'connect',cat:'Board'},
  checkers:{name:'الداما',icon:'checkers',cat:'Board'},
  crazy:{name:'ثمانية مجنونة',icon:'cards',cat:'Cards'}
};
const GAME_IDS=Object.keys(GAME_DEFS);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function cleanupGames(){
  const t=now();
  state.gameQueues.forEach(q=>{if(q.status==='waiting'&&q.expiresAt<=t)q.status='expired';});
  state.gameInvites.forEach(i=>{if(['pending','waiting-join'].includes(i.status)&&i.expiresAt<=t)i.status='expired';});
  state.gameQueues=state.gameQueues.filter(q=>t-q.createdAt<864e5).slice(-500);
  state.gameInvites=state.gameInvites.filter(i=>t-i.createdAt<7*864e5).slice(-1000);
  state.gameMatches=state.gameMatches.filter(m=>m.status==='active'||t-(m.finishedAt||m.createdAt)<30*864e5).slice(-500);
}
function gameScope(cid,me){
  if(!cid)return {community:null,communityId:null};
  const community=state.communities.find(c=>c.id===cid);
  if(!community||community.archived)return {error:'المجتمع غير موجود أو مؤرشف'};
  if(!activeMember(me.id,cid))return {error:'ألعاب هذا المجتمع للأعضاء فقط — اخرج بـExit للعب عالميًا'};
  return {community,communityId:cid};
}
function gamePlayerView(uid,meId,cid){
  const u=userById(uid); if(!u)return null;
  const m=cid?memberOf(uid,cid):null;
  // Slim view: polling must never carry gallery/cover/checkins/bio payloads.
  return {id:u.id,name:u.name,localName:m?m.localName||'':'',username:u.username,avatar:u.avatar,accent:(m&&m.accent)||u.accent,
    frame:(m&&m.frame)||u.frame||'',frameLocal:m?m.frame||'':'',nameStyle:u.nameStyle,effect:u.effect||'',plus:isPlus(u),
    level:m?levelOf(m.rep):Math.max(1,...state.memberships.filter(x=>x.userId===uid).map(x=>levelOf(x.rep||0))),
    rep:m?m.rep:state.memberships.filter(x=>x.userId===uid).reduce((sum,x)=>sum+(x.rep||0),0),
    online:presenceOnline(u,meId),visibility:meId===u.id?u.visibility:undefined,lastSeen:meId===u.id?u.lastSeen:undefined,
    isMember:!!m&&m.status!=='banned',isFollower:state.follows.some(f=>f.fromId===uid&&f.toId===meId),
    isFollowing:state.follows.some(f=>f.fromId===meId&&f.toId===uid),blocked:eitherBlocked(meId,uid)};
}
function gameChatView(messages,meId,readMap){
  const list=(messages||[]).slice(-80);
  return {messages:list.map(m=>({...m,author:gamePlayerView(m.authorId,meId,null)})),
    unread:list.filter(m=>m.authorId!==meId&&m.id>((readMap||{})[meId]||0)).length,
    lastId:list.length?list[list.length-1].id:0};
}
function appendGameChat(owner,me,body){
  const otherId=owner.players?owner.players.find(x=>x!==me.id):(owner.fromId===me.id?owner.toId:owner.fromId);
  if(eitherBlocked(me.id,otherId))return{error:'الحظر يمنع شات اللعبة'};
  const quick=clean(body.quick,40);
  const allowedQuick=['لعبة حلوة!','دورك يا بطل','قربت أفوز','حظ أوفر','ريماتش؟','شكرًا على اللعب'];
  let type='text',text=clean(body.text||body.body,300),sticker='';
  if(quick){if(!allowedQuick.includes(quick))return{error:'رسالة سريعة غير معروفة'};type='quick';text=quick;}
  if(body.sticker){const st=STICKERS.find(x=>x.id===body.sticker);if(!st)return{error:'ملصق غير معروف'};
    if(st.price>0&&!me.owned.includes(st.packId))return{error:'هذه الحزمة غير مملوكة، اشترها من لوحة الملصقات'};type='sticker';text=st.label;sticker=st.id;}
  if(!text)return{error:'اكتب رسالة أولًا'};
  owner.chat=owner.chat||[];
  const scope=owner.players?'match':'invite';
  const lastMine=[...owner.chat].reverse().find(m=>m.authorId===me.id&&(m.scope||scope)===scope);
  if(lastMine&&now()-lastMine.createdAt<250)return{error:'اهدأ شوي — رسالة كل ثانية تقريبًا'};
  if(lastMine&&lastMine.body===text&&lastMine.type===type&&now()-lastMine.createdAt<5000)return{error:'أرسلت نفس الرسالة قبل شوي'};
  const msg={id:(owner.chat.length?owner.chat[owner.chat.length-1].id:0)+1,authorId:me.id,type,body:text,sticker,scope,createdAt:now()};
  owner.chat.push(msg);owner.chat=owner.chat.slice(-200);
  owner.chatRead=owner.chatRead||{};owner.chatRead[me.id]=msg.id;
  return{message:msg};
}
function gameStats(uid){
  const stats={played:0,wins:0,losses:0,draws:0,byGame:{}};
  state.gameMatches.filter(m=>m.status==='finished'&&m.players.includes(uid)).forEach(m=>{
    stats.played++;stats.byGame[m.game]=stats.byGame[m.game]||{played:0,wins:0,losses:0,draws:0};stats.byGame[m.game].played++;
    if(m.draw){stats.draws++;stats.byGame[m.game].draws++;}
    else if(m.winnerId===uid){stats.wins++;stats.byGame[m.game].wins++;}
    else{stats.losses++;stats.byGame[m.game].losses++;}
  });
  return stats;
}
function initialGameState(game,players){
  if(game==='xo')return {board:Array(9).fill('')};
  if(game==='connect')return {board:Array(42).fill(0)};
  if(game==='checkers'){
    const board=Array(64).fill('');
    for(let r=0;r<3;r++)for(let c=0;c<8;c++)if((r+c)%2)board[r*8+c]='c';
    for(let r=5;r<8;r++)for(let c=0;c<8;c++)if((r+c)%2)board[r*8+c]='p';
    return {board,mustFrom:null};
  }
  if(game==='crazy'){
    const suits=['♠','♥','♦','♣'],ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
    const deck=shuffle(suits.flatMap(s=>ranks.map(r=>({s,r}))));
    const hands={};hands[players[0]]=deck.splice(0,7);hands[players[1]]=deck.splice(0,7);
    const discard=[deck.pop()];
    return {deck,hands,discard,activeSuit:discard[0].s,lastAction:'بدأت المباراة'};
  }
  if(game==='memory'){
    const icons=['palm','star','moon','coffee','ball','gamepad','gem','crown'];
    return {cards:shuffle([...icons,...icons]),matched:Array(16).fill(false),selected:null,scores:{[players[0]]:0,[players[1]]:0},lastPair:null};
  }
  if(game==='dice')return {scores:{[players[0]]:0,[players[1]]:0},target:30,lastRoll:null,lastBy:null};
  return {};
}
function createGameMatch(game,communityId,p1,p2,source='queue'){
  const match={id:nextId('gameMatch'),game,communityId:communityId||null,players:[p1,p2],turn:p1,status:'active',
    winnerId:null,draw:false,finishReason:'',source,state:initialGameState(game,[p1,p2]),moves:0,
    createdAt:now(),updatedAt:now(),finishedAt:0,lastSeen:{[p1]:now(),[p2]:now()},rematch:{},rematchMatchId:null,rewarded:false,chat:[],chatRead:{},version:1,moveIds:{}};
  state.gameMatches.push(match);
  state.gameQueues.forEach(q=>{if(q.status==='waiting'&&match.players.includes(q.userId))q.status=q.game===game&&(q.communityId||null)===(communityId||null)?'matched':'cancelled';});
  const comm=communityId?state.communities.find(c=>c.id===communityId):null;
  match.players.forEach(uid=>{
    const other=userById(match.players.find(x=>x!==uid));
    notify(uid,'game-match',`بدأت مباراة ${GAME_DEFS[game].name} ضد ${other?other.name:'لاعب'}${comm?' في مجتمع '+comm.name:''}`,'game-match:'+match.id,communityId||null);
  });
  return match;
}
function finishGameMatch(match,winnerId,reason='',draw=false){
  if(match.status!=='active')return match;
  match.status='finished';match.winnerId=draw?null:winnerId;match.draw=!!draw;match.finishReason=reason;match.version=(+match.version||1)+1;
  match.finishedAt=now();match.updatedAt=now();
  const duration=match.finishedAt-match.createdAt;
  const pairKey=match.players.slice().sort((a,b)=>a-b).join(':');
  const rewardedToday=state.gameMatches.filter(m=>m.id!==match.id&&m.status==='finished'&&m.rewarded&&dayStr(m.finishedAt)===dayStr()
    &&m.players.slice().sort((a,b)=>a-b).join(':')===pairKey).length;
  const meaningful=match.moves>=3&&duration>=15000;
  if(meaningful&&rewardedToday<3){
    match.rewarded=true;
    match.players.forEach(uid=>{
      const u=userById(uid);if(!u)return;
      const coins=draw?5:(uid===winnerId?10:2);changeCoins(u,coins,{type:'game-match',title:draw?'مكافأة تعادل مباراة':uid===winnerId?'مكافأة فوز مباراة':'مكافأة مشاركة مباراة',description:GAME_DEFS[match.game].name,communityId:match.communityId||null,counterpartyId:match.players.find(x=>x!==uid)||null});
      if(match.communityId&&activeMember(uid,match.communityId))
        awardRep(uid,match.communityId,draw?1:(uid===winnerId?2:1),'game','game-match:'+match.id+':'+uid);
    });
  }
  const comm=match.communityId?state.communities.find(c=>c.id===match.communityId):null;
  match.players.forEach(uid=>{
    const text=draw?`انتهت مباراة ${GAME_DEFS[match.game].name} بالتعادل`
      :uid===winnerId?`فزت في مباراة ${GAME_DEFS[match.game].name}`:`انتهت مباراة ${GAME_DEFS[match.game].name} — فاز خصمك`;
    notify(uid,'game-result',text+(comm?' في مجتمع '+comm.name:''),'game-match:'+match.id,match.communityId||null);
  });
  return match;
}
function checkGameDisconnect(match,viewerId){
  if(!match||match.status!=='active')return false;
  const t=now();
  if(viewerId&&match.players.includes(viewerId))match.lastSeen[viewerId]=t;
  if(t-match.createdAt<120000)return false;
  const absent=match.players.filter(uid=>t-(match.lastSeen[uid]||match.createdAt)>120000);
  const present=match.players.filter(uid=>t-(match.lastSeen[uid]||match.createdAt)<=120000);
  if(absent.length===1&&present.length===1){finishGameMatch(match,present[0],'disconnect');return true;} return false;
}
function gameMatchView(match,meId){
  checkGameDisconnect(match,meId);
  const cid=match.communityId;
  let safeState=JSON.parse(JSON.stringify(match.state||{}));
  if(match.game==='crazy'){
    const opponent=match.players.find(x=>x!==meId);
    safeState.myHand=(match.state.hands||{})[meId]||[];
    safeState.opponentCount=((match.state.hands||{})[opponent]||[]).length;
    safeState.deckCount=(match.state.deck||[]).length;
    delete safeState.hands;delete safeState.deck;
  }
  if(match.game==='memory'){
    safeState.cards=(match.state.cards||[]).map((icon,i)=>(
      match.state.matched[i]||match.state.selected===i||(match.state.lastPair&&now()<(match.state.lastPair.revealUntil||0)&&match.state.lastPair.indices.includes(i))?icon:'؟'));
  }
  return {id:match.id,game:match.game,gameName:GAME_DEFS[match.game].name,communityId:cid,
    communityName:cid?(state.communities.find(c=>c.id===cid)||{}).name||'':'',
    players:match.players.map(uid=>gamePlayerView(uid,meId,cid)),turn:match.turn,status:match.status,
    winnerId:match.winnerId,draw:match.draw,finishReason:match.finishReason,state:safeState,moves:match.moves,
    createdAt:match.createdAt,updatedAt:match.updatedAt,finishedAt:match.finishedAt,lastSeen:match.lastSeen,
    rematch:match.rematch||{},rematchMatchId:match.rematchMatchId||null,rewarded:!!match.rewarded,version:+match.version||1,serverNow:now(),chat:gameChatView(match.chat,meId,match.chatRead)};
}
function gameMatchSummary(match,meId){
  return {id:match.id,game:match.game,gameName:GAME_DEFS[match.game].name,communityId:match.communityId,
    players:match.players.map(uid=>gamePlayerView(uid,meId,match.communityId)),turn:match.turn,status:match.status,
    winnerId:match.winnerId,draw:match.draw,updatedAt:match.updatedAt,version:+match.version||1,
    chatUnread:(match.chat||[]).filter(m=>m.authorId!==meId&&m.id>(((match.chatRead||{})[meId])||0)).length};
}
function gameInviteView(inv,meId,slimChat=false){
  const comm=inv.communityId?state.communities.find(c=>c.id===inv.communityId):null;
  return {...inv,gameName:GAME_DEFS[inv.game].name,communityName:comm?comm.name:'',
    from:gamePlayerView(inv.fromId,meId,inv.communityId),to:gamePlayerView(inv.toId,meId,inv.communityId),chat:slimChat?{messages:[],unread:(inv.chat||[]).filter(m=>m.authorId!==meId&&m.id>(((inv.chatRead||{})[meId])||0)).length,lastId:(inv.chat||[]).length?inv.chat[inv.chat.length-1].id:0}:gameChatView(inv.chat,meId,inv.chatRead)};
}
function gameQueueView(q,meId){
  return q?{...q,gameName:GAME_DEFS[q.game].name,waitingMs:Math.max(0,now()-q.createdAt)}:null;
}
function checkersMoves(board,playerIndex,onlyFrom=null){
  const mine=v=>playerIndex===0?(v==='p'||v==='P'):(v==='c'||v==='C');
  const caps=[],steps=[];
  for(let idx=0;idx<64;idx++){
    if(onlyFrom!==null&&idx!==onlyFrom)continue;
    const v=board[idx];if(!v||!mine(v))continue;
    const r=Math.floor(idx/8),c=idx%8;
    const dirs=(v==='P'||v==='C')?[[-1,-1],[-1,1],[1,-1],[1,1]]:(playerIndex===0?[[-1,-1],[-1,1]]:[[1,-1],[1,1]]);
    for(const[dr,dc]of dirs){
      const r1=r+dr,c1=c+dc,r2=r+2*dr,c2=c+2*dc;
      if(r1<0||r1>7||c1<0||c1>7)continue;
      const mid=board[r1*8+c1];
      if(!mid)steps.push({from:idx,to:r1*8+c1});
      else if(!mine(mid)&&r2>=0&&r2<8&&c2>=0&&c2<8&&!board[r2*8+c2])
        caps.push({from:idx,to:r2*8+c2,capture:r1*8+c1});
    }
  }
  return caps.length?caps:steps;
}
function applyGameMove(match,me,move){
  if(match.status!=='active')return 'المباراة منتهية';
  if(match.turn!==me.id)return 'مو دورك الحين';
  const pIndex=match.players.indexOf(me.id),other=match.players[1-pIndex],s=match.state;
  move=move||{};
  if(match.game==='xo'){
    const i=+move.index;
    if(!(i>=0&&i<9)||s.board[i])return 'حركة غير قانونية';
    s.board[i]=pIndex===0?'X':'O';match.moves++;
    const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    if(wins.some(w=>w.every(x=>s.board[x]===s.board[i])))finishGameMatch(match,me.id,'win');
    else if(s.board.every(Boolean))finishGameMatch(match,null,'draw',true);
    else match.turn=other;
  }else if(match.game==='connect'){
    const col=+move.column;
    if(!(col>=0&&col<7))return 'عمود غير قانوني';
    let placed=-1;
    for(let r=5;r>=0;r--){if(!s.board[r*7+col]){placed=r*7+col;break;}}
    if(placed<0)return 'هذا العمود ممتلئ';
    s.board[placed]=pIndex+1;match.moves++;
    let won=false;
    for(let r=0;r<6&&!won;r++)for(let c=0;c<7&&!won;c++){
      if(s.board[r*7+c]!==pIndex+1)continue;
      for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){
        let ok=true;for(let k=0;k<4;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>5||cc<0||cc>6||s.board[rr*7+cc]!==pIndex+1){ok=false;break;}}
        if(ok){won=true;break;}
      }
    }
    if(won)finishGameMatch(match,me.id,'win');
    else if(s.board.every(Boolean))finishGameMatch(match,null,'draw',true);
    else match.turn=other;
  }else if(match.game==='checkers'){
    const from=+move.from,to=+move.to;
    const legal=checkersMoves(s.board,pIndex,s.mustFrom);
    const m=legal.find(x=>x.from===from&&x.to===to);
    if(!m)return legal.some(x=>x.capture)?'الأكل إجباري أو الحركة غير قانونية':'حركة غير قانونية';
    let v=s.board[from];const wasKing=v==='P'||v==='C';s.board[from]='';if(m.capture!==undefined)s.board[m.capture]='';
    if(v==='p'&&to<8)v='P';if(v==='c'&&to>=56)v='C';
    s.board[to]=v;match.moves++;
    const justPromoted=!wasKing&&(v==='P'||v==='C'); const more=m.capture!==undefined&&!justPromoted?checkersMoves(s.board,pIndex,to).filter(x=>x.capture!==undefined):[];
    if(more.length){s.mustFrom=to;match.turn=me.id;}
    else{
      s.mustFrom=null;
      const otherPieces=s.board.filter(x=>pIndex===0?(x==='c'||x==='C'):(x==='p'||x==='P')).length;
      if(!otherPieces||!checkersMoves(s.board,1-pIndex).length)finishGameMatch(match,me.id,'win');
      else match.turn=other;
    }
  }else if(match.game==='crazy'){
    const hand=s.hands[me.id]||[],top=s.discard[s.discard.length-1];
    const playable=card=>card.r==='8'||card.s===s.activeSuit||card.r===top.r;
    if(move.action==='draw'){
      if(!s.deck.length){
        if(s.discard.length<=1)return 'خلصت الرزمة';
        const keep=s.discard.pop();s.deck=shuffle(s.discard);s.discard=[keep];
      }
      hand.push(s.deck.pop());s.hands[me.id]=hand;match.moves++;
      s.lastAction=me.name+' سحب بطاقة';match.turn=other;
    }else{
      const i=+move.index,card=hand[i];
      if(!card||!playable(card))return 'بطاقة غير قانونية — طابِق النوع أو الرقم أو العب 8';
      let suit=card.s;
      if(card.r==='8'){
        suit=String(move.suit||'');
        if(!['♠','♥','♦','♣'].includes(suit))return 'اختر النوع الجديد بعد لعب 8';
      }
      hand.splice(i,1);s.hands[me.id]=hand;s.discard.push(card);s.activeSuit=suit;match.moves++;
      s.lastAction=me.name+' لعب '+card.r+card.s+(card.r==='8'?' وغيّر النوع إلى '+suit:'');
      if(!hand.length)finishGameMatch(match,me.id,'win');
      else match.turn=other;
    }
  }else if(match.game==='memory'){
    const i=+move.index;
    if(!(i>=0&&i<16)||s.matched[i]||s.selected===i)return 'اختر بطاقة مقلوبة أخرى';
    match.moves++;
    if(s.selected===null||s.selected===undefined){s.selected=i;s.lastPair=null;}
    else{
      const first=s.selected;s.selected=null;
      const matched=s.cards[first]===s.cards[i];
      s.lastPair={indices:[first,i],matched,by:me.id,revealUntil:now()+1600};
      if(matched){
        s.matched[first]=true;s.matched[i]=true;s.scores[me.id]=(s.scores[me.id]||0)+1;
        if(s.matched.every(Boolean)){
          const a=s.scores[match.players[0]]||0,b=s.scores[match.players[1]]||0;
          if(a===b)finishGameMatch(match,null,'draw',true);
          else finishGameMatch(match,a>b?match.players[0]:match.players[1],'win');
        }else match.turn=me.id;
      }else match.turn=other;
    }
  }else if(match.game==='dice'){
    if(move.action!=='roll')return 'ارمِ النرد';
    const roll=1+Math.floor(Math.random()*6);
    s.scores[me.id]=(s.scores[me.id]||0)+roll;s.lastRoll=roll;s.lastBy=me.id;match.moves++;
    if(s.scores[me.id]>=s.target)finishGameMatch(match,me.id,'win');
    else match.turn=roll===6?me.id:other;
  }else return 'لعبة غير معروفة';
  match.updatedAt=now();match.lastSeen[me.id]=now();if(match.status==='active')match.version=(+match.version||1)+1;
  return '';
}

// ---------- API ----------
async function api(req,res,url){
  const parts=url.pathname.split('/').filter(Boolean);
  const route=parts.slice(1).join('/'), method=req.method, me=currentUser(req);
  const body=method==='POST'?await readBody(req):{};
  const needAuth=()=>{ if(!me){send(res,401,{error:'سجّل دخولك أولًا'});return true;} return false; };
  publishDuePosts();
  if(me && route!=='heartbeat') touch(me, body.communityId||null);

  if(route==='health') return send(res,200,{ok:true,store:pool?'postgres':'local',communities:state.communities.length});
  if(route==='site-status'&&method==='GET') return send(res,200,{site:siteStatusView()});
  if(route==='auth/config'&&method==='GET') return send(res,200,{googleClientId:GOOGLE_CLIENT_ID});
  // Developer settings: owner account only. Every developer endpoint
  // rejects anyone else with 403 and leaves no trace in their data.
  if(route==='developer'||route.startsWith('developer/')){
    if(!isCoinOwner(me))return send(res,403,{error:'هذه الأداة غير متاحة لحسابك'});
    if(route==='developer'&&method==='GET')return send(res,200,{developer:developerData(me)});
    if(route==='developer/reset-checkin'&&method==='POST'){
      const target=userById(+body.userId),cid=+body.communityId;
      const membership=target?memberOf(target.id,cid):null;
      if(!target||!membership||membership.status==='banned')return send(res,404,{error:'العضو أو المجتمع غير موجود'});
      if(!resetCheckinToday(target,membership))return send(res,400,{error:'هذا العضو ما سجل حضوره اليوم في هذا المجتمع'});
      save();return send(res,200,{ok:true,userId:target.id,communityId:cid,developer:developerData(me)});
    }
    if(route==='developer/gift-coins'&&method==='POST'){
      const target=userById(+body.userId),amount=Math.trunc(+body.amount||0),message=clean(body.message,160);
      if(!target)return send(res,404,{error:'العضو غير موجود'});
      if(!Number.isSafeInteger(amount)||amount<1||amount>Number.MAX_SAFE_INTEGER-(+target.coins||0))
        return send(res,400,{error:'أدخل مبلغًا موجبًا صحيحًا من العملات'});
      // Developer gift: credited from nowhere, never deducted from the owner.
      changeCoins(target,amount,{type:'developer-gift',title:'هدية من المطور',
        description:message||'هدية من مطور Saudimino',counterpartyId:me.id,gift:true});
      notify(target.id,'gift','وصلك هدية من المطور: '+amount+' عملة'+(message?' — '+message:''),'wallet',null);
      save();return send(res,201,{ok:true,userId:target.id,added:amount,developer:developerData(me)});
    }
    if(route==='developer/role-trial'&&method==='POST'){
      // Role trial for the owner account only: switch my own role in one
      // of my communities to try each rank's powers live. The original
      // role is stored on my account (server-only) and restoring puts it
      // back exactly, including the community agency.
      const cid=+body.communityId,role=clean(body.role,20);
      const comm=state.communities.find(c=>c.id===cid);
      const mine=memberOf(me.id,cid);
      if(!comm||!mine||mine.status==='banned')return send(res,404,{error:'اختر مجتمعًا من عضوياتك'});
      if(!['agent','leader','curator','member'].includes(role))return send(res,400,{error:'دور غير صحيح'});
      me.devRoleTrials=(me.devRoleTrials&&typeof me.devRoleTrials==='object')?me.devRoleTrials:{};
      let trial=me.devRoleTrials[cid];
      if(!trial){
        if(mine.role===role)return send(res,400,{error:'هذا دورك الحالي أصلًا في هذا المجتمع'});
        trial={originalRole:mine.role,displacedAgentId:null,startedAt:now()};
        me.devRoleTrials[cid]=trial;
      }
      if(role==='agent'){
        const current=state.memberships.find(m=>m.communityId===cid&&m.role==='agent'&&m.status!=='banned'&&m.userId!==me.id);
        if(current){trial.displacedAgentId=current.userId;current.role='leader';
          logAudit(cid,me.id,'developer-role-trial-displace','user',current.userId,'تجربة دور وكيل المجتمع');}
        comm.ownerId=me.id;
      }else if(trial.displacedAgentId){
        const displaced=memberOf(trial.displacedAgentId,cid);
        if(displaced&&displaced.status!=='banned'&&!state.memberships.some(m=>m.communityId===cid&&m.role==='agent'&&m.status!=='banned'&&m.userId!==me.id)){
          displaced.role='agent';comm.ownerId=displaced.userId;}
        trial.displacedAgentId=null;
      }
      mine.role=role;
      if(role!=='agent'&&trial.originalRole==='agent')comm.ownerId=me.id; // agency stays reserved for restore
      logAudit(cid,me.id,'developer-role-trial','user',me.id,'تجربة دور: '+role+' (الأصلي: '+trial.originalRole+')');
      save();return send(res,200,{ok:true,communityId:cid,role,originalRole:trial.originalRole,developer:developerData(me)});
    }
    if(route==='developer/role-trial/restore'&&method==='POST'){
      const cid=+body.communityId;
      const comm=state.communities.find(c=>c.id===cid);
      const trial=me.devRoleTrials&&me.devRoleTrials[cid];
      if(!comm||!trial)return send(res,404,{error:'لا توجد تجربة دور نشطة في هذا المجتمع'});
      let mine=memberOf(me.id,cid);
      if(!mine){mine={userId:me.id,communityId:cid,role:'member',rep:0,checkins:[],status:'active',mutedUntil:0,warnings:0,notifyMuted:false,joinedAt:now()};
        state.memberships.push(mine);}
      mine.status='active';mine.mutedUntil=0;
      if(trial.displacedAgentId&&trial.originalRole!=='agent'){
        const displaced=memberOf(trial.displacedAgentId,cid);
        if(displaced&&displaced.status!=='banned'){displaced.role='agent';comm.ownerId=displaced.userId;}
      }
      mine.role=trial.originalRole;
      if(trial.originalRole==='agent')comm.ownerId=me.id;
      // Keep exactly one agent: if the displaced agent is gone and the
      // restored role is not agent, promote the senior leader/member.
      if(!state.memberships.some(m=>m.communityId===cid&&m.role==='agent'&&m.status!=='banned')){
        const cand=state.memberships.filter(m=>m.communityId===cid&&m.status!=='banned'&&m.userId!==me.id)
          .sort((a,b)=>(roleRank(b.role)-roleRank(a.role))||(a.joinedAt-b.joinedAt))[0]||mine;
        cand.role='agent';comm.ownerId=cand.userId;
      }
      delete me.devRoleTrials[cid];
      logAudit(cid,me.id,'developer-role-trial-restore','user',me.id,'استعادة الدور الأصلي: '+trial.originalRole);
      save();return send(res,200,{ok:true,communityId:cid,role:mine.role,developer:developerData(me)});
    }
    if(route==='developer/announcement'&&method==='POST'){
      state.site.announcement={text:clean(body.text,500),updatedAt:now()};
      save();return send(res,200,{ok:true,site:siteStatusView(),developer:developerData(me)});
    }
    if(route==='developer/maintenance'&&method==='POST'){
      state.site.maintenance={enabled:!!body.enabled,message:clean(body.message,500),updatedAt:now()};
      save();return send(res,200,{ok:true,site:siteStatusView(),developer:developerData(me)});
    }
    return send(res,404,{error:'غير موجود'});
  }
  // Temporary maintenance: everyone except the owner is locked out of the
  // API (health, site-status, login and logout stay reachable so the owner
  // can sign in and switch it off; login itself rejects non-owners below).
  if(state.site&&state.site.maintenance&&state.site.maintenance.enabled&&!isCoinOwner(me)
     &&!['login','logout','me','auth/google'].includes(route)){
    return send(res,503,{error:'الموقع في صيانة مؤقتة',maintenance:true,site:siteStatusView()});
  }
  if(route==='music/audius/search'&&method==='GET'){
    if(needAuth())return;
    const q=clean(url.searchParams.get('q'),100);
    if(q.length<2)return send(res,400,{error:'اكتب كلمتين على الأقل للبحث في Audius'});
    try{
      const headers=process.env.AUDIUS_API_KEY?{'x-api-key':process.env.AUDIUS_API_KEY}:{};
      const data=await fetchJson('https://api.audius.co/v1/tracks/search?query='+encodeURIComponent(q)+'&limit=20&app_name=Saudimino',headers);
      const tracks=(Array.isArray(data&&data.data)?data.data:[]).map(t=>({
        source:'audius',id:String(t.id||''),title:clean(t.title,160),
        artist:clean(t.user&&(t.user.name||t.user.handle),120),
        artwork:safeHttpsUrl(t.artwork&&(t.artwork['480x480']||t.artwork['150x150']||t.artwork['1000x1000'])),
        duration:Math.max(0,Math.round(+t.duration||0)),
        streamUrl:'https://api.audius.co/v1/tracks/'+encodeURIComponent(String(t.id||''))+'/stream?app_name=Saudimino',
        externalUrl:safeHttpsUrl(t.permalink&&('https://audius.co'+t.permalink))||'https://audius.co'
      })).filter(t=>/^[A-Za-z0-9_-]{3,60}$/.test(t.id)&&t.title);
      return send(res,200,{tracks});
    }catch(e){
      return send(res,502,{error:'تعذر الاتصال بـAudius الآن — جرّب مرة ثانية بعد شوي'});
    }
  }
  if(route==='music/spotify'&&method==='GET'){
    if(needAuth())return;
    const raw=clean(url.searchParams.get('url'),500);
    const m=raw.match(/(?:open\.spotify\.com\/(?:intl-[a-z]{2}\/)?track\/|spotify:track:)([A-Za-z0-9]{22})/i);
    if(!m)return send(res,400,{error:'الصق رابط أغنية Spotify صحيحًا من زر المشاركة'});
    const id=m[1],externalUrl='https://open.spotify.com/track/'+id;
    let title='Spotify track',artist='',artwork='';
    try{
      const o=await fetchJson('https://open.spotify.com/oembed?url='+encodeURIComponent(externalUrl));
      title=clean(o&&o.title,160)||title;artist=clean(o&&o.author_name,120);artwork=safeHttpsUrl(o&&o.thumbnail_url);
    }catch(e){/* Embed still works from the validated track id. */}
    return send(res,200,{track:{source:'spotify',id,title,artist,artwork,duration:0,streamUrl:'',externalUrl,
      embedUrl:'https://open.spotify.com/embed/track/'+id+'?utm_source=generator&theme=0'}});
  }

  if(route==='signup'&&method==='POST'){
    const name=clean(body.name,40),email=clean(body.email,120).toLowerCase(),pass=String(body.password||'');
    if(name.length<2) return send(res,400,{error:'الاسم قصير'});
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return send(res,400,{error:'إيميل غير صحيح'});
    if(pass.length<6) return send(res,400,{error:'كلمة المرور 6 أحرف على الأقل'});
    if(state.users.some(u=>u.email===email)) return send(res,409,{error:'الإيميل مسجل من قبل، سجّل دخولك'});
    const salt=crypto.randomBytes(16).toString('hex');
    let username=normalizeUsername(body.username||email.split('@')[0].replace(/[^a-z0-9_]/gi,'_'));
    if(!validUsername(username)) username='@user'+(state.seq.user+1);
    if(state.users.some(u=>normalizeUsername(u.username)===username)) return send(res,409,{error:'اسم المستخدم هذا مستخدم من قبل، جرّب غيره',field:'username'});
    const user={id:nextId('user'),name,username,email,signupMethod:'email',googleLinkedAt:0,lastLoginAt:now(),salt,passHash:hashPass(pass,salt),
      bio:'',color:'#7c5cff',accent:'#7c5cff',avatar:'',cover:'',bg:'',note:{text:'',color:'#ffffff'},frame:'',nameStyle:'',bubble:'',effect:'',plusUntil:0,coins:0,supporterPoints:0,owned:[],title:'',music:'',visibility:'visible',language:(body.language==='en'||body.language==='ar')?body.language:'ar',
      badges:[],gallery:[],tint:false,activity:[],activityTotals:{},dailyClaim:'',lastSeen:now(),lastActivityAt:0,lastHeartbeatAt:0,heartbeatSession:'',activityRemainderMs:0,heartbeatCommunityId:null,createdAt:now()};
    state.users.push(user); changeCoins(user,100,{type:'welcome',title:'عملات ترحيبية',description:'رصيد بداية حسابك في Saudimino'}); touch(user,null); save();
    return send(res,201,{user:publicUser(user,user.id)},startSession(user.id));
  }
  if(route==='login'&&method==='POST'){
    const email=clean(body.email,120).toLowerCase(),pass=String(body.password||'');
    const user=state.users.find(u=>u.email===email);
    if(!user||!user.salt||!user.passHash||hashPass(pass,user.salt)!==user.passHash) return send(res,401,{error:'الإيميل أو كلمة المرور غير صحيحة'});
    if(state.site&&state.site.maintenance&&state.site.maintenance.enabled&&!isCoinOwner(user))
      return send(res,503,{error:'الموقع في صيانة مؤقتة',maintenance:true,site:siteStatusView()});
    if(body.language==='en'||body.language==='ar')user.language=body.language;
    touch(user,null); save();
    return send(res,200,{user:publicUser(user,user.id)},startSession(user.id));
  }
  if(route==='auth/google'&&method==='POST'){
    let claims;
    try{claims=await verifyGoogleIdToken(body.credential);}
    catch(e){return send(res,e.status||401,{error:e.message});}
    try{
      const r=googleSignIn(claims,{language:body.language,languageChosen:body.languageChosen===true});
      return send(res,r.created?201:200,{user:publicUser(r.user,r.user.id),created:r.created,linked:r.linked},startSession(r.user.id));
    }catch(e){
      return send(res,e.status||401,{error:e.message,...(e.maintenance?{maintenance:true,site:siteStatusView()}:{})});
    }
  }
  if(route==='logout'&&method==='POST'){
    const m=(req.headers.cookie||'').match(/sid=([a-f0-9]+)/);
    if(m) state.sessions=state.sessions.filter(s=>s.tokenHash!==tokenHash(m[1]));
    save(); return send(res,200,{ok:true},{'Set-Cookie':'sid=; HttpOnly; Path=/; Max-Age=0'});
  }
  if(route==='me') return send(res,200,{user:publicUser(me,me&&me.id)});
  if(route==='heartbeat'&&method==='POST'){
    if(needAuth())return;
    // Interaction minutes. The client beats every 15s from an independent
    // timer; the server credits the real elapsed interval (capped at 45s
    // per beat so sleep/idle gaps cannot mint minutes), keeps the sub-minute
    // remainder, and lets only one tab/session own the clock at a time.
    const t=now();
    const visible=body.visible!==false;
    if(visible)me.lastSeen=t;
    const activeAge=+body.activeAgeMs;
    const eligible=visible&&(body.inLive===true||(Number.isFinite(activeAge)&&activeAge>=0&&activeAge<=120000));
    const cid=body.communityId?+body.communityId:null;
    const validCid=cid&&activeMember(me.id,cid)?cid:null;
    const sessionId=clean(body.sessionId,80);
    const minutesPayload=credited=>({ok:true,coins:me.coins,credited,
      communityId:validCid,minutes24:minutesIn(me,864e5,validCid),
      minutes7:minutesIn(me,7*864e5,validCid),
      minutesAll:validCid?((me.activityTotals||{})[validCid]||0):((me.activityTotals||{}).total||0),
      totalMinutes24:minutesIn(me,864e5,null)});
    if(sessionId&&me.heartbeatSession&&me.heartbeatSession!==sessionId&&t-(me.lastHeartbeatAt||0)<40000){
      save();return send(res,200,{...minutesPayload(0),owned:false});
    }
    const prevCid=me.heartbeatCommunityId&&activeMember(me.id,me.heartbeatCommunityId)?me.heartbeatCommunityId:null;
    const elapsed=me.lastHeartbeatAt?t-me.lastHeartbeatAt:0;
    let credited=0;
    if(eligible&&elapsed>0){
      const countedMs=Math.min(elapsed,45000);
      const total=(+me.activityRemainderMs||0)+countedMs;
      let minutes=Math.floor(total/60000);
      me.activityRemainderMs=total-minutes*60000;
      const attrCid=prevCid||validCid;
      if(minutes>0){
        const today=dayStr();
        const todayEntries=(me.activity||[]).filter(a=>dayStr(a.t)===today);
        const totalToday=todayEntries.reduce((sum,a)=>sum+(a.minutes||0),0);
        const commToday=attrCid?todayEntries.filter(a=>a.communityId===attrCid).reduce((sum,a)=>sum+(a.minutes||0),0):0;
        credited=Math.min(minutes,Math.max(0,720-totalToday),attrCid?Math.max(0,480-commToday):minutes);
        if(credited<minutes)me.activityRemainderMs=Math.min(59999,me.activityRemainderMs+(minutes-credited)*60000);
        if(credited>0){
          me.activity.push({t,minutes:credited,communityId:attrCid});
          me.activity=me.activity.filter(a=>t-a.t<8*864e5).slice(-3000);
          me.activityTotals=me.activityTotals||{};
          me.activityTotals.total=(me.activityTotals.total||0)+credited;
          if(attrCid){
            me.activityTotals[attrCid]=(me.activityTotals[attrCid]||0)+credited;
            const before=commToday,after=commToday+credited;
            const milestones=Math.floor(after/10)-Math.floor(before/10);
            for(let k=1;k<=milestones;k++)
              awardRep(me.id,attrCid,1,'activity','activity:'+today+':'+attrCid+':'+(Math.floor(before/10)+k));
          }
        }
      }
    }
    me.lastHeartbeatAt=t;
    if(sessionId)me.heartbeatSession=sessionId;
    me.heartbeatCommunityId=validCid;
    save();return send(res,200,{...minutesPayload(credited),owned:true});
  }
  if(route==='bootstrap'&&method==='GET'){
    const comms=state.communities.filter(c=>!c.archived||(me&&isLeader(me.id,c.id))).slice().sort((a,b)=>communityActivity(b).activityScore-communityActivity(a).activityScore||state.memberships.filter(m=>m.communityId===b.id).length-state.memberships.filter(m=>m.communityId===a.id).length).map(c=>communityView(c,me&&me.id));
    const visiblePosts=state.posts.filter(p=>canSeePost(p,me&&me.id)&&!((state.communities.find(c=>c.id===p.communityId)||{}).archived)&&(!me||!hasBlocked(me.id,p.authorId)));
    const feed=visiblePosts.slice().sort((a,b)=>(b.pinned-a.pinned)||(b.createdAt-a.createdAt)).slice(0,50).map(p=>postView(p,me&&me.id));
    const globalFeatured=visiblePosts.slice().sort((a,b)=>postEngagement(b)-postEngagement(a)||b.createdAt-a.createdAt).slice(0,8).map(p=>postView(p,me&&me.id));
    const featuredCommunities=comms.slice(0,8);
    const highlights=state.users.slice().sort((a,b)=>(presenceOnline(b,me&&me.id)-presenceOnline(a,me&&me.id))||((canSeePresence(b,me&&me.id)?b.lastSeen:0)-(canSeePresence(a,me&&me.id)?a.lastSeen:0))).slice(0,12).map(u=>publicUser(u,me&&me.id));
    return send(res,200,{user:publicUser(me,me&&me.id),site:siteStatusView(),communities:comms,featuredCommunities,globalFeatured,feed,featured:feed.slice().sort((a,b)=>b.likes-a.likes).slice(0,5),plusPlan:PLUS_PLAN,stickers:STICKERS.map(st=>({...st,owned:st.price===0||me.owned.includes(st.packId)})),stickerPacks:stickerPacksFor(me),repRules:REP_RULES,permissions:PERMISSIONS,
      highlights,store:STORE,
      notifications:me?state.notifications.filter(n=>n.toId===me.id).sort((a,b)=>b.createdAt-a.createdAt).slice(0,50):[],
      unread:me?state.notifications.filter(n=>n.toId===me.id&&!n.read).length:0});
  }
  if(route==='notifications/read'&&method==='POST'){ if(needAuth())return; const cid=body.communityId?+body.communityId:null; state.notifications.forEach(n=>{if(n.toId===me.id&&(!cid||n.communityId===cid))n.read=true;}); save(); return send(res,200,{ok:true,communityId:cid}); }
  if(route==='search'&&method==='GET'){
    const q=clean(url.searchParams.get('q'),60).toLowerCase();
    const scopeId=url.searchParams.get('communityId')?+url.searchParams.get('communityId'):null;
    const scope=scopeId?state.communities.find(c=>c.id===scopeId):null;
    if(scopeId&&(!scope||!me||!activeMember(me.id,scopeId)))return send(res,403,{error:'البحث داخل المجتمع للأعضاء فقط'});
    const memberIds=scope?new Set(state.memberships.filter(m=>m.communityId===scope.id&&m.status!=='banned').map(m=>m.userId)):null;
    return send(res,200,{scopeCommunityId:scopeId,
      communities:state.communities.filter(c=>(scope?c.id===scope.id:!c.archived)&&(c.name+c.tagline).toLowerCase().includes(q)).map(c=>communityView(c,me&&me.id)),
      users:state.users.filter(u=>(!memberIds||memberIds.has(u.id))&&(u.name+u.username).toLowerCase().includes(q)).slice(0,20).map(u=>scope?memberView(memberOf(u.id,scope.id),me.id):publicUser(u,me&&me.id)),
      posts:state.posts.filter(p=>canSeePost(p,me&&me.id)&&(!scope||p.communityId===scope.id)&&!((state.communities.find(c=>c.id===p.communityId)||{}).archived)&&(!me||!hasBlocked(me.id,p.authorId))&&(p.title+' '+p.body+' '+(p.keywords||[]).join(' ')+' '+(p.infoFields||[]).map(f=>f.label+' '+f.value).join(' ')).toLowerCase().includes(q)).slice(0,20).map(p=>postView(p,me&&me.id))});
  }
  // profile (global)
  if(route==='profile'&&method==='POST'){
    if(needAuth())return;
    // Global profile: its own data, fully separate from every community profile.
    const gp=me.globalProfile||(me.globalProfile={});
    if(body.name!==undefined){const n=clean(body.name,40);if(n.length<2)return send(res,400,{error:'الاسم قصير',field:'name'});gp.name=n;}
    if(body.bio!==undefined)gp.bio=clean(body.bio,500);
    if(body.title!==undefined)gp.title=clean(body.title,60);
    if(body.accent!==undefined){if(!isColor(body.accent))return send(res,400,{error:'لون الاسم غير صحيح',field:'accent'});gp.accent=body.accent;}
    if(body.avatar!==undefined){if(body.avatar!==''&&!isImg(body.avatar))return send(res,400,{error:'صورة البروفايل غير صالحة أو كبيرة جدًا',field:'avatar'});gp.avatar=body.avatar;}
    if(body.cover!==undefined){if(!(body.cover===''||isImg(body.cover)||isColor(body.cover)))return send(res,400,{error:'الغلاف غير صالح',field:'cover'});gp.cover=body.cover;}
    if(body.profileSong!==undefined){
      const parsed=sanitizeProfileSong(body.profileSong);
      if(parsed.error)return send(res,400,{error:parsed.error,field:'profileSong'});
      gp.profileSong=parsed.song;gp.music=parsed.song?parsed.song.title:'';
    }else if(body.music!==undefined){
      const legacy=clean(body.music,200);
      if(!gp.profileSong||legacy===(gp.profileSong.title||''))gp.music=legacy;
      else if(!legacy&&gp.profileSong&&gp.profileSong.source==='legacy'){gp.music='';gp.profileSong=null;}
    }
    if(body.donationCoinVisible!==undefined)gp.donationCoinVisible=!!body.donationCoinVisible;
    save();return send(res,200,{user:publicUser(me,me.id),globalProfile:globalProfileView(me)});
  }
  if(route==='profile/privacy'&&method==='GET'){
    if(needAuth())return;
    return send(res,200,{visibility:me.visibility,blocked:state.blocks.filter(b=>b.fromId===me.id).map(b=>publicUser(userById(b.toId),me.id)).filter(Boolean)});
  }
  if(route==='profile/privacy'&&method==='POST'){
    if(needAuth())return;
    if(body.visibility!=='visible'&&body.visibility!=='invisible')return send(res,400,{error:'حالة الظهور غير صالحة'});
    me.visibility=body.visibility;me.lastSeen=now();save();
    return send(res,200,{visibility:me.visibility,user:publicUser(me,me.id)});
  }
  if(route==='profile/language'&&method==='POST'){
    if(needAuth())return;
    if(body.language!=='ar'&&body.language!=='en')return send(res,400,{error:'لغة غير صالحة'});
    me.language=body.language;save();
    return send(res,200,{language:me.language,user:publicUser(me,me.id)});
  }
  const um=route.match(/^users\/(\d+)(\/(follow|follows|wall|block))?$/);
  if(um){
    const u=userById(+um[1]); if(!u) return send(res,404,{error:'المستخدم غير موجود'});
    if(!um[3]&&method==='GET'){
      const memberships=state.memberships.filter(m=>m.userId===u.id).map(m=>({...memberView(m,me&&me.id),community:communityView(state.communities.find(c=>c.id===m.communityId),me&&me.id)}));
      return send(res,200,{user:publicUser(u,me&&me.id),globalProfile:globalProfileView(u),memberships,
        posts:(me&&hasBlocked(me.id,u.id)?[]:state.posts.filter(p=>p.authorId===u.id&&canSeePost(p,me&&me.id))).sort((a,b)=>b.createdAt-a.createdAt).map(p=>postView(p,me&&me.id)),
        wall:state.wall.filter(w=>w.toId===u.id).sort((a,b)=>b.createdAt-a.createdAt).map(w=>({...w,author:publicUser(userById(w.fromId),me&&me.id)}))});
    }
    if(needAuth())return;
    if(um[3]==='follows'&&method==='GET'){
      const cid=url.searchParams.get('communityId')?+url.searchParams.get('communityId'):null;
      if(cid&&!activeMember(me.id,cid))return send(res,403,{error:'قوائم المتابعة بسياق هذا المجتمع للأعضاء فقط'});
      const followers=visibleFollowEdges(u.id,me.id,'followers').map(e=>followUserView(e.userId,me.id,cid,e.createdAt)).filter(Boolean);
      const following=visibleFollowEdges(u.id,me.id,'following').map(e=>followUserView(e.userId,me.id,cid,e.createdAt)).filter(Boolean);
      return send(res,200,{user:followUserView(u.id,me.id,cid),communityId:cid,followers,following,
        counts:{followers:followers.length,following:following.length}});
    }
    if(um[3]==='follow'&&method==='POST'){
      if(u.id===me.id) return send(res,400,{error:'ما تقدر تتابع نفسك'});
      const i=state.follows.findIndex(f=>f.fromId===me.id&&f.toId===u.id);
      if(i>=0) state.follows.splice(i,1);
      else{
        if(eitherBlocked(me.id,u.id)) return send(res,403,{error:'الحظر يمنع المتابعة'});
        state.follows.push({fromId:me.id,toId:u.id,createdAt:now()}); notify(u.id,'follow',me.name+' بدأ بمتابعتك');
      }
      save(); return send(res,200,{user:publicUser(u,me.id),isFollowing:i<0});
    }
    if(um[3]==='block'&&method==='POST'){
      if(u.id===me.id) return send(res,400,{error:'ما تقدر تحظر نفسك'});
      const want=body.blocked===undefined?!hasBlocked(me.id,u.id):!!body.blocked;
      state.blocks=state.blocks.filter(x=>!(x.fromId===me.id&&x.toId===u.id));
      if(want) state.blocks.push({fromId:me.id,toId:u.id,createdAt:now()});
      save(); return send(res,200,{blocked:want,user:publicUser(u,me.id)});
    }
    if(um[3]==='wall'&&method==='POST'){
      const text=clean(body.body,500); if(!text) return send(res,400,{error:'اكتب شيئًا'});
      state.wall.push({id:nextId('wall'),fromId:me.id,toId:u.id,body:text,createdAt:now()});
      notify(u.id,'wall',me.name+' كتب على حائطك'); save(); return send(res,201,{ok:true});
    }
  }
  if(route==='report'&&method==='POST'){
    if(needAuth())return;
    const targetType=['post','user','message','game-chat','room'].includes(body.targetType)?body.targetType:'';
    const targetId=+body.targetId, reason=clean(body.reason,300)||'إبلاغ عام';
    if(!targetType||!targetId) return send(res,400,{error:'حدد العنصر المُبلّغ عنه'});
    let targetUserId=null,exists=false;
    if(targetType==='user'){exists=!!userById(targetId);targetUserId=targetId;}
    if(targetType==='room'){const r=state.rooms.find(x=>x.id===targetId);exists=!!r;targetUserId=r?r.hostId:null;if(r)body.communityId=r.communityId;}
    if(targetType==='post'){const p=state.posts.find(x=>x.id===targetId);exists=!!p;targetUserId=p?p.authorId:null;}
    if(targetType==='message'){
      const m=state.messages.find(x=>x.id===targetId)||state.dms.flatMap(d=>d.messages||[]).find(x=>x.id===targetId);
      exists=!!m;targetUserId=m?m.authorId:null;
    }
    if(targetType==='game-chat'){
      const match=state.gameMatches.find(x=>x.id===+body.matchId);
      const m=match&&(match.chat||[]).find(x=>x.id===targetId);
      exists=!!m&&match.players.includes(me.id);targetUserId=m?m.authorId:null;
      if(match)body.communityId=match.communityId;
    }
    if(!exists) return send(res,404,{error:'العنصر غير موجود'});
    if(targetUserId===me.id) return send(res,400,{error:'ما تقدر تبلّغ عن نفسك'});
    let reportCommunityId=body.communityId?+body.communityId:null;
    if(targetType==='post'){const p=state.posts.find(x=>x.id===targetId);reportCommunityId=p?p.communityId:reportCommunityId;}
    if(targetType==='message'){const m=state.messages.find(x=>x.id===targetId);const r=m?state.rooms.find(x=>x.id===m.roomId):null;reportCommunityId=r?r.communityId:reportCommunityId;}
    const report={id:nextId('report'),reporterId:me.id,communityId:reportCommunityId,targetType,targetId,targetUserId,reason,status:'open',createdAt:now()};
    state.reports.push(report);
    if(reportCommunityId){
      const comm=state.communities.find(c=>c.id===reportCommunityId);
      state.memberships.filter(m=>m.communityId===reportCommunityId&&['agent','leader','curator'].includes(m.role)&&m.status!=='banned'&&m.userId!==me.id)
        .forEach(m=>notify(m.userId,'report','بلاغ جديد للمراجعة في '+(comm?comm.name:'المجتمع')+': '+reason,'',reportCommunityId));
    }
    save();
    return send(res,201,{report});
  }
  if(route==='my-reports'&&method==='GET'){
    if(needAuth())return;
    return send(res,200,{reports:state.reports.filter(r=>r.reporterId===me.id).sort((a,b)=>b.createdAt-a.createdAt)});
  }
  const reportResolve=route.match(/^reports\/(\d+)\/resolve$/);
  if(reportResolve&&method==='POST'){
    if(needAuth())return;
    const report=state.reports.find(r=>r.id===+reportResolve[1]);
    if(!report)return send(res,404,{error:'البلاغ غير موجود'});
    if(!report.communityId||!isMod(me.id,report.communityId))return send(res,403,{error:'مراجعة البلاغات لوكيل المجتمع والقادة والمنسقين فقط'});
    report.status=['resolved','dismissed','open'].includes(body.status)?body.status:'resolved';
    report.resolvedBy=me.id;report.resolvedAt=now();report.resolution=clean(body.resolution,300);
    logAudit(report.communityId,me.id,'report-'+report.status,'report',report.id,report.resolution);
    save();return send(res,200,{report});
  }
  // wallet: coin ledger, subscriptions, history, gifts. No real-money gateway yet.
  if(route==='wallet'&&method==='GET'){
    if(needAuth())return;
    return send(res,200,{wallet:walletData(me)});
  }
  if(route==='wallet/buy-pack'&&method==='POST'){
    if(needAuth())return;
    const pack=COIN_PACKS.find(x=>x.id===body.packId);
    if(!pack)return send(res,404,{error:'حزمة العملات غير موجودة'});
    return send(res,402,{error:'الدفع الحقيقي غير مفعّل بعد — ما انخصم منك شيء وما انضافت عملات. بنربط بوابة الدفع لاحقًا.',paymentEnabled:false,pack,coins:me.coins});
  }
  if(route==='wallet/gift'&&method==='POST'){
    if(needAuth())return;
    if(body.roomId){const pr=state.rooms.find(r=>r.id===+body.roomId);if(pr&&pr.propsEnabled===false)return send(res,403,{error:'الهدايا والتبرع معطلة في هذه الغرفة'});}
    const to=userById(+body.userId),amount=Math.trunc(+body.amount||0);
    if(!to||to.id===me.id)return send(res,400,{error:'اختر عضوًا آخر لإرسال الهدية'});
    if(eitherBlocked(me.id,to.id))return send(res,403,{error:'ما تقدر ترسل هدية لهذا العضو'});
    if(amount<1||amount>1000)return send(res,400,{error:'مبلغ الهدية من 1 إلى 1000 عملة'});
    if(me.coins<amount)return send(res,400,{error:'عملاتك ما تكفي لإرسال الهدية'});
    const cid=body.communityId?+body.communityId:null;
    const validCid=cid&&activeMember(me.id,cid)&&activeMember(to.id,cid)?cid:null;
    changeCoins(me,-amount,{type:'gift-sent',title:'Props Sent',description:to.name,communityId:validCid,counterpartyId:to.id,gift:true});
    changeCoins(to,amount,{type:'gift-received',title:'Props Received',description:me.name,communityId:validCid,counterpartyId:me.id,gift:true});
    notify(to.id,'gift',me.name+' أرسل لك هدية '+amount+' عملة','wallet',validCid);
    save();return send(res,201,{ok:true,coins:me.coins,wallet:walletData(me)});
  }

  if(route==='wallet/donate-info'&&method==='GET'){
    if(needAuth())return;
    const to=userById(+url.searchParams.get('userId'));
    if(!to||to.id===me.id)return send(res,400,{error:'اختر عضوًا آخر للتبرع له'});
    const infoCid=url.searchParams.get('communityId')?+url.searchParams.get('communityId'):null;
    if(infoCid?!donationCoinVisibleIn(to.id,infoCid):!donationCoinVisibleGlobal(to.id))
      return send(res,403,{error:'هذا العضو أخفى عملة التبرع في بروفايله'});
    const seen=new Set(),donors=[];
    for(const x of state.coinLedger.filter(x=>x.userId===to.id&&x.type==='donation-received'&&x.counterpartyId).sort((a,b)=>b.createdAt-a.createdAt)){
      if(seen.has(x.counterpartyId))continue;
      seen.add(x.counterpartyId);
      if(donors.length<3){const d=userById(x.counterpartyId);if(d&&!eitherBlocked(me.id,d.id))donors.push(publicUser(d,me.id));}
    }
    return send(res,200,{coins:me.coins,donorCount:seen.size,donors});
  }
  if(route==='wallet/donate'&&method==='POST'){
    if(needAuth())return;
    if(body.roomId){const pr=state.rooms.find(r=>r.id===+body.roomId);if(pr&&pr.propsEnabled===false)return send(res,403,{error:'الهدايا والتبرع معطلة في هذه الغرفة'});}
    const to=userById(+body.userId),amount=Math.trunc(+body.amount||0);
    const message=clean(body.message,160);
    if(!to||to.id===me.id)return send(res,400,{error:'اختر عضوًا آخر للتبرع له'});
    if(eitherBlocked(me.id,to.id))return send(res,403,{error:'ما تقدر تتبرع لهذا العضو'});
    const reqCid=body.communityId?+body.communityId:null;
    if(reqCid?!donationCoinVisibleIn(to.id,reqCid):!donationCoinVisibleGlobal(to.id))
      return send(res,403,{error:'هذا العضو أخفى عملة التبرع في بروفايله'});
    if(!Number.isSafeInteger(amount)||amount<1)return send(res,400,{error:'مبلغ التبرع لازم يكون عملة واحدة على الأقل'});
    if(me.coins<amount)return send(res,400,{error:'عملاتك ما تكفي لإتمام التبرع'});
    const cid=body.communityId?+body.communityId:null;
    const comm=cid?state.communities.find(c=>c.id===cid):null;
    const validCid=comm&&activeMember(me.id,cid)&&activeMember(to.id,cid)?cid:null;
    // Inside a community 10% goes to the community wallet; rounding down
    // keeps recipient + community === amount, so no coin is lost.
    const communityShare=validCid?Math.floor(amount*0.10):0;
    const received=amount-communityShare;
    changeCoins(me,-amount,{type:'donation-sent',title:'تبرع مرسل',description:(message?to.name+' — '+message:to.name)+(communityShare?' (وصل '+received+' و'+communityShare+' لمحفظة المجتمع)':''),communityId:validCid,counterpartyId:to.id,gift:true});
    changeCoins(to,received,{type:'donation-received',title:'تبرع مستلم',description:message?me.name+' — '+message:me.name,communityId:validCid,counterpartyId:me.id,gift:true});
    if(validCid){
      comm.walletCoins=Math.max(0,Math.trunc(+comm.walletCoins||0))+communityShare;
      comm.donationLedger=[...(Array.isArray(comm.donationLedger)?comm.donationLedger:[]),
        {id:now()+Math.floor(Math.random()*1000),fromId:me.id,toId:to.id,amount,received,communityShare,message,createdAt:now()}].slice(-500);
    }
    notify(to.id,'gift',me.name+' تبرع لك بـ'+received+' عملة'+(communityShare?' و'+communityShare+' راحت لمحفظة المجتمع':'')+(message?' — '+message:''),'wallet',validCid);
    save();return send(res,201,{ok:true,coins:me.coins,donated:amount,received,communityShare,communityId:validCid});
  }
  if(route==='wallet/owner-mint'&&method==='POST'){
    if(needAuth())return;
    if(!isCoinOwner(me))return send(res,403,{error:'هذه الأداة غير متاحة لحسابك'});
    const amount=Math.trunc(+body.amount||0);
    if(!Number.isSafeInteger(amount)||amount<1||amount>Number.MAX_SAFE_INTEGER-(+me.coins||0))
      return send(res,400,{error:'أدخل مبلغًا موجبًا صحيحًا من العملات'});
    changeCoins(me,amount,{type:'owner-mint',title:'زيادة عملات خاصة',description:'إضافة يدوية من صاحب الحساب'});
    save();return send(res,201,{ok:true,coins:me.coins,added:amount,wallet:walletData(me)});
  }
  if(route==='wallet/owner-zero'&&method==='POST'){
    if(needAuth())return;
    if(!isCoinOwner(me))return send(res,403,{error:'هذه الأداة غير متاحة لحسابك'});
    const before=Math.max(0,Math.trunc(+me.coins||0));
    if(before>0)changeCoins(me,-before,{type:'owner-zero',title:'تصفير قروشي',description:'تصفير يدوي من صاحب الحساب — كان الرصيد '+before+' عملة',supporter:false});
    me.coins=0;
    save();return send(res,201,{ok:true,coins:0,removed:before,wallet:walletData(me)});
  }
  // store
  if(route==='store/daily'&&method==='POST'){
    if(needAuth())return;
    if(me.dailyClaim===dayStr()) return send(res,400,{error:'أخذت مكافأة اليوم، ارجع بكرة'});
    const added=isPlus(me)?100:50; me.dailyClaim=dayStr(); changeCoins(me,added,{type:'daily',title:'المكافأة اليومية',description:isPlus(me)?'مكافأة Saudimino+ المضاعفة':'مكافأة تسجيل الدخول اليومية'}); save(); return send(res,200,{coins:me.coins,added,plus:isPlus(me)});
  }
  if(route==='store/buy'&&method==='POST'){
    if(needAuth())return;
    const pack=STICKER_PACKS.find(x=>x.id===body.itemId);
    if(pack){
      if(!me.owned.includes(pack.id)){
        if(me.coins<pack.price) return send(res,400,{error:'عملاتك ما تكفي لشراء حزمة الملصقات'});
        changeCoins(me,-pack.price,{type:'sticker-pack',title:'شراء حزمة ملصقات',description:pack.name}); me.owned.push(pack.id);
      }
      save(); return send(res,200,{user:publicUser(me,me.id),stickerPacks:stickerPacksFor(me),stickers:STICKERS.map(st=>({...st,owned:st.price===0||me.owned.includes(st.packId)}))});
    }
    const item=STORE.find(i=>i.id===body.itemId); if(!item) return send(res,404,{error:'العنصر غير موجود'});
    if(item.plus&&!isPlus(me)) return send(res,403,{error:'هذا العنصر حصري لعضوية Saudimino+'});
    if(!me.owned.includes(item.id)){
      if(me.coins<item.price) return send(res,400,{error:'عملاتك ما تكفي'});
      changeCoins(me,-item.price,{type:'store',title:'شراء من المتجر',description:item.name}); me.owned.push(item.id);
      if(item.kind==='set') Object.values(item.parts||{}).forEach(id=>{if(!me.owned.includes(id))me.owned.push(id);});
    }
    equipItem(me,item);
    save(); return send(res,200,{user:publicUser(me,me.id)});
  }
  if(route==='store/equip'&&method==='POST'){
    if(needAuth())return;
    const item=STORE.find(i=>i.id===body.itemId);
    if(body.itemId===''){
      if(body.kind==='frame')me.frame=''; else if(body.kind==='bubble')me.bubble='';
      else if(body.kind==='effect')me.effect=''; else me.nameStyle='';
    }
    else if(item&&me.owned.includes(item.id)){
      if(item.plus&&!isPlus(me)) return send(res,403,{error:'انتهت عضوية Saudimino+، جدّدها لتجهيز العنصر الحصري'});
      equipItem(me,item);
    }
    else return send(res,400,{error:'ما تملك هذا العنصر'});
    save(); return send(res,200,{user:publicUser(me,me.id)});
  }
  if(route==='store/plus'&&method==='POST'){
    if(needAuth())return;
    if(me.coins<PLUS_PLAN.price) return send(res,400,{error:`تحتاج ${PLUS_PLAN.price} عملة لعضوية Saudimino+ لمدة ${PLUS_PLAN.days} يومًا`});
    changeCoins(me,-PLUS_PLAN.price,{type:'plus',title:'Saudimino+ Membership',description:'اشتراك '+PLUS_PLAN.days+' يومًا بالعملات'});
    if(!isPlus(me))me.plusSince=now();me.plusUntil=Math.max(now(),+me.plusUntil||0)+PLUS_PLAN.days*864e5;
    ['frame-plus','bubble-plus'].forEach(id=>{if(!me.owned.includes(id))me.owned.push(id);});
    me.frame='frame-plus'; me.bubble='bubble-plus';
    save(); return send(res,200,{user:publicUser(me,me.id),plusPlan:PLUS_PLAN});
  }
  // multiplayer games: real-player lobby, queue, follower invites, server matches
  if(route.startsWith('games/')&&route!=='games/reward'){
    if(needAuth())return;
    cleanupGames();
    if(route==='games/lobby'&&method==='GET'){
      const cid=url.searchParams.get('communityId')?+url.searchParams.get('communityId'):null;
      const scope=gameScope(cid,me);if(scope.error)return send(res,403,{error:scope.error});
      const followerIds=state.follows.filter(f=>f.toId===me.id).map(f=>f.fromId);
      const followingIds=state.follows.filter(f=>f.fromId===me.id).map(f=>f.toId);
      const memberIds=cid?state.memberships.filter(m=>m.communityId===cid&&m.status!=='banned').map(m=>m.userId):[];
      const candidateIds=[...new Set([...followerIds,...followingIds,...memberIds])].filter(id=>id!==me.id);
      const candidates=candidateIds.map(id=>gamePlayerView(id,me.id,cid)).filter(Boolean)
        .sort((a,b)=>(b.isMember-a.isMember)||(b.isFollower-a.isFollower)||(b.online-a.online)||a.name.localeCompare(b.name,'ar'));
      const queue=state.gameQueues.find(q=>q.userId===me.id&&q.status==='waiting'&&(q.communityId||null)===cid)||null;
      if(queue)queue.expiresAt=now()+5*60000; // staying in lobby keeps queue alive; no save on poll
      const summary=url.searchParams.get('summary')==='1';
      return send(res,200,{communityId:cid,community:summary?null:(scope.community?communityView(scope.community,me.id):null),
        games:summary?[]:GAME_IDS.map(id=>({id,...GAME_DEFS[id]})),stats:gameStats(me.id),
        candidates:summary?[]:candidates.slice(0,80),
        followers:summary?[]:candidates.filter(u=>u.isFollower).slice(0,80),following:summary?[]:candidates.filter(u=>u.isFollowing).slice(0,80),
        members:summary?[]:candidates.filter(u=>u.isMember).slice(0,80),summary,
        incomingInvites:state.gameInvites.filter(i=>i.toId===me.id&&['pending','waiting-join'].includes(i.status)&&(i.communityId||null)===cid)
          .sort((a,b)=>b.createdAt-a.createdAt).map((i,idx)=>gameInviteView(i,me.id,summary&&idx>0)),
        outgoingInvites:state.gameInvites.filter(i=>i.fromId===me.id&&['pending','waiting-join'].includes(i.status)&&(i.communityId||null)===cid)
          .sort((a,b)=>b.createdAt-a.createdAt).map((i,idx)=>gameInviteView(i,me.id,summary&&idx>0)),
        queue:gameQueueView(queue,me.id),
        activeMatches:state.gameMatches.filter(m=>m.status==='active'&&m.players.includes(me.id)&&(m.communityId||null)===cid)
          .sort((a,b)=>b.updatedAt-a.updatedAt).map(m=>gameMatchSummary(m,me.id)),
        recentMatches:state.gameMatches.filter(m=>m.status==='finished'&&m.players.includes(me.id)&&(m.communityId||null)===cid)
          .sort((a,b)=>b.finishedAt-a.finishedAt).slice(0,summary?3:10).map(m=>gameMatchSummary(m,me.id))});
    }
    if(route==='games/queue'&&method==='POST'){
      const game=String(body.game||''),cid=body.communityId?+body.communityId:null;
      if(!GAME_DEFS[game])return send(res,400,{error:'لعبة غير معروفة'});
      const scope=gameScope(cid,me);if(scope.error)return send(res,403,{error:scope.error});
      const active=state.gameMatches.find(m=>m.status==='active'&&m.game===game&&(m.communityId||null)===cid&&m.players.includes(me.id));
      if(active)return send(res,200,{match:gameMatchView(active,me.id),matched:true});
      const waiting=state.gameQueues.find(q=>q.status==='waiting'&&q.game===game&&(q.communityId||null)===cid&&q.userId!==me.id
        &&!eitherBlocked(me.id,q.userId)&&(!cid||activeMember(q.userId,cid)));
      if(waiting){
        waiting.status='matched';
        const match=createGameMatch(game,cid,waiting.userId,me.id,'queue');
        save();return send(res,201,{match:gameMatchView(match,me.id),matched:true});
      }
      let queue=state.gameQueues.find(q=>q.status==='waiting'&&q.userId===me.id&&q.game===game&&(q.communityId||null)===cid);
      if(!queue){
        queue={id:nextId('gameQueue'),userId:me.id,game,communityId:cid,status:'waiting',createdAt:now(),expiresAt:now()+5*60000};
        state.gameQueues.push(queue);
      }else queue.expiresAt=now()+5*60000;
      save();return send(res,201,{queue:gameQueueView(queue,me.id),matched:false});
    }
    if(route==='games/queue/cancel'&&method==='POST'){
      const cid=body.communityId?+body.communityId:null;
      state.gameQueues.forEach(q=>{if(q.userId===me.id&&q.status==='waiting'&&(q.communityId||null)===cid&&(!body.game||q.game===body.game))q.status='cancelled';});
      save();return send(res,200,{ok:true});
    }
    if(route==='games/invites'&&method==='POST'){
      const game=String(body.game||''),cid=body.communityId?+body.communityId:null,kind=body.kind==='followers'?'followers':'challenge';
      if(!GAME_DEFS[game])return send(res,400,{error:'لعبة غير معروفة'});
      const scope=gameScope(cid,me);if(scope.error)return send(res,403,{error:scope.error});
      const ids=[...new Set((Array.isArray(body.userIds)?body.userIds:[]).map(Number).filter(Boolean))].slice(0,10);
      if(!ids.length)return send(res,400,{error:'اختر لاعبًا واحدًا على الأقل'});
      const pendingMine=state.gameInvites.filter(i=>i.fromId===me.id&&['pending','waiting-join'].includes(i.status)).length;
      const sentHour=state.gameInvites.filter(i=>i.fromId===me.id&&now()-i.createdAt<3600e3).length;
      if(pendingMine>=20)return send(res,429,{error:'عندك دعوات معلقة كثيرة، ألغِ بعضها أولًا'});
      if(sentHour>=40)return send(res,429,{error:'وصلت حد الدعوات لهذه الساعة، جرّب بعد شوي'});
      const batchId='batch-'+now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
      const created=[],skipped=[];
      for(const targetId of ids){
        const target=userById(targetId);
        if(!target||targetId===me.id){skipped.push({userId:targetId,reason:'لاعب غير موجود'});continue;}
        if(eitherBlocked(me.id,targetId)){skipped.push({userId:targetId,reason:'الحظر يمنع الدعوة'});continue;}
        if(kind==='followers'&&!state.follows.some(f=>f.fromId===targetId&&f.toId===me.id)){
          skipped.push({userId:targetId,reason:'هذا الشخص مو من متابِعينك'});continue;
        }
        const duplicate=state.gameInvites.find(i=>i.fromId===me.id&&i.toId===targetId&&i.game===game&&(i.communityId||null)===cid&&['pending','waiting-join'].includes(i.status));
        if(duplicate){skipped.push({userId:targetId,reason:'الدعوة مرسلة ومعلقة أصلًا',inviteId:duplicate.id});continue;}
        const requiresJoin=!!cid&&!activeMember(targetId,cid);
        const inv={id:nextId('gameInvite'),batchId,fromId:me.id,toId:targetId,game,communityId:cid,kind,
          status:'pending',requiresJoin,matchId:null,createdAt:now(),expiresAt:now()+2*60000,chat:[],chatRead:{}};
        state.gameInvites.push(inv);created.push(inv);
        const comm=cid?state.communities.find(c=>c.id===cid):null;
        notify(targetId,'game-invite',requiresJoin
          ?`${me.name} دعاك للانضمام إلى مجتمع ${comm?comm.name:''} ولعب ${GAME_DEFS[game].name} معه`
          :`${me.name} دعاك للعب ${GAME_DEFS[game].name}${comm?' في مجتمع '+comm.name:''}`,
          'game-invite:'+inv.id,cid);
      }
      save();
      return send(res,created.length?201:400,{invites:created.map(i=>gameInviteView(i,me.id)),skipped,
        error:created.length?undefined:'ما انرسلت أي دعوة — راجع الأسباب'});
    }
    const invMatch=route.match(/^games\/invites\/(\d+)\/(accept|reject|cancel|chat|chat-read)$/);
    if(invMatch&&method==='POST'){
      const inv=state.gameInvites.find(i=>i.id===+invMatch[1]);
      if(!inv)return send(res,404,{error:'الدعوة غير موجودة'});
      if(invMatch[2]==='chat'||invMatch[2]==='chat-read'){
        if(![inv.fromId,inv.toId].includes(me.id))return send(res,403,{error:'هذه الدعوة مو لك'});
        if(invMatch[2]==='chat-read'){inv.chatRead=inv.chatRead||{};inv.chatRead[me.id]=(inv.chat||[]).length?(inv.chat[inv.chat.length-1].id):0;save();return send(res,200,{invite:gameInviteView(inv,me.id)});}
        if(!['pending','waiting-join'].includes(inv.status))return send(res,400,{error:'الدعوة انتهت، الشات أُغلق'});
        const added=appendGameChat(inv,me,body);if(added.error)return send(res,400,{error:added.error});
        save();return send(res,201,{invite:gameInviteView(inv,me.id),message:added.message});
      }
      if(invMatch[2]==='cancel'){
        if(inv.fromId!==me.id)return send(res,403,{error:'الداعي فقط يقدر يلغي الدعوة'});
        if(['pending','waiting-join'].includes(inv.status)){
          inv.status='cancelled';
          notify(inv.toId,'game-invite-cancelled',`${me.name} ألغى دعوة ${GAME_DEFS[inv.game].name}`,'game-invite:'+inv.id,inv.communityId);
        }
        save();return send(res,200,{invite:gameInviteView(inv,me.id)});
      }
      if(inv.toId!==me.id)return send(res,403,{error:'هذه الدعوة مو لك'});
      if(!['pending','waiting-join'].includes(inv.status))return send(res,400,{error:'الدعوة انتهت أو أُلغيت أو امتلأ المقعد'});
      if(invMatch[2]==='reject'){
        inv.status='rejected';
        notify(inv.fromId,'game-invite-rejected',`${me.name} رفض دعوة ${GAME_DEFS[inv.game].name}`,'game-invite:'+inv.id,inv.communityId);
        save();return send(res,200,{invite:gameInviteView(inv,me.id)});
      }
      if(eitherBlocked(me.id,inv.fromId))return send(res,403,{error:'الحظر يمنع بدء المباراة'});
      if(inv.communityId&&!activeMember(me.id,inv.communityId)){
        const comm=state.communities.find(c=>c.id===inv.communityId);
        if(!comm||comm.archived)return send(res,404,{error:'المجتمع غير موجود أو مؤرشف'});
        if(comm.privacy==='public'){
          const old=memberOf(me.id,comm.id);
          if(old){old.status='active';old.role=old.role||'member';}
          else state.memberships.push({userId:me.id,communityId:comm.id,role:'member',rep:0,checkins:[],status:'active',mutedUntil:0,warnings:0,notifyMuted:false,joinedAt:now()});
          inv.requiresJoin=false;
          notify(inv.fromId,'game-invite-joined',`${me.name} انضم إلى ${comm.name} وقبل دعوة ${GAME_DEFS[inv.game].name}`,'game-invite:'+inv.id,comm.id);
        }else{
          if(!state.joinRequests.some(r=>r.userId===me.id&&r.communityId===comm.id&&r.status==='pending'))
            state.joinRequests.push({id:nextId('joinRequest'),userId:me.id,communityId:comm.id,status:'pending',createdAt:now()});
          inv.status='waiting-join';inv.expiresAt=now()+24*3600e3;
          notify(inv.fromId,'game-invite-waiting-join',`${me.name} قبل الدعوة وينتظر موافقة الانضمام إلى ${comm.name}`,'game-invite:'+inv.id,comm.id);
          save();return send(res,200,{invite:gameInviteView(inv,me.id),needsJoin:true,
            message:'أرسلنا طلب انضمامك للمجتمع. إذا وافق القائد ارجع واقبل الدعوة لبدء المباراة'});
        }
      }
      if(inv.communityId&&!activeMember(inv.fromId,inv.communityId))return send(res,403,{error:'الداعي ما عاد عضوًا في المجتمع'});
      const already=state.gameMatches.find(m=>m.status==='active'&&m.game===inv.game&&(m.communityId||null)===(inv.communityId||null)&&(m.players.includes(me.id)||m.players.includes(inv.fromId)));
      if(already)return send(res,409,{error:'أحدكما عنده مباراة جارية في نفس اللعبة — أكملوها أولًا',match:gameMatchSummary(already,me.id)});
      const match=createGameMatch(inv.game,inv.communityId,inv.fromId,me.id,inv.kind==='followers'?'follower-invite':'challenge');
      match.chat=(inv.chat||[]).slice(-200);match.chatRead={...(inv.chatRead||{})};
      inv.status='accepted';inv.matchId=match.id;inv.requiresJoin=false;
      state.gameInvites.filter(i=>i.batchId===inv.batchId&&i.id!==inv.id&&['pending','waiting-join'].includes(i.status)).forEach(i=>{
        i.status='seat-filled';
        notify(i.toId,'game-invite-seat-filled',`امتلأ مقعد مباراة ${GAME_DEFS[i.game].name} — لاعب آخر قبل الدعوة قبلك`,'game-invite:'+i.id,i.communityId);
      });
      save();return send(res,201,{invite:gameInviteView(inv,me.id),match:gameMatchView(match,me.id)});
    }
    const matchRoute=route.match(/^games\/matches\/(\d+)(\/(move|resign|rematch|chat|chat-read))?$/);
    if(matchRoute){
      const match=state.gameMatches.find(m=>m.id===+matchRoute[1]);
      if(!match)return send(res,404,{error:'المباراة غير موجودة'});
      if(!match.players.includes(me.id))return send(res,403,{error:'أنت مو لاعب في هذه المباراة'});
      const disconnected=checkGameDisconnect(match,me.id);
      if(!matchRoute[3]&&method==='GET'){
        if(disconnected)save(); // polls do not rewrite the whole state; lastSeen stays in memory
        const since=+url.searchParams.get('sinceVersion')||0;
        if(since&&since===(+match.version||1)&&match.status==='active'){
          const other=match.players.find(x=>x!==me.id);
          return send(res,200,{unchanged:true,version:match.version,serverNow:now(),opponentLastSeen:(match.lastSeen||{})[other]||0,opponentOnline:presenceOnline(userById(other),me.id)});
        }
        return send(res,200,{match:gameMatchView(match,me.id)});
      }
      if(method!=='POST')return send(res,405,{error:'طريقة غير مدعومة'});
      if(matchRoute[3]==='chat'){
        const added=appendGameChat(match,me,body);if(added.error)return send(res,400,{error:added.error,match:gameMatchView(match,me.id)});
        match.version=(+match.version||1)+1;match.chatUpdatedAt=now();match.lastSeen[me.id]=now();
        save();return send(res,201,{match:gameMatchView(match,me.id),message:added.message});
      }
      if(matchRoute[3]==='chat-read'){
        match.chatRead=match.chatRead||{};match.chatRead[me.id]=(match.chat||[]).length?match.chat[match.chat.length-1].id:0;
        save();return send(res,200,{ok:true,unread:0});
      }
      if(matchRoute[3]==='move'){
        const clientMoveId=clean(body.clientMoveId,80);
        match.moveIds=match.moveIds||{};
        if(clientMoveId&&match.moveIds[clientMoveId])return send(res,200,{match:gameMatchView(match,me.id),duplicate:true});
        if(body.expectedVersion&&+body.expectedVersion!==(+match.version||1))
          return send(res,409,{error:'تغيّرت حالة المباراة — حدّثنا اللوحة، جرّب حركتك مرة ثانية',match:gameMatchView(match,me.id)});
        const error=applyGameMove(match,me,body.move||body);
        if(error)return send(res,400,{error,match:gameMatchView(match,me.id)});
        if(clientMoveId){match.moveIds[clientMoveId]=me.id;const keys=Object.keys(match.moveIds);if(keys.length>80)delete match.moveIds[keys[0]];}
        save();return send(res,200,{match:gameMatchView(match,me.id)});
      }
      if(matchRoute[3]==='resign'){
        if(match.status!=='active')return send(res,400,{error:'المباراة منتهية'});
        const winner=match.players.find(x=>x!==me.id);
        finishGameMatch(match,winner,'resign');
        save();return send(res,200,{match:gameMatchView(match,me.id)});
      }
      if(matchRoute[3]==='rematch'){
        if(match.status!=='finished')return send(res,400,{error:'الريماتش بعد انتهاء المباراة'});
        if(match.rematchMatchId){
          const existing=state.gameMatches.find(m=>m.id===match.rematchMatchId);
          if(existing)return send(res,200,{match:gameMatchView(existing,me.id),rematchMatch:gameMatchView(existing,me.id)});
        }
        match.rematch=match.rematch||{};const rematchChanged=match.rematch[me.id]!==(body.accept!==false);match.rematch[me.id]=body.accept!==false;if(rematchChanged)match.version=(+match.version||1)+1;
        const other=match.players.find(x=>x!==me.id);
        if(match.rematch[me.id]&&match.rematch[other]){
          const next=createGameMatch(match.game,match.communityId,other,me.id,'rematch');
          match.rematchMatchId=next.id;save();
          return send(res,201,{match:gameMatchView(next,me.id),rematchMatch:gameMatchView(next,me.id)});
        }
        if(match.rematch[me.id])notify(other,'game-rematch',`${me.name} يبغى ريماتش في ${GAME_DEFS[match.game].name}`,'game-match:'+match.id,match.communityId);
        save();return send(res,200,{match:gameMatchView(match,me.id),waitingRematch:true});
      }
    }
    return send(res,404,{error:'مسار ألعاب غير موجود'});
  }
  if(route==='games/reward'&&method==='POST'){
    if(needAuth())return;
    if(now()-(me.gameRewardAt||0)<60000) return send(res,400,{error:'انتظر شوي قبل مكافأة ثانية'});
    me.gameRewardAt=now(); changeCoins(me,5,{type:'game-reward',title:'مكافأة لعبة',description:'مكافأة لعب',communityId:body.communityId?+body.communityId:null});
    const cid=body.communityId?+body.communityId:null;
    if(cid&&activeMember(me.id,cid))awardRep(me.id,cid,2,'game','game:'+dayStr()+':'+Math.floor(now()/60000));
    save(); return send(res,200,{coins:me.coins});
  }

  // communities
  if(route==='communities'&&method==='GET') return send(res,200,{communities:state.communities.map(c=>communityView(c,me&&me.id))});
  if(route==='communities'&&method==='POST'){
    if(needAuth())return;
    const name=clean(body.name,40); if(name.length<2) return send(res,400,{error:'اسم المجتمع قصير'});
    const c={id:nextId('community'),name,slug:clean(body.slug,40).toLowerCase().replace(/[^a-z0-9-]/g,'-')||('community-'+Date.now()),
      tagline:clean(body.tagline,80),description:clean(body.description,2000),color:isColor(body.color)?body.color:'#5b1220',
      icon:clean(body.icon,24)||'svg:chat',ownerId:me.id,language:clean(body.language,30)||'Arabic',category:clean(body.category,30)||'عام',
      rules:clean(body.rules,1000),boosts:0,boostEvents:[],logo:isImg(body.logo)?body.logo:'',cover:isImg(body.cover)?body.cover:(isImg(body.banner)?body.banner:''),banner:isImg(body.banner)?body.banner:(isImg(body.cover)?body.cover:''),privacy:['public','approval','closed'].includes(body.privacy)?body.privacy:'public',archived:false,saudi:false,roleBadgeColors:{...DEFAULT_ROLE_BADGE_COLORS},createdAt:now()};
    state.communities.push(c);
    state.memberships.push({userId:me.id,communityId:c.id,role:'agent',rep:0,checkins:[],status:'active',mutedUntil:0,warnings:0,notifyMuted:false,joinedAt:now()});
    ensureRooms(c); save();
    return send(res,201,{community:communityView(c,me.id)});
  }
  if(route==='checkin-all'&&method==='POST'){
    if(needAuth())return; let count=0;
    state.memberships.filter(m=>m.userId===me.id&&m.status!=='banned').forEach(m=>{
      const c=state.communities.find(x=>x.id===m.communityId);
      if(c&&!c.archived&&!(m.checkins||[]).includes(dayStr())){m.checkins.push(dayStr());awardRep(me.id,m.communityId,5,'checkin','checkin:'+dayStr());count++;}
    });
    if(count)changeCoins(me,count*10,{type:'checkin-all',title:'تسجيل حضور المجتمعات',description:'حضور '+count+' مجتمع'}); save(); return send(res,200,{count,coins:me.coins});
  }
  const cm=route.match(/^communities\/(\d+)(\/(join|leave|posts|rooms|checkin|boost|update|role|online|leaderboard|achievements|member-profile|wiki-order|studio|role-badge-colors|moderation|moderate|transfer|join-request|notify-mute|announcement|archive|delete))?$/);
  if(cm){
    const c=state.communities.find(x=>x.id===+cm[1]); if(!c) return send(res,404,{error:'المجتمع غير موجود'});
    const sub=cm[3], myM=me?memberOf(me.id,c.id):null;
    if(!sub&&method==='GET'){
      return send(res,200,{community:communityView(c,me&&me.id),
        posts:state.posts.filter(p=>p.communityId===c.id&&canSeePost(p,me&&me.id)&&(!me||!hasBlocked(me.id,p.authorId))).sort((a,b)=>(b.pinned-a.pinned)||(b.createdAt-a.createdAt)).map(p=>postView(p,me&&me.id)),
        rooms:state.rooms.filter(r=>r.communityId===c.id).map(r=>roomView(r,me&&me.id)),
        members:state.memberships.filter(m=>m.communityId===c.id&&m.status!=='banned').map(m=>memberView(m,me&&me.id)).filter(Boolean),
        // Bottom-nav red dots: real unread counts for this community only.
        unreadNotifications:me?state.notifications.filter(n=>n.toId===me.id&&n.communityId===c.id&&!n.read).length:0,
        dmUnread:me?state.dms.filter(d=>d.userIds.includes(me.id)
          &&state.memberships.some(m=>m.communityId===c.id&&m.userId===d.userIds.find(id=>id!==me.id)&&m.status!=='banned')
          &&!eitherBlocked(me.id,d.userIds.find(id=>id!==me.id)))
          .reduce((s,d)=>s+d.messages.filter(m=>m.authorId!==me.id&&!m.read).length,0):0,
        live:state.live.filter(l=>l.communityId===c.id&&!l.ended).map(l=>liveView(l,me&&me.id))});
    }
    if(sub==='online'&&method==='GET'){
      const members=state.memberships.filter(m=>m.communityId===c.id&&m.status!=='banned').map(m=>memberView(m,me&&me.id)).filter(Boolean);
      const chattingIds=new Set(state.messages.filter(msg=>{const r=state.rooms.find(r=>r.id===msg.roomId);return r&&r.communityId===c.id&&now()-msg.createdAt<3600e3;}).map(m=>m.authorId));
      const liveIds=new Set(state.live.filter(l=>l.communityId===c.id&&!l.ended).flatMap(l=>l.participants.filter(p=>now()-p.lastSeen<90000).map(p=>p.userId)));
      const presenceVisible=m=>canSeePresence(userById(m.id),me&&me.id);
      return send(res,200,{online:members.filter(m=>m.online),
        chatting:members.filter(m=>chattingIds.has(m.id)&&presenceVisible(m)),liveChatting:members.filter(m=>liveIds.has(m.id)&&presenceVisible(m)),
        agents:members.filter(m=>m.role==='agent'),leaders:members.filter(m=>m.role==='leader'),curators:members.filter(m=>m.role==='curator'),
        recent:members.slice().sort((a,b)=>b.joinedAt-a.joinedAt).slice(0,20),all:members});
    }
    if(sub==='leaderboard'&&method==='GET'){
      const rows=state.memberships.filter(m=>m.communityId===c.id&&m.status!=='banned').map(m=>{
        const u=userById(m.userId),q=quizPoints(m.userId,c.id);
        return {...memberView(m,me&&me.id),minutes24:minutesIn(u,864e5,c.id),minutes7:minutesIn(u,7*864e5,c.id),minutesAll:(u.activityTotals||{})[c.id]||0,quizPoints:q.points,quizCount:q.count};
      }).filter(r=>r.name);
      return send(res,200,{rows,repRules:REP_RULES});
    }
    if(sub==='achievements'&&method==='GET'){
      if(needAuth())return; if(!myM) return send(res,403,{error:'انضم للمجتمع أولًا'});
      const targetId=url.searchParams.get('userId')?+url.searchParams.get('userId'):me.id;
      const targetM=memberOf(targetId,c.id),target=userById(targetId);
      if(!target||!targetM||targetM.status==='banned')return send(res,404,{error:'العضو غير موجود في هذا المجتمع'});
      const rep=targetM.rep,level=levelOf(rep),next=REP_LEVELS[level]||REP_LEVELS[19];
      const postsCount=state.posts.filter(p=>p.authorId===targetId&&p.communityId===c.id).length;
      const followers=state.follows.filter(f=>f.toId===targetId).length, streak=streakOf(targetM);
      const years=Math.floor((now()-targetM.joinedAt)/(365*864e5));
      const badges=[
        {id:'level5',label:'Level 5',icon:'star',unlocked:level>=5},{id:'level10',label:'Level 10',icon:'star',unlocked:level>=10},
        {id:'level15',label:'Level 15',icon:'star',unlocked:level>=15},{id:'level20',label:'Level 20',icon:'star',unlocked:level>=20},
        {id:'posts10',label:'10 posts',icon:'note',unlocked:postsCount>=10},{id:'posts100',label:'100 posts',icon:'note',unlocked:postsCount>=100},
        {id:'posts500',label:'500 posts',icon:'note',unlocked:postsCount>=500},
        {id:'fol10',label:'10 followers',icon:'users',unlocked:followers>=10},{id:'fol100',label:'100 followers',icon:'users',unlocked:followers>=100},
        {id:'fol1000',label:'1000 followers',icon:'users',unlocked:followers>=1000},
        {id:'streak7',label:'7-day streak',icon:'flame',unlocked:streak>=7},{id:'streak30',label:'30-day streak',icon:'flame',unlocked:streak>=30},
        {id:'year1',label:'1 year(s) here',icon:'cake',unlocked:years>=1},{id:'year2',label:'2 year(s) here',icon:'cake',unlocked:years>=2},
        {id:'vip',label:'VIP',icon:'gem',unlocked:['agent','leader','curator'].includes(targetM.role)}];
      return send(res,200,{user:memberView(targetM,me.id),isMe:targetId===me.id,rep,reputation:rep,level,nextRep:next,prevRep:REP_LEVELS[level-1]||0,checkins:targetM.checkins||[],streak,badges,selected:targetM.badges||[],
        stats:{minutes24:minutesIn(target,864e5,c.id),minutes7:minutesIn(target,7*864e5,c.id),minutesAll:(target.activityTotals||{})[c.id]||0,posts:postsCount},
        repRules:REP_RULES,ledger:targetId===me.id?state.repLedger.filter(e=>e.userId===me.id&&e.communityId===c.id):[].sort((a,b)=>b.createdAt-a.createdAt).slice(0,20)});
    }
    if(sub==='studio'&&method==='GET'){
      if(needAuth())return;
      if(!isLeader(me.id,c.id))return send(res,403,{error:'استوديو الوكيل/القائد لوكيل المجتمع والقادة فقط'});
      return send(res,200,{community:communityView(c,me.id),analytics:communityAnalytics(c),
        communityWallet:{coins:Math.max(0,Math.trunc(+c.walletCoins||0)),
          donations:(Array.isArray(c.donationLedger)?c.donationLedger:[]).slice().sort((a,b)=>b.createdAt-a.createdAt).slice(0,50)
            .map(x=>({...x,from:publicUser(userById(x.fromId),me.id),to:publicUser(userById(x.toId),me.id)}))},
        members:state.memberships.filter(m=>m.communityId===c.id).map(m=>memberView(m,me.id)).filter(Boolean),
        joinRequests:state.joinRequests.filter(r=>r.communityId===c.id&&r.status==='pending').map(r=>({...r,user:publicUser(userById(r.userId),me.id)})),
        rooms:state.rooms.filter(r=>r.communityId===c.id).map(r=>roomView(r,me.id)),
        posts:state.posts.filter(p=>p.communityId===c.id).sort((a,b)=>b.createdAt-a.createdAt).slice(0,100).map(p=>postView(p,me.id)),
        reports:relevantReports(c.id),
        audit:state.auditLog.filter(a=>a.communityId===c.id).sort((a,b)=>b.createdAt-a.createdAt).slice(0,100)
          .map(a=>({...a,actor:publicUser(userById(a.actorId),me.id)})),
        permissions:PERMISSIONS,repRules:REP_RULES});
    }
    if(sub==='moderation'&&method==='GET'){
      if(needAuth())return;
      if(!isMod(me.id,c.id))return send(res,403,{error:'أدوات الإشراف لوكيل المجتمع والقادة والمنسقين فقط'});
      const audit=state.auditLog.filter(a=>a.communityId===c.id&&(isLeader(me.id,c.id)||a.actorId===me.id))
        .sort((a,b)=>b.createdAt-a.createdAt).slice(0,isLeader(me.id,c.id)?100:30)
        .map(a=>({...a,actor:publicUser(userById(a.actorId),me.id)}));
      return send(res,200,{community:communityView(c,me.id),reports:relevantReports(c.id),
        posts:state.posts.filter(p=>p.communityId===c.id&&(p.hidden||p.featured||p.pinned)).sort((a,b)=>b.createdAt-a.createdAt).map(p=>postView(p,me.id)),
        members:state.memberships.filter(m=>m.communityId===c.id&&(m.status==='banned'||isMuted(m)||m.warnings>0)).map(m=>memberView(m,me.id)).filter(Boolean),
        audit,permissions:PERMISSIONS});
    }
    if(needAuth())return;
    if(sub==='join'&&method==='POST'){
      if(c.archived)return send(res,403,{error:'هذا المجتمع مؤرشف حاليًا'});
      if(myM&&myM.status==='banned')return send(res,403,{error:'أنت محظور من هذا المجتمع'});
      if(!myM){
        if(c.privacy==='closed'&&c.ownerId)return send(res,403,{error:'هذا المجتمع مغلق حاليًا'});
        if(c.privacy==='approval'&&c.ownerId){
          let req=state.joinRequests.find(r=>r.communityId===c.id&&r.userId===me.id&&r.status==='pending');
          if(!req){req={id:nextId('joinRequest'),communityId:c.id,userId:me.id,status:'pending',createdAt:now()};state.joinRequests.push(req);
            state.memberships.filter(m=>m.communityId===c.id&&['agent','leader'].includes(m.role)&&m.status!=='banned').forEach(m=>notify(m.userId,'join-request',me.name+' طلب الانضمام إلى '+c.name,'',c.id));}
          save();return send(res,202,{pending:true,request:req,community:communityView(c,me.id)});
        }
        const role=(!c.ownerId)?'agent':'member';
        if(role==='agent') c.ownerId=me.id;
        state.memberships.push({userId:me.id,communityId:c.id,role,rep:0,checkins:[],status:'active',mutedUntil:0,warnings:0,notifyMuted:false,joinedAt:now()});
        if(c.ownerId&&c.ownerId!==me.id) notify(c.ownerId,'join',me.name+' انضم إلى '+c.name,'',c.id);
      }
      save(); return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='leave'&&method==='POST'){
      if(myM&&myM.role==='agent') return send(res,400,{error:'وكيل المجتمع ما يقدر يغادر قبل نقل الوكالة من استوديو الوكيل/القائد'});
      state.memberships=state.memberships.filter(m=>!(m.userId===me.id&&m.communityId===c.id)); save();
      return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='checkin'&&method==='POST'){
      if(!activeMember(me.id,c.id)) return send(res,403,{error:'انضم للمجتمع أولًا أو أنت محظور منه'});
      if(c.archived) return send(res,403,{error:'المجتمع مؤرشف'});
      if((myM.checkins||[]).includes(dayStr())) return send(res,400,{error:'سجلت حضورك اليوم خلاص'});
      myM.checkins.push(dayStr()); awardRep(me.id,c.id,5,'checkin','checkin:'+dayStr()); changeCoins(me,10,{type:'checkin',title:'تسجيل حضور',description:c.name,communityId:c.id}); save();
      return send(res,200,{community:communityView(c,me.id),coins:me.coins,streak:streakOf(myM)});
    }
    if(sub==='boost'&&method==='POST'){
      if(!activeMember(me.id,c.id)) return send(res,403,{error:'انضم للمجتمع أولًا أو أنت محظور منه'});
      if(me.coins<50) return send(res,400,{error:'تحتاج 50 عملة للبوست'});
      changeCoins(me,-50,{type:'boost',title:'Boost مجتمع',description:c.name,communityId:c.id}); c.boosts=(c.boosts||0)+1; c.boostEvents=[...(c.boostEvents||[]),now()].filter(t=>now()-t<30*864e5);
      awardRep(me.id,c.id,2,'boost','boost:'+dayStr()+':'+c.boosts);
      logAudit(c.id,me.id,'boost','community',c.id,''); save();
      return send(res,200,{community:communityView(c,me.id),coins:me.coins});
    }
    if(sub==='update'&&method==='POST'){
      if(!isLeader(me.id,c.id)) return send(res,403,{error:'وكيل المجتمع والقادة فقط يقدرون يعدّلون المجتمع'});
      if(body.name!==undefined)c.name=clean(body.name,40)||c.name;
      if(body.tagline!==undefined)c.tagline=clean(body.tagline,80);
      if(body.description!==undefined)c.description=clean(body.description,2000);
      if(body.rules!==undefined)c.rules=clean(body.rules,1000);
      if(isColor(body.color))c.color=body.color;
      if(body.icon!==undefined)c.icon=clean(body.icon,24)||c.icon;
      if(body.category!==undefined)c.category=clean(body.category,30)||c.category;
      if(body.language!==undefined)c.language=clean(body.language,30)||c.language;
      if(body.privacy!==undefined&&['public','approval','closed'].includes(body.privacy))c.privacy=body.privacy;
      if(body.logo!==undefined&&isImg(body.logo))c.logo=body.logo;
      if(body.cover!==undefined&&isImg(body.cover)){c.cover=body.cover;c.banner=body.cover;}
      if(body.banner!==undefined&&isImg(body.banner))c.banner=body.banner;
      logAudit(c.id,me.id,'community-update','community',c.id,'تعديل هوية/إعدادات المجتمع');
      save(); return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='role-badge-colors'&&method==='POST'){
      if(!isAgent(me.id,c.id))return send(res,403,{error:'تغيير ألوان شارات الأدوار للوكيل فقط'});
      const next={...roleBadgeColorsOf(c)};
      for(const role of ['agent','leader','curator']){
        if(body[role]!==undefined){
          if(!isColor(body[role]))return send(res,400,{error:'لون شارة غير صحيح',field:role});
          next[role]=body[role].toLowerCase();
        }
      }
      c.roleBadgeColors=next;
      logAudit(c.id,me.id,'role-badge-colors','community',c.id,'تغيير ألوان شارات الوكيل/القائد/المنسق');
      save();return send(res,200,{community:communityView(c,me.id),roleBadgeColors:next});
    }
    if(sub==='role'&&method==='POST'){
      // Promotion/demotion applies instantly: the stored role is the
      // single source of truth for every server check and badge.
      // Agent appoints leaders/curators/members; leader appoints
      // curators/members only and cannot touch agent or another leader.
      if(!isLeader(me.id,c.id)) return send(res,403,{error:'تعيين الأدوار لوكيل المجتمع والقادة فقط'});
      const target=memberOf(+body.userId,c.id); if(!target||target.status==='banned') return send(res,404,{error:'العضو غير موجود'});
      if(target.userId===me.id)return send(res,400,{error:'ما تقدر تغيّر دورك بنفسك هنا'});
      if(!['leader','curator','member'].includes(body.role)) return send(res,400,{error:'دور غير صحيح'});
      if(target.role==='agent')return send(res,403,{error:'ما أحد يقدر يغيّر دور وكيل المجتمع'});
      const actorAgent=isAgent(me.id,c.id);
      if(!actorAgent&&(body.role==='leader'||target.role==='leader'))
        return send(res,403,{error:'تعيين القادة وإزالتهم لوكيل المجتمع فقط'});
      if(target.role===body.role)return send(res,400,{error:'هذا دوره الحالي أصلًا'});
      const before=target.role;target.role=body.role;
      const labels={leader:'قائدًا',curator:'منسقًا',member:'عضوًا'};
      notify(target.userId,'role','صار دورك '+labels[body.role]+' في '+c.name,'',c.id);
      logAudit(c.id,me.id,'role-'+body.role,'user',target.userId,(clean(body.reason,300)||(before+' ← '+body.role)));
      save(); return send(res,200,{member:memberView(target,me.id)});
    }
    if(sub==='transfer'&&method==='POST'){
      // Only the community agent transfers leadership or the agency.
      if(!isAgent(me.id,c.id))return send(res,403,{error:'نقل القيادة والوكالة لوكيل المجتمع فقط'});
      const target=memberOf(+body.userId,c.id);
      if(!target||target.status==='banned'||target.userId===me.id)return send(res,400,{error:'اختر عضوًا نشطًا آخر'});
      if(clean(body.confirm,40)!==c.name)return send(res,400,{error:'اكتب اسم المجتمع للتأكيد'});
      if(body.kind==='agent'){
        myM.role='leader';target.role='agent';c.ownerId=target.userId;
        notify(target.userId,'role','صرت وكيل مجتمع '+c.name,'',c.id);
        logAudit(c.id,me.id,'transfer-agent','user',target.userId,clean(body.reason,300));
      }else{
        target.role='leader';
        notify(target.userId,'role','صرت قائد مجتمع '+c.name,'',c.id);
        logAudit(c.id,me.id,'transfer-leadership','user',target.userId,clean(body.reason,300));
      }
      save();return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='join-request'&&method==='POST'){
      if(!isLeader(me.id,c.id))return send(res,403,{error:'طلبات الانضمام لوكيل المجتمع والقادة فقط'});
      const req=state.joinRequests.find(r=>r.id===+body.requestId&&r.communityId===c.id&&r.status==='pending');
      if(!req)return send(res,404,{error:'الطلب غير موجود'});
      req.status=body.decision==='approve'?'approved':'rejected';req.decidedBy=me.id;req.decidedAt=now();
      if(req.status==='approved'&&!memberOf(req.userId,c.id))
        state.memberships.push({userId:req.userId,communityId:c.id,role:'member',rep:0,checkins:[],status:'active',mutedUntil:0,warnings:0,notifyMuted:false,joinedAt:now()});
      notify(req.userId,'join-request',req.status==='approved'?'قُبل طلب انضمامك إلى '+c.name:'رُفض طلب انضمامك إلى '+c.name,'',c.id);
      logAudit(c.id,me.id,'join-'+req.status,'user',req.userId,clean(body.reason,300));
      save();return send(res,200,{request:req});
    }
    if(sub==='moderate'&&method==='POST'){
      if(!isMod(me.id,c.id))return send(res,403,{error:'الإشراف لوكيل المجتمع والقادة والمنسقين فقط'});
      const action=clean(body.action,30),reason=clean(body.reason,300);
      const target=memberOf(+body.userId,c.id);
      if(!target)return send(res,404,{error:'العضو غير موجود'});
      if(target.userId===me.id)return send(res,400,{error:'ما تقدر تطبّق إجراءً على نفسك'});
      const leader=isLeader(me.id,c.id);
      if(target.role==='agent')return send(res,403,{error:'ما أحد يقدر يطبّق إجراءً على وكيل المجتمع'});
      if(['mute','unmute'].includes(action)&&!leader)
        return send(res,403,{error:'المنسق ما يقدر يكتم أحدًا — الكتم لوكيل المجتمع والقادة فقط'});
      if(['ban','unban'].includes(action)&&!leader)return send(res,403,{error:'الحظر وفك الحظر لوكيل المجتمع والقادة فقط'});
      if(roleRank(target.role)>=roleRank(myM.role))
        return send(res,403,{error:'ما تقدر تطبّق إجراءً على من هو في مستواك أو أعلى منك'});
      if(['ban','kick','mute','hide-posts'].includes(action)&&reason.length<3)return send(res,400,{error:'اكتب سببًا واضحًا للإجراء'});
      if(action==='warn'){target.warnings=(target.warnings||0)+1;}
      else if(action==='mute'){
        const max=30*24*60;
        const mins=Math.max(5,Math.min(max,+body.durationMinutes||60));
        target.mutedUntil=now()+mins*60000;
      }
      else if(action==='unmute'){target.mutedUntil=0;}
      else if(action==='ban'){target.status='banned';target.role='member';}
      else if(action==='unban'){target.status='active';target.mutedUntil=0;}
      else if(action==='kick'){
        state.memberships=state.memberships.filter(m=>!(m.userId===target.userId&&m.communityId===c.id));
      }
      else if(action==='hide-posts'){
        state.posts.filter(p=>p.communityId===c.id&&p.authorId===target.userId&&!p.hidden)
          .forEach(p=>{p.hidden=true;p.hideReason=reason;p.hiddenBy=me.id;p.hiddenAt=now();});
      }
      else return send(res,400,{error:'إجراء غير معروف'});
      const labels={warn:'تحذير',mute:'كتم مؤقت',unmute:'فك كتم',ban:'حظر',unban:'فك حظر',kick:'طرد','hide-posts':'إخفاء منشورات العضو'};
      notify(target.userId,'moderation',`إجراء إشرافي في ${c.name}: ${labels[action]}${reason?' — '+reason:''}`,'',c.id);
      logAudit(c.id,me.id,action,'user',target.userId,reason,{durationMinutes:+body.durationMinutes||0});
      save();return send(res,200,{ok:true,action});
    }
    if(sub==='notify-mute'&&method==='POST'){
      if(!myM)return send(res,403,{error:'انضم للمجتمع أولًا'});
      myM.notifyMuted=body.muted===undefined?!myM.notifyMuted:!!body.muted;
      save();return send(res,200,{notifyMuted:myM.notifyMuted,community:communityView(c,me.id)});
    }
    if(sub==='announcement'&&method==='POST'){
      if(!isLeader(me.id,c.id))return send(res,403,{error:'الإعلانات الرسمية لوكيل المجتمع والقادة فقط'});
      const title=clean(body.title,120),text=clean(body.body,2000);
      if(!title&&!text)return send(res,400,{error:'اكتب الإعلان'});
      const p={id:nextId('post'),communityId:c.id,authorId:me.id,type:'announcement',title,body:text,options:[],correct:-1,votes:[],pinned:true,featured:true,hidden:false,image:'',createdAt:now()};
      state.posts.push(p);
      state.memberships.filter(m=>m.communityId===c.id&&m.userId!==me.id&&m.status!=='banned')
        .forEach(m=>notify(m.userId,'announcement','إعلان في '+c.name+': '+(title||text.slice(0,60)),'',c.id));
      logAudit(c.id,me.id,'announcement','post',p.id,title);
      save();return send(res,201,{post:postView(p,me.id)});
    }
    if(sub==='archive'&&method==='POST'){
      if(!isAgent(me.id,c.id))return send(res,403,{error:'أرشفة المجتمع لوكيل المجتمع فقط'});
      if(clean(body.confirm,40)!==c.name)return send(res,400,{error:'اكتب اسم المجتمع للتأكيد'});
      c.archived=body.archived!==false;
      logAudit(c.id,me.id,c.archived?'archive':'unarchive','community',c.id,clean(body.reason,300));
      save();return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='delete'&&method==='POST'){
      if(!isAgent(me.id,c.id))return send(res,403,{error:'حذف المجتمع لوكيل المجتمع فقط'});
      if(clean(body.confirm,40)!==c.name)return send(res,400,{error:'اكتب اسم المجتمع حرفيًا للتأكيد'});
      const roomIds=state.rooms.filter(r=>r.communityId===c.id).map(r=>r.id);
      const postIds=state.posts.filter(p=>p.communityId===c.id).map(p=>p.id);
      logAudit(c.id,me.id,'community-delete','community',c.id,clean(body.reason,300));
      state.messages=state.messages.filter(m=>!roomIds.includes(m.roomId));
      state.rooms=state.rooms.filter(r=>r.communityId!==c.id);
      state.favMessages=state.favMessages.filter(f=>!roomIds.includes(f.roomId));
      state.roomPrefs=state.roomPrefs.filter(x=>!roomIds.includes(x.roomId));
      state.comments=state.comments.filter(cm=>!postIds.includes(cm.postId));
      state.likes=state.likes.filter(l=>!postIds.includes(l.postId));
      state.posts=state.posts.filter(p=>p.communityId!==c.id);
      state.memberships=state.memberships.filter(m=>m.communityId!==c.id);
      state.live=state.live.filter(l=>l.communityId!==c.id);
      state.joinRequests=state.joinRequests.filter(r=>r.communityId!==c.id);
      state.communities=state.communities.filter(x=>x.id!==c.id);
      save();return send(res,200,{ok:true,deleted:true});
    }
    if(sub==='wiki-order'&&method==='POST'){
      if(!activeMember(me.id,c.id)) return send(res,403,{error:'انضم للمجتمع أولًا أو أنت محظور منه'});
      if(!Array.isArray(body.order))return send(res,400,{error:'ترتيب الويكي غير صحيح'});
      const order=[...new Set(body.order.map(x=>+x))];
      if(order.length>200||order.some(id=>!Number.isInteger(id)||!state.posts.some(p=>p.id===id&&p.communityId===c.id&&p.authorId===me.id&&p.type==='wiki')))
        return send(res,400,{error:'الترتيب يحتوي مدخل ويكي غير صالح'});
      myM.wikiOrder=order;save();
      return send(res,200,{wikiOrder:order.slice(),member:memberView(myM,me.id)});
    }
    if(sub==='member-profile'&&method==='POST'){
      if(!activeMember(me.id,c.id)) return send(res,403,{error:'انضم للمجتمع أولًا أو أنت محظور منه'});
      const local={};
      if(body.localName!==undefined){local.localName=clean(body.localName,40);if(local.localName&&local.localName.length<2)return send(res,400,{error:'الاسم داخل المجتمع قصير',field:'localName'});}
      if(body.bio!==undefined)local.bio=clean(body.bio,500);
      if(body.title!==undefined)local.title=clean(body.title,60);
      if(body.profileSong!==undefined){
        const parsed=sanitizeProfileSong(body.profileSong);
        if(parsed.error)return send(res,400,{error:parsed.error,field:'profileSong'});
        local.profileSong=parsed.song;local.music=parsed.song?parsed.song.title:'';
      }else if(body.music!==undefined){
        const legacy=clean(body.music,200);
        // The editor no longer edits music as free text; keep legacy text only
        // when it matches the already-selected song, so saving other fields
        // cannot erase/replace a chosen profile song.
        if(!myM.profileSong||legacy===(myM.profileSong.title||''))local.music=legacy;
        else if(!legacy&&myM.profileSong&&myM.profileSong.source==='legacy'){local.music='';local.profileSong=null;}
      }
      if(body.note!==undefined)local.note={text:clean(body.note&&body.note.text,60),color:isColor(body.note&&body.note.color)?body.note.color:'#ffffff'};
      if(body.bg!==undefined){if(!(body.bg===''||isImg(body.bg)||isColor(body.bg)))return send(res,400,{error:'الخلفية غير صالحة',field:'bg'});local.bg=body.bg;}
      if(body.accent!==undefined){if(!isColor(body.accent))return send(res,400,{error:'لون التمييز غير صحيح',field:'accent'});local.accent=body.accent;}
      if(body.frame!==undefined){const f=clean(body.frame,40);const item=STORE.find(i=>i.id===f&&i.kind==='frame');
        if(f&&(!item||!me.owned.includes(f)))return send(res,400,{error:'هذا الإطار غير مملوك لك',field:'frame'});
        if(item&&item.plus&&!isPlus(me))return send(res,400,{error:'هذا الإطار حصري لعضوية Saudimino+',field:'frame'});local.frame=f;}
      if(body.badges!==undefined){if(!Array.isArray(body.badges)||body.badges.length>3)return send(res,400,{error:'اختر 3 شارات كحد أقصى',field:'badges'});local.badges=body.badges.map(x=>clean(x,40));}
      if(body.tint!==undefined)local.tint=!!body.tint;
      if(body.donationCoinVisible!==undefined)local.donationCoinVisible=!!body.donationCoinVisible;
      if(body.roleBadgeVisible!==undefined){
        // Cosmetic only: hiding the chip never changes the role or its powers,
        // and only an admin (agent/leader/curator) has a chip to hide.
        if(!['agent','leader','curator'].includes(myM.role))return send(res,403,{error:'إظهار شارة الدور للإدارة فقط'});
        local.roleBadgeVisible=!!body.roleBadgeVisible;
      }
      if(body.globalProfile!==undefined||body.name!==undefined||body.username!==undefined||body.gallery!==undefined||body.visibility!==undefined)
        return send(res,400,{error:'هذا المسار لبروفايل المجتمع فقط — الحقول العامة لا تُحرّر من هنا'});
      // Community profile picture: stored on the membership only, so it never
      // touches the global profile picture (and vice versa).
      if(body.avatar!==undefined){
        if(body.avatar!==''&&!isImg(body.avatar))return send(res,400,{error:'صورة البروفايل غير صالحة أو كبيرة جدًا',field:'avatar'});
        local.avatar=body.avatar;
      }
      Object.assign(myM,local);
      save(); return send(res,200,{member:memberView(myM,me.id),user:publicUser(me,me.id)});
    }
    if(sub==='posts'&&method==='POST'){
      if(!activeMember(me.id,c.id,true)) return send(res,403,{error:isMuted(myM)?'أنت مكتوم مؤقتًا في هذا المجتمع':'انضم للمجتمع أولًا أو أنت محظور منه'});
      if(c.archived) return send(res,403,{error:'المجتمع مؤرشف'});
      // RPG/Character creation is paused for now; already-published posts of
      // those types remain visible and editable via the edit route below.
      if(['character','rpg'].includes(body.type)) return send(res,400,{error:'إنشاء RPG والشخصيات متوقف حاليًا'});
      const type=['blog','poll','quiz','wiki','story','question','image','link'].includes(body.type)?body.type:'blog';
      const title=clean(body.title,120),text=clean(body.body,4000);
      let options=Array.isArray(body.options)?body.options.map(o=>clean(o,80)).filter(Boolean).slice(0,6):[];
      const link=clean(body.link,500);
      const rich=richPostFields(body,type,null);
      if(rich.error)return send(res,400,{error:rich.error});
      if(type==='quiz')options=rich.fields.options;
      if(['quiz','poll','blog','wiki'].includes(type)&&!title)
        return send(res,400,{error:type==='wiki'?'اسم صفحة الويكي مطلوب':'العنوان مطلوب'});
      if(!title&&!text&&type!=='image'&&!(rich.fields.blogBlocks||[]).length) return send(res,400,{error:'اكتب شيئًا'});
      if(type==='poll'&&options.length<2) return send(res,400,{error:'أضف خيارين على الأقل'});
      if(type==='image'&&!isImg(body.image)) return send(res,400,{error:'اختر صورة للمنشور أولًا'});
      if(type==='link'&&!/^https?:\/\/[^\s]+\.[^\s]+$/.test(link)) return send(res,400,{error:'الصق رابطًا صحيحًا يبدأ بـ http'});
      const scheduled=type==='wiki'&&rich.fields.scheduledAt>now();
      const p={id:nextId('post'),communityId:c.id,authorId:me.id,type,title,body:text,options,
        correct:type==='quiz'?rich.fields.correct:-1,votes:[],pinned:false,
        image:isImg(body.image)?body.image:'',link:type==='link'?link:'',featured:false,hidden:false,
        quizQuestions:[],optionImages:[],pollDurationDays:7,pollEndsAt:0,blogBlocks:[],visibility:'everyone',
        expiresAt:0,gallery:[],keywords:[],infoFields:[],scheduledAt:0,publishedAt:scheduled?0:now(),
        repAwarded:false,...rich.fields,createdAt:now()};
      state.posts.push(p);
      if(body.draftId)state.drafts=state.drafts.filter(d=>!(d.id===+body.draftId&&d.userId===me.id));
      if(!scheduled){p.repAwarded=true;awardRep(me.id,c.id,(title+text).length>=20?10:3,'post','post:'+p.id);}
      save();
      return send(res,201,{post:postView(p,me.id),scheduled});
    }
    if(sub==='rooms'&&method==='POST'){
      if(!activeMember(me.id,c.id,true)) return send(res,403,{error:'انضم للمجتمع أولًا أو أنت مكتوم/محظور'});
      if(c.archived) return send(res,403,{error:'المجتمع مؤرشف'});
      const name=clean(body.name,40); if(!name) return send(res,400,{error:'اسم الغرفة مطلوب'});
      if(body.cover&&!isImg(body.cover))return send(res,400,{error:'غلاف الغرفة غير صالح أو كبير جدًا'});
      const roomCover=isImg(body.cover)?body.cover:'';
      const room={id:nextId('room'),communityId:c.id,name,description:clean(body.description,160),longDescription:clean(body.longDescription||body.description,4000),announcement:'',rules:clean(body.rules,4000),kind:'chat',cover:roomCover,banner:roomCover,background:sanitizeBackground(body.background),hostId:me.id,creatorId:me.id,archived:false,createdAt:now()};
      logAudit(c.id,me.id,'room-create','room',room.id,name);
      state.rooms.push(room);const rp=roomPref(me.id,room.id,true);rp.joined=true;rp.joinedAt=now(); save(); return send(res,201,{room:roomView(room,me.id)});
    }
  }

  const pm=route.match(/^posts\/(\d+)\/(like|comments|vote|pin|delete|feature|hide|edit)$/);
  if(pm&&method==='POST'){
    if(needAuth())return;
    const p=state.posts.find(x=>x.id===+pm[1]); if(!p) return send(res,404,{error:'المنشور غير موجود'});
    const m=memberOf(me.id,p.communityId);
    if(!canSeePost(p,me.id)&&!['edit','delete','pin','feature','hide'].includes(pm[2]))return send(res,404,{error:'المنشور غير موجود'});
    if(['like','comments','vote'].includes(pm[2])&&!activeMember(me.id,p.communityId,pm[2]==='comments'))
      return send(res,403,{error:isMuted(m)?'أنت مكتوم مؤقتًا في هذا المجتمع':'لازم تكون عضوًا نشطًا في المجتمع'});
    if(pm[2]==='like'){
      const i=state.likes.findIndex(l=>l.postId===p.id&&l.userId===me.id);
      if(i>=0){state.likes.splice(i,1);reverseRep('like:'+me.id+':'+p.id);}
      else {state.likes.push({userId:me.id,postId:p.id,createdAt:now()});
        if(p.authorId!==me.id){awardRep(p.authorId,p.communityId,1,'like','like:'+me.id+':'+p.id);notify(p.authorId,'like',me.name+' أعجب بمنشورك','',p.communityId);}}
      save(); return send(res,200,{post:postView(p,me.id)});
    }
    if(pm[2]==='comments'){
      const text=clean(body.body,1000); if(!text) return send(res,400,{error:'اكتب تعليقًا'});
      const duplicate=state.comments.some(cm=>cm.authorId===me.id&&cm.body===text&&now()-cm.createdAt<864e5);
      const comment={id:nextId('comment'),postId:p.id,authorId:me.id,body:text,createdAt:now()};
      state.comments.push(comment);
      if(text.length>=10&&!duplicate)awardRep(me.id,p.communityId,2,'comment','comment:'+comment.id);
      if(p.authorId!==me.id)notify(p.authorId,'comment',me.name+' علّق على منشورك','',p.communityId);
      save(); return send(res,201,{post:postView(p,me.id)});
    }
    if(pm[2]==='vote'){
      if(!canSeePost(p,me.id))return send(res,404,{error:'المنشور غير موجود'});
      const existing=(p.votes||[]).find(v=>v.userId===me.id);
      if(p.type==='quiz'){
        if(existing)return send(res,400,{error:'جاوبت على هذا الاختبار خلاص'});
        const questions=p.quizQuestions&&p.quizQuestions.length?p.quizQuestions
          :[{options:p.options||[],correct:p.correct}];
        let answers;
        if(Array.isArray(body.answers))answers=body.answers.map(x=>+x);
        else if(body.choice!==undefined)answers=[+body.choice];
        else return send(res,400,{error:'أجب عن أسئلة الاختبار أولًا'});
        if(answers.length!==questions.length||answers.some((a,i)=>!(a>=0&&a<questions[i].options.length)))
          return send(res,400,{error:'إجابات غير مكتملة أو غير صحيحة'});
        const correctCount=answers.filter((a,i)=>a===questions[i].correct).length;
        const points=correctCount*100+(questions.length-correctCount)*10;
        p.votes.push({userId:me.id,choice:answers[0],answers,correctCount,total:questions.length,points,createdAt:now()});
        awardRep(me.id,p.communityId,correctCount===questions.length?5:(correctCount>0?3:1),'quiz','quiz:'+p.id);
        save();return send(res,200,{post:postView(p,me.id),correctCount,total:questions.length,points});
      }
      if(p.type==='poll'&&p.pollEndsAt&&p.pollEndsAt<=now())
        return send(res,400,{error:'انتهى هذا الاستطلاع وأُغلق التصويت'});
      const choice=+body.choice;
      if(!(choice>=0&&choice<(p.options||[]).length)) return send(res,400,{error:'خيار غير صحيح'});
      if(existing){existing.choice=choice;existing.points=0;}
      else p.votes.push({userId:me.id,choice,points:0,createdAt:now()});
      if(p.type==='poll') awardRep(me.id,p.communityId,1,'poll','poll:'+p.id);
      save(); return send(res,200,{post:postView(p,me.id)});
    }
    if(pm[2]==='edit'){
      // Post editing was missing entirely (no route, no UI). Owner may edit;
      // leader/curator may edit as a moderation action, audited + notified.
      if(p.authorId!==me.id&&(!isMod(me.id,p.communityId)||roleRank(roleOf(p.authorId,p.communityId))>=roleRank(roleOf(me.id,p.communityId)))) return send(res,403,{error:'ما تقدر تعدّل منشور غيرك'});
      if(p.authorId===me.id&&!activeMember(me.id,p.communityId,true))
        return send(res,403,{error:isMuted(m)?'أنت مكتوم مؤقتًا في هذا المجتمع':'لازم تكون عضوًا نشطًا في المجتمع'});
      const title=clean(body.title,120),text=clean(body.body,4000),link=clean(body.link,500);
      let options=Array.isArray(body.options)?body.options.map(o=>clean(o,80)).filter(Boolean).slice(0,6):(p.options||[]);
      const rich=richPostFields(body,p.type,p);
      if(rich.error)return send(res,400,{error:rich.error});
      if(p.type==='quiz')options=rich.fields.options;
      if(['quiz','poll','blog','wiki'].includes(p.type)&&!title)
        return send(res,400,{error:p.type==='wiki'?'اسم صفحة الويكي مطلوب':'العنوان مطلوب'});
      if(!title&&!text&&p.type!=='image'&&!(rich.fields.blogBlocks||p.blogBlocks||[]).length) return send(res,400,{error:'اكتب شيئًا'});
      if(p.type==='poll'&&options.length<2) return send(res,400,{error:'أضف خيارين على الأقل'});
      if(p.type==='image'&&body.image!==undefined&&body.image&&!isImg(body.image)) return send(res,400,{error:'الصورة غير صالحة'});
      if(p.type==='link'&&!/^https?:\/\/[^\s]+\.[^\s]+$/.test(link)) return send(res,400,{error:'الصق رابطًا صحيحًا يبدأ بـ http'});
      p.title=title;p.body=text;
      if(body.image!==undefined)p.image=isImg(body.image)?body.image:'';
      if(p.type==='link')p.link=link;
      Object.assign(p,rich.fields);
      if(p.type==='poll'){
        p.options=options;
        p.votes=(p.votes||[]).filter(v=>v.choice<options.length);
        p.optionImages=(p.optionImages||[]).slice(0,options.length);
      }
      if(p.type==='wiki'&&!p.scheduledAt&&!p.publishedAt){
        p.publishedAt=now();p.createdAt=now();
        if(!p.repAwarded){p.repAwarded=true;awardRep(p.authorId,p.communityId,(title+text).length>=20?10:3,'post','post:'+p.id);}
      }
      p.editedAt=now();
      if(p.authorId!==me.id){logAudit(p.communityId,me.id,'post-edit','post',p.id,clean(body.reason,300));
        notify(p.authorId,'moderation','عدّل المشرف منشورك في المجتمع','',p.communityId);}
      save(); return send(res,200,{post:postView(p,me.id)});
    }
    if(pm[2]==='pin'){
      if(!isMod(me.id,p.communityId)||(p.authorId!==me.id&&roleRank(roleOf(p.authorId,p.communityId))>roleRank(roleOf(me.id,p.communityId)))) return send(res,403,{error:'التثبيت لوكيل المجتمع والقادة والمنسقين فقط'});
      p.pinned=!p.pinned;logAudit(p.communityId,me.id,p.pinned?'post-pin':'post-unpin','post',p.id,clean(body.reason,300));
      save(); return send(res,200,{post:postView(p,me.id)});
    }
    if(pm[2]==='feature'){
      if(!isMod(me.id,p.communityId)||(p.authorId!==me.id&&roleRank(roleOf(p.authorId,p.communityId))>roleRank(roleOf(me.id,p.communityId)))) return send(res,403,{error:'تمييز المنشورات لوكيل المجتمع والقادة والمنسقين فقط'});
      p.featured=!p.featured;logAudit(p.communityId,me.id,p.featured?'post-feature':'post-unfeature','post',p.id,clean(body.reason,300));
      save(); return send(res,200,{post:postView(p,me.id)});
    }
    if(pm[2]==='hide'){
      if(!isMod(me.id,p.communityId)||(p.authorId!==me.id&&roleRank(roleOf(p.authorId,p.communityId))>=roleRank(roleOf(me.id,p.communityId)))) return send(res,403,{error:'إخفاء المحتوى لوكيل المجتمع والقادة والمنسقين فقط'});
      p.hidden=!p.hidden;p.hideReason=p.hidden?clean(body.reason,300):'';
      if(p.authorId!==me.id)notify(p.authorId,'moderation',(p.hidden?'أُخفي منشورك':'أُعيد إظهار منشورك')+' في المجتمع'+(p.hideReason?' — '+p.hideReason:''),'',p.communityId);
      logAudit(p.communityId,me.id,p.hidden?'post-hide':'post-unhide','post',p.id,p.hideReason);
      save(); return send(res,200,{post:postView(p,me.id)});
    }
    if(pm[2]==='delete'){
      if(p.authorId!==me.id&&(!isMod(me.id,p.communityId)||roleRank(roleOf(p.authorId,p.communityId))>=roleRank(roleOf(me.id,p.communityId)))) return send(res,403,{error:'ما تقدر تحذف هذا المنشور'});
      reverseRep('post:'+p.id);
      state.comments.filter(cm=>cm.postId===p.id).forEach(cm=>reverseRep('comment:'+cm.id));
      if(p.authorId!==me.id)logAudit(p.communityId,me.id,'post-delete','post',p.id,clean(body.reason,300));
      state.comments=state.comments.filter(cm=>cm.postId!==p.id);
      state.likes=state.likes.filter(l=>l.postId!==p.id);
      state.posts=state.posts.filter(x=>x.id!==p.id); save(); return send(res,200,{ok:true});
    }
  }
  const msgDelete=route.match(/^messages\/(\d+)\/delete$/);
  if(msgDelete&&method==='POST'){
    if(needAuth())return;
    const msg=state.messages.find(x=>x.id===+msgDelete[1]);
    if(!msg)return send(res,404,{error:'الرسالة غير موجودة'});
    const room=state.rooms.find(r=>r.id===msg.roomId);
    if(msg.authorId!==me.id&&!(room&&isMod(me.id,room.communityId)&&roleRank(roleOf(msg.authorId,room.communityId))<roleRank(roleOf(me.id,room.communityId))))return send(res,403,{error:'ما تقدر تحذف هذه الرسالة'});
    msg.hidden=true;reverseRep('chat:'+msg.id);
    if(room&&msg.authorId!==me.id)logAudit(room.communityId,me.id,'message-delete','message',msg.id,clean(body.reason,300));
    save();return send(res,200,{ok:true});
  }
  const rm=route.match(/^rooms\/(\d+)(\/(messages|update|delete|info|settings|search|favorites|clear|transfer-host|transfer-host-respond|co-hosts|invite|mute|join|leave))?$/);
  if(rm){
    const room=state.rooms.find(x=>x.id===+rm[1]); if(!room) return send(res,404,{error:'الغرفة غير موجودة'});
    const sub=rm[3];
    if(method==='GET'&&!sub){
      const msgs=visibleRoomMessages(room,me&&me.id);
      if(me&&isRoomJoined(me.id,room)){const pref=roomPref(me.id,room.id,true);
        pref.lastReadId=Math.max(pref.lastReadId||0,msgs.reduce((mx,m)=>Math.max(mx,m.id),0));save();}
      return send(res,200,{room:roomView(room,me&&me.id),
      community:communityView(state.communities.find(c=>c.id===room.communityId),me&&me.id),
      messages:msgs.slice(-150).map(m=>msgView(m,me&&me.id))});}
    if(sub==='info'&&method==='GET'){
      if(needAuth())return;
      if(!activeMember(me.id,room.communityId))return send(res,403,{error:'انضم للمجتمع أولًا'});
      const members=state.memberships.filter(m=>m.communityId===room.communityId&&m.status!=='banned'&&isRoomJoined(m.userId,room))
        .map(m=>memberView(m,me.id)).filter(Boolean)
        .sort((a,b)=>(b.id===room.hostId)-(a.id===room.hostId)||(b.online-a.online)||(b.rep-a.rep));
      return send(res,200,{room:roomView(room,me.id),
        community:communityView(state.communities.find(c=>c.id===room.communityId),me.id),members,
        supportRoomId:(state.rooms.find(r=>r.communityId===room.communityId&&r.kind==='support')||{}).id||null});
    }
    if(needAuth())return;
    if(sub==='join'&&method==='POST'){
      if(!activeMember(me.id,room.communityId))return send(res,403,{error:'انضم للمجتمع أولًا'});
      if(room.archived)return send(res,403,{error:'هذه الغرفة مؤرشفة'});
      const pref=roomPref(me.id,room.id,true);pref.joined=true;pref.joinedAt=now();save();
      return send(res,200,{room:roomView(room,me.id),joined:true});
    }
    if(sub==='leave'&&method==='POST'){
      const pref=roomPref(me.id,room.id,true);pref.joined=false;pref.joinedAt=0;pref.pinned=false;save();
      return send(res,200,{room:roomView(room,me.id),joined:false});
    }
    if(sub==='settings'&&method==='POST'){
      if(!activeMember(me.id,room.communityId))return send(res,403,{error:'انضم للمجتمع أولًا'});
      const pref=roomPref(me.id,room.id,true);
      if(body.notify!==undefined){
        if(!['all','mentions','mute'].includes(body.notify))return send(res,400,{error:'خيار إشعارات غير صحيح'});
        pref.notify=body.notify;
      }
      if(body.pinned!==undefined){if(body.pinned&&!isRoomJoined(me.id,room))return send(res,403,{error:'انضم للشات أولًا ثم ثبّته'});pref.pinned=!!body.pinned;}
      if(body.bubble!==undefined){
        const bid=clean(body.bubble,60);
        if(bid){
          const item=STORE.find(i=>i.id===bid&&i.kind==='bubble');
          if(!item||!me.owned.includes(bid))return send(res,403,{error:'هذه الفقاعة غير مملوكة لك، اشترها من المتجر أولًا'});
          if(item.plus&&!isPlus(me))return send(res,403,{error:'هذه الفقاعة حصرية لعضوية Saudimino+ النشطة'});
        }
        pref.bubble=bid;
      }
      save();return send(res,200,{room:roomView(room,me.id),myPrefs:{notify:pref.notify,pinned:pref.pinned,bubble:pref.bubble}});
    }
    if(sub==='search'&&method==='GET'){
      if(!activeMember(me.id,room.communityId))return send(res,403,{error:'انضم للمجتمع أولًا'});
      const q=clean(url.searchParams.get('q'),80).toLowerCase();
      if(!q)return send(res,200,{results:[]});
      const results=visibleRoomMessages(room,me.id)
        .filter(m=>(m.body||'').toLowerCase().includes(q))
        .slice(-100).reverse().map(m=>msgView(m,me.id));
      return send(res,200,{results});
    }
    if(sub==='favorites'&&method==='GET'){
      if(!activeMember(me.id,room.communityId))return send(res,403,{error:'انضم للمجتمع أولًا'});
      const ids=new Set(state.favMessages.filter(f=>f.userId===me.id&&f.roomId===room.id).map(f=>f.messageId));
      const messages=state.messages.filter(m=>ids.has(m.id)&&!m.clearedAll&&!hasBlocked(me.id,m.authorId))
        .sort((a,b)=>b.createdAt-a.createdAt).map(m=>msgView(m,me.id));
      return send(res,200,{messages});
    }
    if(sub==='favorites'&&method==='POST'){
      if(!activeMember(me.id,room.communityId))return send(res,403,{error:'انضم للمجتمع أولًا'});
      const msg=state.messages.find(x=>x.id===+body.messageId&&x.roomId===room.id&&!x.clearedAll);
      if(!msg)return send(res,404,{error:'الرسالة غير موجودة'});
      const i=state.favMessages.findIndex(f=>f.userId===me.id&&f.messageId===msg.id);
      let favorite;
      if(i>=0){state.favMessages.splice(i,1);favorite=false;}
      else{state.favMessages.push({userId:me.id,messageId:msg.id,roomId:room.id,createdAt:now()});favorite=true;}
      save();return send(res,200,{favorite,message:msgView(msg,me.id)});
    }
    if(sub==='clear'&&method==='POST'){
      if(!activeMember(me.id,room.communityId))return send(res,403,{error:'انضم للمجتمع أولًا'});
      const scope=body.scope==='all'?'all':'me';
      if(scope==='all'){
        if(!canModRoom(me.id,room))return send(res,403,{error:'مسح الشات للجميع للهوست ومساعديه ووكيل المجتمع والقادة والمنسقين فقط'});
        state.messages.forEach(m=>{if(m.roomId===room.id)m.clearedAll=true;});
        logAudit(room.communityId,me.id,'room-clear-all','room',room.id,room.name);
      }else{
        const pref=roomPref(me.id,room.id,true);
        pref.clearedAt=now();
        pref.clearedBeforeId=state.messages.filter(m=>m.roomId===room.id).reduce((mx,m)=>Math.max(mx,m.id),0);
      }
      save();return send(res,200,{ok:true,scope});
    }
    if(sub==='transfer-host'&&method==='POST'){
      if(room.hostId!==me.id&&!isLeader(me.id,room.communityId))return send(res,403,{error:'نقل هوست الغرفة للهوست الحالي أو وكيل المجتمع/القادة فقط'});
      const target=activeMember(+body.userId,room.communityId);
      if(!target||target.userId===room.hostId)return send(res,404,{error:'العضو غير موجود أو هو الهوست أصلًا'});
      room.hostTransferRequest={userId:target.userId,fromId:me.id,createdAt:now()};
      logAudit(room.communityId,me.id,'room-transfer-host-request','room',room.id,'طلب نقل الهوست إلى '+target.userId);
      notify(target.userId,'room-host-transfer',me.name+' يطلب نقل هوست غرفة '+room.name+' إليك','room-transfer:'+room.id,room.communityId);
      save();return send(res,200,{room:roomView(room,me.id),requested:true});
    }
    if(sub==='transfer-host-respond'&&method==='POST'){
      const req=room.hostTransferRequest;
      if(!req||req.userId!==me.id)return send(res,404,{error:'لا يوجد طلب نقل هوست لك في هذه الغرفة'});
      room.hostTransferRequest=null;
      if(body.accept){
        const oldHost=room.hostId;room.hostId=me.id;
        room.coHosts=(room.coHosts||[]).filter(id=>id!==me.id);
        const pref=roomPref(me.id,room.id,true);pref.joined=true;pref.joinedAt=pref.joinedAt||now();
        logAudit(room.communityId,me.id,'room-transfer-host','room',room.id,`من ${oldHost||'—'} إلى ${me.id}`);
        if(oldHost&&oldHost!==me.id)notify(oldHost,'room-host',me.name+' قبل هوست غرفة '+room.name,'room:'+room.id,room.communityId);
      }else if(req.fromId)notify(req.fromId,'room-host',me.name+' رفض نقل هوست غرفة '+room.name,'room:'+room.id,room.communityId);
      save();return send(res,200,{room:roomView(room,me.id),accepted:!!body.accept});
    }
    if(sub==='co-hosts'&&method==='POST'){
      if(room.hostId!==me.id&&!isLeader(me.id,room.communityId))return send(res,403,{error:'إضافة مساعدي الهوست للهوست أو وكيل المجتمع/القادة فقط'});
      const target=activeMember(+body.userId,room.communityId);
      if(!target||target.userId===room.hostId)return send(res,404,{error:'العضو غير موجود أو هو الهوست'});
      room.coHosts=Array.isArray(room.coHosts)?room.coHosts:[];
      if(body.add){
        if(!room.coHosts.includes(target.userId)){
          if(room.coHosts.length>=50)return send(res,400,{error:'الحد الأقصى 50 مساعد هوست'});
          room.coHosts.push(target.userId);
          notify(target.userId,'room-cohost','صرت مساعد هوست في غرفة '+room.name,'room:'+room.id,room.communityId);
        }
      }else room.coHosts=room.coHosts.filter(id=>id!==target.userId);
      logAudit(room.communityId,me.id,body.add?'room-cohost-add':'room-cohost-remove','room',room.id,String(target.userId));
      save();return send(res,200,{room:roomView(room,me.id)});
    }
    if(sub==='invite'&&method==='POST'){
      if(!activeMember(me.id,room.communityId))return send(res,403,{error:'انضم للمجتمع أولًا'});
      if(room.membersCanInvite===false&&!canModRoom(me.id,room))return send(res,403,{error:'دعوة الأعضاء مقصورة على الهوست ومساعديه والقائد والمنسقين في هذه الغرفة'});
      const target=activeMember(+body.userId,room.communityId);
      if(!target||target.userId===me.id)return send(res,404,{error:'العضو غير موجود'});
      if(isRoomJoined(target.userId,room))return send(res,400,{error:'هذا العضو منضم للغرفة أصلًا'});
      notify(target.userId,'room-invite',me.name+' دعاك لغرفة '+room.name,'room:'+room.id,room.communityId);
      save();return send(res,200,{ok:true});
    }
    if(sub==='mute'&&method==='POST'){
      if(!(room.hostId===me.id||isCoHost(me.id,room)||isLeader(me.id,room.communityId)))
        return send(res,403,{error:'المنسق ما يقدر يكتم أحدًا — الكتم للهوست ومساعديه ووكيل المجتمع والقادة فقط'});
      const target=activeMember(+body.userId,room.communityId);
      if(!target||target.userId===me.id||target.role==='agent'
        ||(target.role==='leader'&&!isAgent(me.id,room.communityId))
        ||(target.userId===room.hostId&&!isLeader(me.id,room.communityId)))
        return send(res,400,{error:'ما تقدر تكتم هذا العضو'});
      room.mutedUsers=Array.isArray(room.mutedUsers)?room.mutedUsers:[];
      if(body.muted){if(!room.mutedUsers.includes(target.userId))room.mutedUsers.push(target.userId);}
      else room.mutedUsers=room.mutedUsers.filter(id=>id!==target.userId);
      logAudit(room.communityId,me.id,body.muted?'room-mute':'room-unmute','room',room.id,String(target.userId));
      save();return send(res,200,{room:roomView(room,me.id)});
    }
    if(sub==='update'&&method==='POST'){
      const identityFields=['name','description','longDescription','banner','cover','background','archived'];
      const touchesIdentity=identityFields.some(k=>body[k]!==undefined);
      if(touchesIdentity&&!canEditRoom(me.id,room))
        return send(res,403,{error:'تعديل هوية الغرفة وبانرها ووصفها للهوست أو وكيل المجتمع/القادة فقط'});
      if(!touchesIdentity&&!canModRoom(me.id,room))
        return send(res,403,{error:'تعديل إعلان وقوانين الغرفة للهوست ووكيل المجتمع والقادة والمنسقين فقط'});
      if(body.name!==undefined)room.name=clean(body.name,40)||room.name;
      if(body.description!==undefined)room.description=clean(body.description,160);
      if(body.longDescription!==undefined)room.longDescription=clean(body.longDescription,4000);
      if(body.announcement!==undefined)room.announcement=clean(body.announcement,1000);
      if(body.rules!==undefined)room.rules=clean(body.rules,4000);
      const banner=body.banner!==undefined?body.banner:body.cover;
      if(banner!==undefined){
        if(!isImg(banner))return send(res,400,{error:'صورة البانر غير صالحة أو كبيرة جدًا'});
        room.banner=banner;room.cover=banner;
      }
      if(body.background!==undefined)room.background=sanitizeBackground(body.background);
      const hostFields=['viewOnly','membersCanInvite','slowMode','fullScreenEffects','propsEnabled'];
      if(hostFields.some(k=>body[k]!==undefined)){
        if(room.hostId!==me.id&&!isLeader(me.id,room.communityId))return send(res,403,{error:'إعدادات الغرفة هذه للهوست أو وكيل المجتمع/القادة فقط'});
        if(body.viewOnly!==undefined)room.viewOnly=!!body.viewOnly;
        if(body.membersCanInvite!==undefined)room.membersCanInvite=!!body.membersCanInvite;
        if(body.slowMode!==undefined){if(![0,5,10,30,60].includes(+body.slowMode))return send(res,400,{error:'قيمة الوضع البطيء غير صحيحة'});room.slowMode=+body.slowMode;}
        if(body.fullScreenEffects!==undefined){if(!['all','featured','off'].includes(body.fullScreenEffects))return send(res,400,{error:'قيمة التأثيرات غير صحيحة'});room.fullScreenEffects=body.fullScreenEffects;}
        if(body.propsEnabled!==undefined)room.propsEnabled=!!body.propsEnabled;
      }
      if(body.archived!==undefined){
        if(!isLeader(me.id,room.communityId))return send(res,403,{error:'أرشفة الغرفة لوكيل المجتمع/القادة فقط'});
        room.archived=!!body.archived;
      }
      logAudit(room.communityId,me.id,'room-update','room',room.id,room.name);
      save();return send(res,200,{room:roomView(room,me.id)});
    }
    if(sub==='delete'&&method==='POST'){
      if(!isLeader(me.id,room.communityId))return send(res,403,{error:'حذف الغرفة لوكيل المجتمع/القادة فقط'});
      if(['chat','admin','support'].includes(room.kind))return send(res,400,{error:'الغرف الأساسية تُؤرشف ولا تُحذف'});
      logAudit(room.communityId,me.id,'room-delete','room',room.id,room.name);
      state.messages=state.messages.filter(m=>m.roomId!==room.id);
      state.favMessages=state.favMessages.filter(f=>f.roomId!==room.id);
      state.roomPrefs=state.roomPrefs.filter(x=>x.roomId!==room.id);
      state.rooms=state.rooms.filter(r=>r.id!==room.id);
      save();return send(res,200,{ok:true});
    }
    if(sub==='messages'&&method==='POST'){
      const comm=state.communities.find(c=>c.id===room.communityId);
      if(!activeMember(me.id,room.communityId,true)) return send(res,403,{error:isMuted(memberOf(me.id,room.communityId))?'أنت مكتوم مؤقتًا في هذا المجتمع':'انضم للمجتمع أولًا أو أنت محظور منه'});
      if(comm&&comm.archived)return send(res,403,{error:'المجتمع مؤرشف'});
      if(room.archived)return send(res,403,{error:'هذه الغرفة مؤرشفة'});
      if(room.kind==='admin'&&!canModRoom(me.id,room))return send(res,403,{error:'غرفة الإعلانات الإدارية للقراءة فقط — النشر فيها لوكيل المجتمع والقادة والمنسقين'});
      if(!isRoomJoined(me.id,room))return send(res,403,{error:'انضم للشات أولًا عشان ترسل رسائل',code:'join-required'});
      if((room.mutedUsers||[]).includes(me.id))return send(res,403,{error:'أنت مكتوم داخل هذه الغرفة'});
      if(room.viewOnly&&!canModRoom(me.id,room))return send(res,403,{error:'هذه الغرفة للعرض فقط — الإرسال للهوست ومساعديه ووكيل المجتمع والقادة والمنسقين'});
      if(room.slowMode>0&&!canModRoom(me.id,room)){
        const lastMine=state.messages.filter(m=>m.roomId===room.id&&m.authorId===me.id&&!m.clearedAll).sort((a,b)=>b.createdAt-a.createdAt)[0];
        if(lastMine&&now()-lastMine.createdAt<room.slowMode*1000)
          return send(res,429,{error:'الوضع البطيء مفعّل — انتظر '+Math.ceil((room.slowMode*1000-(now()-lastMine.createdAt))/1000)+' ثانية قبل رسالتك التالية'});
      }
      const parsed=parseMessage(body,me); if(parsed.error) return send(res,400,{error:parsed.error});
      const quote=body.quoteId?state.messages.find(x=>x.id===+body.quoteId&&x.roomId===room.id):null;
      const msg={id:nextId('message'),roomId:room.id,authorId:me.id,...parsed,quoteId:quote?quote.id:null,hidden:false,clearedAll:false,createdAt:now()};
      const duplicate=state.messages.some(x=>x.authorId===me.id&&x.body===msg.body&&now()-x.createdAt<3600e3);
      const lastPoint=state.repLedger.filter(e=>e.userId===me.id&&e.communityId===room.communityId&&e.reason==='chat'&&e.points>0)
        .sort((a,b)=>b.createdAt-a.createdAt)[0];
      state.messages.push(msg);
      if(msg.type!=='text'||(msg.body.length>=8&&!duplicate&&(!lastPoint||now()-lastPoint.createdAt>=20000)))
        awardRep(me.id,room.communityId,1,'chat','chat:'+msg.id);
      notifyRoomMessage(room,msg,me);
      save();
      return send(res,201,{message:msgView(msg,me.id)});
    }
  }
  // Drafts: private to their owner, per community.
  if(route==='drafts'&&method==='GET'){
    if(needAuth())return;
    const cid=+url.searchParams.get('communityId')||0;
    return send(res,200,{drafts:state.drafts.filter(d=>d.userId===me.id&&(!cid||d.communityId===cid))
      .sort((a,b)=>b.updatedAt-a.updatedAt)});
  }
  if(route==='drafts'&&method==='POST'){
    if(needAuth())return;
    const cid=+body.communityId, c=state.communities.find(x=>x.id===cid);
    if(!c||!activeMember(me.id,cid))return send(res,403,{error:'المسودات لأعضاء المجتمع فقط'});
    if(['character','rpg'].includes(body.type))return send(res,400,{error:'إنشاء RPG والشخصيات متوقف حاليًا'});
    const type=['blog','poll','quiz','wiki','story','question','image','link'].includes(body.type)?body.type:'blog';
    const fields={type,title:clean(body.title,120),body:clean(body.body,4000),
      options:Array.isArray(body.options)?body.options.map(o=>clean(o,80)).slice(0,6):[],
      correct:Math.max(0,+body.correct||0),image:isImg(body.image)?body.image:'',link:clean(body.link,500),
      category:POST_CATEGORIES.includes(body.category)?body.category:'',
      background:sanitizeBackground(body.background),coverMedia:sanitizeMedia(body.coverMedia),
      inlineImage:isSmallImg(body.inlineImage)?body.inlineImage:'',
      quizQuestions:sanitizeQuizQuestions(body.quizQuestions,{lenient:true}).questions,
      optionImages:(Array.isArray(body.optionImages)?body.optionImages:[]).map(x=>isSmallImg(x)?x:'').slice(0,6),
      pollDurationDays:[1,3,7,14,30].includes(+body.pollDurationDays)?+body.pollDurationDays:7,
      blogBlocks:sanitizeBlogBlocks(body.blogBlocks),
      visibility:['everyone','members','followers'].includes(body.visibility)?body.visibility:'everyone',
      durationDays:[0,1,7,30].includes(+body.durationDays)?+body.durationDays:0,
      gallery:sanitizeGallery(body.gallery),keywords:sanitizeKeywords(body.keywords),
      infoFields:sanitizeInfoFields(body.infoFields),scheduledAt:+body.scheduledAt||0,updatedAt:now()};
    if(!fields.title&&!fields.body&&!fields.image&&!fields.link&&!fields.quizQuestions.length&&!fields.blogBlocks.length&&!fields.gallery.length)
      return send(res,400,{error:'المسودة فارغة'});
    let d=body.id?state.drafts.find(x=>x.id===+body.id&&x.userId===me.id&&x.communityId===cid):null;
    if(d)Object.assign(d,fields);
    else{d={id:nextId('draft'),userId:me.id,communityId:cid,createdAt:now(),...fields};state.drafts.push(d);}
    state.drafts=state.drafts.filter(x=>x.userId!==me.id||x.communityId!==cid)
      .concat(state.drafts.filter(x=>x.userId===me.id&&x.communityId===cid).sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,50));
    save();return send(res,200,{draft:d,count:state.drafts.filter(x=>x.userId===me.id&&x.communityId===cid).length});
  }
  const dmDraft=route.match(/^drafts\/(\d+)\/delete$/);
  if(dmDraft&&method==='POST'){
    if(needAuth())return;
    const before=state.drafts.length;
    state.drafts=state.drafts.filter(d=>!(d.id===+dmDraft[1]&&d.userId===me.id));
    if(state.drafts.length===before)return send(res,404,{error:'المسودة غير موجودة'});
    save();return send(res,200,{ok:true});
  }
  if(route==='my-chats'&&method==='GET'){
    if(needAuth())return;
    const mine=state.memberships.filter(m=>m.userId===me.id&&m.status!=='banned').map(m=>m.communityId);
    const dms=state.dms.filter(d=>d.userIds.includes(me.id)&&!eitherBlocked(me.id,d.userIds.find(id=>id!==me.id))).map(d=>dmView(d,me.id));
    return send(res,200,{rooms:state.rooms.filter(r=>mine.includes(r.communityId)&&!r.archived&&isRoomJoined(me.id,r)).map(r=>roomView(r,me.id)).sort((a,b)=>(b.pinned-a.pinned)||(Math.max(b.lastMessage?b.lastMessage.createdAt:0,b.joinedAt||0)-Math.max(a.lastMessage?a.lastMessage.createdAt:0,a.joinedAt||0))),dms,
      live:state.live.filter(l=>!l.ended&&mine.includes(l.communityId)).map(l=>liveView(l,me.id)),
      favorites:state.favorites.filter(f=>f.userId===me.id).map(f=>publicUser(userById(f.favId),me.id)).filter(Boolean)});
  }
  if(route==='favorite'&&method==='POST'){
    if(needAuth())return;
    const i=state.favorites.findIndex(f=>f.userId===me.id&&f.favId===+body.userId);
    if(i>=0)state.favorites.splice(i,1); else state.favorites.push({userId:me.id,favId:+body.userId});
    save(); return send(res,200,{ok:true});
  }
  const dm=route.match(/^dms\/(\d+)$/);
  if(dm){
    if(needAuth())return;
    const other=userById(+dm[1]); if(!other) return send(res,404,{error:'المستخدم غير موجود'});
    let conv=state.dms.find(d=>d.userIds.includes(me.id)&&d.userIds.includes(other.id));
    if(!conv){conv={id:nextId('dm'),userIds:[me.id,other.id],messages:[],createdAt:now()};state.dms.push(conv);save();}
    if(method==='GET'){
      if(eitherBlocked(me.id,other.id)) return send(res,200,{other:publicUser(other,me.id),blocked:true,messages:[]});
      conv.messages.forEach(m=>{if(m.authorId!==me.id)m.read=true;}); save();
      return send(res,200,{other:publicUser(other,me.id),blocked:false,messages:conv.messages.map(m=>{
        const q=m.quoteId?conv.messages.find(x=>x.id===m.quoteId):null;
        return {...m,author:publicUser(userById(m.authorId),me.id),quote:q?{id:q.id,body:q.body,authorName:(userById(q.authorId)||{}).name||'عضو'}:null};
      })}); }
    if(method==='POST'){
      if(eitherBlocked(me.id,other.id)) return send(res,403,{error:'المراسلة موقوفة بسبب الحظر'});
      const parsed=parseMessage(body,me); if(parsed.error) return send(res,400,{error:parsed.error});
      const quote=body.quoteId?conv.messages.find(x=>x.id===+body.quoteId):null;
      const msg={id:nextId('message'),authorId:me.id,...parsed,quoteId:quote?quote.id:null,read:false,createdAt:now()};
      conv.messages.push(msg); const ctxCid=body.communityId?+body.communityId:null; const validCtx=ctxCid&&activeMember(me.id,ctxCid)&&activeMember(other.id,ctxCid)?ctxCid:null; notify(other.id,'dm',me.name+' أرسل لك رسالة خاصة','',validCtx); save();
      return send(res,201,{message:{...msg,author:publicUser(me,me.id)}});
    }
  }
  // Go Live
  if(route==='live'&&method==='GET'){
    const cid=url.searchParams.get('communityId');
    return send(res,200,{live:state.live.filter(l=>!l.ended&&(!cid||l.communityId===+cid)).map(l=>liveView(l,me&&me.id))});
  }
  if(route==='live'&&method==='POST'){
    if(needAuth())return;
    const roomId=body.roomId?+body.roomId:null;
    const room=roomId?state.rooms.find(r=>r.id===roomId):null;
    if(roomId&&!room)return send(res,404,{error:'الغرفة غير موجودة'});
    const cid=room?room.communityId:(body.communityId?+body.communityId:null);
    if(room){
      if(body.communityId&&+body.communityId!==cid)return send(res,400,{error:'الغرفة لا تنتمي لهذا المجتمع'});
      const err=roomLiveError(me.id,room,true); if(err)return send(res,403,{error:err});
    }else if(cid&&!activeMember(me.id,cid,true)) return send(res,403,{error:'انضم للمجتمع أولًا أو أنت مكتوم/محظور'});
    const comm=cid?state.communities.find(c=>c.id===cid):null;
    if(comm&&comm.archived)return send(res,403,{error:'المجتمع مؤرشف'});
    const type=['voice','screen','video'].includes(body.type)?body.type:'voice';
    if(room){
      const existing=state.live.find(l=>!l.ended&&l.roomId===room.id&&l.type===type);
      if(existing)return send(res,200,{live:liveView(existing,me.id),existing:true});
    }
    const defaultTitle=type==='screen'?'غرفة مشاهدة':type==='video'?'بث فيديو / مشاركة شاشة':'غرفة صوتية';
    const s={id:nextId('live'),communityId:cid,roomId:room?room.id:null,hostId:me.id,type,askToTalk:body.askToTalk===undefined?true:!!body.askToTalk,
      title:clean(body.title,80)||(room?defaultTitle+' • '+room.name:defaultTitle),videoUrl:clean(body.videoUrl,500),
      videoState:{playing:false,position:0,updatedAt:now()},ended:false,createdAt:now(),
      participants:[{userId:me.id,role:'speaker',muted:false,hand:false,lastSeen:now()}],messages:[],signals:[]};
    state.live.push(s); if(cid)awardRep(me.id,cid,5,'live','live:'+s.id); save(); return send(res,201,{live:liveView(s,me.id),existing:false});
  }
  const lm=route.match(/^live\/(\d+)(\/(join|leave|presence|role|message|video|signal))?$/);
  if(lm){
    const s=state.live.find(x=>x.id===+lm[1]); if(!s) return send(res,404,{error:'الغرفة غير موجودة'});
    if(method==='GET'&&!lm[3]){
      const mySignals=me?s.signals.filter(x=>x.toId===me.id):[];
      if(me) s.signals=s.signals.filter(x=>x.toId!==me.id);
      return send(res,200,{live:liveView(s,me&&me.id),signals:mySignals});
    }
    if(needAuth())return;
    const sub=lm[3]; let part=s.participants.find(p=>p.userId===me.id);
    if(sub==='join'){
      if(s.roomId){const err=roomLiveError(me.id,state.rooms.find(r=>r.id===s.roomId));if(err)return send(res,403,{error:err});}
      else if(s.communityId&&!activeMember(me.id,s.communityId))return send(res,403,{error:'لازم تكون عضوًا نشطًا في المجتمع'});
      if(!part){part={userId:me.id,role:(s.hostId===me.id||!s.askToTalk)?'speaker':'listener',muted:true,hand:false,lastSeen:now()};s.participants.push(part);
        if(s.communityId)awardRep(me.id,s.communityId,5,'live','live:'+s.id);}
      part.lastSeen=now();
    }
    if(sub==='leave'){ s.participants=s.participants.filter(p=>p.userId!==me.id); if(s.hostId===me.id)s.ended=true; }
    if(sub==='presence'&&part){if(body.muted===false&&s.askToTalk&&s.hostId!==me.id&&part.role!=='speaker')return send(res,403,{error:'طلب التحدث مفعّل — ارفع يدك وانتظر موافقة المضيف'});part.muted=!!body.muted;part.hand=!!body.hand;part.lastSeen=now();}
    if(sub==='role'){ if(s.hostId!==me.id)return send(res,403,{error:'المضيف فقط'}); const t=s.participants.find(p=>p.userId===+body.userId); if(t)t.role=body.role==='speaker'?'speaker':'listener'; }
    if(sub==='message'){
      if(s.roomId){const err=roomLiveError(me.id,state.rooms.find(r=>r.id===s.roomId),true);if(err)return send(res,403,{error:err});}
      else if(s.communityId&&!activeMember(me.id,s.communityId,true))return send(res,403,{error:'أنت مكتوم أو محظور في هذا المجتمع'});
      const text=clean(body.body,500); if(text)s.messages.push({id:nextId('message'),authorId:me.id,body:text,createdAt:now()});
    }
    if(sub==='video'){ if(s.hostId!==me.id)return send(res,403,{error:'المضيف فقط'}); if(body.videoUrl!==undefined)s.videoUrl=clean(body.videoUrl,500); s.videoState={playing:!!body.playing,position:+body.position||0,updatedAt:now()}; }
    if(sub==='signal'){ s.signals.push({fromId:me.id,toId:+body.toId,data:body.data,createdAt:now()}); s.signals=s.signals.slice(-200); }
    save(); return send(res,200,{live:liveView(s,me.id)});
  }
  return send(res,404,{error:'غير موجود'});
}
function dmView(d,meId){
  const otherId=d.userIds.find(id=>id!==meId), last=d.messages[d.messages.length-1];
  return {id:d.id,other:publicUser(userById(otherId),meId),lastMessage:last||null,
    unread:d.messages.filter(m=>m.authorId!==meId&&!m.read).length};
}
function liveView(s,meId){
  return {id:s.id,communityId:s.communityId,roomId:s.roomId||null,hostId:s.hostId,type:s.type,askToTalk:s.askToTalk===undefined?true:!!s.askToTalk,title:s.title,videoUrl:s.videoUrl,videoState:s.videoState,
    ended:s.ended,createdAt:s.createdAt,host:publicUser(userById(s.hostId),meId),
    participants:s.participants.filter(p=>now()-p.lastSeen<120000).map(p=>{const membership=s.communityId?memberOf(p.userId,s.communityId):null;
      return {...p,lastSeen:meId===p.userId?p.lastSeen:undefined,user:membership?memberView(membership,meId):publicUser(userById(p.userId),meId)};}),
    messages:s.messages.slice(-100).map(m=>{const membership=s.communityId?memberOf(m.authorId,s.communityId):null;
      return {...m,author:membership?memberView(membership,meId):publicUser(userById(m.authorId),meId)};})};
}

// ---------- privacy page (/privacy) ----------
// Standalone Arabic/English page for the Google OAuth consent screen
// (Homepage: https://saudimino.onrender.com — Privacy policy:
// https://saudimino.onrender.com/privacy) and linked from sign-in.
function privacyPage(lang){
  const en=lang==='en';
  const t=en?{
    title:'Privacy Policy — Saudimino',h:'Privacy Policy',updated:'Last updated: 18 December 2026',
    intro:'Saudimino is a communities app. This page explains, simply and honestly, what data we store and why.',
    sections:[
      ['What we store','Your account name, username and email; your profile (picture, bio, note, background and similar choices); the communities you join and your role in them; content you create (posts, comments, chat messages, stickers and voice messages); activity minutes, reputation (REP), check-ins, coins and wallet history; notifications; and your language and visibility choices. If you sign up with email, your password is stored only as a scrypt hash, never as plain text.'],
      ['Sign in with Google','If you continue with Google, Google shares your name, email address, profile picture and a Google account identifier (sub) with us. We use them only to create your Saudimino account or link Google to your existing account with the same verified email, and to show your name and picture. We do not receive your Google password, and we do not access your Gmail, Drive, contacts or any other Google data.'],
      ['How we use it','To run your account and communities, show your content to the members you interact with, send notifications, calculate activity/reputation/coins, prevent abuse, and let community agents, leaders and curators moderate their communities. Your email address and coin balance are private to you and are not shown to other members.'],
      ['Sharing','We do not sell your data and we do not use it for advertising. Other members see your profile and the content you post according to the community and your visibility settings. The site is hosted on Render and its database on Neon, so those providers process the data only to host the service.'],
      ['Cookies and device storage','We use one HttpOnly session cookie to keep you signed in, and your language choice is saved on your device (localStorage).'],
      ['Deleting your account and contact','To request deletion of your account and data, or for any privacy question, contact the site administration from the Technical Support room in the Saudi Arabia community inside Saudimino. We verify that the request comes from the account owner, then delete the account and its profile data; some records may remain for a limited time in backups or moderation logs where needed for safety.'],
      ['Changes','If this policy changes, the updated version will be published on this page with a new date.']],
    home:'Back to Saudimino',other:'العربية',otherHref:'/privacy?lang=ar'
  }:{
    title:'سياسة الخصوصية — Saudimino',h:'سياسة الخصوصية',updated:'آخر تحديث: 18 ديسمبر 2026',
    intro:'Saudimino تطبيق مجتمعات. هذه الصفحة تشرح ببساطة وصدق وش البيانات اللي نخزنها وليش.',
    sections:[
      ['وش نخزن','اسم حسابك واسم المستخدم وإيميلك؛ بروفايلك (الصورة والنبذة والنوت والخلفية وخيارات مشابهة)؛ المجتمعات اللي تنضم لها ودورك فيها؛ المحتوى اللي تنشئه (المنشورات والتعليقات ورسائل الشات والملصقات والرسائل الصوتية)؛ دقائق النشاط والسمعة REP وتسجيل الحضور والعملات وسجل المحفظة؛ التنبيهات؛ وخيارات اللغة والظهور. إذا سجلت بالإيميل، كلمة مرورك تنحفظ مشفرة بـscrypt فقط ولا تنحفظ كنص واضح أبدًا.'],
      ['تسجيل الدخول بقوقل','إذا تابعت باستخدام Google، قوقل يشاركنا اسمك وإيميلك وصورة بروفايلك ومعرّف حساب قوقل (sub). نستخدمها فقط لإنشاء حسابك في Saudimino أو ربط قوقل بحسابك الموجود بنفس الإيميل الموثق، ولعرض اسمك وصورتك. ما يوصلنا كلمة مرور قوقل، وما نوصل لبريدك في Gmail أو ملفاتك في Drive أو جهات اتصالك أو أي بيانات قوقل ثانية.'],
      ['كيف نستخدمها','لتشغيل حسابك ومجتمعاتك، وعرض محتواك للأعضاء اللي تتفاعل معهم، وإرسال التنبيهات، وحساب النشاط والسمعة والعملات، ومنع الإساءة، وتمكين وكيل المجتمع والقادة والمنسقين من الإشراف على مجتمعاتهم. إيميلك ورصيد عملاتك خاصان فيك ولا يظهران لبقية الأعضاء.'],
      ['المشاركة','ما نبيع بياناتك ولا نستخدمها للإعلانات. بقية الأعضاء يشوفون بروفايلك والمحتوى اللي تنشره حسب المجتمع وإعدادات ظهورك. الموقع مستضاف على Render وقاعدة بياناته على Neon، فهذان المزودان يعالجان البيانات فقط لاستضافة الخدمة.'],
      ['الكوكيز والتخزين على الجهاز','نستخدم كوكي جلسة واحد HttpOnly عشان تبقى مسجل دخولك، واختيار لغتك ينحفظ على جهازك (localStorage).'],
      ['حذف حسابك والتواصل','لطلب حذف حسابك وبياناتك، أو لأي سؤال عن الخصوصية، تواصل مع إدارة الموقع من غرفة الدعم الفني في مجتمع السعودية داخل Saudimino. نتحقق أن الطلب من صاحب الحساب، ثم نحذف الحساب وبيانات بروفايله؛ وقد تبقى بعض السجلات مدة محدودة في النسخ الاحتياطية أو سجلات الإشراف عند الحاجة للسلامة.'],
      ['التغييرات','إذا تغيرت هذه السياسة، تنشر النسخة المحدثة في هذه الصفحة بتاريخ جديد.']],
    home:'العودة إلى Saudimino',other:'English',otherHref:'/privacy?lang=en'
  };
  return `<!DOCTYPE html><html lang="${en?'en':'ar'}" dir="${en?'ltr':'rtl'}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>${t.title}</title>
<style>body{margin:0;background:#0e0a24;color:#fff;font-family:-apple-system,"Segoe UI",Tahoma,Arial,sans-serif}
.wrap{max-width:640px;margin:0 auto;padding:26px 18px 44px}.logo{width:72px;height:72px;margin:8px auto 10px;border-radius:50%;
border:5px solid #2ea6ff;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:900;color:#fff;
box-shadow:0 0 22px #2ea6ff88;background:#171233}h1{text-align:center;font-size:24px;margin:8px 0 4px}
.updated,.intro{text-align:center;color:#b9b3e6;line-height:1.9}.card{background:#1d1547;border:1px solid #ffffff1f;
border-radius:18px;padding:18px;margin-top:16px}h2{font-size:16px;margin:18px 0 6px}h2:first-child{margin-top:0}
p{color:#e6e2ff;line-height:2;margin:0}.links{display:flex;gap:16px;justify-content:center;margin-top:22px}
a{color:#2ea6ff;font-weight:700;text-decoration:none}</style></head><body><div class="wrap">
<div class="logo">S</div><h1>${t.h}</h1><p class="updated">${t.updated}</p><p class="intro">${t.intro}</p>
<div class="card">${t.sections.map(([h,b])=>`<h2>${h}</h2><p>${b}</p>`).join('')}</div>
<div class="links"><a href="/">${t.home}</a><a href="${t.otherHref}">${t.other}</a></div>
</div></body></html>`;
}

// ---------- static ----------
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'};
function serveStatic(req,res,url){
  if(url.pathname==='/privacy'||url.pathname==='/privacy/'){
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});
    return res.end(privacyPage(url.searchParams.get('lang')==='en'?'en':'ar'));
  }
  const file=url.pathname==='/'?'/index.html':url.pathname;
  const full=path.join(PUBLIC_DIR,path.normalize(file));
  if(!full.startsWith(PUBLIC_DIR)||!fs.existsSync(full)||fs.statSync(full).isDirectory()){
    res.writeHead(200,{'Content-Type':MIME['.html'],'Cache-Control':'no-cache'});
    return res.end(fs.readFileSync(path.join(PUBLIC_DIR,'index.html')));
  }
  res.writeHead(200,{'Content-Type':MIME[path.extname(full)]||'application/octet-stream','Cache-Control':'no-cache'});
  res.end(fs.readFileSync(full));
}
async function flushSave(){clearTimeout(saveTimer);try{if(pool)await pool.query('UPDATE app_state SET data=$1 WHERE id=1',[JSON.stringify(state)]);else fs.writeFileSync(DATA_FILE,JSON.stringify(state));}catch(e){}}
process.on('SIGTERM',async()=>{await flushSave();process.exit(0);});
process.on('SIGINT',async()=>{await flushSave();process.exit(0);});
initStore().then(()=>{
  http.createServer(async(req,res)=>{
    const url=new URL(req.url,'http://localhost');
    try{ if(url.pathname.startsWith('/api/')) await api(req,res,url); else serveStatic(req,res,url); }
    catch(e){ console.error(e); send(res,500,{error:'خطأ في الخادم'}); }
  }).listen(PORT,()=>console.log(`Saudimino running on http://localhost:${PORT}`));
}).catch(e=>{console.error('Failed to init store:',e.message);process.exit(1);});
