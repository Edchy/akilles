const expand = {pullups:"pullup",chinups:"chinup",pushups:"pushup",crunches:"crunch",db:"dumbbell",bb:"barbell",kb:"kettlebell",dumbell:"dumbbell",dumbbells:"dumbbell",kettlebells:"kettlebell",switches:"switch",lying:"lying",single:"one",lateral:"lateral",four:"4",biceps:"bicep",triceps:"tricep",dips:"dip",swings:"swing",circles:"circle",jacks:"jack",jumps:"jump",raises:"raise",curls:"curl",extensions:"extension",legs:"leg",squats:"squat",rows:"row",lunges:"lunge",presses:"press",flies:"fly",flyes:"fly",raise:"raise"};
function words(s){
 return s.toLowerCase().replace(/[’']s\b/g,"").replace(/[^a-z0-9]+/g," ").replace(/\b(push|pull|chin|sit|step|kick|muscle) ups?\b/g,"$1up").replace(/\bl sit\b/g,"lsit").trim().split(/ +/).filter(w=>!["the","on","a","to","with","of"].includes(w)).map(w=>expand[w]||w).sort();
}
const cache = new Map();
const tokens = s=>{if(!cache.has(s))cache.set(s,words(s));return cache.get(s)};
const gear = ["barbell","dumbbell","kettlebell","cable","machine","band","smith","bodyweight"];
const pins={bb_row:"Bent Over Barbell Row",db_row:"Single Arm Dumbbell Row",tuck_lsit:"Tucked L-sit hold",incline_push_up:"Elevated push up",rear_delt_fly:"Reverse Fly",walking_lunge:"Dumbbell Walking Lunge",hip_switch:"90-90 Hip Switch",cat_cow:"Cat Cow"};
module.exports = (row,list)=>{
 const main=tokens(row.name);
 const required=row.gear.map(x=>tokens(x)[0]).filter(x=>gear.includes(x));
 const variants=[main,...row.aliases.filter(x=>x.length>3).map(tokens)];
 const results=[];
 // For these exercises a partial overlap repeatedly suggests unrelated movements.
 const strict = ["shoulder_triple","ball_shoulder","wide_stance","side_kick_swing","front_kick_swing","one_leg_lsit","pike_push_up","farmer_carry","balance_pistol"].includes(row.id);
 for(const item of list){
  const w=tokens(item.title), kit=tokens(item.equipment||"")[0];
  const conflict=required.length && gear.includes(kit) && !required.includes(kit) && !required.some(g=>w.includes(g));
  let best=0;
  if (["jump","kickback","scapular","suitcase","pistol","walking"].some(t=>w.includes(t)&&!main.includes(t)))continue;
  if (["bb_row","db_row"].includes(row.id) && /gorilla|upright/.test(item.title.toLowerCase()))continue;
  if (main.includes("split") && !w.includes("split"))continue;
  if (main.includes("standing")&&w.includes("seated"))continue;
  if (row.id==="arm_circles" && w.includes("dumbbell"))continue;
  if (row.id==="single_leg_ext" && !w.includes("extension"))continue;
  if (row.id==="kb_press" && !w.includes("overhead"))continue;
  for(const [i,parts] of variants.entries()){
   const n=parts.filter(t=>w.includes(t)).length;
   if(!n || (n===1 && parts.length>1 && w.length>1))continue;
   if(n===1 && parts.length===1 && w.length>1 && !w.every(t=>parts.includes(t)||gear.includes(t)||t==="pose")) continue;
   const score=2*n/(parts.length+w.length)-(i ? .12 : 0)+(i===0 && n===main.length && n>1 ? .09 : 0);
   best=Math.max(score,best);
  }
  const exact=main.join(" ")===w.join(" ")&&!conflict;
  if(exact || (!strict && best>=.61) || item.title===pins[row.id]) results.push({item,exact,conflict:!!conflict,score:(item.title===pins[row.id]?2:best)+(required.includes(kit) ? .04 : 0)-(conflict ? .14 : 0)});
 }
 results.sort((a,b)=>b.score-a.score);
 const options=results.filter(x=>x.score>=.56).slice(0,5);
 const first=options[0];
 const variation= first && (first.conflict || ["lying_leg_raise","pistol_squat","assisted_pistol","rolling_pistol","crow_prep","lsit","scapular_pushup","goblet_hold","kb_press","wall_push_up","knee_push_up","kb_goblet_squat","double_kb_front_squat","single_leg_ext"].includes(row.id) || /assisted|jump|incline|decline|preacher|seated|overhead|staggered|hanging|wide grip|lateral|narrow/.test(tokens(first.item.title).filter(w=>!main.includes(w)).join(" ")));
 const status=first?.exact?"Exact name":variation?"Variation":first?"Review":"Unmatched";
 return {status,options};
};
