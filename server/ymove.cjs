// Server-only adapter used by Metro and the hosted media service.
const clips = new Map(Object.entries(require("../src/data/ymove-clips.json")));

async function get(path, key, request, timeout) {
  if (!key) throw Error("No subscription key");
  const res = await request("https://exercise-api.ymove.app/api/v2/" + path, {
    headers: { "X-API-Key": key }, redirect: "error", signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw Error("Unavailable");
  const json = await res.json();
  return json.data ?? json;
}

async function lookup(id, key, request = fetch) {
  const exercise = await get("exercises/" + id, key, request, 4000);
  if (exercise.id !== id || !exercise.videoUrl) throw Error("No stream");
  const url = new URL(exercise.videoUrl);
  if (url.protocol !== "https:" || url.username || url.password) throw Error("Invalid stream");
  return exercise.videoUrl;
}

// Account checks disclose no billing information to the client and never
// request exercise media. Coalesce concurrent checks across app launches.
function account(key, request = fetch) {
  let check, until = 0;
  return () => {
    if (!check || Date.now() >= until) {
      until = Date.now() + 60_000;
      check = get("usage", key, request, 1000).then(usage => {
        if (usage.status === "active") return true;
        if (usage.status !== "trial") return false;
        if (usage.trialEndsAt == null) return true;
        const expiry = Date.parse(usage.trialEndsAt);
        if (!Number.isFinite(expiry) || expiry <= Date.now()) return false;
        until = Math.min(until, expiry);
        return true;
      }).catch(() => {
        until = Date.now() + 5000;
        return false;
      });
    }
    return check;
  };
}

module.exports = { clips, lookup, account };
