import * as T from 'three'
import {pi,texture,randomizer} from './engine.js'
import {dressed} from './stonework.js'
import {crest} from './insignia.js'

// South gate. Looking out from campus, a square pier and a much lower
// glazed guard wing flank each vehicle lane. The inset crest is on all four faces.
export function gateTowers(E){
 const stone=0xe3c9a7,reveal=0x8a6d57,cap=0xf4debd,slab=0xd4b394,joint=0x674738,black=0x483a37
 const seal=crest(E)
 const glazing=E.canvasMat('South_gate_glass',()=>texture(512,512,(c,w,h)=>{
   const r=randomizer(561),grad=c.createLinearGradient(0,0,w*.27,h)
   for(let [s,t] of [[0,'#29404c'],[.65,'#526971'],[.8,'#223836'],[1,'#172824']])grad.addColorStop(s,t)
   c.fillStyle=grad;c.fillRect(0,0,w,h)
   for(let i=0;i<45;i++){
     c.fillStyle=i%2?'#abc3cb0a':'#1426290f';c.fillRect(r()*w,0,r()*76+2,h)
   }
   for(let i=0;i<170;i++){
     c.fillStyle=i%2?'#1e372b4f':'#1a2e2f5d';c.beginPath();c.arc(r()*w,397+r()*83,r()*41+3,0,pi*2);c.fill()
   }
   c.fillStyle='#10130f57';c.fillRect(0,0,w,17);c.fillRect(0,0,9,h);c.fillRect(w-9,0,9,h)
   c.fillStyle='#9cb6bd34';c.beginPath();c.moveTo(88,0);c.lineTo(246,0);c.lineTo(0,406);c.lineTo(0,296);c.fill()
 }))
 E.addGeo('towerCap',new T.CylinderGeometry(.65,.70710678,1,4,1,false,pi/4))
 const panel=(a,w,h,y,v,n)=>{
    a.box(0,y,v,w+.14,h+.16,.114,0x282b2b)
    a.panel(0,y,v+.064,w,h,0,glazing)
    for(let j=0;j<=n;j++){
       let u=-w*.5+j*w/n
       a.box(u,y,v+.096,j===0||j===n?.109:.056,h+.09,.097,0x352f2c,0,1)
       a.box(u+.025,y,v+.146,.011,h+.06,.008,0x867564,0,2)
    }
    for(let k of [-.5,.194,.5])a.box(0,y+k*h,v+.098,w+.05,.083,.1,0x352f2c,0,1)
 }
 return function tower(g,s){
   // A square core leaves real space behind the projecting outer jambs.
   g.block(0,0,7.05,7.05,16.89)
   g.box(0,7.89,0,6.14,15.78,6.14,stone)
   for(let [y,w,h,col] of [[.21,7.33,.42,joint],[.54,7.13,.26,reveal],[.789,7.07,.23,cap],
      [1,6.94,.177,slab],[5.576,6.98,.214,slab],[5.762,7.17,.17,cap],
      [6.006,7.09,.319,slab],[6.214,7.03,.035,reveal],
      [15.37,7.18,.321,slab],[15.583,7.38,.101,reveal],[15.747,7.53,.225,stone],
      [15.981,7.727,.231,cap],[16.137,7.816,.082,black],[16.269,7.876,.181,0x974a36],
      [16.404,7.938,.094,0x6c392c]])g.box(0,y,0,w,h,w,col)
   g.shape('towerCap',0,16.76,0,7.68,.71,7.68,0x423b36)
   g.box(0,17.128,0,7.09,.098,7.09,0x6c4a37)
   g.box(0,17.21,0,6.93,.072,6.93,0x977563)
   for(let u of [-3.131,3.131])for(let v of [-3.131,3.131]){
      g.box(u,8.21,v,.792,14.78,.792,stone)
      g.box(u,1.16,v,.86,.314,.86,cap)
   }
   for(let f=0;f<4;f++){
      const a=g.sub(0,0,f*pi/2)
      const b=a.sub(0,3.074)
      for(let s1 of [-1,1]){
        b.box(s1*2.519,8.08,.166,.587,14.23,.57,stone)
        dressed(E,b,s1*2.894,8.065,.457,1.258,14.27,0xefd5b1)
        b.box(s1*2.268,10.72,.067,.123,7.84,.21,cap)
        b.box(s1*2.41,3.44,.221,.793,4.11,.417,slab)
        b.box(s1*2.006,3.44,.133,.143,4.12,.255,cap)
        b.box(s1*1.863,3.44,.057,.109,4.07,.125,reveal)
      }
      for(let [cy,ht] of [[6.98,1.536],[14.108,2.214]]){
        b.box(0,cy,.17,4.77,ht,.569,stone)
        dressed(E,b,0,cy,.461,4.71,ht,0xedd2ae)
      }
      // Square, stepped shadow reveal. The inner stone slab hangs down
      // from the lintel, with a separate square limestone boss for the seal.
      b.box(0,10.38,.006,4.78,5.37,.063,0x5a4538)
      for(let [w,h,z,d,c] of [[4.522,5.16,.062,.096,0x785b43],[4.08,4.83,.117,.096,0x95765b],[3.63,4.5,.171,.091,0xb69172]]){
         for(let t of [-1,1]){
           b.box(t*(w-.24)*.5,10.38,z,.237,h,d,c)
           b.box(0,10.38+t*(h-.16)*.5,z,w-.405,.16,d,c)
         }
      }
      b.box(0,11.18,.185,2.64,3.79,.258,0xd3b08a)
      dressed(E,b,0,11.18,.318,2.638,3.778,0xe4c29e)
      b.box(0,10.656,.33,2.381,2.381,.181,reveal)
      b.box(0,10.679,.406,2.307,2.307,.183,cap)
      b.box(0,10.679,.492,2.112,2.112,.092,0xf4e2ca)
      b.panel(0,10.679,.543,1.49,1.49,0,seal)
      for(let side of [-1,1]){
         b.shape('box',side*1.48,8.003,.233,.31,.152,.271,0x312c28,0,-.56,0,1)
         b.shape('box',side*1.48,8.063,.351,.253,.088,.032,0xfff4c0,0,-.56,0,2,'glow')
      }
      b.box(0,7.74,.191,4.785,.123,.6,cap)
      b.box(0,13.059,.211,4.759,.145,.61,cap)
      b.box(0,3.261,.022,3.77,4.322,.111,joint)
      panel(b,3.46,3.88,3.529,.091,5)
      b.box(0,1.435,.216,4.471,.227,.571,cap)
      b.box(0,1.214,.161,4.22,.286,.471,slab)
      for(let j=-4;j<5;j++)b.box(.431*j,1.198,.308,.251,.208,.029,joint,0,1)
      for(let i=0;i<5;i++){
        let z=3.887-i*.085
        a.box(0,16.451+i*.084,z,7.82-i*.17,.084,.124,i%2?0x69362b:0x814332,0,1)
      }
   }
   // Outboard low annex, same stone joints, continuous windows on three sides.
   const guard=g.sub(s*5.805,0)
   guard.block(0,0,4.81,5.34,4.148)
   guard.box(0,2,0,4.745,4,5.282,stone)
   guard.box(0,.38,0,4.868,.76,5.401,reveal)
   guard.box(0,.862,0,4.88,.185,5.413,cap)
   guard.box(0,3.714,0,4.858,.64,5.41,slab)
   guard.box(0,4.044,0,5.08,.159,5.617,cap)
   guard.box(0,4.153,0,5.181,.076,5.698,black)
   for(let k of [-1,1])panel(guard.sub(0,k*2.667,k<0?pi:0),3.888,2.21,2.178,.011,5)
   panel(guard.sub(s*2.392,0,s*pi/2),4.471,2.21,2.178,.01,5)
 }
}
