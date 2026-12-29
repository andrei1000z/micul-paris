// Încărcarea orașului pe bucăți, în jurul jucătorului.
// Fiecare bucată are două construcții: „departe” (doar volumele clădirilor și coroane simple) și „aproape”.
// Construcția de aproape are la rândul ei două trepte: finisajele și coroanele dese dispar după this.fine metri.
// Geometria se construiește în felii de câteva milisecunde pe cadru, deci costul depinde de rază, nu de mărimea hărții.
export const CHUNK=200;

export class Chunks{
 constructor(){this.map=new Map;this.all=[]}
 at(x,z){
  const i=Math.floor(x/CHUNK),j=Math.floor(z/CHUNK),k=i+','+j;let c=this.map.get(k);
  if(!c){c={i,j,x0:i*CHUNK,z0:j*CHUNK,cmd:[],signs:[],marks:[],trees:[],lamps:[],lights:[],parked:[],near:null,far:null};this.map.set(k,c);this.all.push(c)}
  return c}
 // bucățile aflate la cel mult r metri de un punct
 around(x,z,r){
  const o=[];for(let i=Math.floor((x-r)/CHUNK);i<=Math.floor((x+r)/CHUNK);i++)for(let j=Math.floor((z-r)/CHUNK);j<=Math.floor((z+r)/CHUNK);j++){const c=this.map.get(i+','+j);if(c)o.push(c)}
  return o}
}
const gap=(c,x,z)=>Math.hypot(Math.max(c.x0-x,0,x-c.x0-CHUNK),Math.max(c.z0-z,0,z-c.z0-CHUNK));

export class Stream{
 constructor(scene,chunks,{near,far,budget}){
  Object.assign(this,{scene,chunks,near,far,budget,fine:220});this.layers={near:[],far:[]};this.job=null;this.tick=0;this.next=[];
  this.stats={aproape:0,departe:0,construite:0,eliberate:0,maxMs:0,maxFelie:0}}
 // build(c) e un generator: dă „yield” între felii și întoarce lista de obiecte; drop(c) curăță referințele
 layer(tier,build,drop){this.layers[tier].push({build,drop})}
 *run(c,tier){const objs=[];try{for(const l of this.layers[tier]){const o=yield* l.build(c);for(const m of o||[]){m.matrixAutoUpdate=false;m.visible=false;this.scene.add(m);objs.push(m)}yield}}finally{c.building=objs}return objs}
 start(c,tier){this.job={c,tier,it:this.run(c,tier)}}
 // o felie; întoarce true când bucata e gata
 step(){
  const j=this.job,t=performance.now(),r=j.it.next();this.stats.maxFelie=Math.max(this.stats.maxFelie,performance.now()-t);
  if(!r.done)return false;
  j.c[j.tier]=r.value;j.c.building=null;this.stats.construite++;this.stats[j.tier=='near'?'aproape':'departe']++;this.show(j.c);this.job=null;return true}
 // userData.lim = limita proprie a obiectelor mici; userData.fine = 1 numai de aproape, 2 numai peste limita de finisaj
 // c.vis = false când toată bucata e ascunsă după clădiri (vezi cull.js)
 show(c){
  const g=c.gap||0,v=c.vis!==false,ok=u=>!(u.lim<g)&&!(u.fine==1&&g>this.fine)&&!(u.fine==2&&g<=this.fine);
  for(const m of c.near||[])m.visible=v&&ok(m.userData);for(const m of c.far||[])m.visible=v&&!c.near&&ok(m.userData)}
 free(c,tier){
  for(const m of c[tier]){this.scene.remove(m);if(m.isInstancedMesh)m.dispose();else m.geometry.dispose()}
  for(const l of this.layers[tier])l.drop?.(c);c[tier]=null;this.stats.eliberate++;this.stats[tier=='near'?'aproape':'departe']--;this.show(c)}
 // ce lipsește, în ordinea importanței; eliberează ce a rămas în urmă
 plan(x,z,vx,vz){
  const L=[],ax=x+vx*3,az=z+vz*3;
  for(const c of this.chunks.all){
   const here=c.gap=gap(c,x,z),d=Math.min(here,gap(c,ax,az));
   if(c.near&&here>this.near+70&&c.far)this.free(c,'near');
   if(c.far&&here>this.far+120&&!c.near)this.free(c,'far');
   if(c.near)this.show(c);
   const busy=this.job?.c===c&&this.job.tier;
   if(!c.near&&d<this.near&&busy!='near')L.push([d,c,'near']);
   if(!c.far&&d<this.far&&busy!='far')L.push([d+this.near,c,'far'])}
  L.sort((a,b)=>a[0]-b[0]);this.next=L}
 update(x,z,vx=0,vz=0){
  const t0=performance.now();
  // după o teleportare: ce e chiar lângă jucător se construiește pe loc
  for(const c of this.chunks.around(x,z,30))if(!c.near){if(!(this.job?.c===c&&this.job.tier=='near')){this.pause();this.start(c,'near')}while(!this.step());this.tick=0}
  if(this.tick++%10==0)this.plan(x,z,vx,vz);
  const late=this.next[0]&&this.next[0][0]<140,ms=late?this.budget*2.2:this.budget;
  while(performance.now()-t0<ms){
   if(!this.job){let n;while((n=this.next.shift())&&n[1][n[2]]);if(!n)break;this.start(n[1],n[2])}
   this.step()}
  this.stats.maxMs=Math.max(this.stats.maxMs,performance.now()-t0)}
 // renunță la bucata începută (se reia mai târziu de la zero)
 pause(){const j=this.job;if(!j)return;j.it.return();for(const m of j.c.building||[]){this.scene.remove(m);if(m.isInstancedMesh)m.dispose();else m.geometry.dispose()}for(const l of this.layers[j.tier])l.drop?.(j.c);j.c.building=null;this.job=null;this.next.unshift([0,j.c,j.tier])}
 // la pornire: tot ce se vede din punctul de start
 async prime(x,z,tick){
  this.plan(x,z,0,0);const n=this.next.length;let k=0,t=performance.now();
  while(this.next.length){const [,c,tier]=this.next.shift();this.start(c,tier);while(!this.step());k++;if(performance.now()-t>30){await tick(k/n);t=performance.now()}}
  this.stats.maxFelie=this.stats.maxMs=0}
}
