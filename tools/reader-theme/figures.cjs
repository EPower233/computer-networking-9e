'use strict'
// Follow the disposition of the original PDF images through to both reading
// languages. Inspect SVG elements, not the suffix or <title> alone.
const path=require('node:path')
const fs=require('node:fs')
const assert=require('node:assert/strict')

module.exports=async function checkFigures(page,library){
 const inventory=fs.readFileSync(path.join(library,'images.js'),'utf8')
 const review=JSON.parse(inventory.slice(inventory.indexOf('['),inventory.lastIndexOf(']')+1))
 const art=path.join(library,'assets/net/drawings')
 const files=fs.readdirSync(art).filter(f=>f.endsWith('.svg'))
 const labels={}
 for(let i=0;i<files.length;i+=32){
  const input=files.slice(i,i+32).map(f=>[f,fs.readFileSync(path.join(art,f),'utf8')])
  const batch=await page.evaluate(items=>items.map(([f,xml])=>{
   const assert=ok=>{if(!ok)throw Error('Invalid drawing '+f)}
   const doc=new DOMParser().parseFromString(xml,'image/svg+xml')
   const root=doc.documentElement
   assert(root?.localName==='svg'&&!doc.querySelector('parsererror, image, foreignObject, script, [href]'))
   assert(!/data:image|(?:xlink:)?href\s*=\s*["']|@import/i.test(xml))
   assert(root.hasAttribute('viewBox')&&xml.includes('prefers-color-scheme'))
   for(const key of ['title','desc'])assert(root.querySelector(key)?.textContent.trim())
   const ids=Array.from(root.querySelectorAll('[id]'),e=>e.id)
   assert(ids.length===new Set(ids).size)
   for(const [,id]of xml.matchAll(/url\(#([^)]+)\)/g))assert(ids.includes(id))
   return [f,JSON.stringify(Array.from(doc.querySelectorAll('text'),e=>e.textContent.trim()))]
  }),input)
  Object.assign(labels,Object.fromEntries(batch))
 }
 const report=await page.evaluate(async({review,labels})=>{
  const assert=(ok,key)=>{if(!ok)throw Error('Check image review at '+key)}
  const keep=new Set(),used=new Set(),covered=new Set()
  const source=html=>{
   const t=document.createElement('template')
   t.innerHTML=html
   const images=t.content.querySelectorAll('img')
   if(images.length!==1||!images[0].alt.trim())return ''
   return images[0].getAttribute('src')
  }
  const index=new Map()
  for(const [original,kind,,id,i,,,reason,locations] of review){
   const key=id+'/'+i
   const row=(await fetchSection(id))[i]
   assert(row?.k===({tex:'math',html:'table',svg:'figure',keep:'figure'})[kind],key)
   if(kind==='keep'){
    assert(reason?.trim(),original)
    keep.add('书库/assets/'+original)
   }
   if(kind==='svg'||kind==='keep'){
    for(const [sid,n]of locations)index.set(sid+'/'+n,[kind,'书库/assets/'+original])
   }
  }
  let drawings=0,switchable=0
  const raster=new Set()
  for(const id of table.keys()){
   const rows=await fetchSection(id)
   for(const [i,row]of rows.entries()){
    const key=id+'/'+i
    if(row.k!=='figure'){
     assert(!/<img\b/i.test((row.e||'')+(row.z||'')),key)
     continue
    }
    const [kind,original]=index.get(key)||[]
    assert(kind,key)
    const z=source(row.z||row.e),e=source(row.e)
    if(kind==='keep'){
     assert(e===original&&z===e&&keep.has(e),key)
     raster.add(e)
    }else{
     const files=[z,e].map(u=>{
      assert(u?.startsWith('书库/assets/net/drawings/'),key)
      const f=u.split('/').at(-1)
      assert(Object.hasOwn(labels,f),f)
      used.add(f)
      return f
     })
     const same=labels[files[0]]===labels[files[1]]
     assert(same===Boolean(row.sharedDrawing),key)
     if(!same)switchable++
     drawings++
    }
    covered.add(key)
   }
  }
  for(const key of index.keys())assert(covered.has(key),key)
  return {drawings,switchable,svg:used.size,raster:raster.size}
 },{review,labels})
 assert.equal(report.svg,files.length)
 assert.equal(report.drawings,review.filter(r=>r[1]==='svg').length)
 assert.equal(report.raster,review.filter(r=>r[1]==='keep').length)
 console.log('Figure review',report)
}
