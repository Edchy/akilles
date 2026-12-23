const load = require("../load-data.cjs");
const { EXERCISES } = load("@/data/exercises");
const { CARDIO, AWAY_CARDIO, STRETCHES } = load("@/data/conditioning");
const { guideFor } = load("@/data/guides");
const { musclesOf } = load("@/data/exercise-tags");
const { needsOf } = load("@/data/kit");
const seen = new Set();
const rows = [];
for (const [kind, list] of Object.entries({Strength: EXERCISES, Cardio: [...CARDIO, ...AWAY_CARDIO], Mobility: STRETCHES})) {
  for (const e of list) {
    if (e.enabled === false || seen.has(e.id)) continue;
    seen.add(e.id);
    const guide = guideFor(e.id);
    rows.push({id:e.id, name:e.name, kind, aliases:e.aliases || [], steps:guide?.steps || [],
      gear: e.patterns ? needsOf(e) : [], muscles:e.patterns ? musclesOf(e) : []});
  }
}
module.exports = rows;
