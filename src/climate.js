// Approximate sunlight in the campus frame. The clock uses Beijing time.
// Representative days are used for the four seasonal settings, not a live weather feed.
export const seasons=['春','夏','秋','冬'],conditions=['晴朗','多云','阴天','下雨','有雾','下雪'];
export const presets=[
 [1,10*60+45,0,'晴昼'],[1,21*60+29,0,'夕照'],[1,23*60+49,0,'星夜'],
 [3,20*60+37,5,'雪夜'],[1,21*60+45,1,'薄暮'],[3,18*60+27,5,'初雪',297],[3,19*60+13,0,'下课时分',314]
];
export const periodNames=presets.map(p=>p[3]);
const R=Math.PI/180,TAU=2*Math.PI,cs=Math.cos,sn=Math.sin,clip=v=>Math.max(0,Math.min(1,v));
export const clockText=minutes=>{
 let t=Math.floor(minutes+1e-6)%1440;
 return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
};
export const daySamples=[109,176,279,331];
// A 365-day solar calendar. Surface appearance and astronomy stay independent,
 // for example the first snow in October with winter vegetation.
export const solarIndex=c=>c.solarDay||daySamples[c.season];
export function monthDay(day){
 const monthLengths=[31,28,31,30,31,30,31,31,30,31,30,31];
 let month=0;
 while(day>monthLengths[month])day-=monthLengths[month++];
 return (month+1)+' 月 '+day+' 日'
}
export function sunshine(season,minutes,solarDay=0){
  const F=43.8*R,L=87.73,D=solarDay||daySamples[season],b=TAU/365*(D-81);
  const decl=23.44*R*sn(TAU*(284+D)/365);
  const equation=9.87*sn(2*b)-7.53*cs(b)-1.5*sn(b);
  const noon=720+(120-L)*4-equation,step=R/4;
  const t=(minutes-noon)*step;
  const y=sn(F)*sn(decl)+cs(F)*cs(decl)*cs(t);
  const east=-cs(decl)*sn(t),south=cs(decl)*cs(t)*sn(F)-sn(decl)*cs(F);
  // The main avenue is rotated west of grid north.
  const yaw=.482445;
  const dir=[east*cs(yaw)-south*sn(yaw),y,east*sn(yaw)+south*cs(yaw)];
  const e=Math.asin(y)/R,duration=Math.acos(-Math.tan(F)*Math.tan(decl))/step;
  return {e,dir,rise:noon-duration,set:noon+duration,noon,night:clip((-e-2.1)/10),warm:clip(1-Math.abs(e-4)/16),twilight:clip(1-Math.abs(e+4)/9)}
}
export function optionsFor(season,solarDay=0){
 const {rise:r,set:s,noon:n}=sunshine(season,720,solarDay);
 return [['清晨',r+17],['白天',n-82],['日落',s-13],['蓝调',s+21],['夜晚',s+103]].map(([name,t])=>[name,Math.floor(t)%1440])
}
export const defaults=()=>({season:1,solarDay:0,minutes:645,condition:0,rate:0,strength:.78,cover:false,rotate:0});
export function climate(init=defaults()){
 let c={...defaults(),...init},id=0,rem=0,seasonPhase=0,weatherPhase=0;
 const period=[60,45];
 function remain(){
   if(!c.rotate)return 0;
   return Math.ceil(Math.min(c.rotate&1?period[0]-seasonPhase:999,c.rotate&2?period[1]-weatherPhase:999))
 }
 function change(opt,which=-1){
   let s={...c,...opt};
   if(!Number.isFinite(s.minutes)||!Number.isInteger(s.season)||!seasons[s.season]||!conditions[s.condition])return false;
   if('season' in opt&&!('solarDay' in opt))s.solarDay=0;
   if(!Number.isInteger(s.solarDay)||s.solarDay<0||s.solarDay>365)s.solarDay=0;
   s.minutes=(s.minutes%1440+1440)%1440;s.rate=[0,1,12,60,240].includes(s.rate)?s.rate:0;
   s.strength=Math.max(.16,Math.min(1,+s.strength||.16));
   s.cover=!!s.cover;
   s.rotate=[0,1,2,3].includes(s.rotate)?s.rotate:0;
   if(s.rotate!==c.rotate||s.season!==c.season)seasonPhase=0;
   if(s.rotate!==c.rotate||s.condition!==c.condition)weatherPhase=0;
   c=s;id=which;rem=0;
   return true
 }
 function preset(key){
   let [season,minutes,condition,,solarDay=0]=presets[key]||presets[0];
   change({...defaults(),season,minutes,condition,solarDay},key)
 }
 function tick(dt){
   let jumped=false;
   if(c.rotate&1){
     seasonPhase+=dt;
     if(seasonPhase>=period[0]){c.solarDay=0;c.season=(c.season+Math.floor(seasonPhase/period[0]))%seasons.length;seasonPhase%=period[0];jumped=true}
   }
   if(c.rotate&2){
     weatherPhase+=dt;
     if(weatherPhase>=period[1]){c.condition=(c.condition+Math.floor(weatherPhase/period[1]))%conditions.length;weatherPhase%=period[1];jumped=true}
   }
   rem+=dt*c.rate;
   if(!jumped&&rem<.25)return false;
   let step=Math.floor(rem*4)/4;rem-=step;
   c.minutes=(c.minutes+step/60)%1440;
   id=-1;return jumped?'cycle':true
 }
 function nextTime(){
   let o=optionsFor(c.season,c.solarDay);
   let [name,t]=o.find(([,t])=>t>c.minutes+1.2)||o[0];
   change({minutes:t});return name
 }
 return {change,preset,tick,nextTime,get id(){return id},get cfg(){return c},remain,snapshot(){return {...c,id,seasonPhase,weatherPhase,rem}},restore(s){
   let {id:k,seasonPhase:a=0,weatherPhase:b=0,rem:r=0,...rest}=s;
   change({...defaults(),...rest},k);
   seasonPhase=a;weatherPhase=b;rem=r
 }}
}

