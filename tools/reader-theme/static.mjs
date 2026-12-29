// Build with node tools/reader-theme/static.mjs. Read the book data as JSON.
// The result works via file: or HTTP and contains no runtime JavaScript.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'

const lib = new URL('../../书库/',import.meta.url)
const dest = new URL('静态/',lib)
const read = name => readFileSync(new URL(name,lib),'utf8')
const katex = createRequire(import.meta.url)('../../书库/katex/katex.min.js')
// This is trusted reader code shared with the existing Markdown export. Only
// readingOrder is called. No HTML parser, browser, or executing section JS.
const readingOrder = runInNewContext(read('markdown.js')+'\n;readingOrder', {
  document:{implementation:{createHTMLDocument:()=>null}}
}, {filename:'markdown.js',timeout:1000})
const shelf = read('shelf.js')
const { routes, versions } = JSON.parse(shelf.slice(shelf.indexOf('{'),shelf.lastIndexOf('}')+1))
const byId = new Map(routes.map(s=>[s.id,s]))
assert.equal(byId.size,routes.length,'Duplicate route')
const groups = new Map()
for(const s of routes){
  assert(s.k==='net' && /^net-[a-z0-9-]+$/.test(s.id),'Unexpected route '+s.id)
  if(!groups.has(s.g))groups.set(s.g,[])
  groups.get(s.g).push(s)
}

const html = text=>String(text??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const decode = text=>text.replace(/&(amp|quot|apos|lt|gt|#x[\da-fA-F]+|#\d+);/g,(_,key)=>
  key[0]==='#' ? String.fromCodePoint(key[1]==='x'?parseInt(key.slice(2),16):Number(key.slice(1)))
    : {amp:'&',quot:'"',apos:"'",lt:'<',gt:'>'}[key])
const pages = s=>s.p===s.z?s.p:s.p+'–'+s.z
const alternate = lang=>lang==='zh'?'en':'zh'
const title = (s,lang)=>html(lang==='zh'?s.t:s.e)
const txt = (b,lang)=>lang==='zh'&&b.z?b.z:b.e
const files = new Map()
const assets = new Set()
let links=0,formulas=0,rowsCount=0

function route(href,s){
  const m=/^#read\/(net-[a-z0-9-]+)(?:\/(\d+))?$/.exec(href)
  const target=m&&byId.get(m[1])
  assert(target&&(m[2]===undefined||Number(m[2])<target.n),s.id+' invalid cross-reference '+href)
  ++links
  const fragment=m[2]===undefined?'':'#b'+m[2]
  return m[1]===s.id && fragment ? fragment : m[1]+'.html'+fragment
}

function formula(raw,attrs,body){
  const value=key=>attrs.match(new RegExp(' '+key+'="([^"]*)"'))?.[1]
  const tex=decode(value('data-tex'))
  const display=value('data-display')==='1'||/\\tag\*?\{/.test(tex)
  const render=source=>katex.renderToString(source,{
    displayMode:display,strict:false,trust:false,throwOnError:true,output:'htmlAndMathml'
  })
  // An unexpected nonempty fallback is source material. Fail rather than
  // silently discard it. Keep the original TeX in the MathML annotation.
  assert.equal(body,'','Expected an empty TeX placeholder')
  ++formulas
  const gap=value('data-gap')
  const narrow=value('data-narrow')
  const types=[display?'display':'inline',gap?'restored':'',narrow?'variant':'',value('data-long-number')===undefined?'':'digits'].filter(Boolean).join(' ')
  const math=render(tex)
  const visible=narrow?`<span class="normal">${math}</span><span class="compact">${render(decode(narrow))}</span>`:math
  return `<span class="${types}"${gap?' data-gap="'+html(gap)+'"':''}>${visible}</span>`
}

function fragment(source,s){
  // Work only on the book's three structured fields. Do not flatten HTML,
  // trim code or translate relative links into absolute filesystem paths.
  const result=source
    // Preserve blank columns in preformatted listings, including line ends.
    .replace(/ +$/gm,spaces=>'&#32;'.repeat(spaces.length))
    .replace(/href="([^"]+)"/g,(_,href)=>'href="'+route(href,s)+'"')
    .replace(/<img src="书库\/(assets\/[^"]+)"([^>]*)>/g,(_,asset,attrs)=>{
      assert(!asset.includes('..')&&existsSync(new URL(asset,lib)),s.id+' missing '+asset)
      assets.add(asset)
      return `<a class="plate" href="../../${asset}"><img src="../../${asset}"${attrs} loading="lazy"></a>`
    })
    .replace(/<span([^>]* data-tex="[^"]*"[^>]*)>(.*?)<\/span>/gs,formula)
  assert(!/\bdata-tex=|(?:href|src)="(?:#read\/|书库\/|file:)|<(?:script|iframe)\b/i.test(result),s.id+' unresolved source markup')
  return result
}

const icon='data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2024%2024%22%3E%3Crect%20width=%2224%22%20height=%2224%22%20rx=%225%22%20fill=%22%233451b2%22/%3E%3Cpath%20d=%22M4%205Q9%204%2012%207Q15%204%2020%205V18Q16%2017%2012%2020Q8%2017%204%2018Z%22%20fill=%22white%22/%3E%3C/svg%3E'
function documentHead(lang,name,s){
  const en=lang==='en'
  return `<!doctype html>
<html lang="${en?'en':'zh-Hans'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self' file: 'unsafe-inline'; img-src 'self' file: data:; font-src 'self' file: data:; base-uri 'none'; form-action 'none'">
<link rel="icon" href="${icon}">
<title>${name} · ${en?'Computer Networking, 9th ed.':'计算机网络（第 9 版）'}</title>
${s?`<link rel="alternate" hreflang="${en?'zh-Hans':'en'}" href="../${alternate(lang)}/${s.id}.html">`:''}
<link rel="stylesheet" href="${s?'../':''}static.css">
</head>
<body id="top">
<a class="skip" href="#main">${en?'Skip to text':'跳至正文'}</a>`
}

function header(s,lang,hasOutline){
  const en=lang==='en'
  const home=s?'../index.html#'+s.id:'#top'
  return `<header><div class="bar">
<a class="brand" href="${home}"><span class="book" aria-hidden="true"></span>${en?'Computer Networking':'计算机网络'}<span class="edition">${en?'9th edition':'第 9 版'}</span></a>
${s?`<nav aria-label="${en?'Reading':'阅读'}">
<a href="${home}">${en?'Contents':'全书目录'}</a>
${hasOutline?`<a class="local" href="#outline">${en?'On this page':'本节目录'}</a>`:''}
<a class="switch" lang="${en?'zh-Hans':'en'}" href="../${alternate(lang)}/${s.id}.html">${en?'中文':'English'}</a>
</nav>`:'<span class="edition">无脚本版 · No JavaScript</span>'}
</div></header>`
}

function catalogue(){
  const chapters=[...groups.values()]
  const nav=chapters.map(([s],i)=>`<a href="#group-${i}">${html(s.g)}<span lang="en">${html(s.eg)}</span></a>`).join('')
  const sections=chapters.map((list,i)=>{
    const first=list[0]
    const items=list.map(s=>`<li id="${s.id}"><a href="zh/${s.id}.html"><span>${title(s,'zh')}</span></a><a lang="en" href="en/${s.id}.html"><span>${title(s,'en')}</span></a><span class="folio">${pages(s)}</span></li>`).join('\n')
    return `<section id="group-${i}"><h2>${html(first.g)}<span lang="en">${html(first.eg)}</span></h2><ol>${items}</ol></section>`
  }).join('\n')
  return `${documentHead('zh','全书目录 · Contents')}
${header()}
<div class="layout catalogue">
<nav class="rail" aria-label="章节 · Chapters"><h2>章节 <span lang="en">Chapters</span></h2>${nav}</nav>
<main id="main">
<h1>计算机网络<span class="sub">自顶向下方法</span></h1>
<p class="subtitle" lang="en">Computer Networking: A Top-Down Approach</p>
<p class="byline" lang="en">James F. Kurose · Keith W. Ross</p>
<a class="interactive" href="../../index.html">打开交互阅读版 · Interactive reader</a>
<p class="intro">全书 ${routes.length} 节。选择中文或英文标题阅读，数字为原版页码。<br><span lang="en">Choose a title in either language. Page numbers refer to the original edition.</span></p>
<details class="jump-menu"><summary>章节 · Chapters</summary>${nav}</details>
<div class="labels"><span>中文</span><span lang="en">English</span><span>页码</span></div>
${sections}
<footer><a href="#top">回到页首 · Back to top ↑</a></footer>
</main></div></body></html>\n`
}

function extra(b,s,lang){
  const en=lang==='en'
  const pieces=[]
  if(b.tab){
    const states=b.tab.e.includes('class="transitions"')
    const label=states?(en?'State transitions':'状态转移表'):(en?'Data from this figure':'图中表格')
    pieces.push(`<details class="data" open><summary>${label}</summary><div class="scroll" tabindex="0" role="region" aria-label="${label}">${fragment(txt(b.tab,lang),s)}</div></details>`)
  }
  if(b.note)pieces.push(`<aside class="note" lang="zh-Hans"><strong>校注</strong>　${html(b.note)}</aside>`)
  if(b.comparison?.length){
    const notes=b.comparison.map(([p,t])=>`<p lang="zh-Hans">第 ${p} 页　${html(t)}</p>`).join('')
    pieces.push(`<details class="compare"><summary>${en?'Chinese edition notes':'参校 · 中文第 '+versions.net.edition+' 版'}</summary>${notes}</details>`)
  }
  if(b.further?.length){
    const refs=b.further.map(item=>{
      const why=en?item.whyEn:item.why
      return `<a href="${route(item.href,s)}">${html(en?item.en:item.zh)}</a>${why?' '+html(why):''}`
    })
    pieces.push(`<aside class="further">${en?'See also ':'另见 '}${refs.join(' · ')}</aside>`)
  }
  return pieces.join('')
}

function block(b,i,s,lang){
  const en=lang==='en', kind=b.k
  const tag={p:'p',h2:'h2',h3:'h3',h4:'h4',quote:'blockquote',figure:'figure',note:'aside',footnote:'aside',code:'pre'}[kind]||'div'
  const body=fragment(txt(b,lang),s)
  const content=kind==='code'?'<code>'+body+'</code>':body
  const scroll=['table','code'].includes(kind)?` tabindex="0" role="region" aria-label="${en?(kind==='table'?'Table':'Code'):(kind==='table'?'表格':'代码')}"`:''
  const verbatim=!en&&b.verbatim
  const shared=verbatim?'<span class="original">此段保留英文原文</span>':''
  // The alternate-language link appears only when the paragraph is the
  // current fragment. It does not add hundreds of keyboard stops.
  const pair=`<a class="pair" href="../${alternate(lang)}/${s.id}.html#b${i}" lang="${en?'zh-Hans':'en'}">${en?'中文':'English'}</a>`
  return `<div class="row k-${kind}" id="b${i}"${b.a?' data-a="'+html(b.a)+'"':''}>${shared}<${tag} class="cell"${verbatim?' lang="en"':''}${scroll}>${content}</${tag}>${pair}${extra(b,s,lang)}</div>`
}

function section(s,index,rows,order,lang){
  const en=lang==='en'
  const headings=order.filter(i=>/^h[234]$/.test(rows[i].k))
  const group=groups.get(s.g)
  const chapter=html(en?s.eg:s.g)
  const titleText=title(s,lang)
  const parts=order.map(i=>block(rows[i],i,s,lang)).join('\n')
  const opener=title(group[0],lang)===chapter ? group[0] : null
  const railTitle=opener?'<a href="'+opener.id+'.html"'+(opener===s?' aria-current="page"':'')+'>'+chapter+'</a>':chapter
  const siblings=group.filter(other=>other!==opener).map(other=>`<a href="${other.id}.html"${other===s?' aria-current="page"':''}>${title(other,lang)}</a>`).join('\n')
  const contents=headings.map(i=>{
    const label=decode(txt(rows[i],lang).replace(/<[^>]*>/g,'')).trim()
    return `<a class="depth-${rows[i].k}" href="#b${i}">${html(label)}</a>`
  }).join('\n')
  const adjacent=(other,prev)=>other
    ?`<a href="${other.id}.html" rel="${prev?'prev':'next'}"><small>${prev?(en?'← Previous':'← 上一节'):(en?'Next →':'下一节 →')}</small>${title(other,lang)}</a>`
    :'<span></span>'
  const intro=en?(s.z===s.p?'Original page ':'Original pages ')+pages(s):'原版第 '+pages(s)+' 页'
  const legend=parts.includes('data-gap=')?`<p class="legend">${en?'Dotted underlines mark editorial restorations. […] indicates missing source material.':'点线标出校补处，〔…〕表示底本缺文。'}</p>`:''
  return `${documentHead(lang,titleText,s)}
${header(s,lang,!!contents)}
<div class="layout">
<nav class="rail" aria-label="${en?'Chapter contents':'本章目录'}"><h2>${railTitle}</h2>${siblings}</nav>
${contents?`<nav class="outline" id="outline" aria-label="${en?'On this page':'本节目录'}"><h2>${en?'On this page':'本节目录'}</h2>${contents}<a class="close" href="#main">${en?'Close':'收起目录'} ↑</a></nav>`:''}
<main id="main">
<article>
<a class="interactive" href="../../../index.html#read/${s.id}">${en?'← Interactive reader':'← 返回交互阅读版'}</a>
<div class="meta">${chapter===titleText?'':chapter+' · '}${intro}</div>
<h1>${titleText}</h1>
<div id="flow">${parts}</div>
${legend}</article>
<nav class="pager" aria-label="${en?'Adjacent sections':'相邻章节'}">${adjacent(routes[index-1],true)}${adjacent(routes[index+1],false)}</nav>
<footer><a href="../index.html#${s.id}">${en?'Contents':'全书目录'}</a><a href="#top">${en?'Back to top ↑':'回到页首 ↑'}</a></footer>
</main></div></body></html>\n`
}

for(const [index,s] of routes.entries()){
  const js=read('sections/'+s.id+'.js')
  assert(js.startsWith('Reader.load("'+s.id+'",'),s.id)
  const rows=JSON.parse(js.slice(js.indexOf('['),js.lastIndexOf(']')+1))
  assert.equal(rows.length,s.n,s.id)
  const order=readingOrder(s,rows)
  assert.equal(order.length,rows.length,s.id)
  assert.equal(new Set(order).size,rows.length,s.id)
  rowsCount+=rows.length
  for(const lang of ['zh','en']){
    files.set(lang+'/'+s.id+'.html',section(s,index,rows,order,lang))
  }
}
files.set('index.html',catalogue())
files.set('static.css',readFileSync(new URL('./static.css',import.meta.url),'utf8'))
for(const dir of ['zh/','en/'])mkdirSync(new URL(dir,dest),{recursive:true})
let bytes=0
for(const [name,source] of files){
  const path=new URL(name,dest)
  bytes+=Buffer.byteLength(source)
  if(!existsSync(path)||readFileSync(path,'utf8')!==source)writeFileSync(path,source)
}
console.log('Static HTML', {sections:routes.length,rows:rowsCount,assets:assets.size,formulas,links,files:files.size,bytes})
