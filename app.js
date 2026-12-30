const $=s=>document.querySelector(s), view=$('#view');

/* ===== Language: Arabic (RTL) / English / Spanish =====
   Priority: ?lang= link, then a saved choice (device/account), then
   the phone/browser language automatically (owner 2026-12-26: a
   Spanish phone opens in Spanish, English in English, Arabic in
   Arabic), then the visitor's country by IP (geoLang from bootstrap)
   when the browser language is none of the three. An auto-detected
   language is NOT saved as a manual choice, so changing the phone
   language is picked up next visit; picking a language/section by
   hand or logging in (account language) always wins. */
let langAutoPendingIp=false;
let lang=(function(){try{const q=new URLSearchParams(location.search).get('lang');if(['ar','en','es','pt','ru'].includes(q))return q;const v=localStorage.getItem('saudimino-lang');if(['ar','en','es','pt','ru'].includes(v))return v;const nav=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']);for(const n of nav){const pre=String(n||'').slice(0,2).toLowerCase();if(['ar','en','es','pt','ru'].includes(pre))return pre;}langAutoPendingIp=true;return 'ar';}catch(e){return 'ar';}})();
let langChosenOnAuth=false;
/* Section (which communities/chats/notifications you see) is separate
   from the app language above: you can browse the English section
   with an Arabic interface. The flag switchers change the section
   (and the app language with it); "App language" in profile settings
   changes only the interface. */
let sectionAutoDetected=false;
let section=(function(){try{const v=localStorage.getItem('saudimino-section');if(['ar','en','es','pt','ru'].includes(v))return v;sectionAutoDetected=true;return lang;}catch(e){sectionAutoDetected=true;return lang;}})();
const I18N={
 ar:{discover:'اكتشف',communities:'المجتمعات',chats:'دردشاتي',games:'الألعاب',store:'المتجر',
     menu:'القائمة',online:'المتصلون',me:'أنا',language:'اللغة',login:'تسجيل الدخول',signup:'إنشاء حساب',
     name:'الاسم',email:'الإيميل',password:'كلمة المرور',noAccount:'ما عندك حساب؟',haveAccount:'عندك حساب؟',
     google:'المتابعة باستخدام Google',privacy:'سياسة الخصوصية',tagline:'تطبيق مجتمعات عربي — المجتمعات يصنعها المستخدمون بأنفسهم',
     developed:'Ruckus',account:'الحساب',logout:'تسجيل الخروج',create:'إنشاء',
     create_story:'ستوري',create_live:'بث مباشر',create_question:'سؤال',create_chatroom:'غرفة عامة',
     create_image:'صورة',create_link:'رابط',create_quiz:'اختبار',create_poll:'استطلاع',
     create_wiki:'صفحة ويكي',create_blog:'مدونة',create_drafts:'المسودات',searchPh:'ابحث في Ruckus…',arabic:'العربية'},
 en:{discover:'Discover',communities:'Communities',chats:'My Chats',games:'Games',store:'Store',
     menu:'Menu',online:'Online',me:'Me',language:'Language',login:'Log in',signup:'Create account',
     name:'Name',email:'Email',password:'Password',noAccount:"Don't have an account?",haveAccount:'Already have an account?',
     google:'Continue with Google',privacy:'Privacy Policy',tagline:'An Arabic communities app — communities are created by users themselves',
     developed:'Ruckus',account:'Account',logout:'Log out',create:'Create',
     create_story:'Story',create_live:'Go Live',create_question:'Question',create_chatroom:'Public Chatroom',
     create_image:'Image',create_link:'Link',create_quiz:'Quiz',create_poll:'Poll',
     create_wiki:'Wiki Entry',create_blog:'Blog',create_drafts:'Drafts',searchPh:'Search Ruckus…',arabic:'Arabic'},
 es:{discover:'Explorar',communities:'Comunidades',chats:'Mis chats',games:'Juegos',store:'Tienda',
     menu:'Menú',online:'En línea',me:'Yo',language:'Idioma',login:'Iniciar sesión',signup:'Crear cuenta',
     name:'Nombre',email:'Correo',password:'Contraseña',noAccount:'¿No tienes cuenta?',haveAccount:'¿Ya tienes cuenta?',
     google:'Continuar con Google',privacy:'Política de privacidad',tagline:'Una app de comunidades: las comunidades las crean los propios usuarios',
     developed:'Ruckus',account:'Cuenta',logout:'Cerrar sesión',create:'Crear',
     create_story:'Historia',create_live:'En vivo',create_question:'Pregunta',create_chatroom:'Chat público',
     create_image:'Imagen',create_link:'Enlace',create_quiz:'Cuestionario',create_poll:'Encuesta',
     create_wiki:'Wiki',create_blog:'Blog',create_drafts:'Borradores',searchPh:'Buscar en Ruckus…',arabic:'Árabe'},
 pt:{discover:"Explorar",communities:"Comunidades",chats:"Meus chats",games:"Jogos",store:"Loja",menu:"Menu",online:"Online",me:"Eu",language:"Idioma",login:"Entrar",signup:"Criar conta",name:"Nome",email:"E-mail",password:"Senha",noAccount:"Não tem uma conta?",haveAccount:"Já tem uma conta?",google:"Continuar com o Google",privacy:"Política de Privacidade",tagline:"Um app de comunidades: as comunidades são criadas pelos próprios usuários",developed:"Ruckus",account:"Conta",logout:"Sair",create:"Criar",create_story:"História",create_live:"Ao vivo",create_question:"Pergunta",create_chatroom:"Chat público",create_image:"Imagem",create_link:"Link",create_quiz:"Questionário",create_poll:"Enquete",create_wiki:"Wiki",create_blog:"Blog",create_drafts:"Rascunhos",searchPh:"Buscar no Ruckus…",arabic:"Árabe"},
 ru:{discover:"Исследовать",communities:"Сообщества",chats:"Мои чаты",games:"Игры",store:"Магазин",menu:"Меню",online:"В сети",me:"Я",language:"Язык",login:"Войти",signup:"Создать аккаунт",name:"Имя",email:"Эл. почта",password:"Пароль",noAccount:"Нет аккаунта?",haveAccount:"Уже есть аккаунт?",google:"Продолжить с Google",privacy:"Политика конфиденциальности",tagline:"Приложение сообществ: сообщества создают сами пользователи",developed:"Ruckus",account:"Аккаунт",logout:"Выйти",create:"Создать",create_story:"История",create_live:"Прямой эфир",create_question:"Вопрос",create_chatroom:"Публичный чат",create_image:"Изображение",create_link:"Ссылка",create_quiz:"Викторина",create_poll:"Опрос",create_wiki:"Статья вики",create_blog:"Блог",create_drafts:"Черновики",searchPh:"Поиск в Ruckus…",arabic:"Арабский"}};
const t=(k,v)=>{let s=(I18N[lang]&&I18N[lang][k])||I18N.ar[k]||k;
  if(v)for(const n in v)s=s.replace('{'+n+'}',v[n]);return s;};
const locale=()=>({ar:'ar-u-ca-gregory-nu-latn',en:'en-US',es:'es-ES',pt:'pt-BR',ru:'ru-RU'}[lang]||'en-US');
const L=(ar,en,es,pt,ru)=>lang==='ar'?ar:lang==='es'?(es!==undefined?es:(PHRASES_ES[en]||en)):lang==='pt'?(pt!==undefined?pt:(L_PT_PAIR[ar+'\u0001'+en]||L_PT[en]||PHRASES_PT[en]||en)):lang==='ru'?(ru!==undefined?ru:(L_RU_PAIR[ar+'\u0001'+en]||L_RU[en]||PHRASES_RU[en]||en)):en;

/* Game names are system labels, not user content: always render them in
   the app language (chat cards skip the phrase translator as bubbles). */
const GAME_NAMES={
  xo:['إكس أو','Tic-Tac-Toe','Tres en raya','Jogo da velha','Крестики-нолики'],
  memory:['الذاكرة','Memory','Memoria','Memória','Память'],
  dice:['النرد','Dice','Dados','Dados','Кости'],
  connect:['أربع في صف','Connect Four','Cuatro en línea','Quatro em linha','Четыре в ряд'],
  checkers:['الداما','Checkers','Damas','Damas','Шашки'],
  crazy:['ثمانية مجنونة','Crazy Eights','Ocho loco','Oito maluco','Безумные восьмёрки'],
  rps:['حجر ورقة مقص','Rock Paper Scissors','Piedra, papel o tijera','Pedra, papel e tesoura','Камень, ножницы, бумага'],
  chess:['شطرنج','Chess','Ajedrez','Xadrez','Шахматы']};
function gameDisplayName(id,fallback){const n=GAME_NAMES[id];return n?L(n[0],n[1],n[2],n[3],n[4]):(fallback||'');}
/* Plural-aware counts (audit items 16/20): Arabic 1/2/3-10/11+ and
   Russian 1/2-4/5+ forms, so timestamps and follower counts agree
   with their number in every language. */
function arPlural(n,one,two,few,many){n=Math.abs(Math.trunc(+n)||0);
  return n===1?one:n===2?two:(n>=3&&n<=10)?few:many;}
function ruPlural(n,one,few,many){n=Math.abs(Math.trunc(+n)||0);
  const d=n%10,h=n%100;
  return (d===1&&h!==11)?one:((d>=2&&d<=4)&&!(h>=12&&h<=14))?few:many;}
const REL_UNITS={
  minute:{ar:['دقيقة','دقيقتين','دقائق','دقيقة'],en:['minute','minutes'],
    es:['minuto','minutos'],pt:['minuto','minutos'],ru:['минуту','минуты','минут']},
  hour:{ar:['ساعة','ساعتين','ساعات','ساعة'],en:['hour','hours'],
    es:['hora','horas'],pt:['hora','horas'],ru:['час','часа','часов']},
  day:{ar:['يوم','يومين','أيام','يومًا'],en:['day','days'],
    es:['día','días'],pt:['dia','dias'],ru:['день','дня','дней']},
  week:{ar:['أسبوع','أسبوعين','أسابيع','أسبوعًا'],en:['week','weeks'],
    es:['semana','semanas'],pt:['semana','semanas'],ru:['неделю','недели','недель']},
  month:{ar:['شهر','شهرين','أشهر','شهرًا'],en:['month','months'],
    es:['mes','meses'],pt:['mês','meses'],ru:['месяц','месяца','месяцев']},
  year:{ar:['سنة','سنتين','سنوات','سنة'],en:['year','years'],
    es:['año','años'],pt:['ano','anos'],ru:['год','года','лет']}};
/* "قبل 5 دقائق" / "5 minutes ago" / "hace 5 minutos" / "há 5 minutos" /
   "5 минут назад" — one formatter for every relative timestamp. */
function agoText(n,unit){
  n=Math.max(1,Math.trunc(+n)||1);
  const u=REL_UNITS[unit]||REL_UNITS.day;
  if(lang==='ar')return 'قبل '+(n<=2?arPlural(n,u.ar[0],u.ar[1],u.ar[2],u.ar[3])
    :n+' '+arPlural(n,u.ar[0],u.ar[1],u.ar[2],u.ar[3]));
  if(lang==='ru')return n+' '+ruPlural(n,u.ru[0],u.ru[1],u.ru[2])+' назад';
  const word=(u[lang]||u.en)[n===1?0:1];
  if(lang==='es')return 'hace '+n+' '+word;
  if(lang==='pt')return 'há '+n+' '+word;
  return n+' '+word+' ago';
}
function relTimeText(ts,opts={}){
  const diff=Math.max(0,Date.now()-ts),min=Math.floor(diff/60000);
  if(min<1)return L('الآن','just now','ahora mismo','agora mesmo','только что');
  if(min<60)return agoText(min,'minute');
  const h=Math.floor(min/60);
  if(h<24)return agoText(h,'hour');
  const d=Math.floor(h/24);
  if(d<30||opts.daysOnly)return agoText(d,'day');
  if(d<365)return agoText(Math.max(1,Math.floor(d/30)),'month');
  return agoText(Math.max(1,Math.floor(d/365)),'year');
}
function followerLabel(n){
  if(lang==='ar')return arPlural(n,'متابِع','متابِعان','متابِعون','متابِعًا');
  if(lang==='ru')return ruPlural(n,'Подписчик','Подписчика','Подписчиков');
  return L('متابِع','Followers','Seguidores','Seguidores','Подписчики');
}
function followingLabel(n){
  if(lang==='ar')return arPlural(n,'متابَع','متابَعان','متابَعون','متابَعًا');
  if(lang==='ru')return ruPlural(n,'Подписка','Подписки','Подписок');
  return L('متابَع','Following','Siguiendo','Seguindo','Подписки');
}
/* Server errors arrive in Arabic; show them in the UI language
   (audit item 6). Unknown messages fall back to the phrase map. */
const SERVER_ERRORS={
 'الاسم قصير':['الاسم قصير','Name is too short','El nombre es demasiado corto','O nome é muito curto','Имя слишком короткое'],
 'إيميل غير صحيح':['إيميل غير صحيح','Enter a valid email','Escribe un correo válido','Digite um e-mail válido','Введите корректный e-mail'],
 'التسجيل بالإيميل متاح بـGmail فقط — استخدم إيميل ينتهي بـ @gmail.com':['التسجيل بالإيميل متاح بـGmail فقط — استخدم إيميل ينتهي بـ @gmail.com','Email sign-up is Gmail only — use an address ending in @gmail.com','El registro por correo es solo con Gmail: usa una dirección @gmail.com','O cadastro por e-mail é só com Gmail: use um endereço @gmail.com','Регистрация по почте только через Gmail — используйте адрес @gmail.com'],
 'كلمة المرور 6 أحرف على الأقل':['كلمة المرور 6 أحرف على الأقل','Password must be at least 6 characters','La contraseña debe tener al menos 6 caracteres','A senha deve ter pelo menos 6 caracteres','Пароль должен быть не короче 6 символов'],
 'الإيميل مسجل من قبل، سجّل دخولك':['الإيميل مسجل من قبل، سجّل دخولك','This email is already registered — log in','Este correo ya está registrado: inicia sesión','Este e-mail já está cadastrado: faça login','Этот e-mail уже зарегистрирован — войдите'],
 'اسم المستخدم هذا مستخدم من قبل، جرّب غيره':['اسم المستخدم هذا مستخدم من قبل، جرّب غيره','That username is taken — try another','Ese nombre de usuario ya está en uso: prueba otro','Esse nome de usuário já está em uso: tente outro','Это имя пользователя занято — попробуйте другое'],
 'الإيميل أو كلمة المرور غير صحيحة':['الإيميل أو كلمة المرور غير صحيحة','Incorrect email or password','Correo o contraseña incorrectos','E-mail ou senha incorretos','Неверный e-mail или пароль'],
 'كلمة المرور غير صحيحة':['كلمة المرور غير صحيحة','Incorrect password','Contraseña incorrecta','Senha incorreta','Неверный пароль'],
 'محاولات كثيرة — انتظر عشر دقائق وحاول مرة ثانية':['محاولات كثيرة — انتظر عشر دقائق وحاول مرة ثانية','Too many attempts — wait ten minutes and try again','Demasiados intentos: espera diez minutos e inténtalo de nuevo','Muitas tentativas: aguarde dez minutos e tente de novo','Слишком много попыток — подождите десять минут и попробуйте снова'],
 'هذا الحساب محظور من الموقع':['هذا الحساب محظور من الموقع','This account is banned from the site','Esta cuenta está bloqueada en el sitio','Esta conta está banida do site','Этот аккаунт заблокирован на сайте'],
 'الدخول غير متاح من هذا الاتصال':['الدخول غير متاح من هذا الاتصال','Sign-in is not available from this connection','El inicio de sesión no está disponible desde esta conexión','O login não está disponível nesta conexão','Вход с этого подключения недоступен'],
 'التسجيل غير متاح من هذا الاتصال':['التسجيل غير متاح من هذا الاتصال','Sign-up is not available from this connection','El registro no está disponible desde esta conexión','O cadastro não está disponível nesta conexão','Регистрация с этого подключения недоступна'],
 'الموقع في صيانة مؤقتة':['الموقع في صيانة مؤقتة','The site is under temporary maintenance','El sitio está en mantenimiento temporal','O site está em manutenção temporária','Сайт на временном обслуживании'],
 'حسابك محذوف':['حسابك محذوف','Your account is deleted','Tu cuenta está eliminada','Sua conta foi excluída','Ваш аккаунт удалён'],
 'انحذف الحساب نهائيًا':['انحذف الحساب نهائيًا','The account has been permanently deleted','La cuenta se eliminó definitivamente','A conta foi excluída permanentemente','Аккаунт удалён навсегда'],
 'أكمل التحقق الأمني أولًا ثم جرّب التسجيل مرة ثانية':['أكمل التحقق الأمني أولًا ثم جرّب التسجيل مرة ثانية','Complete the security check first, then try signing up again','Completa primero la verificación de seguridad e inténtalo de nuevo','Conclua a verificação de segurança e tente se cadastrar de novo','Сначала пройдите проверку безопасности, затем попробуйте снова'],
 'تعذر التحقق الأمني الآن — جرّب مرة ثانية بعد شوي':['تعذر التحقق الأمني الآن — جرّب مرة ثانية بعد شوي','Security check unavailable right now — try again shortly','La verificación de seguridad no está disponible ahora: inténtalo en un momento','A verificação de segurança está indisponível agora: tente em instantes','Проверка безопасности сейчас недоступна — попробуйте чуть позже'],
 'وصلت حد الحسابات المحفوظة على هذا الجهاز (5) — سجّل خروج حساب أولًا':['وصلت حد الحسابات المحفوظة على هذا الجهاز (5) — سجّل خروج حساب أولًا','You reached the saved-accounts limit on this device (5) — log an account out first','Alcanzaste el límite de cuentas guardadas en este dispositivo (5): cierra sesión en una primero','Você atingiu o limite de contas salvas neste aparelho (5): saia de uma conta primeiro','Достигнут лимит сохранённых аккаунтов на этом устройстве (5) — сначала выйдите из одного']};
function serverErrorText(msg){
  const m=String(msg||'').trim();if(!m)return m;
  const row=SERVER_ERRORS[m];
  if(row)return L(row[0],row[1],row[2],row[3],row[4]);
  return typeof translatePhrase==='function'?translatePhrase(m):m;
}
/* Official forums keep their stored legacy name ("Saudimino AR") in
   the data; display follows the active identity (audit item 22). */
function commDisplayName(c){
  if(!c)return '';
  const name=String(c.name||'');
  if(c.official&&/^(Saudimino|Ruckus) (AR|EN|ES|PT|RU)$/i.test(name.trim())){
    const label=String(c.official).toUpperCase();
    return (typeof identityRuckus==='function'&&identityRuckus()?'Ruckus ':'Saudimino ')+label;
  }
  return name;
}
/* My global profile as an avatar-ready user (audit item 17: the
   photo lives on globalProfile, plain `me` may have no avatar). */
function myGlobalUser(){
  if(typeof me==='undefined'||!me)return me;
  const gp=me.globalProfile;
  return gp?{...me,name:gp.name||me.name,avatar:gp.avatar||me.avatar||'',
    accent:gp.accent||me.accent}:me;
}

/* Portuguese/Russian dictionaries (Aqoli translations, reviewed: 36 I18N keys + phrase dictionary + every L() call that carries a Spanish argument, plus the remaining English strings). L() looks up by exact ar+en pair first (collisions), then by English text. */
let PHRASES_PT={},PHRASES_RU={},L_PT={},L_RU={},L_PT_PAIR={},L_RU_PAIR={};
const i18nLoaded={};
function ensureLangDict(code){
  if(!['es','pt','ru'].includes(code))return Promise.resolve();
  if(i18nLoaded[code])return i18nLoaded[code];
  i18nLoaded[code]=loadLazyChunk('/i18n-'+code+'.js?v=2',null,
      {retry:()=>ensureLangDict(code)})
    .then(()=>{PHRASES_PT=window.PHRASES_PT||PHRASES_PT;PHRASES_RU=window.PHRASES_RU||PHRASES_RU;L_PT=window.L_PT||L_PT;L_RU=window.L_RU||L_RU;L_PT_PAIR=window.L_PT_PAIR||L_PT_PAIR;L_RU_PAIR=window.L_RU_PAIR||L_RU_PAIR;PHRASES_ES=window.PHRASES_ES||PHRASES_ES;})
    .catch(()=>{delete i18nLoaded[code];});
  return i18nLoaded[code];
}
/* Phrase dictionary for the many template strings across screens. Exact
   whole-text matches only, applied to UI text nodes/attributes; user
   content containers (posts, bubbles, comments, names, bios, notes,
   community/room names) are skipped so user content is never translated. */
const PHRASES=[["أكثر المنتديات تفاعلًا", "Most active communities"], ["مجتمعات مقترحة لك", "Suggested communities for you"], ["مجتمعات مميزة", "Featured communities"], ["لا مجتمعات مميزة بعد", "No featured communities yet"], ["ادخل المجتمع", "Enter community"], ["اكتشف", "Discover"], ["المجتمعات", "Communities"], ["الألعاب", "Games"], ["المتجر", "Store"], ["دردشاتي", "My Chats"], ["القائمة", "Menu"], ["المتصلون", "Online"], ["الدردشات", "Chats"], ["أنا", "Me"], ["الرئيسية", "Home"], ["المتصدرون", "Leaderboards"], ["الويكي", "Wiki"], ["الأحدث", "Latest"], ["خروج", "Exit"], ["أهلك وناسك هنا", "Your people are here"], ["التطبيق الأفضل", "The best app"], ["اللغة", "Language"], ["العربية", "Arabic"], ["بحث", "Search"], ["ابحث…", "Search…"], ["التنبيهات", "Notifications"], ["تنبيهات المجتمع", "Community notifications"], ["بحث داخل المجتمع", "Search in community"], ["القائمة الجانبية", "Side menu"], ["رجوع", "Back"], ["إلغاء", "Cancel"], ["إغلاق", "Close"], ["حذف", "Delete"], ["حفظ", "Save"], ["إنشاء", "Create"], ["نشر", "Publish"], ["إرسال", "Send"], ["تعديل", "Edit"], ["تمام", "Done"], ["نعم", "Yes"], ["لا", "No"], ["إعادة المحاولة", "Retry"], ["جارٍ التحميل…", "Loading…"], ["جاري التحميل…", "Loading…"], ["حدث خطأ", "Something went wrong"], ["لا نتائج", "No results"], ["لا نتائج مطابقة", "No matching results"], ["أنت", "You"], ["عضو", "Member"], ["أعضاء", "Members"], ["الوكيل", "Agent"], ["وكيل المجتمع", "Agent"], ["قائد", "Leader"], ["منسق", "Curator"], ["انضم", "Join"], ["حضرت", "Checked in"], ["تسجيل الحضور", "Check In"], ["مؤرشف", "Archived"], ["مميز", "Featured"], ["مثبّت", "Pinned"], ["مثبت", "Pinned"], ["مخفي إشرافيًا", "Hidden by moderation"], ["تعليق", "Comment"], ["خيارات المنشور", "Post options"], ["فتح المجتمع", "Open community"], ["إبلاغ", "Report"], ["حظر", "Block"], ["إلغاء الحظر", "Unblock"], ["تم حظر المستخدم", "User blocked"], ["تم إلغاء الحظر", "User unblocked"], ["مشاركة", "Share"], ["نسخ الرابط", "Copy link"], ["تسجيل الدخول", "Log in"], ["إنشاء حساب", "Create account"], ["الاسم", "Name"], ["الإيميل", "Email"], ["كلمة المرور", "Password"], ["ما عندك حساب؟", "Don't have an account?"], ["عندك حساب؟", "Already have an account?"], ["المتابعة باستخدام Google", "Continue with Google"], ["نسيت كلمة المرور؟", "Forgot your password?"], ["سياسة الخصوصية", "Privacy Policy"], ["تسجيل الخروج", "Log out"], ["الحساب", "Account"], ["تطبيق مجتمعات عربي — المجتمعات يصنعها المستخدمون بأنفسهم", "An Arabic communities app — communities are created by users themselves"], ["خلاصتي", "My Feed"], ["مجتمعاتي", "My Communities"], ["خلاصتك فاضية", "Your feed is empty"], ["منشورات المجتمعات اللي تنضم لها بتطلع هنا.", "Posts from communities you join will appear here."], ["انشر شيئًا وابدأ التفاعل!", "Post something and start interacting!"], ["انشر شيئًا", "Post something"], ["+ إنشاء مجتمع", "+ Create community"], ["+ مجتمع", "+ Community"], ["اكتشف مجتمعات", "Discover communities"], ["إنشاء مجتمع جديد", "Create a new community"], ["إنشاء المجتمع", "Create community"], ["مجتمعات مميزة", "Featured Communities"], ["المميز عالميًا", "Global Featured"], ["لا مجتمعات مميزة بعد", "No featured communities yet"], ["لا منشورات عالمية مميزة بعد", "No global featured posts yet"], ["ما انضميت لأي مجتمع بعد", "You haven't joined any community yet"], ["ادخل المجتمع", "Enter community"], ["انضم للمجتمع", "Join community"], ["دخول المجتمع", "Enter community"], ["رجوع للمجتمعات", "Back to communities"], ["اسم المجتمع", "Community name"], ["وصف قصير", "Short description"], ["وصف المجتمع", "Community description"], ["التصنيف", "Category"], ["القوانين", "Rules"], ["الدستور", "Constitution"], ["الوصف", "Description"], ["تعديل الوصف والقوانين", "Edit description & rules"], ["هذا المجتمع مؤرشف حاليًا.", "This community is currently archived."], ["أنت محظور من هذا المجتمع.", "You are banned from this community."], ["انضم لمجتمع أولًا عشان تنشر", "Join a community first to post"], ["حضورك مسجل اليوم خلاص", "Your check-in is already recorded today"], ["المنشورات", "Posts"], ["لا منشورات بعد", "No posts yet"], ["لا منشورات في هذا المجتمع بعد", "No posts in this community yet"], ["دردشات نشطة الآن", "Active chats now"], ["مباشر الآن", "Live now"], ["لا صفحات ويكي بعد — انشر منشورًا من نوع ويكي", "No wiki pages yet — publish a Wiki Entry"], ["Check In للكل", "Check in to all"], ["مجتمع", "Community"], ["النتائج من هذا المجتمع فقط. للبحث العالمي اخرج بـExit من القائمة الجانبية.", "Results are from this community only. Exit from the side menu for global search."], ["تنبيهات هذا المجتمع فقط.", "Notifications for this community only."], ["لا تنبيهات بعد", "No notifications yet"], ["افتح المباراة", "Open match"], ["قبول واللعب", "Accept & play"], ["رفض", "Decline"], ["My Chats هنا", "My Chats here"], ["دردشات المجتمع", "Community chats"], ["الدعم الفني", "Support"], ["الاعلانات الادارية", "Admin announcements"], ["ألعاب المجتمع", "Community games"], ["أدوات الإشراف", "Moderation tools"], ["كتم إشعارات المجتمع", "Mute community notifications"], ["تفعيل إشعارات المجتمع", "Unmute community notifications"], ["مغادرة عضوية المجتمع", "Leave community"], ["Exit — الخروج للعالمي", "Exit — back to global"], ["أنت داخل", "You are inside"], ["الآن، والتنقل كله داخل المجتمع. أيقونات المجتمعات يسار تبدّل بين مجتمعاتك وتبقى داخل وضع المجتمع، والخروج للعالمي من", "now, and all navigation stays inside the community. The community icons switch between your communities while staying in community mode; exit to global only via"], ["فقط.", "only."], ["محفظتي", "My Wallet"], ["دردشاتي المنضم إليها", "Joined chats"], ["المحادثات الخاصة", "Private chats"], ["الدردشات المنضم إليها ومحادثاتك الخاصة في هذا المجتمع، والرجوع منها يبقى داخل المجتمع.", "Your joined chats and private conversations in this community; going back stays inside the community."], ["ما انضممت لأي دردشة في هذا المجتمع بعد — افتح غلاف دردشة واضغط Join Chat وبتظهر هنا مباشرة", "You haven't joined any chat in this community yet — open a chat cover, tap Join Chat, and it will appear here"], ["لا محادثات خاصة مع أعضاء هذا المجتمع بعد — اضغط صورة أي عضو في الشات ثم Start Chat", "No private chats with members of this community yet — tap a member’s picture in chat, then Start Chat"], ["ما انضممت لأي دردشة بعد — ادخل مجتمعًا وافتح غلاف دردشة واضغط Join Chat وبتظهر هنا مباشرة", "You haven't joined any chat yet — enter a community, open a chat cover, tap Join Chat, and it will appear here"], ["لا محادثات خاصة بعد — راسل عضوًا من بروفايله", "No private chats yet — message a member from their profile"], ["إنشاء غرفة دردشة", "Create chat room"], ["إنشاء الغرفة", "Create room"], ["اسم الغرفة", "Room name"], ["وصف الغرفة وقوانينها", "Room description & rules"], ["ابدأ المحادثة…", "Start the conversation…"], ["لا رسائل بعد — ابدأ المحادثة", "No messages yet — start the conversation"], ["أمس", "Yesterday"], ["ملصق", "Sticker"], ["رسالة صوتية", "Voice message"], ["رسالة", "Message"], ["ابدأ المحادثة", "Start Chat"], ["إجراءات الشات", "Chat actions"], ["خيارات الرسالة", "Message options"], ["لوحة الملصقات", "Sticker panel"], ["مفضلة", "Favorites"], ["بحث في الشات", "Search in chat"], ["معلومات وإعدادات الغرفة", "Room info & settings"], ["إعدادات الشات", "Chat settings"], ["تفضيل الرسالة", "Favorite message"], ["إجراءات", "Actions"], ["اكتب في الغرفة…", "Write in the room…"], ["اكتب تعليقًا", "Write a comment"], ["ابحث بالعربي أو الإنجليزي… مثال: ضحك / laugh", "Search in Arabic or English… e.g. laugh"], ["اكتب كلمة للبحث في رسائل الغرفة", "Type to search room messages"], ["لا ملصقات هنا بعد — جرّب البحث أو أضف للمفضلة بالنجمة.", "No stickers here yet — try search or add favorites with the star."], ["اضغط بدء التسجيل واسمح بالميكروفون. الحد الأقصى 60 ثانية.", "Tap record and allow the microphone. Maximum 60 seconds."], ["● بدء التسجيل", "● Start recording"], ["إيقاف وإرسال", "Stop & send"], ["بدون هوست", "No host"], ["الهوست مسؤول عن إدارة هذه الغرفة ومتابعة التزام الجميع بقوانين المجتمع وآداب الحوار في Saudimino.", "The host manages this room and makes sure everyone follows the community rules and Saudimino chat etiquette."], ["لا يوجد وصف لهذه الغرفة بعد.", "No description for this room yet."], ["دعوة عضو", "Invite member"], ["عرض كل الأعضاء", "View all members"], ["تظهر الغرفة أعلى قائمة دردشاتي", "Room appears at the top of My Chats"], ["خيارات الغرفة", "Room options"], ["شارك رابط المجتمع، وبعد انضمام العضو يقدر يدخل هذه الغرفة من دردشات المجتمع.", "Share the community link; after joining, the member can enter this room from community chats."], ["مشاركة رابط المجتمع", "Share community link"], ["عرض أعضاء المجتمع", "View community members"], ["لا رسائل مفضلة بعد.", "No favorite messages yet."], ["اضغط مطوّلًا على أي رسالة في الغرفة واختر «تفضيل الرسالة».", "Tap the favorite star next to any room message to favorite it."], ["المسح الافتراضي من عندك فقط: تختفي الرسائل القديمة من شاشتك وتبقى عند بقية الأعضاء.", "Clearing is for you only by default: old messages disappear from your screen and stay for other members."], ["مسح الشات من عندي فقط", "Clear chat for me only"], ["مسح الشات للجميع (هوست/قائد فقط)", "Clear chat for everyone (host/leader only)"], ["فقاعة الشات", "Chat bubble"], ["اختر فقاعة لرسائلك في هذه الغرفة فقط، أو ارجع لفقاعتك العامة.", "Choose a bubble for your messages in this room only, or go back to your global bubble."], ["حفظ الإعلان", "Save announcement"], ["حفظ القوانين", "Save rules"], ["وصف قصير يظهر تحت الاسم", "Short description under the name"], ["الوصف الطويل في صفحة المعلومات", "Long description on the info page"], ["الإعلان المثبت أعلى الغرفة", "Pinned announcement at the top of the room"], ["قوانين الشات", "Chat rules"], ["حذف البانر", "Delete banner"], ["حفظ تحرير الغرفة", "Save room edits"], ["مغادرة", "Leave"], ["المتحدثون", "Speakers"], ["دردشة الغرفة", "Room chat"], ["كل الرسائل", "All messages"], ["المنشن والردود فقط", "Mentions & replies only"], ["مكتومة", "Muted"], ["تثبيت", "Pin"], ["إلغاء التثبيت", "Unpin"], ["تمييز", "Feature"], ["إلغاء التمييز", "Unfeature"], ["إظهار", "Show"], ["إخفاء", "Hide"], ["محتوى مخالف", "Inappropriate content"], ["اكتب رسالة أولًا", "Write a message first"], ["انضمام للدردشة", "Join chat"], ["هل تريد إرسال رسائل في هذه الدردشة؟", "Do you want to send messages in this chat?"], ["لا أحد متصل الآن", "No one online now"], ["لا نشاط دردشة آخر ساعة", "No chat activity in the last hour"], ["لا غرف مباشرة الآن", "No live rooms now"], ["لا منسقين بعد", "No curators yet"], ["متصل الآن", "Online now"], ["غير متصل", "Offline"], ["آخر ظهور", "Last seen"], ["غير معروف", "Unknown"], ["في المفضلين", "In favorites"], ["إضافة للمفضلين", "Add to favorites"], ["أضيف للمفضلين", "Added to favorites"], ["أزيل من المفضلين", "Removed from favorites"], ["عرض البروفايل", "View profile"], ["حالة ظهورك — اضغط للتبديل", "Your visibility — tap to toggle"], ["تبديل حالة الظهور", "Toggle visibility"], ["مرئي", "Visible"], ["غير مرئي", "Invisible"], ["(الشعبية)", "(Popularity)"], ["المتابِعون", "Followers"], ["المتابَعون", "Following"], ["لا متابِعين بعد", "No followers yet"], ["لا يتابع أحدًا بعد", "Not following anyone yet"], ["ابحث في متابِعينك…", "Search your followers…"], ["الموسيقى", "Music"], ["النبذة", "Bio"], ["لا نبذة بعد", "No bio yet"], ["لا مجتمعات بعد", "No communities yet"], ["لا صور في المعرض بعد", "No gallery photos yet"], ["لا تعليقات على الحائط بعد", "No wall comments yet"], ["اكتب على الحائط…", "Write on the wall…"], ["لا شارات معروضة بعد", "No badges displayed yet"], ["اختر المجتمع", "Choose community"], ["تحرير البروفايل داخل كل مجتمع فقط، ولكل مجتمع بروفايله الخاص.", "Profile editing is inside each community only; every community has its own profile."], ["أغنية البروفايل داخل المجتمع", "Profile song in this community"], ["تظهر في بطاقة Music ببروفايلك في هذا المجتمع فقط", "Shown on the Music card of your profile in this community only"], ["خلفية بروفايلك في هذا المجتمع", "Your profile background in this community"], ["لون خلفية", "Background color"], ["حذف الخلفية", "Delete background"], ["لون التمييز والاسم هنا", "Accent & name color here"], ["الشارات", "Badges"], ["(حتى 3)", "(up to 3)"], ["لا شارات مفتوحة بعد — اكسب إنجازات في هذا المجتمع وتظهر هنا.", "No badges unlocked yet — earn achievements in this community and they will appear here."], ["تلوين منشوراتي هنا", "Tint my posts here"], ["فقاعة النوت تظهر على صورتك في هذا المجتمع، وبدون علامة زائد. اكتبها ولوّنها على كيفك.", "The note bubble appears on your picture in this community, with no plus sign. Write and color it your way."], ["لون النوت", "Note color"], ["المحظورون", "Blocked"], ["ما حظرت أحدًا.", "You have not blocked anyone."], ["صورة البروفايل", "Profile picture"], ["تغيير صورة البروفايل", "Change profile picture"], ["إزالة الصورة الحالية", "Remove current picture"], ["معاينة", "Preview"], ["استبدال", "Replace"], ["إزالة", "Remove"], ["اضغط تشغيل لفتح مشغّل Spotify الرسمي", "Tap play to open the official Spotify player"], ["تعذر تشغيل الأغنية الآن", "Could not play the song right now"], ["جارٍ البحث في Audius…", "Searching Audius…"], ["لا نتائج — جرّب اسم أغنية أو فنان ثاني.", "No results — try another song or artist."], ["${st.cid?'ابحث في كتالوج Audius، عاين الأغنية، ثم اخترها أغنية لبروفايلك في هذا المجتمع.':'ابحث في كتالوج Audius، عاين الأغنية، ثم اخترها أغنية لبروفايلك العالمي.'}", "Search the Audius catalog, preview the song, then choose it as your profile song in this community."], ["اختر 3 شارات كحد أقصى", "Choose up to 3 badges"], ["فتح الإنجازات والسمعة", "Open achievements & reputation"], ["تشغيل الأغنية", "Play song"], ["شارة العضوية", "Membership badge"], ["سلسلة الحضور", "Check-in streak"], ["فتح محفظة العملات", "Open coin wallet"], ["خيارات", "Options"], ["لا نقاط مسجلة بعد", "No points recorded yet"], ["لا سلاسل حضور بعد", "No check-in streaks yet"], ["الترتيب يكبر مع نشاط الأعضاء", "Rankings grow with member activity"], ["آخر أسباب كسب السمعة (الشعبية) REP", "Latest reputation (popularity) REP reasons"], ["قصة", "Story"], ["بث مباشر", "Go Live"], ["سؤال", "Question"], ["غرفة عامة", "Public Chatroom"], ["صورة", "Image"], ["رابط", "Link"], ["اختبار", "Quiz"], ["استطلاع", "Poll"], ["مدونة", "Blog"], ["صفحة ويكي", "Wiki Entry"], ["المسودات", "Drafts"], ["متوقف حاليًا", "Paused for now"], ["إكمال", "Continue"], ["لا مسودات بعد — ابدأ Blog أو Wiki أو Quiz أو Poll وستنحفظ مسودتك تلقائيًا أثناء الكتابة", "No drafts yet — start a Blog, Wiki, Quiz, or Poll and your draft will auto-save while you write"], ["حُذفت المسودة", "Draft deleted"], ["تم تحديث المنشور", "Post updated"], ["إنشاء محتوى", "Create content"], ["إضافة", "Add"], ["عنوان", "Title"], ["النص", "Body"], ["إجمالي العملات", "Total Coins"], ["الاشتراكات", "Subscriptions"], ["السجل", "History"], ["اكسب عملات", "Earn Coins"], ["مستوى الداعم", "Supporter level"], ["اشترِ عملات", "Buy Coins"], ["زيارة المتجر", "Visit the store"], ["الهدايا", "Gifts"], ["اليوم", "Today"], ["الدفع عبر Gumroad بالبطاقة أو Apple Pay — اكتب يوزرك في Ruckus عند الدفع عشان توصلك العملات.", "Real payment is not enabled yet — SAR prices are for display; tapping them neither charges nor adds coins."], ["لا حركات عملات بعد — أول مكافأة أو شراء بيظهر هنا.", "No coin activity yet — your first reward or purchase will appear here."], ["أرسل عملات لمتابِعينك أو من تتابعهم. الهدية تنحفظ عندك وعند المستلم في History.", "Send coins to your followers or people you follow. The gift is saved for you and the recipient in History."], ["تابع عضوًا أو خلّ أحدًا يتابعك عشان تقدر ترسل له هدية.", "Follow a member or get a follower so you can send them a gift."], ["مجموعة كاملة", "Full set"], ["شارة S+ الذهبية اللامعة بجانب اسمك", "+ badge next to your name"], ["إطار وفقاعة حصريان", "Exclusive frame & bubble"], ["عجلة حظ يومية بجوائز ريالات وشعبية", "Daily lucky wheel with coin and popularity prizes"], ["السعر:", "Price:"], ["لمدة", "for"], ["— بالعملات داخل الموقع فقط، بدون دفع حقيقي.", "— with in-site coins only, no real payment."], ["إطارات البروفايل", "Profile frames"], ["فقاعات الدردشة", "Chat bubbles"], ["مجموعات كاملة", "Full sets"], ["المجموعة تجهّز الإطار والفقاعة وأسلوب الاسم والتأثير معًا.", "A set prepares the frame, bubble, name style, and effect together."], ["تأثيرات الاسم والبروفايل", "Name & profile effects"], ["أساليب الاسم", "Name styles"], ["عملة", "coins"], ["عملات", "Coins"], ["تبرع", "Donate"], ["تبرع مرسل", "Donation sent"], ["تبرع مستلم", "Donation received"], ["هذا العضو أخفى عملة التبرع في بروفايله", "This member hid the donation coin on their profile"], ["عملة التبرع", "Donation coin"], ["زيادة عملات خاصة", "Private coin top-up"], ["إضافة يدوية من صاحب الحساب", "Manual top-up by the account owner"], ["مساعدة المحفظة", "Wallet help"], ["تفعّلت عضوية Ruckus+", "Ruckus+ activated"], ["لوبي اللعبة", "Game lobby"], ["لعبة جديدة ضد البوت", "New game vs bot"], ["لاعب", "Player"], ["خصمك", "Your opponent"], ["فزت", "You won"], ["خسرت", "You lost"], ["تعادل", "Draw"], ["البوت", "Bot"], ["البوت يفكر…", "Bot is thinking…"], ["شات مع البوت", "Chat with the bot"], ["إكس أو", "Tic-Tac-Toe"], ["الذاكرة", "Memory"], ["النرد", "Dice"], ["أربع في صف", "Connect Four"], ["الداما", "Checkers"], ["ثمانية مجنونة", "Crazy Eights"], ["كل لعبة تبدأ من لوبي لاعبين حقيقيين: مطابقة، دعوة متابِعينك، أو تحدّي عضو. البوت خيار صريح أخير، ما يبدأ من نفسه.", "Every game starts from a real-player lobby: matchmaking, inviting your followers, or challenging a member. The bot is an explicit last option and never starts on its own."], ["جاري تحميل دعواتك ومبارياتك…", "Loading your invites and matches…"], ["لاعب حقيقي • ادعُ متابِعينك", "Real player • Invite your followers"], ["سجلّك ضد لاعبين حقيقيين", "Your record vs real players"], ["مباريات جارية", "Ongoing matches"], ["دعوات وصلتك", "Invites you received"], ["مرسلة", "Sent"], ["انضمام + لعب", "Join + play"], ["جاري فتح اللوبي…", "Opening lobby…"], ["عندك مباراة جارية — كمّلها", "You have an ongoing match — finish it"], ["ندور لك على لاعب حقيقي…", "Finding you a real player…"], ["إلغاء الانتظار", "Cancel waiting"], ["العب ضد البوت بدل الانتظار", "Play the bot instead of waiting"], ["متابِعينك داخل المجتمع", "Your followers in this community"], ["ما عندك متابِعين أعضاء هنا بعد", "No follower members here yet"], ["متابِعينك خارج المجتمع", "Your followers outside this community"], ["دعوتهم هنا تعني: ينضمون للمجتمع أولًا ثم تبدأ المباراة، بدون ما تطلع أنت للعالمي.", "Inviting them here means they join the community first, then the match starts, without you leaving to global."], ["ما عندك متابِعين بعد — جرّب المطابقة أو تحدّي عضو", "No followers yet — try matchmaking or challenge a member"], ["تحدَّ عضوًا / صديقًا", "Challenge a member / friend"], ["لا لاعبين متاحين للتحدي هنا", "No players available to challenge here"], ["دعواتك المعلقة", "Your pending invites"], ["جاري فتح المباراة…", "Opening match…"], ["رجوع للألعاب", "Back to games"], ["رجوع للوبي", "Back to lobby"], ["كل الألعاب", "All games"], ["رجوع للمجتمع", "Back to community"], ["حالة الخصم:", "Opponent status:"], ["الخصم متصل", "Opponent online"], ["اسحب بطاقة", "Draw a card"], ["اختر رقمًا ثم ارمِ النرد", "Pick a number, then roll the dice"], ["ابدأ الشات مع خصمك — رسالة، عبارة سريعة، أو ملصق.", "Start chatting with your opponent — a message, quick phrase, or sticker."], ["اكتب لخصمك…", "Write to your opponent…"], ["اكتب للبوت…", "Write to the bot…"], ["النوع الحالي:", "Current type:"], ["اختر النوع الجديد:", "Choose the new type:"], ["‹ لوبي اللعبة", "‹ Game lobby"], ["‹ خروج للمجتمع", "‹ Exit to community"], ["‹ رجوع للمجتمع", "‹ Back to community"], ["مصفوفة الصلاحيات", "Permissions matrix"], ["اتجاه آخر 7 أيام", "Last 7 days trend"], ["أكثر الأعضاء تفاعلًا آخر 7 أيام", "Most active members in the last 7 days"], ["لا نشاط بعد", "No activity yet"], ["الشعار / وصف قصير", "Tagline / short description"], ["الأيقونة", "Icon"], ["لون المجتمع", "Community color"], ["الخصوصية والانضمام", "Privacy & joining"], ["عام — انضمام مباشر", "Public — join directly"], ["بموافقة القائد", "Leader approval"], ["مغلق — لا انضمام جديد", "Closed — no new joins"], ["حفظ إعدادات المجتمع", "Save community settings"], ["قبول", "Accept"], ["لا طلبات معلقة", "No pending requests"], ["الأعضاء والأدوار والحالات", "Members, roles & statuses"], ["فك حظر", "Unban"], ["نقل القيادة له", "Transfer leadership"], ["غرفة جديدة", "New room"], ["إنشاء غرفة", "Create room"], ["فتح", "Open"], ["تعديل الاسم/الوصف", "Edit name/description"], ["المحتوى المميز والمثبت والمخفي وكل المنشورات", "Featured, pinned, hidden & all posts"], ["لا منشورات", "No posts"], ["سجل الإجراءات الإشرافية", "Moderation action log"], ["إعلان رسمي", "Official announcement"], ["نشر الإعلان وتثبيته", "Publish & pin announcement"], ["بوست بـ50 عملة", "Boost for 50 coins"], ["الأرشفة توقف الانضمام والنشر والدردشة مع بقاء البيانات. الحذف نهائي ويحذف المجتمع ومنشوراته وغرفه ورسائله وعضوياته.", "Archiving stops joining, posting, and chatting while keeping data. Deletion is permanent and removes the community, its posts, rooms, messages, and memberships."], ["حذف المجتمع نهائيًا", "Delete community permanently"], ["${L('نقل القيادة والوكالة من قسم «الأدوار» ويحتاج كتابة اسم المجتمع للتأكيد.','Transfer leadership/agency from Roles; type the community name to confirm.')}", "Transfer leadership from “Members & roles”; it requires typing the community name to confirm."], ["للقائد فقط", "Leader only"], ["حل البلاغ", "Resolve report"], ["رفض/إغلاق", "Dismiss/close"], ["لا بلاغات", "No reports"], ["لا إجراءات مسجلة بعد", "No actions recorded yet"], ["البلاغات", "Reports"], ["منطقة الخطر", "Danger zone"], ["تحذير", "Warn"], ["كتم ساعة", "Mute 1 hour"], ["فك كتم", "Unmute"], ["طرد", "Kick"], ["تعيين منسق", "Make curator"], ["الخصوصية", "Privacy"], ["الشعار", "Logo"], ["الغلاف", "Cover"], ["سبب الإجراء", "Action reason"], ["محظور", "Banned"], ["نشط", "Active"], ["تفاصيل إضافية (اختياري)", "Extra details (optional)"], ["احترام جميع الأعضاء، ممنوع الإساءة أو السبام، والالتزام بموضوع الغرفة وقوانين المجتمع.", "Respect all members; no abuse or spam; stay on the room topic and follow community rules."], ["التفاعل والدقائق والسمعة", "Activity, minutes & reputation"], ["نشاط المجتمع وتفاعل المنشور", "Community activity & post engagement"], ["كيف تُحسب الدقائق والسمعة (الشعبية)؟", "How are minutes and reputation (popularity) calculated?"], ["أنت داخل المجتمع الآن — للخروج للعالمي اضغط Exit من القائمة الجانبية", "You are inside the community now — tap Exit in the side menu to go global"], ["أنت داخل المجتمع — للخروج للعالمي اضغط Exit من القائمة الجانبية", "You are inside the community — tap Exit in the side menu to go global"], ["تم حظرك من هذا المجتمع، رجعناك للعالمي", "You were banned from this community; back to global"], ["هذا المجتمع مؤرشف، رجعناك للعالمي", "This community is archived; back to global"], ["ما عادك عضو في هذا المجتمع، رجعناك للعالمي", "You are no longer a member of this community; back to global"], ["إنشاء RPG والشخصيات متوقف حاليًا", "RPG and Character creation is paused for now"], ["— جرّب مرة ثانية", "— try again"], ["● تغييرات غير محفوظة", "● Unsaved changes"], ["لا تغييرات", "No changes"], ["أهلًا", "Welcome"], ["المميزة", "Featured"], ["الإطارات", "Frames"], ["الفقاعات", "Bubbles"], ["المجموعات", "Sets"], ["التأثيرات", "Effects"], ["الكل", "All"], ["لوحية", "Board"], ["نرد", "Dice"], ["بطاقات", "Cards"], ["أغنية البروفايل", "Profile song"], ["صوتي", "My audio"], ["إضافة موسيقى لبروفايلك", "Add music to your profile"], ["Audius أو Spotify أو صوتك الخاص", "Audius, Spotify or your own audio"], ["لا أغنية بروفايل بعد", "No profile song yet"], ["متابَعة", "Following"], ["منشورات", "Posts"], ["مجتمعات", "Communities"], ["المعرض", "Gallery"], ["الحائط", "Wall"], ["الإنجازات والسمعة", "Achievements & Reputation"], ["كل الرتب", "See All Ranks"], ["نشاط تسجيل الحضور", "Check-In Activity"], ["عرض الشارات", "Badge showcase"], ["إحصاءاتي", "My Stats"], ["انضم للدردشة", "Join Chat"], ["ابدأ الدردشة", "Start Chat"], ["البروفايل", "Profile"], ["عنوان الأغنية", "Song title"], ["الفنان (اختياري)", "Artist (optional)"], ["الصق رابط أغنية Spotify", "Paste Spotify track link"], ["إعلان", "Announcement"], ["إطار ذهبي", "Golden frame"], ["إطار وردي", "Rose frame"], ["إطار نيون", "Neon frame"], ["إطار بنفسجي", "Violet frame"], ["إطار سعودي", "Saudi frame"], ["إطار ناري", "Fire frame"], ["اسم ذهبي", "Golden name"], ["اسم نيون", "Neon name"], ["اسم وردي", "Rose name"], ["اسم ملوّن", "Rainbow name"], ["فقاعة سماوية", "Sky bubble"], ["فقاعة وردية", "Rose bubble"], ["فقاعة ليلية", "Night bubble"], ["فقاعة سعودية", "Saudi bubble"], ["تأثير لمعة", "Sparkle effect"], ["تأثير نيون", "Neon effect"], ["تأثير ناري", "Fire effect"], ["مجموعة السماء", "Sky set"], ["المجموعة الملكية", "Royal set"], ["إطار Ruckus+ الحصري", "Exclusive Ruckus+ frame"], ["فقاعة Ruckus+ الحصرية", "Exclusive Ruckus+ bubble"], ["وجوه", "Faces"], ["ضحك", "Laugh"], ["حب", "Love"], ["حزن", "Sad"], ["غضب ودهشة", "Anger & surprise"], ["نوم وهدوء", "Sleep & calm"], ["احتفال", "Celebration"], ["سعودي", "Saudi"], ["قلوب ونجوم", "Hearts & stars"], ["شراء", "Buy"], ["مملوك", "Owned"], ["استخدام", "Use"], ["مستخدم الآن", "In use"], ["عجلة الحظ اليومية", "Daily lucky wheel"], ["تسجيل حضور المجتمعات", "Community check-ins"], ["فوز الألعاب", "Game wins"], ["اشتراكاتي", "My Subscriptions"], ["فعّالة حتى", "Active until"], ["تجديد", "Renew"], ["اشترك", "Subscribe"], ["لا اشتراكات فعالة", "No active subscriptions"], ["مزايا Ruckus+", "Ruckus+ benefits"], ["أرسل هدية", "Send gift"], ["اختر المستلم", "Choose recipient"], ["المبلغ", "Amount"], ["نقاط الداعم", "Supporter points"], ["المستوى التالي", "Next level"], ["كل الدردشات", "All chats"], ["غير المقروءة", "Unread"], ["المفضلة", "Favorites"], ["الخاصة", "Private"], ["الأصدقاء", "Friends"], ["المتصلون الآن", "Online now"], ["الأعضاء", "All Members"], ["القادة", "Leaders"], ["المنسقون", "Curators"], ["المنضمون حديثًا", "Recently Joined"], ["ما الذي يحدث الآن", "What’s happening now"], ["يتحدثون", "Chatting"], ["الترند", "Trend"], ["المعلومات", "Info"], ["غادر المجتمع", "Leave community"], ["إنشاء منشور", "Create post"], ["العنوان", "Title"], ["اكتب شيئًا…", "Write something…"], ["حفظ مسودة", "Save draft"], ["انحفظت المسودة", "Draft saved"], ["الخيارات", "Options"], ["الإجابة الصحيحة", "Correct answer"], ["صوّت", "Vote"], ["أجب", "Answer"], ["النتيجة", "Result"], ["صحيح", "Correct"], ["خطأ", "Wrong"], ["تعليقات", "Comments"], ["اكتب تعليقك", "Write your comment"], ["إعجاب", "Like"], ["الغرف", "Rooms"], ["غرف الدردشة", "Chat rooms"], ["إنشاء غرفة جديدة", "Create a new room"], ["البث المباشر", "Go Live"], ["غرفة صوتية", "Voice room"], ["غرفة مشاهدة", "Watch room"], ["انضم للبث", "Join live"], ["ابدأ البث", "Start live"], ["إنهاء البث", "End live"], ["كتم", "Mute"], ["إلغاء الكتم", "Unmute"], ["رفع اليد", "Raise hand"], ["الإعدادات", "Settings"], ["الملف الشخصي", "Profile"], ["تعديل البروفايل", "Edit profile"], ["الاسم المحلي", "Local name"], ["اللقب", "Title"], ["النوت", "Note"], ["الخلفية", "Background"], ["الإطار", "Frame"], ["اللون", "Color"], ["حفظ التغييرات", "Save changes"], ["إنجازاتي", "My achievements"], ["المستوى", "Level"], ["السمعة", "Reputation"], ["أيام الحضور", "Check-in days"], ["الدقائق", "Minutes"], ["إحصاءات", "Stats"], ["الترتيب", "Ranking"], ["الأوائل", "Top"], ["الآن", "Now"], ["منذ قليل", "Just now"],["المفعّلة", "ENABLED"],["المتاحة", "AVAILABLE"],["عناصر التبويب (الحد 10)", "TAB ENTRIES (MAX 10)"],["الصفحات الافتراضية", "DEFAULT PAGES"],["إضافة صفحة جديدة", "ADD NEW PAGE"],["أنواع المنشورات", "POST TYPES"],["التصنيفات", "CATEGORIES"],["الأكثر نشاطًا 24 ساعة", "Most Active 24h"],["الأكثر نشاطًا 7 أيام", "Most Active 7d"],["قائمة VIP", "VIP LIST"],["الرسالة", "MESSAGE"],["وقت التسليم", "DELIVERY TIME"],["فورًا", "ASAP"],["اعرف أكثر", "Learn more"],["الحالية", "CURRENT"],["السابقة", "HISTORICAL"],["الحالة", "Status"],["وقت التسليم المتوقع", "Exp. Delivery Time"],["الرابط الداخلي", "Deeplink"],["لوحات الصدارة", "Leaderboards"],["سلاسل تسجيل الحضور", "Check-In Streaks"],["قاعة المشاهير", "Hall of Fame"],["الاختبارات", "Quizzes"],["يُحسب الأعضاء المفعّلين للإشعارات والمسجلين بهاتف واللي انرسل لهم الإشعار. ما يعني إنهم فتحوه.", "Counts members with notifications on and a registered phone who were sent the notification. It does not mean they opened it."],["الشعار", "Logo"],["النبذة", "BIO"],["النشاط", "Activity"],["إعجاب", "Likes"],["الصور", "Photos"],["التعليقات", "Comments"],["ادعم الكاتب", "Give Props"],["قل شيئًا...", "Say something..."],["اقرأ المزيد", "Read more"],["معتمد", "Approved"],["تسجيل حضور للكل", "Check In للكل"],["بوستات", "Boosts"],["مباشر الآن", "Live now"],["دردشة مباشرة", "Live Chatting"]];
let PHRASES_ES={};
const PHRASE_TO_EN={},PHRASE_TO_AR={};
PHRASES.forEach(([ar,en])=>{if(!(ar in PHRASE_TO_EN))PHRASE_TO_EN[ar]=en;
  if(!(en in PHRASE_TO_AR))PHRASE_TO_AR[en]=ar;});
const PHRASE_PATTERNS=[
 [/^متصل (\d+)$/,'Online $1',/^Online (\d+)$/,'متصل $1'],
 [/^(\d+) عضو$/,'$1 members',/^(\d+) members$/,'$1 عضو'],
 [/^(\d+) عملة$/,'$1 coins',/^(\d+) coins$/,'$1 عملة'],
 [/^حد يومي (\d+)$/,'Daily cap $1',/^Daily cap (\d+)$/,'حد يومي $1'],
 [/^Drafts \((\d+)\)$/,'المسودات ($1)',/^المسودات \((\d+)\)$/,'Drafts ($1)'],
 [/^إرسال الدعوة \((\d+)\)$/,'Send invite ($1)',/^Send invite \((\d+)\)$/,'إرسال الدعوة ($1)'],
 [/^إرسال التحدي \((\d+)\)$/,'Send challenge ($1)',/^Send challenge \((\d+)\)$/,'إرسال التحدي ($1)'],
 [/^آخر ظهور (.+)$/,'Last seen $1',/^Last seen (.+)$/,'آخر ظهور $1'],
 [/^أخذت \+(\d+) عملة$/,'You got +$1 coins',/^You got \+(\d+) coins$/,'أخذت +$1 عملة'],
 [/^سجلت حضورك سلسلتك (\d+) يوم$/,'Checked in — streak $1 days',/^Checked in — streak (\d+) days$/,'سجلت حضورك سلسلتك $1 يوم'],
 [/^انتظرت (\d+) ثانية$/,'Waited $1s',/^Waited (\d+)s$/,'انتظرت $1 ثانية'],
  [/^بروفايلي في (.+)$/,'My profile in $1',/^My profile in (.+)$/,'بروفايلي في $1'],
  [/^دستور (.+)$/,'$1 constitution',/^(.+) constitution$/,'دستور $1'],
];
/* Dynamic templates for es/pt/ru: PHRASE_PATTERNS above only converts
   ar<->en, so counted/templated strings rendered in English stayed
   English in the other three languages. These run on the English (or
   Arabic) rendered text and produce the target language. */
const PHRASE_PATTERNS_X={
  es:[
    [/^(\d+) members?$/i,'$1 miembros'],[/^(\d+) coins?$/i,'$1 monedas'],
    [/^Online (\d+)$/,'En línea $1'],[/^Last seen (.+)$/,'Última vez $1'],
    [/^You got \+(\d+) coins$/,'Recibiste +$1 monedas'],
    [/^Daily cap (\d+)$/,'Límite diario $1'],
    [/^Drafts \((\d+)\)$/,'Borradores ($1)'],
    [/^Send invite \((\d+)\)$/,'Enviar invitación ($1)'],
    [/^Send challenge \((\d+)\)$/,'Enviar desafío ($1)'],
    [/^Waited (\d+)s$/,'Esperaste $1 s'],
    [/^Level (\d+)$/,'Nivel $1'],
    [/^(\d+) (?:visits?|زيارة)$/,'$1 visitas'],
    [/^Published • \+(\d+) REP$/,'Publicado • +$1 de popularidad'],
  ],
  pt:[
    [/^(\d+) members?$/i,'$1 membros'],[/^(\d+) coins?$/i,'$1 moedas'],
    [/^Online (\d+)$/,'Online $1'],[/^Last seen (.+)$/,'Visto por último $1'],
    [/^You got \+(\d+) coins$/,'Você ganhou +$1 moedas'],
    [/^Daily cap (\d+)$/,'Limite diário $1'],
    [/^Drafts \((\d+)\)$/,'Rascunhos ($1)'],
    [/^Send invite \((\d+)\)$/,'Enviar convite ($1)'],
    [/^Send challenge \((\d+)\)$/,'Enviar desafio ($1)'],
    [/^Waited (\d+)s$/,'Esperou $1 s'],
    [/^Level (\d+)$/,'Nível $1'],
    [/^(\d+) (?:visits?|زيارة)$/,'$1 visitas'],
    [/^Published • \+(\d+) REP$/,'Publicado • +$1 de popularidade'],
  ],
  ru:[
    [/^(\d+) members?$/i,'$1 участников'],[/^(\d+) coins?$/i,'$1 монет'],
    [/^Online (\d+)$/,'В сети $1'],[/^Last seen (.+)$/,'Был(а) $1'],
    [/^You got \+(\d+) coins$/,'Вы получили +$1 монет'],
    [/^Daily cap (\d+)$/,'Дневной лимит $1'],
    [/^Drafts \((\d+)\)$/,'Черновики ($1)'],
    [/^Send invite \((\d+)\)$/,'Отправить приглашение ($1)'],
    [/^Send challenge \((\d+)\)$/,'Отправить вызов ($1)'],
    [/^Waited (\d+)s$/,'Ожидание $1 с'],
    [/^Level (\d+)$/,'Уровень $1'],
    [/^(\d+) (?:visits?|زيارة)$/,'$1 визитов'],
    [/^Published • \+(\d+) REP$/,'Опубликовано • +$1 популярности'],
  ]};

/* Whole-text labels from chunks that render English in every UI
   language (RCM headings, audit item 11) plus pattern transforms for
   moderation-log details ("3:permanent", "member ← leader"), counts
   ("387+ Mins") and raw moderation codes. User-content containers
   are already skipped by applyI18n. */
const EXTRA_PHRASES={
 'ENABLED':{ar:'المفعّلة',es:'ACTIVADOS',pt:'ATIVADOS',ru:'ВКЛЮЧЁННЫЕ'},
 'AVAILABLE':{ar:'المتاحة',es:'DISPONIBLES',pt:'DISPONÍVEIS',ru:'ДОСТУПНЫЕ'},
 'TAB ENTRIES (MAX 10)':{ar:'عناصر التبويب (الحد 10)',es:'PESTAÑAS (MÁX. 10)',pt:'ABAS (MÁX. 10)',ru:'ВКЛАДКИ (МАКС. 10)'},
 'DEFAULT PAGES':{ar:'الصفحات الافتراضية',es:'PÁGINAS PREDETERMINADAS',pt:'PÁGINAS PADRÃO',ru:'СТРАНИЦЫ ПО УМОЛЧАНИЮ'},
 'ADD NEW PAGE':{ar:'إضافة صفحة جديدة',es:'AÑADIR PÁGINA',pt:'ADICIONAR PÁGINA',ru:'ДОБАВИТЬ СТРАНИЦУ'},
 'POST TYPES':{ar:'أنواع المنشورات',es:'TIPOS DE PUBLICACIÓN',pt:'TIPOS DE POST',ru:'ТИПЫ ПОСТОВ'},
 'CATEGORIES':{ar:'التصنيفات',es:'CATEGORÍAS',pt:'CATEGORIAS',ru:'КАТЕГОРИИ'},
 'Most Active 24h':{ar:'الأكثر نشاطًا 24 ساعة',es:'Más activos 24 h',pt:'Mais ativos 24 h',ru:'Самые активные за 24 ч'},
 'Most Active 7d':{ar:'الأكثر نشاطًا 7 أيام',es:'Más activos 7 d',pt:'Mais ativos 7 d',ru:'Самые активные за 7 дн.'},
 'VIP LIST':{ar:'قائمة VIP',es:'LISTA VIP',pt:'LISTA VIP',ru:'СПИСОК VIP'},
 'MESSAGE':{ar:'الرسالة',es:'MENSAJE',pt:'MENSAGEM',ru:'СООБЩЕНИЕ'},
 'DELIVERY TIME':{ar:'وقت التسليم',es:'HORA DE ENTREGA',pt:'HORA DE ENTREGA',ru:'ВРЕМЯ ДОСТАВКИ'},
 'ASAP':{ar:'فورًا',es:'CUANTO ANTES',pt:'O QUANTO ANTES',ru:'СРАЗУ'},
 'Learn more':{ar:'اعرف أكثر',es:'Más información',pt:'Saiba mais',ru:'Подробнее'},
 'CURRENT':{ar:'الحالية',es:'ACTUALES',pt:'ATUAIS',ru:'ТЕКУЩИЕ'},
 'HISTORICAL':{ar:'السابقة',es:'ANTERIORES',pt:'ANTERIORES',ru:'ПРОШЛЫЕ'},
 'Status':{ar:'الحالة',es:'Estado',pt:'Status',ru:'Статус'},
 'Exp. Delivery Time':{ar:'وقت التسليم المتوقع',es:'Entrega estimada',pt:'Entrega estimada',ru:'Ожидаемая доставка'},
 'Deeplink':{ar:'الرابط الداخلي',es:'Enlace interno',pt:'Link interno',ru:'Внутренняя ссылка'},
 'Leaderboards':{ar:'لوحات الصدارة',es:'Clasificaciones',pt:'Rankings',ru:'Рейтинги'},
 'Check-In Streaks':{ar:'سلاسل تسجيل الحضور',es:'Rachas de registro',pt:'Sequências de check-in',ru:'Серии отметок'},
 'Hall of Fame':{ar:'قاعة المشاهير',es:'Salón de la fama',pt:'Hall da Fama',ru:'Зал славы'},
 'Quizzes':{ar:'الاختبارات',es:'Cuestionarios',pt:'Questionários',ru:'Викторины'},
 'الشعار Logo':{ar:'الشعار',en:'Logo',es:'Logo',pt:'Logo',ru:'Логотип'},
 'BIO':{ar:'النبذة',es:'BIO',pt:'BIO',ru:'О СЕБЕ'},
 'Music':{ar:'الموسيقى',es:'Música',pt:'Música',ru:'Музыка'},
 'Photos':{ar:'الصور',es:'Fotos',pt:'Fotos',ru:'Фото'},
 'Comments':{ar:'التعليقات',es:'Comentarios',pt:'Comentários',ru:'Комментарии'},
 'Likes':{ar:'الإعجاب',es:'Me gusta',pt:'Curtidas',ru:'Лайки'},
 'Give Props':{ar:'ادعم الكاتب',es:'Dar props',pt:'Dar props',ru:'Поддержать автора'},
 'Say something...':{ar:'قل شيئًا...',es:'Di algo...',pt:'Diga algo...',ru:'Напишите что-нибудь...'},
 'Read more':{ar:'اقرأ المزيد',es:'Leer más',pt:'Leia mais',ru:'Читать далее'},
 'Approved':{ar:'معتمد',es:'Aprobado',pt:'Aprovado',ru:'Одобрено'},
 'Activity':{ar:'النشاط',es:'Actividad',pt:'Atividade',ru:'Активность'},
 'Boosts':{ar:'بوستات',es:'Impulsos',pt:'Impulsos',ru:'Бусты'},
 'Live now':{ar:'مباشر الآن',es:'En vivo ahora',pt:'Ao vivo agora',ru:'Сейчас в эфире'},
 'Live Chatting':{ar:'دردشة مباشرة',es:'Chat en vivo',pt:'Chat ao vivo',ru:'Живой чат'},
 'Counts members with notifications on and a registered phone who were sent the notification. It does not mean they opened it.':
  {ar:'يُحسب الأعضاء المفعّلين للإشعارات والمسجلين بهاتف واللي انرسل لهم الإشعار. ما يعني إنهم فتحوه.',
   es:'Cuenta a los miembros con notificaciones activas y teléfono registrado a quienes se envió el aviso. No significa que lo abrieran.',
   pt:'Conta membros com notificações ativas e telefone registrado que receberam o aviso. Não significa que abriram.',
   ru:'Считаются участники с включёнными уведомлениями и зарегистрированным телефоном, которым отправили уведомление. Это не значит, что они его открыли.'}};
const ROLE_WORDS={member:{ar:'عضو',en:'Member',es:'miembro',pt:'membro',ru:'участник'},
 leader:{ar:'قائد',en:'Leader',es:'líder',pt:'líder',ru:'лидер'},
 curator:{ar:'منسق',en:'Curator',es:'curador',pt:'curador',ru:'куратор'},
 agent:{ar:'الوكيل',en:'Agent',es:'agente',pt:'agente',ru:'агент'}};
const MOD_ACTION_LABELS={
  warning:['تحذير','Warning'],warn:['تحذير','Warning'],strike:['ضربة','Strike'],
  mute:['كتم','Muted'],unmute:['فك كتم','Unmuted'],ban:['حظر','Banned'],unban:['فك حظر','Unbanned'],
  kick:['طرد','Kicked'],'hide-posts':['إخفاء منشورات العضو','Hid member posts'],
  'hide-profile':['إخفاء البروفايل','Profile hidden'],'unhide-profile':['إظهار البروفايل','Profile unhidden'],
  'reset-profile':['إعادة تعيين بروفايل المجتمع','Community profile reset'],
  'restore-profile':['إعادة بروفايل العضو','Member profile restored'],
  'role-leader':['ترقية إلى قائد','Promoted to Leader'],'role-curator':['ترقية إلى منسق','Promoted to Curator'],
  'role-offer-leader':['عرض ترقية إلى قائد','Promotion offer: Leader'],'role-offer-curator':['عرض ترقية إلى منسق','Promotion offer: Curator'],
  'role-offer-agent':['عرض نقل الوكالة','Agency transfer offer'],'role-offer-accepted':['قبل عرض الترقية','Accepted promotion offer'],
  'role-offer-rejected':['رفض عرض الترقية','Rejected promotion offer'],'role-offer-cancelled':['أُلغي عرض الترقية','Promotion offer cancelled'],
  'role-member':['تنزيل إلى عضو','Demoted to Member'],
  'community-update':['غيّر إعدادات المجتمع','Changed community settings'],
  'notify-members':['أرسل إشعارًا للأعضاء','Sent a broadcast'],
  broadcast:['أرسل بثًا','Sent a broadcast'],
  'join-approved':['قبل طلب انضمام','Approved the join request of'],
  'join-accepted':['قبل طلب انضمام','Approved the join request of'],
  'official-event':['أنشأ فعالية رسمية','Created an official event'],
  'community-modules':['غيّر إعدادات المجتمع','Changed the Community settings'],
  'appeal-accepted':['قبل طعنًا','Accepted an appeal'],
  'appeal-rejected':['رفض طعنًا','Rejected an appeal'],
  announcement:['نشر إعلانًا رسميًا','Posted an announcement'],
  'post-hide':['حجب منشورًا','Hid a post'],'post-unhide':['أظهر منشورًا محجوبًا','Unhid a post'],
  'post-pin':['ثبّت منشورًا','Pinned a post'],'post-unpin':['ألغى تثبيت منشور','Unpinned a post'],
  'post-feature':['ميّز منشورًا','Featured a post'],'post-unfeature':['ألغى تمييز منشور','Unfeatured a post'],
  'post-broadcast':['بث منشورًا','Broadcast a post'],
  'post-broadcast-scheduled':['جدول بث منشور','Scheduled a post broadcast'],
  'post-broadcast-cancelled':['ألغى بث منشور مجدول','Cancelled a scheduled post broadcast'],
  'post-broadcast-skipped':['بث منشور ما انرسل','Post broadcast skipped'],
  'comment-hide':['حجب تعليقًا','Hid a comment'],'comment-unhide':['أظهر تعليقًا','Unhid a comment'],
  'comment-delete':['حذف تعليقًا','Deleted a comment'],
  'wiki-approve':['اعتمد مدخل ويكي','Approved a wiki entry'],
  'wiki-add-duplicate':['أضاف مدخل ويكي مكررًا للكاتالوج','Added a duplicate wiki entry'],
  'wiki-folder-create':['أنشأ مجلد ويكي','Created a wiki folder'],
  'wiki-folder-delete':['حذف مجلد ويكي','Deleted a wiki folder'],
  'wiki-move':['نقل مدخل ويكي','Moved a wiki entry'],
  'wiki-replace':['استبدل مدخل ويكي','Replaced a wiki entry'],
  'wiki-contribute':['ساهم في الويكي','Contributed to the wiki'],
  'wiki-background':['غيّر خلفية الويكي','Changed the wiki background'],
  'wiki-pin':['ثبّت مدخل ويكي','Pinned a wiki entry'],
  'developer-role-trial':['تجربة دور مطور','Developer role trial'],
  'developer-role-trial-displace':['تجربة دور مطور (إزاحة الوكيل)','Developer role trial (agent displaced)'],
  'developer-role-trial-restore':['استعادة الدور بعد تجربة المطور','Role restored after developer trial'],
  'developer-add-rep':['إضافة شعبية من المطور','Developer added popularity'],
  'developer-gift-coins':['منحة عملات من المطور','Developer coin grant'],
  'developer-gift-boosts':['منحة بوستات من المطور','Developer boost grant'],
  'developer-announcement':['إعلان عام من المطور','Developer global announcement'],
  'developer-community-theme':['غيّر ثيم المجتمع (مطور)','Developer changed community theme'],
  'developer-wheel-settings':['غيّر إعدادات العجلة (مطور)','Developer changed wheel settings'],
  'developer-ip-ban':['حظر IP من المطور','Developer IP ban'],
  'developer-ip-ban-off':['فك حظر IP من المطور','Developer IP unban'],
  'developer-official-email':['إيميل رسمي من المطور','Developer official email'],
  'ip-ban-captured':['التقط حظر IP','IP ban captured'],
  'room-mute':['كتم في غرفة','Muted in a room'],'room-unmute':['فك كتم في غرفة','Unmuted in a room'],
  'room-kick-permanent':['طرد مؤبد من غرفة','Permanently kicked from a room'],
  'room-transfer-host':['نقل هوست الغرفة','Transferred room host'],
  'room-transfer-host-request':['طلب نقل هوست الغرفة','Requested room host transfer'],
  'community-delete-request':['طلب حذف المجتمع','Requested community deletion'],
  'community-delete-approved':['وافق على حذف المجتمع','Approved community deletion'],
  'community-delete-accepted':['قبل حذف المجتمع','Accepted community deletion'],
  'community-delete-rejected':['رفض حذف المجتمع','Rejected community deletion'],
  'community-delete-replied':['رد على طلب حذف المجتمع','Replied to community deletion request'],
  'community-listing-submit':['طلب إدراج المجتمع','Submitted community for listing'],
  'backup-restore-community':['استرجع مجتمعًا من نسخة احتياطية','Restored community from backup'],
  'trash-restore':['استرجع من سلة المحذوفات','Restored from trash'],
  'trash-purge':['حذف نهائي من سلة المحذوفات','Purged from trash'],
  'wallet-limits':['غيّر حدود محفظة المجتمع','Changed community wallet limits'],
  'boost-frame-unlocked':['فتح إطار بوست','Unlocked a boost frame'],
  'streak-repair':['صلّح سلسلة الحضور','Repaired check-in streak'],
  'store-creator-payout':['دفعة لصانع بالمتجر','Store creator payout'],
  'support-start':['بدأ جلسة دعم','Started a support session'],
  'support-resolve':['حل تذكرة دعم','Resolved a support ticket'],
  'support-escalate':['صعّد تذكرة دعم','Escalated a support ticket'],
  'support-desk-claim':['استلم تذكرة دعم','Claimed a support ticket'],
  'role-coordinator':['عيّن منسقًا عامًا','Made coordinator'],
  'role-coordinator-off':['أزال منسقًا عامًا','Removed coordinator'],
  'join-rejected':['رفض طلب انضمام','Rejected the join request of'],
  'welcome-message':['غيّر رسالة الترحيب','Changed the welcome message'],
  'role-badge-colors':['غيّر ألوان الألقاب','Changed title colors'],
  'transfer-agent':['نقل وكالة المجتمع','Transferred community agency'],
  'transfer-leadership':['نقل القيادة','Transferred leadership'],
  'post-delete':['حذف منشورًا','Deleted a post'],'post-edit':['عدّل منشورًا','Edited a post'],
  'message-delete':['حذف رسالة لدى الجميع','Deleted a message for everyone'],
  'room-kick':['طرد من غرفة','Kicked from a room'],'room-kick-unban':['رفع طرد مؤبد من غرفة','Lifted permanent room kick'],'room-create':['أنشأ غرفة','Created a room'],
  'room-delete':['حذف غرفة','Deleted a room'],'room-update':['عدّل غرفة','Updated a room'],
  'room-clear-all':['مسح شات غرفة للجميع','Cleared a room chat for everyone'],
  'community-layout':['غيّر ترتيب الصفحات','Changed page layout'],
  'community-page-delete':['حذف صفحة مخصصة','Deleted a custom page'],
  'community-tab-delete':['حذف صفحة من المجتمع','Deleted a community page'],
  'community-tab-restore':['استرجع صفحة محذوفة','Restored a deleted page'],
  'wiki-reject':['رفض مدخل ويكي','Rejected a wiki entry'],
  'report-resolved':['حل بلاغًا','Resolved a report'],'report-dismissed':['أغلق بلاغًا','Dismissed a report'],
  boost:['دعم المجتمع ببوست','Boosted the community'],
  'member-titles':['عدّل ألقاب العضو','Edited member titles'],
  'feature-member':['ميّز هذا العضو','Featured this member'],
  'unfeature-member':['ألغى تمييز العضو','Unfeatured this member'],
  leave:['غادر المجتمع','Left the community']};
function modActionLabel(a){const x=MOD_ACTION_LABELS[a];if(x)return L(x[0],x[1]);
  /* Unknown code: never show the raw slug — humanize it. */
  const words=String(a||'').split('-').filter(Boolean);
  if(lang==='ar')return 'إجراء إشرافي';
  return words.map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ')||String(a||'');}
function translateExtraPhrase(trimmed){
  const extra=EXTRA_PHRASES[trimmed];
  if(extra)return extra[lang]||trimmed;
  let out=trimmed,changed=false;
  /* Raw moderation codes anywhere they surface as text. */
  try{if(MOD_ACTION_LABELS[trimmed])return modActionLabel(trimmed);}catch(e){}
  /* "3:permanent" / "68:temporary" moderation details. */
  out=out.replace(/(\d+):(permanent|temporary)\b/g,(m,n,kind)=>{
    changed=true;
    const word=kind==='permanent'
      ?L('دائم','permanent','permanente','permanente','навсегда')
      :L('مؤقت','temporary','temporal','temporário','временно');
    return n+' ('+word+')';});
  /* "member ← leader" role-change details. */
  out=out.replace(/\b(member|leader|curator|agent) ← (member|leader|curator|agent)\b/g,
    (m,a,b)=>{changed=true;
      const ra=ROLE_WORDS[a][lang]||a,rb=ROLE_WORDS[b][lang]||b;
      return ra+' ← '+rb;});
  /* "387+ Mins" time-spent counts. */
  out=out.replace(/(\d+)\+ Mins\b/g,(m,n)=>{changed=true;
    return n+'+ '+(lang==='ar'?arPlural(+n,'دقيقة','دقيقتان','دقائق','دقيقة')
      :lang==='es'?'min':lang==='pt'?'min':lang==='ru'?'мин':'Mins');});
  /* "12,000 REP" thresholds. */
  if(lang==='ar')out=out.replace(/([\d,]+) REP\b/g,(m,n)=>{changed=true;return n+' شعبية';});
  /* "Live · 0" chat filter chip. */
  out=out.replace(/^Live · (\d+)$/,(m,n)=>{changed=true;
    return L('مباشر','Live','En vivo','Ao vivo','Эфир')+' · '+n;});
  /* "12 Members" community-info count. */
  out=out.replace(/^(\d+) Members$/,(m,n)=>{changed=true;
    return n+' '+(lang==='ar'?arPlural(+n,'عضو','عضوان','أعضاء','عضوًا')
      :L('أعضاء','Members','miembros','membros','участников'));});
  /* English words left inside Arabic sentences ("Edit للحذف"). */
  if(lang==='ar'&&/[\u0600-\u06FF]/.test(out)){
    out=out.replace(/\bEdit\b/g,()=>{changed=true;return '«تعديل»';});
    out=out.replace(/\bMy Chats\b/g,()=>{changed=true;return 'دردشاتي';});
    out=out.replace(/\bHistory\b/g,()=>{changed=true;return 'السجل';});
    out=out.replace(/\bJoin Chat\b/g,()=>{changed=true;return 'انضم للدردشة';});
    out=out.replace(/\bStart Chat\b/g,()=>{changed=true;return 'ابدأ الدردشة';});
  }
  return changed?out:undefined;
}
function translatePhrase(s){
  if(!s)return s;
  const trimmed=s.trim(); if(!trimmed)return s;
  /* Fast path: most rendered text is already Arabic UI copy. Without a
     Latin letter there is nothing for the phrase maps/patterns to do,
     and this runs over every text node of every render. */
  if(lang==='ar'&&!/[A-Za-z]/.test(trimmed))return s;
  if(!/[A-Za-z\u0600-\u06FF\u0400-\u04FF]/.test(trimmed))return s;
  const extra=translateExtraPhrase(trimmed);
  if(extra!==undefined&&extra!==trimmed){
    const lead=s.slice(0,s.length-s.trimStart().length),tail=s.slice(s.trimEnd().length);
    return lead+extra+tail;
  }
  const map=lang==='en'?PHRASE_TO_EN:PHRASE_TO_AR;
  let out=lang==='es'?(PHRASES_ES[trimmed]||PHRASES_ES[PHRASE_TO_EN[trimmed]]||PHRASE_TO_EN[trimmed]):lang==='pt'?(PHRASES_PT[trimmed]||PHRASES_PT[PHRASE_TO_EN[trimmed]]||L_PT[trimmed]||L_PT[PHRASE_TO_EN[trimmed]]||PHRASE_TO_EN[trimmed]):lang==='ru'?(PHRASES_RU[trimmed]||PHRASES_RU[PHRASE_TO_EN[trimmed]]||L_RU[trimmed]||L_RU[PHRASE_TO_EN[trimmed]]||PHRASE_TO_EN[trimmed]):map[trimmed];
  if(out===undefined){
    for(const [reEn,toEn,reAr,toAr] of PHRASE_PATTERNS){
      const re=lang==='ar'?reAr:reEn,rep=lang==='ar'?toAr:toEn;
      if(re.test(trimmed)){out=trimmed.replace(re,rep);break;}
    }
  }
  if((out===undefined||out===trimmed)&&PHRASE_PATTERNS_X[lang]){
    for(const [re,rep] of PHRASE_PATTERNS_X[lang]){
      if(re.test(trimmed)){out=trimmed.replace(re,rep);break;}
      const en=PHRASE_TO_EN[trimmed];
      if(en&&re.test(en)){out=en.replace(re,rep);break;}
    }
  }
  if(out===undefined||out===trimmed)return s;
  const lead=s.slice(0,s.length-s.trimStart().length),tail=s.slice(s.trimEnd().length);
  return lead+out+tail;
}
const I18N_SKIP='script,style,textarea,[data-no-i18n],.bubble,.comment,.post h3,.post p,.profile2-name,.profile2-bio,.note-bubble,.comm-card-name,.room-banner .rb-name,.room-banner .rb-sub,.msg-row .who';
let i18nApplying=false;
function applyI18n(root){
  if(i18nApplying||!root)return;
  if(root.nodeType===1&&root.closest&&root.closest(I18N_SKIP))return;
  i18nApplying=true;
  try{
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes=[]; let n;
    while((n=walker.nextNode()))nodes.push(n);
    const skipCache=new Map();
    for(const node of nodes){
      const parent=node.parentElement;
      if(!parent)continue;
      let skip=skipCache.get(parent);
      if(skip===undefined){skip=!!parent.closest(I18N_SKIP);skipCache.set(parent,skip);}
      if(skip)continue;
      const next=translatePhrase(node.nodeValue);
      if(next!==node.nodeValue)node.nodeValue=next;
    }
    root.querySelectorAll&&root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el=>{
      if(el.closest(I18N_SKIP))return;
      for(const attr of ['placeholder','title','aria-label']){
        const v=el.getAttribute(attr); if(!v)continue;
        const next=translatePhrase(v);
        if(next!==v)el.setAttribute(attr,next);
      }
    });
    if(typeof syncLanguageSwitchers==='function')syncLanguageSwitchers();
  }finally{i18nApplying=false;}
}
let i18nQueued=false;const i18nRoots=new Set();
const i18nObserver=new MutationObserver(muts=>{
  if(i18nApplying)return;
  for(const m of muts){
    if(m.type==='characterData'){if(lang==='ar'&&!/[A-Za-z]/.test(m.target.nodeValue||''))continue;if(m.target.parentElement)i18nRoots.add(m.target.parentElement);}
    else for(const n of m.addedNodes)if(n.nodeType===1)i18nRoots.add(n);
  }
  if(i18nQueued||!i18nRoots.size)return; i18nQueued=true;
  requestAnimationFrame(()=>{i18nQueued=false;const roots=[...i18nRoots];i18nRoots.clear();
    for(const r of roots)if(r.isConnected&&!roots.some(o=>o!==r&&o.contains&&o.contains(r)))applyI18n(r);});
});
/* Splash texts follow the chosen app language (ar/en/es) — except the
   dua, which always stays in Arabic and is never translated. */
function applySplashLanguage(){
  const sp=document.getElementById('splash');if(!sp)return;
  const t={ar:['التطبيق الأفضل','أهلك وناسك هنا'],
           en:['The best app','Your people are here'],
           es:['La mejor app','Tu gente está aquí'],
           pt:['O melhor app','Sua gente está aqui'],
           ru:['Лучшее приложение','Ваши люди здесь']}[lang];
  if(!t)return;
  const best=sp.querySelector('.splash-best'),tag=sp.querySelector('.splash-tag');
  if(best)best.textContent=t[0];
  if(tag)tag.textContent=t[1];
}
function applyLanguageDirection(){
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  applySplashLanguage();
}
function flagSrc(code){if(code==='ar')return '/flag-sa.webp';if(code==='es')return '/flag-es.webp';if(code==='pt')return '/flag-br.webp';if(code==='ru')return '/flag-ru.webp';return '/flag-us.webp';}
function flagSvg(code){
  /* The actual flags (Palestine for Arabic in Ruckus, Spain coat of arms,
     US stars), served as cached images — never system emoji. */
  return `<img decoding="async" class="flag" src="${flagSrc(code)}" alt="" aria-hidden="true" draggable="false">`;
}
/* Flag switchers: inside the app they switch the SECTION. On the
   auth (login/signup) screen the switcher is for the APP LANGUAGE
   only — it shows the interface language and changes just that,
   never the section. */
function languageSwitcherHtml(kind){
  const app=kind==='app',cur=app?lang:section;
  const label=app?L('لغة التطبيق','App language','Idioma de la app'):L('القسم','Section','Sección');
  const opt=(code,name)=>`<button type="button" class="lang-dd-opt${cur===code?' on':''}" role="option" data-lang="${code}" aria-selected="${cur===code}" onclick="pickLanguage(this,'${code}')">${flagSvg(code)}<span class="lang-dd-name">${name}</span><span class="lang-dd-check">${cur===code?'✓':''}</span></button>`;
  return `<div class="lang-dd" data-no-i18n data-switcher="${app?'app':'section'}">
    <button type="button" class="lang-dd-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}: ${cur==='ar'?'العربية':cur==='es'?'Español':cur==='pt'?'Português':cur==='ru'?'Русский':'English'}" onclick="toggleLangMenu(this)"><span class="lang-dd-cur" data-lang-cur="${cur}">${flagSvg(cur)}</span><svg class="lang-dd-chev" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 9 7 7 7-7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <div class="lang-dd-menu" role="listbox" aria-label="${label}" hidden>${opt('ar','العربية')}${opt('en','English')}${opt('es','Español')}${opt('pt','Português')}${opt('ru','Русский')}</div></div>`;
}
function closeLangMenus(except){
  document.querySelectorAll('.lang-dd.open').forEach(dd=>{
    if(dd===except)return;
    dd.classList.remove('open');
    const m=dd.querySelector('.lang-dd-menu');if(m)m.hidden=true;
    const b=dd.querySelector('.lang-dd-btn');if(b)b.setAttribute('aria-expanded','false');
  });
}
function positionLangMenu(dd){
  const m=dd.querySelector('.lang-dd-menu');if(!m||m.hidden)return;
  m.style.left='';m.style.right='';
  const ddRect=dd.getBoundingClientRect(),mRect=m.getBoundingClientRect();
  const margin=8,vw=document.documentElement.clientWidth||window.innerWidth;
  let left=ddRect.right-mRect.width; /* align menu end with button end */
  left=Math.max(margin,Math.min(left,vw-mRect.width-margin));
  m.style.right='auto';m.style.left=(left-ddRect.left)+'px';
}
function toggleLangMenu(btn){
  const dd=btn.closest('.lang-dd');if(!dd)return;
  const open=!dd.classList.contains('open');
  closeLangMenus(dd);
  dd.classList.toggle('open',open);
  const m=dd.querySelector('.lang-dd-menu');if(m)m.hidden=!open;
  btn.setAttribute('aria-expanded',String(open));
  if(open)positionLangMenu(dd);
}
window.addEventListener('resize',()=>closeLangMenus());
function pickLanguage(el,code){
  closeLangMenus();
  const dd=el&&el.closest?el.closest('.lang-dd'):null;
  if(dd&&dd.dataset.switcher==='app'){
    /* Auth screen: app language only, section untouched. Don't save
       onto a signed-in account when adding another account — the
       choice applies to the account that signs in (bootApp). */
    langChosenOnAuth=true;
    setLanguage(code,{save:false});
    return;
  }
  setSection(code);
}
function syncLanguageSwitchers(){
  document.querySelectorAll('.lang-dd').forEach(dd=>{
    const app=dd.dataset.switcher==='app',val=app?lang:section;
    const cur=dd.querySelector('.lang-dd-cur');if(cur&&cur.dataset.langCur!==val){cur.dataset.langCur=val;cur.innerHTML=flagSvg(val);}
    const btn=dd.querySelector('.lang-dd-btn');
    if(btn)btn.setAttribute('aria-label',(app?L('لغة التطبيق','App language','Idioma de la app'):L('القسم','Section','Sección'))+': '+(val==='ar'?'العربية':val==='es'?'Español':val==='pt'?'Português':val==='ru'?'Русский':'English'));
    dd.querySelectorAll('.lang-dd-opt').forEach(o=>{
      const on=o.dataset.lang===val;
      o.classList.toggle('on',on);o.setAttribute('aria-selected',String(on));
      const chk=o.querySelector('.lang-dd-check');if(chk)chk.textContent=on?'✓':'';
    });
  });
}
document.addEventListener('click',e=>{
  if(!e.target.closest||!e.target.closest('.lang-dd'))closeLangMenus();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeLangMenus();
});
function languageRowHtml(){
  return `<div class="lang-row"><span style="font-weight:800;font-size:calc(13px*var(--fs,1))">${L('القسم','Section','Sección')}</span>${languageSwitcherHtml()}</div>`;
}
let langSaveSeq=0,langRenderSeq=0;
/* App language only (profile settings): interface + direction change,
   the section and everything in it stay exactly as they are. */
async function setLanguage(next,opts={}){
  if(!['ar','en','es','pt','ru'].includes(next))return;
  const changed=next!==lang;
  lang=next;
  await ensureLangDict(lang);
  try{localStorage.setItem('saudimino-lang',lang);}catch(e){}
  applyLanguageDirection();
  closeLangMenus();
  syncLanguageSwitchers();
  if(typeof syncGlobalNav==='function')syncGlobalNav();
  applyI18n(document.body);
  const pl=document.querySelector('#privacyLink');if(pl)pl.href='/privacy?lang='+lang;
  if(typeof me!=='undefined'&&me){
    if(opts.save!==false)me.language=lang;
    if(opts.save!==false){
      const seq=++langSaveSeq;
      try{const d=await post('/api/profile/language',{language:lang});
        if(seq===langSaveSeq&&d.user){const keepLang=lang,keepSection=section;me=d.user;me.language=keepLang;me.section=keepSection;}}
      catch(e){/* device choice already applied */}
    }
  }
  if(changed&&opts.rerender!==false){
    const seq=++langRenderSeq;
    try{
      if(typeof me!=='undefined'&&me){
        if(typeof drawerHtmlCache!=='undefined')drawerHtmlCache.clear();
        if(document.querySelector('.gp-page')&&typeof openGlobalProfile==='function'&&!isCommunityLocked()){
          await openGlobalProfile(me.id,{keepScroll:true});
        }else if(typeof render==='function')await render();
      }else if(typeof guestExploreActive!=='undefined'&&guestExploreActive&&typeof renderGuestExplore==='function'){
        await renderGuestExplore();
      }else if(typeof renderAuth==='function'&&document.querySelector('#email')){
        const vals={name:($('#name')||{}).value||'',email:($('#email')||{}).value||'',pass:($('#pass')||{}).value||'',
          signup:!!($('#name')&&!$('#name').classList.contains('hidden'))};
        renderAuth();
        if($('#name'))$('#name').value=vals.name;
        if($('#email'))$('#email').value=vals.email;
        if($('#pass'))$('#pass').value=vals.pass;
        if(vals.signup&&$('#sw'))$('#sw').click();
      }
    }catch(e){/* in-place translation already applied */}
    syncLanguageSwitchers();
  }
}
/* Section switch (flag switchers): communities/chats/notifications
   switch to the new section only; the app language never changes
   with the section — it changes only from "App language". */
/* Section-switch animation (approved preview): the new section's
   actual flag drops in big from above the screen, settles in the
   middle with «القسم / العربية» (or SECTION / English, SECCIÓN /
   Español) under it, holds, then fades and rises away revealing
   the new section underneath. ~2s total; the switch itself runs
   underneath while it plays. */
let sectionSwitchVeilSeq=0;
function showSectionSwitchAnimation(code){
  const meta={ar:{small:'القسم',big:'العربية',accent:'#22c55e',dir:'rtl'},
              en:{small:'SECTION',big:'English',accent:'#2ea6ff',dir:'ltr'},
              es:{small:'SECCIÓN',big:'Español',accent:'#f5c542',dir:'ltr'},
              pt:{small:'SEÇÃO',big:'Português',accent:'#22c55e',dir:'ltr'},
              ru:{small:'РАЗДЕЛ',big:'Русский',accent:'#a78bfa',dir:'ltr'}}[code];
  if(!meta)return Promise.resolve();
  const seq=++sectionSwitchVeilSeq;
  document.querySelectorAll('.section-switch-veil').forEach(el=>el.remove());
  const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const veil=document.createElement('div');
  veil.className='section-switch-veil';
  veil.setAttribute('data-no-i18n','');
  veil.setAttribute('aria-hidden','true');
  veil.style.setProperty('--ssw-accent',meta.accent);
  let sparks='';
  for(let k=0;k<14;k++)sparks+=`<span class="ssw-spark" style="--a:${Math.round(k*360/14)}deg"></span>`;
  veil.innerHTML=`<div class="ssw-glow"></div>${sparks}
    <div class="ssw-card" dir="${meta.dir}">
      <img decoding="async" class="ssw-flag" src="${flagSrc(code)}" alt="" draggable="false">
      <div class="ssw-small">${meta.small}</div>
      <div class="ssw-big">${meta.big}</div>
      <div class="ssw-line"></div>
    </div>`;
  document.body.appendChild(veil);
  requestAnimationFrame(()=>requestAnimationFrame(()=>veil.classList.add('in')));
  const hold=reduced?650:1500;
  return new Promise(resolve=>{
    setTimeout(()=>{
      if(seq!==sectionSwitchVeilSeq){resolve();return;}
      veil.classList.add('out');
      setTimeout(()=>{veil.remove();resolve();},reduced?60:520);
    },hold);
  });
}

async function setSection(next,opts={}){
  if(!['ar','en','es','pt','ru'].includes(next))return;
  const changed=next!==section;
  if(changed&&typeof algoliaCfg!=='undefined'){algoliaCfg=null;algoliaCfgAt=0;}
  /* Big-flag drop animation for a real user section switch (flag
     switchers only — entering a community never switches section);
     re-picking the same section doesn't play it. */
  const switchAnim=(changed&&opts.rerender!==false&&opts.animate!==false)
    ?showSectionSwitchAnimation(next):null;
  section=next;
  try{localStorage.setItem('saudimino-section',section);}catch(e){}
  closeLangMenus();
  syncLanguageSwitchers();
  if(typeof syncGlobalNav==='function')syncGlobalNav();
  applyI18n(document.body);
  if(typeof me!=='undefined'&&me){
    me.section=section;me.language=lang;
    if(opts.save!==false){
      const seq=++langSaveSeq;
      try{const d=await post('/api/profile/section',{section});
        if(seq===langSaveSeq&&d.user){const keepLang=lang,keepSection=section;me=d.user;me.language=keepLang;me.section=keepSection;}}
      catch(e){/* device choice already applied */}
    }
  }
  if(changed&&opts.rerender!==false){
    const seq=++langRenderSeq;
    try{
      if(typeof me!=='undefined'&&me){
        if(typeof closeSheet==='function')closeSheet();
        if(typeof closeDrawer==='function')closeDrawer();
        if(typeof drawerHtmlCache!=='undefined')drawerHtmlCache.clear();
        if(typeof apiCacheClear==='function')apiCacheClear();
        boot=null;bannerIdx=0;
        if(typeof isCommunityLocked==='function'&&isCommunityLocked()
           &&typeof exitCommunityMode==='function'){
          exitCommunityMode('discover');
        }else{
          if(typeof resetNavToTab==='function')resetNavToTab(tab||'discover');
          if(typeof render==='function')await render();
        }
        if(seq===langRenderSeq)window.scrollTo(0,0);
      }else if(typeof guestExploreActive!=='undefined'&&guestExploreActive&&typeof renderGuestExplore==='function'){
        if(typeof apiCacheClear==='function')apiCacheClear();
        bannerIdx=0;guestExploreCat='';
        await renderGuestExplore(true);
        if(seq===langRenderSeq)window.scrollTo(0,0);
      }else if(typeof renderAuth==='function'&&document.querySelector('#email')){
        const vals={name:($('#name')||{}).value||'',email:($('#email')||{}).value||'',pass:($('#pass')||{}).value||'',
          signup:!!($('#name')&&!$('#name').classList.contains('hidden'))};
        renderAuth();
        if($('#name'))$('#name').value=vals.name;
        if($('#email'))$('#email').value=vals.email;
        if($('#pass'))$('#pass').value=vals.pass;
        if(vals.signup&&$('#sw'))$('#sw').click();
      }
    }catch(e){/* in-place translation already applied */}
    syncLanguageSwitchers();
  }
  if(switchAnim)await switchAnim;
}
function appLanguageName(code){return code==='ar'?'العربية':code==='es'?'Español':code==='pt'?'Português':code==='ru'?'Русский':'English';}
function appLanguageRowHtml(back){
  if(back==='global-menu')return `<button type="button" class="profile-menu-row gp-menu-row" data-profile-menu="app-language" data-app-language onclick="openAppLanguagePicker('global-menu')"><span class="gp-menu-ic">${icon('globe',40,'#15803d')}</span><span class="gp-menu-label">${L('لغة التطبيق','App language','Idioma de la app')}</span><span class="gp-menu-value" data-no-i18n>${appLanguageName(lang)}</span><span class="gp-menu-chev" aria-hidden="true">${lang==='ar'?'‹':'›'}</span></button>`;
  const inCommunity=back!=null&&back!=='global';
  if(inCommunity)return `<button type="button" class="profile-menu-row gp-menu-row" data-profile-menu="app-language" data-app-language onclick="openAppLanguagePicker(${back})"><span class="gp-menu-ic">${icon('globe',40,'#15803d')}</span><span class="gp-menu-label">${L('لغة التطبيق','App language','Idioma de la app')}</span><span class="gp-menu-value" data-no-i18n>${appLanguageName(lang)}</span><span class="gp-menu-chev" aria-hidden="true">${lang==='ar'?'‹':'›'}</span></button>`;
  return `<button type="button" class="sheet-item" data-app-language onclick="openAppLanguagePicker('global')" style="display:flex;align-items:center;gap:10px;background:#22c55e26;border:1.5px solid #22c55e;border-radius:8px;margin:8px 0;font-size:calc(15px*var(--fs,1));min-height:52px">
    <span style="flex:1;text-align:start;font-weight:800">${L('لغة التطبيق','App language','Idioma de la app')}</span>
    <span data-no-i18n style="display:inline-flex;align-items:center;gap:7px;font-weight:700">${flagSvg(lang)}${appLanguageName(lang)}</span>
    <span aria-hidden="true">${lang==='ar'?'‹':'›'}</span></button>`;
}
function openAppLanguagePicker(back){
  const white=true; /* owner 2026-12-25: language sheet white from search/settings too */
  const opt=(code)=>`<button type="button" class="sheet-item" data-app-lang-opt="${code}" onclick="pickAppLanguage('${code}')" style="display:flex;align-items:center;gap:10px;${lang===code?'background:#22c55e26;border:1.5px solid #22c55e;border-radius:8px;':''}">
    <span data-no-i18n style="display:inline-flex;align-items:center;gap:8px;flex:1;text-align:start;font-weight:700">${flagSvg(code)}${appLanguageName(code)}</span>
    ${lang===code?'<span style="color:#22c55e;font-weight:900">✓</span>':''}</button>`;
  openSheet(`<h3>${L('لغة التطبيق','App language','Idioma de la app')}</h3>
   ${opt('ar')}${opt('en')}${opt('es')}${opt('pt')}${opt('ru')}
   <p class="muted" style="text-align:center;margin-top:10px">${L('قسمك الحالي يبقى كما هو — تتغير لغة الواجهة فقط.','Your current section stays as it is — only the interface language changes.','Tu sección actual no cambia: solo cambia el idioma de la interfaz.')}</p>
   <button class="sheet-item" onclick="${back==='global-menu'?'globalProfileMenu(me.id)':back!=null&&back!=='global'?`profileSelfMenu(${back})`:'globalProfileSettings()'}">${L('رجوع','Back','Volver')}</button>`,null,white);
}
async function pickAppLanguage(code){
  closeSheet();
  await setLanguage(code);
}
function toggleLanguage(){const order=['ar','en','es','pt','ru'];setSection(order[(order.indexOf(section)+1)%order.length]);}
/* App themes: identity Ruckus (default) has the six approved
   themes — blue is the default for everyone and visitors, the other
   four are member picks saved on the account. Legacy identity
   (developer toggle) restores the original Current default and the
   ten old identity themes; each identity keeps its own saved pick,
   so toggling back and forth loses nothing. */
const APP_THEME_KEYS=['pastel','jeddah','sadu','oasis','riyadh','paper','lemon','trustblue','desert','natgreen'];
const RUCKUS_THEME_KEYS=['rk-blue','rk-hotpink','rk-magenta','rk-coral','rk-night','rk-green'];
const RUCKUS_THEMES={
 'rk-blue':{name:['الأزرق الأساسي','Base Blue','Azul base','Azul base','Базовый синий'],desc:['الأساسي الافتراضي للكل','The default for everyone','El predeterminado','O padrão para todos','Стандарт для всех'],bg:'#0d1526',surface:'#16213a',primary:'#2563eb',accent:'#60a5fa',text:'#f8fafc',muted:'#b9c6e4'},
 'rk-hotpink':{name:['وردي صارخ','Hot Pink','Rosa intenso','Rosa choque','Яркий розовый'],desc:['طاقة ومرح صارخ','Loud energy and fun','Energía y diversión','Energia e diversão','Энергия и веселье'],bg:'#1e0714',surface:'#2e0e20',primary:'#db2777',accent:'#f9a8d4',text:'#fff5f9',muted:'#ebc3d6'},
 'rk-magenta':{name:['بنفسجي ماجنتا','Magenta Violet','Violeta magenta','Violeta magenta','Маджента-фиолет'],desc:['أقرب لروح Ruckus','Closest to the Ruckus spirit','El más Ruckus','O mais Ruckus','Ближе всего к духу Ruckus'],bg:'#170826',surface:'#241038',primary:'#a21caf',accent:'#e879f9',text:'#faf5ff',muted:'#d8c7f2'},
 'rk-coral':{name:['أحمر مرجاني','Coral Red','Rojo coral','Vermelho coral','Коралловый красный'],desc:['دافئ وجريء','Warm and bold','Cálido y atrevido','Quente e ousado','Тёплый и смелый'],bg:'#1f0a08',surface:'#2e1210',primary:'#e63b2e',accent:'#fca5a5',text:'#fff7f5',muted:'#f0c9c2'},
 'rk-night':{name:['بنفسجي غامق ليلي','Night Violet','Violeta nocturno','Violeta noturno','Ночной фиолет'],desc:['أريح لليل','Easiest at night','Ideal de noche','Ideal à noite','Удобнее ночью'],bg:'#0b0618',surface:'#17102b',primary:'#7c3aed',accent:'#a78bfa',text:'#f5f3ff',muted:'#c9bee8'},
 'rk-green':{name:['أخضر ليلي','Night Green','Verde nocturno','Verde noturno','Ночной зелёный'],desc:['أخضر سعودي هادي','Calm Saudi green','Verde saudí sereno','Verde saudita sereno','Спокойный саудовский зелёный'],bg:'#051a14',surface:'#0f3a2c',primary:'#0b8a5f',accent:'#6ee7b7',text:'#f2fdf7',muted:'#b7dccb'}};
const siteDefaultTheme='';
let appIdentity=(function(){try{return localStorage.getItem('app-identity')==='legacy'?'legacy':'ruckus';}catch(e){return 'ruckus';}})();
const identityRuckus=()=>appIdentity==='ruckus';
function effectiveAppTheme(){
  if(identityRuckus())return RUCKUS_THEME_KEYS.includes(appSettings.appTheme)?appSettings.appTheme:'rk-blue';
  return appSettings.legacyThemeSet&&APP_THEME_KEYS.includes(appSettings.legacyTheme)?appSettings.legacyTheme:'';
}
/* Ready-made identity themes from the identity file — now public:
   every member picks their own in Appearance. Colors are the file palettes. */
const DEV_THEME_PRESETS={
 sadu:{name:['سدو حديث','Modern Sadu','Sadu moderno'],desc:['تراثي جريء ودافئ','Bold, warm heritage','Herencia cálida'],
  bg:'#171310',surface:'#241c16',primary:'#d64c38',accent:'#e8b34b',text:'#f7efe3',muted:'#c9b8a3',gradient:'#e8b34b'},
 oasis:{name:['واحة','Oasis','Oasis'],desc:['هادئ وطبيعي ومرحّب','Calm, natural, welcoming','Calmo y natural'],
  bg:'#f4f1e4',surface:'#ffffff',primary:'#177e5a',accent:'#0d7d8c',text:'#17352a',muted:'#52665c',gradient:'#0d7d8c'},
 riyadh:{name:['ليل الرياض','Riyadh Night','Noche de Riad'],desc:['أفق مضيء وسهر','City lights and late nights','Luces de la ciudad'],
  bg:'#0b0d12',surface:'#161a22',primary:'#f5b301',accent:'#3ec6e0',text:'#f4f6f8',muted:'#9aa5b1',gradient:'#3ec6e0'},
 paper:{name:['ورق وحبر','Paper & Ink','Papel y tinta'],desc:['كتابة وثقافة بهدوء','Calm writing and culture','Escritura y cultura'],
  bg:'#faf6ec',surface:'#ffffff',primary:'#1a1a1a',accent:'#b5341f',text:'#1a1a1a',muted:'#6b6257',gradient:'#b5341f'},
 lemon:{name:['ليمون كهربائي','Electric Lemon','Limón eléctrico'],desc:['طاقة شبابية صريحة','Bold youthful energy','Energía juvenil'],
  bg:'#101408',surface:'#1b210e',primary:'#b6f09c',accent:'#d8ff3e',text:'#f2f7e8',muted:'#a9b894',gradient:'#d8ff3e'},
 trustblue:{name:['أزرق موثوق','Trust Blue','Azul de confianza'],desc:['وضوح وأمان ومهنية','Clear, safe, professional','Claro y profesional'],
  bg:'#f2f6fc',surface:'#ffffff',primary:'#1450b4',accent:'#007a5c',text:'#12263a',muted:'#4f6070',gradient:'#007a5c'},
 desert:{name:['صحراء ذهبية','Golden Desert','Desierto dorado'],desc:['فخامة رملية هادئة','Calm sandy luxury','Lujo arenoso'],
  bg:'#221708',surface:'#33230f',primary:'#d9a441',accent:'#e4572e',text:'#fbf3e2',muted:'#cbb28a',gradient:'#e4572e'},
 natgreen:{name:['أخضر وطني حديث','Modern National Green','Verde nacional moderno'],desc:['وطنية راسخة بهدوء','Calm, rooted national pride','Orgullo nacional'],
  bg:'#04301f',surface:'#0a4530',primary:'#1a9e5f',accent:'#e8c766',text:'#f2faf4',muted:'#a9cbb6',gradient:'#e8c766'},
 pastel:{name:['باستيل ناعم','Soft Pastel','Pastel suave'],desc:['لطيف وودود وخفيف','Gentle, friendly, light','Suave y ligero'],
  bg:'#fff6f1',surface:'#ffffff',primary:'#b83a5f',accent:'#6d5bd0',text:'#3a2e3f',muted:'#6e5a72',gradient:'#6d5bd0'},
 jeddah:{name:['بحر جدة','Jeddah Sea','Mar de Yeda'],desc:['منعش وشبابي وساحلي','Fresh, youthful, coastal','Fresco y costero'],
  bg:'#062a3a',surface:'#0b3d52',primary:'#0e93a8',accent:'#e85d3d',text:'#effafc',muted:'#a8cbd3',gradient:'#062a3a'}};
function appThemeName(key){
  if(RUCKUS_THEMES[key])return L(...RUCKUS_THEMES[key].name);
  return key&&typeof DEV_THEME_PRESETS!=='undefined'&&DEV_THEME_PRESETS[key]
    ?L(...DEV_THEME_PRESETS[key].name):L('الحالي','Current','Actual');
}
function themeCardsHtml(cur,handler){
  const palettes=identityRuckus()?RUCKUS_THEMES
    :{'':{bg:'#120d2e',surface:'#211850',primary:'#7c3aed',accent:'#a855f7',text:'#ffffff',muted:'#b9b3e6'},
      ...DEV_THEME_PRESETS};
  const card=(key,name)=>{
    const p=palettes[key],selected=cur===key;
    return `<button type="button" class="theme-phone ${selected?'on':''}" onclick="${handler}('${key}')" title="${name}" aria-label="${name}" aria-pressed="${selected}">
      <span class="theme-phone-screen" style="--tp-primary:${p.primary};--tp-bg:${p.bg}">
        <span class="theme-phone-notch"></span>
        ${identityRuckus()?`<img decoding="async" class="theme-phone-logo" src="/ruckus-logo-${RUCKUS_LOGO_BY_THEME[key]||'blueviolet'}.webp" alt="" aria-hidden="true">`:''}
        <span class="theme-phone-check">${icon('check',13)}</span>
        <span class="theme-phone-home"></span>
      </span>
    </button>`;};
  if(identityRuckus())return `<div class="theme-phone-grid">
      ${RUCKUS_THEME_KEYS.map(k=>card(k,L(...RUCKUS_THEMES[k].name))).join('')}
    </div>`;
  return `<div class="theme-phone-grid">
      ${card('',L('الحالي','Current','Actual'))}
      ${Object.keys(DEV_THEME_PRESETS).map(k=>card(k,L(...DEV_THEME_PRESETS[k].name))).join('')}
    </div>`;
}
function themePickNoteHtml(){
  if(identityRuckus())return appSettings.appThemeSet?''
    :`<p class="theme-pick-note">${L('الأزرق الأساسي هو الافتراضي للكل — اختر أي لون وبيصير ثيمك أنت وينحفظ بحسابك.','Base Blue is the default for everyone — pick any color and it becomes yours, saved on your account.','El azul base es el predeterminado: elige un color y será el tuyo.')}</p>`;
  return appSettings.legacyThemeSet?''
    :`<p class="theme-pick-note">${L('الثيم الافتراضي للجميع هو «الحالي» الأساسي — اختر أي ثيم وبيصير ثيمك أنت وينحفظ بحسابك.','The default for everyone is the original Current theme — pick any theme and it becomes yours, saved on your account.','El predeterminado para todos es el tema original: elige uno y será el tuyo.')}</p>`;
}
async function pickAppTheme(key,reopen){
  await setAppSetting(identityRuckus()?'appTheme':'legacyTheme',key);
  toast(L('انطبق ثيم «','Theme “')+appThemeName(key)+L('» عليك ✓','” applied for you ✓','” aplicado ✓'));
  if(reopen)reopen();
}
function iphoneFontRowHtml(reopen){
  if(!/Android/i.test(navigator.userAgent||''))return '';
  return `<div class="as-row"><div class="as-label"><b>${L('خط الآيفون','iPhone font','Fuente iPhone')}</b>
    <small>${L('خط عربي مثل الآيفون — لك أنت وينحفظ بحسابك','Arabic font like iPhone — just for you, saved on your account','Fuente árabe como iPhone, guardada en tu cuenta')}</small></div>
    <label class="as-switch"><input type="checkbox" ${appSettings.iphoneFont?'checked':''} onchange="setAppSetting('iphoneFont',this.checked).then(${reopen})"><i></i></label></div>`;
}
let themePickerWhite=false;
function openThemePicker(white){
  themePickerWhite=true; /* owner 2026-12-25: appearance sheet white from search/settings too */
  openSheet(`<h3>${icon('palette',18)} ${L('المظهر','Appearance','Apariencia')}</h3>
  <div class="theme-pick-wrap">${themeCardsHtml(effectiveAppTheme(),'pickAppThemeFromPicker')}${themePickNoteHtml()}</div>
  ${iphoneFontRowHtml(`()=>openThemePicker(${themePickerWhite})`)}
  <button class="sheet-item" onclick="closeSheet()">${L('إغلاق','Close','Cerrar')}</button>`,null,themePickerWhite);
}
function pickAppThemeFromPicker(key){pickAppTheme(key,()=>openThemePicker(themePickerWhite));}
/* Mini theme picker inside the starter assistant: the cards are the
   same themeCardsHtml, but picking must stay inside the tour sheet
   instead of opening the full Appearance sheet over it. */
function assistantThemePick(key){document.dispatchEvent(new CustomEvent('assistant-theme-pick',{detail:key}));}
function pickAppThemeFromSettings(key){pickAppTheme(key,openAppSettings);}
function themeRowHtml(){
  return `<div class="lang-row"><span style="font-weight:800;font-size:calc(13px*var(--fs,1))">${L('المظهر','Appearance','Apariencia')}</span>
    <button type="button" class="theme-row-btn" onclick="openThemePicker()">${icon('palette',15)} ${appThemeName(effectiveAppTheme())}</button></div>`;
}

/* App settings (gear beside the global-profile menu): font size, reduce
   motion, app sounds, data saver, accent color, PIN lock. Saved on the
   account and cached on the device so they apply before first paint. */
let appSettings=(function(){try{const v=JSON.parse(localStorage.getItem('saudimino-app-settings')||'{}');
  return {fontSize:['small','medium','large'].includes(v.fontSize)?v.fontSize:'medium',
    reduceMotion:!!v.reduceMotion,sounds:v.sounds!==false,dataSaver:!!v.dataSaver,
    accentColor:['purple','orange','green'].includes(v.accentColor)?v.accentColor:'purple',fakeAdsTest:!!v.fakeAdsTest,iphoneFont:!!v.iphoneFont,
    appTheme:['rk-blue','rk-hotpink','rk-magenta','rk-coral','rk-night','rk-green'].includes(v.appTheme)?v.appTheme:'',
    appThemeSet:v.appThemeSet===true&&['rk-blue','rk-hotpink','rk-magenta','rk-coral','rk-night','rk-green'].includes(v.appTheme),
    legacyTheme:['pastel','jeddah','sadu','oasis','riyadh','paper','lemon','trustblue','desert','natgreen'].includes(v.legacyTheme)?v.legacyTheme
      :['pastel','jeddah','sadu','oasis','riyadh','paper','lemon','trustblue','desert','natgreen'].includes(v.appTheme)?v.appTheme:'',
    legacyThemeSet:v.legacyThemeSet===true||(v.appThemeSet===true&&['pastel','jeddah','sadu','oasis','riyadh','paper','lemon','trustblue','desert','natgreen'].includes(v.appTheme))};}
  catch(e){return {fontSize:'medium',reduceMotion:false,sounds:true,dataSaver:false,accentColor:'purple',fakeAdsTest:false,iphoneFont:false,appTheme:'',appThemeSet:false,legacyTheme:'',legacyThemeSet:false};}})();
const OrigAudioContext=window.AudioContext||window.webkitAudioContext;
function applyAppSettings(){
  const de=document.documentElement;
  de.dataset.fontSize=appSettings.fontSize;
  de.dataset.accent=appSettings.accentColor;
  de.dataset.appearance='dark';
  const effTheme=effectiveAppTheme();
  if(effTheme)de.dataset.appTheme=effTheme;else delete de.dataset.appTheme;
  const _mt=document.querySelector('meta[name="theme-color"]');
  if(_mt)_mt.content=({pastel:'#fff6f1',jeddah:'#062a3a',sadu:'#171310',oasis:'#f4f1e4',riyadh:'#0b0d12',paper:'#faf6ec',lemon:'#101408',trustblue:'#f2f6fc',desert:'#221708',natgreen:'#04301f','rk-blue':'#0d1526','rk-hotpink':'#1e0714','rk-magenta':'#170826','rk-coral':'#1f0a08','rk-night':'#0b0618','rk-green':'#051a14'}[effTheme]||'#120d2e');
  if(appSettings.iphoneFont){
    de.dataset.iphoneFont='1';
    if(!document.getElementById('iphoneFontFace')){
      const st=document.createElement('style');st.id='iphoneFontFace';
      const src=location.hostname==='localhost'?'https://ruckusar.site/fonts/iphone-ar.woff2':'/fonts/iphone-ar.woff2';
      st.textContent='@font-face{font-family:"Ruckus iPhone";src:url("'+src+'") format("woff2");font-weight:100 900;font-display:swap}';
      document.head.appendChild(st);
    }
  }else delete de.dataset.iphoneFont;
  de.classList.toggle('reduce-motion',!!appSettings.reduceMotion);
  de.classList.toggle('data-saver',!!appSettings.dataSaver);
  if(OrigAudioContext){
    if(appSettings.sounds){window.AudioContext=OrigAudioContext;window.webkitAudioContext=OrigAudioContext;}
    else{
      class MutedAC extends OrigAudioContext{
        constructor(){super();try{this.suspend();}catch(e){}}
        resume(){return Promise.resolve();}
      }
      window.AudioContext=MutedAC;window.webkitAudioContext=MutedAC;
    }
  }
  if(appSettings.dataSaver)document.querySelectorAll('img:not([loading])').forEach(im=>{
    im.loading='lazy';im.decoding='async';});
  try{localStorage.setItem('saudimino-app-settings',JSON.stringify({...appSettings,siteTheme:siteDefaultTheme,effectiveTheme:effectiveAppTheme()}));}catch(e){}
}
async function setAppSetting(key,value){
  appSettings={...appSettings,[key]:value,...(key==='appTheme'?{appThemeSet:true}:key==='legacyTheme'?{legacyThemeSet:true}:{})};
  applyAppSettings();
  if(typeof me!=='undefined'&&me){
    me.appSettings=appSettings;
    try{const d=await post('/api/profile/app-settings',{[key]:value});
      if(d.appSettings){appSettings=d.appSettings;applyAppSettings();}
      if(d.user)me=d.user;
    }catch(e){toast(e.message||L('تعذر حفظ الإعداد','Could not save setting','No se pudo guardar'));}
  }
}
function syncAppSettingsFromMe(){
  if(typeof me!=='undefined'&&me&&me.appSettings){
    appSettings={...appSettings,...me.appSettings};applyAppSettings();
  }
  /* Mirror the developer fake-ads trial to this device for the logged-out
     signup page; a non-developer account clears it so the public never
     sees test ads on a shared device. */
  if(typeof me!=='undefined'&&me){
    try{
      if(me.isDeveloper||me.appBadge||me.appBadgePink)localStorage.setItem('ruckus-fake-ads-test',appSettings.fakeAdsTest?'1':'0');
      else localStorage.removeItem('ruckus-fake-ads-test');
    }catch(e){}
  }
  maybeShowPinLock();
}
/* Fake test ads: developer-only trial of the approved ad placements
   (ads-preview-1..6). The toggle lives in developer settings, is saved
   on the developer account (appSettings.fakeAdsTest) and mirrored to
   this device so the signup page can show it while logged out on the
   same device. It NEVER shows to the public: a signed-in non-developer
   hides it and clears the device flag. The developer who enabled the
   test sees the fake ads even with Plus/R+ (trial-only exception);
   regular Plus/R+ members never see ads. Default off. */
function fakeAdsEnabled(){
  if(typeof me!=='undefined'&&me){
    if(!me.isDeveloper)return false;
    return !!(appSettings&&appSettings.fakeAdsTest);
  }
  try{return localStorage.getItem('ruckus-fake-ads-test')==='1';}catch(e){return false;}
}
function fakeAdCardHtml(place){
  if(!fakeAdsEnabled())return '';
  return `<div class="fake-ad" data-fake-ad="${place}" aria-label="${L('إعلان وهمي للتجربة','Fake test ad','Anuncio de prueba')}">
   <div class="fake-ad-top"><span class="fake-ad-chip">${L('إعلان','Ad','Anuncio')}</span><span class="fake-ad-sponsored">${L('مموّل','Sponsored','Patrocinado')}</span></div>
   <div class="fake-ad-banner">${L('عرض خاص','Special offer','Oferta especial')}</div>
   <div class="fake-ad-store">${L('متجر النجوم','Star Store','Tienda Estrella')}</div>
   <div class="fake-ad-title">${L('خصم 40٪ على السماعات','40% off headphones','40% en auriculares')}</div>
   <div class="fake-ad-sub">${L('شحن سريع داخل السعودية لفترة محدودة','Fast shipping inside Saudi Arabia, limited time','Envío rápido en Arabia Saudí, por tiempo limitado')}</div>
   <button type="button" class="fake-ad-cta" onclick="toast(L('إعلان وهمي للتجربة بس','Just a fake test ad','Solo un anuncio de prueba'))">${L('تسوّق الآن','Shop now','Comprar ahora')}</button>
  </div>`;
}
function fakeAdChatBarHtml(r){
  if(!fakeAdsEnabled())return '';
  const live=(r&&r.live)||{};
  if(live.voice||live.screen||live.video)return '';
  try{if(sessionStorage.getItem('ruckus-fake-ad-chat-dismissed')==='1')return '';}catch(e){}
  return `<div class="fake-ad-bar" data-fake-ad="public-chat">
   <span class="fake-ad-chip">${L('إعلان','Ad','Anuncio')}</span>
   <span class="fake-ad-bar-main"><span class="fake-ad-bar-title">${L('خصم 40٪ على السماعات','40% off headphones','40% en auriculares')}</span>
   <span class="fake-ad-bar-sub" style="display:block">${L('متجر النجوم - شحن سريع داخل السعودية','Star Store - fast shipping in Saudi Arabia','Tienda Estrella - envío rápido')}</span></span>
   <button type="button" class="fake-ad-bar-x" aria-label="${L('إغلاق الإعلان','Dismiss ad','Cerrar anuncio')}" onclick="dismissFakeAdChat()">✕</button>
  </div>`;
}
function dismissFakeAdChat(){
  try{sessionStorage.setItem('ruckus-fake-ad-chat-dismissed','1');}catch(e){}
  const bar=$('#roomFakeAdBar');if(bar){bar.innerHTML='';bar._sig='';}
  if(typeof syncChatHeadSpace==='function')syncChatHeadSpace();
}
async function devToggleFakeAds(on){
  if(!me||!me.isDeveloper)return;
  try{localStorage.setItem('ruckus-fake-ads-test',on?'1':'0');}catch(e){}
  await setAppSetting('fakeAdsTest',!!on);
  toast(on?L('اشتغلت الإعلانات الوهمية للتجربة','Fake test ads on','Anuncios de prueba activados')
          :L('طفت الإعلانات الوهمية','Fake test ads off','Anuncios de prueba apagados'));
  if(typeof devData!=='undefined'&&devData){renderDeveloperSettings();devApplySection();}
}

applyAppSettings();
function openAppSettings(){
  const seg=(key,opts)=>`<div class="as-seg">${opts.map(([v,l])=>
    `<button type="button" class="${appSettings[key]===v?'on':''}" onclick="setAppSetting('${key}','${v}').then(openAppSettings)">${l}</button>`).join('')}</div>`;
  const sw=(key)=>`<label class="as-switch"><input type="checkbox" ${appSettings[key]?'checked':''} onchange="setAppSetting('${key}',this.checked)"><i></i></label>`;
  const col=(v,c,l)=>`<button type="button" class="as-color${appSettings.accentColor===v?' on':''}" style="background:${c}" title="${l}" aria-label="${l}" onclick="setAppSetting('accentColor','${v}').then(openAppSettings)"></button>`;
  const pinOn=!!(typeof me!=='undefined'&&me&&me.pinEnabled);
  openSheet(`<h3>${L('إعدادات التطبيق','App settings','Ajustes de la app')}</h3>
  <div class="as-row" style="border-bottom:0;padding-bottom:0"><div class="as-label"><b>${L('المظهر','Appearance','Apariencia')}</b>
    <small>${L('اختر ثيم التطبيق لك — ينحفظ بحسابك','Pick your app theme — saved on your account','Elige tu tema, se guarda en tu cuenta')}</small></div></div>
  <div class="theme-pick-wrap">${themeCardsHtml(effectiveAppTheme(),'pickAppThemeFromSettings')}${themePickNoteHtml()}</div>
  ${iphoneFontRowHtml('openAppSettings')}
  <div class="as-row"><div class="as-label"><b>${L('حجم الخط','Font size','Tamaño de letra')}</b></div>
    ${seg('fontSize',[['small',L('صغير','Small','Pequeño')],['medium',L('متوسط','Medium','Mediano')],['large',L('كبير','Large','Grande')]] )}</div>
  <div class="as-row"><div class="as-label"><b>${L('تقليل الحركة','Reduce motion','Reducir movimiento')}</b>
    <small>${L('يوقف الأنميشن والانتقالات','Stops animations and transitions','Detiene animaciones y transiciones')}</small></div>${sw('reduceMotion')}</div>
  <div class="as-row"><div class="as-label"><b>${L('أصوات التطبيق','App sounds','Sonidos de la app')}</b>
    <small>${L('نغمات وتأثيرات التطبيق','App tones and effects','Tonos y efectos de la app')}</small></div>${sw('sounds')}</div>
  <div class="as-row"><div class="as-label"><b>${L('توفير البيانات','Data saver','Ahorro de datos')}</b>
    <small>${L('صور أخف وتحديث أبطأ للدردشة','Lighter images, slower chat refresh','Imágenes más ligeras y chat más lento')}</small></div>${sw('dataSaver')}</div>
  <div class="as-row"><div class="as-label"><b>${L('قفل التطبيق برقم سري','PIN lock','Bloqueo con PIN')}</b>
    <small>${pinOn?L('مفعّل — يطلب الرقم عند فتح التطبيق','On — asks for the PIN when the app opens','Activado — pide el PIN al abrir')
      :L('رقم من 4 إلى 6 أرقام عند فتح التطبيق','A 4–6 digit PIN when the app opens','Un PIN de 4 a 6 dígitos al abrir')}</small></div>
    <button type="button" class="btn ${pinOn?'red':'primary'}" onclick="openPinManage()">${pinOn?L('إدارة','Manage','Gestionar'):L('تفعيل','Turn on','Activar')}</button></div>
  <button class="sheet-item" onclick="closeSheet()">${L('إغلاق','Close','Cerrar')}</button>`,null,true);
}
function openPinManage(){
  const pinOn=!!(me&&me.pinEnabled);
  openSheet(`<div class="cp-create"><h3>${L('قفل التطبيق برقم سري','PIN lock','Bloqueo con PIN')}</h3>
  ${pinOn?`<label>${L('الرقم السري الحالي','Current PIN','PIN actual')}</label>
  <input id="pinCurrent" type="password" inputmode="numeric" maxlength="6" autocomplete="off">`:''}
  <label>${pinOn?L('الرقم السري الجديد (اتركه فارغًا للإبقاء)','New PIN (leave empty to keep)','PIN nuevo (vacío para mantener)')
    :L('الرقم السري (4 إلى 6 أرقام)','PIN (4–6 digits)','PIN (4–6 dígitos)')}</label>
  <input id="pinNew" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">
  <button type="button" class="cp-publish" onclick="savePin()">${L('حفظ','Save','Guardar')}</button>
  ${pinOn?`<button class="sheet-item" style="color:#e5484d" onclick="disablePin()">${L('إيقاف القفل','Turn off lock','Desactivar bloqueo')}</button>`:''}
  <button class="sheet-item" onclick="openAppSettings()">${L('رجوع','Back','Atrás')}</button></div>`,null,true);
}
async function savePin(){
  const pin=($('#pinNew')||{}).value||'';
  const currentPin=($('#pinCurrent')||{}).value||'';
  if(me&&me.pinEnabled&&!pin){openAppSettings();return;}
  try{
    const d=await post('/api/profile/pin',{action:'set',pin,currentPin});
    if(d.user)me=d.user; else if(me)me.pinEnabled=true;
    try{sessionStorage.setItem('saudimino-pin-unlocked',String(me.id));}catch(e){}
    toast(L('انحفظ الرقم السري','PIN saved','PIN guardado'));
    openAppSettings();
  }catch(e){toast(e.message);}
}
async function disablePin(){
  const currentPin=($('#pinCurrent')||{}).value||'';
  try{
    const d=await post('/api/profile/pin',{action:'disable',currentPin});
    if(d.user)me=d.user; else if(me)me.pinEnabled=false;
    toast(L('أُوقف قفل الرقم السري','PIN lock turned off','Bloqueo desactivado'));
    openAppSettings();
  }catch(e){toast(e.message);}
}
function pinUnlocked(){
  try{return sessionStorage.getItem('saudimino-pin-unlocked')===String(me&&me.id);}catch(e){return false;}
}
function maybeShowPinLock(){
  if(typeof me==='undefined'||!me||!me.pinEnabled||pinUnlocked())return;
  if(document.getElementById('pinLock'))return;
  const v=document.createElement('div');
  v.className='pin-lock';v.id='pinLock';v.setAttribute('data-no-i18n','');
  v.innerHTML=`<div class="pin-logo">S</div>
    <h2>${L('التطبيق مقفل','App locked','App bloqueada')}</h2>
    <div>${L('ادخل رقمك السري','Enter your PIN','Introduce tu PIN')}</div>
    <input id="pinEntry" type="password" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="PIN">
    <div class="pin-err" id="pinErr"></div>
    <button type="button" class="btn primary" style="padding:12px 34px;font-size:calc(15px*var(--fs,1))" onclick="submitPinUnlock()">${L('فتح','Unlock','Desbloquear')}</button>
    <button type="button" style="color:#cfc9f5" onclick="pinForgot()">${L('نسيت الرقم السري؟','Forgot your PIN?','¿Olvidaste tu PIN?')}</button>`;
  document.body.appendChild(v);
  const inp=document.getElementById('pinEntry');
  if(inp){inp.focus();inp.addEventListener('keydown',e=>{if(e.key==='Enter')submitPinUnlock();});}
}
async function submitPinUnlock(){
  const inp=document.getElementById('pinEntry'),err=document.getElementById('pinErr');
  try{
    await post('/api/profile/pin',{action:'verify',pin:inp?inp.value:''});
    try{sessionStorage.setItem('saudimino-pin-unlocked',String(me.id));}catch(e){}
    const v=document.getElementById('pinLock');if(v)v.remove();
  }catch(e){if(err)err.textContent=e.message;if(inp){inp.value='';inp.focus();}}
}
function pinForgot(){
  const v=document.getElementById('pinLock');if(!v)return;
  v.innerHTML=`<div class="pin-logo">S</div>
    <h2>${L('إعادة تعيين الرقم السري','Reset PIN','Restablecer PIN')}</h2>
    <div>${L('ادخل كلمة مرور حسابك لإلغاء الرقم السري','Enter your account password to remove the PIN','Introduce tu contraseña para quitar el PIN')}</div>
    <input id="pinResetPass" type="password" autocomplete="current-password" style="letter-spacing:normal;font-size:calc(17px*var(--fs,1))">
    <div class="pin-err" id="pinErr"></div>
    <button type="button" class="btn primary" style="padding:12px 34px;font-size:calc(15px*var(--fs,1))" onclick="submitPinReset()">${L('إلغاء الرقم السري','Remove PIN','Quitar PIN')}</button>
    <button type="button" style="color:#cfc9f5" onclick="document.getElementById('pinLock').remove();maybeShowPinLock()">${L('رجوع','Back','Atrás')}</button>`;
}
async function submitPinReset(){
  const inp=document.getElementById('pinResetPass'),err=document.getElementById('pinErr');
  try{
    const d=await post('/api/profile/pin',{action:'reset',password:inp?inp.value:''});
    if(d.user)me=d.user; else if(me)me.pinEnabled=false;
    const v=document.getElementById('pinLock');if(v)v.remove();
    toast(L('أُلغي الرقم السري','PIN removed','PIN eliminado'));
  }catch(e){if(err)err.textContent=e.message;}
}
let pinHiddenAt=0;

async function openRewardedAdTest(){
  let sess;try{sess=await post('/api/games/reward/start',{});}
  catch(e){toast(e.message||'صار خطأ');return;}
  const ad={t:sess.amount>2?'إعلان تجريبي 2 — Ruckus+':'إعلان تجريبي 1 — Ruckus',s:sess.seconds,c:sess.amount,token:sess.token};
  let left=ad.s;
  const ov=document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;z-index:9999;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center';
  ov.innerHTML=`<div style="font-size:64px">🎬</div><h2>${ad.t}</h2><p>إعلان تجريبي — الريالات بتنضاف صدق عشان تشوف السلاسة</p><b id="adCount">${left}</b><button id="adClose" disabled style="padding:12px 28px;border-radius:8px;border:0;font-weight:800;opacity:.4">إغلاق</button>`;
  document.body.appendChild(ov);
  const iv=setInterval(()=>{left--;const el=ov.querySelector('#adCount');if(el)el.textContent=Math.max(left,0);
    if(left<=0){clearInterval(iv);const b=ov.querySelector('#adClose');b.disabled=false;b.style.opacity=1;b.textContent='إغلاق واستلام '+ad.c+' ريالات (تست)';}},1000);
  ov.querySelector('#adClose').onclick=async()=>{clearInterval(iv);ov.remove();try{const d=await post('/api/games/reward',{token:ad.token});me.coins=d.coins;const fx=document.createElement('div');fx.style.cssText='position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;pointer-events:none;color:#fff;padding:24px';
      fx.innerHTML='<div style="width:min(430px,100%);text-align:center;background:rgba(20,16,48,.55);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.5);border-radius:8px;padding:24px 20px;box-shadow:0 20px 60px rgba(0,0,0,.3)"><img decoding="async" src="'+RIYAL_COIN+'" style="width:96px;height:96px;animation:adCoinPop .7s cubic-bezier(.2,1.6,.4,1)"><h2 style="animation:adCoinPop .7s .1s cubic-bezier(.2,1.6,.4,1) both">+'+ad.c+' ريالات 🎉</h2><style>@keyframes adCoinPop{0%{transform:scale(.3) rotate(-14deg);opacity:0}60%{transform:scale(1.18) rotate(4deg);opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}</style></div>';
      document.body.appendChild(fx);fx.style.pointerEvents='auto';const nb=document.createElement('button');nb.textContent='شاهد إعلان ثاني';nb.style.cssText='margin-top:14px;padding:13px 26px;border-radius:8px;border:0;background:#f5c542;font-weight:800';nb.onclick=()=>{fx.remove();openRewardedAdTest();};fx.firstElementChild.appendChild(nb);const cb=document.createElement('button');cb.textContent='إغلاق';cb.style.cssText='margin-top:10px;padding:10px 22px;border-radius:8px;border:1px solid #fff8;background:transparent;color:#fff;font-weight:800';cb.onclick=()=>fx.remove();fx.firstElementChild.appendChild(cb);await walletReload('main');}catch(e){toast(e.message||'صار خطأ');}};
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pinHiddenAt=Date.now();
  else if(pinHiddenAt&&Date.now()-pinHiddenAt>30000&&typeof me!=='undefined'&&me&&me.pinEnabled){
    try{sessionStorage.removeItem('saudimino-pin-unlocked');}catch(e){}
    maybeShowPinLock();
  }
});

document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.lang-dd-opt');
  if(b&&!me)langChosenOnAuth=true;
},true);
applyLanguageDirection();
ensureLangDict(lang).then(()=>{try{applyI18n(document.body);if(typeof me!=='undefined'&&me&&typeof render==='function')render();}catch(e){}});

/* Modern SVG icon system (user zip modern_icons_png, 2026-12-24, option B
   adaptive): thin line glyphs, base #e2ecef on dark / blue-gray slate on
   light via --mi-base, sky/mint accents (ICON_ACCENT). Previous system
   backed up in icons-backup-before-modern-20261224.js for instant revert.
   Exceptions: the riyal coin stays its approved image, badges/level icons
   and user content/stickers/reactions are untouched, and the chat sticker
   button stays a real system emoji. UI icons must use icon(name,size). */
const ICON_PATHS={
layers:'<path d="m12 3.4 8.4 4.6L12 12.6 3.6 8Z" fill="currentColor" fill-opacity=".14"/><path d="m4.2 13.2 7.8 4.3 7.8-4.3M4.2 17.2l7.8 4.3 7.8-4.3"/>',
lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.5" r="1.4" fill="currentColor"/>',
alert:'<path d="M12 4 2.8 20h18.4L12 4Z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.2"/>',
'eye-visitor':'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="10.4" r="1.8" style="fill:currentColor" stroke="none"/><path d="M8.4 16.4c.7-2 2-3 3.6-3s2.9 1 3.6 3"/>',
palette:'<path d="M12 3a9 9 0 1 0 0 18c3 0 1-3 2.5-4.5S21 17 21 12c0-5-4-9-9-9Z"/><circle cx="8" cy="11" r="1" fill="currentColor"/><circle cx="12" cy="8" r="1" fill="currentColor"/><circle cx="16" cy="11" r="1" fill="currentColor"/>',
grip:'<path d="M4 8h16M4 12h16M4 16h16"/>',
ruler:'<rect x="2.8" y="9" width="18.4" height="6.4" rx="1.6" transform="rotate(-24 12 12)"/><path d="m7.2 13.8 1.4-2.4M10.6 12.2l1.4-2.4M14 10.6l1.4-2.4"/>',
chev:'<path d="m9 5 7 7-7 7"/>',
calendar:'<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
compass:'<circle cx="12" cy="12" r="8.6"/><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1z" fill="currentColor" fill-opacity=".16"/><circle cx="12" cy="12" r=".9" fill="currentColor" stroke="none"/>',
users:'<circle cx="9.2" cy="8.2" r="3.4"/><path d="M3.4 19.6c.7-3.2 2.9-4.8 5.8-4.8s5.1 1.6 5.8 4.8"/><path d="M15.8 5.4a3.4 3.4 0 0 1 0 5.7M17.9 15.1c1.6.7 2.5 2.2 2.8 4.5"/>',
'user-plus':'<circle cx="10" cy="8" r="3.6"/><path d="M4 20c.8-3.4 3.1-5.1 6-5.1s5.2 1.7 6 5.1M18.5 5v6M15.5 8h6"/>',
chat:'<path d="M20.5 11.8a8 8 0 0 1-8 8.2H4.2l2-3.1a8.2 8.2 0 1 1 14.3-5.1Z"/><circle cx="8.4" cy="11.8" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="11.8" r=".9" fill="currentColor" stroke="none"/><circle cx="15.6" cy="11.8" r=".9" fill="currentColor" stroke="none"/>',
gamepad:'<path d="M7.2 7.6h9.6a5.4 5.4 0 0 1 5.2 6.6c-.4 1.8-2.2 2.7-3.8 1.8l-2-1.2H7.8l-2 1.2C4.2 16.9 2.4 16 2 14.2a5.4 5.4 0 0 1 5.2-6.6Z"/><path d="M7.2 10.8v3.6M5.4 12.6h3.6"/><circle cx="16.2" cy="11.2" r=".85" fill="currentColor" stroke="none"/><circle cx="18.3" cy="13.7" r=".85" fill="currentColor" stroke="none"/>',
store:'<path d="M4.2 9.2 5.6 4h12.8l1.4 5.2a2.9 2.9 0 0 1-5.6 1.4 2.9 2.9 0 0 1-4.4 0 2.9 2.9 0 0 1-5.6-1.4Z"/><path d="M5.4 12.4V20h13.2v-7.6M9.6 20v-5.2h4.8V20"/>',
search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
bell:'<path d="M4 17h16c-2-2-2-4-2-8a6 6 0 0 0-12 0c0 4 0 6-2 8ZM10 21q2 1.6 4 0"/>',
'bell-off':'<path d="M18 16H6c1.2-1.6 2-3 2-6a4 4 0 0 1 8 0c0 3 .8 4.4 2 6Z"/><path d="M10 19a2.2 2.2 0 0 0 4 0M4 4l16 16"/>',
menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
flag:'<path d="M5 21V4"/><path d="M5 5h12l-2.5 3.5L17 12H5"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',
check:'<path d="m4.5 12.5 5 5L19.5 7"/>',
medal:'<circle cx="12" cy="14" r="5"/><path d="m8.5 9.5-2-6h4l1.5 4 1.5-4h4l-2 6"/>',
pencil:'<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17Z"/><path d="m14.5 7.5 3 3"/>',
star:'<path fill="currentColor" stroke="none" d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7l-5.4 2.9 1.1-6L3.2 9.4l6.1-.8Z"/>',
'star-o':'<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7l-5.4 2.9 1.1-6L3.2 9.4l6.1-.8Z"/>',
ban:'<circle cx="12" cy="12" r="9"/><path d="M5.5 5.5l13 13"/>',
crown:'<path d="m3.4 8.2 4.2 3.6L12 5.4l4.4 6.4 4.2-3.6-1.5 9.3H4.9Z" fill="currentColor" fill-opacity=".14"/><path d="M5.2 20.6h13.6"/>',
coins:'<circle cx="9" cy="9" r="6"/><path d="M14.5 5.2A6 6 0 1 1 9 20.8"/>',
coin:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.2c-.7-.8-1.7-1.2-3-1.2-1.7 0-3 .9-3 2.1 0 2.9 6 1.5 6 4 0 1.2-1.3 2.1-3 2.1-1.3 0-2.4-.5-3.1-1.4"/>',
rocket:'<path d="M5 15c-1.5 1.2-2 5-2 5s3.8-.5 5-2M14 4c3-1.5 6-1.5 6-1.5s0 3-1.5 6c-2 4-6.5 7-10 7l-3-3c0-3.5 3-8 8.5-8.5Z"/><circle cx="15" cy="9" r="2"/>',
sparkles:'<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/>',
note:'<path d="M6 3h9l4 4v14H6Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
globe:'<circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2M12 3.4c2.4 2.5 3.6 5.4 3.6 8.6s-1.2 6.1-3.6 8.6c-2.4-2.5-3.6-5.4-3.6-8.6s1.2-6.1 3.6-8.6Z"/>',
folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
wallet:'<path d="M4.2 6.4A2.4 2.4 0 0 1 6.6 4h11.2a2.4 2.4 0 0 1 2.4 2.4v11.2a2.4 2.4 0 0 1-2.4 2.4H6.6a2.4 2.4 0 0 1-2.4-2.4Z" fill="currentColor" fill-opacity=".12"/><path d="M4.2 8.6h16M20.2 12.4h-4.6a2.3 2.3 0 0 0 0 4.6h4.6"/><circle cx="16.9" cy="14.7" r=".95" fill="currentColor" stroke="none"/>',
file:'<path d="M6 3h8l4 4v14H6Z"/><path d="M14 3v5h5"/>',
heart:'<path fill="currentColor" stroke="none" d="M12 20.5S3.5 15.3 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 5.7-8.5 10.9-8.5 10.9Z"/>',
'heart-o':'<path d="M12 20.5S3.5 15.3 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 5.7-8.5 10.9-8.5 10.9Z"/>',
pin:'<path d="M9 4h6l-1 6 3 3H7l3-3Z"/><path d="M12 13v8"/>',
'eye-off':'<path d="M3 12s3.5-6 9-6c2 0 3.7.8 5.1 1.9M21 12s-3.5 6-9 6c-2 0-3.7-.8-5.1-1.9"/><path d="m4 4 16 16"/>',
trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
copy:'<rect x="8.5" y="8.5" width="11.5" height="12" rx="2.2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
chart:'<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>',
'chart-up':'<path d="M4 20h17M5 16l5-6 4 3 6-8"/><path d="M15 5h5v5"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2A2.6 2.6 0 1 1 12 12v1.5"/><circle cx="12" cy="17" r=".7" fill="currentColor"/>',
book:'<path d="M5 4a2 2 0 0 1 2-2h13v18H7a2 2 0 0 0-2 2Z"/><path d="M5 18a2 2 0 0 1 2-2h13"/>',
image:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m5 18 5-5 3 3 3-3 3 3"/>',
scroll:'<path d="M7 4h11a3 3 0 0 1 0 6H8M7 4a3 3 0 0 0 0 6h1v8a3 3 0 0 0 6 0h4"/><path d="M8 10v8"/>',
scales:'<circle cx="12" cy="3.6" r="1.1"/><path d="M3.8 6.2h16.4M12 4.7V18M5.5 6.2 3 11.4M5.5 6.2 8 11.4M18.5 6.2 16 11.4M18.5 6.2l2.5 5.2M10.2 18h3.6"/>',
shield:'<path d="M12 3.2 5.4 5.6V11c0 4.6 2.7 7.9 6.6 9.7 3.9-1.8 6.6-5.1 6.6-9.7V5.6Z" fill="currentColor" fill-opacity=".12"/><path d="m9.2 11.6 2 2 3.8-4"/>',
tools:'<path d="M14.5 6.5a4 4 0 0 1 5-4l-2.8 2.8.7 2.5 2.5.7a4 4 0 0 1-5.2 4.3L7 20.6a2 2 0 0 1-2.8-2.8l7.8-7.7a4 4 0 0 1 2.5-3.6Z"/>',
home:'<path d="m3.6 10.8 8.4-7.4 8.4 7.4M5.8 9.2V20h12.4V9.2M10.2 20v-5.4h3.6V20"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
door:'<path d="M5 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17M3 21h18"/><circle cx="13" cy="12" r=".8" fill="currentColor"/>',
smile:'<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".7" fill="currentColor"/><circle cx="15" cy="10" r=".7" fill="currentColor"/><path d="M8 14.5c1 1.4 2.4 2.1 4 2.1s3-.7 4-2.1"/>',
sticker:'<path d="M5 3h14v11l-5 5H5Z"/><path d="M19 14h-5v5"/><circle cx="9.2" cy="8.6" r=".85" fill="currentColor" stroke="none"/><circle cx="13.8" cy="8.6" r=".85" fill="currentColor" stroke="none"/><path d="M8.8 11.6c.8 1.1 1.7 1.6 2.7 1.6s1.9-.5 2.7-1.6"/>',
phone:'<path d="M6.6 3.8h2.7l1.5 4.2-1.9 1.6a12.6 12.6 0 0 0 5.5 5.5l1.6-1.9 4.2 1.5v2.7a2.4 2.4 0 0 1-2.6 2.4C10.4 19.3 4.7 13.6 4.2 6.4A2.4 2.4 0 0 1 6.6 3.8Z"/>',
mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
'mic-off':'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M4 4l16 16"/>',
video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10.5 5-3v9l-5-3"/>',
broadcast:'<circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><path d="M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7M6 18a9 9 0 0 1 0-12M18 6a9 9 0 0 1 0 12"/>',
tv:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="m8 3 4 4 4-4"/>',
film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>',
hand:'<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11m0-5.5v-1a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v6m0-4a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1c-2.8 0-4.4-1.2-6-4L4 12.6c-.5-1 .8-2 1.7-1.3L8 13"/>',
headphones:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/>',
screen:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M9 21h6M12 17v4"/>',
camera:'<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.5"/>',
music:'<path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>',
play:'<path d="M8 5v14l11-7Z" fill="currentColor" stroke="none"/>',
pause:'<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" stroke="none"/>',
upload:'<path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M4 16v4h16v-4"/>',
download:'<path d="M12 4v12m0 0 4.5-4.5M12 16 7.5 11.5"/><path d="M4 16v4h16v-4"/>',
ghost:'<path d="M6 20V11a6 6 0 0 1 12 0v9l-3-2.2L12 20l-3-2.2Z"/><circle cx="9.5" cy="11" r=".7" fill="currentColor"/><circle cx="14.5" cy="11" r=".7" fill="currentColor"/>',
trophy:'<path d="M7.2 4h9.6v4.8a4.8 4.8 0 0 1-9.6 0Z" fill="currentColor" fill-opacity=".12"/><path d="M7.2 5.2H4.4a2.9 2.9 0 0 0 3.2 4.4M16.8 5.2h2.8a2.9 2.9 0 0 1-3.2 4.4M12 13.6v3M8.8 20.6h6.4M10.2 16.6h3.6l.6 4H9.6Z"/>',
flame:'<path d="M12 3c.8 3-1.5 4.6-2.8 6.2C8 10.7 7 12 7 14a5 5 0 0 0 10 0c0-1.7-.8-3-1.8-4.3-.5 1-1.2 1.7-2.2 2.2.4-3-.1-6.2-1-8.9Z"/>',
gem:'<path d="m7 4h10l3 5-8 11L4 9Z"/><path d="M4 9h16M9.5 4 12 20l2.5-16"/>',
flower:'<circle cx="12" cy="12" r="2.4"/><path d="M12 9.6c-2-2.2-2-5 0-6.6 2 1.6 2 4.4 0 6.6ZM12 14.4c2 2.2 2 5 0 6.6-2-1.6-2-4.4 0-6.6ZM9.6 12c-2.2 2-5 2-6.6 0 1.6-2 4.4-2 6.6 0ZM14.4 12c2.2-2 5-2 6.6 0-1.6 2-4.4 2-6.6 0Z"/>',
bot:'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M8 4h8"/><circle cx="9.5" cy="13" r=".8" fill="currentColor"/><circle cx="14.5" cy="13" r=".8" fill="currentColor"/><path d="M9.5 16.5h5"/>',
refresh:'<path d="M20 12a8 8 0 1 1-2.6-5.9L20 8.5M20 3.5v5h-5"/>',
announce:'<path d="m3 11 14-6v14L3 13Z"/><path d="M7 13.5V18a2 2 0 0 0 4 0v-3.2M20 9a4 4 0 0 1 0 6"/>',
settings:'<path d="M10 3h4l.5 2.6 1.6.9 2.5-.9 2 3.5-2 1.7v2.4l2 1.7-2 3.5-2.5-.9-1.6.9L14 21h-4l-.5-2.6-1.6-.9-2.5.9-2-3.5 2-1.7v-2.4l-2-1.7 2-3.5 2.5.9 1.6-.9Z"/><circle cx="12" cy="12" r="3"/>',
share:'<circle cx="6" cy="12" r="2.5"/><circle cx="17" cy="5.5" r="2.5"/><circle cx="17" cy="18.5" r="2.5"/><path d="m8.2 10.8 6.5-4M8.2 13.2l6.5 4"/>',
send:'<path d="m21 3-9.5 9.5M21 3l-6.8 18-2.7-8.5L3 9.8Z"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
link:'<path d="M10 14a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 10a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
wheel:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/>',
gift:'<rect x="4" y="10" width="16" height="10" rx="1"/><path d="M12 10v10M4 14h16M12 10a3 3 0 1 1 3-3c0 2-3 3-3 3Zm0 0a3 3 0 1 0-3-3c0 2 3 3 3 3Z"/>',
dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/>',
cards:'<rect x="7" y="4" width="12" height="16" rx="2" transform="rotate(6 13 12)"/><rect x="4" y="5" width="12" height="16" rx="2" transform="rotate(-6 10 13)"/>',
'card-back':'<rect x="6" y="3" width="12" height="18" rx="2"/><path d="m9 8 3-2 3 2-3 8Z"/>',
xo:'<path d="m5 5 5 5M10 5l-5 5"/><circle cx="16.5" cy="16.5" r="4"/>',
connect:'<circle cx="8" cy="9" r="4"/><circle cx="16" cy="15" r="4"/>',
checkers:'<circle cx="8" cy="8" r="4"/><circle cx="16" cy="16" r="4"/><path d="M8 5.5v5M5.5 8h5"/>',
palm:'<path d="M12 21c0-5 .5-9 2-13M14 8c-2-3-6-4-9-2 2.5 0 4.5 1 6 3M14 8c0-3.5 2.5-6 6-6-1 2.5-2.8 4.2-6 6Zm0 0c2.5-2 6-1.8 8 .5-2.8.8-5.5.5-8-.5Z"/>',
moon:'<path d="M20 15.5A8.5 8.5 0 1 1 8.5 4a7 7 0 0 0 11.5 11.5Z"/>',
coffee:'<path d="M5 9h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5c0 1 .8 1.2.8 2.2M12 3.5c0 1 .8 1.2.8 2.2"/>',
ball:'<circle cx="12" cy="12" r="9"/><path d="m12 8 3 2.2-1.1 3.6h-3.8L9 10.2Z"/>',
cake:'<path d="M4 21h16M5 21v-7h14v7M5 17c2 1.5 4-1.5 7 0s5-1.5 7 0M12 10V7M9 11V8M15 11V8"/>',
party:'<path d="m5 19 3.5-11L19 4l-4 10.5Z"/><path d="M5 19l2.5.5L9 22M16 3l.5-1M20 7l1.5-.5M13 2l-.5-1"/>',
handshake:'<path d="m8 12 3.5 3.5a2 2 0 0 0 3 0L18 12M3 9l5-4 4 3 4-3 5 4-3 3"/>',
back:'<path d="M20 12H4M10 6l-6 6 6 6"/>',
history:'<path d="M4 12a8 8 0 1 1 2.3 5.6M4 20v-5h5M12 8v5l3.5 2"/>',
exit:'<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M10 12h10M16 8l4 4-4 4"/>',
bookmark:'<path d="M7 3.5h10V21l-5-3.6L7 21Z" fill="currentColor" fill-opacity=".14"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M5 21c.8-3.8 3.4-5.5 7-5.5s6.2 1.7 7 5.5"/>'
};
const RIYAL_COIN='/coin.webp';
const ICON_DISC={
home:'#1597e8',compass:'#1597e8',chat:'#22c55e',crown:'#e5484d',star:'#f59e0b','star-o':'#f59e0b',
clock:'#0ea5e9',history:'#0ea5e9',search:'#7c5cff',bell:'#f59e0b','bell-off':'#64748b',settings:'#64748b',
tools:'#f59e0b',store:'#a855f7',gamepad:'#0ea5a4',users:'#1597e8',user:'#1597e8',shield:'#22c55e',
trash:'#e5484d',copy:'#64748b',ban:'#e5484d',flag:'#e5484d',alert:'#f59e0b',heart:'#ec4899','heart-o':'#f472b6',
pin:'#f59e0b',pencil:'#1597e8',plus:'#22c55e',check:'#22c55e',x:'#64748b',back:'#475569',chev:'#475569',
exit:'#e5484d',door:'#e5484d',menu:'#7c5cff',grip:'#64748b',send:'#1597e8',mic:'#22c55e','mic-off':'#e5484d',
video:'#e5484d',broadcast:'#e5484d',tv:'#a855f7',film:'#6366f1',screen:'#6366f1',camera:'#1597e8',
image:'#0ea5e9',music:'#ec4899',headphones:'#a855f7',play:'#22c55e',pause:'#f59e0b',hand:'#f59e0b',
gift:'#ec4899',wheel:'#ec4899',trophy:'#f59e0b',medal:'#f59e0b',flame:'#f97316',gem:'#06b6d4',sparkles:'#a855f7',
rocket:'#f97316',announce:'#f97316',calendar:'#e5484d',book:'#f59e0b',scroll:'#f59e0b',scales:'#34d399',note:'#0ea5e9',
file:'#64748b',folder:'#f59e0b',layers:'#6366f1',globe:'#0ea5e9',link:'#1597e8',
share:'#0ea5a4',upload:'#1597e8',download:'#22c55e',refresh:'#0ea5a4',eye:'#1597e8','eye-off':'#64748b',
lock:'#64748b',palette:'#ec4899',chart:'#22c55e','chart-up':'#22c55e',help:'#64748b',phone:'#22c55e',
smile:'#f59e0b',sticker:'#f59e0b',ghost:'#6366f1',bot:'#64748b',dice:'#e5484d',cards:'#a855f7',
'card-back':'#a855f7',xo:'#0ea5a4',connect:'#0ea5a4',checkers:'#e5484d',palm:'#22c55e',moon:'#6366f1',
coffee:'#b45309',ball:'#22c55e',cake:'#ec4899',party:'#a855f7',handshake:'#0ea5a4',flower:'#ec4899',
coin:'#f59e0b',bookmark:'#f59e0b',wallet:'#f59e0b'};
/* Modern two-tone accents (sky = --mi-accent, mint = --mi-accent2),
   drawn over the base glyph like the user's modern icon set. */
const ICON_ALIAS={chats:'chat',edit:'pencil',gear:'settings',cancel:'x',leaderboard:'crown',guidelines:'scales',featured:'star-o',suggested:'sparkles',following:'users',categories:'layers',blogs:'note',links:'link',polls:'chart',questions:'help',quizzes:'help',stories:'circle',support:'help',announcements:'announce',info:'help',mute:'bell-off',theme:'palette'};
const ICON_KEEP={heart:1,'heart-o':1,flag:1,ban:1,exit:1,door:1,alert:1,flame:1,coin:1,star:1,play:1,pause:1};
const ICON_ACCENT={
home:['M10.2 20v-5.4h3.6V20',0],search:['M15.5 15.5L21 21',0],bell:['M4 17h16',0],
settings:['<circle cx="12" cy="12" r="3"/>',0],camera:['<circle cx="12" cy="13.5" r="3.5"/>',0],
mic:['M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',1],'mic-off':['M4 4l16 16',0],
send:['m21 3-9.5 9.5',0],plus:['M5 12h14',0],trash:['M10 11v6M14 11v6',0],
pin:['M12 13v8',0],lock:['M8 10.5V8a4 4 0 0 1 8 0v2.5',0],share:['<circle cx="17" cy="5.5" r="2.5"/>',0],
back:['M10 6l-6 6 6 6',0],chev:['m9 5 7 7-7 7',0],download:['M12 4v12m0 0 4.5-4.5M12 16 7.5 11.5',1],
upload:['M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5',0],copy:['<rect x="8.5" y="8.5" width="11.5" height="12" rx="2.2"/>',0],
eye:['<circle cx="12" cy="12" r="3.2"/>',0],'eye-off':['m4 4 16 16',0],
trophy:['M8.8 20.6h6.4',1],calendar:['M8 3v4M16 3v4',1],crown:['M5.2 20.6h13.6',1],
book:['M5 18a2 2 0 0 1 2-2h13',0],note:['M9 13h6M9 17h4',1],folder:['M3 7a2 2 0 0 1 2-2h4l2 2',0],
image:['<circle cx="9" cy="10" r="1.6"/>',1],music:['M9 18V6l10-2v11',0],video:['m16 10.5 5-3v9l-5-3',1],
shield:['m9.2 11.6 2 2 3.8-4',1],tools:['M7 20.6a2 2 0 0 1-2.8-2.8l7.8-7.7',0],
clock:['M12 7v5l3.5 2',0],history:['M4 20v-5h5',1],wheel:['M12 3v18M3 12h18',0],
gift:['M12 10v10',1],wallet:['<circle cx="16.9" cy="14.7" r=".95"/>',1],rocket:['<circle cx="15" cy="9" r="2"/>',0],announce:['M20 9a4 4 0 0 1 0 6',1],
link:['M10 14a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7',0],refresh:['M20 3.5v5h-5',1],
check:['m4.5 12.5 5 5L19.5 7',1],menu:['M4 12h16',0],grip:['M4 12h16',0],
layers:['m4.2 17.2 7.8 4.3 7.8-4.3',0],globe:['M12 3.4c2.4 2.5 3.6 5.4 3.6 8.6s-1.2 6.1-3.6 8.6',0],
chart:['M10 20V4',1],'chart-up':['M15 5h5v5',1],help:['M9.5 9.2A2.6 2.6 0 1 1 12 12v1.5',0],
smile:['M8 14.5c1 1.4 2.4 2.1 4 2.1s3-.7 4-2.1',1],sticker:['M19 14h-5v5',0],
headphones:['<rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/>',0],
screen:['M9 21h6M12 17v4',1],gamepad:['M7.2 10.8v3.6M5.4 12.6h3.6',0],
users:['M15.8 5.4a3.4 3.4 0 0 1 0 5.7M17.9 15.1c1.6.7 2.5 2.2 2.8 4.5',0],
'user-plus':['M18.5 5v6M15.5 8h6',1],user:['<circle cx="12" cy="8" r="4"/>',0],
compass:['m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1z',0],store:['M9.6 20v-5.2h4.8V20',1],
palette:['<circle cx="12" cy="8" r="1"/>',1],film:['M7 5v14M17 5v14',0],tv:['m8 3 4 4 4-4',0],
broadcast:['M6 18a9 9 0 0 1 0-12M18 6a9 9 0 0 1 0 12',0],phone:['M14.4 14.4a12.6 12.6 0 0 1-5.5-5.5',1],
hand:['M8 12V6.5a1.5 1.5 0 0 1 3 0',0],ghost:['M6 20V11a6 6 0 0 1 12 0v9',0],
bot:['M12 8V4M8 4h8',0],gem:['M4 9h16',0],flower:['<circle cx="12" cy="12" r="2.4"/>',1],
moon:['M17.5 3.5l.6 1.8 1.8.6-1.8.6-.6 1.8-.6-1.8-1.8-.6 1.8-.6Z',1],
coffee:['M8 3.5c0 1 .8 1.2.8 2.2M12 3.5c0 1 .8 1.2.8 2.2',0],ball:['m12 8 3 2.2-1.1 3.6h-3.8L9 10.2Z',0],
cake:['M12 10V7M9 11V8M15 11V8',1],party:['M16 3l.5-1M20 7l1.5-.5M13 2l-.5-1',1],
handshake:['m8 12 3.5 3.5a2 2 0 0 0 3 0L18 12',0],palm:['M14 8c-2-3-6-4-9-2M14 8c0-3.5 2.5-6 6-6',1],
bookmark:['M7 3.5h10',0],medal:['m8.5 9.5-2-6h4l1.5 4 1.5-4h4l-2 6',0],
sparkles:['M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z',1],
scroll:['M8 10v8',0],scales:['M2.6 11.4h5.8a2.9 2.9 0 0 1-5.8 0ZM15.6 11.4h5.8a2.9 2.9 0 0 1-5.8 0ZM8.6 20.6h6.8',1],file:['M14 3v5h5',0],ruler:['m7.2 13.8 1.4-2.4M10.6 12.2l1.4-2.4M14 10.6l1.4-2.4',0],
'bell-off':['M4 4l16 16',0],'star-o':['m12 3 2.7 5.6 6.1.8',0],cards:['<rect x="4" y="5" width="12" height="16" rx="2" transform="rotate(-6 10 13)"/>',0],
'card-back':['m9 8 3-2 3 2-3 8Z',0],xo:['<circle cx="16.5" cy="16.5" r="4"/>',1],
connect:['<circle cx="16" cy="15" r="4"/>',1],checkers:['<circle cx="16" cy="16" r="4"/>',0],dice:['<circle cx="12" cy="12" r="1"/>',1]
};
function modernGlyph(name){
  let glyph=ICON_PATHS[name]||ICON_PATHS.sparkles;
  if(!ICON_KEEP[name])glyph=glyph.replace(/fill="currentColor"/g,'style="fill:var(--mi-accent2)"');
  const acc=null;
  if(acc){const p=acc[0].startsWith('<')?acc[0]:`<path d="${acc[0]}"/>`;
    glyph+=`<g style="color:var(--mi-accent${acc[1]?'2':''})">${p}</g>`;}
  return glyph;
}
function icon(name,size=18,colorOverride){
  const sizes=[14,16,18,20,24,32,40,48,64];
  const s=sizes.reduce((a,b)=>Math.abs(b-size)<Math.abs(a-size)?b:a,18);
  if(name==='coins')return `<img decoding="async" class="ui-icon riyal-coin" data-icon-name="coins" src="${RIYAL_COIN}" width="${s}" height="${s}" alt="" aria-hidden="true" style="border-radius:50%;object-fit:cover;vertical-align:-3px">`;
  name=ICON_ALIAS[name]||name;
  const color=colorOverride||'currentColor';
  const glyph=modernGlyph(name);
  /* modern thin line: rendered stroke ~1.7, glyph inset to 84% */
  return `<svg class="ui-icon" data-icon-name="${name}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color:${color}" aria-hidden="true" focusable="false"><g transform="translate(1.92 1.92) scale(.84)">${glyph}</g></svg>`;
}
/* plainIcon: same modern thin line, inherits the surface color
   (bottom bars, headers) with sky/mint accents kept. */
function plainIcon(name,size=30){
  const paths={
    menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
    chat:'<path d="M20.5 14.8a3 3 0 0 1-3 3H8l-4.5 3.7V6.5a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3Z"/><path d="M8 8.2h8.5M8 12h5.5"/>',
    users:ICON_PATHS.users,compass:ICON_PATHS.compass,tools:ICON_PATHS.tools,
    gamepad:ICON_PATHS.gamepad,store:ICON_PATHS.store,'chat-round':ICON_PATHS.chat,
    bell:ICON_PATHS.bell,refresh:ICON_PATHS.refresh,palette:ICON_PATHS.palette,
    search:ICON_PATHS.search,settings:ICON_PATHS.settings,back:ICON_PATHS.back,
    x:ICON_PATHS.x,exit:ICON_PATHS.exit
  };
  const key=name==='chat-round'?'chat':name;
  let glyph=paths[name]||paths.menu;
  glyph=glyph.replace(/fill="currentColor"/g,'style="fill:var(--mi-accent2)"');
  const acc=null;
  if(acc&&name!=='chat'){const p=acc[0].startsWith('<')?acc[0]:`<path d="${acc[0]}"/>`;
    glyph+=`<g style="color:var(--mi-accent${acc[1]?'2':''})">${p}</g>`;}
  if(name==='chat')glyph+='<g style="color:var(--mi-accent2)"><path d="M8 12h5.5"/></g>';
  return `<svg class="ui-icon fb-plain" data-icon-name="${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${glyph}</svg>`;
}
function diceFace(n,size=88){
  const pos={1:[[12,12]],2:[[8,8],[16,16]],3:[[7.5,7.5],[12,12],[16.5,16.5]],4:[[8,8],[16,8],[8,16],[16,16]],5:[[7.5,7.5],[16.5,7.5],[12,12],[7.5,16.5],[16.5,16.5]],6:[[8,7],[16,7],[8,12],[16,12],[8,17],[16,17]]}[n]||[];
  return `<svg class="ui-icon" data-icon-name="dice-face" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/>${pos.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.5" style="fill:var(--mi-accent2)" stroke="none"/>`).join('')}</svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon,Number(el.dataset.size||20));});
applyI18n(document.body);i18nObserver.observe(document.body,{childList:true,subtree:true,characterData:true});

let me=null, boot=null, emailVerifyPromptPending=false, tab='discover', timers=[], curComm=null, commTab='trend';
/* ===== App identity (Ruckus default / legacy Saudimino) =====
   Server-side identity, toggled by the developer in developer
   settings and cached on the device. Ruckus renames Saudimino->Ruckus
   and S+->R+ in rendered text/attributes (official forums become
   Ruckus AR/EN/ES) and swaps in the R logo via html.ruckus-test CSS.
   Legacy restores everything exactly; no data is renamed either way,
   so toggling back and forth is always safe. */
let ruckusTestOn=identityRuckus();
const ruckusBrandText=t=>t.replace(/Saudimino\+/g,'Ruckus+').replace(/Saudimino/g,'Ruckus').replace(/\bS\+/g,'R+');
const RUCKUS_LOGO_BY_THEME={'rk-blue':'blueviolet','rk-hotpink':'hotpink','rk-magenta':'pink','rk-coral':'coral','rk-night':'electric','rk-green':'green'};
function ruckusLogoUrl(){return '/ruckus-logo-'+(RUCKUS_LOGO_BY_THEME[effectiveAppTheme()]||'blueviolet')+'.webp';}
/* RCM mark: inside a community it takes the app theme color (the six
   Ruckus themes); everywhere else (RCM interior, splash, legacy identity)
   it stays the original purple from the user's logo. The app colors and
   the RCM interior never change with it. */
const RCM_LOGO_BY_THEME={'rk-blue':'blue','rk-hotpink':'hotpink','rk-magenta':'magenta','rk-coral':'coral','rk-night':'night','rk-green':'green'};
function rcmLogoUrl(inCommunity){
  const v=inCommunity?RCM_LOGO_BY_THEME[effectiveAppTheme()]:null;
  return '/rcm-logo-'+(v||'purple')+'.webp';
}
function rcmMark(size,inCommunity){
  const s=size||22;
  return `<img decoding="async" class="rcm-mark" src="${rcmLogoUrl(inCommunity)}" alt="" width="${s}" height="${s}" style="width:${s}px;height:${s}px;border-radius:${Math.round(s*0.24)}px">`;
}
/* RCM entry splash: shows once when entering RCM from outside it
   (~2s, loading bar fills), never on internal section moves. */
let rcmSplashTimer=null;
function showRcmSplash(){
  if(document.querySelector('.rcm-splash'))return;
  const el=document.createElement('div');
  el.className='rcm-splash';el.setAttribute('aria-hidden','true');
  el.innerHTML=`<img decoding="async" src="${rcmLogoUrl(false)}" alt=""><div class="rcm-splash-name">R C M</div><div class="rcm-splash-sub">Ruckus Community Manager</div><div class="rcm-splash-bar"><i></i></div>`;
  document.body.appendChild(el);
  const reduced=document.documentElement.classList.contains('reduce-motion')
    ||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  clearTimeout(rcmSplashTimer);
  rcmSplashTimer=setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),380);},reduced?450:2000);
}
function ruckusApplyDom(root){
  if(!ruckusTestOn||!root||root.nodeType!==1)return;
  if(root.closest&&root.closest('[data-ruckus-keep]'))return;
  const _txt=root.textContent||'';
  if(_txt.indexOf('Saudimino')<0&&_txt.indexOf('S+')<0&&!(root.querySelector&&root.querySelector('img[src="/icon-192.png"],img[src="/icon-512.png"]')))return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){
    const par=n.parentElement;
    if(!par||par.closest('script,style,textarea,[contenteditable="true"],[data-ruckus-keep]'))return NodeFilter.FILTER_REJECT;
    return /Saudimino|\bS\+/.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
  const nodes=[];let n;while((n=walker.nextNode()))nodes.push(n);
  nodes.forEach(t=>{const v=ruckusBrandText(t.nodeValue);if(v!==t.nodeValue)t.nodeValue=v;});
  const els=[root,...root.querySelectorAll('[title],[aria-label],[placeholder],[alt]')];
  els.forEach(el=>{if(el.closest&&el.closest('[data-ruckus-keep]'))return;
    ['title','aria-label','placeholder','alt'].forEach(a=>{const v=el.getAttribute&&el.getAttribute(a);
      if(v&&/Saudimino|\bS\+/.test(v))el.setAttribute(a,ruckusBrandText(v));});});
  root.querySelectorAll('img[src="/icon-192.png"],img[src="/icon-512.png"]').forEach(img=>{img.src=ruckusLogoUrl();});
}
let ruckusObserver=null;
function ruckusStartObserver(){
  if(!ruckusTestOn||ruckusObserver||!document.body)return;
  ruckusApplyDom(document.body);
  ruckusObserver=new MutationObserver(ms=>{for(const m of ms){
    if(m.type==='characterData'){const par=m.target.parentElement;if(par)ruckusApplyDom(par);}
    else m.addedNodes.forEach(node=>{if(node.nodeType===1)ruckusApplyDom(node);
      else if(node.nodeType===3&&node.parentElement)ruckusApplyDom(node.parentElement);});}});
  ruckusObserver.observe(document.body,{childList:true,subtree:true,characterData:true});
}

async function devRunPageSpeed(btn){
  const box=$('#devPageSpeedResult'); if(!box)return;
  btn.disabled=true; box.innerHTML='<p>'+L('يفحص… انتظر نحو دقيقة','Checking… wait about a minute')+'</p>';
  try{
    const d=await api('/api/developer/pagespeed',{timeoutMs:90000,fresh:true});
    const score=d.score;
    const m=k=>({ 'largest-contentful-paint':d.lcp,'first-contentful-paint':d.fcp,'total-blocking-time':d.tbt,'cumulative-layout-shift':d.cls }[k]||'—');
    const opps=(d.opps||[]).map(a=>({title:a.title,displayValue:a.display}));
    box.innerHTML='<p style="font-size:28px;font-weight:900;margin:6px 0">'+score+'<span style="font-size:14px"> / 100</span></p>'
      +'<p>LCP: <b>'+m('largest-contentful-paint')+'</b> • FCP: <b>'+m('first-contentful-paint')+'</b><br>TBT: <b>'+m('total-blocking-time')+'</b> • CLS: <b>'+m('cumulative-layout-shift')+'</b></p>'
      +(opps.length?'<p><b>'+L('أهم التحسينات','Top fixes')+':</b></p><ul style="margin:4px 0;padding-inline-start:18px">'+opps.map(a=>'<li>'+esc(a.title)+(a.displayValue?' — '+esc(a.displayValue):'')+'</li>').join('')+'</ul>':'<p>'+L('ما فيه تحسينات كبيرة.','No big fixes.')+'</p>');
  }catch(e){ box.innerHTML='<p>'+L('تعذر الفحص الحين، جرّب التقرير الكامل.','Check failed, try the full report.')+'</p>'; }
  btn.disabled=false;
}
async function devToggleIdentity(on){
  if(!me||!me.isDeveloper)return;
  try{
    const d=await post('/api/developer/identity',{identity:on?'ruckus':'legacy'});
    try{localStorage.setItem('app-identity',d.identity||(on?'ruckus':'legacy'));}catch(e){}
    location.reload();
  }catch(e){toast(e.message||L('تعذر تبديل الهوية','Could not switch identity','No se pudo cambiar'));}
}

async function devToggleSignupRisk(on){
  try{const d=await post('/api/developer/signup-risk',{enabled:on});
    if(boot&&boot.site)boot.site.signupRiskCheck=on;
    toast(on?L('حماية الحسابات الوهمية اشتغلت','Fake-account protection on'):L('حماية الحسابات الوهمية انطفت','Fake-account protection off'));
    openDeveloperSettings();
  }catch(e){toast(e.message);}
}
async function devToggleEmailVerify(on){
  try{const d=await post('/api/developer/email-verification',{enabled:on});
    if(boot&&boot.site)boot.site.emailVerificationRequired=on;
    toast(on?L('توثيق الإيميل صار لازم للتسجيل','Email verification now required for signup'):L('توثيق الإيميل انطفى — التسجيل بدون رمز','Email verification off — signup without a code'));
    openDeveloperSettings();
  }catch(e){toast(e.message);}
}
async function devToggleTurnstile(on){
  try{await post('/api/developer/turnstile',{enabled:on});
    if(boot&&boot.site)boot.site.turnstileOff=!on;
    toast(on?'تحقق كلاودفلير اشتغل':'تحقق كلاودفلير انطفى');
    openDeveloperSettings();
  }catch(e){toast(e.message);}
}
ruckusStartObserver();
let navMode='global', lockedCommunityId=null, navStack=[], navRestoring=false, navReplaceNext=false, dmContext=null;
/* Community preview before joining: previewCommunityId is the community a
   non-member is looking inside. It is NOT the community lock: no
   fullscreen, no membership, and chats/interactions stay gated. */
let previewCommunityId=null;
const isPreviewing=cid=>!!cid&&previewCommunityId===cid&&!isCommunityLocked();
function previewJoinBarHtml(c){
  if(!c||c.joined)return '';
  if(!me)return `<div class="comm-preview-joinbar"><button type="button" id="previewJoinBtn" class="comm-preview-joinbtn" onclick="guestGoAuth('signup')">${L('سجّل عشان تنضم للمجتمع','Register to join the community','Regístrate para unirte')}</button></div>`;
  if(c.joinPending)return `<div class="comm-preview-joinbar"><button type="button" class="comm-preview-joinbtn pending" disabled>${icon('clock',18)} ${L('طلب انضمامك بانتظار موافقة القائد','Your join request is waiting for leader approval')}</button></div>`;
  return `<div class="comm-preview-joinbar"><button type="button" id="previewJoinBtn" class="comm-preview-joinbtn" onclick="joinComm(${c.id})">${c.left?L('العودة للمجتمع','Return to the community'):L('انضم للمجتمع','Join community')}</button></div>`;
}
function previewBannerHtml(){
  return `<div class="comm-preview-banner"><b>${icon('eye',18)} ${L('أنت تعاين المجتمع قبل الانضمام','You are previewing this community before joining')}</b>
  <p>${L('شوف المنشورات والدردشات من برا، وانضم وقت ما تبغى تدخل عليهم','Look at the posts and chats from outside, and join whenever you want to open them')}</p></div>`;
}
/* The lock sheet from the approved preview: trying to join a chat (or
   interact) while previewing asks for community membership first. */
function showPreviewJoinPrompt(cid){
  if(!me){openSheet(`<div role="alertdialog" aria-modal="true"><div class="preview-lock-ic">${icon('eye',34)}</div><div class="preview-lock-title">${L('أنت بوضع المعاينة','You are in preview mode','Estás en modo vista previa')}</div><p class="preview-lock-text">${L('تقدر تتجول وتشوف، بس الانضمام والتفاعل يحتاج حساب — سجّل وارجع لنفس المكان','You can browse and look around, but joining and interacting need an account','Puedes explorar, pero unirte e interactuar requiere una cuenta')}</p><button type="button" class="preview-lock-join" onclick="guestGoAuth('signup')">${L('سجّل الآن','Register now','Regístrate ahora','Cadastre-se agora','Зарегистрироваться')}</button><button type="button" class="preview-lock-keep" onclick="closeSheet();pulsePreviewJoinBtn()">${L('كمّل المعاينة','Keep previewing','Seguir explorando')}</button></div>`);return;}
  const c=(commData&&commData.community&&commData.community.id===cid)?commData.community
    :(boot&&boot.communities||[]).find(x=>x.id===cid)||curComm;
  const pending=!!(c&&c.joinPending);
  openSheet(`<div role="alertdialog" aria-modal="true" aria-label="${L('لازم تنضم للمجتمع أول','Join the community first')}">
    <div class="preview-lock-ic">${icon('lock',34)}</div>
    <div class="preview-lock-title">${L('لازم تنضم للمجتمع أول!','You must join the community first!')}</div>
    <p class="preview-lock-text">${pending
      ?L('طلب انضمامك وصل القائد وبانتظار الموافقة — إذا وافق تقدر تدخل الدردشات وتكتب وتتفاعل مع الأعضاء','Your join request reached the leader and is waiting for approval — once approved you can enter chats, write and interact with members')
      :L('المعاينة للشوف بس — انضم عشان تدخل الدردشات وتكتب وتتفاعل مع الأعضاء','Preview is for looking only — join to enter chats, write and interact with members')}</p>
    ${pending?`<button type="button" class="preview-lock-join" disabled style="opacity:.65">${L('طلبك بانتظار الموافقة','Request waiting for approval')}</button>`
      :`<button type="button" class="preview-lock-join" onclick="closeSheet();joinComm(${cid})">${c&&c.left?L('العودة للمجتمع','Return to the community'):L('انضم للمجتمع','Join community')}</button>`}
    <button type="button" class="preview-lock-keep" onclick="closeSheet();pulsePreviewJoinBtn()">${L('كمّل المعاينة','Keep previewing')}</button>
  </div>`);
}
function pulsePreviewJoinBtn(){
  const b=document.getElementById('previewJoinBtn');
  if(!b)return;
  b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse');
  setTimeout(()=>b.classList.remove('pulse'),1900);
}
/* Gate for interactions while previewing: returns true (and shows the
   lock sheet) when the action must wait for membership. */
function previewGate(cid){
  if(!isPreviewing(cid))return false;
  showPreviewJoinPrompt(cid);
  return true;
}
/* Posts while previewing: seen from the outside (trend tiles/cards) only.
   Tapping one asks for membership instead of opening the post page. */
function postOpenGate(pid,cid){
  const p=(window._postCache||{})[pid];
  const commId=cid||(p&&p.communityId);
  if(!commId||(p&&me&&p.authorId===me.id))return false;
  if(isPreviewing(commId)){showPreviewJoinPrompt(commId);return true;}
  const c=boot&&(boot.communities||[]).find(x=>x.id===commId);
  if(c&&!c.joined&&c.previewable&&!isCommunityLocked()){showPreviewJoinPrompt(commId);return true;}
  return false;
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Safe string argument inside an inline handler: esc() alone does NOT
   protect a JS string literal (the browser decodes &#39; before running
   the handler), so JSON-encode first, then HTML-escape the quotes. */
const jsArg=v=>esc(JSON.stringify(String(v??'')));
const safeHttpUrl=v=>{try{const u=new URL(String(v||'').trim());return (u.protocol==='https:'||u.protocol==='http:')?u.href:'';}catch(e){return '';}};
const safeHttpsHost=(v,host)=>{try{const u=new URL(String(v||'').trim());return u.protocol==='https:'&&u.hostname===host?u.href:'';}catch(e){return '';}};
/* CSS url() value from member data: only our image refs, data images,
   or plain https URLs without characters that can break the style attr. */
const cssUrl=v=>{const x=String(v||'');return /^(data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+|\/img\/[\w./-]+|\/vid\/[\w./-]+|https:\/\/[^\s"'()<>]+)$/.test(x)?x:'';};
const cssColor=(v,fb)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?v:fb;
/* ImageKit serves w-1200 for every image; avatars render at <=128px, so
   ask for 2x the display size instead of the full image in every list. */
const ikResize=(url,w)=>{const x=String(url||'');return x.startsWith('https://ik.imagekit.io/')?x.replace(/([?&]tr=)[^&]*/,'$1w-'+Math.min(256,Math.max(64,Math.round(w)))+',q-82,f-auto'):x;};
let apiInFlight=0;
function apiLoading(delta){apiInFlight=Math.max(0,apiInFlight+delta);const bar=document.getElementById('loadBar');if(!bar)return;
  if(apiInFlight>0){bar.classList.remove('done');bar.classList.add('on');}
  else{bar.classList.add('done');setTimeout(()=>{if(!apiInFlight){bar.classList.remove('on','done');}},220);}}
const apiGetInFlight=new Map();
/* Short GET cache: tab/community back-and-forth renders instantly from the
   last response instead of refetching. Live surfaces (chat, notifications,
   live rooms, matches, search) are never cached, and any mutation clears
   the whole cache so writes are never masked. opts.fresh forces a refetch
   (manual refresh button). */
const apiGetCache=new Map();
const API_CACHE_TTL=45000;
const API_CACHE_FRESH=8000;
function apiCacheable(path){
  return !/\/messages|\/api\/rooms\/\d+|\/api\/dms\/|\/api\/private-groups\/|my-chats|notifications|\/live\/|\/matches\/|search|heartbeat|username-available|site-status/.test(path);
}
function apiCacheClear(){apiGetCache.clear();}
/* Unhandled rejections (inline onclick async handlers): show each
   distinct error once per 30s, and never toast transient connection
   failures (server restarting/deploying, timeout, offline) — background
   polls retry on their own and a repeating «حدث خطأ» helps no one. */
const _rejToastAt=new Map();
window.addEventListener('unhandledrejection',e=>{
  const r=e&&e.reason; if(!r||r.name==='AbortError'||r.transient)return;
  const msg=(r&&r.message)||L('حدث خطأ، جرّب مرة ثانية','Something went wrong, try again');
  const now=Date.now(); if(now-(_rejToastAt.get(msg)||0)<30000)return; _rejToastAt.set(msg,now);
  try{toast(msg);}catch(_){}
});
async function api(path,opts={}){
  const isGet=!opts.method||opts.method==='GET';
  if(isGet&&apiGetInFlight.has(path))return apiGetInFlight.get(path);
  if(isGet&&!opts.fresh&&apiCacheable(path)){
    const hit=apiGetCache.get(path);
    if(hit&&Date.now()-hit.at<API_CACHE_TTL){
      // Stale-while-revalidate: navigation renders instantly from the last
      // response; a background fetch refreshes the cache for next time.
      if(Date.now()-hit.at>API_CACHE_FRESH)api(path,{fresh:true}).catch(()=>{});
      return hit.data;
    }
  }
  const {fresh:_fresh,timeoutMs:_timeoutMs,...fetchOpts}=opts;
  const run=(async()=>{apiLoading(1);try{
    /* Hard timeout: a hung fetch (deploy restart, sleeping server) used to
       wedge the chat poll in-flight forever — messages stopped arriving
       and sends stayed pending. Abort and let callers retry. */
    const ctrl=new AbortController();
    const timer=setTimeout(()=>ctrl.abort(),_timeoutMs||(isGet?12000:25000));
    let r;try{r=await fetch(path,{headers:{'Content-Type':'application/json'},...fetchOpts,signal:ctrl.signal});}
    catch(e){if(e&&e.name==='AbortError'){const t=new Error(L('الاتصال بطيء، حاول مرة ثانية','Connection timed out, try again'));t.transient=true;throw t;}
      if(e&&e.name==='TypeError'){const t=new Error(L('الاتصال يتعثر، جرّب بعد لحظات','Connection hiccup, try again in a moment'));t.transient=true;throw t;}throw e;}
    finally{clearTimeout(timer);}const d=await r.json().catch(()=>({}));if(!r.ok){if(d.maintenance&&d.site&&typeof applySiteStatus==='function')applySiteStatus(d.site);
      /* Non-JSON error = proxy/deploy restart (502/503/504), not an app
         error: mark transient so background callers stay silent. */
      const transient=!d.error&&[502,503,504].includes(r.status);
      const e=new Error(translatePhrase(d.error||(transient?L('الاتصال يتعثر، جرّب بعد لحظات','Connection hiccup, try again in a moment'):'حدث خطأ')));
      e.field=d.field||'';e.data=d;e.status=r.status;e.transient=transient;throw e;}
    if(isGet&&apiCacheable(path))apiGetCache.set(path,{at:Date.now(),data:d});
    if(!isGet)apiCacheClear();
    return d;}finally{apiLoading(-1);}})();
  if(isGet){apiGetInFlight.set(path,run);
    run.then(()=>apiGetInFlight.delete(path),()=>apiGetInFlight.delete(path));}
  return run;
}
/* Prefetch on pointerdown: by the time the tap lands (click), the data is
   already in flight or cached, so the screen opens without a wait. */
document.addEventListener('pointerdown',e=>{
  const el=e.target.closest&&e.target.closest('[onclick]');
  if(!el)return;
  const oc=el.getAttribute('onclick')||'';
  const m=/openCommunity\((\d+)(?:\s*,\s*'[^']*')?\s*\)/.exec(oc);
  if(m&&me)api('/api/communities/'+m[1]).catch(()=>{});
  const pm=/open(?:PostPage|WikiEntry|TrendPost|ProfileWikiEntry)\((\d+)/.exec(oc);
  if(pm&&me)api('/api/posts/'+pm[1]).catch(()=>{});
  const nav=el.closest('#nav button');
  if(nav&&me){api('/api/bootstrap').catch(()=>{});if(nav.dataset.tab==='chats')api('/api/my-chats').catch(()=>{});}
},{passive:true,capture:true});
/* PWA: register the service worker and offer a real install on Android
   Chrome (beforeinstallprompt). Dismissing hides it for 14 days. */
let deferredInstall=null;
/* Auto-update for the installed app: an iPhone home-screen app is usually
   RESUMED, not reloaded, so without this it keeps running whatever build
   it first opened with. Check the deployed version on open, on resume
   (pageshow / visibility / focus / back online) and once a minute while
   visible. Owner/developer accounts get the update banner and choose
   when to apply it; members never see the banner — a mismatch found
   while they are using the app is only remembered, and applied quietly
   (no banner, no veil, no toast) when they next return to the app,
   reloading into the new build in place (same community/tab/scroll). */
let appUpdateChecking=false,appUpdateLastCheck=0,appUpdateReloading=false;
let appUpdateVeilShown=false,appUpdateTestTimer=0,appUpdatePendingVersion='';
/* Set by a quiet member update just before it reloads: this boot skips
   the splash/intro like a veiled update, but shows no veil and no
   "updated" toast. Consumed here so it can never leak into a later boot. */
let appUpdateQuietBoot=(()=>{try{
  const t=+sessionStorage.getItem('saudimino-quiet-update')||0;
  if(t)sessionStorage.removeItem('saudimino-quiet-update');
  return !!(t&&Date.now()-t<120000);}catch(e){return false;}})();
/* One of the three update screens at random per update; the pick is kept in
   sessionStorage so the same screen survives the reload into the new build. */
function pickUpdateScreen(force){
  let i=(typeof force==='number'&&force>=0&&force<3)?force:-1;
  if(i<0){
    /* Guaranteed rotation (user 2026-12-25: stuck on one screen): the next
       refresh is never the same screen as the last one, across reloads and
       sessions — pure random could repeat, and a stale session pick could
       resurrect. Last shown lives in localStorage. */
    let last=parseInt(document.documentElement.dataset.uv,10);
    try{const stored=parseInt(localStorage.getItem('saudimino-update-screen-last'),10);
      if(stored>=0&&stored<3)last=stored;}catch(e){}
    i=(last>=0&&last<3)?(last+1+Math.floor(Math.random()*2))%3:Math.floor(Math.random()*3);
  }
  document.documentElement.dataset.uv=i;
  try{sessionStorage.setItem('saudimino-update-screen',String(i));
      localStorage.setItem('saudimino-update-screen-last',String(i));}catch(e){}
  return i;
}
/* While a refresh veil stays up (slow reload/boot), cycle fill ->
   assemble -> neon so it visibly moves between the three approved
   screens instead of sitting on one. Transform/opacity CSS only. */
let uvCycleTimer=0;
function startUvCycle(){
  clearInterval(uvCycleTimer);
  uvCycleTimer=setInterval(()=>{
    const v=document.getElementById('appUpdateVeil');
    if(!v||(!v.classList.contains('on')&&!document.documentElement.classList.contains('app-updating'))){
      clearInterval(uvCycleTimer);uvCycleTimer=0;return;}
    const cur=parseInt(document.documentElement.dataset.uv,10);
    const next=((cur>=0&&cur<3)?cur:0)+1;
    const i=next%3;
    document.documentElement.dataset.uv=i;
    try{sessionStorage.setItem('saudimino-update-screen',String(i));
        localStorage.setItem('saudimino-update-screen-last',String(i));}catch(e){}
  },2400);
}
function stopUvCycle(){clearInterval(uvCycleTimer);uvCycleTimer=0;}
/* Pure CSS loops only. The old WAAPI controller paused/scrubbed the
   animations (updateTiming/currentTime/playbackRate) and froze them on
   the phone; nothing here touches the animation clock anymore. The
   veil hides the moment the refresh completes. */
function uvLocalize(v){
  try{
    v.querySelectorAll('.uv-t').forEach(e=>e.textContent=L('جارٍ التحديث','Updating','Actualizando'));
    v.querySelectorAll('.uv-s').forEach(e=>e.textContent=L('ثوانٍ وترجع لنفس مكانك','Back to your place in seconds','Vuelves a tu sitio en segundos'));
  }catch(e){}
}
let appUpdateVeilMaxTimer=0;
function showAppUpdateVeil(screen){
  /* Already up (applyAppUpdate then reloadIntoLatestApp both show it):
     keep the same screen and clock instead of re-picking/restarting. */
  if(appUpdateVeilShown&&screen===undefined){
    const cur=document.getElementById('appUpdateVeil');
    if(cur&&(cur.classList.contains('on')||document.documentElement.classList.contains('app-updating')))return;
    appUpdateVeilShown=false; /* stale flag, veil already lifted: re-pick */
  }
  appUpdateVeilShown=true;
  const picked=pickUpdateScreen(screen);
  try{sessionStorage.setItem('saudimino-update-veil',String(Date.now()));}catch(e){}
  const v=document.getElementById('appUpdateVeil');if(!v)return;
  uvLocalize(v);v.style.visibility='';v.style.pointerEvents='';
  /* Animations are defined only under .on/app-updating, so adding the
     class starts them from frame one. No animation:none restart and no
     forced reflow: void offsetWidth flushed layout of the whole 2MB app
     on the main thread and froze the first frames on iPhone. */
  document.body.classList.add('uv-on');
  v.classList.add('on');
  startUvCycle();
  /* Hard max 8s in place too: if the reload stalls, lift the veil and
     hand the app back instead of trapping the member on this screen. */
  clearTimeout(appUpdateVeilMaxTimer);
  appUpdateVeilMaxTimer=setTimeout(()=>{appUpdateReloading=false;hideAppUpdateVeil();},8000);
  setTimeout(()=>{appUpdateReloading=false;hideAppUpdateVeil();},12000);
}
/* Developer-settings trial: play one update screen full-screen (or a random
   one) exactly as members see it; tap to close, auto-closes after 6s. */
function devTryUpdateScreen(i){
  showAppUpdateVeil(i>=0?i:undefined);
  const v=document.getElementById('appUpdateVeil');if(!v)return;
  clearTimeout(appUpdateTestTimer);
  const close=()=>{clearTimeout(appUpdateTestTimer);clearTimeout(appUpdateVeilMaxTimer);appUpdateVeilShown=false;stopUvCycle();
    try{sessionStorage.removeItem('saudimino-update-veil');sessionStorage.removeItem('saudimino-update-screen');}catch(e){}
    document.body.classList.remove('uv-on');
    v.classList.remove('on');v.removeEventListener('click',close);};
  v.addEventListener('click',close);
  appUpdateTestTimer=setTimeout(close,6000);
}
function hideAppUpdateVeil(){
  if(!appUpdateVeilShown&&!document.documentElement.classList.contains('app-updating'))return;
  /* Refresh is done: hide at once. */
  appUpdateVeilShown=false;clearTimeout(appUpdateTestTimer);clearTimeout(appUpdateVeilMaxTimer);stopUvCycle();
  try{sessionStorage.removeItem('saudimino-update-veil');sessionStorage.removeItem('saudimino-update-screen');}catch(e){}
  document.documentElement.classList.remove('app-updating');
  document.body.classList.remove('uv-on');
  const v=document.getElementById('appUpdateVeil');
  if(v){v.classList.remove('on');v.style.visibility='hidden';v.style.pointerEvents='none';}
  const quiet=appUpdateQuietBoot;appUpdateQuietBoot=false;
  document.documentElement.classList.remove('quiet-update');
  if(!quiet)try{toast(L('تم التحديث ✓','Updated ✓'));}catch(e){}
}
/* Reloaded into a new build: veil is already up from first paint (head
   script) and the splash is skipped; drop the splash node and arm a
   safety hide so a failed boot never leaves the screen blurred. */
const uvKillExpired=()=>{try{const t=+sessionStorage.getItem('saudimino-update-veil')||0;
  if(t&&Date.now()-t>=8000){appUpdateReloading=false;hideAppUpdateVeil();}}catch(e){}};
window.addEventListener('pageshow',uvKillExpired);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)uvKillExpired();});
if(document.documentElement.classList.contains('app-updating')){
  appUpdateVeilShown=true;if(!appUpdateQuietBoot)startUvCycle();
  setTimeout(hideAppUpdateVeil,8000);setTimeout(hideAppUpdateVeil,12000);
  try{
    const sp=document.getElementById('splash');if(sp)sp.remove();const ri=document.getElementById('ri-ruckusIntro');if(ri)ri.remove();
    const v=document.getElementById('appUpdateVeil');
    if(v&&!appUpdateQuietBoot)uvLocalize(v);
  }catch(e){}
}
let appUpdateBannerFor='';
function showAppUpdateBanner(version){
  if(appUpdateBannerFor===version)return;appUpdateBannerFor=version;
  let b=document.getElementById('appUpdateBanner');
  if(!b){
    b=document.createElement('div');b.id='appUpdateBanner';
    b.style.cssText='position:fixed;inset-inline:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:9999;background:rgba(255,255,255,.14);backdrop-filter:blur(18px) saturate(1.4);-webkit-backdrop-filter:blur(18px) saturate(1.4);color:#fff;border:1.5px solid rgba(255,255,255,.35);border-radius:20px;padding:12px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 10px 30px #0008';
    document.body.appendChild(b);
  }
  b.innerHTML='<img decoding="async" src="'+ruckusLogoUrl()+'" alt="" style="width:46px;height:46px;border-radius:12px;flex:none;display:block;box-shadow:0 6px 16px var(--rk-logo-glow,#6d28d955)">'
    +'<span style="flex:1;min-width:0"><b style="display:block;font-size:15px;font-weight:900;line-height:1.5">'+L('في شي رهيب انضاف !','Something awesome was added!')+'</b>'
    +'<span style="display:block;font-size:12.5px;opacity:.85;line-height:1.6">'+L('لاتخاف بترجع لنفس مكانك بعد التحديث','Do not worry, you will return to the same place after updating')+'</span></span>'
    +'<button aria-label="x" style="background:none;border:0;color:#fff;opacity:.85;font-size:16px;font-weight:900;cursor:pointer;padding:4px;flex:none" onclick="document.getElementById(\'appUpdateBanner\').remove()">✕</button>'
    +'<button style="background:var(--at-primary,#7c3aed);color:#fff;border:0;border-radius:12px;padding:11px 16px;font-weight:900;cursor:pointer;flex:none" onclick="applyAppUpdate()">'+L('حدّث الآن','Update now')+'</button>';
}
async function applyAppUpdate(){
  if(appUpdateReloading)return;appUpdateReloading=true;
  const b=document.getElementById('appUpdateBanner');if(b)b.remove();
  showAppUpdateVeil();
  await reloadIntoLatestApp(lockedCommunityId||(curComm&&curComm.id)||null,tab);
}
/* Member path: no banner, no veil, no toast — just reload into the new
   build in place. Only ever called on return to the app (open/resume),
   never while the member is actively using it. */
async function applyQuietAppUpdate(){
  if(appUpdateReloading)return;appUpdateReloading=true;
  const b=document.getElementById('appUpdateBanner');if(b)b.remove();
  appUpdateBannerFor='';
  /* If the reload somehow stalls, hand the app back instead of leaving
     every later update check blocked for the rest of the session. */
  setTimeout(()=>{appUpdateReloading=false;},12000);
  await reloadIntoLatestApp(lockedCommunityId||(curComm&&curComm.id)||null,tab,{quiet:true});
}
/* Banner is owner/developer-only. The server flag is authoritative (it
   knows the session before bootstrap loads `me`); a loaded developer
   `me` also counts, in case an older cached shell talks to a server
   that does not send the flag yet. null = viewer not known yet. */
function canSeeAppUpdateBanner(serverFlag){
  if(serverFlag===true||(me&&(me.isSiteOwner||me.isDeveloper)))return true;
  if(serverFlag===false||boot)return false;
  return null;
}
/* A quiet reload must not yank a member out of a live/voice room, a
   game, or an open sheet; the pending update applies on a later return. */
function appUpdateBusy(){
  try{
    if(document.querySelector('#sheetWrap.open'))return true;
    if(typeof liveSheetState!=='undefined'&&liveSheetState)return true;
    if(typeof rtc!=='undefined'&&rtc&&(rtc.stream||rtc.liveId))return true;
    if(typeof currentGame!=='undefined'&&(currentGame||gameMatch))return true;
  }catch(e){}
  return false;
}
async function checkForAppUpdate(force,onReturn){
  if(appUpdateChecking||appUpdateReloading)return;
  const nowMs=Date.now();
  if(!force&&nowMs-appUpdateLastCheck<10000)return;
  appUpdateLastCheck=nowMs;appUpdateChecking=true;
  try{
    const r=await fetch('/api/app-version?_='+nowMs,
      {cache:'no-store',credentials:'same-origin',headers:{'Cache-Control':'no-cache'}});
    if(!r.ok)return;
    const data=await r.json();
    const latest=data.version||'';
    const current=currentAppVersion();
    if(!latest||!current||latest===current){appUpdatePendingVersion='';return;}
    const banner=canSeeAppUpdateBanner(data.showUpdateBanner);
    if(banner===null){
      /* Viewer unknown yet (bootstrap pending / store starting): remember
         the update and re-check shortly instead of guessing a member
         quiet reload for what might be the owner. */
      appUpdatePendingVersion=latest;
      setTimeout(()=>checkForAppUpdate(true,onReturn),2500);
      return;
    }
    /* Loop guard: if we already reloaded for this exact version very
       recently and still see a mismatch, wait instead of spinning.
       Only marked when a banner is shown or a reload actually starts,
       so a member's pending update is not blocked by its own discovery. */
    const attemptRecent=()=>{try{
      const prev=JSON.parse(sessionStorage.getItem('saudimino-update-attempt')||'null');
      return !!(prev&&prev.version===latest&&nowMs-(prev.at||0)<90000);}catch(e){return false;}};
    const markAttempt=()=>{try{
      sessionStorage.setItem('saudimino-update-attempt',JSON.stringify({version:latest,at:nowMs}));}catch(e){}};
    if(banner){
      if(attemptRecent())return;
      markAttempt();
      showAppUpdateBanner(latest);
      return;
    }
    /* Member/guest: never the banner. Remember the update; apply it
       quietly only on return to the app, and not over an unsent draft,
       a live/voice room, a game, or an open sheet. */
    appUpdatePendingVersion=latest;
    const b=document.getElementById('appUpdateBanner');
    if(b){b.remove();appUpdateBannerFor='';}
    if(!onReturn)return;
    const ae=document.activeElement;
    const editing=ae&&(/INPUT|TEXTAREA/.test(ae.tagName)||ae.isContentEditable);
    const hasDraft=editing&&String(ae.value!=null?ae.value:ae.textContent||'').trim();
    if(hasDraft||appUpdateBusy())return;
    if(attemptRecent())return;
    markAttempt();
    await applyQuietAppUpdate();
  }catch(e){}finally{appUpdateChecking=false;}
}
/* Push deep link: capture the target synchronously at script start,
   before the update check can reload the page (its refresh-restore
   used to win and the chat/post from the notification was lost).
   sessionStorage survives that reload; bootApp consumes it first. */
function capturePendingPush(){
  try{
    const q=new URLSearchParams(location.search);
    if(q.has('push')){
      sessionStorage.setItem('saudimino-pending-push',JSON.stringify(
        {link:q.get('pushLink')||'',cid:+q.get('pushCid')||null,at:Date.now()}));
      history.replaceState(null,'',location.pathname+location.hash);
    }
  }catch(e){}
}
capturePendingPush();
function takePendingPush(){
  try{
    const v=JSON.parse(sessionStorage.getItem('saudimino-pending-push')||'null');
    sessionStorage.removeItem('saudimino-pending-push');
    if(v&&Date.now()-(v.at||0)<10*60000)return v;
  }catch(e){}
  return null;
}
async function openPushTarget(link,pcid){
  /* Same navigator as tapping a notification card, so a push about a
     post / report / wallet / follow lands on its target too — not
     just chats. No target at all still opens the alerts list. */
  try{
    if(!await openNotifLink(link,pcid,'',null))openNotifications(pcid);
  }catch(e){render();}
}
if('serviceWorker' in navigator){
  /* App already open: the worker messages us instead of navigate()
     (which iOS may silently refuse, leaving the user where they were
     after the splash). Ack so the worker knows not to fall back. */
  navigator.serviceWorker.addEventListener('message',e=>{
    if(!e.data||e.data.type!=='PUSH_OPEN')return;
    try{if(e.ports&&e.ports[0])e.ports[0].postMessage({ok:true});}catch(_){}
    let link='',cid=null;
    try{const q=new URL(e.data.url||'',location.origin).searchParams;
      link=q.get('pushLink')||'';cid=+q.get('pushCid')||null;}catch(_){}
    if(me){openPushTarget(link,cid).catch(()=>{});}
    else{try{sessionStorage.setItem('saudimino-pending-push',
      JSON.stringify({link,cid,at:Date.now()}));}catch(_){}}
  });
}
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
  const hadController=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    /* A new worker took over an already-controlled page: a deploy just
       landed, so verify the build and reload into it if needed. */
    if(hadController)checkForAppUpdate(true,false);
  });
  navigator.serviceWorker.register('/sw.js',{updateViaCache:'none',scope:'/'})
    .then(reg=>{
      /* Prune version-pinned assets from older deploys: the worker's
         single cache keeps every /app.js?v=…, /app.css?v=…, /chunk/…
         and /i18n-… URL it ever served, so each deploy added a full
         copy forever. Keep only the newest entry per asset path (the
         one this page is running, identified by its script/style
         URLs when visible) plus the unversioned shell/icons. */
      const pruneOldCaches=async()=>{
        try{
          if(!('caches' in window))return;
          const current=new Set();
          document.querySelectorAll('script[src],link[rel="stylesheet"][href]')
            .forEach(el=>{try{current.add(new URL(el.src||el.href,location.origin).pathname
              +(new URL(el.src||el.href,location.origin).search||''));}catch(e){}});
          for(const name of await caches.keys()){
            const cache=await caches.open(name);
            const reqs=await cache.keys();
            const byPath=new Map();
            for(const req of reqs){
              const u=new URL(req.url);
              if(!/^(\/app\.js|\/app\.css|\/chunk\/|\/i18n-)/.test(u.pathname))continue;
              if(!u.searchParams.has('v')&&!u.searchParams.has('retry'))continue;
              const list=byPath.get(u.pathname)||[];list.push(req);byPath.set(u.pathname,list);
            }
            for(const [path,list] of byPath){
              if(list.length<2)continue;
              const keep=list.find(r=>current.has(path+new URL(r.url).search))
                ||list[list.length-1];
              await Promise.all(list.filter(r=>r!==keep).map(r=>cache.delete(r)));
            }
          }
        }catch(e){}
      };
      pruneOldCaches();
      navigator.serviceWorker.addEventListener('controllerchange',pruneOldCaches);
      const poke=()=>{try{reg.update().catch(()=>{});}catch(e){}};
      poke();
      reg.addEventListener('updatefound',()=>{
        const nw=reg.installing;if(!nw)return;
        nw.addEventListener('statechange',()=>{
          if(nw.state==='installed'&&navigator.serviceWorker.controller){
            try{nw.postMessage({type:'SKIP_WAITING'});}catch(e){}
          }
        });
      });
      window.addEventListener('pageshow',poke);
      document.addEventListener('visibilitychange',()=>{
        if(document.visibilityState==='visible')poke();
      });
    }).catch(()=>{});
}
/* onReturn=true only for open/resume: that is when a member's pending
   update applies quietly. Focus/online/the minute timer only discover
   the update (banner for owner/developer, pending for members). */
window.addEventListener('pageshow',()=>checkForAppUpdate(true,true));
window.addEventListener('focus',()=>checkForAppUpdate(false,false));
window.addEventListener('online',()=>checkForAppUpdate(true,false));
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible')checkForAppUpdate(true,true);
});
setInterval(()=>{if(document.visibilityState==='visible')checkForAppUpdate(false,false);},60000);
checkForAppUpdate(true,true);

/* Install prompt sheet (owner approved 2026-12-25): shown to members
   on iPhone and Android who have not installed the app. Closing it
   (X / Later / Got it) silences it for 14 days on that device. It
   never shows in standalone (already installed) or inside the APK.
   The dev-settings test buttons call showInstallPrompt(platform,true)
   and do not touch the dismissal timer. */
const INSTALL_PROMPT_ENABLED=true;
function dismissInstallPrompt(test){
  if(!test){try{localStorage.setItem('installDismissedAt',String(Date.now()));}catch(_){}}
  closeSheet();
}
function maybeShowInstallPrompt(){
  if(!INSTALL_PROMPT_ENABLED||!me)return;
  try{
    if(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)return;
    if(navigator.standalone)return; /* iOS home-screen app */
    if(typeof isNativeApp==='function'&&isNativeApp())return; /* APK */
    if(Date.now()-(+localStorage.getItem('installDismissedAt')||0)<14*864e5)return;
  }catch(_){}
  const ua=navigator.userAgent||'';
  const ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const android=/android/i.test(ua);
  if(!ios&&!android)return;
  const wrap=document.getElementById('sheetWrap');
  if(wrap&&wrap.classList.contains('open'))return; /* another prompt won */
  showInstallPrompt(ios?'ios':'android');
}
function showInstallPrompt(platform,test){
  const ios=platform==='ios';
  const steps=ios?`
    <div class="ip-step"><span class="ip-num">1</span><span>${L('اضغط زر المشاركة أسفل سفاري','Tap the Share button at the bottom of Safari','Toca Compartir en Safari')}</span></div>
    <div class="ip-step"><span class="ip-num">2</span><span>${L('اختر «إضافة إلى الشاشة الرئيسية»','Choose “Add to Home Screen”','Elige «Añadir a pantalla de inicio»')}</span></div>
    <div class="ip-step"><span class="ip-num">3</span><span>${L('اضغط «إضافة»','Tap “Add”','Toca «Añadir»')}</span></div>
    <button type="button" class="ip-main" onclick="dismissInstallPrompt(${test?'true':'false'})">${L('تمام، فهمت','Got it','Entendido')}</button>`
  :`<p class="ip-body">${L('افتحه مثل أي تطبيق، بسرعة وبإشعاراته.','Open it like any app, fast and with its notifications.','Ábrelo como cualquier app, rápido y con notificaciones.')}</p>
    <button type="button" class="ip-main" onclick="installAppFromPrompt()">${L('تثبيت التطبيق','Install the app','Instalar la app')}</button>
    <p class="ip-alt">${L('أو من قائمة المتصفح ثم «تثبيت التطبيق»','Or from the browser menu, then “Install app”','O desde el menú del navegador, «Instalar app»')}</p>`;
  openSheet(`<div class="ip-grab"></div>
   <div class="ip-head"><img decoding="async" class="ip-logo" src="/icon-192.png" alt="">
    <div><div class="ip-title">${L('ثبّت Ruckus','Install Ruckus','Instala Ruckus')}</div>
    <div class="ip-sub">${L('على شاشتك الرئيسية','On your home screen','En tu pantalla de inicio')}</div></div>
    <button type="button" class="ip-x" aria-label="${L('إغلاق','Close','Cerrar')}" onclick="dismissInstallPrompt(${test?'true':'false'})">✕</button></div>
   ${steps}
   <button type="button" class="ip-later" onclick="dismissInstallPrompt(${test?'true':'false'})">${L('لاحقًا','Later','Más tarde')}</button>`,'install-prompt-sheet',true);
}
async function installAppFromPrompt(){
  if(!deferredInstall){toast(L('من قائمة المتصفح اختر «تثبيت التطبيق»','From the browser menu choose “Install app”'));return;}
  closeSheet();deferredInstall.prompt();
  try{await deferredInstall.userChoice;}catch(_){}deferredInstall=null;
}
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();deferredInstall=e;
});
window.addEventListener('appinstalled',()=>{
  deferredInstall=null;
  try{localStorage.setItem('installDismissedAt',String(Date.now()));}catch(_){}
  const bar=document.getElementById('installBar');if(bar)bar.classList.add('hidden');
});
async function installApp(){const bar=document.getElementById('installBar');if(bar)bar.classList.add('hidden');
  if(!deferredInstall)return;deferredInstall.prompt();
  try{await deferredInstall.userChoice;}catch(_){}deferredInstall=null;}
const lazyImgQueue=new Set();let lazyImgRaf=0;
function queueLazyImages(root){
  if(!root||root.nodeType!==1)return;
  if(root.tagName==='IMG')lazyImgQueue.add(root);
  else if(root.querySelectorAll)root.querySelectorAll('img').forEach(img=>lazyImgQueue.add(img));
  if(lazyImgRaf||!lazyImgQueue.size)return;
  lazyImgRaf=requestAnimationFrame(()=>{lazyImgRaf=0;
    lazyImgQueue.forEach(img=>{if(img.loading!=='eager')img.loading='lazy';img.decoding='async';});
    lazyImgQueue.clear();});
}
new MutationObserver(muts=>{
  for(const m of muts)for(const n of m.addedNodes)queueLazyImages(n);
}).observe(document.body,{childList:true,subtree:true});
function dismissInstall(){const bar=document.getElementById('installBar');if(bar)bar.classList.add('hidden');
  try{localStorage.setItem('installDismissedAt',String(Date.now()));}catch(_){}}
const post=(p,b)=>api(p,{method:'POST',body:JSON.stringify(b||{})});
function toast(msg,action){const el=$('#toast');if(!el)return;const text=translatePhrase(msg);
  /* Same toast again within 6s: keep the first, don't restart/extend it
     (polling callers used to stack «حدث خطأ» over and over). An action
     toast (chunk retry) always replaces it so the button stays live. */
  if(!action&&el.style.display==='block'&&el.textContent===text&&Date.now()-(el._at||0)<6000)return;
  el._at=Date.now();el.style.display='block';clearTimeout(el._t);
  if(action&&typeof action.fn==='function'){
    el.textContent='';el.style.pointerEvents='auto';
    const span=document.createElement('span');span.textContent=text;el.appendChild(span);
    const btn=document.createElement('button');btn.type='button';btn.className='toast-action';
    btn.textContent=action.label||L('إعادة المحاولة','Retry','Reintentar','Tentar de novo','Повторить');
    btn.onclick=()=>{clearTimeout(el._t);el.style.display='none';el.style.pointerEvents='none';action.fn();};
    el.appendChild(btn);
    el._t=setTimeout(()=>{el.style.display='none';el.style.pointerEvents='none';},9000);
  }else{
    el.style.pointerEvents='none';el.textContent=text;
    el._t=setTimeout(()=>el.style.display='none',2600);
  }}
/* Lazy chunks: one loader for every *-chunk.js (maint/intro/editors/
   chat/games/store/rcm/dev/story + the i18n dictionaries). A failed
   load is never silent: one automatic retry, then a toast with a
   retry button that re-runs that loader (the promise cache is reset
   by each wrapper, so the retry really re-fetches). The intro chunks
   pass quiet:true — they must never block entry, so they keep their
   silent fallback into the app after the automatic retry. */
let __chunkToastAt=0;
function chunkLoadFailed(retry,opts){
  if(opts&&opts.quiet)return;
  const now=Date.now();
  if(now-__chunkToastAt<1500)return; /* several chunks failing at once: one toast */
  __chunkToastAt=now;
  toast(L('تعذر تحميل جزء من التطبيق — تحقق من اتصالك','Could not load part of the app — check your connection','No se pudo cargar una parte de la app: revisa tu conexión','Não foi possível carregar parte do app — verifique sua conexão','Не удалось загрузить часть приложения — проверьте соединение'),
    retry?{label:L('إعادة المحاولة','Retry','Reintentar','Tentar de novo','Повторить'),
      fn:()=>{Promise.resolve().then(retry).then(()=>{
        toast(L('تم التحميل — جرّب مرة ثانية','Loaded — try again','Cargado: inténtalo de nuevo','Carregado — tente de novo','Загружено — попробуйте ещё раз'));
      }).catch(()=>{});}}:null);
}
/* A chunk that EXECUTED and threw (or loaded without registering its
   global) can never be re-executed in this page: its top-level
   let/const/function declarations already exist, so a second <script>
   dies with "already declared" and every retry fails the same way.
   Remember those sources, never re-run them, and offer a clean page
   reload instead. A pure network failure (script onerror, nothing
   executed) is still safe to retry in place. */
const __chunkRuntimeFailed=new Set();
function loadLazyChunk(src,globalName,opts){
  opts=opts||{};
  if(globalName&&window[globalName])return Promise.resolve(window[globalName]);
  const key=src.split('?')[0];
  if(__chunkRuntimeFailed.has(key)){
    const err=new Error('chunk-runtime');
    chunkLoadFailed(()=>location.reload(),opts);
    return Promise.reject(err);
  }
  const attempt=n=>new Promise((resolve,reject)=>{
    const sc=document.createElement('script');
    let runtimeError=false;
    const onErr=e=>{if(e&&e.filename&&e.filename.includes(key))runtimeError=true;};
    window.addEventListener('error',onErr,true);
    const done=fn=>{window.removeEventListener('error',onErr,true);fn();};
    sc.src=n?src+(src.includes('?')?'&':'?')+'retry='+n:src;
    sc.onload=()=>done(()=>{
      if(globalName&&!window[globalName])runtimeError=true;
      if(runtimeError&&!(globalName&&window[globalName])){
        __chunkRuntimeFailed.add(key);sc.remove();
        const err=new Error('chunk-runtime');err.runtime=true;reject(err);
      }else resolve(globalName?window[globalName]:true);
    });
    sc.onerror=()=>done(()=>{sc.remove();reject(new Error('chunk'));});
    document.head.appendChild(sc);
  });
  return attempt(0)
    .catch(err=>{
      if(err&&err.runtime)throw err; /* never re-execute a thrown chunk */
      return new Promise(r=>setTimeout(r,500)).then(()=>attempt(1));
    })
    .catch(err=>{
      chunkLoadFailed(err&&err.runtime?()=>location.reload():opts.retry,opts);
      throw err;
    });
}

/* ===== Site announcement + temporary maintenance =====
   Announcement shows to signed-in members only, never to visitors.
   Maintenance locks everyone except the developer account out (server
   enforces it on the API). The overlay is the approved animated page:
   a stepping gear with gold bolts on its face (ratchet clicks after
   the first tap, since browsers block autoplay sound), a big
   transparent logo drifting behind it, no retry button and no developer sign-in; it
   polls site status and lifts itself when maintenance ends. */
let siteStatus={announcement:{id:0,title:'',text:'',link:'',section:'all',postId:0,communityId:0,enabled:false},appTheme:'',identity:'ruckus',maintenance:{enabled:false,message:'',screen:'v1'}};
let maintenanceShown=false,sitePollTimer=null,maintRenderedKey='',maintPollTimer=null,maintAudio=null,maintNoiseBuf=null,maintSoundTimer=null;
let annModalTimer=null,annModalShownId=0;
function maybeShowGlobalAnnouncement(){
  /* Owner 2026-12-30: signed-in members only — never a visitor
     opening a link or about to register (server also withholds it). */
  if(!me)return;
  const a=siteStatus.announcement;
  if(!a||!a.enabled||!a.id||(!a.text&&!a.link)||annModalShownId===a.id)return;
  /* Targeted announcement: only its language section sees the window
     (guests by their current section, members by theirs). Switching
     into that section re-runs this via applySiteStatus. */
  if(a.section&&a.section!=='all'&&a.section!==section)return;
  if(document.getElementById('globalAnnWrap'))return;
  const seen=me?(+me.seenAnnouncementId||0):+(localStorage.getItem('ruckus-ann-seen')||0);
  if(seen===a.id)return;
  if(document.getElementById('splash')||document.documentElement.classList.contains('intro-play')||!boot||(siteStatus.maintenance.enabled&&!(me&&me.isDeveloper))){
    if(!annModalTimer)annModalTimer=setInterval(()=>{if(!document.getElementById('splash')&&!document.documentElement.classList.contains('intro-play')&&boot){clearInterval(annModalTimer);annModalTimer=null;maybeShowGlobalAnnouncement();}},400);
    return;
  }
  annModalShownId=a.id;
  const wrap=document.createElement('div');wrap.id='globalAnnWrap';wrap.className='global-ann-wrap';
  wrap.innerHTML=`<div class="global-ann-card" role="dialog" aria-modal="true" aria-label="${esc(a.title||'Ruckus')}">
    <div class="global-ann-head"><div class="global-ann-team">RUCKUS TEAM</div><div class="global-ann-wm" aria-label="Ruckus"><span class="global-ann-glyph" aria-hidden="true"></span><span aria-hidden="true">uckus</span></div></div>
    <div class="global-ann-body${(String(a.title||'').length>22||String(a.text||'').length>90)?' global-ann-long':''}"><h2 data-no-i18n>${esc(a.title||L('إعلان عام','Announcement'))}</h2>
    ${a.link?`<button type="button" class="global-ann-post" onclick="openGlobalAnnouncementPost(${a.id},${+a.communityId||0},${+a.postId||0})" aria-label="${L('فتح المنشور','Open post','Abrir publicación','Abrir publicação','Открыть пост')}">
      <span class="global-ann-post-img"></span>
      <span class="global-ann-post-meta"><b data-no-i18n>${L('جارٍ تحميل المنشور…','Loading post…','Cargando…','Carregando…','Загрузка…')}</b><small></small></span>
    </button>`:`<p data-no-i18n>${esc(a.text)}</p>`}
    <button type="button" class="global-ann-ok" onclick="dismissGlobalAnnouncement(${a.id})">${L('فهمت','Got it','Entendido','Entendi','Понятно')}</button></div></div>`;
  wrap.addEventListener('click',e=>{if(e.target===wrap)dismissGlobalAnnouncement(a.id);});
  document.body.appendChild(wrap);
  requestAnimationFrame(()=>requestAnimationFrame(()=>wrap.classList.add('global-ann-open')));
  const btn=wrap.querySelector('.global-ann-ok');if(btn)btn.focus();
  if(a.link)loadGlobalAnnouncementPost(wrap);
}
async function loadGlobalAnnouncementPost(wrap){
  try{
    const d=await api('/api/announcement/post',{fresh:true});
    const post=d&&d.post;if(!post||!document.body.contains(wrap))return;
    const box=wrap.querySelector('.global-ann-post');if(!box)return;
    const img=box.querySelector('.global-ann-post-img');
    if(post.image&&img)img.innerHTML=`<img decoding="async" src="${esc(post.image)}" alt="" loading="lazy" onerror="this.remove()">`;
    const meta=box.querySelector('.global-ann-post-meta');
    if(meta)meta.innerHTML=`<b data-no-i18n dir="auto">${esc(post.title||'')}</b>`
      +`<small dir="auto">${esc([post.communityName,post.authorName].filter(Boolean).join(' · '))}</small>`;
    if(post.communityId&&post.postId)
      box.setAttribute('onclick',`openGlobalAnnouncementPost(${siteStatus.announcement.id},${+post.communityId},${+post.postId})`);
  }catch(e){/* the announcement title still shows; فهمت still works */}
}
async function openGlobalAnnouncementPost(id,cid,pid){
  dismissGlobalAnnouncement(id);
  if(!cid||!pid)return;
  if(me){try{await openCommunity(cid,'trend',true);await openPostPage(pid,cid);}catch(e){toast(e.message||'');}return;}
  try{history.replaceState(null,'',location.pathname+'#post/'+cid+'/'+pid);}catch(e){}
  renderAuth('login');
}
function dismissGlobalAnnouncement(id){
  const wrap=document.getElementById('globalAnnWrap');if(wrap)wrap.remove();
  try{localStorage.setItem('ruckus-ann-seen',String(id));}catch(e){}
  if(me){me.seenAnnouncementId=id;post('/api/announcement/seen',{id}).catch(()=>{});}
}
function applySiteStatus(site){
  if(!site)return;
  const _srvIdentity=site.identity==='legacy'?'legacy':'ruckus';
  if(_srvIdentity!==appIdentity){
    appIdentity=_srvIdentity;
    try{localStorage.setItem('app-identity',_srvIdentity);}catch(e){}
    location.reload();return;
  }
  siteStatus={announcement:(site.announcement&&typeof site.announcement==='object')?site.announcement:{id:0,title:'',text:site.announcement||'',enabled:!!site.announcement},identity:_srvIdentity,
    appTheme:'',
    maintenance:{enabled:!!(site.maintenance&&site.maintenance.enabled),
      message:(site.maintenance&&site.maintenance.message)||'',
      screen:(site.maintenance&&site.maintenance.screen)==='v2'?'v2':'v1'}};
  /* Fixed default: Current (original) for everyone; the site status
     theme never applies — only a member's personal pick does. */
  siteStatus.appTheme='';
  applyAppSettings();
  const banner=$('#siteBanner');
  if(banner){
    const ownerMaint=siteStatus.maintenance.enabled&&me&&me.isDeveloper;
    const text=ownerMaint
      ?L('وضع الصيانة مفعّل — أنت وحدك تقدر تتصفح','Maintenance mode is on — only you can browse')
      :'';
    banner.classList.toggle('hidden',!text);
    banner.innerHTML=text?icon('announce',18)+'<span>'+esc(text)+'</span>':'';
  }
  maybeShowGlobalAnnouncement();
  const locked=siteStatus.maintenance.enabled&&!(me&&me.isDeveloper);
  if(locked){maintenanceShown=true;renderMaintenance();}
  else{
    stopMaintenanceFx();
    const wrap=$('#maintenanceWrap');if(wrap){wrap.classList.add('hidden');wrap.innerHTML='';}
    if(maintenanceShown){maintenanceShown=false;if(me)bootApp().catch(()=>{try{hideAppUpdateVeil();}catch(e){}renderAuth();});}
  }
}
function stopMaintenanceFx(){
  maintRenderedKey='';
  if(window.__maintChunk)window.__maintChunk.stop();
  if(window.__maint2Chunk)window.__maint2Chunk.stop();
  if(maintPollTimer){clearInterval(maintPollTimer);maintPollTimer=null;}
  if(maintSoundTimer){clearInterval(maintSoundTimer);maintSoundTimer=null;}
  if(maintAudio){try{maintAudio.close();}catch(e){}maintAudio=null;maintNoiseBuf=null;}
}
function maintClick(){
  if(!maintAudio||maintAudio.state!=='running'||document.hidden)return;
  const ctx=maintAudio,t=ctx.currentTime;
  const src=ctx.createBufferSource();src.buffer=maintNoiseBuf;
  const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2300+Math.random()*500;bp.Q.value=7;
  const g=ctx.createGain();g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.055);
  src.connect(bp);bp.connect(g);g.connect(ctx.destination);src.start(t);src.stop(t+.07);
  const osc=ctx.createOscillator();osc.type='triangle';
  osc.frequency.setValueAtTime(640,t);osc.frequency.exponentialRampToValueAtTime(190,t+.06);
  const og=ctx.createGain();og.gain.setValueAtTime(.045,t);og.gain.exponentialRampToValueAtTime(.001,t+.07);
  osc.connect(og);og.connect(ctx.destination);osc.start(t);osc.stop(t+.08);
}
function startMaintenanceSound(){
  if(maintSoundTimer)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{
    if(!maintAudio){
      maintAudio=new AC();
      maintNoiseBuf=maintAudio.createBuffer(1,maintAudio.sampleRate*.08,maintAudio.sampleRate);
      const d=maintNoiseBuf.getChannelData(0);
      for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
    }
    const begin=()=>{if(maintSoundTimer||!maintAudio||maintAudio.state!=='running')return;
      maintClick();maintSoundTimer=setInterval(maintClick,500);};
    if(maintAudio.state==='running')begin();
    else maintAudio.resume().then(begin).catch(()=>{});
  }catch(e){}
}
let __maintChunkPromise=null;
function loadMaintChunk(){
  if(window.__maintChunk)return Promise.resolve(window.__maintChunk);
  if(!__maintChunkPromise)__maintChunkPromise=loadLazyChunk('/chunk/maint.js?v=1','__maintChunk',
      {retry:()=>loadMaintChunk().then(()=>renderMaintenance())})
    .catch(e=>{__maintChunkPromise=null;throw e;});
  return __maintChunkPromise;
}
let __maint2ChunkPromise=null;
function loadMaint2Chunk(){
  if(window.__maint2Chunk)return Promise.resolve(window.__maint2Chunk);
  if(!__maint2ChunkPromise)__maint2ChunkPromise=loadLazyChunk('/chunk/maint2.js?v=1','__maint2Chunk',
      {retry:()=>loadMaint2Chunk().then(()=>renderMaintenance())})
    .catch(e=>{__maint2ChunkPromise=null;throw e;});
  return __maint2ChunkPromise;
}
function renderMaintenance(){
  const wrap=$('#maintenanceWrap');if(!wrap)return;
  const msg=siteStatus.maintenance.message||'';
  const screen=siteStatus.maintenance.screen==='v2'?'v2':'v1';
  const key=screen+'|'+lang+'|'+msg;
  if(maintRenderedKey===key&&!wrap.classList.contains('hidden'))return;
  maintRenderedKey=key;
  (screen==='v2'?loadMaint2Chunk():loadMaintChunk()).then(c=>{
    if(maintRenderedKey!==key)return;
    c.render(wrap,msg,false);
  }).catch(()=>{maintRenderedKey='';renderMaintenanceLegacy();});
  if(!maintPollTimer)maintPollTimer=setInterval(()=>{if(!document.hidden)pollSiteStatus();},12000);
}
function renderMaintenanceLegacy(){
  const wrap=$('#maintenanceWrap');if(!wrap)return;
  const msg=siteStatus.maintenance.message||L('نشتغل على تحسينات سريعة للموقع ونرجع أول ما نخلص، شكرًا لصبركم','We are making quick improvements and will be back as soon as we finish. Thanks for your patience.','Estamos haciendo mejoras rápidas y volveremos en cuanto terminemos. Gracias por tu paciencia.');
  const key=lang+'|'+msg;
  if(maintRenderedKey===key&&!wrap.classList.contains('hidden'))return;
  maintRenderedKey=key;
  const teeth=Array.from({length:8},(_,i)=>`<rect x="108" y="36" width="24" height="36" rx="4" fill="#a855f7" transform="rotate(${i*45} 120 120)"/>`).join('');
  const bolts=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<circle cx="${(120+94*Math.cos(a)).toFixed(1)}" cy="${(120+94*Math.sin(a)).toFixed(1)}" r="5" fill="#7c5cff"/>`;}).join('');
  const faceBolts=Array.from({length:8},(_,i)=>{const a=i*Math.PI/4+Math.PI/8;return `<circle cx="${(120+42*Math.cos(a)).toFixed(1)}" cy="${(120+42*Math.sin(a)).toFixed(1)}" r="4.5" fill="#f5c542"/>`;}).join('');
  wrap.innerHTML=`<div class="maint-bg-logo" aria-hidden="true"><i></i><i></i><b>S</b></div>
  <div class="maint-card">
    <div class="logo-ring"><span>S</span></div>
    <h1>Ruckus</h1>
    <div><span class="maint-chip">${L('صيانة مؤقتة','Temporary maintenance','Mantenimiento temporal')}</span></div>
    <div class="maint-gear-wrap" aria-hidden="true"><svg viewBox="0 0 240 240" width="100%" height="100%">
      <defs><radialGradient id="maintGearGrad" cx="42%" cy="38%"><stop offset="0%" stop-color="#a855f7"/><stop offset="100%" stop-color="#7c3aed"/></radialGradient></defs>
      <circle cx="120" cy="120" r="113" fill="#17113a88" stroke="#7c5cff" stroke-width="2"/>
      ${bolts}
      <g class="maint-gear">${teeth}<circle cx="120" cy="120" r="63" fill="url(#maintGearGrad)"/>${faceBolts}<circle cx="120" cy="120" r="27" fill="#0a0f33" stroke="#fff" stroke-width="4"/><circle cx="120" cy="120" r="16" fill="none" stroke="#7c5cff" stroke-width="2.5"/></g>
    </svg></div>
    <h2>${L('نرجع لكم قريبًا','We will be back soon','Volveremos pronto')}</h2>
    <p class="maint-msg" data-no-i18n>${esc(msg)}</p>
    <div class="maint-progress" aria-hidden="true"><i></i></div>
  </div>`;
  wrap.classList.remove('hidden');
  wrap.onpointerdown=()=>startMaintenanceSound();
  startMaintenanceSound();
  if(!maintPollTimer)maintPollTimer=setInterval(()=>{if(!document.hidden)pollSiteStatus();},12000);
}
async function pollSiteStatus(){
  try{const r=await fetch('/api/site-status');const d=await r.json().catch(()=>null);
    if(d&&d.site)applySiteStatus(d.site);}catch(e){}
}
function startSitePoll(){
  if(sitePollTimer)return;
  pollSiteStatus();
  sitePollTimer=setInterval(()=>{if(!document.hidden)pollSiteStatus();},45000);
}
function every(ms,fn){
  let stopped=false,inFlight=false,delay=ms;
  const tick=async()=>{
    if(stopped)return;
    if(!inFlight){inFlight=true;try{const next=await fn();if(Number.isFinite(next))delay=next;}catch(e){delay=Math.min(15000,Math.max(ms,delay*1.8));}finally{inFlight=false;}}
    if(!stopped)timer=setTimeout(tick,document.hidden?Math.max(delay,15000):(appSettings.dataSaver&&ms<=2500?Math.max(delay,6000):delay));
  };
  let timer=setTimeout(tick,ms);
  const handle={clear(){stopped=true;clearTimeout(timer);},reset(){if(stopped)return;delay=ms;clearTimeout(timer);timer=setTimeout(tick,ms);}};
  timers.push(handle);return handle;
}
function clearTimers(){if(typeof cleanupChat==='function')cleanupChat();if(typeof stopDonationCelebration==='function')stopDonationCelebration();if(typeof stopCheckinCelebration==='function')stopCheckinCelebration();if(typeof closeCreateMenu==='function')closeCreateMenu();if(typeof stopProfileAudio==='function')stopProfileAudio();timers.forEach(t=>{if(t&&t.clear)t.clear();else clearInterval(t);});timers=[];}
/* Splash chime: a short, gentle rising WebAudio tone (no audio file).
   Browsers may block sound before any interaction, so if the context is
   suspended we wait for the first tap/keypress while the splash is still
   showing, and never play it late after the splash is gone. */
(function(){
  let played=false,ctx=null;
  const events=['pointerdown','touchstart','keydown'];
  function cleanup(){events.forEach(ev=>document.removeEventListener(ev,onGesture,true));}
  function chime(){
    if(played||!ctx||ctx.state!=='running')return;
    if(!document.getElementById('splash')){cleanup();return;}
    played=true;cleanup();
    try{
      const t0=ctx.currentTime+0.03;
      const master=ctx.createGain();master.gain.value=0.5;
      const comp=ctx.createDynamicsCompressor();
      comp.threshold.value=-24;comp.knee.value=20;comp.ratio.value=6;
      comp.attack.value=0.004;comp.release.value=0.25;
      master.connect(comp);comp.connect(ctx.destination);
      /* E5 -> G#5 -> B5, soft sine bells with a faint octave shimmer. */
      [[659.25,0],[830.61,0.18],[987.77,0.36]].forEach(([freq,delay])=>{
        [[freq,0.11],[freq*2,0.025]].forEach(([f,peak])=>{
          const osc=ctx.createOscillator(),g=ctx.createGain();
          osc.type='sine';osc.frequency.value=f;
          const start=t0+delay;
          g.gain.setValueAtTime(0.0001,start);
          g.gain.exponentialRampToValueAtTime(peak,start+0.025);
          g.gain.exponentialRampToValueAtTime(0.0001,start+1.35);
          osc.connect(g);g.connect(master);
          osc.start(start);osc.stop(start+1.45);
        });
      });
    }catch(e){}
  }
  function onGesture(){
    if(!ctx)return;
    if(ctx.state==='suspended')ctx.resume().then(chime).catch(()=>{});
    else chime();
  }
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(AC&&document.getElementById('splash')){
      ctx=new AC();
      if(ctx.state==='running')chime();
      else{
        events.forEach(ev=>document.addEventListener(ev,onGesture,true));
        ctx.resume().then(chime).catch(()=>{});
      }
      setTimeout(cleanup,4000);
    }
  }catch(e){}
})();
/* Splash loading bar: drives the gradient fill, glowing ball and percent
   capsule together, then bursts sparkles at 100%. */
(function(){
  const bar=document.querySelector('#splash .splash-bar');if(!bar)return;
  const fill=bar.querySelector('.splash-fill'),ball=bar.querySelector('.splash-ball'),pct=document.querySelector('#splash .splash-pct');
  const set=p=>{fill.style.width=p+'%';ball.style.left=p+'%';if(pct){pct.style.left=p+'%';pct.textContent=Math.round(p)+(lang==='ar'?'٪':'%');}};
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){set(100);return;}
  const t0=performance.now()+200,dur=3400;
  const step=now=>{
    if(!document.getElementById('splash'))return;
    const t=Math.min(1,Math.max(0,(now-t0)/dur));
    set((1-Math.pow(1-t,3))*100);
    if(t<1)requestAnimationFrame(step);else bar.classList.add('done');
  };
  requestAnimationFrame(step);
})();
(function(){const s=$('#splash');if(!s)return;let gone=false;
  const kill=()=>{if(gone)return;gone=true;s.style.pointerEvents='none';s.style.opacity=0;setTimeout(()=>s.remove(),450);};
  const skipBtn=document.createElement('button');skipBtn.type='button';skipBtn.textContent=L('تخطي','Skip','Saltar','Pular','Пропустить');
  skipBtn.style.cssText='position:absolute;top:calc(env(safe-area-inset-top,0px) + 16px);inset-inline-end:16px;z-index:9;background:#ffffff22;border:1px solid #ffffff44;color:#fff;font-family:inherit;font-size:13px;font-weight:800;padding:7px 16px;border-radius:999px;cursor:pointer';
  s.appendChild(skipBtn);
  s.addEventListener('pointerdown',kill);
  /* Minimum display ~4s, but never drop the splash into a blank page
     on a slow network: hold until the app has actually rendered
     something (boot data or a non-empty view / auth screen), with a
     hard cap so it can never trap the member either. */
  const t0=Date.now();
  const ready=()=>{
    const v=document.getElementById('view');
    return !!((typeof boot!=='undefined'&&boot)
      ||(v&&v.children.length&&v.textContent.trim())
      ||document.querySelector('#email,.guest-explore,.chat-screen'));
  };
  const tick=()=>{
    if(gone||!s.isConnected)return;
    const waited=Date.now()-t0;
    if((waited>=4000&&ready())||waited>=14000){kill();return;}
    setTimeout(tick,250);
  };
  setTimeout(tick,4000);})();
/* Drake intro: lazy chunk, only when the launch flip picked it or the
   developer test button asks. Any tap skips (in the chunk), a hard
   9.5s safety cap ends it, and a failed chunk/image load enters the app at once
   — the intro can never block entry. */
let introChunkLoading=null;
function loadIntroChunk(){
  if(window.__rkIntroPlay)return Promise.resolve(true);
  if(introChunkLoading)return introChunkLoading;
  introChunkLoading=loadLazyChunk('/chunk/intro.js?v=7','__rkIntroPlay',{quiet:true})
    .then(()=>!!window.__rkIntroPlay)
    .catch(()=>{introChunkLoading=null;return false;});
  return introChunkLoading;
}
function playDrakeIntro(done){
  let finished=false;
  const finish=()=>{if(finished)return;finished=true;clearTimeout(cap);
    const sp=document.getElementById('splash');if(sp)sp.remove();
    const ri=document.getElementById('ri-ruckusIntro');
    document.documentElement.classList.remove('intro-play');
    if(ri){ri.style.transition='opacity .45s ease';ri.style.pointerEvents='none';ri.style.opacity='0';
      setTimeout(()=>{ri.remove();if(typeof done==='function')done();},450);}
    else if(typeof done==='function')done();};
  const cap=setTimeout(finish,9500);
  loadIntroChunk().then(ok=>{
    if(finished)return;
    if(!ok||!window.__rkIntroPlay){finish();return;}
    try{window.__rkIntroPlay(finish,lang);}catch(e){finish();}
  }).catch(finish);
}
/* Four Grok-designed intros: lazy chunk, same never-block-entry rules. */
let introsChunkLoading=null;
function loadIntrosChunk(){
  if(window.__rkIntrosPlay)return Promise.resolve(true);
  if(introsChunkLoading)return introsChunkLoading;
  introsChunkLoading=loadLazyChunk('/chunk/intros.js?v=9','__rkIntrosPlay',{quiet:true})
    .then(()=>!!window.__rkIntrosPlay)
    .catch(()=>{introsChunkLoading=null;return false;});
  return introsChunkLoading;
}
function playGrokIntro(kind,done){
  let finished=false;
  const finish=()=>{if(finished)return;finished=true;clearTimeout(cap);
    const sp=document.getElementById('splash');if(sp)sp.remove();
    document.documentElement.classList.remove('intro-play');
    if(typeof done==='function')done();};
  const cap=setTimeout(finish,5600);
  loadIntrosChunk().then(ok=>{
    if(finished)return;
    if(!ok||!window.__rkIntrosPlay){finish();return;}
    try{window.__rkIntrosPlay(kind,finish,lang);}catch(e){finish();}
  }).catch(finish);
}
if(document.documentElement.classList.contains('intro-play')
   &&!document.documentElement.classList.contains('app-updating')){
  const _launchIntro=document.documentElement.dataset.intro;
  if(_launchIntro==='drake')playDrakeIntro();
  else if(['bold','lively','elegant','neon'].includes(_launchIntro))playGrokIntro(_launchIntro);
  else document.documentElement.classList.remove('intro-play');
}
/* Developer test: play either intro full-screen over the current page
   and return to exactly where you were. */
function devTryIntro(kind){
  if(kind==='drake'){playDrakeIntro();return;}
  if(['bold','lively','elegant','neon'].includes(kind)){playGrokIntro(kind);return;}
  const old=document.getElementById('splash');if(old)old.remove();
  const sp=document.createElement('div');sp.id='splash';sp.innerHTML="<div class=\"splash-bg-logo\" aria-hidden=\"true\"><i></i><i></i><b>S</b></div><p class=\"splash-best\">\u0627\u0644\u062a\u0637\u0628\u064a\u0642 \u0627\u0644\u0623\u0641\u0636\u0644</p><div class=\"logo-ring\"><span class=\"splash-rings\" aria-hidden=\"true\"><i></i><i></i></span><span>S</span></div><h1>Ruckus</h1><p class=\"splash-tag\">\u0623\u0647\u0644\u0643 \u0648\u0646\u0627\u0633\u0643 \u0647\u0646\u0627</p><div class=\"splash-foot\"><p class=\"splash-dua\" data-no-i18n>\u0627\u0644\u0644\u0647\u0645 \u0627\u062c\u0639\u0644 \u0647\u0630\u0627 \u0627\u0644\u0628\u0644\u062f \u0622\u0645\u0646\u064b\u0627</p><div class=\"splash-bar-wrap\"><span class=\"splash-pct\">0\u066a</span><div class=\"splash-bar\"><i class=\"splash-fill\"><b></b></i><span class=\"splash-ball\"></span><span class=\"splash-burst\" aria-hidden=\"true\"><em style=\"--x:26px;--y:-20px;background:#22c55e\"></em><em style=\"--x:34px;--y:-6px;background:#a7f3c9\"></em><em style=\"--x:30px;--y:10px;background:#2ea6ff\"></em><em style=\"--x:16px;--y:22px;background:#f5c542\"></em><em style=\"--x:-4px;--y:28px;background:#22c55e\"></em><em style=\"--x:-20px;--y:18px;background:#a855f7\"></em><em style=\"--x:-26px;--y:-2px;background:#2ea6ff\"></em><em style=\"--x:-14px;--y:-22px;background:#f5c542\"></em><em style=\"--x:8px;--y:-28px;background:#a7f3c9\"></em></span></div></div></div>";
  sp.style.zIndex='10050';document.body.appendChild(sp);
  try{applySplashLanguage();}catch(e){}
  const bar=sp.querySelector('.splash-bar'),fill=bar&&bar.querySelector('.splash-fill'),
        ball=bar&&bar.querySelector('.splash-ball'),pct=sp.querySelector('.splash-pct');
  const t0=performance.now()+200,dur=3400;let closed=false;
  const close=()=>{if(closed)return;closed=true;sp.style.pointerEvents='none';sp.style.opacity=0;
    setTimeout(()=>sp.remove(),450);};
  sp.addEventListener('pointerdown',close);
  const step=now=>{if(closed||!sp.isConnected)return;
    const t=Math.min(1,Math.max(0,(now-t0)/dur)),p=(1-Math.pow(1-t,3))*100;
    if(fill)fill.style.width=p+'%';if(ball)ball.style.left=p+'%';
    if(pct){pct.style.left=p+'%';pct.textContent=Math.round(p)+(lang==='ar'?'٪':'%');}
    if(t<1)requestAnimationFrame(step);else if(bar)bar.classList.add('done');};
  requestAnimationFrame(step);
  setTimeout(close,4000);
}
/* Popularity (REP) level thresholds, exactly as the reference screenshots:
   LV1 <5, LV2 5, LV3 10, LV4 25, LV5 50, LV6 100, LV7 200, LV8 500,
   LV9 1,000, LV10 2,000, LV11 3,000, LV12 5,000, LV13 7,000, LV14 10,000,
   LV15 20,000, LV16 40,000, LV17 60,000, LV18 100,000, LV19 150,000,
   LV20 200,000. Index 0 is LV1's floor (0, shown as "<5"). */
const REP_LEVELS=[0,5,10,25,50,100,200,500,1000,2000,3000,5000,7000,10000,20000,40000,60000,100000,150000,200000];
const repLevelPct=(rep,level)=>level>=20?100:Math.min(100,Math.max(0,(rep-(REP_LEVELS[level-1]||0))/Math.max(1,(REP_LEVELS[level]||200000)-(REP_LEVELS[level-1]||0))*100));
function applyRepUpdate(cid,uid,rep,level){
  if(rep==null||!cid||!uid)return;
  try{
    if(typeof commData!=='undefined'&&commData){
      const m=(commData.members||[]).find(x=>x.id===uid);
      if(m&&commData.community&&commData.community.id===cid){m.rep=rep;m.reputation=rep;if(level)m.level=level;}
      if(me&&uid===me.id&&commData.community&&commData.community.id===cid){commData.community.myRep=rep;if(level)commData.community.myLevel=level;}
    }
    if(me&&uid===me.id&&typeof boot!=='undefined'&&boot){
      [(boot.communities||[]),(boot.myCommunities||[])].forEach(list=>list.forEach(c=>{if(c.id===cid){c.myRep=rep;if(level)c.myLevel=level;}}));
    }
    Object.values(window._postCache||{}).forEach(post=>{if(post&&post.communityId===cid&&post.authorId===uid&&post.author){post.author.rep=rep;post.author.reputation=rep;if(level)post.author.level=level;}});
  }catch(e){}
}
/* Level badges 1-20: the supplied badge artwork, served as light
   192px WebP from /lv/<n>.webp (immutable + service-worker cached)
   instead of the old internal SVG hexagons. REP limits above unchanged.
   Inline next to an avatar/name the badge stays small and consistent
   with the name and the 18px role pill (owner request): 20px default,
   18px in chat, 16px in online strips; only standalone displays
   (level bar, drawer, levels page, celebration) use bigger sizes. */
const levelBadgeImg=(level,size=30)=>{const l=Math.max(1,Math.min(20,Math.round(+level)||1));return `<img decoding="async" src="/lv/${l}.webp" width="${size}" height="${size}" alt="${L('المستوى '+l,'Level '+l,'Nivel '+l)}" data-level-badge="${l}" loading="lazy" decoding="async" draggable="false">`;};
const lvBadge=(l,size=20)=>!l?'':`<span class="lv-badge" title="${L('المستوى ','Level ')}${Math.max(1,Math.min(20,Math.round(+l)||1))}">${levelBadgeImg(l,size)}</span>`;
const badgeIcon=n=>ICON_PATHS[n]?icon(n,16):esc(n||'');
function commIconInner(c,size=54){
  if(c&&c.logo)return `<img decoding="async" src="${c.logo}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit">`;
  const v=(c&&c.icon)||'svg:chat';
  if(String(v).startsWith('svg:'))return icon(String(v).slice(4),Math.round(size*.55));
  return esc(v); // legacy user-chosen community symbol stays as chosen
}
const frameCss=(id,size=92)=>{const k=(+size||92)/92,sc=css=>String(css||'').replace(/(\d+(?:\.\d+)?)px/g,(m,n)=>Math.max(1,Math.round(+n*k*10)/10)+'px');if(id==='frame-plus')return `box-shadow:${sc('0 0 18px #f5d90a88')};`;const it=[...(boot?.store||[]),...(boot?.boostFrames||[])].find(i=>i.id===id);return it&&it.css&&it.css!=='none'?`box-shadow:${sc(it.css)};`:'';};
const plusFrameArt=(id,size)=>{if(id!=='frame-plus')return '';const fs=Math.round(size*FRAME_CANVAS_PX/FRAME_AVATAR_PX);return `<svg class="plus-frame-art" width="${fs}" height="${fs}" style="width:${fs}px;height:${fs}px" viewBox="0 0 1000 1000" data-frame-canvas="${FRAME_CANVAS_PX}" data-frame-avatar="${FRAME_AVATAR_PX}" aria-hidden="true" focusable="false"><circle cx="500" cy="500" r="400" fill="none" stroke="url(#splusGold)" stroke-width="35"/><circle class="splus-shine" cx="500" cy="500" r="400" fill="none" stroke="url(#splusShine)" stroke-width="35"/><circle cx="500" cy="500" r="442" fill="none" stroke="#b8860b" stroke-width="7" opacity=".45"/></svg>`;};
const plusFrameLogo=(id,size)=>{if(id!=='frame-plus')return '';const w=Math.max(16,Math.round(size*.4)),h=Math.round(w*40/48),sway=Math.max(5,Math.round(size*.22));return `<span class="plus-frame-logo" style="width:${w}px;height:${h}px;bottom:${-Math.round(h*.38)}px;--sway:${sway}px" aria-hidden="true">${plusMark()}</span>`;};
/* Frame standard: 1000x1000 canvas, 800px avatar opening centered, so
   every image frame renders at exactly 1.25x the avatar in all positions. */
const FRAME_CANVAS_PX=1000,FRAME_AVATAR_PX=800;
const frameImg=(id,size)=>{const it=(boot?.store||[]).find(i=>i.id===id);if(!it||!it.img)return '';const fs=Math.round(size*FRAME_CANVAS_PX/FRAME_AVATAR_PX);return `<img decoding="async" class="avatar-frame-img" src="${it.img}" width="${fs}" height="${fs}" style="width:${fs}px;height:${fs}px" data-frame-canvas="${FRAME_CANVAS_PX}" data-frame-avatar="${FRAME_AVATAR_PX}" alt="" aria-hidden="true" loading="lazy">`;};
/* Effective avatar frame: 'none' locally means explicitly no frame here
   (never fall back to the global frame), and the Ruckus+ frame only
   shows while the subscription is active. */
const effectiveFrame=u=>{if(!u||u.frameLocal==='none')return '';const f=u.frameLocal||u.frame||'';return ((f==='frame-plus'&&!u.plus)||['frame-ruckus-royal','frame-ruckus-wings','frame-ruckus-diamond'].includes(f))?'':f;};
const styleCss=id=>{const it=(boot?.store||[]).find(i=>i.id===id);return it?it.css:'';};
const bubbleCss=id=>{const it=(boot?.store||[]).find(i=>i.id===id&&i.kind==='bubble');return it?it.css:'';};
const effectCss=id=>{const it=(boot?.store||[]).find(i=>i.id===id&&i.kind==='effect');return it?it.css:'';};
const ROLE_RANK={member:0,curator:1,leader:2,agent:3};
const roleRank=r=>ROLE_RANK[r]??0;
/* One moderation gate for the profile menu and the reset banner, matching
   the server's moderate checks: actor is agent/leader/curator, target is
   not the agent, target's effective rank (coordinator counts as leader,
   like effRank server-side) is below the actor's, and never yourself. */
function moderationCanAct(c,m,uid){
  const myRole=c?(agentPowers(c)?'agent':c.myCoordinator&&c.role==='member'?'leader':c.role):null;
  const targetRole=m?m.role:'member';
  const targetRank=Math.max(roleRank(targetRole),(m&&m.coordinatorHere)?2:0);
  return ['agent','leader','curator'].includes(myRole)&&uid!==me.id&&targetRole!=='agent'&&targetRank<roleRank(myRole);
}
const roleLabel=r=>r==='agent'?L('الوكيل','Agent'):r==='leader'?L('قائد','Leader'):r==='curator'?L('منسق','Curator'):L('عضو','Member');
const DEFAULT_ROLE_BADGE_COLORS={agent:'#d97706',leader:'#7c3aed',curator:'#0284c7'};
const ROLE_BADGE_COLOR_PRESETS=['#d97706','#f59e0b','#dc2626','#db2777','#7c3aed','#2563eb','#0284c7','#059669','#16a34a','#111827'];
function roleBadgeColor(u,role){
  const c=u&&u.roleBadgeColors&&u.roleBadgeColors[role];
  return /^#[0-9a-f]{6}$/i.test(c||'')?c.toLowerCase():(DEFAULT_ROLE_BADGE_COLORS[role]||'#7c3aed');
}
function roleBadgeStyle(u,role){
  const color=roleBadgeColor(u,role),n=parseInt(color.slice(1),16);
  const lum=(0.2126*(n>>16&255)+0.7152*(n>>8&255)+0.0722*(n&255))/255;
  return `background:linear-gradient(145deg,color-mix(in srgb,${color} 68%,#fff),${color} 58%,color-mix(in srgb,${color} 72%,#000));color:${lum>0.72?'#111827':'#fff'};border-color:color-mix(in srgb,${color} 35%,#fff);box-shadow:0 3px 12px ${color}66`;
}
const plusMark=()=>{const letter=ruckusTestOn?'M10 34V7h13c6.5 0 10 3.4 10 8.2 0 4.9-3.6 8.3-10 8.3H10m13.5 0L32 34':'M31.5 8.5C25 3.8 13.5 4.2 10.8 10.6 8.4 16.4 14.5 19.4 21 22.2c6.8 2.9 10.6 5.8 8.6 10.2-2.2 4.9-13.4 5.6-19.4.8';return `<svg class="splus" viewBox="0 0 48 40" aria-hidden="true" focusable="false"><g fill="none" stroke-linecap="round"><path d="${letter}" stroke="url(#splusGold)" stroke-width="7"/><path d="M39.5 3.5v12M33.5 9.5h12" stroke="url(#splusGold)" stroke-width="6.2"/><path class="splus-shine" d="${letter}" stroke="url(#splusShine)" stroke-width="7"/><path class="splus-shine" d="M39.5 3.5v12M33.5 9.5h12" stroke="url(#splusShine)" stroke-width="6.2"/></g></svg>`;};
const checkSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 6.5"/></svg>';
const goldCheck=u=>u&&u.officialAccount?`<span class="name-badges"><span class="name-badge official-account" title="${L('حساب رسمي','Official account','Cuenta oficial')}" aria-label="${L('حساب رسمي','Official account','Cuenta oficial')}">${checkSvg}</span></span>`
  :(u&&u.blueCheck?`<span class="name-badges"><span class="name-badge blue-check" title="${L('حساب موثّق','Verified account','Cuenta verificada')}" aria-label="${L('حساب موثّق','Verified account','Cuenta verificada')}">${checkSvg}</span></span>`:'');
const nameBadge=(u,role,profile=false)=>{
  const r=role||(u&&u.role);
  const items=[];
  // An admin may hide their role chip in a community (cosmetic only);
  // the Ruckus+ S+ mark below is unaffected.
  const showRole=!(u&&u.roleBadgeVisible===false);
  if(u&&u.officialAccount)items.push({cls:'official-account',body:checkSvg,label:L('حساب رسمي','Official account','Cuenta oficial')});
  else if(u&&u.blueCheck)items.push({cls:'blue-check',body:checkSvg,label:L('حساب موثّق','Verified account','Cuenta verificada')});
  if(showRole&&r==='agent')items.push({cls:'agent',body:L('الوكيل','Agent'),label:L('الوكيل','Agent'),style:roleBadgeStyle(u,'agent')});
  else if(showRole&&r==='leader'&&!(u&&u.coordinatorHere))items.push({cls:'leader',body:L('قائد','Leader'),label:L('قائد المجتمع','Community leader'),style:roleBadgeStyle(u,'leader')});
  else if(showRole&&r==='curator')items.push({cls:'curator',body:L('منسق','Curator'),label:L('منسق المجتمع','Community curator'),style:roleBadgeStyle(u,'curator')});
  if(showRole&&u){const coords=[...new Set([...(Array.isArray(u.coordinators)?u.coordinators:[]),...(u.coordinator?[u.coordinator]:[])])];
    coords.forEach(label=>items.push({cls:'coordinator',body:`<span class="coord-check">✓</span>${esc(label)}`,label}));}
  if(showRole&&u&&u.supportTeam)items.push({cls:'support-team',body:L('الدعم الفني','Support','Soporte'),label:L('فريق الدعم الفني','Support team','Equipo de soporte')});
  if(u&&u.plus&&u.plusLogoVisible!==false)items.push({cls:'plus',body:plusMark(),label:L('مشترك Ruckus+','Ruckus+ subscriber')});
  if(!items.length)return '';
  return `<span class="name-badges">${items.map(x=>profile
    ?`<button type="button" class="name-badge ${x.cls} profile" data-name-badge="${x.cls}" ${x.style?`style="${x.style}"`:''} title="${esc(x.label)}" aria-label="${esc(x.label)}" onclick="event.stopPropagation();toast(${jsArg(x.label)})">${x.body}</button>`
    :`<span class="name-badge ${x.cls}" data-name-badge="${x.cls}" ${x.style?`style="${x.style}"`:''} title="${esc(x.label)}" aria-label="${esc(x.label)}">${x.body}</span>`).join('')}</span>`;
};
function roleButtonsHtml(cid,m,myRole,fn='studioRole',official=false){
  if(!m||m.id===me.id||m.role==='agent')return '';
  const btn=(role,label)=>`<span class="btn" role="button" onclick="event.stopPropagation();${fn}(${cid},${m.id},'${role}')">${label}</span>`;
  if(myRole==='agent'){
    const coord=official?btn(m.coordinator?'coordinator-off':'coordinator',m.coordinator?L('إزالة Coordinator','Remove Coordinator'):L('تعيين Coordinator','Make Coordinator')):'';
    if(m.role==='leader')return coord+btn('curator',L('تنزيل لمنسق','Demote to Curator'))+btn('member',L('تنزيل لعضو','Demote to Member'));
    if(m.role==='curator')return coord+btn('leader',L('ترقية لقائد','Promote to Leader'))+btn('member',L('إزالة التنسيق','Remove Curator'));
    return coord+btn('leader',L('ترقية لقائد','Promote to Leader'))+btn('curator',L('تعيين منسق','Make Curator'));
  }
  if(myRole==='leader'){
    if(m.role==='curator')return btn('member',L('إزالة التنسيق','Remove Curator'));
    if(m.role==='member')return btn('curator',L('تعيين منسق','Make Curator'));
  }
  return '';
}
const agentPowers=c=>!!(c&&(c.agentPowers||c.role==='agent'));
const leaderPowers=c=>!!(c&&(c.leaderPowers||['agent','leader'].includes(c.role)||c.myCoordinator));
const plusBadge=u=>u&&u.plus&&u.plusLogoVisible!==false?nameBadge({...u,role:null,officialAccount:false,blueCheck:false},null):'';
/* Inside chats (rooms, private groups, DMs) the name line stays clean:
   no R+ membership mark and no verification check beside the name.
   Role chips stay, and both marks remain everywhere else. */
const chatNameBadge=u=>u?nameBadge({...u,plus:false,officialAccount:false,blueCheck:false}):'';
/* Default member name color in chats is white; a color the member
   picked themself (anything but the stock purples) still shows. */
const displayNameColorValue=c=>!c||['#7c5cff','#7c3aed','#cfc9f5'].includes(String(c).toLowerCase())?'#fff':c;
const chatNameColor=u=>displayNameColorValue(u&&(u.accentLocal||u.accent||u.color));
const displayNameColor=chatNameColor;
function resetNameLabel(name){return name==='عضو مخالف'?L('عضو مخالف','Violating Member'):name;}
function memberDisplayName(u,fallback=''){
  if(!u)return fallback;
  if(u.profileReset&&(!u.localName||u.localName==='عضو مخالف'))return L('عضو مخالف','Violating Member');
  return u.localName||u.name||fallback;
}
/* Official @ruckus account name: blue Ruckus wordmark font/colour,
   everywhere its name is rendered; nobody else's name changes. */
const isRuckusOfficialUser=u=>!!u&&(u.noLevel||String(u.username||'').replace(/^@+/,'').toLowerCase()==='ruckus');
const nameTextHtml=(u,fallback='')=>{const nm=memberDisplayName(u,fallback);
  return isRuckusOfficialUser(u)?`<span class="rk-official-name">${esc(nm)}</span>`:esc(nm);};
function avatar(u,size=38,extra='',opts={}){
  if(!u)return `<div class="avatar" style="width:${size}px;height:${size}px;background:#555;font-size:${size*.42}px;${extra}">؟</div>`;
  if(typeof me!=='undefined'&&me&&u.id===me.id&&!u.avatar
     &&me.globalProfile&&me.globalProfile.avatar)
    u={...u,avatar:me.globalProfile.avatar,
       name:u.localName?u.name:(me.globalProfile.name||u.name)};
  const name=memberDisplayName(u,'؟');
  const av=cssUrl(u.avatar);const bg=isRuckusOfficialUser(u)?'':av?`background-image:url(${ikResize(av,size*2)})`:`background:${cssColor(u.accent||u.color,'#7c5cff')}`;
  /* Frames only where they are actually noticeable (48px+, profiles and
     other prominent spots). Small avatars (comments, lists,
     notifications, wiki requests) skip the frame image,
     glow and animated S+ art entirely — cheaper to render in long lists.
     The online dot likewise only rides large/profile-size avatars
     (64px+); small icons (search headers, lists, rows) stay clean. */
  const fid=((size>=48||opts.frame)&&!opts.noFrame)?effectiveFrame(u):'';
  const hasStory=opts.storyRing!=null?!!opts.storyRing:!!(window.__storyRingIds&&window.__storyRingIds.has(u.id));
  return `<div class="avatar${isRuckusOfficialUser(u)?' rk-official-avatar':''}${hasStory?' has-story':''}" data-story-uid="${u.id}"${opts.storyRing!=null?' data-story-keep="1"':''} style="width:${size}px;height:${size}px;font-size:${size*.42}px;${bg};${frameCss(fid,size)}${extra}">${u.avatar||isRuckusOfficialUser(u)?'':esc(name[0])}${frameImg(fid,size)}${plusFrameArt(fid,size)}${(u.appBadge||u.appBadgePink)&&size>=64&&!opts.noAppBadge?`<span class="ruckus-app-badge${u.appBadgePink?' pink':''}" style="font-size:${Math.max(9,Math.round(size*.155))}px" aria-hidden="true">Ruckus</span>`:''}${u.plusLogoVisible===false?'':plusFrameLogo(fid,size)}${!opts.noDot&&size>=64&&u.online&&u.visibility!=='invisible'?'<span class="online-dot"></span>':''}</div>`;
}
/* Host crown above the frame: wrap a host avatar so the crown badge
   renders on top of any equipped frame, top-center. */
function hostCrownHtml(big=false){return `<span class="host-crown-badge${big?' big':''}" title="${L('الهوست','Host')}" aria-label="${L('الهوست','Host')}">${icon('crown',big?17:11)}</span>`;}
function hostAvatar(u,size=38,isHost=false,extra='',opts={}){
  if(!isHost)return avatar(u,size,extra,opts);
  return `<span class="host-avatar-wrap">${avatar(u,size,extra,opts)}${hostCrownHtml(size>=72)}</span>`;
}
/* Floating community bottom bar (Menu / Online / + / Chats / Me).
   Online photos come from memberView.online, which the server already
   presence-filters: Invisible members are never online to others, so they
   appear in neither the photos nor the count. Red dots use real unread
   notification / chat counts for this community. */
function navAvatar(u,cls){
  if(!u)return `<span class="${cls} empty">${plainIcon('users',19)}</span>`;
  if(typeof me!=='undefined'&&me&&u.id===me.id&&!u.avatar
     &&me.globalProfile&&me.globalProfile.avatar)
    u={...u,avatar:me.globalProfile.avatar};
  const name=memberDisplayName(u,'؟');
  const av=cssUrl(u.avatar);const bg=isRuckusOfficialUser(u)?'':av?`background-image:url(${ikResize(av,96)})`:`background:${cssColor(u.accentLocal||u.accent||u.color,'#7c5cff')}`;
  return `<span class="${cls}${isRuckusOfficialUser(u)?' rk-official-avatar':''}" style="${bg}" title="${esc(name)}">${u.avatar||isRuckusOfficialUser(u)?'':esc(name[0])}</span>`;
}
function floatbarHtml(cid,data,joined){
  const members=(data&&data.members)||[];
  const online=members.filter(m=>m.online);
  const faces=online.filter(m=>m.id!==me.id)
    .sort((a,b)=>(roleRank(b.role)-roleRank(a.role))||((b.rep||0)-(a.rep||0)))
    .slice(0,2);
  const myMember=members.find(m=>m.id===me.id)||me;
  const menuDot=((data&&data.unreadNotifications)||0)>0;
  const chatDot=(((data&&data.rooms)||[]).reduce((s,r)=>s+(r.unread||0),0)+((data&&data.dmUnread)||0))>0;
  return `<div class="floatbar">
    <button onclick="openDrawer(${cid})" aria-label="${t('menu')}"><span class="fb-ic">${plainIcon('menu',30)}${menuDot?'<span class="fb-dot"></span>':''}</span>${t('menu')}</button>
    <button onclick="openOnline(${cid})" aria-label="${t('online')}"><span class="fb-online">${navAvatar(faces[0],'fb-ava a')}${navAvatar(faces[1],'fb-ava b')}${online.length?`<span class="fb-count">${online.length>99?'99+':online.length}</span>`:''}</span>${t('online')}</button>
    <button class="plus create-plus-trigger" onclick="${joined?`toggleCreateMenu(${cid},this)`:`joinComm(${cid})`}" aria-label="${t('create')}" aria-expanded="false">+</button>
    <button onclick="openCommunityDMs(${cid})" aria-label="${t('chats')}"><span class="fb-ic">${plainIcon('chat',30)}${chatDot?'<span class="fb-dot"></span>':''}</span>${t('chats')}</button>
    <button onclick="openMemberProfile(${cid},${me.id})" aria-label="${t('me')}"><span class="fb-ic">${navAvatar(myMember,'fb-me')}</span>${t('me')}</button>
  </div>`;
}
/* Create menu: colored icon grid above the floating bar; + becomes ✕. */
/* RPG and Character creation are paused for now (user request); existing
   published posts of those types still display and remain editable. */
const CREATE_ITEMS=[
  ['story','Story','film','#a78bfa'],
  ['question','Question','help','#f97316'],['chatroom','Public Chatroom','chat','#22c55e'],
  ['image','Image','image','#ec2d6b'],['link','Link','link','#4f5df5'],
  ['quiz','Quiz','note','#ec2d9b'],['poll','Poll','chart','#0ea5e9'],
  ['wiki','Wiki Entry','book','#f59e0b'],['blog','Blog','note','#0fb5ba'],
  ['drafts','Drafts','pencil','#e2e8f0']];
const POST_ICONS={question:`<circle cx="12" cy="12" r="9" opacity=".35" fill="currentColor" stroke="none"/><path d="M9 9.2a3 3 0 1 1 4.2 2.9c-.8.4-1.2 1-1.2 1.9"/><circle cx="12" cy="17.4" r="1.2" fill="currentColor" stroke="none"/>`,image:`<rect x="3" y="4" width="18" height="16" rx="4.5"/><path d="M3.5 17.5l5-5 4 4 3-3 5 4.5c-.5 1.3-1.8 2-3.5 2H7c-1.7 0-3-.9-3.5-2.5z" opacity=".35" fill="currentColor" stroke="none"/><path d="M3.5 17.5l5-5 6.5 6.5M13 16l2.5-2.5 5 4.5"/><circle cx="15.5" cy="8.8" r="1.7" fill="currentColor" stroke="none"/>`,drafts:`<path d="M15 4.5l4.500 4.500L9 19.500l-5.500 1 1-5.500z" opacity=".35" fill="currentColor" stroke="none"/><path d="M15 4.5a2.1 2.1 0 0 1 3 0l1.5 1.5a2.1 2.1 0 0 1 0 3L9 19.5l-5.5 1 1-5.5zM13 6.5l4.500 4.500"/><path d="M13.500 20.500h7" stroke-dasharray="1.500 3"/>`,link:`<path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.24 4.24 0 0 0-6-6l-1.2 1.2"/><path d="M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.24 4.24 0 0 0 6 6l1.2-1.2"/>`,chat:`<path d="M10 3.5c4 0 7 2.6 7 6s-3 6-7 6c-.8 0-1.6-.1-2.3-.3L4 17l1.1-3.200C3.800 12.700 3 11.200 3 9.500c0-3.400 3-6 7-6z" opacity=".35" fill="currentColor" stroke="none"/><path d="M10 3.5c4 0 7 2.6 7 6s-3 6-7 6c-.8 0-1.6-.1-2.3-.3L4 17l1.1-3.2C3.8 12.7 3 11.2 3 9.5c0-3.4 3-6 7-6z"/><path d="M19.5 11.5c1 .9 1.5 2 1.5 3.3 0 1.200-.5 2.300-1.300 3.100l.8 2.600-3-1.400c-1.800.5-3.800.2-5-.8"/><path d="M7 9.5h.01M10 9.5h.01M13 9.5h.01" stroke-width="2.4"/>`,wiki:`<path d="M12 6.500C9.500 4.500 6.500 4.200 3 5v13.500c3.500-.8 6.500-.5 9 1.500z" opacity=".35" fill="currentColor" stroke="none"/><path d="M12 6.500C9.500 4.500 6.500 4.200 3 5v13.500c3.500-.8 6.500-.5 9 1.500 2.500-2 5.500-2.300 9-1.500V5c-3.500-.8-6.500-.5-9 1.500zM12 6.500V20"/><path d="M15 9.5l3-.4M15 13l3-.4"/>`,quiz:`<rect x="4.5" y="4.5" width="15" height="17" rx="4" opacity=".35" fill="currentColor" stroke="none"/><rect x="4.5" y="4.5" width="15" height="17" rx="4"/><rect x="8.5" y="2.5" width="7" height="4" rx="1.8" fill="currentColor" stroke="none"/><path d="M8.5 13.5l2.5 2.5 4.5-5"/>`,blog:`<rect x="4" y="3" width="16" height="18" rx="4.5"/><rect x="7.5" y="6.5" width="9" height="5" rx="1.8" opacity=".35" fill="currentColor" stroke="none"/><path d="M8 15h8M8 17.8h5"/>`,story:`<rect x="7" y="3" width="10" height="18" rx="3.5" opacity=".35" fill="currentColor" stroke="none"/><rect x="7" y="3" width="10" height="18" rx="3.5"/><path d="M3.5 7v10M20.5 7v10"/><path d="M10.5 9.5v5l4-2.5z" fill="currentColor" stroke="none"/>`,poll:`<rect x="3.5" y="11" width="4.5" height="9.5" rx="2" opacity=".35" fill="currentColor" stroke="none"/><rect x="9.75" y="3.5" width="4.5" height="17" rx="2" fill="currentColor" stroke="none"/><rect x="16" y="8" width="4.5" height="12.5" rx="2" opacity=".35" fill="currentColor" stroke="none"/><rect x="3.5" y="11" width="4.5" height="9.5" rx="2"/><rect x="16" y="8" width="4.5" height="12.5" rx="2"/>`};
function closeCreateMenu(){
  const m=$('#createMenu');if(m)m.remove();
  document.querySelectorAll('.create-plus-trigger.open').forEach(p=>{
    p.classList.remove('open');if(p.id!=='scrollDockPlus')p.textContent='+';p.setAttribute('aria-expanded','false');
  });
}
let boostAudioCtx=null;
function playBoostSound(){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!boostAudioCtx)boostAudioCtx=new AC();
    const ctx=boostAudioCtx;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const t0=ctx.currentTime+0.01,dur=0.5;
    /* Polished electric zap: compressed, filtered arc crackle + voltage
       sweep + body thump, clear and electric without harsh clipping. */
    const master=ctx.createGain();master.gain.value=0.92;
    const comp=ctx.createDynamicsCompressor();
    comp.threshold.value=-18;comp.knee.value=18;comp.ratio.value=8;
    comp.attack.value=0.002;comp.release.value=0.16;
    const polish=ctx.createBiquadFilter();
    polish.type='lowpass';polish.frequency.value=6800;polish.Q.value=0.35;
    master.connect(polish);polish.connect(comp);comp.connect(ctx.destination);
    const len=Math.max(1,Math.floor(ctx.sampleRate*dur));
    const buf=ctx.createBuffer(1,len,ctx.sampleRate),data=buf.getChannelData(0);
    let gate=0,level=0;
    for(let i=0;i<len;i++){
      const k=i/len;
      if(i%Math.floor(ctx.sampleRate*0.018)===0){gate=Math.random()<0.78?1:0.12;level=0.45+Math.random()*0.55;}
      const burst=Math.pow(1-k,1.35)*(0.35+0.65*Math.abs(Math.sin(k*Math.PI*7)));
      data[i]=(Math.random()*2-1)*gate*level*burst;
    }
    const arc=ctx.createBufferSource();arc.buffer=buf;
    const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=0.85;
    bp.frequency.setValueAtTime(4600,t0);
    bp.frequency.exponentialRampToValueAtTime(1350,t0+dur);
    const arcGain=ctx.createGain();
    arcGain.gain.setValueAtTime(0.0001,t0);
    arcGain.gain.exponentialRampToValueAtTime(0.34,t0+0.018);
    arcGain.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    arc.connect(bp);bp.connect(arcGain);arcGain.connect(master);
    arc.start(t0);arc.stop(t0+dur);
    const snap=ctx.createOscillator(),snapGain=ctx.createGain();
    snap.type='square';
    snap.frequency.setValueAtTime(2900,t0);
    snap.frequency.exponentialRampToValueAtTime(720,t0+0.075);
    snapGain.gain.setValueAtTime(0.045,t0);
    snapGain.gain.exponentialRampToValueAtTime(0.0001,t0+0.09);
    snap.connect(snapGain);snapGain.connect(master);
    snap.start(t0);snap.stop(t0+0.1);
    const zap=ctx.createOscillator(),zapFilter=ctx.createBiquadFilter(),zapGain=ctx.createGain();
    zap.type='sawtooth';
    zap.frequency.setValueAtTime(1750,t0);
    zap.frequency.exponentialRampToValueAtTime(310,t0+0.34);
    zapFilter.type='lowpass';zapFilter.frequency.value=2400;zapFilter.Q.value=2.2;
    zapGain.gain.setValueAtTime(0.0001,t0);
    zapGain.gain.exponentialRampToValueAtTime(0.055,t0+0.025);
    zapGain.gain.exponentialRampToValueAtTime(0.0001,t0+0.38);
    zap.connect(zapFilter);zapFilter.connect(zapGain);zapGain.connect(master);
    zap.start(t0);zap.stop(t0+0.4);
    const thump=ctx.createOscillator(),thumpGain=ctx.createGain();
    thump.type='sine';
    thump.frequency.setValueAtTime(155,t0);
    thump.frequency.exponentialRampToValueAtTime(72,t0+0.2);
    thumpGain.gain.setValueAtTime(0.075,t0);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001,t0+0.24);
    thump.connect(thumpGain);thumpGain.connect(master);
    thump.start(t0);thump.stop(t0+0.26);
    const ping=ctx.createOscillator(),pingGain=ctx.createGain();
    ping.type='sine';
    ping.frequency.setValueAtTime(2350,t0+0.16);
    ping.frequency.exponentialRampToValueAtTime(3150,t0+0.34);
    pingGain.gain.setValueAtTime(0.0001,t0+0.16);
    pingGain.gain.exponentialRampToValueAtTime(0.035,t0+0.2);
    pingGain.gain.exponentialRampToValueAtTime(0.0001,t0+0.46);
    ping.connect(pingGain);pingGain.connect(master);
    ping.start(t0+0.16);ping.stop(t0+0.48);
    setTimeout(()=>{try{master.disconnect();polish.disconnect();comp.disconnect();}catch(e){}},850);
  }catch(e){}
}
function boostElectric(btn){
  try{
    if(!btn||!btn.isConnected)return;
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const r=btn.getBoundingClientRect();if(!r.width)return;
    btn.classList.remove('boost-electric-press');void btn.offsetWidth;btn.classList.add('boost-electric-press');
    setTimeout(()=>btn.classList.remove('boost-electric-press'),500);
    const ov=document.createElement('div');ov.className='boost-electric';ov.setAttribute('aria-hidden','true');
    ov.style.left=r.left+'px';ov.style.top=r.top+'px';ov.style.width=r.width+'px';ov.style.height=r.height+'px';
    ov.innerHTML='<span class="boost-electric-ring"></span><span class="boost-electric-ring green"></span><span class="boost-electric-arc"></span>';
    const n=20;
    for(let i=0;i<n;i++){
      const b=document.createElement('i');
      b.className='boost-electric-bolt '+(i%2?'green':'violet');
      const a=(Math.PI*2*i)/n+(Math.random()-.5)*.35;
      const dist=Math.max(r.width,r.height)*.78+30+Math.random()*38;
      b.style.left=(50+Math.cos(a)*46)+'%';b.style.top=(50+Math.sin(a)*46)+'%';
      b.style.setProperty('--dx',(Math.cos(a)*dist*.55)+'px');
      b.style.setProperty('--dy',(Math.sin(a)*dist*.55)+'px');
      b.style.setProperty('--rot',((a*180/Math.PI)+90+(Math.random()-.5)*36)+'deg');
      b.style.animationDelay=Math.round(Math.random()*90)+'ms';
      ov.appendChild(b);
    }
    for(let i=0;i<18;i++){
      const sp=document.createElement('i');
      sp.className='boost-electric-spark '+(i%2?'green':'violet');
      const a=Math.random()*Math.PI*2,dist=Math.max(r.width,r.height)*(.55+Math.random()*.65)+24;
      sp.style.left=(50+Math.cos(a)*44)+'%';sp.style.top=(50+Math.sin(a)*44)+'%';
      sp.style.setProperty('--dx',(Math.cos(a)*dist*.62)+'px');
      sp.style.setProperty('--dy',(Math.sin(a)*dist*.62)+'px');
      sp.style.animationDelay=Math.round(Math.random()*110)+'ms';
      ov.appendChild(sp);
    }
    document.body.appendChild(ov);
    setTimeout(()=>ov.remove(),900);
  }catch(e){}
}

/* Boost frame unlock celebration: big frame reveal with violet/green
   electricity, confetti, sparks and an achievement sound. Equipping a
   boost frame happens here / on the Boosts page, not in profile editor. */
function playBoostUnlockSound(){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!boostAudioCtx)boostAudioCtx=new AC();
    const ctx=boostAudioCtx;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const t0=ctx.currentTime+0.02;
    const master=ctx.createGain();master.gain.value=0.9;
    const comp=ctx.createDynamicsCompressor();
    comp.threshold.value=-16;comp.knee.value=16;comp.ratio.value=7;
    comp.attack.value=0.002;comp.release.value=0.22;
    master.connect(comp);comp.connect(ctx.destination);
    /* Rising electric sweep into the reveal. */
    const sweep=ctx.createOscillator(),sweepF=ctx.createBiquadFilter(),sweepG=ctx.createGain();
    sweep.type='sawtooth';
    sweep.frequency.setValueAtTime(240,t0);
    sweep.frequency.exponentialRampToValueAtTime(1560,t0+0.42);
    sweepF.type='lowpass';sweepF.Q.value=4;
    sweepF.frequency.setValueAtTime(700,t0);
    sweepF.frequency.exponentialRampToValueAtTime(4200,t0+0.42);
    sweepG.gain.setValueAtTime(0.0001,t0);
    sweepG.gain.exponentialRampToValueAtTime(0.045,t0+0.1);
    sweepG.gain.exponentialRampToValueAtTime(0.0001,t0+0.5);
    sweep.connect(sweepF);sweepF.connect(sweepG);sweepG.connect(master);
    sweep.start(t0);sweep.stop(t0+0.52);
    /* Achievement arpeggio: bright major climb with a sparkle top. */
    const notes=[523.25,659.25,783.99,1046.5,1318.5];
    notes.forEach((fq,i)=>{
      const at=t0+0.34+i*0.11;
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='triangle';o.frequency.value=fq;
      g.gain.setValueAtTime(0.0001,at);
      g.gain.exponentialRampToValueAtTime(i===notes.length-1?0.16:0.12,at+0.02);
      g.gain.exponentialRampToValueAtTime(0.0001,at+(i===notes.length-1?0.85:0.42));
      o.connect(g);g.connect(master);o.start(at);o.stop(at+0.9);
      const h=ctx.createOscillator(),hg=ctx.createGain();
      h.type='sine';h.frequency.value=fq*2;
      hg.gain.setValueAtTime(0.0001,at);
      hg.gain.exponentialRampToValueAtTime(0.035,at+0.02);
      hg.gain.exponentialRampToValueAtTime(0.0001,at+0.4);
      h.connect(hg);hg.connect(master);h.start(at);h.stop(at+0.45);
    });
    /* Electric crackle burst on the reveal hit. */
    const dur=0.34,len=Math.max(1,Math.floor(ctx.sampleRate*dur));
    const buf=ctx.createBuffer(1,len,ctx.sampleRate),data=buf.getChannelData(0);
    let gate=0,level=0;
    for(let i=0;i<len;i++){
      const k=i/len;
      if(i%Math.floor(ctx.sampleRate*0.016)===0){gate=Math.random()<0.8?1:0.1;level=0.45+Math.random()*0.55;}
      data[i]=(Math.random()*2-1)*gate*level*Math.pow(1-k,1.25);
    }
    const arc=ctx.createBufferSource();arc.buffer=buf;
    const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=0.8;
    bp.frequency.setValueAtTime(4800,t0+0.34);
    bp.frequency.exponentialRampToValueAtTime(1500,t0+0.34+dur);
    const arcG=ctx.createGain();
    arcG.gain.setValueAtTime(0.0001,t0+0.34);
    arcG.gain.exponentialRampToValueAtTime(0.2,t0+0.36);
    arcG.gain.exponentialRampToValueAtTime(0.0001,t0+0.34+dur);
    arc.connect(bp);bp.connect(arcG);arcG.connect(master);
    arc.start(t0+0.34);arc.stop(t0+0.34+dur);
    /* Warm body thump under the fanfare. */
    const thump=ctx.createOscillator(),thumpG=ctx.createGain();
    thump.type='sine';
    thump.frequency.setValueAtTime(170,t0+0.34);
    thump.frequency.exponentialRampToValueAtTime(78,t0+0.62);
    thumpG.gain.setValueAtTime(0.09,t0+0.34);
    thumpG.gain.exponentialRampToValueAtTime(0.0001,t0+0.72);
    thump.connect(thumpG);thumpG.connect(master);
    thump.start(t0+0.34);thump.stop(t0+0.75);
    setTimeout(()=>{try{master.disconnect();comp.disconnect();}catch(e){}},2200);
  }catch(e){}
}
let boostUnlockState=null;
function closeBoostUnlock(){
  const ov=$('#boostUnlock');if(ov)ov.remove();
  boostUnlockState=null;
}
async function equipBoostFrame(cid,frameId,btn){
  if(btn){btn.disabled=true;btn.style.opacity='.6';}
  try{
    await post(`/api/communities/${cid}/member-profile`,{frame:frameId});
    await ensureCatalog('boost');
    const f=(boot.boostFrames||[]).find(x=>x.id===frameId);
    toast(L('تم استخدام '+(f?f.name:'الإطار')+' في هذا المجتمع','Now using '+(f?(f.nameEn||f.name):'the frame')+' in this community'));
    const wasUnlock=!!$('#boostUnlock');
    if(wasUnlock)closeBoostUnlock();
    await openBoostsPage(cid,true);
  }catch(e){toast(e.message);if(btn){btn.disabled=false;btn.style.opacity='';}}
}
function showBoostUnlock(cid,frames,idx=0){
  const list=(frames||[]).filter(Boolean);
  if(!list.length)return;
  const f=list[Math.min(idx,list.length-1)];
  boostUnlockState={cid,frames:list,idx:Math.min(idx,list.length-1)};
  closeBoostUnlockKeepState();
  const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ov=document.createElement('div');
  ov.className='boost-unlock';ov.id='boostUnlock';
  ov.setAttribute('role','alertdialog');ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label',L('انفتح إطار جديد!','New frame unlocked!'));
  const fname=esc(L(f.name,f.nameEn||f.name));
  ov.innerHTML=`<div class="boost-unlock-card">
    <div class="boost-unlock-rays" aria-hidden="true"></div>
    <div class="boost-unlock-stage" aria-hidden="true">
      <span class="boost-unlock-ring"></span><span class="boost-unlock-ring green"></span><span class="boost-unlock-arc"></span>
      <span class="boost-unlock-avatar">${avatar({...me,frame:f.id,frameLocal:f.id,plus:true,plusLogoVisible:true},150,'margin:0')}</span>
    </div>
    <div class="boost-unlock-title">${icon('sparkles',26)} ${L('انفتح إطار جديد!','New frame unlocked!')}</div>
    <div class="boost-unlock-name">${fname}</div>
    <div class="boost-unlock-sub">${(f.threshold||0).toLocaleString('en-US')} ${L('بوست','boosts')} • ${f.needsContribution?L('لمن شارك بالبوستات في هذا المجتمع','For members who boosted in this community'):L('لكل أعضاء المجتمع','For all community members')}${list.length>1?`<br>${L('إطار','Frame')} ${boostUnlockState.idx+1} ${L('من','of')} ${list.length}`:''}</div>
    <div class="boost-unlock-actions">
      <button type="button" class="boost-unlock-use" onclick="equipBoostFrame(${cid},'${f.id}',this)">${icon('check',18)} ${L('استخدام الإطار','Use frame')}</button>
      <button type="button" class="boost-unlock-close" onclick="nextBoostUnlock()">${boostUnlockState.idx<list.length-1?L('التالي','Next'):L('إغلاق','Close')}</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
  playBoostUnlockSound();
  if(reduced)return;
  const stage=ov.querySelector('.boost-unlock-stage');
  for(let i=0;i<16;i++){
    const b=document.createElement('i');
    b.className='boost-unlock-bolt '+(i%2?'green':'violet');
    const a=(Math.PI*2*i)/16+(Math.random()-.5)*.3;
    const dist=118+Math.random()*54;
    b.style.left=(50+Math.cos(a)*38)+'%';b.style.top=(50+Math.sin(a)*38)+'%';
    b.style.setProperty('--dx',(Math.cos(a)*dist*.62)+'px');
    b.style.setProperty('--dy',(Math.sin(a)*dist*.62)+'px');
    b.style.setProperty('--rot',((a*180/Math.PI)+90+(Math.random()-.5)*34)+'deg');
    b.style.animationDelay=Math.round(90+Math.random()*220)+'ms';
    stage.appendChild(b);
  }
  for(let i=0;i<26;i++){
    const sp=document.createElement('i');
    sp.className='boost-unlock-spark '+(i%2?'green':'violet');
    const a=Math.random()*Math.PI*2,dist=92+Math.random()*96;
    sp.style.left='50%';sp.style.top='50%';
    sp.style.setProperty('--dx',(Math.cos(a)*dist)+'px');
    sp.style.setProperty('--dy',(Math.sin(a)*dist)+'px');
    sp.style.animationDelay=Math.round(120+Math.random()*320)+'ms';
    stage.appendChild(sp);
  }
  const colors=['#a855f7','#c084fc','#22c55e','#4ade80','#e9d5ff','#dcfce7','#f5c542'];
  for(let i=0;i<70;i++){
    const cf=document.createElement('i');
    cf.className='boost-unlock-confetti';
    const w=5+Math.random()*6;
    cf.style.left=(Math.random()*100)+'%';
    cf.style.width=w+'px';cf.style.height=(w*(1.4+Math.random()))+'px';
    cf.style.background=colors[i%colors.length];
    cf.style.borderRadius=Math.random()<.35?'50%':'2px';
    cf.style.setProperty('--spin',((Math.random()<.5?-1:1)*(360+Math.random()*540))+'deg');
    cf.style.animationDuration=(2.1+Math.random()*1.7)+'s';
    cf.style.animationDelay=(Math.random()*0.85)+'s';
    ov.appendChild(cf);
  }
}
function closeBoostUnlockKeepState(){
  const ov=$('#boostUnlock');if(ov)ov.remove();
}
function nextBoostUnlock(){
  const st=boostUnlockState;
  if(st&&st.idx<st.frames.length-1){showBoostUnlock(st.cid,st.frames,st.idx+1);return;}
  closeBoostUnlock();
}

/* Per-community join welcome animation. First community: «فيديو قيمز» —
   the design's armored helmet character holding a controller pops up with a «مرحبًا بك!»
   speech bubble and pixel confetti over the community cover, then the
   enter button opens the community. Other communities join as before;
   add their own welcome here keyed by name. */
function isVideoGamesCommunity(c){
  return !!(c&&typeof c.name==='string'&&c.name.includes('فيديو قيمز'));
}
function isSaudiCommunity(c){
  return !!(c&&(c.saudi||c.slug==='saudi-arabia'||c.name==='السعودية'));
}
function saudiPalmSvg(){
  /* Palm with date clusters over two crossed swords with gold hilts —
     the «السعودية» emblem as the welcome centerpiece, no character. */
  const frond=(d)=>`<path d="${d}" fill="none" stroke="#1db866" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#0a7a40" stroke-width="5" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 300 300" role="img" aria-label="${L('نخلة وسيفان متقاطعان','Palm tree and crossed swords')}">
    <ellipse cx="150" cy="288" rx="92" ry="10" fill="#000" opacity=".45"/>
    <g class="sa-sword-l">
      <path d="M52 196c44 34 96 52 152 54l34 1-8 12c-62 4-124-16-172-52z" fill="#e8eef4"/>
      <path d="M52 196c44 34 96 52 152 54" fill="none" stroke="#b9c6d4" stroke-width="4"/>
      <path d="M40 182l22 16-9 13-22-16z" fill="#c9a24b"/>
      <circle cx="34" cy="176" r="9" fill="#e8c15a" stroke="#8a6a1f" stroke-width="2.5"/>
    </g>
    <g class="sa-sword-r">
      <path d="M248 196c-44 34-96 52-152 54l-34 1 8 12c62 4 124-16 172-52z" fill="#e8eef4"/>
      <path d="M248 196c-44 34-96 52-152 54" fill="none" stroke="#b9c6d4" stroke-width="4"/>
      <path d="M260 182l-22 16 9 13 22-16z" fill="#c9a24b"/>
      <circle cx="266" cy="176" r="9" fill="#e8c15a" stroke="#8a6a1f" stroke-width="2.5"/>
    </g>
    <path d="M141 252c3-44 5-84 4-122l12 0c-1 38 1 78 4 122z" fill="#8a5a2b"/>
    <path d="M143 226h15M144 202h14M145 178h13M146 154h12" stroke="#6e451e" stroke-width="4" stroke-linecap="round"/>
    <g fill="#e8a13a">
      <circle cx="128" cy="140" r="7"/><circle cx="140" cy="150" r="7"/><circle cx="124" cy="154" r="6"/><circle cx="136" cy="164" r="6"/>
      <circle cx="172" cy="140" r="7"/><circle cx="160" cy="150" r="7"/><circle cx="176" cy="154" r="6"/><circle cx="164" cy="164" r="6"/>
    </g>
    <g class="sa-fronds">
      ${frond('M150 128C118 96 84 86 48 96')}
      ${frond('M150 128C128 88 102 66 68 58')}
      ${frond('M150 128C146 84 136 54 116 32')}
      ${frond('M150 128C154 84 164 54 184 32')}
      ${frond('M150 128C172 88 198 66 232 58')}
      ${frond('M150 128C182 96 216 86 252 96')}
      ${frond('M150 130C122 116 92 116 64 130')}
      ${frond('M150 130C178 116 208 116 236 130')}
    </g>
    <circle cx="150" cy="130" r="11" fill="#0a7a40"/>
  </svg>`;
}
function playJoinWelcomeSound(saudi){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!boostAudioCtx)boostAudioCtx=new AC();
    const ctx=boostAudioCtx;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const t0=ctx.currentTime+0.03;
    /* Video Games: short chiptune climb. Saudi: soft plucked notes. */
    (saudi?[392,466.16,587.33,783.99]:[523.25,659.25,783.99,1046.5]).forEach((fq,i)=>{
      const at=t0+i*(saudi?0.16:0.11),o=ctx.createOscillator(),g=ctx.createGain();
      o.type=saudi?'triangle':'square';o.frequency.value=fq;
      g.gain.setValueAtTime(0.0001,at);
      g.gain.exponentialRampToValueAtTime(0.045,at+0.015);
      g.gain.exponentialRampToValueAtTime(0.0001,at+0.16);
      o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+0.18);
    });
  }catch(e){}
}
function gamerCharacterSvg(){
  /* Mature armored character from the second «فيديو قيمز» design: dark
     helmet + hood, glowing purple visor slit, headset with a gold star,
     tactical vest with purple lights and a gold star shoulder patch,
     holding a cream controller with glowing buttons. */
  return `<svg viewBox="0 0 300 300" role="img" aria-label="${L('شخصية فيديو قيمز المدرّعة ماسكة يد ألعاب','Video Games armored character holding a controller')}">
    <defs>
      <linearGradient id="vgArmor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2b57"/><stop offset=".55" stop-color="#1d1433"/><stop offset="1" stop-color="#120b24"/></linearGradient>
      <linearGradient id="vgHelm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b3a6e"/><stop offset=".5" stop-color="#241a3e"/><stop offset="1" stop-color="#0e0820"/></linearGradient>
      <linearGradient id="vgVisor" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9d5ff"/><stop offset=".5" stop-color="#a855f7"/><stop offset="1" stop-color="#7c3aed"/></linearGradient>
    </defs>
    <ellipse cx="150" cy="286" rx="88" ry="11" fill="#000" opacity=".5"/>
    <path d="M116 232h26l-3 42h-26z" fill="#171126"/>
    <path d="M158 232h26l3 42h-26z" fill="#171126"/>
    <path d="M104 272h40l4 10h-48z" fill="#0e0820"/>
    <path d="M156 272h40l4 10h-48z" fill="#0e0820"/>
    <path d="M104 272h40l2 5h-44z" fill="#c9a24b"/>
    <path d="M156 272h40l2 5h-44z" fill="#c9a24b"/>
    <path d="M96 128c-14 44-12 86-4 118l116 0c8-32 10-74-4-118-16-12-34-18-54-18s-38 6-54 18z" fill="url(#vgArmor)"/>
    <path d="M112 132h76l6 66-14 34h-60l-14-34z" fill="#241a3e"/>
    <path d="M112 132h76l2 22h-80z" fill="#2e2150"/>
    <path d="M118 162h64M116 184h68M118 206h64" stroke="#0e0820" stroke-width="5"/>
    <path d="M150 132v100" stroke="#0e0820" stroke-width="5"/>
    <rect x="124" y="166" width="18" height="7" rx="3.5" fill="#a855f7"/>
    <rect class="vg-visor" x="158" y="188" width="20" height="7" rx="3.5" fill="#a855f7"/>
    <circle cx="150" cy="150" r="4" fill="#c084fc"/>
    <path d="M138 118l12 10 12-10-4 18h-16z" fill="#c9a24b"/>
    <path d="M96 128c-22 10-34 34-36 62l-2 30 30 4 8-52z" fill="url(#vgArmor)"/>
    <path d="M204 128c22 10 34 34 36 62l2 30-30 4-8-52z" fill="url(#vgArmor)"/>
    <path d="M66 168h26l-2 20H64z" fill="#2e2150"/>
    <path d="M208 168h26l2 20h-26z" fill="#2e2150"/>
    <path d="M221 140l4.6 9.4 10.4 1.5-7.5 7.3 1.8 10.3-9.3-4.9-9.3 4.9 1.8-10.3-7.5-7.3 10.4-1.5z" fill="#e8c15a" stroke="#8a6a1f" stroke-width="1.6"/>
    <path d="M92 118c4-52 28-82 58-82s54 30 58 82l-14 16c-6-34-22-52-44-52s-38 18-44 52z" fill="#241a3e"/>
    <path d="M104 96c0-38 20-60 46-60s46 22 46 60l-8 34c-2 10-10 16-20 16h-36c-10 0-18-6-20-16z" fill="url(#vgHelm)"/>
    <path d="M104 96c0-38 20-60 46-60 8 0 16 2 23 6-22 4-38 22-42 50l-6 44c-7-2-12-7-13-14z" fill="#5b4786" opacity=".55"/>
    <path d="M150 36v44M118 48l10 30M182 48l-10 30" stroke="#0e0820" stroke-width="4" fill="none"/>
    <path d="M112 104l56-14 4 12-56 14z" fill="#0e0820"/>
    <path class="vg-visor" d="M118 106l46-11 2.4 7-46 11z" fill="url(#vgVisor)"/>
    <path d="M124 128h52l-6 18h-40z" fill="#171126"/>
    <path d="M134 134h32M138 141h24" stroke="#4b3a6e" stroke-width="4" stroke-linecap="round"/>
    <path d="M102 84a52 52 0 0 1 96 0" fill="none" stroke="#0e0820" stroke-width="10" stroke-linecap="round"/>
    <rect x="88" y="80" width="26" height="46" rx="12" fill="#171126"/>
    <rect x="186" y="80" width="26" height="46" rx="12" fill="#171126"/>
    <rect x="94" y="90" width="14" height="26" rx="7" fill="#3a2b57"/>
    <rect x="192" y="90" width="14" height="26" rx="7" fill="#3a2b57"/>
    <path d="M199 95l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#e8c15a"/>
    <path d="M196 124c-2 14-12 22-28 24" fill="none" stroke="#0e0820" stroke-width="6" stroke-linecap="round"/>
    <circle cx="166" cy="148" r="6" fill="#241a3e"/>
    <g>
      <path d="M52 214c-14 0-24 12-22 27 1.6 13 12 21 25 19l24-4c10-1.6 17-10 17-20v-2c0-11-9-20-20-20z" fill="#e9dcc0"/>
      <path d="M248 214c14 0 24 12 22 27-1.6 13-12 21-25 19l-24-4c-10-1.6-17-10-17-20v-2c0-11 9-20 20-20z" fill="#e9dcc0"/>
      <rect x="66" y="206" width="168" height="56" rx="26" fill="#f7ead2"/>
      <rect x="66" y="206" width="168" height="56" rx="26" fill="none" stroke="#c9a24b" stroke-width="3"/>
      <path d="M96 220h13v11h11v13H109v11H96v-11H85v-13h11z" fill="#241a3e"/>
      <circle cx="132" cy="246" r="12" fill="#241a3e"/><circle cx="132" cy="246" r="6.5" fill="#4b3a6e"/>
      <circle cx="168" cy="246" r="12" fill="#241a3e"/><circle cx="168" cy="246" r="6.5" fill="#4b3a6e"/>
      <circle cx="143" cy="223" r="4" fill="#a855f7"/><circle cx="157" cy="223" r="4" fill="#e8c15a"/>
      <circle class="vg-btn b1" cx="205" cy="218" r="9" fill="#a855f7" color="#a855f7"/>
      <circle class="vg-btn b2" cx="224" cy="232" r="9" fill="#e8c15a" color="#e8c15a"/>
      <circle class="vg-btn b3" cx="205" cy="246" r="9" fill="#38bdf8" color="#38bdf8"/>
      <circle class="vg-btn b4" cx="186" cy="232" r="9" fill="#f472b6" color="#f472b6"/>
      <circle cx="46" cy="240" r="15" fill="#171126"/>
      <circle cx="254" cy="240" r="15" fill="#171126"/>
      <path d="M36 232h20M244 232h20" stroke="#4b3a6e" stroke-width="4" stroke-linecap="round"/>
    </g>
  </svg>`;
}
let joinWelcomeCid=null;
function showJoinWelcome(c){
  const old=$('#joinWelcome');if(old)old.remove();
  joinWelcomeCid=c.id;
  const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ov=document.createElement('div');
  const saudi=isSaudiCommunity(c);
  ov.className='join-welcome'+(saudi?' saudi':'');ov.id='joinWelcome';
  ov.setAttribute('role','alertdialog');ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label',L('مرحبًا بك!','Welcome!'));
  const cover=c.cover||'';
  const tag=esc(c.tagline||c.description||(saudi?L('مجتمع السعوديين في Ruckus','Saudis community on Ruckus'):L('مجتمع الألعاب والقيمنق','Gaming community')));
  ov.innerHTML=`
    ${cover?`<div class="join-welcome-bg" style="background-image:url(${cover})"></div>`:`<div class="join-welcome-bg" style="background:linear-gradient(160deg,${saudi?'#0a5c31,#04240f':c.official?commThemeColor(c)+','+commThemeDark(c):'#3b1450,#170d28'} 75%)"></div>`}
    <div class="join-welcome-shade"></div>
    ${saudi?'<div class="sadu-strip top"></div><div class="sadu-strip bottom"></div>':''}
    <div class="join-welcome-head">
      <span class="comm-card-logo">${c.logo?`<img decoding="async" src="${c.logo}" alt="">`:commIcon(c,58)}</span>
      <span><div class="join-welcome-name">${esc(commDisplayName(c))}</div><div class="join-welcome-tag">${tag}</div></span>
    </div>
    <div class="join-welcome-stage">
      <div class="join-welcome-bubble">${L('مرحبًا بك!','Welcome!')}</div>
      <div class="join-welcome-char">${saudi?saudiPalmSvg():gamerCharacterSvg()}</div>
    </div>
    <div class="join-welcome-title">${L('أهلاً بك في ','Welcome to ')}${esc(commDisplayName(c))}</div>
    <div class="join-welcome-sub">${saudi?L('حيّاك الله بين أهلك وناسك','Welcome among your people'):L('جهّز يدّك… اللعب بدأ','Grab your controller… game on')}</div>
    <button type="button" class="join-welcome-enter" onclick="enterJoinWelcome()">${L('دخول المجتمع','Enter community')}</button>`;
  document.body.appendChild(ov);
  playJoinWelcomeSound(saudi);
  try{if(navigator.vibrate)navigator.vibrate(35);}catch(e){}
  const btn=ov.querySelector('.join-welcome-enter');
  if(btn)setTimeout(()=>{try{btn.focus({preventScroll:true});}catch(e){}},reduced?60:1250);
  if(reduced)return;
  const colors=saudi?['#e8c15a','#7a1a2e','#1db866','#f7ead2','#c9a24b','#5b1220']:['#a855f7','#e8c15a','#7c3aed','#f5c542','#c084fc','#fff3e2','#38bdf8'];
  for(let i=0;i<64;i++){
    const px=document.createElement('i');
    px.className='join-welcome-pixel';
    const s=5+Math.random()*6;
    px.style.left=(Math.random()*100)+'%';
    px.style.width=s+'px';px.style.height=s+'px';
    px.style.background=colors[i%colors.length];
    if(saudi)px.style.clipPath='polygon(50% 0,100% 50%,50% 100%,0 50%)';
    px.style.setProperty('--spin',((Math.random()<.5?-1:1)*(180+Math.random()*420))+'deg');
    px.style.animationDuration=(2.4+Math.random()*1.9)+'s';
    px.style.animationDelay=(0.35+Math.random()*1.1)+'s';
    ov.appendChild(px);
  }
}
function enterJoinWelcome(){
  const cid=joinWelcomeCid;joinWelcomeCid=null;
  const ov=$('#joinWelcome');if(ov)ov.remove();
  if(cid!=null)openCommunity(cid,null,false,'zoom');
}
async function toggleCreateMenu(cid,trigger){
  if($('#createMenu')){closeCreateMenu();return;}
  const p=trigger||document.querySelector('.floatbar button.plus');
  if(p){p.classList.add('open');if(p.id!=='scrollDockPlus')p.textContent='✕';p.setAttribute('aria-expanded','true');}
  armBackGuard();
  const wrap=document.createElement('div');wrap.id='createMenu';
  const cmItem=([k,label,ic,color])=>
    `<button class="cm-item" onclick="createMenuPick('${k}',${cid})">
      <span class="cm-ic">${k==='chatroom'?icon('chat',40,color):POST_ICONS[k]?`<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color:${color}">${POST_ICONS[k==='chatroom'?'chat':k]}</svg>`:icon(ic,40,color)}${k==='drafts'?'<span class="cm-count hidden" id="cmDraftCount"></span>':''}</span>${t('create_'+k)}</button>`;
  const typeRules=curComm&&curComm.id===cid&&typeof modulesOf==='function'
    ?modulesOf(curComm).posts.types:{};
  const isLeaderHere=curComm&&leaderPowers(curComm);
  const items=CREATE_ITEMS.filter(([k])=>{
    if(k==='drafts')return true;
    const rule=typeRules[k];
    return !rule||(rule.on!==false&&(rule.perm!=='leaders'||isLeaderHere));
  });
  const cmRows=[];
  for(let i=0;i<items.length;i+=4)cmRows.push(items.slice(i,i+4));
  wrap.innerHTML=`<div class="cm-grid">${cmRows.map((row,i)=>
    `<div class="cm-row" style="animation-delay:${i*55}ms">${row.map(cmItem).join('')}</div>`).join('')}</div>
    <button type="button" class="cm-close" aria-label="${L('إغلاق','Close','Cerrar')}" onclick="closeCreateMenu()">✕</button>`;
  wrap.onclick=e=>{if(e.target===wrap||e.target.classList.contains('cm-grid'))closeCreateMenu();};
  document.body.appendChild(wrap);
  try{const d=await api('/api/drafts?communityId='+cid);
    const badge=$('#cmDraftCount');
    if(badge&&d.drafts.length){badge.textContent=d.drafts.length;badge.classList.remove('hidden');}
  }catch(e){/* count is decorative; Drafts itself still opens */}
}
function createMenuPick(kind,cid){
  closeCreateMenu();
  if(kind==='story')return openStoryCreator(cid);
  if(kind==='live')return openGoLive(cid);
  if(kind==='chatroom')return openCreateRoomIn(cid);
  if(kind==='drafts')return openDrafts(cid);
  return openCreatePost(cid,kind);
}
async function openDrafts(cid){
  let drafts=[];
  try{drafts=(await api('/api/drafts?communityId='+cid)).drafts;}catch(e){toast(e.message);return;}
  /* Fixed white sheet, dark text, own button colors (owner
     2026-12-29: خانة المسودات سيئة تباين وشكلًا — the theme painted
     إكمال pink, the trash glyph pink on red, and إغلاق white on
     white). Labels follow the app language like the rest. */
  const labels={blog:L('مدونة','Blog','Blog','Blog','Блог'),
    wiki:L('ويكي','Wiki Entry','Wiki','Wiki','Вики'),
    quiz:L('اختبار','Quiz','Quiz','Quiz','Тест'),
    poll:L('تصويت','Poll','Encuesta','Enquete','Опрос'),
    story:L('ستوري','Story','Historia','Story','История'),
    character:L('شخصية','Character','Personaje','Personagem','Персонаж'),
    rpg:'RPG',question:L('سؤال','Question','Pregunta','Pergunta','Вопрос'),
    image:L('صورة','Image','Imagen','Imagem','Фото'),
    link:L('رابط','Link','Enlace','Link','Ссылка')};
  openSheet(`<div class="drafts-head">
     <h3>${L('المسودات','Drafts','Borradores','Rascunhos','Черновики')} <span>(${drafts.length})</span></h3>
     <button class="drafts-close" onclick="closeSheet()"
       aria-label="${L('إغلاق','Close','Cerrar','Fechar','Закрыть')}">✕</button>
   </div>
   <div class="drafts-list">
   ${drafts.map(d=>`<div class="draft-row">
     <span class="draft-main">
       <span class="draft-title"><b>${esc(d.title||labels[d.type]||d.type)}</b>
         <span class="draft-chip">${labels[d.type]||d.type}</span></span>
       ${d.body||d.link?`<span class="draft-body">${esc(d.body||d.link||'')}</span>`:''}
       <span class="draft-date">${new Date(d.updatedAt).toLocaleString(locale())}</span>
     </span>
     <span class="draft-actions">
       ${['character','rpg'].includes(d.type)
         ?`<span class="draft-stopped">${L('متوقف حاليًا','Paused for now')}</span>`
         :`<button class="draft-resume" onclick="resumeDraft(${cid},${d.id})">${L('إكمال','Resume','Continuar','Continuar','Продолжить')}</button>`}
       <button class="draft-del" onclick="deleteDraft(${cid},${d.id})"
         aria-label="${L('حذف المسودة','Delete draft','Eliminar borrador','Excluir rascunho','Удалить черновик')}">${icon('trash',18,'#be123c')}</button>
     </span></div>`).join('')
     ||`<div class="drafts-empty">${L('لا مسودات بعد — ابدأ مدونة أو ويكي أو اختبار أو تصويت وستنحفظ مسودتك تلقائيًا أثناء الكتابة','No drafts yet — start a blog, wiki, quiz or poll and it saves as you write')}</div>`}
   </div>
   <button class="drafts-done" onclick="closeSheet()">${L('إغلاق','Close','Cerrar','Fechar','Закрыть')}</button>`,'create-post-sheet drafts-sheet');
  window._draftCache=drafts;
}
function resumeDraft(cid,draftId){
  const d=(window._draftCache||[]).find(x=>x.id===draftId);
  if(!d)return;
  if(['character','rpg'].includes(d.type)){toast('إنشاء RPG والشخصيات متوقف حاليًا');return;}
  if(['blog','poll','quiz','wiki','question','image'].includes(d.type))return openRichEditor(cid,d.type,d,{draftId:d.id});
  openCreatePost(cid,d.type,d);
}
async function deleteDraft(cid,draftId){
  try{await post(`/api/drafts/${draftId}/delete`);toast('حُذفت المسودة');openDrafts(cid);}
  catch(e){toast(e.message);}
}
function leftCommunityHtml(u){
  return u&&u.left?`<span class="left-community-label">${L('غادر المجتمع','Left the community')}</span>`:'';
}
// Daily resets follow the section timezone (server is authoritative):
// ar Asia/Riyadh, en America/New_York, es Europe/Madrid,
// pt America/Sao_Paulo, ru Europe/Moscow.
const SECTION_TZ={ar:'Asia/Riyadh',en:'America/New_York',es:'Europe/Madrid',pt:'America/Sao_Paulo',ru:'Europe/Moscow'};
function sectionDayKey(section,t=Date.now()){
  return new Intl.DateTimeFormat('en-CA',{timeZone:SECTION_TZ[section]||SECTION_TZ.ar,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t));
}
function communitySectionKey(c){
  return c&&c.language==='English'?'en':c&&c.language==='Spanish'?'es':c&&c.language==='Portuguese'?'pt':c&&c.language==='Russian'?'ru':'ar';
}
function streakWeekDays(cid){
  const c=(boot&&boot.communities||[]).find(x=>x.id===cid)||(curComm&&curComm.id===cid?curComm:null);
  const section=c?communitySectionKey(c):(me&&me.section)||'ar';
  const todayKey=sectionDayKey(section);
  const base=new Date(todayKey+'T12:00:00Z').getTime();
  return [...Array(7)].map((_,i)=>new Date(base-(6-i)*864e5).toISOString().slice(0,10));
}
function streakWeekHtml(cid,checkins,info,inModal=false,targetDay=''){
  const checked=new Set(checkins||[]),lost=new Set(info&&info.available?(info.missed||[]):[]);
  // The line starts at the first relevant day (oldest first): leading
  // empty days before the streak began are dropped, so the first circle
  // is a check (or a lost day), never a stray empty dot.
  const allDays=streakWeekDays(cid).map((day,i)=>({day,i}));
  const firstRelevant=allDays.findIndex(({day})=>checked.has(day)||lost.has(day));
  const days=firstRelevant>0?allDays.slice(firstRelevant):allDays;
  return `<div class="week">${days.map(({day,i})=>{
    if(checked.has(day))return `<span class="wdot done ${i===6?'today':''}">${icon('check',14)}</span>`;
    if(lost.has(day))return inModal
      ?`<span class="wdot lost ${day===targetDay?'target':''}" title="${day}">!</span>`
      :`<button type="button" class="wdot lost" title="${L('يوم ضائع — اضغط للإصلاح','Missed day — tap to fix')}" aria-label="${L('يوم ضائع — اضغط لإصلاح الستريك','Missed day — tap to repair your streak')}" onclick="event.stopPropagation();openStreakRepair(${cid},'${day}')">!</button>`;
    // Day dots never check in: check-in happens only from its main button.
    return `<span class="wdot ${i===6?'today':''}"></span>`;
  }).join('')}</div>`;
}
async function openStreakRepair(cid,day){
  let ctx=window._streakRepairCtx;
  if(!ctx||ctx.cid!==cid||!ctx.info){
    try{
      const d=await api('/api/communities/'+cid);
      const myM=(d.members||[]).find(m=>m.id===me.id);
      ctx={cid,checkins:myM?myM.checkins:[],info:d.community?d.community.myStreakRepair:null};
      window._streakRepairCtx=ctx;
    }catch(e){toast(e.message);return;}
  }
  const info=ctx.info;
  if(!info||!info.available){toast(L('ما عندك ستريك قابل للإصلاح','No repairable streak right now'));return;}
  // Each repair fixes one missed day only: the tapped day, or the oldest.
  const targetDay=(info.missed||[]).includes(day)?day:(info.repairDay||(info.missed||[])[0]||'');
  const remaining=info.missedDays-1;
  const plus=!!(me&&me.plus),plusFree=!!info.plusFreeAvailable,nextCost=info.cost*2;
  openSheet(`<div class="streak-fix-sheet">
    <div class="streak-fix-head"><h3>${L('أصلح ستريك حضورك','Fix Your Check-in Streak')}</h3>
      <button type="button" class="streak-fix-x" aria-label="${L('إغلاق','Close')}" onclick="closeSheet()">×</button></div>
    <div class="streak-fix-week">${streakWeekHtml(cid,ctx.checkins,info,true,targetDay)}</div>
    <div class="streak-fix-body">
      <p>${L('خلّ ستريك حضورك عايش. هذا الإصلاح يصلح يومًا واحدًا ضائعًا ('+targetDay+') في هذا المجتمع'+(remaining>0?'، وباقي '+remaining+' يوم ضائع يحتاج إصلاحًا ثانيًا.':'.'),'Keep your Check-In Streak alive. This repair fixes one missing day ('+targetDay+') in this community'+(remaining>0?'; '+remaining+' missing day(s) will still need another repair.':'.'))}</p>
      <label class="streak-fix-opt ${plusFree?'':'disabled'}"><input type="radio" name="streakFixPay" value="plus" ${plusFree?'checked':'disabled'}>
        <span>${plus&&!plusFree?L('استخدمت إصلاح Ruckus+ المجاني لهذا الاشتراك','You already used this subscription’s free Ruckus+ repair'):L('مجاني مرة واحدة لأعضاء Ruckus+','Free once for Ruckus+ members')}</span></label>
      ${plus?'':`<button type="button" class="streak-fix-learn" onclick="openPlusSheet()">${L('اعرف أكثر','Learn more')}</button>`}
      <label class="streak-fix-opt"><input type="radio" name="streakFixPay" value="coins" ${plusFree?'':'checked'}>
        <span style="display:inline-flex;align-items:center;gap:7px"><img decoding="async" src="${RIYAL_COIN}" alt="" style="width:26px;height:26px;border-radius:50%;object-fit:cover">${info.cost} ${L('ريال','coins')}</span>
        <span style="font-size:calc(12px*var(--fs,1));color:#999;font-weight:700">${L('ويتضاعف مع كل إصلاح: '+nextCost+' ثم '+(nextCost*2),'Doubles with each repair: '+nextCost+' then '+(nextCost*2))}</span></label>
      <button type="button" class="streak-fix-go" onclick="confirmStreakRepair(${cid},this,'${targetDay}')">${L('أصلح هذا اليوم','Go Ahead, Fix This Day')}</button>
      <div class="streak-fix-bal">${L('رصيدك '+(me.coins||0)+' ريال.','You have '+(me.coins||0)+' coins left.')} <button type="button" onclick="closeSheet();openWallet()">${L('اشحن ريالات','Get Coins')} &gt;</button></div>
    </div></div>`);
}
async function confirmStreakRepair(cid,btn,day){
  if(btn&&btn.dataset.busy)return;
  if(btn){btn.dataset.busy='1';btn.classList.add('busy');}
  try{
    const d=await post(`/api/communities/${cid}/streak-repair`,{day:day||''});
    me.coins=d.coins;window._streakRepairCtx=null;
    closeSheet();closeDrawer();
    const left=d.remainingMissedDays>0?L(' وباقي '+d.remainingMissedDays+' يوم ضائع.',' '+d.remainingMissedDays+' missing day(s) left.'):'';
    toast(d.plusFree
      ?L('انصلح يوم واحد مجانًا مع Ruckus+! سلسلتك الحين '+d.streak+' يوم.','One day repaired free with Ruckus+! Your streak is now '+d.streak+' day(s).')+left
      :L('انصلح يوم واحد! سلسلتك الحين '+d.streak+' يوم، والإصلاح الجاي بـ'+d.nextCost+' ريال.','One day repaired! Your streak is now '+d.streak+' day(s); the next repair costs '+d.nextCost+' coins.')+left);
    render();
  }catch(e){
    if(btn&&btn.isConnected){delete btn.dataset.busy;btn.classList.remove('busy');}
    toast(e.message);
  }
}
function nameHtml(u,level,role){
  if(!u)return '<b>عضو</b>';
  const nm=memberDisplayName(u);
  const vip=curComm&&typeof modulesOf==='function'&&modulesOf(curComm).enabled.vip
    &&(modulesOf(curComm).vip.members||[]).includes(u.id);
  return `<b style="color:${esc(displayNameColor(u))};${styleCss(u.nameStyle)};${effectCss(u.effect)}">${isRuckusOfficialUser(u)?`<span class="rk-official-name">${esc(nm)}</span>`:esc(nm)}</b>${vip?'<span class="chip" style="background:#ec4899;color:#fff;font-weight:900;margin-inline-start:4px">VIP</span>':''}${nameBadge(u,role)}${level?lvBadge(level):''}${leftCommunityHtml(u)}`;
}
/* Leaderboards and post authors show name + level only: no titles,
   role/coordinator chips, Ruckus+ mark, VIP or verification badges. */
function lbNameHtml(u,level){
  if(!u)return '<b>عضو</b>';
  const nm=memberDisplayName(u);
  return `<b style="color:${esc(displayNameColor(u))};${styleCss(u.nameStyle)};${effectCss(u.effect)}">${isRuckusOfficialUser(u)?`<span class="rk-official-name">${esc(nm)}</span>`:esc(nm)}</b>${level?lvBadge(level):''}`;
}
function saudiIcon(size=54){
  return `<div class="sadu" style="width:${size}px;height:${size}px;border-radius:${size*.22}px;display:flex;flex-direction:column;align-items:center;justify-content:center;flex:none;border:1px solid #ffffff2a">
  <svg width="${size*.62}" height="${size*.62}" viewBox="0 0 100 100"><g fill="#f3e2c7"><path d="M50 8c3 8 3 14 0 20-3-6-3-12 0-20z"/><path d="M28 16c8 2 14 6 18 12-8 0-14-4-18-12zM72 16c-8 2-14 6-18 12 8 0 14-4 18-12z"/><path d="M20 32c8-1 15 1 21 6-7 3-15 1-21-6zM80 32c-8-1-15 1-21 6 7 3 15 1 21-6z"/><rect x="46" y="34" width="8" height="22" rx="3"/></g>
  <g stroke="#f3e2c7" stroke-width="5" fill="none" stroke-linecap="round"><path d="M18 62 Q50 84 84 58"/><path d="M82 62 Q50 84 16 58"/></g></svg>
  <span style="font-size:${Math.max(6,size*.11)}px;letter-spacing:1px;color:#f3e2c7">SAUDI ARABIA</span></div>`;
}
/* Official forum identity palettes. Ruckus (approved preview): AR base
   blue #2563eb, EN orange #ea580c, ES red #dc2626, gold official chip.
   Legacy identity restores the old green/navy/red + S mark exactly.
   Custom leader logo/cover/banner images always win over these. */
const OFFICIAL_RUCKUS={
  ar:{primary:'#2563eb',light:'#60a5fa',dark:'#0d1526',accent:'#22c55e',badgeTx:'#052e16',flag:'/flag-ps.webp',chip:'رسمي',label:'AR'},
  en:{primary:'#ea580c',light:'#fb923c',dark:'#170c04',accent:'#f97316',badgeTx:'#ffffff',flag:'/flag-us.webp',chip:'Official',label:'EN'},
  es:{primary:'#dc2626',light:'#f87171',dark:'#1a0505',accent:'#ef4444',badgeTx:'#ffffff',flag:'/flag-es.webp',chip:'Oficial',label:'ES'},
  pt:{primary:'#16a34a',light:'#4ade80',dark:'#04150a',accent:'#facc15',badgeTx:'#052e16',flag:'/flag-br.webp',chip:'Oficial',label:'PT'},
  ru:{primary:'#7c3aed',light:'#a78bfa',dark:'#120826',accent:'#38bdf8',badgeTx:'#ffffff',flag:'/flag-ru.webp',chip:'Официально',label:'RU'}};
const OFFICIAL_LEGACY={
  ar:{primary:'#0b7a4b',light:'#22c55e',dark:'#04231a',accent:'#22c55e',badgeTx:'#052e16',flag:'/flag-sa.webp',chip:'رسمي',label:'AR',g:'#063b2a,#0b7a4b 58%,#04231a',glow:'#22c55e'},
  en:{primary:'#17509e',light:'#38bdf8',dark:'#06122e',accent:'#38bdf8',badgeTx:'#082f49',flag:'/flag-us.webp',chip:'Official',label:'EN',g:'#0b1e4b,#17509e 58%,#06122e',glow:'#2ea6ff'},
  es:{primary:'#a61220',light:'#ffc400',dark:'#2e050a',accent:'#ffc400',badgeTx:'#4a2c00',flag:'/flag-es.webp',chip:'Oficial',label:'ES',g:'#4a0810,#a61220 58%,#2e050a',glow:'#ffc400'},
  pt:{primary:'#15803d',light:'#facc15',dark:'#04150a',accent:'#facc15',badgeTx:'#052e16',flag:'/flag-br.webp',chip:'Oficial',label:'PT',g:'#052e16,#15803d 58%,#04150a',glow:'#22c55e'},
  ru:{primary:'#5b21b6',light:'#38bdf8',dark:'#120826',accent:'#38bdf8',badgeTx:'#082f49',flag:'/flag-ru.webp',chip:'Официально',label:'RU',g:'#2e1065,#5b21b6 58%,#120826',glow:'#a78bfa'}};
function officialPalette(c){
  if(!c||!c.official)return null;
  return (identityRuckus()?OFFICIAL_RUCKUS:OFFICIAL_LEGACY)[c.official]||null;
}
function commThemeColor(c){const p=officialPalette(c);return p?p.primary:((c&&c.color)||'#5b3df0');}
function commThemeDark(c){const p=officialPalette(c);return p?p.dark:'#241a52';}
/* الأساسية/الإرشادات cards belong to the forum: colour them from the
   official forum palette (its background), never the app theme. */
function ohForumStyle(c){const p=officialPalette(c);if(!p)return '';
  return ` style="--oh-bg:${p.dark};--oh-surface:color-mix(in srgb,${p.primary} 16%,${p.dark});--oh-surface2:color-mix(in srgb,${p.primary} 26%,${p.dark});--oh-text:#f8fafc;--oh-muted:color-mix(in srgb,${p.light} 55%,#e2e8f0);--oh-primary:${p.primary};--oh-accent2:${p.light};--oh-on-primary:#ffffff"`;}
function officialIcon(c,size=54){
  const P=officialPalette(c)||OFFICIAL_LEGACY.ar;
  if(identityRuckus()){
    /* The exact app logo artwork, recolored per section only:
       AR blue, EN orange, ES red. No redrawn R, no badge overlay. */
    return `<span style="width:${size}px;height:${size}px;border-radius:8px;overflow:hidden;display:block;flex:none;box-shadow:0 6px 18px #00000055"><img decoding="async" src="/official-logo-${c.official}.webp?v=2" alt="" width="${size}" height="${size}" style="width:100%;height:100%;object-fit:cover;display:block;transform:scale(1.05)" loading="lazy" decoding="async" draggable="false"></span>`;
  }
  const ring=Math.max(1.5,size*.035);
  return `<div style="position:relative;width:${size}px;height:${size}px;border-radius:50%;background:radial-gradient(circle at 32% 26%,#ffffff38,transparent 46%),linear-gradient(150deg,${P.primary},${P.dark});display:flex;align-items:center;justify-content:center;flex:none;border:${ring}px solid #f5c542;box-shadow:0 6px 18px #00000055,inset 0 0 0 ${Math.max(1,size*.02)}px #ffffff2e,inset 0 -${size*.12}px ${size*.22}px #00000038">
  <svg width="${size*.54}" height="${size*.4}" viewBox="0 0 48 36" style="margin-bottom:${size*.1}px;filter:drop-shadow(0 2px 3px #0008)"><path d="M31.5 6.5C25 1.8 13.5 2.2 10.8 8.6 8.4 14.4 14.5 17.4 21 20.2c6.8 2.9 10.6 5.8 8.6 10.2-2.2 4.9-13.4 5.6-19.4.8" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/></svg>
  <span style="position:absolute;bottom:${Math.max(2,size*.055)}px;left:50%;transform:translateX(-50%);background:${P.accent};color:${P.badgeTx};font-size:${Math.max(6,size*.13)}px;font-weight:900;letter-spacing:1px;line-height:1;padding:${Math.max(1.5,size*.03)}px ${Math.max(4,size*.09)}px;border-radius:8px;box-shadow:0 2px 6px #0007">${P.label}</span></div>`;
}
function commIcon(c,size=54){
  if(c.logo)return `<div style="width:${size}px;height:${size}px;border-radius:8px;overflow:hidden;flex:none"><img decoding="async" src="${c.logo}" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></div>`;
  if(c.official)return officialIcon(c,size);
  if(c.saudi)return saudiIcon(size);
  return `<div style="width:${size}px;height:${size}px;border-radius:${size*.22}px;background:${esc(c.color)};display:flex;align-items:center;justify-content:center;font-size:${size*.48}px;flex:none">${commIconInner(c,size)}</div>`;
}
function globalRefreshBtn(){
  return `<button class="icon-btn global-refresh-btn search-plain-btn" title="${L('تحديث كل شي: البيانات وأحدث نسخة من التطبيق','Refresh everything: data and the latest app version')}" aria-label="${L('تحديث كل شي','Refresh everything')}" onclick="refreshGlobal(this)">${plainIcon('refresh',26)}</button>`;
}
function notifCountBadge(n){return n?`<span class="notif-count${n>9?' plus':''}">${n>9?'9+':n}</span>`:'';}
function topbar(){
  if(isCommunityLocked())return `<div class="topbar"><button class="icon-btn" onclick="navBack()">‹</button>
  <div class="uni-search"><button type="button" class="uni-search-main" onclick="openSearch(${lockedCommunityId})">${icon('search',20)}<span>بحث داخل المجتمع</span></button></div>
  <button class="icon-btn search-plain-btn" onclick="openNotifications(${lockedCommunityId})">${plainIcon('bell',26)}</button>
  <button class="icon-btn" onclick="openDrawer(${lockedCommunityId})">${icon('menu',18)}</button></div>`;
  return `<div class="topbar"><button type="button" title="${L('بروفايلي','My profile','Mi perfil')}" aria-label="${L('بروفايلي','My profile','Mi perfil')}" onclick="openGlobalProfile(me.id)" style="background:none;border:0;padding:0;cursor:pointer;flex:none">${avatar(myGlobalUser(),40,'',{frame:true})}</button><div class="uni-search"><button type="button" class="uni-search-main" onclick="openSearch()">${icon('search',20)}<span>${t('searchPh')}</span></button>${languageSwitcherHtml()}</div>
  ${globalRefreshBtn()}
  <button class="icon-btn search-plain-btn" title="${L('تغيير الثيم','Change theme')}" aria-label="${L('تغيير الثيم','Change theme')}" onclick="openThemePicker()" style="color:#ec4899">${plainIcon('palette',26)}</button>
  <button class="icon-btn search-plain-btn" onclick="openNotifications()">${plainIcon('bell',26)}${notifCountBadge(boot&&boot.unread)}</button></div>`;
}
/* ===== Browser/phone back guard (single sentinel) =====
   ONE history entry is armed while there is somewhere to go back to.
   System back pops it and runs one back step, then re-arms if still
   possible. Programmatic closes never traverse history, and in-app
   back buttons run the step directly, so no counters can desync or
   wedge (the old depth/suppress scheme could stick above zero when
   browsers coalesced rapid history.go() traversals). */
let histGuardArmed=false,histGuardSuppressNextPop=false,histGuardArmQueued=false,histGuardPopping=false,navBackBusy=false,navBackQueued=false;
let sheetHistArmed=false,drawerHistArmed=false,pcardHistArmed=false;
function isGuestRegisterSheetOpen(){
  const sh=$('#sheet');
  return !!($('#sheetWrap')&&$('#sheetWrap').classList.contains('open')&&sh&&sh.classList.contains('guest-register-sheet'));
}
function armBackGuard(){
  if(histGuardSuppressNextPop){histGuardArmQueued=true;return;}
  if(histGuardArmed)return;
  if(!me&&!isGuestRegisterSheetOpen())return;
  try{history.pushState({ruckusBack:1},'',location.href);histGuardArmed=true;}catch(e){}
}
function disarmBackGuard(){
  if(!histGuardArmed||histGuardSuppressNextPop)return;
  histGuardSuppressNextPop=true;
  try{history.back();}
  catch(e){histGuardSuppressNextPop=false;histGuardArmed=false;}
}
function consumeBackGuards(_n){/* no-op: programmatic closes never traverse history */}
async function runBackStep(){
  if(navBackBusy){navBackQueued=true;return false;}
  navBackBusy=true;
  let timedOut=false;
  const step=Promise.resolve().then(()=>navBackStep());
  try{
    return await Promise.race([step,
      new Promise(r=>setTimeout(()=>{timedOut=true;r(false);},4500))]);
  }catch(e){return false;}
  finally{
    step.catch(()=>{}).finally(()=>{
      navBackBusy=false;
      const queued=navBackQueued;navBackQueued=false;
      if(queued&&!timedOut)setTimeout(()=>{navBack();},0);
    });
  }
}
/* white is explicit per openSheet call and consumed by that call
   only — no inherited context, so a generic sheet (confirm/picker)
   opened from a white sub-sheet stays generic, and a late async
   open keeps the white its caller captured. Every open/close bumps
   sheetGen: async renders capture the gen they started in and must
   not write into a sheet opened (or closed) after them. */
let sheetGen=0;
function sheetGenSame(gen){return gen===sheetGen;}
function sheetGenAlive(gen){return gen===sheetGen&&$('#sheetWrap').classList.contains('open');}

/* Noura white-menu template (owner 2026-12-30): EVERY option menu
   shaped like a list of choices becomes a clean white sheet — drag
   handle, centered title, X close, one light rounded group card whose
   rows carry the icon in a small tinted square plus a chevron, and
   cancel at the bottom with an X. Covers direct .sheet-item sheets
   and the grouped menus (community, composer +, message, role
   actions, profile/moderation, post-menu fallback, live chat pick,
   feature duration, account switch). Sheets with forms/custom bodies
   (inputs, grids, lists of people, editors) keep their own layout. */
function decorateNouraMenu(sh){
  const skip=['acct-switch-sheet','props-sheet','titles-sheet','boost-warn-sheet','online-now-sheet','gsearch-sheet','guest-register-sheet','notif-sheet','screen-sheet','ps-sheet','frame-preview-sheet','rkp-sheet','cw-sheet'];
  if(skip.some(c=>sh.classList.contains(c)))return;
  if(sh.querySelector('input,textarea,select'))return;
  const ROW='.sheet-item,.comm-menu-row,.cp-action,.role-action-row,.profile-menu-row,.feature-day-btn,.post-menu-row,button.mrow';
  const CANCEL='.comm-menu-cancel,.cp-cancel,.msg-menu-cancel,.feature-cancel-btn';
  let rows=[...sh.querySelectorAll(ROW)];
  if(!rows.length)return;
  /* rows must be direct children or sit in a plain group wrapper */
  const wrapOf=e=>e.parentElement===sh?null:e.parentElement;
  if(rows.some(e=>{const w=wrapOf(e);return w&&(w.parentElement!==sh||[...w.children].some(c=>!c.matches(ROW)));}))return;
  const isCancelText=e=>/^(إلغاء|إغلاق|رجوع|Cancel|Close|Back|Cancelar|Cerrar|Atrás|Fechar|Voltar|Отмена|Закрыть|Назад)$/i.test(e.textContent.trim());
  let cancel=[...sh.children].find(e=>e.matches&&e.matches(CANCEL))||null;
  if(!cancel&&rows.length>1&&isCancelText(rows[rows.length-1]))cancel=rows.pop();
  if(!rows.length)return;
  if(rows.length<2&&!cancel&&isCancelText(rows[0]))return;
  const titleEl=[...sh.children].find(e=>e.tagName==='H3'||e.classList.contains('profile-menu-head')||e.classList.contains('acct-head')||e.classList.contains('feature-days-q'))
    ||sh.querySelector(':scope > .ls-head h3,:scope > .sheet-head b');
  const title=titleEl?titleEl.textContent.trim():'';
  const used=new Set([...rows,...(cancel?[cancel]:[])]);
  const extras=[...sh.children].filter(e=>{
    if(used.has(e)||e===titleEl)return false;
    if(e.querySelector&&e.querySelector(ROW+','+CANCEL))return false; /* group wrappers */
    if(e.classList.contains('ls-head')||e.classList.contains('ls-handle')||e.classList.contains('post-menu-grab')||e.classList.contains('sheet-head'))return false;
    return true;
  });
  if(extras.some(e=>!e.classList.contains('rx-bar')&&e.querySelector&&e.querySelector('button,input,textarea,select')))return;
  /* Inline colours from the many hand-built menus must not fight the
     white template (white/pale text or a dark fill on white = invisible
     rows). Danger is recognised by any red-ish inline colour, then all
     colour/background/border-colour inline styles are stripped from the
     row and its descendants — except the icon tile's tint, which the
     template reuses as the icon box background. */
  const isRedish=v=>{
    const m=String(v||'').match(/#([0-9a-f]{3}|[0-9a-f]{6})\b|rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if(!m)return /\b(crimson|firebrick|darkred|indianred|tomato|orangered)\b/i.test(v||'');
    let r,g,b;
    if(m[1]){let h=m[1];if(h.length===3)h=h.split('').map(c=>c+c).join('');
      r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16);}
    else{r=+m[2];g=+m[3];b=+m[4];}
    return r>150&&r>g*1.6&&r>b*1.6;
  };
  const stripInlineColors=(el,keepBg)=>{
    [el,...el.querySelectorAll('*')].forEach(n=>{
      if(!n.style)return;
      n.style.removeProperty('color');
      if(n!==keepBg){n.style.removeProperty('background');
        n.style.removeProperty('background-color');}
      n.style.removeProperty('border-color');
      if(!n.getAttribute('style'))n.removeAttribute('style');
    });
  };
  const prep=(btn,isCancelRow)=>{
    btn.classList.add('nm-row');
    const inlineStyle=btn.getAttribute('style')||'';
    if(btn.classList.contains('danger')||isRedish(inlineStyle)
       ||[...btn.querySelectorAll('[style]')].some(n=>isRedish(n.getAttribute('style'))))
      btn.classList.add('danger');
    const label=document.createElement('span');label.className='nm-label';
    let ic=null,icBg='';
    [...btn.childNodes].forEach(n=>{
      if(n.nodeType===1&&n.classList&&(n.classList.contains('gp-menu-chev')||n.classList.contains('pm-chev')||n.classList.contains('studio-chev')))return;
      if(n.nodeType===1&&n.tagName==='svg'&&n.dataset&&n.dataset.iconName==='chev')return;
      if(!ic&&n.nodeType===1&&(n.tagName==='svg'||n.tagName==='IMG')){ic=n;return;}
      if(!ic&&n.nodeType===1&&n.classList&&(n.classList.contains('gp-menu-ic')||n.classList.contains('pm-ic')||n.classList.contains('acct-add-ic'))){
        ic=n.querySelector('svg,img')||n;icBg=n.style&&n.style.background?n.style.background:'';return;
      }
      if(!ic&&n.nodeType===1&&!n.textContent.trim()&&n.querySelector&&n.querySelector('svg,img')){ic=n;return;}
      label.appendChild(n);
    });
    stripInlineColors(btn,ic&&ic!==btn&&ic.nodeType===1?ic:null);
    btn.textContent='';
    const box=document.createElement('span');box.className='nm-ic';
    if(icBg)box.style.background=icBg;
    if(isCancelRow)box.innerHTML=icon('x',16);
    else if(ic)box.appendChild(ic);
    else box.innerHTML=icon('chev',16);
    btn.appendChild(box);btn.appendChild(label);
    if(!isCancelRow){
      const ch=document.createElement('span');ch.className='nm-chev';ch.innerHTML=icon('chev',15);btn.appendChild(ch);
    }
    return btn;
  };
  const frag=document.createDocumentFragment();
  const handle=document.createElement('div');handle.className='nm-handle';frag.appendChild(handle);
  const head=document.createElement('div');head.className='nm-head';
  head.innerHTML=`<span class="nm-head-sp"></span><h3></h3><button type="button" class="nm-x" aria-label="${L('إغلاق','Close','Cerrar','Fechar','Закрыть')}" onclick="closeSheet()">${icon('x',16)}</button>`;
  head.querySelector('h3').textContent=title;
  frag.appendChild(head);
  extras.forEach(e=>{e.classList.add('nm-extra');frag.appendChild(e);});
  const group=document.createElement('div');group.className='nm-group';
  rows.forEach(b=>group.appendChild(prep(b,false)));
  frag.appendChild(group);
  if(cancel){cancel.classList.add('nm-cancel');frag.appendChild(prep(cancel,true));}
  sh.textContent='';sh.appendChild(frag);sh.classList.add('noura-menu');
}
function openSheet(html,cls,white){const gen=++sheetGen;if(typeof closePostMenuDrop==='function')closePostMenuDrop();const sh=$('#sheet');resetSheetDrag(sh);delete sh.dataset.dragDismiss;sh.className='sheet';if(typeof cls==='string')cls.split(/\s+/).forEach(c=>{if(/^[a-z0-9-]+$/i.test(c))sh.classList.add(c);});if(white===true)sh.classList.add('rkp-sub');if(white===false)sh.classList.add('sheet-not-white');const wasOpen=$('#sheetWrap').classList.contains('open');sh.innerHTML=html;if(white!==false)decorateNouraMenu(sh);sh.scrollTop=0;$('#sheetWrap').classList.add('open');if(!wasOpen&&!sheetHistArmed){sheetHistArmed=true;armBackGuard();}requestAnimationFrame(()=>{sh.scrollTop=0;});return gen;}
function sheetBgClick(){const sh=$('#sheet');if(sh&&sh.classList.contains('guest-register-sheet'))return;sheetDismiss();}
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(document.getElementById('chatListMenuWrap')){closeChatListMenu();return;}if($('#createMenu')){closeCreateMenu();return;}const w=$('#sheetWrap');if(!w||!w.classList.contains('open'))return;const sh=$('#sheet');if(sh&&sh.classList.contains('guest-register-sheet'))return;sheetDismiss();});
function sheetDismiss(){const back=window.__pixabayBack;window.__pixabayBack=null;
  try{pixabayCb=null;}catch(e){}closeSheet();if(back)back();}
function closeSheet(){sheetGen++;const wasOpen=$('#sheetWrap').classList.contains('open');
  const guestFrameExit=!me&&wasOpen&&!window.__guestAuthNav&&document.querySelector('.guest-frame-landing')&&!isGuestRegisterSheetOpen();document.querySelectorAll('.pm-drop-wrap').forEach(e=>e.remove());if(typeof stopSongPreview==='function')stopSongPreview();const sh=$('#sheet');if(sh){resetSheetDrag(sh);delete sh.dataset.dragDismiss;sh.className='sheet';}$('#sheetWrap').classList.remove('open');if(wasOpen&&sheetHistArmed){sheetHistArmed=false;if(!histGuardPopping)consumeBackGuards(1);}
  if(guestFrameExit){clearTimeout(guestChatTimer);try{history.replaceState(null,'',location.pathname);}catch(e){}renderAuth();}}

/* Translation (chat messages + posts) between Arabic / English /
   Spanish: long-press a message or use the post menu, pick a target
   language in a white sheet; the server translates + caches.
   NOTE: this JS must live in the main <script>, not <style> —
   it was originally pasted into the stylesheet, so the menu
   buttons called undefined functions and nothing happened. */
let _trText='',_trSeq=0;
function trDetect(t){t=String(t||'');const ar=(t.match(/[\u0600-\u06FF]/g)||[]).length;if(ar>2)return 'ar';if(/[ñ¡¿áéíóúü]/i.test(t)||/\b(hola|gracias|buenas|amigos|bienvenidos)\b/i.test(t))return 'es';return 'en';}
function openTranslateSheet(text){
  _trText=String(text||'').trim();if(!_trText)return;
  const seq=++_trSeq; /* stale responses for an older message/target never win */
  const src=trDetect(_trText);
  const def=lang!==src?lang:(src==='ar'?'en':'ar');
  openSheet(`<h3>${icon('globe',20)} ${L('ترجمة','Translate','Traducir')}</h3>
  <div class="tr-orig" dir="auto">${esc(_trText.slice(0,600))}</div>
  <div class="tr-chips">${[['ar','العربية'],['en','English'],['es','Español'],['pt','Português'],['ru','Русский']].map(([c,n])=>`<button type="button" class="tr-chip ${c===def?'on':''}" data-tr="${c}" onclick="runTranslate('${c}')">${n}</button>`).join('')}</div>
  <div class="tr-out" id="trOut" dir="auto">${L('جارٍ الترجمة…','Translating…','Traduciendo…')}</div>
  <div class="tr-note">${L('ترجمة آلية — قد لا تكون دقيقة دائمًا','Machine translation — may not always be exact','Traducción automática — puede no ser exacta')}</div>
  <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar')}</button>`,null,true);
  runTranslate(def,seq);
}
async function runTranslate(target,seq){
  const mySeq=seq==null?++_trSeq:seq;
  const text=_trText;
  document.querySelectorAll('.tr-chip').forEach(b=>b.classList.toggle('on',b.dataset.tr===target));
  const out=document.getElementById('trOut');if(!out)return;
  out.textContent=L('جارٍ الترجمة…','Translating…','Traduciendo…','Traduzindo…','Перевод…');
  const current=()=>mySeq===_trSeq&&text===_trText
    &&out.isConnected&&document.getElementById('trOut')===out;
  try{const d=await post('/api/translate',{text,target});
    if(current())out.textContent=d.translated||'';
  }catch(e){if(current())out.textContent=e.message||L('تعذرت الترجمة','Translation failed','No se pudo traducir','Falha na tradução','Не удалось перевести');}
}
function translateMessage(mId){
  const st=chatState;const m=st?st.messages.find(x=>x.id===mId):null;
  if(m&&m.body)openTranslateSheet(m.body);
}
function translatePost(pid){
  const p=(window._postCache||{})[pid];if(!p)return;
  const parts=[p.title||''];
  if(p.type==='blog'&&p.blogBlocks&&p.blogBlocks.length)parts.push(...p.blogBlocks.filter(b=>b.type!=='image'&&b.text).map(b=>b.text));
  else if(p.body)parts.push(p.body);
  const text=parts.filter(Boolean).join('\n\n').trim();
  if(text)openTranslateSheet(text);else toast(L('ما في نص للترجمة','Nothing to translate','Nada que traducir'));
}

/* Drag any bottom sheet/list down to leave it (owner request,
   generalized from «وش يصير الآن»): the sheet follows the finger,
   a short pull springs back, passing ~110px (or a fast flick)
   closes. Only engages at the top of its scroll (and of any nested
   scroller under the finger), so scrolling long lists still works;
   taps stay taps (click suppressed only after a real drag). The
   centered modal sheets (boost warning, host transfer, DM invite)
   are excluded — they are not bottom lists. Drags starting on form
   fields are left alone so typing/selecting/sliders keep working. */
function resetSheetDrag(sh){
  if(!sh)return;
  sh.classList.remove('sheet-dragging','sheet-settling');
  sh.style.transform='';sh.style.transition='';
  const bg=document.querySelector('#sheetWrap .sheet-bg');
  if(bg){bg.style.opacity='';bg.style.transition='';}
}
(function initSheetDrag(){
  const sh=document.getElementById('sheet'),wrap=document.getElementById('sheetWrap');
  if(!sh||!wrap)return;
  let st=null,suppressClick=false;
  const bg=()=>wrap.querySelector('.sheet-bg');
  const eligible=()=>wrap.classList.contains('open')
    &&!sh.classList.contains('boost-warn-sheet')
    &&!sh.classList.contains('host-transfer-sheet')
    &&!sh.classList.contains('dm-invite-sheet')
    &&!sh.classList.contains('guest-register-sheet');
  function start(x,y,target){
    if(!eligible()||sh.scrollTop>0)return;
    if(target&&target.closest&&target.closest('input,textarea,select,[contenteditable="true"]'))return;
    let el=target;
    while(el&&el!==sh){
      if(el.scrollHeight>el.clientHeight+2&&el.scrollTop>0)return;
      el=el.parentElement;
    }
    st={x0:x,y0:y,dy:0,active:false,t0:performance.now(),lastY:y,lastT:performance.now(),vy:0};
  }
  function move(x,y,prevent){
    if(!st)return;
    const dx=x-st.x0,dy=y-st.y0,now=performance.now();
    if(now>st.lastT){st.vy=(y-st.lastY)/(now-st.lastT);st.lastY=y;st.lastT=now;}
    if(!st.active){
      if(dy<7||dy<Math.abs(dx)*1.15)return;
      if(sh.scrollTop>0){st=null;return;}
      st.active=true;suppressClick=true;
      sh.classList.remove('sheet-settling');sh.classList.add('sheet-dragging');
    }
    if(prevent)prevent();
    st.dy=Math.max(0,dy);
    sh.style.transform='translate(-50%,'+st.dy+'px)';
    const b=bg();if(b)b.style.opacity=String(Math.max(.15,1-st.dy/420));
  }
  function end(){
    if(!st)return;
    const was=st.active,dy=st.dy,vy=st.vy,gen=sheetGen;st=null;
    if(!was)return;
    sh.classList.remove('sheet-dragging');sh.classList.add('sheet-settling');
    const b=bg();if(b)b.style.transition='opacity .3s ease';
    if(dy>110||(dy>42&&vy>.55)){
      sh.style.transform='translate(-50%,105%)';
      if(b)b.style.opacity='0';
      setTimeout(()=>{if(gen===sheetGen)sheetDismiss();},290);
    }else{
      sh.style.transform='translate(-50%,0)';
      if(b)b.style.opacity='';
      setTimeout(()=>{if(gen!==sheetGen)return;sh.classList.remove('sheet-settling');sh.style.transform='';const bb=bg();if(bb)bb.style.transition='';},310);
    }
    setTimeout(()=>{suppressClick=false;},350);
  }
  sh.addEventListener('touchstart',e=>{if(e.touches.length===1)start(e.touches[0].clientX,e.touches[0].clientY,e.target);},{passive:true});
  sh.addEventListener('touchmove',e=>{if(e.touches.length===1)move(e.touches[0].clientX,e.touches[0].clientY,()=>e.preventDefault());},{passive:false});
  sh.addEventListener('touchend',end,{passive:true});
  sh.addEventListener('touchcancel',end,{passive:true});
  sh.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')start(e.clientX,e.clientY,e.target);});
  window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&st)move(e.clientX,e.clientY,null);});
  window.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')end();});
  sh.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopPropagation();suppressClick=false;}},true);
})();
let drawerSeq=0;const drawerHtmlCache=new Map();
function closeDrawer(){drawerSeq++;const w=$('#drawerWrap');const wasOpen=w.classList.contains('open');w.classList.remove('open');if(wasOpen&&drawerHistArmed){drawerHistArmed=false;if(!histGuardPopping)consumeBackGuards(1);}const d=$('#drawer');if(d){d.style.transform='';d.style.transition='';}const bg=w.querySelector('.drawer-bg');if(bg)bg.style.opacity='';document.body.classList.remove('drawer-dragging');}
/* ===== Community navigation lock: one source of truth =====
   navMode='community' + lockedCommunityId means every screen stays inside
   that joined community. Voluntary ways back to global are the community
   header back button and Exit in the drawer; forced exits happen on
   leave/kick/ban/archive. */
const isCommunityLocked=()=>navMode==='community'&&!!lockedCommunityId;
/* Scroll dock: scrolling down hides the bottom bar and shows a small
   online-members pill (left) and create-post + (right), far apart. */
let scrollDockLastY=0,scrollDockOnlineAt=0,scrollDockOnline=[];
function scrollDockData(){
  if(isCommunityLocked()&&commData&&Array.isArray(commData.members)){
    const online=commData.members.filter(m=>m.online);
    if(me&&me.visibility!=='invisible'&&!online.some(m=>m.id===me.id))online.unshift(me);
    return {online,cid:lockedCommunityId};
  }
  const online=[...((myChatsCache&&myChatsCache.online)||scrollDockOnline||[])];
  if(me&&me.visibility!=='invisible'&&!online.some(m=>m.id===me.id))online.unshift(me);
  return {online,cid:null};
}
function renderScrollDock(){
  const dock=document.getElementById('scrollDock');if(!dock)return;
  const {online,cid}=scrollDockData();
  const faces=online.slice(0,4);
  const pill=document.getElementById('scrollDockOnline');
  if(pill)pill.innerHTML=`<span class="sd-faces">${faces.map(u=>navAvatar(u,'sd-ava')).join('')||navAvatar(null,'sd-ava')}</span><span class="sd-dot"></span><span>${online.length} ${L('عضو متصل','Members Online','miembros en línea')}</span>`;
  dock.dataset.cid=cid||'';
}
async function refreshScrollDockOnline(){
  if(isCommunityLocked()||Date.now()-scrollDockOnlineAt<30000)return;
  scrollDockOnlineAt=Date.now();
  try{const d=await api('/api/my-chats');scrollDockOnline=d.online||[];if(!myChatsCache)myChatsCache=d;renderScrollDock();}catch(e){}
}
function setScrollDock(on){
  const show=!!on&&!!me&&!!document.querySelector('.mc-head')&&!document.body.classList.contains('chat-open')&&!document.querySelector('.chat-screen')&&!document.querySelector('#sheetWrap.open')&&!document.querySelector('#createMenu');
  document.body.classList.toggle('scroll-dock-on',show);
  if(show){renderScrollDock();refreshScrollDockOnline();}
}
function scrollDockOnlineClick(){
  const cid=+document.getElementById('scrollDock').dataset.cid||null;
  if(cid)return openOnline(cid);
  const {online}=scrollDockData();
  openSheet(`<h3>${L('المتصلون الآن','Online now','En línea ahora')} (${online.length})</h3>
   ${online.length?online.map(u=>`<button class="mrow" onclick="closeSheet();openGlobalProfile(${u.id})">${avatar(u,42,'',{noDot:true})}<span class="grow"><b>${nameTextHtml(u)}</b><br><span class="muted">${esc(u.username||'')}</span></span><span class="sd-dot"></span></button>`).join(''):`<p class="muted" style="text-align:center;padding:18px">${L('لا أحد متصل الآن','Nobody is online now','Nadie en línea ahora')}</p>`}`);
}
function scrollDockCreateClick(btn){
  const cid=+document.getElementById('scrollDock').dataset.cid||null;
  if(cid)return toggleCreateMenu(cid,btn);
  const mine=((boot&&boot.myCommunities)||[]).filter(c=>c.joined&&!c.archived);
  if(!mine.length){toast(L('انضم لمجتمع أولًا','Join a community first','Únete primero a una comunidad'));return;}
  if(mine.length===1)return toggleCreateMenu(mine[0].id,btn);
  openSheet(`<h3>${L('إنشاء منشور في','Create a post in','Crear publicación en')}</h3>
   ${mine.map(c=>`<button class="mrow" onclick="closeSheet();toggleCreateMenu(${c.id},document.getElementById('scrollDockPlus'))">${commIcon(c,38)}<span class="grow"><b>${esc(commDisplayName(c))}</b></span>${icon('chev',18)}</button>`).join('')}`);
}
document.addEventListener('DOMContentLoaded',()=>{
  const app=document.getElementById('app');
  const onScroll=()=>{
    const y=Math.max(app?app.scrollTop:0,window.scrollY||0,document.documentElement.scrollTop||0);
    if(y<80)setScrollDock(false);
    else if(y>140)setScrollDock(true);
    scrollDockLastY=y;
  };
  if(app)app.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('scroll',onScroll,{passive:true});
});
function syncGlobalNav(){
  const locked=isCommunityLocked();
  document.body.classList.toggle('community-locked',locked);
  document.body.classList.toggle('community-immersive',locked);
  const nav=$('#nav'); if(nav)nav.classList.toggle('hidden',!me||locked);
  /* Bottom-bar labels always follow the app language (lang), never the
     section: rewrite them from scratch on every sync so a label once
     translated (e.g. to Spanish) can never stick after switching the
     app language back. Owner account swaps Games for Developer. */
  if(nav){
    const dev=!!(me&&(me.isDeveloper||me.appBadge||me.appBadgePink));
    const items=[['discover','compass',t('discover')],['communities','users',t('communities')],
      ['chats','chat',t('chats')],
      dev?['developer','tools',L('المطور','Developer','Desarrollador')]:['games','gamepad',t('games')],
      ['store','store',t('store')]];
    const btns=nav.querySelectorAll('button');
    items.forEach(([tabName,iconName,label],i)=>{
      const b=btns[i];if(!b)return;
      const badge=tabName==='chats'?(b.querySelector('.badge-n')||{}).outerHTML||'':'';
      const sig=tabName+'|'+lang+'|'+(badge?'1':'0')+'|plain2';
      if(b.dataset.navSig===sig)return;
      b.dataset.tab=tabName;b.dataset.navSig=sig;b.dataset.navLang=lang;
      b.setAttribute('aria-label',tabName==='developer'?L('إعدادات المطور','Developer settings','Ajustes de desarrollador'):label);
      b.innerHTML=`<span class="ic"${badge?' style="position:relative"':''}>${plainIcon(iconName,26)}${badge}</span>${label}`;
    });
  }
}
function communityFullscreenAllowed(){
  // Fullscreen is a phone-only immersive mode. A laptop/desktop mouse
  // (primary pointer: fine) must never trigger it, even when the browser
  // window itself is phone-sized (e.g. Edge --app at 390x844); the CSS
  // immersive layout still applies there. Real touch phones report a
  // coarse primary pointer and a phone-sized screen (short side <= 600px,
  // which also covers landscape), so their behavior is unchanged.
  try{
    if(window.matchMedia){
      if(window.matchMedia('(pointer: fine)').matches)return false;
      if(!window.matchMedia('(pointer: coarse)').matches)return false;
    }else if(!('ontouchstart' in window)||!(navigator.maxTouchPoints>0))return false;
    const sw=(window.screen&&screen.width)||window.innerWidth||0;
    const sh=(window.screen&&screen.height)||window.innerHeight||0;
    return Math.min(sw,sh)>0&&Math.min(sw,sh)<=600;
  }catch(e){return false;}
}
async function requestCommunityFullscreen(){
  if(!communityFullscreenAllowed()){
    // Recover if an older build already put this page into fullscreen.
    if(document.fullscreenElement===document.documentElement||document.webkitFullscreenElement===document.documentElement)exitCommunityFullscreen();
    return;
  }
  if(document.fullscreenElement||document.webkitFullscreenElement)return;
  const el=document.documentElement;
  try{
    if(el.requestFullscreen)await el.requestFullscreen({navigationUI:'hide'});
    else if(el.webkitRequestFullscreen)el.webkitRequestFullscreen();
  }catch(e){/* iPhone Safari fallback: immersive CSS + Add to Home Screen */}
}
async function exitCommunityFullscreen(){
  try{
    if(document.fullscreenElement&&document.exitFullscreen)await document.exitFullscreen();
    else if(document.webkitFullscreenElement&&document.webkitExitFullscreen)document.webkitExitFullscreen();
  }catch(e){}
}
document.addEventListener('fullscreenchange',()=>{
  // System Escape / gesture exits browser fullscreen only; community lock stays.
  if(isCommunityLocked())syncGlobalNav();
});
document.addEventListener('webkitfullscreenchange',()=>{
  if(isCommunityLocked())syncGlobalNav();
});
/* ===== Unified navigation stack (inside + outside communities) =====
   Every full screen records a descriptor here. The back button, the
   edge swipe, and the browser back gesture all pop exactly one entry
   and restore that previous screen with its context. The snapshot
   stored on each entry is captured as you leave it, so the swipe
   preview always shows the actual destination of the back step.
   Overlays (sheet / profile card / drawer / create menu) are not
   stack entries: back closes the overlay first. */
function navKey(desc){
  if(!desc)return '';
  const d={...desc};
  if(d.type==='community'||d.type==='studio')delete d.tab; // tab switches replace, not stack
  if(d.type==='live')delete d.cid;
  if(d.type==='wallet')delete d.returnAction;
  return JSON.stringify(d);
}
function navTop(){return navStack[navStack.length-1]||null;}
function navSnapshotTop(){
  const top=navTop();if(!top||!view)return;
  const html=view.innerHTML||'';
  if(html&&html.length<420000&&!/جاري فتح|Loading…/.test(html.slice(0,120)))top.html=html;
  const box=typeof postScrollEl==='function'?postScrollEl():null;
  top.scrollY=box?box.scrollTop:(window.scrollY||0);
}
function recordScreen(desc,opts={}){
  if(!me||!desc)return;
  if(navRestoring){const top=navTop();if(top)top.desc=desc;else navStack=[{desc,html:'',scrollY:0}];return;}
  const entry={desc,html:'',scrollY:0};
  if(opts.reset){navStack=[entry];navReplaceNext=false;return;}
  const top=navTop();
  if(top&&navKey(top.desc)===navKey(desc)){top.desc=desc;navReplaceNext=false;return;}
  if(top&&top.desc.type==='gameMatch'&&desc.type==='gameMatch'){top.desc=desc;top.html='';navReplaceNext=false;return;}
  if(navReplaceNext&&navStack.length){
    navReplaceNext=false;
    const below=navStack[navStack.length-2];
    if(below&&navKey(below.desc)===navKey(desc)){navStack.pop();below.desc=desc;return;}
    navStack[navStack.length-1]=entry;return;
  }
  if(opts.replace&&navStack.length){navStack[navStack.length-1]=entry;return;}
  navSnapshotTop();
  navStack.push(entry);
  armBackGuard();
  if(navStack.length>40)navStack.splice(1,navStack.length-40);
  // Keep preview snapshots only for the most recent steps.
  navStack.forEach((e,i)=>{if(i<navStack.length-7)e.html='';});
}
function recordCommunityScreen(desc){recordScreen(desc);}
function resetNavToTab(t){navStack=[{desc:{type:'tab',tab:t},html:'',scrollY:0}];}
function resetNavToCommunityHome(cid,tabName){
  const prefix=[];
  for(const e of navStack){if(e.desc&&e.desc.cid)break;prefix.push(e);}
  navStack=[...prefix,{desc:{type:'community',cid,tab:tabName||'trend'},html:'',scrollY:0}];
}
async function restoreNavEntry(entry){
  if(!entry)return;
  const desc=entry.desc;
  navRestoring=true;
  try{
    if(desc.type==='tab'){
      if(isCommunityLocked()){exitCommunityFullscreen();navMode='global';lockedCommunityId=null;dmContext=null;gameComm=null;curComm=null;if(me)heartbeatBeat({presence:true});}
      tab=desc.tab;syncGlobalNav();
      await ({discover:renderDiscover,communities:renderCommunities,chats:renderChats,games:renderGames,store:renderStore}[desc.tab]||renderDiscover)();
    }
    else if(desc.type==='community')await openCommunity(desc.cid,desc.tab||'trend',true);
    else if(desc.type==='info')await openCommunityInfo(desc.cid);
    else if(desc.type==='communityDms')await openCommunityDMs(desc.cid);
    else if(desc.type==='allMembers')await openAllMembers(desc.cid||null);
    else if(desc.type==='globalSearch')await openSearch();
    else if(desc.type==='room')await openRoom(desc.roomId,desc.cid);
    else if(desc.type==='roomInfo')await openRoomInfo(desc.roomId,desc.cid);
    else if(desc.type==='dm')await openDM(desc.uid,desc.cid?{cid:desc.cid,returnTo:desc.returnTo||null}:null);
    else if(desc.type==='group')await openPrivateGroup(desc.gid);
    else if(desc.type==='member')await openMemberProfile(desc.cid,desc.uid);
    else if(desc.type==='globalProfile')await openGlobalProfile(desc.uid);
    else if(desc.type==='globalEditor'){if(gpe)renderGlobalProfileEditor();else await openGlobalProfileEditor();}
    else if(desc.type==='profileEditor'){if(pe)renderProfileEditor();else await openProfileEditor('community',desc.cid,desc.tab||'basics');}
    else if(desc.type==='achievements')await openAchievements(desc.cid,desc.uid||me.id);
    else if(desc.type==='ranks')openRanks(desc.cid,desc.level,desc.uid||me.id);
    else if(desc.type==='leaderboards')await openLeaderboards(desc.cid);
    else if(desc.type==='boosts')await openBoostsPage(desc.cid);
    else if(desc.type==='games'){if(desc.cid)await openCommunityGames(desc.cid);else await renderGames();}
    else if(desc.type==='gameLobby'){if(currentGame===desc.game&&gameLobby)renderGameLobby();else await openGameLobby(desc.game,true);}
    else if(desc.type==='gameMatch')await openGameMatch(desc.id);
    else if(desc.type==='wallet'){walletPage=desc.page||'main';if(walletData)renderWallet();else{await openWallet(desc.returnAction);walletPage=desc.page||'main';renderWallet();}}
    else if(desc.type==='store')await renderStore(desc.cid||null);
    else if(desc.type==='studio')await openLeaderStudio(desc.cid,desc.tab,'reset');
    else if(desc.type==='wikiEntry')await openWikiEntry(desc.pid,desc.cid);
    else if(desc.type==='postPage')await openPostPage(desc.pid,desc.cid);
    else if(desc.type==='moderation')await openModerationTools(desc.cid);
    else if(desc.type==='developer')await openDeveloperSettings(desc.cid);
    else if(desc.type==='support')await openSupportPage();
    else if(desc.type==='live')await openLive(desc.id);
    else if(desc.type==='richEditor'){if(ED)renderRichEditor();else await openCommunity(desc.cid,'trend',true);}
    else if(desc.type==='roomCreate'){if(RC)renderRoomCreate();else await openCommunity(desc.cid,'chats',true);}
    else if(desc.cid)await openCommunity(desc.cid,'trend',true);
    else await renderDiscover();
  }finally{navRestoring=false;}
  if(desc.type==='postPage'||desc.type==='wikiEntry'){
    const box=typeof postScrollEl==='function'?postScrollEl():null;
    if(box)box.scrollTop=entry.scrollY||0;
  }else if(!['room','dm','live','member','globalProfile'].includes(desc.type))pageScrollTo(entry.scrollY||0);
  if(navCanBack())armBackGuard();
}
function navOverlayOpen(){
  return $('#drawerWrap').classList.contains('open')||$('#profileCardWrap').classList.contains('open')
    ||$('#sheetWrap').classList.contains('open')||!!$('#createMenu')||!!$('#joinConfirm');
}
function navCanBack(){
  if(!me)return false;
  if(navOverlayOpen())return true;
  const top=navTop();
  if(top&&top.desc.type==='richEditor'&&ED&&(ED.qIndex!==null||ED.preview))return true;
  /* After a refresh-restore the stack may hold only the current screen;
     back must still work (navBackInternal lands on community/global home). */
  if(top&&top.desc.type!=='tab')return true;
  return navStack.length>1;
}
async function navBackInternal(fallback){
  let top=navTop();
  /* After a refresh-restore the chat can be on screen with an empty nav
     stack; rebuild its entry from chatState so Exit never hangs. */
  if(!top&&typeof chatState!=='undefined'&&chatState&&['room','dm','group'].includes(chatState.target)){
    top={desc:{type:chatState.target,cid:chatState.cid||lockedCommunityId,roomId:chatState.target==='room'?chatState.id:undefined,uid:chatState.target==='dm'?chatState.id:undefined,gid:chatState.target==='group'?chatState.id:undefined},html:'',scrollY:0};
    navStack=[top];
  }
  if(top&&['room','dm','group'].includes(top.desc.type)){
    /* Chat back must never hang on restoring a heavy previous screen:
       go straight to the chats list (community chats when locked). */
    clearTimers();chatState=null;
    const cid=top.desc.cid||lockedCommunityId;
    navStack=navStack.filter(e=>!['room','dm','group','roomInfo'].includes(e.desc.type));
    if(cid&&isCommunityLocked()){navStack.push({desc:{type:'community',cid,tab:'chats'},html:'',scrollY:0});await openCommunity(cid,'chats',true);}
    else{resetNavToTab('chats');tab='chats';syncGlobalNav();await renderChats();}
    return true;
  }
  if(navStack.length>1){
    navStack.pop();
    await Promise.race([restoreNavEntry(navTop()),new Promise(r=>setTimeout(r,4000))]);
    return true;
  }
  if(fallback){await fallback();return true;}
  /* Refresh-restore leaves a one-entry stack, so every back button used
     to do nothing. Land somewhere real instead: community home for a
     community screen, exit for the community itself, Discover otherwise. */
  const desc=top&&top.desc;
  if(desc&&desc.type==='community'){
    if(isCommunityLocked()&&lockedCommunityId===desc.cid)exitCommunityMode('discover');
    else{previewCommunityId=null;setTab('communities',true);}
    return true;
  }
  if(desc&&desc.cid){
    navStack=[{desc:{type:'tab',tab:'communities'},html:'',scrollY:0},
      {desc:{type:'community',cid:desc.cid,tab:commTab||'trend'},html:'',scrollY:0}];
    await openCommunity(desc.cid,commTab||'trend',true);
    return true;
  }
  if(desc&&desc.type!=='tab'){
    resetNavToTab('discover');tab='discover';syncGlobalNav();await renderDiscover();
    return true;
  }
  if(isCommunityLocked()){exitCommunityMode('discover');return true;}
  return false;
}
/* One back step, shared by every back button and the edge swipe.
   Editors keep their unsaved-changes checks; overlays close first. */
async function navBackStep(){
  if(!me)return false;
  if($('#drawerWrap').classList.contains('open')){closeDrawer();return true;}
  if($('#profileCardWrap').classList.contains('open')){closeChatProfile();return true;}
  if($('#joinConfirm')){closeJoinConfirm();return true;}
  if(document.getElementById('chatListMenuWrap')){closeChatListMenu();return true;}
  if($('#createMenu')){closeCreateMenu();return true;}
  if($('#sheetWrap').classList.contains('open')){closeSheet();return true;}
  const top=navTop(),type=top&&top.desc.type;
  if(type==='richEditor'&&ED){
    if(ED.qIndex!==null){ED.qIndex=null;edQueueSave();renderRichEditor();return true;}
    if(ED.preview){ED.preview=false;renderRichEditor();return true;}
    edBack();return true;
  }
  if(type==='profileEditor'&&pe){peCancel();return true;}
  if(type==='globalEditor'&&gpe){gpeCancel();return true;}
  if(type==='developer'){devBack();return true;}
  if(type==='wallet'){walletBack();return true;}
  if(type==='live'){leaveLive(top.desc.id);return true;}
  if(type==='support'&&typeof resetStuckZoom==='function')resetStuckZoom();
  if(navStack.length>1&&typeof scrDockSetMode==='function')scrDockSetMode('mini');
  if(typeof voiceDockSync==='function')setTimeout(()=>voiceDockSync(),60);
  return navBackInternal();
}
async function navBack(){
  if(!me)return false;
  if(isGuestRegisterSheetOpen())return false;
  const handled=await runBackStep();
  if(navCanBack())armBackGuard();
  return handled;
}
function enterCommunityMode(c){
  if(!c||!c.joined||c.archived||c.banned)return false;
  const switching=lockedCommunityId!==c.id;
  navMode='community';lockedCommunityId=c.id;curComm=c;
  if(switching){
    // Keep the global pages beneath; drop only the previous community's
    // segment when switching communities from the drawer.
    const prefix=[];for(const e of navStack){if(e.desc&&e.desc.cid)break;prefix.push(e);}
    navStack=prefix;dmContext=null;gameComm=null;
  }
  syncGlobalNav();requestCommunityFullscreen();
  if(switching&&me){heartbeatBeat({presence:true});setTimeout(()=>{if(isCommunityLocked()&&lockedCommunityId===c.id&&typeof prepareDrawer==='function')prepareDrawer(c.id);},700);}
  return true;
}
function exitCommunityMode(nextTab='discover',reason=''){
  exitCommunityFullscreen();
  sheetHistArmed=false;drawerHistArmed=false;pcardHistArmed=false;
  navMode='global';lockedCommunityId=null;dmContext=null;gameComm=null;curComm=null;gameMatch=null;currentGame=null;resetNavToTab(nextTab);
  closeDrawer();closeSheet();closeChatProfile();syncGlobalNav();
 if(reason)toast(reason);
  setTab(nextTab,true);
  if(navCanBack())armBackGuard();else disarmBackGuard();
  // Presence leaves the community with the member: report global mode
  // at once instead of waiting for the next 15s beat.
  if(me)heartbeatBeat({presence:true});
}
function guardGlobalNavigation(){
  if(!isCommunityLocked())return false;
 toast(L('أنت داخل المجتمع الآن — للخروج للعالمي اضغط زر العودة أعلى المجتمع أو Exit من القائمة الجانبية','You are inside the community — tap the back button at the top or Exit in the side menu to go global'));
  syncGlobalNav();return true;
}
function validateCommunityAccess(c,opts={}){
  if(c&&c.joined&&!c.archived&&!c.banned)return enterCommunityMode(c);
  if(c&&lockedCommunityId===c.id){
    const reason=c.banned?'تم حظرك من هذا المجتمع، رجعناك للعالمي':c.archived?'هذا المجتمع مؤرشف، رجعناك للعالمي':'ما عادك عضو في هذا المجتمع، رجعناك للعالمي';
  exitCommunityMode('communities',reason);return false;
  }
  return false;
}
function checkLockedMembershipFromBoot(){
  if(!isCommunityLocked()||!boot)return true;
  const c=(boot.myCommunities||[]).find(x=>x.id===lockedCommunityId)||(boot.communities||[]).find(x=>x.id===lockedCommunityId);
  if(c&&c.joined&&!c.archived&&!c.banned){curComm=(curComm&&curComm.id===c.id)?Object.assign({},c,curComm,{joined:c.joined,memberCount:c.memberCount,name:c.name,icon:c.icon}):c;syncGlobalNav();return true;}
 exitCommunityMode('communities',c&&c.banned?'تم حظرك من هذا المجتمع، رجعناك للعالمي':c&&c.archived?'هذا المجتمع مؤرشف، رجعناك للعالمي':'ما عادك عضو في هذا المجتمع، رجعناك للعالمي');
  return false;
}
window.addEventListener('popstate',async()=>{
  if(histGuardSuppressNextPop){
    histGuardSuppressNextPop=false;histGuardArmed=false;
    if(histGuardArmQueued){histGuardArmQueued=false;if(navCanBack()||isGuestRegisterSheetOpen())armBackGuard();}
    return;
  }
  if(isGuestRegisterSheetOpen()){histGuardArmed=false;armBackGuard();return;}
  if(!me){histGuardArmed=false;
    const gf=(location.hash||'').match(/^#frame\/([A-Za-z0-9_-]+)$/);
    const gc=(location.hash||'').match(/^#chat\/(\d+)\/(\d+)$/);
    if(gf&&!document.querySelector('.guest-frame-landing'))openGuestFramePreview(gf[1]).catch(()=>{});
    else if(gc)openGuestChatPreview(+gc[1],+gc[2]).catch(()=>{});
    else if(!location.hash&&(document.querySelector('.guest-frame-landing')||document.querySelector('.guest-chat-bar'))){clearTimeout(guestChatTimer);closeSheet();renderAuth();}
    return;}
  if(!histGuardArmed)return;
  histGuardArmed=false;
  histGuardPopping=true;
  try{await runBackStep();}
  finally{
    histGuardPopping=false;
    if(navCanBack())armBackGuard();
  }
});

/* ===== Edge swipe back + drawer handle (two separate gestures) =====
   Arabic RTL: start from the right edge, swipe leftwards (inward).
   English LTR: start from the left edge, swipe rightwards (inward).
   - Swiping the screen itself from the edge (anywhere except the small
     handle) ONLY goes back one step to the previous screen, exactly
     like the back button, on every internal screen. It never opens
     the drawer, not even on the community home screen.
   - The small purple menu handle fixed mid-edge inside a community is
     ONLY for pulling the side drawer in with the finger (tap opens it
     too). It never goes back. Its fixed spot and menu icon keep it
     distinct from the rest of the edge, so the two never conflict.
   - Vertical scrolling wins when the movement is mostly vertical, and
     horizontal lists keep their scroll unless the touch starts at the
     extreme edge. */
let drawerPreparedCid=null,drawerPreparing=null;
function syncStudioOpenClass(){
  document.body.classList.toggle('studio-open',
    !!document.querySelector('.studio-wrap,.studio-menu-wrap,.studio-black,.studio-gen-wrap'));
}
new MutationObserver(syncStudioOpenClass).observe(document.getElementById('view'),{childList:true,subtree:false});
syncStudioOpenClass();
async function prepareDrawer(cid){
  if(!cid||drawerPreparedCid===cid||drawerPreparing===cid)return;
  drawerPreparing=cid;
  try{await openDrawer(cid,true);}catch(e){}
  if(drawerPreparing===cid)drawerPreparing=null;
}
const swipeRtl=()=>document.documentElement.dir==='rtl'||lang==='ar';
const swipeInwardDx=(x0,x1)=>swipeRtl()?x0-x1:x1-x0;
const swipeEdgeDist=x=>swipeRtl()?window.innerWidth-x:x;
function swipeInHorizontalScroller(target,edgeDist){
  let el=target;
  while(el&&el!==document.body){
    if(el.scrollWidth>el.clientWidth+8){
      const ox=getComputedStyle(el).overflowX;
      if(ox==='auto'||ox==='scroll')return edgeDist>12;
    }
    el=el.parentElement;
  }
  return false;
}
let edgeGesture=null;
function drawerDragSet(progress){
  const wrap=$('#drawerWrap'),drawer=$('#drawer');
  const w=drawer.offsetWidth||Math.min(window.innerWidth*.84,340);
  const hidden=swipeRtl()?100:-100;
  drawer.style.transform=`translateX(${hidden*(1-progress)}%)`;
  const bg=wrap.querySelector('.drawer-bg');
  if(bg)bg.style.opacity=String(Math.max(0,Math.min(1,progress)));
  return w;
}
function startDrawerDrag(x,y,pointerId){if(document.querySelector('.upe-page'))return false;
  if(!isCommunityLocked()||document.body.classList.contains('studio-open'))return false;
  if(document.querySelector('.wiki-entry-page,.post-page,.chat-screen,.scr-live,.mc-head,.profile2-top,.gp-page'))return false;
  const cached=drawerHtmlCache.get(lockedCommunityId+':'+lang);
  if(cached)$('#drawer').innerHTML=cached.html;
  prepareDrawer(lockedCommunityId);
  document.body.classList.add('drawer-dragging');
  $('#drawerWrap').classList.add('open');
  const w=drawerDragSet(0);
  edgeGesture={kind:'drawer',x0:x,y0:y,x,y,pointerId,claimed:false,progress:0,width:w,points:[{x,t:Date.now()}]};
  return true;
}
function finishDrawerDrag(commit){
  const drawer=$('#drawer');
  const seq=drawerSeq;
  drawer.style.transition='transform .22s ease';
  drawerDragSet(commit?1:0);
  setTimeout(()=>{
    drawer.style.transition='';
    document.body.classList.remove('drawer-dragging');
    if(seq!==drawerSeq)return; // closed/navigated meanwhile: stay out of the way
    if(commit){drawer.style.transform='';openDrawer(lockedCommunityId);}
    else closeDrawer();
  },230);
}
function showSwipePreview(){
  const prev=$('#swipeBackPreview');
  // The entry below the current one is exactly where navBack() lands.
  const below=navStack[navStack.length-2];
  // With an overlay open, back closes it onto the current screen.
  const snap=navOverlayOpen()?(view?view.innerHTML:''):(below&&below.html);
  prev.innerHTML=(snap?`<div class="sbp-inner">${snap}</div>`:`<div class="sbp-fallback">${swipeRtl()?'›':'‹'}</div>`)+'<div class="sbp-shade"></div>';
  prev.style.display='block';
}
function hideSwipePreview(){
  const prev=$('#swipeBackPreview');prev.style.display='none';prev.innerHTML='';
  document.body.classList.remove('swipe-back-active');
  const app=$('#app');app.style.transform='';app.style.transition='';
}
function edgeGestureStart(x,y,pointerId,target,fromHandle){
  if(edgeGesture||!me)return false;
  if($('#drawerWrap').classList.contains('open'))return false;
  if(target&&target.closest&&target.closest('input,textarea,select,[contenteditable="true"]'))return false;
  if(target&&target.closest&&target.closest('#homeBanner'))return false;
  const edgeDist=swipeEdgeDist(x);
  // The small handle is drawer-only; the rest of the edge is back-only.
  if(fromHandle){if(document.querySelector('.upe-page'))return false;return startDrawerDrag(x,y,pointerId);}
  if(edgeDist>26)return false;
  if(!navCanBack())return false;
  const action=()=>navBack();
  if(swipeInHorizontalScroller(target,edgeDist))return false;
  const slideEl=$('#sheetWrap').classList.contains('open')?$('#sheetWrap')
    :$('#profileCardWrap').classList.contains('open')?$('#profileCardWrap')
    :($('#createMenu')||$('#app'));
  edgeGesture={kind:'back',x0:x,y0:y,x,y,pointerId,claimed:false,action,slideEl,points:[{x,t:Date.now()}]};
  return true;
}
function edgeGestureMove(x,y,ev){
  const g=edgeGesture;if(!g)return;
  const dx=swipeInwardDx(g.x0,x),dy=y-g.y0;
  g.x=x;g.y=y;g.points.push({x,t:Date.now()});
  if(g.points.length>8)g.points.shift();
  if(!g.claimed){
    if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){edgeGesture=null;if(g.kind==='drawer')finishDrawerDrag(false);return;}
    if(dx<10)return;
    g.claimed=true;
    if(g.kind==='back'){showSwipePreview();document.body.classList.add('swipe-back-active');}
  }
  if(ev&&ev.cancelable)ev.preventDefault();
  if(g.kind==='drawer'){
    g.progress=Math.max(0,Math.min(1,dx/g.width));
    drawerDragSet(g.progress);
  }else{
    const shift=Math.max(0,dx)*(swipeRtl()?-1:1);
    const app=g.slideEl||$('#app');app.style.transition='none';
    app.style.transform=`translateX(${shift}px)`;
    const shade=$('#swipeBackPreview .sbp-shade');
    if(shade)shade.style.opacity=String(Math.max(0,.35-Math.min(.35,dx/window.innerWidth*.5)));
  }
}
function edgeGestureEnd(cancelled){
  const g=edgeGesture;edgeGesture=null;if(!g)return;
  const dx=swipeInwardDx(g.x0,g.x);
  const first=g.points[0],last=g.points[g.points.length-1];
  const velocity=last&&first&&last.t>first.t?swipeInwardDx(first.x,last.x)/(last.t-first.t):0;
  if(g.kind==='drawer'){
    if(!g.claimed){ // a tap on the handle opens the drawer
      document.body.classList.remove('drawer-dragging');
      openDrawer(lockedCommunityId);return;
    }
    finishDrawerDrag(!cancelled&&(g.progress>.32||(velocity>.45&&dx>36)));
    return;
  }
  const commit=!cancelled&&g.claimed&&(dx>72||(velocity>.5&&dx>36));
  const app=g.slideEl||$('#app');
  app.style.transition='transform .22s ease';
  if(commit){
    app.style.transform=`translateX(${(swipeRtl()?-1:1)*window.innerWidth}px)`;
    setTimeout(()=>{app.style.transform='';app.style.transition='';hideSwipePreview();g.action();},200);
  }else{
    app.style.transform='translateX(0)';
    setTimeout(()=>{app.style.transform='';app.style.transition='';hideSwipePreview();},230);
  }
}
document.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&!(e.target.closest&&e.target.closest('#drawerHandle')))return;
  const fromHandle=!!(e.target.closest&&e.target.closest('#drawerHandle'));
  if(edgeGestureStart(e.clientX,e.clientY,e.pointerId,e.target,fromHandle)&&fromHandle){
    try{$('#drawerHandle').setPointerCapture(e.pointerId);}catch(err){}
  }
},{passive:true});
document.addEventListener('pointermove',e=>{
  if(edgeGesture&&e.pointerId===edgeGesture.pointerId)edgeGestureMove(e.clientX,e.clientY,e);
},{passive:false});
document.addEventListener('pointerup',e=>{
  if(edgeGesture&&e.pointerId===edgeGesture.pointerId)edgeGestureEnd(false);
},{passive:true});
document.addEventListener('pointercancel',e=>{
  if(edgeGesture&&e.pointerId===edgeGesture.pointerId)edgeGestureEnd(true);
},{passive:true});
let chatCardData=null,chatCardTouchY=null;
function closeChatProfile(){const wasOpen=$('#profileCardWrap').classList.contains('open');$('#profileCardWrap').classList.remove('open');chatCardData=null;if(wasOpen&&pcardHistArmed){pcardHistArmed=false;if(!histGuardPopping)consumeBackGuards(1);}}
/* Serialize a returnTo for an inline onclick="..." attribute. JSON.stringify
   would put double quotes inside the double-quoted attribute and break the
   handler entirely (that was why Start Chat did nothing from inside a room),
   so only the known numeric fields are emitted, with single quotes. */
function returnToArg(rt){
  if(!rt||rt.type!=='room'||!+rt.roomId)return 'null';
  return "{type:'room',roomId:"+(+rt.roomId)+",cid:"+((+rt.cid)||'null')+"}";
}
function chatCardName(u){
  const nm=memberDisplayName(u,L('عضو','Member'));
  return `<b style="${styleCss(u.nameStyle)};${effectCss(u.effect)}">${isRuckusOfficialUser(u)?`<span class="rk-official-name">${esc(nm)}</span>`:esc(nm)}</b>`;
}
function renderChatProfileCard(){
  const d=chatCardData;if(!d)return;
  const u=d.user,isMe=u.id===me.id;
  const status=!isMe?'':u.visibility==='invisible'?'Invisible • غير مرئي للآخرين'
    :u.online?'Currently Online • متصل الآن'
    :'آخر ظهور '+(u.lastSeen?new Date(u.lastSeen).toLocaleString(locale(),{dateStyle:'medium',timeStyle:'short'}):'غير معروف');
  $('#profileCard').innerHTML=`
    ${!isMe?`<button class="pcard-flag" title="إبلاغ" aria-label="إبلاغ" onclick="reportTarget('user',${u.id},${d.cid||'null'})">${icon('flag',18)}</button>`:''}
    <div class="pcard-avatar">${isMe?avatar(u,68,'',{noDot:true}):`<button type="button" class="profile-avatar-tap" title="${L('عرض صورة البروفايل','View profile photo','Ver foto de perfil')}" aria-label="${L('عرض صورة البروفايل','View profile photo','Ver foto de perfil')}" onclick="openOtherProfilePhoto('${d.cid?'member':'global'}',${d.cid||'null'},${u.id})">${avatar(u,68,'',{noDot:true})}</button>`}</div>
    <div class="pcard-name">${chatCardName(u)}${leftCommunityHtml(u)}</div>
    <div class="pcard-username">${esc(u.username||'')} ${u.plus&&u.plusLogoVisible!==false?'<span class="name-badge plus">R+</span>':''}${u.verified?icon('check',14):''}</div>
    ${isMe?`<div class="pcard-status">${esc(status)}</div>`:''}
    <div class="pcard-actions">
      ${isMe&&d.cid?`<button class="pcard-start" onclick="closeChatProfile();openProfileEditor('community',${d.cid})">${icon('pencil',18)} تعديل بروفايل المجتمع</button>`
        :isMe||isRuckusOfficialUser(u)?''
        :`<button class="pcard-start" onclick="closeChatProfile();openDM(${u.id},${d.cid?`{cid:${d.cid},returnTo:${returnToArg(d.returnTo)}}`:'null'})">Start Chat</button>`}
      <button class="pcard-profile" onclick="closeChatProfile();${d.cid?`openMemberProfile(${d.cid},${u.id})`:`openGlobalProfile(${u.id})`}">Profile</button>
    </div>
    ${!isMe&&d.returnTo&&d.returnTo.type==='room'&&chatState&&chatState.target==='room'&&chatState.id===d.returnTo.roomId&&chatState.room&&(chatState.room.isHost||chatState.room.isCoHost||chatState.room.canManageRoom)&&chatState.room.hostId!==u.id&&!(!chatState.room.isHost&&(chatState.room.coHosts||[]).includes(u.id))?`<button class="pcard-remove" onclick="kickFromRoom(${d.returnTo.roomId},${d.cid||'null'},${u.id},${jsArg(memberDisplayName(u))})">${'Remove from chat'}</button>`:''}
`;
  const card=$('#profileCard');
  card.ontouchstart=e=>{chatCardTouchY=e.touches[0].clientY;};
  card.ontouchend=e=>{
    if(chatCardTouchY!==null&&e.changedTouches[0].clientY-chatCardTouchY>70)closeChatProfile();
    chatCardTouchY=null;
  };
  const wasOpen=$('#profileCardWrap').classList.contains('open');$('#profileCardWrap').classList.add('open');if(!wasOpen&&!pcardHistArmed){pcardHistArmed=true;armBackGuard();}
}
async function openChatProfile(uid,cid=null,returnTo=null){
  if(isCommunityLocked())cid=lockedCommunityId;
  if(!uid||!me)return;
  chatCardData={user:{id:uid,name:'…',username:'',online:false},cid,returnTo};
  renderChatProfileCard();
  try{
    let user=null;
    if(cid){
      const d=await api('/api/communities/'+cid);
      user=d.members.find(m=>m.id===uid)||(d.bannedMembers||[]).find(m=>m.id===uid)||(d.leftMembers||[]).find(m=>m.id===uid)||null;
      if(!user)cid=null;
    }
    if(!user){
      const d=await api('/api/users/'+uid);
      user=d.user;
    }
    chatCardData={user,cid,returnTo};
    renderChatProfileCard();
  }catch(e){
  closeChatProfile();toast(e.message);
  }
}
/* In-app confirmation sheet for blocking/banning: native confirm() can be
   silently suppressed in some webviews, which would either block without
   asking or do nothing at all. Every block/ban entry point goes through
   this (community bans use openBanConfirm, which is already a sheet). */
let pendingConfirmSheet=null;
function openConfirmSheet(opts){
  pendingConfirmSheet=opts||{};
  openSheet(`<div class="mod-ban-title">${esc(pendingConfirmSheet.title||'')}</div>
   ${pendingConfirmSheet.text?`<div class="mod-ban-text">${esc(pendingConfirmSheet.text)}</div>`:''}
   <button type="button" class="mod-ban-row danger" data-confirm-sheet="yes" onclick="confirmSheetYes()">${esc(pendingConfirmSheet.confirmLabel||L('تأكيد','Confirm','Confirmar'))}</button>
   <button type="button" class="mod-ban-row cancel" data-confirm-sheet="no" onclick="confirmSheetNo()">${L('إلغاء','Cancel','Cancelar')}</button>`,'mod-ban-sheet',pendingConfirmSheet.white);
}
async function confirmSheetYes(){
  const p=pendingConfirmSheet;pendingConfirmSheet=null;closeSheet();
  if(p&&p.onConfirm)await p.onConfirm();
}
function confirmSheetNo(){
  const p=pendingConfirmSheet;pendingConfirmSheet=null;closeSheet();
  if(p&&p.onCancel)p.onCancel();
}
function blockConfirmText(){return L('بيوقف الرسائل والدعوات بينكم، وتقدر تفك الحظر بعدين.','Messages and invites between you will stop. You can unblock later.','Se detendrán los mensajes e invitaciones entre ustedes. Puedes desbloquear después.');}
async function doBlockFromCard(want){
  if(!chatCardData)return;
  const u=chatCardData.user;
  try{
    const d=await post(`/api/users/${u.id}/block`,{blocked:want});
    u.blockedByMe=d.blocked;
    if(typeof globalProfileBlocked!=='undefined')globalProfileBlocked[u.id]=d.blocked;
    renderChatProfileCard();
  toast(d.blocked?L('تم حظر المستخدم','User blocked','Usuario bloqueado'):L('تم إلغاء الحظر','User unblocked','Usuario desbloqueado'));
 }catch(e){toast(e.message);}
}
function blockFromCard(){
  if(!chatCardData)return;
  const u=chatCardData.user,want=!u.blockedByMe;
  if(!want)return doBlockFromCard(false);
  /* The sheet sits below the profile card layer, so hide the card (keeping
     its data) while confirming, then bring it back either way. */
  $('#profileCardWrap').classList.remove('open');
  const back=()=>{if(chatCardData)renderChatProfileCard();};
  openConfirmSheet({
    title:L('حظر هذا المستخدم؟','Block this user?','¿Bloquear a este usuario?'),
    text:blockConfirmText(),
    confirmLabel:L('حظر','Block','Bloquear'),
    onConfirm:async()=>{await doBlockFromCard(true);back();},
    onCancel:back});
}
async function refreshBoot(fresh=false){const prevBoot=boot;boot=await api('/api/bootstrap?section='+encodeURIComponent(section),fresh?{fresh:true}:{});me=boot.user;
  /* IP-country fallback for a first visit whose browser language is
     not Arabic/English/Spanish: adopt geoLang for the interface and
     (unless a section was saved by hand) the section, then refetch
     bootstrap so guest Explore lists that section's communities. */
  if(langAutoPendingIp){langAutoPendingIp=false;
    if(!me&&['ar','en','es','pt','ru'].includes(boot.geoLang)&&boot.geoLang!==lang){
      lang=boot.geoLang;if(sectionAutoDetected)section=lang;
      applyLanguageDirection();applyI18n(document.body);syncLanguageSwitchers();
      return refreshBoot(fresh);
    }}
  /* Bootstrap is slim now: keep any full catalog parts already loaded
     (store/stickers/boost/rep) across refreshes instead of refetching. */
  if(prevBoot&&prevBoot._catalog){boot._catalog=prevBoot._catalog;
    for(const k of['store','stickers','stickerPacks','boostFrames','repRules'])if(prevBoot[k])boot[k]=prevBoot[k];}if(boot.site)applySiteStatus(boot.site);if(me&&typeof loadStories==='function')loadStories().catch(()=>{});if(typeof checkPendingLevelUps==='function')setTimeout(checkPendingLevelUps,450);if(typeof checkPendingPeakParties==='function')setTimeout(checkPendingPeakParties,900);if(typeof checkPurchaseNotice==='function')setTimeout(checkPurchaseNotice,300);}
/* Lazy full catalog: bootstrap carries render-only store/sticker/boost
   fields; names/prices/packs/rules load once, on first need. */
const _catalogPromises={};
async function ensureCatalog(part){
  if(!boot)await refreshBoot();
  boot._catalog=boot._catalog||{};
  if(boot._catalog[part])return true;
  if(!_catalogPromises[part])_catalogPromises[part]=(async()=>{
    try{const d=await api('/api/catalog?part='+encodeURIComponent(part));
      for(const k of['store','stickers','stickerPacks','boostFrames','repRules'])if(d[k])boot[k]=d[k];
      boot._catalog[part]=true;return true;
    }catch(e){return false;}finally{delete _catalogPromises[part];}
  })();
  return _catalogPromises[part];
}
let lastInteractAt=Date.now();
/* Interaction-minutes heartbeat. It runs on its OWN interval, deliberately
   outside the `timers` registry: render()/clearTimers() must never kill it
   (that was the bug — bootApp registered it via every() and the render()
   right after cleared it before the first beat). It starts whenever a
   session exists (page load logged in, login, signup), beats immediately
   and then every 15s, settles on community enter/exit and on logout, and
   never doubles when start is called repeatedly. The session id lives in
   sessionStorage so a reload keeps owning the clock while other tabs get
   their own id and cannot double-count (server enforces ownership). */
const heartbeatSession=(function(){
  try{let v=sessionStorage.getItem('saudimino-hb-session');
    if(!v){v=Math.random().toString(36).slice(2)+Date.now().toString(36);
      sessionStorage.setItem('saudimino-hb-session',v);}
    return v;
  }catch(e){return Math.random().toString(36).slice(2)+Date.now().toString(36);}
})();
['pointerdown','keydown','touchstart','scroll','input'].forEach(ev=>window.addEventListener(ev,()=>{lastInteractAt=Date.now();},{passive:true}));
let hbTimer=null,hbInFlight=false,hbQueuedPresence=false;
async function heartbeatBeat(opts={}){
  if(!me)return null;
  // A community enter/exit during an in-flight beat must not be lost
  // until the next interval: queue one follow-up with the new place.
  if(hbInFlight){if(opts.presence)hbQueuedPresence=true;return null;}
  hbInFlight=true;
  try{
    const payload={communityId:isCommunityLocked()?lockedCommunityId:null,
      visible:opts.visible!==undefined?opts.visible:document.visibilityState==='visible',
      activeAgeMs:Date.now()-lastInteractAt,
      inLive:!!((typeof rtc!=='undefined'&&rtc&&rtc.liveId)||(typeof voiceLiveCache!=='undefined'&&voiceLiveCache&&!voiceLiveCache.ended&&(voiceLiveCache.participants||[]).some(x=>x.userId===me.id))||(typeof scrLiveCache!=='undefined'&&scrLiveCache&&!scrLiveCache.ended&&(scrLiveCache.participants||[]).some(x=>x.userId===me.id))),sessionId:heartbeatSession};
    let d;
    if(opts.keepalive){
      const r=await fetch('/api/heartbeat',{method:'POST',keepalive:true,
        headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      d=await r.json().catch(()=>null);
    }else d=await post('/api/heartbeat',payload);
    if(d&&d.credited>0)onMinutesCredited(d);if(d&&Array.isArray(d.peakParties)&&d.peakParties.length&&me){me.pendingPeakParties=d.peakParties;checkPendingPeakParties();}
    return d;
  }catch(e){return null;}finally{hbInFlight=false;if(hbQueuedPresence){hbQueuedPresence=false;if(me)heartbeatBeat({presence:true});}}
}
function startHeartbeat(){
  if(!me||hbTimer)return;
  heartbeatBeat();
  hbTimer=setInterval(()=>{if(document.visibilityState==='visible')heartbeatBeat();},15000);
}
function stopHeartbeat(){
  if(hbTimer){clearInterval(hbTimer);hbTimer=null;}
}
function onMinutesCredited(d){
  // Refresh open stats in place; leaderboard re-renders (it also polls 10s).
  document.querySelectorAll('[data-minutes24]').forEach(el=>{
    if(+el.dataset.cid===(d.communityId||0))el.textContent=d.minutes24;});
  document.querySelectorAll('[data-minutes7]').forEach(el=>{
    if(+el.dataset.cid===(d.communityId||0))el.textContent=d.minutes7;});
  document.querySelectorAll('[data-minutes-all]').forEach(el=>{
    if(+el.dataset.cid===(d.communityId||0))el.textContent=d.minutesAll;});
  const lb=document.querySelector('[data-lb-cid]');
  if(lb&&isCommunityLocked()&&+lb.dataset.lbCid===lockedCommunityId)openLeaderboards(lockedCommunityId);
}
document.addEventListener('visibilitychange',()=>{
  if(!me)return;
  if(document.visibilityState==='hidden')heartbeatBeat({visible:true,keepalive:true});
  else heartbeatBeat();
});
window.addEventListener('pagehide',()=>{if(me)heartbeatBeat({visible:true,keepalive:true});});

/* ===== Welcome gift: 67 riyals, once, for brand-new accounts =====
   The server sets welcomeGiftPending only at signup (email or Google);
   existing accounts never see it. Claiming credits 67 server-side once;
   if the member closes the app first, the pending flag brings the card
   back on the next sign-in until claimed. */
let welcomeGiftShowing=false;
/* Onboarding pages (welcome gift / profile setup / new-member start /
   assistant tour): lazy chunk, loaded only for brand-new accounts.
   The maybeShow* guards stay here so existing members never fetch it. */
let __onboardingChunkPromise=null;
function loadOnboardingChunk(){
  if(window.__onboardingChunk)return Promise.resolve(window.__onboardingChunk);
  if(!__onboardingChunkPromise)__onboardingChunkPromise=loadLazyChunk('/chunk/onboarding.js?v=1','__onboardingChunk',{retry:()=>loadOnboardingChunk()})
    .catch(e=>{__onboardingChunkPromise=null;throw e;});
  return __onboardingChunkPromise;
}
async function maybeShowWelcomeGift(){
  if(profileSetupNeeded()){setTimeout(maybeShowWelcomeGift,800);return;}
  if(!me||me.emailVerified===false||!me.welcomeGiftPending||welcomeGiftShowing||document.getElementById('welcomeGift'))return;
  if(document.getElementById('splash')||document.documentElement.classList.contains('app-updating')){
    setTimeout(maybeShowWelcomeGift,500);return;
  }
  const c=await loadOnboardingChunk();return c.maybeShowWelcomeGift();
}
async function showProfileSetup(){const c=await loadOnboardingChunk();return c.showProfileSetup();}
async function showNewStart(replay=false){const c=await loadOnboardingChunk();return c.showNewStart(replay);}
async function showAssistant(replay=false){const c=await loadOnboardingChunk();return c.showAssistant(replay);}


/* ===== New-member global profile setup (mandatory picture) =====
   Server sets profileSetupPending at signup (email or Google without
   a picture). The page covers the app at first login and cannot be
   passed until a picture is uploaded AND saved server-side; name,
   bio and cover are optional. Established members never see it. */
let profileSetupShowing=false,profileSetupReturn='';
function profileSetupNeeded(){return !!(me&&me.emailVerified!==false&&me.profileSetupPending&&!((me.globalProfile&&me.globalProfile.avatar)||me.avatar));}
function maybeShowProfileSetup(){
  if(profileSetupShowing||document.getElementById('profileSetup')||!profileSetupNeeded())return;
  if(document.getElementById('splash')||document.documentElement.classList.contains('app-updating')){
    setTimeout(maybeShowProfileSetup,600);return;}
  showProfileSetup();
}
/* ===== New-member start: interests + suggested communities =====
   Brand-new accounts only (server sets interestsPending at signup,
   like the welcome gift). Shows after claiming the 67 gift and
   before the starter assistant; picking interests re-ranks real
   section communities by topic/name match, joining is one tap in
   place, and كمّل/تخطي saves server-side so it never returns. */
const NEW_START_INTERESTS=[
 {id:'anime',ar:'أنمي',en:'Anime',es:'Anime',icon:'sparkles',bg:'linear-gradient(135deg,#ec4899,#db2777)',kw:['أنمي','انمي','مانغا','anime','manga','otaku','أوتاكو']},
 {id:'gaming',ar:'قيمنق',en:'Gaming',es:'Gaming',icon:'gamepad',bg:'linear-gradient(135deg,#7c3aed,#5b21b6)',kw:['قيمنق','قيمز','ألعاب','العاب','gaming','games','video games','juegos','gamer']},
 {id:'art',ar:'رسم',en:'Art',es:'Arte',icon:'palette',bg:'linear-gradient(135deg,#f59e0b,#d97706)',kw:['رسم','فن','art','drawing','arte','dibujo','تصميم']},
 {id:'writing',ar:'كتابة',en:'Writing',es:'Escritura',icon:'pencil',bg:'linear-gradient(135deg,#2ea6ff,#2563eb)',kw:['كتابة','كتاب','قصص','شعر','writing','stories','poetry','escritura','cuentos']},
 {id:'tech',ar:'تقنية',en:'Tech',es:'Tecnología',icon:'code',bg:'linear-gradient(135deg,#38bdf8,#0284c7)',kw:['تقنية','برمجة','tech','technology','programming','tecnología','programación']},
 {id:'kpop',ar:'كيبوب',en:'K-pop',es:'K-pop',icon:'music',bg:'linear-gradient(135deg,#f472b6,#e11d48)',kw:['كيبوب','kpop','k-pop','كوريا','korea','corea']}
];
let newStartShowing=false,newStartTimer=null;
function maybeShowNewStart(){
  if(profileSetupNeeded()){clearTimeout(newStartTimer);newStartTimer=setTimeout(maybeShowNewStart,800);return;}
  if(newStartShowing||document.getElementById('newStart')||!me||me.emailVerified===false||!me.interestsPending)return;
  const retry=ms=>{clearTimeout(newStartTimer);newStartTimer=setTimeout(maybeShowNewStart,ms);};
  if(document.getElementById('splash')||document.documentElement.classList.contains('app-updating')
    ||document.getElementById('welcomeGift')||welcomeGiftShowing||me.welcomeGiftPending){retry(700);return;}
  if(typeof isCommunityLocked==='function'&&isCommunityLocked()){retry(1500);return;}
  showNewStart();
}
/* Developer-only trial, like the starter assistant replay: shows the
   new-member start without consuming any flag or saving interests. */
function devReplayNewStart(){
  if(!me||!me.isDeveloper||newStartShowing||document.getElementById('newStart'))return;
  clearTimeout(newStartTimer);
  if(typeof isCommunityLocked==='function'&&isCommunityLocked())exitCommunityMode('discover');
  refreshBoot().catch(()=>{}).finally(()=>showNewStart(true));
}

/* ===== Assistant guide: blue S ball tour at the start of the app =====
   Four steps over Explore (welcome, discover, join and chat, gift).
   New accounts only: the server sets assistantPending at signup
   (like the welcome gift), so existing accounts never see it. It
   shows after claiming the 67 gift; finishing or skipping clears
   the flag server-side, and an interrupted tour returns next login. */
let assistantShowing=false,assistantTimer=null;
function assistantSeenKey(){return 'saudimino-assistant-seen-v4-'+(me?me.id:'');}
function maybeShowAssistant(){
  if(profileSetupNeeded()){clearTimeout(assistantTimer);assistantTimer=setTimeout(maybeShowAssistant,800);return;}
  if(assistantShowing||document.getElementById('assistantGuide')||!me||me.emailVerified===false||!me.assistantPending)return;
  try{if(localStorage.getItem(assistantSeenKey())){
    /* Already finished on this device before the server flag existed:
       clear it server-side instead of showing the tour again. */
    me.assistantPending=false;
    if(boot&&boot.user)boot.user.assistantPending=false;
    post('/api/assistant/complete',{}).catch(()=>{});
    return;
  }}catch(e){}
  const retry=ms=>{clearTimeout(assistantTimer);assistantTimer=setTimeout(maybeShowAssistant,ms);};
  if(document.getElementById('splash')||document.documentElement.classList.contains('app-updating')
    ||document.getElementById('welcomeGift')||welcomeGiftShowing||me.welcomeGiftPending
    ||document.getElementById('newStart')||newStartShowing||me.interestsPending){retry(700);return;}
  if(tab!=='discover'||(typeof isCommunityLocked==='function'&&isCommunityLocked())){retry(1500);return;}
  if(!document.querySelector('#homeBanner,.explore-row')){retry(700);return;}
  showAssistant();
}
/* Developer-only replay: one tap in developer settings runs the
   starter assistant for the owner any time (e.g. after tweaking it),
   without showing it to existing members — it stays new-accounts
   only for everyone else. Goes to Explore first, since the tour
   highlights Explore and then the store balance. */
function devReplayAssistant(){
  if(!me||!me.isDeveloper||assistantShowing||document.getElementById('assistantGuide'))return;
  clearTimeout(assistantTimer);
  if(typeof isCommunityLocked==='function'&&isCommunityLocked())exitCommunityMode('discover');
  else setTab('discover',true,{reset:true});
  let tries=0;
  const wait=()=>{
    if(assistantShowing||document.getElementById('assistantGuide'))return;
    const ready=tab==='discover'&&!(typeof isCommunityLocked==='function'&&isCommunityLocked())
      &&document.querySelector('#homeBanner,.explore-row')
      &&!document.getElementById('splash')&&!document.getElementById('welcomeGift');
    if(ready||++tries>40){showAssistant(true);return;}
    setTimeout(wait,200);
  };
  setTimeout(wait,250);
}
/* Direct links for everything (owner request 2026-12-20): post/wiki
   #post/<cid>/<pid> (wiki opens as wiki via openPostPage), member
   profile #member/<cid>/<uid>, global profile #user/<uid>, community
   /c/<slug>, chat room #chat/<cid>/<roomId>. Opening the link lands
   on the content itself; guests keep the hash through login because
   bootApp runs again after sign-in. */
async function openDeepLinkFromHash(includeCommPath=true){
  if(!me)return false;
  const hash=location.hash||'';
  if(hash==='#wheel'){try{history.replaceState(null,'',location.pathname);}catch(e){}
    await ensureCatalog('store');await openWheel(isCommunityLocked()?lockedCommunityId:null);return true;}
  const postLink=hash.match(/^#post\/(\d+)\/(\d+)$/);
  if(postLink){try{history.replaceState(null,'',location.pathname);}catch(e){}
    await openCommunity(+postLink[1],'trend',true);await openPostPage(+postLink[2],+postLink[1]);return true;}
  const chatLink=hash.match(/^#chat\/(\d+)\/(\d+)$/);
  if(chatLink){try{history.replaceState(null,'',location.pathname);}catch(e){}
    const cid=+chatLink[1];
    await openCommunity(cid,'chats',true);
    if(isCommunityLocked()&&lockedCommunityId===cid)await openCommunityDMs(cid);
    await openRoom(+chatLink[2],cid);return true;}
  const commTabLink=hash.match(/^#community\/(\d+)(?:\/(.+))?$/);
  if(commTabLink){try{history.replaceState(null,'',location.pathname);}catch(e){}
    const tab=commTabLink[2]?decodeURIComponent(commTabLink[2]):null;
    await openCommunity(+commTabLink[1],validCommTabKey(tab)?tab:null,true);return true;}
  const memberLink=hash.match(/^#member\/(\d+)\/(\d+)$/);
  if(memberLink){try{history.replaceState(null,'',location.pathname);}catch(e){}
    await openMemberProfile(+memberLink[1],+memberLink[2]);return true;}
  const storyLink=hash.match(/^#story\/(\d+)\/(\d+)$/);
  if(storyLink){try{history.replaceState(null,'',location.pathname);}catch(e){}
    await openStoryViewer(+storyLink[1],+storyLink[2]);return true;}
  const userLink=hash.match(/^#user\/(\d+)$/);
  if(userLink){try{history.replaceState(null,'',location.pathname);}catch(e){}
    await openGlobalProfile(+userLink[1]);return true;}
  const frameLink=hash.match(/^#frame\/([A-Za-z0-9_-]+)$/);
  if(frameLink){await ensureCatalog('store');
    const it=(boot?.store||[]).find(i=>i.id===frameLink[1]&&i.kind==='frame'&&i.name!=null);
    try{history.replaceState(null,'',location.pathname);}catch(e){}
    if(it){await openFrameLink(it.id);return true;}
    closeSheet();toast(L('الإطار غير موجود','Frame not found','Marco no encontrado'));return true;}
  const commSlug=(includeCommPath?(location.pathname.match(/^\/c\/([A-Za-z0-9_-]{3,25})\/?$/)||[])[1]:null)
    ||((hash.match(/^#([A-Za-z0-9][A-Za-z0-9_-]{2,24})$/)||[])[1]);
  if(commSlug){
    try{
      const d=await api('/api/communities/by-slug/'+encodeURIComponent(commSlug));
      if(d.community){await openCommunity(d.community.id);return true;}
      try{history.replaceState(null,'',location.pathname);}catch(e){}
      toast(L('الرابط غير موجود','Link not found','Enlace no encontrado'));return true;
    }catch(e){try{history.replaceState(null,'',location.pathname);}catch(_){}
      toast(L('الرابط غير موجود','Link not found','Enlace no encontrado'));return true;}
  }
  return false;
}
function bindDeepLinkHashChange(){
  if(window._deepLinkHashBound)return;window._deepLinkHashBound=true;
  window.addEventListener('hashchange',()=>{
    if(!me){const gf=(location.hash||'').match(/^#frame\/([A-Za-z0-9_-]+)$/);
      if(gf){openGuestFramePreview(gf[1]).catch(()=>{});return;}
      const gc=(location.hash||'').match(/^#chat\/(\d+)\/(\d+)$/);
      if(gc){openGuestChatPreview(+gc[1],+gc[2]).catch(()=>{});return;}
      const gcm=guestCommunityLink();
      if(gcm&&location.hash){openGuestCommunityPreview(gcm).catch(()=>{});return;}
      if(document.querySelector('.guest-frame-landing')||document.querySelector('.guest-comm-landing')||document.querySelector('.guest-chat-bar')){clearTimeout(guestChatTimer);closeSheet();renderAuth();return;}
      if(location.hash){try{history.replaceState(null,'',location.pathname);}catch(e){}toast(L('الرابط غير موجود','Link not found','Enlace no encontrado'));}
      return;}
    if(location.hash==='#wheel'||/^#((post|chat|member|user|community|story)\/\d+(\/.+)?|frame\/[A-Za-z0-9_-]+)$/.test(location.hash||''))
      openDeepLinkFromHash(false).catch(()=>{});
    else if(location.hash&&!/^#[A-Za-z0-9][A-Za-z0-9_-]{2,24}$/.test(location.hash)){
      try{history.replaceState(null,'',location.pathname);}catch(e){}
      toast(L('الرابط غير موجود','Link not found','Enlace no encontrado'));}
  });
}

/* Guest chat-link preview (owner request 2026-12-20): a signed-out
   visitor opening a shared #chat link lands inside the chat itself,
   read-only, and after a few seconds a sheet says they must register
   to join in. The hash stays in the URL through sign-up/login, so
   bootApp's deep-link handling drops them back into this same chat.
   Only public-community chat rooms preview (server-enforced); a
   private/approval room falls back to the normal auth screen. */
let guestChatTimer=null;
function guestMsgRow(m,cid,room){
  const author=m.author||null;
  const authorName=author?(author.localName||author.name||L('عضو','Member','Miembro')):L('عضو','Member','Miembro');
  if(m.type==='system'||m.type==='donation'){
    return '<div class="chat-system-row"><span class="chat-system-msg"><span dir="auto">'+esc(systemMsgText(m))+'</span></span></div>';
  }
  const stickerObj=m.type==='sticker'?stickerById(m.sticker):null;
  const content=m.type==='sticker'?(m.image?stickerArt({custom:true,image:m.image,label:m.body},110):stickerObj?stickerArt(stickerObj,88):esc(m.body))
    :m.type==='video'&&m.video?`<div class="chat-clip">${mediaHtml(m.video.url,'chat-video',m.video.poster,m.video.duration)}</div>`
    :m.type==='image'&&m.image?`<div><img decoding="async" class="chat-image ${m.aiGenerated?'ai-generated':''}" draggable="false" loading="lazy" decoding="async" src="${esc(m.image)}" alt="">${m.body&&m.body!=='صورة'?`<div class="chat-image-caption" dir="auto">${esc(m.body)}</div>`:''}</div>`
    :m.type==='view-once'?`<span class="msg-text">${icon('camera',16)} ${L('صورة عرض مرة واحدة — سجّل عشان تشوفها','View-once photo — register to see it','Foto de una vista: regístrate para verla','Foto de visualização única — cadastre-se para ver','Фото с одним просмотром — зарегистрируйтесь, чтобы увидеть')}</span>`
    :m.type==='poll'&&m.poll?`<span class="msg-text">${icon('chart',16)} <b dir="auto">${esc(m.poll.question||m.body)}</b></span>`
    :m.type==='audio'&&m.audio?voiceMsgHtml(m,false)
    :`<span class="msg-text" dir="auto">${esc(m.body)}</span>`;
  const time=new Date(m.createdAt).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'});
  const rx=(m.reactions||[]).filter(r=>r.count>0);
  return `<div class="msg-row" data-msg-id="${m.id}">
   <span class="chat-avatar-btn">${hostAvatar(author,36,false,'',{frame:true,noDot:true})}</span>
   <div class="msg-main">
    <div class="msg-meta-top"><span class="who" dir="auto" style="color:${esc(chatNameColor(author))}">${nameTextHtml(author,authorName)}</span>${room&&room.hostId===m.authorId?`<span class="host-pill">${L('الهوست','Host','Anfitrión')}</span>`:''}${author&&author.level?lvBadge(author.level,18):''}<span class="muted" style="font-size:11px">${time}</span></div>
    <div class="bubble ${m.type==='audio'?'voice-bubble':(m.type==='image'||m.type==='sticker')?'sticker-bubble':'basic-bubble'}">${m.quote?`<div class="quote" dir="auto"><b>${esc(m.quote.authorName)}:</b> <span class="quote-text" dir="auto">${esc(m.quote.body)}</span></div>`:''}${content}</div>
    ${rx.length?`<div class="msg-reactions">${rx.map(r=>`<span class="msg-rx">${esc(r.emoji)}${r.count>1?' '+r.count:''}</span>`).join('')}</div>`:''}
   </div></div>`;
}
function openGuestRegisterSheet(roomName,kind='chat'){
  if(me)return;
  const frame=kind==='frame',comm=kind==='community';
  openSheet(`<img decoding="async" class="gr-logo" src="${ruckusLogoUrl()}" alt="Ruckus">
   <h3>${L('لازم تسجل عشان تكمل','You need an account to continue','Necesitas una cuenta para continuar')}</h3>
   <p>${comm
     ?`${L('أنت تتفرج على','You are viewing','Estás viendo')} <b dir="auto">${esc(roomName||'')}</b> ${L('كضيف. سوِّ حسابك عشان تنضم وتشارك — التسجيل بالإيميل أو Google وياخذ ثواني.','as a guest. Create your account to join and take part — sign up with email or Google in seconds.','como invitado. Crea tu cuenta para unirte: con correo o Google en segundos.')}`
     :frame
     ?`${L('أنت تتفرج على إطار','You are viewing the frame','Estás viendo el marco')} <b dir="auto">${esc(roomName||'')}</b> ${L('كضيف. سوِّ حسابك عشان تشتريه وتجهّزه على صورتك — التسجيل بالإيميل أو Google وياخذ ثواني.','as a guest. Create your account to buy it and equip it on your avatar — sign up with email or Google in seconds.','como invitado. Crea tu cuenta para comprarlo y equiparlo: con correo o Google en segundos.')}`
     :`${L('أنت تتفرج على','You are watching','Estás viendo')} <b dir="auto">${esc(roomName||'')}</b> ${L('كضيف. سوِّ حسابك وادخل الشات وشارك معهم — التسجيل بالإيميل أو Google وياخذ ثواني.','as a guest. Create your account to join the chat and take part — sign up with email or Google in seconds.','como invitado. Crea tu cuenta para unirte al chat: con correo o Google en segundos.')}`}</p>
   <button class="gr-signup" onclick="guestGoAuth('signup')">${L('إنشاء حساب','Create account','Crear cuenta')}</button>
   <button class="gr-login" onclick="guestGoAuth('login')">${L('عندي حساب — تسجيل الدخول','I have an account — log in','Ya tengo cuenta: iniciar sesión')}</button>
   `,'guest-register-sheet',true);
  armBackGuard();
}
function guestGoAuth(mode){
  clearTimeout(guestChatTimer);stopGuestExploreTimer();guestExploreActive=false;window.__guestAuthNav=true;closeSheet();window.__guestAuthNav=false;
  /* The #chat hash is still in the URL, so after sign-up/login
     bootApp lands the new member back in this same chat. */
  renderAuth(mode);
}
async function openGuestChatPreview(cid,roomId,opts={}){
  let d;
  try{d=await api('/api/guest/rooms/'+roomId);}catch(e){return false;}
  if(!d||!d.room||+d.room.communityId!==+cid)return false;
  const r=d.room,c=d.community;
  clearTimers();syncGlobalNav();
  view.innerHTML=`<div class="chat-screen">${chatBgLayerHtml(r.background,c)}
  <div class="chat-head-wrap"><div class="chat-head">
    <button class="chat-head-btn" onclick="${opts.backTab?`guestSetTab('${opts.backTab}')`:opts.browsing?`openCommunity(${cid},'chats')`:`guestGoAuth('login')`}" aria-label="${L('رجوع','Back','Volver')}">${icon('back',26)}</button>
    <div class="chat-head-main"><div class="chat-head-title" dir="auto">${esc(r.name)}</div>
</div>
    <span class="guest-preview-chip">${icon('eye',14)} ${L('معاينة ضيف','Guest preview','Vista de invitado')}</span>
  </div></div>
  <div class="chat-scroll" id="guestChatScroll"><div class="msgs" id="msgs">
    ${(d.messages||[]).map(m=>guestMsgRow(m,cid,r)).join('')||`<p class="muted" style="text-align:center;padding:24px">${L('ما فيه رسائل بعد — كن أول من يبدأ بعد التسجيل','No messages yet — be the first after registering','Aún no hay mensajes')}</p>`}
  </div></div>
  <div class="guest-chat-bar">
    <span class="gcb-text">${L('تتفرج كضيف — سجّل عشان ترسل وتشارك','Watching as a guest — register to send and join in','Mirando como invitado: regístrate para participar')}</span>
    <button class="gcb-btn" onclick="guestGoAuth('signup')">${L('إنشاء حساب','Create account','Crear cuenta')}</button>
  </div></div>`;
  syncChatHeadSpace();
  const sc=document.getElementById('guestChatScroll');
  if(sc)sc.scrollTop=sc.scrollHeight;
  requestAnimationFrame(()=>{if(sc)sc.scrollTop=sc.scrollHeight;});
  clearTimeout(guestChatTimer);
  if(opts.browsing){guestExploreTickRestart();return true;}
  /* The 4-second teaser is counted from the guest's first preview on
     this device, so refreshing the page does not restart it and the
     fixed register sheet comes straight back. A fresh teaser is
     allowed again after a day. */
  let guestPreviewDelay=4000;
  try{
    const now=Date.now(),first=+localStorage.getItem('saudiminoGuestPreviewAt')||0;
    if(first&&now-first<86400000)guestPreviewDelay=Math.max(0,4000-(now-first));
    else localStorage.setItem('saudiminoGuestPreviewAt',String(now));
  }catch(e){}
  guestChatTimer=setTimeout(()=>{if(!me&&/^#chat\//.test(location.hash||''))openGuestRegisterSheet(r.name);},guestPreviewDelay);
  return true;
}

/* Guest community-link preview (owner request 2026-12-25): shared
   community links (/c/<slug> and #community/<id>/<tab>, e.g. the
   official Arabic forum home + guidelines) open directly on the page
   itself, read-only for guests — never straight to sign-up. A signup
   bar sits at the bottom and the fixed register sheet follows after
   8 seconds. The URL stays put through sign-up/login, so bootApp's
   deep-link handling lands the new member on this same page.
   Public communities only; private ones fall back to auth. */
function guestCommunityLink(){
  const slug=(location.pathname.match(/^\/c\/([A-Za-z0-9_-]{3,25})\/?$/)||[])[1];
  if(slug)return{slug,tab:null};
  const m=(location.hash||'').match(/^#community\/(\d+)(?:\/([A-Za-z]+))?$/);
  if(m)return{id:+m[1],tab:m[2]||null};
  return null;
}
async function openGuestCommunityPreview(link){
  if(!link)return false;
  let d;
  try{d=await api(link.slug?'/api/communities/by-slug/'+encodeURIComponent(link.slug):'/api/communities/'+link.id);}
  catch(e){return false;}
  const c=d&&d.community;
  if(!c||(c.privacy&&c.privacy!=='public'))return false;
  commData=d;curComm=c;
  let tab=link.tab;
  if(tab!=='officialhome'&&tab!=='constitution')tab=(['ar','en','es','pt','ru'].includes(c.official)||c.startTab==='officialhome')?'officialhome':'constitution';
  const title=tab==='constitution'?L('الإرشادات','Guidelines','Directrices'):L('الأساسية','Home','Inicio');
  let body;
  if(tab==='officialhome'&&c.official==='ar')body=officialArHomeHtml(c,true);
  else if(tab==='constitution'&&c.official==='ar')body=officialArGuidelinesHtml(c,true);
  else if(tab==='officialhome'&&(['en','es','pt','ru'].includes(c.official)))body=officialIntlHomeHtml(c,true);
  else if(tab==='constitution'&&(['en','es','pt','ru'].includes(c.official)))body=officialIntlGuidelinesHtml(c,true);
  else if(tab==='constitution')body=`<div class="card" style="margin:12px"><h3 style="margin-bottom:7px">${icon('scales',18)} ${L('إرشادات','Guidelines','Directrices')} ${esc(commDisplayName(c))}</h3><p style="line-height:1.9;white-space:pre-wrap">${esc(c.rules||c.description||'')}</p></div>`;
  else body=`<div class="card" style="margin:12px"><h3 style="margin-bottom:7px" dir="auto">${esc(commDisplayName(c))}</h3><p style="line-height:1.9;white-space:pre-wrap">${esc(c.description||c.tagline||'')}</p></div>`;
  clearTimers();syncGlobalNav();
  view.innerHTML=`<div class="guest-comm-landing">
    ${c.banner?`<img decoding="async" src="${esc(c.banner)}" alt="" style="width:100%;display:block;aspect-ratio:16/7.7;object-fit:cover">`:''}
    <div style="display:flex;align-items:center;gap:10px;padding:14px 16px 4px">
      <div style="flex:1;min-width:0"><div dir="auto" style="font-size:19px;font-weight:900">${esc(commDisplayName(c))}</div>
      <div class="muted">${title}</div></div>
      <span class="guest-preview-chip">${icon('eye',14)} ${L('معاينة ضيف','Guest preview','Vista de invitado')}</span>
    </div>
    <div id="guestCommBody">${body}</div>
    <div style="height:84px"></div>
  </div>
  <div class="guest-chat-bar">
    <span class="gcb-text">${L('تتفرج كضيف — سجّل عشان تنضم وتشارك','Watching as a guest — register to join and take part','Mirando como invitado: regístrate para unirte')}</span>
    <button class="gcb-btn" onclick="guestGoAuth('signup')">${L('إنشاء حساب','Create account','Crear cuenta')}</button>
  </div>`;
  /* Read-only: any in-page action asks for an account instead. */
  const gb=document.getElementById('guestCommBody');
  if(gb)gb.addEventListener('click',e=>{
    if(e.target.closest('button,a,[onclick]')){e.preventDefault();e.stopPropagation();guestGoAuth('signup');}
  },true);
  window.scrollTo(0,0);
  clearTimeout(guestChatTimer);
  guestChatTimer=setTimeout(()=>{if(!me&&guestCommunityLink())openGuestRegisterSheet(c.name,'community');},8000);
  return true;
}

/* Guest frame-link preview (owner request 2026-12-25): a signed-out
   visitor opening a shared #frame/<id> link lands on the frame sheet
   itself, not the auth screen, and after 10 seconds the fixed
   register sheet (same as guest chat) asks them to sign up. The hash
   stays in the URL through sign-up/login, so bootApp's deep-link
   handling drops them back onto this same frame. */
async function openGuestFramePreview(id){
  await ensureCatalog('store');
  let i=(boot?.store||[]).find(x=>x.id===id&&x.kind==='frame'&&!x.hidden);
  if(i&&(i.name==null||!Number.isFinite(+i.price))){
    /* Slim bootstrap item: catalog fetch failed. Retry once; never
       render undefined/NaN or a buy button before real data. */
    if(boot&&boot._catalog)delete boot._catalog.store;
    await ensureCatalog('store');
    i=(boot?.store||[]).find(x=>x.id===id&&x.kind==='frame'&&!x.hidden);
  }
  if(!i||i.name==null||!Number.isFinite(+i.price)){
    const missing=!i;
    try{history.replaceState(null,'',location.pathname);}catch(e){}
    clearTimeout(guestChatTimer);closeSheet();
    toast(missing?L('الإطار غير موجود','Frame not found','Marco no encontrado')
      :L('تعذّر تحميل الإطار، جرّب الرابط من جديد','Could not load the frame, try the link again','No se pudo cargar el marco'));
    renderAuth();return false;}
  clearTimers();syncGlobalNav();
  view.innerHTML=`<div class="guest-frame-landing">
    <div class="gfl-logo">R</div>
    <span class="guest-preview-chip">${icon('eye',14)} ${L('معاينة ضيف','Guest preview','Vista de invitado')}</span>
    <h2 dir="auto">${esc(i.name)}</h2>
    <p>${L('إطار أفتار من متجر Ruckus — سجّل عشان تشتريه وتجهّزه على صورتك.','An avatar frame from the Ruckus store — register to buy it and equip it on your avatar.','Un marco de avatar de la tienda Ruckus: regístrate para comprarlo y equiparlo.')}</p>
  </div>
  <div class="guest-chat-bar guest-frame-bar">
    <span class="gcb-text">${L('تتفرج كضيف — سجّل عشان تشتري الإطار','Watching as a guest — register to buy the frame','Mirando como invitado: regístrate para comprar el marco')}</span>
    <button class="gcb-btn" onclick="guestGoAuth('signup')">${L('إنشاء حساب','Create account','Crear cuenta')}</button>
  </div>`;
  window.scrollTo(0,0);
  const c=await loadStoreChunk();c.openFrameSheet(i.id);
  clearTimeout(guestChatTimer);
  guestChatTimer=setTimeout(()=>{if(!me&&location.hash==='#frame/'+i.id)openGuestRegisterSheet(i.name,'frame');},10000);
  return true;
}

async function checkPurchaseNotice(){
  if(!me)return;
  try{const d=await api('/api/wallet');const tx=(d.wallet.history||[]).find(t=>t.type==='gumroad');
    if(!tx)return;
    const seen=localStorage.getItem('ruckus-purchase-seen');
    if(seen===String(tx.id))return;
    localStorage.setItem('ruckus-purchase-seen',String(tx.id));
    if(Date.now()-tx.createdAt>864e5)return;
    const ov=document.createElement('div');
    ov.style.cssText='position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35);padding:24px';
    ov.innerHTML=`<div style="width:min(430px,100%);text-align:center;background:rgba(20,16,48,.42);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.55);border-radius:8px;padding:24px 20px;color:var(--fg,#fff);text-shadow:0 1px 8px rgba(0,0,0,.35);box-shadow:0 20px 60px rgba(0,0,0,.25)">
      <img decoding="async" src="${RIYAL_COIN}" style="width:64px;height:64px">
      <h3 style="margin:10px 0">${L('تم الشراء بنجاح 🎉','Purchase successful 🎉')}</h3>
      <p style="margin:0 0 20px">${L('انضافت '+tx.amount+' ريال لمحفظتك، بتلقاها هناك.','Added '+tx.amount+' coins to your wallet.')}</p>
      <div style="display:flex;gap:8px"><button class="btn gold" style="flex:1;border-radius:8px;padding:14px" id="purchaseGoWallet">${L('المحفظة','Wallet')}</button>
      <button style="flex:1;border-radius:8px;padding:14px;background:transparent;border:1px solid rgba(255,255,255,.45);color:inherit;font-weight:800" id="purchaseOk">${L('تمام','OK')}</button></div></div>`;
    document.body.appendChild(ov);
    ov.querySelector('#purchaseOk').onclick=()=>ov.remove();
    ov.querySelector('#purchaseGoWallet').onclick=()=>{ov.remove();openWallet();};
  }catch(e){}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(checkPurchaseNotice,600);});

/* Guest explore (owner request 2026-12-26, approved preview): a
   signed-out visitor opening the site link lands on Explore itself
   for two minutes with a small top bar «سجّل الآن — لتتمكن من
   الاستمرار بالتصفح» and a live countdown/progress line; when the
   two minutes end the sign-up screen takes over. The clock is kept
   in sessionStorage so refreshing does not restart it, while every
   fresh opening of the link (e.g. from Instagram) gets its own two
   minutes instead of landing straight on sign-up.
   Browsing/search/filtering Explore is free; opening a community
   or any other tab asks for an account. Deep-link guest previews
   (chat/community/frame) keep their own shorter timers and never
   start this clock. */
let guestExploreActive=false,guestExploreTick=null,guestExploreQuery='',guestExploreCat='',guestTab='discover';
const GUEST_EXPLORE_MS=120000;
function guestExploreRemaining(create=false){
  /* Per browsing session, not per device/day: opening the site link
     again (e.g. from Instagram's in-app browser) starts a fresh two
     minutes of guest Explore instead of landing straight on sign-up
     because an earlier visit used the window up. A refresh inside
     the same session keeps the countdown (sessionStorage survives
     it); the legacy device-wide key is cleared so already-expired
     visitors are not stuck on sign-up. */
  const now=Date.now();let start=0;
  try{localStorage.removeItem('ruckusGuestExploreAt');}catch(e){}
  try{start=+sessionStorage.getItem('ruckusGuestExploreAt')||0;}catch(e){}
  if(!start||start>now){
    if(!create)return GUEST_EXPLORE_MS;
    start=now;try{sessionStorage.setItem('ruckusGuestExploreAt',String(now));}catch(e){}
  }
  return Math.max(0,GUEST_EXPLORE_MS-(now-start));
}
function guestExploreFreshEntry(){
  /* Every fresh opening of the site link — from X, YouTube,
     Instagram, or anywhere — gets its own two minutes, even when
     the in-app browser restores the previous session (and its
     expired clock). A reload inside the same opening keeps the
     countdown, so refreshing cannot restart it. */
  try{
    const nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
    if(nav&&nav.type==='navigate')sessionStorage.removeItem('ruckusGuestExploreAt');
  }catch(e){}
}
function stopGuestExploreTimer(){if(guestExploreTick){clearInterval(guestExploreTick);guestExploreTick=null;}}
window.addEventListener('pageshow',e=>{
  if(!e.persisted||me||location.hash||/^\/c\//.test(location.pathname))return;
  try{sessionStorage.removeItem('ruckusGuestExploreAt');}catch(_){}
  guestExploreActive=true;
  renderGuestExplore().catch(()=>{});
});
function guestExploreExpire(){
  stopGuestExploreTimer();guestExploreActive=false;
  if(!me)renderAuth('signup');
}
function guestExploreTickRestart(){
  if(me||!guestExploreActive)return;
  stopGuestExploreTimer();syncGuestExploreBar();
  guestExploreTick=setInterval(syncGuestExploreBar,1000);
}
function guestExploreBarHtml(){
  return `<div class="guest-explore-bar"><div class="geb-main"><div class="geb-text">${L('وضع المعاينة — لتتمكن من الاستمرار بالتصفح','Preview mode — to keep browsing','Modo vista previa: para seguir explorando','Modo de prévia — para continuar navegando','Режим просмотра — чтобы продолжить')}<span class="geb-count" id="guestExploreCount"></span></div><button type="button" class="geb-btn" onclick="guestGoAuth('signup')">${L('سجّل الآن','Register now','Regístrate ahora','Cadastre-se agora','Зарегистрироваться')}</button></div><div class="geb-track"><i id="guestExploreProgress"></i></div></div>`;
}
function syncGuestExploreBar(){
  const left=guestExploreRemaining();
  const count=document.getElementById('guestExploreCount');
  const prog=document.getElementById('guestExploreProgress');
  if(left<=0){guestExploreExpire();return;}
  if(!count||!prog)return;
  const sec=Math.ceil(left/1000);
  count.textContent=L('باقي ','Left ','Quedan ','Restam ','Осталось ')+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
  prog.style.width=(left/GUEST_EXPLORE_MS*100)+'%';
  if(left<=0)guestExploreExpire();
}
function guestExploreFilter(q){guestExploreQuery=(q||'').trim().toLowerCase();renderGuestExploreGrid();}
function guestExplorePickCat(cat){guestExploreCat=cat||'';renderGuestExploreGrid();
  document.querySelectorAll('.guest-cat').forEach(b=>b.classList.toggle('on',(b.dataset.cat||'')===guestExploreCat));}
function guestExploreList(){
  const comms=((boot&&boot.communities)||[]).filter(c=>!c.archived);
  return comms.filter(c=>(!guestExploreCat||c.category===guestExploreCat)
    &&(!guestExploreQuery||String(c.name||'').toLowerCase().includes(guestExploreQuery)
      ||String(c.tagline||c.description||'').toLowerCase().includes(guestExploreQuery)));
}
function renderGuestExploreGrid(){
  const el=document.getElementById('guestExploreGrid');if(!el)return;
  const list=guestExploreList();
  el.innerHTML=list.length?list.map(c=>commCardHtml(c)).join('')
    :`<p class="explore-empty" style="grid-column:1/-1">${L('لا نتائج — جرّب كلمة ثانية','No results — try another word','Sin resultados: prueba otra palabra')}</p>`;
}

/* Guest wandering (owner 2026-12-26): every bottom-nav tab opens in
   preview — communities, public chats, games and store are browsable
   read-only; only joining/interacting/buying asks for an account. */
function guestSetTab(t){
  guestTab=['discover','communities','chats','games','store'].includes(t)?t:'discover';
  previewCommunityId=null;curComm=null;
  window.scrollTo(0,0);
  renderGuestExplore();
}
function guestPreviewPrompt(){
  if(me)return;
  openSheet(`<div role="alertdialog" aria-modal="true"><div class="preview-lock-ic">${icon('eye',34)}</div><div class="preview-lock-title">${L('أنت بوضع المعاينة','You are in preview mode','Estás en modo vista previa')}</div><p class="preview-lock-text">${L('تقدر تتجول وتشوف كل شي، بس الانضمام والتفاعل يحتاج حساب','You can browse everything, but joining and interacting need an account','Puedes explorar todo, pero unirte e interactuar requiere una cuenta')}</p><button type="button" class="preview-lock-join" onclick="guestGoAuth('signup')">${L('سجّل الآن','Register now','Regístrate ahora','Cadastre-se agora','Зарегистрироваться')}</button><button type="button" class="preview-lock-keep" onclick="closeSheet()">${L('كمّل المعاينة','Keep previewing','Seguir explorando')}</button></div>`);
}
function guestMembersSheet(cid){
  const members=(commData&&commData.community&&commData.community.id===cid)?(commData.members||[]):[];
  openSheet(`<div class="online-sheet"><h3>${icon('users',20)} ${L('الأعضاء','Members')} (${members.length})</h3>
   ${members.map(m=>`<div class="mrow">${avatar(m,44,'',{frame:true})}<span class="grow">${nameHtml(m,m.level)}</span></div>`).join('')||`<p class="muted">${L('لا أعضاء بعد','No members yet','Aún no hay miembros')}</p>`}
   <button class="btn block" style="margin-top:12px" onclick="closeSheet()">${L('رجوع','Back','Volver')}</button></div>`,'online-now-sheet',false);
}
async function guestTabBodyHtml(comms){
  if(guestTab==='communities'){
    return `<h2 class="sec">${icon('users',18)} ${L('كل المجتمعات','All communities','Todas las comunidades')}</h2>
    <div class="comm-grid" id="guestExploreGrid"></div>`;
  }
  if(guestTab==='chats'){
    const details=await Promise.all(comms.map(c=>api('/api/communities/'+c.id).catch(()=>null)));
    const cards=[];
    details.forEach((d,i)=>{if(!d)return;const c=d.community||comms[i];
      (d.rooms||[]).filter(r=>!r.archived).forEach(r=>cards.push(
        `<div class="room-card" onclick="openGuestChatPreview(${c.id},${r.id},{browsing:true,backTab:'chats'})">
          <div class="room-cover" style="${r.cover||r.banner?`background-image:linear-gradient(180deg,#00000033,transparent 45%,#00000066),url(${esc(r.cover||r.banner)});background-size:cover;background-position:center`:`background:linear-gradient(150deg,#7c3aed,#241a52)`}"></div>
          <div style="padding:8px 10px"><b dir="auto" style="font-size:calc(12.5px*var(--fs,1));display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.name)}</b>
          <div class="room-card-meta"><span dir="auto">${esc(commDisplayName(c))}</span>
          <span class="rc-members">${icon('users',13)} ${r.participantsCount||0}</span></div></div>
          <button type="button" class="room-join-chat" onclick="event.stopPropagation();openGuestChatPreview(${c.id},${r.id},{browsing:true,backTab:'chats'})">${icon('eye',15)} ${L('معاينة الدردشة','Preview chat','Ver chat')}</button>
        </div>`));});
    return `<h2 class="sec">${icon('chat',18)} ${L('غرف الدردشة العامة','Public chatrooms','Salas públicas')}</h2>
    ${cards.length?`<div class="grid2">${cards.join('')}</div>`:`<div class="card muted">${L('لا دردشات عامة بعد','No public chats yet','Aún no hay chats públicos')}</div>`}`;
  }
  if(guestTab==='games'){
    const games=[['xo','إكس أو','Tic-tac-toe','Tres en raya'],['memory','الذاكرة','Memory','Memoria'],
      ['dice','النرد','Dice','Dados'],['connect','أربع في صف','Connect Four','Cuatro en línea'],
      ['checkers','الداما','Checkers','Damas'],['crazy','ثمانية مجنونة','Crazy Eights','Ocho loco'],
      ['rps','حجر ورقة مقص','Rock Paper Scissors','Piedra, papel o tijera'],['chess','شطرنج','Chess','Ajedrez']];
    return `<h2 class="sec">${icon('gamepad',18)} ${L('الألعاب','Games','Juegos')}</h2>
    <p class="muted" style="padding:0 12px;line-height:1.8">${L('شوف الألعاب كلها — اللعب مع الأعضاء بعد التسجيل','Browse every game — play with members after registering','Explora los juegos: juega con miembros tras registrarte')}</p>
    <div class="game-grid" style="margin-top:10px">${games.map(g=>`
      <div class="game-card" style="padding:0;overflow:hidden;cursor:pointer" onclick="guestPreviewPrompt()">
      <img loading="lazy" decoding="async" src="/game-${g[0]}.jpg?v=3" style="width:100%;height:110px;object-fit:cover;display:block" alt="">
      <div style="padding:10px"><b>${esc(gameDisplayName(g[0],g[1]))}</b><div class="muted">${L('معاينة','Preview','Vista previa')}</div></div></div>`).join('')}</div>`;
  }
  if(guestTab==='store'){
    /* Same store as signed-in members (owner 2026-12-28): real header,
       category tabs and cards from the store chunk, embedded under the
       guest countdown bar. Buying/wheel/wallet ask for an account. */
    await ensureCatalog('store');
    try{return await renderStore(null,true);}
    catch(e){return `<div class="store-empty">${L('تعذّر تحميل المتجر.','Could not load the store.','No se pudo cargar la tienda.')}</div>`;}
  }
  return null;
}

/* Explore banner rotation (owner 2026-12-26): only communities with an
   approved, currently-displayed «عزز مجتمعك» banner, plus the official
   Arabic community. A community that never applied gets no banner slide,
   even if it has a banner image set directly. */
function exploreBannerComms(list){
  return (list||[]).filter(c=>c&&!c.archived&&c.banner&&(/^ruckus-(ar|en|es|pt|ru)$/.test(c.slug||'')||+c.bannerPromoUntil>Date.now()));
}
async function renderGuestExplore(refresh=false){
  if(window.__RUCKUS_NATIVE__){guestExploreActive=false;return renderAuth('login');}
  if(me)return render();
  guestExploreActive=true;
  if(refresh||!boot){try{await refreshBoot();}catch(e){}}
  if(me)return render();
  if(guestExploreRemaining(true)<=0){guestExploreExpire();return;}
  clearTimers();syncGlobalNav();
  const comms=((boot&&boot.communities)||[]).filter(c=>!c.archived);
  const activityScore=c=>(c.activity||0)*10+(c.uniqueActive7||0)*3+(c.recentPosts7||0)*2+(c.recentMessages7||0)+(c.recentCheckins7||0)*2+(c.online||0)*2+(c.members||0)*0.1;
  const mostActive=comms.slice().sort((a,b)=>activityScore(b)-activityScore(a)).slice(0,12);
  const bannerComms=exploreBannerComms(comms);
  bannerComms.forEach(x=>{const im=new Image();im.fetchPriority='high';im.src=x.banner;});
  if(bannerIdx>=bannerComms.length)bannerIdx=0;
  const c=bannerComms[bannerIdx];
  const cats=[...new Set(comms.map(x=>x.category).filter(Boolean))];
  const exploreRow=(title,iconName,list,emptyText)=>`
   <h2 class="explore-sec">${icon(iconName,19)} ${title}</h2>
   ${list.length?`<div class="explore-row">${list.map(x=>`<div class="feat-wrap">${commCardHtml(x)}</div>`).join('')}</div>`
     :`<p class="explore-empty">${emptyText}</p>`}`;
  const tabBody=guestTab==='discover'?null:await guestTabBodyHtml(comms);
  if(me)return render();
  const navItem=(tabName,iconName,label)=>`<button type="button" class="${guestTab===tabName?'on':''}" onclick="guestSetTab('${tabName}')"><span class="ic">${plainIcon(iconName,26)}</span>${label}</button>`;
  view.innerHTML=`
  <div class="guest-explore" style="background:radial-gradient(circle at 88% 30%,#7c5cff26 0 70px,transparent 71px),radial-gradient(circle at 6% 62%,#7c5cff20 0 90px,transparent 91px),radial-gradient(circle at 92% 86%,#2ea6ff1c 0 60px,transparent 61px);min-height:100vh;padding-bottom:76px">
   <div class="guest-explore-bar">
     <div class="geb-main">
       <div class="geb-text">${L('لتتمكن من الاستمرار بالتصفح','To keep browsing','Para seguir explorando','Para continuar navegando','Чтобы продолжить просмотр')}<span class="geb-count" id="guestExploreCount"></span></div>
       <button type="button" class="geb-btn" onclick="guestGoAuth('signup')">${L('سجّل الآن','Register now','Regístrate ahora','Cadastre-se agora','Зарегистрироваться')}</button>
     </div>
     <div class="geb-track"><i id="guestExploreProgress"></i></div>
   </div>
   ${guestTab==='store'?'':`<h1 class="rk-home-brand" style="text-align:center;font-size:calc(17px*var(--fs,1));padding:14px 0 9px"><span class="rk-wordmark" dir="ltr"><span class="ruckus-brand-img" aria-hidden="true"></span><span class="rk-wordmark-rest" aria-hidden="true">uckus</span><span class="rk-wordmark-legacy">Saudimino</span></span></h1>
   <div class="gc-top" style="padding-top:2px">
     <div class="uni-search"><span class="guest-explore-search">${icon('search',20)}<input id="guestExploreSearch" type="search" value="${esc(guestExploreQuery)}" placeholder="${t('searchPh')}" aria-label="${t('searchPh')}" oninput="guestExploreFilter(this.value)"></span>${languageSwitcherHtml()}</div>
   </div>`}
   ${guestTab!=='store'&&cats.length?`<div class="guest-cat-row"><button type="button" class="guest-cat${guestExploreCat?'':' on'}" data-cat="" onclick="guestExplorePickCat('')">${L('الكل','All','Todo')}</button>${cats.map(cat=>`<button type="button" class="guest-cat${guestExploreCat===cat?' on':''}" data-cat="${esc(cat)}" onclick="guestExplorePickCat(this.dataset.cat)">${esc(lang==='ar'?({'Interest Community':'مجتمع اهتمامات','Official':'رسمي','Gaming':'ألعاب','Anime':'أنمي','General':'عام'}[cat]||cat):cat)}</button>`).join('')}</div>`:''}
   ${tabBody!==null?tabBody:`${exploreRow(L('أكثر المنتديات تفاعلًا','Most active communities','Comunidades más activas'),'flame',mostActive,L('لا مجتمعات بعد','No communities yet','Aún no hay comunidades'))}
   ${c?`<div id="homeBanner" role="button" aria-label="${esc(commDisplayName(c))}" style="margin:12px;border-radius:8px;overflow:hidden;position:relative;aspect-ratio:16/7.7;cursor:pointer;transition:opacity .28s ease" onclick="openCommunity(${c.id},null,false,'zoom')">
     ${bannerScene(c,{explore:true})}</div>
   <div id="homeBannerDots" style="display:flex;gap:5px;justify-content:center;margin-top:-4px">
     ${bannerComms.map((x,i)=>`<span data-i="${i}" onclick="showHomeBanner(${i},true,${i}>bannerIdx?1:${i}<bannerIdx?-1:0)" style="width:${i===bannerIdx?18:7}px;height:7px;border-radius:8px;background:${i===bannerIdx?'#2ea6ff':'#ffffff33'};cursor:pointer;transition:width .3s ease,background-color .3s ease"></span>`).join('')}
   </div>`:''}
   <h2 class="sec">${icon('star',18)} ${L('مجتمعات مميزة','Featured communities','Comunidades destacadas')}</h2>
   <div class="hscroll">${(boot.featuredCommunities||[]).map(f=>typeof f==='object'?f:(boot.communities||[]).find(x=>x.id===f)).filter(x=>x&&!mostActive.some(m=>m.id===x.id)).map(x=>`<div class="feat-wrap">${commCardHtml(x)}</div>`).join('')||`<p class="muted">${L('لا مجتمعات مميزة بعد','No featured communities yet','Aún no hay comunidades destacadas')}</p>`}</div>
   <h2 class="sec">${icon('compass',18)} ${L('كل المجتمعات','All communities','Todas las comunidades')}</h2>
   <div class="comm-grid" id="guestExploreGrid"></div>
   ${section!=='ar'?'':'<div class="explore-dua" data-no-i18n dir="rtl" lang="ar">اللهم اجعل هذا بلدًا آمنًا</div>'}`}
  </div>
  <nav class="guest-explore-nav" aria-label="${L('التنقل','Navigation','Navegación')}">
    ${navItem('discover','compass',t('discover'))}${navItem('communities','users',t('communities'))}${navItem('chats','chat',t('chats'))}${navItem('games','gamepad',t('games'))}${navItem('store','store',t('store'))}
  </nav>`;
  renderGuestExploreGrid();
  /* Guest preview browsing: opening a public community is free
     (preview mode inside); joining/interacting asks for an account. */
  bindHomeBannerSwipe();
  if(guestTab==='discover'&&bannerComms.length>1)bannerTimer=every(4500,()=>{if(guestExploreActive&&!me&&!document.hidden&&!bannerDragging)showHomeBanner(bannerIdx+1);});
  stopGuestExploreTimer();
  syncGuestExploreBar();
  guestExploreTick=setInterval(syncGuestExploreBar,1000);
}


async function bootApp(){
  resetPageShift();
  /* First paint in the real language: wait (bounded) for the es/pt/ru
     dictionary instead of rendering English and re-rendering when it
     lands. The splash covers this; a slow dictionary never blocks
     entry for more than ~1.8s. */
  if(['es','pt','ru'].includes(lang))
    await Promise.race([ensureLangDict(lang),
      new Promise(r=>setTimeout(r,1800))]).catch(()=>{});
  if(!profileSetupReturn&&(/\/(c)\//.test(location.pathname)||/^#(post|chat|member|community|frame|user)\//.test(location.hash||'')))profileSetupReturn=location.pathname+(location.hash||'');
  startSitePoll();
  try{await refreshBoot(emailVerifyPromptPending);}
  catch(e){
    if(e.data&&e.data.maintenance){
      try{me=(await api('/api/me')).user;}catch(_){me=null;}
      applySiteStatus(e.data.site);renderAuth();hideAppUpdateVeil();return;
    }
    throw e;
  }
  syncAppSettingsFromMe();
  if(me){
    if(me.section&&['ar','en','es','pt','ru'].includes(me.section)&&me.section!==section){
      section=me.section;try{localStorage.setItem('saudimino-section',section);}catch(e){}
    }
    if(langChosenOnAuth){
      /* Language picked on the auth screen wins for the app language
         only; the account's section above stays as it was. */
      langChosenOnAuth=false;
      if(me.language!==lang)await setLanguage(lang,{rerender:false});
    }else if(me.language&&['ar','en','es','pt','ru'].includes(me.language)&&me.language!==lang){
      lang=me.language;try{localStorage.setItem('saudimino-lang',lang);}catch(e){}
    }
    applyLanguageDirection();applyI18n(document.body);syncLanguageSwitchers();
    if(['es','pt','ru'].includes(lang))
      await Promise.race([ensureLangDict(lang),
        new Promise(r=>setTimeout(r,1800))]).catch(()=>{});
  }
  if(me)startHeartbeat();else stopHeartbeat();
  syncEmailVerifyBanner();
  if(emailVerifyPromptPending){emailVerifyPromptPending=false;
    if(me&&me.emailVerified===false)setTimeout(()=>openEmailVerifySheet(),450);}
  if(profileSetupNeeded())setTimeout(maybeShowProfileSetup,80);
  if(me&&me.welcomeGiftPending)setTimeout(maybeShowWelcomeGift,450);setTimeout(checkPurchaseNotice,3500);
  if(me&&me.interestsPending)setTimeout(maybeShowNewStart,600);
  if(me&&me.assistantPending)setTimeout(maybeShowAssistant,650);
  if(me)setTimeout(maybeShowInstallPrompt,6000);
  if(me){pushPromptTries=0;setTimeout(maybeShowPushPrompt,1000);
    /* Saved-session entry never re-registered the Push subscription:
       an enabled device whose server-side subscription was lost,
       pruned, or bound to another account stayed silent forever.
       Repair/re-register on every entry (no-op when permission was
       never granted or Push was explicitly turned off here). */
    ensurePushSubscription({createIfMissing:true}).catch(()=>{});}
  bindDeepLinkHashChange();
  if(me){
    /* A tapped push notification wins over the update refresh-restore:
       land on its chat/post right after the splash, every time. */
    const pendingPush=takePendingPush();
    if(pendingPush){
      try{sessionStorage.removeItem('saudimino-refresh-restore');}catch(e){}
      await openPushTarget(pendingPush.link,pendingPush.cid);
      hideAppUpdateVeil();
      return;
    }
  }
  if(me){
    try{
      const saved=JSON.parse(sessionStorage.getItem('saudimino-refresh-restore')||'null');
      sessionStorage.removeItem('saudimino-refresh-restore');
      if(saved&&Date.now()-(saved.at||0)<120000&&(saved.cid||saved.globalTab||saved.hash)){
        /* Rebuild the back stack saved before the reload (descriptors
           only); without it back buttons had nowhere to go. Older saves
           carry just the top screen: seed a home entry beneath it. */
        if(Array.isArray(saved.nav)&&saved.nav.length)
          navStack=saved.nav.filter(d=>d&&d.type).map(desc=>({desc,html:'',scrollY:0}));
        else if(saved.desc&&saved.desc.type&&saved.desc.type!=='tab')
          navStack=[...(saved.desc.cid?[{desc:{type:'tab',tab:'communities'},html:'',scrollY:0},
            {desc:{type:'community',cid:saved.desc.cid,tab:saved.tab||'trend'},html:'',scrollY:0}]
            :[{desc:{type:'tab',tab:saved.globalTab||'discover'},html:'',scrollY:0}]),
            {desc:saved.desc,html:'',scrollY:0}];
        if(saved.desc&&saved.desc.type&&saved.desc.type!=='tab'){try{await restoreNavEntry({desc:saved.desc,scrollY:saved.y||0});hideAppUpdateVeil();return;}catch(e){}}
        if(saved.hash&&/^#(post|chat|member|community|profile)\//.test(saved.hash)){try{location.hash=saved.hash;if(await openDeepLinkFromHash()){if(saved.y)window.scrollTo(0,saved.y);hideAppUpdateVeil();return;}}catch(e){}}
        if(saved.cid){
          await openCommunity(+saved.cid,saved.tab||'trend',true);
        }else{
          if(['discover','communities','chats','games','store'].includes(saved.globalTab))tab=saved.globalTab;
          await render();
        }
        if(saved.y)window.scrollTo(0,saved.y);
        hideAppUpdateVeil();
        return;
      }
    }catch(e){}
  }
  if(me&&/^#(post|chat|member)\//.test(location.hash||'')){
    try{if(await openDeepLinkFromHash()){hideAppUpdateVeil();return;}}catch(e){}
  }
  if(me){try{if(await openDeepLinkFromHash()){hideAppUpdateVeil();return;}}catch(e){}}
  if(!me){
    const guestChat=(location.hash||'').match(/^#chat\/(\d+)\/(\d+)$/);
    if(guestChat){
      try{if(await openGuestChatPreview(+guestChat[1],+guestChat[2])){hideAppUpdateVeil();return;}}catch(e){}
    }
    const guestFrame=(location.hash||'').match(/^#frame\/([A-Za-z0-9_-]+)$/);
    if(guestFrame){
      try{if(await openGuestFramePreview(guestFrame[1])){hideAppUpdateVeil();return;}}catch(e){}
    }
    const guestComm=guestCommunityLink();
    if(guestComm){
      try{if(await openGuestCommunityPreview(guestComm)){hideAppUpdateVeil();return;}}catch(e){}
    }
    /* Site link with no deep link: two minutes of guest Explore,
       then the sign-up screen (owner request 2026-12-26). */
    guestExploreFreshEntry();
    if(guestExploreRemaining()>0){await renderGuestExplore();hideAppUpdateVeil();return;}
    renderAuth('signup');hideAppUpdateVeil();return;
  }
  render();
  hideAppUpdateVeil();
}
function achievementBadgeLabel(b){
  const label=typeof b==='string'?b:(b&&b.label)||'';
  let m;
  if(m=label.match(/^Level (\d+)$/))return L('المستوى '+m[1],'Level '+m[1],'Nivel '+m[1],'Nível '+m[1],'Уровень '+m[1]);
  if(m=label.match(/^(\d+) posts$/))return L(m[1]+' منشور',m[1]+' posts',m[1]+' publicaciones',m[1]+' publicações',m[1]+' публикаций');
  if(m=label.match(/^(\d+) followers$/))return L(m[1]+' متابِع',m[1]+' followers',m[1]+' seguidores',m[1]+' seguidores',m[1]+' подписчиков');
  if(m=label.match(/^(\d+)-day streak$/))return L('سلسلة '+m[1]+' أيام',m[1]+'-day streak','Racha de '+m[1]+' días','Sequência de '+m[1]+' dias','Серия '+m[1]+' дн.');
  if(m=label.match(/^(\d+) year\(s\) here$/))return L(+m[1]===1?'سنة هنا':m[1]+' سنوات هنا',m[1]+(+m[1]===1?' year here':' years here'),m[1]+(+m[1]===1?' año aquí':' años aquí'));
  return label;
}
function repRuleText(r){
  const en={checkin:['Daily check-in','Once a day in each community'],activity:['Real activity','Part of Activity popularity'],post:['Post','Part of Activity popularity'],comment:['Comment','Part of Activity popularity'],like:['Like received','Part of Activity popularity'],poll:['Poll vote','Part of Activity popularity'],quiz:['Quiz','Part of Activity popularity'],chat:['Chat messages','Part of Activity popularity'],live:['Watch room / Live','1 per minute, +1% per extra person, cap 100/day'],wiki:['Accepted wiki','25 per accepted catalog entry, cap 100/day']};
  const es={checkin:['Registro diario','Una vez al día en cada comunidad'],activity:['Actividad real','Parte de la popularidad por actividad'],post:['Publicación','Parte de la popularidad por actividad'],comment:['Comentario','Parte de la popularidad por actividad'],like:['Me gusta recibido','Parte de la popularidad por actividad'],poll:['Voto en encuesta','Parte de la popularidad por actividad'],quiz:['Cuestionario','Parte de la popularidad por actividad'],chat:['Mensajes de chat','Parte de la popularidad por actividad'],live:['Sala de visualización / En vivo','1 por minuto, +1% por persona extra, máx. 100/día'],wiki:['Wiki aceptado','25 por entrada aceptada, máx. 100/día']};
  const pt={checkin:['Registro diário','Uma vez por dia em cada comunidade'],activity:['Atividade real','Parte da popularidade de atividade'],post:['Publicação','Parte da popularidade de atividade'],comment:['Comentário','Parte da popularidade de atividade'],like:['Curtida recebida','Parte da popularidade de atividade'],poll:['Voto em enquete','Parte da popularidade de atividade'],quiz:['Questionário','Parte da popularidade de atividade'],chat:['Mensagens de chat','Parte da popularidade de atividade'],live:['Sala de exibição / Ao vivo','1 por minuto, +1% por pessoa extra, máx. 100/dia'],wiki:['Wiki aceito','25 por verbete aceito, máx. 100/dia']};
  const ru={checkin:['Ежедневная отметка','Раз в день в каждом сообществе'],activity:['Настоящая активность','Часть популярности за активность'],post:['Публикация','Часть популярности за активность'],comment:['Комментарий','Часть популярности за активность'],like:['Полученный лайк','Часть популярности за активность'],poll:['Голос в опросе','Часть популярности за активность'],quiz:['Викторина','Часть популярности за активность'],chat:['Сообщения чата','Часть популярности за активность'],live:['Комната просмотра / Эфир','1 в минуту, +1% за каждого лишнего, макс. 100/день'],wiki:['Принятая вики','25 за принятую статью, макс. 100/день']};
  if(lang==='ar')return[r.label,r.note];
  return (lang==='es'?es:lang==='pt'?pt:lang==='ru'?ru:en)[r.key]||[r.label,r.note];
}
function repRulesHtml(rules,dailyCap){
  const cap=dailyCap||boot?.repDailyCap||400;
  const list=rules||boot?.repRules||[];
  const shared=list.filter(r=>r.shared),rest=list.filter(r=>!r.shared);
  const capsSum=rest.reduce((sum,r)=>sum+(+r.dailyCap||0),0)+(shared.length?+shared[0].dailyCap||0:0);
  const sharedRow=shared.length?`<div class="row" style="padding:7px 0;border-bottom:1px solid #ffffff12">
    <span class="grow"><b>${L('شعبية النشاط','Activity popularity')}</b><br><span class="muted">${shared.map(r=>esc(repRuleText(r)[0])+' +'+r.points).join(lang==='ar'?'، ':', ')} — ${L('كلها بسقف واحد مشترك، أي فعل منها يكسب حتى يمتلئ فيعوّض الثاني','all under one shared cap; any of them earns until it fills')}</span></span>
    <span class="muted">${L('سقف مشترك','shared cap')} ${shared[0].dailyCap}</span></div>`:'';
  return `<div class="card" style="margin:12px 0"><b>${L('كيف تُحسب الشعبية؟','How popularity works','Cómo funciona la popularidad')}</b>
  <p class="muted" style="line-height:1.9;margin-top:7px">${L('الشعبية هي سمعتك داخل كل مجتمع، وترفع مستواك وترتيبك. شعبية النشاط بسقف واحد 190 يوميًا، وكل 10 دقائق نشاط حقيقي بنقطة.','Popularity is your reputation in each community; it raises your level and rank. Activity popularity is capped at 190/day, with 1 point per 10 active minutes.','La popularidad es tu reputación en cada comunidad; sube tu nivel y tu rango. La actividad tiene un máximo de 190/día, con 1 punto cada 10 minutos.')}</p>
  <div class="row" style="padding:9px 11px;margin:4px 0 8px;border:1px solid #22c55e55;border-radius:8px;background:#22c55e14"><span class="grow"><b>${L('الحد اليومي الإجمالي للشعبية','Total daily popularity cap','Límite diario total de popularidad','Limite diário total de popularidade','Общий дневной лимит популярности')}</b></span><span class="chip">${cap} ${L('سمعة','REP','REP','REP','REP')}</span><span class="muted">${L('مجموع الأسقف','caps sum','suma de límites','soma dos limites','сумма лимитов')} ${capsSum}</span></div>
  ${sharedRow}
  ${rest.map(r=>`<div class="row" style="padding:7px 0;border-bottom:1px solid #ffffff12">
    <span class="grow"><b>${esc(repRuleText(r)[0])}</b><br><span class="muted">${esc(repRuleText(r)[1])}</span></span>
    <span class="chip">+${r.points} ${L('سمعة','REP','REP','REP','REP')}</span><span class="muted">${L('حد يومي','daily cap','límite diario','limite diário','дневной лимит')} ${r.dailyCap}</span></div>`).join('')}
  </div>`;
}
async function openRepRules(){await ensureCatalog('rep');openSheet(`<h3>${L('التفاعل والدقائق والسمعة','Activity, minutes and reputation','Actividad, minutos y reputación','Atividade, minutos e reputação','Активность, минуты и репутация')}</h3>${repRulesHtml()}
  <div class="card" style="margin:0"><b>${L('نشاط المجتمع وتفاعل المنشور','Community activity and post engagement','Actividad de la comunidad e interacción','Atividade da comunidade e interação','Активность сообщества и вовлечённость')}</b>
  <p class="muted" style="line-height:1.9;margin-top:7px">${L('المجتمع ما له شعبية؛ له نشاط. ترتيب المجتمعات المميزة والبانر المتبدل يعتمد على النشاط الحديث المتنوع والأعضاء والبوست المحدود، ويتناوب البانر بين المجتمعات كلها. «المميز عالميًا» يرتب المنشورات بالتفاعل والحداثة. أما الشعبية فهي سمعة العضو.','A community has activity, not popularity. Featured-community ranking and the rotating banner depend on recent varied activity, members and limited boosts, and the banner rotates across all communities. Global Featured ranks posts by engagement and recency. Popularity is the member reputation (REP).','Una comunidad tiene actividad, no popularidad. La clasificación de comunidades destacadas y el banner rotativo dependen de la actividad reciente variada, los miembros y los impulsos limitados, y el banner rota entre todas las comunidades. Destacado global ordena las publicaciones por interacción y recencia. La popularidad es la reputación del miembro (REP).','Uma comunidade tem atividade, não popularidade. O ranking de comunidades em destaque e o banner rotativo dependem da atividade recente variada, dos membros e dos impulsos limitados, e o banner gira entre todas as comunidades. Destaque global ordena as publicações por interação e recência. Popularidade é a reputação do membro (REP).','У сообщества есть активность, а не популярность. Рейтинг избранных сообществ и сменяющийся баннер зависят от недавней разнообразной активности, участников и ограниченных бустов, а баннер чередуется между всеми сообществами. Глобальное избранное сортирует публикации по вовлечённости и свежести. Популярность — это репутация участника (REP).')}</p></div>
  <button class="btn block" style="margin-top:12px" onclick="closeSheet()">${L('إغلاق','Close','Cerrar','Fechar','Закрыть')}</button>`);}
const tabScrollY={};
function setTab(t,force=false,opts={}){
  if(!force&&guardGlobalNavigation())return;
  if(tab&&tab!==t)tabScrollY[tab]=window.scrollY;
  if(opts.reset){resetNavToTab(t);if(navCanBack())armBackGuard();else disarmBackGuard();}tab=t;if(!isCommunityLocked()){curComm=null;previewCommunityId=null;}clearTimers();
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
  const v=document.getElementById('view');
  if(v){v.classList.remove('view-enter');void v.offsetWidth;v.classList.add('view-enter');}
  const y=tabScrollY[t]||0;
  Promise.resolve(render()).then(()=>pageScrollTo(y));
}
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{
  if(b.dataset.tab==='developer'){if(guardGlobalNavigation())return;openDeveloperSettings();return;}
  setTab(b.dataset.tab,false,{reset:true});
});
/* A stuck horizontal scroll or a leftover swipe-back transform must
   never carry into the next screen (it left Explore/My Chats shifted
   right and clipped after login). Vertical position is preserved;
   an active edge gesture owns the transform, so leave it alone. */
function resetPageShift(){
  try{
    if(!edgeGesture){const app=$('#app');if(app&&(app.style.transform||app.style.transition)){app.style.transform='';app.style.transition='';}}
    if(window.scrollX)window.scrollTo({left:0,top:window.scrollY,behavior:'instant'});
  }catch(e){try{window.scrollTo(0,window.scrollY);}catch(_){}}
}
let pageScrollSeq=0,pageScrollCancel=null;
function pageScrollTo(y){
  const seq=++pageScrollSeq,target=Math.max(0,+y||0);
  if(pageScrollCancel)pageScrollCancel();
  const jump=()=>{if(seq!==pageScrollSeq)return;
    try{window.scrollTo({left:0,top:target,behavior:'instant'});}
    catch(e){window.scrollTo(0,target);}
    if(document.scrollingElement)document.scrollingElement.scrollTop=target;};
  /* Hold the target while late layout/images settle (posts were opening
     parked at the bottom on iOS). Any real user scroll, or a newer
     pageScrollTo (back restore), cancels the hold immediately. */
  const cancel=()=>{if(seq===pageScrollSeq)pageScrollSeq++;
    removeEventListener('touchstart',cancel,true);removeEventListener('wheel',cancel,true);};
  pageScrollCancel=cancel;
  addEventListener('touchstart',cancel,{capture:true,passive:true});
  addEventListener('wheel',cancel,{capture:true,passive:true});
  jump();
  requestAnimationFrame(jump);
  [60,250,600,1000].forEach(ms=>setTimeout(jump,ms));
}
function render(){
  clearTimers();closeDrawer();syncGlobalNav();resetPageShift();
  if(!me)return guestExploreActive?renderGuestExplore():renderAuth();
  if(isCommunityLocked()){resetNavToCommunityHome(lockedCommunityId,commTab||'trend');return openCommunity(lockedCommunityId,commTab||'trend',true);}
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
  return ({discover:renderDiscover,communities:renderCommunities,chats:renderChats,games:renderGames,store:renderStore}[tab]||renderDiscover)();
}
/* ===== Sign in with Google (Google Identity Services) =====
   Official GIS button; the credential (ID token) is verified fully on the
   server. Client ID comes from /api/auth/config so GOOGLE_CLIENT_ID can
   override it without editing the page. No Client secret anywhere. */
let googleClientId='',googleScriptPromise=null,googleInitializedFor='';
let authConfigPromise=null;
function loadAuthConfig(force){
  if(force)authConfigPromise=null;
  if(!authConfigPromise)authConfigPromise=api('/api/auth/config')
    .catch(e=>{authConfigPromise=null;throw e;});
  return authConfigPromise;
}
/* Cloudflare Turnstile on email signup only. The site key comes from
   /api/auth/config and is empty when the server has no keys, in
   which case no widget loads and signup is unchanged. The token is
   single-use: it is cleared/reset after every failed attempt. */
let turnstileSiteKey='',turnstileScriptPromise=null,turnstileWidgetId=null,turnstileToken='',turnstileRetries=0;
const isNativeApp=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
function loadTurnstileScript(){
  if(window.turnstile)return Promise.resolve();
  if(turnstileScriptPromise)return turnstileScriptPromise;
  turnstileScriptPromise=new Promise((resolve,reject)=>{
    const sc=document.createElement('script');
    sc.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    sc.async=true;sc.defer=true;
    sc.onload=()=>resolve();
    sc.onerror=()=>{turnstileScriptPromise=null;sc.remove();reject(new Error('turnstile-load'));};
    document.head.appendChild(sc);
  });
  return turnstileScriptPromise;
}
function resetTurnstile(){
  turnstileToken='';
  try{if(window.turnstile&&turnstileWidgetId!==null)turnstile.reset(turnstileWidgetId);}catch(e){}
}
async function waitTurnstileToken(ms){
  const end=Date.now()+ms;
  while(!turnstileToken&&Date.now()<end)await new Promise(r=>setTimeout(r,250));
  return turnstileToken;
}
async function syncTurnstileWidget(show){
  const wrap=$('#turnstileWrap');if(!wrap)return;
  if(!show){wrap.classList.add('hidden');return;}
  if(isNativeApp()){wrap.classList.add('hidden');turnstileSiteKey='';return;}
  try{
    const cfg=await loadAuthConfig(true);
      turnstileSiteKey=cfg.turnstileSiteKey||'';
    if(!turnstileSiteKey){wrap.classList.add('hidden');return;}
    wrap.classList.remove('hidden');
    await loadTurnstileScript();
    const host=$('#turnstileWrap');
    if(!host||host.classList.contains('hidden'))return;
    if(turnstileWidgetId===null){
      host.innerHTML='';
      turnstileWidgetId=turnstile.render(host,{
        sitekey:turnstileSiteKey,action:'signup',theme:'auto',language:lang,size:'flexible',
        callback:token=>{turnstileToken=token||'';turnstileRetries=0;const e=$('#err');if(e)e.textContent='';},
        'expired-callback':()=>{turnstileToken='';resetTurnstile();},
        'timeout-callback':()=>{turnstileToken='';resetTurnstile();},
        'error-callback':()=>{turnstileToken='';
          if(turnstileRetries<3){turnstileRetries++;
            try{turnstile.remove(turnstileWidgetId);}catch(e){}
            turnstileWidgetId=null;setTimeout(()=>syncTurnstileWidget(true),1200*turnstileRetries);return;}
          const e=$('#err');
          if(e)e.textContent=L('تعذر تحميل التحقق الأمني — تأكد من اتصالك واضغط إنشاء حساب مرة ثانية','Could not load the security check — check your connection and tap sign up again');}
      });
    }
  }catch(e){
    /* Never hide a failed widget silently: signup would stay blocked
       with no visible reason. Show the error; tapping sign up retries. */
    turnstileWidgetId=null;
    const host=$('#turnstileWrap');
    if(host&&turnstileSiteKey){host.classList.remove('hidden');
      host.innerHTML='<p class="muted" style="text-align:center">'+L('تعذر تحميل التحقق الأمني — تأكد من اتصالك واضغط إنشاء حساب مرة ثانية','Could not load the security check — check your connection and tap sign up again')+'</p>';}
    else if(host)host.classList.add('hidden');
  }
}
const googleLogoSvg='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';
function loadGoogleScript(){
  if(window.google&&google.accounts&&google.accounts.id)return Promise.resolve();
  if(googleScriptPromise)return googleScriptPromise;
  googleScriptPromise=new Promise((resolve,reject)=>{
    const sc=document.createElement('script');
    sc.src='https://accounts.google.com/gsi/client';sc.async=true;sc.defer=true;
    sc.onload=()=>resolve();
    sc.onerror=()=>{googleScriptPromise=null;sc.remove();reject(new Error('gis-load'));};
    document.head.appendChild(sc);
  });
  return googleScriptPromise;
}
async function onGoogleCredential(resp){
  const errEl=$('#err');
  try{
    if(!resp||!resp.credential)throw new Error(L('ما وصلنا تأكيد من Google — جرّب مرة ثانية','No confirmation arrived from Google — try again'));
    const d=await post('/api/auth/google',{credential:resp.credential,language:lang,languageChosen:langChosenOnAuth});
    addingAccount=false;resetAccountClientState();me=d.user;emailVerifyPromptPending=true;await bootApp();ensurePushSubscription().catch(()=>{});
  }catch(e){if(errEl)errEl.textContent=serverErrorText(e.message);else toast(e.message);}
}
let googleRenderSeq=0;
async function renderGoogleButton(){
  const seq=++googleRenderSeq;
  const wrap=$('#googleBtn');if(!wrap)return;
  wrap.dir=lang==='ar'?'rtl':'ltr';
  wrap.innerHTML=`<button type="button" class="google-fallback" id="googleFallback">${googleLogoSvg}<span>${t('google')}</span></button>`;
  const fb=$('#googleFallback');
  if(fb)fb.onclick=()=>renderGoogleButton(true);
  try{
    if(!googleClientId){
      const cfg=await loadAuthConfig();
      googleClientId=cfg.googleClientId||'';
    }
    if(!googleClientId)throw new Error('no-client-id');
    await loadGoogleScript();
    if(seq!==googleRenderSeq)return; // a newer language render superseded this one
    if(!document.querySelector('#googleBtn'))return; // left auth screen meanwhile
    if(googleInitializedFor!==googleClientId){
      google.accounts.id.initialize({client_id:googleClientId,callback:onGoogleCredential,
        auto_select:false,cancel_on_tap_outside:true});
      googleInitializedFor=googleClientId;
    }
    const host=$('#googleBtn');if(!host)return;
    const width=Math.max(200,Math.min(400,host.clientWidth||320));
    host.innerHTML='';
    google.accounts.id.renderButton(host,{type:'standard',theme:'outline',size:'large',
      text:'continue_with',shape:'pill',logo_alignment:'left',width,locale:lang});
  }catch(e){
    const host=$('#googleBtn');
    if(host&&!host.querySelector('#googleFallback')){
      host.innerHTML=`<button type="button" class="google-fallback" id="googleFallback">${googleLogoSvg}<span>${t('google')}</span></button>`;
      const b=$('#googleFallback');if(b)b.onclick=()=>renderGoogleButton(true);
    }
    const errEl=$('#err');
    if(errEl&&arguments[0])errEl.textContent=L('تعذر تحميل تسجيل الدخول بقوقل — تأكد من اتصالك وجرّب مرة ثانية','Could not load Google sign-in — check your connection and try again');
  }
}
/* ===== Email verification + password reset =====
   New email accounts start unverified: a code sheet opens right
   after signup and a small banner stays in the app until verified.
   The 67 gift and the starter assistant wait for verification
   (the server withholds both flags until then). */
const evMailSvg='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="currentColor" opacity=".92"/><path d="M4 7.5 12 13l8-5.5" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
function syncEmailVerifyBanner(){
  const old=document.getElementById('evBanner');
  if(!me||me.emailVerified!==false){if(old)old.remove();return;}
  if(old)return;
  const b=document.createElement('div');
  b.className='ev-banner';b.id='evBanner';b.setAttribute('role','alert');
  b.innerHTML=`<span class="ev-ic">${evMailSvg}</span>
   <span class="ev-tx"><b>${L('إيميلك غير موثّق بعد','Your email is not verified yet')}</b>${L('وثّقه عشان تستلم هدية الـ67 ريالًا','Verify it to claim your 67-riyal gift')}</span>
   <button type="button" class="ev-go">${L('وثّق الآن','Verify now')}</button>
   <button type="button" class="ev-x" aria-label="${L('إغلاق','Close')}">✕</button>`;
  document.body.appendChild(b);
  b.querySelector('.ev-go').onclick=()=>openEmailVerifySheet();
  b.querySelector('.ev-x').onclick=()=>b.remove();
}
function evCountdown(btn,sec){
  let left=Math.max(0,Math.trunc(sec)||0);
  const base=btn.dataset.label||btn.textContent;btn.dataset.label=base;
  clearInterval(btn._evT);
  const tick=()=>{
    if(!btn.isConnected){clearInterval(btn._evT);return;}
    if(left<=0){btn.disabled=false;btn.textContent=base;clearInterval(btn._evT);return;}
    btn.disabled=true;
    btn.textContent=base+' ('+left+')';left--;
  };
  tick();btn._evT=setInterval(tick,1000);
}
function openEmailVerifySheet(opts={}){
  if(!me||me.emailVerified!==false)return;
  const sendingOff=opts.sendingEnabled===false;
  openSheet(`<div class="ev-head"><div class="ev-ic">${evMailSvg}</div>
   <h3>${L('وثّق إيميلك','Verify your email')}</h3>
   <p>${sendingOff
     ?L('إرسال رموز التوثيق غير مفعّل حاليًا — حسابك شغال، والتوثيق بيكمل أول ما يتفعّل الإرسال.','Verification emails are not enabled yet — your account works, and verification will finish once sending is enabled.')
     :L('أرسلنا رمزًا من 6 أرقام إلى','We sent a 6-digit code to')+'<br><b dir="ltr">'+esc(me.email||'')+'</b><br>'+L('ينتهي بعد 15 دقيقة','It expires in 15 minutes')}</p></div>
   <div class="err" id="evErr"></div>
   <input id="evCode" class="ev-code" inputmode="numeric" autocomplete="one-time-code"
     maxlength="6" placeholder="------" dir="ltr" aria-label="${L('رمز التوثيق','Verification code')}">
   <button type="button" class="btn primary block" id="evGo" style="margin-top:14px;padding:13px;font-size:calc(15px*var(--fs,1));font-weight:900">${L('توثيق','Verify')}</button>
   <button type="button" class="ev-resend" id="evResend">${L('إعادة إرسال الرمز','Resend code')}</button>
   <p class="ev-note">${L('بعد التوثيق تطلع لك هدية الـ67 ريالًا ومساعد البداية.','After verifying, your 67-riyal gift and the starter assistant will appear.')}</p>`,null,true);
  const codeEl=$('#evCode'),errEl=$('#evErr'),resendBtn=$('#evResend');
  if(opts.sent)evCountdown(resendBtn,60);
  setTimeout(()=>codeEl&&codeEl.focus(),250);
  codeEl.oninput=()=>{codeEl.value=codeEl.value.replace(/[^0-9]/g,'').slice(0,6);};
  $('#evGo').onclick=async()=>{
    const code=codeEl.value.trim();
    if(code.length!==6){errEl.textContent=L('اكتب الرمز المكوّن من 6 أرقام','Enter the 6-digit code');return;}
    try{
      const d=await post('/api/auth/email/verify',{code});
      me=d.user;if(boot)boot.user=d.user;
      closeSheet();syncEmailVerifyBanner();
      toast(L('تم توثيق إيميلك ✓','Your email is verified ✓'));
      setTimeout(maybeShowWelcomeGift,450);
      setTimeout(maybeShowAssistant,900);
    }catch(e){errEl.textContent=serverErrorText(e.message);}
  };
  resendBtn.onclick=async()=>{
    try{
      await post('/api/auth/email/resend',{});
      errEl.textContent='';
      toast(L('أرسلنا رمزًا جديدًا إلى إيميلك','A new code was sent to your email'));
      evCountdown(resendBtn,60);
    }catch(e){
      errEl.textContent=serverErrorText(e.message);
      if(e.data&&e.data.retryAfterSec)evCountdown(resendBtn,e.data.retryAfterSec);
    }
  };
}
function openForgotPasswordSheet(prefillEmail=''){
  openSheet(`<button type="button" class="ev-x" style="position:absolute;top:10px;inset-inline-end:10px" aria-label="${L('إغلاق','Close')}" onclick="closeSheet()">✕</button><div class="ev-head"><div class="ev-ic">${evMailSvg}</div>
   <h3>${L('نسيت كلمة المرور؟','Forgot your password?')}</h3>
   <p>${L('اكتب إيميلك وبنرسل لك رمز استعادة من 6 أرقام','Enter your email and we will send a 6-digit reset code')}</p></div>
   <div class="err" id="fpErr"></div>
   <div id="fpStep1">
     <input id="fpEmail" type="email" autocomplete="email" aria-label="${t('email')}" placeholder="${t('email')}" value="${esc(prefillEmail)}" style="width:100%;padding:13px 14px;margin-bottom:10px">
     <button type="button" class="btn primary block" id="fpSend" style="margin-top:6px;padding:13px;font-size:calc(15px*var(--fs,1));font-weight:900">${L('إرسال الرمز','Send code')}</button>
   </div>
   <div id="fpStep2" class="hidden">
     <input id="fpCode" class="ev-code" inputmode="numeric" autocomplete="one-time-code"
       maxlength="6" placeholder="------" dir="ltr" aria-label="${L('رمز الاستعادة','Reset code')}">
     <input id="fpPass" type="password" autocomplete="new-password" aria-label="${L('كلمة المرور الجديدة','New password')}" placeholder="${L('كلمة المرور الجديدة','New password')}" style="width:100%;padding:13px 14px;margin-top:12px">
     <button type="button" class="btn primary block" id="fpReset" style="margin-top:6px;padding:13px;font-size:calc(15px*var(--fs,1));font-weight:900">${L('تغيير كلمة المرور','Change password')}</button>
     <button type="button" class="ev-resend" id="fpResend">${L('إعادة إرسال الرمز','Resend code')}</button>
   </div>`,null,true);
  const errEl=$('#fpErr');
  const sendCode=async()=>{
    const email=$('#fpEmail').value.trim();
    if(!email){errEl.textContent=L('اكتب إيميلك أولًا','Enter your email first');return false;}
    await post('/api/auth/password/forgot',{email});
    return true;
  };
  $('#fpSend').onclick=async()=>{
    try{
      if(!await sendCode())return;
      errEl.textContent='';
      $('#fpStep1').classList.add('hidden');
      $('#fpStep2').classList.remove('hidden');
      toast(L('إذا فيه حساب بهذا الإيميل، بيوصله الرمز','If an account uses this email, the code is on its way'));
      evCountdown($('#fpResend'),60);
      setTimeout(()=>$('#fpCode')&&$('#fpCode').focus(),200);
    }catch(e){errEl.textContent=serverErrorText(e.message);}
  };
  $('#fpCode').oninput=e=>{e.target.value=e.target.value.replace(/[^0-9]/g,'').slice(0,6);};
  $('#fpResend').onclick=async()=>{
    try{await sendCode();evCountdown($('#fpResend'),60);}
    catch(e){errEl.textContent=serverErrorText(e.message);}
  };
  $('#fpReset').onclick=async()=>{
    try{
      await post('/api/auth/password/reset',{email:$('#fpEmail').value.trim(),
        code:$('#fpCode').value.trim(),password:$('#fpPass').value});
      closeSheet();
      toast(L('تغيّرت كلمة مرورك — سجّل دخولك بالجديدة','Password changed — log in with the new one'));
      renderAuth();
    }catch(e){errEl.textContent=serverErrorText(e.message);}
  };
}
function renderAuth(initialMode){
  stopGuestExploreTimer();guestExploreActive=false;
  let mode='login';
  turnstileWidgetId=null;turnstileToken='';
  view.innerHTML=`<div class="auth-wrap">
   ${addingAccount&&me?`<div class="card" style="margin:12px 0 0;display:flex;align-items:center;gap:10px">
     <button type="button" class="btn" onclick="cancelAddAccount()">${L('رجوع','Back')}</button>
     <b>${L('إضافة حساب','Add account')}</b>
     <span class="muted">${L('حسابك الحالي يبقى محفوظًا','Your current account stays saved')}</span></div>`:''}
   <div id="signupNoVerifyNote" style="margin:16px 12px 4px;padding:16px 18px;border-radius:8px;background:linear-gradient(135deg,#14532d,#166534);border:2px solid #4ade80;color:#fff;font-size:calc(19px*var(--fs,1));font-weight:900;text-align:center;line-height:1.7;box-shadow:0 8px 28px #22c55e44">${L('ملاحظة: التسجيل حاليًا بدون توثيق للجميع — جرّب التطبيق بدون أي خوف.','Note: Sign-up is currently open to everyone with no verification — try the app with no worries.','Nota: el registro está abierto para todos sin verificación: prueba la app sin miedo.')}</div>
   <div style="display:flex;justify-content:center;margin-top:16px">${languageSwitcherHtml('app')}</div>
   <div style="text-align:center;margin:26px 0 18px"><div class="logo-ring" style="margin:0 auto;width:92px;height:92px"><span style="font-size:calc(52px*var(--fs,1))">S</span></div>
   <h1 style="font-size:calc(22px*var(--fs,1));margin-top:10px">Ruckus</h1><p class="muted">${t('tagline')}</p></div>
   <div class="card" style="margin:0"><div class="err" id="err" role="alert" style="color:#ffb3b3;background:#e5484d26;border:1px solid #e5484d66;border-radius:8px;padding:0 10px;font-weight:800;font-size:calc(13.5px*var(--fs,1));line-height:1.7"></div>
   <input id="name" placeholder="${t('name')}" aria-label="${t('name')}" autocomplete="name" class="hidden">
   <input id="email" type="email" placeholder="${t('email')}" aria-label="${t('email')}" autocomplete="email">
   <input id="pass" type="password" placeholder="${t('password')}" aria-label="${t('password')}" autocomplete="current-password">
   <p class="forgot-row" id="forgotRow"><a href="#" id="forgot">${L('نسيت كلمة المرور؟','Forgot your password?')}</a></p>
   <div class="turnstile-wrap hidden" id="turnstileWrap"></div>
   <button class="btn primary block" id="go">${t('login')}</button>
   <div class="google-btn-wrap" id="googleBtn"></div>
   <p class="muted" style="text-align:center;margin-top:12px"><a id="privacyLink" href="/privacy?lang=${lang}" style="color:#2ea6ff">${t('privacy')}</a></p>
   <p class="muted" style="text-align:center;margin-top:10px"><a href="#" onclick="event.preventDefault();openSupportPage()" style="color:#f5c542;font-weight:800">${L('تواصل معنا وبلاغ — ما تقدر تدخل حسابك؟','Contact us & report — can’t sign in?','Contacto y reportes: ¿no puedes entrar?')}</a></p>
   <p class="muted" style="text-align:center;margin-top:12px"><span id="swT">${t('noAccount')}</span> <a href="#" id="sw" style="color:#2ea6ff">${t('signup')}</a></p>
   <p class="muted" style="text-align:center;margin-top:14px">${t('developed')}</p></div>
   <div id="authFakeAd"></div></div>`;
  const syncAuthFakeAd=()=>{const el=$('#authFakeAd');if(el)el.innerHTML=mode==='signup'?fakeAdCardHtml('signup'):'';};
  $('#forgot').onclick=e=>{e.preventDefault();openForgotPasswordSheet($('#email').value.trim());};
  $('#sw').onclick=e=>{e.preventDefault();mode=mode==='login'?'signup':'login';
    $('#name').classList.toggle('hidden',mode==='login');
    $('#forgotRow').classList.toggle('hidden',mode!=='login');
    $('#email').placeholder=mode==='signup'?'name@email.com':t('email');
    $('#err').textContent='';
  $('#go').textContent=mode==='login'?t('login'):t('signup');
  $('#swT').textContent=mode==='login'?t('noAccount'):t('haveAccount');
  $('#sw').textContent=mode==='login'?t('signup'):t('login');syncAuthFakeAd();syncTurnstileWidget(mode==='signup');};
  $('#go').onclick=async()=>{let wasSignup=false;try{
    wasSignup=mode==='signup';
    const required=[[wasSignup?$('#name'):null,L('الاسم مطلوب','Name is required','El nombre es obligatorio','O nome é obrigatório','Укажите имя')],
      [$('#email'),L('الإيميل مطلوب','Email is required','El correo es obligatorio','O e-mail é obrigatório','Укажите e-mail')],
      [$('#pass'),L('كلمة المرور مطلوبة','Password is required','La contraseña es obligatoria','A senha é obrigatória','Укажите пароль')]];
    for(const [field,msg] of required){
      if(field&&!field.value.trim()){
        field.setAttribute('aria-invalid','true');
        field.style.outline='2px solid #ff8a8a';field.style.outlineOffset='1px';
        $('#err').style.padding='8px 10px';$('#err').textContent=msg;
        field.focus();return;
      }
      if(field){field.removeAttribute('aria-invalid');field.style.outline='';}
    }
    $('#err').textContent='';$('#err').style.padding='0 10px';
    if(wasSignup){
      await syncTurnstileWidget(true);
      if(turnstileSiteKey&&!turnstileToken)await waitTurnstileToken(10000);
      if(turnstileSiteKey&&!turnstileToken){
        $('#err').textContent=L('أكمل التحقق الأمني أولًا','Complete the security check first');return;
      }
    }
    const d=await post(mode==='login'?'/api/login':'/api/signup',{email:$('#email').value,password:$('#pass').value,name:$('#name').value,language:wasSignup?lang:undefined,turnstileToken:wasSignup?turnstileToken:undefined});
    addingAccount=false;resetAccountClientState();me=d.user;
    emailVerifyPromptPending=!(wasSignup&&me&&me.emailVerified===false);
    await bootApp();ensurePushSubscription().catch(()=>{});
    if(wasSignup&&me&&me.emailVerified===false)
      openEmailVerifySheet({sent:!!(d.emailVerification&&d.emailVerification.sent),
        sendingEnabled:!(d.emailVerification&&d.emailVerification.sendingEnabled===false)});
 }catch(e){if(wasSignup)resetTurnstile();if(e.message==='حسابك محذوف'){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:300;background:#0008;display:flex;align-items:center;justify-content:center;padding:20px';d.innerHTML='<div style="position:relative;background:#1d1547;border:1px solid #ffffff2b;border-radius:8px;padding:28px 24px;text-align:center;width:min(430px,100%)"><button onclick="this.parentElement.parentElement.remove()" style="position:absolute;top:10px;inset-inline-end:12px;background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1">✕</button><div style="color:#ff8a8a;font-size:24px;font-weight:900">'+L('حسابك محذوف','Your account is deleted','Tu cuenta está eliminada','Sua conta foi excluída','Ваш аккаунт удалён')+'</div><div style="margin:12px 0 20px;font-size:17px">'+L('هل تريد استعادته؟','Do you want to restore it?','¿Quieres restaurarla?','Quer restaurá-la?','Хотите восстановить его?')+'</div><button style="width:100%;background:#22c55e;color:#fff;border:0;border-radius:8px;padding:14px;font-weight:900;font-size:16px;cursor:pointer" onclick="this.parentElement.parentElement.remove();restoreAccountPage()">'+L('اضغط هنا','Tap here','Toca aquí','Toque aqui','Нажмите здесь')+'</button></div>';document.body.appendChild(d);}else{$('#err').style.padding='8px 10px';$('#err').textContent=serverErrorText(e.message);}}};
 if(initialMode==='signup'){$('#sw').click();}
 renderGoogleButton();
}

let algoliaCfg=null,algoliaCfgAt=0;
/* Global/community search page: lazy chunk (first-load weight). */
let __searchChunkPromise=null;
function loadSearchChunk(){
  if(window.__searchChunk)return Promise.resolve(window.__searchChunk);
  if(!__searchChunkPromise)__searchChunkPromise=loadLazyChunk('/chunk/search.js?v=1','__searchChunk',{retry:()=>loadSearchChunk()})
    .catch(e=>{__searchChunkPromise=null;throw e;});
  return __searchChunkPromise;
}
async function openSearch(scopeCid=null){const c=await loadSearchChunk();return c.openSearch(scopeCid);}
/* ===== Web Push notifications =====
   Real push (messages/mentions/likes/comments/follows/invites/other)
   with a clear enable button and per-category switches, shown at the
   top of the notifications sheet. iOS requires the installed PWA. */
const PUSH_CATS=[['messages','الرسائل','Messages'],['mentions','المنشنات','Mentions'],
  ['likes','الإعجاب','Likes'],['comments','التعليقات','Comments'],
  ['follows','المتابِعون','Followers'],['invites','الدعوات','Invites'],['other','أخرى','Other']];
let pushCfg=null;
async function shortLinkFor(target){
  try{
    const d=await post('/api/short-links',{target});
    if(d&&d.path)return location.origin+d.path;
  }catch(e){}
  return location.origin+target;
}
async function copyShortLink(target,message){
  const urlPromise=shortLinkFor(target);
  try{
    if(navigator.clipboard&&navigator.clipboard.write&&window.ClipboardItem){
      await navigator.clipboard.write([new ClipboardItem({
        'text/plain':urlPromise.then(url=>new Blob([url],{type:'text/plain'}))})]);
    }else{
      const url=await urlPromise;
      if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(url);
      else{const ta=document.createElement('textarea');ta.value=url;ta.style.position='fixed';ta.style.opacity='0';
        document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}
    }
    toast(message||L('تم نسخ الرابط المختصر','Short link copied'));
  }catch(e){toast(await urlPromise);}
}
async function shareShortLink(target,title){
  const url=await shortLinkFor(target);
  if(navigator.share){
    try{await navigator.share({title:title||(identityRuckus()?'Ruckus':'Saudimino'),url});return;}
    catch(e){if(e&&e.name==='AbortError')return;}
  }
  try{await navigator.clipboard.writeText(url);toast(L('تم نسخ الرابط المختصر','Short link copied'));}
  catch(e){toast(url);}
}
function pushSupported(){return window.__RUCKUS_NATIVE__?!!window.__RUCKUS_REGISTER_PUSH__:('serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window);}
function urlB64ToBytes(str){
  const pad='='.repeat((4-str.length%4)%4);
  const raw=atob((str+pad).replace(/-/g,'+').replace(/_/g,'/'));
  return Uint8Array.from(raw,c=>c.charCodeAt(0));
}
async function currentPushSub(){
  if(window.__RUCKUS_NATIVE__)return null; /* FCM token, no Web Push sub */
  if(!pushSupported())return null;
  try{const reg=await navigator.serviceWorker.ready;return await reg.pushManager.getSubscription();}catch(e){return null;}
}
/* Repair a silently-dead Push subscription: the browser can hold a
   subscription bound to an old VAPID public key (or one the server has
   lost/pruned) while the UI still says "enabled" and nothing arrives.
   Re-subscribe on key mismatch and always re-register with the server
   (idempotent) when the notifications sheet opens. */
function pushStateKey(){return 'saudimino-push-state-'+(me?me.id:'');}
function pushState(){try{return localStorage.getItem(pushStateKey())||'';}catch(e){return '';}}
function setPushState(v){try{if(v)localStorage.setItem(pushStateKey(),v);
  else localStorage.removeItem(pushStateKey());}catch(e){}}
async function ensurePushSubscription(opts={}){
  if(window.__RUCKUS_NATIVE__&&window.__RUCKUS_REGISTER_PUSH__){
    /* Never pop the system permission prompt unprompted on entry:
       only re-register when Push was enabled here before (state 'on'
       or a stored FCM token from an earlier registration). */
    let hasToken=false;try{hasToken=!!localStorage.getItem('ruckus_fcm_token');}catch(e){}
    if(pushState()==='off'||(pushState()!=='on'&&!hasToken))return null;
    const ok=await window.__RUCKUS_REGISTER_PUSH__().catch(()=>false);
    if(ok)setPushState('on');
    return ok?{native:true}:null;
  }
  if(!pushSupported()||Notification.permission!=='granted')return currentPushSub();
  try{
    if(!pushCfg)pushCfg=await api('/api/push/config',{fresh:true});
    const reg=await navigator.serviceWorker.ready;
    let sub=await reg.pushManager.getSubscription();
    /* Only repair an EXISTING subscription; never silently re-enable
       Push for someone who turned it off on this device. The entry
       prompt passes createIfMissing only when permission is granted
       and this device was never explicitly turned off: permission
       granted means they enabled Push here, so a missing subscription
       is a lost one to repair silently, not a reason to nag. */
    if(!sub){
      if(!opts.createIfMissing||pushState()==='off')return null;
      sub=await reg.pushManager.subscribe({userVisibleOnly:true,
        applicationServerKey:urlB64ToBytes(pushCfg.publicKey)});
    }
    if(pushCfg&&pushCfg.publicKey){
      const wanted=urlB64ToBytes(pushCfg.publicKey);
      const bound=sub.options&&sub.options.applicationServerKey
        ?new Uint8Array(sub.options.applicationServerKey):null;
      const mismatch=!bound||bound.length!==wanted.length||bound.some((b,i)=>b!==wanted[i]);
      if(mismatch){
        await sub.unsubscribe().catch(()=>{});
        sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:wanted});
      }
    }
    await post('/api/push/subscribe',{subscription:sub.toJSON()});
    setPushState('on');
    return sub;
  }catch(e){return currentPushSub();}
}

/* ===== Push enable prompt on entry =====
   Members who have not enabled Push on this device get one clear
   sheet shortly after entering (after email verification, the
   welcome gift, new-member start and the starter assistant, never
   stacked on them): one tap enables, "Later" snoozes a week on
   this device for this account so it does not nag every entry.
   The snooze is stamped when the sheet shows, so closing it by the
   backdrop also counts as later. Denied / unsupported devices get
   plain instructions instead of a dead enable button, snoozed a
   month. Turning Push off in settings snoozes a month too. */
let pushPromptTimer=null,pushPromptShownFor=0,pushPromptTries=0;
function pushPromptKey(){return 'saudimino-push-prompt-'+(me?me.id:'');}
function pushPromptSnooze(days){
  try{localStorage.setItem(pushPromptKey(),String(Date.now()+days*86400e3));}catch(e){}
}
function pushPromptSnoozed(){
  try{return (+localStorage.getItem(pushPromptKey())||0)>Date.now();}catch(e){return false;}
}
async function maybeShowPushPrompt(){
  if(!me||pushPromptShownFor===me.id)return;
  const retry=ms=>{clearTimeout(pushPromptTimer);
    if(++pushPromptTries>120)return; /* give up this entry; next entry retries */
    pushPromptTimer=setTimeout(maybeShowPushPrompt,ms);};
  if(document.hidden||document.getElementById('splash')||document.getElementById('pinLock')
    ||document.documentElement.classList.contains('app-updating')
    ||document.getElementById('welcomeGift')||welcomeGiftShowing||me.welcomeGiftPending
    ||document.getElementById('newStart')||newStartShowing||me.interestsPending
    ||document.getElementById('assistantGuide')||assistantShowing||me.assistantPending
    ||document.getElementById('peakParty')||document.getElementById('promoCelebrate')
    ||document.getElementById('lvup')
    ||($('#sheetWrap')&&$('#sheetWrap').classList.contains('open'))){retry(1200);return;}
  if(me.emailVerified===false){retry(2000);return;}
  if(pushPromptSnoozed())return;
  const uid=me.id;
  if(pushSupported()){
    const sub=await currentPushSub().catch(()=>null);
    if(!me||me.id!==uid||pushPromptShownFor===uid)return;
    if(sub){setPushState('on');return;} /* already enabled here */
    if(Notification.permission==='granted'&&pushState()!=='off'){
      /* Enabled here (permission granted) but the browser reports no
         subscription — iOS can lose it across service-worker updates
         while notifications still arrive. Repair it silently and
         never show the reminder to someone who already enabled Push.
         Only an explicit turn-off in settings (pushState 'off') falls
         through to the reminder after its month snooze. */
      setPushState('on');
      ensurePushSubscription({createIfMissing:true}).catch(()=>{});
      return;
    }
  }
  if(!me||me.id!==uid)return;
  /* Re-check blockers after the await above. */
  if(document.getElementById('splash')||document.getElementById('welcomeGift')
    ||document.getElementById('newStart')||document.getElementById('assistantGuide')
    ||($('#sheetWrap')&&$('#sheetWrap').classList.contains('open'))){retry(1200);return;}
  pushPromptShownFor=uid;
  const supported=pushSupported();
  const denied=supported&&Notification.permission==='denied';
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  pushPromptSnooze(supported&&!denied?7:30);
  const body=!supported
    ?(ios&&!standalone
      ?L('على الآيفون: أضف Saudimino للشاشة الرئيسية أولًا (مشاركة ← إضافة إلى الشاشة الرئيسية)، ثم افتحه من الأيقونة وفعّل الإشعارات من إعدادات إشعارات الجوال.','On iPhone: add Saudimino to your Home Screen first (Share → Add to Home Screen), open it from the icon, then enable notifications in Push Notification Settings.','En iPhone: añade Saudimino a tu pantalla de inicio primero (Compartir → Añadir a pantalla de inicio), ábrelo desde el icono y activa las notificaciones en los ajustes de notificaciones.')
      :L('متصفحك الحالي ما يدعم إشعارات Push. جرّب تثبيت Saudimino كتطبيق أو متصفحًا أحدث عشان توصلك المنشنات والرسائل برا التطبيق.','This browser does not support push notifications. Try installing Saudimino as an app or a newer browser so mentions and messages reach you outside the app.','Este navegador no admite notificaciones push. Prueba a instalar Saudimino como app o un navegador más nuevo para recibir menciones y mensajes fuera de la app.'))
    :denied
      ?L('الإشعارات محظورة من إعدادات المتصفح لهذا الموقع. اسمح بها من إعدادات الموقع ثم فعّلها من إعدادات إشعارات الجوال، عشان توصلك المنشنات والرسائل برا التطبيق.','Notifications are blocked in this site’s browser settings. Allow them there, then enable them in Push Notification Settings so mentions and messages reach you outside the app.','Las notificaciones están bloqueadas en los ajustes del navegador para este sitio. Permítelas allí y actívalas en los ajustes de notificaciones para recibir menciones y mensajes fuera de la app.')
      :L('فعّلها عشان توصلك المنشنات والرسائل على جوالك حتى والتطبيق مقفل. بضغطة وحدة، وتقدر تقفلها أي وقت من إعدادات إشعارات الجوال.','Turn them on so mentions and messages reach your phone even when the app is closed. One tap, and you can turn them off anytime in Push Notification Settings.','Actívalas para que las menciones y los mensajes lleguen a tu teléfono aunque la app esté cerrada. Un toque, y puedes desactivarlas cuando quieras en los ajustes de notificaciones.');
  openSheet(`<div class="push-prompt" role="dialog" aria-modal="true"
      aria-label="${L('تفعيل إشعارات الجوال','Turn on phone notifications','Activar notificaciones del teléfono')}">
    <div class="push-prompt-ic">${icon('bell',34)}</div>
    <h3>${L('فعّل إشعارات الجوال','Turn on phone notifications','Activa las notificaciones')}</h3>
    <p class="muted" id="pushPromptBody">${body}</p>
    ${supported&&!denied?`<button type="button" class="btn green push-prompt-enable" id="pushPromptEnable"
      onclick="enablePushFromPrompt(this)">${icon('bell',18)} ${L('تفعيل الإشعارات','Enable notifications','Activar notificaciones')}</button>`:''}
    <button type="button" class="push-prompt-later" onclick="closeSheet()">${supported&&!denied
      ?L('لاحقًا','Later','Más tarde'):L('فهمت','Got it','Entendido')}</button>
    ${supported&&!denied?`<p class="muted push-prompt-note" style="margin-top:10px">${L('إذا أجلتها بنذكّرك بعد أسبوع، مو كل مرة تدخل.','If you put it off, we will remind you in a week — not every time you enter.','Si lo dejas para luego, te lo recordaremos en una semana, no cada vez que entres.')}</p>`:''}
  </div>`,null,true);
}
async function enablePushFromPrompt(btn){
  if(btn){btn.disabled=true;btn.textContent=L('جارٍ التفعيل…','Enabling…','Activando…');}
  await enablePush();
  const sub=window.__RUCKUS_NATIVE__?(pushState()==='on'?{native:true}:null)
    :await currentPushSub().catch(()=>null);
  if(sub){
    setPushState('on');
    try{localStorage.removeItem(pushPromptKey());}catch(e){}
    closeSheet();return;
  }
  /* Not enabled (permission refused or an error): explain in place
     and leave the Later button; the week snooze is already stamped. */
  const body=document.getElementById('pushPromptBody');
  if(body&&pushSupported()&&Notification.permission==='denied')
    body.textContent=L('ما انسمح بالإشعارات. تقدر تسمح بها من إعدادات المتصفح لهذا الموقع، ثم تفعّلها من إعدادات إشعارات الجوال وقت ما تبغى.','Notification permission was not granted. You can allow it in this site’s browser settings, then enable notifications in Push Notification Settings whenever you like.','No se concedió el permiso de notificaciones. Puedes permitirlo en los ajustes del navegador para este sitio y activar las notificaciones cuando quieras.');
  if(btn){btn.disabled=false;
    btn.innerHTML=`${icon('bell',18)} ${L('حاول مرة ثانية','Try again','Intentar de nuevo')}`;}
}

let notifState={scope:'global',cid:null,filter:'all',list:[],counts:null,returnScope:null};
/* Chat-related notifications never sit in the list (owner rule) —
   only a standalone mention does, and tapping it lands on the
   mention message. A quote reply is Push-only even when it also
   mentions the quoted member. The rest still arrive as Push and
   live in My Chats. The server already keeps them out; this guards
   any stale cached rows. */
const CHAT_NOTIF_TYPES=new Set(['dm','room-message','group-message','reply',
  'room-invite','dm-invite','dm-invite-accepted','group-invite',
  'group-invite-accepted','group-invite-declined','live-invite','live-invite-declined']);
const isChatNotif=n=>!!n&&n.type!=='mention'&&CHAT_NOTIF_TYPES.has(n.type);
function notifCatOf(n){
  const t=n.type||'';
  if(t==='mention')return 'mentions';
  if(['like','repost'].includes(t))return 'likes';
  if(['comment','wall','post','wiki','wiki-submission','room-announcement'].includes(t))return 'comments';
  if(t==='follow')return 'follows';
  if(t.startsWith('game-')||['join-request','invite-joined'].includes(t))return 'invites';
  return 'other';
}
function notifRelTime(ts){
  if(Date.now()-ts>=7*86400e3)return new Date(ts).toLocaleDateString(locale());
  return relTimeText(ts);
}
function notifTypeBadge(n){
  const cat=notifCatOf(n);
  const map={likes:['heart','#ec4899'],comments:['chat','#22c55e'],follows:['users','#22c55e'],
    invites:['check','#2563eb'],other:['bell','#f59e0b']};
  if(cat==='mentions')return `<span class="notif-badge" style="background:#7c3aed">@</span>`;
  const m=map[cat]||map.other;
  return `<span class="notif-badge" style="background:${m[1]}">${icon(m[0],11)}</span>`;
}
/* Tapping a notification (card or push) must land on what it is
   about. Returns false only when there is truly no target. */
async function openNotifLink(link,cid,type,fromId){
  link=String(link||'');cid=cid?+cid:null;type=type||'';
  const rm=link.match(/^room:(\d+)(?::(\d+))?$/),dmn=link.match(/^dm:(\d+)(?::(\d+))?$/),
    grpn=link.match(/^group:(\d+)(?::(\d+))?$/),pm=link.match(/^post:(\d+)$/),
    sup=link.match(/^support-ticket:(\d+)$/),usr=link.match(/^user:(\d+)$/),
    comm=link.match(/^community:(\d+)$/),mat=link.match(/^game-match:(\d+)$/),
    live=link.match(/^live:(\d+)$/),cmod=link.match(/^content-moderation:(\d+)$/);
  closeSheet();
  /* Enter exactly like a normal tap: community context first (locks
     navigation, hides the global bar, back lands in My Chats), then
     the chat itself — awaited, so no background render can race it. */
  if(rm&&cid){
    await openCommunity(cid,'chats',true);
    if(isCommunityLocked()&&lockedCommunityId===cid)await openCommunityDMs(cid);
    await openRoom(+rm[1],cid,rm[2]?+rm[2]:undefined);return true;
  }
  if(dmn){
    if(cid){
      await openCommunity(cid,'chats',true);
      if(isCommunityLocked()&&lockedCommunityId===cid)await openCommunityDMs(cid);
    }else{tab='chats';await render();}
    await openDM(+dmn[1],cid?{cid}:null,dmn[2]?+dmn[2]:undefined);return true;
  }
  if(grpn){await openPrivateGroup(+grpn[1],grpn[2]?+grpn[2]:undefined);return true;}
  if(pm){
    let pcid=cid;
    if(!pcid){try{const d=await api('/api/posts/'+pm[1]);pcid=d.post&&d.post.communityId;}catch(e){}}
    if(pcid){await openCommunity(pcid,'trend',true);await openPostPage(+pm[1],pcid);return true;}
    return false;
  }
  if(sup){
    /* A new report goes to the developer's report page; a reply goes
       to the member's own «بلاغاتي» list. */
    if(type==='support-ticket'&&me&&(me.isDeveloper||me.appBadge||me.appBadgePink)){
      await openDeveloperSettings();
      const t=(devData&&devData.supportTickets||[]).find(x=>x.id===+sup[1]);
      if(t){devSupportFilter=t.status==='closed'?'resolved':t.type;devSupportOpen(t.id);}
      else devOpenSection('support');
      return true;
    }
    await openSupportPage();
    if(supportState&&supportState.tickets&&supportState.tickets.length){
      supportState.view='list';supportState.sent=null;supportState.openTicketId=+sup[1];renderSupportPage();
    }
    return true;
  }
  if(cmod||type==='content-moderation'){
    if(me&&(me.isDeveloper||me.appBadge||me.appBadgePink)){await openDeveloperSettings();devOpenSection('contentmod');return true;}
    return false;
  }
  if(link==='wallet'||type==='gift'||type==='coins'){await openWallet();return true;}
  if(mat){await openGameMatch(+mat[1]);return true;}
  if(live){await openLive(+live[1]);return true;}
  if(usr){await openGlobalProfile(+usr[1]);return true;}
  if(type==='follow'&&fromId){await openGlobalProfile(fromId);return true;}
  if(type==='wall'){
    if(cid)await openMemberProfile(cid,me.id);else await openGlobalProfile(me.id);
    return true;
  }
  if(type==='support-reply'){await openSupportPage();return true;}
  if(type==='support-ticket'&&me&&(me.isDeveloper||me.appBadge||me.appBadgePink)){
    await openDeveloperSettings();devOpenSection('support');return true;
  }
  if(type==='boost-frame'){await renderStore(cid||null);return true;}
  const targetCid=comm?+comm[1]:cid;
  if(targetCid){await openCommunity(targetCid,'trend',true);return true;}
  if(fromId){await openGlobalProfile(fromId);return true;}
  return false;
}
async function openNotifCard(ev,id){
  /* Buttons inside the card (accept/open/…) keep their own action. */
  if(ev&&ev.target&&ev.target.closest&&ev.target.closest('button'))return;
  const n=(notifState.list||[]).find(x=>x.id===id)||(boot.notifications||[]).find(x=>x.id===id);
  if(!n)return;
  try{
    if(!await openNotifLink(n.link,n.communityId,n.type,(n.from&&n.from.id)||n.fromId||null))
      toast(L('هذا الإشعار ما له صفحة يفتحها','This notification has no page to open','Esta notificación no tiene página'));
  }catch(e){toast(e.message||L('تعذر فتح الإشعار','Could not open the notification','No se pudo abrir la notificación'));}
}
/* Stored notification/system texts are Arabic templates from the
   server; render the known ones in the UI language (items 9/12).
   Unknown text (user content, official posts) passes through. */
function notifTextLocalize(text){
  const t=String(text||'');let m;
  if((m=t.match(/^وصلك منحة (\d+) عملة — تلقاها في محفظتك وسجل History$/)))
    return L('وصلك منحة '+m[1]+' عملة — تلقاها في محفظتك وسجل السجل',
      'You received a grant of '+m[1]+' coins — find it in your wallet and History',
      'Recibiste una subvención de '+m[1]+' monedas: está en tu billetera e historial',
      'Você recebeu uma concessão de '+m[1]+' moedas: está na sua carteira e histórico',
      'Вы получили грант '+m[1]+' монет — он в вашем кошельке и истории');
  if((m=t.match(/^(.+) أرسل لك هدية (\d+) عملة$/)))
    return m[1]+L(' أرسل لك هدية '+m[2]+' عملة',' sent you a gift of '+m[2]+' coins',
      ' te envió un regalo de '+m[2]+' monedas',' enviou um presente de '+m[2]+' moedas',
      ' отправил(а) вам подарок: '+m[2]+' монет');
  if((m=t.match(/^وصلك هدية من المطور: (\d+) عملة(?: — (.+))?$/)))
    return L('وصلك هدية من المطور: '+m[1]+' عملة','You received a developer gift: '+m[1]+' coins',
      'Recibiste un regalo del desarrollador: '+m[1]+' monedas',
      'Você recebeu um presente do desenvolvedor: '+m[1]+' moedas',
      'Вы получили подарок от разработчика: '+m[1]+' монет')+(m[2]?' — '+m[2]:'');
  if((m=t.match(/^(.+) تبرع لك بـ(\d+) عملة(?: و(\d+) راحت لمحفظة المجتمع)?$/)))
    return m[1]+L(' تبرع لك بـ'+m[2]+' عملة',' donated '+m[2]+' coins to you',
      ' te donó '+m[2]+' monedas',' doou '+m[2]+' moedas para você',
      ' пожертвовал(а) вам '+m[2]+' монет')
      +(m[3]?L(' و'+m[3]+' راحت لمحفظة المجتمع',' and '+m[3]+' went to the community wallet',
        ' y '+m[3]+' fueron a la cartera de la comunidad',
        ' e '+m[3]+' foram para a carteira da comunidade',
        ' и '+m[3]+' ушло в кошелёк сообщества'):'');
  if((m=t.match(/^وصلك (\d+) عملة من محفظة مجتمع (.+)$/)))
    return L('وصلك '+m[1]+' عملة من محفظة مجتمع '+m[2],
      'You received '+m[1]+' coins from the '+m[2]+' community wallet',
      'Recibiste '+m[1]+' monedas de la cartera de la comunidad '+m[2],
      'Você recebeu '+m[1]+' moedas da carteira da comunidade '+m[2],
      'Вы получили '+m[1]+' монет из кошелька сообщества '+m[2]);
  return t;
}
function systemMsgText(m){
  const body=String((m&&m.body)||'');let mm;
  if(m&&typeof m.systemKind==='string'&&m.systemKind.startsWith('live-')){
    const nm=m.systemActorName||m.systemTargetName||body.replace(/ (?:بدأ غرفة مشاهدة|بدأ لايف صوتي|بدأ بثًا مباشرًا)$/,'');
    if(m.systemKind==='live-screen')
      return nm+L(' بدأ غرفة مشاهدة',' started a watch room',' inició una sala de visualización',' iniciou uma sala de exibição',' открыл(а) комнату просмотра');
    if(m.systemKind==='live-video')
      return nm+L(' بدأ بثًا مباشرًا',' started a live stream',' inició una transmisión en vivo',' iniciou uma transmissão ao vivo',' начал(а) прямую трансляцию');
    return nm+L(' بدأ لايف صوتي',' started a voice live',' inició un directo de voz',' iniciou uma live de voz',' начал(а) голосовой эфир');
  }
  if((mm=body.match(/^(.+) انضم إلى الغرفة$/)))
    return mm[1]+L(' انضم إلى الغرفة',' joined the room',' se unió a la sala',' entrou na sala',' вошёл(ла) в комнату');
  if((mm=body.match(/^(.+) طُرد من الغرفة$/))||(mm=body.match(/^(.+) has left$/)))
    return mm[1]+L(' طُرد من الغرفة',' was kicked from the room',' fue expulsado de la sala',' foi expulso da sala',' исключён(а) из комнаты');
  if((mm=body.match(/^لقد غادر (.+) الدردشة$/)))
    return mm[1]+L(' غادر الدردشة',' left the chat',' salió del chat',' saiu do chat',' покинул(а) чат');
  return body;
}
function notifCardHtml(n){
  const inv=(n.link||'').match(/^game-invite:(\d+)$/),mat=(n.link||'').match(/^game-match:(\d+)$/),tr=(n.link||'').match(/^room-transfer:(\d+)$/);
  const comm=n.communityId?((boot.myCommunities||[]).find(c=>c.id===n.communityId)||(boot.communities||[]).find(c=>c.id===n.communityId)):null;
  const official=n.scope==='official'||n.type==='official-announcement';
  const face=official?`<img decoding="async" class="notif-face-logo" src="${ruckusLogoUrl()}" alt="Ruckus" loading="lazy">`
    :(n.from?avatar(n.from,42):(comm?commIcon(comm,42):`<span class="notif-face">${icon('bell',19)}</span>`));
  const title=official?'Ruckus':(n.from?n.from.name:(n.communityName||'Ruckus'));
  /* Official news takes more room: post title + longer excerpt + image,
     or a long text announcement in full-ish (owner 2026-12-28). */
  const op=official?n.officialPost:null;
  const big=official&&(op||String(n.text||'').length>60);
  const bigHtml=big?`<span class="notif-official-big">
      ${op&&op.image?`<img decoding="async" class="notif-official-img" src="${esc(op.image)}" alt="" loading="lazy">`:''}
      <b class="notif-official-title">${esc(op?(op.title||n.text):n.text)}</b>
      ${(op&&op.body)?`<span class="notif-official-body">${esc(op.body)}</span>`:''}
    </span>`:'';
  return `<div class="notif-card ${big?'notif-card-big':''} ${n.read?'read':''}" role="button" tabindex="0" style="cursor:pointer" onclick="openNotifCard(event,${n.id})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openNotifCard(event,${n.id})}">
    <span class="notif-ava">${face}${notifTypeBadge(n)}</span>
    <span class="grow" style="min-width:0">
      <span class="row" style="align-items:baseline;gap:6px"><b class="grow ell notif-name">${esc(title)}</b>
      <span class="notif-time">${notifRelTime(n.createdAt)}</span>
      ${n.read?'':'<span class="notif-dot" aria-label="'+L('غير مقروء','Unread')+'"></span>'}</span>
      ${big?bigHtml:`<span class="notif-text">${esc(notifTextLocalize(n.text))}</span>`}
      ${inv&&n.type==='game-invite'?`<span class="notif-actions"><button class="notif-action green" onclick="acceptGameInvite(${inv[1]})">قبول واللعب</button><button class="notif-action plain" onclick="rejectGameInvite(${inv[1]})">رفض</button></span>`:''}
      ${mat?`<span class="notif-actions"><button class="notif-action" onclick="closeSheet();openGameMatch(${mat[1]})">افتح المباراة</button></span>`:''}
      ${tr?`<span class="notif-actions"><button class="notif-action green" onclick="respondTransfer(${tr[1]},true,${n.communityId||'null'})">${L('قبول الهوست','Accept host')}</button><button class="notif-action plain" onclick="respondTransfer(${tr[1]},false,${n.communityId||'null'})">${L('رفض','Decline')}</button></span>`:''}
    </span></div>`;
}
function notifCounts(){return notifState.counts||boot.notifCounts||{official:0,global:0,communities:{},total:boot.unread||0};}
function notifBadgeHtml(n){return n?`<span class="notif-rail-badge" aria-label="${n} ${L('غير مقروء','unread','sin leer')}">${n>99?'99+':n}</span>`:'';}
function notifRailHtml(){
  const counts=notifCounts();
  const mine=((boot.myCommunities&&boot.myCommunities.length)?boot.myCommunities:(boot.communities||[]).filter(c=>c.joined))
    .filter(c=>c.joined&&!c.archived);
  const item=(scope,cid,ic,label,badge)=>{
    const on=notifState.scope===scope&&(scope!=='community'||notifState.cid===cid);
    return `<button type="button" class="notif-rail-item ${on?'on':''}" aria-label="${esc(label)}" aria-current="${on?'true':'false'}"
      onclick="switchNotifScope('${scope}',${cid||'null'})">${notifBadgeHtml(badge)}
      <span class="nr-ic">${ic}</span>${scope!=='community'?`<span class="nr-label">${label}</span>`:''}</button>`;
  };
  return item('official',null,icon('announce',22),L('رسمي','Official','Oficial'),counts.official)
    +item('global',null,icon('globe',22),L('العالمية','Global','Global'),counts.global)
    +`<div class="notif-rail-sep" aria-hidden="true"></div>`
    +mine.map(c=>item('community',c.id,commIcon(c,44),c.name,(counts.communities||{})[c.id]||0)).join('');
}
function renderNotifRail(){const r=document.getElementById('notifRail');if(r)r.innerHTML=notifRailHtml();}
/* Notifications page: lazy chunk (first-load weight). Rail/badges/
   cards stay here; the sheet, settings and push toggles load on open. */
let __notifChunkPromise=null;
function loadNotifChunk(){
  if(window.__notifChunk)return Promise.resolve(window.__notifChunk);
  if(!__notifChunkPromise)__notifChunkPromise=loadLazyChunk('/chunk/notif.js?v=1','__notifChunk',{retry:()=>loadNotifChunk()})
    .catch(e=>{__notifChunkPromise=null;throw e;});
  return __notifChunkPromise;
}
async function openNotifications(scopeCid=null){const c=await loadNotifChunk();return c.openNotifications(scopeCid);}
async function openNotificationsScope(scope,cid){const c=await loadNotifChunk();return c.openNotificationsScope(scope,cid);}
async function reopenNotifications(){const c=await loadNotifChunk();return c.reopenNotifications();}
async function openNotifSettings(cid=null){const c=await loadNotifChunk();return c.openNotifSettings(cid);}
async function enablePush(){const c=await loadNotifChunk();return c.enablePush();}
function renderNotifSheet(){if(window.__notifChunk)return window.__notifChunk.renderNotifSheet();}
function renderNotifList(){if(window.__notifChunk)return window.__notifChunk.renderNotifList();}
async function switchNotifScope(scope,cid){const c=await loadNotifChunk();return c.switchNotifScope(scope,cid);}
async function respondTransfer(roomId,accept,cid,btn){
  const st=chatState;
  const inChat=!!(st&&st.target==='room'&&st.id===roomId);
  if(btn){btn.disabled=true;const sib=btn.parentElement&&btn.parentElement.querySelectorAll('button');if(sib)sib.forEach(b=>b.disabled=true);}
  try{
    const d=await post('/api/rooms/'+roomId+'/transfer-host-respond',{accept});
    closeSheet();
    toast(accept?L('صرت هوست الغرفة','You are now the room host'):L('رفضت طلب نقل الهوست','Host transfer declined'));
    if(inChat&&chatState===st){
      if(d.room)st.room=d.room;
      st.hostTransferShownKey='';
      if(st.room)setRoomBars(st.room,st.cid);
    }else if(cid)openRoomInfo(roomId,cid);
  }catch(e){
    toast(e.message);
    if(btn){const sib=btn.parentElement&&btn.parentElement.querySelectorAll('button');if(sib)sib.forEach(b=>b.disabled=false);}
    /* The request may have been replaced or withdrawn meanwhile. */
    if(inChat&&chatState===st)pollChat().catch(()=>{});
  }
}
/* Host transfer request inside the room itself: when a transfer request
   for me is pending in the open chat, a centered card (approved preview)
   shows the sender with Accept/Decline, instead of only a notification.
   It appears on entering the room and live via the chat poll when the
   request arrives while I am already inside. Dismissing it (backdrop /
   back) leaves the notification entry as the fallback. */
function hostTransferKey(req){return req?[req.userId,req.fromId||0,req.createdAt||0].join(':'):'';}
function maybeHostTransferPrompt(st){
  if(!st||chatState!==st||st.target!=='room'||!st.room)return;
  const req=st.room.hostTransferRequest;
  const sheet=$('#sheet'),wrap=$('#sheetWrap');
  const promptOpen=!!(sheet&&wrap&&wrap.classList.contains('open')&&sheet.classList.contains('host-transfer-sheet'));
  if(!req||req.userId!==me.id){
    if(promptOpen)closeSheet();
    return;
  }
  const key=hostTransferKey(req);
  if(st.hostTransferShownKey===key)return;
  if(wrap&&wrap.classList.contains('open')&&!promptOpen)return; /* another sheet is up; the poll retries */
  st.hostTransferShownKey=key;
  const from=req.from||st.room.host||null;
  const fromName=from?memberDisplayName(from):(req.fromName||L('عضو','Member'));
  openSheet(`<div role="alertdialog" aria-modal="true" aria-label="${L('طلب نقل الهوست','Host transfer request')}">
    <div class="host-transfer-head">
      <span class="host-transfer-avatar">${avatar(from?{...from,online:false}:from,58)}<span class="host-transfer-crown">${icon('crown',17)}</span></span>
      <span class="grow"><span class="host-transfer-title">${L('طلب نقل الهوست','Host transfer request')}</span>
      <span class="host-transfer-from" style="display:block"><bdi>${esc(fromName)}</bdi> ${L('يطلب نقل هوست الغرفة إليك','asks to transfer the room host to you')}</span></span>
    </div>
    <p class="host-transfer-text">${L('إذا قبلت، تصير هوست غرفة','If you accept, you become the host of')} «<bdi>${esc(st.room.name||'')}</bdi>».</p>
    <div class="host-transfer-actions">
      <button class="btn green" onclick="respondTransfer(${st.id},true,${st.cid||'null'},this)">${L('قبول الهوست','Accept host')}</button>
      <button class="btn host-transfer-decline" onclick="respondTransfer(${st.id},false,${st.cid||'null'},this)">${L('رفض','Decline')}</button>
    </div></div>`,'host-transfer-sheet');
}
let bannerIdx=0,bannerTimer=null,bannerDragging=false,bannerSwapToken=0;
function commLogo(c,size=56){
  if(c.logo)return `<span class="comm-card-logo" style="position:relative;top:auto;inset-inline-start:auto;width:${size}px;height:${size}px;display:inline-block"><img decoding="async" src="${c.logo}" alt=""></span>`;
  return commIcon(c,size);
}
function commCoverBg(c){
  const img=c.cover;
  if(img)return `background-image:url(${img});background-size:cover;background-position:center`;
  if(c.official){const P=officialPalette(c);return identityRuckus()
    ?`background:linear-gradient(165deg,${P.primary} 0%,${P.primary} 38%,${P.dark} 100%)`
    :`background:linear-gradient(150deg,${P.g})`;}
  if(c.saudi)return '';
  return `background:linear-gradient(155deg,${esc(c.color||'#5b3df0')},${c.themePreset&&c.themeGradient?esc(c.themeGradient):'#171233'} 78%)`;
}
function commCardHtml(c,extra=''){
  const active=Math.max(0,+c.online||0);
  const cardImg=c.cover||c.cardBanner;
  return `<div class="comm-card" ${extra} onclick="if(commSuppressClick())return;openCommunity(${c.id},null,false,'zoom')" title="${esc(commDisplayName(c))}">
    <div class="comm-card-cover ${!cardImg&&c.saudi?'sadu':!cardImg&&c.official?'official-cover official-cover-'+c.official:''}" style="${cardImg&&cssUrl(cardImg)?`background-image:url('${cssUrl(cardImg)}');background-size:cover;background-position:center`:commCoverBg(c)}">${!cardImg&&(c.saudi||c.official)?bannerScene(c,{noChip:true}):''}</div>
    <span class="comm-card-logo${c.official&&identityRuckus()?' official-center':''}" style="width:56px;height:56px">${c.logo?`<img decoding="async" src="${esc(c.logo)}" alt="" onerror="this.remove()">`:commIcon(c,56)}</span>
    <div class="comm-card-bottom${active||(c.official&&identityRuckus())?' has-active':''}"><div class="comm-card-name">${esc(commDisplayName(c))}</div>${c.official&&identityRuckus()?`<div class="comm-official-strip">${icon('star',13)} ${L('رسمي','Official','Oficial')}</div>`:active?`<div class="comm-active-strip"><span class="comm-active-dot"></span>${L('متصل','Online','En línea','Online','Онлайн')} ${active}</div>`:''}</div>
  </div>`;
}
function bannerScene(c,opts){
  /* Explore banner is fully separate from the community theme/cover:
     it renders only on Explore (opts.explore), never inside. */
  if(opts&&opts.explore&&c.banner){
    if(c.banner.includes('vg-banner-20261226'))return `<div style="position:absolute;inset:0;background-image:url(/vg-banner-poster.jpg);background-size:cover;background-position:center"><img decoding="async" src="${c.banner}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .35s" onload="this.style.opacity=1"></div>`;
    return `<div style="position:absolute;inset:0;background-image:url(${c.banner});background-size:cover;background-position:center"></div>`;}
  if(c.official){
    const P=officialPalette(c);
    if(identityRuckus()){
      /* Approved preview: section-color gradient, faint actual flag,
         ghost R, gold official chip, accent line along the bottom. */
      return `<div style="position:absolute;inset:0;overflow:hidden;background:radial-gradient(circle at 85% 12%,${P.light}59 0 64px,transparent 65px),linear-gradient(165deg,${P.primary} 0%,${P.primary} 38%,${P.dark} 100%)">
      <img decoding="async" src="${P.flag}" alt="" style="position:absolute;right:0;top:0;width:64%;height:100%;object-fit:cover;opacity:.38;-webkit-mask-image:linear-gradient(90deg,transparent,#000 48%);mask-image:linear-gradient(90deg,transparent,#000 48%)">
      <img decoding="async" src="/official-logo-${c.official}.webp?v=2" alt="" aria-hidden="true" style="position:absolute;left:50%;transform:translateX(-50%);top:10%;width:min(38vw,150px);height:min(38vw,150px);border-radius:26%;object-fit:contain;opacity:.18">
      <div style="position:absolute;inset:0;background:linear-gradient(90deg,#00000040,transparent 55%),linear-gradient(180deg,transparent 55%,#00000073)"></div>
      ${[[36,26],[92,16],[160,30],[238,18],[322,28],[372,14]].map(q=>`<span style="position:absolute;left:${q[0]/4}%;top:${q[1]/1.5}%;width:7px;height:7px;background:#f5c542;opacity:.8;transform:rotate(45deg)"></span>`).join('')}
      ${opts&&(opts.header||opts.noChip)?'':`<span class="official-chip" style="position:absolute;top:12px;right:12px">${P.chip}</span>`}
      <div style="position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,transparent,${P.accent} 22%,${P.accent} 78%,transparent);box-shadow:0 0 12px ${P.accent}88"></div>
    </div>`;
    }
    return `<div style="position:absolute;inset:0;overflow:hidden;background:linear-gradient(150deg,${P.g})">
    <img decoding="async" src="${P.flag}" alt="" style="position:absolute;right:0;top:0;width:64%;height:100%;object-fit:cover;opacity:.6;-webkit-mask-image:linear-gradient(90deg,transparent,#000 48%);mask-image:linear-gradient(90deg,transparent,#000 48%)">
    <div style="position:absolute;inset:0;background:linear-gradient(90deg,#00000059,transparent 55%),linear-gradient(180deg,transparent 55%,#00000073)"></div>
    ${[[36,26],[92,16],[160,30],[238,18],[322,28],[372,14]].map(q=>`<span style="position:absolute;left:${q[0]/4}%;top:${q[1]/1.5}%;width:7px;height:7px;background:#f5c542;opacity:.8;transform:rotate(45deg)"></span>`).join('')}
    ${opts&&opts.header?'':`<span class="official-chip" style="position:absolute;top:12px;inset-inline-start:12px">${P.chip}</span>`}
    <div style="position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,transparent,#f5c542 22%,#ffe9a8 50%,#f5c542 78%,transparent);box-shadow:0 0 12px ${P.glow}88"></div>
  </div>`;}
  if(c.saudi)return `<svg viewBox="0 0 400 150" style="position:absolute;inset:0;width:100%;height:100%" preserveAspectRatio="xMidYMid slice">
   <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1040"/><stop offset=".6" stop-color="#3b1450"/><stop offset="1" stop-color="#5b1a3a"/></linearGradient></defs>
   <rect width="400" height="150" fill="url(#sky)"/>
   ${[[30,22],[80,14],[150,26],[230,16],[320,24],[370,12],[120,40],[280,42]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.6" fill="#ffe9a8"/>`).join('')}
   <path d="M338 18a17 17 0 1 0 12 29 13.5 13.5 0 1 1-12-29z" fill="#f7d774"/>
   <g fill="#2a1a3e"><rect x="292" y="62" width="17" height="88"/><path d="M292 62l8.5-16 8.5 16z"/><rect x="318" y="76" width="13" height="74"/><rect x="262" y="88" width="12" height="62"/></g>
   <g fill="#ffd98a">${[[297,78],[303,92],[297,108],[322,92],[266,104]].map(p=>`<rect x="${p[0]}" y="${p[1]}" width="3.4" height="4.6"/>`).join('')}</g>
   <g fill="#4a2c20"><path d="M28 150V96l14-9 14 9v54z"/><path d="M56 150V84l16-11 16 11v66z"/><path d="M88 150v-42l12-8 12 8v42z"/></g>
   <g fill="#ffca7a">${[[38,112],[66,102],[78,118],[96,122],[48,128]].map(p=>`<rect x="${p[0]}" y="${p[1]}" width="4" height="6"/>`).join('')}</g>
   <g stroke="#173d26" stroke-width="4" fill="none" stroke-linecap="round"><path d="M138 150v-34M138 116q-16-12-28-8M138 116q0-17 10-24M138 116q16-11 27-6"/><path d="M232 150v-28M232 122q-14-10-24-7M232 122q1-15 9-21M232 122q14-9 23-5"/></g>
   <rect y="146" width="400" height="4" fill="#170d28"/>
   <g fill="#7dd3fc" opacity=".9"><circle cx="196" cy="52" r="7"/><circle cx="214" cy="38" r="5"/><circle cx="182" cy="34" r="4"/></g>
   <g fill="#fff"><circle cx="194" cy="52" r="1.3"/><circle cx="198.5" cy="52" r="1.3"/><circle cx="203" cy="52" r="1.3"/></g>
  </svg>`;
  return `<div style="position:absolute;inset:0;background:linear-gradient(140deg,${esc(c.color)},#241a52 75%)"></div>
   <div style="position:absolute;inset-inline-end:14px;top:12px;font-size:calc(52px*var(--fs,1));opacity:.9">${commIconInner(c,64)}</div>
   <div style="position:absolute;width:130px;height:130px;border-radius:50%;background:#ffffff14;inset-inline-end:-30px;bottom:-60px"></div>`;
}

/* Rotate the discover banner in place: swapping one node instead of
   re-rendering the whole page keeps scroll position, horizontal rows and
   already-loaded images untouched, and needs no network round-trip. */
function homeBannerInner(c){
  // Banner image only: no name/tagline/member-count overlay on explore.
  return bannerScene(c,{explore:true});
}
function showHomeBanner(i,manual=false,dir=0){
  const comms=exploreBannerComms(boot&&boot.communities||[]);
  const el=document.getElementById('homeBanner');
  if(!el||!comms.length)return;
  if(manual&&bannerTimer&&bannerTimer.reset)bannerTimer.reset();
  bannerIdx=((i%comms.length)+comms.length)%comms.length;
  const c=comms[bannerIdx];
  const token=++bannerSwapToken;
  const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const swap=()=>{
    if(token!==bannerSwapToken)return;
    el.innerHTML=homeBannerInner(c);el.setAttribute('aria-label',c.name||'');el.onclick=()=>openCommunity(c.id,null,false,'zoom');
    if(dir&&!reduced){
      // New banner enters from the side the swipe came from.
      el.style.transition='none';
      el.style.transform=`translateX(${dir*72}px)`;el.style.opacity='.25';
      requestAnimationFrame(()=>{if(token!==bannerSwapToken)return;
        el.style.transition='transform .28s cubic-bezier(.22,.9,.3,1),opacity .28s ease';
        el.style.transform='translateX(0)';el.style.opacity='1';});
    }else{
      el.style.transition='opacity .28s ease';
      el.style.transform='';el.style.opacity='1';
    }
  };
  /* Auto-rotation waits until the next banner image is actually loaded,
     so the current banner stays up instead of swapping to a blank. */
  if(!manual&&!dir&&c.banner&&!reduced){
    const pre=new Image();pre.fetchPriority='high';
    let done=false;const go=()=>{if(done)return;done=true;
      el.style.transition='opacity .28s ease';el.style.transform='';el.style.opacity='.25';setTimeout(swap,160);};
    pre.onload=go;pre.onerror=go;pre.src=c.banner;
    if(pre.complete)go();else setTimeout(go,4000);
  }
  else if(reduced)swap();
  else if(dir){
    el.style.transition='transform .18s ease-in,opacity .18s ease-in';
    el.style.transform=`translateX(${-dir*72}px)`;el.style.opacity='.25';
    setTimeout(swap,170);
  }
  else{el.style.transition='opacity .28s ease';el.style.transform='';el.style.opacity='.25';setTimeout(swap,160);}
  document.querySelectorAll('#homeBannerDots span').forEach(d=>{
    const on=+d.dataset.i===bannerIdx;
    d.style.width=on?'18px':'7px';d.style.background=on?'#2ea6ff':'#ffffff33';});
}
/* Swipe the discover banner left/right to change it by hand: the banner
   follows the finger, a committed swipe slides to the next (swipe left)
   or previous (swipe right) banner and resets the 4.5s auto-rotate timer.
   touch-action:pan-y keeps vertical page scrolling native, a mostly
   vertical drag is handed back to the page, taps still open the community,
   and the click after a real swipe is swallowed. Starting within 28px of
   a screen edge is left to the edge swipe-back gesture. */
function bindHomeBannerSwipe(){
  const el=document.getElementById('homeBanner');
  const comms=(boot&&boot.communities||[]).filter(c=>!c.archived);
  if(!el||comms.length<2)return;
  let active=false,claimed=false,pid=null,x0=0,y0=0,dx=0,points=[],suppressClickUntil=0;
  const reduced=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    e.stopPropagation();
    active=true;claimed=false;pid=e.pointerId;x0=e.clientX;y0=e.clientY;dx=0;
    points=[{x:e.clientX,t:Date.now()}];
  },{passive:true});
  el.addEventListener('pointermove',e=>{
    if(!active||e.pointerId!==pid)return;
    e.stopPropagation();
    dx=e.clientX-x0;const dy=e.clientY-y0;
    points.push({x:e.clientX,t:Date.now()});
    if(points.length>8)points.shift();
    if(!claimed){
      if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){active=false;return;}
      if(Math.abs(dx)<10)return;
      claimed=true;bannerDragging=true;
      try{el.setPointerCapture(pid);}catch(err){}
    }
    if(e.cancelable)e.preventDefault();
    if(!reduced()){
      const drag=Math.max(-56,Math.min(56,dx*0.45));
      el.style.transition='none';
      el.style.transform=`translateX(${drag}px)`;
      el.style.opacity=String(1-Math.min(.3,Math.abs(drag)/600));
    }
  },{passive:false});
  const finish=cancelled=>{
    if(!active)return;
    active=false;
    if(!claimed)return;
    claimed=false;bannerDragging=false;
    suppressClickUntil=Date.now()+350;
    const first=points[0],last=points[points.length-1];
    const velocity=last&&first&&last.t>first.t?(last.x-first.x)/(last.t-first.t):0;
    const commit=!cancelled&&(Math.abs(dx)>=48||(Math.abs(dx)>=28&&Math.abs(velocity)>.45&&Math.sign(velocity)===Math.sign(dx)));
    if(commit){
      const dir=dx<0?1:-1; // swipe left = next, swipe right = previous
      showHomeBanner(bannerIdx+dir,true,dir);
    }else if(!reduced()){
      el.style.transition='transform .24s cubic-bezier(.22,.9,.3,1),opacity .24s ease';
      el.style.transform='translateX(0)';el.style.opacity='1';
    }else{el.style.transform='';el.style.opacity='1';}
  };
  el.addEventListener('pointerup',()=>finish(false),{passive:true});
  el.addEventListener('pointercancel',()=>finish(true),{passive:true});
  el.addEventListener('click',e=>{
    if(Date.now()<suppressClickUntil){e.preventDefault();e.stopPropagation();}
  },true);
  el.addEventListener('dragstart',e=>e.preventDefault());
  el.addEventListener('touchmove',e=>{if(active&&e.cancelable){const t=e.touches&&e.touches[0];if(t&&Math.abs(t.clientX-x0)>=Math.abs(t.clientY-y0))e.preventDefault();}},{passive:false});
}
async function renderDiscover(){
  if(isCommunityLocked())return openCommunity(lockedCommunityId,commTab||'trend',true);
  await refreshBoot();syncGlobalNav();recordScreen({type:'tab',tab:'discover'});
  const comms=boot.communities.filter(c=>!c.archived);
  const bannerComms=exploreBannerComms(comms);
  bannerComms.forEach(x=>{const im=new Image();im.fetchPriority='high';im.src=x.banner;});
  if(bannerIdx>=bannerComms.length)bannerIdx=0;
  const c=bannerComms[bannerIdx];
  const chatsUnread=boot.unread||0;
  const navChats=document.querySelector('#nav button[data-tab="chats"]');
  if(navChats)navChats.innerHTML=`<span class="ic" style="position:relative">${plainIcon('chat',26)}${chatsUnread?'<span class="badge-n" style="top:-2px;inset-inline-start:14px">●</span>':''}</span>${t('chats')}`;
  const mine=comms.filter(x=>x.joined);
  const activityScore=c=>(c.activity||0)*10+(c.uniqueActive7||0)*3+(c.recentPosts7||0)*2+(c.recentMessages7||0)+(c.recentCheckins7||0)*2+(c.online||0)*2+(c.members||0)*0.1;
  const mostActive=comms.slice().sort((a,b)=>activityScore(b)-activityScore(a)).slice(0,12);
  const myCategories=new Set(mine.map(c=>c.category).filter(Boolean));
  const suggested=comms.filter(c=>!c.joined&&!c.banned&&!mostActive.some(m=>m.id===c.id))
    .sort((a,b)=>((myCategories.has(b.category)?25:0)+activityScore(b))-((myCategories.has(a.category)?25:0)+activityScore(a)))
    .slice(0,12);
  const exploreRow=(title,iconName,list,emptyText,target)=>`
   <h2 class="explore-sec">${icon(iconName,19)} ${title}</h2>
   ${list.length?`<div class="explore-row"${target?` data-assistant="${target}"`:''}>${list.map(c=>`<div class="feat-wrap">${commCardHtml(c)}</div>`).join('')}</div>`
     :`<p class="explore-empty"${target?` data-assistant="${target}"`:''}>${emptyText}</p>`}`;
  view.innerHTML=`
  <div style="background:radial-gradient(circle at 88% 30%,#7c5cff26 0 70px,transparent 71px),radial-gradient(circle at 6% 62%,#7c5cff20 0 90px,transparent 91px),radial-gradient(circle at 92% 86%,#2ea6ff1c 0 60px,transparent 61px);min-height:100vh">
   <h1 class="rk-home-brand" style="text-align:center;font-size:calc(17px*var(--fs,1));padding:calc(14px + var(--sat)) 0 9px"><span class="rk-wordmark" dir="ltr"><span class="ruckus-brand-img" aria-hidden="true"></span><span class="rk-wordmark-rest" aria-hidden="true">uckus</span><span class="rk-wordmark-legacy">Saudimino</span></span></h1>
   <div class="gc-top" style="padding-top:2px">
     <button type="button" aria-label="${L('بروفايلي','My profile','Mi perfil')}" onclick="openGlobalProfile(${me.id})" style="background:none;border:0;padding:0;cursor:pointer;flex:none">${avatar(me.globalProfile?{...me,name:me.globalProfile.name,avatar:me.globalProfile.avatar,accent:me.globalProfile.accent}:me,40,'',{frame:true})}</button>
     <div class="uni-search"><button type="button" class="uni-search-main" onclick="openSearch()">${icon('search',20)}<span>${t('searchPh')}</span></button>${languageSwitcherHtml()}</div>
     ${globalRefreshBtn()}
     <button class="icon-btn search-plain-btn" title="${L('تغيير الثيم','Change theme')}" aria-label="${L('تغيير الثيم','Change theme')}" onclick="openThemePicker()" style="color:#ec4899">${plainIcon('palette',26)}</button>
     <button class="icon-btn search-plain-btn" onclick="openNotifications()">${plainIcon('bell',26)}${notifCountBadge(boot.unread)}</button>
   </div>
   ${exploreRow(L('أكثر المنتديات تفاعلًا','Most active communities'),'flame',mostActive,L('لا مجتمعات بعد','No communities yet'))}
   ${c?`<div id="homeBanner" role="button" aria-label="${esc(commDisplayName(c))}" style="margin:12px;border-radius:8px;overflow:hidden;position:relative;aspect-ratio:16/7.7;cursor:pointer;transition:opacity .28s ease" onclick="openCommunity(${c.id})">
     ${bannerScene(c,{explore:true})}</div>
   <div id="homeBannerDots" style="display:flex;gap:5px;justify-content:center;margin-top:-4px">
     ${bannerComms.map((x,i)=>`<span data-i="${i}" onclick="showHomeBanner(${i},true,${i}>bannerIdx?1:${i}<bannerIdx?-1:0)" style="width:${i===bannerIdx?18:7}px;height:7px;border-radius:8px;background:${i===bannerIdx?'#2ea6ff':'#ffffff33'};cursor:pointer;transition:width .3s ease,background-color .3s ease"></span>`).join('')}
   </div>`:''}
   ${fakeAdCardHtml('explore')}
   ${exploreRow(L('مجتمعات مقترحة لك','Suggested communities for you'),'sparkles',suggested,L('انضممت لكل المجتمعات المتاحة — ما فيه اقتراحات جديدة الحين','You joined every available community — no new suggestions right now'),'suggested')}
   <h2 class="sec">${icon('star',18)} ${L('مجتمعات مميزة','Featured communities')}</h2>
   <div class="hscroll">${(boot.featuredCommunities||[]).map(f=>typeof f==='object'?f:(boot.communities||[]).find(c=>c.id===f)).filter(c=>c&&!mostActive.some(m=>m.id===c.id)&&!suggested.some(m=>m.id===c.id)).map(c=>`<div class="feat-wrap">${commCardHtml(c)}</div>`).join('')||`<p class="muted">${L('لا مجتمعات مميزة بعد','No featured communities yet')}</p>`}</div>
   ${section!=='ar'?'':'<div class="explore-dua" data-no-i18n dir="rtl" lang="ar">اللهم اجعل هذا بلدًا آمنًا</div>'}
  </div>`;
  bindPosts(()=>renderDiscover());
  bindHomeBannerSwipe();
  if(bannerComms.length>1)bannerTimer=every(4500,()=>{if(tab==='discover'&&!isCommunityLocked()&&!document.hidden&&!bannerDragging)showHomeBanner(bannerIdx+1);});
}
function publishSomething(){
  if(isCommunityLocked())return toggleCreateMenu(lockedCommunityId);
  const mine=(boot.communities||[]).filter(c=>c.joined&&!c.archived);
  if(mine.length)toggleCreateMenu(mine[0].id);
 else{toast('انضم لمجتمع أولًا عشان تنشر');setTab('communities');}
}
function commCard(c){return commCardHtml(c);}
let checkinCelebration=null;
function stopCheckinCelebration(){
  if(!checkinCelebration)return;
  clearTimeout(checkinCelebration.timer);
  if(checkinCelebration.overlay)checkinCelebration.overlay.remove();
  checkinCelebration=null;
}
// Confetti burst of riyal coins, stars and colored pieces around the
// check-in button, with a reward banner. Pointer-events:none throughout,
// so it never blocks browsing; reduced motion gets a calm banner only.
function celebrateCheckin(rect,reward,streak){
  stopCheckinCelebration();
  const state={overlay:null,timer:null};
  checkinCelebration=state;
  try{
    const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const overlay=document.createElement('div');overlay.className='checkin-celebration';overlay.setAttribute('aria-hidden','true');
    state.overlay=overlay;
    const cx=rect?rect.left+rect.width/2:window.innerWidth/2;
    const cy=rect?rect.top+rect.height/2:window.innerHeight*0.3;
    if(!reduced){
      const colors=['#22c55e','#f5c542','#a855f7','#38bdf8','#fb7185','#4ade80'];
      const total=26;
      for(let i=0;i<total;i++){
        const kind=i%3;let el;
        if(kind===0&&reward>0){el=document.createElement('img');el.className='checkin-particle coin';el.src=RIYAL_COIN;el.alt='';const s=18+(i%4)*3;el.style.width=el.style.height=s+'px';}
        else if(kind===1){el=document.createElement('i');el.className='checkin-particle star';const s=13+(i%3)*4;el.style.width=el.style.height=s+'px';el.style.background=colors[i%colors.length];}
        else{el=document.createElement('i');el.className='checkin-particle confetti';el.style.width=(6+(i%3)*2)+'px';el.style.height=(10+(i%4)*3)+'px';el.style.background=colors[(i+2)%colors.length];}
        const angle=(Math.PI*2*i)/total+(Math.random()-.5)*.35;
        const dist=58+Math.random()*78;
        const dx=Math.cos(angle)*dist,dy=Math.sin(angle)*dist*.82+46; // gravity settle
        el.style.left=cx+'px';el.style.top=cy+'px';
        el.style.setProperty('--mx',(dx*.72)+'px');
        el.style.setProperty('--my',(dy*.55-34)+'px');
        el.style.setProperty('--dx',dx+'px');
        el.style.setProperty('--dy',dy+'px');
        el.style.setProperty('--rot',((i%2?1:-1)*(140+Math.random()*260))+'deg');
        el.style.setProperty('--dur',(950+Math.random()*450)+'ms');
        el.style.setProperty('--delay',Math.round(Math.random()*90)+'ms');
        overlay.appendChild(el);
      }
    }
    const banner=document.createElement('div');banner.className='checkin-banner';
    banner.style.left=Math.min(Math.max(cx,120),window.innerWidth-120)+'px';
    banner.style.top=Math.max(cy,86)+'px';
    banner.innerHTML=esc(L('تم تسجيل حضورك!','Checked in!','¡Registro hecho!'))
      +(reward>0?' +'+reward+' '+esc(L('ريالات','coins','monedas'))
        :`<small>${esc(L('ريالات الحضور مرة واحدة باليوم','Check-in coins are once a day','Las monedas de registro son una vez al día'))}</small>`)
      +(streak?`<small>${icon('flame',12)} ${esc(L('سلسلة الحضور','Check-in streak','Racha de registro'))}: ${streak} ${esc(L('يوم','days','días'))}</small>`:'');
    overlay.appendChild(banner);
    document.body.appendChild(overlay);
    state.timer=setTimeout(()=>{if(checkinCelebration===state)stopCheckinCelebration();},2400);
  }catch(e){}
  return state;
}
async function doCheckin(id,btn){
  if(btn&&btn.dataset.busy)return;
  const prevCoins=me?me.coins:0;
  if(btn){btn.dataset.busy='1';btn.disabled=true;btn.classList.add('pressing','busy');}
  try{if(typeof primeDonationAudio==='function')primeDonationAudio();}catch(e){}
  try{
    const d=await post(`/api/communities/${id}/checkin`);
    me.coins=d.coins;
    const reward=typeof d.reward==='number'?d.reward:Math.max(0,d.coins-prevCoins);
    const rect=btn&&btn.isConnected?btn.getBoundingClientRect():null;
    // Morph the green button into the popping green check in place.
    let doneEl=null;
    if(btn&&btn.isConnected&&btn.classList.contains('comm-checkin-btn')){
      doneEl=document.createElement('span');
      doneEl.className='comm-checkin-done pop';
      doneEl.title=L('حضرت','Checked in');doneEl.setAttribute('aria-label',L('حضرت','Checked in'));
      doneEl.innerHTML=icon('check',17,'#ffffff');
      btn.replaceWith(doneEl);
      /* The check pops where the button was (above the name), then glides
         down to sit beside the community name, as it used to. */
      setTimeout(()=>{
        try{
          if(!doneEl.isConnected)return;
          const wrap=doneEl.closest('.comm-id-name-wrap');
          const line=wrap&&wrap.querySelector('.comm-id-name-line');
          if(!line||doneEl.parentElement===line)return;
          const from=doneEl.getBoundingClientRect();
          line.appendChild(doneEl);
          const to=doneEl.getBoundingClientRect();
          const dx=from.left-to.left,dy=from.top-to.top;
          if((dx||dy)&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&doneEl.animate){
            doneEl.classList.remove('pop');
            doneEl.animate([
              {transform:`translate(${dx}px,${dy}px) scale(1.15)`},
              {transform:'translate(0,0) scale(1)'}
            ],{duration:560,easing:'cubic-bezier(.22,.9,.3,1.15)'});
          }
        }catch(e){}
      },520);
    }else if(btn&&btn.isConnected){
      btn.classList.remove('pressing','busy');btn.classList.add('done');
      btn.innerHTML=icon('check',14)+' '+L('حضرت','Checked in');
      doneEl=btn;
    }
    const capsule=document.querySelector('.comm-coins-capsule');
    if(capsule)capsule.innerHTML=`<img decoding="async" src="${RIYAL_COIN}" alt="">${me.coins}`;
    celebrateCheckin(rect,reward,d.streak);
    try{if(typeof playCoinSound==='function')playCoinSound();}catch(e){}
    // Refresh after the celebration; skip if the user already navigated away.
    setTimeout(()=>{if(!doneEl||doneEl.isConnected)render();},2350);
  }catch(e){
    if(btn&&btn.isConnected){btn.disabled=false;delete btn.dataset.busy;btn.classList.remove('pressing','busy');btn.classList.add('shake');setTimeout(()=>btn.classList.remove('shake'),450);}
    toast(e.message);
  }
}
async function joinComm(id){
  if(!me){guestGoAuth('signup');return;}
  try{const d=await post(`/api/communities/${id}/join`,{invitedBy:new URLSearchParams(location.search).get('by')||localStorage.getItem('rk-invited-by')||''});
  if(d.pending){
    toast(L('انرسل طلب انضمامك، بانتظار موافقة القائد','Your join request was sent, waiting for leader approval'));
    await refreshBoot().catch(()=>{});
    /* Stay in the preview with the pending state on the join bar. */
    if(isPreviewing(id))openCommunity(id,commTab||'trend',true);
    else openCommunity(id,null,false,'zoom');
    return;}
    previewCommunityId=null;
    await refreshBoot().catch(()=>{});
    /* No join animation (user request): open the community directly;
       the welcome-message sheet alone greets the new member. */
    openCommunity(id,null,false,'zoom');
 }catch(e){toast(e.message);}
}
async function renderCommunities(){
  if(isCommunityLocked())return openCommunity(lockedCommunityId,commTab||'trend',true);
  await refreshBoot();syncGlobalNav();recordScreen({type:'tab',tab:'communities'});
  const mine=(boot.myCommunities&&boot.myCommunities.length?boot.myCommunities:boot.communities.filter(c=>c.joined)).filter(c=>c.joined&&!c.archived);
  const mineIds=new Set(mine.map(c=>c.id));
  const others=boot.communities.filter(c=>!c.joined&&!mineIds.has(c.id));
  view.innerHTML=topbar()+`
  <div class="row" style="padding:4px 12px"><h2 class="sec grow" style="margin:0">مجتمعاتي</h2>
  <button class="btn green" style="flex:1;max-width:340px" onclick="checkinAll()">${L('تسجيل حضور للكل','Check in to all','Registrar en todos','Check-in em todas','Отметиться везде')}</button></div>
  <div class="comm-grid">${mine.map(c=>commCardHtml(c,`onpointerdown="commLongPressStart(event,${c.id})" onpointerup="commLongPressCancel()" onpointercancel="commLongPressCancel()" onpointerleave="commLongPressCancel()" oncontextmenu="event.preventDefault();openCommMenu(${c.id})"`)).join('')}<button type="button" class="comm-new-card" onclick="openCreateCommunity()"><span class="plus">+</span>${L('مجتمع جديد','New community')}</button></div>
  ${mine.length?'':'<p class="muted" style="padding:2px 14px">ما انضميت لأي مجتمع بعد</p>'}
  ${others.length?`<h2 class="sec">اكتشف مجتمعات</h2><div class="comm-grid">${others.map(commCard).join('')}</div>`:''}`;
}
async function checkinAll(){const d=await post('/api/checkin-all');me.coins=d.coins;toast(d.count?L('سجلت حضورك في '+d.count+' مجتمع'+(d.reward?' +'+d.reward+' ريالات':' — ريالات الحضور مرة واحدة باليوم'),'Checked in to '+d.count+' communities'+(d.reward?' +'+d.reward+' coins':' — check-in coins are once a day'),'Registro en '+d.count+' comunidades'+(d.reward?' +'+d.reward+' monedas':' — las monedas de registro son una vez al día')):L('حضورك مسجل اليوم خلاص','Already checked in today','Ya registraste hoy'));render();}
let commPressTimer=null,commPressMove=null,commPressAt=0,commMenuCid=null,commReorderIds=[];
function commSuppressClick(){return Date.now()-commPressAt<700;}
function commLongPressStart(ev,cid){
  if(ev.target.closest('button'))return;
  commLongPressCancel();
  const x=ev.clientX,y=ev.clientY;
  const move=e=>{if(Math.hypot(e.clientX-x,e.clientY-y)>12)commLongPressCancel();};
  commPressMove=move;document.addEventListener('pointermove',move,{passive:true});
  commPressTimer=setTimeout(()=>{document.removeEventListener('pointermove',move);commPressMove=null;commPressAt=Date.now();if(navigator.vibrate)navigator.vibrate(12);openCommMenu(cid);},500);
}
function commLongPressCancel(){if(commPressTimer){clearTimeout(commPressTimer);commPressTimer=null;}if(commPressMove){document.removeEventListener('pointermove',commPressMove);commPressMove=null;}}
function openCommMenu(cid){
  commMenuCid=cid;commPressAt=Date.now();
  const c=(boot.myCommunities||[]).find(x=>x.id===cid)||boot.communities.find(x=>x.id===cid);
  openSheet(`<div class="comm-menu-group">
    <button class="comm-menu-row" onclick="closeSheet();openCommunityInfo(${cid})">${L('التفاصيل','Details')}</button>
    <button class="comm-menu-row" onclick="openCommReorder()">${L('إعادة الترتيب','Reorder')}</button>
    <button class="comm-menu-row danger" onclick="leaveCommunityFromMenu(${cid})">${L('مغادرة هذا المجتمع','Leave This Community')}</button>
  </div>
  <button class="comm-menu-cancel" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,'comm-menu-sheet');
}
function openCommReorder(){
  const mine=(boot.myCommunities&&boot.myCommunities.length?boot.myCommunities:boot.communities.filter(c=>c.joined)).filter(c=>c.joined&&!c.archived);
  commReorderIds=mine.map(c=>c.id);
  commReorderRender();
}
function commReorderRender(){
  const byId=new Map((boot.myCommunities||boot.communities).map(c=>[c.id,c]));
  openSheet(`<h3>${L('إعادة ترتيب مجتمعاتي','Reorder my communities')}</h3>
  <p class="muted" style="font-size:calc(12px*var(--fs,1));margin-bottom:6px">${L('حرّك كل مجتمع بالأسهم ثم احفظ الترتيب.','Move each community with the arrows, then save the order.')}</p>
  ${commReorderIds.map((id,i)=>{const c=byId.get(id);if(!c)return '';return `<div class="comm-reorder-row">${commLogo(c,38)}<b>${esc(commDisplayName(c))}</b>
    <button class="comm-reorder-btn" ${i===0?'disabled':''} onclick="commReorderMove(${i},-1)" aria-label="up">↑</button>
    <button class="comm-reorder-btn" ${i===commReorderIds.length-1?'disabled':''} onclick="commReorderMove(${i},1)" aria-label="down">↓</button></div>`;}).join('')||`<p class="muted">${L('لا مجتمعات بعد','No communities yet')}</p>`}
  <button class="btn primary block" style="margin-top:12px" onclick="commReorderSave()">${L('حفظ الترتيب','Save order')}</button>
  <button class="btn block" style="margin-top:8px" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`);
}
function commReorderMove(i,dir){
  const j=i+dir;if(j<0||j>=commReorderIds.length)return;
  [commReorderIds[i],commReorderIds[j]]=[commReorderIds[j],commReorderIds[i]];
  commReorderRender();
}
async function commReorderSave(){
  try{
    await post('/api/communities/order',{order:commReorderIds});
    await refreshBoot();closeSheet();toast(L('انحفظ ترتيب مجتمعاتك','Your community order was saved'));
    renderCommunities();
  }catch(e){toast(e.message);}
}
function openLeaveCommunityConfirm(cid,fromMenu){
  openSheet(`<h3>${L('هل انت متاكد من المغادرة ؟','Are you sure you want to leave?','¿Seguro que quieres salir?','Tem certeza de que quer sair?','Вы уверены, что хотите выйти?')}</h3>
    <div class="upe-card pad">
    <button class="btn confirm-red" onclick="closeSheet();${fromMenu?'leaveCommunityFromMenuNow':'leaveCommunityMembershipNow'}(${cid})">${L('تأكيد','Confirm','Confirmar','Confirmar','Подтвердить')}</button>
    <button class="btn confirm-cancel" onclick="closeSheet()">${L('عودة','Back','Volver','Voltar','Назад')}</button></div>`,'upe-sheet',true);
}
function leaveCommunityFromMenu(cid){
  const c=(boot.myCommunities||[]).find(x=>x.id===cid)||boot.communities.find(x=>x.id===cid);
  if(c&&c.role==='agent'){toast(L('وكيل المجتمع ما يقدر يغادر قبل نقل الوكالة من RCM','The agent cannot leave before transferring agency from RCM'));return;}
  openLeaveCommunityConfirm(cid,true);
}
async function leaveCommunityFromMenuNow(cid){
  try{
    await post(`/api/communities/${cid}/leave`);
    await refreshBoot();closeSheet();toast(L('غادرت المجتمع','You left the community'));
    renderCommunities();
  }catch(e){toast(e.message);}
}
/* Create-community wizard: lazy chunk. CC state stays here because
   its inline handlers assign CC.* before the chunk's functions run. */
let __createCommChunkPromise=null;
function loadCreateCommChunk(){
  if(window.__createCommChunk)return Promise.resolve(window.__createCommChunk);
  if(!__createCommChunkPromise)__createCommChunkPromise=loadLazyChunk('/chunk/createcomm.js?v=1','__createCommChunk',{retry:()=>loadCreateCommChunk()})
    .catch(e=>{__createCommChunkPromise=null;throw e;});
  return __createCommChunkPromise;
}
async function openCreateCommunity(){const c=await loadCreateCommChunk();return c.openCreateCommunity();}
let CC=null;
function pollOptionKey(v){return String(v||'').replace(/[\u200B-\u200F\uFEFF]/g,'').replace(/\s+/g,' ').trim().normalize('NFC').toLocaleLowerCase();}
function hasDuplicatePollOptions(options){const seen=new Set();for(const o of options||[]){const k=pollOptionKey(o);if(!k)continue;if(seen.has(k))return true;seen.add(k);}return false;}
const duplicatePollOptionsMsg=()=>L('خيارات الاستطلاع مكررة — لازم تكون مختلفة','Poll options are repeated — they must be different','Las opciones de la encuesta se repiten: deben ser distintas','As opções da enquete estão repetidas — precisam ser diferentes','Варианты опроса повторяются — они должны быть разными');
function pollMetaText(p,total){
  const votes=L(`${total} ${total===1?'صوت':'أصوات'}`,`${total} ${total===1?'vote':'votes'}`,`${total} ${total===1?'voto':'votos'}`,`${total} ${total===1?'voto':'votos'}`,`${total} ${ruPlural(total,'голос','голоса','голосов')}`);
  if(p.pollClosed)return votes+' • '+L('انتهى الاستطلاع','Poll ended','Encuesta terminada','Enquete encerrada','Опрос завершён');
  if(!p.pollEndsAt)return votes;
  const ms=Math.max(0,p.pollEndsAt-Date.now());
  const days=Math.ceil(ms/864e5);
  const left=ms>=864e5
    ?L(`${days} ${days===1?'يوم متبقٍ':'أيام متبقية'}`,`${days} ${days===1?'day left':'days left'}`,`${days} ${days===1?'día restante':'días restantes'}`,`${days} ${days===1?'dia restante':'dias restantes'}`,`Осталось ${days} ${ruPlural(days,'день','дня','дней')}`)
    :pollTimeLeft(p);
  return votes+' • '+left;
}
function pollOptionsHtml(p){
  const total=(p.options||[]).reduce((sum,o)=>sum+(o.votes||0),0);
  const voted=(p.myChoice!=null&&p.myChoice>=0)||!!p.pollClosed;
  const rows=(p.options||[]).map((o,i)=>{
    const pct=total?Math.round((o.votes||0)/total*100):0;
    const img=p.optionImages&&p.optionImages[i];
    return `<button type="button" class="poll-row ${p.myChoice===i?'mine':''} ${voted?'voted':''}" ${p.pollClosed?'disabled':''} title="${L('اضغط مطولًا للتصويت','Press and hold to vote','Mantén presionado para votar','Pressione e segure para votar','Удерживайте, чтобы проголосовать')}" onpointerdown="pollHoldStart(event,'post',${p.id},${i})" onpointermove="pollHoldMove(event)" onpointerup="pollHoldEnd(event)" onpointerleave="pollHoldEnd(event)" onpointercancel="pollHoldEnd(event)" onclick="event.stopPropagation()" oncontextmenu="event.preventDefault();return false" onkeydown="pollKeyStart(event,'post',${p.id},${i})" onkeyup="pollKeyEnd(event)" onblur="pollHoldEnd(event)">
      <span class="poll-thumb">${img?`<img decoding="async" src="${esc(img)}" alt="" onerror="this.remove()">`:icon('image',24)}</span>
      <span class="poll-bar"><span class="poll-fill" style="--pct:${voted?pct:100}%;width:var(--pct)"></span>${voted&&p.myChoice===i?`<span class="poll-check">${icon('check',17)}</span>`:''}<span class="poll-label" dir="auto">${esc(o.text)}</span>${voted?`<span class="poll-pct">${pct}%</span>`:''}</span>
    </button>`;
  }).join('');
  return `<div class="poll-opts">${rows}</div><div class="poll-meta">${pollMetaText(p,total)}</div>`;
}
function pollTimeLeft(p){
  if(p.pollClosed)return L('انتهى الاستطلاع — النتيجة النهائية','Poll ended — final results');
  if(!p.pollEndsAt)return '';
  const ms=p.pollEndsAt-Date.now();
  const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/3600e3),m=Math.floor(ms%3600e3/60e3);
  const left=d>0?`${d} ${L(d===1?'يوم':'أيام',d===1?'day':'days')}`:h>0?`${h} ${L('ساعة','h')}`:`${Math.max(1,m)} ${L('دقيقة','min')}`;
  return L(`ينتهي بعد ${left}`,`Ends in ${left}`);
}
function quizTopPlayersHtml(p){
  return `<section class="quiz-rankings" aria-label="${L('الترتيب','Rankings','Clasificación','Classificação','Рейтинг')}">
    <button type="button" class="quiz-rankings-title" onclick="openQuizRankings(${p.id})">${icon('crown',16)} <span>${L('الترتيب','Rankings','Clasificación','Classificação','Рейтинг')}</span></button>
  </section>`;
}
/* Quiz play/rankings/share: lazy chunk. quizSectionHtml stays here
   (post cards render it synchronously); quizPlay state stays too. */
let __quizChunkPromise=null;
function loadQuizChunk(){
  if(window.__quizChunk)return Promise.resolve(window.__quizChunk);
  if(!__quizChunkPromise)__quizChunkPromise=loadLazyChunk('/chunk/quiz.js?v=1','__quizChunk',{retry:()=>loadQuizChunk()})
    .catch(e=>{__quizChunkPromise=null;throw e;});
  return __quizChunkPromise;
}
async function openQuizRankings(pid){const c=await loadQuizChunk();return c.openQuizRankings(pid);}
async function startQuiz(pid){const c=await loadQuizChunk();return c.startQuiz(pid);}
async function shareQuizResult(pid){const c=await loadQuizChunk();return c.shareQuizResult(pid);}
function closeQuizRankings(pid){if(window.__quizChunk)return window.__quizChunk.closeQuizRankings(pid);}
let quizShareCard=null;
const quizPlay={};
const QUIZ_SECONDS=10;
function wikiCatalogStatusHtml(p){
  const cat=p.wikiCatalog||{status:'none'};
  if(cat.status==='none')return '';
  const label=cat.status==='approved'
    ?L('في الكاتالوج','In the catalog')+(cat.folderLabel?' • '+esc(cat.folderLabel):'')
    :cat.status==='pending'?L('طلب الكاتالوج معلّق عند الإدارة','Catalog request pending review')
    :L('رُفض طلب الكاتالوج','Catalog request rejected');
  return `<span class="wiki-status ${cat.status}">${label}</span>`;
}
function wikiSectionHtml(p){
  const cat=p.wikiCatalog||{status:'none'};
  return `${cat.status!=='none'?`<div style="margin-top:9px">${wikiCatalogStatusHtml(p)}</div>`:''}
   ${p.gallery&&p.gallery.length?`<div class="wiki-gallery">${p.gallery.map(g=>`<img decoding="async" src="${g}" alt="">`).join('')}</div>`:''}
   ${p.keywords&&p.keywords.length?`<div style="margin-top:9px">${p.keywords.map(k=>`<span class="kw-chip" style="margin-bottom:4px">${esc(k)}</span>`).join('')}</div>`:''}
   ${p.infoFields&&p.infoFields.length?`<table class="wiki-info-table">${p.infoFields.filter(f=>f.label||f.value)
     .map(f=>`<tr><td>${esc(f.label)}</td><td>${esc(f.value)}</td></tr>`).join('')}</table>`:''}
   ${(p.wikiContributors&&p.wikiContributors.length)?`<div class="wiki-contrib"><b>${L('المساهمون','Contributors')}:</b>${p.wikiContributors.map(u=>`<span style="display:inline-flex;align-items:center;gap:4px">${avatar(u,20)}${nameTextHtml(u)}</span>`).join('')}</div>`:''}
   ${cat.status==='approved'&&!p.wikiCatalogCopyOf?`<div style="margin-top:10px"><button class="btn" onclick="toggleWikiPin(${p.id},${p.communityId})">${icon('pin',16)} ${p.wikiPinnedByMe?L('إزالة من بروفايلي','Remove from my profile'):L('ثبّته في بروفايلي','Pin to my profile')}</button></div>`:''}`;
}
function wikiEntries(cid){
  return (commData&&commData.posts?commData.posts:[]).filter(p=>p.type==='wiki'&&p.communityId===cid&&!p.wikiCatalogCopyOf);
}
function wikiApprovedEntries(cid,includeCopies){return (commData&&commData.posts?commData.posts:[]).filter(p=>p.type==='wiki'&&p.communityId===cid&&(includeCopies||!p.wikiCatalogCopyOf)&&p.wikiCatalog&&p.wikiCatalog.status==='approved');}
function wikiEntryThumb(p,cls='wiki-entry-thumb'){
  const m=typeof trendPostMedia==='function'?trendPostMedia(p):null;
  return `<span class="${cls}">${m&&!m.video?`<img decoding="async" src="${esc(m.src)}" alt="" loading="lazy">`:icon('book',30)}</span>`;
}
function wikiStackHtml(list){
  if(!list.length)return `<span class="wiki-stack"><span class="stk">${icon('folder',26)}</span></span>`;
  return `<span class="wiki-stack">${list.slice(0,3).map(p=>{
    const m=typeof trendPostMedia==='function'?trendPostMedia(p):null;
    return `<span class="stk">${m&&!m.video?`<img decoding="async" src="${esc(m.src)}" alt="" loading="lazy">`:icon('book',24)}</span>`;}).join('')}</span>`;
}
function wikiCatalogHtml(c){
  const isAdmin=['agent','leader','curator'].includes(c.role);
  const folders=c.wikiFolders||[],approved=wikiApprovedEntries(c.id),approvedAll=wikiApprovedEntries(c.id,true),all=wikiEntries(c.id);
  const folderRow=f=>{
    const list=approvedAll.filter(p=>p.wikiCatalog.folderId===f.id);
    return `<button class="wiki-folder-row" style="${bgCss(f.background)}" onclick="openWikiFolder(${c.id},'folder',${f.id})">
      ${wikiStackHtml(list)}<b>${esc(f.label)}</b><span class="cnt">(${list.length})</span></button>`;};
  return `<div class="wiki-cat">
   <div class="wiki-cat-head" style="${bgCss(c.wikiBackground)}">
     <div class="row"><h2 class="grow"><span class="menu-ic" style="background:#f5a623">${icon('star',18)}</span>Wiki</h2>
     ${isAdmin?`<button class="icon-btn" title="${L('خيارات الويكي','Wiki options')}" aria-label="${L('خيارات الويكي','Wiki options')}" onclick="wikiCatalogMenu(${c.id})">⋯</button>`:''}</div>
     <div style="margin-top:11px"><input id="wikiQ" placeholder="${L('ابحث بالاسم أو الكلمات المفتاحية…','Search by name or keywords…')}" oninput="wikiSearch(this.value,${c.id})" style="margin:0"></div>
   </div>
   <div id="wikiCatBody">
   ${folders.map(folderRow).join('')}
   <button class="wiki-folder-row curated" onclick="openWikiFolder(${c.id},'curated',0)">
     ${wikiStackHtml(approved)}<b>${L('الكل المميز','All Curated')}</b><span class="cnt">(${approved.length})</span></button>
   <button class="wiki-folder-row" onclick="openWikiFolder(${c.id},'all',0)">
     ${wikiStackHtml(all)}<b>${L('كل المداخل','All Entries')}</b><span class="cnt">(${all.length})</span></button>
   ${c.joined?`<button class="wiki-cat-new" onclick="openWikiSubmitPicker(${c.id})">${L('أرسل مدخل الويكي حقك','Submit your wiki entry')}</button>
   <div class="wiki-cat-note">${L('شارك مجتمعك بمدخل ويكي من صنعك، وإذا قبلته الإدارة صار في الكاتالوج ويقدر الأعضاء يساهمون فيه ويثبتونه في بروفايلاتهم.','Share a wiki entry you made; once the admins approve it, it joins the catalog and members can contribute to it and pin it to their profiles.')}</div>`:''}
   </div></div>`;
}
function wikiEntryCardHtml(p){
  window._postCache=window._postCache||{};window._postCache[p.id]=p;
  return `<button class="wiki-entry-card" onclick="openWikiEntry(${p.id},${p.communityId})">
    ${wikiEntryThumb(p)}
    <span class="grow" style="min-width:0"><b style="display:block;overflow-wrap:anywhere">${esc(p.title||L('مدخل ويكي','Wiki entry'))}</b>
    <span class="muted" style="display:block;margin-top:4px">${nameTextHtml(p.author)} • ${icon('heart',13)} ${p.likes||0}</span>
    <span style="display:block;margin-top:6px">${wikiCatalogStatusHtml(p)}</span></span></button>`;
}
function wikiSearch(q,cid){
  const box=$('#wikiCatBody');if(!box)return;
  const query=(q||'').trim().toLowerCase();
  if(!query){if(box.dataset.orig)box.innerHTML=box.dataset.orig;return;}
  if(!box.dataset.orig)box.dataset.orig=box.innerHTML;
  const list=wikiEntries(cid).filter(p=>(p.title+' '+(p.keywords||[]).join(' ')+' '+(p.infoFields||[]).map(f=>f.label+' '+f.value).join(' ')).toLowerCase().includes(query));
  box.innerHTML=`<div style="padding:12px">${list.map(wikiEntryCardHtml).join('')||`<div class="muted" style="text-align:center;padding:16px">${L('لا نتائج مطابقة','No matching wiki entries')}</div>`}</div>`;
}
/* Wiki folder/entry/submissions pages: lazy chunk. The catalog and
   section HTML stay here (community tab + post cards render them
   synchronously); wikiEntryState/post-presence stay for back guards. */
let __wikiChunkPromise=null;
function loadWikiChunk(){
  if(window.__wikiChunk)return Promise.resolve(window.__wikiChunk);
  if(!__wikiChunkPromise)__wikiChunkPromise=loadLazyChunk('/chunk/wiki.js?v=1','__wikiChunk',{retry:()=>loadWikiChunk()})
    .catch(e=>{__wikiChunkPromise=null;throw e;});
  return __wikiChunkPromise;
}
async function openWikiFolder(cid,kind,folderId){const c=await loadWikiChunk();return c.openWikiFolder(cid,kind,folderId);}
async function openWikiEntry(pid,cid){const c=await loadWikiChunk();return c.openWikiEntry(pid,cid);}
async function openWikiSubmissions(cid,tab){const c=await loadWikiChunk();return c.openWikiSubmissions(cid,tab);}
let wikiEntryState=null;
/* «متصلين على المنشورات»: while a post/wiki page is open, heartbeat
   every 20s so the online strip keeps counting this viewer (45s
   server expiry); leaving the page clears it at once. */
let postPresenceTimer=null,postPresencePid=null;
function startPostPresence(pid){
  if(postPresencePid===pid&&postPresenceTimer)return;
  stopPostPresence();
  postPresencePid=pid;
  postPresenceTimer=setInterval(()=>{
    const onPage=(typeof postPageState!=='undefined'&&postPageState&&postPageState.pid===pid)
      ||(wikiEntryState&&wikiEntryState.pid===pid);
    if(!onPage){stopPostPresence(true);return;}
    if(document.hidden)return;
    post(`/api/posts/${pid}/presence`,{}).catch(()=>{});
  },20000);
}
function stopPostPresence(leave=false){
  if(postPresenceTimer)clearInterval(postPresenceTimer);
  postPresenceTimer=null;
  if(leave&&postPresencePid)post(`/api/posts/${postPresencePid}/presence`,{leave:true}).catch(()=>{});
  postPresencePid=null;
}
let wikiBgChoice='';
let wikiSubState=null;
let wikiPickState=null;
/* ===== Post comments: like + threaded replies (text or sticker, like chat) ===== */
function commentStickerHtml(cm){
  if(cm.stickerImage)return stickerArt({custom:true,image:cm.stickerImage,label:cm.body},84);
  const st=stickerById(cm.sticker);
  return st?stickerArt(st,84):esc(cm.body||'');
}
function commentItemHtml(cm,pid,cid,reply){
  return `<div class="cm-item ${reply?'cm-reply':''}" data-cm="${cm.id}">${avatar(cm.author,reply?26:30)}
   <div class="cm-main">
    <div><b>${esc(cm.author?memberDisplayName(cm.author):L('عضو','Member'))}</b>${nameBadge(cm.author)}${leftCommunityHtml(cm.author)}</div>
    ${cm.hidden?`<div class="cm-body">${L('تعليق مخفي إشرافيًا','Comment hidden by moderation')}</div>`:cm.sticker?`<div class="cm-sticker">${commentStickerHtml(cm)}</div>`:`<div class="cm-body">${esc(cm.body)}</div>`}
    <div class="cm-actions">
     <button class="cm-act ${cm.liked?'liked':''}" title="${L('إعجاب','Like')}" aria-label="${L('إعجاب','Like')}" onclick="likeComment(${pid},${cm.id},this)">${cm.liked?icon('heart',15):icon('heart-o',15)}<span>${cm.likes||0}</span></button>
     <button class="cm-act" onclick="toggleCommentReply(${pid},${cm.id},${cid},this)">${icon('chat',15)} ${L('رد','Reply')}</button>
     ${(cm.mine||cm.canModerate)?`<button class="cm-act" onclick="deleteComment(${pid},${cm.id},${cid})">${L('حذف','Delete')}</button>`:''}
     ${cm.canModerate?`<button class="cm-act" onclick="hideComment(${pid},${cm.id},${cid},${cm.hidden?1:0})">${cm.hidden?L('إظهار','Unhide'):L('إخفاء','Hide')}</button>`:''}
     <span class="cm-time">${postRelTime(cm.createdAt)}</span>
    </div>
    <div class="cm-replybox hidden" id="cmReply-${pid}-${cm.id}"></div>
   </div></div>`;
}
function commentsThreadHtml(p,cid){
  const list=p.comments||[];
  const byParent={};
  list.filter(c=>c.parentId).forEach(c=>{(byParent[c.parentId]=byParent[c.parentId]||[]).push(c);});
  const roots=list.filter(c=>!c.parentId||!list.some(x=>x.id===c.parentId));
  return roots.map(r=>commentItemHtml(r,p.id,cid,false)
    +((byParent[r.id]||[]).map(rep=>commentItemHtml(rep,p.id,cid,true)).join(''))).join('');
}
function commentComposerHtml(p,cid){
  return `<div class="row" style="margin-top:8px"><input class="cbody" placeholder="${L('اكتب تعليقًا','Write a comment')}" style="margin:0" ${isPreviewing(cid)?`onfocus="this.blur();showPreviewJoinPrompt(${cid})"`:''} onkeydown="if(event.key==='Enter')sendCardComment(${p.id},${cid},this)">
   <button class="btn primary" onclick="sendCardComment(${p.id},${cid},this)">${L('تعليق','Comment')}</button></div>`;
}
async function refreshAfterComment(pid,cid){
  if(postPageState&&postPageState.pid===pid)return openPostPage(pid,cid);
  if(wikiEntryState&&wikiEntryState.pid===pid)return openWikiEntry(pid,cid);
  try{
    const d=await api('/api/posts/'+pid,{fresh:true});
    if(d.post){window._postCache[pid]=d.post;
      document.querySelectorAll(`[data-post="${pid}"] .comments`).forEach(el=>{
        el.innerHTML=commentsThreadHtml(d.post,cid)+commentComposerHtml(d.post,cid);});
      document.querySelectorAll(`[data-post="${pid}"] .toggleC`).forEach(el=>{
        el.innerHTML=`${icon('chat',18)} ${d.post.commentsCount??(d.post.comments||[]).length}`;});
    }
  }catch(e){/* next refresh will show it */}
}
async function sendCardComment(pid,cid,el){
  if(previewGate(cid))return;
  const box=el.closest('.comments');const inp=box?box.querySelector('.cbody'):null;
  const v=inp?inp.value.trim():'';if(!v)return;
  try{await post(`/api/posts/${pid}/comments`,{body:v});if(inp)inp.value='';await refreshAfterComment(pid,cid);}
  catch(e){toast(e.message);}
}
async function deleteComment(pid,cmid,cid){
  if(!confirm(L('حذف التعليق؟','Delete this comment?')))return;
  try{await post(`/api/posts/${pid}/comments/${cmid}/delete`);await refreshAfterComment(pid,cid);}
  catch(e){toast(e.message);}
}
async function hideComment(pid,cmid,cid,hidden){
  try{await post(`/api/posts/${pid}/comments/${cmid}/${hidden?'unhide':'hide'}`);await refreshAfterComment(pid,cid);}
  catch(e){toast(e.message);}
}
async function likeComment(pid,cmid,btn){
  {const p=(window._postCache||{})[pid];if(p&&previewGate(p.communityId))return;}
  if(btn.disabled)return;btn.disabled=true;
  const was=btn.classList.contains('liked');
  const span=btn.querySelector('span');
  const paint=(liked,count)=>{btn.classList.toggle('liked',liked);
    btn.innerHTML=`${liked?icon('heart',15):icon('heart-o',15)}<span>${count}</span>`;};
  paint(!was,Math.max(0,(+span.textContent||0)+(was?-1:1)));
  try{const d=await post(`/api/posts/${pid}/comments/${cmid}/like`);paint(!!d.liked,d.likes||0);}
  catch(e){paint(was,+span.textContent||0);toast(e.message);}
  btn.disabled=false;
}
function toggleCommentReply(pid,cmid,cid,btn){
  const box=document.getElementById(`cmReply-${pid}-${cmid}`);if(!box)return;
  if(!box.classList.contains('hidden')){box.classList.add('hidden');return;}
  if(!box.innerHTML){
    box.innerHTML=`<div class="row"><input class="cm-reply-input" placeholder="${L('اكتب ردك…','Write your reply…')}" onkeydown="if(event.key==='Enter')sendCommentReply(${pid},${cmid},${cid},this)">
     <button class="cm-emoji" title="${L('رد بملصق','Reply with a sticker')}" aria-label="${L('رد بملصق','Reply with a sticker')}" onclick="toggleCommentStickers(${pid},${cmid},${cid},this)">${icon('sticker',20)}</button>
     <button class="btn primary" onclick="sendCommentReply(${pid},${cmid},${cid},this)">${L('رد','Reply')}</button></div>
     <div class="cm-sticker-row hidden"></div>`;
  }
  box.classList.remove('hidden');
  const inp=box.querySelector('.cm-reply-input');if(inp)inp.focus();
}
async function toggleCommentStickers(pid,cmid,cid,btn){
  const box=document.getElementById(`cmReply-${pid}-${cmid}`);if(!box)return;
  const row=box.querySelector('.cm-sticker-row');if(!row)return;
  if(!row.classList.contains('hidden')){row.classList.add('hidden');return;}
  row.classList.remove('hidden');
  if(row.innerHTML)return;
  row.innerHTML=`<span class="muted" style="font-size:calc(12px*var(--fs,1))">${L('جارٍ تحميل الملصقات…','Loading stickers…')}</span>`;
  await Promise.all([loadCustomStickers(),ensureCatalog('stickers')]);
  const owned=[...customStickers,...((boot&&boot.stickers)||[]).filter(st=>st.owned)];
  row.innerHTML=owned.length?owned.map(st=>`<button title="${esc(st.label)}" onclick="sendCommentSticker(${pid},${cmid},${cid},'${st.id}',this)">${stickerArt(st,52)}</button>`).join('')
    :`<span class="muted" style="font-size:calc(12px*var(--fs,1))">${L('لا ملصقات متاحة','No stickers available')}</span>`;
}
async function sendCommentReply(pid,cmid,cid,el){
  if(previewGate(cid))return;
  const box=document.getElementById(`cmReply-${pid}-${cmid}`);
  const inp=box?box.querySelector('.cm-reply-input'):null;
  const v=inp?inp.value.trim():'';if(!v)return;
  try{await post(`/api/posts/${pid}/comments`,{body:v,parentId:cmid});await refreshAfterComment(pid,cid);}
  catch(e){toast(e.message);}
}
async function sendCommentSticker(pid,cmid,cid,stickerId,btn){
  if(previewGate(cid))return;
  if(btn.disabled)return;btn.disabled=true;
  try{await post(`/api/posts/${pid}/comments`,{sticker:stickerId,parentId:cmid});await refreshAfterComment(pid,cid);}
  catch(e){toast(e.message);btn.disabled=false;}
}

function hiddenPostBar(p){
  if(!p||!p.hidden||p.type==='wiki')return '';
  return `<div class="post-hidden-bar">${icon('ban',15)}<span>${L('محجوب إشرافيًا — مخفي عن الأعضاء','Hidden by moderation — hidden from members')}${p.hideReason?' — '+esc(p.hideReason):''}</span></div>`;
}
/* Official Uptodown news post: same card style as الأساسية/الإرشادات. */
function officialUptodownPostHtml(p){
  const url=p.link||'https://site-ruckusar-app.en.uptodown.com/android';
  return `<div class="oh-wrap" dir="rtl" style="border-radius:12px;margin-top:10px">
  <section class="oh-card">
    <div class="oh-kicker">خبر رسمي</div>
    <div class="oh-title">Ruckus صار على Uptodown</div>
    <p class="oh-text">نزل تطبيق Ruckus في متجر Uptodown. حمّله على جوالك الأندرويد وخلّ مجتمعاتك معك وين ما كنت، بنفس حسابك ومجتمعاتك.</p>
    <div class="oh-grid">
      <div class="oh-mini"><b>لأندرويد</b><span>حمّل التطبيق وثبّته على جوالك مباشرة.</span></div>
      <div class="oh-mini"><b>مجتمعاتك. بصوتك.</b><span>نفس مجتمعاتك ودردشاتك ومنشوراتك.</span></div>
    </div>
  </section>
  <a class="oh-cta" href="${esc(url)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none" onclick="event.stopPropagation()">افتح Uptodown وحمّل Ruckus</a>
  </div>`;
}

function linkedWikiHtml(p){
  if(!p.linkedWikiId)return '';
  return `<div style="margin-top:9px"><button type="button" class="chip" onclick="event.stopPropagation();openWikiEntry(${+p.linkedWikiId},${p.communityId})">${icon('book',14)} ${L('مدخل ويكي مرتبط','Linked wiki entry','Entrada wiki vinculada','Verbete wiki vinculado','Связанная статья вики')}${p.linkedWikiTitle?': '+esc(p.linkedWikiTitle):''}</button></div>`;
}
function postHtml(p,opts={}){
  const full=!!opts.full;
  (window._postCache=window._postCache||{})[p.id]=p;
  const total=(p.options||[]).reduce((s,o)=>s+o.votes,0);
  const typeChip=p.type!=='blog'?`<span class="chip">${{poll:L('استطلاع','Poll','Encuesta','Enquete','Опрос'),quiz:L('اختبار','Quiz','Cuestionario','Questionário','Викторина'),wiki:L('صفحة ويكي','Wiki Entry','Wiki','Wiki','Вики'),story:L('قصة','Story','Historia','História','История'),character:L('شخصية','Character','Personaje','Personagem','Персонаж'),rpg:'RPG',question:L('سؤال','Question','Pregunta','Pergunta','Вопрос'),image:L('صورة','Image','Imagen','Imagem','Фото'),link:L('رابط','Link','Enlace','Link','Ссылка'),announcement:L('إعلان رسمي','Official announcement','Anuncio oficial','Anúncio oficial','Официальное объявление')}[p.type]||p.type}</span>`:'';
  return `<div class="card post" data-post="${p.id}" data-comm="${p.communityId}" ${!full&&p.id?'data-openable="1"':''} style="${bgCss(p.background)}" ${!full&&p.id?`onclick="if(event.target.closest('button,a,input,textarea,select,label,.opt'))return;openPostPage(${p.id},${p.communityId})"`:''}>
   ${hiddenPostBar(p)}
   <div class="head">${avatar(p.author,34)}
    <div class="grow"><span onclick="event.stopPropagation();${isCommunityLocked()&&lockedCommunityId===p.communityId?`openMemberProfile(${p.communityId},${p.authorId})`:`openGlobalProfile(${p.authorId})`}" style="cursor:pointer">${lbNameHtml(p.author,p.authorLevel)}</span>
    <div class="muted">${new Date(p.createdAt).toLocaleString(locale())} ${p.pinned?'<span class="pin-tag">'+icon('pin',14)+' '+L('مثبّت','Pinned','Fijado','Fixado','Закреплено')+'</span>':''} ${p.editedAt?`<span class="chip" title="${new Date(p.editedAt).toLocaleString(locale())}">${L('عُدّل','Edited','Editado','Editado','Изменено')} • ${new Date(p.editedAt).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'})}</span>`:''} ${typeChip} ${p.category?`<span class="chip">${esc(categoryLabel(p.category))}</span>`:''} ${p.scheduled?`<span class="chip" style="background:#f59e0b;color:#3a2a00">${icon('calendar',13)} ${L('مجدول','Scheduled')} ${new Date(p.scheduledAt).toLocaleString(locale())}</span>`:''} ${p.visibility&&p.visibility!=='everyone'?`<span class="chip">${p.visibility==='members'?L('للأعضاء','Members only'):L('للمتابِعين','Followers only')}</span>`:''} ${p.expiresAt&&p.expiresAt>Date.now()?`<span class="chip">${L('ينتهي','Expires')} ${new Date(p.expiresAt).toLocaleDateString(locale())}</span>`:''} ${p.featured?'<span class="chip" style="background:#f5d90a;color:#3a2a00">'+icon('star',14)+' '+L('مميز','Featured','Destacado','Destaque','Избранное')+'</span>':''} <span class="muted">${icon('flame',18)} ${L('تفاعل','Engagement','Interacción','Interação','Активность')} ${p.engagement||0}</span></div></div>
    <button class="icon-btn" onclick="postMenu(${p.id},${p.communityId},${p.authorId},${!!p.canModerate},${!!p.featured},${!!p.hidden},this)">⋯</button></div>
   ${p.communityName?`<button class="chip" style="margin-top:8px" onclick="openCommunity(${p.communityId})">${L('في مجتمع','In community','En la comunidad','Na comunidade','В сообществе')} ${esc(commDisplayName({name:p.communityName,official:p.communityOfficial}))} ←</button>`:''}
   ${p.title?`<h3>${esc(p.title)}</h3>`:''}
   ${p.officialCard==='uptodown'?officialUptodownPostHtml(p):`
   ${p.type==='quiz'?'':`${p.type==='blog'&&p.blogBlocks&&p.blogBlocks.length?blogPanelHtml(p.blogBlocks,p.coverMedia):(p.body?`<p>${esc(p.body)}</p>`:'')}
   ${p.type==='image'?imagePostPhotosHtml(p):`${mediaHtml(p.coverMedia,'cover-media',p.coverPoster,p.coverDuration)}
   ${p.inlineImage?`<img decoding="async" class="pimg" src="${p.inlineImage}" alt="">`:''}
   ${p.image?`<img decoding="async" class="pimg" src="${p.image}" alt="">`:''}`}`}
   ${safeHttpUrl(p.link)?`<p style="margin-top:7px"><a href="${esc(safeHttpUrl(p.link))}" target="_blank" rel="noopener noreferrer" style="color:#2ea6ff;word-break:break-all" dir="ltr">${icon('link',16)} ${esc(p.link)}</a></p>`:''}`}
   ${p.type==='wiki'?wikiSectionHtml(p):''}
   ${p.type==='quiz'?quizSectionHtml(p):''}
   ${p.type==='poll'?pollOptionsHtml(p):''}
   ${linkedWikiHtml(p)}
   ${p.type!=='poll'&&p.type!=='quiz'&&(p.options||[]).length?(p.options||[]).map((o,i)=>`<button class="opt ${p.myChoice===i?'mine':''}" onclick="votePost(${p.id},${i})">
     <span class="fill" style="width:${total?Math.round(o.votes/total*100):0}%"></span>
     <span>${esc(o.text)} ${total?`• ${o.votes} (${Math.round(o.votes/total*100)}%)`:''}</span></button>`).join(''):''}
   <div class="actions">
     <button class="btn like">${p.liked?icon('heart',18):icon('heart-o',18)} ${p.likes}</button>
     <button class="btn toggleC">${icon('chat',18)} ${p.commentsCount??p.comments.length}</button>
     ${p.type==='blog'?`<button class="btn" onclick="translatePost(${p.id})">${icon('globe',18)} ${L('ترجمة','Translate','Traducir','Traduzir','Перевести')}</button>`:''}
     ${!isRuckusOfficialUser(p.author)&&(!me||p.authorId===me.id||!p.author||p.author.donationCoinVisible!==false)?`<button class="btn post-donate" title="${me&&p.authorId===me.id?L('مجموع دعم هذا المنشور','Total support for this post'):L('ادعم كاتب هذا المنشور بالعملات','Give Props to this post author')}" aria-label="${L('دونيشن','Donate')} ${p.propsTotal||0}" onclick="postDonate(${p.id})">${icon('coins',18)} ${p.propsTotal||0}</button>`:''}
   </div>
   <div class="comments ${full?'':'hidden'}">
     ${commentsThreadHtml(p,p.communityId)}
     ${commentComposerHtml(p,p.communityId)}
   </div></div>`;
}
function bindPosts(refresh,root){
  (root||view).querySelectorAll('[data-post]').forEach(el=>{
    const pid=el.dataset.post;
    const like=el.querySelector('.like'); if(like)like.onclick=async()=>{if(previewGate(+el.dataset.comm))return;const d=await post(`/api/posts/${pid}/like`);if(d.post)applyRepUpdate(d.post.communityId,d.post.authorId,d.authorRep,d.authorLevel);refresh();};
    const tg=el.querySelector('.toggleC'); if(tg)tg.onclick=()=>{if(previewGate(+el.dataset.comm))return;el.querySelector('.comments').classList.toggle('hidden');};
  });
}

/* ===== Trend tab: square grid (hero + two columns) ===== */
function trendPostMedia(p){
  const cands=[p.coverMedia,p.inlineImage,p.image,
    (p.blogBlocks||[]).find(b=>b.type==='image'&&b.image)?.image,
    (p.gallery||[])[0],
    (p.quizQuestions||[]).find(q=>q.image)?.image,
    (p.optionImages||[]).find(Boolean),
    /^(data:image\/|\/img\/)/.test(String(p.background||''))?p.background:''];
  const src=cands.find(Boolean)||'';
  return src?{src,video:String(src).startsWith('data:video/')||String(src).startsWith('/vid/'),poster:p.coverPoster||'',duration:p.coverDuration||0}:null;
}
const trendTypeIcon=t=>({blog:'note',poll:'chart',quiz:'note',wiki:'book',question:'help',link:'link',story:'film',image:'image',announcement:'announce'}[t]||'note');
function trendBadges(p){
  return `<span class="trend-badges">${p.featured?`<span class="trend-badge">${icon('star',12)} ${L('مميز','Featured')}</span>`:''}${p.pinned?`<span class="trend-badge pin">${icon('pin',12)} ${L('مثبّت','Pinned')}</span>`:''}</span>`;
}
function trendSquareInner(p,c,hero){
  const m=trendPostMedia(p);
  if(m)return m.video
    ?`<video src="${esc(m.src)}" ${m.poster?`poster="${esc(m.poster)}"`:''} muted playsinline preload="metadata"></video>${m.duration?`<span class="clip-dur">${fmtClipDur(m.duration)}</span>`:''}${trendBadges(p)}`
    :`<img decoding="async" src="${esc(m.src)}" alt="" loading="lazy">${trendBadges(p)}`;
  const col=(p.author&&(p.author.accentLocal||p.author.accent))||commThemeColor(c);
  return `<span class="trend-noimg" style="background:linear-gradient(150deg,${esc(col)},#241a52)">${icon(trendTypeIcon(p.type),hero?44:34)}<span class="trend-noimg-title">${esc(p.title||p.body||'')}</span></span>${trendBadges(p)}`;
}
function trendTileHtml(p,c,hero){
  (window._postCache=window._postCache||{})[p.id]=p;
  const title=p.title||(p.body||'').slice(0,80);
  const who=p.author?memberDisplayName(p.author):'';
  const open=`openTrendPost(${p.id},${c.id})`;
  if(hero){
    const hasMedia=!!trendPostMedia(p);
    return `<div class="trend-tile hero" role="button" tabindex="0" aria-label="${esc(title)}" onclick="${open}" onkeydown="if(event.key==='Enter')${open}">
     ${hiddenPostBar(p)}
     <div class="trend-square">${trendSquareInner(p,c,true)}
      <span class="trend-hero-shade"></span>
      <div class="trend-hero-info">
       ${hasMedia&&title?`<div class="trend-hero-title">${esc(title)}</div>`:''}
       <div class="trend-hero-row">${avatar(p.author,34)}
        <button class="trend-hero-act ${p.liked?'liked':''}" title="${L('إعجاب','Like')}" aria-label="${L('إعجاب','Like')}" onclick="event.stopPropagation();likeTrendPost(${p.id},this)">${p.liked?icon('heart',22):icon('heart-o',22)}<span>${p.likes||0}</span></button>
        <span class="trend-hero-act">${icon('chat',21)}<span>${(p.commentsCount??(p.comments||[]).length)}</span></span>
        <span class="grow"></span>
        <button class="trend-hero-act" title="${L('مشاركة','Share')}" aria-label="${L('مشاركة','Share')}" onclick="event.stopPropagation();shareTrendPost(${p.id})">${icon('share',22)}</button>
       </div>
      </div>
     </div></div>`;
  }
  const hasMedia=!!trendPostMedia(p);
  return `<div class="trend-tile" role="button" tabindex="0" aria-label="${esc(title)}" onclick="${open}" onkeydown="if(event.key==='Enter')${open}">
   ${hiddenPostBar(p)}
   <div class="trend-square">${trendSquareInner(p,c,false)}</div>
   <div class="trend-caption">
    ${hasMedia&&title?`<div class="trend-title">${esc(title)}</div>`:''}
    <div class="trend-meta"><span class="who">${esc(who)}</span><span>${p.liked?icon('heart',13):icon('heart-o',13)} ${p.likes||0}</span><span>${icon('chat',13)} ${(p.commentsCount??(p.comments||[]).length)}</span></div>
   </div></div>`;
}
function pinnedRowsHtml(posts,c){
  const pinned=posts.filter(p=>p.pinned&&!p.wikiCatalogCopyOf).sort((a,b)=>((a.studioOrder||0)-(b.studioOrder||0))||(b.createdAt-a.createdAt));
  if(!pinned.length)return '';
  return `<div class="pinned-rows">${pinned.map(p=>{const t=p.title||(p.body||'').slice(0,80)||L('منشور مثبّت','Pinned post');
    return `<button class="pinned-row" onclick="openTrendPost(${p.id},${c.id})">${p.hidden&&p.type!=='wiki'?`<span class="post-hidden-bar mini">${icon('ban',12)}${L('محجوب','Hidden')}</span>`:''}<span class="pin-ic">${icon('pin',13)}</span><span class="pt">${esc(t)}</span></button>`;}).join('')}</div>`;
}
function trendGridHtml(posts,c){
  if(!posts.length)return `<div class="card muted" style="margin-top:12px">${L('لا منشورات بعد','No posts yet')}</div>`;
  const sorted=posts.slice().sort((a,b)=>{
    const rank=p=>p.pinned?0:p.featured?1:2;
    if(rank(a)!==rank(b))return rank(a)-rank(b);
    if(rank(a)<2)return ((a.studioOrder||0)-(b.studioOrder||0))||(b.createdAt-a.createdAt);
    return ((b.engagement||0)-(a.engagement||0))||(b.createdAt-a.createdAt);});
  return `<div class="trend-grid" id="posts">${sorted.map((p,i)=>trendTileHtml(p,c,i===0)).join('')}</div>`;
}
/* «أحدث المنشورات» under the end of the Trend grid, shaped like the
   reference video: a dark «Latest» bar, then white rows (avatar, blue
   name + level badge, time, bordered card, Read more, action row). */
function latestRowHtml(p,c){
  (window._postCache=window._postCache||{})[p.id]=p;
  const m=trendPostMedia(p);
  const title=p.title||(p.body||'').slice(0,80);
  const excerpt=(p.body&&p.body!==p.title)?p.body:'';
  const words=String(p.body||p.title||'').trim().split(/\s+/).filter(Boolean).length;
  const mins=Math.max(1,Math.ceil(words/200));
  const open=`openTrendPost(${p.id},${c.id})`;
  return `<div class="latest-row${p.hidden&&p.type!=='wiki'?' has-hidden-bar':''}" role="button" tabindex="0" aria-label="${esc(title)}" onclick="${open}" onkeydown="if(event.key==='Enter')${open}">
   ${hiddenPostBar(p)}
   ${avatar(p.author,44)}
   <div class="latest-main">
    <div class="latest-head"><span class="latest-name" dir="auto">${nameTextHtml(p.author,L('عضو','Member'))}</span>${p.authorLevel?lvBadge(p.authorLevel,20):''}<span class="latest-time">${postRelTime(p.createdAt)}</span></div>
    <div class="latest-card">
     ${m?(m.video?`<video src="${esc(m.src)}" muted playsinline preload="metadata"></video>`:`<img decoding="async" src="${esc(m.src)}" alt="" loading="lazy">`):''}
     <div class="latest-card-body">
      ${title?`<div class="latest-title" dir="auto">${esc(title)}</div>`:''}
      ${excerpt?`<div class="latest-excerpt" dir="auto">${esc(excerpt)}</div>`:''}
      ${p.featured?`<div class="latest-approved">${L('معتمد','Approved','Aprobado','Aprovado','Одобрено')}</div>`:''}
      <div class="latest-read">${L('اقرأ المزيد','Read more','Leer más','Leia mais','Читать далее')} · ${mins===1?L('دقيقة قراءة','1 min read','1 min de lectura','1 min de leitura','1 мин чтения'):L(mins+' دقائق قراءة',mins+' min read',mins+' min de lectura',mins+' min de leitura',mins+' мин чтения')}</div>
     </div>
    </div>
    <div class="latest-acts">
     <button class="latest-act ${p.liked?'liked':''}" title="${L('إعجاب','Like')}" aria-label="${L('إعجاب','Like')}" onclick="event.stopPropagation();likeTrendPost(${p.id},this)">${p.liked?icon('heart',20):icon('heart-o',20)}<span>${p.likes||0}</span></button>
     <button class="latest-act ${p.reposted?'reposted':''}" title="${L('إعادة نشر','Repost')}" aria-label="${L('إعادة نشر','Repost')}" onclick="event.stopPropagation();latestRepost(${p.id},${c.id},this)">${icon('refresh',20)}<span>${p.reposts||0}</span></button>
     <button class="latest-act" title="${L('تعليقات','Comments')}" aria-label="${L('تعليقات','Comments')}" onclick="event.stopPropagation();${open}">${icon('chat',20)}<span>${(p.commentsCount??(p.comments||[]).length)}</span></button>
     <button class="latest-act" title="${L('مشاركة','Share')}" aria-label="${L('مشاركة','Share')}" onclick="event.stopPropagation();copyPostLink(${p.id},${c.id})">${icon('share',20)}</button>
    </div>
   </div></div>`;
}
async function latestRepost(pid,cid,btn){
  if(previewGate(cid))return;
  if(btn.disabled)return;btn.disabled=true;
  try{const d=await post(`/api/posts/${pid}/repost`);
    if(d.post){window._postCache[pid]=d.post;
      btn.classList.toggle('reposted',!!d.post.reposted);
      btn.innerHTML=`${icon('refresh',20)}<span>${d.post.reposts||0}</span>`;}
    toast(d.post&&d.post.reposted?L('أعدت نشر المنشور','Reposted'):L('ألغيت إعادة النشر','Repost removed'));
  }catch(e){toast(e.message);}
  btn.disabled=false;
}
function latestPostsHtml(posts,c){
  if(!posts.length)return '';
  const latest=posts.slice().sort((a,b)=>b.createdAt-a.createdAt);
  const adAt=latest.length>=4?3:latest.length;
  const rows=latest.map((p,i)=>latestRowHtml(p,c)+((i+1===adAt&&latest.length>=2)?fakeAdCardHtml('community-trend'):'')).join('');
  return `<section class="latest-sec">
   <div class="latest-bar" style="background:${commThemeColor(c)}">${L('الأحدث','Latest','Últimas','Recentes','Новые')}</div>
   ${rows}
  </section>`;
}
let postPageState=null;
function postRelTime(ts){
  const d=Math.floor(Math.max(0,Date.now()-ts)/864e5);
  if(d>=30)return new Date(ts).toLocaleDateString(locale(),{day:'numeric',month:'short',year:'numeric'});
  return relTimeText(ts);
}
function postPhotos(p){
  if(p.type==='image'){const list=[...(p.gallery||[])];if(p.image&&!list.includes(p.image))list.unshift(p.image);return [...new Set(list.filter(Boolean))];}
  const imgs=[];
  const add=v=>{if(v&&typeof v==='string'&&!imgs.includes(v))imgs.push(v);};
  add(p.coverMedia);add(p.inlineImage);add(p.image);
  (p.gallery||[]).forEach(add);
  if(p.type!=='blog')(p.blogBlocks||[]).forEach(b=>{if(b.type==='image')add(b.image);});
  (p.optionImages||[]).forEach(add);
  return imgs;
}
function postBottomBarHtml(p,cid){
  return `<div class="post-bottombar">
   <input id="postSay" placeholder="${L('قل شيئًا...','Say something...','Di algo...','Diga algo...','Напишите что-нибудь...')}" maxlength="1000" ${isPreviewing(cid)?`onfocus="this.blur();showPreviewJoinPrompt(${cid})"`:''} onkeydown="if(event.key==='Enter')sendPostComment(${p.id},${cid})">
   <button class="bb ${p.liked?'liked':''}" title="${L('إعجاب','Like')}" aria-label="${L('إعجاب','Like')}" onclick="likePostPage(${p.id},${cid},this)">${p.liked?icon('heart',25):icon('heart-o',25)}<span>${p.likes||0}</span></button>
   <button class="bb ${p.reposted?'reposted':''}" title="${L('إعادة نشر','Repost')}" aria-label="${L('إعادة نشر','Repost')}" onclick="repostPost(${p.id},${cid},this)">${icon('refresh',24)}${p.reposts?`<span>${p.reposts}</span>`:''}</button>
   <button class="bb dl" title="${L('تنزيل','Download')}" aria-label="${L('تنزيل','Download')}" onclick="downloadPost(${p.id})">${icon('download',25)}</button>
   <button class="bb sh" title="${L('مشاركة','Share')}" aria-label="${L('مشاركة','Share')}" onclick="shareTrendPost(${p.id})">${icon('share',25)}</button>
  </div>`;
}
async function sendPostComment(pid,cid){
  if(previewGate(cid))return;
  const inp=$('#postSay');const v=inp?inp.value.trim():'';if(!v)return;
  try{await post(`/api/posts/${pid}/comments`,{body:v});
    if(postPageState&&postPageState.pid===pid)openPostPage(pid,cid);
    else if(wikiEntryState&&wikiEntryState.pid===pid)openWikiEntry(pid,cid);
  }catch(e){toast(e.message);}
}
async function likePostPage(pid,cid,btn){
  if(previewGate(cid))return;
  if(btn.disabled)return;btn.disabled=true;
  try{const d=await post(`/api/posts/${pid}/like`);if(d.post){window._postCache[pid]=d.post;applyRepUpdate(d.post.communityId,d.post.authorId,d.authorRep,d.authorLevel);}
    if(postPageState&&postPageState.pid===pid)openPostPage(pid,cid);
    else if(wikiEntryState&&wikiEntryState.pid===pid)openWikiEntry(pid,cid);
  }catch(e){toast(e.message);btn.disabled=false;}
}
async function repostPost(pid,cid,btn){
  if(previewGate(cid))return;
  if(btn.disabled)return;btn.disabled=true;
  try{const d=await post(`/api/posts/${pid}/repost`);if(d.post)window._postCache[pid]=d.post;
    toast(d.post&&d.post.reposted?L('أعدت نشر المنشور','Reposted'):L('ألغيت إعادة النشر','Repost removed'));
    if(postPageState&&postPageState.pid===pid)openPostPage(pid,cid);
    else if(wikiEntryState&&wikiEntryState.pid===pid)openWikiEntry(pid,cid);
  }catch(e){toast(e.message);btn.disabled=false;}
}
function downloadPost(pid){
  const p=(window._postCache||{})[pid];if(!p)return;
  const photos=postPhotos(p);
  const a=document.createElement('a');
  if(photos.length){a.href=photos[0];a.download=(p.title||'saudimino-post')+'.jpg';}
  else{const blob=new Blob([`${p.title||''}\n\n${p.body||''}`],{type:'text/plain;charset=utf-8'});
    a.href=URL.createObjectURL(blob);a.download=(p.title||'saudimino-post')+'.txt';}
  document.body.appendChild(a);a.click();a.remove();
  toast(L('بدأ التنزيل','Download started'));
}
function postPageContentHtml(p,cid){
  const total=(p.options||[]).reduce((s,o)=>s+o.votes,0);
  let html='';
  if(p.type==='quiz')html+=quizSectionHtml(p);
  else if(p.type==='blog'&&p.blogBlocks&&p.blogBlocks.length)html+=blogPanelHtml(p.blogBlocks,p.coverMedia);
  else if(p.body)html+=`<div class="post-page-text">${esc(p.body)}</div>`;
  if(safeHttpUrl(p.link)&&p.type!=='quiz')html+=`<p style="margin:8px 0"><a href="${esc(safeHttpUrl(p.link))}" target="_blank" rel="noopener noreferrer" style="color:#2ea6ff;word-break:break-all" dir="ltr">${icon('link',16)} ${esc(p.link)}</a></p>`;
  if(p.type==='poll')html+=pollOptionsHtml(p);
  else if((p.options||[]).length&&p.type!=='quiz'){
    html+=(p.options||[]).map((o,i)=>`<button class="opt ${p.myChoice===i?'mine':''}" onclick="votePost(${p.id},${i})">
      <span class="fill" style="width:${total?Math.round(o.votes/total*100):0}%"></span>
      <span>${esc(o.text)} ${total?`• ${o.votes} (${Math.round(o.votes/total*100)}%)`:''}</span></button>`).join('');
  }
  html+=linkedWikiHtml(p);
  return html;
}
function scrollPageTop(guard){if(!guard||guard())pageScrollTo(0);}
function postScrollEl(){return document.querySelector('.post-page,.wiki-entry-page');}
function scrollPostToTitle(pid){
  const el=postScrollEl();if(el)el.scrollTop=0;
  requestAnimationFrame(()=>{
    if(!postPageState||postPageState.pid!==pid)return;
    const box=postScrollEl();if(box)box.scrollTop=0;
  });
}
async function openPostPage(pid,cid){
  if(postOpenGate(pid,cid))return;
  let p=(window._postCache||{})[pid];
  if(p&&p.type==='wiki')return openWikiEntry(pid,cid);
  try{const d=await api('/api/posts/'+pid);if(d.post)p=d.post;}catch(e){if(!p){toast(e.message);return;}}
  if(!p){toast(L('المنشور غير موجود','Post not found'));return;}
  if(p.type==='wiki')return openWikiEntry(pid,cid);
  window._postCache=window._postCache||{};window._postCache[pid]=p;
  postPageState={pid,cid};wikiEntryState=null;startPostPresence(pid);
  closeSheet();
  recordCommunityScreen({type:'postPage',cid,pid});syncGlobalNav();
  const photos=p.type==='quiz'?[]:postPhotos(p);
  const canDonate=!isRuckusOfficialUser(p.author)&&(!me||p.authorId===me.id||!p.author||p.author.donationCoinVisible!==false);
  view.innerHTML=`<div class="post-page" data-post="${p.id}" data-comm="${cid}">
   <div class="post-page-top">
    <button title="${L('رجوع','Back')}" aria-label="${L('رجوع','Back')}" onclick="postPageBack(${cid})">${lang==='ar'?'›':'‹'}</button>
    <span class="page-top-title">${p.type==='blog'?L('المدونة','Blog'):L('المنشور','Post')}</span>
    <button title="${L('خيارات المنشور','Post options')}" aria-label="${L('خيارات المنشور','Post options')}" onclick="postMenu(${p.id},${cid},${p.authorId},${!!p.canModerate},${!!p.featured},${!!p.hidden},this)" style="font-size:calc(19px*var(--fs,1));letter-spacing:2px">•••</button>
   </div>
   ${hiddenPostBar(p)}
   <div class="post-page-body">
    ${p.title?`<h1 class="post-page-title">${esc(p.title)}</h1>`:''}
    <button class="post-page-author" onclick="openMemberProfile(${cid},${p.authorId})">${avatar(p.author,42)}
     <span><span class="nm">${lbNameHtml(p.author,p.authorLevel)}</span>
     <span class="tm">${postRelTime(p.createdAt)}</span></span></button>
    <div class="post-page-counts">${p.likes||0} ${L('إعجاب','likes')} · ${(p.commentsCount??(p.comments||[]).length)} ${L('تعليق','comments')}</div>
    ${postPageContentHtml(p,cid)}
    ${photos.length?`<section class="post-page-sec"><h3>${L('الصور','Photos','Fotos','Fotos','Фото')}</h3>
      ${sensitiveWarningHtml(p)}<div class="post-page-photos ${p.sensitive&&p.sensitive!=='none'?'sensitive-blur':''}" onclick="this.classList.remove('sensitive-blur')">${photos.map(src=>String(src).startsWith('data:video/')
        ?`<video src="${esc(src)}" controls playsinline preload="metadata"></video>`
        :`<img decoding="async" src="${esc(src)}" alt="">`).join('')}</div></section>`:''}
   </div>
   <div class="post-stars" aria-hidden="true"><span>✳</span><span>✳</span><span>✳</span><span>✳</span></div>
   ${canDonate?`<div class="give-props-wrap"><button class="give-props-btn" onclick="postDonate(${p.id})">
     <span class="props-coin"><img decoding="async" src="${RIYAL_COIN}" alt=""></span>${L('ادعم الكاتب','Give Props','Dar props','Dar props','Поддержать автора')}${p.propsTotal?` <span class="props-total">· ${p.propsTotal}</span>`:''}</button></div>`:''}
   <section class="post-likes"><h3>${L('الإعجاب','Likes','Me gusta','Curtidas','Лайки')}<span>${p.likes||0}</span></h3>
    ${(p.likers&&p.likers.length)?`<div class="post-likers">${p.likers.map(u=>`<button title="${esc(memberDisplayName(u))}" onclick="openMemberProfile(${cid},${u.id})">${avatar(u,40)}</button>`).join('')}</div>`
      :`<div class="muted">${L('لا إعجاب بعد','No likes yet')}</div>`}
   </section>
   ${fakeAdCardHtml('post-end')}
   <section class="post-comments"><h3>${L('التعليقات','Comments','Comentarios','Comentários','Комментарии')}<span>${(p.commentsCount??(p.comments||[]).length)}</span></h3>
    ${commentsThreadHtml(p,cid)
      ||`<div class="muted">${L('لا تعليقات بعد — اكتب أول تعليق تحت','No comments yet — write the first one below')}</div>`}
   </section>
  </div>
  ${postBottomBarHtml(p,cid)}`;
  scrollPostToTitle(pid);
}
async function postPageBack(cid){
  postPageState=null;stopPostPresence(true);
  if(navStack.length>1&&(await navBack()))return;
  openCommunity(cid,'trend');
}
async function openTrendPost(pid,cid){return openPostPage(pid,cid);}
async function likeTrendPost(pid,btn){
  {const p=(window._postCache||{})[pid];if(p&&previewGate(p.communityId))return;}
  if(btn.disabled)return;btn.disabled=true;
  try{
    const d=await post(`/api/posts/${pid}/like`);
    const p=(window._postCache||{})[pid];
    if(p)applyRepUpdate(p.communityId,p.authorId,d.authorRep,d.authorLevel);
    if(p){p.liked=!p.liked;p.likes=Math.max(0,(p.likes||0)+(p.liked?1:-1));
      btn.classList.toggle('liked',p.liked);
      btn.innerHTML=`${p.liked?icon('heart',22):icon('heart-o',22)}<span>${p.likes}</span>`;}
  }catch(e){toast(e.message);}
  btn.disabled=false;
}
function shareTrendPost(pid){
  const p=(window._postCache||{})[pid];
  const title=(p&&p.title)||(identityRuckus()?'Ruckus':'Saudimino');
  if(p&&p.communityId)shareShortLink('/#post/'+p.communityId+'/'+pid,title);
  else shareShortLink('/',title);
}
/* Poll vote = deliberate long press (800ms) for pointer AND keyboard:
   moving the pointer past a small threshold cancels (scrolling away
   must not vote), and Enter/Space only vote after being held the
   same 800ms — a stray keydown/repeat never votes instantly. */
let pollHoldTimer=null,pollHoldEl=null,pollHoldXY=null,pollHoldPointerId=null,pollHoldKey=null;
const POLL_HOLD_MS=800,POLL_HOLD_MOVE_PX=12;
function pollHoldBegin(el,kind,id,i){
  pollHoldEnd();pollHoldEl=el;el.classList.add('holding');
  pollHoldTimer=setTimeout(()=>{pollHoldTimer=null;pollHoldXY=null;pollHoldPointerId=null;pollHoldKey=null;
    el.classList.remove('holding');if(pollHoldEl===el)pollHoldEl=null;
    if(navigator.vibrate)try{navigator.vibrate(15);}catch(e){}
    if(kind==='post')votePost(id,i);else voteChatPoll(id,i);},POLL_HOLD_MS);
}
function pollHoldStart(ev,kind,id,i){
  ev.stopPropagation();if(ev.button!=null&&ev.button!==0)return;
  const el=ev.currentTarget;pollHoldBegin(el,kind,id,i);
  pollHoldXY={x:ev.clientX,y:ev.clientY};
  pollHoldPointerId=ev.pointerId!=null?ev.pointerId:null;
  try{if(ev.pointerId!=null)el.setPointerCapture(ev.pointerId);}catch(e){}
}
function pollHoldMove(ev){
  if(!pollHoldTimer||!pollHoldXY)return;
  if(pollHoldPointerId!=null&&ev.pointerId!=null&&ev.pointerId!==pollHoldPointerId)return;
  if(Math.hypot(ev.clientX-pollHoldXY.x,ev.clientY-pollHoldXY.y)>POLL_HOLD_MOVE_PX)pollHoldEnd();
}
function pollKeyStart(ev,kind,id,i){
  if(ev.key!=='Enter'&&ev.key!==' ')return;
  ev.preventDefault();ev.stopPropagation();
  if(ev.repeat||pollHoldTimer)return;
  pollHoldBegin(ev.currentTarget,kind,id,i);pollHoldKey=ev.key;
}
function pollKeyEnd(ev){
  if(ev.key!=='Enter'&&ev.key!==' ')return;
  ev.preventDefault();ev.stopPropagation();
  if(pollHoldKey===ev.key)pollHoldEnd();
}
function pollHoldEnd(){
  if(pollHoldTimer){clearTimeout(pollHoldTimer);pollHoldTimer=null;}
  pollHoldXY=null;pollHoldPointerId=null;pollHoldKey=null;
  if(pollHoldEl){pollHoldEl.classList.remove('holding');pollHoldEl=null;}
}
async function votePost(pid,choice){
  {const p=(window._postCache||{})[pid];if(p&&previewGate(p.communityId))return;}
  try{const d=await post(`/api/posts/${pid}/vote`,{choice});if(d.post)(window._postCache=window._postCache||{})[pid]=d.post;
    if(postPageState&&postPageState.pid===pid)openPostPage(pid,postPageState.cid);
    else if(document.querySelector('.pp-card')&&typeof memberProfileExtra!=='undefined'&&memberProfileExtra)openMemberProfile(memberProfileExtra.cid,memberProfileExtra.uid,{keepScroll:true});
    else if(isCommunityLocked())openCommunity(lockedCommunityId,commTab,true);else render();
 }catch(e){toast(e.message);}
}
function postMenuRow(ic,bg,label,onclick,cls='',sub=''){
  return `<button class="post-menu-row ${cls}" onclick="${onclick}"><span class="pm-ic" style="background:${bg}">${icon(ic,20)}</span><span>${label}${sub?`<span class="pm-sub">${sub}</span>`:''}</span></button>`;
}
function openPostMenuSheet(html,white=false){
  openSheet(html,'post-menu-sheet',white);
}
let pmAnchorRect=null;
let pmCleanup=null;
function closePostMenuDrop(){
  if(pmCleanup){pmCleanup();pmCleanup=null;}
  document.querySelectorAll('.pm-drop-wrap').forEach(e=>e.remove());
}
function openPostMenuDrop(rowsHtml,anchor,compactWiki=false){
  closeSheet();closePostMenuDrop();
  if(anchor&&anchor.getBoundingClientRect)pmAnchorRect=anchor.getBoundingClientRect();
  const r=pmAnchorRect;
  if(!r){openPostMenuSheet(`<div class="post-menu-grab"></div><div class="post-menu-card">${rowsHtml}</div>`);return;}
  const wrap=document.createElement('div');
  wrap.className='pm-drop-wrap';
  wrap.innerHTML=`<div class="pm-drop${compactWiki?' wiki-compact':''}" role="menu"><span class="pm-drop-arrow"></span>${rowsHtml}</div>`;
  wrap.addEventListener('click',e=>{if(e.target===wrap)closePostMenuDrop();});
  document.body.appendChild(wrap);
  const drop=wrap.firstElementChild;
  const w=drop.offsetWidth,h=drop.offsetHeight;
  let left=(r.left+r.width/2<window.innerWidth/2)?r.left:r.right-w;
  left=Math.max(8,Math.min(left,window.innerWidth-w-8));
  let top=r.bottom+8;
  if(top+h>window.innerHeight-8){top=Math.max(8,r.top-h-8);drop.classList.add('up');}
  drop.style.left=left+'px';drop.style.top=top+'px';
  const arrow=drop.querySelector('.pm-drop-arrow');
  arrow.style.left=Math.max(10,Math.min(r.left+r.width/2-left-6,w-22))+'px';
  const esc=e=>{if(e.key==='Escape')closePostMenuDrop();};
  const _pmClose=()=>closePostMenuDrop();
  pmCleanup=()=>{
    document.removeEventListener('keydown',esc);
    window.removeEventListener('resize',_pmClose);
    document.removeEventListener('scroll',_pmClose,true);
  };
  document.addEventListener('keydown',esc);
  window.addEventListener('resize',_pmClose);
  setTimeout(()=>{if(document.body.contains(wrap))document.addEventListener('scroll',_pmClose,true);},50);
}
function postMenu(pid,cid,authorId,canModerate=false,featured=false,hidden=false,anchor=null){
  const mp=(window._postCache||{})[pid];
  const isWiki=!!mp&&mp.type==='wiki';
  const mine=authorId===me.id;
  const cat=isWiki?(mp.wikiCatalog||{status:'none'}):null;
  const canEdit=mine||(isWiki&&mp.canContribute);
  openPostMenuDrop(`
    ${postMenuRow('link','#e3f2fd',isWiki?L('نسخ رابط الويكي','Copy wiki link'):L('نسخ رابط المنشور','Copy post link'),`copyPostLink(${pid},${cid})`)}
    ${postMenuRow('globe','#e6f7ee',L('ترجمة','Translate','Traducir'),`translatePost(${pid})`)}
    ${canEdit?postMenuRow('pencil','#f3e8ff',isWiki&&!mine?L('المساهمة في المدخل','Contribute to this entry'):L('تعديل','Edit'),`openEditPost(${pid},${cid})`):''}
    ${postMenuRow('pin','#e2f7e9',mp&&mp.profilePinnedByMe?L('إزالة التثبيت من بروفايلي','Unpin from my profile'):L('تثبيت في بروفايلي','Pin to my profile'),`toggleProfilePinPost(${pid},${cid})`)}
    ${(mine||canModerate)?postMenuRow('trash','#fdecec',L('حذف','Delete'),`deletePost(${pid},${cid})`,'danger'):''}
    ${postMenuRow('bookmark','#fef3d8',mp&&mp.savedByMe?L('إزالة من المحفوظة','Remove from saved'):isWiki?L('حفظ هذا الويكي','Save this wiki'):L('حفظ هذا المنشور','Save this post'),`toggleSavePost(${pid},${cid})`)}
    ${isWiki?postMenuRow('book','#f5c54233',L('تسليم للكاتالوج','Submit to catalog'),`openWikiSubmit(${pid},${cid})`,'catalog'):''}
    ${!mine&&!canModerate?postMenuRow('flag','#fdecec',isWiki?L('إبلاغ عن الويكي','Report wiki'):L('إبلاغ عن المنشور','Report post'),`reportTarget('post',${pid})`):''}
    ${canModerate?`<button class="post-menu-row mod" onclick="openPostModMenu(${pid},${cid})"><span class="pm-ic" style="background:#f5c54233">${icon('shield',18)}</span><span>${L('قائمة الإشراف','Moderation menu')}</span><span class="pm-chev">${lang==='ar'?'‹':'›'}</span></button>`:''}
  `,anchor,isWiki);
}
async function copyPostLink(pid,cid){
  const isWiki=((window._postCache||{})[pid]||{}).type==='wiki';
  closeSheet();
  await copyShortLink('/#post/'+cid+'/'+pid,
    isWiki?L('تم نسخ رابط الويكي المختصر','Short wiki link copied'):L('تم نسخ رابط المنشور المختصر','Short post link copied'));
}
async function toggleProfilePinPost(pid,cid){
  try{const d=await post(`/api/posts/${pid}/profile-pin`);
    if(d.post)window._postCache[pid]=d.post;closeSheet();
    toast(d.post&&d.post.profilePinnedByMe?L('تثبّت في بروفايلك','Pinned to your profile'):L('انشال التثبيت من بروفايلك','Unpinned from your profile'));
  }catch(e){toast(e.message);}
}
async function toggleSavePost(pid,cid){
  try{const d=await post(`/api/posts/${pid}/save`);
    if(d.post)window._postCache[pid]=d.post;closeSheet();
    toast(d.post&&d.post.savedByMe?(d.post.type==='wiki'?L('انحفظ الويكي','Wiki saved'):L('انحفظ المنشور','Post saved')):L('انشال من المحفوظة','Removed from saved'));
  }catch(e){toast(e.message);}
}
function openPostModMenu(pid,cid){
  const p=(window._postCache||{})[pid]||{};
  const isWiki=p.type==='wiki';
  const noun=isWiki?L('الويكي','wiki'):L('المنشور','post');
  openPostMenuDrop(`
    ${postMenuRow('pin','#e3f2fd',p.pinned?L('إلغاء تثبيت '+noun,'Unpin '+noun):L('تثبيت '+noun,'Pin '+noun),`pinPost(${pid},${cid})`)}
    ${postMenuRow('flame','#fff1e0',p.featured?L('إلغاء تمييز '+noun+' في الترند','Unfeature '+noun+' from trending'):L('تمييز '+noun+' في الترند','Feature '+noun+' in trending'),p.featured?`featurePost(${pid},${cid})`:`openFeaturePostDuration(${pid},${cid})`)}
    ${postMenuRow('bell','#e2f7e9',L('بث '+noun,'Broadcast '+noun),`openBroadcastSheet(${pid},${cid})`,'',L('إشعار Push لكل الأعضاء','Push notification to all members'))}
    ${(p.scheduledBroadcasts||[]).map(b=>postMenuRow('clock','#fef3d8',L('إلغاء البث المجدول','Cancel scheduled broadcast'),`cancelScheduledBroadcast(${pid},${cid},${b.id})`,'danger',esc(b.title)+' · '+new Date(b.sendAt).toLocaleString(locale(),{timeZone:'Asia/Riyadh',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))).join('')}
    ${postMenuRow('ban','#fdecec',p.hidden?L('إلغاء حجب '+noun,'Unhide '+noun):L('حجب '+noun,'Hide '+noun),`hidePost(${pid},${cid})`,'danger')}
    ${postMenuRow('clock','#f3e8ff',L('تاريخ إشراف '+noun,'Moderation history'),`openPostModHistory(${pid},${cid})`)}
  `,null,isWiki);
}
let bcState=null;
function bcSaudiParts(ts){
  const d=new Date(ts+3*3600e3);
  const pad=n=>String(n).padStart(2,'0');
  return {date:`${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`,
    time:`${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`};
}
function bcSendAt(){
  const dEl=$('#bcDate'),tEl=$('#bcTime');
  if(!dEl||!tEl||!dEl.value||!tEl.value)return 0;
  const [y,m,dd]=dEl.value.split('-').map(Number);
  const [hh,mm]=tEl.value.split(':').map(Number);
  if(![y,m,dd,hh,mm].every(Number.isFinite))return 0;
  return Date.UTC(y,m-1,dd,hh-3,mm);
}
function bcRelText(ts){
  const diff=ts-Date.now();
  if(diff<=0)return L('الوقت هذا عدّى — اختر وقتًا بالمستقبل','That time has passed — pick a future time');
  const mins=Math.round(diff/60000),h=Math.floor(mins/60),m=mins%60,d=Math.floor(h/24);
  if(d>=1)return L(`بيوصل بعد ${d} يوم و${h%24} ساعة`,`Arrives in ${d}d ${h%24}h`);
  if(h>=1)return L(`بيوصل بعد ${h} ساعة و${m} دقيقة`,`Arrives in ${h}h ${m}m`);
  return L(`بيوصل بعد ${Math.max(1,m)} دقيقة`,`Arrives in ${Math.max(1,m)}m`);
}
function openBroadcastSheet(pid,cid){
  const p=(window._postCache||{})[pid]||{};
  const def=bcSaudiParts(Date.now()+3600e3);
  bcState={pid,cid,mode:'now'};
  openPostMenuSheet(`<div class="post-menu-grab"></div>
  <div class="post-mod-head"><div class="pm-shield" style="border-color:#22c55e;background:#e7f8ec;color:#16a34a">${icon('bell',28)}</div>
    <h3>${p.type==='wiki'?L('بث الويكي','Broadcast wiki'):L('بث المنشور','Broadcast post')}</h3><span>${L('إشعار لكل أعضاء المجتمع','Notification to all community members')}</span></div>
  <div class="bc-title-row"><b>${L('عنوان الإشعار','Notification title')}</b><span class="req">${L('إجباري','Required')}</span><span class="cnt" id="bcCnt">0/60</span></div>
  <input class="bc-input" id="bcTitle" maxlength="60" value="${esc((p.title||'').slice(0,60))}" placeholder="${L('مثال: منشور جديد يستاهل تشوفه','e.g. A new post worth seeing')}" oninput="bcSync()">
  <div class="bc-chip">${L('العنوان فقط، يصل كما كتبته','Title only, delivered exactly as written')}</div>
  <div class="bc-title-row"><b>${L('وقت الوصول','Delivery time')}</b></div>
  <div class="bc-seg">
    <button id="bcSegNow" class="on" onclick="bcMode('now')">${L('الآن','Now')}</button>
    <button id="bcSegSched" onclick="bcMode('sched')">${L('مجدول','Scheduled')}</button>
  </div>
  <div id="bcWhen" class="bc-when" style="display:none">
    <label>${L('التاريخ','Date')}<input type="date" id="bcDate" value="${def.date}" onchange="bcSync()"></label>
    <label>${L('الوقت (بتوقيت السعودية)','Time (Saudi time)')}<input type="time" id="bcTime" value="${def.time}" onchange="bcSync()"></label>
  </div>
  <div id="bcNote" class="bc-note now">${icon('bell',15)} ${L('يوصل فورًا لكل الأعضاء','Delivered immediately to all members')}</div>
  <div class="bc-preview"><div class="tm" id="bcClock"></div><div class="dt" id="bcDay"></div>
    <div class="bc-notif"><span class="s-ic">S</span><span><b>Saudimino</b><span class="bd" id="bcPrevTitle"></span></span><span class="ago">${L('الآن','now')}</span></div>
  </div>
  <button class="bc-submit" id="bcSubmit" onclick="submitBroadcast()">${L('بث الآن','Broadcast now')}</button>
  <button class="post-menu-close" onclick="openPostModMenu(${pid},${cid})">${L('رجوع','Back')}</button>`,p.type==='wiki');
  bcSync();
}
function bcMode(mode){
  if(!bcState)return;bcState.mode=mode;
  $('#bcSegNow').classList.toggle('on',mode==='now');
  $('#bcSegSched').classList.toggle('on',mode==='sched');
  $('#bcWhen').style.display=mode==='sched'?'flex':'none';
  bcSync();
}
function bcSync(){
  if(!bcState)return;
  const inp=$('#bcTitle');if(!inp)return;
  const title=inp.value.trim();
  $('#bcCnt').textContent=inp.value.length+'/60';
  $('#bcPrevTitle').textContent=title||L('عنوان الإشعار بيظهر هنا','Your title appears here');
  const nowD=new Date();
  $('#bcClock').textContent=nowD.toLocaleTimeString(locale(),{timeZone:'Asia/Riyadh',hour:'numeric',minute:'2-digit'});
  $('#bcDay').textContent=nowD.toLocaleDateString(locale(),{timeZone:'Asia/Riyadh',weekday:'long',day:'numeric',month:'long'});
  const note=$('#bcNote'),btn=$('#bcSubmit');
  if(bcState.mode==='now'){
    note.className='bc-note now';note.innerHTML=`${icon('bell',15)} ${L('يوصل فورًا لكل الأعضاء','Delivered immediately to all members')}`;
    btn.textContent=L('بث الآن','Broadcast now');
  }else{
    const at=bcSendAt();
    note.className='bc-note sched';
    note.textContent=at?bcRelText(at)+' · '+new Date(at).toLocaleString(locale(),{timeZone:'Asia/Riyadh',weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'}):L('اختر التاريخ والوقت','Pick date and time');
    btn.textContent=L('جدولة البث','Schedule broadcast');
  }
  btn.disabled=!title;
}
async function submitBroadcast(){
  if(!bcState)return;
  const {pid,cid,mode}=bcState;
  const title=$('#bcTitle').value.trim();
  if(!title){toast(L('اكتب عنوان الإشعار أولًا','Write the notification title first'));return;}
  const sendAt=mode==='sched'?bcSendAt():0;
  if(mode==='sched'&&sendAt<=Date.now()+5000){toast(L('وقت البث المجدول لازم يكون بالمستقبل','Scheduled time must be in the future'));return;}
  const btn=$('#bcSubmit');btn.disabled=true;
  try{
    const d=await post(`/api/posts/${pid}/broadcast`,{title,sendAt});
    if(d.post)window._postCache[pid]=d.post;
    bcState=null;closeSheet();
    toast(d.scheduled
      ?L('انجدول البث — بيوصل '+new Date(d.sendAt).toLocaleString(locale(),{timeZone:'Asia/Riyadh',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}),'Broadcast scheduled for '+new Date(d.sendAt).toLocaleString(locale(),{timeZone:'Asia/Riyadh'}))
      :L(`انبث المنشور — وصل Push لـ ${d.pushAccepted||0} جهاز`,'Broadcast sent — Push reached '+(d.pushAccepted||0)+' devices'));
  }catch(e){toast(e.message);btn.disabled=false;}
}
async function cancelScheduledBroadcast(pid,cid,bid){
  closePostMenuDrop();
  if(!confirm(L('إلغاء البث المجدول؟ ما بيوصل للأعضاء.','Cancel the scheduled broadcast? Members will not receive it.')))return;
  try{const d=await post(`/api/posts/${pid}/broadcast-cancel`,{broadcastId:bid});
    if(d.post)window._postCache[pid]=d.post;
    toast(L('انلغى البث المجدول','Scheduled broadcast cancelled'));
    openPostModMenu(pid,cid);
  }catch(e){toast(e.message);}
}
async function openPostModHistory(pid,cid){
  const hp=(window._postCache||{})[pid]||{};
  try{const d=await post(`/api/posts/${pid}/mod-history`);
    const labels={'post-pin':L('تثبيت المنشور','Pinned'),'post-unpin':L('إلغاء التثبيت','Unpinned'),
      'post-feature':L('تمييز في الترند','Featured'),'post-unfeature':L('إلغاء التمييز','Unfeatured'),
      'post-hide':L('حجب المنشور','Hidden'),'post-unhide':L('إلغاء الحجب','Unhidden'),
      'post-broadcast':L('بث المنشور','Broadcast'),'post-broadcast-scheduled':L('جدولة بث المنشور','Broadcast scheduled'),'post-broadcast-cancelled':L('إلغاء بث مجدول','Scheduled broadcast cancelled'),'post-broadcast-skipped':L('بث ما انرسل (محجوب/محذوف)','Broadcast skipped'),'post-edit':L('تعديل إشرافي','Moderation edit'),
      'post-delete':L('حذف إشرافي','Moderation delete'),'announcement':L('إعلان رسمي','Announcement')};
    const roleL=r=>r==='agent'?L('الوكيل','Agent'):r==='leader'?L('قائد','Leader'):r==='curator'?L('منسق','Curator'):'';
    openPostMenuSheet(`<div class="post-menu-grab"></div>
    <div class="post-mod-head"><div class="pm-shield">${icon('clock',28)}</div>
      <h3>${hp.type==='wiki'?L('تاريخ إشراف الويكي','Wiki moderation history'):L('تاريخ إشراف المنشور','Post moderation history')}</h3></div>
    <div>${(d.history||[]).map(h=>`<div class="mod-hist-row"><span class="pm-ic" style="background:#f3e8ff;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none">${icon('shield',18)}</span>
      <div><b>${esc(labels[h.action]||h.action)}</b>
      <span>${esc(h.actorName)}${h.actorRole?' · '+roleL(h.actorRole):''} · ${new Date(h.createdAt).toLocaleString(locale())}</span>
      ${h.reason?`<span>${esc(h.reason)}</span>`:''}</div></div>`).join('')
      ||`<p style="text-align:center;color:#8a86a3;font-weight:700;padding:18px 0">${L('لا إجراءات إشرافية على هذا المنشور بعد','No moderation actions on this post yet')}</p>`}</div>
    <button class="post-menu-close" onclick="openPostModMenu(${pid},${cid})">${L('رجوع','Back')}</button>`,hp.type==='wiki');
  }catch(e){toast(e.message);}
}
async function reportTarget(targetType,targetId,communityId=null){
  closePostMenuDrop();
  const reason=prompt(L('سبب البلاغ (اختياري)','Report reason (optional)'),L('محتوى مخالف','Inappropriate content'));if(reason===null)return;
 try{await post('/api/report',{targetType,targetId,reason,communityId});closeSheet();closeChatProfile();toast(L('وصل بلاغك للإدارة، شكرًا','Your report reached the admins, thank you'));}
 catch(e){toast(e.message);}
}
async function doBlockUser(uid,blocked){
  try{const d=await post(`/api/users/${uid}/block`,{blocked});closeSheet();
  if(typeof globalProfileBlocked!=='undefined')globalProfileBlocked[uid]=d.blocked;
  toast(d.blocked?L('تم حظر المستخدم','User blocked','Usuario bloqueado'):L('تم إلغاء الحظر','User unblocked','Usuario desbloqueado'));
    if(curComm)openCommunity(curComm.id,commTab,true);else render();
 }catch(e){toast(e.message);}
}
function blockUser(uid,blocked){
  if(!blocked)return doBlockUser(uid,false);
  openConfirmSheet({
    title:L('حظر هذا المستخدم؟','Block this user?','¿Bloquear a este usuario?'),
    text:blockConfirmText(),
    confirmLabel:L('حظر','Block','Bloquear'),
    onConfirm:()=>doBlockUser(uid,true)});
}
async function refreshAfterPostAction(pid,cid){
  closeSheet();
  if(postPageState&&postPageState.pid===pid){await openPostPage(pid,cid);return;}
  if(wikiEntryState&&wikiEntryState.pid===pid){await openWikiEntry(pid,cid);return;}
  if(curComm)openCommunity(curComm.id,commTab,true);else render();
}
async function pinPost(pid,cid){try{const d=await post(`/api/posts/${pid}/pin`);if(d.post)window._postCache[pid]=d.post;toast(d.post&&d.post.pinned?L('تثبّت المنشور أعلى الخلاصة','Post pinned to the top'):L('انشال تثبيت المنشور','Post unpinned'));await refreshAfterPostAction(pid,cid);}catch(e){toast(e.message);}}
let featurePostAfter=null;
function openFeaturePostDuration(pid,cid,after=null){
  featurePostAfter=after;
  const p=(window._postCache||{})[pid]||{};
  const noun=p.type==='wiki'?L('الويكي','this wiki'):L('المنشور','this post');
  openSheet(`<div class="feature-days-q">${L('كم تبغى تميّز '+noun+' في الترند؟','How long would you like to feature '+noun+' for?')}</div>
    <button type="button" class="feature-day-btn" onclick="featurePost(${pid},${cid},1)">${L('يوم واحد','1 Day')}</button>
    <button type="button" class="feature-day-btn" onclick="featurePost(${pid},${cid},2)">${L('يومان','2 Days')}</button>
    <button type="button" class="feature-day-btn" onclick="featurePost(${pid},${cid},3)">${L('3 أيام','3 Days')}</button>
    <button type="button" class="feature-cancel-btn" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,'profile-menu-sheet',true);
}
async function featurePost(pid,cid,days){
  const after=featurePostAfter;featurePostAfter=null;
  try{const d=await post(`/api/posts/${pid}/feature`,days?{days}:undefined);if(d.post)window._postCache[pid]=d.post;
    toast(d.post&&d.post.featured?L('تميّز المنشور في الترند لمدة '+(days===1?'يوم واحد':days===2?'يومين':'3 أيام'),'Post featured in trending for '+(days||1)+(days===1?' day':' days')):L('انشال تمييز المنشور','Post unfeatured'));
    if(after==='studio')await openLeaderStudio(cid,'content');
    else if(after==='moderation')await openModerationTools(cid);
    else await refreshAfterPostAction(pid,cid);
  }catch(e){toast(e.message);}}
async function hidePost(pid,cid){
  closePostMenuDrop();
  const p=(window._postCache||{})[pid];
  let reason='';
  if(!(p&&p.hidden)){reason=prompt(L('سبب حجب المنشور (يصل الكاتب)','Reason for hiding (sent to the author)'),'');if(reason===null)return;
    if(!reason.trim()){toast(L('اكتب سبب الحجب أولًا','Write the hiding reason first'));return;}}
  try{const d=await post(`/api/posts/${pid}/hide`,{reason});if(d.post)window._postCache[pid]=d.post;
    toast(d.post&&d.post.hidden?L('انحجب المنشور عن الأعضاء','Post hidden from members'):L('رجع المنشور يظهر للأعضاء','Post visible to members again'));
    await refreshAfterPostAction(pid,cid);}catch(e){toast(e.message);}}
async function deletePost(pid,cid){
  closePostMenuDrop();
  const dp=(window._postCache||{})[pid];
  if(dp&&dp.type==='wiki'&&!deletePost._ok){openConfirmSheet({white:true,
    title:L('حذف هذا الويكي نهائيًا؟','Delete this wiki permanently?','¿Eliminar este wiki permanentemente?'),
    text:L('ما يرجع بعدها.','This cannot be undone.','No se puede deshacer.'),
    confirmLabel:L('حذف','Delete','Eliminar'),
    onConfirm:()=>{deletePost._ok=true;deletePost(pid,cid).finally(()=>deletePost._ok=false);}});return;}
  if(!(dp&&dp.type==='wiki')&&!confirm(L('حذف هذا المنشور نهائيًا؟ ما يرجع بعدها.','Delete this post permanently? This cannot be undone.')))return;
  try{await post(`/api/posts/${pid}/delete`);closeSheet();toast(L('انحذف المنشور','Post deleted'));
    if(postPageState&&postPageState.pid===pid){postPageState=null;stopPostPresence(true);openCommunity(cid,'trend');}
    else if(wikiEntryState&&wikiEntryState.pid===pid){wikiEntryState=null;openCommunity(cid,'wiki');}
    else if(curComm)openCommunity(curComm.id,commTab,true);else render();
  }catch(e){toast(e.message);}}
function openEditPost(pid,cid){
  const p=(window._postCache||{})[pid];
  if(!p){toast(L('افتح المجتمع أولًا ثم عدّل المنشور','Open the community first, then edit the post','Abre primero la comunidad y luego edita la publicación','Abra a comunidade primeiro e depois edite a publicação','Сначала откройте сообщество, затем редактируйте пост'));return;}
  if(['blog','poll','quiz','wiki','question','image'].includes(p.type))return openRichEditor(cid,p.type,p,{postId:pid});
  openCreatePost(cid,p.type,{id:null,postId:pid,type:p.type,title:p.title,body:p.body,
    options:p.rawOptions||(p.options||[]).map(o=>o.text),correct:p.correctIndex??0,
    image:p.image||'',coverMedia:p.coverMedia||'',coverPoster:p.coverPoster||'',coverDuration:p.coverDuration||0,link:p.link||''});
}
function openCreatePost(cid,preset='blog',draft=null){
  const typeLabels={blog:'Blog',poll:'Poll',quiz:'Quiz',wiki:'Wiki Entry',story:'Story',character:'Character',rpg:'RPG',question:'Question',image:'Image',link:'Link'};
  const placeholders={
    blog:[L('عنوان المدونة','Blog title','Título del blog','Título do blog','Заголовок блога'),L('اكتب مدونتك…','Write your blog…','Escribe tu blog…','Escreva seu blog…','Напишите блог…')],
    wiki:[L('عنوان صفحة الويكي','Wiki page title','Título de la página wiki','Título da página wiki','Заголовок страницы вики'),L('محتوى الصفحة…','Page content…','Contenido de la página…','Conteúdo da página…','Содержимое страницы…')],
    quiz:[L('سؤال الاختبار','Quiz question','Pregunta del quiz','Pergunta do quiz','Вопрос викторины'),L('تفاصيل إضافية (اختياري)','Extra details (optional)','Detalles extra (opcional)','Detalhes extras (opcional)','Дополнительные детали (необязательно)')],
    poll:[L('سؤال الاستطلاع','Poll question','Pregunta de la encuesta','Pergunta da enquete','Вопрос опроса'),L('تفاصيل إضافية (اختياري)','Extra details (optional)','Detalles extra (opcional)','Detalhes extras (opcional)','Дополнительные детали (необязательно)')],
    story:[L('عنوان القصة','Story title','Título de la historia','Título da história','Заголовок истории'),L('اكتب قصتك…','Write your story…','Escribe tu historia…','Escreva sua história…','Напишите историю…')],
    character:[L('اسم الشخصية','Character name','Nombre del personaje','Nome do personagem','Имя персонажа'),L('وصف الشخصية وصفاتها…','Character description and traits…','Descripción y rasgos del personaje…','Descrição e traços do personagem…','Описание и черты персонажа…')],
    rpg:[L('عنوان مغامرة RPG','RPG adventure title','Título de la aventura RPG','Título da aventura RPG','Заголовок RPG-приключения'),L('إعداد المغامرة وقوانينها…','Adventure setting and rules…','Escenario y reglas de la aventura…','Cenário e regras da aventura…','Сеттинг и правила приключения…')],
    question:[L('سؤالك','Your question','Tu pregunta','Sua pergunta','Ваш вопрос'),L('تفاصيل السؤال…','Question details…','Detalles de la pregunta…','Detalhes da pergunta…','Детали вопроса…')],
    image:[L('عنوان الصورة (اختياري)','Image title (optional)','Título de la imagen (opcional)','Título da imagem (opcional)','Заголовок изображения (необязательно)'),L('وصف الصورة (اختياري)','Image description (optional)','Descripción de la imagen (opcional)','Descrição da imagem (opcional)','Описание изображения (необязательно)')],
    link:[L('عنوان الرابط','Link title','Título del enlace','Título do link','Заголовок ссылки'),L('وصف الرابط (اختياري)','Link description (optional)','Descripción del enlace (opcional)','Descrição do link (opcional)','Описание ссылки (необязательно)')]};
  const editing=!!(draft&&draft.postId);
  let type=draft?draft.type:(typeLabels[preset]?preset:'blog');
  if(['blog','poll','quiz','wiki','question','image'].includes(type))
    return openRichEditor(cid,type,draft,{draftId:draft&&!draft.postId?draft.id:null,postId:draft&&draft.postId||null});
  // RPG/Character: no new creation anywhere for now; editing an already
  // published post of those types (draft.postId set) stays allowed.
  if(!editing&&['character','rpg'].includes(type)){toast('إنشاء RPG والشخصيات متوقف حاليًا');return;}
  let image=draft?draft.image||'':'',coverMedia=draft?draft.coverMedia||'':'',coverPoster=draft?draft.coverPoster||'':'',coverDuration=draft?draft.coverDuration||0:0,draftId=draft?draft.id:null,saveTimer=null,saving=false;
  openSheet(`<h3>${editing?'Edit — تعديل ':''}${typeLabels[type]||'منشور جديد'}</h3><div class="err" id="err"></div>
  <div class="row" style="margin-bottom:9px;flex-wrap:wrap" id="ptypes">
    ${[['blog','note','Blog'],['poll','chart','Poll'],['quiz','help','Quiz'],['wiki','book','Wiki Entry']].map(([t,ic,l])=>`<button class="chip ${t===type?'on':''}" data-t="${t}">${icon(ic,16)} ${l}</button>`).join('')}
    ${!['blog','poll','quiz','wiki'].includes(type)?`<span class="chip on">${typeLabels[type]}</span>`:''}
  </div>
  <input id="pt" placeholder="${placeholders[type][0]}" value="${draft?esc(draft.title||''):''}">
  <textarea id="pb" rows="4" placeholder="${placeholders[type][1]}">${draft?esc(draft.body||''):''}</textarea>
  <input id="plink" class="${type==='link'?'':'hidden'}" placeholder="https://…" value="${draft?esc(draft.link||''):''}" dir="ltr" style="text-align:left">
  <div id="opts" class="${type==='poll'||type==='quiz'?'':'hidden'}">
    ${[0,1,2].map(i=>`<input class="popt" placeholder="${[L('الخيار الأول','First option','Primera opción','Primeira opção','Первый вариант'),L('الخيار الثاني','Second option','Segunda opción','Segunda opção','Второй вариант'),L('الخيار الثالث (اختياري)','Third option (optional)','Tercera opción (opcional)','Terceira opção (opcional)','Третий вариант (необязательно)')][i]}" value="${draft&&draft.options&&draft.options[i]?esc(draft.options[i]):''}">`).join('')}
    <label class="muted">${L('رقم الإجابة الصحيحة للاختبار (1-3)','Correct answer number (1-3)','Número de respuesta correcta (1-3)','Número da resposta correta (1-3)','Номер правильного ответа (1-3)')}</label><input id="pcorrect" type="number" min="1" max="3" value="${draft?(+draft.correct||0)+1:1}">
  </div>
  <label class="btn" style="display:inline-block;margin-bottom:9px">${icon('image',18)} ${L('صورة','Image','Imagen','Imagem','Изображение')}<input type="file" accept="image/*" id="pimg" class="hidden"></label>
  <button type="button" class="btn" style="display:inline-block;margin-bottom:9px" id="pclip">${icon('film',18)} ${L('مقطع (30 ثانية)','Clip (30 seconds)','Clip (30 segundos)','Clipe (30 segundos)','Клип (30 секунд)')}</button>
  <span class="muted" id="pimgName">${coverMedia?L('فيه مقطع محفوظ ','Saved clip attached ','Clip guardado adjunto ','Clipe salvo anexado ','Сохранённый клип прикреплён '):image?L('فيه صورة محفوظة ','Saved image attached ','Imagen guardada adjunta ','Imagem salva anexada ','Сохранённое изображение прикреплено '):''}</span>
  <div class="row" style="margin-top:6px">${editing?'':`<button class="btn grow" id="saveDraft">${icon('pencil',16)} ${L('حفظ مسودة','Save draft','Guardar borrador','Salvar rascunho','Сохранить черновик')}</button>`}
  <button class="btn primary grow" id="go">${editing?L('حفظ التعديل','Save changes','Guardar cambios','Salvar alterações','Сохранить изменения'):L('نشر','Publish','Publicar','Publicar','Опубликовать')}</button></div>
  <p class="muted" id="draftStatus" style="margin-top:7px">${draft?'مسودة مستأنفة — التعديلات تنحفظ تلقائيًا':''}</p>`,'create-post-sheet');
  const collect=()=>({id:draftId,communityId:cid,type,title:$('#pt').value,body:$('#pb').value,
    options:[...document.querySelectorAll('.popt')].map(i=>i.value.trim()),
    correct:(+$('#pcorrect').value||1)-1,image,coverMedia,coverPoster,coverDuration,link:$('#plink').value.trim()});
  const saveDraft=async(manual)=>{
    const data=collect();
    if(!data.title.trim()&&!data.body.trim()&&!data.image&&!data.link){if(manual)$('#err').textContent='اكتب شيئًا أولًا عشان تنحفظ مسودة';return;}
    if(saving)return;saving=true;
    try{const d=await post('/api/drafts',data);draftId=d.draft.id;
      const st=$('#draftStatus');if(st)st.textContent='انحفظت المسودة ✓ '+new Date().toLocaleTimeString(locale());
      if(manual)toast(L('انحفظت في Drafts','Saved to Drafts','Guardado en Borradores','Salvo em Rascunhos','Сохранено в черновики'));
    }catch(e){if(manual)$('#err').textContent=e.message;}
    saving=false;
  };
  const queueSave=()=>{if(editing)return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>saveDraft(false),1500);};
  ['pt','pb','plink','pcorrect'].forEach(id=>{const el=$('#'+id);if(el)el.oninput=queueSave;});
  document.querySelectorAll('.popt').forEach(el=>el.oninput=queueSave);
  document.querySelectorAll('#ptypes .chip[data-t]').forEach(ch=>ch.onclick=()=>{
    if(['blog','poll','quiz','wiki'].includes(ch.dataset.t)){
      closeSheet();return openRichEditor(cid,ch.dataset.t,{title:$('#pt').value,body:$('#pb').value});
    }
    type=ch.dataset.t;document.querySelectorAll('#ptypes .chip').forEach(x=>x.classList.toggle('on',x===ch));
    $('#opts').classList.toggle('hidden',!(type==='poll'||type==='quiz'));
    $('#plink').classList.toggle('hidden',type!=='link');queueSave();});
  $('#pimg').onchange=async e=>{const f=e.target.files[0];if(f){image=await fileToDataUrl(f,1600);$('#pimgName').textContent='تم اختيار صورة ';queueSave();}};
  $('#pclip').onclick=()=>pickVideo(d=>{coverMedia=d.url;coverPoster=d.poster;coverDuration=d.duration;$('#pimgName').textContent='تم رفع المقطع ';queueSave();});
  const sdBtn=$('#saveDraft');if(sdBtn)sdBtn.onclick=()=>saveDraft(true);
  $('#go').onclick=async()=>{try{
    clearTimeout(saveTimer);
    const data=collect();
    if(type==='poll'&&hasDuplicatePollOptions(data.options)){const el=$('#err');if(el)el.textContent=duplicatePollOptionsMsg();toast(duplicatePollOptionsMsg());return;}
    if(editing){
      const d=await post(`/api/posts/${draft.postId}/edit`,{title:data.title,body:data.body,
        options:data.options.filter(Boolean),correct:data.correct,image,coverMedia,coverPoster,coverDuration,link:data.link});
      if(window._postCache)window._postCache[d.post.id]=d.post;
      closeSheet();toast(L('انحفظ التعديل ✓','Edit saved ✓','Edición guardada ✓','Edição salva ✓','Изменение сохранено ✓'));
    }else{
      const r=await post(`/api/communities/${cid}/posts`,{type,title:data.title,body:data.body,
        options:data.options.filter(Boolean),correct:data.correct,image,coverMedia,coverPoster,coverDuration,link:data.link,draftId});
      applyRepUpdate(cid,me.id,r.myRep,r.myLevel);
      closeSheet();toast('نُشر بنجاح'+(r.repAwarded?' • +'+r.repAwarded+' شعبية':''));
    }
    openCommunity(cid,type==='wiki'?'wiki':'trend',true);
  }catch(e){$('#err').textContent=e.message;}};
}
function fileToDataUrl(file,max=512,keepAlpha=false,cap=900000){
  return new Promise((resolve,reject)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      /* Step quality (then size) down until the data URL is light
         (~220KB): uploaded photos are the main thing that bloats the
         database and slows every save/load, and 900px at .82 could
         still weigh several hundred KB on detailed photos. */
      let scale=Math.min(1,max/Math.max(img.width,img.height)),out='';
      for(let attempt=0;attempt<5;attempt++){
        const cv=document.createElement('canvas');
        cv.width=Math.max(1,Math.round(img.width*scale));cv.height=Math.max(1,Math.round(img.height*scale));
        const cx=cv.getContext('2d');if(!keepAlpha){cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);}cx.drawImage(img,0,0,cv.width,cv.height);
        if(keepAlpha){out=cv.toDataURL('image/png');if(out.length<=360000)break;scale*=.8;continue;}
        for(const q of [.92,.88,.82,.74,.66,.58]){
          out=keepAlpha?cv.toDataURL('image/png'):cv.toDataURL('image/jpeg',q);
          if(out.length<=cap)break;
        }
        if(out.length<=cap)break;
        scale*=.8;
      }
      URL.revokeObjectURL(url);resolve(out);};
    img.onerror=reject;img.src=url;
  });
}
/* Adopted design sizes: uploads center-crop to the slot ratio and cap
   at the recommended size, stepping JPEG quality (then width) down so
   the data URL stays light for the database / Render bandwidth. */
/* Profile picture fixed size: always a square 1000x1000 canvas (the
   frame canvas), center-cropped, so every frame fits it automatically
   in every position. Only JPEG quality steps down, never the size. */
function avatarFileToDataUrl(file){
  return new Promise((resolve,reject)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      const side=Math.min(img.width,img.height),sx=(img.width-side)/2,sy=(img.height-side)/2;
      const cv=document.createElement('canvas');cv.width=FRAME_CANVAS_PX;cv.height=FRAME_CANVAS_PX;
      const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,FRAME_CANVAS_PX,FRAME_CANVAS_PX);
      cx.drawImage(img,sx,sy,side,side,0,0,FRAME_CANVAS_PX,FRAME_CANVAS_PX);
      let out='';
      for(const q of [.92,.88,.82,.74,.66]){out=cv.toDataURL('image/jpeg',q);if(out.length<=700000)break;}
      URL.revokeObjectURL(url);resolve(out);};
    img.onerror=reject;img.src=url;
  });
}
function cropFileToDataUrl(file,maxW,maxH,light=220000,keepAlpha=false){
  return new Promise((resolve,reject)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      const ratio=maxW/maxH;
      let sw=img.width,sh=img.width/ratio;
      if(sh>img.height){sh=img.height;sw=img.height*ratio;}
      const sx=(img.width-sw)/2,sy=(img.height-sh)/2;
      let w=Math.min(maxW,Math.round(sw)),out='';
      for(let attempt=0;attempt<6;attempt++){
        const cv=document.createElement('canvas');
        cv.width=Math.max(1,w);cv.height=Math.max(1,Math.round(w/ratio));
        const cx2=cv.getContext('2d');if(!keepAlpha){cx2.fillStyle='#fff';cx2.fillRect(0,0,cv.width,cv.height);}cx2.drawImage(img,sx,sy,sw,sh,0,0,cv.width,cv.height);
        for(const q of [.85,.78,.7,.62,.54]){
          out=cv.toDataURL('image/jpeg',q);
          if(out.length<=light)break;
        }
        if(out.length<=light)break;
        w=Math.round(w*.8);
      }
      URL.revokeObjectURL(url);resolve(out);
    };
    img.onerror=reject;img.src=url;
  });
}
/* Header banner: 1600x900 (16:9). */
function bannerFileToDataUrl(file){return cropFileToDataUrl(file,1600,900,320000);}
function studioBannerPreviewHtml(c){
  /* Banner box shows the banner image only — no community name, logo,
     or cover preview overlaid on it. */
  const img=c.banner||'';
  if(!img)return `<div class="sb-empty">${icon('image',30)}<span>${L('لا بانر بعد','No banner yet')}</span></div>`;
  return `<img decoding="async" src="${esc(img)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`;
}

/* ===== Rich editors: Public Chatroom / Quiz / Poll / Blog / Wiki =====
   Full-screen editors matching the reference layouts, bilingual (L()),
   RTL/LTR via dir, community-lock safe, drafts autosave, real preview. */
const uid=()=>Math.random().toString(36).slice(2,9);
const POST_CATEGORIES=[['general','عام','General','General','Geral','Общее'],['discussion','نقاش','Discussion','Discusión','Discussão','Обсуждение'],
 ['announcements','إعلانات','Announcements','Anuncios','Anúncios','Объявления'],['events','فعاليات','Events','Eventos','Eventos','События'],['art','فن','Art','Arte','Arte','Искусство'],
 ['games','ألعاب','Games','Juegos','Jogos','Игры'],['tech','تقنية','Tech','Tecnología','Tecnologia','Технологии'],['culture','ثقافة','Culture','Cultura','Cultura','Культура'],
 ['sports','رياضة','Sports','Deportes','Esportes','Спорт'],['other','أخرى','Other','Otro','Outro','Другое']];
const categoryLabel=k=>{const c=POST_CATEGORIES.find(x=>x[0]===k);return c?L(c[1],c[2],c[3],c[4],c[5]):'';};
const BG_PRESETS=['/chat-bg/ruckus-blue-icons.webp','/chat-bg/ruckus-blue-sadu.webp','/chat-bg/ruckus-pink-icons.webp','/chat-bg/ruckus-pink-sadu.webp','/chat-bg/ruckus-magenta-icons.webp','/chat-bg/ruckus-magenta-sadu.webp','/chat-bg/ruckus-coral-icons.webp','/chat-bg/ruckus-coral-sadu.webp','/chat-bg/ruckus-night-icons.webp','/chat-bg/ruckus-night-sadu.webp'];
const BG_PRESET_CLASS={'preset:violet-stars':'bg-preset-violet','preset:pink-waves':'bg-preset-pink',
 'preset:sky':'bg-preset-sky','preset:navy-circles':'bg-preset-navy'};
const BG_PRESET_CSS={
 'preset:violet-stars':'background:radial-gradient(circle at 22% 30%,#ffffffcc 1.6px,transparent 2.4px),radial-gradient(circle at 68% 18%,#ffe9a8 1.8px,transparent 2.6px),radial-gradient(circle at 82% 58%,#ffffffb3 1.4px,transparent 2.2px),radial-gradient(circle at 40% 74%,#c4b5fd 1.6px,transparent 2.4px),linear-gradient(160deg,#4c1d95,#170a38)',
 'preset:pink-waves':'background:radial-gradient(circle at 18% 82%,#ffffff55 0 26px,transparent 27px),radial-gradient(circle at 84% 16%,#ffffff44 0 32px,transparent 33px),linear-gradient(155deg,#fda4af,#db2777 70%)',
 'preset:sky':'background:radial-gradient(circle at 78% 22%,#fef9c3 0 10px,transparent 11px),radial-gradient(ellipse 46px 15px at 30% 34%,#ffffffd9 60%,transparent 61%),radial-gradient(ellipse 38px 12px at 72% 62%,#ffffffb3 60%,transparent 61%),linear-gradient(180deg,#7dd3fc,#2563eb)',
 'preset:navy-circles':'background:radial-gradient(circle at 24% 28%,transparent 0 13px,#38bdf866 14px 15px,transparent 16px),radial-gradient(circle at 76% 66%,transparent 0 18px,#818cf866 19px 20px,transparent 21px),radial-gradient(circle at 60% 20%,#f5d90a99 2px,transparent 3px),linear-gradient(165deg,#131a4a,#070b26)'};
function bgCss(bg){
  if(!bg)return '';
  if(BG_PRESET_CSS[bg])return BG_PRESET_CSS[bg];
  if(/^#[0-9a-f]{6}$/i.test(bg))return 'background:'+bg;
  const safeBg=/^\/chat-bg\/[a-z-]+\.webp$/.test(String(bg))?String(bg):cssUrl(bg);
  if(safeBg)return `background-image:url('${safeBg}');background-size:cover;background-position:center`;
  return '';
}

function chatBgLayerHtml(bg,community){
  const color=community&&/^#[0-9a-f]{6}$/i.test(community.color||'')?community.color:'#3b2a7a';
  const base=(community&&community.saudi)?'<div class="chat-bg-layer sadu">':`<div class="chat-bg-layer" style="background:linear-gradient(160deg,${color},#171233)">`;
  /* a chosen background replaces the default completely: full opaque
     color/preset/photo, no tint over sadu/gradient, no theme override
     (chat-bg-custom + --chat-bg win over the app-theme layer rules) */
  if(bg&&/^#[0-9a-f]{6}$/i.test(bg))return `<div class="chat-bg-layer chat-bg-custom" style="--chat-bg:${bg};background:${bg}"></div>`;
  if(bg&&BG_PRESET_CSS[bg])return `<div class="chat-bg-layer chat-bg-custom" style="--chat-bg:${BG_PRESET_CSS[bg].slice(11)};${BG_PRESET_CSS[bg]}"></div>`;
  if(bg&&bgCss(bg))return `<div class="chat-bg-layer chat-bg-custom" style="--chat-bg:url(&quot;${esc(cssUrl(bg)||bg)}&quot;) center/cover no-repeat;${bgCss(bg)}"></div>`;
  return base+'</div>';
}
function commColor(cid){
  const c=(curComm&&curComm.id===cid)?curComm:((boot&&boot.communities)||[]).find(x=>x.id===cid);
  return c?commThemeColor(c):'#5b1220';
}
function pickFile(accept,cb){
  const inp=document.createElement('input');inp.type='file';inp.accept=accept;
  inp.onchange=()=>{if(inp.files[0])cb(inp.files[0]);};
  inp.click();
}
function pickImage(cb,max=800,keepAlpha=false){if(appSettings.dataSaver)max=Math.min(max,480);
  const fromGallery=()=>pickFile('image/*',async f=>{try{cb(await fileToDataUrl(f,max,keepAlpha));}catch(e){toast(L('تعذر قراءة الصورة','Could not read the image'));}});
  if(keepAlpha||!me){fromGallery();return;}
  openSheet(`<h3>${L('اختر صورة','Choose an image','Elige una imagen')}</h3>
    <button class="sheet-item" id="pickFromGallery">${icon('image',20)} ${L('من الاستديو','From gallery','Desde la galería')}</button>
    <button class="sheet-item" id="pickFromPixabay">${icon('search',20)} ${L('صور مجانية','Free images','Imágenes gratis')}</button>`);
  $('#pickFromGallery').onclick=()=>{closeSheet();fromGallery();};
  $('#pickFromPixabay').onclick=()=>openPixabayPicker(cb);
}
let pixabayCb=null,pixabayPage=1;
function openPixabayPicker(cb,onBack){
  pixabayCb=cb;pixabayPage=1;window.__pixabayBack=onBack||null;
  openSheet(`${onBack?`<button onclick="const b=window.__pixabayBack;window.__pixabayBack=null;pixabayCb=null;b&&b()" style="background:none;border:0;color:inherit;font-size:26px;padding:0 0 6px">‹</button>`:''}<h3>${L('صور مجانية','Free images','Imágenes gratis')}</h3>
    <div class="row" style="gap:8px;margin-bottom:12px">
      <input id="pixabayQ" class="grow" placeholder="${L('ابحث… مثال: مدينة ليلية','Search… e.g. night city','Buscar…')}" style="background:#ffffff14;border:1px solid #ffffff2a;border-radius:8px;color:inherit;padding:11px">
      <button class="btn primary" id="pixabayGo">${L('ابحث','Search','Buscar')}</button>
    </div>
    <div id="pixabayGrid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"></div>
    <p class="muted" style="text-align:center;font-size:12px;margin-top:12px">${L('صور من Pixabay — اضغط أي صورة لاختيارها','Images from Pixabay — tap one to choose it','Imágenes de Pixabay')}</p>`);
  const run=async()=>{
    const q=($('#pixabayQ')||{}).value||'';
    const grid=$('#pixabayGrid');if(!grid)return;
    grid.innerHTML='<p class="muted" style="grid-column:1/-1;text-align:center">'+L('جارٍ البحث…','Searching…')+'</p>';
    try{
      const d=await api('/api/pixabay?q='+encodeURIComponent(q)+'&page=1&lang='+lang);
      if(!d.images.length){grid.innerHTML='<p class="muted" style="grid-column:1/-1;text-align:center">'+L('ما لقينا صور، جرّب كلمة ثانية','No images found, try another word')+'</p>';return;}
      grid.innerHTML=d.images.map(im=>`<img decoding="async" src="${esc(im.thumb)}" alt="" loading="lazy" data-full="${esc(im.full)}" style="width:100%;height:86px;object-fit:cover;border-radius:8px;cursor:pointer">`).join('');
      grid.querySelectorAll('img').forEach(el=>el.onclick=()=>{const cb=pixabayCb;pixabayCb=null;window.__pixabayBack=null;closeSheet();if(cb)cb(el.dataset.full);});
    }catch(e){grid.innerHTML='<p class="muted" style="grid-column:1/-1;text-align:center">'+esc(e.message)+'</p>';}
  };
  $('#pixabayGo').onclick=run;
  $('#pixabayQ').addEventListener('keydown',e=>{if(e.key==='Enter')run();});
  run();
}
/* Chat gallery: images only, several at once, and never `capture`
   (that is the separate Camera action). The input stays rendered
   (1px, transparent) instead of display:none and is clicked in the
   same tap that chose Gallery, which is the combination iOS wants
   for a photo-library pick. */
function pickImages(cb,max=900,cap=900000){
  if(appSettings.dataSaver)max=Math.min(max,480);
  const inp=document.createElement('input');
  inp.type='file';
  inp.setAttribute('accept','image/*');
  inp.setAttribute('multiple','');
  inp.removeAttribute('capture');
  inp.style.cssText='position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none';
  document.body.appendChild(inp);
  inp.oncancel=()=>inp.remove();
  inp.onchange=async()=>{
    const files=[...(inp.files||[])].slice(0,10);inp.remove();
    const imgs=[];
    for(const f of files){
      try{imgs.push(await fileToDataUrl(f,max,false,cap));}
      catch(e){toast(L('تعذر قراءة صورة','Could not read a photo'));}
    }
    if(imgs.length)cb(imgs);
  };
  inp.click();
}
/* Member clips: auto-compressed on-device before upload to ~720p
   with a quality-first bitrate (about 4-6Mbps, sized to land near
   6-8MB for a full 30s clip — clear, not pixelated), poster frame
   captured, progress shown, then raw-binary upload to R2 via the
   server. If compression is unavailable on the device the original
   is never uploaded silently: the member is warned with its size
   first, and anything over 10MB / 30s is refused. */
const VIDEO_MAX_BYTES=10*1024*1024,VIDEO_MAX_SECONDS=30;
function videoProgressSheet(pct,label){
  let el=document.getElementById('videoProgress');
  if(!el){el=document.createElement('div');el.id='videoProgress';el.className='video-progress';
    el.innerHTML=`<div class="vp-card"><b id="vpLabel"></b><div class="vp-bar"><i id="vpFill"></i></div><span id="vpPct"></span></div>`;
    document.body.appendChild(el);}
  el.querySelector('#vpLabel').textContent=label;
  el.querySelector('#vpFill').style.width=Math.round(pct)+'%';
  el.querySelector('#vpPct').textContent=Math.round(pct)+'%';
}
function closeVideoProgress(){const el=document.getElementById('videoProgress');if(el)el.remove();}
function loadVideoMeta(file){
  return new Promise((resolve,reject)=>{
    const v=document.createElement('video'),url=URL.createObjectURL(file);
    v.preload='metadata';v.muted=true;v.playsInline=true;
    v.onloadedmetadata=()=>resolve({video:v,url,duration:v.duration,width:v.videoWidth,height:v.videoHeight});
    v.onerror=()=>{URL.revokeObjectURL(url);reject(new Error(L('تعذر قراءة المقطع','Could not read the clip')));};
    v.src=url;
  });
}
async function captureVideoPoster(file,at){
  try{
    const {video:v,url}=await loadVideoMeta(file);
    await new Promise(r=>{v.onseeked=r;v.onerror=r;try{v.currentTime=Math.min((v.duration||1)-.1,(at||0)+0.1);}catch(e){r();}});
    const scale=Math.min(1,640/Math.max(v.videoWidth||640,v.videoHeight||360));
    const cv=document.createElement('canvas');
    cv.width=Math.max(1,Math.round((v.videoWidth||640)*scale));cv.height=Math.max(1,Math.round((v.videoHeight||360)*scale));
    cv.getContext('2d').drawImage(v,0,0,cv.width,cv.height);
    URL.revokeObjectURL(url);
    let out=cv.toDataURL('image/jpeg',.82);
    if(out.length>300000)out=cv.toDataURL('image/jpeg',.65);
    return out;
  }catch(e){return '';}
}
async function compressVideo(file,duration,onProgress,trim){
  const {video:v,url,width,height}=await loadVideoMeta(file);
  if(!v.captureStream&&!v.mozCaptureStream)throw new Error('no-capture');
  if(typeof MediaRecorder==='undefined')throw new Error('no-recorder');
  const scale=Math.min(1,1280/Math.max(width||1280,height||720),720/Math.min(width||1280,height||720));
  const cv=document.createElement('canvas');
  cv.width=Math.max(2,Math.round((width||1280)*scale/2)*2);cv.height=Math.max(2,Math.round((height||720)*scale/2)*2);
  const cx=cv.getContext('2d');
  const stream=cv.captureStream(30);
  let audioCtx=null;
  try{
    audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    const src=audioCtx.createMediaElementSource(v);
    const dest=audioCtx.createMediaStreamDestination();
    src.connect(dest);
    dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
  }catch(e){/* silent clip still compresses */}
  const mime=['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']
    .find(m=>{try{return MediaRecorder.isTypeSupported(m);}catch(e){return false;}});
  if(!mime)throw new Error('no-mime');
  // Quality first: ~6Mbps for short clips, easing down only so a
  // full 30s clip lands near 8MB (well under the 10MB cap).
  const targetBytes=8*1024*1024;
  const bitrate=Math.round(Math.min(6000000,Math.max(2500000,(targetBytes*8)/Math.max(1,duration))));
  const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:bitrate,audioBitsPerSecond:128000});
  const chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  const done=new Promise((resolve,reject)=>{rec.onstop=resolve;rec.onerror=()=>reject(new Error('record'));});
  v.muted=false;v.volume=0;
  const t0=trim?trim.start:0,t1=trim?trim.end:(v.duration||duration);
  if(t0>0)await new Promise(r=>{v.onseeked=r;v.onerror=r;
    try{v.currentTime=t0;}catch(e){r();}setTimeout(r,1500);});
  rec.start(250);
  let raf=0;
  const draw=()=>{cx.drawImage(v,0,0,cv.width,cv.height);
    if(onProgress)onProgress(Math.min(1,Math.max(0,((v.currentTime||0)-t0))/Math.max(0.1,duration)));
    if(!v.ended)raf=requestAnimationFrame(draw);};
  draw();
  try{await v.play();}catch(e){cancelAnimationFrame(raf);try{rec.stop();}catch(_){}URL.revokeObjectURL(url);throw e;}
  await new Promise(r=>{v.onended=r;
    const tick=setInterval(()=>{if(v.currentTime>=t1||v.ended){clearInterval(tick);r();}},80);
    setTimeout(()=>{clearInterval(tick);r();},(duration+2)*1000);});
  try{v.pause();}catch(e){}
  cancelAnimationFrame(raf);
  try{rec.stop();}catch(e){}
  await done;
  URL.revokeObjectURL(url);
  if(audioCtx)audioCtx.close().catch(()=>{});
  const type=mime.split(';')[0];
  const blob=new Blob(chunks,{type});
  if(!blob.size)throw new Error('empty');
  return new File([blob],'clip.'+(type==='video/mp4'?'mp4':'webm'),{type});
}
function uploadVideoBlob(blob,duration,onProgress){
  return new Promise((resolve,reject)=>{
    const xhr=new XMLHttpRequest();
    xhr.open('POST','/api/video-media');
    xhr.setRequestHeader('Content-Type',blob.type||'video/mp4');
    xhr.setRequestHeader('X-Video-Duration',String(duration));
    xhr.upload.onprogress=e=>{if(e.lengthComputable&&onProgress)onProgress(e.loaded/e.total);};
    xhr.onload=()=>{
      let d={};try{d=JSON.parse(xhr.responseText||'{}');}catch(e){}
      if(xhr.status>=200&&xhr.status<300)resolve(d);
      else reject(new Error(d.error||L('تعذر رفع المقطع','Could not upload the clip')));
    };
    xhr.onerror=()=>reject(new Error(L('تعذر رفع المقطع — شيّك اتصالك','Upload failed — check your connection')));
    xhr.send(blob);
  });
}
async function processAndUploadVideo(file,trim){
  const meta=await loadVideoMeta(file);
  URL.revokeObjectURL(meta.url);
  const fullDuration=meta.duration;
  if(!isFinite(fullDuration)||fullDuration<=0)throw new Error(L('تعذر قراءة مدة المقطع','Could not read clip duration'));
  const range=trim?{start:Math.max(0,Math.min(fullDuration-.5,+trim.start||0)),
    end:Math.max(.5,Math.min(fullDuration,+trim.end||fullDuration))}:null;
  const duration=range?range.end-range.start:fullDuration;
  if(duration>VIDEO_MAX_SECONDS+0.5)
    throw new Error(L('المقطع أطول من 30 ثانية — قصّه أولًا','Clip is longer than 30 seconds — trim it first'));
  const poster=await captureVideoPoster(file,range?range.start:0);
  let blob=null;
  videoProgressSheet(2,L('جارٍ ضغط المقطع بجودة عالية…','Compressing clip in high quality…'));
  try{
    blob=await compressVideo(file,duration,p=>videoProgressSheet(2+p*68,L('جارٍ ضغط المقطع بجودة عالية…','Compressing clip in high quality…')),range);
    // Never ship a bigger file than the original when the original
    // already fits: keep the better quality of the two.
    if(!range&&blob.size>file.size&&file.size<=VIDEO_MAX_BYTES)blob=file;
  }catch(e){
    closeVideoProgress();
    if(range)throw new Error(L('جهازك ما يقدر يقص المقطع — جرّب مقطعًا أقصر من 30 ثانية','This device cannot trim the clip — try a clip under 30 seconds'));
    if(file.size>VIDEO_MAX_BYTES)
      throw new Error(L('جهازك ما يقدر يضغط المقطع وحجمه أكبر من 10MB — اختر مقطعًا أصغر','This device cannot compress the clip and it is over 10MB — pick a smaller clip'));
    const mb=(file.size/1048576).toFixed(1);
    if(!confirm(L(`الضغط التلقائي غير متاح على جهازك. بينرفع المقطع الأصلي بحجمه ${mb}MB كما هو، تمام؟`,
      `Auto-compression is unavailable on this device. The original ${mb}MB clip will be uploaded as-is, OK?`)))
      throw new Error(L('أُلغي الرفع','Upload cancelled'));
    blob=file;
  }
  if(blob.size>VIDEO_MAX_BYTES){closeVideoProgress();
    throw new Error(L('المقطع بعد الضغط أكبر من 10MB — اختر مقطعًا أقصر','Clip is over 10MB after compression — pick a shorter clip'));}
  videoProgressSheet(72,L('جارٍ رفع المقطع…','Uploading clip…'));
  try{
    const d=await uploadVideoBlob(blob,duration,p=>videoProgressSheet(72+p*28,L('جارٍ رفع المقطع…','Uploading clip…')));
    videoProgressSheet(100,L('تم','Done'));
    return {...d,poster,duration:d.duration||Math.round(duration*10)/10};
  }finally{setTimeout(closeVideoProgress,350);}
}
function pickVideo(cb){
  pickFile('video/mp4,video/webm,video/quicktime',async f=>{
    try{cb(await processAndUploadVideo(f));}
    catch(e){closeVideoProgress();toast(e.message||L('تعذر رفع المقطع','Could not upload the clip'));}
  });
}
function pickMedia(cb){
  pickFile('image/*,video/mp4,video/webm,video/quicktime',async f=>{
    if(f.type.startsWith('video/')){
      try{const d=await processAndUploadVideo(f);cb(d.url,{poster:d.poster,duration:d.duration,videoHash:d.videoHash});}
      catch(e){closeVideoProgress();toast(e.message||L('تعذر رفع المقطع','Could not upload the clip'));}
    }else{try{cb(await fileToDataUrl(f,1600,false,400000));}catch(e){toast(L('تعذر قراءة الصورة','Could not read the image'));}}
  });
}
const fmtClipDur=s=>{s=Math.max(0,Math.round(+s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const mediaHtml=(m,cls='cover-media',poster='',duration=0)=>!m?'':(String(m).startsWith('data:video/')||String(m).startsWith('/vid/'))
  ?`<span class="clip-wrap"><video class="${cls}" src="${esc(m)}" ${poster?`poster="${esc(poster)}"`:''} controls playsinline preload="metadata"></video>${duration?`<span class="clip-dur">${fmtClipDur(duration)}</span>`:''}</span>`
  :`<img decoding="async" class="${cls}" src="${m}" alt="">`;
/* ===== Rich editors: lazy chunk (first-load weight) =====
   Display helpers stay here (post/wiki rendering uses them); the
   editor screens load on first openRichEditor. ED lives here so
   back-navigation guards can read it before the chunk loads. */
let ED=null;
function bgPickerHtml(current,onPick){
  const sw=(val,cls,style,label)=>`<button type="button" class="bg-swatch ${cls||''} ${current===val?'on':''}"
    style="${style||''}" title="${label}" aria-label="${label}" onclick="${onPick}('${val}')">
    ${current===val?`<span class="bg-check">${icon('check',22)}</span>`:''}</button>`;
  return `<div class="bg-row">
    <button type="button" class="bg-plus" title="${L('رفع خلفية من الجهاز','Upload a background')}" onclick="${onPick}('upload')">+</button>
    ${sw('','','background:#fff',L('بدون خلفية','No background'))}
    ${BG_PRESETS.map(p=>sw(p,'',bgCss(p),p)).join('')}
    ${['#5b1220','#7c3aed','#0b84ff','#0a9d58','#111827'].map(c=>sw(c,'','background:'+c,c)).join('')}
  </div>`;
}
function bgRowHtml(label){
  const d=ED.data;
  return `<button type="button" class="ed-row" onclick="ED.bgOpen=!ED.bgOpen;renderRichEditor()">
    <span style="color:#7a8a99">${icon('palette',24)}</span>
    <span class="grow" style="text-align:center">${label}<br><small style="color:#9a9aa6">(${L('اختياري','Optional')})</small></span>
    <span class="bg-swatch ${BG_PRESET_CLASS[d.background]||''}" style="width:38px;height:38px;${d.background&&!BG_PRESET_CLASS[d.background]?bgCss(d.background):''};${!d.background?'background:linear-gradient(to top right,transparent calc(50% - 1px),#e5484d calc(50% - 1px),#e5484d calc(50% + 1px),transparent calc(50% + 1px))':''}"></span>
  </button>${ED.bgOpen?bgPickerHtml(d.background,'edPickBg'):''}`;
}
function wikiInfoLabel(label){
  const defaults={'My Rating':['تقييمي','My Rating','Mi valoración','Minha avaliação','Моя оценка'],
    'What I Like':['وش يعجبني','What I Like','Lo que me gusta','O que eu gosto','Что нравится'],
    'Dislike':['وش ما يعجبني','Dislike','Lo que no me gusta','O que não gosto','Что не нравится']};
  const row=defaults[String(label||'').trim()];
  return row?L(row[0],row[1],row[2],row[3],row[4]):label;
}
function sensitiveWarningHtml(p){
  if(!p||!p.sensitive||p.sensitive==='none')return '';
  return `<div class="sensitive-warn">${icon('alert',16)}<span>${sensitiveLabel(p.sensitive)}</span><span>${L('اضغط الصور لعرضها','Tap the images to view','Toca las imágenes para verlas','Toque nas imagens para ver','Нажмите на фото, чтобы посмотреть')}</span></div>`;
}
function imagePostPhotosHtml(p){
  const list=[...new Set([...(p.gallery||[]),...(p.image?[p.image]:[])].filter(Boolean))];
  if(!list.length)return '';
  const blur=p.sensitive&&p.sensitive!=='none';
  return `${sensitiveWarningHtml(p)}<div class="image-post-photos ${blur?'sensitive-blur':''}" onclick="this.classList.remove('sensitive-blur')">
    ${list.map((src,i)=>`<img decoding="async" src="${esc(src)}" alt="" loading="lazy" class="${p.imageFormat43&&i===0?'fmt43':''}">`).join('')}</div>`;
}
function blogPanelHtml(blocks,cover){
  let coverSkipped=false;
  return `<div class="blog-panel">${(blocks||[]).filter(b=>{
      if(b.type==='image'&&cover&&b.image===cover&&!coverSkipped){coverSkipped=true;return false;}
      return true;}).map(b=>b.type==='image'
    ?`<figure class="blog-fig"><img decoding="async" src="${b.image}" alt="">${b.caption?`<figcaption>${esc(b.caption)}</figcaption>`:''}</figure>`
    :`<p style="white-space:pre-wrap;margin:0 0 10px;color:${BLOG_DARK_INK[String(b.format.color||'').toLowerCase()]||esc(b.format.color)};font-weight:${b.format.bold?800:400};font-style:${b.format.italic?'italic':'normal'};font-size:${b.format.size==='heading'?19:b.format.size==='large'?16:13.5}px">${esc(b.text)}</p>`).join('')}</div>`;
}
let __editorChunkPromise=null;
function loadEditorChunk(){
  if(window.__editorChunk)return Promise.resolve(window.__editorChunk);
  if(!__editorChunkPromise)__editorChunkPromise=loadLazyChunk('/chunk/editors.js?v=1','__editorChunk',{retry:()=>loadEditorChunk()})
    .catch(e=>{__editorChunkPromise=null;throw e;});
  return __editorChunkPromise;
}
async function openRichEditor(cid,kind,src,opts={}){const c=await loadEditorChunk();return c.openRichEditor(cid,kind,src,opts);}
function renderRichEditor(){if(window.__editorChunk)return window.__editorChunk.renderRichEditor();}
function edBack(){if(window.__editorChunk)return window.__editorChunk.edBack();}
function edQueueSave(){if(window.__editorChunk)return window.__editorChunk.edQueueSave();}

function openCreateRoomIn(cid){
  recordScreen({type:'roomCreate',cid});
  clearTimers();closeSheet();closeCreateMenu();
  RC={cid,name:'',desc:'',cover:'',background:''};
  renderRoomCreate();window.scrollTo(0,0);
}
function rcPickBg(val){
  if(val==='upload'){pickImage(img=>{RC.background=img;renderRoomCreate();},700);return;}
  RC.background=val;renderRoomCreate();
}
function renderRoomCreate(){
  view.innerHTML=`<div class="rc-wrap">
   <div class="rc-blur" style="${RC.cover?`background-image:url(${RC.cover})`:bgCss(RC.background)}"></div>
   <div class="rc-content">
    <div class="ed-head" style="background:transparent;box-shadow:none">
      <button class="ed-headbtn" onclick="navBack()" aria-label="${L('رجوع','Back')}">${icon('back',24)}</button>
      <div class="ed-title">Public Chatroom</div>
      <button class="ed-headbtn" onclick="createRoomSubmit()">${L('إنشاء','Create')}</button></div>
    <div class="rc-cover" style="${RC.cover?`background-image:linear-gradient(180deg,#00000022,#00000055),url(${RC.cover})`:''}"
      onclick="pickImage(img=>{RC.cover=img;renderRoomCreate();},900)">
      <span class="rc-change">${icon('camera',17)} ${RC.cover?L('تغيير الغلاف','Change the cover'):L('أضف غلافًا (مطلوب)','Add a cover (required)')}</span></div>
    <div class="rc-field"><input placeholder="${L('العنوان','Title')}" value="${esc(RC.name)}" maxlength="40"
      oninput="RC.name=this.value"></div>
    <div class="rc-field"><textarea rows="5" style="margin:0" maxlength="1000"
      placeholder="${L('اكتب رسالة الترحيب، وصِف موضوع الدردشة أو قوانينها…','Write a welcome message, describe the chat topic or its rules…')}"
      oninput="RC.desc=this.value">${esc(RC.desc)}</textarea></div>
    <div style="padding:2px 18px 0;font-weight:700;font-size:calc(13px*var(--fs,1))">${L('خلفية الغرفة','Chat background')}</div>
    ${bgPickerHtml(RC.background,'rcPickBg')}
    <p class="rc-note">${L('بإنشاء هذه الغرفة أنت مسؤول عن إبقاء الحوار مناسبًا ومتوافقًا مع إرشادات Saudimino، ولك إدارتها كصاحب لها.',
      'By creating this chatroom you are responsible for keeping the conversation appropriate and in line with Saudimino guidelines.')}</p>
   </div></div>`;
}
async function createRoomSubmit(){
  if(!RC.cover){toast(L('غلاف الدردشة العامة مطلوب — أضف صورة غلاف أولًا','A cover is required — add a cover image first'));return;}
  if(!RC.name.trim()){toast(L('عنوان الغرفة مطلوب','Chat title is required'));return;}
  try{
    const d=await post(`/api/communities/${RC.cid}/rooms`,{name:RC.name.trim(),
      description:RC.desc.trim().slice(0,160),longDescription:RC.desc.trim(),
      cover:RC.cover,background:RC.background});
    const cid=RC.cid;RC=null;navReplaceNext=true;
    toast(L('انشئت الغرفة — صارت في My Chats','Chatroom created — it is in My Chats'));
    openRoom(d.room.id,cid);
  }catch(e){toast(e.message);}
}

function communityBack(cid){
  // Header back always leaves the community (any tab, incl. Trend):
  // unlock, exit fullscreen, and land on global Discover — same as drawer Exit.
  if(isCommunityLocked()&&lockedCommunityId===cid){exitCommunityMode('discover');return;}
  previewCommunityId=null;
  if(!me){renderGuestExplore();return;}
  setTab('communities',true);
}
function communityActiveCardsHtml(c,data){
  if(typeof modulesOf==='function'&&!modulesOf(c).featured.featureRooms)return '';
  const live=(data.live||[]).map(l=>{
    const room=(data.rooms||[]).find(r=>r.id===l.roomId);
    return {live:true,id:l.id,name:l.title,host:l.host,count:(l.participants||[]).length,
      cover:(room&&(room.banner||room.cover))||c.cover,action:isPreviewing(c.id)?`showPreviewJoinPrompt(${c.id})`:(l.type==='screen'&&l.roomId?`openRoom(${l.roomId},${c.id})`:`openLive(${l.id})`)};
  });
  /* Header room cards: only chats with someone online in them right
     now (onlineNow presence), most online first; empty chats vanish. */
  const rooms=(data.rooms||[]).filter(r=>!r.archived&&(r.onlineNow||0)>0).slice()
    .sort((a,b)=>((b.onlineNow||0)-(a.onlineNow||0))||((b.lastMessage?b.lastMessage.createdAt:0)-(a.lastMessage?a.lastMessage.createdAt:0)))
    .map(r=>({live:!!(r.live&&(r.live.voice||r.live.screen)),id:r.id,name:r.name,host:r.host,
      count:r.onlineNow||0,time:(r.lastMessage&&r.lastMessage.createdAt)||r.createdAt||0,cover:r.banner||r.cover||c.cover,action:!me?`openGuestChatPreview(${c.id},${r.id},{browsing:true})`:`openRoom(${r.id},${c.id})`}));
  const liveRoomIds=new Set((data.live||[]).map(l=>l.roomId).filter(Boolean));
  const cards=[...live.filter(x=>x.count>0),...rooms.filter(r=>!liveRoomIds.has(r.id))]
    .sort((a,b)=>(b.count-a.count)||((b.time||0)-(a.time||0))).slice(0,10);
  if(!cards.length)return '';
  return `<div class="comm-active-cards">${cards.map(x=>`
   <button class="comm-active-card ${!x.cover&&c.saudi?'sadu':''}" style="${x.cover?`background-image:url(${x.cover});background-size:cover;background-position:center`:c.saudi?'':`background:linear-gradient(150deg,${commThemeColor(c)},${commThemeDark(c)})`}" onclick="${x.action}">
    <span class="comm-active-shade"></span>
    <span class="comm-active-host">${x.host?avatar(x.host,27):''}</span>
    ${x.live?`<span class="comm-active-live"><i></i>Live</span>`:''}
    <span class="comm-active-name">${esc(x.name)}</span>
    ${x.time?`<span class="comm-active-time">${new Date(x.time).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'})}</span>`:''}
    <span class="comm-active-count">${icon('users',11)} ${x.count}</span>
   </button>`).join('')}</div>`;
}
let commData=null;
/* Cheap change signature for the 30s community auto-refresh: volatile
   presence fields are stripped so an unchanged community never triggers
   a full-page re-render (the periodic hitch). */
function commDataSig(d){
  if(!d)return '';
  try{const t=JSON.stringify(d,(k,v)=>(k==='online'||k==='lastSeen')?undefined:v);
    let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;
    return t.length+':'+h;}catch(e){return '';}
}
/* Home Page Layout pages (studio): every key is a real community tab
   with real content. page:/room:/category:/url: entries are added by
   leaders from Select a Page. */
const HOME_PAGES=()=>({
 officialhome:{label:L('الأساسية','Home','Inicio'),icon:'home',color:'#2563eb'},
 constitution:{label:L('الإرشادات','Guidelines','Directrices'),icon:'scales',color:'#f59e0b'},
 trend:{label:L('المميز','Featured','Destacado'),icon:'star',color:'#f59e0b'},
 latest:{label:L('أحدث المنشورات','Latest Feed','Últimas publicaciones'),icon:'clock',color:'#0ea5e9'},
 chats:{label:L('غرف الدردشة العامة','Public Chatrooms','Salas públicas'),icon:'chat',color:'#22c55e'},
 wiki:{label:L('الويكي','Wiki','Wiki'),icon:'book',color:'#f59e0b'},
 quizzes:{label:L('الاختبارات','Quizzes','Cuestionarios'),icon:'note',color:'#a855f7'},
 polls:{label:L('الاستطلاعات','Polls','Encuestas'),icon:'chart',color:'#0ea5e9'},
 recommended:{label:L('المقترح','Recommended','Recomendado'),icon:'sparkles',color:'#a855f7'},
 following:{label:L('منشورات من أتابعهم','Following Feed','De quienes sigo'),icon:'users',color:'#1597e8'},
 mychats:{label:L('دردشاتي','My Chats','Mis chats'),icon:'chat',color:'#22c55e'},
 leaderboards:{label:L('لوحات الصدارة','Leaderboards','Clasificaciones'),icon:'crown',color:'#e5484d'},
 categories:{label:L('تصنيفات المنشورات','Post Categories','Categorías'),icon:'layers',color:'#6366f1'},
 images:{label:L('منشورات الصور','Image Posts','Publicaciones con imagen'),icon:'image',color:'#ec4899'},
 blogs:{label:L('المدونات','Blogs','Blogs'),icon:'note',color:'#0fb5ba'},
 links:{label:L('منشورات الروابط','Link Posts','Publicaciones con enlace'),icon:'link',color:'#1597e8'},
 questions:{label:L('الأسئلة','Questions','Preguntas'),icon:'help',color:'#f97316'},
 shared:{label:L('المجلد المشترك','Shared Folder','Carpeta compartida'),icon:'folder',color:'#f59e0b'},
 external:{label:L('المحتوى الخارجي','External Content','Contenido externo'),icon:'globe',color:'#0ea5e9'},
 stories:{label:L('القصص','Stories','Historias'),icon:'film',color:'#7c3aed'},
 home:{label:L('الرئيسية','Home','Inicio'),icon:'home',color:'#1597e8'}
});
const POST_CATEGORY_LABELS=()=>({general:L('عام','General','General'),discussion:L('نقاش','Discussion','Discusión'),
 announcements:L('إعلانات','Announcements','Anuncios'),events:L('فعاليات','Events','Eventos'),
 art:L('فن','Art','Arte'),games:L('ألعاب','Games','Juegos'),tech:L('تقنية','Tech','Tecnología'),
 culture:L('ثقافة','Culture','Cultura'),sports:L('رياضة','Sports','Deportes'),other:L('أخرى','Other','Otros')});
function homeLayoutOf(c){
  const layout=(c&&Array.isArray(c.homeLayout)?c.homeLayout:[])
    .filter(e=>e&&e.key).slice(0,10);
  if(layout.length)return layout;
  return ['constitution','trend','latest','chats','wiki','quizzes','polls'].map(key=>({key,alias:''}));
}
function homePageLabel(c,key){
  const entry=homeLayoutOf(c).find(e=>e.key===key);
  if(entry&&entry.alias)return entry.alias;
  if(c.pageAliases&&c.pageAliases[key])return c.pageAliases[key];
  const pages=HOME_PAGES();
  if(pages[key])return pages[key].label;
  if(key.startsWith('page:')){const pg=(c.customPages||[]).find(x=>'page:'+x.id===key);return pg?pg.title:key;}
  if(key.startsWith('url:')){const pg=(c.urlPages||[]).find(x=>'url:'+x.id===key);return pg?pg.title:key;}
  if(key.startsWith('room:')){
    const r=(commData&&commData.rooms||[]).find(x=>'room:'+x.id===key);
    return r?r.name:L('غرفة دردشة','Chatroom','Sala de chat');}
  if(key.startsWith('category:')){
    const cat=(modulesOf(c).categoriesList||[]).find(x=>x.id===key.slice(9));
    return (cat&&cat.label)||POST_CATEGORY_LABELS()[key.slice(9)]||key.slice(9);}
  if(key.startsWith('module:'))return MODULE_DEFS()[key.slice(7)]?MODULE_DEFS()[key.slice(7)].label:key;
  return key;
}
function homePageIcon(key){
  const pages=HOME_PAGES();
  if(pages[key])return pages[key];
  if(key.startsWith('room:'))return{icon:'chat',color:'#22c55e'};
  if(key.startsWith('category:'))return{icon:'layers',color:'#6366f1'};
  if(key.startsWith('url:'))return{icon:'globe',color:'#0ea5e9'};
  if(key.startsWith('module:')&&MODULE_DEFS()[key.slice(7)])return MODULE_DEFS()[key.slice(7)];
  return{icon:'note',color:'#ec4899'};
}
const COMMUNITY_TAB_LABELS_ALL=()=>Object.fromEntries(
  Object.entries(HOME_PAGES()).filter(([k])=>k!=='home').map(([k,v])=>[k,v.label]));
const COMMUNITY_TAB_LABELS=c=>Object.fromEntries(
  homeLayoutOf(c).map(e=>[e.key,homePageLabel(c,e.key)]));
function communityTabsOrdered(c){
  return homeLayoutOf(c).map(e=>[e.key,homePageLabel(c,e.key)]);
}
function communityStartTab(c){
  const keys=homeLayoutOf(c).map(e=>e.key);
  if(c&&keys.includes(c.startTab))return c.startTab;
  return keys.includes('trend')?'trend':keys[0];
}
function validCommTabKey(t){
  return !!t&&(HOME_PAGES()[t]&&t!=='home'||/^(page|room|url):\d+$/.test(t)||/^category:[a-z0-9_-]+$/.test(t)||/^module:[a-z]+$/.test(t));
}
/* Manual refresh = refresh EVERYTHING. First ask the server (bypassing
   every cache) whether a newer build of the app itself was deployed:
   if so, clear Cache Storage, update/unregister the service worker and
   reload straight into the new version, restoring the same community,
   tab and scroll position. Login (cookie) and drafts (localStorage /
   server drafts) are untouched. If the build is current, just re-fetch
   the community data in place as before. */
function currentAppVersion(){
  const m=document.querySelector('meta[name="app-version"]');
  return m?m.getAttribute('content'):'';
}
async function reloadIntoLatestApp(cid,globalTab=null,opts=null){
  const quiet=!!(opts&&opts.quiet);
  if(quiet){
    /* Member quiet update: flag the next boot to skip splash/intro
       without the veil, and clear any veiled-update leftovers. */
    try{sessionStorage.setItem('saudimino-quiet-update',String(Date.now()));
      sessionStorage.removeItem('saudimino-update-veil');
      sessionStorage.removeItem('saudimino-update-screen');}catch(e){}
  }else showAppUpdateVeil();
  const veilMin=new Promise(r=>setTimeout(r,quiet?0:300));
  try{sessionStorage.setItem('saudimino-refresh-restore',JSON.stringify(
    {cid,tab:commTab,globalTab,hash:location.hash||'',desc:(typeof navStack!=='undefined'&&navStack.length?navStack[navStack.length-1].desc:null),
     nav:(typeof navStack!=='undefined'?navStack.slice(-12).map(e=>e.desc):[]),y:window.scrollY,at:Date.now()}));}catch(e){}
  try{
    /* Per-asset content hashes: unchanged assets stay cached across
       deploys, so an update reload must NOT clear Cache Storage or
       unregister the SW (that forced a full re-download). Just ask
       the SW to check for a new version; the reload fetches fresh
       HTML and only the assets whose hash changed. */
    await Promise.race([(async()=>{try{
      if('serviceWorker' in navigator){
        const reg=await navigator.serviceWorker.getRegistration();
        if(reg)await reg.update().catch(()=>{});
      }
    }catch(e){}})(),new Promise(r=>setTimeout(r,900))]);
  }catch(e){}
  await veilMin;
  location.reload();
}
async function refreshCommunity(cid,btn){
  if(window._commRefreshing)return;
  window._commRefreshing=true;
  if(btn){btn.classList.add('spinning');btn.disabled=true;btn.setAttribute('aria-busy','true');}
  try{
    let latest='';
    try{
      const r=await fetch('/api/app-version?_='+Date.now(),
        {cache:'no-store',credentials:'same-origin',headers:{'Cache-Control':'no-cache'}});
      if(r.ok)latest=(await r.json()).version||'';
    }catch(e){}
    if(latest&&currentAppVersion()&&latest!==currentAppVersion()){
      await reloadIntoLatestApp(cid);
      return;
    }
    apiCacheClear();
    await refreshBoot().catch(()=>{});
    await openCommunity(cid,commTab,true);
    toast(L('تحدّث كل شي ✓','Everything refreshed ✓'));
  }catch(e){
    toast(e.message||L('تعذر التحديث، جرّب مرة ثانية','Refresh failed, try again'));
    if(btn&&btn.isConnected){btn.classList.remove('spinning');btn.disabled=false;btn.removeAttribute('aria-busy');}
  }finally{window._commRefreshing=false;}
}
async function refreshGlobal(btn){
  if(window._globalRefreshing)return;
  window._globalRefreshing=true;
  if(btn){btn.classList.add('spinning');btn.disabled=true;btn.setAttribute('aria-busy','true');}
  const y=window.scrollY;
  try{
    let latest='';
    try{
      const r=await fetch('/api/app-version?_='+Date.now(),
        {cache:'no-store',credentials:'same-origin',headers:{'Cache-Control':'no-cache'}});
      if(r.ok)latest=(await r.json()).version||'';
    }catch(e){}
    if(latest&&currentAppVersion()&&latest!==currentAppVersion()){
      await reloadIntoLatestApp(null,tab);
      return;
    }
    apiCacheClear();
    myChatsCache=null;
    await refreshBoot();
    await render();
    window.scrollTo(0,y);
    toast(L('تحدّث كل شي ✓','Everything refreshed ✓'));
  }catch(e){
    toast(e.message||L('تعذر التحديث، جرّب مرة ثانية','Refresh failed, try again'));
    if(btn&&btn.isConnected){btn.classList.remove('spinning');btn.disabled=false;btn.removeAttribute('aria-busy');}
  }finally{window._globalRefreshing=false;}
}
const commScrollY={};
/* Community entry transition: 'slide' from the side drawer (new page
   slides in pushing the current one out), 'zoom' from Explore / the
   communities tab (zoom + fade). Runs only around the DOM swap after
   data is ready, so navigation is never delayed; reduced motion and
   same-community/tab/refresh navigation skip it entirely. */
function applyCommunityTransition(kind,apply){
  const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!kind||reduced){apply();return;}
  if(document.startViewTransition){
    document.documentElement.dataset.commTransition=kind;
    try{
      const vt=document.startViewTransition(()=>apply());
      const done=()=>{if(document.documentElement.dataset.commTransition===kind)delete document.documentElement.dataset.commTransition;};
      if(vt.finished)vt.finished.then(done,done);else setTimeout(done,450);
      if(vt.ready&&vt.ready.catch)vt.ready.catch(()=>{});
      return;
    }catch(e){delete document.documentElement.dataset.commTransition;}
  }
  apply();
  const v=document.getElementById('view');if(!v)return;
  const cls=kind==='slide'?'comm-enter-slide':'comm-enter-zoom';
  v.classList.remove('comm-enter-slide','comm-enter-zoom');void v.offsetWidth;v.classList.add(cls);
  setTimeout(()=>v.classList.remove(cls),380);
}
function homePostsHtml(posts,c,emptyText){
  const list=(posts||[]).filter(p=>!p.wikiCatalogCopyOf);
  if(!list.length)return `<div class="card muted" style="margin-top:12px">${emptyText}</div>`;
  return `<section class="latest-sec">${list.map(p=>latestRowHtml(p,c)).join('')}</section>`;
}
function openAppealSheet(cid){
  openSheet(`<h3>${L('تقديم طعن','Submit an appeal','Presentar apelación')}</h3>
   <p class="hint">${L('اكتب سبب طلب فك الحظر أو الكتم، ويوصله قادة المجتمع للمراجعة.','Write why the ban or mute should be lifted; leaders will review it.','Escribe el motivo; los líderes lo revisarán.')}</p>
   <textarea id="appealText" rows="4" maxlength="1000" style="width:100%;padding:13px 14px;margin-bottom:12px"></textarea>
   <button class="btn primary block" onclick="submitAppeal(${cid})">${L('إرسال الطعن','Send appeal','Enviar apelación')}</button>`,null,true);
}
async function submitAppeal(cid){
  const text=($('#appealText')||{}).value.trim();
  if(!text){toast(L('اكتب سبب الطعن','Write the appeal reason','Escribe el motivo'));return;}
  try{
    await post(`/api/communities/${cid}/appeal`,{text});
    closeSheet();
    toast(L('انرسل طعنك للقادة ✓','Appeal sent to leaders ✓','Apelación enviada ✓'));
  }catch(e){toast(e.message);}
}
async function sharedUpload(cid,input){
  const f=input.files&&input.files[0];input.value='';if(!f)return;
  try{
    const image=await fileToDataUrl(f,1600);
    const d=await post(`/api/communities/${cid}/shared-upload`,{image,title:f.name.replace(/\.[^.]+$/,'').slice(0,80)});
    if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
    toast(L('انرفعت للمجلد المشترك ✓','Uploaded to the shared folder ✓','Subido ✓'));
    openCommunity(cid,'shared',true);
  }catch(e){toast(e.message);}
}
async function sharedDelete(cid,itemId){
  try{
    const d=await post(`/api/communities/${cid}/shared-delete`,{itemId});
    if(curComm&&curComm.id===cid)Object.assign(curComm,d.community);
    openCommunity(cid,'shared',true);
  }catch(e){toast(e.message);}
}
/* الأساسية of the official Arabic forum: what Ruckus is, what the
   Arabic community is, app news, and Arab-only events. Approved
   preview 2026-12-24 (no «لقاءات مباشرة», name stays Ruckus). */
function officialArHomeHtml(c,preview){
  const room=(commData.rooms||[]).find(r=>r.kind==='chat'&&!r.archived)
    ||(commData.rooms||[]).find(r=>!r.archived);
  const enter=preview?`showPreviewJoinPrompt(${c.id})`
    :room?`openRoom(${room.id},${c.id})`:`openCommunity(${c.id},'chats')`;
  return `<div class="oh-wrap" dir="rtl"${ohForumStyle(c)}>
  <section class="oh-card">
    <div class="oh-kicker">وش هو التطبيق؟</div>
    <div class="oh-title">Ruckus مجتمعات: أنت تصنعها</div>
    <p class="oh-text">تطبيق مجتمعات: كل اهتمام له مجتمع، وكل مجتمع له دردشاته ومنشوراته وأعضاؤه. انضم لمجتمع يعجبك، أو اصنع مجتمعك بنفسك واجمع ناسك حوله.</p>
    <div class="oh-grid">
      <div class="oh-mini"><b>${icon('chat',16)} مجتمعات ودردشات</b><span>غرف عامة وخاصة وصوتية وغرف مشاهدة ولايف.</span></div>
      <div class="oh-mini"><b>${icon('book',16)} منشورات وويكي</b><span>اكتب وصوّت وشارك بمداخل ويكي تبني كتالوج مجتمعك.</span></div>
      <div class="oh-mini"><b>${icon('crown',16)} شعبية ولفلات</b><span>نشاطك اليومي يرفع شعبيتك ولفلك داخل كل مجتمع.</span></div>
      <div class="oh-mini"><b>${icon('gamepad',16)} ألعاب ومتجر</b><span>العب مع الأعضاء وزيّن بروفايلك بإطارات وفقاعات.</span></div>
    </div>
  </section>
  <section class="oh-card">
    <div class="oh-kicker">وش هو المجتمع العربي؟</div>
    <div class="oh-title">بيت العرب الرسمي</div>
    <p class="oh-text">هذا المجتمع هو الواجهة العربية الرسمية للتطبيق: هنا تنزل أخبار التطبيق وتحديثاته أول بأول، وهنا نسمع اقتراحاتكم وملاحظاتكم ونبني عليها. إذا تبغى تعرف وش الجديد، أو وش جاي بالطريق، مكانك هنا.</p>
  </section>
  <section class="oh-card">
    <div class="oh-kicker">أخبار التطبيق</div>
    <div class="oh-title">آخر الأخبار والتحديثات</div>
    <div class="oh-row"><span class="oh-row-ic">!</span><div><b>إعلانات رسمية</b><span>كل تحديث جديد وميزة تنزل، تُعلن هنا أولًا قبل أي مكان.</span></div></div>
    <div class="oh-row"><span class="oh-row-ic">ج</span><div><b>وش جاي بالطريق</b><span>لمحات عن الميزات القادمة ومواعيدها التقريبية.</span></div></div>
    <div class="oh-row"><span class="oh-row-ic">؟</span><div><b>اقتراحاتكم</b><span>شارك فكرتك، وأفضل الاقتراحات توصل لفريق التطبيق مباشرة.</span></div></div>
  </section>
  <section class="oh-card oh-exclusive">
    <div class="oh-kicker">حصري للعرب</div>
    <div class="oh-title">فعاليات وأحداث عربية خاصة</div>
    <p class="oh-text">المجتمع العربي له فعالياته الخاصة اللي ما تلقاها بأي قسم ثاني:</p>
    <div class="oh-grid">
      <div class="oh-mini"><b>مسابقات وتحديات</b><span>تحديات أسبوعية بجوائز ريالات وشعبية.</span></div>
      <div class="oh-mini"><b>فعاليات موسمية</b><span>أحداث خاصة بالمناسبات العربية والإسلامية.</span></div>
      <div class="oh-mini oh-wide"><b>تكريم المميزين</b><span>إبراز أنشط الأعضاء وأفضل المحتوى العربي.</span></div>
    </div>
  </section>
  <section class="oh-card">
    <div class="oh-kicker">كيف تبدأ؟</div>
    <div class="oh-title">ثلاث خطوات وتصير منّا</div>
    <div class="oh-steps">
      <div class="oh-step"><i>١</i><b>ادخل الدردشة الرسمية</b></div>
      <div class="oh-step"><i>٢</i><b>عرّف بنفسك وسلّم</b></div>
      <div class="oh-step"><i>٣</i><b>تابع الأخبار وشارك بالفعاليات</b></div>
    </div>
  </section>
  <button class="oh-cta" onclick="${enter}">ادخل الدردشة الرسمية</button>
  </div>`;
}
/* الإرشادات والقوانين of the official Arabic forum. Approved
   preview 2026-12-24; Arabic forum only, other communities keep the
   plain description/rules constitution page. */
function officialArGuidelinesHtml(c,preview){
  const row=(ic,cls,title,text)=>`<div class="oh-row"><span class="oh-row-ic ${cls}">${ic}</span><div><b>${title}</b><span>${text}</span></div></div>`;
  return `<div class="oh-wrap" dir="rtl"${ohForumStyle(c)}>
  <section class="oh-card">
    <div class="oh-kicker">إرشادات المجتمع</div>
    <div class="oh-title">أهلًا بك في بيت العرب</div>
    <p class="oh-text">عشان يبقى مكاننا مريح وآمن للكل، التزم بالإرشادات ذي في الدردشة والمنشورات والخاص. وجودك هنا يعني موافقتك عليها.</p>
    <div class="oh-grid">
      <div class="oh-mini"><b>احترام الجميع</b><span>اختلف برأيك بدون إساءة أو سخرية من أي عضو.</span></div>
      <div class="oh-mini"><b>كلام نظيف</b><span>بدون ألفاظ بذيئة أو إيحاءات مسيئة.</span></div>
      <div class="oh-mini"><b>محتوى مناسب</b><span>شارك ما يناسب كل الأعمار والثقافات العربية.</span></div>
      <div class="oh-mini"><b>خصوصية الأعضاء</b><span>لا تنشر صور أو معلومات أحد بدون إذنه.</span></div>
    </div>
  </section>
  <section class="oh-card">
    <div class="oh-kicker">القوانين</div>
    <div class="oh-title">ممنوعات واضحة</div>
    ${row('١','red','السب والتنمر والتحرش','أي إساءة موجهة لعضو أو مجموعة ممنوعة تمامًا.')}
    ${row('٢','red','المحتوى الجنسي أو العنيف','صور أو كلام أو روابط مخلة أو صادمة ممنوعة.')}
    ${row('٣','red','السبام والإعلانات','تكرار الرسائل والترويج والروابط المشبوهة ممنوعة.')}
    ${row('٤','red','انتحال الشخصية','لا تنتحل عضوًا أو إدارة، ولا تنشر بيانات خاصة.')}
    ${row('٥','red','الحسابات الوهمية والتلاعب','تعدد الحسابات للتلاعب بالشعبية أو الفعاليات ممنوع.')}
    ${row('٦','red','الفتن والكراهية','إثارة النعرات بين الدول أو الأديان أو المذاهب ممنوعة.')}
  </section>
  <section class="oh-card">
    <div class="oh-kicker">آداب المشاركة</div>
    <div class="oh-title">خلّ مشاركتك تضيف</div>
    ${row('د','','في الدردشة','لا تغرق الغرفة بالتكرار أو الملصقات، وخلك في موضوع الغرفة.')}
    ${row('م','','في المنشورات والويكي','عنوان واضح ومحتوى منك، واذكر المصدر إذا نقلت عن غيرك.')}
    ${row('خ','','في الخاص','احترم رفض الطرف الثاني، ولا ترسل محتوى ما طلبه منك.')}
  </section>
  <section class="oh-card oh-exclusive">
    <div class="oh-kicker">العقوبات</div>
    <div class="oh-title">وش يصير عند المخالفة</div>
    <p class="oh-text">العقوبة على حسب خطورة المخالفة وتكرارها، والمخالفات الجسيمة ممكن توصل للحظر مباشرة بدون تنبيه.</p>
    <div class="oh-penalties">
      <div class="oh-mini"><b>تنبيه</b><span>تذكير بالإرشادات</span></div>
      <div class="oh-mini"><b>تحذير أو ضربة</b><span>تسجل على حسابك</span></div>
      <div class="oh-mini"><b>كتم أو حظر</b><span>إبعاد مؤقت أو دائم</span></div>
    </div>
  </section>
  <section class="oh-card">
    <div class="oh-kicker">البلاغات والطعن</div>
    <div class="oh-title">شفت مخالفة؟ بلّغ</div>
    <p class="oh-text">لا ترد بالمثل ولا تفتح مشكلة بالدردشة. بلّغ عن الرسالة أو العضو، والإدارة تراجع البلاغ بسرية. وإذا انحظرت وتحس الحظر ظالم، قدّم طعنًا من البلاغات.</p>
  </section>
  <button class="oh-cta" onclick="${preview?`showPreviewJoinPrompt(${c.id})`:'openSupportPage()'}">فتح البلاغات</button>
  </div>`;
}
/* EN/ES official forums: same separate Home + Guidelines pages and
   design as the Arabic forum, translated for their section. */
function officialIntlHomeHtml(c,preview){
  const es=c.official==='es';
  const room=(commData.rooms||[]).find(r=>r.kind==='chat'&&!r.archived)
    ||(commData.rooms||[]).find(r=>!r.archived);
  const enter=preview?`showPreviewJoinPrompt(${c.id})`
    :room?`openRoom(${room.id},${c.id})`:`openCommunity(${c.id},'chats')`;
  const T=c.official==='pt'?{
    dir:'ltr',k1:'O que é o app?',t1:'Ruckus: comunidades que você cria',
    p1:'Um app de comunidades: cada interesse tem sua comunidade, e cada comunidade tem seus chats, publicações e membros. Entre em uma que você goste ou crie a sua e reúna sua gente.',
    m1:['Comunidades e chats','Salas públicas e privadas, de voz, de exibição e ao vivo.'],
    m2:['Publicações e wiki','Escreva, vote e adicione verbetes wiki ao catálogo da sua comunidade.'],
    m3:['Reputação e níveis','Sua atividade diária aumenta sua reputação e seu nível em cada comunidade.'],
    m4:['Jogos e loja','Jogue com os membros e decore seu perfil com molduras e bolhas.'],
    k2:'O que é a comunidade em português?',t2:'A casa oficial em português',
    p2:'Esta comunidade é a cara oficial em português do app: aqui chegam primeiro as novidades e atualizações, e aqui ouvimos suas sugestões. Se quer saber o que há de novo ou o que vem por aí, este é o seu lugar.',
    k3:'Novidades do app',t3:'Últimas novidades e atualizações',
    r1:['Anúncios oficiais','Cada atualização e recurso novo é anunciado aqui primeiro.'],
    r2:['O que vem por aí','Prévias dos próximos recursos e seus prazos aproximados.'],
    r3:['Suas sugestões','Compartilhe sua ideia: as melhores chegam direto à equipe do app.'],
    k4:'Exclusivo em português',t4:'Eventos especiais em português',
    p4:'A comunidade em português tem seus próprios eventos, que você não encontra em nenhuma outra seção:',
    e1:['Concursos e desafios','Desafios semanais com prêmios em moedas e reputação.'],
    e2:['Eventos de temporada','Eventos especiais em datas e celebrações brasileiras e portuguesas.'],
    e3:['Membros em destaque','Reconhecemos os membros mais ativos e o melhor conteúdo em português.'],
    k5:'Como começo?',t5:'Três passos e você já é dos nossos',
    s1:'Entre no chat oficial',s2:'Apresente-se e cumprimente',s3:'Acompanhe as novidades e participe',
    cta:'Entrar no chat oficial'
  }:c.official==='ru'?{
    dir:'ltr',k1:'Что это за приложение?',t1:'Ruckus: сообщества создаёте вы',
    p1:'Приложение сообществ: у каждого интереса есть своё сообщество, а у каждого сообщества — свои чаты, публикации и участники. Вступайте в то, что нравится, или создайте своё и соберите своих людей.',
    m1:['Сообщества и чаты','Публичные и приватные комнаты, голосовые, комнаты просмотра и эфиры.'],
    m2:['Публикации и вики','Пишите, голосуйте и добавляйте статьи вики в каталог вашего сообщества.'],
    m3:['Репутация и уровни','Ваша ежедневная активность повышает репутацию и уровень в каждом сообществе.'],
    m4:['Игры и магазин','Играйте с участниками и украшайте профиль рамками и пузырями.'],
    k2:'Что такое русскоязычное сообщество?',t2:'Официальный русскоязычный дом',
    p2:'Это сообщество — официальное русскоязычное лицо приложения: сюда первыми приходят новости и обновления, и здесь мы слушаем ваши предложения. Если хотите знать, что нового и что впереди, — вам сюда.',
    k3:'Новости приложения',t3:'Последние новости и обновления',
    r1:['Официальные объявления','Каждое обновление и новая функция объявляются здесь первыми.'],
    r2:['Что впереди','Анонсы будущих функций и их примерные сроки.'],
    r3:['Ваши предложения','Делитесь идеями: лучшие попадают напрямую команде приложения.'],
    k4:'Только по-русски',t4:'Особые русскоязычные события',
    p4:'У русскоязычного сообщества есть свои события, которых нет ни в одном другом разделе:',
    e1:['Конкурсы и челленджи','Еженедельные челленджи с призами в монетах и репутации.'],
    e2:['Сезонные события','Особые события к праздникам и датам.'],
    e3:['Участники в центре внимания','Отмечаем самых активных участников и лучший русскоязычный контент.'],
    k5:'Как начать?',t5:'Три шага — и вы с нами',
    s1:'Зайдите в официальный чат',s2:'Представьтесь и поздоровайтесь',s3:'Следите за новостями и участвуйте',
    cta:'Зайти в официальный чат'
  }:es?{
    dir:'ltr',k1:'¿Qué es la app?',t1:'Ruckus: comunidades que tú creas',
    p1:'Una app de comunidades: cada interés tiene su comunidad, y cada comunidad tiene sus chats, publicaciones y miembros. Únete a una que te guste o crea la tuya y reúne a tu gente.',
    m1:['Comunidades y chats','Salas públicas y privadas, de voz, de visualización y en vivo.'],
    m2:['Publicaciones y wiki','Escribe, vota y aporta entradas wiki al catálogo de tu comunidad.'],
    m3:['Reputación y niveles','Tu actividad diaria sube tu reputación y tu nivel en cada comunidad.'],
    m4:['Juegos y tienda','Juega con los miembros y decora tu perfil con marcos y burbujas.'],
    k2:'¿Qué es la comunidad en español?',t2:'La casa oficial en español',
    p2:'Esta comunidad es la cara oficial en español de la app: aquí llegan primero las novedades y actualizaciones, y aquí escuchamos vuestras sugerencias. Si quieres saber qué hay de nuevo o qué viene en camino, este es tu sitio.',
    k3:'Novedades de la app',t3:'Últimas novedades y actualizaciones',
    r1:['Anuncios oficiales','Cada actualización y función nueva se anuncia aquí primero.'],
    r2:['Qué viene en camino','Avances de las próximas funciones y sus fechas aproximadas.'],
    r3:['Vuestras sugerencias','Comparte tu idea: las mejores llegan directo al equipo de la app.'],
    k4:'Exclusivo en español',t4:'Eventos especiales en español',
    p4:'La comunidad en español tiene sus propios eventos, que no encontrarás en ninguna otra sección:',
    e1:['Concursos y retos','Retos semanales con premios en monedas y reputación.'],
    e2:['Eventos de temporada','Eventos especiales en fechas y celebraciones hispanas.'],
    e3:['Miembros destacados','Reconocemos a los miembros más activos y el mejor contenido en español.'],
    k5:'¿Cómo empiezo?',t5:'Tres pasos y ya eres de los nuestros',
    s1:'Entra al chat oficial',s2:'Preséntate y saluda',s3:'Sigue las novedades y participa',
    cta:'Entrar al chat oficial'
  }:{
    dir:'ltr',k1:'What is the app?',t1:'Ruckus communities: you build them',
    p1:'A communities app: every interest has a community, and every community has its chats, posts and members. Join one you like, or build your own and gather your people around it.',
    m1:['Communities & chats','Public and private rooms, voice rooms, watch rooms and live.'],
    m2:['Posts & wiki','Write, vote and add wiki entries that build your community catalog.'],
    m3:['Reputation & levels','Your daily activity raises your reputation and level in every community.'],
    m4:['Games & store','Play with members and decorate your profile with frames and bubbles.'],
    k2:'What is the English community?',t2:'The official English home',
    p2:'This community is the official English face of the app: app news and updates land here first, and this is where we hear your suggestions and build on them. If you want to know what is new, or what is coming next, this is your place.',
    k3:'App news',t3:'Latest news & updates',
    r1:['Official announcements','Every new update and feature is announced here first.'],
    r2:['What is coming','A look at upcoming features and their rough timing.'],
    r3:['Your suggestions','Share your idea — the best ones reach the app team directly.'],
    k4:'English-only',t4:'Special English events',
    p4:'The English community has its own events you will not find in any other section:',
    e1:['Contests & challenges','Weekly challenges with coin and reputation prizes.'],
    e2:['Seasonal events','Special events for English-speaking occasions and holidays.'],
    e3:['Spotlight members','Celebrating the most active members and best English content.'],
    k5:'How do I start?',t5:'Three steps and you are one of us',
    s1:'Join the official chat',s2:'Introduce yourself',s3:'Follow the news & join events',
    cta:'Join the official chat'
  };
  const mini=(ic,m)=>`<div class="oh-mini"><b>${icon(ic,16)} ${m[0]}</b><span>${m[1]}</span></div>`;
  const row=(ic,r)=>`<div class="oh-row"><span class="oh-row-ic">${ic}</span><div><b>${r[0]}</b><span>${r[1]}</span></div></div>`;
  return `<div class="oh-wrap" dir="${T.dir}"${ohForumStyle(c)}>
  <section class="oh-card">
    <div class="oh-kicker">${T.k1}</div>
    <div class="oh-title">${T.t1}</div>
    <p class="oh-text">${T.p1}</p>
    <div class="oh-grid">${mini('chat',T.m1)}${mini('book',T.m2)}${mini('crown',T.m3)}${mini('gamepad',T.m4)}</div>
  </section>
  <section class="oh-card">
    <div class="oh-kicker">${T.k2}</div>
    <div class="oh-title">${T.t2}</div>
    <p class="oh-text">${T.p2}</p>
  </section>
  <section class="oh-card">
    <div class="oh-kicker">${T.k3}</div>
    <div class="oh-title">${T.t3}</div>
    ${row('!',T.r1)}${row(es||c.official==='pt'?'V':c.official==='ru'?'Н':'N',T.r2)}${row('?',T.r3)}
  </section>
  <section class="oh-card oh-exclusive">
    <div class="oh-kicker">${T.k4}</div>
    <div class="oh-title">${T.t4}</div>
    <p class="oh-text">${T.p4}</p>
    <div class="oh-grid">
      <div class="oh-mini"><b>${T.e1[0]}</b><span>${T.e1[1]}</span></div>
      <div class="oh-mini"><b>${T.e2[0]}</b><span>${T.e2[1]}</span></div>
      <div class="oh-mini oh-wide"><b>${T.e3[0]}</b><span>${T.e3[1]}</span></div>
    </div>
  </section>
  <section class="oh-card">
    <div class="oh-kicker">${T.k5}</div>
    <div class="oh-title">${T.t5}</div>
    <div class="oh-steps">
      <div class="oh-step"><i>1</i><b>${T.s1}</b></div>
      <div class="oh-step"><i>2</i><b>${T.s2}</b></div>
      <div class="oh-step"><i>3</i><b>${T.s3}</b></div>
    </div>
  </section>
  <button class="oh-cta" onclick="${enter}">${T.cta}</button>
  </div>`;
}
function officialIntlGuidelinesHtml(c,preview){
  const es=c.official==='es';
  const T=c.official==='pt'?{
    k1:'Diretrizes da comunidade',t1:'Bem-vindo à casa em português',
    p1:'Para este lugar ser confortável e seguro para todos, siga estas diretrizes no chat, nas publicações e no privado. Estar aqui significa que você as aceita.',
    m1:['Respeito para todos','Discorde sem insultar nem zombar de nenhum membro.'],
    m2:['Linguagem limpa','Sem palavrões nem insinuações ofensivas.'],
    m3:['Conteúdo adequado','Compartilhe conteúdo adequado para todas as idades e culturas.'],
    m4:['Privacidade','Não publique fotos nem dados de ninguém sem permissão.'],
    k2:'As regras',t2:'Proibições claras',
    rules:[
      ['Insultos, bullying e assédio','Qualquer agressão contra um membro ou grupo é proibida.'],
      ['Conteúdo sexual ou violento','Fotos, textos ou links explícitos ou chocantes são proibidos.'],
      ['Spam e publicidade','Repetir mensagens, autopromoção e links suspeitos são proibidos.'],
      ['Falsidade ideológica','Não se passe por um membro ou pela administração, nem publique dados privados.'],
      ['Contas falsas e manipulação','Várias contas para manipular reputação ou eventos são proibidas.'],
      ['Ódio e discórdia','Provocar conflitos entre países, religiões ou crenças é proibido.']],
    k3:'Boas práticas',t3:'Que sua participação some',
    rows:[['C','No chat','Não inunde a sala com repetições ou figurinhas e mantenha-se no tema.'],
      ['P','Em publicações e wiki','Título claro e conteúdo seu; cite a fonte se copiar de outro.'],
      ['D','No privado','Respeite um não e não envie conteúdo que ninguém pediu.']],
    k4:'Sanções',t4:'O que acontece se descumprir',
    p4:'A sanção depende da gravidade e da repetição; faltas graves podem levar ao banimento direto sem aviso.',
    pen:[['Aviso','Um lembrete das diretrizes'],['Advertência','Fica registrada na sua conta'],['Silêncio ou banimento','Remoção temporária ou permanente']],
    k5:'Denúncias e recursos',t5:'Viu uma infração? Denuncie',
    p5:'Não revide nem crie problema no chat. Denuncie a mensagem ou o membro e a administração revisará em privado. Se for banido e achar injusto, recorra pelas denúncias.',
    cta:'Abrir denúncias'
  }:c.official==='ru'?{
    k1:'Правила сообщества',t1:'Добро пожаловать в русскоязычный дом',
    p1:'Чтобы здесь было комфортно и безопасно всем, соблюдайте эти правила в чате, публикациях и личных сообщениях. Находясь здесь, вы с ними соглашаетесь.',
    m1:['Уважение ко всем','Спорьте, не оскорбляя и не высмеивая участников.'],
    m2:['Чистая речь','Без мата и оскорбительных намёков.'],
    m3:['Подходящий контент','Публикуйте контент, подходящий для всех возрастов и культур.'],
    m4:['Приватность','Не публикуйте чужие фото и данные без разрешения.'],
    k2:'Правила',t2:'Явные запреты',
    rules:[
      ['Оскорбления, буллинг и травля','Любая агрессия против участника или группы запрещена.'],
      ['Сексуальный или жестокий контент','Откровенные или шокирующие фото, тексты и ссылки запрещены.'],
      ['Спам и реклама','Повтор сообщений, самопиар и подозрительные ссылки запрещены.'],
      ['Выдача себя за другого','Не выдавайте себя за участника или администрацию и не публикуйте личные данные.'],
      ['Фейковые аккаунты и накрутка','Несколько аккаунтов для накрутки репутации или событий запрещены.'],
      ['Ненависть и рознь','Разжигание конфликтов между странами, религиями и убеждениями запрещено.']],
    k3:'Этикет публикаций',t3:'Пусть ваши посты добавляют ценности',
    rows:[['Ч','В чате','Не заливайте комнату повторами и стикерами, держитесь темы.'],
      ['П','В публикациях и вики','Ясный заголовок и свой контент; указывайте источник при цитировании.'],
      ['Л','В личных сообщениях','Уважайте отказ и не отправляйте контент, который никто не просил.']],
    k4:'Наказания',t4:'Что будет за нарушение',
    p4:'Наказание зависит от тяжести и повторений; серьёзные нарушения могут привести к мгновенному бану без предупреждения.',
    pen:[['Замечание','Напоминание о правилах'],['Предупреждение','Записывается на ваш аккаунт'],['Мут или бан','Временное или постоянное удаление']],
    k5:'Жалобы и апелляции',t5:'Видите нарушение? Пожалуйтесь',
    p5:'Не отвечайте тем же и не устраивайте ссору в чате. Пожалуйтесь на сообщение или участника — администрация рассмотрит всё приватно. Если вас забанили и вы считаете это несправедливым, подайте апелляцию через жалобы.',
    cta:'Открыть жалобы'
  }:es?{
    k1:'Normas de la comunidad',t1:'Bienvenido a la casa en español',
    p1:'Para que este sitio sea cómodo y seguro para todos, sigue estas normas en el chat, las publicaciones y los privados. Estar aquí significa que las aceptas.',
    m1:['Respeto para todos','Discrepa sin insultar ni burlarte de ningún miembro.'],
    m2:['Lenguaje limpio','Sin palabras malsonantes ni insinuaciones ofensivas.'],
    m3:['Contenido adecuado','Comparte contenido apto para todas las edades y culturas.'],
    m4:['Privacidad','No publiques fotos ni datos de nadie sin su permiso.'],
    k2:'Las reglas',t2:'Prohibiciones claras',
    rules:[
      ['Insultos, acoso y bullying','Cualquier agresión contra un miembro o grupo está prohibida.'],
      ['Contenido sexual o violento','Fotos, textos o enlaces explícitos o impactantes están prohibidos.'],
      ['Spam y publicidad','Repetir mensajes, promocionarse y enlaces sospechosos están prohibidos.'],
      ['Suplantación','No te hagas pasar por un miembro o por la administración, ni publiques datos privados.'],
      ['Cuentas falsas y trampas','Varias cuentas para manipular reputación o eventos están prohibidas.'],
      ['Odio y discordia','Provocar enfrentamientos entre países, religiones o creencias está prohibido.']],
    k3:'Buenas prácticas',t3:'Que tu participación sume',
    rows:[['C','En el chat','No inundes la sala con repeticiones o stickers, y mantente en el tema.'],
      ['P','En publicaciones y wiki','Título claro y contenido propio; cita la fuente si copias de otro.'],
      ['D','En privado','Respeta un no y no envíes contenido que no te hayan pedido.']],
    k4:'Sanciones',t4:'Qué pasa si incumples',
    p4:'La sanción depende de la gravedad y la repetición; las faltas graves pueden llevar al baneo directo sin aviso.',
    pen:[['Aviso','Un recordatorio de las normas'],['Advertencia','Queda registrada en tu cuenta'],['Silencio o baneo','Expulsión temporal o permanente']],
    k5:'Reportes y apelaciones',t5:'¿Ves una infracción? Repórtala',
    p5:'No respondas igual ni montes un problema en el chat. Reporta el mensaje o al miembro y la administración lo revisará en privado. Si te banean y crees que es injusto, apela desde los reportes.',
    cta:'Abrir reportes'
  }:{
    k1:'Community guidelines',t1:'Welcome to the English home',
    p1:'To keep this place comfortable and safe for everyone, follow these guidelines in chat, posts and DMs. Being here means you agree to them.',
    m1:['Respect everyone','Disagree without insulting or mocking any member.'],
    m2:['Clean language','No profanity or offensive insinuations.'],
    m3:['Suitable content','Share content that fits all ages and cultures.'],
    m4:['Member privacy','Never post anyone\'s photos or info without permission.'],
    k2:'The rules',t2:'Clear prohibitions',
    rules:[
      ['Insults, bullying & harassment','Any abuse aimed at a member or group is fully banned.'],
      ['Sexual or violent content','Explicit or shocking photos, text or links are banned.'],
      ['Spam & advertising','Repeated messages, self-promo and shady links are banned.'],
      ['Impersonation','Do not impersonate a member or staff, or post private data.'],
      ['Fake accounts & manipulation','Multiple accounts to game reputation or events are banned.'],
      ['Hate & discord','Stirring conflict between countries, religions or beliefs is banned.']],
    k3:'Posting etiquette',t3:'Make your posts add value',
    rows:[['C','In chat','Do not flood the room with repeats or stickers, and stay on topic.'],
      ['P','In posts & wiki','Clear title and your own content; credit the source if you quote.'],
      ['D','In DMs','Respect a no, and never send content nobody asked for.']],
    k4:'Penalties',t4:'What happens if you break them',
    p4:'Penalties depend on severity and repetition; serious violations can mean an instant ban with no warning.',
    pen:[['Notice','A reminder of the guidelines'],['Warning or strike','Recorded on your account'],['Mute or ban','Temporary or permanent removal']],
    k5:'Reports & appeals',t5:'See a violation? Report it',
    p5:'Do not retaliate or start a fight in chat. Report the message or member and staff will review it privately. If you are banned and believe it is unfair, appeal from reports.',
    cta:'Open reports'
  };
  const row=(ic,cls,title,text)=>`<div class="oh-row"><span class="oh-row-ic ${cls}">${ic}</span><div><b>${title}</b><span>${text}</span></div></div>`;
  return `<div class="oh-wrap" dir="ltr"${ohForumStyle(c)}>
  <section class="oh-card">
    <div class="oh-kicker">${T.k1}</div>
    <div class="oh-title">${T.t1}</div>
    <p class="oh-text">${T.p1}</p>
    <div class="oh-grid">${T.m1?`<div class="oh-mini"><b>${T.m1[0]}</b><span>${T.m1[1]}</span></div><div class="oh-mini"><b>${T.m2[0]}</b><span>${T.m2[1]}</span></div><div class="oh-mini"><b>${T.m3[0]}</b><span>${T.m3[1]}</span></div><div class="oh-mini"><b>${T.m4[0]}</b><span>${T.m4[1]}</span></div>`:''}</div>
  </section>
  <section class="oh-card">
    <div class="oh-kicker">${T.k2}</div>
    <div class="oh-title">${T.t2}</div>
    ${T.rules.map((r,i)=>row(String(i+1),'red',r[0],r[1])).join('')}
  </section>
  <section class="oh-card">
    <div class="oh-kicker">${T.k3}</div>
    <div class="oh-title">${T.t3}</div>
    ${T.rows.map(r=>row(r[0],'',r[1],r[2])).join('')}
  </section>
  <section class="oh-card oh-exclusive">
    <div class="oh-kicker">${T.k4}</div>
    <div class="oh-title">${T.t4}</div>
    <p class="oh-text">${T.p4}</p>
    <div class="oh-penalties">${T.pen.map(x=>`<div class="oh-mini"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>
  </section>
  <section class="oh-card">
    <div class="oh-kicker">${T.k5}</div>
    <div class="oh-title">${T.t5}</div>
    <p class="oh-text">${T.p5}</p>
  </section>
  <button class="oh-cta" onclick="${preview?`showPreviewJoinPrompt(${c.id})`:'openSupportPage()'}">${T.cta}</button>
  </div>`;
}

/* Public chatrooms sort (owner 2026-12-30): Recommended / Popular /
   Latest menu; cards already carry cover image/background, name and
   member count. */
let roomSort='recommended';
function roomSortLabel(v){
  return {recommended:L('موصى به','Recommended','Recomendado','Recomendado','Рекомендуемые'),
    popular:L('الأكثر شعبية','Popular','Popular','Popular','Популярные'),
    latest:L('الأحدث','Latest','Recientes','Recentes','Новые')}[v||roomSort];
}
function sortPublicRooms(rooms){
  const list=(rooms||[]).slice();
  const recent=r=>(r.lastMessage&&r.lastMessage.createdAt)||r.createdAt||0;
  if(roomSort==='popular')list.sort((a,b)=>((b.participantsCount||0)-(a.participantsCount||0))||(recent(b)-recent(a)));
  else if(roomSort==='latest')list.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  else list.sort((a,b)=>((b.onlineNow||0)-(a.onlineNow||0))||((b.participantsCount||0)-(a.participantsCount||0))||(recent(b)-recent(a)));
  return list;
}
function roomSortSheet(cid){
  openSheet(`<h3>${L('ترتيب الدردشات','Sort chatrooms','Ordenar salas','Ordenar salas','Сортировка чатов')}</h3>
    ${['recommended','popular','latest'].map(v=>`<button class="sheet-item" onclick="roomSort='${v}';closeSheet();openCommunity(${cid},'chats',true)">${roomSort===v?icon('check',18):''} ${roomSortLabel(v)}</button>`).join('')}
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar','Cancelar','Отмена')}</button>`);
}
function homeTabBodyHtml(c,preview){
  const posts=(commData.posts||[]).filter(p=>!p.wikiCatalogCopyOf);
  const byNew=arr=>arr.slice().sort((a,b)=>b.createdAt-a.createdAt);
  const byEng=arr=>arr.slice().sort((a,b)=>((b.engagement||0)-(a.engagement||0))||(b.createdAt-a.createdAt));
  const empty=L('لا محتوى هنا بعد','Nothing here yet','Nada por aquí todavía');
  if(commTab.startsWith('page:')){
    const pg=(c.customPages||[]).find(x=>'page:'+x.id===commTab);
    return pg?`<div class="card"><h3 style="margin-bottom:9px">${icon('note',18)} ${esc(pg.title)}</h3><p style="line-height:1.9;font-size:calc(13px*var(--fs,1));white-space:pre-wrap">${esc(pg.body||'')}</p></div>`
      :`<div class="card muted" style="margin-top:12px">${empty}</div>`;
  }
  if(commTab.startsWith('url:')){
    const pg=(c.urlPages||[]).find(x=>'url:'+x.id===commTab);
    return pg?`<div class="card" style="text-align:center"><h3 style="margin-bottom:8px">${icon('globe',20)} ${esc(pg.title)}</h3>
      <p class="muted" dir="ltr" style="word-break:break-all">${esc(pg.url)}</p>
      <a class="btn primary" href="${esc(safeHttpUrl(pg.url))}" target="_blank" rel="noopener noreferrer">${L('افتح الرابط','Open link','Abrir enlace')}</a></div>`
      :`<div class="card muted" style="margin-top:12px">${empty}</div>`;
  }
  if(commTab.startsWith('room:')){
    const r=(commData.rooms||[]).find(x=>'room:'+x.id===commTab);
    return r?`<h2 class="sec">${esc(r.name)}</h2><div class="grid2">${roomCard(r,c)}</div>`
      :`<div class="card muted" style="margin-top:12px">${empty}</div>`;
  }
  if(commTab.startsWith('category:')){
    const cat=commTab.slice(9);
    return `<h2 class="sec">${esc(POST_CATEGORY_LABELS()[cat]||cat)}</h2>`
      +homePostsHtml(byNew(posts.filter(p=>p.category===cat)),c,empty);
  }
  if(commTab.startsWith('module:')){
    const id=commTab.slice(7),m=modulesOf(c);
    if(!m.enabled[id])return `<div class="card muted" style="margin-top:12px">${empty}</div>`;
    const def=MODULE_DEFS()[id];
    return `<div class="card"><h3 style="margin-bottom:9px">${icon(def.icon,18)} ${esc(def.label)}</h3>
      ${m.descriptions[id]?`<p class="muted" style="line-height:1.8">${esc(m.descriptions[id])}</p>`:''}
      <p style="line-height:1.9;font-size:calc(13px*var(--fs,1));white-space:pre-wrap">${esc(m.pages[id]||'')}</p></div>`;
  }
  switch(commTab){
    case 'officialhome':
      return c.official==='ar'?officialArHomeHtml(c,preview)
        :(['en','es','pt','ru'].includes(c.official))?officialIntlHomeHtml(c,preview)
        :`<div class="card muted" style="margin-top:12px">${empty}</div>`;
    case 'trend':{
      /* Featured page: only posts moderation explicitly featured
         (and not expired). New posts live on Latest; pinned posts
         do not appear here unless they are also featured. */
      const fm=modulesOf(c).featured;
      const trendPosts=posts.filter(p=>p.featured&&(!p.featuredUntil||p.featuredUntil>Date.now())
        &&(p.type!=='wiki'||fm.featurePosts));
      if(!trendPosts.length)return `<div class="card muted" style="margin-top:12px">${L('لا منشورات مميزة بعد','No featured posts yet','Sin publicaciones destacadas','Sem publicações em destaque','Нет избранных публикаций')}</div>`;
      return fm.layout===1?trendGridHtml(trendPosts,c)
        :`<section class="latest-sec" data-featured-layout="${fm.layout}">${trendPosts.slice(0,30).map(p=>latestRowHtml(p,c)).join('')}</section>`;}
    case 'latest':
      return `<h2 class="sec">${L('أحدث المنشورات','Latest Feed','Últimas publicaciones')}</h2>`
        +homePostsHtml(byNew(posts.filter(p=>p.type!=='wiki')),c,empty);
    case 'recommended':
      return `<h2 class="sec">${L('المقترح لك','Recommended for you','Recomendado para ti')}</h2>`
        +homePostsHtml(byEng(posts.filter(p=>p.type!=='wiki')),c,empty);
    case 'following':
      return `<h2 class="sec">${L('منشورات من أتابعهم','Following Feed','De quienes sigo')}</h2>`
        +homePostsHtml(byNew(posts.filter(p=>p.author&&(p.author.isFollowing||p.authorId===(me&&me.id)))),c,
          L('تابع أعضاء عشان تظهر منشوراتهم هنا','Follow members to see their posts here','Sigue a miembros para ver sus publicaciones'));
    case 'chats':{
      const sortedRooms=sortPublicRooms(commData.rooms);
      return `<div class="chats-head">
        <button type="button" class="chats-sort-btn" onclick="roomSortSheet(${c.id})">${icon('menu',16)}<span>${roomSortLabel()}</span>${icon('chev',14)}</button>
        <h2 class="sec grow">${L('غرف الدردشة العامة','Public Chatrooms','Salas públicas','Salas públicas','Публичные чаты')}</h2></div>
      ${sortedRooms.length?`<div class="grid2">${sortedRooms.map(r=>roomCard(r,c)).join('')}</div>`:`<div class="card muted" style="margin-top:12px">${L('لا دردشات في هذا المجتمع بعد','No chats in this community yet')}</div>`}
      ${c.joined?`<button class="btn primary block" style="width:calc(100% - 24px);margin:12px" onclick="openCreateRoomIn(${c.id})">${icon('plus',16)} ${L('غرفة عامة','Public Chatroom','Chat público','Chat público','Публичный чат')}</button>`:''}
      ${commData.live.length?`<h2 class="sec">${L('مباشر الآن','Live now','En vivo ahora')}</h2>${commData.live.map(l=>liveCard(l)).join('')}`:''}`;}
    case 'mychats':{
      const mine=(commData.rooms||[]).filter(r=>r.joined);
      return `<h2 class="sec">${L('دردشاتي','My Chats','Mis chats')}</h2>
      ${mine.length?`<div class="grid2">${mine.map(r=>roomCard(r,c)).join('')}</div>`
        :`<div class="card muted" style="margin-top:12px">${L('ما انضممت لغرف هنا بعد','You have not joined any rooms here yet','Aún no te uniste a salas aquí')}</div>`}
      ${c.joined?`<button class="btn primary block" style="width:calc(100% - 24px);margin:12px" onclick="openCommunityDMs(${c.id})">${icon('chat',16)} ${L('كل دردشاتي','All my chats','Todos mis chats')}</button>`:''}`;}
    case 'wiki':return wikiCatalogHtml(c);
    case 'constitution':
      if(c.official==='ar')return officialArGuidelinesHtml(c,preview);
      if(['en','es','pt','ru'].includes(c.official))return officialIntlGuidelinesHtml(c,preview);
      return `<div class="card"><h3 style="margin-bottom:7px">${icon('scales',18)} ${L('إرشادات','Guidelines','Directrices')} ${esc(commDisplayName(c))}</h3>
      <p style="line-height:1.8;font-size:calc(12.5px*var(--fs,1));white-space:pre-wrap">${esc(c.description||'')}</p>
      ${c.descriptionImage?`<img decoding="async" src="${esc(c.descriptionImage)}" alt="" style="width:100%;border-radius:8px;display:block;margin-top:10px">`:''}
      <h3 style="margin:12px 0 7px">${L('القوانين','Rules','Reglas')}</h3><p style="line-height:1.8;font-size:calc(12.5px*var(--fs,1))">${esc(c.rules||L('احترام جميع الأعضاء.','Respect all members.','Respeta a todos los miembros.'))}</p>
      ${leaderPowers(c)?`<button class="btn primary" style="margin-top:12px" onclick="openCommunityInfo(${c.id})">${L('تعديل الوصف والقوانين','Edit description & rules')}</button>`:''}</div>`;
    case 'quizzes':return `<h2 class="sec">${L('الاختبارات','Quizzes','Cuestionarios')}</h2>`
      +homePostsHtml(byNew(posts.filter(p=>p.type==='quiz')),c,empty);
    case 'polls':return `<h2 class="sec">${L('الاستطلاعات','Polls','Encuestas')}</h2>`
      +homePostsHtml(byNew(posts.filter(p=>p.type==='poll')),c,empty);
    case 'blogs':return `<h2 class="sec">${L('المدونات','Blogs','Blogs')}</h2>`
      +homePostsHtml(byNew(posts.filter(p=>p.type==='blog')),c,empty);
    case 'links':return `<h2 class="sec">${L('منشورات الروابط','Link Posts','Publicaciones con enlace')}</h2>`
      +homePostsHtml(byNew(posts.filter(p=>p.type==='link'||p.link)),c,empty);
    case 'questions':return `<h2 class="sec">${L('الأسئلة','Questions','Preguntas')}</h2>`
      +homePostsHtml(byNew(posts.filter(p=>p.type==='question')),c,empty);
    case 'stories':return `<h2 class="sec">${L('القصص','Stories','Historias')}</h2>`
      +homePostsHtml(byNew(posts.filter(p=>p.type==='story')),c,empty);
    case 'images':return `<h2 class="sec">${L('منشورات الصور','Image Posts','Publicaciones con imagen')}</h2>`
      +homePostsHtml(byNew(posts.filter(p=>p.type==='image'||postPhotos(p).length)),c,empty);
    case 'categories':{
      const labels=POST_CATEGORY_LABELS();
      const list=modulesOf(c).categoriesList;
      return `<h2 class="sec">${L('تصنيفات المنشورات','Post Categories','Categorías')}</h2><div class="card" style="padding:6px 12px">
      ${list.map(cat=>{
        const n=posts.filter(p=>p.category===cat.id).length;
        return `<button class="menu-item" style="color:inherit" onclick="openCommunity(${c.id},'category:${cat.id}')">
          <span class="menu-ic" style="background:#6366f1">${icon('layers',18)}</span>
          <span class="grow" dir="auto">${esc(cat.label||labels[cat.id]||cat.id)}</span><span class="muted">${n}</span></button>`;}).join('')}</div>`;}
    case 'leaderboards':{
      const members=(commData.members||[]).slice().sort((a,b)=>(b.rep||0)-(a.rep||0)).slice(0,20);
      return `<h2 class="sec">${L('لوحات الصدارة','Leaderboards','Clasificaciones')}</h2><div class="card" style="padding:6px 12px">
      ${members.map((m,i)=>`<button class="menu-item" style="color:inherit" onclick="openMemberProfile(${c.id},${m.id})">
        <b style="width:26px;text-align:center">${i+1}</b>${avatar(m,36)}
        <span class="grow" dir="auto">${nameTextHtml(m)}</span>
        <span class="muted">${L(`${(m.rep||0).toLocaleString(locale())} سمعة`,`${(m.rep||0).toLocaleString(locale())} REP`,`${(m.rep||0).toLocaleString(locale())} REP`,`${(m.rep||0).toLocaleString(locale())} REP`,`${(m.rep||0).toLocaleString(locale())} REP`)}</span></button>`).join('')
        ||`<p class="muted">${empty}</p>`}</div>
      <button class="btn primary block" style="width:calc(100% - 24px);margin:12px" onclick="openLeaderboards(${c.id})">${icon('crown',16)} ${L('كل لوحات الصدارة','All leaderboards','Todas las clasificaciones')}</button>`;}
    case 'shared':{
      const folders=c.wikiFolders||[];
      const media=byNew(posts.filter(p=>postPhotos(p).length||p.link));
      const items=modulesOf(c).shared.items||[];
      return `<h2 class="sec">${L('المجلد المشترك','Shared Folder','Carpeta compartida')}</h2>
      ${c.joined?`<label class="btn primary block" style="width:calc(100% - 24px);margin:12px;text-align:center">${icon('upload',16)} ${L('رفع صورة للمجلد','Upload to folder','Subir al álbum')}
        <input type="file" accept="image/*" class="hidden" onchange="sharedUpload(${c.id},this)"></label>`:''}
      ${items.length?`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 12px">
        ${items.map(item=>`<div style="position:relative"><img decoding="async" src="${esc(item.url)}" alt="${esc(item.title||'')}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;display:block">
        ${item.title?`<div class="muted" dir="auto" style="font-size:calc(11px*var(--fs,1));padding:3px 2px">${esc(item.title)}</div>`:''}
        ${(item.by===(me&&me.id)||['agent','leader','curator'].includes(c.role))?`<button class="btn danger" style="position:absolute;top:5px;inset-inline-end:5px;padding:4px 8px" onclick="sharedDelete(${c.id},${item.id})">✕</button>`:''}
        </div>`).join('')}</div>`:''}
      ${folders.length?`<div class="card" style="padding:6px 12px">${folders.map(f=>`<button class="menu-item" style="color:inherit" onclick="openCommunity(${c.id},'wiki')">
        <span class="menu-ic" style="background:#f59e0b">${icon('folder',18)}</span><span class="grow" dir="auto">${esc(f.label)}</span></button>`).join('')}</div>`:''}
      ${homePostsHtml(media,c,empty)}`;}
    case 'external':{
      const urls=c.urlPages||[];
      return `<h2 class="sec">${L('المحتوى الخارجي','External Content','Contenido externo')}</h2>
      ${urls.length?`<div class="card" style="padding:6px 12px">${urls.map(pg=>`<a class="menu-item" style="color:inherit;text-decoration:none" href="${esc(safeHttpUrl(pg.url))}" target="_blank" rel="noopener noreferrer">
        <span class="menu-ic" style="background:#0ea5e9">${icon('globe',18)}</span><span class="grow" dir="auto">${esc(pg.title)}</span>${icon('link',16)}</a>`).join('')}</div>`:''}
      ${(modulesOf(c).external.sources||[]).length?`<div class="card" style="padding:6px 12px">${modulesOf(c).external.sources.map(src=>`<a class="menu-item" style="color:inherit;text-decoration:none" href="${esc(safeHttpUrl(src.url))}" target="_blank" rel="noopener noreferrer">
        <span class="menu-ic" style="background:#06b6d4">${icon(src.kind==='youtube'?'film':src.kind==='reddit'?'users':'globe',18)}</span>
        <span class="grow" dir="auto">${esc(src.title||src.kind)}<br><span class="muted">${esc(src.kind)}</span></span>${icon('link',16)}</a>`).join('')}</div>`:''}
      ${homePostsHtml(byNew(posts.filter(p=>p.type==='link'||p.link)),c,empty)}`;}
    default:
      return `<div class="card muted" style="margin-top:12px">${empty}</div>`;
  }
}

/* Banned from a community: it stays visible in lists, and tapping to
   enter shows this dialog (8px corners) instead of opening it. */
function showBannedCommunityModal(c){
  document.getElementById('bannedCommModal')?.remove();
  const ov=document.createElement('div');ov.id='bannedCommModal';
  ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:20px';
  ov.innerHTML=`<div role="dialog" aria-modal="true" style="background:#fff;color:#111;border-radius:8px;max-width:340px;width:100%;padding:26px 22px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.35)">
    <div style="font-size:44px;line-height:1;color:#e11d1d">${icon('ban',44,'#e11d1d')}</div>
    <h3 style="margin:12px 0 8px;font-size:22px;font-weight:900">${L('أنت محظور!','You are banned!','¡Estás baneado!')}</h3>
    <p style="color:#555;line-height:1.8;margin:0 0 18px">${L('إذا تحس الحظر ظالم تواصل معنا من خلال البلاغات','If you feel the ban is unfair, contact us through reports','Si crees que el baneo es injusto, contáctanos por reportes')}</p>
    <button type="button" class="btn primary block" style="border-radius:8px" onclick="document.getElementById('bannedCommModal')?.remove();openSupportPage()">${L('البلاغات','Reports','Reportes')}</button>
    <button type="button" class="btn block" style="border-radius:8px;margin-top:10px" onclick="document.getElementById('bannedCommModal')?.remove()">${L('إغلاق','Close','Cerrar')}</button>
  </div>`;
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
  document.body.appendChild(ov);
}

/* Community pages navigation (owner video 2026-12-30): top tabs scroll
   horizontally, the active tab is underlined and centered, and swiping
   the content moves between pages (guidelines, featured, latest,
   public chatrooms, wiki, quizzes, polls in layout order) with a
   page-slide effect. Swipe direction mirrors in Arabic. */
let _commSwipeDir=0;
function commTabKeys(c){
  return communityTabsOrdered(c).map(([t])=>t)
    .filter(t=>!t.startsWith('room:')&&!t.startsWith('url:'));
}
function commTabGo(cid,key){
  const keys=curComm&&curComm.id===cid?commTabKeys(curComm):[];
  const from=keys.indexOf(commTab),to=keys.indexOf(key);
  _commSwipeDir=(from>=0&&to>=0)?Math.sign(to-from):0;
  return openCommunity(cid,key);
}
function bindCommunityTabSwipe(c){
  const tabs=document.querySelector('.comm-tabs');
  const active=tabs&&tabs.querySelector('.comm-tab.on');
  if(tabs&&active){
    const left=active.offsetLeft-(tabs.clientWidth-active.offsetWidth)/2;
    tabs.scrollTo({left,behavior:'smooth'});
  }
  const body=document.getElementById('commTabBody');
  if(!body)return;
  if(_commSwipeDir){
    body.classList.add(_commSwipeDir>0
      ?(lang==='ar'?'comm-slide-from-left':'comm-slide-from-right')
      :(lang==='ar'?'comm-slide-from-right':'comm-slide-from-left'));
    _commSwipeDir=0;
  }
  let sx=0,sy=0,st=0,tracking=false;
  body.addEventListener('touchstart',e=>{
    if(e.touches.length!==1){tracking=false;return;}
    if(e.target.closest('input,textarea,select,video,.comm-tabs,[data-no-swipe]')){tracking=false;return;}
    let el=e.target;
    while(el&&el!==body){
      if(el.scrollWidth>el.clientWidth+8&&getComputedStyle(el).overflowX!=='visible'){tracking=false;return;}
      el=el.parentElement;
    }
    sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now();tracking=true;
  },{passive:true});
  body.addEventListener('touchend',e=>{
    if(!tracking)return;tracking=false;
    const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(Date.now()-st>800||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.6)return;
    const keys=commTabKeys(c),i=keys.indexOf(commTab);
    if(i<0)return;
    const next=(lang==='ar'?dx>0:dx<0)?i+1:i-1;
    if(next<0||next>=keys.length)return;
    commTabGo(c.id,keys[next]);
  },{passive:true});
}
let openCommSeq=0;
async function openCommunity(id,tabName=null,keepScroll=false,transition=null){
  const mySeq=++openCommSeq;
  const knownBanned=boot&&[...(boot.myCommunities||[]),...(boot.communities||[])].find(x=>x.id===id&&x.banned);
  if(knownBanned&&lockedCommunityId!==id){showBannedCommunityModal(knownBanned);return;}
  const prevCommId=curComm?curComm.id:null;
  if(!transition&&!tabName&&!keepScroll&&prevCommId!==id)transition='zoom';
  if(transition==='slide'&&prevCommId===id)transition=null;
  curRoomFx=null;
  if(curComm&&commTab)commScrollY[curComm.id+':'+commTab]=window.scrollY;
  clearTimers();commTab=validCommTabKey(tabName)?tabName:null;
  const y=keepScroll?window.scrollY:(commScrollY[id+':'+commTab]||0);
  try{commData=await api('/api/communities/'+id);}
  catch(e){
    /* One quiet retry on a transient failure (deploy restart / slow
       connection): a single tap from Explore must not land on an
       error toast at the bottom. A stale tap never toasts. */
    if(e&&e.transient&&mySeq===openCommSeq){
      await new Promise(r=>setTimeout(r,700));
      try{commData=await api('/api/communities/'+id,{fresh:true});}
      catch(e2){if(mySeq===openCommSeq)toast(e2.message||L('تعذر فتح المجتمع، جرّب مرة ثانية','Could not open the community, try again'));return;}
    }else{if(mySeq===openCommSeq)toast(e.message||L('تعذر فتح المجتمع، جرّب مرة ثانية','Could not open the community, try again'));return;}
  }
  if(mySeq!==openCommSeq)return;
  const c=commData.community;
  if(c.banned&&lockedCommunityId!==c.id){showBannedCommunityModal(c);return;}
  /* Entering a community from another section (My Communities, side
     rail, deep link, push) never moves the member's chosen section:
     the community opens inside it and exiting lands back in that
     same section. Only the flag switchers change the section. */
  if(isCommunityLocked()&&lockedCommunityId!==c.id&&!c.joined){guardGlobalNavigation();return openCommunity(lockedCommunityId,commTab||'trend',true);}
  const preview=!c.joined&&!!c.previewable&&!isCommunityLocked();
  if(c.joined)previewCommunityId=null;
  if(!validateCommunityAccess(c)){
    if(isCommunityLocked())return;
    if(!preview){previewCommunityId=null;return openCommunityInfo(c.id,transition);}
    previewCommunityId=c.id;
  }
  /* Entry lands on the leader-chosen start page; an explicitly
     requested tab (deep link / drawer / other screens) still opens
     even when it is not in the home layout. */
  if(!commTab)commTab=communityStartTab(c);
  curComm=c;recordCommunityScreen({type:'community',cid:c.id,tab:commTab});syncGlobalNav();setTimeout(()=>{try{checkPendingLevelUps();}catch(e){}},900);
  const liveRooms=commData.rooms.filter(r=>r.active);
  const body=homeTabBodyHtml(c,preview);
  const activeCards=communityActiveCardsHtml(c,commData);
  const applyCommunityView=()=>{view.innerHTML=`${!me&&guestExploreActive?guestExploreBarHtml():''}
  ${c.themePrimaryBg?`<div class="comm-primary-bg" style="background-image:url(${c.themePrimaryBg})"></div><div class="comm-primary-content">`:''}
  <div class="comm-top ${!c.cover&&!c.themePrimaryBg&&c.saudi?'sadu':!c.cover&&!c.themePrimaryBg&&c.official?'official-cover official-cover-'+c.official:''}" style="${c.themePrimaryBg?`background-image:url(${c.themePrimaryBg});background-size:cover;background-position:center top`:commCoverBg(c)}">
   ${!c.cover&&!c.themePrimaryBg&&c.official?bannerScene(c,{header:true}):''}
   <div class="comm-top-shade" ${c.themePrimaryBg?`style="background:linear-gradient(180deg,transparent 82%,${esc(c.color||'#1b1035')} 100%)"`:''}>
    <div class="comm-top-row">
      <button class="comm-top-back" title="${L('الخروج من المجتمع','Exit community')}" aria-label="${L('الخروج من المجتمع','Exit community')}" onclick="communityBack(${c.id})">${icon('back',32)}</button>
      <button class="comm-top-icon comm-refresh-btn" id="commRefreshBtn" title="${L('تحديث كل شي: المجتمع وأحدث نسخة من التطبيق','Refresh everything: the community and the latest app version')}" aria-label="${L('تحديث كل شي','Refresh everything')}" onclick="refreshCommunity(${c.id},this)">${icon('refresh',32)}</button>
      <button class="comm-coins-capsule" title="${L('محفظتي','My Wallet')} — ${me?me.coins:0}" aria-label="${L('محفظتي','My Wallet')} ${me?me.coins:0}" onclick="${!me?`guestPreviewPrompt()`:preview?'openWallet()':`openWallet('community:${c.id}')`}"><img decoding="async" src="${RIYAL_COIN}" alt=""><span class="comm-coins-num">${me?me.coins:0}</span></button>
      <button class="comm-top-icon comm-store-ic" title="${L('المتجر','Store','Tienda','Loja','Магазин')}" aria-label="${L('المتجر','Store','Tienda','Loja','Магазин')}" onclick="${!me?`guestSetTab('store')`:preview?'renderStore()':`openCommunityStore(${c.id})`}">${icon('store',32)}</button>
      <button class="comm-top-icon" title="${L('تنبيهات المجتمع','Community notifications','Notificaciones de la comunidad')}" aria-label="${L('تنبيهات المجتمع','Community notifications','Notificaciones de la comunidad')}" onclick="${!me?`guestPreviewPrompt()`:preview?'openNotifications()':`openNotifications(${c.id})`}">${icon('bell',32)}${!preview?notifCountBadge(commData.unreadNotifications):''}</button>
    </div>
    <div class="comm-id-row">
      <div class="comm-id-logo-wrap">${c.official?`<span class="official-chip">${icon('star',12)} ${L('رسمي','Official','Oficial')}</span>`:''}<button class="comm-id-logo" title="${L('معلومات المجتمع','Community info')}" aria-label="${L('معلومات المجتمع','Community info')}" onclick="openCommunityInfo(${c.id})">${commLogo(c,92)}</button></div>
      <div class="comm-id-name-wrap">${preview?`<span class="comm-preview-chip">${icon('eye',14)} ${L('وضع المعاينة','Preview mode')}</span>`:''}${c.joined&&!c.myCheckin?`<button class="comm-checkin-btn" onclick="doCheckin(${c.id},this)">${icon('calendar',14)} ${L('تسجيل الحضور','Check in','Registrar asistencia')}</button>`:''}<div class="comm-id-name-line"><div class="comm-id-name" title="${esc(commDisplayName(c))}" style="font-size:${c.name.length>18?15:c.name.length>14?17:c.name.length>11?19:c.name.length>8?21:24}px">${esc(commDisplayName(c))}</div>${c.joined&&c.myCheckin?`<span class="comm-checkin-done" title="${L('حضرت','Checked in')}" aria-label="${L('حضرت','Checked in')}">${icon('check',17,'#ffffff')}</span>`:''}</div></div>
    </div>
    <div class="comm-meta-row">
      <button class="comm-members" onclick="${!me?`guestMembersSheet(${c.id})`:`openOnline(${c.id})`}"><b>${c.members}</b> ${L('أعضاء','Members')}${preview&&c.online?` • <span style="color:#4ade80">●</span> ${c.online} ${L('متصل الآن','online now')}`:''}</button>
      <button class="comm-purple-btn" onclick="${!me?`openCommunity(${c.id},'leaderboards')`:`openLeaderboards(${c.id})`}">${icon('crown',13)} ${L('لوحات الصدارة','Leaderboards','Clasificaciones','Classificações','Таблицы лидеров')}</button>
      <button class="comm-purple-btn" title="${L('صفحة البوستات وإطاراتها','Boosts & boost frames')}" onclick="${preview?`showPreviewJoinPrompt(${c.id})`:`openBoostsPage(${c.id})`}">${icon('sparkles',13)} ${L('بوستات','Boosts','Impulsos','Impulsos','Бусты')}${c.boosts?' ('+c.boosts+')':''}</button>
    </div>
   </div>
  </div>
  <div class="comm-blur-zone" style="background:${esc(c.color||'#1b1035')}">
  ${!preview&&c.joined&&c.myRoleOffer?roleOfferBannerHtml(c):''}
  ${preview?previewBannerHtml():''}
  ${(c.events||[]).filter(e=>e.startsAt>Date.now()-864e5).sort((a,b)=>a.startsAt-b.startsAt).slice(0,3).map(e=>`
  <div class="card" style="margin:10px 12px 0;display:flex;gap:10px;align-items:center">
    <span class="menu-ic" style="background:#e5484d;flex:none">${icon('calendar',18)}</span>
    <span class="grow" style="min-width:0"><b dir="auto">${esc(e.title)}</b><br>
    <span class="muted">${new Date(e.startsAt).toLocaleString(locale())}</span>
    ${e.description?`<br><span dir="auto">${esc(e.description)}</span>`:''}</span>
  </div>`).join('')}
  ${c.banned?`<div class="card" style="margin:10px 12px 0">
    <b>${L('أنت محظور من هذا المجتمع','You are banned from this community','Estás baneado')}</b>
    <button class="btn primary block" style="margin-top:10px" onclick="openAppealSheet(${c.id})">${L('تقديم طعن','Submit an appeal','Presentar apelación')}</button>
  </div>`:''}
  ${activeCards}
  <div class="comm-tabs">${communityTabsOrdered(c)
    .map(([t,l])=>{
      const urlPage=t.startsWith('url:')?(c.urlPages||[]).find(x=>'url:'+x.id===t):null;
      const act=t.startsWith('room:')?(!me?`openGuestChatPreview(${c.id},${t.slice(5)},{browsing:true})`:`openRoom(${t.slice(5)},${c.id})`)
        :urlPage?`window.open(${jsArg(safeHttpUrl(urlPage.url))},'_blank','noopener')`
        :`commTabGo(${c.id},'${t}')`;
      return `<button class="comm-tab ${commTab===t?'on':''}" data-tab="${esc(t)}" onclick="${act}">${esc(l)}</button>`;}).join('')}</div>
  <div class="comm-tab-body" id="commTabBody">${body}</div>
  <div style="height:${preview?150:98}px"></div>
  </div>
  ${preview?previewJoinBarHtml(c):floatbarHtml(c.id,commData,c.joined)}${c.themePrimaryBg?'</div>':''}`;
  bindPosts(()=>openCommunity(c.id,commTab,true));
  bindCommunityTabSwipe(c);
  guestExploreTickRestart();
  pageScrollTo(y);};
  applyCommunityTransition(transition,applyCommunityView);
  if(c.joined&&c.myWelcomePending&&c.welcomeMessage)setTimeout(()=>{if(curComm&&curComm.id===c.id)showWelcomeOnJoin(c);},420);
  else if(c.joined&&c.myModNotice)setTimeout(()=>showModNotice(c.id,c.name,c.myModNotice),380);
  every(30000,async()=>{if(document.hidden)return;const ae=document.activeElement;if(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))return;const sw=document.getElementById('sheetWrap');if(sw&&sw.classList.contains('open'))return;if(!((isCommunityLocked()&&lockedCommunityId===c.id)||isPreviewing(c.id)))return;
    try{const fresh=await api('/api/communities/'+c.id,{fresh:true});
      if(commDataSig(fresh)!==commDataSig(commData))openCommunity(c.id,commTab,true);
    }catch(e){}});
}
/* Warning/strike notice: a box in the member's face in the middle of
   the screen when they enter the community where they were warned,
   showing the type, the written text and the mute duration. It stays
   until they tap «فهمت», which acknowledges it server-side. */
function modNoticeDurationText(n){
  if(n.type!=='strike')return L('تحذير بدون كتم','Warning without a mute');
  const dur=n.durationMinutes===60?L('ساعة','1 hour'):n.durationMinutes===360?L('6 ساعات','6 hours'):n.durationMinutes===1440?L('24 ساعة','24 hours'):'';
  let left='';
  if(n.mutedUntil&&n.mutedUntil>Date.now()){
    const mins=Math.max(1,Math.round((n.mutedUntil-Date.now())/60000));
    left=mins>=60?L(` — باقي على انتهاء الكتم ${Math.floor(mins/60)} ساعة و${mins%60} دقيقة`,` — mute ends in ${Math.floor(mins/60)}h ${mins%60}m`)
      :L(` — باقي على انتهاء الكتم ${mins} دقيقة`,` — mute ends in ${mins}m`);
  }else if(n.mutedUntil)left=L(' — انتهى الكتم',' — mute has ended');
  return L('مدة الكتم: ','Mute duration: ')+dur+left;
}
/* Promotion offer: a gold banner at the top of the community —
   «إشعار مهم! تمت ترقيتك إلى قائد/منسق» with accept/reject. The role
   only changes server-side when the member accepts, then their avatar
   celebrates with the new rank. */
function roleOfferBannerHtml(c){
  const o=c.myRoleOffer;if(!o)return '';
  return `<div class="role-offer" role="alert">
    <div class="role-offer-head">
      <span class="role-offer-ic">${icon('crown',25)}</span>
      <span><div class="role-offer-important">${L('إشعار مهم!','Important notice!')}</div>
      <div class="role-offer-text">${L('تمت ترقيتك إلى ','You have been promoted to ')}${esc(roleLabel(o.role))}</div></span>
    </div>
    <div class="role-offer-actions">
      <button type="button" class="role-offer-accept" onclick="decideRoleOffer(${c.id},'accept',this)">✓ ${L('قبول','Accept')}</button>
      <button type="button" class="role-offer-reject" onclick="decideRoleOffer(${c.id},'reject',this)">✕ ${L('رفض','Reject')}</button>
    </div>
  </div>`;
}
async function decideRoleOffer(cid,decision,btn){
  const card=btn.closest('.role-offer');
  if(card)card.querySelectorAll('button').forEach(b=>b.disabled=true);
  const offer=commData&&commData.community&&commData.community.id===cid?commData.community.myRoleOffer:null;
  try{
    const r=await post(`/api/communities/${cid}/role-offer`,{decision});
    await refreshBoot();
    if(decision==='accept'&&r.accepted){
      const commName=(boot.communities||[]).find(x=>x.id===cid);
      showPromotionCelebration(cid,r.role,commName?commName.name:'');
      openCommunity(cid,commTab,true);
    }else{
      toast(L('رفضت عرض الترقية','Promotion offer rejected'));
      openCommunity(cid,commTab,true);
    }
  }catch(e){
    toast(e.message);
    if(card)card.querySelectorAll('button').forEach(b=>b.disabled=false);
    openCommunity(cid,commTab,true);
  }
}
/* Nice celebration sound for a promotion accept: a soft rising chime
   arpeggio over a warm pad, with a sparkle on top. WebAudio only, runs
   from the accept tap (a user gesture) so iOS allows it. */
function playPromotionSound(){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!boostAudioCtx)boostAudioCtx=new AC();
    const ctx=boostAudioCtx;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const t0=ctx.currentTime+0.03;
    const master=ctx.createGain();master.gain.value=0.9;
    const comp=ctx.createDynamicsCompressor();
    comp.threshold.value=-18;comp.knee.value=18;comp.ratio.value=6;
    comp.attack.value=0.003;comp.release.value=0.25;
    master.connect(comp);comp.connect(ctx.destination);
    /* Warm pad underneath: C major, slow swell. */
    [130.81,196,261.63].forEach(fq=>{
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';o.frequency.value=fq;
      g.gain.setValueAtTime(0.0001,t0);
      g.gain.exponentialRampToValueAtTime(0.05,t0+0.35);
      g.gain.exponentialRampToValueAtTime(0.0001,t0+2.1);
      o.connect(g);g.connect(master);o.start(t0);o.stop(t0+2.2);
    });
    /* Rising chime arpeggio. */
    [523.25,659.25,783.99,1046.5,1318.5,1567.98].forEach((fq,i)=>{
      const at=t0+0.08+i*0.13;
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='triangle';o.frequency.value=fq;
      g.gain.setValueAtTime(0.0001,at);
      g.gain.exponentialRampToValueAtTime(i===5?0.17:0.13,at+0.02);
      g.gain.exponentialRampToValueAtTime(0.0001,at+(i===5?1.25:0.7));
      o.connect(g);g.connect(master);o.start(at);o.stop(at+1.35);
      const h=ctx.createOscillator(),hg=ctx.createGain();
      h.type='sine';h.frequency.value=fq*2;
      hg.gain.setValueAtTime(0.0001,at);
      hg.gain.exponentialRampToValueAtTime(0.04,at+0.02);
      hg.gain.exponentialRampToValueAtTime(0.0001,at+0.5);
      h.connect(hg);hg.connect(master);h.start(at);h.stop(at+0.55);
    });
    /* Final soft shimmer chord. */
    [1046.5,1318.5,1567.98].forEach(fq=>{
      const at=t0+0.95,o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';o.frequency.value=fq;
      g.gain.setValueAtTime(0.0001,at);
      g.gain.exponentialRampToValueAtTime(0.055,at+0.06);
      g.gain.exponentialRampToValueAtTime(0.0001,at+1.3);
      o.connect(g);g.connect(master);o.start(at);o.stop(at+1.4);
    });
  }catch(e){}
}
function showPromotionCelebration(cid,role,communityName){
  document.getElementById('promoCelebrate')?.remove();
  playPromotionSound();
  try{navigator.vibrate&&navigator.vibrate([25,45,25]);}catch(e){}
  const colors=['#f5c542','#22c55e','#a855f7','#38bdf8','#fff'];
  const confetti=Array.from({length:26},(_,i)=>{
    const sz=5+Math.random()*6;
    return `<span class="boost-unlock-confetti" style="left:${Math.random()*100}%;width:${sz}px;height:${sz*(Math.random()<.5?1:.45)}px;background:${colors[i%colors.length]};border-radius:${Math.random()<.5?'50%':'2px'};animation-duration:${2.4+Math.random()*1.8}s;animation-delay:${Math.random()*.8}s;--spin:${360+Math.random()*540}deg"></span>`;
  }).join('');
  const diamonds=[[11,19,13,'#f5c542'],[79,21,9,'#f5c542'],[88,27,10,'#a855f7'],[6,42,9,'#38bdf8'],[89,68,13,'#f5c542'],[9,74,10,'#a855f7']]
    .map(([x,y,sz,c],i)=>`<span class="promo-diamond" style="left:${x}%;top:${y}%;width:${sz}px;height:${sz}px;background:${c};animation-delay:${i*.28}s"></span>`).join('');
  const rankColor=role==='agent'?'linear-gradient(135deg,#d97706,#b45309)':'linear-gradient(135deg,#8b5cf6,#7c3aed)';
  /* «السعودية» emblem beside «في السعودية», as in the owner's design:
     a gold palm (four fronds + trunk) over two crossed swords with
     hooked hilts — not a generic palm. Other communities get no emblem. */
  const promoComm=(boot&&boot.communities||[]).find(x=>x.id===cid);
  const palm=(isSaudiCommunity(promoComm)||communityName==='السعودية')
    ?`<svg width="30" height="26" viewBox="0 0 48 42" fill="none" stroke="#f5c542" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex:none" aria-hidden="true"><path d="M24 14C19 6 11 4 6 8M24 14c5-8 13-10 18-6M24 15c-5-5-11-6-15-2M24 15c5-5 11-6 15-2M24 14v13M9 31c10 3 21 5.5 31 7M13 29c-5-2-8 1-6.5 5M39 31c-10 3-21 5.5-31 7M35 29c5-2 8 1 6.5 5"/></svg>`
    :'';
  const wrap=document.createElement('div');
  wrap.id='promoCelebrate';wrap.className='promo-celebrate';
  wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');
  wrap.innerHTML=`${diamonds}${confetti}<div class="promo-celebrate-card">
    <div class="promo-avatar-wrap"><span class="promo-ring"></span><span class="promo-ring r2"></span>${avatar(me,252,'',{noDot:true})}</div>
    <div class="promo-name">${nameTextHtml(me)}</div>
    <div><span class="promo-rank" style="background:${rankColor}">${esc(roleLabel(role))}</span></div>
    <div class="promo-congrats">${L('مبروك! صرت ','Congratulations! You are now ')}${esc(roleLabel(role))}</div>
    <div class="promo-in">${palm}<span>${L('في ','in ')}${esc(communityName||'')}</span></div>
    <button type="button" class="promo-done" onclick="document.getElementById('promoCelebrate').remove()">${L('تمام','Done')}</button>
  </div>`;
  document.body.appendChild(wrap);
  wrap.querySelector('.promo-done')?.focus();
}
/* Level-up celebration (approved preview): the new badge pops in big at
   center with bounce, rays, glow and confetti and «مبروك! لفل جديد»,
   achievement sound, then it shrinks and flies to its place (the level
   bar badge when visible). Server queues pendingLevelUps on any REP
   gain that crosses a threshold; shown once and acked. */
let lvupQueue=[],lvupShowing=false;
function checkPendingLevelUps(){
  if(!me||!Array.isArray(me.pendingLevelUps)||!me.pendingLevelUps.length)return;
  for(const x of me.pendingLevelUps)
    if(!lvupQueue.some(q=>q.communityId===x.communityId&&q.level===x.level))lvupQueue.push(x);
  me.pendingLevelUps=[];
  showNextLevelUp();
}
function showNextLevelUp(){
  if(lvupShowing||!lvupQueue.length)return;
  /* The celebration only plays inside the community where the level
     was earned; outside it waits until the member enters it. */
  const idx=lvupQueue.findIndex(q=>!q.communityId||(typeof curComm!=='undefined'&&curComm&&curComm.id===q.communityId));
  if(idx<0)return;
  /* Never interrupt another celebration or an open sheet/menu. */
  if(document.getElementById('promoCelebrate')||document.getElementById('peakParty')||document.querySelector('#sheetWrap.open')||document.querySelector('.welcome-join,.welcome-gift,.join-welcome')){
    setTimeout(showNextLevelUp,1600);return;}
  showLevelUp(lvupQueue.splice(idx,1)[0]);
}
function showLevelUp(item){
  const level=Math.max(2,Math.min(20,Math.round(+item.level)||2));
  document.getElementById('lvup')?.remove();
  lvupShowing=true;
  const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  playPromotionSound();
  try{navigator.vibrate&&navigator.vibrate([25,45,25]);}catch(e){}
  const colors=['#f5c542','#22c55e','#a855f7','#38bdf8','#ec4899','#fff'];
  const confetti=reduced?'':Array.from({length:42},(_,i)=>{
    const sz=5+Math.random()*7;
    return `<span class="boost-unlock-confetti" style="left:${Math.random()*100}%;width:${sz}px;height:${sz*(Math.random()<.5?1:.45)}px;background:${colors[i%colors.length]};border-radius:${Math.random()<.5?'50%':'2px'};animation-duration:${2.2+Math.random()*1.8}s;animation-delay:${Math.random()*.7}s;--spin:${360+Math.random()*540}deg"></span>`;
  }).join('');
  const wrap=document.createElement('div');
  wrap.id='lvup';wrap.className='lvup';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');
  wrap.innerHTML=`<div class="lvup-rays"></div>${confetti}
    <div class="lvup-badge" id="lvupBadge">${levelBadgeImg(level,210)}</div>
    <div class="lvup-title">${L('مبروك! لفل جديد','Congratulations! New level')}</div>
    <div class="lvup-sub">${L('وصلت المستوى ','You reached level ')}${level}${item.communityName?' • '+esc(item.communityName):''}</div>`;
  document.body.appendChild(wrap);
  let done=false;
  const finish=()=>{
    if(done)return;done=true;
    const badge=document.getElementById('lvupBadge');
    const target=document.querySelector('.levelbar .lv-badge,.repbar .lv-badge');
    const tr=target?target.getBoundingClientRect():null;
    const fly=()=>{
      wrap.remove();lvupShowing=false;
      if(!item.trial&&item.communityId)post('/api/level-up/ack',{communityId:item.communityId,level}).catch(()=>{});
      setTimeout(showNextLevelUp,250);
    };
    if(reduced||!badge||!tr||tr.width<8){fly();return;}
    const br=badge.getBoundingClientRect();
    const dx=(tr.left+tr.width/2)-(br.left+br.width/2),dy=(tr.top+tr.height/2)-(br.top+br.height/2);
    const scale=Math.max(.12,tr.width/br.width);
    wrap.querySelectorAll('.lvup-title,.lvup-sub,.lvup-rays').forEach(el=>{el.style.transition='opacity .3s';el.style.opacity='0';});
    wrap.style.transition='background .55s';wrap.style.background='transparent';wrap.style.backdropFilter='none';
    const anim=badge.animate([
      {transform:'translate(0,0) scale(1)',opacity:1},
      {transform:`translate(${dx*.55}px,${dy*.55-46}px) scale(${(1+scale)/2})`,opacity:1,offset:.55},
      {transform:`translate(${dx}px,${dy}px) scale(${scale})`,opacity:.95}
    ],{duration:720,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'});
    anim.onfinish=()=>{
      const ring=document.createElement('span');ring.className='lvup-ring';
      const sz=Math.max(tr.width,tr.height)*1.5;
      ring.style.cssText=`left:${tr.left+tr.width/2-sz/2}px;top:${tr.top+tr.height/2-sz/2}px;width:${sz}px;height:${sz}px`;
      document.body.appendChild(ring);setTimeout(()=>ring.remove(),850);
      fly();
    };
  };
  wrap.addEventListener('click',finish);
  setTimeout(finish,reduced?1800:2400);
}
/* «حفلة الذروة» (idea 3): shown once per threshold (10/25/50 online at
   once) the first time the community ever reaches that number — never
   repeated. Server queues pendingPeakParties for everyone who was
   online; shown once and acked. */
let peakQueue=[],peakShowing=false;
function checkPendingPeakParties(){
  if(!me||!Array.isArray(me.pendingPeakParties)||!me.pendingPeakParties.length)return;
  for(const x of me.pendingPeakParties)
    if(!peakQueue.some(q=>q.communityId===x.communityId&&q.threshold===x.threshold))peakQueue.push(x);
  me.pendingPeakParties=[];
  showNextPeakParty();
}
function showNextPeakParty(){
  if(peakShowing||!peakQueue.length)return;
  if(document.getElementById('promoCelebrate')||document.getElementById('lvup')||document.querySelector('#sheetWrap.open')||document.querySelector('.welcome-join,.welcome-gift,.join-welcome')){
    setTimeout(showNextPeakParty,1600);return;}
  showPeakParty(peakQueue.shift());
}
function showPeakParty(item){
  const threshold=[10,25,50].includes(+item.threshold)?+item.threshold:25;
  document.getElementById('peakParty')?.remove();
  peakShowing=true;
  const reduced=(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)
    ||!!(me&&me.appSettings&&me.appSettings.reduceMotion);
  playPromotionSound();
  try{navigator.vibrate&&navigator.vibrate([25,45,25]);}catch(e){}
  const colors=['#22c55e','#4ade80','#f5c542','#bbf7d0','#38bdf8'];
  const confetti=reduced?'':Array.from({length:44},(_,i)=>{
    const sz=5+Math.random()*7;
    return `<span class="boost-unlock-confetti" style="left:${Math.random()*100}%;width:${sz}px;height:${sz*(Math.random()<.5?1:.45)}px;background:${colors[i%colors.length]};border-radius:${Math.random()<.5?'50%':'2px'};animation-duration:${2.2+Math.random()*.8}s;animation-delay:${1.15+Math.random()*.4}s;--spin:${360+Math.random()*540}deg"></span>`;
  }).join('');
  const wrap=document.createElement('div');
  wrap.id='peakParty';wrap.className='peak-party';
  wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');
  wrap.innerHTML=`<div class="peak-wave"></div>${confetti}
    <div class="peak-num">0</div>
    <div class="peak-label">${L('متصل الآن!','online now!','¡en línea ahora!')}</div>
    <div class="peak-sub">${item.communityName?L('في مجتمع ','in ')+esc(item.communityName)+'<br>':''}${L('رقم جديد — أول مرة نوصل هالرقم، كنت موجود وقتها ✓','A new record — first time reaching it, you were here ✓','Nuevo récord — estabas aquí ✓')}</div>
    <div class="peak-dots">${'<span class="peak-dot"></span>'.repeat(20)}</div>
    <button type="button" class="peak-done">${L('تمام','Done','Vale')}</button>`;
  document.body.appendChild(wrap);
  const num=wrap.querySelector('.peak-num'),dotEls=[...wrap.querySelectorAll('.peak-dot')];
  const setVal=v=>{num.textContent=Math.round(v);dotEls.forEach((d,i)=>d.classList.toggle('on',v/threshold>=(i+1)/dotEls.length));};
  if(reduced)setVal(threshold);
  else{
    const t0=performance.now(),dur=1300;
    const tick=t=>{const k=Math.min(1,(t-t0)/dur);setVal(threshold*(1-Math.pow(1-k,3)));
      if(k<1&&wrap.isConnected)requestAnimationFrame(tick);
      else if(wrap.isConnected)num.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:450,easing:'ease-out'});};
    requestAnimationFrame(tick);
  }
  const btn=wrap.querySelector('.peak-done');
  btn?.focus();
  btn?.addEventListener('click',()=>{
    wrap.remove();peakShowing=false;
    if(!item.trial&&item.communityId)post('/api/peak-party/ack',{communityId:item.communityId,threshold}).catch(()=>{});
    setTimeout(showNextPeakParty,250);
  });
}
/* ذكرى badges row for the community profile / achievements. */
function peakBadgesHtml(got){
  const have=new Set((got||[]).map(x=>+x));
  if(!have.size)return '';
  return `<div class="peak-badges"><h4>${L('شارات الذكرى','Memory badges','Insignias de recuerdo')}</h4>
   <div class="peak-badge-row">${[10,25,50].map(t=>`<span class="peak-badge${have.has(t)?' got t'+t:''}"><i>${t}</i>${have.has(t)?L('حاضر','was here','presente'):L('لسّا','not yet','aún no')}</span>`).join('')}</div>
   <p class="muted" style="margin:9px 0 0;font-size:calc(12px*var(--fs,1))">${L('كنت موجود وقتها — تنحفظ ببروفايلك بالمجتمع','You were there — kept on your community profile','Estabas ahí — queda en tu perfil')}</p></div>`;
}
/* Developer-only trial: replay the promotion celebration (animation +
   sound) for Curator or Leader from developer settings, no role change. */
function devTryPromotion(role){
  if(!me||!me.isDeveloper)return;
  const c=(boot&&boot.communities||[]).find(x=>x.id===devCid)||(boot&&boot.communities||[])[0];
  showPromotionCelebration(c?c.id:0,role,c?c.name:L('السعودية','Saudi Arabia'));
}
/* Developer-only trial: show the warning/strike box exactly as the
   member sees it on entering the community, and send the same Push to
   this account — without counting a warning/strike or muting anyone.
   The trial box's «فهمت» only closes it; it never acknowledges a real
   pending notice. */
async function devTryModNotice(type){
  if(!me||!me.isDeveloper)return;
  const c=(boot&&boot.communities||[]).find(x=>x.id===devCid)||(boot&&boot.communities||[])[0];
  const strike=type==='strike';
  try{
    const r=await post('/api/developer/mod-notice-test',{type,communityId:c?c.id:0});
    if(r.push&&r.push.accepted)toast(L('انرسل إشعار التجربة لجوالك','Trial push sent to your phone'));
    else toast(L('ما وصل إشعار Push (فعّل الإشعارات من التطبيق المثبت) — المربع بيطلع الحين','No Push arrived (enable notifications in the installed app) — showing the box now'));
  }catch(e){toast(e.message);}
  showModNotice(c?c.id:0,c?c.name:L('السعودية','Saudi Arabia'),{
    type:strike?'strike':'warning',
    message:L('هذه رسالة تجريبية لعرض شكل ','This is a trial message showing the ')+(strike?L('الضربة','strike'):L('التحذير','warning'))+L(' كما يصل العضو.',' exactly as a member receives it.'),
    durationMinutes:strike?360:0,
    mutedUntil:strike?Date.now()+360*60000:0,
    strikes:strike?1:0},true);
}
function showModNotice(cid,communityName,n,test){
  if(!n||document.getElementById('modNoticeWrap'))return;
  const strike=n.type==='strike';
  const wrap=document.createElement('div');
  wrap.id='modNoticeWrap';wrap.className='mod-notice-wrap';
  wrap.innerHTML=`<div class="mod-notice-box ${strike?'strike':'warning'}" role="alertdialog" aria-modal="true" aria-labelledby="modNoticeType">
    <div class="mod-notice-ic" aria-hidden="true">${strike?'⛔':'⚠️'}</div>
    <div class="mod-notice-type" id="modNoticeType">${strike?L('ضربة','Strike'):L('تحذير','Warning')}</div>
    <div class="mod-notice-comm">${L('من إدارة ','From the admins of ')}${esc(communityName||'')}</div>
    <div class="mod-notice-text">${esc(n.message||'')}</div>
    <div class="mod-notice-dur">${esc(modNoticeDurationText(n))}${strike&&n.strikes?esc(L(` — ضرباتك الآن ${n.strikes}`,` — strikes now ${n.strikes}`)):''}</div>
    <button type="button" class="mod-notice-ok" onclick="${test?"document.getElementById('modNoticeWrap').remove()":`ackModNotice(${cid},this)`}">${L('فهمت','I understand')}</button>
  </div>`;
  document.body.appendChild(wrap);
}
async function ackModNotice(cid,btn){
  if(btn)btn.disabled=true;
  try{await post(`/api/communities/${cid}/mod-notice-ack`,{});}catch(e){}
  const w=document.getElementById('modNoticeWrap');if(w)w.remove();
  if(commData&&commData.community&&commData.community.id===cid)commData.community.myModNotice=null;
}
/* Leaders' welcome message: shown ONCE, right when the member joins
   (or first enters after an approval), as a sheet over the community.
   «يلا نبدأ» acknowledges it server-side so it never repeats, and it
   no longer sits as a strip on the community page. */
function showWelcomeOnJoin(c){
  if(!c||!c.welcomeMessage||document.getElementById('welcomeJoinSheet'))return;
  const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors=['#22c55e','#f5c542','#ec4899','#2ea6ff','#a855f7','#fff3e2'];
  let confetti='';
  if(!reduced)for(let i=0;i<36;i++){
    const sz=4+Math.random()*5;
    confetti+=`<i style="left:${(Math.random()*100).toFixed(1)}%;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;background:${colors[i%colors.length]};--spin:${((Math.random()<.5?-1:1)*(180+Math.random()*420)).toFixed(0)}deg;animation-duration:${(1.8+Math.random()*1.4).toFixed(2)}s;animation-delay:${(Math.random()*.5).toFixed(2)}s"></i>`;
  }
  openSheet(`<div class="welcome-join" id="welcomeJoinSheet" role="alertdialog" aria-modal="true" aria-label="${L('رسالة ترحيب القادة','Leaders welcome message','Mensaje de bienvenida')}">
    <div class="welcome-join-confetti" aria-hidden="true">${confetti}</div>
    <div class="welcome-join-logo">${commLogo(c,104)}</div>
    <span class="welcome-join-chip">${L('انضممت للمجتمع','You joined the community','Te uniste a la comunidad')}</span>
    <div class="welcome-join-title">${L('منورين','Welcome','Bienvenido')}</div>
    <div class="welcome-join-sub">${L('أهلاً بك في ','Welcome to ','Bienvenido a ')}${esc(commDisplayName(c))}</div>
    <div class="welcome-join-card">
      <div class="welcome-join-card-label">${L('رسالة ترحيب القادة','Leaders welcome message','Mensaje de bienvenida de los líderes')}</div>
      <div class="welcome-join-card-text">${esc(c.welcomeMessage)}</div>
    </div>
    <button type="button" class="welcome-join-start" onclick="ackWelcomeOnJoin(${c.id},this)">${L('يلا نبدأ','Let\'s start','Empecemos')}</button>
  </div>`);
}
async function ackWelcomeOnJoin(cid,btn){
  if(btn)btn.disabled=true;
  try{await post(`/api/communities/${cid}/welcome-ack`,{});}catch(e){}
  if(commData&&commData.community&&commData.community.id===cid)commData.community.myWelcomePending=false;
  closeSheet();
}
const roomHasLive=r=>!!(r&&r.live&&(r.live.voice||r.live.screen||r.live.video));
function roomCard(r,c,opts={}){
  const banner=r.banner||r.cover;
  const preview=isPreviewing(c.id);
  const when=(r.lastMessage&&r.lastMessage.createdAt)||r.createdAt||0;
  return `<div class="room-card${opts.tall?' tall':''}" onclick="${!me?`openGuestChatPreview(${c.id},${r.id},{browsing:true})`:preview?`showPreviewJoinPrompt(${c.id})`:`${opts.closeFirst?'closeSheet();':''}openRoom(${r.id},${c.id})`}">
   <div class="room-cover ${!banner&&c.saudi?'sadu':''}" style="${banner?`background-image:linear-gradient(180deg,#00000033,transparent 45%,#00000066),url(${banner});background-size:cover;background-position:center`:c.saudi?'':`background:linear-gradient(150deg,${commThemeColor(c)},${commThemeDark(c)})`}">
   ${r.host?`<span class="room-card-host">${avatar(r.host,30)}</span>`:''}
   ${roomHasLive(r)?'<span class="live-tag" style="position:absolute;top:9px;left:44px">Live</span>':''}
   </div>
   <div style="padding:8px 10px"><b style="font-size:calc(12.5px*var(--fs,1));display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.name)}</b>
   <div class="room-card-meta"><span class="rc-members">${icon('users',13)} ${r.participantsCount||0}</span>${when?`<span>${new Date(when).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'})}</span>`:''}</div></div>${preview?`<button type="button" class="room-join-chat" onclick="event.stopPropagation();${!me?`openGuestChatPreview(${c.id},${r.id},{browsing:true})`:`showPreviewJoinPrompt(${c.id})`}">${icon('eye',15)} ${!me?L('معاينة الدردشة','Preview chat','Ver chat'):L('انضم للدردشة','Join chat')}</button>`:''}</div>`;
}
const BOOST_COST=50;
/* Boosts page + community info page: lazy chunk. */
let __commInfoChunkPromise=null;
function loadCommInfoChunk(){
  if(window.__commInfoChunk)return Promise.resolve(window.__commInfoChunk);
  if(!__commInfoChunkPromise)__commInfoChunkPromise=loadLazyChunk('/chunk/comminfo.js?v=1','__commInfoChunk',{retry:()=>loadCommInfoChunk()})
    .catch(e=>{__commInfoChunkPromise=null;throw e;});
  return __commInfoChunkPromise;
}
async function openBoostsPage(cid,keep=false){const c=await loadCommInfoChunk();return c.openBoostsPage(cid,keep);}
async function boostComm(id,btn,stay=false){const c=await loadCommInfoChunk();return c.boostComm(id,btn,stay);}
async function openCommunityInfo(id,transition=null){const c=await loadCommInfoChunk();return c.openCommunityInfo(id,transition);}
async function communityInfoMenu(cid){const c=await loadCommInfoChunk();return c.communityInfoMenu(cid);}
function showBoostInsufficient(balance){if(window.__commInfoChunk)return window.__commInfoChunk.showBoostInsufficient(balance);}
async function copyText(text){
  try{await navigator.clipboard.writeText(text);toast(L('تم نسخ الرابط','Link copied'));}
  catch(e){toast(text);}
}
function communityLinkTarget(slug){
  return '/c/'+slug+(me&&me.username?'?by='+encodeURIComponent(String(me.username).replace(/^@/,'')):'');
}
function copyCommunityLink(slug){
  return copyShortLink(communityLinkTarget(slug),
    L('تم نسخ رابط المجتمع المختصر','Short community link copied'));
}
function shareComm(slug){
  return shareShortLink(communityLinkTarget(slug));
}
const SIDE_TOP_DEFAULT=['home','mychats','chats','leaderboards','wiki','latest'];
const SIDE_SECOND_DEFAULT=['recommended','trend','constitution','images','categories','following','polls','links','blogs','shared','quizzes','questions','stories','external'];
function sideNavOf(c){
  const nav=(c&&c.sideNav&&typeof c.sideNav==='object')?c.sideNav:{};
  let top=Array.isArray(nav.top)&&nav.top.length?nav.top.slice():SIDE_TOP_DEFAULT.slice();
  let second=Array.isArray(nav.second)?nav.second.slice():SIDE_SECOND_DEFAULT.slice();
  /* Untouched old defaults move to the reference order; any leader
     customization (order, hidden, icon color) is preserved. */
  const eq=(a,b)=>a.length===b.length&&a.every((k,i)=>k===b[i]);
  const oldTop=['home','mychats','chats','latest','leaderboards','wiki'];
  const oldSecond=['constitution','trend','recommended','following','categories','images','blogs','links','polls','questions','quizzes','shared','external','stories'];
  if(eq(top,oldTop)&&(eq(second,oldSecond)||eq(second,[...oldSecond,'officialhome']))
    &&!(Array.isArray(nav.hidden)&&nav.hidden.length)&&!nav.iconColor){
    top=SIDE_TOP_DEFAULT.slice();
    second=[...SIDE_SECOND_DEFAULT,...(second.includes('officialhome')?['officialhome']:[])];
  }
  const hidden=new Set(Array.isArray(nav.hidden)?nav.hidden:[]);
  const seen=new Set(['home']);
  const cleanList=list=>list.filter(k=>k&&k!=='home'&&!hidden.has(k)&&!seen.has(k)&&seen.add(k));
  return {top:['home',...cleanList(top)],second:cleanList(second),
    hidden:[...hidden],iconColor:nav.iconColor||''};
}
function sideNavItemHtml(c,key,unread,grid=false){
  const nav=sideNavOf(c);
  const meta=homePageIcon(key);
  const color=nav.iconColor||meta.color;
  let label=key==='home'?L('الرئيسية','Home','Inicio'):homePageLabel(c,key);
  if(key==='chats'&&label===HOME_PAGES().chats.label)label=L('دردشات المجتمع','Community Chats','Chats de la comunidad');
  const urlPage=key.startsWith('url:')?(c.urlPages||[]).find(x=>'url:'+x.id===key):null;
  const act=key==='home'?`closeDrawer();openCommunity(${c.id})`
    :key==='mychats'?`closeDrawer();openCommunityDMs(${c.id})`
    :key.startsWith('room:')?`closeDrawer();openRoom(${key.slice(5)},${c.id})`
    :urlPage?`closeDrawer();window.open(${jsArg(safeHttpUrl(urlPage.url))},'_blank','noopener')`
    :`closeDrawer();openCommunity(${c.id},'${key}')`;
  if(grid)return `<button type="button" class="drawer-grid-item" onclick="${act}"><span class="menu-ic" style="background:${esc(color)}">${icon(meta.icon,21)}</span><span class="dg-label" dir="auto">${esc(label)}</span></button>`;
  return `<button class="menu-item drawer-top-item" onclick="${act}"><span class="menu-ic" style="background:${esc(color)}">${icon(meta.icon,20)}</span><span class="grow" dir="auto">${esc(label)}</span>${key==='mychats'&&unread?`<span class="badge-n" style="position:static">${unread}</span>`:''}</button>`;
}
function drawerRoomItemHtml(c,room,label,grid=false){
  const act=`closeDrawer();openRoom(${room.id},${c.id})`;
  if(grid)return `<button type="button" class="drawer-grid-item" onclick="${act}"><span class="menu-ic" style="background:#22c55e">${icon('chat',21)}</span><span class="dg-label" dir="auto">${esc(label)}</span></button>`;
  return `<button class="menu-item drawer-top-item" onclick="${act}"><span class="menu-ic" style="background:#22c55e">${icon('chat',20)}</span><span class="grow" dir="auto">${esc(label)}</span></button>`;
}
function toggleDrawerMore(btn){
  const grid=btn.parentElement.querySelector('.drawer-grid');
  if(!grid)return;
  const open=grid.hidden;
  grid.hidden=!open;
  btn.setAttribute('aria-expanded',open?'true':'false');
  const lbl=btn.querySelector('.dm-label');
  if(lbl)lbl.textContent=open?L('عرض أقل','See Less','Ver menos'):L('عرض المزيد...','See More...','Ver más...');
}
/* Three sections exactly: (1) eight slots, Home fixed first — the
   support/admin rooms sit in this list like the reference, overflow
   pages drop into section 2 and section-2 pages fill empty slots;
   (2) See More expanding into a 3-column square grid (3x6);
   (3) Options, rendered by openDrawer after this. */
function sideNavHtml(c,unread,rooms={}){
  const nav=sideNavOf(c);
  const items=nav.top.map(k=>({key:k,html:sideNavItemHtml(c,k,unread)}));
  const roomItems=[];
  if(rooms.support&&!nav.top.includes('room:'+rooms.support.id)&&!nav.second.includes('room:'+rooms.support.id))
    roomItems.push({key:'room:'+rooms.support.id,room:rooms.support,label:L('الدعم الفني','Technical Support','Soporte técnico')});
  if(rooms.admin&&!nav.top.includes('room:'+rooms.admin.id)&&!nav.second.includes('room:'+rooms.admin.id))
    roomItems.push({key:'room:'+rooms.admin.id,room:rooms.admin,label:L('الاعلانات الادارية','Admin Announcements','Anuncios administrativos')});
  if(roomItems.length){
    let at=items.findIndex(x=>x.key==='chats');
    if(at<0)at=items.findIndex(x=>x.key==='mychats');
    items.splice(at<0?1:at+1,0,...roomItems.map(r=>({key:r.key,html:drawerRoomItemHtml(c,r.room,r.label)})));
  }
  const secondKeys=nav.second.slice();
  while(items.length>8){
    const over=items.pop();
    if(!over.key.startsWith('room:'))secondKeys.unshift(over.key);
    else secondKeys.unshift(over.key);
  }
  while(items.length<8&&secondKeys.length){
    const k=secondKeys.shift();
    items.push({key:k,html:sideNavItemHtml(c,k,unread)});
  }
  const gridHtml=secondKeys.map(k=>{
    if(rooms.support&&k==='room:'+rooms.support.id)return drawerRoomItemHtml(c,rooms.support,L('الدعم الفني','Technical Support','Soporte técnico'),true);
    if(rooms.admin&&k==='room:'+rooms.admin.id)return drawerRoomItemHtml(c,rooms.admin,L('الاعلانات الادارية','Admin Announcements','Anuncios administrativos'),true);
    return sideNavItemHtml(c,k,unread,true);
  }).join('');
  return `<div class="drawer-sec drawer-sec-top" data-drawer-section="top">${items.map(x=>x.html).join('')}</div>`
    +(secondKeys.length?`<div class="drawer-sec drawer-sec-more" data-drawer-section="more">
      <button type="button" class="drawer-more-btn" aria-expanded="false" onclick="toggleDrawerMore(this)"><span class="dm-label">${L('عرض المزيد...','See More...','Ver más...')}</span><span class="dm-chev">${icon('chev',18)}</span></button>
      <div class="drawer-grid" hidden>${gridHtml}</div></div>`:'');
}
async function openDrawer(cid,prepareOnly=false){
  const seq=++drawerSeq;
  const wrap=$('#drawerWrap'),drawerEl=$('#drawer');
  const cacheKey=cid+':'+lang;
  if(!prepareOnly){
    /* Show the drawer NOW from cache (or a skeleton) instead of after
       three sequential fetches — on a slow connection the tap used to
       hang for seconds with nothing happening. Fresh data replaces the
       content in place when it lands. */
    const cached=drawerHtmlCache.get(cacheKey);
    if(cached)drawerEl.innerHTML=cached.html;
    else if(drawerEl.dataset.cid!==String(cid))drawerEl.innerHTML=`<div class="drawer-main" style="display:flex;align-items:center;justify-content:center;min-height:200px"><span class="muted" style="font-weight:800">${L('جارٍ تحميل القائمة…','Loading menu…')}</span></div>`;
    drawerEl.dataset.cid=String(cid);
    drawerEl.style.transform='';drawerEl.style.transition='';
    const bg=wrap.querySelector('.drawer-bg');if(bg)bg.style.opacity='';
    const wasOpen=wrap.classList.contains('open');wrap.classList.add('open');if(!wasOpen&&!drawerHistArmed){drawerHistArmed=true;armBackGuard();}
  }
  let d,chats;
  try{
    const results=await Promise.all([refreshBoot().catch(()=>{}),api('/api/communities/'+cid),api('/api/my-chats').catch(()=>({dms:[],rooms:[]}))]);
    d=results[1];chats=results[2]||{dms:[],rooms:[]};
  }catch(e){
    if(seq===drawerSeq&&!prepareOnly&&wrap.classList.contains('open')&&!drawerHtmlCache.has(cacheKey)){
      drawerEl.innerHTML=`<div class="drawer-main" style="display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;min-height:200px"><span class="muted" style="font-weight:800;text-align:center">${L('تعذّر تحميل القائمة','Could not load the menu')}</span><button type="button" class="btn primary" onclick="openDrawer(${cid})">${L('حاول مرة ثانية','Try again')}</button></div>`;
    }
    return;
  }
  if(seq!==drawerSeq)return; // closed or superseded while loading: never reopen
  const c=d.community;
  if(!validateCommunityAccess(c)){if(!prepareOnly)closeDrawer();if(!isCommunityLocked())openCommunityInfo(cid);return;}
  curComm=c;
  const myM=d.members.find(m=>m.id===me.id);
  const memberIds=new Set(d.members.map(m=>m.id));
  const unread=chats.dms.filter(x=>memberIds.has(x.other.id)).reduce((s,x)=>s+x.unread,0)
    +(chats.rooms||[]).filter(r=>r.communityId===cid).reduce((s,r)=>s+(r.unread||0),0)
    +(((boot.notifCounts||{}).communities||{})[cid]||0);
  const streakInfo=c.myStreakRepair||(myM?myM.streakRepair:null);
  window._streakRepairCtx={cid:c.id,checkins:myM?myM.checkins:[],info:streakInfo};
  const support=d.rooms.find(r=>r.kind==='support'),admin=d.rooms.find(r=>r.kind==='admin');
  const drawerHtml=`
   <div class="rail">
     <button class="exit" title="Exit — الخروج للعالمي" aria-label="Exit — الخروج للعالمي" onclick="exitCommunityMode('discover')">${icon('exit',20,'#fff')}<br>Exit</button>
     <div style="width:26px;height:1.5px;background:#ffffff44"></div>
     ${(()=>{const mine=(boot.myCommunities&&boot.myCommunities.length?boot.myCommunities:boot.communities.filter(x=>x.joined&&!x.archived)).slice();if(c.joined&&!mine.some(x=>x.id===c.id))mine.push(c);return mine.map(x=>`<button type="button" class="ric ${x.saudi?'sadu':''} ${x.id===c.id?'current':''}" title="${esc(commDisplayName(x))}" aria-label="${esc(commDisplayName(x))}" aria-current="${x.id===c.id?'true':'false'}" style="${x.saudi||x.official||x.logo?'':`background:${esc(x.color)}`}" onclick="closeDrawer();openCommunity(${x.id},null,false,'slide')">${x.saudi&&!x.logo?saudiIcon(42):x.official||x.logo?commIcon(x,42):commIconInner(x,42)}</button>`).join('');})()}
   </div>
   <div class="drawer-main ${c.saudi&&!c.themeSecondaryBg&&!c.sideBanner?'sadu':''}" style="${c.themeSecondaryBg||c.sideBanner?`background-image:linear-gradient(180deg,#120d2e59,#120d2eb3),url(${c.themeSecondaryBg||c.sideBanner});background-size:100% 100%;background-position:center`:c.saudi?'':c.official?`background:linear-gradient(180deg,${commThemeColor(c)},${commThemeDark(c)})`:`background:linear-gradient(180deg,${esc(c.color)},${esc(c.themeGradient||'#120d2e')})`}">
     <div style="position:relative;display:flex;justify-content:center;align-items:center;min-height:40px;margin-bottom:8px">${c.headerLogo?`<img decoding="async" src="${esc(c.headerLogo)}" alt="" title="${L('معلومات المجتمع','Community info')}" onclick="closeDrawer();openCommunityInfo(${c.id})" style="cursor:pointer;display:block;max-width:min(200px,62%);max-height:40px;object-fit:contain;filter:drop-shadow(0 2px 8px #000a)">`:''}
     <button class="icon-btn search-plain-btn" title="${L('بحث داخل المجتمع','Search in community','Buscar en la comunidad')}" aria-label="${L('بحث داخل المجتمع','Search in community','Buscar en la comunidad')}" style="color:#fff;position:absolute;inset-inline-end:0;top:50%;transform:translateY(-50%)" onclick="closeDrawer();openSearch(${c.id})"><svg class="ui-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg></button></div>
     <button type="button" class="drawer-profile-btn" data-drawer-profile aria-label="${L('بروفايلي في هذا المجتمع','My profile in this community')}" title="${L('بروفايلي في هذا المجتمع','My profile in this community')}" onclick="closeDrawer();openMemberProfile(${c.id},${me.id})">${avatar(myM||me,84,'margin:0 auto')}
       <span style="display:block;font-size:calc(14px*var(--fs,1));font-weight:800;margin-top:7px">${esc((myM&&myM.localName)||me.name)}</span></button>
     ${myM&&myM.level?`<div class="levelbar drawer-levelbar" onclick="closeDrawer();openAchievements(${c.id})" style="cursor:pointer" role="button" aria-label="${L('المستوى '+myM.level,'Level '+myM.level,'Nivel '+myM.level)}">
       <div class="fillb" style="width:${repLevelPct(myM.rep,myM.level)}%"></div>
       <span class="dl-badge">${lvBadge(myM.level,36)}</span>
       <span class="lt">${L('المستوى '+myM.level,'Level '+myM.level,'Nivel '+myM.level)}</span></div>`:''}
     ${streakWeekHtml(c.id,myM?myM.checkins:[],streakInfo)}
     ${streakInfo&&streakInfo.available?`<button type="button" class="streak-lost-banner" onclick="openStreakRepair(${c.id})">${L('ضاع ستريك الحضور، اضغط هنا للإصلاح!','Check-in streak lost. Tap here to fix it!')}</button>`:''}
     ${sideNavHtml(c,unread,{support,admin})}
     <div class="drawer-options" data-drawer-section="options" style="background:linear-gradient(180deg,${c.official?commThemeDark(c):esc(c.themeGradient||'#120d2e')},#00000066)">
       <div class="drawer-options-head">${L('الخيارات','Options','Opciones')}</div>
       <button class="menu-item" onclick="closeDrawer();openAllMembers(${c.id})"><span class="menu-ic">${icon('users',20)}</span><span class="grow">${L('كل الأعضاء','All Members','Todos los miembros')}</span></button>
       <button class="menu-item" onclick="closeDrawer();memberProfileTab='saved';openMemberProfile(${c.id},${me.id})"><span class="menu-ic">${icon('download',20)}</span><span class="grow">${L('منشوراتي المحفوظة','My Saved Posts','Mis publicaciones guardadas')}</span></button>
       <button class="menu-item" onclick="closeDrawer();openProfileEditor('community',${c.id})"><span class="menu-ic">${icon('plus',20)}</span><span class="grow">${L('مشاهدي','My scenes','Mis escenas')}</span></button>
       ${(c.invitePermission!=='leaders'||leaderPowers(c))?`<button class="menu-item" onclick="closeDrawer();shareComm(${jsArg(c.slug)})"><span class="menu-ic">${icon('share',20)}</span><span class="grow">${L('دعوة الأعضاء','Invite Members','Invitar miembros')}<span class="drawer-opt-sub">Ruckus ID: <u>${esc(c.slug)}</u></span></span></button>`:''}
       <button class="menu-item" onclick="closeDrawer();openAppSettings()"><span class="menu-ic">${icon('settings',20)}</span><span class="grow">${L('الإعدادات','Settings','Ajustes')}</span></button>
       <button class="menu-item" onclick="closeDrawer();openCommunity(${c.id},'constitution')"><span class="menu-ic">${icon('scales',20)}</span><span class="grow">${L('الإرشادات','Guidelines','Directrices')}</span></button>
       <button class="menu-item" onclick="closeDrawer();openCommunityWallet(${c.id})"><span class="menu-ic">${icon('wallet',20)}</span><span class="grow">${L('محفظة المجتمع','Community wallet','Cartera de la comunidad')}</span></button>
       <button class="menu-item" onclick="closeDrawer();openCommunityInfo(${c.id})"><span class="menu-ic">${icon('help',20)}</span><span class="grow">${L('عن هذا المجتمع','About This Community','Acerca de esta comunidad')}</span></button>
       ${['agent','leader','curator'].includes(c.role)?`<button class="menu-item" onclick="closeDrawer();openWikiSubmissions(${c.id})"><span class="menu-ic">${icon('check',20)}</span><span class="grow">${L('طلبات الويكي','Wiki submissions','Envíos wiki')}</span>${c.wikiPendingCount?`<span class="badge-n" style="position:static;background:#e5484d">${c.wikiPendingCount}</span>`:''}</button>`:''}
       ${leaderPowers(c)?`<button class="menu-item" onclick="closeDrawer();openLeaderStudio(${c.id},'dashboard','reset')"><span class="menu-ic">${rcmMark(36,true)}</span><span class="rcm-entry-name">${'RCM'}${rcmMark(18,true)}</span></button>`:''}
       ${['agent','leader','curator'].includes(c.role)?`<button class="menu-item" onclick="closeDrawer();openModerationTools(${c.id})"><span class="menu-ic">${icon('shield',20)}</span><span class="grow">${L('أدوات الإشراف','Moderation tools','Herramientas de moderación')}</span></button>`:''}
       ${(me.isDeveloper||me.appBadge||me.appBadgePink)?`<button class="menu-item drawer-dev-item" data-developer-settings onclick="closeDrawer();openDeveloperSettings(${c.id})"><span class="menu-ic" style="background:linear-gradient(135deg,#f5d90a,#ff9f1a);color:#3a2a00">${icon('tools',20)}</span><span class="grow">${L('إعدادات المطور','Developer settings','Ajustes de desarrollador')}</span><span class="chip" style="background:#f5d90a;color:#3a2a00;font-weight:900">${L('لك فقط','Only you','Solo tú')}</span></button>`:''}
       ${c.joined?`<button class="menu-item" onclick="toggleNotifyMute(${c.id})"><span class="menu-ic">${c.notifyMuted?icon('bell',20):icon('bell-off',20)}</span><span class="grow">${c.notifyMuted?L('تفعيل إشعارات المجتمع','Unmute community notifications','Activar notificaciones'):L('كتم إشعارات المجتمع','Mute community notifications','Silenciar notificaciones')}</span></button>`:''}
       ${c.joined&&c.role!=='agent'?`<button class="menu-item" onclick="leaveCommunityMembership(${c.id})"><span class="menu-ic">${icon('door',20)}</span><span class="grow">${L('مغادرة عضوية المجتمع','Leave community','Salir de la comunidad')}</span></button>`:''}
       ${themeRowHtml()}
     </div>
     <div class="lock-note" style="margin-top:12px">أنت داخل <b>${esc(commDisplayName(c))}</b> الآن، والتنقل كله داخل المجتمع. أيقونات المجتمعات يسار تبدّل بين مجتمعاتك وتبقى داخل وضع المجتمع، والخروج للعالمي من <b>Exit</b> فقط.</div>
   </div>`;
  if(seq!==drawerSeq)return;
  drawerEl.innerHTML=drawerHtml;
  drawerEl.dataset.cid=String(cid);
  drawerHtmlCache.set(cacheKey,{html:drawerHtml,at:Date.now()});
  drawerPreparedCid=cid;
  if(!prepareOnly){drawerEl.style.transform='';wrap.classList.add('open');}
}
async function toggleNotifyMute(cid){
 try{const d=await post(`/api/communities/${cid}/notify-mute`,{});toast(d.notifyMuted?'كُتمت إشعارات المجتمع ':'فُعّلت إشعارات المجتمع ');closeDrawer();openCommunity(cid,commTab,true);}
 catch(e){toast(e.message);}
}
function chatListTime(ts){
  if(!ts)return '';
  const d=new Date(ts),today=new Date(),yesterday=new Date(Date.now()-864e5);
  const sameDay=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
  if(sameDay(d,today))return d.toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'});
  if(sameDay(d,yesterday))return L('أمس','Yesterday','Ayer','Ontem','Вчера');
  return d.toLocaleDateString(locale(),{day:'numeric',month:'short'});
}
function lastMessagePreview(m){
  if(!m)return L('لا رسائل بعد — ابدأ المحادثة','No messages yet — start the conversation','Aún no hay mensajes: inicia la conversación','Nenhuma mensagem ainda — inicie a conversa','Сообщений пока нет — начните беседу');
  const body=m.type==='dm-left'?L('غادر المحادثة','left the conversation','salió de la conversación'):m.type==='sticker'?L('ملصق','Sticker'):m.type==='audio'?L('رسالة صوتية','Voice message'):m.type==='image'?L('صورة','Photo'):(m.body||L('رسالة','Message'));
  return (m.authorName?resetNameLabel(m.authorName)+': ':'')+body;
}
function myChatRoomRow(r,showCommunity=false){
  const cover=r.cover||r.banner;
  const when=(r.lastMessage&&r.lastMessage.createdAt)||r.joinedAt||0;
  return `<button class="dm-row ${r.unread?'unread':''}" data-search="${esc((r.name+' '+(r.communityName||'')+' '+lastMessagePreview(r.lastMessage)).toLowerCase())}" onclick="openRoom(${r.id},${r.communityId})">
    <span class="room-thumb" style="${cover?`background-image:url(&quot;${esc(cover)}&quot;)`:'background:#22c55e'}">${cover?'':icon('chat',20)}</span>
    <span class="grow"><b>${r.pinned?icon('pin',14)+' ':''}${esc(r.name)}</b> ${roomHasLive(r)?'<span class="live-tag">Live</span>':''}<br>
    <span class="muted ell" style="display:block">${showCommunity?esc(r.communityName)+' • ':''}${esc(lastMessagePreview(r.lastMessage))}</span></span>
    <span style="text-align:center;flex:none"><span class="muted" style="display:block;font-size:calc(10.5px*var(--fs,1))">${chatListTime(when)}</span>
    ${r.mentionUnread?`<span class="mention-badge" title="${L('فيه منشن لك','You were mentioned')}">@${r.mentionUnread>9?'9+':r.mentionUnread}</span>`:''}${r.unread?`<span class="badge-n" style="position:static;margin-top:4px">${r.unread>99?'99+':r.unread}</span>`:''}</span></button>`;
}

/* دردشاتي top: "All Members (N)" row, then friends' stories
   (owner 2026-12-29: «إلغاء الأعضاء المفضلين، مكانها ستوريات
   الأصدقاء بصورهم ودائرة الستوري»). Friends = mutual follows in
   this community; only those with a live story in THIS community
   show, unseen first, ring while unseen. Own cell first: tap opens
   own story, or the creator when there is none. */
let mcMembersCache=[],mcContextCid=null;
function mcOnlineHtml(members,allCount,allOnclick,cid){
  mcMembersCache=(members||[]).filter(u=>u&&(!me||u.id!==me.id));
  const groups=(typeof storyGroups!=='undefined'?storyGroups:[])
    .filter(g=>(g.communityId||null)===(cid||null));
  const byUid=new Map(groups.map(g=>[g.userId,g]));
  const friends=mcMembersCache
    .filter(u=>u.isFollowing&&u.isFollower&&byUid.has(u.id))
    .map(u=>({u,g:byUid.get(u.id),unseen:byUid.get(u.id).stories.some(x=>!x.seen)}))
    .sort((a,b)=>(b.unseen-a.unseen)||
      (b.g.stories[b.g.stories.length-1].createdAt-a.g.stories[a.g.stories.length-1].createdAt));
  const ownGroup=me?byUid.get(me.id):null;
  const ownCell=me?`<button class="mc-fav-cell mc-story-cell" onclick="${ownGroup?`openStoryViewer(${me.id},null,${cid||'null'},'friends')`:`openStoryCreator(${cid||'null'})`}">
    <span class="mc-story-ava">${avatar(me,52,'',{frame:true,storyRing:!!ownGroup})}${ownGroup?'':'<span class="mc-story-plus">+</span>'}</span>
    <div class="nm">${L('قصتك','Your story','Tu historia','Seu story','Ваша история')}</div></button>`:'';
  const faces=mcMembersCache.slice(0,4);
  return `<div class="mc-members">
   <button class="mc-member-row" onclick="${allOnclick}">${icon('user',36)}<span class="ttl">${L('كل الأعضاء','All Members')} (${allCount})</span><span class="grow"></span>
    <span class="mc-faces">${faces.map(u=>avatar(u,44,'',{noDot:true,noFrame:true})).join('')}<span class="more">•••</span></span></button>
   <div class="mc-member-row" style="cursor:default">${icon('camera',36)}<span class="ttl">${L('ستوريات الأصدقاء','Friends’ stories','Historias de amigos','Stories dos amigos','Истории друзей')}</span><span class="grow"></span>
</div>
   <div class="mc-fav-strip mc-story-strip">${ownCell}
    ${friends.map(({u,unseen})=>`<button class="mc-fav-cell mc-story-cell" onclick="openStoryViewer(${u.id},null,${cid||'null'},'friends')"><span class="mc-story-ava">${avatar(u,52,'',{frame:true,storyRing:unseen})}</span><div class="nm">${nameTextHtml(u)}</div></button>`).join('')}
    ${friends.length?'':`<span class="mc-story-empty">${L('لا ستوريات أصدقاء الحين','No friends’ stories right now','Sin historias de amigos ahora','Nenhum story de amigos agora','Сейчас нет историй друзей')}</span>`}</div>
  </div>`;
}
function mcChipsHtml(onclickFn){
  const chips=[['all',L('الكل','All')],['dm',L('الفردية','Direct')],['groups',L('القروبات','Groups')]];
  return `<div class="mc-chips">${chips.map(([f,l])=>`<button class="mc-chip ${chatFilter===f?'on':''}" onclick="${onclickFn}('${f}')">${l}</button>`).join('')}</div>`;
}
function mcRoomRow(r,showCommunity=false){
  const cover=r.cover||r.banner;
  const when=(r.lastMessage&&r.lastMessage.createdAt)||r.joinedAt||0;
  const muted=r.notify==='mute';
  return `<button class="mc-row" data-chat-kind="room" data-chat-id="${r.id}" data-community-id="${r.communityId}" data-pinned="${r.pinned?1:0}" data-search="${esc((r.name+' '+(r.communityName||'')+' '+lastMessagePreview(r.lastMessage)).toLowerCase())}" onclick="openRoom(${r.id},${r.communityId})">
    <span class="thumbwrap">${r.unread?'<span class="unread-dot"></span>':''}<span class="room-thumb" style="width:50px;height:50px;border-radius:8px;${cover?`background-image:url(&quot;${esc(cover)}&quot;)`:'background:#7c3aed'}">${cover?'':icon('chat',20)}</span></span>
    <span class="grow"><b>${r.pinned?icon('pin',13)+' ':''}${esc(r.name)}</b> ${roomHasLive(r)?'<span class="live-tag">Live</span>':''}
    ${showCommunity&&r.communityName?`<span class="comm-line">${esc(r.communityName)}</span>`:''}
    <span class="sub">${esc(lastMessagePreview(r.lastMessage))}</span></span>
    <span class="when">${chatListTime(when)}<span class="side-ic">${muted?icon('bell-off',16):''}${r.mentionUnread?`<span class="mention-badge">@${r.mentionUnread>9?'9+':r.mentionUnread}</span>`:''}${r.unread?'<span class="red-dot"></span>':''}</span></span></button>`;
}
function mcDmRow(x,cid,showCommunity=false){
  const inv=x.invite||{status:'accepted'};
  const when=(x.lastMessage&&x.lastMessage.createdAt)||x.inviteAt||0;
  const invLabel=inv.status==='pending'
    ?(inv.mine?L('بانتظار قبول دعوة المحادثة','Waiting for the chat invitation to be accepted','Esperando que acepte la invitación')
      :L('دعوة محادثة — اضغط للقبول أو الرفض','Chat invitation — tap to accept or decline','Invitación de chat: toca para aceptar o rechazar'))
    :inv.status==='declined'?L('انرفضت دعوة المحادثة','Chat invitation declined','Invitación rechazada')
    :(inv.leftOther||x.leftOther)?L('غادر المحادثة','Left the conversation','Salió de la conversación'):null;
  const invText=inv.status==='pending'&&x.lastMessage?invLabel+' — '+lastMessagePreview(x.lastMessage):(invLabel&&inv.message?invLabel+' — '+inv.message:invLabel);
  const dcid=x.communityId||cid||null;
  return `<button class="mc-row" data-chat-kind="dm" data-chat-id="${x.other.id}" data-community-id="${dcid||''}" data-pinned="${x.pinned?1:0}" data-search="${esc((memberDisplayName(x.other)+' '+(x.communityName||'')+' '+lastMessagePreview(x.lastMessage)+' '+((x.invite&&x.invite.message)||'')).toLowerCase())}" onclick="openDM(${x.other.id}${dcid?`,{cid:${dcid}}`:''})">
    <span class="thumbwrap">${x.unread?'<span class="unread-dot"></span>':''}${avatar(x.other,50)}</span>
    <span class="grow"><b>${x.pinned?icon('pin',13)+' ':''}${nameTextHtml(x.other)}</b>
    ${showCommunity?`<span class="comm-line">${x.other&&x.other.isAiBot?L('شات واحد بكل المجتمعات','One chat in every community','Un solo chat en todas las comunidades'):x.communityId?esc(x.communityName||''):L('العالمي','Global')}</span>`:''}
    <span class="sub">${invText?esc(invText):x.lastMessage?esc(lastMessagePreview(x.lastMessage)):L('ابدأ المحادثة','Start the chat')}</span></span>
    <span class="when">${chatListTime(when)}<span class="side-ic">${x.mentionUnread?`<span class="mention-badge">@${x.mentionUnread>9?'9+':x.mentionUnread}</span>`:''}${x.unread?'<span class="red-dot"></span>':''}</span></span></button>`;
}
function mcGroupRow(g){
  const when=(g.lastMessage&&g.lastMessage.createdAt)||g.createdAt||0;
  const name=g.name||g.members.filter(m=>m.id!==me.id).map(m=>memberDisplayName(m)).slice(0,3).join(L('، ',', '))||L('قروب خاص','Private group','Grupo privado');
  const sub=g.myStatus==='invited'?L('دعوة قروب خاص — اضغط للقبول أو الرفض','Private group invitation — tap to accept or decline','Invitación a grupo privado: toca para aceptar o rechazar')
    :g.lastMessage?lastMessagePreview(g.lastMessage):L('ابدأ المحادثة','Start the chat');
  const faces=g.members.filter(m=>m.id!==me.id).slice(0,3);
  return `<button class="mc-row" data-chat-kind="group" data-chat-id="${g.id}" data-community-id="" data-pinned="${g.pinned?1:0}" data-search="${esc((name+' '+lastMessagePreview(g.lastMessage)).toLowerCase())}" onclick="openPrivateGroup(${g.id})">
    <span class="thumbwrap">${g.unread?'<span class="unread-dot"></span>':''}<span class="avatars-over" style="display:inline-flex">${faces.map(m=>avatar(m,34)).join('')||icon('users',22)}</span></span>
    <span class="grow"><b>${g.pinned?icon('pin',13)+' ':''}${esc(name)}</b>
    <span class="comm-line">${L('قروب خاص','Private group','Grupo privado')} • ${g.memberCount} ${L('أعضاء','members','miembros')}${g.invitedCount?' • '+g.invitedCount+' '+L('مدعو','invited','invitados'):''}</span>
    <span class="sub">${esc(sub)}</span></span>
    <span class="when">${chatListTime(when)}<span class="side-ic">${g.notify==='mute'?icon('bell-off',16):''}${g.mentionUnread?`<span class="mention-badge">@${g.mentionUnread>9?'9+':g.mentionUnread}</span>`:''}${g.unread?'<span class="red-dot"></span>':''}</span></span></button>`;
}
let chatListLongPressTimer=null,chatListLongPressSuppressUntil=0;
function closeChatListMenu(){const w=document.getElementById('chatListMenuWrap');if(w)w.remove();}
function openChatListMenu(row){
  closeChatListMenu();
  const kind=row.dataset.chatKind,id=+row.dataset.chatId,cid=+row.dataset.communityId||null,pinned=row.dataset.pinned==='1';
  const wrap=document.createElement('div');wrap.id='chatListMenuWrap';wrap.className='chat-list-menu-wrap';
  const nmRow=(action,ic,label,danger)=>`<button type="button" class="nm-row${danger?' danger':''}" data-chat-list-action="${action}"><span class="nm-ic">${icon(ic,16)}</span><span class="nm-label">${label}</span><span class="nm-chev">${icon('chev',15)}</span></button>`;
  wrap.innerHTML=`<div class="chat-list-menu noura-menu" role="menu">
    <div class="nm-handle"></div>
    <div class="nm-head"><span class="nm-head-sp"></span><h3></h3><button type="button" class="nm-x" data-chat-list-action="cancel" aria-label="${L('إغلاق','Close','Cerrar','Fechar','Закрыть')}">${icon('x',16)}</button></div>
    <div class="nm-group">
    ${nmRow('read','check',L('مقروء','Read','Leído'))}
    ${nmRow('pin','pin',pinned?L('إلغاء التثبيت','Unpin','Desfijar'):L('تثبيت','Pin','Fijar'))}
    ${nmRow('delete','trash',L('حذف','Delete','Eliminar'),true)}
    </div>
    <button type="button" class="nm-row nm-cancel" data-chat-list-action="cancel"><span class="nm-ic">${icon('x',16)}</span><span class="nm-label">${L('إلغاء','Cancel','Cancelar')}</span></button>
  </div>`;
  wrap.addEventListener('click',e=>{
    const btn=e.target.closest('[data-chat-list-action]');
    if(!btn){if(e.target===wrap)closeChatListMenu();return;}
    const action=btn.dataset.chatListAction;closeChatListMenu();
    if(action!=='cancel')chatListAction(kind,id,cid,pinned,action);
  });
  document.body.appendChild(wrap);
}
async function refreshChatListAfterAction(){
  await refreshMyChats().catch(()=>{});
  if(mcContextCid&&isCommunityLocked())await openCommunityDMs(mcContextCid);
  else if(tab==='chats')await renderChats(true);
}
async function chatListAction(kind,id,cid,pinned,action){
  try{
    if(action==='read'){
      if(kind==='room')await post(`/api/rooms/${id}/read`,{});
      else if(kind==='dm')await post(`/api/dms/${id}/read`,{communityId:cid||undefined});
      else await post(`/api/private-groups/${id}/read`,{lastId:Number.MAX_SAFE_INTEGER});
      toast(L('تحدد كمقروء','Marked as read','Marcado como leído'));
    }else if(action==='pin'){
      if(kind==='room')await post(`/api/rooms/${id}/settings`,{pinned:!pinned});
      else if(kind==='dm')await post(`/api/dms/${id}/settings`,{pinned:!pinned,communityId:cid||undefined});
      else await post(`/api/private-groups/${id}/settings`,{pinned:!pinned});
      toast(pinned?L('أُلغي تثبيت المحادثة','Chat unpinned','Chat desfijado'):L('ثُبتت المحادثة أعلى دردشاتي','Chat pinned to top of My Chats','Chat fijado arriba'));
    }else if(action==='delete'){
      if(!confirm(L('حذف هذه المحادثة من دردشاتك؟','Delete this chat from your chats?','¿Eliminar este chat de tus chats?')))return;
      if(kind==='room')await post(`/api/rooms/${id}/leave`,{});
      else if(kind==='dm')await post(`/api/dms/${id}/leave`,{communityId:cid||undefined});
      else await post(`/api/private-groups/${id}/leave`,{});
      toast(L('انحذفت المحادثة من دردشاتك','Chat deleted from your chats','Chat eliminado de tus chats'));
    }
    await refreshChatListAfterAction();
  }catch(e){toast(e.message);}
}
document.addEventListener('pointerdown',e=>{
  const row=e.target.closest&&e.target.closest('.mc-row[data-chat-kind]');
  if(!row||e.button>0)return;
  const startX=e.clientX,startY=e.clientY;
  clearTimeout(chatListLongPressTimer);
  chatListLongPressTimer=setTimeout(()=>{
    chatListLongPressSuppressUntil=Date.now()+900;
    if(navigator.vibrate)navigator.vibrate(10);
    openChatListMenu(row);
  },520);
  const cancel=ev=>{
    if(ev.type==='pointermove'&&Math.hypot(ev.clientX-startX,ev.clientY-startY)<10)return;
    clearTimeout(chatListLongPressTimer);
    document.removeEventListener('pointermove',cancel);
    document.removeEventListener('pointerup',cancel);
    document.removeEventListener('pointercancel',cancel);
  };
  document.addEventListener('pointermove',cancel,{passive:true});
  document.addEventListener('pointerup',cancel,{passive:true});
  document.addEventListener('pointercancel',cancel,{passive:true});
},{passive:true});
document.addEventListener('click',e=>{
  if(Date.now()<chatListLongPressSuppressUntil&&e.target.closest&&e.target.closest('.mc-row[data-chat-kind]')){
    e.preventDefault();e.stopPropagation();
  }
},true);
document.addEventListener('contextmenu',e=>{
  const row=e.target.closest&&e.target.closest('.mc-row[data-chat-kind]');
  if(!row)return;
  e.preventDefault();chatListLongPressSuppressUntil=Date.now()+900;openChatListMenu(row);
});
function mcListHtml(rooms,dms,cid,showCommunity,groups){
  const items=[
    ...rooms.map(r=>({t:(r.lastMessage&&r.lastMessage.createdAt)||r.joinedAt||0,pin:r.pinned?1:0,html:mcRoomRow(r,showCommunity)})),
    ...(groups||[]).map(g=>({t:(g.lastMessage&&g.lastMessage.createdAt)||g.createdAt||0,pin:g.pinned?1:0,html:mcGroupRow(g)})),
    ...dms.map(x=>({t:(x.lastMessage&&x.lastMessage.createdAt)||x.inviteAt||0,pin:x.pinned?1:0,html:mcDmRow(x,cid,showCommunity)}))
  ].sort((a,b)=>(b.pin-a.pin)||(b.t-a.t));
  return items.map(i=>i.html).join('')||`<div class="card muted" style="margin:12px">${L('لا دردشات هنا بعد','No chats here yet')}</div>`;
}

/* Ai Ruckus pinned card: shown at the top of My Chats globally
   and inside every community (incl. via the side menu), while its
   DM row stays out of the conversations list. */
function aiBotCardHtml(cid){
  if(!(boot&&boot.aiBot))return '';
  return `<button data-search="Ai Ruckus جوجو ذكاء اصطناعي jojo ai" onclick="openDM(${boot.aiBot.id}${cid?`,{cid:${cid}}`:''})" style="display:flex;align-items:center;gap:12px;width:calc(100% - 24px);margin:4px 12px 12px;padding:12px;border-radius:8px;border:1px solid var(--at-border,#ffffff22);background:var(--at-surface2,#241a4d);color:var(--at-text,#fff);cursor:pointer;text-align:start;font:inherit">
    <img decoding="async" src="${esc(boot.aiBot.avatar||'')}" alt="" style="width:48px;height:48px;object-fit:contain;flex:none">
    <span style="flex:1;min-width:0"><b style="font-size:16px">${esc(boot.aiBot.name)}</b><br>
    <span style="color:var(--at-muted,#b9b0d8);font-size:13px">${L('مساعد ذكاء اصطناعي — سولف معه خاص أو منشنه بالشات','AI assistant — DM it or @mention it in chat','Asistente de IA — escríbele o menciónalo en el chat')}</span></span>
    ${icon('chev',18)}</button>`;
}
async function openCommunityDMs(cid){
  clearTimers();
  const comm=await api('/api/communities/'+cid);const c=comm.community;
  if(!validateCommunityAccess(c)){if(!isCommunityLocked())openCommunityInfo(cid);return;}
  curComm=c;mcCommCid=cid;mcContextCid=cid;recordCommunityScreen({type:'communityDms',cid});syncGlobalNav();
  const [d]=await Promise.all([api('/api/my-chats'),loadStories()]);
  const memberById=new Map(comm.members.map(m=>[m.id,m]));
  const rooms=(d.rooms||[]).filter(r=>r.communityId===cid);
  const dms=d.dms.filter(x=>x.communityId===cid&&!(x.other&&x.other.isAiBot)).map(x=>({...x,other:memberById.get(x.other.id)||x.other}));
  const showRooms=chatFilter==='dm'?[]:rooms, showDms=chatFilter==='groups'?[]:dms;
  view.innerHTML=`<div class="mc-head"><button class="icon-btn" aria-label="${L('رجوع','Back')}" onclick="navBack()">${icon('back',22)}</button>
    <h2>${L('دردشاتي','My Chats')}</h2>
    <button class="mc-create" onclick="openCreatePicker(${cid})">+ ${L('إنشاء','Create')}</button></div>
  <div class="mc-search"><span class="mc-search-ic"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg></span><input id="chatSearch" class="chat-list-search" type="search" placeholder="${L('بحث في دردشاتك','Search your chats')}" oninput="filterChatList(this.value)" autocomplete="off"></div>
  ${aiBotCardHtml(cid)}
  ${mcOnlineHtml(comm.members,comm.members.length,`openAllMembers(${cid})`,cid)}
  ${mcChipsHtml('mcSetFilterComm')}
  <div>${mcListHtml(showRooms,showDms,cid,false)}</div>
  <div style="height:24px"></div>
  ${floatbarHtml(cid,comm,true)}`;
  pageScrollTo(0);
  renderScrollDock();
  bindMcPullRefresh(cid);
}
let mcCommCid=null;
function mcSetFilterComm(f){chatFilter=f;if(mcCommCid)openCommunityDMs(mcCommCid);}
function leaveCommunityMembership(cid){openLeaveCommunityConfirm(cid,false);}
async function leaveCommunityMembershipNow(cid){
  try{
    await post(`/api/communities/${cid}/leave`);
    await refreshBoot();
  exitCommunityMode('communities','غادرت المجتمع، رجعناك للعالمي ');
 }catch(e){toast(e.message);}
}
/* «كل الأعضاء» in My Chats opens a full members page (approved
   preview): back / «الأعضاء» / search head, green «دعوة الأعضاء» bar
   inside a community, then leaders, curators, and forum members from
   newest joined to oldest — no featured section on this page. Each
   row: avatar, name + level pill, note (leaders/curators) or join
   date (members), and a blue «+ متابعة» button that becomes a green
   check once followed. */
/* Members / online / chatting-now / viewing-now sheets: lazy chunk. */
let __membersChunkPromise=null;
function loadMembersChunk(){
  if(window.__membersChunk)return Promise.resolve(window.__membersChunk);
  if(!__membersChunkPromise)__membersChunkPromise=loadLazyChunk('/chunk/members.js?v=1','__membersChunk',{retry:()=>loadMembersChunk()})
    .catch(e=>{__membersChunkPromise=null;throw e;});
  return __membersChunkPromise;
}
async function openAllMembers(cid=null){const c=await loadMembersChunk();return c.openAllMembers(cid);}
async function openRecentMembers(cid=null){const c=await loadMembersChunk();return c.openRecentMembers(cid);}
async function openOnlineMembers(cid){const c=await loadMembersChunk();return c.openOnlineMembers(cid);}
async function openLiveChatting(cid){const c=await loadMembersChunk();return c.openLiveChatting(cid);}
async function openOnline(cid){const c=await loadMembersChunk();return c.openOnline(cid);}
async function openChattingNow(cid){const c=await loadMembersChunk();return c.openChattingNow(cid);}
async function openViewingNow(cid){const c=await loadMembersChunk();return c.openViewingNow(cid);}
let allMembersState=null;
let amFilterTimer=null,amFilterSeq=0;
let allMembersReqSeq=0;
let chatFilter='all';
function mcSetFilter(f){chatFilter=f;renderChats();}
/* Pull down to refresh in My Chats (global + inside a community):
   only arms at the very top of the list, so ordinary scrolling is
   untouched; releasing past the threshold force-refreshes the list
   fresh from the server, keeping search text. (Inside a conversation
   the pull-up gesture at the bottom stays as it was.) */
let mcPtrCid=null,mcPtrBusy=false,mcPtrBound=false;
function mcPtrEl(){
  let el=document.getElementById('mcPtr');
  if(!el){el=document.createElement('div');el.id='mcPtr';el.className='chat-ptr mc-ptr';document.body.appendChild(el);}
  return el;
}
function mcPtrShow(pull,ready,busy){
  const el=mcPtrEl();
  const label=busy?L('جارٍ تحديث دردشاتي…','Refreshing chats…','Actualizando chats…')
    :ready?L('اترك للتحديث','Release to refresh','Suelta para actualizar')
    :L('اسحب لتحت للتحديث','Pull down to refresh','Desliza hacia abajo para actualizar');
  el.innerHTML=icon('refresh',16)+'<span>'+esc(label)+'</span>';
  el.classList.toggle('ready',!!ready&&!busy);
  el.classList.toggle('spin',!!busy);
  const shown=busy?1:Math.min(1,pull/72);
  el.style.opacity=shown;
  el.style.transform='translate(-50%,'+(busy?0:Math.round(-14+shown*14))+'px)';
}
function mcPtrHide(){
  const el=document.getElementById('mcPtr');if(!el)return;
  el.style.opacity=0;el.style.transform='translate(-50%,-14px)';
  el.classList.remove('ready','spin');
}
async function refreshMyChatsList(){
  if(mcPtrBusy)return;mcPtrBusy=true;mcPtrShow(72,true,true);
  if(navigator.vibrate)navigator.vibrate(10);
  const y=window.scrollY;
  const inp=document.getElementById('chatSearch');const q=inp?inp.value:'';
  try{
    apiCacheClear();myChatsCache=null;
    if(mcPtrCid)await openCommunityDMs(mcPtrCid);else await renderChats(true);
    const inp2=document.getElementById('chatSearch');
    if(inp2&&q){inp2.value=q;filterChatList(q);}
    pageScrollTo(y);
    toast(L('تم تحديث دردشاتي','Chats refreshed','Chats actualizados'));
  }catch(e){toast(e.message||L('تعذّر تحديث دردشاتي','Could not refresh chats','No se pudieron actualizar los chats'));}
  finally{mcPtrBusy=false;mcPtrHide();}
}
function bindMcPullRefresh(cid){
  mcPtrCid=cid||null;
  if(mcPtrBound)return;mcPtrBound=true;
  let startX=0,anchorY=0,pull=0,tracking=false;
  const onList=()=>!!document.querySelector('.mc-head')&&!document.body.classList.contains('chat-open')
    &&!document.querySelector('#sheetWrap.open');
  document.addEventListener('touchstart',e=>{
    if(mcPtrBusy||e.touches.length!==1||!onList()){tracking=false;return;}
    if(e.target.closest&&e.target.closest('input,textarea,select')){tracking=false;return;}
    const t=e.touches[0];startX=t.clientX;anchorY=t.clientY;pull=0;tracking=true;
  },{passive:true});
  document.addEventListener('touchmove',e=>{
    if(!tracking||e.touches.length!==1)return;
    if(mcPtrBusy||!onList()){tracking=false;mcPtrHide();return;}
    const t=e.touches[0];
    /* Only arm at the very top: anywhere else a downward drag is
       ordinary scrolling back up. The anchor keeps resetting until
       the top is reached, so scrolling to the top and continuing
       down in one touch still arms it. */
    if(window.scrollY>2){anchorY=t.clientY;startX=t.clientX;pull=0;mcPtrHide();return;}
    const dy=t.clientY-anchorY,dx=t.clientX-startX;
    if(dy<=0){pull=0;mcPtrHide();return;}
    if(Math.abs(dx)>Math.abs(dy)*1.2){pull=0;mcPtrHide();return;}
    pull=dy*0.55;
    if(pull>6&&e.cancelable)e.preventDefault();
    mcPtrShow(pull,pull>=72,false);
  },{passive:false});
  const end=()=>{
    if(!tracking)return;tracking=false;
    const should=pull>=72;pull=0;
    if(should)refreshMyChatsList();else mcPtrHide();
  };
  document.addEventListener('touchend',end,{passive:true});
  document.addEventListener('touchcancel',()=>{tracking=false;pull=0;mcPtrHide();},{passive:true});
}
function filterChatList(q){
  q=String(q||'').trim().toLowerCase();
  document.querySelectorAll('[data-search]').forEach(el=>{
    el.style.display=!q||el.dataset.search.includes(q)?'':'none';});
}
let gcScope='recent',gcChip='all';
function gcSetScope(v){gcScope=v;renderChats();}
function gcSetChip(v){gcChip=v;renderChats();}
async function renderChats(fresh=false){
  if(isCommunityLocked())return openCommunityDMs(lockedCommunityId);
  mcContextCid=null;
  let d;
  if(myChatsCache&&!fresh){
    d=myChatsCache;
    refreshMyChats().then(()=>{
      const inp=document.getElementById('chatSearch');
      if(inp&&!inp.value&&tab==='chats'&&!isCommunityLocked())renderChats(true);
    }).catch(()=>{});
  }else{d=await refreshMyChats();}
  recordScreen({type:'tab',tab:'chats'});
  const myComms=((boot&&boot.myCommunities)||[]).filter(c=>c.joined&&!c.archived);
  let rooms=d.rooms||[],dms=(d.dms||[]).filter(x=>!(x.other&&x.other.isAiBot)),groups=d.privateGroups||[],live=d.live||[];
  if(gcScope==='global'){rooms=[];dms=dms.filter(x=>!x.communityId);live=[];}
  else if(gcScope!=='recent'){const cid=+gcScope;rooms=rooms.filter(r=>r.communityId===cid);dms=dms.filter(x=>x.communityId===cid);groups=[];live=live.filter(l=>l.communityId===cid);}
  const unreadCount=[...rooms,...dms,...groups].filter(x=>x.unread).length;
  if(gcChip==='unread'){rooms=rooms.filter(x=>x.unread);dms=dms.filter(x=>x.unread);groups=groups.filter(x=>x.unread);}
  else if(gcChip==='pinned'){rooms=rooms.filter(x=>x.pinned);dms=dms.filter(x=>x.pinned);groups=groups.filter(x=>x.pinned);}
  else if(gcChip==='live'){const liveRooms=new Set(live.map(l=>l.roomId).filter(Boolean));rooms=rooms.filter(r=>liveRooms.has(r.id)||r.active);dms=[];groups=[];}
  const scopeBtn=(v,ic,nm)=>`<button class="gc-scope ${String(gcScope)===String(v)?'on':''}" onclick="gcSetScope('${v}')"><span class="ic">${ic}</span><span class="nm">${esc(nm)}</span></button>`;
  const chip=(v,l)=>`<button class="gc-chip ${gcChip===v?'on':''}" onclick="gcSetChip('${v}')">${l}</button>`;
  const liveCardGc=l=>`<button class="gc-live-card" onclick="${(l.type==='screen'||l.type==='voice')&&l.roomId?`openRoom(${l.roomId},${l.communityId})`:`openLive(${l.id})`}">
    <span class="gc-live-thumb"><span class="live-pill"><i></i>Live</span>${l.host?avatar(l.host,54,'',{frame:true,noDot:true}):icon('film',34)}</span>
    <span class="ttl" style="display:block">${esc(l.title||'Live')}</span>
    <span class="act">${(l.participants||[]).slice(0,3).map(p=>avatar(p.user||p,24,'',{noDot:true,noFrame:true})).join('')}<span>${(l.participants||[]).length} ${L('نشط الآن','active now','activos ahora')}</span></span></button>`;
  view.innerHTML=`
  <div class="gc-top">
    <button type="button" aria-label="${L('بروفايلي','My profile','Mi perfil')}" onclick="openGlobalProfile(me.id)" style="background:none;border:0;padding:0;cursor:pointer;flex:none">${avatar(myGlobalUser(),40,'',{frame:true})}</button>
    <div class="gc-search"><span class="gc-search-ic">${icon('search',20)}</span><input id="chatSearch" type="search" placeholder="${L('بحث','Search','Buscar')}" oninput="filterChatList(this.value)" autocomplete="off">${languageSwitcherHtml()}</div>
    <button class="gc-bell search-plain-btn" aria-label="${L('التنبيهات','Notifications')}" onclick="openNotifications()">${plainIcon('bell',26)}</button>
  </div>
  <div class="gc-strip">
    ${scopeBtn('recent',icon('refresh',27),L('الأخيرة','Recent','Recientes'))}
    ${scopeBtn('global',icon('globe',27),L('العالمي','Global','Global','Global','Все'))}
    ${myComms.map(c=>scopeBtn(c.id,commIcon(c,58),c.name)).join('')}
  </div>
  <div class="gc-chips">
    ${chip('all',L('الكل','All','Todo'))}
    ${chip('unread',L('غير المقروءة','Unread','No leídos')+(unreadCount?' · '+unreadCount:''))}
    ${chip('live',L('مباشر','Live','En vivo','Ao vivo','Эфир')+' · '+(d.live||[]).length)}
    ${chip('pinned',L('المثبّتة','Pinned','Fijados'))}
  </div>
  ${live.length&&gcChip!=='unread'&&gcChip!=='pinned'?`<div class="gc-sec"><h2>${L('مباشر الآن','Live now','En vivo ahora','Ao vivo agora','Сейчас в эфире')}</h2><button class="seeall" onclick="gcSetChip('live')">${L('عرض الكل','See All','Ver todo')}</button></div>
  <div class="gc-live-row">${live.map(liveCardGc).join('')}</div>`:''}
  <div class="gc-sec"><h2>${L('المحادثات','Conversations','Conversaciones')}</h2>
    <button class="mc-create" onclick="openCreateRoomPicker()">+ ${L('إنشاء','Create')}</button></div>
  ${aiBotCardHtml(null)}
  <div>${mcListHtml(rooms,dms,null,true,groups)}</div>
  <div style="height:90px"></div>`;
  bindMcPullRefresh(null);
}
async function openCreateRoomPicker(){
  if(isCommunityLocked())return openCreatePicker(lockedCommunityId);
  openCreatePicker(null);
}
function openCreatePicker(cid){
  openSheet(`<h3>${L('إنشاء','Create','Crear')}</h3>
   <button class="mrow" onclick="openPrivateGroupCreate()">${icon('users',22)}<span class="grow"><b>${L('دردشة خاصة','Private chat','Chat privado')}</b><br><span class="muted">${L('قروب خاص للأصدقاء والمتابعين فقط','Private group for friends and followers only','Grupo privado solo para amigos y seguidores')}</span></span>${icon('chev',18)}</button>
   <button class="mrow" onclick="openCreateRoomChoice(${cid||'null'})">${icon('chats',22)}<span class="grow"><b>${L('غرفة دردشة عامة','Public chatroom','Sala pública')}</b><br><span class="muted">${L('داخل مجتمع من مجتمعاتك','Inside one of your communities','En una de tus comunidades')}</span></span>${icon('chev',18)}</button>`);
}
async function openCreateRoomChoice(cid){
  if(cid)return openCreateRoomIn(cid);
  await refreshBoot();const mine=(boot.myCommunities&&boot.myCommunities.length?boot.myCommunities:boot.communities.filter(c=>c.joined)).filter(c=>c.joined&&!c.archived);
  if(!mine.length){toast(L('انضم لمجتمع أولًا','Join a community first'));return;}
  if(mine.length===1)return openCreateRoomIn(mine[0].id);
  openSheet(`<h3>${L('اختر المجتمع','Choose community')}</h3>
   ${mine.map(c=>`<button class="mrow" onclick="closeSheet();openCreateRoomIn(${c.id})">${commIcon(c,38)}<span class="grow"><b>${esc(commDisplayName(c))}</b></span>${icon('chev',18)}</button>`).join('')}`);
}
let pgPickState=null;
async function openPrivateGroupCreate(){
  let d;try{d=await api('/api/private-groups/candidates');}catch(e){toast(e.message);return;}
  pgPickState={mode:'create',groupId:null,users:d.users||[],selected:new Set(),name:''};
  renderPgPicker();
}
async function openPrivateGroupInvite(groupId){
  let d;try{d=await api('/api/private-groups/candidates?groupId='+groupId);}catch(e){toast(e.message);return;}
  pgPickState={mode:'invite',groupId,users:d.users||[],selected:new Set(),name:''};
  renderPgPicker();
}
function renderPgPicker(){
  const st=pgPickState;if(!st)return;
  const min=st.mode==='create'?2:1;
  openSheet(`<h3>${st.mode==='create'?L('دردشة خاصة','Private chat','Chat privado'):L('دعوة أعضاء','Invite members','Invitar miembros')}</h3>
   <p class="muted" style="line-height:1.8">${L('اختر من أصدقائك ومتابعينك فقط','Choose from your friends and followers only','Elige solo entre tus amigos y seguidores')}${st.mode==='create'?' — '+L('عضوين على الأقل','at least 2 members','al menos 2 miembros'):''}</p>
   ${st.mode==='create'?`<input id="pgName" maxlength="60" placeholder="${L('اسم القروب (اختياري)','Group name (optional)','Nombre del grupo (opcional)')}" value="${esc(st.name)}" oninput="pgPickState.name=this.value">`:''}
   <input id="pgSearch" type="search" placeholder="${L('بحث','Search','Buscar')}" oninput="filterPgPicker(this.value)" style="margin-top:8px">
   <div id="pgList" style="max-height:46vh;overflow:auto;margin-top:8px">${pgPickerRows('')}</div>
   <button class="btn primary block" id="pgSendBtn" ${st.selected.size<min?'disabled':''} onclick="submitPgPicker()">${L('إرسال دعوة','Send invitation','Enviar invitación')}${st.selected.size?' ('+st.selected.size+')':''}</button>
   <button class="btn block" style="margin-top:8px" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar')}</button>`);
}
function pgPickerRows(q){
  const st=pgPickState;if(!st)return '';
  const list=st.users.filter(u=>!q||(memberDisplayName(u)+' '+(u.username||'')).toLowerCase().includes(q.toLowerCase()));
  if(!list.length)return `<p class="muted" style="text-align:center;padding:18px;line-height:1.9">${st.users.length?L('لا نتائج','No results','Sin resultados'):L('ما عندك أصدقاء أو متابعين بعد — القروب الخاص لهم بس','No friends or followers yet — private groups are for them only','Aún no tienes amigos ni seguidores')}</p>`;
  return list.map(u=>`<button class="mrow" onclick="togglePgPick(${u.id})">${avatar(u,42)}
    <span class="grow"><b>${nameTextHtml(u)}</b>${nameBadge(u)}<br><span class="muted">${u.friend?L('صديق','Friend','Amigo'):L('متابع','Follower','Seguidor')} • ${esc(u.username||'')}</span></span>
    <span style="width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;${st.selected.has(u.id)?'background:#15803d;color:#fff;--mi-accent:#fff;--mi-accent2:#fff':'border:2px solid #cbd5e1;color:transparent'}">${icon('check',15,'#ffffff')}</span></button>`).join('');
}
function filterPgPicker(q){const el=$('#pgList');if(el)el.innerHTML=pgPickerRows(q);}
function togglePgPick(id){
  const st=pgPickState;if(!st)return;
  if(st.selected.has(id))st.selected.delete(id);else st.selected.add(id);
  const q=($('#pgSearch')||{}).value||'';
  const nameEl=$('#pgName');if(nameEl)st.name=nameEl.value;
  renderPgPicker();
  const s=$('#pgSearch');if(s&&q){s.value=q;filterPgPicker(q);}
}
async function submitPgPicker(){
  const st=pgPickState;if(!st)return;
  const btn=$('#pgSendBtn');if(btn)btn.disabled=true;
  try{
    if(st.mode==='create'){
      const d=await post('/api/private-groups',{name:st.name||'',memberIds:[...st.selected]});
      pgPickState=null;closeSheet();toast(L('انرسلت الدعوات','Invitations sent','Invitaciones enviadas'));
      await refreshMyChats().catch(()=>{});
      openPrivateGroup(d.group.id);
    }else{
      await post('/api/private-groups/'+st.groupId+'/invite',{memberIds:[...st.selected]});
      const gid=st.groupId;pgPickState=null;closeSheet();
      toast(L('انرسلت الدعوات','Invitations sent','Invitaciones enviadas'));
      openPrivateGroup(gid);
    }
  }catch(e){if(btn)btn.disabled=false;toast(e.message);}
}
const joinPromptDismissed=new Set();
function confirmJoinChat(roomId,cid){
  if(previewGate(cid))return;
  closeJoinConfirm();
  const wrap=document.createElement('div');wrap.className='join-confirm-wrap';wrap.id='joinConfirm';
  wrap.innerHTML=`<div class="join-confirm" role="dialog" aria-modal="true" aria-label="Join chat">
    <p>Do you want to send messages in this chat?</p>
    <div class="join-confirm-btns">
      <button onclick="cancelJoinChat(${roomId})">Cancel</button>
      <button onclick="joinChat(${roomId},${cid})">Yes</button>
    </div></div>`;
  document.body.appendChild(wrap);armBackGuard();
}
function closeJoinConfirm(){const w=$('#joinConfirm');if(w)w.remove();}
function cancelJoinChat(roomId){joinPromptDismissed.add(roomId);closeJoinConfirm();}
let myChatsCache=null;
async function refreshMyChats(){myChatsCache=await api('/api/my-chats');return myChatsCache;}
async function joinChat(roomId,cid){
  if(previewGate(cid))return;
  try{
    await post(`/api/rooms/${roomId}/join`,{});
    const chats=await refreshMyChats();
    if(!(chats.rooms||[]).some(r=>r.id===roomId))throw new Error('انضممت للشات لكن تعذر تحديث My Chats — حدّث الصفحة');
    if(commData&&Array.isArray(commData.rooms))commData.rooms.forEach(r=>{if(r.id===roomId)r.joined=true;});
    joinPromptDismissed.delete(roomId);closeJoinConfirm();toast(L('انضممت للشات — صار في My Chats','Joined the chat — it is now in My Chats','Te uniste al chat: ahora está en Mis chats','Você entrou no chat — agora está em Meus chats','Вы присоединились к чату — он теперь в «Мои чаты»'));
    openRoom(roomId,cid);
  }catch(e){closeJoinConfirm();toast(e.message);}
}
async function leaveChat(roomId,cid){
  if(!confirm(L('مغادرة هذا الشات؟ بيختفي من My Chats.','Leave this chat? It will disappear from My Chats.','¿Salir de este chat? Desaparecerá de Mis chats.','Sair deste chat? Ele sumirá de Meus chats.','Покинуть этот чат? Он исчезнет из «Мои чаты».')))return;
  try{await post(`/api/rooms/${roomId}/leave`,{});await refreshMyChats().catch(()=>{});if(commData&&Array.isArray(commData.rooms))commData.rooms.forEach(r=>{if(r.id===roomId){r.joined=false;r.pinned=false;}});closeSheet();toast(L('غادرت الشات','You left the chat','Saliste del chat','Você saiu do chat','Вы покинули чат'));openCommunity(cid,'chats');}
  catch(e){toast(e.message);}
}
let quoteMsg=null;
function roomLiveBarHtml(r,cid){
  const live=r.live||{};
  const active=['voice','screen','video'].map(t=>live[t]?{type:t,...live[t]}:null).filter(Boolean);
  const total=active.reduce((sum,x)=>sum+(x.participants||0),0);
  const first=active[0];
  const label=first?L('لايف الآن','Live now'):L('بث مباشر','Go Live');
  const title=first?L('جلسة لايف جارية — اضغط للدخول','Live session running — tap to join'):L('بدء لايف','Start a live');
  const screenId=live.screen?live.screen.id:0;
  if(!r.canManageRoom&&!r.canStartLive&&!first)return '';
  const btn=`<button class="go-live-pill ${first?'active':''}" title="${title}" aria-label="${title}" onclick="openRoomGoLive(${r.id},${cid},${r.joined?1:0},${r.canModerate?1:0},'${r.readOnly||''}',${first?first.id:0},${screenId},'${first?first.type:''}',${(r.canManageRoom||r.canStartLive)?1:0})">${icon('broadcast',17)}<span>${label}</span>${first?`<span class="room-live-count">${total}</span>`:''}</button>`;
  return `<div class="room-live-actions">${btn}</div>`;
}
/* Announcements bar (video spec): thin orange strip, megaphone, 1/2
   counter, long text marquees sideways, tap cycles to the next one. */
const roomAnnIdx={};
function roomAnnouncements(r){
  if(r&&Array.isArray(r.announcements))
    return r.announcements.map(a=>({text:String((a&&a.text)||'').trim(),authorName:String((a&&a.authorName)||'').trim()})).filter(a=>a.text);
  return String((r&&r.announcement)||'').split(/\r?\n/).map(t=>({text:t.trim(),authorName:''})).filter(a=>a.text);
}
function roomAnnBarHtml(r,cid){
  const list=roomAnnouncements(r);
  if(!list.length)return '';
  const idx=((roomAnnIdx[r.id]||0)%list.length+list.length)%list.length;
  const a=list[idx];
  const label=(a.authorName?esc(a.authorName)+': ':'')+esc(a.text);
  const mega='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 14-6v14L3 13Z"/><path d="M7 13.5V18a2 2 0 0 0 4 0v-3.2M20 9a4 4 0 0 1 0 6"/></svg>';
  return `<button type="button" class="room-ann-bar" onclick="cycleRoomAnn(${r.id},${cid})" aria-label="${L('إعلان الغرفة','Room announcement')}${list.length>1?' '+(idx+1)+'/'+list.length:''}"><span class="room-ann-ico">${mega}</span>${list.length>1?`<span class="room-ann-count">${idx+1}/${list.length}</span>`:''}<span class="room-ann-view"><span class="room-ann-track" dir="auto">${label}</span></span></button>`;
}
function pinnedPollBarHtml(r){
  const pp=r&&r.pinnedPoll;if(!pp||!pp.id)return '';
  return `<button type="button" class="pinned-poll-bar" onclick="jumpToPinnedPoll(${pp.id})" aria-label="${L('تصويت مثبّت','Pinned poll','Encuesta fijada','Enquete fixada','Закреплённый опрос')}"><span class="pinned-poll-ico">${icon('chart',14)}</span><span class="pinned-poll-label">${L('تصويت :','Poll:','Encuesta:','Enquete:','Опрос:')}</span><span class="pinned-poll-title" dir="auto">${esc(pp.question||'')}</span></button>`;
}
async function togglePinPoll(mId){
  try{
    const d=await post('/api/messages/'+mId+'/pin',{});
    const st=chatState;
    if(st&&st.room){st.room.pinnedMessageId=d.pinnedMessageId;st.room.pinnedPoll=d.pinnedPoll;setRoomBars(st.room,st.cid);}
    toast(d.pinned?L('تثبّت التصويت أعلى الشات','Poll pinned to top of chat','Encuesta fijada arriba'):L('انشال تثبيت التصويت','Poll unpinned','Encuesta desfijada'));
  }catch(e){toast(e.message);}
}
function jumpToPinnedPoll(mId){
  const el=document.getElementById('msg-'+mId);
  if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('msg-flash');setTimeout(()=>el.classList.remove('msg-flash'),1600);}
  else toast(L('رسالة التصويت أقدم من المعروض — مرّر فوق للوصول لها','The poll message is older than shown — scroll up to reach it','El mensaje es más antiguo — desplázate arriba'));
}
function cycleRoomAnn(roomId,cid){
  const st=chatState,r=st&&st.target==='room'?st.room:null;
  const list=r?roomAnnouncements(r):[];
  if(list.length>1){roomAnnIdx[roomId]=((roomAnnIdx[roomId]||0)+1)%list.length;setRoomBars(r,cid);}
  else openRoomInfo(roomId,cid);
}
/* Polls re-render the header bars every 2.5s; skip unchanged HTML so the
   marquee (and the live pill) never restart mid-animation. */
/* While a screening/voice session is active in this room, hide the
   «Live now» pill and the pinned announcement so the session panel
   sits in their place; they return when the session ends. */
function syncLiveHeadBars(r){
  const head=document.querySelector('.chat-screen>.chat-head-wrap');if(!head)return;
  const room=r||(chatState&&chatState.target==='room'?chatState.room:null);
  const live=room&&room.live;
  head.classList.toggle('live-session-on',!!(live&&(live.screen||live.voice)));
  syncChatHeadSpace();
}
function setRoomBars(r,cid){
  syncLiveHeadBars(r);
  if(typeof scrRoomPanel==='function')scrRoomPanel(r,cid);
  if(typeof voiceRoomPanel==='function')voiceRoomPanel(r,cid);
  const bar=$('#roomLiveBar');
  if(bar){const html=roomLiveBarHtml(r,cid);if(bar._sig!==html){bar._sig=html;bar.innerHTML=html;}}
  const adBar=$('#roomFakeAdBar');
  if(adBar){const html=fakeAdChatBarHtml(r);if(adBar._sig!==html){adBar._sig=html;adBar.innerHTML=html;syncChatHeadSpace();}}
  const ann=$('#roomAnnBar');
  if(ann){const html=pinnedPollBarHtml(r)+roomAnnBarHtml(r,cid);if(ann._sig!==html){ann._sig=html;ann.innerHTML=html;measureRoomAnn();}}
}
function measureRoomAnn(){
  requestAnimationFrame(()=>{
    const view=document.querySelector('.room-ann-view'),track=document.querySelector('.room-ann-track');
    if(!view||!track)return;
    const over=track.scrollWidth-view.clientWidth;
    if(over>8){
      const rtl=document.documentElement.dir!=='ltr';
      track.style.setProperty('--ann-shift',(rtl?over+16:-(over+16))+'px');
      track.style.setProperty('--ann-dur',Math.max(5,(over+16)/38+2.5)+'s');
      track.classList.add('scroll');
    }
  });
}
function openHostDonate(roomId,cid){
  const st=chatState;
  const room=st&&st.target==='room'&&st.id===roomId?st.room:null;
  if(!room||!room.hostId){toast(L('الهوست غير متاح الآن','The host is not available right now'));return;}
  if(room.hostId===me.id){openHostReceivedDonations(roomId,cid);return;}
  if(!room.joined){confirmJoinChat(roomId,cid);return;}
  const host=room.host||{};
  donateProfileCache[room.hostId]={id:room.hostId,name:memberDisplayName(host)||L('الهوست','Host'),
    username:host.username||'',avatar:host.avatar||'',color:host.color,accent:host.accent,
    frame:host.frame,plus:!!host.plus,plusLogoVisible:host.plusLogoVisible!==false,online:!!host.online};
  openDonate(room.hostId,cid,null,{hostRoomId:roomId});
}
let hostReceivedDonationsReq=0;
function hostDonationDate(ts){
  try{return new Intl.DateTimeFormat(lang==='ar'?'ar-SA':lang==='es'?'es-ES':lang==='pt'?'pt-BR':lang==='ru'?'ru-RU':'en-US',
    {day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}).format(new Date(ts));}
  catch(e){return '';}
}
function renderHostReceivedDonations(stateHtml){
  openSheet(`<div class="host-donations-handle"></div>
    <div class="host-donations-head"><img decoding="async" src="${RIYAL_COIN}" alt="">
      <div><h3>${L('تبرعات هذا الشات','Donations in this chat','Donaciones de este chat')}</h3>
      <p>${L('التبرعات اللي جتك في هذا الشات بس، الأحدث أولًا','Only donations you received in this chat, newest first','Solo las donaciones que recibiste en este chat, de la más reciente a la más antigua')}</p></div>
      <button type="button" class="host-donations-close" aria-label="${L('إغلاق','Close','Cerrar')}" onclick="closeSheet()">${icon('x',18)}</button>
    </div>${stateHtml}`,'host-donations-sheet');
}
async function openHostReceivedDonations(roomId,cid){
  const req=++hostReceivedDonationsReq;
  renderHostReceivedDonations(`<div class="host-donations-empty">${L('جارٍ تحميل التبرعات…','Loading donations…','Cargando donaciones…')}</div>`);
  try{
    const d=await api('/api/wallet/received-donations?roomId='+roomId+'&communityId='+cid);
    if(req!==hostReceivedDonationsReq)return;
    const donations=Array.isArray(d.donations)?d.donations:[];
    const num=n=>Number(n||0).toLocaleString(lang==='ar'?'ar-SA':lang==='es'?'es-ES':lang==='pt'?'pt-BR':lang==='ru'?'ru-RU':'en-US');
    const rows=donations.map(x=>{
      const donor=x.donor||{name:L('عضو','Member','Miembro')};
      const meta=[donor.username?'@'+donor.username:'',x.communityName||'',hostDonationDate(x.createdAt)].filter(Boolean).join(' • ');
      return `<div class="host-donation-row">${avatar(donor,44,'',{noDot:true})}
        <div class="host-donation-main"><div class="host-donation-name" dir="auto">${esc(memberDisplayName(donor)||L('عضو','Member','Miembro'))}</div>
        ${meta?`<div class="host-donation-meta" dir="auto">${esc(meta)}</div>`:''}
        ${x.message?`<div class="host-donation-message" dir="auto">“${esc(x.message)}”</div>`:''}</div>
        <div class="host-donation-amount"><img decoding="async" src="${RIYAL_COIN}" alt="">+${num(x.amount)}</div></div>`;
    }).join('');
    renderHostReceivedDonations(`
      <div class="host-donations-summary">
        <div class="host-donations-total"><img decoding="async" src="${RIYAL_COIN}" alt="">${num(d.totalReceived)}</div>
        <small>${L('مجموع اللي وصلك من هذا الشات','Total received from this chat','Total recibido de este chat')}</small>
        <div class="host-donations-stats">
          <div class="host-donations-stat"><b>${num(d.donationCount)}</b><span>${L('تبرع','Donations','Donaciones')}</span></div>
          <div class="host-donations-stat"><b>${num(d.donorCount)}</b><span>${L('متبرع','Donors','Donantes')}</span></div>
        </div>
      </div>
      ${rows||`<div class="host-donations-empty"><img decoding="async" src="${RIYAL_COIN}" alt=""><div>${L('لسا ما جاك أي تبرع في هذا الشات','No donations in this chat yet','Aún no hay donaciones en este chat')}</div></div>`}
      <div class="host-donations-note">${L('المبلغ الظاهر هو اللي وصلك فعليًا بعد حصة المجتمع إن وجدت.','Amounts shown are what actually reached you after any community share.','Los importes son lo que recibiste después de la parte de la comunidad, si la hubo.')}</div>`);
  }catch(e){
    if(req!==hostReceivedDonationsReq)return;
    renderHostReceivedDonations(`<div class="host-donations-empty"><div>${esc(e.message||L('تعذر تحميل التبرعات','Could not load donations','No se pudieron cargar las donaciones'))}</div>
      <button type="button" class="host-donations-retry" onclick="openHostReceivedDonations(${roomId},${cid})">${L('إعادة المحاولة','Retry','Reintentar')}</button></div>`);
  }
}
const hostDonationFxSeen=new Set();
function showHostDonationFx(m){
  if(!m||m.type!=='donation'||hostDonationFxSeen.has(m.id))return;
  hostDonationFxSeen.add(m.id);
  const amount=(m.donation&&m.donation.amount)||0;
  if(curRoomFx&&(curRoomFx.fullScreenEffects==='off'||(curRoomFx.fullScreenEffects==='featured'&&amount<500&&amount!==67)))return;
  document.querySelectorAll('.host-donate-banner,.host-donate-rain').forEach(el=>el.remove());
  const banner=document.createElement('div');banner.className='host-donate-banner';
  banner.innerHTML=avatar(m.author,34)+'<span dir="auto">'+esc(m.body)+'</span>'+icon('coins',26);
  document.body.appendChild(banner);
  requestAnimationFrame(()=>banner.classList.add('on'));
  const rain=document.createElement('div');rain.className='host-donate-rain';rain.setAttribute('aria-hidden','true');
  let bits='';
  for(let i=0;i<26;i++){
    const left=Math.random()*100,delay=(Math.random()*.9).toFixed(2),dur=(1.6+Math.random()*1.4).toFixed(2);
    if(i%3===2)bits+='<i style="left:'+left+'%;animation-delay:'+delay+'s;animation-duration:'+dur+'s"></i>';
    else{const size=22+Math.round(Math.random()*20);
      bits+='<img decoding="async" src="'+RIYAL_COIN+'" alt="" style="left:'+left+'%;width:'+size+'px;height:'+size+'px;animation-delay:'+delay+'s;animation-duration:'+dur+'s">';}
  }
  rain.innerHTML=bits;document.body.appendChild(rain);
  if(navigator.vibrate)navigator.vibrate(30);
  setTimeout(()=>{banner.classList.remove('on');setTimeout(()=>banner.remove(),500);},3400);
  setTimeout(()=>rain.remove(),4200);
}
function openRoomGoLive(roomId,cid,joined,canModerate,readOnly,activeId,screenId,activeType,canManage){
  if(!joined){confirmJoinChat(roomId,cid);return;}
  if(!activeId&&!screenId&&!canManage){toast(L('تشغيل اللايف في الشات للهوست ومساعديه بس','Only the chat host and co-hosts can start a live here'));return;}
  if(readOnly==='archived'){toast(L('هذه الغرفة مؤرشفة','This room is archived'));return;}
  if(readOnly==='admin'&&!canModerate){toast(L('غرفة الإعلانات الإدارية للقراءة فقط — اللايف فيها للقائد والمنسقين','Admin announcements are read-only — live is for leaders and curators'));return;}
  if(screenId&&scrLiveCache&&scrLiveCache.id===screenId){scrLiveMenu();return;}
  if(activeId&&activeType==='voice'){voiceLiveMenu(activeId,roomId,cid);return;}
  if(activeId&&activeId!==screenId){openLive(activeId);return;}
  if(screenId){api('/api/live/'+screenId).then(d=>{scrLiveCache=d.live;if(d.live)scrLiveCache._clockOffset=(d.live.serverNow||Date.now())-Date.now();scrLiveMenu();}).catch(e=>toast(e.message));return;}
  openStartLiveSheet({cid,roomId});
}
/* ===== Chat engine + image/voice editors: lazy chunk =====
   Loads on first room/DM/group open. chatState lives here so every
   guard outside the chunk can read it before the chunk loads; the
   no-op stubs below are replaced by the chunk's real functions. */
let chatState=null;
let __chatChunkPromise=null;
function loadChatChunk(){
  if(window.__chatChunk)return Promise.resolve(window.__chatChunk);
  if(!__chatChunkPromise)__chatChunkPromise=loadLazyChunk('/chunk/chat.js?v=1','__chatChunk',{retry:()=>loadChatChunk()})
    .catch(e=>{__chatChunkPromise=null;throw e;});
  return __chatChunkPromise;
}
function chatPresenceQuery(){return '&chatClient='+encodeURIComponent(heartbeatSession);}
function clearChatPresence(){}
function chatScrollEl(){return document.querySelector('.chat-scroll');}
function syncChatHeadSpace(){}
function chatScrollBottom(){}
function safeMsgRow(){return '';}
function chatRenderAll(){}
function reopenChat(){}
function refreshChat(){}
function chatUpdatePill(){}
function chatSetTyping(){}
function cleanupChat(){}
function chatInitState(){return null;}
function chatApplyPage(){}
function chatAppendMessages(){}
async function pollChat(){}
function chatJumpLatest(){}
async function sendChatPayload(){throw new Error('chat loading');}
function retryPending(){}
function discardPending(){}
function clearQuote(){}
function renderQuoteBar(){}
function chatComposerGrow(){}
function mentionNickname(){return '';}
function openRuckusLink(){}
function linkPreviewHtml(){return '';}
function msgTextHtml(m){return esc((m&&m.body)||'');}
function bindChatComposer(){}
function openImageEditor(){}
function attachComposerImage(){}
function sendChatImages(){}
function attachComposerVideo(){}
function sendChatImage(){}
function sendStickerFromPanel(){}
function openPendingMessageMenu(){}
function openMessageMenu(){}
function msgReactionsHtml(){return '';}
function patchMsgReactions(){}
function kickFromRoom(){}
function openRoomKickList(){}
function recordVoice(){}

/* ===== Support room session UI (same public «الدعم الفني» chat) ===== */
function supportSig(sup){
  if(!sup)return '';
  const mine=sup.mySession;
  return [sup.isStaff?'staff':'member',mine?mine.id+':'+mine.status+':'+(mine.ticketCode||''):'none',
    sup.isStaff?(sup.openHuman||[]).map(x=>x.id).join(','):''].join('|');
}
function supportDockHtml(r,cid){
  const sup=r&&r.support;
  if(!sup)return composerHtml('room',r.id,cid);
  const mine=sup.mySession;
  const canCompose=r.canPost!==false&&(!!mine||sup.isStaff);
  let panel='';
  if(!mine&&!sup.isStaff){
    panel=`<div class="support-panel">
      <h3>${L('تحتاج مساعدة؟','Need help?','¿Necesitas ayuda?')}</h3>
      <p>${L('فعّل بوت الدعم واشرح مشكلتك، ويرد عليك هنا مباشرة. إذا ما انحلت، تقدر تطلب دعمًا حقيقيًا من نفس الجلسة.',
        'Start the support bot, explain your issue, and it replies here. If it is not solved, request a human from the same session.',
        'Activa el bot de soporte, explica tu problema y te responderá aquí. Si no se resuelve, pide ayuda humana desde la misma sesión.')}</p>
      <button type="button" class="support-start-btn" onclick="supportAction('start',0,this)">${icon('support',21)}${L('بدء الدعم','Start support','Iniciar soporte')}</button>
    </div>`;
  }else{
    const human=mine&&mine.status==='human';
    const status=mine
      ?(human?L('طلب دعم حقيقي مفتوح','Human support request open','Solicitud de ayuda humana abierta')
          +(mine.ticketCode?' • '+esc(mine.ticketCode):'')
        :L('جلسة دعم نشطة — البوت يرد عليك','Support session active — the bot is replying','Sesión activa: el bot te responde'))
      :L('فريق الدعم','Support team','Equipo de soporte')
        +(sup.humanCount?' • '+sup.humanCount+' '+L('طلب حقيقي مفتوح','open human requests','solicitudes abiertas')
          :' • '+L('ما فيه طلبات حقيقية مفتوحة','no open human requests','sin solicitudes abiertas'));
    let actions='';
    if(mine){
      actions=`<div class="support-actions${human?' one':''}">
        <button type="button" class="support-action resolve" onclick="supportAction('resolve',0,this)">${icon('check',19)}${L('تم الحل — إنهاء الجلسة','Solved — end session','Resuelto: terminar')}</button>
        ${human?'':`<button type="button" class="support-action human" onclick="openSupportEscalateSheet()">${icon('users',19)}${L('أحتاج دعمًا حقيقيًا','I need a human','Necesito ayuda humana')}</button>`}
      </div>`;
    }
    let staffList='';
    if(sup.isStaff&&(sup.openHuman||[]).length){
      staffList='<div class="support-staff-list">'+sup.openHuman.map(x=>
        `<div class="support-staff-row"><b dir="auto">${esc(x.userName||L('عضو','Member','Miembro'))}</b>
          <small>${esc(x.ticketCode||'')}</small>
          <button type="button" onclick="supportAction('resolve',${x.id},this)">${L('إنهاء','Close','Cerrar')}</button></div>`).join('')+'</div>';
    }
    const staffStart=sup.isStaff&&!mine
      ?`<button type="button" class="support-start-mini" onclick="supportAction('start',0,this)">${L('بدء جلسة دعم لي','Start my support session','Iniciar mi sesión')}</button>`:'';
    panel=`<div class="support-strip"><div class="support-status${human?' human':''}">${icon(human?'users':'support',17)}<span>${status}</span></div>${actions}${staffList}${staffStart}</div>`;
  }
  return `<div class="support-dock" id="roomSupportDock">${panel}${canCompose?composerHtml('room',r.id,cid):''}</div>`;
}
function refreshSupportDock(st){
  const dock=$('#roomSupportDock');
  if(!dock||!st||st.target!=='room'||!st.room||!st.room.support)return;
  const input=$('#mbody'),draft=input?input.value:'',hadFocus=!!input&&document.activeElement===input;
  dock.outerHTML=supportDockHtml(st.room,st.cid);
  const next=$('#mbody');
  if(next){
    bindChatComposer(st);
    if(draft){next.value=draft;chatComposerGrow(next);}
    if(hadFocus)next.focus();
  }
}
async function supportAction(action,sessionId=0,btn=null,extra=null){
  const st=chatState;
  if(!st||st.target!=='room')return;
  if(btn)btn.disabled=true;
  try{
    const d=await post('/api/rooms/'+st.id+'/support-'+action,{...(sessionId?{sessionId}:{}),...(extra||{})});
    if(chatState!==st)return;
    if(d.room)st.room=d.room;
    else if(d.support&&st.room)st.room.support=d.support;
    refreshSupportDock(st);
    if(action==='start'){
      toast(L('تفعّل بوت الدعم — اكتب مشكلتك','Support bot is on — write your issue','Bot activado: escribe tu problema'));
      const input=$('#mbody');if(input)input.focus();
    }else if(action==='escalate'){
      toast(L('تم إنشاء طلب دعم حقيقي','Human support request created','Solicitud creada')
        +(d.ticket&&d.ticket.code?' • '+d.ticket.code:''));
    }else toast(L('تم إنهاء جلسة الدعم','Support session ended','Sesión terminada'));
    pollChat().catch(()=>{});
    return true;
  }catch(e){
    if(btn)btn.disabled=false;
    toast(e.message||L('تعذر تنفيذ طلب الدعم','Could not complete the support action','No se pudo completar'));
    return false;
  }
}
/* Owner 2026-12-25: before a real human request is created, the member
   writes their problem briefly; support staff see that summary first
   in the center-screen alert and the support desk. */
function openSupportEscalateSheet(){
  openSheet(`<div style="padding:6px 2px;color:#111827">
    <div style="width:64px;height:64px;margin:4px auto 10px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#16a34a);display:flex;align-items:center;justify-content:center">${icon('headphones',34,'#ffffff')}</div>
    <h3 style="margin:0 0 6px;text-align:center">${L('طلب دعم فني حقيقي','Real human support','Soporte humano real')}</h3>
    <p class="muted" style="margin:0 0 14px;text-align:center;font-size:13px;line-height:1.8">${L('اكتب مشكلتك باختصار، وبتوصل لفريق الدعم مع ملخص محادثتك مع البوت.','Write your problem briefly; it goes to the support team with your bot conversation summary.','Escribe tu problema brevemente; llegará al equipo con el resumen del bot.')}</p>
    <label for="supportSummary" style="display:block;font-weight:900;margin-bottom:8px">${L('مشكلتك باختصار','Your problem in brief','Tu problema en breve')}</label>
    <textarea id="supportSummary" rows="3" maxlength="200" dir="auto"
      oninput="document.getElementById('supportSummaryCount').textContent=this.value.length+'/200'"
      placeholder="${L('مثال: ما أقدر أغيّر صورة بروفايلي','Example: I cannot change my profile photo','Ejemplo: no puedo cambiar mi foto')}"
      style="width:100%;border:2px solid #ddd6fe;border-radius:8px;padding:12px;font-family:inherit;font-size:15px;box-sizing:border-box;resize:none"></textarea>
    <div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0 14px">
      <span class="muted" style="font-size:12px">${L('جملة أو جملتين تكفي','One or two sentences is enough','Una o dos frases bastan')}</span>
      <span class="muted" id="supportSummaryCount" style="font-size:12px" dir="ltr">0/200</span>
    </div>
    <button type="button" onclick="submitSupportEscalate(this)" style="width:100%;border:0;background:#16a34a;color:#fff;border-radius:8px;padding:14px;font-size:16px;font-weight:900;font-family:inherit">${L('إرسال طلب الدعم','Send support request','Enviar solicitud')}</button>
    <button type="button" onclick="closeSheet()" style="width:100%;border:1px solid #e5e7eb;background:#fff;color:#374151;border-radius:8px;padding:11px;font-weight:800;font-family:inherit;margin-top:8px">${L('إلغاء','Cancel','Cancelar')}</button>
  </div>`);
  setTimeout(()=>{const el=document.getElementById('supportSummary');if(el)el.focus();},80);
}
async function submitSupportEscalate(btn){
  const el=document.getElementById('supportSummary');
  const summary=el?el.value.trim():'';
  if(summary.length<3){
    toast(L('اكتب مشكلتك باختصار أولًا','Write your problem briefly first','Escribe tu problema primero'));
    if(el)el.focus();
    return;
  }
  const ok=await supportAction('escalate',0,btn,{summary});
  if(ok)closeSheet();
}

async function openRoom(roomId,cid,highlightId=null){
  await loadChatChunk();
  if(cid&&previewGate(cid))return;
  if(typeof scrLiveCache!=='undefined'&&scrLiveCache&&scrLiveCache.roomId===roomId&&scrDockLiveId===scrLiveCache.id)scrDockWantRoom=true;
  clearTimers();quoteMsg=null;
  const st=chatInitState('room',roomId,cid);
  const q=highlightId?'?around='+highlightId+'&limit=80&read=0':'?limit=80';
  let d;try{d=await api('/api/rooms/'+roomId+q+chatPresenceQuery());}
  catch(e){if(chatState===st)cleanupChat();toast(e.message||L('تعذر فتح الغرفة','Could not open the room','No se pudo abrir la sala','Não foi possível abrir a sala','Не удалось открыть комнату'));return;}
  const r=d.room,c=d.community;
  if(chatState!==st)return;
  if(!validateCommunityAccess(c)){clearTimers();if(!isCommunityLocked())openCommunityInfo(c.id);return;}
  curComm=c;syncGlobalNav();curRoomFx={roomId,fullScreenEffects:r.fullScreenEffects||'all',propsEnabled:r.propsEnabled!==false};
  st.mentionMembers=d.mentionMembers||[];
  recordCommunityScreen({type:'room',cid:c.id,roomId});
  st.room=r;chatApplyPage(st,d,'initial');
  view.innerHTML=`<div class="chat-screen">${chatBgLayerHtml(r.background,c)}
  <div class="chat-head-wrap${r.live&&(r.live.screen||r.live.voice)?' live-session-on':''}">
    <div class="chat-head">
      <button class="chat-head-btn" onclick="navBack()" title="${L('خروج','Exit')}" aria-label="${L('خروج','Exit')}">${icon('x',26)}<span class="badge-n" id="roomUnreadBadge" style="display:${r.unread&&highlightId?'':'none'}">${r.unread>99?'99+':(r.unread||'')}</span></button>
      <div class="chat-head-main" onclick="openRoomInfo(${roomId},${cid})"><div class="chat-head-title">${esc(r.name)}</div></div>
      <button class="chat-head-btn" onclick="openRoomSearch(${roomId},${cid})" title="${L('بحث في الشات','Search in chat')}" aria-label="${L('بحث في الشات','Search in chat')}">${icon('search',24)}</button>
      ${r.joined&&r.canPost!==false&&(r.hostId===me.id||(r.propsEnabled!==false&&(!r.host||r.host.donationCoinVisible!==false)))?`<button class="chat-head-coin" title="${r.hostId===me.id?L('التبرعات اللي وصلتك','Donations you received','Donaciones recibidas'):L('تبرع','Donate','Donar')}" aria-label="${r.hostId===me.id?L('التبرعات اللي وصلتك','Donations you received','Donaciones recibidas'):L('تبرع','Donate','Donar')}" onclick="openHostDonate(${roomId},${cid})"><img decoding="async" src="${RIYAL_COIN}" alt=""></button>`:''}
      <button class="chat-head-btn" onclick="openRoomInfo(${roomId},${cid})" title="${L('إعدادات الشات','Chat settings')}" aria-label="${L('إعدادات الشات','Chat settings')}">${icon('settings',24)}</button>
    </div>
    <div id="roomFakeAdBar">${fakeAdChatBarHtml(r)}</div>
    <div id="roomLiveBar">${roomLiveBarHtml(r,cid)}</div><div id="roomAnnBar">${pinnedPollBarHtml(r)+roomAnnBarHtml(r,cid)}</div><div id="roomScreenBar"></div><div id="roomVoiceBar"></div>
  </div>
  <div class="chat-scroll"><div id="loadOlderWrap"></div>
  <div class="msgs" id="msgs"></div></div>
  <div class="typing-bar" id="typingBar"></div>
  <button class="new-msg-pill" id="newMsgPill" onclick="chatJumpLatest()"></button>
  ${r.blocked?`<div class="join-chat-bar"><div style="font-weight:900">${L('هذا القروب محجوب لمخالفته','This group is blocked for violations')}</div><div class="muted" style="margin-top:8px">${L('ما أحد يقدر يرسل فيه لين ينفك الحجب','No one can post here until it is unblocked')}</div></div>`
    :!r.joined&&r.readOnly!=='archived'?(r.kickBanned?`<div class="join-chat-bar"><div style="font-weight:900">${L('انطردت من هذه الغرفة طردًا مؤبدًا','You were permanently kicked from this room')}</div>
    <div class="muted" style="margin-top:8px">${L('ما تقدر ترجع إلا بدعوة من الهوست أو مساعده','You can only return with an invite from the host or a co-host')}</div></div>`
    :`<div class="join-chat-bar"><button class="join-chat-btn" onclick="confirmJoinChat(${roomId},${cid})">Join Chat</button>
    <div class="muted" style="margin-top:8px">${r.readOnly==='admin'?L('غرفة الإعلانات للقراءة فقط لغير القائد والمنسقين','The announcements room is read-only for non-leaders and non-curators'):L('انضم للشات عشان ترسل رسائل، وبيظهر في دردشاتي','Join the chat to send messages, and it will show in My Chats','Únete al chat para enviar mensajes y aparecerá en Mis chats','Entre no chat para enviar mensagens e ele aparecerá em Meus chats','Вступите в чат, чтобы писать, и он появится в «Мои чаты»')}</div></div>`)
    :r.support&&r.joined?supportDockHtml(r,cid)
    :r.canPost===false?`<div class="card muted" style="text-align:center;margin:10px">${r.readOnly==='admin'?L('غرفة الإعلانات الإدارية للقراءة فقط — النشر فيها للقائد والمنسقين','Admin announcements are read-only — only leaders and curators can post'):r.readOnly==='archived'?L('هذه الغرفة مؤرشفة','This room is archived'):r.readOnly==='view-only'?L('هذه الغرفة للعرض فقط — الإرسال للهوست والمساعدين والقائد والمنسقين','This room is view only — only the host, co-hosts, leader, and curators can send'):r.readOnly==='muted'?L('أنت مكتوم في هذه الغرفة','You are muted in this room'):L('ما تقدر ترسل هنا حاليًا','You cannot send here right now')}</div>`:composerHtml('room',roomId,cid)}</div>`;
  syncChatHeadSpace();measureRoomAnn();
  chatRenderAll(st);
  if(d.typing)chatSetTyping(st,d.typing);
  bindChatComposer(st);
  const transferForMe=!!(r.hostTransferRequest&&r.hostTransferRequest.userId===me.id);
  if(!transferForMe&&!r.blocked&&!r.joined&&!r.kickBanned&&r.readOnly!=='archived'&&!joinPromptDismissed.has(roomId))confirmJoinChat(roomId,cid);
  maybeHostTransferPrompt(st);
  if(r.live&&r.live.screen)scrRoomPanel(r,cid,true);
  if(r.live&&r.live.voice)voiceRoomPanel(r,cid,true);
  if(highlightId){
    const el=document.getElementById('msg-'+highlightId);
    if(el){el.classList.add('hl');st.atBottom=false;
      setTimeout(()=>el.scrollIntoView({block:'center'}),30);}
    chatUpdatePill(st);
  }else{
    st.atBottom=true;chatScrollBottom(false);
    requestAnimationFrame(()=>{if(chatState===st&&st.atBottom)chatScrollBottom(false);});
    setTimeout(()=>{if(chatState===st&&st.atBottom)chatScrollBottom(false);},160);
  }
  st.pollHandle=every(2500,()=>pollChat());
}
/* Voice disc player: play/pause disc with progress ring + waveform.
   Only one voice plays at a time; progress fills ring and bars and the
   time counts up, then everything resets at the end. */
function fmtVoiceTime(s){s=Math.max(0,Math.round(+s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function voicePlayIcon(){return '<svg class="vp-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 4.5v15l13-7.5z"/></svg>';}
function voicePauseIcon(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></svg>';}
function voiceMsgHtml(m,bub){
  const pat=[10,16,12,20,14,22,11,18,9,15,21,13,17,10,19,12,16,8,14,20,11,15,9,13,17,10];
  const rot=(Math.abs(+m.id||0))%pat.length;
  const bars=pat.slice(rot).concat(pat.slice(0,rot));
  return `<div class="voice-msg" data-voice-msg data-total="${+m.duration||0}">
   <button type="button" class="voice-play" data-voice-icon aria-label="${L('تشغيل','Play')}" onclick="event.stopPropagation();toggleVoiceMsg(this)">▶</button>
   <span class="voice-dot"></span>
   <div class="voice-disc-main"><div class="voice-wave" aria-hidden="true">${bars.map(h=>`<i style="--h:${h}px"></i>`).join('')}</div></div>
   <span class="voice-time" data-voice-time>${Math.round(+m.duration||0)}s</span>
   <button type="button" class="voice-speed" onclick="event.stopPropagation();cycleVoiceSpeed(this)">1×</button>
   ${m.pending?`<span class="voice-time">Sending</span>`:''}
   <audio preload="none" src="${m.audio}" onloadedmetadata="voiceMsgMeta(this)" ontimeupdate="voiceMsgProgress(this)" onplay="voiceMsgState(this)" onpause="voiceMsgState(this)" onended="voiceMsgEnded(this)"></audio></div>
   ${m.transcript?`<div class="voice-transcript">${esc(m.transcript)}</div>`:`<button type="button" class="voice-transcribe-btn" onclick="event.stopPropagation();transcribeVoice(this,${m.id})">${L('حوّل لنص','Transcribe')}</button>`}`;
}
function cycleVoiceSpeed(btn){const a=btn.closest('[data-voice-msg]').querySelector('audio');const rates=[1,1.5,2];const i=(rates.indexOf(a.playbackRate)+1)%3;a.playbackRate=rates[i];btn.textContent=rates[i]+'×';}
async function transcribeVoice(btn,mid){btn.disabled=true;btn.textContent=L('جارٍ التحويل…','Transcribing…','Transcribiendo…');
  try{const d=await post('/api/transcribe',{messageId:mid});
    const div=document.createElement('div');div.className='voice-transcript';div.textContent=d.transcript||'—';
    btn.replaceWith(div);
  }catch(e){btn.disabled=false;btn.textContent=L('حوّل لنص','Transcribe','Transcribir');toast(e.message);}}
function toggleVoiceMsg(btn){
  const wrap=btn.closest('[data-voice-msg]');const a=wrap&&wrap.querySelector('audio');if(!a)return;
  if(a.paused){
    document.querySelectorAll('.voice-msg audio').forEach(o=>{if(o!==a&&!o.paused)o.pause();});
    const p=a.play();if(p&&p.catch)p.catch(()=>voiceMsgState(a));
  }else a.pause();
}
function voiceMsgState(a){
  const wrap=a.closest('[data-voice-msg]');if(!wrap)return;
  const ic=wrap.querySelector('[data-voice-icon]');if(ic)ic.textContent=a.paused?'▶':'❚❚';
  const btn=wrap.querySelector('.voice-disc-btn');
  if(btn)btn.setAttribute('aria-label',a.paused?L('تشغيل الرسالة الصوتية','Play voice message','Reproducir mensaje de voz'):L('إيقاف الرسالة الصوتية','Pause voice message','Pausar mensaje de voz'));
}
function voiceMsgMeta(a){
  const wrap=a.closest('[data-voice-msg]');if(!wrap||!isFinite(a.duration)||a.duration<=0)return;
  wrap.dataset.total=a.duration;
  if(a.paused&&!a.currentTime){const t=wrap.querySelector('[data-voice-time]');if(t)t.textContent=fmtVoiceTime(a.duration);}
}
function voiceMsgProgress(a){
  const wrap=a.closest('[data-voice-msg]');if(!wrap)return;
  const total=(isFinite(a.duration)&&a.duration>0)?a.duration:(+wrap.dataset.total||0);
  const frac=total>0?Math.min(1,Math.max(0,a.currentTime/total)):0;
  const ring=wrap.querySelector('.vr-prog');if(ring)ring.style.strokeDashoffset=String(132*(1-frac));
  const bars=wrap.querySelectorAll('.voice-wave i');const on=Math.round(frac*bars.length);
  bars.forEach((b,i)=>b.classList.toggle('on',i<on));
  const t=wrap.querySelector('[data-voice-time]');
  if(t)t.textContent=fmtVoiceTime(a.currentTime>0?a.currentTime:total);
}
function voiceMsgEnded(a){
  const wrap=a.closest('[data-voice-msg]');if(!wrap)return;
  const ring=wrap.querySelector('.vr-prog');if(ring)ring.style.strokeDashoffset='132';
  wrap.querySelectorAll('.voice-wave i').forEach(b=>b.classList.remove('on'));
  const t=wrap.querySelector('[data-voice-time]');if(t)t.textContent=fmtVoiceTime(+wrap.dataset.total||a.duration||0);
  voiceMsgState(a);
}
/* The story itself, miniaturised (owner 2026-12-29: «بس الستوري
   نفسه»): the exact viewer canvas — layout cells with the author's
   framing, filter, drawing, text, stickers, music card — rendered
   at stage size and scaled down, so nothing is cropped away the
   way the old first-photo thumbnail cropped it. Video cells show
   their poster; nothing autoplays or is tappable inside. */
function storyMiniHtml(story){
  if(!window.__storyChunk){loadStoryChunk().then(()=>{if(typeof refreshChat==='function')refreshChat();}).catch(()=>{});return '';}
  try{return storyMiniHtmlInner(story);}catch(e){return '';}
}
function storyMiniHtmlInner(story){
  if(!story||!Array.isArray(story.items)||!story.items.length)return '';
  const def=storyLayoutDef(story.layout);
  const areas=[...new Set(def[2].replace(/"/g,'').trim().split(/\s+/))];
  const f=storyFilterCss(story.filter);
  const cells=areas.map((a,i)=>{
    const it=story.items[i];
    let media='';
    if(it&&it.type==='video')
      media=it.poster?`<img decoding="async" src="${esc(it.poster)}" alt="" loading="lazy" style="filter:${f}" onerror="storyImgError(this)">`
        :`<video src="${esc(it.src)}" muted playsinline preload="metadata" style="filter:${f}"></video>`;
    else if(it){
      const fit=it.fit&&isFinite(it.fit.x)&&isFinite(it.fit.y)?it.fit:null;
      const pos=fit?`object-position:${Math.round(fit.x*100)}% ${Math.round(fit.y*100)}%;`
        +(fit.s>1?`transform:scale(${Math.min(4,fit.s)});transform-origin:${Math.round(fit.x*100)}% ${Math.round(fit.y*100)}%;`:''):'';
      media=`<img decoding="async" src="${esc(it.src)}" alt="" loading="lazy" style="filter:${f};${pos}" onerror="storyImgError(this)">`;
    }
    return `<span class="story-grid-cell${storyFilterClass(story.filter)}" style="grid-area:${a}">${media}</span>`;
  }).join('');
  const music=story.music&&!(story.stickers||[]).some(x=>x.type==='music')
    ?`<span class="story-music-slot viewer" style="${storyMusicSlotStyle(story.music)}">${storyMusicHtml(story.music)}</span>`:'';
  return `<span class="story-mini-stage" aria-hidden="true"><span class="story-grid" style="${storyAreasStyle(def)}">${cells}</span>${storyDrawSvgHtml(story.drawStrokes)}${storyTextHtml(story.text)}<span class="story-stickers-layer">${storyStickersHtml(story.stickers||[],{preview:true})}</span>${music}</span>`;
}
/* Story reply in DM like Instagram: title, the story itself on its
   own with no bubble around it (same as a share), then the reply
   bubble under it. */
function storyReplyHtml(m,mine){
  const r=m.storyReply;if(!r)return '';
  const title=mine
    ?L('رد على ستوري','Replied to story','Respuesta a la historia','Resposta ao story','Ответ на стори')
    :L('رد على قصتك','Replied to your story','Respondió a tu historia','Respondeu ao seu story','Ответ на ваше стори');
  let mini='';try{mini=r.story?storyMiniHtml(r.story):'';}catch(e){mini='';}
  const preview=r.expired||(!mini&&!r.image)
    ?`<span class="story-reply-preview expired">${L('انتهى الستوري','Story expired','Historia caducada','Story expirado','Стори истекло')}</span>`
    :`<span class="story-reply-preview" role="button" tabindex="0" onclick="event.stopPropagation();openRuckusLink(location.origin+'/#story/${r.userId}/${r.storyId}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();openRuckusLink(location.origin+'/#story/${r.userId}/${r.storyId}')}" aria-label="${L('مشاهدة الستوري','View story','Ver historia','Ver story','Смотреть стори')}">${mini||`<img decoding="async" src="${esc(r.image)}" alt="" loading="lazy">`}</span>`;
  const user=r.username?`<span class="story-preview-user" dir="ltr">@${esc(String(r.username).replace(/^@/,''))}</span>`:'';
  return `<span class="story-reply-title" dir="auto"><span>${esc(title)}</span>${user}</span>${preview}`;
}
function isStoryShareMsg(m){
  return !!m&&m.type==='text'&&/\nhttps?:\/\/[^\s]+#story\/\d+\/\d+\s*$/.test(String(m.body||''));
}
function msgRow(m,roomId=null,cid=null,opts={}){
  if(m.type==='dm-left'){
    const who=m.authorId===me.id?L('غادرت المحادثة','You left the conversation','Saliste de la conversación')
      :esc(m.author?memberDisplayName(m.author):L('العضو','Member','Miembro'))+' '+L('غادر المحادثة','left the conversation','salió de la conversación');
    return '<div class="chat-system-row" id="msg-'+m.id+'" data-msg-id="'+m.id+'"><span class="chat-system-msg">'
      +icon('back',16)+'<span dir="auto">'+who+'</span></span></div>';
  }
  if(m.type==='system'){
    /* Join/kick/leave notices carry no host crown (owner request
       2026-12-22); legacy rows without systemKind match by body. */
    const noCrown=['join','kick','leave'].includes(m.systemKind)||String(m.systemKind||'').startsWith('live-')
      ||/انضم إلى الغرفة$|طُرد من الغرفة|^لقد غادر .* الدردشة$/.test(m.body||'');
    return '<div class="chat-system-row" id="msg-'+m.id+'" data-msg-id="'+m.id+'"><span class="chat-system-msg">'
      +(noCrown?'':icon('crown',16))+'<span dir="auto">'+esc(systemMsgText(m))+'</span></span></div>';
  }
  if(m.type==='poll-result'){
    const r=m.pollResult||{winners:[m.body],pct:0,total:0};
    const mineR=m.authorId===me.id;
    const authorR=m.author||(mineR?me:null);
    const win=(r.winners||[]).join(L(' و',' and ',' y '));
    const txt=r.total>0
      ?(r.tie?L('نتيجة التصويت: تعادل بين ','Poll result: tie between ','Resultado: empate entre ')+win+L(' بـ',' with ',' con ')+r.pct+L('٪ من الأصوات','% of the votes','% de los votos')
        :L('نتيجة التصويت: ','Poll result: ','Resultado de la encuesta: ')+win+'\n'+L('فازت بـ','won with ','ganó con ')+r.pct+L('٪ من الأصوات','% of the votes','% de los votos'))
      :L('نتيجة التصويت: ما صوّت أحد','Poll result: nobody voted','Resultado: nadie votó');
    return `<div class="msg-row ${mineR?'me':''}" id="msg-${m.id}" data-msg-id="${m.id}" data-msg-type="poll-result"><button class="chat-avatar-btn" onclick="event.stopPropagation();openChatProfile(${m.authorId},${cid||'null'},${roomId?`{type:'room',roomId:${roomId},cid:${cid}}`:'null'})">${hostAvatar(authorR,36,false,'',{frame:true,noDot:true})}</button><div class="msg-main"><div class="poll-result-bubble" dir="auto"><b>${esc(txt.split('\n')[0])}</b>${txt.includes('\n')?'<br>'+esc(txt.split('\n')[1]):''}</div></div></div>`;
  }
  if(m.type==='donation'){
    const note=m.donation&&m.donation.message?'<span class="dsm-note" dir="auto">— '+esc(m.donation.message)+'</span>':'';
    return '<div class="donation-system-row" id="msg-'+m.id+'" data-msg-id="'+m.id+'"><span class="donation-system-msg">'
      +icon('coins',20)+'<span dir="auto">'+esc(m.body)+'</span>'+note+'</span></div>';
  }
  const mine=m.authorId===me.id;
  const author=m.author||(mine?me:null);
  const bub=m.authorBubble&&m.authorBubble!=='basic'?m.authorBubble:'';
  const profileCtx=roomId?`{type:'room',roomId:${roomId},cid:${cid}}`:'null';
  const isRoomHost=!!roomId&&!!chatState&&chatState.target==='room'&&chatState.id===roomId&&!!chatState.room&&chatState.room.hostId===m.authorId;
  const avatarBtn=`<button class="chat-avatar-btn" onpointerdown="avatarMentionStart(event,${m.authorId})" onpointerup="avatarMentionEnd()" onpointerleave="avatarMentionEnd()" onpointercancel="avatarMentionEnd()" oncontextmenu="return false" title="${L('عرض البروفايل','View profile')}" onclick="event.stopPropagation();if(Date.now()<(window.__avatarMentionSuppressUntil||0))return;openChatProfile(${m.authorId},${cid||'null'},${profileCtx})">${hostAvatar(author,36,false,'',{frame:true,noDot:true})}</button>`;
  const stickerObj=m.type==='sticker'?stickerById(m.sticker):null;
  const content=m.type==='sticker'?`<div class="sticker-msg" data-sticker-msg="${m.id}" title="${esc(stickerObj?stickerObj.label:m.body)}">${m.image?stickerArt({custom:true,image:m.image,label:m.body},128):stickerObj?stickerArt(stickerObj,96):esc(m.body)}</div>`
    :m.type==='album'&&Array.isArray(m.images)&&m.images.length?`<div class="chat-album n${Math.min(m.images.length,4)}">${m.images.map(src=>`<img draggable="false" loading="lazy" decoding="async" src="${src}" alt="${L('صورة مرسلة','Sent photo')}" title="${L('عرض الصورة كاملة','View full photo')}" onclick="event.stopPropagation();openChatImage(this)">`).join('')}</div>`
    :m.type==='video'&&m.video?`<div class="chat-clip">${mediaHtml(m.video.url,'chat-video',m.video.poster,m.video.duration)}</div>`
    :m.type==='image'&&m.image?`<div><img decoding="async" class="chat-image ${m.aiGenerated?'ai-generated':''}" draggable="false" loading="lazy" decoding="async" src="${m.image}" alt="${L('صورة مرسلة','Sent photo')}" title="${L('عرض الصورة كاملة','View full photo')}" onclick="event.stopPropagation();openChatImage(this)">${m.body&&m.body!=='صورة'?`<div class="chat-image-caption" dir="auto">${esc(m.body)}</div>`:''}</div>`
    :m.type==='view-once'?viewOnceHtml(m)
    :m.type==='poll'&&m.poll?chatPollHtml(m)
    :m.type==='game'&&m.gameCard?chatGameHtml(m)
    :m.type==='audio'&&m.audio?voiceMsgHtml(m,bub)
    :m.storyReply?`${storyReplyHtml(m,mine)}<span class="story-reply-msg msg-text" dir="auto"><span class="story-reply-msg-text">${msgTextHtml(m,cid,profileCtx)}</span><span class="story-reply-time" dir="ltr">${new Date(m.createdAt).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit',hour12:false})}</span></span>`
    :isStoryShareMsg(m)?''
    :`<span class="msg-text" dir="auto">${msgTextHtml(m,cid,profileCtx)}</span>`;
  const time=new Date(m.createdAt).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'});
  const authorName=author?memberDisplayName(author):L('عضو','Member');
  const realId=typeof m.id==='number';
  const status=m.pending?`◷ ${L('جارٍ الإرسال…','Sending…')} · `
    :m.failed?`<span style="color:#fda4af">${L('فشل الإرسال','Failed to send')}</span> · `
    :mine?(opts.dm?(m.read?`<span class="read-ticks">✓✓</span> ${L('قُرئت','Read')} · `:`✓ ${L('تم الإرسال','Sent')} · `):`✓ ${L('تم الإرسال','Sent')} · `):'';
  const mentionedMe=!mine&&(m.mentions||[]).some(x=>x.userId===me.id);
  return `<div class="msg-row ${mine?'me':''} ${mentionedMe?'mentioned-me':''} ${opts.grouped?'grouped':''} ${opts.fresh?'fresh':''} ${m.pending?'pending':''} ${m.failed?'failed':''}" id="msg-${m.id}" data-msg-id="${m.id}" data-msg-body="${esc(String(m.body||'').slice(0,200))}" data-msg-author="${esc(authorName)}" data-msg-author-id="${m.authorId}" data-msg-type="${esc(m.type||'text')}" data-client-id="${esc(m.clientId||'')}">${avatarBtn}
   <div class="msg-main">
    <div class="msg-meta-top"><span class="who" dir="auto" title="${L('عرض البروفايل','View profile')}" onclick="event.stopPropagation();openChatProfile(${m.authorId},${cid||'null'},${profileCtx})" style="color:${esc(chatNameColor(author))}">${nameTextHtml(author,authorName)}</span>${isRoomHost?`<span class="host-pill">${L('الهوست','Host')}</span>`:''}${cid&&author&&author.level?lvBadge(author.level,18):''}${chatNameBadge(author)}${leftCommunityHtml(author)}</div>
    <div class="bubble ${m.storyReply?'story-reply-bubble':isStoryShareMsg(m)?'story-share-bubble':''} ${(m.type==='sticker'||m.type==='image'||m.type==='album'||m.type==='video')?'sticker-bubble':''} ${m.type==='audio'?'voice-bubble':''} ${m.type==='poll'?'poll-bubble':''} ${m.type==='game'?'game-bubble':''} ${!m.storyReply&&!isStoryShareMsg(m)&&!bub&&m.type!=='sticker'&&m.type!=='poll'&&m.type!=='game'&&m.type!=='image'&&m.type!=='album'&&m.type!=='audio'?'basic-bubble':''}" style="${m.storyReply||isStoryShareMsg(m)||m.type==='sticker'||m.type==='poll'||m.type==='game'||m.type==='image'||m.type==='album'||m.type==='audio'?'':bubbleCss(bub)}${!m.storyReply&&!isStoryShareMsg(m)&&mine&&!bub&&m.type!=='image'&&m.type!=='album'&&m.type!=='audio'&&m.type!=='game'&&m.authorBubbleColor?';background:'+m.authorBubbleColor+'!important;color:#fff!important':''}">
     ${m.quote?`<div class="quote" dir="auto"><b>${esc(resetNameLabel(m.quote.authorName))}:</b> <span class="quote-text" dir="auto">${esc(m.quote.body)}</span></div>`:''}${content}${linkPreviewHtml(m)}
    </div>
    ${msgReactionsHtml(m)}
    ${(status||m.edited)?`<div class="msg-meta-bottom">${status.replace(/ · $/,'')}${m.edited?(status?' · ':'')+L('معدّلة','edited'):''}</div>`:''}
    ${m.failed?`<div><button class="msg-retry" onclick="retryPending('${m.clientId}')">${L('إعادة المحاولة','Retry')}</button><button class="msg-discard" onclick="discardPending('${m.clientId}')">${L('تجاهل','Discard')}</button></div>`:''}
   </div></div>`;
}
/* A message only groups under the previous one when both are ordinary
   messages from the same author — after a system/donation/sticker/
   dm-left/poll-result row the avatar and name must show again. */
function chatGroupable(prev,m){
  if(!prev||!m||prev.authorId!==m.authorId)return false;
  if((m.createdAt-prev.createdAt)>=5*60e3)return false;
  const odd=t=>['sticker','donation','system','dm-left','poll-result'].includes(t);
  return !odd(prev.type)&&!odd(m.type);
}
let avatarMentionTimer=null;
function avatarMentionStart(e,userId){avatarMentionEnd();avatarMentionTimer=setTimeout(()=>{const st=chatState;if(!st||(st.target!=='room'&&st.target!=='group'))return;const u=(st.mentionMembers||[]).find(x=>x.id===userId);if(!u||(st.target==='room'&&!u.joined))return;const input=$('#mbody');if(!input)return;const nick=mentionNickname(u);input.value=(input.value?input.value+' ':'')+'@'+nick+' ';if(!st.selectedMentions)st.selectedMentions=[];if(!st.selectedMentions.some(x=>x.userId===userId))st.selectedMentions.push({userId,name:nick});window.__avatarMentionSuppressUntil=Date.now()+700;chatComposerGrow(input);input.focus();},500);}
function avatarMentionEnd(){if(avatarMentionTimer){clearTimeout(avatarMentionTimer);avatarMentionTimer=null;}}
function setQuote(id,body,authorName=''){quoteMsg={id,body,authorName};renderQuoteBar();const i=$('#mbody');if(i)i.focus();}
/* Tap a chat photo to see it full-screen, uncropped; tap anywhere,
   the X, or Escape closes it back to the conversation. */
function openChatImage(img){
  const src=img&&(img.currentSrc||img.src);if(!src)return;
  closeChatImage();
  const v=document.createElement('div');
  v.className='chat-image-viewer';v.id='chatImageViewer';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');
  v.setAttribute('aria-label',L('صورة كاملة','Full photo'));
  v.innerHTML=`<button class="chat-image-close" aria-label="${L('إغلاق','Close')}">${icon('x',24)}</button><img decoding="async" src="${src}" alt="${L('صورة مرسلة','Sent photo')}">`;
  v.addEventListener('click',closeChatImage);
  document.body.appendChild(v);
  document.addEventListener('keydown',chatImageEsc);
}
function chatImageEsc(e){if(e.key==='Escape')closeChatImage();}
function closeChatImage(){
  const v=document.getElementById('chatImageViewer');if(v)v.remove();
  document.removeEventListener('keydown',chatImageEsc);
}
function insertEmoji(){const i=$('#mbody');if(i){i.value+='😊';i.focus();}}
const chatEndpoint=(target,id)=>target==='room'?`/api/rooms/${id}/messages`:target==='group'?`/api/private-groups/${id}/messages`:'/api/dms/'+id;
/* Native device emoji: rendered by each phone's own emoji font (Apple/Segoe/Noto), no Twemoji images. */
const EMOJI_BY_CODE={"1f600":"😀","1f601":"😁","1f602":"😂","1f605":"😅","1f60a":"😊","1f609":"😉","1f60d":"😍","1f618":"😘","1f970":"🥰","1f929":"🤩","1f60e":"😎","1f61b":"😛","1f633":"😳","1f610":"😐","1f622":"😢","1f62d":"😭","1f620":"😠","1f62e":"😮","1f631":"😱","1f634":"😴","1f61f":"😟","2764":"❤️","1f44d":"👍"};
function nativeEmoji(code,size=24,label=''){const ch=EMOJI_BY_CODE[code]||label||'';if(!ch)return '';return `<span class="native-emoji" role="img" aria-label="${esc(label||ch)}" style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;font-size:${Math.round(size*.92)}px;line-height:1;vertical-align:-.18em;flex:none;font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${ch}</span>`;}
function emojiTextHtml(html){return html;}
/* Expressive stickers: unified Saudimino SVG faces/symbols, no phone emoji rendering. */
const STICKER_FACES=['smile','grin','wink','cool','shy','think','tongue','laugh','rofl','sweat','xd','party','love','kiss','hug','sad','cry','tear','plead','tired','sigh','angry','steam','wow','shock','sleep','calm','yawn'];
function stickerArt(st,size=72){
  if(!st)return '';
  if(st.custom&&st.image)return `<img decoding="async" class="custom-sticker-img" draggable="false" src="${st.image}" alt="${esc(st.label||'ملصق')}" loading="lazy" decoding="async" style="width:${size}px;height:${size}px">`;
  const bg=st.bg||'#ffd93b',fg=st.fg||'#7a4a00',art=st.art||'smile';
  if(art.startsWith('tw:'))return nativeEmoji(art.slice(3),size,st.label||'');
  if(art==='sadu')return `<span class="sticker-art sadu" style="width:${size}px;height:${size}px;border-radius:${size*.24}px;display:inline-flex;align-items:center;justify-content:center;color:#f3e2c7">${icon('palm',Math.round(size*.62))}</span>`;
  if(!STICKER_FACES.includes(art)){
    const sym={dates:'sparkles',camel:'palm',falcon:'send',clap:'hand',broken:'heart'}[art]||art;
    return `<span class="sticker-art" style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};color:${fg};display:inline-flex;align-items:center;justify-content:center">${icon(sym,Math.round(size*.58))}</span>`;
  }
  const eye=(x,y,closed)=>closed?`<path d="M${x-4} ${y}q4-4 8 0" stroke="${fg}" stroke-width="3" fill="none" stroke-linecap="round"/>`:`<circle cx="${x}" cy="${y}" r="3.2" fill="${fg}"/>`;
  let eyes=eye(24,27)+eye(40,27),mouth=`<path d="M22 40q10 9 20 0" stroke="${fg}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,extra='';
  if(['grin','laugh','rofl','xd','sweat'].includes(art)){eyes=eye(24,26,true)+eye(40,26,true);mouth=`<path d="M20 38q12 14 24 0q-3 12-12 12t-12-12Z" fill="#fff" stroke="${fg}" stroke-width="3"/>`;}
  if(art==='laugh'||art==='rofl')extra=`<path d="M10 30q-5 8 0 12q5-4 0-12ZM54 30q5 8 0 12q-5-4 0-12Z" fill="#38bdf8"/>`;
  if(art==='sweat')extra=`<path d="M52 14q6 9 0 13q-6-4 0-13Z" fill="#38bdf8"/>`;
  if(art==='wink')eyes=eye(24,27)+eye(40,27,true);
  if(art==='cool'){eyes=`<path d="M14 24h36l-3 10H35l-3-4-3 4H17Z" fill="#111"/><path d="M14 24l-4-3M50 24l4-3" stroke="#111" stroke-width="3"/>`;mouth=`<path d="M24 44q8 6 16 0" stroke="${fg}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;}
  if(art==='shy'||art==='kiss')extra=`<circle cx="17" cy="38" r="5" fill="#fb7185" opacity=".55"/><circle cx="47" cy="38" r="5" fill="#fb7185" opacity=".55"/>`;
  if(art==='kiss')mouth=`<path d="M32 42q-5-5-9 0q4 5 9 0q5 5 9 0q-4-5-9 0Z" fill="#e5484d"/>`;
  if(art==='love')eyes=`<path d="M24 31s-7-4.5-7-9a4 4 0 0 1 7-2.4A4 4 0 0 1 31 22c0 4.5-7 9-7 9ZM40 31s-7-4.5-7-9a4 4 0 0 1 7-2.4A4 4 0 0 1 47 22c0 4.5-7 9-7 9Z" fill="#e5484d" transform="translate(-3.5 0)"/>`;
  if(art==='tongue')mouth=`<path d="M22 39q10 8 20 0" stroke="${fg}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M36 45q7 1 6 8q-6 3-9-3Z" fill="#fb7185"/>`;
  if(art==='think'){eyes=eye(24,25)+eye(40,25);mouth=`<path d="M25 46h12" stroke="${fg}" stroke-width="3.5" stroke-linecap="round"/>`;extra=`<path d="M18 18q6-4 12 0M34 18q6-4 12 0" stroke="${fg}" stroke-width="3" fill="none" stroke-linecap="round"/>`;}
  if(['sad','cry','tear','plead','tired','sigh'].includes(art)){mouth=`<path d="M23 47q9-8 18 0" stroke="${fg}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;extra=`<path d="M17 19l9 4M47 19l-9 4" stroke="${fg}" stroke-width="3" stroke-linecap="round"/>`;}
  if(art==='cry'||art==='tear')extra+=`<path d="M20 32q-6 10 0 15q6-5 0-15ZM44 32q-6 10 0 15q6-5 0-15Z" fill="#38bdf8"/>`;
  if(art==='plead')eyes=`<circle cx="24" cy="28" r="5" fill="${fg}"/><circle cx="40" cy="28" r="5" fill="${fg}"/><circle cx="25.5" cy="26.5" r="1.6" fill="#fff"/><circle cx="41.5" cy="26.5" r="1.6" fill="#fff"/>`;
  if(['angry','steam'].includes(art)){extra=`<path d="M16 18l11 5M48 18L37 23" stroke="${fg}" stroke-width="4" stroke-linecap="round"/>`;mouth=`<path d="M23 47q9-8 18 0" stroke="${fg}" stroke-width="4" fill="none" stroke-linecap="round"/>`;}
  if(art==='steam')extra+=`<path d="M12 14q-4-6 2-9M52 14q4-6-2-9" stroke="#94a3b8" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if(['wow','shock'].includes(art)){eyes=`<circle cx="24" cy="27" r="5" fill="#fff" stroke="${fg}" stroke-width="2.5"/><circle cx="40" cy="27" r="5" fill="#fff" stroke="${fg}" stroke-width="2.5"/><circle cx="24" cy="27" r="2" fill="${fg}"/><circle cx="40" cy="27" r="2" fill="${fg}"/>`;mouth=`<ellipse cx="32" cy="45" rx="6" ry="8" fill="#7f1d1d"/>`;}
  if(['sleep','calm','yawn'].includes(art)){eyes=eye(24,28,true)+eye(40,28,true);mouth=art==='yawn'?`<ellipse cx="32" cy="45" rx="7" ry="6" fill="#7f1d1d"/>`:`<path d="M26 44q6 4 12 0" stroke="${fg}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;}
  if(art==='sleep')extra=`<text x="46" y="18" font-size="13" font-weight="900" fill="${fg}">Z</text><text x="54" y="10" font-size="9" font-weight="900" fill="${fg}">z</text>`;
  if(art==='party')extra=`<path d="M32 4l7 14H25Z" fill="#7c3aed"/><circle cx="32" cy="5" r="3.5" fill="#e5484d"/>`;
  if(art==='hug')extra=`<path d="M8 42q-6 8 2 13M56 42q6 8-2 13" stroke="${fg}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return `<svg class="sticker-art" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="${esc(st.label||'ملصق')}"><circle cx="32" cy="32" r="29" fill="${bg}"/>${extra}${eyes}${mouth}</svg>`;
}
let customStickers=[],customStickersOwnerId=null,customStickersLoaded=false;
function stickerById(id){return customStickers.find(s=>s.id===id)||(boot&&boot.stickers||[]).find(s=>s.id===id)||null;}
async function loadCustomStickers(force=false){
  if(!me)return;
  if(customStickersOwnerId!==me.id){customStickers=[];customStickersLoaded=false;customStickersOwnerId=me.id;}
  if(customStickersLoaded&&!force)return;
  try{const d=await api('/api/stickers/custom',{fresh:true});customStickers=d.stickers||[];customStickersLoaded=true;}
  catch(e){/* panel still works with built-in stickers */}
}
/* Compress a library photo into a sticker: keep transparency (WebP,
   PNG fallback), cap at 512px, and step size/quality down until the
   data URL fits the server limit (256KB). Throws a clear Arabic error
   when even the smallest version is too big. */
function stickerFileToDataUrl(file){
  if(file.type==='image/gif'){
    if(file.size>3*1024*1024)return Promise.reject(new Error(L('ملصق GIF كبير — الحد 3MB، اختر واحدًا أصغر','GIF sticker is too large — 3MB max')));
    return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(new Error(L('تعذر قراءة الصورة','Could not read the image')));r.readAsDataURL(file);});
  }
  return new Promise((resolve,reject)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      URL.revokeObjectURL(url);
      for(const max of [1024,896,768,640,512,384,256]){
        const scale=Math.min(1,max/Math.max(img.width,img.height));
        const cv=document.createElement('canvas');
        cv.width=Math.max(1,Math.round(img.width*scale));cv.height=Math.max(1,Math.round(img.height*scale));
        const cx=cv.getContext('2d');cx.drawImage(img,0,0,cv.width,cv.height); /* keep transparency */
        for(const q of [.94,.9,.85,.78,.68]){
          const out=cv.toDataURL('image/webp',q);
          if(out.startsWith('data:image/webp')&&out.length<=1400000)return resolve(out);
          if(!out.startsWith('data:image/webp'))break;
        }
        const png=cv.toDataURL('image/png');
        if(png.length<=1400000)return resolve(png);
      }
      reject(new Error(L('الصورة كبيرة مرة حتى بعد الضغط — الحد 1MB، اختر صورة أبسط أو أصغر','Image is too large even after compression — 1MB max, pick a simpler or smaller photo')));
    };
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error(L('تعذر قراءة الصورة','Could not read the image')));};
    img.src=url;
  });
}
function createCustomSticker(){
  if(customStickers.length>=60){toast(L('وصلت حد ملصقاتك (60 ملصقًا) — احذف ملصقًا قديمًا أولًا','You reached your sticker limit (60) — delete an old one first'));return;}
  pickFile('image/*',async f=>{
    if(!f.type.startsWith('image/')){toast(L('اختر صورة من الاستديو','Pick a photo from your library'));return;}
    if(f.size>15*1024*1024){toast(L('الصورة كبيرة مرة — الحد 15MB قبل الضغط، اختر صورة أصغر','Photo is too large — 15MB max before compression'));return;}
    try{
      const image=await stickerFileToDataUrl(f);
      const d=await post('/api/stickers/custom',{image,label:L('ملصقي','My sticker')});
      customStickers=d.stickers||[d.sticker,...customStickers];customStickersLoaded=true;customStickersOwnerId=me.id;
      if(stickerPanelState){stickerPanelState.tab='fav';stickerPanelState.favSub='mine';renderStickerPanel();}
      toast(L('انحفظ الملصق عندك ✓','Sticker saved to your stickers ✓'));
    }catch(e){toast(e.message);}
  });
}
async function deleteCustomSticker(id){
  if(!confirm(L('حذف هذا الملصق من ملصقاتك؟ الرسائل القديمة اللي أرسلته فيها تبقى كما هي.','Delete this sticker? Old messages you sent it in stay as they are.')))return;
  try{
    const d=await post('/api/stickers/custom/delete',{id});
    customStickers=d.stickers||customStickers.filter(s=>s.id!==id);
    stickerStore.set('fav',stickerStore.get('fav').filter(x=>x!==id));
    stickerStore.set('recent',stickerStore.get('recent').filter(x=>x!==id));
    renderStickerPanel();toast(L('انحذف الملصق','Sticker deleted'));
  }catch(e){toast(e.message);}
}
const stickerStore={
  get(k){try{return JSON.parse(localStorage.getItem('saudimino-sticker-'+k)||'[]');}catch(e){return[];}},
  set(k,v){try{localStorage.setItem('saudimino-sticker-'+k,JSON.stringify(v.slice(0,40)));}catch(e){}}
};
let stickerPanelState=null;
function composerHtml(target,id,cid){
  return `<div class="composer-wrap"><div id="mentionBox" class="mention-box hidden"></div><div id="quoteBar"></div>
  <div class="composer">
    <button class="composer-btn composer-plus" title="${L('إضافة','Add','Añadir')}" aria-label="${L('إضافة','Add','Añadir')}" onclick="openComposerPlus('${target}',${id},${cid||'null'})">+</button>
    <button class="composer-btn" id="stickerToggle" title="${L('لوحة الملصقات','Stickers')}" aria-label="${L('لوحة الملصقات','Stickers')}" onclick="toggleStickerPanel('${target}',${id},${cid||'null'})"><span class="composer-emoji" aria-hidden="true">😊</span></button>
    <textarea id="mbody" rows="1" dir="auto" placeholder="${L('اكتب رسالة','Write a message')}" autocomplete="off" enterkeyhint="send"></textarea>
    <button class="composer-mic" id="micBtn" title="${L('رسالة صوتية','Voice message')}" aria-label="${L('رسالة صوتية','Voice message')}" onclick="recordVoice('${target}',${id})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2.8" width="6" height="11.4" rx="3"/><path d="M5.4 11.2a6.6 6.6 0 0 0 13.2 0M12 17.8V21M8.6 21h6.8"/></svg></button>
    <button class="composer-send" id="send" title="${L('إرسال','Send')}" aria-label="${L('إرسال','Send')}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.9 2.1 3.4 10.2c-.9.4-.9 1.7.1 2l4.7 1.5 1.8 5.6c.3.9 1.4 1.1 2 .4l2.6-3 4.9 3.6c.8.6 1.9.1 2.1-.8l2.3-15.3c.2-1.1-.9-2-2-2.1ZM9.4 13 19 4.6 10.9 12.4 9.4 13Z"/></svg></button>
  </div><div id="stickerPanel" class="sticker-panel hidden"></div></div>`;
}
async function toggleStickerPanel(target,id,cid,forceOpen=false){
  const panel=$('#stickerPanel'); if(!panel)return;
  if(!forceOpen&&stickerPanelState&&stickerPanelState.target===target&&stickerPanelState.id===id){
    stickerPanelState=null;panel.classList.add('hidden');document.body.classList.remove('sticker-open');
    const input=$('#mbody'); if(input)input.focus(); return;
  }
  const input=$('#mbody'); if(input)input.blur();
  await ensureCatalog('stickers');
  await loadCustomStickers();
  stickerPanelState={target,id,cid:cid||null,tab:'faces',query:''};
  panel.classList.remove('hidden');document.body.classList.add('sticker-open');
  renderStickerPanel();
}
function closeStickerPanel(){
  stickerPanelState=null;const p=$('#stickerPanel');if(p)p.classList.add('hidden');
  document.body.classList.remove('sticker-open');
}
let stickerLpTimer=null,stickerLpFired=false;
function stickerLongPress(el,ev){
  stickerLpFired=false;clearTimeout(stickerLpTimer);
  stickerLpTimer=setTimeout(()=>{stickerLpFired=true;
    document.querySelectorAll('.sticker-cell.show-del').forEach(c=>c.classList.remove('show-del'));
    const cell=el.closest('.sticker-cell');if(cell)cell.classList.add('show-del');
    if(navigator.vibrate)navigator.vibrate(10);},450);
}
function stickerLongPressEnd(){clearTimeout(stickerLpTimer);}
function stickerCell(st){
  const fav=stickerStore.get('fav').includes(st.id);
  return `<div class="sticker-cell">
    <button class="sticker-pick" title="${esc(st.label)}" onclick="sendStickerFromPanel('${st.id}')" ${st.custom?`onpointerdown="stickerLongPress(this,event)" onpointerup="stickerLongPressEnd()" onpointerleave="stickerLongPressEnd()" oncontextmenu="event.preventDefault()"`:''}>${stickerArt(st,72)}<small>${esc(st.label)}</small></button>
    ${st.custom?`<button class="sticker-del" title="${L('حذف الملصق','Delete sticker')}" onclick="deleteCustomSticker('${st.id}')">${icon('trash',15)}</button>`
      :`<button class="sticker-fav ${fav?'on':''}" title="مفضلة" onclick="toggleStickerFav('${st.id}')">${icon(fav?'star':'star-o',16)}</button>`}
  </div>`;
}
function renderStickerPanel(){
  const panel=$('#stickerPanel'),st=stickerPanelState; if(!panel||!st)return;
  const all=boot.stickers||[],packs=boot.stickerPacks||[];
  let body='';
  if(st.tab==='store'){
    body=`<div class="sticker-store">${packs.map(p=>`<div class="sticker-pack-row">
      <div class="row">${all.filter(x=>x.packId===p.id).slice(0,4).map(x=>stickerArt(x,44)).join('')}</div>
      <div class="grow"><b>${esc(p.name)}</b><div class="muted" style="color:#666">${p.count} ملصقًا</div></div>
      ${p.owned?`<span class="chip" style="background:#dcfce7;color:#166534">${icon('check',14)} مملوكة</span>`
        :`<button class="btn gold" onclick="buyStickerPack('${p.id}')">${icon('coins',16)} ${p.price}</button>`}
    </div>`).join('')}</div>`;
  }else if(st.tab==='saved'){
    body=`<h4 class="sticker-pack-title">${L('ملصقاتي','My stickers')}</h4><div class="sticker-grid">
      <div class="sticker-cell"><button class="sticker-create-cell" onclick="createCustomSticker()">${icon('plus',26)}${L('إنشاء ملصق','Create sticker')}<small>${L('صورة من الاستديو','Photo from library')}</small></button></div>
      ${customStickers.map(stickerCell).join('')}</div>`
      +packs.filter(p=>p.owned).map(p=>`<h4 class="sticker-pack-title">${esc(p.name)}</h4>
      <div class="sticker-grid">${all.filter(x=>x.packId===p.id).map(stickerCell).join('')}</div>`).join('');
  }else if(st.tab==='mine'){
    body=`<div class="sticker-grid">
      <div class="sticker-cell"><button class="sticker-create-cell" onclick="createCustomSticker()">${icon('plus',26)}${L('إنشاء ملصق','Create sticker')}<small>${L('صورة من الاستديو • حد 256KB','Photo from library • 256KB max')}</small></button></div>
      ${customStickers.map(stickerCell).join('')}
      ${customStickers.length?'':`<p class="sticker-empty">${L('ما عندك ملصقات بعد — اضغط «إنشاء ملصق» واختر صورة من الاستديو وتتحول ملصقًا محفوظًا عندك.','No stickers yet — tap Create sticker and pick a photo from your library.')}</p>`}
    </div>
    <p class="muted" style="color:#888;font-size:calc(11px*var(--fs,1));text-align:center;margin-top:10px">${customStickers.length}/60 ${L('ملصقًا محفوظًا عندك','stickers saved')}</p>`;
  }else if(st.tab==='fav'){
    const sub=st.favSub||'fav';
    let list=[];
    if(sub==='mine')list=customStickers;
    else if(sub==='popular')list=[...stickerStore.get('recent').map(stickerById).filter(Boolean),...all.filter(x=>x.owned&&x.art&&x.art.startsWith('tw:'))].filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i);
    else list=[...customStickers,...stickerStore.get('fav').map(stickerById).filter(Boolean)].filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i);
    const subBtn=(id,label)=>`<button class="sticker-sub ${sub===id?'on':''}" onclick="stickerPanelState.favSub='${id}';renderStickerPanel()">${label}</button>`;
    body=`<div class="sticker-fav-head"><b>${L('الملصقات المميزة','Favorite Stickers')}</b>${subBtn('popular',L('الأكثر شعبية','Most popular'))}${subBtn('mine',L('ملصقاتي','My Stickers'))}</div>
    <div class="sticker-grid">
      <div class="sticker-cell"><button class="sticker-create-cell" onclick="createCustomSticker()">${icon('plus',34)}</button></div>
      ${list.map(stickerCell).join('')}
    </div>
    ${sub==='mine'?packs.filter(p=>p.owned).map(p=>`<h4 class="sticker-pack-title">${esc(p.name)}</h4><div class="sticker-grid">${all.filter(x=>x.packId===p.id).map(stickerCell).join('')}</div>`).join(''):''}`;
  }else{
    let list=all.filter(x=>x.owned);
    if(st.tab==='faces'){
      if(st.query){const q=st.query.toLowerCase();list=[...customStickers,...all].filter(x=>x.owned&&(x.label+' '+x.keywords+' '+x.packName).toLowerCase().includes(q));}
      else{const seen=new Set();list=list.filter(x=>x.art&&x.art.startsWith('tw:')&&!seen.has(x.art)&&seen.add(x.art));}
    }
    else if(st.tab==='community')list=all.filter(x=>x.packId==='pack-saudi');
    body=`${st.tab==='faces'?`<input class="sticker-search" placeholder="${L('ابحث عن ملصق… مثال: ضحك','Search stickers…')}" value="${esc(st.query)}" oninput="stickerPanelState.query=this.value;renderStickerPanel();const i=document.querySelector('.sticker-search');i.focus();i.setSelectionRange(i.value.length,i.value.length)">`:''}
    <div class="sticker-grid">${list.map(stickerCell).join('')||`<p class="sticker-empty">${L('لا ملصقات هنا بعد.','No stickers here yet.','Aún no hay stickers aquí.','Ainda sem figurinhas aqui.','Стикеров здесь пока нет.')}</p>`}</div>`;
  }
  const tab=(id,ic,label)=>`<button class="${st.tab===id?'on':''}" title="${label}" aria-label="${label}" onclick="stickerPanelState.tab='${id}';renderStickerPanel()">${icon(ic,28)}</button>`;
  const comm=st.cid?((boot.communities||[]).concat(boot.myCommunities||[]).find(c=>c.id===st.cid)):null;
  panel.innerHTML=`<div class="sticker-panel-body">${body}</div>
  <div class="sticker-tabs">
    ${tab('store','store',L('المتجر','Store'))}${tab('faces','smile',L('الوجوه والبحث','Faces and search'))}
    ${tab('fav','star',L('المميزة','Featured'))}
    ${comm?`<button class="sticker-tab-community ${st.tab==='community'?'on':''}" title="${esc(comm.name)}" aria-label="${esc(comm.name)}" onclick="stickerPanelState.tab='community';renderStickerPanel()">${commIcon(comm,36)}</button>`:''}
  </div>`;
}
function toggleStickerFav(id){
  const fav=stickerStore.get('fav');
  stickerStore.set('fav',fav.includes(id)?fav.filter(x=>x!==id):[id,...fav]);
  renderStickerPanel();
}
async function buyStickerPack(packId){
  try{
    const d=await post('/api/store/buy',{itemId:packId});
    me=d.user; if(boot){boot.stickerPacks=d.stickerPacks;boot.stickers=d.stickers;}
    toast(L('صارت حزمة الملصقات لك','The sticker pack is yours','El paquete de stickers es tuyo','O pacote de figurinhas é seu','Пакет стикеров теперь ваш'));
    renderStickerPanel();
  }catch(e){toast(e.message);}
}
function attachChatImage(){
  if(!stickerPanelState)return;
  pickImages(async imgs=>{await sendChatImages(imgs);},900);
}

/* Chat poll: create from the composer +, vote/change by tapping an
   option, live counts via pollUpdates in the chat poll. */
function chatPollTimeLeft(endsAt){
  const ms=Math.max(0,(+endsAt||0)-Date.now());
  const mins=Math.ceil(ms/60000);
  if(mins<60)return L('باقي ','')+mins+L(' دقيقة',' min left',' min restantes');
  const h=Math.floor(mins/60),r=mins%60;
  return L('باقي ','')+h+L(' ساعة','h left',' h restantes')+(r?' '+r+L(' دقيقة','m',' min'):'');
}
function chatPollHtml(m){
  const p=m.poll;if(!p)return '';
  const opts=p.options.map((o,i)=>{
    const c=p.counts[i]||0,pct=p.total?Math.round(c*100/p.total):0;
    const mine=p.myVote===i,winner=p.closed&&(p.winners||[]).includes(i);
    return `<button type="button" class="cp-opt${mine?' mine':''}${winner?' winner':''}" ${p.closed?'disabled':''} title="${L('اضغط مطولًا للتصويت','Press and hold to vote','Mantén presionado para votar','Pressione e segure para votar','Удерживайте, чтобы проголосовать')}" onpointerdown="pollHoldStart(event,'chat',${m.id},${i})" onpointermove="pollHoldMove(event)" onpointerup="pollHoldEnd(event)" onpointerleave="pollHoldEnd(event)" onpointercancel="pollHoldEnd(event)" onclick="event.stopPropagation()" oncontextmenu="event.preventDefault();return false" onkeydown="pollKeyStart(event,'chat',${m.id},${i})" onkeyup="pollKeyEnd(event)" onblur="pollHoldEnd(event)">
      <span class="cp-fill" style="width:${pct}%"></span>
      <span class="cp-radio">${mine?'✓':''}</span>
      <span class="cp-label" dir="auto">${esc(o)}${winner?' - '+L('الفائز','Winner','Ganador'):''}</span>
      <span class="cp-pct">${pct}% (${c})</span></button>`;
  }).join('');
  return `<div class="chat-poll" data-poll="${m.id}">
    ${p.closed?`<span class="cp-ended">${L('انتهى التصويت','Poll ended','Encuesta terminada')}</span>`
      :`<div class="cp-tag">${L('تصويت','Poll','Encuesta')}</div>`}
    <div class="cp-q" dir="auto">${esc(p.question)}</div>${opts}
    <div class="cp-meta">${p.total} ${L('صوتًا','votes','votos')} · ${p.closed?L('انتهى','ended','terminó'):chatPollTimeLeft(p.endsAt)}</div>
    ${p.closed?'':`<div class="cp-hint">${L('اضغط مطولًا على أي خيار للتصويت أو تغيير صوتك','Press and hold any option to vote or change your vote','Mantén presionada una opción para votar o cambiar tu voto','Pressione e segure uma opção para votar ou mudar seu voto','Удерживайте вариант, чтобы проголосовать или изменить голос')}</div>`}
  </div>`;
}
function patchMsgPoll(m){
  const row=document.getElementById('msg-'+m.id);if(!row)return;
  const old=row.querySelector('.chat-poll');
  if(old)old.outerHTML=chatPollHtml(m);
}
async function voteChatPoll(mId,option){
  const st=chatState;
  const m=st?st.messages.find(x=>x.id===mId):null;
  if(m&&m.poll&&m.poll.myVote===option)return;
  try{
    const d=await post('/api/messages/'+mId+'/poll-vote',{option});
    if(m){m.poll=d.poll;m.pollUpdatedAt=d.pollUpdatedAt;patchMsgPoll(m);
      if(navigator.vibrate)navigator.vibrate(10);}
  }catch(e){
    if(e.data&&e.data.poll&&m){m.poll=e.data.poll;patchMsgPoll(m);}
    toast(e.message||L('تعذر التصويت','Could not vote','No se pudo votar'));
  }
}

/* Chat mini-games (owner 2026-12-25, Anarchy flow): + -> Mini-games ->
   pick one of our existing games -> a waiting table screen for the
   host and a Play card in the chat anyone there can join. No separate
   Dice entry in the + menu. */
const CHAT_MINI_GAMES=[
  {id:'xo',name:'إكس أو'},{id:'memory',name:'الذاكرة'},{id:'dice',name:'النرد'},
  {id:'connect',name:'أربع في صف'},{id:'checkers',name:'الداما'},
  {id:'crazy',name:'ثمانية مجنونة'},{id:'rps',name:'حجر ورقة مقص'},{id:'chess',name:'شطرنج'}];
function chatGameHtml(m){
  const g=m.gameCard||{};
  const status=g.status||'waiting';
  const participant=g.mine||g.joined;
  let statusText,btn;
  if(status==='waiting'){
    statusText=L('بانتظار اللاعبين','Waiting for players','Esperando jugadores');
    btn=g.mine
      ?`<button type="button" class="cg-play" onclick="event.stopPropagation();openChatGameTableById(${g.tableId})">${L('افتح الطاولة','Open table','Abrir mesa')}</button>`
        +(g.tableId?`<button type="button" class="cg-cancel" onclick="event.stopPropagation();cancelChatGame(${g.tableId},${typeof m.id==='number'?m.id:0})">${L('إلغاء الطاولة','Cancel table','Cancelar mesa')}</button>`:'')
      :`<button type="button" class="cg-play" onclick="event.stopPropagation();joinChatGame(${g.tableId},${typeof m.id==='number'?m.id:0})">${L('العب','Play','Jugar')}</button>`;
  }else if(status==='playing'){
    statusText=L('المباراة جارية','Match in progress','Partida en curso')
      +(g.guestName?' · '+esc(g.hostName||'')+' × '+esc(g.guestName):'');
    btn=participant&&g.matchId
      ?`<button type="button" class="cg-play" onclick="event.stopPropagation();openGameMatch(${g.matchId})">${L('العب','Play','Jugar')}</button>`
      :`<button type="button" class="cg-play" disabled>${L('امتلأت الطاولة','Table full','Mesa llena')}</button>`;
  }else if(status==='finished'){
    statusText=L('انتهت المباراة','Match finished','Partida terminada');
    btn=participant&&g.matchId
      ?`<button type="button" class="cg-play" onclick="event.stopPropagation();openGameMatch(${g.matchId})">${L('عرض النتيجة','View result','Ver resultado')}</button>`
      :`<button type="button" class="cg-play" disabled>${L('انتهت','Finished','Terminada')}</button>`;
  }else if(status==='bot'){
    statusText=L('يلعب ضد البوت','Playing against the bot','Jugando contra el bot');
    btn=`<button type="button" class="cg-play" disabled>${L('العب','Play','Jugar')}</button>`;
  }else{
    statusText=status==='cancelled'?L('أُلغيت الطاولة','Table cancelled','Mesa cancelada')
      :L('انتهت الطاولة','Table expired','Mesa caducada');
    btn=`<button type="button" class="cg-play" disabled>${L('العب','Play','Jugar')}</button>`;
  }
  return `<div class="chat-game"><img class="cg-img" loading="lazy" decoding="async" src="/game-${esc(g.game||'xo')}.jpg?v=3" alt="">
    <div class="cg-body"><div class="cg-name" dir="auto">${esc(gameDisplayName(g.game,g.gameName||''))}</div>
    <div class="cg-host" dir="auto">${esc(g.hostName||'')}</div>
    <div class="cg-line" dir="auto"><span class="cg-status">${statusText}</span><span class="cg-dot">·</span>${btn}</div></div></div>`;
}
function patchMsgGame(m){
  const row=document.getElementById('msg-'+m.id);if(!row)return;
  const old=row.querySelector('.chat-game');
  if(old)old.outerHTML=chatGameHtml(m);
}
function openChatMiniGames(target,id,cid){
  openSheet(`<h3 style="margin:2px 2px 10px">${L('ألعاب مصغرة','Mini-games','Minijuegos')}</h3>
    <div class="mg-grid">${CHAT_MINI_GAMES.map(g=>`<button type="button" class="mg-item" onclick="sendChatGame('${g.id}','${target}',${id},${cid||'null'})"><img loading="lazy" decoding="async" src="/game-${g.id}.jpg?v=3" alt=""><b dir="auto">${esc(gameDisplayName(g.id,g.name))}</b></button>`).join('')}</div>
    <button type="button" class="cp-cancel" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar')}</button>`,'composer-plus-sheet');
}
async function sendChatGame(game,target,id,cid){
  const meta=CHAT_MINI_GAMES.find(g=>g.id===game);if(!meta)return;
  closeSheet();
  const payload={type:'game',game,quoteId:quoteMsg?quoteMsg.id:null};
  clearQuote();closeStickerPanel();
  const optimistic={type:'game',body:'لعبة '+meta.name,
    gameCard:{tableId:0,game,gameName:gameDisplayName(game,meta.name),hostId:me.id,hostName:me.name,status:'waiting',mine:true}};
  try{
    let d;
    if(chatState&&chatState.target===target&&chatState.id===id)
      d=await sendChatPayload(payload,optimistic);
    else{
      d=await post(chatEndpoint(target,id),{...payload,communityId:target==='dm'?(cid||undefined):undefined});
      await reopenChat({target,id,cid:cid||null});
    }
    const card=d&&d.message&&d.message.gameCard;
    if(card&&card.tableId)openChatGameTable(card);
  }catch(e){/* failed bubble stays with retry; validation toast already shown */}
}
async function joinChatGame(tableId,mId){
  if(!tableId)return;
  try{
    const d=await post('/api/games/tables/'+tableId+'/join',{});
    if(d.match){closeSheet();openGameMatch(d.match.id);return;}
    toast(L('بانتظار اللاعبين','Waiting for players','Esperando jugadores'));
  }catch(e){
    toast(e.message||L('تعذر الانضمام','Could not join','No se pudo unir'));
    const m=chatState?chatState.messages.find(x=>x.id===mId):null;
    if(m&&m.gameCard&&e.data&&e.data.status){m.gameCard.status=e.data.status;patchMsgGame(m);}
  }
}
async function cancelChatGame(tableId,mId){
  try{
    await post('/api/games/tables/'+tableId+'/cancel',{});
    const m=chatState?chatState.messages.find(x=>x.id===mId):null;
    if(m&&m.gameCard){m.gameCard.status='cancelled';patchMsgGame(m);}
    closeSheet();toast(L('أُلغيت الطاولة','Table cancelled','Mesa cancelada'));
  }catch(e){toast(e.message);}
}
let chatGameTablePoll=null;
async function openChatGameTableById(tableId){
  if(!tableId)return;
  try{const d=await api('/api/games/tables/'+tableId);openChatGameTable(d.table);}
  catch(e){toast(e.message);}
}
function openChatGameTable(t){
  t={...t,id:t.id||t.tableId};
  if(chatGameTablePoll){clearInterval(chatGameTablePoll);chatGameTablePoll=null;}
  const seat=(name,avatar,sub,empty)=>`<div class="gt-seat"><div class="gt-disc">${avatar?`<img decoding="async" src="${esc(avatar)}" alt="">`:empty?'+':esc((name||'؟').slice(0,1))}</div><b dir="auto">${esc(name||'')}</b><small>${sub}</small></div>`;
  const render=tb=>{
    const waiting=tb.status==='waiting';
    openSheet(`<h3 style="margin:2px 2px 4px" dir="auto">${esc(gameDisplayName(tb.game,tb.gameName||''))}</h3>
      <div class="muted" style="font-weight:800;color:#7c3aed">${waiting?L('بانتظار اللاعبين','Waiting for players','Esperando jugadores'):tb.status==='playing'?L('المباراة جارية','Match in progress','Partida en curso'):L('انتهت الطاولة','Table closed','Mesa cerrada')}</div>
      <div class="gt-seats">
        ${seat(tb.hostName||me.name,tb.hostAvatar||me.avatar,L('المضيف','Host','Anfitrión'),false)}
        <div class="gt-vs">VS</div>
        ${tb.guestId?seat(tb.guestName,tb.guestAvatar,L('اللاعب الثاني','Player 2','Jugador 2'),false)
          :seat(L('مكان فارغ','Empty seat','Asiento vacío'),'',L('بانتظار لاعب','Waiting','Esperando'),true)}
      </div>
      ${waiting&&tb.mine?`<div class="gt-actions">
        <button type="button" class="cg-play" style="border:0;border-radius:8px;background:#22c55e;color:#fff;font:inherit;font-weight:900;padding:11px;cursor:pointer" onclick="chatGameTableInvite(${tb.id})">${L('دعوة لاعب من الشات','Invite from chat','Invitar del chat')}</button>
        <button type="button" class="cp-action" onclick="chatGameTableFillBot(${tb.id},'${tb.game}')">${L('تعبئة بالبوتات','Fill with bots','Rellenar con bots')}</button>
        <button type="button" class="cp-action" onclick="cancelChatGame(${tb.id},0)">${L('إلغاء الطاولة','Cancel table','Cancelar mesa')}</button>
      </div><div id="gtInviteBox"></div>`:''}
      <button type="button" class="cp-cancel" onclick="closeChatGameTable()">${waiting?L('إغلاق — البطاقة تبقى بالشات','Close — card stays in chat','Cerrar'):L('إغلاق','Close','Cerrar')}</button>`,'composer-plus-sheet');
  };
  render(t);
  if(t.status==='waiting'){
    chatGameTablePoll=setInterval(async()=>{
      if(!$('#sheetWrap').classList.contains('open')){clearInterval(chatGameTablePoll);chatGameTablePoll=null;return;}
      try{
        const d=await api('/api/games/tables/'+t.id);
        if(d.table.status==='playing'&&d.table.matchId){
          clearInterval(chatGameTablePoll);chatGameTablePoll=null;closeSheet();
          toast(L('انضم لاعب — بدأت المباراة','A player joined — match started','Partida iniciada'));
          openGameMatch(d.table.matchId);return;
        }
        if(d.table.status!=='waiting'){clearInterval(chatGameTablePoll);chatGameTablePoll=null;render(d.table);}
      }catch(e){/* keep waiting */}
    },2500);
  }
}
function closeChatGameTable(){
  if(chatGameTablePoll){clearInterval(chatGameTablePoll);chatGameTablePoll=null;}
  closeSheet();
}
async function chatGameTableFillBot(tableId,game){
  try{
    await post('/api/games/tables/'+tableId+'/fill-bot',{});
    closeChatGameTable();
    startBotGame(game,'normal');
  }catch(e){toast(e.message);}
}
function chatGameTableInvite(tableId){
  const box=$('#gtInviteBox');if(!box)return;
  const st=chatState;let cands=[];
  if(st&&st.target==='dm'&&st.other)cands=[st.other];
  else if(st)cands=(st.mentionMembers||[]).filter(u=>u.id!==me.id&&(st.target!=='room'||u.joined));
  if(!cands.length){box.innerHTML=`<p class="muted" style="margin-top:10px">${L('ما في لاعبين بالشات للدعوة — البطاقة بالشات وينضم اللي يضغط Play','No one to invite here — anyone in chat can tap Play','Nadie para invitar')}</p>`;return;}
  box.innerHTML=`<div class="gt-invite-list">${cands.slice(0,30).map(u=>`<button type="button" class="gt-invite-row" onclick="chatGameTableSendInvite(${tableId},${u.id},this)">${avatar(u,34)}<span class="grow" dir="auto"><b>${nameTextHtml(u)}</b></span><span>${L('دعوة','Invite','Invitar')}</span></button>`).join('')}</div>`;
}
async function chatGameTableSendInvite(tableId,userId,btn){
  try{
    const d=await post('/api/games/tables/'+tableId+'/invite',{userId});
    if(d&&d.bot){closeChatGameTable();startBotGame(d.game,'normal');return;}
    if(btn){btn.disabled=true;btn.lastElementChild.textContent=L('وصلته الدعوة ✓','Invited ✓','Invitado ✓');}
  }catch(e){toast(e.message);}
}

function openComposerPlus(target,id,cid){
  const item=(label,fn)=>`<button type="button" class="cp-action" onclick="${fn}">${label}</button>`;
  openSheet(`<div class="cp-actions">
  ${item(L('ستايل فقاعة الشات','Chat Bubble Style','Estilo de burbuja'),`openComposerBubble('${target}',${id},${cid||'null'})`)}
  ${item(L('المعرض','Gallery','Galería'),`openComposerGallery('${target}',${id},${cid||'null'})`)}
  ${item('① '+L('صورة أو فيديو عرض مرة واحدة','View once photo or video','Foto o video de una vista'),`closeSheet();composerViewOnce('${target}',${id},${cid||'null'})`)}
  ${target==='room'?item(L('إنشاء تصويت','Create poll','Crear encuesta'),`openChatPollCreate('${target}',${id},${cid||'null'})`):''}
  ${item(L('ألعاب مصغرة','Mini-games','Minijuegos'),`openChatMiniGames('${target}',${id},${cid||'null'})`)}
  </div>
  <button type="button" class="cp-cancel" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar')}</button>`,'composer-plus-sheet');
}
function openComposerGallery(target,id,cid){
  const item=(label,fn)=>`<button type="button" class="cp-action" onclick="${fn}">${label}</button>`;
  openSheet(`<div class="cp-actions">
  ${item(L('كاميرا','Camera','Cámara'),`closeSheet();composerCamera('${target}',${id},${cid||'null'})`)}
  ${item(L('الصور','Photos','Fotos'),`attachComposerImage('${target}',${id},${cid||'null'});closeSheet()`)}
  ${item(L('المقاطع','Clips','Clips'),`closeSheet();attachComposerVideo('${target}',${id},${cid||'null'})`)}
  </div>
  <button type="button" class="cp-cancel" onclick="openComposerPlus('${target}',${id},${cid||'null'})">${L('رجوع','Back','Atrás')}</button>`,'composer-plus-sheet');
}
function openComposerBubble(target,id,cid){
  if(target==='room')openRoomBubble(id,cid,true);
  else if(target==='group')openGroupBubble(id,true);
  else openDmBubble(id,cid,true);
}
async function openGroupBubble(groupId,fromChat=false){
  await ensureCatalog('store');
  const prefs=(pgSettingsData&&pgSettingsData.groupId===groupId?pgSettingsData.prefs:(chatState&&chatState.target==='group'&&chatState.id===groupId?chatState.myPrefs:null))||{};
  bubblePickCtx={kind:'group',groupId,cid:null,fromChat,cur:prefs.bubble||'',color:prefs.bubbleColor||'#2ea6ff',changed:false,showColors:false,showNote:false};
  renderBubblePickPage();
}
function composerCamera(target,id,cid){
  const inp=document.createElement('input');
  inp.type='file';inp.accept='image/*';inp.setAttribute('capture','environment');
  inp.onchange=async()=>{if(!inp.files[0])return;
    try{const shot=await fileToDataUrl(inp.files[0],1600);openImageEditor([shot],async edited=>{await sendChatImage(edited[0],{target,id,cid:cid||null});});}
    catch(e){toast(L('تعذر قراءة الصورة','Could not read the image'));}};
  inp.click();
}
function composerViewOnce(target,id,cid){
  pickMedia(media=>sendViewOnce(media,{target,id,cid:cid||null}));
}
async function sendViewOnce(media,ctx){
  const st=ctx; if(!st||!media)return;
  const kind=String(media).startsWith('data:video/')?'video':'photo';
  const payload={type:'view-once',media,kind,quoteId:quoteMsg?quoteMsg.id:null};
  clearQuote();closeStickerPanel();
  if(chatState&&chatState.target===st.target&&chatState.id===st.id){
    try{await sendChatPayload(payload,{type:'view-once',body:kind==='video'?'فيديو عرض مرة واحدة':'صورة عرض مرة واحدة',viewOnce:{kind,viewed:false,views:0}});}
    catch(e){/* failed bubble stays with retry */}
    return;
  }
  try{await post(chatEndpoint(st.target,st.id),{...payload,communityId:st.cid||undefined});
    await reopenChat(st);
  }catch(e){toast(e.message);}
}
function viewOnceHtml(m){
  const vo=m.viewOnce||{kind:'photo',viewed:false,views:0};
  const mine=m.authorId===me.id;
  const label=vo.kind==='video'?L('فيديو عرض مرة واحدة','View once video','Video de una vista')
    :L('صورة عرض مرة واحدة','View once photo','Foto de una vista');
  if(!mine&&vo.viewed)
    return `<span class="view-once-btn opened"><span class="vo-ic">①</span><span>${label} · ${L('انفتحت','Opened','Abierta')}</span></span>`;
  const sub=mine?(vo.views?L('انفتحت','Opened','Abierta')+' · '+vo.views:L('لسّا ما انفتحت','Not opened yet','Aún sin abrir')):L('اضغط للعرض','Tap to view','Toca para ver');
  return `<button type="button" class="view-once-btn" onclick="event.stopPropagation();openViewOnce(${m.id})"><span class="vo-ic">①</span><span>${label}<br><small>${sub}</small></span></button>`;
}
async function openViewOnce(mId){
  let d;
  try{d=await post('/api/messages/'+mId+'/view-once',{});}
  catch(e){toast(e.message||L('انفتحت خلاص','Already opened','Ya se abrió'));
    const m=chatState?chatState.messages.find(x=>x.id===mId):null;
    if(m&&m.viewOnce){m.viewOnce.viewed=true;const row=document.getElementById('msg-'+mId);
      if(row)row.outerHTML=safeMsgRow(m,chatState.target==='room'?chatState.id:null,chatState.cid,{dm:chatState.target==='dm'});}
    return;}
  d.media=String(d.media||'').replace(/^vo:/,'');
  const v=document.createElement('div');v.className='vo-viewer';v.id='voViewer';
  v.innerHTML=`<button class="vo-close" aria-label="${L('إغلاق','Close')}">✕</button>`
    +(d.kind==='video'?`<video src="${d.media}" controls autoplay playsinline></video>`
      :`<img decoding="async" src="${d.media}" alt="">`)
    +`<div class="vo-tag">① ${L('عرض مرة واحدة','View once','Una vista')}</div>`;
  const close=()=>{
    v.remove();document.removeEventListener('keydown',esc);
    const m=chatState?chatState.messages.find(x=>x.id===mId):null;
    if(m){m.viewOnce={...(m.viewOnce||{}),kind:d.kind,viewed:true,views:d.views||((m.viewOnce||{}).views||0)};
      const row=document.getElementById('msg-'+mId);
      if(row)row.outerHTML=safeMsgRow(m,chatState.target==='room'?chatState.id:null,chatState.cid,{dm:chatState.target==='dm'});}
  };
  const esc=e=>{if(e.key==='Escape')close();};
  v.addEventListener('click',e=>{if(e.target===v||e.target.closest('.vo-close'))close();});
  document.addEventListener('keydown',esc);
  document.body.appendChild(v);
}
let chatPollDraft=null;
function openChatPollCreate(target,id,cid){
  if(target!=='room')return; /* polls are public-room only, never DMs */
  chatPollDraft={target,id,cid:cid||null,hours:1};
  openSheet(`<div class="cp-create"><h3>${L('إنشاء تصويت','Create poll','Crear encuesta')}</h3>
  <label>${L('السؤال','Question','Pregunta')}</label>
  <input id="cpQuestion" maxlength="200" placeholder="${L('وش نلعب الليلة؟','What shall we play tonight?','¿Qué jugamos esta noche?')}">
  <label>${L('الخيارات','Options','Opciones')}</label>
  <div id="cpOptions">
    <input class="cp-option" maxlength="80" placeholder="${L('الخيار 1','Option 1','Opción 1')}" style="margin-bottom:6px">
    <input class="cp-option" maxlength="80" placeholder="${L('الخيار 2','Option 2','Opción 2')}">
  </div>
  <button type="button" class="cp-add" id="cpAdd" onclick="addChatPollOption()">${L('إضافة خيار','Add option','Añadir opción')}</button>
  <label>${L('مدة التصويت','Poll duration','Duración')}</label>
  <div class="cp-durs">
    <button type="button" class="cp-dur on" data-h="1" onclick="setChatPollHours(1,this)">${L('ساعة','1 hour','1 hora')}</button>
    <button type="button" class="cp-dur" data-h="6" onclick="setChatPollHours(6,this)">${L('6 ساعات','6 hours','6 horas')}</button>
    <button type="button" class="cp-dur" data-h="24" onclick="setChatPollHours(24,this)">${L('يوم','1 day','1 día')}</button>
  </div>
  <button type="button" class="cp-publish" onclick="publishChatPoll()">${L('نشر التصويت','Publish poll','Publicar encuesta')}</button>
  <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar')}</button></div>`);
  const q=$('#cpQuestion');if(q)setTimeout(()=>q.focus(),60);
}
function addChatPollOption(){
  const box=$('#cpOptions');if(!box)return;
  const n=box.querySelectorAll('.cp-option').length;
  if(n>=6)return;
  const inp=document.createElement('input');
  inp.className='cp-option';inp.maxLength=80;inp.style.marginTop='6px';
  inp.placeholder=L('الخيار ','Option ','Opción ')+(n+1);
  box.appendChild(inp);inp.focus();
  if(n+1>=6){const b=$('#cpAdd');if(b)b.style.display='none';}
}
function setChatPollHours(h,btn){
  if(chatPollDraft)chatPollDraft.hours=h;
  document.querySelectorAll('.cp-dur').forEach(b=>b.classList.toggle('on',+b.dataset.h===h));
}
async function publishChatPoll(){
  const d=chatPollDraft;if(!d)return;
  const question=($('#cpQuestion')||{}).value||'';
  const seen=new Set(),options=[];
  for(const i of document.querySelectorAll('#cpOptions .cp-option')){
    const o=i.value.replace(/[\u200B-\u200F\uFEFF]/g,'').replace(/\s+/g,' ').trim();
    if(!o)continue;
    const key=o.normalize('NFC').toLowerCase();
    if(seen.has(key)){toast(duplicatePollOptionsMsg());return;}
    seen.add(key);options.push(o);
  }
  if(!question.trim()){toast(L('اكتب سؤال التصويت','Write the poll question','Escribe la pregunta'));return;}
  if(options.length<2){toast(L('التصويت يحتاج خيارين مختلفين على الأقل','A poll needs at least two different options','La encuesta necesita al menos dos opciones distintas'));return;}
  closeSheet();
  const payload={type:'poll',question:question.trim(),options,durationHours:d.hours};
  const optimistic={type:'poll',body:question.trim(),
    poll:{question:question.trim(),options,counts:options.map(()=>0),total:0,myVote:-1,
      endsAt:Date.now()+d.hours*3600e3,closed:false,winners:[]}};
  try{
    if(chatState&&chatState.target===d.target&&chatState.id===d.id)
      await sendChatPayload(payload,optimistic);
    else{
      await post(chatEndpoint(d.target,d.id),{...payload,communityId:d.cid||undefined});
      if(d.target==='room')await openRoom(d.id,d.cid);else await openDM(d.id,dmContext);
    }
  }catch(e){/* failed bubble stays with retry when in-chat */}
}
/* ===== Chat engine + image/voice editors: lazy chunk ===== /* (chat media editors in chat-chunk) */
/* Room / DM / private-group settings pages: lazy chunk. Shared state
   (roomInfoData, curRoomFx, settings data) stays here; openDM and
   openPrivateGroup stay because chat entry calls them everywhere. */
let __roomInfoChunkPromise=null;
function loadRoomInfoChunk(){
  if(window.__roomInfoChunk)return Promise.resolve(window.__roomInfoChunk);
  if(!__roomInfoChunkPromise)__roomInfoChunkPromise=loadLazyChunk('/chunk/roominfo.js?v=1','__roomInfoChunk',{retry:()=>loadRoomInfoChunk()})
    .catch(e=>{__roomInfoChunkPromise=null;throw e;});
  return __roomInfoChunkPromise;
}
async function openRoomInfo(roomId,cid){const c=await loadRoomInfoChunk();return c.openRoomInfo(roomId,cid);}
async function openRoomSearch(roomId,cid){const c=await loadRoomInfoChunk();return c.openRoomSearch(roomId,cid);}
async function openDmSettings(userId,cid=null){const c=await loadRoomInfoChunk();return c.openDmSettings(userId,cid);}
async function openPrivateGroupSettings(groupId){const c=await loadRoomInfoChunk();return c.openPrivateGroupSettings(groupId);}
async function openDmInviteDialog(userId,cid){const c=await loadRoomInfoChunk();return c.openDmInviteDialog(userId,cid);}
async function dmInviteAction(userId,cid,action,btn){const c=await loadRoomInfoChunk();return c.dmInviteAction(userId,cid,action,btn);}
async function renderBubblePickPage(){const c=await loadRoomInfoChunk();return c.renderBubblePickPage();}
async function openRoomBubble(id,cid,fromChat){const c=await loadRoomInfoChunk();return c.openRoomBubble(id,cid,fromChat);}
async function openDmBubble(id,cid,fromChat){const c=await loadRoomInfoChunk();return c.openDmBubble(id,cid,fromChat);}
let roomInfoData=null;
let curRoomFx=null;
let bubblePickCtx=null;
let dmSettingsData=null;
function dmInviteHtml(o,inv,ctxCid,commName){
  const scope=o&&o.isAiBot?L('شات واحد بكل المجتمعات والعالمي','One chat in every community and global','Un solo chat en todas las comunidades y global')
    :ctxCid?L('محادثة خاصة بمجتمع ','Private chat in ','Chat privado en ')+esc(commName||'')
    :L('محادثة خاصة عالمية','Global private chat','Chat privado global');
  const head=`<div class="dm-invite-card">${avatar(o,84)}
    <h3>${nameTextHtml(o)}</h3><span class="dm-invite-scope">${scope}</span>`;
  const act=a=>`dmInviteAction(${o.id},${ctxCid||'null'},'${a}',this)`;
  const msgBox=inv.message?`<div class="dm-invite-msg"><small>${inv.mine?L('رسالة دعوتك','Your invitation message','Tu mensaje de invitación'):L('رسالة الدعوة','Invitation message','Mensaje de invitación')}</small><div>${esc(inv.message)}</div></div>`:'';
  const sendBtn=label=>`<div class="dm-invite-btns"><button class="btn green" onclick="openDmInviteDialog(${o.id},${ctxCid||'null'})">${label}</button></div>`;
  if(inv.status==='pending'&&!inv.mine)return head+`
    <p>${L('يدعوك لمحادثة خاصة هنا، ورسائله تحت. إذا قبلت تقدرون تسولفون، وإذا رفضت تنقفل المحادثة.','They invite you to a private chat here; their messages are below. Accept to start chatting, or decline and it closes.','Te invita a un chat privado aquí; sus mensajes están abajo. Acepta para chatear o rechaza y se cerrará.')}</p>
    <div class="dm-invite-btns"><button class="btn green" onclick="${act('accept')}">${L('قبول','Accept','Aceptar')}</button>
    <button class="btn red" onclick="${act('decline')}">${L('رفض','Decline','Rechazar')}</button></div></div>`;
  if(inv.status==='pending'&&inv.mine)return head+`
    <div class="dm-invite-wait">${icon('clock',17)} ${L('أرسلت الدعوة — بانتظار القبول','Invitation sent — waiting for acceptance','Invitación enviada: esperando aceptación')}</div>
    <p>${L('تقدر ترسل رسائل من الحين، وهو يشوفها ويقرر يقبل أو يرفض.','You can send messages now; they will see them and decide to accept or decline.','Ya puedes enviar mensajes; los verá y decidirá si acepta o rechaza.')}</p>
    <div class="dm-invite-btns"><button class="btn" onclick="${act('cancel')}">${L('إلغاء الدعوة','Cancel invitation','Cancelar invitación')}</button></div></div>`;
  if(inv.status==='declined'&&inv.mine){
    const canRetry=!inv.retryAt||Date.now()>=inv.retryAt;
    return head+`<p>${L('انرفضت دعوة المحادثة.','The chat invitation was declined.','La invitación fue rechazada.')}</p>
    ${canRetry?sendBtn(L('إرسال دعوة جديدة','Send a new invitation','Enviar otra invitación'))
      :`<div class="dm-invite-wait">${icon('clock',17)} ${L('تقدر ترسل دعوة جديدة بعد يوم من الرفض','You can send a new invitation a day after the decline','Podrás enviar otra invitación un día después del rechazo')}</div>`}</div>`;}
  if(inv.status==='declined'&&!inv.mine)return head+`
    <p>${L('رفضت دعوته قبل. إذا غيّرت رأيك أرسل دعوة من عندك.','You declined their invitation. Send one of your own if you changed your mind.','Rechazaste su invitación. Envía una tuya si cambiaste de opinión.')}</p>
    ${sendBtn(L('إرسال دعوة','Send invitation','Enviar invitación'))}</div>`;
  return head+`
    <p>${L('ما بدأت محادثة خاصة هنا بعد. أرسل دعوة وادخل المحادثة واكتب من الحين، وهو يشوف رسائلك ويقرر يقبل أو يرفض — بهذا النطاق بس.','No private chat here yet. Send an invitation, enter the chat and write right away; they will see your messages and decide to accept or decline — in this scope only.','Aún no hay chat privado aquí. Envía una invitación, entra al chat y escribe ya; verá tus mensajes y decidirá si acepta o rechaza, solo en este ámbito.')}</p>
    ${sendBtn(L('إرسال دعوة محادثة','Send chat invitation','Enviar invitación de chat'))}</div>`;
}
function dmInviteBannerHtml(o,inv,ctxCid,commName){
  const scope=o&&o.isAiBot?L('شات واحد بكل المجتمعات والعالمي','One chat in every community and global','Un solo chat en todas las comunidades y global')
    :ctxCid?L('محادثة خاصة بمجتمع ','Private chat in ','Chat privado en ')+esc(commName||'')
    :L('محادثة خاصة عالمية','Global private chat','Chat privado global');
  const act=a=>`dmInviteAction(${o.id},${ctxCid||'null'},'${a}',this)`;
  const msgBox=inv.message?`<div class="dm-invite-msg"><small>${inv.mine?L('رسالة دعوتك','Your invitation message','Tu mensaje de invitación'):L('رسالة الدعوة','Invitation message','Mensaje de invitación')}</small><div>${esc(inv.message)}</div></div>`:'';
  if(inv.mine)return `<div class="dm-invite-banner"><span class="dm-invite-scope" style="margin-top:0">${scope}</span>
    <div class="dm-invite-wait">${icon('clock',17)} ${L('أرسلت الدعوة — بانتظار القبول','Invitation sent — waiting for acceptance','Invitación enviada: esperando aceptación')}</div>
    <p>${L('تقدر ترسل رسائل من الحين، وهو يشوفها ويقرر يقبل أو يرفض.','You can send messages now; they will see them and decide to accept or decline.','Ya puedes enviar mensajes; los verá y decidirá si acepta o rechaza.')}</p>
    <div class="dm-invite-btns"><button class="btn" onclick="${act('cancel')}">${L('إلغاء الدعوة','Cancel invitation','Cancelar invitación')}</button></div></div>`;
  return `<div class="dm-invite-bar dm-accept-center"><span class="txt">${nameTextHtml(o)} ${L('يطلب محادثة معك','requests a chat with you','quiere chatear contigo')}</span>
    <div class="dm-accept-btns"><button class="btn green" onclick="${act('accept')}">${L('قبول','Accept','Aceptar')}</button>
    <button class="btn red" onclick="${act('decline')}">${L('رفض','Decline','Rechazar')}</button></div></div>`;
}
function isAiBotDm(userId){return !!(boot&&boot.aiBot&&+boot.aiBot.id===+userId);}
async function openDM(userId,context=null,highlightId=null){
  await loadChatChunk();
  clearTimers();quoteMsg=null;
  if(isCommunityLocked()&&(!context||!context.cid))context={cid:lockedCommunityId,returnTo:context&&context.returnTo||null};
  dmContext=context&&context.cid?{cid:context.cid,returnTo:context.returnTo||null}:null;
  /* Ai Ruckus has one private chat everywhere: the community is only
     navigation context (back returns there); the chat scope is global. */
  const navCid=dmContext?dmContext.cid:null;
  const botDm=isAiBotDm(userId);
  const ctxCid=botDm?null:navCid;
  /* A DM in a community context (push / alerts) enters that community
     first, like openRoom does — otherwise the global bottom bar stays
     over the composer and back leaves the community. */
  if(navCid&&!isCommunityLocked()){
    const comm=((boot&&boot.communities)||[]).find(x=>x.id===navCid);
    if(comm)enterCommunityMode(comm);
  }
  const returnTo=dmContext?dmContext.returnTo:null;
  recordScreen({type:'dm',cid:navCid,uid:userId,returnTo});
  const st=chatInitState('dm',userId,ctxCid);
  const q=(highlightId?'?around='+highlightId+'&limit=80&read=0':'?limit=80')+(ctxCid?'&communityId='+ctxCid:'');
  let d;try{d=await api('/api/dms/'+userId+q+chatPresenceQuery());}catch(e){if(chatState===st)cleanupChat();toast(e.message||L('تعذر فتح المحادثة الخاصة','Could not open the private chat','No se pudo abrir el chat privado','Não foi possível abrir o chat privado','Не удалось открыть личный чат'));return;}
  const o=d.other;
  if(chatState!==st)return;
  st.other=o;st.myPrefs=d.myPrefs||{};st.mentionMembers=d.mentionMembers||[];st.invite=d.invite||{status:'accepted'};chatApplyPage(st,d,'initial');
  const dmComm=navCid?((curComm&&curComm.id===navCid)?curComm:((boot&&boot.communities)||[]).find(x=>x.id===navCid)):null;
  view.innerHTML=`<div class="chat-screen">${chatBgLayerHtml((d.myPrefs&&d.myPrefs.background)||'',dmComm)}
  <div class="dm-head">
    <div class="chat-head"><button class="chat-head-btn" onclick="navBack()" aria-label="${L('عودة','Back')}">${icon('back',26)}</button>
    <button class="chat-avatar-btn" title="عرض البروفايل" onclick="openChatProfile(${o.id},${navCid||'null'},${returnToArg(returnTo)})">${avatar(o,44)}</button>
    <div class="chat-head-main chat-name-link" onclick="openChatProfile(${o.id},${navCid||'null'},${returnToArg(returnTo)})"><div class="chat-head-title">${nameTextHtml(o)}${chatNameBadge(o)}</div><div class="chat-head-sub" id="dmPresence">${o.online?L('متصل الآن','Online now'):esc(o.username)}</div></div>
    ${st.invite.status==='accepted'||(st.invite.status==='pending'&&st.invite.mine)?`<button class="chat-head-btn" onclick="openDmSearch(${userId},${navCid||'null'})" title="${L('بحث في المحادثة','Search in conversation')}" aria-label="${L('بحث في المحادثة','Search in conversation')}">${icon('search',24)}</button>
    <button class="chat-head-btn" onclick="openDmSettings(${o.id},${navCid||'null'})" title="${L('إعدادات المحادثة','Chat settings')}" aria-label="${L('إعدادات المحادثة','Chat settings')}">${icon('settings',24)}</button>`:''}</div>
    </div>
  ${!d.blocked&&st.invite.status==='pending'?dmInviteBannerHtml(o,st.invite,navCid,dmComm?dmComm.name:''):''}
  ${!d.blocked&&st.invite.status!=='accepted'&&st.invite.status!=='pending'?`<div class="dm-invite-wrap">${dmInviteHtml(o,st.invite,navCid,dmComm?dmComm.name:'')}</div>`:''}
  <div class="chat-scroll" ${!d.blocked&&st.invite.status!=='accepted'&&st.invite.status!=='pending'?'style="display:none"':''}><p class="muted" style="text-align:center;padding:12px">${L('بداية محادثتك مع','Start of your conversation with')} ${nameTextHtml(o)}${botDm?' — '+L('شات واحد بكل المجتمعات والعالمي','one chat in every community and global','un solo chat en todas las comunidades y global'):ctxCid?' — '+L('محادثة خاصة بهذا المجتمع فقط','private chat for this community only'):L(' — محادثة عالمية',' — global chat')}</p>
  <div id="loadOlderWrap"></div>
  <div class="msgs" id="msgs">${d.blocked?`<div class="card" style="text-align:center">${icon('ban',18)} ${L('المراسلة موقوفة بسبب الحظر.','Messaging is stopped because of a block.')}${o.blockedByMe?`<br><button class="btn green" style="margin-top:9px" onclick="blockUser(${o.id},false)">${L('إلغاء الحظر','Unblock')}</button>`:''}</div>`:''}</div></div>
  <div class="typing-bar" id="typingBar"></div>
  <button class="new-msg-pill" id="newMsgPill" onclick="chatJumpLatest()"></button>
  ${!d.blocked&&st.invite.status==='accepted'&&(st.invite.leftMine||st.invite.leftOther)?`<div class="dm-invite-bar dm-left-bottom"><span class="txt">${st.invite.leftMine?L('غادرت المحادثة','You left the conversation','Saliste de la conversación'):nameTextHtml(o)+' '+L('غادر المحادثة','left the conversation','salió de la conversación')}</span><button class="btn green" onclick="openDmInviteDialog(${o.id},${navCid||'null'})">${L('إرسال دعوة جديدة','Send a new invitation','Enviar otra invitación')}</button></div>`:''}
  ${d.blocked||st.invite.leftMine||st.invite.leftOther||(st.invite.status!=='accepted'&&st.invite.status!=='pending')?'':composerHtml('dm',userId,navCid)}</div>`;
  syncChatHeadSpace();
  if(!d.blocked&&(st.invite.status==='accepted'||st.invite.status==='pending'))chatRenderAll(st);
  if(d.typing)chatSetTyping(st,d.typing);
  bindChatComposer(st);
  if(highlightId){
    const el=document.getElementById('msg-'+highlightId);
    if(el){el.classList.add('hl');st.atBottom=false;
      setTimeout(()=>el.scrollIntoView({block:'center'}),30);}
    chatUpdatePill(st);
  }else{
    st.atBottom=true;chatScrollBottom(false);
    requestAnimationFrame(()=>{if(chatState===st&&st.atBottom)chatScrollBottom(false);});
    setTimeout(()=>{if(chatState===st&&st.atBottom)chatScrollBottom(false);},160);
  }
  st.pollHandle=every(2500,()=>pollChat());
}

function pgDisplayName(g){
  return g.name||g.members.filter(m=>m.id!==me.id).map(m=>memberDisplayName(m)).slice(0,3).join(L('، ',', '))||L('قروب خاص','Private group','Grupo privado');
}
async function openPrivateGroup(groupId,highlightId=null){
  await loadChatChunk();
  clearTimers();quoteMsg=null;
  recordScreen({type:'group',gid:groupId});
  const st=chatInitState('group',groupId,null);
  const q=highlightId?'?around='+highlightId+'&limit=80&read=0':'?limit=80';
  let d;try{d=await api('/api/private-groups/'+groupId+q+chatPresenceQuery());}
  catch(e){if(chatState===st)cleanupChat();toast(e.message||L('تعذر فتح القروب','Could not open the group','No se pudo abrir el grupo','Não foi possível abrir o grupo','Не удалось открыть группу'));return;}
  if(chatState!==st)return;
  const g=d.group;st.group=g;st.myPrefs=d.myPrefs||{};st.mentionMembers=d.mentionMembers||[];
  chatApplyPage(st,d,'initial');
  const active=g.myStatus==='owner'||g.myStatus==='member';
  const faces=g.members.filter(m=>m.id!==me.id).slice(0,3);
  view.innerHTML=`<div class="chat-screen">${chatBgLayerHtml((st.myPrefs&&st.myPrefs.background)||'',null)}
  <div class="dm-head">
    <div class="chat-head"><button class="chat-head-btn" onclick="navBack()" aria-label="${L('عودة','Back')}">${icon('back',26)}</button>
    <button class="chat-avatar-btn" onclick="openPrivateGroupSettings(${g.id})"><span class="avatars-over" style="display:inline-flex">${faces.map(m=>avatar(m,34)).join('')||icon('users',24)}</span></button>
    <div class="chat-head-main chat-name-link" onclick="openPrivateGroupSettings(${g.id})"><div class="chat-head-title">${esc(pgDisplayName(g))}</div>
    <div class="chat-head-sub">${L('قروب خاص','Private group','Grupo privado')} • ${g.memberCount} ${L('أعضاء','members','miembros')}${g.invitedCount?' • '+g.invitedCount+' '+L('مدعو','invited','invitados'):''}</div></div>
    ${active?`<button class="chat-head-btn" onclick="openPrivateGroupSearch(${g.id})" title="${L('بحث في المحادثة','Search in conversation')}" aria-label="${L('بحث في المحادثة','Search in conversation')}">${icon('search',24)}</button>
    <button class="chat-head-btn" onclick="openPrivateGroupSettings(${g.id})" title="${L('إعدادات القروب','Group settings','Ajustes del grupo')}" aria-label="${L('إعدادات القروب','Group settings','Ajustes del grupo')}">${icon('settings',24)}</button>`:''}</div>
    </div>
  ${g.myStatus==='invited'?`<div class="dm-invite-wrap"><div class="card" style="text-align:center">
    <b>${L('دعوة لقروب خاص','Private group invitation','Invitación a grupo privado')}</b>
    <p class="muted" style="line-height:1.9">${esc(pgDisplayName(g))} — ${g.memberCount} ${L('أعضاء','members','miembros')}</p>
    <div class="row" style="gap:8px"><button class="btn green grow" onclick="respondPrivateGroupInvite(${g.id},true)">${L('قبول','Accept','Aceptar')}</button>
    <button class="btn grow" style="background:#fee2e2;color:#b91c1c" onclick="respondPrivateGroupInvite(${g.id},false)">${L('رفض','Decline','Rechazar')}</button></div>
  </div></div>`:''}
  <div class="chat-scroll"><p class="muted" style="text-align:center;padding:12px">${L('قروب خاص للأصدقاء والمتابعين فقط','Private group for friends and followers only','Grupo privado solo para amigos y seguidores')}</p>
  <div id="loadOlderWrap"></div>
  <div class="msgs" id="msgs"></div></div>
  <div class="typing-bar" id="typingBar"></div>
  <button class="new-msg-pill" id="newMsgPill" onclick="chatJumpLatest()"></button>
  ${active?composerHtml('group',groupId,null):''}</div>`;
  syncChatHeadSpace();
  chatRenderAll(st);
  if(d.typing)chatSetTyping(st,d.typing);
  bindChatComposer(st);
  if(highlightId){
    const el=document.getElementById('msg-'+highlightId);
    if(el){el.classList.add('hl');st.atBottom=false;
      setTimeout(()=>el.scrollIntoView({block:'center'}),30);}
    chatUpdatePill(st);
  }else{
    st.atBottom=true;chatScrollBottom(false);
    requestAnimationFrame(()=>{if(chatState===st&&st.atBottom)chatScrollBottom(false);});
    setTimeout(()=>{if(chatState===st&&st.atBottom)chatScrollBottom(false);},160);
  }
  st.pollHandle=every(2500,()=>pollChat());
}
async function respondPrivateGroupInvite(groupId,accept){
  try{
    await post('/api/private-groups/'+groupId+'/invite-response',{accept});
    toast(accept?L('انضممت للقروب','Joined the group','Te uniste al grupo'):L('رفضت الدعوة','Invitation declined','Invitación rechazada'));
    await refreshMyChats().catch(()=>{});
    if(accept)openPrivateGroup(groupId);else{tab='chats';renderChats(true);}
  }catch(e){toast(e.message);}
}
/* Private-group settings: same page shape as DM settings (head,
   member chips + Add, grouped rows, red leave button). */
let pgSettingsData=null;
function liveCard(l){
  return `<div class="card" onclick="${l.communityId&&isPreviewing(l.communityId)?`showPreviewJoinPrompt(${l.communityId})`:((l.type==='screen'||l.type==='voice')&&l.roomId?`openRoom(${l.roomId},${l.communityId})`:`openLive(${l.id})`)}" style="cursor:pointer">
   <div class="row"><span class="live-tag">LIVE</span><b class="grow">${esc(l.title)}</b>
   <span class="muted">${l.type==='voice'?icon('mic',16)+' صوتية':l.type==='video'?icon('video',16)+' فيديو/شاشة':icon('film',16)+' مشاهدة'} • ${l.participants.length} حاضر</span></div>
   <div class="avatars-over" style="margin-top:8px">${l.participants.slice(0,8).map(p=>avatar(p.user,32)).join('')}</div></div>`;
}
/* Live / screening / voice rooms: lazy chunk, fetched only when a
   live is opened or a room actually has a live session. All live
   state declarations stay here (chat guards read them); the panel
   stubs check for a real session before loading, and the dock/voice
   cleanup stubs are no-ops until the chunk has loaded. */
let __liveChunkPromise=null;
function loadLiveChunk(){
  if(window.__liveChunk)return Promise.resolve(window.__liveChunk);
  if(!__liveChunkPromise)__liveChunkPromise=loadLazyChunk('/chunk/live.js?v=1','__liveChunk',{retry:()=>loadLiveChunk()})
    .catch(e=>{__liveChunkPromise=null;throw e;});
  return __liveChunkPromise;
}
async function openLive(id){const c=await loadLiveChunk();return c.openLive(id);}
async function openGoLive(cid,dmUserId){const c=await loadLiveChunk();return c.openGoLive(cid,dmUserId);}
async function openStartLiveSheet(ctx){const c=await loadLiveChunk();return c.openStartLiveSheet(ctx);}
async function startLive(type,cid){const c=await loadLiveChunk();return c.startLive(type,cid);}
async function scrRoomPanel(r,cid,force){
  if(window.__liveChunk)return window.__liveChunk.scrRoomPanel(r,cid,force);
  const bar=document.getElementById('roomScreenBar');if(!bar||!r)return;
  if(!(r.live&&r.live.screen)){if(bar.innerHTML)bar.innerHTML='';syncLiveHeadBars(r);return;}
  const c=await loadLiveChunk();return c.scrRoomPanel(r,cid,force);
}
async function voiceRoomPanel(r,cid,force){
  if(window.__liveChunk)return window.__liveChunk.voiceRoomPanel(r,cid,force);
  const bar=document.getElementById('roomVoiceBar');if(!bar||!r)return;
  if(!(r.live&&r.live.voice)){if(bar.innerHTML)bar.innerHTML='';syncLiveHeadBars(r);return;}
  const c=await loadLiveChunk();return c.voiceRoomPanel(r,cid,force);
}
async function scrLiveMenu(){const c=await loadLiveChunk();return c.scrLiveMenu();}
async function voiceLiveMenu(id,roomId,cid){const c=await loadLiveChunk();return c.voiceLiveMenu(id,roomId,cid);}
function leaveLive(id){if(window.__liveChunk)return window.__liveChunk.leaveLive(id);}
function stopVoice(){if(window.__liveChunk)return window.__liveChunk.stopVoice();}
function scrDockSetMode(m){if(window.__liveChunk)return window.__liveChunk.scrDockSetMode(m);}
function voiceDockSync(){if(window.__liveChunk)return window.__liveChunk.voiceDockSync();}
function scrDockClear(){if(window.__liveChunk)return window.__liveChunk.scrDockClear();}
let liveSheetState=null;
let scrState=null;
let rtc={pcs:{},stream:null,videoStream:null,remoteVideoStream:null,remoteVideoPeerId:0,liveId:null,muted:true,hand:false,makingOffer:{},iceQueue:{},audioEls:{},iceServers:null,icePromise:null,pcPromises:{},micPromise:null,pollInt:null,presenceAt:0,seenSignals:new Set()};
let scrLiveCache=null;
let scrPlayerMuted=true,scrYtState=null,scrYtCurrentTime=null;
let scrEndedGuard='';
let scrRoomJoinedId=0,scrRoomFetchAt=0,scrRoomSig='';const scrLeftLiveIds=new Set();let scrJoinErrorShownId=0;
let scrDockMode='hidden',scrDockLiveId=0,scrDockWantRoom=false,scrDockPollInt=null,scrDockPresenceAt=0,scrDockPos=null,scrDockDraggedAt=0;
let scrTimerInt=null,scrSummaryShownId=0;
let voiceLiveCache=null,voiceRoomSig='',voiceFetchAt=0,voicePromptShownId=0,voicePresenceAt=0;
let voiceSummaryShownId=0;
function noteTextColor(color){
  const m=String(color||'').trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if(!m)return '#000';
  let h=m[1];if(h.length===3)h=h.split('').map(c=>c+c).join('');
  const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);
  return (0.299*r+0.587*g+0.114*b)<128?'#fff':'#000';
}
function noteBubble(note,onclick){
  const n=note||{text:'',color:'#ffffff'};
  const bg=n.color||'#fff';
  return `<span class="note-bubble" style="background:${esc(bg)};color:${noteTextColor(bg)}" ${onclick?`onclick="${onclick}"`:''}>${esc(n.text||L('النوت','Note'))}</span>`;
}
function lastSeenLabel(ts){if(!ts)return '';
  return L('آخر ظهور ','Last seen ','Última vez ','Visto por último ','Был(а) ')+relTimeText(ts,{daysOnly:true});}
/* Profile visitors (owner-only eye under the profile •••) */
let profileVisitSent={};
function recordProfileVisit(uid,cid=null){
  if(!uid||!me||uid===me.id)return;
  const t=Date.now(),key=uid+':'+(cid||'global');
  if(t-(profileVisitSent[key]||0)<60000)return;
  profileVisitSent[key]=t;
  post('/api/profile/visit',{userId:uid,communityId:cid||null}).catch(()=>{});
}
/* The badge is NEW visitors since the owner last opened the list
   today — not today's total, which sat there like a permanent unread
   notification and came back on every render after opening. The
   seen-today count is kept per scope+day on this device; opening the
   list marks today's total as seen, so only genuinely new visitors
   re-light the badge. */
function visitorsSeenKey(cid){
  const d=new Date();
  return 'rk-visitors-seen:'+(cid||'global')+':'+d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
}
function visitorsUnseenToday(today,cid){
  today=Math.max(0,+today||0);
  let seen=0;
  try{seen=+localStorage.getItem(visitorsSeenKey(cid))||0;}catch(e){}
  return Math.max(0,today-seen);
}
function visitorsMarkSeen(today,cid){
  try{localStorage.setItem(visitorsSeenKey(cid),String(Math.max(0,+today||0)));}catch(e){}
}
function profileVisitorsBtn(count,cls='',cid=null){
  const today=Math.max(0,+count||0),unseen=visitorsUnseenToday(today,cid);
  const label=L('زوار بروفايلي: '+today+' اليوم'+(unseen?'، '+unseen+' جدد ما شفتهم':''),
    'My profile visitors: '+today+' today'+(unseen?', '+unseen+' new unseen':''),
    'Visitantes de mi perfil: '+today+' hoy'+(unseen?', '+unseen+' nuevos sin ver':''),
    'Visitantes do meu perfil: '+today+' hoje'+(unseen?', '+unseen+' novos não vistos':''),
    'Посетители профиля: '+today+' сегодня'+(unseen?', '+unseen+' новых':''));
  return `<button type="button" class="profile-visitors-btn ${cls}" data-profile-visitors data-visitors-scope="${cid||'global'}" data-visitors-today="${today}" aria-label="${label}" title="${label}" onclick="openProfileVisitors(${cid||'null'})">${icon('eye-visitor',24)}${unseen?`<span class="profile-visitors-count">${unseen>99?'99+':unseen}</span>`:''}</button>`;
}
function visitTimeLabel(ts){
  if(!ts)return '';
  return relTimeText(ts,{daysOnly:true});
}
function rkpHead(title,badgeCls,iconName,iconColor){
  return `<div class="rkp-handle" aria-hidden="true"></div><div class="rkp-head start"><span class="rkp-badge lg ${badgeCls}" aria-hidden="true">${icon(iconName,24,iconColor)}</span><h3 class="rkp-title">${title}</h3><button type="button" class="rkp-close" aria-label="${L('إغلاق','Close','Cerrar')}" onclick="closeSheet()">${icon('x',16,'#4b5270')}</button></div>`;
}
/* Profile visitors + donations + moderation tools: lazy chunk.
   The hide/reset bars stay here (member profile renders them). */
let __profileToolsChunkPromise=null;
function loadProfileToolsChunk(){
  if(window.__profileToolsChunk)return Promise.resolve(window.__profileToolsChunk);
  if(!__profileToolsChunkPromise)__profileToolsChunkPromise=loadLazyChunk('/chunk/profiletools.js?v=1','__profileToolsChunk',{retry:()=>loadProfileToolsChunk()})
    .catch(e=>{__profileToolsChunkPromise=null;throw e;});
  return __profileToolsChunkPromise;
}
async function openProfileVisitors(cid=null){const c=await loadProfileToolsChunk();return c.openProfileVisitors(cid);}
async function openDonate(uid,cid,postId=null,opts={}){const c=await loadProfileToolsChunk();return c.openDonate(uid,cid,postId,opts);}
async function profileModerationMenu(cid,uid,white){const c=await loadProfileToolsChunk();return c.profileModerationMenu(cid,uid,white);}
async function openEditTitles(cid,uid,fromEditor=false,white=false){const c=await loadProfileToolsChunk();return c.openEditTitles(cid,uid,fromEditor,white);}
async function openWarningStrike(cid,uid,white){const c=await loadProfileToolsChunk();return c.openWarningStrike(cid,uid,white);}
async function openBanConfirm(cid,uid,white){const c=await loadProfileToolsChunk();return c.openBanConfirm(cid,uid,white);}
async function openUnban(cid,uid,from,white){const c=await loadProfileToolsChunk();return c.openUnban(cid,uid,from,white);}
async function openHideProfile(cid,uid,white){const c=await loadProfileToolsChunk();return c.openHideProfile(cid,uid,white);}
async function moderateFromProfile(cid,uid,action){const c=await loadProfileToolsChunk();return c.moderateFromProfile(cid,uid,action);}
function profile2Top({back,isMe,visibility,online,menu,otherMenu,visibilityAction,coverStyle,center,ribbons,stats,lastSeenAt,inviteCount,inviteCountVisible,visitorsToday,visitorsCid,official}){
  const invisible=visibility==='invisible';
  return `<div class="profile2-top${official?' profile2-official':''}" style="${coverStyle}">
    <div class="profile2-bar">
      <button class="profile2-back" aria-label="${L('رجوع','Back')}" onclick="${back}">${icon('back',24)}</button>
      ${isMe?`<button type="button" data-visibility-toggle class="profile2-status ${online&&!invisible?'on':''}" title="${L('حالة ظهورك — اضغط للتبديل','Your visibility — tap to toggle')}" aria-label="${L('تبديل حالة الظهور','Toggle visibility')}" onclick="${visibilityAction}"><i></i>${invisible?L('غير مرئي','Invisible'):L('مرئي','Visible')}</button>
      <button class="profile2-menu" aria-label="${L('خيارات','Options')}" onclick="${menu}">•••</button>`
      :`${!online&&lastSeenAt?`<span class="profile2-status"><i></i>${lastSeenLabel(lastSeenAt)}</span>`:online?`<span class="profile2-status on"><i></i>${L('متصل الآن','Online now')}</span>`:''}`+(otherMenu?`<button type="button" class="profile2-menu other" data-profile-other-menu aria-label="${L('خيارات العضو','Member options')}" onclick="${otherMenu}">•••</button>`:'')}
    </div>
    ${isMe?profileVisitorsBtn(visitorsToday||0,'',visitorsCid||null):''}
    ${inviteCountVisible===true?`<div style="position:absolute;top:calc(54px + var(--sat,0px));inset-inline-end:56px;z-index:2"><span class="profile2-status" style="height:34px;box-sizing:border-box;padding:0 10px;margin:0" title="${L('عدد من دعوتهم','People you invited')}">${icon('users',13)} ${inviteCount||0} ${L('دعوة','invites')}</span></div>`:''}
    <div class="profile2-center">${center}</div>
    ${ribbons?`<div class="profile2-ribbons">${ribbons}</div>`:''}
    ${stats?`<div class="profile2-stats">${stats}</div>`:''}
  </div>`;
}
function profileTitlesHtml(titles,featured){
  const list=Array.isArray(titles)?titles.filter(t=>t&&t.text):[];
  if(!list.length)return '';
  return `<div class="profile2-titles">${list.map(t=>`<span class="profile2-title-chip2" style="background:${esc(t.color||'#00b578')};color:${noteTextColor(t.color||'#00b578')}">${esc(t.text)}</span>`).join('')}</div>`;
}
const coordinatorUnder=(u,center=true)=>{if(!u||u.roleBadgeVisible===false)return '';const coords=[...new Set([...(Array.isArray(u.coordinators)?u.coordinators:[]),...(u.coordinator?[u.coordinator]:[])])];const chips=coords.map(label=>`<span class="name-badge coordinator"><span class="coord-check">✓</span>${esc(label)}</span>`).join('')+(u.supportTeam?`<span class="name-badge support-team">${L('الدعم الفني','Support','Soporte')}</span>`:'');return chips?`<div class="coord-under-row${center?' center':''}">${chips}</div>`:''};
function profile2Center(u,{note,noteClick,level,pct,role,actions,titles,featured,avatarClick}){
  const badge=nameBadge({...u,coordinators:[],coordinator:'',supportTeam:false},role,true);
  return `<div class="profile2-avatar">${(note&&note.text)||noteClick?noteBubble(note||{text:'',color:'#ffffff'},noteClick||''):''}${avatarClick?`<button type="button" class="profile-avatar-tap" title="${L('عرض صورة البروفايل','View profile photo','Ver foto de perfil')}" aria-label="${L('عرض صورة البروفايل','View profile photo','Ver foto de perfil')}" onclick="${avatarClick}">${avatar(u,108,'margin:0 auto',{noDot:true})}</button>`:avatar(u,108,'margin:0 auto',{noDot:true})}</div>
    <div class="profile2-name"><span style="color:${esc(displayNameColor(u))};${styleCss(u.nameStyle)};${effectCss(u.effect)};${profileFontCss(u.fontLocal||u.font)}">${nameTextHtml(u)}</span>${badge}</div>${coordinatorUnder(u)}${u.left?`<div class="left-community-label" style="text-align:center;font-size:calc(12px*var(--fs,1))">${L('غادر المجتمع','Left the community')}</div>`:''}
    <div class="profile2-username" dir="ltr">${esc(u.username||'')}</div>
    ${level&&level.value?`<div class="profile2-level" role="button" tabindex="0" title="${L('الإنجازات والسمعة','Achievements & Reputation')}" aria-label="${L('فتح الإنجازات والسمعة','Open achievements & reputation')}" ${level.onclick?`onclick="${level.onclick}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${level.onclick}}"`:''}>
      <div class="fill" style="width:${Math.max(8,Math.min(100,pct||8))}%"></div>
      <span class="lv-medal">${lvBadge(level.value,26)}</span>
      <span class="lv-text">${L('المستوى '+level.value,'Level '+level.value)}</span>
    </div>`:''}
    ${profileTitlesHtml(titles,featured)}
    <div class="profile2-actions">${actions}</div>`;
}
function streakLabel(n){
  n=Math.max(0,Math.round(+n)||0);
  const ar=n===1?'سلسلة يوم واحد':n===2?'سلسلة يومين'
    :n>=3&&n<=10?`سلسلة ${n} أيام`:`سلسلة ${n} يومًا`;
  return L(ar,`${n} Day Streak`,`${n} días de racha`,
    `${n} dias de sequência`,`Серия ${n} дн.`);
}
function profile2Ribbons(streak,coins,walletAction,donateAction){
  return `<div class="profile2-ribbons-start">${donateAction?`<button type="button" class="donate-coin-btn" title="${L('تبرع بالعملات لهذا الحساب','Donate coins to this account')}" aria-label="${L('تبرع بالعملات لهذا الحساب','Donate coins to this account')}" onclick="${donateAction}"><img decoding="async" src="${RIYAL_COIN}" alt=""></button>`:''}
    <div class="streak-ribbon" title="${L('سلسلة الحضور','Check-in streak')}">${icon('trophy',16)}<span>${streakLabel(streak)}</span></div></div>
    ${walletAction?`<div class="coins-ribbon" role="button" tabindex="0" title="${L('محفظتي','My Wallet')}" aria-label="${L('فتح محفظة العملات','Open coin wallet','Abrir billetera')}" onclick="openWallet('${walletAction}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openWallet('${walletAction}')}"><span class="coin-ic">${icon('coins',18)}</span><span>${coins||0}</span></div>`:''}`;
}
function profile2Stats(rep,following,followers,uid,cid){
  const btn=(kind,count,label)=>uid
    ?`<button type="button" class="profile2-stat-btn" data-follow-stat="${kind}" data-profile-uid="${uid}" aria-label="${L('عرض قائمة ','View list: ')}${label}" onclick="openFollowList(${uid},'${kind}',${cid||'null'})"><b>${count||0}</b><span>${label}</span></button>`
    :`<div><b>${count||0}</b><span>${label}</span></div>`;
  return `<div><b>${rep||0}</b><span>${L('(الشعبية)','(Popularity)')}</span></div>
    ${btn('following',following,L('المتابَعون','Following'))}
    ${btn('followers',followers,L('المتابِعون','Followers'))}`;
}
function songSourceLabel(song){return song?(song.source==='audius'?'Audius':song.source==='spotify'?'Spotify':song.source==='upload'?L('صوتي','My audio','Mi audio','Meu áudio','Моё аудио'):L('أغنية البروفايل','Profile song','Canción del perfil','Música do perfil','Песня профиля')):'';}
function fmtSongTime(sec){sec=Math.max(0,Math.round(+sec||0));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');}
let currentProfileSong=null,currentProfileSongCid=null,profileAudio=null,profileAudioKey='';
function stopProfileAudio(){
  if(profileAudio){try{profileAudio.pause();}catch(e){}profileAudio=null;profileAudioKey='';}
  document.querySelectorAll('[data-song-play]').forEach(b=>{b.innerHTML=icon('play',20);b.setAttribute('aria-label',L('تشغيل الأغنية','Play song','Reproducir canción','Tocar música','Воспроизвести песню'));});
}
function updateSongProgress(){
  const bar=document.querySelector('[data-song-progress]'),time=document.querySelector('[data-song-time]');
  if(!profileAudio||!bar)return;
  const dur=profileAudio.duration||currentProfileSong?.duration||0;
  bar.style.width=(dur?Math.min(100,profileAudio.currentTime/dur*100):0)+'%';
  if(time)time.textContent=fmtSongTime(profileAudio.currentTime)+' / '+fmtSongTime(dur);
}
function playSongAudio(key,url,btn){
  if(profileAudio&&profileAudioKey===key&&!profileAudio.paused){stopProfileAudio();return;}
  stopProfileAudio();
  profileAudio=new Audio(url);profileAudioKey=key;profileAudio.preload='metadata';
  profileAudio.ontimeupdate=updateSongProgress;profileAudio.onloadedmetadata=updateSongProgress;
  profileAudio.onended=()=>{stopProfileAudio();const bar=document.querySelector('[data-song-progress]');if(bar)bar.style.width='0';};
  profileAudio.onerror=()=>{stopProfileAudio();toast(L('تعذر تشغيل الأغنية الآن','Could not play the song right now','No se pudo reproducir la canción ahora','Não foi possível tocar a música agora','Не удалось воспроизвести песню'));};
  if(btn){btn.innerHTML=icon('pause',20);btn.setAttribute('aria-label',L('إيقاف الأغنية','Stop song','Detener canción','Parar música','Остановить песню'));}
  profileAudio.play().catch(()=>{stopProfileAudio();toast(L('تعذر تشغيل الأغنية الآن','Could not play the song right now','No se pudo reproducir la canción ahora','Não foi possível tocar a música agora','Не удалось воспроизвести песню'));});
}
function toggleProfileSong(btn){
  const song=currentProfileSong;if(!song)return;
  if(song.source==='spotify'){
    stopProfileAudio();
    const box=$('#profile-spotify-embed');
    if(box){box.innerHTML=box.innerHTML?'':`<iframe class="spotify-embed" src="${esc(safeHttpsHost(song.embedUrl,'open.spotify.com')||('https://open.spotify.com/embed/track/'+encodeURIComponent(song.id||'')))}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Spotify player"></iframe>`;}
    return;
  }
  if(song.streamUrl)playSongAudio('profile:'+song.source+':'+song.id+':'+song.title,song.streamUrl,btn);
}
function musicNoteIcon(){return `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><rect x="1" y="1" width="46" height="46" rx="13" fill="#eef0f3"/><path d="M19 33.5V14.2l15-3.4v19.7" fill="none" stroke="#12b76a" stroke-width="3.4" stroke-linejoin="round"/><path d="M19 14.2l15-3.4v5.6l-15 3.4Z" fill="#12b76a"/><ellipse cx="14.8" cy="34" rx="5.6" ry="4.1" fill="#12b76a" transform="rotate(-18 14.8 34)"/><ellipse cx="29.8" cy="31" rx="5.6" ry="4.1" fill="#12b76a" transform="rotate(-18 29.8 31)"/></svg>`;}
function profileMusicCard({music,song,isMe,cid}){
  const globalSong=cid==='global';
  currentProfileSong=song||null;currentProfileSongCid=cid||null;
  if(!song){
    if(isMe&&(cid||globalSong))return `<button class="music-card" onclick="openProfileSong(${globalSong?'null':cid})">
      <span class="music-ic">${musicNoteIcon()}</span>
      <span><b>${L('أضف موسيقى لبروفايلك','Add music to your profile','Añade música a tu perfil','Adicione música ao seu perfil','Добавьте музыку в профиль')}</b><span>${L('Audius أو Spotify أو صوتك الخاص','Audius, Spotify or your own audio','Audius, Spotify o tu propio audio','Audius, Spotify ou seu próprio áudio','Audius, Spotify или своё аудио')}</span></span>
      <span class="music-plus">+</span></button>`;
    return `<div class="music-card"><span class="music-ic">${musicNoteIcon()}</span>
      <span><b>${music?esc(music):L('لا أغنية بروفايل بعد','No profile song yet','Aún no hay canción de perfil','Ainda sem música de perfil','Песни профиля пока нет')}</b><span>${music?L('موسيقى في هذا البروفايل','Music on this profile','Música en este perfil','Música neste perfil','Музыка в этом профиле'):L('Audius أو Spotify أو صوتك الخاص','Audius, Spotify or your own audio','Audius, Spotify o tu propio audio','Audius, Spotify ou seu próprio áudio','Audius, Spotify или своё аудио')}</span></span></div>`;
  }
  const playable=!!(song.streamUrl||song.source==='spotify');
  return `<div class="music-card has-song">
    ${song.artwork?`<img decoding="async" class="music-art" src="${esc(song.artwork)}" alt="">`:`<span class="music-ic">${musicNoteIcon()}</span>`}
    <span class="music-main"><b>${esc(song.title)}</b>
      <span>${esc([song.artist,songSourceLabel(song)].filter(Boolean).join(' • '))}</span>
      ${song.source==='spotify'?`<span>${L('اضغط تشغيل لفتح مشغّل Spotify الرسمي','Tap play to open the official Spotify player','Toca reproducir para abrir el reproductor oficial de Spotify','Toque em tocar para abrir o player oficial do Spotify','Нажмите воспроизведение, чтобы открыть официальный плеер Spotify')}</span>`:playable?`<span class="song-progress"><i data-song-progress></i></span><span class="song-time" data-song-time>0:00 / ${fmtSongTime(song.duration)}</span>`:''}
      ${isMe&&(cid||globalSong)?`<span class="song-actions"><button onclick="openProfileSong(${globalSong?'null':cid})">${L('استبدال','Replace','Reemplazar','Substituir','Заменить')}</button><button onclick="removeProfileSong(${globalSong?'null':cid})">${L('إزالة','Remove','Quitar','Remover','Удалить')}</button></span>`:''}
    </span>
    ${playable?`<button class="song-play" data-song-play aria-label="${L('تشغيل الأغنية','Play song','Reproducir canción','Tocar música','Воспроизвести песню')}" onclick="toggleProfileSong(this)">${icon('play',20)}</button>`:''}
  </div><div id="profile-spotify-embed"></div>`;
}
let memberSinceTimer=null;
function membershipDays(joinedAt,at=Date.now()){
  if(!joinedAt)return 0;
  const a=new Date(joinedAt),b=new Date(at);
  const start=Date.UTC(a.getFullYear(),a.getMonth(),a.getDate());
  const today=Date.UTC(b.getFullYear(),b.getMonth(),b.getDate());
  return Math.max(1,Math.floor((today-start)/864e5)+1);
}
function memberSinceLabel(joinedAt){
  const days=membershipDays(joinedAt);
  const since=new Date(joinedAt).toLocaleDateString(locale(),{day:'numeric',month:'long',year:'numeric'});
  const dayWord=lang==='ar'?arPlural(days,'يوم','يومان','أيام','يومًا')
    :lang==='ru'?ruPlural(days,'день','дня','дней')
    :L('يوم',days===1?'day':'days',days===1?'día':'días',days===1?'dia':'dias','дней');
  return L('عضو منذ ','Member since ','Miembro desde ','Membro desde ','Участник с ')+since+' ('+days+' '+dayWord+')';
}
function scheduleMemberSinceRefresh(){
  clearTimeout(memberSinceTimer);
  const now=new Date(),next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,1);
  memberSinceTimer=setTimeout(()=>{
    const els=document.querySelectorAll('[data-member-since]');
    if(!els.length)return;
    els.forEach(el=>{el.textContent=memberSinceLabel(+el.dataset.memberSince);});
    scheduleMemberSinceRefresh();
  },Math.max(1000,next-now));
}
function profile2Lower({music,song,isMe,cid,title,badges,bio,joinedAt,fab,tabs,content,wiki,font,bioImages,gallery,officialOnly}){
  if(officialOnly)return `<div class="profile2-lower">${tabs||''}${content||''}</div>`;
  if(joinedAt)scheduleMemberSinceRefresh();
  return `<div class="profile2-lower">
    <h3>Music</h3>
    ${profileMusicCard({music,song,isMe,cid})}
    ${title?`<div><span class="profile2-title-chip">${esc(title)}</span></div>`:''}
    ${badges||''}
    <div class="profile2-bio-head"><h3>Bio</h3>${joinedAt?`<span data-member-since="${joinedAt}">${memberSinceLabel(joinedAt)}</span>`:''}</div>
    ${isMe&&cid?`<p class="profile2-bio" style="${profileFontCss(font)}"><button type="button" class="bio-tap" onclick="openProfileEditor('community',${cid},'basics','pe-bio')" aria-label="${L('تعديل النبذة','Edit bio')}">${bio?esc(bio):L('اضغط هنا لإضافة نبذتك!','Tap here to add your bio!')}</button></p>`
      :`<p class="profile2-bio" style="${profileFontCss(font)}">${esc(bio||L('لا نبذة بعد','No bio yet'))}</p>`}
    ${profileBioImagesHtml(bioImages)}${profileGalleryHtml(gallery)}
    ${wiki||''}
    ${tabs||''}${content||''}${fab||''}
  </div>`;
}
let profileTab='posts';
function profileCoverStyle(bg,cover){
  const isImg=v=>typeof v==='string'&&(/^(\/img\/|data:image\/|https?:\/\/)/.test(v));
  const img=isImg(bg)?bg:(isImg(cover)?cover:'');
  if(img)return `background-image:url(${img});background-size:cover;background-position:center`;
  const col=(typeof bg==='string'&&bg.startsWith('#'))?bg:((typeof cover==='string'&&cover.startsWith('#'))?cover:'');
  if(col)return `background:${esc(col)}`;
  return 'background:radial-gradient(circle at 88% -8%,#7c5cff55,transparent 34%),radial-gradient(circle at -12% 34%,#2ea6ff33,transparent 38%),linear-gradient(165deg,#34246f 0%,#1d154d 48%,#120d2e 100%)';
}
let donateProfileCache={};
function profileFollowBtn(u,after,cid=null){
  const friends=!!(u.isFollowing&&u.isFollower);
  const oneWay=!!(u.isFollowing&&!u.isFollower);
  const label=friends?`<span class="friends-face" aria-hidden="true">😊</span>${L('أصدقاء','Friends')}`:(oneWay?`<svg class="following-check-icon" width="27" height="24" viewBox="0 0 27 24" aria-hidden="true" focusable="false"><circle cx="11" cy="6.2" r="4.6" fill="#fff"/><path d="M2.8 21.2c.8-4.6 4-7 8.2-7 2.5 0 4.6.9 6.1 2.5l-2.5 2.4 2.2 2.1H2.8Z" fill="#fff"/><path d="m14.7 18.6 2.4 2.3 4.8-5.2" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`:L('متابعة','Follow'));
  return `<button class="profile2-follow${friends?' friends':oneWay?' following-oneway':''}" title="${u.isFollowing?L('إلغاء المتابعة','Unfollow'):L('متابعة','Follow')}" aria-label="${u.isFollowing?L('إلغاء متابعة','Unfollow'):L('متابعة','Follow')}" onclick="toggleFollow(${u.id},${cid||'null'}).then(()=>${after})">${label}</button>`;
}
function profileActions(u,isMe,cid){
  if(isMe&&cid)return `<button class="profile2-edit" onclick="openProfileEditor('community',${cid})">${icon('pencil',17)} Edit</button>`;
  if(isMe)return '';
  donateProfileCache[u.id]={id:u.id,name:memberDisplayName(u),username:u.username||'',avatar:u.avatar||'',color:u.color,accent:u.accent,frame:u.frame,plus:!!u.plus,plusLogoVisible:u.plusLogoVisible!==false,online:!!u.online};
  return `${profileFollowBtn(u,cid?`openMemberProfile(${cid},${u.id},{keepScroll:true})`:`openGlobalProfile(${u.id},{keepScroll:true})`,cid)}${isRuckusOfficialUser(u)?'':`
    <button class="profile2-message" onclick="openDM(${u.id},${cid?`{cid:${cid}}`:'null'})">${icon('chat',16)} ${L('رسالة','Message')}</button>`}`;
}
let donateState=null;
let donateAudioCtx=null;
let donateCelebration=null,donateCoinSoundNodes=null;
let donate67Prepared=null;
function profileSelfMenu(cid,communityName){
  const myRole=commData&&commData.community&&commData.community.id===cid?commData.community.role:null;
  const chev=`<span class="gp-menu-chev" aria-hidden="true">${lang==='ar'?'‹':'›'}</span>`;
  const row=(attrs,badgeCls,iconName,iconColor,label,extra='')=>`<button type="button" class="profile-menu-row gp-menu-row rkp-row" ${attrs}><span class="rkp-badge ${badgeCls}" aria-hidden="true">${icon(iconName,24,iconColor)}</span><span class="gp-menu-label">${label}</span>${extra}</button>`;
  const adminRows=[
    ['agent','leader','curator'].includes(myRole)?row(`data-profile-menu="moderation" onclick="profileModerationMenu(${cid},${me.id},true)"`,'violet','shield','#7c4dff',L('قائمة الإشراف','Moderation Menu','Moderación'),chev):'',
    (me.supportTeam||me.isDeveloper)?row(`data-profile-menu="support-desk" onclick="closeSheet();openSupportDesk(true)"`,'cyan','headphones','#0891b2',L('خانة الدعم الفني','Support desk','Panel de soporte'),chev):''
  ].join('');
  const themeKey=effectiveAppTheme();
  const themeDot=(RUCKUS_THEMES[themeKey]&&RUCKUS_THEMES[themeKey].primary)||(typeof DEV_THEME_PRESETS!=='undefined'&&DEV_THEME_PRESETS[themeKey]&&DEV_THEME_PRESETS[themeKey].primary)||'#4f6df5';
  openSheet(`<div class="rkp-handle" aria-hidden="true"></div>
   <div class="rkp-head"><h3 class="rkp-title">${L('بروفايلي في','My profile in','Mi perfil en')} <bdi>${esc(communityName||(commData&&commData.community?commData.community.name:L('المجتمع','the community','la comunidad')))}</bdi></h3><button type="button" class="rkp-close" aria-label="${L('إغلاق','Close','Cerrar')}" onclick="closeSheet()">${icon('x',16,'#4b5270')}</button></div>
   ${adminRows?`<div class="rkp-group">${adminRows}</div>`:''}
   <div class="rkp-group">
     ${row(`data-profile-menu="profile-image" onclick="openProfileCard('member',${cid},${me.id},true)"`,'sky','image','#1d8fe1',L('صوّر بروفايلك','Snap your profile','Fotografía tu perfil','Fotografe seu perfil','Сфотографируй свой профиль'),chev)}
     ${row(`onclick="closeSheet();openProfileEditor('community',${cid})"`,'emerald','pencil','#0f9f6e',L('تعديل','Edit','Editar'),chev)}
   </div>
   <div class="rkp-group">
     ${appLanguageRowHtml(cid).replace('class="profile-menu-row gp-menu-row"','class="profile-menu-row gp-menu-row rkp-row"').replace('<span class="gp-menu-ic">','<span class="rkp-badge green" aria-hidden="true">')}
     ${row(`data-profile-menu="appearance" onclick="openThemePicker(true)"`,'indigo','palette','#5b5cf0',L('المظهر','Appearance','Apariencia'),`<span class="rkp-pill-theme"><span class="rkp-dot" style="background:${themeDot}" aria-hidden="true"></span>${esc(appThemeName(themeKey))}</span>${chev}`)}
   </div>
   <button type="button" class="rkp-cancel" onclick="closeSheet()">${icon('x',18,'#3d4463')}${L('إلغاء','Cancel','Cancelar')}</button>`,'rkp-sheet');
}
function profileAccountMenu(){
  openSheet(`<h3>${t('account')}</h3>
   ${languageRowHtml()}
   ${themeRowHtml()}
   <button class="sheet-item" onclick="closeSheet();doLogout()">${t('logout')}</button>
   <p class="muted" style="text-align:center;margin-top:10px">Ruckus</p>`);
}
function memberProfileLink(cid,uid){return location.origin+'/#member/'+cid+'/'+uid;}
async function copyMemberProfileLink(cid,uid){
  closeSheet();
  await copyShortLink('/#member/'+cid+'/'+uid,L('تم نسخ رابط العضو المختصر','Short member link copied'));
}
async function doBlockFromProfile(cid,uid,blocked){
  try{
    const d=await post(`/api/users/${uid}/block`,{blocked});
    if(typeof globalProfileBlocked!=='undefined')globalProfileBlocked[uid]=d.blocked;
    closeSheet();toast(d.blocked?L('تم حظر المستخدم','User blocked','Usuario bloqueado'):L('تم إلغاء الحظر','User unblocked','Usuario desbloqueado'));
    openMemberProfile(cid,uid);
  }catch(e){toast(e.message);}
}
function blockFromProfile(cid,uid,blocked){
  if(!blocked)return doBlockFromProfile(cid,uid,false);
  openConfirmSheet({
    title:L('حظر هذا المستخدم؟','Block this user?','¿Bloquear a este usuario?'),
    text:blockConfirmText(),
    confirmLabel:L('حظر','Block','Bloquear'),
    onConfirm:()=>doBlockFromProfile(cid,uid,true),
    onCancel:()=>profileOtherMenu(cid,uid)});
}
function profileOtherMenu(cid,uid){
  const c=commData&&commData.community&&commData.community.id===cid?commData.community:null;
  const m=commData?[...(commData.members||[]),...(commData.bannedMembers||[])].find(x=>x.id===uid):null;
  const myRole=c?c.role:null;
  const official=isRuckusOfficialUser(m);
  const isAdmin=!official&&['agent','leader','curator'].includes(myRole);
  openSheet(`
    <div class="profile-menu-head">${L('خيارات العضو','Member Options','Opciones del miembro')}</div>
    <button type="button" class="profile-menu-row gp-menu-row" data-profile-menu="profile-image" onclick="openProfileCard('member',${cid},${uid})"><span class="gp-menu-ic">${icon('image',40,'#0369a1')}</span><span class="gp-menu-label">${L('صور البروفايل','Profile picture','Foto de perfil','Foto de perfil','Фото профиля')}</span></button>
    <button type="button" class="profile-menu-row gp-menu-row" data-profile-menu="copy-link" onclick="copyMemberProfileLink(${cid},${uid})"><span class="gp-menu-ic">${icon('link',40,'#7c3aed')}</span><span class="gp-menu-label">${L('نسخ رابط العضو','Copy Link','Copiar enlace')}</span></button>
    ${official?'':`<button type="button" class="profile-menu-row gp-menu-row danger" data-profile-menu="block" onclick="blockFromProfile(${cid},${uid},${m&&m.blockedByMe?'false':'true'})"><span class="gp-menu-ic">${icon('ban',40,'#e5484d')}</span><span class="gp-menu-label">${m&&m.blockedByMe?L('إلغاء البلوك','Unblock This User','Desbloquear'):L('البلوك','Block This User','Bloquear')}</span></button>
    <button type="button" class="profile-menu-row gp-menu-row" data-profile-menu="flag" onclick="reportTarget('user',${uid},${cid})"><span class="gp-menu-ic">${icon('flag',40,'#b45309')}</span><span class="gp-menu-label">${L('البلاغ','Flag for Review','Denunciar')}</span></button>`}
    ${isAdmin?`<button type="button" class="profile-menu-row gp-menu-row" data-profile-menu="moderation" onclick="profileModerationMenu(${cid},${uid},false)"><span class="gp-menu-ic">${icon('shield',40,'#7c3aed')}</span><span class="gp-menu-label">${L('قائمة الإشراف','Moderation Menu','Moderación')}</span><span class="gp-menu-chev" aria-hidden="true">${lang==='ar'?'‹':'›'}</span></button>`:''}
    <button type="button" class="profile-menu-row gp-menu-row" onclick="closeSheet()"><span class="gp-menu-ic">${icon('x',40,'#64748b')}</span><span class="gp-menu-label">${L('إغلاق','Close','Cerrar')}</span></button>`,'profile-menu-sheet');
}
let titlesEditState=null;
let warnStrikeState=null;
let banMemberState=null;
let unbanMemberState=null;
let hideProfileState=null;
function profileHideBar(cid,uid,m,myRole){
  const hide=m&&m.profileHide;if(!hide)return '';
  const parts=[hide.name?L('الاسم','name'):null,hide.avatar?L('صورة البروفايل','profile picture'):null,hide.bg?L('الخلفية','background'):null].filter(Boolean).join(L('، ',', '));
  const canUnhide=['agent','leader','curator'].includes(myRole)&&uid!==me.id;
  return `<div class="profile-hide-bar" data-profile-hide-bar>${icon('ban',20)}
    <span class="grow">${L('هذا البروفايل محجوب إشرافيًا','This profile is hidden by moderation')}${parts?` (${esc(parts)})`:''}
    ${hide.reason?`<small>${L('السبب: ','Reason: ')}${esc(hide.reason)}</small>`:''}</span>
    ${canUnhide?`<button type="button" class="profile-hide-unhide" onclick="moderateFromProfile(${cid},${uid},'unhide-profile')">${L('إلغاء الحجب','Unhide')}</button>`:''}</div>`;
}
function profileResetBar(cid,uid,m,c){
  if(!m||!m.profileReset)return '';
  const canRestore=moderationCanAct(c,m,uid);
  return `<div class="profile-hide-bar" data-profile-reset-bar>${icon('refresh',20)}
    <span class="grow">${L('هذا العضو «عضو مخالف» — بروفايله معاد تعيينه إشرافيًا','This member is a “Violating Member” — their profile was reset by moderation','Este miembro es un «miembro infractor»: su perfil fue restablecido por moderación','Este membro é um «membro infrator» — o perfil foi redefinido pela moderação','Этот участник — «нарушитель»: его профиль сброшен модерацией')}</span>
    ${canRestore?`<button type="button" class="profile-hide-unhide" onclick="moderateFromProfile(${cid},${uid},'restore-profile')">${L('إعادة بروفايل العضو','Restore Member Profile','Restaurar perfil','Restaurar perfil','Восстановить профиль')}</button>`:''}</div>`;
}
async function toggleVisibility(scope,cid,uid){
  const next=(me.visibility==='invisible')?'visible':'invisible';
  try{
    const d=await post('/api/profile/privacy',{visibility:next});
    me.visibility=d.visibility;
    const invisible=d.visibility==='invisible';
    toast(invisible?'صرت غير مرئي — ما أحد يشوف أنك متصل':'صرت مرئيًا — النقطة الخضراء تظهر عند اتصالك');
    /* Update in place instead of re-opening the profile: a full re-render
       collapsed the page height while images reloaded, so the browser
       clamped the scroll position and yanked the member back to the top
       on every tap. Only the toggle label/dot and the avatar online dot
       change with visibility. */
    document.querySelectorAll('[data-visibility-toggle]').forEach(b=>{
      b.classList.toggle('on',!invisible);
      b.innerHTML='<i></i>'+(invisible?L('غير مرئي','Invisible'):L('مرئي','Visible'));
    });
    document.querySelectorAll('.profile2-avatar .avatar,.gp-avatar .avatar').forEach(a=>{
      const dot=a.querySelector('.online-dot');
      if(dot)dot.remove(); /* own profile never shows the dot; others see it */
    });
  }catch(e){toast(e.message);}
}
let globalProfileTab='wall';
function globalProfileLink(uid){return location.origin+'/#user/'+uid;}
async function copyGlobalProfileLink(uid){
  await copyShortLink('/#user/'+uid,L('تم نسخ رابط البروفايل المختصر','Short profile link copied'));
}

/* Profile image card: background + avatar (with frame) + name/badges,
   the Level bar with its hexagonal badge and progress, and the stats bar
   ((Popularity) / Following / Followers). Generated in the browser as a
   high-resolution PNG; no coins, streak or buttons are drawn on it.
   Available to the profile owner and to other members from the ⋯ menu,
   in a community and globally. */
let profileCardState=null;

/* ===== Switch account (Instagram-style) =====
   Saved accounts live server-side as independent sessions; this sheet
   only lists them. Tapping one activates its session instantly.
   Adding an account reuses the normal auth screen (email Gmail or
   Google) while the current account stays saved on this device. */
let addingAccount=false,acctPressTimer=null;
function acctLongPressStart(e){
  acctLongPressEnd();
  acctPressTimer=setTimeout(()=>{acctPressTimer=null;openAccountSwitch();},550);
}
function acctLongPressEnd(){if(acctPressTimer){clearTimeout(acctPressTimer);acctPressTimer=null;}}
async function openAccountSwitch(){
  let d;
  try{d=await api('/api/accounts',{fresh:true});}
  catch(e){toast(e.message);return;}
  const rows=(d.accounts||[]).map(a=>`
    <button type="button" class="acct-tile${a.current?' current':''}" data-account="${a.id}" onclick="${a.current?'closeSheet()':'switchAccount('+a.id+')'}" aria-label="${esc(a.username||a.name||'')}">
      <span class="acct-tile-pic">${avatar(a,52)}${a.current?'<span class="acct-check" aria-label="'+L('الحساب الحالي','Current account')+'">✓</span>':''}</span>
      <span class="acct-tile-user" dir="ltr">${esc(a.username||'')}</span>
    </button>`).join('');
  openSheet(`
    <div class="nm-handle"></div>
    <div class="nm-head"><span class="nm-head-sp"></span><h3>${L('بدّل حساب','Switch account')}</h3><button type="button" class="nm-x" aria-label="${L('إغلاق','Close')}" onclick="closeSheet()">${icon('x',16)}</button></div>
    <div class="acct-grid">
      ${rows}
      <button type="button" class="acct-tile" data-account="add" onclick="addAccount()">
        <span class="acct-tile-pic acct-add-ic">+</span>
        <span class="acct-tile-user">${L('إضافة حساب','Add account')}</span>
      </button>
    </div>
    <button type="button" class="acct-logout" data-account="logout" onclick="closeSheet();doLogout()">${t('logout')}</button>`,'profile-menu-sheet acct-switch-sheet',true);
}
/* Account switch / logout / add-account: stop every live surface
   IMMEDIATELY (before the session changes server-side) — voice/watch
   WebRTC + mic + camera, story creator/viewer + camera, profile song,
   chat voice recording, and any playing media element — and tell the
   server we left the live room while still authenticated as the old
   account. Idempotent; safe when nothing is running. */
function stopAllMediaForAccountChange(){
  const liveIds=new Set();
  try{if(typeof rtc!=='undefined'&&rtc&&rtc.liveId)liveIds.add(rtc.liveId);}catch(e){}
  try{if(typeof voiceLiveCache!=='undefined'&&voiceLiveCache&&voiceLiveCache.id)liveIds.add(voiceLiveCache.id);}catch(e){}
  try{if(typeof scrLiveCache!=='undefined'&&scrLiveCache&&scrLiveCache.id)liveIds.add(scrLiveCache.id);}catch(e){}
  liveIds.forEach(id=>{try{post('/api/live/'+id+'/leave').catch(()=>{});}catch(e){}});
  try{if(typeof stopVoice==='function')stopVoice();}catch(e){}
  try{if(typeof scrDockClear==='function')scrDockClear();}catch(e){}
  try{if(typeof stopProfileAudio==='function')stopProfileAudio();}catch(e){}
  try{if(window.__rkCancelVoiceRec)window.__rkCancelVoiceRec();}catch(e){}
  try{if(typeof stopStoryMusicPreview==='function')stopStoryMusicPreview();}catch(e){}
  try{
    if(typeof closeStoryOverlay==='function'){
      try{if(typeof saveStoryDraft==='function'&&storyDraft)saveStoryDraft();}catch(e){}
      storyCreatorOpen=false;storyDraft=null;
      closeStoryOverlay(); /* nulls viewer state + releases camera */
    }
  }catch(e){}
  try{document.querySelectorAll('video,audio').forEach(el=>{
    try{el.pause();}catch(e){}
    try{if(el.srcObject){el.srcObject.getTracks().forEach(t=>t.stop());el.srcObject=null;}}catch(e){}
  });}catch(e){}
  try{if(typeof cleanupChat==='function')cleanupChat();}catch(e){}
  try{voiceLiveCache=null;voiceRoomSig='';}catch(e){}
}
function resetAccountClientState(){
  stopAllMediaForAccountChange();
  if(typeof algoliaCfg!=='undefined'){algoliaCfg=null;algoliaCfgAt=0;}
  appSettings={...appSettings,appTheme:'',appThemeSet:false,legacyTheme:'',legacyThemeSet:false};applyAppSettings();
  clearTimers();if(typeof scrDockClear==='function')scrDockClear();
  apiCacheClear();closeSheet();closeDrawer();
  boot=null;curComm=null;previewCommunityId=null;navMode='global';lockedCommunityId=null;
  navStack=[];dmContext=null;gameComm=null;tab='discover';
  const b=document.getElementById('evBanner');if(b)b.remove();
  const g=document.getElementById('welcomeGift');if(g)g.remove();
  const a=document.getElementById('assistantGuide');if(a)a.remove();
  const ns=document.getElementById('newStart');if(ns)ns.remove();
  newStartShowing=false;clearTimeout(newStartTimer);
  assistantShowing=false;clearTimeout(assistantTimer);
}
async function switchAccount(uid){
  stopAllMediaForAccountChange();
  try{
    const d=await post('/api/accounts/switch',{userId:uid});
    resetAccountClientState();me=d.user;emailVerifyPromptPending=true;
    await bootApp();
    ensurePushSubscription().catch(()=>{});
    toast(L('أنت الآن في حساب ','You are now in ')+me.name);
  }catch(e){toast(e.message);}
}
function addAccount(){
  stopAllMediaForAccountChange();
  addingAccount=true;closeSheet();clearTimers();syncGlobalNav();
  const nav=$('#nav');if(nav)nav.classList.add('hidden');
  renderAuth();
}
function cancelAddAccount(){
  addingAccount=false;syncGlobalNav();
  if(me)openGlobalProfile(me.id);else renderAuth();
}

/* ===== Contact & reports page (inside the site) =====
   Full page in the app (not a separate site): type chips, title,
   details, optional screenshot and reply email. Members see their
   previous tickets with status and the team reply; signed-out
   visitors reach it from under the sign-in form. */
let supportState=null;
const SUPPORT_TYPES=[['report','بلاغ','Report','Reporte','Relato','Жалоба'],['technical','مشكلة تقنية','Technical problem','Problema técnico','Problema técnico','Техническая проблема'],
  ['suggestion','اقتراح','Suggestion','Sugerencia','Sugestão','Предложение'],['question','استفسار','Question','Pregunta','Pergunta','Вопрос'],
  ['banner','عزز مجتمعك','Boost your community','Potencia tu comunidad','Impulsione sua comunidade','Продвигайте сообщество']];
function supportTypeLabel(t){const x=SUPPORT_TYPES.find(y=>y[0]===t);return x?L(x[1],x[2],x[3],x[4],x[5]):t;}
/* Support page + desk + restore/delete account: lazy chunk
   (first-load weight). Types/labels and resetStuckZoom stay here
   (dev chunk and back guard use them synchronously); supportState
   stays here so notification deep links can read it after open. */
let __supportChunkPromise=null;
function loadSupportChunk(){
  if(window.__supportChunk)return Promise.resolve(window.__supportChunk);
  if(!__supportChunkPromise)__supportChunkPromise=loadLazyChunk('/chunk/support.js?v=1','__supportChunk',{retry:()=>loadSupportChunk()})
    .catch(e=>{__supportChunkPromise=null;throw e;});
  return __supportChunkPromise;
}
async function openSupportPage(){const c=await loadSupportChunk();return c.openSupportPage();}
async function openSupportDesk(white){const c=await loadSupportChunk();return c.openSupportDesk(white);}
async function restoreAccountPage(){const c=await loadSupportChunk();return c.restoreAccountPage();}
async function deleteMyAccount(){const c=await loadSupportChunk();return c.deleteMyAccount();}
function renderSupportPage(){if(window.__supportChunk)return window.__supportChunk.renderSupportPage();loadSupportChunk().then(c=>c.renderSupportPage()).catch(()=>{});}
function pollSupportAlerts(){
  if(window.__supportChunk)return window.__supportChunk.pollSupportAlerts();
  if(!me||!(me.supportTeam||me.isDeveloper)||document.hidden)return;
  loadSupportChunk().then(c=>c.pollSupportAlerts()).catch(()=>{});
}
setInterval(pollSupportAlerts,15000);
setTimeout(pollSupportAlerts,2500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pollSupportAlerts();});
function supportStatusLabel(st){
  return st==='replied'?L('قيد الانتظار','Waiting','En espera')
    :st==='closed'?L('تم الحل','Resolved','Resuelto')
    :L('قيد المراجعة','Under review','En revisión');}
let _zoomResetTimer=null;
function resetStuckZoom(){
  try{const ae=document.activeElement;
    if(ae&&ae.blur&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))ae.blur();}catch(e){}
  const clearX=()=>{try{window.scrollTo({left:0,top:window.scrollY||0,behavior:'instant'});}
    catch(e){try{window.scrollTo(0,window.scrollY||0);}catch(_){}}};
  clearX();
  const vv=window.visualViewport;
  if(!vv||(vv.scale<=1.01&&Math.abs(vv.offsetLeft)<=1))return;
  const meta=document.querySelector('meta[name="viewport"]');
  if(!meta)return;
  if(!meta.dataset.origContent)meta.dataset.origContent=meta.getAttribute('content')||'';
  meta.setAttribute('content','width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover');
  clearX();
  clearTimeout(_zoomResetTimer);
  _zoomResetTimer=setTimeout(()=>{
    meta.setAttribute('content',meta.dataset.origContent);
    clearX();
  },400);
}
/* Leaving a support field for anything that is not another field
   (tap outside, send, back) also un-sticks the zoom. */
document.addEventListener('focusout',e=>{
  if(!e.target||!e.target.closest||!e.target.closest('.support-page'))return;
  setTimeout(()=>{
    const ae=document.activeElement;
    if(!ae||!/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))resetStuckZoom();
  },60);
});
const globalProfileBlocked={};const globalProfileOfficial={};
async function doBlockFromGlobalProfile(uid,blocked){
  try{
    const d=await post(`/api/users/${uid}/block`,{blocked});
    globalProfileBlocked[uid]=d.blocked;
    closeSheet();
    toast(d.blocked?L('تم حظر المستخدم','User blocked','Usuario bloqueado'):L('تم إلغاء الحظر','User unblocked','Usuario desbloqueado'));
    openGlobalProfile(uid,{keepScroll:true});
  }catch(e){toast(e.message);}
}
function blockFromGlobalProfile(uid,blocked){
  if(!blocked)return doBlockFromGlobalProfile(uid,false);
  openConfirmSheet({
    title:L('حظر هذا المستخدم؟','Block this user?','¿Bloquear a este usuario?'),
    text:blockConfirmText(),
    confirmLabel:L('حظر','Block','Bloquear'),
    onConfirm:()=>doBlockFromGlobalProfile(uid,true),
    onCancel:()=>globalProfileMenu(uid),white:true});
}


setInterval(pollSupportAlerts,15000);
setTimeout(pollSupportAlerts,2500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pollSupportAlerts();});
function globalProfileMenu(uid){
  const isMe=uid===me.id;
  if(!isMe&&(!(uid in globalProfileBlocked)||!(uid in globalProfileOfficial))){
    const gen=sheetGen;
    api('/api/users/'+uid).then(d=>{globalProfileBlocked[uid]=!!(d.user&&d.user.blockedByMe);globalProfileOfficial[uid]=isRuckusOfficialUser(d.user);if(sheetGenSame(gen))globalProfileMenu(uid);})
      .catch(()=>{globalProfileBlocked[uid]=false;globalProfileOfficial[uid]=false;if(sheetGenSame(gen))globalProfileMenu(uid);});
    return;
  }
  const official=!isMe&&!!globalProfileOfficial[uid];
  const chev=`<span class="gp-menu-chev" aria-hidden="true">${lang==='ar'?'‹':'›'}</span>`;
  const row=(attrs,badgeCls,iconName,iconColor,label,extra='')=>`<button type="button" class="profile-menu-row gp-menu-row rkp-row" ${attrs}><span class="rkp-badge ${badgeCls}" aria-hidden="true">${icon(iconName,24,iconColor)}</span><span class="gp-menu-label">${label}</span>${extra}</button>`;
  openSheet(`<div class="rkp-handle" aria-hidden="true"></div>
   <div class="rkp-head"><h3 class="rkp-title">${isMe?L('بروفايلي','My profile','Mi perfil'):L('خيارات البروفايل','Profile options','Opciones del perfil')}</h3><button type="button" class="rkp-close" aria-label="${L('إغلاق','Close','Cerrar')}" onclick="closeSheet()">${icon('x',16,'#4b5270')}</button></div>
   <div class="rkp-group">
     ${row(`data-profile-menu="profile-image" onclick="openProfileCard('global',null,${uid},true)"`,'sky','image','#1d8fe1',isMe?L('صوّر بروفايلك','Snap your profile','Fotografía tu perfil','Fotografe seu perfil','Сфотографируй свой профиль'):L('صور البروفايل','Profile picture','Foto de perfil','Foto de perfil','Фото профиля'),chev)}
     ${row(`data-profile-menu="copy-link" onclick="closeSheet();copyGlobalProfileLink(${uid})"`,'violet','link','#7c3aed',L('نسخ رابط البروفايل','Copy profile link','Copiar enlace del perfil'))}
     ${!isMe&&!official?row(`data-profile-menu="flag" onclick="reportTarget('user',${uid},null)"`,'amber','flag','#d97706',L('البلاغ','Flag for Review','Denunciar')):''}
   </div>
   ${isMe?`<div class="rkp-group">
     ${appLanguageRowHtml('global-menu').replace('class="profile-menu-row gp-menu-row"','class="profile-menu-row gp-menu-row rkp-row"').replace('<span class="gp-menu-ic">','<span class="rkp-badge green" aria-hidden="true">')}
     <button type="button" class="profile-menu-row gp-menu-row rkp-row" data-profile-menu="support" onclick="closeSheet();openSupportPage()"><span class="rkp-badge amber" aria-hidden="true"><span class="rkp-bang">!</span></span><span class="gp-menu-label">${L('تواصل معنا وبلاغ','Contact us & report','Contacto y reportes')}</span>${chev}</button>
     ${(me.supportTeam||me.isDeveloper)?row(`data-profile-menu="support-desk" onclick="closeSheet();openSupportDesk(true)"`,'cyan','headphones','#0891b2',L('خانة الدعم الفني','Support desk','Panel de soporte'),chev):''}
     ${row(`data-profile-menu="switch-account" onclick="openAccountSwitch()"`,'pink','refresh','#db2777',L('بدّل حساب','Switch account','Cambiar de cuenta'),chev)}
   </div>
   <div class="rkp-group">
     <button type="button" class="profile-menu-row gp-menu-row rkp-row danger" data-profile-menu="logout" onclick="closeSheet();doLogout()"><span class="rkp-badge rose" aria-hidden="true">${icon('exit',24,'#e5484d')}</span><span class="gp-menu-label">${t('logout')}</span></button>
     <button type="button" class="profile-menu-row gp-menu-row rkp-row danger" data-profile-menu="delete-account" onclick="deleteMyAccount()"><span class="rkp-badge rose" aria-hidden="true">${icon('trash',24,'#e5484d')}</span><span class="gp-menu-label">${L('حذف حسابي','Delete my account','Eliminar mi cuenta')}</span></button>
   </div>`:official?'':`<div class="rkp-group">
     <button type="button" class="profile-menu-row gp-menu-row rkp-row danger" data-profile-menu="block" onclick="blockFromGlobalProfile(${uid},${globalProfileBlocked[uid]?'false':'true'})"><span class="rkp-badge rose" aria-hidden="true">${icon('ban',24,'#e5484d')}</span><span class="gp-menu-label">${globalProfileBlocked[uid]?L('إلغاء البلوك','Unblock This User','Desbloquear'):L('البلوك','Block This User','Bloquear')}</span></button>
   </div>`}
   <button type="button" class="rkp-cancel" onclick="closeSheet()">${icon('x',18,'#3d4463')}${L('إلغاء','Cancel','Cancelar')}</button>`,'rkp-sheet');
}
/* Profile card snapshot + other-member photo page: lazy chunk. */
let __profileCardChunkPromise=null;
function loadProfileCardChunk(){
  if(window.__profileCardChunk)return Promise.resolve(window.__profileCardChunk);
  if(!__profileCardChunkPromise)__profileCardChunkPromise=loadLazyChunk('/chunk/profilecard.js?v=1','__profileCardChunk',{retry:()=>loadProfileCardChunk()})
    .catch(e=>{__profileCardChunkPromise=null;throw e;});
  return __profileCardChunkPromise;
}
async function openProfileCard(scope,cid,uid,white){const c=await loadProfileCardChunk();return c.openProfileCard(scope,cid,uid,white);}
async function shareProfileCard(){const c=await loadProfileCardChunk();return c.shareProfileCard();}
async function openOtherProfilePhoto(scope,cid,uid){const c=await loadProfileCardChunk();return c.openOtherProfilePhoto(scope,cid,uid);}
function closeOtherProfilePhoto(){if(window.__profileCardChunk)return window.__profileCardChunk.closeOtherProfilePhoto();}
let otherPhotoState=null;
function globalProfileSettings(){
  openSheet(`<h3>${L('إعدادات الحساب','Account settings','Ajustes de la cuenta')}</h3>
   ${appLanguageRowHtml()}
   ${themeRowHtml()}
   <button class="sheet-item" onclick="openBlockedList()">${L('المحظورون','Blocked','Bloqueados')}</button>
   <button class="sheet-item" onclick="closeSheet();toggleVisibility('global',null,me.id)">${me.visibility==='invisible'?L('غير مرئي — اضغط لتصير مرئيًا','Invisible — tap to become Visible'):L('مرئي — اضغط لتصير غير مرئي','Visible — tap to become Invisible')}</button>
   <button class="sheet-item" style="color:#c81e1e" onclick="closeSheet();doLogout()">${t('logout')}</button>
   <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,null,true);
}
/* Entering a profile always starts at the top: the previous screen's
   scroll position must not carry over. Instant (not smooth) so the
   profile is already at its cover on the first frame. In-profile
   refreshes (tab switch, follow, visibility, wall post) pass
   {keepScroll:true} so they don't yank the member back up. */
function profileScrollTop(opts){
  if(opts&&opts.keepScroll)return;
  const de=document.documentElement,prev=de.style.scrollBehavior;
  de.style.scrollBehavior='auto';window.scrollTo(0,0);de.style.scrollBehavior=prev;
  requestAnimationFrame(()=>{de.style.scrollBehavior='auto';window.scrollTo(0,0);de.style.scrollBehavior=prev;});
}
async function openGlobalProfile(uid,opts={}){
  curRoomFx=null;
  if(isCommunityLocked()){toast(L('أنت داخل المجتمع — اخرج بزر العودة أعلى المجتمع أو Exit من القائمة الجانبية للبروفايل العالمي','You are inside the community — exit to view the global profile'));return openMemberProfile(lockedCommunityId,uid,opts);}
  clearTimers();curComm=null;syncGlobalNav();stopProfileAudio();
  const d=await api('/api/users/'+uid);recordScreen({type:'globalProfile',uid});const u=d.user,gp=d.globalProfile||{},isMe=uid===me.id;
  if(!isMe)recordProfileVisit(uid);
  globalProfileBlocked[uid]=!!u.blockedByMe;globalProfileOfficial[uid]=isRuckusOfficialUser(u);
  const gu={...u,name:gp.name||u.name,avatar:gp.avatar||u.avatar||'',accent:gp.accent||u.accent,online:u.online};
  if(isMe){me.coins=u.coins;me.visibility=u.visibility;me.plus=!!u.plus;me.plusLogoVisible=u.plusLogoVisible!==false;me.plusUntil=+u.plusUntil||0;}
  const plusPlan=(boot&&boot.plusPlan)||{price:500,days:30};
  donateProfileCache[u.id]={id:u.id,name:gu.name,username:u.username||'',avatar:gu.avatar,color:u.color,accent:gu.accent,frame:u.frame,plus:!!u.plus,plusLogoVisible:u.plusLogoVisible!==false,online:!!u.online};
  const official=isRuckusOfficialUser(u);
  const byType=t=>d.posts.filter(p=>t.includes(p.type));
  if(!['wall','stories'].includes(globalProfileTab))globalProfileTab='wall';
  const tabs=official?[['posts',L('المنشورات','Posts')]]:[['wall',L('الحائط','Wall','Muro')],['stories',L('الستوري','Stories','Historias','Stories','Стори')]];
  const postList=list=>list.length?list.map(p=>postHtml(p)).join(''):`<p class="gp-empty">${L('لا محتوى بعد','Nothing here yet')}</p>`;
  const content=official?postList(d.posts.filter(p=>p.type!=='wiki'))
    :globalProfileTab==='stories'?postList(byType(['story']))
    :`${d.wall.map(w=>`<div class="gp-wall-comment">${avatar(w.author,30)}<span><b>${nameTextHtml(w.author,w.author?w.author.name:L('عضو','Member'))}:</b> ${esc(w.body)}</span></div>`).join('')||`<p class="gp-empty">${L('لا تعليقات على الحائط بعد','No wall comments yet')}</p>`}
      ${!isMe?`<div class="row" style="margin-top:9px"><input id="wallBody" placeholder="${L('اكتب على الحائط…','Write on the wall…')}" style="margin:0;background:#ffffff14;color:#fff"><button class="btn primary" onclick="postWall(${u.id})">${L('نشر','Post')}</button></div>`:''}`;
  const coverStyle=gp.cover?(gp.cover.startsWith('#')?`background:${esc(gp.cover)}`:`background-image:url(${gp.cover});background-size:cover;background-position:center`):'';
  view.innerHTML=`<div class="gp-page">
    <div class="gp-topbar">
      <button class="gp-icon-btn gp-back" aria-label="${L('رجوع','Back')}" onclick="navBack()">${icon('back',24)}</button>
      ${isMe?`<button class="gp-coins" title="${L('محفظتي','My Wallet')}" aria-label="${L('فتح محفظة العملات','Open coin wallet','Abrir billetera')}" onclick="openWallet('global:${uid}')"><img decoding="async" src="${RIYAL_COIN}" alt="">${u.coins||0}</button>`:''}
      <button class="gp-icon-btn" aria-label="${L('مشاركة البروفايل','Share profile')}" title="${L('مشاركة البروفايل','Share profile')}" onclick="copyGlobalProfileLink(${uid})">${icon('share',25)}</button>
      ${isMe?`<button class="gp-icon-btn" data-app-settings aria-label="${L('إعدادات التطبيق','App settings','Ajustes de la app')}" title="${L('إعدادات التطبيق','App settings','Ajustes de la app')}" onclick="openAppSettings()">${icon('settings',25)}</button>`:''}
      ${!isMe&&!official?(u.online?`<span class="profile2-status on"><i></i>${L('متصل الآن','Online now')}</span>`:u.lastSeenAt?`<span class="profile2-status"><i></i>${lastSeenLabel(u.lastSeenAt)}</span>`:''):''}
      <button class="gp-icon-btn gp-menu-btn" data-global-profile-menu aria-label="${L('خيارات البروفايل','Profile options')}" title="${L('خيارات البروفايل','Profile options')}" onclick="globalProfileMenu(${uid})">•••</button>
    </div>
    <div class="gp-card${official?' gp-official':''}">
      <div class="gp-cover" style="${coverStyle}">${isMe?profileVisitorsBtn(u.visitorsToday||0,'gp'):''}${isMe?`<button type="button" class="gp-plus-btn" aria-label="${L('اشتراك Ruckus+','Ruckus+ subscription')}" onclick="openPlusSheet()">${plusMark()}<span>${u.plus?L('جدّد Ruckus+','Renew Ruckus+','Renovar Ruckus+','Renovar Ruckus+','Продлить Ruckus+'):'Ruckus+'}</span></button>`:''}</div>
      <div class="gp-body">
        <div class="gp-avatar"><span${isMe?' onpointerdown="acctLongPressStart(event)" onpointerup="acctLongPressEnd()" onpointerleave="acctLongPressEnd()" onpointercancel="acctLongPressEnd()" oncontextmenu="event.preventDefault();openAccountSwitch()" title="'+L('اضغط مطوّلًا لتبديل الحساب','Long-press to switch account')+'"':''}>${isMe?avatar(gu,92,'',{noDot:true}):`<button type="button" class="profile-avatar-tap" title="${L('عرض صورة البروفايل','View profile photo','Ver foto de perfil')}" aria-label="${L('عرض صورة البروفايل','View profile photo','Ver foto de perfil')}" onclick="openOtherProfilePhoto('global',null,${uid})">${avatar(gu,92,'',{noDot:true})}</button>`}</span></div>
        <div class="gp-name"><span style="color:${esc(displayNameColorValue(gu.accent))};${styleCss(u.nameStyle)};${effectCss(u.effect)};${profileFontCss(gp.font)}">${isRuckusOfficialUser(u)?`<span class="rk-official-name">${esc(gu.name)}</span>`:esc(gu.name)}</span>${nameBadge({...u,role:null,coordinators:[],coordinator:'',supportTeam:false},null,true)}</div>${coordinatorUnder(u,false)}
        <div class="gp-username" dir="ltr">${esc(u.username||'')}</div>
        ${!official&&gp.title?`<div><span class="gp-title-chip">${esc(gp.title)}</span></div>`:''}
        ${official?'':`<div class="gp-follows">
          <button type="button" data-follow-stat="followers" data-profile-uid="${uid}" onclick="openFollowList(${uid},'followers',null)"><b>${u.followers||0}</b>${followerLabel(u.followers||0)}</button>
          <button type="button" data-follow-stat="following" data-profile-uid="${uid}" onclick="openFollowList(${uid},'following',null)"><b>${u.following||0}</b>${followingLabel(u.following||0)}</button>
        </div>`}
        ${isMe
          ?`<button type="button" class="gp-edit" onclick="openGlobalProfileEditor()">${icon('pencil',19)}<span>${L('تعديل البروفايل','Edit Profile','Editar perfil','Editar perfil','Изменить профиль')}</span></button>`
          :`<div class="gp-actions">
              ${profileFollowBtn(u,`openGlobalProfile(${u.id},{keepScroll:true})`)}
              ${isRuckusOfficialUser(u)?'':`<button class="profile2-message" onclick="openDM(${u.id},null)">${icon('chat',18)} ${L('رسالة','Message')}</button>`}
            </div>
            ${!official&&gp.donationCoinVisible!==false?`<div class="gp-donate-row"><button type="button" class="donate-coin-btn" title="${L('تبرع بالعملات لهذا الحساب','Donate coins to this account')}" aria-label="${L('تبرع بالعملات لهذا الحساب','Donate coins to this account')}" onclick="openDonate(${uid},null)"><img decoding="async" src="${RIYAL_COIN}" alt=""></button></div>`:''}`}
        ${!official&&gp.inviteCountVisible===true?`<div style="margin-top:10px"><span class="badge-chip">${icon('users',16)} ${gp.inviteCount||0} ${L('دعوة','invites','invitaciones')}</span></div>`:''}
        ${official?'':`<div class="gp-bio"><h3>${L('النبذة','BIO','BIO','BIO','О СЕБЕ')}</h3>
          ${isMe?`<button type="button" class="bio-tap" style="${profileFontCss(gp.font)}" onclick="openGlobalProfileEditor('gpe-bio')" aria-label="${L('تعديل النبذة','Edit bio')}">${gp.bio?esc(gp.bio):L('اضغط هنا لإضافة نبذتك!','Tap here to add your bio!')}</button>`
            :gp.bio?`<p style="${profileFontCss(gp.font)}">${esc(gp.bio)}</p>`:`<p class="gp-bio-empty">${L('لا نبذة بعد','No bio yet')}</p>`}
          ${profileBioImagesHtml(gp.bioImages)}${profileGalleryHtml(gp.gallery)}
        </div>
        <div class="gp-music"><h3>${L('الموسيقى','Music','Música','Música','Музыка')}</h3>${profileMusicCard({music:gp.music,song:gp.profileSong||null,isMe,cid:'global'})}</div>`}
      </div>
    </div>
    <div class="gp-tabs-card">
      <div class="gp-tabs">${tabs.map(([t,l])=>`<button class="${globalProfileTab===t?'on':''}" onclick="globalProfileTab='${t}';openGlobalProfile(${uid},{keepScroll:true})">${l}</button>`).join('')}</div>
      <div class="gp-tab-content">${content}</div>
    </div>
  </div>`;
  bindPosts(()=>openGlobalProfile(uid,{keepScroll:true}));
  profileScrollTop(opts);
}
/* Unified profile editor helpers (global + community, same shape) */
const PROFILE_FONTS=[['default','الافتراضي','Default','Predeterminada','inherit'],
 ['alexandria','ألكسندريا','Alexandria','Alexandria',"'Alexandria',sans-serif"],
 ['baloo','بالو','Baloo','Baloo',"'Baloo Bhaijaan 2',sans-serif"],
 ['readex','ريدكس','Readex','Readex',"'Readex Pro',sans-serif"],
 ['serif','كلاسيكي','Serif','Serif',"Georgia,'Times New Roman',serif"],
 ['mono','آلة كاتبة','Mono','Mono',"'Courier New',monospace"]];
const profileFontCss=f=>{const r=PROFILE_FONTS.find(x=>x[0]===f);return r&&f!=='default'?`font-family:${r[4]}`:'';};
const profileFontName=f=>{const r=PROFILE_FONTS.find(x=>x[0]===f)||PROFILE_FONTS[0];return L(r[1],r[2],r[3]);};
/* Profile editors + follow lists + achievements/ranks/leaderboards:
   lazy chunk (first-load weight). Fonts, bio/gallery helpers,
   toggleFollow, postWall, logout and the gpe/pe state declarations
   stay here (profile view and back guard read them synchronously). */
let __profileChunkPromise=null;
function loadProfileChunk(){
  if(window.__profileChunk)return Promise.resolve(window.__profileChunk);
  if(!__profileChunkPromise)__profileChunkPromise=loadLazyChunk('/chunk/profile.js?v=1','__profileChunk',{retry:()=>loadProfileChunk()})
    .catch(e=>{__profileChunkPromise=null;throw e;});
  return __profileChunkPromise;
}
async function openBlockedList(){const c=await loadProfileChunk();return c.openBlockedList();}
async function openGlobalProfileEditor(focusId=''){const c=await loadProfileChunk();return c.openGlobalProfileEditor(focusId);}
async function openFollowList(uid,tab='followers',cid=null){const c=await loadProfileChunk();return c.openFollowList(uid,tab,cid);}
async function chooseCommunityProfileToEdit(tabName='basics'){const c=await loadProfileChunk();return c.chooseCommunityProfileToEdit(tabName);}
async function openProfileEditor(scope,cid=null,tabName='basics',focusId=''){const c=await loadProfileChunk();return c.openProfileEditor(scope,cid,tabName,focusId);}
async function openGlobalEdit(){const c=await loadProfileChunk();return c.openGlobalEdit();}
async function openMoreOptions(cid){const c=await loadProfileChunk();return c.openMoreOptions(cid);}
async function openFrames(cid){const c=await loadProfileChunk();return c.openFrames(cid);}
async function openBadges(cid){const c=await loadProfileChunk();return c.openBadges(cid);}
async function editMyNote(){const c=await loadProfileChunk();return c.editMyNote();}
async function editMemberNote(cid){const c=await loadProfileChunk();return c.editMemberNote(cid);}
async function openAchievements(cid,uid=me.id){const c=await loadProfileChunk();return c.openAchievements(cid,uid);}
async function openRanks(cid,myLevel,uid=me.id){const c=await loadProfileChunk();return c.openRanks(cid,myLevel,uid);}
async function openLeaderboards(cid){const c=await loadProfileChunk();return c.openLeaderboards(cid);}
function renderGlobalProfileEditor(){if(window.__profileChunk)return window.__profileChunk.renderGlobalProfileEditor();}
function renderProfileEditor(){if(window.__profileChunk)return window.__profileChunk.renderProfileEditor();}
function gpeCancel(){if(window.__profileChunk)return window.__profileChunk.gpeCancel();}
function peCancel(){if(window.__profileChunk)return window.__profileChunk.peCancel();}
function profileBioImagesHtml(arr){
  return arr&&arr.length?`<div class="upe-bio-imgs">${arr.map(g=>`<img decoding="async" src="${esc(g)}" alt="" loading="lazy">`).join('')}</div>`:'';
}
function profileGalleryHtml(arr){
  return arr&&arr.length?`<div class="upe-gallery-sec"><h3>${L('المعرض','Gallery','Galería')}</h3><div class="pe-gallery">${arr.map(g=>`<span><img decoding="async" src="${esc(g)}" alt="" loading="lazy"></span>`).join('')}</div></div>`:'';
}
/* Global profile editor: edits ONLY the global profile data. */
let gpe=null;
const followInFlight=new Map();
function toggleFollow(uid,cid=null){
  const key=uid+':'+(cid||0);
  if(followInFlight.has(key))return followInFlight.get(key);
  const p=post(`/api/users/${uid}/follow`,cid?{communityId:cid}:{})
    .finally(()=>followInFlight.delete(key));
  followInFlight.set(key,p);return p;
}

/* ---------- Followers / Following lists ---------- */
let followListState=null;
function syncFollowStats(uid,counts){
  if(!counts)return;
  document.querySelectorAll('[data-follow-stat]').forEach(el=>{
    if(+el.dataset.profileUid===uid){const b=el.querySelector('b');if(b)b.textContent=counts[el.dataset.followStat]||0;}
  });
}
async function postWall(uid){const v=$('#wallBody').value.trim();if(!v)return;await post(`/api/users/${uid}/wall`,{body:v});openGlobalProfile(uid,{keepScroll:true});}
function doLogout(){
  openSheet(`<h3>${L('تأكيد تسجيل الخروج؟','Log out?')}</h3>
    <div class="upe-card pad">
    <button class="btn confirm-red" onclick="closeSheet();doLogoutNow()">${L('تسجيل الخروج','Log out')}</button>
    <button class="btn confirm-cancel" onclick="closeSheet()">${L('إلغاء','Cancel')}</button></div>`,'upe-sheet',true);
}
async function doLogoutNow(){
  stopAllMediaForAccountChange();
  stopHeartbeat();await heartbeatBeat({visible:true});
  let pushEndpoint='';
  try{const sub=await currentPushSub();if(sub)pushEndpoint=sub.endpoint;}catch(e){}
  const d=await post('/api/logout',{pushEndpoint}).catch(()=>({user:null}));
  resetAccountClientState();addingAccount=false;me=d.user||null;
  if(me){emailVerifyPromptPending=true;await bootApp();ensurePushSubscription().catch(()=>{});
    toast(L('سجّلت خروجك، وأنت الآن في حساب ','Signed out — you are now in ')+me.name);}
  else{syncGlobalNav();render();}
}
let memberProfileTab='posts';
function profileWikiEntries(cid,uid,m){
  const order=(m&&m.wikiOrder)||[];
  const pins=(m&&m.wikiPins)||[];
  return (commData&&commData.posts?commData.posts:[])
    .filter(p=>p.communityId===cid&&p.type==='wiki'&&!p.wikiCatalogCopyOf&&(p.authorId===uid||pins.includes(p.id)))
    .slice().sort((a,b)=>{
      const ia=order.indexOf(a.id),ib=order.indexOf(b.id);
      if(ia<0&&ib<0)return b.createdAt-a.createdAt;
      if(ia<0)return -1;
      if(ib<0)return 1;
      return ia-ib;
    });
}
function profileWikiMedia(p){
  const media=typeof trendPostMedia==='function'?trendPostMedia(p):null;
  if(media&&media.video)return `<span class="profile-wiki-media"><video src="${esc(media.src)}" muted playsinline preload="metadata"></video></span>`;
  if(media)return `<span class="profile-wiki-media"><img decoding="async" src="${esc(media.src)}" alt="" loading="lazy"></span>`;
  return `<span class="profile-wiki-media">${icon('book',38)}</span>`;
}
function profileWikiSection(cid,uid,m,isMe){
  const entries=profileWikiEntries(cid,uid,m);
  const cards=entries.map(p=>{window._postCache=window._postCache||{};window._postCache[p.id]=p;
    return `<button class="profile-wiki-card" onclick="openProfileWikiEntry(${p.id},${cid},${uid})" aria-label="${esc(p.title||L('مدخل ويكي','Wiki entry'))}">${profileWikiMedia(p)}<span class="profile-wiki-name">${esc(p.title||L('مدخل ويكي','Wiki entry'))}</span></button>`;}).join('');
  return `<section class="profile-wiki">
    <div class="profile-wiki-head"><h3>${L('مداخل الويكي','Wiki entries')}</h3>
    ${isMe&&entries.length?`<button class="profile-wiki-reorder" onclick="openProfileWikiReorder(${cid},${uid})"><span class="pw-chev">${icon('back',17)}</span>${L('إعادة ترتيب','Reorder')}</button>`:''}</div>
    <div class="profile-wiki-row">
      ${isMe?`<button class="profile-wiki-add" onclick="openCreatePost(${cid},'wiki')" aria-label="${L('إنشاء مدخل ويكي جديد','Create a new wiki entry')}" title="${L('إنشاء مدخل ويكي جديد','Create a new wiki entry')}">+</button>`:''}
      ${cards||(isMe?'':`<div class="profile-wiki-empty">${L('لا مداخل ويكي بعد','No wiki entries yet')}</div>`)}
    </div></section>`;
}
function openProfileWikiEntry(pid,cid,uid){return openWikiEntry(pid,cid);}
let profileWikiOrderState=null;
function openProfileWikiReorder(cid,uid){
  const m=commData?[...(commData.members||[]),...(commData.bannedMembers||[])].find(x=>x.id===uid):null;
  profileWikiOrderState={cid,uid,ids:profileWikiEntries(cid,uid,m).map(p=>p.id),saving:false};
  renderProfileWikiReorder();
}
function renderProfileWikiReorder(){
  const st=profileWikiOrderState;if(!st)return;
  const byId=id=>(window._postCache||{})[id]||(commData.posts||[]).find(p=>p.id===id);
  openSheet(`<h3>${L('إعادة ترتيب مداخل الويكي','Reorder wiki entries')}</h3>
    <p class="muted" style="line-height:1.7">${L('قدّم أو أخّر كل مدخل، ثم احفظ. بيظهر الترتيب نفسه لكل من يفتح بروفايلك.','Move each entry earlier or later, then save. Everyone who opens your profile will see the same order.')}</p>
    ${st.ids.map((id,i)=>{const p=byId(id);if(!p)return '';const media=typeof trendPostMedia==='function'?trendPostMedia(p):null;
      return `<div class="profile-wiki-order-row">${media&&!media.video?`<img decoding="async" src="${esc(media.src)}" alt="">`:`<span class="profile-wiki-order-thumb">${icon('book',22)}</span>`}
      <b>${esc(p.title||L('مدخل ويكي','Wiki entry'))}</b>
      <button class="profile-wiki-move" ${i===0?'disabled':''} onclick="moveProfileWiki(${i},-1)" aria-label="${L('تقديم','Move earlier')}" title="${L('تقديم','Move earlier')}">↑</button>
      <button class="profile-wiki-move" ${i===st.ids.length-1?'disabled':''} onclick="moveProfileWiki(${i},1)" aria-label="${L('تأخير','Move later')}" title="${L('تأخير','Move later')}">↓</button></div>`;}).join('')||`<p class="muted">${L('لا مداخل ويكي بعد','No wiki entries yet')}</p>`}
    <button class="btn primary" style="width:100%;margin-top:16px" ${st.saving?'disabled':''} onclick="saveProfileWikiOrder()">${st.saving?L('جارٍ الحفظ…','Saving…'):L('حفظ الترتيب','Save order')}</button>
    <button class="sheet-item" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`,null,true);
}
function moveProfileWiki(i,dir){
  const st=profileWikiOrderState;if(!st)return;
  const j=i+dir;if(j<0||j>=st.ids.length)return;
  [st.ids[i],st.ids[j]]=[st.ids[j],st.ids[i]];
  renderProfileWikiReorder();
}
async function saveProfileWikiOrder(){
  const st=profileWikiOrderState;if(!st||st.saving)return;
  st.saving=true;renderProfileWikiReorder();
  try{
    await post('/api/communities/'+st.cid+'/wiki-order',{order:st.ids});
    const cid=st.cid,uid=st.uid;profileWikiOrderState=null;closeSheet();
    toast(L('انحفظ ترتيب الويكي','Wiki order saved'));
    openMemberProfile(cid,uid);
  }catch(e){st.saving=false;renderProfileWikiReorder();toast(e.message);}
}

/* ---- Profile tabs: posts / reposts / wall ---- */
let memberProfileExtra=null,wallSort='newest';
function profileReadMinutes(p){
  const text=[p.title||'',p.body||'',...(p.blogBlocks||[]).map(b=>b.text||'')].join(' ');
  const words=text.trim()?text.trim().split(/\s+/).length:0;
  return Math.max(1,Math.ceil(words/180));
}
function profilePostCard(p,cid,opts={}){
  (window._postCache=window._postCache||{})[p.id]=p;
  const media=trendPostMedia(p);
  const title=p.title||(p.body||'').slice(0,90)||L('منشور','Post');
  const mins=profileReadMinutes(p);
  const actions=`<div class="pp-actions">
      <button class="pp-act ${p.liked?'liked':''}" title="${L('إعجاب','Like')}" aria-label="${L('إعجاب','Like')}" onclick="event.stopPropagation();profileLikePost(${p.id},${cid},this)">${p.liked?icon('heart',17):icon('heart-o',17)}<span>${p.likes||0}</span></button>
      <button class="pp-act ${p.reposted?'reposted':''}" title="${L('إعادة نشر','Repost')}" aria-label="${L('إعادة نشر','Repost')}" onclick="event.stopPropagation();profileRepostPost(${p.id},${cid},this)">${icon('refresh',17)}<span>${p.reposts||0}</span></button>
      <button class="pp-act" title="${L('التعليقات','Comments')}" aria-label="${L('التعليقات','Comments')}" onclick="event.stopPropagation();openTrendPost(${p.id},${cid})">${icon('chat',17)}<span>${p.commentsCount??(p.comments||[]).length}</span></button>
      <button class="pp-act share" title="${L('مشاركة','Share')}" aria-label="${L('مشاركة','Share')}" onclick="event.stopPropagation();shareTrendPost(${p.id})">${icon('share',17)}</button>
    </div>`;
  const meta=`<div class="pp-meta"><span>${postRelTime(p.createdAt)}</span>
      ${opts.pinned?`<span class="pp-reposted">${icon('pin',13)} ${L('مثبّت في البروفايل','Pinned to profile')}</span>`:''}
      ${opts.reposted?`<span class="pp-reposted">${icon('refresh',13)} ${L('أعاد نشرها','Reposted')} · ${postRelTime(p.repostedAt||p.createdAt)}</span>`:''}
      <span class="grow"></span>
      <button class="pp-dots" title="${L('خيارات المنشور','Post options','Opciones','Opções','Параметры')}" aria-label="${L('خيارات المنشور','Post options','Opciones','Opções','Параметры')}" onclick="event.stopPropagation();postMenu(${p.id},${cid},${p.authorId},${!!p.canModerate},${!!p.featured},${!!p.hidden},this)">•••</button></div>`;
  if(p.type==='poll'){
    return `<article class="pp-card pp-poll" onclick="openTrendPost(${p.id},${cid})">
    ${meta}
    <div class="pp-poll-title">${icon('chart',20)}<span dir="auto">${esc(title)}</span></div>
    ${p.body?`<div class="pp-desc" dir="auto">${esc(p.body)}</div>`:''}
    ${pollOptionsHtml(p)}
    ${actions}</article>`;
  }
  if(p.type==='blog'){
    const summary=(p.body||(p.blogBlocks||[]).filter(b=>b.type==='text').map(b=>b.text).join(' ')).trim().slice(0,180);
    return `<article class="pp-card pp-blog${media?'':' pp-blog-text'}" onclick="openTrendPost(${p.id},${cid})">
    ${meta}
    ${media?`<div class="pp-cover wide">${media.video?`<video src="${esc(media.src)}" muted playsinline preload="metadata"></video>`:`<img decoding="async" src="${esc(media.src)}" alt="" loading="lazy">`}</div>`:''}
    <div class="pp-title" dir="auto">${esc(title)}</div>
    ${summary?`<div class="pp-desc" dir="auto">${esc(summary)}</div>`:''}
    <div class="pp-read">${L('اقرأ المزيد','Read more','Leer más','Leia mais','Читать далее')} · ${mins===1?L('دقيقة قراءة','1 minute read','1 minuto de lectura','1 minuto de leitura','1 минута чтения'):L(mins+' دقائق قراءة',mins+' minute read',mins+' minutos de lectura',mins+' minutos de leitura',mins+' минут чтения')}</div>
    ${actions}</article>`;
  }
  return `<article class="pp-card" onclick="openTrendPost(${p.id},${cid})">
    <div class="pp-meta"><span>${postRelTime(p.createdAt)}</span>
      ${opts.pinned?`<span class="pp-reposted">${icon('pin',13)} ${L('مثبّت في البروفايل','Pinned to profile')}</span>`:''}
      ${opts.reposted?`<span class="pp-reposted">${icon('refresh',13)} ${L('أعاد نشرها','Reposted')} · ${postRelTime(p.repostedAt||p.createdAt)}</span>`:''}</div>
    <div class="pp-cover">${media?(media.video?`<video src="${esc(media.src)}" muted playsinline preload="metadata"></video>`:`<img decoding="async" src="${esc(media.src)}" alt="" loading="lazy">`):icon(trendTypeIcon(p.type),46)}</div>
    <div class="pp-title">${esc(title)}</div>
    <div class="pp-read">${L('اقرأ المزيد','Read more')}، ${mins===1?L('دقيقة قراءة','1 minute read'):L(mins+' دقائق قراءة',mins+' minute read')}</div>
    ${actions}</article>`;
}
async function profileLikePost(pid,cid,btn){
  if(previewGate(cid)||btn.disabled)return;btn.disabled=true;
  try{const d=await post(`/api/posts/${pid}/like`);if(d.post){window._postCache[pid]=d.post;applyRepUpdate(d.post.communityId,d.post.authorId,d.authorRep,d.authorLevel);}
    const cur=memberProfileExtra;if(cur)openMemberProfile(cur.cid,cur.uid,{keepScroll:true});
  }catch(e){toast(e.message);btn.disabled=false;}
}
async function profileRepostPost(pid,cid,btn){
  if(previewGate(cid)||btn.disabled)return;btn.disabled=true;
  try{const d=await post(`/api/posts/${pid}/repost`);if(d.post)window._postCache[pid]=d.post;
    toast(d.post&&d.post.reposted?L('أعدت نشر المنشور','Reposted'):L('ألغيت إعادة النشر','Repost removed'));
    const cur=memberProfileExtra;if(cur)openMemberProfile(cur.cid,cur.uid,{keepScroll:true});
  }catch(e){toast(e.message);btn.disabled=false;}
}
function wallSorted(list){
  const arr=(list||[]).slice();
  if(wallSort==='oldest')arr.sort((a,b)=>a.createdAt-b.createdAt);
  else if(wallSort==='top')arr.sort((a,b)=>((b.likes||0)-(a.likes||0))||(b.createdAt-a.createdAt));
  else arr.sort((a,b)=>b.createdAt-a.createdAt);
  return arr;
}
function wallTabHtml(cid,uid,isMe,extra){
  const wall=extra?extra.wall:[];
  const canComment=extra&&extra.canComment;
  const policy=extra?extra.wallPolicy:'all';
  let composer='';
  if(canComment){
    composer=`<div class="wall-composer">${avatar(me,38)}
      <input id="wallInput" maxlength="500" placeholder="${L('اكتب شيئًا…','Write something…')}" onkeydown="if(event.key==='Enter')sendWallComment(${cid},${uid})">
      <button class="wall-send" onclick="sendWallComment(${cid},${uid})">${L('نشر','Post')}</button></div>`;
  }else if(extra&&extra.previewing){
    composer=`<div class="wall-note">${L('لازم تنضم للمجتمع أول عشان تكتب على الحائط','Join the community first to write on the wall')}</div>`;
  }else if(extra&&extra.blocked){
    composer=`<div class="wall-note">${L('التعليق على الحائط موقوف بسبب الحظر','Wall comments are stopped because of a block')}</div>`;
  }else{
    composer=`<div class="wall-note">${policy==='self'?L('صاحب البروفايل مقفل التعليقات على نفسه فقط','The profile owner allows only themselves to comment'):L('التعليق على هذا الحائط للأعضاء اللي يتابعهم صاحب البروفايل فقط','Only members the profile owner follows can comment here')}</div>`;
  }
  const tools=`<div class="wall-tools">
    ${isMe?`<button class="wall-tool" onclick="openWallSettings(${cid},${uid})">${icon('settings',19)}${L('إعدادات الحائط','Wall settings')}</button>`:''}
    <button class="wall-tool" onclick="openWallSort(${cid},${uid})">${icon('menu',19)}${L('ترتيب التعليقات','Sort comments')}</button></div>`;
  const comments=wallSorted(wall).map(w=>`<div class="wall-comment">
    <div class="wall-comment-head">
      <button onclick="openMemberProfile(${cid},${w.fromId})" aria-label="${esc(w.author?memberDisplayName(w.author):'')}">${avatar(w.author,40)}</button>
      <div><b>${esc(w.author?memberDisplayName(w.author):L('عضو','Member'))}</b><span>${postRelTime(w.createdAt)}</span></div>
    </div>
    <div class="wall-comment-body">${esc(w.body)}</div>
    <div class="wall-comment-actions">
      <button class="pp-act ${w.liked?'liked':''}" title="${L('إعجاب','Like')}" aria-label="${L('إعجاب','Like')}" onclick="likeWallComment(${cid},${uid},${w.id},this)">${w.liked?icon('heart',16):icon('heart-o',16)}<span>${w.likes||0}</span></button>
      ${w.canDelete?`<button class="wall-del" onclick="deleteWallComment(${cid},${uid},${w.id})">${icon('trash',14)} ${L('حذف','Delete')}</button>`:''}
    </div></div>`).join('');
  return composer+tools+(comments||`<div class="pp-empty">${L('لا تعليقات على الحائط بعد','No wall comments yet')}</div>`);
}
async function sendWallComment(cid,uid){
  if(previewGate(cid))return;
  const inp=$('#wallInput');const v=inp?inp.value.trim():'';
  if(!v){toast(L('اكتب شيئًا','Write something'));return;}
  try{await post(`/api/communities/${cid}/wall`,{toId:uid,body:v});
    toast(L('انكتب على الحائط','Posted to the wall'));
    openMemberProfile(cid,uid,{keepScroll:true});
  }catch(e){toast(e.message);}
}
async function likeWallComment(cid,uid,wid,btn){
  if(previewGate(cid)||btn.disabled)return;btn.disabled=true;
  try{const d=await post(`/api/communities/${cid}/wall-like`,{id:wid});
    btn.classList.toggle('liked',!!d.liked);
    btn.innerHTML=`${d.liked?icon('heart',16):icon('heart-o',16)}<span>${d.likes||0}</span>`;
    if(memberProfileExtra){const w=(memberProfileExtra.wall||[]).find(x=>x.id===wid);if(w){w.likes=d.likes;w.liked=d.liked;}}
  }catch(e){toast(e.message);}
  btn.disabled=false;
}
async function deleteWallComment(cid,uid,wid){
  if(!confirm(L('حذف تعليق الحائط؟','Delete this wall comment?')))return;
  try{await post(`/api/communities/${cid}/wall-delete`,{id:wid});
    toast(L('انحذف التعليق','Comment deleted'));
    openMemberProfile(cid,uid,{keepScroll:true});
  }catch(e){toast(e.message);}
}
function openWallSettings(cid,uid){
  const cur=memberProfileExtra?memberProfileExtra.wallPolicy:'all';
  const opts=[['all',L('الجميع','Everyone')],['following',L('الأعضاء اللي أتابعهم','Members I follow')],['self',L('أنا فقط','Only me')]];
  openSheet(`<h3>${L('السماح بالتعليق على بروفايلي','Who can comment on my profile')}</h3>
    ${opts.map(([v,l])=>`<button class="sheet-item" onclick="saveWallSettings(${cid},${uid},'${v}')">${l}${cur===v?` <span style="color:#12b76a;font-weight:900">✓</span>`:''}</button>`).join('')}
    <button class="sheet-item" style="color:#d92d20" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`);
}
async function saveWallSettings(cid,uid,policy){
  try{await post(`/api/communities/${cid}/wall-settings`,{policy});closeSheet();
    toast(L('انحفظت إعدادات الحائط','Wall settings saved'));
    openMemberProfile(cid,uid,{keepScroll:true});
  }catch(e){toast(e.message);}
}
function openWallSort(cid,uid){
  const opts=[['top',L('الأبرز','Top')],['newest',L('الأحدث أولًا','Newest first')],['oldest',L('الأقدم أولًا','Oldest first')]];
  openSheet(`<h3>${L('ترتيب التعليقات','Sort comments')}</h3>
    ${opts.map(([v,l])=>`<button class="sheet-item" onclick="wallSort='${v}';closeSheet();openMemberProfile(${cid},${uid},{keepScroll:true})">${l}${wallSort===v?` <span style="color:#12b76a;font-weight:900">✓</span>`:''}</button>`).join('')}
    <button class="sheet-item" onclick="closeSheet();openMemberProfile(${cid},${uid},{keepScroll:true})">${L('تحديث','Refresh')}</button>
    <button class="sheet-item" style="color:#d92d20" onclick="closeSheet()">${L('إلغاء','Cancel')}</button>`);
}
async function openMemberProfile(cid,uid,opts={}){
  curRoomFx=null;
  clearTimers();
  const d=await api('/api/communities/'+cid);const c=d.community;commData=d;
  if(isCommunityLocked()&&lockedCommunityId!==cid){guardGlobalNavigation();return openCommunity(lockedCommunityId,commTab||'trend',true);}
  if(!validateCommunityAccess(c)){
    if(isCommunityLocked())return;
    if(c.previewable)previewCommunityId=cid;
    else return openGlobalProfile(uid,opts);
  }
  curComm=c;recordCommunityScreen({type:'member',cid,uid});syncGlobalNav();
  const m=d.members.find(x=>x.id===uid)||(d.leftMembers||[]).find(x=>x.id===uid)||(d.bannedMembers||[]).find(x=>x.id===uid);
  if(!m){toast(L('هذا العضو مو في المجتمع','This member is not in the community','Este miembro no está en la comunidad','Este membro não está na comunidade','Этот участник не в сообществе'));return openCommunity(cid);}
  const isMe=uid===me.id,official=isRuckusOfficialUser(m),note=official?{text:'',color:'#ffffff'}:(m.noteLocal||{text:'',color:'#ffffff'}),bg=m.bgLocal||m.bg;
  const nextRep=REP_LEVELS[m.level]||200000,prevRep=REP_LEVELS[m.level-1]||0;
  const pct=m.level>=20?100:Math.min(100,Math.max(8,(m.rep-prevRep)/Math.max(1,nextRep-prevRep)*100));
  const viewerIsMod=['agent','leader','curator'].includes(c.role);
  if(m.status==='banned'&&!isMe&&!viewerIsMod){
    view.innerHTML=`<div class="banned-profile" data-banned-profile>
      <div class="banned-profile-bar"><button aria-label="${L('رجوع','Back')}" onclick="navBack()">${icon('back',24)}</button><button class="bp-menu" aria-label="${L('خيارات العضو','Member options')}" onclick="profileOtherMenu(${cid},${uid})">•••</button></div>
      <div class="banned-profile-banner">${L('هذا العضو محظور لأنه خالف الإرشادات','This member is banned because they violated the guidelines')}</div>
      <div class="banned-profile-main">
        <div class="banned-profile-avatar" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.2"/><path d="M3.5 21c.8-4.4 4.2-6.6 8.5-6.6s7.7 2.2 8.5 6.6z"/></svg></div>
        <div class="banned-profile-name">${nameTextHtml(m)}</div>
        <div class="profile2-level"><div class="fill" style="width:${pct}%"></div><span class="lv-medal">${lvBadge(m.level,26)}</span><span class="lv-text">${L('المستوى '+m.level,'Level '+m.level)}</span></div>
        <button class="banned-follow${m.isFollowing?' following':''}" onclick="toggleFollow(${uid},${cid}).then(()=>openMemberProfile(${cid},${uid},{keepScroll:true}))">${m.isFollowing?L('تتابعه','Following'):'+ '+L('متابعة','Follow')}</button>
        <div class="banned-profile-stats">
          <div><b>${m.rep||0}</b><span>${L('الشعبية','Reputation')}</span></div>
          <button onclick="openFollowList(${uid},'following',${cid})"><b>${m.following||0}</b><span>${L('يتابع','Following')}</span></button>
          <button onclick="openFollowList(${uid},'followers',${cid})"><b>${m.followers||0}</b><span>${L('المتابعون','Followers')}</span></button>
        </div>
      </div>
    </div>
    <div class="banned-profile-lower"><h3>Bio</h3>${m.joinedAt?`<span class="bp-since" data-member-since="${m.joinedAt}">${memberSinceLabel(m.joinedAt)}</span>`:''}<p>${L('لا نبذة مكتوبة بعد!','No bio written yet!')}</p></div>`;
    profileScrollTop(opts);
    return;
  }
  let extra=null;
  try{extra=await api(`/api/communities/${cid}/profile-tabs?userId=${uid}`);}catch(e){extra={reposts:[],wall:[],wallCount:0,wallPolicy:m.wallCommentPolicy||'all',canComment:false,isOwner:isMe,blocked:false,previewing:isPreviewing(cid)};}
  /* Official account: posts from all communities (server-filtered by
     visibility), so its profile never reads 0 outside the forum it
     posted in. Everyone else: this community's posts only. */
  const myPosts=(official&&Array.isArray(extra.officialPosts))
    ?extra.officialPosts.slice().sort((a,b)=>b.createdAt-a.createdAt)
    :(d.posts||[]).filter(p=>p.authorId===uid&&p.type!=='wiki').slice().sort((a,b)=>b.createdAt-a.createdAt);
  memberProfileExtra={cid,uid,...extra};
  if(official||!['posts','reposts','wall','saved'].includes(memberProfileTab)||(memberProfileTab==='saved'&&!isMe))memberProfileTab='posts';
  const tabs=official?[['posts',L('المنشورات','Posts')+' '+myPosts.length]]:[['posts',L('المنشورات','Posts')+' '+myPosts.length],['reposts',L('إعادة النشر','Reposts')],['wall',L('الحائط','Wall')+' '+(extra.wallCount||0)],...(isMe?[['saved',L('المحفوظة','Saved')]]:[])];
  const pinnedPosts=(extra.pinnedPosts||[]);
  const pinnedIds=new Set(pinnedPosts.map(p=>p.id));
  const content=memberProfileTab==='posts'
    ?((pinnedPosts.length||myPosts.length)
      ?pinnedPosts.map(p=>profilePostCard(p,p.communityId||cid,{pinned:true})).join('')
        +myPosts.filter(p=>!pinnedIds.has(p.id)).map(p=>profilePostCard(p,p.communityId||cid)).join('')
        +`<div class="pp-foot">${myPosts.length} ${myPosts.length===1?L('منشور','post'):L('منشورات','posts')}</div>`
      :`<div class="pp-empty">${official?L('لا منشورات بعد','No posts yet'):L('لا منشورات في هذا المجتمع بعد','No posts in this community yet')}</div>`)
    :memberProfileTab==='saved'
    ?((extra.savedPosts||[]).length?extra.savedPosts.map(p=>profilePostCard(p,cid)).join('')+`<div class="pp-foot">${extra.savedPosts.length} ${L('محفوظة','saved')}</div>`
      :`<div class="pp-empty">${L('لا منشورات محفوظة بعد — احفظ من قائمة ⋯ في أي منشور','No saved posts yet — save from the ⋯ menu on any post')}</div>`)
    :memberProfileTab==='reposts'
    ?((extra.reposts||[]).length?extra.reposts.map(p=>profilePostCard(p,cid,{reposted:true})).join('')+`<div class="pp-foot">${extra.reposts.length} ${L('إعادة نشر','reposts')}</div>`
      :`<div class="pp-empty">${L('لا إعادة نشر بعد','No reposts yet')}</div>`)
    :wallTabHtml(cid,uid,isMe,extra);
  if(!isMe)recordProfileVisit(uid,cid);
  view.innerHTML=(m.status==='banned'?`<div class="profile-hide-bar" data-banned-bar>${icon('ban',20)}<span class="grow">${L('هذا العضو محظور من هذا المجتمع','This member is banned from this community')}${m.banCategory?`<small>${esc(m.banCategory)}${m.banNote?' — '+esc(m.banNote):''}</small>`:''}</span></div>`:'')+profileHideBar(cid,uid,m,c.role)+profileResetBar(cid,uid,m,c)+
    profile2Top({
      back:`navBack()`,isMe,visibility:m.visibility,online:official?false:m.online,lastSeenAt:official?null:m.lastSeenAt,inviteCount:m.inviteCount,inviteCountVisible:official?false:m.inviteCountVisible,
      official,menu:`profileSelfMenu(${cid})`,otherMenu:isMe?'':`profileOtherMenu(${cid},${uid})`,visibilityAction:`toggleVisibility('member',${cid},${uid})`,visitorsToday:official?0:(m.visitorsToday||0),visitorsCid:cid,
      coverStyle:profileCoverStyle(bg,m.cover),
      center:profile2Center(m,{note,noteClick:official?'':(isMe?`openProfileEditor('community',${cid},'note')`:''),
        level:official?null:{value:m.level,onclick:`openAchievements(${cid},${uid})`},pct,role:m.role,titles:official?[]:m.titles,featured:m.featuredMember,avatarClick:isMe?'':`openOtherProfilePhoto('member',${cid},${uid})`,actions:profileActions(m,isMe,cid)}),
      ribbons:official?'':profile2Ribbons(m.streak,isMe?m.coins:null,isMe?'member:'+cid+':'+uid:null,(!isMe&&m.donationCoinVisible!==false)?(isPreviewing(cid)?`showPreviewJoinPrompt(${cid})`:`openDonate(${uid},${cid})`):null),
      stats:official?'':profile2Stats(m.rep,m.following,m.followers,uid,cid)
    })+profile2Lower({
      officialOnly:official,
      music:m.musicLocal||'',song:m.profileSong||null,isMe,cid,
      title:(m.titles&&m.titles.length)?'':m.titleLocal||(m.roleBadgeVisible===false?'':m.role==='agent'?'وكيل مجتمع '+c.name:m.role==='leader'?'القائد في '+c.name:m.role==='curator'?'منسق في '+c.name:''),
      badges:((m.badgesLocal&&m.badgesLocal.length)?`<div style="margin-top:14px">${m.badgesLocal.map(b=>`<span class="badge-chip" style="background:#f3f4f6;color:#333">${icon('medal',16)} ${esc(achievementBadgeLabel(b))}</span>`).join('')}</div>`:'')+peakBadgesHtml(m.peakBadges),
      bio:m.bioLocal||'',joinedAt:m.joinedAt,font:m.fontLocal,bioImages:m.bioImagesLocal,gallery:m.galleryLocal,wiki:profileWikiSection(cid,uid,m,isMe),
      tabs:`<div class="profile2-tabs">${tabs.map(([t,l])=>`<button class="${memberProfileTab===t?'on':''}" onclick="memberProfileTab='${t}';openMemberProfile(${cid},${uid},{keepScroll:true})">${l}</button>`).join('')}</div>`,
      content,
      fab:isMe?`<button class="profile2-fab create-plus-trigger" aria-label="${L('إنشاء محتوى','Create content')}" aria-expanded="false" style="background:${commThemeColor(c)}" onclick="toggleCreateMenu(${cid},this)">+</button>`:''
    });
  bindPosts(()=>openMemberProfile(cid,uid,{keepScroll:true}));
  profileScrollTop(opts);
}

/* ---------- Profile song sheet (Audius / My audio / Spotify) ---------- */
let psState=null;
function stopSongPreview(){
  if(profileAudio&&profileAudioKey.startsWith('preview:'))stopProfileAudio();
}
async function openProfileSong(cid,returnEditor=false){
  const gen=sheetGen;
  const member=cid&&commData&&commData.members?commData.members.find(x=>x.id===me.id):null;
  let current=member?member.profileSong||null:null;
  if(!cid&&!returnEditor){try{const d=await api('/api/users/'+me.id);current=(d.globalProfile&&d.globalProfile.profileSong)||null;}catch(e){}}
  if(!sheetGenSame(gen))return;
  psState={cid:cid||null,tab:'audius',query:'',results:[],loading:false,error:'',searched:false,
    spotifyUrl:'',spotifyTrack:null,spotifyError:'',upload:null,uploadError:'',saving:false,
    current,returnEditor:!!returnEditor};
  renderProfileSongSheet();
}
function psTab(tab){if(!psState)return;stopSongPreview();psState.tab=tab;renderProfileSongSheet();}
function psCurrentHtml(){
  const c=psState.current;if(!c)return '';
  return `<div class="ps-current">${icon('music',18)}<span><b>${esc(c.title)}</b>${c.artist?' — '+esc(c.artist):''}<br><span style="color:#047857">${songSourceLabel(c)}</span></span>
    <button onclick="removeProfileSong(${psState.cid},true)">${L('إزالة','Remove','Quitar','Remover','Удалить')}</button></div>`;
}
function psResultHtml(t,i){
  return `<div class="ps-result">
    ${t.artwork?`<img decoding="async" src="${esc(t.artwork)}" alt="">`:`<span class="ps-art">${icon('music',24)}</span>`}
    <span class="grow"><b>${esc(t.title)}</b><span>${esc(t.artist||'Audius')}${t.duration?' • '+fmtSongTime(t.duration):''}</span></span>
    <button class="ps-mini-play" aria-label="${L('معاينة','Preview','Vista previa','Pré-visualizar','Предпросмотр')}" onclick="previewAudius(${i},this)">${icon('play',18)}</button>
    <button class="ps-choose" onclick="chooseProfileSong(psState.results[${i}])" ${psState.saving?'disabled':''}>${L('اختيار','Choose','Elegir','Escolher','Выбрать')}</button>
  </div>`;
}
function renderProfileSongSheet(){
  if(!psState)return;
  const st=psState;let body='';
  if(st.tab==='audius'){
    body=`<div class="ps-search">
      <input id="ps-audius-q" placeholder="${L('بحث','Search','Buscar','Buscar','Поиск')}" value="${esc(st.query)}" maxlength="100"
        oninput="psState.query=this.value" onkeydown="if(event.key==='Enter')searchAudius()">
      <button class="ps-search-btn" onclick="searchAudius()" ${st.loading?'disabled':''}>${st.loading?'…':L('بحث','Search','Buscar','Buscar','Поиск')}</button></div>
      ${st.error?`<div class="ps-error"><span>${esc(st.error)}</span><button onclick="searchAudius()">${L('إعادة المحاولة','Retry','Reintentar','Tentar de novo','Повторить')}</button></div>`:''}
      ${st.loading?`<p class="ps-note">${L('جارٍ البحث في Audius…','Searching Audius…','Buscando en Audius…','Buscando no Audius…','Поиск в Audius…')}</p>`:''}
      ${!st.loading&&st.searched&&!st.error&&!st.results.length?`<p class="ps-note">${L('لا نتائج — جرّب اسم أغنية أو فنان ثاني.','No results — try another song or artist.','Sin resultados: prueba otra canción o artista.','Sem resultados — tente outra música ou artista.','Нет результатов — попробуйте другую песню или исполнителя.')}</p>`:''}
      <div>${st.results.map(psResultHtml).join('')}</div>
      ${!st.searched?`<p class="ps-note">${st.cid?L('ابحث في كتالوج Audius، عاين الأغنية، ثم اخترها أغنية لبروفايلك في هذا المجتمع.','Search the Audius catalog, preview the song, then choose it as your profile song in this community.','Busca en el catálogo de Audius, escucha la canción y elígela como canción de tu perfil en esta comunidad.','Busque no catálogo do Audius, ouça a música e escolha-a como música do seu perfil nesta comunidade.','Ищите в каталоге Audius, прослушайте песню и выберите её песней профиля в этом сообществе.'):L('ابحث في كتالوج Audius، عاين الأغنية، ثم اخترها أغنية لبروفايلك العالمي.','Search the Audius catalog, preview the song, then choose it as your global profile song.','Busca en el catálogo de Audius, escucha la canción y elígela como canción de tu perfil global.','Busque no catálogo do Audius, ouça a música e escolha-a como música do seu perfil global.','Ищите в каталоге Audius, прослушайте песню и выберите её песней глобального профиля.')}</p>`:''}`;
  }else if(st.tab==='upload'){
    const u=st.upload;
    body=`<label class="ps-upload">${icon('upload',30)}<b>${u?esc(u.fileName):L('ارفع صوتك','Upload your audio','Sube tu audio','Envie seu áudio','Загрузите своё аудио')}</b>
      <span>${L('MP3 أو WAV أو OGG أو M4A أو AAC أو WebM — حتى 1.25MB','MP3, WAV, OGG, M4A, AAC or WebM — up to 1.25MB','MP3, WAV, OGG, M4A, AAC o WebM, hasta 1.25MB','MP3, WAV, OGG, M4A, AAC ou WebM — até 1,25MB','MP3, WAV, OGG, M4A, AAC или WebM — до 1,25 МБ')}</span>
      <input type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.webm" class="hidden" onchange="psPickAudio(this)"></label>
      ${st.uploadError?`<div class="ps-error"><span>${esc(st.uploadError)}</span></div>`:''}
      ${u?`<input class="ps-field" id="ps-upload-title" maxlength="160" placeholder="${L('عنوان الأغنية','Song title','Título de la canción','Título da música','Название песни')}" value="${esc(u.title)}" oninput="psState.upload.title=this.value">
      <input class="ps-field" id="ps-upload-artist" maxlength="120" placeholder="${L('الفنان (اختياري)','Artist (optional)','Artista (opcional)','Artista (opcional)','Исполнитель (необязательно)')}" value="${esc(u.artist)}" oninput="psState.upload.artist=this.value">
      <div class="ps-result">${icon('music',24)}<span class="grow"><b>${esc(u.title||u.fileName)}</b><span>${u.duration?fmtSongTime(u.duration)+' • ':''}${Math.round(u.size/1024)} KB</span></span>
      <button class="ps-mini-play" aria-label="${L('معاينة','Preview','Vista previa','Pré-visualizar','Предпросмотр')}" onclick="previewUpload(this)">${icon('play',18)}</button></div>
      <button class="ps-save" onclick="chooseUploadSong()" ${st.saving?'disabled':''}>${L('استخدم هذه الأغنية','Use this song','Usar esta canción','Usar esta música','Использовать эту песню')}</button>`:''}`;
  }else{
    const t=st.spotifyTrack;
    body=`<div class="ps-search">
      <input id="ps-spotify-url" placeholder="${L('الصق رابط أغنية Spotify','Paste Spotify track link','Pega el enlace de la canción de Spotify','Cole o link da música do Spotify','Вставьте ссылку на трек Spotify')}" value="${esc(st.spotifyUrl)}" maxlength="500"
        oninput="psState.spotifyUrl=this.value" onkeydown="if(event.key==='Enter')loadSpotifyTrack()">
      <button class="ps-search-btn" onclick="loadSpotifyTrack()" ${st.loading?'disabled':''}>${st.loading?'…':L('بحث','Search','Buscar','Buscar','Поиск')}</button></div>
      <p class="ps-note">${L('الصق رابط أغنية من Spotify (Share ← Copy link). بحث كتالوج Spotify الكامل يحتاج حساب مطوّر، فهنا الاختيار بالرابط مع مشغّل Spotify الرسمي للمعاينة والتشغيل.','Paste a Spotify track link (Share ← Copy link). Full Spotify catalog search needs a developer account, so here you choose by link with the official Spotify player for preview and playback.','Pega el enlace de una canción de Spotify (Share ← Copy link). La búsqueda completa en Spotify requiere cuenta de desarrollador; aquí eliges por enlace con el reproductor oficial.','Cole o link de uma música do Spotify (Share ← Copy link). A busca completa no Spotify exige conta de desenvolvedor; aqui você escolhe pelo link com o player oficial.','Вставьте ссылку на трек Spotify (Share ← Copy link). Полный поиск по каталогу Spotify требует аккаунта разработчика, поэтому здесь выбор по ссылке с официальным плеером.')}</p>
      ${st.spotifyError?`<div class="ps-error"><span>${esc(st.spotifyError)}</span><button onclick="loadSpotifyTrack()">${L('إعادة المحاولة','Retry','Reintentar','Tentar de novo','Повторить')}</button></div>`:''}
      ${t?`<div class="ps-result">${t.artwork?`<img decoding="async" src="${esc(t.artwork)}" alt="">`:`<span class="ps-art">${icon('music',24)}</span>`}
        <span class="grow"><b>${esc(t.title)}</b><span>${esc(t.artist||'Spotify')}</span></span></div>
        <iframe class="spotify-embed" src="${esc(safeHttpsHost(t.embedUrl,'open.spotify.com'))}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Spotify player"></iframe>
        <button class="ps-save" onclick="chooseProfileSong(psState.spotifyTrack)" ${st.saving?'disabled':''}>${L('استخدم هذه الأغنية','Use this song','Usar esta canción','Usar esta música','Использовать эту песню')}</button>`:''}`;
  }
  return openSheet(`<div class="ps-handle"></div>
    <div class="ps-head"><h3>${L('أغنية البروفايل','Profile song','Canción del perfil','Música do perfil','Песня профиля')}</h3><button class="ps-close" aria-label="${L('إغلاق','Close','Cerrar','Fechar','Закрыть')}" onclick="closeSheet()">${icon('x',24)}</button></div>
    ${psCurrentHtml()}
    <div class="ps-tabs">
      <button class="${st.tab==='audius'?'on':''}" onclick="psTab('audius')">Audius</button>
      <button class="${st.tab==='upload'?'on':''}" onclick="psTab('upload')">${L('صوتي','My audio','Mi audio','Meu áudio','Моё аудио')}</button>
      <button class="${st.tab==='spotify'?'on':''}" onclick="psTab('spotify')">Spotify</button>
    </div>${body}`,'ps-sheet'+(st.returnEditor?' upe-sheet':''));
}
async function searchAudius(){
  if(!psState||psState.loading)return;
  const q=(psState.query||'').trim();
  if(q.length<2){psState.error=L('اكتب حرفين على الأقل للبحث','Type at least two characters to search','Escribe al menos dos caracteres para buscar','Digite pelo menos dois caracteres para buscar','Введите не менее двух символов для поиска');renderProfileSongSheet();return;}
  stopSongPreview();psState.loading=true;psState.error='';psState.searched=true;const gen=renderProfileSongSheet();
  try{
    const d=await api('/api/music/audius/search?q='+encodeURIComponent(q));
    psState.results=d.tracks||[];
  }catch(e){psState.results=[];psState.error=e.message||L('تعذر الاتصال بـAudius الآن','Could not connect to Audius right now','No se pudo conectar con Audius ahora','Não foi possível conectar ao Audius agora','Не удалось подключиться к Audius');}
  psState.loading=false;if(sheetGenAlive(gen))renderProfileSongSheet();
}
function previewAudius(i,btn){
  const t=psState&&psState.results[i];if(t)playSongAudio('preview:audius:'+t.id,t.streamUrl,btn);
}
function previewUpload(btn){
  const u=psState&&psState.upload;if(u)playSongAudio('preview:upload',u.audioData,btn);
}
function psPickAudio(input){
  const f=input.files&&input.files[0];if(!f||!psState)return;
  const gen=sheetGen;
  psState.uploadError='';
  const ext=(f.name.split('.').pop()||'').toLowerCase();
  const mimeByExt={mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',m4a:'audio/mp4',aac:'audio/aac',webm:'audio/webm'};
  const type=f.type||mimeByExt[ext]||'';
  if(!/^audio\/(mpeg|mp3|wav|x-wav|ogg|mp4|x-m4a|aac|webm)$/.test(type)){
    psState.upload=null;psState.uploadError=L('هذا الملف مو صوتي — اختر MP3 أو WAV أو OGG أو M4A أو AAC أو WebM','This file is not audio — choose MP3, WAV, OGG, M4A, AAC or WebM','Este archivo no es audio: elige MP3, WAV, OGG, M4A, AAC o WebM','Este arquivo não é áudio — escolha MP3, WAV, OGG, M4A, AAC ou WebM','Этот файл не аудио — выберите MP3, WAV, OGG, M4A, AAC или WebM');
    renderProfileSongSheet();return;
  }
  if(f.size>1250000){
    psState.upload=null;psState.uploadError=L('الملف كبير — الحد الأقصى 1.25MB','File too large — maximum 1.25MB','Archivo demasiado grande: máximo 1.25MB','Arquivo muito grande — máximo 1,25MB','Файл слишком большой — максимум 1,25 МБ');
    renderProfileSongSheet();return;
  }
  const reader=new FileReader();
  reader.onload=()=>{
    let data=String(reader.result||'');
    if(data.startsWith('data:;base64,'))data='data:'+type+';base64,'+data.slice('data:;base64,'.length);
    const title=f.name.replace(/\.[^.]+$/,'').slice(0,160)||'My audio';
    psState.upload={source:'upload',id:'upload',title,artist:'',artwork:'',duration:0,
      audioData:data,streamUrl:data,fileName:f.name,size:f.size};
    const probe=new Audio(data);
    probe.onloadedmetadata=()=>{if(psState&&psState.upload){psState.upload.duration=Math.round(probe.duration||0);if(sheetGenAlive(gen))renderProfileSongSheet();}};
    if(sheetGenAlive(gen))renderProfileSongSheet();
  };
  reader.onerror=()=>{psState.uploadError=L('تعذر قراءة الملف','Could not read the file','No se pudo leer el archivo','Não foi possível ler o arquivo','Не удалось прочитать файл');if(sheetGenAlive(gen))renderProfileSongSheet();};
  reader.readAsDataURL(f);
}
async function loadSpotifyTrack(){
  if(!psState||psState.loading)return;
  const url=(psState.spotifyUrl||'').trim();
  if(!url){psState.spotifyError=L('الصق رابط أغنية Spotify أولًا','Paste a Spotify track link first','Pega primero el enlace de una canción de Spotify','Cole primeiro o link de uma música do Spotify','Сначала вставьте ссылку на трек Spotify');renderProfileSongSheet();return;}
  stopSongPreview();psState.loading=true;psState.spotifyError='';const gen=renderProfileSongSheet();
  try{
    const d=await api('/api/music/spotify?url='+encodeURIComponent(url));
    psState.spotifyTrack=d.track;
  }catch(e){psState.spotifyTrack=null;psState.spotifyError=e.message||L('تعذر جلب بيانات الأغنية','Could not fetch song details','No se pudieron obtener los datos de la canción','Não foi possível obter os dados da música','Не удалось получить данные песни');}
  psState.loading=false;if(sheetGenAlive(gen))renderProfileSongSheet();
}
async function chooseProfileSong(track){
  if(!psState||!track||psState.saving)return;
  psState.saving=true;const gen=renderProfileSongSheet();
  try{
    const cid=psState.cid,returnEditor=psState.returnEditor;
    const r=cid?await post(`/api/communities/${cid}/member-profile`,{profileSong:track})
               :await post('/api/profile',{profileSong:track});
    if(cid&&commData&&commData.members){const m=commData.members.find(x=>x.id===me.id);if(m&&r.member)Object.assign(m,r.member);}
    stopSongPreview();toast(cid?L('انحفظت أغنية بروفايلك في هذا المجتمع','Your profile song was saved in this community','Tu canción de perfil se guardó en esta comunidad','Sua música de perfil foi salva nesta comunidade','Песня профиля сохранена в этом сообществе'):L('انحفظت أغنية بروفايلك العالمي','Your global profile song was saved','Tu canción de perfil global se guardó','Sua música de perfil global foi salva','Песня глобального профиля сохранена'));
    if(!sheetGenAlive(gen))return;
    closeSheet();
    if(returnEditor&&cid&&pe){pe.draft.music=track.title;if(pe.member&&r.member)Object.assign(pe.member,r.member);renderProfileEditor();}
    else if(returnEditor&&!cid&&gpe){gpe.draft.music=track.title;renderGlobalProfileEditor();}
    else if(cid)openMemberProfile(cid,me.id);
    else openGlobalProfile(me.id);
  }catch(e){
    psState.saving=false;if(sheetGenAlive(gen))renderProfileSongSheet();toast(e.message);
  }
}
function chooseUploadSong(){
  const u=psState&&psState.upload;if(!u)return;
  if(!u.title.trim()){psState.uploadError=L('اكتب اسم الأغنية','Enter the song title','Escribe el título de la canción','Digite o título da música','Введите название песни');renderProfileSongSheet();return;}
  chooseProfileSong({source:'upload',id:'upload',title:u.title.trim(),artist:(u.artist||'').trim(),
    artwork:'',duration:u.duration||0,audioData:u.audioData});
}
async function removeProfileSong(cid,fromSheet=false){
  if(!confirm(cid?L('إزالة أغنية البروفايل من هذا المجتمع؟','Remove your profile song from this community?','¿Quitar tu canción de perfil de esta comunidad?','Remover sua música de perfil desta comunidade?','Удалить песню профиля из этого сообщества?'):L('إزالة أغنية البروفايل العالمي؟','Remove your global profile song?','¿Quitar tu canción de perfil global?','Remover sua música de perfil global?','Удалить песню глобального профиля?')))return;
  const gen=sheetGen;
  try{
    const r=cid?await post(`/api/communities/${cid}/member-profile`,{profileSong:null})
               :await post('/api/profile',{profileSong:null});
    if(cid&&commData&&commData.members){const m=commData.members.find(x=>x.id===me.id);if(m&&r.member)Object.assign(m,r.member);}
    stopProfileAudio();toast(L('أُزيلت أغنية البروفايل','Profile song removed','Canción de perfil eliminada','Música de perfil removida','Песня профиля удалена'));
    if(!sheetGenSame(gen))return;
    if(fromSheet&&psState){psState.current=null;
      if(psState.returnEditor&&cid&&pe){pe.draft.music='';closeSheet();renderProfileEditor();return;}
      if(psState.returnEditor&&!cid&&gpe){gpe.draft.music='';closeSheet();renderGlobalProfileEditor();return;}
      renderProfileSongSheet();}
    else if(cid)openMemberProfile(cid,me.id);
    else openGlobalProfile(me.id);
  }catch(e){toast(e.message);}
}

/* ---------- community-only profile editor (no global profile editing) ---------- */
let pe=null;
/* Games load on first open (chunk). Shared game state is declared
   here: screen-restore reads it before the chunk ever loads. */
let gameLobby=null,currentGame=null,gameMatch=null,gameComm=null;
let __gamesChunkPromise=null;
function loadGamesChunk(){
  if(window.__gamesChunk)return Promise.resolve(window.__gamesChunk);
  if(!__gamesChunkPromise)__gamesChunkPromise=loadLazyChunk('/chunk/games.js?v=4','__gamesChunk',{retry:()=>loadGamesChunk()})
    .catch(e=>{__gamesChunkPromise=null;throw e;});
  return __gamesChunkPromise;
}
async function openCommunityGames(cid){const c=await loadGamesChunk();return c.openCommunityGames(cid);}
async function renderGames(){const c=await loadGamesChunk();return c.renderGames();}
async function openGameLobby(game,keepSelection=false){const c=await loadGamesChunk();return c.openGameLobby(game,keepSelection);}
async function renderGameLobby(fromTop){const c=await loadGamesChunk();return c.renderGameLobby(fromTop);}
async function acceptGameInvite(id){const c=await loadGamesChunk();return c.acceptGameInvite(id);}
async function rejectGameInvite(id){const c=await loadGamesChunk();return c.rejectGameInvite(id);}
async function openGameMatch(id){const c=await loadGamesChunk();return c.openGameMatch(id);}
async function startBotGame(game,level){const c=await loadGamesChunk();return c.startBotGame(game,level);}
let walletData=null,walletPage='main',walletReturn='discover';
/* Wallet + community wallet pages: lazy chunk. walletData/walletPage
   and plusRenewalBlocked/plusBuyBusy stay here (nav restore and the
   store sheet read them synchronously). */
let __walletChunkPromise=null;
function loadWalletChunk(){
  if(window.__walletChunk)return Promise.resolve(window.__walletChunk);
  if(!__walletChunkPromise)__walletChunkPromise=loadLazyChunk('/chunk/wallet.js?v=1','__walletChunk',{retry:()=>loadWalletChunk()})
    .catch(e=>{__walletChunkPromise=null;throw e;});
  return __walletChunkPromise;
}
async function openWallet(returnAction){const c=await loadWalletChunk();return c.openWallet(returnAction);}
async function renderWallet(){const c=await loadWalletChunk();return c.renderWallet();}
async function walletReload(page){const c=await loadWalletChunk();return c.walletReload(page);}
async function openCommunityWallet(cid){const c=await loadWalletChunk();return c.openCommunityWallet(cid);}
function renderCommunityWallet(){if(window.__walletChunk)return window.__walletChunk.renderCommunityWallet();}
async function confirmPlusCoinBuy(plan,onConfirm,onCancel){const c=await loadWalletChunk();return c.confirmPlusCoinBuy(plan,onConfirm,onCancel);}
let walletGiftClientId='',walletGiftSending=false;
function plusRenewalBlocked(){if(me&&me.plus&&(+me.plusUntil||0)-Date.now()>3*864e5){toast(L('ماراح تقدر تجّدد الا قبل ثلاثة ايام من انتهاء العضوية','You can only renew within three days of membership expiry','Solo puedes renovar dentro de los tres días previos al vencimiento','Você só pode renovar nos três dias antes do fim da assinatura','Продлить можно только за три дня до окончания подписки'));return true;}return false;}
let plusBuyBusy=false;
/* Store + wheel + Ruckus+ sheet load on first open (chunk), keeping
   the initial page smaller. Stubs below fetch the chunk once. */
let storeTab='Exclusive',storeCid=null,storeFavOnly=false;
let __storeChunkPromise=null;
function loadStoreChunk(){
  if(window.__storeChunk)return Promise.resolve(window.__storeChunk);
  if(!__storeChunkPromise)__storeChunkPromise=loadLazyChunk('/chunk/store.js?v=13','__storeChunk',{retry:()=>loadStoreChunk()})
    .catch(e=>{__storeChunkPromise=null;throw e;});
  return __storeChunkPromise;
}
async function renderStore(cid=null,embed=false){const c=await loadStoreChunk();return c.renderStore(cid,embed);}
async function openCommunityStore(cid){const c=await loadStoreChunk();return c.openCommunityStore(cid);}
async function openPlusSheet(){const c=await loadStoreChunk();return c.openPlusSheet();}
async function openFrameLink(id){const c=await loadStoreChunk();return c.openFrameLink(id);}
async function openWheel(cid=null){const c=await loadStoreChunk();return c.openWheel(cid);}
async function showPlusCelebration(){const c=await loadStoreChunk();return c.showPlusCelebration();}
function storeItemName(i){return i?i.name:'';}
let cwState=null;
/* RCM loads on first open (chunk). modulesOf + MODULE_DEFS stay:
   community rendering needs them before RCM ever opens. */
const MODULE_DEFS=()=>({
 chat:{label:L('الدردشة','Chat','Chat'),icon:'chat',color:'#22c55e'},
 posts:{label:L('المنشورات','Posts','Publicaciones'),icon:'note',color:'#0ea5e9'},
 wiki:{label:'Wiki',icon:'book',color:'#f59e0b'},
 categories:{label:L('تصنيفات المنشورات','Post Categories','Categorías'),icon:'layers',color:'#f97316'},
 ranking:{label:L('ترتيب الأعضاء','Member Ranking','Ranking de miembros'),icon:'crown',color:'#a855f7'},
 featured:{label:L('المميز','Featured','Destacado'),icon:'star',color:'#f59e0b'},
 shared:{label:L('المجلد المشترك','Shared Folder','Carpeta compartida'),icon:'folder',color:'#eab308'},
 external:{label:L('المحتوى الخارجي','External Content','Contenido externo'),icon:'globe',color:'#06b6d4'},
 vip:{label:'VIP',icon:'gem',color:'#ec4899'},
 rp:{label:L('مواقع RP','RP locations','Ubicaciones RP'),icon:'compass',color:'#64748b'},
 characters:{label:L('الشخصيات والأوراق','Characters and sheets','Personajes y fichas'),icon:'users',color:'#64748b'},
 narration:{label:L('السرد','Narration','Narración'),icon:'book',color:'#64748b'},
 turns:{label:L('الأدوار والمشاهد','Turns & scenes','Turnos y escenas'),icon:'film',color:'#64748b'},
 dice:{label:L('النرد والفحوص','Dice and checks','Dados y pruebas'),icon:'dice',color:'#64748b'},
 progression:{label:L('التقدم','Progression','Progreso'),icon:'chart-up',color:'#64748b'},
 writing:{label:L('قواعد الكتابة','Writing rules','Reglas de escritura'),icon:'pencil',color:'#64748b'},
 world:{label:L('العالم','World','Mundo'),icon:'globe',color:'#64748b'}
});
const MODULE_ORDER=['chat','posts','wiki','categories','ranking','featured','shared','external','vip','rp','characters','narration','turns','dice','progression','writing','world'];
const MODULE_AVAILABLE_CLIENT=['rp','characters','narration','turns','dice','progression','writing','world'];
function modulesOf(c){
  const m=(c&&c.modules)||{};
  const enabled={};
  for(const id of MODULE_ORDER)
    enabled[id]=m.enabled&&m.enabled[id]!==undefined?!!m.enabled[id]
      :!MODULE_AVAILABLE_CLIENT.includes(id);
  return {...m,enabled,
    descriptions:m.descriptions||{},pages:m.pages||{},
    chat:{screening:true,live:true,roomPermission:'anyone',...(m.chat||{})},
    posts:{types:{...(m.posts&&m.posts.types||{})}},
    wiki:{curation:true,...(m.wiki||{})},
    categoriesList:Array.isArray(m.categoriesList)&&m.categoriesList.length?m.categoriesList
      :Object.keys(POST_CATEGORY_LABELS()).map(id=>({id,label:''})),
    ranking:{titles:[],leaderboards:true,tabs:{},...(m.ranking||{})},
    featured:{featurePosts:true,layout:1,featureMembers:true,featureRooms:true,...(m.featured||{})},
    shared:{uploadPerm:'anyone',managePerm:'leaders',minLevel:1,items:[],...(m.shared||{})},
    external:{sources:[],...(m.external||{})},
    vip:{members:[],...(m.vip||{})}};
}
let __rcmChunkPromise=null;
function loadRcmChunk(){
  if(window.__rcmChunk)return Promise.resolve(window.__rcmChunk);
  if(!__rcmChunkPromise)__rcmChunkPromise=loadLazyChunk('/chunk/rcm.js?v=14','__rcmChunk',{retry:()=>loadRcmChunk()})
    .catch(e=>{__rcmChunkPromise=null;throw e;});
  return __rcmChunkPromise;
}
async function openLeaderStudio(cid,tabName,nav){const c=await loadRcmChunk();return c.openLeaderStudio(cid,tabName,nav);}
async function studioRole(cid,uid,role,returnTab='roles'){const c=await loadRcmChunk();return c.studioRole(cid,uid,role,returnTab);}
async function openModerationTools(cid){const c=await loadRcmChunk();return c.openModerationTools(cid);}
/* Developer settings load on first open (chunk). */
let __devChunkPromise=null;
function loadDevChunk(){
  if(window.__devChunk)return Promise.resolve(window.__devChunk);
  if(!__devChunkPromise)__devChunkPromise=loadLazyChunk('/chunk/dev.js?v=44','__devChunk',{retry:()=>loadDevChunk()})
    .catch(e=>{__devChunkPromise=null;throw e;});
  return __devChunkPromise;
}
async function openDeveloperSettings(cid){const c=await loadDevChunk();return c.openDeveloperSettings(cid);}
async function devBack(){const c=await loadDevChunk();return c.devBack();}
async function devSupportOpen(id){const c=await loadDevChunk();return c.devSupportOpen(id);}
async function renderDeveloperSettings(){const c=await loadDevChunk();return c.renderDeveloperSettings();}
async function devApplySection(){const c=await loadDevChunk();return c.devApplySection();}
async function devOpenSection(id){const c=await loadDevChunk();return c.devOpenSection(id);}

/* Press ripple: a small wave from the exact touch point, clipped to the
   pressed element's shape, so every press is felt. Deliberately small
   and short (the user approved the preview but asked for no big
   animation). The host is a fixed overlay copy of the element's rect,
   so nothing in the layout is touched and badges never get clipped. */
(function(){
  const SEL='button,a[href],[role="button"],input[type="button"],input[type="submit"],summary,[onclick]';
  const EXCLUDE='.drawer-bg,.sheet-bg,.pcard-bg,.bubble,#drawerHandle,#nav button';
  let active=null;
  function pressable(t){
    if(!t||!t.closest)return null;
    const el=t.closest(SEL);
    if(!el||el.matches(EXCLUDE))return null;
    if(el.disabled||el.getAttribute('aria-disabled')==='true')return null;
    const field=t.closest('input,textarea,select,audio,video');
    if(field&&field!==el)return null;
    return el;
  }
  function rippleColor(el){
    try{
      const cs=getComputedStyle(el);
      let c=cs.backgroundColor,m=/rgba?\(([^)]+)\)/.exec(c||'');
      let parts=m?m[1].split(',').map(Number):null;
      if(!parts||(parts.length>3&&parts[3]<0.05)){
        m=/rgba?\(([^)]+)\)/.exec(cs.color||'');
        parts=m?m[1].split(',').map(Number):null;
      }
      if(parts){
        const lum=(0.299*parts[0]+0.587*parts[1]+0.114*parts[2])/255;
        if(lum>0.72)return 'rgba(24,18,54,.22)';
      }
    }catch(e){}
    return 'rgba(255,255,255,.40)';
  }
  function endActive(fade){
    if(!active)return;
    const host=active.host;active=null;
    if(fade&&host&&host.isConnected){
      host.style.transition='opacity .12s ease';host.style.opacity='0';
      setTimeout(()=>host.remove(),140);
    }
  }
  document.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const el=pressable(e.target);
    if(!el)return;
    const r=el.getBoundingClientRect();
    if(r.width<8||r.height<8)return;
    if(r.width>innerWidth*0.98&&r.height>innerHeight*0.6)return;
    endActive(true);
    const host=document.createElement('div');
    host.className='press-ripple-host';
    host.style.left=r.left+'px';host.style.top=r.top+'px';
    host.style.width=r.width+'px';host.style.height=r.height+'px';
    try{host.style.borderRadius=getComputedStyle(el).borderRadius;}catch(err){}
    host.style.transform='scale('+(el.tagName==='BUTTON'?0.97:0.985)+')';
    const d=Math.max(56,Math.min(190,Math.max(r.width,r.height)*1.35));
    const dot=document.createElement('div');
    dot.className='press-ripple';
    dot.style.width=d+'px';dot.style.height=d+'px';
    dot.style.left=(e.clientX-r.left)+'px';dot.style.top=(e.clientY-r.top)+'px';
    const col=rippleColor(el);
    dot.style.background='radial-gradient(circle,'+col+' 0%,'+col+' 55%,transparent 72%)';
    host.appendChild(dot);
    document.body.appendChild(host);
    active={id:e.pointerId,x:e.clientX,y:e.clientY,host:host};
    if(dot.animate){
      const anim=dot.animate([
        {transform:'translate(-50%,-50%) scale(0)',opacity:0.55},
        {transform:'translate(-50%,-50%) scale(1)',opacity:0}
      ],{duration:420,easing:'cubic-bezier(.22,.9,.3,1)'});
      anim.onfinish=()=>host.remove();
    }
    setTimeout(()=>host.remove(),520);
    if(e.pointerType==='touch'&&navigator.vibrate){try{navigator.vibrate(6);}catch(err){}}
  },{passive:true,capture:true});
  document.addEventListener('pointermove',e=>{
    if(active&&e.pointerId===active.id&&Math.hypot(e.clientX-active.x,e.clientY-active.y)>14)endActive(true);
  },{passive:true,capture:true});
  ['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,e=>{
    if(active&&e.pointerId===active.id)active=null;
  },{passive:true,capture:true}));
  document.addEventListener('scroll',()=>endActive(true),{passive:true,capture:true});
})();

bootApp().catch(()=>{if(!me)renderGuestExplore().catch(()=>renderAuth('signup'));else renderAuth();});
/* ===== Stories: lazy chunk (first-load weight) =====
   The full story creator/viewer (~200KB) loads on first story use.
   Only the light list fetch + rings stay here so avatar rings and
   the friends strip work without downloading the chunk. */
window.__storyRingIds=window.__storyRingIds||new Set();
let storyGroups=[],storyLoadedAt=0,storyLoadedSection='';
function refreshStoryRings(){
  const ctxCid=(typeof lockedCommunityId!=='undefined'&&lockedCommunityId)
    ||(typeof chatState!=='undefined'&&chatState&&chatState.cid)||null;
  const scoped=storyGroups.filter(g=>(g.communityId||null)===(ctxCid||null));
  window.__storyUserIds=new Set(scoped.map(g=>g.userId));
  window.__storyRingIds=new Set(scoped
    .filter(g=>g.userId===(me&&me.id)||g.stories.some(x=>!x.seen))
    .map(g=>g.userId));
  document.querySelectorAll('.avatar[data-story-uid]:not([data-story-keep])').forEach(el=>{
    el.classList.toggle('has-story',window.__storyRingIds.has(+el.dataset.storyUid));});
}
async function loadStories(force){
  if(window.__storyChunk)return window.__storyChunk.loadStories(force);
  if(!me){window.__storyRingIds=new Set();window.__storyUserIds=new Set();storyGroups=[];return storyGroups;}
  if(!force&&storyLoadedSection===section&&Date.now()-storyLoadedAt<60000){refreshStoryRings();return storyGroups;}
  try{
    const d=await api('/api/stories?section='+encodeURIComponent(section),{fresh:true});
    storyLoadedAt=Date.now();storyLoadedSection=section;
    const byUser=new Map();
    for(const st of (d.stories||[])){
      const key=st.userId+':'+(st.communityId||0);
      if(!byUser.has(key))byUser.set(key,{userId:st.userId,communityId:st.communityId||null,author:st.author,stories:[]});
      byUser.get(key).stories.push(st);
    }
    storyGroups=[...byUser.values()].sort((a,b)=>{
      const am=a.userId===me.id?0:1,bm=b.userId===me.id?0:1;
      const aSeen=a.stories.every(s=>s.seen)?1:0,bSeen=b.stories.every(s=>s.seen)?1:0;
      return am-bm||aSeen-bSeen||
        (b.stories[b.stories.length-1].createdAt-a.stories[a.stories.length-1].createdAt);});
    refreshStoryRings();
  }catch(e){}
  return storyGroups;
}
let __storyChunkPromise=null;
function loadStoryChunk(){
  if(window.__storyChunk)return Promise.resolve(window.__storyChunk);
  if(!__storyChunkPromise)__storyChunkPromise=loadLazyChunk('/chunk/story.js?v=1','__storyChunk',{retry:()=>loadStoryChunk()})
    .catch(e=>{__storyChunkPromise=null;throw e;});
  return __storyChunkPromise;
}
async function openStoryCreator(cid){const c=await loadStoryChunk();return c.openStoryCreator(cid);}
async function openStoryViewer(userId,storyId,cid,source){const c=await loadStoryChunk();return c.openStoryViewer(userId,storyId,cid,source);}
function storyImgError(img){
  if(!img||img.dataset.storyFallback)return;
  const m=/^https:\/\/ik\.imagekit\.io\/ruckusar(\/img\/[a-f0-9]{32})(?:\?.*)?$/
    .exec(img.getAttribute('src')||'');
  if(!m)return;
  img.dataset.storyFallback='1';
  img.src=m[1];
}
/* Profile avatar tap before the chunk loads: load it, then replay
   the tap so the chunk's own handler decides story vs photo. */
document.addEventListener('click',e=>{
  if(window.__storyChunk||!me)return;
  const av=e.target.closest&&e.target.closest('.avatar[data-story-uid]');
  if(!av||av.dataset.storyNoStory)return;
  if(!av.closest('.gp-avatar,.profile2-avatar,.pcard-avatar'))return;
  e.preventDefault();e.stopPropagation();
  loadStoryChunk().then(()=>{if(document.contains(av))av.click();}).catch(()=>{});
},true);
