// Saudimino — standalone web version
// Works on Render (free) + Neon PostgreSQL via DATABASE_URL.
// Without DATABASE_URL it falls back to a local JSON file (for testing only).
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATABASE_URL = process.env.DATABASE_URL || '';
const DATA_FILE = path.join(__dirname, 'data.json');
const PUBLIC_DIR = require('fs').existsSync(path.join(__dirname, 'public', 'index.html')) ? path.join(__dirname, 'public') : __dirname;

// ---------- state ----------
function emptyState() {
  return {
    seq: { user: 0, community: 0, post: 0, comment: 0, room: 0, message: 0 },
    users: [],        // {id,name,email,passHash,salt,bio,color,createdAt}
    sessions: [],     // {tokenHash,userId,createdAt}
    communities: [],  // {id,name,tagline,description,color,icon,ownerId,createdAt}
    memberships: [],  // {userId,communityId,role,joinedAt}
    posts: [],        // {id,communityId,authorId,title,body,createdAt}
    likes: [],        // {userId,postId}
    comments: [],     // {id,postId,authorId,body,createdAt}
    rooms: [],        // {id,communityId,name,description,createdAt}
    messages: [],     // {id,roomId,authorId,body,createdAt}
  };
}
let state = emptyState();
let pool = null;
let saveTimer = null;

async function initStore() {
  if (DATABASE_URL) {
    const { Pool } = require('pg');
    pool = new Pool({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });
    await pool.query('CREATE TABLE IF NOT EXISTS app_state (id INT PRIMARY KEY, data JSONB NOT NULL)');
    const r = await pool.query('SELECT data FROM app_state WHERE id = 1');
    if (r.rows.length) state = Object.assign(emptyState(), r.rows[0].data);
    else await pool.query('INSERT INTO app_state (id, data) VALUES (1, $1)', [JSON.stringify(state)]);
    console.log('Store: PostgreSQL (Neon)');
    seedSaudiCommunity(); save();
  } else {
    if (fs.existsSync(DATA_FILE)) {
      try { state = Object.assign(emptyState(), JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))); } catch (e) { /* start fresh */ }
    }
    console.log('Store: local data.json (set DATABASE_URL for production)');
    seedSaudiCommunity(); save();
  }
}
function seedSaudiCommunity() {
  if (state.communities.some(c => c.name === 'السعودية')) return;
  const id = ++state.seq.community;
  state.communities.push({ id, name: 'السعودية', tagline: 'مجتمع السعوديين في Saudimino', description: 'مجتمع السعودية الرسمي في Saudimino: نقاشات ومنشورات ودردشات وفعاليات لأبناء المملكة.', color: '#5b1220', icon: '🌴', ownerId: null, createdAt: Date.now() });
  state.rooms.push({ id: ++state.seq.room, communityId: id, name: 'الدردشة الرسمية', description: 'الدردشة الرئيسية لمجتمع السعودية', createdAt: Date.now() });
  console.log('Seeded community: السعودية');
}

function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      if (pool) await pool.query('UPDATE app_state SET data = $1 WHERE id = 1', [JSON.stringify(state)]);
      else fs.writeFileSync(DATA_FILE, JSON.stringify(state));
    } catch (e) { console.error('save failed:', e.message); }
  }, 150);
}

// ---------- helpers ----------
const now = () => Date.now();
const nextId = (k) => ++state.seq[k];
function hashPass(pass, salt) { return crypto.scryptSync(pass, salt, 64).toString('hex'); }
function tokenHash(t) { return crypto.createHash('sha256').update(t).digest('hex'); }
function publicUser(u) { return u && { id: u.id, name: u.name, email: u.email, bio: u.bio || '', color: u.color || '#7c5cff', createdAt: u.createdAt }; }
function memberOf(userId, communityId) { return state.memberships.find(m => m.userId === userId && m.communityId === communityId); }
function communityView(c, userId) {
  const m = userId ? memberOf(userId, c.id) : null;
  return { ...c, members: state.memberships.filter(x => x.communityId === c.id).length, joined: !!m, role: m ? m.role : null };
}
function postView(p, userId) {
  const author = state.users.find(u => u.id === p.authorId);
  return {
    ...p, authorName: author ? author.name : 'عضو', authorColor: author ? author.color : '#888',
    likes: state.likes.filter(l => l.postId === p.id).length,
    liked: userId ? state.likes.some(l => l.postId === p.id && l.userId === userId) : false,
    comments: state.comments.filter(cm => cm.postId === p.id)
      .map(cm => ({ ...cm, authorName: (state.users.find(u => u.id === cm.authorId) || {}).name || 'عضو' })),
  };
}
function send(res, code, obj, headers) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', ...(headers || {}) });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve) => {
    let d = '';
    req.on('data', c => { d += c; if (d.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(d ? JSON.parse(d) : {}); } catch (e) { resolve({}); } });
  });
}
function currentUser(req) {
  const cookie = req.headers.cookie || '';
  const m = cookie.match(/sid=([a-f0-9]+)/);
  if (!m) return null;
  const s = state.sessions.find(x => x.tokenHash === tokenHash(m[1]));
  return s ? state.users.find(u => u.id === s.userId) || null : null;
}
function startSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  state.sessions.push({ tokenHash: tokenHash(token), userId, createdAt: now() });
  save();
  return { 'Set-Cookie': `sid=${token}; HttpOnly; Path=/; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax` };
}
const clean = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

// ---------- API ----------
async function api(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean); // ['api', ...]
  const route = parts.slice(1).join('/');
  const method = req.method;
  const me = currentUser(req);
  const body = method === 'POST' ? await readBody(req) : {};
  const needAuth = () => { if (!me) { send(res, 401, { error: 'سجّل دخولك أولًا' }); return true; } return false; };

  if (route === 'health') return send(res, 200, { ok: true, store: pool ? 'postgres' : 'local' });

  if (route === 'signup' && method === 'POST') {
    const name = clean(body.name, 40), email = clean(body.email, 120).toLowerCase(), pass = String(body.password || '');
    if (name.length < 2) return send(res, 400, { error: 'الاسم قصير' });
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return send(res, 400, { error: 'إيميل غير صحيح' });
    if (pass.length < 6) return send(res, 400, { error: 'كلمة المرور 6 أحرف على الأقل' });
    if (state.users.some(u => u.email === email)) return send(res, 409, { error: 'الإيميل مسجل من قبل، سجّل دخولك' });
    const salt = crypto.randomBytes(16).toString('hex');
    const user = { id: nextId('user'), name, email, salt, passHash: hashPass(pass, salt), bio: '', color: '#7c5cff', createdAt: now() };
    state.users.push(user);
    const headers = startSession(res, user.id);
    return send(res, 201, { user: publicUser(user) }, headers);
  }
  if (route === 'login' && method === 'POST') {
    const email = clean(body.email, 120).toLowerCase(), pass = String(body.password || '');
    const user = state.users.find(u => u.email === email);
    if (!user || hashPass(pass, user.salt) !== user.passHash) return send(res, 401, { error: 'الإيميل أو كلمة المرور غير صحيحة' });
    const headers = startSession(res, user.id);
    return send(res, 200, { user: publicUser(user) }, headers);
  }
  if (route === 'logout' && method === 'POST') {
    const cookie = req.headers.cookie || '';
    const m = cookie.match(/sid=([a-f0-9]+)/);
    if (m) state.sessions = state.sessions.filter(s => s.tokenHash !== tokenHash(m[1]));
    save();
    return send(res, 200, { ok: true }, { 'Set-Cookie': 'sid=; HttpOnly; Path=/; Max-Age=0' });
  }
  if (route === 'me') return send(res, 200, { user: publicUser(me) });
  if (route === 'profile' && method === 'POST') {
    if (needAuth()) return;
    me.name = clean(body.name, 40) || me.name;
    me.bio = clean(body.bio, 300);
    if (/^#[0-9a-f]{6}$/i.test(body.color || '')) me.color = body.color;
    save();
    return send(res, 200, { user: publicUser(me) });
  }

  if (route === 'communities' && method === 'GET') {
    return send(res, 200, { communities: state.communities.map(c => communityView(c, me && me.id)) });
  }
  if (route === 'communities' && method === 'POST') {
    if (needAuth()) return;
    const name = clean(body.name, 40);
    if (name.length < 2) return send(res, 400, { error: 'اسم المجتمع قصير' });
    const c = {
      id: nextId('community'), name, tagline: clean(body.tagline, 80),
      description: clean(body.description, 1000),
      color: /^#[0-9a-f]{6}$/i.test(body.color || '') ? body.color : '#5b1220',
      icon: clean(body.icon, 4) || '🌴', ownerId: me.id, createdAt: now(),
    };
    state.communities.push(c);
    state.memberships.push({ userId: me.id, communityId: c.id, role: 'leader', joinedAt: now() });
    const room = { id: nextId('room'), communityId: c.id, name: 'الدردشة الرسمية', description: 'الدردشة الرئيسية للمجتمع', createdAt: now() };
    state.rooms.push(room);
    save();
    return send(res, 201, { community: communityView(c, me.id) });
  }
  const cm = route.match(/^communities\/(\d+)(\/(join|leave|posts|rooms))?$/);
  if (cm) {
    const c = state.communities.find(x => x.id === +cm[1]);
    if (!c) return send(res, 404, { error: 'المجتمع غير موجود' });
    const sub = cm[3];
    if (!sub && method === 'GET') {
      return send(res, 200, {
        community: communityView(c, me && me.id),
        posts: state.posts.filter(p => p.communityId === c.id).sort((a, b) => b.createdAt - a.createdAt).map(p => postView(p, me && me.id)),
        rooms: state.rooms.filter(r => r.communityId === c.id),
        members: state.memberships.filter(m => m.communityId === c.id).map(m => {
          const u = state.users.find(x => x.id === m.userId);
          return { id: m.userId, name: u ? u.name : 'عضو', color: u ? u.color : '#888', role: m.role };
        }),
      });
    }
    if (sub === 'join' && method === 'POST') {
      if (needAuth()) return;
      if (!memberOf(me.id, c.id)) state.memberships.push({ userId: me.id, communityId: c.id, role: 'member', joinedAt: now() });
      save();
      return send(res, 200, { community: communityView(c, me.id) });
    }
    if (sub === 'leave' && method === 'POST') {
      if (needAuth()) return;
      if (c.ownerId === me.id) return send(res, 400, { error: 'القائد ما يقدر يغادر مجتمعه' });
      state.memberships = state.memberships.filter(m => !(m.userId === me.id && m.communityId === c.id));
      save();
      return send(res, 200, { community: communityView(c, me.id) });
    }
    if (sub === 'posts' && method === 'POST') {
      if (needAuth()) return;
      if (!memberOf(me.id, c.id)) return send(res, 403, { error: 'انضم للمجتمع أولًا' });
      const title = clean(body.title, 120), text = clean(body.body, 2000);
      if (!title && !text) return send(res, 400, { error: 'اكتب شيئًا' });
      const p = { id: nextId('post'), communityId: c.id, authorId: me.id, title, body: text, createdAt: now() };
      state.posts.push(p); save();
      return send(res, 201, { post: postView(p, me.id) });
    }
    if (sub === 'rooms' && method === 'POST') {
      if (needAuth()) return;
      if (!memberOf(me.id, c.id)) return send(res, 403, { error: 'انضم للمجتمع أولًا' });
      const name = clean(body.name, 40);
      if (!name) return send(res, 400, { error: 'اسم الغرفة مطلوب' });
      const room = { id: nextId('room'), communityId: c.id, name, description: clean(body.description, 160), createdAt: now() };
      state.rooms.push(room); save();
      return send(res, 201, { room });
    }
  }
  const pm = route.match(/^posts\/(\d+)\/(like|comments)$/);
  if (pm && method === 'POST') {
    if (needAuth()) return;
    const p = state.posts.find(x => x.id === +pm[1]);
    if (!p) return send(res, 404, { error: 'المنشور غير موجود' });
    if (pm[2] === 'like') {
      const i = state.likes.findIndex(l => l.postId === p.id && l.userId === me.id);
      if (i >= 0) state.likes.splice(i, 1); else state.likes.push({ userId: me.id, postId: p.id });
      save();
      return send(res, 200, { post: postView(p, me.id) });
    }
    const text = clean(body.body, 1000);
    if (!text) return send(res, 400, { error: 'اكتب تعليقًا' });
    state.comments.push({ id: nextId('comment'), postId: p.id, authorId: me.id, body: text, createdAt: now() });
    save();
    return send(res, 201, { post: postView(p, me.id) });
  }
  const rm = route.match(/^rooms\/(\d+)(\/messages)?$/);
  if (rm) {
    const room = state.rooms.find(x => x.id === +rm[1]);
    if (!room) return send(res, 404, { error: 'الغرفة غير موجودة' });
    if (method === 'GET') {
      return send(res, 200, {
        room,
        messages: state.messages.filter(m => m.roomId === room.id).slice(-100).map(m => ({
          ...m, authorName: (state.users.find(u => u.id === m.authorId) || {}).name || 'عضو',
          authorColor: (state.users.find(u => u.id === m.authorId) || {}).color || '#888',
        })),
      });
    }
    if (rm[2] && method === 'POST') {
      if (needAuth()) return;
      if (!memberOf(me.id, room.communityId)) return send(res, 403, { error: 'انضم للمجتمع أولًا' });
      const text = clean(body.body, 1000);
      if (!text) return send(res, 400, { error: 'اكتب رسالة' });
      const msg = { id: nextId('message'), roomId: room.id, authorId: me.id, body: text, createdAt: now() };
      state.messages.push(msg); save();
      return send(res, 201, { message: { ...msg, authorName: me.name, authorColor: me.color } });
    }
  }
  if (route === 'my-chats' && method === 'GET') {
    if (needAuth()) return;
    const myCommunities = state.memberships.filter(m => m.userId === me.id).map(m => m.communityId);
    return send(res, 200, {
      rooms: state.rooms.filter(r => myCommunities.includes(r.communityId)).map(r => ({
        ...r, communityName: (state.communities.find(c => c.id === r.communityId) || {}).name || '',
      })),
    });
  }
  return send(res, 404, { error: 'غير موجود' });
}

// ---------- static ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
function serveStatic(req, res, url) {
  let file = url.pathname === '/' ? '/index.html' : url.pathname;
  const full = path.join(PUBLIC_DIR, path.normalize(file));
  if (!full.startsWith(PUBLIC_DIR) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    // SPA fallback
    const index = path.join(PUBLIC_DIR, 'index.html');
    res.writeHead(200, { 'Content-Type': MIME['.html'] });
    return res.end(fs.readFileSync(index));
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
  res.end(fs.readFileSync(full));
}

initStore().then(() => {
  http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    try {
      if (url.pathname.startsWith('/api/')) await api(req, res, url);
      else serveStatic(req, res, url);
    } catch (e) {
      console.error(e);
      send(res, 500, { error: 'خطأ في الخادم' });
    }
  }).listen(PORT, () => console.log(`Saudimino running on http://localhost:${PORT}`));
}).catch(e => { console.error('Failed to init store:', e.message); process.exit(1); });
