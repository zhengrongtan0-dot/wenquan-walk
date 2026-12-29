// Use the game cameras and their original numbers for the three ground views.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {start} from './browser.mjs'
import views from '../src/vistas.json' with {type:'json'}
const photo=path=>'data:image/jpeg;base64,'+readFileSync(path+'.jpg').toString('base64')
const frames=[[31,49,'13 号楼门厅'],[49,22,'公寓灯廊 · 雪夜'],[63,48,'12 号楼门厅']]
const base=photo('.work/refine/lamps/lampCourt')
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<style>
*{box-sizing:border-box;margin:0}
body{font-family:"Microsoft YaHei",sans-serif;background:#f8f6ef;color:#103d34;width:1664px}
main{padding:52px 61px 42px}
header,footer{display:flex;align-items:flex-end;justify-content:space-between}
header{padding-bottom:26px;border-bottom:4px solid}
small{font-size:22px;color:#41675e;letter-spacing:2px;font-weight:600}
h1{font-size:53px;line-height:1.33;margin-top:9px;letter-spacing:1px}
p{font-size:25px;color:#345e52;text-align:right;line-height:1.6}
.hero{height:738px;position:relative;overflow:hidden;margin:25px 0}
img{display:block;width:100%}
.hero img{position:absolute;top:50%;transform:translateY(-50%)}
mark{position:absolute;top:20%;background:#103d34;color:white;padding:10px 23px 13px;transform:translateX(-50%);font-weight:bold;font-size:32px;box-shadow:0 2px 9px #182a2233}
mark:before,mark:after{content:"";position:absolute;top:100%;left:50%;background:#fff;transform:translateX(-50%);box-shadow:0 1px 4px #102e2899}
mark:before{width:3px;height:126px}
mark:after{width:13px;height:13px;top:calc(100% + 117px);border-radius:50%;border:4px solid #fff;background:#db571c}
section{display:grid;grid-template-columns:repeat(3,1fr);gap:21px}
figcaption{display:flex;align-items:center;gap:17px;font-size:29px;font-weight:600;margin-top:15px}
b{font-size:22px;background:#1b6657;color:#fff;padding:6px 13px;letter-spacing:1px}
footer{margin-top:30px;padding-top:19px;border-top:2px solid #bccec4;color:#395e56;font-size:21px}
</style>
<main><header><div><small>新疆师范大学　温泉校区　/　西区</small><h1>12 号楼与 13 号楼之间的公寓灯廊</h1></div>
<p>从侧路看向广场<br>两栋宿舍楼的门厅隔着广场相望</p></header>
<div class="hero"><img src="${base}" alt="两排灯之间留出通往两侧宿舍楼的步行通道">
<mark style="left:17%">13 号楼</mark><mark style="left:83%">12 号楼</mark></div>
<section>${frames.map(([id,stop,name])=>{
  assert.equal(views[id-1].stop,stop)
  return '<figure><img alt="'+name+'" src="'+photo('.work/vr'+(id-1))+'"><figcaption><b>Z　'+id+'</b>'+name+'</figcaption></figure>'
}).join('')}</section>
<footer><span>按 Z 输入 49，回车后点“到这里”，沿两排灯走向 12 号楼。</span><span>三维场景示意　·　灯数、间距和铺地范围为估计</span></footer></main></html>`
const {page,browser,issues}=await start(1664,1380)
try {
  await page.context().setOffline(true)
  await page.setContent(html)
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
  assert.equal(await page.locator('h1').evaluate(o=>o.clientHeight<80),true)
  await page.locator('main').screenshot({path:'预览/西区公寓灯廊.jpg',type:'jpeg',quality:96})
  assert.deepEqual(issues,[])
}finally{await browser.close()}
