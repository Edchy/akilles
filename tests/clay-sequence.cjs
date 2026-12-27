const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');

// Run the actual sequence component with deterministic hooks and timers.
function harness(){
 const states=[],shared={value:0};
 let visible,cursor,delay,reduce=false,effects=[],prior=[],timers=new Map(),next=0;
 const source=fs.readFileSync('src/components/clay.tsx','utf8');
 const dataModule={exports:{}};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/data/clay.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{module:dataModule,exports:dataModule.exports,require:p=>p});
 const clay=dataModule.exports.CLAY;
 const jsx=(type,props)=>({type,props});
 const requireStub=name=>{
  if(name==='react')return {useState:init=>{const i=cursor++;if(states[i]===undefined)states[i]=init;return[states[i],v=>states[i]=v]},useEffect:(fn,deps)=>effects.push({fn,deps})};
  if(name==='react/jsx-runtime')return{jsx,jsxs:jsx};
  if(name==='react-native')return{Image:'Image',View:'View'};
  if(name==='react-native-reanimated')return{default:{Image:'Image',View:'View'},useSharedValue:()=>shared,useAnimatedStyle:fn=>fn(),withTiming:v=>v,Easing:{linear:null}};
  if(name==='@/data/clay')return{CLAY:clay};
  if(name==='@/lib/use-reduce-motion')return{useReduceMotion:()=>reduce};
  if(name==='@/constants/theme')return{colors:{bg:'white'},font:{}};
  return{};
 };
 const mod={exports:{}};
 const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 vm.runInNewContext(code+'\nmodule.exports.sequence=ClaySequence;module.exports.pair=ClayPair;',{module:mod,exports:mod.exports,require:requireStub,setTimeout:(fn,ms)=>{delay=ms;timers.set(++next,fn);return next},clearTimeout:id=>timers.delete(id)});
 return{
  clay,mobilityArt:mod.exports.mobilityArt,
  render(props={}){effects=[];cursor=0;const pair=clay[props.id??'russian_twist'].frames.length<=2;
   const tree=(pair?mod.exports.pair:mod.exports.sequence)({id:'russian_twist',...props});
   if(!pair)visible=Array.from(tree.props.children).filter(c=>c && c.props.style[1].opacity===1).map(c=>c.props.source);
   effects.forEach((effect,i)=>{
   const old=prior[i];if(!old||effect.deps.some((v,n)=>v!==old.deps[n])){old?.cleanup?.();prior[i]={deps:effect.deps,cleanup:effect.fn()};}
  });return pair?tree:states[0]},
  tick(){const [id,fn]=timers.entries().next().value||[];assert.ok(fn,'expected pending frame');timers.delete(id);fn();return states[0]},
  reduce(value){reduce=value},
  visible:()=>visible,delay:()=>delay,pending:()=>timers.size,
  unmount(){prior.forEach(e=>e.cleanup?.())}
 };
}

test('Russian twist exports all three poses and plays both sides through centre',()=>{
 const h=harness();assert.equal(h.clay.russian_twist.frames.length,3);assert.equal(h.render(),1);
 const played=Array.from({length:6},()=>h.tick());assert.deepEqual(played,[2,1,0,1,2,1]);h.unmount();assert.equal(h.pending(),0);
});
test('still and Reduce Motion return to centre and cancel sequence timers',()=>{
 const h=harness();h.render();h.tick();assert.equal(h.render({still:true}),1);assert.equal(h.pending(),0);
 h.render();h.tick();h.reduce(true);assert.equal(h.render(),1);assert.equal(h.pending(),0);
});
test('explicit pose freezes the sequence; changing exercise cancels old timer',()=>{
 const h=harness();assert.equal(h.render({frame:0}),0);assert.equal(h.pending(),0);
 h.render();h.tick();h.clay.other={...h.clay.russian_twist,restFrame:0};assert.equal(h.render({id:'other'}),0);assert.equal(h.pending(),1);h.render({id:'other',frame:1});assert.equal(h.pending(),0);h.unmount();
});

test('jumps play takeoff, flight and landing then restart without reverse flight',()=>{
 for(const id of ['box_jump','broad_jump']){
  const h=harness();assert.equal(h.clay[id].frames.length,3);assert.equal(h.clay[id].playback,'forward');
  assert.equal(h.render({id}),0);assert.deepEqual(Array.from({length:6},()=>h.tick()),[1,2,0,1,2,0]);
  assert.equal(h.render({id,still:true}),0);assert.equal(h.pending(),0);
  h.render({id});h.tick();h.reduce(true);assert.equal(h.render({id}),0);assert.equal(h.pending(),0);h.unmount();
 }
});

test('wall walk ascends and descends through the diagonal position',()=>{
 const h=harness();assert.equal(h.clay.wall_walk.frames.length,3);assert.equal(h.render({id:'wall_walk'}),0);
 assert.deepEqual(Array.from({length:6},()=>h.tick()),[1,2,1,0,1,2]);h.unmount();assert.equal(h.pending(),0);
});

test('Turkish get-up shows all eight stages and returns through them to the floor',()=>{
 const h=harness();const id='turkish_get_up';
 assert.equal(h.clay[id].frames.length,8);assert.equal(new Set(h.clay[id].frames).size,8);
 for(const path of h.clay[id].frames)assert.ok(fs.existsSync(path.replace('../../','')),'exported stage exists');
 assert.equal(h.render({id}),0);
 assert.deepEqual(Array.from({length:14},()=>h.tick()),[1,2,3,4,5,6,7,6,5,4,3,2,1,0]);
 h.reduce(true);assert.equal(h.render({id}),0);assert.equal(h.pending(),0);h.unmount();
});

test('classic pairs show both poses with the original timing and stop on pause or reduced motion',()=>{
 for(const id of ['cat_cow','hip_switch','bodyweight_squat','couch']){
  const h=harness(),cues=[],props={id,onBreath:b=>cues.push(b)};
  const {frames,breath,strip}=h.clay[id];
  // Two pictures, in one file side by side: named twice, and shown a half at a time.
  assert.equal(frames.length,2);assert.equal(new Set(frames).size,1);assert.ok(strip>0);
  function check(expected,opts={}){
   const [base,overlay]=h.render({...props,...opts}).props.children[0].props.children.props.children;
   assert.equal(overlay.props.style[1].opacity,expected);
   assert.equal(base.props.at,0);assert.equal(overlay.props.children.props.at,1);
   assert.equal(base.props.source,frames[0]);assert.equal(base.props.ratio,strip);
  }
  check(0);
  for(const n of [1,0,1,0]){
   h.tick();check(n);
   const cue=n?breath.to1:breath.to0;
   assert.equal(cues.at(-1),cue);
   assert.equal(h.delay(),cue==='inhale'?3000:4000);
  }
  h.render({...props,still:true});check(1,{still:true});assert.equal(h.pending(),0);
  h.render(props);check(0);h.reduce(true);h.render(props);check(1);assert.equal(h.pending(),0);h.unmount();
 }
});

test('every exercise, combo member and routine drill has readable local Klay artwork',async()=>{
 const h=harness(),sharp=require('sharp');
 const load=require('../scripts/load-data.cjs');
 const {MOBILITY,pictureOf}=load('@/data/conditioning');
 const ids=new Set(require('../scripts/ymove/local.cjs').rows.map(row=>row.id));
 for(const routine of MOBILITY)for(const m of routine.moves)ids.add(h.mobilityArt(pictureOf(m)));
 for(const e of load('@/data/exercises').EXERCISES)for(const move of e.combo?.moves??[])ids.add(move.id);
 const files=new Set();
 for(const id of ids){
  const entry=h.clay[id];
  assert.ok(entry?.frames.length,id);
  for(const file of entry.frames){
   assert.match(file,/^\.\.\/\.\.\/assets\/clay\/((classic|pairs)\/)?[\w-]+\.webp$/);
   assert.ok(!file.includes('-photo-'),file);
   files.add(file.slice(6));
  }
 }
 for(const file of files)assert.equal((await sharp(file).metadata()).format,'webp',file);
 for(const id of Object.keys(require('../art/clay/stretches.json')))
  assert.ok(h.clay[id].frames.every(p=>p.includes('/classic/')||p.includes('/pairs/classic-')),id);
});

test('burpees return through plank and squat, step-back variations retrace each position',()=>{
 const h=harness(),id='burpee';
 const poses=h.clay[id].frames;
 assert.deepEqual(Array.from(poses,f=>poses.indexOf(f)),[0,1,2,1,0,5]);
 assert.equal(h.render({id}),0);
 assert.deepEqual(Array.from({length:6},()=>h.tick()),[1,2,3,4,5,0]);
 h.unmount();
 for(const move of ['step_burpee','kb_clean_press','kneel_to_stand','floor_rise']){
  const seq=harness();
  const length=seq.clay[move].frames.length;
  assert.ok(length>=3,move);
  assert.equal(seq.render({id:move}),0);
  const ascent=Array.from({length:length-1},(_,i)=>i+1);
  assert.deepEqual(Array.from({length:2*length-2},()=>seq.tick()),[...ascent,...ascent.reverse().map(i=>i-1)]);
  seq.unmount();
 }
});

test('kettlebell halo passes both ears before returning to the chest and reversing',()=>{
 const h=harness(),id='kb_halo',frames=h.clay[id].frames;
 const poses=[h.render({id}),...Array.from({length:8},()=>h.tick())];
 assert.deepEqual(poses.map(i=>frames.indexOf(frames[i])),[0,1,2,3,0,3,2,1,0]);
 h.unmount();
});
