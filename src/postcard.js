import {clockText,seasons} from './climate.js'
// A single release of the shutter renders the current camera and pose four times.
// Temporary lighting never advances the game clock, moves the cast or writes user preferences.
const scenes=[
    {season:0,minutes:11*60+28,condition:0,label:'春日晴光',tint:'#fba7a1'},
    {season:1,minutes:16*60+15,condition:3,label:'夏日阵雨',tint:'#8ad7c2'},
    {season:2,minutes:19*60+11,condition:0,label:'金秋晚照',tint:'#ffc567'},
    {season:3,minutes:17*60+12,condition:5,label:'冬日初雪',tint:'#b6d7fe'}
]
const dark='#164b45',paper='#fbf8eb'
function text(c,s,x,y,n,color=dark,align='left',weight=700,max=1e6) {
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
  c.font=weight+' '+n+'px "Microsoft YaHei","PingFang SC",sans-serif'
  c.fillText(s,x,y,max)
}
export function fourSeasons({camera,stamp,renderer,weather,renderSeason,resetScene}){
  const scale=camera.aspect,portrait=scale<1
  const edge=Math.round(Math.min(1750,1420*Math.sqrt(Math.max(scale,1/scale))))
  const w=portrait?Math.max(274,Math.round(edge*scale)):edge,h=portrait?edge:Math.max(326,Math.round(edge/scale))
  const out=document.createElement('canvas'),c=out.getContext('2d',{alpha:false})
  const pad=Math.round(Math.min(w,h)*.031),gap=Math.round(pad*.626)
  const W=out.width=w*2+2*pad+gap,T=Math.round(W*.061),B=Math.round(W*.025)
  const H=out.height=T+2*h+gap+pad+B
  const k=W/2560
  c.fillStyle=paper;c.fillRect(0,0,W,H);
  const titleY=T*.51;
  // The four disks use the same palette as the quadrant legends.
  scenes.forEach(({tint},i)=>{
     c.beginPath();c.fillStyle=tint;c.arc(pad+(18+i%2*34)*k,titleY+(-17+(i>>1)*34)*k,15*k,0,Math.PI*2);c.fill()
  })
  text(c,'温泉校区的四季',pad+95*k,titleY,63*k,dark,'left',800)
  text(c,stamp.replace(' · 模型全景',''),W-pad,titleY,51*k,dark,'right',700,W*.51)
  const drawing=renderer.domElement,old=renderer.getSize({set(x,y){return [x,y]}}),pixelRatio=renderer.getPixelRatio();
  const snapshot=weather.snapshot();
  try {
    renderer.setDrawingBufferSize(w,h,1)
    for(let i=0;i<4;i++){
      const {season,minutes,condition,label,tint}=scenes[i];
      const x=pad+(i%2)*(w+gap),y=T+(i>>1)*(h+gap);
      weather.setOptions({season,minutes,condition,strength:.88,rate:0,cover:false,rotate:0})
      renderSeason()
      c.drawImage(drawing,x,y,w,h)
      const band=c.createLinearGradient(0,y+h,0,y+h-173*k)
      band.addColorStop(0,'rgba(12,33,38,.73)');band.addColorStop(1,'rgba(12,31,26,0)')
      c.fillStyle=band;c.fillRect(x,y+h-173*k,w,173*k);
      c.fillStyle=tint;c.beginPath();c.arc(x+58*k,y+h-55*k,32*k,0,Math.PI*2);c.fill()
      text(c,seasons[i],x+58*k,y+h-53*k,36*k,'#133b36','center',800)
      text(c,label,x+111*k,y+h-53*k,38*k,paper)
      text(c,clockText(minutes),x+w-38*k,y+h-53*k,35*k,paper,'right',550)
    }
  } finally {
    renderer.setDrawingBufferSize(...old,pixelRatio)
    weather.set(snapshot)
    resetScene()
  }
  text(c,'新疆师范大学   /   奶蛙游新师',pad,H-(B+pad)*.5,33*k,'#486c60')
  text(c,'同一机位 · 三维漫游纪念照',W-pad,H-(B+pad)*.5,31*k,'#486c60','right',500)
  return out
}

