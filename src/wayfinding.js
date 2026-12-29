// Both faces have their own text and compass. A small flower marks the
// centre of the lower band in place of the photographed codes.
import * as T from 'three'
import {texture,pi} from './engine.js'
import {nameplates,plateEnds} from './road-plan.js'
const compass={E:'东',S:'南',W:'西',N:'北'}
const width=1.304,height=.456,cy=1.745,cols=3,cellW=656,cellH=240
const pair=(s,d)=>d>0?s:s[1]+s[0]
function face(c,name,orientation){
 c.save()
 c.translate(cellW/2,cellH/2)
 c.beginPath();c.roundRect(-312,-109,624,218,37.5);c.clip()
 const ink=c.createLinearGradient(-276,-111,163,71)
 ink.addColorStop(0,'#004793');ink.addColorStop(.57,'#004fa6');ink.addColorStop(1,'#005ab8')
 c.fillStyle=ink;c.fillRect(-313,-110,626,221)
 c.fillStyle='#fffcf5';c.fillRect(-313,52.5,626,58)
 c.strokeStyle='#f4f5f6';c.lineWidth=1.8;c.stroke()
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 const spacing=name.length===3?154:110
 c.font='bold 117px "KaiTi","Kaiti SC","STKaiti","FangSong",serif'
 c.strokeStyle='#fffdf4';c.lineWidth=1.58
 for(let i=0;i<name.length;i++){
   const x=(i-(name.length-1)/2)*spacing
   c.strokeText(name[i],x,-29,109);c.fillText(name[i],x,-29,109)
 }
 for(let i=0;i<2;i++){
   const s=i*2-1,ch=orientation[i]
   c.font='bold 35px "Times New Roman",serif';c.fillStyle='#fcf9ef'
   c.fillText(ch,s*256,-70)
   c.font='bold 39px "SimSun","Songti SC",serif';c.fillStyle='#004793'
   c.fillText(compass[ch],s*256,81)
 }
 // A raised enamel inlay. No live link or borrowed graphic.
 c.translate(0,80);c.fillStyle='#88939e';c.fillRect(-21,-21,44,44)
 c.fillStyle='#fffef7';c.fillRect(-21.5,-22,42,42)
 c.strokeStyle='#13396b';c.lineWidth=2
 c.strokeRect(-18.5,-19,36,36)
 for(let i=0;i<8;i++){
    c.rotate(pi/4);c.beginPath();c.ellipse(0,-8,3.36,6.76,0,0,pi*2);c.stroke()
 }
 c.fillStyle='#11467d';c.beginPath();c.arc(0,0,3.89,0,pi*2);c.fill()
 c.restore()
}
function mount(E){
 const b=width/2,h=height/2,r=.079
 const s=new T.Shape()
 s.moveTo(-b+r,-h)
 s.lineTo(b-r,-h);s.absarc(b-r,-h+r,r,-pi/2,0)
 s.lineTo(b,h-r);s.absarc(b-r,h-r,r,0,pi/2)
 s.lineTo(-b+r,h);s.absarc(-b+r,h-r,r,pi/2,pi)
 s.lineTo(-b,-h+r);s.absarc(-b+r,-h+r,r,pi,pi*1.5)
 s.closePath()
 const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:5})
 g.translate(0,0,-.5);E.addGeo('rdPlate',g)
}
export function streetPlates(E){
 mount(E)
 const ink=new Map()
 for(const [name,,,yaw] of nameplates)for(let s of [1,-1]){
    const ends=pair(plateEnds(yaw),s),key=name+ends
    if(!ink.has(key))ink.set(key,{name,ends,i:ink.size})
 }
 const rows=Math.ceil(ink.size/cols)
 const atlas=E.canvasMat('Roads_navy_and_white',()=>texture(cellW*cols,cellH*rows,c=>{
   for(let {name,ends,i} of ink.values()){
     c.save();c.translate((i%cols)*cellW,Math.floor(i/cols)*cellH)
     face(c,name,ends);c.restore()
   }
 }),{alphaTest:.4,emissive:new T.Color(.005,.009,.013)})
 for(const [name,x,z,yaw] of nameplates){
    const a=E.anchored(x,z,yaw)
    a.shape('post',0,.749,0,.049,1.581,.049,0xb5c5cc,0,0,0,0,'metal')
    a.shape('post',0,.064,0,.057,.11,.057,0x959ea0,0,0,0,2,'metal')
    a.shape('post',0,1.504,0,.062,.052,.062,0x898d8b,0,0,0,2,'metal')
    a.box(0,1.506,0,.917,.036,.113,0x747875,0,1,'metal')
    a.block(0,0,.108,.108,1.553,0,0,'post')
    a.block(0,0,width,.129,height,cy-height/2,0,'post')
    a.shape('rdPlate',0,cy,0,.991,.977,.098,0x283545)
    for(let s of [1,-1]){
       a.shape('rdPlate',0,cy,s*.051,1,1,.016,0xc8ced0,0,0,0,0,'metal')
       const side=pair(plateEnds(yaw),s),i=ink.get(name+side).i
       const du=624/(cellW*cols),dv=218/(cellH*rows)
       a.panel(0,cy,s*.0606,width-.002,height-.002,s===1?0:pi,atlas,
         du,dv,false,1,0xffffff,(i%cols+.5)/cols-du/2,1-(Math.floor(i/cols)+.5)/rows-dv/2)
       a.box(0,cy-.166,s*.06,.1,.104,.001,0xabaeb0,0,2)
    }
    a.shade(0,.044,0,.55,.331)
 }
}
