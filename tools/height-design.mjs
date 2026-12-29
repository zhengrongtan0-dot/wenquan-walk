import {H} from '../src/campus-grade.js'
import {sportsDistrict,residences,residencePads} from './field-ground.mjs'
import {artsGround} from './arts-ground.mjs'
import {artsPads} from '../src/arts-plan.js'
import fs from 'node:fs'
import {northTerrain,platformById,finishNorth,serviceRoads,hallVerge} from './terrace-design.mjs'
import {plazaSteps as S,secondarySteps as T,stepsAlong,smallSteps,deck} from '../src/levels.js'
import {local,stepLocal,stair,drops,shoulder,interval,flight,bounds,at,nodes,data} from '../src/survey-frame.js'
const context=JSON.parse(fs.readFileSync('.work/relief.json'))
const P=JSON.parse(fs.readFileSync('src/layout.json')).P
import {westLocal,westBase,westFlights,westHeight,worksZone} from '../src/west-frame.js'
import {sites} from '../src/sites.js'
const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,t)=>a+(b-a)*t
const smooth=(v,a,b)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k)}
export function bg(x,z,land=false){
 const a=Math.max(0,Math.min(context.w-1.001,(x-context.x)/context.step)),b=Math.max(0,Math.min(context.h-1.001,(z-context.z)/context.step));
 const i=Math.floor(a),j=Math.floor(b),k=i+j*context.w,v=context.y,w=context.w;
 if(land)return context.c[Math.round(a)+Math.round(b)*w]
 return mix(mix(v[k],v[k+1],a-i),mix(v[k+w],v[k+w+1],a-i),b-j)*.1
}
const ring=data.hull.map(k=>nodes[k].slice(0,3));
export function edge(x,z){
 let dist=1e10,best=0,inside=false
 if(x<76||x>235||z< -94||z>71)return [false,dist,best]
 for(let i=0;i<ring.length;i++){
    let [a,h,b]=ring[i],[u,k,v]=ring[(i+1)%ring.length]
    const s=clamp(((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2));
    let d=Math.hypot(x-mix(a,u,s),z-mix(b,v,s))
    if(d<dist){dist=d;best=mix(h,k,s)}
    if((b>z)!=(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
 }
 return [inside,dist,best]
}
function distance(x,z,list){
 let d=1e7,inRing=false;
 for(let j=0;j<list.length;j++){
    const [a,b]=list[j],[u,v]=list[(j+1)%list.length];
    const t=clamp(((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2||1));
    const dx=x-a-t*(u-a),dz=z-b-t*(v-b);
    d=Math.min(d,dx*dx+dz*dz);
    if((b>z)!=(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inRing=!inRing
 }
 return Math.sqrt(d)*(inRing?1:-1)
}
export function outside(x,z){
 return -distance(x,z,P[1])
}
const sq=v=>v*v;
function hill(x,z,b){
 const outer=bg(x,z);
 // Terraced hills stay within the two polygons supplied by the user.
 if(x<0&&z>-32&&x>-611&&z<605){
    const d=distance(x,z,P[36]);if(d<=0)return b;
    const g=53.2*Math.exp(-(.74*sq((x+356)/190)+.77*sq((z-292)/202)))+
        8.4*Math.exp(-(sq((x+346)/228)+sq((z-143)/141)));
    const crown=.56*g+.44*Math.max(0,outer-b);
    let h=crown*(.98+.016*Math.sin((x+z)*.045)+.016*Math.cos(z*.08));
    // Keep a small resting area at the summit and an access terrace by the orchard.
    h=mix(h,52.8-b,smooth(Math.hypot(x+365,z-289),27,7));
    h=mix(h,49.64-b,smooth(Math.hypot(x+305,z-324),22,8));
    return b+smooth(d,.85,74)*Math.max(0,h)
 }
 if(x>355&&z>-62&&x<610&&z<530){
   const d=distance(x,z,P[78]);if(d<=0)return b;
   let h=43.1*Math.exp(-(.52*sq((x-479)/90)+.24*sq((z-205)/235)));
   h=(.68*h+.32*Math.max(0,outer-b))*(1+.019*Math.sin(x*.083+z*.059)+.01*Math.cos(z*.138));
   h=mix(h,32-b,smooth(Math.hypot(x-479,z-265),26,7));
   // Slope up behind the clinic. Keep a level apron for the building and the adjoining lane.
   const clinic=smooth(Math.max(x-455,380-x,z-74,-39-z),0,34);
   return b+smooth(d,3,53)*smooth(z,-25,78)*clinic*Math.max(0,h)
 }
 return b
}
function core(x,z){
 
 // Main axis on the upper platform, a gentle descent beyond the fountain.
 let h=deck.gate*smooth(z,410,502);
 if(x<-78&&z<60){
    let west=smooth(-x,119,244)*smooth(-z,56,174);
    west=Math.max(west,smooth(-z,162,210)*smooth(-x,57,128));
    h=mix(h,deck.dormWest,west)
 }
 if(x< -240&&z>=-153&&z<265){
   h=mix(h,Math.min(10,Math.max(1.9,bg(x,z)*.44)),smooth(-x,260,433)*smooth(z,-153,12)*smooth(z,230,45))
 }
 if(x>-116&&x<78&&z< -201)h=mix(h,deck.dormWest,smooth(-z,201,239)*smooth(x,78,58))
 if(x>45){
   const [u,v]=local(x,z);
   // The east side of the teaching area is a long drop to the lower court and faculty strip.
   let east0=160+3*smooth(z,154,208)-22*smooth(z,95,25);
   const st=smooth(z,360,465);
   let east=smooth(x,east0-7-st*34,188-st*46);
   let low=deck.lawn;
   
   east=mix(east,smooth(x,S.start-3,S.end),smooth(z,55,93)*smooth(z,196,148));
   if(z<23)east=mix(east,smooth(x,119,202),smooth(z,23,-9));
   if(z< -48)low=mix(low,-interval,smooth(z,-55.8,-88));
   let t=mix(h,low,east);
   if(z<=31&&x<233){
     let drop=smooth(v,79,151)*smooth(x,49,81);
     drop=Math.max(drop,smooth(z,-82,-126)*smooth(x,47,85),smooth(z,-80,-96)*smooth(x,85,98));
     const prev=-interval*drop;
     t=mix(t,prev,smooth(x,216,175)*smooth(z,31,1)*smooth(z,-337,-280));
     if(x<100&&z>-21&&z<26)t=0
   }
   if(z< -68){
      // The larger recreation bench surrounds the separate track cut.
      t=mix(t,-interval,smooth(x,51,85)*smooth(z,-67,-94)*smooth(z,-339,-267));
   }
   // Base at the lower dining court, before the northern benches are graded.
   if(z<=-47){
     const eastDorm=smooth(x,332,348);
     t=mix(t,deck.dining,eastDorm*smooth(z,-47,-77))
   }
   // Road around the foot of the eastern hill, clinic above the market and lower sports grounds.
   const clinic=smooth(x,361,375)*smooth(z,-75,-43)*smooth(x,535,458)*smooth(z,148,80);
   t=mix(t,deck.clinic,clinic)
   if(x>468)t=mix(t,deck.homes,smooth(x,472,550)*smooth(z,-94-26*smooth(x,583,662),-65-28*smooth(x,583,662)));
   if(z>395&&x<461)t=mix(t,deck.gate,smooth(z,495,553)*smooth(x,462,213));
   if(x<78&&z<-195)t=mix(t,deck.dormWest,smooth(-z,201,239)*smooth(x,78,58))
   h=t
 }
 return hill(x,z,h)
}
// Surveyed points always take precedence. Use flat pads to keep the remaining roofs, openings and floors level.
const pads=[];
for(const [idText,p] of Object.entries(sites)){
 const id=Number(idText);
 if([1,22,36,43,78].includes(id))continue;
 const xs=p.map(v=>v[0]),zs=p.map(v=>v[1]);
 let y=id===2||id===3||id>=10&&id<=15||id===110?deck.dormWest:
     id===107?-interval:id===79?deck.clinic:id>=58&&id<=77||id===114?deck.homes:
     id in residencePads?residencePads[id]:
     id===20||id===21||[40,41,42,101,102,103,104,115].includes(id)?deck.lawn:0;
 if(id in westBase)y=westBase[id];
 if(id in platformById)y=platformById[id];
 if(id in artsPads)y=artsPads[id];
 const a=id in residencePads?2.14:id===79?6:[4,5].includes(id)?4.18:id===6?3.9:id===38?6.4:6.2,
 b=id in residencePads?7.25:[4,5,6].includes(id)?7.11:id===79?11:id===108?11.2:15.6;
 pads.push({p,id,y,a,b,minX:Math.min(...xs)-b,maxX:Math.max(...xs)+b,minZ:Math.min(...zs)-b,maxZ:Math.max(...zs)+b})
}
function flat(x,z,y){
 for(const f of pads){
   if(x<f.minX||x>f.maxX||z<f.minZ||z>f.maxZ)continue;
   const d=-distance(x,z,f.p);
   if(d<=f.a)return f.y;
   if(d<f.b)y=mix(f.y,y,smooth(d,f.a,f.b));
 }
 return y
}
export {pads}
export function height(x,z){
 const outsideDist=outside(x,z);
 const ref=bg(x,z);
 if(outsideDist>126)return ref;
 let model=core(x,z);
 if(outsideDist>3)model=mix(model,ref,smooth(outsideDist,3,126));
 // Keep broad sports platforms and the rectangular open lawn continuous.
 if(x>=202&&x<312&&z>=-55.55&&z<=17)model=deck.lawn;
 if(x>=82&&x<331&&z<=-94&&z>=-266)model=-interval;
 if(x>=50&&x<=130&&z>25&&z<85)model=0;
 if(x< -126&&x> -756&&z<54){
   const [u,v]=westLocal(x,z);
   if(u>-176&&u<290&&v>=-93&&v<410){
     let west=mix(13.71,westBase[10],smooth(u,54,70));
     west=mix(west,westBase[11],smooth(u,145,166));
     // Both pairs of student housing blocks form internal courtyards, on two levels.
     west=mix(west,8.07,smooth(u,0,-15.51));
     let plateau=mix(west,15.27,smooth(v,105,129));
     plateau=mix(plateau,15.27+5.95*smooth(v,213,256),smooth(v,206,267));
     plateau=mix(plateau,15.27,smooth(-u,52,72)*smooth(-u,101,130));
     let weight=smooth(u,-176,-98)*smooth(u,291,259)*smooth(v,-92,-24)*smooth(v,410,284);
     weight*=1-smooth(u,64,225)*smooth(v,104,178);
     model=mix(model,plateau,weight)
     for(let p of westFlights){
       let along=(u-p.start)*p.dir;
       const full=p.step*p.count,t=smooth(along,-4,-.9)*smooth(along,full+7.5,full+.85);
       const d=Math.abs(v-p.v),r=smooth(d,10.63,p.width*.5+.32);
       model=mix(model,westHeight(u,p)-.211*smooth(along,0,1.43)*smooth(along,full,full-1.42),t*r)
     }
     if(u>=-56.42&&u<=-39.66&&v>=111.8&&v<=137)model=15.27;
     if(u>=-90&&u<=-66.3&&v>=126&&v<=263)model=15.27;
     if(u>=-53&&u<=59&&v>=136.6&&v<=178.15)model=15.27;
     // A bare cut with distinct benches like those beyond the low yellow roof in the October photo.
     // Erosion and the exact shape of its lip are scenic approximations.
     let q=worksZone(u,v);
     if(q>0){
        const bank=v+.425*(u-48)+6.36*Math.sin(u*.044+v*.014)+1.43*Math.sin(.189*u);
        const p=bank+11.2+Math.sin(u*.079)*2.63;
        let grade=15.07+smooth(bank,189,205)*6.93+smooth(p,227,233)*3.22+smooth(p,247,252)*2.32+smooth(p,267,274)*1.63;
        let ridge=smooth(u,54,128)*(4.51+1.15*Math.sin(v*.046));
        grade+=ridge+.317*Math.sin(u*.122)*Math.cos(v*.167)+.085*Math.sin(u*.56-v*.36);
        model=mix(model,grade,q)
     }
     if(u>=-60&&u<=-36&&v>=127&&v<=137)model=15.27
   }
 }
 model=northTerrain(x,z,model,-interval);
 model=residences(x,z,model);
 model=flat(x,z,model);
 model=finishNorth(x,z,model,-interval);
 // Link the new west compounds uphill of No. 10, then the lower dorms near No. 5.
 if(x<-120&&x> -387&&z< -166&&z> -392){
    const [u,v]=westLocal(x,z);
    if(u>=48&&u<=307&&v<85&&v> -70){
       const blend=smooth(u,48,54)*smooth(u,307,291)*smooth(v,-65,-17)*smooth(v,82,46)
       const table=mix(mix(13.71,westBase[10],smooth(u,54,66)),westBase[11],smooth(u,151,162))
       const road=mix(13.71,westBase[11],smooth(u,59,177))
       const depth=v+7.9-2.6*smooth(u,67,157)
       let profile=mix(table,road,smooth(Math.abs(depth),depth<0?8.61:13.9,4.19))
       model=mix(model,profile,blend)
    }
 }
 if(x< -120&&x> -393&&z< -195&&z> -385){
    for(const p of pads)if([10,11,12].includes(p.id)&&x>p.minX&&x<p.maxX&&z>p.minZ&&z<p.maxZ){
       model=mix(model,p.y,smooth(-distance(x,z,p.p),6.5,2.1))
    }
 }
 if(x>=60&&x<=124.5&&z>44.12&&z<=73.47)model=H.rest;
 model=serviceRoads(x,z,model);
 // The original survey faces fill this hole, never sampled from the synthetic terrain.
 const [inside,d,h]=edge(x,z);
 if(inside)return h;
 // Lower terrace. The stage, bridges and paving share a single bench. Leave
 // a gentle fall in the verge from the toe of the survey to the stage.
 model=artsGround(x,z,model)
 model=sportsDistrict(x,z,model)
 // Hold every corner of each northern foundation, including where a
 // higher access road passes close to a recessed facade.
 if(x>341&&x<735&&z< -76&&z> -372)for(const f of pads){
   if(!(f.id in residencePads)||x<f.minX||x>f.maxX||z<f.minZ||z>f.maxZ)continue
   model=mix(model,f.y,smooth(-distance(x,z,f.p),2.65,.86))
 }
 if(x>124&&x<276&&z>0&&z<195){
    const floor=mix(deck.lawn,deck.plaza,smooth(z,4,32)*smooth(z,182,148)*smooth(x,272,250))
    const east=smooth(x,185.03,191.7)
    model=mix(model,floor,east*smooth(x,276,248))
    if(z>24&&z<157){
       // The grassy bank beside both runs follows the actual fall of the
       // treads, with a continuous shoulder around the wooden lookout.
       const south=smooth(z,40,80),left=mix(T.start,S.start,south)
       const right=mix(T.end,S.end,south)
       const toe=smooth(x,left-1.7,right)
       const toeY=mix(0,floor,toe)
       const mask=smooth(x,128,134)*smooth(z,24,35)*smooth(z,157,143)
       model=mix(model,toeY,mask)
    }
 }
 if(x>119&&x<=222&&z>24&&z<157){
    let k=Math.abs(z-S.z),path=(1-smooth(k,S.edge+.22,S.edge+7))*smooth(x,127,141)*smooth(x,199,190);
    let a=stepsAlong(x)-.215*smooth(x,S.start-.3,S.start+1.37)*smooth(x,S.end+.36,S.end-1.05);
    model=mix(model,a,path);
    // The wooden lookout and rear entrance occupy the same level ground.
    model=mix(model,0,smooth(x,165,158.32)*smooth(x,121.5,130.8)*smooth(z,62,78)*smooth(z,144,119));
    // A narrower straight line of steps cuts through the adjoining planted bank.
    let b=smallSteps(x)-.198*smooth(x,T.start-.38,T.start+1.43)*smooth(x,T.end+.3,T.end-1.28);
    model=mix(model,b,smooth(Math.abs(z-T.z),6.17,1.78)*smooth(x,120,130)*smooth(x,198,191));
 }
 if(x>=59&&x<122.4&&z>=47&&z<72)model=H.rest;
 if(x>=192&&x<=250&&z>=32&&z<=148)model=deck.plaza;
 if(x>=179&&x<192&&z>51&&z<155){
    const edge=smooth(x,179,184.52)*smooth(z,51,61)*smooth(z,155,144);
    model=mix(model,deck.plaza,edge*smooth(Math.abs(z-S.z),6.82,9));
    if(x>=185.035)model=deck.plaza
 }
 if(x>149&&x<165&&z>78&&z<105.87){
    const near=smooth(x,156.99,158.53)*smooth(x,165,159.29)*smooth(z,78,81.06)*smooth(z,105.87,104.74);
    model=mix(model,-1.68,near);
    if(x<=158.13&&x>149&&z>80&&z<105)model=0;
 }
 // Apply after every built surface, especially the eastern playing fields.
 // Width varies with available space to the drive, outer stair and stair
 // behind Hall 2. The ends ease into a nearly constant central gradient.
 if(d<26){
   const [u,v]=stepLocal(x,z)
   const west=1-smooth(x,115,139)
   const south=smooth(z,4,28)
   const north=smooth(z,-21,-50)
   let width=mix(22,14.2,south)
   width=mix(width,8.2+1.4*smooth(z,-10,30),west)
   width=mix(width,Math.min(width,Math.max(4.55,u-stair.x-4.91+d)),north)
   width=mix(width,7.9,smooth(z,-12,-52)*smooth(x,192,166))
   width=mix(width,8.35,smooth(x,141,121)*south)
   // Complete the blend before the flat recreation lawn. At the eastern
   // tip of the survey, the verge narrows to about 18.5 metres.
   if(x>194)width=Math.min(width,Math.max(15,219-x+d))
   const t=clamp(d/width),e=.16
   const ratio=t<e?t*t/(2*e):t>1-e?1-e-(1-t)**2/(2*e):t-e*.5
   model=mix(h,model,ratio/(1-e))
 }
 model=hallVerge(x,z,model,d,h)
 if(x<62||x>207||z< -109||z> -30)return model
 const [u,v]=stepLocal(x,z),s=u-stair.x,half=4.63
 if(v<=59||v>=169||s>28)return model
 const top=flight(v)
 const bed=top-.145*smooth(Math.abs(s),4.58,4.24)*smooth(v,78.54,drops[0].v)*smooth(v,drops.at(-1).v+1,drops.at(-1).v-.17)
 // On the left, distribute the remaining fall over the entire verge up to
 // the courts. On the right interpolate along survey cross-sections.
 let target=bed,weight=smooth(v,73,78.2)*smooth(v,169,153)
 if(s< -half){
    const d=-s-half,t=clamp(.94*d/Math.max(1,z+94+.94*d))
    target=mix(top,deck.lawn,t*(.53+.47*t*(3-2*t)))
    target=mix(bed,target,smooth(d,0,1.02))
    weight=smooth(v,77.7-Math.min(18,d*.558),78.1+Math.min(17,d*.88))*smooth(x,62,85)*smooth(v,169,153)*smooth(z,-109,-94)
 }else if(s>half){
    const a=s-half
    const [first,middle,last]=shoulder
    const [lo,hi]=v<middle.v?[first,middle]:[middle,last]
    const along=clamp((v-lo.v)/(hi.v-lo.v))
    const width=mix(lo.u,hi.u,along)-stair.x-half
    const t=clamp(a/width)
    const measured=mix(top,mix(lo.y,hi.y,along),t)
    const near=mix(top,h,clamp(a/(d+a))*smooth(v,78.8,first.v))
    const start=mix(near,measured,smooth(v,first.v-4,first.v))
    target=mix(start,mix(top,deck.lawn,t),smooth(v,last.v,last.v+5.48))
    target=mix(bed,target,smooth(a,0,1.05))
    weight*=smooth(t,1.34,1)*smooth(v,77.8+Math.min(1.47,a*.35),78.2+Math.min(9.42,a*2.48))
    if(a>.15&&(v<first.v||v>last.v))weight*=smooth(d,0,Math.min(2.2,a*.72))
 }
 let result=mix(model,target,weight)
 // Ease the lane through the upper junction on both sides of the kerb.
 // This apron finishes *before* the first riser.
 if(v<80.8&&v>69&&x>82&&x<103&&z> -64&&z< -36){
   const t=clamp((z+48.55)/8.74)
   const road=.94*t*(.79+.21*t*(3-2*t))
   const edge=smooth(x,82,88)*smooth(x,103,98)*smooth(z,-64,-59)*smooth(z,-36,-42)
   const crossing=smooth(v,69+5.35*smooth(z,-53,-58),75+2.55*smooth(z,-53,-58))*smooth(v,78.39+1.95*smooth(Math.abs(s),4.23,6.84),78.16+.85*smooth(Math.abs(s),4.23,6.84))
   result=mix(result,road,edge*crossing)
 }
 return result
}
export {ring}
