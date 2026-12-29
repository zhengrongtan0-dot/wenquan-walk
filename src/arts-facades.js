// Repeated details observed from 文科楼前 and 立行广场. All bays are
// aligned to the traced edges. Door coordinates remain available to the solver.
import * as T from 'three'
import {pi} from './engine.js'
import {windowTrim} from './facade-trim.js'
import {dressed} from './stonework.js'
import {wenlan,wenlanHall,tanqiuVerge} from './wenlan.js'
import {artsNumber} from './arts-plan.js'
import places from './places.json' with {type:'json'}
const pale=0xf1d9b3,cream=0xf3deb9,oat=0xe6c99c,brick=0x914c42,shade=0x6e4d42,
 granite=0x977366,lead=0x4e4a46,soft=0xddc29a,white=0xf2e6cf,deep=0x324d50,signs=[-1,1]
const set=new WeakSet()
function stock(E){
 if(set.has(E))return
 set.add(E)
 // Cross sections in XY, extruded along +Z, or laid flat for the drum roof.
 function loop(key,ratio,flat=false){
    let s=new T.Shape()
    s.moveTo(1,0);s.absarc(0,0,1,0,pi,false)
    if(ratio){s.lineTo(-ratio,0);s.absarc(0,0,ratio,pi,0,true)}
    s.closePath()
    let g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:26})
    g.translate(0,0,-.5)
    if(flat)g.rotateX(pi/2)
    E.addGeo(key,g)
 }
 loop('artsArch',.805);loop('artsRing',.689,true);loop('artsDome',0)
 loop('artsSlab',0,true);loop('artsRib',.958);loop('artsReveal',.926)
}
function eaves(a,L,h,yellow){
 const cap=yellow?0x8b5448:0x97534b
 a.box(0,h-.073,.026,L+.32,1.007,.63,cap)
 a.box(0,h+.482,.074,L+.51,.166,.714,0xca947a)
 a.box(0,h-.595,.112,L+.27,.114,.527,0x7e483e)
 let n=Math.max(1,Math.round(L/.462))
 for(let j=0;j<n;j++)a.box(((j+.5)/n-.5)*L,h-.05,.348,.095,.927,.113,0xb5755e,0,1)
}
function vents(a,x,y,n=2){
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=x+(j-(n-1)/2)*.529,v=y+(i-(n-1)/2)*.492
    a.box(u,v,.068,.37,.32,.118,0xb58b67,0,1)
    a.box(u,v,.13,.268,.235,.043,0x654236,0,1)
 }
}
function arcade(E,M,a,w,n){
 const pitch=w/n,v=2.858
 for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*w,r=pitch*.418,b=a.sub(x,0)
    b.box(0,1.704,.138,r*2.14,2.554,.268,0x674f49)
    b.panel(0,1.843,.284,r*1.764,2.183,0,M.facade('atrium'),.25,.25,false,0,0xd4cdbf)
    b.shape('artsDome',0,v,.167,r-.073,.978,.15,deep)
    b.shape('artsArch',0,v,.294,r,1.224,.307,0xb08c7d)
    b.shape('artsReveal',0,v,.416,r+.084,1.306,.106,0xc2a08c,0,0,0,1)
    for(let s of signs){
       b.box(s*(r-.147),1.62,.296,.281,2.546,.326,0xb58c78,0,1)
       b.box(s*(r-.147),v,.313,.39,.169,.458,0xc5a491,0,1)
       b.box(s*r*.293,1.845,.319,.052,2.028,.097,lead,0,1)
    }
 }
}
export function artsWall(E,M,e,door,id,h){
 stock(E)
 const L=e.length,a=e.a,n=artsNumber(id),yellow=n<=4,base=yellow?granite:0xa47c69,
 west=L<22.5&&Math.cos(e.ang+pi/2)>.945,main=e===door?.edge
 function lower(x,w){
   if(w<.02)return
   const b=a.sub(x,0)
   b.box(0,2.271,-.168,w+.013,4.542,.339,base);b.block(0,-.102,w,.418,4.54)
   b.box(0,.218,.076,w,.438,.218,shade)
   dressed(E,b,0,2.414,.014,w,3.97,base,'ashlar')
   if(w<3.24||west||main&&w<6.13)return
   const span=w-.779,k=Math.max(1,Math.round(span/4.02))
   if(yellow&&!main&&L>19.35)arcade(E,M,b,span,k)
   else{
      b.panel(0,2.274,.026,span,3.464,0,M.facade('faculty'),k*.25,.25,false,0,0xbe9a91)
      windowTrim(b.sub(0,.026),span,.542,3.464,k,1,'faculty',false)
      for(let i=0;i<=k;i++)b.box(span*(i/k-.5),2.337,.131,.423,4.031,.304,base,0,1)
   }
 }
 const street=id===101&&Math.cos(e.ang)>.999&&L>60
 if(street){
    const offset=wenlan.x-(e.x+e.u)/2
    const p1=L*.5+offset-wenlan.left,p2=L*.5-offset-wenlan.right
    lower((p1-L)*.5,p1);lower((L-p2)*.5,p2)
    wenlanHall(E,M,a.sub(offset,0))
 }else if(main){
    let p1=L*.5+door.offset-4.35,p2=L*.5-door.offset-4.35
    lower((p1-L)*.5,p1);lower((L-p2)*.5,p2)
 }else lower(0,L)
 a.box(0,(4.48+h)*.5,-.153,L+.058,h-4.32,.313,yellow?0xe7c898:0xe9cfa5)
 a.block(0,-.104,L,.391,h-4.461,4.46)
 a.box(0,4.439,.098,L+.123,.251,.418,0xc09f85)
 a.box(0,4.609,.047,L+.082,.09,.352,0x885d4c,0,1)
 if(L<.86)return
 eaves(a,L,h,yellow)
 dressed(E,a,0,(h+4.5)*.5,.021,L,h-4.57,yellow?0xf2d7a5:0xf5debb)
 if(west){
   // Small square glass-block openings around the west stair, with a
   // door onto a shallow terrace one floor below the main roof.
   const w=Math.min(11.453,L-.41)
   if(w<2.5)return
   a.box(0,8.79,.446,w,8.417,.825,oat)
   dressed(E,a,0,8.796,.87,w,8.35,cream)
   for(let s of signs)for(let y of [6.588,10.62])vents(a.sub(0,.884),s*w*.321,y,yellow?2:3)
   for(let y of [6.497,10.29])a.box(0,y,.896,1.16,1.847,.119,deep)
   a.box(0,13.048,.472,w+.15,.423,1.034,brick)
   a.box(0,14.412,.108,1.827,2.539,.185,0x8c4341)
   return
 }
 const gap=L>35?2.88:1.361
 function course(mid,width,holes){
   if(width<3.13)return
   const b=a.sub(mid,0),span=width-gap
   if(span<1.81)return
   const cells=Math.max(1,Math.round(span/3.89))
   b.panel(0,8.437,.046,span,7.505,0,M.facade('faculty'),cells/4,.5)
   windowTrim(b.sub(0,.046),span,4.6845,7.505,cells,2,'faculty',true)
   const attic=cells*2
   b.box(0,12.31,.101,width,.177,.334,0xa27460)
   b.box(0,12.469,.095,width,.129,.371,soft)
   b.panel(0,14.438,.051,span,3.562,0,M.facade('attic'),attic/4,.25,false,0,0xfff5eb)
   windowTrim(b.sub(0,.057),span,12.657,3.562,attic,1,'attic',false)
   if(holes)for(const s of signs)for(const y of [2.44,6.5,10.37,14.31])vents(b,s*(width*.5-.8),y)
   if(width>15)for(let s of signs){
      b.box(s*(width*.5-.223),8.36,.119,.387,7.467,.307,cream,0,1)
      b.box(s*(width*.5-.296),14.444,.15,.477,3.792,.323,cream,0,1)
   }
 }
 if(street){
    const offset=wenlan.x-(e.x+e.u)/2
    const p1=L*.5+offset-4.308,p2=L*.5-offset-4.308
    course((p1-L)*.5,p1,false);course((L-p2)*.5,p2,false)
 }else if(!main&&L>6.4)course(0,L,L>26)
 if(main){
    const left=L/2+door.offset-6.26,right=L/2-door.offset-6.26
    if(left>3.68)course(-L/2+left/2,left,false)
    if(right>3.68)course(L/2-right/2,right,false)
 }
}
function northWindow(E,M,a,h){
 // Projecting arched hood, three bands of glazing and the narrow lights on each side.
 const cy=13.54,r=2.065
 for(let sign of signs){
    const x=sign*5.427
    a.box(x,8.318,.258,1.084,16.33,.694,pale)
    dressed(E,a,x,9.98,.614,1.07,12.09,cream)
    a.block(x,.258,1.11,.687,16.74)
    a.box(x,2.167,.289,1.17,4.176,.775,granite)
    a.box(x,12.39,.39,1.303,.19,.862,0xab7761)
    a.box(sign*2.016,9.021,.208,.35,9.017,.586,0xebd7ba)
    a.box(sign*3.529,9.116,.111,.324,8.733,.362,0xe5cdae)
 }
 a.box(0,9.128,.1,6.51,8.704,.211,0xe4d5bd)
 for(let j=0;j<3;j++){
   let y=6.173+j*2.932
   for(let k of [-1,0,1]){
      const b=a.sub(k*2.479,.246),w=k?.69:3.514
      b.box(0,y,.03,w+.182,2.218,.114,0x837765)
      b.panel(0,y,.094,w,2.096,0,M.facade('atrium'),k?.156:.5,.25,false,0,0xf3fff7)
      for(let s of signs){
         b.box(s*w*.505,y,.168,.109,2.193,.203,white)
         b.box(0,y+s*1.065,.149,w+.23,.119,.148,white)
      }
      if(k===0)for(let t=-2;t<=2;t++)b.box(t*.61,y,.146,.042,2.04,.085,0xdedfd9,0,1)
      b.box(0,y+.151,.158,w,.056,.119,white,0,1)
   }
 }
 a.box(0,13.486,.35,r*2.019,.324,.416,white)
 a.shape('artsDome',0,cy,.175,r,r,.195,deep)
 a.shape('artsReveal',0,cy,.314,r,r,.155,white)
 a.shape('artsRib',0,cy,.33,r*.642,r*.642,.109,white)
 for(let i=1;i<10;i++){
    let t=i*pi/10
    a.line(0,cy,.318,r*Math.cos(t),cy+r*Math.sin(t),.318,.056,white,1,'box')
 }
 a.shape('artsArch',0,cy,.776,3.246,3.377,1.699,0xad6151)
 a.shape('artsArch',0,cy,1.651,3.236,3.375,.124,0xc78b77)
 a.shape('artsReveal',0,cy,1.674,2.753,2.791,.122,0xe0ad92)
 for(let j=0;j<=20;j++){
    let t=j*pi/20
    a.shape('box',2.972*Math.cos(t),cy+3.02*Math.sin(t),1.734,.583,.035,.041,0x956053,0,0,t,1)
 }
 for(let s of signs){
    a.box(2.943*s,cy-.148,.824,.67,.355,1.759,0xb97964)
    a.box(2.929*s,cy-.327,.791,.718,.104,1.802,0xebbca3)
 }
}
function southWindow(E,M,a,n){
 // The yellow stair drum ends below the fourth storey. The seam down the
 // middle is the only full-height strip of glass in this part of the façade.
 const r=n===2?3.56:4.299,b=a.sub(0,-.21),h=12.88
 a.box(0,14.488,.096,1.871,2.554,.111,0x88503b)
 a.panel(0,14.488,.161,1.771,2.35,0,M.facade('atrium'),.249,.25)
 if(n===1){
    a.box(0,9.025,.34,10.778,8.142,.93,0xe5c498)
    for(let i=-2;i<=2;i++){
       a.panel(i*1.859,9.09,.846,1.266,6.976,0,M.facade('atrium'),.25,.521)
       a.box(i*1.859,8.735,.863,1.369,.47,.197,0x9c6a54)
    }
    return
 }
 b.shape('artsSlab',0,8.688,0,r,h-4.511,r,pale)
 b.shape('artsSlab',0,h-.178,0,r+.29,.52,r+.29,brick)
 b.shape('artsSlab',0,h+.147,0,r+.31,.131,r+.31,0xd4b18c)
 b.shape('artsSlab',0,4.527,0,r+.27,.433,r+.27,granite)
 b.shape('artsSlab',0,4.248,0,r+.26,.145,r+.26,0xbba28b)
 b.block(0,1.772,7.07,3.585,h-4.146,4.146)
 for(let j=-17;j<=17;j++){
    const tile=b.sub(0,0,j*pi/35)
    tile.box(0,h-.167,r+.324,.063,.494,.068,0xb57060,0,1)
    if(j%2===0)tile.box(0,8.619,r+.011,.019,7.84,.032,0xc8aa82,0,2)
 }
 for(let i=0;i<8;i++){
    const y=5.09+i*.93
    b.shape('artsRing',0,y,0,r+.026,.023,r+.026,0xd6b589,0,0,0,2)
 }
 a.box(0,8.353,r-.191,1.711,7.14,.219,0xb59570)
 a.panel(0,8.353,r-.062,1.426,6.816,0,M.facade('atrium'),.252,.73,false,0,0xd6f6db)
 for(let y of [6.289,8.049,9.84,11.669])a.box(0,y,r-.03,1.448,.097,.133,0xc2d6c7)
 for(let q of [-1,0,1])a.box(.72*q,8.356,r-.028,.085,6.89,.112,0xe2d2b2)
 for(let s of signs)for(let y of [6.6,10.28,14.57])vents(a,4.986*s,y)
}
function terrace(E,M,a,round){
 // Individual tread tops, including the return to the vestibule. Flat street
 // and exterior thresholds are distinct in the collision mesh.
 const r=round?4.672:4.964
 for(let i=0;i<3;i++){
   const q=r-i*.353,y=.151+.11*i
   a.shape('artsSlab',0,y-.071,0,q,.142,q,i===2?0xc8b4a3:0x9c8274)
   a.shape('artsRing',0,y-.014,0,q+.029,.027,q+.029,0xe0c9ae)
 }
 const [x,z]=a.at(0,0)
 E.sills.push({x,z,r})
 if(round){
    a.shape('artsRing',0,4.698,0,4.013,1.01,4.013,0xecd1a6)
    a.shape('artsRing',0,5.237,0,4.043,.116,4.043,0xfceace)
    a.shape('artsRing',0,4.167,0,4.039,.105,4.039,0xcda582)
    a.block(0,1.967,8.1,4.061,1.11,4.109)
    for(let q of [-1.391,-.761,.761,1.391]){
       const b=a.sub(0,0,q)
       b.shape('disk',0,2.218,3.354,.354,3.998,.354,0xe2bf8c)
       b.shape('disk',0,.639,3.354,.412,.626,.412,0xaa8b70)
       b.shape('disk',0,4.041,3.354,.421,.231,.421,cream)
       b.block(0,3.354,.73,.72,4.184,0,0,'post')
    }
    for(let j=-8;j<=8;j++){
       const b=a.sub(0,0,j*pi/17)
       b.box(0,4.69,4.006,.025,.962,.038,0xd9b995,0,1)
       if(j%2===0)b.shape('disk',0,4.083,3.487,.134,.063,.134,white,0,0,0,1,'glow')
    }
 }else{
    a.box(0,4.071,1.923,10.764,.326,4.326,0xbf9e83)
    a.box(0,4.372,1.964,10.857,.483,4.422,0x986e59)
    for(const s of signs){
       a.box(s*3.333,2.115,2.714,.619,3.91,.622,0xdcb993)
       a.block(s*3.333,2.714,.665,.664,4.06,0,0,'post')
       a.box(s*3.333,.551,2.714,.779,.941,.731,0xa5836e)
    }
    a.block(0,2.11,10.77,4.32,.797,3.86)
 }
}
export function artsFacade(E,M,G,id,door){
 stock(E)
 if(id===101)tanqiuVerge(E,M,G)
 const a=door.a,n=artsNumber(id),round=n>=5
 if(round)northWindow(E,M,a)
 else southWindow(E,M,a,n)
 terrace(E,M,a,round)
 const label=places.aliases[id]
 if(round){
    for(let j=0;j<label.length;j++){
       const b=a.sub(0,0,(j-(label.length-1)/2)*.211)
       b.sign(label[j],0,4.735,4.062,.811,.735,0,'#1b635c',null,{script:true})
    }
 }else a.sign(label,0,4.281,4.196,2.753,.601,0,'#fff0c7',null,{script:true})
 for(let s of signs){
   a.box(s*4.635,2.118,.264,.382,4.192,.341,0x946c5b)
   a.box(s*4.635,.583,.294,.498,.949,.386,0x785847)
 }
 a.sign('文科'+n+'号楼',-5.352,2.362,.775,1.061,.439,0,'#fffadd','#824637')
 let len=id===104?27.188:id===101?34.52:id===21?10.6:id===115?22:9.61
 const [x,z]=a.at(0,len/2)
 G.square(x,z,16.69,len,M.stone,pi/2,.036,5.4)
 for(let s of signs)E.decal(...[a.at(s*7.55,len/2)[0],.038,a.at(s*7.55,len/2)[1]],.65,len,M.walk,.13,len/4,pi/2,0xa46653)
 for(let j=1;j<len/3.78;j++){
    const [u,v]=a.at(0,j*3.78)
    E.decal(u,.039,v,.236,15.08,M.walk,.075,3.335,0,0xb8846c,1)
 }
}
