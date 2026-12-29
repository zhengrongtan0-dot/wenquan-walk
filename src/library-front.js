import * as T from 'three'
import {pi,texture,randomizer} from './engine.js'
import {dressed} from './stonework.js'
import {raisedLetters} from './raised-letters.js'

// Front photo and elevated southeast view. All offsets below use the tower
// wall as zero. Table levels remain tied to the library plaza, not to the
// vehicle ramp behind the building. Dimensions are fitted to the model.
const sides=[-1,1],stone=0xe9bd85,edge=0xf1cc96,light=0xeed7b9,silk=0xf6e6cd,
 dark=0x29373d,bronze=0x664a39,recess=0x9f724d,joint=0xb09278,blue=0x1d3747
const pitch=3.75,lift=3.776,first=13.206,top=42.205

// Three mullions across the reading-room lights look quite different from
// the classroom strips. Preserve the cool floor-by-floor pattern seen at dusk.
export function readingGlass(E,M){
 if(M.readingLights)return M.readingLights
 const pattern=[.37,1,.82,.13,.92,.47,.9,.71,.1,.05,.94,.86,.85,.96,.66,.14]
 function pane(night){
    const r=randomizer(7786)
    return texture(768,768,(c,w,h)=>{
       for(let k=0;k<16;k++){
          const f=pattern[k],v=k%5===1
          c.save();c.translate(k%4*192,Math.floor(k/4)*192)
          c.fillStyle=night?'#020201':'#263039';c.fillRect(0,0,192,192)
          const grad=c.createLinearGradient(15,5,35,182)
          if(night){
             grad.addColorStop(0,'#38516a')
             grad.addColorStop(.66,v?'#ffeabc':'#bcfaff')
             grad.addColorStop(1,v?'#dd986a':'#9dc6eb')
             c.globalAlpha=f
          }else{
             grad.addColorStop(0,'#182c39')
             grad.addColorStop(.18,'#293e4c')
             grad.addColorStop(.84,['#3b5261','#4a6370','#3c5361','#334957'][k%4])
             grad.addColorStop(1,'#2a414d')
          }
          c.fillStyle=grad;c.fillRect(4,5,184,182)
          const offset=11+Math.floor(r()*104),stripe=3+Math.round(r()*31)
          if(night){
             const y=[93,86,113,109][k%4]
             for(let t of [32,135]){
                c.fillStyle='#ffffff';c.fillRect(t,y+.28*t,22,4.4)
                c.fillStyle='#cee1e4';c.fillRect(t+11,y+14,18,2.3)
             }
             c.fillStyle='#0b1c24';c.fillRect(offset,125,stripe,62)
             c.fillStyle='#0f1824aa';c.fillRect(3,158,186,30)
          }else{
             c.fillStyle='#a4c7d01f';c.fillRect(offset,12,stripe,172)
             c.fillStyle='#12212b6f';c.fillRect(0,0,192,13);c.fillRect(0,0,9,192)
          }
          c.globalAlpha=1;c.fillStyle=night?'#000000':'#19232a'
          for(let s of [0,63,125,187]){
             c.fillRect(s,0,5,192)
             c.fillRect(0,s,192,5)
          }
          c.restore()
       }
    },true)
 }
 const m=E.canvasMat('Reading_room_glazing',()=>pane(false),{emissiveMap:pane(true),emissive:0xe5efff,emissiveIntensity:0})
 E.twilight.push(m)
 M.readingLights=m
 return m
}
function windowLight(a,mat,x,y,z,w,h,k,col=0xffffff){
 a.panel(x,y,z,w,h,0,mat,.2496,.2496,false,0,col,.25*(k%4)+.0002,.25*(3-(Math.floor(k/4)%4))+.0002)
}
function bay(a,mat,x,y,z,k,w=pitch,h=lift,tall=false){
 // Stone reveals on three sides. The sill projects between two narrow slots.
 const ww=w*(tall?.468:.547),hh=h*(tall?.748:.552),gap=w*.058
 const ty=y+hh/2,by=y-hh/2,u=ww/2+gap*.5
 a.box(x,y,z+.033,ww+.164,hh+.204,.12,recess)
 windowLight(a,mat,x,y,z+.099,ww,hh,k)
 for(const s of sides){
   a.box(x+s*u,y-(tall?.049:.404),z+.168,gap,hh+(tall?.137:.922),.326,stone)
   a.box(x+s*(ww*.5-.025),y,z+.128,.056,hh+.008,.038,dark,0,1)
   a.box(x+s*ww*.167,y,z+.111,.033,hh,.039,0x313d40,0,1)
   a.box(x+s*(u+gap*.46),y-(tall?.072:.408),z+.338,.023,hh+(tall?.11:.88),.016,recess,0,1)
 }
 a.box(x,ty+.072,z+.173,ww+2*gap+.018,.185,.361,edge)
 a.box(x,ty-.04,z+.228,ww,.043,.209,0x745337,0,1)
 a.box(x,by-.047,z+.188,ww,.111,.253,0xb78c66)
 const lower=tall?.209:.952
 a.box(x,by-.042-lower*.5,z+.212,ww-.143,lower,.392,stone)
 a.box(x,by-.124,z+.422,ww-.089,.088,.092,edge,0,1)
 a.box(x,by-.056-lower,z+.306,ww+gap*2,.067,.249,0xb18660,0,1)
}
function crest(E,a,mat,x,y,z,w,h){
 const p=a.sub(x,z,0,y)
 p.box(0,0,0,w+.34,h+.39,.45,joint)
 p.box(0,0,.227,w,h,.27,0x27373d)
 p.panel(0,0,.372,w-.457,h-.37,0,mat,.497,.498,false,0,0x9ba5a7,.252,.252)
 for(let s of sides){
   p.box(s*(w/2+.097),0,.283,.49,h+.78,.534,light)
   p.box(s*(w/2-.154),0,.495,.042,h+.048,.077,bronze,0,1)
   p.box(0,s*(h/2+.11),.279,w+.694,.511,.582,silk)
   p.box(0,s*(h/2-.114),.506,w-.24,.086,.085,bronze,0,1)
 }
 const grid=E.canvasMat('Tower_grille',()=>texture(640,640,c=>{
   c.strokeStyle='#172729';c.lineWidth=9;c.lineJoin='miter'
   for(let i of [18,36,84])c.strokeRect(i,i,640-i*2,640-i*2)
   for(let i=0;i<4;i++){
     for(let j=0;j<6;j++){
        const k=j*78
        c.beginPath();c.moveTo(86+k,88);c.lineTo(86+k,35)
        c.lineTo(147+k,35);c.lineTo(147+k,68);c.lineTo(108+k,68);c.lineTo(108+k,54);c.stroke()
     }
     c.translate(640,0);c.rotate(pi/2)
   }
   for(let s of [1,-1]){
     c.save();c.translate(320,320);c.scale(1,s)
     c.lineWidth=11
     for(let r of [152,167]){c.beginPath();c.arc(0,0,r,pi+.132,2*pi-.132);c.stroke()}
     for(let d of [0,29,58,87]){
       const b=144-d*.48
       c.beginPath();c.moveTo(-b,-7-d);c.lineTo(0,-53-d);c.lineTo(b,-7-d);c.stroke()
     }
     c.restore()
   }
   c.beginPath();c.moveTo(-1,318);c.lineTo(640,318);c.stroke()
 }),{alphaTest:.45})
 p.panel(0,.276,.54,w-.463,Math.min(w-.466,h-.737),0,grid)
 p.box(0,-h*.394,.453,w-.38,.178,.156,dark,0,1)
}

// The main arcade has five glazed openings set behind six stone piers.
// The doors remain at the original threshold, centred on the campus axis.
function arcade(E,M,a,mat){
 const w=7.86,radius=2.57,spring=3.63
 const grid=E.canvasMat('Portico_grille',()=>texture(640,672,(c,w,h)=>{
    c.lineWidth=3.6;c.strokeStyle='#443c30'
    for(let k=0;k<=16;k++){
       const x=k*w/16
       c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()
       if(k<16){
         c.beginPath();c.arc(x+20,24,18.5,0,pi*2);c.stroke()
       }
    }
    for(let y=44;y<=h;y+=33){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
    c.globalCompositeOperation='destination-out'
    c.beginPath()
    c.moveTo(58,h);c.lineTo(58,315);c.arc(320,315,262,pi,pi*2);c.lineTo(582,h);c.fill()
 }),{alphaTest:.44})
 const tile=E.canvasMat('Library_frieze',()=>texture(512,212,(c,w,h)=>{
   c.fillStyle='#b58567';c.fillRect(0,0,w,h)
   for(let i=0;i<4;i++){
      let t=16+20*i
      for(let f of [0,1]){
        c.lineWidth=4;c.strokeStyle=f?'#98694e':'#eab889'
        c.beginPath();c.moveTo(t,f*4);c.lineTo(256,190-i*16+f*4);c.lineTo(w-t,f*4);c.stroke()
        for(let l of [0,w]){
          c.beginPath();c.moveTo(l,h-164+i*16+f*4);c.lineTo(l+(l?-1:1)*(216-i*27),h+f*4);c.stroke()
        }
      }
   }
 },true))
 const column=new T.BoxGeometry()
 const p=column.attributes.position
 for(let i=0;i<p.count;i++){
    const t=p.getY(i)+.5
    p.setX(i,p.getX(i)*(1+t*.18))
    p.setZ(i,p.getZ(i)*(1+t*.07))
 }
 column.computeVertexNormals()
 E.addGeo('libPier',column)
 for(let j=-2;j<=2;j++){
    const b=a.sub(j*w,0)
    if(j!==0){
       b.box(0,3.405,.297,7.89,6.82,.61,0x604d42)
       b.box(0,3.483,.519,6.318,6.676,.23,dark)
       b.panel(0,3.457,.642,6.212,6.627,0,mat,.2497,.498,false,0,0xb4c9ca,.25*(j+2)%1,.25)
       b.block(0,.38,w,.88,6.83)
       b.box(0,.272,.788,5.527,.537,.418,joint)
       for(let k=-2;k<=2;k++)b.box(k*.856,2.468,.707,.06,4.38,.109,dark,0,1)
       for(let h of [1.64,2.82])b.box(0,h,.704,5.275,.072,.101,dark,0,1)
    }else{
       b.box(0,5.312,.237,7.88,3.127,.441,dark)
       b.panel(0,5.311,.467,6.318,3.081,0,mat,.248,.248,false,0,0x95afbb,.002,.251)
       b.block(0,.271,w,.643,3.21,3.673)
       for(let s of sides){
          b.box(s*2.973,1.819,.337,1.108,3.671,.521,dark)
          b.panel(s*2.975,1.819,.603,1.046,3.5,0,M.facade('atrium'),.115,.25)
          b.box(s*2.387,1.771,.796,.103,3.566,.145,bronze)
          b.box(s*2.368,1.326,.893,.029,.723,.079,0xd2ae6b,0,2)
       }
       b.box(0,3.59,.804,5.126,.585,.168,0x3c332d)
       b.sign('黄 文 弼 图 书 馆',0,3.59,.894,3.426,.492,0,'#fce7ae',null,{script:true})
       b.box(0,3.347,.896,5.056,.026,.026,0xc5a97c,0,1)
    }
    b.panel(0,3.455,.786,6.197,6.61,0,grid,1,1,false,1)
    for(let m=0;m<3;m++){
       let r=radius+[.002,.127,.205][m],c=[0x87513c,0xbb8762,0x593d34][m],depth=[.266,.221,.194][m],wide=[.19,.078,.052][m],count=26
       for(let i=0;i<count;i++){
         const t=(i+.5)*pi/count
         b.shape('box',r*Math.cos(t),spring+r*Math.sin(t),.865,wide,r*pi/count+.013,depth,c,0,0,t,m?1:0)
       }
       for(let s of sides)b.box(s*r,spring*.5,.862,wide,spring+.02,depth,c,0,m?1:0)
    }
    b.box(0,spring,.796,5.185,.115,.13,bronze,0,1)
    for(let i=-3;i<=3;i++){
       const x=i*.608,t=Math.sqrt((radius-.068)**2-x*x)
       b.box(x,spring+t*.5,.725,.059,t,.074,dark,0,1)
    }
    for(let k=0;k<4;k++){
       b.box(0,6.74+k*.112,1.708+.276*k,6.063+k*.31,.135,1.95+.51*k,k===0?0xb19275:light,0,1)
    }
    b.shape('disk',0,6.66,1.667,.232,.034,.232,0xffedb5,0,0,0,1,'glow')
 }
 for(let j=-3;j<3;j++){
    const b=a.sub((j+.5)*w,0)
    b.shape('libPier',0,3.43,2.003,1.493,6.85,3.255,light)
    b.block(0,1.969,1.614,3.383,7.2)
    b.box(0,.236,2.019,1.71,.462,3.454,0x926e57)
    b.box(0,.563,2.016,1.584,.204,3.398,0xb39476)
    for(let k=1;k<=11;k++){
       let y=.609+k*.519
       b.box(0,y,3.644+y*.0168,1.49+.039*y,.014,.022,0xb89471,0,2)
    }
    for(let s of sides)b.box(s*.612,3.551,3.691,.032,5.605,.072,0xd9b997,0,1)
    for(let k=0;k<5;k++)b.box(0,6.649+.099*k,2.039,1.84+k*.374,.127,3.386+k*.101,k===4?edge:light)
 }
 a.box(0,7.014,1.848,44.77,.352,4.18,silk)
 a.box(0,7.677,1.848,44.474,1.012,3.963,0xc09a82)
 a.box(0,8.214,1.817,44.93,.112,4.19,bronze)
 a.box(0,8.31,1.811,45.01,.112,4.258,light)
 a.block(0,1.84,44.79,4.141,1.736,6.624)
 a.panel(0,7.652,3.838,44.448,.968,0,tile,20,1,false,1)
 for(let s of sides){
    a.box(s*21.279,3.387,.971,2.626,6.84,2.032,light)
    a.block(s*21.279,.969,2.631,2.058,6.84)
    dressed(E,a,s*21.329,3.421,1.996,2.285,6.638,light)
    a.box(s*21.343,1.09,2.107,2.343,2.19,.301,0x9b7a68)
 }
 raisedLetters(E,a,'LibraryEntrance','用习近平新时代中国特色社会主义思想铸魂育人',0,7.964,4.031,35.77,1.213,.182,0xb12318,undefined,.93,0,0)
}

function towerSides(E,M,tower,mat){
 for(const s of sides){
    const a=tower.sub(s*22,0,s*pi/2)
    // Side stacks in the sunset view stand in three columns separated by
    // full-height narrow shadow joints. The reading rooms sit over the fan.
    a.box(0,28.14,.137,34.13,37.47,.444,0xd5ab7b)
    a.box(0,46.796,.218,34.418,1.569,.537,light)
    dressed(E,a,0,29.526,.373,34.05,33.167,0xeac590,'brick',1)
    const c=a.sub(-s*1.916,0)
    c.box(0,29.713,.527,13.172,33.53,.93,stone)
    dressed(E,c,0,29.719,1.002,13.17,33.39,0xecc384,'ashlar',1)
    for(let i=0;i<8;i++)for(const j of [-1,0,1])bay(c,mat,j*3.857,first+i*lift+1.77,1.045,4+i*3+j,3.857,lift)
    for(let j of [-1,1]){
       const u=7.374*j
       c.box(u,29.956,.5,1.735,33.129,.289,0x553b31)
       c.panel(u,29.87,.667,1.655,32.611,0,mat,.197,2.25,false,0,0xb3b7bc)
       c.box(u+j*.991,29.926,.689,.459,33.616,1.092,light)
       for(let k=0;k<8;k++){
          const h=first+k*lift+1.784
          c.box(u,h-1.54,.841,1.839,1.278,.378,stone)
       }
    }
    c.box(0,45.145,1.096,4.89,3.742,.519,light)
    windowLight(c,mat,0,45.239,1.38,3.842,3.314,3)
    c.box(0,47.119,.691,5.39,.237,1.739,edge)
    for(let j of [0,1]){
       const u=-s*(14.29-2.46*j)
       a.box(u,29.6,.606,2.58,32.87,.59,stone)
       for(let k=0;k<8;k++){
          const h=first+k*lift+1.647
          windowLight(a,mat,u,h,.916,1.098,1.747,1+j+4*k)
          a.box(u,h-.903,.968,1.207,.089,.216,bronze,0,1)
       }
    }
    for(const j of [-1,1]){
      a.box(j*16.34,29.502,.51,1.665,34.75,.792,light)
      a.box(j*16.68,29.498,.929,.209,34.739,.268,joint,0,1)
    }
    // Two small lights are visible at the turn just above the ground floor.
    const v=-s*11.479
    a.box(v,6.817,.442,11.137,13.672,1.098,stone)
    dressed(E,a,v,6.95,1,11.112,13.27,edge)
    a.box(v,1.174,1.081,11.197,2.346,.302,0xb79a7d)
    a.box(v,2.404,1.088,11.192,.149,.333,light)
    for(let j of [-1,1])windowLight(a,mat,v+j*2.151,5.726,1.059,1.216,3.61,4+j)
    a.box(v,12.954,.958,11.226,.812,.527,joint)
    a.block(v,.59,11.199,1.18,13.46)
 }
}
function wings(E,M,tower){
 // Slim shadowed bays on the lower wings either side of the arcade.
 for(const s of sides){
    const b=tower.sub(s*33.255,11.12)
    for(let i=-2;i<=2;i++){
       const u=i*4.448
       b.box(u,6.175,.246,.843,12.387,1.118,0xe2ceb2)
       b.block(u,.241,.889,1.195,12.369)
       b.box(u,1.031,.311,.953,2.054,1.218,0xb69982)
       dressed(E,b,u,6.99,.817,.791,9.784,light)
    }
    b.box(0,12.048,.234,22.562,1.17,1.398,light)
    b.box(0,13.037,.278,22.676,.815,1.516,0xb1886d)
    b.box(0,13.476,.24,22.706,.114,1.633,edge)
    b.box(0,11.485,.431,22.752,.176,.953,bronze,0,1)
    b.box(0,.89,.387,22.579,1.772,.537,0xb5957b)
    b.box(0,1.923,.403,22.648,.307,.638,light)
    b.block(0,.314,22.601,.743,1.898)
    for(let i=-2;i<2;i++){
       const x=(i+.5)*4.448
       for(let k of [-1,1]){
         b.box(x+1.081*k,6.697,.398,.08,9.269,.257,dark)
         b.box(x+1.596*k,6.658,.491,.291,9.399,.529,light)
       }
       for(let k of [4.78,7.646,10.699]){
          b.box(x,k,.422,3.208,.318,.33,bronze)
          b.box(x,k+.209,.508,3.275,.128,.31,edge)
       }
    }
 }
}
export function libraryFront(E,M,tower){
 const a=tower.sub(0,17),mat=readingGlass(E,M)
 towerSides(E,M,tower,mat)
 wings(E,M,tower)
 arcade(E,M,a,mat)
 a.box(0,26.385,.174,38.871,37.644,.434,dark)
 a.panel(0,26.345,.407,38.438,37.374,0,mat,3.987,2.996,false,0,0xb6c3cd)
 a.box(0,25.883,.524,30.496,30.972,.745,stone)
 dressed(E,a,0,25.888,.915,30.494,30.912,0xf5bf7d,'brick',1)
 // Six taller openings at the base. Of the eight window rows above,
 // only the top one gives up its two middle bays to the glazed crest.
 a.box(0,9.846,.526,22.684,3.851,.762,stone)
 for(let i=0;i<6;i++)bay(a,mat,pitch*(i-2.5),9.998,.965,i+7,pitch,3.685,true)
 for(let i=0;i<8;i++){
    for(let j=0;j<8;j++){
       if(i===7&&(j===3||j===4))continue
       bay(a,mat,(j-3.5)*pitch,first+lift*i,.961,(j+5*i+2)%16)
    }
 }
 for(let i=-4;i<=4;i++)a.box(pitch*i,25.961,.972,.041,30.745,.066,0xb37c51,0,1)
 for(let s of sides){
    const u=16.496*s
    for(let i=0;i<8;i++){
       const h=first+i*lift
       windowLight(a,mat,u,h,.468,2.534,2.651,7+i)
       a.box(u,h-1.713,.516,2.591,.958,.267,0xd7a46d)
       a.box(u,h-1.318,.649,2.585,.078,.088,recess,0,1)
    }
    windowLight(a,mat,s*13.813,9.532,.553,3.606,2.49,s+4)
    a.box(s*17.948,26.34,.844,.529,37.193,1.062,0x86654d)
    a.box(s*20.238,27.492,1.016,4.12,39.724,2.237,light)
    dressed(E,a,s*20.228,27.414,2.145,4.096,39.31,0xeed7bd,'ashlar',0)
    for(let d of [-1,1])a.box(s*20.24+d*1.988,27.38,2.17,.088,39.553,.126,0xc9a582,0,1)
    a.box(s*17.928,25.98,1.615,.54,36.863,1.056,0xd7b796)
    a.box(s*18.214,26.133,2.089,.147,36.866,.217,0xa7846a,0,1)
 }
 a.box(0,41.524,.898,31.075,.274,.571,edge)
 a.box(0,43.982,.721,36.313,.426,.822,0x715443)
 a.box(0,45.969,1.014,44.611,3.972,2.314,light)
 dressed(E,a,0,45.932,2.183,44.546,3.926,0xefdbbd,'ashlar',0)
 a.box(0,47.809,1.031,44.729,.417,2.586,0x846758)
 a.box(0,48.064,.861,44.776,.119,2.912,light)
 a.box(0,47.534,2.257,44.728,.082,.163,0xcfb38e,0,1)
 a.box(0,43.961,1.824,36.078,.194,.749,0xae8567)
 a.box(0,42.798,.396,35.581,2.278,.185,dark)
 a.panel(0,42.824,.502,35.552,2.202,0,mat,3,.2499,false,0,0xbcc9d2,.001,.251)
 a.box(0,41.334,1.542,7.722,7.408,1.455,light)
 crest(E,a,mat,0,41.429,2.315,7.136,6.644)
}
