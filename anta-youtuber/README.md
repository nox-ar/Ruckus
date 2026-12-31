# انت يوتيوبر

لعبة محاكاة يوتيوبر: تسوي قناتك، تختار محتواك (قيمنق / تحديات / فلوقات)،
تصور مقاطع وتبث، وتكبر قناتك وتشتري أدوات من المتجر.

## التشغيل

```bash
bun install
bun run build
bun run start        # http://127.0.0.1:3100
```

- العميل: React + Tailwind، يبنى بـ Bun إلى `client/dist`.
- السيرفر: `server/server.mjs` بدون أي اعتماديات (Node >= 20)، يقدم
  العميل ويحفظ تقدم كل لاعب في `data/saves.json` (خانة لكل جهاز).
- فحص الصحة: `GET /api/health`.

## النشر على سيرفرنا (LightNode)

الكود في `/opt/youtuber/app`، البيانات في `/opt/youtuber/data`،
خدمة systemd باسم `youtuber` على منفذ 3100 محلي، وCaddy يقدمها على
`https://ruckusar.site/game/`. ملفات النشر في مجلد `deploy/`.
