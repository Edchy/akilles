const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

// Exercise the real store without a native runtime.
const modules = new Map();
function load(name) {
  if (name === "@react-native-async-storage/async-storage") return {};
  if (!name.startsWith("@/")) return require(name);
  const filename = path.resolve(__dirname, "../src", name.slice(2)) + ".ts";
  if (modules.has(filename)) return modules.get(filename).exports;
  const module = { exports: {} };
  modules.set(filename, module);
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  vm.runInNewContext(outputText, { module, exports: module.exports, require: load, process, console, Date }, { filename });
  return module.exports;
}

const store = load("@/store/session");
const find = load("@/lib/find-exercise");
const { byId, EXERCISES } = load("@/data/exercises");
const tags = load("@/data/exercise-tags");
const kit = load("@/data/kit");

const names = (state, workoutId) => {
  const w = store.workoutById(state, workoutId);
  return w.exercises.map((e) => store.lookup(state, store.chosen(state, workoutId, e)).name);
};

/** A blank workout of your own, as the store once made one; for the setup below. */
const addWorkout = (s, id, name) => ({ ...s, workouts: [...s.workouts, { id, name, subtitle: "", exercises: [], cardio: { open: null, close: null }, daily: null, warmup: null, mobility: null }] });

/** Move a slot within its workout; for the setup below. */
const moveEntry = (s, workoutId, from, to) => ({ ...s, workouts: s.workouts.map((w) => {
  if (w.id !== workoutId) return w;
  const exercises = [...w.exercises];
  exercises.splice(to, 0, ...exercises.splice(from, 1));
  return { ...w, exercises };
}) });

test("adding an exercise puts it at the bottom of the workout, in its own movement's slot", () => {
  const s = store.resetToDefault();
  const before = names(s, "push").length;
  const added = store.addExerciseToWorkout(s, "push", "pullup");
  const w = store.workoutById(added, "push");
  assert.equal(w.exercises.length, before + 1);
  const entry = w.exercises.at(-1);
  assert.equal(entry.pattern, "vertical_pull");
  assert.equal(store.chosen(added, "push", entry), "pullup");
});

test("one from the library joins your exercises on the way in", () => {
  const s = store.resetToDefault();
  const hidden = s.hidden[0];
  assert.ok(hidden, "the default pool hides something");
  const added = store.addExerciseToWorkout(s, "push", hidden);
  assert.ok(!added.hidden.includes(hidden));
  assert.ok(store.catalogue(added).some((e) => e.id === hidden));
});

test("an exercise the workout already has is refused", () => {
  const s = store.resetToDefault();
  const w = store.workoutById(s, "push");
  const already = store.chosen(s, "push", w.exercises[0]);
  assert.equal(store.addExerciseToWorkout(s, "push", already), s);
});

test("creating one makes it yours and puts it straight in", () => {
  const s = store.resetToDefault();
  const made = store.createExerciseInWorkout(s, "pull", {
    id: "custom_meadows_row",
    name: "Meadows row",
    patterns: ["horizontal_pull"],
    increment: 2.5,
  });
  assert.ok(made.custom.some((e) => e.name === "Meadows row"));
  assert.equal(names(made, "pull").at(-1), "Meadows row");
});

test("search finds what people type, best first", () => {
  const all = store.everyExercise(store.resetToDefault());
  const first = (q) => find.searchExercises(all, q)[0]?.name;
  assert.equal(first("pull ups"), "Pull-up");
  assert.equal(first("Pullups"), "Pull-up");
  assert.match(first("squats"), /squat/i);
  assert.match(first("leg press"), /^Leg press/);
  assert.ok(find.searchExercises(all, "chest").length >= 4, "a muscle finds its exercises");
  assert.equal(find.searchExercises(all, "zzzz").length, 0);
  assert.ok(find.hasName(all, "pull-up"));
  assert.ok(find.hasName(all, "pull ups"), "a plural is the same exercise");
  assert.ok(!find.hasName(all, "meadows row"));
});

test("search leaves out the speed lifts that belong only to the power day", () => {
  const all = store.everyExercise(store.resetToDefault());
  assert.ok(all.every((e) => !e.restricted));
});

test("equipment and overlapping movement tags are searchable and filterable", () => {
  const all = store.everyExercise(store.resetToDefault());
  assert.ok(find.searchExercises(all, "kettlebell").some((e) => e.id === "kb_goblet_squat"));
  assert.ok(find.searchExercises(all, "hollow body").some((e) => e.id === "hollow_hold"));
  assert.ok(find.searchExercises(all, "chest triceps").some((e) => e.id === "bench"));
  const { familyOf } = load("@/data/families");
  for (const id of ["face_pull", "rear_delt_fly", "cable_rear_delt_fly", "db_shrug", "bb_shrug", "upright_row"]) {
    assert.equal(familyOf(byId(id)), "pull", id);
    assert.ok(!find.exerciseTags(byId(id)).includes("Push"), id);
  }
  assert.equal(byId("face_pull").patterns[0], "shoulders", "display correction preserves rep and substitution rules");
});

test("bodyweight and no equipment are different: pull-ups still need a bar", () => {
  const pullup = byId("pullup");
  assert.ok(find.exerciseTags(pullup).includes("Bodyweight"));
  assert.ok(find.exerciseTags(pullup).includes("Pull-up bar"));
});

test("anatomy and movement search do not inherit a convenient workout slot", () => {
  const adduction = byId("hip_adduction");
  assert.ok(adduction.patterns.includes("hamstrings"), "existing slot compatibility stays intact");
  assert.ok(find.searchExercises([adduction], "inner thighs").length);
  assert.equal(find.searchExercises([adduction], "hamstrings").length, 0);
  assert.ok(find.searchExercises(EXERCISES, "resisting rotation").some((e) => e.id === "pallof_press"));
  assert.ok(find.searchExercises(EXERCISES, "kettlebell glutes").some((e) => e.id === "kb_goblet_squat"));
  assert.ok(find.searchExercises(EXERCISES, "bodyweight pull").some((e) => e.id === "pullup"));
});

test("explicit discovery tags describe a new movement without changing its slot", () => {
  const carry = { id: "custom_carry", name: "Suitcase walk", patterns: ["abs"], increment: 4,
    equipment: ["kettlebell"], movements: ["carry"], muscles: ["obliques", "forearms"] };
  assert.ok(find.searchExercises([carry], "kettlebell carry").length);
  assert.ok(find.searchExercises([carry], "forearms").length);
  assert.equal(find.searchExercises([carry], "trunk flexion").length, 0);
  assert.equal(carry.patterns.join(), "abs");
});

test("equipment requirements combine with AND; an anchor is not optional", () => {
  const exercise = { id: "custom_band_press", name: "Band press", patterns: ["horizontal_push"],
    increment: 1, equipment: ["resistance_band", "band_anchor"] };
  const created = store.createExerciseInWorkout(store.resetToDefault(), "push", exercise);
  assert.ok(find.searchExercises([exercise], "bands").length);
  assert.ok(!kit.fits(exercise, { gear: ["resistance_band"] }));
  assert.ok(kit.fits(exercise, { gear: ["resistance_band", "band_anchor"] }));
  assert.ok(kit.fits(exercise, kit.GYM));
  const storage = load("@/store/storage");
  const restored = storage.fromSaved(storage.toSaved(created));
  assert.equal(restored.custom.find((e) => e.id === exercise.id).equipment.join(), exercise.equipment.join());
});

test("the existing pool has valid discovery tags, distinct ball equipment and no false knee curls", () => {
  for (const exercise of EXERCISES) {
    assert.ok(tags.movementsOf(exercise).length, exercise.id);
    assert.ok(tags.musclesOf(exercise).length, exercise.id);
    for (const tag of tags.movementsOf(exercise)) assert.ok(tags.MOVEMENT_LABEL[tag], exercise.id);
    for (const tag of tags.musclesOf(exercise)) assert.ok(tags.MUSCLE_LABEL[tag], exercise.id);
  }
  assert.equal(tags.movementsOf(byId("hip_thrust")).join(), "hip_extension");
  assert.equal(tags.movementsOf(byId("db_rdl")).join(), "hinge");
  assert.equal(tags.movementsOf(byId("leg_press")).join(), "squat");
});

test("a blank workout is empty; twenty exercises can be added, reordered, copied and started", () => {
  let state = addWorkout(store.resetToDefault(), "twenty", "Long workout");
  let built = store.buildWorkout(store.setNextWorkout(state, "twenty"));
  assert.equal(built.active.items.length, 0);
  const ids = store.everyExercise(state).filter((e) => !e.restricted).slice(0, 20).map((e) => e.id);
  for (const id of ids) state = store.addExerciseToWorkout(state, "twenty", id);
  const before = store.workoutById(state, "twenty");
  assert.equal(before.exercises.length, 20);
  state = moveEntry(state, "twenty", 19, 0);
  assert.equal(store.workoutById(state, "twenty").exercises[0].id, before.exercises[19].id);
  state = store.copyWorkout(state, "twenty", "copy_twenty");
  assert.equal(store.workoutById(state, "copy_twenty").exercises.length, 20);
  built = store.buildWorkout(store.setNextWorkout(state, "copy_twenty"));
  assert.equal(built.active.items.length, 20);
  assert.equal(new Set(built.active.items.map((e) => e.exerciseId)).size, 20);
  for (let i = 0; i < 20; i++) assert.equal(store.goToCard(built, i).active.cursor, i);
  assert.equal(store.finishWorkout(built).log.length, 0, "browsing a large workout must not record training");
});

test("custom equipment and multiple movement tags survive saving and fit the right kit", () => {
  const storage = load("@/store/storage");
  const kit = load("@/data/kit");
  let state = store.createExerciseInWorkout(store.resetToDefault(), "push", {
    id: "custom_clean_press", name: "Kettlebell clean and press", patterns: ["vertical_push", "hinge"], equipment: ["kettlebell"], increment: 4,
  });
  state = storage.fromSaved(storage.toSaved(state));
  const exercise = store.everyExercise(state).find((e) => e.id === "custom_clean_press");
  assert.equal(kit.fits(exercise, { gear: [] }), false);
  assert.equal(kit.fits(exercise, { gear: ["kettlebell"] }), true);
});

test("library groups follow movement rather than muscles or convenient workout slots", () => {
  const { categoriesOf, CATEGORY_LABEL } = load("@/data/exercises");
  for (const ex of EXERCISES) {
    const categories = categoriesOf(ex);
    assert.ok(categories.length, ex.id);
    for (const c of categories) assert.ok(CATEGORY_LABEL[c], `${ex.id}: ${c}`);
  }
  for (const id of ["deadlift", "db_rdl", "kb_single_leg_rdl", "hip_thrust"]) assert.equal(categoriesOf(byId(id)).join(), "hinge", id);
  for (const id of ["leg_curl", "hip_adduction", "hip_abduction"]) assert.equal(categoriesOf(byId(id)).join(), "legs", id);
  assert.equal(categoriesOf(byId("farmer_carry")).join(), "carry");
  assert.equal(categoriesOf(byId("plank")).join(), "core");
});

test("muscle and equipment filters combine within a movement without hiding variants", () => {
  const filter = find.filterExercises;
  const all = store.everyExercise(store.resetToDefault());
  const hinges = filter(all, { category: "hinge", muscles: ["hamstrings"], equipment: ["dumbbells", "kettlebell"] });
  assert.ok(hinges.some((e) => e.id === "db_rdl"));
  assert.ok(hinges.some((e) => e.id === "kb_rdl"));
  assert.ok(!hinges.some((e) => e.id === "rdl"));
  assert.ok(filter(all, { category: "push", muscles: ["chest"], equipment: ["barbell"] }, "bench").some((e) => e.id === "bench"));
  assert.ok(!filter(all, { equipment: ["none"] }).some((e) => e.id === "pullup"));
  assert.equal(filter(all, { category: "hinge", equipment: ["barbell"] }, "biceps").length, 0);
});

test("difficulty filters strength and timed movements alongside equipment, activity and search", () => {
  const { matchesMove } = load("@/data/exercise-details");
  const { ROUTINE_MOVES, CARDIO, AWAY_CARDIO } = load("@/data/conditioning");
  const { difficultyOf } = load("@/data/difficulty");
  const timed = [...ROUTINE_MOVES, ...CARDIO, ...AWAY_CARDIO];
  assert.equal(find.filterByDifficulty(timed, null), timed);
  const yoga = find.filterByDifficulty(timed, "Beginner").filter(m => matchesMove(m, "cat", "Yoga"));
  assert.ok(yoga.some(m => m.id === "cat_cow"));
  const beginnerCardio = find.filterByDifficulty(CARDIO, "Beginner");
  assert.ok(beginnerCardio.length > 0);
  assert.ok(beginnerCardio.every(m => difficultyOf(m.id) === "Beginner"));
  const presses = find.filterExercises(find.filterByDifficulty(EXERCISES, "Intermediate"), { equipment: ["barbell"] }, "bench");
  assert.ok(presses.some(e => e.id === "bench"));
  assert.ok(presses.every(e => difficultyOf(e.id) === "Intermediate"));
  assert.ok(!find.filterByDifficulty(EXERCISES, "Beginner").some(e => e.id === "bench"));
});

test("body areas group muscles without merging movement, anatomy and equipment", () => {
  const { bodyAreasOf, BODY_AREA_MUSCLES } = tags;
  for (const ex of EXERCISES) assert.ok(bodyAreasOf(ex).length, ex.id);
  assert.equal(bodyAreasOf(byId("pushdown")).join(), "arms");
  assert.ok(find.exerciseTags(byId("pushdown")).includes("Push"));
  assert.ok(find.exerciseTags(byId("pushdown")).includes("Arms"));
  assert.ok(find.exerciseTags(byId("pushdown")).includes("Triceps"));
  assert.ok(find.exerciseTags(byId("pushdown")).includes("Cable"));
  assert.ok(BODY_AREA_MUSCLES.thighs.includes("hamstrings"));
  assert.ok(BODY_AREA_MUSCLES.thighs.includes("quads"));
  assert.ok(bodyAreasOf(byId("bench")).includes("arms"), "compound exercises retain overlapping muscle tags");
});

test("everyday body-area names and muscle synonyms are searchable", () => {
  for (const [query, id] of [["arms", "db_curl"], ["arms", "pushdown"], ["back", "lat_pulldown"],
    ["chest", "bench"], ["shoulders", "lateral_raise"], ["delts", "rear_delt_fly"],
    ["deltoids", "db_shoulder"], ["thighs", "leg_ext"], ["thighs", "leg_curl"],
    ["hamstrings", "leg_curl"], ["hams", "db_rdl"], ["pecs", "bench"]]) {
    assert.ok(find.searchExercises(EXERCISES, query).some((e) => e.id === id), `${query}: ${id}`);
  }
});

test("body-area filters can be broad or refined by muscle and equipment", () => {
  const arms = find.filterExercises(EXERCISES, { areas: ["arms"] });
  assert.ok(arms.some((e) => e.id === "db_curl"));
  assert.ok(arms.some((e) => e.id === "pushdown"));
  const triceps = find.filterExercises(EXERCISES, { category: "push", areas: ["arms"], muscles: ["triceps"], equipment: ["cable"] });
  assert.ok(triceps.some((e) => e.id === "pushdown"));
  assert.ok(!triceps.some((e) => e.id === "db_curl"));
  assert.equal(find.filterExercises(EXERCISES, { areas: ["arms"], muscles: ["hamstrings"] }).length, 0);
  const thighs = find.filterExercises(EXERCISES, { areas: ["thighs"], muscles: ["hamstrings"] });
  assert.ok(thighs.some((e) => e.id === "leg_curl"));
  assert.ok(thighs.some((e) => e.id === "db_rdl"));
  assert.ok(!thighs.some((e) => e.id === "leg_ext"));
});

test("search matches from the start of a word, and a muscle finds the exercises for it first", () => {
  const found = (q) => find.searchExercises(EXERCISES, q);
  // "tri" is triceps, never hamsTRIngs.
  const tri = found("tri");
  assert.ok(tri.length > 0);
  assert.ok(!tri.some((e) => e.id === "ball_hamstring_curl"), "no hamstring curl for tri");
  for (const e of tri.slice(0, 8)) assert.ok(tags.musclesOf(e)[0] === "triceps" || e.name.startsWith("Tri"), `${e.name} is a triceps exercise, or named Tri…`);
  // One without the muscle in its name is up with the ones that have it.
  const tricep = found("tricep").map((e) => e.id);
  assert.ok(tricep.indexOf("rope_pushdown") >= 0 && tricep.indexOf("rope_pushdown") < 3, tricep.slice(0, 6).join());
  // Words run together still find a hyphenated name.
  assert.ok(found("pullup").some((e) => e.id === "pullup"));
});

test("card details and discovery use the same tags across activities", () => {
  const { exerciseDetails, matchesMove } = load("@/data/exercise-details");
  const { stretchById } = load("@/data/conditioning");
  const bench = exerciseDetails("db_bench", byId("db_bench"));
  assert.deepEqual([...bench.primary], ["chest"]);
  assert.deepEqual([...bench.supporting], ["triceps", "shoulders"]);
  for (const [, values] of bench.rows) {
    for (const value of values) assert.ok(find.exerciseTags(byId("db_bench")).includes(value), value);
  }
  assert.ok(find.searchExercises(EXERCISES, "beginner compound dumbbell chest").some(e => e.id === "db_bench"));
  assert.ok(find.searchExercises(EXERCISES, "calisthenics push shoulders no equipment").some(e => e.id === "push_up"));
  assert.equal(exerciseDetails("warrior_three").families[0], "mobility");
  assert.equal(exerciseDetails("run_in_place").families[0], "cardio");
  assert.equal(exerciseDetails("bicycle_crunch").families[0], "core");
  assert.ok(matchesMove(stretchById("warrior_three"), "warrior 3", "Balance"));
  assert.ok(!matchesMove(stretchById("warrior_three"), "warrior 3", "Cardio"));
  assert.ok(matchesMove(stretchById("open_book"), "side lying thoracic rotation", "Mobility"));
  assert.ok(matchesMove(stretchById("ankle_circles"), "chair calves", "Mobility"));
  assert.ok(matchesMove(stretchById("bear_crawl"), "shoulders", "Calisthenics"));
  assert.ok(matchesMove(stretchById("cat_cow"), "back abs", "Yoga"));
  assert.ok(matchesMove(stretchById("band_external_rotation"), "band shoulders"));
  assert.ok(!matchesMove(stretchById("band_external_rotation"), "no equipment"));
  assert.equal(exerciseDetails("cat_cow").primary.length, 0);
});

test("every tagged muscle has a figure region and a label, including conditioning movements", () => {
  const { exerciseDetails } = load("@/data/exercise-details");
  const { ROUTINE_MOVES, CARDIO, AWAY_CARDIO } = load("@/data/conditioning");
  const paths = require("../src/data/muscle-paths.json");
  const regions = { ...paths.shared, ...paths.Front, ...paths.Back };
  for (const muscle of Object.keys(tags.MUSCLE_LABEL)) assert.ok(regions[muscle], muscle);
  for (const ex of [...EXERCISES, ...ROUTINE_MOVES, ...CARDIO, ...AWAY_CARDIO]) {
    const data = exerciseDetails(ex.id, byId(ex.id));
    assert.ok(data.muscles.length, ex.id);
    for (const muscle of data.muscles) assert.ok(tags.MUSCLE_LABEL[muscle] && regions[muscle], ex.id);
    if (data.primary.length) {
      assert.deepEqual(new Set([...data.primary, ...data.supporting]), new Set(data.muscles), ex.id);
      assert.ok(data.primary.every(m => !data.supporting.includes(m)), ex.id);
    }
  }
});

test("card family, library filters and details agree across overlapping movements", () => {
  const { cardKicker, familiesOf, familyOf } = load("@/data/families");
  const { exerciseDetails, matchesMove } = load("@/data/exercise-details");
  const { stretchById, cardioById } = load("@/data/conditioning");
  const { fullName } = load("@/lib/exercise-name");
  for (const ex of EXERCISES) {
    const details = exerciseDetails(ex.id, ex);
    assert.deepEqual([...details.families], [...familiesOf(ex)], ex.id);
    assert.equal(details.families[0], familyOf(ex));
    assert.equal(details.rows[0][1][0], cardKicker(familyOf(ex)));
  }
  assert.equal(cardKicker(familyOf(byId("db_bench"))), "Push");
  assert.equal(fullName(byId("db_bench").name), "Dumbbell bench press");
  assert.deepEqual([...familiesOf(byId("muscle_up"))], ["pull", "push"]);
  assert.equal(familyOf(byId("straight_bar_dip")), "push");
  assert.equal(cardKicker("mobility", "Quick daily"), "Mobility · Quick daily");
  assert.ok(find.searchExercises(EXERCISES, "legs hinge dumbbell").some(e => e.id === "db_rdl"));
  assert.ok(find.searchExercises(EXERCISES, "shoulder triple").some(e => e.id === "shoulder_triple"));
  assert.ok(matchesMove(stretchById("wide_stance"), "wide stance"));
  assert.ok(matchesMove(cardioById("row"), "rower"));
});

test("one library identity per built-in name, including timed and strength versions", () => {
  const { EXERCISES } = load("@/data/exercises");
  const { distinctMoves, movementId, ROUTINE_MOVES, stretchById, CARDIO, AWAY_CARDIO } = load("@/data/conditioning");
  const { fullName } = load("@/lib/exercise-name");
  const { matchesMove } = load("@/data/exercise-details");
  const active = EXERCISES.filter(e => e.enabled !== false);
  const names = new Map(), ids = new Set();
  for (const e of [...active, ...ROUTINE_MOVES, ...CARDIO, ...AWAY_CARDIO]) {
    assert.ok(!ids.has(e.id), e.id);
    ids.add(e.id);
    const key = fullName(e.name).toLowerCase().replace(/[^a-z0-9]/g, "");
    if (names.has(key)) assert.equal(names.get(key), movementId(e.id), e.name);
    names.set(key, movementId(e.id));
  }
  const clips = require("../src/data/ymove-clips.json");
  const uses = new Map();
  for (const [id, clip] of Object.entries(clips)) {
    if (uses.has(clip)) assert.equal(uses.get(clip), movementId(id), id);
    uses.set(clip, movementId(id));
  }
  assert.ok(distinctMoves(ROUTINE_MOVES).some(e => e.id === "bodyweight_squat"));
  assert.ok(!distinctMoves(ROUTINE_MOVES, active).some(e => e.id === "bodyweight_squat"));
  const found = distinctMoves(ROUTINE_MOVES.filter(e => matchesMove(e, "half kneeling hip flexor stretch")));
  assert.equal(found.filter(m => movementId(m.id) === "low_lunge").map(m => m.id).join(), "low_lunge");
  assert.ok(found.some(m => m.id === "hip_rocks"), "the moving drill is a separate exercise");
  assert.ok(stretchById("kneeling_hip"), "saved routines still resolve the original ID");
});
