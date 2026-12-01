const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');

// Run the actual sequence component with deterministic hooks and timers.
function harness(){
 let state,reduce=false,effects=[],prior=[],timers=new Map(),next=0;
 const source=fs.readFileSync('src/components/clay.tsx','utf8');
 const dataModule={exports:{}};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/data/clay.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{module:dataModule,exports:dataModule.exports,require:p=>p});
 const clay=dataModule.exports.CLAY;
 const jsx=(type,props)=>({type,props});
 const requireStub=name=>{
  if(name==='react')return {useState:init=>{if(state===undefined)state=init;return[state,v=>state=v]},useEffect:(fn,deps)=>effects.push({fn,deps})};
  if(name==='react/jsx-runtime')return{jsx,jsxs:jsx};
  if(name==='react-native')return{Image:'Image',View:'View'};
  if(name==='react-native-reanimated')return{};
  if(name==='@/data/clay')return{CLAY:clay};
  if(name==='@/lib/use-reduce-motion')return{useReduceMotion:()=>reduce};
  if(name==='@/constants/theme')return{colors:{bg:'white'},font:{}};
  return{};
 };
 const mod={exports:{}};
 const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 vm.runInNewContext(code+'\nmodule.exports.sequence=ClaySequence;',{module:mod,exports:mod.exports,require:requireStub,setTimeout:fn=>{timers.set(++next,fn);return next},clearTimeout:id=>timers.delete(id)});
 return{
  clay,
  render(props={}){effects=[];mod.exports.sequence({id:'russian_twist',...props});effects.forEach((effect,i)=>{
   const old=prior[i];if(!old||effect.deps.some((v,n)=>v!==old.deps[n])){old?.cleanup?.();prior[i]={deps:effect.deps,cleanup:effect.fn()};}
  });return state},
  tick(){const [id,fn]=timers.entries().next().value||[];assert.ok(fn,'expected pending frame');timers.delete(id);fn();return state},
  reduce(value){reduce=value},
  pending:()=>timers.size,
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
