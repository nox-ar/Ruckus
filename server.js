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
// Boost milestone frames: unlocked per community by its total boosts.
// 250 is for every member of the community; 2,500 / 7,500 / 15,000 also
// require the member to have boosted at least once in that community
// (memberships.boostCount). They are not store items and cannot be bought.
const BOOST_FRAMES=[
  {id:'frame-boost-spark',kind:'frame',boostFrame:true,threshold:250,needsContribution:false,
   name:'إطار شرارة البوست',nameEn:'Boost Spark Frame',
   css:'0 0 0 3px #8b5cf6,0 0 10px #8b5cf688'},
  {id:'frame-boost-lightning',kind:'frame',boostFrame:true,threshold:2500,needsContribution:true,
   name:'إطار صاعقة البوست',nameEn:'Boost Lightning Frame',
   css:'0 0 0 3px #22c55e,0 0 0 5px #7c3aed,0 0 16px #22c55e99'},
  {id:'frame-boost-storm',kind:'frame',boostFrame:true,threshold:7500,needsContribution:true,
   name:'إطار عاصفة البوست',nameEn:'Boost Storm Frame',
   css:'0 0 0 3px #a78bfa,0 0 0 6px #16a34a,0 0 22px #7c3aedcc,0 0 34px #22c55e66'},
  {id:'frame-boost-legend',kind:'frame',boostFrame:true,threshold:15000,needsContribution:true,
   name:'إطار أسطورة البوست',nameEn:'Boost Legend Frame',
   css:'0 0 0 3px #4ade80,0 0 0 6px #7c3aed,0 0 0 8px #22c55e,0 0 28px #7c3aedee,0 0 44px #22c55e88'},
];
const boostFrameById=id=>BOOST_FRAMES.find(f=>f.id===id)||null;
// Thresholds were halved after launch; migrate equipped/announced legacy ids.
const LEGACY_BOOST_FRAME_IDS={'frame-boost-500':'frame-boost-spark','frame-boost-5000':'frame-boost-lightning','frame-boost-15000':'frame-boost-storm','frame-boost-30000':'frame-boost-legend','frame-boost-250':'frame-boost-spark','frame-boost-2500':'frame-boost-lightning','frame-boost-7500':'frame-boost-storm'};
const migrateBoostFrameId=id=>LEGACY_BOOST_FRAME_IDS[id]||id;
// Is this boost frame unlocked for this member in this community?
function boostFrameUnlocked(frame,community,member){
  if(!frame||!community||!member||member.status==='banned')return false;
  if((+community.boosts||0)<frame.threshold)return false;
  if(frame.needsContribution&&!(+member.boostCount>0))return false;
  return true;
}
// Announce newly unlocked boost frames to every active member once.
// Shared by member boosts and the developer boost gift.
function announceBoostFrames(c,actorId){
  c.boostFramesAnnounced=Array.isArray(c.boostFramesAnnounced)?c.boostFramesAnnounced:[];
  const newlyUnlocked=BOOST_FRAMES.filter(f=>(+c.boosts||0)>=f.threshold&&!c.boostFramesAnnounced.includes(f.id));
  for(const f of newlyUnlocked){
    c.boostFramesAnnounced.push(f.id);
    const note=f.needsContribution
      ?`انفتح ${f.name} في مجتمع ${c.name} بعد ${f.threshold.toLocaleString('en-US')} بوست! متاح لمن شارك بالبوستات — جهّزه من صفحة Boosts`
      :`انفتح ${f.name} في مجتمع ${c.name} بعد ${f.threshold.toLocaleString('en-US')} بوست! متاح لكل الأعضاء — جهّزه من صفحة Boosts`;
    state.memberships.filter(m=>m.communityId===c.id&&m.status!=='banned')
      .forEach(m=>notify(m.userId,'boost-frame',note,'',c.id));
    logAudit(c.id,actorId,'boost-frame-unlocked','community',c.id,f.id);
  }
  return newlyUnlocked;
}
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
// The Saudimino+ frame is only visible while the subscription is active.
// A community frame of 'none' is an explicit "no frame here" choice and
// must not fall back to the global frame (that fallback made the frame
// stick on the profile after choosing "none" in Edit Profile).
const visibleFrame=(u,frameId)=>frameId==='none'?'':((frameId==='frame-plus'&&!isPlus(u))?'':(frameId||''));
const visibleFrameLocal=(u,member)=>!member?'':(member.frame==='none'?'none':visibleFrame(u,member.frame));
// Popularity (REP) lives on each community membership, so the daily cap
// is per member per community. The overall cap is 450 and the per-action
// caps below sum to exactly 450 (boosts earn no REP).
const REP_DAILY_CAP=450;
const REP_RULES=[
 {key:'checkin',label:'حضور يومي',points:10,dailyCap:10,note:'مرة واحدة يوميًا لكل مجتمع'},
 {key:'activity',label:'نشاط حقيقي',points:1,dailyCap:55,note:'نقطة كل 10 دقائق نشاط موثقة، والخمول أو إخفاء الصفحة لا يحسب'},
 {key:'post',label:'منشور',points:10,dailyCap:50,note:'حد 5 منشورات يوميًا لكل مجتمع'},
 {key:'comment',label:'تعليق',points:3,dailyCap:60,note:'التعليق أقل من 10 أحرف أو المكرر لا يعطي نقاطًا'},
 {key:'like',label:'إعجاب مستلم',points:1,dailyCap:60,note:'لا نقاط لإعجاب النفس أو تكرار الإعجاب والإلغاء'},
 {key:'poll',label:'تصويت استطلاع',points:2,dailyCap:10,note:'مرة لكل استطلاع'},
 {key:'quiz',label:'اختبار',points:10,dailyCap:50,note:'10 لكل اختبار مكتمل، مرة لكل اختبار'},
 {key:'chat',label:'رسائل دردشة',points:1,dailyCap:30,note:'رسالة ذات معنى كل 20 ثانية على الأقل، والمكررة لا تعطي'},
 {key:'live',label:'غرفة المشاهدة / اللايف',points:10,dailyCap:100,note:'10 شعبية كل 10 دقائق، وكل شخص إضافي في اللايف يزيد المعدل 10٪، بسقف يومي 100'},
 {key:'games',label:'ألعاب المجتمع',points:5,dailyCap:25,note:'5 شعبية لكل مباراة مكتملة ذات معنى داخل المجتمع'}];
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
  state.users.forEach(u=>{delete u.capsuleFont;delete u.capsuleColor;Object.assign(u,{username:u.username||('@user'+u.id),avatar:u.avatar||'',cover:u.cover||'',note:u.note||{text:'',color:'#ffffff'},frame:migrateBoostFrameId(u.frame||''),frameOptOut:!!u.frameOptOut,nameStyle:u.nameStyle||'',bubble:u.bubble||'',effect:u.effect||'',plusUntil:+u.plusUntil||0,coins:u.coins??100,owned:u.owned||[],title:u.title||'',music:u.music||'',visibility:u.visibility||'visible',googleSub:typeof u.googleSub==='string'?u.googleSub:'',signupMethod:['google','email'].includes(u.signupMethod)?u.signupMethod:(u.googleSub&&!u.passHash?'google':(u.passHash?'email':'')),googleLinkedAt:+u.googleLinkedAt||0,lastLoginAt:+u.lastLoginAt||0,createdAt:+u.createdAt||0,language:(u.language==='en'||u.language==='ar')?u.language:'ar',lastSeen:u.lastSeen||u.createdAt||now(),activity:u.activity||[],dailyClaim:u.dailyClaim||'',badges:u.badges||[],gallery:u.gallery||[],accent:u.accent||u.color||'#7c5cff',bg:u.bg||'',tint:!!u.tint,lastActivityAt:u.lastActivityAt||0,lastHeartbeatAt:u.lastHeartbeatAt||0,heartbeatSession:u.heartbeatSession||'',activityRemainderMs:Math.max(0,Math.min(59999,+u.activityRemainderMs||0)),heartbeatCommunityId:u.heartbeatCommunityId||null,activityTotals:u.activityTotals||{},gameRewardAt:u.gameRewardAt||0,supporterPoints:+u.supporterPoints||0,plusSince:+u.plusSince||0})});
  state.users.forEach(u=>{const gp=(u.globalProfile&&typeof u.globalProfile==='object'&&!Array.isArray(u.globalProfile))?u.globalProfile:{};
    u.globalProfile={name:typeof gp.name==='string'&&gp.name?gp.name:u.name,avatar:typeof gp.avatar==='string'?gp.avatar:(u.avatar||''),
      accent:isColor(gp.accent)?gp.accent:(u.accent||u.color||'#7c5cff'),bio:typeof gp.bio==='string'?gp.bio:(u.bio||''),
      title:typeof gp.title==='string'?gp.title:(u.title||''),cover:typeof gp.cover==='string'?gp.cover:(u.cover||''),
      music:typeof gp.music==='string'?gp.music:(u.music||''),
      profileSong:sanitizeProfileSong(gp.profileSong).song||null,
      donationCoinVisible:gp.donationCoinVisible!==undefined?!!gp.donationCoinVisible:state.memberships.some(m=>m.userId===u.id&&m.status!=='banned'&&m.donationCoinVisible!==false)||!state.memberships.some(m=>m.userId===u.id)};
    if(u.globalProfile.profileSong)u.globalProfile.music=u.globalProfile.profileSong.title;});
  state.communities.forEach(c=>Object.assign(c,{slug:c.slug||('community-'+c.id),language:c.language||'Arabic',category:c.category||'عام',rules:c.rules||'',boosts:c.boosts||0,boostEvents:c.boostEvents||[],logo:c.logo||'',cover:c.cover||c.banner||'',banner:c.banner||c.cover||'',privacy:['public','approval','closed'].includes(c.privacy)?c.privacy:'public',archived:!!c.archived,saudi:!!c.saudi||c.name==='السعودية',walletCoins:Math.max(0,Math.trunc(+c.walletCoins||0)),donationLedger:Array.isArray(c.donationLedger)?c.donationLedger.filter(x=>x&&userById(x.fromId)&&userById(x.toId)).slice(-500):[],roleBadgeColors:sanitizeRoleBadgeColors(c.roleBadgeColors),customPages:sanitizeCustomPages(c.customPages),tabOrder:sanitizeTabOrder(c.tabOrder,c.customPages),defaultTab:validCommunityTab(c.defaultTab,c.customPages)?c.defaultTab:'trend',welcomeMessage:clean(c.welcomeMessage,300),
    boostFramesAnnounced:Array.isArray(c.boostFramesAnnounced)?[...new Set(c.boostFramesAnnounced.map(migrateBoostFrameId).filter(id=>BOOST_FRAMES.some(f=>f.id===id)))]:BOOST_FRAMES.filter(f=>(+c.boosts||0)>=f.threshold).map(f=>f.id)}));
  state.memberships.forEach(m=>{delete m.capsuleFont;delete m.capsuleColor;Object.assign(m,{rep:m.rep||0,checkins:m.checkins||[],localName:m.localName||'',bio:m.bio||'',title:m.title||'',music:m.music||'',note:m.note||null,bg:m.bg||'',accent:m.accent||'',frame:migrateBoostFrameId(m.frame||''),badges:m.badges||[],tint:!!m.tint,donationCoinVisible:m.donationCoinVisible!==false,roleBadgeVisible:m.roleBadgeVisible!==false,status:m.status||'active',mutedUntil:+m.mutedUntil||0,warnings:+m.warnings||0,strikes:+m.strikes||0,profileHide:(m.profileHide&&typeof m.profileHide==='object'&&(m.profileHide.name||m.profileHide.avatar||m.profileHide.bg))?{name:!!m.profileHide.name,avatar:!!m.profileHide.avatar,bg:!!m.profileHide.bg,reason:clean(m.profileHide.reason,300),by:+m.profileHide.by||0,at:+m.profileHide.at||0}:(m.profileHidden?{name:true,avatar:true,bg:true,reason:'',by:0,at:0}:null),profileHidden:!!(m.profileHide&&(m.profileHide.name||m.profileHide.avatar||m.profileHide.bg))||!!m.profileHidden,profileReset:!!m.profileReset,notifyMuted:!!m.notifyMuted,boostCount:Math.max(0,Math.trunc(+m.boostCount||0)),joinedAt:m.joinedAt||now()});m.wikiOrder=Array.isArray(m.wikiOrder)?[...new Set(m.wikiOrder.map(x=>+x).filter(x=>Number.isInteger(x)&&x>0))].slice(0,200):[];m.profileSong=sanitizeProfileSong(m.profileSong).song||(m.music?{source:'legacy',id:'',title:clean(m.music,160),artist:'',artwork:'',duration:0,streamUrl:'',externalUrl:''}:null);if(m.profileSong)m.music=m.profileSong.title;});
  // Backfill per-member boost contribution from the audit log for data
  // created before memberships.boostCount existed (only fills zeros).
  if(Array.isArray(state.auditLog))for(const a of state.auditLog){
    if(a&&a.action==='boost'){const m=state.memberships.find(x=>x.userId===a.actorId&&x.communityId===a.communityId);
      if(m&&!m.boostCount)m.boostCount=state.auditLog.filter(x=>x&&x.action==='boost'&&x.actorId===a.actorId&&x.communityId===a.communityId).length;}
  }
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
    scheduledAt:+p.scheduledAt||0,publishedAt:+p.publishedAt||0,repAwarded:!!p.repAwarded,studioOrder:Number.isFinite(+p.studioOrder)?+p.studioOrder:0});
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
      hostId:r.hostId||r.creatorId||(comm&&comm.ownerId)||(leader&&leader.userId)||null,sortOrder:Number.isFinite(+r.sortOrder)?+r.sortOrder:0});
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
  state.live.forEach(l=>{l.roomId=+l.roomId||null;l.askToTalk=l.askToTalk===undefined?true:!!l.askToTalk;l.participants=l.participants||[];l.messages=l.messages||[];l.signals=l.signals||[];l.queue=Array.isArray(l.queue)?l.queue:[];l.currentIndex=Math.max(0,Math.min(+l.currentIndex||0,Math.max(0,l.queue.length-1)));if(!l.queue.length&&l.videoUrl)l.queue=[{id:'legacy',url:l.videoUrl,kind:'link',source:'link',title:'فيديو',channel:'',thumbnail:'',duration:0}];const cur=l.queue[l.currentIndex];if(cur)l.videoUrl=cur.url;});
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
  // A new community starts with exactly one chat: «الدردشة الرسمية».
  // Only the seeded Saudi community keeps its admin/support rooms; rooms
  // that already exist elsewhere are never deleted here.
  const want=c.saudi
    ? [['الدردشة الرسمية','الدردشة الرئيسية للمجتمع','chat'],['الإعلانات الإدارية','إعلانات إدارة المجتمع','admin'],['الدعم الفني','تواصل مع إدارة المجتمع','support']]
    : [['الدردشة الرسمية','الدردشة الرئيسية للمجتمع','chat']];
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
// Community page tabs a leader can reorder in the studio; the stored
// order is what every member sees on the community home.
const COMMUNITY_TABS=['chats','trend','constitution','wiki'];
// Leader-made custom pages live on the community and appear as extra
// tabs ('page:<id>') that can be reordered/defaulted like built-in tabs.
const sanitizeCustomPages=v=>{const seen=new Set(),out=[];
  for(const pg of (Array.isArray(v)?v:[])){
    const id=Math.trunc(+(pg&&pg.id)),title=clean(pg&&pg.title,40);
    if(!Number.isInteger(id)||id<=0||seen.has(id)||!title)continue;
    seen.add(id);out.push({id,title,body:clean(pg.body,5000)});
    if(out.length>=10)break;
  }return out;};
const validCommunityTab=(t,pages)=>COMMUNITY_TABS.includes(t)||sanitizeCustomPages(pages).some(pg=>'page:'+pg.id===t);
const sanitizeTabOrder=(v,pages)=>{const all=[...COMMUNITY_TABS,...sanitizeCustomPages(pages).map(pg=>'page:'+pg.id)];
  const seen=new Set(),out=[];
  for(const t of (Array.isArray(v)?v:[])) if(all.includes(t)&&!seen.has(t)){seen.add(t);out.push(t);}
  for(const t of all) if(!seen.has(t))out.push(t);
  return out;};
const sanitizeIdOrder=(v,max=300)=>Array.isArray(v)?[...new Set(v.map(x=>+x).filter(x=>Number.isInteger(x)&&x>0))].slice(0,max):[];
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
  const repToReverse=Math.max(0,(awarded||10)-alreadyReversed);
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
    communities:state.communities.map(c=>({id:c.id,name:c.name,archived:!!c.archived,boosts:+c.boosts||0})),
    boostGifts:state.auditLog.filter(a=>a&&a.action==='developer-gift-boosts').slice(-10).reverse().map(a=>({
      communityId:a.communityId,communityName:(state.communities.find(c=>c.id===a.communityId)||{}).name||'',
      detail:a.reason||'',createdAt:+a.createdAt||0})),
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
  const reset=!!(member&&member.profileReset),resetName=reset&&!member.localName;
  return {id:u.id,name:reset?(member.localName||'عضو مخالف'):u.name,localName:member?(member.localName||(reset?'عضو مخالف':'')):'',username:resetName?'':u.username,
    avatar:reset?(member.avatar||''):u.avatar,color:reset?'#7c5cff':u.color,accent:reset?(member.accent||'#7c5cff'):u.accent,accentLocal:member?member.accent||'':'',
    frame:reset?'none':visibleFrame(u,u.frame),frameLocal:visibleFrameLocal(u,member),
    nameStyle:reset?'':u.nameStyle,effect:reset?'':(u.effect||''),plus:isPlus(u),profileReset:reset,online:presenceOnline(u,meId),
    isMember:!!member,role:member?member.role:null,roleBadgeVisible:member?member.roleBadgeVisible!==false:true,roleBadgeColors:member?roleBadgeColorsOf(state.communities.find(c=>c.id===cid)):undefined,
    isFollowing:meId?state.follows.some(f=>f.fromId===meId&&f.toId===u.id):false,
    isFollower:meId?state.follows.some(f=>f.fromId===u.id&&f.toId===meId):false,
    followedAt:+followedAt||0};
}
function publicUser(u,meId){
  if(!u) return null;
  const fc=followCounts(u,meId);
  return {id:u.id,name:u.name,username:u.username,email:meId===u.id?u.email:undefined,bio:u.bio||'',color:u.color,accent:u.accent,avatar:u.avatar,cover:u.cover,bg:u.bg,note:u.note,frame:visibleFrame(u,u.frame),nameStyle:u.nameStyle,bubble:(u.bubble==='bubble-plus'&&!isPlus(u))?'':(u.bubble||''),effect:u.effect||'',plus:isPlus(u),plusSince:+u.plusSince||0,plusUntil:meId===u.id?(+u.plusUntil||0):undefined,blockedByMe:meId?hasBlocked(meId,u.id):false,title:u.title,music:u.music,visibility:meId===u.id?u.visibility:undefined,language:meId===u.id?(u.language||'ar'):undefined,coins:meId===u.id?u.coins:undefined,isDeveloper:meId===u.id&&isCoinOwner(u)?true:undefined,globalProfile:meId===u.id?globalProfileView(u):undefined,owned:meId===u.id?u.owned:undefined,badges:u.badges,gallery:u.gallery,tint:u.tint,createdAt:u.createdAt,lastSeen:meId===u.id?u.lastSeen:undefined,online:presenceOnline(u,meId),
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
  // Granular profile hide (حجب): chosen parts (name / avatar / background)
  // are hidden from ordinary members only; the owner and moderation see
  // the real values. The red bar info (parts + reason) is visible to all.
  const hide=(m.profileHide&&(m.profileHide.name||m.profileHide.avatar||m.profileHide.bg))?m.profileHide
    :(m.profileHidden?{name:true,avatar:true,bg:true,reason:''}:null);
  const applyHide=!!hide&&meId!==u.id&&!isMod(meId,m.communityId);
  const hideName=applyHide&&hide.name,hideAvatar=applyHide&&hide.avatar,hideBg=applyHide&&hide.bg;
  // Profile reset (إعادة تعيين): local identity was wiped and the global
  // name/avatar/background must not fall back into this community. The
  // member shows as «عضو مخالف» with no picture/background until they set
  // their own local name/avatar/background in the community profile editor.
  const reset=!!m.profileReset,resetName=reset&&!m.localName;
  return {...publicUser(u,meId),
    name:hideName?'عضو':(reset?(m.localName||'عضو مخالف'):u.name),username:(hideName||resetName)?'':u.username,
    avatar:(hideAvatar||reset)?(reset&&!hideAvatar?(m.avatar||''):''):(m.avatar!==undefined?m.avatar:u.avatar),avatarLocal:hideAvatar?'':(m.avatar||''),
    cover:(hideBg||reset)?'':u.cover,bg:(hideBg||reset)?'':u.bg,
    bio:reset?(m.bio||''):u.bio,title:reset?(m.title||''):u.title,music:reset?(m.music||''):u.music,
    note:reset?(m.note||{text:'',color:'#ffffff'}):u.note,color:reset?'#7c5cff':u.color,
    accent:reset?(m.accent||'#7c5cff'):u.accent,frame:reset?'none':visibleFrame(u,u.frame),
    nameStyle:reset?'':u.nameStyle,effect:reset?'':(u.effect||''),badges:reset?(m.badges||[]):u.badges,
    gallery:reset?[]:u.gallery,tint:reset?!!m.tint:u.tint,
    role:m.role,roleBadgeColors:roleBadgeColorsOf(state.communities.find(c=>c.id===m.communityId)),rep:m.rep,reputation:m.rep,level:levelOf(m.rep),streak:streakOf(m),joinedAt:m.joinedAt,
    localName:hideName?'':(m.localName||(reset?'عضو مخالف':'')),bioLocal:m.bio,titleLocal:m.title,musicLocal:(m.music||''),profileSong:(m.profileSong||null),coins:meId===u.id?u.coins:undefined,noteLocal:m.note,bgLocal:hideBg?'':m.bg,accentLocal:m.accent,profileReset:reset,frameLocal:visibleFrameLocal(u,m),badgesLocal:m.badges,tintLocal:m.tint,
    donationCoinVisible:m.donationCoinVisible!==false,roleBadgeVisible:m.roleBadgeVisible!==false,wikiOrder:(m.wikiOrder||[]).slice(),status:m.status||'active',mutedUntil:m.mutedUntil||0,warnings:m.warnings||0,strikes:+m.strikes||0,
    profileHidden:!!hide,profileHide:hide?{name:!!hide.name,avatar:!!hide.avatar,bg:!!hide.bg,reason:hide.reason||''}:null,
    notifyMuted:!!m.notifyMuted,boostCount:meId===u.id?Math.max(0,Math.trunc(+m.boostCount||0)):undefined,checkedToday:(m.checkins||[]).includes(dayStr()),checkins:m.checkins||[]};
}
const roomOrderSort=(a,b)=>((a.sortOrder||0)-(b.sortOrder||0))||((a.createdAt||0)-(b.createdAt||0))||(a.id-b.id);
// Pinned posts first in the leader-chosen order, then featured in their
// chosen order, then everything else newest first (trend re-sorts by
// engagement client-side, so this mainly drives lists and the studio).
const postOrderSort=(a,b)=>((b.pinned-a.pinned)||(b.featured-a.featured)
  ||(((a.pinned||a.featured)&&(b.pinned||b.featured))?((a.studioOrder||0)-(b.studioOrder||0)):0)
  ||(b.createdAt-a.createdAt));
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
    myCheckin:m?(m.checkins||[]).includes(dayStr()):false,myStreak:m?streakOf(m):0,myRep:m?m.rep:0,myLevel:m?levelOf(m.rep):1,myBoosts:m?Math.max(0,Math.trunc(+m.boostCount||0)):0};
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
        awardRep(p.authorId,p.communityId,10,'post','post:'+p.id);}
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

/* Screening-room playlist: up to 50 items. Links must be https (YouTube,
   SoundCloud, Twitch, Kick, Drive or a direct media file). Phone
   videos/music arrive as data URIs, capped per file and in total because
   the whole app state is one JSONB document — the client states this
   900KB-per-file web limit explicitly instead of pretending full uploads. */
const SCREEN_FILE_MAX=900*1024, SCREEN_QUEUE_DATA_MAX=1800*1024;
function screenItemKind(url){
  const u=String(url||'');
  if(/^data:video\//i.test(u))return 'phone-video';
  if(/^data:audio\//i.test(u))return 'phone-music';
  if(/(?:youtube\.com\/(?:watch|shorts|live|embed)|youtu\.be\/)/i.test(u))return 'youtube';
  if(/soundcloud\.com\//i.test(u))return 'soundcloud';
  if(/twitch\.tv\//i.test(u))return 'twitch';
  if(/kick\.com\//i.test(u))return 'kick';
  if(/drive\.google\.com\//i.test(u))return 'drive';
  if(/\.(mp4|webm|mov)(\?|#|$)/i.test(u))return 'video-file';
  if(/\.(mp3|m4a|ogg|wav)(\?|#|$)/i.test(u))return 'audio-file';
  return 'link';
}
function cleanScreenQueue(input,uid){
  if(!Array.isArray(input))return null;
  if(input.length>50)return {error:'قائمة المشاهدة حدها 50 عنصرًا'};
  const out=[];let dataBytes=0;
  for(const raw of input){
    const url=String((raw&&raw.url)||'').trim();
    if(!url)continue;
    const isData=/^data:(video|audio)\//i.test(url);
    if(isData){
      if(url.length>SCREEN_FILE_MAX*1.4)return {error:'ملف الجهاز أكبر من حد الويب (900KB للملف) — استخدم رابطًا للملفات الكبيرة'};
      dataBytes+=url.length;
      if(dataBytes>SCREEN_QUEUE_DATA_MAX)return {error:'مجموع ملفات الجهاز في القائمة تجاوز حد الويب — احذف ملفًا أو استخدم روابط'};
    }else{
      if(url.length>500||!/^https:\/\//i.test(url))return {error:'رابط غير صالح — الصق رابط https من يوتيوب أو SoundCloud أو Twitch أو Kick أو Drive'};
    }
    const kind=screenItemKind(url);
    out.push({id:clean(raw.id,60)||('q'+now()+'-'+out.length),url,kind,source:clean(raw.source,30)||kind,
      title:clean(raw.title,140)||'فيديو',channel:clean(raw.channel,100),
      thumbnail:/^https:\/\//i.test(String(raw.thumbnail||''))?clean(raw.thumbnail,500):'',
      duration:Math.max(0,Math.min(86400,+raw.duration||0)),addedBy:uid||raw.addedBy||null});
  }
  return {queue:out};
}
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
/* Chat smoothness: ephemeral typing presence (never persisted), cursor
   pagination for older/newer messages, and idempotent sends via clientId
   so an optimistic retry can never duplicate a message. */
const typingState=new Map();
function setTyping(key,uid,on=true){
  let m=typingState.get(key); if(!m){m=new Map();typingState.set(key,m);}
  if(on)m.set(uid,now()+4500); else m.delete(uid);
  if(!m.size)typingState.delete(key);
}
function typingUsers(key,meId,cid=null){
  const m=typingState.get(key); if(!m)return [];
  const t=now(); const out=[];
  for(const [uid,exp] of m){ if(exp<t){m.delete(uid);continue;}
    if(uid===meId)continue;
    const mem=cid?memberOf(uid,cid):null; const u=userById(uid);
    if(u)out.push({id:uid,name:(mem&&mem.localName)||u.name}); }
  if(!m.size)typingState.delete(key);
  return out.slice(0,5);
}
function pageMessages(list,url){
  const limit=Math.min(100,Math.max(20,+url.searchParams.get('limit')||80));
  const before=+url.searchParams.get('before')||0;
  const after=+url.searchParams.get('after')||0;
  const around=+url.searchParams.get('around')||0;
  let slice,hasMore=false,hasNewer=false;
  if(around){
    const idx=list.findIndex(m=>m.id===around);
    if(idx<0){slice=list.slice(-limit);hasMore=list.length>limit;}
    else{const start=Math.max(0,Math.min(idx-Math.floor(limit/2),Math.max(0,list.length-limit)));
      slice=list.slice(start,start+limit);hasMore=start>0;hasNewer=start+slice.length<list.length;}
  }else if(after){
    const newer=list.filter(m=>m.id>after);
    slice=newer.slice(0,limit);hasNewer=newer.length>limit;
  }else if(before){
    const older=list.filter(m=>m.id<before);
    slice=older.slice(-limit);hasMore=older.length>limit;
  }else{slice=list.slice(-limit);hasMore=list.length>limit;}
  return {messages:slice,hasMore,hasNewer,
    oldestId:slice.length?slice[0].id:0,latestId:slice.length?slice[slice.length-1].id:0,
    totalLatestId:list.length?list[list.length-1].id:0};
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
    mentionUnread:meId&&isRoomJoined(meId,r)?msgs.filter(m=>m.authorId!==meId&&m.id>(pref.lastReadId||0)&&(m.mentions||[]).some(x=>x.userId===meId)).length:0,
    lastMessage:last?{body:last.body||'',type:last.type||'text',sticker:last.sticker||'',createdAt:last.createdAt,authorId:last.authorId,authorName:nicknameOf(last.authorId,r.communityId)}:null,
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
    quote:q?{id:q.id,body:q.body,authorId:q.authorId,authorName:nicknameOf(q.authorId,room?room.communityId:null)}:null};
}
/* Chat mentions by nickname: the client sends mentionIds picked from the
   @ suggestions; the server validates them against joined room members /
   the DM partner and snapshots the nickname shown at send time. A manually
   typed @nickname also resolves when it matches exactly one candidate. */
function nicknameOf(uid,cid){
  const m=cid?memberOf(uid,cid):null; const u=userById(uid);
  if(m&&m.profileReset)return m.localName||'عضو مخالف';
  return (m&&m.localName)||(u&&u.name)||'عضو';
}
function resolveMentions(text,mentionIds,candidates){
  const byId=new Map(candidates.map(c=>[c.userId,c]));
  const out=[],seen=new Set();
  const add=c=>{if(c&&!seen.has(c.userId)){seen.add(c.userId);out.push({userId:c.userId,name:c.name});}};
  (Array.isArray(mentionIds)?mentionIds:[]).slice(0,20).forEach(id=>add(byId.get(+id)));
  const body=String(text||'');
  const counts={}; candidates.forEach(c=>counts[c.name]=(counts[c.name]||0)+1);
  [...candidates].sort((a,b)=>b.name.length-a.name.length)
    .forEach(c=>{if(counts[c.name]===1&&body.includes('@'+c.name))add(c);});
  return out.slice(0,20);
}
function roomMentionCandidates(room,authorId){
  return state.memberships
    .filter(m=>m.communityId===room.communityId&&m.status!=='banned'&&m.userId!==authorId
      &&isRoomJoined(m.userId,room)&&!eitherBlocked(authorId,m.userId))
    .map(m=>({userId:m.userId,name:nicknameOf(m.userId,room.communityId)}));
}
function mentionMembersView(room,meId){
  if(!meId)return [];
  return state.memberships
    .filter(m=>m.communityId===room.communityId&&m.status!=='banned'&&m.userId!==meId
      &&isRoomJoined(m.userId,room)&&!eitherBlocked(meId,m.userId))
    .map(m=>{const v=memberView(m,meId);if(!v)return null;
      return {id:v.id,name:v.localName||v.name,localName:v.localName||'',username:v.username,
        avatar:v.avatar,online:v.online,role:v.role,level:v.level,color:v.color,accent:v.accent,
        accentLocal:v.accentLocal,frame:v.frame,frameLocal:v.frameLocal,plus:v.plus,
        roleBadgeVisible:v.roleBadgeVisible,roleBadgeColors:v.roleBadgeColors,profileReset:!!v.profileReset};})
    .filter(Boolean)
    .sort((a,b)=>(b.online-a.online)||String(a.name).localeCompare(String(b.name),'ar'));
}
function notifyRoomMessage(room,msg,author){
  const quote=msg.quoteId?state.messages.find(x=>x.id===msg.quoteId):null;
  const authorNick=nicknameOf(author.id,room.communityId);
  state.memberships.filter(m=>m.communityId===room.communityId&&m.status!=='banned'&&m.userId!==author.id&&isRoomJoined(m.userId,room)).forEach(m=>{
    if(eitherBlocked(author.id,m.userId))return;
    const u=userById(m.userId); if(!u)return;
    const pref=roomPref(m.userId,room.id);
    const mentioned=(msg.mentions||[]).some(x=>x.userId===m.userId);
    const replied=quote&&quote.authorId===m.userId;
    if(pref.notify==='mute')return;
    if(pref.notify==='mentions'&&!mentioned&&!replied)return;
    const kind=mentioned?'mention':replied?'reply':'room-message';
    const label=mentioned?'ذكرك':replied?'رد عليك':'كتب';
    notify(m.userId,kind,`${authorNick} ${label} في غرفة ${room.name}: ${(msg.body||'').slice(0,60)}`,'room:'+room.id+':'+msg.id,room.communityId);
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
  if(pts>0&&!opts.bypassCap){
    const today=dayStr();
    const todays=state.repLedger.filter(e=>e.userId===uid&&e.communityId===cid&&dayStr(e.createdAt)===today);
    if(rule){
      const earned=Math.max(0,todays.filter(e=>e.reason===reason).reduce((sum,e)=>sum+e.points,0));
      pts=Math.min(pts,Math.max(0,rule.dailyCap-earned));
    }
    // Overall daily popularity cap: 450 REP per member per community,
    // net of today's reversals, across every earning action.
    const earnedToday=Math.max(0,todays.reduce((sum,e)=>sum+e.points,0));
    pts=Math.min(pts,Math.max(0,REP_DAILY_CAP-earnedToday));
    if(!pts)return 0;
  }
  m.rep=Math.max(0,(m.rep||0)+pts);
  state.repLedger.push({id:nextId('ledger'),userId:uid,communityId:cid,points:pts,reason,sourceKey,createdAt:now()});
  state.repLedger=state.repLedger.filter(e=>now()-e.createdAt<90*864e5).slice(-5000);
  return pts;
}
// Screening-room / live REP: 10 REP per 10 minutes present, and every
// additional person in the live raises the accrual rate by 10%. Presence
// heartbeats arrive every ~20s; each interval is weighted by the other
// active participants and capped so idle gaps cannot farm minutes. The
// daily live cap (100) and overall cap (450) still apply via awardRep.
function accrueLiveRep(s,part){
  if(!s||!part||!s.communityId)return 0;
  const t=now(), elapsed=t-(+part.lastSeen||t);
  if(elapsed<=0)return 0;
  const countedMs=Math.min(elapsed,65000);
  const others=s.participants.filter(p=>p.userId!==part.userId&&t-p.lastSeen<120000).length;
  part.repLiveWeightedMs=(+part.repLiveWeightedMs||0)+countedMs*(1+0.1*others);
  let awarded=0;
  while(part.repLiveWeightedMs>=600000){
    part.repLiveWeightedMs-=600000;
    part.repLiveBlocks=(+part.repLiveBlocks||0)+1;
    awarded+=awardRep(part.userId,s.communityId,10,'live','live:'+s.id+':'+part.userId+':'+dayStr()+':'+part.repLiveBlocks);
  }
  return awarded;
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
  if(item.kind==='frame'){u.frame=item.id;u.frameOptOut=false;}
  else if(item.kind==='bubble')u.bubble=item.id;
  else if(item.kind==='effect')u.effect=item.id;
  else if(item.kind==='set'&&item.parts){
    if(item.parts.frame){u.frame=item.parts.frame;u.frameOptOut=false;}u.bubble=item.parts.bubble||u.bubble;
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
  const reset=!!(m&&m.profileReset),resetName=reset&&!m.localName;
  return {id:u.id,name:reset?(m.localName||'عضو مخالف'):u.name,localName:m?(m.localName||(reset?'عضو مخالف':'')):'',username:resetName?'':u.username,avatar:reset?(m.avatar||''):u.avatar,accent:reset?(m.accent||'#7c5cff'):((m&&m.accent)||u.accent),
    frame:reset?'none':((m&&m.frame==='none')?'':visibleFrame(u,(m&&m.frame)||u.frame||'')),frameLocal:visibleFrameLocal(u,m),nameStyle:reset?'':u.nameStyle,effect:reset?'':(u.effect||''),plus:isPlus(u),profileReset:reset,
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
      if(match.communityId)awardRep(uid,match.communityId,5,'games','game:'+match.id);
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
    if(route==='developer/gift-boosts'&&method==='POST'){
      const cid=+body.communityId,amount=Math.trunc(+body.amount||0);
      const comm=state.communities.find(c=>c.id===cid);
      if(!comm)return send(res,404,{error:'المجتمع غير موجود'});
      if(!Number.isSafeInteger(amount)||amount<1||amount>1000000)
        return send(res,400,{error:'أدخل عدد بوستات موجبًا صحيحًا (حتى 1,000,000)'});
      // Developer gift: raises the community boost total for real (no
      // coins deducted, no member contribution credited), unlocks boost
      // frames at thresholds with their notifications, and is recorded
      // in the audit / developer log.
      comm.boosts=(+comm.boosts||0)+amount;
      logAudit(comm.id,me.id,'developer-gift-boosts','community',comm.id,
        '+'+amount.toLocaleString('en-US')+' بوست هدية من المطور (المجموع '+comm.boosts.toLocaleString('en-US')+')');
      const newlyUnlocked=announceBoostFrames(comm,me.id);
      save();return send(res,201,{ok:true,communityId:comm.id,added:amount,boosts:comm.boosts,
        unlockedBoostFrames:newlyUnlocked.map(f=>f.id),developer:developerData(me)});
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
    return send(res,200,{user:publicUser(me,me&&me.id),site:siteStatusView(),communities:comms,featuredCommunities,globalFeatured,feed,featured:feed.slice().sort((a,b)=>b.likes-a.likes).slice(0,5),plusPlan:PLUS_PLAN,stickers:STICKERS.map(st=>({...st,owned:st.price===0||me.owned.includes(st.packId)})),stickerPacks:stickerPacksFor(me),repRules:REP_RULES,repDailyCap:REP_DAILY_CAP,permissions:PERMISSIONS,
      highlights,store:STORE,boostFrames:BOOST_FRAMES,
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
  if(route==='profile/username-available'&&method==='GET'){
    if(needAuth())return;
    const username=normalizeUsername(url.searchParams.get('username')||'');
    const valid=validUsername(username);
    const mine=valid&&normalizeUsername(me.username)===username;
    const taken=valid&&!mine&&state.users.some(u=>u.id!==me.id&&normalizeUsername(u.username)===username);
    return send(res,200,{username,valid,mine,available:valid&&!taken});
  }
  // profile (global)
  if(route==='profile'&&method==='POST'){
    if(needAuth())return;
    // Global profile: its own data, fully separate from every community profile.
    const gp=me.globalProfile||(me.globalProfile={});
    // Main username (@username) and global frame are edited here, from the
    // global profile editor. Validate both before mutating anything.
    let nextUsername=null,nextFrame;
    if(body.username!==undefined){
      nextUsername=normalizeUsername(body.username);
      if(!validUsername(nextUsername))return send(res,400,{error:'اسم المستخدم الأساسي: 3-24 حرفًا إنجليزيًا صغيرًا أو رقمًا أو _',field:'username'});
      if(state.users.some(u=>u.id!==me.id&&normalizeUsername(u.username)===nextUsername))
        return send(res,409,{error:'اسم المستخدم هذا مستخدم من قبل، جرّب غيره',field:'username'});
    }
    if(body.frame!==undefined){
      const f=clean(body.frame,40);
      if(f===''||f==='none')nextFrame='';
      else{
        const item=STORE.find(i=>i.id===f&&i.kind==='frame');
        if(!item||!me.owned.includes(f))return send(res,400,{error:'هذا الإطار غير مملوك لك',field:'frame'});
        if(item.plus&&!isPlus(me))return send(res,400,{error:'هذا الإطار حصري لعضوية Saudimino+',field:'frame'});
        nextFrame=f;
      }
    }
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
    if(nextUsername)me.username=nextUsername;
    if(nextFrame!==undefined){me.frame=nextFrame;me.frameOptOut=!nextFrame;}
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
      if(body.kind==='frame'){me.frame='';me.frameOptOut=true;} else if(body.kind==='bubble')me.bubble='';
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
    if(!me.frame&&!me.frameOptOut)me.frame='frame-plus'; if(!me.bubble)me.bubble='bubble-plus';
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
    save(); return send(res,200,{coins:me.coins});
  }

  // communities
  if(route==='communities'&&method==='GET') return send(res,200,{communities:state.communities.map(c=>communityView(c,me&&me.id))});
  if(route==='communities'&&method==='POST'){
    if(needAuth())return;
    const name=clean(body.name,40); if(name.length<2) return send(res,400,{error:'اسم المجتمع قصير'});
    const c={id:nextId('community'),name,slug:clean(body.slug,40).toLowerCase().replace(/[^a-z0-9-]/g,'-')||('community-'+Date.now()),
      tagline:clean(body.tagline,80),description:clean(body.description,2000),color:isColor(body.color)?body.color:'#5b1220',
      icon:clean(body.icon,24)||'svg:chat',ownerId:me.id,language:body.language==='English'?'English':'Arabic',category:clean(body.category,30)||'عام',
      rules:clean(body.rules,1000),boosts:0,boostEvents:[],logo:isImg(body.logo)?body.logo:'',cover:isImg(body.cover)?body.cover:(isImg(body.banner)?body.banner:''),banner:isImg(body.banner)?body.banner:(isImg(body.cover)?body.cover:''),privacy:['public','approval','closed'].includes(body.privacy)?body.privacy:'public',archived:false,saudi:false,roleBadgeColors:{...DEFAULT_ROLE_BADGE_COLORS},customPages:[],tabOrder:[...COMMUNITY_TABS],defaultTab:'trend',welcomeMessage:'',walletCoins:0,donationLedger:[],createdAt:now()};
    state.communities.push(c);
    state.memberships.push({userId:me.id,communityId:c.id,role:'agent',rep:0,checkins:[],status:'active',mutedUntil:0,warnings:0,notifyMuted:false,joinedAt:now()});
    ensureRooms(c); save();
    return send(res,201,{community:communityView(c,me.id)});
  }
  if(route==='checkin-all'&&method==='POST'){
    if(needAuth())return; let count=0;
    state.memberships.filter(m=>m.userId===me.id&&m.status!=='banned').forEach(m=>{
      const c=state.communities.find(x=>x.id===m.communityId);
      if(c&&!c.archived&&!(m.checkins||[]).includes(dayStr())){m.checkins.push(dayStr());awardRep(me.id,m.communityId,10,'checkin','checkin:'+dayStr());count++;}
    });
    if(count)changeCoins(me,count*10,{type:'checkin-all',title:'تسجيل حضور المجتمعات',description:'حضور '+count+' مجتمع'}); save(); return send(res,200,{count,coins:me.coins});
  }
  const cm=route.match(/^communities\/(\d+)(\/(join|leave|posts|rooms|checkin|boost|update|role|online|leaderboard|achievements|member-profile|wiki-order|studio|layout|pages|pages-delete|role-badge-colors|moderation|moderation-member|moderate|transfer|join-request|notify-mute|announcement|archive|delete))?$/);
  if(cm){
    const c=state.communities.find(x=>x.id===+cm[1]); if(!c) return send(res,404,{error:'المجتمع غير موجود'});
    const sub=cm[3], myM=me?memberOf(me.id,c.id):null;
    if(!sub&&method==='GET'){
      return send(res,200,{community:communityView(c,me&&me.id),
        posts:state.posts.filter(p=>p.communityId===c.id&&canSeePost(p,me&&me.id)&&(!me||!hasBlocked(me.id,p.authorId))).sort(postOrderSort).map(p=>postView(p,me&&me.id)),
        rooms:state.rooms.filter(r=>r.communityId===c.id).sort(roomOrderSort).map(r=>roomView(r,me&&me.id)),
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
      return send(res,200,{rows,repRules:REP_RULES,repDailyCap:REP_DAILY_CAP});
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
        repRules:REP_RULES,repDailyCap:REP_DAILY_CAP,ledger:targetId===me.id?state.repLedger.filter(e=>e.userId===me.id&&e.communityId===c.id):[].sort((a,b)=>b.createdAt-a.createdAt).slice(0,20)});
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
        rooms:state.rooms.filter(r=>r.communityId===c.id).sort(roomOrderSort).map(r=>roomView(r,me.id)),
        posts:state.posts.filter(p=>p.communityId===c.id).sort(postOrderSort).slice(0,100).map(p=>postView(p,me.id)),
        reports:relevantReports(c.id),
        audit:state.auditLog.filter(a=>a.communityId===c.id).sort((a,b)=>b.createdAt-a.createdAt).slice(0,100)
          .map(a=>({...a,actor:publicUser(userById(a.actorId),me.id)})),
        permissions:PERMISSIONS,repRules:REP_RULES,repDailyCap:REP_DAILY_CAP});
    }
    if(sub==='moderation-member'&&method==='GET'){
      if(needAuth())return;
      if(!isMod(me.id,c.id))return send(res,403,{error:'أدوات الإشراف لوكيل المجتمع والقادة والمنسقين فقط'});
      const target=memberOf(+url.searchParams.get('userId'),c.id);
      if(!target)return send(res,404,{error:'العضو غير موجود'});
      if(target.userId===me.id||target.role==='agent'||roleRank(target.role)>=roleRank(myM.role))
        return send(res,403,{error:'لا توجد أدوات إشراف متاحة ضد هذا العضو حسب دورك'});
      const recentActions=state.auditLog.filter(a=>a.communityId===c.id&&a.targetType==='user'&&a.targetId===target.userId)
        .sort((a,b)=>b.createdAt-a.createdAt).slice(0,10)
        .map(a=>({...a,actor:publicUser(userById(a.actorId),me.id)}));
      return send(res,200,{member:memberView(target,me.id),strikes:+target.strikes||0,warnings:+target.warnings||0,
        mutedUntil:+target.mutedUntil||0,profileHidden:!!target.profileHidden,profileReset:!!target.profileReset,profileHide:target.profileHide?{name:!!target.profileHide.name,avatar:!!target.profileHide.avatar,bg:!!target.profileHide.bg,reason:target.profileHide.reason||''}:null,recentActions,
        canStrike:isLeader(me.id,c.id)});
    }
    if(sub==='moderation'&&method==='GET'){
      if(needAuth())return;
      if(!isMod(me.id,c.id))return send(res,403,{error:'أدوات الإشراف لوكيل المجتمع والقادة والمنسقين فقط'});
      const audit=state.auditLog.filter(a=>a.communityId===c.id&&(isLeader(me.id,c.id)||a.actorId===me.id))
        .sort((a,b)=>b.createdAt-a.createdAt).slice(0,isLeader(me.id,c.id)?100:30)
        .map(a=>({...a,actor:publicUser(userById(a.actorId),me.id)}));
      return send(res,200,{community:communityView(c,me.id),reports:relevantReports(c.id),
        posts:state.posts.filter(p=>p.communityId===c.id&&(p.hidden||p.featured||p.pinned)).sort((a,b)=>b.createdAt-a.createdAt).map(p=>postView(p,me.id)),
        members:state.memberships.filter(m=>m.communityId===c.id&&(m.status==='banned'||isMuted(m)||m.warnings>0||(+m.strikes||0)>0||m.profileHidden)).map(m=>memberView(m,me.id)).filter(Boolean),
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
      myM.checkins.push(dayStr()); awardRep(me.id,c.id,10,'checkin','checkin:'+dayStr()); changeCoins(me,10,{type:'checkin',title:'تسجيل حضور',description:c.name,communityId:c.id}); save();
      return send(res,200,{community:communityView(c,me.id),coins:me.coins,streak:streakOf(myM)});
    }
    if(sub==='boost'&&method==='POST'){
      if(!activeMember(me.id,c.id)) return send(res,403,{error:'انضم للمجتمع أولًا أو أنت محظور منه'});
      if(me.coins<50) return send(res,400,{error:'ما عندك ريالات كافية للبوست',code:'insufficient-coins',coins:me.coins,cost:50});
      changeCoins(me,-50,{type:'boost',title:'Boost مجتمع',description:c.name,communityId:c.id}); c.boosts=(c.boosts||0)+1; c.boostEvents=[...(c.boostEvents||[]),now()].filter(t=>now()-t<30*864e5);
      myM.boostCount=Math.max(0,Math.trunc(+myM.boostCount||0))+1;
      logAudit(c.id,me.id,'boost','community',c.id,'');
      const newlyUnlocked=announceBoostFrames(c,me.id);
      save();
      return send(res,200,{community:communityView(c,me.id),coins:me.coins,unlockedBoostFrames:newlyUnlocked.map(f=>f.id)});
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
      if(body.welcomeMessage!==undefined)c.welcomeMessage=clean(body.welcomeMessage,300);
      if(body.customPages!==undefined)c.customPages=sanitizeCustomPages(body.customPages);
      if(body.tabOrder!==undefined)c.tabOrder=sanitizeTabOrder(body.tabOrder,c.customPages);
      if(body.defaultTab!==undefined&&validCommunityTab(body.defaultTab,c.customPages))c.defaultTab=body.defaultTab;
      if(body.logo!==undefined&&isImg(body.logo))c.logo=body.logo;
      if(body.cover!==undefined&&isImg(body.cover)){c.cover=body.cover;c.banner=body.cover;}
      if(body.banner!==undefined&&isImg(body.banner))c.banner=body.banner;
      logAudit(c.id,me.id,'community-update','community',c.id,'تعديل هوية/إعدادات المجتمع');
      save(); return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='pages'&&method==='POST'){
      // Leader/agent adds (or edits) a custom community page; it becomes
      // a tab at the end of the order until reordered in the studio.
      if(!isLeader(me.id,c.id)) return send(res,403,{error:'إضافة صفحات المجتمع لوكيل المجتمع والقادة فقط'});
      const title=clean(body.title,40),pageBody=clean(body.body,5000);
      if(!title)return send(res,400,{error:'اكتب عنوان الصفحة'});
      c.customPages=sanitizeCustomPages(c.customPages);
      const editId=Math.trunc(+body.pageId);
      const existing=c.customPages.find(pg=>pg.id===editId);
      if(existing){existing.title=title;existing.body=pageBody;}
      else{
        if(c.customPages.length>=10)return send(res,400,{error:'وصلت حد الصفحات المخصصة (10)'});
        const id=Math.max(0,...c.customPages.map(pg=>pg.id))+1;
        c.customPages.push({id,title,body:pageBody});
        c.tabOrder=sanitizeTabOrder([...(c.tabOrder||[]),'page:'+id],c.customPages);
      }
      logAudit(c.id,me.id,existing?'community-page-edit':'community-page-add','community',c.id,title);
      save(); return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='pages-delete'&&method==='POST'){
      if(!isLeader(me.id,c.id)) return send(res,403,{error:'حذف صفحات المجتمع لوكيل المجتمع والقادة فقط'});
      const pageId=Math.trunc(+body.pageId);
      c.customPages=sanitizeCustomPages(c.customPages).filter(pg=>pg.id!==pageId);
      c.tabOrder=sanitizeTabOrder((c.tabOrder||[]).filter(t=>t!=='page:'+pageId),c.customPages);
      if(c.defaultTab==='page:'+pageId)c.defaultTab='trend';
      logAudit(c.id,me.id,'community-page-delete','community',c.id,'حذف صفحة مخصصة');
      save(); return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='layout'&&method==='POST'){
      // One save for the whole studio layout section: page tab order,
      // default landing tab, room order, and pinned/featured post order.
      if(!isLeader(me.id,c.id)) return send(res,403,{error:'ترتيب صفحات المجتمع لوكيل المجتمع والقادة فقط'});
      if(body.customPages!==undefined)c.customPages=sanitizeCustomPages(body.customPages);
      if(body.tabOrder!==undefined)c.tabOrder=sanitizeTabOrder(body.tabOrder,c.customPages);
      if(body.defaultTab!==undefined){
        if(!validCommunityTab(body.defaultTab,c.customPages))return send(res,400,{error:'صفحة افتراضية غير صحيحة'});
        c.defaultTab=body.defaultTab;
      }
      if(body.welcomeMessage!==undefined)c.welcomeMessage=clean(body.welcomeMessage,300);
      if(body.roomOrder!==undefined){
        const ids=sanitizeIdOrder(body.roomOrder);
        const mine=state.rooms.filter(r=>r.communityId===c.id);
        if(ids.some(id=>!mine.some(r=>r.id===id)))return send(res,400,{error:'ترتيب الغرف فيه غرفة ليست من هذا المجتمع'});
        const ordered=[...ids.map(id=>mine.find(r=>r.id===id)),...mine.filter(r=>!ids.includes(r.id)).sort(roomOrderSort)];
        ordered.forEach((r,i)=>{r.sortOrder=i+1;});
      }
      if(body.postOrder!==undefined){
        const ids=sanitizeIdOrder(body.postOrder);
        const mine=state.posts.filter(p=>p.communityId===c.id);
        if(ids.some(id=>!mine.some(p=>p.id===id)))return send(res,400,{error:'ترتيب المنشورات فيه منشور ليس من هذا المجتمع'});
        ids.forEach((id,i)=>{mine.find(p=>p.id===id).studioOrder=i+1;});
      }
      logAudit(c.id,me.id,'community-layout','community',c.id,'ترتيب صفحات/غرف/منشورات المجتمع');
      save(); return send(res,200,{community:communityView(c,me.id),
        rooms:state.rooms.filter(r=>r.communityId===c.id).sort(roomOrderSort).map(r=>roomView(r,me.id))});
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
      if(['mute','unmute','strike'].includes(action)&&!leader)
        return send(res,403,{error:'المنسق ما يقدر يكتم أحدًا — الكتم والضربة لوكيل المجتمع والقادة فقط'});
      if(['ban','unban'].includes(action)&&!leader)return send(res,403,{error:'الحظر وفك الحظر لوكيل المجتمع والقادة فقط'});
      if(roleRank(target.role)>=roleRank(myM.role))
        return send(res,403,{error:'ما تقدر تطبّق إجراءً على من هو في مستواك أو أعلى منك'});
      if(['kick','mute','hide-posts','hide-profile','reset-profile'].includes(action)&&reason.length<3)return send(res,400,{error:'اكتب سببًا واضحًا للإجراء'});
      const message=clean(body.message,1000);
      const hideParts=(body.hide&&typeof body.hide==='object')?{name:!!body.hide.name,avatar:!!body.hide.avatar,bg:!!body.hide.bg}:{name:true,avatar:true,bg:true};
      if(action==='hide-profile'&&!hideParts.name&&!hideParts.avatar&&!hideParts.bg)
        return send(res,400,{error:'اختر ما تريد حجبه: الاسم أو صورة البروفايل أو الخلفية'});
      if(action==='warning'||action==='strike'){
        if(message.length<3)return send(res,400,{error:'اكتب رسالة التحذير/الضربة'});
        if(action==='strike'&&![60,360,1440].includes(+body.durationMinutes))
          return send(res,400,{error:'مدة كتم الضربة ساعة أو 6 ساعات أو 24 ساعة'});
      }
      if(action==='warn'||action==='warning'){target.warnings=(target.warnings||0)+1;}
      else if(action==='strike'){
        target.strikes=(+target.strikes||0)+1;
        target.mutedUntil=Math.max(+target.mutedUntil||0,now()+(+body.durationMinutes)*60000);
      }
      else if(action==='hide-profile'){target.profileHide={...hideParts,reason,by:me.id,at:now()};target.profileHidden=true;}
      else if(action==='unhide-profile'){target.profileHide=null;target.profileHidden=false;}
      else if(action==='reset-profile'){
        // Wipe the whole community profile: picture, name and background
        // (plus bio/title/music/note/frame/badges). profileReset stops the
        // global identity falling back in; the member appears as
        // «عضو مخالف» with no avatar/background until they edit their own
        // community profile and set a local name/avatar/background.
        Object.assign(target,{localName:'',bio:'',title:'',music:'',profileSong:null,note:null,bg:'',accent:'',frame:'none',badges:[],tint:false,avatar:'',wikiOrder:[],profileReset:true});
      }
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
      const labels={warn:'تحذير',warning:'تحذير',strike:'ضربة',mute:'كتم مؤقت',unmute:'فك كتم',ban:'حظر',unban:'فك حظر',kick:'طرد','hide-posts':'إخفاء منشورات العضو','hide-profile':'حجب بروفايل العضو','unhide-profile':'إلغاء حجب بروفايل العضو','reset-profile':'إعادة تعيين بروفايل المجتمع'};
      const hidePartLabels=[hideParts.name?'الاسم':null,hideParts.avatar?'صورة البروفايل':null,hideParts.bg?'الخلفية':null].filter(Boolean).join('، ');
      const notice=action==='reset-profile'
        ?`إجراء إشرافي في ${c.name}: أُعيد تعيين بروفايلك في المجتمع — أُزيلت صورة بروفايلك واسمك وخلفيتك، وصار اسمك الظاهر «عضو مخالف» حتى تعدّل بروفايلك بنفسك${reason?' — السبب: '+reason:''}`
        :action==='hide-profile'
        ?`إجراء إشرافي في ${c.name}: حُجب بروفايلك (${hidePartLabels})${reason?' — السبب: '+reason:''}`
        :(action==='warning'||action==='strike')
        ?`إجراء إشرافي في ${c.name}: ${labels[action]} — ${message}${action==='strike'?` (كتم ${+body.durationMinutes===60?'ساعة':+body.durationMinutes===360?'6 ساعات':'24 ساعة'}، ضرباتك الآن ${target.strikes})`:''}`
        :`إجراء إشرافي في ${c.name}: ${labels[action]}${reason?' — '+reason:''}`;
      notify(target.userId,'moderation',notice,'',c.id);
      logAudit(c.id,me.id,action,'user',target.userId,(action==='warning'||action==='strike')?message:reason,
        {durationMinutes:+body.durationMinutes||0,template:clean(body.template,80),strikes:+target.strikes||0,hide:action==='hide-profile'?hideParts:undefined});
      save();return send(res,200,{ok:true,action,strikes:+target.strikes||0,warnings:+target.warnings||0,mutedUntil:+target.mutedUntil||0,profileHidden:!!target.profileHidden,profileReset:!!target.profileReset,profileHide:target.profileHide?{name:!!target.profileHide.name,avatar:!!target.profileHide.avatar,bg:!!target.profileHide.bg,reason:target.profileHide.reason||''}:null});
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
      if(body.frame!==undefined){const f=clean(body.frame,40);const item=STORE.find(i=>i.id===f&&i.kind==='frame');const bf=boostFrameById(f);
        if(bf){if(!boostFrameUnlocked(bf,c,myM))return send(res,400,{error:bf.needsContribution&&(+c.boosts||0)>=bf.threshold?'هذا الإطار لمن شارك بالبوستات في هذا المجتمع — بوست واحد على الأقل يفتحه لك':'هذا الإطار ينفتح عند '+bf.threshold.toLocaleString('en-US')+' بوست في المجتمع',field:'frame'});}
        else if(f&&f!=='none'&&(!item||!me.owned.includes(f)))return send(res,400,{error:'هذا الإطار غير مملوك لك',field:'frame'});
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
      if(!scheduled){p.repAwarded=true;awardRep(me.id,c.id,10,'post','post:'+p.id);}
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
      if(text.length>=10&&!duplicate)awardRep(me.id,p.communityId,3,'comment','comment:'+comment.id);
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
        awardRep(me.id,p.communityId,10,'quiz','quiz:'+p.id);
        save();return send(res,200,{post:postView(p,me.id),correctCount,total:questions.length,points});
      }
      if(p.type==='poll'&&p.pollEndsAt&&p.pollEndsAt<=now())
        return send(res,400,{error:'انتهى هذا الاستطلاع وأُغلق التصويت'});
      const choice=+body.choice;
      if(!(choice>=0&&choice<(p.options||[]).length)) return send(res,400,{error:'خيار غير صحيح'});
      if(existing){existing.choice=choice;existing.points=0;}
      else p.votes.push({userId:me.id,choice,points:0,createdAt:now()});
      if(p.type==='poll') awardRep(me.id,p.communityId,2,'poll','poll:'+p.id);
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
        if(!p.repAwarded){p.repAwarded=true;awardRep(p.authorId,p.communityId,10,'post','post:'+p.id);}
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
  const rm=route.match(/^rooms\/(\d+)(\/(messages|update|delete|info|settings|search|favorites|clear|transfer-host|transfer-host-respond|co-hosts|invite|mute|join|leave|typing|read))?$/);
  if(rm){
    const room=state.rooms.find(x=>x.id===+rm[1]); if(!room) return send(res,404,{error:'الغرفة غير موجودة'});
    const sub=rm[3];
    if(method==='GET'&&!sub){
      const msgs=visibleRoomMessages(room,me&&me.id);
      const page=pageMessages(msgs,url);
      const pref0=me?roomPref(me.id,room.id):null;
      const firstUnread=me&&isRoomJoined(me.id,room)
        ?(msgs.find(m=>m.authorId!==me.id&&m.id>((pref0&&pref0.lastReadId)||0))||{}).id||0:0;
      const wantRead=url.searchParams.get('read')!=='0'
        &&!url.searchParams.get('before')&&!url.searchParams.get('around');
      if(me&&isRoomJoined(me.id,room)&&wantRead){const pref=roomPref(me.id,room.id,true);
        pref.lastReadId=Math.max(pref.lastReadId||0,msgs.reduce((mx,m)=>Math.max(mx,m.id),0));save();}
      const meta={hasMore:page.hasMore,hasNewer:page.hasNewer,oldestId:page.oldestId,
        latestId:page.latestId,totalLatestId:page.totalLatestId,firstUnreadId:firstUnread,
        typing:typingUsers('room:'+room.id,me&&me.id,room.communityId)};
      if(url.searchParams.get('lite')==='1')
        return send(res,200,{...meta,live:roomLiveSummary(room.id),
          unread:me&&isRoomJoined(me.id,room)?msgs.filter(m=>m.authorId!==me.id&&m.id>(roomPref(me.id,room.id).lastReadId||0)).length:0,
          messages:page.messages.map(m=>msgView(m,me&&me.id))});
      return send(res,200,{room:roomView(room,me&&me.id),
      community:communityView(state.communities.find(c=>c.id===room.communityId),me&&me.id),
      mentionMembers:mentionMembersView(room,me&&me.id),
      ...meta,messages:page.messages.map(m=>msgView(m,me&&me.id))});}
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
    if(sub==='typing'&&method==='POST'){
      if(!activeMember(me.id,room.communityId)||!isRoomJoined(me.id,room))
        return send(res,403,{error:'انضم للشات أولًا'});
      setTyping('room:'+room.id,me.id,body.typing!==false);
      return send(res,200,{ok:true,typing:typingUsers('room:'+room.id,me.id,room.communityId)});
    }
    if(sub==='read'&&method==='POST'){
      const pref=roomPref(me.id,room.id,true);
      const msgs=visibleRoomMessages(room,me.id);
      const upto=+body.lastId||msgs.reduce((mx,m)=>Math.max(mx,m.id),0);
      pref.lastReadId=Math.max(pref.lastReadId||0,upto);save();
      return send(res,200,{ok:true,unread:msgs.filter(m=>m.authorId!==me.id&&m.id>pref.lastReadId).length});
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
        if(bid&&bid!=='basic'){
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
      const clientId=clean(body.clientId,80);
      if(clientId){const dup=state.messages.find(x=>x.roomId===room.id&&x.authorId===me.id&&x.clientId===clientId);
        if(dup)return send(res,200,{message:msgView(dup,me.id),duplicate:true});}
      if(room.viewOnly&&!canModRoom(me.id,room))return send(res,403,{error:'هذه الغرفة للعرض فقط — الإرسال للهوست ومساعديه ووكيل المجتمع والقادة والمنسقين'});
      if(room.slowMode>0&&!canModRoom(me.id,room)){
        const lastMine=state.messages.filter(m=>m.roomId===room.id&&m.authorId===me.id&&!m.clearedAll).sort((a,b)=>b.createdAt-a.createdAt)[0];
        if(lastMine&&now()-lastMine.createdAt<room.slowMode*1000)
          return send(res,429,{error:'الوضع البطيء مفعّل — انتظر '+Math.ceil((room.slowMode*1000-(now()-lastMine.createdAt))/1000)+' ثانية قبل رسالتك التالية'});
      }
      const parsed=parseMessage(body,me); if(parsed.error) return send(res,400,{error:parsed.error});
      const quote=body.quoteId?state.messages.find(x=>x.id===+body.quoteId&&x.roomId===room.id):null;
      const mentions=parsed.type==='text'?resolveMentions(parsed.body,body.mentionIds,roomMentionCandidates(room,me.id)):[];
      const msg={id:nextId('message'),roomId:room.id,authorId:me.id,...parsed,mentions,quoteId:quote?quote.id:null,clientId:clientId||'',hidden:false,clearedAll:false,createdAt:now()};
      setTyping('room:'+room.id,me.id,false);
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
    const dms=state.dms.filter(d=>d.userIds.includes(me.id)&&!eitherBlocked(me.id,d.userIds.find(id=>id!==me.id))).map(d=>dmView(d,me.id)).sort((a,b)=>((b.lastMessage&&b.lastMessage.createdAt)||0)-((a.lastMessage&&a.lastMessage.createdAt)||0));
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
  const dm=route.match(/^dms\/(\d+)(\/(typing|read|search))?$/);
  if(dm){
    if(needAuth())return;
    const other=userById(+dm[1]); if(!other) return send(res,404,{error:'المستخدم غير موجود'});
    let conv=state.dms.find(d=>d.userIds.includes(me.id)&&d.userIds.includes(other.id));
    if(!conv){conv={id:nextId('dm'),userIds:[me.id,other.id],messages:[],createdAt:now()};state.dms.push(conv);save();}
    const dmKey='dm:'+[me.id,other.id].sort((a,b)=>a-b).join(':');
    const dmMsgView=m=>{const q=m.quoteId?conv.messages.find(x=>x.id===m.quoteId):null;
      return {...m,author:publicUser(userById(m.authorId),me.id),
        quote:q?{id:q.id,body:q.body,authorId:q.authorId,authorName:(userById(q.authorId)||{}).name||'عضو'}:null};};
    if(dm[3]==='typing'&&method==='POST'){
      if(eitherBlocked(me.id,other.id))return send(res,403,{error:'المراسلة موقوفة بسبب الحظر'});
      setTyping(dmKey,me.id,body.typing!==false);
      return send(res,200,{ok:true,typing:typingUsers(dmKey,me.id)});
    }
    if(dm[3]==='read'&&method==='POST'){
      const upto=+body.lastId||0;
      conv.messages.forEach(m=>{if(m.authorId!==me.id&&(!upto||m.id<=upto))m.read=true;});save();
      return send(res,200,{ok:true,unread:conv.messages.filter(m=>m.authorId!==me.id&&!m.read).length});
    }
    if(dm[3]==='search'&&method==='GET'){
      if(eitherBlocked(me.id,other.id))return send(res,200,{results:[]});
      const q=clean(url.searchParams.get('q'),80).toLowerCase();
      if(!q)return send(res,200,{results:[]});
      return send(res,200,{results:conv.messages.filter(m=>(m.body||'').toLowerCase().includes(q))
        .slice(-100).reverse().map(dmMsgView)});
    }
    if(method==='GET'&&!dm[3]){
      if(eitherBlocked(me.id,other.id)) return send(res,200,{other:publicUser(other,me.id),blocked:true,messages:[],hasMore:false,typing:[]});
      const page=pageMessages(conv.messages,url);
      const firstUnread=(conv.messages.find(m=>m.authorId!==me.id&&!m.read)||{}).id||0;
      const wantRead=url.searchParams.get('read')!=='0'
        &&!url.searchParams.get('before')&&!url.searchParams.get('around');
      if(wantRead){conv.messages.forEach(m=>{if(m.authorId!==me.id)m.read=true;});save();}
      const meta={hasMore:page.hasMore,hasNewer:page.hasNewer,oldestId:page.oldestId,
        latestId:page.latestId,totalLatestId:page.totalLatestId,firstUnreadId:firstUnread,
        typing:typingUsers(dmKey,me.id),
        readUpTo:conv.messages.filter(m=>m.authorId===me.id&&m.read).reduce((mx,m)=>Math.max(mx,m.id),0),
        unread:conv.messages.filter(m=>m.authorId!==me.id&&!m.read).length};
      if(url.searchParams.get('lite')==='1')
        return send(res,200,{...meta,other:publicUser(other,me.id),blocked:false,
          messages:page.messages.map(dmMsgView)});
      const ctxCid=+url.searchParams.get('communityId')||null;
      const validCtx=ctxCid&&activeMember(me.id,ctxCid)&&activeMember(other.id,ctxCid)?ctxCid:null;
      const otherNick=nicknameOf(other.id,validCtx);
      const otherMem=validCtx?memberOf(other.id,validCtx):null;
      const otherView=otherMem?memberView(otherMem,me.id):publicUser(other,me.id);
      return send(res,200,{other:validCtx?otherView:publicUser(other,me.id),blocked:false,...meta,
        mentionMembers:[{id:other.id,name:otherNick,localName:otherMem?(otherMem.localName||(otherMem.profileReset?'عضو مخالف':'')):'',
          username:otherView?otherView.username:other.username,avatar:otherView?otherView.avatar:other.avatar,
          online:otherView?otherView.online:false,role:otherMem?otherMem.role:null,
          level:otherView?otherView.level:1,color:otherView?otherView.color:other.color,accent:otherView?otherView.accent:other.accent,
          accentLocal:otherMem?otherMem.accent:'',frame:otherView?otherView.frame:visibleFrame(other,other.frame),
          frameLocal:visibleFrameLocal(other,otherMem),plus:isPlus(other),profileReset:!!(otherMem&&otherMem.profileReset)}],
        messages:page.messages.map(dmMsgView)});
    }
    if(method==='POST'&&!dm[3]){
      if(eitherBlocked(me.id,other.id)) return send(res,403,{error:'المراسلة موقوفة بسبب الحظر'});
      const clientId=clean(body.clientId,80);
      if(clientId){const dup=conv.messages.find(x=>x.authorId===me.id&&x.clientId===clientId);
        if(dup)return send(res,200,{message:dmMsgView(dup),duplicate:true});}
      const parsed=parseMessage(body,me); if(parsed.error) return send(res,400,{error:parsed.error});
      const quote=body.quoteId?conv.messages.find(x=>x.id===+body.quoteId):null;
      const ctxCid=body.communityId?+body.communityId:null;
      const validCtx=ctxCid&&activeMember(me.id,ctxCid)&&activeMember(other.id,ctxCid)?ctxCid:null;
      const mentions=parsed.type==='text'
        ?resolveMentions(parsed.body,body.mentionIds,[{userId:other.id,name:nicknameOf(other.id,validCtx)}]):[];
      const msg={id:nextId('message'),authorId:me.id,...parsed,mentions,quoteId:quote?quote.id:null,clientId:clientId||'',read:false,createdAt:now()};
      setTyping(dmKey,me.id,false);
      conv.messages.push(msg);
      const mentioned=mentions.some(x=>x.userId===other.id);
      notify(other.id,mentioned?'mention':'dm',
        mentioned?nicknameOf(me.id,validCtx)+' ذكرك في محادثة خاصة: '+(msg.body||'').slice(0,60)
          :me.name+' أرسل لك رسالة خاصة',
        'dm:'+me.id+':'+msg.id,validCtx);
      save();
      return send(res,201,{message:dmMsgView(msg)});
    }
  }

  // YouTube search for the screening-room "Search YouTube" card. No API
  // key is configured, so this reads the public results page server-side
  // and extracts video ids/titles/channels/durations. If YouTube changes
  // its page or blocks the request, the client falls back to Paste a link.
  if(route==='youtube-search'&&method==='GET'){
    if(needAuth())return;
    const q=clean(url.searchParams.get('q'),120);
    if(!q)return send(res,400,{error:'اكتب كلمة البحث'});
    try{
      const r=await fetch('https://www.youtube.com/results?search_query='+encodeURIComponent(q)+'&hl=ar',{
        headers:{'User-Agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15','Accept-Language':'ar,en;q=0.8'}});
      if(!r.ok)throw new Error('youtube '+r.status);
      const html=await r.text();
      const results=[];const seen=new Set();
      const re=/"videoRenderer":\{"videoId":"([\w-]{6,20})"[\s\S]{0,4000}?"title":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)"\}[\s\S]{0,4000}?(?:"ownerText":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)")?[\s\S]{0,2000}?(?:"lengthText":\{"accessibility":\{"accessibilityData":\{"label":"[^"]*"\}\},"simpleText":"([\d:]+)")?/g;
      let m;
      const unesc=t=>{try{return JSON.parse('"'+String(t||'').replace(/"/g,'\\"')+'"');}catch(e){return String(t||'');}};
      while((m=re.exec(html))&&results.length<20){
        const id=m[1];if(seen.has(id))continue;seen.add(id);
        const parts=String(m[4]||'').split(':').map(Number);
        const duration=parts.length?parts.reduce((a,x)=>a*60+(x||0),0):0;
        results.push({id,url:'https://www.youtube.com/watch?v='+id,kind:'youtube',source:'youtube',
          title:unesc(m[2])||'YouTube',channel:unesc(m[3])||'YouTube',
          thumbnail:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg',duration});
      }
      if(!results.length)return send(res,502,{error:'بحث يوتيوب ما رجّع نتائج الحين — الصق الرابط بدلًا منه'});
      return send(res,200,{results});
    }catch(e){
      return send(res,502,{error:'تعذر بحث يوتيوب الحين — الصق الرابط بدلًا منه'});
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
      if(existing){
        if(type==='screen'&&Array.isArray(body.queue)&&body.queue.length&&existing.hostId===me.id){
          const cleaned=cleanScreenQueue(body.queue,me.id);
          if(cleaned.error)return send(res,400,{error:cleaned.error});
          existing.queue=cleaned.queue;existing.currentIndex=0;
          existing.videoUrl=existing.queue[0].url;
          existing.videoState={playing:true,position:0,updatedAt:now()};save();
        }
        return send(res,200,{live:liveView(existing,me.id),existing:true});
      }
    }
    const defaultTitle=type==='screen'?'غرفة مشاهدة':type==='video'?'بث فيديو / مشاركة شاشة':'غرفة صوتية';
    let queue=[];
    if(type==='screen'){
      const cleaned=cleanScreenQueue(Array.isArray(body.queue)?body.queue:(body.videoUrl?[{url:body.videoUrl,title:'فيديو'}]:[]),me.id);
      if(cleaned.error)return send(res,400,{error:cleaned.error});
      queue=cleaned.queue;
    }
    const s={id:nextId('live'),communityId:cid,roomId:room?room.id:null,hostId:me.id,type,askToTalk:body.askToTalk===undefined?true:!!body.askToTalk,
      title:clean(body.title,80)||(room?defaultTitle+' • '+room.name:defaultTitle),
      queue,currentIndex:0,videoUrl:queue.length?queue[0].url:'',
      videoState:{playing:queue.length>0,position:0,updatedAt:now()},ended:false,createdAt:now(),
      participants:[{userId:me.id,role:'speaker',muted:false,hand:false,lastSeen:now(),repLiveWeightedMs:0,repLiveBlocks:0}],messages:[],signals:[]};
    state.live.push(s); save(); return send(res,201,{live:liveView(s,me.id),existing:false});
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
      if(!part){part={userId:me.id,role:(s.hostId===me.id||!s.askToTalk)?'speaker':'listener',muted:true,hand:false,lastSeen:now(),repLiveWeightedMs:0,repLiveBlocks:0};s.participants.push(part);}
      else accrueLiveRep(s,part);
      part.lastSeen=now();
    }
    if(sub==='leave'){ if(part)accrueLiveRep(s,part); s.participants=s.participants.filter(p=>p.userId!==me.id); if(s.hostId===me.id)s.ended=true; }
    if(sub==='presence'&&part){if(body.muted===false&&s.askToTalk&&s.hostId!==me.id&&part.role!=='speaker')return send(res,403,{error:'طلب التحدث مفعّل — ارفع يدك وانتظر موافقة المضيف'});accrueLiveRep(s,part);part.muted=!!body.muted;part.hand=!!body.hand;part.lastSeen=now();}
    if(sub==='role'){ if(s.hostId!==me.id)return send(res,403,{error:'المضيف فقط'}); const t=s.participants.find(p=>p.userId===+body.userId); if(t)t.role=body.role==='speaker'?'speaker':'listener'; }
    if(sub==='message'){
      if(s.roomId){const err=roomLiveError(me.id,state.rooms.find(r=>r.id===s.roomId),true);if(err)return send(res,403,{error:err});}
      else if(s.communityId&&!activeMember(me.id,s.communityId,true))return send(res,403,{error:'أنت مكتوم أو محظور في هذا المجتمع'});
      const text=clean(body.body,500); if(text)s.messages.push({id:nextId('message'),authorId:me.id,body:text,createdAt:now()});
    }
    if(sub==='video'){ if(s.hostId!==me.id)return send(res,403,{error:'المضيف فقط'});
      if(Array.isArray(body.queue)){
        const cleaned=cleanScreenQueue(body.queue,me.id);
        if(cleaned.error)return send(res,400,{error:cleaned.error});
        s.queue=cleaned.queue;
      }else if(body.videoUrl!==undefined){
        const cleaned=cleanScreenQueue(body.videoUrl?[{url:body.videoUrl,title:'فيديو'}]:[],me.id);
        if(cleaned.error)return send(res,400,{error:cleaned.error});
        s.queue=cleaned.queue;
      }
      s.queue=Array.isArray(s.queue)?s.queue:[];
      if(body.currentIndex!==undefined)s.currentIndex=Math.max(0,Math.min(+body.currentIndex||0,Math.max(0,s.queue.length-1)));
      else s.currentIndex=Math.max(0,Math.min(+s.currentIndex||0,Math.max(0,s.queue.length-1)));
      const cur=s.queue[s.currentIndex];
      s.videoUrl=cur?cur.url:'';
      s.videoState={playing:body.playing===undefined?!!(s.videoState&&s.videoState.playing):!!body.playing,position:Math.max(0,+body.position||0),updatedAt:now()}; }
    if(sub==='signal'){ s.signals.push({fromId:me.id,toId:+body.toId,data:body.data,createdAt:now()}); s.signals=s.signals.slice(-200); }
    save(); return send(res,200,{live:liveView(s,me.id)});
  }
  return send(res,404,{error:'غير موجود'});
}
function dmView(d,meId){
  const otherId=d.userIds.find(id=>id!==meId), last=d.messages[d.messages.length-1];
  return {id:d.id,other:publicUser(userById(otherId),meId),
    lastMessage:last?{body:last.body||'',type:last.type||'text',sticker:last.sticker||'',createdAt:last.createdAt,authorId:last.authorId,authorName:(userById(last.authorId)||{}).name||'عضو'}:null,
    unread:d.messages.filter(m=>m.authorId!==meId&&!m.read).length,
    mentionUnread:d.messages.filter(m=>m.authorId!==meId&&!m.read&&(m.mentions||[]).some(x=>x.userId===meId)).length};
}
function liveView(s,meId){
  return {id:s.id,communityId:s.communityId,roomId:s.roomId||null,hostId:s.hostId,type:s.type,askToTalk:s.askToTalk===undefined?true:!!s.askToTalk,title:s.title,videoUrl:s.videoUrl,queue:Array.isArray(s.queue)?s.queue:[],currentIndex:+s.currentIndex||0,videoState:s.videoState,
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
const PWA_ICON_192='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';
const PWA_ICON_512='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';
const PWA_MANIFEST=JSON.stringify({name:'Saudimino',short_name:'Saudimino',description:'تطبيق مجتمعات عربي — المجتمعات يصنعها المستخدمون بأنفسهم',
  lang:'ar',dir:'rtl',start_url:'/',scope:'/',display:'standalone',orientation:'portrait',
  background_color:'#120d2e',theme_color:'#120d2e',
  icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},
         {src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},
         {src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]});
// Minimal service worker: network-first for pages/API (never serve stale
// community data), cache-first only for the app icons. Its presence plus
// the manifest is what makes Android Chrome offer "Install app".
const PWA_SW=`const C='saudimino-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['/icon-192.png','/icon-512.png'])).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.startsWith('/icon-')){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));return;}
  e.respondWith(fetch(e.request).catch(()=>caches.match('/')));
});`;
function serveStatic(req,res,url){
  if(url.pathname==='/manifest.webmanifest'){
    res.writeHead(200,{'Content-Type':'application/manifest+json; charset=utf-8','Cache-Control':'public, max-age=86400'});
    return res.end(PWA_MANIFEST);
  }
  if(url.pathname==='/sw.js'){
    res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache','Service-Worker-Allowed':'/'});
    return res.end(PWA_SW);
  }
  if(url.pathname==='/icon-192.png'||url.pathname==='/icon-512.png'){
    res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'public, max-age=604800, immutable'});
    return res.end(Buffer.from(url.pathname==='/icon-192.png'?PWA_ICON_192:PWA_ICON_512,'base64'));
  }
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
