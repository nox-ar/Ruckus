// Standalone client build with Bun (no space SDK).
// Output: client/dist/index.html + client/dist/assets/{index.js,index.css,*}

import tailwind from "bun-plugin-tailwind";
import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(HERE, "dist");

// GitHub snapshot pushes are text-only, so the .webp covers also live in
// src/assets-b64 as base64 text. Restore any missing image before building.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
const b64Dir = path.join(HERE, "src/assets-b64");
if (existsSync(b64Dir)) {
  for (const name of readdirSync(b64Dir)) {
    if (!name.endsWith(".b64")) continue;
    const target = path.join(HERE, "src/assets", name.slice(0, -4));
    if (!existsSync(target)) {
      writeFileSync(target, Buffer.from(readFileSync(path.join(b64Dir, name), "utf8"), "base64"));
    }
  }
}

await rm(DIST, { recursive: true, force: true });
await mkdir(path.join(DIST, "assets"), { recursive: true });

const result = await Bun.build({
  entrypoints: [path.join(HERE, "src/main.tsx")],
  outdir: path.join(DIST, "assets"),
  naming: {
    entry: "index.[ext]",
    chunk: "[name]-[hash].[ext]",
    asset: "[name]-[hash].[ext]",
  },
  publicPath: "./assets/",
  minify: true,
  target: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [tailwind],
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

await cp(path.join(HERE, "index.html"), path.join(DIST, "index.html"));
console.log("client built ->", DIST);
