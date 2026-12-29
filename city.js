// Bucureștiul: rețeaua de străzi, clădiri, monumente, copaci, apă
// Coordonate: scriu (est, nord) în metri comprimați; în scenă x = -est, z = nord
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {clamp,lerp,sm,rnd,noise} from './base.js';
import {Chunks,Stream} from './stream.js';
import {RoadField} from './ground.js';
import {Horizon,volumes} from './cull.js';
import {U,facadeMat,groundMat} from './materials.js';
export {U};

// ---------- străzi ----------
const NP={unirii:[0,-490],sg:[0,-245],univ:[0,0],bat:[-71,216],romana:[-200,610],victoriei:[-650,940],arc:[-965,1560],avi:[-640,1480],
 cv0:[-290,-275],lip:[-262,-140],cv1:[-235,-10],rev:[-235,315],cv3:[-420,640],izv:[-470,-255],parl:[-450,-490],kog:[-620,-30],ber:[-650,330],
 // cartierele din jurul centrului
 ero:[-960,-120],cot:[-1230,-60],luj:[-1620,10],pac:[-2000,60],raz:[-1230,-420],fav:[-1560,-560],val:[-1930,-600],sept:[-470,-760],rah:[-760,-1120],fer:[-420,-1330],
 tin:[40,-860],era:[-150,-1120],brc:[330,-1430],olt:[440,-1080],vit:[900,-560],mun:[880,-210],tit:[1330,-130],tis:[1290,-590],rep:[1740,-150],pal:[1680,-620],
 obor:[760,760],pan:[1250,700],gran:[1720,610],col:[640,1290],fun:[700,1780],bar:[-80,1720],pip:[-560,1900],ban:[-1000,2060],gar:[-1040,700],cra:[-1440,900],crg:[-1500,430],
 ros:[220,20],carol:[450,40],mos:[450,480],iancu:[430,930],dorob:[-20,1010],dm:[125,545],ic:[200,260],sf:[240,-235],calm:[495,-232],alba:[540,-505],um:[250,-498]};
// a, b, nume, lățime, median, tip clădiri (0 interbelic, 1 clasic, 2 bloc, 3 sticlă, 4 bulevard Unirii, 5 vile)
const EP=[['unirii','sg','Bd. I.C. Brătianu',22,2.4,0],['sg','univ','Bd. I.C. Brătianu',22,2.4,0],['univ','bat','Bd. Bălcescu',22,0,0],['bat','romana','Bd. Magheru',22,0,0],
 ['romana','victoriei','Bd. Lascăr Catargiu',18,0,5],['victoriei','arc','Șos. Kiseleff',18,0,9],['arc','avi','Bd. Constantin Prezan',16,0,5],['avi','victoriei','Bd. Aviatorilor',18,0,5],
 ['cv0','lip','Calea Victoriei',13,0,1],['lip','cv1','Calea Victoriei',13,0,1],['cv1','rev','Calea Victoriei',13,0,1],['rev','cv3','Calea Victoriei',13,0,1],['cv3','victoriei','Calea Victoriei',13,0,3],
 ['univ','cv1','Bd. Regina Elisabeta',20,0,1],['cv1','kog','Bd. Kogălniceanu',18,0,1],['univ','ros','Bd. Carol I',18,0,1],['ros','carol','Bd. Carol I',18,0,1],
 ['parl','unirii','Bd. Unirii',32,8,4],['unirii','um','Bd. Unirii',32,8,4],['um','alba','Bd. Unirii',32,8,4],['cv3','romana','Bd. Dacia',13,0,1],['romana','dm','Bd. Dacia',13,0,1],['dm','mos','Bd. Dacia',13,0,2],
 ['victoriei','dorob','Bd. Iancu de Hunedoara',26,6.4,3],['dorob','iancu','Șos. Ștefan cel Mare',26,6.4,2],['iancu','mos','Calea Moșilor',26,6.4,2],['mos','carol','Calea Moșilor',26,6.4,2],['carol','calm','Calea Călărași',26,6.4,2],['calm','alba','Calea Călărași',26,6.4,2],
 ['izv','cv0','Splaiul Independenței',13,0,1],['cv0','unirii','Splaiul Independenței',13,0,1],['parl','izv','Bd. Libertății',16,0,4],['izv','kog','Str. Schitu Măgureanu',13,0,1],['kog','ber','Str. Berzei',14,0,2],['ber','victoriei','Str. Buzești',16,0,3],
 ['ber','rev','Str. Știrbei Vodă',12,0,2],['rev','bat','Str. C.A. Rosetti',11,0,1],['bat','ic','Str. Batiștei',11,0,1],['ic','ros','Str. Vasile Lascăr',11,0,1],['ic','dm','Str. Viitorului',11,0,1],['dm','dorob','Str. Polonă',11,0,5],
 ['sg','sf','Str. Sf. Vineri',12,0,1],['sf','ros','Str. Hristo Botev',12,0,1],['sf','calm','Str. Matei Basarab',12,0,2],['sf','um','Str. Nerva Traian',12,0,2],['sg','lip','Str. Lipscani',9,0,1],
 // vest: Cotroceni, Militari, Drumul Taberei
 ['kog','ero','Bd. Eroilor',18,0,1],['ero','cot','Bd. Cotroceni',16,0,5],['cot','luj','Bd. Iuliu Maniu',26,6.4,2],['luj','pac','Bd. Iuliu Maniu',26,6.4,2],['cot','raz','Șos. Cotroceni',18,0,2],['raz','fav','Drumul Taberei',22,2.4,2],['fav','val','Drumul Taberei',22,2.4,2],['val','pac','Str. Valea Cascadelor',14,0,2],['fav','luj','Str. Brașov',16,0,2],
 // sud: Rahova, Ferentari, Tineretului, Berceni
 ['parl','sept','Calea 13 Septembrie',16,0,2],['sept','raz','Calea 13 Septembrie',16,0,2],['sept','rah','Calea Rahovei',16,0,1],['rah','fer','Calea Ferentari',12,0,5],['fer','era','Șos. Giurgiului',18,0,2],['rah','era','Șos. Viilor',14,0,2],['unirii','tin','Bd. Dimitrie Cantemir',22,2.4,2],['tin','era','Calea Șerban Vodă',18,0,2],['era','brc','Șos. Berceni',26,6.4,2],['tin','olt','Calea Văcărești',22,2.4,2],['olt','brc','Șos. Olteniței',20,0,2],
 // est: Vitan, Titan, Pantelimon
 ['olt','vit','Splaiul Unirii',18,0,3],['alba','vit','Calea Vitan',18,0,2],['calm','mun','Calea Călărași',22,2.4,2],['vit','mun','Bd. Mihai Bravu',26,6.4,2],['vit','tis','Bd. Camil Ressu',22,2.4,2],['mun','tit','Bd. Basarabia',26,6.4,2],['tit','rep','Bd. Basarabia',26,6.4,2],['tis','tit','Bd. Nicolae Grigorescu',18,0,2],['tis','pal','Bd. Theodor Pallady',22,2.4,2],['pal','rep','Bd. 1 Decembrie 1918',18,0,2],
 ['iancu','obor','Șos. Ștefan cel Mare',26,6.4,2],['obor','mun','Șos. Mihai Bravu',26,6.4,2],['obor','pan','Șos. Pantelimon',26,6.4,2],['pan','gran','Șos. Pantelimon',26,6.4,2],['pan','tit','Șos. Vergului',16,0,2],['gran','rep','Str. Morarilor',14,0,2],
 // nord: Colentina, Floreasca, Băneasa, Bucureștii Noi, Gara de Nord
 ['iancu','col','Șos. Colentina',26,6.4,2],['col','fun','Șos. Colentina',26,6.4,2],['fun','bar','Șos. Fabrica de Glucoză',16,0,3],['dorob','bar','Calea Floreasca',18,0,5],['bar','pip','Șos. Pipera',18,0,3],['avi','pip','Bd. Mircea Eliade',18,0,5],['pip','ban','Șos. Nordului',16,0,5],['arc','ban','Șos. București-Ploiești',26,2.4,5],
 ['victoriei','gar','Bd. Titulescu',20,0,2],['ber','gar','Calea Griviței',16,0,1],['gar','cra','Calea Griviței',20,0,2],['cra','crg','Calea Crângași',18,0,2],['crg','ero','Splaiul Independenței',18,0,2],['crg','luj','Șos. Virtuții',18,0,2],['cra','ban','Bd. Bucureștii Noi',20,2.4,5]];
// cartiere, pentru numele afișat și pentru hartă
export const ZONES=[['Centru',0,0],['Unirii',0,-490],['Romană',-200,610],['Victoriei',-650,940],['Cotroceni',-1080,-90],['Militari',-1800,40],['Drumul Taberei',-1560,-540],['Rahova',-640,-960],['Ferentari',-560,-1280],['Tineretului',60,-1000],['Berceni',200,-1370],['Vitan',860,-500],['Titan',1500,-370],['Pantelimon',1480,680],['Obor',760,720],['Moșilor',450,480],['Colentina',670,1530],['Floreasca',-60,1450],['Herăstrău',-790,1740],['Băneasa',-960,2030],['Crângași',-1470,560],['Gara de Nord',-1030,690],['Bucureștii Noi',-1230,1450]];
export const zoneAt=(x,z)=>{let b,m=1e9;for(const [n,e,o] of ZONES){const d=Math.hypot(x+e,z-o);if(d<m){m=d;b=n}}return b};
// oraș sintetic de zece ori mai mare, numai pentru testul de performanță: self.MP_ZECE pus de test
const TEN=location.hostname=='localhost'&&!!self.MP_ZECE;
if(TEN)for(let i=0;i<22;i++)for(let j=0;j<17;j++){NP[`t${i}_${j}`]=[-2000+i*270,2500+j*270];if(i)EP.push([`t${i-1}_${j}`,`t${i}_${j}`,'Strada de test',16,0,(i+j)%3]);if(j)EP.push([`t${i}_${j-1}`,`t${i}_${j}`,'Strada de test',16,0,(i*j)%3])}
export const nodes={},edges=[];
for(const k in NP)nodes[k]={k,x:-NP[k][0],z:NP[k][1],e:[],r:0};
for(const [a,b,name,w,med,st] of EP){const A=nodes[a],B=nodes[b],dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz);const e={a:A,b:B,name,hw:w/2,med:med/2,st,L,tx:dx/L,tz:dz/L,tram:med==6.4};edges.push(e);A.e.push(e);B.e.push(e)}
for(const k in nodes){const n=nodes[k];n.r=Math.max(...n.e.map(e=>e.hw))+7;n.lit=n.e.length>2}
export const nodeList=Object.values(nodes);
// punct pe stradă: s metri de la capătul din care pleci, lat la dreapta sensului de mers
export const onEdge=(e,dir,s,lat,o={})=>{const tx=e.tx*dir,tz=e.tz*dir,A=dir>0?e.a:e.b;o.x=A.x+tx*s-tz*lat;o.z=A.z+tz*s+tx*lat;o.tx=tx;o.tz=tz;return o};
export const other=(e,n)=>e.a===n?e.b:e.a;
// distanțe între intersecții (Floyd–Warshall pe tablouri tipizate)
{const N=nodeList,n=N.length,D=new Float32Array(n*n).fill(1e9);N.forEach((a,i)=>{a.i=i;D[i*n+i]=0});for(const e of edges){D[e.a.i*n+e.b.i]=D[e.b.i*n+e.a.i]=e.L}
 for(let k=0;k<n;k++)for(let i=0;i<n;i++){const a=D[i*n+k];if(a<1e9)for(let j=0;j<n;j++){const d=a+D[k*n+j];if(d<D[i*n+j])D[i*n+j]=d}}
 for(const a of N)a.d={get:b=>D[a.i*n+b.i]}}

// distanța până la marginea carosabilului
const seg=(x,z,e)=>{const s=clamp((x-e.a.x)*e.tx+(z-e.a.z)*e.tz,0,e.L);return Math.hypot(x-e.a.x-e.tx*s,z-e.a.z-e.tz*s)-e.hw};
const PLZ=[[nodes.unirii.x,nodes.unirii.z,30],[nodes.univ.x,nodes.univ.z,20],[nodes.romana.x,nodes.romana.z,24],[nodes.victoriei.x,nodes.victoriei.z,34],[nodes.arc.x,nodes.arc.z,16]];
for(const [k,r] of [['ero',20],['obor',30],['ban',24],['mun',22],['raz',20],['era',22],['gar',28]])PLZ.push([nodes[k].x,nodes[k].z,r]);
export const X0=TEN?-3800:-1900,Z0=-1640,GW=TEN?6000:4100,GH=TEN?8600:3960;
let field;export const roadDist=(x,z)=>(field??=new RoadField(self.matchMedia?.('(pointer:coarse)').matches?1024:2048,edges,PLZ)).dist(x,z);
export const edgesNear=(x,z,r)=>edges.filter(e=>seg(x,z,e)<r);
export const nearEdge=(x,z)=>{let b=edges[0],m=1e9;for(const e of edges){const d=seg(x,z,e);if(d<m){m=d;b=e}}return b};

// ---------- parcuri și apă ----------
export const PARKS=[
 {n:'Parcul Cișmigiu',x:470,z:140,rx:140,rz:100,lake:[455,135,44,24]},
 {n:'Parcul Titan',x:-1510,z:-370,rx:130,rz:135,lake:[-1500,-375,52,70]},
 {n:'Parcul Tineretului',x:-150,z:-1120,rx:110,rz:80,lake:[-160,-1128,40,22]},
 {n:'Parcul Herăstrău',x:790,z:1765,rx:140,rz:150,lake:[800,1775,74,62]},
 {n:'Parcul Drumul Taberei',x:1410,z:-235,rx:105,rz:95,lake:[1405,-240,34,26]}];
export const PARK=PARKS[0],LAKE={x:455,z:135,rx:44,rz:24};
const pin=(k,x,z,m=0)=>((x-k.x)/(k.rx+m))**2+((z-k.z)/(k.rz+m))**2<1;
export const parkAt=(x,z)=>PARKS.find(k=>pin(k,x,z));
const inPark=(x,z)=>PARKS.some(k=>pin(k,x,z)),inLake=(x,z,m)=>PARKS.some(({lake:l})=>((x-l[0])/(l[2]+m))**2+((z-l[1])/(l[3]+m))**2<1);
const kis=edges.find(e=>e.name=='Șos. Kiseleff');
const greenAt=(x,z)=>inPark(x,z)||seg(x,z,kis)<75&&z>1010&&seg(x,z,edges[7])>40;

// ---------- coliziuni ----------
const CS=24,bc={},sc={};export const boxes=[],solids=[];
export function addBox(x,z,hw,hd,tx,tz,h,extra){const b={x,z,hw,hd,tx,tz,h,R:Math.hypot(hw,hd),...extra},i0=Math.floor((x-b.R)/CS),i1=Math.floor((x+b.R)/CS),j0=Math.floor((z-b.R)/CS),j1=Math.floor((z+b.R)/CS);boxes.push(b);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)(bc[i+','+j]??=[]).push(b);
 if(!extra?.nc)for(const a of [-1,1])for(const c of [-1,1])addSolid({x:x+tx*(hw-.25)*a-tz*(hd-.25)*c,z:z+tz*(hw-.25)*a+tx*(hd-.25)*c,r:.25,y:0,s:h/10});return b}
export function addSolid(o){solids.push(o);(sc[Math.floor(o.x/8)+','+Math.floor(o.z/8)]??=[]).push(o);return o}
export const nearSolids=(x,z,f)=>{const i=Math.floor(x/8),j=Math.floor(z/8);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=sc[(i+a)+','+(j+b)];if(c)for(const o of c)f(o)}};
export const nearBoxes=(x,z)=>bc[Math.floor(x/CS)+','+Math.floor(z/CS)]||[];
// Încăperea deschisă acum (vezi interiors.js). Înăuntru contează pereții și mobila ei, nu cutia clădirii.
export const hole={on:false,x:0,z:0,tx:1,tz:0,hw:0,D:0,da:0,box:null,rects:[],shut:false};
const HB=1.24;// lățimea ușii
function roomPush(p,r){const h=hole,dx=p.x-h.x,dz=p.z-h.z;let a=dx*h.tx+dz*h.tz,b=-dx*h.tz+dz*h.tx;if(Math.abs(a)>h.hw+.4||b<-h.D-.4||b>r)return false;const dr=Math.abs(a-h.da)<HB/2;if(b>-.35&&(!dr||h.shut))return false;
 if(b>-.62){if(dr)a=Math.max(h.da-HB/2+r*.8,Math.min(h.da+HB/2-r*.8,a));else b=-.62}
 a=Math.max(-h.hw+r,Math.min(h.hw-r,a));b=Math.max(-h.D+r,b);for(const [a0,a1,b0,b1] of h.rects)if(a>a0-r&&a<a1+r&&b>b0-r&&b<b1+r){const l=a-a0+r,q=a1+r-a,d=b-b0+r,u=b1+r-b,m=Math.min(l,q,d,u);if(m==u)b=b1+r;else if(m==l)a=a0-r;else if(m==q)a=a1+r;else b=b0-r}
 p.x=h.x+h.tx*a-h.tz*b;p.z=h.z+h.tz*a+h.tx*b;return true}
// împinge un cerc în afara clădirilor
export function pushOut(p,r){const free=hole.on&&roomPush(p,r)?hole.box:null;for(const b of nearBoxes(p.x,p.z)){if(b===free)continue;const dx=p.x-b.x,dz=p.z-b.z,u=dx*b.tx+dz*b.tz,w=-dx*b.tz+dz*b.tx,pu=b.hw+r-Math.abs(u),pw=b.hd+r-Math.abs(w);if(pu>0&&pw>0&&p.y<b.h){if(pu<pw){const s=Math.sign(u)*pu;p.x+=b.tx*s;p.z+=b.tz*s}else{const s=Math.sign(w)*pw;p.x-=b.tz*s;p.z+=b.tx*s}}}
 if(free)return;nearSolids(p.x,p.z,o=>{if(o.r<=0)return;const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),R=o.r+r;if(d<R&&d>1e-4){p.x=o.x+dx/d*R;p.z=o.z+dz/d*R}})}
const inHole=(x,y,z)=>{const h=hole,dx=x-h.x,dz=z-h.z,b=-dx*h.tz+dz*h.tx;return !h.shut&&y<2.95&&b>-h.D+.15&&b<.3&&Math.abs(dx*h.tx+dz*h.tz)<h.hw-.12};
// dedesubt nu contează clădirile, ci golul stației de metrou
export const under={test:null};
export const blocked=(x,y,z)=>{if(under.test){const u=under.test(x,y,z);if(u!=null)return u}const o=hole.on&&inHole(x,y,z)?hole.box:null;for(const b of nearBoxes(x,z)){if(b===o)continue;const dx=x-b.x,dz=z-b.z;if(y<b.h&&Math.abs(dx*b.tx+dz*b.tz)<b.hw+.25&&Math.abs(-dx*b.tz+dz*b.tx)<b.hd+.25)return true}return false};
const sat=(a,b)=>{const dx=b.x-a.x,dz=b.z-a.z;if(dx*dx+dz*dz>(a.R+b.R)**2)return false;for(const [x,z] of [[a.tx,a.tz],[-a.tz,a.tx],[b.tx,b.tz],[-b.tz,b.tx]]){const pr=q=>Math.abs(q.tx*x+q.tz*z)*q.hw+Math.abs(-q.tz*x+q.tx*z)*q.hd;if(Math.abs(dx*x+dz*z)>pr(a)+pr(b)-.4)return false}return true};
const overlaps=b=>{const i0=Math.floor((b.x-b.R)/CS),i1=Math.floor((b.x+b.R)/CS),j0=Math.floor((b.z-b.R)/CS),j1=Math.floor((b.z+b.R)/CS);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(const o of bc[i+','+j]||[])if(sat(b,o))return true;return false};

// ---------- constructor de geometrie pe bucăți ----------
// Planul orașului se face o singură dată, ca listă de comenzi ușoare; geometria se construiește când te apropii.
export const chunks=new Chunks;const PLAIN=9;
// ce se adaugă cât timp detail=1 (cornișe, balcoane, bănci) apare numai de aproape
let detail=0;const fine=f=>{const o=detail;detail=1;f();detail=o};
// cutie rotită; stil fațadă pe pereți, acoperiș simplu
export function box(cx,cz,w,d,y0,y1,tx,tz,st,col,o={}){chunks.at(cx,cz).cmd.push({cx,cz,w,d,y0,y1,tx,tz,st,col,seed:o.seed??rnd()*100,taper:o.taper||0,back:o.f==-1,side:o.side,open:o.open,roof:o.roof||[.2,.19,.18],detail})}
// geometrie oarecare, culoare simplă
export function geo(g,x,y,z,ry,col,f=PLAIN){chunks.at(x,z).cmd.push({g,x,y,z,ry,col,f,detail})}

// scrie comenzile unei bucăți în tablouri tipizate de mărime exactă
class Mesher{
 constructor(L){this.L=L;let v=0,i=0;for(const c of L)if(c.g){const n=c.g.attributes.position.count;v+=n;i+=c.g.index?c.g.index.count:n}else{const q=c.open?4:5;v+=q*4;i+=q*6}
  this.p=new Float32Array(v*3);this.n=new Int8Array(v*4);this.u=new Float32Array(v*2);this.f=new Float32Array(v*4);this.c=new Uint8Array(v*4);this.i=v>65535?new Uint32Array(i):new Uint16Array(i);this.v=this.k=0}
 vert(x,y,z,nx,ny,nz,u,w,f0,f1,f2,f3,c){const v=this.v++,a=v*3,b=v*4;this.p[a]=x;this.p[a+1]=y;this.p[a+2]=z;this.n[b]=nx*127;this.n[b+1]=ny*127;this.n[b+2]=nz*127;this.u[v*2]=u;this.u[v*2+1]=w;this.f[b]=f0;this.f[b+1]=f1;this.f[b+2]=f2;this.f[b+3]=f3;this.c[b]=Math.min(255,c[0]*255+.5);this.c[b+1]=Math.min(255,c[1]*255+.5);this.c[b+2]=Math.min(255,c[2]*255+.5);this.c[b+3]=255}
 quad(){const k=this.v-4,I=this.i;I[this.k++]=k;I[this.k++]=k+1;I[this.k++]=k+2;I[this.k++]=k;I[this.k++]=k+2;I[this.k++]=k+3}
 box(o){const {cx,cz,w,d,y0,y1,tx,tz,st,col,seed,taper:t}=o,hw=w/2,hd=d/2,H=y1-y0,X=(a,c)=>cx+tx*a-tz*c,Z=(a,c)=>cz+tz*a+tx*c,s=v=>v-Math.sign(v)*t;
  const face=(ax,az,bx,bz,len,na,nc,front)=>{const f=st==PLAIN?PLAIN:st+(front?0:.5),nx=tx*na-tz*nc,nz=tz*na+tx*nc,A=s(ax),A2=s(az),B=s(bx),B2=s(bz);
   this.vert(X(ax,az),y0,Z(ax,az),nx,0,nz,0,0,f,seed,H,len,col);this.vert(X(bx,bz),y0,Z(bx,bz),nx,0,nz,len,0,f,seed,H,len,col);this.vert(X(B,B2),y1,Z(B,B2),nx,0,nz,len,H,f,seed,H,len,col);this.vert(X(A,A2),y1,Z(A,A2),nx,0,nz,0,H,f,seed,H,len,col);this.quad()};
  face(-hw,hd,hw,hd,w,0,1,!o.back);face(hw,-hd,-hw,-hd,w,0,-1,o.back);face(hw,hd,hw,-hd,d,1,0,o.side);face(-hw,-hd,-hw,hd,d,-1,0,o.side);
  if(!o.open){const a=hw-t,c=hd-t;for(const [i,j,u,v] of [[-a,c,0,0],[a,c,w,0],[a,-c,w,d],[-a,-c,0,d]])this.vert(X(i,j),y1,Z(i,j),0,1,0,u,v,PLAIN,seed,H,w,o.roof);this.quad()}}
 geo({g,x,y,z,ry,col,f}){const k=this.v,P=g.attributes.position,N=g.attributes.normal,c=Math.cos(ry),s=Math.sin(ry);for(let i=0;i<P.count;i++){const a=P.getX(i),e=P.getZ(i),na=N.getX(i),ne=N.getZ(i);this.vert(x+a*c+e*s,y+P.getY(i),z-a*s+e*c,na*c+ne*s,N.getY(i),-na*s+ne*c,a,P.getY(i),f,1,1,1,col)}
  if(g.index)for(const i of g.index.array)this.i[this.k++]=k+i;else for(let i=0;i<P.count;i++)this.i[this.k++]=k+i}
 *run(){let n=0;for(const c of this.L){if(c.g){this.geo(c);n+=6}else{this.box(c);n++}if(n>90){n=0;yield}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(this.p,3));g.setAttribute('normal',new T.BufferAttribute(this.n,4,true));g.setAttribute('uv',new T.BufferAttribute(this.u,2));g.setAttribute('fa',new T.BufferAttribute(this.f,4));g.setAttribute('color',new T.BufferAttribute(this.c,4,true));g.setIndex(new T.BufferAttribute(this.i,1));yield;g.computeBoundingSphere();return g}
}
const yaw=(tx,tz)=>Math.atan2(-tz,tx);

// ---------- firme de magazine (inventate) ----------
const SIGNS=[['COVRIGĂRIA LUCEAFĂRUL','#7a2a12','#ffe2a8'],['NON-STOP','#0b3a8a','#fff'],['FARMACIA TEI','#0a7a3c','#fff'],['ȘAORMA LA NEA GICĂ','#c41a12','#ffe14a'],['AMANET 24/24','#111','#ffd21f'],['FLORĂRIE','#5b1a55','#ffd0ee'],['CASA DE SCHIMB','#1d3f2c','#fff'],['CAFENEAUA DIN COLȚ','#2a1b14','#f2dcc0'],
 ['LIBRĂRIA PASAJ','#16324a','#fff'],['PĂCĂNELE ROYAL','#5a0713','#ffcf3a'],['MICI ȘI BERE','#8a3c0a','#fff'],['FRIZERIE','#e9e9e4','#b01818'],['PIZZA CIȘMIGIU','#126b3a','#fff'],['ÎNCĂLȚĂMINTE','#30343a','#fff'],['CEASORNICĂRIE','#c9b27a','#2a2115'],['TEATRUL MIC PARIS','#7a0f1c','#ffe9b0'],
 ['BERE DÂMBOVIȚEANCA','#8c1a10','#ffd98a'],['BANCA LEUL VERDE','#0d5a3a','#fff'],['CREDIT IEPURAȘ','#e8b400','#1a1a1a'],['SUC DE VIȘINE VIFOR','#a80f2a','#fff'],['ASIGURĂRI UMBRELA','#123a7a','#fff'],['DENTA ZÂMBET','#e8f1f2','#0a6a86'],['OPTICA BUFNIȚA','#222','#f0e0a0'],['TRICOTAJE MIOARA','#c9bfae','#5a2a1a'],['PARIURI NOROCEL','#111','#7dff5a'],['ELECTRO BEC','#d9480f','#fff'],['CAFEA NEAGRA TARE','#1c0f08','#e8c48a'],['TELEFONIE ZBÂRR','#5a1a86','#fff'],['MOBILĂ CODRU','#3a4a2a','#f2e6c8'],['APĂ DE LA MUNTE','#0f7ab0','#fff'],['CIOCOLATA ILEANA','#4a1c10','#ffcf9a'],['ZIARUL DE SEARĂ','#f2efe6','#111']];
function signTex(){const c=document.createElement('canvas');c.width=1024;c.height=2048;const x=c.getContext('2d');SIGNS.forEach(([t,b,f],i)=>{const X=i%2*512,Y=(i>>1)*128;x.fillStyle=b;x.fillRect(X,Y,512,128);x.fillStyle='#0003';x.fillRect(X,Y+116,512,12);x.fillStyle=f;let s=64;do{x.font='700 '+s+'px "Barlow Condensed",sans-serif';s-=2}while(x.measureText(t).width>470);x.textAlign='center';x.textBaseline='middle';x.fillText(t,X+256,Y+62)});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const sign=(x,y,z,tx,tz,w,h,k)=>chunks.at(x,z).signs.push([x,y,z,tx,tz,w,h,k]);
function signGeo(L){const p=[],n=[],uv=[],ix=[];for(const [x,y,z,tx,tz,w,h,k] of L){const b=p.length/3,nx=-tz,nz=tx;for(const [a,v] of [[-1,0],[1,0],[1,1],[-1,1]]){p.push(x+tx*a*w/2,y+v*h,z+tz*a*w/2);n.push(nx,0,nz);uv.push((k%2+(a+1)/2)*.5,1-((k>>1)+1-v)/16)}ix.push(b,b+1,b+2,b,b+2,b+3)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeBoundingSphere();return g}

// ---------- fațade ----------
// ---------- sol ----------
function groundMesh(scene){roadDist(0,0);const m=groundMat(field,PARKS.map(k=>new T.Vector4(k.x,k.z,k.rx,k.rz)),new T.Vector4(kis.a.x,kis.a.z,kis.b.x,kis.b.z));
 const me=new T.Mesh(new T.PlaneGeometry(16000,16000,16,16).rotateX(-Math.PI/2),m);me.receiveShadow=true;scene.add(me)}
// marcaje
function planMarks(){const q=(x,z,tx,tz,w,l,k)=>chunks.at(x,z).marks.push([x,z,tx,tz,w,l,k]);
 for(const e of edges){const s0=e.a.r+6,s1=e.L-e.b.r-6,P=(s,lat)=>{const o=onEdge(e,1,s,lat);return[o.x,o.z]};if(s1<s0)continue;const long=(a,b,lat,w,k)=>{const n=Math.ceil((b-a)/60),l=(b-a)/n;for(let i=0;i<n;i++){const [x,z]=P(a+(i+.5)*l,lat);q(x,z,e.tx,e.tz,w,l,k)}},line=(lat,w)=>long(s0,s1,lat,w,0);
  if(e.med){line(e.med+.25,.13);line(-e.med-.25,.13)}else{line(.12,.11);line(-.12,.11)}
  const half=e.hw-e.med;if(half>7.5)for(let s=s0;s<s1-3;s+=9)for(const g of [1,-1]){const [x,z]=P(s+1.5,g*(e.med+half/2));q(x,z,e.tx,e.tz,.12,3,0)}
  for(const [s,g] of [[s0-3.4,1],[s1+3.4,-1]])for(let l=-e.hw+.6;l<e.hw-.3;l+=1.05)if(Math.abs(l)>e.med+.2){const [x,z]=P(s,l);q(x,z,e.tx,e.tz,.5,3.2,0)}
  for(const [s,g] of [[s0,-1],[s1,1]]){const c=(e.med+e.hw)/2*g,[x,z]=P(s,c);q(x,z,-e.tz,e.tx,.4,half-.6,0)}
  if(e.tram)for(const l of [-2.32,-.88,.88,2.32])long(0,e.L,l,.09,1)}}
function markGeo(L){const p=[],u=[],ix=[];for(const [x,z,tx,tz,w,l,k] of L){const b=p.length/3;for(const [a,c] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x-tz*a*w/2+tx*c*l/2,.012,z+tx*a*w/2+tz*c*l/2);u.push(k)}ix.push(b,b+2,b+1,b,b+3,b+2)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3==1?1:0),3));g.setAttribute('k',new T.Float32BufferAttribute(u,1));g.setIndex(ix);g.computeBoundingSphere();return g}
function markMat(){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.7,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:2});m.onBeforeCompile=s=>{s.uniforms.det=U.det;s.vertexShader='attribute float k;varying float vk;varying vec2 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvk=k;wp=position.xz;');s.fragmentShader='varying float vk;varying vec2 wp;uniform sampler2D det;\n'+s.fragmentShader.replace('#include <color_fragment>','float wr=texture2D(det,wp*.3).g*.6+texture2D(det,wp*1.9).g*.4;diffuseColor=vk>.5?vec4(.3,.29,.28,1.):vec4(vec3(.56,.55,.52),smoothstep(.34,.56,wr)*.86);').replace('#include <roughnessmap_fragment>','float roughnessFactor=vk>.5?.3:.75;')};
 return m}

// ---------- clădiri ----------
const C=(h)=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
const PAL={0:['#b5a88f','#a89c86','#bdb29c','#9a907f','#c4b89f','#8f887b','#b0a48d','#c9bca2'],1:['#d6cdb9','#c9bfa9','#bdb4a3','#e0d9c8','#a9a396','#cdb994','#d9c7a0','#b7a68c','#c7b7a0','#d4c9b8'],2:['#918b80','#9b9384','#888175','#a39c8e','#7f7a72','#aba08c','#978d7d','#a59a86','#c4a05e','#c2b8a4'],3:['#8a9aa3','#6f7f88','#93a09c'],4:['#cfc5ae','#c5baa1','#d6ccb6'],5:['#d9ccae','#cdb78f','#c3c4b6','#cfae92','#b9b2a2','#d8d0bf']};
const pick=a=>a[Math.floor(rnd()*a.length)];
// lucarne în mansardă
function mans(x,z,w,d,h,tx,tz,st,c){if(st!=1&&st!=4)return;fine(()=>{const n=Math.max(1,Math.floor(w/5.2));for(let i=0;i<n;i++){const a=((i+.5)/n-.5)*(w-2),e=d/2-.75;box(x+tx*a-tz*e,z+tz*a+tx*e,1.5,1.3,h-.05,h+1.75,tx,tz,PLAIN,c);box(x+tx*a-tz*(e+.68),z+tz*a+tx*(e+.68),.95,.06,h+.35,h+1.45,tx,tz,PLAIN,[.03,.035,.04]);box(x+tx*a-tz*e,z+tz*a+tx*e,1.8,1.6,h+1.75,h+2.25,tx,tz,10,[.42,.44,.47],{taper:.5})}})}
// aparate de aer condiționat, agățate pe fațadă
function acs(W,w,d,h,tx,tz,n,gf,fh){for(let i=0;i<n;i++){const f=Math.floor(rnd()*Math.max(1,(h-gf-3)/fh)),a=(rnd()-.5)*(w-1.6),y=gf+f*fh+.15+rnd()*.25,g=.62+rnd()*.12;box(...W(a,d/2+.17),.82,.32,y,y+.56,tx,tz,PLAIN,[g,g,g*.97]);box(...W(a-.12,d/2+.34),.44,.03,y+.07,y+.49,tx,tz,PLAIN,[.10,.10,.10])}}
// reclamă mare pe schelet, pe acoperiș
function roofAd(W,w,d,h,tx,tz){const l=Math.min(w*.8,13),k=16+Math.floor(rnd()*16),a=l/4;for(const u of [-l*.4,0,l*.4])box(...W(u,d/2-1.2),.12,.12,h,h+1.4+a,tx,tz,PLAIN,[.12,.12,.12]);box(...W(0,d/2-1.12),l+.3,.16,h+1.2,h+1.4+a,tx,tz,PLAIN,[.10,.10,.11]);sign(...(q=>[q[0],h+1.3,q[1]])(W(0,d/2-1)),tx,tz,l,a,k)}
let CY;function building(x,z,w,d,h,tx,tz,st,shop){const col=C(pick(PAL[st])),seed=rnd()*97;const roof=[.17,.165,.16];const W=(a,c)=>[x+tx*a-tz*c,z+tz*a+tx*c];
 box(x,z,w,d,0,h,tx,tz,st,col,{seed,side:st!=2&&st!=0,roof});const bb=addBox(x,z,w/2,d/2,tx,tz,h);(chunks.at(x,z).occ??=[]).push(bb);
 const lite=col.map(v=>Math.min(1,v*1.1));
 if(st==1||st==5||st==4){fine(()=>{box(x,z,w+.7,d+.7,h-.55,h-.1,tx,tz,PLAIN,lite);box(x,z,w+.36,d+.36,4.1,4.4,tx,tz,PLAIN,lite)});if(st!=4||rnd()<.4){const tl=rnd()<(st==5?.7:.18),r=tl?C('#9a4a2c'):C(pick(['#7d858c','#6d747b','#8b9196','#5f6468']));mans(x,z,w,d,h,tx,tz,st,lite);box(x,z,w+.2,d+.2,h-.1,h+(st==5?3:2.8),tx,tz,tl?11:10,r,{taper:st==5?Math.min(d,w)*.33:1.5,roof:r});
   if(st==1&&rnd()<.35&&w>15){const [a,c]=W(-w/2+2.6,d/2-2.6);fine(()=>{CY??=new T.CylinderGeometry(2.4,2.6,4,14).translate(0,2,0);geo(CY,a,h,c,0,lite);geo(new T.SphereGeometry(2.7,16,8,0,6.3,0,1.57),a,h+4,c,0,r);geo(new T.ConeGeometry(.18,2.4,6),a,h+7.6,c,0,r)})}}}
 else{box(x,z,w+.1,d+.1,h,h+.8,tx,tz,PLAIN,lite,{open:0,roof});detail=1;for(let i=0;i<3;i++){const [a,c]=W((rnd()-.5)*w*.7,(rnd()-.5)*d*.6);box(a,c,2+rnd()*3,2+rnd()*2,h+.8,h+2+rnd()*2.2,tx,tz,PLAIN,[.36,.35,.34])}}
 detail=1;if(st==0)acs(W,w,d,h,tx,tz,Math.round(w*h/95),4.3,3);if(st==2)acs(W,w,d,h,tx,tz,Math.round(w*h/75),4.3,3);if(st==1&&rnd()<.5)acs(W,w,d,h,tx,tz,2,4.3,3.7);if(shop&&(st==0&&rnd()<.4||st==2&&rnd()<.12))roofAd(W,w,d,h+(st==0?.8:.8),tx,tz);
 const lg=st==0&&(Math.floor(seed*8+.5)/8*3.7)%1<.45;if(st==0&&!lg){ // balcoane rotunjite și retrageri
  const n=Math.floor((h-5)/3);const cx=(rnd()<.5?-1:1)*w*.24;for(let i=1;i<n;i++){const y=4.3+i*((h-4.9)/n),[a,c]=W(cx,d/2+.55);box(a,c,w*.34,1.1,y-.08,y+.08,tx,tz,PLAIN,lite);box(...W(cx,d/2+1.05),w*.34,.08,y+.08,y+.95,tx,tz,PLAIN,lite)}
  if(h>26&&rnd()<.7&&!lg){detail=0;box(...W(0,-1.5),w*.7,d*.6,h,h+6.4,tx,tz,0,col,{seed,side:1})}}
 detail=1;if(st==2){const n=Math.floor((h-4.9)/3),nb=Math.max(1,Math.floor(w/3.6)),bw=w/nb,fh=(h-4.9)/n;for(let k=0;k<nb;k+=3){const u=(k+.5)*bw-w/2;for(let i=0;i<n;i++){const y=4.3+i*fh;box(...W(u,d/2+.5),bw-.3,1,y-.1,y+1,tx,tz,PLAIN,i%3?col:lite)}}}
 if(shop){const n=Math.max(1,Math.floor(w/8)),sw=w/n;for(let i=0;i<n;i++)if(rnd()<.85){const a=(i+.5)*sw-w/2,ww=Math.min(5.6,sw-.8),q=W(a,d/2+.12),f=W(a,d/2);sign(q[0],3.28,q[1],tx,tz,ww,.92,Math.floor(rnd()*24));const S=chunks.at(q[0],q[1]).signs;if(ww>=4&&d>=9)addShop({x:f[0],z:f[1],tx,tz,w:Math.min(5.4,ww),d:Math.min(8.4,d-1.2),k:S[S.length-1][7],box:bb})}if(st==0||rnd()<.25)box(...W(0,d/2+.7),w*.96,1.5,4.24,4.4,tx,tz,PLAIN,[.2,.2,.21])}detail=0}
function tryLot(x,z,w,d,tx,tz,m){const b={x,z,hw:w/2,hd:d/2,tx,tz,R:Math.hypot(w,d)/2};for(let i=0;i<=4;i++)for(let j=0;j<=2;j++){const a=(i/4-.5)*w,c=(j/2-.5)*d,px=x+tx*a-tz*c,pz=z+tz*a+tx*c;if(roadDist(px,pz)<m||greenAt(px,pz)||inRes(px,pz))return false}return !overlaps(b)}
const RES=[];const inRes=(x,z)=>{for(const r of RES){const dx=x-r[0],dz=z-r[1];if(Math.abs(dx)<r[2]&&Math.abs(dz)<r[3])return true}return false};
function fill(){
 for(const e of edges)for(const dir of [1,-1]){const st0=e.st;if(st0==9)continue;let s=e.hw+6;while(s<e.L-12){let st=st0;const r=rnd();if(st0==0&&r<.15)st=1;if(st0==1&&r<.22)st=0;if(st0==3&&r<.45)st=r<.2?0:1;if(st0==2&&r<.12)st=1;
   const w=st==5?14+rnd()*6:st==4?30+rnd()*14:st==2?26+rnd()*18:16+rnd()*14,d=st==5?12:st==3?20:15+rnd()*3;let h=st==0?22+Math.floor(rnd()*6)*3:st==1?13+Math.floor(rnd()*4)*3.4:st==2?26+Math.floor(rnd()*4)*3:st==3?38+rnd()*38:st==4?31:8.5+rnd()*4;const back=e.hw+(st==5?9:5)+d/2;
   const o=onEdge(e,dir,s+w/2,back);// fațada spre stradă: axa z locală = spre drum
   const tx=o.tx,tz=o.tz;// normala locală z = (-tz,tx) e la dreapta, deci spre exterior; întorc axa
   if(s+w<e.L-4&&tryLot(o.x,o.z,w,d,-tx,-tz,4.2)){building(o.x,o.z,w,d,h,-tx,-tz,st,st!=5);s+=w+(st==2||st==5?5+rnd()*7:rnd()<.12?5:.02)}else s+=5}}
 // interiorul cvartalelor și periferia
 for(let z=Z0+20;z<Z0+GH-30;z+=30)for(let x=X0+20;x<X0+GW-20;x+=31){const px=x+rnd()*9,pz=z+rnd()*9;if(rnd()<.2)continue;const e=nearEdge(px,pz),dd=seg(px,pz,e);if(dd>230||dd>120&&rnd()<.45)continue;const big=rnd()<.45,w=big?24:13,d=big?13:11,st=big?2:rnd()<.5?1:5;if(tryLot(px,pz,w,d,e.tx,e.tz,9))building(px,pz,w,d,big?20+Math.floor(rnd()*5)*3:7+rnd()*7,e.tx,e.tz,st,0)}}

// ---------- monumente ----------
// magazine: locul vitrinei pe fațadă, cu clădirea din spate
export const shops=[];const shc={};const addShop=s=>{shops.push(s);(shc[Math.floor(s.x/24)+','+Math.floor(s.z/24)]??=[]).push(s)};
export function*shopsNear(x,z){const i=Math.floor(x/24),j=Math.floor(z/24);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)yield*shc[(i+a)+','+(j+b)]||[]}
// locurile intrărilor de metrou, ținute libere de copaci, stâlpi și bănci
export const metroZones=[];const inMetro=(x,z)=>metroZones.some(m=>Math.hypot(x-m[0],z-m[1])<m[2]);
export const spots={};const stone=C('#cfc6b2'),white=C('#ddd8cc'),dark=C('#3a3d40'),green=C('#5f8574');
const col=(x,z,r,y0,y1,c=stone)=>geo(new T.CylinderGeometry(r*.86,r,y1-y0,12).translate(0,(y1-y0)/2,0),x,y0,z,0,c);
function landmarks(){
 // Palatul Parlamentului: fața spre est (-x), la capătul Bd. Unirii
 {const x=600,z=-490,F=(w,d,y0,y1,st=4,o={})=>box(x+(o.dx||0),z,w,d,y0,y1,0,-1,st,stone,{side:1,seed:12,roof:[.42,.4,.36],...o});RES.push([x-10,z,125,120]);
  F(168,118,0,7,PLAIN);F(160,108,7,30);F(163,111,29.4,30.6,PLAIN);F(128,86,30,46);F(131,89,45.5,46.6,PLAIN);F(92,62,46,60);F(95,65,59.4,60.6,PLAIN);F(54,40,60,72);F(57,43,71.4,72.6,PLAIN);
  for(let i=0;i<18;i++){const o=-59.5+i*7;col(x-59-1.4,z+o*.62,1.1,7,26,white)}box(x-61,z,82,5,26,30,0,-1,PLAIN,white);addBox(x,z,84,59,0,-1,72);for(const s of [-1,1]){for(let i=0;i<6;i++)col(x-46,z+s*(12+i*5),.9,30,43,white)}
  spots.parl={x:x-75,z:z+24}}
 // Arcul de Triumf, peste stradă
 {const e=kis,o=onEdge(e,1,e.L-34,0),tx=-o.tz,tz=o.tx,y=yaw(tx,tz),P=(a,c)=>[o.x+tx*a-tz*c,o.z+tz*a+tx*c];
  for(const s of [-1,1]){box(...P(s*13.2,0),8,13,0,19,tx,tz,PLAIN,stone);addBox(...P(s*13.2,0),4,6.5,tx,tz,27);for(const c of [-1,1])for(const k of [-1,1]){const q=P(s*13.2+k*2.7,c*6.9);col(q[0],q[1],.55,2,17,white)}box(...P(s*13.2,0),8.8,13.8,0,2,tx,tz,PLAIN,white)}
  const sh=new T.Shape;sh.moveTo(-9.3,19);sh.lineTo(-9.3,10);sh.absarc(0,10,9.2,Math.PI,0,true);sh.lineTo(9.3,19);sh.closePath();geo(new T.ExtrudeGeometry(sh,{depth:13,bevelEnabled:false,curveSegments:24}).translate(0,0,-6.5),o.x,0,o.z,y,stone);
  box(o.x,o.z,36,14.6,18.6,20,tx,tz,PLAIN,white);box(o.x,o.z,33,12.4,20,26,tx,tz,PLAIN,stone);box(o.x,o.z,34.6,14,26,27,tx,tz,PLAIN,white);spots.arc={x:P(24,-10)[0],z:P(24,-10)[1]}}
 // Ateneul Român
 {const x=nodes.rev.x-46,z=nodes.rev.z+44;RES.push([x,z,34,32]);const tx=0,tz=1;/* fața spre vest (+x) */box(x-4,z,44,30,0,11,0,-1,1,C('#dccfae'),{side:1});geo(new T.CylinderGeometry(15.5,16,7,40).translate(0,3.5,0),x-4,11,z,0,C('#dccfae'));geo(new T.CylinderGeometry(16.5,16.5,.8,40),x-4,18,z,0,white);
  geo(new T.SphereGeometry(15.4,40,14,0,6.3,0,1.57).scale(1,.66,1),x-4,18.2,z,0,C('#6d7f86'));geo(new T.CylinderGeometry(2.4,2.8,3,16),x-4,29,z,0,white);geo(new T.SphereGeometry(2.6,16,8,0,6.3,0,1.57),x-4,30.4,z,0,C('#6d7f86'));addBox(x-4,z,22,15,0,-1,18);
  for(let i=0;i<8;i++)col(x+16,z-10.5+i*3,.62,1.4,10.4,white);box(x+14.5,z,25,6,0,1.4,0,-1,PLAIN,white);box(x+14.5,z,25,6,10.4,11.8,0,-1,PLAIN,white);const ped=new T.Shape;ped.moveTo(-13,0);ped.lineTo(13,0);ped.lineTo(0,5);ped.closePath();geo(new T.ExtrudeGeometry(ped,{depth:6,bevelEnabled:false}).translate(0,0,-3),x+14.5,11.8,z,Math.PI/2,white);addBox(x+14.5,z,12.5,3,0,-1,12);spots.ateneu={x:x+24,z:z}}
 // Memorialul Renașterii: obelisc cu „cuib”
 {const x=nodes.rev.x+30,z=nodes.rev.z+34;RES.push([x,z,22,20]);geo(new T.ConeGeometry(1.5,26,3).translate(0,13,0),x,0,z,.4,white);geo(new T.IcosahedronGeometry(1.9,2).scale(1,.8,1),x,17,z,0,C('#4a4238'));geo(new T.CylinderGeometry(7,7.4,.5,30),x,.25,z,0,stone);addSolid({x,z,r:1.6,y:0,s:3})}
 // Palatul CEC (Calea Victoriei, colț cu Lipscani)
 {const o=onEdge(edges[8],1,75,31);RES.push([o.x,o.z,24,28]);const tx=-o.tx,tz=-o.tz,c=C('#d9c79c');box(o.x,o.z,40,34,0,18,tx,tz,1,c,{side:1});box(o.x,o.z,41.4,35.4,17.4,18.4,tx,tz,PLAIN,white);addBox(o.x,o.z,20,17,tx,tz,18);const g=C('#5d7d85');geo(new T.SphereGeometry(9,28,12,0,6.3,0,1.57).scale(1,1.05,1),o.x,20,o.z,0,g);geo(new T.CylinderGeometry(9.4,9.6,2.4,28),o.x,19.4,o.z,0,white);geo(new T.ConeGeometry(.5,5,8),o.x,31,o.z,0,g);
  for(const a of [-1,1])for(const b of [-1,1])geo(new T.SphereGeometry(3.4,16,8,0,6.3,0,1.57).scale(1,1.3,1),o.x+tx*a*16-tz*b*13,18.4,o.z+tz*a*16+tx*b*13,0,g)}
 // Hotelul turn de la Universitate
 {const x=nodes.univ.x-44,z=nodes.univ.z+46;RES.push([x,z,26,26]);box(x,z,46,34,0,9,-1,0,0,C('#a8a296'),{side:1});const c=C('#c9c4b8');box(x,z,34,17,9,84,-1,0,2,c,{side:1,seed:4});box(x,z,36,19,84,88,-1,0,PLAIN,dark);addBox(x,z,23,17,-1,0,84);spots.hotel={x:x+30,z:z+4}}
 // Teatrul Național, cu fațadă în arcade
 {const x=nodes.univ.x-108,z=nodes.univ.z+56;RES.push([x,z,34,30]);box(x,z,56,44,0,22,-1,0,PLAIN,C('#c7bda8'));for(let i=0;i<9;i++)box(x-24+i*6,z-22.6,2.2,2,0,18,-1,0,PLAIN,white);box(x,z-22.6,58,2.4,17,23,-1,0,PLAIN,white);addBox(x,z,28,23.6,-1,0,22)}
 // Palatul Victoria
 {const x=nodes.victoriei.x-72,z=nodes.victoriei.z+62;RES.push([x,z,50,26]);box(x,z,84,24,0,24,-1,0,4,C('#cfc3a6'),{side:1,f:-1});for(let i=0;i<14;i++)box(x-39+i*6,z-13,1.6,1.4,0,20,-1,0,PLAIN,white);box(x,z-13,84,2,20,24.6,-1,0,PLAIN,white);addBox(x,z,42,14,-1,0,24)}
 // Turnuri de sticlă la Victoriei
 {const x=nodes.victoriei.x+52,z=nodes.victoriei.z+62;RES.push([x,z,24,24]);box(x,z,30,30,0,92,.8,.6,3,C('#7f9aa8'),{side:1});box(x,z,20,20,92,104,.8,.6,3,C('#7f9aa8'),{side:1});addBox(x,z,15,15,.8,.6,92)}
 // Piața Unirii: fântâna mare
 {const x=nodes.unirii.x+78,z=nodes.unirii.z+74;RES.push([x,z,46,44],[nodes.unirii.x-72,nodes.unirii.z+72,40,40]);spots.fant={x,z};basin(x,z,17);basin(x,z,8,1.4);/* magazinul mare din Unirii */const X=nodes.unirii.x-72,Z=nodes.unirii.z+72;box(X,Z,62,50,0,26,-1,0,4,C('#c9bda4'),{side:1,f:-1});box(X,Z,64,52,25.4,27,-1,0,PLAIN,white);addBox(X,Z,31,25,-1,0,26);for(const [sx,k] of [[-18,3],[0,1],[18,7]])sign(X+sx,5,Z-25.2,-1,0,14,2.6,k);jets.push([x,z,17,9])}
 for(const e of edges)if(e.med==4)for(let s=e.a.r+22;s<e.L-e.b.r-14;s+=26){const o=onEdge(e,1,s,0);basin(o.x,o.z,2.7);jets.push([o.x,o.z,1.6,2.4])}
 // Biserică veche la Unirii-Splai
 {const o=onEdge(edges[30],-1,120,38),x=o.x,z=o.z;if(roadDist(x,z)>15){RES.push([x,z,18,14]);const c=C('#c7805a');box(x,z,20,9,0,8,1,0,PLAIN,c);box(x,z,21,10,8,10.5,1,0,PLAIN,green,{taper:3,roof:green});for(const [a,h,r] of [[-3,13,2.6],[6,12,1.9]]){geo(new T.CylinderGeometry(r,r,h-7,12).translate(0,(h-7)/2,0),x+a,8,z,0,c);geo(new T.SphereGeometry(r*1.15,14,8,0,6.3,0,1.57).scale(1,1.1,1),x+a,h+1,z,0,green);geo(new T.BoxGeometry(.12,1.8,.12),x+a,h+1+r*1.27+.8,z,0,[.8,.6,.2]);geo(new T.BoxGeometry(.9,.12,.12),x+a,h+1+r*1.27+1.1,z,0,[.8,.6,.2])}addBox(x,z,10,4.5,1,0,12)}}
}
export const jets=[];const pools=[];
function basin(x,z,r,h=.6){const g=new T.TorusGeometry(r,.32,6,40).rotateX(Math.PI/2).scale(1,1.3,1);geo(g,x,h*.6,z,0,stone);geo(new T.CylinderGeometry(r+.2,r+.3,h,40,1,true).translate(0,h/2,0),x,0,z,0,stone);pools.push([x,z,r,h*.75]);addSolid({x,z,r:r+.35,y:0,s:.3})}

// ---------- râu, lac, fântâni ----------
let wMat;function water(scene){const L=[],P=[],ix=[];const quad4=v=>{const b=P.length/3;for(const q of v)P.push(...q);ix.push(b,b+1,b+2,b,b+2,b+3)};
 // Dâmbovița, de-a lungul Splaiului
 const p=[];{const a=edges.find(e=>e.a===nodes.izv&&e.b===nodes.cv0),b=edges.find(e=>e.a===nodes.cv0&&e.b===nodes.unirii);const N=(e,s)=>{const r=onEdge(e,1,s,0),l=onEdge(e,1,s,20),m=onEdge(e,1,s,-20);return l.z<m.z?l:m};const c=N(b,14),d=N(a,a.L-8);p.push(N(a,30),{x:(c.x+d.x)/2,z:(c.z+d.z)/2-3},N(b,b.L-62))}
 for(let i=0;i<2;i++){const a=p[i],b=p[i+1],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),tx=dx/l,tz=dz/l,w=6.5;quad4([[a.x-tz*w,.25,a.z+tx*w],[b.x-tz*w,.25,b.z+tx*w],[b.x+tz*w,.25,b.z-tx*w],[a.x+tz*w,.25,a.z-tx*w]]);for(const s of [-1,1]){const x=(a.x+b.x)/2-tz*w*s,z=(a.z+b.z)/2+tx*w*s;box(x,z,l+(s<0?3:0),.5,0,.95,tx,tz,PLAIN,stone);box(x,z,l+(s<0?3:0),.7,.95,1.08,tx,tz,PLAIN,white);addBox(x,z,l/2+1,.25,tx,tz,1.1);RES.push()}const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;RIV.push([a,b])}
 for(const q of [p[0],p[2]]){const r=q===p[0]?p[1]:p[1],dx=q.x-r.x,dz=q.z-r.z,l=Math.hypot(dx,dz);box(q.x,q.z,13.6,.5,0,1.05,-dz/l,dx/l,PLAIN,stone);addBox(q.x,q.z,6.8,.25,-dz/l,dx/l,1.1)}
 const disc=(x,z,rx,rz,y,n=40)=>{for(let i=0;i<n;i+=2){const A=k=>[x+Math.cos(k/n*6.2832)*rx,y,z+Math.sin(k/n*6.2832)*rz];quad4([[x,y,z],A(i),A(i+1),A(i+2)])}};
  for(const {lake:[lx,lz,rx,rz]} of PARKS){disc(lx,lz,rx,rz,.22,60);const n=rx>45?48:30;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,x0=lx+Math.cos(a)*rx,z0=lz+Math.sin(a)*rz,x1=lx+Math.cos(b)*rx,z1=lz+Math.sin(b)*rz,l=Math.hypot(x1-x0,z1-z0);box((x0+x1)/2,(z0+z1)/2,l+.3,.45,0,.42,(x1-x0)/l,(z1-z0)/l,PLAIN,stone);addBox((x0+x1)/2,(z0+z1)/2,l/2+.1,.25,(x1-x0)/l,(z1-z0)/l,.5,{nc:1})}}
 for(const [x,z,r,h] of pools)disc(x,z,r,r,h,r>5?40:16);
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));g.setIndex(ix);
 const tm={value:0};wMat=new T.MeshStandardMaterial({color:0x10262a,roughness:.06,metalness:.1,side:2});wMat.onBeforeCompile=s=>{s.uniforms.det=U.det;s.uniforms.tm=tm;s.vertexShader='varying vec2 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position.xz;');s.fragmentShader='uniform sampler2D det;uniform float tm;varying vec2 wp;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','mat2 R=mat2(.8,.6,-.6,.8);vec4 a=texture2D(det,R*wp*.071+tm*.009),b=texture2D(det,R*R*wp.yx*.187-tm*.017),c=texture2D(det,wp*.0173+tm*.003);float fd=.05+.17/(1.+length(vViewPosition)*.02);normal=normalize((viewMatrix*vec4(normalize(vec3((a.r+b.a+c.r-1.5)*fd,1.,(a.a+b.r+c.a-1.5)*fd)),0.)).xyz);')};
 const m=new T.Mesh(g,wMat);m.receiveShadow=true;scene.add(m);return t=>tm.value=t}
const RIV=[];const inRiver=(x,z,m)=>RIV.some(([a,b])=>{const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),s=clamp(((x-a.x)*dx+(z-a.z)*dz)/l,0,l);return Math.hypot(x-a.x-dx/l*s,z-a.z-dz/l*s)<m});

// ---------- copaci, felinare, semafoare ----------
function leafTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');for(let i=0;i<330;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*112,g=70+rnd()*85;x.save();x.translate(128+Math.cos(a)*r,128+Math.sin(a)*r);x.rotate(rnd()*6.28);x.fillStyle=`rgb(${g*.80},${g*.98},${g*.46})`;x.beginPath();x.ellipse(0,0,11,5.6,0,0,7);x.fill();x.strokeStyle='#0002';x.beginPath();x.moveTo(-10,0);x.lineTo(10,0);x.stroke();x.restore()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function treeGeo(n,big=1){const p=[],nn=[],u=[],c=[],ix=[];const cards=[],K=[[0,.55,0],[.62,.1,.2],[-.55,.2,.35],[.1,-.1,-.62],[-.35,-.3,-.3],[.3,-.35,.45],[-.1,.95,-.1]];for(let i=0;i<n;i++){let x,y,z;do{x=rnd()*2-1;y=rnd()*2-1;z=rnd()*2-1}while(x*x+y*y+z*z>1);const q=K[i%7],e=q[1]>.9?.42:.58;x=x*e+q[0];y=y*e*.85+q[1]*1.1;z=z*e+q[2];const l=Math.min(1.1,Math.hypot(x,y,z))||1,k=1;cards.push([x*k*2.1,5.6+y*k*2.1,z*k*2.1,x/l,y/l,z/l,l])}
 for(const [x,y,z,nx,ny,nz,l] of cards){const s=(.92+rnd()*.42)*big,a=rnd()*6.28,b=(rnd()-.5)*1.6,k=p.length/3;const e1=new T.Vector3(Math.cos(a),0,Math.sin(a)),e2=new T.Vector3(-Math.sin(a)*Math.sin(b),Math.cos(b),Math.cos(a)*Math.sin(b)),sh=.5+.5*clamp(l*.7+ny*.35,0,1);for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x+(e1.x*i+e2.x*j)*s,y+(e2.y*j)*s,z+(e1.z*i+e2.z*j)*s);nn.push(nx,ny+.5,nz);u.push((i+1)/2,(j+1)/2);c.push(sh,sh,sh)}ix.push(k,k+1,k+2,k,k+2,k+3)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g}
// felinarele: starea (întreg sau rupt) rămâne și după ce bucata lor e descărcată
export const lamps=[];
function planProps(mob){const tree=(x,z,s,skip)=>{const v=rnd(),t={x,z,s,ry:rnd()*6.28,h:1+rnd()*.25,c:v<.05?[1.35,1.08,.55]:[.78+rnd()*.24,.88+rnd()*.16,.7+rnd()*.22]};if(skip)return;chunks.at(x,z).trees.push(t);addSolid({x,z,r:.26*s,y:0,s:1})};// telefonul sare peste unii copaci, dar șirul aleator rămâne același pentru toți
 const free=(x,z,r=1.4)=>!blocked(x,1,z)&&!blocked(x+r,1,z)&&!blocked(x-r,1,z)&&!blocked(x,1,z+r)&&!blocked(x,1,z-r)&&!inRiver(x,z,9)&&!inRes(x,z)&&!inMetro(x,z);
 for(const e of edges)for(const d of [1,-1]){let k=0;for(let s=e.a.r+5;s<e.L-e.b.r-3;s+=11.5,k++){const o=onEdge(e,d,s,e.hw+1.1);if(!free(o.x,o.z)||roadDist(o.x,o.z)<.7)continue;
  if(k%3==1){const c=chunks.at(o.x,o.z),l=addSolid({x:o.x,z:o.z,r:.12,y:0,s:.6,lamp:lamps.length});l.ry=yaw(o.tz,-o.tx);l.c=c;l.k=c.lamps.length;c.lamps.push(l);lamps.push(l)}else if(e.hw>6&&rnd()<.82)tree(o.x,o.z,.72+rnd()*.35)}}
 for(const e of edges)if(e.med==4)for(let s=e.a.r+9;s<e.L-e.b.r-5;s+=26)for(const l of [-2,2]){const o=onEdge(e,1,s,l);tree(o.x,o.z,.6+rnd()*.15)}
 for(const k of PARKS)for(let i=0,n=350*k.rx*k.rz/14000;i<n;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*.96,x=k.x+Math.cos(a)*r*k.rx,z=k.z+Math.sin(a)*r*k.rz;if(!inLake(x,z,4)&&roadDist(x,z)>3)tree(x,z,.9+rnd()*.6,mob&&i%2)}
 for(let i=0;i<520;i++){const s=rnd()*(kis.L-60)+40,o=onEdge(kis,1,s,(rnd()<.5?-1:1)*(kis.hw+5+rnd()*55));if(roadDist(o.x,o.z)>3&&greenAt(o.x,o.z)&&free(o.x,o.z))tree(o.x,o.z,.95+rnd()*.7,mob&&i%2)}
 // curți
 for(let i=0,n=GW*GH/4400;i<n;i++){const x=X0+rnd()*GW,z=Z0+rnd()*GH;if(roadDist(x,z)>10&&!inPark(x,z)&&free(x,z,3))tree(x,z,.7+rnd()*.5)}
 // bănci
 const bn=[];for(const e of edges)if(e.hw>8)for(const d of [1,-1])for(let s=e.a.r+14;s<e.L-e.b.r-8;s+=46){const o=onEdge(e,d,s,e.hw+3.4);if(free(o.x,o.z,.8))bn.push(o)}for(const {lake:[x,z,rx,rz]} of PARKS)for(let i=0;i<26;i++){const a=i/26*6.28;bn.push({x:x+Math.cos(a)*(rx+4),z:z+Math.sin(a)*(rz+4),tx:-Math.sin(a),tz:Math.cos(a)})}
 fine(()=>{for(const o of bn){box(o.x,o.z,1.7,.42,.42,.48,o.tx,o.tz,PLAIN,[.32,.19,.1]);for(const k of [-.65,.65])box(o.x+o.tx*k,o.z+o.tz*k,.07,.4,0,.42,o.tx,o.tz,PLAIN,[.05,.05,.05]);box(o.x-o.tz*.24,o.z+o.tx*.24,1.7,.05,.55,.9,o.tx,o.tz,PLAIN,[.32,.19,.1])}});
 // cabluri între stâlpi, cum sunt peste tot în oraș
 const wire=(ax,az,bx,bz,y,sag)=>{const L=Math.hypot(bx-ax,bz-az),n=6,p=[],nn=[],ix=[],mx=(ax+bx)/2,mz=(az+bz)/2;for(let i=0;i<=n;i++){const t=i/n,X=ax+(bx-ax)*t-mx,Z=az+(bz-az)*t-mz,Y=y-sag*4*t*(1-t);p.push(X,Y-.016,Z,X,Y+.016,Z);nn.push(0,1,0,0,1,0)}for(let i=0;i<n;i++){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3,k,k+1,k+2,k+1,k+3,k+2)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setIndex(ix);geo(g,mx,0,mz,0,[.015,.015,.015])};
 fine(()=>{for(const e of edges){if(e.st==9)continue;for(const d of [1,-1]){let q=null;for(let s=e.a.r+16.5;s<e.L-e.b.r-3;s+=34.5){const o=onEdge(e,d,s,e.hw+1.1);if(q)for(const [y,g] of [[6.35,.55],[6.1,.75],[5.85,.62]])wire(q.x,q.z,o.x,o.z,y,g);if(d>0&&(e.tram||e.st==2)){const r=onEdge(e,1,s,-e.hw-1.1);wire(o.x,o.z,r.x,r.z,6.5,.35)}q={x:o.x,z:o.z}}}
  if(e.tram)for(const l of [-1.6,1.6])for(let s=0;s<e.L-1;s+=34.5){const a=onEdge(e,1,s,l),ax=a.x,az=a.z,b=onEdge(e,1,Math.min(e.L,s+34.5),l);wire(ax,az,b.x,b.z,5.6,.12)}
  if(e.name=='Calea Victoriei'||e.name=='Str. Lipscani'||e.name=='Bd. Magheru'||e.name=='Bd. Bălcescu')for(const d of [1,-1])for(let s=e.a.r+3;s<e.L-e.b.r-3;s+=2.4){const o=onEdge(e,d,s,e.hw+.5);box(o.x,o.z,.30,.30,0,.52,o.tx,o.tz,PLAIN,[.50,.48,.44],{taper:.045,roof:[.55,.53,.49]})}}});
 // semafoare
 for(const n of nodeList)if(n.lit)for(const e of n.e){const dir=e.b===n?1:-1,o=onEdge(e,dir,e.L-n.r-4.5,e.hw+.7);chunks.at(o.x,o.z).lights.push({x:o.x,z:o.z,tx:o.tx,tz:o.tz,n,g:group(e)});addSolid({x:o.x,z:o.z,r:.1,y:0,s:.4})}}

const M=new T.Matrix4,Q=new T.Quaternion,Y=new T.Vector3(0,1,0),SC=new T.Vector3,VP=new T.Vector3,cc=new T.Color,at=(x,z,ry,sx=1,sy=1,y=0)=>M.compose(VP.set(x,y,z),Q.setFromAxisAngle(Y,ry),SC.set(sx,sy,sx));
const inst=(g,m,n,shadow)=>{const q=new T.InstancedMesh(g,m,n);q.castShadow=!!shadow;q.receiveShadow=!!shadow;return q};
// fabrica de obiecte mici: resursele sunt comune, fiecare bucată primește doar instanțe
function propKit(mob,tx){
 const lt=leafTex(),leaf=new T.MeshStandardMaterial({map:lt,alphaTest:.42,side:2,vertexColors:true,roughness:.8,envMapIntensity:.7});leaf.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
 const crown=treeGeo(mob?34:56),crownFar=treeGeo(9,1.75),crownMid=treeGeo(mob?16:24,1.4),trunk=new T.CylinderGeometry(.11,.19,4.8,9).translate(0,2.3,0),bark=new T.MeshStandardMaterial({color:0xcfc4b8,map:tx.bark,normalMap:tx.barkN,roughness:1});
 const pole=mergeGeometries([new T.CylinderGeometry(.055,.1,6.6,8).translate(0,3.3,0),new T.BoxGeometry(1.6,.07,.07).translate(.75,6.55,0)]),head=new T.BoxGeometry(.75,.1,.26).translate(1.45,6.48,0),iron=new T.MeshStandardMaterial({color:0x2c3234,roughness:.5,metalness:.6}),bulb=new T.MeshStandardMaterial({color:0xddd5c0,emissive:0xffb765,emissiveIntensity:0});
 // pete de lumină pe asfalt, noaptea
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#ffc27a');gr.addColorStop(.4,'#8a5a2a');gr.addColorStop(1,'#000');x.fillStyle=gr;x.fillRect(0,0,128,128);const pt=new T.CanvasTexture(c);pt.colorSpace=T.SRGBColorSpace;
 const pool=new T.MeshBasicMaterial({map:pt,blending:T.AdditiveBlending,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,fog:false}),poolG=new T.PlaneGeometry(19,19).rotateX(-Math.PI/2).translate(1.5,.02,0);
 const post=mergeGeometries([new T.CylinderGeometry(.06,.07,3.4,8).translate(0,1.7,0),new T.BoxGeometry(.3,.92,.24).translate(0,3.3,0)]),postM=new T.MeshStandardMaterial({color:0x1b1e20,roughness:.55}),dot=new T.CircleGeometry(.105,14).rotateY(Math.PI),dotM=new T.MeshBasicMaterial;
 const ON=[[6,.25,.1],[5,2.2,.1],[.2,4.5,1]],OFF=[[.09,.01,.01],[.08,.05,.01],[.01,.07,.03]],live=new Set;let now=0,phase=-1;
 const paint=c=>{c.lights.forEach((t,i)=>{const s=light(t.n,t.g,now);for(let k=0;k<3;k++)c.bulbs.setColorAt(i*3+k,cc.setRGB(...(s==k?ON:OFF)[k]))});c.bulbs.instanceColor.needsUpdate=true};
 return{
  trees(c,far){const L=c.trees;if(!L.length)return[];const a=inst(far?crownFar:crown,leaf,L.length,!far),b=far?null:inst(trunk,bark,L.length,1),d=far?null:inst(crownMid,leaf,L.length);L.forEach((t,i)=>{at(t.x,t.z,t.ry,t.s*1.05,t.s*t.h);a.setMatrixAt(i,M);b?.setMatrixAt(i,M);a.setColorAt(i,cc.setRGB(...t.c))});if(far){a.userData.lim=1000;return[a]}
   // coroana medie folosește aceleași poziții și culori ca cea deasă
   d.instanceMatrix=a.instanceMatrix;d.instanceColor=a.instanceColor;a.userData.fine=1;d.userData.fine=2;return[a,b,d]},
  lamps(c){const L=c.lamps;if(!L.length)return[];const o=[inst(pole,iron,L.length,1),inst(head,bulb,L.length),inst(poolG,pool,L.length)];L.forEach((l,i)=>{l.broken?M.makeScale(0,0,0):at(l.x,l.z,l.ry);for(const q of o)q.setMatrixAt(i,M)});o[0].userData.lim=230;c.lampSet=o;return o},
  breakLamp(i){const l=lamps[i];l.broken=true;for(const q of l.c.lampSet||[]){q.setMatrixAt(l.k,M.makeScale(0,0,0));q.instanceMatrix.needsUpdate=true}},
  lights(c){const L=c.lights;if(!L.length)return[];const p=inst(post,postM,L.length,1),b=c.bulbs=inst(dot,dotM,L.length*3);L.forEach((t,i)=>{const ry=Math.atan2(t.tx,t.tz);p.setMatrixAt(i,at(t.x,t.z,ry));for(let k=0;k<3;k++)b.setMatrixAt(i*3+k,at(t.x-t.tx*.13,t.z-t.tz*.13,ry,1,1,3.58-k*.28))});paint(c);live.add(c);p.userData.lim=b.userData.lim=230;return[p,b]},
  drop(c){c.lampSet=c.bulbs=null;live.delete(c)},
  tick(time){now=time;const p=Math.floor(time*2);if(p==phase)return;phase=p;for(const c of live)paint(c)},
  night(n){bulb.emissiveIntensity=n*7;pool.visible=n>.1;pool.opacity=n>.9?1:n*.5}}}
const group=e=>Math.abs(e.tx)>Math.abs(e.tz)?0:1;export {group};
// 0 roșu, 1 galben, 2 verde
export const light=(n,g,t)=>{const c=(t+n.x*.01)%26,k=g?(c+13)%26:c;return k<9.5?2:k<11.5?1:0};

// ---------- tot orașul ----------
export async function buildCity(scene,ren,tx,det,mob,tick,extra){U.det.value=det;groundMesh(scene);planMarks();landmarks();extra?.();const w=water(scene);await tick();fill();await tick();planProps(mob);await tick();
 const kit=propKit(mob,tx),facade=facadeMat(),road=markMat(),st=signTex(),signs=new T.MeshStandardMaterial({map:st,emissiveMap:st,emissive:0xffffff,emissiveIntensity:.05,roughness:.5});
 const S=new Stream(scene,chunks,mob?{near:240,far:900,budget:1.8}:{near:380,far:1500,budget:2.5});
 const solid=(g,m,cast=true)=>{const o=new T.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;return o};
 S.layer('near',function*(c){const o=[],A=c.cmd.filter(k=>!k.detail),B=c.cmd.filter(k=>k.detail);if(A.length)o.push(solid(yield* new Mesher(A).run(),facade));
  if(B.length){const m=solid(yield* new Mesher(B).run(),facade);m.userData.fine=1;o.push(m)}return o});
 S.layer('near',function*(c){const o=[];if(c.marks.length)o.push(solid(markGeo(c.marks),road,false));yield;if(c.signs.length)o.push(new T.Mesh(signGeo(c.signs),signs));return o});
 S.layer('near',function*(c){const o=kit.trees(c);yield;for(const m of o){m.computeBoundingSphere();yield}return o});
 S.layer('near',function*(c){const o=[...kit.lamps(c),...kit.lights(c)];yield;for(const m of o)m.computeBoundingSphere();return o},c=>kit.drop(c));
 S.layer('far',function*(c){const L=c.cmd.filter(o=>!o.detail),o=kit.trees(c,1);yield;for(const m of o)m.computeBoundingSphere();yield;if(L.length)o.push(solid(yield* new Mesher(L).run(),facade,false));return o});
 const hz=new Horizon(chunks);
 return{stream:S,horizon:hz,water:w,sun:v=>{U.sun.value=v},
  // ascunde bucățile de după clădiri; rămâne tot ce aruncă umbră în zona desenată cu umbre (centru lx, lz, rază lr)
  cull(cam,sx,sz,lx,lz,lr){const p=cam.position,e=cam.matrixWorld.elements,f=Math.hypot(e[8],e[10])||1,fx=-e[8]/f,fz=-e[10]/f,
    // jumătatea unghiului de vedere în plan, cu rezervă; dacă privești mult în sus sau în jos, se verifică tot
    lim=f<.8?-2:Math.cos(Math.min(3.1,Math.atan(Math.tan(cam.fov*Math.PI/360)*Math.max(1,cam.aspect)/f)+.12));
   hz.build(p.x,p.y,p.z);let h=0,s=0;
   for(const c of chunks.all){if(!c.near&&!c.far)continue;if(!c.vol)volumes(c);
    // ce e în spatele camerei nu se desenează oricum: nu merită verificat
    const dx=c.x0+100-p.x,dz=c.z0+100-p.z,d=Math.hypot(dx,dz);if(d>330){const m=Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/d)))-Math.asin(165/d);if(Math.cos(Math.max(0,m))<lim)continue}
    let v=hz.seesChunk(c);
    if(!v)for(const b of c.vol){const u=sx*b[4],w=sz*b[4];if(Math.max(b[1],b[1]+u)>lx-lr&&Math.min(b[0],b[0]+u)<lx+lr&&Math.max(b[3],b[3]+w)>lz-lr&&Math.min(b[2],b[2]+w)<lz+lr){v=true;break}}
    v?s++:h++;if(v!==(c.vis!==false)){c.vis=v;S.show(c)}}
   hz.stats.ascunse=h;hz.stats.vazute=s;return hz},lights:t=>kit.tick(t),night(n){U.night.value=n;kit.night(n);signs.emissiveIntensity=.06+n*1.5},breakLamp:i=>kit.breakLamp(i),
  async prime(x,z,tick){field.update(ren,x,z,1e3);await S.prime(x,z,tick)},
  update(x,z,vx,vz){field.update(ren,x,z,1);S.update(x,z,vx,vz)}}}
