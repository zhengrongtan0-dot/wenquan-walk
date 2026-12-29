import {icon} from './icons.js'
import {sunshine,conditions,seasons,optionsFor,defaults,clockText,solarIndex,monthDay} from './climate.js'
const $=id=>document.getElementById(id),symbols=['sun','cloudSun','cloud','rain','fog','snow'];
export function skyPanel(weather,toast,resetInput){
 const panel=$('skyPanel'),button=$('time'),canvas=$('scene'),quick=$('shootTime');
 function toggle(on=panel.hidden){
   panel.hidden=!on;
   for(let b of [button,quick,$('quickSky')])b.setAttribute('aria-expanded',String(on));
   resetInput();if(!on)canvas.focus({preventScroll:true});else refresh(true)
 }
 function row(id,names,key,icons){
   const v=$(id);v.replaceChildren();
   names.forEach((name,i)=>{
     const b=document.createElement('button');b.type='button';b.dataset.option=i;
     b.innerHTML=(icons?'<i>'+icon(icons[i])+'</i>':'')+'<span>'+name+'</span>';
     b.onclick=()=>change(key==='minutes'?{minutes:optionsFor(weather.cfg.season,weather.cfg.solarDay)[i][1]}:{[key]:i});
     v.append(b)
   })
 }
 row('skySeasons',['春日','夏日','金秋','冬日'],'season');
 row('skyWeather',conditions,'condition',symbols);
 row('skyTimes',optionsFor(1).map(v=>v[0]),'minutes');
 function press(id,i){[...$(id).children].forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))}
 function change(patch){
    weather.setOptions(patch,'season' in patch||'condition' in patch);refresh(true)
 }
 $('daySlider').oninput=e=>change({solarDay:e.target.valueAsNumber});
 $('minuteInput').onchange=e=>{
   if(e.target.value){
     const [h,m]=e.target.value.split(':').map(Number);
     change({minutes:h*60+m,rate:0})
   }else refresh(true)
 }
 $('minuteInput').onkeydown=e=>{if(e.code!=='Escape')e.stopPropagation()};
 $('minuteInput').onblur=()=>{$('minuteInput').value=clockText(weather.cfg.minutes)};
 for(const [id,preset] of [['firstSnow',5],['blueHour',6]]){
   $(id).onclick=()=>{weather.set(preset);refresh(true)}
 }
 $('resetDay').onclick=()=>change({solarDay:0});
 $('hourSlider').oninput=e=>change({minutes:Number(e.target.value)});
 $('intensity').oninput=e=>change({strength:Number(e.target.value)/100});
 $('skySpeed').onchange=e=>change({rate:Number(e.target.value)});
 $('skyCycle').onchange=e=>change({rotate:Number(e.target.value)});
 $('snowGround').onchange=e=>change({cover:e.target.checked});
 $('skyClose').onclick=()=>toggle(false);
 $('skyReset').onclick=()=>change(defaults());
 for(let key of ['pointerdown','click','wheel'])panel.addEventListener(key,e=>e.stopPropagation());
 addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!button.contains(e.target)&&!quick.contains(e.target)&&!$('quickSky').contains(e.target))toggle(false)},true);
 let last='',hour=-1;
 function refresh(force=false){
   const c=weather.cfg,t=Math.floor(c.minutes),o=weather.solar;
   const k=c.condition,stamp=clockText(t),s=seasons[c.season];
   const sym=k?symbols[k]:o.e<-3?'moon':o.e<9?'evening':'sun';
   const left=panel.hidden?0:weather.remain();
   const txt=[t,c.season,c.solarDay,k,c.rate,c.cover,c.strength,sym,c.rotate,left].join('-');
   if(!force&&last===txt)return;
   last=txt;
   button.querySelector('span').textContent=s+' '+stamp;
   if(button.dataset.symbol!==sym){
     for(let el of [button,quick])el.querySelector('i').innerHTML=icon(sym);button.dataset.symbol=sym;
   }
   button.dataset.tip=s+'季 · '+stamp+' · '+conditions[k]+'　O 环境';
   button.setAttribute('aria-label',button.dataset.tip);
   if(panel.hidden)return;
   $('skyNow').textContent=stamp;
   const day=solarIndex(c),date=monthDay(day);
   $('solarDate').textContent=date;
   $('daySlider').value=day;
   $('daySlider').setAttribute('aria-valuetext',date);
   $('hourSlider').setAttribute('aria-valuetext',stamp);
   if(document.activeElement!==$('minuteInput'))$('minuteInput').value=stamp;
   $('hourSlider').value=t;
   $('skyRange').textContent='日出约 '+clockText(o.rise)+'　日落约 '+clockText(o.set);
   $('skySpeed').value=String(c.rate);
   $('skyCycle').value=String(c.rotate);
   $('cycleLeft').textContent=c.rotate?'　'+left+' 秒':'';
   $('snowGround').checked=c.cover;
   press('skySeasons',c.season);press('skyWeather',k);
   $('skyAmount').hidden=k===0;$('intensity').value=Math.round(c.strength*100);
   $('amountLabel').textContent=['强度','云量','云量','雨量','雾浓度','雪量'][k];
   let time=optionsFor(c.season,c.solarDay),nearest=-1,delta=1441;
   time.forEach((v,i)=>{
      let d=Math.min(Math.abs(t-v[1]),1440-Math.abs(t-v[1]));
      if(d<delta){delta=d;nearest=i}
   });
   press('skyTimes',delta<19?nearest:-1);
   const x=t/1440*312;
   if(hour!==day){
     hour=day;
     let path='';for(let j=0;j<=1440;j+=12){
       let elev=sunshine(c.season,j,day).e;
       path+=(j?'L':'M')+j/1440*312+' '+(35-elev*.396)
     }
     $('solarPath').setAttribute('d',path);
     const pct=v=>Math.round(v/14.4)+'%';
     $('hourSlider').style.background='linear-gradient(90deg,#204269 0%,#8d94ce '+pct(o.rise-60)+',#ffbd87 '+pct(o.rise+12)+',#ffdf92 '+pct(o.noon)+',#ffab62 '+pct(o.set-16)+',#7876ac '+pct(o.set+44)+',#254166 100%)'
   }
   $('solarOrb').setAttribute('transform','translate('+Math.max(5,Math.min(307,x))+','+(35-.396*o.e)+')');
   $('skySeasonLabel').textContent=s+'季 · '+conditions[k];
   $('skySpeed').setAttribute('aria-label','时间流速')
 }
 function next(which){
   const c=weather.cfg;
   if(which==='time')weather.nextTime();
   if(which==='season')weather.setOptions({season:(c.season+1)%4},true);
   if(which==='weather')weather.setOptions({condition:(c.condition+1)%6},true);
   refresh(true);
   toast(button.dataset.tip.split('　')[0],button.dataset.symbol)
 }
 refresh(true);return {toggle,refresh,next,get open(){return !panel.hidden}}
}
