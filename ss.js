/* ============ small-signal drawings, added as the first step of every circuit solution ============ */
(function(){
const G=(x,y)=>gnd(x,y);
const R_=(x1,y1,x2,y2,l,dx=12)=>res(x1,y1,x2,y2)+lab((x1+x2)/2+(x1===x2?dx:0),(y1+y2)/2-(x1===x2?0:20),l,x1===x2?'start':'middle',80);
const C_=(x1,y1,x2,y2,l)=>cap(x1,y1,x2,y2)+(x1===x2?lab(x1+16,(y1+y2)/2,l,'start',60):lab((x1+x2)/2,y1-24,l,'middle',60));
const L_=(x1,y1,x2,y2,l)=>ind(x1,y1,x2,y2)+(x1===x2?lab(x1+14,(y1+y2)/2,l,'start',60):lab((x1+x2)/2,y1-20,l,'middle',60));
const vs=(x,y,l)=>src(x,y,l);
const diamond=(x,m)=>`<path d="M${x} ${m-22} L${x+17} ${m} L${x} ${m+22} L${x-17} ${m} Z" ${S}/>`;
/* controlled current source, arrow downward */
const dep=(x,y1,y2,l,side='l')=>{const m=(y1+y2)/2;return ln([x,y1],[x,m-22])+diamond(x,m)+ln([x,m-10],[x,m+6])+arrowHead(x,m+11,0,1,8)+ln([x,m+22],[x,y2])+
  (side==='l'?lab(x-22,m,l,'end',100):lab(x+22,m,l,'start',100))};
/* controlled voltage source to ground */
const vcvs=(x,y1,y2,l)=>{const m=(y1+y2)/2;return ln([x,y1],[x,m-22])+diamond(x,m)+`<text x="${x}" y="${m-4}" text-anchor="middle" style="font-size:12px;font-weight:600">+</text><text x="${x}" y="${m+13}" text-anchor="middle" style="font-size:12px;font-weight:600">−</text>`+ln([x,m+22],[x,y2])+lab(x-22,m,l,'end',100)};

/* common-source / half-circuit model */
function csm(o){
  const yG=60,yS=170,x0=o.rsig?20:60;
  let d=vs(60,115,o.vin||'v_{in}')+ln([60,102],[60,yG])+ln([60,128],[60,yS])+G(60,yS);
  d+=o.rsig?ln([60,yG],[70,yG])+R_(70,yG,150,yG,o.rsig):ln([60,yG],[150,yG]);
  d+=dot(150,yG)+lab(150,yG-18,o.rpi?'B':'G','middle',30)+lab(204,(yG+yS)/2,o.ctl||'v_{gs}','middle',60)+lab(204,yG+22,'+','middle',20)+lab(204,yS-22,'−','middle',20);
  d+=o.rpi?R_(150,yG,150,yS,o.rpi):term(150,yG,'','l');
  d+=dep(290,yG,yS,o.gm||'g_mv_{gs}');
  if(o.ro)d+=R_(350,yG,350,yS,o.ro,10);
  d+=ln([290,yG],[500,yG])+ln([290,yS],[o.ro?350:290,yS])+R_(430,yG,430,yS,o.load||'R_D',10)+G(430,yS)+term(504,yG,o.out||'v_{out}','r');
  if(o.cl)d+=C_(490,yG,490,yS,o.cl)+G(490,yS);
  if(o.rs){d+=(o.rpi?ln([150,yS],[290,yS]):'')+dot(290,yS)+R_(290,yS,290,250,o.rs)+G(290,250)}
  else d+=(o.rpi?G(150,yS):'')+G(290,yS);
  return svg(580,o.rs?280:200,d);
}

/* cascode: amplifier (with input) or current source (test source at the output) */
function casc({bjt,test}){
  const yO=50,yX=160,yB=270,n=bjt?'\\pi':'gs';
  let d=ln([290,yO],[520,yO])+ln([290,yB],[bjt?440:360,yB])+G(290,yB)+dot(290,yX)+lab(266,yX-12,'X','end',30);
  d+=dep(290,yO,yX,`g_{m2}v_{${n}2}`)+R_(360,yO,360,yX,'r_{o2}',10)+ln([290,yX],[360,yX]);
  d+=R_(360,yX,360,yB,'r_{o1}',10)+ln([360,yX],[bjt?440:360,yX]);
  if(bjt)d+=R_(440,yX,440,yB,'r_{\\pi2}',10);
  if(test){d+=vs(560,160,'v_x')+ln([560,147],[560,yO],[520,yO])+ln([560,173],[560,yB])+G(560,yB)+flowDown(482,yO+4,yO+44,'i_x',8);
    d+=lab(150,215,'v_{'+n+'1}=0','middle',80)+lab(150,240,'\\text{(bias only)}','middle',110);
    return svg(620,300,d);}
  d+=vs(60,215,'v_{in}')+ln([60,202],[60,170],[150,170])+G(60,228)+term(154,170,bjt?'':'','l')+lab(154,152,bjt?'B_1':'G_1','middle',40)+lab(190,215,'v_{'+n+'1}','middle',60);
  d+=dep(290,yX,yB,`g_{m1}v_{in}`);
  if(bjt)d+=R_(110,170,110,yB,'r_{\\pi1}',10)+G(110,yB)+dot(110,170);
  d+=R_(520,yO,520,yB,bjt?'R_C':'R_D',10)+G(520,yB)+dot(520,yO)+term(564,yO,'v_{out}','r')+ln([520,yO],[560,yO]);
  return svg(620,300,d);
}

/* high-frequency model: CS / CE, optionally with a cascode on top */
function hf({casc,cin,cf,cl,bjt}){
  const y=150,yO=40,yB=250,out=casc?yO:y;
  let d=vs(40,200,'v_s')+ln([40,187],[40,y],[60,y])+R_(60,y,140,y,'R_S')+ln([140,y],[180,y])+G(40,213)+dot(180,y);
  if(bjt)d+=R_(130,y,130,yB,'r_\\pi',-38)+G(130,yB)+dot(130,y);
  d+=C_(180,y,180,yB,cin)+G(180,yB)+cap(180,y,310,y)+lab(245,y-22,cf,'middle',60);
  d+=dep(320,y,yB,'g_{m1}v_1','r')+G(320,yB)+dot(320,y)+lab(196,y+22,'v_1','start',30)+ln([310,y],[320,y]);
  if(casc){d+=dep(320,yO,y,'g_{m2}v_X','r')+lab(346,y-14,'X','start',20)+R_(430,y,430,yB,'1/g_{m2}',10)+ln([320,y],[430,y])+G(430,yB);
    d+=ln([320,yO],[520,yO])+R_(520,yO,520,yB,'R_D',10)+G(520,yB)+term(564,yO,'v_{out}','r')+ln([520,yO],[560,yO]);
    return svg(620,280,d);}
  d+=ln([320,y],[520,y])+R_(430,y,430,yB,'R_D',10)+G(430,yB)+term(524,y,'v_{out}','r');
  if(cl)d+=C_(500,y,500,yB,cl)+G(500,yB)+dot(500,y);
  return `<div>${svg(620,280,d)}</div>`;
}

function follower(){
  const y=60,yS=170;
  let d=vs(50,110,'v_{in}')+ln([50,97],[50,y],[70,y])+R_(70,y,140,y,'R_S')+ln([140,y],[180,y])+G(50,123)+dot(180,y);
  d+=C_(180,y,180,yS,'C_{GS}')+dep(320,y,yS,'g_mv_{gs}','r')+ln([320,y],[400,y])+G(400,y)+lab(400,y-18,'D\\ (\\text{ac gnd})','middle',100);
  d+=ln([180,yS],[520,yS])+R_(320,yS,320,270,'R_L')+G(320,270)+C_(440,yS,440,270,'C_L')+G(440,270)+term(524,yS,'v_{out}','r')+dot(320,yS);
  return svg(580,300,d);
}

/* feedback oscillator: transistor + LC feedback network */
function lcosc(type){
  const t=type==='colpitts',y=70,yB=200;
  let d=(t?L_(140,y,380,y,'L'):C_(140,y,380,y,'C'))+dot(140,y)+dot(380,y)+(t?C_(140,y,140,yB,'C_1'):L_(140,y,140,yB,'L_1'))+G(140,yB);
  d+=dep(280,y+30,yB,'g_mv_{gs}')+ln([280,y+30],[380,y+30])+ln([380,y],[380,y+30])+G(280,yB)+(t?C_(380,y+30,380,yB,'C_2'):L_(380,y+30,380,yB,'L_2'))+G(380,yB);
  d+=lab(110,y-14,'v_{gs}','end',60)+ln([380,y],[440,y])+term(444,y,'v_{out}','r');
  return svg(510,230,d);
}

const tank=()=>{let d=ln([60,40],[420,40])+ln([60,180],[420,180]);
  d+=R_(100,40,100,180,'-\\dfrac{2}{g_m}')+R_(210,40,210,180,'R_P')+L_(310,40,310,180,'L')+C_(400,40,400,180,'C');return svg(480,200,d)};
const crystal=()=>{let d=ln([60,110],[100,110])+term(56,110,'','l')+dot(100,110)+ln([100,60],[100,160])+L_(100,60,210,60,'L_s')+C_(210,60,300,60,'C_s')+R_(300,60,400,60,'R_s')+
  C_(100,160,400,160,'C_p')+ln([400,60],[400,160])+dot(400,110)+ln([400,110],[440,110])+term(444,110,'','r');return svg(480,200,d)};

const wien=()=>{const y=60;let d=vcvs(80,y,190,'Kv_+')+G(80,190)+lab(200,205,'K=1+R_3/R_4','middle',130)+ln([80,y],[130,y])+R_(130,y,220,y,'R')+C_(220,y,310,y,'C')+ln([310,y],[470,y])+dot(360,y)+dot(440,y)+
  R_(360,y,360,190,'R')+G(360,190)+C_(440,y,440,190,'C')+G(440,190)+term(474,y,'v_+','r');return svg(540,220,d)};
const phase=()=>{const y=60;let d=vcvs(80,y,190,'-K\\,v_x')+G(80,190)+ln([80,y],[110,y]);
  [110,220,330].forEach((x,i)=>{d+=C_(x,y,x+80,y,'C')+ln([x+80,y],[x+110,y])+dot(x+80,y)+R_(x+80,y,x+80,190,'R')+G(x+80,190)});
  d+=term(444,y,'v_x','r');return svg(520,220,d)};

/* op-amp models */
const opNon=()=>{let d=vs(60,90,'v_s')+G(60,103)+ln([60,77],[60,40],[150,40])+term(154,40,'v_+','r')+vcvs(300,60,128,'A_0(v_+-v_-)')+G(300,128)+
  ln([300,60],[420,60])+term(424,60,'v_o','r')+dot(380,60)+R_(380,60,380,160,'R_2')+dot(380,160)+R_(380,160,380,250,'R_1')+G(380,250)+ln([380,160],[200,160])+term(196,160,'v_-','l');return svg(500,280,d)};
const opInv=()=>{let d=vs(50,120,'v_s')+G(50,133)+ln([50,107],[50,60],[70,60])+R_(70,60,160,60,'R_1')+ln([160,60],[190,60])+dot(190,60)+lab(190,82,'v_-','middle',40)+
  R_(190,60,370,60,'R_2')+ln([370,60],[440,60])+dot(400,60)+term(444,60,'v_o','r')+vcvs(400,60,170,'-A_0v_-')+G(400,170);return svg(520,200,d)};

const half=(o={})=>csm({vin:'\\tfrac{v_{id}}2',ro:o.ro===undefined?'r_o':o.ro,out:'v_{o1}',...o});
const two=(a,b,ta,tb)=>`<div>${ta}</div>${a}<div>${tb}</div>${b}`;

/* generator id -> drawing (r is the freshly made question) */
const MODEL={
  b1:()=>casc({}), b2:()=>casc({bjt:true}),
  b3:r=>casc({bjt:String(r.fig)===CIRC.cascodeSource('bjt'),test:true}),
  b4:()=>half(), b5:()=>two(hf({cin:'C_{GS}',cf:'C_{GD}'}),hf({cin:'C_{GS}',cf:'C_{GD}',casc:true}),'Without cascode:','With cascode:'),
  d1:()=>half(), d2:()=>half({rpi:'r_\\pi',ctl:'v_\\pi',gm:'g_mv_\\pi',load:'R_C'}),
  d3:()=>two(half({ro:''}),csm({vin:'v_{cm}',rs:'2R_{SS}',out:'v_{o1}'}),'Differential half circuit:','Common-mode half circuit:'),
  d4:()=>half({ro:''}), d5:()=>csm({vin:'v_{id}',ctl:'v_{id}',gm:'g_{m}v_{id}',ro:'r_{o2}',load:'r_{o4}'}),
  d6:()=>half({ro:''}), d7:()=>half({ro:'',rs:'R_S'}),
  f1:()=>hf({cin:'C_{GS}',cf:'C_{GD}'}),
  f2:()=>two(hf({cin:'C_{GS}',cf:'C_{GD}'}),hf({cin:'C_{GS}',cf:'C_{GD}',casc:true}),'Without cascode:','With cascode:'),
  f3:follower,
  f6:()=>hf({bjt:true,cin:'C_\\pi',cf:'C_\\mu'}),
  f7:()=>hf({cin:'C_{GS}',cf:'C_{GD}',cl:'C_L'}),
  o1:wien, o2:phase, o3:()=>lcosc('colpitts'), o4:()=>lcosc('hartley'), o5:crystal,
  o7:()=>csm({ro:'',cl:'C_L',vin:'v_{i}',out:'v_{o}'}), o8:tank,
  g2:opNon, g3:opInv, g4:()=>csm({rs:'R_S',vin:'v_{in}',out:'v_o'})
};
const all=[...(window.POOLS||[]).flatMap(p=>p.gens),...(typeof GEN!=='undefined'?GEN:[])];
all.forEach(g=>{
  const model=MODEL[g.id];if(!model)return;
  const make=g.make.bind(g);
  g.make=()=>{const r=make();r.steps=[`<b>Small-signal equivalent</b> (supplies and bias voltages are ac ground)${model(r)}`,...r.steps];return r};
});
})();
