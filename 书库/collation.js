'use strict'
const el=id=>document.getElementById(id),S=window.SHELF,R=window.RECORDS,info=Object.fromEntries(S.routes.map(r=>[r.id,r]))
const escapeText=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const number=n=>n.toLocaleString('en-US'),jump='双语书架.html#'
const settingsName='epower:cs-library:1'+(location.protocol==='file:'?'':':'+new URL('.',location.href).pathname)
const dark=matchMedia('(prefers-color-scheme:dark)')
function applyPaper(){
 let t
 try{t=JSON.parse(localStorage.getItem(settingsName)||'{}')?.tone}catch{}
 const tone=['day','cream','dark'].includes(t)?t:(dark.matches?'dark':'day')
 document.documentElement.dataset.tone=tone
 document.documentElement.classList.toggle('dark',tone==='dark')
}
applyPaper()
window.addEventListener('storage',e=>{if(e.key===settingsName||e.key===null)applyPaper()})
window.addEventListener('pageshow',applyPaper)
dark.addEventListener?.('change',applyPaper)
const normalize=s=>String(s).normalize('NFKC').toLowerCase().trim()
const modeNames={
 notes:['原书校注','底本疑误、图表与正文不一致的地方，以及有依据的重绘和排版说明。'],
 compare:['版本参校','记录《计算机网络》新旧两版的内容差异。扫描页码指中文第 8 版。'],
 missing:['待核空缺','《计算机网络》英文第 9 版中仍标为 […] 的位置。可按 PDF 页码查找，点“阅读正文”可定位到对应段落。'],
 fixed:['有据校补','同册图文与第 8 版中文译本的核对记录。表内已经核实的原空单元格也列在这里。'],
 kept:['保留原文','以下段落保留英文。纯公式、原图、程序和书目等共用内容不另列。'],
 catalog:['版本对应','按主题找到中文扫描页，非逐页对应。版本差异可能涉及题号、数值或章节顺序。']
}
const gapTypes={inline:'行内留白',start:'行首留白',end:'行末截断',display:'独立公式',table:'表格空位','clipped-end':'行尾裁切','clipped-row':'原行裁切'}
const groups=Object.fromEntries(Object.keys(modeNames).map(k=>[k,[]]))
function add(key,sid,i,p,body='',extra={}){
 const s=info[sid]
 const item={sid,i,p,body,s,...extra}
 item.text=normalize([s.g,s.t,s.e,s.eg,body,p,extra.ref,extra.tag,extra.witness,extra.id].filter(Boolean).join(' '))
 groups[key].push(item)
}
for(const [sid,i,p,message] of S.annotations)add('notes',sid,i,p,message)
for(const [sid,i,p,ref,message] of R.variants)add('compare',sid,i,p,message,{ref})
for(const [sid,i,p] of R.kept)add('kept',sid,i,p,'',{tag:`段落 ${i+1}`})
for(const s of S.routes)if(s.ref)add('catalog',s.id,null,s.p,s.e,{ref:s.ref[0],tag:s.ref.slice(1).filter(Boolean).join(' · ')})
for(const [id,[sid,i]] of Object.entries(R.locations)){
 const reg=S.regions[id],p=parseInt(id),v=S.gaps[id]
 add(v?'fixed':'missing',sid,i,p,v?.[1]||'',{id,witness:v?.[0],tag:`${gapTypes[reg[3]]||'留白'} · ${id}`})
}
for(const bucket of [groups.fixed,groups.missing])bucket.sort((a,b)=>a.p-b.p||S.regions[a.id][1]-S.regions[b.id][1]||S.regions[a.id][0]-S.regions[b.id][0])
const total=os=>Object.values(os||{}).reduce((sum,it)=>sum+(it.pages||it.n),0)
el('numbers').textContent=`${number(S.routes.length)} 节阅读内容 · ${number(total(S.docs))} 页英文底本`+(total(S.versions)?` · ${number(total(S.versions))} 页中文参校`:'')
const index=Object.keys(window.BOOK_GUIDE||{})
const figures=index.filter(k=>k.startsWith('fig-')).length,tables=index.filter(k=>k.startsWith('tab-')).length
el('facts').textContent=`阅读版含 ${number(R.tables)} 张原生表格，两种语言各有 ${number(S.routes.length)} 份 Markdown 文稿。`+
 (figures&&tables?`图表速查可定位 ${number(figures)} 幅编号插图和 ${number(tables)} 张编号表格。`:'')
let state='notes',pg=0,pool=[],size=18
function row({s,sid,i,p,body,ref,tag,id,witness}){
 const extra=id?'/'+id:'',to=jump+'read/'+sid+(i==null?'':'/'+i+extra)
 const link=(url,txt)=>`<a href="${escapeText(url)}" target="_blank" rel="noopener">${escapeText(txt)} ↗</a>`
 return `<article class="review"><div class="side"><b>英文第 9 版 · ${p}</b>${escapeText(tag||s.g)}</div>
 <div><h3><a href="${to}" target="_blank" rel="noopener">${escapeText(s.t)}</a></h3>
 ${body?`<p>${escapeText(body)}</p>`:''}
 <div class="actions">${link(to,'阅读正文')}<span class="meta-ref">英文第 9 版第 ${p} 页</span>
 ${ref?`<span class="meta-ref">中文第 8 版第 ${ref} 页</span>`:''}
 ${witness?`<span class="meta-ref">校补依据 · ${/^第\s*8\s*版中文/.test(body)?'中文第 8 版':'英文第 9 版'}第 ${witness} 页</span>`:''}</div></div></article>`
}
function show(scroll=false){
 const pages=Math.max(1,Math.ceil(pool.length/size))
 pg=Math.max(0,Math.min(pg,pages-1))
 const first=pg*size
 el('summary').textContent=pool.length?`共 ${number(pool.length)} 条，当前显示 ${first+1}–${Math.min(first+size,pool.length)}`:'没有匹配记录。请更换关键词或重置筛选。'
 el('results').innerHTML=pool.slice(first,first+size).map(row).join('')
 el('prev').disabled=!pg;el('next').disabled=pg>=pages-1
 el('where').textContent=`第 ${pg+1} / ${pages} 页`
 if(scroll){el('results').focus({preventScroll:true});el('landing').scrollIntoView({block:'start'})}
}
function remember(){
 const params=new URLSearchParams()
 if(el('q').value)params.set('q',el('q').value)
 if(pg)params.set('page',pg+1)
 const target='#'+state+(params.toString()?'?'+params:'')
 if(location.hash!==target)try{history.replaceState(null,'',target)}catch{}
}
function narrow(page=0){
 const query=normalize(el('q').value)
 const id=query.match(/^(\d+)\s*[-–—]\s*(\d+)$/)
 const pageNo=query.match(/^(?:第\s*)?(\d+)\s*[页頁]?$/)
 const terms=query.split(/\s+/)
 pool=groups[state].filter(r=>{
  if(id&&['fixed','missing'].includes(state))return r.id===id[1]+'-'+id[2]
  if(pageNo)return [r.p,r.ref,r.witness].includes(+pageNo[1])
  return terms.every(q=>r.text.includes(q))
 })
 pg=page;show()
}
function route(){
 const [hash,search]=location.hash.slice(1).split('?')
 const visibleModes=Object.entries(modeNames).filter(([k])=>groups[k].length)
 const validKeys=new Set(visibleModes.map(([k])=>k))
 state=validKeys.has(hash)?hash:visibleModes[0][0]
 const params=new URLSearchParams(search)
 el('tabs').innerHTML=visibleModes.map(([k,[name]])=>`<a href="#${k}" ${state===k?'class="selected" aria-current="page"':''}>${name}<small>${number(groups[k].length)}</small></a>`).join('')
 el('notice').textContent=modeNames[state][1]
 el('q').value=params.get('q')||''
 narrow(Math.max(0,(parseInt(params.get('page'),10)||1)-1))
}
el('q').oninput=()=>{narrow();remember()}
el('prev').onclick=()=>{pg--;show(true);remember()}
el('next').onclick=()=>{pg++;show(true);remember()}
el('clear').onclick=()=>{el('q').value='';narrow();remember();el('q').focus()}
window.addEventListener('hashchange',route)
route()
el('fallback').hidden=true
el('landing').hidden=false
