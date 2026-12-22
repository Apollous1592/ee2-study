/* ============ extra problem types: fills the gaps in each syllabus topic ============ */
(function(){
const RAW=String.raw;
const add=(name,gens)=>{const p=window.POOLS.find(x=>x.name===name);p.gens.push(...gens)};
const q=(text,ans,steps)=>({fig:null,text,ans,steps});
const A=(l,v,u='')=>({l,v,u});
const V=RAW`\mathrm V`,W=RAW`\mathrm W`,PC=RAW`\%`,mA=RAW`\mathrm{mA}`,mS=RAW`\mathrm{mS}`,kO=RAW`\mathrm{k\Omega}`,Om=RAW`\Omega`;

add('Power Amplifiers',[
 {id:'p6',title:'Class C',sub:'Conduction angle, efficiency, peak current',make(){
   const vcc=pick([12,24,28]),rl=pick([25,50]),deg=pick([90,120,150]),t=deg*Math.PI/360;
   const eta=(2*t-Math.sin(2*t))/(4*(Math.sin(t)-t*Math.cos(t))),pl=vcc*vcc/(2*rl),ps=pl/eta,idc=ps/vcc*1e3;
   const imax=idc*Math.PI*(1-Math.cos(t))/(Math.sin(t)-t*Math.cos(t));
   return q(RAW`A class C stage with a tuned load has $V_{CC}=${vcc}\,\mathrm V$, an effective load $R_L=${rl}\,\Omega$ and a total conduction angle $2\theta=${deg}{}^\circ$. The tank voltage swings with peak $V_{CC}$. Find the output power, the efficiency, the supply current and the peak collector current.`,
     [A('P_L',pl,W),A(RAW`\eta`,eta*100,PC),A('P_S',ps,W),A('I_{dc}',idc,mA),A('i_{C,max}',imax,mA)],
     [RAW`Full tank swing: $P_L=\dfrac{V_{CC}^2}{2R_L}=\mathbf{${nt(pl)}\,W}$.`,RAW`With $\theta=${nt(deg/2)}{}^\circ=${nt(t)}\,\mathrm{rad}$: $\eta=\dfrac{2\theta-\sin2\theta}{4(\sin\theta-\theta\cos\theta)}=\mathbf{${nt(eta*100)}\,\%}$.`,RAW`$P_S=P_L/\eta=\mathbf{${nt(ps)}\,W}$ and $I_{dc}=P_S/V_{CC}=\mathbf{${nt(idc)}\,mA}$.`,RAW`For a clipped cosine pulse $I_{dc}=i_{max}\dfrac{\sin\theta-\theta\cos\theta}{\pi(1-\cos\theta)}$, so $i_{C,max}=\mathbf{${nt(imax)}\,mA}$.`])}},
 {id:'p7',title:'Class D',sub:'Losses, efficiency, output filter',make(){
   const vcc=pick([12,24,36]),rl=pick([4,8]),ron=pick([0.1,0.2,0.4]),m=pick([0.6,0.8,0.9]),fsw=pick([250,400,500]),c=pick([0.5,1,2]),f0=pick([20,30,40]);
   const vp=m*vcc*rl/(rl+ron),pl=vp*vp/(2*rl),pc=pl*ron/rl,pw=c*1e-9*(2*vcc)**2*fsw*1e3,eta=pl/(pl+pc+pw);
   const L=Math.SQRT2*rl/(2*Math.PI*f0*1e3),C=1/(Math.SQRT2*2*Math.PI*f0*1e3*rl);
   return q(RAW`A half-bridge class D amplifier runs from $\pm${vcc}\,\mathrm V$ with modulation index $m=${m}$, switch resistance $R_{on}=${ron}\,\Omega$, load $R_L=${rl}\,\Omega$, switching frequency $${fsw}\,\mathrm{kHz}$ and switching-node capacitance $${c}\,\mathrm{nF}$. The output filter is a second-order Butterworth LC with $f_0=${f0}\,\mathrm{kHz}$. Use $P_{sw}=C(2V_{CC})^2f_{sw}$.`,
     [A('V_p',vp,V),A('P_L',pl,W),A('P_{cond}',pc,W),A('P_{sw}',pw,W),A(RAW`\eta`,eta*100,PC),A('L',L*1e6,RAW`\mathrm{\mu H}`),A('C',C*1e9,RAW`\mathrm{nF}`)],
     [RAW`$R_{on}$ and $R_L$ divide: $V_p=mV_{CC}\dfrac{R_L}{R_L+R_{on}}=\mathbf{${nt(vp)}\,V}$.`,RAW`$P_L=V_p^2/(2R_L)=\mathbf{${nt(pl)}\,W}$ and $P_{cond}=P_LR_{on}/R_L=\mathbf{${nt(pc)}\,W}$.`,RAW`$P_{sw}=C(2V_{CC})^2f_{sw}=\mathbf{${nt(pw)}\,W}$, so $\eta=\dfrac{P_L}{P_L+P_{cond}+P_{sw}}=\mathbf{${nt(eta*100)}\,\%}$.`,RAW`Butterworth: $L=\dfrac{\sqrt2R_L}{2\pi f_0}=\mathbf{${nt(L*1e6)}\,\mu H}$, $C=\dfrac{1}{\sqrt2\,2\pi f_0R_L}=\mathbf{${nt(C*1e9)}\,nF}$.`])}},
 {id:'p8',title:'Distortion and protection',sub:'THD from harmonics, short-circuit limit',make(){
   const v1=pick([5,8,10]),v2=pick([0.05,0.1,0.2]),v3=pick([0.1,0.2,0.3]),re=pick([0.5,1,2]),vbe=0.7,fb=pick([19,49,99]);
   const thd=Math.hypot(v2,v3)/v1*100,thdf=thd/(1+fb),imax=vbe/re;
   return q(RAW`An output stage gives a fundamental of $${v1}\,\mathrm V$, a second harmonic of $${v2}\,\mathrm V$ and a third harmonic of $${v3}\,\mathrm V$. Negative feedback with loop gain $T=${fb}$ is then applied. A short-circuit protection transistor senses the emitter resistor $R_E=${re}\,\Omega$ and turns on at $V_{BE}=0.7\,\mathrm V$.`,
     [A(RAW`\mathrm{THD}`,thd,PC),A(RAW`\mathrm{THD}_f`,thdf,PC),A('I_{O,max}',imax,RAW`\mathrm A`)],
     [RAW`$\mathrm{THD}=\sqrt{V_2^2+V_3^2}/V_1=\mathbf{${nt(thd)}\,\%}$.`,RAW`Feedback reduces distortion by $1+T$ (same fundamental at the output): $\mathbf{${nt(thdf)}\,\%}$.`,RAW`The limiter takes over when $I_OR_E=V_{BE}$: $I_{O,max}=0.7/R_E=\mathbf{${nt(imax)}\,A}$.`])}}
]);

add('Frequency Response',[
 {id:'f6',title:'BJT common emitter, high frequency',sub:'fT, Miller, input pole',make(){
   const ic=pick([0.5,1,2]),beta=100,cmu=pick([0.5,1,2]),ft=pick([1,2,5]),rs=pick([0.5,1,2]),rc=pick([2,4,5]);
   const gm=ic/26,rpi=beta/gm/1000,cpi=gm/(2*Math.PI*ft*1e9)*1e12-cmu,cin=cpi+(1+gm*rc*1000)*cmu,rth=rs*rpi/(rs+rpi),fp=1/(2*Math.PI*rth*1e3*cin*1e-12)/1e6,am=-gm*rc*1000*rpi/(rpi+rs);
   return q(RAW`A common-emitter stage has $I_C=${ic}\,\mathrm{mA}$, $\beta=100$, $V_T=26\,\mathrm{mV}$, $C_\mu=${cmu}\,\mathrm{pF}$, $f_T=${ft}\,\mathrm{GHz}$, source resistance $R_S=${rs}\,\mathrm{k\Omega}$ and $R_C=${rc}\,\mathrm{k\Omega}$ ($r_o=\infty$, $r_b=0$). Find $C_\pi$, the midband gain and the input pole using the Miller approximation.`,
     [A('g_m',gm*1000,mS),A(RAW`r_\pi`,rpi,kO),A(RAW`C_\pi`,cpi,RAW`\mathrm{pF}`),A('A_M',am),A('C_{in}',cin,RAW`\mathrm{pF}`),A('f_{p,in}',fp,RAW`\mathrm{MHz}`)],
     [RAW`$g_m=I_C/V_T=\mathbf{${nt(gm*1000)}\,mS}$, $r_\pi=\beta/g_m=\mathbf{${nt(rpi)}\,k\Omega}$.`,RAW`$f_T=\dfrac{g_m}{2\pi(C_\pi+C_\mu)}$ gives $C_\pi=\mathbf{${nt(cpi)}\,pF}$.`,RAW`$A_M=-g_mR_C\dfrac{r_\pi}{r_\pi+R_S}=\mathbf{${nt(am)}}$.`,RAW`$C_{in}=C_\pi+(1+g_mR_C)C_\mu=\mathbf{${nt(cin)}\,pF}$ and $f_p=\dfrac1{2\pi(R_S\parallel r_\pi)C_{in}}=\mathbf{${nt(fp)}\,MHz}$.`])}},
 {id:'f7',title:'Open-circuit time constants',sub:'CS stage with CGS, CGD, CL',make(){
   const gm=pick([1,2,4]),rs=pick([5,10,20]),rd=pick([5,10]),cgs=pick([20,50,100]),cgd=pick([5,10]),cl=pick([50,100,200]);
   const t1=rs*cgs,rgd=rs+rd+gm*rs*rd,t2=rgd*cgd,t3=rd*cl,tot=t1+t2+t3,fh=1/(2*Math.PI*tot*1e-12)/1e6;
   return q(RAW`A common-source stage has $g_m=${gm}\,\mathrm{mS}$, $R_S=${rs}\,\mathrm{k\Omega}$, $R_D=${rd}\,\mathrm{k\Omega}$, $C_{GS}=${cgs}\,\mathrm{fF}$, $C_{GD}=${cgd}\,\mathrm{fF}$ and $C_L=${cl}\,\mathrm{fF}$ ($r_o=\infty$). Estimate $f_H$ with the open-circuit time constant method.`,
     [A(RAW`\tau_{gs}`,t1,RAW`\mathrm{ps}`),A('R_{gd}',rgd,kO),A(RAW`\tau_{gd}`,t2,RAW`\mathrm{ps}`),A(RAW`\tau_L`,t3,RAW`\mathrm{ps}`),A('f_H',fh,RAW`\mathrm{MHz}`)],
     [RAW`$C_{GS}$ sees $R_S$: $\tau_{gs}=\mathbf{${nt(t1)}\,ps}$.`,RAW`$C_{GD}$ sees $R_{gd}=R_S+R_D+g_mR_SR_D=\mathbf{${nt(rgd)}\,k\Omega}$, so $\tau_{gd}=\mathbf{${nt(t2)}\,ps}$.`,RAW`$C_L$ sees $R_D$: $\tau_L=\mathbf{${nt(t3)}\,ps}$.`,RAW`$f_H\approx\dfrac1{2\pi\sum\tau}=\mathbf{${nt(fh)}\,MHz}$.`])}}
]);

add('Differential Amplifier',[
 {id:'d7',title:'Degeneration and input CM range',sub:'Ad with RS, CM limits',make(){
   const vdd=pick([1.8,2.5,3.3]),iss=pick([0.2,0.5,1]),vov=pick([0.15,0.2,0.25]),vth=0.5,rd=pick([1,2]),rs=pick([100,200,500]);
   const id=iss/2,gm=2*id/vov,ad=gm*rd/(1+gm*rs/1000),vmin=vov+vth+vov+id*rs/1000,vmax=vdd-id*rd+vth;
   return q(RAW`A MOS differential pair with source degeneration $R_S=${rs}\,\Omega$ per side has tail current $I_{SS}=${iss}\,\mathrm{mA}$ (the source needs $${vov}\,\mathrm V$ to stay saturated), $V_{ov}=${vov}\,\mathrm V$, $V_{TH}=0.5\,\mathrm V$, $R_D=${rd}\,\mathrm{k\Omega}$ and $V_{DD}=${vdd}\,\mathrm V$. Take $\lambda=0$.`,
     [A('g_m',gm,mS),A('|A_d|',ad),A('V_{CM,min}',vmin,V),A('V_{CM,max}',vmax,V)],
     [RAW`$g_m=2I_D/V_{ov}=I_{SS}/V_{ov}=\mathbf{${nt(gm)}\,mS}$.`,RAW`Degenerated half circuit: $|A_d|=\dfrac{g_mR_D}{1+g_mR_S}=\mathbf{${nt(ad)}}$.`,RAW`Lower limit: tail source + $R_S$ drop + $V_{GS}$: $${vov}+I_DR_S+(V_{TH}+V_{ov})=\mathbf{${nt(vmin)}\,V}$.`,RAW`Upper limit: the drain may fall $V_{TH}$ below the gate: $V_{CM,max}=V_{DD}-I_DR_D+V_{TH}=\mathbf{${nt(vmax)}\,V}$.`])}}
]);

add('Oscillators',[
 {id:'o7',title:'Ring oscillator',sub:'Minimum gain and frequency',make(){
   const n=3,r=pick([1,2,5]),c=pick([50,100,200]),wp=1/(r*1e3*c*1e-15),f=Math.sqrt(3)*wp/(2*Math.PI)/1e9;
   return q(RAW`A three-stage ring oscillator uses identical CS stages with $R_D=${r}\,\mathrm{k\Omega}$ and load capacitance $C_L=${c}\,\mathrm{fF}$. Find the minimum low-frequency gain per stage, the oscillation frequency and the minimum $g_m$.`,
     [A('|A_0|_{min}',2),A('f_{osc}',f,RAW`\mathrm{GHz}`),A('g_{m,min}',2/r,mS)],
     [RAW`Each stage must give $60{}^\circ$ of frequency phase shift, so $\omega_{osc}=\sqrt3\,\omega_p$ with $\omega_p=1/(R_DC_L)$.`,RAW`Magnitude condition $\left(\dfrac{A_0}{\sqrt{1+3}}\right)^${n}=1$ gives $A_0=\mathbf{2}$.`,RAW`$f_{osc}=\dfrac{\sqrt3}{2\pi R_DC_L}=\mathbf{${nt(f)}\,GHz}$.`,RAW`$g_mR_D\ge2$, so $g_m\ge\mathbf{${nt(2/r)}\,mS}$.`])}},
 {id:'o8',title:'Cross-coupled LC oscillator',sub:'Negative resistance, start-up gm',make(){
   const l=pick([2,5,10]),c=pick([0.5,1,2]),Q=pick([8,10,15]),w=1/Math.sqrt(l*1e-9*c*1e-12),f=w/(2*Math.PI)/1e9,rp=Q*w*l*1e-9,gm=2/rp*1e3;
   return q(RAW`A cross-coupled pair drives a differential tank with total $L=${l}\,\mathrm{nH}$, $C=${c}\,\mathrm{pF}$ and quality factor $Q=${Q}$. $R_P$ is the parallel loss resistance across the whole differential tank.`,
     [A('f_0',f,RAW`\mathrm{GHz}`),A('R_P',rp,Om),A('g_{m,min}',gm,mS)],
     [RAW`$f_0=\dfrac1{2\pi\sqrt{LC}}=\mathbf{${nt(f)}\,GHz}$.`,RAW`$R_P=Q\omega_0L=\mathbf{${nt(rp)}\,\Omega}$.`,RAW`The pair presents $-2/g_m$ across the tank. It must cancel $R_P$: $2/g_m\le R_P$, so $g_m\ge 2/R_P=\mathbf{${nt(gm)}\,mS}$.`])}}
]);

GEN.push({id:'g9',title:'Compensation and phase margin',sub:'Loop gain, unity frequency, dominant pole',make(){
  const a0=pick([1000,2000,5000,10000]),beta=pick([0.1,0.5,1]),p1=pick([10,100]),p2=pick([1,5,10]);
  const T=a0*beta,pd=p2*1e3/T;
  const x=Math.sqrt((Math.sqrt(5)-1)/2),pm45=90-Math.atan(x)*180/Math.PI;
  return q(RAW`An amplifier with $A_0=${a0}$ has poles at $f_{p1}=${p1}\,\mathrm{kHz}$ and $f_{p2}=${p2}\,\mathrm{MHz}$, with feedback factor $\beta=${beta}$. A new dominant pole $f_D$ replaces $f_{p1}$ so that the straight-line loop gain reaches $0\,\mathrm{dB}$ exactly at $f_{p2}$. Find $T_0$, $f_D$, then the actual unity-gain frequency and phase margin from the exact two-pole magnitude.`,
    [A('T_0',T),A('f_D',pd,RAW`\mathrm{kHz}`),A('f_1',x*p2,RAW`\mathrm{MHz}`),A(RAW`\mathrm{PM}`,pm45,RAW`{}^\circ`)],
    [RAW`$T_0=\beta A_0=\mathbf{${nt(T)}}$.`,RAW`At $-20\,\mathrm{dB/dec}$: $T_0f_D=f_{p2}$, so $f_D=\mathbf{${nt(pd)}\,kHz}$.`,RAW`Exactly, $|T|\approx\dfrac{f_{p2}/f}{\sqrt{1+(f/f_{p2})^2}}=1$ gives $f_1=0.786\,f_{p2}=\mathbf{${nt(x*p2)}\,MHz}$.`,RAW`$\mathrm{PM}=90{}^\circ-\tan^{-1}(0.786)=\mathbf{${nt(pm45)}{}^\circ}$.`])}});
})();
