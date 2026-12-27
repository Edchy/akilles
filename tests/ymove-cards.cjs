const test = require("node:test");
const assert = require("node:assert/strict");
const rows = require("../scripts/ymove/catalogue.cjs");
const match = require("../scripts/ymove/match.cjs");
const row = id => rows.find(r => r.id === id);
const candidate = (title, equipment="mat") => ({title,equipment});
test("match primary mobility clips ahead of similar variations",()=>{
  for (const [id,title,other] of [["hip_switch","90-90 Hip Switch","90/90 Stretch"],["cat_cow","Cat Cow","Seated Cat Cow"]]) {
    const result = match(row(id),[candidate(other),candidate(title)]);
    assert.equal(result.status,"Exact name");
    assert.equal(result.options[0].item.title,title);
  }
});
test("avoid unrelated exercises and distinguish equipment",()=>{
  assert.equal(match(row("one_leg_lsit"),[candidate("Single Leg Wall Sit")]).status,"Unmatched");
  assert.equal(match(row("bb_row"),[candidate("Upright Barbell Row","barbell")]).status,"Unmatched");
  assert.notEqual(match(row("rdl"),[candidate("Romanian Deadlift","dumbbell")]).status,"Exact name");
});
test("both previews use existing Klay guides",()=>{
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
  for(const id of ["cat_cow","hip_switch"]) assert.ok(row(id).steps.length);
});

test("timer survives the flip, guide tabs work and pause holds on return", async()=>{
  const fs = require("node:fs");
  const vm = require("node:vm");
  const elements = new Map();
  const element = key => {
    if(!elements.has(key))elements.set(key,{
      classList:{toggle(){}},focus(){},setAttribute(){},getAttribute(){return null;},
      pause(){},load(){},removeAttribute(){},play(){return Promise.resolve()}
    });
    return elements.get(key);
  };
  let now=1000;
  const data = rows.filter(r=>["cat_cow","hip_switch"].includes(r.id)).map(r=>({...r,options:[{item:{
    muscleGroup:"back",muscleGroups:["back","abs"],instructions:["step"],importantPoints:["tip"]
  }}]}));
  const context = {
    document:{querySelector:element,querySelectorAll:s=>[element(s),element(s+1),element(s+2)]},
    matchMedia:()=>({matches:false}),location:{hash:""},Date:{now:()=>now},setInterval:fn=>context.tickFn=fn,
    fetch:async()=>({ok:true,json:async()=>({rows:data,url:"https://example.org/clip"})})
  };
  vm.runInNewContext(["anatomy","ui"].map(n=>fs.readFileSync(require.resolve("../scripts/ymove/"+n+".js"),"utf8")).join("\n"),context);
  await new Promise(resolve=>setImmediate(resolve));
  element(".start").onclick();
  element("#flip").onclick();
  assert.ok(element(".front").inert);
  assert.match(element("#info").innerHTML,/Supporting/);
  now+=2000;context.tickFn();
  assert.equal(element(".clock1").textContent,"0:28");
  element(".tabs button1").onclick();
  assert.match(element("#info").innerHTML,/step/);
  element(".tabs button2").onclick();
  assert.match(element("#info").innerHTML,/tip/);
  element(".start1").onclick();element("#return").onclick();
  now+=2000;context.tickFn();
  assert.equal(element(".clock").textContent,"0:28");
  assert.ok(element(".back").inert);
  element(".next").onclick();
  assert.equal(element(".clock").textContent,"0:45");
});

test("the media switch preserves local guides and restores YouTube on stream failure",async()=>{
  const {html,rows:cards}=require("../scripts/ymove/local.cjs");
  const vm=require("node:vm");
  const elements=new Map();
  const el=key=>{
    if(!elements.has(key))elements.set(key,{
      classList:{toggle(){}},focus(){},removeAttribute(k){delete this[k]},
      append(){},remove(){},pause(){},play(){return Promise.resolve()}
    });
    return elements.get(key);
  };
  let requests=0;
  const context={
    document:{querySelector:el,querySelectorAll:()=>[],createElement:el},
    location:{protocol:"http:",hostname:"127.0.0.1",hash:""},
    matchMedia:()=>({matches:false}),AbortController,setTimeout:()=>1,clearTimeout(){},
    fetch:async()=>{requests++;return {ok:true,json:async()=>({url:"https://example.org/demo"})}}
  };
  vm.runInNewContext(html.split("<script>")[1].split("</script>")[0],context);
  for(const [index,r] of cards.entries()){
    context.select(index);
    assert.ok(el("#info").innerHTML.includes('<div class="maps">'),r.id);
    assert.ok(el("#info").innerHTML.includes("<li>"),r.id);
    assert.equal(el("#youtube").hidden,!r.video,r.id);
    if(r.video)assert.ok(el("#youtube").href.endsWith(r.video.youtube));
    assert.ok(vm.runInNewContext('rows[i].muscles.every(m=>groups(m).length)',context),r.id);
  }
  context.select(0);
  assert.equal(requests,0);
  const info=el("#info").innerHTML;
  el("#mode input").checked=true;
  await el("#mode input").onchange();
  assert.equal(requests,1);
  assert.equal(el("img").hidden,true);
  assert.equal(el("#youtube").hidden,false);
  el("video").onloadeddata();
  assert.ok(el("#youtube").hidden);
  assert.equal(el("#youtube").href,undefined);
  el("#flip").onclick();
  assert.equal(el("#info").innerHTML,info);
  el("video").onerror();
  assert.equal(el("img").hidden,true);
  assert.equal(el("img").src,undefined);
  assert.equal(el("#youtube").hidden,false);
  assert.ok(el(".front").inert);
  assert.equal(el("#info").innerHTML,info);
});

test("activity filters overlap without duplicating cards or confusing timed carries with holds",()=>{
  const { rows }=require("../scripts/ymove/local.cjs");
  const tags=id=>rows.find(r=>r.id===id).tags;
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
  for(const category of ["Yoga","Balance","Isometric"])assert.ok(tags("tree_pose").includes(category));
  assert.ok(tags("mountain_climbers").includes("Cardio"));
  assert.ok(tags("line_hops").includes("Plyometric"));
  assert.ok(!tags("farmer_carry").includes("Isometric"));
  assert.ok(!tags("band_pull_apart").includes("Stretching"));
  assert.ok(tags("cat_cow").includes("Mobility"));
});

test("every media audit row matches the app catalogue and local files", () => {
  const coverage = require("../scripts/ymove/coverage.cjs");
  const { execFileSync } = require("node:child_process");
  const audit = JSON.parse(execFileSync(process.execPath, ["scripts/audit-exercise-library.cjs", "--json"], {maxBuffer: 4000000}));
  assert.deepEqual(coverage.map(r=>r.id).sort(),audit.map(r=>r.id).sort());
  for(const row of coverage){
    for(const frame of row.frames) assert.ok(require("node:fs").existsSync(require("node:path").resolve("audit",frame)),row.id);
    assert.equal(row.video==="Mapped",audit.find(x=>x.id===row.id).ymove,row.id);
  }
  for(const id of ["tree_pose","mountain_pose","chair_pose","wall_sit"]) assert.equal(coverage.find(x=>x.id===id).frames.length,1);
  for(const id of ["db_squat_press_combo","shoulder_triple","biceps_triple"]) assert.equal(coverage.find(x=>x.id===id).video,"Combo");
});
