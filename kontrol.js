/* Checks every problem generator and card without a browser:  node kontrol.js */
const fs=require('fs'),vm=require('vm'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const el=()=>({style:{},classList:{add(){},toggle(){}},appendChild(){},querySelectorAll:()=>[],querySelector:()=>null});
const w={console,Math,JSON,Date,setTimeout,clearTimeout,setInterval,clearInterval,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},location:{hash:''},history:{},
  document:{querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,createElement:el,head:el(),fonts:{ready:{then(){}}}},addEventListener(){},MutationObserver:class{observe(){}}};
w.window=w;w.self=w;vm.createContext(w);
const html=rd('elektronik2.html'),run=(c,n)=>vm.runInContext(c,w,{filename:n});
run(rd('vendor/katex/katex.min.js'),'katex');
run(html.match(/<script>\n?\r?([\s\S]*?)<\/script>/)[1],'inline');
[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!f.startsWith('vendor')).forEach(f=>run(rd(f),f));
run('window.X={GEN,POOLS:window.POOLS,CARDS,CIRCUITS,TOPICS,topicCurve,MODULES,svg}','x');
const X=w.X;let bad=0,made=0,tex=0;const fail=m=>{bad++;if(bad<40)console.log('FAIL',m)};
const seen=new Set();
function texts(s,where){ // every $...$ must be valid KaTeX, and no undefined / NaN may leak into the text
  const plain=String(s).replace(/<svg[\s\S]*?<\/svg>/g,x=>(x.match(/\$[^$]*\$/g)||[]).join(' '));
  if(/undefined|NaN|\[object/.test(plain))fail(where+': '+plain.match(/.{0,40}(undefined|NaN|\[object).{0,20}/)[0]);
  if((plain.replace(/\$\$/g,'$').match(/\$/g)||[]).length%2)fail(where+': odd number of $');
  for(const m of plain.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+)\$/g)){const t=m[1]||m[2];if(seen.has(t))continue;seen.add(t);tex++;
    try{w.katex.renderToString(t.replace(/&lt;/g,'<').replace(/&amp;/g,'&'),{throwOnError:true,strict:false})}catch(e){fail(where+': '+e.message.slice(0,140))}}
}
const near=(a,b,t,m)=>{if(!(Math.abs(a-b)<=t*Math.abs(b)))fail(`${m}: ${a} vs ${b}`)};
const num=(s,re)=>{const m=s.match(re);if(!m)throw Error('no match '+re);return parseFloat(m[1])};
/* bisection on a log axis */
const cross=(f,lo,hi)=>{for(let i=0;i<200;i++){const m=Math.sqrt(lo*hi);f(m)>0?lo=m:hi=m}return lo};
/* independent checks: solve the circuit equations again from the numbers printed in the text */
const INDEP={
 g11(q){const t=q.text,gm=num(t,/g_m=([\d.]+)/)*1e-3,rd=num(t,/R_D=([\d.]+)/)*1e3,r1=num(t,/R_1=([\d.]+)/),r2=num(t,/R_2=([\d.]+)/),k=r2/(r1+r2);
   // Vs=1: Vo=-id*RD, id=gm(k Vo-1)
   const vo=gm*rd/(1+gm*k*rd),iin=-gm*(k*vo-1);near(q.ans[2].v,vo,1e-9,'g11 gain');near(q.ans[3].v,1/iin,1e-9,'g11 Rin');near(q.ans[4].v,1/(1/rd+gm*k),1e-9,'g11 Rout')},
 g12(q){const t=q.text,g1=num(t,/g_\{m1\}=([\d.]+)/),g2=num(t,/g_\{m2\}=([\d.]+)/),rd=num(t,/R_D=([\d.]+)/),r1=num(t,/R_1=([\d.]+)/),r2=num(t,/R_2=([\d.]+)/);
   // exact node equations: id1=g1(1-F), i2=g2*RD*id1, i2=(Vo-F)/R2, id1+i2=F/R1
   const P=g2*rd,id=g1/(1+g1*r1*(1+P)),F=r1*id*(1+P),vo=F+r2*P*id;near(q.ans[3].v,vo,.03,'g12 gain vs exact')},
 g10x(q){near(q.ans[2].v/q.ans[1].v,1-q.ans[4].v/100,1e-9,'g10 drop')},
 f5(q){const t=q.text,a=num(t,/dfrac\{(\d+)\}/),p1=num(t,/f_\{p1\}=([\d.]+)/),p2=num(t,/f_\{p2\}=([\d.]+)/);
   const fu=cross(f=>a/Math.hypot(1,f/p1)/Math.hypot(1,f/p2)-1,p1/100,1e9);near(q.ans[4].v*1e3,fu,1e-6,'f5 fu');near(q.ans[5].v,-(Math.atan(fu/p1)+Math.atan(fu/p2))*180/Math.PI,1e-6,'f5 phase')},
 f9(q){const t=q.text,gm=num(t,/g_m=([\d.]+)/),rd=num(t,/R_D=([\d.]+)/);near(q.ans[0].v,-gm*rd,1e-9,'f9 gain');if(q.ans[4].v<q.ans[2].v)fail('f9: middle pole below input pole')},
 f10(q){near(q.ans[1].v/q.ans[2].v,num(q.text,/at \$([\d.]+)/),1e-9,'f10')},
 o6(q){const t=q.text,R=num(t,/ \$R=([\d.]+)/)*1e3,C=num(t,/C=([\d.]+)/)*1e-9,r1=num(t,/R_1=([\d.]+)/),r2=num(t,/R_2=([\d.]+)/),b=r1/(r1+r2);
   let v=-b,n=0;const h=R*C/2e4;while(v<b){v+=(1-v)/(R*C)*h;n++}near(q.ans[2].v,2*n*h*1e3,1e-3,'o6 period by integration');
   // in the drawing R1 must be the lower resistor (node to ground)
   const y=l=>+q.fig.match(new RegExp('y="(\\d+)"[^>]*><div[^>]*>\\$'+l+'\\$'))[1];if(!(y('R_1')>y('R_2')))fail('o6: R1 is not the grounded resistor in the drawing')}
};
/* ---------- circuit solver: complex nodal analysis, so answers are checked without using the formulas ---------- */
const cx=(r,i=0)=>({r,i}),cm=(a,b)=>cx(a.r*b.r-a.i*b.i,a.r*b.i+a.i*b.r),cd=(a,b)=>{const d=b.r*b.r+b.i*b.i;return cx((a.r*b.r+a.i*b.i)/d,(a.i*b.r-a.r*b.i)/d)},cs=(a,b)=>cx(a.r-b.r,a.i-b.i),ab=a=>Math.hypot(a.r,a.i),deg=a=>Math.atan2(a.i,a.r)*180/Math.PI;
/* parts: ['R',a,b,ohm] ['C',a,b,F] ['L',a,b,H] ['G',out+,out-,in+,in-,S] (current out+ -> out- inside) ['V',a,b,volt] ['I',a,b,amp] (pushes current into b) ['E',a,b,in+,in-,gain]; node 0 is ground */
function solve(parts,f=0){
  const w=2*Math.PI*f,nm=[...new Set(parts.flatMap(p=>p[0]==='G'||p[0]==='E'?p.slice(1,5):p.slice(1,3)))].filter(x=>x!==0),ix=Object.fromEntries(nm.map((x,i)=>[x,i])),vs=parts.filter(p=>p[0]==='V'||p[0]==='E'),n=nm.length+vs.length;
  const M=Array.from({length:n},()=>Array.from({length:n+1},()=>cx(0))),add=(a,b,y)=>{if(a!==0&&b!==0){const c=M[typeof a==='number'&&a<0?-a-1:ix[a]],k=typeof b==='number'&&b<0?-b-1:ix[b];c[k]=cx(c[k].r+y.r,c[k].i+y.i)}};
  const Y=(a,b,y)=>{const m=cx(-y.r,-y.i);add(a,a,y);add(b,b,y);add(a,b,m);add(b,a,m)};
  let e=nm.length;
  parts.forEach(p=>{const [t,a,b]=p;
    if(t==='R')Y(a,b,cx(1/p[3]));if(t==='C')Y(a,b,cx(0,w*p[3]));if(t==='L')Y(a,b,cx(0,-1/(w*p[3])));
    if(t==='G'){add(a,p[3],cx(p[5]));add(a,p[4],cx(-p[5]));add(b,p[3],cx(-p[5]));add(b,p[4],cx(p[5]))}
    if(t==='I'){if(a!==0)M[ix[a]][n].r-=p[3];if(b!==0)M[ix[b]][n].r+=p[3]}
    if(t==='V'||t==='E'){const k=-(e+1);add(a,k,cx(1));add(b,k,cx(-1));add(k,a,cx(1));add(k,b,cx(-1));if(t==='V')M[e][n]=cx(p[3]);else{add(k,p[3],cx(-p[5]));add(k,p[4],cx(p[5]))}e++}});
  for(let i=0;i<n;i++){let p=i;for(let r=i;r<n;r++)if(ab(M[r][i])>ab(M[p][i]))p=r;[M[i],M[p]]=[M[p],M[i]];
    for(let r=0;r<n;r++)if(r!==i&&ab(M[r][i])){const q=cd(M[r][i],M[i][i]);for(let c=i;c<=n;c++)M[r][c]=cs(M[r][c],cm(q,M[i][c]))}}
  const o={};nm.forEach((x,i)=>o[x]=cd(M[i][n],M[i][i]));return o;
}
const g=(q,re)=>num(q.text,re),av=(q,i)=>q.ans[i].v;
const mean=(fn,n=2e4)=>{let s=0;for(let i=0;i<n;i++)s+=fn((i+.5)/n*2*Math.PI);return s/n};
const RAWr=(l,u)=>new RegExp(l.replace(/[\\${}()^+*?.|[\]]/g,'\\$&')+'=(-?[\\d.]+)'+(u||''));
const val=(q,l)=>g(q,RAWr(l));
Object.assign(INDEP,{
 g3(q){const a=val(q,'R_1'),b=val(q,'R_2'),A0=q.text.match(/A_0=([\d.]+)(?:\\times10\^\{?(\d+)\}?)?/),a0=+A0[1]*10**(+A0[2]||0),v=solve([['V','s',0,1],['R','s','x',a],['R','x','o',b],['E','o',0,0,'x',a0]]);near(av(q,1),v.o.r,1e-6,'g3 gain');near(av(q,2)/1e3,a*1/(1-v.x.r)-a,1e-4,'g3 Rin')},
 g4(q){const gm=val(q,'g_m'),rs=val(q,'R_S'),v=solve([['V','i',0,1],['G','o','s','i','s',gm],['R','s',0,rs],['R','o',0,av(q,2)]]);near(-v.o.r,num(q.text,/\|A_v\|=\\mathbf\{([\d.]+)/),2e-2,'g4 gain')},
 g10(q){const a=num(q.text,/gain of \$([\d.]+)/),ro=num(q.text,/resistance of \$([\d.]+)/),rl=val(q,'R_L'),k=val(q,'K');const t=(p)=>solve([['V','s',0,1],['E','f',0,'o',0,k],['E','a',0,'s','f',a],['R','a','o',ro],['R','o',0,p]]).o.r;near(av(q,1),t(1e12),1e-6,'g10 no load');near(av(q,2),t(rl),1e-9,'g10 load')},
 o1(q){const find=/R=[\d.]/.test(q.text),c=val(q,'C')*1e-9,r=(find?val(q,'R'):q.ans.find(a=>a.l==='R').v)*1e3,f=find?av(q,0):1/(2*Math.PI*r*c),v=solve([['V','o',0,1],['R','o','m',r],['C','m','p',c],['R','p',0,r],['C','p',0,c]],f);near(ab(v.p),1/3,1e-6,'o1 ratio');if(Math.abs(deg(v.p))>.01)fail('o1 phase');
   if(!find)near(f,num(q.text,/f_0=([\d.]+)/)*(/f_0=[\d.]+\\,\\mathrm\{kHz/.test(q.text)?1e3:1),1e-6,'o1 design')},
 o2(q){const r=val(q,'R')*1e3,c=val(q,'C')*1e-9,v=solve([['V','a',0,1],['C','a','b',c],['R','b',0,r],['C','b','d',c],['R','d',0,r],['C','d','e',c],['R','e',0,r]],av(q,0));near(1/ab(v.e),av(q,2),1e-6,'o2 gain');near(Math.abs(deg(v.e)),180,1e-6,'o2 phase')},
 o3(q){const l=val(q,'L')*1e-6,c1=val(q,'C_1')*1e-12,c2=val(q,'C_2')*1e-12,r=val(q,'R')*1e3,v=solve([['I',0,'d',av(q,4)*1e-3],['R','d',0,r],['C','d',0,c2],['L','d','g',l],['C','g',0,c1]],av(q,1)*1e6);near(v.g.r,-1,1e-5,'o3 loop gain at gm,min');if(Math.abs(v.g.i)>1e-4)fail('o3 phase')},
 o4(q){const l1=val(q,'L_1')*1e-6,l2=val(q,'L_2')*1e-6,c=val(q,'C')*1e-12,r=val(q,'R')*1e3,v=solve([['I',0,'d',av(q,3)*1e-3],['R','d',0,r],['L','d',0,l2],['C','d','g',c],['L','g',0,l1]],av(q,1)*1e6);near(v.g.r,-1,1e-5,'o4 loop gain at gm,min');if(Math.abs(v.g.i)>1e-4)fail('o4 phase')},
 o5(q){const l=val(q,'L_s'),c=val(q,'C_s')*1e-15,p=val(q,'C_p')*1e-12,z=f=>ab(solve([['I',0,'a',1],['L','a','b',l],['C','b',0,c],['C','a',0,p]],f).a),fs=av(q,0)*1e6,fp=av(q,1)*1e6;if(!(z(fs)<z(fs*1.0001)/50&&z(fs)<z(fs*.9999)/50))fail('o5 fs is not the zero');if(!(z(fp)>50*z(fp*1.0001)&&z(fp)>50*z(fp*.9999)))fail('o5 fp is not the pole')},
 o7(q){const r=val(q,'R_D')*1e3,c=val(q,'C_L')*1e-15,gm=av(q,2)*1e-3,p=[['V','n0',0,1]];[0,1,2].forEach(i=>p.push(['G','n'+(i+1),0,'n'+i,0,gm],['R','n'+(i+1),0,r],['C','n'+(i+1),0,c]));const v=solve(p,av(q,1)*1e9).n3;near(v.r,1,1e-6,'o7 loop gain');if(Math.abs(v.i)>1e-6)fail('o7 phase')},
 o8(q){const l=val(q,'L')*1e-9,c=val(q,'C')*1e-12,v=solve([['I','b','a',1],['L','a','b',l],['C','a','b',c],['R','a','b',av(q,1)],['G','a',0,'b',0,av(q,2)*.999e-3],['G','b',0,'a',0,av(q,2)*.999e-3],['R','a',0,1e9],['R','b',0,1e9]],av(q,0)*1e9);if(!(ab(cs(v.a,v.b))>500*av(q,1)))fail('o8: gm,min does not cancel R_P')},
 f3(q){const gm=val(q,'g_m')*1e-3,rl=val(q,'R_L')*1e3,rs=val(q,'R_S')*1e3,cg=val(q,'C_{GS}')*1e-12,cd_=val(q,'C_{GD}')*1e-12,v=solve([['V','s',0,1],['R','s','g',rs],['C','g',0,cd_],['C','g','o',cg],['G',0,'o','g','o',gm],['R','o',0,rl]],av(q,2)*1e4);near(v.o.r,av(q,0),1e-3,'f3 gain');const lag=-deg(v.g)*Math.PI/180/(2*Math.PI*av(q,2)*1e4);near(1/(2*Math.PI*lag)/1e6,av(q,2),.02,'f3 input pole')},
 f4(q){const c=[val(q,'C_1')*1e-6,val(q,'C_2')*1e-6],R=['R_S','R_{in}','R_o','R_L'].map(k=>val(q,k)*1e3);[[0,0,1],[1,2,3]].forEach(([i,a,b])=>{const h=f=>ab(solve([['V','s',0,1],['R','s','x',R[a]],['C','x','y',c[i]],['R','y',0,R[b]]],f).y);near(h(av(q,i))/h(1e9),Math.SQRT1_2,1e-5,'f4 pole '+(i+1))})},
 f6(q){const gm=av(q,0)*1e-3,rp=av(q,1)*1e3,cp=av(q,2)*1e-12,cu=val(q,'C_\\mu')*1e-12,rs=val(q,'R_S')*1e3,rc=val(q,'R_C')*1e3,n=f=>solve([['V','s',0,1],['R','s','b',rs],['R','b',0,rp],['C','b',0,cp],['C','b','c',cu],['G','c',0,'b',0,gm],['R','c',0,rc]],f);near(n(1).c.r,av(q,3),1e-6,'f6 gain');
   let lo=1e5,hi=1e10;const a=ab(n(1).c);const f3=cross(f=>ab(n(f).c)-a/Math.SQRT2,lo,hi);near(f3/1e6,av(q,5),.12,'f6 Miller pole vs exact')},
 f7(q){const gm=val(q,'g_m')*1e-3,rs=val(q,'R_S')*1e3,rd=val(q,'R_D')*1e3,cg=val(q,'C_{GS}')*1e-15,cd_=val(q,'C_{GD}')*1e-15,cl=val(q,'C_L')*1e-15,f=1e3,v=solve([['V','s',0,1],['R','s','g',rs],['C','g',0,cg],['C','g','d',cd_],['G','d',0,'g',0,gm],['R','d',0,rd],['C','d',0,cl]],f).d,b1=-Math.atan(v.i/v.r)/(2*Math.PI*f)-cd_/gm;near((av(q,0)+av(q,2)+av(q,3))*1e-12,b1,1e-4,'f7 sum of time constants')},
 f12(q){const {gm,rs,c}=q.par,z=f=>ab(solve([['I',0,'o',1],['R','g',0,rs*1e3],['C','g','o',c*1e-15],['G',0,'o','g','o',gm*1e-3]],f).o);near(z(1),av(q,0),1e-6,'f12 low');near(z(1e14),av(q,1),1e-3,'f12 high');
   const fz=av(q,2)*1e6,fp=av(q,3)*1e6,m=Math.sqrt(fz*fp);near(z(m),av(q,0)*Math.hypot(1,m/fz)/Math.hypot(1,m/fp),1e-6,'f12 shape')},
 f11(q){const {k,a,f1,f2,fz,f}=q.par,one=x=>cx(1,x);let h=k==='bp'?cm(cx(a),cx(0,f/f1)):cm(cx(a),one(k==='rz'?-f/fz:f/fz));h=cd(cd(h,one(f/f1)),one(f/f2));near(av(q,1),20*Math.log10(ab(h)),1e-9,'f11 gain');const d=((av(q,2)-deg(h))%360+540)%360-180;if(Math.abs(d)>1e-6)fail('f11 phase')},
 d2(q){const gm=av(q,1)*1e-3,rp=av(q,2)*1e3,rc=val(q,'R_C')*1e3,rs=val(q,'R_S')*1e3,n=r=>solve([['V','a',0,.5],['V','b',0,-.5],['R','a','x',r],['R','b','y',r],['R','x','e',rp],['R','y','e',rp],['G','c','e','x','e',gm],['G','k','e','y','e',gm],['R','c',0,rc],['R','k',0,rc],['R','e',0,1e9]]);let v=n(1e-3);near(av(q,4),Math.abs(v.c.r-v.k.r),1e-4,'d2 Ad');near(av(q,3)*1e3,1/((.5-v.e.r)/rp),1e-4,'d2 Rid');v=n(rs);near(av(q,6),Math.abs(v.c.r-v.k.r),1e-4,'d2 with RS')},
 d3(q){const gm=av(q,0)*1e-3,rd=val(q,'R_D')*1e3,rss=val(q,'R_{SS}')*1e3,n=(a,b)=>solve([['V','a',0,a],['V','b',0,b],['G','c','s','a','s',gm],['G','k','s','b','s',gm],['R','c',0,rd],['R','k',0,rd],['R','s',0,rss]]);near(av(q,1),-n(.5,-.5).c.r,1e-6,'d3 Ad');near(av(q,2),-n(1,1).c.r,1e-6,'d3 Acm')},
 d5(q){const gm=av(q,0)*1e-3,rn=av(q,1)*1e3,rp=av(q,2)*1e3,v=solve([['V','a',0,.5],['V','b',0,-.5],['G','x','s','a','s',gm],['G','o','s','b','s',gm],['R','x','s',rn],['R','o','s',rn],['G','x',0,'x',0,gm],['G','o',0,'x',0,gm],['R','x',0,rp],['R','o',0,rp],['R','s',0,1e7]]);near(av(q,3),Math.abs(v.o.r),.03,'d5 gain vs exact')},
 d6(q){const gm=av(q,0)*1e-3,rd=val(q,'R_D')*1e3,rss=val(q,'R_{SS}')*1e3,v=solve([['V','a',0,1],['G','c','s','a','s',gm],['G','k','s','a','s',gm],['R','c',0,rd*1.01],['R','k',0,rd],['R','s',0,rss]]);if(/=1\\%/.test(q.text))near(av(q,3)*1e-3,Math.abs(v.c.r-v.k.r),1e-3,'d6 CM to DM')},
 d7(q){const gm=av(q,0)*1e-3,rd=val(q,'R_D')*1e3,rs=val(q,'R_S'),v=solve([['V','a',0,.5],['V','b',0,-.5],['G','c','x','a','x',gm],['G','k','y','b','y',gm],['R','x','t',rs],['R','y','t',rs],['R','t',0,1e9],['R','c',0,rd],['R','k',0,rd]]);near(av(q,1),Math.abs(v.c.r-v.k.r),1e-4,'d7 Ad')},
 b1(q){const gm=av(q,1)*1e-3,ro=av(q,2)*1e3,rd=val(q,'R_D')*1e3,r=solve([['I',0,'o',1],['R','x',0,ro],['R','o','x',ro],['G','o','x',0,'x',gm]]).o.r;near(av(q,3)*1e3,r,1e-6,'b1 Rout');const v=solve([['V','i',0,1],['G','x',0,'i',0,gm],['R','x',0,ro],['R','o','x',ro],['G','o','x',0,'x',gm],['R','o',0,rd]]);near(av(q,4),v.o.r,.05,'b1 gain (Gm = gm1) vs exact')},
 b2(q){const gm=av(q,0)*1e-3,rp=av(q,1)*1e3,ro=av(q,2)*1e3,r=solve([['I',0,'o',1],['R','x',0,ro],['R','x',0,rp],['R','o','x',ro],['G','o','x',0,'x',gm]]).o.r;near(av(q,3)*1e3,r,1e-6,'b2 Rout')},
 b7(q){const {gm,r1,r2,rd}=q.par,n=r=>solve([['V','i',0,1],['G','o',0,'i',0,gm],['R','o',0,r1],['R','o',0,r]]).o.r;near(av(q,2),n(r2),1e-9,'b7 active');near(av(q,3),n(rd),1e-9,'b7 resistor')},
 b8(q){const {k,gm,rpi,rc,re,rl}=q.par,Q=(b,c,e)=>[['R',b,e,rpi],['G',c,e,b,e,gm]];
   const net=k==='ce'?[...Q('i','o','e'),['R','e',0,re],['R','o',0,rc]]:k==='cb'?[...Q(0,'o','i'),['R','o',0,rc]]:[...Q('i',0,'o'),['R','o',0,rl]];
   near(av(q,2),solve([['V','i',0,1],...net]).o.r,1e-9,'b8 gain '+k);near(av(q,3),solve([['I',0,'i',1],...net]).i.r,1e-9,'b8 Rin '+k);near(av(q,4),solve([['V','i',0,0],['I',0,'o',1],...net]).o.r,1e-9,'b8 Rout '+k)},
 b6(q){const {vdd,wl,n,vth,la,vo}=q.par,r=av(q,1);let lo=vth,hi=vdd;for(let i=0;i<80;i++){const v=(lo+hi)/2;.05*wl*(v-vth)**2<(vdd-v)/r?lo=v:hi=v}near(av(q,2),.05*wl*n*(lo-vth)**2,1e-6,'b6 Iout from the circuit');
   const k=av(q,0)/(1+la*lo);near(av(q,3),n*k*(1+la*vo),1e-6,'b6 with lambda')},
 p2(q){const vcc=num(q.text,/\\pm([\d.]+)/),rl=val(q,'R_L'),vp=val(q,'V_p'),i=t=>Math.max(0,vp*Math.sin(t)/rl);near(av(q,1),2*vcc*mean(i),1e-4,'p2 PS');near(av(q,0),mean(t=>(vp*Math.sin(t))**2/rl),1e-6,'p2 PL');near(av(q,3),mean(t=>(vcc-vp*Math.sin(t))*i(t)),1e-4,'p2 PD per transistor');
   let best=[0,0];for(let v=0;v<=vcc;v+=vcc/2e4){const p=2*vcc*v/Math.PI/rl-v*v/2/rl;if(p>best[1])best=[v,p]}near(av(q,4),best[0],1e-3,'p2 worst Vp');near(av(q,5),best[1],1e-5,'p2 worst PD')},
 p3(q){const iq=val(q,'I_Q')*1e-3,dv=1e-7;near(av(q,2)*1e-3,(iq*Math.exp(dv/.026)-iq)/dv,1e-4,'p3 gm');/* push the output up by dv: both devices change */const d=iq*Math.exp(dv/.026)-iq*Math.exp(-dv/.026);near(av(q,3),dv/d,1e-4,'p3 rout')},
 p6(q){const vcc=val(q,'V_{CC}'),rl=val(q,'R_L'),th=num(q.text,/theta=([\d.]+)/)*Math.PI/360,im=av(q,4)*1e-3,i=t=>Math.max(0,(Math.cos(t)-Math.cos(th))/(1-Math.cos(th)))*im;near(av(q,3)*1e-3,mean(i),1e-4,'p6 Idc');near(vcc/rl,2*mean(t=>i(t)*Math.cos(t)),1e-4,'p6 fundamental')},
 p7(q){const w=2*Math.PI*num(q.text,/f_0=([\d.]+)/)*1e3,rl=val(q,'R_L'),v=solve([['V','a',0,1],['L','a','o',av(q,5)*1e-6],['C','o',0,av(q,6)*1e-9],['R','o',0,rl]],w/2/Math.PI).o;near(ab(v),Math.SQRT1_2,1e-6,'p7 filter -3 dB')}
});
Object.assign(INDEP,{
 d8(q){const {r1,rg}=q.par,G=1e8,v=solve([['V','p',0,.5],['V','n',0,-.5],['E','a',0,'p','x',G],['E','b',0,'n','y',G],['R','a','x',r1],['R','x','y',rg],['R','y','b',r1],['R','a','m',10],['R','m','o',10],['R','b','k',10],['R','k',0,10],['E','o',0,'k','m',G]]);near(av(q,0),Math.abs(v.o.r),1e-5,'d8 gain')},
 b9(q){const {vcc,be,n}=q.par,ir=(vcc-.7)/av(q,0)*1e3,io=av(q,1);near(io+2*io/be,ir,1e-9,'b9 KCL');near(av(q,3),(vcc-3*n)*io,1e-9,'b9 power')},
 o9(q){const {l,c,k,r}=q.par,v=solve([['V','i',0,1],['G','d',0,'i',0,av(q,2)*1e-3],['L','d',0,l*1e-6],['C','d',0,c*1e-12],['R','d',0,r*1e3],['E','g',0,'d',0,-k]],av(q,0)*1e6);near(v.g.r,1,1e-6,'o9 loop gain at gm,min');if(Math.abs(v.g.i)>1e-6)fail('o9 phase')}
});
/* LC simulator: each characteristic equation must vanish where the solver says the loop gain is 1, and change stability there */
[['tuned',.2],['colpitts',.3],['hartley',.4],['cross',1]].forEach(([t,k])=>{const z=200,R=5e3,need=(t==='cross'?2:1/k)/R,rh=([a,b,c,d])=>a?b*c-a*d:c;
  near(rh(w.lcChar(t,k,z,need,1/R))+1,1,1e-9,'LC limit '+t);if(!(rh(w.lcChar(t,k,z,need*.95,1/R))>0&&rh(w.lcChar(t,k,z,need*1.05,1/R))<0))fail('LC start-up side '+t);
  const [a,b,c,d]=w.lcChar(t,k,z,need,1/R);near(a?Math.sqrt(c/a):Math.sqrt(d/b),1,.02,'LC frequency '+t)});
/* numbers printed in the real-life examples */
{const p2=2*Math.PI,C=f=>1/((p2*f)**2*1e-7)*1e12;[[11.3/.02,565],[20/1.02,19.6],[3*19.6,59],[50/51,.98],[10/110,.091],[1/(p2*(1e5*1e6/1.1e6)*3e-10)/1e3,5.8],[1/(p2*200*3e-10)/1e6,2.7],[5e5/(1+1e5),5],[2**15,32768],[20e-6*86400,1.7],[.01*86400/60,14.4],[C(110.7e6),20.7],[C(98.7e6),26],[Math.sqrt(80),8.94],[Math.PI/4*Math.sqrt(80)/12*100,58.5],[10/.585-10,7.1],[400/4.2,95.2],[10/.952-10,.5]].forEach(([a,b],i)=>near(a,b,.02,'example number '+i))}
/* only pure transfer-function problems may come without a circuit */
const NOFIG=['g5','g9','f5','f11'];
const N=+process.argv[2]||300,pools=[{name:'Feedback',gens:X.GEN},...X.POOLS];
const ids=new Set(),t0=Date.now();
pools.forEach(p=>p.gens.forEach(g=>{
  if(ids.has(g.id))fail('duplicate id '+g.id);ids.add(g.id);
  for(let i=0;i<N;i++){let q;try{q=g.make()}catch(e){fail(g.id+' throws '+e.message);break}
    made++;if(!i&&!q.fig&&!NOFIG.includes(g.id))fail(g.id+' has no circuit');q.ans.forEach(a=>{if(!isFinite(a.v)||a.v===0)fail(`${g.id} ${a.l} = ${a.v}`)});
    if(INDEP[g.id]){try{INDEP[g.id](q)}catch(e){fail(g.id+' check: '+e.message);break}}
    if(i<40){texts(q.text,g.id);q.steps.forEach(s=>texts(s,g.id));q.ans.forEach(a=>texts(`$${a.l}$ ${a.u?'$'+a.u+'$':''}`,g.id));if(q.fig)texts(q.fig,g.id+' fig')}
  }}));
/* the exam: every problem has a real circuit, and drawings come up often */
{const P=w.EXAM.pools(),mix=(m,n)=>{w.EXAM.ex.mix=m;return w.EXAM.paper(P,n)};let dr=0,all=0;
 P.forEach(p=>{if(!p.gens.length)fail('exam topic without problems: '+p.name);p.gens.forEach(g=>{const q=g.make();if(!/<svg/.test(q.fig||''))fail('exam: '+g.id+' has no circuit');if(q.ss)texts(q.ss,g.id+' model')})});
 for(const m of ['syllabus','equal'])for(const n of [5,8,10,12])for(let i=0;i<15;i++){const qs=mix(m,n),d=qs.filter(q=>q.ss).length;all+=n;dr+=d;if(qs.length!==n||d<n/2)fail(`exam ${m} ${n}: ${qs.length} problems, ${d} drawings`)}
 console.log(`exam: ${P.reduce((a,p)=>a+p.gens.length,0)} types, ${Math.round(dr/all*100)}% of the problems ask for a drawing`)}
X.CARDS.forEach(c=>{[c.q,c.a,c.note,c.trap].forEach(s=>texts(s,'card '+c.id));if(c.fig)texts(c.fig(),'card '+c.id)});
Object.keys(X.TOPICS).forEach(t=>{if(/NaN|Infinity/.test(X.topicCurve(t)))fail('curve '+t)});
['A','B','AB','C','D'].forEach(k=>texts(w.PAC(k),'power class '+k));

/* Topics pages: valid formulas, and every card there has a circuit unless it is a pure table */
Object.entries(w.GUIDE).forEach(([k,f])=>f().flat().forEach(h=>{texts(h,'topic '+k);if(!/<svg/.test(h)&&!/<table/.test(h))fail('topic '+k+': card without a circuit')}));
/* Bode plotter against complex arithmetic */
[[100,[1e5],[1e3,1e6]],[100,[-1e5],[1e3,1e6]],[.01,[0],[1e2,1e5]],[-5,[],[0,1e4]]].forEach(([k,z,p])=>[10,3e3,2e5,4e7].forEach(f=>{const t=v=>v===0?cx(0,f):cx(1,f/v);let h=cx(k);z.forEach(v=>h=cm(h,t(v)));p.forEach(v=>h=cd(h,t(v)));const [m,a]=w.bodeEval(k,z,p,f);near(m,20*Math.log10(ab(h)),1e-9,'Bode gain');if(Math.abs(((a-deg(h))%360+540)%360-180)>1e-6)fail('Bode phase')}));
X.CIRCUITS.forEach(c=>{texts(c.why,c.id);texts(c.name,c.id);texts(c.draw(),c.id)});
/* phase-shift oscillator: growth must change sign exactly at a gain of 29 */
const src=rd('osc.js').match(/char:\(K\)=>\[([^\]]+)\]/)[1],ch=K=>vm.runInNewContext('['+src+']',{K});
[[15,-1],[28,-1],[30,1],[45,1]].forEach(([K,s])=>{const [a,b,c,d]=ch(K);if(Math.sign(a*d-b*c)!==s||a<0)fail('phase-shift stability at K='+K)});
console.log(`${ids.size} problem types, ${made} problems, ${X.CARDS.length} cards, ${X.CIRCUITS.length} topology circuits, ${tex} formulas: ${bad?bad+' FAILED':'all passed'}`);
process.exit(bad?1:0);
