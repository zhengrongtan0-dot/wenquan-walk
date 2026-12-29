// Faculty row. Shape data is shared with the route, elevation model and exports.
// Small façade elements are an interpretation, not a record of individual windows.
import {pi} from './engine.js'
import {dressed} from './stonework.js'
import {windowTrim} from './facade-trim.js'
import {artsLinks,wingPads,rotundas,artsNumber,intervening,outpatient,clinicYaw} from './arts-plan.js'
import {deck} from './levels.js'
import places from './places.json' with {type:'json'}
const sides=[-1,1],light=0xf1e3cc,stone=0xd2b698,sill=0x9e846b,bronze=0x674639,mullion=0x484044
const group=id=>(id>99?'S':'B')+String(id).padStart(3,'0')
function joint(a,x,y,z,w,h,d,c){
 a.box(x,y,z,w,h,d,c,0,1)
}
function pier(E,a,x,h,c,w=1.25,z=.31){
 a.box(x,h/2,z,w,h,.66,c)
 dressed(E,a,x,h/2,z+.336,w,h,c,'ashlar',1)
 a.box(x,1.95,z,w+.18,3.9,.78,0xb9a18b)
 dressed(E,a,x,1.95,z+.396,w+.165,3.9,0xc2b09b,'rubble',1)
 for(const [y,v,d,t] of [[.27,.52,1.03,sill],[4.02,.24,.93,light],[4.29,.185,.81,bronze],[h-1.23,.29,.88,sill],[h-.2,.4,.95,light]]){
    a.box(x,y,z,w+.265,v,d,t,0,y<1?1:0)
 }
 a.block(x,z,w+.17,.72,h)
}
function halfBay(E,M,a,h,r,floors,dark){
 // The curved stair end rises above a recessed, walk-through ground-floor portico.
 const bay=a.sub(0,-.59)
 const low=5.15,high=h+.5,span=high-low,steps=16,period=pi/steps
 for(let j=0;j<steps;j++){
    const b=bay.sub(0,0,(j+.5)*period-pi/2)
    const w=2*r*Math.tan(period/2)
    b.box(0,low+span/2,r-.124,w+.032,span,.235,0x43606c)
    b.panel(0,low+span/2,r+.009,w+.003,span,0,M.facade('atrium'),.25,(floors-1)/4,false,0,dark?0xe1eeff:0xfff4e7)
    b.box(-w*.5,low+span/2,r+.024,j%4?.086:.15,span,.14,j%4?mullion:light,0,1)
    for(let k=1;k<floors-1;k++){
       const y=low+span*k/(floors-1)
       b.box(0,y,r+.094,w+.067,.359,.275,dark?0x937766:0xc7ab85,0,1)
       joint(b,0,y+.21,r+.168,w+.09,.067,.205,light)
       joint(b,0,y-.34,r+.093,w+.069,.135,.16,mullion)
    }
    for(const [y,t,c,d] of [[low,.42,stone,.42],[low-.19,.162,bronze,.49],[high-.32,.89,stone,.38],[high+.136,.18,light,.54],[high+.31,.166,bronze,.71]])
       b.box(0,y,r+.02,w+.15,t,d,c)
 }
 // Close the top and soffit with actual slabs, with no geometry across the door at eye level.
 for(const [y,t,c] of [[high+.19,.36,dark?0x649081:0xbab7aa],[low-.12,.33,0xd5c8b1]]){
   bay.shape('disk',0,y,0,r+.18,t,r+.18,c)
 }
 for(let s of sides){
    let x=s*(r-.71)
    a.shape('post',x,2.42,1.96,.231,4.75,.231,0xece3ce)
    for(let [y,t,r0,c] of [[.298,.595,.4,sill],[.633,.11,.332,light],[4.49,.244,.334,light]])a.shape('post',x,y,1.96,r0,t,r0,c)
    a.block(x,1.96,.66,.66,4.8,0,0,'post')
 }
}
export function artsFacade(E,M,G,id,door,h,nFloors,edges){
 const {a}=door,n=artsNumber(id),green=n<=4,rot=rotundas[id],cream=green?0xe4cfac:0xe5c6a6
 for(const e of edges){
   const b=e.a,L=e.length
   if(L<1.2)continue
   b.box(0,4.38,.097,L+.16,.273,.537,0xb7a18f)
   b.box(0,h-.99,.116,L+.13,.171,.568,light)
   b.box(0,h+.186,.112,L+.13,.34,.524,green?0x537562:0x744743)
   b.box(0,h+.461,.146,L+.19,.157,.598,0xf5dfb9)
   if(L<12.5)continue
   if(e!==door.edge){
      joint(b,0,.69,.13,L,.318,.28,0x9e867a)
      dressed(E,b,0,.664,.278,L,.665,0xbda390,'rubble')
   }
   if(L>21){
      const cells=Math.max(1,Math.round(L/3.76))
      for(let j=0;j<=cells;j++){
         if(j>0&&j<cells&&j%4)continue
         const x=j===0?-L/2+.33:j===cells?L/2-.33:L*(j/cells-.5)
         if(e===door.edge&&Math.abs(x-door.offset)<6.7)continue
         b.box(x,(h-.85)/2,.111,.6,h-.85,.399,cream)
         joint(b,x,h-1.2,.224,.78,.261,.54,light)
         dressed(E,b,x,(h+3)/2,.321,.59,h-4.8,cream,'fluted')
      }
   }
 }
 const radius=rot?rot[2]:0
 if(rot)halfBay(E,M,a,h,radius,nFloors,green)
 else{
    // The east end of the first block is joined to the square clock base.
    a.box(0,12.47,.515,11.73,15.72,1.52,0xd9c0a2)
    a.panel(0,12.48,1.296,9.64,14.85,0,M.facade('atrium'),1,1)
    for(let k=-2;k<=2;k++)a.box(k*2.37,12.54,1.5,.278,15,.418,light)
    for(let k=0;k<4;k++)a.box(0,5.13+k*3.74,1.54,9.67,.35,.29,0x865c50)
 }
 for(let s of sides){
    const x=s*5.44
    pier(E,a,x,h+.317,cream,id===115?.91:1.21,.69)
    a.box(s*4.22,2.01,.074,.34,4.07,.291,0xbc9b74)
    a.line(s*3.37,2.29,2.53,s*3.37,3.37,2.53,.047,0xffe5b6,1)
    a.box(s*3.37,2.82,2.52,.27,1.12,.19,0xfff0c7,0,1,'glow')
 }
 let lip=rot?Math.max(radius+.133,3.91):3.64
 a.box(0,4.356,lip/2,10.84,.371,lip,0xebddc7)
 a.box(0,4.179,lip/2,10.36,.132,lip-.17,0xb79268)
 a.block(0,lip/2,10.81,lip,.52,4.03)
 a.box(0,4.79,lip-.164,10.48,1.122,.48,bronze)
 for(let y of [4.293,5.281])joint(a,0,y,lip+.11,10.39,.047,.081,0xd8b178)
 a.sign(places.aliases[id],0,4.77,lip+.112,3.78,.963,0,'#ffdfa0',null,{script:true})
 a.sign('文科'+n+'号楼',-5.459,2.32,1.111,id===115?.87:1.25,.465,0,'#fff0d8','#8c372b')
 for(let j=-3;j<=3;j++)a.shape('disk',j*1.29,4.102,lip-.72,.111,.036,.111,0xfff3cb,0,0,0,2,'glow')
 const len=id===104?26.98:id===101?34.52:id===21?10.6:id===115?22:9.64
 const [x,z]=a.at(0,len/2)
 G.square(x,z,16.69,len,M.stone,pi/2,.036,5.4)
 for(let s of sides){
    let [x1,z1]=a.at(s*7.55,len/2)
    E.decal(x1,.038,z1,.65,len,M.walk,.13,len/4,pi/2,0xa46653)
 }
}

function wing(E,M,id,a,w,d,f,glass=false){
 const [x,z]=a.at(0,0),h=f===1?5.18:4.46+(f-1)*3.98+.71,hue=f===1?0xd99785:stone
 a.box(0,h/2,0,w,h,d,hue)
 a.block(0,0,w,d,h)
 a.box(0,h-.52,0,w+.43,.72,d+.43,f===1?0x925a49:bronze)
 a.box(0,h-.095,0,w+.62,.19,d+.62,light)
 a.box(0,h+.027,0,w-.66,.085,d-.66,0xb5aea1)
 let points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>a.at(u*w/2,v*d/2))
 E.plans.push({x,z,w,d,points,yaw:id===79?clinicYaw:0,modelHeight:h+.07,nFloors:f,kind:'wing',name:places.uses[id]+'附翼',color:id===79?'#dda373':'#c68956'})
 for(let i=0;i<4;i++){
    let L=i%2?d:w
    let b=a.sub(0,0,i*pi/2).sub(0,(i%2?w:d)/2)
    const n=Math.max(2,Math.round(L/3.38)),span=L-1.63
    b.panel(0,h/2-.028,.017,span,h-1.98,0,M.facade('faculty'),n/4,f/4,false,0,f===1?0xf1bca8:0xffffff)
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
 const rd=E.canvasMat('RedAndGoldBrick',()=>M.walk.map)
 for(let [x,z,u,v,w,k] of intervening)G.road(x,z,u,v,w,k||'path')
 // A narrow, meandering course of contrasting pavers follows the forecourts.
 const p=[[349.12,26.18],[349.1,41.73],[350.9,47.13],[351.48,58.24],[348.94,67.1],[345.83,69.71],[336.2,69.64],[333.59,65.61],[333.45,51.04],[335.38,32.86],[335.33,24.82]]
 const stripes=[p,[[349.15,68.88],[354.22,87],[355,112.83],[355,143.79],[355.8,157.53],[349.22,162.16],[332.98,163.98],[328.7,167.07],[328.69,179.75],[333.6,183.27],[343.63,185.81],[349.97,187.52],[352.49,191.85],[352.33,199.14],[356.26,208.34]]]
 for(const path of stripes)for(let i=1;i<path.length;i++){
   let [x,z]=path[i-1],[u,v]=path[i],l=Math.hypot(u-x,v-z),k=Math.atan2(u-x,v-z)
   E.decal((x+u)/2,.043+i*.000102,(z+v)/2,2.96,l+.78,rd,.63,l*.212,k,0xa85942)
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
 E.groupAs('B079')
 wing(E,M,79,E.anchored(...outpatient(3.71,42.78),clinicYaw,deck.clinic),7.42,20.68,1)
 wing(E,M,79,E.anchored(...outpatient(9.83,50.35),clinicYaw,deck.clinic),5.06,5.54,1)
 E.groupAs('ArtsWalk')
 walkway(E,M,G)
}
