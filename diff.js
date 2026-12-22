/* ============ DIFFERENTIAL AMPLIFIER MODULE ============ */
(function(){
const RAW=String.raw,KO=RAW`\,\mathrm{k}\Omega`,kOu=RAW`\mathrm{k\Omega}`,mS=RAW`\mathrm{mS}`,MUN=0.1;
const par=(a,b)=>a*b/(a+b);
const dB=x=>20*Math.log10(Math.abs(x));

/* ---------- Summary ---------- */
function tabOzet(el){
  el.innerHTML=RAW`
  <div class="card"><div class="eyebrow">Differential amplifier</div><h1>Amplify the difference, <em>reject the common.</em></h1>
   <p class="lead">The difference of the two inputs ($V_{id}$) is amplified and the common part ($V_{ic}$) is suppressed. Typical problem: split the two modes first, then draw a half-circuit for each.</p></div>
  <div class="grid2">
   <div class="card"><h2>Splitting the inputs</h2>
    <div class="formula">$V_{id}=V_1-V_2,\qquad V_{ic}=\dfrac{V_1+V_2}{2}$</div>
    <p>$V_1=V_{ic}+\dfrac{V_{id}}2,\quad V_2=V_{ic}-\dfrac{V_{id}}2$. Output: $V_o=A_dV_{id}+A_{cm}V_{ic}$.</p>
    <div class="note n">In the differential mode the tail node is a virtual ground. In the common mode the tail resistance enters each half-circuit as $2R_{SS}$.</div></div>
   <div class="card"><h2>Small-signal gains</h2>
    <p>Differential mode (MOS): $A_d=g_mR_D$ (differential output), $\dfrac{g_mR_D}2$ (single-ended).</p>
    <p>BJT: $A_d=g_mR_C$, $R_{id}=2r_\pi$.</p>
    <p>Common mode: $A_{cm}\approx-\dfrac{R_D}{2R_{SS}+1/g_m}$ (single-ended).</p>
    <div class="formula">$\mathrm{CMRR}=\left|\dfrac{A_d}{A_{cm}}\right|\approx 2g_mR_{SS}$</div></div>
  </div>
  <div class="grid2">
   <div class="card"><h2>Large signal</h2>
    <div class="formula">$I_{D1}-I_{D2}=\dfrac12\mu_nC_{ox}\dfrac WL V_{id}\sqrt{\dfrac{4I_{SS}}{\mu_nC_{ox}W/L}-V_{id}^2}$</div>
    <p>When one side is completely cut off, $|V_{id}|_{max}=\sqrt2\,V_{ov}$ ($V_{ov}$ is the balanced value). For a BJT the linear range is only on the order of $\pm V_T$.</p></div>
   <div class="card"><h2>Mismatch</h2>
    <p>A load-resistor difference $\Delta R_D$ converts the common mode into the differential mode: $A_{cm\text{-}dm}=-\dfrac{g_m\Delta R_D}{1+2g_mR_{SS}}$.</p>
    <p>Input offset: $V_{os}\approx\dfrac{V_{ov}}2\dfrac{\Delta R_D}{R_D}$ or $\dfrac{V_{ov}}2\dfrac{\Delta(W/L)}{W/L}$.</p></div>
  </div>
  <div class="card"><h2>Active (current-mirror) load</h2>
   <p>Replace the passive $R_D$ with a current mirror: the single-ended output gets the full gain $A_v=g_{m}\,(r_{o2}\parallel r_{o4})$. The currents of both halves add at the output, so the full $g_m$ is obtained instead of half.</p></div>`;
  rm(el);
}

/* ---------- Large-signal simulator ---------- */
const sm={vov:0.25,vid:0.1,rss:20,drd:0};
function lin(cv,o){
  const dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;const c=cv.getContext('2d');c.scale(dpr,dpr);
  const L=58,Rr=16,T=14,B=32,pw=W-L-Rr,ph=H-T-B,X=v=>L+(v-o.x0)/(o.x1-o.x0)*pw,Y=v=>T+(1-(v-o.y0)/(o.y1-o.y0))*ph;
  c.font='12px Inter, system-ui';c.fillStyle='#8b93a7';c.strokeStyle='#262b36';c.lineWidth=1;
  for(let i=0;i<=4;i++){const v=o.y0+(o.y1-o.y0)*i/4,y=Y(v);c.beginPath();c.moveTo(L,y);c.lineTo(L+pw,y);c.stroke();c.textAlign='right';c.fillText(v.toFixed(2),L-8,y+4)}
  for(let i=0;i<=4;i++){const v=o.x0+(o.x1-o.x0)*i/4,x=X(v);c.beginPath();c.moveTo(x,T);c.lineTo(x,T+ph);c.stroke();c.textAlign='center';c.fillText(v.toFixed(2),x,H-14)}
  c.textAlign='center';c.fillText(o.xl,L+pw/2,H-1);c.save();c.translate(13,T+ph/2);c.rotate(-Math.PI/2);c.fillText(o.yl,0,0);c.restore();
  c.save();c.beginPath();c.rect(L,T,pw,ph);c.clip();
  o.curves.forEach(cv2=>{c.strokeStyle=cv2.color;c.lineWidth=2.8;c.beginPath();for(let i=0;i<=400;i++){const x=o.x0+(o.x1-o.x0)*i/400,y=cv2.fn(x);i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y))}c.stroke()});
  if(o.mark!=null){c.strokeStyle='#34d399';c.setLineDash([4,4]);c.beginPath();c.moveTo(X(o.mark),T);c.lineTo(X(o.mark),T+ph);c.stroke();c.setLineDash([])}
  c.restore();c.strokeStyle='#303645';c.strokeRect(L,T,pw,ph);
  let ly=T+16;c.textAlign='left';o.curves.forEach(cv2=>{c.fillStyle=cv2.color;c.fillRect(L+12,ly-8,18,4);c.fillStyle='#e6e8ee';c.fillText(cv2.name,L+38,ly-2);ly+=18});
}
function tabSim(el){
  el.innerHTML=`<div class="card"><div class="eyebrow">Simulator</div><h2>MOS differential pair: large and small signal</h2>
   ${sl('vov','Balanced $V_{ov}$ (V)',0.1,0.5,0.01,sm.vov)}${sl('vid','Differential input $V_{id}$ (V)',-0.8,0.8,0.01,sm.vid)}${sl('rss','Tail resistance $R_{SS}$ (k$\\Omega$)',1,200,1,sm.rss)}${sl('drd','$\\Delta R_D/R_D$ (%)',0,10,0.1,sm.drd)}
   <div class="stats" id="st"></div><div id="msg"></div>
   <h3 style="margin-top:18px">Drain currents ($I_{SS}=1$ unit)</h3><canvas class="plot" id="cv" style="height:300px"></canvas></div>`;
  rm(el);const g=id=>$('#'+id,el);
  function upd(){
    const vov=+g('vov').value,vid=+g('vid').value,rss=+g('rss').value,dr=+g('drd').value/100;
    Object.assign(sm,{vov,vid,rss,drd:dr*100});
    g('vovo').innerHTML=K(nt(vov,3)+'\\,\\mathrm{V}');g('vido').innerHTML=K(nt(vid,3)+'\\,\\mathrm{V}');g('rsso').innerHTML=K(nt(rss)+'\\,\\mathrm{k}\\Omega');g('drdo').innerHTML=K(nt(dr*100,2)+'\\%');
    // ISS=1: k=μCoxW/L: Iss/2 = k vov^2/2 -> k = 1/vov^2 (unit: 1/V^2)
    const k=1/(vov*vov),vmax=Math.SQRT2*vov;
    const d=v=>{const x=Math.max(-vmax,Math.min(vmax,v));return .5*k*x*Math.sqrt(Math.max(0,4/k-x*x))};
    const i1=v=>0.5+d(v)/2,i2=v=>0.5-d(v)/2;
    const gm=1/vov; // read ISS as 1 mA: gm[mS]=1/vov, RD=1 V/0.5 mA = 2 kΩ
    const rd=2,Ad=gm*rd,Acm=-rd/(2*rss+1/gm),cmrr=Math.abs(Ad/Acm);
    const acmdm=gm*rd*dr/(1+2*gm*rss);
    g('st').innerHTML=stat('Linear limit',K('|V_{id}|_{max}='+nt(vmax,3)+'\\,\\mathrm{V}'))+stat('Differential gain (example $R_D=2\\,\\mathrm{k}\\Omega$)',K('A_d='+nt(Ad,3)))+stat('CMRR',K('\\mathrm{CMRR}='+nt(dB(cmrr),3)+'\\,\\mathrm{dB}'))+stat('Due to $\\Delta R_D$',K('A_{cm\\text{-}dm}='+nt(acmdm,2)));rm(g('st'));
    const out=Math.abs(vid)>=vmax;
    g('msg').innerHTML=`<div class="note ${out?'r':'g'}">${out?'<b>One transistor is cut off.</b> Since $|V_{id}|\\ge\\sqrt2V_{ov}$ the whole tail current flows on one side and the gain drops to zero.':'<b>Both transistors conduct.</b> The curve is roughly linear in this range, with slope $g_m$ at the center.'}</div>`;rm(g('msg'));
    lin(g('cv'),{x0:-0.8,x1:0.8,y0:0,y1:1,xl:'V_id (V)',yl:'I_D / I_SS',mark:vid,curves:[{name:'I_D1',color:'#22d3ee',fn:i1},{name:'I_D2',color:'#f59e0b',fn:i2}]});
  }
  el.querySelectorAll('input').forEach(i=>i.oninput=upd);upd();
}

/* ---------- Problems ---------- */
const DGEN=[
 {id:'d1',title:'MOS pair: DC and Ad',sub:'ID, Vov, gm, Ad, VCM range',make(){
   const wl=pick([20,50,100]),iss=pick([0.2,0.4,1]),drop=pick([.5,.8,1]),vdd=pick([1.8,2.5,3.3]),vth=pick([0.4,0.5]);
   const id=iss/2,rd=drop/id,vov=Math.sqrt(2*id/(MUN*wl)),gm=2*id/vov,vcmax=vdd-rd*id+vth,vcmin=vth+vov+0.2;
   return{fig:CIRC.diffPair(),text:RAW`In the pair shown, $\mu_nC_{ox}=100\,\mu\mathrm{A/V^2}$, $\dfrac WL=${wl}$, $V_{TH}=${vth}\,\mathrm{V}$, $\lambda=0$, $I_{SS}=${iss}\,\mathrm{mA}$, $V_{DD}=${vdd}\,\mathrm{V}$, $R_D=${nt(rd)}${KO}$. The tail current source needs $V_{DS,min}=0.2\,\mathrm{V}$ to stay in saturation.`,
    ans:[{l:'I_D',u:RAW`\mathrm{mA}`,v:id},{l:'g_m',u:mS,v:gm},{l:RAW`|A_d|\ (\text{differential output})`,u:'',v:gm*rd},{l:'V_{CM,max}',u:RAW`\mathrm{V}`,v:vcmax},{l:'V_{CM,min}',u:RAW`\mathrm{V}`,v:vcmin}],
    steps:[RAW`$I_D=I_{SS}/2=\mathbf{${nt(id)}\,\mathrm{mA}}$, $V_{ov}=\sqrt{2I_D/(\mu_nC_{ox}W/L)}=${nt(vov)}\,\mathrm V$, $g_m=2I_D/V_{ov}=\mathbf{${nt(gm)}\,\mathrm{mS}}$.`,RAW`$|A_d|=g_mR_D=\mathbf{${nt(gm*rd)}}$.`,RAW`Upper limit: $V_D=V_{DD}-R_DI_D=${nt(vdd-rd*id)}\,\mathrm V$, $V_{CM,max}=V_D+V_{TH}=\mathbf{${nt(vcmax)}\,V}$.`,RAW`Lower limit: the tail source needs $0.2\,\mathrm V$, so $V_S=V_{CM}-V_{GS}\ge0.2$. $V_{CM,min}=V_{GS}+0.2=V_{TH}+V_{ov}+0.2=\mathbf{${nt(vcmin)}\,V}$.`]}}},
 {id:'d2',title:'BJT differential pair',sub:'gm, rπ, Rid, Ad, single-ended gain',make(){
   const iee=pick([0.5,1,2]),be=pick([100,200]),rc=pick([5,10,20]);
   const ic=iee/2,gm=ic/0.026,rpi=be/gm,rid=2*rpi,ad=gm*rc;
   return{fig:null,text:RAW`A BJT differential pair has $I_{EE}=${iee}\,\mathrm{mA}$, $\beta=${be}$, $R_C=${rc}${KO}$, $V_T=26\,\mathrm{mV}$, $V_A=\infty$. A differential signal from a source with $R_S=1\,\mathrm{k}\Omega$ in each leg is applied as $\pm V_{id}/2$, and the output is taken differentially.`,
    ans:[{l:'I_C',u:RAW`\mathrm{mA}`,v:ic},{l:'g_m',u:mS,v:gm},{l:'r_\\pi',u:kOu,v:rpi},{l:'R_{id}',u:kOu,v:rid},{l:'|A_d|\\ (\\text{differential})',u:'',v:ad},{l:RAW`|A_d|\ (\text{single-ended})`,u:'',v:ad/2},{l:RAW`\dfrac{V_o}{V_{s,id}}\ (\text{incl. }R_S)`,u:'',v:ad*rid/(rid+2)}],
    steps:[RAW`$I_C=I_{EE}/2=\mathbf{${nt(ic)}\,\mathrm{mA}}$, $g_m=I_C/V_T=\mathbf{${nt(gm)}\,\mathrm{mS}}$, $r_\pi=\beta/g_m=\mathbf{${nt(rpi)}${KO}}$.`,RAW`Differential input resistance $R_{id}=2r_\pi=\mathbf{${nt(rid)}${KO}}$.`,RAW`$|A_d|=g_mR_C=\mathbf{${nt(ad)}}$ (differential output), and half of it for a single-ended output: $\mathbf{${nt(ad/2)}}$.`,RAW`The source resistance adds up to $2\times1\,\mathrm{k}\Omega$: the divider is $\dfrac{R_{id}}{R_{id}+2R_S}=${nt(rid/(rid+2))}$, total gain $\mathbf{${nt(ad*rid/(rid+2))}}$.`]}}},
 {id:'d3',title:'CMRR and tail resistance',sub:'Acm, CMRR (dB), effect of RSS',make(){
   const iss=pick([0.2,0.5,1]),vov=pick([0.2,0.25,0.3]),rss=pick([20,50,100,200]),rd=pick([5,10,20]);
   const gm=iss/vov,acm=rd/(2*rss+1/gm);
   const adse=gm*rd/2,cmrr=adse/acm;
   return{fig:CIRC.diffPair(),text:RAW`In a MOS differential pair, $I_{SS}=${iss}\,\mathrm{mA}$, $V_{ov}=${vov}\,\mathrm{V}$ (each transistor), $R_D=${rd}${KO}$ and the output resistance of the tail current source is $R_{SS}=${rss}${KO}$. The single-ended output $V_{o1}$ is used.`,
    ans:[{l:'g_m',u:mS,v:gm},{l:RAW`|A_d|\ (\text{single-ended})`,u:'',v:adse},{l:RAW`|A_{cm}|`,u:'',v:acm},{l:'CMRR',u:'',v:cmrr},{l:'CMRR',u:RAW`\mathrm{dB}`,v:dB(cmrr)}],
    steps:[RAW`$g_m=\dfrac{2I_D}{V_{ov}}=\dfrac{I_{SS}}{V_{ov}}=\mathbf{${nt(gm)}\,\mathrm{mS}}$.`,RAW`$|A_d|=\dfrac{g_mR_D}2=\mathbf{${nt(adse)}}$.`,RAW`In the common mode each half-circuit has $2R_{SS}$ at its source: $|A_{cm}|=\dfrac{R_D}{2R_{SS}+1/g_m}=\dfrac{${rd}}{${nt(2*rss)}+${nt(1/gm)}}=\mathbf{${nt(acm)}}$.`,RAW`$\mathrm{CMRR}=\dfrac{|A_d|}{|A_{cm}|}=\mathbf{${nt(cmrr)}}=\mathbf{${nt(dB(cmrr))}\,\mathrm{dB}}$. For a single-ended output $\mathrm{CMRR}=g_mR_{SS}+\tfrac12$. To raise CMRR increase $R_{SS}$ (cascode current source).`]}}},
 {id:'d4',title:'Large signal',sub:'ID1, ID2 and linear limit for a given Vid',make(){
   const wl=pick([20,50,100]),iss=pick([0.2,0.4,1]),vov=Math.sqrt(iss/(MUN*wl)),k=MUN*wl,vmax=Math.SQRT2*vov;
   const vid=+(vmax*pick([0.3,0.5,0.8])).toFixed(3);
   const dI=0.5*k*vid*Math.sqrt(4*iss/k-vid*vid),i1=iss/2+dI/2,i2=iss/2-dI/2;
   return{fig:CIRC.diffPair(),text:RAW`In a MOS pair, $\mu_nC_{ox}=100\,\mu\mathrm{A/V^2}$, $\dfrac WL=${wl}$, $I_{SS}=${iss}\,\mathrm{mA}$, $\lambda=0$. A voltage $V_{id}=${nt(vid)}\,\mathrm V$ is applied between the two inputs ($V_{id}=V_{G1}-V_{G2}$). Use: $I_{D1}-I_{D2}=\tfrac12\mu_nC_{ox}\tfrac WLV_{id}\sqrt{\tfrac{4I_{SS}}{\mu_nC_{ox}W/L}-V_{id}^2}$.`,
    ans:[{l:RAW`V_{ov}\ (V_{id}=0)`,u:RAW`\mathrm{V}`,v:vov},{l:RAW`V_{id,max}`,u:RAW`\mathrm{V}`,v:vmax},{l:'I_{D1}',u:RAW`\mathrm{mA}`,v:i1},{l:'I_{D2}',u:RAW`\mathrm{mA}`,v:i2}],
    steps:[RAW`$V_{ov}=\sqrt{\dfrac{I_{SS}}{\mu_nC_{ox}W/L}}=\sqrt{\dfrac{${iss}}{${nt(k)}}}=\mathbf{${nt(vov)}\,V}$ (each carries $I_{SS}/2$).`,RAW`All the current goes to one side: $V_{id,max}=\sqrt2V_{ov}=\mathbf{${nt(vmax)}\,V}$.`,RAW`$\Delta I=I_{D1}-I_{D2}=\tfrac12\cdot${nt(k)}\cdot${nt(vid)}\sqrt{\tfrac{4\cdot${iss}}{${nt(k)}}-${nt(vid)}^2}=${nt(dI)}\,\mathrm{mA}$.`,RAW`$I_{D1}=\dfrac{I_{SS}+\Delta I}{2}=\mathbf{${nt(i1)}\,\mathrm{mA}}$, $I_{D2}=\dfrac{I_{SS}-\Delta I}{2}=\mathbf{${nt(i2)}\,\mathrm{mA}}$.`]}}},
 {id:'d5',title:'Current-mirror load',sub:'Av = gm(ro2∥ro4)',make(){
   const iss=pick([0.2,0.4,1]),vov=pick([0.2,0.25,0.3]),lam=pick([0.05,0.1]),lamp=pick([0.05,0.1]);
   const id=iss/2,gm=iss/vov,ron=1/(lam*id),rop=1/(lamp*id),ro=par(ron,rop),av=gm*ro;
   return{fig:null,text:RAW`The load of an NMOS-input differential pair is a PMOS current mirror. $I_{SS}=${iss}\,\mathrm{mA}$, input pair $V_{ov}=${vov}\,\mathrm{V}$, $\lambda_n=${lam}\,\mathrm{V^{-1}}$, $\lambda_p=${lamp}\,\mathrm{V^{-1}}$. Find the differential gain at the single-ended output (mirror ratio 1).`,
    ans:[{l:'g_m',u:mS,v:gm},{l:'r_{on}',u:kOu,v:ron},{l:'r_{op}',u:kOu,v:rop},{l:'|A_v|',u:'',v:av},{l:'|A_v|',u:RAW`\mathrm{dB}`,v:dB(av)}],
    steps:[RAW`$I_D=I_{SS}/2=${nt(id)}\,\mathrm{mA}$, $g_m=I_{SS}/V_{ov}=\mathbf{${nt(gm)}\,\mathrm{mS}}$.`,RAW`$r_{on}=\dfrac1{\lambda_nI_D}=\mathbf{${nt(ron)}${KO}}$, $r_{op}=\dfrac1{\lambda_pI_D}=\mathbf{${nt(rop)}${KO}}$.`,RAW`Thanks to the mirror the currents of $M_1$ and $M_2$ add at the output, so the full $g_m$ is used: $|A_v|=g_m(r_{on}\parallel r_{op})=${nt(gm)}\cdot${nt(ro)}=\mathbf{${nt(av)}}=\mathbf{${nt(dB(av))}\,\mathrm{dB}}$.`]}}},
 {id:'d6',title:'Offset and mismatch',sub:'ΔRD, common-to-differential conversion',make(){
   const vov=pick([0.2,0.25,0.3]),rd=pick([10,20]),dr=pick([1,2,5]),iss=pick([0.4,1]),rss=pick([50,100]);
   const gm=iss/vov,vos=vov/2*dr/100,ad=gm*rd,acmdm=gm*rd*dr/100/(1+2*gm*rss);
   return{fig:CIRC.diffPair(),text:RAW`In the MOS pair shown, $I_{SS}=${iss}\,\mathrm{mA}$, $V_{ov}=${vov}\,\mathrm{V}$, $R_D=${rd}${KO}$ and the two load resistors differ by $\Delta R_D/R_D=${dr}\%$. The tail resistance is $R_{SS}=${rss}${KO}$.`,
    ans:[{l:'g_m',u:mS,v:gm},{l:'V_{OS}\\ (\\text{input offset})',u:RAW`\mathrm{mV}`,v:vos*1e3},{l:'|A_d|',u:'',v:ad},{l:RAW`|A_{cm\text{-}dm}|`,u:RAW`\times10^{-3}`,v:acmdm*1e3}],
    steps:[RAW`$g_m=I_{SS}/V_{ov}=\mathbf{${nt(gm)}\,\mathrm{mS}}$ and $|A_d|=g_mR_D=\mathbf{${nt(ad)}}$.`,RAW`The input needed to null the output: $V_{OS}\approx\dfrac{V_{ov}}2\dfrac{\Delta R_D}{R_D}=\dfrac{${vov}}2\cdot${dr/100}=\mathbf{${nt(vos*1e3)}\,\mathrm{mV}}$.`,RAW`Conversion of a common-mode input to the differential mode: $|A_{cm\text{-}dm}|=\dfrac{g_m\Delta R_D}{1+2g_mR_{SS}}=\dfrac{${nt(gm*rd*dr/100)}}{${nt(1+2*gm*rss)}}=\mathbf{${nt(acmdm)}}$.`]}}}
];
const dq={g:0,cur:null};
(window.POOLS=window.POOLS||[]).push({name:'Differential Amplifier',gens:DGEN});
const m=MODULES.find(x=>x.id==='df');m.ready=true;
m.tabs=[['ozet','Summary',tabOzet],['sim','Simulator',tabSim],['soru','Problems',makeQTab(DGEN,dq)]];
})();
