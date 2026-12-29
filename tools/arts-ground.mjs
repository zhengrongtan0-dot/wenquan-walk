// Local profile, never substituted for a surveyed elevation.
// A resident confirmed the straight, level asphalt and the cut opposite the doors.
// The apron is higher than the avenue, and set behind the planted lip. The
// inferred section is constrained by the sight line from Wenrun, not a DEM.
import {deck} from '../src/levels.js'
import {accessX,boulevard,hospitalDrive,northBend,toBoulevard} from '../src/arts-plan.js'
import {mix,smooth} from '../src/campus-grade.js'
const road=deck.liberal,upper=deck.clinic
function profile(u,p){
 for(let i=1;i<p.length;i++)if(u<=p[i][0]){
   const [x,y]=p[i-1],[v,h]=p[i]
   return mix(y,h,Math.max(0,(u-x)/(v-x)))
 }
 return p.at(-1)[1]
}
const ledge=[[0,road],[.6,road+.22],[5.41,road+7.11],[6.15,road+7.39],[7.62,road+7.39],[11.23,9.92],[11.85,10.38],[12.85,10.38],[15.36,upper+.52],[15.99,upper]]
const slip=[[0,road],[.6,road+.12],[4.13,road+4.61],[5.53,road+4.61],[9.25,upper],[12,upper]]
export function artsGround(x,z,old){
 if(x<156||x>546||z< -89||z>487)return old
 const west=190-1.94*smooth(z,170,255)
 const w=smooth(x,west-23,west+4)*smooth(z,-62,-18)*smooth(z,482,441)
 const q=boulevard(z)
 const u=x-q
 let y=mix(old,road,w*smooth(u,33.9,9.1))
 if(x<341||z>465)return y
 const north=smooth(z,-87,-35),ramp=smooth(z,-28,-5)
 // The eastern approach is the only place where the plateau can be reached by road.
 const access=accessX(z),rise=smooth(z,219,68)
 const terrace=profile(x-371,ledge)
 const flank=profile(u-7.04,slip)
 const high=mix(upper,Math.max(upper,old),smooth(x,446,478)*smooth(z,10,92))
 let bed=mix(road,upper,smooth(x,391,406))
 bed=mix(bed,x>387?high:terrace,ramp)
 if(z>49){
   let cut=mix(flank,road+(upper-road)*rise,smooth(x,access-7.81,access-2.98))
   cut=mix(cut,Math.max(old,upper),smooth(x,access+4.93,access+32.32))
   const south=mix(profile(u-7.58,slip),Math.max(old,upper),smooth(u,16.74,39))
   cut=mix(cut,south,smooth(z,201,244))
   cut=mix(cut,road+(upper-road)*rise,smooth(Math.abs(x-access),7.51,3.92)*smooth(z,251,238))
   bed=mix(bed,cut,smooth(z,53,97))
   bed=mix(bed,old,smooth(z,394,458))
 }
 // Taper to the road behind the hospital. Keep the northern housing at its own level.
 if(z< -30){
    bed=mix(bed,mix(road,upper,smooth(x,397,409)),smooth(z,-31,-37))
    bed=mix(bed,deck.north,smooth(z,-39,-75))
    bed=mix(bed,road,smooth(Math.hypot(x-392.31,z+34.47),28,8.3))
 }
 if(x>431)bed=mix(bed,mix(upper,deck.north,smooth(x,439,539)),smooth(z,-9,-38)*smooth(x,431,444)*smooth(z,-76,-42))
 if(z>45&&x>411)bed=mix(bed,upper,smooth(z,77,49)*smooth(x,458,441))
 const amount=smooth(u,5.88,7.02)*smooth(x,546,479)*north*smooth(z,461,429)
 let final=mix(y,bed,amount)
 if(x>360&&x<414&&z>-42&&z<257){
    // Do not let a triangulated verge bleed over the hairpin or the apron.
    const k=smooth(Math.abs(x-access),7.95,3.76)*smooth(z,255,241)*smooth(z,-40,-15)
    final=mix(final,road+(upper-road)*rise,k)
    const cs=smooth(x,390,396)*smooth(z,-38,-26)*smooth(z,22,7)
    final=mix(final,upper,cs)
 }
 if(x>383&&z< -6){
    // Grade the northern service lane perpendicular to its centreline.
    let best=1e5
    for(let i=1;i<hospitalDrive.length;i++){
       const [a,b]=hospitalDrive[i-1],[c,d]=hospitalDrive[i]
       let t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((a-c)**2+(b-d)**2)))
       best=Math.min(best,Math.hypot(x-mix(a,c,t),z-mix(b,d,t)))
    }
    final=mix(final,mix(upper,-8.65,Math.min(1,Math.max(0,(x-439)/97))),smooth(best,12.7,4.58))
 }
 if(z<20&&x>335){
   const grade=mix(deck.north,road,Math.min(1,Math.max(0,(z+66.43)/31.96)))
   for(const line of [northBend,toBoulevard]){
      let best=1000
      for(let i=1;i<line.length;i++){
        const [a,b]=line[i-1],[c,d]=line[i]
        const t=Math.min(1,Math.max(0,((x-a)*(c-a)+(z-b)*(d-b))/((a-c)**2+(b-d)**2)))
        best=Math.min(best,Math.hypot(x-mix(a,c,t),z-mix(b,d,t)))
      }
      const fade=line===northBend?14.41:10.31
      final=mix(final,grade,smooth(best,fade,5.6)*smooth(x,335,344)*smooth(z,19,4))
   }
 }
 return final
}
