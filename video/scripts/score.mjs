// The music and the sounds under the voice, from ElevenLabs: public/sound/*.mp3.
//
//   npm run score               everything
//   npm run score -- heartbeat  just one (any name below)
//
// The chime for a set is the app's own (assets/sounds/hold-done.wav), copied over.

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = new URL("../public/sound/", import.meta.url).pathname;
for (const file of ["../.env", "../../.local.env"]) {
  const path = new URL(file, import.meta.url).pathname;
  if (existsSync(path)) process.loadEnvFile(path);
}
const key = (process.env.ELEVENLABS_API_KEY ?? process.env.ELEVEN_API_KEY)?.trim() ?? "";
if (!key) throw new Error("No key: put ELEVENLABS_API_KEY=… in .local.env or video/.env");

/**
 * One classical piece under the film: gentle, never dramatic (the user found
 * the first take too dramatic; and it may not name a composer, or ElevenLabs refuses it). In the gym it drops out for the gym's own
 * noise and techno, and comes back once Start is tapped: the app as the calm.
 * Prompt, and length in ms.
 */
const PIECES = {
  music: [
    "A gentle, understated classical piece for solo piano with soft strings, 66 seconds: sparse, simple melodies over slow, plain chords." +
      " Simple, light and kind, a little playful at the start, calm and unhurried after." +
      " No big swells, no drama, no crescendos, no percussion. Quiet and intimate throughout, ending softly on a simple chord. Instrumental.",
    66000,
  ],
  // Under the first run's four films (src/FirstRun.tsx): a beat and no tune, so nothing sings over the voice.
  beat: [
    "A soft, dry, minimal percussion groove, 100 bpm, 64 seconds: hand claps, a woodblock, a lightly brushed snare, and one warm upright-bass note now and then." +
      " Playful, light and unhurried, lots of air between the hits. No melody, no chords, no synths, no vocals. Steady from the first beat, the same all through.",
    64000,
  ],
  // Over the gym's speakers: made clean, then muffled (see SPEAKERS).
  techno: ["Upbeat driving techno, 128 bpm, four-on-the-floor kick, pulsing bass and a bright synth stab. Energetic gym workout music. Instrumental.", 12000],
};

/** Music heard from a gym's ceiling speakers across the room: thin, a little boomy, a little far. */
const SPEAKERS = { techno: "highpass=f=140,lowpass=f=3200,aecho=0.8:0.6:60|110:0.3|0.2,volume=-4dB" };

/** Sound effects: what, and how long. */
const SFX = {
  gym: [
    "A busy gym: barbell plates clanking, dumbbells set down hard on a rubber floor, weight stacks of machines clinking," +
      " a barbell dropped somewhere, lots going on at once. No voices, no music.",
    10,
  ],
  tap: ["A single soft, short tap of a fingertip on a phone screen, subtle and clean.", 0.5],
  steps: ["Light relaxed footsteps outdoors on a path, an easy walking pace.", 6],
  // The first run's films: what the shapes sound like.
  pop: ["A single soft, round, short bubble pop, like a cork or a mouth pop. Dry, clean, quiet.", 0.5],
  whoosh: ["A single short, soft whoosh of air, like a page turned fast. Dry, clean.", 0.6],
  thud: ["A single soft, low, heavy thud, like a medicine ball set down on a rubber floor. Dry, clean.", 0.6],
  // The first run's last film: getting up from the couch, with the soundtrack.
  "couch-groan": ["A middle-aged man lets out one long, strained, comedic groan of effort as he heaves himself up from a sofa. Close, dry, no music.", 1.8],
  "couch-crack": ["Knee joints and knuckles cracking and popping loudly, three or four sharp dry cracks in a row. Close, dry, no voice, no music.", 1.2],
  "couch-fart": ["One short, comedic cartoon fart. Dry, close, no voice, no music.", 1],
  evening: ["A calm evening outdoors: a few distant birds, a soft breeze, very quiet.", 7],
};

const post = (url, body) =>
  fetch(url, { method: "POST", headers: { "xi-api-key": key, "content-type": "application/json" }, body: JSON.stringify(body) });

async function make(name) {
  const res =
    name in PIECES
      ? await post("https://api.elevenlabs.io/v1/music", { prompt: PIECES[name][0], music_length_ms: PIECES[name][1] })
      : await post("https://api.elevenlabs.io/v1/sound-generation", { text: SFX[name][0], duration_seconds: SFX[name][1], prompt_influence: 0.5 });
  if (!res.ok) throw new Error(`${name}: ${res.status} ${await res.text()}`);
  const file = join(OUT, `${name}.mp3`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  if (SPEAKERS[name]) {
    const run = spawnSync("ffmpeg", ["-loglevel", "error", "-y", "-i", file, "-af", SPEAKERS[name], join(OUT, `${name}-speakers.mp3`)]);
    if (run.status !== 0) throw new Error(String(run.stderr));
    rmSync(file); // only the muffled one plays
  }
  console.log(name);
}


mkdirSync(OUT, { recursive: true });
copyFileSync(new URL("../../assets/sounds/hold-done.wav", import.meta.url).pathname, join(OUT, "chime.wav"));
const only = process.argv[2];
// Two at a time: the plan allows two requests at once (it was four).
const queue = only ? only.split(",") : [...Object.keys(PIECES), ...Object.keys(SFX)];
await Promise.all([0, 1].map(async () => {
  while (queue.length) await make(queue.shift());
}));
