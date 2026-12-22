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
  if(name==='react-native-reanimated')return{default:{Image:'Image'},useSharedValue:()=>shared,useAnimatedStyle:fn=>fn(),withTiming:v=>v,Easing:{linear:null}};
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

test('90/90 hip switches pass through centre in both directions and rest on the first side',()=>{
 const h=harness(),id='hip_switch';
 assert.equal(h.clay[id].frames.length,7);
 for(const path of h.clay[id].frames)assert.ok(fs.existsSync(path.replace('../../','')));
 assert.equal(h.render({id}),0);
 for(const pose of [1,2,3,4,5,6,5,4,3,2,1,0]){
  assert.equal(h.tick(),pose);
  h.render({id});
  assert.deepEqual(h.visible(),['../../assets/clay/hip_switch-'+pose+'.webp']);
  assert.equal(h.delay(),pose===0||pose===6?1600:320);
 }
 h.tick();assert.equal(h.render({id,still:true}),0);assert.equal(h.pending(),0);
 h.render({id});h.tick();h.reduce(true);assert.equal(h.render({id}),0);assert.equal(h.pending(),0);h.unmount();
});

test('cat-cow shows exactly one cutout before start, on each breath and when paused',()=>{
 const h=harness(),id='cat_cow',breaths=[];
 function check(expected,props={}){
  const tree=h.render({id,onBreath:b=>breaths.push(b),...props});
  const visible=tree.props.children.flat().filter(c=>c?.type==='Image' && c.props.style[1]?.opacity!==0);
  assert.equal(visible.length,1);
  assert.equal(visible[0].props.source,h.clay[id].frames[expected]);
 }
 check(1,{still:true});
 check(1);check(0); // Start effect moves from the resting cat to cow.
 h.tick();check(1);assert.equal(breaths.at(-1),'exhale');
 h.tick();check(0);assert.equal(breaths.at(-1),'inhale');
 check(1,{still:true});assert.equal(h.pending(),0);
 h.reduce(true);check(1);assert.equal(h.pending(),0);
 h.unmount();
});

test('all mobility pictures are transparent, equally framed and separate from shared lifts',async()=>{
 const h=harness(), sharp=require('sharp');
 const shared=['dead_hang','scap_pullup','turkish_get_up'];
 const ids=[...Object.keys(require('../art/clay/stretches.json')),...shared,'back_bend','alligator_crawl','cobra_pushup'];
 for(const id of ids){
  const key=h.mobilityArt(id),move=h.clay[key];
  assert.ok(move?.transparent,id);
  if(shared.includes(id)){
   assert.notEqual(key,id);
   assert.ok(h.clay[id].frames.every(p=>!move.frames.includes(p)),id);
  }
  const sizes=new Set();
  for(const path of new Set(move.frames)){
   const img=sharp(path.replace('../../','')), meta=await img.metadata();
   assert.ok(meta.hasAlpha,path);
   sizes.add(meta.width+'x'+meta.height);
    const {data,info:{width,height}}=await img.extractChannel('alpha').raw().toBuffer({resolveWithObject:true});
    assert.ok(data.includes(255));
    for(let y=0;y<height;y++)assert.ok(data[y*width]<5 && data[(y+1)*width-1]<5);
    assert.ok(data.subarray(0,width).every(a=>a<5)&&data.subarray(-width).every(a=>a<5));
  }
  assert.equal(sizes.size,1,id);
 }
});

test('one visible photo per step even when the sequence revisits a source',()=>{
 const h=harness();
 for(const id of ['worlds_greatest','hip_opener','kickups','mobility_turkish_get_up','knee_circles']){
  const {frames,playback}=h.clay[id];
  h.render({id});h.render({id});
  const cycle=playback==='forward'?frames.length:2*(frames.length-1);
  for(let i=0;i<cycle;i++){
   const expected=i<frames.length?i:cycle-i;
   assert.deepEqual(h.visible(),[frames[expected]],id);
   h.tick();h.render({id});
  }
  assert.deepEqual(h.visible(),[frames[0]],id);
 }
 h.render({id:'knee_circles',reverse:true});
 assert.equal(h.tick(),3);h.unmount();
});

test('a held photo keeps its breath cues and a squat fits its intermediate steps into each breath',()=>{
 const cues=[],onBreath=b=>cues.push(b);
 const h=harness();
 h.render({id:'couch',onBreath});
 h.tick();h.render({id:'couch',onBreath});assert.equal(cues.at(-1),'exhale');
 h.tick();h.render({id:'couch',onBreath});assert.equal(cues.at(-1),'inhale');h.unmount();
 const s=harness(),props={id:'bodyweight_squat',onBreath};
 s.render(props);
 for(const [phase,ms] of [['inhale',3000],['exhale',4000]]){
  s.tick();s.render(props);
  const mid=s.delay();
  s.tick();s.render(props);
  assert.equal(cues.at(-1),phase);
  assert.equal(mid+s.delay(),ms);
 }
 s.unmount();
});
