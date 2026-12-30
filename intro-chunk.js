/* Drake intro (user-supplied app-intro, adapted): lazy chunk, loaded only
   when the launch coin flip picks it or from the developer test button.
   Images are static routes (/intro-*.webp); no external fonts/fetch. */
(function(){
var RK_LANG='ar';
var CSS=".ri-root,.ri-root *{box-sizing:border-box}\n.ri-root{font-family:inherit}\n.ri-root {\n    position: fixed;\n    inset: 0;\n    width: 100%;\n    height: 100%;\n    height: 100dvh;\n    overflow: hidden;\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    background: var(--bg-deep);\n    z-index: 10050;\n    transition: opacity 0.42s ease, visibility 0.42s ease;\n  }\n  .ri-root.is-dismissed {\n    opacity: 0;\n    visibility: hidden;\n    pointer-events: none;\n  }\n\n  .ri-bg-dark {\n    position: absolute;\n    inset: 0;\n    background:\n      radial-gradient(ellipse 88% 52% at 50% 24%, rgba(56, 86, 224, 0.24) 0%, rgba(22, 14, 54, 0) 68%),\n      radial-gradient(ellipse 76% 48% at 50% 80%, rgba(124, 58, 237, 0.16) 0%, rgba(11, 7, 30, 0) 70%),\n      linear-gradient(180deg, #0d0a26 0%, #0b071e 56%, #090519 100%);\n    pointer-events: none;\n  }\n\n  .ri-bg-purple {\n    position: absolute;\n    inset: 0;\n    opacity: 0;\n    background:\n      radial-gradient(circle at 50% 44%, rgba(216, 180, 254, 0.50) 0%, rgba(124, 58, 237, 0) 56%),\n      linear-gradient(180deg, #7e3af2 0%, #5b21b6 48%, #341174 100%);\n    pointer-events: none;\n    will-change: opacity;\n  }\n\n  .ri-orb {\n    position: absolute;\n    border-radius: 50%;\n    filter: blur(74px);\n    pointer-events: none;\n    will-change: transform, opacity;\n  }\n  .ri-orb-a {\n    width: 340px;\n    height: 340px;\n    top: -110px;\n    left: 50%;\n    transform: translateX(-50%);\n    background: radial-gradient(circle, rgba(59, 130, 246, 0.34) 0%, transparent 72%);\n  }\n  .ri-orb-b {\n    width: 360px;\n    height: 360px;\n    bottom: -60px;\n    left: 50%;\n    transform: translateX(-50%);\n    background: radial-gradient(circle, rgba(249, 115, 22, 0.16) 0%, rgba(139, 92, 246, 0.12) 45%, transparent 72%);\n  }\n  .ri-orb-c {\n    width: 280px;\n    height: 280px;\n    bottom: 24%;\n    left: -90px;\n    background: radial-gradient(circle, rgba(99, 102, 241, 0.20) 0%, transparent 72%);\n  }\n\n  .ri-stars {\n    position: absolute;\n    inset: 0;\n    pointer-events: none;\n    overflow: hidden;\n  }\n  .ri-star {\n    position: absolute;\n    border-radius: 50%;\n    background: #f3e8ff;\n    opacity: 0;\n    will-change: transform, opacity;\n  }\n\n  .ri-stage-band {\n    position: absolute;\n    left: 0;\n    right: 0;\n    top: 44%;\n    height: 1px;\n    background: linear-gradient(90deg, transparent 0%, rgba(196, 181, 253, 0.14) 50%, transparent 100%);\n    pointer-events: none;\n  }\n\n  .ri-stage {\n    position: relative;\n    width: min(100%, 460px);\n    height: 100%;\n    max-height: 980px;\n    display: flex;\n    flex-direction: column;\n    align-items: center;\n    justify-content: space-between;\n    padding: clamp(54px, 8.8vh, 92px) clamp(14px, 4vw, 28px) 0;\n    perspective: 1100px;\n    z-index: 2;\n  }\n\n  .ri-top {\n    position: relative;\n    width: 100%;\n    flex: 0 0 42%;\n    display: flex;\n    flex-direction: column;\n    align-items: center;\n    justify-content: center;\n    perspective: 1000px;\n  }\n\n  /* AMINO: Official blue squircle icon + crisp wordmark (mirrors Ruckus 1:1!) */\n  .ri-amino-wrap {\n    position: absolute;\n    display: flex;\n    flex-direction: column;\n    align-items: center;\n    justify-content: center;\n    gap: clamp(12px, 2vh, 18px);\n    transform-origin: center center;\n    will-change: transform, opacity, filter;\n    backface-visibility: hidden;\n  }\n  .ri-amino-aura {\n    position: absolute;\n    top: 40%;\n    left: 50%;\n    width: 240px;\n    height: 240px;\n    transform: translate(-50%, -50%);\n    border-radius: 50%;\n    background: radial-gradient(circle, rgba(14, 165, 233, 0.44) 0%, rgba(59, 130, 246, 0.18) 48%, transparent 74%);\n    filter: blur(22px);\n    pointer-events: none;\n    z-index: -1;\n  }\n  .ri-amino-icon-box {\n    position: relative;\n    width: clamp(134px, 38vw, 174px);\n    height: clamp(134px, 38vw, 174px);\n    border-radius: 26%;\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    box-shadow:\n      0 18px 46px rgba(14, 165, 233, 0.36),\n      0 4px 16px rgba(0, 0, 0, 0.45);\n  }\n  .ri-amino-img {\n    width: 100%;\n    height: 100%;\n    object-fit: contain;\n    display: block;\n    border-radius: 26%;\n    pointer-events: none;\n  }\n  .ri-amino-wordmark {\n    font-family: inherit;\n    font-size: clamp(32px, 9vw, 42px);\n    font-weight: 800;\n    letter-spacing: -0.025em;\n    line-height: 1.04;\n    color: #dbeafe;\n    direction: ltr;\n    unicode-bidi: isolate;\n    text-shadow:\n      0 6px 24px rgba(14, 165, 233, 0.48),\n      0 2px 8px rgba(6, 12, 32, 0.55);\n  }\n\n  .ri-x-ring {\n    position: absolute;\n    inset: -14px;\n    margin: auto;\n    width: clamp(132px, 36vw, 160px);\n    height: clamp(132px, 36vw, 160px);\n    border-radius: 50%;\n    border: 4px solid rgba(255, 69, 96, 0.88);\n    opacity: 0;\n    transform: scale(0.3);\n    pointer-events: none;\n    will-change: transform, opacity;\n  }\n\n  .ri-x-badge {\n    position: absolute;\n    inset: 0;\n    margin: auto;\n    width: clamp(114px, 31vw, 146px);\n    height: clamp(114px, 31vw, 146px);\n    transform-origin: center center;\n    opacity: 0;\n    pointer-events: none;\n    filter: drop-shadow(0 10px 26px rgba(239, 68, 68, 0.72));\n    will-change: transform, opacity;\n    z-index: 4;\n  }\n\n  .ri-burst {\n    position: absolute;\n    width: 300px;\n    height: 300px;\n    pointer-events: none;\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    transform: translateY(-34px);\n  }\n  .ri-shockwave {\n    position: absolute;\n    width: 136px;\n    height: 136px;\n    border-radius: 50%;\n    border: 3px solid rgba(216, 180, 254, 0.92);\n    opacity: 0;\n    box-shadow: 0 0 28px rgba(168, 85, 247, 0.65);\n    will-change: transform, opacity;\n  }\n  .ri-shockwave-2 {\n    width: 150px;\n    height: 150px;\n    border: 2px solid rgba(255, 255, 255, 0.72);\n  }\n  .ri-dot {\n    position: absolute;\n    width: 13px;\n    height: 13px;\n    border-radius: 50%;\n    background: linear-gradient(135deg, #f3e8ff, #c084fc);\n    box-shadow: 0 0 14px rgba(192, 132, 252, 0.9);\n    opacity: 0;\n    will-change: transform, opacity;\n  }\n  .ri-spark {\n    position: absolute;\n    width: 22px;\n    height: 22px;\n    opacity: 0;\n    filter: drop-shadow(0 0 10px rgba(255, 255, 255, 0.92));\n    will-change: transform, opacity;\n  }\n\n  .ri-ruckus-wrap {\n    position: absolute;\n    display: flex;\n    flex-direction: column;\n    align-items: center;\n    justify-content: center;\n    gap: clamp(12px, 2vh, 18px);\n    opacity: 0;\n    transform-origin: center center;\n    will-change: transform, opacity;\n  }\n\n  .ri-icon-aura {\n    position: absolute;\n    top: 40%;\n    left: 50%;\n    width: 250px;\n    height: 250px;\n    transform: translate(-50%, -50%);\n    border-radius: 50%;\n    background: radial-gradient(circle, rgba(192, 132, 252, 0.62) 0%, rgba(124, 58, 237, 0.24) 45%, transparent 72%);\n    filter: blur(20px);\n    pointer-events: none;\n    z-index: -1;\n    will-change: transform, opacity;\n  }\n\n  .ri-icon-shell {\n    position: relative;\n    width: clamp(134px, 38vw, 174px);\n    height: clamp(134px, 38vw, 174px);\n    border-radius: 26%;\n    overflow: hidden;\n    box-shadow:\n      0 18px 46px rgba(124, 58, 237, 0.56),\n      0 4px 16px rgba(0, 0, 0, 0.36);\n    transform-origin: center center;\n    will-change: transform;\n  }\n  .ri-icon-svg {\n    width: 100%;\n    height: 100%;\n    display: block;\n  }\n  .ri-icon-sheen {\n    position: absolute;\n    inset: -20%;\n    background: linear-gradient(\n      115deg,\n      rgba(255, 255, 255, 0) 35%,\n      rgba(255, 255, 255, 0.50) 50%,\n      rgba(255, 255, 255, 0) 65%\n    );\n    transform: translateX(-130%);\n    pointer-events: none;\n    will-change: transform, opacity;\n  }\n\n  .ri-wordmark {\n    font-family: inherit;\n    font-size: clamp(34px, 9.5vw, 44px);\n    font-weight: 800;\n    letter-spacing: -0.025em;\n    line-height: 1.04;\n    color: #ffffff;\n    direction: ltr;\n    unicode-bidi: isolate;\n    text-shadow:\n      0 6px 24px rgba(124, 58, 237, 0.55),\n      0 2px 8px rgba(12, 8, 32, 0.42);\n    transform-origin: center top;\n    will-change: transform, opacity, letter-spacing;\n  }\n\n  .ri-tagline {\n    margin-top: -4px;\n    font-size: clamp(12.5px, 3.3vw, 14px);\n    font-weight: 600;\n    color: rgba(243, 232, 255, 0.94);\n    opacity: 0;\n    text-shadow: 0 2px 12px rgba(20, 8, 52, 0.45);\n    will-change: transform, opacity;\n  }\n\n  /* LOWER STAGE: Transparent Drake cutout floating directly on dark Ruckus stage (NO box!) */\n  .ri-bottom {\n    position: relative;\n    width: 100%;\n    flex: 1 1 58%;\n    display: flex;\n    align-items: flex-end;\n    justify-content: center;\n    perspective: 900px;\n    pointer-events: none;\n  }\n\n  .ri-char-glow {\n    position: absolute;\n    bottom: 6%;\n    left: 50%;\n    width: clamp(300px, 88vw, 390px);\n    height: clamp(280px, 82vw, 360px);\n    transform: translateX(-50%);\n    border-radius: 50%;\n    background: radial-gradient(circle, rgba(249, 115, 22, 0.20) 0%, rgba(124, 58, 237, 0.14) 45%, transparent 72%);\n    filter: blur(36px);\n    opacity: 0.6;\n    pointer-events: none;\n    will-change: transform, opacity;\n  }\n\n  .ri-drake {\n    position: relative;\n    width: clamp(330px, 95vw, 420px);\n    aspect-ratio: 1 / 1;\n    background: transparent;\n    border: none;\n    box-shadow: none;\n    transform-origin: center bottom;\n    will-change: transform, opacity;\n  }\n\n  .ri-pose {\n    position: absolute;\n    inset: 0;\n    width: 100%;\n    height: 100%;\n    object-fit: contain;\n    object-position: center bottom;\n    display: block;\n    backface-visibility: hidden;\n    filter: drop-shadow(0 18px 34px rgba(0, 0, 0, 0.58)) drop-shadow(0 4px 14px rgba(14, 10, 38, 0.45));\n    will-change: transform, opacity;\n  }\n  .ri-pose-yes { opacity: 0; }\n\n  .ri-controls {\n    position: fixed;\n    top: max(14px, env(safe-area-inset-top));\n    left: max(14px, env(safe-area-inset-left));\n    right: max(14px, env(safe-area-inset-right));\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    z-index: 20;\n    pointer-events: none;\n  }\n  .ri-root[data-controls=\"false\"] .ri-controls { display: none; }\n  .ri-btn {\n    pointer-events: auto;\n    appearance: none;\n    border: 1px solid rgba(255, 255, 255, 0.18);\n    background: rgba(18, 12, 42, 0.46);\n    backdrop-filter: blur(12px);\n    -webkit-backdrop-filter: blur(12px);\n    color: rgba(255, 255, 255, 0.92);\n    font-family: var(--font);\n    font-size: 13px;\n    font-weight: 600;\n    padding: 7px 14px;\n    border-radius: 999px;\n    cursor: pointer;\n    display: inline-flex;\n    align-items: center;\n    gap: 6px;\n    transition: transform 0.18s ease, background 0.18s ease, opacity 0.25s ease;\n  }\n  .ri-btn:hover { background: rgba(124, 58, 237, 0.45); }\n  .ri-btn:active { transform: scale(0.95); }\n  .ri-btn.is-hidden { opacity: 0; pointer-events: none; }\n\n  .ri-progress {\n    position: fixed;\n    bottom: max(14px, env(safe-area-inset-bottom));\n    left: 50%;\n    transform: translateX(-50%);\n    width: min(140px, 38vw);\n    height: 3px;\n    border-radius: 999px;\n    background: rgba(255, 255, 255, 0.16);\n    overflow: hidden;\n    z-index: 20;\n    pointer-events: none;\n  }\n  .ri-root[data-controls=\"false\"] .ri-progress { display: none; }\n  .ri-progress-fill {\n    height: 100%;\n    width: 0%;\n    border-radius: inherit;\n    background: linear-gradient(90deg, #c084fc, #ffffff);\n  }\n\n  @media (prefers-reduced-motion: reduce) {\n    .ri-amino-wrap, .ri-x-badge, .ri-x-ring, .ri-burst, .ri-pose-no { display: none !important; }\n    .ri-bg-purple { opacity: 1 !important; }\n    .ri-ruckus-wrap { opacity: 1 !important; transform: translateY(18vh) scale(1.38) !important; }\n    .ri-drake { opacity: 0 !important; }\n  }\n";
var HTML="<div class=\"ri-root\" id=\"ri-ruckusIntro\" role=\"region\" aria-label=\"\u0645\u0642\u062f\u0645\u0629 \u062a\u0637\u0628\u064a\u0642 Ruckus\" data-controls=\"true\">\n  <div class=\"ri-bg-dark\"></div>\n  <div class=\"ri-bg-purple\" id=\"ri-bgPurple\"></div>\n  <div class=\"ri-orb ri-orb-a\" id=\"ri-orbA\"></div>\n  <div class=\"ri-orb ri-orb-b\" id=\"ri-orbB\"></div>\n  <div class=\"ri-orb ri-orb-c\" id=\"ri-orbC\"></div>\n  <div class=\"ri-stars\" id=\"ri-stars\"></div>\n  <div class=\"ri-stage-band\" id=\"ri-stageBand\"></div>\n\n  <div class=\"ri-controls\">\n    \n    <button type=\"button\" class=\"ri-btn\" id=\"ri-btnSkip\" aria-label=\"\u062a\u062e\u0637\u064a \u0627\u0644\u0645\u0642\u062f\u0645\u0629\">\n      <span>\u062a\u062e\u0637\u064a</span>\n    </button>\n  </div>\n\n  <main class=\"ri-stage\" id=\"ri-stage\">\n    <div class=\"ri-top\" id=\"ri-topZone\">\n      <!-- Official blue Amino app icon + wordmark -->\n      <div class=\"ri-amino-wrap\" id=\"ri-aminoWrap\">\n        <span class=\"ri-amino-aura\" id=\"ri-aminoAura\" aria-hidden=\"true\"></span>\n        <div class=\"ri-amino-icon-box\" id=\"ri-aminoIconBox\">\n          <img decoding=\"async\" class=\"ri-amino-img\" id=\"ri-aminoImg\" src=\"/intro-amino.webp\" alt=\"Amino\" draggable=\"false\">\n          <span class=\"ri-x-ring\" id=\"ri-xRing\" aria-hidden=\"true\"></span>\n          <svg class=\"ri-x-badge\" id=\"ri-xBadge\" viewBox=\"0 0 120 120\" aria-hidden=\"true\">\n            <defs>\n              <linearGradient id=\"ri-xGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n                <stop offset=\"0%\" stop-color=\"#ff6b85\"/>\n                <stop offset=\"52%\" stop-color=\"#ef233c\"/>\n                <stop offset=\"100%\" stop-color=\"#b91c1c\"/>\n              </linearGradient>\n            </defs>\n            <path d=\"M24 24 L96 96 M96 24 L24 96\" stroke=\"#ffffff\" stroke-width=\"26\" stroke-linecap=\"round\" opacity=\"0.28\"/>\n            <path d=\"M24 24 L96 96 M96 24 L24 96\" stroke=\"url(#ri-xGrad)\" stroke-width=\"18\" stroke-linecap=\"round\"/>\n            <path d=\"M26 24 L52 50\" stroke=\"#ffd1da\" stroke-width=\"4.2\" stroke-linecap=\"round\" opacity=\"0.72\"/>\n          </svg>\n        </div>\n        <div class=\"ri-amino-wordmark\" id=\"ri-aminoWordmark\">Amino</div>\n      </div>\n\n      <div class=\"ri-burst\" id=\"ri-burst\" aria-hidden=\"true\">\n        <span class=\"ri-shockwave\" id=\"ri-shockwave1\"></span>\n        <span class=\"ri-shockwave ri-shockwave-2\" id=\"ri-shockwave2\"></span>\n      </div>\n\n      <div class=\"ri-ruckus-wrap\" id=\"ri-ruckusWrap\">\n        <span class=\"ri-icon-aura\" id=\"ri-iconAura\" aria-hidden=\"true\"></span>\n        <div class=\"ri-icon-shell\" id=\"ri-iconShell\">\n          <svg class=\"ri-icon-svg\" viewBox=\"0 0 256 256\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\" aria-label=\"Ruckus\">\n            <defs>\n              <linearGradient id=\"ri-rkBg\" x1=\"0.1\" y1=\"0\" x2=\"0.9\" y2=\"1\">\n                <stop offset=\"0%\" stop-color=\"#c084fc\"/>\n                <stop offset=\"42%\" stop-color=\"#9333ea\"/>\n                <stop offset=\"100%\" stop-color=\"#6d28d9\"/>\n              </linearGradient>\n              <radialGradient id=\"ri-rkGloss\" cx=\"0.28\" cy=\"0.18\" r=\"0.68\">\n                <stop offset=\"0%\" stop-color=\"#f5d0fe\" stop-opacity=\"0.58\"/>\n                <stop offset=\"55%\" stop-color=\"#a855f7\" stop-opacity=\"0.08\"/>\n                <stop offset=\"100%\" stop-color=\"#4c1d95\" stop-opacity=\"0.30\"/>\n              </radialGradient>\n              <linearGradient id=\"ri-rkLetter\" x1=\"0.15\" y1=\"0.05\" x2=\"0.88\" y2=\"0.98\">\n                <stop offset=\"0%\" stop-color=\"#ffffff\"/>\n                <stop offset=\"52%\" stop-color=\"#f3e8ff\"/>\n                <stop offset=\"100%\" stop-color=\"#d8b4fe\"/>\n              </linearGradient>\n              <linearGradient id=\"ri-rkShadow\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n                <stop offset=\"0%\" stop-color=\"#4c1d95\" stop-opacity=\"0.55\"/>\n                <stop offset=\"100%\" stop-color=\"#2e1065\" stop-opacity=\"0.72\"/>\n              </linearGradient>\n              <linearGradient id=\"ri-rkRim\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n                <stop offset=\"0%\" stop-color=\"#ffffff\"/>\n                <stop offset=\"65%\" stop-color=\"#f5f3ff\"/>\n                <stop offset=\"100%\" stop-color=\"#e9d5ff\"/>\n              </linearGradient>\n              <clipPath id=\"ri-rkClip\">\n                <rect x=\"11\" y=\"11\" width=\"234\" height=\"234\" rx=\"56\" ry=\"56\"/>\n              </clipPath>\n            </defs>\n            <rect x=\"2\" y=\"2\" width=\"252\" height=\"252\" rx=\"64\" ry=\"64\" fill=\"url(#ri-rkRim)\"/>\n            <g clip-path=\"url(#ri-rkClip)\">\n              <rect x=\"11\" y=\"11\" width=\"234\" height=\"234\" fill=\"url(#ri-rkBg)\"/>\n              <rect x=\"11\" y=\"11\" width=\"234\" height=\"234\" fill=\"url(#ri-rkGloss)\"/>\n              <ellipse cx=\"96\" cy=\"24\" rx=\"145\" ry=\"74\" fill=\"#ffffff\" opacity=\"0.17\"/>\n              <rect x=\"14\" y=\"14\" width=\"228\" height=\"228\" rx=\"53\" fill=\"none\" stroke=\"#ffffff\" stroke-opacity=\"0.34\" stroke-width=\"3.5\"/>\n              <g transform=\"translate(128,128) scale(0.90) translate(-122,-120)\">\n                <path fill=\"url(#ri-rkShadow)\" fill-rule=\"evenodd\" d=\"M 67 42 L 150 42 C 196 42 217 65 212 104 C 208 134 189 152 162 158 L 196 226 L 140 226 L 114 166 L 96 166 L 86 226 L 38 226 Z M 111 86 L 103 128 L 138 128 C 155 128 164 120 166 106 C 168 93 160 86 144 86 Z\"/>\n              </g>\n              <g transform=\"translate(128,128) scale(0.90) translate(-128,-130)\">\n                <path fill=\"url(#ri-rkLetter)\" fill-rule=\"evenodd\" d=\"M 67 42 L 150 42 C 196 42 217 65 212 104 C 208 134 189 152 162 158 L 196 226 L 140 226 L 114 166 L 96 166 L 86 226 L 38 226 Z M 111 86 L 103 128 L 138 128 C 155 128 164 120 166 106 C 168 93 160 86 144 86 Z\"/>\n                <path fill=\"none\" stroke=\"#ffffff\" stroke-opacity=\"0.82\" stroke-width=\"2.4\" stroke-linejoin=\"round\" d=\"M 67 42 L 150 42 C 196 42 217 65 212 104 C 208 134 189 152 162 158 L 196 226 L 140 226 L 114 166 L 96 166 L 86 226 L 38 226 Z\"/>\n              </g>\n            </g>\n          </svg>\n          <span class=\"ri-icon-sheen\" id=\"ri-iconSheen\" aria-hidden=\"true\"></span>\n        </div>\n        <div class=\"ri-wordmark\" id=\"ri-wordmark\">Ruckus</div>\n        <div class=\"ri-tagline\" id=\"ri-tagline\">\u0645\u062c\u062a\u0645\u0639\u0643 \u0627\u0644\u0639\u0631\u0628\u064a\u2026 \u0643\u0645\u0627 \u064a\u062c\u0628</div>\n      </div>\n    </div>\n\n    <div class=\"ri-bottom\" id=\"ri-bottomZone\">\n      <div class=\"ri-char-glow\" id=\"ri-charGlow\" aria-hidden=\"true\"></div>\n      <div class=\"ri-drake\" id=\"ri-drake\">\n        <img decoding=\"async\" class=\"ri-pose ri-pose-no\" id=\"ri-poseNo\" src=\"/intro-no.webp\" alt=\"\u0631\u0641\u0636 Amino\" draggable=\"false\">\n        <img decoding=\"async\" class=\"ri-pose ri-pose-yes\" id=\"ri-poseYes\" src=\"/intro-yes.webp\" alt=\"\u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629 \u0639\u0644\u0649 Ruckus\" draggable=\"false\">\n      </div>\n    </div>\n  </main>\n\n  <div class=\"ri-progress\" aria-hidden=\"true\">\n    <div class=\"ri-progress-fill\" id=\"ri-progressFill\"></div>\n  </div>\n</div>";
function __rkIntroRun(done){
  "use strict";

  const DURATION = 4000;
  const COMPLETE_AT = 3950;
  const TIME_SCALE = 2; /* 8s real time (3950ms timeline x2), skip/tap still instant */

  const $ = (id) => document.getElementById(id);
  const root = $("ri-ruckusIntro");
  const bgPurple = $("ri-bgPurple");
  const orbA = $("ri-orbA");
  const orbB = $("ri-orbB");
  const stageBand = $("ri-stageBand");
  const aminoWrap = $("ri-aminoWrap");
  const aminoIconBox = $("ri-aminoIconBox");
  const aminoImg = $("ri-aminoImg");
  const aminoAura = $("ri-aminoAura");
  const xBadge = $("ri-xBadge");
  const xRing = $("ri-xRing");
  const burstEl = $("ri-burst");
  const shock1 = $("ri-shockwave1");
  const shock2 = $("ri-shockwave2");
  const ruckusWrap = $("ri-ruckusWrap");
  const iconAura = $("ri-iconAura");
  const iconSheen = $("ri-iconSheen");
  const wordmark = $("ri-wordmark");
  const tagline = $("ri-tagline");
  const charGlow = $("ri-charGlow");
  const drake = $("ri-drake");
  const poseNo = $("ri-poseNo");
  const poseYes = $("ri-poseYes");
  const progressFill = $("ri-progressFill");
  const btnSkip = $("ri-btnSkip");
  /* Synthesized sound effects (WebAudio, no files): error buzz when the
     red X stamps Amino (t=820), success ding when Ruckus is chosen
     (t=1860). Autoplay may be blocked: a small sound button then
     enables audio without cancelling tap-to-skip elsewhere. */
  let audioCtx=null, soundBtn=null, buzzed=false, dinged=false;
  function ensureAudio(){
    try{
      if(!audioCtx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;audioCtx=new AC();}
      if(audioCtx.state==='suspended')audioCtx.resume();
      return audioCtx;
    }catch(e){return null;}
  }
  function tone(type,f0,f1,at,dur,vol){
    const ctx=audioCtx;if(!ctx||ctx.state!=='running')return;
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(f0,ctx.currentTime+at);
    o.frequency.exponentialRampToValueAtTime(Math.max(40,f1),ctx.currentTime+at+dur);
    g.gain.setValueAtTime(0.0001,ctx.currentTime+at);
    g.gain.exponentialRampToValueAtTime(vol,ctx.currentTime+at+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+at+dur);
    o.connect(g);g.connect(ctx.destination);
    o.start(ctx.currentTime+at);o.stop(ctx.currentTime+at+dur+0.05);
  }
  function playBuzz(){tone('square',196,98,0,0.32,0.06);tone('sawtooth',147,73,0.02,0.3,0.04);}
  function playDing(){tone('sine',659,659,0,0.22,0.09);tone('sine',988,988,0.13,0.34,0.09);tone('triangle',1319,1319,0.13,0.3,0.05);}
  function maybeSoundButton(){
    /* Small sound button appears only if autoplay is blocked; tapping
       it enables audio without cancelling tap-to-skip elsewhere. */
    const ctx=ensureAudio();
    setTimeout(()=>{
      if(finished||soundBtn)return;
      if(ctx&&ctx.state==='running')return;
      const controls=root.querySelector('.ri-controls');
      if(!controls)return;
      soundBtn=document.createElement('button');
      soundBtn.type='button';soundBtn.className='ri-btn';soundBtn.id='ri-btnSound';
      soundBtn.setAttribute('aria-label',RK_LANG==='es'?'Activar sonido':RK_LANG==='pt'?'Ativar som':RK_LANG==='ru'?'Включить звук':RK_LANG==='en'?'Turn sound on':'تشغيل الصوت');
      soundBtn.innerHTML='<span>'+(RK_LANG==='es'?'Sonido':RK_LANG==='pt'?'Som':RK_LANG==='ru'?'Звук':RK_LANG==='en'?'Sound':'الصوت')+'</span>';
      soundBtn.addEventListener('pointerdown',e=>e.stopPropagation());
      soundBtn.addEventListener('click',e=>{e.stopPropagation();ensureAudio();soundBtn.classList.add('is-hidden');});
      controls.insertBefore(soundBtn,controls.firstChild);
    },350);
  }


  const DOTS = [];
  const DOT_COUNT = 12;
  for (let i = 0; i < DOT_COUNT; i++) {
    const d = document.createElement("span");
    d.className = "ri-dot";
    const angle = (i / DOT_COUNT) * Math.PI * 2 - Math.PI / 2;
    const dist = i % 2 === 0 ? 114 : 92;
    const size = i % 2 === 0 ? 13 : 9;
    d.style.width = size + "px";
    d.style.height = size + "px";
    burstEl.appendChild(d);
    DOTS.push({ el: d, angle, dist });
  }

  const SPARKS = [];
  const SPARK_SPECS = [
    { angle: -2.4, dist: 128, size: 22 },
    { angle: -0.72, dist: 134, size: 20 },
    { angle: 0.48, dist: 120, size: 17 },
    { angle: 2.35, dist: 130, size: 19 },
    { angle: -1.55, dist: 140, size: 16 },
    { angle: 1.55, dist: 116, size: 15 },
  ];
  SPARK_SPECS.forEach((sp) => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "ri-spark");
    svg.style.width = sp.size + "px";
    svg.style.height = sp.size + "px";
    const path = document.createElementNS(ns, "path");
    path.setAttribute("fill", "#ffffff");
    path.setAttribute("d", "M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z");
    svg.appendChild(path);
    burstEl.appendChild(svg);
    SPARKS.push({ el: svg, angle: sp.angle, dist: sp.dist });
  });

  const starsEl = $("ri-stars");
  const STARS = [
    [14, 12, 3], [82, 16, 2.5], [26, 28, 2], [74, 34, 3],
    [11, 52, 2], [89, 48, 2.5], [18, 72, 2], [84, 68, 3],
    [35, 8, 2], [65, 22, 2], [44, 38, 1.8], [92, 86, 2],
    [8, 88, 2.5], [52, 14, 2.2],
  ].map(([x, y, s], idx) => {
    const st = document.createElement("span");
    st.className = "ri-star";
    st.style.left = x + "%";
    st.style.top = y + "%";
    st.style.width = s + "px";
    st.style.height = s + "px";
    starsEl.appendChild(st);
    return { el: st, phase: idx * 0.65, base: 0.25 + (idx % 3) * 0.14 };
  });

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const seg = (t, start, end) => clamp((t - start) / (end - start), 0, 1);
  const lerp = (a, b, p) => a + (b - a) * p;
  const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
  const easeInCubic = (x) => x * x * x;
  const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const easeOutQuint = (x) => 1 - Math.pow(1 - x, 5);
  const easeOutBack = (x, s = 1.65) => {
    const c3 = s + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
  };
  const springPop = (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return 1 - Math.pow(2, -9.5 * x) * Math.cos(x * Math.PI * 2.45);
  };

  function render(tMs) {
    const t = clamp(tMs, 0, DURATION);
    progressFill.style.width = ((t / COMPLETE_AT) * 100).toFixed(2) + "%";

    const sec = t / 1000;
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const tw = 0.45 + 0.55 * Math.sin(sec * 2.8 + s.phase);
      const lift = seg(t, 2850, 3550);
      s.el.style.opacity = (s.base * tw * (1 + lift * 0.8)).toFixed(3);
      s.el.style.transform = "translateY(" + (-sec * 5 - lift * 14).toFixed(1) + "px)";
    }

    // 1. Official blue Amino icon + wordmark: slide in -> shake on red X -> 3D Y-flip away
    if (t < 1900) {
      aminoWrap.style.visibility = "visible";
      const inP = seg(t, 120, 680);
      const slideX = (1 - easeOutBack(inP, 1.35)) * 135;
      const skewIn = (1 - easeOutCubic(inP)) * -8;
      const inOpacity = seg(t, 100, 340);

      let shakeX = 0, shakeRot = 0;
      if (t >= 860 && t <= 1240) {
        const sp = seg(t, 860, 1240);
        const amp = Math.sin(sp * Math.PI * 5) * (1 - sp);
        shakeX = amp * 11;
        shakeRot = amp * 2.6;
      }

      const flipOutP = seg(t, 1520, 1860);
      const rotY = (flipOutP * flipOutP) * 90;
      const flipScale = lerp(1, 0.92, flipOutP);
      const aminoFade = 1 - seg(t, 1800, 1865);

      aminoWrap.style.opacity = (inOpacity * aminoFade).toFixed(3);
      aminoWrap.style.transform =
        "translateX(calc(" + slideX.toFixed(2) + "% + " + shakeX.toFixed(2) + "px)) " +
        "skewX(" + skewIn.toFixed(2) + "deg) " +
        "rotate(" + shakeRot.toFixed(2) + "deg) " +
        "perspective(950px) rotateY(" + rotY.toFixed(2) + "deg) " +
        "scale(" + flipScale.toFixed(3) + ")";

      const rejectDim = seg(t, 880, 1080) * (1 - flipOutP);
      aminoImg.style.filter =
        "saturate(" + (1 - rejectDim * 0.45).toFixed(2) + ") " +
        "brightness(" + (1 - rejectDim * 0.24).toFixed(2) + ")";
      aminoAura.style.opacity = (1 - rejectDim * 0.65).toFixed(3);
      aminoIconBox.style.boxShadow =
        "0 18px 46px rgba(14, 165, 233, " + (0.38 - rejectDim * 0.25).toFixed(3) + "), " +
        "0 4px 16px rgba(0, 0, 0, 0.45)";
    } else {
      aminoWrap.style.visibility = "hidden";
      aminoWrap.style.opacity = "0";
    }

    // 2. Red X stamp centered right on the blue Amino icon + crimson shockwave ring
    const xIn = seg(t, 820, 1010);
    const xOut = seg(t, 1460, 1620);
    if (xIn > 0 && xOut < 1) {
      const s = xOut > 0
        ? lerp(1, 0.1, easeInCubic(xOut))
        : lerp(2.5, 1, easeOutBack(xIn, 2.2));
      const rot = xOut > 0
        ? lerp(0, -32, easeInCubic(xOut))
        : lerp(-22, 0, easeOutCubic(xIn));
      const op = clamp(seg(t, 820, 880) * (1 - xOut), 0, 1);
      xBadge.style.opacity = op.toFixed(3);
      xBadge.style.transform = "scale(" + s.toFixed(3) + ") rotate(" + rot.toFixed(2) + "deg)";

      const rp = seg(t, 860, 1260);
      xRing.style.opacity = ((1 - rp) * 0.9 * (rp > 0 ? 1 : 0)).toFixed(3);
      xRing.style.transform = "scale(" + lerp(0.55, 1.95, easeOutCubic(rp)).toFixed(3) + ")";
    } else {
      xBadge.style.opacity = "0";
      xRing.style.opacity = "0";
    }

    // 3. Burst dots + twin shockwaves + sparkles
    const bp = seg(t, 1860, 2600);
    const burstRise = easeOutQuint(seg(t, 1860, 2400));
    const burstFade = 1 - easeInCubic(seg(t, 2180, 2620));
    for (let i = 0; i < DOTS.length; i++) {
      const d = DOTS[i];
      if (bp > 0 && bp < 1) {
        const dist = lerp(24, d.dist, burstRise);
        const x = Math.cos(d.angle) * dist;
        const y = Math.sin(d.angle) * dist;
        const sc = lerp(0.35, 1.15, seg(t, 1860, 2000)) * lerp(1, 0.2, seg(t, 2160, 2600));
        d.el.style.opacity = (burstFade * seg(t, 1860, 1910)).toFixed(3);
        d.el.style.transform = "translate(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px) scale(" + sc.toFixed(3) + ")";
      } else {
        d.el.style.opacity = "0";
      }
    }

    const spkP = seg(t, 1890, 2720);
    const spkRise = easeOutCubic(seg(t, 1890, 2480));
    const spkFade = 1 - easeInCubic(seg(t, 2320, 2720));
    for (let i = 0; i < SPARKS.length; i++) {
      const sp = SPARKS[i];
      if (spkP > 0 && spkP < 1) {
        const dist = lerp(34, sp.dist, spkRise);
        const x = Math.cos(sp.angle) * dist;
        const y = Math.sin(sp.angle) * dist;
        const rot = spkP * 90;
        const sc = lerp(0.1, 1.05, seg(t, 1890, 2080)) * lerp(1, 0.3, seg(t, 2360, 2720));
        sp.el.style.opacity = (spkFade * 0.95).toFixed(3);
        sp.el.style.transform = "translate(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px) rotate(" + rot.toFixed(1) + "deg) scale(" + sc.toFixed(3) + ")";
      } else {
        sp.el.style.opacity = "0";
      }
    }

    const sw1 = seg(t, 1860, 2360);
    shock1.style.opacity = (sw1 > 0 && sw1 < 1 ? (1 - sw1) * 0.85 : 0).toFixed(3);
    shock1.style.transform = "scale(" + lerp(0.65, 2.35, easeOutCubic(sw1)).toFixed(3) + ")";

    const sw2 = seg(t, 1940, 2480);
    shock2.style.opacity = (sw2 > 0 && sw2 < 1 ? (1 - sw2) * 0.7 : 0).toFixed(3);
    shock2.style.transform = "scale(" + lerp(0.55, 2.75, easeOutCubic(sw2)).toFixed(3) + ")";

    // 4. Ruckus R icon + wordmark + finale zoom
    if (t >= 1860) {
      ruckusWrap.style.visibility = "visible";
      const flipIn = seg(t, 1860, 2260);
      const rotY = lerp(-90, 0, easeOutBack(flipIn, 1.15));
      const popScale = lerp(0.62, 1, springPop(flipIn));

      const zoomP = easeInOutCubic(seg(t, 2920, 3680));
      const settlePulse = t > 3680 ? Math.sin(((t - 3680) / 320) * Math.PI) * 0.025 : 0;
      const totalScale = popScale * lerp(1, 1.62, zoomP) + settlePulse;
      const vh = window.innerHeight || 844;
      const moveY = lerp(0, Math.min(vh * 0.195, 180), zoomP);

      ruckusWrap.style.opacity = seg(t, 1860, 1930).toFixed(3);
      ruckusWrap.style.transform =
        "translateY(" + moveY.toFixed(1) + "px) perspective(1000px) rotateY(" + rotY.toFixed(2) + "deg) scale(" + totalScale.toFixed(3) + ")";

      const auraOp = lerp(0.35, 1, seg(t, 1900, 2320)) * lerp(1, 1.15, zoomP);
      iconAura.style.opacity = clamp(auraOp, 0, 1).toFixed(3);
      iconAura.style.transform = "translate(-50%, -50%) scale(" + lerp(0.85, 1.45, zoomP).toFixed(3) + ")";

      let sheenX = -130, sheenOp = 0;
      if (t >= 2200 && t <= 2780) {
        const sp = easeInOutCubic(seg(t, 2200, 2780));
        sheenX = lerp(-130, 130, sp);
        sheenOp = Math.sin(sp * Math.PI) * 0.95;
      } else if (t >= 3320 && t <= 3860) {
        const sp = easeInOutCubic(seg(t, 3320, 3860));
        sheenX = lerp(-130, 130, sp);
        sheenOp = Math.sin(sp * Math.PI) * 0.72;
      }
      iconSheen.style.transform = "translateX(" + sheenX.toFixed(1) + "%)";
      iconSheen.style.opacity = sheenOp.toFixed(3);

      const wmP = seg(t, 1980, 2340);
      wordmark.style.opacity = easeOutCubic(wmP).toFixed(3);
      wordmark.style.transform = "translateY(" + lerp(18, 0, easeOutBack(wmP, 1.3)).toFixed(1) + "px)";
      wordmark.style.letterSpacing = lerp(0.14, -0.025, easeOutCubic(wmP)).toFixed(3) + "em";

      const tagP = seg(t, 3260, 3720);
      tagline.style.opacity = easeOutCubic(tagP).toFixed(3);
      tagline.style.transform = "translateY(" + lerp(10, 0, easeOutCubic(tagP)).toFixed(1) + "px)";
    } else {
      ruckusWrap.style.visibility = "hidden";
      ruckusWrap.style.opacity = "0";
    }

    // 5. Electric purple finale wash
    const purpleP = easeInOutCubic(seg(t, 2860, 3560));
    bgPurple.style.opacity = purpleP.toFixed(3);
    stageBand.style.opacity = (1 - purpleP).toFixed(3);
    orbA.style.opacity = lerp(0.85, 0.25, purpleP).toFixed(3);
    orbB.style.opacity = lerp(0.95, 0, purpleP).toFixed(3);

    // 6. Transparent Drake cutout choreography (NO box!)
    const charIn = seg(t, 0, 420);
    const charExit = easeInCubic(seg(t, 2940, 3600));

    let recoilX = 0, recoilRot = 0;
    if (t >= 860 && t <= 1220) {
      const rp = seg(t, 860, 1220);
      recoilX = Math.sin(rp * Math.PI * 3) * (1 - rp) * -7;
      recoilRot = Math.sin(rp * Math.PI * 2) * (1 - rp) * -2.0;
    }

    let swapScale = 1, swapY = 0, swapTilt = 0;
    if (t >= 1860 && t <= 2280) {
      const hp = seg(t, 1860, 2280);
      swapScale = 1 + Math.sin(hp * Math.PI) * 0.06;
      swapY = Math.sin(hp * Math.PI) * -10;
      swapTilt = Math.sin(hp * Math.PI * 2) * (1 - hp) * 1.6;
    }

    const breathe = Math.sin(sec * 2.4) * 2.2;
    const cScale = lerp(0.92, 1, easeOutBack(charIn, 1.25)) * swapScale * lerp(1, 0.94, charExit);
    const cY = lerp(38, 0, easeOutCubic(charIn)) + swapY + breathe + lerp(0, 430, charExit);
    const cOp = clamp(seg(t, 0, 260) * (1 - seg(t, 3140, 3580)), 0, 1);

    drake.style.opacity = cOp.toFixed(3);
    drake.style.transform =
      "translate(" + recoilX.toFixed(1) + "px, " + cY.toFixed(1) + "px) " +
      "rotate(" + (recoilRot + swapTilt).toFixed(2) + "deg) " +
      "scale(" + cScale.toFixed(3) + ")";

    const yesP = seg(t, 1850, 1925);
    poseNo.style.opacity = (1 - yesP).toFixed(3);
    poseYes.style.opacity = yesP.toFixed(3);
    poseYes.style.transform = "scale(" + lerp(1.06, 1, easeOutCubic(seg(t, 1860, 2180))).toFixed(3) + ")";

    const glowOp = lerp(0.42, 0.95, seg(t, 1860, 2180)) * (1 - seg(t, 2940, 3440));
    charGlow.style.opacity = clamp(glowOp, 0, 1).toFixed(3);
    charGlow.style.transform = "translate(-50%, " + lerp(0, 220, charExit).toFixed(1) + "px) scale(" + lerp(1, 1.16, seg(t, 1860, 2240)).toFixed(3) + ")";
  }

  let rafId = null;
  let startTime = 0;
  let paused = false;
  let finished = false;
  let currentMs = 0;
  const listeners = [];

  function fireComplete() {
    if (finished) return;
    finished = true;
    pause();
    root.classList.add("is-dismissed");
    setTimeout(() => { try { root.remove(); } catch (_) {} }, 460);
    if (typeof done === "function") { try { done(); } catch (_) {} }
  }

  function tick(now) {
    if (paused) return;
    currentMs = (now - startTime) / TIME_SCALE;
    render(currentMs);
    if(!buzzed&&currentMs>=820){buzzed=true;playBuzz();}
    if(!dinged&&currentMs>=1860){dinged=true;playDing();}
    if (currentMs >= COMPLETE_AT) fireComplete();
    if (currentMs < DURATION) {
      rafId = requestAnimationFrame(tick);
    } else {
      render(DURATION);
      rafId = null;
    }
  }

  function play(opts) {
    if (opts && typeof opts.showControls === "boolean") {
      root.dataset.controls = String(opts.showControls);
    }
    if (rafId) cancelAnimationFrame(rafId);
    root.classList.remove("is-dismissed");
    paused = false;
    finished = false;
    currentMs = 0;
    render(0);
    buzzed=false;dinged=false;maybeSoundButton();
    startTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function pause() {
    paused = true;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }

  function seek(ms) {
    pause();
    currentMs = clamp(ms, 0, DURATION);
    render(currentMs);
    if (currentMs >= COMPLETE_AT) {
    } else {
    }
  }

  function skip() { fireComplete(); }

  [aminoImg, poseNo, poseYes].forEach((im) => { if (im) im.addEventListener("error", () => fireComplete()); });
  btnSkip.addEventListener("click", (e) => { e.stopPropagation(); skip(); });
  let tapUnlocked=false;
  root.addEventListener("pointerdown", () => {
    const ctx=ensureAudio();
    if(ctx&&ctx.state!=="running"&&!tapUnlocked){tapUnlocked=true;if(soundBtn)soundBtn.classList.add("is-hidden");return;}
    skip();
  });
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) { render(DURATION); fireComplete(); }
  else play();
  return { skip };
}

window.__rkIntroPlay=function(done,lang){
  RK_LANG=['ar','en','es','pt','ru'].includes(lang)?lang:'ar';
  var TR={en:[['مجتمعك العربي… كما يجب','Your community… done right'],['تخطي المقدمة','Skip intro'],['مقدمة تطبيق Ruckus','Ruckus app intro'],['رفض Amino','Rejecting Amino'],['الموافقة على Ruckus','Approving Ruckus'],['تخطي','Skip']],
  es:[['مجتمعك العربي… كما يجب','Tu comunidad… como debe ser'],['تخطي المقدمة','Saltar intro'],['مقدمة تطبيق Ruckus','Intro de la app Ruckus'],['رفض Amino','Rechazando Amino'],['الموافقة على Ruckus','Aprobando Ruckus'],['تخطي','Saltar']],
  pt:[['مجتمعك العربي… كما يجب','Sua comunidade… como deve ser'],['تخطي المقدمة','Pular intro'],['مقدمة تطبيق Ruckus','Intro do app Ruckus'],['رفض Amino','Rejeitando o Amino'],['الموافقة على Ruckus','Aprovando o Ruckus'],['تخطي','Pular']],
  ru:[['مجتمعك العربي… كما يجب','Ваше сообщество… как надо'],['تخطي المقدمة','Пропустить интро'],['مقدمة تطبيق Ruckus','Интро приложения Ruckus'],['رفض Amino','Отклоняем Amino'],['الموافقة على Ruckus','Одобряем Ruckus'],['تخطي','Пропустить']]};
  var html=HTML;if(TR[RK_LANG])TR[RK_LANG].forEach(function(p){html=html.split(p[0]).join(p[1]);});
  try{
    if(!document.getElementById('rkIntroCss')){var st=document.createElement('style');st.id='rkIntroCss';st.textContent=CSS;document.head.appendChild(st);}
    var old=document.getElementById('ri-ruckusIntro');if(old)old.remove();
    var wrap=document.createElement('div');wrap.innerHTML=html;
    var root=wrap.firstElementChild;document.body.appendChild(root);
    return __rkIntroRun(done);
  }catch(e){ if(typeof done==='function')done(); return null; }
};
})();
