/* ============ Extended circuit symbols and ready-made circuits ============ */
const arrowHead=(x,y,dx,dy,sz=9)=>{const L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,px=-uy,py=ux,bx=x-ux*sz,by=y-uy*sz;
  return `<polygon points="${x},${y} ${bx+px*sz*.42},${by+py*sz*.42} ${bx-px*sz*.42},${by-py*sz*.42}" fill="${INK}"/>`};
const mirrorX=(x,inner)=>`<g transform="translate(${2*x} 0) scale(-1 1)">${inner}</g>`;
const xf=(x1,y1,x2,y2,fn)=>{const L=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1)*180/Math.PI;return `<g transform="translate(${x1} ${y1}) rotate(${a})">${fn(L)}</g>`};
const cap=(x1,y1,x2,y2)=>xf(x1,y1,x2,y2,L=>`<path d="M0 0 H${L/2-4} M${L/2-4} -12 V12 M${L/2+4} -12 V12 M${L/2+4} 0 H${L}" ${S}/>`);
const ind=(x1,y1,x2,y2)=>xf(x1,y1,x2,y2,L=>{const a=(L-48)/2;return `<path d="M0 0 H${a} a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 H${L}" ${S}/>`});
const pmos=(x,y)=>ln([x-30,y],[x-8,y])+ln([x-8,y-16],[x-8,y+16])+ln([x,y-16],[x,y+16])+ln([x,y-12],[x+16,y-12],[x+16,y-34])+ln([x,y+12],[x+16,y+12],[x+16,y+34])+arrowHead(x+1,y-12,-1,0,8);
function bjt(x,y,t='npn'){
  const base=ln([x-30,y],[x-8,y])+ln([x-8,y-17],[x-8,y+17]),up=ln([x-8,y-7],[x+16,y-26],[x+16,y-34]),dn=ln([x-8,y+7],[x+16,y+26],[x+16,y+34]);
  return t==='npn'?base+up+dn+arrowHead(x+12.5,y+23.2,24,19,9):base+up+dn+arrowHead(x-1.6,y-13.5,-24,19,9);
}
const isrcD=(x,y,l)=>`<circle cx="${x}" cy="${y}" r="13" ${S}/>`+ln([x,y-8],[x,y+5])+arrowHead(x,y+9,0,1,8)+lab(x+22,y,l);
const term=(x,y,l,side='l')=>`<circle cx="${x}" cy="${y}" r="4" fill="#171a21" stroke="${INK}" stroke-width="2"/>`+(side==='l'?lab(x-8,y,l,'end',60):lab(x+8,y,l,'start',60));
const rail=(x,y,w,l)=>ln([x-w/2,y],[x+w/2,y])+lab(x,y-14,l,'middle',70);
const flowDown=(x,y1,y2,l,dx=12)=>ln([x,y1],[x,y2-4])+arrowHead(x,y2,0,1,8)+lab(x+dx,(y1+y2)/2,l);

const CIRC={};
/* --- cascode amplifier (MOS or BJT) --- */
CIRC.cascodeAmp=(kind)=>{
  const T=kind==='mos'?nmos:(x,y)=>bjt(x,y,'npn'),a=kind==='mos'?'M':'Q',g=kind==='mos'?'V_{b2}':'V_{b2}';
  const d=rail(200,20,60,'V_{DD}'.replace('DD',kind==='mos'?'DD':'CC'))+res(200,20,200,70)+ln([200,70],[200,90])+dot(200,78)+ln([200,78],[290,78])+lab(300,78,'V_{out}')+
   T(184,124)+ln([200,158],[200,178])+T(184,212)+gnd(200,246)+
   src(66,150,'V_{b2}')+ln([66,137],[66,124],[154,124])+ln([66,163],[66,176])+gnd(66,176)+
   src(66,238,'V_{in}')+ln([66,225],[66,212],[154,212])+ln([66,251],[66,262])+gnd(66,262)+
   lab(222,46,kind==='mos'?'R_D':'R_C')+lab(136,100,a+'_2','middle',40)+lab(136,188,a+'_1','middle',40)+
   flowDown(252,92,122,'R_{out}',10);
  return svg(380,290,d);
};
/* --- cascode current source --- */
CIRC.cascodeSource=(kind)=>{
  const T=kind==='mos'?nmos:(x,y)=>bjt(x,y,'npn'),a=kind==='mos'?'M':'Q';
  const d=term(200,36,'V_{out}','r')+ln([200,40],[200,90])+T(184,124)+ln([200,158],[200,178])+T(184,212)+gnd(200,246)+
   src(66,150,'V_{b2}')+ln([66,137],[66,124],[154,124])+ln([66,163],[66,176])+gnd(66,176)+
   src(66,238,'V_{b1}')+ln([66,225],[66,212],[154,212])+ln([66,251],[66,262])+gnd(66,262)+
   lab(136,100,a+'_2','middle',40)+lab(136,188,a+'_1','middle',40)+
   flowDown(236,52,84,'I_o',10)+flowDown(300,52,84,'R_{out}',10);
  return svg(380,290,d);
};
/* --- MOS differential pair --- */
CIRC.diffPair=()=>{
  const d=rail(230,16,180,'V_{DD}')+res(170,16,170,66)+ln([170,66],[170,96])+dot(170,80)+ln([170,80],[110,80])+term(110,80,'V_{o1}','l')+
   res(290,16,290,66)+ln([290,66],[290,96])+dot(290,80)+ln([290,80],[350,80])+term(350,80,'V_{o2}','r')+
   nmos(154,130)+mirrorX(306,nmos(306,130))+
   ln([124,130],[100,130])+term(100,130,'V_{in1}','l')+ln([336,130],[360,130])+term(360,130,'V_{in2}','r')+
   ln([170,164],[170,196],[290,196],[290,164])+dot(230,196)+ln([230,196],[230,213])+isrcD(230,226,'I_{SS}')+ln([230,239],[230,252])+gnd(230,252)+
   lab(190,46,'R_D')+lab(270,46,'R_D','end',50)+lab(130,108,'M_1','middle',40)+lab(330,108,'M_2','middle',40);
  return svg(440,304,`<g transform="translate(0 14)">${d}</g>`);
};
/* --- CS and cascode, with Miller capacitances --- */
CIRC.csMiller=(casc)=>{
  const y1=casc?238:150,yd=casc?194:100,yb=y1+64;
  let d=rail(200,20,60,'V_{DD}')+res(200,20,200,70)+ln([200,70],[200,casc?116:y1-34])+dot(200,78)+ln([200,78],[290,78])+lab(300,78,'V_{out}');
  if(casc){d+=nmos(184,150)+ln([200,184],[200,y1-34])+src(86,176,'V_{b}')+ln([86,163],[86,150],[154,150])+ln([86,189],[86,200])+gnd(86,200)+lab(136,126,'M_2','middle',40)}
  d+=nmos(184,y1)+ln([200,y1+34],[200,yb])+dot(200,yb)+gnd(200,yb)+
     src(50,y1+40,'V_s')+ln([50,y1+27],[50,y1])+res(50,y1,110,y1)+ln([110,y1],[154,y1])+dot(130,y1)+ln([50,y1+53],[50,yb],[200,yb])+
     ln([130,y1],[130,yd])+cap(130,yd,200,yd)+dot(200,yd)+cap(130,y1,130,yb)+dot(130,yb)+
     lab(220,46,'R_D')+lab(80,y1-18,'R_S','middle',40)+lab(158,casc?yd+22:yd-18,'C_{GD}','middle',50)+lab(112,(y1+yb)/2,'C_{GS}','end',60)+lab(224,y1,'M_1','start',40);
  return svg(360,casc?330:250,d);
};
/* --- Colpitts / Hartley (MOS) --- */
CIRC.lcOsc=(type)=>{
  let d=rail(200,20,60,'V_{DD}')+ind(200,20,200,76)+ln([200,76],[200,116])+dot(200,96)+nmos(184,150)+ln([200,184],[200,200])+gnd(200,200)+
   ln([154,150],[110,150])+dot(110,150)+lab(224,50,'RFC')+lab(136,128,'M_1','middle',40)+ln([200,96],[270,96])+dot(270,96)+ln([270,96],[330,96])+lab(340,96,'V_{out}');
  if(type==='colpitts'){
    d+=ln([110,150],[110,96])+ind(110,96,200,96)+lab(155,76,'L','middle',40)+cap(110,150,110,206)+gnd(110,206)+cap(270,96,270,206)+gnd(270,206)+
       lab(90,178,'C_1','end',40)+lab(290,166,'C_2');
  }else{
    d+=ln([110,150],[110,96])+cap(110,96,200,96)+lab(155,76,'C','middle',40)+ind(110,150,110,212)+term(110,216,'V_b','r')+ind(270,96,270,160)+cap(270,160,270,212)+gnd(270,212)+lab(290,186,'C_{\\infty}')+
       lab(90,178,'L_1','end',40)+lab(290,128,'L_2');
  }
  return svg(400,260,d);
};
/* --- Wien bridge oscillator --- */
CIRC.wien=()=>{
  const d=opamp(220,110,true)+ln([290,110],[310,110])+dot(310,110)+lab(322,98,'V_o')+ln([310,110],[310,40])+res(310,40,250,40)+cap(250,40,190,40)+ln([190,40],[120,40],[120,90])+dot(120,90)+ln([120,90],[220,90])+
   ln([120,90],[120,100])+ln([100,100],[140,100])+dot(120,100)+res(100,100,100,160)+cap(140,100,140,160)+ln([100,160],[140,160])+dot(120,160)+gnd(120,160)+
   ln([220,130],[206,130],[206,200])+dot(206,200)+res(206,200,206,250)+gnd(206,250)+ln([206,200],[240,200])+res(240,200,310,200)+ln([310,200],[310,110])+
   lab(280,20,'R','middle',40)+lab(220,20,'C','middle',40)+lab(80,130,'R','end',40)+lab(158,130,'C','start',40)+lab(224,226,'R_4','start',50)+lab(275,226,'R_3','middle',50);
  return svg(380,300,d);
};
/* --- Phase-shift oscillator --- */
CIRC.phaseShift=()=>{
  const d=opamp(280,110,false)+ln([280,130],[262,130],[262,160])+gnd(262,160)+ln([350,110],[380,110])+dot(380,110)+
   ln([240,90],[280,90])+dot(240,90)+ln([240,90],[240,40])+res(240,40,380,40)+ln([380,40],[380,110])+
   ln([380,110],[380,230])+cap(380,230,320,230)+ln([320,230],[290,230])+dot(290,230)+res(290,230,290,278)+gnd(290,278)+
   cap(290,230,230,230)+ln([230,230],[200,230])+dot(200,230)+res(200,230,200,278)+gnd(200,278)+
   cap(200,230,140,230)+ln([140,230],[110,230])+dot(110,230)+res(110,230,110,110)+ln([110,110],[110,90],[240,90])+
   lab(310,18,'R_F','middle',50)+lab(350,208,'C','middle',30)+lab(260,208,'C','middle',30)+lab(170,208,'C','middle',30)+lab(310,258,'R','start',30)+lab(220,258,'R','start',30)+lab(130,170,'R','start',30);
  return svg(440,320,d);
};
/* --- Op-amp relaxation oscillator --- */
CIRC.relax=()=>{
  const d=opamp(250,110,false)+ln([320,110],[350,110])+dot(350,110)+ln([350,110],[350,40])+res(350,40,270,40)+ln([270,40],[210,40],[210,90])+dot(210,90)+ln([210,90],[250,90])+
   cap(210,90,210,150)+ln([210,150],[210,160])+gnd(210,160)+
   res(350,110,350,190)+dot(350,190)+res(350,190,350,250)+gnd(350,250)+ln([350,190],[230,190],[230,130],[250,130])+
   lab(310,18,'R','middle',40)+lab(190,126,'C','end',30)+lab(370,150,'R_2')+lab(370,220,'R_1')+lab(366,106,'V_o');
  return svg(420,290,d);
};

/* ============ Shared tab factories ============ */
const QTABS=[]; // lets other pages open one specific problem type
function makeQTab(GENS,st){
  QTABS.push({GENS,st});
  return function(el){
    function nextQ(){st.cur=GENS[st.g].make();draw()}
    function draw(){
      const sc=store.get(),q=st.cur;
      el.innerHTML=`<div class="card"><div class="eyebrow">Solve problems</div><h2>New numbers every time</h2>
       <div class="chips">${GENS.map((g,i)=>`<button data-i="${i}" class="${i===st.g?'on':''}"><b>${i+1} · ${g.title}</b><span>${g.sub}<br>${(sc[g.id]||[0,0])[1]} / ${(sc[g.id]||[0,0])[0]} correct</span></button>`).join('')}</div>
       ${q.fig?`<div style="margin-bottom:16px">${q.fig}</div>`:''}${q.fig2?`<div style="margin-bottom:16px">${q.fig2}</div>`:''}
       <div class="note n">${q.text}</div>
       <div>${q.ans.map((a,i)=>`<div class="ans"><span>$${a.l}=$</span><input id="in${i}" type="text" inputmode="decimal" placeholder="number"><span class="u">${a.u?'$'+a.u+'$':''}</span></div>`).join('')}</div>
       <div class="row"><button class="btn" id="chk">Check</button><button class="btn sec" id="shw">Show solution</button><button class="btn sec" id="nxt">New problem</button></div>
       <p class="score">3% tolerance. For decimals you can type a dot or a comma.</p><div id="sol" class="sol"></div></div>`;
      rm(el);
      el.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{st.g=+b.dataset.i;nextQ()});
      $('#chk',el).onclick=()=>{let all=true;
        q.ans.forEach((a,i)=>{const inp=$('#in'+i,el),v=parseNum(inp.value),ok=isFinite(v)&&Math.abs(v-a.v)<=0.03*Math.abs(a.v)+1e-9;all=all&&ok;inp.className=ok?'ok':'bad'});
        if(!q.scored){q.scored=true;store.add(GENS[st.g].id,all)}
        $('#sol',el).innerHTML=all?'<div class="note g"><b>All correct.</b> Try a new problem.</div>':'<div class="note r">Some answers are wrong. Use “Show solution” to study the steps, then move on to a new problem.</div>'};
      $('#shw',el).onclick=()=>{const free=!q.scored;q.scored=true;$('#sol',el).innerHTML=`<div class="note b">${free?UNSCORED:''}<ol>${q.steps.map(s=>`<li>${s}</li>`).join('')}</ol></div>`;rm($('#sol',el))};
      $('#nxt',el).onclick=nextQ;
    }
    if(!st.cur)st.cur=GENS[st.g].make();draw();
  };
}
function makeFalTab(list,st){
  return function tab(el){
    const f=list[st.i],url='https://www.falstad.com/circuit/circuitjs.html?running=true&cct='+encodeURIComponent(f.cct);
    el.innerHTML=`<div class="card"><div class="eyebrow">Live simulation</div><h2>Falstad circuit simulator</h2>
     <p>Double-click a component to change its value and watch the waveform. An internet connection is required.</p>
     <div class="chips">${list.map((c,i)=>`<button data-i="${i}" class="${i===st.i?'on':''}"><b>${c.name}</b><span>${c.desc}</span></button>`).join('')}</div>
     <iframe class="fal" src="${url}" allow="fullscreen"></iframe>
     <div class="row"><a class="btn sec" style="text-decoration:none" target="_blank" href="${url}">Open in a new tab</a></div></div>`;
    rm(el);el.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{st.i=+b.dataset.i;tab(el)});
  };
}
