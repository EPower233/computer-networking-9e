'use strict'
// The same serializer is used for the copy buttons, per-section downloads and portable manuscript.
const mdDOM=document.implementation.createHTMLDocument('')
function mdPath(path,local=false){
 const hit=path.match(/^#read\/([^/]+)(?:\/(\d+))?$/)
 if(hit&&local)return hit[1]+'.md'+(hit[2]===undefined?'':'#b'+hit[2])
 if(local&&path.startsWith('书库/'))return '../../'+path.slice(3)
 // A downloaded file is portable beside the offline reader. Never embed the
 // machine's absolute path. The prebuilt manuscript has its own paths above.
 const href=new URL(path,document.baseURI).href
 if(!local&&href.startsWith('file:')){
  const base=new URL('.',document.baseURI).href
  if(!href.startsWith(base))return null
  return './'+href.slice(base.length).replaceAll('(','%28').replaceAll(')','%29')
 }
 return href.replaceAll('(','%28').replaceAll(')','%29')
}
function mdEscape(s,cell=false){
 let v=s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 v=v.replace(/([\\*`_\[\]~])/g,'\\$1')
 if(cell)v=v.replaceAll('|','\\|').replaceAll('\n','<br>')
 return v
}
function pagePath(el,local){
 // Source scans are absent in the portable edition. Preserve the printed reference.
 if(el.hasAttribute('data-page') || el.getAttribute('href')?.startsWith('#source/'))return null
 return mdPath(el.getAttribute('href'),local)
}
function fixMarkdownCopy(el,local){
 const copy=el.cloneNode(true)
 for(const tag of [copy,...copy.querySelectorAll('*')]){
  const t=tag.tagName
  if(t==='IMG'){
   tag.setAttribute('src',mdPath(tag.getAttribute('src'),local))
   let w=parseFloat(tag.style.width)
   if(w&&tag.style.width.endsWith('em'))tag.setAttribute('width',String(Math.max(1,Math.round(w*17))))
   tag.removeAttribute('height');tag.removeAttribute('decoding')
   tag.style.removeProperty('aspect-ratio');tag.style.maxWidth='100%'
  }
  if(t==='A'){
   const dest=pagePath(tag,local)
   if(dest)tag.setAttribute('href',dest)
   else tag.removeAttribute('href')
  }
  if(t==='SPAN'&&tag.dataset.tex){
  if(tag.dataset.tex==='E_B'&&tag.closest('table')){
   // A merged HTML cell is outside Markdown math parsing.
   const variable=mdDOM.createElement('i'),index=mdDOM.createElement('sub')
   variable.textContent='E';index.textContent='B'
   tag.replaceWith(variable,index)
   continue
  }
  tag.textContent='$'+tag.dataset.tex+'$'
  tag.removeAttribute('data-tex');tag.removeAttribute('data-display');tag.removeAttribute('data-narrow')
 }
 if(tag.classList.contains('overline'))tag.style.textDecoration='overline'
  if(tag.classList.contains('blue')){tag.style.backgroundColor='#d7edfb';tag.style.color='#142f44'}
  if(tag.classList.contains('yellow')){tag.style.backgroundColor='#fff3c7';tag.style.color='#46391e'}
  if(tag.classList.contains('flip')){tag.style.color='#006599';tag.style.fontWeight='bold';tag.style.backgroundColor='#d7edfb'}
  if(tag.classList.contains('changed-weight'))tag.style.backgroundColor='#fff1a3'
  if(tag.classList.contains('match-weight')){tag.style.color='#005daa';tag.style.fontWeight='bold'}
  if(tag.classList.contains('equal-weight'))tag.style.color='#b0161d'
  if(tag.classList.contains('restored'))tag.style.borderBottom='1px dotted currentColor'
  if(tag.classList.contains('ln'))tag.style.color='#687373'
  tag.removeAttribute('class');tag.removeAttribute('tabindex');tag.removeAttribute('role');tag.removeAttribute('aria-label');tag.removeAttribute('data-page')
 }
 return copy
}
function mdRaw(el,local,inCell){
 let v=fixMarkdownCopy(el,local).outerHTML
 return inCell?v.replaceAll('|','&#124;').replace(/\n/g,'<br>'):v
}
function mdCode(t,inCell){
 const max=Math.max(0,...(t.match(/`+/g)||[]).map(x=>x.length))
 const guard='`'.repeat(max+1)
 const ext=/^`|`$/.test(t)?' ':''
 return guard+ext+(inCell?t.replaceAll('|','\\|'):t)+ext+guard
}
function markdownNode(el,inCell=false,local=false){
 if(el.nodeType===3)return mdEscape(el.nodeValue,inCell)
 if(el.nodeType!==1&&el.nodeType!==11)return ''
 const tag=el.tagName||'fragment'
 const inner=()=>Array.from(el.childNodes).map(n=>markdownNode(n,inCell,local)).join('')
 switch(tag){
  case 'IMG':{
   const label=(el.getAttribute('alt')||'').replace(/[\[\]|\\]/g,'')
   if(el.classList.contains('inline-math')||inCell)return mdRaw(el,local,inCell)
   return `![${label}](${mdPath(el.getAttribute('src'),local)})`
  }
  case 'BR':return '<br>'
  case 'math':case 'MATH':return mdRaw(el,local,inCell)
  case 'A':{
   const dest=pagePath(el,local)
   return dest?'['+inner()+']('+dest+')':inner()
  }
  case 'CODE':return el.querySelector('sup,sub,img,u,br')||/^\s|\s$/.test(el.textContent)?mdRaw(el,local,inCell):mdCode(el.textContent,inCell)
  case 'STRONG':case 'B':return '<strong>'+inner()+'</strong>'
  case 'EM':case 'I':return '<em>'+inner()+'</em>'
  case 'SUP':case 'SUB':case 'U':case 'MARK':return '<'+tag.toLowerCase()+'>'+inner()+'</'+tag.toLowerCase()+'>'
  case 'TABLE':return '\n\n'+markdownTable(el,local)+'\n\n'
  case 'SPAN':
   if(el.dataset.tex){
    const raw=el.dataset.tex
    if(el.dataset.display==='1'&&!inCell)return '\n\n$$\n'+raw+'\n$$\n\n'
    return '$'+(inCell?raw.replaceAll('|','\\|'):raw)+'$'
   }
   if(el.classList.contains('overline'))return '<span style="text-decoration:overline">'+inner()+'</span>'
   if(el.classList.contains('restored'))return '<span style="border-bottom:1px dotted currentColor" data-gap="'+el.dataset.gap+'">'+inner()+'</span>'
   if(el.classList.contains('gap'))return '<span data-gap="'+el.dataset.gap+'">[…]</span>'
 }
 return inner()
}
function markdownTable(t,local=false){
 const rows=Array.from(t.rows)
 if(t.querySelector('[colspan]:not([colspan="1"]),[rowspan]:not([rowspan="1"]),table,.flip,.yellow,.blue,.changed-weight,.match-weight,.equal-weight')||(t.tHead&&t.tHead.rows.length>1)||new Set(rows.map(r=>r.cells.length)).size>1)return mdRaw(t,local,false)
 const data=rows.map(row=>[...row.cells].map(c=>markdownNode(c,true,local).trim()))
 if(!data.length)return ''
 const n=data[0].length
 if(!t.tHead&&!t.rows[0].querySelector('th'))data.unshift(Array(n).fill(''))
 data.splice(1,0,Array(n).fill('---'))
 const caption=t.caption?markdownNode(t.caption,false,local)+'\n\n':''
 return caption+data.map(row=>'| '+row.map(value=>value||' ').join(' | ')+' |').join('\n')
}
function readableCode(el){
 const c=el.cloneNode(true)
 for(const t of c.querySelectorAll('sub,sup')){
  const letters=t.tagName==='SUB'?'₀₁₂₃₄₅₆₇₈₉':'⁰¹²³⁴⁵⁶⁷⁸⁹'
  t.replaceWith(/^\d+$/.test(t.textContent)?t.textContent.replace(/\d/g,n=>letters[n]):(t.tagName==='SUB'?'_':'^')+'{'+t.textContent+'}')
 }
 for(const t of c.querySelectorAll('img'))t.replaceWith('⟦'+(t.alt||'图')+'⟧')
 return c.textContent.replaceAll('\u00a0',' ')
}
function mdRow(b,lang,local=false){
 const el=mdDOM.createElement('div')
 el.innerHTML=(lang==='en'?b.e:b.z)||b.e
 if(b.k==='code'){
  if(el.querySelector('img')){
   const code=fixMarkdownCopy(el,local)
   return '<pre><code>'+code.innerHTML+'</code></pre>'
  }
  const raw=readableCode(el)
  const fence='`'.repeat(Math.max(3,...(raw.match(/`+/g)||[]).map(s=>s.length+1)))
  return fence+'\n'+raw+'\n'+fence
 }
 let body=markdownNode(el,false,local).trim()
 if(b.k==='inference'){
  const lines=body.split('<br>'),last=lines.pop()
  return '> '+lines.join('  \n> ')+'\n>\n> ---\n>\n> '+last
 }
 body=body.replace(/^(\d{1,9})([.)])(?=\s)/,'$1\\$2').replace(/^([#+>-])(?=\s)/,'\\$1')
 if(/^h[234]$/.test(b.k))return '#'.repeat(Number(b.k[1]))+' '+body
 if(['quote','note','aside','definition','theorem','footnote'].includes(b.k))return '> '+body.replaceAll('\n','\n> ')
 if(b.k==='li'&&body.startsWith('• '))return '- '+body.slice(2)
 return body
}
function mdOf(row,lang){return mdRow(blocks[row],lang)}
function readingOrder(s,rows){
 const order=rows.map((b,i)=>i)
 if(s.k==='net'){
  // Keep the illustration with its explanation, before the list opener.
  if(rows[2]?.a==='image-17589'){order[1]=2;order[2]=1}
  for(let i=0;i<rows.length-1;i++){
   // Diagrams represented by a native table retain their figure and caption anchors.
   const next=rows[i+1]
   if(rows[i].k!=='caption'||!(next.k==='figure'||next.k==='table'&&next.a?.startsWith('fig-')))continue
   if(['fig-5-4','fig-8-8'].includes(rows[i+1].a)&&rows[i+2]?.k==='table'){
    order[i]=i+1;order[i+1]=i+2;order[i+2]=i;i+=2
   }else{order[i]=i+1;order[i+1]=i;i++}
  }
 }
 return order
}
function mdDocument(s,rows,lang='bi',local=false){
 const title=lang==='en'?s.e:lang==='bi'&&s.t!==s.e?s.t+' · '+s.e:s.t
 const resources='原版第 '+s.p+(s.p===s.z?'':'–'+s.z)+' 页'
 const pair=local?' · ['+(lang==='zh'?'English':'中文')+'](../'+(lang==='zh'?'en':'zh')+'/'+s.id+'.md) · [目录](../目录.md)':''
 const parts=['# '+mdEscape(title),resources+pair]
 if(!local&&location.protocol==='file:'){
  const online='https://epower233.github.io/computer-networking-9e/'+jump(s.id)
  parts.push(lang==='en'?
   '> For offline images and links, place this file beside 双语书架.html. [Read online]('+online+')':
   '> 离线查看插图和章节链接时，请把本文件放在「双语书架.html」旁。[在线阅读本节]('+online+')')
 }
 const routePrefix=local?'../../../双语书架.html':mdPath(location.pathname)
 if(rows.some(x=>x.e.includes('data-gap=')))parts.push('> '+(lang==='en'?'[…] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources.':'〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。')+' ['+(lang==='en'?'Check in the reader':'在阅读版中核对依据')+']('+routePrefix+jump(s.id)+')')
 const order=readingOrder(s,rows)
 const key=s.k.split('-')[0],edition=window.SHELF?.versions?.[key]?.edition
 if(s.ref&&edition)parts.push(mdEscape('参校 · 中文第 '+edition+' 版第 '+s.ref[0]+' 页 · '+s.ref[1]))
 for(const i of order){
  const b=rows[i],body=mdRow(b,lang,local)
  let v=body
  if(lang==='bi'&&b.z&&b.z!==b.e){const en=mdRow(b,'en',local);if(en!==v)v+='\n\n'+en}
  if(local)parts.push('<a id="b'+i+'"></a>')
  parts.push(v)
  if(b.tab){
   const states=b.tab.e.includes('class="transitions"')
   parts.push(states?(lang==='en'?'**State transitions**':'**状态转移表**'):(lang==='en'?'**Data from the figure**':'**图中表格**'))
   parts.push(mdRow(b.tab,lang,local))
   if(lang==='bi')parts.push(mdRow(b.tab,'en',local))
  }
  if(b.note)parts.push('> 校注　'+mdEscape(b.note))
  for(const [p,body] of b.comparison||[]){
   parts.push('> 中文第 '+edition+' 版第 '+p+' 页　'+mdEscape(body))
  }
  if(b.further?.length){
   const en=lang==='en'
   parts.push('> '+(en?'See also  ':'另见　')+b.further.map(a=>
    '['+mdEscape(en?a.en:a.zh)+']('+mdPath(a.href,local)+') '+mdEscape(en?a.whyEn:a.why)
   ).join(' · '))
  }
  if(b.l?.length)parts.push(b.l.map(([label,id,n])=>'['+mdEscape(label)+']('+mdPath(jump(id,n),local)+')').join(' · '))
 }
 return parts.join('\n\n')+'\n'
}
function exportMD(){
 download(current.id+'-'+opts.mode+'.md',mdDocument(current,blocks,opts.mode),'text/markdown;charset=utf-8')
}
