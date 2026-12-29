// Route 63 in the supplementary plan is a footpath. Two aerial viewpoints
// show the stair running parallel to the long east wall of the southern hall.
// These dimensions are inferred from the traced footprint, not levelling data.
import {deck} from './levels.js'
export const hallIds=[42,106]
export const hallTop=19.27
export const northOpening=.238
export const sideFlight={x:355.12,z:-6.22,width:5.53,run:.519,count:18,landing:1.973,per:6,rise:.16}
const S=sideFlight
export function sideTread(i){
   return S.z-S.run*i-S.landing*Math.min(2,Math.floor(i/S.per))
}
S.end=+sideTread(S.count).toFixed(4)
S.level=deck.liberal+S.count*S.rise
export function sideElevation(z,snap=true){
   let m=Math.max(0,S.z-z),unit=S.run*S.per
   for(let j=1;j<=2;j++)m-=Math.min(S.landing,Math.max(0,m-unit*j))
   return deck.liberal+Math.min(S.count,snap?Math.max(0,Math.ceil((m-.000001)/S.run)):m/S.run)*S.rise
}
export function sideHeight(x,z){
 if(Math.abs(x-S.x)>S.width/2+.12||z>S.z+.19||z<S.end-.12)return null
 return sideElevation(z)
}
export const gardenRoute=[63,4.5,[355.12,23.13],[S.x,S.z],[S.x,S.end],[S.x,-30.06],[357.03,-48.92],[356.89,-67.81]]
export const trellisPath=[[359.69,-25.16],[362.55,-23.49],[365.91,-23.5],[368.62,-24.48],[370.41,-26.92],[370.78,-30.42],[369.92,-33.39],[368.21,-35.95]]
export const hallTrees=[[363.25,-28.27],[363.96,-31.1]]
export const northCourt=[[354.06,-83.75],[410.01,-83.03],[413.41,-69.81],[401.23,-58.68],[387.27,-54.44],[373.42,-64.65],[360.02,-71.23],[354.13,-73.19]]
