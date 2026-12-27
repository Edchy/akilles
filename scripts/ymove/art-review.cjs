// Build a portable, offline review of the new artwork. No API or app server required.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const { rows } = require('./local.cjs');
const expansion = require('../../art/clay/expansion.json');
const classic = require('../../art/clay/classic.json');
const {difficultyOf} = require('../load-data.cjs')('@/data/difficulty');
const files = new Set();
const groups = Object.entries({...expansion, wall_sit: classic.wall_sit, tree_pose: classic.tree_pose,
  band_pull_apart:classic.band_pull_apart, band_external_rotation:classic.band_external_rotation})
  .map(([id, {frames,cast,poseReference,referenceNote}]) => {
    const {name, steps, frames: active} = rows.find(row => row.id === id);
    const images = [...new Set(frames)].map(file => {
      if (!active.includes('../assets/clay/' + file) || files.has(file)) throw Error(file);
      files.add(file);
      const positions = frames.flatMap((f,i)=> f === file ? [i+1] : []);
      const data = fs.readFileSync(path.join(root,'assets/clay',file),'base64');
      return {file, positions, src:'data:image/webp;base64,'+data};
    });
    return {id,name,steps,images,cast,poseReference,referenceNote,difficulty:difficultyOf(id)};
  }).sort((a,b)=>a.name.localeCompare(b.name,'en'));
const html = fs.readFileSync(path.join(__dirname,'art-review.html'),'utf8')
  .replace('/* gallery */',()=>JSON.stringify(groups).replaceAll('<','\\u003c'));
fs.mkdirSync(path.join(root,'audit'),{recursive:true});
fs.writeFileSync(path.join(root,'audit/klay-art-review.html'),html);
console.log(groups.length,'exercises,',files.size,'images');
// Keep the earlier standalone landmine review URL current for existing reviewers.
fs.writeFileSync(path.join(root,'audit/landmine-review.html'),
  html.replace("location.hash.slice(1);","location.hash.slice(1) || 'landmine';")
    .replace("location.hash=$('#set').value;", "location.hash=$('#set').value || 'all';"));
