// SUV electric: model original, fizică de corp rigid cu 4 roți, deformare
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {clamp,lerp,sm,noise,heightAt,normalAt,roadAt,road,RN,WATER} from './base.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const COM=.47,WR=.37,WX=.81,WZ=[1.43,-1.45];
const prof=k=>z=>{let i=0;while(i<k.length-2&&z<k[i+1][0])i++;const s=j=>{const a=k[Math.max(0,j-1)],b=k[Math.min(k.length-1,j+1)];return(b[1]-a[1])/(b[0]-a[0])},a=k[i],b=k[i+1],h=b[0]-a[0],t=clamp((z-a[0])/h,0,1),t2=t*t,t3=t2*t;return a[1]*(2*t3-3*t2+1)+s(i)*h*(t3-2*t2+t)+b[1]*(3*t2-2*t3)+s(i+1)*h*(t3-t2)};
const top=prof([[2.34,.74],[2.28,.86],[2.1,.945],[1.65,1.02],[1.2,1.075],[.98,1.15],[.35,1.51],[.0,1.605],[-.6,1.64],[-1.3,1.62],[-1.78,1.545],[-1.92,1.45],[-2.2,1.12],[-2.3,1.02],[-2.36,.86]]);
const topS=prof([[2.34,.72],[2.28,.84],[2.1,.925],[1.65,.995],[1.2,1.05],[.98,1.12],[.35,1.45],[.0,1.51],[-.6,1.52],[-1.15,1.485],[-1.42,1.41],[-1.88,1.13],[-2.2,1.07],[-2.3,1.0],[-2.36,.85]]);
const wid=z=>{const a=Math.abs(z),e=z>0?1.35:1.55;return .955*(1-Math.pow(clamp((a-e)/(2.36-e),0,1),2.6)*(z>0?.24:.17))};
function shellGeo(top,NZ=84,M=6){
 const zs=[],p=[],r=[],ix=[];for(let i=0;i<=NZ;i++){const t=i/NZ*2-1;zs.push(-2.36*Math.sign(t)*(1-Math.pow(1-Math.abs(t),1.25)))}
 const ring=(z,sc,dz)=>{const w=wid(z),yt=top(z),y0=.25+.13*sm(1.7,2.36,Math.abs(z)),bl=lerp(.97,1.06,sm(1.2,-2,z)),yb=Math.min(bl,yt-.07),gh=clamp((yt-yb-.07)/.42,0,1),
   k=[[0,y0],[.8*w,y0],[.955*w,y0+.1],[w,.56],[.985*w,Math.min(.8,yb-.05)],[.945*w,yb],[lerp(.8*w,.635,gh),yt-lerp(.018,.085,gh)],[lerp(.45*w,.42,gh),yt-lerp(.004,.018,gh)],[0,yt]],h=[];
   for(let s=0;s<8;s++)for(let j=0;j<M;j++){const t=j/M,a=k[Math.max(0,s-1)],b=k[s],c=k[s+1],d=k[Math.min(8,s+2)],cr=q=>{let m0=(c[q]-a[q])*.38,m1=(d[q]-b[q])*.38;if(s==0||s==5){m0*=.35}if(s==4){m1*=.35}const t2=t*t,t3=t2*t;return b[q]*(2*t3-3*t2+1)+m0*(t3-2*t2+t)+c[q]*(3*t2-2*t3)+m1*(t3-t2)};h.push([cr(0),cr(1),s+t])}h.push([0,yt,8]);
   const f=[...h,...h.slice(1,-1).reverse().map(q=>[-q[0],q[1],q[2]])];for(const [x,y,u] of f){const X=x*sc,Y=.62+(y-.62)*sc;p.push(X,Y,z+dz);r.push(X,Y,z+dz,u)}return f.length};
 let n;for(const [s,d] of [[.02,.035],[.4,.035],[.75,.03],[.93,.018]])n=ring(zs[0],s,d);zs.forEach(z=>ring(z,1,0));for(const [s,d] of [[.93,-.015],[.75,-.025],[.4,-.03],[.02,-.03]])ring(zs[NZ],s,d);
 const R=p.length/3/n;for(let i=0;i<R-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('rest',new T.Float32BufferAttribute(r,4));g.setAttribute('dmg',new T.Float32BufferAttribute(new Float32Array(p.length/3),1));g.setIndex(ix);g.computeVertexNormals();
 const mid=(R>>1)*n+3*M;if(g.attributes.normal.getX(mid)<0){for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];g.setIndex(ix);g.computeVertexNormals()}return g}
const SH={};const shell=(k,lo)=>SH[k+lo]??=shellGeo(k?topS:top,lo?26:84,lo?2:6);
export const lowShell=k=>shell(k,1),carPaint=(c,det,sd)=>paint(c,det,{brk:{value:0},dirt:{value:.15},sd:{value:sd},liv:{value:0}},{value:0});
function paint(color,det,u,mode,bk){const m=new T.MeshPhysicalMaterial({transparent:!bk,color,metalness:.35,roughness:.38,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:bk?1.2:1.15,side:bk?1:0});if(bk)m.defines={...m.defines,INNER:1};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{det:{value:det},mode});s.vertexShader='attribute vec4 rest;attribute float dmg;varying vec4 rp;varying float vd;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrp=rest;vd=dmg;');
 s.fragmentShader=`varying vec4 rp;varying float vd;uniform sampler2D det;uniform float brk,dirt,mode,sd,liv;float gA;float gM,gR,gC,crs;vec3 gE;
 float st(float e,float v){float w=fwidth(v)*.75+1e-5;return smoothstep(e-w,e+w,v);}
 float bx(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return 1.-st(0.,length(max(q,0.))+min(max(q.x,q.y),0.)-r);}
 float ln(float v,float w){return 1.-smoothstep(w,w+fwidth(v)*1.2+.002,abs(v));}\n`+s.fragmentShader.replace('#include <color_fragment>',`
  float ax=abs(rp.x),y=rp.y,z=rp.z,U=rp.w;
#if defined(USE_INSTANCING_COLOR)||defined(USE_COLOR)
diffuseColor.rgb*=vColor;
#endif
vec3 base=diffuseColor.rgb;if(liv>.5&&U>1.2&&U<5.){if(liv<1.5){float b=bx(vec2(0.,y),vec2(0.,.66),vec2(9.,.06),0.);base=mix(base,vec3(step(.5,fract(floor(z/.06)*.5+floor((y-.6)/.06)*.5))),b*step(abs(z),1.9));}else{float b=bx(vec2(0.,y),vec2(0.,.68),vec2(9.,.1),0.);base=mix(base,vec3(.01,.06,.45),b);base=mix(base,vec3(.9,.75,.02),bx(vec2(0.,y),vec2(0.,.55),vec2(9.,.018),0.));}}gM=.35;gR=.38;gC=1.;gE=vec3(0.);
  gA=1.;
  float w1=length(vec2(z-1.43,y-.37)),w2=length(vec2(z+1.45,y-.37)),wa=min(w1,w2);if(wa<.425&&ax>.5&&y<.9)discard;
  float side=step(1.2,U)*step(U,5.);
  float se=max(ln(z-1.02,.004)*step(.42,y),max(ln(z+.1,.004)*step(.36,y),ln(z+1.16-max(0.,.75-y)*.7,.004)*step(.5,y)))*step(1.5,U)*step(U,6.)*step(-1.9,z);
  se=max(se,ln(y-.4,.003)*side*step(z,1.02)*step(-1.1,z));
  se=max(se,(ln(ax-.74+max(0.,z-1.7)*.12,.004)*step(1.02,z)*step(z,2.2)+ln(z-2.2,.004)*step(ax,.7))*step(5.2,U));
  se=max(se,(ln(ax-.72,.004)*step(.5,y)+ln(y-.5,.004)*step(ax,.72))*step(z,-2.12));
  base*=1.-.93*clamp(se,0.,1.);
  float hd=bx(vec2(z,y),vec2(.1,.85),vec2(.1,.014),.012)+bx(vec2(z,y),vec2(-.98,.87),vec2(.1,.014),.012);hd*=side;base*=1.-.55*hd;
  float pl=max(max(1.-st(.47,wa)*1.,(1.-st(.355,y))),0.)*step(U,4.);base=mix(base,vec3(.022),pl);gR=mix(gR,.75,pl);gC*=1.-pl;gM*=1.-pl;
  float gl=0.;float ws=z<.3?0.:0.;
  float zf=mix(.98,.33,clamp((y-1.08)/.44,0.,1.)),zr=sd+mix(-2.12,-1.8,clamp((y-1.1)/.42,0.,1.));
  gl=max(gl,st(5.13,U)*(1.-st(5.86,U))*(1.-st(zf-.1,z))*st(zr+.1,z)*step(1.03,y));
  float pil=gl*max(bx(vec2(z,0.),vec2(-.1,0.),vec2(.045,1.),.0),bx(vec2(z,0.),vec2(-1.17,0.),vec2(.035,1.),.0));
  float top=st(6.12,U);gl=max(gl,top*(1.-st(1.0,z))*st(.34,z));gl=max(gl,top*(1.-st(-1.88+sd,z))*st(-2.19+sd,z));gl=max(gl,st(6.5,U)*(1.-st(.18,z))*st(-1.5+sd,z));
  float dr=step(0.,rp.x)*step(1.75,U)*step(U,6.)*step(-.1,z)*step(z,y>1.08?zf:1.02)*step(.36,y);if(mode>1.5&&dr<.5)discard;if(mode>.5&&mode<1.5&&dr>.5)discard;
  float trim=(ln(U-5.1,.035)*(1.-st(zf-.06,z))*st(zr+.05,z)*step(1.0,y));base=mix(base,vec3(.55),trim*.8);
  vec4 ck=texture2D(det,rp.zy*1.3+rp.xx*.7);
  if(gl>.01){float cr=smoothstep(.03,.12,vd)*smoothstep(.72,.86,ck.g);base=mix(base,mix(vec3(.006,.008,.009),vec3(.55,.6,.62),cr),gl);gR=mix(gR,mix(.03,.6,cr),gl);gM=mix(gM,0.,gl);base=mix(base,vec3(.004),pil);gR=mix(gR,.2,pil);gA=mix(1.,mix(U>6.5&&z<.18&&z>-1.5?.8:.38,.75,cr),gl*(1.-pil));}
  float ok=1.-smoothstep(.12,.2,vd);
  if(z>1.95){float gx=ax;
   float gr=bx(vec2(gx,y),vec2(0.,.46),vec2(.56,.065),.03);base=mix(base,vec3(.01)+.03*step(.5,fract(y*42.)),gr);gC*=1.-gr;gM*=1.-gr;
   float hl=bx(vec2(gx,y),vec2(.62,.665),vec2(.15,.055),.02);float ce=smoothstep(.055,.03,abs(fract((gx-.47)/.1)-.5)*.1);base=mix(base,vec3(.02),hl);gR=mix(gR,.08,hl);gE+=vec3(1.,.97,.9)*hl*ce*2.2*ok;
   float db=bx(vec2(gx,y),vec2(0.,.765),vec2(.86,.011),.01);base=mix(base,vec3(.6),db);gE+=vec3(.9,.96,1.)*db*2.4*ok;
   float lp=bx(vec2(gx,y),vec2(0.,.56),vec2(.23,.045),.01);base=mix(base,vec3(.7),lp);}
  if(z<-2.0){float tl=bx(vec2(ax,y),vec2(0.,.945),vec2(.9,.02),.015)+bx(vec2(ax,y),vec2(.72,.9),vec2(.13,.055),.02);tl=min(tl,1.);base=mix(base,vec3(.22,.004,.004),tl);gR=mix(gR,.12,tl);gE+=vec3(1.,.02,.01)*tl*(.35+brk*3.)*ok;
   float lp=bx(vec2(ax,y),vec2(0.,.72),vec2(.25,.055),.01);base=mix(base,vec3(.7),lp);float df=bx(vec2(ax,y),vec2(0.,.42),vec2(.5,.06),.02);base=mix(base,vec3(.015),df);gC*=1.-df;}
  float sc=smoothstep(.05,.32,vd+(ck.r-.5)*.25)*(1.-gl);base=mix(base,mix(vec3(.03),vec3(.27,.27,.275),ck.b),sc*.85);gR=mix(gR,.6,sc);gC*=1.-sc;
  float dt=dirt*smoothstep(1.,.3,y+(ck.a-.5)*.5)*(.5+ck.r*.7);base=mix(base,vec3(.17,.14,.1),clamp(dt,0.,.8));gR=mix(gR,.95,clamp(dt,0.,1.));gC*=1.-clamp(dt,0.,1.);
  float cr1=y-.845-.03*sin(z*.9),cr2=y-.5-.05*z;crs=side*(1.-gl)*(exp(-cr1*cr1*900.)*sign(cr1)*.34+exp(-cr2*cr2*700.)*sign(cr2)*.22)*step(wa*0.+.47,wa);
  base+=diffuseColor.rgb*pow(texture2D(det,rp.zy*37.).b,9.)*.5*(1.-gl)*gC;
  
#ifdef INNER
{if(gl>.5&&pil<.5)discard;base=mix(vec3(.05,.052,.056),vec3(.17,.165,.155),step(6.,U));gC=0.;gR=.95;gM=0.;gE=vec3(0.);gA=1.;crs=0.;}
#endif

  diffuseColor=vec4(base,gA);`)
 .replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(0.,1.,0.,0.)).xyz*crs);').replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat=gC;')};
 return m}
let WG;function wheel(){ if(!WG){const tp=[[.24,-.115],[.335,-.125],[.362,-.105],[.37,-.07],[.37,.07],[.362,.105],[.335,.125],[.24,.115]].map(a=>new T.Vector2(...a)),t=new T.LatheGeometry(tp,36).rotateZ(Math.PI/2);
  const rp=[[.0,.075],[.05,.08],[.06,.06],[.0,.06]],rim=new T.LatheGeometry([[.255,-.11],[.235,-.08],[.23,.08],[.25,.112],[.262,.112]].map(a=>new T.Vector2(...a)),36).rotateZ(-Math.PI/2);
  const sp=new T.BoxGeometry(.03,.215,.034);sp.translate(.075,.135,0);const disc=new T.CylinderGeometry(.17,.17,.02,28).rotateZ(Math.PI/2),hub=new T.CylinderGeometry(.045,.06,.05,16).rotateZ(-Math.PI/2).translate(.08,0,0);WG={t,rim,sp,disc,hub,
  mt:new T.MeshStandardMaterial({color:0x101112,roughness:.88}),mr:new T.MeshStandardMaterial({color:0x8f959a,metalness:.95,roughness:.28,side:2}),md:new T.MeshStandardMaterial({color:0x5b5e60,metalness:.9,roughness:.4})}}
 const g=new T.Group,a=(q,m)=>{const x=new T.Mesh(q,m);x.castShadow=true;g.add(x);return x};if(WG.one)return new T.Mesh(WG.one,WG.om);a(WG.t,WG.mt);a(WG.rim,WG.mr);a(WG.disc,WG.md);a(WG.hub,WG.mr);for(let i=0;i<5;i++)for(const k of [-.17,.17]){const s=a(WG.sp,WG.mr);s.rotation.x=i*1.2566+k;s.castShadow=false}const L=[];g.updateMatrixWorld(true);for(const o of g.children){const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld),n=q.attributes.position.count,c=new Float32Array(n*3),k=o.material.color;for(let i=0;i<n;i++)c.set([k.r,k.g,k.b],i*3);q.setAttribute('color',new T.BufferAttribute(c,3));L.push(q)}WG.one=mergeGeometries(L);WG.om=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.35,side:2});return wheel()}
// roată simplă, pentru distanță
let LW;export const lowWheel=()=>{if(LW)return LW;wheel();const L=[];for(const [r,w,k] of [[.37,.24,.012],[.24,.25,.32]]){const q=new T.CylinderGeometry(r,r,w,12).rotateZ(Math.PI/2).toNonIndexed(),n=q.attributes.position.count;q.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(k),3));L.push(q)}return LW=mergeGeometries(L)};
export const wheelMesh=()=>wheel();
const q0=new T.Quaternion,a1=V(),a2=V(),a3=V(),a4=V(),a5=V(),a6=V(),F=V(),TQ=V();
let INT;function interior(){if(INT)return INT;const g=new T.Group,M=(c,r,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMapIntensity:1.3}),le=M(0x2a2826,.62),li=M(0x8b7f70,.7),dk=M(0x121314,.75),al=M(0xa7a9aa,.35,.9),A=(q,m,x,y,z,rx=0,p=g)=>{const o=new T.Mesh(q,m);o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const pad=(w,h,d,r)=>{const s=new T.Shape,a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,1.571);s.absarc(-a,b,r,1.571,3.1416);s.absarc(-a,-b,r,3.1416,4.712);s.absarc(a,-b,r,4.712,6.2832);return new T.ExtrudeGeometry(s,{depth:d-.05,bevelSize:.025,bevelThickness:.025,bevelSegments:3,curveSegments:6}).translate(0,0,-(d-.05)/2)};
 for(const s of [1,-1]){A(pad(.46,.46,.13,.07),le,s*.38,.46,-.28,Math.PI/2-.12);A(pad(.44,.6,.12,.09),le,s*.38,.82,-.60,-.24);A(pad(.24,.17,.09,.05),le,s*.38,1.24,-.70,-.2);for(const k of [1,-1]){A(new T.CapsuleGeometry(.045,.42,4,8),li,s*.38+k*.21,.8,-.55,-.24);A(new T.CapsuleGeometry(.04,.3,4,8),li,s*.38+k*.21,.5,-.27,1.45)}A(new T.BoxGeometry(.4,.22,.44),dk,s*.38,.3,-.28)}
 A(pad(1.3,.46,.14,.07),le,0,.5,-1.2,Math.PI/2-.12);A(pad(1.3,.6,.12,.08),le,0,.84,-1.52,-.28);A(pad(.22,.42,.95,.05),dk,0,.44,-.05);A(new T.BoxGeometry(1.7,.04,3.),dk,0,.27,-.4);
 A(pad(1.62,.2,.42,.07),dk,0,.9,.74);A(new T.BoxGeometry(1.56,.035,.02),li,0,.88,.515);A(new T.BoxGeometry(1.56,.006,.024),al,0,.862,.515);A(new T.BoxGeometry(1.62,.3,.3),dk,0,.68,.85);
 const sc=document.createElement('canvas');sc.width=512;sc.height=320;const x=sc.getContext('2d');x.fillStyle='#0d1418';x.fillRect(0,0,512,320);x.strokeStyle='#33545c';x.lineWidth=16;x.beginPath();x.moveTo(230,320);x.bezierCurveTo(260,200,420,240,400,120);x.bezierCurveTo(390,40,300,60,290,0);x.stroke();x.strokeStyle='#5fd0e6';x.lineWidth=7;x.stroke();x.fillStyle='#e9f3f5';x.font='600 44px sans-serif';x.fillText('Unirii 1,2 km',24,60);x.font='28px sans-serif';x.fillText('86%',24,290);x.fillStyle='#69d18a';x.fillRect(96,270,86,20);const tx=new T.CanvasTexture(sc);tx.colorSpace=T.SRGBColorSpace;
 A(new T.BoxGeometry(.37,.24,.02),dk,0,1.0,.47,.16);A(new T.PlaneGeometry(.35,.22).rotateY(Math.PI),new T.MeshBasicMaterial({map:tx}),0,1.0,.457,.16);
 A(pad(.2,.05,.02,.02),dk,0,1.43,.22);return INT={g,A,dk,al,le}}
function steering(){const {A,dk,al,le}=interior(),w=new T.Group;A(new T.TorusGeometry(.18,.0165,10,40),le,0,0,0,0,w);A(new T.CylinderGeometry(.06,.05,.05,20).rotateX(Math.PI/2),dk,0,0,.01,0,w);for(const r of [0,Math.PI,-Math.PI/2]){const o=A(new T.BoxGeometry(.13,.035,.018),al,Math.cos(r)*.115,Math.sin(r)*.115,.012,0,w);o.rotation.z=r}const h=new T.Group;h.position.set(.38,.95,.17);h.rotation.x=.42;h.add(w);A(new T.CylinderGeometry(.03,.035,.42,10).rotateX(Math.PI/2),dk,0,0,.22,0,h);return{h,w}}
export class Car{
 constructor(scene,det,color,fx,sedan=0,liv=0){this.sedan=sedan;this.liv=liv;const SHELL=shell(sedan,0);this.scene=scene;this.fx=fx;this.u={brk:{value:0},dirt:{value:0},sd:{value:sedan?.42:0},liv:{value:liv}};this.g=new T.Group;scene.add(this.g);this.in=new T.Group;this.in.position.y=-COM;this.g.add(this.in);
  const g=SHELL.clone();g.boundingSphere=new T.Sphere(V(0,.8,0),4);this.base=SHELL.attributes.position.array;this.baseN=SHELL.attributes.normal.array;this.dm={value:0};this.mat=paint(color,det,this.u,this.dm);this.shell=new T.Mesh(g,this.mat);this.shell.castShadow=true;this.in.add(this.shell);const sb=new T.Mesh(g,paint(color,det,this.u,this.dm,1));sb.receiveShadow=true;this.in.add(sb);this.sb=sb;this.lo=new T.Mesh(shell(sedan,1),this.mat);this.lo.visible=false;this.in.add(this.lo);
  const blk=new T.MeshStandardMaterial({color:0x0b0b0c,roughness:.9}),mk=(q,m,x,y,z)=>{const o=new T.Mesh(q,m);o.position.set(x,y,z);o.castShadow=true;this.in.add(o);if(m!==this.pm&&m!==bm)this.small.push(o);return o},bm=new T.MeshStandardMaterial({color:0x17191a,roughness:.65,side:2});this.small=[]
  const well=new T.CylinderGeometry(.43,.43,.5,20,1,true).rotateZ(Math.PI/2),wm=new T.MeshStandardMaterial({color:0x070707,roughness:1,side:1});{const L=[];for(const z of WZ)for(const s of [-1,1])L.push(well.clone().translate(s*.66,.37,z));mk(mergeGeometries(L),wm,0,0,0).castShadow=false}
  mk(new T.BoxGeometry(1.0,.12,3.6),blk,0,.24,0);for(const z of [1.55,-1.95])mk(new T.BoxGeometry(1.,.4,.7),blk,0,.5,z);this.int=interior().g.clone();this.in.add(this.int);this.stw=steering();this.int.add(this.stw.h);
  this.dg=new T.Group;this.dg.position.set(.93,0,1.02);this.in.add(this.dg);this.dmat=paint(color,det,this.u,{value:2});this.dms=new T.Mesh(g,this.dmat);this.dms.position.copy(this.dg.position).negate();this.dms.castShadow=true;this.dms.visible=false;this.dg.add(this.dms);const db=new T.Mesh(g,paint(color,det,this.u,{value:2},1));this.dms.add(db);this.door=0;
  const pm=new T.MeshPhysicalMaterial({color,metalness:.35,roughness:.38,clearcoat:1,clearcoatRoughness:.05});this.pm=pm;
  this.parts=[];const todoor=o=>{o.position.sub(this.dg.position);this.dg.add(o)};for(const s of [-1,1]){const h=new T.SphereGeometry(.12,16,12).scale(.95,.62,.55);this.parts.push({m:mk(h,pm,s*1.03,1.1,.72),side:s,l:V(s*1.03,1.1,.72),need:.16});const mb=mk(new T.BoxGeometry(.13,.03,.05),blk,s*.95,1.06,.72);if(s>0){todoor(this.parts[this.parts.length-1].m);todoor(mb)}
   if(!sedan){const r=mk(new T.CapsuleGeometry(.017,1.75,4,8).rotateX(Math.PI/2),blk,s*.6,1.6,-.62);r.scale.y=1.2}}
  const lip=z=>{const n=14,p=[],ix=[];for(let i=0;i<=n;i++){const x=(i/n-.5)*1.66,b=z-Math.sign(z)*Math.pow(Math.abs(x)/.83,3)*.3;for(const [y,o] of [[.41,.012],[.33,.05],[.25,.03],[.24,-.12]])p.push(x,y,b+Math.sign(z)*o)}for(let i=0;i<n;i++)for(let k=0;k<3;k++){const a=i*4+k;ix.push(a,a+4,a+1,a+1,a+4,a+5)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
  for(const z of [2.37,-2.37]){const l=lip(z);l.translate(0,0,-z);this.parts.push({m:mk(l,bm,0,0,z),l:V(0,.35,z),need:.2})}
  this.wh=[];for(let i=0;i<4;i++){const s=i%2?-1:1,w=wheel(),h=new T.Group;h.add(w);if(s<0)w.rotation.y=Math.PI;this.in.add(h);this.wh.push({h,w,s,x:s*WX,z:WZ[i>>1],y:WR,sp:0,a:0,on:0,slip:0,bend:0})}
  this.p=V();this.q=new T.Quaternion;this.v=V();this.w=V();this.thr=this.brk=this.str=this.hb=0;this.steer=0;this.sp=0;this.slip=0;this.scrape=0;this.dmg=0;this.hf=2.36;this.hr=2.36;this.fl=0;this.cool=0;this.up=V(0,1,0);this.fw=V(0,0,1)}
 setAt(x,z,yaw){this.p.set(x,heightAt(x,z)+COM+.05,z);this.q.setFromAxisAngle(a1.set(0,1,0),yaw);this.v.set(0,0,0);this.w.set(0,0,0);this.steer=this.thr=this.brk=this.str=this.hb=0;for(const k of this.wh)k.om=0;this.up.set(0,1,0);this.fw.set(0,0,1).applyQuaternion(this.q);this.sync()}
 lod(d){const f=d>32;if(f!==this.far){this.far=f;for(const k of this.wh){k.w.geometry=f?lowWheel():WG.one;k.w.castShadow=!f}for(const o of this.small)o.visible=!f}const far2=d>60;if(far2!==this.far2){this.far2=far2;for(const p of this.parts)p.m.visible=!p.off&&!far2}if(this.dmg>.02){this.lo.visible=false;this.shell.visible=true}else{this.lo.visible=f;this.shell.visible=!f}this.sb.visible=d<14;this.int.visible=d<11}
 setDoor(v){this.door=v;this.dm.value=v>.001?1:0;this.dms.visible=v>.001;this.dg.rotation.y=-1.12*v}
 setColor(c){this.mat.color.set(c);this.dmat.color.set(c);this.pm.color.set(c)}
 place(i,lat,dir){const r=road[(i+RN)%RN];this.p.set(r.x-r.tz*lat,r.h+COM+.05,r.z+r.tx*lat);const r2=road[(i+dir+RN)%RN];a1.set(r.tx*dir,(r2.h-r.h)/2.5,r.tz*dir).normalize();a2.set(0,1,0).cross(a1).normalize();a3.copy(a1).cross(a2);this.q.setFromRotationMatrix(new T.Matrix4().makeBasis(a2,a3,a1));this.v.set(0,0,0);this.w.set(0,0,0);this.sync()}
 repair(){const g=this.shell.geometry;g.attributes.position.array.set(this.base);g.attributes.normal.array.set(this.baseN);g.attributes.dmg.array.fill(0);for(const k of ['position','normal','dmg'])g.attributes[k].needsUpdate=true;this.dmg=0;this.hf=this.hr=2.36;this.u.dirt.value=0;this.far2=null;for(const p of this.parts){p.m.visible=true;p.off=0;p.hit=0}for(const w of this.wh){w.bend=0;w.off=0;w.h.visible=true}}
 upright(){this.fw.set(0,0,1).applyQuaternion(this.q);const y=Math.atan2(this.fw.x,this.fw.z);this.q.setFromAxisAngle(a1.set(0,1,0),y);this.p.y=heightAt(this.p.x,this.p.z)+COM+.6;this.v.set(0,0,0);this.w.set(0,0,0)}
 velAt(r,o){return o.copy(this.w).cross(r).add(this.v)}
 invI(t){q0.copy(this.q).conjugate();t.applyQuaternion(q0);t.x/=3700;t.y/=4100;t.z/=1050;return t.applyQuaternion(this.q)}
 impulse(r,j){this.v.addScaledVector(j,1/1950);this.w.add(this.invI(a6.copy(r).cross(j)))}
 effM(r,n){return 1/1950+this.invI(a5.copy(r).cross(n)).cross(r).dot(n)}
 // contact cu ceva fix; întoarce viteza de impact
 hit(pt,n,e=.1,mu=.45,ov=null,om=0){const r=pt.clone().sub(this.p),v=this.velAt(r,V());if(ov)v.sub(ov);const vn=v.dot(n);if(vn>=0)return 0;const j=-(1+e)*vn/(this.effM(r,n)+om);this.impulse(r,F.copy(n).multiplyScalar(j));this.lj=j;
  const t=v.addScaledVector(n,-vn),tl=t.length();if(tl>.05){t.multiplyScalar(1/tl);const jt=Math.min(mu*j,tl/this.effM(r,t));this.impulse(r,F.copy(t).multiplyScalar(-jt))}return -vn}
 crash(pt,n,sp,soft=1){ // deformează tabla în jurul punctului
  if(sp<2.6)return;const s=Math.min(.5,(sp-2.2)*.03*soft);q0.copy(this.q).conjugate();const l=pt.clone().sub(this.p).applyQuaternion(q0),d=n.clone().applyQuaternion(q0);l.y+=COM;l.y=clamp(l.y,.3,1.55);
  const g=this.shell.geometry,P=g.attributes.position,D=g.attributes.dmg,p=P.array,b=this.base,R=.5+s*1.5,sd=this.dmg*3.7;
  for(let i=0;i<p.length;i+=3){const dx=p[i]-l.x,dy=(p[i+1]-l.y)*.8,dz=p[i+2]-l.z,q=Math.sqrt(dx*dx+dy*dy+dz*dz);if(q>R)continue;let w=1-q/R;w=w*w*(3-2*w);const c=noise(b[i]*5+sd,b[i+2]*5+b[i+1]*4),k=s*w*(1+c*.75);p[i]+=d.x*k+c*s*w*.12;p[i+1]+=d.y*k+(b[i+1]>.8?.32:.05)*c*s*w;p[i+2]+=d.z*k+c*s*w*.12;
   let ex=p[i]-b[i],ey=p[i+1]-b[i+1],ez=p[i+2]-b[i+2],m=Math.sqrt(ex*ex+ey*ey+ez*ez);if(m>.66){m=.66/m;p[i]=b[i]+ex*m;p[i+1]=b[i+1]+ey*m;p[i+2]=b[i+2]+ez*m}D.array[i/3]=Math.min(1,D.array[i/3]+w*s*1.5)}
  P.needsUpdate=D.needsUpdate=true;g.computeVertexNormals();
  if(d.z<-.6)this.hf=Math.max(1.85,this.hf-s*.85);if(d.z>.6)this.hr=Math.max(1.85,this.hr-s*.85);
  this.dmg=Math.min(1,this.dmg+s*.62);
  for(const o of this.parts){const q=o.l.distanceTo(l);if(!o.off&&q<1.15){o.hit=(o.hit||0)+s;if(o.hit>o.need){o.off=1;o.m.visible=false;this.fx.debris(o.m,this.v,n)}}}
  for(const w of this.wh)if(Math.hypot(w.x-l.x,w.z-l.z)<1){w.bend=clamp(w.bend+s*.4,0,.28);if(!w.off&&w.bend>.17&&this.dmg>.4&&s>.2){w.off=1;w.h.visible=false;this.fx.debris(w.h,this.v,n)}}
  this.fx.crash(pt,n,sp,l.y>.95)}
 step(dt){this.cool-=dt;const {p,q,v,w,up,fw}=this;up.set(0,1,0).applyQuaternion(q);fw.set(0,0,1).applyQuaternion(q);const sp=v.dot(fw);this.sp=sp;
  const mx=.56/(1+Math.max(0,Math.abs(sp)-3)*.075);this.steer+=clamp(this.str*mx-this.steer,-dt*1.9,dt*1.9);
  F.set(0,-9.81*1950,0);TQ.set(0,0,0);const vl=v.length();const fT=V().copy(F).addScaledVector(v,-.42*vl-14).addScaledVector(up,-.35*vl*vl),tT=V();
  const pw=this.dmg>=1?0:1-.45*this.dmg;let ground=0;this.slip=0;
  for(let i=0;i<4;i++){const k=this.wh[i];a1.set(k.x,k.y=.10+WR-COM,k.z).applyQuaternion(q).add(p);const gx=a1.x,gz=a1.z,h=heightAt(gx,gz);normalAt(gx,gz,a2);const un=up.dot(a2);let L=un>.25?(a1.y-h)*a2.y/un-WR:9;const c=.22-L;k.on=0;k.slip=0;k.len=clamp(L,-.06,.22);k.c=k.off?0:clamp(c,0,.3);const drv=this.thr*Math.min(3400,74000/Math.max(3,Math.abs(sp)))*pw,om=k.om||0;
   if(c<=0||k.off){k.om=clamp(om+(drv-Math.sign(om)*Math.min(Math.abs(om)*40,this.brk*5200+30))*WR/1.6*dt,-130,130);k.sp=k.om;continue}k.on=1;ground++;const r=a3.set(gx,h,gz).sub(p);const vel=this.velAt(r,a4),vn=vel.dot(a2);let N=c*38000-vn*3900;if(c>.24)N+=(c-.24)*190000;N+=(k.c-(this.wh[i^1].c||0))*11000;N=clamp(N,0,42000);
   const f=V().copy(fw);if(i<2)f.applyAxisAngle(up,this.steer);if(k.bend)f.applyAxisAngle(up,k.bend*.25*k.s);f.addScaledVector(a2,-f.dot(a2)).normalize();const s=V().copy(a2).cross(f);
   const rl=Math.abs(roadAt(gx,gz).lat),mu=(rl<4.4?1.02:.68)*clamp(1.06-N*.000013,.72,1.06),vf=vel.dot(f),vs=vel.dot(s),cap=1950/4/dt*.55;
   let fx=drv;if(this.thr<0&&sp<-9)fx=0;const mN=mu*N;
   let bk=Math.min(this.brk*(i<2?6400:4200),mN*.96)+(i>1?this.hb*7500:0)+55+(rl>5?170:0);if(!this.thr&&!this.brk&&Math.abs(sp)<.6)bk+=1500;const dem=fx-Math.sign(vf)*Math.min(bk,Math.abs(vf)*cap);let sl=om*WR-vf,sld=0;if(Math.abs(dem)<=mN&&Math.abs(sl)<.8){fx=dem;k.om=vf/WR}else{sld=1;const s=Math.abs(sl)<.8?Math.sign(dem):Math.sign(sl);fx=s*.84*mN;if(s*vf<0)fx=s*Math.min(Math.abs(fx),Math.abs(vf)*cap);let o2=om+((drv-Math.sign(om)*bk)-fx)*WR/1.6*dt;if(om*o2<0&&!this.thr)o2=0;if((o2*WR-vf)*sl<0&&Math.abs(dem)<=mN)o2=vf/WR;k.om=clamp(o2,-130,130)}fx=clamp(fx,-mN,mN);const al=Math.atan2(vs,Math.abs(vf)+1.2);let my=Math.sqrt(Math.max(.04,1-(fx/mN)*(fx/mN)||.04))*mN;if(sld)my*=.5;
   let fy=-my*Math.sin(1.45*Math.atan(9.5*al));fy=clamp(fy,-Math.abs(vs)*cap,Math.abs(vs)*cap);
   k.slip=Math.max(Math.abs(vs)-1.6,sld?Math.abs(k.om*WR-vf)*.5-.6:0);k.gx=gx;k.gy=h;k.gz=gz;k.rl=rl;this.slip=Math.max(this.slip,k.slip);
   const W=V().copy(a2).multiplyScalar(N).addScaledVector(f,fx).addScaledVector(s,fy);fT.add(W);r.addScaledVector(up,.13);tT.add(a6.copy(r).cross(W));k.sp=k.om;
   if(rl>6&&Math.abs(sp)>5)this.u.dirt.value=Math.min(.75,this.u.dirt.value+dt*.006)}
  this.ground=ground;
  if(p.y-COM<WATER-.3){const d=Math.min(1.5,WATER-(p.y-COM));fT.addScaledVector(v,-1500*d);fT.y+=d*7000;tT.addScaledVector(w,-3000)}
  v.addScaledVector(fT,dt/1950);w.add(this.invI(tT).multiplyScalar(dt));w.multiplyScalar(1-dt*(ground?.6:.15));if(w.length()>9)w.setLength(9);
  p.addScaledVector(v,dt);const wl=w.length();if(wl>1e-5)q.premultiply(q0.setFromAxisAngle(a1.copy(w).multiplyScalar(1/wl),wl*dt)).normalize();
  this.scrape=0;
  for(const [x,y,z] of [[.85,.27,1],[-.85,.27,1],[.85,.27,-1],[-.85,.27,-1],[.9,.95,1],[-.9,.95,1],[.9,.95,-1],[-.9,.95,-1],[.6,1.6,.1],[-.6,1.6,.1],[.6,1.55,-.6],[-.6,1.55,-.6]]){const pt=V(x,y-COM,z*(z>0?this.hf-.12:this.hr-.12)).applyQuaternion(q).add(p),h=heightAt(pt.x,pt.z);
   if(pt.y<h){const n=normalAt(pt.x,pt.z,V()),i=this.hit(pt,n,.08,.5);p.addScaledVector(n,(h-pt.y)*.35);this.scrape=Math.max(this.scrape,vl);if(i>4&&this.cool<0){this.cool=.12;this.crash(pt,n,i,.8)}}
   else if(y<.5||y==.95){const r=roadAt(pt.x,pt.z),l=Math.abs(r.lat),s=r.lat>0?1:0;if(r.i>=0&&road[r.i].rail[s]==1&&l>4.95&&l<6&&pt.y<r.h+1.1&&pt.y>r.h-.6){const R=road[r.i],c=roadAt(p.x,p.z).lat,g=(Math.abs(c)<5?-1:1)*(s?1:-1),n=V(-R.tz*g,0,R.tx*g),i=this.hit(pt,n,.12,.18);p.addScaledVector(n,(Math.abs(c)<5?l-4.95:6-l)*.3);if(vl>4&&i>.2)this.fx.sparks(pt,this.v,3);this.scrape=Math.max(this.scrape,vl);if(i>3&&this.cool<0){this.cool=.12;this.crash(pt,n,i*.9);this.fx.rail(pt,n,i);if(i>12)for(let k=-2;k<3;k++)road[(road.indexOf(R)+k+RN)%RN].rail[s]=2}}}}
 }
 solid(o){ // copac / stâncă: cilindru vertical
  const dx=o.x-this.p.x,dz=o.z-this.p.z;if(o.r<0||dx*dx+dz*dz>(2.7+o.r)**2)return;if(this.p.y-COM>o.y+o.s*10)return;q0.copy(this.q).conjugate();const l=V(dx,0,dz).applyQuaternion(q0),c=V(clamp(l.x,-.95,.95),0,clamp(l.z,-this.hr,this.hf));let n=V(c.x-l.x,0,c.z-l.z),d=n.length();
  if(d>=o.r)return;if(d<1e-4){const px=.95-Math.abs(l.x),pz=(l.z>0?this.hf-l.z:this.hr+l.z);if(px<pz){n.set(-Math.sign(l.x),0,0);d=-px}else{n.set(0,0,-Math.sign(l.z));d=-pz}}else n.multiplyScalar(1/d);
  const pt=c.clone();pt.y=.62-COM;pt.applyQuaternion(this.q).add(this.p);n.applyQuaternion(this.q);n.y=0;n.normalize();const i=this.hit(pt,n,.08,.3);this.p.addScaledVector(n,Math.min(.25,(o.r-d)*.5));if(i>2.6){this.crash(pt,n,i,1.15);if(o.tree&&i>13+o.s*4){o.r=-1;this.v.addScaledVector(n,-i*.45);this.fx.tree(o,n,i)}return i}}
 sync(){this.g.position.copy(this.p);this.g.quaternion.copy(this.q)}
 anim(dt){this.sync();this.stw.w.rotation.z=this.steer*2.2*1;this.u.brk.value=this.brk>.05&&this.dmg<1?1:0;for(let i=0;i<4;i++){const k=this.wh[i],y=.10+WR-(k.len??.1);k.vy=lerp(k.vy??y,y,Math.min(1,dt*30));k.h.position.set(k.x,k.vy,k.z);k.h.rotation.set(0,(i<2?this.steer:0),-k.s*k.bend,'YXZ');k.a+=(k.on?k.sp:k.sp*.99)*dt;k.w.rotation.x=(k.s<0?-1:1)*(k.a%6.28318)}}
}
const cA=[1.45,0,-1.45];
export function carCar(A,B){if(A.p.distanceToSquared(B.p)>36)return;let best=0,bn,bp;for(const x of cA)for(const y of cA){const a=V(0,.2,x).applyQuaternion(A.q).add(A.p),b=V(0,.2,y).applyQuaternion(B.q).add(B.p),n=a.clone().sub(b),d=n.length();if(1.88-d>best){best=1.88-d;bn=n.multiplyScalar(1/d);bp=a.add(b).multiplyScalar(.5)}}
 if(!best)return;const rb=bp.clone().sub(B.p),ov=B.velAt(rb,V()),i=A.hit(bp,bn,.12,.3,ov,B.effM(rb,bn));if(i){B.impulse(rb,bn.clone().multiplyScalar(-A.lj));if(i>2.6){A.crash(bp,bn,i*.75);B.crash(bp,bn.clone().negate(),i*.75)}}A.p.addScaledVector(bn,best*.25);B.p.addScaledVector(bn,-best*.25);return i}
