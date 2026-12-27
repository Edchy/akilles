// Standalone Node service. The static Expo site and native bundles only get
// its public HTTPS origin. No development .env files are loaded here.
const http = require("node:http");
const { clips, lookup, account } = require("./ymove.cjs");

const path = "/v1/exercise-media";

function createMediaHandler({ env = process.env, request = fetch } = {}) {
  const allowedOrigin = env.KLAY_WEB_ORIGIN;
  const key = env.YMOVE_API_KEY;
  const enabled = env.KLAY_MEDIA === "ymove" && !!key;
  const subscribed = account(key, request);
  const pending = new Map();
  // Bound billable lookups across this process, independent of proxy headers.
  const limit = Number(env.KLAY_MEDIA_REQUESTS_PER_MINUTE ?? 30);
  if (!Number.isSafeInteger(limit) || limit < 1) throw Error("Invalid media rate limit");
  const recent = [];

  return async (req, res) => {
    const end = (status, data) => {
      res.writeHead(status);
      res.end(data ? JSON.stringify(data) : undefined);
    };
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vary", "Origin");
    const origin = req.headers.origin;
    if (origin !== undefined) {
      if (!allowedOrigin || origin !== allowedOrigin) return end(403);
      res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    }
    const config = req.url === path;
    const id = req.url.startsWith(path + "/") && clips.get(req.url.slice(path.length + 1));
    if (!config && !id) return end(404);
    if (req.method === "OPTIONS") {
      res.setHeader("Access-Control-Allow-Methods", "GET");
      res.setHeader("Access-Control-Allow-Headers", "X-Klay-Media");
      return end(204);
    }
    if (req.method !== "GET") return end(405);
    if (!config && req.headers["x-klay-media"] !== "1") return end(403);

    const active = enabled && await subscribed();
    if (config) return end(200, { mode: active ? "ymove" : "klay" });
    if (!active) return end(403);

    // Share only in-flight requests. Never write URLs or videos to storage.
    if (!pending.has(id)) {
      const now = Date.now();
      while (recent.length && recent[0] <= now - 60_000) recent.shift();
      if (recent.length >= limit) {
        res.setHeader("Retry-After", "60");
        return end(429);
      }
      recent.push(now);
      pending.set(id, lookup(id, key, request).finally(() => pending.delete(id)));
    }
    try {
      return end(200, { url: await pending.get(id) });
    } catch {
      return end(503);
    }
  };
}

module.exports = { createMediaHandler };
if (require.main === module) {
  const port = Number(process.env.PORT ?? 8787);
  http.createServer(createMediaHandler()).listen(port, process.env.HOST ?? "127.0.0.1");
}
