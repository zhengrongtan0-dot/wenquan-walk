// Printable vector comparison in the campus frame. See regular-sites.mjs.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {start} from './browser.mjs'

const {record} = JSON.parse(fs.readFileSync('.work/orthogonal.json', 'utf8'))
assert.equal(new Set(record.map(q => q.code)).size, 75)
assert.equal(record.length, 75)
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const color = q => !q.changed ? '#536e8a' : q.edges === 1 ? '#a55914' : '#156854'
const point = n => Number(n.toFixed(2))

function outline(q) {
  const vertices = [...q.old, ...q.v, q.door]
  const span = i => {
    const a = vertices.map(v => v[i])
    return [Math.min(...a), Math.max(...a)]
  }
  const [l,r] = span(0), [t,b] = span(1)
  const s = Math.min(205/(r-l), 76/(b-t))
  const xy = ([x,z]) => [point(137+(x-(l+r)/2)*s),point(44+(z-(t+b)/2)*s)]
  const ring = pts => pts.map(p => xy(p).join(',')).join(' ')
  const [x,y] = xy(q.door)
  const scale = [100,50,25,20,10,5,2,1].find(a => a*s < 56)
  assert(scale && s>0)
  assert(vertices.every(p=>{const [x,y]=xy(p);return x>=5 && x<=267 && y>=5 && y<=82}))
  const fill = !q.changed ? '#d7e4ee' : q.edges === 1 ? '#f5dcb8' : '#b4ded2'
  const before = q.changed ? '<polygon points="'+ring(q.old)+'" fill="none" stroke="#c45b45" stroke-width="1.45" stroke-dasharray="4 3"/>' : ''
  const line = point(scale*s)
  const u = 264-line
  return `<svg viewBox="0 0 272 108" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(q.name)}轮廓">
  <polygon points="${ring(q.v)}" fill="${fill}" stroke="${color(q)}" stroke-width="1.85" stroke-linejoin="round"/>
  ${before}<circle cx="${x}" cy="${y}" r="4" fill="#e97919" stroke="white" stroke-width="1.55"/>
  <path d="M${u} 99v4h${line}v-4" stroke="#55716b" stroke-width="1" fill="none"/>
  <text x="${point((264+u)/2)}" y="97" font-family="Arial" fill="#405952" font-size="10.5" text-anchor="middle">${scale} m</text>
  </svg>`
}

function panel(q) {
  const lengths=q.v.map(([x,z],i)=>Math.hypot(x-q.v[(i+1)%q.v.length][0],z-q.v[(i+1)%q.v.length][1]))
  const stat=q.shape==='矩形' ? Math.max(...lengths).toFixed(1)+' × '+Math.min(...lengths).toFixed(1)+' m' : Math.round(q.area).toLocaleString('en-US')+' m²'
  const note=q.mode==='strip' ? (q.edges===1?'优先核查 · 1/4':'识别 '+q.edges+'/4 边') : q.method
  return `<article class="${q.changed?'':'kept'} ${q.edges===1?'weak':''}">
   <div class="name"><b>${q.code}</b><strong>${esc(q.name)}</strong><em>朝${q.face}</em></div>
   ${outline(q)}
   <div class="meta"><span>${q.shape}</span><span>${stat}</span><b>${esc(note)}</b></div>
   </article>`
}

function sheet(rows, index) {
  const changed=rows.filter(q=>q.changed).length
  return `<section>
   <header><div><p>新疆师范大学 　/ 　温泉校区　 ·　 模型平面核对</p><h1>楼宇轮廓与主门</h1></div>
   <div class="key"><span><i></i>本轮重画</span><span><i class="old"></i>调整前</span><span><i class="same"></i>沿用</span><span><i class="entry"></i>主门</span><span><i class="check"></i>优先核查</span></div>
   <div class="range"><b>${rows[0].code} — ${rows.at(-1).code}</b><p>重画 ${changed} 栋　·　沿用 ${rows.length-changed} 栋</p></div>
   <div class="num">0${index+1}<small> / 03</small></div></header>
   <main>${rows.map(panel).join('')}</main>
   <footer><p><b>读图</b>按校园轴线，上北下南，左西右东。每幅图单独缩放。矩形标长宽，其余标模型占地面积。虚线为上一版模型，重合时可能盖住实线。</p>
   <p><b>依据</b>条形楼的识别边数指四条边中获得底图支持的数量。几何与尺寸均为建模估计。<strong>总计 75 栋　·　重画 64 栋　·　沿用 11 栋</strong></p></footer>
   </section>`
}

const css=`
@page{size:A3 landscape;margin:0}
*{box-sizing:border-box}html,body,h1,p{margin:0}body{font-family:"Microsoft YaHei","Noto Sans CJK SC",sans-serif;color:#173f38;font-variant-numeric:tabular-nums;print-color-adjust:exact;-webkit-print-color-adjust:exact}
section{width:419.6mm;height:296.6mm;break-after:page;background:#f8f8f1;padding:8mm 10mm 7mm;display:grid;grid-template-rows:21mm 1fr 12.6mm;gap:3mm}section:last-child{break-after:auto}
header,.name,.key,.key span,.meta{display:flex;align-items:center}header{border-bottom:.48mm solid #1d604f;gap:9mm;padding-bottom:3mm}
h1{font-size:23pt;letter-spacing:.05em;line-height:1.4}header p{color:#537268;font-size:9pt;letter-spacing:.07em}
.key{margin-left:auto;gap:5mm;font-size:10pt}.key span{gap:1.5mm}.key i{border:1.5px solid #156854;background:#b4ded2;width:6mm;height:3.8mm}
.key .entry{border-radius:50%;background:#e97919;border-color:#fff;width:3.2mm;height:3.2mm}.key .same{background:#d7e4ee;border-color:#536e8a}.key .old{border:1.5px dashed #c45b45;background:none}.key .check{background:#f5dcb8;border-color:#a55914}
.range{border-left:1px solid #b5cbc1;padding-left:8mm;line-height:1.75}.range b{font-size:13pt}.num{font:bold 26pt Arial}.num small{font-size:11pt;color:#64786e}
main{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-template-rows:repeat(5,minmax(0,1fr));gap:2.3mm}
article{background:#fff;border:.25mm solid #d8e0d8;border-radius:2mm;padding:2mm 2.8mm;display:grid;grid-template-rows:6mm 1fr 5mm;position:relative}
.name{gap:2.7mm;white-space:nowrap}.name b{letter-spacing:.03em;font:bold 10pt Arial;color:#267262}.name strong{font-size:11.5pt}.name em{margin-left:auto;font:normal 9pt "Microsoft YaHei",sans-serif;color:#894415}
svg{width:100%;height:100%;min-height:0;display:block}.meta{justify-content:space-between;color:#49665f;font-size:9pt;border-top:.19mm solid #e6ede6;padding-top:1.2mm;white-space:nowrap}.meta b{font-weight:500;color:#196454}
.kept .meta b,.kept .name b{color:#536e8a}.weak{border-color:#c27123;background:#fff9ed}.weak .meta b,.weak .name b{font-weight:bold;color:#944909}
footer{font-size:9.25pt;line-height:1.8;color:#436459;padding-top:.45mm}footer b{color:#1c5749;margin-right:3mm}footer strong{float:right;color:#22483d}
`
const html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>温泉校区 · 75 栋楼宇轮廓与主门</title><style>'+css+
  '</style></head><body>'+[0,1,2].map(i=>sheet(record.slice(i*25,i*25+25),i)).join('')+'</body></html>'
const {browser,page,issues}=await start(1620,1140)
try {
  await page.context().setOffline(true)
  await page.emulateMedia({media:'print'})
  await page.setContent(html)
  await page.evaluate(()=>document.fonts.ready)
  const overflow=await page.evaluate(()=>Array.from(document.querySelectorAll('section,main,article,.meta,.name,header,footer')).filter(n=>n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+2).map(n=>n.innerText.slice(0,16)))
  assert.deepEqual(overflow,[])
  assert.equal(await page.locator('article').count(),75)
  assert.equal(await page.locator('.weak').count(),1)
  const pdf=await page.pdf({printBackground:true,preferCSSPageSize:true,tagged:true,outline:true})
  assert.deepEqual(issues,[])
  assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,3)
  fs.writeFileSync('地图资料/楼宇轮廓核对.pdf',pdf)
  console.log('75 model outlines, 3 sheets, bytes', pdf.length)
}finally{await browser.close()}
