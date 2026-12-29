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
export const clinicAccess=[[365.39,245.78],[372.4,231.5],[378.85,214.15],[381.49,194.8],[383.48,170.95],[386.16,131.33],[389.26,91.45],[391.38,62.34],[391.58,42.07],[391.07,26.75],[392.85,12.66],[395.58,-1.54],[400.19,-14.05]]
export function accessX(z){
 let i=1;while(i<clinicAccess.length-1&&z<clinicAccess[i][1])i++
 let [x,v]=clinicAccess[i-1],[u,t]=clinicAccess[i]
 return x+(u-x)*Math.max(0,Math.min(1,(z-v)/(t-v)))
}
export const hospitalDrive=[[536.11,-66.38],[504.45,-51.08],[476.14,-42.32],[445.35,-37.88],[425,-37.52],[411.68,-31.45],[405.75,-23.56],clinicAccess.at(-1)]
export const clockFoot=[282.64,369.73]
export const wingPads=[
 // owner, xmin,xmax,zmin,zmax, floors, main window aspect
 [104,262.52,282.46,74.11,102.71,3,1],
 [104,300.49,316.31,64.87,78.43,3,1],
 [103,327.74,345.96,107.19,124.61,3,0],
 [102,258.98,282.46,132.76,159.69,3,1],
 [102,300.49,316.31,155.33,171.02,3,1]
]
export const rotundas={
 104:[325.166,50.47,4.858],103:[348.62,94.27,5.24],102:[348.62,140.48,5.24],
 101:[317.59,186.28,4.868],41:[311.994,237.87,4.95],40:[293.17,282.69,4.94],
 115:[272.04,332.57,3.67]
}
export const artsLinks=[
  // A bridge spans a walk. Args are both end points, width and number of enclosed storeys above the open ground floor.
  [104,275.42,57.99,275.42,74.72,7.77,2],
  [104,308.53,57.78,308.53,65.36,4.71,2],
  [103,282.05,93.51,299.18,93.51,4.45,2],
  [103,334.87,101.73,334.87,107.68,4.86,1],
  [102,282.05,141.52,299.26,141.52,4.45,2],
  [102,308.53,147.99,308.53,155.86,4.83,2],
  [104,273.92,102.15,273.92,133.32,4.753,1],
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
