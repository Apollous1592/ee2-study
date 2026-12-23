/* ============ FIGURES for problems that had none, plus problem types for the remaining blackboard topics ============ */
const FIG=(function(){
const RAW=String.raw;
const T=k=>k==='bjt'?(x,y)=>bjt(x,y,'npn'):nmos, N=k=>k==='bjt'?{q:'Q',d:'C',s:'E',v:'V_{CC}',ci:RAW`C_\pi`,cf:RAW`C_\mu`}:{q:'M',d:'D',s:'S',v:'V_{DD}',ci:'C_{GS}',cf:'C_{GD}'};
const vsrc=(x,y0,l)=>src(x,y0+35,l)+ln([x,y0+22],[x,y0])+gnd(x,y0+48);
const box=(x,y,w,h,l)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" ${S}/>`+lab(x+w/2,y+h/2,l,'middle',w);
const arr=(...p)=>{const a=p[p.length-2],b=p[p.length-1];return ln(...p)+arrowHead(b[0],b[1],b[0]-a[0],b[1]-a[1],8)};
const F={};
/* --- single stages; k: 'mos' | 'bjt' --- */
F.cs=(k,o={})=>{const n=N(k);let d=rail(230,24,60,n.v)+res(230,24,230,74)+ln([230,74],[230,116])+dot(230,88)+ln([230,88],[320,88])+term(324,88,'v_o','r')+T(k)(214,150)+lab(246,50,'R_'+n.d)+lab(254,150,n.q+'_1')+vsrc(50,150,o.rs?'v_s':'v_i');
  d+=o.rs?res(50,150,120,150)+ln([120,150],[184,150])+lab(85,130,'R_S','middle',50):ln([50,150],[184,150]);
  d+=o.deg?res(230,184,230,244)+gnd(230,244)+lab(246,216,'R_'+n.s):ln([230,184],[230,194])+gnd(230,194);
  if(o.caps)d+=dot(150,150)+ln([150,150],[150,104])+cap(150,104,230,104)+dot(230,104)+cap(150,150,150,206)+gnd(150,206)+lab(180,78,n.cf,'middle',50)+lab(166,182,n.ci,'start',46);
  if(o.cl)d+=dot(302,88)+cap(302,88,302,150)+gnd(302,150)+lab(318,122,'C_L');
  return svg(390,o.deg?275:225,d)};
F.cg=k=>{const n=N(k);return svg(390,240,rail(230,24,60,n.v)+res(230,24,230,74)+ln([230,74],[230,86])+dot(230,80)+ln([230,80],[320,80])+term(324,80,'v_o','r')+T(k)(214,120)+ln([184,120],[164,120])+term(160,120,'V_b')+
  ln([230,154],[230,170])+dot(230,170)+ln([230,170],[90,170])+vsrc(90,170,'v_i')+ln([230,170],[230,181])+isrcD(230,194,'I')+ln([230,207],[230,216])+gnd(230,216)+lab(246,50,'R_'+n.d)+lab(254,120,n.q+'_1'))};
F.cd=(k,o={})=>{const n=N(k);let d=rail(230,24,60,n.v)+ln([230,24],[230,66])+T(k)(214,100)+ln([230,134],[230,160])+dot(230,160)+ln([230,160],[320,160])+term(324,160,'v_o','r')+res(230,160,230,220)+gnd(230,220)+lab(246,192,'R_L')+lab(254,100,n.q+'_1')+vsrc(50,100,o.rs?'v_s':'v_i');
  d+=o.rs?res(50,100,110,100)+ln([110,100],[184,100])+lab(80,80,'R_S','middle',50):ln([50,100],[184,100]);
  if(o.caps)d+=dot(124,100)+cap(124,100,124,156)+gnd(124,156)+lab(110,176,n.cf,'end',50)+dot(168,100)+cap(168,100,168,160)+ln([168,160],[230,160])+lab(184,132,n.ci,'start',46);
  return svg(390,250,d)};
/* --- mirrors and active loads --- */
F.mirror=()=>svg(380,225,rail(120,24,60,'V_{DD}')+res(120,24,120,84)+ln([120,84],[120,116])+dot(120,104)+mirrorX(136,nmos(136,150))+nmos(224,150)+ln([166,150],[194,150])+dot(180,150)+ln([180,150],[180,104],[120,104])+
  gnd(120,184)+gnd(240,184)+ln([240,116],[240,74])+term(240,70,'V_{out}','r')+flowDown(270,86,116,'I_{out}')+flowDown(78,86,116,'')+lab(68,100,'I_{REF}','end',60)+lab(136,56,'R')+lab(104,150,'M_1','end',50)+lab(264,150,'M_2'));
F.active=()=>svg(390,255,rail(230,24,60,'V_{DD}')+ln([230,24],[230,36])+pmos(214,70)+ln([230,104],[230,138])+dot(230,121)+ln([230,121],[320,121])+term(324,121,'v_o','r')+nmos(214,172)+gnd(230,206)+ln([184,70],[164,70])+term(160,70,'V_b')+
  ln([90,172],[184,172])+vsrc(90,172,'v_i')+lab(254,70,'M_2')+lab(254,172,'M_1'));
F.ota=()=>svg(470,300,ln([140,24],[320,24])+lab(230,10,'V_{DD}','middle',70)+ln([170,24],[170,36])+ln([290,24],[290,36])+mirrorX(186,pmos(186,70))+pmos(274,70)+ln([216,70],[244,70])+dot(230,70)+ln([230,70],[230,114],[170,114])+dot(170,114)+
  ln([170,104],[170,136])+ln([290,104],[290,136])+dot(290,120)+ln([290,120],[390,120])+term(394,120,'v_o','r')+nmos(154,170)+mirrorX(306,nmos(306,170))+ln([124,170],[104,170])+term(100,170,'v_1')+ln([336,170],[356,170])+term(360,170,'v_2','r')+
  ln([170,204],[170,222],[290,222],[290,204])+dot(230,222)+ln([230,222],[230,235])+isrcD(230,248,'I_{SS}')+ln([230,261],[230,272])+gnd(230,272)+lab(150,70,'M_3','end',50)+lab(314,70,'M_4')+lab(136,148,'M_1','middle',40)+lab(330,148,'M_2','middle',40));
F.pair=(k,o={})=>{const n=N(k),ye=o.deg?214:164,yj=ye+22;let d=ln([140,24],[320,24])+lab(230,10,n.v,'middle',70);
  d+=[170,290].map(x=>res(x,24,x,74)+ln([x,74],[x,96])+dot(x,86)+(o.deg?res(x,164,x,214):'')).join('')+ln([170,86],[116,86])+term(112,86,'v_{o1}')+ln([290,86],[344,86])+term(348,86,'v_{o2}','r')+T(k)(154,130)+mirrorX(306,T(k)(306,130));
  d+=o.rb?res(124,130,64,130)+term(60,130,'v_1')+res(336,130,396,130)+term(400,130,'v_2','r')+lab(94,150,'R_S','middle',50)+lab(366,150,'R_S','middle',50):ln([124,130],[104,130])+term(100,130,'v_1')+ln([336,130],[356,130])+term(360,130,'v_2','r');
  d+=ln([170,ye],[170,yj],[290,yj],[290,ye])+dot(230,yj)+ln([230,yj],[230,yj+13])+isrcD(230,yj+26,k==='bjt'?'I_{EE}':'I_{SS}')+ln([230,yj+39],[230,yj+48])+gnd(230,yj+48)+lab(186,50,'R_'+n.d)+lab(274,50,'R_'+n.d,'end',40);
  if(o.deg)d+=lab(186,190,'R_S')+lab(274,190,'R_S','end',40);
  return svg(470,yj+72,d)};
F.half=m=>{const c=m==='cm',d=rail(230,24,60,'V_{DD}')+res(230,24,230,74)+ln([230,74],[230,96])+dot(230,84)+ln([230,84],[320,84])+term(324,84,'v_{o1}','r')+nmos(214,130)+ln([60,130],[184,130])+vsrc(60,130,c?'v_{cm}':RAW`\frac{v_{id}}2`)+(c?res(230,164,230,224)+gnd(230,224)+lab(246,196,'2R_{SS}'):gnd(230,164))+lab(246,50,'R_D')+lab(254,130,'M_1');return svg(390,c?250:215,d)};
/* --- frequency --- */
F.coupling=()=>svg(500,170,vsrc(44,60,'v_s')+res(44,60,104,60)+cap(104,60,160,60)+ln([160,60],[220,60])+dot(174,60)+res(174,60,174,124)+gnd(174,124)+`<polygon points="220,32 220,88 268,60" ${S}/>`+lab(238,60,'A','middle',30)+ln([268,60],[276,60])+res(276,60,336,60)+cap(336,60,392,60)+ln([392,60],[446,60])+dot(410,60)+res(410,60,410,124)+gnd(410,124)+term(450,60,'v_o','r')+
  lab(74,40,'R_S','middle',50)+lab(132,34,'C_1','middle',50)+lab(190,94,'R_{in}')+lab(306,40,'R_o','middle',50)+lab(364,34,'C_2','middle',50)+lab(426,94,'R_L'));
F.ft=()=>svg(380,215,isrc(70,150,'i_{in}')+ln([70,137],[70,110],[184,110])+gnd(70,163)+nmos(214,110)+gnd(230,144)+ln([230,76],[230,36],[310,36],[310,144])+gnd(310,144)+arrowHead(264,36,-1,0,9)+lab(270,18,'i_{out}','middle',60)+dot(140,110)+ln([140,110],[140,56])+cap(140,56,230,56)+dot(230,56)+cap(140,110,140,160)+gnd(140,160)+lab(186,34,'C_{GD}','middle',50)+lab(156,140,'C_{GS}','start',50)+lab(252,110,'M_1'));
/* --- feedback --- */
F.block=(mix,samp,a='A',k='K')=>{let d=box(190,40,90,70,a)+box(190,170,90,60,k);
  d+=mix==='series'?src(80,135,'V_s')+ln([80,122],[80,55],[190,55])+ln([80,148],[80,215],[190,215])+ln([190,95],[150,95],[150,185],[190,185])+lab(172,200,'V_f','middle',34)+lab(172,75,'V_i','middle',34):
    isrc(80,135,'I_s')+ln([80,122],[80,55],[190,55])+ln([80,148],[80,215],[190,215])+dot(150,55)+ln([150,55],[150,185],[190,185])+ln([190,95],[116,95],[116,215])+dot(116,215)+arrowHead(150,150,0,1,9)+lab(156,140,'I_f','start',34);
  d+=gnd(80,215);
  d+=samp==='V'?ln([280,55],[390,55])+ln([280,185],[320,185],[320,55])+dot(320,55)+ln([280,95],[350,95],[350,215])+ln([280,215],[390,215])+dot(350,215)+ln([390,55],[390,100])+res(390,100,390,160)+ln([390,160],[390,215])+lab(406,130,'R_L')+lab(406,60,'V_o'):
    ln([280,55],[390,55],[390,90])+res(390,90,390,150)+ln([390,150],[390,185],[280,185])+ln([280,215],[350,215],[350,95],[280,95])+lab(406,120,'R_L')+arrowHead(390,84,0,1,9)+lab(402,74,'I_o');
  return svg(450,245,d)};
F.loop=(a='A',k='K',ro)=>{let d=term(30,60,'')+arr([34,60],[76,60])+`<circle cx="88" cy="60" r="12" ${S}/>`+lab(66,42,'+','middle',20)+lab(72,86,'-','middle',20)+lab(30,38,'V_s','middle',40)+arr([100,60],[134,60])+box(134,36,70,48,a)+box(134,146,70,44,k)+arr([88,170],[88,72])+ln([134,170],[88,170]);
  d+=ro?res(204,60,264,60)+ln([264,60],[350,60])+dot(282,60)+res(282,60,282,118)+gnd(282,118)+lab(234,40,'R_o','middle',50)+lab(296,92,'R_L')+dot(330,60)+arr([330,60],[330,170],[204,170]):ln([204,60],[300,60])+dot(270,60)+arr([270,60],[270,170],[204,170]);
  return svg(ro?410:360,205,d+term(ro?354:304,60,'V_o','r'))};
/* --- oscillators --- */
const xtal=(x1,x2,y)=>{const c=(x1+x2)/2;return ln([x1,y],[c-12,y])+ln([c-12,y-14],[c-12,y+14])+`<rect x="${c-6}" y="${y-18}" width="12" height="36" ${S}/>`+ln([c+12,y-14],[c+12,y+14])+ln([c+12,y],[x2,y])};
F.crystal=()=>svg(330,185,ln([44,95],[90,95])+term(40,95,'')+dot(90,95)+ln([90,50],[90,140])+ind(90,50,160,50)+cap(160,50,240,50)+cap(90,140,240,140)+ln([240,50],[240,140])+dot(240,95)+ln([240,95],[286,95])+term(290,95,'')+lab(125,28,'L_s','middle',50)+lab(200,24,'C_s','middle',50)+lab(165,166,'C_p','middle',50));
F.pierce=()=>svg(400,235,rail(200,24,60,'V_{DD}')+isrcD(200,48,'I')+ln([200,24],[200,35])+ln([200,61],[200,116])+dot(200,96)+nmos(184,150)+gnd(200,184)+ln([154,150],[110,150])+dot(110,150)+ln([110,150],[110,96])+xtal(110,200,96)+cap(110,150,110,206)+gnd(110,206)+ln([200,96],[330,96])+dot(270,96)+cap(270,96,270,206)+gnd(270,206)+term(334,96,'v_o','r')+lab(155,66,RAW`\text{crystal}`,'middle',70)+lab(90,178,'C_1','end',40)+lab(290,152,'C_2')+lab(222,150,'M_1','start',40));
F.ring=()=>{let d=ln([60,24],[430,24])+lab(245,10,'V_{DD}','middle',70);
  [0,160,320].forEach((x,i)=>{d+=res(x+80,24,x+80,74)+ln([x+80,74],[x+80,96])+dot(x+80,84)+nmos(x+64,130)+gnd(x+80,164)+ln([x+80,84],[x+150,84])+dot(x+110,84)+cap(x+110,84,x+110,140)+gnd(x+110,140)+lab(x+94,50,'R_D')+lab(x+124,116,'C_L','start',28)+(i<2?ln([x+150,84],[x+150,130],[x+194,130]):'')});
  return svg(500,215,d+ln([470,84],[470,200],[14,200],[14,130],[34,130]))};
F.cross=()=>svg(400,310,rail(200,24,60,'V_{DD}')+ln([200,24],[200,50])+dot(200,50)+ind(140,50,200,50)+ind(200,50,260,50)+ln([140,50],[140,156])+ln([260,50],[260,156])+cap(140,84,260,84)+dot(140,84)+dot(260,84)+res(140,116,260,116)+dot(140,116)+dot(260,116)+
  mirrorX(156,nmos(156,190))+nmos(244,190)+dot(140,148)+dot(260,148)+ln([186,190],[192,190],[208,148],[260,148])+ln([214,190],[208,190],[192,148],[140,148])+ln([140,224],[140,240],[260,240],[260,224])+dot(200,240)+ln([200,240],[200,249])+isrcD(200,262,'I_{SS}')+ln([200,275],[200,284])+gnd(200,284)+
  lab(274,50,'L')+lab(274,84,'C')+lab(274,116,'R_P')+lab(122,190,'M_1','end',50)+lab(284,190,'M_2'));
/* --- power --- */
F.trafo=()=>svg(430,240,rail(200,24,60,'V_{CC}')+ln([200,24],[200,30])+ind(200,30,200,110)+ind(246,110,246,30)+ln([219,44],[219,96])+ln([227,44],[227,96])+ln([246,30],[340,30])+dot(310,30)+res(310,30,310,110)+ln([310,110],[246,110])+dot(310,110)+gnd(310,110)+term(344,30,'v_o','r')+lab(326,72,'R_L')+lab(232,130,'n:1','middle',60)+
  ln([200,110],[200,130])+bjt(184,164)+gnd(200,198)+ln([80,164],[154,164])+vsrc(80,164,'v_i')+lab(222,164,'Q_1'));
F.thermal=()=>svg(450,175,isrc(60,105,'P_D')+ln([60,92],[60,50],[84,50])+dot(84,50)+res(84,50,174,50)+dot(174,50)+res(174,50,264,50)+dot(264,50)+res(264,50,354,50)+ln([354,50],[380,50],[380,92])+src(380,105,'T_A')+gnd(60,118)+gnd(380,118)+lab(84,28,'T_J','middle',50)+lab(174,28,'T_C','middle',50)+lab(264,28,'T_S','middle',50)+
  lab(129,76,RAW`\theta_{JC}`,'middle',60)+lab(219,76,RAW`\theta_{CS}`,'middle',60)+lab(309,76,RAW`\theta_{SA}`,'middle',60));
F.limit=()=>svg(460,290,rail(240,24,60,'V_{CC}')+ln([240,24],[240,56])+bjt(224,90)+ln([194,90],[90,90])+term(86,90,'v_i')+dot(164,90)+ln([164,90],[164,96])+mirrorX(180,bjt(180,130))+ln([210,130],[240,130])+dot(240,130)+ln([240,124],[240,130])+res(240,130,240,190)+ln([164,164],[164,190],[240,190])+
  dot(240,190)+ln([240,190],[340,190])+dot(340,190)+res(340,190,340,254)+gnd(340,254)+term(366,190,'v_o','r')+ln([340,190],[362,190])+lab(262,90,'Q_1')+lab(140,130,'Q_2','end',50)+lab(256,160,'R_E')+lab(356,224,'R_L'));

/* transformer-coupled tuned oscillator: the dots make the gate move against the drain */
F.tuned=()=>svg(450,268,ln([230,24],[350,24])+lab(290,10,'V_{DD}','middle',70)+ln([230,24],[230,30])+ind(230,120,230,30)+ln([230,120],[230,156])+dot(230,132)+cap(290,24,290,132)+res(350,24,350,132)+ln([230,132],[384,132])+dot(290,132)+dot(350,132)+term(388,132,'v_o','r')+
  ind(180,30,180,120)+ln([202,52],[202,98])+ln([208,52],[208,98])+`<circle cx="219" cy="112" r="3" fill="${INK}"/><circle cx="191" cy="38" r="3" fill="${INK}"/>`+ln([180,30],[144,30])+term(140,30,'V_b')+ln([180,120],[180,140],[150,140],[150,190],[184,190])+nmos(214,190)+gnd(230,224)+
  lab(240,75,'L','start',24)+lab(205,34,'M','middle',26)+lab(306,78,'C')+lab(364,78,'R')+lab(254,190,'M_1'));
/* --- real applications --- */
F.ecg=()=>svg(560,350,term(66,60,RAW`\text{RA}`)+ln([70,60],[110,60])+opamp(110,80,true)+term(66,280,RAW`\text{LA}`)+ln([70,280],[110,280])+opamp(110,260,false)+
  ln([180,80],[230,80])+dot(200,80)+res(200,80,200,130)+dot(200,130)+ln([200,130],[92,130],[92,100],[110,100])+res(200,130,200,210)+dot(200,210)+ln([200,210],[92,210],[92,240],[110,240])+res(200,210,200,260)+dot(200,260)+ln([180,260],[230,260])+
  res(230,80,300,80)+ln([300,80],[340,80])+dot(320,80)+ln([320,80],[320,150],[370,150])+res(340,80,430,80)+ln([430,80],[470,80],[470,170])+opamp(370,170,false)+ln([440,170],[500,170])+dot(470,170)+term(504,170,'v_o','r')+
  res(230,260,300,260)+ln([300,260],[320,260])+dot(320,260)+ln([320,260],[320,190],[370,190])+res(320,260,320,320)+gnd(320,320)+lab(214,106,'R_1')+lab(214,170,'R_G')+lab(214,236,'R_1')+lab(265,60,'R_2','middle',40)+lab(265,240,'R_2','middle',40)+lab(385,60,'R_2','middle',40)+lab(336,292,'R_2'));
const inamp=(x,y,l)=>`<polygon points="${x},${y-42} ${x},${y+42} ${x+78},${y}" ${S}/>`+lab(x+8,y,l,'start',50);
F.bridge=()=>svg(480,270,rail(150,24,60,'V_{EX}')+ln([90,40],[210,40])+ln([150,24],[150,40])+dot(150,40)+res(90,40,90,120)+res(210,40,210,120)+dot(90,120)+dot(210,120)+res(90,120,90,210)+res(210,120,210,210)+ln([90,210],[210,210])+dot(150,210)+gnd(150,210)+
  ln([210,120],[320,120])+ln([90,120],[60,120],[60,246],[290,246],[290,160],[320,160])+inamp(320,140,'')+lab(328,120,'-')+lab(328,160,'+')+lab(350,140,'G')+ln([398,140],[420,140])+term(424,140,'v_o','r')+lab(74,80,RAW`R-\Delta R`,'end',70)+lab(226,80,RAW`R+\Delta R`,'start',70)+lab(104,168,RAW`R+\Delta R`,'start',70)+lab(226,168,RAW`R-\Delta R`,'start',70));
const led=(x,y1,y2)=>{const c=(y1+y2)/2;return ln([x,y1],[x,c-8])+ln([x,c+8],[x,y2])+`<polygon points="${x-9},${c-8} ${x+9},${c-8} ${x},${c+8}" ${S}/>`+ln([x-9,c+8],[x+9,c+8])+[0,8].map(d=>ln([x+13,c-3+d],[x+21,c-11+d])+arrowHead(x+24,c-14+d,1,-1,6)).join('')};
F.ledmirror=(n=3)=>svg(390,275,ln([120,24],[240,24])+lab(180,10,'V_{CC}','middle',70)+res(120,24,120,114)+ln([120,114],[120,166])+dot(120,150)+mirrorX(136,bjt(136,200))+bjt(224,200)+ln([166,200],[194,200])+dot(180,200)+ln([180,200],[180,150],[120,150])+gnd(120,234)+gnd(240,234)+
  [...Array(n)].map((_,i)=>led(240,24+i*132/n,24+(i+1)*132/n)).join('')+ln([240,156],[240,166])+flowDown(78,120,150,'')+lab(68,134,'I_{REF}','end',60)+lab(136,70,'R')+flowDown(290,126,156,'I_{out}')+lab(104,200,'Q_1','end',50)+lab(264,200,'Q_2')+lab(276,24+66/n,RAW`\text{LED}`,'start',50));
F.cable=()=>svg(430,180,vsrc(50,60,'v_s')+res(50,60,130,60)+ln([130,60],[320,60])+dot(200,60)+cap(200,60,200,124)+gnd(200,124)+dot(320,60)+res(320,60,320,124)+gnd(320,124)+ln([320,60],[356,60])+term(360,60,'v_o','r')+lab(90,40,'R_S','middle',50)+lab(218,94,RAW`C_{cable}`,'start',60)+lab(336,94,'R_{in}'));
F.photo=()=>svg(410,230,gnd(80,140)+ln([80,140],[80,123])+isrc(80,110,'I_{ph}')+ln([80,97],[80,90],[200,90])+dot(150,90)+ln([150,90],[150,40])+res(150,40,310,40)+ln([310,40],[310,110])+opamp(200,110,false)+ln([200,130],[184,130],[184,160])+gnd(184,160)+ln([270,110],[340,110])+dot(310,110)+term(344,110,'v_o','r')+lab(230,20,'R_F','middle',50));

/* --- attach to the problem types that had no figure --- */
const circ=id=>()=>{const c=CIRCUITS.find(x=>x.id===id);return svg(c.w,c.h,c.draw())};
const top={'Series–Shunt':['series','V'],'Shunt–Series':['shunt','I'],'Series–Series':['series','I'],'Shunt–Shunt':['shunt','V']};
const AT={
 g1:q=>{const m=Object.keys(top).find(k=>q.text.includes(k));return F.block(...top[m],'A',RAW`\beta`)},
 g2:circ('noninv'),g3:circ('inv'),g4:()=>F.cs('mos',{deg:true}),g10:()=>F.loop('A_0','K',true),
 o5:F.crystal,o7:F.ring,o8:F.cross,
 f3:()=>F.cd('mos',{rs:true,caps:true}),f4:F.coupling,f6:()=>F.cs('bjt',{rs:true,caps:true}),f7:()=>F.cs('mos',{rs:true,caps:true,cl:true}),f10:F.ft,
 d2:()=>F.pair('bjt',{rb:true}),d5:F.ota,d7:()=>F.pair('mos',{deg:true}),
 p1:()=>PACD.A(),p2:()=>PACD.B(),p3:()=>PACD.AB(),p4:F.trafo,p5:F.thermal,p6:()=>PACD.C(),p7:()=>PACD.D(),p8:F.limit
};
[...GEN,...window.POOLS.flatMap(p=>p.gens)].forEach(g=>{const f=AT[g.id];if(!f)return;const make=g.make.bind(g);g.make=()=>{const q=make();if(!q.fig)q.fig=f(q);return q}});

/* ---------- new problem types ---------- */
const add=(name,gens)=>window.POOLS.find(x=>x.name===name).gens.push(...gens);
const A=(l,v,u='')=>({l,v,u}),V=RAW`\mathrm V`,mA=RAW`\mathrm{mA}`,mS=RAW`\mathrm{mS}`,kO=RAW`\mathrm{k\Omega}`,Om=RAW`\Omega`,MHz=RAW`\mathrm{MHz}`;
add('Circuit Problems',[
 {id:'b6',title:'Current mirror',sub:'R, ratio, error from lambda',make(){
   const vdd=pick([1.8,2.5,3.3]),wl=pick([10,20,40]),n=pick([2,4,5]),vov=pick([0.2,0.25,0.3]),vth=0.5,la=pick([0.05,0.1]),vo=pick([1,1.2,1.5]);
   const ir=.5*.1*wl*vov*vov,vgs=vth+vov,r=(vdd-vgs)/ir,io=n*ir,ioL=io*(1+la*vo)/(1+la*vgs),ro=1/(la*io);
   return{par:{vdd,wl,n,vth,la,vo},fig:F.mirror(),text:RAW`In the mirror shown $\mu_nC_{ox}=100\,\mathrm{\mu A/V^2}$, $V_{TH}=0.5\,\mathrm V$, $(W/L)_1=${wl}$, $(W/L)_2=${n*wl}$ and $V_{DD}=${vdd}\,\mathrm V$. $M_1$ must run at $V_{ov}=${vov}\,\mathrm V$. Take $\lambda=0$ first, then find the output current with $\lambda=${la}\,\mathrm{V^{-1}}$ at $V_{out}=${vo}\,\mathrm V$ (keep $I_{REF}$ unchanged).`,
    ans:[A('I_{REF}',ir,mA),A('R',r,kO),A(RAW`I_{out}\ (\lambda=0)`,io,mA),A(RAW`I_{out}\ (\text{with }\lambda)`,ioL,mA),A(RAW`r_{o2}\approx1/(\lambda I_{out})`,ro,kO),A('V_{out,min}',vov,V)],
    steps:[RAW`$I_{REF}=\tfrac12\mu_nC_{ox}(W/L)_1V_{ov}^2=\mathbf{${nt(ir)}\,mA}$.`,RAW`$M_1$ is diode-connected, so $V_{DS1}=V_{GS}=V_{TH}+V_{ov}=${nt(vgs)}\,\mathrm V$ and $R=\dfrac{V_{DD}-V_{GS}}{I_{REF}}=\mathbf{${nt(r)}\,k\Omega}$.`,RAW`Same $V_{GS}$, so the currents scale with $W/L$: $I_{out}=${n}\,I_{REF}=\mathbf{${nt(io)}\,mA}$.`,RAW`With $\lambda$ the two $V_{DS}$ differ: $I_{out}=${n}\,I_{REF}\dfrac{1+\lambda V_{out}}{1+\lambda V_{GS}}=\mathbf{${nt(ioL)}\,mA}$. The error is zero only at $V_{out}=V_{GS}$.`,RAW`$r_{o2}=\mathbf{${nt(ro)}\,k\Omega}$ (from the $\lambda=0$ current). $M_2$ stays saturated down to $V_{out,min}=V_{ov}=\mathbf{${nt(vov)}\,V}$.`]}}},
 {id:'b7',title:'CS with an active load',sub:'PMOS current source instead of RD',make(){
   const id=pick([0.1,0.2,0.5]),v1=pick([0.15,0.2,0.25]),v2=pick([0.2,0.3]),ln_=pick([0.05,0.1]),lp=pick([0.1,0.2]),vdd=pick([1.8,2.5,3.3]);
   const gm=2*id/v1,r1=1/(ln_*id),r2=1/(lp*id),rout=r1*r2/(r1+r2),av=-gm*rout,rd=vdd/2/id,ar=-gm*rd*r1/(rd+r1);
   return{par:{gm,r1,r2,rd},fig:F.active(),text:RAW`In the stage shown both transistors carry $I_D=${id}\,\mathrm{mA}$ and are saturated: $V_{ov1}=${v1}\,\mathrm V$, $|V_{ov2}|=${v2}\,\mathrm V$, $\lambda_n=${ln_}\,\mathrm{V^{-1}}$, $\lambda_p=${lp}\,\mathrm{V^{-1}}$, $V_{DD}=${vdd}\,\mathrm V$. Compare the gain with a plain resistor load that drops $V_{DD}/2$.`,
    ans:[A('g_{m1}',gm,mS),A('R_{out}',rout,kO),A(RAW`A_v\ (\text{active load})`,av),A(RAW`A_v\ (\text{resistor load})`,ar),A('V_{out,max}',vdd-v2,V)],
    steps:[RAW`$g_{m1}=2I_D/V_{ov1}=\mathbf{${nt(gm)}\,mS}$, $r_{o1}=1/(\lambda_nI_D)=${nt(r1)}\,\mathrm{k\Omega}$, $r_{o2}=1/(\lambda_pI_D)=${nt(r2)}\,\mathrm{k\Omega}$.`,RAW`The gate of $M_2$ is ac ground, so $M_2$ is only the resistor $r_{o2}$: $R_{out}=r_{o1}\parallel r_{o2}=\mathbf{${nt(rout)}\,k\Omega}$.`,RAW`$A_v=-g_{m1}(r_{o1}\parallel r_{o2})=\mathbf{${nt(av)}}$.`,RAW`Resistor load: $R_D=\dfrac{V_{DD}/2}{I_D}=${nt(rd)}\,\mathrm{k\Omega}$, $A_v=-g_{m1}(R_D\parallel r_{o1})=\mathbf{${nt(ar)}}$. The active load gives a large resistance without a large DC drop.`,RAW`$M_2$ needs $|V_{DS2}|\ge|V_{ov2}|$: $V_{out,max}=\mathbf{${nt(vdd-v2)}\,V}$.`]}}},
 {id:'b8',title:'CE, CB and CC stages',sub:'Gain, Rin, Rout without frequency',make(){
   const k=pick(['ce','cb','cc']),ic=pick([0.5,1,2]),be=100,gm=ic/26*1e3,rpi=be/gm,rc=pick([2,4,5]),re=pick([0.1,0.2,0.5]),rl=pick([0.5,1,2]);
   const x=k==='ce'?{n:'CE stage with an unbypassed $R_E$',g:RAW`$R_C=${rc}\,\mathrm{k\Omega}$ and $R_E=${re}\,\mathrm{k\Omega}$`,av:-be*rc/(rpi+(be+1)*re),ri:rpi+(be+1)*re,ro:rc,f:F.cs('bjt',{deg:true}),
      s:[RAW`$R_{in}=r_\pi+(\beta+1)R_E=\mathbf{${nt(rpi+(be+1)*re)}\,k\Omega}$: a resistor in the emitter looks $\beta+1$ times larger from the base.`,RAW`$A_v=-\dfrac{\beta R_C}{r_\pi+(\beta+1)R_E}=\mathbf{${nt(-be*rc/(rpi+(be+1)*re))}}\approx-\dfrac{R_C}{1/g_m+R_E}$.`,RAW`$r_o=\infty$, so the collector shows only $R_{out}=R_C=\mathbf{${nt(rc)}\,k\Omega}$.`]}
    :k==='cb'?{n:'CB stage',g:RAW`$R_C=${rc}\,\mathrm{k\Omega}$`,av:gm*rc,ri:rpi/(be+1),ro:rc,f:F.cg('bjt'),
      s:[RAW`$R_{in}=\dfrac{r_\pi}{\beta+1}\approx\dfrac1{g_m}=\mathbf{${nt(rpi/(be+1))}\,k\Omega}$: low, because the signal enters at the emitter.`,RAW`$A_v=+g_mR_C=\mathbf{${nt(gm*rc)}}$: same size as CE, no inversion.`,RAW`$R_{out}=R_C=\mathbf{${nt(rc)}\,k\Omega}$.`]}
    :{n:'emitter follower (CC)',g:RAW`$R_L=${rl}\,\mathrm{k\Omega}$ at the emitter`,av:(be+1)*rl/(rpi+(be+1)*rl),ri:rpi+(be+1)*rl,ro:rl*rpi/(be+1)/(rl+rpi/(be+1)),f:F.cd('bjt'),
      s:[RAW`$R_{in}=r_\pi+(\beta+1)R_L=\mathbf{${nt(rpi+(be+1)*rl)}\,k\Omega}$: high.`,RAW`$A_v=\dfrac{(\beta+1)R_L}{r_\pi+(\beta+1)R_L}=\mathbf{${nt((be+1)*rl/(rpi+(be+1)*rl))}}$: just below 1, no inversion.`,RAW`$R_{out}=R_L\parallel\dfrac{r_\pi}{\beta+1}=\mathbf{${nt(rl*rpi/(be+1)/(rl+rpi/(be+1)))}\,k\Omega}$ with an ideal source: low.`]};
   return{par:{k,gm,rpi,rc,re,rl},fig:x.f,text:RAW`The ${x.n} shown is biased at $I_C=${ic}\,\mathrm{mA}$ with $\beta=100$, $V_T=26\,\mathrm{mV}$ and $V_A=\infty$. ${x.g}. The source is ideal. Find the midband gain and both resistances ($R_{out}$ includes the resistor at the output).`,
    ans:[A('g_m',gm,mS),A(RAW`r_\pi`,rpi,kO),A('A_v',x.av),A('R_{in}',x.ri,kO),A('R_{out}',x.ro,kO)],steps:[RAW`$g_m=I_C/V_T=\mathbf{${nt(gm)}\,mS}$ and $r_\pi=\beta/g_m=\mathbf{${nt(rpi)}\,k\Omega}$.`,...x.s]}}}
]);
add('Frequency Response',[
 {id:'f11',title:'Any transfer function',sub:'Gain and phase at one frequency',make(){
   const k=pick(['lz','bp','rz']),a=pick([10,50,100]),f1=pick([1,2,5]),f2=pick([100,200]),fz=pick([20,50]),f=pick([10,30,300]);
   const at=x=>Math.atan(x)*180/Math.PI,m=x=>Math.hypot(1,x);
   const o=k==='bp'?{h:RAW`\dfrac{${a}\,(jf/${f1})}{(1+jf/${f1})(1+jf/${f2})}`,mag:a*(f/f1)/m(f/f1)/m(f/f2),ph:90-at(f/f1)-at(f/f2),t:RAW`90{}^\circ-\arctan\frac{${f}}{${f1}}-\arctan\frac{${f}}{${f2}}`,n:'The zero at the origin gives a constant $+90{}^\\circ$ and a $+20$ dB/dec start. Between the poles the gain is flat.'}
    :k==='lz'?{h:RAW`\dfrac{${a}\,(1+jf/${fz})}{(1+jf/${f1})(1+jf/${f2})}`,mag:a*m(f/fz)/m(f/f1)/m(f/f2),ph:at(f/fz)-at(f/f1)-at(f/f2),t:RAW`\arctan\frac{${f}}{${fz}}-\arctan\frac{${f}}{${f1}}-\arctan\frac{${f}}{${f2}}`,n:'A left-half-plane zero lifts both the gain and the phase.'}
    :{h:RAW`\dfrac{${a}\,(1-jf/${fz})}{(1+jf/${f1})(1+jf/${f2})}`,mag:a*m(f/fz)/m(f/f1)/m(f/f2),ph:-at(f/fz)-at(f/f1)-at(f/f2),t:RAW`-\arctan\frac{${f}}{${fz}}-\arctan\frac{${f}}{${f1}}-\arctan\frac{${f}}{${f2}}`,n:'A right-half-plane zero lifts the gain but <b>lowers</b> the phase. That is why it hurts stability.'};
   return{par:{k,a,f1,f2,fz,f},fig:null,text:RAW`$$H(jf)=${o.h}\qquad(f\text{ in kHz})$$ Sketch the gain and phase plots, then find the exact gain and phase at $f=${f}\,\mathrm{kHz}$. ${k==='bp'?'$A_0$ is the midband gain.':'$A_0$ is the DC gain.'}`,
    ans:[A('A_0',20*Math.log10(a),RAW`\mathrm{dB}`),A('|H|',20*Math.log10(o.mag),RAW`\mathrm{dB}`),A(RAW`\angle H`,o.ph,RAW`{}^\circ`)],
    steps:[RAW`$A_0=20\log_{10}${a}=\mathbf{${nt(20*Math.log10(a))}\,dB}$.`,o.n,RAW`Each factor contributes $\sqrt{1+(f/f_i)^2}$: multiply for zeros, divide for poles. $|H|=${nt(o.mag)}=\mathbf{${nt(20*Math.log10(o.mag))}\,dB}$.`,RAW`$\angle H=${o.t}=\mathbf{${nt(o.ph)}{}^\circ}$.`,'Straight lines: a pole bends the gain by $-20$ dB/dec at $f_p$ and the phase by $-90{}^\\circ$ between $0.1f_p$ and $10f_p$. A zero bends the gain up.']}}},
 {id:'f12',title:'Follower output impedance',sub:'Zout against frequency, inductive part',make(){
   const gm=pick([2,4,5]),rs=pick([5,10,20]),c=pick([50,100,200]),fz=1/(2*Math.PI*rs*c*1e-12)/1e6,fp=gm/(2*Math.PI*c*1e-12)/1e6,L=c*1e-15*(rs*1e3-1e3/gm)/(gm*1e-3)*1e9;
   return{par:{gm,rs,c},fig:F.cd('mos',{rs:true,caps:true}),text:RAW`The follower shown has $g_m=${gm}\,\mathrm{mS}$, $R_S=${rs}\,\mathrm{k\Omega}$ and $C_{GS}=${c}\,\mathrm{fF}$. Neglect $C_{GD}$, $R_L$ and $r_o$. Find $Z_{out}(s)$ looking into the source: its low- and high-frequency values, zero and pole, and the series inductance that models the rise.`,
    ans:[A(RAW`|Z_{out}|\ (f\to0)`,1e3/gm,Om),A(RAW`|Z_{out}|\ (f\to\infty)`,rs*1e3,Om),A('f_z',fz,MHz),A('f_p',fp,MHz),A('L',L,RAW`\mathrm{nH}`)],
    steps:[RAW`Apply a test source at the output. $I_x=(g_m+sC_{GS})V_{sg}$ and $V_x=V_{sg}(1+sR_SC_{GS})$, so $Z_{out}=\dfrac{1+sR_SC_{GS}}{g_m+sC_{GS}}$.`,RAW`Low frequency: $1/g_m=\mathbf{${nt(1e3/gm)}\,\Omega}$. High frequency: $C_{GS}$ shorts gate and source, only $R_S=\mathbf{${nt(rs*1e3)}\,\Omega}$ is left.`,RAW`$f_z=\dfrac1{2\pi R_SC_{GS}}=\mathbf{${nt(fz)}\,MHz}$, $f_p=\dfrac{g_m}{2\pi C_{GS}}=\mathbf{${nt(fp)}\,MHz}$ (about $f_T$).`,RAW`Between them $|Z_{out}|$ <b>rises</b>, like an inductor: $L=\dfrac{C_{GS}}{g_m}\left(R_S-\dfrac1{g_m}\right)=\mathbf{${nt(L)}\,nH}$. With a capacitive load this can ring.`]}}}
]);
add('Differential Amplifier',[
 {id:'d8',title:'ECG amplifier',sub:'Heart signal against mains hum',make(){
   const r1=pick([10,20]),rg=pick([4,5,10]),g2=pick([100,200]),vs=pick([0.5,1,1.5]),vc=pick([50,100,200]),db=pick([80,90,100]);
   const a1=1+2*r1/rg,o1=a1*vs,o2=o1*g2/1e3,hum=vc*1e3/10**(db/20),snr=vs*1e3/hum;
   return{par:{r1,rg},fig:F.ecg(),text:RAW`An ECG picks up a heart signal of $${vs}\,\mathrm{mV}$ between the right arm (RA) and the left arm (LA). The body also carries $${vc}\,\mathrm{mV}$ of mains hum, the <b>same</b> on both arms. In the circuit $R_1=${r1}\,\mathrm{k\Omega}$, $R_G=${rg}\,\mathrm{k\Omega}$, all $R_2$ are equal, and the CMRR is $${db}\,\mathrm{dB}$ (referred to the input). A second stage with gain $${g2}$ follows. Class exercise only: never connect a home-made circuit to a person.`,
    ans:[A(RAW`|A_d|`,a1),A(RAW`v_o\ (\text{heart signal})`,o1,RAW`\mathrm{mV}`),A(RAW`\text{after the second stage}`,o2,V),A(RAW`\text{hum referred to the input}`,hum,RAW`\mathrm{\mu V}`),A(RAW`\text{signal}/\text{hum}`,snr)],
    steps:[RAW`The difference appears across $R_G$. The same current flows in both $R_1$: $|A_d|=1+\dfrac{2R_1}{R_G}=\mathbf{${nt(a1)}}$. The last stage has gain 1 and only subtracts.`,RAW`Heart signal: $${nt(a1)}\cdot${vs}=\mathbf{${nt(o1)}\,mV}$, then $\times${g2}=\mathbf{${nt(o2)}\,V}$.`,RAW`CMRR as a ratio: $10^{${db}/20}=${nt(10**(db/20))}$. The hum acts like an input of only $\dfrac{${vc}\,\mathrm{mV}}{${nt(10**(db/20))}}=\mathbf{${nt(hum)}\,\mu V}$.`,RAW`The heart signal is $\mathbf{${nt(snr)}}$ times larger, although the raw hum was $${nt(vc/vs)}$ times larger than the heart signal.`]}}}
]);
add('Circuit Problems',[
 {id:'b9',title:'LED driver with a mirror',sub:'Base-current error, headroom, heat',make(){
   const vcc=pick([12,15]),ir=pick([10,20]),be=pick([50,100,200]),n=pick([2,3]),r=(vcc-.7)/ir,io=ir/(1+2/be),vce=vcc-3*n,pd=vce*io;
   return{par:{vcc,be,n},fig:F.ledmirror(n),text:RAW`A BJT mirror drives ${n} LEDs in series. Each LED drops $3.0\,\mathrm V$. $V_{CC}=${vcc}\,\mathrm V$, $V_{BE}=0.7\,\mathrm V$, $\beta=${be}$, $V_A=\infty$, identical transistors. $I_{REF}$ must be $${ir}\,\mathrm{mA}$.`,
    ans:[A('R',r*1e3,Om),A('I_{out}',io,mA),A('V_{CE2}',vce,V),A('P_{Q2}',pd,RAW`\mathrm{mW}`)],
    steps:[RAW`$R=\dfrac{V_{CC}-V_{BE}}{I_{REF}}=\mathbf{${nt(r*1e3)}\,\Omega}$.`,RAW`$I_{REF}$ also feeds both bases: $I_{REF}=I_C+2I_C/\beta$, so $I_{out}=\dfrac{I_{REF}}{1+2/\beta}=\mathbf{${nt(io)}\,mA}$.`,RAW`$V_{CE2}=V_{CC}-${n}\cdot3.0=\mathbf{${nt(vce)}\,V}$. Far above $0.2\,\mathrm V$, so $Q_2$ is a good current source.`,RAW`$P_{Q2}=V_{CE2}I_{out}=\mathbf{${nt(pd)}\,mW}$. The voltage that the LEDs do not need turns into heat here.`]}}}
]);
add('Oscillators',[
 {id:'o9',title:'Tuned oscillator',sub:'Transformer feedback, frequency, gm,min',make(){
   const l=pick([1,2,5,10]),c=pick([47,100,220]),k=pick([0.1,0.2,0.25]),r=pick([2,5,10]),gm=pick([4,5,8]),f=1/(2*Math.PI*Math.sqrt(l*1e-6*c*1e-12))/1e6,g=1/(k*r);
   return{par:{l,c,k,r},fig:F.tuned(),text:RAW`In the tuned oscillator shown the drain coil is $L=${l}\,\mathrm{\mu H}$ with $C=${c}\,\mathrm{pF}$. A second coil with mutual inductance $M=${nt(k*l)}\,\mathrm{\mu H}$ feeds the gate. The total loss at the drain is $R=${r}\,\mathrm{k\Omega}$ and $g_m=${gm}\,\mathrm{mS}$. The gate draws no current.`,
    ans:[A('f_0',f,MHz),A('M/L',k),A('g_{m,min}',g,mS),A(RAW`\text{loop gain at }f_0`,gm*k*r)],
    steps:[RAW`At resonance $L$ and $C$ cancel: $f_0=\dfrac1{2\pi\sqrt{LC}}=\mathbf{${nt(f)}\,MHz}$, and only $R$ is left at the drain.`,RAW`The second coil carries no current, so $|v_g/v_d|=M/L=\mathbf{${nt(k)}}$.`,RAW`The transistor inverts, and the winding sense (dots) inverts again: together $360{}^\circ$. Swap one winding and it cannot oscillate.`,RAW`$g_mR\dfrac ML\ge1$ gives $g_{m,min}=\dfrac{L}{MR}=\mathbf{${nt(g)}\,mS}$.`,RAW`Loop gain: $${gm}\cdot${r}\cdot${nt(k)}=\mathbf{${nt(gm*k*r)}}$, so it ${gm*k*r>1.0001?'starts':gm*k*r>.9999?'is exactly at the limit':'does not start'}.`]}}}
]);
return F;
})();
