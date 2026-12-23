/* ============ ANTENNA ENGINE: wire Method of Moments, pattern integration, arrays ============
   All lengths are in wavelengths, so k = 2 pi. No DOM in here: kontrol.js tests it directly. */
(function(){
const PI=Math.PI,ETA=120*PI,C0=3e8,TP=2*PI;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]);
const G3=[[.1127016653792583,.2777777777777778],[.5,.4444444444444444],[.8872983346207417,.2777777777777778]];

/* dense complex solver, partial pivoting; ar, ai are row-major n x n, br, bi the right-hand side */
function solveC(n,ar,ai,br,bi){
  for(let c=0;c<n;c++){
    let p=c,m=-1;for(let r=c;r<n;r++){const v=ar[r*n+c]**2+ai[r*n+c]**2;if(v>m){m=v;p=r}}
    if(p!==c){for(let j=c;j<n;j++){let t=ar[c*n+j];ar[c*n+j]=ar[p*n+j];ar[p*n+j]=t;t=ai[c*n+j];ai[c*n+j]=ai[p*n+j];ai[p*n+j]=t}
      let t=br[c];br[c]=br[p];br[p]=t;t=bi[c];bi[c]=bi[p];bi[p]=t}
    const dr=ar[c*n+c]/m,di=-ai[c*n+c]/m;
    for(let r=c+1;r<n;r++){const xr=ar[r*n+c],xi=ai[r*n+c];if(!xr&&!xi)continue;
      const fr=xr*dr-xi*di,fi=xr*di+xi*dr;
      for(let j=c+1;j<n;j++){const ur=ar[c*n+j],ui=ai[c*n+j];ar[r*n+j]-=fr*ur-fi*ui;ai[r*n+j]-=fr*ui+fi*ur}
      br[r]-=fr*br[c]-fi*bi[c];bi[r]-=fr*bi[c]+fi*br[c]}
  }
  for(let c=n-1;c>=0;c--){let sr=br[c],si=bi[c];for(let j=c+1;j<n;j++){sr-=ar[c*n+j]*br[j]-ai[c*n+j]*bi[j];si-=ar[c*n+j]*bi[j]+ai[c*n+j]*br[j]}
    const m=ar[c*n+c]**2+ai[c*n+c]**2;br[c]=(sr*ar[c*n+c]+si*ai[c*n+c])/m;bi[c]=(si*ar[c*n+c]-sr*ai[c*n+c])/m}
}

/* wires: [{p:[[x,y,z]...], a:radius, closed}], feed:{w,n} = wire and node; rs = surface resistance (ohm)
   Triangular basis functions, mixed-potential equation, reduced thin-wire kernel. */
function mom(wires,feed,rs=0){
  const S=[],B=[];let fb=-1;
  wires.forEach((w,wi)=>{const n=w.closed?w.p.length:w.p.length-1,s0=S.length;
    for(let i=0;i<n;i++){const p=w.p[i],q=w.p[(i+1)%w.p.length],d=sub(q,p),L=len(d);S.push({p,L,t:d.map(x=>x/L),m:[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],a:w.a,w:wi})}
    for(let i=w.closed?0:1;i<n;i++){if(wi===feed.w&&i===feed.n)fb=B.length;B.push({u:s0+(i+n-1)%n,d:s0+i})}});
  const ns=S.length,n=B.length;
  /* G = exp(-jkR)/R over source segment s, averaged over observer segment o (two Gauss points, position v in 0..1).
     g = <int G>, h = <int uG>, and G1, H1 the same with the extra weight v (u = position on the source) */
  const F=()=>new Float64Array(ns*ns),gr=F(),gi=F(),hr=F(),hi=F(),Gr=F(),Gi=F(),Hr=F(),Hi=F();
  for(const v of [.2113248654,.7886751346])for(let o=0;o<ns;o++){const P=S[o].p.map((c,i)=>c+S[o].t[i]*S[o].L*v);for(let s=0;s<ns;s++){
    const q=S[s],d=sub(P,q.p),x=dot3(d,q.t),r2=Math.max(0,dot3(d,d)-x*x)+q.a*q.a,r=Math.sqrt(r2),L=q.L;
    const i0=Math.asinh((L-x)/r)+Math.asinh(x/r),i1=Math.sqrt((L-x)**2+r2)-Math.sqrt(x*x+r2)+x*i0;
    let ar=0,ai=0,br=0,bi=0;
    for(const [u,w] of G3){const R=Math.sqrt((u*L-x)**2+r2),c=(Math.cos(TP*R)-1)/R*w*L,e=-Math.sin(TP*R)/R*w*L;ar+=c;ai+=e;br+=u*c;bi+=u*e}
    const k=o*ns+s,a0=(i0+ar)/2,h0=(i1/L+br)/2;gr[k]+=a0;gi[k]+=ai/2;hr[k]+=h0;hi[k]+=bi/2;Gr[k]+=v*a0;Gi[k]+=v*ai/2;Hr[k]+=v*h0;Hi[k]+=v*bi/2}}
  const zr=new Float64Array(n*n),zi=new Float64Array(n*n),ca=TP*ETA/(4*PI),cp=ETA/TP/(4*PI);
  for(let m=0;m<n;m++)for(let j=0;j<n;j++){let r=0,i=0;
    for(const [o,dm] of [[B[m].u,1],[B[m].d,-1]])for(const [s,dn] of [[B[j].u,1],[B[j].d,-1]]){
      const k=o*ns+s,tt=dot3(S[o].t,S[s].t)*S[o].L;
      let sr=dn>0?Hr[k]:Gr[k]-Hr[k],si=dn>0?Hi[k]:Gi[k]-Hi[k];if(dm<0){sr=(dn>0?hr[k]:gr[k]-hr[k])-sr;si=(dn>0?hi[k]:gi[k]-hi[k])-si}
      // j*ca*(sr+j si)  and  -j*cp*(gr+j gi)
      r+=-ca*tt*si+cp*dm*dn/S[s].L*gi[k];i+=ca*tt*sr-cp*dm*dn/S[s].L*gr[k];
      if(rs&&o===s)r+=rs/(TP*S[s].a)*S[s].L*(dn===dm?1/3:1/6)}
    zr[m*n+j]=r;zi[m*n+j]=i}
  const br=new Float64Array(n),bi=new Float64Array(n);br[fb]=1;
  solveC(n,zr,zi,br,bi);
  const y2=br[fb]**2+bi[fb]**2,Z=[br[fb]/y2,-bi[fb]/y2];
  /* scale to 1 A at the feed */
  const I=[...br].map((_,i)=>[(br[i]*br[fb]+bi[i]*bi[fb])/y2,(bi[i]*br[fb]-br[i]*bi[fb])/y2]);
  const seg=S.map(s=>({m:s.m,t:s.t,L:s.L,p:s.p,w:s.w,r:0,i:0}));
  B.forEach((b,i)=>[b.u,b.d].forEach(k=>{seg[k].r+=I[i][0]/2;seg[k].i+=I[i][1]/2}));
  return{Z,seg,n};
}

/* radiation intensity of segment currents in one direction, W/sr */
function intensity(seg,th,ph){
  const st=Math.sin(th),ct=Math.cos(th),cp=Math.cos(ph),sp=Math.sin(ph);let ar=0,ai=0,br=0,bi=0;
  for(const s of seg){const a=TP*(s.m[0]*st*cp+s.m[1]*st*sp+s.m[2]*ct),c=Math.cos(a),e=Math.sin(a),r=(s.r*c-s.i*e)*s.L,i=(s.r*e+s.i*c)*s.L;
    const tt=s.t[0]*ct*cp+s.t[1]*ct*sp-s.t[2]*st,tp=-s.t[0]*sp+s.t[1]*cp;ar+=r*tt;ai+=i*tt;br+=r*tp;bi+=i*tp}
  return ETA/8*(ar*ar+ai*ai+br*br+bi*bi);
}
/* sample U(theta,phi) on a grid and integrate it; half = only the upper half space (ground plane) */
function pattern(U,o={}){
  const nt=o.nt||60,np=o.np||72,half=!!o.half,T=half?PI/2:PI,g=[];let P=0,max=0,at=[0,0];
  for(let i=0;i<=nt;i++){const th=i*T/nt,row=[];for(let j=0;j<np;j++){const u=U(th,j*TP/np);row.push(u);if(u>max){max=u;at=[th,j*TP/np]}}g.push(row)}
  /* Gauss points in theta: exact enough even for sharp beams */
  const M=o.m||nt;for(let i=0;i<M;i++)for(const [x,w] of G3){const th=(i+x)*T/M;let s=0;for(let j=0;j<np;j++)s+=U(th,j*TP/np);P+=s*TP/np*Math.sin(th)*w*T/M}
  return{g,nt,np,half,P,max,at,D:4*PI*max/P};
}
/* exact near field of the segment currents: E or H at a point */
function near(seg,x,y,z){
  const E=[0,0,0,0,0,0],H=[0,0,0,0,0,0];
  for(const s of seg){const d=[x-s.m[0],y-s.m[1],z-s.m[2]],R=Math.max(Math.hypot(...d),s.L/2),u=d.map(v=>v/R),c=Math.cos(TP*R),e=-Math.sin(TP*R);
    const pr=(s.r*c-s.i*e)*s.L/(4*PI),pi=(s.r*e+s.i*c)*s.L/(4*PI),k=TP,ut=dot3(u,s.t);
    const cr=[s.t[1]*u[2]-s.t[2]*u[1],s.t[2]*u[0]-s.t[0]*u[2],s.t[0]*u[1]-s.t[1]*u[0]];
    const ha=1/R**2,hb=k/R; // (jk/R + 1/R^2)
    for(let q=0;q<3;q++){H[q]+=cr[q]*(pr*ha-pi*hb);H[q+3]+=cr[q]*(pi*ha+pr*hb);
      const far=s.t[q]-u[q]*ut,nr=3*u[q]*ut-s.t[q],a=ETA*nr/R**2,b=ETA*(-k*far/R-nr/(k*R**3));E[q]+=pr*a-pi*b;E[q+3]+=pi*a+pr*b}}
  return{E,H};
}

/* ---------- ready-made wire antennas (z = wire direction of the dipoles, x = boom) ---------- */
const line=(p,q,n)=>Array.from({length:n+1},(_,i)=>p.map((v,k)=>v+(q[k]-v)*i/n));
const even=(L,h)=>2*Math.max(4,Math.round(L/h/2));
const ANT={
  dipole:o=>{const n=even(o.L,Math.max(.0125,2.5*o.a));return{wires:[{p:line([0,0,-o.L/2],[0,0,o.L/2],n),a:o.a}],feed:{w:0,n:n/2}}},
  vee:o=>{const n=even(o.L,Math.max(.0125,2.5*o.a))/2,h=o.ang*PI/360,x=o.L/2*Math.sin(h),z=o.L/2*Math.cos(h);
    return{wires:[{p:[...line([-x,0,-z],[0,0,0],n),...line([0,0,0],[x,0,-z],n).slice(1)],a:o.a}],feed:{w:0,n}}},
  folded:o=>{const h=Math.max(.0125,2.5*o.a),n=even(o.L,h),m=Math.max(1,Math.round(o.s/h)),z=o.L/2,s=o.s/2;
    return{wires:[{closed:true,p:[...line([-s,0,-z],[-s,0,z],n),...line([-s,0,z],[s,0,z],m).slice(1),...line([s,0,z],[s,0,-z],n).slice(1),...line([s,0,-z],[-s,0,-z],m).slice(1,-1)],a:o.a}],feed:{w:0,n:n/2}}},
  loop:o=>{const n=4*Math.max(5,Math.round(o.C/.03/4)),r=n*0+o.C/(2*n*Math.sin(PI/n));
    return{wires:[{closed:true,p:Array.from({length:n},(_,i)=>{const f=i*TP/n;return[0,r*Math.sin(f),-r*Math.cos(f)]}),a:o.a}],feed:{w:0,n:0}}},
  yagi:o=>{const w=[],add=(L,x)=>{const n=even(L,.03);w.push({p:line([x,0,-L/2],[x,0,L/2],n),a:o.a})};
    add(o.L,0);add(o.Lr,-o.sr);for(let i=1;i<=o.nd;i++)add(o.Ld,i*o.sd);return{wires:w,feed:{w:0,n:(w[0].p.length-1)/2}}},
  /* over a perfect ground: the wire and its image are solved as one wire */
  monopole:o=>({...ANT.dipole({L:2*o.h,a:o.a}),half:true}),
  helix:o=>{const m=Math.max(10,Math.round(Math.hypot(o.C,o.S)/.075)),n=m*o.N,r=o.C/TP,up=Array.from({length:n+1},(_,i)=>[r*Math.cos(i*TP/m),r*Math.sin(i*TP/m),o.S*i/m]);
    return{wires:[{p:[...up.slice(1).reverse().map(([x,y,z])=>[x,y,-z]),...up],a:o.a}],feed:{w:0,n},half:true}}
};
/* scale = f/f0 stretches the whole antenna in wavelengths */
function solveAnt(type,o,scale=1,rs=0){
  const g=ANT[type](o);if(scale!==1)g.wires.forEach(w=>{w.a*=scale;w.p=w.p.map(p=>p.map(v=>v*scale))});
  const s=mom(g.wires,g.feed,rs);s.half=!!g.half;s.wires=g.wires;s.feed=g.feed;if(s.half)s.Z=s.Z.map(v=>v/2);return s;
}
/* gain in one direction from the input power: no integration needed (used by the optimiser) */
const gainAt=(s,th,ph)=>4*PI*intensity(s.seg,th,ph)/(s.Z[0]/2);
const gamma=(Z,Z0)=>{const d=(Z[0]+Z0)**2+Z[1]**2;return[((Z[0]-Z0)*(Z[0]+Z0)+Z[1]**2)/d,2*Z0*Z[1]/d]};
const vswr=(Z,Z0)=>{const g=Math.hypot(...gamma(Z,Z0));return(1+g)/(1-g)};

/* ---------- arrays ---------- */
const binom=N=>{let r=[1];for(let i=1;i<N;i++)r=[1,...r.slice(1).map((v,j)=>v+r[j]),1];const m=Math.max(...r);return r.map(v=>v/m)};
const cheb=(m,x)=>Math.abs(x)<=1?Math.cos(m*Math.acos(x)):Math.sign(x)**m*Math.cosh(m*Math.acosh(Math.abs(x)));
/* Dolph-Tschebyscheff weights by sampling T_{N-1}(z0 cos(psi/2)) and an inverse Fourier sum */
function dolph(N,dB){const R=10**(dB/20),z0=Math.cosh(Math.acosh(R)/(N-1)),w=[];
  for(let n=0;n<N;n++){let s=0;for(let q=0;q<N;q++){const ps=TP*q/N;s+=cheb(N-1,z0*Math.cos(ps/2))*Math.cos(ps*(n-(N-1)/2))}w.push(s/N)}
  const m=Math.max(...w.map(Math.abs));return w.map(v=>v/m)}
const taper=(t,N,dB)=>t==='binomial'?binom(N):t==='dolph'&&N>2?dolph(N,dB):Array(N).fill(1);
/* |sum a_n exp(j n psi)| / sum a_n */
const af=(w,psi)=>{let r=0,i=0,s=0;w.forEach((a,n)=>{r+=a*Math.cos(n*psi);i+=a*Math.sin(n*psi);s+=a});return Math.hypot(r,i)/s};
/* beamwidth, highest side lobe and nulls of a cut F(theta), theta in degrees, peak searched near t0 */
function cut(F,t0,lo=0,hi=180){
  const st=.05,f=t=>F(t);let p=t0,b=f(t0);for(let t=lo;t<=hi+1e-9;t+=st){const v=f(t);if(v>b*1.000001&&Math.abs(t-t0)<10){b=v;p=t}}
  const edge=(d,lvl)=>{for(let t=p;t>=lo-1e-9&&t<=hi+1e-9;t+=d*st)if(f(t)<b*lvl){let x=t-d*st,y=t;for(let i=0;i<30;i++){const m=(x+y)/2;if(f(m)<b*lvl)y=m;else x=m}return(x+y)/2}return null};
  const a=edge(-1,Math.SQRT1_2),c=edge(1,Math.SQRT1_2);
  /* walk down from the peak to the first minimum on each side, the rest is side lobes */
  const foot=d=>{let t=p;while(t+d*st>=lo&&t+d*st<=hi&&(f(t+d*st)<=f(t)||Math.abs(t-p)<st))t+=d*st;return t};
  const l=foot(-1),r=foot(1);let sl=0,sa=null;for(let t=lo;t<=hi+1e-9;t+=st)if(t<l||t>r){const v=f(t);if(v>sl){sl=v;sa=t}}
  const nulls=[];for(let t=lo+st;t<hi;t+=st){const v=f(t);if(v<f(t-st)&&v<=f(t+st)&&v<.01*b)nulls.push(t)}
  return{peak:p,left:a,right:c,hpbw:a===null||c===null?null:c-a,sll:sl?20*Math.log10(sl/b):null,slAt:sa,nulls};
}
/* directivity of a linear array of isotropic elements along z (closed form, any weights) */
function dirLin(w,d,beta,psiMax){const N=w.length;let s=0;
  for(let m=0;m<N;m++)for(let n=0;n<N;n++){const x=TP*d*(m-n);s+=w[m]*w[n]*Math.cos((m-n)*beta)*(m===n?1:Math.sin(x)/x)}
  return (af(w,psiMax)*w.reduce((a,b)=>a+b,0))**2/s}

window.ANTM={PI,ETA,C0,mom,intensity,pattern,near,ANT,solveAnt,gainAt,gamma,vswr,binom,dolph,cheb,taper,af,cut,dirLin};
})();
