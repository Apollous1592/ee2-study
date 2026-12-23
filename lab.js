/* ============ CIRCUIT LAB + QUICK CHECK renderer ============ */
/* quick check item: {q, tf:true|false, sol:[..]}  or  {q, v:number, u, sol:[..]} (5% tolerance) */
function renderQuick(host,items){
  host.innerHTML=`<h3>Quick check</h3>`+items.map((it,i)=>`<div class="qc" data-i="${i}"><div>${i+1}. ${it.q}</div><div class="row">${it.v===undefined
    ?'<button class="btn sec" data-a="1">True</button><button class="btn sec" data-a="0">False</button>'
    :`<input type="text" inputmode="decimal" placeholder="estimate"><span class="score">${it.u?'$'+it.u+'$':''}</span><button class="btn sec" data-a="v">Check</button>`}</div><div class="fb"></div></div>`).join('');
  rm(host);
  host.querySelectorAll('.qc').forEach(box=>{
    const it=items[+box.dataset.i];
    box.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      let ok;
      if(it.v===undefined)ok=(b.dataset.a==='1')===it.tf;
      else{const x=parseNum(box.querySelector('input').value);ok=isFinite(x)&&Math.abs(x-it.v)<=0.05*Math.abs(it.v)+1e-9}
      const f=box.querySelector('.fb');
      f.innerHTML=`<div class="note ${ok?'g':'r'}"><b>${ok?'Correct.':'Not quite.'}</b><ol style="margin:4px 0;padding-left:20px">${it.sol.map(s=>`<li>${s}</li>`).join('')}</ol></div>`;
      rm(f);
    });
  });
}

(function(){
const RAW=String.raw,MUN=0.1,VTH=0.5,VDD=3.3;
const par=(...r)=>1/r.reduce((a,x)=>a+1/x,0);
const p={id:0.5,wl:50,ro:40,rd:4,rs:1,rg:100,rf:100};
const PINFO={
  id:['$I_D$ (mA)',0.1,2,0.05],wl:['$W/L$',5,200,5],ro:['$r_o$ (k$\\Omega$)',5,200,1],
  rd:['$R_D$ (k$\\Omega$)',0.5,20,0.5],rs:['$R_S$ (k$\\Omega$)',0.2,10,0.1],rg:['$R_G=R_1\\parallel R_2$ (k$\\Omega$)',10,1000,10],rf:['$R_F$ (k$\\Omega$)',5,500,5]};
const fR=x=>!isFinite(x)?'\\infty':x>=1000?nt(x/1000,3)+'\\,\\mathrm{M\\Omega}':x>=1?nt(x,3)+'\\,\\mathrm{k\\Omega}':nt(x*1000,3)+'\\,\\Omega';

/* ---------- small-signal models ---------- */
const LABS={
 cs:{name:'Common source',ps:['id','wl','ro','rd','rg'],
   calc:(g,v)=>({av:-g*par(v.ro,v.rd),rin:v.rg,rout:par(v.ro,v.rd)}),
   formula:RAW`$A_v=-g_m(r_o\parallel R_D),\quad R_{in}=R_1\parallel R_2,\quad R_{out}=r_o\parallel R_D$`,
   hi:[['par','$r_o\\parallel R_D$','ro rd'],['gm','Current direction','gm'],['div','Gate divider','div']]},
 csd:{name:'CS with degeneration',ps:['id','wl','ro','rd','rs','rg'],
   calc:(g,v)=>{const Gm=g/(1+g*v.rs+v.rs/v.ro),up=v.ro+(1+g*v.ro)*v.rs,out=par(v.rd,up);return{av:-Gm*out,rin:v.rg,rout:out}},
   formula:RAW`$G_m=\dfrac{g_m}{1+g_mR_S+R_S/r_o},\quad R_{out}=R_D\parallel\left[r_o+(1+g_mr_o)R_S\right],\quad A_v=-G_mR_{out}$`,
   hi:[['par','Load at the drain','rd ro rs'],['gm','Current direction','gm'],['fb','Feedback element $R_S$','rs'],['div','Gate divider','div']]},
 sf:{name:'Source follower',ps:['id','wl','ro','rs','rg'],
   calc:(g,v)=>{const rl=par(v.ro,v.rs);return{av:g*rl/(1+g*rl),rin:v.rg,rout:par(v.rs,v.ro,1/g)}},
   formula:RAW`$A_v=\dfrac{g_m(r_o\parallel R_S)}{1+g_m(r_o\parallel R_S)},\quad R_{out}=\dfrac1{g_m}\parallel r_o\parallel R_S$`,
   hi:[['par','$r_o\\parallel R_S$','ro rs'],['gm','Current direction','gm'],['div','Gate divider','div']]},
 cg:{name:'Common gate',ps:['id','wl','ro','rd','rs'],
   calc:(g,v)=>({av:(1+g*v.ro)*v.rd/(v.ro+v.rd),rin:par(v.rs,(v.ro+v.rd)/(1+g*v.ro)),rout:par(v.rd,v.ro)}),
   formula:RAW`$A_v=\dfrac{(1+g_mr_o)R_D}{r_o+R_D},\quad R_{in}=R_S\parallel\dfrac{r_o+R_D}{1+g_mr_o},\quad R_{out}=R_D\parallel r_o$ (ideal source)`,
   hi:[['par','$r_o$ and $R_D$','ro rd'],['gm','Current direction','gm'],['in','Input path','rs vin']]},
 cas:{name:'Cascode',ps:['id','wl','ro','rd','rg'],
   calc:(g,v)=>{const rc=2*v.ro+g*v.ro*v.ro,out=par(v.rd,rc),Gm=g*(1+g*v.ro)/(2+g*v.ro);return{av:-Gm*out,rin:v.rg,rout:out}},
   formula:RAW`$R_{casc}=r_{o1}+r_{o2}+g_{m2}r_{o1}r_{o2},\quad R_{out}=R_D\parallel R_{casc},\quad A_v\approx-g_{m1}R_{out}$`,
   hi:[['par','$R_D\\parallel R_{casc}$','rd ro'],['gm','Current direction','gm'],['div','Gate divider','div']]},
 fbk:{name:'Shunt-shunt feedback',ps:['id','wl','ro','rd','rf'],
   calc:(g,v)=>{const rl=par(v.ro,v.rd);return{av:-(g-1/v.rf)*par(rl,v.rf),rin:(v.rf+rl)/(1+g*rl),rout:par(rl,1/g)}},
   formula:RAW`$A_v=-\left(g_m-\dfrac1{R_F}\right)(r_o\parallel R_D\parallel R_F),\quad R_{in}=\dfrac{R_F+r_o\parallel R_D}{1+g_m(r_o\parallel R_D)},\quad R_{out}=\dfrac1{g_m}\parallel r_o\parallel R_D$ (current-source drive)`,
   hi:[['par','$r_o\\parallel R_D$','ro rd'],['gm','Current direction','gm'],['fb','Feedback path $R_F$','rf']]}
};

/* ---------- one-sentence "why" ---------- */
const WHY={
 id:{_:'$g_m=\\sqrt{2\\mu_nC_{ox}(W/L)I_D}$ moves with $\\sqrt{I_D}$ ($r_o$ is held by its own slider), and everything containing $g_m$ follows.'},
 wl:{_:'A wider device gives more $g_m$ at the same current, and everything containing $g_m$ follows.'},
 ro:{_:'$r_o$ is in parallel with the load, so a larger $r_o$ steals less of the signal current.',csd:'A larger $r_o$ raises the resistance looking into the degenerated drain, so less of the load is shunted.',cas:'The cascode resistance grows with $r_o^2$, but $R_D$ caps how much of it you can see.',cg:'$r_o$ links source and drain, so it changes both the input resistance and how much of $R_D$ the gain sees.'},
 rd:{_:'The same signal current flows through a larger drain resistance, so it makes more output voltage and raises $R_{out}$.',cg:'A larger $R_D$ makes more output voltage and also reflects back to the source, raising $R_{in}$.',fbk:'A larger $R_D$ raises the open-loop gain, so feedback pushes $R_{in}$ down further.'},
 rs:{_:'$R_S$ changes the resistance at the source node.',csd:'$R_S$ feeds $I_DR_S$ back against $v_{gs}$: the gain drops, while the resistance looking into the drain rises.',sf:'A larger $R_S$ loads the source less, so the gain creeps toward 1.',cg:'$R_S$ only loads the input node; with an ideal voltage source the gain does not see it.'},
 rg:{_:'The gate draws no current, so the bias resistors set $R_{in}$ only; gain and $R_{out}$ do not move.'},
 rf:{_:'A larger $R_F$ returns less output current to the input: weaker feedback, so $R_{in}$ rises and the gain approaches that of the open CS stage.'}
};

/* ---------- drawing ---------- */
const G=(tag,inner)=>`<g data-p="${tag}">${inner}</g>`;
const wire=(...q)=>ln(...q);
const R_=(x1,y1,x2,y2,l,tag,dx=14)=>G(tag,res(x1,y1,x2,y2)+lab((x1+x2)/2+dx,(y1+y2)/2,l,'start',60));
const vsrc=(x,y,l)=>G('vin',src(x,y,l));
/* dependent current source (diamond), arrow pointing down = current from drain to source */
const dep=(x,y1,y2,l,up)=>{const m=(y1+y2)/2;return G('gm',wire([x,y1],[x,m-22])+`<path d="M${x} ${m-22} L${x+17} ${m} L${x} ${m+22} L${x-17} ${m} Z" ${S}/>`+
  (up?wire([x,m+10],[x,m-6])+arrowHead(x,m-11,0,-1,8):wire([x,m-10],[x,m+6])+arrowHead(x,m+11,0,1,8))+wire([x,m+22],[x,y2])+lab(x-22,m,l,'end',90))};
const vdd=(x,y)=>wire([x-22,y],[x+22,y])+lab(x,y-12,'V_{DD}','middle',60);
const out=(x,y,x2)=>wire([x,y],[x2,y])+dot(x,y)+term(x2+4,y,'v_{out}','r');
const divider=(x,y)=>G('div',vdd(x,44)+res(x,44,x,y)+lab(x-14,(44+y)/2,'R_1','end',40)+res(x,y,x,260)+lab(x-14,(y+260)/2,'R_2','end',40)+gnd(x,260)+dot(x,y));

/* DC bias view: capacitors open, sources quiet */
function dcView(k,o){
  const low=o.vd<=0;
  const M=(y,l)=>nmos(284,y)+lab(318,y,l,'start',40);
  let d='';
  if(k==='fbk'){d=vdd(300,30)+R_(300,30,300,116,'R_D','rd')+M(150,'M_1')+gnd(300,184)+dot(300,100)+G('rf',wire([300,100],[360,100],[360,60],[334,60])+res(334,60,230,60)+wire([230,60],[200,60],[200,150],[254,150])+lab(282,42,'R_F','middle',40))+G('gm',flowDown(300,184,186,''))+lab(372,100,low?'\\text{triode}':`V_D=${nt(o.vd,3)}\\,V`,'start',110)+lab(190,170,`V_G=V_D`,'end',90);}
  else if(k==='cas'){d=vdd(300,30)+R_(300,30,300,70,'R_D','rd')+wire([300,70],[300,84])+M(118,'M_2')+wire([300,152],[300,166])+M(200,'M_1')+gnd(300,234)+wire([254,118],[220,118])+term(216,118,'V_{b}','l')+divider(110,200)+wire([110,200],[254,200])+lab(372,76,low?'\\text{triode}':`V_D=${nt(o.vd,3)}\\,V`,'start',110);}
  else if(k==='cg'){d=vdd(300,30)+R_(300,30,300,96,'R_D','rd')+M(130,'M_1')+R_(300,164,300,250,'R_S','rs')+gnd(300,250)+wire([254,130],[214,130])+term(210,130,'V_{b}','l')+lab(372,96,low?'\\text{triode}':`V_D=${nt(o.vd,3)}\\,V`,'start',110)+lab(372,166,`V_S=${nt(o.vs,3)}\\,V`,'start',110);}
  else{
    const hasRD=k!=='sf',hasRS=k==='csd'||k==='sf';
    d=(hasRD?vdd(300,30)+R_(300,30,300,116,'R_D','rd'):vdd(300,80)+wire([300,80],[300,116]))+M(150,'M_1')+
      (hasRS?R_(300,184,300,260,'R_S','rs')+gnd(300,260):wire([300,184],[300,230])+gnd(300,230))+divider(150,150)+wire([150,150],[254,150])+
      lab(372,110,low?'\\text{triode}':`V_D=${nt(o.vd,3)}\\,V`,'start',110)+(hasRS?lab(372,184,`V_S=${nt(o.vs,3)}\\,V`,'start',110):'')+lab(204,136,`V_G=${nt(o.vg,3)}\\,V`,'middle',100);
  }
  d+=G('gm',flowDown(352,128,160,'I_D',8));
  return svg(500,300,d);
}
/* AC small-signal view: VDD and bias voltages are ac ground */
function acView(k){
  let d='';
  if(k==='cas'){
    d=vsrc(70,230,'v_{in}')+wire([70,217],[70,200],[170,200])+gnd(70,243)+G('div',R_(120,200,120,268,'R_G','rg',10))+gnd(120,268)+dot(120,200)+
      term(174,200,'','l')+lab(180,226,'v_{gs1}','start',60)+
      wire([270,60],[450,60])+dep(270,60,160,'g_{m2}v_{gs2}')+G('ro',dot(270,60)+res(340,60,340,160)+lab(350,110,'r_{o2}','start',40))+wire([270,160],[340,160])+dot(270,160)+lab(250,160,'X','end',30)+
      dep(270,160,268,'g_{m1}v_{in}')+G('ro',res(340,160,340,268)+lab(350,214,'r_{o1}','start',40))+wire([270,268],[450,268])+gnd(270,268)+
      R_(450,60,450,268,'R_D','rd',10)+out(450,60,480);
    return svg(520,300,d);
  }
  if(k==='cg'){
    d=vsrc(60,224,'v_{in}')+wire([60,211],[60,190],[260,190])+gnd(60,237)+R_(140,190,140,260,'R_S','rs',10)+gnd(140,260)+dot(140,190)+
      wire([260,90],[440,90])+dep(260,90,190,'g_mv_{gs}',false)+G('ro',res(330,90,330,190)+lab(342,140,'r_o','start',40)+wire([260,190],[330,190]))+
      R_(420,90,420,240,'R_D','rd',10)+gnd(420,240)+out(440,90,466)+dot(420,90)+lab(250,214,'v_{gs}=-v_{in}','start',120);
    return svg(520,290,d);
  }
  const follower=k==='sf',hasRS=k==='csd'||k==='sf';
  const yS=hasRS?190:250,yD=90;
  d=vsrc(56,170,'v_{in}')+wire([56,157],[56,90],[150,90])+gnd(56,183)+
    (k==='fbk'?'':G('div',res(110,90,110,250)+lab(100,170,'R_G','end',40))+gnd(110,250)+dot(110,90))+
    term(154,90,'','l')+lab(154,72,'G','middle',30)+lab(172,(yD+yS)/2-8,'+','middle',20)+lab(172,(yD+yS)/2+14,'v_{gs}','middle',50)+
    dep(300,yD,yS,'g_mv_{gs}')+G('ro',res(360,yD,360,yS)+lab(370,(yD+yS)/2,'r_o','start',34))+wire([300,yD],[360,yD])+wire([300,yS],[360,yS])+dot(300,yD)+dot(300,yS)+
    (hasRS?R_(300,yS,300,262,'R_S','rs')+gnd(300,262):gnd(300,yS));
  if(follower)d+=wire([360,yD],[430,yD])+gnd(430,yD)+out(360,yS,440);
  else d+=wire([360,yD],[440,yD])+R_(440,yD,440,250,'R_D','rd',10)+gnd(440,250)+out(440,yD,468);
  if(k==='fbk')d+=G('rf',wire([154,90],[154,40],[190,40])+res(190,40,300,40)+wire([300,40],[300,90])+lab(245,22,'R_F','middle',40));
  return svg(520,295,d);
}

/* ---------- quick check from the current values ---------- */
function quizFor(k,g,v,r){
  const av={q:`With the values on the sliders, estimate $|A_v|$.`,v:Math.abs(r.av),u:'',sol:[RAW`$g_m=\sqrt{2\cdot0.1\cdot${v.wl}\cdot${v.id}}=${nt(g,3)}\,\mathrm{mS}$.`,LABS[k].formula,RAW`$|A_v|=\mathbf{${nt(Math.abs(r.av),3)}}$.`]};
  const rin={q:`Estimate $R_{out}$ in k$\\Omega$.`,v:r.rout,u:'\\mathrm{k\\Omega}',sol:[RAW`$g_m=${nt(g,3)}\,\mathrm{mS}$, $r_o=${v.ro}\,\mathrm{k\Omega}$.`,LABS[k].formula,RAW`$R_{out}=\mathbf{${fR(r.rout)}}$.`]};
  const TF={
    cs:{q:'Doubling $R_D$ always doubles $|A_v|$.',tf:false,sol:['The load is $r_o\\parallel R_D$, not $R_D$ alone.','It doubles only when $r_o\\gg R_D$; otherwise the gain rises by less.']},
    csd:{q:'For $g_mR_S\\gg1$ and large $r_o$, the gain is about $-R_D/R_S$.',tf:true,sol:['$G_m=g_m/(1+g_mR_S)\\approx1/R_S$.','$A_v\\approx-R_D/R_S$, set by resistors, not by the transistor.']},
    sf:{q:'A source follower can have a voltage gain above 1.',tf:false,sol:['$A_v=g_mR_L/(1+g_mR_L)$.','The denominator is always larger than the numerator.']},
    cg:{q:'The common-gate stage inverts the signal.',tf:false,sol:['$v_{gs}=-v_{in}$, so a rising input reduces the drain current.','Less drop across $R_D$ means $v_{out}$ rises: same phase.']},
    cas:{q:'With a resistor load, adding the cascode device multiplies the gain by $g_mr_o$.',tf:false,sol:['The cascode raises the resistance below $R_D$ to about $g_mr_o^2$.','$R_D$ stays in parallel, so the gain only moves from $g_m(r_o\\parallel R_D)$ to about $g_mR_D$.']},
    fbk:{q:'Shunt-shunt feedback lowers both $R_{in}$ and $R_{out}$.',tf:true,sol:['Shunt mixing at the input divides $R_{in}$ by about $1+T$.','Shunt (voltage) sampling at the output divides $R_{out}$ by $1+T$.']}};
  return[TF[k],av,rin];
}

/* ---------- tab ---------- */
let cur='cs',view='ac',prev=null;
function tabLab(el){
  const L=LABS[cur];prev=null;
  el.innerHTML=`<div class="chips types">${Object.entries(LABS).map(([k,x])=>`<button data-k="${k}" class="${k===cur?'on':''}"><b>${x.name}</b></button>`).join('')}</div>
  <div class="split"><div class="card">
     <div class="row" style="margin-top:0;justify-content:space-between"><h2 style="margin:0">${L.name}</h2><div class="seg" id="seg"><button data-v="dc">DC bias</button><button data-v="ac">AC small-signal</button></div></div>
     <div id="sch"></div><div class="hchips" id="hc">${L.hi.map(h=>`<button data-h="${h[2]}" data-id="${h[0]}">${h[1]}</button>`).join('')}</div>
     <div class="score" id="hint" style="margin-top:8px"></div></div>
   <div><div class="card">${L.ps.map(k=>sl('p_'+k,PINFO[k][0],PINFO[k][1],PINFO[k][2],PINFO[k][3],p[k])).join('')}
     <div class="stats" id="st"></div><div class="why" id="why">Move a slider to see why the numbers change.</div><div style="margin-top:12px">${L.formula}</div></div>
     <div class="card" id="qc"></div></div></div>`;
  rm(el);const g=id=>$('#'+id,el);
  let pinned='';
  const HINT={ro:'$r_o$: the output resistance of the transistor itself (channel-length modulation).',rd:'$R_D$: converts the drain signal current into output voltage.',rs:'$R_S$: sits in the source; it either loads the node or feeds the current back.',gm:'$g_mv_{gs}$ flows from drain to source for positive $v_{gs}$, which is why a common-source output is inverted.',div:'$R_1,R_2$ set the DC gate voltage; in AC they appear in parallel as $R_G$.',rf:'$R_F$ samples the output voltage and returns a current to the input node.',vin:'Signal source (zero it when you look for $R_{out}$).'};
  function light(tags){const set=tags?tags.split(' '):[];el.querySelectorAll('#sch g[data-p]').forEach(n=>n.classList.toggle('hl',set.includes(n.dataset.p)));
    g('hint').innerHTML=set.map(t=>HINT[t]).filter(Boolean).join(' ');rm(g('hint'))}
  function values(){const v={...p};const gm=Math.sqrt(2*MUN*v.wl*v.id),vov=2*v.id/gm,hasRD=cur!=='sf',vs=(cur==='csd'||cur==='sf'||cur==='cg')?v.id*v.rs:0;
    const vd=hasRD?VDD-v.id*v.rd:VDD,vg=cur==='fbk'?vd:vs+VTH+vov;return{v,gm,vov,vs,vd,vg}}
  function draw(){const o=values();g('sch').innerHTML=view==='dc'?dcView(cur,o):acView(cur);rm(g('sch'));
    el.querySelectorAll('#seg button').forEach(b=>b.classList.toggle('on',b.dataset.v===view));
    el.querySelectorAll('#sch g[data-p]').forEach(n=>{n.onmouseenter=()=>light(n.dataset.p);n.onmouseleave=()=>light(pinned);n.onclick=()=>{pinned=n.dataset.p;light(pinned)}});
    light(pinned)}
  function upd(changed){
    L.ps.forEach(k=>{p[k]=+g('p_'+k).value;g('p_'+k+'o').textContent=p[k]});
    const o=values(),r=L.calc(o.gm,p);
    let sat=true;if(cur==='cas')sat=o.vd>2*o.vov;else if(cur!=='fbk')sat=o.vd-o.vs>=o.vov&&(cur==='cg'||o.vg<=VDD);else sat=o.vd>=VTH+o.vov;
    g('st').innerHTML=stat('$g_m$',K(nt(o.gm,3)+'\\,\\mathrm{mS}'))+stat('$A_v$',K(nt(r.av,3)))+stat('$R_{in}$',K(fR(r.rin)))+stat('$R_{out}$',K(fR(r.rout)))+
      stat('DC check',sat?'saturation':'<span style="color:var(--red)">not saturated</span>');rm(g('st'));
    if(changed&&prev){
      const dir=(a,b)=>Math.abs(a-b)<1e-9*Math.abs(b)?'stays':a>b?'↑':'↓',w=WHY[changed];
      const up=p[changed]>prev.p[changed];
      g('why').innerHTML=`<b>${PINFO[changed][0]} ${up?'↑':'↓'}:</b> $|A_v|$ ${dir(Math.abs(r.av),Math.abs(prev.r.av))}, $R_{in}$ ${dir(r.rin,prev.r.rin)}, $R_{out}$ ${dir(r.rout,prev.r.rout)}. ${w[cur]||w._}`;rm(g('why'));
    }
    prev={p:{...p},r};
    if(view==='dc')draw();
    clearTimeout(tabLab.t);tabLab.t=setTimeout(()=>{if(g('qc'))renderQuick(g('qc'),quizFor(cur,o.gm,{...p},r))},changed?250:0);
  }
  el.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{cur=b.dataset.k;tabLab(el)});
  el.querySelectorAll('#seg button').forEach(b=>b.onclick=()=>{view=b.dataset.v;draw()});
  el.querySelectorAll('#hc button').forEach(b=>b.onclick=()=>{const on=!b.classList.contains('on');el.querySelectorAll('#hc button').forEach(x=>x.classList.remove('on'));b.classList.toggle('on',on);pinned=on?b.dataset.h:'';light(pinned)});
  el.querySelectorAll('input[type=range]').forEach(i=>i.oninput=()=>upd(i.id.slice(2)));
  upd();draw();
}
MODULES.unshift({id:'lab',title:'Circuit Lab',ready:true,tabs:[['lab','Lab',tabLab]]});
})();
