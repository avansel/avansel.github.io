import { strict as assert } from 'node:assert'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { chromium, firefox, webkit } from 'playwright'
import serveStatic from 'serve-static'

const live = process.env.TEST_LIVE === '1'
const engines = process.env.TEST_ENGINES?.split(',')
const files = serveStatic('build_production')
// Real responses with byte ranges are needed to test seeking in WebKit.
const server = createServer((req,res)=>files(req,res,()=>{res.writeHead(404).end()}))
if (!live) {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
}
const origin = live ? 'https://avansel.github.io' : 'http://127.0.0.1:'+server.address().port
try {
  for (const engine of [chromium,firefox,webkit].filter(e=>!engines||engines.includes(e.name()))) {
    const browser = await engine.launch(engine === chromium ?
      {channel:process.env.AVANSEL_BROWSER,args:['--enable-unsafe-swiftshader']} :
      engine === firefox && process.platform==='linux' ? {headless:false,firefoxUserPrefs:{'webgl.force-enabled':true}} : {})
    try {
      console.log(engine.name(),browser.version(),origin)
      await check(browser)
      await checkGuided(browser)
    } finally { await browser.close() }
  }
} finally {
  server.close()
  server.closeAllConnections()
}

async function check(browser) {
  const page = await browser.newPage({viewport:{width:1120,height:760}})
  page.setDefaultTimeout(16000)
  const errors = []
  const requests = []
  const find = s=>page.locator(s)
  const click = s=>find(s).click()
  const wait = fn=>page.waitForFunction(fn)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400) errors.push(r.status()+' '+r.url().slice(0,110))})
  page.on('request',r=>requests.push(new URL(r.url()).pathname))
  await page.addInitScript(()=>{
    window.log = []
    for (const name of ['mediaError','mediaBlocked','mediaChange','mediaEnded','insertChanged','framingChanged','panoError','cameraMove']) {
      document.addEventListener(name,e=>window.log.push({name,event:e.detail.event,role:e.detail.role,state:e.detail.state,time:e.detail.playback?.currentTime}),true)
    }
  })
  for (const slug of ['photo','large-photo','video','video360','media-inserts','audio']) {
    requests.length = 0
    try {
      await page.goto(origin+'/examples/'+slug+'/')
      await find('[data-media-demo="'+slug+'"] fieldset:enabled').waitFor()
      for (const [width,height] of [[320,640],[844,390],[1120,760]]) {
        await page.setViewportSize({width,height})
        await page.waitForFunction(w=>document.querySelector('.pano canvas').clientWidth===w,width)
        assert.ok(await find('.media-panel').evaluate(node=>{
          const rect=node.getBoundingClientRect()
          return rect.left>=0 && rect.right<=innerWidth+1 && rect.bottom<=innerHeight+1 &&
            node.scrollWidth<=node.clientWidth+1 && rect.top>document.querySelector('.example-top').getBoundingClientRect().bottom
        }),slug+' panel at '+width)
      }
      if (['photo','large-photo','video'].includes(slug)) {
        await click('[data-zoom="1"]')
        await wait(()=>document.querySelector('[data-scale]').textContent==='1.5×')
        await click('[data-pan]')
        await wait(()=>parseFloat(document.querySelector('[data-scale]').textContent)>=1.7)
        await click('[data-reset]')
        await wait(()=>document.querySelector('[data-scale]').textContent==='1.0×')
        if (slug==='large-photo') assert.ok(requests.some(path=>path.includes('tiles/2/f/')),requests.join(','))
      }
      if (slug==='video' || slug==='video360') {
        assert.ok(!requests.some(path=>path.endsWith('.webm')),'Video should wait for user input')
        await click('[data-play]')
        await wait(()=>log.some(e=>e.role==='scene' && e.event==='timeupdate' && e.time>.1))
        await click('[data-play]')
        await wait(()=>document.querySelector('[data-play]').textContent==='Play')
        await find('[data-time]').focus()
        await page.keyboard.press('Home')
        await wait(()=>log.some(e=>e.event==='seeked' && e.time<.1))
        if (slug==='video') {
          await find('[data-time]').evaluate(el=>{
            el.value=Number(el.max)-.4
            el.dispatchEvent(new Event('input'))
          })
          await click('[data-play]')
          await wait(()=>document.querySelector('[data-play]').textContent==='Replay')
          await click('[data-play]')
          await wait(()=>document.querySelector('[data-play]').textContent==='Pause' &&
            Number(document.querySelector('[data-time]').value)>.1 && Number(document.querySelector('[data-time]').value)<4)
          await click('[data-play]')
        }
        await click('[data-loop]')
        assert.equal(await find('[data-loop]').getAttribute('aria-pressed'),'true')
        if (slug==='video360') {
          await click('[data-turn]')
          await wait(()=>log.some(e=>e.name==='cameraMove'))
          await click('[data-zoom="1"]')
          await wait(()=>parseFloat(document.querySelector('[data-scale]').textContent)<70)
          assert.equal(await find('[data-play]').textContent(),'Play')
        }
      }
      if (slug==='media-inserts') {
        await click('.avansel-hotspot')
        await find('dialog video, dialog img').first().waitFor()
        await click('dialog button:first-of-type')
        await wait(()=>log.some(e=>e.role==='insert' && e.event==='playing'))
        await page.keyboard.press('Escape')
        await find('dialog').waitFor({state:'detached'})
        await click('[data-insert="world"]')
        await click('.avansel-insert-world button:first-of-type')
        await wait(()=>log.filter(e=>e.role==='insert' && e.event==='playing').length===2)
        await click('.avansel-insert-world button:last-of-type')
        await click('[data-insert="photo"]')
        await find('dialog img').waitFor()
        await page.keyboard.press('Escape')
      }
      if (slug==='audio') {
        await click('[data-track="water"]')
        await wait(()=>document.querySelector('[data-note]').textContent.includes('full level'))
        await click('[data-track="voice"]')
        await wait(()=>document.querySelector('[data-note]').textContent.includes('25%'))
        await click('[data-track="voice"]')
        await wait(()=>document.querySelector('[data-note]').textContent.includes('full level'))
        await click('[data-mute]')
        await wait(()=>document.querySelector('[data-note]').textContent==='Sound off')
        await find('#media-volume').focus()
        await page.keyboard.press('ArrowLeft')
        assert.equal(await find('[data-gain]').textContent(),'79%')
        await click('[data-mute]')
        await click('[data-track="water"]')
      }
      assert.deepEqual(await page.evaluate(()=>log.filter(e=>['mediaError','panoError','mediaBlocked'].includes(e.name))),[])
      assert.deepEqual(errors,[])
      console.log(slug,'passed')
    } catch (error) {
      console.error(slug,errors,await page.evaluate(()=>[document.querySelector('[data-note]')?.textContent,window.log?.slice(-5)]))
      throw error
    }
  }
  await page.close()
}

async function checkGuided(browser) {
  const page = await browser.newPage({viewport:{width:1120,height:760},reducedMotion:'no-preference'})
  page.setDefaultTimeout(20000)
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400) errors.push(r.status()+' '+r.url().slice(0,110))})
  await page.addInitScript(()=>{
    window.failures = []
    for (const name of ['timelineError','panoError','mediaError','mediaBlocked'])
      document.addEventListener(name,e=>window.failures.push([name,e.detail.error?.message]),true)
    document.addEventListener('routeChange',e=>{window.stopState=e.detail},true)
  })
  const find = selector => page.locator(selector)
  const open = async slug => {
    await page.goto(origin+'/examples/'+slug+'/')
    await page.waitForFunction(()=>window.stopState?.state==='paused')
    await find('.viewer-notice').waitFor({state:'hidden'})
    assert.equal(await find('.viewer-host canvas').count(),1)
  }
  const seek = time => find('#seek').evaluate((el,t)=>{
    el.value = t
    el.dispatchEvent(new Event('input',{bubbles:true}))
  },time)
  const passed = async name => {
    assert.deepEqual(await page.evaluate(()=>window.failures),[])
    assert.deepEqual(errors,[])
    console.log(name,'passed')
  }
  await open('guided-tour')
  assert.equal(await find('#policy').inputValue(),'manual')
  await find('#play').click()
  await find('.avansel-caption').first().waitFor()
  await find('#play').click()
  await seek(3.5)
  assert.match(await find('.avansel-caption').textContent(),/quieter/)
  await find('#cc').click()
  await find('.avansel-caption').waitFor({state:'detached'})
  await find('#cc').click()
  await find('#guide').click()
  assert.equal(await find('#guide').getAttribute('title'),'Return to guide')
  await find('#guide').click()
  await seek(10.6)
  await find('#play').click()
  await page.waitForFunction(()=>window.stopState.waiting)
  await find('#next').click()
  await page.waitForFunction(()=>window.stopState.index===1 && window.stopState.state==='playing')
  await passed('guided-tour')

  await open('continuous')
  assert.equal(await find('#policy').inputValue(),'auto')
  assert.equal(await find('#seek').getAttribute('max'),'15')
  await find('#play').click()
  await find('.avansel-title').waitFor()
  await page.waitForFunction(()=>window.stopState.index===1 && window.stopState.state==='playing')
  await seek(14.5)
  await page.waitForFunction(()=>window.stopState.state==='finished')
  await seek(2)
  await page.waitForFunction(()=>window.stopState.index===0 && window.stopState.state==='paused')
  await passed('continuous')

  await page.setViewportSize({width:320,height:600})
  await open('custom-controls')
  assert.equal(await find('.avansel-controls').count(),0)
  const button = name=>find('[data-walk="'+name+'"]')
  assert.ok(await button('back').isDisabled())
  await button('play').click()
  await page.waitForFunction(()=>document.querySelector('progress').value>0)
  // The street name enters from the right. It should keep its width throughout the pan.
  const label = await find('.avansel-label:visible').evaluate(el=>{
    const {left,right,width,height} = el.getBoundingClientRect()
    return {margin:Math.min(left,innerWidth-right),width,height}
  })
  assert.ok(label.margin>=7 && label.width>100 && label.height<50, JSON.stringify(label))
  await button('play').click()
  await page.waitForFunction(()=>window.stopState.state==='paused')
  await button('next').click()
  await page.waitForFunction(()=>window.stopState.index===1 && window.stopState.state==='playing')
  assert.ok(await button('next').isDisabled())
  await page.setViewportSize({width:760,height:360})
  await button('back').click()
  await page.waitForFunction(()=>window.stopState.index===0 && window.stopState.state==='playing')
  await passed('custom-controls')
  await page.close()
}
