/* ============ TIMED EXAMS: one engine, one instance per course ============
   C = {hist,run: storage keys, pools(), weights, mix, n, mins, title, lead} */
function makeExam(C){
const HKEY=C.hist;
const hist={get(){try{return JSON.parse(localStorage.getItem(HKEY))||[]}catch(e){return[]}},add(r){try{const h=hist.get();h.unshift(r);localStorage.setItem(HKEY,JSON.stringify(h.slice(0,10)))}catch(e){}},
  fix(id,score){try{const h=hist.get(),r=h.find(x=>x.id===id);if(r){r.score=score;localStorage.setItem(HKEY,JSON.stringify(h))}}catch(e){}}};
const SKEY=C.run,WEEKS=C.weights,pools=C.pools;
const ex={phase:'setup',mix:C.mix,n:C.n,mins:C.mins,sel:null,qs:[],idx:0,end:0,timer:null,res:null};
/* one paper; at least half of it asks for a small-signal drawing whenever the chosen topics allow it */
function paper(on,n){
  let best=null,most=-1;
  for(let t=0;t<12&&most<n/2;t++){
    // problem types repeat only when a topic runs out of them
    const cnt=share(on.map(p=>p.name),n),gens=[];
    on.forEach((p,i)=>{let bag=[];for(let k=0;k<cnt[i];k++){if(!bag.length)bag=shuffle([...p.gens]);gens.push({mod:p.name,g:bag.pop()})}});
    const qs=shuffle(gens).map(it=>{const q=it.g.make();q.mod=it.mod;q.gt=it.g.title;q.vals=q.ans.map(()=>'');return q}),d=qs.filter(q=>q.ss).length;
    if(d>most){most=d;best=qs}
  }
  return best;
}
/* the running paper survives a reload or a closed tab */
const keep={save(){try{localStorage.setItem(SKEY,JSON.stringify({qs:ex.qs,idx:ex.idx,start:ex.start,end:ex.end}))}catch(e){}},
  drop(){try{localStorage.removeItem(SKEY)}catch(e){}},
  load(){try{const s=JSON.parse(localStorage.getItem(SKEY));if(s&&s.qs&&s.qs.length){Object.assign(ex,s,{phase:'run',res:null});return true}}catch(e){}return false}};
/* how many problems each topic gets: largest remainder */
function share(names,n){
  const w=names.map(x=>ex.mix==='syllabus'?WEEKS[x]||1:1),sum=w.reduce((a,b)=>a+b,0),q=w.map(x=>x/sum*n),c=q.map(Math.floor);
  let left=n-c.reduce((a,b)=>a+b,0);
  q.map((x,i)=>[x-c[i],Math.random(),i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).forEach(([,,i])=>{if(left>0){c[i]++;left--}});
  return c;
}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const mmss=s=>{s=Math.max(0,Math.round(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};

function tabExam(el){
  clearInterval(ex.timer);
  if(ex.phase==='setup')return setup(el);
  if(ex.phase==='run')return run(el);
  return results(el);
}

function setup(el){
  const P=pools();if(!ex.sel)ex.sel=P.map(()=>true);
  const H=hist.get();
  el.innerHTML=`<div class="card"><div class="eyebrow">Timed exam</div><h1>${C.title}</h1>
   <p class="lead">${C.lead}</p>
   <h3>Number of problems</h3><div class="chips" id="cn" style="grid-template-columns:repeat(4,minmax(0,120px))">${[5,8,10,12].map(n=>`<button data-v="${n}" class="${n===ex.n?'on':''}"><b>${n}</b></button>`).join('')}</div>
   <h3 style="margin-top:18px">Time limit</h3><div class="chips" id="cm" style="grid-template-columns:repeat(4,minmax(0,120px))">${[30,45,60,90].map(n=>`<button data-v="${n}" class="${n===ex.mins?'on':''}"><b>${n} min</b></button>`).join('')}</div>
   <h3 style="margin-top:18px">Topics</h3><div class="chips" id="cs">${P.map((p,i)=>`<button data-i="${i}" class="${ex.sel[i]?'on':''}"><b>${p.name}</b><span>${p.gens.length} problem types</span></button>`).join('')}</div>
   ${Object.keys(WEEKS).length?`<h3 style="margin-top:18px">Mix</h3><div class="chips" id="cw" style="grid-template-columns:repeat(2,minmax(0,260px))"><button data-v="syllabus" class="${ex.mix==='syllabus'?'on':''}"><b>Syllabus weight</b><span>By lecture weeks: feedback gets the most problems</span></button><button data-v="equal" class="${ex.mix==='equal'?'on':''}"><b>Equal</b><span>Same number from every topic</span></button></div>`:''}
   <div class="row" style="margin-top:20px"><button class="btn" id="go">Start exam</button></div>
   ${H.length?`<h3 style="margin-top:26px">Previous attempts</h3><table><tr><th>Date</th><th>Problems</th><th>Time used</th><th>Score</th></tr>${H.map(h=>`<tr><td>${h.date}</td><td>${h.n}</td><td>${h.used}</td><td><b>${h.score}%</b></td></tr>`).join('')}</table>`:''}</div>`;
  rm(el);
  el.querySelectorAll('#cn button').forEach(b=>b.onclick=()=>{ex.n=+b.dataset.v;setup(el)});
  el.querySelectorAll('#cm button').forEach(b=>b.onclick=()=>{ex.mins=+b.dataset.v;setup(el)});
  el.querySelectorAll('#cw button').forEach(b=>b.onclick=()=>{ex.mix=b.dataset.v;setup(el)});
  el.querySelectorAll('#cs button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;ex.sel[i]=!ex.sel[i];setup(el)});
  $('#go',el).onclick=()=>{
    const on=P.filter((p,i)=>ex.sel[i]);
    if(!on.length){alert('Select at least one topic.');return}
    ex.qs=paper(on,ex.n);
    ex.idx=0;ex.start=Date.now();ex.end=ex.start+ex.mins*60000;ex.phase='run';ex.res=null;keep.save();run(el);
  };
}

function run(el){
  if(Date.now()>=ex.end)return finish(el);
  keep.save();
  const q=ex.qs[ex.idx];
  const answered=ex.qs.map(x=>x.vals.some(v=>String(v).trim()!==''));
  el.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between;align-items:center">
    <div><div class="eyebrow">${q.mod} · ${q.gt}</div><h2 style="margin:4px 0">Problem ${ex.idx+1} of ${ex.qs.length}</h2></div>
    <div class="stat" style="min-width:120px"><small>Time left</small><b id="tm">${mmss((ex.end-Date.now())/1000)}</b></div></div>
   <div class="chips" id="nav" style="grid-template-columns:repeat(auto-fill,minmax(46px,1fr));margin:10px 0">${ex.qs.map((x,i)=>`<button data-i="${i}" class="${i===ex.idx?'on':''}" style="padding:8px 0;min-width:44px;text-align:center;${answered[i]&&i!==ex.idx?'border-color:#34d399':''}"><b>${i+1}</b></button>`).join('')}</div>
   ${q.fig?`<div style="margin-bottom:16px">${q.fig}</div>`:''}${q.fig2?`<div style="margin-bottom:16px">${q.fig2}</div>`:''}
   <div class="note n">${q.text}</div>
   ${q.ss?`<div class="note b"><b>Draw first.</b> Draw the small-signal model on paper and label every element. After the exam you compare it with the correct one (1 mark).</div>`:''}
   <div>${q.ans.map((a,i)=>`<div class="ans"><span>$${a.l}=$</span><input id="in${i}" type="text" inputmode="decimal" placeholder="number" value="${String(q.vals[i]).replace(/"/g,'')}"><span class="u">${a.u?'$'+a.u+'$':''}</span></div>`).join('')}</div>
   <div class="row" style="margin-top:14px"><button class="btn sec" id="pv" ${ex.idx===0?'disabled':''}>Previous</button><button class="btn sec" id="nx" ${ex.idx===ex.qs.length-1?'disabled':''}>Next</button><button class="btn" id="fin">Finish exam</button></div>
   <p class="score">Answers are saved as you type. Unanswered problems score zero.</p></div>`;
  rm(el);
  const save=()=>q.ans.forEach((a,i)=>{const inp=$('#in'+i,el);if(inp)q.vals[i]=inp.value;keep.save()});
  q.ans.forEach((a,i)=>{$('#in'+i,el).oninput=save});
  $('#nav',el).querySelectorAll('button').forEach(b=>b.onclick=()=>{save();ex.idx=+b.dataset.i;run(el)});
  $('#pv',el).onclick=()=>{save();ex.idx--;run(el)};$('#nx',el).onclick=()=>{save();ex.idx++;run(el)};
  $('#fin',el).onclick=()=>{save();const un=ex.qs.filter(x=>x.vals.every(v=>String(v).trim()==='')).length;if(un&&!confirm(un+' problem(s) are unanswered. Finish anyway?'))return;finish(el)};
  ex.timer=setInterval(()=>{const t=document.getElementById('tm');if(!t){clearInterval(ex.timer);return}
    const left=(ex.end-Date.now())/1000;t.textContent=mmss(left);if(left<300)t.style.color='#f87171';
    if(left<=0){clearInterval(ex.timer);save();finish(el)}},500);
}

function finish(el){
  clearInterval(ex.timer);keep.drop();
  const used=Math.min(Date.now(),ex.end)-ex.start;
  ex.res={used:mmss(used/1000),id:Date.now()};
  ex.qs.forEach(q=>{
    q.marks=q.ans.map((a,i)=>{const v=parseNum(q.vals[i]);return isFinite(v)&&Math.abs(v-a.v)<=0.03*Math.abs(a.v)+1e-9});
  });
  grade();
  hist.add({date:new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}),n:ex.qs.length,used:ex.res.used,score:ex.res.score,id:ex.res.id});
  ex.phase='done';results(el);
}

/* a drawing counts as one more mark, but only once the student has compared it */
function grade(){
  let tot=0;const byMod={};
  ex.qs.forEach(q=>{const d=q.ss&&q.dpt!=null;
    q.pts=(q.marks.filter(Boolean).length+(d?q.dpt:0))/(q.ans.length+(d?1:0));tot+=q.pts;
    (byMod[q.mod]=byMod[q.mod]||{p:0,n:0});byMod[q.mod].p+=q.pts;byMod[q.mod].n++});
  ex.res.score=Math.round(tot/ex.qs.length*100);ex.res.byMod=byMod;
}

function results(el){
  const r=ex.res;
  const word=r.score>=85?'Excellent':r.score>=70?'Good':r.score>=50?'Passable':'Needs more practice';
  el.innerHTML=`<div class="card"><div class="eyebrow">Result</div><h1>${r.score}% <em>${word}.</em></h1>
   <div class="stats"><div class="stat"><small>Time used</small><b>${r.used}</b></div><div class="stat"><small>Problems</small><b>${ex.qs.length}</b></div><div class="stat"><small>Fully correct</small><b>${ex.qs.filter(q=>q.pts===1).length}</b></div></div>
   <h3 style="margin-top:18px">By topic</h3><table><tr><th>Topic</th><th>Problems</th><th>Score</th></tr>${Object.entries(r.byMod).map(([m,v])=>`<tr><td>${m}</td><td>${v.n}</td><td><b>${Math.round(v.p/v.n*100)}%</b></td></tr>`).join('')}</table>
   ${ex.qs.some(q=>q.ss&&q.dpt==null)?`<p class="score">${ex.qs.filter(q=>q.ss&&q.dpt==null).length} drawing(s) still to compare: open the problems below. Until then they do not count in the score.</p>`:''}
   <div class="row" style="margin-top:16px"><button class="btn" id="again">New exam</button></div></div>
   <div class="card"><h2>Review</h2>${ex.qs.map((q,i)=>`<details data-i="${i}" ${q.open?'open':''} style="margin:10px 0"><summary style="cursor:pointer"><b>${i+1}. ${q.mod} · ${q.gt}</b> — ${q.marks.filter(Boolean).length}/${q.ans.length} correct ${q.pts===1?'✓':q.pts===0?'✗':'◐'}</summary>
     ${q.fig?`<div style="margin:12px 0">${q.fig}</div>`:''}${q.fig2?`<div style="margin:12px 0">${q.fig2}</div>`:''}
     <div class="note n">${q.text}</div>
     <table><tr><th>Quantity</th><th>Your answer</th><th>Correct</th></tr>${q.ans.map((a,j)=>`<tr><td>$${a.l}$</td><td class="${q.marks[j]?'up':'down'}">${String(q.vals[j]).trim()||'—'} ${q.marks[j]?'✓':'✗'}</td><td>$${nt(a.v,4)}\\,${a.u||''}$</td></tr>`).join('')}</table>
     ${q.ss?`<h3 style="margin-top:14px">Small-signal model: compare with your drawing</h3>${q.ss}
     <p>Supplies and bias voltages at ground? Controlled source between the right nodes and in the right direction? Every resistor and capacitor there?</p>
     <div class="chips" style="grid-template-columns:repeat(3,minmax(0,170px));margin-bottom:12px">${[[1,'It matches'],[.5,'Small mistake'],[0,'Wrong or missing']].map(([v,l])=>`<button data-q="${i}" data-d="${v}" class="${q.dpt===v?'on':''}"><b>${l}</b></button>`).join('')}</div>`:''}
     <div class="note b"><ol>${(q.ss?q.steps.slice(1):q.steps).map(s=>`<li>${s}</li>`).join('')}</ol></div></details>`).join('')}</div>`;
  rm(el);
  el.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{ex.qs[+d.dataset.i].open=d.open});
  el.querySelectorAll('button[data-d]').forEach(b=>b.onclick=()=>{const y=scrollY;ex.qs[+b.dataset.q].dpt=+b.dataset.d;ex.qs[+b.dataset.q].open=true;grade();hist.fix(ex.res.id,ex.res.score);results(el);scrollTo(0,y)});
  $('#again',el).onclick=()=>{ex.phase='setup';tabExam(el)};
}

keep.load();
return{tab:tabExam,pools,paper,ex};
}
(function(){
/* the exam only uses problems with a real circuit: these four are pure transfer functions, g1 and g10 have a block diagram */
const NOEXAM=['g5','g9','f5','f11','g1','g10'];
function pools(){
  const p=[];if(typeof GEN!=='undefined')p.push({name:'Feedback',gens:GEN});
  return p.concat(window.POOLS||[]).map(x=>({name:x.name,gens:x.gens.filter(g=>!NOEXAM.includes(g.id))}));
}
/* lecture weeks per topic (syllabus); the circuit problems count like one extra week */
const E=makeExam({hist:'ee3012_exam_history',run:'ee3012_exam_running',pools,mix:'syllabus',n:8,mins:60,weights:{'Feedback':5,'Frequency Response':3,'Oscillators':2,'Differential Amplifier':1,'Power Amplifiers':1,'Circuit Problems':1},
  title:'Final exam <em>simulation.</em>',lead:'Random problems from the modules you select, one countdown for the whole paper. Nothing is checked until you finish, just like the real exam. Every problem has a circuit, and most ask you to draw the small-signal model first, so keep paper ready.'});
window.EXAM=E;
const m=MODULES.find(x=>x.id==='ex');m.ready=true;m.tabs=[['exam','Exam',E.tab]];
})();
