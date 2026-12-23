/* ============ OSCILLATOR MODULE ============ */
(function(){
const RAW=String.raw;
const C=(a,b)=>[a,b],cadd=(p,q)=>[p[0]+q[0],p[1]+q[1]],csub=(p,q)=>[p[0]-q[0],p[1]-q[1]],cmul=(p,q)=>[p[0]*q[0]-p[1]*q[1],p[0]*q[1]+p[1]*q[0]],
  cdiv=(p,q)=>{const d=q[0]*q[0]+q[1]*q[1];return[(p[0]*q[0]+p[1]*q[1])/d,(p[1]*q[0]-p[0]*q[1])/d]},cabs=p=>Math.hypot(p[0],p[1]);
function roots(co){ // Durand–Kerner, co: real coefficients starting from the highest degree
  const n=co.length-1,a=co.map(c=>c/co[0]);let z=[];for(let i=0;i<n;i++){const ang=2*Math.PI*i/n+.4;z.push([Math.cos(ang)*(1+.3*i),Math.sin(ang)*(1+.3*i)])}
  const ev=x=>{let r=[1,0];for(let i=1;i<=n;i++)r=cadd(cmul(r,x),[a[i],0]);return r};
  for(let it=0;it<500;it++){for(let i=0;i<n;i++){let d=[1,0];for(let j=0;j<n;j++)if(j!==i)d=cmul(d,csub(z[i],z[j]));z[i]=csub(z[i],cdiv(ev(z[i]),d))}}
  return z;}
const polyX=(c,x)=>c.reduce((r,k)=>cadd(cmul(r,x),[k,0]),[0,0]);
const MODELS={
 wien:{name:'Wien bridge',f0:(R,Cc)=>1/(2*Math.PI*R*Cc),beta:y=>cdiv([0,y],[1-y*y,3*y]),Ak:3,Adef:3.1,Amin:1,Amax:5,
   char:(A)=>[1,3-A,1],loopPh:u=>-Math.atan((u-1/u)/3)*180/Math.PI,loopMag:(A,u)=>A/Math.hypot(3,u-1/u),phRange:[-100,100],
   sign:1,tag:'$f_0=\\dfrac{1}{2\\pi RC},\\quad A_{min}=3$'},
 phase:{name:'Phase-shift (3 RC)',f0:(R,Cc)=>1/(2*Math.PI*Math.sqrt(6)*R*Cc),Ak:29,Adef:32,Amin:10,Amax:50,
   char:(K)=>[1+K,6,5,1],sign:-1,phRange:[-200,100],tag:'$f_0=\\dfrac{1}{2\\pi\\sqrt6\\,RC},\\quad |A|_{min}=29$',
   loopMag:(K,y)=>{const re=1-6*y*y,im=5*y-y**3;return K*y**3/Math.hypot(re,im)},
   loopPh:y=>{let d=Math.atan2(5*y-y**3,1-6*y*y)*180/Math.PI;if(d<0)d+=360;return 270-d-180}}
};
let sim={type:'wien',R:4,C:-8,A:null};
function timePlot(cv,fn,env,tmax,vsat){
  const dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;const c=cv.getContext('2d');c.scale(dpr,dpr);c.clearRect(0,0,W,H);
  const L=58,Rr=16,T=14,B=30,pw=W-L-Rr,ph=H-T-B,X=t=>L+t/tmax*pw,Y=v=>T+(1-(v+1.15)/2.3)*ph;
  c.font='12px Inter, system-ui';c.fillStyle='#8b93a7';c.strokeStyle='#262b36';c.lineWidth=1;
  [-1,-.5,0,.5,1].forEach(v=>{c.beginPath();c.moveTo(L,Y(v));c.lineTo(L+pw,Y(v));c.stroke();c.textAlign='right';c.fillText((v*vsat).toFixed(1)+' V',L-8,Y(v)+4)});
  c.textAlign='center';for(let i=0;i<=5;i++){const t=tmax*i/5;c.fillText((t*1e3<10?(t*1e3).toFixed(2):(t*1e3).toFixed(1))+' ms',X(t),H-10)}
  c.save();c.beginPath();c.rect(L,T,pw,ph);c.clip();
  c.strokeStyle='#f87171';c.setLineDash([5,5]);c.lineWidth=1.4;[1,-1].forEach(s=>{c.beginPath();c.moveTo(L,Y(s));c.lineTo(L+pw,Y(s));c.stroke()});
  c.strokeStyle='#8b93a7';[1,-1].forEach(s=>{c.beginPath();for(let i=0;i<=200;i++){const t=tmax*i/200,e=Math.min(1,env(t))*s;i?c.lineTo(X(t),Y(e)):c.moveTo(X(t),Y(e))}c.stroke()});c.setLineDash([]);
  c.strokeStyle='#22d3ee';c.lineWidth=2.4;c.lineJoin='round';c.beginPath();for(let i=0;i<=1600;i++){const t=tmax*i/1600,v=Math.max(-1,Math.min(1,fn(t)));i?c.lineTo(X(t),Y(v)):c.moveTo(X(t),Y(v))}c.stroke();c.restore();
  c.strokeStyle='#303645';c.strokeRect(L,T,pw,ph);
}
function tabSimOsc(el){
  const M=()=>MODELS[sim.type];if(sim.A===null)sim.A=M().Adef;
  el.innerHTML=`<div class="card"><div class="eyebrow">Barkhausen simulator</div><h2>When does oscillation start?</h2>
   <div class="chips" style="grid-template-columns:repeat(2,minmax(0,300px))">${Object.keys(MODELS).map(k=>`<button data-k="${k}" class="${k===sim.type?'on':''}"><b>${MODELS[k].name}</b><span>${MODELS[k].tag}</span></button>`).join('')}</div>
   ${sl('R','Resistance $R$',3,6,0.02,sim.R)}${sl('Cc','Capacitance $C$',-10,-6,0.02,sim.C)}${sl('A','Gain $|A|$',M().Amin,M().Amax,0.01,sim.A)}
   <div class="stats" id="st"></div><div id="msg"></div>
   <h3 style="margin-top:22px">Loop gain $|A\\beta|$ and phase</h3><canvas class="plot" id="cm"></canvas><canvas class="plot" id="cp" style="margin-top:12px;height:230px"></canvas>
   <h3 style="margin-top:22px">Time response (saturation limit $\\pm V_{sat}$)</h3><canvas class="plot" id="ct" style="height:260px"></canvas></div>`;
  rm(el);const g=id=>$('#'+id,el);
  el.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{sim.type=b.dataset.k;sim.A=null;tabSimOsc(el)});
  function upd(){
    const m=M(),R=10**g('R').value,Cc=10**g('Cc').value,A=+g('A').value;sim.R=+g('R').value;sim.C=+g('Cc').value;sim.A=A;
    const f0=m.f0(R,Cc),w0=2*Math.PI*f0;
    g('Ro').innerHTML=K(nt(R/1e3,3)+'\\,\\mathrm{k}\\Omega');g('Cco').innerHTML=K(nt(Cc*1e9,3)+'\\,\\mathrm{nF}');g('Ao').innerHTML=K(nt(A,3));
    const Lg=A/m.Ak;
    // roots of the characteristic equation (x = sRC)
    const rt=roots(m.char(A)),dom=rt.reduce((a,b)=>b[0]>a[0]?b:a),sigma=dom[0]/(R*Cc),wd=Math.abs(dom[1])/(R*Cc);
    g('st').innerHTML=stat('Oscillation frequency',K('f_0='+nt(f0,4)+'\\,\\mathrm{Hz}'))+stat('Required gain',K('|A|_{min}='+nt(m.Ak)))+stat('Loop gain at $f_0$',K('|A\\beta|='+nt(Lg,3)))+stat('Growth rate',K('\\sigma='+nt(sigma,3)+'\\ \\mathrm{s^{-1}}'));
    rm(g('st'));
    g('msg').innerHTML=`<div class="note ${Math.abs(Lg-1)<.004?'b':Lg>1?'g':'r'}">${Math.abs(Lg-1)<.004?'<b>Exactly at the limit.</b> $|A\\beta|=1$: the amplitude stays constant, but in a real circuit this balance is hard to maintain.':Lg>1?'<b>Oscillation starts and grows.</b> Since $|A\\beta|>1$ the amplitude grows exponentially and is then limited by saturation (in a real circuit the amplitude settles through automatic gain control or saturation).':'<b>Oscillation dies out.</b> $|A\\beta|<1$: the initial disturbance gradually vanishes.'}</div>`;rm(g('msg'));
    const fx=m.sign===1?(f=>{const u=f/f0;return 20*Math.log10(m.loopMag(A,u))}):(f=>{const y=2*Math.PI*f*R*Cc;return 20*Math.log10(m.loopMag(A,y))});
    const phx=m.sign===1?(f=>m.loopPh(f/f0)):(f=>m.loopPh(2*Math.PI*f*R*Cc));
    const lo=10**Math.floor(Math.log10(f0)-2),hi=10**Math.ceil(Math.log10(f0)+2);
    plot(g('cm'),{xmin:lo,xmax:hi,ymin:-60,ymax:20,ystep:20,ylabel:'|Aβ| (dB)',curves:[{fn:fx,color:'#22d3ee'}],hlines:[{y:0,color:'#f87171',label:'0 dB'}],vlines:[{x:f0,color:'#34d399',label:'f₀'}]});
    plot(g('cp'),{xmin:lo,xmax:hi,ymin:m.phRange[0],ymax:m.phRange[1],ystep:50,ylabel:'phase (°)',curves:[{fn:phx,color:'#f59e0b'}],hlines:[{y:0,color:'#f87171',label:'0°'}],vlines:[{x:f0,color:'#34d399'}]});
    // time response
    const grow=sigma>0,sg=sigma,per=1/f0;let tmax;
    if(grow&&sg>1e-9){tmax=Math.min(60*per,Math.max(12*per,Math.log(1/.04)/sg*1.35))}else tmax=Math.min(40*per,Math.max(12*per,sg<0?3.2/Math.abs(sg):40*per));
    const a0=grow?.04:.9,env=t=>a0*Math.exp(sg*t);
    timePlot(g('ct'),t=>env(t)*Math.cos(wd*t),env,tmax,13);
  }
  el.querySelectorAll('input[type=range]').forEach(i=>i.oninput=upd);upd();
}

/* ---- summary ---- */
let oscT=1.4;
function tabOzetOsc(el){
  el.innerHTML=RAW`
  <div class="card hero">
    <div><div class="eyebrow">Oscillators</div><h1>Feedback <em>with no input.</em></h1>
      <p class="lead">An oscillator is an amplifier with positive feedback and the input signal set to zero. A tiny noise grows on every trip around the loop and saturation limits the amplitude.</p>
      <div class="slider" style="grid-template-columns:70px 1fr 90px;margin-top:20px"><span>$|A\beta|$</span><input type="range" id="tt" min="0.5" max="2" step="0.01"><output id="tto"></output></div>
      <div class="stats" id="hst"></div></div>
    <div class="scene" id="scene"></div>
  </div>
  <div class="grid2">
   <div class="card"><h2>Barkhausen criterion</h2>
    <div class="formula">$|A\beta|=1,\qquad \angle A\beta=0^\circ\ (\text{or }360^\circ)$</div>
    <p>The signal travelling around the loop must find itself unchanged after one trip. For oscillation to start, $|A\beta|$ must initially be slightly <b>greater than 1</b>. As the amplitude grows, saturation reduces the gain until $|A\beta|=1$.</p>
    <div class="note n">Characteristic equation: $1-A\beta(s)=0$. If the poles are in the right half-plane ($\sigma>0$) the oscillation grows, on the imaginary axis ($\sigma=0$) it is sustained, in the left half-plane it dies out.</div></div>
   <div class="card"><h2>Two main families</h2>
    <ul class="clean"><li><b>Linear (sinusoidal) oscillators:</b> RC (Wien, phase-shift), LC (Colpitts, Hartley), crystal.</li>
    <li><b>Relaxation oscillators:</b> RC with a Schmitt trigger. The output is a square wave and the capacitor voltage looks triangular.</li></ul>
    <div class="note b">In sinusoidal oscillators the <b>phase condition</b> sets the frequency and the <b>magnitude condition</b> gives the required gain.</div></div>
  </div>
  <div class="card"><h2>All in one table</h2>
  <table><tr><th>Oscillator</th><th>Frequency</th><th>Start-up condition</th></tr>
   <tr><td><b>Wien bridge</b></td><td>$f_0=\dfrac{1}{2\pi RC}$</td><td>$A\ge3$, i.e. $1+\dfrac{R_3}{R_4}\ge3$</td></tr>
   <tr><td><b>Phase-shift</b> (3 RC)</td><td>$f_0=\dfrac{1}{2\pi\sqrt6\,RC}$</td><td>$|A|\ge29$, i.e. $R_F\ge29R$</td></tr>
   <tr><td><b>Colpitts</b></td><td>$f_0=\dfrac{1}{2\pi\sqrt{L\,C_{eq}}},\ C_{eq}=\dfrac{C_1C_2}{C_1+C_2}$</td><td>$g_mR\ge\dfrac{C_1}{C_2}$ ($C_1$ at the input, $C_2$ at the output)</td></tr>
   <tr><td><b>Hartley</b></td><td>$f_0=\dfrac{1}{2\pi\sqrt{(L_1+L_2)\,C}}$</td><td>$g_mR\ge\dfrac{L_2}{L_1}$ ($L_1$ at the input, $L_2$ at the output)</td></tr>
   <tr><td><b>Crystal</b></td><td>$f_s=\dfrac{1}{2\pi\sqrt{L_sC_s}},\ f_p=f_s\sqrt{1+\dfrac{C_s}{C_p}}$</td><td>$f_s<f<f_p$ acts inductive</td></tr>
   <tr><td><b>Relaxation</b></td><td>$T=2RC\ln\dfrac{1+\beta}{1-\beta}$</td><td>$\beta=\dfrac{R_1}{R_1+R_2}$ threshold ratio</td></tr></table>
   <p class="score" style="margin-top:10px">In LC oscillators $R$ is the parallel combination of the tank loss and the transistor output resistance. In the Hartley the mutual inductance between $L_1$ and $L_2$ is neglected.</p></div>`;
  rm(el);
  const scene=LoopScene($('#scene',el)),tt=$('#tt',el);tt.value=oscT;
  function upd(){const T=+tt.value;oscT=T;scene.setOsc(true,T);$('#tto',el).innerHTML=K('='+nt(T,3));
    $('#hst',el).innerHTML=stat('State',T>1.005?'Amplitude grows':T<.995?'Oscillation dies out':'At the limit')+stat('Per trip',K('\\times'+nt(T,3)))+stat('Result',T>1.005?'Goes to saturation':T<.995?'Goes to zero':'Stays constant');}
  tt.oninput=upd;upd();
}

/* ---- visual problems ---- */
const MHz=RAW`\,\mathrm{MHz}`,Hz=RAW`\,\mathrm{Hz}`;
const OGEN=[
 {id:'o1',title:'Wien bridge',sub:'Frequency, required gain and R3',make(){
   const R=pick([1,2,4.7,10,22]),Cn=pick([1,2.2,4.7,10,22,47]),R4=pick([1,2,5,10]);
   const f=1/(2*Math.PI*R*1e3*Cn*1e-9);
   if(Math.random()<.5){
    return{fig:CIRC.wien(),text:RAW`In the Wien bridge oscillator shown, the two $R=${R}${kO}$ and the two $C=${Cn}\,\mathrm{nF}$ are equal and $R_4=${R4}${kO}$. Find the oscillation frequency and the smallest $R_3$ that lets oscillation start.`,
     ans:[{l:'f_0',u:RAW`\mathrm{Hz}`,v:f},{l:RAW`|\beta(f_0)|`,u:'',v:1/3},{l:RAW`A_{min}`,u:'',v:3},{l:'R_{3,min}',u:RAW`\mathrm{k\Omega}`,v:2*R4}],
     steps:[RAW`At $f_0$ the bridge gives an attenuation of $1/3$ and a phase of $0^\circ$. $f_0=\dfrac1{2\pi RC}=\dfrac{1}{2\pi\cdot${R}\mathrm{k}\Omega\cdot${Cn}\mathrm{nF}}=\mathbf{${nt(f)}\,\mathrm{Hz}}$.`,RAW`$|\beta(f_0)|=\dfrac13$, so $A\ge3$.`,RAW`The amplifier is non-inverting: $A=1+\dfrac{R_3}{R_4}\ge3\Rightarrow R_3\ge2R_4=\mathbf{${nt(2*R4)}}${kO}$.`]}}
   const fT=pick([500,1000,2000,5000,10000]),Cs=pick([1,2.2,4.7,10,22]),Rn=1/(2*Math.PI*fT*Cs*1e-9)/1e3;
   return{fig:CIRC.wien(),text:RAW`A Wien bridge oscillator must run at $f_0=${fT}\,\mathrm{Hz}$. The two capacitors are $C=${Cs}\,\mathrm{nF}$, the two resistors are equal and $R_4=${R4}${kO}$. Find $R$ and $R_3$.`,
     ans:[{l:'R',u:RAW`\mathrm{k\Omega}`,v:Rn},{l:'R_{3,min}',u:RAW`\mathrm{k\Omega}`,v:2*R4}],
     steps:[RAW`$f_0=\dfrac1{2\pi RC}\Rightarrow R=\dfrac{1}{2\pi f_0C}=\dfrac{1}{2\pi\cdot${fT}\cdot${Cs}\mathrm{nF}}=\mathbf{${nt(Rn)}}${kO}$.`,RAW`The required gain is $3$: $1+\dfrac{R_3}{R_4}=3\Rightarrow R_3=2R_4=\mathbf{${nt(2*R4)}}${kO}$.`]}}},
 {id:'o2',title:'Phase-shift',sub:'Three RC sections, inverting amplifier',make(){
   const R=pick([1,2,4.7,10,22]),Cn=pick([1,2.2,4.7,10,22]),f=1/(2*Math.PI*Math.sqrt(6)*R*1e3*Cn*1e-9);
   return{fig:CIRC.phaseShift(),text:RAW`In an oscillator that uses a three-section RC phase-shift network and an inverting amplifier, $R=${R}${kO}$ and $C=${Cn}\,\mathrm{nF}$. Find the oscillation frequency and the smallest value $R_F$ can have.`,
    ans:[{l:'f_0',u:RAW`\mathrm{Hz}`,v:f},{l:RAW`|\beta(f_0)|`,u:'',v:1/29},{l:RAW`|A|_{min}`,u:'',v:29},{l:'R_{F,min}',u:RAW`\mathrm{k\Omega}`,v:29*R}],
    steps:[RAW`The network shifts the phase by $180^\circ$ at $f_0$ and the inverting amplifier provides the other $180^\circ$. $f_0=\dfrac{1}{2\pi\sqrt6\,RC}=\mathbf{${nt(f)}\,\mathrm{Hz}}$.`,RAW`At this frequency the attenuation of the network is $|\beta|=\dfrac1{29}$.`,RAW`The required gain is $|A|\ge29$. Since the input resistance of the amplifier is the last $R$, $\dfrac{R_F}{R}\ge29\Rightarrow R_F\ge\mathbf{${nt(29*R)}}${kO}$.`]}}},
 {id:'o3',title:'Colpitts (MOS)',sub:'Equivalent C, frequency and start-up condition',make(){
   const L=pick([2,5,10,22,47]),C1=pick([100,220,330,470]),C2=pick([22,47,68,100]),Rk=pick([2,5,10]),gm=pick([2,5,8,12]);
   const Ce=C1*C2/(C1+C2),f=1/(2*Math.PI*Math.sqrt(L*1e-6*Ce*1e-12))/1e6,need=C1/C2,have=gm*Rk;
   return{fig:CIRC.lcOsc('colpitts'),text:RAW`In the MOS Colpitts oscillator shown, $L=${L}\,\mu\mathrm{H}$, $C_1=${C1}\,\mathrm{pF}$ (gate to ground) and $C_2=${C2}\,\mathrm{pF}$ (drain to ground). The total resistance loading the tank is $R=${Rk}${kO}$ and $g_m=${gm}\,\mathrm{mS}$. (Neglect the biasing elements.)`,
    ans:[{l:'C_{eq}',u:RAW`\mathrm{pF}`,v:Ce},{l:'f_0',u:RAW`\mathrm{MHz}`,v:f},{l:RAW`(g_mR)_{min}`,u:'',v:need},{l:RAW`g_mR\ (\text{available})`,u:'',v:have},{l:RAW`g_{m,min}`,u:RAW`\mathrm{mS}`,v:need/Rk}],
    steps:[RAW`The tank consists of $L$ and the series combination of $C_1$ and $C_2$: $C_{eq}=\dfrac{C_1C_2}{C_1+C_2}=\dfrac{${C1}\cdot${C2}}{${C1+C2}}=\mathbf{${nt(Ce)}\,\mathrm{pF}}$.`,RAW`$f_0=\dfrac{1}{2\pi\sqrt{LC_{eq}}}=\mathbf{${nt(f)}\,\mathrm{MHz}}$.`,
     RAW`Feedback ratio $\left|\dfrac{v_g}{v_d}\right|=\dfrac{C_2}{C_1}$ (the same current flows through both). The loop gain $g_mR\,\dfrac{C_2}{C_1}\ge1\Rightarrow (g_mR)_{min}=\dfrac{C_1}{C_2}=\mathbf{${nt(need)}}$.`,
     RAW`Available $g_mR=${gm}\times${Rk}=\mathbf{${nt(have)}}$ ${have>=need?'<b>≥</b> the required value: oscillation starts.':'<b>&lt;</b> the required value: oscillation does not start.'} $g_{m,min}=\dfrac{${nt(need)}}{${Rk}\mathrm{k}\Omega}=\mathbf{${nt(need/Rk)}\,\mathrm{mS}}$.`]}}},
 {id:'o4',title:'Hartley (MOS)',sub:'Total L, frequency and start-up condition',make(){
   const L1=pick([2,5,10,22]),L2=pick([1,2,5,10]),Cp=pick([47,100,220,470]),Rk=pick([2,5,10]),gm=pick([2,5,8,12]);
   const Le=L1+L2,f=1/(2*Math.PI*Math.sqrt(Le*1e-6*Cp*1e-12))/1e6,need=L2/L1;
   return{fig:CIRC.lcOsc('hartley'),text:RAW`In the MOS Hartley oscillator shown, $L_1=${L1}\,\mu\mathrm{H}$ (gate side), $L_2=${L2}\,\mu\mathrm{H}$ (drain side) and $C=${Cp}\,\mathrm{pF}$. The load resistance is $R=${Rk}${kO}$ and $g_m=${gm}\,\mathrm{mS}$. Neglect the mutual inductance.`,
    ans:[{l:'L_{eq}',u:RAW`\mu\mathrm{H}`,v:Le},{l:'f_0',u:RAW`\mathrm{MHz}`,v:f},{l:RAW`(g_mR)_{min}`,u:'',v:need},{l:RAW`g_{m,min}`,u:RAW`\mathrm{mS}`,v:need/Rk}],
    steps:[RAW`Two inductors in series: $L_{eq}=L_1+L_2=\mathbf{${nt(Le)}\,\mu\mathrm{H}}$.`,RAW`$f_0=\dfrac1{2\pi\sqrt{L_{eq}C}}=\mathbf{${nt(f)}\,\mathrm{MHz}}$.`,RAW`Feedback ratio $\left|\dfrac{v_g}{v_d}\right|=\dfrac{L_1}{L_2}$, loop gain $g_mR\dfrac{L_1}{L_2}\ge1\Rightarrow(g_mR)_{min}=\dfrac{L_2}{L_1}=\mathbf{${nt(need)}}$.`,
     RAW`$g_{m,min}=\dfrac{${nt(need)}}{${Rk}\mathrm{k}\Omega}=\mathbf{${nt(need/Rk)}\,\mathrm{mS}}$. Available $g_mR=${nt(gm*Rk)}$ ${gm*Rk>=need?'(sufficient).':'(insufficient).'}`]}}},
 {id:'o5',title:'Crystal oscillator',sub:'Series and parallel resonance',make(){
   const Ls=pick([0.05,0.1,0.2]),Cs=pick([10,20,30]),Cp=pick([3,5,8]);
   const fs=1/(2*Math.PI*Math.sqrt(Ls*Cs*1e-15))/1e6,Cse=Cs*1e-15*Cp*1e-12/(Cs*1e-15+Cp*1e-12),fp=1/(2*Math.PI*Math.sqrt(Ls*Cse))/1e6;
   return{text:RAW`Equivalent circuit of a crystal: a series arm of $L_s$ and $C_s$ with $C_p$ in parallel. $L_s=${Ls}\,\mathrm{H}$, $C_s=${Cs}\,\mathrm{fF}$, $C_p=${Cp}\,\mathrm{pF}$.`,
    ans:[{l:'f_s',u:RAW`\mathrm{MHz}`,v:fs},{l:'f_p',u:RAW`\mathrm{MHz}`,v:fp},{l:'f_p-f_s',u:RAW`\mathrm{kHz}`,v:(fp-fs)*1e3}],
    steps:[RAW`Series resonance: $f_s=\dfrac{1}{2\pi\sqrt{L_sC_s}}=\mathbf{${nt(fs)}\,\mathrm{MHz}}$.`,RAW`Parallel resonance: $C_{eq}=\dfrac{C_sC_p}{C_s+C_p}$, $f_p=\dfrac{1}{2\pi\sqrt{L_sC_{eq}}}=f_s\sqrt{1+\dfrac{C_s}{C_p}}=\mathbf{${nt(fp,6)}\,\mathrm{MHz}}$.`,RAW`The difference is $f_p-f_s=\mathbf{${nt((fp-fs)*1e3)}\,\mathrm{kHz}}$. The crystal behaves inductively only in this narrow band, which is why the frequency is so stable.`]}}},
 {id:'o6',title:'Relaxation oscillator',sub:'Schmitt trigger and RC',make(){
   const R=pick([10,22,47,100]),Cn=pick([10,22,47,100]),R1=pick([10,10,20]),R2=pick([10,20,30,47]),Vs=pick([5,10,12,15]);
   const b=R1/(R1+R2),T=2*R*1e3*Cn*1e-9*Math.log((1+b)/(1-b));
   return{fig:CIRC.relax(),text:RAW`In the op-amp relaxation oscillator shown, $R=${R}${kO}$, $C=${Cn}\,\mathrm{nF}$, $R_1=${R1}${kO}$, $R_2=${R2}${kO}$ and the output saturation voltage is $\pm${Vs}\,\mathrm{V}$.`,
    ans:[{l:RAW`\beta=\dfrac{R_1}{R_1+R_2}`,u:'',v:b},{l:RAW`V_{T}=\beta V_{sat}`,u:RAW`\mathrm{V}`,v:b*Vs},{l:'T',u:RAW`\mathrm{ms}`,v:T*1e3},{l:'f',u:RAW`\mathrm{Hz}`,v:1/T}],
    steps:[RAW`The positive-feedback divider sets the thresholds: $\beta=\dfrac{R_1}{R_1+R_2}=\dfrac{${R1}}{${R1+R2}}=\mathbf{${nt(b)}}$ and $V_T=\pm\beta V_{sat}=\mathbf{\pm${nt(b*Vs)}\,V}$.`,
     RAW`The capacitor charges between $-\beta V_{sat}$ and $+\beta V_{sat}$ along an exponential aimed at $V_{sat}$. The half period is $t=RC\ln\dfrac{1+\beta}{1-\beta}$, so $T=2RC\ln\dfrac{1+\beta}{1-\beta}=\mathbf{${nt(T*1e3)}\,\mathrm{ms}}$.`,RAW`$f=1/T=\mathbf{${nt(1/T)}\,\mathrm{Hz}}$.`]}}}
];
/* ---- LC oscillators: exact start-up from the characteristic equation in x = s/w0 ---- */
const lcs={t:'tuned',L:1,C:2,k:.2,R:5,gm:4};
const LCT={
 tuned:{n:'Tuned',d:'transformer feedback',fig:()=>FIG.tuned(),kl:'$M/L$',cond:'g_mR\\ge\\dfrac LM',need:k=>1/k,why:'One coil with $C$ at the drain, a second coil feeds the gate. The winding sense gives the missing $180^\\circ$.'},
 colpitts:{n:'Colpitts',d:'two capacitors',fig:()=>CIRC.lcOsc('colpitts'),kl:'$C_2/C_1$',cond:'g_mR\\ge\\dfrac{C_1}{C_2}',need:k=>1/k,why:'The capacitive divider does the job of the second coil. $C$ is the series value of $C_1$ and $C_2$.'},
 hartley:{n:'Hartley',d:'two coils',fig:()=>CIRC.lcOsc('hartley'),kl:'$L_1/L_2$',cond:'g_mR\\ge\\dfrac{L_2}{L_1}',need:k=>1/k,why:'The inductive divider does the job. $L$ is the sum $L_1+L_2$.'},
 cross:{n:'Cross-coupled',d:'two transistors',fig:()=>FIG.cross(),kl:'',cond:'g_mR_P\\ge2',need:()=>2,why:'Each transistor drives the other one. The pair looks like $-2/g_m$ across the tank.'}};
/* z = w0 L, g = gm, G = 1/R; returns [a,b,c,d] of a x^3 + b x^2 + c x + d */
const lcChar=window.lcChar=(t,k,z,g,G)=>{
  if(t==='tuned'||t==='cross')return[0,1,z*(G-(t==='tuned'?g*k:g/2)),1];
  if(t==='colpitts'){const c1=(1+k)/k,c2=1+k;return[c1*c2/z,c1*z*G/z,(c1+c2)/z,g+G]}
  const l1=k/(1+k),l2=1/(1+k);return[l1*(G+g),l1/l2/z+1/z,G,1/(l2*z)]};
function lcRoots(q){if(!q[0]){const D=q[2]*q[2]-4*q[1]*q[3];return D<0?{s:-q[2]/2/q[1],w:Math.sqrt(-D)/2/q[1]}:{s:(-q[2]+Math.sqrt(D))/2/q[1],w:0}}
  const r=roots(q).filter(r=>Math.abs(r[1])>1e-6);return r.length?{s:r[0][0],w:Math.abs(r[0][1])}:{s:Math.max(...roots(q).map(r=>r[0])),w:0}}
function tabLC(el){
  const T=LCT[lcs.t];
  el.innerHTML=`<div class="card"><div class="eyebrow">LC oscillators</div><h2>Tuned, Colpitts, Hartley and cross-coupled</h2>
   <div class="chips" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${Object.entries(LCT).map(([k,v])=>`<button data-k="${k}" class="${k===lcs.t?'on':''}"><b>${v.n}</b><span>${v.d}</span></button>`).join('')}</div>
   <div class="grid2"><div>${T.fig()}<p>${T.why}</p><div class="formula">$f_0=\\dfrac1{2\\pi\\sqrt{LC}},\\qquad ${T.cond}$</div></div>
   <div>${sl('lL','Tank $L$',-1,2,.02,lcs.L)}${sl('lC','Tank $C$',1,3,.02,lcs.C)}${T.kl?sl('lk',T.kl,.05,1,.01,lcs.k):''}${sl('lR',lcs.t==='cross'?'Loss $R_P$':'Loss $R$',.5,20,.1,lcs.R)}${sl('lg','$g_m$',.1,20,.1,lcs.gm)}
   <div class="stats" id="st"></div><div id="msg"></div></div></div>
   <h3 style="margin-top:22px">Start-up (saturation limit $\\pm V_{sat}$)</h3><canvas class="plot" id="ct" style="height:260px"></canvas></div>`;
  rm(el);const g=id=>$('#'+id,el);
  el.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{lcs.t=b.dataset.k;tabLC(el)});
  function upd(){
    lcs.L=+g('lL').value;lcs.C=+g('lC').value;lcs.R=+g('lR').value;lcs.gm=+g('lg').value;if(T.kl)lcs.k=+g('lk').value;
    const L=10**lcs.L*1e-6,C=10**lcs.C*1e-12,w0=1/Math.sqrt(L*C),f0=w0/2/Math.PI,R=lcs.R*1e3,gm=lcs.gm*1e-3,lg=gm*R/T.need(lcs.k),r=lcRoots(lcChar(lcs.t,lcs.k,w0*L,gm,1/R));
    g('lLo').innerHTML=K(nt(L*1e6,3)+'\\,\\mu\\mathrm H');g('lCo').innerHTML=K(nt(C*1e12,3)+'\\,\\mathrm{pF}');g('lRo').innerHTML=K(nt(lcs.R,3)+'\\,\\mathrm{k}\\Omega');g('lgo').innerHTML=K(nt(lcs.gm,3)+'\\,\\mathrm{mS}');if(T.kl)g('lko').innerHTML=K(nt(lcs.k,2));
    g('st').innerHTML=stat('Frequency',K('f_0='+nt(f0/1e6,4)+'\\,\\mathrm{MHz}'))+stat('Smallest $g_m$',K(nt(T.need(lcs.k)/R*1e3,3)+'\\,\\mathrm{mS}'))+stat('Loop gain at $f_0$',K(nt(lg,3)))+stat('Tank $Q$',K(nt(R/(w0*L),3)));rm(g('st'));
    const at=Math.abs(lg-1)<.004;
    g('msg').innerHTML=`<div class="note ${at?'b':lg>1?'g':'r'}">${at?'<b>Exactly at the limit.</b> The amplitude stays constant.':lg>1?(r.w?'<b>It starts.</b> The amplitude grows until the transistor saturates.':'<b>Far too much gain.</b> It grows without ringing first: the result is no longer a clean sine.'):'<b>It dies out.</b> The transistor returns less than the tank loses.'}</div>`;
    const n=r.s>1e-9?Math.min(60,Math.max(12,Math.log(25)/r.s/2/Math.PI*1.35)):r.s<-1e-9?Math.min(40,Math.max(12,3.2/-r.s/2/Math.PI)):40,a0=r.s>0?.04:.9,env=t=>a0*Math.exp(r.s*w0*t);
    timePlot(g('ct'),t=>env(t)*Math.cos(r.w*w0*t),env,n/f0,13);
  }
  el.querySelectorAll('input[type=range]').forEach(i=>i.oninput=upd);upd();
}

let oq={g:0,cur:null};
const tabSoruOsc=makeQTab(OGEN,oq);

/* ---- Falstad ---- */
const OFAL=[
 {name:'Wien bridge oscillator',desc:'$R=10\\,\\mathrm{k}\\Omega$, $C=10\\,\\mathrm{nF}$, $f_0\\approx1.59\\,\\mathrm{kHz}$. Gain 3.05: the oscillation grows slowly. Double-click the gain resistor ($20.5\\,\\mathrm{k}\\Omega$) and set it to 20 kΩ and the oscillation dies out.',
  cct:['$ 1 0.000005 10.2 50 5 50','a 240 160 320 160 1 15 -15 1000000 0 0 100000','w 176 176 208 176 0','w 208 176 240 176 0','r 208 176 208 208 0 10000','g 208 208 208 224 0','w 176 176 176 256 0','r 176 256 352 256 0 20500','w 352 256 352 160 0','w 320 160 352 160 0','w 352 160 384 160 0','r 384 160 384 224 0 10000','g 384 224 384 240 0',
   'w 352 160 352 64 0','r 352 64 272 64 0 10000','c 272 64 192 64 0 1e-8 0.5 0.001','w 192 64 192 112 0','w 192 112 192 144 0','w 192 144 240 144 0','w 192 112 144 112 0','w 144 112 112 112 0','r 144 112 144 176 0 10000','c 112 112 112 176 0 1e-8 0 0.001','w 112 176 144 176 0','g 144 176 144 192 0','o 0 64 0 4099 10 0.1 0',''].join('\n')},
 {name:'Op-amp relaxation oscillator',desc:'$R=10\\,\\mathrm{k}\\Omega$, $C=100\\,\\mathrm{nF}$, $\\beta=0.5$: $T=2RC\\ln3\\approx2.2\\,\\mathrm{ms}$. Output (square) on top, capacitor voltage below.',
  cct:['$ 1 0.000005 10.2 50 5 50','a 240 160 320 160 0 15 -15 1000000 0 0 100000','w 320 160 352 160 0','w 352 160 352 96 0','r 352 96 224 96 0 10000','w 224 96 208 96 0','w 208 96 208 144 0','w 208 144 240 144 0','c 208 144 208 208 0 1e-7 0.1 0.001','g 208 208 208 224 0','r 352 160 352 224 0 10000','w 352 224 288 224 0','w 288 224 224 224 0','w 224 224 224 176 0','w 224 176 240 176 0','r 288 224 288 272 0 10000','g 288 272 288 288 0','o 0 64 0 4099 10 0.1 0','o 7 64 0 4099 5 0.1 0',''].join('\n')}
];
const tabFalOsc=makeFalTab(OFAL,{i:0});

(window.POOLS=window.POOLS||[]).push({name:'Oscillators',gens:OGEN});
const m=MODULES.find(x=>x.id==='os');m.ready=true;
m.tabs=[['ozet','Summary',tabOzetOsc],['sim','Barkhausen simulator',tabSimOsc],['lc','LC oscillators',tabLC],['soru','Visual problems',tabSoruOsc],['fal','Falstad',tabFalOsc]];
})();
