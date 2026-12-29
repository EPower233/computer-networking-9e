// Run without --write to check the bilingual manuscript and search index.
// One local page uses the reader's own export and section order. Do not
// regenerate from rendered MathML or the narrow version of a table.
'use strict'
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
const repo=path.resolve(__dirname,'../..')
const library=path.join(repo,'书库')
const write=process.argv.includes('--write')
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n')
async function main(){
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})
 try{
  const p=await browser.newPage()
  const errors=[],result=[],batch=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(path.join(repo,'双语书架.html')).href)
  await p.locator('.folio').waitFor({timeout:12000})
  const ids=await p.evaluate(()=>[...table.keys()])
  for(let i=0;i<ids.length;i+=8){
   const docs=await p.evaluate(async ids=>{
    const items=[]
    const decoder=document.createElement('textarea')
    function rich(value=''){
     decoder.innerHTML=value
      .replace(/<span\b[^>]*data-tex="([^"]+)"[^>]*><\/span>/g,' $1 ')
      .replace(/<\/?(?:sup|sub|em|b|strong)>/g,'').replace(/<[^>]*>/g,' ')
     return decoder.value.trim().replace(/\s+/g,' ')
    }
    for(const id of ids){
     const s=table.get(id),rows=await fetchSection(id)
     const index=rows.map(row=>[rich(row.z),rich(row.e),
      ...(row.tab?[rich(row.tab.z),rich(row.tab.e)]:[])].join('\n').trim())
     items.push({id,index,order:readingOrder(s,rows),n:s.n,
      zh:mdDocument(s,rows,'zh',true),en:mdDocument(s,rows,'en',true)})
    }
    return items
   },ids.slice(i,i+8))
   for(const {id,index,order,n,zh,en} of docs){
    assert.equal(index.length,n,id)
    assert.deepEqual(order.slice().sort((a,b)=>a-b),Array.from({length:n},(_,i)=>i),id)
    result.push([id,index])
    for(const [lang,doc] of Object.entries({zh,en})){
     const file=path.join(library,'文稿',lang,id+'.md')
     assert.deepEqual([...doc.matchAll(/<a id="b(\d+)"><\/a>/g)].map(m=>Number(m[1])),order,id)
     assert(!/file:\/\/|\/original\/|\/references\/|#source\//.test(doc),id)
     if(!fs.existsSync(file)||read(file)!==doc)batch.push([file,doc])
    }
   }
  }
  assert.deepEqual(errors,[])
  const search=path.join(library,'search','net.js')
  const data='Reader.index("net",'+JSON.stringify(result)+');'
  if(!fs.existsSync(search)||read(search)!==data)batch.push([search,data])
  console.log(ids.length*2,'documents,',result.reduce((sum,[,rows])=>sum+rows.length,0),'search entries,',batch.length,'files to update')
  if(batch.length&&!write)throw Error(batch.map(([file])=>path.relative(repo,file)).join(', '))
  for(const [file,doc] of batch)fs.writeFileSync(file,doc)
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
