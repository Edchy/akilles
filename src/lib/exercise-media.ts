// Pick a single style before the first screen mounts. Per-clip failures and
// Reduce Motion never switch the app back and forth during a workout.
const preview = typeof __DEV__ !== "undefined" && __DEV__ && process.env.EXPO_PUBLIC_YMOVE_PREVIEW === "1";

function httpsOrigin(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password &&
      url.pathname === "/" && !url.search && !url.hash ? url.origin : null;
  } catch {
    return null;
  }
}

// Expo inlines this public origin. Only the server knows the subscription key.
const origin = preview ? null : httpsOrigin(process.env.EXPO_PUBLIC_KLAY_MEDIA_ORIGIN);
export const mediaEndpoint = origin ? origin + "/v1/exercise-media" : null;
export let ymoveMode = preview;
let startup: Promise<void> | undefined;

async function resolveMode(endpoint: string) {
  const request = new AbortController();
  const timeout = setTimeout(() => request.abort(), 1500);
  try {
    const response = await fetch(endpoint, { signal: request.signal, credentials: "omit" });
    if (response.ok && (await response.json())?.mode === "ymove" && !request.signal.aborted) {
      ymoveMode = true;
    }
  } catch {
    // Stay in Klay mode when starting offline or the service is unreachable.
  } finally {
    clearTimeout(timeout);
  }
}

// The same promise also covers StrictMode's second effect and root remounts.
export function initializeExerciseMedia() {
  return startup ??= mediaEndpoint ? resolveMode(mediaEndpoint) : Promise.resolve();
}
