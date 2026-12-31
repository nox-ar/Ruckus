import { Fragment, useEffect, useRef, useState, type ChangeEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Armchair,
  Plus,
  ArrowRight,
  BadgeCheck,
  Bell,
  Building2,
  Camera,
  Car,
  Check,
  ChevronLeft,
  Clapperboard,
  Coffee,
  Cpu,
  Crosshair,
  Crown,
  Dices,
  Eye,
  FerrisWheel,
  Flag,
  Flame,
  Gamepad2,
  Gem,
  Ghost,
  Gift,
  Headphones,
  Heart,
  Landmark,
  Laugh,
  Lightbulb,
  MapPin,
  Megaphone,
  MessageCircle,
  Mic,
  Monitor,
  Package,
  Palmtree,
  Pause,
  Pencil,
  Plane,
  Play,
  Radio,
  RotateCcw,
  Scissors,
  Settings,
  Shuffle,
  Smartphone,
  Star,
  Store,
  Target,
  Tent, Timer,
  ThumbsUp,
  TrendingUp,
  Trophy,
  Upload,
  Users,
  Volume2,
  VolumeX,
  Wallet,
  Waves,
  X,
  Zap,
  type LucideIcon
} from "lucide-react";
import { api } from "./api";
import { PalmNoirGame, type PalmNoirResult } from "./palm-noir";
import { GunfightGame, type GunfightResult } from "./gunfight";
import charAngry from "./assets/char-angry.webp";
import charExcited from "./assets/char-excited.webp";
import charHappy from "./assets/char-happy.webp";
import charSad from "./assets/char-sad.webp";
import charSurprised from "./assets/char-surprised.webp";
import charThinking from "./assets/char-thinking.webp";
import charWink from "./assets/char-wink.webp";
import gameBlamNoir from "./assets/game-blam-noir.webp";
import gameTurboSprint from "./assets/game-turbo-sprint.webp";
import gameHorror from "./assets/game-horror.webp";
import gameFootball from "./assets/game-football.webp";
import gameZeroCircle from "./assets/game-zerocircle.webp";
import gameWebline from "./assets/game-webline.webp";
import gameWarhaze from "./assets/game-warhaze.webp";
import gameAzureRelic from "./assets/game-azurerelic.webp";
import {
  ALL_SHOP_ITEMS,
  CATEGORIES,
  CATEGORY_SHOP,
  MILESTONES,
  UPGRADES,
  computeVideo,
  fmt,
  levelTitle,
  makeComments,
  makeTx,
  newGame,
  normalizeGame,
  ownedGames,
  PLAYABLE_GAMES,
  qualityOf,
  rollDayEvent,
  rollIdeas,
  withTx,
  type CategoryId,
  type GameState,
  type Idea,
  type PlayableGame,
  type VideoItem,
} from "./game";

const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  gaming: Gamepad2,
  challenge: Target,
  vlog: MapPin,
};

/**
 * Each game's own cover picture, keyed by shop item id (بلام نوير is the
 * starter game, keyed by its game id). The user's Drive covers folder
 * (zerocircle, webline, warhaze, turboserpent, palmnoir, kickfire,
 * duskwarden, azurerelic) was still unreachable on 2026-12-31 — empty for
 * the connected account and sign-in-walled in public — so these covers stand
 * in until he shares it; swapping a picture is a one-line change here.
 * Legacy ids stay so videos filmed about the old games keep their covers.
 */
const GAME_ICON_IMAGES: Record<string, string> = {
  gta: gameBlamNoir,
  "game-racing": gameTurboSprint,
  "game-kickfire": gameFootball,
  "game-webline": gameWebline,
  "game-zerocircle": gameZeroCircle,
  "game-warhaze": gameWarhaze,
  "game-duskwarden": gameHorror,
  "game-azurerelic": gameAzureRelic,
  "game-horror": gameHorror,
  "game-football": gameFootball,
};

/** The bundle slot shows every game's picture side by side. */
const GAME_BUNDLE_IMAGES = [
  gameBlamNoir,
  gameTurboSprint,
  gameFootball,
  gameWebline,
  gameZeroCircle,
  gameWarhaze,
  gameHorror,
  gameAzureRelic,
];

const GAME_COVER_ICONS: Record<PlayableGame["kind"], LucideIcon> = {
  palmnoir: Car,
  turbo: Flag,
  kickfire: Flame,
  webline: Zap,
  zerocircle: Target,
  warhaze: Crosshair,
  duskwarden: Ghost,
  azurerelic: Gem,
};

/** A video's game, with the old horror/football ids mapped to their successors. */
function gameById(id: string | undefined): PlayableGame | undefined {
  const direct = PLAYABLE_GAMES.find((g) => g.id === id);
  if (direct) return direct;
  if (id === "game-horror") return PLAYABLE_GAMES.find((g) => g.id === "game-duskwarden");
  if (id === "game-football") return PLAYABLE_GAMES.find((g) => g.id === "game-kickfire");
  return undefined;
}

const ITEM_ICONS: Record<string, LucideIcon> = {
  "game-racing": Gamepad2,
  "game-kickfire": Trophy,
  "game-webline": Zap,
  "game-zerocircle": Target,
  "game-warhaze": Crosshair,
  "game-duskwarden": Ghost,
  "game-azurerelic": Gem,
  "game-bundle": Package,
  "dev-controller": Gamepad2,
  "dev-headset": Headphones,
  "dev-chair": Armchair,
  "dev-monitor": Monitor,
  "dev-console": Gamepad2,
  "dev-pc": Cpu,
  "ch-box": Package,
  "ch-wheel": Dices,
  "ch-timer": Timer,
  "ch-arena": Target,
  "ch-room": Building2,
  "ch-prize-small": Gift,
  "ch-prize-phone": Smartphone,
  "ev-park": FerrisWheel,
  "ev-boulevard": MapPin,
  "ev-cinema": Clapperboard,
  "ev-beach": Waves,
  "ev-resort": Palmtree,
  "ev-safari": Tent,
  "ev-trip": Plane,
};

const SHOP_SECTION_META: Record<string, { icon: LucideIcon; desc: string }> = {
  tools: { icon: Camera, desc: "كاميرات ومايكات وإضاءة ومونتاج" },
  games: { icon: Gamepad2, desc: "ألعاب جديدة تصور عنها مقاطع" },
  devices: { icon: Monitor, desc: "يدات تحكم وسماعات وأجهزة ألعاب" },
  events: { icon: FerrisWheel, desc: "أماكن حلوة تصور فيها فلوقاتك" },
  "challenge-gear": { icon: Target, desc: "معدات تخلي تحدياتك أقوى" },
  "challenge-prizes": { icon: Gift, desc: "جوائز توزعها على جمهورك" },
  support: { icon: Zap, desc: "مشروب طاقة وإعلان ممول" },
};

const UPGRADE_ICONS: Record<string, LucideIcon> = {
  phone: Smartphone,
  mic: Mic,
  light: Lightbulb,
  pc: Monitor,
  editor: Scissors,
  studio: Clapperboard,
  team: Users,
  office: Building2,
};

const RANDOM_NAMES = [
  "قناة الوحش", "قيمر العرب", "فلوقات فهد", "بث الوحش",
  "تحديات سلطان", "أسطورة القيمنق", "ملك التحديات", "يوميات ريم",
];

/* ---------- Channel logos ---------- */

const LOGO_PRESETS: { id: string; label: string; icon: LucideIcon; color: string }[] = [
  { id: "play", label: "زر تشغيل", icon: Play, color: "#ff2e3f" },
  { id: "flame", label: "نار", icon: Flame, color: "#ff8a00" },
  { id: "gamepad", label: "يد تحكم", icon: Gamepad2, color: "#7c4dff" },
  { id: "crown", label: "تاج", icon: Crown, color: "#ffc531" },
  { id: "star", label: "نجمة", icon: Star, color: "#00b8d9" },
  { id: "bolt", label: "صاعقة", icon: Zap, color: "#2ee6a8" },
  { id: "laugh", label: "ضحكة", icon: Laugh, color: "#ff7ac6" },
  { id: "camera", label: "كاميرا", icon: Camera, color: "#3d5af1" },
];

function ChannelLogo({
  logo,
  logoColor,
  name,
  size = "h-20 w-20",
  iconSize = "h-10 w-10",
}: {
  logo: string;
  logoColor: string;
  name: string;
  size?: string;
  iconSize?: string;
}) {
  if (logo.startsWith("data:")) {
    return (
      <img
        src={logo}
        alt={`لوقو قناة ${name}`}
        draggable={false}
        className={`${size} shrink-0 select-none rounded-full object-cover`}
      />
    );
  }
  if (logo === "letter") {
    return (
      <span
        className={`${size} flex shrink-0 items-center justify-center rounded-full text-4xl font-extrabold text-white`}
        style={{ background: logoColor }}
        aria-label={`لوقو قناة ${name}`}
        role="img"
      >
        {name.trim().charAt(0) || "ق"}
      </span>
    );
  }
  const preset = LOGO_PRESETS.find((p) => p.id === logo) ?? LOGO_PRESETS[0];
  const Icon = preset?.icon ?? Play;
  return (
    <span
      className={`${size} flex shrink-0 items-center justify-center rounded-full`}
      style={{ background: `linear-gradient(135deg, ${logoColor}, #141414 160%)` }}
      aria-label={`لوقو قناة ${name}`}
      role="img"
    >
      <Icon className={`${iconSize} text-white ${["play", "star", "flame", "bolt"].includes(preset?.id ?? "") ? "fill-white" : ""}`} aria-hidden />
    </span>
  );
}

/** Reads an uploaded logo image, shrinks it to 256px and returns a data URL. */
function readLogoFile(file: File, onDone: (dataUrl: string) => void, onError: () => void) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    const side = Math.min(img.width, img.height);
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) {
      onError();
      return;
    }
    ctx2d.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
    onDone(canvas.toDataURL("image/jpeg", 0.85));
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    onError();
  };
  img.src = url;
}

/* ---------- Channel banner ---------- */

const BANNER_PRESETS: { id: string; label: string; gradient: string }[] = [
  { id: "red", label: "أحمر يوتيوب", gradient: "linear-gradient(120deg, #ff2e3f 0%, #7a0d18 55%, #141414 100%)" },
  { id: "purple", label: "بنفسجي قيمنق", gradient: "linear-gradient(120deg, #7c4dff 0%, #311b92 55%, #141414 100%)" },
  { id: "blue", label: "أزرق سماوي", gradient: "linear-gradient(120deg, #00b8d9 0%, #0d3b66 55%, #141414 100%)" },
  { id: "green", label: "أخضر تحديات", gradient: "linear-gradient(120deg, #2ee6a8 0%, #0b5c40 55%, #141414 100%)" },
  { id: "gold", label: "ذهبي النجوم", gradient: "linear-gradient(120deg, #ffc531 0%, #8a5a00 55%, #141414 100%)" },
  { id: "pink", label: "وردي", gradient: "linear-gradient(120deg, #ff7ac6 0%, #8e1e63 55%, #141414 100%)" },
  { id: "dark", label: "أسود هادي", gradient: "linear-gradient(120deg, #3a3a3a 0%, #1c1c1c 55%, #0f0f0f 100%)" },
];

function ChannelBanner({
  banner,
  name,
  tagline,
  heightClass = "h-28 sm:h-36",
}: {
  banner: string;
  name: string;
  tagline: string;
  heightClass?: string;
}) {
  if (banner.startsWith("data:")) {
    return (
      <div className={`relative ${heightClass} overflow-hidden bg-[var(--surface)]`}>
        <img
          src={banner}
          alt={`بانر قناة ${name}`}
          draggable={false}
          className="h-full w-full select-none object-cover"
        />
      </div>
    );
  }
  const preset = BANNER_PRESETS.find((b) => b.id === banner) ?? BANNER_PRESETS[0];
  return (
    <div className={`relative ${heightClass} overflow-hidden`} style={{ background: preset?.gradient }}>
      <Play className="absolute -left-3 top-3 h-20 w-20 rotate-12 fill-white/10 text-white/10" aria-hidden />
      <Play className="absolute bottom-1 left-1/3 h-10 w-10 -rotate-12 fill-white/10 text-white/10" aria-hidden />
      <div className="absolute inset-0 flex items-center justify-between px-5 pb-7">
        <div className="min-w-0">
          <p className="truncate text-2xl font-extrabold text-white drop-shadow">{name}</p>
          <p className="text-sm font-bold text-white/85">{tagline}</p>
        </div>
        <img
          src={charHappy}
          alt=""
          draggable={false}
          className="h-20 w-auto shrink-0 select-none object-contain sm:h-28"
        />
      </div>
    </div>
  );
}

/** Reads an uploaded banner image, crops it to 16:9 at 800px and returns a data URL. */
function readBannerFile(file: File, onDone: (dataUrl: string) => void, onError: () => void) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    const targetRatio = 16 / 9;
    let sw = img.width;
    let sh = img.width / targetRatio;
    if (sh > img.height) {
      sh = img.height;
      sw = img.height * targetRatio;
    }
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 450;
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) {
      onError();
      return;
    }
    ctx2d.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, 800, 450);
    onDone(canvas.toDataURL("image/jpeg", 0.78));
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    onError();
  };
  img.src = url;
}

function BannerPicker({
  banner,
  name,
  onPick,
  onUploadClick,
}: {
  banner: string;
  name: string;
  onPick: (banner: string) => void;
  onUploadClick: () => void;
}) {
  return (
    <div className="mt-2.5 grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="اختر بانر القناة">
      {BANNER_PRESETS.map((b) => {
        const active = banner === b.id;
        return (
          <button
            key={b.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`بانر ${b.label}`}
            onClick={() => onPick(b.id)}
            className={`relative aspect-video overflow-hidden rounded-xl transition active:scale-95 ${
              active ? "ring-[3px] ring-white ring-offset-2 ring-offset-[var(--bg)]" : "opacity-85"
            }`}
            style={{ background: b.gradient }}
          >
            <span className="absolute inset-0 flex items-center justify-center px-1 text-center text-xs font-extrabold text-white drop-shadow">
              {name}
            </span>
          </button>
        );
      })}
      <button
        type="button"
        aria-label="ارفع بانر من جهازك"
        onClick={onUploadClick}
        className={`relative aspect-video overflow-hidden rounded-xl bg-[var(--surface-2)] transition active:scale-95 ${
          banner.startsWith("data:") ? "ring-[3px] ring-white ring-offset-2 ring-offset-[var(--bg)]" : ""
        }`}
      >
        {banner.startsWith("data:") ? (
          <img src={banner} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-1 text-xs font-extrabold text-[var(--dim)]">
            <Upload className="h-6 w-6" aria-hidden />
            ارفع صورة
          </span>
        )}
      </button>
    </div>
  );
}

/* ---------- Pixel YouTubers (drawn in code, no photos) ---------- */

interface PixelChar {
  id: string;
  name: string;
  tagline: string;
  bg: string;
  skin: string;
  hair: string;
  shirt: string;
  cap?: string;
  headset?: string;
  glasses?: boolean;
  beard?: string;
}

const PIXEL_YOUTUBERS: PixelChar[] = [
  { id: "abofallah", name: "أبو فلة", tagline: "ملك التحديات والخير", bg: "#3a0d12", skin: "#f2c79b", hair: "#241a12", shirt: "#e62117", cap: "#e62117", beard: "#241a12" },
  { id: "banderita", name: "بندريتا", tagline: "قيمر يضحكك غصب", bg: "#1d1033", skin: "#e8b98a", hair: "#17110c", shirt: "#7c4dff", headset: "#b388ff" },
  { id: "dhoomy", name: "دحومي", tagline: "أسطورة القيمنق", bg: "#0d2133", skin: "#f6d3ab", hair: "#100c08", shirt: "#00b8d9", glasses: true },
  { id: "shong", name: "شونق بونق", tagline: "تحديات وضحك", bg: "#0d2b1a", skin: "#eebd8f", hair: "#2a1c10", shirt: "#2e9e6b", cap: "#2e9e6b", beard: "#2a1c10" },
  { id: "faisal", name: "فيصل", tagline: "فلوقات وتجارب", bg: "#2b1a0d", skin: "#f2c79b", hair: "#3a2413", shirt: "#ff8a00", beard: "#3a2413" },
  { id: "ody", name: "أودي", tagline: "بثوث وحماس", bg: "#0d1a2b", skin: "#e8b98a", hair: "#17110c", shirt: "#3d5af1", headset: "#82b1ff", glasses: true },
];

function PixelAvatar({ c, size = "h-full w-full" }: { c: PixelChar; size?: string }) {
  const px: { x: number; y: number; w: number; h: number; fill: string }[] = [];
  const add = (x: number, y: number, w: number, h: number, fill: string) => px.push({ x, y, w, h, fill });
  // shirt / shoulders
  add(3, 13, 10, 3, c.shirt);
  add(4, 12, 8, 1, c.shirt);
  // neck + face
  add(7, 11, 2, 2, c.skin);
  add(4, 3, 8, 9, c.skin);
  add(3, 5, 1, 4, c.skin);
  add(12, 5, 1, 4, c.skin);
  // hair
  add(4, 2, 8, 2, c.hair);
  add(4, 4, 1, 3, c.hair);
  add(11, 4, 1, 3, c.hair);
  // eyes + brows
  add(6, 6, 1, 2, "#141414");
  add(9, 6, 1, 2, "#141414");
  add(5, 5, 2, 1, c.hair);
  add(9, 5, 2, 1, c.hair);
  // nose + mouth (smile)
  add(7, 8, 1, 1, "#d99e6b");
  add(6, 10, 4, 1, "#8a4b2a");
  add(6, 9, 1, 1, "#8a4b2a");
  add(9, 9, 1, 1, "#8a4b2a");
  if (c.beard) {
    add(4, 9, 2, 3, c.beard);
    add(10, 9, 2, 3, c.beard);
    add(5, 11, 6, 1, c.beard);
    add(6, 10, 4, 1, "#ffffff");
  }
  if (c.cap) {
    add(3, 1, 10, 2, c.cap);
    add(4, 0, 8, 1, c.cap);
    add(2, 3, 12, 1, c.cap);
    add(7, 1, 2, 1, "#ffffff");
  }
  if (c.headset) {
    add(3, 1, 10, 1, c.headset);
    add(3, 2, 1, 5, c.headset);
    add(12, 2, 1, 5, c.headset);
    add(2, 6, 2, 3, c.headset);
    add(12, 6, 2, 3, c.headset);
    add(12, 9, 1, 2, c.headset);
    add(10, 11, 2, 1, c.headset);
  }
  if (c.glasses) {
    add(5, 6, 3, 1, "#141414");
    add(8, 6, 1, 1, "#141414");
    add(9, 6, 3, 1, "#141414");
    add(5, 7, 1, 1, "#141414");
    add(7, 7, 1, 1, "#141414");
    add(9, 7, 1, 1, "#141414");
    add(11, 7, 1, 1, "#141414");
    add(5, 8, 3, 1, "#141414");
    add(9, 8, 3, 1, "#141414");
  }
  return (
    <svg viewBox="0 0 16 16" className={size} role="img" aria-label={`شخصية بكسل ${c.name}`} shapeRendering="crispEdges">
      <rect x={0} y={0} width={16} height={16} fill={c.bg} />
      {px.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.fill} />
      ))}
    </svg>
  );
}

/* ---------- Shared bits ---------- */

type Tab = "channel" | "shop" | "bank";
type Expression = "happy" | "excited" | "surprised" | "sad" | "angry" | "thinking" | "wink";

interface ResultData {
  heading: string;
  expr: Expression;
  title: string;
  stats: { label: string; value: number; icon: LucideIcon; gold?: boolean }[];
}

/** A filmed video waiting for its title before publishing. */
interface PendingVideo {
  suggestions: string[];
  hype: number;
  performance: number;
  game: PlayableGame | null;
  /** How the filming went, shown above the title field (e.g. a game result). */
  note?: string;
}

interface Notice {
  title: string;
  lines: string[];
  trophy?: boolean;
  expr?: Expression;
}

const EXPRESSIONS: Record<Expression, { src: string; alt: string }> = {
  happy: { src: charHappy, alt: "اليوتيوبر سعيد" },
  excited: { src: charExcited, alt: "اليوتيوبر متحمس" },
  surprised: { src: charSurprised, alt: "اليوتيوبر مندهش" },
  sad: { src: charSad, alt: "اليوتيوبر حزين" },
  angry: { src: charAngry, alt: "اليوتيوبر غاضب" },
  thinking: { src: charThinking, alt: "اليوتيوبر يفكر" },
  wink: { src: charWink, alt: "اليوتيوبر يغمز" },
};

function Character({
  expr = "happy",
  filming = false,
  size = "h-52",
}: {
  expr?: Expression;
  filming?: boolean;
  size?: string;
}) {
  const e = EXPRESSIONS[expr];
  return (
    <img
      src={e.src}
      alt={e.alt}
      draggable={false}
      className={`${size} w-auto select-none object-contain ${filming ? "anim-filming" : "anim-bob"}`}
    />
  );
}

function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const dur = 750;
    let raf = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      if (start === null) start = now;
      const p = Math.max(0, Math.min(1, (now - start) / dur));
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span dir="ltr">{fmt(shown)}</span>;
}

export function App() {
  const load = useQuery({ queryKey: ["game"], queryFn: () => api.loadGame({}) });
  const [ready, setReady] = useState(false);
  const [game, setGame] = useState<GameState | null>(null);
  const [tab, setTab] = useState<Tab>("channel");
  const [channelSeg, setChannelSeg] = useState<"videos" | "lives" | "stats">("videos");
  const [toast, setToast] = useState("");
  const [ideas, setIdeas] = useState<Idea[] | null>(null);
  const [gamePicker, setGamePicker] = useState(false);
  const [palmNoir, setPalmNoir] = useState<{ mode: "record" | "free"; game: PlayableGame } | null>(null);
  const [watching, setWatching] = useState<VideoItem | null>(null);
  const [likedVideos, setLikedVideos] = useState<number[]>([]);
  const [pending, setPending] = useState<PendingVideo | null>(null);
  const [titleDraft, setTitleDraft] = useState("");
  const [titleError, setTitleError] = useState("");
  const [suggestionIdx, setSuggestionIdx] = useState(0);
  const [filming, setFilming] = useState<{ title: string; progress: number; mode: "record" | "publish" } | null>(null);
  const [result, setResult] = useState<ResultData | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editImagesOpen, setEditImagesOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [shopSection, setShopSection] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [favorite, setFavorite] = useState<string | null>(null);
  const saveTimer = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    if (ready || !load.data) return;
    if (load.data.state) {
      try {
        const parsed = JSON.parse(load.data.state) as Partial<GameState>;
        if (parsed && typeof parsed.channelName === "string") {
          setGame(normalizeGame(parsed as Partial<GameState> & { channelName: string }));
        }
      } catch {
        /* corrupted save: start fresh */
      }
    }
    setReady(true);
  }, [load.data, ready]);

  useEffect(() => {
    if (!ready || !game) return;
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    const snapshot = JSON.stringify(game);
    saveTimer.current = window.setTimeout(() => {
      void api.saveGame({ state: snapshot }).catch(() => undefined);
    }, 500);
  }, [game, ready]);

  // Milestones.
  useEffect(() => {
    if (!game) return;
    const hit = MILESTONES.find((m) => game.subs >= m.subs && !game.milestonesHit.includes(m.subs));
    if (!hit) return;
    setGame((g) =>
      g
        ? {
            ...g,
            money: g.money + hit.bonus,
            totalEarned: g.totalEarned + hit.bonus,
            otherEarnings: g.otherEarnings + hit.bonus,
            milestonesHit: [...g.milestonesHit, hit.subs],
            transactions: withTx(g, makeTx(`مكافأة ${hit.label}`, hit.bonus, g.day, "other")),
          }
        : g,
    );
    setNotice({
      title: hit.label,
      lines: [
        `وصلت ${fmt(hit.subs)} مشترك. هذا إنجاز كبير.`,
        `مكافأة الإنجاز: ${fmt(hit.bonus)} ريال نزلت في حسابك بالبنك.`,
      ],
      trophy: true,
      expr: "excited",
    });
  }, [game]);

  function showToast(msg: string) {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2600);
  }

  if (!ready) {
    return (
      <div dir="rtl" className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--bg)] px-6 text-center">
        <Character size="h-44" />
        {load.isError ? (
          <>
            <p className="text-[var(--dim)]">ما قدرنا نفتح قناتك</p>
            <button
              type="button"
              onClick={() => void load.refetch()}
              className="rounded-full bg-[var(--accent)] px-6 py-3 font-bold text-white"
            >
              حاول مرة ثانية
            </button>
          </>
        ) : (
          <p className="font-bold text-[var(--dim)]">جاري فتح قناتك...</p>
        )}
      </div>
    );
  }

  if (!game && !introDone) {
    return <Intro onDone={() => setIntroDone(true)} />;
  }

  if (!game && !favorite) {
    return <FavoritePicker onPick={(name) => setFavorite(name)} />;
  }

  if (!game) {
    return (
      <CreateChannel
        favorite={favorite ?? ""}
        onCreate={(name, category, logo, logoColor, banner) => {
          setGame(newGame(name, category, "#ff2e3f", { logo, logoColor, banner, favorite: favorite ?? "" }));
          setTab("channel");
        }}
      />
    );
  }

  const category = CATEGORIES.find((c) => c.id === game.category) ?? CATEGORIES[0];
  const quality = qualityOf(game);
  const nextMilestone = MILESTONES.find((m) => game.subs < m.subs);
  const handle = `@${game.channelName.replace(/\s+/g, "")}`;
  const totalLikes =
    game.videos.reduce((sum, v) => sum + v.likes, 0) +
    game.lives.reduce((sum, l) => sum + l.likes, 0);
  const topVideo = [...game.videos].sort((a, b) => b.views - a.views)[0];

  function needEnergy(cost: number): boolean {
    if (!game || game.energy >= cost) return true;
    showToast("طاقتك ما تكفي، نام وارتاح عشان يبدأ يوم جديد");
    return false;
  }

  function openFilming() {
    if (!game || !needEnergy(25)) return;
    // Gaming channels pick a game to film about; the rest pick an idea.
    if (game.category === "gaming") setGamePicker(true);
    else setIdeas(rollIdeas(game.category));
  }

  function startFilmingGame(picked: PlayableGame) {
    setGamePicker(false);
    // Noura's game is playable for real as the Turbo game: the mission you
    // play is the recording, and how well you do strengthens the video.
    if (picked.miniGame) {
      setPalmNoir({ mode: "record", game: picked });
      return;
    }
    const suggestions = [
      `لعبت ${picked.name} لأول مرة`,
      `جربت ${picked.name} وش صار؟`,
      `أقوى لحظات ${picked.name}`,
    ];
    setFilming({ title: `تصوير مقطع ${picked.name}`, progress: 0, mode: "record" });
    const started = performance.now();
    const tick = () => {
      const p = Math.min(100, Math.round(((performance.now() - started) / 1500) * 100));
      setFilming((f) => (f ? { ...f, progress: p } : f));
      if (p < 100) {
        window.setTimeout(tick, 60);
      } else {
        setFilming(null);
        setSuggestionIdx(0);
        setTitleDraft(suggestions[0] ?? `مقطع ${picked.name}`);
        setTitleError("");
        setPending({ suggestions, hype: 2, performance: 1, game: picked });
      }
    };
    window.setTimeout(tick, 60);
  }

  function finishPalmNoir(picked: PlayableGame, r: PalmNoirResult) {
    setPalmNoir(null);
    const performance =
      0.65 + r.packages * 0.11 + (r.win ? 0.45 : 0) + (Math.min(r.score, 1500) / 1500) * 0.25;
    const suggestions = r.win
      ? [
          `جمعت ٥ طرود وهربت من الشرطة في ${picked.name}`,
          `نجحت مهمة ${picked.name} بآخر لحظة`,
          `أقوى مطاردة في ${picked.name}`,
        ]
      : [
          `مطاردة مجنونة في ${picked.name}`,
          `حاولت أجمع الطرود في ${picked.name} وش صار؟`,
          `أقوى لحظات ${picked.name}`,
        ];
    setSuggestionIdx(0);
    setTitleDraft(suggestions[0] ?? `مقطع ${picked.name}`);
    setTitleError("");
    setPending({
      suggestions,
      hype: r.win ? 3 : 2,
      performance,
      game: picked,
      note: `نتيجة لعبك: ${r.win ? "نجحت المهمة" : "ما كملت المهمة"}، جمعت ${r.packages} من ٥ طرود و${fmt(r.score)} نقطة. ${
        performance >= 1.3
          ? "أداؤك قوي وبيقوّي المقطع بقوة"
          : performance >= 1
            ? "أداؤك حلو وبيقوّي المقطع"
            : "المقطع بيكون أهدى هالمرة"
      }`,
    });
  }

  function finishGunfight(picked: PlayableGame, r: GunfightResult) {
    setPalmNoir(null);
    const performance =
      0.65 + r.kills * 0.045 + (r.win ? 0.5 : 0) + Math.min(r.cash, 8) * 0.03 +
      (Math.min(r.score, 2000) / 2000) * 0.25;
    const suggestions = r.win
      ? [
          `حرب مسدسات وهربت من الشرطة في ${picked.name}`,
          `خلصت ${r.kills} أعداء وهربت بالسيارة في ${picked.name}`,
          `أقوى مطاردة في ${picked.name}`,
        ]
      : [
          `حرب مسدسات مجنونة في ${picked.name}`,
          `مسكوني الشرطة في ${picked.name} وش صار؟`,
          `أقوى لحظات ${picked.name}`,
        ];
    setSuggestionIdx(0);
    setTitleDraft(suggestions[0] ?? `مقطع ${picked.name}`);
    setTitleError("");
    setPending({
      suggestions,
      hype: r.win ? 3 : 2,
      performance,
      game: picked,
      note: `نتيجة لعبك: ${r.win ? "هربت من الشرطة" : "مسكوك هالمرة"}، خلصت ${r.kills} أعداء وجمعت ${r.cash} فلوس و${fmt(r.score)} نقطة. ${
        performance >= 1.3
          ? "أداؤك قوي وبيقوّي المقطع بقوة"
          : performance >= 1
            ? "أداؤك حلو وبيقوّي المقطع"
            : "المقطع بيكون أهدى هالمرة"
      }`,
    });
  }

  function startFilming(idea: Idea) {
    setIdeas(null);
    setFilming({ title: idea.title, progress: 0, mode: "record" });
    const started = performance.now();
    const tick = () => {
      const p = Math.min(100, Math.round(((performance.now() - started) / 1500) * 100));
      setFilming((f) => (f ? { ...f, progress: p } : f));
      if (p < 100) {
        window.setTimeout(tick, 60);
      } else {
        setFilming(null);
        setSuggestionIdx(0);
        setTitleDraft(idea.title);
        setTitleError("");
        setPending({ suggestions: [idea.title], hype: idea.hype, performance: 1, game: null });
      }
    };
    window.setTimeout(tick, 60);
  }

  function publishVideo() {
    if (!pending) return;
    const title = titleDraft.trim();
    if (!title) {
      setTitleError("اكتب عنوان للمقطع قبل ما تنشره");
      return;
    }
    const ready = pending;
    setPending(null);
    setFilming({ title, progress: 0, mode: "publish" });
    const started = performance.now();
    const tick = () => {
      const p = Math.min(100, Math.round(((performance.now() - started) / 1300) * 100));
      setFilming((f) => (f ? { ...f, progress: p } : f));
      if (p < 100) {
        window.setTimeout(tick, 60);
      } else {
        finishVideo({ title, hype: ready.hype }, ready.performance, ready);
      }
    };
    window.setTimeout(tick, 60);
  }

  function finishVideo(idea: Idea, performance = 1, meta?: PendingVideo) {
    setFilming(null);
    if (!game) return;
    const g = game;
    const r = computeVideo(g, idea, performance);
    const comments = makeComments(r.mood === "viral" ? 4 : 3, g.day, r.mood);
    setGame({
      ...g,
      energy: g.energy - 25,
      subs: g.subs + r.newSubs,
      totalViews: g.totalViews + r.views,
      money: g.money + r.money,
      totalEarned: g.totalEarned + r.money,
      videoEarnings: g.videoEarnings + r.money,
      transactions: withTx(g, makeTx(`أرباح مقطع: ${idea.title}`, r.money, g.day, "video")),
      nextVideoBoost: 1,
      videos: [
        {
          id: Date.now(), title: idea.title, views: r.views, likes: r.likes, day: g.day,
          verdict: r.verdict, earnings: r.money,
          gameId: meta?.game?.id,
        },
        ...g.videos,
      ].slice(0, 50),
      comments: [...comments, ...g.comments].slice(0, 60),
      unreadComments: g.unreadComments + comments.length,
    });
    setResult({
      heading: r.verdict,
      expr: r.mood === "viral" ? "surprised" : r.mood === "flop" ? "sad" : "happy",
      title: idea.title,
      stats: [
        { label: "مشاهدة", value: r.views, icon: Eye },
        { label: "مشترك جديد", value: r.newSubs, icon: Users },
        { label: "ريال أرباح", value: r.money, icon: Wallet, gold: true },
        { label: "لايك", value: r.likes, icon: ThumbsUp },
      ],
    });
  }

  function doLive() {
    if (!game || !needEnergy(40)) return;
    const viewers = Math.max(3, Math.round((5 + game.subs * 0.06) * (0.7 + Math.random() * 0.8)));
    const donations = Math.round(viewers * (0.6 + Math.random() * 1.6));
    const newSubs = Math.max(1, Math.round(viewers * (0.08 + Math.random() * 0.1)));
    const comments = makeComments(3, game.day, "good");
    const liveLikes = Math.round(viewers * (0.25 + Math.random() * 0.35));
    setGame({
      ...game,
      lives: [
        {
          id: Date.now(),
          title: `بث مباشر مع الجمهور ${game.livesDone + 1}`,
          viewers,
          likes: liveLikes,
          newSubs,
          earnings: donations,
          day: game.day,
        },
        ...game.lives,
      ].slice(0, 50),
      energy: game.energy - 40,
      subs: game.subs + newSubs,
      money: game.money + donations,
      totalEarned: game.totalEarned + donations,
      liveEarnings: game.liveEarnings + donations,
      transactions: withTx(game, makeTx("تبرعات بث مباشر", donations, game.day, "live")),
      livesDone: game.livesDone + 1,
      comments: [...comments, ...game.comments].slice(0, 60),
      unreadComments: game.unreadComments + comments.length,
    });
    setResult({
      heading: "انتهى البث",
      expr: "excited",
      title: "بث مباشر مع الجمهور",
      stats: [
        { label: "مشاهد في البث", value: viewers, icon: Eye },
        { label: "مشترك جديد", value: newSubs, icon: Users },
        { label: "ريال تبرعات", value: donations, icon: Wallet, gold: true },
        { label: "تعليق جديد", value: comments.length, icon: MessageCircle },
      ],
    });
  }

  function doReply() {
    if (!game || !needEnergy(10)) return;
    const gain = Math.max(2, Math.round(game.subs * 0.02 + Math.random() * 5));
    const comments = makeComments(2, game.day, "good");
    setGame({
      ...game,
      energy: game.energy - 10,
      subs: game.subs + gain,
      comments: [...comments, ...game.comments].slice(0, 60),
      unreadComments: game.unreadComments + comments.length,
    });
    showToast(`رديت على جمهورك وكسبت ${fmt(gain)} مشترك جديد`);
  }

  function doSleep() {
    if (!game) return;
    const passiveViews = Math.round(game.videos.reduce((s, v) => s + v.views, 0) * 0.02);
    const passiveMoney = Math.round(passiveViews * 0.08);
    const passiveSubs = Math.round(game.subs * 0.01);
    let next: GameState = {
      ...game,
      day: game.day + 1,
      energy: 100,
      totalViews: game.totalViews + passiveViews,
      money: game.money + passiveMoney,
      totalEarned: game.totalEarned + passiveMoney,
      videoEarnings: game.videoEarnings + passiveMoney,
      subs: game.subs + passiveSubs,
      transactions:
        passiveMoney > 0
          ? withTx(game, makeTx("أرباح مقاطعك القديمة", passiveMoney, game.day, "video"))
          : game.transactions,
    };
    const lines: string[] = [];
    if (passiveViews > 0) {
      lines.push(`مقاطعك القديمة جابت ${fmt(passiveViews)} مشاهدة و${fmt(passiveMoney)} ريال وانت نايم.`);
    } else {
      lines.push("نمت وصحيت بطاقة كاملة، جاهز تصور من جديد.");
    }
    if (passiveSubs > 0) lines.push(`واشترك في قناتك ${fmt(passiveSubs)} شخص جديد.`);
    const rolled = rollDayEvent(next);
    if (rolled) {
      next = rolled.apply(next);
      lines.push(`${rolled.event.title}: ${rolled.event.body}`);
    }
    setGame(next);
    setNotice({
      title: `بدأ اليوم ${next.day}`,
      lines,
      expr: rolled?.event.mood === "bad" ? "angry" : "wink",
    });
  }

  function spend(amount: number, label: string, patch: Partial<GameState>) {
    if (!game) return;
    setGame({
      ...game,
      ...patch,
      money: game.money - amount,
      spent: game.spent + amount,
      transactions: withTx(game, makeTx(label, -amount, game.day, "spend")),
    });
  }

  function buyUpgrade(id: string) {
    if (!game) return;
    const up = ALL_SHOP_ITEMS.find((u) => u.id === id);
    if (!up) return;
    if (!up.boost && game.upgrades.includes(id)) return;
    if (game.money < up.price) {
      showToast(`رصيدك ما يكفي، تحتاج ${fmt(up.price)} ريال`);
      return;
    }
    if (up.boost) {
      spend(up.price, up.name, { nextVideoBoost: Math.max(game.nextVideoBoost, up.boost) });
      showToast(`حجزت ${up.name}، مقطعك الجاي بيكون أقوى`);
      return;
    }
    spend(up.price, `شراء ${up.name}`, { upgrades: [...game.upgrades, id] });
    showToast(`اشتريت ${up.name}، جودة قناتك ارتفعت`);
  }

  function buyEnergyDrink() {
    if (!game) return;
    if (game.money < 30) {
      showToast("تحتاج ٣٠ ريال لمشروب الطاقة");
      return;
    }
    if (game.energy >= 100) {
      showToast("طاقتك كاملة أصلًا");
      return;
    }
    spend(30, "مشروب طاقة", { energy: Math.min(100, game.energy + 50) });
    showToast("شربت مشروب الطاقة، +٥٠ طاقة");
  }

  const adGain = Math.max(60, Math.round(game.subs * 0.08));
  function buyAd() {
    if (!game) return;
    if (game.money < 400) {
      showToast("الإعلان الممول يحتاج ٤٠٠ ريال");
      return;
    }
    spend(400, "إعلان ممول", { subs: game.subs + adGain });
    showToast(`إعلانك اشتغل وجاب ${fmt(adGain)} مشترك`);
  }

  function likeComment(id: number) {
    if (!game) return;
    setGame({
      ...game,
      comments: game.comments.map((c) =>
        c.id === id ? { ...c, liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) } : c,
      ),
    });
  }

  async function doReset() {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    setConfirmReset(false);
    setSettingsOpen(false);
    await api.resetGame({}).catch(() => undefined);
    setGame(null);
    setFavorite(null);
    setIntroDone(false);
    setTab("channel");
  }

  function openComments() {
    setCommentsOpen(true);
    const g = game;
    if (g && g.unreadComments > 0) setGame({ ...g, unreadComments: 0 });
  }

  const tabs: { id: Tab; label: string; icon: LucideIcon }[] = [
    { id: "channel", label: "قناتي", icon: Play },
    { id: "shop", label: "المتجر", icon: Store },
    { id: "bank", label: "البنك", icon: Landmark },
  ];

  return (
    <div dir="rtl" className="mx-auto flex h-dvh w-full max-w-xl flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* Top bar with the game character, settings in the corner */}
      <header className="pt-safe shrink-0">
        <div className="flex items-center gap-2 px-4 pb-2 pt-3">
          <span className="flex items-center gap-2" aria-label="انت يوتيوبر">
            <span className="flex h-10 w-10 items-end justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#ff5a3c] to-[#ff0033]">
              <img src={charHappy} alt="" draggable={false} className="h-9 w-auto select-none object-contain" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">انت يوتيوبر</span>
          </span>
          <span className="flex-1" />
          <span className="rounded-full bg-[var(--surface)] px-2.5 py-1 text-xs font-bold text-[var(--dim)]">
            اليوم {game.day}
          </span>
          <button
            type="button"
            onClick={openComments}
            aria-label={game.unreadComments > 0 ? `التعليقات، ${game.unreadComments} جديد` : "التعليقات"}
            className="relative flex h-10 w-10 items-center justify-center rounded-full transition active:bg-[var(--surface)]"
          >
            <Bell className="h-6 w-6" aria-hidden />
            {game.unreadComments > 0 && (
              <span className="absolute left-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#ff0033] px-1 text-[11px] font-extrabold text-white">
                {game.unreadComments > 99 ? "99+" : game.unreadComments}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="الإعدادات"
            className="flex h-10 w-10 items-center justify-center rounded-full transition active:bg-[var(--surface)]"
          >
            <Settings className="h-6 w-6" aria-hidden />
          </button>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto pb-4">
        {tab === "channel" && (
          <div>
            {/* Channel banner + edit images */}
            <div className="relative">
              <ChannelBanner
                banner={game.banner}
                name={game.channelName}
                tagline={category?.tagline ?? ""}
              />
            </div>

            {/* Channel identity */}
            <div className="px-4">
              <div className="relative z-10 -mt-9 flex items-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditImagesOpen(true)}
                  aria-label="تعديل لوقو القناة"
                  className="relative shrink-0 rounded-full ring-4 ring-[var(--bg)] transition active:scale-95"
                >
                  <ChannelLogo logo={game.logo} logoColor={game.logoColor} name={game.channelName} size="h-[4.5rem] w-[4.5rem]" iconSize="h-9 w-9" />
                  <span className="absolute -bottom-0.5 -left-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-black ring-2 ring-[var(--bg)]" aria-hidden>
                    <Camera className="h-3.5 w-3.5" />
                  </span>
                </button>
                <div className="min-w-0 flex-1 pb-1">
                  <h1 className="flex items-center gap-1.5 text-xl font-extrabold leading-7">
                    <span className="truncate">{game.channelName}</span>
                    {game.subs >= 1000 && (
                      <BadgeCheck className="h-5 w-5 shrink-0 fill-[var(--dim)] text-[var(--bg)]" aria-label="قناة موثقة" />
                    )}
                  </h1>
                  <p className="truncate text-sm text-[var(--dim)]">
                    <span dir="ltr" className="font-bold text-[var(--text)]">{handle}</span>
                    {" · "}
                    <span dir="ltr">{fmt(game.subs)}</span> مشترك
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditImagesOpen(true)}
                  aria-label="تعديل صور القناة: البانر واللوقو"
                  className="mb-1 flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 py-2.5 text-sm font-extrabold transition active:scale-95"
                >
                  <Pencil className="h-4 w-4" aria-hidden />
                  تعديل الصور
                </button>
              </div>

              <p className="mt-2.5 text-sm leading-6 text-[var(--dim)]">
                قناة {category?.label} · {levelTitle(game.subs)}
                {game.favorite ? ` · قدوتي ${game.favorite}` : ""}
                {" · "}جودة التصوير <span dir="ltr" className="font-bold text-[var(--text)]">{quality}</span>
              </p>

              {game.nextVideoBoost > 1 && (
                <p className="mt-3 flex items-center gap-1 text-sm font-extrabold text-[var(--gold)]">
                  <Flame className="h-4 w-4 fill-[var(--gold)]" aria-hidden />
                  مقطعك الجاي أقوى من المعتاد
                </p>
              )}

              {/* Channel pages: المقاطع / البثوث / الإحصائيات */}
              <div className="mt-5 flex gap-2" role="tablist" aria-label="صفحات القناة">
                {(
                  [
                    { id: "videos", label: "المقاطع", icon: Clapperboard },
                    { id: "lives", label: "البثوث", icon: Radio },
                    { id: "stats", label: "الإحصائيات", icon: TrendingUp },
                  ] as const
                ).map((seg) => {
                  const SegIcon = seg.icon;
                  const active = channelSeg === seg.id;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setChannelSeg(seg.id)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 font-extrabold transition active:scale-[0.98] ${
                        active ? "bg-white text-black" : "bg-[var(--surface)] text-[var(--dim)]"
                      }`}
                    >
                      <SegIcon className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                      {seg.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {channelSeg === "videos" && (
              <div className="px-4 pt-3">
                {game.videos.length === 0 ? (
                  <EmptyState
                    icon={Clapperboard}
                    title="قناتك فاضية للحين"
                    body="مقاطعك اللي تصورها وتنشرها بتظهر هنا"
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-x-3 gap-y-5">
                    {game.videos.map((v) => {
                      const vGame = gameById(v.gameId);
                      return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setWatching(v)}
                        aria-label={`شاهد مقطع ${v.title}`}
                        className="text-right transition active:scale-[0.98]"
                      >
                        <div
                          className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl"
                          style={{
                            background: vGame
                              ? `linear-gradient(135deg, ${vGame.cover[0]}, ${vGame.cover[1]})`
                              : `linear-gradient(135deg, ${category?.color ?? "#ff2e3f"}, #141414 130%)`,
                          }}
                        >
                          {vGame && GAME_ICON_IMAGES[vGame.shopId ?? vGame.id] && (
                            <img
                              src={GAME_ICON_IMAGES[vGame.shopId ?? vGame.id]}
                              alt=""
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                          )}
                          <Play className="relative h-10 w-10 fill-white/90 text-white/90 drop-shadow-lg" aria-hidden />
                          <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-bold text-white" dir="ltr">
                            {vGame ? "0:20" : `${3 + (v.id % 9)}:${String(10 + (v.id % 49))}`}
                          </span>
                          {vGame && (
                            <span className="absolute right-1.5 bottom-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-extrabold text-white">
                              {vGame.name}
                            </span>
                          )}
                          {v.verdict.includes("فيروسي") && (
                            <span className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-md bg-[#ff0033] px-1.5 py-0.5 text-[11px] font-extrabold text-white">
                              <Flame className="h-3 w-3 fill-white" aria-hidden />
                              ترند
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex gap-2">
                          <ChannelLogo logo={game.logo} logoColor={game.logoColor} name={game.channelName} size="h-8 w-8" iconSize="h-4 w-4" />
                          <div className="min-w-0">
                            <h3 className="line-clamp-2 text-sm font-bold leading-5">{v.title}</h3>
                            <p className="mt-0.5 text-xs text-[var(--dim)]">
                              <span dir="ltr">{fmt(v.views)}</span> مشاهدة · اليوم {v.day}
                            </p>
                            <p className="mt-0.5 flex items-center gap-2 text-xs text-[var(--dim)]">
                              <span className="flex items-center gap-0.5">
                                <ThumbsUp className="h-3.5 w-3.5" aria-hidden />
                                <span dir="ltr">{fmt(v.likes)}</span>
                              </span>
                              {typeof v.earnings === "number" && (
                                <span className="font-bold text-[var(--gold)]">
                                  +<span dir="ltr">{fmt(v.earnings)}</span> ريال
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {channelSeg === "lives" && (
              <div className="px-4 pt-3">
                {game.lives.length === 0 ? (
                  <EmptyState
                    icon={Radio}
                    title="ما بثيت بعد"
                    body={
                      game.livesDone > 0
                        ? `بثيت ${fmt(game.livesDone)} مرة قبل، وبثوثك الجاية بتظهر هنا`
                        : "افتح أول بث مباشر وبيظهر هنا في قناتك"
                    }
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-x-3 gap-y-5">
                    {game.lives.map((l) => (
                      <article key={l.id}>
                        <div
                          className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl"
                          style={{ background: "linear-gradient(135deg, #ff0033, #141414 130%)" }}
                        >
                          <Radio className="h-10 w-10 text-white/90" aria-hidden />
                          <span className="absolute right-1.5 top-1.5 rounded-md bg-[#ff0033] px-1.5 py-0.5 text-[11px] font-extrabold text-white">
                            بث مباشر
                          </span>
                          <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-bold text-white">
                            <Eye className="h-3 w-3" aria-hidden />
                            <span dir="ltr">{fmt(l.viewers)}</span>
                          </span>
                        </div>
                        <div className="mt-2 flex gap-2">
                          <ChannelLogo logo={game.logo} logoColor={game.logoColor} name={game.channelName} size="h-8 w-8" iconSize="h-4 w-4" />
                          <div className="min-w-0">
                            <h3 className="line-clamp-2 text-sm font-bold leading-5">{l.title}</h3>
                            <p className="mt-0.5 text-xs text-[var(--dim)]">
                              <span dir="ltr">{fmt(l.viewers)}</span> مشاهد · اليوم {l.day}
                            </p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--dim)]">
                              <span className="flex items-center gap-0.5">
                                <ThumbsUp className="h-3.5 w-3.5" aria-hidden />
                                <span dir="ltr">{fmt(l.likes)}</span>
                              </span>
                              <span className="flex items-center gap-0.5">
                                <Users className="h-3.5 w-3.5" aria-hidden />
                                +<span dir="ltr">{fmt(l.newSubs)}</span>
                              </span>
                              <span className="font-bold text-[var(--gold)]">
                                +<span dir="ltr">{fmt(l.earnings)}</span> ريال
                              </span>
                            </p>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {channelSeg === "stats" && (
              <div className="flex flex-col gap-3 px-4 pt-3">
                <div className="grid grid-cols-2 gap-2">
                  <StatCard icon={Eye} label="المشاهدات" value={game.totalViews} sub="كل مشاهدات مقاطعك" />
                  <StatCard icon={ThumbsUp} label="اللايكات" value={totalLikes} sub="على المقاطع والبثوث" />
                  <StatCard icon={Wallet} label="الأرباح" value={game.totalEarned} sub="ريال من بداية القناة" gold />
                  <StatCard icon={Users} label="المشتركين" value={game.subs} sub={levelTitle(game.subs)} />
                </div>

                <section className="rounded-2xl bg-[var(--surface)] p-4" aria-label="تفاصيل الإحصائيات">
                  <h2 className="font-extrabold">تفاصيل قناتك</h2>
                  <ul className="mt-2 divide-y divide-[var(--border)]">
                    <StatRow icon={Clapperboard} label="المقاطع المنشورة" value={`${fmt(game.videos.length)} مقطع`} />
                    <StatRow icon={Radio} label="البثوث المباشرة" value={`${fmt(game.livesDone)} بث`} />
                    <StatRow icon={Clapperboard} label="أرباح المقاطع" value={`${fmt(game.videoEarnings)} ريال`} gold />
                    <StatRow icon={Radio} label="أرباح البثوث" value={`${fmt(game.liveEarnings)} ريال`} gold />
                    <StatRow icon={Landmark} label="رصيدك الحالي" value={`${fmt(game.money)} ريال`} gold />
                  </ul>
                </section>

                {topVideo && (
                  <section className="rounded-2xl bg-[var(--surface)] p-4" aria-label="أقوى مقطع">
                    <p className="flex items-center gap-1.5 text-sm font-extrabold text-[var(--gold)]">
                      <Flame className="h-4 w-4 fill-[var(--gold)]" aria-hidden />
                      أقوى مقطع عندك
                    </p>
                    <p className="mt-1.5 font-extrabold leading-6">{topVideo.title}</p>
                    <p className="mt-0.5 text-sm text-[var(--dim)]">
                      <span dir="ltr">{fmt(topVideo.views)}</span> مشاهدة ·{" "}
                      <span dir="ltr">{fmt(topVideo.likes)}</span> لايك · اليوم {topVideo.day}
                    </p>
                  </section>
                )}
              </div>
            )}
          </div>
        )}

        {tab === "shop" && (
          <div className="flex flex-col gap-3 px-4 pt-2">
            {shopSection === null ? (
              <>
                <h1 className="text-2xl font-extrabold">المتجر</h1>
                <section className="flex items-center justify-between rounded-2xl bg-[var(--surface)] p-4" aria-label="رصيدك">
                  <span className="font-extrabold">رصيدك في البنك</span>
                  <span className="flex items-center gap-1.5 text-xl font-extrabold text-[var(--gold)]">
                    <Wallet className="h-5 w-5" aria-hidden />
                    <span dir="ltr">{fmt(game.money)}</span> ريال
                  </span>
                </section>
                <p className="-mt-1 text-sm text-[var(--dim)]">
                  متجر قناة {category?.label}، اضغط أي قسم عشان تشوف اللي فيه
                </p>
                {[
                  { id: "tools", title: "أدوات صناعة المحتوى", count: UPGRADES.length },
                  ...(CATEGORY_SHOP[game.category] ?? []).map((sec) => ({
                    id: sec.id,
                    title: sec.title,
                    count: sec.items.length,
                  })),
                  { id: "support", title: "دعم سريع", count: 2 },
                ].map((sec) => {
                  const meta = SHOP_SECTION_META[sec.id];
                  const SecIcon = meta?.icon ?? Store;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setShopSection(sec.id)}
                      aria-label={`قسم ${sec.title}`}
                      className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] p-4 text-right transition active:scale-[0.99]"
                    >
                      <span
                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
                        style={{ background: category?.color ?? "#ff2e3f" }}
                      >
                        <SecIcon className="h-7 w-7 text-white" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg font-extrabold leading-6">{sec.title}</span>
                        <span className="block text-sm text-[var(--dim)]">
                          {meta?.desc} · <span dir="ltr">{fmt(sec.count)}</span> منتج
                        </span>
                      </span>
                      <ChevronLeft className="h-6 w-6 shrink-0 text-[var(--dim)]" aria-hidden />
                    </button>
                  );
                })}
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShopSection(null)}
                    aria-label="رجوع لأقسام المتجر"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface)] transition active:scale-95"
                  >
                    <ArrowRight className="h-5 w-5" aria-hidden />
                  </button>
                  <h1 className="text-2xl font-extrabold">
                    {shopSection === "tools"
                      ? "أدوات صناعة المحتوى"
                      : shopSection === "support"
                        ? "دعم سريع"
                        : (CATEGORY_SHOP[game.category] ?? []).find((sec) => sec.id === shopSection)?.title}
                  </h1>
                </div>
                <section className="flex items-center justify-between rounded-2xl bg-[var(--surface)] p-4" aria-label="رصيدك">
                  <span className="font-extrabold">رصيدك في البنك</span>
                  <span className="flex items-center gap-1.5 text-xl font-extrabold text-[var(--gold)]">
                    <Wallet className="h-5 w-5" aria-hidden />
                    <span dir="ltr">{fmt(game.money)}</span> ريال
                  </span>
                </section>

                {shopSection === "tools" &&
                  UPGRADES.map((up) => (
                    <ShopRow
                      key={up.id}
                      icon={UPGRADE_ICONS[up.id] ?? Camera}
                      name={up.name}
                      desc={`${up.desc} · جودة +${up.quality}`}
                      price={up.price}
                      owned={game.upgrades.includes(up.id)}
                      onBuy={() => buyUpgrade(up.id)}
                    />
                  ))}

                {shopSection === "games" ? (
                  <div className="flex flex-col gap-3">
                    <p className="rounded-2xl bg-[var(--surface)] px-4 py-3 text-sm font-bold leading-6 text-[var(--dim)]">
                      بلام نوير صارت تنلعب من جد بمحاكاة بديلة مؤقتًا: اختر ولد أو بنت، حرب مسدسات بالشارع ثم اهرب بالسيارة من الشرطة. ملف gunfight نفسه ما وصل بعد ومجلد الأغلفة ما انفتح في درايف، شاركهم بصلاحية «أي شخص عنده الرابط» وبنركب ملفك وأغلفتك الحقيقية مكان البديل.
                    </p>
                    {/* Every game gets its own rectangular slot: cover + name */}
                    {ownedGames(game).map(({ game: slot, via }) => {
                      const CoverIcon = GAME_COVER_ICONS[slot.kind];
                      const iconImg = GAME_ICON_IMAGES[slot.shopId ?? slot.id];
                      const owned = via !== "trial";
                      return (
                        <article key={slot.id} className="overflow-hidden rounded-3xl bg-[var(--surface)]">
                          <div
                            className="relative flex h-40 items-center justify-center"
                            style={{ background: `linear-gradient(135deg, ${slot.cover[0]}, ${slot.cover[1]})` }}
                          >
                            {iconImg ? (
                              <img src={iconImg} alt={`غلاف ${slot.name}`} className="absolute inset-0 h-full w-full object-cover" />
                            ) : (
                              <CoverIcon className="h-14 w-14 text-white drop-shadow-lg" aria-hidden />
                            )}
                            <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-extrabold text-white">
                              {owned && <Check className="h-3.5 w-3.5" aria-hidden />}
                              {via === "starter" ? "لعبتك الأولى" : via === "bundle" ? "من الحزمة" : via === "trial" ? "للتجربة" : "عندك"}
                            </span>
                            {slot.miniGame && (
                              <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-extrabold text-white">
                                <Gamepad2 className="h-3.5 w-3.5" aria-hidden />
                                تنلعب من جد
                              </span>
                            )}
                          </div>
                          <div className="p-4">
                            <div className="flex items-baseline justify-between gap-2">
                              <h3 className="text-xl font-extrabold leading-7">{slot.name}</h3>
                              <span dir="ltr" className="shrink-0 text-[11px] font-extrabold tracking-widest text-[var(--dim)]">
                                {slot.en}
                              </span>
                            </div>
                            <p className="mt-0.5 text-sm leading-5 text-[var(--dim)]">{slot.desc}</p>
                            <div className="mt-3 flex gap-2">
                              {owned ? (
                                <span className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] font-extrabold text-[var(--green)]">
                                  <Check className="h-5 w-5" aria-hidden />
                                  في مكتبتك
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => slot.shopId && buyUpgrade(slot.shopId)}
                                  aria-label={`اشتر ${slot.name} بـ ${slot.price} ريال`}
                                  className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-white text-lg font-extrabold text-black transition active:scale-[0.97]"
                                >
                                  <Wallet className="h-5 w-5" aria-hidden />
                                  <span dir="ltr">{fmt(slot.price ?? 0)}</span> ريال
                                </button>
                              )}
                              {slot.miniGame && (
                                <button
                                  type="button"
                                  aria-label={`العب ${slot.name}`}
                                  onClick={() => setPalmNoir({ mode: "free", game: slot })}
                                  className={`flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full text-lg font-extrabold transition active:scale-[0.97] ${
                                    owned ? "bg-white text-black" : "bg-[var(--surface-2)] text-[var(--text)]"
                                  }`}
                                >
                                  <Gamepad2 className="h-5 w-5" aria-hidden />
                                  العبها
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                    {/* The bundle: all eight covers side by side */}
                    {(() => {
                      const bundle = (CATEGORY_SHOP[game.category] ?? [])
                        .flatMap((sec) => sec.items)
                        .find((item) => item.id === "game-bundle");
                      if (!bundle) return null;
                      const owned = game.upgrades.includes(bundle.id);
                      return (
                        <article className="overflow-hidden rounded-3xl bg-[var(--surface)]">
                          <div className="relative h-40">
                            <span className="absolute inset-0 grid grid-cols-4 grid-rows-2" aria-hidden>
                              {GAME_BUNDLE_IMAGES.map((src) => (
                                <img key={src} src={src} alt="" className="h-full w-full object-cover" />
                              ))}
                            </span>
                            {owned && (
                              <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-extrabold text-white">
                                <Check className="h-3.5 w-3.5" aria-hidden />
                                عندك
                              </span>
                            )}
                          </div>
                          <div className="p-4">
                            <h3 className="text-xl font-extrabold leading-7">{bundle.name}</h3>
                            <p className="mt-0.5 text-sm leading-5 text-[var(--dim)]">{bundle.desc}</p>
                            {owned ? (
                              <span className="mt-3 flex h-12 items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] font-extrabold text-[var(--green)]">
                                <Check className="h-5 w-5" aria-hidden />
                                في مكتبتك
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => buyUpgrade(bundle.id)}
                                aria-label={`اشتر ${bundle.name} بـ ${bundle.price} ريال`}
                                className="mt-3 flex h-12 w-full items-center justify-center gap-1.5 rounded-full bg-white text-lg font-extrabold text-black transition active:scale-[0.97]"
                              >
                                <Wallet className="h-5 w-5" aria-hidden />
                                <span dir="ltr">{fmt(bundle.price)}</span> ريال
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })()}
                  </div>
                ) : (
                  (CATEGORY_SHOP[game.category] ?? [])
                    .filter((sec) => sec.id === shopSection)
                    .flatMap((sec) => sec.items)
                    .map((item) => (
                      <ShopRow
                        key={item.id}
                        icon={ITEM_ICONS[item.id] ?? Store}
                        name={item.name}
                        desc={
                          item.boost
                            ? `${item.desc} · مقطعك الجاي أقوى`
                            : `${item.desc} · جودة +${item.quality}`
                        }
                        price={item.price}
                        owned={!item.boost && game.upgrades.includes(item.id)}
                        onBuy={() => buyUpgrade(item.id)}
                      />
                    ))
                )}

                {shopSection === "support" && (
                  <>
                    <ShopRow icon={Coffee} name="مشروب طاقة" desc="يرجع لك ٥٠ طاقة على طول" price={30} owned={false} onBuy={buyEnergyDrink} />
                    <ShopRow icon={Megaphone} name="إعلان ممول" desc={`يجيب لك حوالي ${fmt(adGain)} مشترك جديد`} price={400} owned={false} onBuy={buyAd} />
                  </>
                )}
              </>
            )}
          </div>
        )}

        {tab === "bank" && (
          <div className="flex flex-col gap-3 px-4 pt-2">
            <h1 className="text-2xl font-extrabold">البنك</h1>

            {/* Current balance on top */}
            <section
              aria-label="رصيدك الحالي"
              className="relative overflow-hidden rounded-3xl p-5"
              style={{ background: "linear-gradient(130deg, #2b2103 0%, #171106 55%, #0f0f0f 130%)" }}
            >
              <Landmark className="absolute -left-4 -top-4 h-28 w-28 text-[var(--gold)] opacity-10" aria-hidden />
              <p className="text-sm font-bold text-[var(--dim)]">رصيدك الحالي</p>
              <p className="mt-1 text-4xl font-extrabold text-[var(--gold)]">
                <span dir="ltr">{fmt(game.money)}</span> <span className="text-xl">ريال</span>
              </p>
              <p className="mt-2 text-sm text-[var(--dim)]">
                كل أرباحك من بداية القناة: <span dir="ltr" className="font-bold text-[var(--text)]">{fmt(game.totalEarned)}</span> ريال
              </p>
            </section>

            {/* Earnings breakdown */}
            <h2 className="mt-1 font-extrabold">تفاصيل أرباحك</h2>
            <div className="grid grid-cols-2 gap-2">
              <BankStat icon={Clapperboard} label="أرباح المقاطع" value={game.videoEarnings} sub={`${fmt(game.videos.length)} مقطع منشور`} />
              <BankStat icon={Radio} label="أرباح البثوث" value={game.liveEarnings} sub={`${fmt(game.livesDone)} بث مباشر`} />
              <BankStat icon={Trophy} label="مكافآت ورعايات" value={game.otherEarnings} sub="إنجازات وعروض شركات" />
              <BankStat icon={Store} label="المصروفات" value={game.spent} sub="مشتريات من المتجر" negative />
            </div>

            <h2 className="mt-2 font-extrabold">آخر الحركات</h2>
            {game.transactions.length === 0 ? (
              <div className="rounded-2xl bg-[var(--surface)] px-5 py-8 text-center">
                <Landmark className="mx-auto h-10 w-10 text-[var(--dim)]" aria-hidden />
                <p className="mt-2 font-bold">ما فيه حركات بعد</p>
                <p className="mt-1 text-sm text-[var(--dim)]">صوّر مقطع أو افتح بث وبتظهر أرباحك هنا</p>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border)] rounded-2xl bg-[var(--surface)] px-4">
                {game.transactions.map((tx) => (
                  <li key={tx.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)]">
                      {tx.kind === "video" ? (
                        <Clapperboard className="h-5 w-5 text-[var(--dim)]" aria-hidden />
                      ) : tx.kind === "live" ? (
                        <Radio className="h-5 w-5 text-[var(--dim)]" aria-hidden />
                      ) : tx.kind === "spend" ? (
                        <Store className="h-5 w-5 text-[var(--dim)]" aria-hidden />
                      ) : (
                        <Trophy className="h-5 w-5 text-[var(--dim)]" aria-hidden />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold leading-6">{tx.label}</p>
                      <p className="text-xs text-[var(--dim)]">
                        {tx.kind === "video" ? "أرباح مقاطع" : tx.kind === "live" ? "أرباح بثوث" : tx.kind === "spend" ? "مصروفات" : "مكافآت ورعايات"}
                        {" · "}اليوم {tx.day}
                      </p>
                    </div>
                    <span className={`shrink-0 font-extrabold ${tx.amount >= 0 ? "text-[var(--green)]" : "text-[#ff6b6b]"}`} dir="ltr">
                      {tx.amount >= 0 ? "+" : "−"}{fmt(Math.abs(tx.amount))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </main>

      {/* Bottom bar: قناتي / المتجر / البنك */}
      <nav aria-label="أقسام اللعبة" className="pb-safe shrink-0 border-t border-[var(--border)] bg-[var(--bg)]">
        <div className="grid grid-cols-4">
          {tabs.map((t, i) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <Fragment key={t.id}>
              {i === 1 && (
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  aria-label="إنشاء: صوّر مقطع أو افتح بث"
                  className="flex flex-col items-center justify-center gap-0.5 py-2 text-xs font-extrabold text-white"
                >
                  <span className="flex h-7 w-11 items-center justify-center rounded-full bg-white text-black transition active:scale-95">
                    <Plus className="h-5 w-5" aria-hidden />
                  </span>
                  إنشاء
                </button>
              )}
              <button
                key={t.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => setTab(t.id)}
                className={`flex flex-col items-center gap-0.5 py-2 text-xs ${active ? "font-extrabold text-white" : "font-bold text-[var(--dim)]"}`}
              >
                {t.id === "channel" ? (
                  <span className={active ? "rounded-full ring-2 ring-white" : ""}>
                    <ChannelLogo logo={game.logo} logoColor={game.logoColor} name={game.channelName} size="h-6 w-6" iconSize="h-3.5 w-3.5" />
                  </span>
                ) : (
                  <Icon className="h-6 w-6" aria-hidden />
                )}
                {t.label}
              </button>
              </Fragment>
            );
          })}
        </div>
      </nav>

      {toast && (
        <div role="status" className="anim-pop fixed bottom-24 left-1/2 z-40 w-max max-w-[90vw] -translate-x-1/2 rounded-full bg-white px-4 py-2.5 text-center text-sm font-extrabold text-black shadow-xl">
          {toast}
        </div>
      )}

      {palmNoir && palmNoir.game.kind === "palmnoir" && (
        <GunfightGame
          coverSrc={GAME_ICON_IMAGES[palmNoir.game.shopId ?? palmNoir.game.id] ?? gameBlamNoir}
          mode={palmNoir.mode}
          onExit={() => {
            const wasRecording = palmNoir.mode === "record";
            setPalmNoir(null);
            if (wasRecording) showToast("ألغيت تصوير المقطع، طاقتك ما نقصت");
          }}
          onFinish={(r) => {
            if (palmNoir.mode === "record") {
              finishGunfight(palmNoir.game, r);
            } else {
              setPalmNoir(null);
              showToast(
                r.win
                  ? `هربت من الشرطة في ${palmNoir.game.name}: ${r.kills} أعداء و${fmt(r.score)} نقطة`
                  : `خلصت ${palmNoir.game.name}: ${r.kills} أعداء و${fmt(r.score)} نقطة`,
              );
            }
          }}
        />
      )}

      {palmNoir && palmNoir.game.kind !== "palmnoir" && (
        <PalmNoirGame
          coverSrc={GAME_ICON_IMAGES[palmNoir.game.shopId ?? palmNoir.game.id] ?? gameBlamNoir}
          gameName={palmNoir.game.name}
          enName={palmNoir.game.en}
          mode={palmNoir.mode}
          onExit={() => {
            const wasRecording = palmNoir.mode === "record";
            setPalmNoir(null);
            if (wasRecording) showToast("ألغيت تصوير المقطع، طاقتك ما نقصت");
          }}
          onFinish={(r) => {
            if (palmNoir.mode === "record") {
              finishPalmNoir(palmNoir.game, r);
            } else {
              setPalmNoir(null);
              showToast(
                r.win
                  ? `نجحت مهمة ${palmNoir.game.name}: ٥ طرود و${fmt(r.score)} نقطة`
                  : `خلصت ${palmNoir.game.name}: جمعت ${r.packages} من ٥ طرود و${fmt(r.score)} نقطة`,
              );
            }
          }}
        />
      )}

      {ideas && (
        <Sheet onClose={() => setIdeas(null)} title="اختر فكرة المقطع">
          <div className="flex flex-col gap-2.5">
            <div className="flex justify-center">
              <Character expr="thinking" size="h-28" />
            </div>
            {ideas.map((idea) => (
              <button
                key={idea.title}
                type="button"
                onClick={() => startFilming(idea)}
                className="rounded-2xl bg-[var(--surface-2)] p-4 text-right transition active:scale-[0.99]"
              >
                <span className="block text-lg font-extrabold leading-7">{idea.title}</span>
                <span className="mt-1.5 flex items-center gap-1 text-sm font-bold text-[var(--dim)]">
                  حماس الجمهور:
                  <span className="flex" aria-label={`${idea.hype} من ٣`}>
                    {[1, 2, 3].map((n) => (
                      <Flame
                        key={n}
                        className={`h-4 w-4 ${n <= idea.hype ? "fill-[var(--gold)] text-[var(--gold)]" : "text-[var(--border)]"}`}
                        aria-hidden
                      />
                    ))}
                  </span>
                  {idea.hype === 3 ? "نار" : idea.hype === 2 ? "حلو" : "هادي"}
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => setIdeas(rollIdeas(game.category))}
              className="flex items-center justify-center gap-1.5 py-2 font-bold text-[var(--dim)]"
            >
              <Shuffle className="h-4 w-4" aria-hidden />
              أفكار ثانية
            </button>
          </div>
        </Sheet>
      )}

      {gamePicker && (
        <Sheet onClose={() => setGamePicker(false)} title="اختر لعبة تصورها">
          <div className="flex flex-col gap-4">
            <p className="-mt-1 font-bold leading-6 text-[var(--dim)]">
              ذي كل الألعاب، اختر أي وحدة وصوّر عنها مقطع عشان تجربها
            </p>
            <div className="flex flex-col gap-3">
              {ownedGames(game).map(({ game: owned, via }) => {
                const CoverIcon = GAME_COVER_ICONS[owned.kind];
                const iconImg = GAME_ICON_IMAGES[owned.shopId ?? owned.id];
                return (
                  <button
                    key={owned.id}
                    type="button"
                    onClick={() => startFilmingGame(owned)}
                    aria-label={`صوّر مقطع ${owned.name}`}
                    className="overflow-hidden rounded-3xl bg-[var(--surface-2)] text-right transition active:scale-[0.98]"
                  >
                    <span
                      className="relative flex h-36 items-center justify-center"
                      style={{ background: `linear-gradient(135deg, ${owned.cover[0]}, ${owned.cover[1]})` }}
                    >
                      {iconImg ? (
                        <img src={iconImg} alt={`صورة ${owned.name}`} className="absolute inset-0 h-full w-full object-cover" />
                      ) : (
                        <CoverIcon className="h-14 w-14 text-white drop-shadow-lg" aria-hidden />
                      )}
                      <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-extrabold text-white">
                        <span className="anim-rec h-1.5 w-1.5 rounded-full bg-[#ff0033]" aria-hidden />
                        {owned.miniGame ? "العب وصوّر" : "صوّر مقطع"}
                      </span>
                      <span className="absolute right-2 top-2 rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-extrabold text-white">
                        {via === "starter" ? "لعبتك الأولى" : via === "bundle" ? "من الحزمة" : via === "trial" ? "للتجربة" : "عندك"}
                      </span>
                    </span>
                    <span className="block p-4">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="text-xl font-extrabold leading-7">{owned.name}</span>
                        <span dir="ltr" className="shrink-0 text-[11px] font-extrabold tracking-widest text-[var(--dim)]">
                          {owned.en}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-sm leading-5 text-[var(--dim)]">{owned.desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Sheet>
      )}

      {pending && (
        <Sheet title="اكتب عنوان المقطع" hideClose>
          <div className="flex flex-col gap-4">
            {/* Preview of how the video will look on the channel */}
            <div className="overflow-hidden rounded-3xl bg-[var(--surface-2)]">
              <div
                className="relative flex h-36 items-center justify-center"
                style={{
                  background: pending.game
                    ? `linear-gradient(135deg, ${pending.game.cover[0]}, ${pending.game.cover[1]})`
                    : `linear-gradient(135deg, ${category?.color ?? "#ff2e3f"}, #14141c)`,
                }}
              >
                {pending.game && GAME_ICON_IMAGES[pending.game.shopId ?? pending.game.id] ? (
                  <img
                    src={GAME_ICON_IMAGES[pending.game.shopId ?? pending.game.id]}
                    alt={`صورة ${pending.game.name}`}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : pending.game ? (
                  (() => {
                    const CoverIcon = GAME_COVER_ICONS[pending.game.kind];
                    return <CoverIcon className="h-16 w-16 text-white drop-shadow-lg" aria-hidden />;
                  })()
                ) : (
                  <Clapperboard className="h-16 w-16 text-white drop-shadow-lg" aria-hidden />
                )}
                <span className="absolute bottom-2 left-2 rounded-md bg-black/70 px-1.5 py-0.5 text-xs font-extrabold text-white" dir="ltr">
                  0:20
                </span>
                {pending.game && (
                  <span className="absolute right-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-xs font-extrabold text-white">
                    {pending.game.name}
                  </span>
                )}
              </div>
              <div className="flex items-start gap-2.5 p-3.5">
                <ChannelLogo logo={game.logo} logoColor={game.logoColor} name={game.channelName} size="h-10 w-10" iconSize="h-5 w-5" />
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold leading-6">{titleDraft.trim() || "عنوان مقطعك بيطلع هنا"}</p>
                  <p className="mt-0.5 text-sm text-[var(--dim)]">
                    {game.channelName} · اليوم {game.day}
                  </p>
                </div>
              </div>
            </div>

            {pending.note && (
              <p className="flex items-start gap-2 rounded-2xl bg-[var(--surface-2)] px-4 py-3 font-bold leading-6">
                <Gamepad2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold)]" aria-hidden />
                {pending.note}
              </p>
            )}

            <div>
              <label htmlFor="video-title" className="mb-1.5 block font-extrabold">
                عنوان المقطع
              </label>
              <input
                id="video-title"
                type="text"
                value={titleDraft}
                maxLength={80}
                onChange={(e) => {
                  setTitleDraft(e.target.value);
                  if (e.target.value.trim()) setTitleError("");
                }}
                placeholder="اكتب عنوان يجذب جمهورك"
                aria-invalid={titleError ? true : undefined}
                aria-describedby={titleError ? "video-title-error" : undefined}
                className="h-14 w-full rounded-2xl bg-[var(--surface-2)] px-4 text-lg font-bold outline-none ring-[#ff0033] transition focus:ring-2"
              />
              <div className="mt-1.5 flex items-center justify-between gap-2">
                {titleError ? (
                  <p id="video-title-error" role="alert" className="text-sm font-bold text-[#ff6b6b]">
                    {titleError}
                  </p>
                ) : (
                  <span />
                )}
                <span className="shrink-0 text-xs font-bold text-[var(--dim)]" dir="ltr">
                  {titleDraft.length}/80
                </span>
              </div>
              {pending.suggestions.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = (suggestionIdx + 1) % pending.suggestions.length;
                    setSuggestionIdx(next);
                    setTitleDraft(pending.suggestions[next] ?? titleDraft);
                    setTitleError("");
                  }}
                  className="mt-1 flex items-center gap-1.5 py-1.5 font-bold text-[var(--dim)]"
                >
                  <Shuffle className="h-4 w-4" aria-hidden />
                  اقترح عنوان ثاني
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={publishVideo}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-white text-lg font-extrabold text-black transition active:scale-[0.98]"
            >
              <Upload className="h-5 w-5" aria-hidden />
              انشر المقطع
            </button>
            <button
              type="button"
              onClick={() => {
                setPending(null);
                showToast("حذفت المقطع قبل النشر، طاقتك ما نقصت");
              }}
              className="py-1 font-bold text-[var(--dim)]"
            >
              حذف المقطع وعدم نشره
            </button>
          </div>
        </Sheet>
      )}

      {filming && (
        <Sheet title={filming.mode === "publish" ? "مونتاج ونشر المقطع" : "جاري التصوير"} hideClose>
          <div className="flex flex-col items-center gap-3 pb-2 text-center">
            <Character expr="excited" filming size="h-40" />
            <p className="text-lg font-extrabold leading-7">{filming.title}</p>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--surface-2)]" role="progressbar" aria-label="تقدم التصوير والنشر" aria-valuenow={filming.progress} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-[#ff0033] transition-all duration-100" style={{ width: `${filming.progress}%` }} />
            </div>
            <p className="font-bold text-[var(--dim)]">
              {filming.mode === "publish"
                ? filming.progress < 60
                  ? "مونتاج..."
                  : "جاري النشر..."
                : "تصوير..."}
            </p>
          </div>
        </Sheet>
      )}

      {result && (
        <Sheet title={result.heading} onClose={() => setResult(null)}>
          <div className="flex flex-col items-center gap-4 pb-1 text-center">
            <Character expr={result.expr} size="h-36" />
            <p className="text-lg font-extrabold leading-7">{result.title}</p>
            <div className="grid w-full grid-cols-2 gap-2">
              {result.stats.map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.label} className="rounded-2xl bg-[var(--surface-2)] p-3.5">
                    <Icon className={`mx-auto h-5 w-5 ${s.gold ? "text-[var(--gold)]" : "text-[var(--dim)]"}`} aria-hidden />
                    <p className={`mt-1 text-2xl font-extrabold ${s.gold ? "text-[var(--gold)]" : ""}`}>
                      +<CountUp value={s.value} />
                    </p>
                    <p className="text-sm text-[var(--dim)]">{s.label}</p>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="h-14 w-full rounded-full bg-white text-lg font-extrabold text-black transition active:scale-[0.98]"
            >
              حلو، كمل
            </button>
          </div>
        </Sheet>
      )}


      {watching && (() => {
        const wGame = gameById(watching.gameId);
        const liked = likedVideos.includes(watching.id);
        return (
          <div className="fixed inset-0 z-[80] mx-auto flex w-full max-w-xl flex-col bg-[var(--bg)]" role="dialog" aria-modal="true" aria-label={`مشاهدة مقطع ${watching.title}`}>
            <header className="pt-safe shrink-0">
              <div className="flex items-center gap-2 px-3 pb-2 pt-3">
                <button
                  type="button"
                  onClick={() => setWatching(null)}
                  aria-label="رجوع من المقطع"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface)] transition active:scale-95"
                >
                  <ArrowRight className="h-5 w-5" aria-hidden />
                </button>
                <p className="min-w-0 flex-1 truncate font-extrabold">{watching.title}</p>
                {watching.verdict.includes("فيروسي") && (
                  <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-[#ff0033] px-2.5 py-1 text-xs font-extrabold text-white">
                    <Flame className="h-3.5 w-3.5 fill-white" aria-hidden />
                    ترند
                  </span>
                )}
              </div>
            </header>
            <div className="aspect-video shrink-0 bg-black">
              <GenericPlayer
                key={watching.id}
                title={watching.title}
                color={wGame?.cover[0] ?? category?.color ?? "#ff2e3f"}
                channelName={game.channelName}
              />
            </div>
            <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-safe pt-3">
              <h2 className="text-lg font-extrabold leading-7">{watching.title}</h2>
              <p className="mt-1 text-sm text-[var(--dim)]">
                <span dir="ltr">{fmt(watching.views)}</span> مشاهدة · اليوم {watching.day} · {watching.verdict}
              </p>
              <div className="mt-3 flex items-center gap-2.5">
                <ChannelLogo logo={game.logo} logoColor={game.logoColor} name={game.channelName} size="h-10 w-10" iconSize="h-5 w-5" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold leading-5">{game.channelName}</p>
                  <p className="text-xs text-[var(--dim)]"><span dir="ltr">{fmt(game.subs)}</span> مشترك</p>
                </div>
                <button
                  type="button"
                  aria-pressed={liked}
                  aria-label={liked ? "ألغيت إعجابك بالمقطع" : "أعجبني المقطع"}
                  onClick={() => {
                    const delta = liked ? -1 : 1;
                    setLikedVideos(liked ? likedVideos.filter((id) => id !== watching.id) : [...likedVideos, watching.id]);
                    setWatching({ ...watching, likes: watching.likes + delta });
                    setGame({
                      ...game,
                      videos: game.videos.map((v) => (v.id === watching.id ? { ...v, likes: v.likes + delta } : v)),
                    });
                  }}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 font-extrabold transition active:scale-95 ${liked ? "bg-white text-black" : "bg-[var(--surface)]"}`}
                >
                  <ThumbsUp className={`h-5 w-5 ${liked ? "fill-black" : ""}`} aria-hidden />
                  <span dir="ltr">{fmt(watching.likes)}</span>
                </button>
              </div>
              {game.comments.length > 0 && (
                <section className="mt-5" aria-label="تعليقات المقطع">
                  <h3 className="font-extrabold">التعليقات</h3>
                  <div className="mt-3 flex flex-col gap-3">
                    {game.comments.slice(0, 6).map((c) => (
                      <article key={c.id} className="flex gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-extrabold text-white" style={{ background: avatarColor(c.user) }} aria-hidden>
                          {c.user.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm"><span className="font-bold" dir="ltr">@{c.user}</span></p>
                          <p className="leading-6">{c.text}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
              {game.videos.length > 1 && (
                <section className="mt-6 pb-4" aria-label="مقاطع ثانية من قناتك">
                  <h3 className="font-extrabold">مقاطع ثانية من قناتك</h3>
                  <div className="mt-3 flex flex-col gap-2">
                    {game.videos.filter((v) => v.id !== watching.id).slice(0, 6).map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setWatching(v)}
                        aria-label={`شاهد مقطع ${v.title}`}
                        className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] p-3 text-right transition active:scale-[0.99]"
                      >
                        <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-2)]">
                          <Play className="h-5 w-5 fill-white text-white" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-bold leading-6">{v.title}</span>
                          <span className="block text-xs text-[var(--dim)]"><span dir="ltr">{fmt(v.views)}</span> مشاهدة · اليوم {v.day}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </main>
          </div>
        );
      })()}

      {settingsOpen && (
        <SettingsSheet
          game={game}
          onClose={() => setSettingsOpen(false)}
          onSave={(patch) => {
            setGame({ ...game, ...patch });
            showToast("انحفظت إعدادات قناتك");
          }}
          onReset={() => setConfirmReset(true)}
        />
      )}

      {createOpen && (
        <Sheet title="وش بتسوي اليوم؟" onClose={() => setCreateOpen(false)}>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 rounded-2xl bg-[var(--surface-2)] p-3.5">
              <Zap className="h-4 w-4 shrink-0 fill-[var(--green)] text-[var(--green)]" aria-hidden />
              <span className="text-sm font-bold">طاقتك</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" aria-label="الطاقة" aria-valuenow={game.energy} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-[var(--green)] transition-all duration-500" style={{ width: `${game.energy}%` }} />
              </div>
              <span className="text-sm font-bold" dir="ltr">{game.energy}/100</span>
            </div>
            {nextMilestone && (
              <p className="flex items-center justify-between rounded-2xl bg-[var(--surface-2)] p-3.5 text-sm">
                <span className="font-bold">الهدف الجاي: {nextMilestone.label}</span>
                <span className="text-[var(--dim)]" dir="ltr">{fmt(game.subs)} / {fmt(nextMilestone.subs)}</span>
              </p>
            )}
            <button
              type="button"
              onClick={() => { setCreateOpen(false); openFilming(); }}
              className="flex h-14 items-center justify-center gap-2 rounded-full bg-white text-lg font-extrabold text-black transition active:scale-[0.98]"
            >
              <Clapperboard className="h-6 w-6" aria-hidden />
              صوّر مقطع
              <span className="flex items-center gap-0.5 rounded-full bg-black/10 px-2 py-0.5 text-xs font-bold">
                <Zap className="h-3 w-3 fill-black" aria-hidden />
                <span dir="ltr">25</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => { setCreateOpen(false); doLive(); }}
              className="flex h-14 items-center justify-center gap-2 rounded-full bg-[var(--surface-2)] text-lg font-extrabold transition active:scale-[0.98]"
            >
              <span className="anim-rec h-2.5 w-2.5 rounded-full bg-[#ff0033]" aria-hidden />
              بث مباشر
              <span className="text-xs font-bold text-[var(--dim)]" dir="ltr">40</span>
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { setCreateOpen(false); doReply(); }}
                className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] font-extrabold transition active:scale-[0.98]"
              >
                <MessageCircle className="h-5 w-5 text-[#ff0033]" aria-hidden />
                رد على الجمهور
              </button>
              <button
                type="button"
                onClick={() => { setCreateOpen(false); doSleep(); }}
                className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] font-extrabold transition active:scale-[0.98]"
              >
                <Zap className="h-5 w-5 fill-[var(--green)] text-[var(--green)]" aria-hidden />
                نام وارتاح
              </button>
            </div>
          </div>
        </Sheet>
      )}

      {editImagesOpen && (
        <EditImagesSheet
          game={game}
          tagline={category?.tagline ?? ""}
          onClose={() => setEditImagesOpen(false)}
          onSave={(patch) => {
            setGame({ ...game, ...patch });
            showToast("انحفظت صور قناتك");
          }}
        />
      )}

      {commentsOpen && (
        <Sheet title="تعليقات جمهورك" onClose={() => setCommentsOpen(false)}>
          {game.comments.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <MessageCircle className="h-12 w-12 text-[var(--dim)]" aria-hidden />
              <p className="font-extrabold">ما فيه تعليقات بعد</p>
              <p className="text-sm text-[var(--dim)]">انشر مقطع وبيبدأ جمهورك يعلق</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {game.comments.map((c) => (
                <article key={c.id} className="flex gap-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-extrabold text-white"
                    style={{ background: avatarColor(c.user) }}
                    aria-hidden
                  >
                    {c.user.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-baseline gap-2 text-sm">
                      <span className="font-bold" dir="ltr">@{c.user}</span>
                      <span className="text-xs text-[var(--dim)]">اليوم {c.day}</span>
                    </p>
                    <p className="mt-0.5 leading-6">{c.text}</p>
                    <button
                      type="button"
                      onClick={() => likeComment(c.id)}
                      aria-label={c.liked ? `إلغاء الإعجاب بتعليق ${c.user}` : `الإعجاب بتعليق ${c.user}`}
                      aria-pressed={c.liked}
                      className="mt-0.5 flex items-center gap-1.5 py-1 text-sm font-bold text-[var(--dim)]"
                    >
                      <Heart className={`h-4 w-4 ${c.liked ? "fill-[#ff0033] text-[#ff0033]" : ""}`} aria-hidden />
                      <span dir="ltr">{fmt(c.likes)}</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Sheet>
      )}

      {notice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-5" role="dialog" aria-modal="true" aria-label={notice.title}>
          <div className="anim-pop w-full max-w-sm rounded-3xl bg-[var(--surface)] p-6 text-center">
            <div className="flex justify-center">
              <Character expr={notice.expr ?? "happy"} size="h-32" />
            </div>
            {notice.trophy && (
              <span className="mx-auto mt-1 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--gold)]">
                <Trophy className="h-6 w-6 text-black" aria-hidden />
              </span>
            )}
            <h2 className="mt-3 text-2xl font-extrabold">{notice.title}</h2>
            {notice.lines.map((line) => (
              <p key={line} className="mt-2 leading-7 text-[var(--dim)]">{line}</p>
            ))}
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="mt-5 w-full rounded-full bg-white py-3.5 text-lg font-extrabold text-black transition active:scale-[0.98]"
            >
              يلا نكمل
            </button>
          </div>
        </div>
      )}

      {confirmReset && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-5" role="dialog" aria-modal="true" aria-label="تأكيد البدء من جديد">
          <div className="anim-pop w-full max-w-sm rounded-3xl bg-[var(--surface)] p-6 text-center">
            <h2 className="text-xl font-extrabold">تبدأ قناة جديدة؟</h2>
            <p className="mt-2 leading-7 text-[var(--dim)]">
              قناة «{game.channelName}» وكل مشتركينها ومقاطعها وفلوسها بينحذفون، وتبدأ من الصفر.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 rounded-full bg-[var(--surface-2)] py-3.5 font-extrabold"
              >
                لا، خليها
              </button>
              <button
                type="button"
                onClick={() => void doReset()}
                className="flex-1 rounded-full bg-[#ff0033] py-3.5 font-extrabold text-white"
              >
                اي، ابدأ جديد
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


/** Playback for videos filmed without a playable game: animated scenes. */
function GenericPlayer({ title, color, channelName }: { title: string; color: string; channelName: string }) {
  const TOTAL = 20;
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const scenes = [
    { expr: "excited" as Expression, text: title },
    { expr: "happy" as Expression, text: "يلا نبدأ المقطع" },
    { expr: "surprised" as Expression, text: "وش بيصير الحين؟" },
    { expr: "wink" as Expression, text: "لا تنسى اللايك والاشتراك" },
  ];
  const scene = scenes[Math.min(scenes.length - 1, Math.floor(elapsed / (TOTAL / scenes.length)))] ?? scenes[0];
  const ended = elapsed >= TOTAL;
  useEffect(() => {
    if (paused || ended) return;
    const id = window.setInterval(() => setElapsed((e) => Math.min(TOTAL, e + 0.25)), 250);
    return () => window.clearInterval(id);
  }, [paused, ended]);
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden" style={{ background: `linear-gradient(135deg, ${color}, #14141c 130%)` }}>
      <div className="relative flex min-h-0 flex-1 items-center justify-center gap-4 px-6">
        <Character expr={scene?.expr ?? "happy"} filming={!paused && !ended} size="h-36" />
        <p key={scene?.text} className="anim-pop max-w-[55%] text-xl font-black leading-8 text-white drop-shadow-lg">
          {scene?.text}
        </p>
        <span className="absolute bottom-2 left-3 rounded-xl border-2 border-white/60 bg-black/50 px-2 py-0.5 text-[11px] font-extrabold text-white">
          {channelName}
        </span>
        {ended && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55">
            <p className="text-2xl font-black text-white">انتهى المقطع</p>
            <button
              type="button"
              onClick={() => { setElapsed(0); setPaused(false); }}
              className="mt-3 flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-extrabold text-black transition active:scale-95"
            >
              <RotateCcw className="h-5 w-5" aria-hidden />
              شاهده مرة ثانية
            </button>
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-3 bg-black/70 px-4 py-2.5">
        <button
          type="button"
          onClick={() => (ended ? (setElapsed(0), setPaused(false)) : setPaused((v) => !v))}
          aria-label={ended ? "شاهد المقطع مرة ثانية" : paused ? "شغّل المقطع" : "أوقف المقطع"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-black transition active:scale-95"
        >
          {ended ? <RotateCcw className="h-5 w-5" aria-hidden /> : paused ? <Play className="h-5 w-5 fill-black" aria-hidden /> : <Pause className="h-5 w-5 fill-black" aria-hidden />}
        </button>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-label="تقدم المقطع" aria-valuenow={Math.floor(elapsed)} aria-valuemin={0} aria-valuemax={TOTAL}>
          <div className="h-full rounded-full bg-[#ff0033] transition-all duration-200" style={{ width: `${(elapsed / TOTAL) * 100}%` }} />
        </div>
        <span className="shrink-0 text-sm font-extrabold text-white" dir="ltr">
          0:{String(Math.floor(elapsed)).padStart(2, "0")} / 0:20
        </span>
      </div>
    </div>
  );
}

function BankStat({
  icon: Icon,
  label,
  value,
  sub,
  negative = false,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  sub: string;
  negative?: boolean;
}) {
  return (
    <section className="rounded-2xl bg-[var(--surface)] p-4" aria-label={label}>
      <Icon className={`h-6 w-6 ${negative ? "text-[#ff6b6b]" : "text-[var(--gold)]"}`} aria-hidden />
      <p className="mt-2 text-sm font-bold text-[var(--dim)]">{label}</p>
      <p className={`text-2xl font-extrabold ${negative ? "text-[#ff6b6b]" : ""}`}>
        <span dir="ltr">{fmt(value)}</span> <span className="text-sm">ريال</span>
      </p>
      <p className="mt-0.5 text-xs text-[var(--dim)]">{sub}</p>
    </section>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  gold = false,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  sub: string;
  gold?: boolean;
}) {
  return (
    <section className="rounded-2xl bg-[var(--surface)] p-4" aria-label={label}>
      <Icon className={`h-6 w-6 ${gold ? "text-[var(--gold)]" : "text-[#ff0033]"}`} aria-hidden />
      <p className="mt-2 text-sm font-bold text-[var(--dim)]">{label}</p>
      <p className={`text-2xl font-extrabold ${gold ? "text-[var(--gold)]" : ""}`} dir="ltr">
        {fmt(value)}
      </p>
      <p className="mt-0.5 text-xs text-[var(--dim)]">{sub}</p>
    </section>
  );
}

function StatRow({
  icon: Icon,
  label,
  value,
  gold = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  gold?: boolean;
}) {
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)]">
        <Icon className="h-5 w-5 text-[var(--dim)]" aria-hidden />
      </span>
      <span className="flex-1 font-bold">{label}</span>
      <span className={`shrink-0 font-extrabold ${gold ? "text-[var(--gold)]" : ""}`}>{value}</span>
    </li>
  );
}

function ShopRow({
  icon: Icon,
  name,
  desc,
  price,
  owned,
  onBuy,
}: {
  icon: LucideIcon;
  name: string;
  desc: string;
  price: number;
  owned: boolean;
  onBuy: () => void;
}) {
  return (
    <article className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] p-3.5">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)]">
        <Icon className="h-6 w-6 text-[var(--gold)]" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-extrabold leading-6">{name}</h3>
        <p className="text-sm leading-5 text-[var(--dim)]">{desc}</p>
      </div>
      {owned ? (
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface-2)] px-3.5 py-2.5 text-sm font-extrabold text-[var(--green)]">
          <Check className="h-4 w-4" aria-hidden />
          عندك
        </span>
      ) : (
        <button
          type="button"
          onClick={onBuy}
          aria-label={`اشتر ${name} بـ ${price} ريال`}
          className="shrink-0 rounded-full bg-white px-4 py-2.5 font-extrabold text-black transition active:scale-[0.97]"
        >
          <span dir="ltr">{fmt(price)}</span> ريال
        </button>
      )}
    </article>
  );
}

function EmptyState({
  icon: Icon,
  title,
  body,
  actionLabel,
  onAction,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--surface)] px-6 py-10 text-center">
      <Icon className="h-12 w-12 text-[var(--dim)]" aria-hidden />
      <h2 className="text-lg font-extrabold">{title}</h2>
      <p className="text-[var(--dim)]">{body}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 rounded-full bg-white px-6 py-3 font-extrabold text-black"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

function Sheet({
  title,
  children,
  onClose,
  hideClose = false,
}: {
  title: string;
  children: React.ReactNode;
  onClose?: () => void;
  hideClose?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70" role="dialog" aria-modal="true" aria-label={title}>
      <div className="anim-sheet max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] bg-[var(--surface)] px-5 pb-safe pt-3">
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[var(--border)]" aria-hidden />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-extrabold">{title}</h2>
          {!hideClose && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-2)]"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          )}
        </div>
        <div className="pb-4">{children}</div>
      </div>
    </div>
  );
}

function avatarColor(user: string): string {
  const colors = ["#7c4dff", "#00b8d9", "#ff8a00", "#2e9e6b", "#ff2e3f", "#c2188b", "#3d5af1"];
  let hash = 0;
  for (let i = 0; i < user.length; i += 1) hash = (hash * 31 + user.charCodeAt(i)) >>> 0;
  return colors[hash % colors.length] ?? "#7c4dff";
}

/* ---------- Settings (corner gear) ---------- */

function SettingsSheet({
  game,
  onClose,
  onSave,
  onReset,
}: {
  game: GameState;
  onClose: () => void;
  onSave: (patch: Partial<GameState>) => void;
  onReset: () => void;
}) {
  const [name, setName] = useState(game.channelName);
  const [logo, setLogo] = useState(game.logo);
  const [logoColor, setLogoColor] = useState(game.logoColor);
  const [banner, setBanner] = useState(game.banner);
  const [muted, setMuted] = useState(game.muted);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const bannerFileRef = useRef<HTMLInputElement>(null);

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    readLogoFile(file, (dataUrl) => setLogo(dataUrl), () => setError("ما قدرنا نقرأ الصورة، جرب صورة ثانية"));
  }

  function save() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("اسم القناة ما يصير فاضي");
      return;
    }
    onSave({ channelName: trimmed, logo, logoColor, banner, muted });
    onClose();
  }

  return (
    <Sheet title="الإعدادات" onClose={onClose}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <ChannelLogo logo={logo} logoColor={logoColor} name={name || game.channelName} size="h-16 w-16" iconSize="h-8 w-8" />
          <div className="min-w-0 flex-1">
            <label htmlFor="settings-name" className="text-sm font-bold text-[var(--dim)]">اسم القناة</label>
            <input
              id="settings-name"
              value={name}
              maxLength={24}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              className="mt-1 h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-bold outline-none focus:border-white"
            />
          </div>
        </div>
        {error && <p role="alert" className="-mt-3 text-sm font-bold text-[#ff6b6b]">{error}</p>}

        <div>
          <p className="font-extrabold" id="settings-logo-label">لوقو القناة</p>
          <LogoPicker
            logo={logo}
            logoColor={logoColor}
            name={name || game.channelName}
            onPick={(l, c) => {
              setLogo(l);
              setLogoColor(c);
            }}
            onUploadClick={() => fileRef.current?.click()}
          />
          <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="ارفع صورة لوقو" onChange={onFile} />
        </div>

        <div>
          <p className="font-extrabold">بانر القناة</p>
          <BannerPicker
            banner={banner}
            name={name || game.channelName}
            onPick={setBanner}
            onUploadClick={() => bannerFileRef.current?.click()}
          />
          <input
            ref={bannerFileRef}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label="ارفع صورة بانر"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              readBannerFile(file, setBanner, () => setError("ما قدرنا نقرأ صورة البانر، جرب صورة ثانية"));
            }}
          />
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={!muted}
          onClick={() => setMuted((m) => !m)}
          className="flex items-center gap-3 rounded-2xl bg-[var(--surface-2)] p-4 text-right"
        >
          {muted ? <VolumeX className="h-6 w-6 shrink-0" aria-hidden /> : <Volume2 className="h-6 w-6 shrink-0" aria-hidden />}
          <span className="flex-1">
            <span className="block font-extrabold">صوت اللعبة</span>
            <span className="block text-sm text-[var(--dim)]">{muted ? "مكتوم" : "شغال"}</span>
          </span>
          <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${muted ? "bg-[var(--border)]" : "bg-[var(--green)]"}`} aria-hidden>
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${muted ? "right-1" : "right-6"}`} />
          </span>
        </button>

        <button
          type="button"
          onClick={save}
          className="h-14 w-full rounded-full bg-white text-lg font-extrabold text-black transition active:scale-[0.98]"
        >
          حفظ الإعدادات
        </button>

        <button
          type="button"
          onClick={onReset}
          className="mx-auto flex items-center gap-1.5 py-1 text-sm font-bold text-[#ff6b6b]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          رست — ابدأ قناة جديدة من الصفر
        </button>
      </div>
    </Sheet>
  );
}

/* ---------- Edit channel images (banner + logo) ---------- */

function EditImagesSheet({
  game,
  tagline,
  onClose,
  onSave,
}: {
  game: GameState;
  tagline: string;
  onClose: () => void;
  onSave: (patch: Partial<GameState>) => void;
}) {
  const [logo, setLogo] = useState(game.logo);
  const [logoColor, setLogoColor] = useState(game.logoColor);
  const [banner, setBanner] = useState(game.banner);
  const [error, setError] = useState("");
  const logoFileRef = useRef<HTMLInputElement>(null);
  const bannerFileRef = useRef<HTMLInputElement>(null);

  function onLogoFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    readLogoFile(file, (dataUrl) => { setLogo(dataUrl); setError(""); }, () => setError("ما قدرنا نقرأ صورة اللوقو، جرب صورة ثانية"));
  }

  function onBannerFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    readBannerFile(file, (dataUrl) => { setBanner(dataUrl); setError(""); }, () => setError("ما قدرنا نقرأ صورة البانر، جرب صورة ثانية"));
  }

  return (
    <Sheet title="تعديل صور القناة" onClose={onClose}>
      <div className="flex flex-col gap-5">
        {/* Live preview, same as the channel page */}
        <div>
          <div className="overflow-hidden rounded-2xl">
            <ChannelBanner banner={banner} name={game.channelName} tagline={tagline} heightClass="h-28" />
          </div>
          <div className="relative z-10 -mt-8 px-4">
            <span className="inline-block rounded-full ring-4 ring-[var(--surface)]">
              <ChannelLogo logo={logo} logoColor={logoColor} name={game.channelName} size="h-16 w-16" iconSize="h-8 w-8" />
            </span>
          </div>
        </div>
        {error && <p role="alert" className="-mt-3 text-sm font-bold text-[#ff6b6b]">{error}</p>}

        <div>
          <p className="font-extrabold">بانر القناة</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">اختر بانر جاهز أو ارفع صورتك من جهازك</p>
          <BannerPicker
            banner={banner}
            name={game.channelName}
            onPick={setBanner}
            onUploadClick={() => bannerFileRef.current?.click()}
          />
          <input ref={bannerFileRef} type="file" accept="image/*" className="hidden" aria-label="ارفع صورة بانر" onChange={onBannerFile} />
        </div>

        <div>
          <p className="font-extrabold">لوقو القناة</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">اختر لوقو جاهز أو ارفع صورتك من جهازك</p>
          <LogoPicker
            logo={logo}
            logoColor={logoColor}
            name={game.channelName}
            onPick={(l, c) => {
              setLogo(l);
              setLogoColor(c);
            }}
            onUploadClick={() => logoFileRef.current?.click()}
          />
          <input ref={logoFileRef} type="file" accept="image/*" className="hidden" aria-label="ارفع صورة لوقو" onChange={onLogoFile} />
        </div>

        <button
          type="button"
          onClick={() => {
            onSave({ logo, logoColor, banner });
            onClose();
          }}
          className="h-14 w-full rounded-full bg-white text-lg font-extrabold text-black transition active:scale-[0.98]"
        >
          حفظ صور القناة
        </button>
      </div>
    </Sheet>
  );
}

function LogoPicker({
  logo,
  logoColor,
  name,
  onPick,
  onUploadClick,
}: {
  logo: string;
  logoColor: string;
  name: string;
  onPick: (logo: string, color: string) => void;
  onUploadClick: () => void;
}) {
  return (
    <div className="mt-2.5 flex flex-wrap gap-2.5" role="radiogroup" aria-label="اختر لوقو القناة">
      {LOGO_PRESETS.map((p) => {
        const active = logo === p.id;
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`لوقو ${p.label}`}
            onClick={() => onPick(p.id, p.color)}
            className={`rounded-full transition active:scale-95 ${active ? "ring-[3px] ring-white ring-offset-2 ring-offset-[var(--bg)]" : "opacity-80"}`}
          >
            <ChannelLogo logo={p.id} logoColor={p.color} name={name} size="h-14 w-14" iconSize="h-7 w-7" />
          </button>
        );
      })}
      <button
        type="button"
        role="radio"
        aria-checked={logo === "letter"}
        aria-label="لوقو أول حرف من اسم القناة"
        onClick={() => onPick("letter", logoColor === "#f5f5f7" ? "#ff2e3f" : logoColor)}
        className={`rounded-full transition active:scale-95 ${logo === "letter" ? "ring-[3px] ring-white ring-offset-2 ring-offset-[var(--bg)]" : "opacity-80"}`}
      >
        <ChannelLogo logo="letter" logoColor={logoColor} name={name} size="h-14 w-14" />
      </button>
      <button
        type="button"
        aria-label="ارفع لوقو من جهازك"
        onClick={onUploadClick}
        className={`flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-2)] transition active:scale-95 ${
          logo.startsWith("data:") ? "ring-[3px] ring-white ring-offset-2 ring-offset-[var(--bg)]" : ""
        }`}
      >
        {logo.startsWith("data:") ? (
          <img src={logo} alt="" className="h-14 w-14 rounded-full object-cover" />
        ) : (
          <Upload className="h-6 w-6" aria-hidden />
        )}
      </button>
    </div>
  );
}

/* ---------- Favorite YouTuber picker: pixel characters + particle burst ---------- */

interface Particle {
  id: number;
  tx: number;
  ty: number;
  rot: number;
  size: number;
  color: string;
  round: boolean;
}

function FavoritePicker({ onPick }: { onPick: (name: string) => void }) {
  const [selected, setSelected] = useState<PixelChar | null>(null);
  const [burst, setBurst] = useState<{ charId: string; key: number; particles: Particle[] } | null>(null);

  function pick(c: PixelChar) {
    const colors = [c.shirt, "#ffc531", "#ffffff", c.headset ?? c.cap ?? "#ff2e3f", "#2ee6a8"];
    const particles: Particle[] = Array.from({ length: 30 }, (_, i) => {
      const angle = (i / 30) * Math.PI * 2 + Math.random() * 0.5;
      const dist = 70 + Math.random() * 90;
      return {
        id: i,
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist - 30,
        rot: Math.round(Math.random() * 540 - 270),
        size: 5 + Math.round(Math.random() * 8),
        color: colors[i % colors.length] ?? "#ffc531",
        round: i % 3 === 0,
      };
    });
    setSelected(c);
    setBurst({ charId: c.id, key: Date.now(), particles });
  }

  return (
    <div
      dir="rtl"
      className="relative min-h-dvh overflow-hidden text-white"
      style={{ background: "radial-gradient(120% 80% at 50% 0%, #2b2b3d 0%, #14141c 55%, #0f0f0f 100%)" }}
    >
      <Play className="absolute left-6 top-20 h-10 w-10 rotate-12 fill-white/10 text-white/10" aria-hidden />
      <Play className="absolute bottom-40 right-4 h-14 w-14 -rotate-12 fill-white/5 text-white/5" aria-hidden />
      <main className="relative mx-auto flex min-h-dvh w-full max-w-xl flex-col px-5 pb-safe pt-safe">
        <div className="pt-8 text-center">
          <p className="font-bold text-white/70">قبل ما تبدأ وتسوي قناتك</p>
          <h1 className="mt-1 text-4xl font-extrabold leading-tight">
            من يوتيوبرك <span className="text-[#ff0033]">المفضل؟</span>
          </h1>
          <p className="mt-2 text-white/70">اضغط على الشخصية البكسل وبتعرف مين هو</p>
        </div>

        <div className="mt-7 grid grid-cols-3 gap-3">
          {PIXEL_YOUTUBERS.map((c) => {
            const active = selected?.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => pick(c)}
                aria-label={active ? `اخترت ${c.name}` : "شخصية يوتيوبر بكسل، اضغط عشان تعرفه"}
                aria-pressed={active}
                className={`relative aspect-square overflow-visible rounded-3xl transition active:scale-95 ${
                  active ? "ring-[3px] ring-white" : selected ? "opacity-55" : ""
                }`}
              >
                <span className={`block h-full w-full overflow-hidden rounded-3xl ${active ? "anim-char-pop" : ""}`}>
                  <PixelAvatar c={c} />
                </span>
                {!active && (
                  <span className="absolute bottom-1.5 right-1/2 flex h-6 w-6 translate-x-1/2 items-center justify-center rounded-full bg-black/60 text-sm font-extrabold" aria-hidden>
                    ؟
                  </span>
                )}
                {active && burst?.charId === c.id && (
                  <span key={burst.key} className="pointer-events-none absolute inset-0" aria-hidden>
                    {burst.particles.map((p) => (
                      <span
                        key={p.id}
                        className="anim-particle absolute left-1/2 top-1/2"
                        style={
                          {
                            width: p.size,
                            height: p.size,
                            background: p.color,
                            borderRadius: p.round ? "50%" : 2,
                            "--tx": `${p.tx}px`,
                            "--ty": `${p.ty}px`,
                            "--rot": `${p.rot}deg`,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-1 flex-col items-center justify-start text-center">
          {selected ? (
            <div key={selected.id} className="anim-name-reveal">
              <p className="text-sm font-bold text-white/70">قدوتك في اليوتيوب هو</p>
              <p className="mt-1 text-5xl font-extrabold leading-tight drop-shadow-[0_4px_0_rgba(0,0,0,0.35)]">
                {selected.name}
              </p>
              <p className="mt-1.5 font-bold text-[var(--gold)]">{selected.tagline}</p>
            </div>
          ) : (
            <p className="pt-4 font-bold text-white/50">لسا ما اخترت أحد</p>
          )}
        </div>

        <div className="pb-6">
          {selected && (
            <button
              type="button"
              onClick={() => onPick(selected.name)}
              className="anim-pop flex h-16 w-full items-center justify-center gap-2 rounded-full bg-[#ff0033] text-xl font-extrabold text-white shadow-[0_12px_30px_rgba(255,0,51,0.35)] transition active:scale-[0.98]"
            >
              يلا أنشئ قناتي
            </button>
          )}
          {selected && (
            <p className="pt-2.5 text-center text-sm text-white/60">تقدر تغير اختيارك بالضغط على شخصية ثانية</p>
          )}
        </div>
      </main>
    </div>
  );
}

/* ---------- Create channel: logo + name + category ---------- */

function CreateChannel({
  favorite,
  onCreate,
}: {
  favorite: string;
  onCreate: (name: string, category: CategoryId, logo: string, logoColor: string, banner: string) => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CategoryId>("gaming");
  const [logo, setLogo] = useState("play");
  const [logoColor, setLogoColor] = useState("#ff2e3f");
  const [banner, setBanner] = useState("red");
  const [nameError, setNameError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const bannerFileRef = useRef<HTMLInputElement>(null);
  const cat = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0];
  const previewName = name.trim() || "اسم قناتك";

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    readLogoFile(file, (dataUrl) => setLogo(dataUrl), () => setNameError("ما قدرنا نقرأ الصورة، جرب صورة ثانية"));
  }

  function submit() {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError("اكتب اسم قناتك أول، أو اضغط زر الاسم العشوائي");
      return;
    }
    onCreate(trimmed, category, logo, logoColor, banner);
  }

  return (
    <div dir="rtl" className="mx-auto min-h-dvh w-full max-w-xl bg-[var(--bg)] text-[var(--text)]">
      <main className="px-5 pb-safe pt-safe">
        <div className="pt-6 text-center">
          <h1 className="text-3xl font-extrabold leading-tight">أنشئ قناتك</h1>
          <p className="mt-1.5 text-[var(--dim)]">
            حط لوقو قناتك وبانرها واسمها{favorite ? `، وخلك مثل قدوتك ${favorite}` : ""}
          </p>
        </div>

        {/* Live preview, like a YouTube channel header */}
        <section aria-label="معاينة قناتك" className="mt-6 overflow-hidden rounded-3xl border border-[var(--border)]">
          <ChannelBanner banner={banner} name={previewName} tagline={cat?.tagline ?? ""} heightClass="h-24" />
          <div className="bg-[var(--surface)] px-4 pb-4">
            <div className="relative z-10 -mt-8 flex items-end gap-3">
              <span className="rounded-full ring-4 ring-[var(--surface)]">
                <ChannelLogo logo={logo} logoColor={logoColor} name={previewName} size="h-16 w-16" iconSize="h-8 w-8" />
              </span>
              <div className="min-w-0 pb-0.5">
                <p className="truncate text-lg font-extrabold leading-6">{previewName}</p>
                <p className="truncate text-sm text-[var(--dim)]">
                  <span dir="ltr">@{previewName.replace(/\s+/g, "")}</span> · ٠ مشترك · قناة {cat?.label}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-6">
          <p className="font-extrabold">لوقو القناة</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">اختر لوقو جاهز أو ارفع صورتك من جهازك</p>
          <LogoPicker
            logo={logo}
            logoColor={logoColor}
            name={previewName}
            onPick={(l, c) => {
              setLogo(l);
              setLogoColor(c);
            }}
            onUploadClick={() => fileRef.current?.click()}
          />
          <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="ارفع صورة لوقو" onChange={onFile} />
        </div>

        <div className="mt-6">
          <p className="font-extrabold">بانر القناة</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">اختر بانر جاهز أو ارفع صورتك من جهازك</p>
          <BannerPicker
            banner={banner}
            name={previewName}
            onPick={setBanner}
            onUploadClick={() => bannerFileRef.current?.click()}
          />
          <input
            ref={bannerFileRef}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label="ارفع صورة بانر"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              readBannerFile(file, setBanner, () => setNameError("ما قدرنا نقرأ صورة البانر، جرب صورة ثانية"));
            }}
          />
        </div>

        <div className="mt-6">
          <label htmlFor="channel-name" className="font-extrabold">اسم القناة</label>
          <div className="mt-2 flex gap-2">
            <input
              id="channel-name"
              value={name}
              maxLength={24}
              onChange={(e) => {
                setName(e.target.value);
                setNameError("");
              }}
              placeholder="مثال: قناة فهد"
              className="h-14 min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 text-lg font-bold outline-none placeholder:text-[var(--dim)] focus:border-white"
            />
            <button
              type="button"
              aria-label="اسم عشوائي"
              onClick={() => {
                setName(RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)] ?? "قناتي");
                setNameError("");
              }}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface)]"
            >
              <Shuffle className="h-6 w-6" aria-hidden />
            </button>
          </div>
          {nameError && <p role="alert" className="mt-2 text-sm font-bold text-[#ff6b6b]">{nameError}</p>}
        </div>

        <div className="mt-6">
          <p className="font-extrabold" id="category-label">وش محتوى قناتك؟</p>
          <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-labelledby="category-label">
            {CATEGORIES.map((c, i) => {
              const Icon = CATEGORY_ICONS[c.id];
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setCategory(c.id)}
                  className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-right transition active:scale-[0.98] ${
                    i === CATEGORIES.length - 1 && CATEGORIES.length % 2 === 1 ? "col-span-2" : ""
                  } ${active ? "border-white bg-[var(--surface-2)]" : "border-transparent bg-[var(--surface)]"}`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: c.color }}>
                    <Icon className="h-6 w-6 text-white" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-extrabold leading-6">{c.label}</span>
                    <span className="block text-xs leading-4 text-[var(--dim)]">{c.tagline}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={submit}
          className="mt-8 flex h-16 w-full items-center justify-center gap-2 rounded-full bg-[#ff0033] text-xl font-extrabold text-white shadow-[0_10px_30px_rgba(255,0,51,0.35)] transition active:scale-[0.98]"
        >
          <Play className="h-6 w-6 fill-white" aria-hidden />
          أنشئ قناتي وادخلها
        </button>
        <p className="pb-6 pt-3 text-center text-sm text-[var(--dim)]">
          تبدأ بـ ٥٠ ريال في البنك وطاقة كاملة، والباقي عليك
        </p>
      </main>
    </div>
  );
}

/* ---------- Intro: red screen, letter-by-letter welcome ---------- */

const INTRO_TEXT = "مرحبا بك! يا أيها اليوتيوبر الجديد هل انت جاهز للرحلة ؟";

function Intro({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<"typing" | "done">("typing");
  const [count, setCount] = useState(0);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  function ensureAudio() {
    if (!audioRef.current) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) audioRef.current = new AC();
    }
    void audioRef.current?.resume();
  }

  function tone(freq: number, dur = 0.09, gainVal = 0.11, delay = 0) {
    const ctx = audioRef.current;
    if (!ctx || mutedRef.current) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.4, t + dur);
    gain.gain.setValueAtTime(gainVal, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function blip(i: number) {
    const notes = [659, 784, 880, 988, 1175, 1319];
    tone(notes[(i * 7) % notes.length] ?? 880, 0.08, 0.09);
  }

  function pop() {
    tone(523, 0.08, 0.14);
    tone(880, 0.12, 0.12, 0.06);
  }

  function jingle() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 0.13, i * 0.11));
    tone(1568, 0.3, 0.09, 0.5);
  }

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(INTRO_TEXT.length);
      setPhase("done");
    }
    const unlock = () => ensureAudio();
    window.addEventListener("pointerdown", unlock);
    return () => window.removeEventListener("pointerdown", unlock);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== "typing") return;
    if (count >= INTRO_TEXT.length) {
      setPhase("done");
      jingle();
      return;
    }
    const ch = INTRO_TEXT[count] ?? "";
    const delay = count === 0 ? 750 : ch === " " ? 100 : ch === "!" || ch === "؟" ? 450 : 62;
    const timer = window.setTimeout(() => {
      setCount((c) => c + 1);
      if (ch === "!" || ch === "؟") tone(1319, 0.2, 0.13);
      else if (ch !== " ") blip(count);
    }, delay);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, count]);

  function skip() {
    setCount(INTRO_TEXT.length);
    setPhase("done");
    pop();
  }

  return (
    <div
      dir="rtl"
      className="relative min-h-dvh overflow-hidden text-white"
      style={{
        background:
          "radial-gradient(120% 80% at 50% 0%, #ff4b3e 0%, #e62117 48%, #b30d0d 100%)",
      }}
    >
      <span className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" aria-hidden />
      <span className="absolute -left-20 top-1/3 h-64 w-64 rounded-full bg-white/10" aria-hidden />
      <span className="absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-black/10" aria-hidden />
      <Play className="absolute left-8 top-24 h-10 w-10 rotate-12 fill-white/15 text-white/15" aria-hidden />
      <Play className="absolute bottom-32 right-6 h-14 w-14 -rotate-12 fill-white/10 text-white/10" aria-hidden />

      <main className="relative mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center px-6 pb-safe pt-safe">
        <div className="flex w-full justify-end pt-4">
          <button
            type="button"
            onClick={() => {
              ensureAudio();
              setMuted((m) => !m);
            }}
            aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
            aria-pressed={muted}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20"
          >
            {muted ? <VolumeX className="h-5 w-5" aria-hidden /> : <Volume2 className="h-5 w-5" aria-hidden />}
          </button>
        </div>

        <h1 className="mt-1 text-center text-5xl font-extrabold leading-tight drop-shadow-[0_4px_0_rgba(0,0,0,0.18)]">
          انت يوتيوبر
        </h1>
        <p className="mt-1 font-bold text-white/85">لعبة محاكاة اليوتيوبر</p>

        <div className="mt-2">
          <Character expr={phase === "done" ? "excited" : "happy"} size="h-64" />
        </div>

        <div
          className="relative mt-3 w-full max-w-md rounded-[2rem] bg-white px-6 py-5 text-center text-black shadow-[0_16px_40px_rgba(0,0,0,0.25)]"
          role="status"
          aria-label={INTRO_TEXT}
        >
          <span className="absolute -top-2 right-1/2 h-5 w-5 translate-x-1/2 rotate-45 rounded-[4px] bg-white" aria-hidden />
          <p aria-hidden className="min-h-[5.25rem] text-2xl font-extrabold leading-relaxed">
            {INTRO_TEXT.slice(0, count)}
            {phase === "typing" && <span className="animate-pulse text-[#e62117]">|</span>}
          </p>
        </div>

        <div className="mt-6 flex w-full max-w-md flex-col items-center gap-2 pb-6">
          {phase === "typing" && (
            <button
              type="button"
              onClick={skip}
              className="h-14 w-full rounded-full bg-white/20 text-lg font-extrabold transition active:scale-[0.98]"
            >
              تخطي
            </button>
          )}
          {phase === "done" && (
            <button
              type="button"
              onClick={() => {
                ensureAudio();
                pop();
                onDone();
              }}
              className="anim-pop flex h-16 w-full items-center justify-center gap-2 rounded-full bg-white text-xl font-extrabold text-[#d40f0f] shadow-[0_12px_30px_rgba(0,0,0,0.3)] transition active:scale-[0.98]"
            >
              يلا نبدأ الرحلة
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
