const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const list=steps=>'<ol>'+steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
const clips=['cat_cow','hip_switch'], durations=[30,45], video=$('video');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let rows, index=0, end=0, left=30, back=false, demo=true, sequence=0;
function tick(){
 if(end){left=Math.max(0,(end-Date.now())/1000);if(!left){end=0;demo=false;sync()}}
 all('.clock').forEach(el=>el.textContent='0:'+String(Math.ceil(left)).padStart(2,'0'));
 all('.start').forEach(el=>el.textContent=end?'Pause':left===durations[index]?'Start':left?'Resume':'Restart');
 $('progress').value=1-left/durations[index];
}
function sync(){
 if(back||!demo)video.pause();else if(video.getAttribute('src'))video.play().catch(()=>{if(!back&&video.paused){demo=false;motion()}});
 motion();
}
function motion(){
 $('#motion').textContent=demo?'Ⅱ':'▶';
 $('#motion').setAttribute('aria-label',demo?'Pause demo':'Play demo');
}
function flip(show){
 back=show;
 $('.deck').classList.toggle('turned',show);
 $('.front').inert=show;$('.back').inert=!show;
 $(show?'#return':'#flip').focus({preventScroll:true});sync();
}
function tab(i){
 all('.tabs button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
 const item=rows[index].options[0]?.item;
 $('#info').innerHTML=item?(i===0?anatomy(item):list(i===1?item.instructions:item.importantPoints)):list(rows[index].steps);
 $('#info').scrollTop=0;
}
async function select(i){
 const serial=++sequence;
 index=i;end=0;left=durations[i];demo=!reduced;
 video.pause();video.removeAttribute('src');video.load();
 all('h2').forEach(el=>el.textContent=rows[i].name);
 all('.count').forEach(el=>el.textContent=(i+1)+' / 2');
 all('nav button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
 $('#pace').textContent=i?'8 slow switches':'6 slow reps';
 tick();tab(0);if(back)flip(false);else sync();
 $('#loading').hidden=false;$('#loading').textContent='Loading video…';
 try{
  const response=await fetch('/__klay/ymove/'+clips[i],{headers:{'X-Klay-Preview':'1'}});
  if(!response.ok)throw Error();
  const data=await response.json();if(serial!==sequence)return;
  video.src=data.url;sync();
 }catch{if(serial===sequence)unavailable()}
}
function unavailable(){
 $('#loading').hidden=false;$('#loading').textContent='Video unavailable. Flip for the guide.';
}
async function init(){
 const res=await fetch('/matches');if(!res.ok)throw Error();
 const data=await res.json();rows=clips.map(id=>data.rows.find(r=>r.id===id));
 if(!rows.every(r=>r.options.length)&&data.done<data.total)return setTimeout(init,1600);
 video.autoplay=!reduced;
 video.onloadedmetadata=video.onloadeddata=()=>{$('#loading').hidden=true;if(back||!demo)video.pause()};
 video.onerror=unavailable;
 all('.turnicon').forEach(el=>el.innerHTML='<svg width="26" height="24" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16V4Q7 2 9 2H17Q19 2 19 4V16M7 19V20Q7 22 9 22H17Q19 22 19 20V19 M4 10C-5 17 26 19 24 12L22 10 M12 13L16 16L12 19"/></svg>');
 $('#flip').onclick=()=>flip(true);$('#return').onclick=()=>flip(false);
 all('.start').forEach(b=>b.onclick=()=>{
  if(end){tick();end=0;demo=false}
  else {if(!left)left=durations[index];end=Date.now()+left*1000;demo=true}
  tick();sync();
 });
 $('#motion').onclick=()=>{demo=!demo;sync()};
 $('.next').onclick=()=>select(1-index);
 all('.tabs button').forEach((el,i)=>el.onclick=()=>tab(i));
 all('nav button').forEach((b,i)=>b.onclick=()=>select(i));
 document.onkeydown=e=>{if(e.key==='Escape'&&back)flip(false)};
 setInterval(tick,200);select(location.hash.includes("hip")?1:0);if(location.hash.includes("guide"))flip(true);
}
init().catch(unavailable);
