// Metroul: două linii cu stație comună la Unirii. Cobori pe scări de pe trotuar, treci de porți, aștepți trenul și mergi cu el.
// Există în scenă o singură stație, cea apropiată. Pe drum, în tunel, stația se reconstruiește la următoarea oprire,
// iar trenul și călătorul se mută odată cu ea; în tunel nu se vede diferența, deci nu e nevoie de ecran de încărcare.
// Orarul e o funcție de ceas (vezi arr), nu o stare: la aceeași oră toți jucătorii văd aceleași trenuri.
// Coordonate locale: a = de la capul scării spre peron, c = spre dreapta, y = în sus. Peronul e la DEEP.
import * as T from 'three';
import {U,nodes,onEdge,addBox,metroZones} from './city.js';
export const DEEP=-5.6;const H0=14,H1=62,PW=3.3,TW=3.3,CE=-1.15,STEP=9.4,CAR=14.6,STOPA=(H0+H1)/2;
export const LINES=[{n:'Linia 1',c:0xd8a01e,s:[['pip','Pipera'],['avi','Aviatorilor'],['victoriei','Victoriei'],['romana','Romană'],['univ','Universitate'],['unirii','Unirii'],['tin','Tineretului'],['era','Viilor'],['brc','Berceni']]},
 {n:'Linia 2',c:0x2f6fb0,s:[['pac','Militari'],['luj','Lujerului'],['cot','Cotroceni'],['ero','Eroilor'],['izv','Izvor'],['unirii','Unirii'],['vit','Vitan'],['mun','Muncii'],['tit','Titan'],['rep','Republica']]}];
// locul intrării: pe trotuarul celei mai late străzi din intersecție, destul de lungă
export const STATIONS={};
export function planStations(){for(const L of LINES)for(const [k,name] of L.s){if(STATIONS[k]){STATIONS[k].lines.push(L);continue}const n=nodes[k],e=n.e.filter(e=>e.L-e.a.r-e.b.r>30&&e.hw>=7).sort((a,b)=>b.hw-a.hw)[0]||n.e[0],dir=e.a===n?1:-1,o=onEdge(e,dir,n.r+9,e.hw+3.15),s={k,name,lines:[L],x:o.x,z:o.z,tx:o.tx,tz:o.tz};STATIONS[k]=s;
  const at=(a,c)=>[s.x+s.tx*a-s.tz*c,s.z+s.tz*a+s.tx*c];for(const c of [-1.32,1.32])addBox(...at(STEP/2,c),STEP/2+.1,.09,s.tx,s.tz,1.05,{nc:1});addBox(...at(STEP+.1,0),.09,1.4,s.tx,s.tz,1.05,{nc:1});metroZones.push([...at(STEP/2,0),STEP/2+2.2])}}
const rnd=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
class Mesh3{// cutii colorate, în coordonate locale, lipite într-o singură geometrie
 constructor(){this.L={};this.F={}}
 // față liberă: patru colțuri [a,y,c] și direcția în care privește
 quad(P,n,col,m='mat'){(this.F[m]??=[]).push([P,n,col instanceof T.Color?col:new T.Color(col)]);this.L[m]??=[];return this}
 cyl(a,c,y,r,h,col,m='mat',N=12){for(let i=0;i<N;i++){const u=i/N*6.2832,v=(i+1)/N*6.2832,A=[a+Math.cos(u)*r,c+Math.sin(u)*r],B=[a+Math.cos(v)*r,c+Math.sin(v)*r];this.quad([[A[0],y,A[1]],[B[0],y,B[1]],[B[0],y+h,B[1]],[A[0],y+h,A[1]]],[Math.cos((u+v)/2),0,Math.sin((u+v)/2)],col,m)}return this}
 box(a,c,y,w,d,h,col,m='mat'){(this.L[m]??=[]).push([a,c,y,w,d,h,col instanceof T.Color?col:new T.Color(col)]);return this}
 build(mats,parent,cast){for(const m in this.L){const A=this.L[m],Q=this.F[m]||[],n=A.length*24+Q.length*4,p=new Float32Array(n*3),no=new Float32Array(n*3),co=new Float32Array(n*3),uv=new Float32Array(n*2),ix=new Uint32Array(A.length*36+Q.length*6);let v=0,k=0;
  for(const [a,c,y,w,d,h,col] of A)for(const [i,j,l] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const u=i?[0,0,1]:[1,0,0],q=j?[0,0,1]:[0,1,0],s=v;for(const [e,f] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const X=a+(i+u[0]*e+q[0]*f)*w/2,Y=y+h/2+(j+u[1]*e+q[1]*f)*h/2,Z=c+(l+u[2]*e+q[2]*f)*d/2;p.set([X,Y,Z],v*3);no.set([i,j,l],v*3);co.set([col.r,col.g,col.b],v*3);uv.set(j?[X/1.2,Z/1.2]:[(i?Z:X)/1.2,Y/1.2],v*2);v++}
   const ok=(u[1]*q[2]-u[2]*q[1])*i+(u[2]*q[0]-u[0]*q[2])*j+(u[0]*q[1]-u[1]*q[0])*l>0;for(const t of ok?[0,1,2,0,2,3]:[0,2,1,0,3,2])ix[k++]=s+t}
  for(const [P,N,col] of Q){const s=v,e=[0,1,2].map(i=>P[1][i]-P[0][i]),f=[0,1,2].map(i=>P[2][i]-P[0][i]),ok=(e[1]*f[2]-e[2]*f[1])*N[0]+(e[2]*f[0]-e[0]*f[2])*N[1]+(e[0]*f[1]-e[1]*f[0])*N[2]>0;for(const q of P){p.set(q,v*3);no.set(N,v*3);co.set([col.r,col.g,col.b],v*3);uv.set(Math.abs(N[1])>.5?[q[0]/1.2,q[2]/1.2]:[(Math.abs(N[0])>.7?q[2]:q[0])/1.2,q[1]/1.2],v*2);v++}for(const t of ok?[0,1,2,0,2,3]:[0,2,1,0,3,2])ix[k++]=s+t}
  const g=new T.BufferGeometry;for(const [n,b,z] of [['position',p,3],['normal',no,3],['color',co,3],['uv',uv,2]])g.setAttribute(n,new T.BufferAttribute(b,z));g.setIndex(new T.BufferAttribute(ix,1));const o=new T.Mesh(g,mats[m]);o.receiveShadow=m=='mat'||m=='tile';o.castShadow=!!cast&&m=='mat';parent.add(o)}}}
const signTex=(t,col,sub)=>{const c=document.createElement('canvas');c.width=1024;c.height=160;const x=c.getContext('2d');x.fillStyle='#f4f2ea';x.fillRect(0,0,1024,160);x.fillStyle=col;x.fillRect(0,132,1024,28);x.fillStyle='#16181a';x.textAlign='center';x.textBaseline='middle';x.font='700 88px "Barlow Condensed",sans-serif';x.fillText(t,512,sub?54:68);if(sub){x.font='500 38px "Barlow Condensed",sans-serif';x.fillText(sub,512,110)}const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;q.anisotropy=8;return q};
const hex=c=>'#'+c.toString(16).padStart(6,'0'),clamp=(x,a,b)=>x<a?a:x>b?b:x;
// ---------- orarul ----------
// Fiecare sens are un tren pe minut. Trenul intră 6 s, stă 11 s, pleacă 6 s, apoi 7 s de tunel: exact 30 s între două stații.
// Partea peronului e sensul: +1 spre capătul listei, -1 înapoi. La Unirii cele două linii alternează pe aceeași parte.
const PER=60,IN=6,STA=17,OUT=23,TUN=53,mod=(x,m)=>((x%m)+m)%m;
const idx=(L,k)=>L.s.findIndex(q=>q[0]==k),HUB=LINES.map(L=>idx(L,'unirii'));
export const arr=(li,d,i)=>30*d*(i-HUB[li])+((li?1:0)^(d<0?1:0)?30:0);
export const stage=ph=>ph<IN?'vine':ph<STA?'sta':ph<OUT?'pleaca':ph<TUN?'gol':'tunel';
// ---------- arhitectura ----------
// fel de stație, perete, pardoseală, accent, mozaicul de pe perete
const LOOK={pip:['lumini',0xc9cfd2,0x8f9498,0x2fb0a2,'linii'],avi:['bolta',0xcfd6da,0x9aa0a3,0x3b78b5,'aripi'],victoriei:['coloane',0xb9b09c,0x9a8f7f,0xb8892f,'raze'],romana:['arce',0xb79a84,0x8c7768,0xa3452f,'cercuri'],univ:['arce',0xc4b892,0x8a8372,0x7a2f35,'carti'],unirii:['perechi',0xb5aea2,0x7f7b75,0xc8932a,'raze'],tin:['lumini',0xd9d4c0,0x88908a,0xe07b2a,'cercuri'],era:['bolta',0xc2b48e,0x83786a,0x6f4a86,'struguri'],brc:['beton',0x9c9a94,0x77756f,0xc9a227,'linii'],
 pac:['beton',0xa4a7ad,0x6f7377,0xb8432f,'linii'],luj:['coloane',0x9fb0a4,0x84897f,0x3f8a57,'frunze'],cot:['bolta',0xb8c4b0,0x8c8f80,0x4c7d3c,'frunze'],ero:['arce',0xb0a596,0x7c746b,0x9c3b32,'raze'],izv:['lumini',0xbdd0d6,0x89979c,0x2b8bb0,'valuri'],vit:['beton',0xb8a68e,0x7b7268,0xd0702c,'cercuri'],mun:['coloane',0xb09a8c,0x8a7a70,0xc24a3a,'linii'],tit:['perechi',0x9fb4bd,0x838c90,0x2f7f9e,'valuri'],rep:['beton',0xa9a69a,0x74736c,0x5f8f3f,'frunze']};
export const styleOf=k=>LOOK[k][0];
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// mozaicuri inventate: plăcuțe de 16 pixeli, colorate după un desen
const MOZ={linii:(x,y)=>Math.abs(Math.sin((x+y*.6)*3.1))>.72?1:Math.abs(Math.sin((x-y)*2.3))>.9?2:0,valuri:(x,y)=>{const q=y*5+Math.sin(x*4)*.55;return mod(Math.floor(q),3)},raze:(x,y)=>{const a=Math.atan2(1.15-y,mod(x,1.5)-.75);return mod(Math.floor(a*7),2)?1:Math.hypot(1.15-y,mod(x,1.5)-.75)<.34?2:0},
 cercuri:(x,y)=>{const r=Math.hypot(mod(x,.8)-.4,mod(y,.8)-.4);return r<.13?2:r>.25&&r<.36?1:0},frunze:(x,y)=>{const u=mod(x+Math.floor(y/.5)*.3,.6)-.3,v=mod(y,.5)-.25;return Math.abs(u)<.02?2:Math.abs(u)<.2*Math.cos(v*6)?1:0},aripi:(x,y)=>{const u=Math.abs(mod(x,1.3)-.65),q=y-.35-u*.55;return q>0&&q<.5-u*.6?mod(Math.floor(q*14),2)+1:0},
 carti:(x,y)=>{const s=Math.floor(x/.11),h=.62+.3*Math.abs(Math.sin(s*12.9));return mod(y,.5)>h*.5||mod(y,.5)<.03?0:1+mod(s*7,3)%2},struguri:(x,y)=>{const u=mod(x,.7)-.35,v=y-.2;if(v<0)return Math.abs(u+.05)<.03?2:0;return v<.62&&Math.abs(u)<(.62-v)*.42?1+(mod(Math.floor(x/.05)+Math.floor(y/.05),2)?0:1):0}};
const mural=(fel,wall,acc)=>tex(1024,256,(g,w,h)=>{const C=[new T.Color(wall).multiplyScalar(1.12),new T.Color(acc),new T.Color(acc).lerp(new T.Color(0xf6ead0),.62)],q=new T.Color;g.fillStyle='#3a3732';g.fillRect(0,0,w,h);let s=fel.length*77;for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){s=(s*1664525+1013904223)>>>0;q.copy(C[MOZ[fel](x/256+.01,y/256+.01)]||C[0]).multiplyScalar(.86+(s>>>24)/255*.26);g.fillStyle='#'+q.getHexString();g.fillRect(x+1,y+1,14,14)}});
// harta rețelei, pe perete, înainte de porți
const netMap=here=>tex(1024,512,(x,w,h)=>{x.fillStyle='#f4f2ea';x.fillRect(0,0,w,h);x.fillStyle='#16181a';x.font='700 44px "Barlow Condensed",sans-serif';x.fillText('Rețeaua de metrou',36,58);LINES.forEach((L,l)=>{const n=L.s.length,X=i=>70+i*(884/(n-1)),y=l?390:210;x.strokeStyle=hex(L.c);x.lineWidth=14;x.lineCap='round';x.beginPath();x.moveTo(X(0),y);x.lineTo(X(n-1),y);x.stroke();x.font='600 25px "Barlow Condensed",sans-serif';L.s.forEach(([k,t],i)=>{x.fillStyle=k==here?'#c2261c':'#fff';x.strokeStyle='#16181a';x.lineWidth=5;x.beginPath();x.arc(X(i),y,k==here?15:11,0,7);x.fill();x.stroke();x.save();x.translate(X(i)+4,y-26);x.rotate(-.5);x.fillStyle='#16181a';x.fillText(t,0,0);x.restore()});x.fillStyle=hex(L.c);x.font='700 28px "Barlow Condensed",sans-serif';x.fillText(L.n,40,y+48)});x.fillStyle='#16181a';x.font='500 24px "Barlow Condensed",sans-serif';x.fillText('Schimbi linia la Unirii. Biletul e bun până ieși la suprafață. Punctul roșu: ești aici.',36,486)});
const PILA=[];for(let a=H0+5;a<H1-2;a+=6.4)PILA.push(a);
const GATE=12.3,DOORS=[];for(const k of [-1,0,1])for(const d of [-4.6,0,4.6])DOORS.push(k*(CAR+.5)+d);
const FREE=DOORS.filter(d=>PILA.every(a=>Math.abs(a-STOPA-d)>.95));// uși care nu dau într-un stâlp
export class Metro{
 constructor(scene,actor,{say,S,shout}){Object.assign(this,{scene,say,S,shout:shout||say,cur:null,on:false,ride:null,t:0,clk:Date.now()/1000%3600,tk:false,blat:false,vina:0,state:'gol',side:1,cool:0});this.g=new T.Group;scene.add(this.g);this.lamp=new T.PointLight(0xfff2dc,0,24,1.1);scene.add(this.lamp);
  const t=tex(128,128,x=>{x.fillStyle='#9a9a9a';x.fillRect(0,0,128,128);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=222+(i*5+j*11)%7*5;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i*32+1,j*32+1,30,30)}});t.wrapS=t.wrapT=T.RepeatWrapping;
  this.m={mat:new T.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.35}),tile:new T.MeshStandardMaterial({vertexColors:true,map:t,roughness:.3,envMapIntensity:.4}),glow:new T.MeshBasicMaterial({vertexColors:true}),glass:new T.MeshStandardMaterial({color:0x10171a,transparent:true,opacity:.34,roughness:.25,depthWrite:false,side:2,envMapIntensity:.06})};
  this.people=[];for(let i=0;i<10;i++){const p=actor(1+i%4);p.root.visible=false;p.seed=i*7.3;p.st='nu';p.wait=i;p.a=p.c=0;this.people.push(p)}
  this.vend=actor(2);this.vend.root.visible=false;this.ctl=actor(4);this.ctl.root.visible=false;this.ctl.tint('#ffb52e');this.ctl.st='nu';
  this.tr={};for(const d of [1,-1]){const q=this.tr[d]=this.makeTrain();q.d=d;q.st='gol';q.A=-999;q.g.visible=false;scene.add(q.g)}
  // tabelele cu următorul tren, câte unul pe sens
  this.tab={};for(const d of [1,-1]){const c=document.createElement('canvas');c.width=512;c.height=128;const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;q.anisotropy=8;this.tab[d]={c,x:c.getContext('2d'),q,m:new T.MeshBasicMaterial({map:q})}}}
 // tren cu trei vagoane legate între ele; podeaua e la nivelul peronului, ușile alunecă
 // toate ușile împart două geometrii: foaia din stânga și cea din dreapta
 leaf(s){const L=this.leaves??={};if(!L[s]){const fl=DEEP,m=new Mesh3;m.box(0,0,fl+.02,.74,.05,.95,0xe6b52a).box(0,0,fl+.95,.74,.03,.9,0xffffff,'glass').box(0,0,fl+1.83,.74,.05,.2,0xe6b52a).box(.33*s,0,fl+.9,.08,.05,1,0xe6b52a);m.build(this.m,L[s]=new T.Group)}return L[s].clone()}
 makeTrain(){const g=new T.Group,b=new Mesh3,w=1.32,fl=DEEP,doors=[],wall=0xd9d4c6;
  for(let k=-1;k<2;k++){const o=k*(CAR+.5),L=CAR/2;b.box(o,0,fl-.12,CAR,w*2,.12,0x6d7174,'tile').box(o,0,fl+2.32,CAR,w*2,.12,0xe2e0d8).box(o,0,fl-.75,CAR-.6,w*1.8,.6,0x1b1d1f).box(o,0,fl+2.24,CAR-1,.22,.05,0xfff4e0,'glow');
   for(const q of [-1,1]){const D=[-4.6,0,4.6];let a=-L;for(const d of [...D,99]){const e=d==99?L:d-.75,m=(a+e)/2,l=e-a;b.box(o+m,q*w,fl,l,.07,.92,wall).box(o+m,q*(w+.012),fl+.30,l,.07,.16,0xc23a1e).box(o+m,q*w,fl+.92,l,.03,.95,0xffffff,'glass').box(o+m,q*w,fl+1.87,l,.07,.5,wall);for(const z of [a+.05,e-.05])b.box(o+z,q*w,fl+.9,.1,.08,1,wall);if(l>2)b.box(o+m,q*(w-.28),fl+.40,l-.4,.46,.08,0x2d5f8a).box(o+m,q*(w-.08),fl+.48,l-.4,.08,.55,0x2d5f8a).box(o+m,q*(w-.28),fl,l-.6,.36,.38,0x55595c);a=d+.75}
     for(const d of D){b.box(o+d,q*w,fl+2.02,1.5,.07,.35,wall);for(const s of [-1,1]){const h=this.leaf(s);h.position.set(o+d+s*.37,0,q*(w+.03));h.userData={x:o+d+s*.37,s,q};g.add(h);doors.push(h)}}}
   for(const p of [-2.3,2.3])b.box(o+p,.62,fl,.045,.045,2.3,0xe6b52a).box(o+p,-.62,fl,.045,.045,2.3,0xe6b52a);b.box(o,-.5,fl+1.95,CAR-1.5,.035,.035,0xe6b52a).box(o,.5,fl+1.95,CAR-1.5,.035,.035,0xe6b52a);
   for(const e of [-1,1])if(k==e){b.box(o+e*L,0,fl,.08,w*2,.95,wall).box(o+e*L,0,fl+1.95,.08,w*2,.45,0xc23a1e).box(o+e*L,0,fl+.95,.05,w*2,1,0xffffff,'glass');for(const q of [-.85,.85])b.box(o+e*(L+.04),q,fl+.35,.05,.34,.14,0xfff2d0,'glow')}
    else{for(const q of [-1,1])b.box(o+e*L,q*(w+.55)/2,fl,.08,w-.55,2.35,wall);b.box(o+e*L,0,fl+2.05,.08,1.1,.3,wall);if(e>0){const z=o+L+.25;b.box(z,0,fl-.06,.5,1.2,.06,0x3a3d40).box(z,0,fl+2.06,.5,1.2,.06,0x2a2c2e);for(const q of [-.58,.58])b.box(z,q,fl,.5,.06,2.1,0x33363a)}}}
  b.build(this.m,g,1);
  // becuri care trec prin geam cât trenul e în tunel
  const m=new Mesh3;for(let i=0;i<9;i++)m.box(i*7,0,DEEP+1.75,1.6,.05,.14,0xffd9a0,'glow');const st=new T.Group;for(const z of [-1.55,1.55]){const q=new T.Group;m.build(this.m,q);q.position.z=z;st.add(q)}st.visible=false;g.add(st);
  return{g,doors,becuri:st}}
 // ---------- stația ----------
 open(k){this.close();const s=STATIONS[k],R=rnd(s.name.length*971+s.name.charCodeAt(0)),b=new Mesh3,G=this.g,L=s.lines[0],[fel,wc,fc,ac,moz]=LOOK[k],line=new T.Color(L.c),acc=new T.Color(ac),wall=new T.Color(wc),pod=new T.Color(fc),dark=0x2a2c2e,fl=DEEP;G.position.set(s.x,0,s.z);G.rotation.y=Math.atan2(-s.tz,s.tx);
  // scara și gura de la suprafață
  const n=33;for(let i=0;i<n;i++){const y=DEEP*(i+1)/n,l=STEP/n;b.box((i+.5)*l,0,y-.4,l+.01,2.46,.4,i%2?0x8d8a84:0x858279).box(i*l+.03,0,y+DEEP*-1/n-.012,.05,2.46,.014,0xd8b52a)}
  for(const c of [-1.27,1.27]){b.box(7,c,DEEP,14.2,.1,-DEEP+.02,wall,'tile').box(STEP/2-.05,c*1.03,0,STEP+.3,.14,1.0,0xcfc8b8).box(STEP/2-.05,c*1.03,1.0,STEP+.4,.2,.06,0x9d978a);for(let i=0;i<9;i++)b.box(.6+i,c*.93,-(.6+i)/STEP*-DEEP+.86-.06,1.05,.04,.05,0xb8bcc0)}
  b.box(STEP+.1,0,0,.14,2.7,1.0,0xcfc8b8).box(STEP+.1,0,1,.2,2.8,.06,0x9d978a).box(11.7,0,CE-.2,4.7,2.6,.2,0xd6d2c6).box(STEP-.1,0,CE-.25,.2,2.5,1.2,0xcfc8b8);
  for(const c of [-1.36,1.36])b.box(-.1,c,0,.1,.1,3.1,0x30363a);b.box(-.1,0,2.35,.12,2.9,.75,line);
  // porțile și automatul de bilete
  for(const c of [-1.13,0,1.13])b.box(GATE,c,fl,.75,.16,.98,0xb9bdc0).box(GATE,c,fl+.98,.8,.2,.05,dark).box(GATE-.32,c,fl+1.03,.1,.1,.05,0x58e07a,'glow');for(const c of [-.55,.55])for(const [u,h] of [[0,.86],[.12,.58],[-.12,.58]])b.box(GATE+u,c,fl+h,.05,.92,.05,0xd8dcde);
  b.box(10.6,1.13,fl,.9,.22,1.85,line).box(10.6,1.015,fl+1.05,.6,.02,.5,0x9fe3ff,'glow').box(10.6,1.015,fl+.55,.36,.02,.12,dark);
  // galerie, peron, linii
  b.box(11.8,0,fl-.2,5,2.5,.2,pod,'tile');const hl=H1-H0,hm=(H0+H1)/2,W=PW+TW;b.box(hm,0,fl-1.1,hl,PW*2,1.1,pod,'tile').box(hm,0,fl+.002,hl-3,.5,.008,pod.clone().multiplyScalar(.72));for(const q of [-1,1]){b.box(hm,q*(PW-.42),fl,hl,.28,.012,0xe0b81e).box(hm,q*(PW-.06),fl-.01,hl,.12,.03,0xe8e4da).box(hm,q*(W+.05),fl-1.3,hl,.1,CE-fl+1.3,wall,'tile').box(hm,q*(W-.02),fl+.62,hl,.06,.3,line).box(hm,q*(PW+TW/2),fl-1.35,hl+236,TW,.1,0x37322c);for(const r of [-.72,.72])b.box(hm,q*(PW+TW/2)+r,fl-1.25,hl+236,.07,.14,0x8d8780);for(let i=0;i<60;i++)b.box(H0-20+i*1.5,q*(PW+TW/2),fl-1.27,.25,2.2,.06,0x4a4238)}
  b.box(hm,0,CE,hl+.4,W*2+.3,.25,fel=='beton'?0x8f8d87:0xcfcabd);for(const e of [H0-.05,H1+.05]){for(const q of [-1,1])b.box(e,q*(PW+TW/2+0),fl+2.75,.12,TW+.1,CE-fl-2.75,wall,'tile');if(e>H0)b.box(e,0,fl,.12,PW*2,CE-fl,wall,'tile');else for(const q of [-1,1])b.box(e,q*(1.25+(PW-1.25)/2),fl,.12,PW-1.25,CE-fl,wall,'tile')}b.box(H0-.05,0,fl+2.5,.12,2.5,CE-fl-2.5,wall,'tile');
  // tunele cu becuri rare
  for(const q of [-1,1])for(const [a0,a1] of [[H0-118,H0-.1],[H1+.1,H1+118]]){const m=(a0+a1)/2,l=a1-a0,c=q*(PW+TW/2);b.box(a0<0?a0:a1,c,fl-1.3,.1,TW,4.2,0x0c0b0a);b.box(m,c-TW/2,fl-1.3,l,.1,4.1,0x35332f).box(m,c+TW/2,fl-1.3,l,.1,4.1,0x35332f).box(m,c,fl+2.75,l,TW,.1,0x2c2a27);for(let a=a0+4;a<a1;a+=7)b.box(a,c+TW/2-.09,fl+1.8,.5,.06,.12,0xffd9a0,'glow')}
  this.ob=[];this.build(fel,b,{wall,pod,acc,hl,hm,W});
  for(const c of [-1.13,0,1.13])this.ob.push([GATE,c,.38,.08]);
  // bănci, coșuri, chioșcul cu covrigi
  PILA.forEach((a,i)=>{if(i%2&&i<PILA.length-1){b.box(a+3.2,0,fl+.42,2.1,.5,.06,0x7a4e2c).box(a+3.2,0,fl+.48,2.1,.06,.42,0x7a4e2c);for(const u of [-.8,.8])b.box(a+3.2+u,0,fl,.08,.44,.42,dark);b.cyl(a+4.75,0,fl,.2,.72,0x4c5256);this.ob.push([a+3.2,0,1.05,.25],[a+4.75,0,.2,.2])}});
  const ka=H1-1.1;b.box(ka-.4,0,fl,.5,2.2,1.05,acc).box(ka-.45,0,fl+1.05,.8,2.4,.06,0xe8e2d2).box(ka+.88,0,fl,.3,2.2,2.36,0xe8e2d2).box(ka+.6,0,fl+1.5,.3,2,.04,0x7a4e2c).box(ka,0,fl+2.36,2,2.5,.12,acc).box(ka-.55,0,fl+2.28,.1,2,.05,0xfff0cc,'glow');for(const c of [-1.1,1.1])b.box(ka+.2,c,fl,1.6,.06,1.05,acc).box(ka-.6,c,fl+1.05,.07,.07,1.31,0xe8e2d2);for(let i=0;i<9;i++)b.cyl(ka+.6,-.85+i*.21,fl+1.54,.08,.12,[0xb87333,0x9c5a24,0xd8a95a][i%3],'mat',8);for(let i=0;i<5;i++)b.cyl(ka-.45,-.8+i*.4,fl+1.11,.13,.09+.05*(i%2),0xb87333,'mat',8);this.ob.push([ka,0,.85,1.15]);this.kiosk=[ka-1.3,0];
  b.box(11.7,0,CE-.27,2.4,.2,.06,0xfff3da,'glow');b.build(this.m,G);
  // panouri: numele stației, mozaicul, harta, tabelele cu trenuri; fiecare fel e un singur obiect
  this.tex=[signTex(s.name,hex(L.c),s.lines.map(l=>l.n).join(' și ')),signTex('METROU',hex(L.c),s.name),mural(moz,wc,ac),netMap(k),signTex('COVRIGI CALZI',hex(ac))];this.mats=[];
  const pl=(t,w,h,at)=>{const g=new T.BufferGeometry,P=[],U=[],I=[];at.forEach(([a,c,y,r],i)=>{const x=Math.cos(r),z=-Math.sin(r);for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){P.push(a+x*(u-.5)*w,y+(v-.5)*h,c+z*(u-.5)*w);U.push(u,v)}I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);let m=t;if(!t.isMaterial){m=new T.MeshBasicMaterial({map:t});if(t===this.tex[2])m.color.setScalar(.8);this.mats.push(m)}G.add(new T.Mesh(g,m))};
  const nm=[],mz=[],tb={1:[],'-1':[]};for(let a=H0+8;a<H1-4;a+=12)for(const q of [-1,1]){const r=q>0?Math.PI:0;nm.push([a,q*(W-.06),fl+1.75,r]);if(a+6<H1-3)mz.push([a+6,q*(W-.06),fl+1.95,r])}
  for(const a of [H0+7.6,H0+33.2])for(const q of [1,-1]){tb[q].push([a-.05,q*2.05,fl+2.72,-Math.PI/2],[a+.05,q*2.05,fl+2.72,Math.PI/2])}
  pl(this.tex[0],4.4,.69,nm);pl(this.tex[2],6,1.5,mz);pl(this.tex[1],2.7,.42,[[-.17,0,2.72,-Math.PI/2],[-.03,0,2.72,Math.PI/2]]);pl(this.tex[3],2.2,1.1,[[11,-1.2,fl+1.6,0]]);pl(this.tex[4],2.4,.375,[[ka-1.01,0,fl+2.62,-Math.PI/2]]);for(const q of [1,-1])pl(this.tab[q].m,1.75,.44,tb[q]);this.tabS=-1;
  // umbrar: soarele nu ajunge pe peron
  const roof=new T.Mesh(new T.BoxGeometry(H1-STEP+60,.2,W*2+6),new T.MeshBasicMaterial({color:0x111111}));roof.position.set((H1+STEP)/2+30,-.35,0);roof.castShadow=true;this.mats.push(roof.material);G.add(roof);
  U.metA.value.set(s.x,s.z,s.tx,s.tz);U.metB.value.set(STEP+.02,1.2,1);this.cur=s;this.fel=fel;
  // cine nu e în tren e împărțit din nou prin stație
  this.people.forEach((p,i)=>{if(p.st=='tren'&&this.ride)return;p.st='nu';p.fall=0;p.down=0;p.sit=0;if(i<6)this.stay(p,R);else p.wait=1+R()*14});return s}
 // felurile de stație; stâlpii ajung și în this.ob, pentru mers
 build(fel,b,{wall,pod,acc,hl,hm,W}){const fl=DEEP,top=CE-fl,lamp=(step,w,l,c)=>{for(let a=H0+2;a<H1-1;a+=step)for(const q of [-1,1])b.box(a,q*c,CE-.09,l,w,.08,0xfff3da,'glow')};this.lane=1.35;
  if(fel=='coloane'){lamp(3.2,.22,1.9,2.1);for(const a of PILA){b.box(a,0,fl,.7,.7,top,acc.clone().lerp(new T.Color(0xd8d2c4),.62),'tile').box(a,0,fl,.86,.86,.16,0x2a2c2e).box(a,0,CE-.5,.95,.95,.12,acc).box(a,0,CE-.38,1.3,1.3,.38,0xd8d2c4);this.ob.push([a,0,.35,.35])}for(let a=H0+2;a<H1;a+=6.4)b.box(a,0,CE-.22,.35,W*2,.22,0xbdb8aa)}
  else if(fel=='perechi'){this.lane=.62;for(const a of PILA)for(const c of [-1.62,1.62]){b.cyl(a,c,fl+.18,.27,top-.6,acc.clone().lerp(new T.Color(0xe8e0d0),.7),'mat',16).box(a,c,fl,.7,.7,.18,0x2a2c2e).box(a,c,CE-.42,.66,.66,.1,acc).box(a,c,CE-.32,.86,.86,.32,0xd8d2c4);this.ob.push([a,c,.3,.3])}for(const c of [-1.62,1.62])b.box(hm,c,CE-.2,hl,.5,.2,0xbfb8a8);for(let a=H0+2;a<H1-1;a+=3.2)b.box(a,0,CE-.1,1.3,1.3,.06,0xfff3da,'glow').box(a,0,CE-.05,1.7,1.7,.05,acc);lamp(3.2,.16,2.2,2.6)}
  else if(fel=='arce'){this.lane=.62;const st=wall.clone().lerp(new T.Color(0xf0e6d2),.35),hw=.5,hc=.26;for(const c of [-1.62,1.62]){for(const a of PILA){b.box(a,c,fl,hw*2,hc*2,top,st,'tile').box(a,c,fl,hw*2+.1,hc*2+.1,.3,acc).box(a,c,fl+2.05,hw*2+.1,hc*2+.1,.1,acc);this.ob.push([a,c,hw,hc])}
    // arcul dintre doi stâlpi: fețele laterale până în tavan și intradosul
    const E=[H0,...PILA,H1];for(let i=0;i<E.length-1;i++){const a0=E[i]+(i?hw:0),a1=E[i+1]-(i<E.length-2?hw:0),m=(a0+a1)/2,r=(a1-a0)/2,N=12,P=[];for(let j=0;j<=N;j++){const u=Math.PI*(1-j/N);P.push([m+Math.cos(u)*r,fl+2.15+Math.sin(u)*Math.min(1.75,r)])}
     for(let j=0;j<N;j++){const [x,y]=P[j],[X,Y]=P[j+1];for(const q of [-1,1])b.quad([[x,y,c+q*hc],[X,Y,c+q*hc],[X,CE,c+q*hc],[x,CE,c+q*hc]],[0,0,q],st,'tile');const nx=(x+X)/2-m,l=Math.hypot(nx,1);b.quad([[x,y,c-hc],[X,Y,c-hc],[X,Y,c+hc],[x,y,c+hc]],[-nx/r*.8,-1/l,0],acc.clone().lerp(st,.4))}}}
   for(let a=H0+1.8;a<H1-1;a+=6.4){b.cyl(a,0,CE-.75,.34,.3,0xfff0d0,'glow',14).cyl(a,0,CE-.45,.025,.45,0x2a2c2e,'mat',6)}lamp(3.2,.16,2.2,2.75)}
  else if(fel=='bolta'){// boltă pe toată lățimea, fără stâlpi, cu nervuri și lumină ascunsă la nașterea ei
   const N=14,Y=c=>fl+2.95+(top-3)*Math.sqrt(Math.max(0,1-(c/W)**2)),col=new T.Color(0xe6e2d6);for(let j=0;j<N;j++){const u=-Math.cos(Math.PI*j/N)*W,v=-Math.cos(Math.PI*(j+1)/N)*W,m=(u+v)/2,n=[0,-1,-m/W*.9],l=Math.hypot(...n);b.quad([[H0,Y(u),u],[H1,Y(u),u],[H1,Y(v),v],[H0,Y(v),v]],n.map(x=>x/l),j%2?col:col.clone().lerp(acc,.12));for(let a=H0+3;a<H1-1;a+=4.6){b.quad([[a-.2,Y(u)-.14,u],[a+.2,Y(u)-.14,u],[a+.2,Y(v)-.14,v],[a-.2,Y(v)-.14,v]],n.map(x=>x/l),acc);for(const q of [-1,1])b.quad([[a+q*.2,Y(u)-.14,u],[a+q*.2,Y(v)-.14,v],[a+q*.2,Y(v)+.02,v],[a+q*.2,Y(u)+.02,u]],[q,0,0],acc.clone().multiplyScalar(.7))}}
   for(const q of [-1,1])b.box(hm,q*(W-.14),fl+2.92,hl,.2,.08,0xfff3da,'glow').box(hm,q*(W-.12),fl+2.8,hl,.26,.12,acc);for(let a=H0+5.3;a<H1-1;a+=4.6)b.cyl(a,0,CE-.62,.42,.07,0xfff3da,'glow',18).cyl(a,0,CE-.55,.03,.5,0x2a2c2e,'mat',6)}
  else if(fel=='lumini'){// alb, cu stâlpi subțiri de metal și linii de lumină care se încrucișează
   for(const a of PILA){b.cyl(a,0,fl,.2,top,0xc8ced2,'mat',14).cyl(a,0,fl+1,.215,.14,acc,'mat',14).cyl(a,0,CE-.35,.5,.1,0xfff8ea,'glow',18).cyl(a,0,CE-.25,.62,.25,acc,'mat',18);this.ob.push([a,0,.2,.2])}
   for(let a=H0+1;a<H1-4;a+=3.2)for(const q of [-1,1]){const i=Math.round((a-H0)/3.2)%2?1:-1,c0=q*(1.9-i*.7),c1=q*(1.9+i*.7);b.quad([[a,CE-.03,c0-.09],[a+3.2,CE-.03,c1-.09],[a+3.2,CE-.03,c1+.09],[a,CE-.03,c0+.09]],[0,-1,0],0xfff8ea,'glow')}for(const q of [-1,1])b.box(hm,q*(W-.03),fl+2.95,hl,.05,.1,acc,'glow')}
  else{// beton: grindă casetată și stâlpi evazați
   const g=new T.Color(0xa3a099);for(let a=H0+1.8;a<H1;a+=3.2)b.box(a,0,CE-.42,.4,W*2,.42,g);for(const c of [-4.6,-2.1,0,2.1,4.6])b.box(hm,c,CE-.36,hl,.34,.36,g);for(const a of PILA){b.box(a,0,fl,.8,.5,top-.4,g,'mat').box(a,0,fl+.9,.82,.52,.5,acc);for(const q of [-1,1])for(const w of [-1,1])b.quad([[a-.4,fl+2.3,q*.25],[a+.4,fl+2.3,q*.25],[a+.4,CE-.36,q*1.2],[a-.4,CE-.36,q*1.2]],[0,-.6*w,.8*q*w],g);for(const e of [-1,1])b.quad([[a+e*.4,fl+2.3,-.25],[a+e*.4,fl+2.3,.25],[a+e*.4,CE-.36,1.2],[a+e*.4,CE-.36,-1.2]],[e,0,0],g);this.ob.push([a,0,.4,.25])}for(let a=H0+3.4;a<H1-1;a+=3.2)for(const q of [-1,1])b.box(a,q*3.2,CE-.05,1.7,.5,.05,0xfff3da,'glow')}}
 close(){for(const o of [...this.g.children]){this.g.remove(o);o.geometry.dispose()}for(const t of this.tex||[])t.dispose();for(const m of this.mats||[])m.dispose();this.tex=this.mats=null;this.cur=null;U.metB.value.z=0;for(const d of [1,-1]){this.tr[d].g.visible=false;this.tr[d].st='gol';this.tr[d].A=-999}this.lamp.intensity=0;for(const p of this.people)p.root.visible=false;this.ctl.root.visible=this.vend.root.visible=false}
 // iese din metrou de tot: partidă încărcată, spital, secție
 reset(){this.ride=null;this.on=false;this.tk=this.blat=false;this.vina=0;this.ctl.st='nu';for(const p of this.people)if(p.st=='tren')p.st='nu'}
 get inTrain(){return !!this.ride}
 loc(p,o={}){const s=this.cur,dx=p.x-s.x,dz=p.z-s.z;o.a=dx*s.tx+dz*s.tz;o.c=-dx*s.tz+dz*s.tx;return o}
 put(p,a,c){const s=this.cur;p.x=s.x+s.tx*a-s.tz*c;p.z=s.z+s.tz*a+s.tx*c}
 yaw(da,dc){const s=this.cur;return Math.atan2(s.tx*da-s.tz*dc,s.tz*da+s.tx*dc)}
 floor(a){return a<=0?0:a>=STEP?DEEP:DEEP*a/STEP}
 // poziția e în golul stației? (pentru cameră)
 hollow(x,y,z){if(!this.cur)return false;const {a,c}=this.loc({x,z});if(this.ride){const q=this.tr[this.ride.d];return Math.abs(c-q.d*(PW+TW/2))<1.2&&y>DEEP+.1&&y<DEEP+2.2&&Math.abs(a-q.A)<CAR*1.5+.4}if(a<STEP+.3)return Math.abs(c)<1.12&&y>this.floor(a)+.1&&(y<.2||a>-3);const top=CE-(this.fel=='beton'?.5:.15);if(a<H0)return Math.abs(c)<1.12&&y<CE-.3&&y>DEEP;
  for(const o of this.ob)if(o[2]<1&&Math.abs(a-o[0])<o[2]+.12&&Math.abs(c-o[1])<o[3]+.12)return false;
  return a<H1-.2&&Math.abs(c)<PW+TW-.2&&y<top-(this.fel=='bolta'?.35+Math.max(0,Math.abs(c)-2)*.28:0)&&y>DEEP-1}
 // mersul în stație și în tren; întoarce true dacă jucătorul e pe scări sau dedesubt
 walk(p,ox,oz,r){if(!this.cur){this.on=false;return false}const {a,c}=this.loc(p),q=this.loc({x:ox,z:oz});
  if(this.ride){const R=this.ride,da=a-q.a,dc=c-q.c;R.ra=clamp(R.ra+da,-CAR*1.5-.1,CAR*1.5+.1);R.rc+=dc;const door=DOORS.some(d=>Math.abs(R.ra-d)<.45),out=-R.d,open=door&&this.canLeave();
   if(open&&R.rc*out>.95){this.leave(p);return true}const joint=Math.abs(Math.abs(R.ra)-(CAR+.5)/2)<.6;R.rc=clamp(R.rc,-(joint?.24:door?.98:.42),joint?.24:door?.98:.42);const t=this.tr[R.d];this.put(p,t.A+R.ra,R.d*(PW+TW/2)+R.rc);this.fl=DEEP;return true}
  if(!this.on){if(!(a>0&&a<2.2&&Math.abs(c)<1.2&&q.a<=.6&&p.y<.4))return false;this.on=true;this.tk=this.blat=false}
  if(a<-.02){this.on=false;this.tk=this.blat=false;if(this.vina){const v=this.vina;this.vina=0;this.onPolice?.(v)}return false}
  if(this.cool<=0&&(c-q.c)*Math.sign(c)>.004&&Math.abs(c)>PW-.45&&this.near(p)){this.board(p);return true}
  const ok=(a,c)=>a<H0+.25?Math.abs(c)<1.2-r+.12:a<H1-r-.1&&Math.abs(c)<PW-.18;let A=a,C=c;if(!ok(A,C)){if(ok(a,q.c)){C=q.c}else if(ok(q.a,c)){A=q.a}else{A=q.a;C=q.c;if(!ok(A,C))C=Math.max(-.9,Math.min(.9,C))}}
  const low=p.y<DEEP+.72;for(const [oa,oc,ha,hc] of this.ob){if(!low&&ha<.4&&hc<.1||p.y>DEEP+1.1)continue;const da=A-oa,dc=C-oc,u=ha+r-Math.abs(da),v=hc+r-Math.abs(dc);if(u>0&&v>0){if(u<v&&oa!=GATE)A=oa+Math.sign(da||1)*(ha+r);else C=oc+Math.sign(dc||1)*(hc+r)}}
  if(a<H0+.25)C=clamp(C,-1.02,1.02);
  // poarta: cu bilet se deschide, fără bilet se poate numai sări
  if(q.a<=GATE&&A>GATE&&!this.tk&&!this.blat){if(p.y>DEEP+.35){this.blat=true;this.say('Ai sărit poarta. Ferește-te de controlori',3)}else{A=Math.min(q.a,GATE-.02);if(this.t>(this.hint||0)){this.hint=this.t+4;this.say('Ai nevoie de bilet. Cumpără unul de la automat sau sari poarta',3);this.S.ding(0)}}}
  this.put(p,A,C);this.fl=this.floor(A);return true}
 atGate(p){if(!this.on||this.ride||this.tk)return false;const {a}=this.loc(p);return a>STEP&&a<GATE+(this.blat?1.6:.1)}
 atKiosk(p){if(!this.on||this.ride)return false;const {a,c}=this.loc(p);return a>H1-3.4&&Math.abs(c)<1.6}
 ticket(){this.tk=true;this.blat=false;this.S.ding();this.say('Bilet luat. E bun până ieși la suprafață',2.5)}
 // ---------- trenul ----------
 // ce tren e acum pe partea d a stației k: linia, poziția în ea și secunda din orar
 slot(k,d,L0){const s=STATIONS[k];let best=null;for(const L of s.lines){if(L0&&L!==L0)continue;const li=LINES.indexOf(L),i=idx(L,k),ph=mod(this.clk-arr(li,d,i),PER);if(!best||ph<best.ph)best={L,li,i,d,ph}}return best}
 // secunde până la următorul tren cu care chiar poți pleca
 next(k,d){let b=null;for(const L of STATIONS[k].lines){const li=LINES.indexOf(L),i=idx(L,k);if(!L.s[i+d])continue;const ph=mod(this.clk-arr(li,d,i),PER),w=ph<STA?0:PER-ph;if(!b||w<b.w)b={L,w,ph,end:d>0?L.s[L.s.length-1][1]:L.s[0][1]}}return b}
 dest(d){const q=this.tr[d];return{L:q.L,i:q.i,d,next:q.L.s[q.i+d],end:d>0?q.L.s[q.L.s.length-1][1]:q.L.s[0][1]}}
 deschis(q){return q.st=='sta'&&q.ph>IN+.7&&q.ph<STA-.7}
 near(p){if(!this.cur||!this.on||this.ride)return null;const {a,c}=this.loc(p),q=this.tr[c>0?1:-1];if(!this.deschis(q)||Math.abs(c)<PW-1.1||!DOORS.some(d=>Math.abs(d+STOPA-a)<1.1))return null;const d=this.dest(q.d);return d.next?d:null}
 board(p){const d=this.near(p);if(!d)return false;const {a}=this.loc(p),x=DOORS.reduce((b,q)=>Math.abs(q+STOPA-a)<Math.abs(b+STOPA-a)?q:b);this.ride={L:d.L,li:LINES.indexOf(d.L),i:d.i,d:d.d,ra:x,rc:-d.d*.4};this.cool=1;this.say('Linia spre '+d.end+'. Urmează '+d.next[1]+'.',4);return true}
 canLeave(){return !!this.ride&&this.deschis(this.tr[this.ride.d])}
 leave(p,forced){if(!this.ride||!forced&&!this.canLeave())return false;const R=this.ride,x=DOORS.reduce((b,q)=>Math.abs(q-R.ra)<Math.abs(b-R.ra)?q:b);this.put(p,STOPA+x,R.d*(PW-.75));this.ride=null;this.on=true;this.fl=DEEP;this.cool=1;if(this.ctl.st!='nu')this.ctl.st='pleaca';return true}
 // în tunel poți ațipi: trenul trece peste două stații, exact un minut, deci orarul rămâne același
 canNap(){const R=this.ride;return !!R&&this.state=='tunel'&&!!R.L.s[R.i+2*R.d]&&this.ctl.st=='nu'}
 nap(p){if(!this.canNap())return false;this.ride.i+=this.ride.d;this.hop(p);this.say('Ai ațipit două stații. Urmează '+this.cur.name+'.',4);return true}
 hop(p){const R=this.ride,q=this.tr[R.d],k=R.L.s[R.i+R.d][0];this.open(k);R.i+=R.d;this.train(q,this.slot(k,R.d,R.L));this.put(p,q.A+R.ra,R.d*(PW+TW/2)+R.rc);this.moved=true;this.S.burst(.3,180,5)}
 // așază un tren după secunda din orar
 train(q,s){const d=q.d;q.L=s.L;q.li=s.li;q.i=s.i;q.ph=s.ph;q.st=stage(s.ph);const u=s.ph;
  q.A=q.st=='vine'?STOPA-d*(1-u/IN)**2*78:q.st=='sta'?STOPA:q.st=='pleaca'?STOPA+d*((u-STA)/(OUT-STA))**2*78:q.st=='tunel'?STOPA-d*78:-999}
 update(dt,p,dry){this.t+=dt;this.cool-=dt;this.clk+=dt;
  // în multiplayer ceasul trage spre cel comun; în tren numai încet, ca să nu te smulgă din loc
  const off=this.sync?.();if(off!=null){const e=mod((Date.now()+off)/1000-this.clk+PER/2,PER)-PER/2;this.clk+=Math.abs(e)>1.5&&!this.ride?e:clamp(e,-dt*.25,dt*.25)}
  if(!this.ride){this.pick=(this.pick||0)-dt;if(this.pick<=0&&!this.on){this.pick=.3;let b=null,m=46;for(const k in STATIONS){const s=STATIONS[k],d=Math.hypot(s.x-p.x,s.z-p.z);if(d<m){m=d;b=s}}if(b!==this.cur){if(b)this.open(b.k);else if(this.cur)this.close()}}}
  if(!this.cur)return;let R=this.ride;const vis=this.on||!!R;
  for(const d of [1,-1]){const q=this.tr[d],o=q.st;let s=this.slot(this.cur.k,d,R&&R.d==d?R.L:null);
   if(R&&R.d==d&&s.ph>=OUT&&s.ph<TUN){this.hop(p);R=this.ride;s=this.slot(this.cur.k,d,R.L)}
   this.train(q,s);if(!(R&&R.d==d)&&q.st=='tunel')q.st='gol';
   if(q.st!=o&&vis){const my=R&&R.d==d,{c}=this.loc(p),near=my||!R&&(c>0?1:-1)==d;if(q.st=='vine')this.S.burst(near?.5:.25,240,2.6);else if(q.st=='sta'){this.S.burst(near?.35:.15,2600,.5);if(my){this.S.ding();this.say(q.L.s[q.i+d]?this.cur.name:this.cur.name+'. Capăt de linie, toată lumea coboară',3.5)}}else if(q.st=='pleaca'){if(near)this.S.ding(0);if(my&&q.L.s[q.i+d])this.say('Urmează '+q.L.s[q.i+d][1]+'.',4)}
    }
   if(q.st!=o)this.traffic(q);
   if(R&&R.d==d&&!q.L.s[q.i+d]&&q.st=='sta'&&q.ph>STA-1.2){this.leave(p,true);R=null;this.moved=true}
   q.g.visible=q.st!='gol';if(q.g.visible){const s=this.cur,c=d*(PW+TW/2);q.g.position.set(s.x+s.tx*q.A-s.tz*c,0,s.z+s.tz*q.A+s.tx*c);q.g.rotation.y=Math.atan2(-s.tz,s.tx);const o=q.st=='sta'?clamp(Math.min(q.ph-IN-.4,STA-.6-q.ph)/.7,0,1):0;for(const h of q.doors)h.position.x=h.userData.x+(h.userData.q==-d?h.userData.s*o*.70:0)}
   q.becuri.visible=q.st=='tunel';if(q.becuri.visible)q.becuri.position.x=-28-mod(this.clk*26*d,7)}
  // trenul despre care e vorba: al tău, altfel cel de pe partea ta, altfel cel care e în stație
  const me=this.loc(p).c>0?1:-1;this.side=R?R.d:this.tr[me].st!='gol'?me:this.tr[-me].st!='gol'?-me:me;this.state=this.tr[this.side].st;this.trainA=this.tr[this.side].A;
  if(R){this.put(p,this.tr[R.d].A+R.ra,R.d*(PW+TW/2)+R.rc);this.rum=(this.rum||0)-dt;if(this.rum<0&&this.state!='sta'){this.rum=.42;this.S.burst(.07,130,.3)}}
  this.lamp.intensity=vis?16:0;this.lamp.position.set(p.x,DEEP+2.15,p.z);if(vis)this.boards();
  if(!dry){this.crowd(dt,p,vis);this.control(dt,p)}}
 boards(){const t=Math.floor(this.clk);if(t===this.tabS)return;this.tabS=t;for(const d of [1,-1]){const {x,q}=this.tab[d],n=this.next(this.cur.k,d);x.fillStyle='#0b0f12';x.fillRect(0,0,512,128);x.textBaseline='middle';if(n){x.fillStyle=hex(n.L.c);x.fillRect(14,22,84,84);x.fillStyle='#fff';x.textAlign='center';x.font='700 66px "Barlow Condensed",sans-serif';x.fillText(LINES.indexOf(n.L)+1,56,68);x.textAlign='left';x.fillStyle='#ffc94a';x.font='600 54px "Barlow Condensed",sans-serif';x.fillText(n.end,116,68);x.textAlign='right';x.fillText(n.w?Math.floor(n.w/60)+':'+String(Math.floor(n.w%60)).padStart(2,'0'):'acum',500,68)}else{x.fillStyle='#ffc94a';x.textAlign='center';x.font='600 48px "Barlow Condensed",sans-serif';x.fillText('Capăt de linie. Nu urcați',256,68)}q.needsUpdate=true}}
 // ---------- călătorii ----------
 // stări: nu (în afara stației), merge (pe un drum), asteapta, tren
 stay(p,R=Math.random){const s=this.goodSide(R);p.st='asteapta';p.s=s;const [a,c]=this.spot(p,s,R);p.a=a;p.c=c}
 goodSide(R){const d=R()<.5?1:-1;return this.cur&&!this.next(this.cur.k,d)?-d:d}
 spot(p,s,R=Math.random){for(let k=0;k<12;k++){const a=STOPA+FREE[Math.floor(R()*FREE.length)]+(R()-.5)*.9,c=s*(2.15+R()*.45);if(!this.people.some(q=>q!==p&&q.st!='nu'&&q.st!='tren'&&Math.hypot(((q.go?.[q.go.length-1]||[q.a])[0])-a,((q.go?.[q.go.length-1]||[0,q.c])[1])-c)<.75)||k==11)return[a,c]}}
 down(p){const s=this.goodSide(Math.random),[a,c]=this.spot(p,s),q=(p.seed%2>1?1:-1)*.55;p.st='merge';p.s=s;p.a=.4;p.c=q;p.go=[[STEP,q],[H0+.7,q],[H0+2.2,s*this.lane],[a,s*this.lane],[a,c]];p.then='asteapta'}
 up(p){const q=(p.seed%2>1?1:-1)*.55,s=Math.sign(p.c)||1;p.st='merge';p.go=[[p.a,s*this.lane],[H0+2.2,s*this.lane],[H0+.7,q],[STEP,q],[.5,q]];p.then='nu'}
 // trenul a schimbat starea: la oprire coboară și urcă lume, la plecare cei din tren dispar cu el
 traffic(q){const d=q.d;if(q.st=='sta'){const last=!q.L.s[q.i+d],mine=this.ride?.d==d;let n=0;
    for(const p of this.people){if(p.st=='tren'&&p.s==d&&(last||Math.random()<.4)){this.alight(p,q);n++}}
    if(!mine)for(const p of this.people)if(n<3&&p.st=='nu'){p.s=d;p.ra=0;this.alight(p,q);n++}
    if(!last)for(const p of this.people)if(p.st=='asteapta'&&p.s==d&&!p.down){const x=FREE.concat(DOORS).reduce((b,x)=>Math.abs(x+STOPA-p.a)<Math.abs(b+STOPA-p.a)?x:b);p.st='merge';p.late=1.2+Math.random()*1.6;p.ra=x;p.go=[[STOPA+x+(Math.random()-.5)*.3,d*(PW-.3)],[STOPA+x,d*(PW+TW/2-.3)]];p.then='tren'}}
   else if(q.st=='pleaca'){for(const p of this.people){if(p.st=='merge'&&p.then=='tren'&&p.s==d)this.stay2(p)}}
   else if(q.st=='gol'){for(const p of this.people)if(p.st=='tren'&&p.s==d&&this.ride?.d!=d){p.st='nu';p.wait=2+Math.random()*16;p.sit=0}}}
 stay2(p){if(Math.abs(p.c)>PW-.1){this.seat(p)}else{p.st='merge';p.go=[[p.a,p.s*2.3]];p.then='asteapta'}}
 // un loc în tren: pe bancă, altfel în picioare lângă o bară
 seat(p){p.st='tren';for(let k=0;k<20;k++){const w=Math.floor(Math.random()*3)-1,sit=k<14&&Math.random()<.65,ra=w*(CAR+.5)+(Math.random()<.5?-1:1)*2.3+(sit?[-1,-.33,.33,1][Math.floor(Math.random()*4)]:(Math.random()-.5)*.6),rc=(Math.random()<.5?-1:1)*(sit?.98:.66);if(this.people.some(q=>q!==p&&q.st=='tren'&&q.s==p.s&&Math.abs(q.ra-ra)<.55&&Math.abs(q.rc-rc)<.6))continue;p.ra=ra;p.rc=rc;p.sit=sit?1:0;return}p.ra=20;p.rc=0;p.sit=0}
 alight(p,q){const x=FREE.reduce((b,x)=>Math.abs(x-p.ra-(Math.random()-.5)*20)<Math.abs(b-p.ra)?x:b);p.sit=0;p.a=STOPA+x;p.c=q.d*(PW+TW/2-.2);p.late=.9+Math.random();this.up(p);p.go.unshift([STOPA+x,q.d*(PW-.8)]);const e=p.go[1];e[0]=STOPA+x}
 crowd(dt,p,vis){const L=this.loc(p),V=this.vend;V.root.visible=vis&&L.a>H0;if(V.root.visible){this.put(V.root.position,H1-.8,0);V.root.position.y=DEEP;V.root.rotation.y=this.yaw(-1,clamp(L.c*.3,-.6,.6));V.lod(Math.hypot(L.a-H1,L.c));V.update(dt,0)}for(const q of this.people){let v=0,yaw=q.root.rotation.y;
   if(q.down>0){q.down-=dt;q.fall=clamp(q.down>.6?q.fall+dt*4:q.fall-dt*2,0,1);if(q.down<=0){q.fall=0;q.down=0;if(q.st!='tren')this.up(q)}}
   else if(q.st=='nu'){q.root.visible=false;q.wait-=dt;if(q.wait<=0)this.down(q);continue}
   else if(q.st=='merge'){if(q.late>0)q.late-=dt;else{const [ga,gc]=q.go[0],da=ga-q.a,dc=gc-q.c,l=Math.hypot(da,dc);v=q.then=='tren'?1.7:1.15+q.seed%.35;
     // ocolește jucătorul: îl așteaptă o clipă, apoi trece pe lângă
     const w=!this.ride&&Math.hypot(L.a-q.a,L.c-q.c)<.75&&(L.a-q.a)*da+(L.c-q.c)*dc>0;if(w&&(q.stat=(q.stat||0)+dt)<1.5)v=0;else if(!w)q.stat=0;
     if(l<v*dt+.03){q.a=ga;q.c=gc;q.go.shift();if(!q.go.length){const t=q.then;if(t=='tren')this.seat(q);else{q.st=t;if(t=='nu')q.wait=4+Math.random()*18}}}else{q.a+=da/l*v*dt;q.c+=dc/l*v*dt;if(v)yaw=this.yaw(da,dc)}}}
   else if(q.st=='asteapta'){const w=Math.sin(this.t*.21+q.seed);yaw=this.yaw(.35*w+(w>.6?1:0),q.s)}
   if(q.st=='tren'){const t=this.tr[q.s];q.a=t.A+q.ra;q.c=q.s*(PW+TW/2)+q.rc;yaw=q.sit?this.yaw(0,-Math.sign(q.rc)):this.yaw(Math.sin(q.seed),-q.rc)}
   q.root.visible=vis&&q.st!='nu';if(!q.root.visible)continue;this.put(q.root.position,q.a,q.c);q.root.position.y=q.st=='tren'||q.a>STEP?DEEP+(q.sit?SEAT:0):this.floor(q.a);const e=mod(yaw-q.root.rotation.y+Math.PI,6.28318)-Math.PI;q.root.rotation.y+=e*Math.min(1,dt*7);q.lod(Math.hypot(L.a-q.a,L.c-q.c));q.update(dt,v)}}
 // pumn în stație sau în tren: cine e în față cade
 hit(p,yaw){if(!this.on&&!this.ride)return null;const L=this.loc(p),dir=q=>{const da=q.a-L.a,dc=q.c-L.c,d=Math.hypot(da,dc);return d<1.7&&Math.cos(this.yaw(da,dc)-yaw)>.2||d<.6};const c=this.ctl;if(c.st!='nu'&&!c.down&&dir(c)){c.down=6;c.st='jos';this.vina=Math.max(this.vina,2);return'controlor'}for(const q of this.people)if(q.st!='nu'&&!q.down&&!q.sit&&dir(q)){q.down=4;this.vina=Math.max(this.vina,1);return'calator'}return null}
 // ---------- controlorii ----------
 // Urcă uneori în tren și vin la tine. Fără bilet: plătești, fugi la prima stație sau dai în el și te așteaptă poliția sus.
 control(dt,p){const c=this.ctl,R=this.ride;if(!R){if(c.st!='nu'){c.st='nu';c.root.visible=false;c.down=c.fall=0}return}
  if(c.st=='nu'){c.root.visible=false;const t=this.state=='tunel';if(t&&this.zar!==R.i+R.d*100){this.zar=R.i+R.d*100;if(this.test_ctl||Math.random()<(this.blat?.45:.16)){c.st='vine';c.ra=R.ra>0?-CAR*1.4:CAR*1.4;c.rc=0;c.ask=0;c.down=0;c.fall=0}}if(c.st=='nu')return}
  let v=0,yaw=c.root.rotation.y;const go=(x,s)=>{const d=x-c.ra;if(Math.abs(d)<.05)return true;c.ra+=clamp(d,-s*dt,s*dt);v=s;yaw=this.yaw(d,0);return false};
  if(c.st=='jos'){c.down=Math.max(0,c.down-dt);c.fall=clamp(c.down>.6?c.fall+dt*4:c.fall-dt*2,0,1);if(!c.down){c.fall=0;c.down=0;c.st='pleaca';this.shout('Controlor: Te așteaptă poliția la ieșire!')}}
  else if(c.st=='vine'){const x=R.ra+(c.ra>R.ra?1.05:-1.05);if(go(x,1.7)||Math.abs(c.ra-R.ra)<1.15){yaw=this.yaw(R.ra-c.ra,0);c.st='cere';c.ask=this.tk?2.2:12;this.shout(this.tk?'Controlor: Bilet, vă rog. Mulțumesc, drum bun!':'Controlor: Biletul la control! Nu-l ai? Amenda e '+FINE+' de lei.',4)}}
  else if(c.st=='cere'){yaw=this.yaw(R.ra-c.ra,0);if(Math.abs(R.ra-c.ra)>1.3)go(R.ra,2.2);c.ask-=dt;if(c.ask<=0){if(!this.tk){this.vina=Math.max(this.vina,1);this.shout('Controlor: Bine. Vorbești cu poliția la ieșire!')}c.st='pleaca'}}
  else if(c.st=='pleaca')go(c.ra>0?CAR*1.45:-CAR*1.45,1.4)&&this.state=='sta'&&(c.st='nu');
  const t=this.tr[R.d];c.a=t.A+c.ra;c.c=R.d*(PW+TW/2)+c.rc;c.root.visible=c.st!='nu';this.put(c.root.position,c.a,c.c);c.root.position.y=DEEP;const e=mod(yaw-c.root.rotation.y+Math.PI,6.28318)-Math.PI;c.root.rotation.y+=e*Math.min(1,dt*8);c.lod(Math.abs(c.ra-R.ra));c.update(dt,v)}
 canPay(){return !!this.ride&&this.ctl.st=='cere'&&!this.tk}
 paid(){this.tk=true;this.blat=false;this.ctl.ask=1;this.shout('Controlor: Uite și chitanța. Data viitoare ia bilet!')}
 // ---------- multiplayer ----------
 // locul meu în tren, trimis celorlalți; ei mă așază în trenul lor, care merge după același orar
 mine(){const R=this.ride;return R?[R.li,R.d,R.i,Math.round(R.ra*100)/100,Math.round(R.rc*100)/100]:null}
 place(m,o){const [li,d,i,ra,rc]=m;if(!this.cur||!LINES[li]||d*d!=1)return false;const q=this.tr[d],R=this.ride;if(q.st=='gol'||q.li!=li||!(R&&R.d==d?Math.abs(q.i-i)<2:q.i==i))return false;this.put(o,q.A+clamp(ra,-23,23),d*(PW+TW/2)+clamp(rc,-1.1,1.1));o.y=DEEP;return true}
}
export const FINE=60;const SEAT=0;
