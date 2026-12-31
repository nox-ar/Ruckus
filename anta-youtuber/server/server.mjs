// «انت يوتيوبر» standalone server — no dependencies, Node >= 20.
// Serves the built client from ../client/dist and keeps one save slot per
// anonymous device id (x-device-id header) in a JSON file next to the data
// dir, so the game survives restarts on our own server.

import { createServer } from "node:http";
import { readFile, writeFile, mkdir, rename, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(HERE, "../client/dist");
const DATA_DIR = process.env.DATA_DIR || path.resolve(HERE, "../data");
const SAVES_FILE = path.join(DATA_DIR, "saves.json");
const PORT = Number(process.env.PORT || 3100);
const MAX_STATE = 300_000;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".ico": "image/x-icon",
};

let saves = {};
let writeChain = Promise.resolve();

async function loadSaves() {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    saves = JSON.parse(await readFile(SAVES_FILE, "utf8"));
    if (!saves || typeof saves !== "object") saves = {};
  } catch {
    saves = {};
  }
}

function persist() {
  writeChain = writeChain.then(async () => {
    const tmp = `${SAVES_FILE}.tmp`;
    await writeFile(tmp, JSON.stringify(saves));
    await rename(tmp, SAVES_FILE);
  });
  return writeChain;
}

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  res.end(body);
}

async function handleAction(req, res) {
  const deviceId = String(req.headers["x-device-id"] || "").slice(0, 80);
  if (!/^[A-Za-z0-9-]{8,80}$/.test(deviceId)) {
    return sendJson(res, 400, { error: "missing device id" });
  }
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_STATE + 10_000) {
      return sendJson(res, 413, { error: "too large" });
    }
  }
  let parsed;
  try {
    parsed = JSON.parse(raw || "{}");
  } catch {
    return sendJson(res, 400, { error: "bad json" });
  }
  const { action, args } = parsed;
  if (action === "loadGame") {
    return sendJson(res, 200, { state: saves[deviceId]?.state ?? null });
  }
  if (action === "saveGame") {
    const state = args?.state;
    if (typeof state !== "string" || state.length < 2 || state.length > MAX_STATE) {
      return sendJson(res, 400, { error: "bad state" });
    }
    saves[deviceId] = { state, updatedAt: Date.now() };
    await persist();
    return sendJson(res, 200, { ok: true });
  }
  if (action === "resetGame") {
    delete saves[deviceId];
    await persist();
    return sendJson(res, 200, { ok: true });
  }
  return sendJson(res, 404, { error: "unknown action" });
}

async function serveStatic(req, res, urlPath) {
  let rel = decodeURIComponent(urlPath);
  if (rel === "/") rel = "/index.html";
  const filePath = path.normalize(path.join(DIST, rel));
  if (!filePath.startsWith(DIST)) {
    res.writeHead(403);
    return res.end("forbidden");
  }
  let target = filePath;
  if (!existsSync(target) || (await stat(target)).isDirectory()) {
    target = path.join(DIST, "index.html"); // SPA fallback
  }
  try {
    const body = await readFile(target);
    const ext = path.extname(target);
    res.writeHead(200, {
      "content-type": MIME[ext] || "application/octet-stream",
      "cache-control":
        ext === ".html" ? "no-cache" : "public, max-age=31536000, immutable",
    });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
}

await loadSaves();

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    if (url.pathname === "/api/health") {
      return sendJson(res, 200, {
        ok: true,
        game: "anta-youtuber",
        players: Object.keys(saves).length,
      });
    }
    if (url.pathname === "/api/actions" && req.method === "POST") {
      return await handleAction(req, res);
    }
    if (req.method === "GET" || req.method === "HEAD") {
      return await serveStatic(req, res, url.pathname);
    }
    res.writeHead(405);
    res.end("method not allowed");
  } catch (err) {
    console.error(err);
    if (!res.headersSent) sendJson(res, 500, { error: "server error" });
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`anta-youtuber listening on 127.0.0.1:${PORT}`);
});
