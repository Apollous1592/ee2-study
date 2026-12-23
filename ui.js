/* ============ layout: quick checks, trimmed summaries, split screen ============ */
(function(){
const s=(...a)=>a;
const CHECKS={
 fb:[
  {q:'Series mixing at the input increases $R_{in}$ by $(1+T)$.',tf:true,sol:s('In series mixing the fed-back voltage opposes the source.','Less voltage reaches the amplifier input, so less current flows: $R_{if}=R_i(1+T)$.')},
  {q:'$A=1000$ and $\\beta=0.099$. Estimate the closed-loop gain.',v:10,u:'',sol:s('$T=\\beta A=99$.','$A_f=A/(1+T)=1000/100=10$.')},
  {q:'Current sampling lowers the output resistance.',tf:false,sol:s('Current sampling keeps the output current constant.','That is a better current source: $R_{of}=R_o(1+T)$.')}],
 fr:[
  {q:'A CS stage has $g_mR_D=9$ and $C_{GD}=20\\,\\mathrm{fF}$. Miller capacitance at the input, in fF?',v:200,u:'\\mathrm{fF}',sol:s('$C_{M}=(1+|A_v|)C_{GD}$.','$(1+9)\\cdot20=200\\,\\mathrm{fF}$.')},
  {q:'A cascode reduces the Miller effect of the input device.',tf:true,sol:s('The drain of $M_1$ sees only about $1/g_{m2}$.','Its gain is about $-1$, so the multiplier is about 2.')},
  {q:'At its pole frequency a single-pole response is down 6 dB.',tf:false,sol:s('$|H|=A_0/\\sqrt{1+1}$.','That is $-3$ dB.')}],
 df:[
  {q:'With a perfectly symmetric pair and differential input, the tail node is a signal ground.',tf:true,sol:s('One source current rises exactly as the other falls.','The tail node voltage does not move.')},
  {q:'$g_m=2\\,\\mathrm{mS}$, $R_{SS}=50\\,\\mathrm{k\\Omega}$, single-ended output. Estimate CMRR.',v:100.5,u:'',sol:s('$\\mathrm{CMRR}=g_mR_{SS}+\\tfrac12$.','$2\\cdot50+0.5=100.5$.')},
  {q:'Raising $R_{SS}$ raises the differential gain.',tf:false,sol:s('The tail node is ac ground in differential mode.','$R_{SS}$ only reduces the common-mode gain.')}],
 os:[
  {q:'An oscillator needs $|A\\beta|<1$ to start.',tf:false,sol:s('A disturbance must grow on every trip.','Start-up needs $|A\\beta|>1$; saturation then brings it to 1.')},
  {q:'Wien bridge with $R=10\\,\\mathrm{k\\Omega}$, $C=16\\,\\mathrm{nF}$. Estimate $f_0$ in Hz.',v:995,u:'\\mathrm{Hz}',sol:s('$f_0=1/(2\\pi RC)$.','$1/(2\\pi\\cdot10^4\\cdot16\\cdot10^{-9})\\approx995\\,\\mathrm{Hz}$.')},
  {q:'The three-section RC phase-shift oscillator needs $|A|\\ge29$.',tf:true,sol:s('At $f_0=1/(2\\pi\\sqrt6RC)$ the network gives $180^\\circ$.','Its attenuation there is $1/29$.')}],
 pa:[
  {q:'The maximum efficiency of an ideal class B stage is about 78.5%.',tf:true,sol:s('$\\eta=\\pi V_p/(4V_{CC})$.','At $V_p=V_{CC}$: $\\pi/4=78.5\\%$.')},
  {q:'$V_p=10\\,\\mathrm V$, $R_L=8\\,\\Omega$. Load power in W?',v:6.25,u:'\\mathrm W',sol:s('$P_L=V_p^2/(2R_L)$.','$100/16=6.25\\,\\mathrm W$.')},
  {q:'A class C amplifier with a tuned load can be more than 78.5% efficient.',tf:true,sol:s('The conduction angle is below $180^\\circ$.','Current flows only near the minimum collector voltage, so the efficiency tends to 100% as the angle tends to 0 (but the output power then tends to 0 for a fixed peak current).')},
  {q:'Class D, $R_L=8\\,\\Omega$, $R_{on}=0.5\\,\\Omega$, conduction loss only. Estimate the efficiency in percent.',v:94.1,u:'\\%',sol:s('$\\eta=R_L/(R_L+R_{on})$.','$8/8.5=94.1\\%$.')},
  {q:'A class B stage dissipates the most transistor power at full output swing.',tf:false,sol:s('$P_D=\\dfrac{2V_{CC}V_p}{\\pi R_L}-\\dfrac{V_p^2}{2R_L}$.','The maximum is at $V_p=2V_{CC}/\\pi$.')}],
 bk:[
  {q:'MOS cascode: $g_m=2\\,\\mathrm{mS}$, $r_o=20\\,\\mathrm{k\\Omega}$. Estimate $R_{out}$ in k$\\Omega$.',v:840,u:'\\mathrm{k\\Omega}',sol:s('$R_{out}=2r_o+g_mr_o^2$.','$40+800=840\\,\\mathrm{k\\Omega}$.')},
  {q:'A BJT cascode can exceed $\\beta r_o$ in output resistance.',tf:false,sol:s('$r_\\pi$ appears in parallel with the lower $r_o$.','The limit is about $\\beta r_o$.')}]
};
const quickTab=id=>['quick','Quick check',el=>{el.innerHTML='<div class="card" id="qc"></div>';renderQuick($('#qc',el),CHECKS[id])}];
MODULES.forEach(m=>{
  if(!m.ready||!CHECKS[m.id])return;
  // drop the text-only reference tabs
  m.tabs=m.tabs.filter(t=>!(['fr','df','pa'].includes(m.id)&&t[0]==='ozet')&&!(m.id==='bk'&&t[0]==='form'));
  // keep only the interactive part of the two summary pages that have a live scene
  m.tabs=m.tabs.map(t=>t[0]==='ozet'?['ozet','Live loop',el=>{t[2](el);[...el.children].forEach(c=>{if(!c.classList.contains('hero'))c.remove()})}]:t);
  m.tabs.push(quickTab(m.id));
});

/* left: figure or plot — right: controls and answers */
function split(view){
  view.querySelectorAll(':scope > .card').forEach(card=>{
    if(card.classList.contains('hero')||card.querySelector('.split'))return;
    const kids=[...card.children];
    const hasPlot=card.querySelector(':scope > canvas.plot')&&card.querySelector(':scope > .slider');
    const isFig=e=>e.classList.contains('svgwrap')||!!e.querySelector(':scope > .svgwrap');
    const hasQ=kids.some(isFig)&&card.querySelector('.ans, .opt');
    const chips=card.querySelector(':scope > .chips');
    if(chips&&card.querySelector('.ans'))chips.classList.add('types');
    if(!hasPlot&&!hasQ)return;
    const wrap=document.createElement('div');wrap.className='split';
    const L=document.createElement('div'),R=document.createElement('div');wrap.append(L,R);
    kids.forEach(e=>{
      if(e.matches('.eyebrow,h2')||(hasQ&&e===chips)||e.id==='sol')return;
      const left=hasPlot?(e.matches('canvas.plot,h3')):isFig(e);
      (left?L:R).appendChild(e);
    });
    card.appendChild(wrap);
    // the solution (with its small-signal drawing) uses the full width under both columns
    const sol=card.querySelector(':scope > #sol');if(sol)card.appendChild(sol);
    const i=card.querySelector('input[type=range]');if(i&&i.oninput)i.oninput();
  });
}
const view=()=>document.getElementById('view');
const base=window.render;
window.render=function(){
  base();
  const v=view();if(!v)return;
  split(v);
  new MutationObserver(()=>split(v)).observe(v,{childList:true});
};
})();
