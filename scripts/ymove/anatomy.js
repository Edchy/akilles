// Original symmetric schematic. Map related API tags to surface regions once.
const areas = {
  Chest:/chest|pectoral/, Shoulders:/shoulder|deltoid|rotator.cuff|infraspinatus|teres.minor/,
  Biceps:/bicep(?!s.femoris)|brachialis/, Triceps:/tricep/, Forearms:/forearm|wrist|brachioradialis/,
  'Upper back':/upper.back|middle.back|rhomboid|traps|trapezius/, Lats:/latissimus|^lats$|teres.major/,
  'Lower back':/lower.back|spinal.erector|erector.spinae/, Abs:/abs|abdominis|abdominal/,
  Obliques:/oblique|serratus/, Glutes:/glute|abductor|tensor.fascia/, 'Hip flexors':/hip.flexor|iliopsoas/,
  Adductors:/adductor|inner.thigh/, Quads:/quad|vastus|rectus.femoris/, Hamstrings:/hamstring|femoris|semitend|semimembr/,
  Calves:/calf|calves|gastrocnemius|soleus/, Shins:/tibialis|shin/, Neck:/neck|sternocleidomastoid/
};
const label = s=>s.replaceAll('_',' ').replace(/^./,c=>c.toUpperCase());
const groups = t=>({back:['Upper back','Lats','Lower back'],core:['Abs','Obliques'],legs:['Quads','Hamstrings','Calves'],arms:['Biceps','Triceps'],hips:['Hip flexors','Glutes']}[t] || Object.keys(areas).filter(a=>areas[a].test(t)).slice(0,1));
const body={
  neutral:"M60 3Q48 3 48 15L49 25 55 33H60 M51 29L50 37 31 45Q23 48 22 63L16 86Q10 96 10 110L6 125 1 133 2 145 5 146 6 137 11 133 12 141 15 139 14 128 25 102 28 91 36 74 40 95 35 113Q29 130 34 153L41 177Q36 197 44 219L46 237 39 246Q39 250 53 248L54 234 55 209 55 182 59 143 60 136Z",
  Neck:"M52 32L59 37V47L48 39Z",
  Shoulders:"M37 44Q21 44 22 68L32 62 40 49Z",
  Forearms:"M17 86L25 91 20 109 11 126 7 125 11 98Z",
};
const front={
  Chest:"M59 49L44 43 33 60 43 68 58 66Z",
  Biceps:"M32 63L22 69 17 85 25 89 32 78 35 68Z",
  Abs:"M59 69L48 70 50 82 59 82Z M59 84H50L49 94H59Z M59 96H49L48 104 59 119Z",
  Obliques:"M36 67L46 71 48 84 46 103 39 99 40 88Z",
  'Hip flexors':"M39 102L46 107 57 123 48 119 35 114Z",
  Quads:"M35 116L46 121 51 142 47 172 41 170 34 146Z M52 146L57 144 54 171 49 175Z",
  Adductors:"M48 122L59 130 57 142 53 145Z",
  Shins:"M42 184L48 190 51 226 47 222 41 201Z",
  Calves:"M50 187L55 181 54 212 52 222Z"
};
const posterior={
  'Upper back':"M59 37L43 41 35 54 49 59 59 76Z M36 56L48 62 55 74 41 68Z",
  Lats:"M36 68L54 78 51 97 41 92Z",
  'Lower back':"M59 77L55 80 53 98 41 94 38 107 59 113Z",
  Triceps:"M33 63L22 68 17 85 25 89 33 76Z",
  Glutes:"M37 109L58 115 59 132Q47 141 33 131L34 119Z",
  Hamstrings:"M33 134L45 138 48 172 42 167 35 151Z M47 138L58 136 54 172 50 168Z",
  Calves:"M42 182L47 186 48 211 44 214 40 201Z M49 185L54 180 56 198 52 214 50 211Z"
};
function anatomy(item){
 const primary=item.muscleGroup, tags=[...new Set(item.muscleGroups||[])];
 const main=new Set(groups(primary)), support=new Set(tags.filter(t=>t!==primary).flatMap(groups).filter(t=>!main.has(t)));
 // Prefer a specific region over an umbrella term such as legs.
 for(const t of item.secondaryMuscles||[]) {
   const parts=groups(t);
   if(parts.length===1 && !main.has(parts[0])) support.add(parts[0]);
 }
 return muscleMaps(main,support)+'<div class="legend"><b>Primary</b><span>'+esc(label(primary))+'</span><b>Supporting</b><span>'+esc([...support].join(', ')||'No specific regions listed')+'</span></div><details><summary>'+tags.length+' muscle tags</summary><p>'+esc(tags.map(label).join(', '))+'</p><p>Grouped by area. Colour shows involvement, not effort. Broad or internal regions may have no separate highlight.</p></details>';
}

function muscleMaps(main,support){
 const diagram=(side,paths)=>{
   const half=Object.entries({...body,...paths}).map(([region,d])=>'<path d="'+d+'" fill="'+(main.has(region)?'#5928dc':support.has(region)?'#bba5f3':'#d7d6d3')+'"/>').join('');
   return '<figure><svg aria-hidden="true" viewBox="0 0 120 252" stroke="white" stroke-width="1.25" stroke-linejoin="round">'+half+'<g transform="translate(120 0) scale(-1 1)">'+half+'</g></svg><figcaption>'+side+'</figcaption></figure>';
 };
 return '<div class="maps">'+diagram("Front",front)+diagram("Back",posterior)+'</div>';
}
