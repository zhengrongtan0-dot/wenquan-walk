import * as T from 'three'
import {pi,TAU,texture,randomizer} from './engine.js'
import {measured} from './land.js'

// The two structures are seen from different slopes. Only the one behind
// building 2 has a double roof, an east-facing inscribed board and side trellises.
export const lowShelter={x:173.56,z:-59.41,top:-12.522,w:5.24,roof:6.21}
const pillar=0x976033,cedar=0xc08a54,teak=0x824c29,rail=0x936037
export function nameBoard(E,b){
 const mat=E.canvasMat('善思亭 · 木匾',()=>texture(1024,412,(c,w,h)=>{
   const r=randomizer(1602)
   c.fillStyle='#141920';c.fillRect(0,0,w,h)
   for(let i=0;i<1320;i++){
     c.fillStyle=i%2?'rgba(121,118,112,.035)':'rgba(6,9,12,.12)'
     c.fillRect(r()*w,r()*h,40+r()*390,1+r()*3)
   }
   c.textAlign='center';c.textBaseline='middle'
   c.font='bold 237px KaiTi,STKaiti,"Kaiti SC","FangSong",serif'
   for(let [i,ch] of [...'亭思善'].entries()){
     const x=237+i*289,y=211+(i===1?1:-3);
     c.fillStyle='#080604';c.fillText(ch,x+5,y+7)
     c.fillStyle='#9d6026';c.fillText(ch,x+1,y+3)
     const ink=c.createLinearGradient(0,69,0,340)
     ink.addColorStop(0,'#ffe099');ink.addColorStop(.55,'#eeb665');ink.addColorStop(1,'#ffcf78')
     c.fillStyle=ink;c.fillText(ch,x,y)
   }
   c.strokeStyle='#da5332';c.lineWidth=5;c.strokeRect(56,241,48,77)
   c.fillStyle='#ba3c2e';c.font='bold 35px KaiTi,serif'
   c.fillText('善',80,263);c.fillText('思',80,301)
 }),{emissive:new T.Color(.034,.021,.009)})
 b.box(0,3.541,3.648,2.618,1.033,.131,0x291f1a)
 b.panel(0,3.54,3.717,2.607,1.022,0,mat)
}
export function rafters(b,wide,peak,rise,base,spacing){
 const n=Math.round(wide*2/spacing)
 for(let j=0;j<=n;j++){
   const t=2*j/n-1
   b.line(wide*t,base-.123,wide,peak*t,base+rise-.123,peak,.113,0x794728,1,'box')
 }
 for(let i=1;i<4;i++){
   const y=base+rise*i/4,r=wide+(peak-wide)*i/4
   b.box(0,y-.03,r,2*r,.106,.099,0x764226,0,1)
 }
 b.line(-wide,base-.094,wide,-peak,base+rise-.064,peak,.19,0x64381e,1,'box')
}
// Painted retaining wall below the deck. The vignettes run from flowering
// branches to summer flowers and ginkgo leaves on the blue masonry.
export function paintWall(E){
 return E.canvasMat('善思亭 · 手绘花墙',()=>texture(3072,296,(c,w,h)=>{
    const r=randomizer(4228),wash=c.createLinearGradient(0,0,0,h)
    wash.addColorStop(0,'#174d85');wash.addColorStop(1,'#457aac')
    c.fillStyle=wash;c.fillRect(0,0,w,h)
    c.lineCap='round'
    const oval=(x,y,a,b,t,col)=>{
      c.beginPath();c.ellipse(x,y,a,b,t,0,TAU);c.fillStyle=col;c.fill()
    }
    for(let x=0;x<w;x+=21){
       oval(x,21+r()*7,8,2.9,r()*1.6-.8,['#f7edc6','#f5a5aa','#d5804a','#96d7c6'][x%4])
    }
    for(let i=0;i<17;i++){
      const x=i*51+28,y=95+r()*141
      c.strokeStyle='#291f29';c.lineWidth=6;c.beginPath();c.moveTo(x+69,h);c.quadraticCurveTo(x+4,y+23,x-45,y);c.stroke()
      for(let k=0;k<6;k++){
        c.save();c.translate(x-56+75*r(),y-27+r()*63);c.rotate(r()*pi)
        for(let j=0;j<5;j++){c.rotate(TAU/5);oval(0,10,9,13,0,k%2?'#f9afba':'#f2d5c5')}
        oval(0,0,5,5,0,'#c94759');c.restore()
      }
    }
    for(let i=0;i<18;i++){
      let x=901+54*i+r()*26,y=104+r()*138,R=25+r()*28
      c.save();c.translate(x,y);c.fillStyle='#52835a';c.fillRect(-3,0,6,h-y)
      oval(13,64,24,11,-.51,'#809e5d')
      for(let j=0;j<15;j++){
        c.rotate(TAU/15);oval(0,R*.69,R*.165,R*.51,0,j%2?'#ffdc5f':'#fb9131')
      }
      oval(0,0,R*.434,R*.434,0,'#793c24');c.restore()
    }
    for(let i=0;i<93;i++){
      c.save();c.translate(1873+r()*1192,94+r()*223);c.rotate(r()*pi*1.95)
      let radius=17+r()*42
      c.strokeStyle='#f2c556';c.lineWidth=2;c.beginPath();c.moveTo(0,32);c.lineTo(0,0);c.stroke()
      c.fillStyle=['#e79c22','#ffc748','#f2ae35','#f4d984'][i%4]
      c.beginPath();c.moveTo(0,0);c.arc(0,0,radius,-2.48,-1.69);c.lineTo(0,-radius*.53);c.arc(0,0,radius,-1.47,-.66);c.closePath();c.fill()
      c.restore()
    }
    for(let i=0;i<33000;i++)c.fillStyle=i%2?'#16144114':'#ece6df19',c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)
 }))
}

function sideBench(b){
 b.box(0,.451,1.79,3.912,.143,.572,teak)
 b.box(0,.535,1.79,3.912,.039,.56,cedar,0,1)
 for(const u of [-1.621,-.58,.58,1.621]){
   b.box(u,.226,1.79,.114,.449,.459,pillar,0,1)
   b.line(u,.442,1.933,u,1.014,2.098,.121,rail,1,'box')
 }
 b.box(0,1.01,2.061,4.002,.106,.148,teak)
 for(let j=-12;j<=12;j++)b.box(j*.151,.751,2.004,.054,.48,.06,cedar,0,1)
 b.block(0,1.809,3.951,.643,1.093,-.069,0,'bench')
}
export function zhiyuan(E,M,G){
 const {x,z,top,w,roof}=lowShelter
 const r=randomizer(143512),a=E.anchored(x,z,0,top),span=roof*.5
 G.square(x+.95,z-1.05,15.818,13.91,M.stone,0,.04,4.165)
 G.road(164.48,-73.806,174.61,-67.22,3.47,'path')
 G.road(174.61,-67.22,173.56,-62.019,2.58,'wood')
 G.road(173.56,-56.772,173.56,-54.74,2.58,'wood')
 G.road(181.82,-65.36,193.24,-74.88,3.31,'path')
 for(const side of [-1,1]){
    E.decal(x+side*3.947,.064,z,2.746,10.7,M.field,1,2,0,0xd6e4b7)
    for(let t of [-1,1]){
       let xx=x+side*3.947+t*1.367
       for(let k=-5;k<=5;k++)E.box(xx,.072,z+k*.96,.125,.136,.963,0xd8cdc1,0,1)
       E.box(x+side*3.947,.074,z+t*5.245,2.746,.145,.16,0xddccbe,0,1)
    }
    G.tree(x+3.745*side,z+3.09*side,side>0?9.64:10.82,'courtyard','green')
    for(let j=0;j<15;j++){
       const xx=x+side*3.962+(r()-.5)*1.852,zz=z+(r()-.5)*9.99
       E.shape('twig',xx,.22,zz,.376+r()*.273,.148+r()*.31,.385,0x6e8541,r()*pi,0,0,1)
    }
 }
 // Plumb square, open towards both the steps and the bike parking.
 a.box(0,-.212,0,w,.394,w,0x9b8a73)
 for(let i=-12;i<=12;i++)a.box(0,-.019,i*w/25,w,.038,w/25-.01,[pillar,cedar,0x986239,0xb4814f][(i+12)%4],0,1)
 E.floor(x,z,w,w,top+.027,top+.027,0,true)
 for(let s of [-1,1]){
    const u=z+s*(w*.5+.18)
    a.box(0,-.226,u-z,2.48,.232,.369,0xb6a395)
    E.floor(x,u,2.49,.37,top-.084,top-.084,0,true)
 }
 const cap=new T.BufferGeometry()
 cap.setAttribute('position',new T.Float32BufferAttribute([-span,3.12,span,span,3.12,span,.126,4.44,.126,-.126,4.44,.126],3))
 cap.setIndex([0,1,2,0,2,3]);cap.computeVertexNormals();E.addGeo('lowTimberRoof',cap)
 for(let j=0;j<4;j++){
   const b=a.sub(0,0,j*pi/2)
   if(j%2)sideBench(b)
   b.box(2.045,1.522,2.045,.257,3.087,.257,pillar)
   b.box(2.045,.122,2.045,.371,.267,.371,0x686263)
   b.box(2.045,.294,2.045,.313,.082,.313,teak,0,1)
   b.block(2.045,2.045,.316,.316,3.172,-.108,0,'post')
   for(const s of [-1,1]){
     b.line(s*2.04,2.079,2.045,s*1.223,2.869,2.045,.18,teak,1,'box')
     b.line(s*2.04,2.308,2.045,s*1.345,2.851,2.045,.11,cedar,1,'box')
     b.box(s*1.899,2.88,2.19,.59,.126,.504,rail,0,1)
   }
   b.box(0,2.908,2.045,5.151,.323,.249,teak)
   b.box(0,2.738,2.045,4.098,.061,.209,cedar,0,1)
   b.box(0,3.077,span,roof+.074,.143,.137,0x955b2e)
   b.box(0,3.175,span,roof+.102,.065,.172,0xb7824e)
   b.shape('lowTimberRoof',0,0,0,1,1,1,0xa97141)
   b.line(span,3.151,span,.126,4.448,.126,.12,teak,1,'box')
   for(let k=-10;k<=10;k++)b.line(span*k/10,3.157,span,.125*k/10,4.47,.125,.038,0xbf8a55,1,'box')
   rafters(b,span,.126,1.32,3.12,.492)
 }
 a.box(0,4.457,0,.381,.101,.381,0x81502a)
 a.box(0,2.926,0,4.342,.187,.267,teak)
 a.box(0,2.916,0,.308,.19,4.362,teak)
 a.shape('disk',0,2.764,0,.246,.138,.246,0xffdea4,0,0,0,1,'glow')
 a.block(0,0,5.89,5.89,1.494,2.824)
 E.plans.push({name:'致远亭',x,z,w:roof,d:roof,yaw:0,modelHeight:4.45,color:'#a06a39'})
 // White-capped low wall and the diagonal cycle bay, outside the survey triangles.
 const bx=179.78,bz=-51.88,theta=.794,lot=E.area(bx,bz,theta)
 G.square(bx,bz,9.038,11.99,M.walk,theta,.049,3.178)
 for(let j=-6;j<=6;j++){
   const p=lot.sub(-4.37,j*.91)
   p.box(0,.152,0,.288,.617,.945,0x8b8278)
   p.box(0,.498,0,.359,.104,.945,0xe0d5bf)
   p.block(0,0,.353,.944,.71,-.14,0,'bench')
 }
 for(let row=0;row<3;row++){
   let N=row===2?8:13,xx=-3.064+row*2.42
   lot.block(xx,0,1.83,N*.807,1.362,-.14,0,'bench')
   for(let k=0;k<N;k++){
     let zz=(k-(N-1)/2)*.809
     const [u,v]=lot.at(xx+r()*.079,zz)
     if(measured(u,v))continue
     G.bike(u,v,theta+(row===1?pi:0)+r()*.23-.11,k%3?0x00a4c1:0x0794e2,.055)
     const end=lot.at(xx+1.036,zz)
     E.decal(end[0],.062,end[1],.074,.815,M.paint,1,1,theta,0xf4eddb,1)
   }
 }
 G.lamp(180.29,-58.48)
}
