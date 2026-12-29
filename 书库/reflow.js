'use strict';
// Narrow displays. Keep the source, the accessible MathML and the zoomed
// equation intact. Only the visual layer can be replaced, and only on fit.
(function(){
 const span=name=>{const n=document.createElement('span');n.className=name;return n}
 const spaces=String.raw`(?:\\(?:q?quad\b|hspace\{[.\d]+(?:em|ex|pt)\})\s*)`
 const leading=new RegExp('^'+spaces+'+')
 const trailing=new RegExp(spaces+'+$')
 const clean=s=>s.trim().replace(leading,'').replace(trailing,'').trim()

 // Split only the outer alignment. In particular, \\& starts a new row
 // with an empty first column, while \& is a literal ampersand.
 function rows(body){
  const out=[[]]
  let group=0,env=0,start=0
  for(const m of body.matchAll(/\\(?:begin|end)\{[a-zA-Z*]+\}|\\\\(?:\[[+-]?[\d.]+(?:pt|ex|em)\])?|\\(?:[a-zA-Z]+|.)|[{}&]/g)){
   const t=m[0]
   if(t.startsWith('\\begin{'))env++
   else if(t.startsWith('\\end{'))env--
   else if(t==='{')group++
   else if(t==='}')group--
   else if(!env&&!group&&(t==='&'||t.startsWith('\\\\'))){
    out.at(-1).push(body.slice(start,m.index).trim())
    if(t!=='&')out.push([])
    start=m.index+t.length
   }
   if(group<0||env<0)return []
  }
  out.at(-1).push(body.slice(start).trim())
  return group||env?[]:out.filter(line=>line.some(Boolean))
 }

 // Render an expression as one unit first. The KaTeX atoms, not character
 // offsets or a slash substitution, determine permissible line breaks.
 function atoms(tex,render){
  const result=render(tex,true)
  if(!result?.ok)return null
  const temp=span('')
  temp.innerHTML=result.html
  const bases=temp.querySelectorAll('.katex-display > .katex > .katex-html > :is(.base,.katex-base)')
  if(!bases.length)return null
  return [...bases].flatMap(base=>[...base.children].filter(n=>!n.matches('.strut,.katex-strut')))
 }

 function compose(tex,render){
  const flow=span('math-flow')
  let valid=true
  function expression(host,src,style=''){
   const text=clean(src)
   if(!text)return
   // A reason on a separate alignment tab or after a long skip belongs
   // under this step. Keep the equation number in its own end column.
   const number=/^(?:\\text\{)?\([\dA-Z]+\.[\da-z]+\)\}?$/.test(text)
   if(number&&style==='note')style='number'
   if(text==='\\vdots')style='vertical'
   const list=atoms((/^[+=<>-]|^\\(?:leq?|geq?|approx|cdot|times)\b/.test(text)?'{}':'')+text,render)
   if(!list){valid=false;return}
   const aside=text.includes('\\pmod')?-1:list.findIndex((item,i)=>i>0&&item.matches('.mspace')&&parseFloat(item.style.marginRight)>=.95&&
     (list[i+1]?.matches('.text,.mspace')||list[i+1]?.textContent==='('))
   function add(items,kind){
    if(!items.length)return
    const run=span('math-run'+(kind?' math-'+kind:''))
    run.append(...items)
    host.append(run)
   }
   if(aside>0&&!style){add(list.slice(0,aside),'');add(list.slice(aside+1),'note')}
   else add(list,style)
  }
  function branch(host,body,env){
   const cases=span('math-cases'),inner=span('math-branches')
   cases.append(span('math-brace'),inner)
   const prefix=host.lastElementChild
   if(prefix?.matches('.math-run')&&/^[=≤≥<>]$/.test(prefix.textContent.trim())){
    cases.classList.add('math-joined')
    cases.prepend(prefix)
   }
   host.append(cases)
   const lines=rows(body)
   if(!lines.length)valid=false
   for(const cells of lines){
    const a=cells[0]
    const nested=a.match(/^\\begin\{array\}\{ll\}([\s\S]+)\\end\{array\}$/)
    if(nested){
     for(const parts of rows(nested[1]))oneCase(parts)
    }else oneCase(cells)
   }
   function oneCase(parts){
    const line=span('math-branch')
    const [value,...rest]=parts
    const main=env==='aligned'?value+' '+(rest.shift()||''):value
    if(!clean(main)&&inner.lastChild){
     for(const c of rest)expression(inner.lastChild,c,'condition')
     return
    }
    if(leading.test(main)&&/^\\text\{/.test(clean(main))&&inner.lastChild){
     expression(inner.lastChild,main,'condition')
     return
    }
    expression(line,main)
    for(const c of rest)expression(line,c,'condition')
    if(!line.childElementCount)valid=false
    inner.append(line)
   }
  }
  function formula(host,value,style=''){
   const s=clean(value)
   if(!s)return
   const sequence=s.match(/^\\begin\{(aligned|gathered|array)\}([\s\S]+)\\end\{\1\}$/)
   if(sequence){
    let body=sequence[2]
    if(sequence[1]==='array'){
     // Positional work (long multiplication, cancellation diagrams, etc.)
     // must retain the entire original grid.
     if(!/^\{(?:l|rcccl|lclclcl|rcrcrcrcl)\}/.test(body)||/\\(?:hline|ddots)/.test(body)){
      valid=false;return
     }
     body=body.replace(/^\{[lrc]+\}/,'')
    }
    const lines=rows(body)
    if(!lines.length)valid=false
    for(const cells of lines){
     const step=span('math-step')
     if(sequence[1]==='array')expression(step,cells.join(' '),style)
     else{
      while(cells.length>2&&!cells[0]&&!cells[1])cells.splice(0,2)
      let main=cells.slice(0,2).join(' ').trim()
      let rest=cells.slice(2)
      if(rest.length===1&&clean(rest[0])&&!/\\text\{[（(]\d/.test(rest[0])){
       main+='\\quad '+rest[0];rest=[]
      }
      formula(step,main,style)
      for(const side of rest)formula(step,side,'note')
     }
     if(step.childElementCount)host.append(step)
    }
    return
   }
   const group=s.match(/^([\s\S]*?)\\begin\{cases\}([\s\S]+)\\end\{cases\}([.,]?)$/)
   const brace=s.match(/^([\s\S]*?)\\left\\\{\\begin\{(array|aligned)\}(?:\{l\})?([\s\S]+)\\end\{\2\}\\right\.([.,]?)$/)
   if(group||brace){
    expression(host,(group||brace)[1])
    if(group)branch(host,group[2],'cases')
    else branch(host,brace[3],brace[2])
    const tail=group?group[3]:brace[4]
    if(tail)host.lastChild.querySelector('.math-branch:last-child .math-run:last-child')?.append(...atoms(tail,render))
   }else expression(host,s,style)
  }
  formula(flow,tex.replace(/\s*\\tag\{[^{}]*\}\s*$/,''))
  return valid&&flow.childElementCount?flow:null
 }


 // Build unbreakable runs around operands. Break *before* a binary
 // operator, after list punctuation, and inside a fence only as a last
 // resort. A fraction, an index, a root and a matrix are always atomic.
 function pieces(run){
  const items=[]
  function visit(node){
   if(node.matches('.minner')&&node.firstElementChild?.matches('.mopen')&&
      node.lastElementChild?.matches('.mclose')&&!node.querySelector(':scope > .mtable,:scope > .mord > .mtable')){
    for(const c of [...node.children])visit(c)
   }else items.push(node)
  }
  for(const n of [...run.children])visit(n)
  const groups=[]
  let depth=0,prev=null,group=null,gap=[],hasBase=false
  function start(penalty,op){
   const el=span('math-piece')
   group={el,penalty,op}
   groups.push(group)
   hasBase=false
  }
  for(const item of items){
   if(item.matches('.mspace')||!item.textContent&&!item.childElementCount){
    if(item.matches('.mspace'))gap.push(item)
    continue
   }
   const sym=item.textContent
   const relation=item.matches('.mrel')
   const binary=item.matches('.mbin')
   const open=item.matches('.mopen'),close=item.matches('.mclose')
   const word=item.matches('.text')
   const comma=prev?.matches('.mpunct')||prev?.textContent===':'
   // A completed binomial coefficient or a powered group may be
   // followed by another factor. Never split the group from its power.
   const product=gap.length&&prev?.matches('.mord,.minner')&&
     prev.querySelector(':scope > .msupsub,:scope > .mfrac')
   const factor=(prev?.matches('.mclose')||product)&&item.matches('.mopen,.minner,.mop')||
     item.matches('.mop')&&prev?.matches('.mord,.minner')
   const textBreak=word||prev?.matches('.text')
   const spaced=gap.some(n=>parseFloat(n.style.marginRight)>.75)
   const isOp=relation?'rel':binary?'op':''
   const cost=relation?(depth?12:3):binary?(/^[+−±∪∩]$/.test(sym)?6:sym==='⋅'?45:13):comma?(prev?.textContent===':'?5:depth?100:7):factor?27:textBreak?12:spaced?16:0
   if(!group||cost&&hasBase&&!close&&!prev?.matches('.mopen')&&!item.matches('.mpunct')&&
      !/^[.,;:，。]$/.test(sym)&&!/^(\)|）|，|。|、)/.test(sym)){
    start(cost+Math.max(0,depth)*30,isOp)
   }
   if(gap.length){
    if(!group.el.childElementCount){
     const pad=span('math-gap')
     pad.append(...gap);group.el.append(pad)
    }else group.el.append(...gap)
    gap=[]
   }
   group.el.append(item)
   if(close)depth--
   if(open)depth++
   if(!isOp&&!open&&!item.matches('.mpunct'))hasBase=true
   prev=item
  }
  // Avoid a line break inside a short argument such as T(n-1).
  // A longer line may still need that breakpoint as a last resort.
  for(let i=1;i<groups.length;i++){
   const g=groups[i],before=groups[i-1].el.textContent.replace(/[\s\u200b]/g,'')
   if(g.op==='op'&&/\([^()]{1,3}$/.test(before)&&/^[+−][^()]{1,3}\)/.test(g.el.textContent.replace(/[\s\u200b]/g,'')))g.penalty+=180
  }
  run.replaceChildren(...groups.map(g=>g.el))
  return groups
 }

 // Minimise raggedness without forcing a centred, orphaned operator at
 // either end of a line. All widths are measured in the actual book font.
 function arrange(groups,avail,first,cont){
  const n=groups.length,score=Array(n+1).fill(Infinity),next=Array(n)
  score[n]=0
  for(let i=n-1;i>=0;i--){
   const indent=i?cont:first
   let used=0
   for(let j=i;j<n;j++){
    used+=groups[j].w-(j===i?groups[j].gap:0)
    if(used>avail&&i!==j)break
    const ragged=Math.max(0,1-(used+indent)/avail)
    const shift=Math.max(0,used+indent-avail)/avail
    const value=score[j+1]+(i?groups[i].penalty:0)+20+ragged**2*(j===n-1?17:49)+shift*44+(used>avail?1e4:0)
    if(value<score[i]){score[i]=value;next[i]=j+1}
   }
  }
  return next
 }
 function place(flow,render){
  const records=[]
  for(const run of flow.querySelectorAll('.math-run')){
   const groups=pieces(run)
   if(!groups.length)return false
   records.push({run,groups})
  }
  const size=parseFloat(getComputedStyle(flow).fontSize)
  const width=flow.clientWidth-2
  if(width<100)return false
  let anchor=0
  for(const record of records){
   const {run,groups}=record
   for(const g of groups){
    g.w=g.el.getBoundingClientRect().width
    g.gap=g.el.querySelector(':scope > .math-gap')?.getBoundingClientRect().width||0
   }
   record.avail=run.clientWidth-2
   record.note=run.matches('.math-note,.math-condition,.math-number')
   if(!record.note&&!run.closest('.math-cases')&&groups[1]?.op==='rel'&&!groups[0].op){
    const left=groups[0].w-groups[0].gap+groups[1].gap
    if(left<=width*.48){
     record.left=left
     anchor=Math.max(anchor,left)
    }
   }
  }
  for(const {run,groups,avail,note,left} of records){
   const widest=Math.max(...groups.map(g=>g.w-g.gap))
   const indent=note||run.closest('.math-cases')?0:anchor
   const first=left?indent-left:groups[0].op?indent:0
   const cont=Math.min(indent+.76*size,avail*.24)
   const next=arrange(groups,avail,first,cont)
   // Keep a short closing variable with a sentence that will wrap at
   // word spaces, instead of putting z_i and the brace on a line alone.
   const last=groups.length-1
   if(last>0&&groups[last].w<size*3.5&&groups[last-1].w>avail&&
      groups[last-1].el.querySelector(':scope > .text')&&groups[last].el.querySelector('.mclose'))next[last-1]=last+1
   run.replaceChildren()
   for(let i=0;i<groups.length;i=next[i]){
    const line=span('math-line')
    const slice=groups.slice(i,next[i])
    const w=slice.reduce((n,g)=>n+g.w,0)-slice[0].gap
    const offset=i?cont:first
    const pad=Math.max(0,Math.min(offset,avail-w))
    if(pad)line.style.paddingInlineStart=pad+'px'
    for(const g of slice)line.append(g.el)
    run.append(line)
    if(widest>avail){
     for(const part of line.querySelectorAll('.math-piece > .text')){
      if(!part.textContent.trim())continue
      const iter=document.createTreeWalker(part,NodeFilter.SHOW_TEXT)
      while(iter.nextNode())iter.currentNode.data=iter.currentNode.data.replace(/\u00a0/g,' ')
      part.parentElement.classList.add('math-prose')
     }
    }
   }
  }
  for(const brace of flow.querySelectorAll('.math-brace')){
   const h=brace.nextElementSibling.getBoundingClientRect().height/size
   const delimiter=atoms('\\left\\{\\rule[-'+Math.max(.01,h/2-.25).toFixed(3)+'em]{0pt}{'+h.toFixed(3)+'em}\\right.',render)
   const glyph=delimiter?.[0]?.querySelector('.mopen')
   if(!glyph)return false
   brace.append(glyph)
  }
  return true
 }
 // Explicit editorial breaks for the long numerator chain and denominator.
 // Match full operands. In the logarithm product only adjust binary glue.
 // Nothing here edits the TeX used for export, MathML or the enlarged view.
 const narrowSums=[
  ['den','\\Pr\\{A\\}\\Pr\\{B\\mid A\\}','+\\Pr\\{\\overline A\\}\\Pr\\{B\\mid\\overline A\\}'],
  ['num','(x-1)(nx^{n-1})','-(x^n-1)(x-1)'],
  ['num','nx^n-nx^{n-1}','-x^{n+1}+x^n+x-1'],
  ['num','n(x^n-x^{n-1})','-(x-1)x^n+x+1'],
  ['num','nx^{n-1}','-(x-1)x^n+x-1']
 ]
 function narrowOperands(tex){
  let result=tex
  for(const [position,a,b] of narrowSums){
   const before=position==='num'?'\\frac{':'}{'
   result=result.replace(before+a+b+'}',before+'\\begin{aligned}&'+a+'\\\\&\\;{}'+b+'\\end{aligned}}')
  }
  return result.replace(
   '\\frac{\\lceil\\lg(n+1)\\rceil\\,(\\lceil\\lg(n+1)\\rceil-1)}{2}',
   '\\frac{\\lceil\\lg(n\\!+\\!1)\\rceil(\\lceil\\lg(n\\!+\\!1)\\rceil\\!-\\!1)}{2}')
 }
 window.reflowDisplay=function(el,render){
  const frame=el.querySelector('.katex-display'),html=frame?.querySelector('.katex-html')
  if(!html||frame.clientWidth<110||!el._wideHtml||el.dataset.texError)return
  const flow=compose(el.dataset.tex,render)
  if(!flow)return
  const tag=html.querySelector(':scope > :is(.katex-tag,.tag)')
  const old=[...html.childNodes]
  const broken=el.hasAttribute('data-break-lines'),below=el.hasAttribute('data-tag-below')
  delete el.dataset.breakLines
  el.dataset.tagBelow='1'
  el.dataset.reflow='steps'
  html.replaceChildren(flow,...(tag?[tag]:[]))
  let ok=place(flow,render)
  if(ok&&frame.scrollWidth>frame.clientWidth+2){
   const folded=narrowOperands(el.dataset.tex)
   if(folded!==el.dataset.tex){
    const alt=compose(folded,render)
    if(alt){
     flow.replaceWith(alt)
     ok=place(alt,render)
     // Keep the two factors in the numerator on one line, even on
     // 320 px. Match the book's larger display font if it already fits.
     if(ok&&frame.scrollWidth>frame.clientWidth+1&&folded.includes('\\lg(n\\!+\\!1)')){
      const compact=compose(folded,render)
      if(compact){
       compact.classList.add('math-log-product')
       alt.replaceWith(compact)
       ok=place(compact,render)
      }
     }
    }
   }
  }
  if(!ok||frame.scrollWidth>frame.clientWidth+1){
   html.replaceChildren(...old)
   if(broken)el.dataset.breakLines='1'
   if(!below)delete el.dataset.tagBelow
   delete el.dataset.reflow
   return
  }
  el.classList.remove('tex-pan')
 }
})()
