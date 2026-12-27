// Pick a character once per exercise, never per frame or at runtime.
// node art/casting.cjs [exercise-id ...] prints the next art brief(s).
const {difficultyOf} = require('../scripts/load-data.cjs')('@/data/difficulty');
const cast = require('./clay/cast.json');
const pools = {
  Beginner: ['ingrid','arne'],
  Intermediate: ['maeve','rosa','dele','kenji','noor','kofi','arne','ingrid'],
  Advanced: ['noor','kenji','kofi'],
};

function pickCast(id, current) {
  const level = difficultyOf(id);
  if (!level) return current;
  const pool = pools[level];
  if (pool.includes(current)) return current;
  let hash = 0;
  for (const char of id) hash = (Math.imul(31, hash) + char.charCodeAt(0)) >>> 0;
  return pool[hash % pool.length];
}

function brief(id, current) {
  const character = pickCast(id, current);
  if (!character || !cast[character]) throw new Error('Missing cast or difficulty for '+id);
  return {id, difficulty: difficultyOf(id), character, sheet:'art/clay/sheet-'+character+'.png', ...cast[character]};
}

module.exports={pools,pickCast,brief};
if (require.main === module) {
  const rows = require('../scripts/ymove/local.cjs').rows;
  const ids = process.argv.slice(2);
  const shipped = {...require('./clay/classic.json'),...require('./clay/lifts.json'),...require('./clay/expansion.json')};
  const requested = ids.length ? ids : rows.map(r=>r.id);
  console.log(JSON.stringify(requested.map(id=>{
    const row=rows.find(r=>r.id===id);
    if(!row) throw new Error('Unknown exercise '+id);
    const entry=shipped[id];
    return {...brief(id,entry?.cast), name:row.name, steps:row.steps, poseReference:entry?.poseReference, current:entry?.cast};
  }),null,2));
}
