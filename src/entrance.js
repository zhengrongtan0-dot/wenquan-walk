import {texture,pi,TAU,randomizer} from './engine.js'
// South entrance based on the ground-level panorama. The wall and towers are deliberately separate.
export function southGate(E,M,G){
 const r=randomizer(42713),a=E.area(0,531),sand=0xe4c9ab,light=0xf1dbc2,edge=0x946a52,dark=0x473f3e;
 G.square(0,555,9.15,22.57,M.walk,0,.0433);
 const slab=E.canvasMat('Gate_granite',()=>texture(2048,512,(c,w,h)=>{
   let g=c.createLinearGradient(0,0,w,h);['#765142','#946454','#724c3e','#966651','#704b43'].forEach((v,i)=>g.addColorStop(i/4,v));
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let i=0;i<137000;i++){
      const x=r()*w,y=r()*h;
      c.fillStyle=['#ffdea140','#44272352','#efd6ca42','#39231d36'][i%4];
      c.fillRect(x,y,1+r()*4,1+r()*7)
   }
   for(let j=0;j<90;j++){
      c.strokeStyle=j%2?'#c698722c':'#fee6c13d';c.lineWidth=.7+r()*1.22;
      c.beginPath();let x=r()*w;for(let y=0;y<h;y+=5){c.lineTo(x+.38*y+7*Math.cos(.04*y),y);x+=r()*4-2}c.stroke()
   }
   for(let j=1;j<9;j++){c.fillStyle='#36282342';c.fillRect(j*w/9,0,2,h)}
 },false))
 const seal=E.canvasMat('Gate_roundel',()=>texture(512,512,(c,w,h)=>{
    c.translate(256,256);c.fillStyle='#f4e0c4';c.strokeStyle='#aa342f';
    for(let q of [241,224,165]){c.beginPath();c.arc(0,0,q,0,TAU);if(q===241)c.fill();c.lineWidth=q>228?9:5;c.stroke()}
    c.fillStyle='#a33730';c.font='bold 132px KaiTi,serif';c.textAlign='center';c.fillText('新师',0,41);
    c.font='bold 38px KaiTi,serif';for(let [i,t] of [...'新疆师范大学'].entries()){
       c.save();c.rotate((i-2.5)*.38);c.fillText(t,0,-184);c.restore()
    }
    c.font='bold 32px Arial';c.fillText('1978',0,115)
 }),{alphaTest:.4})
 a.box(0,1.43,0,14.44,2.86,1.31,0x795347);
 a.box(0,.156,0,14.6,.31,1.56,0x624436);
 a.box(0,2.885,0,14.51,.083,1.37,0xae8571);
 a.block(0,0,21.55,1.35,2.95);
 for(let s of [-1,1]){
   const side=s>0?0:pi;
   a.panel(0,1.49,s*.662,14.44,2.72,side,slab);
   if(s>0){
     a.sign('شىنجاڭ پېداگوگىكا ئۇنىۋېرسىتېتى',0,2.341,.69,11.41,.663,0,'#fff4d9',null,{face:'Microsoft Uighur',shadow:true});
     a.sign('新 疆 师 范 大 学',0,1.48,.697,12.26,1.174,0,'#fff2d7',null,{script:true,shadow:true})
   }else{
     a.sign('博 学 笃 行　为 人 师 表',0,1.69,-.701,11.89,1.12,pi,'#fff3d6',null,{script:true,shadow:true})
   }
   for(let i=0;i<5;i++){
     let u=(7.584+i*.723)*s,h=i<3?2.315:1.961;
     a.box(u,h*.5,0,.709,h,.925,sand);a.box(u,h+.01,0,.717,.045,1.022,light)
   }
   // A lane on each side, with dark railings folded back at the gatehouses.
   const g=a.sub(s*25.375,0);
   g.box(0,5.47,0,11.22,10.94,7.09,sand);g.box(0,.48,0,11.73,.96,7.42,edge);
   g.block(0,0,11.6,7.65,11.15);
   g.box(0,10.98,0,11.68,.39,7.62,light);
   g.box(0,11.29,0,11.77,.224,7.72,edge);
   for(let j of [-1,1]){
     let b=g.sub(0,3.59*j,j===1?0:pi);
     b.box(0,7.3,0,9.42,5.42,.22,0xb3927b);
     b.box(0,7.3,.13,8.56,4.74,.24,0xdac0a7);
     for(let k of [-1,1]){
       b.box(k*4.84,5.26,.15,.78,10.44,.51,light);
       b.box(k*3.46,7.35,.267,.32,4.04,.31,light);
       b.box(k*2.41,3,.19,3.69,3.11,.35,dark);
       b.panel(k*2.41,3,.389,3.49,2.92,0,M.facade('atrium'),.25,.25);
       b.box(k*2.41,1.28,.23,3.94,.326,.51,light);
       b.box(0,7.28+2.15*k,.29,8.04,.35,.46,light)
     }
     b.box(0,7.24,.45,3.43,3.46,.36,light);b.panel(0,7.24,.645,2.91,2.91,0,seal)
   }
   g.panel(-s*5.619,3.1,0,4.89,3.02,-s*pi/2,M.facade('atrium'),.5,.25);
   for(let j=0;j<9;j++){
     let x=31.41+j*6.17;
     a.box(s*x,1.493,0,.84,2.986,.91,sand);a.box(s*x,3.04,0,1.03,.145,1.05,edge);
     a.box(s*(x+3.1),.39,0,6.21,.78,.52,edge);
     a.box(s*(x+3.1),2.43,0,6.21,.09,.095,dark);
     for(let k=1;k<13;k++)a.box(s*(x+k*.479),1.722,0,.052,2.06,.083,dark,0,1)
   }
   a.block(s*59.16,0,56.5,1,3);
   for(let i=0;i<7;i++){
      a.box(s*(19.3-.26*i),1.02,0,.07,2.04,.083,0x393d3d,0,1);
      a.shape('box',s*(19.18-.26*i),.98,0,.052,1.62,.051,0x8f8f8b,0,0,s*.19,1)
   }
   a.block(s*18.64,0,1.83,.19,2.08);
   E.decal(s*14.24,.0361,543.61,7.17,32.69,M.asphalt,1.28,5.44);
   for(let j=0;j<6;j++)a.box(s*(11.16+j*1.196),.041,4.52,.629,.012,2.78,0xf3eed9,0,1);
   a.box(s*14.35,.05,-1.05,7.06,.07,.486,0xffe9cc,0,1);
   a.box(s*17.444,.604,-1.4,.317,1.21,.361,0xe4a736);a.box(s*17.444,1.28,-1.4,.417,.33,.413,dark);
   a.block(s*17.444,-1.4,.39,.42,1.51,0,0,'post');
   for(let j=0;j<7;j++){
     const x=s*(3.1+j*2.48);
     a.shape('ball',x,.27,11.59,.305,.292,.305,0xa19a94,0,0,0,1);
     a.shape('post',x,.055,11.59,.255,.111,.255,0x8c8681,0,0,0,1);
     a.block(x,11.59,.508,.485,.57,0,0,'post')
   }
   // Stone path, central lawn, and the poplar-lined avenue.
   for(let j=0;j<9;j++){
      const z=520-j*12.5;
      G.tree(8.53*s,z,7.56+r()*2.51,j%3?'broad':'spire','green');
      E.box(5.52*s,.209,z,1.17,.42,2.14,0xbcb6a2,0,1);
      E.block(5.52*s,z,1.17,2.14,.42,0,0,'bench');
      if(j%3===1)G.lamp(10.37*s,z+4.46)
   }
   for(let j=0;j<6;j++){
       let x=s*8.66,z=547+3.87*j;
       E.shape('post',x,.52,z,.098,1.01,.098,0x65523c,0,0,0,1);
       E.shape('leaf',x,1.13,z,.857,.815,.834,j%2?0x934330:0x70503a,0,0,0,1)
   }
   E.decal(7.86*s,.047,556,8.17,23.8,M.field,.67,2.2,0,0xdef392)
 }
 const g=a.sub(-12.48,-3.06);
 g.box(0,1.41,0,2.45,2.82,2.94,0xe2ddcc);
 g.box(0,1.82,0,2.55,1.51,3.02,0x253f47);
 g.box(0,2.82,0,2.77,.27,3.25,0x504e44);g.block(0,0,2.55,3.05,3.01);
 for(let x of [-1.24,0,1.24])g.box(x,1.8,1.528,.078,1.67,.076,0xfff7e7);
 for(let j=0;j<3;j++){
    let z=532.01+j*.56;
    E.box(0,.18,z,14.42+.28*j,.36,.61,0x538245);
    for(let k=0;k<61;k++){
       let x=(k-30)*.242;
       E.shape('bud',x,.49+.11*(2-j),z,.255,.223,.27,0x619136,k,0,0,1);
       E.shape('bud',x,.613+.13*(2-j)+r()*.05,z,.193,.161,.204,[0xe73e69,0xffc232,0xe7381c][j],r()*3,0,0,1)
    }
 }
 E.block(0,532.65,14.92,2.035,.96,0,0,'hedge');
 E.plans.push({name:'南门',x:0,z:531,w:21.4,d:2.43,yaw:0,color:'#a7775d'});
 for(let s of [-1,1])E.plans.push({name:'',x:s*25.375,z:531,w:11.22,d:7.09,yaw:0,color:'#c6a184'})
}

