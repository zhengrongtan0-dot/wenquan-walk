import {pi,TAU,randomizer} from './engine.js'
import {treeDetail} from './botany.js'
import {branches} from './canopies.js'
import {bareCrown} from './crowns.js'
import {stair,stepAt,stairAngle,drops,surveyRuns,interval} from './survey-frame.js'

// These are the same planted sites, with young, narrow crowns. Local seeds
// isolate their branch details from the survey layout and the campus trees.
export function sapling(E,x,z,h,planted,birch=false){
 const phase=planted(),r=randomizer(Math.floor((x*2917+z*173)*41))
 const w=h*(.137+.056*r()),col=[0x678e40,0x86a342,0x658c45,0x87a84e][Math.floor(phase*4)]
 const a=E.anchored(x,z)
 const radius=birch?.076+h*.0047:.042+h*.0056
 const angle=r()*TAU,dx=Math.cos(angle)*h*.049,dz=Math.sin(angle)*h*.049
 a.shape('post',0,.317,0,radius,1.117,radius,birch?0xe0d8c4:0x645040)
 a.shape('post',0,.38,0,radius+.003,.748,radius+.004,birch?0xf0e7d6:0xd5c9ad,angle,0,0,1)
 a.shape('post',0,.805,0,radius+.008,.047,radius+.008,birch?0xe2ab35:0xaf7450,angle,0,0,birch?0:2)
 const mid=h*(.444+.08*r())
 a.line(0,.737,0,dx*.32,mid,dz*.32,radius*.92,birch?0xf5ebde:0x5e483b,0)
 a.line(dx*.32,mid,dz*.32,dx,h*.847,dz,birch?.057:.039,birch?0xc0b39f:0x695142,0)
 a.line(dx,h*.832,dz,dx*.67,h*1.056,dz*.71,.016,0x6a5543,1)
 if(birch){
    const seed=randomizer(Math.floor(389*x+z*76))
    for(let i=0;i<16;i++){
       const y=.194+(mid-.28)*(i+seed())/16,f=Math.max(0,(y-.737)/(mid-.737))
       const t=seed()*TAU,rad=y>.86?radius*.91:radius+.001
       a.shape('box',dx*.32*f+rad*Math.sin(t),y,dz*.32*f+rad*Math.cos(t),.032+.078*seed(),.015+seed()*.039,.022,i%4?0x66574d:0x907967,t,.07,.44*(seed()-.5),2)
    }
 }
 bareCrown(E,x,z,h,w*.931)
 const core=h*(.668+r()*.055)
 branches(E,x,core,z,w*1.19,h*.34,col,phase,true)
 treeDetail(E,x,z,h,w,core,col,phase)
 // Coarse leaves give a slim silhouette at a distance. Seasonal shoot
 // clusters, finer twigs and branch forks appear on the approach.
 a.shape('crown',dx*.49,core,dz*.49,w*.514,h*.218,w*.512,0x4d762c,angle)
 for(let k=0;k<4;k++){
    const d=(k+planted()*.73)*pi/2,reach=w*(.523+planted()*.362)
    const u=reach*Math.sin(d),v=reach*Math.cos(d),y=h*(.536+planted()*.219)
    const tone=[0x82a742,col,0x5f843a,0x90aa43][k]
    a.line(dx*.267,mid*.776,dz*.267,u*.68,y*.893,v*.68,.029,birch?0xb4a18c:0x72533b,1)
    a.line(u*.68,y*.893,v*.68,u*1.18,y+h*.205,v*1.18,.016,0x544236,1)
    a.shape('twig',u*.77,y,v*.77,w*.36,h*.146,w*.387,tone,d,.113,.059,0)
    a.shape('spire',u,y+.113,v,w*.452,h*.233,w*.458,tone,d,.17,.044,2,'shoots')
 }
 a.block(0,0,.234,.234,h*.55,0,0,'tree')
 E.trees.push([x,z,w,col])
}

// Walkway and rail follow exactly the same stations as the contact plane.
// Leave openings to the lawn at intermediate landings and both ends.
export function timberRails(E){
 const dy=interval/drops.length,half=stair.width/2
 const rail=0xe6b570,under=0xcc8c50,timber=0xa5653e
 for(let side of [-1,1]){
    // Local +Z points uphill. Coordinates are expressed as distance downhill.
    const a=E.anchored(...stepAt(stair.x+side*(half-.022),stair.start),stairAngle,0)
    function span(v0,y0,v1,y1,level=false){
       const length=v1-v0,drop=y0-y1,ang=Math.atan2(drop,length)
       const mid=stair.start-(v0+v1)*.5,y=(y0+y1)/2
       const n=Math.max(1,Math.ceil(length/2.25))
       for(let [b,t,w,c,q] of [[1.038,.094,.123,rail,0],[.707,.084,.081,rail,1],[.408,.088,.08,under,1],[.002,.208,.157,timber,0]]){
          a.shape('box',0,y+b,mid,w,t,Math.hypot(length,drop)+.044,c,0,-ang,0,q)
       }
       for(let j=0;j<n&&!level;j++){
          const z=mid+length*((j+.5)/n-.5),top=y0-drop*j/n
          a.block(0,z,.127,length/n+.021,1.404+drop/n,top-.337-drop/n,0,'rail')
       }
       if(level)a.block(0,mid,.127,length,1.343,y-.244,0,'rail')
       if(level)return
       for(let j=0;j<=n;j++){
          const z=stair.start-v0-j*length/n,b=y0-drop*j/n
          a.box(0,b+.39,z,.118,1.427,.125,timber)
          a.box(0,b+1.104,z,.148,.041,.148,rail,0,1)
          a.box(0,b+.133,z,.153,.165,.157,0x855438,0,1)
          for(let y of [.414,.701,1.032])a.shape('post',0,b+y,z,.022,.148,.022,0x625342,0,0,pi/2,2,'metal')
       }
    }
    for(let i=0;i<surveyRuns.length;i++){
       const {first,last}=surveyRuns[i],h=-i*stair.risers*dy
       span(first,h-dy*.51,last,h-dy*(stair.risers-.5))
       if([0,1,3,5].includes(i))span(last,h-dy*(stair.risers-.5),surveyRuns[i+1].first,h-dy*(stair.risers+.51),true)
    }
 }
}
