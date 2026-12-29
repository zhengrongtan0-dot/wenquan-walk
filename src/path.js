import {hallDescent,hallLocal} from './hall-plan.js'
import {hospitalDrive,clinicAccess,clinicLocal} from './arts-plan.js'
import {artsStreet,leftTurn,toCenter,toTrack,hospitalVisit} from './trails.js'
import {plazaRoute,ridgeRoute,toDining} from './campus-grade.js'
import {inBounds,clamp} from './engine.js'
import {restaurant,upstairs,canteen as hall} from './canteen.js'
import {W as atWest,westLocal} from './west-frame.js'
import {stepAt as at,stair} from './survey-frame.js'
import {rearRoute} from './levels.js'
// Shared collision map for walking and pathfinding. Connections sample the same steps and clearances as a walking character.
function planner(E,upper=false){
const [W,H,x0,z0,K]=upper?[192,184,-546,-277,.546]:[1216,894,-879,-603,1.5];
const hint=upper?hall.bottom+hall.rise:undefined;
const key=(x,z)=>Math.round((x-x0)/K)+Math.round((z-z0)/K)*W;
const coords=i=>[x0+(i%W)*K,z0+Math.floor(i/W)*K];
 // Remember inspected transitions. Tunnels through a wall are illegal even when both cell centers are walkable.
 const scanned=new Uint8Array(W*H),clear=new Uint8Array(W*H),closed=new Uint32Array(W*H);
 let run=0;
 const grade=new Int8Array(W*H),elevation=new Float32Array(W*H),came=new Int32Array(W*H),score=new Float32Array(W*H);
 function pass(i){
   if(i<0||i>=W*H)return false;
   if(!grade[i]){
     const [x,z]=coords(i);let y=E.level(x,z,hint);
     elevation[i]=y;grade[i]=(!upper||!!restaurant(x,z))&&!(x< -454&&restaurant(x,z)?.stair)&&inBounds(x,z)&&!E.contact(x,z,.52,1.59,y)?1:-1
   }
   return grade[i]===1
 }
 function lineClear(x,z,u,v,sy=hint,ty,allowStairs=false){
   let n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.36)),prev=E.level(x,z,sy);
   for(let j=1;j<=n;j++){
     let a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=E.level(a,b,prev);
     if((!allowStairs&&a< -454&&restaurant(a,b)?.stair)||Math.abs(y-prev)>.385||E.contact(a,b,.456,1.59,y)||!inBounds(a,b))return false;
     prev=y
   }
   return ty==null||Math.abs(prev-E.level(u,v,ty))<.38
 }
 function nearby(x,z){
   let [ax,az]=coords(key(x,z)),k,cost=Infinity;
   for(let r=0;r<6;r++){
     for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
       if(Math.abs(i)!==r&&Math.abs(j)!==r)continue;
       const a=ax+K*i,b=az+K*j,m=key(a,b),d=Math.hypot(a-x,b-z);
       if(d>=cost||!pass(m))continue;
       if(lineClear(x,z,a,b)&&(!upper||restaurant(a,b))){k=m;cost=d}
     }
     if(k!==undefined)return k
   }
 }
 const moves=[1,-1,W,-W,W+1,W-1,-W+1,-W-1],opposite=[1,0,3,2,7,6,5,4];
 function canStep(cur,n,j,cx,cz,a,b){
   const bit=1<<j,rev=1<<opposite[j];
   if(scanned[cur]&bit)return clear[cur]&bit;
   scanned[cur]|=bit;scanned[n]|=rev;
   if(Math.abs(elevation[n]-elevation[cur])>.82||!lineClear(cx,cz,a,b))return false;
   clear[cur]|=bit;clear[n]|=rev;return true
 }
 function plan(x,z,u,v){
   if(lineClear(x,z,u,v))return [[x,z],[u,v]];
   const first=nearby(x,z),last=nearby(u,v);
   if(first==null||last==null)return null;
   run++;score.fill(Infinity);score[first]=0;came[first]=-1;
   const heap=[];
   function push(k,f){
     let p=heap.length;
     while(p>0){let q=(p-1)>>1;if(heap[q][1]<=f)break;heap[p]=heap[q];p=q}
     heap[p]=[k,f]
   }
   function pop(){
     let top=heap[0],tail=heap.pop();if(heap.length){
       let i=0;
       while(i*2+1<heap.length){
         let j=i*2+1;if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++;
         if(tail[1]<=heap[j][1])break;
         heap[i]=heap[j];i=j
       }
       heap[i]=tail
     }
     return top
   }
   push(first,0);let count=0;
   while(heap.length&&count<520000){
     const [cur]=pop();
     if(closed[cur]===run)continue;
     closed[cur]=run;count++;
     if(cur===last){
       let all=[[u,v]],t=last;
       while(t!==first&&t!==-1){all.push(coords(t));t=came[t]}
       all.push(coords(first),[x,z]);all.reverse();
       let path=[all[0]],i=0;
       while(i+1<all.length){
         let j=Math.min(all.length-1,i+32);while(j>i+1&&!lineClear(...all[i],...all[j]))j--;
         path.push(all[j]);i=j
       }
       return path
     }
     let [cx,cz]=coords(cur);
     for(let j=0;j<8;j++){
       const n=cur+moves[j],candidate=score[cur]+(j<4?1:1.41421356);
       if(closed[n]===run||candidate>=score[n]-.0001||!pass(n))continue;
       const [a,b]=coords(n);
       if(!canStep(cur,n,j,cx,cz,a,b))continue;
       let dx=Math.abs(a-u)/K,dz=Math.abs(b-v)/K;
       score[n]=candidate;came[n]=cur;push(n,candidate+1.32*(Math.max(dx,dz)+.414*Math.min(dx,dz)))
     }
   }
   return null
 }
 return {plan,lineClear:(x,z,u,v,sy,ty)=>lineClear(x,z,u,v,sy,ty,true)}
}
// Split paths only when changing floors. A shared 2D grid would incorrectly route a diner through the ceiling.
export function navigation(E){
 const low=planner(E),upper=planner(E,true);
 const down=hall.down,up=hall.up;
 // The two inner courts lie 7.2 m below the dining apron in this model.
 // Route between the public entrances via the wide steps, rather than cutting diagonally up the bank.
 function lowRoute(x,z,u,v){
   function via(path,back){
      if(back)path=path.slice().reverse()
      if(!path.every((p,i)=>!i||low.lineClear(...path[i-1],...p)))return null;
      const head=low.plan(x,z,...path[0]),tail=low.plan(...path.at(-1),u,v);
      if(!head||!tail)return null;
      const result=[...head,...path.slice(1,-1),...tail];result.fixed=true;return result
   }
   const library=(a,b)=>a>=-106&&a<=94&&b>=-88&&b<174;
   const track=(a,b)=>a>107&&a<355&&b>=-305&&b< -112||a>164&&a<185&&b> -69&&b< -49;
   const teaching=(a,b)=>a>=18&&a<128&&b>=91&&b<=132;
   const plaza=(a,b)=>a>=195&&a<279&&b>=42&&b<=137;
   // Trails avoid the planted banks even when a grid shortcut is technically passable.
   const strip=(a,b)=>a>220&&a<370&&b>=39&&b<405
   const clinic=(a,b)=>{
      if(a<379||a>446||b< -36||b>51)return false
      const [i,j]=clinicLocal(a,b)
      return i>=-12.14&&i<=29&&j>=-2.5&&j<76
   }
   const science=(a,b)=>a> -112&&a< -44&&b< -85&&b> -162
   const activity=(a,b)=>a> -10&&a<56&&b< -100&&b> -178
   const dining=(a,b)=>a> -160&&a< -101&&b<=-227&&b>=-295
   const fourth=(a,b)=>a< -92&&a> -185&&b>3&&b<38
   const forecourt=(a,b)=>a>=-40&&a<=41&&b>=-21&&b<=116
   const use=(a,b,path)=>{
       const back=b(x,z)&&a(u,v)
       return back||a(x,z)&&b(u,v)?via(path,back):null
   }
   if(strip(x,z)&&strip(u,v)&&Math.abs(z-v)>57){
      const pts=artsStreet.slice(2,-1).filter(([,b])=>b>Math.min(z,v)-.8&&b<Math.max(z,v)+.8)
      if(pts.length>1){const r=via(pts,z>v);if(r)return r}
   }
   // The clinic stands behind a cut. The clear patch between two road bends
   // is too steep to be a shortcut, even where a coarse grid can cross it.
   if(clinic(x,z)!==clinic(u,v)){
      const fromClinic=clinic(x,z),[a,b]=fromClinic?[u,v]:[x,z]
      if(a<382){
         const pts=b>33?hospitalVisit.slice(2,-2):clinicAccess.slice(0,-1)
         const r=via(pts,fromClinic)||via(clinicAccess.slice(0,-1),fromClinic);if(r)return r
      }else if(a>445||b< -55){
         const r=via(hospitalDrive.slice(2),fromClinic);if(r)return r
      }
   }
   if(forecourt(x,z)&&forecourt(u,v)&&Math.max(z,v)>79&&Math.min(z,v)<38){
      const r=via(plazaRoute.slice(1,6),v>z);if(r)return r
   }
   const above=(x,z)=>science(x,z)||activity(x,z)
   const fromHall=(forecourt(x,z)?z:v)>83?plazaRoute.slice(1,-1):[]
   const trip=use(forecourt,fourth,[...fromHall,...ridgeRoute.slice(0,2),...leftTurn])
      ||use(forecourt,above,[...fromHall,...ridgeRoute,...(activity(x,z)||activity(u,v)?toCenter.slice(1,10):[])])
      ||use(fourth,above,[...leftTurn.slice().reverse(),...ridgeRoute.slice(3)])
      ||use(science,activity,toCenter.slice(0,10))
      ||use(science,dining,toDining)
      ||use(activity,dining,toDining.slice(1))
      ||use(dining,track,toTrack.slice(1,-1))
   if(trip)return trip
   if(library(x,z)&&track(u,v)||track(x,z)&&library(u,v)){
       const path=via([at(stair.x,stair.start-.61),at(stair.x,stair.end+.63)],track(x,z))
       if(path)return path
   }
   if(teaching(x,z)&&plaza(u,v)||plaza(x,z)&&teaching(u,v)){
       const path=via(rearRoute.slice(0,5),plaza(x,z))
       if(path)return path
   }
   if(x< -382&&u< -382&&z< -175&&v< -175){
      const from=westLocal(x,z),to=westLocal(u,v);
      const upper=([a,b])=>b>126&&b<=212&&a>=-67&&a<=57;
      const lower=([a,b])=>b<109&&b> -14&&a< -16&&a> -90;
      const reverse=lower(from)&&upper(to);
      if(reverse||upper(from)&&lower(to)){
          const since=(reverse?from:to)[0]< -59;
          let path=[[since?-52.27:-46.52,127.33],[since?-52.27:-46.52,116.43],[since?-87.1:-16.476,116.43],[since?-87.16:-16.597,105.238]].map(p=>atWest(...p));
          if(reverse)path.reverse();
          const head=low.plan(x,z,...path[0]),tail=low.plan(...path.at(-1),u,v);
          if(head&&tail&&path.every((p,i)=>!i||low.lineClear(...path[i-1],...p)))return [...head,path[1],path[2],...tail]
      }
   }
   return low.plan(x,z,u,v)
 }
 function plan(x,z,u,v,sy,ty){
    const fromHall=hallDescent(x,z,hallLocal(u,v)[0]),toHall=hallDescent(u,v,hallLocal(x,z)[0])
    if(fromHall||toHall){
       if(fromHall&&toHall&&low.lineClear(x,z,u,v,sy,ty))return [[x,z],[u,v]]
       const inner=plan(...(fromHall?.at(-1)??[x,z]),...(toHall?.at(-1)??[u,v]),fromHall?undefined:sy,toHall?undefined:ty)
       if(!inner)return null
       const result=[...(fromHall?.slice(0,-1)??[]),...inner,...(toHall?.slice(0,-1).reverse()??[])]
       result.fixed=true
       return result
    }
    const a=restaurant(x,z),b=restaurant(u,v),from=upstairs(x,z,sy),to=upstairs(u,v,ty);
    if(!a?.stair&&!b?.stair&&from===to)return from?upper.plan(x,z,u,v):lowRoute(x,z,u,v);
    if(a?.stair&&b?.stair)return [[x,z],[u,v]]
    let left=[[x,z]],right=[[u,v]],bridge=[];
    const goUp=b?.stair?!from:to;
    const first=goUp?down:up,last=goUp?up:down;
    if(!a?.stair){
       left=from?upper.plan(x,z,...first):lowRoute(x,z,...first);
       if(!left)return null
    }
    if(!b?.stair){
       right=to?upper.plan(...last,u,v):lowRoute(...last,u,v);
       if(!right)return null
    }
    if(a?.stair)bridge.push(atWest(hall.axis,a.v));
    if(b?.stair)bridge.push(atWest(hall.axis,b.v));
    return [...left,...bridge,...right].filter(([px,pz],i,arr)=>!i||Math.hypot(px-arr[i-1][0],pz-arr[i-1][1])>.0001)
 }
 function check(points,sy,ty){
   if(!points?.length)return false;
   let height=sy;
   for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i];
      const next=E.level(u,v,height);
      if(!low.lineClear(x,z,u,v,height))return false;
      const n=1+Math.floor(Math.hypot(u-x,v-z)/.47);
      for(let j=1;j<=n;j++)height=E.level(x+(u-x)*j/n,z+(v-z)*j/n,height)
   }
   const [x,z]=points.at(-1);
   return Math.abs(E.level(x,z,height)-E.level(x,z,ty))<.39
 }
 return {plan,lineClear:low.lineClear,check,rejoin:low.plan}
}
