import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium, firefox, webkit } from 'playwright'

// Serve production bytes locally, including the absolute imports in the copyable snippet.
const { version } = JSON.parse(readFileSync('node_modules/avansel/package.json','utf8'))
const origin = 'https://avansel.github.io'
const route = async (request, snippet) => {
  const url = new URL(request.request().url())
  if (url.origin !== origin) return request.abort()
  if (url.pathname === '/sample') return request.fulfill({contentType:'text/html',body:snippet})
  if (url.pathname === '/embed') return request.fulfill({contentType:'text/html',
    body:'<!doctype html><iframe style="position:fixed;inset:0;width:100%;height:100%;border:0" src="/examples/tweens/"></iframe>'})
  const path = url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '')
  return request.fulfill({path:resolve('build_production' + path)})
}

const read = frame => frame.evaluate(() => {
  const find = selector => document.querySelector(selector)
  const point = find('.avansel-hotspot')
  const label = find('.motion-label')
  return {
    view:find('[data-angles]').textContent, speed:find('[data-speed]').textContent,
    blend:find('[data-blend]').textContent, bar:find('.motion-track div').style.transform,
    x:label.style.left, y:label.style.top, opacity:Number(label.style.opacity),
    pin:[point.style.left, point.style.top], scale:Number(point.dataset.scale),
    pinOpacity:Number(point.style.opacity), visible:!point.hidden
  }
})
const action = (frame,name) => frame.locator('[data-motion="' + name + '"]')
const ready = frame => frame.waitForFunction(() => document.querySelector('fieldset')?.disabled === false)
const complete = frame => frame.waitForFunction(() => document.querySelector('.motion-panel p').textContent.startsWith('Complete'))
const moving = frame => frame.waitForFunction(() => parseFloat(document.querySelector('[data-speed]').textContent) > .15)
const layout = async frame => {
  const ok = await frame.evaluate(() => {
    const bounds = selector => document.querySelector(selector).getBoundingClientRect()
    const panel = bounds('.motion-panel'), pin = bounds('.avansel-hotspot')
    return panel.left >= 0 && panel.right <= innerWidth && panel.bottom <= innerHeight &&
      pin.bottom < panel.top && document.documentElement.scrollWidth <= innerWidth &&
      [...document.querySelectorAll('.motion-panel button,select')].every(el => {
        const box = el.getBoundingClientRect()
        return box.left >= 0 && box.right <= innerWidth && box.height >= 36
      })
  })
  assert(ok, 'The controls must fit the viewport and leave the hotspot visible')
}

for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch(engine === chromium ? {args:['--enable-unsafe-swiftshader']} :
    engine === firefox && process.platform === 'linux' ?
      {headless:false,firefoxUserPrefs:{'webgl.force-enabled':true}} : {})
  const log = message => console.log(engine.name(), browser.version(), message)
  let snippet
  const errors = []
  const open = async options => {
    const page = await browser.newPage(options)
    page.setDefaultTimeout(15000)
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', r => route(r, snippet))
    return page
  }
  try {
    const page = await open({viewport:{width:960,height:700},reducedMotion:'no-preference'})
    await page.goto(origin + '/examples/')
    await page.locator('a[href="/examples/tweens/"]').click()
    await ready(page)
    await layout(page)
    const click = name => action(page,name).click()
    const select = (name, value) => page.locator('select[name=' + name + ']').selectOption(value)
    assert.equal(await page.locator('select[name=easing] option').count(),13)
    assert.equal(await page.getByRole('group',{name:'Animation controls'}).count(),1)
    const start = await read(page)
    assert.equal(start.view, 'Yaw 350° · Pitch -12° · FOV 82°')
    if (await page.evaluate(() => matchMedia('(any-pointer: fine)').matches)) {
      const modes = page.getByRole('group', {name:'Mouse mode'})
      const selected = () => modes.locator('[aria-pressed=true]').getAttribute('data-mouse-mode')
      assert.equal(await selected(), 'inertia')
      await page.evaluate(() => {
        window.coasts = []
        document.querySelector('canvas').addEventListener('dragRelease', e => coasts.push(e.detail.speed))
      })
      for (const mode of ['classic','inertia']) {
        await modes.locator('[data-mouse-mode="'+mode+'"]').click()
        assert.equal(await selected(), mode)
        const canvas = page.locator('canvas')
        await canvas.hover({position:{x:100,y:230}})
        await page.mouse.down()
        try {
          // Give WebKit a chance to deliver a drag frame before releasing capture.
          await page.mouse.move(155,230,{steps:4})
          await page.waitForFunction(initial => document.querySelector('[data-angles]').textContent !== initial, start.view)
          await page.mouse.move(205,230,{steps:3})
        } finally {
          await page.mouse.up()
        }
        await page.waitForFunction(initial => document.querySelector('[data-angles]').textContent !== initial, start.view)
        const coasts = await page.evaluate(() => window.coasts)
        assert.equal(coasts.length,mode === 'classic' ? 0 : 1)
        await click('reset')
        await page.waitForFunction(initial => document.querySelector('[data-angles]').textContent === initial, start.view)
      }
      log('classic and inertial mouse controls passed')
    }
    await select('duration', '6')
    await action(page,'play').focus()
    await page.keyboard.press('Enter')
    await moving(page)
    await click('pause')
    const paused = await read(page)
    await page.waitForTimeout(220)
    assert.deepEqual(await read(page),paused)
    assert.notEqual(paused.view,start.view)
    assert.notDeepEqual(paused.pin,start.pin)
    assert(paused.scale > 1 && paused.scale < 1.2 && paused.pinOpacity > .75 && paused.pinOpacity < 1)
    assert(paused.x !== start.x && paused.y !== start.y && paused.opacity > .7)
    assert(paused.bar !== start.bar && paused.speed !== start.speed)
    await click('pause')
    await page.waitForFunction(speed => document.querySelector('[data-speed]').textContent !== speed, paused.speed)
    await click('play')
    await click('cancel')
    const cancelled = await read(page)
    await page.waitForTimeout(180)
    assert.deepEqual(await read(page),cancelled)
    log('keyboard play, independent channels, pause, resume, retarget and cancel passed')

    await click('reset')
    await select('duration','1')
    await select('easing','easeOutSine')
    await click('play')
    await complete(page)
    const end = await read(page)
    assert.equal(end.view,'Yaw 12° · Pitch 2° · FOV 58°')
    assert.deepEqual([end.speed,end.blend,end.x,end.y,end.opacity,end.pinOpacity,end.scale,end.visible],
      ['3.00°/s','Blend 100%','75%','32%',1,1,1.2,true])
    await layout(page)
    for (const [target,fields] of Object.entries({
      camera:['view'], point:['scale','pinOpacity'], label:['x','y','opacity'],
      speed:['speed'], blend:['blend','bar']
    })) {
      await click('reset')
      await select('target',target)
      await click('play')
      await complete(page)
      const state = await read(page)
      for (const key of ['view','scale','pinOpacity','x','y','opacity','speed','blend','bar'])
        assert.equal(state[key], fields.includes(key) ? end[key] : start[key], target + ' ' + key)
      if (target === 'point') assert.notDeepEqual(state.pin,start.pin)
    }
    log('seam, pitch, FOV, hotspot, screen label, velocity and blend in isolation passed')

    await click('reset')
    await select('duration','6')
    await select('target','all')
    await click('play')
    await moving(page)
    // Wait for the visible result of the deferred cancellation callback.
    const interrupted = () => page.waitForFunction(() =>
      document.querySelector('.motion-panel p').textContent.startsWith('Camera interrupted'))
    await page.mouse.move(130,180)
    await page.mouse.down()
    await page.mouse.move(205,208,{steps:4})
    await page.mouse.up()
    await interrupted()
    const afterDrag = await read(page)
    await page.waitForFunction(speed => parseFloat(document.querySelector('[data-speed]').textContent) > speed,
      parseFloat(afterDrag.speed))
    await click('reset')
    await click('play')
    await page.mouse.move(120,190)
    await page.mouse.wheel(0,-150)
    await interrupted()
    await click('play')
    await page.locator('canvas').focus()
    await page.keyboard.press('ArrowLeft')
    await interrupted()
    await click('play')
    await click('scene')
    await ready(page)
    const canyon = await read(page)
    assert.equal(canyon.view,'Yaw 78° · Pitch -8° · FOV 82°')
    assert.equal(canyon.speed,'0.00°/s')
    assert.equal(await page.locator('.avansel-hotspot').count(),1)
    log('drag, wheel, keyboard interruption and scene replacement passed')

    await page.getByRole('link',{name:'View documentation'}).click()
    await page.waitForURL(origin + '/documentation/#tweens')
    const code = page.locator('pre code').filter({hasText:'Animate a camera and a hotspot'})
    snippet = await code.textContent()
    assert(snippet.includes('avansel-'+version+'/avansel.js'))
    assert.equal(await code.locator('xpath=../..').getByRole('button',{name:'Copy code'}).count(),1)
    await page.goto(origin + '/sample')
    await page.getByRole('button',{name:'Play', exact:true}).click()
    await page.waitForFunction(()=>document.querySelector('.avansel-hotspot')?.style.left)
    await page.getByRole('button',{name:'Cancel'}).click()
    await page.close()
    log('documentation link and standalone HTML copied from the built reference passed')

    const touch = await open({hasTouch:true, viewport:{width:390,height:844}, reducedMotion:'reduce'})
    await touch.goto(origin + '/embed')
    await touch.waitForSelector('iframe')
    const frame = touch.frames().find(f => f !== touch.mainFrame())
    await ready(frame)
    assert.equal(await frame.locator('[name=duration]').inputValue(),'0')
    await action(frame,'play').tap()
    await complete(frame)
    assert.equal((await read(frame)).speed,'3.00°/s')
    await layout(frame)
    await frame.getByRole('button',{name:'Move me'}).tap()
    assert.equal((await read(frame)).scale,1)
    for (const [width,height] of [[390,844],[844,390],[568,320],[375,667]]) {
      await touch.setViewportSize({width,height})
      await frame.waitForFunction(w => document.querySelector('canvas').clientWidth===w,width)
      await action(frame,'reset').tap()
      await layout(frame)
      await frame.locator('[name=duration]').selectOption('6')
      await action(frame,'play').tap()
      await moving(frame)
      await touch.touchscreen.tap(32,115)
      await frame.waitForFunction(()=>document.querySelector('.motion-panel p').textContent.includes('interrupted'))
      await action(frame,'cancel').tap()
    }
    assert.deepEqual(errors,[])
    log('embedded touch, both orientations, layout, reduced motion and opt-in passed')
  } catch (error) {
    console.error(engine.name(), error, errors)
    process.exitCode = 1
  } finally { await browser.close() }
}
