// Axes in scene metres. Facing the library, -X is left. A photo is
// evidence of the lettering, not a survey of the post's centre or height.
// name, x, z, yaw (along the road), setting, main label on the map
export const nameplates=[
 ['树人大道',-44.78,238.66,1.513,'一教西北侧，中轴左路',true],
 ['胡杨大道',33.14,246.21,1.574,'一教与中央步道之间',true],
 ['树人大道',-9.49,444.91,1.571,'南门内左侧',true],
 ['胡杨大道',10.89,464.62,1.535,'南门内右侧',true],
 ['树人大道',-35.73,305.44,1.513,'校训石西北侧',false],
 ['胡杨大道',42.86,300.74,1.574,'一教西南侧',false],
 ['潭秋路',274.14,203.61,.0129,'文五外国语学院一侧',true],
 ['潭秋路',-111.4,211.89,-.229,'西侧弯道',true],
 ['润莲路',370.82,56.92,1.571,'文八对面护坡脚',true],
 ['润莲路',356.51,1.55,1.479,'博雅餐厅东侧',false],
 ['茂林路',241.86,246.61,1.444,'文四西侧',true],
 ['秀松路',91.12,-31.54,1.346,'图书馆东侧环路',true],
 ['秀松路',-90.49,21.36,1.57,'图书馆西侧停车区',false],
 ['重远路',-37.89,-235.96,-.139,'五餐至田径场坡路北侧',true],
 ['高琳路',22.54,411.13,-.041,'行政楼以南路口',true],
 ['高琳路',-22.55,421.2,.046,'树人大道西侧路口',false],
 ['国桢路',347.77,-131.22,1.542,'北苑一侧',true]
]
export const signRows=()=>nameplates.map(s=>s.slice(0,4))
export function plateEnds(yaw){
 return Math.abs(Math.sin(yaw))>Math.SQRT1_2
   ?Math.sin(yaw)>0?'SN':'NS'
   :Math.cos(yaw)>0?'WE':'EW'
}
export function avenueName(x,z){
 if(z>=212&&z<364){
   const u=z<311?[-39.3-(z-214)*.058,37.6+(z-212)*.005]:
     z<349?[-45+(z-326)*.43,38-(z-311)*.126]:[-37+(z-349)*.68,33.3-(z-349)*.648]
   if(Math.abs(x-u[0])<8.3)return '树人大道'
   if(Math.abs(x-u[1])<8.3)return '胡杨大道'
 }
 if(z>374&&z<521){
    if(Math.abs(x+14.5)<9.85)return '树人大道'
    if(Math.abs(x-18.6+(z-371.2)*.036)<9.85)return '胡杨大道'
    if(Math.abs(x)<7.9)return '南门 · 中央步道'
 }
 return ''
}
