export {academyClock} from './clocktower.js'
import {roofAir,windowTrim} from './facade-trim.js'
import {pi} from './engine.js'
// 由高处远景中可见的三个拱窗端部，重建齐学楼和治学楼的上部排楼。底层沿原图轮廓。
export function academicWings(E,M,A,id,door,h){
 const east=id===38,side=east?1:-1;
 const cream=0xe9d5b6,wall=0xd8c1a2,brown=0x885d54,trim=0xf7dfbe,roof=0xa3988a;
 function bar(x,z,w,d,top=h,archSide=0,front=true){
   let a=E.area(x,z),bottom=4.50;
   a.box(0,(top+bottom)*.5,0,w,top-bottom,d,wall);
   a.block(0,0,w,d,top-bottom,bottom);
   for(let dir of [-1,1]){
     const length=w;
     function face(b,W){
        const n=Math.round(W/3.64);
        if(n<1)return;
        let ht=top-4.72;
        if(top>15){
          b.panel(0,4.6+(ht-4.21)*.5,.021,W,ht-4.21,0,M.facade('faculty'),n/4,.75);
          b.panel(0,top-2.83,.022,W,3.23,0,M.facade('attic'),Math.round(n*1.46)/4,.25);
          windowTrim(b.sub(0,.02),W,4.6,ht-4.21,n,3,'faculty',true)
          windowTrim(b.sub(0,.022),W,top-4.445,3.23,Math.round(n*1.46),1,'attic')
          b.box(0,top-4.57,.079,W+.36,.383,.382,trim);
          b.box(0,top-4.31,.06,W,.118,.23,brown);
          for(let j=0;j<n-1;j++){
            const u=(j+1)*W/n-W/2;
            b.box(u,(top+4)*.5,.041,.252,top-5.6,.169,cream,0,1)
          }
        }else b.panel(0,4.6+(ht-1.05)*.5,.026,W,ht-1.05,0,M.facade('faculty'),n/4,.25)
     }
     face(a.sub(0,dir*d/2,dir===1?0:pi),length);
     if(dir!==archSide&&front)face(a.sub(dir*w/2,0,dir*pi/2),d);
     for(let k of [-1,1]){
       a.box(w/2*dir,(top+4.45)/2,k*d/2,.701,top-4.44,.74,cream);
       a.box(w/2*dir,top-1.42,k*d/2,.92,.24,.95,trim)
     }
   }
   a.box(0,top-.76,0,w+.61,1.22,d+.62,brown);
   a.box(0,top-.04,0,w+.93,.234,d+.94,trim);
   a.box(0,top+.09,0,w-.08,.13,d-.08,roof);
   for(let k of [-1,1]){
     a.box(k*(w/2-.168),top+.247,0,.37,.38,d+.25,0xbda995);
     a.box(0,top+.247,k*(d/2-.169),w+.17,.38,.34,0xbda995)
   }
   if(w>53&&top>14&&d>=9)roofAir(a,w*.099,0,top+.164,2)
   if(w>34&&top>14){
     for(let k of [-1,1]){
        const u=k*(w*.31);
        a.box(u,top+.52,0,6.9,1.1,d*.34,0xd7c2ae);
        a.box(u,top+1.21,0,7.18,.283,d*.34+.49,0x906254);
        for(let i of [-2,0,2])a.box(u+i,top+1.51,0,1.17,.32,1.06,0x756d62,0,1)
     }
   }
 }
 for(let [row,z] of [94.46,130.97,166.21].entries()){
    let near=(east?[50,49.08,48.97]:[-37.5,-38.39,-38.718])[row];
    let far=(east?[124.4,125.91,127.22]:[-108.94,-111.7,-119.55])[row];
    const angle= -side*pi/2;
    if(row===0){
      const split=near+19.73*side;
      bar((near+split)/2,z,19.8,19.41,h,-side);
      bar((split+far)/2,106.35,Math.abs(split-far),15.71,h,-side);
      bar(split-side*5,109.3,10.16,9.98,h,0,false)
    }else bar((near+far)/2,z,Math.abs(near-far),row===1?17.88:19.86,h,-side);
    const a=E.area(near,z,angle);
    A.arch(a.sub(0,2.99),13.98,18.42);
    for(let s of [-1,1]){
       a.box(s*6.9,10.69,3,.72,21.39,.73,trim);
       a.box(s*6.9,2.09,3,.92,4.18,.96,0x9a796c);
       a.box(s*6.9,4.28,3,1,.31,1.04,trim);
       a.box(s*6.9,21.36,3,1.25,.54,1.12,cream);
       for(let j of [-1,1])a.box(s*5.67+j*.412,20.02,3.05,.291,1.22,.17,0x614638);
       a.box(s*8.32,11.03,.346,2.65,22.06,1.56,cream);
       a.box(s*8.32,2.13,.432,2.91,4.26,1.81,0xa08479);
       a.box(s*8.32,4.43,.529,3.16,.34,1.91,trim);
       a.box(s*8.32,20.3,.27,2.85,.773,1.99,brown);
       a.panel(s*8.32,11.83,1.155,1.11,12.99,0,M.facade('atrium'),.25,1.02);
       a.block(s*8.32,.53,2.96,1.86,22.05)
    }
    a.box(0,22.24,-3.3,14.13,.78,12.87,brown);
    a.box(0,22.83,-3.24,14.64,.24,12.69,trim);
    a.box(0,21.62,-4.58,13.96,2.02,9.66,wall);
    a.box(0,22.974,-3.62,13.49,.099,11.43,roof)
 }
 const near=east?49.25:-38.27;
 for(let z of [112.8,148.55])bar(near+side*14.86,z,29.64,17.95,9.06);
 bar(east?114.15:-101.79,137.72,17,51,16.31);
 const a=door.a;
 a.box(0,6.671,.913,14.89,4.23,1.98,cream);a.panel(0,6.938,1.931,14.51,2.375,0,M.facade('faculty'),1.13,.25);
 a.box(0,8.77,1.114,15,.421,2.37,0xa2705d);a.box(0,9.06,1.127,15.38,.22,2.49,trim);
 for(let s of [-1,1])a.box(s*7.34,6.687,1.63,.693,4.12,.89,trim);
 a.sign(east?'齐 学 楼':'治 学 楼',0,4.96,2.514,9.77,1.369,0,'#ffdfae','#7c3228');
 a.box(0,4.997,2.49,10.29,1.44,.034,0x633129);
 a.box(0,4.12,1.92,11,.053,.062,0xff5634,0,0,'glow')
}
// The three tall recessed arches seen across the green. A clear doorway is required on the north end of B038.
export function eastPortals(E,M,A,id){
 const fronts=id===5?[[119.05,58.04,.074,false]]:[[125.2758,108.9,.0628,true],[127.131,165.788,.1339,false]];
 for(let [x,z,s,entry] of fronts){
   const a=E.area(x,z,pi*.5-s);
   if(!entry)A.arch(a.sub(0,2.54),13.77,18.27);
   else{
     a.box(0,13.048,.843,13.75,17.35,2.24,0xe7c8a3);
     a.block(0,1,13.54,2.38,17.4,4.32);
     a.panel(0,12.305,1.985,10.72,15.796,0,M.arch);
     const cy=14.895;
     for(let side of [-1,1]){
       a.box(5.341*side,cy/2,2.046,.504,cy,.47,0xf7bf66);
       a.box(6.027*side,2.241,1.02,1.573,4.42,2.37,0xd4ae8c);
       a.block(6.03*side,1.1,1.6,2.49,4.56)
     }
     for(let n=0;n<32;n++){
       const angle=pi*(n+.5)/32;
       a.shape('box',5.345*Math.cos(angle),cy+5.285*Math.sin(angle),2.102,.569,.532,.456,n%3?0xffca72:0xf2af5d,0,0,angle,1)
     }
   }
   for(let side of [-1,1]){
      a.box(side*6.88,10.894,1.84,1.21,21.78,1.73,0xe8c89f);
      a.box(side*7.577,10.76,.697,1.518,21.52,1.57,0xf1dbb9);
      a.panel(side*7.577,11.83,1.513,.954,13.89,0,M.facade('atrium'),.25,1.12);
      a.box(side*7.077,2.189,1.4,2.33,4.379,2.918,0xa48970);
      a.box(side*7.133,4.42,1.4,2.476,.287,3.084,0xf5dfbe);
      a.block(side*7.13,1.38,2.539,3.019,21.77);
      for(let j of [-1,1])a.box(side*6.62+j*.246,20.167,2.764,.179,.86,.157,0x745243)
   }
   a.box(0,21.85,-1.263,14.11,1.132,8.007,0x9e6951);
   a.box(0,22.754,-1.196,14.438,.776,8.33,0x915b49);
   a.box(0,23.244,-1.265,14.799,.237,8.834,0xf5dcba)
 }
}
