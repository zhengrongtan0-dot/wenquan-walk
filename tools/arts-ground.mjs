// Reconstruct the section in local metres. The exposed retaining slope, its
// planted crest, the stairs and the clinic forecourt are distinct surfaces.
// The measured library TIN is elsewhere and is never changed by this function.
import {deck} from '../src/levels.js'
import {bankBounds,boulevard,hospitalDrive,northBend,toBoulevard,clinicLocal,stairCut as S,clinicStep} from '../src/arts-plan.js'
import {mix,smooth} from '../src/campus-grade.js'
const road=deck.liberal,upper=deck.clinic
function nearest(x,z,line){
 let best=1e5
 for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i]
    const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((a-c)**2+(b-d)**2)))
    best=Math.min(best,Math.hypot(x-mix(a,c,t),z-mix(b,d,t)))
 }
 return best
}
export function artsGround(x,z,old){
 if(x<156||x>546||z< -89||z>487)return old
 const west=190-1.94*smooth(z,170,255)
 const w=smooth(x,west-23,west+4)*smooth(z,-62,-18)*smooth(z,482,441)
 const q=boulevard(z)
 let y=mix(old,road,w*smooth(x-q,33.9,9.1))
 if(x<341||z>465)return y
 const [toe,lip]=bankBounds(z),[u,v]=clinicLocal(x,z)
 // Stone face with a narrow concrete coping. A green lip wraps round the
 // *south* side of the clinic court, out of the centreline of the stairs.
 const f=Math.max(0,Math.min(1,(x-toe)/(lip-toe)))
 const face=mix(road,upper,f)
 const height=7.98*smooth(v,30.7,42.3)*smooth(z,135,63)
 const peak=lip+4.03
 const rise=smooth(x,lip-.23,peak-.3)*smooth(x,peak+10.2,peak+.65)
 const garden=rise*height*mix(smooth(u,-11.13,-17.37),1,smooth(v,41.5,54.74))
 let pad=upper+garden
 if(z>-8&&x>lip+7.6){
    const hill=mix(upper,Math.max(upper,old),smooth(x,lip+8.6,lip+39.5))
    const keep=smooth(u,41,29.9)*smooth(v,84,74)
    pad+=(mix(hill,old,smooth(z,359,427))-upper)*(1-keep)
 }
 let bed=x>lip?pad:face
 if(z< -22){
    bed=mix(bed,deck.north,smooth(z,-35,-71))
    if(x>431)bed=mix(bed,mix(upper,deck.north,smooth(x,439,539)),smooth(z,-9,-38)*smooth(x,431,444)*smooth(z,-76,-42))
 }
 // Across the lower road the masonry is interrupted by a single staircase.
 // Grade the underlay just below the tread tops, including the lead-ins.
 if(v>20&&v<34&&u> -29&&u<1){
    const cut=smooth(Math.abs(v-S.v),4.6,1.98)
    bed=mix(bed,clinicStep(u,false),cut)
 }
 let final=mix(y,bed,smooth(x-q,5.75,7)*smooth(x,546,479)*smooth(z,-87,-48)*smooth(z,461,429))
 if(x>378&&z<22){
    const base=mix(upper,-8.65,Math.min(1,Math.max(0,(x-439)/97)))
    final=mix(final,base,smooth(nearest(x,z,hospitalDrive),9.71,4.04))
 }
 if(z<20&&x>335){
    const grade=mix(deck.north,road,Math.min(1,Math.max(0,(z+66.43)/31.96)))
    const strength=smooth(x,335,344)*smooth(z,19,4)
    final=mix(final,grade,smooth(nearest(x,z,northBend),13.22,5.67)*strength)
    final=mix(final,grade,smooth(nearest(x,z,toBoulevard),6.95,5.62)*strength)
 }
 // Cut the terrain under the treads last. The service road at the crest
 // must not lift the last few triangles through the upper steps.
 if(Math.abs(v-S.v)<2.36&&u>S.low-.97&&u<S.high+1.58){
    const recess=.155*smooth(u,S.low-.81,S.low+.68)*smooth(u,S.high+.04,S.high-1.31)
    return mix(final,clinicStep(u,false)-recess,smooth(Math.abs(v-S.v),2.36,2.01))
 }
 return final
}
