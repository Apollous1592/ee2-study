/* ============ FREQUENCY RESPONSE MODULE ============ */
(function(){
const RAW=String.raw,kOu=RAW`\mathrm{k\Omega}`,KO=RAW`\,\mathrm{k}\Omega`;
const par=(a,b)=>a*b/(a+b);

/* ---------- Summary ---------- */
function tabOzet(el){
  el.innerHTML=RAW`
  <div class="card"><div class="eyebrow">Frequency response</div><h1>Poles, zeros and <em>Miller.</em></h1>
   <p class="lead">Every capacitor forms a pole with the resistance the circuit presents to it. The problem type is always the same: first find which capacitors see which resistance, then decide which pole dominates.</p></div>
  <div class="grid2">
   <div class="card"><h2>Bode rules</h2>
    <div class="formula">$H(s)=A_0\dfrac{1+s/\omega_z}{(1+s/\omega_{p1})(1+s/\omega_{p2})}$</div>
    <p>Each pole bends the slope down by $20\,\mathrm{dB/dec}$ and each zero bends it up by $20$. At a pole the magnitude is down $3\,\mathrm{dB}$ and the phase is $-45^\circ$.</p>
    <div class="note n">If the poles are separated by a factor $\ge 4$ use the dominant-pole approximation: $f_{3dB}\approx f_{p1}$. If they are close, $\dfrac1{\omega_H}\approx\dfrac1{\omega_{p1}}+\dfrac1{\omega_{p2}}$.</div></div>
   <div class="card"><h2>Miller theorem</h2>
    <div class="formula">$C_{in}=C_{GS}+(1+|A_v|)\,C_{GD}$</div>
    <p>A capacitor between input and output looks $(1+|A_v|)$ times larger at the input and $\left(1+\dfrac1{|A_v|}\right)$ times larger at the output.</p>
    <p>$f_{in}=\dfrac1{2\pi R_S C_{in}},\qquad f_{out}=\dfrac1{2\pi R_{out}C_{out}}$</p></div>
  </div>
  <div class="card"><h2>Open-circuit time constants</h2>
   <div class="formula">$\omega_H\approx\dfrac{1}{\sum_i R_{io}C_i}$</div>
   <p>For each capacitor open-circuit all the others and find the resistance $R_{io}$ seen across it. The inverse of the sum gives $\omega_H$. When one pole dominates this gives a quick estimate.</p></div>
  <div class="grid2">
   <div class="card"><h2>CS poles</h2>
    <p>Input: $\omega_{in}=\dfrac1{R_S[C_{GS}+(1+g_mR_D)C_{GD}]}$</p>
    <p>Output: $\omega_{out}=\dfrac{1}{R_D(C_{GD}+C_L)}$ (approximately)</p>
    <p>This is why a larger $g_mR_D$ pulls the input pole down: the gain-bandwidth product stays roughly constant.</p></div>
   <div class="card"><h2>Cascode and CC/CD</h2>
    <p>Cascode: the gain of $M_1$ is $\approx-1$, so the Miller factor is $2$ and the input pole moves up.</p>
    <p>Source follower: $\omega_{in}\approx\dfrac1{R_S\,[C_{GD}+C_{GS}(1-A_v)]}$. With $A_v<1$, $C_{GS}$ is largely hidden.</p>
    <p>Emitter/source degeneration reduces the gain by $\dfrac1{1+g_mR_E}$ and increases the bandwidth by the same factor.</p></div>
  </div>
  <div class="card"><h2>Low frequency (coupling capacitors)</h2>
   <p>A coupling capacitor $C_C$ with an equivalent resistance $R_{eq}$ forms a high-pass: $f_L=\dfrac1{2\pi R_{eq}C_C}$. With several capacitors the largest frequency dominates (roughly the sum: $f_L\approx f_1+f_2+\dots$).</p></div>`;
  rm(el);
}

/* ---------- Bode simulator ---------- */
const fs={A:40,p1:4,p2:6.3,z:7.5,useZ:false};
function tabSim(el){
  el.innerHTML=`<div class="card"><div class="eyebrow">Bode simulator</div><h2>Drag the poles and the zero</h2>
   ${sl('A','DC gain (dB)',0,80,1,fs.A)}${sl('p1','Pole $f_{p1}$ (log Hz)',1,8,0.02,fs.p1)}${sl('p2','Pole $f_{p2}$ (log Hz)',1,9,0.02,fs.p2)}${sl('z','Zero $f_z$ (log Hz)',1,9,0.02,fs.z)}
   <label class="chk"><input type="checkbox" id="uz"> Enable the zero</label>
   <div class="stats" id="st"></div><div id="msg"></div>
   <canvas class="plot" id="cm"></canvas><canvas class="plot" id="cp" style="margin-top:12px;height:230px"></canvas></div>`;
  rm(el);const g=id=>$('#'+id,el);g('uz').checked=fs.useZ;
  function upd(){
    fs.A=+g('A').value;fs.p1=+g('p1').value;fs.p2=+g('p2').value;fs.z=+g('z').value;fs.useZ=g('uz').checked;
    const f1=10**fs.p1,f2=10**fs.p2,fz=10**fs.z,A0=10**(fs.A/20);
    g('Ao').innerHTML=K(nt(fs.A,3)+'\\,\\mathrm{dB}');
    const fmtf=f=>f>=1e6?nt(f/1e6,3)+'\\,\\mathrm{MHz}':f>=1e3?nt(f/1e3,3)+'\\,\\mathrm{kHz}':nt(f,3)+'\\,\\mathrm{Hz}';
    g('p1o').innerHTML=K(fmtf(f1));g('p2o').innerHTML=K(fmtf(f2));g('zo').innerHTML=K(fmtf(fz));
    const mag=f=>{let m=A0/Math.hypot(1,f/f1)/Math.hypot(1,f/f2);if(fs.useZ)m*=Math.hypot(1,f/fz);return m};
    const ph=f=>{let p=-Math.atan(f/f1)-Math.atan(f/f2);if(fs.useZ)p+=Math.atan(f/fz);return p*180/Math.PI};
    const db=f=>20*Math.log10(mag(f));
    // -3 dB frequency (bisection, log scale)
    let lo=0,hi=10;const t=db(1)-3;for(let i=0;i<60;i++){const mid=(lo+hi)/2;db(10**mid)>t?lo=mid:hi=mid}
    const f3=10**lo,ugf=(()=>{let a=0,b=11;if(db(1)<0)return NaN;for(let i=0;i<60;i++){const m=(a+b)/2;db(10**m)>0?a=m:b=m}return 10**a})();
    g('st').innerHTML=stat('$-3$ dB frequency',K('f_{3dB}='+fmtf(f3)))+stat('Unity-gain frequency',isFinite(ugf)?K('f_u='+fmtf(ugf)):'-')+stat('Phase margin',isFinite(ugf)?K('PM='+nt(180+ph(ugf),3)+'^\\circ'):'-')+stat('Gain-bandwidth product',K('A_0f_{3dB}='+fmtf(A0*f3)));
    rm(g('st'));
    const ratio=Math.max(f1,f2)/Math.min(f1,f2);
    g('msg').innerHTML=`<div class="note ${ratio>=4?'g':'b'}">${ratio>=4?'<b>There is a dominant pole.</b> The poles are at least 4 times apart, so $f_{3dB}\\approx f_{p1}$.':'<b>The poles are close.</b> The dominant-pole approximation is inaccurate. The $-3$ dB frequency falls below the first pole.'}</div>`;rm(g('msg'));
    const vl=[{x:f1,color:'#34d399',label:'fp1'},{x:f2,color:'#34d399',label:'fp2',row:1}];if(fs.useZ)vl.push({x:fz,color:'#f59e0b',label:'fz',row:2});
    plot(g('cm'),{xmin:10,xmax:1e10,ymin:-40,ymax:100,ystep:20,ylabel:'|H| (dB)',curves:[{fn:db,color:'#22d3ee'}],hlines:[{y:0,color:'#f87171',label:'0 dB'},{y:fs.A-3,color:'#8b93a7',label:'-3 dB'}],vlines:vl});
    plot(g('cp'),{xmin:10,xmax:1e10,ymin:-270,ymax:90,ystep:45,ylabel:'phase (°)',curves:[{fn:ph,color:'#f59e0b'}],hlines:[{y:-180,color:'#f87171',label:'-180°'}],vlines:vl});
  }
  el.querySelectorAll('input').forEach(i=>i.oninput=upd);upd();
}

/* ---------- Problem generators ---------- */
const FGEN=[
 {id:'f1',title:'CS: Miller and 3 dB',sub:'Gain, Cin, fin, fout, dominant pole',make(){
   const gm=pick([2,4,5]),rd=pick([5,10,20]),rs=pick([1,2,5]),cgs=pick([0.1,0.2,0.3]),cgd=pick([0.02,0.04,0.05]),cl=pick([0.1,0.2,0.5]);
   const av=gm*rd,cin=cgs+(1+av)*cgd,fin=1e3/(2*Math.PI*rs*cin),cout=cgd*(1+1/av)+cl,fout=1e3/(2*Math.PI*rd*cout);
   const dom=Math.min(fin,fout);
   return{fig:CIRC.csMiller(false),text:RAW`In the common-source amplifier shown, $g_m=${gm}\,\mathrm{mS}$, $R_S=${rs}${KO}$, $R_D=${rd}${KO}$, $C_{GS}=${cgs}\,\mathrm{pF}$, $C_{GD}=${cgd}\,\mathrm{pF}$ and there is an additional load capacitance $C_L=${cl}\,\mathrm{pF}$ at the output. $\lambda=0$. Find the input and output poles with the Miller theorem.`,
    ans:[{l:RAW`|A_v|`,u:'',v:av},{l:'C_{in}',u:RAW`\mathrm{pF}`,v:cin},{l:'f_{in}',u:RAW`\mathrm{MHz}`,v:fin},{l:'C_{out}',u:RAW`\mathrm{pF}`,v:cout},{l:'f_{out}',u:RAW`\mathrm{MHz}`,v:fout},{l:'f_{3dB}\\ (\\text{dominant pole})',u:RAW`\mathrm{MHz}`,v:dom}],
    steps:[RAW`$|A_v|=g_mR_D=${gm}\cdot${rd}=\mathbf{${nt(av)}}$.`,RAW`$C_{in}=C_{GS}+(1+|A_v|)C_{GD}=${cgs}+${nt(1+av)}\cdot${cgd}=\mathbf{${nt(cin)}\,\mathrm{pF}}$.`,RAW`$f_{in}=\dfrac1{2\pi R_SC_{in}}=\mathbf{${nt(fin)}\,\mathrm{MHz}}$.`,
     RAW`At the output $C_{GD}$ looks $\left(1+\dfrac1{|A_v|}\right)$ times larger: $C_{out}=${cgd}\,(1+\tfrac1{${nt(av)}})+${cl}=\mathbf{${nt(cout)}\,\mathrm{pF}}$, $f_{out}=\dfrac1{2\pi R_DC_{out}}=\mathbf{${nt(fout)}\,\mathrm{MHz}}$.`,RAW`Whichever is lower dominates: $f_{3dB}\approx\min(f_{in},f_{out})=\mathbf{${nt(dom)}\,\mathrm{MHz}}$.`]}}},
 {id:'f2',title:'Bandwidth with a cascode',sub:'Miller factor 2: gain-bandwidth trade-off',make(){
   const gm=pick([2,4,5]),rd=pick([5,10,20]),rs=pick([1,2,5]),cgs=pick([0.1,0.2,0.3]),cgd=pick([0.02,0.04,0.05]);
   const av=gm*rd,c1=cgs+(1+av)*cgd,c2=cgs+2*cgd,f1=1e3/(2*Math.PI*rs*c1),f2=1e3/(2*Math.PI*rs*c2);
   return{fig:CIRC.csMiller(false),fig2:CIRC.csMiller(true),text:RAW`The CS amplifier at the top is replaced by the cascode at the bottom ($M_1$, $M_2$ identical, $g_{m1}=g_{m2}=${gm}\,\mathrm{mS}$). $R_S=${rs}${KO}$, $R_D=${rd}${KO}$, $C_{GS}=${cgs}\,\mathrm{pF}$, $C_{GD}=${cgd}\,\mathrm{pF}$. Compute only the input pole. The DC gain of the cascode is about the same ($r_o$ neglected).`,
    ans:[{l:RAW`f_{in}\ (\text{CS})`,u:RAW`\mathrm{MHz}`,v:f1},{l:RAW`f_{in}\ (\text{cascode})`,u:RAW`\mathrm{MHz}`,v:f2},{l:RAW`f_{casc}/f_{CS}`,u:'',v:f2/f1},{l:RAW`\text{GBW}\ (\text{CS})=|A_v|f_{in}`,u:RAW`\mathrm{MHz}`,v:av*f1},{l:RAW`\text{GBW}\ (\text{cascode})`,u:RAW`\mathrm{MHz}`,v:av*f2}],
    steps:[RAW`CS: $C_{in}=C_{GS}+(1+g_mR_D)C_{GD}=\mathbf{${nt(c1)}\,\mathrm{pF}}$, $f_{in}=\dfrac1{2\pi R_SC_{in}}=\mathbf{${nt(f1)}\,\mathrm{MHz}}$.`,RAW`Cascode: the load of $M_1$ is $1/g_{m2}$, so $|A_{v1}|=g_{m1}/g_{m2}=1$ and the Miller factor is $2$: $C_{in}=C_{GS}+2C_{GD}=\mathbf{${nt(c2)}\,\mathrm{pF}}$, $f_{in}=\mathbf{${nt(f2)}\,\mathrm{MHz}}$.`,RAW`Ratio: $f_{casc}/f_{CS}=\mathbf{${nt(f2/f1)}}$.`,RAW`The gain is the same ($|A_v|=${nt(av)}$), so the GBW grows by the same ratio: $${nt(av*f1)}\to${nt(av*f2)}\,\mathrm{MHz}$.`]}}},
 {id:'f3',title:'Source follower bandwidth',sub:'Av, input capacitance, bootstrapping',make(){
   const gm=pick([2,4,5]),rl=pick([2,5,10]),rs=pick([5,10,20]),cgs=pick([0.2,0.3,0.4]),cgd=pick([0.03,0.05]);
   const av=gm*rl/(1+gm*rl),cin=cgd+cgs*(1-av),f=1e3/(2*Math.PI*rs*cin),fnoboot=1e3/(2*Math.PI*rs*(cgd+cgs));
   return{fig:null,text:RAW`A source follower has $g_m=${gm}\,\mathrm{mS}$, $R_L=${rl}${KO}$ ($\lambda=0$, $\gamma=0$), source resistance $R_S=${rs}${KO}$, $C_{GS}=${cgs}\,\mathrm{pF}$, $C_{GD}=${cgd}\,\mathrm{pF}$. Since $C_{GS}$ is connected to the source it sees a Miller-like effect: at the input $C_{GS}$ is scaled by $(1-A_v)$.`,
    ans:[{l:'A_v',u:'',v:av},{l:'C_{in}',u:RAW`\mathrm{pF}`,v:cin},{l:'f_{in}',u:RAW`\mathrm{MHz}`,v:f},{l:RAW`f_{in}\ (\text{if }C_{GS}\text{ were fully visible})`,u:RAW`\mathrm{MHz}`,v:fnoboot}],
    steps:[RAW`$A_v=\dfrac{g_mR_L}{1+g_mR_L}=\dfrac{${nt(gm*rl)}}{${nt(1+gm*rl)}}=\mathbf{${nt(av)}}$.`,RAW`$C_{in}=C_{GD}+C_{GS}(1-A_v)=${cgd}+${cgs}\cdot${nt(1-av)}=\mathbf{${nt(cin)}\,\mathrm{pF}}$. The voltage difference across $C_{GS}$ stays small, so the capacitor is largely hidden (bootstrapping).`,RAW`$f_{in}=\dfrac1{2\pi R_SC_{in}}=\mathbf{${nt(f)}\,\mathrm{MHz}}$.`,RAW`Comparison: if $C_{GS}$ were fully visible, $f=\mathbf{${nt(fnoboot)}\,\mathrm{MHz}}$.`]}}},
 {id:'f4',title:'Coupling capacitors (low cutoff)',sub:'High-pass poles from CC and CE',make(){
   const rs=pick([1,2,5]),rin=pick([5,10,20]),c1=pick([0.1,0.47,1]),rl=pick([5,10]),ro=pick([2,5]),c2=pick([0.1,0.47,1]);
   const r1=rs+rin,r2=ro+rl;
   const fa=1e3/(2*Math.PI*r1*c1),fb=1e3/(2*Math.PI*r2*c2),fl=fa+fb;
   return{fig:null,text:RAW`In a two-stage amplifier the input coupling capacitor $C_1=${c1}\,\mu\mathrm{F}$ sits between the source resistance $R_S=${rs}${KO}$ and the amplifier input resistance $R_{in}=${rin}${KO}$, and the output coupling capacitor $C_2=${c2}\,\mu\mathrm{F}$ sits between the output resistance $R_o=${ro}${KO}$ and the load $R_L=${rl}${KO}$. Find the lower cutoff frequency.`,
    ans:[{l:'f_{L1}',u:RAW`\mathrm{Hz}`,v:fa},{l:'f_{L2}',u:RAW`\mathrm{Hz}`,v:fb},{l:'f_L\\approx f_{L1}+f_{L2}',u:RAW`\mathrm{Hz}`,v:fl}],
    steps:[RAW`The resistance seen by $C_1$ is $R_S+R_{in}=${nt(r1)}${KO}$: $f_{L1}=\dfrac1{2\pi(R_S+R_{in})C_1}=\mathbf{${nt(fa)}\,\mathrm{Hz}}$.`,RAW`For $C_2$ it is $R_o+R_L=${nt(r2)}${KO}$: $f_{L2}=\mathbf{${nt(fb)}\,\mathrm{Hz}}$.`,RAW`If the poles are close, the lower cutoff is approximately the sum: $f_L\approx f_{L1}+f_{L2}=\mathbf{${nt(fl)}\,\mathrm{Hz}}$.`]}}},
 {id:'f5',title:'Sketch the Bode plot, find 3 dB',sub:'Poles, zeros and GBW',make(){
   const a0=pick([100,200,500,1000]),p1=pick([1e3,2e3,5e3,1e4]),r=pick([20,50,100]),p2=p1*r;
   const gbw=a0*p1;
   // exact unity-gain frequency of the two-pole response
   const x=(-(p1*p1+p2*p2)+Math.sqrt((p1*p1-p2*p2)**2+4*(a0*p1*p2)**2))/2,fu=Math.sqrt(x),ph=-(Math.atan(fu/p1)+Math.atan(fu/p2))*180/Math.PI;
   const adb=20*Math.log10(a0);
   return{fig:null,text:RAW`The gain of an amplifier is $H(s)=\dfrac{${a0}}{(1+s/\omega_{p1})(1+s/\omega_{p2})}$ with $f_{p1}=${p1/1e3}\,\mathrm{kHz}$ and $f_{p2}=${p2/1e3}\,\mathrm{kHz}$. Use the dominant-pole approximation for $f_{3dB}$, but find the unity-gain frequency $f_u$ from the full two-pole magnitude.`,
    ans:[{l:'A_0',u:RAW`\mathrm{dB}`,v:adb},{l:RAW`f_{3dB}\approx f_{p1}`,u:RAW`\mathrm{kHz}`,v:p1/1e3},{l:RAW`\text{GBW}=A_0f_{p1}`,u:RAW`\mathrm{MHz}`,v:gbw/1e6},{l:RAW`f_{p2}/f_{p1}`,u:'',v:r},{l:'f_u',u:RAW`\mathrm{MHz}`,v:fu/1e6},{l:RAW`\text{Phase}\ (f=f_u)`,u:RAW`{}^\circ`,v:ph}],
    steps:[RAW`$A_0=20\log_{10}${a0}=\mathbf{${nt(adb)}\,\mathrm{dB}}$.`,RAW`$f_{p2}/f_{p1}=${r}\ge4$, so the dominant-pole approximation holds: $f_{3dB}\approx f_{p1}=\mathbf{${nt(p1/1e3)}\,\mathrm{kHz}}$.`,RAW`Gain-bandwidth product $A_0f_{p1}=${a0}\cdot${p1/1e3}\,\mathrm{kHz}=\mathbf{${nt(gbw/1e6)}\,\mathrm{MHz}}$. <b>Trap:</b> $f_u\approx\mathrm{GBW}$ holds only if the GBW lies below $f_{p2}$. Here it is ${gbw>p2?'above':'at'} $f_{p2}$, so the curve falls faster and $f_u$ is lower.`,RAW`$|H(jf_u)|=1$: $\left(1+\dfrac{f_u^2}{f_{p1}^2}\right)\left(1+\dfrac{f_u^2}{f_{p2}^2}\right)=A_0^2$, a quadratic in $f_u^2$: $f_u=\mathbf{${nt(fu/1e6)}\,\mathrm{MHz}}$.`,RAW`Phase at $f_u$: $-\arctan(f_u/f_{p1})-\arctan(f_u/f_{p2})=-${nt(Math.atan(fu/p1)*180/Math.PI)}{}^\circ-${nt(Math.atan(fu/p2)*180/Math.PI)}{}^\circ=\mathbf{${nt(ph)}{}^\circ}$.`]}}}
];
const fq={g:0,cur:null};
const FFAL=[
 {name:'RC low-pass',desc:'Pole and -3 dB point',cct:`$ 1 0.000005 10.2 50 5 50
v 112 288 112 176 0 1 1000 5 0 0 0.5
r 112 176 256 176 0 10000
c 256 176 256 288 0 1e-8 0 0.001
w 112 288 256 288 0
g 112 288 112 304 0
o 2 64 0 4099 5 0
o 1 64 0 4099 5 1`}
];
(window.POOLS=window.POOLS||[]).push({name:'Frequency Response',gens:FGEN});
const m=MODULES.find(x=>x.id==='fr');m.ready=true;
m.tabs=[['ozet','Summary',tabOzet],['sim','Bode simulator',tabSim],['soru','Problems',makeQTab(FGEN,fq)],['fal','Falstad',makeFalTab(FFAL,{i:0})]];
})();
