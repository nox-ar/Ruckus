const STORE_ITEM_NAMES={'frame-gold':['Golden frame','Marco dorado','Moldura dourada','Золотая рамка'],'frame-rose':['Rose frame','Marco rosa','Moldura rosa','Розовая рамка'],'frame-neon':['Neon frame','Marco de neón','Moldura neon','Неоновая рамка'],'frame-violet':['Violet frame','Marco violeta','Moldura violeta','Фиолетовая рамка'],'frame-saudi':['Saudi frame','Marco saudí','Moldura saudita','Саудовская рамка'],'frame-fire':['Fire frame','Marco de fuego','Moldura de fogo','Огненная рамка'],'frame-crystal':['Violet crystal frame','Marco de cristal violeta','Moldura de cristal violeta','Фиолетовая хрустальная рамка'],'frame-spider':['Black spider frame','Marco de araña negra','Moldura de aranha preta','Рамка с чёрным пауком'],'frame-princess':['Pink princess frame','Marco de princesa rosa','Moldura de princesa rosa','Рамка розовой принцессы'],'frame-mooncat':['Moon cat frame','Marco de gato lunar','Moldura de gato lunar','Рамка лунного кота'],'frame-roses':['Roses frame','Marco de rosas','Moldura de rosas','Рамка с розами'],'frame-sleepyhead':['sleepyhead','sleepyhead','sleepyhead','sleepyhead'],'frame-ruckus-royal':['Royal Neon Ruckus frame','Marco Royal Neon Ruckus','Moldura Royal Neon Ruckus','Рамка Royal Neon Ruckus'],'frame-ruckus-wings':['Winged Neon Ruckus frame','Marco Neon Ruckus alado','Moldura Neon Ruckus alada','Крылатая рамка Neon Ruckus'],'frame-ruckus-diamond':['Diamond Neon Ruckus frame','Marco Diamond Neon Ruckus','Moldura Diamond Neon Ruckus','Алмазная рамка Neon Ruckus'],'style-gold':['Golden name','Nombre dorado','Nome dourado','Золотое имя'],'style-neon':['Neon name','Nombre de neón','Nome neon','Неоновое имя'],'style-rose':['Rose name','Nombre rosa','Nome rosa','Розовое имя'],'style-rainbow':['Rainbow name','Nombre arcoíris','Nome arco-íris','Радужное имя'],'bubble-sky':['Sky bubble','Burbuja celeste','Bolha céu','Небесный пузырь'],'bubble-rose':['Rose bubble','Burbuja rosa','Bolha rosa','Розовый пузырь'],'bubble-night':['Night bubble','Burbuja nocturna','Bolha noturna','Ночной пузырь'],'bubble-saudi':['Saudi bubble','Burbuja saudí','Bolha saudita','Саудовский пузырь'],'bubble-lightning':['Lightning bubble','Burbuja de rayo','Bolha de raio','Пузырь с молнией'],'bubble-bows':['Pink bows bubble','Burbuja de lazos rosas','Bolha de laços rosa','Пузырь с розовыми бантами'],'effect-sparkle':['Sparkle effect','Efecto destello','Efeito brilho','Эффект блёсток'],'effect-neon':['Neon effect','Efecto neón','Efeito neon','Неоновый эффект'],'effect-fire':['Fire effect','Efecto de fuego','Efeito de fogo','Огненный эффект'],'set-sky':['Sky set','Conjunto celeste','Conjunto céu','Небесный набор'],'set-royal':['Royal set','Conjunto real','Conjunto real','Королевский набор'],'frame-plus':['Exclusive Ruckus+ frame','Marco exclusivo Ruckus+','Moldura exclusiva Ruckus+','Эксклюзивная рамка Ruckus+'],'bubble-plus':['Exclusive Ruckus+ bubble','Burbuja exclusiva Ruckus+','Bolha exclusiva Ruckus+','Эксклюзивный пузырь Ruckus+']};

const STORE_REDESIGN_CSS=`
/* =====================================================================
   Ruckus Store Redesign — Unified, Theme-Adaptive, RTL/LTR Safe
   Uses Ruckus theme tokens (--at-*) with safe dark fallbacks.
   ===================================================================== */
:root{
  --rks-bg:var(--at-bg,#0c1324);
  --rks-surface:var(--at-surface,#141d33);
  --rks-surface2:var(--at-surface2,#1c2845);
  --rks-stage:color-mix(in srgb,var(--at-bg2,#0f172b) 72%,var(--at-surface2,#1e2c4d) 28%);
  --rks-text:var(--at-text,#f8fafc);
  --rks-muted:var(--at-muted,#9fb0cf);
  --rks-primary:var(--at-primary,var(--accent,#3b82f6));
  --rks-accent2:var(--at-accent2,#60a5fa);
  --rks-on-primary:var(--at-on-primary,#ffffff);
  --rks-border:color-mix(in srgb,var(--at-border,rgba(148,163,184,.22)) 80%,rgba(255,255,255,.1));
  --rks-glass:rgba(255,255,255,.06);
  --rks-glass-strong:rgba(255,255,255,.11);
  --rks-gold:#f5c542;
  --rks-gold-deep:#d99a08;
  --rks-gold-ink:#2c1d00;
  --rks-emerald:#10b981;
  --rks-emerald-bright:#34d399;
  --rks-rose:#f43f5e;
  --rks-radius-card:18px;
  --rks-radius-stage:13px;
  --rks-radius-btn:12px;
  --rks-shadow-card:0 8px 24px -10px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06);
  --rks-shadow-card-hover:0 12px 28px -10px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.11);
}
html[data-appearance="light"],
html[data-app-theme="pastel"],
html[data-app-theme="oasis"],
html[data-app-theme="paper"],
html[data-app-theme="trustblue"]{
  --rks-stage:color-mix(in srgb,var(--at-bg2,#eef2f9) 82%,var(--at-primary,#2563eb) 8%);
  --rks-glass:rgba(15,23,42,.04);
  --rks-glass-strong:rgba(15,23,42,.08);
  --rks-border:color-mix(in srgb,var(--at-border,rgba(15,23,42,.12)) 90%,transparent);
  --rks-shadow-card:0 6px 20px -10px rgba(15,23,42,.14),inset 0 1px 0 rgba(255,255,255,.7);
  --rks-shadow-card-hover:0 10px 24px -10px rgba(15,23,42,.2),inset 0 1px 0 rgba(255,255,255,.9);
}

/* Header */
body .store-head{
  display:flex;
  align-items:center;
  flex-wrap:nowrap;
  gap:8px;
  padding:calc(12px + var(--sat,0px)) 14px 8px;
  background:transparent;
}
body .store-title{
  margin-inline-end:auto;
  font-size:calc(23px*var(--fs,1));
  font-weight:900;
  letter-spacing:-.02em;
  color:var(--rks-text);
  line-height:1.15;
  white-space:nowrap;
}
body .wheel-mini{
  flex:none;
  order:0;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  height:44px;
  margin-top:0;
  padding-inline:14px;
  padding-block:0;
  border-radius:8px;
  border:1px solid var(--rks-border);
  background:var(--rks-surface2);
  color:var(--rks-text);
  font-size:calc(12.5px*var(--fs,1));
  font-weight:800;
  cursor:pointer;
  box-shadow:0 4px 12px -6px rgba(0,0,0,.35);
  transition:transform .16s ease,border-color .16s ease,background .16s ease;
  white-space:nowrap;
}
body .wheel-mini:hover{border-color:color-mix(in srgb,var(--rks-accent2) 55%,transparent)}
body .wheel-mini:active{transform:scale(.95)}
body .wheel-mini svg{
  width:18px;
  height:18px;
  color:var(--rks-accent2);
  flex:none;
}
body .store-balance{
  flex:none;
  display:inline-flex;
  align-items:center;
  gap:6px;
  height:44px;
  padding-inline:9px 13px;
  padding-block:0;
  border-radius:8px;
  border:1px solid color-mix(in srgb,var(--rks-gold) 42%,var(--rks-border));
  background:linear-gradient(135deg,color-mix(in srgb,var(--rks-primary) 26%,var(--rks-surface2)),var(--rks-surface2));
  color:var(--rks-text);
  font-size:calc(13.5px*var(--fs,1));
  font-weight:900;
  font-variant-numeric:tabular-nums;
  cursor:pointer;
  box-shadow:0 4px 14px -6px rgba(0,0,0,.4);
  transition:transform .16s ease,filter .16s ease;
  white-space:nowrap;
}
body .store-balance:active{transform:scale(.95)}
body .store-balance img{
  width:24px;
  height:24px;
  border-radius:50%;
  object-fit:cover;
  box-shadow:0 0 0 1.5px color-mix(in srgb,var(--rks-gold) 65%,transparent);
  flex:none;
}
body .store-balance .sb-plus{border-radius:8px}
body .store-head-avatar{
  flex:none;
  background:none;
  border:0;
  padding:0;
  cursor:pointer;
  border-radius:50%;
  line-height:0;
  box-shadow:0 0 0 2px color-mix(in srgb,var(--rks-accent2) 38%,transparent);
  transition:transform .16s ease;
}
body .store-head-avatar:active{transform:scale(.94)}
@media (max-width:345px){
  body .wheel-mini span{display:none}
  body .wheel-mini{width:44px;padding-inline:0}
}

/* Segmented 5-Tab Navigation Bar */
body .store-cats{
  display:flex;
  align-items:stretch;
  gap:5px;
  margin:8px 14px 14px;
  padding:5px;
  border-radius:16px;
  background:color-mix(in srgb,var(--rks-surface) 92%,transparent);
  border:1px solid var(--rks-border);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.04),0 6px 18px -12px rgba(0,0,0,.45);
  overflow-x:auto;
  scrollbar-width:none;
  justify-content:space-between;
}
body .store-cats::-webkit-scrollbar{display:none}
body .store-cat{
  flex:1 0 auto;
  min-width:58px;
  display:flex;
  flex-direction:row;
  align-items:center;
  justify-content:center;
  gap:4px;
  padding:9px 8px;
  border-radius:12px;
  border:1px solid transparent;
  background:transparent;
  color:var(--rks-muted);
  font-size:calc(12.5px*var(--fs,1));
  font-weight:800;
  cursor:pointer;
  position:relative;
  white-space:nowrap;
  transition:background .18s ease,color .18s ease,box-shadow .18s ease,transform .14s ease;
}
body .store-cat .sc-tile{
  display:none;
}
body .store-cat .sc-dot{
  width:6px;
  height:6px;
  border-radius:50%;
  background:var(--sc,var(--rks-accent2));
  opacity:.55;
  flex:none;
  transition:opacity .18s ease,transform .18s ease,background .18s ease;
}
body .store-cat:active{transform:scale(.96)}
body .store-cat.on{
  background:linear-gradient(135deg,var(--rks-primary),color-mix(in srgb,var(--rks-primary) 72%,var(--rks-accent2)));
  color:var(--rks-on-primary);
  border-color:rgba(255,255,255,.16);
  box-shadow:0 6px 16px -6px color-mix(in srgb,var(--rks-primary) 70%,transparent),inset 0 1px 0 rgba(255,255,255,.22);
}
body .store-cat.on .sc-dot{
  background:currentColor;
  opacity:.95;
  transform:scale(1.1);
}
body .store-cat.on::after{display:none}
@media (max-width:410px){
  body .store-cat{padding:8px 6px;font-size:calc(12px*var(--fs,1));min-width:0}
  body .store-cat .sc-dot{display:none}
}

/* Grid Container */
body .store-grid2{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:12px;
  padding-inline:14px;
  padding-block:2px 8px;
  align-items:stretch;
}
@media (min-width:640px) and (orientation:portrait) and (pointer:coarse) and (hover:none){
  body .store-grid2{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding-inline:18px}
}
body .store-empty{
  grid-column:1 / -1;
  text-align:center;
  padding:48px 18px;
  color:var(--rks-muted);
  background:var(--rks-surface);
  border:1px dashed var(--rks-border);
  border-radius:var(--rks-radius-card);
  font-weight:700;
  font-size:calc(14px*var(--fs,1));
}

/* =====================================================================
   UNIFIED Card System (Frames, Bubbles, Sets, Effects, Styles, Plain)
   ===================================================================== */
html[data-app-theme] body .store-card,
html[data-appearance="light"] body .store-card,
body .store-card,
body .store-card.frame-card{
  display:flex;
  flex-direction:column;
  background:linear-gradient(180deg,color-mix(in srgb,var(--rks-surface2) 45%,var(--rks-surface)),var(--rks-surface));
  border:1px solid var(--rks-border);
  border-radius:var(--rks-radius-card);
  padding:8px 8px 10px;
  position:relative;
  text-align:start;
  min-width:0;
  max-width:100%;
  overflow:hidden;
  box-shadow:var(--rks-shadow-card);
  transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease;
}
body .store-card.frame-card{cursor:pointer}
body .store-card:hover{
  border-color:color-mix(in srgb,var(--rks-accent2) 42%,var(--rks-border));
  box-shadow:var(--rks-shadow-card-hover);
}
body .store-card.frame-card:active{transform:scale(.982)}

/* Equipped Card Highlight */
html[data-app-theme] body .store-card.sel,
body .store-card.sel{
  outline:none;
  border-color:color-mix(in srgb,var(--rks-emerald) 85%,transparent);
  box-shadow:0 0 0 1px color-mix(in srgb,var(--rks-emerald) 45%,transparent),0 10px 26px -10px color-mix(in srgb,var(--rks-emerald) 45%,transparent),inset 0 1px 0 rgba(52,211,153,.22);
}

/* Unified Preview Stage across ALL tabs */
html[data-appearance="light"] body .store-preview,
html[data-appearance="light"] body .frame-preview,
body .store-preview,
body .frame-preview{
  background:
    radial-gradient(circle at 50% 44%,color-mix(in srgb,var(--rks-accent2) 16%,transparent),transparent 66%),
    var(--rks-stage);
  border:1px solid color-mix(in srgb,var(--rks-border) 75%,transparent);
  border-radius:var(--rks-radius-stage);
  min-height:134px;
  width:100%;
  min-width:0;
  max-width:100%;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  position:relative;
  padding:22px 8px 14px;
  overflow:hidden;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.05);
}
body .store-card.sel .store-preview,
body .store-card.sel .frame-preview{
  background:
    radial-gradient(circle at 50% 44%,color-mix(in srgb,var(--rks-emerald) 20%,transparent),transparent 68%),
    var(--rks-stage);
  border-color:color-mix(in srgb,var(--rks-emerald) 30%,var(--rks-border));
}
body .store-preview>*{max-width:100%}
body .store-preview .bubble{
  max-width:100%;
  overflow-wrap:normal;
  word-break:keep-all;
  white-space:normal;
  text-align:center;
  box-shadow:0 6px 16px -8px rgba(0,0,0,.45);
}
body .store-preview-set{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:6px;
  width:100%;
}
body .store-preview-set .bubble{
  margin-top:2px!important;
  font-size:calc(12.5px*var(--fs,1))!important;
  padding:6px 12px!important;
}
body .store-preview-effect{
  font-size:calc(20px*var(--fs,1));
  font-weight:900;
  padding:14px 8px;
  text-align:center;
  word-break:break-word;
}

/* Unified NEW Badge (Arabic/localized glass pill) */
body .store-new,
body .frame-new-pill{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  background:linear-gradient(135deg,#10b981,#34d399);
  color:#042419;
  font-size:calc(10px*var(--fs,1));
  font-weight:900;
  letter-spacing:.02em;
  line-height:1;
  border-radius:999px;
  padding:4px 9px;
  box-shadow:0 4px 12px -4px rgba(16,185,129,.65);
}
body .store-preview .store-new,
body .frame-preview .store-new{
  position:absolute;
  top:8px;
  inset-inline-start:8px;
  z-index:3;
  max-width:calc(100% - 56px);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}

/* Unified Favorite Heart Button */
body .store-fav,
body .frame-heart-btn{
  position:absolute;
  top:7px;
  inset-inline-end:7px;
  width:32px;
  height:32px;
  min-width:32px;
  min-height:32px;
  border-radius:50%;
  background:rgba(10,16,32,.52);
  backdrop-filter:blur(8px);
  -webkit-backdrop-filter:blur(8px);
  border:1px solid rgba(255,255,255,.18);
  color:#f1f5f9;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  cursor:pointer;
  z-index:3;
  padding:0;
  transition:transform .16s ease,background .16s ease,color .16s ease,border-color .16s ease;
}
html[data-appearance="light"] body .store-fav,
html[data-appearance="light"] body .frame-heart-btn{
  background:rgba(255,255,255,.82);
  border-color:rgba(15,23,42,.12);
  color:#475569;
}
body .store-fav:active,
body .frame-heart-btn:active{transform:scale(.88)}
body .store-fav.on,
body .frame-heart-btn.on{
  color:#fb7185;
  background:rgba(244,63,94,.2);
  border-color:rgba(244,63,94,.5);
}
html[data-appearance="light"] body .store-fav.on,
html[data-appearance="light"] body .frame-heart-btn.on{
  color:#e11d48;
  background:rgba(244,63,94,.12);
  border-color:rgba(244,63,94,.38);
}

/* Card Typography (Clean 2-line clamp, zero harsh truncation) */
body .store-card-body{
  display:flex;
  flex-direction:column;
  flex:1 1 auto;
  padding-inline:5px;
  padding-top:9px;
  min-width:0;
}
body .store-card-name,
body .frame-card-name{
  display:-webkit-box;
  -webkit-box-orient:vertical;
  -webkit-line-clamp:2;
  overflow:hidden;
  white-space:normal;
  font-size:calc(13.2px*var(--fs,1));
  font-weight:900;
  line-height:1.36;
  color:var(--rks-text);
  margin:0;
  min-height:calc(1.34em * 1);
  overflow-wrap:anywhere;
}
body .store-card-name .plus-badge,
body .frame-card-name .plus-badge{
  display:inline-flex;
  vertical-align:middle;
  margin-inline-start:3px;
}
body .store-card-kind,
body .frame-card-kind{
  color:var(--rks-muted);
  font-size:calc(11.3px*var(--fs,1));
  font-weight:600;
  margin-top:3px;
  line-height:1.25;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
body .store-card-creator{
  display:inline-flex;
  align-items:center;
  flex-wrap:nowrap;
  gap:4px;
  max-width:100%;
  margin-top:5px;
  padding:3px 7px;
  border-radius:8px;
  background:var(--rks-glass);
  border:1px solid var(--rks-border);
  color:var(--rks-muted);
  font-size:calc(10px*var(--fs,1));
  font-weight:700;
  line-height:1.25;
  white-space:nowrap;
  overflow:hidden;
  align-self:flex-start;
}
body .store-card-creator span[dir="ltr"]{
  color:var(--rks-text);
  font-weight:800;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  min-width:0;
  flex:1 1 auto;
}

/* Unified Card Footer Action Bar */
body .store-price-row,
body .store-card-foot{
  display:flex;
  align-items:center;
  gap:6px;
  margin-top:auto;
  padding-top:10px;
  width:100%;
  min-width:0;
}

/* Buy / Price Button (Unified across Frames, Bubbles, Sets, Effects!) */
body .store-buy-full,
body .frame-price-btn{
  width:100%;
  min-height:40px;
  padding:6px 7px;
  border-radius:var(--rks-radius-btn);
  border:1px solid rgba(255,255,255,.14);
  background:linear-gradient(135deg,var(--rks-primary),color-mix(in srgb,var(--rks-primary) 72%,var(--rks-accent2)));
  color:var(--rks-on-primary);
  font-family:inherit;
  font-size:calc(13px*var(--fs,1));
  font-weight:900;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:5px;
  cursor:pointer;
  box-shadow:0 6px 14px -8px color-mix(in srgb,var(--rks-primary) 80%,transparent),inset 0 1px 0 rgba(255,255,255,.18);
  transition:transform .14s ease,filter .14s ease;
  text-decoration:none;
}
body .store-buy-full:active,
body .frame-price-btn:active{transform:scale(.97)}
body .store-buy-full:hover{filter:brightness(1.06)}

/* Ruckus+ Gold Price / Locked Variant */
body .store-buy-full.is-plus{
  background:linear-gradient(135deg,#ffd34d,#f5a800);
  color:var(--rks-gold-ink);
  border-color:rgba(255,245,190,.6);
  box-shadow:0 6px 16px -8px rgba(245,197,66,.65);
}
/* Equip Owned Variant */
body .store-buy-full.is-equip{
  background:var(--rks-surface2);
  color:var(--rks-text);
  border-color:color-mix(in srgb,var(--rks-accent2) 45%,var(--rks-border));
  box-shadow:none;
}
body .store-buy-full.is-equip:hover{
  background:color-mix(in srgb,var(--rks-primary) 22%,var(--rks-surface2));
  border-color:color-mix(in srgb,var(--rks-primary) 60%,transparent);
}

/* Price Pill internals (crisp high-contrast R+ badge + coin + strikethrough) */
body .rks-price-cluster{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:3px 5px;
  max-width:100%;
  font-variant-numeric:tabular-nums;
}
body .rks-price-cluster>*{flex:none}
body .rks-coin{
  width:20px;
  height:20px;
  border-radius:50%;
  object-fit:cover;
  box-shadow:0 0 0 1px rgba(255,240,180,.45);
  flex:none;
}
body .rks-price-now{
  font-size:calc(13.5px*var(--fs,1));
  font-weight:900;
  line-height:1;
}
body .rks-price-old{
  font-size:calc(11.5px*var(--fs,1));
  font-weight:700;
  opacity:.72;
  text-decoration:line-through;
  line-height:1;
}
body .rks-plus-chip{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:20px;
  height:20px;
  border-radius:6px;
  background:linear-gradient(135deg,#ffe066,#f5b000);
  color:var(--rks-gold-ink);
  box-shadow:0 2px 6px rgba(0,0,0,.22);
  flex:none;
}
body .rks-plus-chip .splus,
body .rks-plus-chip svg{
  width:14px;
  height:14px;
  display:block;
}
body .store-card .plus-badge .splus,
body .store-card .plus-badge svg{
  width:14px;
  height:14px;
}

/* Unified Frame Inline Price Row (re-skinned to match cards) */
body .frame-price{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:5px;
  width:100%;
  font-variant-numeric:tabular-nums;
  color:var(--rks-text);
}
body .frame-price img{
  width:19px;
  height:19px;
  border-radius:50%;
  object-fit:cover;
}
body .rks-price-cluster s,
body .frame-price s{
  color:inherit;
  opacity:.78;
  font-size:calc(11.5px*var(--fs,1));
  font-weight:700;
  text-decoration-thickness:1.5px;
}
body .frame-price b{
  font-size:calc(13.8px*var(--fs,1));
  font-weight:900;
}

/* Owned / Equipped Full Pill */
body .store-owned-full,
body .store-owned{
  width:100%;
  min-height:40px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:5px;
  border-radius:var(--rks-radius-btn);
  background:color-mix(in srgb,var(--rks-emerald) 16%,transparent);
  border:1px solid color-mix(in srgb,var(--rks-emerald) 45%,transparent);
  color:var(--rks-emerald-bright);
  font-size:calc(13px*var(--fs,1));
  font-weight:900;
  padding:6px 10px;
}
html[data-appearance="light"] body .store-owned-full,
html[data-appearance="light"] body .store-owned{
  color:#047857;
  background:rgba(16,185,129,.12);
}
body .frame-owned{
  color:var(--rks-emerald-bright);
  font-weight:900;
}
html[data-appearance="light"] body .frame-owned{color:#047857}

/* Free Plain Card Footer (No frame / Basic bubble) */
body .store-free{
  flex:1 1 auto;
  min-height:40px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  border-radius:var(--rks-radius-btn);
  background:var(--rks-glass-strong);
  border:1px solid var(--rks-border);
  color:var(--rks-text);
  font-size:calc(13px*var(--fs,1));
  font-weight:800;
  padding-inline:10px;
}
body .store-buy{
  margin-inline-start:0;
  flex:none;
  width:40px;
  height:40px;
  min-width:40px;
  min-height:40px;
  border-radius:var(--rks-radius-btn);
  border:1px solid color-mix(in srgb,var(--rks-emerald) 55%,transparent);
  background:linear-gradient(135deg,#10b981,#059669);
  color:#fff;
  font-size:calc(20px*var(--fs,1));
  font-weight:900;
  line-height:1;
  cursor:pointer;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  padding:0;
  box-shadow:0 6px 14px -8px rgba(16,185,129,.65);
  transition:transform .14s ease,filter .14s ease;
}
body .store-buy:active{transform:scale(.93)}

/* Footer Brand Mark */
body .rks-store-foot{
  text-align:center;
  margin:18px 14px 26px;
  font-size:calc(12px*var(--fs,1));
  font-weight:800;
  letter-spacing:.08em;
  color:var(--rks-muted);
  opacity:.65;
}

/* =====================================================================
   Frame / Bubble / Item Preview Bottom Sheet
   High-specificity overrides defeat Ruckus's global white .sheet rules
   so the sheet always matches the active store surface & theme tokens.
   ===================================================================== */
html body #sheetWrap .sheet.frame-preview-sheet,
html[data-app-theme] body #sheetWrap .sheet.frame-preview-sheet,
html body .sheet.frame-preview-sheet,
html[data-app-theme] body .sheet.frame-preview-sheet,
html body .frame-preview-sheet{
  background:linear-gradient(180deg,color-mix(in srgb,var(--rks-surface2) 48%,var(--rks-surface)),var(--rks-surface))!important;
  color:var(--rks-text)!important;
  border:1px solid var(--rks-border)!important;
  border-bottom:0!important;
  border-radius:26px 26px 0 0!important;
  padding:10px 18px calc(20px + env(safe-area-inset-bottom,0px))!important;
  box-shadow:0 -18px 48px rgba(0,0,0,.58),inset 0 1px 0 rgba(255,255,255,.08)!important;
  text-align:start!important;
  overflow-x:hidden!important;
}
html[data-appearance="light"] body #sheetWrap .sheet.frame-preview-sheet,
html[data-appearance="light"] body .sheet.frame-preview-sheet{
  background:var(--rks-surface,#ffffff)!important;
  color:var(--rks-text,#1b1830)!important;
  box-shadow:0 -16px 42px rgba(15,23,42,.18)!important;
}
html body .sheet.frame-preview-sheet .ip-grab,
html body .frame-preview-sheet .ip-grab{
  width:42px!important;
  height:4px!important;
  border-radius:999px!important;
  background:color-mix(in srgb,var(--rks-muted) 42%,transparent)!important;
  margin:2px auto 14px!important;
  display:block!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-head,
html body .frame-sheet-head{
  display:flex!important;
  align-items:center!important;
  justify-content:space-between!important;
  gap:10px!important;
  margin-bottom:14px!important;
  font-size:calc(16.5px*var(--fs,1))!important;
  color:var(--rks-text)!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-head b,
html body .frame-sheet-head b{
  color:var(--rks-text)!important;
  font-weight:900!important;
  letter-spacing:-.01em!important;
}
html body .sheet.frame-preview-sheet .ip-x,
html body .frame-preview-sheet .ip-x{
  width:34px!important;
  height:34px!important;
  border-radius:50%!important;
  border:1px solid var(--rks-border)!important;
  background:var(--rks-glass-strong)!important;
  color:var(--rks-text)!important;
  font-size:calc(14px*var(--fs,1))!important;
  font-weight:800!important;
  cursor:pointer!important;
  display:inline-flex!important;
  align-items:center!important;
  justify-content:center!important;
  padding:0!important;
  flex:none!important;
  transition:transform .14s ease,background .14s ease!important;
}
html body .sheet.frame-preview-sheet .ip-x:active{transform:scale(.92)!important}
html body .sheet.frame-preview-sheet .frame-sheet-preview,
html body .frame-sheet-preview{
  position:relative!important;
  display:flex!important;
  flex-direction:column!important;
  align-items:center!important;
  justify-content:center!important;
  min-height:212px!important;
  padding:38px 18px 28px!important;
  border-radius:20px!important;
  background:
    radial-gradient(circle at 50% 48%,color-mix(in srgb,var(--rks-accent2) 26%,transparent),transparent 64%),
    var(--rks-stage)!important;
  border:1px solid var(--rks-border)!important;
  margin-bottom:16px!important;
  overflow:hidden!important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 10px 26px -14px rgba(0,0,0,.55)!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-preview.is-equipped{
  border-color:color-mix(in srgb,var(--rks-emerald) 45%,var(--rks-border))!important;
  background:
    radial-gradient(circle at 50% 48%,color-mix(in srgb,var(--rks-emerald) 24%,transparent),transparent 66%),
    var(--rks-stage)!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-preview .bubble{
  font-size:calc(18px*var(--fs,1))!important;
  padding:15px 26px!important;
  max-width:100%!important;
  box-shadow:0 12px 30px -10px rgba(0,0,0,.5)!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-preview .store-preview-effect{
  font-size:calc(28px*var(--fs,1))!important;
  padding:18px 12px!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-preview-label,
html body .frame-sheet-preview-label{
  position:absolute!important;
  top:11px!important;
  inset-inline-start:12px!important;
  left:auto!important;
  transform:none!important;
  font-size:calc(11px*var(--fs,1))!important;
  font-weight:800!important;
  color:var(--rks-text)!important;
  opacity:.82!important;
  background:rgba(10,16,32,.48)!important;
  backdrop-filter:blur(8px)!important;
  -webkit-backdrop-filter:blur(8px)!important;
  padding:4px 10px!important;
  border-radius:999px!important;
  border:1px solid rgba(255,255,255,.14)!important;
  line-height:1.1!important;
}
html[data-appearance="light"] body .sheet.frame-preview-sheet .frame-sheet-preview-label{
  background:rgba(255,255,255,.85)!important;
  border-color:rgba(15,23,42,.12)!important;
  color:#334155!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-meta{
  display:flex!important;
  align-items:center!important;
  justify-content:space-between!important;
  gap:8px!important;
  margin-bottom:6px!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-kind,
html body .frame-sheet-kind{
  display:inline-flex!important;
  align-items:center!important;
  gap:5px!important;
  font-size:calc(12px*var(--fs,1))!important;
  font-weight:800!important;
  color:var(--rks-accent2)!important;
  margin:0!important;
}
html body .sheet.frame-preview-sheet .frame-new-pill,
html body .frame-new-pill{
  display:inline-flex!important;
  align-items:center!important;
  justify-content:center!important;
  background:linear-gradient(135deg,#10b981,#34d399)!important;
  color:#042419!important;
  font-size:calc(10.5px*var(--fs,1))!important;
  font-weight:900!important;
  line-height:1!important;
  border-radius:999px!important;
  padding:5px 10px!important;
  box-shadow:0 4px 12px -4px rgba(16,185,129,.65)!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-name,
html body .frame-sheet-name{
  font-size:calc(22px*var(--fs,1))!important;
  font-weight:900!important;
  color:var(--rks-text)!important;
  line-height:1.3!important;
  margin:0 0 6px!important;
  word-break:break-word!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-name .plus-badge{
  display:inline-flex!important;
  vertical-align:middle!important;
  margin-inline-start:6px!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-desc,
html body .frame-sheet-desc{
  font-size:calc(13.8px*var(--fs,1))!important;
  line-height:1.65!important;
  color:var(--rks-muted)!important;
  margin:0 0 12px!important;
}
html body .sheet.frame-preview-sheet .frame-creator-pill,
html body .frame-creator-pill{
  display:inline-flex!important;
  align-items:center!important;
  gap:8px!important;
  max-width:100%!important;
  padding:5px 12px 5px 8px!important;
  border-radius:999px!important;
  background:var(--rks-glass-strong)!important;
  border:1px solid var(--rks-border)!important;
  color:var(--rks-text)!important;
  font-size:calc(12.5px*var(--fs,1))!important;
  font-weight:700!important;
  margin:2px 0 4px!important;
  cursor:pointer!important;
  transition:border-color .14s ease,background .14s ease!important;
}
html body .sheet.frame-preview-sheet .frame-creator-pill b[dir="ltr"]{
  color:var(--rks-text)!important;
  font-weight:800!important;
}
html body .sheet.frame-preview-sheet .frame-creator-pill:hover{
  border-color:color-mix(in srgb,var(--rks-accent2) 55%,var(--rks-border))!important;
}
html body .sheet.frame-preview-sheet .frame-creator-arrow,
html body .frame-creator-arrow{
  color:var(--rks-muted)!important;
  font-size:calc(17px*var(--fs,1))!important;
  line-height:1!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-foot,
html body .frame-sheet-foot{
  display:flex!important;
  align-items:center!important;
  gap:8px!important;
  margin-top:16px!important;
  padding-top:14px!important;
  border-top:1px solid var(--rks-border)!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-price,
html body .frame-sheet-price{
  display:flex!important;
  flex-direction:column!important;
  align-items:flex-start!important;
  margin-inline-end:auto!important;
  min-width:0!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-price small,
html body .frame-sheet-price small{
  font-size:calc(11px*var(--fs,1))!important;
  font-weight:700!important;
  color:var(--rks-muted)!important;
  margin-bottom:3px!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-price .frame-price{
  justify-content:flex-start!important;
  width:auto!important;
  color:var(--rks-text)!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-price .rks-price-cluster{
  flex-wrap:nowrap!important;
  gap:4px!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-price .rks-price-now{
  color:var(--rks-text)!important;
  font-size:calc(15px*var(--fs,1))!important;
}
html body .sheet.frame-preview-sheet .frame-sheet-price s{
  color:var(--rks-muted)!important;
  opacity:.85!important;
  font-size:calc(12px*var(--fs,1))!important;
}
html body .sheet.frame-preview-sheet .frame-heart,
html body .sheet.frame-preview-sheet .frame-share,
html body .frame-heart,
html body .frame-share{
  flex:none!important;
  width:42px!important;
  height:42px!important;
  border-radius:13px!important;
  border:1px solid var(--rks-border)!important;
  background:var(--rks-glass-strong)!important;
  color:var(--rks-text)!important;
  display:inline-flex!important;
  align-items:center!important;
  justify-content:center!important;
  cursor:pointer!important;
  padding:0!important;
  transition:transform .14s ease,border-color .14s ease,color .14s ease,background .14s ease!important;
}
html body .sheet.frame-preview-sheet .frame-heart svg,
html body .sheet.frame-preview-sheet .frame-share svg{
  color:currentColor!important;
}
html body .sheet.frame-preview-sheet .frame-heart.on,
html body .frame-heart.on{
  color:#fb7185!important;
  border-color:rgba(244,63,94,.5)!important;
  background:rgba(244,63,94,.18)!important;
}
html[data-appearance="light"] body .sheet.frame-preview-sheet .frame-heart.on{
  color:#e11d48!important;
  background:rgba(244,63,94,.12)!important;
}
html body .sheet.frame-preview-sheet .frame-heart:active,
html body .sheet.frame-preview-sheet .frame-share:active{transform:scale(.93)!important}
html body .sheet.frame-preview-sheet .frame-buy,
html body .frame-buy{
  flex:none!important;
  min-height:44px!important;
  padding:10px 18px!important;
  border-radius:14px!important;
  border:1px solid rgba(255,255,255,.16)!important;
  background:linear-gradient(135deg,#10b981,#059669)!important;
  color:#ffffff!important;
  font-family:inherit!important;
  font-size:calc(14px*var(--fs,1))!important;
  font-weight:900!important;
  display:inline-flex!important;
  align-items:center!important;
  justify-content:center!important;
  gap:6px!important;
  cursor:pointer!important;
  white-space:nowrap!important;
  box-shadow:0 8px 20px -8px rgba(16,185,129,.78),inset 0 1px 0 rgba(255,255,255,.22)!important;
  transition:transform .14s ease,filter .14s ease!important;
}
html body .sheet.frame-preview-sheet .frame-buy svg,
html body .frame-buy svg{
  color:currentColor!important;
  stroke:currentColor!important;
  flex:none!important;
}
html body .sheet.frame-preview-sheet .frame-buy.is-plus{
  background:linear-gradient(135deg,#ffd34d,#f5a800)!important;
  color:#2c1d00!important;
  border-color:rgba(255,245,190,.65)!important;
  box-shadow:0 8px 20px -8px rgba(245,197,66,.72)!important;
}
html body .sheet.frame-preview-sheet .frame-buy:active:not(:disabled){transform:scale(.96)!important}
html body .sheet.frame-preview-sheet .frame-buy:disabled{
  background:color-mix(in srgb,var(--rks-emerald) 18%,transparent)!important;
  color:var(--rks-emerald-bright)!important;
  border-color:color-mix(in srgb,var(--rks-emerald) 48%,transparent)!important;
  box-shadow:none!important;
  opacity:1!important;
  cursor:default!important;
}
@media (max-width:355px){
  html body .sheet.frame-preview-sheet .frame-sheet-foot{flex-wrap:wrap!important}
  html body .sheet.frame-preview-sheet .frame-buy{flex:1 1 100%!important;margin-top:4px!important}
}

/* =====================================================================
   Lucky Wheel Page Refresh
   ===================================================================== */
body .wheel-page{
  min-height:100vh;
  padding-bottom:32px;
  background:radial-gradient(circle at 50% 24%,color-mix(in srgb,var(--rks-primary) 26%,transparent),transparent 56%),var(--rks-bg);
  color:var(--rks-text);
}
body .wheel-disc{
  box-shadow:0 0 0 6px var(--rks-surface2),0 0 0 8px var(--rks-border),0 22px 50px -12px rgba(0,0,0,.65);
}
body .wheel-hub{
  box-shadow:0 0 0 4px var(--rks-surface),0 10px 24px rgba(0,0,0,.5);
}
body .wheel-prize{
  background:var(--rks-surface);
  border:1px solid var(--rks-border);
  border-radius:12px;
  color:var(--rks-text);
}
body .wheel-status{
  color:var(--rks-muted);
}
body .wheel-pending{
  border-radius:14px;
  border:1px solid color-mix(in srgb,var(--rks-gold) 55%,transparent);
  background:color-mix(in srgb,var(--rks-gold) 16%,var(--rks-surface));
  color:var(--rks-text);
  font-weight:800;
}

/* Ruckus+ Sheet Polish */
body .plus-sheet{
  color:var(--rks-text);
}
body .plus-sheet .plus-feat{
  border-radius:12px;
  border:1px solid var(--rks-border);
  background:var(--rks-glass);
}
body .plus-sheet .plus-cancel{
  color:var(--rks-muted);
}

/* Contrast fixes: theme rules in index.html (html[data-app-theme] .store-cat.on)
   outranked the redesign and painted the active tab label in the primary
   colour on the primary gradient. These selectors win in every theme and
   use each theme's on-primary ink (white on the blue/pink/violet themes,
   dark ink on the light yellow/green ones). */
html body .store-cats .store-cat.on,
html[data-app-theme] body .store-cats .store-cat.on{
  /* Slightly deepened gradient: white ink clears 4.5:1 at both ends in
     every theme (coral was 4.18 on flat primary, 3.44 at the light end),
     and dark ink on the light themes stays above 4.6:1. */
  background:linear-gradient(135deg,color-mix(in srgb,var(--rks-primary) 90%,#000),color-mix(in srgb,color-mix(in srgb,var(--rks-primary) 72%,var(--rks-accent2)) 85%,#000));
  color:var(--rks-on-primary);
  border-color:color-mix(in srgb,var(--rks-on-primary) 65%,transparent);
  box-shadow:0 6px 16px -6px color-mix(in srgb,var(--rks-primary) 70%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--rks-on-primary) 45%,transparent);
}
html body .store-cats .store-cat.on span{color:inherit}
html body .store-cats .store-cat.on .sc-dot{background:currentColor;opacity:.95}
html body .store-buy-full,html[data-app-theme] body .store-buy-full{color:var(--rks-on-primary)}
html body .store-buy-full.is-plus{color:var(--rks-gold-ink)}
html body .store-buy-full.is-equip{color:var(--rks-text)}
/* R+ mark is gold strokes; on the gold chip it vanished. Dark ink instead. */
body .rks-plus-chip .splus path{stroke:var(--rks-gold-ink)}
body .rks-price-old{opacity:.9}
body .rks-price-cluster s,body .frame-price s{opacity:.9}
body .store-card-creator{color:color-mix(in srgb,var(--rks-text) 78%,var(--rks-muted))}
body .rks-store-foot{opacity:.85}
/* Card vs preview stage surfaces were ~1.1:1 apart, so moving between
   items barely showed. Clearer accent-tinted edges separate them. */
body .store-card,body .store-card.frame-card{border-color:color-mix(in srgb,var(--rks-accent2) 32%,var(--rks-border))}
body .store-preview,body .frame-preview{border-color:color-mix(in srgb,var(--rks-accent2) 42%,var(--rks-border))}

/* Reduced motion */
@media (prefers-reduced-motion: reduce){
  body .store-card,body .store-cat,body .wheel-mini,body .store-balance,
  body .store-fav,body .frame-heart-btn,body .store-buy-full,body .store-buy{
    transition:none!important;
  }
}
`;

function injectStoreRedesignStyles(){
  if(typeof document==='undefined')return;
  let el=document.getElementById('rk-store-redesign-css');
  if(!el){
    el=document.createElement('style');
    el.id='rk-store-redesign-css';
    el.textContent=STORE_REDESIGN_CSS;
    (document.head||document.documentElement).appendChild(el);
  }else if(el.textContent!==STORE_REDESIGN_CSS){
    el.textContent=STORE_REDESIGN_CSS;
  }
}
injectStoreRedesignStyles();

/* Guest store preview uses the owner's public Nox profile picture as the
   demo avatar inside frames (owner-approved 2026-12-28). The picture is
   already public to guests via search/profile; no other account data. */
const GUEST_STORE_DEMO={name:'Nox',username:'@nox',avatar:'/nox-avatar.webp?v=1',color:'#7c5cff',accent:'#7c5cff',plus:true,appBadge:true,owned:[],coins:0,frame:'',bubble:'',effect:'',nameStyle:''};

function storeItemName(i){const n=i&&STORE_ITEM_NAMES[i.id];return n?L(i.name,n[0],n[1],n[2],n[3]):(i&&i.name!=null?i.name:'');}
function storeFavs(){try{return new Set(JSON.parse(localStorage.getItem('saudiminoStoreFavs')||'[]'));}catch(e){return new Set();}}
function toggleStoreFav(id){if(!me){guestGoAuth('signup');return;}const f=storeFavs();if(f.has(id))f.delete(id);else f.add(id);
  try{localStorage.setItem('saudiminoStoreFavs',JSON.stringify([...f]));}catch(e){}
  renderStore(storeCid);}
function openCommunityStore(cid){storeCid=cid;renderStore(cid);}

/* Unified price chip helper (used by both frame cards/sheet and unified cards) */
function framePriceHtml(i){
  if(!i||!Number.isFinite(+i.price))return '';
  const plusPrice=Number.isFinite(+i.plusPrice)?+i.plusPrice:Math.round(i.price*0.7);
  if(i.price===0)return `<b>${L('مجاني','Free','Gratis','Grátis','Бесплатно')}</b>`;
  return `<span class="rks-price-cluster"><span class="rks-plus-chip" title="Ruckus+">${plusMark()}</span><b class="rks-price-now">${plusPrice}</b><img decoding="async" class="rks-coin" src="${RIYAL_COIN}" alt=""><s>${i.price}</s></span>`;
}
function toggleFrameFav(id,btn){
  if(!me){guestGoAuth('signup');return;}
  const f=storeFavs();if(f.has(id))f.delete(id);else f.add(id);
  try{localStorage.setItem('saudiminoStoreFavs',JSON.stringify([...f]));}catch(e){}
  if(btn){btn.classList.toggle('on',f.has(id));btn.innerHTML=icon(f.has(id)?'heart':'heart-o',17);}
  if(me)renderStore(storeCid);
}
function openFrameCreator(uid){closeSheet();openGlobalProfile(uid);}
async function buyFrameFromSheet(id){
  if(!me){guestGoAuth('signup');return;}
  try{const d=await post('/api/store/buy',{itemId:id});me=d.user;
    toast(L('تم الشراء والتجهيز','Bought and equipped','Comprado y equipado','Comprado e equipado','Куплено и экипировано'));closeSheet();renderStore(storeCid);}
  catch(e){toast(e.message);}
}
function frameShareUrl(id){return location.origin+'/#frame/'+encodeURIComponent(id);}
async function shareFrame(id){
  await ensureCatalog('store');
  const i=(boot.store||[]).find(x=>x.id===id);if(!i)return;
  const url=frameShareUrl(id),title=storeItemName(i);
  if(navigator.share){try{await navigator.share({title,text:title,url});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  if(navigator.clipboard){try{await navigator.clipboard.writeText(url);toast(L('تم نسخ رابط الإطار','Frame link copied','Enlace del marco copiado','Link da moldura copiado','Ссылка на рамку скопирована'));return;}catch(e){}}
  toast(url);
}
async function openFrameLink(id){await ensureCatalog('store');const i=(boot.store||[]).find(x=>x.id===id);storeTab=!i||i.kind==='frame'?'Frames':i.kind==='bubble'?'Bubbles':i.kind==='set'?'Sets':'Effects';await renderStore(null);openFrameSheet(id);}
function openFrameSheet(id){
  injectStoreRedesignStyles();
  const i=(boot.store||[]).find(x=>x.id===id);if(!i)return;
  const guest=!me;
  const isFrame=!i.kind||i.kind==='frame';
  const owned=!guest&&me.owned.includes(i.id),locked=i.plus&&(guest||!me.plus);
  const eq=!guest&&(i.kind==='frame'?me.frame===i.id:i.kind==='bubble'?me.bubble===i.id
    :i.kind==='effect'?me.effect===i.id:i.kind==='style'?me.nameStyle===i.id
    :i.kind==='set'?Boolean(i.parts&&me.frame===i.parts.frame&&me.bubble===i.parts.bubble&&me.nameStyle===i.parts.style)
    :me.frame===i.id);
  const fav=storeFavs().has(i.id);
  const kindText=({frame:L('إطار أفتار','Avatar frame','Marco de avatar','Moldura de avatar','Рамка аватара'),bubble:L('فقاعة شات','Chat bubble','Burbuja de chat','Bolha de chat','Пузырь чата'),
    set:L('مجموعة كاملة','Full set','Conjunto completo','Conjunto completo','Полный набор'),effect:L('تأثير اسم','Name effect','Efecto de nombre','Efeito de nome','Эффект имени'),style:L('أسلوب اسم','Nick style','Estilo de nombre','Estilo de nome','Стиль имени')}[i.kind]||L('إطار أفتار','Avatar frame','Marco de avatar','Moldura de avatar','Рамка аватара'));
  const previewHtml=isFrame
    ?avatar({...(guest?GUEST_STORE_DEMO:me),frame:i.id,frameLocal:'',plus:true},120,'',{noDot:true})
    :i.kind==='bubble'
    ?`<div class="bubble" style="display:inline-block;font-size:calc(18px*var(--fs,1));padding:15px 26px;${i.css}">${L('أهلًا!','Hello!','¡Hola!','Olá!','Привет!')}</div>`
    :i.kind==='set'
    ?`<div class="store-preview-set">${avatar({...(guest?GUEST_STORE_DEMO:me),frame:i.parts.frame},76,'margin:0 auto',{noDot:true})}
      <div class="bubble" style="display:inline-block;${bubbleCss(i.parts.bubble)}">${L('مجموعة كاملة','Full set','Conjunto completo','Conjunto completo','Полный набор')}</div>
      <div style="font-size:calc(16px*var(--fs,1));font-weight:900;${styleCss(i.parts.style)};${effectCss(i.parts.effect)}">${esc(guest?'Nox':me.name)}</div></div>`
    :`<div class="store-preview-effect" style="${i.css}">${esc(guest?'Nox':me.name)}</div>`;
  const creator=i.creator?(!guest&&i.creatorUser
    ?`<button type="button" class="frame-creator-pill" onclick="openFrameCreator(${i.creatorUser.id})">${avatar({...i.creatorUser,frame:'',frameLocal:'none'},24)}<span>${L('صانع الإطار','Created by','Creado por','Criado por','Создатель')} <b dir="ltr">@${esc(i.creatorUser.username)}</b></span><span class="frame-creator-arrow">›</span></button>`
    :`<span class="frame-creator-pill">${L('صانع الإطار','Created by','Creado por','Criado por','Создатель')} <b dir="ltr">@${esc(i.creator)}</b></span>`):'';
  const buyBtn=guest
    ?`<button type="button" class="frame-buy" onclick="guestGoAuth('signup')">${icon('store',17)} ${L('شراء','Buy','Comprar','Comprar','Купить')}</button>`
    :locked
    ?`<button type="button" class="frame-buy is-plus" onclick="openPlusSheet()">${L('حصري Ruckus+','Ruckus+ exclusive','Exclusivo Ruckus+','Exclusivo Ruckus+','Эксклюзив Ruckus+')}</button>`
    :owned?(eq?`<button type="button" class="frame-buy" disabled>✓ ${L('مجهّز','Equipped','Equipado','Equipado','Экипировано')}</button>`
      :`<button type="button" class="frame-buy" onclick="buyFrameFromSheet('${i.id}')">${L('تجهيز','Equip','Equipar','Equipar','Экипировать')}</button>`)
    :i.price===0
    ?`<button type="button" class="frame-buy" onclick="buyFrameFromSheet('${i.id}')">${L('مجاني','Free','Gratis','Grátis','Бесплатно')}</button>`
    :`<button type="button" class="frame-buy" onclick="buyFrameFromSheet('${i.id}')">${icon('store',17)} ${L('شراء','Buy','Comprar','Comprar','Купить')}</button>`;
  openSheet(`<div class="ip-grab"></div>
   <div class="frame-sheet-head"><b>${kindText}</b>
    <button type="button" class="ip-x" aria-label="${L('إغلاق','Close','Cerrar','Fechar','Закрыть')}" onclick="closeSheet()">✕</button></div>
   <div class="frame-sheet-preview${eq?' is-equipped':''}"><span class="frame-sheet-preview-label">${L('معاينة','Preview','Vista previa','Prévia','Предпросмотр')}</span>
    ${previewHtml}</div>
   <div class="frame-sheet-meta">
    <div class="frame-sheet-kind">◎ ${kindText}</div>
    ${i.exclusive||i.featured?`<span class="frame-new-pill">${L('جديد','New','Nuevo','Novo','Новое')}</span>`:''}
   </div>
   <div class="frame-sheet-name" data-no-i18n>${esc(storeItemName(i))}${i.plus?' <span class="plus-badge" title="Ruckus+">'+plusMark()+'</span>':''}</div>
   ${i.desc?`<p class="frame-sheet-desc">${esc(L(i.desc,i.descEn||i.desc))}</p>`:''}
   ${creator}
   <div class="frame-sheet-foot">
    <div class="frame-sheet-price"><small>${L('السعر','Price','Precio','Preço','Цена')}</small><span class="frame-price">${framePriceHtml(i)}</span></div>
    <button type="button" class="frame-heart${fav?' on':''}" aria-label="${L('المفضلة','Favorite','Favorito','Favorito','Избранное')}" onclick="toggleFrameFav('${i.id}',this)">${icon(fav?'heart':'heart-o',18)}</button>
    <button type="button" class="frame-share" aria-label="${L('مشاركة الإطار','Share frame','Compartir marco','Compartilhar moldura','Поделиться рамкой')}" title="${L('مشاركة الإطار','Share frame','Compartir marco','Compartilhar moldura','Поделиться рамкой')}" onclick="shareFrame('${i.id}')">${icon('share',18)}</button>
    ${buyBtn}
   </div>`,'frame-preview-sheet');
}

/* Plain (free) cards open the same unified sheet as every other card. */
function openPlainStoreSheet(which){
  injectStoreRedesignStyles();
  const isFrame=which==='frame-none';
  const guest=!me,self=guest?GUEST_STORE_DEMO:me;
  const eq=isFrame?!self.frame:!self.bubble;
  const kindText=isFrame?L('إطار أفتار','Avatar frame','Marco de avatar','Moldura de avatar','Рамка аватара'):L('فقاعة شات','Chat bubble','Burbuja de chat','Bolha de chat','Пузырь чата');
  const name=isFrame?L('بدون إطار','No frame','Sin marco','Sem moldura','Без рамки'):L('الفقاعة الأساسية','Basic bubble','Burbuja básica','Bolha básica','Базовый пузырь');
  const previewHtml=isFrame
    ?avatar({...self,frame:'',frameLocal:'none'},120,'',{noDot:true})
    :`<div class="bubble basic-bubble" style="display:inline-block;font-size:calc(18px*var(--fs,1));padding:15px 26px">${L('أهلًا!','Hello!','¡Hola!','Olá!','Привет!')}</div>`;
  openSheet(`<div class="ip-grab"></div>
   <div class="frame-sheet-head"><b>${kindText}</b>
    <button type="button" class="ip-x" aria-label="${L('إغلاق','Close','Cerrar','Fechar','Закрыть')}" onclick="closeSheet()">✕</button></div>
   <div class="frame-sheet-preview${eq?' is-equipped':''}"><span class="frame-sheet-preview-label">${L('معاينة','Preview','Vista previa','Prévia','Предпросмотр')}</span>
    ${previewHtml}</div>
   <div class="frame-sheet-meta"><div class="frame-sheet-kind">◎ ${kindText}</div></div>
   <div class="frame-sheet-name" data-no-i18n>${name}</div>
   <div class="frame-sheet-foot">
    <div class="frame-sheet-price"><small>${L('السعر','Price','Precio','Preço','Цена')}</small><span class="frame-price"><b>${L('مجاني','Free','Gratis','Grátis','Бесплатно')}</b></span></div>
    ${guest?`<button type="button" class="frame-buy" onclick="guestGoAuth('signup')">${icon('store',17)} ${L('شراء','Buy','Comprar','Comprar','Купить')}</button>`
      :eq?`<button type="button" class="frame-buy" disabled>✓ ${L('مجهّز','Equipped','Equipado','Equipado','Экипировано')}</button>`
      :`<button type="button" class="frame-buy" onclick="closeSheet();${isFrame?'removeGlobalFrame()':'removeGlobalBubble()'}">${L('تجهيز','Equip','Equipar','Equipar','Экипировать')}</button>`}
   </div>`,'frame-preview-sheet');
}

async function renderStore(cid=null,embed=false){
  injectStoreRedesignStyles();
  const guest=!me,self=guest?GUEST_STORE_DEMO:me;
  if(cid&&!guest)storeCid=cid;
  if(guest)storeCid=null;
  if(storeTab==='Featured')storeTab='Exclusive';
  if(!guest&&isCommunityLocked()&&storeCid!==lockedCommunityId){guardGlobalNavigation();return openCommunity(lockedCommunityId,commTab||'trend',true);}
  if(!embed)await refreshBoot();
  await ensureCatalog('store');
  if(!embed){syncGlobalNav();recordScreen(storeCid?{type:'store',cid:storeCid}:{type:'tab',tab:'store'});}
  const favs=storeFavs();
  const equipped=i=>i.kind==='frame'?self.frame===i.id:i.kind==='bubble'?self.bubble===i.id
    :i.kind==='effect'?self.effect===i.id:i.kind==='style'?self.nameStyle===i.id
    :i.kind==='set'&&i.parts&&self.frame===i.parts.frame&&self.bubble===i.parts.bubble&&self.nameStyle===i.parts.style;
  const kindLabel=i=>({frame:L('إطار أفتار','Avatar frame','Marco de avatar','Moldura de avatar','Рамка аватара'),bubble:L('فقاعة شات','Chat bubble','Burbuja de chat','Bolha de chat','Пузырь чата'),
    set:L('مجموعة كاملة','Full set','Conjunto completo','Conjunto completo','Полный набор'),effect:L('تأثير اسم','Name effect','Efecto de nombre','Efeito de nome','Эффект имени'),style:L('أسلوب اسم','Nick style','Estilo de nombre','Estilo de nome','Стиль имени')}[i.kind]||'');
  const preview=i=>{
    if(i.kind==='frame')return avatar({...self,frame:i.id,frameLocal:'',plus:true},78,(i.img||i.trial)?'margin:8px auto':'margin:0 auto',{noDot:true});
    if(i.kind==='bubble')return `<div class="bubble" style="display:inline-block;font-size:calc(15px*var(--fs,1));padding:11px 18px;${i.css}">${L('أهلًا!','Hello!','¡Hola!','Olá!','Привет!')}</div>`;
    if(i.kind==='set')return `<div class="store-preview-set">${avatar({...self,frame:i.parts.frame},60,'margin:0 auto',{noDot:true})}
      <div class="bubble" style="display:inline-block;${bubbleCss(i.parts.bubble)}">${L('مجموعة كاملة','Full set','Conjunto completo','Conjunto completo','Полный набор')}</div>
      <div style="font-size:calc(14px*var(--fs,1));font-weight:900;${styleCss(i.parts.style)};${effectCss(i.parts.effect)}">${esc(self.name)}</div></div>`;
    return `<div class="store-preview-effect" style="${i.css}">${esc(self.name)}</div>`;
  };
  const cell=i=>{
    const owned=self.owned.includes(i.id),locked=i.plus&&!self.plus,eq=equipped(i);
    const fav=favs.has(i.id);
    const badge=(i.exclusive||i.featured)?`<span class="store-new">${L('جديد','New','Nuevo','Novo','Новое')}</span>`:'';
    const creatorHtml=i.creator?`<div class="store-card-creator" dir="auto">${L('صانع الإطار','Frame creator','Creador del marco','Criador da moldura','Создатель рамки')} <span dir="ltr">@${esc(i.creator)}</span></div>`:'';
    if(i.kind==='frame'){
      const frameAction=locked
        ?`<button type="button" class="store-buy-full is-plus" onclick="event.stopPropagation();openPlusSheet()">${L('حصري Ruckus+','Ruckus+ exclusive','Exclusivo Ruckus+','Exclusivo Ruckus+','Эксклюзив Ruckus+')}</button>`
        :owned
        ?(eq?`<span class="store-owned-full">✓ ${L('مجهّز','Equipped','Equipado','Equipado','Экипировано')}</span>`
          :`<button type="button" class="store-buy-full is-equip" onclick="event.stopPropagation();buyFrameFromSheet('${i.id}')">${L('مملوك — تجهيز','Owned — equip','Tuyo — equipar','Seu — equipar','В собственности — экипировать')}</button>`)
        :`<button type="button" class="store-buy-full" onclick="event.stopPropagation();openFrameSheet('${i.id}')">${framePriceHtml(i)}</button>`;
      return `<div class="store-card frame-card${eq?' sel':''}" onclick="openFrameSheet('${i.id}')">
        <div class="frame-preview">${badge}
          <button type="button" class="frame-heart-btn${fav?' on':''}" aria-label="${L('المفضلة','Favorite','Favorito','Favorito','Избранное')}" onclick="event.stopPropagation();toggleFrameFav('${i.id}',this)">${icon(fav?'heart':'heart-o',16)}</button>
          ${avatar({...self,frame:i.id,frameLocal:'',plus:true},78,'',{noDot:true})}</div>
        <div class="store-card-body">
          <div class="frame-card-name" data-no-i18n>${esc(storeItemName(i))}${i.plus?' <span class="plus-badge" title="Ruckus+">'+plusMark()+'</span>':''}</div>
          <div class="frame-card-kind">${L('إطار أفتار','Avatar frame','Marco de avatar','Moldura de avatar','Рамка аватара')}</div>
          ${creatorHtml}
          <div class="store-price-row"><div class="frame-price">${frameAction}</div></div>
        </div>
      </div>`;
    }
    const plusPrice=i.plusPrice!==undefined?i.plusPrice:Math.round(i.price*0.7);
    const priceRow=locked
      ?`<button type="button" class="store-buy-full is-plus" onclick="event.stopPropagation();openPlusSheet()">${L('حصري Ruckus+','Ruckus+ exclusive','Exclusivo Ruckus+','Exclusivo Ruckus+','Эксклюзив Ruckus+')}</button>`
      :owned
      ?(eq?`<span class="store-owned-full">✓ ${L('مجهّز','Equipped','Equipado','Equipado','Экипировано')}</span>`
          :`<button type="button" class="store-buy-full is-equip" onclick="event.stopPropagation();buyEquip('${i.id}')">${L('مملوك — تجهيز','Owned — equip','Tuyo — equipar','Seu — equipar','В собственности — экипировать')}</button>`)
      :i.price===0
      ?`<button type="button" class="store-buy-full is-equip" onclick="event.stopPropagation();buyEquip('${i.id}')">${L('مجاني','Free','Gratis','Grátis','Бесплатно')}</button>`
      :`<button type="button" class="store-buy-full" onclick="event.stopPropagation();buyEquip('${i.id}')"><span class="rks-price-cluster"><span class="rks-plus-chip" title="Ruckus+">${plusMark()}</span><span class="rks-price-now">${plusPrice}</span><img decoding="async" class="rks-coin" src="${RIYAL_COIN}" alt=""><s class="rks-price-old">${i.price}</s></span></button>`;
    return `<div class="store-card${eq?' sel':''}" style="cursor:pointer" onclick="openFrameSheet('${i.id}')">
      <div class="store-preview">${badge}
        <button type="button" class="store-fav${fav?' on':''}" aria-label="${L('المفضلة','Favorite','Favorito','Favorito','Избранное')}" onclick="event.stopPropagation();toggleStoreFav('${i.id}')">${icon(fav?'heart':'heart-o',16)}</button>
        ${preview(i)}</div>
      <div class="store-card-body">
        <div class="store-card-name" data-no-i18n>${esc(storeItemName(i))}${i.plus?' <span class="plus-badge" title="Ruckus+">'+plusMark()+'</span>':''}</div>
        <div class="store-card-kind">${kindLabel(i)}</div>
        ${creatorHtml}
        <div class="store-price-row">${priceRow}</div>
      </div></div>`;
  };
  const plainCard=(previewHtml,name,kind,rowHtml,sel,which)=>`<div class="store-card${sel?' sel':''}" style="cursor:pointer" onclick="openPlainStoreSheet('${which}')">
      <div class="store-preview">${previewHtml}</div>
      <div class="store-card-body">
        <div class="store-card-name" data-no-i18n>${name}</div>
        <div class="store-card-kind">${kind}</div>
        <div class="store-price-row">${rowHtml}</div>
      </div></div>`;
  const visible=items=>items;
  const grid=items=>{const v=visible(items);
    return `<div class="store-grid2">${v.length?v.map(cell).join('')
      :`<div class="store-empty">${L('لا عناصر هنا بعد.','No items here yet.','Aún no hay artículos aquí.','Ainda não há itens aqui.','Здесь пока нет предметов.')}</div>`}</div>`;};
  const NEW_BUBBLES=['bubble-lightning','bubble-bows'];
  const byKind=k=>boot.store.filter(i=>i.kind===k&&!i.hidden)
    .sort((a,b)=>(NEW_BUBBLES.includes(b.id)?1:0)-(NEW_BUBBLES.includes(a.id)?1:0));
  let body='';
  if(storeTab==='Exclusive'){
    body=grid(boot.store.filter(i=>i.exclusive&&!i.hidden&&['frame','bubble','effect','style','set'].includes(i.kind))
      .sort((a,b)=>(NEW_BUBBLES.includes(b.id)?1:0)-(NEW_BUBBLES.includes(a.id)?1:0)));
  }else if(storeTab==='Frames'){
    body=`<div class="store-grid2">${plainCard(avatar({...self,frame:'',frameLocal:'none'},76,'margin:0 auto',{noDot:true}),
        L('بدون إطار','No frame','Sin marco','Sem moldura','Без рамки'),L('إطار أفتار','Avatar frame','Marco de avatar','Moldura de avatar','Рамка аватара'),
        !self.frame?`<span class="store-owned">✓ ${L('مجهّز','Equipped','Equipado','Equipado','Экипировано')}</span>`
          :`<span class="store-free">${L('مجاني','Free','Gratis','Grátis','Бесплатно')}</span><button class="store-buy" aria-label="${L('إزالة الإطار','Remove frame','Quitar marco','Remover moldura','Убрать рамку')}" onclick="event.stopPropagation();removeGlobalFrame()">+</button>`,!self.frame,'frame-none')}
      ${visible(byKind('frame')).map(cell).join('')}</div>`;
  }else if(storeTab==='Bubbles'){
    body=`<div class="store-grid2">${plainCard(`<div class="bubble basic-bubble" style="display:inline-block;font-size:calc(15px*var(--fs,1));padding:11px 18px">${L('أهلًا!','Hello!','¡Hola!','Olá!','Привет!')}</div>`,
        L('الفقاعة الأساسية','Basic bubble','Burbuja básica','Bolha básica','Базовый пузырь'),L('فقاعة شات','Chat bubble','Burbuja de chat','Bolha de chat','Пузырь чата'),
        !self.bubble?`<span class="store-owned">✓ ${L('مجهّز','Equipped','Equipado','Equipado','Экипировано')}</span>`
          :`<span class="store-free">${L('مجاني','Free','Gratis','Grátis','Бесплатно')}</span><button class="store-buy" aria-label="${L('استخدام الأساسية','Use basic','Usar la básica','Usar a básica','Использовать базовый')}" onclick="event.stopPropagation();removeGlobalBubble()">+</button>`,!self.bubble,'bubble-basic')}
      ${visible(byKind('bubble')).map(cell).join('')}</div>`;
  }else if(storeTab==='Sets'){
    body=grid(byKind('set'));
  }else{
    body=grid([...byKind('effect'),...byKind('style')]);
  }
  const cats=[['Exclusive','S',L('حصري','Exclusive','Exclusivo','Exclusivo','Эксклюзив'),'#8b5cf6'],
    ['Frames','<span class="sc-ring"></span>',L('إطارات','Frames','Marcos','Molduras','Рамки'),'#a78bfa'],
    ['Bubbles',icon('chat',22),L('فقاعات','Bubbles','Burbujas','Bolhas','Пузыри'),'#38bdf8'],
    ['Sets',icon('layers',22),L('مجموعات','Sets','Conjuntos','Conjuntos','Наборы'),'#2dd4bf'],
    ['Effects',icon('sparkles',22),L('تأثيرات','Effects','Efectos','Efeitos','Эффекты'),'#f472b6']];
  const storeHtml=(storeCid?`<div class="topbar"><button class="icon-btn" title="${L('رجوع للمجتمع','Back to community','Volver a la comunidad','Voltar à comunidade','Назад в сообщество')}" aria-label="${L('رجوع للمجتمع','Back to community','Volver a la comunidad','Voltar à comunidade','Назад в сообщество')}" onclick="navBack()">${icon('back',20)}</button>
  <b class="grow" style="font-size:calc(16px*var(--fs,1))">${L('متجر المجتمع','Community store','Tienda de la comunidad','Loja da comunidade','Магазин сообщества')}</b>
  <button type="button" title="${L('بروفايلي','My profile','Mi perfil','Meu perfil','Мой профиль')}" aria-label="${L('بروفايلي','My profile','Mi perfil','Meu perfil','Мой профиль')}" onclick="openMemberProfile(${storeCid},me.id)" style="background:none;border:0;padding:0;cursor:pointer;flex:none">${avatar(self,30)}</button>
  <button class="icon-btn" title="${L('تنبيهات المجتمع','Community notifications','Notificaciones de la comunidad','Notificações da comunidade','Уведомления сообщества')}" onclick="openNotifications(${storeCid})">${icon('bell',18)}</button></div>`:'')+`
  <div class="store-head">
    <div class="store-title">${L('المتجر','Store','Tienda','Loja','Магазин')}</div>
    <button type="button" class="wheel-mini" title="${L('عجلة الحظ','Lucky wheel','Ruleta de la suerte','Roleta da sorte','Колесо удачи')}" aria-label="${L('عجلة الحظ','Lucky wheel','Ruleta de la suerte','Roleta da sorte','Колесо удачи')}" onclick="${guest?"guestGoAuth('signup')":'openWheel(storeCid)'}">${icon('wheel',20)}<span>${L('عجلة الحظ','Lucky wheel','Ruleta de la suerte','Roleta da sorte','Колесо удачи')}</span></button>
    <button type="button" class="store-balance" title="${L('محفظتي','My wallet','Mi billetera','Minha carteira','Мой кошелёк')}" aria-label="${L('فتح محفظة العملات','Open coin wallet','Abrir billetera','Abrir carteira de moedas','Открыть кошелёк монет')}" onclick="${guest?"guestGoAuth('signup')":`openWallet(${storeCid?`'community:${storeCid}'`:"'store'"})`}">
      <img decoding="async" src="${RIYAL_COIN}" alt=""><span>${Number(self.coins||0).toLocaleString(locale())}</span></button>
    ${storeCid?'':`<button type="button" class="store-head-avatar" title="${L('بروفايلي','My profile','Mi perfil','Meu perfil','Мой профиль')}" aria-label="${L('بروفايلي','My profile','Mi perfil','Meu perfil','Мой профиль')}" onclick="${guest?"guestGoAuth('signup')":'openGlobalProfile(me.id)'}">${avatar(self,34)}</button>`}
  </div>
  <div class="store-cats" role="tablist" aria-label="${L('أقسام المتجر','Store categories','Categorías de la tienda','Categorias da loja','Категории магазина')}">${cats.map(([t,glyph,label,color])=>`<button type="button" role="tab" aria-selected="${storeTab===t}" class="store-cat${storeTab===t?' on':''}" style="--sc:${color}" onclick="storeTab='${t}';${embed?'renderGuestExplore()':'renderStore(storeCid)'}"><span class="sc-dot" aria-hidden="true"></span><span class="sc-tile">${glyph}</span><span>${label}</span></button>`).join('')}</div>
  ${body}
  <p class="muted rks-store-foot">Ruckus</p>`;
  if(embed)return storeHtml;
  view.innerHTML=storeHtml;
}

function openPlusSheet(){
  if(!me){guestGoAuth('signup');return;}
  injectStoreRedesignStyles();
  const plan=(boot&&boot.plusPlan)||{price:500,days:30};
  const active=!!me.plus,until=+me.plusUntil||0;
  const canRenew=!active||until-Date.now()<=3*864e5,renewOpensAt=until-3*864e5;
  openSheet(`<div class="plus-sheet"><div class="plus-sheet-logo">${plusMark()}</div>
   <h3>${L('اشتراكي العالمي — Ruckus+','My global subscription — Ruckus+','Mi suscripción global — Ruckus+','Minha assinatura global — Ruckus+','Моя глобальная подписка — Ruckus+')}</h3>
   <p class="plus-status">${active?L('عضويتك فعّالة حتى','Your membership is active until','Tu membresía está activa hasta','Sua assinatura está ativa até','Ваша подписка активна до')+' '+new Date(until).toLocaleDateString(locale(),{dateStyle:'long'}):L('ما عندك اشتراك فعال حاليًا.','You don’t have an active subscription yet.','Aún no tienes una suscripción activa.','Você ainda não tem uma assinatura ativa.','У вас пока нет активной подписки.')}</p>
   <div class="plus-feats">
   <div class="plus-feat"><i></i>${L('شارة R+ ذهبية لامعة بجانب اسمك','Shiny golden R+ badge next to your name','Insignia R+ dorada brillante junto a tu nombre','Distintivo R+ dourado brilhante ao lado do seu nome','Блестящий золотой значок R+ рядом с вашим именем')}</div>
   <div class="plus-feat"><i></i>${L('إطار وفقاعة حصريان','Exclusive frame & bubble','Marco y burbuja exclusivos','Moldura e bolha exclusivas','Эксклюзивные рамка и пузырь')}</div>
   <div class="plus-feat"><i></i>${L('عجلة حظ يومية بجوائز ريالات وشعبية','Daily lucky wheel with coin and popularity prizes','Ruleta de la suerte diaria con premios de monedas y popularidad','Roleta da sorte diária com prêmios de moedas e popularidade','Ежедневное колесо удачи с призами монетами и популярностью')}</div></div>
   <p class="plus-price">${L('السعر:','Price:','Precio:','Preço:','Цена:')} ${plan.price} ${L('عملة','coins','monedas','moedas','монет')} ${isNativeAndroidApp()?'':L('أو 9.99 ريال بالبطاقة','or SAR 9.99 by card','o 9,99 SAR con tarjeta','ou 9,99 SAR no cartão','или 9,99 SAR картой')} ${L('لمدة','for','por','por','на')} ${plan.days} ${L('يومًا','days','días','dias','дней')}</p>
   ${isNativeAndroidApp()?'':`<p class="plus-note">${L('اختر: '+plan.price+' عملة من رصيدك، أو 9.99 ريال بالبطاقة.','Choose: '+plan.price+' coins from your balance, or SAR 9.99 by card.','Elige: '+plan.price+' monedas de tu saldo o 9,99 SAR con tarjeta.','Escolha: '+plan.price+' moedas do seu saldo ou 9,99 SAR no cartão.','Выберите: '+plan.price+' монет с баланса или 9,99 SAR картой.')}</p>`}
   ${active&&!canRenew?`<p class="plus-note">${L('التجديد يفتح بآخر 3 أيام قبل الانتهاء، من','Renewal opens in the last 3 days before expiry, from','La renovación se abre en los últimos 3 días antes de vencer, desde','A renovação abre nos últimos 3 dias antes de expirar, a partir de','Продление открывается в последние 3 дня перед истечением, с')} ${new Date(renewOpensAt).toLocaleDateString(locale(),{dateStyle:'long'})}</p>`:''}
   <button class="btn gold" style="width:100%" onclick="renewGlobalPlus(this)">${active?L('جدّد الاشتراك بـ'+plan.price+' عملة','Renew for '+plan.price+' coins','Renovar por '+plan.price+' monedas','Renovar por '+plan.price+' moedas','Продлить за '+plan.price+' монет'):L('اشترك الآن بـ'+plan.price+' عملة','Subscribe now for '+plan.price+' coins','Suscribirse ahora por '+plan.price+' monedas','Assinar agora por '+plan.price+' moedas','Подписаться сейчас за '+plan.price+' монет')}</button>
   ${isNativeAndroidApp()?'':`<button class="btn" style="width:100%;margin-top:9px;border-radius:12px;padding:14px;background:#111827;color:#fff" onclick="if(!plusRenewalBlocked())window.open('https://ruckusar.gumroad.com/l/ebatlc?wanted=true'+(me&&me.email?'&email='+encodeURIComponent(me.email):''),'_blank')">🔒 ${active?L('جدّد بالبطاقة — 9.99 ريال شهريًا','Renew by card — SAR 9.99/month','Renovar con tarjeta — 9,99 SAR/mes','Renovar no cartão — 9,99 SAR/mês','Продлить картой — 9,99 SAR/месяц'):L('اشترك بالبطاقة — 9.99 ريال شهريًا','Subscribe by card — SAR 9.99/month','Suscribirse con tarjeta — 9,99 SAR/mes','Assinar com cartão — 9,99 SAR/mês','Подписка картой — 9,99 SAR/месяц')}</button>
   <p class="plus-note">${L('دفع آمن وموثوق عبر Gumroad، بيانات بطاقتك ما تمر علينا. اكتب يوزرك عند الدفع.','Safe trusted checkout via Gumroad; your card details never pass through us. Enter your username at checkout.','Pago seguro y confiable vía Gumroad; los datos de tu tarjeta nunca pasan por nosotros. Escribe tu usuario al pagar.','Pagamento seguro e confiável via Gumroad; os dados do seu cartão nunca passam por nós. Digite seu usuário no pagamento.','Безопасная оплата через Gumroad; данные вашей карты не проходят через нас. Укажите имя пользователя при оплате.')}</p>`}
   <button class="plus-cancel" onclick="closeSheet()">${L('إلغاء','Cancel','Cancelar','Cancelar','Отмена')}</button></div>`);
}
function playPlusSparkle(){
  try{
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    const ctx=playPlusSparkle.ctx||(playPlusSparkle.ctx=new AC());
    if(ctx.state==='suspended')ctx.resume();
    const t0=ctx.currentTime+.02;
    [1318.5,1760,2217.5,2637,3520].forEach((f,i)=>{
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';o.frequency.value=f;
      const t=t0+i*.11;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.015);
      g.gain.exponentialRampToValueAtTime(.0001,t+.55);
      o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.6);
    });
  }catch(e){}
}
function showPlusCelebration(){
  document.querySelectorAll('.plus-celebrate').forEach(e=>e.remove());
  const el=document.createElement('div');el.className='plus-celebrate';
  el.setAttribute('role','dialog');el.setAttribute('aria-label','Ruckus+');
  let sparks='';
  for(let i=0;i<26;i++){const a=(i/26)*Math.PI*2,d=90+((i*53)%130);
    sparks+=`<span class="plus-spark" style="left:50%;top:42%;--dx:${Math.round(Math.cos(a)*d)}px;--dy:${Math.round(Math.sin(a)*d)}px;animation-delay:${(i%7)*.06}s"></span>`;}
  el.innerHTML=sparks+`<div class="plus-celebrate-logo">${plusMark()}</div>
   <div class="plus-celebrate-title">${L('تفعّلت عضوية Ruckus+','Ruckus+ activated','Ruckus+ activado','Ruckus+ ativado','Ruckus+ активирован')}</div>
   <div class="plus-celebrate-sub">${me.plusUntil?L('فعّالة حتى','Active until','Activa hasta','Ativa até','Активна до')+' '+new Date(me.plusUntil).toLocaleDateString(locale(),{dateStyle:'long'}):''}</div>`;
  el.onclick=()=>el.remove();
  document.body.appendChild(el);
  playPlusSparkle();
  setTimeout(()=>{if(el.isConnected)el.remove();},3200);
}
async function renewGlobalPlus(btn){
 if(plusRenewalBlocked()||plusBuyBusy)return;
 const plan=(boot&&boot.plusPlan)||{price:500,days:30};
 confirmPlusCoinBuy(plan,async()=>{
  if(plusBuyBusy)return;plusBuyBusy=true;
  const b=btn&&btn.isConnected?btn:document.querySelector('.plus-sheet .btn.gold');
  if(b)b.disabled=true;
  try{const d=await post('/api/store/plus');me=d.user;closeSheet();await openGlobalProfile(me.id);showPlusCelebration();}
  catch(e){toast(e.message);if(b&&b.isConnected)b.disabled=false;}
  finally{plusBuyBusy=false;}
 },()=>openPlusSheet());
}
async function buyEquip(itemId){
  if(!me){guestGoAuth('signup');return;}
  try{const d=await post('/api/store/buy',{itemId});me=d.user;toast(L('تم الشراء والتجهيز','Bought and equipped','Comprado y equipado','Comprado e equipado','Куплено и экипировано'));renderStore(storeCid);}
  catch(e){toast(e.message);}
}
async function removeGlobalFrame(){
  if(!me){guestGoAuth('signup');return;}
  try{const d=await post('/api/store/equip',{itemId:'',kind:'frame'});me=d.user;toast(L('أُزيل الإطار','Frame removed','Marco quitado','Moldura removida','Рамка убрана'));renderStore(storeCid);}
  catch(e){toast(e.message);}
}
async function removeGlobalBubble(){
  if(!me){guestGoAuth('signup');return;}
  try{const d=await post('/api/store/equip',{itemId:'',kind:'bubble'});me=d.user;toast(L('رجعت للفقاعة الأساسية','Back to the basic bubble','Volviste a la burbuja básica','Você voltou à bolha básica','Вы вернулись к базовому пузырю'));renderStore(storeCid);}
  catch(e){toast(e.message);}
}
let wheelState=null,wheelCid=null,wheelRotation=0,wheelSpinning=false;
const WHEEL_COLORS=['#1597e8','#22c55e','#f59e0b','#ec4899','#7c3aed','#0ea5a4','#e5484d','#f97316','#a855f7','#eab308'];
function wheelTickSound(){
  try{
    const ctx=wheelTickSound.ctx||(wheelTickSound.ctx=new (window.AudioContext||window.webkitAudioContext)());
    let t=ctx.currentTime;
    for(let i=0;i<22;i++){const o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=900-i*18;
      g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.045);
      o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.05);t+=.16+i*.012;}
    const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(660,t);
    o.frequency.exponentialRampToValueAtTime(1180,t+.35);g.gain.setValueAtTime(.06,t);
    g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.5);
  }catch(e){}
}
async function openWheel(cid=null){
  if(!me){guestGoAuth('signup');return;}
  injectStoreRedesignStyles();
  wheelCid=cid||storeCid||(isCommunityLocked()?lockedCommunityId:null);
  recordScreen({type:'wheel',cid:wheelCid});
  view.innerHTML=`<div class="wheel-page">${wheelHeaderHtml()}
    <p class="wheel-status">${L('جارٍ تحميل العجلة…','Loading the wheel…','Cargando la ruleta…','Carregando a roleta…','Загружаем колесо…')}</p></div>`;
  try{
    const d=await api('/api/store/wheel');
    wheelState=d.wheel;renderWheel('');
  }catch(e){toast(e.message);renderStore(wheelCid);}
}
const WHEEL_ORDER=['extra-spin','coins-50','rep-50','coins-1','coins-5','coins-10','coins-20','coins-100','rep-20','rep-double'];
let wheelCenterId='coins-50';
function wheelOrderedPrizes(w){
  const byId=Object.fromEntries(w.prizes.map(p=>[p.id,p]));
  const ordered=WHEEL_ORDER.map(id=>byId[id]).filter(Boolean);
  w.prizes.forEach(p=>{if(!ordered.includes(p))ordered.push(p);});
  return ordered;
}
function wheelPrizeClass(p){
  if(p.kind==='extra')return 'wp-gold';
  if(p.kind==='rep')return 'wp-purple';
  if(p.kind==='double')return 'wp-violet';
  if(p.amount>=50)return 'wp-red';
  if(p.amount>=20)return 'wp-pink';
  if(p.amount>=10)return 'wp-orange';
  if(p.amount>=5)return 'wp-green';
  return 'wp-blue';
}
function wheelPrizeInner(p){
  const label=L(p.label,p.labelEn);
  if(p.kind==='coins')return `<b>${p.amount===1?esc(label):p.amount}</b>${p.amount===1?'':`<span>${L('ريال','coins','monedas','moedas','монет')}</span>`}`;
  if(p.kind==='rep')return `<b>${p.amount}</b><span>${L('شعبية','popularity','popularidad','popularidade','популярности')}</span>`;
  return `<b class="wp-text">${esc(label)}</b>`;
}
function wheelHeaderHtml(){
  return `<div class="wheel-head">
    <button class="wheel-back" aria-label="${L('رجوع للمتجر','Back to store','Volver a la tienda','Voltar à loja','Назад в магазин')}" onclick="renderStore(wheelCid)">${icon('back',20)}</button>
    <b>${L('عجلة الحظ اليومية','Daily lucky wheel','Ruleta de la suerte diaria','Roleta da sorte diária','Ежедневное колесо удачи')}</b>
    <span class="wheel-coins">${icon('coins',26)}<b id="wheelCoins">${me.coins}</b></span></div>`;
}
function shareWheelLink(){return shareShortLink('/#wheel',L('عجلة الحظ اليومية','Daily lucky wheel','Ruleta de la suerte diaria','Roleta da sorte diária','Ежедневное колесо удачи'));}
function renderWheel(result,animateToId=null){
  const w=wheelState;if(!w)return;
  const prizes=wheelOrderedPrizes(w);
  const centerIdx=Math.max(0,prizes.findIndex(p=>p.id===(animateToId||wheelCenterId)));
  let reelItems,finalOffset=0;
  if(animateToId){
    const cycles=7;reelItems=[];
    for(let c=0;c<cycles;c++)reelItems.push(...prizes);
    reelItems.push(prizes[centerIdx]);
    finalOffset=(reelItems.length-2)*71;
  }else{
    reelItems=[prizes[(centerIdx-1+prizes.length)%prizes.length],prizes[centerIdx],prizes[(centerIdx+1)%prizes.length]];
  }
  const doubleLeft=w.repDoubleUntil>Date.now()?Math.ceil((w.repDoubleUntil-Date.now())/60000):0;
  const wheelComms=w.communities||[];
  const pending=w.pendingPrize;
  const wheelPicker=pending?`<button type="button" class="wheel-pending" onclick="openWheelClaim()">${L('عندك جائزة معلقة: ','Pending prize: ','Premio pendiente: ','Prêmio pendente: ','Ожидающий приз: ')}${esc(L(pending.label,pending.labelEn))} — ${L('اختر المجتمع','Choose community','Elegir comunidad','Escolher comunidade','Выбрать сообщество')}</button>`:'' ;
  const accents=['#38bdf8','#22c55e','#f59e0b','#ec4899','#f43f5e','#f97316','#a855f7','#14b8a6','#8b5cf6','#eab308'];
  view.innerHTML=`<div class="wheel-page">${wheelHeaderHtml()}
    <div class="wheel-slot"><span class="wheel-badge">R</span>
      <div class="wheel-slot-window">
        <div class="wheel-reel" id="wheelReel">${reelItems.map((p,i)=>`<div class="wheel-row ${wheelPrizeClass(p)} ${(!animateToId&&i===1)||(animateToId&&i===reelItems.length-2)?'is-center':''}">${wheelPrizeInner(p)}</div>`).join('')}</div>
        <span class="wheel-arrow start"></span><span class="wheel-arrow end"></span>
      </div>
    </div>
    <button class="wheel-spin" id="wheelSpinBtn" ${w.spinsAvailable&&!wheelSpinning?'':'disabled'} onclick="spinWheel()">${wheelSpinning?L('تلف…','Spinning…','Girando…','Girando…','Крутится…'):w.spinsAvailable?L('لفّ','Spin','Girar','Girar','Крутить'):L('بكرة','Tomorrow','Mañana','Amanhã','Завтра')} <span aria-hidden="true">↻</span></button>
    ${wheelPicker}
    <div class="wheel-result" id="wheelResult">${esc(result||'')}</div>
    <p class="wheel-status">${w.unlimited
      ?L('عجلة لانهائية لحساب المطور جرّب براحتك','Unlimited spins for the developer account','Giros ilimitados para la cuenta de desarrollador','Giros ilimitados para a conta de desenvolvedor','Безлимитные вращения для аккаунта разработчика')
      :w.spinsAvailable
      ?L('عندك '+w.spinsAvailable+' لفة متاحة'+(w.extraSpins?' (منها '+w.extraSpins+' إضافية)':''),'You have '+w.spinsAvailable+' spin(s) available'+(w.extraSpins?' ('+w.extraSpins+' extra)':''),'Tienes '+w.spinsAvailable+' giro(s) disponible(s)'+(w.extraSpins?' ('+w.extraSpins+' extra)':''),'Você tem '+w.spinsAvailable+' giro(s) disponível(is)'+(w.extraSpins?' ('+w.extraSpins+' extra)':''),'У вас доступно вращений: '+w.spinsAvailable+(w.extraSpins?' (из них дополнительных: '+w.extraSpins+')':''))
      :L('لفيت اليوم، ارجع بكرة للفة جديدة','You spun today — come back tomorrow','Ya giraste hoy: vuelve mañana para otro giro','Você já girou hoje — volte amanhã para girar de novo','Вы уже крутили сегодня — возвращайтесь завтра')}
      ${wheelComms.length?'<br>'+L('إذا طلعت لك جائزة شعبية بتختار مجتمعها بعد اللفة','If you win popularity you will pick its community after the spin','Si ganas popularidad, elegirás su comunidad después de girar','Se ganhar popularidade, você escolherá a comunidade depois de girar','Если выиграете популярность, после вращения выберете для неё сообщество'):L('ما انضميت لمجتمع بعد، جوائز الشعبية تتحول لريالات.','You have not joined a community yet; popularity prizes convert to coins.','Aún no te uniste a una comunidad; los premios de popularidad se convierten en monedas.','Você ainda não entrou em uma comunidade; prêmios de popularidade viram moedas.','Вы ещё не вступили в сообщество; призы популярности превращаются в монеты.')}
      ${doubleLeft?'<br>'+L('مضاعفة الشعبية شغالة، باقي '+doubleLeft+' دقيقة','Popularity x2 active, '+doubleLeft+' min left','Popularidad x2 activa, quedan '+doubleLeft+' min','Popularidade x2 ativa, restam '+doubleLeft+' min','Популярность x2 активна, осталось '+doubleLeft+' мин'):''}</p>
    <button type="button" class="wheel-share" onclick="shareWheelLink()">${icon('share',17)} ${L('مشاركة العجلة','Share the wheel','Compartir','Compartilhar','Поделиться колесом')}</button>
    <div class="wheel-prizes-head"><span>${prizes.length}</span><i></i><b>${L('الجوائز','Prizes','Premios','Prêmios','Призы')}</b></div>
    <div class="wheel-prizes">${prizes.map((p,i)=>`<div class="wheel-prize ${p.kind==='double'?'wide':''}" style="--wp-accent:${accents[i%accents.length]}">${wheelPrizeInner(p)}</div>`).join('')}</div>
  </div>`;
  if(animateToId){
    const reel=document.getElementById('wheelReel');
    const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(reel){reel.style.transition=reduced?'transform .6s ease':'transform 4.6s cubic-bezier(.12,.75,.08,1)';reel.style.transform='translateY(-'+finalOffset+'px)';}
    }));
  }
}
function openWheelClaim(){
  const w=wheelState;if(!w||!w.pendingPrize)return;
  const comms=w.communities||[];
  openSheet(`<div role="dialog" aria-modal="true" aria-label="${L('اختيار المجتمع','Choose community','Elegir comunidad','Escolher comunidade','Выбор сообщества')}" style="text-align:center">
    <div style="font-size:calc(34px*var(--fs,1))">🎉</div>
    <h3 style="margin:6px 0">${L('فزت بـ','You won ','Ganaste ','Você ganhou ','Вы выиграли ')}${esc(L(w.pendingPrize.label,w.pendingPrize.labelEn))}!</h3>
    <p class="muted" style="line-height:1.8">${L('اختر المجتمع اللي تنضاف له الجائزة','Choose the community this prize goes to','Elige la comunidad a la que va este premio','Escolha a comunidade que receberá este prêmio','Выберите сообщество, куда пойдёт этот приз')}</p>
    <div class="wheel-community-chips" style="margin:14px 0">${comms.map(c=>`<button type="button" class="wheel-community-chip" style="background:#7c3aed18;border-color:#7c3aed55;color:inherit" onclick="claimWheelPrize(${c.id})"><span class="wheel-community-logo">${c.logo?`<img decoding="async" src="${c.logo}" alt="">`:commIcon(c,32)}</span><span>${esc(c.name)}</span></button>`).join('')}</div>
    <button type="button" class="btn ghost" onclick="closeSheet()">${L('بعدين','Later','Después','Depois','Позже')}</button>
    <p class="muted" style="font-size:calc(12px*var(--fs,1));margin-top:8px">${L('جائزتك محفوظة وما تضيع لو أغلقت النافذة','Your prize is saved even if you close this','Tu premio está guardado aunque cierres esto','Seu prêmio está salvo mesmo se você fechar isto','Ваш приз сохранён, даже если вы закроете это окно')}</p></div>`);
}
async function claimWheelPrize(cid){
  try{
    const d=await post('/api/store/wheel/claim',{communityId:cid});
    wheelState=d.wheel;me.coins=d.coins;closeSheet();renderWheel(d.message);toast(d.message);if(d.pendingPrize)openWheelClaim();
  }catch(e){toast(e.message);}
}
async function spinWheel(){
  if(wheelSpinning||!wheelState||!wheelState.spinsAvailable)return;
  wheelSpinning=true;renderWheel('');
  let d;
  try{d=await post('/api/store/wheel/spin',{});}
  catch(e){wheelSpinning=false;toast(e.message);renderWheel('');return;}
  wheelCenterId=d.prize.id;renderWheel('',d.prize.id);wheelTickSound();
  const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(()=>{
    wheelSpinning=false;wheelState=d.wheel;me.coins=d.coins;
    renderWheel(d.message);toast(d.message);if(d.pendingPrize)openWheelClaim();
  },reduced?700:4750);
}
window.__storeChunk={renderStore,openCommunityStore,openPlusSheet,openWheel,showPlusCelebration,openFrameLink,openFrameSheet,shareFrame};
