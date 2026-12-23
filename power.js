/* ============ POWER AMPLIFIERS MODULE ============ */
(function(){
const RAW=String.raw,KO=RAW`\,\mathrm{k}\Omega`;
const VT=0.026;

/* ---------- One circuit per class; collector/emitter of bjt(x,y) sit at x+16, y-34 / y+34 ---------- */
const diodeD=(x,y1,y2)=>{const c=(y1+y2)/2;return ln([x,y1],[x,c-8])+ln([x,c+8],[x,y2])+`<polygon points="${x-9},${c-8} ${x+9},${c-8} ${x},${c+8}" ${S}/>`+ln([x-9,c+8],[x+9,c+8])};
const railNeg=(x,y,w,l)=>ln([x-w/2,y],[x+w/2,y])+lab(x,y+16,l,'middle',70);
const load=(x0,x,y)=>dot(x0,y)+ln([x0,y],[x,y])+dot(x,y)+res(x,y,x,y+64)+gnd(x,y+64)+lab(x+14,y+34,'R_L')+ln([x,y],[x+26,y])+term(x+26,y,'v_o','r');
const PAC={
 A:()=>svg(400,300,rail(200,34,60,'V_{CC}')+ln([200,34],[200,66])+bjt(184,100)+src(80,135,'v_i')+ln([80,122],[80,100],[154,100])+gnd(80,148)+
   ln([200,134],[200,187])+load(200,300,160)+isrcD(200,200,'I_Q')+ln([200,213],[200,250])+railNeg(200,250,60,'-V_{CC}')+lab(222,100,'Q_1')),
 B:()=>svg(400,300,rail(200,34,60,'V_{CC}')+ln([200,34],[200,56])+bjt(184,90)+bjt(184,190,'pnp')+ln([200,124],[200,156])+ln([200,224],[200,250])+railNeg(200,250,60,'-V_{CC}')+
   ln([154,90],[130,90],[130,190],[154,190])+dot(130,140)+src(64,175,'v_i')+ln([64,162],[64,140],[130,140])+gnd(64,188)+load(200,300,140)+lab(222,90,'Q_N')+lab(222,190,'Q_P')),
 AB:()=>svg(460,364,rail(200,34,130,'V_{CC}')+ln([150,34],[150,55])+isrcD(150,68,'I_B')+ln([150,81],[150,118])+dot(150,118)+ln([150,118],[204,118])+
   diodeD(150,118,178)+dot(150,178)+diodeD(150,178,238)+dot(150,238)+ln([150,238],[204,238])+ln([150,238],[150,275])+isrcD(150,288,'I_B')+ln([150,301],[150,322])+railNeg(200,322,130,'-V_{CC}')+
   src(64,213,'v_i')+ln([64,200],[64,178],[150,178])+gnd(64,226)+ln([250,34],[250,84])+bjt(234,118)+bjt(234,238,'pnp')+ln([250,152],[250,204])+ln([250,272],[250,322])+load(250,350,178)+
   lab(166,148,'D_1')+lab(166,208,'D_2')+lab(272,118,'Q_N')+lab(272,238,'Q_P')),
 C:()=>svg(470,320,rail(260,34,150,'V_{CC}')+ind(200,34,200,130)+cap(260,34,260,130)+res(320,34,320,130)+ln([200,130],[366,130])+[200,260,320].map(x=>dot(x,130)).join('')+term(366,130,'v_o','r')+
   ln([200,130],[200,166])+bjt(184,200)+gnd(200,234)+src(60,235,'v_i')+ln([60,222],[60,200])+cap(60,200,130,200)+ln([130,200],[154,200])+gnd(60,248)+dot(130,200)+res(130,200,130,270)+railNeg(130,270,40,'-V_{BB}')+
   lab(214,82,'L')+lab(278,82,'C')+lab(334,82,'R_L')+lab(222,200,'Q_1')+lab(95,174,'C_B','middle',50)+lab(144,240,'R_B')),
 D:()=>svg(510,300,term(76,120,'v_i')+ln([80,120],[110,120])+term(76,160,'v_{tri}')+ln([80,160],[110,160])+opamp(110,140,false)+ln([180,140],[200,140])+dot(200,140)+ln([204,90],[200,90],[200,190],[204,190])+
   rail(250,34,60,'V_{CC}')+ln([250,34],[250,56])+pmos(234,90)+nmos(234,190)+ln([250,124],[250,156])+ln([250,224],[250,250])+railNeg(250,250,60,'-V_{CC}')+
   dot(250,140)+ind(250,140,340,140)+cap(340,140,340,204)+gnd(340,204)+load(340,410,140)+lab(295,116,'L','middle',40)+lab(358,172,'C')+lab(258,158,'v_{PWM}')+lab(262,90,'M_P')+lab(262,196,'M_N'))
};
const PACN={
 A:'The current source $I_Q$ keeps $Q_1$ on for the whole period.',
 B:'$Q_N$ drives the positive half and $Q_P$ the negative half. Both bases sit at $v_i$, so nothing conducts near zero.',
 AB:'The current sources $I_B$ keep $D_1$ and $D_2$ on, which holds the two bases about $2V_{BE}$ apart.',
 C:'$-V_{BB}$ holds $Q_1$ off except at the input peaks. The $LC$ tank is tuned to the input frequency.',
 D:'The comparator turns $v_i$ into pulses. When $v_i>v_{tri}$ its output is low, $M_P$ is on and the node is at $+V_{CC}$.'
};
const pac=k=>PAC[k]()+`<p>${PACN[k]}</p>`;
window.PAC=pac;window.PACD=PAC;

function tabOzet(el){
  el.innerHTML=RAW`
  <div class="card"><div class="eyebrow">Power amplifiers</div><h1>Efficiency, <em>heat</em> and distortion.</h1>
   <p class="lead">In an output stage power matters, not gain. Every problem asks for three things: the power delivered to the load, the power drawn from the supply and the power dissipated in the transistors.</p></div>
  <div class="card"><h2>Three quantities</h2>
   <div class="formula">$P_L=\dfrac{V_p^2}{2R_L},\qquad P_S=V_{CC}\,I_{avg},\qquad P_D=P_S-P_L,\qquad \eta=\dfrac{P_L}{P_S}$</div></div>
  <div class="grid2">
   <div class="card"><h2>Class A</h2>
    <p>The transistor conducts over the whole period. The best efficiency is $25\%$ for an emitter follower biased by an ideal current source and $50\%$ for the transformer-coupled version.</p>
    <p>$\eta_{max}=25\%$ requires $I_Q\ge V_{CC}/R_L$. With no signal the supply still draws the same power, so the efficiency is zero.</p></div>
   <div class="card"><h2>Class B (push-pull)</h2>
    <div class="formula">$\eta=\dfrac{\pi}{4}\dfrac{V_p}{V_{CC}}\ \Rightarrow\ \eta_{max}=78.5\%$</div>
    <p>$P_S=\dfrac{2V_{CC}V_p}{\pi R_L}$. Worst-case dissipation occurs at $V_p=\dfrac{2V_{CC}}{\pi}$: $P_{D,total}=\dfrac{2V_{CC}^2}{\pi^2R_L}$, half in each transistor.</p></div>
  </div>
  <div class="grid2">
   <div class="card"><h2>Class AB and crossover distortion</h2>
    <p>In class B both transistors are off for $|v_i|<V_{BE}\approx0.7\,\mathrm V$, which leaves a dead zone at the output. Two diodes (or a $V_{BE}$ multiplier) apply $V_{BB}=2V_{BE}$ so that a small $I_Q$ flows.</p>
    <p>$I_Q=I_S\,e^{V_{BE}/V_T}$ and the output resistance $r_{out}\approx\dfrac{1}{g_{m,n}+g_{m,p}}$.</p></div>
   <div class="card"><h2>Thermal calculation</h2>
    <div class="formula">$T_J=T_A+P_D\,(\theta_{JC}+\theta_{CS}+\theta_{SA})$</div>
    <p>The allowed $P_D$ for a given $T_{J,max}$ follows from this. $\theta$ is in $\mathrm{^\circ C/W}$. In class AB a temperature rise increases $I_Q$ (thermal runaway), so the bias diodes must be in thermal contact with the transistors.</p></div>
  </div>`;
  rm(el);
}

/* ---------- Simulator ---------- */
const ps={cls:'B',vp:7,q:0,ang:150,ron:0.5,fsw:250};
function lin(cv,o){
  const dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;const c=cv.getContext('2d');c.scale(dpr,dpr);
  const L=58,Rr=16,T=14,B=32,pw=W-L-Rr,ph=H-T-B,X=v=>L+(v-o.x0)/(o.x1-o.x0)*pw,Y=v=>T+(1-(v-o.y0)/(o.y1-o.y0))*ph;
  c.font='12px Inter, system-ui';c.fillStyle='#8b93a7';c.strokeStyle='#262b36';c.lineWidth=1;
  for(let i=0;i<=4;i++){const v=o.y0+(o.y1-o.y0)*i/4,y=Y(v);c.beginPath();c.moveTo(L,y);c.lineTo(L+pw,y);c.stroke();c.textAlign='right';c.fillText(+v.toFixed(2),L-8,y+4)}
  for(let i=0;i<=4;i++){const v=o.x0+(o.x1-o.x0)*i/4,x=X(v);c.beginPath();c.moveTo(x,T);c.lineTo(x,T+ph);c.stroke();c.textAlign='center';c.fillText(+v.toFixed(2),x,H-14)}
  c.textAlign='center';c.fillText(o.xl,L+pw/2,H-1);c.save();c.translate(13,T+ph/2);c.rotate(-Math.PI/2);c.fillText(o.yl,0,0);c.restore();
  c.save();c.beginPath();c.rect(L,T,pw,ph);c.clip();
  o.curves.forEach(k=>{c.strokeStyle=k.color;c.lineWidth=2.6;c.setLineDash(k.dash||[]);c.beginPath();for(let i=0;i<=500;i++){const x=o.x0+(o.x1-o.x0)*i/500,y=k.fn(x);i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y))}c.stroke();c.setLineDash([])});
  if(o.mark!=null){c.strokeStyle='#34d399';c.setLineDash([4,4]);c.beginPath();c.moveTo(X(o.mark),T);c.lineTo(X(o.mark),T+ph);c.stroke();c.setLineDash([])}
  c.restore();c.strokeStyle='#303645';c.strokeRect(L,T,pw,ph);
  let ly=T+16;c.textAlign='left';o.curves.forEach(k=>{c.fillStyle=k.color;c.fillRect(L+12,ly-8,18,4);c.fillStyle='#e6e8ee';c.fillText(k.name,L+38,ly-2);ly+=18});
}
function tabSim(el){
  const VCC=10,RL=8;
  if(ps.cls==='C'||ps.cls==='D')return tabCD(el);
  el.innerHTML=`<div class="card"><div class="eyebrow">Simulator</div><h2>$V_{CC}=10\\,\\mathrm V$, $R_L=8\\,\\Omega$ output stage</h2>
   <div class="chips" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr))">${[['A','Class A','follower with current source'],['B','Class B','push-pull, no bias'],['AB','Class AB','with a small $I_Q$'],['C','Class C','tuned load, short pulses'],['D','Class D','switching (PWM)']].map(([k,n,d])=>`<button data-k="${k}" class="${ps.cls===k?'on':''}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
   ${pac(ps.cls)}
   ${sl('vp','Output peak $V_p$ (V)',0.5,10,0.1,ps.vp)}${sl('q','Bias ($I_Q$ percent, AB)',0,100,1,ps.q)}
   <div class="stats" id="st"></div><div id="msg"></div>
   <h3 style="margin-top:18px">Input and output waveform</h3><canvas class="plot" id="cw" style="height:260px"></canvas>
   <h3 style="margin-top:18px">Efficiency curve $\\eta(V_p)$</h3><canvas class="plot" id="ce" style="height:240px"></canvas></div>`;
  rm(el);const g=id=>$('#'+id,el);
  el.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{ps.cls=b.dataset.k;tabSim(el)});
  const etaFn=(cls,vp,q)=>{
    const I=vp/RL; if(cls==='A'){const Pl=vp*vp/(2*RL),Ps=2*VCC*VCC/RL;return Pl/Ps}
    const iq=cls==='AB'?q*0.05*VCC/RL:0;const Pl=vp*vp/(2*RL),Ps=2*VCC*(2*vp/(Math.PI*RL)/2*1+iq);return Pl/(Ps||1e-9)};
  function upd(){
    ps.vp=+g('vp').value;ps.q=+g('q').value/100;const vp=ps.vp,q=ps.q;
    g('vpo').innerHTML=K(nt(vp,3)+'\\,\\mathrm V');g('qo').innerHTML=K(nt(q*100,3)+'\\%');
    const dz=ps.cls==='B'?0.7:ps.cls==='AB'?0.7*(1-q):0;
    const iq=ps.cls==='AB'?q*0.05*VCC/RL:0;
    const Pl=vp*vp/(2*RL);let Ps=ps.cls==='A'?2*VCC*VCC/RL:2*VCC*(vp/(Math.PI*RL)+iq);
    const eta=Pl/Ps,Pd=Ps-Pl;
    g('st').innerHTML=stat('Load power',K('P_L='+nt(Pl,3)+'\\,\\mathrm W'))+stat('Supply power',K('P_S='+nt(Ps,3)+'\\,\\mathrm W'))+stat('Efficiency',K('\\eta='+nt(eta*100,3)+'\\%'))+stat('Dissipated in transistors',K('P_D='+nt(Pd,3)+'\\,\\mathrm W'));rm(g('st'));
    const msgs={A:'<b>Class A:</b> the supply power is constant, independent of $V_p$. The efficiency is at most $25\\%$ (ideal full swing).',B:`<b>Class B:</b> the efficiency grows as $\\dfrac\\pi4\\dfrac{V_p}{V_{CC}}$. The waveform shows a $\\pm0.7\\,\\mathrm V$ dead zone (crossover distortion).`,AB:`<b>Class AB:</b> as the bias increases the dead zone shrinks to $${nt(dz,2)}\\,\\mathrm V$, but $I_Q=${nt(iq*1e3,3)}\\,\\mathrm{mA}$ draws power even at idle.`};
    g('msg').innerHTML=`<div class="note n">${msgs[ps.cls]}</div>`;rm(g('msg'));
    const vi=t=>vp*Math.sin(t),vo=t=>{const v=vi(t);return Math.sign(v)*Math.max(0,Math.abs(v)-dz)*1};
    lin(g('cw'),{x0:0,x1:4*Math.PI,y0:-VCC,y1:VCC,xl:'ωt (rad)',yl:'voltage (V)',curves:[{name:'input',color:'#8b93a7',dash:[5,4],fn:vi},{name:'output',color:'#22d3ee',fn:vo}]});
    lin(g('ce'),{x0:0.01,x1:10,y0:0,y1:0.85,xl:'V_p (V)',yl:'efficiency η',mark:vp,curves:[{name:'class A',color:'#f59e0b',fn:v=>etaFn('A',v,q)},{name:'class B',color:'#22d3ee',fn:v=>etaFn('B',v,q)},{name:'class AB',color:'#34d399',fn:v=>etaFn('AB',v,q)}]});
  }
  el.querySelectorAll('input').forEach(i=>i.oninput=upd);upd();
}

/* ---------- Class C and D ---------- */
const etaC=deg=>{const t=deg*Math.PI/360;return (2*t-Math.sin(2*t))/(4*(Math.sin(t)-t*Math.cos(t)))};
function tabCD(el){
  const VCC=10,RL=8,C=ps.cls==='C';
  const chips=[['A','Class A','follower with current source'],['B','Class B','push-pull, no bias'],['AB','Class AB','with a small $I_Q$'],['C','Class C','tuned load, short pulses'],['D','Class D','switching (PWM)']];
  el.innerHTML=`<div class="card"><div class="eyebrow">Simulator</div><h2>$V_{CC}=10\\,\\mathrm V$, $R_L=8\\,\\Omega$ output stage</h2>
   <div class="chips" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr))">${chips.map(([k,n,d])=>`<button data-k="${k}" class="${ps.cls===k?'on':''}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
   ${pac(ps.cls)}
   ${C?sl('ang','Conduction angle (degrees)',30,360,5,ps.ang):sl('vp','Output peak $V_p$ (V)',0.5,9.5,0.1,Math.min(ps.vp,9.5))+sl('ron','Switch $R_{on}$ ($\\Omega$)',0,2,0.05,ps.ron)+sl('fsw','Switching frequency (kHz)',50,1000,10,ps.fsw)}
   <div class="stats" id="st"></div><div id="msg"></div>
   <h3 style="margin-top:18px">${C?'Collector current and tank voltage (normalized)':'PWM switching node and filtered output'}</h3><canvas class="plot" id="cw" style="height:260px"></canvas>
   <h3 style="margin-top:18px">${C?'Maximum efficiency versus conduction angle':'Efficiency versus output peak'}</h3><canvas class="plot" id="ce" style="height:240px"></canvas></div>`;
  rm(el);const g=id=>$('#'+id,el);
  el.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{ps.cls=b.dataset.k;tabSim(el)});
  const show=(id,v,u)=>{g(id+'o').innerHTML=K(nt(v,3)+u)};
  function updC(){
    ps.ang=+g('ang').value;show('ang',ps.ang,'{}^\\circ');
    const th=ps.ang*Math.PI/360,eta=etaC(ps.ang),Pl=VCC*VCC/(2*RL);
    g('st').innerHTML=stat('Load power (full swing)',K('P_L='+nt(Pl,3)+'\\,\\mathrm W'))+stat('Supply power',K('P_S='+nt(Pl/eta,3)+'\\,\\mathrm W'))+stat('Efficiency',K('\\eta='+nt(eta*100,3)+'\\%'))+stat('Operating class',ps.ang>=360?'A':ps.ang>180?'AB':ps.ang==180?'B':'C');rm(g('st'));
    g('msg').innerHTML='<div class="note n"><b>Class C:</b> the transistor conducts for less than half a period, so current flows only when the collector voltage is low. A tuned LC load restores the sine, which is why class C is used for RF at one frequency, not for audio. A smaller angle raises efficiency but needs a larger current peak.</div>';rm(g('msg'));
    const i=t=>Math.max(0,(Math.cos(t)-Math.cos(th))/(1-Math.cos(th)));
    lin(g('cw'),{x0:-2*Math.PI,x1:2*Math.PI,y0:-1,y1:1,xl:'ωt (rad)',yl:'normalized',curves:[{name:'collector current',color:'#f59e0b',fn:i},{name:'tank voltage (ac)',color:'#22d3ee',fn:t=>-Math.cos(t)}]});
    lin(g('ce'),{x0:30,x1:360,y0:0.4,y1:1,xl:'conduction angle (deg)',yl:'efficiency η',mark:ps.ang,curves:[{name:'η max',color:'#22d3ee',fn:etaC}]});
  }
  function updD(){
    ps.vp=+g('vp').value;ps.ron=+g('ron').value;ps.fsw=+g('fsw').value;
    show('vp',ps.vp,'\\,\\mathrm V');show('ron',ps.ron,'\\,\\Omega');show('fsw',ps.fsw,'\\,\\mathrm{kHz}');
    const Csw=1e-9,parts=v=>{const Pl=v*v/(2*RL),Pc=Pl*ps.ron/RL,Pw=Csw*(2*VCC)**2*ps.fsw*1e3;return{Pl,Pc,Pw}};
    const p=parts(ps.vp),eta=p.Pl/(p.Pl+p.Pc+p.Pw);
    g('st').innerHTML=stat('Load power',K('P_L='+nt(p.Pl,3)+'\\,\\mathrm W'))+stat('Conduction loss',K(nt(p.Pc,3)+'\\,\\mathrm W'))+stat('Switching loss',K(nt(p.Pw,3)+'\\,\\mathrm W'))+stat('Efficiency',K('\\eta='+nt(eta*100,3)+'\\%'));rm(g('st'));
    g('msg').innerHTML='<div class="note n"><b>Class D:</b> the transistors are switches, either fully on or fully off, so ideally none of them holds voltage and current together. The duty cycle follows the input and an LC low-pass filter recovers it. Losses come from $R_{on}$ and from charging the node capacitance ($C=1\\,\\mathrm{nF}$) at every cycle.</div>';rm(g('msg'));
    const vo=t=>ps.vp*Math.sin(t),tri=t=>{const x=(t/(2*Math.PI)*20)%1;return 4*Math.abs(x-.5)-1},pwm=t=>vo(t)/VCC>tri(t)?VCC:-VCC;
    lin(g('cw'),{x0:0,x1:2*Math.PI,y0:-VCC*1.2,y1:VCC*1.2,xl:'ωt (rad)',yl:'voltage (V)',curves:[{name:'PWM node',color:'#8b93a7',fn:pwm},{name:'filtered output',color:'#22d3ee',fn:vo}]});
    lin(g('ce'),{x0:0.5,x1:9.5,y0:0,y1:1,xl:'V_p (V)',yl:'efficiency η',mark:ps.vp,curves:[{name:'class D',color:'#22d3ee',fn:v=>{const q=parts(v);return q.Pl/(q.Pl+q.Pc+q.Pw)}},{name:'class B',color:'#f59e0b',fn:v=>Math.PI*v/(4*VCC)}]});
  }
  el.querySelectorAll('input').forEach(i=>i.oninput=C?updC:updD);(C?updC:updD)();
}

/* ---------- Problems ---------- */
const PGEN=[
 {id:'p1',title:'Class A emitter follower',sub:'Current-source bias: PL, PS, efficiency, PD',make(){
   const vcc=pick([10,12,15]),rl=pick([8,10,16,50]),k=pick([1,1.5,2]),iq=k*vcc/rl*1e3; // mA
   const vp=Math.min(vcc-0.2,iq*1e-3*rl),pl=vp*vp/(2*rl),ps=2*vcc*iq*1e-3,eta=pl/ps;
   return{fig:null,text:RAW`A class A emitter follower powered from $\pm${vcc}\,\mathrm V$ drives $R_L=${rl}\,\Omega$ and is biased by a current source ($I_Q=${nt(iq)}\,\mathrm{mA}$). The output swings as far as possible while keeping $V_{CE,sat}=0.2\,\mathrm V$ of headroom. Find the maximum output peak, the load power and the efficiency.`,
    ans:[{l:'V_{p,max}',u:RAW`\mathrm V`,v:vp},{l:'P_L',u:RAW`\mathrm W`,v:pl},{l:'P_S',u:RAW`\mathrm W`,v:ps},{l:RAW`\eta`,u:RAW`\%`,v:eta*100},{l:'P_D',u:RAW`\mathrm W`,v:ps-pl}],
    steps:[RAW`The positive peak is limited to $V_{CC}-V_{CE,sat}=${nt(vcc-0.2)}\,\mathrm V$ and the negative peak by the current source: $I_QR_L=${nt(iq*1e-3*rl)}\,\mathrm V$. The smaller one: $V_p=\mathbf{${nt(vp)}\,V}$.`,RAW`$P_L=\dfrac{V_p^2}{2R_L}=\mathbf{${nt(pl)}\,W}$.`,RAW`The supplies draw a constant current: $P_S=2V_{CC}I_Q=\mathbf{${nt(ps)}\,W}$.`,RAW`$\eta=P_L/P_S=\mathbf{${nt(eta*100)}\,\%}$ and $P_D=P_S-P_L=\mathbf{${nt(ps-pl)}\,W}$. If $I_Q$ is larger than necessary the efficiency drops.`]}}},
 {id:'p2',title:'Class B push-pull',sub:'Efficiency, worst-case dissipation, Vp',make(){
   const vcc=pick([10,12,15,18]),rl=pick([4,8,16]),fr=pick([0.5,0.7,0.9]),vp=+(vcc*fr).toFixed(2);
   const pl=vp*vp/(2*rl),ps=2*vcc*vp/(Math.PI*rl),eta=pl/ps,vpw=2*vcc/Math.PI,pdmax=2*vcc*vcc/(Math.PI*Math.PI*rl);
   return{fig:null,text:RAW`An ideal class B push-pull output stage with $\pm${vcc}\,\mathrm V$ supplies drives $R_L=${rl}\,\Omega$ with a sine of peak $V_p=${nt(vp)}\,\mathrm V$. Assume $V_{CE,sat}=0$ and neglect crossover distortion.`,
    ans:[{l:'P_L',u:RAW`\mathrm W`,v:pl},{l:'P_S',u:RAW`\mathrm W`,v:ps},{l:RAW`\eta`,u:RAW`\%`,v:eta*100},{l:RAW`P_{D,\text{each transistor}}`,u:RAW`\mathrm W`,v:(ps-pl)/2},{l:RAW`V_p\ (\text{max}\ P_D)`,u:RAW`\mathrm V`,v:vpw},{l:RAW`P_{D,\text{total,max}}`,u:RAW`\mathrm W`,v:pdmax}],
    steps:[RAW`$P_L=\dfrac{V_p^2}{2R_L}=\mathbf{${nt(pl)}\,W}$.`,RAW`Each transistor conducts half a period, with average current $V_p/(\pi R_L)$: $P_S=2V_{CC}\dfrac{V_p}{\pi R_L}=\mathbf{${nt(ps)}\,W}$.`,RAW`$\eta=\dfrac{\pi V_p}{4V_{CC}}=\mathbf{${nt(eta*100)}\,\%}$. Per transistor $P_D=\dfrac{P_S-P_L}{2}=\mathbf{${nt((ps-pl)/2)}\,W}$.`,RAW`$P_D(V_p)=\dfrac{2V_{CC}V_p}{\pi R_L}-\dfrac{V_p^2}{2R_L}$ has zero derivative at: $V_p=\dfrac{2V_{CC}}\pi=\mathbf{${nt(vpw)}\,V}$ and $P_{D,max}=\dfrac{2V_{CC}^2}{\pi^2R_L}=\mathbf{${nt(pdmax)}\,W}$. This is worse than at full power ($V_p=V_{CC}$).`]}}},
 {id:'p3',title:'Class AB bias',sub:'IQ, VBB, rout, idle power',make(){
   const vcc=pick([10,12,15]),iq=pick([1,2,5,10]),is_=pick([1e-14,2e-14]),rl=pick([8,16]);
   const vbe=VT*Math.log(iq*1e-3/is_),vbb=2*vbe,gm=iq*1e-3/VT,rout=1/(2*gm),ps=2*vcc*iq*1e-3;
   return{fig:null,text:RAW`In a class AB output stage the npn and pnp transistors (identical) have $I_S=${is_.toExponential(0).replace('e-',String.raw`\times10^{-`)+'}'}\,\mathrm A$ and $V_T=26\,\mathrm{mV}$. At idle each transistor must carry $I_Q=${iq}\,\mathrm{mA}$ and the supply is $\pm${vcc}\,\mathrm V$.`,
    ans:[{l:'V_{BE}',u:RAW`\mathrm V`,v:vbe},{l:'V_{BB}',u:RAW`\mathrm V`,v:vbb},{l:'g_m\\ (\\text{each})',u:RAW`\mathrm{mS}`,v:iq/0.026},{l:RAW`r_{out}\approx\dfrac1{g_{m,n}+g_{m,p}}`,u:RAW`\Omega`,v:rout},{l:RAW`P_{S,\text{idle}}`,u:RAW`\mathrm{mW}`,v:ps*1e3}],
    steps:[RAW`$V_{BE}=V_T\ln\dfrac{I_Q}{I_S}=0.026\ln\dfrac{${iq}\times10^{-3}}{${nt(is_)}}=\mathbf{${nt(vbe)}\,V}$.`,RAW`The voltage between the two bases is two $V_{BE}$: $V_{BB}=2V_{BE}=\mathbf{${nt(vbb)}\,V}$ (two diodes or a $V_{BE}$ multiplier).`,RAW`$g_m=\dfrac{I_Q}{V_T}=\mathbf{${nt(iq/0.026)}\,\mathrm{mS}}$. For small signals the two transistors act in parallel: $r_{out}=\dfrac{1}{2g_m}=\mathbf{${nt(rout)}\,\Omega}$ (much smaller than the load).`,RAW`Idle supply power: $P_S=2V_{CC}I_Q=\mathbf{${nt(ps*1e3)}\,\mathrm{mW}}$ (it was zero in class B, this is the price).`]}}},
 {id:'p4',title:'Transformer-coupled class A',sub:'RL\', ICQ, PL,max, 50% efficiency',make(){
   const vcc=pick([10,12,24]),rl=pick([4,8,16]),n=pick([2,3,4,5]);
   const rlp=n*n*rl,icq=vcc/rlp*1e3,pl=vcc*vcc/(2*rlp),ps=vcc*icq*1e-3;
   return{fig:null,text:RAW`In a class A amplifier an ideal transformer (turns ratio $n:1$, with $n$ times more turns on the primary) couples $R_L=${rl}\,\Omega$ to the collector, with $n=${n}$ and $V_{CC}=${vcc}\,\mathrm V$. The collector can swing $\pm V_{CC}$ around $V_{CC}$ and the transistor is lossless.`,
    ans:[{l:RAW`R_L'`,u:RAW`\Omega`,v:rlp},{l:'I_{CQ}',u:RAW`\mathrm{mA}`,v:icq},{l:'P_{L,max}',u:RAW`\mathrm W`,v:pl},{l:'P_S',u:RAW`\mathrm W`,v:ps},{l:RAW`\eta`,u:RAW`\%`,v:pl/ps*100}],
    steps:[RAW`Reflected load $R_L'=n^2R_L=${n*n}\cdot${rl}=\mathbf{${nt(rlp)}\,\Omega}$.`,RAW`Since the swing is $\pm V_{CC}$, $I_{CQ}=\dfrac{V_{CC}}{R_L'}=\mathbf{${nt(icq)}\,\mathrm{mA}}$.`,RAW`$P_{L,max}=\dfrac{V_{CC}^2}{2R_L'}=\mathbf{${nt(pl)}\,W}$, $P_S=V_{CC}I_{CQ}=\mathbf{${nt(ps)}\,W}$.`,RAW`$\eta=50\,\%$. Thanks to the transformer the DC current flows in the primary and not in the load resistor, so it is twice as good as a resistive load.`]}}},
 {id:'p5',title:'Thermal calculation',sub:'Tj, allowed PD, heat sink',make(){
   const ta=pick([25,40,50]),tj=pick([150,175]),pd=pick([5,10,20]),thjc=pick([1,1.5,2.5]),thcs=pick([0.3,0.5]),thsa=pick([1,2,3]);
   const tot=thjc+thcs+thsa,tjv=ta+pd*tot,pdmax=(tj-ta)/tot,tcase=ta+pd*(thcs+thsa),tsink=ta+pd*thsa;
   const need=(tj-ta)/pd-thjc-thcs;
   return{fig:null,text:RAW`A power transistor has $\theta_{JC}=${thjc}\,{}^\circ\mathrm{C/W}$, insulating pad $\theta_{CS}=${thcs}\,{}^\circ\mathrm{C/W}$, heat sink $\theta_{SA}=${thsa}\,{}^\circ\mathrm{C/W}$. Ambient $T_A=${ta}\,{}^\circ\mathrm C$, $T_{J,max}=${tj}\,{}^\circ\mathrm C$ and $P_D=${pd}\,\mathrm W$.`,
    ans:[{l:RAW`T_J`,u:RAW`{}^\circ\mathrm C`,v:tjv},{l:'T_{case}',u:RAW`{}^\circ\mathrm C`,v:tcase},{l:'T_{sink}',u:RAW`{}^\circ\mathrm C`,v:tsink},{l:'P_{D,max}',u:RAW`\mathrm W`,v:pdmax},{l:RAW`\theta_{SA,max}\ (\text{for this}\ P_D)`,u:RAW`{}^\circ\mathrm{C/W}`,v:need}],
    steps:[RAW`$\theta_{total}=${thjc}+${thcs}+${thsa}=${nt(tot)}\,{}^\circ\mathrm{C/W}$ and $T_J=T_A+P_D\theta_{total}=\mathbf{${nt(tjv)}\,{}^\circ C}$.`,RAW`Case: $T_C=T_A+P_D(\theta_{CS}+\theta_{SA})=\mathbf{${nt(tcase)}\,{}^\circ C}$. Heat sink: $T_S=T_A+P_D\theta_{SA}=\mathbf{${nt(tsink)}\,{}^\circ C}$.`,RAW`Allowed power: $P_{D,max}=\dfrac{T_{J,max}-T_A}{\theta_{total}}=\mathbf{${nt(pdmax)}\,W}$.`,RAW`Required heat sink for the given $P_D$: $\theta_{SA}\le\dfrac{T_{J,max}-T_A}{P_D}-\theta_{JC}-\theta_{CS}=\mathbf{${nt(need)}\,{}^\circ C/W}$.`]}}}
];
const pq={g:0,cur:null};
(window.POOLS=window.POOLS||[]).push({name:'Power Amplifiers',gens:PGEN});
const m=MODULES.find(x=>x.id==='pa');m.ready=true;
m.tabs=[['ozet','Summary',tabOzet],['sim','Class A to D simulator',tabSim],['soru','Problems',makeQTab(PGEN,pq)]];
})();
