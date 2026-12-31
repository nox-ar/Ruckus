import { useEffect, useRef, useState } from "react";
import { Car, Crosshair, Heart, Play, Star, Trophy, X } from "lucide-react";

export interface GunfightResult {
  win: boolean;
  score: number;
  kills: number;
  cash: number;
}

type Hero = "boy" | "girl";
type Phase = "choose" | "shoot" | "drive" | "over";

interface Enemy {
  x: number; // 0..1 across street
  row: number; // 0 far, 1 mid, 2 near
  cover: "car" | "crate";
  color: string;
  up: number; // 0 hidden behind cover, 1 fully up
  state: "rising" | "aim" | "duck";
  timer: number;
  flash: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface RoadItem {
  x: number;
  y: number; // 0 top .. 1 bottom
  kind: "police" | "barrier" | "cash";
  hit: boolean;
}

interface World {
  hero: Hero;
  phase: Phase;
  playerX: number;
  moveDir: number;
  hearts: number;
  kills: number;
  spawned: number;
  score: number;
  combo: number;
  enemies: Enemy[];
  particles: Particle[];
  tracer: { x1: number; y1: number; x2: number; y2: number; life: number } | null;
  muzzle: number;
  invuln: number;
  shake: number;
  banner: string;
  bannerT: number;
  // drive phase
  distance: number;
  cash: number;
  items: RoadItem[];
  spawnT: number;
  boost: boolean;
  roadOff: number;
  time: number;
}

const KILLS_NEEDED = 10;
const DISTANCE_NEEDED = 1000;
const ENEMY_COLORS = ["#e11d48", "#7c3aed", "#0ea5e9", "#f59e0b", "#10b981", "#ec4899"];

function newWorld(hero: Hero): World {
  return {
    hero,
    phase: "shoot",
    playerX: 0.5,
    moveDir: 0,
    hearts: 3,
    kills: 0,
    spawned: 0,
    score: 0,
    combo: 0,
    enemies: [],
    particles: [],
    tracer: null,
    muzzle: 0,
    invuln: 0,
    shake: 0,
    banner: "حرب المسدسات بدت!",
    bannerT: 2,
    distance: 0,
    cash: 0,
    items: [],
    spawnT: 0,
    boost: false,
    roadOff: 0,
    time: 0,
  };
}

let audioCtx: AudioContext | null = null;
function beep(freq: number, dur: number, type: OscillatorType, vol = 0.08) {
  try {
    audioCtx ??= new AudioContext();
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.4), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch {
    /* sound is decoration */
  }
}

/**
 * «بلام نوير» gunfight simulation — the GTA-style mini-game for Palm Noir:
 * pick boy or girl, win the street gunfight against enemies behind cars and
 * crates, then jump in the car and escape the police collecting cash.
 * In record mode the REC badge shows and the result strengthens the video.
 * (The user's gunfight.zip is still locked in Drive — 404 for the connected
 * account and sign-in-walled in public — so this simulation stands in and
 * can be swapped for his file once it is shared.)
 */
export function GunfightGame({
  coverSrc,
  mode,
  onFinish,
  onExit,
}: {
  coverSrc: string;
  mode: "record" | "free";
  onFinish: (result: GunfightResult) => void;
  onExit: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<World | null>(null);
  const [phase, setPhase] = useState<Phase>("choose");
  const [hud, setHud] = useState({ hearts: 3, kills: 0, score: 0, cash: 0, distance: 0, banner: "" });
  const [result, setResult] = useState<GunfightResult | null>(null);
  const dragRef = useRef<{ id: number; x: number } | null>(null);

  function start(hero: Hero) {
    worldRef.current = newWorld(hero);
    setResult(null);
    setPhase("shoot");
    beep(660, 0.15, "triangle", 0.1);
  }

  function fire() {
    const w = worldRef.current;
    if (!w || w.phase !== "shoot") return;
    w.muzzle = 0.09;
    beep(900, 0.09, "square", 0.06);
    const targets = w.enemies.filter((e) => e.up > 0.55);
    const target = targets.sort((a, b) => b.row - a.row)[0];
    const px = w.playerX;
    const py = 0.86;
    if (!target) {
      w.combo = 0;
      w.tracer = { x1: px, y1: py, x2: px + (Math.random() - 0.5) * 0.2, y2: 0.3, life: 0.08 };
      return;
    }
    const ey = rowY(target.row) - 0.055 * target.up;
    w.tracer = { x1: px, y1: py, x2: target.x, y2: ey, life: 0.1 };
    w.enemies = w.enemies.filter((e) => e !== target);
    w.kills += 1;
    w.combo += 1;
    const gained = 100 + Math.min(w.combo - 1, 5) * 20;
    w.score += gained;
    burst(w, target.x, ey, "#ffd166", 14);
    burst(w, target.x, ey, target.color, 10);
    beep(1400, 0.12, "triangle", 0.09);
    if (w.kills >= KILLS_NEEDED) {
      w.phase = "drive";
      w.banner = "خلصتهم! اركب السيارة واهرب من الشرطة";
      w.bannerT = 2.6;
      w.playerX = 0.5;
      w.items = [];
      setPhase("drive");
      beep(520, 0.25, "sawtooth", 0.07);
    }
  }

  useEffect(() => {
    if (phase !== "shoot" && phase !== "drive") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
    };
    resize();
    window.addEventListener("resize", resize);

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = worldRef.current;
      if (w) {
        step(w, dt, (r) => {
          setResult(r);
          setPhase("over");
        });
        draw(ctx, canvas, w);
        setHud({
          hearts: w.hearts,
          kills: w.kills,
          score: w.score,
          cash: w.cash,
          distance: Math.floor(w.distance),
          banner: w.bannerT > 0 ? w.banner : "",
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [phase]);

  const record = mode === "record";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="لعبة بلام نوير"
      className="fixed inset-0 z-[60] flex flex-col bg-[#08040f] pb-safe pt-safe"
    >
      <div className="relative mx-auto flex min-h-0 w-full max-w-[430px] flex-1 flex-col">
        {phase === "choose" && (
          <div className="relative flex flex-1 flex-col overflow-hidden">
            <img src={coverSrc} alt="غلاف بلام نوير" className="absolute inset-0 h-full w-full object-cover opacity-50" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08040f] via-[#08040f66] to-transparent" />
            <button
              type="button"
              onClick={onExit}
              aria-label={record ? "إلغاء التصوير" : "رجوع"}
              className="absolute left-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white"
            >
              <X className="h-6 w-6" aria-hidden />
            </button>
            {record && (
              <span className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-extrabold text-white">
                <span className="anim-rec h-2.5 w-2.5 rounded-full bg-red-500" aria-hidden />
                جاري تسجيل المقطع
              </span>
            )}
            <div className="relative z-10 mt-auto px-5 pb-6 text-center text-white">
              <p dir="ltr" className="text-xs font-extrabold tracking-[0.35em] text-[#2de2e6]">PALM NOIR</p>
              <h2 className="mt-1 text-4xl font-extrabold">بلام نوير</h2>
              <p className="mx-auto mt-2 max-w-[320px] text-sm font-bold leading-6 text-white/85">
                حرب مسدسات بالشارع ضد أعداء ورا السيارات والصناديق، وبعدها تركب السيارة وتهرب من الشرطة وتجمع الفلوس
                {record ? " وانت تلعب، المقطع يتسجل لقناتك ونتيجتك تقوّي أداءه" : ""}
              </p>
              <p className="mt-4 text-lg font-extrabold">اختر شخصيتك</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => start("boy")}
                  aria-label="العب بشخصية الولد"
                  className="rounded-3xl bg-white/10 p-4 backdrop-blur transition active:scale-[0.97]"
                >
                  <span className="mx-auto block h-24 w-24">
                    <HeroFace hero="boy" />
                  </span>
                  <span className="mt-2 block text-xl font-extrabold">ولد</span>
                  <span className="block text-xs font-bold text-white/70">هودي أزرق وكاب</span>
                </button>
                <button
                  type="button"
                  onClick={() => start("girl")}
                  aria-label="العب بشخصية البنت"
                  className="rounded-3xl bg-white/10 p-4 backdrop-blur transition active:scale-[0.97]"
                >
                  <span className="mx-auto block h-24 w-24">
                    <HeroFace hero="girl" />
                  </span>
                  <span className="mt-2 block text-xl font-extrabold">بنت</span>
                  <span className="block text-xs font-bold text-white/70">شعر وردي وهودي بنفسجي</span>
                </button>
              </div>
              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold text-white/70">
                <Crosshair className="h-4 w-4" aria-hidden />
                اسحب للتحرك وزر اطلق للتصويب — عندك ٣ قلوب
              </p>
            </div>
          </div>
        )}

        {(phase === "shoot" || phase === "drive") && (
          <>
            <div className="relative min-h-0 flex-1">
              <canvas
                ref={canvasRef}
                className="absolute inset-0 h-full w-full touch-none"
                aria-label={phase === "shoot" ? "ساحة حرب المسدسات، اسحب للتحرك" : "طريق الهروب، اسحب للتوجيه"}
                onPointerDown={(e) => {
                  dragRef.current = { id: e.pointerId, x: e.clientX };
                  (e.target as HTMLElement).setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  const drag = dragRef.current;
                  const w = worldRef.current;
                  if (!drag || drag.id !== e.pointerId || !w) return;
                  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  w.playerX = clamp(w.playerX + (e.clientX - drag.x) / rect.width, 0.08, 0.92);
                  drag.x = e.clientX;
                }}
                onPointerUp={() => (dragRef.current = null)}
                onPointerCancel={() => (dragRef.current = null)}
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 text-white">
                <span className="flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1.5" aria-label={`قلوبك ${hud.hearts} من ٣`}>
                  {[1, 2, 3].map((n) => (
                    <Heart
                      key={n}
                      className={`h-4 w-4 ${n <= hud.hearts ? "fill-red-500 text-red-500" : "text-white/35"}`}
                      aria-hidden
                    />
                  ))}
                </span>
                <span className="flex flex-col items-center gap-1">
                  <span className="flex items-center gap-0.5 rounded-full bg-black/55 px-2.5 py-1.5" aria-label="نجوم المطلوب">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-3.5 w-3.5 ${n <= wantedStars(hud, phase) ? "fill-amber-400 text-amber-400" : "text-white/30"}`}
                        aria-hidden
                      />
                    ))}
                  </span>
                  {record && (
                    <span className="flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-extrabold">
                      <span className="anim-rec h-2 w-2 rounded-full bg-red-500" aria-hidden />
                      جاري تسجيل المقطع
                    </span>
                  )}
                </span>
                <span className="rounded-full bg-black/55 px-3 py-1.5 text-sm font-extrabold" dir="ltr">
                  {hud.score}
                </span>
              </div>
              <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-center">
                <span className="rounded-full bg-black/55 px-3 py-1 text-xs font-extrabold text-white">
                  {phase === "shoot"
                    ? `الأعداء: ${hud.kills} من ${KILLS_NEEDED}`
                    : `الهروب: ${hud.distance} من ${DISTANCE_NEEDED}م — فلوس: ${hud.cash}`}
                </span>
              </div>
              {hud.banner && (
                <div className="pointer-events-none absolute inset-x-0 top-[30%] flex justify-center px-6">
                  <p className="anim-pop rounded-3xl bg-black/65 px-5 py-3 text-center text-xl font-extrabold leading-8 text-white">
                    {hud.banner}
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={onExit}
                aria-label={record ? "إلغاء التصوير" : "رجوع"}
                className="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white"
              >
                <X className="h-6 w-6" aria-hidden />
              </button>
            </div>
            <div className="flex items-center gap-3 bg-[#0d0620] px-4 py-3" dir="ltr">
              <HoldButton
                label="تحرك يسار"
                onHold={(down) => {
                  const w = worldRef.current;
                  if (w) w.moveDir = down ? -1 : w.moveDir === -1 ? 0 : w.moveDir;
                }}
              >
                ◀
              </HoldButton>
              {phase === "shoot" ? (
                <button
                  type="button"
                  onClick={fire}
                  aria-label="اطلق"
                  className="flex h-16 flex-1 items-center justify-center gap-2 rounded-full bg-[#ff2e3f] text-2xl font-extrabold text-white shadow-[0_8px_24px_rgba(255,46,63,0.45)] transition active:scale-[0.96]"
                >
                  <Crosshair className="h-7 w-7" aria-hidden />
                  اطلق
                </button>
              ) : (
                <HoldButton
                  label="نيترو"
                  wide
                  onHold={(down) => {
                    const w = worldRef.current;
                    if (w) w.boost = down;
                  }}
                >
                  <span className="flex items-center gap-2">
                    <Car className="h-6 w-6" aria-hidden /> نيترو
                  </span>
                </HoldButton>
              )}
              <HoldButton
                label="تحرك يمين"
                onHold={(down) => {
                  const w = worldRef.current;
                  if (w) w.moveDir = down ? 1 : w.moveDir === 1 ? 0 : w.moveDir;
                }}
              >
                ▶
              </HoldButton>
            </div>
          </>
        )}

        {phase === "over" && result && (
          <div className="relative flex flex-1 flex-col overflow-hidden">
            <img src={coverSrc} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08040f] via-[#08040f88] to-transparent" />
            <div className="relative z-10 mt-auto px-5 pb-6 text-center text-white">
              <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-400/20">
                <Trophy className="h-11 w-11 text-amber-400" aria-hidden />
              </span>
              <h2 className="mt-3 text-3xl font-extrabold leading-10">
                {result.win ? "هربت من الشرطة!" : "مسكوك هالمرة"}
              </h2>
              <p className="mt-1 text-sm font-bold leading-6 text-white/85">
                {result.win
                  ? "خلصت حرب المسدسات وهربت بالسيارة مثل الأبطال"
                  : "قلوبك خلصت، بس المقطع بيكون حماس برضو"}
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <Stat label="نقاط" value={result.score} />
                <Stat label="أعداء" value={result.kills} />
                <Stat label="فلوس" value={result.cash} />
              </div>
              <button
                type="button"
                onClick={() => onFinish(result)}
                className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-white text-lg font-extrabold text-black transition active:scale-[0.97]"
              >
                <Play className="h-6 w-6" aria-hidden />
                {record ? "انتهى التصوير — اكتب العنوان" : "خلصت، رجّعني"}
              </button>
              <button
                type="button"
                onClick={() => setPhase("choose")}
                className="mt-2.5 h-12 w-full rounded-full bg-white/10 font-extrabold text-white transition active:scale-[0.97]"
              >
                العب مرة ثانية
              </button>
              <button
                type="button"
                onClick={onExit}
                className="mt-1 h-11 w-full font-bold text-white/75"
              >
                {record ? "احذف المقطع وارجع" : "العودة إلى الألعاب"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <span className="rounded-2xl bg-white/10 px-2 py-3 backdrop-blur">
      <span className="block text-2xl font-extrabold" dir="ltr">{value}</span>
      <span className="block text-xs font-bold text-white/70">{label}</span>
    </span>
  );
}

function HoldButton({
  label,
  wide,
  onHold,
  children,
}: {
  label: string;
  wide?: boolean;
  onHold: (down: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`flex h-16 items-center justify-center rounded-full bg-white/12 text-2xl font-extrabold text-white transition active:scale-[0.95] ${wide ? "flex-1 bg-[#ff8a1f] text-xl" : "w-16"}`}
      onPointerDown={(e) => {
        e.preventDefault();
        onHold(true);
      }}
      onPointerUp={() => onHold(false)}
      onPointerLeave={() => onHold(false)}
      onPointerCancel={() => onHold(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

/** Little drawn hero portrait for the boy/girl picker. */
function HeroFace({ hero }: { hero: Hero }) {
  const girl = hero === "girl";
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      <circle cx="50" cy="50" r="48" fill={girl ? "#3b1d5e" : "#123a6e"} />
      {girl && <path d="M22 30 Q14 70 26 88 L36 88 Q30 55 34 34 Z" fill="#ff5da2" />}
      {girl && <path d="M78 30 Q86 70 74 88 L64 88 Q70 55 66 34 Z" fill="#ff5da2" />}
      <path d="M18 100 Q22 74 50 72 Q78 74 82 100 Z" fill={girl ? "#7c3aed" : "#2563eb"} />
      <circle cx="50" cy="46" r="21" fill="#f2c29b" />
      {girl ? (
        <path d="M29 44 Q30 22 50 22 Q70 22 71 44 Q62 32 50 33 Q38 32 29 44Z" fill="#ff5da2" />
      ) : (
        <>
          <path d="M28 42 Q30 24 50 24 Q70 24 72 42 L28 42Z" fill="#111827" />
          <rect x="24" y="40" width="52" height="6" rx="3" fill="#ff2e3f" />
        </>
      )}
      <circle cx="42" cy="47" r="2.6" fill="#1f2937" />
      <circle cx="58" cy="47" r="2.6" fill="#1f2937" />
      <path d="M43 56 Q50 61 57 56" stroke="#1f2937" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {girl && <circle cx="36" cy="53" r="3.4" fill="#ffb3c8" opacity="0.8" />}
      {girl && <circle cx="64" cy="53" r="3.4" fill="#ffb3c8" opacity="0.8" />}
    </svg>
  );
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function rowY(row: number) {
  return [0.34, 0.47, 0.61][row] ?? 0.47;
}

function wantedStars(hud: { kills: number }, phase: Phase) {
  if (phase === "drive") return 5;
  return clamp(Math.ceil(hud.kills / 2), hud.kills > 0 ? 1 : 0, 5);
}

function burst(w: World, x: number, y: number, color: string, n: number) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 0.08 + Math.random() * 0.25;
    w.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 0.12,
      life: 0.5 + Math.random() * 0.4,
      color,
      size: 2 + Math.random() * 4,
    });
  }
}

function hurt(w: World, onOver: (r: GunfightResult) => void) {
  if (w.invuln > 0) return;
  w.hearts -= 1;
  w.invuln = 1.2;
  w.shake = 0.35;
  w.combo = 0;
  beep(180, 0.25, "sawtooth", 0.1);
  if (w.hearts <= 0) {
    w.phase = "over";
    onOver({ win: false, score: w.score, kills: w.kills, cash: w.cash });
  }
}

function step(w: World, dt: number, onOver: (r: GunfightResult) => void) {
  w.time += dt;
  if (w.bannerT > 0) w.bannerT -= dt;
  if (w.invuln > 0) w.invuln -= dt;
  if (w.shake > 0) w.shake -= dt;
  if (w.muzzle > 0) w.muzzle -= dt;
  if (w.tracer) {
    w.tracer.life -= dt;
    if (w.tracer.life <= 0) w.tracer = null;
  }
  w.particles = w.particles.filter((p) => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 0.55 * dt;
    return p.life > 0;
  });
  w.playerX = clamp(w.playerX + w.moveDir * dt * 0.85, 0.08, 0.92);

  if (w.phase === "shoot") {
    const want = Math.min(3, KILLS_NEEDED - w.kills);
    while (w.enemies.length < want && w.spawned < KILLS_NEEDED + 4) {
      w.spawned += 1;
      const row = Math.floor(Math.random() * 3);
      w.enemies.push({
        x: 0.14 + Math.random() * 0.72,
        row,
        cover: Math.random() < 0.55 ? "car" : "crate",
        color: ENEMY_COLORS[Math.floor(Math.random() * ENEMY_COLORS.length)] ?? "#e11d48",
        up: 0,
        state: "rising",
        timer: 0.4 + Math.random() * 1.4,
        flash: 0,
      });
    }
    for (const e of w.enemies) {
      e.timer -= dt;
      if (e.flash > 0) e.flash -= dt;
      if (e.state === "rising") {
        e.up = clamp(e.up + dt * 2.6, 0, 1);
        if (e.up >= 1 && e.timer <= 0) {
          e.state = "aim";
          e.timer = 0.85 + Math.random() * 0.7;
          e.flash = e.timer;
        }
      } else if (e.state === "aim") {
        if (e.timer <= 0) {
          // Enemy fires: hit only if the player is standing in the line.
          beep(700, 0.08, "square", 0.04);
          w.tracer = { x1: e.x, y1: rowY(e.row) - 0.05, x2: w.playerX, y2: 0.84, life: 0.09 };
          if (Math.abs(e.x - w.playerX) < 0.15) hurt(w, onOver);
          e.state = "duck";
          e.timer = 0.7 + Math.random() * 1.1;
        }
      } else {
        e.up = clamp(e.up - dt * 3, 0, 1);
        if (e.up <= 0 && e.timer <= 0) {
          e.x = 0.14 + Math.random() * 0.72;
          e.row = Math.floor(Math.random() * 3);
          e.state = "rising";
          e.timer = 0.5 + Math.random() * 1.2;
        }
      }
    }
  } else if (w.phase === "drive") {
    const speed = w.boost ? 95 : 58;
    w.distance += speed * dt;
    w.roadOff = (w.roadOff + dt * (w.boost ? 2.4 : 1.5)) % 1;
    w.spawnT -= dt;
    if (w.spawnT <= 0) {
      w.spawnT = 0.55 + Math.random() * 0.6;
      const roll = Math.random();
      w.items.push({
        x: 0.16 + Math.random() * 0.68,
        y: -0.08,
        kind: roll < 0.42 ? "cash" : roll < 0.78 ? "police" : "barrier",
        hit: false,
      });
    }
    const fall = dt * (w.boost ? 0.62 : 0.45);
    for (const item of w.items) {
      item.y += fall;
      if (!item.hit && item.y > 0.78 && item.y < 0.94 && Math.abs(item.x - w.playerX) < 0.13) {
        item.hit = true;
        if (item.kind === "cash") {
          w.cash += 1;
          w.score += 50;
          burst(w, item.x, 0.85, "#2ee6a8", 12);
          beep(1560, 0.14, "triangle", 0.09);
        } else {
          burst(w, w.playerX, 0.85, "#ff8a1f", 16);
          hurt(w, onOver);
        }
      }
    }
    w.items = w.items.filter((i) => i.y < 1.12 && !i.hit);
    if (w.distance >= DISTANCE_NEEDED && w.phase === "drive") {
      w.phase = "over";
      w.score += w.hearts * 100;
      beep(880, 0.3, "triangle", 0.1);
      onOver({ win: true, score: w.score, kills: w.kills, cash: w.cash });
    }
  }
}

/* ---------------- drawing ---------------- */

function draw(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, w: World) {
  const W = canvas.width;
  const H = canvas.height;
  ctx.save();
  if (w.shake > 0) {
    ctx.translate((Math.random() - 0.5) * W * 0.02, (Math.random() - 0.5) * H * 0.02);
  }
  if (w.phase === "drive" || (w.phase === "over" && w.kills >= KILLS_NEEDED)) drawDrive(ctx, W, H, w);
  else drawStreet(ctx, W, H, w);
  // particles
  for (const p of w.particles) {
    ctx.globalAlpha = clamp(p.life * 1.6, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x * W, p.y * H, p.size * (W / 400), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawSkyline(ctx: CanvasRenderingContext2D, W: number, H: number, horizon: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#160a33");
  sky.addColorStop(0.7, "#3b1d6e");
  sky.addColorStop(1, "#7c2d6e");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizon);
  ctx.fillStyle = "#ffd9ec";
  ctx.beginPath();
  ctx.arc(W * 0.82, H * 0.09, W * 0.045, 0, Math.PI * 2);
  ctx.fill();
  // buildings with lit windows (deterministic pattern)
  for (let i = 0; i < 9; i++) {
    const bw = W * (0.1 + ((i * 37) % 5) * 0.012);
    const bh = horizon * (0.45 + ((i * 53) % 7) * 0.09);
    const bx = (i / 9) * W - W * 0.02;
    ctx.fillStyle = i % 2 ? "#1d1140" : "#241457";
    ctx.fillRect(bx, horizon - bh, bw, bh);
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 3; c++) {
        if ((i * 7 + r * 3 + c) % 3 === 0) continue;
        ctx.fillStyle = (i + r + c) % 4 === 0 ? "#2de2e6" : "#ffd166";
        ctx.globalAlpha = 0.75;
        ctx.fillRect(bx + bw * (0.15 + c * 0.28), horizon - bh + bh * (0.12 + r * 0.14), bw * 0.14, bh * 0.07);
        ctx.globalAlpha = 1;
      }
    }
  }
  // palm silhouettes
  ctx.strokeStyle = "#0d0620";
  ctx.lineWidth = Math.max(3, W * 0.008);
  for (const px of [0.06, 0.94]) {
    const x = px * W;
    ctx.beginPath();
    ctx.moveTo(x, horizon);
    ctx.quadraticCurveTo(x + W * 0.02, horizon - H * 0.14, x + W * 0.045, horizon - H * 0.2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      ctx.beginPath();
      ctx.moveTo(x + W * 0.045, horizon - H * 0.2);
      ctx.quadraticCurveTo(
        x + W * 0.045 + Math.cos(a) * W * 0.07,
        horizon - H * 0.2 - Math.sin(a) * H * 0.045,
        x + W * 0.045 + Math.cos(a) * W * 0.11,
        horizon - H * 0.2 - Math.sin(a) * H * 0.02 + H * 0.03,
      );
      ctx.stroke();
    }
  }
}

function drawStreet(ctx: CanvasRenderingContext2D, W: number, H: number, w: World) {
  const horizon = H * 0.3;
  drawSkyline(ctx, W, H, horizon);
  const road = ctx.createLinearGradient(0, horizon, 0, H);
  road.addColorStop(0, "#2a2140");
  road.addColorStop(1, "#17102a");
  ctx.fillStyle = road;
  ctx.fillRect(0, horizon, W, H - horizon);
  // lane dashes
  ctx.fillStyle = "rgba(255,209,102,0.5)";
  for (let i = 0; i < 7; i++) {
    const y = horizon + ((i + 0.5) / 7) * (H - horizon);
    const len = W * (0.02 + i * 0.008);
    ctx.fillRect(W / 2 - len / 2, y, len, Math.max(2, H * 0.006));
  }
  // enemies far-to-near so near covers overlap far ones
  const sorted = [...w.enemies].sort((a, b) => a.row - b.row);
  for (const e of sorted) drawEnemy(ctx, W, H, e);
  // tracer
  if (w.tracer) {
    ctx.strokeStyle = "#ffe066";
    ctx.lineWidth = Math.max(2, W * 0.006);
    ctx.globalAlpha = clamp(w.tracer.life * 9, 0, 1);
    ctx.beginPath();
    ctx.moveTo(w.tracer.x1 * W, w.tracer.y1 * H);
    ctx.lineTo(w.tracer.x2 * W, w.tracer.y2 * H);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  drawPlayer(ctx, W, H, w);
}

function drawCover(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, kind: "car" | "crate", color: string) {
  if (kind === "crate") {
    ctx.fillStyle = "#8a5a2b";
    roundRect(ctx, x - s * 0.55, y - s * 0.5, s * 1.1, s * 0.62, s * 0.06);
    ctx.fill();
    ctx.strokeStyle = "#5e3c1a";
    ctx.lineWidth = s * 0.05;
    ctx.strokeRect(x - s * 0.55, y - s * 0.5, s * 1.1, s * 0.62);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.55, y - s * 0.5);
    ctx.lineTo(x + s * 0.55, y + s * 0.12);
    ctx.moveTo(x + s * 0.55, y - s * 0.5);
    ctx.lineTo(x - s * 0.55, y + s * 0.12);
    ctx.stroke();
    return;
  }
  // car side view
  ctx.fillStyle = color;
  roundRect(ctx, x - s * 0.85, y - s * 0.34, s * 1.7, s * 0.42, s * 0.14);
  ctx.fill();
  roundRect(ctx, x - s * 0.5, y - s * 0.62, s * 0.95, s * 0.34, s * 0.12);
  ctx.fill();
  ctx.fillStyle = "#bfe9ff";
  roundRect(ctx, x - s * 0.42, y - s * 0.57, s * 0.36, s * 0.24, s * 0.05);
  ctx.fill();
  roundRect(ctx, x + s * 0.02, y - s * 0.57, s * 0.36, s * 0.24, s * 0.05);
  ctx.fill();
  ctx.fillStyle = "#111827";
  for (const wx of [-0.55, 0.55]) {
    ctx.beginPath();
    ctx.arc(x + wx * s, y + s * 0.1, s * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#9ca3af";
    ctx.beginPath();
    ctx.arc(x + wx * s, y + s * 0.1, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111827";
  }
  ctx.fillStyle = "#ffe066";
  ctx.beginPath();
  ctx.arc(x + s * 0.8, y - s * 0.16, s * 0.06, 0, Math.PI * 2);
  ctx.fill();
}

function drawEnemy(ctx: CanvasRenderingContext2D, W: number, H: number, e: Enemy) {
  const x = e.x * W;
  const groundY = rowY(e.row) * H;
  const s = W * (0.13 + e.row * 0.045);
  const rise = e.up * s * 0.85;
  // body behind cover
  if (e.up > 0.05) {
    ctx.fillStyle = e.color;
    roundRect(ctx, x - s * 0.3, groundY - s * 0.42 - rise, s * 0.6, s * 0.85, s * 0.16);
    ctx.fill();
    // head
    ctx.fillStyle = "#e8b48c";
    ctx.beginPath();
    ctx.arc(x, groundY - s * 0.58 - rise, s * 0.27, 0, Math.PI * 2);
    ctx.fill();
    // mask band
    ctx.fillStyle = "#111827";
    ctx.fillRect(x - s * 0.27, groundY - s * 0.66 - rise, s * 0.54, s * 0.14);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(x - s * 0.1, groundY - s * 0.59 - rise, s * 0.045, 0, Math.PI * 2);
    ctx.arc(x + s * 0.1, groundY - s * 0.59 - rise, s * 0.045, 0, Math.PI * 2);
    ctx.fill();
    // gun arm pointing at player
    ctx.strokeStyle = "#e8b48c";
    ctx.lineWidth = s * 0.13;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + s * 0.28, groundY - s * 0.3 - rise);
    ctx.lineTo(x + s * 0.52, groundY - s * 0.18 - rise);
    ctx.stroke();
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(x + s * 0.48, groundY - s * 0.26 - rise, s * 0.34, s * 0.11);
    if (e.state === "aim") {
      // warning: red aim dot blinking on the enemy
      const blink = Math.sin(performance.now() / 70) > 0;
      ctx.fillStyle = blink ? "#ff2e3f" : "#ffd166";
      ctx.beginPath();
      ctx.arc(x, groundY - s * 1.02 - rise, s * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = `900 ${s * 0.16}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("!", x, groundY - s * 0.96 - rise);
    }
  }
  drawCover(ctx, x, groundY, s, e.cover, e.color);
}

function drawPlayer(ctx: CanvasRenderingContext2D, W: number, H: number, w: World) {
  const x = w.playerX * W;
  const baseY = H * 0.97;
  const s = W * 0.24;
  const bob = Math.sin(w.time * 6) * H * 0.004;
  const girl = w.hero === "girl";
  ctx.save();
  if (w.invuln > 0 && Math.sin(w.time * 30) > 0) ctx.globalAlpha = 0.45;
  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath();
  ctx.ellipse(x, baseY, s * 0.42, s * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.fillStyle = "#1f2937";
  roundRect(ctx, x - s * 0.26, baseY - s * 0.52 + bob, s * 0.2, s * 0.52, s * 0.08);
  ctx.fill();
  roundRect(ctx, x + s * 0.06, baseY - s * 0.52 - bob, s * 0.2, s * 0.52, s * 0.08);
  ctx.fill();
  // shoes
  ctx.fillStyle = "#ff2e3f";
  roundRect(ctx, x - s * 0.3, baseY - s * 0.1 + bob, s * 0.28, s * 0.11, s * 0.05);
  ctx.fill();
  roundRect(ctx, x + s * 0.02, baseY - s * 0.1 - bob, s * 0.28, s * 0.11, s * 0.05);
  ctx.fill();
  // hoodie body (back view)
  ctx.fillStyle = girl ? "#7c3aed" : "#2563eb";
  roundRect(ctx, x - s * 0.36, baseY - s * 1.22 + bob, s * 0.72, s * 0.78, s * 0.22);
  ctx.fill();
  ctx.fillStyle = girl ? "#5b21b6" : "#1d4ed8";
  roundRect(ctx, x - s * 0.2, baseY - s * 1.34 + bob, s * 0.4, s * 0.24, s * 0.12);
  ctx.fill();
  // arms: right arm raised with gun
  ctx.strokeStyle = girl ? "#7c3aed" : "#2563eb";
  ctx.lineWidth = s * 0.17;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - s * 0.34, baseY - s * 1.05 + bob);
  ctx.lineTo(x - s * 0.5, baseY - s * 0.62 + bob);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + s * 0.34, baseY - s * 1.05 + bob);
  ctx.lineTo(x + s * 0.52, baseY - s * 1.42 + bob);
  ctx.stroke();
  // gun + muzzle flash
  ctx.fillStyle = "#111827";
  ctx.fillRect(x + s * 0.46, baseY - s * 1.62 + bob, s * 0.13, s * 0.3);
  if (w.muzzle > 0) {
    ctx.fillStyle = "#ffe066";
    ctx.beginPath();
    const mx = x + s * 0.52;
    const my = baseY - s * 1.7 + bob;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 ? s * 0.09 : s * 0.2;
      ctx.lineTo(mx + Math.cos(a) * r, my + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  }
  // head back view
  ctx.fillStyle = "#f2c29b";
  ctx.beginPath();
  ctx.arc(x, baseY - s * 1.52 + bob, s * 0.3, 0, Math.PI * 2);
  ctx.fill();
  if (girl) {
    ctx.fillStyle = "#ff5da2";
    ctx.beginPath();
    ctx.arc(x, baseY - s * 1.58 + bob, s * 0.32, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    // ponytail
    roundRect(ctx, x - s * 0.09, baseY - s * 1.62 + bob, s * 0.18, s * 0.62, s * 0.09);
    ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(x, baseY - s * 1.66 + bob, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(x, baseY - s * 1.56 + bob, s * 0.32, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    ctx.fillStyle = "#ff2e3f";
    roundRect(ctx, x - s * 0.34, baseY - s * 1.62 + bob, s * 0.68, s * 0.1, s * 0.05);
    ctx.fill();
  }
  ctx.restore();
}

function drawDrive(ctx: CanvasRenderingContext2D, W: number, H: number, w: World) {
  const horizon = H * 0.22;
  drawSkyline(ctx, W, H, horizon);
  // ground sides
  ctx.fillStyle = "#1c1233";
  ctx.fillRect(0, horizon, W, H - horizon);
  // road
  const roadX = W * 0.08;
  const roadW = W * 0.84;
  ctx.fillStyle = "#241b3d";
  ctx.fillRect(roadX, horizon, roadW, H - horizon);
  ctx.fillStyle = "#ff2d95";
  ctx.fillRect(roadX, horizon, W * 0.012, H - horizon);
  ctx.fillRect(roadX + roadW - W * 0.012, horizon, W * 0.012, H - horizon);
  // moving lane dashes
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (const lane of [0.36, 0.64]) {
    for (let i = -1; i < 8; i++) {
      const y = horizon + (((i + w.roadOff) / 8) * (H - horizon));
      ctx.fillRect(lane * W - W * 0.008, y, W * 0.016, H * 0.045);
    }
  }
  for (const item of w.items) drawRoadItem(ctx, W, H, item, w.time);
  drawPlayerCar(ctx, W, H, w);
}

function drawRoadItem(ctx: CanvasRenderingContext2D, W: number, H: number, item: RoadItem, time: number) {
  const x = item.x * W;
  const y = item.y * H;
  const s = W * 0.17;
  if (item.kind === "cash") {
    const bob = Math.sin(time * 5 + item.x * 9) * H * 0.006;
    ctx.fillStyle = "#14532d";
    roundRect(ctx, x - s * 0.34, y - s * 0.3 + bob, s * 0.68, s * 0.6, s * 0.14);
    ctx.fill();
    ctx.fillStyle = "#2ee6a8";
    ctx.font = `900 ${s * 0.5}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("$", x, y + s * 0.18 + bob);
    ctx.strokeStyle = "#2ee6a8";
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.arc(x, y + bob, s * 0.46, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  if (item.kind === "barrier") {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? "#f8fafc" : "#ff8a1f";
      ctx.fillRect(x - s * 0.6 + i * s * 0.3, y - s * 0.16, s * 0.3, s * 0.32);
    }
    ctx.fillStyle = "#334155";
    ctx.fillRect(x - s * 0.55, y + s * 0.16, s * 0.12, s * 0.22);
    ctx.fillRect(x + s * 0.43, y + s * 0.16, s * 0.12, s * 0.22);
    return;
  }
  // police car top view facing down
  drawCarTop(ctx, x, y, s, "#f8fafc", "#111827");
  const flash = Math.sin(time * 14) > 0;
  ctx.fillStyle = flash ? "#ff2e3f" : "#7f1d1d";
  roundRect(ctx, x - s * 0.3, y - s * 0.1, s * 0.28, s * 0.2, s * 0.05);
  ctx.fill();
  ctx.fillStyle = flash ? "#1d4ed8" : "#38bdf8";
  roundRect(ctx, x + s * 0.02, y - s * 0.1, s * 0.28, s * 0.2, s * 0.05);
  ctx.fill();
}

function drawPlayerCar(ctx: CanvasRenderingContext2D, W: number, H: number, w: World) {
  const x = w.playerX * W;
  const y = H * 0.86;
  const s = W * 0.19;
  ctx.save();
  if (w.invuln > 0 && Math.sin(w.time * 30) > 0) ctx.globalAlpha = 0.5;
  if (w.boost) {
    // nitro flames
    for (const dx of [-0.22, 0.22]) {
      const grad = ctx.createLinearGradient(0, y + s * 0.7, 0, y + s * 1.5);
      grad.addColorStop(0, "#2de2e6");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x + dx * s - s * 0.09, y + s * 0.72);
      ctx.lineTo(x + dx * s + s * 0.09, y + s * 0.72);
      ctx.lineTo(x + dx * s, y + s * (1.25 + Math.random() * 0.35));
      ctx.closePath();
      ctx.fill();
    }
  }
  drawCarTop(ctx, x, y, s, w.hero === "girl" ? "#ec4899" : "#2563eb", "#0f172a");
  ctx.restore();
}

function drawCarTop(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, body: string, dark: string) {
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.72, s * 0.5, s * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dark;
  for (const [dx, dy] of [[-0.48, -0.5], [0.48, -0.5], [-0.48, 0.5], [0.48, 0.5]] as const) {
    roundRect(ctx, x + dx * s - s * 0.09, y + dy * s - s * 0.16, s * 0.18, s * 0.32, s * 0.06);
    ctx.fill();
  }
  ctx.fillStyle = body;
  roundRect(ctx, x - s * 0.46, y - s * 0.78, s * 0.92, s * 1.56, s * 0.3);
  ctx.fill();
  ctx.fillStyle = "#bfe9ff";
  roundRect(ctx, x - s * 0.36, y - s * 0.42, s * 0.72, s * 0.34, s * 0.12);
  ctx.fill();
  ctx.fillStyle = dark;
  roundRect(ctx, x - s * 0.38, y - s * 0.02, s * 0.76, s * 0.52, s * 0.14);
  ctx.fill();
  ctx.fillStyle = "#bfe9ff";
  roundRect(ctx, x - s * 0.34, y + s * 0.54, s * 0.68, s * 0.2, s * 0.08);
  ctx.fill();
  ctx.fillStyle = "#ffe066";
  ctx.beginPath();
  ctx.arc(x - s * 0.3, y - s * 0.72, s * 0.08, 0, Math.PI * 2);
  ctx.arc(x + s * 0.3, y - s * 0.72, s * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ff2e3f";
  ctx.fillRect(x - s * 0.38, y + s * 0.72, s * 0.2, s * 0.07);
  ctx.fillRect(x + s * 0.18, y + s * 0.72, s * 0.2, s * 0.07);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
