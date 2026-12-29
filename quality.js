// Calitatea imaginii: patru trepte și alegerea automată după cât de repede merge aparatul.
export const LEVELS=[
 {n:'Scăzută',pr:1,ao:false,msaa:0,sm:1024,sr:38,every:2,near:200,far:650,fine:90,peds:6,cars:8,people:.6},
 {n:'Medie',pr:1.1,ao:false,msaa:2,sm:2048,sr:46,every:2,near:250,far:900,fine:130,peds:9,cars:10,people:.8},
 {n:'Înaltă',pr:1.35,ao:true,msaa:4,sm:2048,sr:58,every:1,near:320,far:1200,fine:180,peds:12,cars:12,people:1},
 {n:'Foarte înaltă',pr:1.6,ao:true,msaa:4,sm:4096,sr:72,every:1,near:380,far:1500,fine:220,peds:14,cars:14,people:1.25}];
export const NAMES=['Automată',...LEVELS.map(l=>l.n)];

// Hotărăște din timpii cadrelor. Nu știe nimic despre joc: primește milisecunde și cheamă apply(treaptă, scară).
// Ținta e 60 de cadre. Scara rezoluției (0,72–1) face reglajul fin, treptele fac reglajul mare.
export class Governor{
 constructor({level,max=3,apply}){Object.assign(this,{level,max,apply});this.scale=1;this.auto=true;this.buf=[];this.calm=0;this.t=0;this.trust=0;this.wait=LEVELS.map(()=>0);this.pen=LEVELS.map(()=>45);this.up=-1e9;this.fps=0;this.cap=0;this.before=0;this.fine=0;this.finePen=8}
 set(level,scale){this.level=level;this.scale=scale;this.buf.length=0;this.skip=12;this.apply(level,scale)}
 choose(level){this.auto=level<0;this.cap=0;this.calm=0;this.before=0;this.set(level<0?this.level:level,1)}
 // mediana a 45 de cadre; pauzele (alt tab, încărcare) nu se pun la socoteală
 frame(ms){
  if(ms>250||ms<=0){this.buf.length=0;return}
  this.t+=ms/1000;if(this.skip>0){this.skip--;return}
  this.buf.push(ms);if(this.buf.length<45)return;
  const m=this.buf.slice().sort((a,b)=>a-b)[22];this.buf.length=0;this.fps=Math.round(1000/m);if(this.auto)this.judge(m)}
 judge(m){
  // Ecran ținut la 30 de cadre (economisire de baterie): dacă micșorările nu ajută deloc, nu mai strică imaginea degeaba.
  if(this.cap&&m<this.cap*1.12){this.calm=0;return}
  if(m>18.5){
   this.calm=0;
   if(this.before&&m>28&&m>this.before*.95)this.trust++;else this.trust=0;
   if(this.trust>=3&&Math.abs(m-33.3)<2.5){this.cap=m;this.trust=0;this.before=0;this.set(this.first??this.level,1);return}
   if(!this.before)this.first=this.level;this.before=m;
   // o treaptă urcată de curând nu a mers: se coboară și se așteaptă din ce în ce mai mult până la o nouă încercare
   if(this.t-this.up<25&&this.level>0){this.wait[this.level]=this.t+this.pen[this.level];this.pen[this.level]=Math.min(900,this.pen[this.level]*2.5);this.up=-1e9;this.set(this.level-1,1);return}
   if(m>30&&this.level>0)this.set(this.level-1,1);
   else if(this.scale>.73){// o mărire de rezoluție care nu a ținut se reîncearcă din ce în ce mai rar
    this.fine=this.t+this.finePen;this.finePen=Math.min(600,this.finePen*2);this.set(this.level,Math.max(.72,this.scale*(m>25?.8:.88)))}
   else if(this.level>0){this.wait[this.level]=this.t+this.pen[this.level];this.set(this.level-1,.9)}
   return}
  this.before=0;this.trust=0;
  if(m>17.6){this.calm=0;return}
  this.calm++;
  if(this.scale<1&&this.calm>=4&&this.t>this.fine){this.calm=0;this.set(this.level,Math.min(1,this.scale*1.08));return}
  if(this.scale>=1&&this.level<this.max&&this.calm>=14&&this.t>this.wait[this.level+1]){this.calm=0;this.up=this.t;this.set(this.level+1,1)}}
}
