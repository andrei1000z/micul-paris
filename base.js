// Funcții comune + „teren”: Bucureștiul e plat
import * as T from 'three';
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=20261;export const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const P=new Float32Array(65536);{let s=7;for(let i=0;i<65536;i++){s=(s*1664525+1013904223)>>>0;P[i]=s/4294967296}}
export const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const h=(a,b)=>P[((a&255)<<8)|(b&255)];return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)*2-1};
export const WATER=-99,RN=1,road=[{x:0,z:0,h:0,tx:0,tz:1,rail:[0,0]}],heightAt=()=>0,normalAt=(x,z,o)=>o.set(0,1,0);
const RA={lat:0,h:0,i:-1};export const roadAt=()=>RA;
export function detailTex(){const N=256,d=new Uint8Array(N*N*4);const n=(x,y,f,o)=>{x=x/N*f;y=y/N*f;const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const h=(a,b)=>P[(((a%f+f)%f+o*31&255)<<8)|((b%f+f)%f+o*17&255)];return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4,F=(f,o)=>{let s=0,a=.5;for(let i=0;i<4;i++){s+=a*n(x,y,f,o+i);f*=2;a*=.5}return s/.9375};d[k]=F(4,1)*255;d[k+1]=F(16,5)*255;d[k+2]=P[(y*N+x)&65535]*255;d[k+3]=F(6,9)*255}
 const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
