// Dev-only Metro middleware. Never import this file into the app.
const { readFileSync, existsSync } = require("node:fs");
const { resolve } = require("node:path");
const { parseEnv } = require("node:util");

const { clips, lookup } = require("../server/ymove.cjs");

function key() {
  for (const name of [".local.env", ".env"]) {
    const path = resolve(__dirname, "..", name);
    if (!existsSync(path)) continue;
    const value = parseEnv(readFileSync(path, "utf8")).YMOVE_API_KEY;
    if (value) return value;
  }
  return process.env.YMOVE_API_KEY;
}

function preview(next, get = id => lookup(id, key())) {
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
