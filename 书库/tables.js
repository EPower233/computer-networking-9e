'use strict';
// Only the shapes and column roles reviewed for this edition may be split.
// The original table remains the source for zoom, export and wider layouts.
(function(){
 const plans={
 "net-2-4:67:7x3": ["dns"],
 "net-6-4:112:4x4": ["compare",1,[2,1],[1,1,1]],
 "net-8-3:15:5x3": ["octets"],
 "net-8-3:16:5x3": ["octets"],
 "net-4-3:15:7x4": [
  "ip"
 ],
 "net-4-3:63:7x5": [
  "packet",
  1,
  [
   2,
   2
  ],
  [
   1,
   1,
   1,
   1
  ]
 ],
 "net-6-4:34:7x3": [
  "addresses",
  1,
  [
   1,
   1
  ]
 ],
 "net-6-4:49:1x6": [
  "ethernet"
 ],
 "net-7-4:7:13x3": [
  "functions",
  1,
  [
   1,
   1
  ]
 ],
 "net-8-2:11:2x27": [
  "alphabet",
  1,
  [
   13,
   13
  ],
  [
   9,
   9,
   8
  ],
  [
   7,
   7,
   6,
   6
  ],
  [
   6,
   5,
   5,
   5,
   5
  ],
  [
   5,
   5,
   4,
   4,
   4,
   4
  ],
  [
   4,
   4,
   4,
   4,
   4,
   3,
   3
  ]
 ],
 "net-8-2:19:3x27": [
  "alphabet",
  1,
  [
   13,
   13
  ],
  [
   9,
   9,
   8
  ],
  [
   7,
   7,
   6,
   6
  ],
  [
   6,
   5,
   5,
   5,
   5
  ],
  [
   5,
   5,
   4,
   4,
   4,
   4
  ],
  [
   4,
   4,
   4,
   4,
   4,
   3,
   3
  ]
 ],
 "net-8-2:75:5x4": [
  "column"
 ],
 "net-8-2:77:4x4": [
  "column"
 ],
 "net-5-2:27:7x7": [
  "path",
  2,
  [
   3,
   2
  ],
  [
   2,
   2,
   1
  ],
  [
   1,
   1,
   1,
   1,
   1
  ]
 ],
 "net-6-4:78:4x3": [
  "addresses"
 ],
 "net-6-4:92:5x3": [
  "addresses"
 ],
 "net-6-4:26:3x3": [
  "addresses"
 ],
 "net-3-1:10:6x2": [
  "example"
 ],
 "net-1-5:7:6x5": [
  "airline",
  1,
  [
   2,
   2
  ],
  [
   1,
   1,
   1,
   1
  ]
 ],
 "net-8-6:34:2x5": [
  "fields"
 ],
 "net-3-4:14:3x2": [
  "fsm"
 ],
 "net-3-4:27:6x2": [
  "fsm"
 ],
 "net-3-4:38:7x2": [
  "fsm"
 ],
 "net-3-4:40:7x2": [
  "fsm"
 ],
 "net-3-4:43:7x2": [
  "fsm"
 ],
 "net-3-4:45:5x2": [
  "fsm"
 ],
 "net-3-4:53:11x2": [
  "fsm"
 ],
 "net-3-4:81:6x2": [
  "fsm"
 ],
 "net-3-4:83:4x2": [
  "fsm"
 ]
}
 const source=new WeakMap(),panels='.table-panels'
 function restore(root){
  for(const group of root.querySelectorAll(panels)){
   const table=source.get(group)
   if(table)group.replaceWith(table)
  }
  for(const grid of root.querySelectorAll('.table-view table[data-layout]'))delete grid.dataset.layout
 }
 function fullCopy(view){
  const copy=view.cloneNode(true),groups=view.querySelectorAll(panels)
  copy.querySelectorAll(panels).forEach((panel,i)=>{
   const table=source.get(groups[i])
   if(table)panel.replaceWith(table.cloneNode(true))
  })
  for(const grid of copy.querySelectorAll('[data-layout]'))delete grid.dataset.layout
  return copy
 }
 function fits(grid,width){
  if(Math.max(grid.offsetWidth,grid.scrollWidth)>width+1)return false
  return ![...grid.querySelectorAll('td,th,caption')].some(c=>c.clientWidth&&c.scrollWidth>c.clientWidth+1)
 }
 function panel(table,parts,width){
  const group=document.createElement('div')
  group.className='table-panels'
  group.append(...parts)
  table.replaceWith(group)
  if(parts.every(grid=>fits(grid,width))){
   source.set(group,table)
   return true
  }
  group.replaceWith(table)
  return false
 }
 function bands(table,stub,sizes,width){
  const rows=[...table.rows],n=rows[0].cells.length
  if(table.querySelector('[colspan],[rowspan],[id],table')||
     sizes.some(n=>n<1)||sizes.reduce((s,t)=>s+t,stub)!==n||rows.some(row=>row.cells.length!==n))return false
  let first=stub
  const fragments=sizes.map((length,index)=>{
   const grid=table.cloneNode(true)
   grid.dataset.columns=first+'-'+(first+length-1)
   // Keep the same row labels, blank fields, subscripts and split languages.
   // One caption above the first part, accessible table names for all parts.
   if(index&&grid.caption){
    grid.setAttribute('aria-label',grid.caption.textContent.trim())
    grid.caption.remove()
   }
   for(const row of grid.rows){
    for(let c=n-1;c>=stub;c--)if(c<first||c>=first+length)row.deleteCell(c)
   }
   first+=length
   return grid
  })
  return panel(table,fragments,width)
 }
 function fit(grid,width){
  const page=grid.closest('#flow,.preview-body')?.dataset.section
  const row=grid.closest('.row,.preview-item')?.dataset.i
  const plan=plans[[page,row,grid.rows.length+'x'+grid.rows[0]?.cells.length].join(':')]
  if(!plan||grid.parentElement?.matches('.table-view')!==true)return false
  const [kind,stub,...options]=plan
  grid.dataset.layout=kind
  delete grid.dataset.records
  grid.dataset.fit='tight'
  if(fits(grid,width))return true
  if(['dns','compare','octets','example'].includes(kind)){
   // Hyphenate only reviewed prose in the display copy, never the data.
   const words='Iden-ti-fi-ca-tion Num-ber ques-tions an-swer au-thor-i-ty ad-di-tion-al Ad-di-tion-al re-sponse Rec-ords au-thor-i-ta-tive serv-ers in-for-ma-tion help-ful com-mu-ni-ca-tion House-hold Ap-pli-ca-tion Rout-ers Switch-es Traf-fic iso-la-tion Op-ti-mal rout-ing Mes-sage Rep-re-sen-ta-tion Check-sum'
   const breaks=new Map(words.split(' ').map(s=>[s.replaceAll('-',''),s.replaceAll('-','\u00ad')]))
   const copy=grid.cloneNode(true)
   const walker=document.createTreeWalker(copy,NodeFilter.SHOW_TEXT)
   while(walker.nextNode()){
    const node=walker.currentNode
    if(!node.parentElement.closest('code,.tex'))
     node.data=node.data.replace(/[A-Za-z]+/g,s=>breaks.get(s)||s)
   }
   if(panel(grid,[copy],width))return true
  }
  if(kind==='ip'){
   // Only soften long English field labels in the onscreen copy. Never
   // change a bit count, break a field into new cells or edit the export.
   const copy=grid.cloneNode(true)
   const walker=document.createTreeWalker(copy,NodeFilter.SHOW_TEXT)
   while(walker.nextNode()){
    const part=walker.currentNode
    part.data=part.data.replace('Fragmentation','Frag\u00admen\u00adta\u00adtion')
                        .replace('Datagram','Data\u00adgram').replace('checksum','check\u00adsum')
   }
   if(panel(grid,[copy],width))return true
  }
  if(kind==='column'){
   // Keep the source and the exported table intact. Only the display copy
   // gets discretionary breaks in English header words.
   const copy=grid.cloneNode(true)
   const breaks={Plaintext:'Plain\u00adtext',Ciphertext:'Ci\u00adpher\u00adtext',
    Letter:'Let\u00adter',numeric:'nu\u00admer\u00adic',representation:'rep\u00adre\u00adsen\u00adta\u00adtion'}
   for(const cell of copy.querySelectorAll('th')){
    const walker=document.createTreeWalker(cell,NodeFilter.SHOW_TEXT)
    while(walker.nextNode()){
     const node=walker.currentNode
     node.data=node.data.replace(/\b(?:Plaintext|Ciphertext|Letter|numeric|representation)\b/g,s=>breaks[s])
    }
   }
   if(panel(grid,[copy],width))return true
  }
  if(options.some(sizes=>bands(grid,stub,sizes,width)))return true
  grid.dataset.layout='intact'
  return true
 }
 window.bookTables={fit,restore,fullCopy}
})()
