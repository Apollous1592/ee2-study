/* ============ ANTENNAS: 3D view, designer, current-to-field chain, array designer, link budget ============ */
(function(){
const M=ANTM,PI=Math.PI,DEG=180/PI,RAW=String.raw;
const dB=x=>10*Math.log10(Math.max(x,1e-30));
const unit=(v,u)=>{const p=[[1e9,'G'],[1e6,'M'],[1e3,'k'],[1,''],[1e-3,'m'],[1e-6,'\\mu '],[1e-9,'n'],[1e-12,'p'],[1e-15,'f']],a=Math.abs(v),x=p.find(q=>a>=q[0]*.9995)||p[p.length-1];return v===0?`0\\,\\mathrm{${u}}`:`${nt(v/x[0],4)}\\,\\mathrm{${x[1]}${u}}`};
const L0=(v,f)=>unit(v*M.C0/(f*1e6),'m'); // wavelengths -> metres at f in MHz
const st_=(l,t)=>stat(l,K(t));
const seg_=(id,list,on)=>`<div class="seg" id="${id}">${list.map(([k,l])=>`<button data-k="${k}" class="${k===on?'on':''}">${l}</button>`).join('')}</div>`;
const segOn=(el,id,f)=>{const s=$('#'+id,el);if(s)s.querySelectorAll('button').forEach(b=>b.onclick=()=>{s.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));f(b.dataset.k)})};

/* ---------- one shared WebGL canvas, moved between the pages ---------- */
const V3=(()=>{
  let ren,scene,cam,root,host,ro,az=.85,el=.42,dist=6.9,tick=null,raf=0;
  const COL=[[0,[.10,.14,.34]],[.35,[.10,.42,.75]],[.6,[.13,.83,.93]],[.82,[.98,.80,.30]],[1,[.98,.45,.20]]];
  const ramp=t=>{t=Math.max(0,Math.min(1,t));for(let i=1;i<COL.length;i++)if(t<=COL[i][0]){const [a,A]=COL[i-1],[b,B]=COL[i],u=(t-a)/(b-a);return A.map((v,k)=>v+(B[k]-v)*u)}return COL[4][1]};
  function draw(){if(!ren||!host||!host.isConnected)return;cam.position.set(dist*Math.cos(el)*Math.cos(az),dist*Math.cos(el)*Math.sin(az),dist*Math.sin(el));cam.lookAt(0,0,0);ren.render(scene,cam)}
  function loop(t){raf=0;if(!tick||!host||!host.isConnected)return;tick(t);draw();raf=requestAnimationFrame(loop)}
  function init(){
    ren=new THREE.WebGLRenderer({antialias:true,alpha:true});ren.setPixelRatio(Math.min(devicePixelRatio||1,2));
    scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(34,1,.1,100);cam.up.set(0,0,1);
    scene.add(new THREE.HemisphereLight(0xffffff,0x2a3040,1));const d=new THREE.DirectionalLight(0xffffff,.8);d.position.set(4,3,8);scene.add(d);
    const ax=(v,c,n)=>{scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(...v)]),new THREE.LineBasicMaterial({color:c,transparent:true,opacity:.7})));const s=textSprite(n,'','#aab2c5',.42);s.position.set(...v.map(x=>x*1.08));scene.add(s)};
    ax([1.7,0,0],0x5b6478,'x');ax([0,1.7,0],0x5b6478,'y');ax([0,0,1.6],0x5b6478,'z');
    root=new THREE.Group();scene.add(root);
    const cv=ren.domElement;cv.style.touchAction='pan-y';let p=null;
    cv.addEventListener('pointerdown',e=>{p=[e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId)}catch(x){}});
    cv.addEventListener('pointermove',e=>{if(!p)return;az-=(e.clientX-p[0])*.008;el=Math.max(-1.5,Math.min(1.5,el+(e.clientY-p[1])*.008));p=[e.clientX,e.clientY];if(!tick)draw()});
    ['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>p=null));
  }
  function size(){if(!host||!ren)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?44:34;cam.updateProjectionMatrix();draw()}
  return{
    ramp,draw,
    mount(h){host=h;tick=null;return loadThree().then(()=>{if(!h.isConnected||host!==h)return false;if(!ren)init();h.prepend(ren.domElement);if(ro)ro.disconnect();ro=new ResizeObserver(size);ro.observe(h);size();return true},()=>{h.innerHTML='<p class="score">The 3D view could not be loaded.</p>';return false})},
    ready:h=>!!ren&&host===h,
    zoom(f){dist=Math.max(3,Math.min(14,dist*f));draw()},
    animate(f){tick=f;if(f&&!raf)raf=requestAnimationFrame(loop)},
    clear(){root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}});root.clear()},
    add:o=>{root.add(o);return o},
    /* radiation pattern as a surface: radius = level */
    pattern(P,o={}){
      const R=o.R||1.5,lev=u=>{const x=u/P.max;return o.db===false?x:Math.max(0,1+dB(x)/(o.range||30))},pos=[],col=[],idx=[];
      for(let i=0;i<=P.nt;i++)for(let j=0;j<=P.np;j++){const th=i*(P.half?PI/2:PI)/P.nt,ph=j*2*PI/P.np,l=lev(P.g[i][j%P.np]),r=Math.max(.001,l*R);
        pos.push(r*Math.sin(th)*Math.cos(ph),r*Math.sin(th)*Math.sin(ph),r*Math.cos(th));col.push(...ramp(l));
        if(i<P.nt&&j<P.np){const a=i*(P.np+1)+j,b=a+P.np+1;idx.push(a,b,a+1,b,b+1,a+1)}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
      root.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:o.opacity||.72,roughness:.6,depthWrite:false})));
    },
    /* wires as one instanced cylinder; returns a function that recolours them for a phase */
    wires(seg,s,rad,off=[0,0,0]){
      const m=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,10),new THREE.MeshStandardMaterial({roughness:.35,metalness:.2}),seg.length),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),X=new THREE.Matrix4();
      const top=Math.max(...seg.map(x=>Math.hypot(x.r,x.i)))||1,c=new THREE.Color();
      seg.forEach((x,i)=>{q.setFromUnitVectors(up,new THREE.Vector3(...x.t));X.compose(new THREE.Vector3(...x.m.map((v,k)=>(v-off[k])*s)),q,new THREE.Vector3(rad,x.L*s*1.04,rad));m.setMatrixAt(i,X)});
      const paint=ph=>{seg.forEach((x,i)=>{const v=ph==null?Math.hypot(x.r,x.i)/top:Math.abs(x.r*Math.cos(ph)-x.i*Math.sin(ph))/top,k=ramp(.25+.75*v);c.setRGB(...k);m.setColorAt(i,c)});m.instanceColor.needsUpdate=true};
      paint(null);root.add(m);return paint;
    },
    ball(p,r,c){const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),new THREE.MeshStandardMaterial({color:c,roughness:.4}));m.position.set(...p);root.add(m);return m},
    ground(R=1.7){const g=new THREE.Mesh(new THREE.CircleGeometry(R,48),new THREE.MeshBasicMaterial({color:0x2b3346,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}));root.add(g)},
    /* animated field on a plane: A[i] = complex value, coloured by its instantaneous value */
    plane(n,half,map,A){
      const pos=[],idx=[],col=new Float32Array(n*n*4);for(let i=0;i<n;i++)for(let j=0;j<n;j++){pos.push(...map(-half+2*half*j/(n-1),-half+2*half*i/(n-1)));if(i<n-1&&j<n-1){const a=i*n+j;idx.push(a,a+1,a+n,a+1,a+n+1,a+n)}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const ca=new THREE.BufferAttribute(col,4);g.setAttribute('color',ca);g.setIndex(idx);
      root.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false})));
      return ph=>{const c=Math.cos(ph),s=Math.sin(ph);for(let i=0;i<A.length;i++){const v=Math.max(-1,Math.min(1,A[i][0]*c-A[i][1]*s)),a=Math.abs(v)**.8;const q=v>0?[.13,.80,.95]:[.98,.55,.12];col[4*i]=q[0];col[4*i+1]=q[1];col[4*i+2]=q[2];col[4*i+3]=.92*a}ca.needsUpdate=true};
    }
  };
})();
const stage=(tools='')=>`<div class="v3" id="v3"><div class="v3b">${tools}<span class="sp"></span><button data-z="1.18" aria-label="Zoom out">−</button><button data-z="0.85" aria-label="Zoom in">+</button></div></div>`;
const zoomers=el=>el.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>V3.zoom(+b.dataset.z));

/* ---------- 2D plots ---------- */
function ctx(cv){const d=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;cv.width=W*d;cv.height=H*d;const c=cv.getContext('2d');c.scale(d,d);c.clearRect(0,0,W,H);c.font='12px Inter, system-ui';c.lineJoin='round';return[c,W,H]}
/* polar cut in dB, 0 deg at the top */
function polar(cv,F,o={}){
  const [c,W,H]=ctx(cv),R=Math.min(W,H)/2-26,x0=W/2,y0=H/2+4,rg=o.range||30;
  c.strokeStyle='#262b36';c.fillStyle='#8b93a7';c.textAlign='center';
  for(let k=1;k<=3;k++){c.beginPath();c.arc(x0,y0,R*k/3,0,2*PI);c.stroke();c.fillText(k===3?'0 dB':String(-rg+rg*k/3),x0+14,y0-R*k/3+12)}
  for(let a=0;a<360;a+=30){const s=Math.sin(a/DEG),q=Math.cos(a/DEG);c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+R*s,y0-R*q);c.stroke();const t=o.sym&&a>180?360-a:a;c.fillText(t+'°',x0+(R+14)*s,y0-(R+12)*q+4)}
  let mx=0;const V=[];for(let i=0;i<=720;i++){const v=F(i/2);V.push(v);if(v>mx)mx=v}
  c.beginPath();V.forEach((v,i)=>{const r=R*Math.max(0,1+dB(v/mx)/rg),a=i/2/DEG,x=x0+r*Math.sin(a),y=y0-r*Math.cos(a);i?c.lineTo(x,y):c.moveTo(x,y)});
  c.fillStyle='rgba(34,211,238,.13)';c.fill();c.strokeStyle='#22d3ee';c.lineWidth=2.4;c.stroke();
  if(o.title){c.fillStyle='#e6e8ee';c.textAlign='left';c.fillText(o.title,8,16)}
}
/* line plot, linear or logarithmic x */
function lplot(cv,o){
  const [c,W,H]=ctx(cv),l=50,r=o.y2?46:14,t=14,b=36,w=W-l-r,h=H-t-b,g=v=>o.log?Math.log10(v):v,X=v=>l+(g(v)-g(o.x0))/(g(o.x1)-g(o.x0))*w,Y=v=>t+(1-(v-o.y0)/(o.y1-o.y0))*h,tick=v=>o.fx?o.fx(v):Math.abs(v)<1e-9?0:+v.toPrecision(4);
  c.strokeStyle='#262b36';c.fillStyle='#8b93a7';c.textAlign='center';
  const xs=[];if(o.log)for(let d=Math.ceil(g(o.x0)-1e-9);d<=g(o.x1)+1e-9;d++)xs.push(10**d);else for(let v=Math.ceil(o.x0/o.dx-1e-9)*o.dx;v<=o.x1+1e-9;v+=o.dx)xs.push(v);
  xs.forEach(v=>{c.beginPath();c.moveTo(X(v),t);c.lineTo(X(v),t+h);c.stroke();c.fillText(tick(v),X(v),t+h+15)});
  c.textAlign='right';for(let v=Math.ceil(o.y0/o.dy-1e-9)*o.dy;v<=o.y1+1e-9;v+=o.dy){c.beginPath();c.moveTo(l,Y(v));c.lineTo(l+w,Y(v));c.stroke();c.fillText(Math.abs(v)<1e-9?0:+v.toPrecision(4),l-7,Y(v)+4)}
  c.textAlign='center';c.fillText(o.xl,l+w/2,H-4);c.save();c.translate(12,t+h/2);c.rotate(-PI/2);c.fillText(o.yl,0,0);c.restore();
  c.save();c.beginPath();c.rect(l,t,w,h);c.clip();
  (o.v||[]).forEach(([x,col,s])=>{c.strokeStyle=c.fillStyle=col;c.setLineDash([5,4]);c.beginPath();c.moveTo(X(x),t);c.lineTo(X(x),t+h);c.stroke();c.setLineDash([]);const right=X(x)>l+w*.75;c.textAlign=right?'right':'left';c.fillText(s||'',X(x)+(right?-5:5),t+14)});
  (o.h||[]).forEach(([y,col,s])=>{c.strokeStyle=c.fillStyle=col;c.setLineDash([5,4]);c.beginPath();c.moveTo(l,Y(y));c.lineTo(l+w,Y(y));c.stroke();c.setLineDash([]);c.textAlign='left';c.fillText(s||'',l+8,Y(y)-5)});
  o.curves.forEach(q=>{c.strokeStyle=q.c;c.lineWidth=2.4;c.beginPath();let on=false;
    const pts=q.p||Array.from({length:601},(_,i)=>{const x=o.log?10**(g(o.x0)+i/600*(g(o.x1)-g(o.x0))):o.x0+i/600*(o.x1-o.x0);return[x,q.f(x)]});
    pts.forEach(([x,y])=>{if(!isFinite(y))return;const v=Math.max(o.y0-1e3,Math.min(o.y1+1e3,y));on?c.lineTo(X(x),Y(v)):c.moveTo(X(x),Y(v));on=true});c.stroke()});
  c.restore();(o.curves.filter(q=>q.n)).forEach((q,i)=>{c.fillStyle=q.c;c.fillRect(l+12+i*150,t+h-12,16,3);c.fillStyle='#e6e8ee';c.textAlign='left';c.fillText(q.n,l+34+i*150,t+h-7)});
}

/* ================= TAB 1: DESIGNER ================= */
const lam='\\lambda';
const TYPES={
 dipole:{n:'Dipole',d:'one straight wire',s:{L:.47},c:[['L','Total length',.1,1.5,.005]],tune:'L',w:'H',cuts:['xz','xy']},
 vee:{n:'Inverted V',d:'two sloping arms',s:{L:.48,ang:110},c:[['L','Total wire length',.2,1,.005],['ang','Angle between the arms',60,180,1,'°']],tune:'L',w:'H',cuts:['xz','xy']},
 folded:{n:'Folded dipole',d:'closed loop, 4 times Rin',s:{L:.46,s:.03},c:[['L','Length',.3,.7,.005],['s','Spacing',.015,.08,.005]],tune:'L',w:'H',cuts:['xz','xy']},
 loop:{n:'Loop',d:'circle fed at the bottom',s:{C:1.08},c:[['C','Circumference',.1,2,.01]],tune:'C',w:'E',cuts:['xy','xz']},
 yagi:{n:'Yagi',d:'reflector and directors',s:{L:.46,Lr:.482,sr:.2,nd:3,Ld:.428,sd:.2},c:[['L','Driven element',.4,.5,.001],['Lr','Reflector length',.44,.56,.001],['sr','Reflector spacing',.05,.35,.005],['nd','Number of directors',0,10,1,''],['Ld','Director length',.36,.47,.001],['sd','Director spacing',.08,.4,.005]],tune:'L',w:'H',cuts:['xz','xy']},
 monopole:{n:'Monopole',d:'over a ground plane',s:{h:.235},c:[['h','Height',.05,.7,.005]],tune:'h',w:'H',cuts:['xz','xy']},
 helix:{n:'Helix',d:'axial mode over ground',s:{C:1.05,S:.23,N:7},c:[['C','Circumference',.6,1.5,.01],['S','Turn spacing',.1,.4,.01],['N','Number of turns',2,12,1,'']],w:'E',cuts:['xz','yz']}
};
const des={t:'yagi',o:{},f:435,a:.003,cu:false,z0:50,view:'pattern',db:true};
Object.keys(TYPES).forEach(k=>des.o[k]={...TYPES[k].s});
const Rs=f=>Math.sqrt(PI*f*1e6*4e-7*PI/5.8e7);
const solveNow=(o=des.o[des.t],sc=1)=>M.solveAnt(des.t,{...o,a:des.a},sc,des.cu?Rs(des.f*sc):0);
const CUT={xz:{l:'x–z plane',f:a=>[a<=180?a:360-a,a<=180?0:180],s:true},yz:{l:'y–z plane',f:a=>[a<=180?a:360-a,a<=180?90:270],s:true},xy:{l:'x–y plane, 0° = x',f:a=>[90,a]}};
/* smallest change of the main length that makes the feed resistive */
function resonance(o,key){
  const [,,lo,hi]=TYPES[des.t].c.find(c=>c[0]===key),X=v=>solveNow({...o,[key]:v}).Z[1],a=Math.max(lo,o[key]*.7),b=Math.min(hi,o[key]*1.3),n=18;let best=null,p=X(a);
  for(let i=1;i<=n;i++){const v=a+(b-a)*i/n,q=X(v);if(p<0&&q>=0){let x=v-(b-a)/n,y=v;for(let k=0;k<12;k++){const m=(x+y)/2;X(m)<0?x=m:y=m}const r=(x+y)/2;if(best===null||Math.abs(r-o[key])<Math.abs(best-o[key]))best=r}p=q}
  return best;
}
/* coordinate search for forward gain, keeping the feed resistance above 20 ohm */
async function maxGain(o,say){
  const score=q=>{const s=solveNow(q);return dB(M.gainAt(s,PI/2,0))-Math.max(0,20-s.Z[0])*.15};
  let b=score(o);const st={L:.004,Lr:.01,sr:.03,Ld:.01,sd:.03};
  for(let pass=0;pass<7;pass++){for(const k in st){if(!o.nd&&(k==='Ld'||k==='sd'))continue;const [,,lo,hi]=TYPES.yagi.c.find(c=>c[0]===k);
      for(const d of [1,-1]){let go=true;while(go){const v=Math.max(lo,Math.min(hi,o[k]+d*st[k])),s=score({...o,[k]:v});go=s>b+1e-4;if(go){b=s;o[k]=v}}}
      say(pass,b);await new Promise(r=>setTimeout(r))}
    for(const k in st)st[k]*=.6}
}
function tabDes(el){
  const T=TYPES[des.t],o=des.o[des.t];
  el.innerHTML=`<div class="card"><div class="eyebrow">Antenna designer</div><h2>Build a wire antenna and see what it radiates</h2>
   <div class="chips tight">${Object.entries(TYPES).map(([k,v])=>`<button data-k="${k}" class="${k===des.t?'on':''}"><b>${v.n}</b><span>${v.d}</span></button>`).join('')}</div>
   <div class="split"><div>${stage(seg_('vw',[['pattern','Pattern'],['wave','Waves']],des.view)+seg_('sc',[['db','dB'],['lin','Linear']],des.db?'db':'lin'))}
     <p class="score" id="cap"></p><div class="two"><canvas class="plot sq" id="p1"></canvas><canvas class="plot sq" id="p2"></canvas></div></div>
   <div>${sl('df','Design frequency',1,3.8,.005,Math.log10(des.f))}${T.c.map(([k,l,a,b,s])=>sl('q_'+k,l,a,b,s,o[k])).join('')}${sl('da','Wire radius',.0005,.006,.0005,des.a)}
     <div class="row opt"><span>Metal</span>${seg_('cu',[['0','Perfect'],['1','Copper']],des.cu?'1':'0')}<span>Feed line</span>${seg_('z0',[['50','50 Ω'],['75','75 Ω'],['200','200 Ω'],['300','300 Ω']],String(des.z0))}</div>
     <div class="row">${T.tune?'<button class="btn" id="tune">Tune to resonance</button>':''}${des.t==='yagi'?'<button class="btn sec" id="opt">Maximise gain</button>':''}<button class="btn sec" id="rst">Reset</button></div>
     <div class="stats" id="st"></div><div id="msg"></div></div></div>
   <h3 style="margin-top:20px">Bandwidth: the same antenna at other frequencies</h3><div class="two"><canvas class="plot" id="s1"></canvas><canvas class="plot" id="s2"></canvas></div><p class="score" id="bw"></p>
   <h3 style="margin-top:20px">Dimensions to build</h3><div id="dim"></div>
   <p class="score">The currents come from a Method of Moments solution of the thin wire, with coupling between all wires. The feed is an ideal gap, the ground is perfect, and there is no boom, support or soil.</p></div>`;
  rm(el);zoomers(el);const g=id=>$('#'+id,el),host=g('v3');let S,P,q=0,late=0,job=0;
  const Ucut=(k,a)=>{const [t,p]=CUT[k].f(a);return S.half&&t>90.001?0:M.intensity(S.seg,t/DEG,p/DEG)};
  function scene(){
    if(!V3.ready(host)||!S)return;V3.animate(null);V3.clear();
    let ext=0;S.seg.forEach(s=>{if(!S.half||s.m[2]>0)ext=Math.max(ext,...s.m.map(Math.abs))});
    const segs=S.half?S.seg.filter(s=>s.m[2]>0):S.seg,wave=des.view==='wave',half=Math.max(1.6,ext*1.7),k=wave?1.75/half:Math.min(4,1.25/ext);
    if(S.half)V3.ground();const paint=V3.wires(segs,k,wave?.016:.022);
    const w=S.wires[0],fp=w.p[S.feed.n];V3.ball(fp.map(v=>v*k),wave?.03:.045,0xffffff);
    if(!wave){V3.pattern(P,{db:des.db});g('cap').textContent=(des.db?'Radius: level in dB, 30 dB from centre to edge. ':'Radius: radiation intensity, linear. ')+'Wire colour: current. White dot: feed. Drag to rotate.';V3.draw();return}
    const n=84,A=[],E=T.w==='E',c=E?1:1;let mx=[];
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=-half+2*half*j/(n-1),z=-half+2*half*i/(n-1);if(S.half&&z<0){A.push([0,0]);continue}
      const F=M.near(S.seg,x,0,z),V=E?F.E:F.H,r=Math.max(.35,Math.hypot(x,z)),a=V[c]*r,b=V[c+3]*r;A.push([a,b]);mx.push(Math.hypot(a,b))}
    mx.sort((a,b)=>a-b);const top=mx[Math.floor(mx.length*.97)]||1;A.forEach(v=>{v[0]/=top;v[1]/=top});
    const move=V3.plane(n,half,(x,z)=>[x*k,0,z*k],A);
    g('cap').textContent=`${E?'Electric':'Magnetic'} field across the x–z plane, slowed down. Blue and orange are opposite signs, one pair is one wavelength. Scaled with distance so the outer waves stay visible.`;
    V3.animate(t=>{const ph=t*.004;move(ph);paint(ph)});
  }
  /* the sweep gives the page a break every 25 ms and stops when something changes */
  async function sweep(){
    const id=++job,fs=[],n=des.t==='helix'?16:36;let t0=performance.now();for(let i=0;i<=n;i++){if(performance.now()-t0>25){await new Promise(r=>setTimeout(r));if(id!==job||!el.isConnected||!g('s1'))return;t0=performance.now()}const s=.85+.3*i/n,x=solveNow(o,s),at=S.half&&des.t==='helix'?[0,0]:P.at;fs.push([s*des.f,M.vswr(x.Z,des.z0),dB(M.gainAt(x,at[0],at[1]))])}
    const p10=10**Math.floor(Math.log10(des.f*.05)),dx=p10*[1,2,5,10].find(v=>v*p10>=des.f*.045),G=fs.map(v=>v[2]),hi=Math.ceil(Math.max(...G)/2)*2+1,base={x0:fs[0][0],x1:fs[n][0],dx,xl:'frequency (MHz)'};
    lplot(g('s1'),{...base,y0:1,y1:6,dy:1,yl:'VSWR',h:[[2,'#f59e0b','VSWR 2']],v:[[des.f,'#34d399','f₀']],curves:[{c:'#22d3ee',p:fs.map(v=>[v[0],v[1]])}]});
    lplot(g('s2'),{...base,y0:hi-13,y1:hi,dy:2,yl:'gain (dBi)',v:[[des.f,'#34d399','f₀']],curves:[{c:'#f59e0b',p:fs.map(v=>[v[0],v[2]])}]});
    let lo=null,up=null;const mid=n/2;if(fs[mid][1]<=2){let a=mid,b=mid;while(a>0&&fs[a-1][1]<=2)a--;while(b<n&&fs[b+1][1]<=2)b++;const X=(p,q)=>p[0]+(2-p[1])/(q[1]-p[1])*(q[0]-p[0]);lo=a?X(fs[a],fs[a-1]):null;up=b<n?X(fs[b],fs[b+1]):null}
    g('bw').innerHTML=fs[mid][1]>2?`VSWR is above 2 at $f_0$ on a $${des.z0}\\,\\Omega$ line. Tune the antenna or change the line.`:`VSWR stays below 2 from ${lo?`$${nt(lo,4)}$`:'below the plot'} to ${up?`$${nt(up,4)}\\,\\mathrm{MHz}$`:'above the plot'}${lo&&up?`, a bandwidth of $${nt((up-lo)/des.f*100,3)}\\%$`:''}.`;rm(g('bw'));
  }
  function dims(){
    const u=v=>K(L0(v,des.f)),row=(a,v,x='')=>`<tr><td>${a}</td><td>${K(nt(v,4)+lam)}</td><td>${u(v)}</td><td>${x}</td></tr>`;let r='';
    if(des.t==='yagi'){r=row('Reflector',o.Lr,`at ${u(-o.sr)}`)+row('Driven element',o.L,'at 0 (feed in the middle)');for(let i=1;i<=o.nd;i++)r+=row('Director '+i,o.Ld,`at ${u(i*o.sd)}`)}
    else if(des.t==='helix')r=row('Diameter',o.C/PI)+row('Turn spacing',o.S,`pitch angle ${(Math.atan(o.S/o.C)*DEG).toFixed(1)}°`)+row('Axial length',o.N*o.S,`${o.N} turns`)+row('Wire length',o.N*Math.hypot(o.C,o.S));
    else if(des.t==='loop')r=row('Circumference',o.C)+row('Diameter',o.C/PI);
    else if(des.t==='vee')r=row('Each arm',o.L/2,`${o.ang}° between the arms`)+row('Height difference',o.L/2*Math.cos(o.ang/2/DEG));
    else if(des.t==='folded')r=row('Length',o.L)+row('Spacing',o.s);
    else r=T.c.map(([k,l])=>row(l,o[k])).join('');
    g('dim').innerHTML=`<table class="gt"><tr><th>Part</th><th>In wavelengths</th><th>At ${nt(des.f,4)} MHz</th><th></th></tr>${r}${row('Wire diameter',2*des.a)}</table>`;
  }
  function upd(){
    q=0;job++;g('dfo').innerHTML=K(unit(des.f*1e6,'Hz'));g('dao').innerHTML=K(L0(des.a,des.f));T.c.forEach(([k,,,,,un])=>g('q_'+k+'o').innerHTML=un===undefined?K(nt(o[k],4)+lam):o[k]+un);
    S=solveNow();P=M.pattern((t,p)=>M.intensity(S.seg,t,p),{half:S.half,nt:S.half?36:60,np:60,m:S.half?14:20});
    const Pin=S.Z[0]/2,D=P.D,e=P.P/Pin,G=D*(des.cu?e:1),v=M.vswr(S.Z,des.z0),main=T.cuts.map(k=>{let p=0,b=0;for(let a=0;a<360;a++){const u=Ucut(k,a);if(u>b){b=u;p=a}}
      const h=d=>{let a=0;while(a<180&&Ucut(k,(p+d*a+360)%360)>b/2)a+=.25;return a};const w=h(1)+h(-1);return w>=350?null:w});
    const fb=des.t==='yagi'?dB(M.intensity(S.seg,PI/2,0)/M.intensity(S.seg,PI/2,PI)):null;
    g('st').innerHTML=st_('Gain',nt(dB(G),3)+'\\,\\mathrm{dBi}')+st_('$Z_{in}$',`${nt(S.Z[0],3)}${S.Z[1]<0?'-':'+'}j${nt(Math.abs(S.Z[1]),3)}\\,\\Omega`)+st_('VSWR',v>99?'>99':nt(v,3))+T.cuts.map((k,i)=>st_('HPBW, '+k,main[i]?nt(main[i],3)+'{}^\\circ':'\\text{omni}')).join('')+(fb!==null?st_('Front to back',nt(fb,3)+'\\,\\mathrm{dB}'):'')+(des.cu?st_('Efficiency',nt(Math.min(1,e)*100,3)+'\\,\\%'):'');rm(g('st'));
    const t=[];if(v<=2)t.push(`<b>Matched.</b> ${nt((1-Math.hypot(...M.gamma(S.Z,des.z0))**2)*100,3)}% of the power enters the antenna.`);
    else t.push(`<b>Mismatch.</b> ${nt(Math.hypot(...M.gamma(S.Z,des.z0))**2*100,3)}% of the power is reflected. ${Math.abs(S.Z[1])>.3*S.Z[0]&&T.tune?(S.Z[1]>0?'The feed is inductive: shorten it.':'The feed is capacitive: make it longer.'):'The feed is almost resistive, so a transformer or another line helps.'}`);
    if(des.t==='helix'){const ok=o.C>=.75&&o.C<=4/3;t.push(ok?`The usual design formula $D_0\\approx15\\,C^2NS/\\lambda^3$ gives $${nt(dB(15*o.C**2*o.N*o.S),3)}\\,\\mathrm{dBi}$. It is known to be optimistic.`:'Outside $\\tfrac34\\lambda<C<\\tfrac43\\lambda$ the helix leaves the axial mode.')}
    g('msg').innerHTML=`<div class="note ${v<=2?'g':'n'}">${t.join('<br>')}</div>`;rm(g('msg'));
    T.cuts.forEach((k,i)=>polar(g('p'+(i+1)),a=>Ucut(k,a),{title:CUT[k].l,sym:CUT[k].s}));
    dims();if(des.view==='pattern')scene();clearTimeout(late);late=setTimeout(()=>{if(!el.isConnected||!g('s1'))return;sweep();if(des.view==='wave')scene()},220);
  }
  const ask=()=>{if(!q)q=requestAnimationFrame(upd)};
  el.querySelectorAll('.chips [data-k]').forEach(b=>b.onclick=()=>{des.t=b.dataset.k;tabDes(el)});
  g('df').oninput=e=>{des.f=+(10**e.target.value).toPrecision(3);ask()};g('da').oninput=e=>{des.a=+e.target.value;ask()};
  T.c.forEach(([k])=>g('q_'+k).oninput=e=>{o[k]=+e.target.value;ask()});
  segOn(el,'cu',k=>{des.cu=k==='1';ask()});segOn(el,'z0',k=>{des.z0=+k;ask()});segOn(el,'vw',k=>{des.view=k;scene()});segOn(el,'sc',k=>{des.db=k==='db';scene()});
  const show=()=>{T.c.forEach(([k])=>g('q_'+k).value=o[k]);upd()};
  if(g('tune'))g('tune').onclick=()=>{const r=resonance(o,T.tune);if(r===null){g('msg').innerHTML='<div class="note r">No resonance near this length. Start closer to half a wavelength.</div>';return}o[T.tune]=+r.toFixed(4);show()};
  if(g('opt'))g('opt').onclick=async e=>{const b=e.currentTarget;b.disabled=true;await maxGain(o,(p,v)=>{b.textContent=`Searching ${p+1}/7, ${v.toFixed(2)} dBi`});if(!el.isConnected||!b.isConnected)return;Object.keys(o).forEach(k=>o[k]=+o[k].toFixed(4));b.disabled=false;b.textContent='Maximise gain';show()};
  g('rst').onclick=()=>{des.o[des.t]={...T.s};tabDes(el)};
  upd();V3.mount(host).then(k=>{if(k)scene()});
}

/* ================= TAB 2: CURRENT -> FIELD -> PARAMETERS ================= */
const CUR={
 inf:{n:'Infinitesimal dipole',d:'constant current, very short',r:[.004,.02,.001],l0:.02,I:'I_0',f:()=>1,F:RAW`E_\theta=j\eta\frac{kI_0l\,e^{-jkr}}{4\pi r}\sin\theta`},
 tri:{n:'Short dipole',d:'triangular current',r:[.02,.1,.005],l0:.05,I:RAW`I_0\left(1-\tfrac{2|z'|}{l}\right)`,f:(z,l)=>1-2*Math.abs(z)/l,F:RAW`E_\theta\approx j\eta\frac{kI_0l\,e^{-jkr}}{8\pi r}\sin\theta`},
 sin:{n:'Finite dipole',d:'sinusoidal current',r:[.1,3,.05],l0:.5,I:RAW`I_0\sin\!\left[k\left(\tfrac l2-|z'|\right)\right]`,f:(z,l)=>Math.sin(2*PI*(l/2-Math.abs(z))),F:RAW`E_\theta=j\eta\frac{I_0e^{-jkr}}{2\pi r}\,\frac{\cos\left(\frac{kl}2\cos\theta\right)-\cos\frac{kl}2}{\sin\theta}`},
 uni:{n:'Long uniform current',d:'constant current, any length',r:[.1,4,.05],l0:1.5,I:'I_0',f:()=>1,F:RAW`E_\theta=j\eta\frac{kI_0l\,e^{-jkr}}{4\pi r}\sin\theta\,\frac{\sin X}{X},\ X=\frac{kl}2\cos\theta`},
 loop:{n:'Small loop',d:'constant current, circle in x–y',r:[.02,.3,.01],l0:.1,I:'I_0',F:RAW`E_\phi=\eta\frac{(ka)^2I_0e^{-jkr}}{4r}\sin\theta`}
};
/* |E| r / I0 as a function of theta, always by numerical integration of the current */
function curField(k,l){
  if(k==='loop')return t=>M.ETA*l*l/4*Math.sin(t);
  const n=Math.max(20,Math.ceil(l*40)),G=[.2113248654,.7886751346],z=[],w=[];for(let i=0;i<n;i++)G.forEach(g=>{const s=-l/2+(i+g)*l/n;z.push(s);w.push(CUR[k].f(s,l)*l/n/2)});
  return t=>{const c=2*PI*Math.cos(t);let r=0,i=0;for(let q=0;q<z.length;q++){r+=w[q]*Math.cos(c*z[q]);i+=w[q]*Math.sin(c*z[q])}return M.ETA/2*Math.sin(t)*Math.hypot(r,i)};
}
/* the whole chain; lengths in wavelengths, I0 in A, r in m, f in MHz */
function chain(k,l,I0,f,r){
  const g=curField(k,l),lm=M.C0/(f*1e6),U=t=>(g(t)*I0)**2/(2*M.ETA),n=400;let P=0,mx=0,at=PI/2;
  for(let i=0;i<n;i++)for(const x of [.2113248654,.7886751346])P+=U((i+x)*PI/n)*Math.sin((i+x)*PI/n)*PI/n/2;P*=2*PI;
  for(let i=0;i<=1800;i++){const u=U(i*PI/1800);if(u>mx*1.0000001){mx=u;at=i*PI/1800}}
  const h=d=>{let t=at;while(t>=0&&t<=PI&&U(t)>mx/2)t+=d*.0005;return t};
  return{U,E:g(at)*I0/r,at:at*DEG,Umax:mx,P,D:4*PI*mx/P,Rr:2*P/I0**2,A:lm*lm/4/PI*4*PI*mx/P,hp:(h(1)-h(-1))*DEG,lm};
}
const cs={k:'sin',l:{},I:1,f:300,r:100};Object.keys(CUR).forEach(k=>cs.l[k]=CUR[k].l0);
function tabCur(el){
  const C=CUR[cs.k],loop=cs.k==='loop';
  el.innerHTML=`<div class="card"><div class="eyebrow">Topic 1</div><h2>From the current to every parameter</h2>
   <div class="chips tight">${Object.entries(CUR).map(([k,v])=>`<button data-k="${k}" class="${k===cs.k?'on':''}"><b>${v.n}</b><span>${v.d}</span></button>`).join('')}</div>
   <div class="split"><div>${stage()}<div class="two"><canvas class="plot sq" id="p1"></canvas><canvas class="plot sq" id="p2"></canvas></div></div>
   <div><div class="formula">$${loop?'I=I_0':`I(z')=${C.I}`}$</div>${sl('cl',loop?'Circumference $C$':'Length $l$',...C.r,cs.l[cs.k])}${sl('ci','Current $I_0$',.1,10,.1,cs.I)}${sl('cf','Frequency',1,4,.01,Math.log10(cs.f))}${sl('cr','Distance $r$',1,5,.01,Math.log10(cs.r))}
    <ol class="chain" id="ch"></ol></div></div></div>`;
  rm(el);zoomers(el);const g=id=>$('#'+id,el),host=g('v3');let X;
  function scene(){if(!V3.ready(host)||!X)return;V3.animate(null);V3.clear();const l=cs.l[cs.k],P={g:[],nt:90,np:48,max:X.Umax};for(let i=0;i<=90;i++)P.g.push(Array(48).fill(X.U(i*PI/90)));
    V3.pattern(P,{db:false,opacity:.6});
    const n=40,seg=loop?Array.from({length:n},(_,i)=>{const a=(i+.5)*2*PI/n;return{m:[.35*Math.cos(a),.35*Math.sin(a),0],t:[-Math.sin(a),Math.cos(a),0],L:.35*2*PI/n,r:1,i:0}}):Array.from({length:n},(_,i)=>{const z=-l/2+(i+.5)*l/n;return{m:[0,0,z*1.6/l],t:[0,0,1],L:1.6/n,r:C.f(z,l),i:0}});
    V3.wires(seg,1,.024);V3.draw()}
  function upd(){
    const l=cs.l[cs.k];X=chain(cs.k,l,cs.I,cs.f,cs.r);
    g('clo').innerHTML=K(nt(l,3)+lam);g('cio').innerHTML=K(nt(cs.I,3)+'\\,\\mathrm A');g('cfo').innerHTML=K(unit(cs.f*1e6,'Hz'));g('cro').innerHTML=K(unit(cs.r,'m'));
    const li=(t,a,b)=>`<li><b>${t}</b><div>$\\displaystyle ${a}$</div><div class="res">$${b}$</div></li>`;
    g('ch').innerHTML=li('Field',C.F,`|E|_{max}=${unit(X.E,'V/m')}\\ \\text{at}\\ \\theta=${nt(X.at,3)}{}^\\circ`)+li('Radiation intensity',RAW`U=\frac{r^2}{2\eta}|E|^2`,`U_{max}=${unit(X.Umax,'W/sr')}`)+li('Radiated power',RAW`P_{rad}=2\pi\int_0^\pi U\sin\theta\,d\theta`,`P_{rad}=${unit(X.P,'W')}`)+
      li('Directivity',RAW`D_0=\frac{4\pi U_{max}}{P_{rad}}`,`D_0=${nt(X.D,4)}=${nt(dB(X.D),3)}\\,\\mathrm{dBi}`)+li('Radiation resistance',RAW`R_r=\frac{2P_{rad}}{I_0^2}`,`R_r=${unit(X.Rr,'\\Omega').replace('\\mathrm{\\Omega}','\\Omega')}`)+li('Effective area',RAW`A_{em}=\frac{\lambda^2}{4\pi}D_0,\ \lambda=${unit(X.lm,'m')}`,`A_{em}=${nt(X.A,4)}\\,\\mathrm{m^2}`)+li('Beamwidth',RAW`U=U_{max}/2`,`\\mathrm{HPBW}=${nt(X.hp,3)}{}^\\circ`);
    rm(g('ch'));
    polar(g('p1'),a=>X.U((a<=180?a:360-a)/DEG),{title:'Pattern, dB',sym:true});
    if(loop)lplot(g('p2'),{x0:0,x1:360,dx:90,y0:0,y1:1.2,dy:.2,xl:'position around the loop (°)',yl:'I / I₀',curves:[{c:'#f59e0b',f:()=>1}]});
    else lplot(g('p2'),{x0:-l/2,x1:l/2,dx:+(l/4).toPrecision(3),y0:-1.2,y1:1.2,dy:.4,xl:"z′ / λ",yl:'I / I₀',curves:[{c:'#f59e0b',f:z=>C.f(z,l)}]});
    scene();
  }
  el.querySelectorAll('.chips [data-k]').forEach(b=>b.onclick=()=>{cs.k=b.dataset.k;tabCur(el)});
  g('cl').oninput=e=>{cs.l[cs.k]=+e.target.value;upd()};g('ci').oninput=e=>{cs.I=+e.target.value;upd()};g('cf').oninput=e=>{cs.f=+(10**e.target.value).toPrecision(3);upd()};g('cr').oninput=e=>{cs.r=+(10**e.target.value).toPrecision(3);upd()};
  upd();V3.mount(host).then(k=>{if(k)scene()});
}

/* ================= TAB 3: ARRAYS ================= */
const ar={m:'lin',N:8,Ny:8,d:.5,by:'dir',t0:90,b:0,p0:0,tp:'uniform',sll:25,e:'iso',want:12,wdir:60,wsll:20};
const hw=c=>{const s=Math.sqrt(Math.max(1e-12,1-c*c));return Math.cos(PI/2*c)/s};
const wrap=b=>{b=((b+180)%360+360)%360-180;return b===-180?180:b};
function arrayOf(a){
  const w=M.taper(a.tp,a.N,a.sll),k=2*PI*a.d;
  if(a.m==='pla'){const wy=M.taper(a.tp,a.Ny,a.sll),t=a.t0/DEG,p=a.p0/DEG,bx=-k*Math.sin(t)*Math.cos(p),by=-k*Math.sin(t)*Math.sin(p);
    const F=(th,ph)=>th>PI/2+1e-9?0:Math.sqrt(Math.max(0,Math.cos(th)))*M.af(w,k*Math.sin(th)*Math.cos(ph)+bx)*M.af(wy,k*Math.sin(th)*Math.sin(ph)+by);return{w,wy,bx,by,F}}
  const b=a.by==='dir'?-k*Math.cos(a.t0/DEG):a.b/DEG,E=a.e==='x'?(t,p)=>hw(Math.sin(t)*Math.cos(p)):a.e==='z'?t=>hw(Math.cos(t)):()=>1;
  return{w,b,F:(t,p)=>Math.abs(E(t,p))*M.af(w,k*Math.cos(t)+b)};
}
/* smallest uniform or Dolph array that meets beamwidth, direction and side lobe level */
function designArray(hp,dir,sll){
  const tp=sll>=10?'dolph':'uniform';
  for(let N=3;N<=60;N++){
    /* widest spacing that keeps even the edge of the grating lobe out of sight */
    const e=tp==='dolph'?2*Math.acos(1/Math.cosh(Math.acosh(10**(sll/20))/(N-1))):2*PI/N,d=Math.floor(100*(1-e/2/PI)/(1+Math.abs(Math.cos(dir/DEG)))+1e-9)/100;if(d<.1)continue;
    const w=M.taper(tp,N,sll),b=-2*PI*d*Math.cos(dir/DEG),c=M.cut(t=>M.af(w,2*PI*d*Math.cos(t/DEG)+b),dir);if(c.hpbw!==null&&c.hpbw<=hp&&(c.sll===null||c.sll<=-sll+.05))return{N,d,tp,c}}
  return null;
}
function tabArr(el){
  const P2=ar.m==='pla';
  el.innerHTML=`<div class="card"><div class="eyebrow">Topic 2</div><h2>Array designer</h2>
   <div class="row opt">${seg_('md',[['lin','Linear, along z'],['pla','Planar, in x–y']],ar.m)}<span>Amplitudes</span>${seg_('tp',[['uniform','Uniform'],['binomial','Binomial'],['dolph','Dolph–Tschebyscheff']],ar.tp)}${P2?'':`<span>Element</span>${seg_('es',[['iso','Isotropic'],['x','λ/2 dipole ∥ x'],['z','λ/2 dipole ∥ z']],ar.e)}`}</div>
   <div class="split"><div>${stage()}<canvas class="plot" id="cp"></canvas></div>
   <div>${sl('aN',P2?'Elements along x':'Elements $N$',2,P2?16:30,1,ar.N)}${P2?sl('aM','Elements along y',2,16,1,ar.Ny):''}${sl('ad','Spacing $d$',.1,1.5,.01,ar.d)}
    ${P2?sl('at','Beam $\\theta_0$',0,70,1,Math.min(70,ar.t0))+sl('ap','Beam $\\phi_0$',0,360,5,ar.p0):`<div class="row opt"><span>Control</span>${seg_('by',[['dir','Beam direction'],['pha','Phase β']],ar.by)}</div>${ar.by==='dir'?sl('at','Beam $\\theta_0$',0,180,1,ar.t0):sl('ab','Phase step $\\beta$',-180,180,1,ar.b)}`}
    ${ar.tp==='dolph'?sl('as','Side lobes below the peak',10,45,1,ar.sll):''}
    ${P2?'':`<div class="row"><button class="btn sec" data-p="b">Broadside</button><button class="btn sec" data-p="e">End-fire</button><button class="btn sec" data-p="h">Hansen–Woodyard</button></div>`}
    <div class="stats" id="st"></div><div id="msg"></div></div></div>
   ${P2?'':`<h3 style="margin-top:20px">Design from requirements</h3><div class="reqs"><label>Beamwidth at most (°)<input id="r1" inputmode="decimal" value="${ar.want}"></label><label>Beam direction θ₀ (°)<input id="r2" inputmode="decimal" value="${ar.wdir}"></label><label>Side lobes below peak (dB)<input id="r3" inputmode="decimal" value="${ar.wsll}"></label><button class="btn" id="dg">Find the smallest array</button></div><div id="dm"></div>`}
   <h3 style="margin-top:20px">Excitation of each element</h3><div id="tb" class="scroll"></div>
   <p class="score">Coupling between the elements is not included${P2?'. Each element radiates as cos θ into the upper half space':''}.</p></div>`;
  rm(el);zoomers(el);const g=id=>$('#'+id,el),host=g('v3');let A,P;
  function scene(){if(!V3.ready(host)||!P)return;V3.animate(null);V3.clear();V3.pattern(P,{range:40});if(P2)V3.ground(1.75);
    const s=Math.min(.5,2.6/((Math.max(ar.N,P2?ar.Ny:0)-1)*ar.d||1))*ar.d,c=v=>new THREE.Color(...V3.ramp(.3+.7*v)),r=Math.min(.05,s*.3);
    if(P2)for(let i=0;i<ar.N;i++)for(let j=0;j<ar.Ny;j++)V3.ball([(i-(ar.N-1)/2)*s,(j-(ar.Ny-1)/2)*s,0],r,c(A.w[i]*A.wy[j]));
    else A.w.forEach((a,i)=>V3.ball([0,0,(i-(ar.N-1)/2)*s],r,c(a)));V3.draw()}
  function upd(){
    A=arrayOf(ar);const n=Math.max(ar.N,P2?ar.Ny:0)*ar.d,m=Math.max(20,Math.ceil(n*5));P=M.pattern((t,p)=>A.F(t,p)**2,{half:P2,nt:Math.max(90,Math.min(180,Math.ceil(n*12))),np:P2?96:ar.e==='x'?48:24,m});
    const o=(i,t)=>{const x=g(i+'o');if(x)x.innerHTML=K(String(t))};o('aN',ar.N);o('aM',ar.Ny);o('ad',nt(ar.d,3)+lam);o('at',ar.t0+'{}^\\circ');o('ap',ar.p0+'{}^\\circ');o('ab',ar.b+'{}^\\circ');o('as',ar.sll+'\\,\\mathrm{dB}');
    const peak=P2?ar.t0:P.at[0]*DEG,f=P2?t=>A.F(Math.abs(t)/DEG,(ar.p0+(t<0?180:0))/DEG):t=>A.F(t/DEG,PI/2),lo=P2?-90:0,hi=P2?90:180,c=M.cut(f,peak,lo,hi),dm=1/(1+(P2?Math.sin(ar.t0/DEG):Math.abs(Math.cos((ar.by==='dir'?ar.t0:peak)/DEG)))),pk=f(c.peak);
    const bd=A.b===undefined?0:A.b*DEG;
    g('st').innerHTML=st_('Directivity',`${nt(P.D,4)}=${nt(dB(P.D),3)}\\,\\mathrm{dBi}`)+st_('Beam at',nt(c.peak,3)+'{}^\\circ')+st_('HPBW',c.hpbw===null?'\\text{at the edge}':nt(c.hpbw,3)+'{}^\\circ')+st_('Highest side lobe',c.sll===null||c.sll<-60?'\\text{none}':nt(c.sll,3)+'\\,\\mathrm{dB}')+(P2?st_('$\\beta_x$',nt(wrap(A.bx*DEG),4)+'{}^\\circ')+st_('$\\beta_y$',nt(wrap(A.by*DEG),4)+'{}^\\circ'):st_('Phase step $\\beta$',nt(bd,4)+'{}^\\circ'));rm(g('st'));
    const gl=ar.d>=dm-1e-9;
    g('msg').innerHTML=`<div class="note ${gl?'r':'g'}">${gl?`<b>Grating lobe.</b> For this beam direction the spacing must stay below $\\dfrac{\\lambda}{1+${P2?'\\sin\\theta_0':'|\\cos\\theta_0|'}}=${nt(dm,3)}\\lambda$.`:`<b>No grating lobe.</b> The limit for this direction is $d<${nt(dm,3)}\\lambda$.`}${!P2&&c.nulls.length?`<br>Nulls at ${c.nulls.slice(0,10).map(v=>`$${nt(v,3)}{}^\\circ$`).join(', ')}${c.nulls.length>10?` and ${c.nulls.length-10} more`:''}.`:''}</div>`;rm(g('msg'));
    lplot(g('cp'),{x0:lo,x1:hi,dx:30,y0:-50,y1:0,dy:10,xl:P2?'θ in the plane of the beam (°)':'θ (°), y–z plane',yl:'dB',v:[[c.peak,'#34d399',nt(c.peak,3)+'°']],h:[[-3,'#f59e0b','−3 dB']],curves:[{c:'#22d3ee',f:t=>20*Math.log10(Math.max(1e-9,f(t)/pk))}]});
    const ph=i=>wrap(i*bd).toFixed(1);
    g('tb').innerHTML=P2?`<table class="gt"><tr><th>Index</th>${A.w.map((_,i)=>`<th>${i+1}</th>`).join('')}</tr><tr><td>Amplitude along x</td>${A.w.map(a=>`<td>${a.toFixed(3)}</td>`).join('')}</tr><tr><td>Phase along x (°)</td>${A.w.map((_,i)=>`<td>${wrap(i*A.bx*DEG).toFixed(1)}</td>`).join('')}</tr></table><table class="gt"><tr><th>Index</th>${A.wy.map((_,i)=>`<th>${i+1}</th>`).join('')}</tr><tr><td>Amplitude along y</td>${A.wy.map(a=>`<td>${a.toFixed(3)}</td>`).join('')}</tr><tr><td>Phase along y (°)</td>${A.wy.map((_,i)=>`<td>${wrap(i*A.by*DEG).toFixed(1)}</td>`).join('')}</tr></table>`
      :`<table class="gt"><tr><th>Element</th>${A.w.map((_,i)=>`<th>${i+1}</th>`).join('')}</tr><tr><td>Position / λ</td>${A.w.map((_,i)=>`<td>${(i*ar.d).toFixed(2)}</td>`).join('')}</tr><tr><td>Amplitude</td>${A.w.map(a=>`<td>${a.toFixed(3)}</td>`).join('')}</tr><tr><td>Phase (°)</td>${A.w.map((_,i)=>`<td>${ph(i)}</td>`).join('')}</tr></table>`;
    scene();
  }
  const re=(id,k)=>segOn(el,id,v=>{ar[k]=v;tabArr(el)});
  segOn(el,'md',v=>{ar.m=v;ar.t0=v==='pla'?20:90;ar.N=Math.min(ar.N,16);tabArr(el)});re('tp','tp');re('by','by');segOn(el,'es',v=>{ar.e=v;upd()});
  [['aN','N'],['aM','Ny'],['ad','d'],['at','t0'],['ap','p0'],['ab','b'],['as','sll']].forEach(([i,k])=>{const x=g(i);if(x)x.oninput=e=>{ar[k]=+e.target.value;upd()}});
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=b.dataset.p;if(p==='h'){ar.by='pha';ar.d=.25;ar.tp='uniform';ar.b=Math.round(-90-2.92/ar.N*DEG)}else{ar.by='dir';ar.t0=p==='b'?90:0;if(p==='e'&&ar.d>=.5)ar.d=.25}tabArr(el)});
  if(g('dg'))g('dg').onclick=()=>{const v=['r1','r2','r3'].map(i=>parseNum(g(i).value)),bad=!(v[0]>=2&&v[0]<=90&&v[1]>=20&&v[1]<=160&&v[2]>=0&&v[2]<=50);
    if(bad){g('dm').innerHTML='<div class="note r">Use a beamwidth of 2 to 90°, a direction of 20 to 160° and side lobes of 0 to 50 dB.</div>';return}
    [ar.want,ar.wdir,ar.wsll]=v;const r=designArray(...v);if(!r){g('dm').innerHTML='<div class="note r">More than 60 elements would be needed. Allow a wider beam.</div>';return}
    Object.assign(ar,{N:r.N,d:r.d,tp:r.tp,sll:r.tp==='dolph'?v[2]:ar.sll,by:'dir',t0:v[1]});if(r.N>30){g('dm').innerHTML=`<div class="note n">You need ${r.N} elements at d = ${r.d}λ. The sliders above stop at 30.</div>`}
    tabArr(el);$('#dm',el).innerHTML=`<div class="note g"><b>${r.N} elements</b>, $d=${r.d}\\lambda$, ${r.tp==='dolph'?'Dolph–Tschebyscheff':'uniform'} amplitudes, $\\beta=${nt(-360*r.d*Math.cos(v[1]/DEG),4)}{}^\\circ$. Beamwidth $${nt(r.c.hpbw,3)}{}^\\circ$, side lobes $${nt(r.c.sll,3)}\\,\\mathrm{dB}$. The design is loaded above.</div>`;rm($('#dm',el))};
  upd();V3.mount(host).then(k=>{if(k)scene()});
}

/* ================= TAB 4: FRIIS AND RADAR ================= */
const lk={m:'friis',P:30,Gt:15,Gr:15,f:9.5,R:3,g1:0,g2:0,pl:0,s:0,S:-90};
function link(a){
  const lm=M.C0/10**a.f,R=10**a.R,Pt=10**(a.P/10-3),q=(1-a.g1**2)*(1-a.g2**2)*Math.cos(a.pl/DEG)**2,G=10**((a.Gt+a.Gr)/10),S=10**(a.S/10-3);
  const at=r=>a.m==='friis'?Pt*G*(lm/(4*PI*r))**2*q:Pt*G*10**(a.s/10)*lm**2/((4*PI)**3*r**4)*q;
  return{lm,R,Pt,q,at,Pr:at(R),W:Pt*(1-a.g1**2)*10**(a.Gt/10)/(4*PI*R*R),Rm:a.m==='friis'?R*Math.sqrt(at(R)/S):R*(at(R)/S)**.25};
}
function tabLnk(el){
  const rad=lk.m==='radar';
  el.innerHTML=`<div class="card"><div class="eyebrow">Topic 3</div><h2>Friis and the radar range equation</h2><div class="row opt">${seg_('lm',[['friis','Link: Friis'],['radar','Radar, one antenna site']],lk.m)}</div>
   <div class="split"><div>${ANTF[rad?'radar':'link']()}<canvas class="plot" id="lp"></canvas><div class="formula">$$${rad?RAW`\frac{P_r}{P_t}=\sigma\frac{G_tG_r}{4\pi}\left(\frac{\lambda}{4\pi R^2}\right)^2(1-|\Gamma_t|^2)(1-|\Gamma_r|^2)\,\mathrm{PLF}`:RAW`\frac{P_r}{P_t}=\left(\frac{\lambda}{4\pi R}\right)^2G_tG_r(1-|\Gamma_t|^2)(1-|\Gamma_r|^2)\,\mathrm{PLF}`}$$</div></div>
   <div>${sl('lP','Transmit power',-10,90,1,lk.P)}${sl('lt','Gain $G_t$',0,50,.5,lk.Gt)}${sl('lr','Gain $G_r$',0,50,.5,lk.Gr)}${sl('lf','Frequency',8,10.7,.01,lk.f)}${sl('lR','Distance $R$',0,rad?5.7:7.6,.01,lk.R)}${rad?sl('ls','Target $\\sigma$',-30,40,1,lk.s):''}${sl('l1','$|\\Gamma_t|$',0,.9,.01,lk.g1)}${sl('l2','$|\\Gamma_r|$',0,.9,.01,lk.g2)}${sl('lp0','Polarisation angle',0,89,1,lk.pl)}${sl('lS','Receiver sensitivity',-130,-40,1,lk.S)}
    <div class="stats" id="st"></div><div id="msg"></div></div></div></div>`;
  rm(el);const g=id=>$('#'+id,el),IN={lP:'P',lt:'Gt',lr:'Gr',lf:'f',lR:'R',ls:'s',l1:'g1',l2:'g2',lp0:'pl',lS:'S'};
  function upd(){
    const X=link(lk),dm=p=>nt(dB(p)+30,4)+'\\,\\mathrm{dBm}',o=(i,t)=>{const x=g(i+'o');if(x)x.innerHTML=K(String(t))};
    o('lP',unit(X.Pt,'W'));o('lt',lk.Gt+'\\,\\mathrm{dBi}');o('lr',lk.Gr+'\\,\\mathrm{dBi}');o('lf',unit(10**lk.f,'Hz'));o('lR',unit(X.R,'m'));o('ls',nt(10**(lk.s/10),3)+'\\,\\mathrm{m^2}');o('l1',lk.g1);o('l2',lk.g2);o('lp0',lk.pl+'{}^\\circ');o('lS',lk.S+'\\,\\mathrm{dBm}');
    g('st').innerHTML=st_('Received power',unit(X.Pr,'W'))+st_('In dBm',dm(X.Pr))+st_(rad?'Density at the target':'Density at the receiver',unit(X.W,'W')+'/\\mathrm{m^2}')+st_('Mismatch and polarisation',nt(dB(X.q),3)+'\\,\\mathrm{dB}')+(rad?'':st_('Free-space loss',nt(20*Math.log10(4*PI*X.R/X.lm),4)+'\\,\\mathrm{dB}'))+st_('Maximum range',unit(X.Rm,'m'));rm(g('st'));
    const ok=X.Pr>=10**(lk.S/10-3);g('msg').innerHTML=`<div class="note ${ok?'g':'r'}">${ok?`<b>Works</b> with $${nt(dB(X.Pr)+30-lk.S,3)}\\,\\mathrm{dB}$ to spare.`:`<b>Too weak</b> by $${nt(lk.S-dB(X.Pr)-30,3)}\\,\\mathrm{dB}$.`} ${rad?'Doubling the range costs 12 dB, because the power falls with $R^4$.':'Doubling the distance costs 6 dB, because the power falls with $R^2$.'}</div>`;rm(g('msg'));
    const y=r=>dB(X.at(r))+30,x0=Math.max(.1,10**Math.floor(Math.log10(X.R)-1.5)),x1=x0*1e4,top=Math.ceil(y(x0)/20)*20,span=Math.max(top-Math.floor(Math.min(y(x1),lk.S-10)/20)*20,60);
    lplot(g('lp'),{log:true,x0,x1,y0:top-span,y1:top,dy:span>140?40:20,xl:'distance (m)',yl:'received power (dBm)',fx:v=>v>=1e6?v/1e6+'M':v>=1e3?v/1e3+'k':v,h:[[lk.S,'#f59e0b','sensitivity']],v:[[X.R,'#34d399','R']],curves:[{c:'#22d3ee',f:y}]});
  }
  segOn(el,'lm',v=>{lk.m=v;if(v==='radar')Object.assign(lk,{P:60,Gt:35,Gr:35,R:4});else Object.assign(lk,{P:30,Gt:15,Gr:15,R:3});tabLnk(el)});
  Object.entries(IN).forEach(([i,k])=>{const x=g(i);if(x)x.oninput=e=>{lk[k]=+e.target.value;upd()}});upd();
}
window.ANTV={tabDes,tabCur,tabArr,tabLnk,chain,curField,designArray,arrayOf,link,TYPES,ar,des,V3};
let rt,rw=window.innerWidth;addEventListener('resize',()=>{if(innerWidth===rw)return;rw=innerWidth;clearTimeout(rt);rt=setTimeout(()=>{if(MODULES[cur.m].id==='an'&&['des','cur','arr','lnk'].includes(MODULES[cur.m].tabs[cur.t][0])&&document.activeElement.tagName!=='INPUT')render()},200)});
})();
