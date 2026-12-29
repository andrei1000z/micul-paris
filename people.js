// Oameni: Microsoft Rocketbox (MIT, © 2020 Microsoft), mișcări capturate + IK pentru volan, pumni, căzături
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {lerp,clamp,sm} from './base.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),a=V(),b=V(),c=V(),d=V(),e=V(),f=V(),q=new T.Quaternion,p=new T.Quaternion,w=new T.Quaternion;
let K1=1;
const aim=(bn,from,to)=>{q.setFromUnitVectors(from.normalize(),to.normalize());bn.getWorldQuaternion(w).premultiply(q);bn.parent.getWorldQuaternion(p).invert();bn.quaternion.slerp(p.multiply(w),K1);bn.updateWorldMatrix(false,true)};
function ik(u,l,h,tg,pole,k){if(k<.01)return;K1=k;u.getWorldPosition(a);l.getWorldPosition(b);h.getWorldPosition(c);const A=a.distanceTo(b),B=b.distanceTo(c);d.copy(tg).sub(a);const D=clamp(d.length(),.05,(A+B)*.995);d.normalize();const x=(A*A-B*B+D*D)/(2*D),y=Math.sqrt(Math.max(0,A*A-x*x));e.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();f.copy(d).multiplyScalar(x).addScaledVector(e,y);
 aim(u,b.clone().sub(a),f.clone());l.getWorldPosition(b);h.getWorldPosition(c);aim(l,c.clone().sub(b),d.multiplyScalar(D).add(a).sub(b).clone())}
const parse=async u=>{const j=await(await fetch(u)).json(),s=atob(j.glb),n=new Uint8Array(s.length);for(let i=0;i<s.length;i++)n[i]=s.charCodeAt(i);return new Promise((r,x)=>new GLTFLoader().parse(n.buffer,'',r,x))};
const KIT=[],GEO=[];let clips;
// distanțele la care un om trece pe varianta ușoară, apoi pe cea de departe; calitatea le înmulțește cu k
export const detail={k:1};
const BIG=new T.Sphere(V(),240);// în centimetri, în jurul tălpilor: cuprinde orice mișcare
// Modelele vin sparte în până la 20 de bucăți; le lipim pe materiale și adăugăm variantele din lod.json.
function weld(k,scene,mats,lod){
 const L=[],S={};scene.traverse(o=>{if(o.isSkinnedMesh)L.push(o)});for(const o of L){const n=o.material.name.split('_').pop();(S[n]??=[]).push(...o.geometry.index.array)}
 const src=L[0],A=src.geometry.attributes,home=src.parent,make=(ix,uv)=>{const g=new T.BufferGeometry;for(const n in A)g.setAttribute(n,A[n]);if(uv)g.setAttribute('uv',uv);g.setIndex(new T.BufferAttribute(ix,1));g.boundingSphere=BIG;return g};
 const un=s=>{const b=atob(s),n=new Uint8Array(b.length);for(let i=0;i<b.length;i++)n[i]=b.charCodeAt(i);return new Uint16Array(n.buffer)},G=GEO[k]={};
 const put=(n,g,m)=>{const o=new T.SkinnedMesh(g,m);o.name=n;o.bind(src.skeleton,src.bindMatrix);o.position.copy(src.position);o.quaternion.copy(src.quaternion);o.scale.copy(src.scale);o.boundingSphere=BIG;home.add(o)};
 for(const n in S){const full=make(new Uint16Array(S[n]));G[n]=lod[n]?[full,make(un(lod[n][0]))]:[full,full];put(n,full,mats[n]||mats.body)}
 // departe: un singur obiect, cu fața și hainele în aceeași imagine
 const b=un(lod.body[1]),h=un(lod.head[1]),uv=new Float32Array(A.uv.array),ix=new Uint16Array(b.length+h.length),hs=new Set(h);for(let i=0;i<uv.length/2;i++)uv[i*2]=uv[i*2]*.5+(hs.has(i)?.5:0);ix.set(b);ix.set(h,b.length);
 const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.drawImage(mats.body.map.image,0,0,256,256);x.drawImage(mats.head.map.image,256,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 put('far',make(ix,new T.BufferAttribute(uv,2)),new T.MeshStandardMaterial({map:t,roughness:.85,envMapIntensity:.9}));
 if(k===0){ORIG.body=mats.body.map;ORIG.far=t}
 for(const o of L)home.remove(o)}
export async function loadPeople(tick){const lod=await(await fetch('lod.json')).json(),base=await parse('person.json');clips=base.animations;tick();
 const tl=new T.TextureLoader,tex=async(u,c=1)=>{const t=await tl.loadAsync(u);if(c)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
 await Promise.all([0,1,2,3,4,5].map(async i=>{const g=await parse(`p${i}.json`),m={},H=i==0;for(const k of ['body','head'])m[k]=new T.MeshStandardMaterial({map:await tex(`p${i}-${k}.jpg`),normalMap:H?await tex(`p${i}-${k}-n.jpg`,0):null,roughness:k=='head'?.62:.85,envMapIntensity:.9});
  if(i<5)m.opacity=new T.MeshStandardMaterial({map:await tex(`p${i}-hair.png`),alphaTest:.35,side:2,roughness:.7});else{m.equipment=new T.MeshStandardMaterial({map:await tex('p5-eq.jpg'),roughness:.7});m.pistol=new T.MeshStandardMaterial({color:0x111213,roughness:.5})}
  weld(i,g.scene,m,lod[i]);KIT[i]=g.scene;tick()}))}
// ---------- haine ----------
// culori de trening: numele, culoarea, prețul în lei
export const SUITS=[['Trening roșu',null,0],['Trening albastru','#2454b8',120],['Trening verde','#1f8a4c',120],['Trening negru','#26272b',180],['Trening mov','#6a2fa0',180],['Trening portocaliu','#e0661a',220],['Trening alb','#dcdcd8',300],['Trening auriu de gală','#d6a520',900]];
const DRESS=[];function suitTex(i){
 if(DRESS[i])return DRESS[i];const body=ORIG.body,far=ORIG.far;if(!SUITS[i]?.[1])return DRESS[i]={body,far};
 const c=new T.Color(SUITS[i][1]).convertLinearToSRGB(),paint=(src,w,h,hx)=>{const e=document.createElement('canvas');e.width=src.image.width;e.height=src.image.height;const x=e.getContext('2d',{willReadFrequently:true});x.drawImage(src.image,0,0);const W=e.width*hx|0,d=x.getImageData(0,0,W,e.height),p=d.data;
  // numai materialul roșu: pielea are mult mai mult verde, iar dungile sunt gri
  for(let k=0;k<p.length;k+=4){const r=p[k],g=p[k+1],b=p[k+2],q=r-Math.max(g,b);if(r<14||q<r*.42)continue;const l=Math.min(1.35,r/128),t=Math.min(1,(q/r-.42)*6);p[k]+=(Math.min(255,c.r*255*l)-r)*t;p[k+1]+=(Math.min(255,c.g*255*l)-g)*t;p[k+2]+=(Math.min(255,c.b*255*l)-b)*t}
  x.putImageData(d,0,0);const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
 return DRESS[i]={body:paint(body,0,0,1),far:paint(far,0,0,.5)}}
const ORIG={};
export function makeActor(scene,k){const root=new T.Group,mdl=clone(KIT[k]);mdl.scale.setScalar(.01);root.add(mdl);scene.add(root);const B={},sk=[];mdl.traverse(o=>{if(o.isBone)B[o.name.replace('Bip01_','')]=o;if(o.isSkinnedMesh){o.castShadow=o.name!='opacity';o.receiveShadow=true;o.visible=o.name!='far';sk.push(o)}});for(const o of sk)o.skeleton=sk[0].skeleton;let lv=0;
 const mx=new T.AnimationMixer(mdl),A={};for(const c of clips){A[c.name]=mx.clipAction(c);A[c.name].play();A[c.name].setEffectiveWeight(0)}mx.update(Math.random()*3);let bl=0;
 const P={root,B,k,get level(){return lv},
  // treapta de detaliu după distanță, cu o marjă ca să nu pâlpâie la limită
  lod(d){const q=detail.k,a=(lv>0?12:14)*q,b=(lv>1?32:35)*q,n=d<a?0:d<b?1:2;if(n==lv)return;lv=n;for(const o of sk){const f=o.name=='far';o.visible=f==(n==2);if(!f)o.geometry=GEO[k][o.name][n?1:0]}},sit:0,ph:Math.random(),pt:-1,side:1,fall:0,guard:0,
  update(dt,v,air){bl=lerp(bl,v,Math.min(1,dt*9));const mv=clamp(bl/1.1,0,1),rn=clamp((bl-1.9)/1.7,0,1),s=P.sit;A.idle.setEffectiveWeight((1-mv)*(1-s)+1e-4);A.walk.setEffectiveWeight(mv*(1-rn)*(1-s));A.run.setEffectiveWeight(mv*rn*(1-s));A.sit.setEffectiveWeight(s);
   const k=lerp(bl/1.4,bl/3.07,rn),dw=A.walk.getClip().duration,dr=A.run.getClip().duration,D=lerp(dw,dr,rn);P.ph=(P.ph+dt*(air?.15:k)/D)%1;A.walk.time=P.ph*dw;A.run.time=P.ph*dr;A.walk.timeScale=A.run.timeScale=0;mx.update(dt);
   if(P.fall>0){const k=sm(0,1,P.fall),y=root.rotation.y;mdl.rotation.set(-1.5*k,0,0);mdl.position.y=.16*k;for(const [n,z] of [['L_Calf',-.7],['R_Calf',-.25],['L_UpperArm',.7],['R_UpperArm',.45],['L_Forearm',-.8]])B[n].rotateZ(z*k)}else{mdl.rotation.x=0;mdl.position.y=0}
   root.updateWorldMatrix(true,true);
   const g=P.guard,yw=root.rotation.y,S=Math.sin(yw),C=Math.cos(yw),at=(x,y,z,o=V())=>o.set(root.position.x+C*x+S*z,root.position.y+y,root.position.z-S*x+C*z);
   if((g>.02||P.pt>=0)&&!P.fall){let ex=0;if(P.pt>=0){P.pt+=dt/.36;ex=Math.sin(clamp(P.pt,0,1)*Math.PI);if(P.pt>=1)P.pt=-1;B.Spine1.rotateX(-P.side*.35*ex);B.Spine1.updateWorldMatrix(false,true)}
    for(const s of [1,-1]){const h=s==P.side?ex:0,k=Math.max(g,h);ik(B[s>0?'L_UpperArm':'R_UpperArm'],B[s>0?'L_Forearm':'R_Forearm'],B[s>0?'L_Hand':'R_Hand'],at(lerp(s*.17,s*.02,h),lerp(1.34,1.46,h),lerp(.32,.74,h)),at(s*2,-.5,0).sub(root.position),k)}}},
  punch(){if(P.pt>=0&&P.pt<.75)return false;P.pt=0;P.side*=-1;return true},
  drive(car,k){if(k<.01)return;const t=V(),up=car.up,fw=car.fw,L=(x,y,z)=>car.in.localToWorld(t.set(x,y,z));B.Spine.rotateZ(-.10*k);B.Spine.updateWorldMatrix(false,true);const po=V().copy(up).addScaledVector(fw,.4);
   ik(B.L_Thigh,B.L_Calf,B.L_Foot,L(.49,.42,.46),po,k);ik(B.R_Thigh,B.R_Calf,B.R_Foot,L(.29,.43,.50+(car.thr>0?.04:0)),po,k);const st=car.steer*2.2,po2=V().copy(up).multiplyScalar(-1).addScaledVector(fw,-.3),side=V(1,0,0).applyQuaternion(car.q);
   for(const s of [1,-1]){const an=clamp(-st,-1.1,1.1)+(s>0?0:Math.PI),x=Math.cos(an)*.175,y=Math.sin(an)*.175;L(.38+x,.95+y*.9,.17+y*.4);t.addScaledVector(fw,-.075);ik(B[s>0?'L_UpperArm':'R_UpperArm'],B[s>0?'L_Forearm':'R_Forearm'],B[s>0?'L_Hand':'R_Hand'],t,po2.clone().addScaledVector(side,s*.7),k)}},
  reach(tg,k){ik(B.L_UpperArm,B.L_Forearm,B.L_Hand,tg,V(0,-1,0),k)},
  tint(c){for(const m of sk){const f=x=>{if(x.name=='t'||x!==0){const n=x.clone();if(x.map&&x.roughness==.85)n.color.set(c);return n}};m.material=Array.isArray(m.material)?m.material.map(f):f(m.material)}},
  // schimbă culoarea treningului (numai personajul principal are unul)
  suit(i){if(k!==0)return;P.su=i;const s=suitTex(i);for(const o of sk){const f=o.name=='far';if(!f&&o.name!='body')continue;const m=o.material.clone();m.map=f?s.far:s.body;m.color.set('#fff');o.material=m}},
  head(on){B.Head.scale.setScalar(on?1:.001)}};
 return P}
