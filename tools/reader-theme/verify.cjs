// Optional end-to-end check with Playwright. Use an isolated browser profile.
// Default: local files served under the same project subpath as GitHub Pages.
'use strict'
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const http=require('node:http')
const {pathToFileURL}=require('node:url')
const engine=process.argv[2]||'chromium',mode=process.argv[3]||'local'
const playwright=require('playwright')
const repo=path.resolve(__dirname,'../..'),prefix='/computer-networking-9e/'
const gh='https://github.com/EPower233/computer-networking-9e'
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml',
 '.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'}
const server=http.createServer((req,res)=>{
 const fail=()=>{res.writeHead(404);res.end()}
 let name
 try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{return fail()}
 if(!name.startsWith(prefix))return fail()
 name=name.slice(prefix.length)||'index.html'
 const file=path.resolve(repo,name),type=mime[path.extname(file)]
 if(!type||!file.startsWith(repo+path.sep)||!(name.startsWith('书库/')||/^[^/\\]+\.html$/.test(name)))return fail()
 fs.readFile(file,(err,body)=>{
  if(err)return fail()
  res.writeHead(200,{'Content-Type':type+(type.startsWith('text/')?'; charset=utf-8':''),'Cache-Control':'no-store'})
  res.end(body)
 })
})
async function run(){
 let base
 if(mode==='file')base=pathToFileURL(path.join(repo,'双语书架.html')).href
 else if(mode==='pages')base='https://epower233.github.io'+prefix
 else{
  assert.equal(mode,'local')
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  base='http://127.0.0.1:'+server.address().port+prefix
 }
 const browser=await playwright[engine].launch({
  ...(engine==='chromium'&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})
 })
 const watchdog=setTimeout(()=>{console.error('Timed out at',browser.contexts().flatMap(c=>c.pages().map(p=>p.url())));browser.close()},mode==='pages'?420000:95000)
 const failures=[]
 async function open(context,url){
  const p=await context.newPage()
  p.setDefaultTimeout(mode==='pages'?75000:9500)
  p.on('pageerror',e=>failures.push(e.message))
  p.on('response',r=>{if(r.status()>=400)failures.push([r.url(),r.status()])})
  await p.goto(base+url,{waitUntil:'domcontentloaded'})
  return p
 }
 const visible=async(p,sel)=>p.locator(sel).first().waitFor()
 const measure=async p=>p.evaluate(async()=>{
  await document.fonts.ready
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  return {width:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),errors:document.querySelectorAll('.katex-error,[data-narrow-error]').length}
 })
 try{
  console.log(engine,browser.version(),mode)
  for(const width of [1440,390]){
   const ctx=await browser.newContext({viewport:{width,height:870},locale:'zh-CN',colorScheme:'light'})
   const p=await open(ctx,'')
   await visible(p,'.folio')
   const action=act=>p.locator('[data-act="'+act+'"]:visible').first().click()
   const close=async()=>{await p.keyboard.press('Escape');await p.locator('#modal').waitFor({state:'hidden'})}
   const aa=()=>p.locator('.book-type-toggle:visible').first().click()
   const github=async()=>{
    const selector='.VPNav a[href="'+gh+'"]:visible'
    if(width<768)await p.locator('.VPNavBarHamburger').click()
    const link=p.locator(selector).first()
    await link.waitFor()
    assert.equal(await link.getAttribute('target'),'_blank')
    if(width<768){
     await p.keyboard.press('Escape')
     await link.waitFor({state:'hidden'})
    }else{
     assert(await link.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return [2,r.width/2,r.width-2].every(x=>e.contains(document.elementFromPoint(r.x+x,r.y+r.height/2)))
     }))
    }
   }
   await github()
   await p.locator('.guide-head button').click()
   await p.locator('#query').fill('3.5.1')
   await visible(p,'#search-results a[href="#read/net-3-5/1"]')
   await p.locator('#query').press('Enter')
   await visible(p,'#b1.focus-row')
   assert.equal(new URL(p.url()).hash,'#read/net-3-5/1')
   await github()
   await aa()
   await visible(p,'dialog.settings .size-step')
   await action('size:1');await action('set:face:serif');await action('set:leading:2.12')
   await close()
   await p.reload({waitUntil:'domcontentloaded'})
   await visible(p,'#b1 .part-link')
   assert.deepEqual(await p.evaluate(()=>[opts.size,opts.face,opts.leading]),[18,'serif',2.12])
   assert.equal(await p.locator('#b1 .part-link').first().evaluate(a=>a.hash),'#read/net-3-5/1')
   await aa()
   await visible(p,'dialog.settings[aria-label="阅读设置"]')
   assert.equal(await p.locator('dialog.settings .reading-tools,dialog.settings .mark-list').count(),0)
   await action('reset');await close()
   await p.locator('.book-mark-toggle:visible').first().click()
   await visible(p,'dialog.bookmarks .mark-list')
   assert.equal(await p.locator('dialog.bookmarks .size-step').count(),0)
   await close()
   if(width<1280){
    await p.locator('.local-guide-toggle:visible').click()
    await p.locator('.guide-choice button').last().click()
   }
   const field=p.locator('.plate-guide input:visible').first()
   await field.fill('表5.1')
   await field.press('Enter')
   await visible(p,'#b26.focus-row')
   assert.equal(new URL(p.url()).hash,'#read/net-5-2/26')
   const target=await p.locator('#b26').boundingBox()
   assert(target.y>40&&target.y<175)
   await p.goBack()
   await visible(p,'#flow[data-section=net-3-5]')
   await p.keyboard.press('Control+k')
   await p.locator('#query').fill('TCP')
   const hits=p.locator('#search-results a.hit')
   await hits.first().waitFor()
   await p.locator('#search-results[data-search-state="ready"]').waitFor()
   for(let j=0;j<20&&await p.locator('.search-more:visible').count();++j)await p.locator('.search-more:visible').click()
   const urls=await hits.evaluateAll(links=>links.map(a=>a.hash))
   assert.equal(new Set(urls).size,392)
   await close()
   await p.keyboard.press('Control+k')
   await p.locator('#query').fill('图3.27')
   await p.locator('#search-results a[href="#read/net-3-5/15"]').first().click()
   await visible(p,'#b15.focus-row')
   // A missing or flattened figure must fail the test. Both language
   // switches should update the same plate, even in the zoom dialog.
   await aa()
   await action('set:mode:bi')
   await action('set:tone:cream')
   await close()
   const image=p.locator('#b15 img.network-art:visible')
   const checkPlate=async (img,lang)=>{
    await img.waitFor()
    await img.evaluate(el=>el.decode())
    assert((await img.getAttribute('src')).endsWith('/drawings/fig-3-27-'+lang+'.svg'))
    assert.equal(await img.evaluate(el=>getComputedStyle(el).filter),'none')
    assert(await img.evaluate(el=>el.naturalWidth>0&&el.naturalHeight>0))
   }
   await checkPlate(image,'zh')
   await p.waitForFunction(()=>document.documentElement.dataset.tone==='cream')
   const surface=await p.evaluate(()=>{
    const bg=el=>getComputedStyle(document.querySelector(el)).backgroundColor
    return [bg('body'),bg('.VPSidebar'),bg('#b15 img.network-art')]
   })
   assert.equal(surface[0],surface[2])
   assert.notEqual(surface[1],'rgb(246, 246, 247)')
   await image.click()
   await visible(p,'#media[open]')
   const zoom=p.locator('#viewer-img')
   await checkPlate(zoom,'zh')
   await p.locator('#media [data-act="figure-lang:15:en"]').click()
   await checkPlate(zoom,'en')
   await action('hide-media')
   assert.equal(await p.locator('.tk-image-viewer__mask:visible,dialog[open]').count(),0)
   await checkPlate(image,'en')
   await action('figure-lang:15:zh')
   await checkPlate(image,'zh')
   await aa()
   await action('set:mode:zh')
   await action('set:tone:day')
   await close()
   assert.deepEqual(await measure(p),{width:0,errors:0})

   // Exercise the real theme control and leave the pointer still during the wheel.
   if(width===1440){
    const lamp=await open(ctx,'#read/net-3-5/1')
    await visible(lamp,'#b2 .cn')
    await measure(lamp)
    const control=lamp.locator('#reader-theme-trigger:visible')
    await control.hover()
    await control.focus()
    await lamp.waitForTimeout(520)
    assert.equal(await control.getAttribute('aria-expanded'),'false')
    await control.click()
    const option=async label=>{
     const item=lamp.locator('label.tk-segmented-item[aria-label="'+label+'"]:visible,label.tk-segmented-item[title="'+label+'"]:visible').first()
     await item.click()
    }
    await option('开启')
    await option('置于底部')
    await lamp.keyboard.press('Escape')
    await lamp.mouse.move(800,45)
    await lamp.locator('.tk-segmented-item:visible').first().waitFor({state:'hidden'})
    const point=await lamp.locator('#b2 .cn').first().evaluate(e=>{
     const box=e.getBoundingClientRect(),line=parseFloat(getComputedStyle(e).lineHeight)
     return {x:Math.round(box.x+box.width*.4),y:Math.round(box.y+line*.5),line,from:scrollY}
    })
    const checkBand=()=>lamp.waitForFunction(y=>{
     const bands=document.querySelectorAll('[data-reader-spotlight="under"]')
     const r=bands[0]?.getBoundingClientRect()
     return bands.length===1&&r.height>8&&r.height<70&&r.top<=y&&r.bottom>=y
    },point.y)
    await lamp.mouse.move(point.x,point.y)
    await checkBand()
    const before=(await lamp.locator('#reader-beam').boundingBox()).y
    await lamp.mouse.wheel(0,Math.round(point.line*1.76))
    await lamp.waitForFunction(({from,line})=>scrollY>from+line,point)
    await checkBand()
    await lamp.waitForFunction(y=>Math.abs(document.querySelector('#reader-beam')?.getBoundingClientRect().top-y)>2,before)
    await lamp.keyboard.press('Escape')
    await lamp.locator('#reader-beam').waitFor({state:'hidden'})
    await lamp.close()
    await p.bringToFront()
    console.log('Spotlight follows stationary pointer after wheel OK')
   }

   // A scroll in an older tab must not discard a newly written note.
   const q=await open(ctx,'#read/net-1-1/5')
   await visible(q,'#b5')
   await p.bringToFront()
   await p.locator('.book-mark-toggle:visible').first().click()
   await p.locator('.mark-choices button').last().click()
   await p.locator('#memo').fill('reader check')
   await p.locator('.note-box .primary').click()
   await visible(p,'.note-line')
   const note=await p.locator('.note-line').first().getAttribute('data-act')
   await q.bringToFront()
   await q.evaluate(()=>scrollBy(0,400))
   await q.waitForTimeout(560)
   await p.bringToFront()
   await p.reload({waitUntil:'domcontentloaded'})
   await visible(p,'.note-line')
   assert.equal(await p.locator('.note-line').first().getAttribute('data-act'),note)
   await aa()
   await p.locator('.book-actions a').click()
   await visible(p,'#flow')
   assert(decodeURI(p.url()).includes('/静态/zh/net-3-5.html'))
   assert.equal(await p.locator('script').count(),0)
   assert.equal(await p.locator('body').innerText().then(t=>t.includes('reader check')),false)
   assert.deepEqual(await measure(p),{width:0,errors:0})
   await p.goto(new URL('校对记录.html#fixed',base).href)
   await visible(p,'#landing')
   const query=p.locator('#q')
   await query.fill('４９１－１')
   assert.equal(await p.locator('#results article').count(),1)
   assert((await p.locator('#results h3 a').getAttribute('href')).endsWith('/491-1'))
   await query.fill('第１９７頁')
   assert.equal(await p.locator('#results article').count(),8)
   await query.fill('第 271 页')
   await p.locator('#next').click()
   await p.reload({waitUntil:'domcontentloaded'})
   await visible(p,'#results article')
   assert.equal(await query.inputValue(),'第 271 页')
   assert.match(await p.locator('#where').innerText(),/^第 2 /)
   assert.deepEqual(await measure(p),{width:0,errors:0})
   await ctx.close()
   console.log(width,'navigation, search, appearance, anchors, figure, notes, static page OK')
  }
  if(mode==='local'){
   // A slow font must not suppress a mode change or rewind the user.
   const slow=await browser.newContext({viewport:{width:1760,height:900},locale:'zh-CN',reducedMotion:'reduce'})
   let releaseData,releaseFonts,fonts=0
   const data=new Promise(r=>releaseData=r),gate=new Promise(r=>releaseFonts=r)
   await slow.route('**/*',async request=>{
    if(request.request().url().endsWith('/net-3-5.js'))await data
    if(request.request().resourceType()==='font'){fonts++;await gate}
    await request.continue()
   })
   try{
    const p=await open(slow,'#read/net-3-5/15')
    const change=lang=>p.locator('.bilingual-btn[data-act="mode:'+lang+'"]:visible').first().click()
    await change('en')
    releaseData()
    await visible(p,'#b15 img[src$="fig-3-27-en.svg"]')
    assert.match(await p.title(),/TCP/)
    await change('bi')
    await visible(p,'#b15 .figure-language')
    await p.locator('#b15 [data-act="figure-lang:15:en"]').click()
    await visible(p,'#b15 img[src$="fig-3-27-en.svg"]')
    assert(fonts>0)
    assert.equal(await p.evaluate(()=>document.fonts.status),'loading')
    await p.evaluate(()=>{location.hash='#read/net-3-5/82'})
    await visible(p,'#b82.focus-row')
    await p.evaluate(()=>document.querySelector('#b85').scrollIntoView({block:'start',behavior:'instant'}))
    await p.waitForFunction(()=>lastBlock===85)
    const anchor=p.locator('#b85'),y=(await anchor.boundingBox()).y
    releaseFonts()
    await measure(p)
    assert(Math.abs((await anchor.boundingBox()).y-y)<8)
    assert.equal(await p.evaluate(()=>lastBlock),85)
    console.log('Slow chapter, font fallback, language and reading position OK')
   }finally{
    releaseData();releaseFonts()
    await slow.close()
   }
  }
  const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:800}})
  const page=await open(ctx,'')
  await page.locator('#reader-help > p a').click()
  await page.locator('a[href="zh/net-5-2.html"]').first().click()
  await visible(page,'#b64 .katex:visible')
  assert.equal(await page.locator('script').count(),0)
  const plain=await page.evaluate(()=>[
   document.documentElement.scrollWidth<=document.documentElement.clientWidth,
   document.querySelectorAll('.katex-error').length
  ])
  assert.deepEqual(plain,[true,0])
  await page.goto(new URL('校对记录.html',base).href)
  await visible(page,'#fallback a')
  assert.equal(await page.locator('#landing').isVisible(),false)
  await ctx.close()
  assert.deepEqual(failures,[])
  console.log('320 no-script catalogue and KaTeX OK')
 }finally{
  clearTimeout(watchdog)
  if(failures.length)console.error(failures.slice(0,6))
  await browser.close()
 }
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
