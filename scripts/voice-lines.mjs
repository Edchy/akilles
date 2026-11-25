// The routine voice: one mp3 a line in assets/voice, in the intro film's
// voice, and src/data/voice-clips.ts listing them with how long each is.
//
//   npm run voice-lines              record every line not recorded yet
//   npm run voice-lines -- --all     record them all again
//
// The lines are in src/data/spoken.ts. The key is read the way the film's is
// (video/scripts/voice.mjs): ELEVENLABS_API_KEY in .local.env or video/.env.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MOBILITY } from "../src/data/conditioning.ts";
import { LINES, SAID_NAME, SPOKEN_ROUTINES, nextLine } from "../src/data/spoken.ts";

const root = new URL("..", import.meta.url).pathname;
const OUT = join(root, "assets/voice");
const all = process.argv.includes("--all");

for (const file of ["video/.env", ".local.env"]) if (existsSync(join(root, file))) process.loadEnvFile(join(root, file));
const key = (process.env.ELEVENLABS_API_KEY ?? process.env.ELEVEN_API_KEY)?.trim() ?? "";
if (!key) throw new Error("No key: put ELEVENLABS_API_KEY=… in .local.env or video/.env");
const voice = process.env.KLAY_VOICE_ID ?? "jv41DhCf464zw0TI7I1w";
const model = "eleven_v4";

const lines = { ...LINES };
for (const id of SPOKEN_ROUTINES) {
  const routine = MOBILITY.find((r) => r.id === id);
  if (!routine) throw new Error(`No routine ${id}`);
  for (const m of routine.moves) lines[`next:${m.id}`] = nextLine(SAID_NAME[m.id] ?? m.name.toLowerCase(), m.perSide);
}

const file = (k) => k.replace(/[^a-z0-9]+/gi, "-") + ".mp3";
const index = join(OUT, "index.json");
const known = existsSync(index) ? JSON.parse(readFileSync(index, "utf8")) : {};
mkdirSync(OUT, { recursive: true });

for (const [k, text] of Object.entries(lines)) {
  if (!all && known[k]?.text === text && existsSync(join(OUT, file(k)))) continue;
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({ text, model_id: model }),
  });
  if (!res.ok) throw new Error(`${k}: ${res.status} ${await res.text()}`);
  const { audio_base64, alignment } = await res.json();
  writeFileSync(join(OUT, file(k)), Buffer.from(audio_base64, "base64"));
  known[k] = { text, ms: Math.ceil(alignment.character_end_times_seconds.at(-1) * 1000) };
  console.log(`${k.padEnd(28)} ${String(known[k].ms).padStart(5)} ms  ${text}`);
}
for (const k of Object.keys(known)) if (!(k in lines)) delete known[k];
writeFileSync(index, JSON.stringify(known, null, 1) + "\n");

const rows = Object.entries(known).map(
  ([k, { ms }]) => `  ${JSON.stringify(k)}: { source: require("../../assets/voice/${file(k)}"), ms: ${ms} },`,
);
writeFileSync(
  join(root, "src/data/voice-clips.ts"),
  `// Made by scripts/voice-lines.mjs — don't edit by hand.\nexport const CLIPS: Record<string, { source: number; ms: number }> = {\n${rows.join("\n")}\n};\n`,
);
console.log(`${rows.length} lines in assets/voice`);
