import {pi,randomizer} from './engine.js'
import {raisedLetters} from './raised-letters.js'
import {dressed} from './stonework.js'
import {sapling} from './slope-detail.js'

// Tanqiu Road, looking north. The transverse pedestrian path fixes the
// approximate position of the south lobby. The east entrance remains in use.
export const wenlan={x:262.7,z:194.41,left:5.33,right:20.365,depth:8.43}
const red=0x996858,rose=0xb98c77,base=0x957665,brass=0xc7a679,trim=0xd4b7a1,blue=0x18578d,metal=0x31403e
const signs=[-1,1]
function strip(a,x,y,z,w,h,d,c,angle=0){
 a.box(x,y,z,w,h,d,c,angle)
 a.block(x,z,w,d,h,y-h*.5,angle)
}
function lintel(E,a){
 // Several narrow tangents carry the lettering round the curved stone fascia.
 const r=4.39,b=a.sub(0,-1.919)
 for(let i=-11;i<=11;i++){
   const t=i*.104,o=b.sub(0,0,t)
   o.box(0,4.378,r-.211,.495,1.456,.423,0xb7917c)
   o.box(0,4.124,r+.006,.47,.03,.042,red,0,1)
   o.box(0,5.143,r-.071,.49,.107,.345,0xd2ad94)
   o.box(0,3.67,r-.134,.477,.119,.366,0x786255)
   o.box(.23,4.391,r+.014,.014,1.419,.023,base,0,1)
 }
 a.shape('artsSlab',0,4.022,-1.919,r,.745,r,0x856654)
 a.shape('artsSlab',0,5.054,-1.919,r,.115,r,0xb28a75)
 a.block(0,1.224,8.86,2.563,1.607,3.6)
 for(let [i,c] of [...'外国语学院'].entries()){
   const o=b.sub(0,0,(i-1.66)*.154)
   raisedLetters(E,o,'Wenlan'+i,c,0,4.62,r+.066,.544,.528,.061,blue,'KaiTi,STKaiti,"Microsoft YaHei"',.99)
 }
 const badge=b.sub(0,0,-.418)
 badge.shape('disk',0,4.598,r+.05,.307,.086,.307,0x255788,0,pi*.5,0,1)
 badge.shape('disk',0,4.598,r+.102,.263,.026,.263,0xe0edf0,0,pi*.5,0,1)
 badge.sign('F',0,4.599,r+.125,.376,.427,0,'#195989',null,{face:'Georgia'})
 for(let [i,word] of ['COLLEGE','OF','FOREIGN','LANGUAGES'].entries()){
    const p=b.sub(0,0,[-.297,-.139,.033,.279][i])
    p.sign(word,0,3.927,r+.067,[.958,.307,1.006,1.219][i],.196,0,'#214e70',null,{face:'Georgia',bold:700})
 }
}
export function wenlanHall(E,M,a){
 const {x,z,depth,left,right}=wenlan,span=left+right,mid=(right-left)/2
 // Recessed hall and covered walk. A continuous wall separates this space
 // from the unmodelled rooms of the traced building.
 strip(a,mid,2.207,-depth,span,4.448,.238,rose)
 strip(a,-left+.113,2.207,-depth*.5,.227,4.448,depth,rose)
 strip(a,right-.113,2.207,-depth*.5,.227,4.448,depth,rose)
 a.box(mid,4.302,-depth*.5,span,.191,depth+.104,0xc7b9a5)
 a.block(mid,-depth*.5,span,depth+.104,.192,4.198)
 a.panel(mid,.063,-depth*.5,span,depth,0,M.indoor,5.56,1.82,true)
 a.box(mid,1.04,-depth+.141,span,1.967,.082,0x966f5c,0,1)
 for(let i=0;i<6;i++){
   const u=-2.914+i*4.107
   a.box(u,2.239,-depth+.167,3.178,2.861,.162,metal)
   a.panel(u,2.24,-depth+.259,2.994,2.711,0,M.facade('atrium'),.246,.249,false,0,0xb0c7cc,i*.25,.25)
   for(let k of [-.749,0,.749])a.box(u+k,2.23,-depth+.267,.063,2.71,.051,0x242c2d,0,1)
   a.box(u,2.731,-depth+.27,3.11,.072,.06,metal,0,1)
   a.box(u,4.13,-4.66,1.352,.092,.396,0xffefc6,0,1,'glow')
   a.box(u,.756,-depth+.189,3.354,.129,.339,trim,0,1)
 }
 for(let i=0;i<5;i++){
   const u=4.384+i*3.853
   strip(a,u,2.139,-.508,.756,4.276,1.384,base)
   a.box(u,.338,-.514,.86,.603,1.482,0x846556)
   a.box(u,3.946,-.511,.859,.226,1.452,rose,0,1)
   a.box(u,2.133,.194,.799,.03,.043,red,0,2)
   if(i===0)continue
   strip(a,u-1.942,3.878,-.205,3.159,.863,.788,rose)
   a.box(u-1.942,3.42,-.174,3.17,.075,.915,0x745747,0,1)
 }
 for(let s of signs){
   strip(a,s*3.768,1.839,.388,1.066,3.674,1.529,rose)
   strip(a,s*2.749,1.856,-.125,.898,3.71,.546,metal)
   a.panel(s*2.75,1.849,.17,.796,2.986,0,M.facade('atrium'),.159,.25)
   a.box(s*2.249,1.813,.154,.138,3.602,.232,metal)
   a.box(s*2.247,1.563,.282,.065,.91,.08,brass,0,1)
   for(let k=0;k<5;k++)a.box(s*3.774,.568+k*.634,1.157,1.059,.019,.042,base,0,2)
 }
 strip(a,-4.635,2.157,-.117,1.398,4.312,.674,rose)
 strip(a,0,3.389,-.089,4.527,.555,.305,metal)
 a.panel(0,3.389,.073,4.31,.433,0,M.facade('atrium'),.5,.089)
 for(let k of [-1.512,0,1.512])a.box(k,3.391,.099,.062,.489,.088,0x282825,0,1)
 lintel(E,a)
 // Two short flights, with a flat threshold on each side of the glazing.
 for(let j=0;j<3;j++){
    const w=6.408-.173*j,h=.162+j*.119
    const lo=-1.23+j*.32,hi=2.412-j*.398
    a.box(0,h-.068,(lo+hi)/2,w,.136,hi-lo,0x8b7061)
    a.box(0,h-.018,(lo+hi)/2,w+.032,.041,hi-lo+.024,0xc9ad97)
    E.floor(x,z+(lo+hi)/2,w,hi-lo,h+.004)
 }
 // Three storeys of glazing framed by warm vertical reveals behind the hood.
 for(let j=0;j<3;j++){
    const y=6.682+j*3.965
    a.box(0,y,.516,4.266,3.648,.454,red)
    a.panel(0,y,.753,2.776,3.012,0,M.facade('atrium'),.251,.25,false,0,0xc9dfe7,j*.25,0)
    for(let s of signs)a.box(1.439*s,y,.784,.113,3.121,.151,trim)
    a.box(0,y,.791,.094,3.121,.142,trim)
    a.box(0,y+.35,.797,2.887,.078,.166,trim)
 }
 for(let s of signs){
   a.box(3.275*s,10.609,.309,2.476,11.853,.816,0xe1bd8f)
   dressed(E,a,3.275*s,10.609,.724,2.459,11.834,0xe5cba4,'brick',1)
   a.box(2.104*s,10.609,.839,.144,11.845,.268,red,0,1)
 }
 const number=a.sub(-5.988,.389)
 number.shape('disk',0,3.949,0,.444,.09,.444,0xf0eadd,0,pi*.5,0,1)
 number.sign('5',-.082,3.954,.055,.516,.713,0,'#8c675a',null,{face:'Georgia'})
 number.sign('文',.234,3.993,.053,.146,.142,0,'#8c675a',null)
 number.sign('科',.234,3.835,.053,.146,.142,0,'#8c675a',null)
}
export function tanqiuVerge(E,M,G){
 const {x,z}=wenlan,r=randomizer(7832)
 G.square(x+5.66,z+1.214,28.116,2.633,M.walk,0,.033,4.1)
 for(const [u,v,rot,col] of [[-5.768,1.341,1.448,0x21668e],[-6.69,1.085,1.049,0x383540],[-4.327,1.97,.491,0x079cc9],[18.552,-1.926,-.314,0x148ec5],[17.624,-2.601,-.758,0x315572]]){
    G.bike(x+u,z+v,rot,col,v>0?.047:.068)
    E.block(x+u,z+v,1.724,.506,1.124,0,rot,'bench')
 }
 for(let [i,u] of [248.81,253.33,257.77,266.062,270.32,277.296,282.78,288.622,294.561,300.23,306.662,312.421,318.069].entries()){
    const v=201.622+r()*.636
    const h=5.853+2.055*r()
    sapling(E,u,v,h,r)
    const b=E.anchored(u,v),rad=.042+h*.0056
    b.shape('post',0,.799,0,rad+.012,.054,rad+.012,0xebae20,0,0,0,1)
    b.shade(0,.038,0,1.743,1.775)
    if(i%3===2){
       const p=E.anchored(u+.792,201.25)
       p.box(0,1.391,0,.161,2.756,.164,0x8d9ca3)
       p.box(0,2.23,.085,.115,.943,.042,0xfff6dd,0,1,'glow')
       p.box(0,2.755,0,.176,.098,.178,0x526974,0,1)
       p.block(0,0,.176,.176,2.774,0,0,'post')
    }
 }
 G.square(271.915,202.953,2.787,4.618,M.walk,0,.036,3.07)
 for(let j=0;j<189;j++){
    const u=244.87+j*.374
    if(Math.abs(u-x)<2.92||Math.abs(u-271.915)<1.592||Math.abs(u-274.14)<.76||Math.abs(u-291.4)<2.33)continue
    const b=E.anchored(u,203.64+.054*r())
    b.shape('bud',0,.196,0,.259+r()*.093,.172+r()*.111,.232+r()*.141,j%4?0x6c8636:0x92a94f,r()*pi,0,0,1)
 }
}
