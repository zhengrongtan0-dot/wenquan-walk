// Reconstruct the section in local metres. The exposed retaining slope, its
// planted crest, the stairs and the clinic forecourt are distinct surfaces.
// The measured library TIN is elsewhere and is never changed by this function.
import {sideFlight as F,sideElevation} from '../src/dining-plan.js'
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
// The lower service court runs below a separate paved terrace surrounded by a
// dry-stone wall. Keep the red walk, the high lawn and the through road distinct.
export function gardenBed(x,z,h){
 if(x<=345||x>=381||z<=-73||z>=0)return h
 const lane=nearest(x,z,northBend),street=nearest(x,z,toBoulevard)
 const offset=Math.abs(x-F.x)
 const far=smooth(z,-73,-65.6)
 const grade=mix(deck.dining,road,Math.min(1,Math.max(0,(z+66.43)/31.96)))
 const ramp=Math.max(grade,F.level-.2184*Math.max(0,-z-29.82))
 // The paved path slants towards the track. The two planting rings and
 // the trellis sit on a single table that is held above the road.
 const crest=mix(ramp,F.level,smooth(x,359.22,362.89)*smooth(z,-52.5,-36.38))
 const cut=smooth(x,351.75,352.21)*smooth(z,-17.72,-19.55)*smooth(x,381,377)
 const flank=smooth(x,351.75,352.21)*smooth(x,379,372.61)*smooth(z,-17.48,-20.88)
 const field=Math.max(cut,flank)
 const emb=smooth(street,6.84,10.6)*smooth(lane,5.04,10.67)
 const lower=smooth(x,346.55,347.63)*smooth(x,351.89,351.68)*smooth(z,-32.1,-31.43)
 const upper=smooth(z,-31.42,-31.94)*smooth(x,348.68,350.68)*smooth(x,357.58,355.2)
 let y=mix(h,road,lower)
 const pad=Math.max(field*(1-lower),upper)
 y=mix(y,crest,pad*emb*far)
 // The descent rejoins the north lane without a dip at the kerb.
 y=mix(y,ramp,smooth(x,351.34,353)*smooth(x,362.39,359.91)*smooth(z,-68,-61)*smooth(z,-40,-45))
 if(offset<F.width/2+.98&&z>F.end-2.3&&z<F.z+.82){
   const weight=smooth(offset,F.width/2+.605,F.width/2+.16)*smooth(z,F.end-2.25,F.end-.05)*smooth(z,F.z+.78,F.z+.21)
   const recess=.144*smooth(z,F.end,F.end+.59)*smooth(z,F.z,F.z-.56)
   y=mix(y,sideElevation(z,false)-recess,weight)
 }
 return y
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
    bed=mix(bed,deck.dining,smooth(z,-35,-71))
    if(x>431)bed=mix(bed,mix(upper,deck.dining,smooth(x,439,539)),smooth(z,-9,-38)*smooth(x,431,444)*smooth(z,-76,-42))
 }
 // Across the lower road the masonry is interrupted by a single staircase.
 // Grade the underlay just below the tread tops, including the lead-ins.
 if(v>20&&v<34&&u> -29&&u<1){
    const cut=smooth(Math.abs(v-S.v),4.6,1.98)
    bed=mix(bed,clinicStep(u,false),cut)
 }
 let final=mix(y,bed,smooth(x-q,5.75,7)*smooth(x,546,479)*smooth(z,-87,-48)*smooth(z,461,429))
 if(x>378&&z<22){
    const base=mix(upper,deck.dining+2.15,Math.min(1,Math.max(0,(x-439)/97)))
    final=mix(final,base,smooth(nearest(x,z,hospitalDrive),9.71,4.04))
 }
 if(z<20&&x>335){
    const grade=mix(deck.dining,road,Math.min(1,Math.max(0,(z+66.43)/31.96)))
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
 return gardenBed(x,z,final)
}
