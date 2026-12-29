// Salvările: trei sloturi în browser și un cod scurt, bun de mutat pe alt aparat.
// Tot ce vine din afară (cod lipit, date vechi) trece prin clean(), deci un cod stricat nu poate strica jocul.
export const SLOTS=3,GMAX=6;
const num=(v,a,b,d)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d,int=(v,a,b,d)=>Math.round(num(v,a,b,d)),R=(v,k=100)=>Math.round(v*k)/k;
const hex=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#888888',list=(a,n,f)=>Array.isArray(a)?a.slice(0,n).map(f).filter(x=>x!=null):[];
const car=c=>c&&typeof c=='object'?{t:c.t?1:0,c:hex(c.c),d:R(num(c.d,0,1,0))}:null;
export const fresh=()=>({v:1,lei:50,hp:100,mi:0,cov:[],rep:0,su:0,haine:[0],gar:[],pos:null,car:null,mis:null,w:0,tod:1,t:0,km:0,ar:0,la:0});
export function clean(s,{suits=1,missions=5,stages=()=>9}={}){
 if(!s||typeof s!='object')return null;const o=fresh();
 o.lei=int(s.lei,0,1e9,50);o.hp=int(s.hp,1,100,100);o.mi=int(s.mi,0,missions,0);o.rep=R(num(s.rep,-100,100,0));o.w=int(s.w,0,5,0);o.tod=int(s.tod,0,2,0);
 o.t=int(s.t,0,1e9,0);o.km=R(num(s.km,0,1e7,0));o.ar=int(s.ar,0,1e6,0);o.la=int(s.la,0,4e12,0);
 o.cov=[...new Set(list(s.cov,64,x=>Number.isInteger(x)&&x>=0&&x<64?x:null))];o.haine=[...new Set([0,...list(s.haine,32,x=>Number.isInteger(x)&&x>=0&&x<suits?x:null)])];o.su=o.haine.includes(s.su)?s.su:0;
 o.gar=list(s.gar,GMAX,car);
 if(Array.isArray(s.pos)&&s.pos.length>=3&&s.pos.slice(0,3).every(Number.isFinite))o.pos=[R(num(s.pos[0],-1e4,1e4,0)),R(num(s.pos[1],-1e4,1e4,0)),R(s.pos[2]%6.2832)];
 const c=car(s.car);if(c&&o.pos){c.own=Number.isInteger(s.car.own)&&s.car.own>=0&&s.car.own<o.gar.length?s.car.own:-1;o.car=c}
 if(Array.isArray(s.mis)&&o.mi<missions)o.mis=[int(s.mis[0],0,stages(o.mi)-1,0),int(s.mis[1],0,600,0)];
 return o}
// ---------- cod ----------
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const sum=u=>{let h=2166136261;for(const b of u)h=Math.imul(h^b,16777619)>>>0;return (h%1679616).toString(36).padStart(4,'0')};
// un cod mic care se umflă la sute de MB nu are voie să blocheze pagina
const pipe=async(u,S,cap=65536)=>{const r=new Blob([u]).stream().pipeThrough(S).getReader(),L=[];let n=0;for(;;){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>cap){r.cancel();throw Error('prea mare')}L.push(value)}const o=new Uint8Array(n);n=0;for(const p of L){o.set(p,n);n+=p.length}return o};
export async function toCode(s){let u=new TextEncoder().encode(JSON.stringify(s)),k='0';try{u=await pipe(u,new CompressionStream('deflate-raw'));k='1'}catch(e){}return 'MP'+k+'-'+sum(u)+b64(u)}
export async function fromCode(t,rules){
 try{const m=/^MP([01])-([0-9a-z]{4})([\w-]+)$/.exec(String(t).replace(/\s+/g,''));if(!m||m[3].length>8000)return null;let u=un64(m[3]);if(sum(u)!==m[2])return null;if(m[1]=='1')u=await pipe(u,new DecompressionStream('deflate-raw'));return clean(JSON.parse(new TextDecoder().decode(u)),rules)}catch(e){return null}}
// ---------- sloturi ----------
export class Store{
 constructor(rules){this.rules=rules;this.mem={};this.ok=true;try{localStorage.setItem('mp_probe','1');this.ok=localStorage.getItem('mp_probe')=='1';localStorage.removeItem('mp_probe')}catch(e){this.ok=false}this.migrate();const n=+this.raw('mp_slot');this.cur=n>=0&&n<SLOTS&&Number.isInteger(n)?n:0}
 raw(k){try{return localStorage.getItem(k)??this.mem[k]??null}catch(e){return this.mem[k]??null}}
 put(k,v){this.mem[k]=v;try{localStorage.setItem(k,v);return true}catch(e){return this.ok=false}}
 del(k){delete this.mem[k];try{localStorage.removeItem(k)}catch(e){}}
 // progresul din versiunile fără sloturi trece în primul slot
 migrate(){const a=this.raw('mp_lei'),b=this.raw('mp_mi'),c=this.raw('mp_cov');if(a==null&&b==null&&c==null)return;if(!this.raw('mp_s0')){let cov=[];try{cov=JSON.parse(c||'[]')}catch(e){}this.put('mp_s0',JSON.stringify(clean({...fresh(),lei:+a||50,mi:+b||0,cov,la:Date.now()},this.rules)))}for(const k of ['mp_lei','mp_mi','mp_cov'])this.del(k)}
 get(i){try{return clean(JSON.parse(this.raw('mp_s'+i)),this.rules)}catch(e){return null}}
 set(i,s){return this.put('mp_s'+i,JSON.stringify(s))}
 clear(i){this.del('mp_s'+i)}
 pick(i){this.cur=i;this.put('mp_slot',String(i))}}
// ---------- reputație ----------
const REP=[[-60,'Pericol public'],[-20,'Rău famat'],[20,'Necunoscut'],[60,'Băiat de treabă'],[101,'Legenda cartierului']];
export const repName=r=>REP.find(x=>r<x[0])[1];
