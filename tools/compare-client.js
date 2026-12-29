(function(){
'use strict'
const {choices,store}=/*DATA*/{}
const $=name=>document.getElementById(name),el=(tag,cls)=>{let n=document.createElement(tag);if(cls)n.className=cls;return n}
const presets=[['春花与初雪',0,13],['晴昼与星夜',1,8],['盛夏与金秋',1,2],['晴天与阵雨',1,11],['早晨与晚霞',5,6],['下课时分',14,15]]
let site=0,l=0,r=13,pos=58,drag=null,playing=false,phase=0,first=0,job,txn=0
const frame=$('frame'),left=$('lhs'),right=$('rhs')
const str=n=>String(n).padStart(2,'0')
const groups=[['四季 · 同一时刻',0,4],['夏日 · 晨昏',4,9],['夏日 · 天气',9,13],['雪天与下课时分',13,16]]
for(let id of ['l','r']){
 const pick=$(id)
 for(const [label,a,b] of groups){
    const g=el('optgroup');g.label=label;pick.appendChild(g)
    for(let i=a;i<b;i++)g.appendChild(new Option(choices[i].label,i))
 }
 pick.onchange=()=>{
   const i=Number(pick.value)
   if(id==='l'){if(i===r)r=l;l=i}
   else{if(i===l)l=r;r=i}
   show()
 }
}
for(let [i,v] of store.entries()){
 const b=el('button'),p=el('img'),t=el('span'),num=el('small')
 p.src=v.mini;p.alt=''
 num.textContent=str(i+1)
 t.append(num,v.name);b.append(p,t)
 b.onclick=()=>{site=i;show()}
 $('scenes').appendChild(b)
}
presets.forEach(([name,a,b])=>{
 const btn=el('button');btn.textContent=name;btn.onclick=()=>{l=a;r=b;show()}
 $('pairs').appendChild(btn)
})
function mark(x){
 pos=Math.max(0,Math.min(100,x))
 frame.style.setProperty('--amt',pos.toFixed(3)+'%')
 frame.setAttribute('aria-valuenow',Math.round(pos))
 frame.setAttribute('aria-valuetext','左图占 '+Math.round(pos)+'%')
 $('leftLabel').style.opacity=Math.max(0,Math.min(1,(pos*frame.clientWidth/100-$('leftLabel').offsetWidth-8)/26))
 $('rightLabel').style.opacity=Math.max(0,Math.min(1,((100-pos)*frame.clientWidth/100-$('rightLabel').offsetWidth-8)/26))
}
function play(on){
 if(playing===on)return
 playing=on;cancelAnimationFrame(job)
 $('play').setAttribute('aria-pressed',String(on))
 $('play').querySelector('span').textContent=on?'停止对照':'自动对照'
 $('play').querySelector('path').setAttribute('d',on?'M7 4v16M17 4v16':'M6 4v16l14-8z')
 if(!on)return
 phase=Math.asin((pos-50)/50);first=performance.now()
 const frameStep=now=>{if(!playing)return
   mark(50+50*Math.sin(phase+(now-first)*Math.PI/4100));job=requestAnimationFrame(frameStep)
 }
 job=requestAnimationFrame(frameStep)
}
function show(){
 const loc=store[site],a=choices[l],b=choices[r],step=++txn
 play(false)
 $('l').value=l;$('r').value=r
 $('idx').textContent=str(site+1)+' / '+str(store.length)
 $('stationCode').textContent=loc.id?'选景 '+str(loc.id):'起点 · R'
 $('point').textContent=loc.name;$('note').textContent=loc.note
 $('leftLabel').textContent=a.label;$('rightLabel').textContent=b.label
 document.querySelectorAll('#pairs button').forEach((v,i)=>v.setAttribute('aria-pressed',String(presets[i][1]===l&&presets[i][2]===r)))
 document.querySelectorAll('#scenes button').forEach((v,i)=>v.setAttribute('aria-pressed',String(i===site)))
 left.src=loc.images[l];right.src=loc.images[r]
 left.alt=loc.name+'，'+a.label;right.alt=loc.name+'，'+b.label
 frame.setAttribute('aria-label',loc.name+'，左侧'+a.label+'，右侧'+b.label+'。按左右方向键调整分界线。')
 $('save').disabled=true
 Promise.all([left.decode(),right.decode()]).then(()=>{if(txn===step)$('save').disabled=false}).catch(()=>{})
 mark(pos<12||pos>88?50:pos)
}
$('swap').onclick=()=>{[l,r]=[r,l];show()}
$('reset').onclick=()=>{play(false);mark(50)}
$('play').onclick=()=>play(!playing)
function point(e){
 let rect=frame.getBoundingClientRect()
 mark((e.clientX-rect.x)*100/rect.width)
}
frame.onpointerdown=e=>{
 if(e.button!==0||drag!==null)return
 play(false);drag=e.pointerId
 frame.setPointerCapture(drag);point(e)
}
frame.onpointermove=e=>{if(drag===e.pointerId)point(e)}
frame.onpointerup=frame.onlostpointercapture=frame.onpointercancel=e=>{if(e.pointerId===drag)drag=null}
frame.onkeydown=e=>{
 const dest={ArrowLeft:pos-2,ArrowRight:pos+2,ArrowUp:pos+2,ArrowDown:pos-2,Home:0,End:100,PageDown:pos-15,PageUp:pos+15}
 if(e.key in dest){e.preventDefault();play(false);mark(dest[e.key])}
 if(e.key===' '){e.preventDefault();play(!playing)}
}
addEventListener('resize',()=>mark(pos))
document.addEventListener('visibilitychange',()=>{if(document.hidden)play(false)})
if(document.fullscreenEnabled){
 $('expand').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
    }catch{$('expand').style.display='none'}
 }
 document.addEventListener('fullscreenchange',()=>{ $('expand').querySelector('span').textContent=document.fullscreenElement?'退出':'全屏' })
}else $('expand').style.display='none'
$('save').onclick=()=>{
 play(false)
 const d=el('canvas'),w=d.width=left.naturalWidth,h=left.naturalHeight
 d.height=h+94
 const c=d.getContext('2d',{alpha:false}),cut=Math.round(pos*w/100)
 c.drawImage(right,0,0);c.save();c.beginPath();c.rect(0,0,cut,h);c.clip();c.drawImage(left,0,0);c.restore()
 if(cut>1&&cut<w-1){c.fillStyle='#fffef7';c.fillRect(cut-1,0,3,h)}
 c.fillStyle='#f8f6ed';c.fillRect(0,h,w,94)
 c.font='bold 29px "Microsoft YaHei",sans-serif';c.textBaseline='middle';c.fillStyle='#164c42'
 c.fillText('温泉校区   /   '+store[site].name,36,h+46)
 c.textAlign='right';c.font='600 24px "Microsoft YaHei",sans-serif'
 c.fillText('左  '+choices[l].label+'　 ·　 右  '+choices[r].label+'     |     奶蛙游新师',w-36,h+48)
 const filename='温泉校区_'+store[site].name+'_'+l+'-'+r+'.png'
 d.toBlob(file=>{
   const url=URL.createObjectURL(file),a=el('a')
   a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),25000)
 },'image/png')
}
show()
})()
