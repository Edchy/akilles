// node scripts/audit-extension.cjs /path/to/exercises.json
// Source: https://github.com/yuhonas/free-exercise-db (Unlicense for JSON).
// Use names for review only. Never copy upstream media into the app.
const fs = require("node:fs");
const path = require("node:path");
const load = require("./load-data.cjs");
const library = [...require("./ymove/catalogue.cjs"), ...load("@/data/activities").EXTENDED];
const norm = text => text.toLowerCase().replace(/\bbb\b/g,"barbell").replace(/\bdb\b/g,"dumbbell")
  .replace(/\bkb\b/g,"kettlebell").replace(/[^a-z0-9]/g,"");
const words = text => text.toLowerCase().replace(/\bbb\b/g,"barbell").replace(/\bdb\b/g,"dumbbell")
  .replace(/\bkb\b/g,"kettlebell").replace(/(push|pull|chin|sit)[ -]ups?\b/g,"$1up")
  .split(/[^a-z0-9]+/).filter(w=>w.length>1&&!["of","the","with","to","on"].includes(w))
  .map(w=>w.replace(/s$/,""));
const names = library.flatMap(r=>[r.name,...(r.aliases||[])].map(name=>({id:r.id,name:norm(name),tokens:new Set(words(name))})));
function check({name,category,equipment,id}){
  const key=norm(name);
  const tokens=new Set(words(name));
  const exact=names.filter(e=>e.name===key);
  const similar=exact.length?[]:names.filter(e=>{
    const same=[...tokens].filter(t=>e.tokens.has(t)).length;
    return same>=2 && 2*same/(tokens.size+e.tokens.size)>=0.7;
  });
  const status=exact.length?"Name or alias":similar.length?"Similar wording":"Needs review";
  return {id,name,category,equipment,status,klayIds:[...new Set([...exact,...similar].map(e=>e.id))]};
}
const results=JSON.parse(fs.readFileSync(process.argv[2],"utf8")).map(check);
const folder=path.resolve(__dirname,"../audit");
fs.mkdirSync(folder,{recursive:true});
fs.writeFileSync(path.join(folder,"exercise-overlap.json"),JSON.stringify(results,null,2));
console.table(results.reduce((counts,r)=>{
  const group=counts[r.category]??={"Name or alias":0,"Similar wording":0,"Needs review":0};
  group[r.status]++;
  return counts;
},{}));
for(const status of new Set(results.map(r=>r.status)))console.log(status,results.filter(r=>r.status===status).length);
