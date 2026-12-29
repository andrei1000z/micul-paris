// Ascunderea a ceea ce e după clădiri.
// Orașul e plat, deci ajunge un orizont: pentru fiecare direcție din jurul camerei ținem minte cât de sus
// acoperă clădirile aflate mai aproape de o anumită distanță. Un obiect e ascuns numai dacă tot ce ocupă el
// e sub orizontul format de clădiri aflate sigur în fața lui, așa că nimic vizibil nu dispare.
const N=1024,TAU=Math.PI*2,K=N/TAU,RING=[14,24,38,58,85,120,165,220,300],R=RING.length;
const DX=new Float64Array(N+1),DZ=new Float64Array(N+1);for(let i=0;i<=N;i++){DX[i]=Math.cos(i/K);DZ[i]=Math.sin(i/K)}
const bin=a=>((a%N)+N)%N;

export class Horizon{
 constructor(chunks){this.chunks=chunks;this.H=new Float32Array(N*R);this.on=true;this.x=this.y=this.z=0;this.stats={blocuri:0,ascunse:0,vazute:0}}
 // orizontul din punctul camerei; numai clădirile care chiar au geometrie pe ecran pot ascunde ceva
 build(x,y,z){
  this.x=x;this.y=y;this.z=z;this.stats.blocuri=0;if(!this.on)return;this.H.fill(-1e9);
  for(const c of this.chunks.around(x,z,RING[R-1]))if(c.occ&&(c.near||c.far))for(const b of c.occ)this.add(b)}
 add(b){
  const px=this.x-b.x,pz=this.z-b.z,u=px*b.tx+pz*b.tz,w=-px*b.tz+pz*b.tx;
  if(b.h<=this.y+.5||Math.abs(u)<b.hw&&Math.abs(w)<b.hd)return;
  const d=Math.hypot(px,pz);if(d-b.R>RING[R-1])return;
  // sectorul în care se află clădirea
  const a0=Math.atan2(-pz,-px);let lo=0,hi=0;
  for(const i of [-1,1])for(const j of [-1,1]){let a=Math.atan2(-pz+b.tz*b.hw*i+b.tx*b.hd*j,-px+b.tx*b.hw*i-b.tz*b.hd*j)-a0;a-=TAU*Math.round(a/TAU);if(a<lo)lo=a;if(a>hi)hi=a}
  const i0=Math.ceil((a0+lo)*K),i1=Math.floor((a0+hi)*K),up=b.h-this.y;this.stats.blocuri++;
  // distanța până la perete pe fiecare rază; o felie contează numai dacă ambele margini ating clădirea
  let last=-1;for(let i=i0;i<=i1;i++){
   const k=bin(i),dx=DX[k],dz=DZ[k],du=dx*b.tx+dz*b.tz,dw=-dx*b.tz+dz*b.tx;
   const iu=du?1/du:1e12,iw=dw?1/dw:1e12,u0=(-Math.sign(iu)*b.hw-u)*iu,u1=(Math.sign(iu)*b.hw-u)*iu,w0=(-Math.sign(iw)*b.hd-w)*iw,w1=(Math.sign(iw)*b.hd-w)*iw,t=Math.max(u0,w0),hit=t>0&&t<=Math.min(u1,w1)?t:-1;
   if(hit>0&&last>0){const far=Math.max(hit,last),s=up/far,q=bin(i-1)*R;for(let r=R-1;r>=0&&RING[r]>=far;r--)if(this.H[q+r]<s)this.H[q+r]=s}
   last=hit}}
 // se vede vreun colț din cutia [x0..x1, z0..z1], înaltă de la sol până la top?
 sees(x0,x1,z0,z1,top){
  if(!this.on)return true;const X=this.x,Z=this.z,nx=Math.max(x0-X,0,X-x1),nz=Math.max(z0-Z,0,Z-z1),near=Math.hypot(nx,nz);
  let r=-1;while(r<R-1&&RING[r+1]<=near)r++;if(r<0)return true;
  const h=top-this.y,s=h>0?h/near:h/Math.hypot(Math.max(X-x0,x1-X),Math.max(Z-z0,z1-Z));
  const cx=(x0+x1)/2-X,cz=(z0+z1)/2-Z,a0=Math.atan2(cz,cx),w=Math.hypot(x1-x0,z1-z0)/2/Math.hypot(cx,cz);let lo=0,hi=0;
  if(w<.15){hi=w*1.02;lo=-hi}// departe: un cerc în jurul cutiei, puțin mai larg decât ea
  else for(let i=0;i<4;i++){let a=Math.atan2((i&1?z1:z0)-Z,(i&2?x1:x0)-X)-a0;a-=TAU*Math.round(a/TAU);if(a<lo)lo=a;if(a>hi)hi=a}
  for(let i=Math.floor((a0+lo)*K),e=Math.floor((a0+hi)*K);i<=e;i++)if(this.H[bin(i)*R+r]<s)return true;
  return false}
 // un obiect mic, împreună cu umbra lui (sx, sz = cât se întinde umbra pentru fiecare metru de înălțime)
 seesObj(x,z,r,h,sx=0,sz=0){const a=x+sx*h,b=z+sz*h;return this.sees(Math.min(x,a)-r,Math.max(x,a)+r,Math.min(z,b)-r,Math.max(z,b)+r,h)}
 // o bucată de oraș: întâi cutia mare din jurul ei, apoi ajunge o singură clădire sau un singur copac la vedere
 seesChunk(c){const a=c.all;if(!a||!this.sees(a[0],a[1],a[2],a[3],a[4]))return false;for(const b of c.vol)if(this.sees(b[0],b[1],b[2],b[3],b[4]))return true;return false}
}

// volumele unei bucăți: câte o cutie pentru fiecare clădire și câte una pentru obiectele mici din fiecare careu de 50 m
export function volumes(c){
 const L=[],cell=new Map,m=.6,put=(x,z,r,top)=>{const k=Math.floor(x/50)+','+Math.floor(z/50);let b=cell.get(k);if(!b){b=[1e9,-1e9,1e9,-1e9,0];cell.set(k,b);L.push(b)}b[0]=Math.min(b[0],x-r);b[1]=Math.max(b[1],x+r);b[2]=Math.min(b[2],z-r);b[3]=Math.max(b[3],z+r);b[4]=Math.max(b[4],top)};
 for(const o of c.cmd){
  if(o.g){if(!o.g.boundingSphere)o.g.computeBoundingSphere();const s=o.g.boundingSphere,q=s.center,C=Math.cos(o.ry),S=Math.sin(o.ry),x=o.x+q.x*C+q.z*S,z=o.z-q.x*S+q.z*C,r=s.radius+m;L.push([x-r,x+r,z-r,z+r,o.y+q.y+r]);continue}
  const ex=(Math.abs(o.tx)*o.w+Math.abs(o.tz)*o.d)/2+m,ez=(Math.abs(o.tz)*o.w+Math.abs(o.tx)*o.d)/2+m;
  if(o.y1<9&&o.w<12)put(o.cx,o.cz,Math.max(ex,ez),o.y1+m);else L.push([o.cx-ex,o.cx+ex,o.cz-ez,o.cz+ez,o.y1+m])}
 for(const t of c.trees)put(t.x,t.z,6.3*t.s,t.s*t.h*12);
 for(const l of c.lamps)put(l.x,l.z,11,7);for(const l of c.lights)put(l.x,l.z,1,4.2);for(const p of c.parked)put(p.x,p.z,3,2.2);
 for(const s of c.signs)put(s[0],s[2],s[5]/2+.5,s[1]+s[6]+.5);for(const q of c.marks)put(q[0],q[1],(q[4]+q[5])/2,.5);
 // o cutie cuprinsă în alta mai înaltă nu mai trebuie verificată (balcoane, cornișe)
 L.sort((a,b)=>b[4]-a[4]);const out=[];for(const b of L)if(!out.some(o=>o[0]<=b[0]&&o[1]>=b[1]&&o[2]<=b[2]&&o[3]>=b[3]))out.push(b);
 c.all=out.length?out.reduce((a,b)=>[Math.min(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[3],b[3]),Math.max(a[4],b[4])]):null;
 return c.vol=out}
