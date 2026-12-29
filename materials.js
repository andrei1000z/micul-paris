// Materiale fotografiate (Poly Haven, CC0) ținute în două texturi stratificate, plus fațadele și solul.
// Straturi: 0 tencuială, 1 panou de beton, 2 piatră tăiată, 3 ardezie, 4 țiglă, 5 pavele de granit, 6 dale, 7–8 asfalt, 9 iarbă, 10 pavele de beton
import * as T from 'three';
export const LAYERS=11;
export const U={night:{value:0},det:{value:null},sun:{value:new T.Vector3(.4,.7,.3)},mA:{value:null},mN:{value:null},shopA:{value:new T.Vector4},shopB:{value:new T.Vector3},metA:{value:new T.Vector4},metB:{value:new T.Vector3}};
export async function loadMaterials(mob,tick){const S=mob?512:1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});
 const A=new Uint8Array(S*S*4*LAYERS),N=new Uint8Array(S*S*4*LAYERS),load=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>j(new Error('Lipsește textura '+u));i.src=u});
 const nr=i=>String(i).padStart(2,'0');let k=0;
 await Promise.all([...Array(LAYERS)].map(async(_,i)=>{for(const [B,s] of [[A,''],[N,'n']]){const im=await load(`m${nr(i)}${s}.jpg`);x.setTransform(1,0,0,-1,0,S);x.drawImage(im,0,0,S,S);B.set(x.getImageData(0,0,S,S).data,i*S*S*4)}if(++k%6==0)await tick()}));
 const mk=(d,srgb)=>{const t=new T.DataArrayTexture(d,S,S,LAYERS);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=mob?4:12;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
 U.mA.value=mk(A,1);U.mN.value=mk(N,0)}

const COMMON=`uniform highp sampler2DArray mA,mN;uniform sampler2D det;
 vec3 tA(vec2 p,float l){return texture(mA,vec3(p,l)).rgb;}
 vec3 tN(vec2 p,float l){return texture(mN,vec3(p,l)).rgb;}\n`;
const share=s=>Object.assign(s.uniforms,{night:U.night,det:U.det,sunD:U.sun,shopA:U.shopA,shopB:U.shopB,metA:U.metA,metB:U.metB,mA:U.mA,mN:U.mN});

export function facadeMat(){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,envMapIntensity:1});
 m.onBeforeCompile=s=>{share(s);s.vertexShader='attribute vec4 fa;flat varying vec4 vf;varying vec2 vm;varying vec3 vw;flat varying vec3 fn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvf=fa;vm=uv;vw=position;fn=normal;');
 s.fragmentShader='flat varying vec4 vf;varying vec2 vm;varying vec3 vw;flat varying vec3 fn;uniform float night;uniform vec3 sunD,shopB;uniform vec4 shopA;\n'+COMMON+`
 float gR,gS;vec3 gE,gN,TT,NN,VT,ST;bool rough;
 float h2(vec2 p){p=fract(p*vec2(.1031,.1030)+.13);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.7);}
 float bx(vec2 p,vec2 c,vec2 h){vec2 w=fwidth(p)*.7+1e-4,q=abs(p-c)-h;return (1.-smoothstep(-w.x,w.x,q.x))*(1.-smoothstep(-w.y,w.y,q.y));}
 float bw(vec2 p,vec2 c,vec2 h,vec2 w){vec2 q=abs(p-c)-h;return (1.-smoothstep(-w.x,w.x,q.x))*(1.-smoothstep(-w.y,w.y,q.y));}
 float sq(float a){return a*a;}
 // perete: textură reală, colorată, plus murdărie
 vec3 wall(vec3 c,float l,float sc,float dirt){vec2 p=vec2(dot(vw,TT),vw.y);if(abs(NN.y)>.5)p=vw.xz;vec2 q=p/sc;vec3 t=tA(q,l),n=tN(q,l);gN=vec3((n.xy*2.-1.)*(l==2.?1.1:.9),1.);gR=mix(.72,1.,n.z);
  vec4 a=texture2D(det,p*.017+.3),b=texture2D(det,vec2(p.x*.31,p.y*.021)),e=texture2D(det,p*.09);vec3 o=c*t/.216;o*=.80+.36*a.r;
  float st=smoothstep(.5,.78,b.g)*(.45+.55*e.r);o=mix(o,o*vec3(.50,.47,.43),clamp(st*dirt,0.,.85));o=mix(o,o*vec3(.62,.59,.55),smoothstep(2.2,0.,vw.y)*.55*dirt*step(abs(NN.y),.5));return o;}
 // încăperea din spatele geamului
 vec3 room(vec2 q,vec2 hs,float id,float dep){vec3 d=VT;vec2 e=vec2(max(hs.x,1.5),1.35);vec3 tt=vec3(((d.x>0.?1.:-1.)*e.x-q.x)/(abs(d.x)<1e-3?1e-3:d.x),((d.y>0.?1.:-1.)*e.y-q.y)/(abs(d.y)<1e-3?1e-3:d.y),dep/d.z);float t=min(tt.x,min(tt.y,tt.z));vec3 h=vec3(q,0.)+d*t;
  vec3 w=mix(vec3(.42,.36,.28),vec3(.30,.33,.34),fract(id*7.3));w=mix(w,vec3(.45,.27,.18),step(.8,fract(id*3.1)));vec3 c=w;if(t==tt.y)c=d.y>0.?vec3(.55):vec3(.16,.10,.06);else if(t==tt.z){c*=.85;vec2 f=vec2(h.x*.9+id*9.,h.y*1.1);c=mix(c,vec3(.10,.07,.05)+.12*h2(floor(f*vec2(1.,1.4))+id),step(.45,h2(floor(f*.7)+id*3.)));}
  return c*mix(1.,.35,clamp(h.z/dep,0.,1.));}
 vec3 glass(vec2 q,vec2 hs,vec2 id,float sd,float shop){float k=h2(id+sd*3.1),r=h2(id.yx+sd*7.7+.3),on=step(shop>.5?.25:.55,r);gR=.05;gN=vec3((vec2(k,r)-.5)*.035,1.);
  vec3 rr=reflect(vec3(VT.xy,VT.z),vec3(0.,0.,-1.));float sky=smoothstep(.16,.55,rr.y+.12*(texture2D(det,vec2(rr.x*.9+vw.x*.02,sd)).g-.5));gS=mix(.14,.85,sky);
  vec3 in_=room(q,hs,fract(k*13.+sd),shop>.5?4.5:3.2);vec3 c=in_*(shop>.5?.55:.13);
  if(shop<.5){float cu=step(.38,k);float fold=.75+.25*sin(q.x*46.+k*20.);float cov=max(step(.62,abs(q.x)/hs.x),step(.7,k)*step(q.y,hs.y*(.9-1.5*fract(k*5.))));cov=max(cov,step(.86,k));vec3 cc=mix(vec3(.62,.59,.52),mix(vec3(.45,.36,.24),vec3(.55,.55,.53),fract(k*9.)),.6);c=mix(c,cc*fold*.30,cu*cov);in_=mix(in_,cc*fold,cu*cov*.8);}
  vec3 lc=mix(vec3(1.,.66,.34),vec3(.82,.9,1.),step(.82,k));gE=in_*lc*on*(shop>.5?.16+night*1.15:night*2.1);return c;}
 // deschidere săpată în perete: întoarce 1 dacă raza ajunge pe planul din spate (punctul q), altfel culoarea glafului
 float dig(vec2 p,vec2 c,vec2 hs,float dp,vec3 col,out vec2 q,out vec3 rv,out float sh){vec2 a=p-c;q=a+VT.xy/VT.z*dp;vec2 w=fwidth(p);rv=col;sh=1.;
  if(ST.z>.02){vec2 l=q+ST.xy/ST.z*dp;vec2 e=vec2(.03)+w;sh=mix(.34,1.,(1.-smoothstep(-e.x,e.x,abs(l.x)-hs.x))*(1.-smoothstep(-e.y,e.y,abs(l.y)-hs.y)));}
  vec2 o=abs(q)-hs;if(max(o.x,o.y)<0.)return 1.;
  float tx=abs(VT.x)<1e-4?1e4:(sign(VT.x)*hs.x-a.x)/VT.x,ty=abs(VT.y)<1e-4?1e4:(sign(VT.y)*hs.y-a.y)/VT.y,t=min(tx,ty),z=t*VT.z/dp;float f=ty<tx?(VT.y>0.?.42:1.05):.72;rv=col*f*(1.-.35*z);q=clamp(q,-hs,hs);return 0.;}
 vec3 mixo(vec3 wallc,vec3 inn,float w,vec3 wn,float wr){gE*=w;gR=mix(wr,gR,w);gS=mix(1.,gS,w);gN=normalize(mix(wn,gN,w));return mix(wallc,inn,w);}
 // geam cu toc, la adâncime
 vec3 window(vec2 p,vec2 c,vec2 hs,float dp,vec3 wc,vec3 fr,float cols,float tr,vec2 id,float sd,vec3 wn,float wr){float w=bx(p,c,hs);if(w<.004)return wc;vec2 fw=fwidth(p)*.7+1e-4;vec2 q;vec3 rv;float sh;float ok=dig(p,c,hs,dp,wc*1.02,q,rv,sh);vec3 o=rv;if(ok<.5){gE=vec3(0.);gR=.9;gS=1.;gN=vec3(0.,0.,1.);}
  else{float cw=hs.x*2./cols;float fm=max(1.-bw(q,vec2(0.),hs-.07,fw),bw(vec2(mod(q.x+hs.x+cw*.5,cw)-cw*.5,0.),vec2(0.),vec2(.045,1.),fw));fm=max(fm,bw(q,vec2(0.,tr),vec2(9.,.04),fw));vec3 g=glass(q,hs,id,sd,0.);o=mix(g,fr,fm);gE*=1.-fm;gR=mix(gR,.55,fm);gS=mix(gS,1.,fm);o*=sh;}
  return mixo(wc,o,w,wn,wr);}
 vec3 facade(vec3 c){float st=floor(vf.x+.01),fr=1.-step(.25,fract(vf.x+.01)),sd=floor(vf.y*8.+.5)/8.,H=vf.z,W=vf.w,u=vm.x,v=vm.y;gR=.88;gS=1.;gE=vec3(0.);gN=vec3(0.,0.,1.);
  if(st>9.5){float l=st>10.5?4.:3.;vec2 q=vec2(dot(vw,TT),vw.y*1.25)/(st>10.5?1.7:2.2);vec3 t=tA(q,l),n=tN(q,l);gN=vec3((n.xy*2.-1.),1.);gR=n.z;vec4 a=texture2D(det,vw.xz*.05);return st>10.5?t*mix(.65,1.,a.r)*.85:c*t/.216*(.8+.3*a.r);}
  if(st>8.5)return wall(c,0.,3.2,.55);
  float type=fract(sd*3.7);// varianta clădirii
  float gf=st==5.?.6:4.3,fh=st==1.?3.7:st==3.?3.5:st==4.?3.3:3.,bay=st==1.?2.7:st==0.?3.2:st==2.?3.6:st==3.?1.6:3.1;
  float n=max(1.,floor(W/bay)),bw_=W/n,ix=floor(u/bw_),x=(fract(u/bw_)-.5)*bw_,nf=max(1.,floor((H-gf-.6)/fh)),yy=v-gf;fh=(H-gf-.6)/nf;float iy=floor(yy/fh),y=(fract(yy/fh)-.5)*fh;vec2 p=vec2(x,y),id=vec2(ix,iy);
  float dirt=st==2.?.95:st==0.?.9:st==3.?.2:.62;vec3 wc=st==2.?wall(c,1.,4.6,dirt):st==4.||st==0.&&type<.5?wall(c,2.,2.6,dirt):wall(c,0.,3.4,dirt);vec3 wn=gN;float wr=gR;gS=1.;
  float far=smoothstep(.10,.5,max(fwidth(u),fwidth(v)));
  if(v<gf){ // parter
   if(st==5.||fr<.5){wc*=.80;wc*=1.-.35*step(v,.55);return wc;}
   bool cl=st==1.||st==4.;vec3 ba=cl?wc*(.62+.38*smoothstep(0.,.05,abs(fract(v/.52)-.5)-.0)):mix(vec3(.10,.095,.09),wc*.55,step(.5,type));if(cl){float jx=fract(v/.52);ba=wc*(jx<.07?.55:1.);}
   vec2 hs=vec2(bw_*.5-(cl?.42:.16),1.52),cc=vec2(0.,1.78);vec2 a=vec2(x,v);float w=bx(a,cc,hs);if(cl)w*=1.-smoothstep(-.02,.02,length(vec2(x,max(0.,v-cc.y-hs.y+hs.x*.55)*1.0/.55))-hs.x);
   if(w<.004)return ba;vec2 fwp=fwidth(a)*.7+1e-4;vec2 q;vec3 rv;float sh;float ok=dig(a,cc,hs,.42,ba,q,rv,sh);vec3 o=rv;if(ok>.5){float dr=step(.72,h2(vec2(ix,sd)));float fm=max(1.-bw(q,vec2(0.),hs-.06,fwp),max(bw(q,vec2(0.),vec2(.04,9.),fwp),bw(q,vec2(0.,.85),vec2(9.,.045),fwp)));fm=max(fm,(1.-dr)*bw(q,vec2(0.,-hs.y+.2),vec2(9.,.22),fwp));
     float open=step(.16,h2(vec2(floor(ix/2.),sd*2.)));vec3 g=glass(q,hs,vec2(floor(ix/2.),3.),sd,1.);{vec2 ps=vec2(q.x*1.25+.5*floor(q.y*.95),q.y*.95);vec2 pi_=floor(ps),pf=fract(ps)-.5;float pk=h2(pi_+sd*4.+ix);float po=step(.84,pk)*step(abs(pf.x),.27)*step(abs(pf.y),.36)*step(-.9,q.y);vec3 pc=mix(vec3(.62,.10,.07),mix(vec3(.75,.62,.12),vec3(.70,.70,.66),step(.5,fract(pk*31.))),step(.35,fract(pk*17.)));{float ln=floor(pf.y*22.),tx=step(.35,fract(pf.y*22.))*step(abs(pf.x),.10+.14*h2(vec2(ln,pk)))*step(pf.y,.12);pc=mix(pc,vec3(.10,.09,.08),tx*.7);pc=mix(pc,vec3(.80,.78,.70),step(.17,pf.y)*step(pf.y,.29)*step(abs(pf.x),.20));}g=mix(g,pc*.8,po);gE*=1.-po*.7;gS=mix(gS,.5,po);}vec3 ro=vec3(.34,.33,.32)*(.75+.25*step(.25,fract(q.y*9.)));ro*=.75+.4*texture2D(det,q*.21+sd).g;if(open<.5){g=ro;gE=vec3(0.);gR=.6;gS=1.;gN=vec3(0.,0.,1.);}
     vec3 fc=mix(vec3(.05),vec3(.55,.54,.52),step(.6,fract(sd*5.1)));o=mix(g,fc,fm*open);gE*=1.-fm;gR=mix(gR,.5,fm);gS=mix(gS,1.,fm);o*=sh;}else{gE=vec3(0.);gR=.9;gS=1.;gN=vec3(0.,0.,1.);}
   return mixo(ba,o,w,wn,wr);}
  if(iy>=nf)return wc*(1.-.4*bx(vec2(0.,yy),vec2(0.,nf*fh+.06),vec2(1.,.07)));
  if(st==3.){vec2 hs=vec2(bw_*.5-.03,fh*.5-.05);float w=bx(p,vec2(0.),hs);vec3 g=glass(p,hs*vec2(2.,1.),vec2(floor(ix/3.),iy),sd,0.);g*=.7;gS*=1.25;float sp=step(fh*.26,-y);g=mix(g,c*.16,sp);if(sp>.5)gE=vec3(0.);gE*=.7;return mixo(vec3(.13,.135,.14),g,w,vec3(0.,0.,1.),.4);}
  vec3 pvc=vec3(.78,.78,.76),wood=vec3(.20,.12,.07);
  if(st==2.){ // bloc: panouri mari, loggii închise fiecare altfel
   float jn=max(bx(vec2(abs(x)-bw_*.5,0.),vec2(0.),vec2(.022,1.)),bx(vec2(0.,abs(y)-fh*.5),vec2(0.),vec2(1.,.022)));wc*=1.-.5*jn;
   float bal=step(.42,h2(vec2(ix,sd))),k=h2(id*1.7+sd),t=h2(id+sd*1.3);if(bal<.5)return window(p,vec2(0.,.12),vec2(.78,.70),.16,wc,t<.62?pvc:wood,2.,.32,id,sd,wn,wr);
   float hw=bw_*.5-.12;vec3 pc=wc*.92;if(t<.16)pc=vec3(.34,.24,.15)*(.7+.3*step(.12,fract(x*4.)));else if(t<.28)pc=vec3(.36,.42,.44)*(.75+.25*step(.2,fract(x*7.)));else if(t<.36)pc=vec3(.45,.42,.34)*(.75+.25*step(.2,fract(x*7.)));else if(t<.42)pc=vec3(.18,.30,.24);
   float par=bx(p,vec2(0.,-fh*.5+.62),vec2(hw,.50));wc=mix(wc,mix(pc,wc,.12),par);wc*=1.-.45*bx(p,vec2(0.,-fh*.5+1.14),vec2(hw+.03,.025));
   vec2 cc=vec2(0.,.36),hs=vec2(hw,fh*.5-.50);if(k<.66)return window(p,cc,hs,.06,wc,k<.36?pvc:k<.5?vec3(.42,.43,.43):wood,k<.3?4.:3.,.38,id,sd,wn,wr);
   // loggie rămasă deschisă
   float w=bx(p,cc,hs);vec2 q;vec3 rv;float sh;float ok=dig(p,cc,hs,1.15,wc*.8,q,rv,sh);if(w<.004)return wc;vec3 o=rv;gE=vec3(0.);gR=.9;gS=1.;if(ok>.5){vec3 bk=wc*.62;float dw=bx(q,vec2(-hs.x*.35,-.1),vec2(.72,hs.y));vec3 g=glass(q,hs,id,sd,0.)*.6;float fm=max(bx(q,vec2(-hs.x*.35,0.),vec2(.04,9.)),bx(q,vec2(0.,.35),vec2(9.,.035)));g=mix(g,pvc*.6,fm);gE*=dw*(1.-fm);gS=mix(1.,gS*.5,dw);gR=mix(.9,gR,dw*(1.-fm));o=mix(bk,g,dw)*sh;}
   // rufe la uscat
   float ru=step(.55,h2(id+sd*9.))*bx(p,vec2(0.,cc.y+hs.y-.42),vec2(hw*.8,.30))*step(.22,fract(x*1.9));vec3 rc=mix(vec3(.75,.74,.7),vec3(.25,.33,.5),h2(vec2(floor(x*1.9),iy)));o=mix(o,rc*mix(.5,.9,sh),ru);return mixo(wc,o,w,wn,wr);}
  if(st==0.){ // Magheru: loggii orizontale adânci sau ferestre regulate
   if(type<.45&&fr>.5){float ed=1.1,hw=W*.5-ed;vec2 a=vec2(u-W*.5,y),cc=vec2(0.,.30),hs=vec2(hw,fh*.5-.52);float w=bx(a,cc,hs);wc*=1.-.42*smoothstep(.16,0.,cc.y-hs.y-y)*step(y,cc.y-hs.y)*0.;wc=mix(wc,wc*1.10,bx(a,vec2(0.,cc.y-hs.y-.05),vec2(hw+.05,.05)));if(w<.004)return wc;
    float gl=step(.68,h2(vec2(floor(ix/1.),iy)+sd*1.9));if(gl>.5)return window(vec2(x,y),cc,vec2(bw_*.5-.02,hs.y),.07,wc,h2(id+sd)<.5?pvc:vec3(.36,.30,.24),4.,.30,id,sd,wn,wr);
    vec2 q;vec3 rv;float sh;float ok=dig(a,cc,hs,1.35,wc*.85,q,rv,sh);vec3 o=rv;gE=vec3(0.);gR=.9;gS=1.;if(ok>.5){vec2 b=vec2((fract((q.x+W*.5)/bw_)-.5)*bw_,q.y);vec2 bi=vec2(floor((q.x+W*.5)/bw_),iy);vec3 bk=wc*.60;float dw=bw(b,vec2(0.,-.1),vec2(1.05,hs.y-.12),fwidth(a)+1e-3);vec3 g=glass(b,vec2(1.05,hs.y),bi,sd,0.)*.7;float fm=max(bw(vec2(mod(b.x+1.05,.7)-.35,0.),vec2(.35,0.),vec2(.05,1.),fwidth(a)+1e-3),bw(b,vec2(0.,.42),vec2(9.,.04),fwidth(a)+1e-3));g=mix(g,h2(bi+sd)<.5?pvc*.6:wood,fm);gE*=dw*(1.-fm);gS=mix(1.,gS*.5,dw);gR=mix(.9,gR,dw*(1.-fm));o=mix(bk,g,dw)*sh;o*=mix(1.,.55,smoothstep(hs.y-.7,hs.y,q.y));}
    float sepa=bx(vec2(abs(fract(ix*.5)-.25)*0.+x,0.),vec2(bw_*.5,0.),vec2(.07,1.))*step(.5,mod(ix,2.));o=mix(o,wc*.8,sepa);return mixo(wc,o,w,wn,wr);}
   vec2 hs=vec2(min(bw_*.5-.55,1.05),.80);float sill=bx(p,vec2(0.,-.70),vec2(hs.x+.12,.055));wc=mix(wc,wc*1.16,sill);wc*=1.-.42*smoothstep(.55,0.,-(y+.76))*step(y,-.755)*step(abs(x),hs.x+.05)*(.4+.6*texture2D(det,vec2(vw.x+vw.z,vw.y*.1)*.9).g);return window(p,vec2(0.,.14),hs,.20,wc,h2(id*1.3+sd)<.55?pvc*.9:wood,hs.x>.8?3.:2.,.40,id,sd,wn,wr);}
  // clasic: ferestre înalte, ancadramente, frontoane, brâuri
  float ph=min(1.18,fh*.5-.42);vec2 hs=vec2(.56,ph),cc=vec2(0.,-.05);float ar=st==4.&&iy>nf-1.5?1.:0.;
  float fm=bx(p,vec2(0.,-.03),hs+.17);wc=mix(wc,wc*1.13,fm);wc*=1.-.30*fm*(1.-bx(p,vec2(0.,-.03),hs+.13));float pd=bx(p,vec2(0.,ph+.25),vec2(.88,.08));float tri=step(abs(x)*.42+(y-ph-.33),.32)*step(ph+.33,y)*step(abs(x),.82);if(mod(iy,2.)<.5&&st==1.){pd=max(pd,tri);}wc=mix(wc,wc*1.18,pd);
  wc*=1.-.48*smoothstep(.24,0.,ph+.17-y)*step(y,ph+.17)*step(abs(x),.88)*step(ph-.05,y);float bd=bx(vec2(0.,abs(y)-fh*.5),vec2(0.),vec2(1.,.10));wc=mix(wc,wc*1.10,bd);wc*=1.-.45*bx(vec2(0.,y+fh*.5-.13),vec2(0.),vec2(1.,.025));
  if(st==1.){float pil=bx(vec2(abs(x)-bw_*.5,0.),vec2(0.),vec2(.20,1.));wc=mix(wc,wc*1.08,pil);wc*=1.-.30*bx(vec2(abs(abs(x)-bw_*.5)-.21,0.),vec2(0.),vec2(.018,1.));}
  vec3 o=window(p,cc,hs,.30,wc,type<.6?vec3(.60,.57,.50):wood*1.3,2.,ph*.36,id,sd,wn,wr);
  float ra=bx(p,vec2(0.,-ph*.70),vec2(.72,.32))*step(.5,h2(vec2(iy,sd)));float bars=max(bx(vec2(mod(x+9.,.13)-.065,0.),vec2(0.),vec2(.014,1.)),max(bx(p,vec2(0.,-ph*.70+.30),vec2(9.,.025)),bx(p,vec2(0.,-ph*.70-.28),vec2(9.,.02))));o=mix(o,vec3(.018),ra*bars);gE*=1.-ra*bars;return o;}
 `+s.fragmentShader.replace('#include <color_fragment>',`if(shopB.z>.5&&vw.y<shopB.y&&vf.x<8.5){vec2 o=vw.xz-shopA.xy;if(abs(dot(o,shopA.zw))<shopB.x&&abs(-o.x*shopA.w+o.y*shopA.z)<.15)discard;}NN=normalize(fn);if(vf.x>9.5&&abs(NN.y)<.5)NN=normalize(cross(dFdx(vw),dFdy(vw)));vec3 up=vec3(0.,1.,0.);TT=abs(NN.y)>.9?vec3(1.,0.,0.):normalize(cross(up,NN));vec3 vd=normalize(vw-cameraPosition);VT=vec3(dot(vd,TT),vd.y,max(.06,-dot(vd,NN)));ST=vec3(dot(sunD,TT),sunD.y,dot(sunD,NN));diffuseColor.rgb=facade(vColor.rgb);gE=max(gE,0.);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gR,.04,1.);')
  .replace('#include <normal_fragment_maps>','{float k=1./(1.+length(vViewPosition)*.012);vec3 b=cross(NN,TT);normal=normalize((viewMatrix*vec4(TT*gN.x*k+b*gN.y*k+NN*max(gN.z,.3),0.)).xyz);}')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=gS;material.specularF90*=gS;')
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;')};
 return m}

// Solul: carosabil, bordură, trotuar pe trei feluri, parcuri și curți
export function groundMat(field,parks,ka){const NP=parks.length,m=new T.MeshStandardMaterial({roughness:.9});
 m.onBeforeCompile=s=>{share(s);Object.assign(s.uniforms,{sd:{value:field.tex},ct:field.center,pk:{value:parks},ka:{value:ka}});s.vertexShader='varying vec2 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position.xz;');
 s.fragmentShader='varying vec2 wp;uniform sampler2D sd;uniform vec4 pk['+NP+'],ka;uniform vec3 ct,metB;uniform vec4 metA;float gR;vec3 gN;\n'+COMMON+`
  float sg(vec2 p,vec2 a,vec2 b){vec2 q=b-a;return length(p-a-q*clamp(dot(p-a,q)/dot(q,q),0.,1.));}
  void lay(inout vec3 c,inout vec3 n,vec2 p,float l,float s,vec3 t,float k){vec3 a=tA(p/s,l)*t,b=tN(p/s,l);b=vec3(b.xy*2.-1.,b.z);c=mix(c,a,k);n=mix(n,b,k);}\n`+s.fragmentShader.replace('#include <color_fragment>',`if(metB.z>.5){vec2 o=wp-metA.xy;float a=dot(o,metA.zw);if(a>0.&&a<metB.x&&abs(-o.x*metA.w+o.y*metA.z)<metB.y)discard;}vec2 q=abs(wp-ct.xy);float d=texture2D(sd,wp/${field.size}.).r;if(max(q.x,q.y)>ct.z)d=24.;
  vec4 a=texture2D(det,wp*.021),b=texture2D(det,wp*.23),e=texture2D(det,wp*.006),f=texture2D(det,wp*.0023+.17),h=texture2D(det,wp*.063+.5);float w=fwidth(d)+.012;vec2 r1=mat2(.8,.6,-.6,.8)*wp;
  // asfalt: crăpat, cu petice mai noi și pete de ulei
  vec3 as=vec3(0.),an=vec3(0.,0.,.8);lay(as,an,wp,7.,5.5,vec3(.84,.83,.82),1.);lay(as,an,r1,7.,7.3,vec3(.78,.77,.76),smoothstep(.42,.58,a.g));float pt=smoothstep(.605,.615,texture2D(det,wp*.013+.4).a);lay(as,an,wp,8.,3.4,vec3(.24,.24,.25),pt);as*=.78+.42*e.r;as*=1.-.35*smoothstep(.62,.8,h.g);an.z*=mix(1.,.72,smoothstep(.6,.8,h.g));
  // trotuar: pavele de granit în centru, dale, pavele de beton spre cartiere
  vec3 pv=vec3(0.),pn=vec3(0.,0.,.9);float cen=length(wp-vec2(120.,60.)),z1=smoothstep(.49,.50,f.r),z2=smoothstep(.51,.52,f.a)*smoothstep(500.,620.,cen);lay(pv,pn,wp,5.,2.3,vec3(1.20,1.19,1.17),1.);lay(pv,pn,wp,6.,2.8,vec3(1.10,1.10,1.09),z1);lay(pv,pn,wp,10.,2.0,vec3(1.28,1.27,1.25),z2);
  float ap=smoothstep(.60,.605,texture2D(det,wp*.011+.7).r);lay(pv,pn,wp,8.,3.,vec3(.42,.42,.43),ap);pv*=.74+.46*a.a;pv*=1.-.38*smoothstep(.58,.8,b.g)*smoothstep(.45,.7,h.r);pv*=1.-.25*smoothstep(1.2,.2,d);
  float g=0.,inp=0.;for(int i=0;i<${NP};i++){vec4 k=pk[i];float pp=length((wp-k.xy)/k.zw);if(pp<1.){inp=step(pp,.985);float path=min(abs(pp-.72)*k.w,min(abs(wp.x-k.x+sin(wp.y*.05)*12.),abs(wp.y-k.y-k.w*.34+sin(wp.x*.04)*9.)));g=(1.-smoothstep(.985,1.,pp))*smoothstep(1.6,1.8,path);}}
  float kd=sg(wp,ka.xy,ka.zw),path=kd>9.?abs(kd-34.+sin(wp.y*.03)*8.):9.;g=max(g,(1.-smoothstep(68.,70.,kd))*smoothstep(1000.,1012.,wp.y)*smoothstep(4.3,4.6,d)*smoothstep(1.6,1.8,path));
  float yard=smoothstep(12.,13.,d)*(1.-g)*smoothstep(.42,.47,e.a);vec3 gc=vec3(0.),gn=vec3(0.,0.,.9);lay(gc,gn,wp,9.,2.4,vec3(.42,.58,.26),1.);lay(gc,gn,r1,9.,5.1,vec3(.38,.54,.25),.5);gc*=.65+.7*a.r;gc=mix(gc,vec3(.16,.12,.075)*(.7+.6*b.r),smoothstep(.62,.72,h.a)*.8);
  vec3 gv=vec3(.34,.30,.24)*(.75+.4*b.g);vec3 col=mix(pv,gc,max(g,yard)),nn=mix(pn,gn,max(g,yard));if(inp>.5||kd<68.&&wp.y>1012.&&d>4.6){col=mix(gv,gc,g);nn=mix(vec3(0.,0.,.95),gn,g);}
  // bordură de beton: fața spre stradă în umbră, muchia deschisă, rosturi la un metru
  float cb=smoothstep(-w,w,d)*(1.-smoothstep(.26-w,.26+w,d));vec2 cw=wp/1.;float jt=smoothstep(.035,.0,min(abs(fract(cw.x)-.5),abs(fract(cw.y)-.5)))*.0;vec3 cc=tA(wp/1.9,8.)*vec3(1.12,1.11,1.08)*(.75+.4*b.r);cc*=mix(.45,1.,smoothstep(.02,.09,d));col=mix(col,cc*(1.-jt),cb);nn=mix(nn,vec3(0.,0.,.85),cb);
  float rd=1.-smoothstep(-w,w,d);as*=1.-.5*smoothstep(-.65,-.05,d)*(.5+.5*b.r);col=mix(col,as,rd);nn=mix(nn,an,rd);gN=nn;gR=clamp(nn.z,.35,1.);diffuseColor.rgb=col;`)
  .replace('#include <normal_fragment_maps>','{float k=1.1/(1.+length(vViewPosition)*.03);normal=normalize((viewMatrix*vec4(gN.x*k,1.,gN.y*k,0.)).xyz);}').replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;')};
 return m}
