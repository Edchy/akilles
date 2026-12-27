// Build the portable comparison from the exact assets checked in the local audit.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const revisions = require('./klay-round5.json');
const dir = path.resolve(__dirname, '../../audit');
const audit = fs.readFileSync(path.join(dir, 'klay-audit.html'),'utf8');
const {data, counts} = JSON.parse(audit.split('const {counts:c,data}=')[1].split(';\n')[0]);
const rows = data.filter(x=>x.flag).sort((a,b)=>Number(b.flag.priority==='high')-Number(a.flag.priority==='high')||a.name.localeCompare(b.name,'en'));
assert.equal(rows.length, counts.flagged);
const files = {};
const pathFor = (id, index) => 'round5/'+id+'-'+index+'.webp';
async function build(){
  if (!rows.length) return console.log('No pending redraws. Preserving the previous board.');
  for (const r of rows) {
    assert(revisions[r.id], r.id);
    [r.change, r.check] = revisions[r.id];
    r.drafts = Array.from({length: 2}, (_,i)=>pathFor(r.id,i));
    for(const f of [...r.frames,...r.drafts]){
      if(files[f])continue;
      const bytes=fs.readFileSync(path.resolve(dir,f));
      await sharp(bytes).raw().toBuffer();
      files[f]='data:image/webp;base64,'+bytes.toString('base64');
    }
    assert(!r.drafts.some(d=>r.frames.some(f=>files[d]===files[f])),r.id);
  }
  const html=fs.readFileSync(path.join(__dirname,'klay-proposals.html'),'utf8').replace('/* dataset */',()=>JSON.stringify({rows,files}).replaceAll('<','\\u003c'));
  fs.writeFileSync(path.join(dir,'klay-round5.html'),html);
  console.log(rows.length,'exercises',Object.keys(files).length,'distinct files');
}
build().catch(error=>{console.error(error);process.exitCode=1});
