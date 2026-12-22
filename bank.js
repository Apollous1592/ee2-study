/* ============ CIRCUIT PROBLEMS (visual, MOSFET / BJT / cascode) ============ */
(function(){
const RAW=String.raw,KO=RAW`\,\mathrm{k}\Omega`,mS=RAW`\mathrm{mS}`,kOu=RAW`\mathrm{k\Omega}`;
const par=(a,b)=>a*b/(a+b);
const MUN=0.1; // μnCox = 100 µA/V² = 0.1 mA/V²
const BGEN=[
 {id:'b1',title:'MOS cascode amplifier',sub:'Vov, gm, ro, Rout, gain, output headroom',make(){
   const wl=pick([50,100,200]),id=pick([0.25,0.5,1]),lam=pick([0.05,0.1]),rd=pick([20,50,100]);
   const vov=Math.sqrt(2*id/(MUN*wl)),gm=2*id/vov,ro=1/(lam*id),rout=ro+ro+gm*ro*ro,avc=-gm*par(rout,rd),avs=-gm*par(ro,rd);
   return{fig:CIRC.cascodeAmp('mos'),text:RAW`The two transistors of the MOS cascode amplifier shown are identical: $\mu_nC_{ox}=100\,\mu\mathrm{A/V^2}$, $\dfrac WL=${wl}$, $\lambda=${lam}\,\mathrm{V^{-1}}$. $I_D=${id}\,\mathrm{mA}$ and $R_D=${rd}${KO}$. $V_{b2}$ is chosen so that both transistors stay in saturation.`,
    ans:[{l:'V_{ov}',u:RAW`\mathrm{V}`,v:vov},{l:'g_m',u:mS,v:gm},{l:'r_o',u:kOu,v:ro},{l:RAW`R_{out}\ (\text{excluding }R_D)`,u:kOu,v:rout},{l:RAW`A_v\ (\text{cascode})`,u:'',v:avc},{l:RAW`A_v\ (\text{single CS, no cascode})`,u:'',v:avs},{l:RAW`V_{out,min}`,u:RAW`\mathrm{V}`,v:2*vov}],
    steps:[RAW`$I_D=\dfrac12\mu_nC_{ox}\dfrac WL V_{ov}^2\Rightarrow V_{ov}=\sqrt{\dfrac{2I_D}{\mu_nC_{ox}W/L}}=\sqrt{\dfrac{2\cdot${id}}{0.1\cdot${wl}}}=\mathbf{${nt(vov)}\,V}$.`,
     RAW`$g_m=\dfrac{2I_D}{V_{ov}}=\mathbf{${nt(gm)}\,\mathrm{mS}}$ and $r_o=\dfrac{1}{\lambda I_D}=\dfrac{1}{${lam}\cdot${id}}=\mathbf{${nt(ro)}${KO}}$.`,
     RAW`Cascode output resistance: $R_{out}=r_{o1}+r_{o2}+g_{m2}r_{o1}r_{o2}=${nt(ro)}+${nt(ro)}+${nt(gm)}\cdot${nt(ro)}\cdot${nt(ro)}=\mathbf{${nt(rout)}${KO}}$. It is about $g_mr_o=${nt(gm*ro)}$ times larger than that of a single transistor.`,
     RAW`Gain: $A_v=-G_mR_{out}'=-g_{m1}\,(R_{out}\parallel R_D)=-${nt(gm)}\cdot(${nt(rout)}\parallel${rd})=\mathbf{${nt(avc)}}$.`,
     RAW`Without the cascode $A_v=-g_m(r_o\parallel R_D)=-${nt(gm)}\cdot(${nt(ro)}\parallel${rd})=\mathbf{${nt(avs)}}$. The gain improvement is limited because the load resistor $R_D$ caps $R_{out}$. For much higher gain a cascode current source is needed as the load instead of $R_D$.`,
     RAW`Output headroom: $M_1$ and $M_2$ must stay in saturation. Since $V_{DS1}\ge V_{ov1}$ and $V_{DS2}\ge V_{ov2}$, $V_{out,min}=V_{ov1}+V_{ov2}=\mathbf{${nt(2*vov)}\,V}$.`]}}},
 {id:'b2',title:'BJT cascode amplifier',sub:'gm, rπ, ro, Rout (incl. rπ effect), gain',make(){
   const ic=pick([0.25,0.5,1]),be=pick([100,150]),va=pick([50,100]),rc=pick([10,20,50]);
   const gm=ic/0.026,rpi=be/gm,ro=va/ic,rp1=par(rpi,ro),rout=ro*(1+gm*rp1)+rp1,avc=-gm*par(rout,rc),avs=-gm*par(ro,rc);
   return{fig:CIRC.cascodeAmp('bjt'),text:RAW`The two transistors of the BJT cascode amplifier shown are identical: $\beta=${be}$, $V_A=${va}\,\mathrm{V}$, $V_T=26\,\mathrm{mV}$, $I_C=${ic}\,\mathrm{mA}$ and $R_C=${rc}${KO}$. Take $\alpha\approx1$; $V_{b2}$ keeps the transistors in the active region.`,
    ans:[{l:'g_m',u:mS,v:gm},{l:'r_\\pi',u:kOu,v:rpi},{l:'r_o',u:kOu,v:ro},{l:RAW`R_{out}\ (\text{excluding }R_C)`,u:kOu,v:rout},{l:RAW`A_v\ (\text{cascode})`,u:'',v:avc},{l:RAW`A_v\ (\text{single CE})`,u:'',v:avs}],
    steps:[RAW`$g_m=\dfrac{I_C}{V_T}=\dfrac{${ic}\,\mathrm{mA}}{26\,\mathrm{mV}}=\mathbf{${nt(gm)}\,\mathrm{mS}}$, $r_\pi=\dfrac{\beta}{g_m}=\mathbf{${nt(rpi)}${KO}}$ and $r_o=\dfrac{V_A}{I_C}=\mathbf{${nt(ro)}${KO}}$.`,
     RAW`Looking into the emitter of $Q_2$, $r_{\pi2}$ appears in parallel with $r_{o1}$: $r_\pi\parallel r_o=${nt(rp1)}${KO}$.`,
     RAW`$R_{out}=r_{o2}\left[1+g_{m2}(r_{\pi2}\parallel r_{o1})\right]+(r_{\pi2}\parallel r_{o1})=${nt(ro)}\,[1+${nt(gm)}\cdot${nt(rp1)}]+${nt(rp1)}=\mathbf{${nt(rout)}${KO}}$. Unlike the MOS case, $r_\pi$ limits $R_{out}$ to about $\beta r_o=${nt(be*ro)}${KO}$.`,
     RAW`$A_v=-g_{m1}(R_{out}\parallel R_C)=-${nt(gm)}\cdot(${nt(rout)}\parallel${rc})=\mathbf{${nt(avc)}}$. For a single CE stage $A_v=-g_m(r_o\parallel R_C)=\mathbf{${nt(avs)}}$.`]}}},
 {id:'b3',title:'Cascode current source',sub:'MOS and BJT, Rout and bias voltages',make(){
   if(Math.random()<.5){
    const wl=pick([50,100,200]),id=pick([0.25,0.5,1]),lam=pick([0.05,0.1]),vth=pick([0.4,0.5]);
    const vov=Math.sqrt(2*id/(MUN*wl)),gm=2*id/vov,ro=1/(lam*id),rout=2*ro+gm*ro*ro,vb1=vth+vov,vb2=2*vth+2*vov;
    return{fig:CIRC.cascodeSource('mos'),text:RAW`The two transistors of the MOS cascode current source shown are identical: $\mu_nC_{ox}=100\,\mu\mathrm{A/V^2}$, $\dfrac WL=${wl}$, $V_{TH}=${vth}\,\mathrm{V}$, $\lambda=${lam}\,\mathrm{V^{-1}}$ and $I_o=${id}\,\mathrm{mA}$. Both transistors are in saturation, at the edge ($V_{DS}=V_{ov}$).`,
     ans:[{l:'g_m',u:mS,v:gm},{l:'r_o',u:kOu,v:ro},{l:'R_{out}',u:kOu,v:rout},{l:'V_{b1}',u:RAW`\mathrm{V}`,v:vb1},{l:'V_{b2}',u:RAW`\mathrm{V}`,v:vb2},{l:'V_{out,min}',u:RAW`\mathrm{V}`,v:2*vov}],
     steps:[RAW`$V_{ov}=\sqrt{\dfrac{2I_D}{\mu_nC_{ox}W/L}}=${nt(vov)}\,\mathrm V$, $g_m=\dfrac{2I_D}{V_{ov}}=\mathbf{${nt(gm)}\,\mathrm{mS}}$, $r_o=\dfrac1{\lambda I_D}=\mathbf{${nt(ro)}${KO}}$.`,RAW`$R_{out}=r_{o1}+r_{o2}+g_{m2}r_{o1}r_{o2}=\mathbf{${nt(rout)}${KO}}$ (about $${nt(rout/ro)}$ times a single transistor).`,
      RAW`Gate of $M_1$: $V_{b1}=V_{GS1}=V_{TH}+V_{ov}=\mathbf{${nt(vb1)}\,V}$.`,RAW`$M_2$ must be at the edge: $V_{X}=V_{ov}$ and $V_{b2}=V_X+V_{GS2}=V_{ov}+V_{TH}+V_{ov}=\mathbf{${nt(vb2)}\,V}$.`,RAW`The lowest output value that keeps $M_2$ saturated: $V_{out,min}=V_{ov1}+V_{ov2}=\mathbf{${nt(2*vov)}\,V}$.`]}}
   const ic=pick([0.25,0.5,1]),be=pick([100,150]),va=pick([50,100]);
   const gm=ic/0.026,rpi=be/gm,ro=va/ic,rp1=par(rpi,ro),rout=ro*(1+gm*rp1)+rp1;
   return{fig:CIRC.cascodeSource('bjt'),text:RAW`The two transistors of the BJT cascode current source shown are identical: $\beta=${be}$, $V_A=${va}\,\mathrm{V}$, $I_C=${ic}\,\mathrm{mA}$, $V_T=26\,\mathrm{mV}$. Compare $R_{out}$ with the output resistance of a single-transistor current source.`,
    ans:[{l:'g_m',u:mS,v:gm},{l:'r_\\pi',u:kOu,v:rpi},{l:'r_o',u:kOu,v:ro},{l:'R_{out}',u:kOu,v:rout},{l:RAW`R_{out}/r_o`,u:'',v:rout/ro}],
    steps:[RAW`$g_m=\dfrac{I_C}{V_T}=\mathbf{${nt(gm)}\,\mathrm{mS}}$, $r_\pi=\dfrac\beta{g_m}=\mathbf{${nt(rpi)}${KO}}$, $r_o=\dfrac{V_A}{I_C}=\mathbf{${nt(ro)}${KO}}$.`,RAW`$r_\pi\parallel r_o=${nt(rp1)}${KO}$.`,
     RAW`$R_{out}=r_{o2}[1+g_m(r_\pi\parallel r_{o1})]+(r_\pi\parallel r_{o1})=\mathbf{${nt(rout)}${KO}}$.`,RAW`A single transistor gives $R_{out}\approx r_o=${nt(ro)}${KO}$. The cascode improves it by a factor of $\mathbf{${nt(rout/ro)}}$. The upper limit is $\beta r_o=${nt(be*ro)}${KO}$.`]}}},
 {id:'b4',title:'MOS differential pair',sub:'gm, differential and single-ended gain, common-mode limit',make(){
   const wl=pick([20,50,100]),iss=pick([0.2,0.4,1]),drop=pick([.5,.8,1]),vdd=pick([1.8,2.5,3.3]),vth=pick([0.4,0.5]);
   const id=iss/2,rd=drop/id,vov=Math.sqrt(2*id/(MUN*wl)),gm=2*id/vov,vcm=vdd-rd*id+vth;
   return{fig:CIRC.diffPair(),text:RAW`The two transistors of the differential pair shown are identical: $\mu_nC_{ox}=100\,\mu\mathrm{A/V^2}$, $\dfrac WL=${wl}$, $V_{TH}=${vth}\,\mathrm{V}$, $\lambda=0$. $I_{SS}=${iss}\,\mathrm{mA}$, $V_{DD}=${vdd}\,\mathrm{V}$ and $R_D=${nt(rd)}${KO}$. Do a small-signal analysis with the input common-mode voltage exactly balanced.`,
    ans:[{l:'I_D',u:RAW`\mathrm{mA}`,v:id},{l:'V_{ov}',u:RAW`\mathrm{V}`,v:vov},{l:'g_m',u:mS,v:gm},{l:RAW`|A_d|\ (\text{differential output }V_{o1}-V_{o2})`,u:'',v:gm*rd},{l:RAW`|A_d|\ (\text{single-ended }V_{o1})`,u:'',v:gm*rd/2},{l:'V_{CM,max}',u:RAW`\mathrm{V}`,v:vcm}],
    steps:[RAW`By symmetry the current splits equally: $I_D=\dfrac{I_{SS}}2=\mathbf{${nt(id)}\,\mathrm{mA}}$.`,RAW`$V_{ov}=\sqrt{\dfrac{2I_D}{\mu_nC_{ox}W/L}}=\mathbf{${nt(vov)}\,V}$ and $g_m=\dfrac{2I_D}{V_{ov}}=\mathbf{${nt(gm)}\,\mathrm{mS}}$.`,
     RAW`With a differential output $|A_d|=g_mR_D=${nt(gm)}\cdot${nt(rd)}=\mathbf{${nt(gm*rd)}}$. With a single-ended output the signal is split between the two half-circuits: $\dfrac{g_mR_D}2=\mathbf{${nt(gm*rd/2)}}$.`,
     RAW`At the upper common-mode limit $M_1$ reaches the edge: $V_D=V_{CM}-V_{TH}$. $V_D=V_{DD}-R_DI_D=${nt(vdd-rd*id)}\,\mathrm V$, so $V_{CM,max}=V_{DD}-R_DI_D+V_{TH}=\mathbf{${nt(vcm)}\,V}$.`]}}},
 {id:'b5',title:'Miller effect and cascode',sub:'Input capacitance and 3 dB frequency: CS vs cascode',make(){
   const gm=pick([2,4,5]),rd=pick([5,10,20]),rs=pick([1,2,5]),cgs=pick([0.1,0.2,0.3]),cgd=pick([0.02,0.04,0.05]);
   const av=gm*rd,cin=cgs+(1+av)*cgd,f=1e3/(2*Math.PI*rs*cin),cin2=cgs+2*cgd,f2=1e3/(2*Math.PI*rs*cin2);
   return{fig:CIRC.csMiller(false),fig2:CIRC.csMiller(true),text:RAW`In the common-source amplifier above and in the cascode below, $M_1$ has $g_m=${gm}\,\mathrm{mS}$, $C_{GS}=${cgs}\,\mathrm{pF}$, $C_{GD}=${cgd}\,\mathrm{pF}$, source resistance $R_S=${rs}${KO}$ and $R_D=${rd}${KO}$. $\lambda=0$ and $M_2$ of the cascode is identical to $M_1$ ($g_{m2}=g_{m1}$). The input pole is $f_{in}=\dfrac{1}{2\pi R_SC_{in}}$; neglect the other poles.`,
    ans:[{l:RAW`|A_v|\ (\text{single CS})`,u:'',v:av},{l:RAW`C_{in}\ (\text{CS})`,u:RAW`\mathrm{pF}`,v:cin},{l:RAW`f_{in}\ (\text{CS})`,u:RAW`\mathrm{MHz}`,v:f},{l:RAW`C_{in}\ (\text{cascode})`,u:RAW`\mathrm{pF}`,v:cin2},{l:RAW`f_{in}\ (\text{cascode})`,u:RAW`\mathrm{MHz}`,v:f2}],
    steps:[RAW`CS: $|A_v|=g_mR_D=${gm}\cdot${rd}=\mathbf{${nt(av)}}$. Through the Miller effect $C_{GD}$ looks like $(1+|A_v|)C_{GD}$ at the input: $C_{in}=C_{GS}+(1+g_mR_D)C_{GD}=${cgs}+${nt(1+av)}\cdot${cgd}=\mathbf{${nt(cin)}\,\mathrm{pF}}$.`,
     RAW`$f_{in}=\dfrac1{2\pi R_SC_{in}}=\dfrac{1}{2\pi\cdot${rs}\mathrm{k}\Omega\cdot${nt(cin)}\mathrm{pF}}=\mathbf{${nt(f)}\,\mathrm{MHz}}$.`,
     RAW`Cascode: the resistance looking into the source of $M_2$ is $1/g_{m2}$, so the gain of $M_1$ is $-g_{m1}/g_{m2}=-1$. The Miller factor is $1+1=2$: $C_{in}=C_{GS}+2C_{GD}=\mathbf{${nt(cin2)}\,\mathrm{pF}}$.`,
     RAW`$f_{in}=\dfrac{1}{2\pi R_SC_{in}}=\mathbf{${nt(f2)}\,\mathrm{MHz}}$. The cascode moved the input pole up by a factor of $${nt(f2/f)}$. The main benefit of the cascode is the reduced Miller multiplier, not the DC gain.`]}}}
];
const bq={g:0,cur:null};
const tabBank=makeQTab(BGEN,bq);
function tabFormul(el){
  el.innerHTML=RAW`
  <div class="grid2">
   <div class="card"><h2>MOSFET (saturation)</h2>
    <div class="formula">$I_D=\tfrac12\mu_nC_{ox}\tfrac WL V_{ov}^2$</div>
    <p>$g_m=\dfrac{2I_D}{V_{ov}}=\sqrt{2\mu_nC_{ox}\tfrac WL I_D}$ &nbsp;·&nbsp; $r_o=\dfrac{1}{\lambda I_D}$ &nbsp;·&nbsp; $V_{DS,min}=V_{ov}$</p>
    <div class="note n">Unit shortcut: $\mu\mathrm{A/V^2}$ with $\mathrm{mA}$, $\mathrm{mS}$ and $\mathrm{k}\Omega$ are consistent. Use $\mu_nC_{ox}=0.1\,\mathrm{mA/V^2}$.</div></div>
   <div class="card"><h2>BJT (active)</h2>
    <div class="formula">$g_m=\dfrac{I_C}{V_T},\quad r_\pi=\dfrac{\beta}{g_m},\quad r_o=\dfrac{V_A}{I_C}$</div>
    <p>$V_T=26\,\mathrm{mV}$ and $\alpha\approx1$. The upper limit of the gain: $g_mr_o=\dfrac{V_A}{V_T}$.</p></div>
  </div>
  <div class="card"><h2>Cascode</h2>
   <table><tr><th></th><th>MOS</th><th>BJT</th></tr>
   <tr><td><b>Output resistance</b></td><td>$R_{out}=r_{o1}+r_{o2}+g_{m2}r_{o1}r_{o2}\approx g_mr_o^2$</td><td>$R_{out}=r_{o2}[1+g_{m2}(r_{\pi2}\parallel r_{o1})]+(r_{\pi2}\parallel r_{o1})\le\beta r_o$</td></tr>
   <tr><td><b>Gain (resistor load)</b></td><td>$A_v=-g_{m1}(R_{out}\parallel R_D)$</td><td>$A_v=-g_{m1}(R_{out}\parallel R_C)$</td></tr>
   <tr><td><b>Output headroom</b></td><td>$V_{out,min}=V_{ov1}+V_{ov2}$</td><td>$V_{out,min}=V_{CE1,sat}+V_{BE2}-V_{BC2,fwd}$ (if a slight forward bias of the $Q_2$ BC junction is allowed)</td></tr>
   <tr><td><b>Miller multiplier</b></td><td colspan="2">Gain of $M_1$ is $-g_{m1}/g_{m2}\approx-1$, so the multiplier is $\approx 2$ (versus $1+g_mR_D$ for CS)</td></tr></table></div>
  <div class="grid2">
   <div class="card"><h2>Differential pair</h2>
    <p>$I_D=\dfrac{I_{SS}}2$, $g_m=\dfrac{2I_D}{V_{ov}}$</p>
    <p>$|A_d|=g_mR_D$ (differential output), $\dfrac{g_mR_D}{2}$ (single-ended output)</p>
    <p>$V_{CM,max}=V_{DD}-R_DI_D+V_{TH}$</p></div>
   <div class="card"><h2>Miller effect</h2>
    <p>$C_{in}=C_{GS}+(1+|A_v|)C_{GD}$, $\ f_{in}=\dfrac1{2\pi R_SC_{in}}$</p>
    <p>In a high-gain CS stage the input pole stays low. The cascode lowers the gain of $M_1$ to $\approx-1$ and moves this pole up.</p></div>
  </div>`;
  rm(el);
}
(window.POOLS=window.POOLS||[]).push({name:'Circuit Problems',gens:BGEN});
const m=MODULES.find(x=>x.id==='bk');m.ready=true;m.title='Circuit Problems';
m.tabs=[['soru','Visual problems',tabBank],['form','Formula card',tabFormul]];
})();
