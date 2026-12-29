'use strict';
// Offline KaTeX typesetting, narrow-viewport line-break switching, and one-page adaptive table fitting.
(function(){
 const katexOpts=display=>({displayMode:!!display,throwOnError:true,strict:false,trust:false,output:'htmlAndMathml'})
 // Original e-book editions use a mixture of HTML subscripts, MathML and
 // TeX. Read their structure without changing the stored searchable source.
 const symbols={
  '⇒':'\\Rightarrow','→':'\\to','←':'\\gets','↔':'\\leftrightarrow','⇔':'\\Leftrightarrow',
  '∃':'\\exists','∀':'\\forall','∧':'\\land','∨':'\\lor','⊕':'\\oplus','¬':'\\neg','≡':'\\equiv',
  '⊆':'\\subseteq','⊇':'\\supseteq','⊂':'\\subset','⊃':'\\supset','∪':'\\cup','∩':'\\cap','∘':'\\circ',
  '≈':'\\approx','∼':'\\sim','∣':'\\mid','∤':'\\nmid','∴':'\\therefore','∖':'\\setminus',
  '∥':'\\parallel','∇':'\\nabla','∂':'\\partial','≔':'\\coloneqq','≢':'\\not\\equiv',
  'ρ':'\\rho','τ':'\\tau','ν':'\\nu','μ':'\\mu','ψ':'\\psi','η':'\\eta','κ':'\\kappa','δ':'\\delta',
  'ξ':'\\xi','χ':'\\chi','Γ':'\\Gamma','Λ':'\\Lambda','Ψ':'\\Psi','ζ':'\\zeta','∫':'\\int',
  '–':'-','−':'-','·':'\\cdot','⋅':'\\cdot','×':'\\times','…':'\\ldots','⋯':'\\cdots',
  '⌊':'\\lfloor','⌋':'\\rfloor','⌈':'\\lceil','⌉':'\\rceil','〈':'\\langle','〉':'\\rangle',
  '⟨':'\\langle','⟩':'\\rangle','≤':'\\le','≥':'\\ge','≠':'\\ne','∈':'\\in','∉':'\\notin',
  '∏':'\\prod','∑':'\\sum','⋃':'\\bigcup','⋂':'\\bigcap','∞':'\\infty','∅':'\\emptyset',
  'Θ':'\\Theta','Ω':'\\Omega','Δ':'\\Delta','Π':'\\Pi','Σ':'\\Sigma','Φ':'\\Phi',
  'ε':'\\varepsilon','ϵ':'\\epsilon','φ':'\\varphi','ϕ':'\\phi','α':'\\alpha','β':'\\beta',
  'γ':'\\gamma','λ':'\\lambda','π':'\\pi','θ':'\\theta','ω':'\\omega','σ':'\\sigma',
  'ℕ':'\\mathbb{N}','ℤ':'\\mathbb{Z}','ℝ':'\\mathbb{R}','ℂ':'\\mathbb{C}',
  'ℋ':'\\mathcal{H}','ℱ':'\\mathcal{F}','ℓ':'\\ell','‖':'\\Vert','†':'\\dagger',
  '⋘':'\\lll','⋙':'\\ggg','■':'\\blacksquare','∎':'\\blacksquare','▪':'\\blacksquare','□':'\\square',
  '′':"'",'’':"'",'″':"''",'‴':"'''",' ':'\\,',' ':'\\quad','\\':'\\backslash',
  '#':'\\#','&':'\\&','%':'\\%','_':'\\_','$':'\\$','{':'\\{','}':'\\}'
 }
 function notation(s){
  const tokens=s.match(/[A-Za-z]+|√|∛|./gsu)||[]
  let out=''
  for(const t of tokens){
   if(/^(lg|ln|log|sin|cos|tan|min|max|lim|exp|det|gcd|Pr)$/.test(t))out+='\\'+t+' '
   else if(t==='mod')out+='\\bmod '
   else if(/^[a-zA-Z]{3,}$/.test(t)&&!(/^[wxyz]+$/i.test(t)||/^[a-f]+$/.test(t)))out+='\\mathrm{'+t+'}'
   else if(t===',')out+=',\\allowbreak '
   else if(Object.hasOwn(symbols,t))out+=symbols[t]+(symbols[t].startsWith('\\')?' ':'')
   else out+=t
  }
  return out
 }
 function readNotation(node){
  if(node.nodeType===3)return notation(node.nodeValue)
  if(node.nodeType!==1)return ''
  if(node.hasAttribute('data-tex'))return node.parentElement.childNodes.length===1?
   node.dataset.tex:'{'+node.dataset.tex+'}'
  const tag=node.localName
  // A PDF exporter splits a single script whenever the font changes.
  // Join adjacent HTML scripts of the same level before inserting braces.
  const parts=[]
  for(let ch=node.firstChild;ch;ch=ch.nextSibling){
   const kind=ch.localName
   let part=readNotation(ch)
   if((kind==='sup'||kind==='sub')&&part!=null){
    while(ch.nextSibling?.localName===kind){
     ch=ch.nextSibling
     const continuation=readNotation(ch)
     if(continuation==null)return null
     part=part.slice(0,-1)+continuation.slice(2)
    }
   }
   parts.push(part)
  }
  if(parts.includes(null))return null
  const body=parts.join('')
  switch(tag){
   case 'span':return node.classList.contains('overline')?'\\overline{'+body+'}':body
   case 'code':return /^[0-9+*-]+$/.test(body)?'\\mathtt{'+body+'}':null
   case 'u':return '\\underline{'+body+'}'
   case 'em':case 'i':case 'math':case 'mo':case 'mn':case 'mi':case 'mrow':return body
   case 'strong':case 'b':return '\\mathbf{'+body+'}'
   case 'sub':return '_{'+body+'}'
   case 'sup':return '^{'+body+'}'
   case 'wbr':return '\\allowbreak '
   case 'mspace':return '\\,'
   case 'mtext':return '\\text{'+node.textContent+'}'
   case 'msqrt':return '\\sqrt{'+body+'}'
   case 'mfrac':return '\\frac{'+parts[0]+'}{'+parts[1]+'}'
   case 'msub':case 'munder':return '{'+parts[0]+'}_{'+parts[1]+'}'
   case 'msup':return '{'+parts[0]+'}^{'+parts[1]+'}'
   case 'msubsup':return '{'+parts[0]+'}_{'+parts[1]+'}^{'+parts[2]+'}'
   case 'mover':return parts[1]==='^'?'\\hat{'+parts[0]+'}':null
   default:return null // Preserve mixed content and interactive descendants intact.
  }
 }
 function prepareNotation(root){
  for(let el of root.querySelectorAll('span.math, math:not(.katex math)')){
   if(el.closest('[data-tex],pre,code,.k-code')||el.parentElement.closest('span.math'))continue
   let tex=readNotation(el)
   if(!tex?.trim())continue
   // Detached editorial footnotes, end markers and fragments belong to
   // preceding text. A new typesetting box would give them a false base.
   if(/^\s*[\^_]/.test(tex)||/[\u4e00-\u9fff]{2,}/.test(tex)&&!tex.includes('\\text{'))continue
   if(/^[\u4e00-\u9fff]+$/.test(tex.trim())){
    el.classList.remove('math')
    continue
   }
   const display=el.parentElement.matches('.k-math .cell,.k-math,.preview-item.k-math')&&
    Array.from(el.parentElement.childNodes).every(n=>n===el||n.nodeType===1&&n.matches("br,span.math,span.tex,[data-legacy]")||n.nodeType===3&&!n.textContent.trim())
   tex=tex.trim().replace(/([√∛])(\((?:[^()]|\([^()]*\))+\)|\\mathrm\{rank\}|\|[a-zA-Z]\||[a-zA-Z]|\d+)/g,
    (_,op,arg)=>(op==='√'?'\\sqrt{':'\\sqrt[3]{')+arg+'}')
    .replace(/(\\[a-zA-Z]+) \u0302/g,'\\hat{$1}')
    .replace(/(\\[a-zA-Z]+) \u0303/g,'\\tilde{$1}')
    // Split scripts in the source: C<sub>S</sub>′<sub>,j</sub> and 2<sup>p</sup>′.
    .replace(/_\{([^{}]*)\}('+)\s*_\{([^{}]*)\}/g,'_{$1$2$3}')
    .replace(/('\s*_\{[^{}]+)\}('+)/g,'$1$2}')
    .replace(/(\^\{(?:[^{}]|\{[^{}]*\})+)\}('+)/g,'$1$2}')
    .replace(/([a-zA-Z0-9])[\u0304\u0305]/g,'\\bar{$1}')
    .replace(/([a-zA-Z])\u0302/g,'\\hat{$1}').replace(/([a-zA-Z])\u0303/g,'\\tilde{$1}')
   if(/[√∛]/.test(tex))continue
   if(display)tex=tex.replace(/(?:\\quad\s*)+\(([\dA-Z]+\.\d+)\)$/,'\\tag{$1}')
   if(el.localName==='math'){
    const host=document.createElement('span')
    el.replaceWith(host);host.append(el);el=host
   }
   el.dataset.tex=tex
   el.dataset.legacy='1'
   if(display)el.dataset.display='1'
  }
 }
 const typesetCache=new Map()
 function renderTexString(tex,display){
  const key=Number(display)+':'+tex
  if(typesetCache.has(key))return typesetCache.get(key)
  const result=compileTex(tex,display)
  if(result?.ok&&result.html.length<24000){
   if(typesetCache.size>=1024)typesetCache.delete(typesetCache.keys().next().value)
   typesetCache.set(key,result)
  }
  return result
 }
 function compileTex(tex,display){
  if(!window.katex)return null
  try{
   const html=window.katex.renderToString(tex,katexOpts(display))
   // KaTeX 0.19.1 repeats M before the reinforcing stroke of very tall floor signs.
   return {ok:true,html:html.replace(/(<path d="M319 602 V0 H403 V602 [^"]*?H319z\s+)MM(?=319 602 V0 H403 V602 )/g,'$1M')}
  }catch(err){
   try{
    return {ok:false,err:String(err&&err.message||err),html:window.katex.renderToString(tex,{...katexOpts(display),throwOnError:false})}
   }catch(err2){
    return {ok:false,err:String(err2&&err2.message||err2),html:''}
   }
  }
 }
 window.renderTypography=function renderTypography(root){
  if(!root||!window.katex)return
  prepareNotation(root)
  const nodes=root.querySelectorAll('[data-tex]')
  for(const el of nodes){
   if(!root.contains(el))continue
   let tex=el.dataset.tex||''
   const inCompactCell=!!el.closest('td,th,code,pre,h1,h2,h3,h4')&&!el.parentElement.matches('.eq-item')
   const hasTag=/(?:^|[^\\])\\tag\*?\s*\{/.test(tex)
   const standalone=el.parentElement.matches('.k-p .cell,.k-math .cell')&&
    el.parentElement.childElementCount===1&&!Array.from(el.parentElement.childNodes).some(n=>n.nodeType===3&&n.textContent.trim())
   const display=(el.dataset.display==='1'||hasTag||standalone)&&!inCompactCell
   if(hasTag&&inCompactCell){
    tex=tex.replace(/\\tag\*?\s*\{([^{}]*)\}/g,'\\;\\text{($1)}')
   }
   el.classList.toggle('tex-display',display)
   if(el._wideTex===tex&&el._wideDisplay===display&&el._wideHtml!==undefined){
    if(el.dataset.rendered!=='wide'&&el.dataset.rendered!=='narrow'){
     el.innerHTML=el._wideHtml
     el.dataset.rendered='wide'
    }
    continue
   }
   const res=renderTexString(tex,display)
   if(!res)continue
   if(!res.ok&&el.dataset.legacy){
    el.dataset.texError=res.err
    delete el.dataset.tex
    el.classList.remove('tex-display')
    continue
   }
   if(el.dataset.legacy)el.classList.replace('math','tex')
   el._wideTex=tex
   el._wideDisplay=display
   el._wideHtml=res.html
   el._narrowHtml=undefined
   if(res.html)el.innerHTML=res.html
   else el.textContent=tex
   if(!res.ok)el.dataset.texError=res.err||'katex'
   else delete el.dataset.texError
   el.dataset.rendered='wide'
   if(el.closest('a,button'))continue
   if(!el.hasAttribute('tabindex'))el.tabIndex=0
   el.setAttribute('role','button')
   el.setAttribute('aria-label','数学公式，点击复制 LaTeX')
   if(!el.title)el.title='点击复制 LaTeX'
  }
 }
 function fitTables(root){
  window.bookTables?.restore(root)
  const views=root.querySelectorAll('.table-view')
  for(const view of views){
   const viewW=view.clientWidth
   if(!viewW||viewW<120)continue
   const tables=view.querySelectorAll('table')
   for(const table of tables){
    if(table.closest('td,th'))continue
    const host=table.parentElement&&table.parentElement.clientWidth>=120?table.parentElement:view
    const avail=Math.min(viewW,host.clientWidth||viewW)
    const fits=()=>Math.max(table.scrollWidth,table.offsetWidth)<=avail+1
    delete table.dataset.records
    delete table.dataset.fit
    table.style.removeProperty('--table-font')
    if(fits())continue
    table.dataset.fit='compact'
    if(fits())continue
    table.dataset.fit='tight'
    if(fits())continue
    if(window.bookTables?.fit(table,avail))continue
    if(table.rows[0]?.cells.length>=10){
     table.dataset.fit='dense'
     if(fits())continue
    }
    const ratio=table.scrollWidth/avail
    if(ratio<=1.30){
     const basePx=parseFloat(getComputedStyle(table).fontSize)||14
     const scaled=Math.max(11.5,Math.floor((basePx/ratio)*0.975*10)/10)
     table.dataset.fit='scaled'
     table.style.setProperty('--table-font',scaled+'px')
     if(table.scrollWidth>avail+2&&scaled<=11.6){
      // Still overflows even at minimum legible font: revert to clean tight scroll.
      table.dataset.fit='tight'
      table.style.removeProperty('--table-font')
     }
    }
   }
  }
 }
 function fitFormulas(root){
  if(!window.katex)return
  const displays=root.querySelectorAll('.tex-display')
  for(const el of displays){
   el.style.removeProperty('--math-scale')
   el.style.removeProperty('--math-tail')
   delete el.dataset.mathFit
   delete el.dataset.compactGrid
   if(el.dataset.reflow){
    el.innerHTML=el._wideHtml
    delete el.dataset.reflow
   }
   delete el.dataset.breakLines
   delete el.dataset.tagBelow
  }
  // Test the unscaled width with the actual tag in place, including v0.19 names.
  for(const el of displays){
   const frame=el.querySelector('.katex-display')
   if(!frame?.clientWidth||!frame.querySelector('.katex-tag,.tag'))continue
   if(frame.scrollWidth>frame.clientWidth+1)el.dataset.tagBelow='1'
  }
  const narrowNodes=root.querySelectorAll('[data-tex][data-narrow]')
  for(const el of narrowNodes){
   const host=el.closest('.cell,td,th,.k-math')||el.parentElement
   if(!host||!host.clientWidth)continue
   const avail=host.clientWidth-(el.closest('td,th')?12:4)
   if(avail<=40)continue
   if(el.dataset.rendered!=='wide'&&el._wideHtml!==undefined){
    el.innerHTML=el._wideHtml
    el.dataset.rendered='wide'
   }
   const inner=el.querySelector('.katex-display')||el
   const wideW=Math.max(inner.scrollWidth,inner.querySelector('.katex')?.scrollWidth||0)
   if(wideW>(inner.clientWidth||avail)+1){
    if(el._narrowHtml===undefined){
     const res=renderTexString(el.dataset.narrow,el._wideDisplay)
     el._narrowHtml=res&&res.html?res.html:null
     if(res&&!res.ok)el.dataset.narrowError=res.err||'katex'
    }
    if(el._narrowHtml){
     el.innerHTML=el._narrowHtml
     el.dataset.rendered='narrow'
    }
   }
  }
  for(const el of displays){
   const host=el.closest('.cell')||el.parentElement
   if(!host||!host.clientWidth)continue
   const avail=el.querySelector('.katex-display')?.clientWidth||host.clientWidth-6
   if(avail<120)continue
   const katexEl=el.querySelector('.katex-display > .katex')||el.querySelector('.katex-display')||el
   const need=Math.max(katexEl.scrollWidth,katexEl.parentElement.scrollWidth)
   if(need>avail+2){
    if(need>avail*1.13&&katexEl.querySelectorAll('.katex-html > :is(.base,.katex-base)').length>1){
     el.dataset.breakLines='1'
     if(katexEl.querySelector('.katex-tag,.tag'))el.dataset.tagBelow='1'
    }
    const ratio=Math.max(katexEl.scrollWidth,katexEl.parentElement.scrollWidth)/avail
    if(!el.hasAttribute("data-long-number")&&ratio>1&&ratio<=1.4){
     // For fixed grids spend some of the normal intercolumn space before
     // reducing the type. Never apply this to an unscaled panning grid.
     let adjusted=ratio
     if(/\\begin\{(?:bmatrix|array)\}/.test(el.dataset.tex)&&katexEl.querySelector('.mtable > .arraycolsep')){
      el.dataset.compactGrid='1'
      adjusted=Math.max(katexEl.scrollWidth,katexEl.parentElement.scrollWidth)/avail
     }
     if(adjusted<=1){el.classList.remove('tex-pan');continue}
     const scale=Math.max(0.86,Math.floor((1/adjusted)*0.98*100)/100)
     el.dataset.mathFit='scaled'
     el.style.setProperty('--math-scale',String(scale))
    }
   }
   const after=el.querySelector('.katex-display')||el
   el.classList.toggle('tex-pan',after.scrollWidth>after.clientWidth+2)
  }
 }
 window.fitTypography=function fitTypography(root){
  if(!root)return
  for(const row of root.querySelectorAll('[data-stack-math]'))delete row.dataset.stackMath
  fitFormulas(root)
  // When the two translations cannot fit alongside each other, give each
  // the full measure instead of shrinking both columns or forcing a pan.
  const stack=new Set()
  for(const el of root.querySelectorAll('.tex-pan,[data-math-fit="scaled"]')){
   const row=el.closest('.row.paired')
   if(row&&row.clientWidth>1.8*el.clientWidth&&el.clientWidth&&
      (el.classList.contains('tex-pan')||Number(el.style.getPropertyValue('--math-scale'))<.87))stack.add(row)
  }
  for(const row of stack)row.dataset.stackMath='1'
  for(const row of stack)fitFormulas(row)
  // Prefer the full face, including when the old single-line fit would
  // have made a derivation smaller than the surrounding prose.
  for(const el of root.querySelectorAll('.tex-display.tex-pan,.tex-display[data-break-lines],.tex-display[data-math-fit]')){
   const scale=el.style.getPropertyValue('--math-scale')
   if(!el.getClientRects().length||!el.clientWidth)continue
   if(scale){delete el.dataset.mathFit;el.style.removeProperty('--math-scale')}
   // The editor's narrow variant can itself overflow at large text
   // sizes. Try reflowing the canonical equation and keep its MathML.
   const narrow=el.dataset.rendered==='narrow'&&el._narrowHtml&&el._wideHtml
   if(narrow)el.innerHTML=el._wideHtml
   window.reflowDisplay?.(el,renderTexString)
   if(narrow){
    if(el.dataset.reflow)el.dataset.rendered='wide'
    else el.innerHTML=el._narrowHtml
   }
   if(!el.dataset.reflow&&scale){
    el.dataset.mathFit='scaled'
    el.style.setProperty('--math-scale',scale)
   }
  }
  // KaTeX's nominal depth can miss the last few pixels of a subscript
  // or a denominator. Read all actual boxes before writing any padding.
  const tails=[]
  for(const box of root.querySelectorAll('.tex-display > .katex-display')){
   const missing=box.scrollHeight-box.clientHeight
   if(missing>0&&box.clientWidth)tails.push([box.parentElement,missing+1])
  }
  for(const [el,h] of tails)el.style.setProperty('--math-tail',h+'px')
  for(const box of root.querySelectorAll('.tex-display > .katex-display')){
   const el=box.parentElement,pan=el.classList.contains('tex-pan')
   // A matrix that must pan is a single unit. Let its left-hand side
   // travel with it rather than forcing a line break after the operator.
   if(pan&&el.dataset.breakLines&&el.dataset.tex.includes('\\begin{bmatrix}'))delete el.dataset.breakLines
   box.classList.toggle('pan',pan)
   if(pan){
    el.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight')
    el.setAttribute('aria-description',document.documentElement.dataset.mode==='en'?
     'Use the left and right arrow keys to see the full equation.':'可横向滑动或用左右方向键查看完整公式。')
   }else{
    el.removeAttribute('aria-keyshortcuts')
    el.removeAttribute('aria-description')
   }
  }
  fitTables(root)
 }
})()
