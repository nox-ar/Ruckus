// Saudimino — standalone web version (full developer-version feature set)
// Render (free) + Neon PostgreSQL via DATABASE_URL; local JSON fallback for testing.
// State stays in the existing app_state JSONB row; normalize() migrates old data safely.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATABASE_URL = process.env.DATABASE_URL || '';
const DATA_FILE = path.join(__dirname, 'data.json');
const PUBLIC_DIR = fs.existsSync(path.join(__dirname, 'public', 'index.html')) ? path.join(__dirname, 'public') : __dirname;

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
const STICKERS=[
  {id:'sticker-wave',label:'👋 أهلًا'},{id:'sticker-heart',label:'❤️ حب'},{id:'sticker-laugh',label:'😂 ضحك'},
  {id:'sticker-wow',label:'😮 واو'},{id:'sticker-fire',label:'🔥 نار'},{id:'sticker-palm',label:'🌴 نخلة'},
  {id:'sticker-coffee',label:'☕ قهوة'},{id:'sticker-star',label:'⭐ نجمة'},{id:'sticker-clap',label:'👏 تصفيق'},
  {id:'sticker-thanks',label:'🙏 شكرًا'},{id:'sticker-sleep',label:'😴 نعسان'},{id:'sticker-game',label:'🎮 لعب'}];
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
 leader:['تعديل هوية وإعدادات المجتمع','تعيين وإزالة المنسقين','نقل القيادة','قبول ورفض طلبات الانضمام','حظر وفك حظر وكتم وطرد','إدارة الغرف','تثبيت وتمييز وإخفاء وحذف المحتوى','مراجعة البلاغات','إعلانات وبوست','أرشفة أو حذف المجتمع'],
 curator:['تثبيت وتمييز المنشورات','إخفاء أو حذف محتوى مخالف','مراجعة البلاغات','تحذير الأعضاء','كتم مؤقت حتى 24 ساعة','طرد عضو عادي عند الحاجة','إدارة رسائل وغرف الدردشة اليومية'],
 member:['النشر والتعليق والدردشة حسب حالة العضوية','الإبلاغ عن محتوى أو مستخدم','حظر شخصي','كتم إشعارات المجتمع']};

function emptyState(){
  return { seq:{user:0,community:0,post:0,comment:0,room:0,message:0,dm:0,live:0,notif:0,wall:0,report:0,ledger:0,audit:0,joinRequest:0},
    users:[],sessions:[],communities:[],memberships:[],posts:[],likes:[],comments:[],rooms:[],messages:[],
    dms:[],live:[],notifications:[],follows:[],wall:[],favorites:[],reports:[],blocks:[],repLedger:[],auditLog:[],joinRequests:[],roomPrefs:[],favMessages:[] };
}
let state = emptyState(), pool = null, saveTimer = null;
const now = () => Date.now();
const dayStr = (t=now()) => new Date(t).toISOString().slice(0,10);

function normalize(){
  const e = emptyState();
  for(const k of Object.keys(e)) if(state[k]==null) state[k]=e[k];
  for(const k of Object.keys(e.seq)) state.seq[k]=Math.max(state.seq[k]||0, ...((state[{user:'users',community:'communities',post:'posts',comment:'comments',room:'rooms',message:'messages',dm:'dms',live:'live',notif:'notifications',wall:'wall',report:'reports',ledger:'repLedger',audit:'auditLog',joinRequest:'joinRequests'}[k]]||[]).map(x=>x.id||0)), 0);
  state.users.forEach(u=>Object.assign(u,{username:u.username||('@user'+u.id),avatar:u.avatar||'',cover:u.cover||'',note:u.note||{text:'',color:'#ffffff'},frame:u.frame||'',nameStyle:u.nameStyle||'',bubble:u.bubble||'',effect:u.effect||'',plusUntil:+u.plusUntil||0,coins:u.coins??100,owned:u.owned||[],title:u.title||'',music:u.music||'',visibility:u.visibility||'visible',lastSeen:u.lastSeen||u.createdAt||now(),activity:u.activity||[],dailyClaim:u.dailyClaim||'',badges:u.badges||[],gallery:u.gallery||[],accent:u.accent||u.color||'#7c5cff',bg:u.bg||'',tint:!!u.tint,lastActivityAt:u.lastActivityAt||0,lastHeartbeatAt:u.lastHeartbeatAt||0,heartbeatSession:u.heartbeatSession||'',activityTotals:u.activityTotals||{},gameRewardAt:u.gameRewardAt||0}));
  state.communities.forEach(c=>Object.assign(c,{slug:c.slug||('community-'+c.id),language:c.language||'Arabic',category:c.category||'عام',rules:c.rules||'',boosts:c.boosts||0,boostEvents:c.boostEvents||[],cover:c.cover||'',banner:c.banner||'',privacy:['public','approval','closed'].includes(c.privacy)?c.privacy:'public',archived:!!c.archived,saudi:!!c.saudi||c.name==='السعودية'}));
  state.memberships.forEach(m=>Object.assign(m,{rep:m.rep||0,checkins:m.checkins||[],localName:m.localName||'',bio:m.bio||'',title:m.title||'',note:m.note||null,bg:m.bg||'',accent:m.accent||'',frame:m.frame||'',badges:m.badges||[],tint:!!m.tint,status:m.status||'active',mutedUntil:+m.mutedUntil||0,warnings:+m.warnings||0,notifyMuted:!!m.notifyMuted,joinedAt:m.joinedAt||now()}));
  state.posts.forEach(p=>Object.assign(p,{type:p.type||'blog',options:p.options||[],correct:p.correct??-1,votes:p.votes||[],pinned:!!p.pinned,featured:!!p.featured,hidden:!!p.hidden,hideReason:p.hideReason||'',image:p.image||''}));
  const normMsg=m=>{ if(m.quoteId===undefined)m.quoteId=null; m.type=m.type||'text'; m.sticker=m.sticker||''; m.audio=m.audio||''; m.duration=+m.duration||0; m.hidden=!!m.hidden; };
  state.messages.forEach(normMsg);
  state.dms.forEach(d=>(d.messages||[]).forEach(normMsg));
  state.rooms.forEach(r=>{
    const comm=state.communities.find(c=>c.id===r.communityId);
    const leader=state.memberships.find(m=>m.communityId===r.communityId&&m.role==='leader'&&m.status!=='banned');
    Object.assign(r,{cover:r.cover||r.banner||'',banner:r.banner||r.cover||'',kind:r.kind||'chat',archived:!!r.archived,
      description:r.description||'',longDescription:r.longDescription||r.description||'',announcement:r.announcement||'',
      rules:r.rules||'',creatorId:r.creatorId||null,
      hostId:r.hostId||r.creatorId||(comm&&comm.ownerId)||(leader&&leader.userId)||null});
  });
  state.roomPrefs.forEach(x=>Object.assign(x,{notify:['all','mentions','mute'].includes(x.notify)?x.notify:'mentions',pinned:!!x.pinned,bubble:x.bubble||'',clearedAt:+x.clearedAt||0,clearedBeforeId:+x.clearedBeforeId||0}));
  state.messages.forEach(m=>{m.clearedAll=!!m.clearedAll;});
  state.likes.forEach(l=>{if(!l.createdAt)l.createdAt=(state.posts.find(p=>p.id===l.postId)||{}).createdAt||now();});
  state.reports.forEach(r=>{r.communityId=r.communityId||null;r.status=r.status||'open';});
}
function ensureRooms(c){
  const want=[['الدردشة الرسمية','الدردشة الرئيسية للمجتمع','chat'],['الإعلانات الإدارية','إعلانات إدارة المجتمع','admin'],['الدعم الفني','تواصل مع إدارة المجتمع','support']];
  for(const [name,description,kind] of want)
    if(!state.rooms.some(r=>r.communityId===c.id&&r.kind===kind))
      state.rooms.push({id:++state.seq.room,communityId:c.id,name,description,longDescription:description,announcement:'',rules:'',kind,cover:'',banner:'',hostId:c.ownerId||null,creatorId:c.ownerId||null,archived:false,createdAt:now()});
}
function seed(){
  let c = state.communities.find(x=>x.name==='السعودية');
  if(!c){
    c={id:++state.seq.community,name:'السعودية',slug:'saudi-arabia',tagline:'مجتمع السعوديين في Saudimino',
      description:'أهلًا وسهلًا بالجميع في مجتمع السعودية الأكبر',color:'#5b1220',icon:'🌴',ownerId:null,
      language:'Arabic',category:'ثقافة',rules:'احترام جميع الأعضاء، ممنوع الإساءة أو السبام.',boosts:0,saudi:true,createdAt:now()};
    state.communities.push(c); console.log('Seeded community: السعودية');
  }
  c.saudi=true; c.slug=c.slug||'saudi-arabia';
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
  normalize(); seed(); save();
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
const isImg=v=>typeof v==='string' && (v===''||/^data:image\/(png|jpeg|webp);base64,/.test(v)) && v.length<900000;
function hashPass(p,s){return crypto.scryptSync(p,s,64).toString('hex');}
function tokenHash(t){return crypto.createHash('sha256').update(t).digest('hex');}
const userById=id=>state.users.find(u=>u.id===id);
const memberOf=(uid,cid)=>state.memberships.find(m=>m.userId===uid&&m.communityId===cid);
const hasBlocked=(a,b)=>state.blocks.some(x=>x.fromId===a&&x.toId===b);
const eitherBlocked=(a,b)=>!!a&&!!b&&(hasBlocked(a,b)||hasBlocked(b,a));
const roleOf=(uid,cid)=>{const m=memberOf(uid,cid);return m&&m.status!=='banned'?m.role:null;};
const isLeader=(uid,cid)=>roleOf(uid,cid)==='leader';
const isMod=(uid,cid)=>['leader','curator'].includes(roleOf(uid,cid));
const isMuted=m=>!!m&&(+m.mutedUntil||0)>now();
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
function parseMessage(body){
  const type=['text','sticker','audio'].includes(body.type)?body.type:'text';
  if(type==='sticker'){
    const st=STICKERS.find(x=>x.id===body.sticker);
    if(!st) return {error:'ملصق غير معروف'};
    return {type,body:st.label,sticker:st.id,audio:'',duration:0};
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
    return {type,body:'🎤 رسالة صوتية',sticker:'',audio,duration};
  }
  const text=clean(body.body,1000);
  if(!text) return {error:'اكتب رسالة'};
  return {type,body:text,sticker:'',audio:'',duration:0};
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
  score+=members.filter(m=>{const u=userById(m.userId);return u&&now()-u.lastSeen<90000;}).length*4;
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
function publicUser(u,meId){
  if(!u) return null;
  return {id:u.id,name:u.name,username:u.username,email:meId===u.id?u.email:undefined,bio:u.bio||'',color:u.color,accent:u.accent,avatar:u.avatar,cover:u.cover,bg:u.bg,note:u.note,frame:(u.frame==='frame-plus'&&!isPlus(u))?'':u.frame,nameStyle:u.nameStyle,bubble:(u.bubble==='bubble-plus'&&!isPlus(u))?'':(u.bubble||''),effect:u.effect||'',plus:isPlus(u),plusUntil:meId===u.id?(+u.plusUntil||0):undefined,blockedByMe:meId?hasBlocked(meId,u.id):false,title:u.title,music:u.music,visibility:u.visibility,coins:meId===u.id?u.coins:undefined,owned:meId===u.id?u.owned:undefined,badges:u.badges,gallery:u.gallery,tint:u.tint,createdAt:u.createdAt,lastSeen:u.lastSeen,online:now()-(u.lastSeen||0)<90000,
    followers:state.follows.filter(f=>f.toId===u.id).length,following:state.follows.filter(f=>f.fromId===u.id).length,
    isFollowing:meId?state.follows.some(f=>f.fromId===meId&&f.toId===u.id):false};
}
function memberView(m,meId){
  const u=userById(m.userId); if(!u) return null;
  return {...publicUser(u,meId),role:m.role,rep:m.rep,reputation:m.rep,level:levelOf(m.rep),streak:streakOf(m),joinedAt:m.joinedAt,
    localName:m.localName,bioLocal:m.bio,titleLocal:m.title,noteLocal:m.note,bgLocal:m.bg,accentLocal:m.accent,frameLocal:m.frame,badgesLocal:m.badges,tintLocal:m.tint,
    status:m.status||'active',mutedUntil:m.mutedUntil||0,warnings:m.warnings||0,notifyMuted:!!m.notifyMuted,checkedToday:(m.checkins||[]).includes(dayStr()),checkins:m.checkins||[]};
}
function communityView(c,meId){
  const m=meId?memberOf(meId,c.id):null;
  const members=state.memberships.filter(x=>x.communityId===c.id);
  const recent=state.posts.filter(p=>p.communityId===c.id&&now()-p.createdAt<7*864e5).length
    +state.messages.filter(msg=>{const r=state.rooms.find(r=>r.id===msg.roomId);return r&&r.communityId===c.id&&now()-msg.createdAt<7*864e5;}).length;
  const act=communityActivity(c);
  return {...c,members:members.filter(x=>x.status!=='banned').length,joined:!!m&&m.status!=='banned',role:m&&m.status!=='banned'?m.role:null,
    banned:!!m&&m.status==='banned',mutedUntil:m?m.mutedUntil||0:0,notifyMuted:m?!!m.notifyMuted:false,
    uniqueActive7:act.uniqueActive7,recentPosts7:act.recentPosts7,recentMessages7:act.recentMessages7,recentCheckins7:act.recentCheckins7,activity:Math.min(7,Math.ceil(recent/3)+(members.length>1?1:0)),
    online:members.filter(x=>x.status!=='banned'&&(()=>{const u=userById(x.userId);return u&&now()-u.lastSeen<90000;})()).length,
    myCheckin:m?(m.checkins||[]).includes(dayStr()):false,myStreak:m?streakOf(m):0,myRep:m?m.rep:0,myLevel:m?levelOf(m.rep):1};
}
function postView(p,meId){
  const a=userById(p.authorId), m=a?memberOf(a.id,p.communityId):null;
  const counts=(p.options||[]).map((o,i)=>({text:o,votes:(p.votes||[]).filter(v=>v.choice===i).length}));
  const myVote=meId?(p.votes||[]).find(v=>v.userId===meId):null;
  return {...p,communityName:(state.communities.find(c=>c.id===p.communityId)||{}).name||'',correct:undefined,options:counts,myChoice:myVote?myVote.choice:-1,myPoints:myVote?myVote.points||0:0,
    author:a?publicUser(a,meId):null,authorLevel:m?levelOf(m.rep):1,authorRole:m?m.role:null,
    engagement:postEngagement(p),canModerate:meId?isMod(meId,p.communityId):false,likes:state.likes.filter(l=>l.postId===p.id).length,liked:meId?state.likes.some(l=>l.postId===p.id&&l.userId===meId):false,
    comments:state.comments.filter(cm=>cm.postId===p.id).map(cm=>({...cm,author:publicUser(userById(cm.authorId),meId)}))};
}
function roomPref(uid,roomId,create=false){
  if(!uid)return {notify:'mentions',pinned:false,bubble:'',clearedAt:0,clearedBeforeId:0};
  let x=state.roomPrefs.find(p=>p.userId===uid&&p.roomId===roomId);
  if(!x&&create){x={userId:uid,roomId,notify:'mentions',pinned:false,bubble:'',clearedAt:0,clearedBeforeId:0};state.roomPrefs.push(x);}
  return x||{notify:'mentions',pinned:false,bubble:'',clearedAt:0,clearedBeforeId:0};
}
const canEditRoom=(uid,r)=>!!uid&&(r.hostId===uid||isLeader(uid,r.communityId));
const canModRoom=(uid,r)=>canEditRoom(uid,r)||isMod(uid,r.communityId);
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
    canEdit:canEditRoom(meId,r),canModerate:canModRoom(meId,r),isHost:!!meId&&r.hostId===meId,
    pinned:!!pref.pinned,notify:pref.notify,myBubble:pref.bubble||'',myPrefs:{notify:pref.notify,pinned:!!pref.pinned,bubble:pref.bubble||''},
    messagesCount:msgs.length,lastMessage:last?{body:last.body,createdAt:last.createdAt,authorId:last.authorId}:null,
    active:!!last&&now()-last.createdAt<3600e3};
}
function msgView(m,meId){
  const q=m.quoteId?state.messages.find(x=>x.id===m.quoteId):null;
  const pref=m.roomId?roomPref(meId,m.roomId):null;
  return {...m,author:publicUser(userById(m.authorId),meId),
    favorite:!!meId&&state.favMessages.some(f=>f.userId===meId&&f.messageId===m.id),
    myBubble:meId&&m.authorId===meId&&pref?(pref.bubble||''):undefined,
    quote:q?{id:q.id,body:q.body,authorId:q.authorId,authorName:(userById(q.authorId)||{}).name||'عضو'}:null};
}
function notifyRoomMessage(room,msg,author){
  const quote=msg.quoteId?state.messages.find(x=>x.id===msg.quoteId):null;
  state.memberships.filter(m=>m.communityId===room.communityId&&m.status!=='banned'&&m.userId!==author.id).forEach(m=>{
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
  state.notifications.push({id:nextId('notif'),toId,type,text,link:link||'',read:false,createdAt:now()});
}
function awardRep(uid,cid,pts,reason='activity',sourceKey='',opts={}){
  const m=memberOf(uid,cid); if(!m||m.status==='banned'||!pts)return 0;
  const rule=REP_RULES.find(r=>r.key===reason);
  if(pts>0&&sourceKey&&state.repLedger.some(e=>e.userId===uid&&e.communityId===cid&&e.sourceKey===sourceKey&&e.points>0))return 0;
  if(pts>0&&rule&&!opts.bypassCap){
    const today=dayStr();
    const earned=state.repLedger.filter(e=>e.userId===uid&&e.communityId===cid&&e.reason===reason&&e.points>0&&dayStr(e.createdAt)===today)
      .reduce((sum,e)=>sum+e.points,0);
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
    online:members.filter(m=>{const u=userById(m.userId);return u&&now()-u.lastSeen<90000;}).length,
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
// ---------- API ----------
async function api(req,res,url){
  const parts=url.pathname.split('/').filter(Boolean);
  const route=parts.slice(1).join('/'), method=req.method, me=currentUser(req);
  const body=method==='POST'?await readBody(req):{};
  const needAuth=()=>{ if(!me){send(res,401,{error:'سجّل دخولك أولًا'});return true;} return false; };
  if(me && route!=='heartbeat') touch(me, body.communityId||null);

  if(route==='health') return send(res,200,{ok:true,store:pool?'postgres':'local',communities:state.communities.length});

  if(route==='signup'&&method==='POST'){
    const name=clean(body.name,40),email=clean(body.email,120).toLowerCase(),pass=String(body.password||'');
    if(name.length<2) return send(res,400,{error:'الاسم قصير'});
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return send(res,400,{error:'إيميل غير صحيح'});
    if(pass.length<6) return send(res,400,{error:'كلمة المرور 6 أحرف على الأقل'});
    if(state.users.some(u=>u.email===email)) return send(res,409,{error:'الإيميل مسجل من قبل، سجّل دخولك'});
    const salt=crypto.randomBytes(16).toString('hex');
    const user={id:nextId('user'),name,username:'@'+(clean(body.username,24).replace(/^@/,'')||email.split('@')[0]),email,salt,passHash:hashPass(pass,salt),
      bio:'',color:'#7c5cff',accent:'#7c5cff',avatar:'',cover:'',bg:'',note:{text:'',color:'#ffffff'},frame:'',nameStyle:'',bubble:'',effect:'',plusUntil:0,coins:100,owned:[],title:'',music:'',visibility:'visible',
      badges:[],gallery:[],tint:false,activity:[],activityTotals:{},dailyClaim:'',lastSeen:now(),lastActivityAt:0,lastHeartbeatAt:0,heartbeatSession:'',createdAt:now()};
    state.users.push(user); touch(user,null); save();
    return send(res,201,{user:publicUser(user,user.id)},startSession(user.id));
  }
  if(route==='login'&&method==='POST'){
    const email=clean(body.email,120).toLowerCase(),pass=String(body.password||'');
    const user=state.users.find(u=>u.email===email);
    if(!user||hashPass(pass,user.salt)!==user.passHash) return send(res,401,{error:'الإيميل أو كلمة المرور غير صحيحة'});
    touch(user,null); save();
    return send(res,200,{user:publicUser(user,user.id)},startSession(user.id));
  }
  if(route==='logout'&&method==='POST'){
    const m=(req.headers.cookie||'').match(/sid=([a-f0-9]+)/);
    if(m) state.sessions=state.sessions.filter(s=>s.tokenHash!==tokenHash(m[1]));
    save(); return send(res,200,{ok:true},{'Set-Cookie':'sid=; HttpOnly; Path=/; Max-Age=0'});
  }
  if(route==='me') return send(res,200,{user:publicUser(me,me&&me.id)});
  if(route==='heartbeat'&&method==='POST'){
    if(needAuth())return;
    const t=now(); me.lastSeen=t;
    const visible=body.visible!==false;
    const activeAge=+body.activeAgeMs;
    const recentlyActive=body.inLive===true||(Number.isFinite(activeAge)&&activeAge>=0&&activeAge<=120000);
    const cid=body.communityId?+body.communityId:null;
    const validCid=cid&&activeMember(me.id,cid)?cid:null;
    let credited=0;
    if(visible&&recentlyActive){
      if(!me.lastHeartbeatAt){me.lastHeartbeatAt=t;me.heartbeatSession=clean(body.sessionId,80);}
      else{
        const elapsed=t-me.lastHeartbeatAt;
        if(elapsed>=50000){
          credited=elapsed>180000?1:Math.min(2,Math.floor(elapsed/60000)||1);
          const today=dayStr();
          const todayEntries=(me.activity||[]).filter(a=>dayStr(a.t)===today);
          const totalToday=todayEntries.reduce((sum,a)=>sum+(a.minutes||0),0);
          const commToday=validCid?todayEntries.filter(a=>a.communityId===validCid).reduce((sum,a)=>sum+(a.minutes||0),0):0;
          credited=Math.min(credited,Math.max(0,720-totalToday),validCid?Math.max(0,480-commToday):credited);
          me.lastHeartbeatAt=t;me.heartbeatSession=clean(body.sessionId,80);
          if(credited>0){
            me.activity.push({t,minutes:credited,communityId:validCid});
            me.activity=me.activity.filter(a=>t-a.t<8*864e5).slice(-3000);
            me.activityTotals=me.activityTotals||{};
            me.activityTotals.total=(me.activityTotals.total||0)+credited;
            if(validCid){
              me.activityTotals[validCid]=(me.activityTotals[validCid]||0)+credited;
              const before=minutesIn(me,864e5,validCid)-credited;
              const milestones=Math.floor((before+credited)/10)-Math.floor(before/10);
              if(milestones>0)awardRep(me.id,validCid,milestones,'activity','activity:'+today+':'+Math.floor((before+credited)/10));
            }
          }
        }
      }
    }
    save(); return send(res,200,{ok:true,coins:me.coins,credited,
      minutes24:minutesIn(me,864e5,validCid),minutes7:minutesIn(me,7*864e5,validCid),
      minutesAll:validCid?((me.activityTotals||{})[validCid]||0):((me.activityTotals||{}).total||0)});
  }
  if(route==='bootstrap'&&method==='GET'){
    const comms=state.communities.filter(c=>!c.archived).slice().sort((a,b)=>communityActivity(b).activityScore-communityActivity(a).activityScore||state.memberships.filter(m=>m.communityId===b.id).length-state.memberships.filter(m=>m.communityId===a.id).length).map(c=>communityView(c,me&&me.id));
    const visiblePosts=state.posts.filter(p=>!p.hidden&&(!me||!hasBlocked(me.id,p.authorId)));
    const feed=visiblePosts.slice().sort((a,b)=>(b.pinned-a.pinned)||(b.createdAt-a.createdAt)).slice(0,50).map(p=>postView(p,me&&me.id));
    const globalFeatured=visiblePosts.slice().sort((a,b)=>postEngagement(b)-postEngagement(a)||b.createdAt-a.createdAt).slice(0,8).map(p=>postView(p,me&&me.id));
    const featuredCommunities=comms.slice(0,8);
    const highlights=state.users.slice().sort((a,b)=>b.lastSeen-a.lastSeen).slice(0,12).map(u=>publicUser(u,me&&me.id));
    return send(res,200,{user:publicUser(me,me&&me.id),communities:comms,featuredCommunities,globalFeatured,feed,featured:feed.slice().sort((a,b)=>b.likes-a.likes).slice(0,5),plusPlan:PLUS_PLAN,stickers:STICKERS,repRules:REP_RULES,permissions:PERMISSIONS,
      highlights,store:STORE,
      notifications:me?state.notifications.filter(n=>n.toId===me.id).sort((a,b)=>b.createdAt-a.createdAt).slice(0,50):[],
      unread:me?state.notifications.filter(n=>n.toId===me.id&&!n.read).length:0});
  }
  if(route==='notifications/read'&&method==='POST'){ if(needAuth())return; state.notifications.forEach(n=>{if(n.toId===me.id)n.read=true;}); save(); return send(res,200,{ok:true}); }
  if(route==='search'&&method==='GET'){
    const q=clean(url.searchParams.get('q'),60).toLowerCase();
    return send(res,200,{communities:state.communities.filter(c=>(c.name+c.tagline).toLowerCase().includes(q)).map(c=>communityView(c,me&&me.id)),
      users:state.users.filter(u=>(u.name+u.username).toLowerCase().includes(q)).slice(0,20).map(u=>publicUser(u,me&&me.id)),
      posts:state.posts.filter(p=>(!me||!hasBlocked(me.id,p.authorId))&&(p.title+p.body).toLowerCase().includes(q)).slice(0,20).map(p=>postView(p,me&&me.id))});
  }
  // profile (global)
  if(route==='profile'&&method==='POST'){
    if(needAuth())return;
    if(body.name!==undefined) me.name=clean(body.name,40)||me.name;
    if(body.username!==undefined) me.username='@'+clean(body.username,24).replace(/^@/,'');
    if(body.bio!==undefined) me.bio=clean(body.bio,500);
    if(isColor(body.color)) me.color=body.color;
    if(isColor(body.accent)) me.accent=body.accent;
    if(body.title!==undefined) me.title=clean(body.title,60);
    if(body.music!==undefined) me.music=clean(body.music,200);
    if(body.visibility!==undefined) me.visibility=['visible','invisible'].includes(body.visibility)?body.visibility:me.visibility;
    if(body.note!==undefined) me.note={text:clean(body.note.text,60),color:isColor(body.note.color)?body.note.color:'#ffffff'};
    if(body.avatar!==undefined&&isImg(body.avatar)) me.avatar=body.avatar;
    if(body.cover!==undefined&&isImg(body.cover)) me.cover=body.cover;
    if(body.bg!==undefined&&(isImg(body.bg)||isColor(body.bg))) me.bg=body.bg;
    if(body.gallery!==undefined&&Array.isArray(body.gallery)) me.gallery=body.gallery.filter(isImg).slice(0,9);
    if(body.tint!==undefined) me.tint=!!body.tint;
    if(body.badges!==undefined&&Array.isArray(body.badges)) me.badges=body.badges.slice(0,3).map(x=>clean(x,40));
    save(); return send(res,200,{user:publicUser(me,me.id)});
  }
  const um=route.match(/^users\/(\d+)(\/(follow|wall|block))?$/);
  if(um){
    const u=userById(+um[1]); if(!u) return send(res,404,{error:'المستخدم غير موجود'});
    if(!um[3]&&method==='GET'){
      const memberships=state.memberships.filter(m=>m.userId===u.id).map(m=>({...memberView(m,me&&me.id),community:communityView(state.communities.find(c=>c.id===m.communityId),me&&me.id)}));
      return send(res,200,{user:publicUser(u,me&&me.id),memberships,
        posts:(me&&hasBlocked(me.id,u.id)?[]:state.posts.filter(p=>p.authorId===u.id)).sort((a,b)=>b.createdAt-a.createdAt).map(p=>postView(p,me&&me.id)),
        wall:state.wall.filter(w=>w.toId===u.id).sort((a,b)=>b.createdAt-a.createdAt).map(w=>({...w,author:publicUser(userById(w.fromId),me&&me.id)}))});
    }
    if(needAuth())return;
    if(um[3]==='follow'&&method==='POST'){
      const i=state.follows.findIndex(f=>f.fromId===me.id&&f.toId===u.id);
      if(i>=0) state.follows.splice(i,1); else {state.follows.push({fromId:me.id,toId:u.id,createdAt:now()}); notify(u.id,'follow',me.name+' بدأ بمتابعتك');}
      save(); return send(res,200,{user:publicUser(u,me.id)});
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
    const targetType=['post','user','message'].includes(body.targetType)?body.targetType:'';
    const targetId=+body.targetId, reason=clean(body.reason,300)||'إبلاغ عام';
    if(!targetType||!targetId) return send(res,400,{error:'حدد العنصر المُبلّغ عنه'});
    let targetUserId=null,exists=false;
    if(targetType==='user'){exists=!!userById(targetId);targetUserId=targetId;}
    if(targetType==='post'){const p=state.posts.find(x=>x.id===targetId);exists=!!p;targetUserId=p?p.authorId:null;}
    if(targetType==='message'){
      const m=state.messages.find(x=>x.id===targetId)||state.dms.flatMap(d=>d.messages||[]).find(x=>x.id===targetId);
      exists=!!m;targetUserId=m?m.authorId:null;
    }
    if(!exists) return send(res,404,{error:'العنصر غير موجود'});
    if(targetUserId===me.id) return send(res,400,{error:'ما تقدر تبلّغ عن نفسك'});
    let reportCommunityId=body.communityId?+body.communityId:null;
    if(targetType==='post'){const p=state.posts.find(x=>x.id===targetId);reportCommunityId=p?p.communityId:reportCommunityId;}
    if(targetType==='message'){const m=state.messages.find(x=>x.id===targetId);const r=m?state.rooms.find(x=>x.id===m.roomId):null;reportCommunityId=r?r.communityId:reportCommunityId;}
    const report={id:nextId('report'),reporterId:me.id,communityId:reportCommunityId,targetType,targetId,targetUserId,reason,status:'open',createdAt:now()};
    state.reports.push(report); save();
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
    if(!report.communityId||!isMod(me.id,report.communityId))return send(res,403,{error:'مراجعة البلاغات للقائد والمنسقين فقط'});
    report.status=['resolved','dismissed','open'].includes(body.status)?body.status:'resolved';
    report.resolvedBy=me.id;report.resolvedAt=now();report.resolution=clean(body.resolution,300);
    logAudit(report.communityId,me.id,'report-'+report.status,'report',report.id,report.resolution);
    save();return send(res,200,{report});
  }
  // store
  if(route==='store/daily'&&method==='POST'){
    if(needAuth())return;
    if(me.dailyClaim===dayStr()) return send(res,400,{error:'أخذت مكافأة اليوم، ارجع بكرة'});
    const added=isPlus(me)?100:50; me.dailyClaim=dayStr(); me.coins+=added; save(); return send(res,200,{coins:me.coins,added,plus:isPlus(me)});
  }
  if(route==='store/buy'&&method==='POST'){
    if(needAuth())return;
    const item=STORE.find(i=>i.id===body.itemId); if(!item) return send(res,404,{error:'العنصر غير موجود'});
    if(item.plus&&!isPlus(me)) return send(res,403,{error:'هذا العنصر حصري لعضوية Saudimino+'});
    if(!me.owned.includes(item.id)){
      if(me.coins<item.price) return send(res,400,{error:'عملاتك ما تكفي'});
      me.coins-=item.price; me.owned.push(item.id);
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
    me.coins-=PLUS_PLAN.price;
    me.plusUntil=Math.max(now(),+me.plusUntil||0)+PLUS_PLAN.days*864e5;
    ['frame-plus','bubble-plus'].forEach(id=>{if(!me.owned.includes(id))me.owned.push(id);});
    me.frame='frame-plus'; me.bubble='bubble-plus';
    save(); return send(res,200,{user:publicUser(me,me.id),plusPlan:PLUS_PLAN});
  }
  if(route==='games/reward'&&method==='POST'){
    if(needAuth())return;
    if(now()-(me.gameRewardAt||0)<60000) return send(res,400,{error:'انتظر شوي قبل مكافأة ثانية'});
    me.gameRewardAt=now(); me.coins+=5;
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
      icon:clean(body.icon,4)||'💬',ownerId:me.id,language:clean(body.language,30)||'Arabic',category:clean(body.category,30)||'عام',
      rules:clean(body.rules,1000),boosts:0,boostEvents:[],cover:isImg(body.cover)?body.cover:'',banner:isImg(body.banner)?body.banner:'',privacy:['public','approval','closed'].includes(body.privacy)?body.privacy:'public',archived:false,saudi:false,createdAt:now()};
    state.communities.push(c);
    state.memberships.push({userId:me.id,communityId:c.id,role:'leader',rep:0,checkins:[],status:'active',mutedUntil:0,warnings:0,notifyMuted:false,joinedAt:now()});
    ensureRooms(c); save();
    return send(res,201,{community:communityView(c,me.id)});
  }
  if(route==='checkin-all'&&method==='POST'){
    if(needAuth())return; let count=0;
    state.memberships.filter(m=>m.userId===me.id&&m.status!=='banned').forEach(m=>{
      const c=state.communities.find(x=>x.id===m.communityId);
      if(c&&!c.archived&&!(m.checkins||[]).includes(dayStr())){m.checkins.push(dayStr());awardRep(me.id,m.communityId,5,'checkin','checkin:'+dayStr());count++;}
    });
    me.coins+=count*10; save(); return send(res,200,{count,coins:me.coins});
  }
  const cm=route.match(/^communities\/(\d+)(\/(join|leave|posts|rooms|checkin|boost|update|role|online|leaderboard|achievements|member-profile|studio|moderation|moderate|transfer|join-request|notify-mute|announcement|archive|delete))?$/);
  if(cm){
    const c=state.communities.find(x=>x.id===+cm[1]); if(!c) return send(res,404,{error:'المجتمع غير موجود'});
    const sub=cm[3], myM=me?memberOf(me.id,c.id):null;
    if(!sub&&method==='GET'){
      return send(res,200,{community:communityView(c,me&&me.id),
        posts:state.posts.filter(p=>p.communityId===c.id&&(!p.hidden||(me&&(p.authorId===me.id||isMod(me.id,c.id))))&&(!me||!hasBlocked(me.id,p.authorId))).sort((a,b)=>(b.pinned-a.pinned)||(b.createdAt-a.createdAt)).map(p=>postView(p,me&&me.id)),
        rooms:state.rooms.filter(r=>r.communityId===c.id).map(r=>roomView(r,me&&me.id)),
        members:state.memberships.filter(m=>m.communityId===c.id&&m.status!=='banned').map(m=>memberView(m,me&&me.id)).filter(Boolean),
        live:state.live.filter(l=>l.communityId===c.id&&!l.ended).map(l=>liveView(l,me&&me.id))});
    }
    if(sub==='online'&&method==='GET'){
      const members=state.memberships.filter(m=>m.communityId===c.id&&m.status!=='banned').map(m=>memberView(m,me&&me.id)).filter(Boolean);
      const chattingIds=new Set(state.messages.filter(msg=>{const r=state.rooms.find(r=>r.id===msg.roomId);return r&&r.communityId===c.id&&now()-msg.createdAt<3600e3;}).map(m=>m.authorId));
      const liveIds=new Set(state.live.filter(l=>l.communityId===c.id&&!l.ended).flatMap(l=>l.participants.filter(p=>now()-p.lastSeen<90000).map(p=>p.userId)));
      return send(res,200,{online:members.filter(m=>m.online&&m.visibility!=='invisible'),
        chatting:members.filter(m=>chattingIds.has(m.id)),liveChatting:members.filter(m=>liveIds.has(m.id)),
        leaders:members.filter(m=>m.role==='leader'),curators:members.filter(m=>m.role==='curator'),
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
      const rep=myM.rep,level=levelOf(rep),next=REP_LEVELS[level]||REP_LEVELS[19];
      const postsCount=state.posts.filter(p=>p.authorId===me.id&&p.communityId===c.id).length;
      const followers=state.follows.filter(f=>f.toId===me.id).length, streak=streakOf(myM);
      const years=Math.floor((now()-myM.joinedAt)/(365*864e5));
      const badges=[
        {id:'level5',label:'Level 5',icon:'⭐',unlocked:level>=5},{id:'level10',label:'Level 10',icon:'⭐',unlocked:level>=10},
        {id:'level15',label:'Level 15',icon:'⭐',unlocked:level>=15},{id:'level20',label:'Level 20',icon:'⭐',unlocked:level>=20},
        {id:'posts10',label:'10 posts',icon:'📝',unlocked:postsCount>=10},{id:'posts100',label:'100 posts',icon:'📝',unlocked:postsCount>=100},
        {id:'posts500',label:'500 posts',icon:'📝',unlocked:postsCount>=500},
        {id:'fol10',label:'10 followers',icon:'👥',unlocked:followers>=10},{id:'fol100',label:'100 followers',icon:'👥',unlocked:followers>=100},
        {id:'fol1000',label:'1000 followers',icon:'👥',unlocked:followers>=1000},
        {id:'streak7',label:'7-day streak',icon:'🔥',unlocked:streak>=7},{id:'streak30',label:'30-day streak',icon:'🔥',unlocked:streak>=30},
        {id:'year1',label:'1 year(s) here',icon:'🎂',unlocked:years>=1},{id:'year2',label:'2 year(s) here',icon:'🎂',unlocked:years>=2},
        {id:'vip',label:'VIP',icon:'💎',unlocked:myM.role==='leader'||myM.role==='curator'}];
      return send(res,200,{rep,reputation:rep,level,nextRep:next,prevRep:REP_LEVELS[level-1]||0,checkins:myM.checkins||[],streak,badges,selected:myM.badges||[],
        stats:{minutes24:minutesIn(me,864e5,c.id),minutes7:minutesIn(me,7*864e5,c.id),minutesAll:(me.activityTotals||{})[c.id]||0,posts:postsCount},
        repRules:REP_RULES,ledger:state.repLedger.filter(e=>e.userId===me.id&&e.communityId===c.id).sort((a,b)=>b.createdAt-a.createdAt).slice(0,20)});
    }
    if(sub==='studio'&&method==='GET'){
      if(needAuth())return;
      if(!isLeader(me.id,c.id))return send(res,403,{error:'استوديو القائد للقائد فقط'});
      return send(res,200,{community:communityView(c,me.id),analytics:communityAnalytics(c),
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
      if(!isMod(me.id,c.id))return send(res,403,{error:'أدوات الإشراف للقائد والمنسقين فقط'});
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
            notify(c.ownerId,'join-request',me.name+' طلب الانضمام إلى '+c.name,'',c.id);}
          save();return send(res,202,{pending:true,request:req,community:communityView(c,me.id)});
        }
        const role=(!c.ownerId)?'leader':'member';
        if(role==='leader') c.ownerId=me.id;
        state.memberships.push({userId:me.id,communityId:c.id,role,rep:0,checkins:[],status:'active',mutedUntil:0,warnings:0,notifyMuted:false,joinedAt:now()});
        if(c.ownerId&&c.ownerId!==me.id) notify(c.ownerId,'join',me.name+' انضم إلى '+c.name,'',c.id);
      }
      save(); return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='leave'&&method==='POST'){
      if(c.ownerId===me.id) return send(res,400,{error:'القائد ما يقدر يغادر قبل نقل القيادة من استوديو القائد'});
      state.memberships=state.memberships.filter(m=>!(m.userId===me.id&&m.communityId===c.id)); save();
      return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='checkin'&&method==='POST'){
      if(!activeMember(me.id,c.id)) return send(res,403,{error:'انضم للمجتمع أولًا أو أنت محظور منه'});
      if(c.archived) return send(res,403,{error:'المجتمع مؤرشف'});
      if((myM.checkins||[]).includes(dayStr())) return send(res,400,{error:'سجلت حضورك اليوم خلاص'});
      myM.checkins.push(dayStr()); awardRep(me.id,c.id,5,'checkin','checkin:'+dayStr()); me.coins+=10; save();
      return send(res,200,{community:communityView(c,me.id),coins:me.coins,streak:streakOf(myM)});
    }
    if(sub==='boost'&&method==='POST'){
      if(!activeMember(me.id,c.id)) return send(res,403,{error:'انضم للمجتمع أولًا أو أنت محظور منه'});
      if(me.coins<50) return send(res,400,{error:'تحتاج 50 عملة للبوست'});
      me.coins-=50; c.boosts=(c.boosts||0)+1; c.boostEvents=[...(c.boostEvents||[]),now()].filter(t=>now()-t<30*864e5);
      awardRep(me.id,c.id,2,'boost','boost:'+dayStr()+':'+c.boosts);
      logAudit(c.id,me.id,'boost','community',c.id,''); save();
      return send(res,200,{community:communityView(c,me.id),coins:me.coins});
    }
    if(sub==='update'&&method==='POST'){
      if(!myM||myM.role!=='leader') return send(res,403,{error:'القائد فقط يقدر يعدّل المجتمع'});
      if(body.name!==undefined)c.name=clean(body.name,40)||c.name;
      if(body.tagline!==undefined)c.tagline=clean(body.tagline,80);
      if(body.description!==undefined)c.description=clean(body.description,2000);
      if(body.rules!==undefined)c.rules=clean(body.rules,1000);
      if(isColor(body.color))c.color=body.color;
      if(body.icon!==undefined)c.icon=clean(body.icon,4)||c.icon;
      if(body.category!==undefined)c.category=clean(body.category,30)||c.category;
      if(body.language!==undefined)c.language=clean(body.language,30)||c.language;
      if(body.privacy!==undefined&&['public','approval','closed'].includes(body.privacy))c.privacy=body.privacy;
      if(body.cover!==undefined&&isImg(body.cover))c.cover=body.cover;
      if(body.banner!==undefined&&isImg(body.banner))c.banner=body.banner;
      logAudit(c.id,me.id,'community-update','community',c.id,'تعديل هوية/إعدادات المجتمع');
      save(); return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='role'&&method==='POST'){
      if(!myM||myM.role!=='leader') return send(res,403,{error:'القائد فقط يعيّن الأدوار'});
      const target=memberOf(+body.userId,c.id); if(!target) return send(res,404,{error:'العضو غير موجود'});
      if(!['curator','member'].includes(body.role)) return send(res,400,{error:'دور غير صحيح'});
      if(target.role==='leader')return send(res,400,{error:'ما تقدر تغيّر دور القائد هنا، انقل القيادة أولًا'});
      target.role=body.role; notify(target.userId,'role',body.role==='curator'?'صرت منسقًا في '+c.name:'تغيّر دورك في '+c.name,'',c.id);
      logAudit(c.id,me.id,body.role==='curator'?'curator-add':'curator-remove','user',target.userId,clean(body.reason,300));
      save(); return send(res,200,{member:memberView(target,me.id)});
    }
    if(sub==='transfer'&&method==='POST'){
      if(!isLeader(me.id,c.id))return send(res,403,{error:'نقل القيادة للقائد فقط'});
      const target=memberOf(+body.userId,c.id);
      if(!target||target.status==='banned'||target.userId===me.id)return send(res,400,{error:'اختر عضوًا نشطًا آخر لنقل القيادة له'});
      if(clean(body.confirm,40)!==c.name)return send(res,400,{error:'اكتب اسم المجتمع للتأكيد'});
      myM.role='curator';target.role='leader';c.ownerId=target.userId;
      notify(target.userId,'role','صرت قائد مجتمع '+c.name,'',c.id);
      logAudit(c.id,me.id,'transfer-leadership','user',target.userId,clean(body.reason,300));
      save();return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='join-request'&&method==='POST'){
      if(!isLeader(me.id,c.id))return send(res,403,{error:'طلبات الانضمام للقائد فقط'});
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
      if(!isMod(me.id,c.id))return send(res,403,{error:'الإشراف للقائد والمنسقين فقط'});
      const action=clean(body.action,30),reason=clean(body.reason,300);
      const target=memberOf(+body.userId,c.id);
      if(!target)return send(res,404,{error:'العضو غير موجود'});
      if(target.userId===me.id)return send(res,400,{error:'ما تقدر تطبّق إجراءً على نفسك'});
      const leader=isLeader(me.id,c.id);
      if(['ban','unban'].includes(action)&&!leader)return send(res,403,{error:'الحظر وفك الحظر للقائد فقط'});
      if(target.role==='leader')return send(res,403,{error:'ما تقدر تطبّق إجراءً على القائد'});
      if(!leader&&target.role==='curator'&&action!=='warn')return send(res,403,{error:'المنسق لا يطبّق هذا الإجراء على منسق آخر'});
      if(['ban','kick','mute'].includes(action)&&reason.length<3)return send(res,400,{error:'اكتب سببًا واضحًا للإجراء'});
      if(action==='warn'){target.warnings=(target.warnings||0)+1;}
      else if(action==='mute'){
        const max=leader?30*24*60:24*60;
        const mins=Math.max(5,Math.min(max,+body.durationMinutes||60));
        target.mutedUntil=now()+mins*60000;
      }
      else if(action==='unmute'){target.mutedUntil=0;}
      else if(action==='ban'){target.status='banned';target.role='member';}
      else if(action==='unban'){target.status='active';target.mutedUntil=0;}
      else if(action==='kick'){
        state.memberships=state.memberships.filter(m=>!(m.userId===target.userId&&m.communityId===c.id));
      }
      else return send(res,400,{error:'إجراء غير معروف'});
      const labels={warn:'تحذير',mute:'كتم مؤقت',unmute:'فك كتم',ban:'حظر',unban:'فك حظر',kick:'طرد'};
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
      if(!isLeader(me.id,c.id))return send(res,403,{error:'الإعلانات الرسمية للقائد فقط'});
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
      if(!isLeader(me.id,c.id))return send(res,403,{error:'الأرشفة للقائد فقط'});
      if(clean(body.confirm,40)!==c.name)return send(res,400,{error:'اكتب اسم المجتمع للتأكيد'});
      c.archived=body.archived!==false;
      logAudit(c.id,me.id,c.archived?'archive':'unarchive','community',c.id,clean(body.reason,300));
      save();return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='delete'&&method==='POST'){
      if(!isLeader(me.id,c.id))return send(res,403,{error:'حذف المجتمع للقائد فقط'});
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
    if(sub==='member-profile'&&method==='POST'){
      if(!activeMember(me.id,c.id)) return send(res,403,{error:'انضم للمجتمع أولًا أو أنت محظور منه'});
      if(body.localName!==undefined)myM.localName=clean(body.localName,40);
      if(body.bio!==undefined)myM.bio=clean(body.bio,500);
      if(body.title!==undefined)myM.title=clean(body.title,60);
      if(body.note!==undefined)myM.note={text:clean(body.note.text,60),color:isColor(body.note.color)?body.note.color:'#ffffff'};
      if(body.bg!==undefined&&(isImg(body.bg)||isColor(body.bg)))myM.bg=body.bg;
      if(isColor(body.accent))myM.accent=body.accent;
      if(body.frame!==undefined){const f=clean(body.frame,40);if(f===''||me.owned.includes(f))myM.frame=f;}
      if(body.badges!==undefined&&Array.isArray(body.badges))myM.badges=body.badges.slice(0,3).map(x=>clean(x,40));
      if(body.tint!==undefined)myM.tint=!!body.tint;
      // avatar/name changes from profile only
      if(body.avatar!==undefined&&isImg(body.avatar))me.avatar=body.avatar;
      if(body.name!==undefined)me.name=clean(body.name,40)||me.name;
      save(); return send(res,200,{member:memberView(myM,me.id),user:publicUser(me,me.id)});
    }
    if(sub==='posts'&&method==='POST'){
      if(!activeMember(me.id,c.id,true)) return send(res,403,{error:isMuted(myM)?'أنت مكتوم مؤقتًا في هذا المجتمع':'انضم للمجتمع أولًا أو أنت محظور منه'});
      if(c.archived) return send(res,403,{error:'المجتمع مؤرشف'});
      const type=['blog','poll','quiz','wiki'].includes(body.type)?body.type:'blog';
      const title=clean(body.title,120),text=clean(body.body,4000);
      const options=Array.isArray(body.options)?body.options.map(o=>clean(o,80)).filter(Boolean).slice(0,6):[];
      if(!title&&!text) return send(res,400,{error:'اكتب شيئًا'});
      if((type==='poll'||type==='quiz')&&options.length<2) return send(res,400,{error:'أضف خيارين على الأقل'});
      const p={id:nextId('post'),communityId:c.id,authorId:me.id,type,title,body:text,options,
        correct:type==='quiz'?Math.max(0,Math.min(options.length-1,+body.correct||0)):-1,votes:[],pinned:false,
        image:isImg(body.image)?body.image:'',featured:false,hidden:false,createdAt:now()};
      state.posts.push(p); awardRep(me.id,c.id,(title+text).length>=20?10:3,'post','post:'+p.id); save();
      return send(res,201,{post:postView(p,me.id)});
    }
    if(sub==='rooms'&&method==='POST'){
      if(!activeMember(me.id,c.id,true)) return send(res,403,{error:'انضم للمجتمع أولًا أو أنت مكتوم/محظور'});
      if(c.archived) return send(res,403,{error:'المجتمع مؤرشف'});
      const name=clean(body.name,40); if(!name) return send(res,400,{error:'اسم الغرفة مطلوب'});
      const room={id:nextId('room'),communityId:c.id,name,description:clean(body.description,160),longDescription:clean(body.longDescription||body.description,4000),announcement:'',rules:clean(body.rules,4000),kind:'chat',cover:'',banner:'',hostId:me.id,creatorId:me.id,archived:false,createdAt:now()};
      logAudit(c.id,me.id,'room-create','room',room.id,name);
      state.rooms.push(room); save(); return send(res,201,{room:roomView(room,me.id)});
    }
  }

  const pm=route.match(/^posts\/(\d+)\/(like|comments|vote|pin|delete|feature|hide)$/);
  if(pm&&method==='POST'){
    if(needAuth())return;
    const p=state.posts.find(x=>x.id===+pm[1]); if(!p) return send(res,404,{error:'المنشور غير موجود'});
    const m=memberOf(me.id,p.communityId);
    if(p.hidden&&p.authorId!==me.id&&!isMod(me.id,p.communityId))return send(res,404,{error:'المنشور غير موجود'});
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
      const choice=+body.choice;
      if(!(choice>=0&&choice<(p.options||[]).length)) return send(res,400,{error:'خيار غير صحيح'});
      const existing=(p.votes||[]).find(v=>v.userId===me.id);
      if(p.type==='quiz'&&existing) return send(res,400,{error:'جاوبت على هذا الاختبار خلاص'});
      const points=p.type==='quiz'?(choice===p.correct?100:10):0;
      if(existing){existing.choice=choice;existing.points=points;}
      else p.votes.push({userId:me.id,choice,points,createdAt:now()});
      if(p.type==='quiz') awardRep(me.id,p.communityId,choice===p.correct?5:1,'quiz','quiz:'+p.id);
      else if(p.type==='poll') awardRep(me.id,p.communityId,1,'poll','poll:'+p.id);
      save(); return send(res,200,{post:postView(p,me.id),correct:p.type==='quiz'?p.correct:undefined});
    }
    if(pm[2]==='pin'){
      if(!isMod(me.id,p.communityId)) return send(res,403,{error:'القائد والمنسق فقط يثبّتون'});
      p.pinned=!p.pinned;logAudit(p.communityId,me.id,p.pinned?'post-pin':'post-unpin','post',p.id,clean(body.reason,300));
      save(); return send(res,200,{post:postView(p,me.id)});
    }
    if(pm[2]==='feature'){
      if(!isMod(me.id,p.communityId)) return send(res,403,{error:'تمييز المنشورات للقائد والمنسقين فقط'});
      p.featured=!p.featured;logAudit(p.communityId,me.id,p.featured?'post-feature':'post-unfeature','post',p.id,clean(body.reason,300));
      save(); return send(res,200,{post:postView(p,me.id)});
    }
    if(pm[2]==='hide'){
      if(!isMod(me.id,p.communityId)) return send(res,403,{error:'إخفاء المحتوى للقائد والمنسقين فقط'});
      p.hidden=!p.hidden;p.hideReason=p.hidden?clean(body.reason,300):'';
      if(p.authorId!==me.id)notify(p.authorId,'moderation',(p.hidden?'أُخفي منشورك':'أُعيد إظهار منشورك')+' في المجتمع'+(p.hideReason?' — '+p.hideReason:''),'',p.communityId);
      logAudit(p.communityId,me.id,p.hidden?'post-hide':'post-unhide','post',p.id,p.hideReason);
      save(); return send(res,200,{post:postView(p,me.id)});
    }
    if(pm[2]==='delete'){
      if(p.authorId!==me.id&&!isMod(me.id,p.communityId)) return send(res,403,{error:'ما تقدر تحذف هذا المنشور'});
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
    if(msg.authorId!==me.id&&!(room&&isMod(me.id,room.communityId)))return send(res,403,{error:'ما تقدر تحذف هذه الرسالة'});
    msg.hidden=true;reverseRep('chat:'+msg.id);
    if(room&&msg.authorId!==me.id)logAudit(room.communityId,me.id,'message-delete','message',msg.id,clean(body.reason,300));
    save();return send(res,200,{ok:true});
  }
  const rm=route.match(/^rooms\/(\d+)(\/(messages|update|delete|info|settings|search|favorites|clear|transfer-host))?$/);
  if(rm){
    const room=state.rooms.find(x=>x.id===+rm[1]); if(!room) return send(res,404,{error:'الغرفة غير موجودة'});
    const sub=rm[3];
    if(method==='GET'&&!sub) return send(res,200,{room:roomView(room,me&&me.id),
      community:communityView(state.communities.find(c=>c.id===room.communityId),me&&me.id),
      messages:visibleRoomMessages(room,me&&me.id).slice(-150).map(m=>msgView(m,me&&me.id))});
    if(sub==='info'&&method==='GET'){
      if(needAuth())return;
      if(!activeMember(me.id,room.communityId))return send(res,403,{error:'انضم للمجتمع أولًا'});
      const members=state.memberships.filter(m=>m.communityId===room.communityId&&m.status!=='banned')
        .map(m=>memberView(m,me.id)).filter(Boolean)
        .sort((a,b)=>(b.id===room.hostId)-(a.id===room.hostId)||(b.online-a.online)||(b.rep-a.rep));
      return send(res,200,{room:roomView(room,me.id),
        community:communityView(state.communities.find(c=>c.id===room.communityId),me.id),members,
        supportRoomId:(state.rooms.find(r=>r.communityId===room.communityId&&r.kind==='support')||{}).id||null});
    }
    if(needAuth())return;
    if(sub==='settings'&&method==='POST'){
      if(!activeMember(me.id,room.communityId))return send(res,403,{error:'انضم للمجتمع أولًا'});
      const pref=roomPref(me.id,room.id,true);
      if(body.notify!==undefined){
        if(!['all','mentions','mute'].includes(body.notify))return send(res,400,{error:'خيار إشعارات غير صحيح'});
        pref.notify=body.notify;
      }
      if(body.pinned!==undefined)pref.pinned=!!body.pinned;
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
        if(!canEditRoom(me.id,room))return send(res,403,{error:'مسح الشات للجميع للهوست أو قائد المجتمع فقط'});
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
      if(!canEditRoom(me.id,room))return send(res,403,{error:'نقل هوست الغرفة للهوست الحالي أو قائد المجتمع فقط'});
      const target=activeMember(+body.userId,room.communityId);
      if(!target)return send(res,404,{error:'العضو غير موجود أو محظور'});
      const oldHost=room.hostId;
      room.hostId=target.userId;
      logAudit(room.communityId,me.id,'room-transfer-host','room',room.id,`من ${oldHost||'—'} إلى ${target.userId}`);
      notify(target.userId,'room-host','صرت هوست غرفة '+room.name,'room:'+room.id,room.communityId);
      save();return send(res,200,{room:roomView(room,me.id)});
    }
    if(sub==='update'&&method==='POST'){
      const identityFields=['name','description','longDescription','banner','cover','archived'];
      const touchesIdentity=identityFields.some(k=>body[k]!==undefined);
      if(touchesIdentity&&!canEditRoom(me.id,room))
        return send(res,403,{error:'تعديل هوية الغرفة وبانرها ووصفها للهوست أو قائد المجتمع فقط'});
      if(!touchesIdentity&&!canModRoom(me.id,room))
        return send(res,403,{error:'تعديل إعلان وقوانين الغرفة للهوست والقائد والمنسقين فقط'});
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
      if(body.archived!==undefined){
        if(!isLeader(me.id,room.communityId))return send(res,403,{error:'أرشفة الغرفة لقائد المجتمع فقط'});
        room.archived=!!body.archived;
      }
      logAudit(room.communityId,me.id,'room-update','room',room.id,room.name);
      save();return send(res,200,{room:roomView(room,me.id)});
    }
    if(sub==='delete'&&method==='POST'){
      if(!isLeader(me.id,room.communityId))return send(res,403,{error:'حذف الغرفة لقائد المجتمع فقط'});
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
      const parsed=parseMessage(body); if(parsed.error) return send(res,400,{error:parsed.error});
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
  if(route==='my-chats'&&method==='GET'){
    if(needAuth())return;
    const mine=state.memberships.filter(m=>m.userId===me.id).map(m=>m.communityId);
    const dms=state.dms.filter(d=>d.userIds.includes(me.id)&&!eitherBlocked(me.id,d.userIds.find(id=>id!==me.id))).map(d=>dmView(d,me.id));
    return send(res,200,{rooms:state.rooms.filter(r=>mine.includes(r.communityId)&&!r.archived).map(r=>roomView(r,me.id)).sort((a,b)=>(b.pinned-a.pinned)||((b.lastMessage?b.lastMessage.createdAt:0)-(a.lastMessage?a.lastMessage.createdAt:0))),dms,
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
      const parsed=parseMessage(body); if(parsed.error) return send(res,400,{error:parsed.error});
      const quote=body.quoteId?conv.messages.find(x=>x.id===+body.quoteId):null;
      const msg={id:nextId('message'),authorId:me.id,...parsed,quoteId:quote?quote.id:null,read:false,createdAt:now()};
      conv.messages.push(msg); notify(other.id,'dm',me.name+' أرسل لك رسالة خاصة'); save();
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
    const cid=body.communityId?+body.communityId:null;
    if(cid&&!activeMember(me.id,cid,true)) return send(res,403,{error:'انضم للمجتمع أولًا أو أنت مكتوم/محظور'});
    const comm=cid?state.communities.find(c=>c.id===cid):null;
    if(comm&&comm.archived)return send(res,403,{error:'المجتمع مؤرشف'});
    const s={id:nextId('live'),communityId:cid,hostId:me.id,type:['voice','screen','video'].includes(body.type)?body.type:'voice',
      title:clean(body.title,80)||(body.type==='screen'?'غرفة مشاهدة':body.type==='video'?'بث فيديو / مشاركة شاشة':'غرفة صوتية'),videoUrl:clean(body.videoUrl,500),
      videoState:{playing:false,position:0,updatedAt:now()},ended:false,createdAt:now(),
      participants:[{userId:me.id,role:'speaker',muted:false,hand:false,lastSeen:now()}],messages:[],signals:[]};
    state.live.push(s); if(cid)awardRep(me.id,cid,5,'live','live:'+s.id); save(); return send(res,201,{live:liveView(s,me.id)});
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
      if(s.communityId&&!activeMember(me.id,s.communityId))return send(res,403,{error:'لازم تكون عضوًا نشطًا في المجتمع'});
      if(!part){part={userId:me.id,role:s.hostId===me.id?'speaker':'listener',muted:true,hand:false,lastSeen:now()};s.participants.push(part);
        if(s.communityId)awardRep(me.id,s.communityId,5,'live','live:'+s.id);}
      part.lastSeen=now();
    }
    if(sub==='leave'){ s.participants=s.participants.filter(p=>p.userId!==me.id); if(s.hostId===me.id)s.ended=true; }
    if(sub==='presence'&&part){part.muted=!!body.muted;part.hand=!!body.hand;part.lastSeen=now();}
    if(sub==='role'){ if(s.hostId!==me.id)return send(res,403,{error:'المضيف فقط'}); const t=s.participants.find(p=>p.userId===+body.userId); if(t)t.role=body.role==='speaker'?'speaker':'listener'; }
    if(sub==='message'){
      if(s.communityId&&!activeMember(me.id,s.communityId,true))return send(res,403,{error:'أنت مكتوم أو محظور في هذا المجتمع'});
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
  return {id:s.id,communityId:s.communityId,hostId:s.hostId,type:s.type,title:s.title,videoUrl:s.videoUrl,videoState:s.videoState,
    ended:s.ended,createdAt:s.createdAt,host:publicUser(userById(s.hostId),meId),
    participants:s.participants.filter(p=>now()-p.lastSeen<120000).map(p=>({...p,user:publicUser(userById(p.userId),meId)})),
    messages:s.messages.slice(-100).map(m=>({...m,author:publicUser(userById(m.authorId),meId)}))};
}

// ---------- static ----------
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'};
function serveStatic(req,res,url){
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
