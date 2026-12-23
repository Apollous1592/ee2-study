/* ============ STUDY CARDS: 5 topics, spaced repetition, printable ============ */
const TOPICS={
 fb:{name:'Feedback',pool:'Feedback',weeks:5,color:'#22D3EE',curve:x=>.62*(1-Math.exp(-x*5)*Math.cos(x*26))},
 fr:{name:'Frequency Response',pool:'Frequency Response',weeks:3,color:'#F59E0B',curve:x=>.92-Math.log(1+Math.exp((x-.45)*26))/26*1.6},
 df:{name:'Differential Amplifier',pool:'Differential Amplifier',weeks:1,color:'#A78BFA',curve:x=>.5+.42*Math.tanh((x-.5)*9),curve2:x=>.5-.42*Math.tanh((x-.5)*9)},
 os:{name:'Oscillators',pool:'Oscillators',weeks:2,color:'#34D399',curve:x=>.5+Math.min(.45,.012*Math.exp(x*6.5))*Math.sin(x*75)},
 pa:{name:'Power Amplifiers',pool:'Power Amplifiers',weeks:1,color:'#FB7185',curve:x=>{const s=Math.sin(x*4*Math.PI);return .5+Math.sign(s)*Math.max(0,Math.abs(s)-.22)*.56}}
};
/* the curve every topic is recognised by: closed-loop step, Bode corner, pair currents, start-up, crossover */
function topicCurve(id){
  const t=TOPICS[id],path=f=>{let d='';for(let i=0;i<=240;i++){const x=i/240;d+=(i?'L':'M')+(x*400).toFixed(1)+' '+(56-Math.max(-.02,Math.min(1.5,f(x)))*46).toFixed(1)}return d};
  return `<svg class="tcurve" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="${path(t.curve)}"/>${t.curve2?`<path class="b" d="${path(t.curve2)}"/>`:''}</svg>`;
}
(function(){
const RAW=String.raw;
/* [topic, question, answer, note, trap, figure] */
const D=[
 ['fb','Closed-loop gain?',RAW`$$A_{CL}=\frac{A}{1+KA}$$`,RAW`If $KA\gg1$ then $A_{CL}\approx1/K$. The lecture writes $K$, the books write $\beta$.`,RAW`Use the <b>loaded</b> $A$, not the ideal one.`],
 ['fb','How do you find what is <b>sampled</b> at the output?',RAW`Short the load, $V_o=0$.`,RAW`Feedback disappears: <b>voltage</b> sampling. Feedback stays: <b>current</b> sampling.`,RAW`Same transistor, same $R_S$: output at the drain is current sampling, output at the source is voltage sampling.`],
 ['fb','How do you find how it is <b>mixed</b> at the input?',RAW`KVL loop or KCL node?`,RAW`Feedback and source act on <b>different terminals</b> (gate and source, $+$ and $-$): series. They meet at the <b>same node</b>: shunt.`,RAW`A resistor from output to gate is always shunt mixing.`],
 ['fb',RAW`Mixing sets $R_{in}$. How?`,RAW`$$\text{series: }R_{in}(1+KA)\qquad\text{shunt: }\frac{R_{in}}{1+KA}$$`,'Series mixing makes a better voltmeter, shunt mixing a better ammeter.','Mixing says nothing about the output resistance.'],
 ['fb',RAW`Sampling sets $R_{out}$. How?`,RAW`$$\text{voltage: }\frac{R_{out}}{1+KA}\qquad\text{current: }R_{out}(1+KA)$$`,'Whatever is sampled is held constant: a better voltage source or a better current source.',RAW`Check whether the given $R_{out}$ already contains $R_L$ or $R_D$.`],
 ['fb','<b>Voltage–series</b>: amplifier type and unit of $K$?','Voltage amplifier, $K$ in V/V',RAW`$V_o$ sampled, voltage returned. $R_{in}\uparrow$, $R_{out}\downarrow$. Example: non-inverting op-amp.`,'The book calls it <b>series–shunt</b>: input first. The lecture name puts the output first.'],
 ['fb','<b>Voltage–shunt</b>: amplifier type and unit of $K$?',RAW`Transresistance amplifier, $K$ in $\mathrm{S}$`,RAW`$V_o$ sampled, current returned. $R_{in}\downarrow$, $R_{out}\downarrow$. Example: $R_F$ from drain to gate, $K=-1/R_F$.`,RAW`$A$ is $V_o/I_{in}$ in $\Omega$. For the voltage gain divide by the source resistance at the end.`],
 ['fb','<b>Current–series</b>: amplifier type and unit of $K$?',RAW`Transconductance amplifier, $K$ in $\Omega$`,RAW`$I_o$ sampled, voltage returned. $R_{in}\uparrow$, $R_{out}\uparrow$. Example: CS with $R_S$, $K=R_S$.`,RAW`$A$ is $I_o/V_{in}$ in $\mathrm{S}$, not a voltage gain.`],
 ['fb','<b>Current–shunt</b>: amplifier type and unit of $K$?','Current amplifier, $K$ in A/A',RAW`$I_o$ sampled, current returned. $R_{in}\downarrow$, $R_{out}\uparrow$. Example: two CS stages with $R_F$ from the second source.`,RAW`$R_F$ from the second <b>source</b> is current sampling, from the second <b>drain</b> it would be voltage sampling.`],
 ['fb',RAW`How does the $K$ network load the $A$ circuit?`,'Undo the feedback at the other port.',RAW`Input-side loading: voltage sampling $\to$ short the output, current sampling $\to$ open the output loop. Output-side loading: series mixing $\to$ open the input loop, shunt mixing $\to$ short the input node.`,'"Shunt is shorted, series is opened" at the port you are zeroing.'],
 ['fb','Bandwidth with feedback?',RAW`$$f_{H,CL}=f_H\,(1+KA_0)$$`,RAW`Gain falls by the same factor, so gain $\times$ bandwidth stays constant.`,'Exact only for a single-pole amplifier.'],
 ['fb',RAW`$A$ changes by $x\%$. How much does $A_{CL}$ change?`,RAW`$$\frac{dA_{CL}}{A_{CL}}=\frac{1}{1+KA}\,\frac{dA}{A}$$`,RAW`Lecture example: $K=0.1$, $A$ from 100 to 50 moves $A_{CL}$ only from 9.09 to 8.33.`,'The formula is for small changes. For a halved gain calculate both values.'],
 ['fb','Phase margin?',RAW`$$PM=180^\circ+\angle KA\ \ \text{at}\ \ |KA|=1$$`,RAW`On the Bode plot of $A$, look where the curve crosses $1/K$. $45^\circ$ rings, about $60^\circ$ is comfortable.`,RAW`Not at $|A|=1$, unless $K=1$. Unity feedback is the worst case.`],
 ['fb','Gain margin and stability limit?',RAW`$$GM=-20\log|KA(jf_{180})|,\quad K_{max}=\frac1{|A(jf_{180})|}$$`,RAW`$f_{180}$ is where the phase reaches $-180^\circ$. Stable if $GM>0$.`,'A two-pole amplifier never reaches $-180^\\circ$, so it has no finite limit.'],
 ['fr','Miller theorem for $C$ between input and output?',RAW`$$C_{in}=C(1+|A_v|),\quad C_{out}=C\left(1+\tfrac1{|A_v|}\right)$$`,'For an inverting stage with gain $-|A_v|$.',RAW`For a non-inverting gain it is $C(1-A_v)$: a follower <b>hides</b> $C_{GS}$.`],
 ['fr','Poles by inspection?',RAW`$$\omega_p=\frac{1}{R_{node}\,C_{node}}$$`,'One pole per node: all capacitance from the node to ground, times all resistance from the node to ground.','Split every floating capacitor with Miller first.'],
 ['fr','Input pole of a CS stage?',RAW`$$\omega_{in}=\frac{1}{R_G\,[C_{GS}+(1+g_mR_D)C_{GD}]}$$`,'Usually the dominant one when the source resistance is large.',RAW`With an ideal source ($R_G=0$) this pole disappears.`],
 ['fr',RAW`Cascaded CS stages: what sits on the middle node X?`,RAW`$$C_X=C_{DB1}+C_{GD1}\left(1+\tfrac{1}{g_{m1}R_{D1}}\right)+C_{GS2}+C_{GD2}(1+g_{m2}R_{D2})$$`,RAW`Resistance: $R_{D1}$.`,RAW`The Miller part of the <b>second</b> stage is the one people forget.`],
 ['fr','Why is a cascode fast?',RAW`$$A_{v1}=-\frac{g_{m1}}{g_{m2}}\approx-1\ \Rightarrow\ C_{in}=C_{GS1}+2C_{GD1}$$`,RAW`The Miller factor drops from $1+g_mR_D$ to 2, the total gain stays about $-g_mR_D$.`,RAW`$C_{GD2}$ is not multiplied: the gate of $M_2$ is ac ground.`,()=>CIRC.csMiller(true)],
 ['fr','Pole at the middle node of a cascode?',RAW`$$\omega_X=\frac{g_{m2}}{C_{DB1}+2C_{GD1}+C_{GS2}+C_{SB2}}$$`,RAW`The node resistance is only $1/g_{m2}$, so this pole is near $f_T$ and rarely dominates.`,RAW`The resistance is not $r_o$.`],
 ['fr',RAW`Transition frequency $f_T$?`,RAW`$$f_T=\frac{g_m}{2\pi(C_{GS}+C_{GD})}$$`,RAW`Short-circuit <b>current</b> gain equals 1. BJT: $C_\pi+C_\mu$. Rule of thumb: $f_T\ge10f$.`,'No Miller factor, because the output is shorted.'],
 ['fr','Open-circuit time constants?',RAW`$$\omega_H\approx\frac{1}{\sum R_{io}C_i}$$`,RAW`One capacitor at a time, all others <b>open</b>. For $C_{GD}$: $R_{gd}=R_S+R_D+g_mR_SR_D$.`,'Sum the time constants, not the frequencies.'],
 ['fr',RAW`Is $f_u=A_0f_{p1}$?`,RAW`Only if $A_0f_{p1}<f_{p2}$.`,'After the second pole the gain falls at 40 dB/dec, so the real crossing comes earlier.','Phase margin calculated at the GBW instead of the real crossing is wrong.'],
 ['fr','Lower cutoff from coupling capacitors?',RAW`$$f_L\approx\sum\frac{1}{2\pi R_{eq,i}C_i}$$`,RAW`For each capacitor (others <b>shorted</b>) find the resistance in series with it.`,'Low frequency: add the frequencies. High frequency: add the time constants.'],
 ['df','Differential gain of a MOS pair?',RAW`$$|A_d|=g_mR_D\ \text{(differential)},\quad \tfrac12g_mR_D\ \text{(single-ended)}$$`,RAW`$g_m$ of one transistor at $I_D=I_{SS}/2$.`,RAW`Using $I_{SS}$ instead of $I_{SS}/2$ in $g_m$ is the classic mistake.`,()=>CIRC.diffPair()],
 ['df','What is the tail node in each mode?','Differential: ac ground. Common: $2R_{SS}$ per half.','Draw a half circuit for each mode, never the full one.',RAW`$R_{SS}$ does not affect the differential gain.`],
 ['df','Common-mode gain and CMRR (single-ended)?',RAW`$$|A_{cm}|=\frac{R_D}{2R_{SS}+1/g_m},\quad CMRR=g_mR_{SS}+\tfrac12$$`,RAW`Raise $R_{SS}$, for example with a cascode tail source.`,'In dB it is $20\\log$, not $10\\log$.'],
 ['df',RAW`Input that steers all of $I_{SS}$ to one side?`,RAW`$$|V_{id}|_{max}=\sqrt2\,V_{ov}$$`,RAW`$V_{ov}$ is the value at balance. BJT pair: about $4V_T$ already steers 98%.`,RAW`The on transistor then carries the full $I_{SS}$, so its overdrive has grown to $\sqrt2V_{ov}$.`],
 ['df','Input common-mode range?',RAW`$$V_{TH}+V_{ov}+V_{SS,min}\le V_{CM}\le V_{DD}-\tfrac{I_{SS}}2R_D+V_{TH}$$`,'Low side: tail source leaves saturation. High side: the input pair goes into triode.',RAW`It is $+V_{TH}$ at the top: the drain may sit $V_{TH}$ <b>below</b> the gate.`],
 ['df','Gain with a current-mirror load?',RAW`$$|A_v|=g_m\,(r_{o,n}\parallel r_{o,p})$$`,RAW`Single-ended output with the <b>full</b> $g_m$, because the mirror adds the current of the other half.`,'No factor 1/2 here.'],
 ['df',RAW`Offset from a load mismatch $\Delta R_D$?`,RAW`$$V_{OS}=\frac{V_{ov}}2\cdot\frac{\Delta R_D}{R_D}$$`,'A small overdrive gives a small offset.',RAW`The same mismatch also turns common mode into differential: $\dfrac{g_m\Delta R_D}{1+2g_mR_{SS}}$.`],
 ['os','Barkhausen criterion?',RAW`$$|KA|=1,\quad \angle KA=0^\circ\ (360^\circ)$$`,RAW`The phase condition gives the <b>frequency</b>, the magnitude condition gives the required <b>gain</b>.`,'To start, the loop gain must be slightly above 1.'],
 ['os','Wien bridge?',RAW`$$f_0=\frac1{2\pi RC},\quad A\ge3$$`,RAW`Non-inverting amplifier: $1+R_3/R_4\ge3$, so $R_3\ge2R_4$.`,RAW`$R_3/R_4\ge2$, not 3.`,()=>CIRC.wien()],
 ['os','RC phase-shift oscillator (3 sections)?',RAW`$$f_0=\frac1{2\pi\sqrt6\,RC},\quad |A|\ge29$$`,RAW`Inverting amplifier: $R_F\ge29R$. The network adds the other $180^\circ$.`,RAW`The $\sqrt6$ is in the denominator. A low-pass version has it in the numerator.`,()=>CIRC.phaseShift()],
 ['os','Colpitts?',RAW`$$f_0=\frac{1}{2\pi\sqrt{L\frac{C_1C_2}{C_1+C_2}}},\quad g_mR\ge\frac{C_1}{C_2}$$`,'$C_1$ at the gate, $C_2$ at the drain.','Capacitors in series: the smaller one dominates. The ratio flips if the labels are swapped.',()=>CIRC.lcOsc('colpitts')],
 ['os','Hartley?',RAW`$$f_0=\frac{1}{2\pi\sqrt{(L_1+L_2)C}},\quad g_mR\ge\frac{L_2}{L_1}$$`,'$L_1$ at the gate, $L_2$ at the drain, no mutual inductance.','Inductors add. The gain ratio is the inverse of the Colpitts form.',()=>CIRC.lcOsc('hartley')],
 ['os','Crystal: the two resonances?',RAW`$$f_s=\frac1{2\pi\sqrt{L_sC_s}},\quad f_p=f_s\sqrt{1+\tfrac{C_s}{C_p}}$$`,RAW`Between $f_s$ and $f_p$ the crystal looks <b>inductive</b>. It replaces the coil of a Colpitts.`,RAW`$C_s\ll C_p$, so keep enough digits: the gap is only about $\tfrac12C_s/C_p$.`],
 ['os','Op-amp relaxation oscillator?',RAW`$$T=2RC\ln\frac{1+\beta}{1-\beta},\quad \beta=\frac{R_1}{R_1+R_2}$$`,RAW`$R_1$ is the resistor to <b>ground</b>. Thresholds: $\pm\beta V_{sat}$.`,RAW`$T$ does not depend on $V_{sat}$ when the two saturation levels are symmetric.`,()=>CIRC.relax()],
 ['os','Three-stage ring oscillator?',RAW`$$\omega_{osc}=\sqrt3\,\omega_p,\quad g_mR_D\ge2$$`,RAW`Each stage adds $60^\circ$: $\tan60^\circ=\sqrt3$, and $\sqrt{1+3}=2$.`,'With an even number of inverting stages the loop latches.'],
 ['os','Cross-coupled LC oscillator?',RAW`$$g_m\ge\frac{2}{R_P}$$`,RAW`The pair looks like $-2/g_m$. $R_P=Q\omega_0L$ is the loss across the <b>whole</b> tank.`,RAW`If $R_p$ is given per side, the condition is $g_mR_p\ge1$.`],
 ['pa','Class B: load and supply power?',RAW`$$P_L=\frac{V_p^2}{2R_L},\quad P_S=\frac{2V_{CC}V_p}{\pi R_L}$$`,RAW`$P_S$ is for <b>both</b> supplies of a $\pm V_{CC}$ stage.`,RAW`$V_p$ is the peak, not peak-to-peak and not rms.`],
 ['pa','Class B efficiency?',RAW`$$\eta=\frac\pi4\cdot\frac{V_p}{V_{CC}}\le78.5\%$$`,RAW`Grows linearly with the swing.`,RAW`78.5% only at $V_p=V_{CC}$.`],
 ['pa','Class B: when do the transistors get hottest?',RAW`$$V_p=\frac{2V_{CC}}\pi,\quad P_{D,tot}=\frac{2V_{CC}^2}{\pi^2R_L}$$`,'Half of it in each transistor. The efficiency there is 50%.','It is <b>not</b> at full output power.'],
 ['pa','Class A efficiency limits?','25% follower, 50% transformer-coupled',RAW`Follower with current source: $P_S=2V_{CC}I_Q$ and $I_Q\ge V_{CC}/R_L$.`,'The supply power is the same with no signal at all.'],
 ['pa',RAW`Class AB: why the bias $V_{BB}$?`,RAW`$$V_{BB}=2V_{BE}=2V_T\ln\frac{I_Q}{I_S}$$`,RAW`It removes the $\pm0.7\,\mathrm V$ dead zone (crossover distortion). Small-signal $r_{out}\approx\dfrac{1}{g_{m,n}+g_{m,p}}$.`,'The diodes must touch the heat sink, otherwise thermal runaway.'],
 ['pa','Junction temperature?',RAW`$$T_J=T_A+P_D(\theta_{JC}+\theta_{CS}+\theta_{SA})$$`,RAW`Ohm's law with heat: $P_D$ is the current, $\Delta T$ the voltage.`,'$P_D$ is the loss in the transistor, not the load power.'],
 ['pa','Class C: where and why?','Conduction below $180^\\circ$, tuned load',RAW`The LC tank restores the sine. $\eta\to100\%$ as the angle goes to 0.`,'Useless for audio: it works at one frequency only.'],
 ['pa','Class D: what limits the efficiency?',RAW`$$\eta\approx\frac{R_L}{R_L+R_{on}}$$`,RAW`Plus switching loss $CV^2f_{sw}$. An LC low-pass recovers the signal.`,'The transistors are switches, so the ideal limit is 100%.'],
 ['os','Tuned oscillator (transformer feedback)?',RAW`$$f_0=\frac1{2\pi\sqrt{LC}},\quad g_mR\,\frac ML\ge1$$`,'LC tank at the drain, a second coil feeds the gate.','The winding sense must invert. With one coil reversed it never starts.',()=>FIG.tuned()]
];
const n={};
const CARDS=window.CARDS=D.map(([t,q,a,note,trap,fig])=>{n[t]=(n[t]||0)+1;return{id:t+n[t],no:t.toUpperCase()+' '+String(n[t]).padStart(2,'0'),t,q,a,note,trap,fig}});

/* ---------- spaced repetition (localStorage) ---------- */
const KEY='e2cards',DAY=864e5,STEP=[0,1,2,4,8];
const box=window.cardBox={get(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}},
  grade(id,ok){const s=box.get(),b=ok?Math.min(4,(s[id]?s[id][0]:0)+1):0;s[id]=[b,Date.now()+(ok?STEP[b]*DAY-36e5*4:6e5)];try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}},
  due(t){const s=box.get(),now=Date.now();return CARDS.filter(c=>(!t||c.t===t)&&(!s[c.id]||s[c.id][1]<=now))},
  known(t){const s=box.get();return CARDS.filter(c=>c.t===t&&s[c.id]&&s[c.id][0]>=2).length}};

/* ---------- drawing ---------- */
const head=c=>`<header><b>${c.no}</b><span>${TOPICS[c.t].name}</span></header>`;
const back=c=>`<div class="ans-main">${c.a}</div><p>${c.note}</p><p class="trap"><b>Trap</b>${c.trap}</p>`;
const flip=c=>`<div class="fc" style="--t:${TOPICS[c.t].color}" id="fc"><div class="fc-in">
  <section class="face front" role="button" tabindex="0" aria-label="Show the answer">${head(c)}<div class="mid"><div class="q">${c.q}</div>${c.fig?`<div class="fig">${c.fig()}</div>`:''}</div>${topicCurve(c.t)}</section>
  <section class="face back" aria-hidden="true">${head(c)}<div class="mid">${back(c)}</div></section></div></div>`;

const st={t:'',queue:null,done:0,ok:0,total:0,shown:false};
const start=t=>{st.t=t;const q=box.due(t);for(let i=q.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[q[i],q[j]]=[q[j],q[i]]}st.queue=q.slice(0,12);st.done=st.ok=0;st.total=st.queue.length;st.shown=false};
window.startCards=start;
const filter=(cur,count)=>`<div class="tfilter">${[['','All'],...Object.entries(TOPICS).map(([k,t])=>[k,t.name])].map(([k,l])=>`<button data-t="${k}" class="${k===cur?'on':''}" ${k?`style="--t:${TOPICS[k].color}"`:''}>${l}<span>${count(k)}</span></button>`).join('')}</div>`;

function tabStudy(el){
  if(!st.queue)start(st.t);
  const c=st.queue[0];
  el.innerHTML=filter(st.t,k=>box.due(k).length)+(c?`<div class="stage"><div class="prog"><i style="width:${st.done/st.total*100}%"></i></div>${flip(c)}
    <div class="grade"><button class="btn" id="show">Show answer</button><button class="btn sec miss" id="no" hidden>Missed it</button><button class="btn" id="yes" hidden>Knew it</button></div>
    <p class="score keys">Space turns the card, 1 is missed, 2 is knew it.</p></div>`
   :`<div class="card endcard"><h2>${st.total?`${st.ok} of ${st.total} known at first sight`:'Nothing is due here'}</h2><p>${st.total?'Missed cards come back in 10 minutes, known cards after 1, 2, 4 and 8 days.':'All cards in this group are scheduled for later. You can still read them under All cards.'}</p>
     <div class="row">${box.due(st.t).length?'<button class="btn" id="more">Next 12 cards</button>':''}<button class="btn sec" id="all">All cards</button></div></div>`);
  rm(el);
  el.querySelectorAll('.tfilter button').forEach(b=>b.onclick=()=>{start(b.dataset.t);tabStudy(el)});
  if(!c){const m=$('#more',el);if(m)m.onclick=()=>{start(st.t);tabStudy(el)};$('#all',el).onclick=()=>{br.t=st.t;cur.t=1;render()};return}
  st.shown=false;
  const show=()=>{st.shown=!st.shown;$('#fc',el).classList.toggle('turned',st.shown);$('.front',el).setAttribute('aria-hidden',st.shown);$('.back',el).setAttribute('aria-hidden',!st.shown);
    if(st.shown){$('#show',el).hidden=true;$('#no',el).hidden=$('#yes',el).hidden=false}};
  const grade=ok=>{if($('#yes',el).hidden)return;const again=c.again;box.grade(c.id,ok&&!again);st.queue.shift();
    if(ok){st.done++;if(!again)st.ok++}else st.queue.push({...c,again:true});tabStudy(el)};
  $('#fc',el).onclick=show;$('#show',el).onclick=show;$('#no',el).onclick=()=>grade(false);$('#yes',el).onclick=()=>grade(true);
  document.onkeydown=e=>{if(!$('#fc',el)||!el.isConnected){document.onkeydown=null;return}
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key===' '||(e.key==='Enter'&&e.target.classList.contains('front'))){if(e.target.tagName==='BUTTON')return;e.preventDefault();show()}
    else if(e.key==='1')grade(false);else if(e.key==='2')grade(true)};
}

/* ---------- all cards, also the printed sheet ---------- */
const br={t:''};
function tabAll(el){
  const list=CARDS.filter(c=>!br.t||c.t===br.t);
  el.innerHTML=filter(br.t,k=>CARDS.filter(c=>!k||c.t===k).length)+`<div class="row noprint" style="margin:0 0 16px"><button class="btn sec" id="pr">Print these ${list.length} cards</button><span class="score">A4, eight cards per page, cut along the lines.</span></div>
   <div class="deck">${list.map(c=>`<article class="mini" style="--t:${TOPICS[c.t].color}">${head(c)}<div class="q">${c.q}</div>${back(c)}</article>`).join('')}</div>`;
  rm(el);
  el.querySelectorAll('.tfilter button').forEach(b=>b.onclick=()=>{br.t=b.dataset.t;tabAll(el)});
  $('#pr',el).onclick=()=>window.print();
}
MODULES.splice(1,0,{id:'cards',title:'Cards',ready:true,tabs:[['study','Study',tabStudy],['all','All cards',tabAll]]});
})();
