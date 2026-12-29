import {pi,texture,TAU} from './engine.js'
// Reference is the view looking west from the grass pitch. The five gaps are accessible aisles.
export function westStand(E,M,G,cx,cz){
 const {box,block,shape,line,sign}=E,stone=0xdac6a7,trim=0xffe7c2,brass=0xa17b55,metal=0x596576;
 const emblem=E.canvasMat('体育场圆饰',()=>texture(384,384,(c,w,h)=>{
    c.translate(192,192);c.fillStyle='#414c5a';c.strokeStyle='#efdeb9';
    c.beginPath();c.arc(0,0,186,0,TAU);c.fill();
    for(let r of [176,166,114]){c.lineWidth=r===176?4:3;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
    c.fillStyle='#fcf0c8';c.font='bold 92px KaiTi,serif';c.textAlign='center';c.fillText('新师',0,28);
    c.font='bold 29px KaiTi,serif';for(let [i,t] of [...'新疆师范大学'].entries()){
       c.save();c.rotate((i-2.5)*.396);c.fillText(t,0,-131);c.restore()
    }
    c.font='bold 28px Arial';c.fillText('1978',0,149)
 }),{alphaTest:.31})
 const front=cx-52.8;
 for(let i=0;i<16;i++){
   const x=front-.5-i,y=(i+1)*.321;
   box(x,y*.5,cz,1.012,y,122.6,stone);E.floor(x,cz,1.014,122.6,y+.035);
   for(let j=-2;j<=2;j++){
     const z=cz+24*j;
     box(x,y-.002,z,1.032,.058,3.12,0xe7d7bd);
     box(x+.445,y+.024,z,.051,.019,3.21,0x957c63,0,1);
   }
 }
 for(let [dz,width] of [[-55.64,11.12],[-36,20.36],[-12,20.36],[12,20.36],[36,20.36],[55.64,11.12]]){
    let z=cz+dz,deep=6.78;
    box(front-deep/2,1.055,z,deep,2.11,width,stone);
    box(front-deep/2,2.136,z,deep+.127,.133,width+.155,trim);
    box(front-.04,.288,z,.224,.58,width,0xab8c6c);
    box(front-.02,1.943,z,.227,.114,width,0xbd9d7a);
    block(front-.4,z,.829,width,2.135);
    E.floor(front-deep/2,z,deep,width,2.22);
    for(let j of [-1,1]){
       box(front-.223,1.034,z+j*(width*.5-.219),.618,2.18,.471,trim);
       box(front-.243,2.194,z+j*(width*.5-.219),.677,.157,.559,0xad957e)
    }
    for(let j=0;j<(width>12?6:3);j++){
       let l=z+(j-(width>12?2.5:1))*3.038;
       box(front+.048,1.122,l,.113,1.248,1.419,0xb19779);
       box(front+.121,1.142,l,.054,1.02,1.26,0x38444a);
       box(front+.153,1.142,l,.028,.97,.048,0x90765c,0,1)
    }
    const center=Math.abs(dz)<20
    for(let i=7;i<16;i++){
       let x=front-.5-i,y=(i+1)*.321;
       const gold=!center&&(i===9||i===13)
       const seat=center?0xd94839:gold?0xf0c276:0x4cc2dd
       const backrest=center?0xc73e34:gold?0xe7b069:0x32acda
       box(x-.054,y+.118,z,.409,.221,width-.22,seat);
       box(x-.27,y+.275,z,.112,.483,width-.22,backrest);
       for(let j=-1;j<=1;j++)box(x-.115,y+.256,z+width*.25*j,.51,.033,.136,0xe2ddd4,0,1)
    }
 }
 const back=cx-69.65;
 box(back,4.27,cz,1.89,8.54,122.6,0xc0a98d);block(back,cz,1.9,122.61,8.61);
 for(let s of [-1,1]){
    // The two small square stair towers and round side windows are
    // visible above the paved apron from the sports-ground panorama.
    const tower=E.area(cx-61.4,cz+s*62.9,s>0?0:pi)
    tower.box(0,3.36,0,8.24,6.72,8.48,stone)
    tower.block(0,0,8.24,8.48,6.88)
    for(let h of [3.54,6.34,6.78])tower.box(0,h,0,8.51,.23,8.77,h>6.6?trim:0xba9876)
    for(let i=-1;i<=1;i++){
       const v=i*2.16
       tower.box(v,1.71,4.252,1.36,2.71,.16,0xa47f5e)
       tower.box(v,1.73,4.348,1.14,2.47,.08,0x495358)
       tower.box(v,1.72,4.416,.083,2.51,.061,brass)
       tower.box(v,5.11,4.26,.795,1.633,.13,0x485058)
    }
    for(let t of [-1,1]){
       const bay=tower.sub(4.121*t,0,pi*t/2)
       bay.shape('disk',0,4.89,.032,1.23,.14,1.23,trim,0,pi/2)
       bay.shape('disk',0,4.89,.121,1.015,.128,1.015,0x354950,0,pi/2)
       bay.box(0,4.89,.201,.077,2.04,.05,brass)
       bay.box(0,4.89,.201,2.03,.077,.05,brass)
    }
    const z=cz+s*51.21;
    box(back,8.61,z,2.23,.22,19.9,trim);
    for(let i=0;i<22;i++)box(back,9.13,z+(i-10.5)*.89,.145,1.066,.113,metal,0,1);
    box(back,9.66,z,.155,.142,19.89,metal);
    const wing=E.area(cx-63.13,cz+s*39.015,pi/2);
    wing.box(0,6.276,0,7.32,12.55,13.22,stone);
    wing.box(0,8.8,.18,7.61,.354,13.61,brass);
    wing.box(0,12.4,0,7.73,.59,13.717,0x96735c);
    wing.box(0,12.79,0,7.89,.165,13.88,trim);
    wing.block(0,0,7.42,13.37,12.96);
    wing.panel(0,10.57,6.637,2.48,2.48,0,emblem);
    for(let t of [-1,1]){
       wing.box(t*2.97,6.1,6.686,.53,12.2,.51,0xf0dbb5);
       wing.box(t*2.97,2.02,6.57,.75,4.04,.7,0xa58266);
       for(let j=0;j<3;j++)wing.box(t*(1.1+j*.441),6.37,6.634,.18,1.72,.116,0x696251)
    }
    for(let i=0;i<3;i++){
      let zside=cz+s*(38.3+9.05*i);
      if(i>0){
         const ang=Math.atan2(5.14,15.05);
         shape('box',cx-61.3,3.05,zside,16.32,.65,.47,stone,0,0,-ang);
         shape('box',cx-61.3,3.436,zside,16.43,.123,.54,trim,0,0,-ang);
         block(cx-61.3,zside,15.3,.51,6.22)
      }
    }
 }
 for(let j=-3;j<=3;j++){
    let z=cz+j*11.23;
    box(cx-68.1,8.68,z,.6,7.65,.61,0xa08e7e);block(cx-68.1,z,.61,.61,13);
    line(cx-68.2,9.36,z,cx-61.1,12.04,z,.156,metal,1);
    box(cx-60.97,12.163,z,17.31,.351,.149,metal,0,1)
 }
 box(cx-68.59,9.99,cz,.6,3.55,70.56,0x6b655e);
 for(let i=0;i<48;i++){
    const z=cz+(i-23.5)*1.49;
    box(cx-60.19,12.66,z,18.29,.24,1.516,i%2?0xe8e6da:0xfaf6e9);
    box(cx-60.23,12.861,z,18.45,.118,.114,0xe0d7c3);
    if(i%2)box(cx-51.1,12.419,z,.18,.685,.104,0xb6ada3,0,1)
 }
 box(cx-51.1,12.24,cz,.33,.72,71.84,0xe3ccb1);
 box(cx-51.1,12.768,cz,.59,.27,72.14,trim);
 sign('博 学 笃 行     为 人 师 表',cx-50.916,12.273,cz,21.75,.883,pi/2,'#f7eaca','#805442');
 E.squares.push([cx-61,cz,18.6,122.6,0,'#8da69e'])
}

