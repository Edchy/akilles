// Build the local card study from the same static requires as Metro. No keys or HTTP.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const root = path.resolve(__dirname, "../..");
const read = file => fs.readFileSync(path.join(__dirname, file), "utf8");
const registry = {};
vm.runInNewContext(ts.transpileModule(read("../../src/data/clay.ts"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, { exports: registry, require: file => file.replace("../../assets/", "../assets/") });
const load = require("../load-data.cjs");
const { fallbackDemo } = load("@/data/external-demos");
const { videoFor } = load("@/data/videos");
const { guideFor } = load("@/data/guides");
const { conditioningAreas } = load("@/data/conditioning-areas");
const { EXERCISES, categoriesOf } = load("@/data/exercises");
const { EXTENDED, ACTIVITIES, activitiesOf } = load("@/data/activities");
const first = ["cat_cow", "hip_switch", "bench", "rdl", "pullup"];
const rows = require("./catalogue.cjs").map(({id,name,kind,steps,muscles}) => {
  const {frames,playback,breath,halves} = registry.CLAY[id] ?? {frames: []};
  const areas = muscles.length ? muscles : conditioningAreas[id];
  if (!steps.length || !areas?.length) throw Error(id);
  const lift = EXERCISES.find(e=>e.id===id);
  const tags = activitiesOf(id,kind,lift?.timed,lift && categoriesOf(lift).includes("core"));
  return {id,name,kind,tags,steps,muscles:areas,avoid:guideFor(id)?.avoid,frames,playback,breath,halves};
});
for(const move of EXTENDED){
  rows.push({id:move.id,name:move.name,kind:move.activities[0],tags:activitiesOf(move.id,"Mobility"),
    muscles:move.muscles,...(registry.CLAY[move.id] ?? {frames:[]}),...move.guide,seconds:move.seconds,perSide:move.perSide,cue:move.cue});
}
const sorted = [...first.map(id=>rows.find(r=>r.id===id)), ...rows.filter(r=>!first.includes(r.id))];
const clips = require("../../src/data/ymove-clips.json");
for (const row of sorted) {
  row.hasClip = Object.hasOwn(clips,row.id);
  row.demo = fallbackDemo(row.id, false);
  if (row.demo?.kind === "youtube") row.video = videoFor(row.id);
}
const html = read("local.html")
  .replace("/* activities */", JSON.stringify(ACTIVITIES))
  .replace("/* anatomy */", () => read("anatomy.js"))
  .replace("/* rows */", () => JSON.stringify(sorted).replaceAll("<","\\u003c"));
module.exports = { html, rows: sorted, clay: registry.CLAY };
if (require.main === module) {
fs.mkdirSync(path.join(root,"audit"),{recursive:true});
fs.writeFileSync(path.join(root,"audit/klay-cards.html"),html);
console.log("Built audit/klay-cards.html with", rows.length, "local cards");
}
