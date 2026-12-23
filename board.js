/* ============ problem types that follow the lectures: poles by inspection, fT, load change, transistor feedback ============ */
(function(){
const RAW=String.raw;
const A=(l,v,u='')=>({l,v,u});
const kO=RAW`\mathrm{k\Omega}`,Om=RAW`\Omega`,mS=RAW`\mathrm{mS}`,MHz=RAW`\mathrm{MHz}`,fF=RAW`\mathrm{fF}`,PC=RAW`\%`;
const addPool=(name,gens)=>window.POOLS.find(x=>x.name===name).gens.push(...gens);
const KN=RAW`<p class="score">Lecture notation: $K$ is the feedback factor that the books call $\beta$.</p>`;

/* ---------- circuits ---------- */
const DRAW={
 /* common gate whose gate is driven by a divider from the output */
 cgdiv(){return ln([140,22],[180,22])+lab(160,8,'V_{DD}','middle')+res(160,22,160,66)+ln([160,66],[160,96])+dot(160,80)+ln([160,80],[330,80])+lab(340,80,'V_o')+
   mirrorX(176,nmos(176,130))+dot(270,80)+res(270,80,270,130)+dot(270,130)+ln([206,130],[270,130])+res(270,130,270,190)+gnd(270,190)+
   ln([160,164],[160,180],[70,180],[70,191])+src(70,204,'V_s')+ln([70,217],[70,228])+gnd(70,228)+
   lab(146,44,'R_D','end',50)+lab(288,105,'R_1')+lab(288,160,'R_2')+lab(140,130,'M_1','end',40)},
 /* two-stage amplifier, divider returns to the source of M1 */
 twoStage(){return ln([124,22],[302,22])+lab(213,8,'V_{DD}','middle')+res(146,22,146,70)+ln([146,70],[146,116])+dot(146,92)+ln([146,92],[234,92])+
   nmos(130,150)+pmos(264,92)+ln([280,22],[280,58])+ln([280,126],[280,150])+dot(280,140)+ln([280,140],[340,140])+lab(350,140,'V_o')+
   res(280,150,280,196)+dot(280,196)+res(280,196,280,242)+gnd(280,242)+ln([280,196],[146,196],[146,184])+
   src(66,176,'V_s')+ln([66,163],[66,150],[100,150])+ln([66,189],[66,200])+gnd(66,200)+
   lab(132,46,'R_D','end',50)+lab(298,174,'R_2')+lab(298,222,'R_1')+lab(168,150,'M_1','start',40)+lab(302,92,'M_2','start',40)},
 /* CS + source follower, RF from the output to the input node */
 tia(){return ln([144,22],[288,22])+lab(216,8,'V_{DD}','middle')+res(166,22,166,70)+ln([166,70],[166,116])+dot(166,92)+ln([166,92],[220,92])+
   nmos(150,150)+gnd(166,184)+nmos(250,92)+ln([266,22],[266,58])+ln([266,126],[266,150])+dot(266,140)+ln([266,140],[340,140])+lab(350,140,'V_o')+res(266,150,266,200)+gnd(266,200)+
   dot(312,140)+ln([312,140],[312,240])+res(312,240,100,240)+ln([100,240],[100,150])+dot(100,150)+
   isrc(56,180,'I_s')+ln([56,167],[56,150],[120,150])+ln([56,193],[56,204])+gnd(56,204)+
   lab(152,46,'R_D','end',50)+lab(206,220,'R_F','middle',50)+lab(282,176,'R_S')+lab(188,150,'M_1','start',40)+lab(288,92,'M_2','start',40)},
 /* op-amp driving an NMOS, sense resistor in the source */
 vi(){return opamp(130,110,true)+ln([200,110],[220,110])+nmos(250,110)+ln([244,22],[288,22])+lab(266,8,'V_{DD}','middle')+res(266,22,266,72)+ln([266,72],[266,76])+
   ln([266,144],[266,160])+dot(266,160)+res(266,160,266,210)+gnd(266,210)+ln([266,160],[110,160],[110,130],[130,130])+
   src(66,112,'V_s')+ln([66,99],[66,90],[130,90])+ln([66,125],[66,190])+gnd(66,190)+
   lab(284,46,'R_L')+lab(284,186,'R')+lab(290,110,'M_1','start',40)+flowDown(330,34,66,'I_o',10)},
 /* two CS stages, RF from the source of M2 to the input node */
 shser(){return ln([124,22],[280,22])+lab(202,8,'V_{DD}','middle')+res(146,22,146,70)+ln([146,70],[146,116])+dot(146,104)+ln([146,104],[210,104])+
   nmos(130,150)+gnd(146,184)+nmos(240,104)+res(256,22,256,70)+ln([256,138],[256,150])+dot(256,150)+res(256,150,256,200)+gnd(256,200)+
   ln([256,150],[312,150],[312,240])+res(312,240,90,240)+ln([90,240],[90,150])+dot(90,150)+
   isrc(50,180,'I_s')+ln([50,167],[50,150],[100,150])+ln([50,193],[50,204])+gnd(50,204)+
   lab(132,46,'R_D','end',50)+lab(274,46,'R_L')+lab(200,220,'R_F','middle',50)+lab(272,176,'R_S')+lab(168,150,'M_1','start',40)+lab(280,104,'M_2','start',40)+flowDown(324,34,66,'I_o',10)},
 /* source follower */
 follower(){return ln([194,40],[238,40])+lab(216,26,'V_{DD}','middle')+ln([216,40],[216,76])+nmos(200,110)+ln([216,144],[216,160])+dot(216,156)+ln([216,156],[300,156])+lab(310,156,'V_o')+
   res(216,160,216,210)+gnd(216,210)+src(80,140,'V_s')+ln([80,127],[80,110],[170,110])+ln([80,153],[80,200])+gnd(80,200)+lab(234,186,'R_S')+lab(238,110,'M_1','start',40)}
};
CIRCUITS.push(
 {id:'cgdiv',name:'Common gate with a gate divider',w:400,h:245,draw:DRAW.cgdiv,samp:'V',mix:'series',type:'voltage amplifier',
  why:RAW`$R_1$–$R_2$ sit across the output: with $V_o=0$ the gate voltage is zero, so this is <b>voltage sampling</b>. $V_f=V_o\dfrac{R_2}{R_1+R_2}$ goes to the <b>gate</b> while the source $V_s$ drives the <b>source</b> terminal. They meet only through $v_{gs}=V_f-V_s$ (a KVL loop), so it is <b>series mixing</b>. Closed loop: $\dfrac{V_o}{V_s}=\dfrac{g_mR_D}{1+Kg_mR_D}$.`},
 {id:'two',name:'Two-stage amplifier (NMOS, then PMOS)',w:400,h:262,draw:DRAW.twoStage,samp:'V',mix:'series',type:'voltage amplifier',
  why:RAW`The divider is connected directly to $V_o$, so shorting the output kills the feedback: <b>voltage sampling</b>. It returns to the <b>source</b> of $M_1$ while the signal drives its gate, so $v_{gs1}=V_s-V_f$: <b>series mixing</b>. $K=\dfrac{R_1}{R_1+R_2}$. Polarity check: $V_o\uparrow$, $v_{gs1}\downarrow$, drain of $M_1\uparrow$, $M_2$ weaker, $V_o\downarrow$.`},
 {id:'tia',name:'CS stage with a follower and $R_F$',w:400,h:262,draw:DRAW.tia,samp:'V',mix:'shunt',type:'transresistance amplifier',
  why:RAW`$R_F$ starts at the output node, so $V_o=0$ removes the feedback signal: <b>voltage sampling</b>. It ends on the same node as $I_s$ and adds a <b>current</b> there (KCL): <b>shunt mixing</b>. $K=-\dfrac1{R_F}$ and ideally $V_o=-I_sR_F$. The follower only lowers the output resistance.`},
 {id:'vinmos',name:'Op-amp with an NMOS output device',w:400,h:245,draw:DRAW.vi,samp:'I',mix:'series',type:'transconductance amplifier',
  why:RAW`The output is the drain current $I_o$ through $R_L$. Shorting $R_L$ does not stop $I_o$ from flowing through $R$, so the feedback stays: <b>current sampling</b>. $V_f=I_oR$ goes to the other op-amp input: <b>series mixing</b>. Ideally $I_o=\dfrac{V_s}{R}$. Trap: the wire from $R$ to the op-amp senses a voltage, but that voltage represents a current.`},
 {id:'shser',name:'Two CS stages, $R_F$ from the second source',w:400,h:262,draw:DRAW.shser,samp:'I',mix:'shunt',type:'current amplifier',
  why:RAW`$R_F$ starts at the <b>source</b> of $M_2$, not at the drain where the load is. Shorting $R_L$ does not stop $I_o$, so this is <b>current sampling</b>. It returns a current to the gate node of $M_1$ where $I_s$ enters: <b>shunt mixing</b>. $|K|=\dfrac{R_S}{R_S+R_F}$, so ideally $\left|\dfrac{I_o}{I_s}\right|=1+\dfrac{R_F}{R_S}$.`},
 {id:'follower',name:'Source follower',w:400,h:245,draw:DRAW.follower,samp:'V',mix:'series',type:'voltage amplifier',
  why:RAW`It looks like source degeneration, but here the output <b>is</b> the source node. With $V_o=0$ there is nothing to feed back: <b>voltage sampling</b>. $v_{gs}=V_s-V_o$: <b>series mixing</b> with $K=1$, so $A_f=\dfrac{g_mR_S}{1+g_mR_S}$. If the output were taken at the drain it would be current sampling.`}
);

/* cascaded CS stages for the pole problem */
function cascaded(){
  const d=ln([146,22],[346,22])+lab(246,8,'V_{DD}','middle')+res(166,22,166,70)+ln([166,70],[166,116])+dot(166,100)+ln([166,100],[246,100],[246,150],[300,150])+lab(236,86,'X','middle',30)+
   nmos(150,150)+gnd(166,184)+res(326,22,326,70)+ln([326,70],[326,116])+dot(326,100)+ln([326,100],[390,100])+lab(400,100,'V_{out}')+nmos(310,150)+gnd(326,184)+
   src(40,180,'V_s')+ln([40,167],[40,150],[54,150])+res(54,150,110,150)+ln([110,150],[120,150])+ln([40,193],[40,204])+gnd(40,204)+
   lab(82,130,'R_G','middle',40)+lab(150,46,'R_{D1}','end',50)+lab(344,46,'R_{D2}')+lab(190,150,'M_1','start',40)+lab(350,150,'M_2','start',40);
  return svg(450,225,d);
}
const pole=(r,c)=>1e6/(2*Math.PI*r*c); // kΩ, fF -> MHz

addPool('Frequency Response',[
 {id:'f8',title:'Cascaded CS stages',sub:'Three poles by inspection',make(){
   const g1=pick([1,2,4]),g2=pick([1,2,4]),r1=pick([2,5]),r2=pick([1,2,5]),rg=pick([1,2,5]),cgs=pick([40,60,100]),cgd=pick([5,10,20]),cdb=pick([10,20,30]);
   const a1=g1*r1,a2=g2*r2,ci=cgs+cgd*(1+a1),cx=cdb+cgd*(1+1/a1)+cgs+cgd*(1+a2),co=cdb+cgd*(1+1/a2),fi=pole(rg,ci),fx=pole(r1,cx),fo=pole(r2,co),mn=Math.min(fi,fx,fo);
   return{fig:cascaded(),text:RAW`Two cascaded common-source stages with $g_{m1}=${g1}\,\mathrm{mS}$, $g_{m2}=${g2}\,\mathrm{mS}$, $R_G=${rg}\,\mathrm{k\Omega}$, $R_{D1}=${r1}\,\mathrm{k\Omega}$, $R_{D2}=${r2}\,\mathrm{k\Omega}$ ($\lambda=0$). Each transistor has $C_{GS}=${cgs}\,\mathrm{fF}$, $C_{GD}=${cgd}\,\mathrm{fF}$ and $C_{DB}=${cdb}\,\mathrm{fF}$. Find the midband gain and one pole per node (input, X, output) by inspection, using the Miller theorem.`,
    ans:[A('A_v',a1*a2),A('C_{in}',ci,fF),A('f_{p,in}',fi,MHz),A('C_X',cx,fF),A('f_{p,X}',fx,MHz),A('C_{out}',co,fF),A('f_{p,out}',fo,MHz)],
    steps:[RAW`$A_v=(-g_{m1}R_{D1})(-g_{m2}R_{D2})=${nt(a1)}\cdot${nt(a2)}=\mathbf{${nt(a1*a2)}}$.`,
     RAW`Input node: $C_{in}=C_{GS1}+C_{GD1}(1+g_{m1}R_{D1})=\mathbf{${nt(ci)}\,fF}$, resistance $R_G$: $f_{p,in}=\mathbf{${nt(fi)}\,MHz}$.`,
     RAW`Node X collects <b>four</b> capacitors: $C_X=C_{DB1}+C_{GD1}\left(1+\dfrac1{g_{m1}R_{D1}}\right)+C_{GS2}+C_{GD2}(1+g_{m2}R_{D2})=\mathbf{${nt(cx)}\,fF}$, resistance $R_{D1}$: $f_{p,X}=\mathbf{${nt(fx)}\,MHz}$.`,
     RAW`Output: $C_{out}=C_{DB2}+C_{GD2}\left(1+\dfrac1{g_{m2}R_{D2}}\right)=\mathbf{${nt(co)}\,fF}$, resistance $R_{D2}$: $f_{p,out}=\mathbf{${nt(fo)}\,MHz}$.`,
     RAW`The lowest pole is at the ${mn===fi?'input':mn===fx?'middle node X':'output'}, so $f_{3dB}$ is at most about $${nt(mn)}\,\mathrm{MHz}$.`]}}},
 {id:'f9',title:'MOS cascode, all poles',sub:'Input, middle node, output',make(){
   const g=pick([2,4,5]),rd=pick([2,5,10]),rg=pick([1,2,5]),cgs=pick([40,60,100]),cgd=pick([5,10,20]),cdb=pick([10,20]),csb=pick([10,20]);
   const ci=cgs+2*cgd,cx=cdb+2*cgd+cgs+csb,co=cdb+cgd,fi=pole(rg,ci),fx=pole(1/g,cx),fo=pole(rd,co),av=-g*rd;
   return{fig:CIRC.csMiller(true),text:RAW`In the MOS cascode shown $M_1$ and $M_2$ are identical: $g_m=${g}\,\mathrm{mS}$, $\lambda=0$, $C_{GS}=${cgs}\,\mathrm{fF}$, $C_{GD}=${cgd}\,\mathrm{fF}$, $C_{DB}=${cdb}\,\mathrm{fF}$, $C_{SB2}=${csb}\,\mathrm{fF}$ (only the capacitors of $M_1$ are drawn). $R_S=${rg}\,\mathrm{k\Omega}$, $R_D=${rd}\,\mathrm{k\Omega}$. Find the gain and all three poles by inspection.`,
    ans:[A('A_v',av),A('C_{in}',ci,fF),A('f_{p,in}',fi,MHz),A('C_X',cx,fF),A('f_{p,X}',fx,MHz),A('f_{p,out}',fo,MHz)],
    steps:[RAW`$M_1$ sees $1/g_{m2}$ at its drain: $A_{v1}=-g_{m1}/g_{m2}=-1$. $M_2$ is a common gate: $+g_{m2}R_D$. Total $A_v=-g_mR_D=\mathbf{${nt(av)}}$.`,
     RAW`Input: the Miller factor is $1+1=2$: $C_{in}=C_{GS1}+2C_{GD1}=\mathbf{${nt(ci)}\,fF}$, $f_{p,in}=\dfrac1{2\pi R_SC_{in}}=\mathbf{${nt(fi)}\,MHz}$.`,
     RAW`Middle node X (drain of $M_1$): $C_X=C_{DB1}+2C_{GD1}+C_{GS2}+C_{SB2}=\mathbf{${nt(cx)}\,fF}$ with resistance $1/g_{m2}$: $f_{p,X}=\dfrac{g_{m2}}{2\pi C_X}=\mathbf{${nt(fx)}\,MHz}$. The small resistance pushes it far up.`,
     RAW`Output: the gate of $M_2$ is ac ground, so $C_{GD2}$ is <b>not</b> multiplied: $f_{p,out}=\dfrac1{2\pi R_D(C_{DB2}+C_{GD2})}=\mathbf{${nt(fo)}\,MHz}$.`]}}},
 {id:'f10',title:'Transition frequency',sub:'fT, current gain, usable frequency',make(){
   const id=pick([0.2,0.5,1]),vov=pick([0.2,0.25,0.4]),cgs=pick([50,100,200]),cgd=pick([10,20,30]),k=pick([4,5,20]);
   const gm=2*id/vov,ft=gm*1e3/(2*Math.PI*(cgs+cgd)),f=sig(ft/k,2),gain=ft/f;
   return{fig:null,text:RAW`A MOSFET is biased at $I_D=${id}\,\mathrm{mA}$ with $V_{ov}=${vov}\,\mathrm V$ and has $C_{GS}=${cgs}\,\mathrm{fF}$, $C_{GD}=${cgd}\,\mathrm{fF}$. Find its transition frequency, the short-circuit current gain at $${f}\,\mathrm{GHz}$ and the highest operating frequency by the rule of thumb $f_T\ge10f$.`,
    ans:[A('g_m',gm,mS),A('f_T',ft,RAW`\mathrm{GHz}`),A(RAW`|i_{out}/i_{in}|`,gain),A('f_{max}',ft/10,RAW`\mathrm{GHz}`)],
    steps:[RAW`$g_m=\dfrac{2I_D}{V_{ov}}=\mathbf{${nt(gm)}\,mS}$.`,RAW`Short the output. $i_{out}\approx g_mv_{gs}$ and $i_{in}=s(C_{GS}+C_{GD})v_{gs}$, so $\left|\dfrac{i_{out}}{i_{in}}\right|=\dfrac{g_m}{\omega(C_{GS}+C_{GD})}$.`,
     RAW`It equals 1 at $f_T=\dfrac{g_m}{2\pi(C_{GS}+C_{GD})}=\mathbf{${nt(ft)}\,GHz}$. There is no Miller factor here because the output is shorted.`,RAW`The gain falls as $1/f$: $f_T/f=\mathbf{${nt(gain)}}$.`,RAW`$f_{max}=f_T/10=\mathbf{${nt(ft/10)}\,GHz}$.`]}}}
]);

GEN.push(
 {id:'g10',title:'Gain change with load',sub:'Why feedback resists loading',make(){
   const a0=pick([40,50,100,200]),ro=pick([1,2,5]),rl=ro*pick([0.5,1,2]),k=pick([0.05,0.1,0.2]);
   const al=a0*rl/(rl+ro),c0=a0/(1+k*a0),cl=al/(1+k*al),d0=(1-al/a0)*100,d1=(1-cl/c0)*100;
   return{fig:null,text:RAW`${KN}A voltage amplifier has an unloaded gain of $${a0}\,\mathrm{V/V}$ and an output resistance of $${ro}\,\mathrm{k\Omega}$. A load $R_L=${rl}\,\mathrm{k\Omega}$ is connected. Then ideal voltage–series feedback with $K=${k}$ is added (the feedback network draws no current). Compare how much the gain drops when the load is connected, without and with feedback.`,
    ans:[A(RAW`A\ (\text{with }R_L)`,al,'\\mathrm{V/V}'),A(RAW`A_{CL}\ (\text{no load})`,c0,'\\mathrm{V/V}'),A(RAW`A_{CL}\ (\text{with }R_L)`,cl,'\\mathrm{V/V}'),A(RAW`\text{drop without feedback}`,d0,PC),A(RAW`\text{drop with feedback}`,d1,PC)],
    steps:[RAW`Loaded open-loop gain: $A=${a0}\cdot\dfrac{R_L}{R_L+R_o}=\mathbf{${nt(al)}}$.`,RAW`No load: $A_{CL}=\dfrac{${a0}}{1+${k}\cdot${a0}}=\mathbf{${nt(c0)}}$.`,RAW`With load: $A_{CL}=\dfrac{${nt(al)}}{1+${k}\cdot${nt(al)}}=\mathbf{${nt(cl)}}$. Use the <b>loaded</b> $A$ here.`,
     RAW`Drop: $\mathbf{${nt(d0)}\,\%}$ without feedback, only $\mathbf{${nt(d1)}\,\%}$ with it. This is the same statement as "$R_{out}$ falls by $1+KA$".`]}}},
 {id:'g11',title:'Common gate with gate divider',sub:'K, closed-loop gain, Rin, Rout',make(){
   const gm=pick([2,4,5,10]),rd=pick([1,2,5]),r2=pick([20,50]),m=pick([1,3,4]),r1=r2*m,a0=gm*rd,k=1/(1+m),l=1+k*a0;
   return{fig:svg(400,245,DRAW.cgdiv()),text:RAW`${KN}In the circuit shown $g_m=${gm}\,\mathrm{mS}$, $R_D=${rd}\,\mathrm{k\Omega}$, $R_1=${r1}\,\mathrm{k\Omega}$, $R_2=${r2}\,\mathrm{k\Omega}$ and $\lambda=0$. $R_1+R_2$ is large enough not to load $R_D$. Identify the topology, then find the closed-loop quantities.`,
    ans:[A('A_0',a0,'\\mathrm{V/V}'),A('K',k,'\\mathrm{V/V}'),A('A_{CL}',a0/l,'\\mathrm{V/V}'),A('R_{in,CL}',l/gm*1e3,Om),A('R_{out,CL}',rd/l*1e3,Om)],
    steps:[RAW`Output voltage is sampled and returned as a voltage in the $v_{gs}$ loop: <b>voltage–series</b> (series–shunt).`,RAW`Break the loop (gate at ac ground): a plain common gate, $A_0=g_mR_D=\mathbf{${nt(a0)}}$, $R_{in}=1/g_m=${nt(1e3/gm)}\,\Omega$, $R_{out}=R_D$.`,
     RAW`$K=\dfrac{R_2}{R_1+R_2}=\mathbf{${nt(k)}}$ and $1+KA_0=${nt(l)}$.`,RAW`$A_{CL}=\dfrac{A_0}{1+KA_0}=\mathbf{${nt(a0/l)}}$.`,
     RAW`Series at the input: $R_{in,CL}=\dfrac{1+KA_0}{g_m}=\mathbf{${nt(l/gm*1e3)}\,\Omega}$. Voltage sampling at the output: $R_{out,CL}=\dfrac{R_D}{1+KA_0}=\mathbf{${nt(rd/l*1e3)}\,\Omega}$.`]}}},
 {id:'g12',title:'Two-stage amplifier with loading',sub:'Loaded A, K, closed-loop gain and Rout',make(){
   const g1=pick([2,4,5]),g2=pick([2,4,5]),rd=pick([5,10]),r1=pick([0.5,1,2]),m=pick([4,9]),r2=r1*m;
   const p=r1*r2/(r1+r2),a1=g1*rd/(1+g1*p),a2=g2*(r1+r2),a0=a1*a2,k=r1/(r1+r2),l=1+k*a0;
   return{fig:svg(400,262,DRAW.twoStage()),text:RAW`${KN}In the two-stage amplifier shown $g_{m1}=${g1}\,\mathrm{mS}$, $g_{m2}=${g2}\,\mathrm{mS}$, $R_D=${rd}\,\mathrm{k\Omega}$, $R_1=${r1}\,\mathrm{k\Omega}$, $R_2=${nt(r2)}\,\mathrm{k\Omega}$ and $\lambda=0$. The feedback network <b>loads</b> the amplifier. Find the loaded open-loop gain first.`,
    ans:[A('A_0',a0,'\\mathrm{V/V}'),A('K',k,'\\mathrm{V/V}'),A('KA_0',k*a0),A('A_{CL}',a0/l,'\\mathrm{V/V}'),A('R_{out,CL}',(r1+r2)/l*1e3,Om)],
    steps:[RAW`<b>Voltage–series</b> (series–shunt). Loading rules: for the input side short the output ($V_o=0$), so the source of $M_1$ sees $R_1\parallel R_2=${nt(p)}\,\mathrm{k\Omega}$. For the output side open the input loop, so $V_o$ sees $R_1+R_2=${nt(r1+r2)}\,\mathrm{k\Omega}$.`,
     RAW`Stage 1 is degenerated: $A_1=-\dfrac{g_{m1}R_D}{1+g_{m1}(R_1\parallel R_2)}=-${nt(a1)}$.`,RAW`Stage 2: $A_2=-g_{m2}(R_1+R_2)=-${nt(a2)}$. $A_0=A_1A_2=\mathbf{${nt(a0)}}$.`,
     RAW`$K=\dfrac{R_1}{R_1+R_2}=\mathbf{${nt(k)}}$, loop gain $KA_0=\mathbf{${nt(k*a0)}}$.`,RAW`$A_{CL}=\dfrac{A_0}{1+KA_0}=\mathbf{${nt(a0/l)}}$ (ideal $1/K=${nt(1/k)}$).`,
     RAW`$R_{out,CL}=\dfrac{R_1+R_2}{1+KA_0}=\mathbf{${nt((r1+r2)/l*1e3)}\,\Omega}$. $R_{in}$ stays infinite (MOS gate).`]}}}
);
})();
