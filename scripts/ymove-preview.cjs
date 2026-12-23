// Dev-only Metro middleware. Never import this file into the app.
const { readFileSync, existsSync } = require("node:fs");
const { resolve } = require("node:path");
const { parseEnv } = require("node:util");

// IDs only. Links are requested on demand and never bundled with the app.
const clips = new Map(Object.entries(require("../src/data/ymove-clips.json")));

function key() {
  for (const name of [".local.env", ".env"]) {
    const path = resolve(__dirname, "..", name);
    if (!existsSync(path)) continue;
    const value = parseEnv(readFileSync(path, "utf8")).YMOVE_API_KEY;
    if (value) return value;
  }
  return process.env.YMOVE_API_KEY;
}

async function lookup(id) {
  const token = key();
  if (!token) throw new Error("Missing trial key");
  const res = await fetch("https://exercise-api.ymove.app/api/v2/exercises/" + id, {
    headers: { "X-API-Key": token }, redirect: "error", signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error("Unavailable");
  const json = await res.json();
  const exercise = json.data ?? json;
  const url = exercise.videoUrl;
  if (exercise.id !== id || !url || new URL(url).protocol !== "https:") throw new Error("No stream");
  return url;
}

function preview(next, get = lookup) {
  // Share simultaneous loads and briefly reuse the signed link in RAM only.
  const pending = new Map();
  return async (req, res, ...rest) => {
    const prefix = "/__klay/ymove/";
    if (!req.url.startsWith(prefix)) return next(req, res, ...rest);
    res.setHeader("Cache-Control", "no-store");
    const id = clips.get(req.url.slice(prefix.length));
    if (!id || req.method !== "GET" || req.headers["x-klay-preview"] !== "1" ||
        (req.headers.origin && req.headers.origin !== "http://" + req.headers.host)) {
      res.writeHead(404).end();
      return;
    }
    try {
      let entry = pending.get(id);
      if (!entry || entry.until <= Date.now()) {
        entry = { until: Date.now() + 30 * 60_000, request: get(id) };
        pending.set(id, entry);
      }
      const url = await entry.request;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ url }));
    } catch {
      pending.delete(id);
      res.writeHead(503).end();
    }
  };
}
module.exports = preview;
