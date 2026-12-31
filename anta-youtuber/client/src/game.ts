// «انت يوتيوبر» — game data and pure logic.

export type CategoryId = "gaming" | "challenge" | "vlog";

export interface Category {
  id: CategoryId;
  label: string;
  tagline: string;
  color: string;
  ideas: string[];
}

export const CATEGORIES: Category[] = [
  {
    id: "gaming",
    label: "قيمنق",
    tagline: "ألعاب وبثوث وحماس",
    color: "#7c4dff",
    ideas: [
      "لعبت أصعب مرحلة في اللعبة وانجلدت",
      "تحدي الفوز بدون ما ألمس الأرض",
      "جربت لعبة رعب الساعة ٣ الفجر",
      "بنيت مدينة كاملة في يوم واحد",
      "واجهت أقوى لاعب في السيرفر",
      "فتحت ١٠٠ صندوق وش طلع لي؟",
      "لعبت بيد وحدة بس وفزت",
      "أخوي الصغير يلعب بدالي",
      "سر ما أحد يعرفه في اللعبة",
      "رجعت للعبة طفولتي بعد ١٠ سنين",
    ],
  },
  {
    id: "challenge",
    label: "تحديات",
    tagline: "تحديات مجنونة وتجارب",
    color: "#ff2e3f",
    ideas: [
      "آخر واحد يطلع من الدائرة يفوز",
      "عشت ٢٤ ساعة في صندوق",
      "تحدي الصمت يوم كامل",
      "بنيت بيت من الكرتون ونمت فيه",
      "ما نمت ٤٨ ساعة وش صار؟",
      "أكلت كل شي لونه أحمر ليوم",
      "تحدي الـ ١٠٠ طبقة",
      "سباق ضد أسرع واحد أعرفه",
      "عشت بدون جوال أسبوع",
      "خبيت نفسي والكل يدورني",
    ],
  },
  {
    id: "vlog",
    label: "فلوقات",
    tagline: "يومك وحياتك وسفرك",
    color: "#00b8d9",
    ideas: [
      "يوم كامل في حياتي من الفجر",
      "سافرت لأرخص مدينة في العالم",
      "جربت أكل الشوارع في كل حي",
      "روتيني الصباحي اللي غير حياتي",
      "زرت مكان مهجور ما أحد يدخله",
      "أغلى فندق مقابل أرخص فندق",
      "تحدي أعيش بيوم واحد بـ ٥٠ ريال",
      "أخذت أهلي مفاجأة ما توقعوها",
      "جولة في غرفتي الجديدة",
      "٢٤ ساعة في المطار",
    ],
  },
];

export interface Upgrade {
  id: string;
  name: string;
  desc: string;
  price: number;
  quality: number;
  /** Event items are repeatable: buying one boosts the next video instead of adding quality. */
  boost?: number;
}

export const UPGRADES: Upgrade[] = [
  { id: "phone", name: "جوال بكاميرا أقوى", desc: "صورة أوضح وتصوير أسرع", price: 120, quality: 1 },
  { id: "mic", name: "مايك احترافي", desc: "صوتك يصير نقي بدون إزعاج", price: 300, quality: 1 },
  { id: "light", name: "إضاءة استوديو", desc: "وجهك ينور والجودة تفرق", price: 650, quality: 2 },
  { id: "pc", name: "كمبيوتر مونتاج", desc: "مونتاج سريع ومؤثرات أحلى", price: 1600, quality: 2 },
  { id: "editor", name: "محرر فيديو", desc: "شخص يمنتج عنك ويرفع المستوى", price: 4500, quality: 3 },
  { id: "studio", name: "استوديو كامل", desc: "غرفة تصوير مجهزة من الصفر", price: 12000, quality: 4 },
  { id: "team", name: "فريق إنتاج", desc: "مصور ومحرر ومصمم صور مصغرة", price: 30000, quality: 5 },
  { id: "office", name: "مقر الشركة", desc: "مبنى كامل لفريقك وقناتك", price: 90000, quality: 7 },
];

export interface ShopSection {
  id: string;
  title: string;
  items: Upgrade[];
}

/** Extra shop sections per content type, on top of the shared creator tools. */
export const CATEGORY_SHOP: Record<CategoryId, ShopSection[]> = {
  gaming: [
    {
      id: "games",
      title: "ألعاب",
      items: [
        { id: "game-racing", name: "تيربو سبرنت", desc: "سباق الموت: مطاردات وسيارات، ولعبة نورة تنلعب من جد وانت تصوّرها", price: 150, quality: 1 },
        { id: "game-kickfire", name: "كيك فاير", desc: "كرة قدم نارية وركلات مقصية تولّع الجمهور", price: 250, quality: 1 },
        { id: "game-webline", name: "ويب لاين", desc: "تأرجح بخيوط النيون بين أبراج المدينة", price: 350, quality: 1 },
        { id: "game-zerocircle", name: "زيرو سيركل", desc: "حلبة مستقبلية ودائرة طاقة ما ترحم", price: 450, quality: 2 },
        { id: "game-warhaze", name: "وور هيز", desc: "معارك وضباب حرب وحماس لمقاطعك وبثوثك", price: 600, quality: 2 },
        { id: "game-duskwarden", name: "داسك ووردن", desc: "قصر مظلم وأشباح، صراخ وضحك الجمهور مضمون", price: 800, quality: 2 },
        { id: "game-azurerelic", name: "آزور ريليك", desc: "مغامرة معبد الغابة والبحث عن الأثر الأزرق", price: 1000, quality: 3 },
        { id: "game-bundle", name: "حزمة ألعاب كاملة", desc: "كل ألعاب المتجر الثمانية في حزمة وحدة وترفع جودة مقاطعك", price: 2400, quality: 4 },
      ],
    },
    {
      id: "devices",
      title: "أجهزة ألعاب",
      items: [
        { id: "dev-controller", name: "يد تحكم احترافية", desc: "تحكم أدق وفوز أكثر", price: 200, quality: 1 },
        { id: "dev-headset", name: "سماعة قيمنق", desc: "تسمع خطوات الخصم قبل ما يشوفك", price: 350, quality: 1 },
        { id: "dev-chair", name: "كرسي قيمنق", desc: "جلسة مريحة لبثوث طويلة", price: 800, quality: 2 },
        { id: "dev-monitor", name: "شاشة سريعة ١٤٤ هرتز", desc: "صورة سلسة بدون تقطيع", price: 1500, quality: 2 },
        { id: "dev-console", name: "جهاز ألعاب من الجيل الجديد", desc: "أقوى الألعاب بأعلى جودة", price: 3000, quality: 3 },
        { id: "dev-pc", name: "بي سي قيمنق وحش", desc: "يشغل كل شي على أعلى إعدادات", price: 8000, quality: 4 },
      ],
    },
  ],
  challenge: [
    {
      id: "challenge-gear",
      title: "معدات التحديات",
      items: [
        { id: "ch-box", name: "صندوق التحدي الغامض", desc: "كل مرة يطلع لك تحدي جديد", price: 150, quality: 1 },
        { id: "ch-wheel", name: "عجلة الحظ", desc: "دوّرها وخلي الجمهور يختار مصيرك", price: 300, quality: 1 },
        { id: "ch-timer", name: "مؤقت التحديات العملاق", desc: "الوقت يضغط والحماس يولع", price: 500, quality: 2 },
        { id: "ch-arena", name: "حلبة تحديات في البيت", desc: "مكان مجهز لأقوى التحديات", price: 1500, quality: 3 },
        { id: "ch-room", name: "غرفة تحديات كاملة", desc: "كل معدات التحديات في مكان واحد", price: 5000, quality: 4 },
      ],
    },
    {
      id: "challenge-prizes",
      title: "جوائز التحديات",
      items: [
        { id: "ch-prize-small", name: "جوائز للفائزين", desc: "جوائز توزعها على جمهورك في التحدي الجاي", price: 200, quality: 0, boost: 1.6 },
        { id: "ch-prize-phone", name: "جوال جديد جائزة كبرى", desc: "جائزة تخلي الكل يشارك في تحديك", price: 2500, quality: 0, boost: 2.6 },
      ],
    },
  ],
  vlog: [
    {
      id: "events",
      title: "فعاليات",
      items: [
        { id: "ev-park", name: "تذاكر الملاهي", desc: "فلوق ألعاب وصراخ في الملاهي", price: 120, quality: 0, boost: 1.5 },
        { id: "ev-boulevard", name: "جولة في البوليفارد", desc: "أماكن حلوة ومطاعم وفعاليات", price: 300, quality: 0, boost: 1.8 },
        { id: "ev-cinema", name: "سينما فاخرة", desc: "تجربة سينما ما تنسى", price: 450, quality: 0, boost: 1.9 },
        { id: "ev-beach", name: "رحلة البحر والكورنيش", desc: "فلوق بحر وغروب وأكل بحري", price: 700, quality: 0, boost: 2.1 },
        { id: "ev-resort", name: "منتجع ومسبح خاص", desc: "يوم دلع كامل قدام الكاميرا", price: 1800, quality: 0, boost: 2.5 },
        { id: "ev-safari", name: "رحلة سفاري في البر", desc: "مغامرة برية ودبابات ورمال", price: 2500, quality: 0, boost: 2.8 },
        { id: "ev-trip", name: "سفرة لدولة جديدة", desc: "فلوق سفر يقلب القناة", price: 6000, quality: 0, boost: 3.5 },
      ],
    },
  ],
};

/** Games sold before the eight-game catalog; kept so old saves keep their quality. */
const LEGACY_SHOP_ITEMS: Upgrade[] = [
  { id: "game-horror", name: "لعبة رعب مشهورة", desc: "", price: 250, quality: 1 },
  { id: "game-football", name: "لعبة كرة القدم السنوية", desc: "", price: 400, quality: 2 },
];

export const ALL_SHOP_ITEMS: Upgrade[] = [
  ...UPGRADES,
  ...Object.values(CATEGORY_SHOP).flatMap((sections) => sections.flatMap((sec) => sec.items)),
  ...LEGACY_SHOP_ITEMS,
];

/* ---------- Games a gaming channel can film videos about ----------
   The eight games from the user's cover list (zerocircle, webline, warhaze,
   turboserpent, palmnoir, kickfire, duskwarden, azurerelic), each with its
   own rectangular slot: cover picture + name. Noura's mini-game (the HTML
   file the user sent) is playable for real as the Turbo game; see
   palm-noir.tsx. بلام نوير's simulation is gunfight.zip, still unreachable
   on Drive, and the rest film as a normal video until their mini-games
   arrive. */

export type PlayKind =
  | "palmnoir"
  | "turbo"
  | "kickfire"
  | "webline"
  | "zerocircle"
  | "warhaze"
  | "duskwarden"
  | "azurerelic";

export interface PlayableGame {
  id: string;
  name: string;
  /** English title shown under the Arabic name, as on the cover list. */
  en: string;
  desc: string;
  kind: PlayKind;
  /** Cover gradient stops. */
  cover: [string, string];
  /** Owned from the start, before buying anything. */
  starter?: boolean;
  /** Shop item that unlocks it; the bundle unlocks every game. */
  shopId?: string;
  price?: number;
  /** Noura's playable mini-game opens when filming this game. */
  miniGame?: boolean;
}

export const PLAYABLE_GAMES: PlayableGame[] = [
  {
    id: "gta",
    name: "بلام نوير",
    en: "PALM NOIR",
    desc: "حرب مسدسات بالشارع ثم هروب بالسيارة من الشرطة، لعبتك الأولى وتنلعب من جد",
    kind: "palmnoir",
    cover: ["#3b1d8f", "#0ea47a"],
    starter: true,
    // Playable gunfight simulation (boy/girl, street gunfight, car escape).
    miniGame: true,
  },
  {
    id: "game-racing",
    name: "تيربو سبرنت",
    en: "TURBO SERPENT",
    desc: "سباق الموت: مطاردات وسيارات، ولعبة نورة تنلعب من جد وانت تصوّرها",
    kind: "turbo",
    cover: ["#ff8a00", "#ff2e3f"],
    shopId: "game-racing",
    price: 150,
    miniGame: true,
  },
  {
    id: "game-kickfire",
    name: "كيك فاير",
    en: "KICKFIRE",
    desc: "كرة قدم نارية وركلات مقصية تولّع الجمهور",
    kind: "kickfire",
    cover: ["#0e7a3d", "#22c55e"],
    shopId: "game-kickfire",
    price: 250,
  },
  {
    id: "game-webline",
    name: "ويب لاين",
    en: "WEBLINE",
    desc: "تأرجح بخيوط النيون بين أبراج المدينة",
    kind: "webline",
    cover: ["#831843", "#0e7490"],
    shopId: "game-webline",
    price: 350,
  },
  {
    id: "game-zerocircle",
    name: "زيرو سيركل",
    en: "ZERO CIRCLE",
    desc: "حلبة مستقبلية ودائرة طاقة ما ترحم",
    kind: "zerocircle",
    cover: ["#0c2d5e", "#06b6d4"],
    shopId: "game-zerocircle",
    price: 450,
  },
  {
    id: "game-warhaze",
    name: "وور هيز",
    en: "WARHAZE",
    desc: "معارك وضباب حرب وحماس لمقاطعك وبثوثك",
    kind: "warhaze",
    cover: ["#7c2d12", "#ea580c"],
    shopId: "game-warhaze",
    price: 600,
  },
  {
    id: "game-duskwarden",
    name: "داسك ووردن",
    en: "DUSKWARDEN",
    desc: "قصر مظلم وأشباح، صراخ وضحك الجمهور مضمون",
    kind: "duskwarden",
    cover: ["#1b1035", "#5b21b6"],
    shopId: "game-duskwarden",
    price: 800,
  },
  {
    id: "game-azurerelic",
    name: "آزور ريليك",
    en: "AZURE RELIC",
    desc: "مغامرة معبد الغابة والبحث عن الأثر الأزرق",
    kind: "azurerelic",
    cover: ["#065f46", "#0ea5e9"],
    shopId: "game-azurerelic",
    price: 1000,
  },
];

export interface OwnedGame {
  game: PlayableGame;
  /** How the player got it, for the picker badge. */
  via: "starter" | "bought" | "bundle" | "trial";
}

/**
 * Every game is filmable so the player can try them all; games he has not
 * bought yet show as «للتجربة» in the picker and stay buyable in the shop.
 */
export function ownedGames(state: GameState): OwnedGame[] {
  const bundle = state.upgrades.includes("game-bundle");
  // Owners of the old horror/football games keep their successor games.
  const legacyOwned: Record<string, string> = {
    "game-duskwarden": "game-horror",
    "game-kickfire": "game-football",
  };
  return PLAYABLE_GAMES.map((game) => {
    if (game.starter) return { game, via: "starter" as const };
    if (game.shopId && state.upgrades.includes(game.shopId)) return { game, via: "bought" as const };
    const legacy = legacyOwned[game.id];
    if (legacy && state.upgrades.includes(legacy)) return { game, via: "bought" as const };
    if (bundle) return { game, via: "bundle" as const };
    return { game, via: "trial" as const };
  });
}

export const HOODIE_COLORS = ["#ff2e3f", "#7c4dff", "#00b8d9", "#2ee6a8", "#ffc531", "#ff7ac6", "#f5f5f7"];

export interface VideoItem {
  id: number;
  title: string;
  views: number;
  likes: number;
  day: number;
  verdict: string;
  earnings?: number;
  /** Game this video is about, for its cover in the player. */
  gameId?: string;
}

export interface LiveItem {
  id: number;
  title: string;
  viewers: number;
  likes: number;
  newSubs: number;
  earnings: number;
  day: number;
}

export interface Transaction {
  id: number;
  label: string;
  amount: number; // positive = income, negative = spending
  day: number;
  kind: "video" | "live" | "other" | "spend";
}

export interface CommentItem {
  id: number;
  user: string;
  text: string;
  likes: number;
  liked: boolean;
  day: number;
}

export interface GameState {
  channelName: string;
  category: CategoryId;
  hoodie: string;
  subs: number;
  totalViews: number;
  money: number;
  day: number;
  energy: number;
  videos: VideoItem[];
  lives: LiveItem[];
  comments: CommentItem[];
  upgrades: string[];
  milestonesHit: number[];
  nextVideoBoost: number;
  totalEarned: number;
  livesDone: number;
  unreadComments: number;
  /** Logo preset id, or an uploaded image as a data URL. */
  logo: string;
  logoColor: string;
  /** Banner preset id, or an uploaded image as a data URL. */
  banner: string;
  /** The favorite YouTuber picked before creating the channel. */
  favorite: string;
  videoEarnings: number;
  liveEarnings: number;
  otherEarnings: number;
  spent: number;
  transactions: Transaction[];
  muted: boolean;
}

export function newGame(
  channelName: string,
  category: CategoryId,
  hoodie: string,
  opts: { logo?: string; logoColor?: string; banner?: string; favorite?: string } = {},
): GameState {
  return {
    channelName,
    category,
    hoodie,
    subs: 0,
    totalViews: 0,
    money: 50,
    day: 1,
    energy: 100,
    videos: [],
    lives: [],
    comments: [],
    upgrades: [],
    milestonesHit: [],
    nextVideoBoost: 1,
    totalEarned: 0,
    livesDone: 0,
    unreadComments: 0,
    logo: opts.logo ?? "play",
    logoColor: opts.logoColor ?? "#ff2e3f",
    banner: opts.banner ?? "red",
    favorite: opts.favorite ?? "",
    videoEarnings: 0,
    liveEarnings: 0,
    otherEarnings: 0,
    spent: 0,
    transactions: [],
    muted: false,
  };
}

/** Fills defaults for saves made before newer fields existed. */
export function normalizeGame(raw: Partial<GameState> & { channelName: string }): GameState {
  const validCategory = CATEGORIES.some((c) => c.id === raw.category)
    ? (raw.category as CategoryId)
    : "gaming";
  const base = newGame(raw.channelName, validCategory, raw.hoodie ?? "#ff2e3f");
  const merged: GameState = { ...base, ...raw };
  // Legacy saves did not split earnings; keep the old total under "other".
  if (raw.videoEarnings === undefined && raw.liveEarnings === undefined) {
    merged.otherEarnings = raw.totalEarned ?? 0;
  }
  merged.transactions = Array.isArray(raw.transactions) ? raw.transactions : [];
  merged.category = validCategory;
  merged.videos = Array.isArray(raw.videos) ? raw.videos : [];
  merged.lives = Array.isArray(raw.lives) ? raw.lives : [];
  merged.banner = typeof raw.banner === "string" && raw.banner ? raw.banner : "red";
  merged.comments = Array.isArray(raw.comments) ? raw.comments : [];
  merged.upgrades = Array.isArray(raw.upgrades) ? raw.upgrades : [];
  merged.milestonesHit = Array.isArray(raw.milestonesHit) ? raw.milestonesHit : [];
  return merged;
}

let txUid = Date.now();
export function makeTx(label: string, amount: number, day: number, kind: Transaction["kind"]): Transaction {
  txUid += 1;
  return { id: txUid, label, amount, day, kind };
}

export function withTx(state: GameState, tx: Transaction): Transaction[] {
  return [tx, ...state.transactions].slice(0, 60);
}

export const MILESTONES: { subs: number; label: string; bonus: number }[] = [
  { subs: 100, label: "أول ١٠٠ مشترك", bonus: 50 },
  { subs: 1000, label: "١٠٠٠ مشترك", bonus: 200 },
  { subs: 10000, label: "١٠ آلاف مشترك", bonus: 1000 },
  { subs: 100000, label: "الدرع الفضي", bonus: 6000 },
  { subs: 1000000, label: "الدرع الذهبي", bonus: 30000 },
  { subs: 10000000, label: "الدرع الماسي", bonus: 150000 },
];

export function levelTitle(subs: number): string {
  if (subs >= 10_000_000) return "أسطورة المنصة";
  if (subs >= 1_000_000) return "نجم مليوني";
  if (subs >= 100_000) return "نجم معروف";
  if (subs >= 10_000) return "مشهور";
  if (subs >= 1_000) return "نجم صاعد";
  if (subs >= 100) return "صانع محتوى";
  return "مبتدئ";
}

export function qualityOf(state: GameState): number {
  return state.upgrades.reduce((sum, id) => {
    const up = ALL_SHOP_ITEMS.find((u) => u.id === id);
    return sum + (up ? up.quality : 0);
  }, 0);
}

export function fmt(n: number): string {
  const v = Math.floor(n);
  if (v < 1000) return String(v);
  if (v < 1_000_000) return `${trimZero(v / 1000)}K`;
  if (v < 1_000_000_000) return `${trimZero(v / 1_000_000)}M`;
  return `${trimZero(v / 1_000_000_000)}B`;
}

function trimZero(v: number): string {
  const s = v >= 100 ? v.toFixed(0) : v.toFixed(1);
  return s.endsWith(".0") ? s.slice(0, -2) : s;
}

export function fmtMoney(n: number): string {
  return fmt(Math.floor(n));
}

const COMMENT_USERS = [
  "أبو فهد", "سارة_99", "خالد قيمر", "نورة", "فهد العتيبي", "ريم", "عبدالله",
  "ليان", "سلطان", "هند", "فيصل", "دانة", "ماجد", "شهد", "تركي", "جواهر",
  "راكان", "لمى", "بدر", "أريج", "يزيد", "حصة", "نايف", "رغد",
];

const COMMENT_TEXTS = [
  "أول تعليق، كمل يا وحش",
  "المونتاج صار أحلى من قبل بكثير",
  "ضحكت من قلبي على هالمقطع",
  "أنت أفضل قناة أتابعها هالفترة",
  "نزل جزء ثاني بسرعة",
  "جودة التصوير فرقت عن أول فيديو",
  "من وين جبت الفكرة ذي؟ عبقرية",
  "شفت الفيديو ثلاث مرات وما مليت",
  "اشتركت من أول دقيقة",
  "الصوت واضح والمحتوى مرتب",
  "هذا الفيديو يستاهل ملايين المشاهدات",
  "أسلوبك يجنن، استمر",
  "كنت أبغى أنام بس كملت الفيديو",
  "أقوى فيديو نزلته إلى الآن",
  "متى البث الجاي؟ ننتظرك",
  "علمت أخوي عن قناتك واشترك",
  "الفكرة بسيطة بس التنفيذ نار",
  "كل يوم أفتح أشوف نزلت شي جديد",
  "تستاهل الدعم والله",
  "نهاية الفيديو فاجأتني",
];

const FLOP_TEXTS = [
  "وش ذا الفيديو؟ توقعت أحسن",
  "الصوت مزعج شوي، انتبه له",
  "الفكرة حلوة بس التنفيذ ضعيف",
  "طولت المقدمة مرة",
];

const VIRAL_TEXTS = [
  "جيت من الترند، وش هالقناة الحلوة",
  "الفيديو ذا منتشر بكل مكان",
  "الكل يتكلم عن هالمقطع اليوم",
  "خوارزمية المنصة حبتك أخيرًا",
];

let uid = Date.now();
function nextId(): number {
  uid += 1;
  return uid;
}

function pick<T>(arr: T[]): T {
  const item = arr[Math.floor(Math.random() * arr.length)];
  return item as T;
}

export function makeComments(count: number, day: number, mood: "good" | "flop" | "viral"): CommentItem[] {
  const out: CommentItem[] = [];
  for (let i = 0; i < count; i += 1) {
    let text = pick(COMMENT_TEXTS);
    if (mood === "flop" && i === 0) text = pick(FLOP_TEXTS);
    if (mood === "viral" && i < 2) text = pick(VIRAL_TEXTS);
    out.push({
      id: nextId(),
      user: pick(COMMENT_USERS),
      text,
      likes: Math.floor(Math.random() * 400),
      liked: false,
      day,
    });
  }
  return out;
}

export interface Idea {
  title: string;
  hype: number; // 1..3
}

export function rollIdeas(category: CategoryId): Idea[] {
  const cat = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0];
  const pool = [...(cat?.ideas ?? [])];
  const ideas: Idea[] = [];
  for (let i = 0; i < 3 && pool.length > 0; i += 1) {
    const idx = Math.floor(Math.random() * pool.length);
    const title = pool.splice(idx, 1)[0] ?? "";
    ideas.push({ title, hype: 1 + Math.floor(Math.random() * 3) });
  }
  return ideas;
}

export interface VideoResult {
  views: number;
  newSubs: number;
  money: number;
  likes: number;
  verdict: string;
  mood: "good" | "flop" | "viral";
}

export function computeVideo(state: GameState, idea: Idea, performance = 1): VideoResult {
  const quality = qualityOf(state);
  const base = 120 + state.subs * 0.55;
  const hypeMult = [0, 0.75, 1.1, 1.55][idea.hype] ?? 1;
  const qualityMult = 1 + quality * 0.22;
  const roll = Math.random();
  let luck = 0.8 + Math.random() * 0.7;
  let verdict = "فيديو ناجح";
  let mood: VideoResult["mood"] = "good";
  if (roll < 0.05) {
    luck = 6 + Math.random() * 6;
    verdict = "فيروسي! انتشر بكل مكان";
    mood = "viral";
  } else if (roll < 0.18) {
    luck = 2.4 + Math.random() * 1.6;
    verdict = "دخل الترند";
    mood = "viral";
  } else if (roll > 0.88) {
    luck = 0.25 + Math.random() * 0.2;
    verdict = "ما مشى هالمرة";
    mood = "flop";
  } else if (luck > 1.3) {
    verdict = "أداء ممتاز";
  } else if (luck < 0.95) {
    verdict = "أداء عادي";
  }
  const views = Math.max(
    12,
    Math.round(base * hypeMult * qualityMult * luck * performance * state.nextVideoBoost + Math.random() * 60),
  );
  const subRate = 0.04 + Math.random() * 0.04 + (mood === "viral" ? 0.02 : 0);
  const newSubs = Math.max(1, Math.round(views * subRate));
  const money = Math.round(views * 0.08 * (1 + quality * 0.05));
  const likes = Math.round(views * (0.05 + Math.random() * 0.07));
  return { views, newSubs, money, likes, verdict, mood };
}

export interface DayEvent {
  title: string;
  body: string;
  mood?: "good" | "bad";
}

export function rollDayEvent(state: GameState): { event: DayEvent; apply: (s: GameState) => GameState } | null {
  if (Math.random() > 0.45) return null;
  const options: { event: DayEvent; apply: (s: GameState) => GameState }[] = [];

  if (state.subs >= 500) {
    const pay = Math.round(300 + state.subs * 0.4);
    options.push({
      event: {
        title: "عرض رعاية",
        body: `شركة تواصلت معك ترعى فيديوك الجاي ودفعت لك ${fmt(pay)} ريال. مبروك، صرت مطلوب.`,
      },
      apply: (s) => ({
        ...s,
        money: s.money + pay,
        totalEarned: s.totalEarned + pay,
        otherEarnings: s.otherEarnings + pay,
        transactions: withTx(s, makeTx("رعاية من شركة", pay, s.day, "other")),
      }),
    });
  }
  options.push({
    event: {
      title: "ترند جديد",
      body: "فيه ترند منتشر اليوم والكل يصور عنه. فيديوك الجاي بياخذ دفعة مشاهدات قوية.",
    },
    apply: (s) => ({ ...s, nextVideoBoost: 1.9 }),
  });
  if (state.subs >= 100) {
    const gain = Math.max(10, Math.round(state.subs * 0.06));
    options.push({
      event: {
        title: "تعاون مع يوتيوبر",
        body: `صورت مع قناة ثانية وجوّك ${fmt(gain)} مشترك جديد من جمهورهم.`,
      },
      apply: (s) => ({ ...s, subs: s.subs + gain }),
    });
  }
  if (state.money >= 80) {
    const cost = Math.round(60 + Math.random() * 120);
    options.push({
      event: {
        title: "عطل مفاجئ",
        body: `خرب عليك شي في معدات التصوير وصلحته بـ ${fmt(cost)} ريال. يلا، ضريبة الشهرة.`,
        mood: "bad",
      },
      apply: (s) => ({
        ...s,
        money: Math.max(0, s.money - cost),
        spent: s.spent + Math.min(cost, s.money),
        transactions: withTx(s, makeTx("تصليح معدات التصوير", -Math.min(cost, s.money), s.day, "spend")),
      }),
    });
  }
  options.push({
    event: {
      title: "تعليق من يوتيوبر كبير",
      body: "يوتيوبر مشهور علق على فيديوك وكتب: كمل، مستقبلك كبير. جمهورك تحمس مرة.",
    },
    apply: (s) => ({ ...s, subs: s.subs + Math.max(5, Math.round(s.subs * 0.03)) }),
  });

  return pick(options);
}
