import {pi,TAU} from './engine.js'
import places from './places.json' with {type:'json'}

// Reference: ArcMap exercise geodatabase exported to 16 independent point, line and polygon layers.
export function detailsFromPlan(E,G,A){
 const {area,shape,box,block,sign}=E;
 E.groupAs('Avenue');
 // The small circular fountain on the main axis is separate from the lawn near the dining hall.
 const [,,px,pz]=places.poi[0],f=area(px,pz);
 f.shape('disk',0,.165,0,5.09,.33,5.09,0xb8a389);
 f.shape('disk',0,.332,0,4.84,.16,4.84,0x719ba6);
 f.shape('disk',0,.427,0,4.63,.05,4.63,0x6fc1c6);
 f.shape('disk',0,.649,0,1.59,.46,1.59,0xccb6a6);
 f.shape('disk',0,.91,0,1.67,.09,1.67,0x937e73);
 f.shape('disk',0,.99,0,1.52,.08,1.52,0x8ad0cd);
 for(let i=0;i<48;i++){
   let a=i/48*TAU,si=Math.sin(a),co=Math.cos(a),x=si*4.835,z=co*4.835;
   f.box(x,.395,z,.641,.406,.49,i%2?0xe6d6bf:0xdac5ad,a);
   f.block(x,z,.66,.47,.66,0,a,'bench')
 }
 for(let i=0;i<12;i++){
   let a=i/12*TAU,si=Math.sin(a),co=Math.cos(a);
   f.shape('post',si*3.67,.49,co*3.67,.096,.171,.096,0x467074);
   f.shape('post',si*1.1,1.043,co*1.1,.077,.133,.077,0x5a735f);
   const p=t=>[si*(3.67-2.54*t),.57+.53*t+Math.sin(t*pi)*1.25,co*(3.67-2.54*t)];
   for(let j=0;j<11;j++)f.line(...p(j/11),...p((j+1)/11),.03,0x95ddea,1)
 }
 E.squares.push([px,pz,8.1,8.1,pi*.25,'#68b2be']);
 f.block(0,0,6.55,6.55,.62);
 E.groupAs('S108');
 // Rounded gallery roof, following the long axis of the activity-centre outline.
 const hall=area(7.06,-147,-.009);
 for(let i=0;i<22;i++){
    const a=(i/22-.5)*2.22,b=(i/22-.5+1/22)*2.22;
    let x=16*Math.sin(a),y=6.94*Math.cos(a),u=16*Math.sin(b),v=6.94*Math.cos(b);
    hall.shape('box',(x+u)*.5,10.87+(y+v)*.5,0,Math.hypot(x-u,y-v)+.025,.13,79.11,i%3===1?0x486b81:0x517b93,0,0,Math.atan2(v-y,u-x));
    hall.box(x,10.97+y,0,.136,.17,79.4,0xc3cdd2);
    for(let z of [-39.5,39.5]){
       let h=Math.max(.13,10.83+(y+v)*.5-13.1);
       hall.box((x+u)*.5,13.16+.5*h,z,u-x+.045,h,.14,0x80a5ac);
       hall.line(x,11.04+y,z,u,11.04+v,z,.142,0xf9ead0,0)
    }
 }
 E.groupAs('B007');
 for(let [x,z,w,d,h] of [[4,-57,45,45.5,16.4],[-28,-47,30,22,12.96],[35,-47,27,24,12.96],[-7,-39,73,14.7,12.21]]){
   A.flat(area(x,z),0,0,w,d,h,'wing');
 }
 // Two points labelled as milk-tea outlets. Shop fittings, dimensions and signage are illustrative.
 const cup=(a,x,y,z,color)=>{
   a.shape('post',x,y+.128,z,.091,.25,.091,color,0,0,0,2);
   a.shape('post',x,y+.264,z,.1,.024,.1,0xfbefe1,0,0,0,2);
   a.shape('post',x+.009,y+.331,z,.013,.144,.013,0x565855,0,0,.15,2)
 }
 const logo=(a,label,c='#32564a')=>{
   a.sign(label,0,2.657,.559,3.19,.72,0,'#fff4d3',c);
   a.box(0,.59,0,3.25,1.18,1.14,0xb7885a);a.block(0,0,3.25,1.14,1.26);
   a.box(0,1.19,0,3.39,.095,1.21,0xecd8b9);
   for(let j=0;j<4;j++)cup(a,.265*j-.15,1.242,.16,[0xffc76e,0x98c597,0xeb9ca3,0xe3ce94][j]);
   a.box(-1,1.4,.046,.56,.326,.119,0x214349);
   a.sign('欢 迎 光 临',-1,1.421,.11,.51,.16,0,'#feefd4','#38624d')
 }
 logo(area(-8.4,-1.3,pi,4.14),'图 书 馆  ·  奶 茶');
 E.groupAs('Market');
 const [,,sx,sz]=places.poi[1],tea=area(sx,sz,-.561);
 tea.box(0,1.47,-1.13,4.67,2.94,2.27,0x467361);tea.block(0,-1.13,4.67,2.27,3.24);
 tea.box(0,1.73,.013,3.29,1.7,.097,0x244948);
 tea.box(0,3.156,-.691,4.98,.35,3.63,0xd89f54);
 for(let j=0;j<10;j++)tea.shape('box',.488*(j-4.5),2.336,.683,.489,.112,1.52,j%2?0xc34536:0xffebbf,0,.213);
 logo(tea.sub(0,.467),'现 制 奶 茶','#b44633');
 tea.sign('茶',1.99,2.31,.209,.521,.707,0,'#fadaa2','#ad3926');
 tea.sign('鲜',-1.99,2.31,.209,.521,.707,0,'#fadaa2','#ad3926');
 E.squares.push([sx,sz,4.79,3.42,-.561,'#bf8353']);
 G.bench(260.15,92.74,-1.34);
 G.guidepost(253.4,72.7,'立行广场','奶茶')
}

