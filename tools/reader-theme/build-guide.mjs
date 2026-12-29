// Build the small numeric index directly from the same anchors as the reader.
// Never infer a figure from its file type. A diagram can be a table or a list.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const lib = new URL('../../书库/',import.meta.url)
const read = name => readFileSync(new URL(name,lib),'utf8')
const raw = read('shelf.js')
const {routes} = JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1))
const records = Object.create(null)
const put=(key,sid,i,cap)=>{
  assert(!records[key], 'Repeated anchor ' + key)
  const title = s => (s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim().slice(0,120)
  records[key] = [sid,i,title(cap.z),title(cap.e)]
}
for(const s of routes){
  const raw=read('sections/'+s.id+'.js')
  const rows=JSON.parse(raw.slice(raw.indexOf('['),raw.lastIndexOf(']')+1))
  assert(rows.length===s.n,s.id)
  const section=s.id.match(/^net-(\d+)(?:-(\d+))?$/)
  if(section)put('s-'+s.id.slice(4),s.id,null,{z:s.t,e:s.e})
  for(const [i,b] of rows.entries()){
    if(!/^(?:fig|s|tab)-\d+(?:-\d+)+$/.test(b.a||''))continue
    const fig=b.a.startsWith('fig-'),tbl=b.a.startsWith('tab-')
    const cap=fig?rows[i-1]:b
    if(fig||tbl){
      const n=b.a.slice(4).replaceAll('-','.')
      assert(cap?.k==='caption' && cap.e.replace(/<[^>]+>/g,'').startsWith((fig?'Figure ':'Table ')+n),s.id+' '+b.a)
      if(tbl)assert(rows[i+1]?.k==='table', b.a+' has no table')
    }
    put(b.a,s.id,i,cap)
  }
  for(const [i,b] of rows.entries()){
    if(b.k!=='caption')continue
    const found=b.e.replace(/<[^>]+>/g,'').match(/^(Table|Figure)\s*(\d+\.\d+)/)
    if(found){
      const key=(found[1]==='Table'?'tab-':'fig-')+found[2].replaceAll('.','-')
      assert(records[key]?.[0]===s.id, 'Unindexed caption '+s.id+' '+i)
    }
  }
}
const body=Object.entries(records).map(([key,v])=>'  '+JSON.stringify(key)+':'+JSON.stringify(v)).join(',\n')
writeFileSync(new URL('guide-data.js',lib),'// Derived by tools/reader-theme/build-guide.mjs\nwindow.BOOK_GUIDE={\n'+body+'\n}\n')
for(const k of ['s','fig','tab'])console.log(k, Object.keys(records).filter(id=>id.startsWith(k+'-')).length)
