// Scene metres. Primary footprints live in places.recut / places.extra.
// Sources for this interpretation are listed in 地图资料/建模对照说明.md.
// Survey data does not extend into this area. Do not treat an elevation here as an absolute Z.
export const artsOrder=[104,103,102,101,41,40,115,21]
export const artsNumber=id=>8-artsOrder.indexOf(id)
export const isArts=id=>artsOrder.includes(Number(id))
import {deck} from './levels.js'
export const artsPads=Object.fromEntries(artsOrder.map(id=>[id,deck.liberal]))
// Keep the entire through road on one datum, including the bend by the pitches.
export const eastDrive=[[363.96,23.86],[363.96,208.43],[365.36,247.65],[369.22,288.52],[371.81,317.2],[371.72,332.5],[369.13,378.11],[367.05,404.24],[364.94,418.3],[361.81,429.51]]
export function boulevard(z){
 let j=1
 while(j<eastDrive.length-1&&z>eastDrive[j][1])j++
 const [x,v]=eastDrive[j-1],[u,t]=eastDrive[j]
 return x+(u-x)*Math.max(0,Math.min(1,(z-v)/(t-v)))
}
// Geometry estimated from roof and path outlines. The entrance is on the west.
export const clinicCorner=[414.14,-29.45],clinicYaw=-.4032
export function outpatient(u,v){
 let c=Math.cos(clinicYaw),s=Math.sin(clinicYaw)
 return [clinicCorner[0]+u*c+v*s,clinicCorner[1]+v*c-u*s].map(a=>+a.toFixed(3))
}
// Court front faces local -u. The centre of the stairs lines up with the gate.
// Directions established from the clinic panorama. Dimensions are model estimates.
export function clinicLocal(x,z){
 let c=Math.cos(clinicYaw),s=Math.sin(clinicYaw),a=x-clinicCorner[0],b=z-clinicCorner[1]
 return [a*c-b*s,a*s+b*c]
}
export const stairCut={v:26.7,width:3.58,low:-22.05,high:-12.13,count:32}
const S=stairCut
S.rise=(deck.clinic-deck.liberal)/S.count
S.step=(S.high-S.low)/S.count
export function clinicStep(u,snap=true){
 const t=Math.min(S.count,Math.max(0,(u-S.low)/S.step))
 return deck.liberal+S.rise*(snap?Math.min(S.count,Math.floor(t+1e-5)+1):t)
}
export function clinicHeight(x,z){
 if(x<379||x>397||z< -19||z> -5)return null
 const [u,v]=clinicLocal(x,z)
 if(Math.abs(v-S.v)>S.width/2+.155||u<S.low-.75||u>S.high+1.27)return null
 return u<S.low?deck.liberal:clinicStep(u)
}
// The hospital road enters from the north. Only the stairs cross the cut.
export const hospitalDrive=[[536.11,-66.38],[504.45,-51.08],[476.14,-42.32],[445.35,-37.88],[425,-37.52],[412.67,-34.44],outpatient(-6.65,.25),outpatient(-6.65,20.15),outpatient(-6.65,40.8)]
export const clinicAccess=[[-29.26,27.5],[-23.13,27.5],[S.low-.32,27.5],[S.high+.32,27.5],[-10.33,27.5],[-6.65,27.3],[-1.58,26.7],[3.81,26.7],[11.63,26.7]].map(q=>outpatient(...q))
// Traced arms and the rear extension of the clinic. Front gate stays open.
export const clinicWings=[
  [0,6.36,.06,22.9],[6.36,12.12,.06,7.53],
  [0,6.82,30.52,53.32],[6.82,12.52,45.72,53.32],[16.08,26,53.4,73]
]
export const clockFoot=[282.64,369.73]
export const wingPads=[
 // owner, xmin,xmax,zmin,zmax, floors, main window aspect
 [104,262.52,282.46,74.11,102.71,1,0],
 [104,300.49,316.31,64.87,78.43,3,1],
 [103,327.74,345.96,107.19,124.61,1,0],
 [102,258.98,282.46,132.76,159.69,1,0],
 [102,300.49,316.31,155.33,171.02,3,1]
]
export const artsLinks=[
  // A bridge spans a walk. Args are both end points, width and number of enclosed storeys above the open ground floor.
  [104,275.42,57.99,275.42,74.72,7.77,0],
  [104,308.53,57.78,308.53,65.36,4.71,2],
  [103,308.53,78.14,308.53,86.69,4.71,2],
  [103,282.05,93.51,299.18,93.51,4.45,0],
  [103,334.87,101.73,334.87,107.68,4.86,0],
  [102,334.87,124.17,334.87,132.96,4.86,0],
  [102,282.05,141.52,299.26,141.52,4.45,0],
  [102,308.53,147.99,308.53,155.86,4.83,2],
  [101,308.53,170.38,308.53,178.59,4.83,2],
  [104,273.92,102.15,273.92,133.32,4.753,0],
  [41,271.45,245.01,271.45,274.86,4.197,1],
  [40,256.32,290.39,256.32,320.36,4.713,1],
  [115,237.9,336.82,237.9,364.15,4.212,1],
  [21,221.38,373.78,221.38,382.17,4.41,2],
  [21,251.55,373.78,251.55,392.38,4.97,2]
]
export const intervening=[
 [225,117.49,259,117.49,6.96],[258,117.49,321,117.49,5.93],
 [290.5,58.65,290.5,178.03,5.28],[272.63,58.41,272.63,74.4,5.24],
 [257,66.54,299,66.54,4.58],[266,171.42,299,171.42,3.8],
 [285.6,112.25,285.6,121.11,3.22],
 [355.4,26.26,355.4,207.82,4.63],
 [236.89,172.65,236.89,201.23,4.78,'wood'],
 [236.89,198.7,291.6,198.7,3.92],[262.7,198.7,262.7,210,3.81],
 [246.4,210.1,245.5,230,5.63],[245.5,230,259.84,237.45,4.883],
 [271.45,244.6,271.45,275,4.851],[236.21,265.48,271.45,265.48,3.94],
 [256.32,290.12,256.32,321.12,5.12],[229,305.91,279.16,305.91,3.7],
 [237.9,336.42,237.9,364.4,5.12],[187.61,351.43,291.45,351.43,4.13],
 [238.2,349.1,232.14,364.8,3.37],
 [214.32,377.47,228.36,377.47,3.785],[229.46,377.47,261.8,386.64,3.128],
 [298,210.3,319.77,211.9,4.44],[319.77,211.9,319.77,226,4.44],
 [318.42,248,318.42,264.4,4.85],[318.42,264.4,299.4,264.4,4.85],
 [299.4,264.4,297.54,420.8,4.42],[297.54,420.8,294.4,431.2,5.41],
 [272.93,306.56,293.58,306.56,3.521],[278.63,307,278.63,351.53,3.752],
 [276.23,351.56,299.53,351.56,4.86],[292.97,352,292.97,403.4,3.16],
 [186.61,408.46,294.04,408.46,4.262]
]
// Northern turn meets the lower foot of the planted cut, apart from the service drive.
export const northBend=[[527.52,-81.01],[430.82,-62.04],[406.58,-52.34],[392.31,-34.47],[373.62,-58.33],[356.89,-67.81],[342.63,-71.12]]
export const toBoulevard=[northBend[3],[380.96,-21.33],[369.17,-5.14],[364.47,9.13],eastDrive[0]]
export const eastWidth=10.68
// At the northern curve the batter follows the outside edge of the road.
// Return toe and crest of the exposed retaining face (not of the planted strip).
export function bankBounds(z){
 const j=z< -21.33?1:z< -5.14?2:z<9.13?3:4
 const [x,v]=toBoulevard[j-1],[u,t]=toBoulevard[j]
 const f=Math.min(1,Math.max(0,(z-v)/(t-v)))
 const from=[8.96,8.91,7.61,7.14,7.1],through=[5.8,5.98,5.51,4.96,4.92]
 const toe=(z>t?boulevard(z):x+f*(u-x))+from[j-1]*(1-f)+from[j]*f
 return [toe,toe+through[j-1]*(1-f)+through[j]*f]
}
