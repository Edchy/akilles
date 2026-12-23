// Read-only inventory. A linked source is traceability, not professional sign-off.
const load = require("./load-data.cjs");
const { EXERCISES } = load("@/data/exercises");
const { CARDIO, AWAY_CARDIO, ROUTINE_MOVES, movementId } = load("@/data/conditioning");
const { exerciseDetails } = load("@/data/exercise-details");
const { fullName } = load("@/lib/exercise-name");
const reviewNotes = require("./ymove/review-notes.json");
const visual = require("./ymove/visual-review.json");
const clips = require("../src/data/ymove-clips.json");
const { guideFor } = load("@/data/guides");
const { SHAPES } = load("@/data/templates");
const defaults = new Set(Object.values(SHAPES).flatMap((workouts) => workouts.flatMap((w) => w.exercises.flatMap((e) => e.options))));
const seen = new Set();
const rows = [...EXERCISES.filter((e) => e.enabled !== false).map((e) => ({ ...e, kind: "Strength" })),
  ...[...CARDIO, ...AWAY_CARDIO].map((e) => ({ ...e, kind: "Cardio" })),
  ...ROUTINE_MOVES.map((e) => ({ ...e, kind: "Mobility" }))]
  .filter((e) => !seen.has(e.id) && seen.add(e.id))
  .map((e) => {
    const guide = guideFor(e.id);
    const details = exerciseDetails(e.id, e.kind === "Strength" ? e : undefined);
    return { id: e.id, movementId: movementId(e.id), aliases: e.aliases ?? [],
      memberships: details.rows.filter(([label]) => ["Levels", "Combo", "Also in"].includes(label)),
      name: fullName(e.name), kind: e.kind, default: defaults.has(e.id),
      families: details.families, activities: details.activities, muscles: details.muscles,
      equipment: details.rows.find(([label]) => label === "Equipment")?.[1] ?? [],
      ymove: Object.hasOwn(clips, e.id),
      videoReview: clips[e.id]
        ? (visual[e.id]?.sampled === clips[e.id] ? "Sampled" : "Pending")
        : (visual[e.id]?.rejected ? "Removed" : "Local"),
      ...(clips[e.id] && visual[e.id]?.sampled === clips[e.id] && visual[e.id].reason ? { videoNote: visual[e.id].reason } : {}),
      ...(!clips[e.id] && reviewNotes[e.id] ? { videoNote: reviewNotes[e.id] } : {}),
      status: guide?.reviewedOn && guide.sources?.length ? "Source checked" : guide ? "Needs source review" : "Missing guide",
      sources: guide?.sources ?? [] };
  });
if (process.argv.includes("--json")) {
  process.stdout.write(JSON.stringify(rows, null, 2) + "\n");
} else {
  const checked = rows.filter((r) => r.status === "Source checked");
  const aliases = new Map();
  for (const row of rows) {
    for (const name of [row.name, ...row.aliases]) {
      const key = fullName(name).toLowerCase().replace(/[^a-z0-9]/g, "").replace(/(?<!s)s$/, "");
      if (!aliases.has(key)) aliases.set(key, new Set());
      aliases.get(key).add(row.movementId);
    }
  }
  const lines = ["# Exercise guide audit", "", "Generated from the current exercise and guide data with `npm run audit:exercises`.", "",
    `${EXERCISES.length} strength entries (${EXERCISES.filter((e) => e.enabled !== false).length} enabled). ${checked.length}/${rows.length} active strength, cardio and mobility guides have dated source checks.`, "",
    `${rows.filter(r => r.ymove).length}/${rows.length} entries have a YMove preview mapping. Playback requires the local preview server and a valid subscription or trial.`, "",
    "A source check records editorial comparison with linked references. It is not qualified professional review, individual advice, or a guarantee of injury-free exercise.", "",
    "## Library identity", "",
    ...rows.filter(r => r.movementId !== r.id).map(r => `- ${r.id} shares a movement with ${r.movementId}.`), "",
    "### Shared search terms to check", "",
    "These can describe different equipment or variations. Review shared terms before adding another exercise.", "",
    ...[...aliases].filter(([, ids]) => ids.size > 1).map(([name, ids]) => `- ${name} — ${[...ids].join(", ")}`), "",
    "## Video review", "",
    `${rows.filter(r => r.videoReview === "Sampled").length} current clips compared with guides using sampled frames. ${rows.filter(r => r.videoReview === "Pending").length} await review. This checks visible movement and setup only.`, "",
    ...rows.filter(r => r.videoNote).map(r => `- **${r.name}** (${r.videoReview}) — ${r.videoNote}`), "",
    "## Default-plan coverage", "", ...rows.filter((r) => r.default).map((r) => `- ${r.name}: ${r.status}`), "",
    "## Source-checked guides", "", ...checked.map((r) => `- **${r.name}** (${r.id}): ${r.sources.map((s) => `[${s.title}](${s.url})`).join("; ")}`), "",
    "## Remaining review queue", "", "Review existing commonly used guides before expanding the next batch. Every item below still needs source comparison or a missing guide, then qualified review.", "",
    "| Type | Exercise | ID | Status |", "|---|---|---|---|", ...rows.filter((r) => r.status !== "Source checked").map((r) => `| ${r.kind} | ${r.name} | ${r.id} | ${r.status} |`), ""];
  process.stdout.write(lines.join("\n"));
}
