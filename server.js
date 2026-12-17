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
];

function emptyState(){
  return { seq:{user:0,community:0,post:0,comment:0,room:0,message:0,dm:0,live:0,notif:0,wall:0},
    users:[],sessions:[],communities:[],memberships:[],posts:[],likes:[],comments:[],rooms:[],messages:[],
    dms:[],live:[],notifications:[],follows:[],wall:[],favorites:[] };
}
let state = emptyState(), pool = null, saveTimer = null;
const now = () => Date.now();
const dayStr = (t=now()) => new Date(t).toISOString().slice(0,10);

function normalize(){
  const e = emptyState();
  for(const k of Object.keys(e)) if(state[k]==null) state[k]=e[k];
  for(const k of Object.keys(e.seq)) state.seq[k]=Math.max(state.seq[k]||0, ...((state[{user:'users',community:'communities',post:'posts',comment:'comments',room:'rooms',message:'messages',dm:'dms',live:'live',notif:'notifications',wall:'wall'}[k]]||[]).map(x=>x.id||0)), 0);
  state.users.forEach(u=>Object.assign(u,{username:u.username||('@user'+u.id),avatar:u.avatar||'',cover:u.cover||'',note:u.note||{text:'',color:'#ffffff'},frame:u.frame||'',nameStyle:u.nameStyle||'',coins:u.coins??100,owned:u.owned||[],title:u.title||'',music:u.music||'',visibility:u.visibility||'visible',lastSeen:u.lastSeen||u.createdAt||now(),activity:u.activity||[],dailyClaim:u.dailyClaim||'',badges:u.badges||[],gallery:u.gallery||[],accent:u.accent||u.color||'#7c5cff',bg:u.bg||'',tint:!!u.tint,lastActivityAt:u.lastActivityAt||0,gameRewardAt:u.gameRewardAt||0}));
  state.communities.forEach(c=>Object.assign(c,{slug:c.slug||('community-'+c.id),language:c.language||'Arabic',category:c.category||'عام',rules:c.rules||'',boosts:c.boosts||0,saudi:!!c.saudi||c.name==='السعودية'}));
  state.memberships.forEach(m=>Object.assign(m,{rep:m.rep||0,checkins:m.checkins||[],localName:m.localName||'',bio:m.bio||'',title:m.title||'',note:m.note||null,bg:m.bg||'',accent:m.accent||'',frame:m.frame||'',badges:m.badges||[],tint:!!m.tint,joinedAt:m.joinedAt||now()}));
  state.posts.forEach(p=>Object.assign(p,{type:p.type||'blog',options:p.options||[],correct:p.correct??-1,votes:p.votes||[],pinned:!!p.pinned,image:p.image||''}));
  state.messages.forEach(m=>{ if(m.quoteId===undefined)m.quoteId=null; });
  state.rooms.forEach(r=>Object.assign(r,{cover:r.cover||'',kind:r.kind||'chat'}));
}
function ensureRooms(c){
  const want=[['الدردشة الرسمية','الدردشة الرئيسية للمجتمع','chat'],['الإعلانات الإدارية','إعلانات إدارة المجتمع','admin'],['الدعم الفني','تواصل مع إدارة المجتمع','support']];
  for(const [name,description,kind] of want)
    if(!state.rooms.some(r=>r.communityId===c.id&&r.kind===kind))
      state.rooms.push({id:++state.seq.room,communityId:c.id,name,description,kind,cover:'',createdAt:now()});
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
function publicUser(u,meId){
  if(!u) return null;
  return {id:u.id,name:u.name,username:u.username,email:meId===u.id?u.email:undefined,bio:u.bio||'',color:u.color,accent:u.accent,avatar:u.avatar,cover:u.cover,bg:u.bg,note:u.note,frame:u.frame,nameStyle:u.nameStyle,title:u.title,music:u.music,visibility:u.visibility,coins:meId===u.id?u.coins:undefined,owned:meId===u.id?u.owned:undefined,badges:u.badges,gallery:u.gallery,tint:u.tint,createdAt:u.createdAt,lastSeen:u.lastSeen,online:now()-(u.lastSeen||0)<90000,
    followers:state.follows.filter(f=>f.toId===u.id).length,following:state.follows.filter(f=>f.fromId===u.id).length,
    isFollowing:meId?state.follows.some(f=>f.fromId===meId&&f.toId===u.id):false};
}
function memberView(m,meId){
  const u=userById(m.userId); if(!u) return null;
  return {...publicUser(u,meId),role:m.role,rep:m.rep,level:levelOf(m.rep),streak:streakOf(m),joinedAt:m.joinedAt,
    localName:m.localName,bioLocal:m.bio,titleLocal:m.title,noteLocal:m.note,bgLocal:m.bg,accentLocal:m.accent,frameLocal:m.frame,badgesLocal:m.badges,tintLocal:m.tint,
    checkedToday:(m.checkins||[]).includes(dayStr()),checkins:m.checkins||[]};
}
function communityView(c,meId){
  const m=meId?memberOf(meId,c.id):null;
  const members=state.memberships.filter(x=>x.communityId===c.id);
  const recent=state.posts.filter(p=>p.communityId===c.id&&now()-p.createdAt<7*864e5).length
    +state.messages.filter(msg=>{const r=state.rooms.find(r=>r.id===msg.roomId);return r&&r.communityId===c.id&&now()-msg.createdAt<7*864e5;}).length;
  return {...c,members:members.length,joined:!!m,role:m?m.role:null,activity:Math.min(7,Math.ceil(recent/3)+(members.length>1?1:0)),
    online:members.filter(x=>{const u=userById(x.userId);return u&&now()-u.lastSeen<90000;}).length,
    myCheckin:m?(m.checkins||[]).includes(dayStr()):false,myStreak:m?streakOf(m):0,myRep:m?m.rep:0,myLevel:m?levelOf(m.rep):1};
}
function postView(p,meId){
  const a=userById(p.authorId), m=a?memberOf(a.id,p.communityId):null;
  const counts=(p.options||[]).map((o,i)=>({text:o,votes:(p.votes||[]).filter(v=>v.choice===i).length}));
  const myVote=meId?(p.votes||[]).find(v=>v.userId===meId):null;
  return {...p,correct:undefined,options:counts,myChoice:myVote?myVote.choice:-1,myPoints:myVote?myVote.points||0:0,
    author:a?publicUser(a,meId):null,authorLevel:m?levelOf(m.rep):1,authorRole:m?m.role:null,
    likes:state.likes.filter(l=>l.postId===p.id).length,liked:meId?state.likes.some(l=>l.postId===p.id&&l.userId===meId):false,
    comments:state.comments.filter(cm=>cm.postId===p.id).map(cm=>({...cm,author:publicUser(userById(cm.authorId),meId)}))};
}
function roomView(r,meId){
  const msgs=state.messages.filter(m=>m.roomId===r.id);
  const last=msgs[msgs.length-1];
  return {...r,communityName:(state.communities.find(c=>c.id===r.communityId)||{}).name||'',
    messagesCount:msgs.length,lastMessage:last?{body:last.body,createdAt:last.createdAt,authorId:last.authorId}:null,
    active:!!last&&now()-last.createdAt<3600e3};
}
function msgView(m,meId){
  const q=m.quoteId?state.messages.find(x=>x.id===m.quoteId):null;
  return {...m,author:publicUser(userById(m.authorId),meId),
    quote:q?{id:q.id,body:q.body,authorName:(userById(q.authorId)||{}).name||'عضو'}:null};
}
function notify(toId,type,text,link){
  if(!toId) return;
  state.notifications.push({id:nextId('notif'),toId,type,text,link:link||'',read:false,createdAt:now()});
}
function awardRep(uid,cid,pts){
  const m=memberOf(uid,cid); if(m) m.rep=Math.max(0,(m.rep||0)+pts);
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
  const t=now(); me.lastSeen=t;
  if(t-(me.lastActivityAt||0)>=50000){
    me.lastActivityAt=t;
    me.activity.push({t,minutes:1,communityId:communityId||null});
    me.activity=me.activity.filter(a=>t-a.t<8*864e5).slice(-3000);
    if(communityId) awardRep(me.id,communityId,1);
  }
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
      bio:'',color:'#7c5cff',accent:'#7c5cff',avatar:'',cover:'',bg:'',note:{text:'',color:'#ffffff'},frame:'',nameStyle:'',coins:100,owned:[],title:'',music:'',visibility:'visible',
      badges:[],gallery:[],tint:false,activity:[],dailyClaim:'',lastSeen:now(),lastActivityAt:0,createdAt:now()};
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
  if(route==='heartbeat'&&method==='POST'){ if(needAuth())return; touch(me,body.communityId||null); save(); return send(res,200,{ok:true,coins:me.coins}); }
  if(route==='bootstrap'&&method==='GET'){
    const comms=state.communities.map(c=>communityView(c,me&&me.id)).sort((a,b)=>(b.boosts-a.boosts)||(b.members-a.members));
    const feed=state.posts.slice().sort((a,b)=>(b.pinned-a.pinned)||(b.createdAt-a.createdAt)).slice(0,50).map(p=>postView(p,me&&me.id));
    const highlights=state.users.slice().sort((a,b)=>b.lastSeen-a.lastSeen).slice(0,12).map(u=>publicUser(u,me&&me.id));
    return send(res,200,{user:publicUser(me,me&&me.id),communities:comms,feed,featured:feed.slice().sort((a,b)=>b.likes-a.likes).slice(0,5),
      highlights,store:STORE,
      notifications:me?state.notifications.filter(n=>n.toId===me.id).sort((a,b)=>b.createdAt-a.createdAt).slice(0,50):[],
      unread:me?state.notifications.filter(n=>n.toId===me.id&&!n.read).length:0});
  }
  if(route==='notifications/read'&&method==='POST'){ if(needAuth())return; state.notifications.forEach(n=>{if(n.toId===me.id)n.read=true;}); save(); return send(res,200,{ok:true}); }
  if(route==='search'&&method==='GET'){
    const q=clean(url.searchParams.get('q'),60).toLowerCase();
    return send(res,200,{communities:state.communities.filter(c=>(c.name+c.tagline).toLowerCase().includes(q)).map(c=>communityView(c,me&&me.id)),
      users:state.users.filter(u=>(u.name+u.username).toLowerCase().includes(q)).slice(0,20).map(u=>publicUser(u,me&&me.id)),
      posts:state.posts.filter(p=>(p.title+p.body).toLowerCase().includes(q)).slice(0,20).map(p=>postView(p,me&&me.id))});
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
  const um=route.match(/^users\/(\d+)(\/(follow|wall))?$/);
  if(um){
    const u=userById(+um[1]); if(!u) return send(res,404,{error:'المستخدم غير موجود'});
    if(!um[3]&&method==='GET'){
      const memberships=state.memberships.filter(m=>m.userId===u.id).map(m=>({...memberView(m,me&&me.id),community:communityView(state.communities.find(c=>c.id===m.communityId),me&&me.id)}));
      return send(res,200,{user:publicUser(u,me&&me.id),memberships,
        posts:state.posts.filter(p=>p.authorId===u.id).sort((a,b)=>b.createdAt-a.createdAt).map(p=>postView(p,me&&me.id)),
        wall:state.wall.filter(w=>w.toId===u.id).sort((a,b)=>b.createdAt-a.createdAt).map(w=>({...w,author:publicUser(userById(w.fromId),me&&me.id)}))});
    }
    if(needAuth())return;
    if(um[3]==='follow'&&method==='POST'){
      const i=state.follows.findIndex(f=>f.fromId===me.id&&f.toId===u.id);
      if(i>=0) state.follows.splice(i,1); else {state.follows.push({fromId:me.id,toId:u.id,createdAt:now()}); notify(u.id,'follow',me.name+' بدأ بمتابعتك');}
      save(); return send(res,200,{user:publicUser(u,me.id)});
    }
    if(um[3]==='wall'&&method==='POST'){
      const text=clean(body.body,500); if(!text) return send(res,400,{error:'اكتب شيئًا'});
      state.wall.push({id:nextId('wall'),fromId:me.id,toId:u.id,body:text,createdAt:now()});
      notify(u.id,'wall',me.name+' كتب على حائطك'); save(); return send(res,201,{ok:true});
    }
  }
  // store
  if(route==='store/daily'&&method==='POST'){
    if(needAuth())return;
    if(me.dailyClaim===dayStr()) return send(res,400,{error:'أخذت مكافأة اليوم، ارجع بكرة'});
    me.dailyClaim=dayStr(); me.coins+=50; save(); return send(res,200,{coins:me.coins,added:50});
  }
  if(route==='store/buy'&&method==='POST'){
    if(needAuth())return;
    const item=STORE.find(i=>i.id===body.itemId); if(!item) return send(res,404,{error:'العنصر غير موجود'});
    if(!me.owned.includes(item.id)){
      if(me.coins<item.price) return send(res,400,{error:'عملاتك ما تكفي'});
      me.coins-=item.price; me.owned.push(item.id);
    }
    if(item.kind==='frame') me.frame=item.id; else me.nameStyle=item.id;
    save(); return send(res,200,{user:publicUser(me,me.id)});
  }
  if(route==='store/equip'&&method==='POST'){
    if(needAuth())return;
    const item=STORE.find(i=>i.id===body.itemId);
    if(body.itemId==='' ){ if(body.kind==='frame')me.frame=''; else me.nameStyle=''; }
    else if(item&&me.owned.includes(item.id)){ if(item.kind==='frame')me.frame=item.id; else me.nameStyle=item.id; }
    else return send(res,400,{error:'ما تملك هذا العنصر'});
    save(); return send(res,200,{user:publicUser(me,me.id)});
  }
  if(route==='games/reward'&&method==='POST'){
    if(needAuth())return;
    if(now()-(me.gameRewardAt||0)<60000) return send(res,400,{error:'انتظر شوي قبل مكافأة ثانية'});
    me.gameRewardAt=now(); me.coins+=5; save(); return send(res,200,{coins:me.coins});
  }

  // communities
  if(route==='communities'&&method==='GET') return send(res,200,{communities:state.communities.map(c=>communityView(c,me&&me.id))});
  if(route==='communities'&&method==='POST'){
    if(needAuth())return;
    const name=clean(body.name,40); if(name.length<2) return send(res,400,{error:'اسم المجتمع قصير'});
    const c={id:nextId('community'),name,slug:clean(body.slug,40).toLowerCase().replace(/[^a-z0-9-]/g,'-')||('community-'+Date.now()),
      tagline:clean(body.tagline,80),description:clean(body.description,2000),color:isColor(body.color)?body.color:'#5b1220',
      icon:clean(body.icon,4)||'💬',ownerId:me.id,language:clean(body.language,30)||'Arabic',category:clean(body.category,30)||'عام',
      rules:clean(body.rules,1000),boosts:0,saudi:false,createdAt:now()};
    state.communities.push(c);
    state.memberships.push({userId:me.id,communityId:c.id,role:'leader',rep:0,checkins:[],joinedAt:now()});
    ensureRooms(c); save();
    return send(res,201,{community:communityView(c,me.id)});
  }
  if(route==='checkin-all'&&method==='POST'){
    if(needAuth())return; let count=0;
    state.memberships.filter(m=>m.userId===me.id).forEach(m=>{
      if(!(m.checkins||[]).includes(dayStr())){m.checkins.push(dayStr());m.rep+=5;count++;}
    });
    me.coins+=count*10; save(); return send(res,200,{count,coins:me.coins});
  }
  const cm=route.match(/^communities\/(\d+)(\/(join|leave|posts|rooms|checkin|boost|update|role|online|leaderboard|achievements|member-profile))?$/);
  if(cm){
    const c=state.communities.find(x=>x.id===+cm[1]); if(!c) return send(res,404,{error:'المجتمع غير موجود'});
    const sub=cm[3], myM=me?memberOf(me.id,c.id):null;
    if(!sub&&method==='GET'){
      return send(res,200,{community:communityView(c,me&&me.id),
        posts:state.posts.filter(p=>p.communityId===c.id).sort((a,b)=>(b.pinned-a.pinned)||(b.createdAt-a.createdAt)).map(p=>postView(p,me&&me.id)),
        rooms:state.rooms.filter(r=>r.communityId===c.id).map(r=>roomView(r,me&&me.id)),
        members:state.memberships.filter(m=>m.communityId===c.id).map(m=>memberView(m,me&&me.id)).filter(Boolean),
        live:state.live.filter(l=>l.communityId===c.id&&!l.ended).map(l=>liveView(l,me&&me.id))});
    }
    if(sub==='online'&&method==='GET'){
      const members=state.memberships.filter(m=>m.communityId===c.id).map(m=>memberView(m,me&&me.id)).filter(Boolean);
      const chattingIds=new Set(state.messages.filter(msg=>{const r=state.rooms.find(r=>r.id===msg.roomId);return r&&r.communityId===c.id&&now()-msg.createdAt<3600e3;}).map(m=>m.authorId));
      const liveIds=new Set(state.live.filter(l=>l.communityId===c.id&&!l.ended).flatMap(l=>l.participants.filter(p=>now()-p.lastSeen<90000).map(p=>p.userId)));
      return send(res,200,{online:members.filter(m=>m.online&&m.visibility!=='invisible'),
        chatting:members.filter(m=>chattingIds.has(m.id)),liveChatting:members.filter(m=>liveIds.has(m.id)),
        leaders:members.filter(m=>m.role==='leader'),curators:members.filter(m=>m.role==='curator'),
        recent:members.slice().sort((a,b)=>b.joinedAt-a.joinedAt).slice(0,20),all:members});
    }
    if(sub==='leaderboard'&&method==='GET'){
      const rows=state.memberships.filter(m=>m.communityId===c.id).map(m=>{
        const u=userById(m.userId),q=quizPoints(m.userId,c.id);
        return {...memberView(m,me&&me.id),minutes24:minutesIn(u,864e5,c.id),minutes7:minutesIn(u,7*864e5,c.id),quizPoints:q.points,quizCount:q.count};
      }).filter(r=>r.name);
      return send(res,200,{rows});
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
      return send(res,200,{rep,level,nextRep:next,prevRep:REP_LEVELS[level-1]||0,checkins:myM.checkins||[],streak,badges,selected:myM.badges||[],
        stats:{minutes24:minutesIn(me,864e5,c.id),minutes7:minutesIn(me,7*864e5,c.id),posts:postsCount}});
    }
    if(needAuth())return;
    if(sub==='join'&&method==='POST'){
      if(!myM){
        const role=(!c.ownerId)?'leader':'member';
        if(role==='leader') c.ownerId=me.id;
        state.memberships.push({userId:me.id,communityId:c.id,role,rep:0,checkins:[],joinedAt:now()});
        if(c.ownerId&&c.ownerId!==me.id) notify(c.ownerId,'join',me.name+' انضم إلى '+c.name);
      }
      save(); return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='leave'&&method==='POST'){
      if(c.ownerId===me.id) return send(res,400,{error:'القائد ما يقدر يغادر مجتمعه'});
      state.memberships=state.memberships.filter(m=>!(m.userId===me.id&&m.communityId===c.id)); save();
      return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='checkin'&&method==='POST'){
      if(!myM) return send(res,403,{error:'انضم للمجتمع أولًا'});
      if((myM.checkins||[]).includes(dayStr())) return send(res,400,{error:'سجلت حضورك اليوم خلاص'});
      myM.checkins.push(dayStr()); myM.rep+=5; me.coins+=10; save();
      return send(res,200,{community:communityView(c,me.id),coins:me.coins,streak:streakOf(myM)});
    }
    if(sub==='boost'&&method==='POST'){
      if(!myM) return send(res,403,{error:'انضم للمجتمع أولًا'});
      if(me.coins<50) return send(res,400,{error:'تحتاج 50 عملة للبوست'});
      me.coins-=50; c.boosts=(c.boosts||0)+1; save();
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
      save(); return send(res,200,{community:communityView(c,me.id)});
    }
    if(sub==='role'&&method==='POST'){
      if(!myM||myM.role!=='leader') return send(res,403,{error:'القائد فقط يعيّن الأدوار'});
      const target=memberOf(+body.userId,c.id); if(!target) return send(res,404,{error:'العضو غير موجود'});
      if(!['curator','member'].includes(body.role)) return send(res,400,{error:'دور غير صحيح'});
      target.role=body.role; notify(target.userId,'role',body.role==='curator'?'صرت منسقًا في '+c.name:'تغيّر دورك في '+c.name);
      save(); return send(res,200,{member:memberView(target,me.id)});
    }
    if(sub==='member-profile'&&method==='POST'){
      if(!myM) return send(res,403,{error:'انضم للمجتمع أولًا'});
      if(body.localName!==undefined)myM.localName=clean(body.localName,40);
      if(body.bio!==undefined)myM.bio=clean(body.bio,500);
      if(body.title!==undefined)myM.title=clean(body.title,60);
      if(body.note!==undefined)myM.note={text:clean(body.note.text,60),color:isColor(body.note.color)?body.note.color:'#ffffff'};
      if(body.bg!==undefined&&(isImg(body.bg)||isColor(body.bg)))myM.bg=body.bg;
      if(isColor(body.accent))myM.accent=body.accent;
      if(body.frame!==undefined)myM.frame=clean(body.frame,40);
      if(body.badges!==undefined&&Array.isArray(body.badges))myM.badges=body.badges.slice(0,3).map(x=>clean(x,40));
      if(body.tint!==undefined)myM.tint=!!body.tint;
      // avatar/name changes from profile only
      if(body.avatar!==undefined&&isImg(body.avatar))me.avatar=body.avatar;
      if(body.name!==undefined)me.name=clean(body.name,40)||me.name;
      save(); return send(res,200,{member:memberView(myM,me.id),user:publicUser(me,me.id)});
    }
    if(sub==='posts'&&method==='POST'){
      if(!myM) return send(res,403,{error:'انضم للمجتمع أولًا'});
      const type=['blog','poll','quiz','wiki'].includes(body.type)?body.type:'blog';
      const title=clean(body.title,120),text=clean(body.body,4000);
      const options=Array.isArray(body.options)?body.options.map(o=>clean(o,80)).filter(Boolean).slice(0,6):[];
      if(!title&&!text) return send(res,400,{error:'اكتب شيئًا'});
      if((type==='poll'||type==='quiz')&&options.length<2) return send(res,400,{error:'أضف خيارين على الأقل'});
      const p={id:nextId('post'),communityId:c.id,authorId:me.id,type,title,body:text,options,
        correct:type==='quiz'?Math.max(0,Math.min(options.length-1,+body.correct||0)):-1,votes:[],pinned:false,
        image:isImg(body.image)?body.image:'',createdAt:now()};
      state.posts.push(p); awardRep(me.id,c.id,10); save();
      return send(res,201,{post:postView(p,me.id)});
    }
    if(sub==='rooms'&&method==='POST'){
      if(!myM) return send(res,403,{error:'انضم للمجتمع أولًا'});
      const name=clean(body.name,40); if(!name) return send(res,400,{error:'اسم الغرفة مطلوب'});
      const room={id:nextId('room'),communityId:c.id,name,description:clean(body.description,160),kind:'chat',cover:'',createdAt:now()};
      state.rooms.push(room); save(); return send(res,201,{room:roomView(room,me.id)});
    }
  }

  const pm=route.match(/^posts\/(\d+)\/(like|comments|vote|pin|delete)$/);
  if(pm&&method==='POST'){
    if(needAuth())return;
    const p=state.posts.find(x=>x.id===+pm[1]); if(!p) return send(res,404,{error:'المنشور غير موجود'});
    const m=memberOf(me.id,p.communityId);
    if(pm[2]==='like'){
      const i=state.likes.findIndex(l=>l.postId===p.id&&l.userId===me.id);
      if(i>=0)state.likes.splice(i,1); else {state.likes.push({userId:me.id,postId:p.id}); if(p.authorId!==me.id){awardRep(p.authorId,p.communityId,1);notify(p.authorId,'like',me.name+' أعجب بمنشورك');}}
      save(); return send(res,200,{post:postView(p,me.id)});
    }
    if(pm[2]==='comments'){
      const text=clean(body.body,1000); if(!text) return send(res,400,{error:'اكتب تعليقًا'});
      state.comments.push({id:nextId('comment'),postId:p.id,authorId:me.id,body:text,createdAt:now()});
      awardRep(me.id,p.communityId,2); if(p.authorId!==me.id)notify(p.authorId,'comment',me.name+' علّق على منشورك');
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
      if(p.type==='quiz') awardRep(me.id,p.communityId,choice===p.correct?5:1);
      save(); return send(res,200,{post:postView(p,me.id),correct:p.type==='quiz'?p.correct:undefined});
    }
    if(pm[2]==='pin'){
      if(!m||!['leader','curator'].includes(m.role)) return send(res,403,{error:'القائد والمنسق فقط يثبّتون'});
      p.pinned=!p.pinned; save(); return send(res,200,{post:postView(p,me.id)});
    }
    if(pm[2]==='delete'){
      if(p.authorId!==me.id&&(!m||m.role!=='leader')) return send(res,403,{error:'ما تقدر تحذف هذا المنشور'});
      state.posts=state.posts.filter(x=>x.id!==p.id); save(); return send(res,200,{ok:true});
    }
  }
  const rm=route.match(/^rooms\/(\d+)(\/messages)?$/);
  if(rm){
    const room=state.rooms.find(x=>x.id===+rm[1]); if(!room) return send(res,404,{error:'الغرفة غير موجودة'});
    if(method==='GET'&&!rm[2]) return send(res,200,{room:roomView(room,me&&me.id),
      community:communityView(state.communities.find(c=>c.id===room.communityId),me&&me.id),
      messages:state.messages.filter(m=>m.roomId===room.id).slice(-150).map(m=>msgView(m,me&&me.id))});
    if(rm[2]&&method==='POST'){
      if(needAuth())return;
      if(!memberOf(me.id,room.communityId)) return send(res,403,{error:'انضم للمجتمع أولًا'});
      const text=clean(body.body,1000); if(!text) return send(res,400,{error:'اكتب رسالة'});
      const msg={id:nextId('message'),roomId:room.id,authorId:me.id,body:text,quoteId:body.quoteId?+body.quoteId:null,createdAt:now()};
      state.messages.push(msg); awardRep(me.id,room.communityId,1); save();
      return send(res,201,{message:msgView(msg,me.id)});
    }
  }
  if(route==='my-chats'&&method==='GET'){
    if(needAuth())return;
    const mine=state.memberships.filter(m=>m.userId===me.id).map(m=>m.communityId);
    const dms=state.dms.filter(d=>d.userIds.includes(me.id)).map(d=>dmView(d,me.id));
    return send(res,200,{rooms:state.rooms.filter(r=>mine.includes(r.communityId)).map(r=>roomView(r,me.id)),dms,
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
    if(method==='GET'){ conv.messages.forEach(m=>{if(m.authorId!==me.id)m.read=true;}); save();
      return send(res,200,{other:publicUser(other,me.id),messages:conv.messages.map(m=>({...m,author:publicUser(userById(m.authorId),me.id)}))}); }
    if(method==='POST'){
      const text=clean(body.body,1000); if(!text) return send(res,400,{error:'اكتب رسالة'});
      const msg={id:nextId('message'),authorId:me.id,body:text,quoteId:body.quoteId?+body.quoteId:null,read:false,createdAt:now()};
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
    if(cid&&!memberOf(me.id,cid)) return send(res,403,{error:'انضم للمجتمع أولًا'});
    const s={id:nextId('live'),communityId:cid,hostId:me.id,type:body.type==='screen'?'screen':'voice',
      title:clean(body.title,80)||(body.type==='screen'?'غرفة مشاهدة':'غرفة صوتية'),videoUrl:clean(body.videoUrl,500),
      videoState:{playing:false,position:0,updatedAt:now()},ended:false,createdAt:now(),
      participants:[{userId:me.id,role:'speaker',muted:false,hand:false,lastSeen:now()}],messages:[],signals:[]};
    state.live.push(s); save(); return send(res,201,{live:liveView(s,me.id)});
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
    if(sub==='join'){ if(!part){part={userId:me.id,role:s.hostId===me.id?'speaker':'listener',muted:true,hand:false,lastSeen:now()};s.participants.push(part);} part.lastSeen=now(); }
    if(sub==='leave'){ s.participants=s.participants.filter(p=>p.userId!==me.id); if(s.hostId===me.id)s.ended=true; }
    if(sub==='presence'&&part){part.muted=!!body.muted;part.hand=!!body.hand;part.lastSeen=now();}
    if(sub==='role'){ if(s.hostId!==me.id)return send(res,403,{error:'المضيف فقط'}); const t=s.participants.find(p=>p.userId===+body.userId); if(t)t.role=body.role==='speaker'?'speaker':'listener'; }
    if(sub==='message'){ const text=clean(body.body,500); if(text)s.messages.push({id:nextId('message'),authorId:me.id,body:text,createdAt:now()}); }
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
