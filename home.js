/* ============ OVERVIEW: what to study next, plus links that survive a reload ============ */
(function(){
const MOD={'Circuit Problems':'bk'};Object.entries(TOPICS).forEach(([k,t])=>MOD[t.pool]=k);
const pools=()=>[{name:'Feedback',gens:GEN},...window.POOLS];
const go=(id,tab)=>{const m=MODULES.findIndex(x=>x.id===id),t=tab?Math.max(0,MODULES[m].tabs.findIndex(x=>x[0]===tab)):0;cur={m,t};render();window.scrollTo(0,0)};
/* open one specific problem type */
function openGen(pool,g){
  if(pool.gens===GEN){qState.g=GEN.indexOf(g);qState.cur=null}
  else{const q=QTABS.find(x=>x.GENS===pool.gens);q.st.g=pool.gens.indexOf(g);q.st.cur=null}
  go(MOD[pool.name],'soru');
}
const WEEK={'Circuit Problems':1};Object.values(TOPICS).forEach(t=>WEEK[t.pool]=t.weeks);
function stats(p){
  const s=store.get();let n=0,ok=0,solved=0;
  const types=p.gens.map(g=>{const [a,b]=s[g.id]||[0,0];n+=a;ok+=b;if(b)solved++;return{g,a,b}});
  return{p,n,ok,solved,types,need:WEEK[p.name]*(1-(ok+1)/(n+4))*(1-.5*solved/p.gens.length)};
}
/* the antenna course has its own problems and exam, so it stays out of the "Next" suggestion */
function antCard(){
  const s=store.get(),g=ANTPOOLS.flatMap(p=>p.gens),T=g.map(x=>[x,...(s[x.id]||[0,0])]),n=T.filter(t=>t[2]).length,lobe=c=>Array.from({length:101},(_,i)=>{const u=(i/50-1)*c,v=Math.abs(u)<1e-9?1:Math.abs(Math.sin(8*u)/(8*Math.sin(u)));return`${i?'L':'M'}${i*4} ${(56-50*v).toFixed(1)}`}).join('');
  return`<article class="topic" style="--t:#F472B6"><svg class="tcurve" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="${lobe(1.4)}"/></svg>
     <h2>Antennas</h2>
     <div class="types" role="img" aria-label="${n} of ${g.length} problem types solved">${T.map(([x,a,b])=>`<i class="${b?'ok':a?'try':''}" title="${x.title}: ${b}/${a}"></i>`).join('')}</div>
     <p>${n} of ${g.length} problem types solved</p>
     <div class="row"><button class="btn sec" data-an="des">Designer</button><button class="btn sec" data-an="soru">Problems</button><button class="btn sec" data-an="exam">Exam</button></div></article>`;
}
function tabHome(el){
  const S=pools().map(stats),top=[...S].sort((a,b)=>b.need-a.need)[0];
  const next=[...top.types].sort((x,y)=>(x.b+1)/(x.a+2)-(y.b+1)/(y.a+2)||x.a-y.a)[0],due=cardBox.due().length;
  const topo=store.get().topo||[0,0];
  el.innerHTML=`<div class="next"><div><h1>Next: ${next.g.title}</h1>
    <p>${MOD[top.p.name]==='bk'?'Cascode and differential stages, mixed':`${top.p.name} fills ${WEEK[top.p.name]} of the 12 topic weeks in the syllabus`}${top.n?`. You have ${top.ok} of ${top.n} problems right`:', and you have not tried a problem from it yet'}.</p></div>
    <div class="row"><button class="btn" id="nx">Open problem</button><button class="btn sec" id="cd">${due} cards due</button><button class="btn sec" id="tp">Topology ${topo[1]}/${topo[0]}</button></div></div>
   <div class="topics">${S.map((x,i)=>{const k=MOD[x.p.name],t=TOPICS[k];return`<article class="topic" style="--t:${t?t.color:'#8B93A7'}">
     ${t?topicCurve(k):'<svg class="tcurve" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30H150l10-18 20 36 20-36 20 36 20-36 10 18H400"/></svg>'}
     <h2>${x.p.name}</h2>
     <div class="types" role="img" aria-label="${x.solved} of ${x.types.length} problem types solved">${x.types.map(y=>`<i class="${y.b?'ok':y.a?'try':''}" title="${y.g.title}: ${y.b}/${y.a}"></i>`).join('')}</div>
     <p>${x.solved} of ${x.types.length} problem types solved${x.n?`, ${Math.round(x.ok/x.n*100)}% right`:''}</p>
     <div class="row"><button class="btn sec" data-p="${i}">Problems</button>${t?`<button class="btn sec" data-c="${k}">Cards<span class="cnt">${cardBox.due(k).length}</span></button>`:''}</div></article>`}).join('')}${antCard()}</div>
   <p class="score">A type counts as solved after one fully correct answer. Scores stay in this browser only.</p>`;
  $('#nx',el).onclick=()=>openGen(top.p,next.g);
  $('#cd',el).onclick=()=>{startCards('');go('cards')};
  $('#tp',el).onclick=()=>go('fb','topo');
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>go(MOD[S[+b.dataset.p].p.name],'soru'));
  el.querySelectorAll('[data-an]').forEach(b=>b.onclick=()=>go('an',b.dataset.an));
  el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{startCards(b.dataset.c);go('cards')});
}
MODULES.unshift({id:'home',title:'Overview',ready:true,tabs:[['home','Overview',tabHome]]});

guideCards();
/* short names, so the whole menu fits on a laptop screen */
const SHORT={fr:'Frequency',df:'Differential',pa:'Power',bk:'Circuits',ex:'Exam'};
MODULES.forEach(m=>{if(SHORT[m.id])m.title=SHORT[m.id]});

/* address bar keeps the open page: #module/tab */
const fromHash=()=>{const [m,t]=location.hash.slice(1).split('/'),i=MODULES.findIndex(x=>x.id===m);if(i<0)return false;cur={m:i,t:Math.max(0,MODULES[i].tabs.findIndex(x=>x[0]===t))};return true};
const base=window.render;
window.render=function(){
  base();
  const mod=MODULES[cur.m],h='#'+mod.id+'/'+mod.tabs[cur.t][0];if(!location.hash)history.replaceState(null,'',h);else if(location.hash!==h)history.pushState(null,'',h);
  const on=document.querySelector('#mods .on'),bar=$('#mods');if(on)bar.scrollLeft=on.offsetLeft-bar.offsetLeft-(bar.clientWidth-on.offsetWidth)/2;
  document.querySelector('.tabs').hidden=mod.tabs.length<2;
};
window.addEventListener('popstate',()=>{if(fromHash())render()});
if(!fromHash()&&MODULES.length)cur={m:0,t:0};
})();
