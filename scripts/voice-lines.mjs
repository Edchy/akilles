// The routine voice: one mp3 a line in assets/voice, in the intro film's
// voice, and src/data/voice-clips.ts listing them with how long each is.
//
//   npm run voice-lines              record every line not recorded yet
//   npm run voice-lines -- --all     record them all again
//
// The lines are in src/data/spoken.ts. The key is read the way the film's is
// (video/scripts/voice.mjs): ELEVENLABS_API_KEY in .local.env or video/.env.
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MOBILITY, STRETCHES } from "../src/data/conditioning.ts";
import { LINES, SAID_NAME, finishedLine, nextLine, startLine } from "../src/data/spoken.ts";

const root = new URL("..", import.meta.url).pathname;
const OUT = join(root, "assets/voice");
const all = process.argv.includes("--all");

for (const file of ["video/.env", ".local.env"]) if (existsSync(join(root, file))) process.loadEnvFile(join(root, file));
const key = (process.env.ELEVENLABS_API_KEY ?? process.env.ELEVEN_API_KEY)?.trim() ?? "";
if (!key) throw new Error("No key: put ELEVENLABS_API_KEY=… in .local.env or video/.env");
const voice = process.env.KLAY_VOICE_ID ?? "jv41DhCf464zw0TI7I1w";
const model = "eleven_v4";

const lines = { ...LINES };
// Every move there is, by its picture id: the library's stretches, and the
// moves a built-in routine defines itself (a dead hang, a scapular pull-up).
const said = (id, name) => SAID_NAME[id] ?? name.toLowerCase();
for (const s of STRETCHES) lines[`next:${s.id}`] = nextLine(said(s.id, s.name));
for (const routine of MOBILITY) {
  lines[`start:${routine.id}`] = startLine(routine.name);
  lines[`finished:${routine.id}`] = finishedLine(routine.name);
  for (const m of routine.moves) {
    const id = m.stretch ?? m.id;
    lines[`next:${id}`] ??= nextLine(said(id, m.name));
  }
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
// A line no longer said goes, recording and all.
for (const k of Object.keys(known)) {
  if (k in lines) continue;
  delete known[k];
  if (existsSync(join(OUT, file(k)))) unlinkSync(join(OUT, file(k)));
}
writeFileSync(index, JSON.stringify(known, null, 1) + "\n");

const rows = Object.entries(known).map(
  ([k, { ms }]) => `  ${JSON.stringify(k)}: { source: require("../../assets/voice/${file(k)}"), ms: ${ms} },`,
);
writeFileSync(
  join(root, "src/data/voice-clips.ts"),
  `// Made by scripts/voice-lines.mjs — don't edit by hand.\nexport const CLIPS: Record<string, { source: number; ms: number }> = {\n${rows.join("\n")}\n};\n`,
);
console.log(`${rows.length} lines in assets/voice`);
