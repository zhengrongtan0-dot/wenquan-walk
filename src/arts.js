// Faculty row. Shape data is shared with the route, elevation model and exports.
// Small façade elements are an interpretation, not a record of individual windows.
import {pi} from './engine.js'
import {windowTrim} from './facade-trim.js'
import {artsLinks,wingPads,artsNumber,intervening} from './arts-plan.js'
import {deck} from './levels.js'
import places from './places.json' with {type:'json'}
const sides=[-1,1],light=0xf1e3cc,stone=0xd2b698,sill=0x9e846b,bronze=0x674639
const group=id=>(id>99?'S':'B')+String(id).padStart(3,'0')
function wing(E,M,id,a,w,d,f,glass=false){
 const [x,z]=a.at(0,0),h=f===1?5.18:4.46+(f-1)*3.98+.71,hue=f===1?0xa48677:stone
 a.box(0,h/2,0,w,h,d,hue)
 a.block(0,0,w,d,h)
 a.box(0,h-.52,0,w+.43,.72,d+.43,f===1?0x925a49:bronze)
 a.box(0,h-.095,0,w+.62,.19,d+.62,light)
 a.box(0,h+.027,0,w-.66,.085,d-.66,0xb5aea1)
 let points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>a.at(u*w/2,v*d/2))
 E.plans.push({x,z,w,d,points,yaw:0,modelHeight:h+.07,nFloors:f,kind:'wing',name:places.uses[id]+'附翼',color:'#c68956'})
 for(let i=0;i<4;i++){
    let L=i%2?d:w
    let b=a.sub(0,0,i*pi/2).sub(0,(i%2?w:d)/2)
    const n=Math.max(2,Math.round(L/3.38)),span=L-1.63
    b.panel(0,h/2-.028,.017,span,h-1.98,0,M.facade('faculty'),n/4,f/4,false,0,f===1?0xcca68b:0xffffff)
    windowTrim(b.sub(0,.019),span,.962,h-1.98,n,f,'faculty',true)
    b.box(0,.435,.074,L,.87,.22,0xb1987d)
    b.box(0,.946,.094,L,.176,.262,light)
    if(f>1){
       b.box(0,4.55,.094,L,.198,.262,light)
       for(let s of sides)b.box(s*(L/2-.453),(h-1)/2,.22,.714,h-1,.547,0xeab3aa)
    }
    if(glass&&i%2===0){
       b.box(0,h*.63,.31,6.52,h-4.26,.68,0xaf8867)
       b.panel(0,h*.63,.658,5.92,h-4.62,0,M.facade('atrium'),.75,.5)
       for(let j=-2;j<=2;j++)b.box(j*1.464,h*.63,.71,.12,h-4.57,.176,light)
    }
 }
}
function bridge(E,M,id,x,z,u,v,w,f){
 const L=Math.hypot(u-x,v-z),rot=Math.atan2(z-v,u-x)
 const a=E.anchored((x+u)/2,(z+v)/2,rot,deck.liberal)
 const low=4.58,h=3.94*f,top=low+h,green=artsNumber(id)<5
 if(f===0){
   // Open single-height colonnade by the two low roofs beside Lixing.
   a.box(0,4.397,0,L+.293,.376,w,0xd1ae8e)
   a.box(0,4.65,0,L+.2,.177,w-.446,0xa78e82)
   a.block(0,0,L,w,.797,4.15)
   for(let s of sides){
      const z=s*w/2
      a.box(0,4.639,z,L+.221,.875,.396,0x996955)
      a.box(0,5.051,z,L+.333,.122,.443,0xd7b997)
      for(let j=0;j<L/6.5;j++){
         const k=(j+.5)*L/Math.ceil(L/6.5)-L/2
         a.box(k,2.13,z-s*.448,.49,4.246,.49,0xd5b895)
         a.box(k,.543,z-s*.448,.626,1.07,.624,sill)
         a.block(k,z-s*.448,.625,.624,4.26,0,0,'post')
      }
   }
   E.squares.push([(x+u)/2,(z+v)/2,L,w,rot,'#b9947c'])
   return
 }
 a.box(0,low+h*.5,0,L+.34,h,w,green?0xcdb9a5:0xcea780)
 a.block(0,0,L,w,h+.32,low-.138)
 a.box(0,low,0,L+.123,.38,w+.42,0xc0ada0)
 a.box(0,low+.16,0,L+.138,.131,w+.63,light)
 a.box(0,top-.33,0,L+.11,.51,w+.308,green?0x5e756d:0x754f44)
 a.box(0,top+.029,0,L+.24,.24,w+.622,light)
 a.box(0,top+.15,0,L,.114,w,green?0x698576:0xa29481)
 for(let side of sides){
    const b=a.sub(0,side*w/2,side>0?0:pi)
    for(let i=0;i<f;i++){
       const k=Math.max(3,Math.round((L-.65)/1.49))
       let y=low+1.85+i*3.94
       b.panel(0,y,.022,L-.483,2.58,0,M.facade('atrium'),k/4,.25)
       for(let j=0;j<=k;j++){
          const x=(j/k-.5)*(L-.45),heavy=j%3===0||j===k
          b.box(x,y,.097,heavy?.161:.065,2.65,heavy?.253:.116,heavy?0xf4d9b7:0x414651,0,heavy?0:1)
       }
       for(let j of [-1,1])b.box(0,y+j*1.332,.11,L,.15,.28,light,0,1)
       b.box(0,y+.68,.128,L,.076,.106,0x514648,0,1)
    }
    for(let j=0;j<Math.floor(L/9);j++){
       let q=(j-(Math.floor(L/9)-1)/2)*8.3
       b.box(q,low-.248,-.59,.258,.09,1.04,0xfff2bc,0,1,'glow')
    }
    const supports=L>22?[-.32,.32]:L>11?[-.35,.35]:[]
    for(let fraction of supports){
       const c=b.sub(L*fraction,-.33)
       c.box(0,low/2,0,.642,low,.644,0xe1c8a3)
       c.box(0,low-.43,0,.938,.53,.88,light)
       c.box(0,.561,0,.762,1.121,.788,sill)
       c.block(0,0,.762,.787,low,0,0,'post')
       for(let s of sides)c.line(.21*s,3.47,0,1.15*s,4.4,0,.127,stone,1,'box')
    }
 }
 E.squares.push([(x+u)/2,(z+v)/2,L,w,rot,green?'#8a9e8e':'#c39d78'])
}
function walkway(E,M,G){
 for(let [x,z,u,v,w,k] of intervening)G.road(x,z,u,v,w,k||'path')
 // The broad stone forecourts share a red-brick strip and drain along the road.
 for(const [x,z,w,d] of [[342.18,53.47,32.52,53.44],[338,71.98,40,27.54],[353.92,117.11,8.85,61.09],[337.84,162.62,40.75,28.45],[338,193.51,39.83,29.67]]){
    G.square(x,z,w,d,M.paving,0,.02614,5.46)
 }
 for(let [x,z,w,d] of [[355.95,116.55,3.772,182.5],[326.62,37.23,49.6,2.23],[334.27,63.2,34.3,2.633],[335.7,81.93,36.52,2.41],[335.7,151.41,36.52,2.41],[340,174.1,29.442,2.08],[330.1,198.24,52.743,2.65]]){
    E.decal(x,.03518,z,w,d,M.paving,w/5.37,d/5.37,0,0xc48679)
 }
 G.square(352.87,140.8,7.8,21.2,M.walk,0,.027)
 G.square(352.88,94.18,7.6,22.91,M.walk,0,.027)
 G.square(237.18,186.28,9.71,27.48,M.wood,0,.031,4.91)
 for(let x of [232.83,241.56])for(let z of [177.4,183.19,189.1,195.34])G.bench(x,z,x<236?pi/2:-pi/2)
}
export function artsCampus(E,M,G){
 for(let [id,left,right,near,far,f,glass] of wingPads){
   E.groupAs(group(id))
   wing(E,M,id,E.anchored((left+right)/2,(near+far)/2),right-left,far-near,f,glass)
 }
 for(let args of artsLinks){E.groupAs(group(args[0]));bridge(E,M,...args)}
 E.groupAs('ArtsWalk')
 walkway(E,M,G)
}
