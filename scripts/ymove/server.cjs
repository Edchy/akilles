// Local, read-only study. Only targeted browse queries, no catalogue dump or saved URLs.
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const {parseEnv} = require("node:util");
const rows = require("./catalogue.cjs");
const preview = require("../ymove-preview.cjs");
const root = path.resolve(__dirname, "../..");
const key = parseEnv(fs.readFileSync(path.join(root, ".local.env"), "utf8")).YMOVE_API_KEY;
if (!key) throw Error("Set YMOVE_API_KEY in .local.env");
const terms = `90-90|cat cow|romanian deadlift|bench press|floor press|incline press|chest press|dip|push-up|push up|incline fly|crossover|pec deck|chest fly|dumbbell fly|overhead press|shoulder press|arnold press|tripod|headstand|wall walk|handstand|support hold|l-sit|crow|tabletop|bridge|pull-up|pull up|front lever|muscle up|pulldown|chin up|pullover|bent over row|cable row|supported row|machine row|dumbbell row|kettlebell row|t-bar|inverted row|squat|deadlift|good morning|hip thrust|back extension|nordic|kettlebell swing|pull through|lunge|step up|leg press|leg extension|leg curl|hip abduction|side lying leg|adduction|kickback|lateral raise|rear delt|face pull|front raise|reverse fly|upright row|shrug|bicep curl|hammer curl|preacher|spider curl|concentration curl|reverse curl|barbell curl|cable curl|dumbbell curl|ez bar|tricep|pushdown|skull|calf raise|jump|slam|dead hang|leg raise|crunch|torso|hollow|plank|sit up|ab wheel|knee raise|russian twist|pallof|woodchop|sit to stand|dead bug|superman|bird dog|hamstring curl|suspension row|carry|turkish|high pull|treadmill|rowing machine|ski erg|bike|stair|elliptical|jog|skipping|rope jump|couch stretch|greatest stretch|figure 4|figure four|hamstring stretch|hip flexor stretch|forward fold|calf stretch|twist|knees to chest|child|chest stretch|lat stretch|shoulder stretch|stance|leg swing|ball on wall|pull apart|external rotation|arm circle|wall slide|y raise|scapular|thread the needle|downward|pigeon|cobra|knee circle|kick swing|internal rotation|hip opener|kick up|ankle|frog`.split('|');
const pool = new Map(), failed = [];
let done = 0;
async function audit() {
  for (const search of terms) {
    const params = new URLSearchParams({search, includeVideos:"false",pageSize:"100"});
    try {
      const response = await fetch("https://exercise-api.ymove.app/api/v2/exercises?"+params, {
        headers:{"X-API-Key":key}, redirect:"error", signal:AbortSignal.timeout(12000)
      });
      if ([401,403,429].includes(response.status)) { console.warn("Paused",response.status);break; }
      if (!response.ok) throw Error();
      const {data} = await response.json();
      for (const {id,title,equipment,muscleGroup,muscleGroups,secondaryMuscles,instructions,importantPoints,difficulty,hasVideo} of data) {
        pool.set(id,{id,title,equipment,muscleGroup,muscleGroups,secondaryMuscles,instructions,importantPoints,difficulty,hasVideo});
      }
    } catch { failed.push(search); }
    done++;
    await new Promise(resolve=>setTimeout(resolve,420));
  }
  console.log("Searches",done, "failed", failed.length);
}
const files = {
  "/":["index.html","text/html"], "/style.css":["style.css","text/css"], "/ui.js":["ui.js","text/javascript"],
  "/anatomy.js":["anatomy.js","text/javascript"], "/audit":["audit.html","text/html"],
  "/bold":["../../node_modules/@expo-google-fonts/barlow-condensed/800ExtraBold/BarlowCondensed_800ExtraBold.ttf","font/ttf"],
  "/text":["../../node_modules/@expo-google-fonts/archivo/600SemiBold/Archivo_600SemiBold.ttf","font/ttf"]
};
const serve = preview((req,res)=>{
  if(req.url==="/matches"){
    const file = require.resolve("./match.cjs");
    delete require.cache[file];
    const match = require(file);
    const list = [...pool.values()];
    res.setHeader("Content-Type","application/json");
    return res.end(JSON.stringify({done,total:terms.length,failed,rows:rows.map(row=>({...row,...match(row,list)}))}));
  }
  if(!Object.hasOwn(files,req.url)) return res.writeHead(404).end();
  const [file,type]=files[req.url];
  res.setHeader("Content-Type",type+"; charset=utf-8");
  res.end(fs.readFileSync(path.join(__dirname,file)));
});
http.createServer(async(req,res)=>{
  res.setHeader("Cache-Control","no-store");
  if(req.headers.host!=="127.0.0.1:8094" || req.headers["sec-fetch-site"]==="cross-site" || req.method!=="GET")return res.writeHead(403).end();
  try{await serve(req,res);}catch{res.writeHead(503).end();}
}).listen(8094,"127.0.0.1",()=>{console.log("http://127.0.0.1:8094");audit();});
