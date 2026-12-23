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
 g10(q){near(q.ans[2].v/q.ans[1].v,1-q.ans[4].v/100,1e-9,'g10 drop')},
 f5(q){const t=q.text,a=num(t,/dfrac\{(\d+)\}/),p1=num(t,/f_\{p1\}=([\d.]+)/),p2=num(t,/f_\{p2\}=([\d.]+)/);
   const fu=cross(f=>a/Math.hypot(1,f/p1)/Math.hypot(1,f/p2)-1,p1/100,1e9);near(q.ans[4].v*1e3,fu,1e-6,'f5 fu');near(q.ans[5].v,-(Math.atan(fu/p1)+Math.atan(fu/p2))*180/Math.PI,1e-6,'f5 phase')},
 f9(q){const t=q.text,gm=num(t,/g_m=([\d.]+)/),rd=num(t,/R_D=([\d.]+)/);near(q.ans[0].v,-gm*rd,1e-9,'f9 gain');if(q.ans[4].v<q.ans[2].v)fail('f9: middle pole below input pole')},
 f10(q){near(q.ans[1].v/q.ans[2].v,num(q.text,/at \$([\d.]+)/),1e-9,'f10')},
 o6(q){const t=q.text,R=num(t,/ \$R=([\d.]+)/)*1e3,C=num(t,/C=([\d.]+)/)*1e-9,r1=num(t,/R_1=([\d.]+)/),r2=num(t,/R_2=([\d.]+)/),b=r1/(r1+r2);
   let v=-b,n=0;const h=R*C/2e4;while(v<b){v+=(1-v)/(R*C)*h;n++}near(q.ans[2].v,2*n*h*1e3,1e-3,'o6 period by integration');
   // in the drawing R1 must be the lower resistor (node to ground)
   const y=l=>+q.fig.match(new RegExp('y="(\\d+)"[^>]*><div[^>]*>\\$'+l+'\\$'))[1];if(!(y('R_1')>y('R_2')))fail('o6: R1 is not the grounded resistor in the drawing')}
};
const N=+process.argv[2]||300,pools=[{name:'Feedback',gens:X.GEN},...X.POOLS];
const ids=new Set();
pools.forEach(p=>p.gens.forEach(g=>{
  if(ids.has(g.id))fail('duplicate id '+g.id);ids.add(g.id);
  for(let i=0;i<N;i++){let q;try{q=g.make()}catch(e){fail(g.id+' throws '+e.message);break}
    made++;q.ans.forEach(a=>{if(!isFinite(a.v)||a.v===0)fail(`${g.id} ${a.l} = ${a.v}`)});
    if(INDEP[g.id]){try{INDEP[g.id](q)}catch(e){fail(g.id+' check: '+e.message);break}}
    if(i<40){texts(q.text,g.id);q.steps.forEach(s=>texts(s,g.id));q.ans.forEach(a=>texts(`$${a.l}$ ${a.u?'$'+a.u+'$':''}`,g.id));if(q.fig)texts(q.fig,g.id+' fig')}
  }}));
X.CARDS.forEach(c=>{[c.q,c.a,c.note,c.trap].forEach(s=>texts(s,'card '+c.id));if(c.fig)texts(c.fig(),'card '+c.id)});
Object.keys(X.TOPICS).forEach(t=>{if(/NaN|Infinity/.test(X.topicCurve(t)))fail('curve '+t)});
['A','B','AB','C','D'].forEach(k=>texts(w.PAC(k),'power class '+k));
X.CIRCUITS.forEach(c=>{texts(c.why,c.id);texts(c.name,c.id);texts(c.draw(),c.id)});
/* phase-shift oscillator: growth must change sign exactly at a gain of 29 */
const src=rd('osc.js').match(/char:\(K\)=>\[([^\]]+)\]/)[1],ch=K=>vm.runInNewContext('['+src+']',{K});
[[15,-1],[28,-1],[30,1],[45,1]].forEach(([K,s])=>{const [a,b,c,d]=ch(K);if(Math.sign(a*d-b*c)!==s||a<0)fail('phase-shift stability at K='+K)});
console.log(`${ids.size} problem types, ${made} problems, ${X.CARDS.length} cards, ${X.CIRCUITS.length} topology circuits, ${tex} formulas: ${bad?bad+' FAILED':'all passed'}`);
process.exit(bad?1:0);
