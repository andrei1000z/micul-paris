// Cer cu nori, trei momente ale zilei
import * as T from 'three';
export const TIMES=[
 {n:'Apus',h:'19:40',sun:[.80,.30,-.55],sc:0xffc894,si:5.0,hor:[.86,.60,.42],zen:[.13,.24,.47],cl:[1.15,.78,.56],cs:[.36,.33,.40],fog:0xa8978c,fd:.0009,night:.55,env:1,hemi:.7,hc:0xc9b8b4,hg:0x7a6656},
 {n:'Zi',h:'12:30',sun:[.62,.66,-.50],sc:0xffefd8,si:4.4,hor:[.66,.73,.79],zen:[.12,.25,.50],cl:[1.12,1.1,1.07],cs:[.52,.55,.61],fog:0xb2bcc4,fd:.0010,night:0,env:1,hemi:.75,hc:0xdfe3e4,hg:0x8a7d6c},
 {n:'Noapte',h:'23:15',sun:[-.5,.6,.35],sc:0x8fa9e0,si:1.1,hor:[.16,.105,.10],zen:[.012,.02,.055],cl:[.075,.06,.065],cs:[.02,.021,.032],fog:0x1b181f,fd:.0013,night:1,env:1.5,hemi:2.4,hc:0x8c9bb0,hg:0x7a6248}];
export function makeSky(ren,scene,mob){const u={sun:{value:new T.Vector3},hor:{value:new T.Vector3},zen:{value:new T.Vector3},cl:{value:new T.Vector3},cs:{value:new T.Vector3},ng:{value:0}};
 const mat=new T.ShaderMaterial({side:1,depthWrite:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec3 sun,hor,zen,cl,cs;uniform float ng;
 float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.13+vec3(3.1,1.7,5.3);a*=.5;}return s;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.),mu=max(dot(v,sun),0.),dy=1.-ng;vec3 c=mix(hor,zen,pow(y,.45));c+=vec3(1.,.55,.28)*(pow(mu,5.)*.28+pow(mu,40.)*.5)*dy;
  if(ng>.9)c+=step(.9975,h(floor(v*170.)))*vec3(.5)*smoothstep(.1,.5,y);
  if(v.y>.012){vec2 q=v.xz/(v.y+.14);vec3 p=vec3(q*1.05,4.);float f=fb(p+fb(p*1.3)*.7),k=smoothstep(.47,.72,f)*smoothstep(.012,.2,v.y);float l=fb(p+vec3(sun.xz*.16,0.)+fb(p*1.3)*.7);float sh=clamp(.6+(f-l)*3.4,.1,1.15);c=mix(c,mix(cs,cl,sh)*(1.+pow(mu,6.)*.9*dy),k*.92);}
  c+=mix(vec3(22.,16.,9.),vec3(1.6,1.7,1.9),step(.9,ng))*smoothstep(.99952,.9998,dot(v,sun));if(v.y<0.)c=mix(c,hor*.35,smoothstep(0.,-.1,v.y));gl_FragColor=vec4(c,1.);}`});
 const s=new T.Scene;s.add(new T.Mesh(new T.SphereGeometry(10,32,24),mat));const rt=new T.WebGLCubeRenderTarget(mob?512:1024,{type:T.HalfFloatType}),cc=new T.CubeCamera(.1,50,rt),pm=new T.PMREMGenerator(ren);let old;scene.background=rt.texture;scene.fog=new T.FogExp2(0,.001);
 return t=>{u.sun.value.set(...t.sun).normalize();for(const k of ['hor','zen','cl','cs'])u[k].value.set(...t[k]);u.ng.value=t.night>.9?1:0;cc.update(ren,s);old?.dispose();old=pm.fromScene(s,0,.1,50);scene.environment=old.texture;scene.fog.color.setHex(t.fog);scene.fog.density=t.fd;return u.sun.value}}
