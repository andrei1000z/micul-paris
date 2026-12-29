// Solul: distanța până la marginea carosabilului, calculată pe plăci de 128 m și ținută într-o textură care
// se „rostogolește” odată cu jucătorul. Memoria rămâne aceeași oricât de mare e harta.
import * as T from 'three';
const TILE=128,FAR=24,half=T.DataUtils.toHalfFloat;
const mod=(a,n)=>((a%n)+n)%n;

export class RoadField{
 constructor(size,roads,discs){
  this.size=size;this.n=size/TILE;this.slot=new Array(this.n*this.n).fill('');this.center={value:new T.Vector3(0,0,size/2-TILE)};
  // grilă de 64 m cu segmentele și piețele din apropiere
  this.grid=new Map;const put=(x0,x1,z0,z1,o)=>{for(let i=Math.floor(x0/64);i<=Math.floor(x1/64);i++)for(let j=Math.floor(z0/64);j<=Math.floor(z1/64);j++){const k=i*4096+j;let L=this.grid.get(k);if(!L)this.grid.set(k,L=[]);L.push(o)}};
  for(const e of roads){const m=e.hw+FAR;for(let s=0;s<=e.L;s+=32){const x=e.a.x+e.tx*s,z=e.a.z+e.tz*s;put(x-m-32,x+m+32,z-m-32,z+m+32,{e})}}
  for(const [x,z,r] of discs)put(x-r-FAR,x+r+FAR,z-r-FAR,z+r+FAR,{x,z,r});
  for(const [k,L] of this.grid){const seen=new Set;this.grid.set(k,L.filter(o=>{const q=o.e||o;if(seen.has(q))return false;seen.add(q);return true}))}
  const empty=half(FAR),t=this.tex=new T.DataTexture(new Uint16Array(size*size).fill(empty),size,size,T.RedFormat,T.HalfFloatType);
  t.unpackAlignment=2;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;
  this.tile=new T.DataTexture(new Uint16Array(TILE*TILE),TILE,TILE,T.RedFormat,T.HalfFloatType);this.empty=empty;
  // plăcile, de la cea mai apropiată la cea mai depărtată
  this.order=[];const h=this.n/2;for(let i=-h;i<h;i++)for(let j=-h;j<h;j++)this.order.push([i,j]);this.order.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b))}
 dist(x,z,L=this.grid.get(Math.floor(x/64)*4096+Math.floor(z/64))){
  if(!L)return FAR;let m=FAR;
  for(const o of L){let d;const e=o.e;if(e){let s=(x-e.a.x)*e.tx+(z-e.a.z)*e.tz;s=s<0?0:s>e.L?e.L:s;d=Math.hypot(x-e.a.x-e.tx*s,z-e.a.z-e.tz*s)-e.hw}else d=Math.hypot(x-o.x,z-o.z)-o.r;if(d<m)m=d}
  return m}
 fill(i,j){const D=this.tile.image.data;for(let b=0;b<TILE;b+=64)for(let a=0;a<TILE;a+=64){const x0=i*TILE+a,z0=j*TILE+b,L=this.grid.get(Math.floor(x0/64)*4096+Math.floor(z0/64));
  for(let v=0;v<64;v++){const r=(b+v)*TILE+a;if(!L)D.fill(this.empty,r,r+64);else for(let u=0;u<64;u++)D[r+u]=half(this.dist(x0+u+.5,z0+v+.5,L))}}}
 // aduce la zi cel mult „max” plăci; cele de lângă jucător se fac mereu
 update(ren,x,z,max=1){
  const ci=Math.round(x/TILE),cj=Math.round(z/TILE);this.center.value.x=ci*TILE;this.center.value.y=cj*TILE;
  for(const [a,b] of this.order){const i=ci+a,j=cj+b,s=mod(j,this.n)*this.n+mod(i,this.n),k=i+','+j;if(this.slot[s]===k)continue;
   if(max--<=0&&Math.hypot(a+.5,b+.5)>1.6)break;
   this.slot[s]=k;this.fill(i,j);ren.copyTextureToTexture({x:mod(i,this.n)*TILE,y:mod(j,this.n)*TILE},this.tile,this.tex)}}
}
