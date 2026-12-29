import * as T from 'three'
import {pi} from './engine.js'
// Local +Z is the front of the car. The profile uses (length, height).
// Axles and all glass are located in the same frame, including on grades.
const installed=new WeakSet()
const finishes=[0xf7f4ec,0x405365,0xbdc1c3,0x8a3937,0x303439,0xe3e8e8,0x395967,0x858b8e,0xdedcd5,0xe3e4e2]
function fleet(E){
 if(installed.has(E))return
 installed.add(E)
 function profile(key,points,depth,bevel){
   const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
   const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,steps:1})
   g.translate(0,0,-depth/2);g.rotateY(-pi/2)
   E.addGeo(key,g)
 }
 profile('vehicle',[[-2.09,.32],[-2.162,.54],[-2.08,.83],[-1.97,.89],[-1.03,.94],[.82,.914],[1.91,.81],[2.09,.71],[2.155,.52],[2.09,.32]],1.592,.082)
 profile('cabin',[[-1.77,.921],[-1.19,1.26],[-.89,1.378],[-.52,1.419],[.408,1.406],[1.184,.905]],1.41,.055)
 profile('wagon',[[-1.985,.932],[-1.81,1.495],[-1.566,1.578],[.336,1.572],[1.214,.921]],1.435,.054)
 profile('carWindow',[[-1.525,.971],[-.94,1.314],[-.38,1.337],[-.38,.971]],1.539,0)
 profile('vanWindow',[[-1.856,.986],[-1.684,1.47],[-.38,1.496],[-.38,.985]],1.56,0)
 profile('driveWindow',[[-.313,.969],[-.313,1.331],[.365,1.33],[.934,.969]],1.546,0)
 profile('vanDriveWindow',[[-.303,.986],[-.303,1.48],[.296,1.47],[.952,.986]],1.565,0)
}
export function car(E,x,z,angle,n=0){
 fleet(E)
 const wagon=n%3===1,c=finishes[(n+finishes.length)%finishes.length],t=0x273340,s=0x62737c
 const a=E.anchored(x,z,angle).sub(0,0,0,.042)
 a.shade(0,.025,0,3.4,6.9)
 a.shape('vehicle',0,0,0,1,1,1,c,0,0,0,1,'metal')
 a.box(0,.242,0,1.667,.189,3.99,0x292d31,0,1)
 a.shape(wagon?'wagon':'cabin',0,0,0,1,1,1,c,0,0,0,1,'metal')
 a.shape(wagon?'vanWindow':'carWindow',0,0,0,1,1,1,t,0,0,0,1,'metal')
 a.shape(wagon?'vanDriveWindow':'driveWindow',0,0,0,1,1,1,0x394c56,0,0,0,1,'metal')
 a.shape('box',0,wagon?1.306:1.204,wagon?.815:.84,1.341,.035,wagon?.96:.856,s,0,wagon?.637:.571,0,1,'metal')
 a.shape('box',0,wagon?1.244:1.185,wagon?-1.954:-1.396,1.272,.043,wagon?.49:.744,0x41545e,0,wagon?-1.261:-.546,0,1,'metal')
 if(wagon)for(let i of [-1,1])a.box(i*.52,1.65,-.61,.054,.047,1.87,t,0,2)
 a.box(0,.511,2.228,.93,.211,.022,0x293032,0,1)
 for(let i of [-1,1]){
    a.box(.617*i,.704,2.174,.407,.115,.061,0xf1ebd9,-i*.122,1)
    a.box(.632*i,.722,-2.193,.411,.152,.057,0xb63325,i*.15,1)
    a.box(.839*i,1.007,.699,.25,.128,.132,c,-i*.206,2,'metal')
    a.box(.841*i,1.011,.631,.182,.084,.023,s,-i*.206,2)
    a.box(.814*i,.941,-.125,.028,.026,3.03,0xc7cacc,0,2)
    a.box(0,.55,2.246*i,.425,.131,.014,n%5===1?0x63aa7b:0x285881,0,2)
    for(let j of [-1,1]){
       const p=.863*i,v=j*1.407
       a.shape('post',p,.322,v,.335,.211,.335,0x212324,0,0,pi/2,1)
       a.shape('disk',i*.975,.322,v,.202,.021,.202,0x969da0,0,0,pi/2,1,'metal')
       a.shape('post',i*.993,.322,v,.075,.031,.075,0x545e64,0,0,pi/2,2)
       for(let r=0;r<5;r++){
          const k=r*2*pi/5
          a.box(i*.99,.322+.132*Math.cos(k),v+.132*Math.sin(k),.013,.031,.032,t,0,2)
       }
       a.box(.88*i,.816,j===1?-.145:-1.22,.039,.045,.16,0xd4d3c8,0,2,'metal')
    }
 }
 a.block(0,0,1.876,4.48,wagon?1.7:1.52,0,0,'car')
}
// Markings have a longitudinal direction. Use one row orientation for both
// stall edges and the parked vehicles so the manoeuvring aisle stays open.
export function bays(E,M,x,z,angle,count,cars={},pitch=2.74,length=5.28){
 const a=E.anchored(x,z,angle)
 const stroke=(u,v,w,d)=>a.panel(u,.054,v,w,d,0,M.paint,1,1,true,1,0xfbf9e9)
 for(let i=0;i<=count;i++)stroke((i-count*.5)*pitch,0,.096,length)
 stroke(0,-length*.5,count*pitch,.098)
 for(let j=0;j<count;j++){
   const u=(j+.5-count*.5)*pitch
   for(let s of [-1,1]){
     stroke(u+s*(pitch*.5-.17),length*.5,.356,.095)
     a.box(u+s*.662,.125,-length*.5+.683,.584,.154,.116,0x4b4a44,0,2)
     a.box(u+s*.662,.204,-length*.5+.683,.27,.009,.117,0xf1b146,0,2)
   }
   if(cars[j]!=null)car(E,...a.at(u,.06),angle+(cars[j]%4===3?pi:0),cars[j])
 }
}
