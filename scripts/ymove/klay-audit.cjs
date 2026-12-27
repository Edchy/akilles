// Offline review of every active entry, including shared and repeated frames.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const load = require("../load-data.cjs");
const { rows: library, clay } = require("./local.cjs");
const notes = require("./klay-review-notes.json");
const { EXERCISES, byId } = load("@/data/exercises");
const { CARDIO, AWAY_CARDIO, ROUTINE_MOVES, routineDrills, MOBILITY, pictureOf } = load("@/data/conditioning");
const { exerciseDetails } = load("@/data/exercise-details");
const { MUSCLE_LABEL } = load("@/data/exercise-tags");
const { guideFor } = load("@/data/guides");
const { DIFFICULTIES } = load("@/data/difficulty");
const dir = path.join(__dirname, "../../audit");

async function audit() {
  const active = new Set([...EXERCISES, ...CARDIO, ...AWAY_CARDIO, ...ROUTINE_MOVES]
    .filter(x => x.enabled !== false).map(x => x.id));
  const rows = [...library];
  for (const [id, move] of routineDrills) {
    if (active.has(id)) continue;
    active.add(id);
    rows.push({id, name:move.name, frames:clay[id].frames, drill:true});
  }
  for (const routine of MOBILITY) for (const move of routine.moves)
    assert(active.has(pictureOf(move)), routine.name + " / " + move.name);
  assert.deepEqual(new Set(rows.map(x => x.id)), active);
  assert.equal(rows.length, active.size);
  const flags = new Map(notes.map(f => [f.id, f]));
  assert.equal(flags.size, notes.length);
  for (const id of flags.keys()) assert(active.has(id), id);
  const files = new Set();
  const data = rows.map(({id, name, frames, drill}) => {
    const lift = byId(id);
    const { rows: tags, activities, primary, supporting, muscles } = exerciseDetails(id, lift);
    const guide = guideFor(id);
    const fields = Object.fromEntries(tags);
    const flag = flags.get(id);
    assert(frames.length && activities.length && muscles.length, id);
    for (const key of ["Family", "Equipment", "Body area", "Difficulty", ...(lift ? ["Movement"] : [])])
      assert(fields[key]?.length && fields[key].every(Boolean), id + " " + key);
    assert(DIFFICULTIES.includes(fields.Difficulty[0]), id);
    assert(muscles.every(m => MUSCLE_LABEL[m]), id);
    if (lift) assert(primary.length, id);
    assert(guide?.steps.length && guide.steps.length <= 4 && guide.steps.every(s => s.trim()) && guide.avoid.trim(), id);
    if (guide.stepTitles) assert.equal(guide.stepTitles.length, guide.steps.length, id);
    if (flag) {
      assert(["high", "check"].includes(flag.priority) && flag.reason.trim(), id);
      assert(flag.frames.length && flag.frames.every(n => Number.isInteger(n) && frames[n-1]), id);
    }
    frames.forEach(f => files.add(f));
    const label = list => list.map(m => MUSCLE_LABEL[m]);
    return {id,name,frames,flag,drill,activities,tags,primary:label(primary),supporting:label(supporting),
      muscles:label(muscles),steps:guide.steps,avoid:guide.avoid,own:guide.own,sources:guide.sources};
  });
  // Decode pixel data (including alpha), rather than checking filenames alone.
  const queue = [...files];
  await Promise.all(Array.from({length:4}, async () => {
    while (queue.length) {
      const file = queue.pop();
      const {info} = await sharp(path.resolve(dir,file), {failOn:"warning"}).raw().toBuffer({resolveWithObject:true});
      assert(info.width && info.height, file);
    }
  }));
  const counts = {entries:library.length, drills:data.length-library.length, files:files.size, positions:rows.flatMap(r=>r.frames).length,
    priority:notes.filter(f=>f.priority==="high").length, flagged:notes.length,
    flaggedPositions:notes.flatMap(f=>f.frames).length, withSources:data.filter(r=>r.sources?.length).length};
  const template = fs.readFileSync(path.join(__dirname, "klay-audit.html"), "utf8");
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,"klay-audit.html"), template.replace("/* library */",
    () => JSON.stringify({counts,data}).replaceAll("<","\\u003c")));
  console.log(counts);
}
audit().catch(error => { console.error(error); process.exitCode = 1; });
