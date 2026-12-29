// Raised stone, inset metal reveals and drip edges align to the same four-by-four grid used by the window painter.
// The architectural details imply depth at street level without subdividing a traced polygon.
export function windowTrim(a,w,bottom,height,n,rows,kind='normal',rich=false,clear=null){
 if(n<1||w/n<1.82||kind==='atrium'||rows<1||height/rows<2.34)return;
 const [mx,my,py]=({dorm:[40,33,162],faculty:[42,31,180],attic:[51,16,219],tower:[59,55,134],wing:[45,32,191]})[kind]||[52,33,170]
 const dw=w/n,dh=height/rows,ww=dw*(1-mx/128),wh=dh*py/256,dx=ww*.5+.068;
 const cream=kind==='dorm'?0xfff0dc:kind==='faculty'?0xe5d1b6:0xf5dfc0,edge=kind==='dorm'?0xd4c5b1:0xbba07f
 for(let j=0;j<rows;j++){
    const y=bottom+height-dh*(j+(my+py*.5)/256);
    for(let k=0;k<n;k++){
       const x=dw*(k+.5)-w/2;
       if(clear&&clear(x,y))continue
       a.box(x,y-wh*.5-.066,.12,ww+.402,.125,.27,cream,0,rich?1:2)
       a.box(x,y-wh*.5-.163,.092,ww+.21,.068,.197,edge,0,2)
       if(!rich)continue;
       for(let s of [-1,1]){
          a.box(x+s*dx,y,.074,.112,wh+.077,.146,cream,0,2);
          a.box(x+s*ww*.5,y,.067,.035,wh,.077,0x705a44,0,3)
       }
       a.box(x,y+wh*.5+.061,.111,ww+.301,.121,.252,cream,0,1);
       a.box(x,y+wh*.5-.021,.074,ww+.151,.05,.135,edge,0,3)
       a.box(x,y,.047,.04,wh,.061,0x434449,0,3)
    }
 }
}
export function headerArch(a,w,h){
 const pi=Math.PI,cy=h*.668+1.66;
 // Shape of the arch follows the painted intrados. Wedge stones, a second ring and the fanlight project off the glass.
 for(let [rx,ry,th,z,mat] of [[w*.332,h*.277,.217,.192,0xd39b54],[w*.276,h*.231,.179,.157,0x7b4933],[w*.25,h*.211,.107,.104,0x354354]]){
    for(let i=0;i<24;i++){
        let t=(i+.5)*pi/24,dx=rx*Math.sin(t),dy=ry*Math.cos(t),len=Math.hypot(dx,dy)*pi/24
        a.shape('box',rx*Math.cos(t),cy+ry*Math.sin(t),z,th,len*1.042,th,mat,0,0,Math.atan2(dy,-dx)-pi/2,1)
    }
    for(let s of [-1,1])a.box(s*rx,(cy+1.74)*.5,z,th,cy-1.69,th,mat,0,1)
 }
 for(let i=1;i<6;i++){
    let t=i*pi/6;
    a.line(0,cy,.114,w*.247*Math.cos(t),cy+h*.209*Math.sin(t),.115,.093,0x1b3042,2,'box')
 }
 for(let i=0;i<6;i++)a.box(0,cy-i*h*.1289,.119,w*.502,.139,.172,0x223341,0,2)
 for(let i=-2;i<=2;i++)a.box(i*w*.0864,(cy+1.8)/2,.133,.134,cy-1.78,.14,0x2c3c46,0,2)
 a.box(0,cy+h*.326,.372,.924,1.072,.383,0xffe5ad,0,1)
 for(let sign of [-1,1]){
   a.box(sign*w*.392,cy,.332,w*.122,.448,.641,0xf4c77b,0,1)
   for(let y of [2.282,2.57,cy+.28])a.box(sign*w*.394,y,.296,w*.099,.143,.721,0xffdda6,0,1)
 }
}
// Simplified ventilation casing and raised exhaust grille placed only on flat building roofs.
export function roofAir(a,x,z,h,n=2){
 const m=a.sub(x,z)
 m.box(0,h+.177,0,n*1.65+.66,.425,2.254,0x817d76)
 m.box(0,h+.796,0,n*1.65+.261,.926,1.928,0xb2ac9f)
 m.box(0,h+1.261,0,n*1.65+.433,.162,2.086,0xdfd9cd)
 for(let j=0;j<n;j++){
   let u=(j-(n-1)*.5)*1.65;
   m.shape('disk',u,h+1.384,0,.692,.145,.692,0xb8b1a4,0,0,0,1);
   m.shape('disk',u,h+1.456,0,.621,.039,.621,0x465457,0,0,0,1);
   for(let k=-3;k<=3;k++){
     m.box(u,h+1.478,k*.15,Math.sqrt(.391-(k*.15)**2)*2,.031,.051,0xa3b4b5,0,2);
     m.box(u,h+.804+k*.093,.974,1.317,.033,.071,0x66655f,0,2);
   }
   m.shape('post',u,h+1.497,0,.129,.057,.129,0x8b9390,0,0,0,2)
 }
}

