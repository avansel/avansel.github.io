import { strict as assert } from 'node:assert'
import { resolve } from 'node:path'
import { chromium, firefox, webkit } from 'playwright'

const origin = 'https://avansel.github.io'
const demo = '/examples/auto-rotate/'
const serve = route => {
  const url = new URL(route.request().url())
  if (url.origin !== origin) return route.abort()
  if (url.pathname === '/embed') return route.fulfill({contentType:'text/html',
    body:'<!doctype html><iframe style="position:fixed;inset:0;width:100%;height:100%;border:0" src="'+demo+'"></iframe>'})
  return route.fulfill({path:resolve('build_production'+url.pathname+(url.pathname.endsWith('/')?'index.html':''))})
}
const action = (frame, name) => frame.locator('[data-rotate="'+name+'"]')
const state = (frame, name) => frame.locator('.rotation-panel[data-state="'+name+'"]').waitFor({timeout:16000})
const fits = async frame => assert(await frame.locator('.rotation-panel').evaluate(panel => {
  const box = panel.getBoundingClientRect()
  return box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight &&
    panel.scrollWidth <= panel.clientWidth+1 && document.documentElement.scrollWidth <= innerWidth &&
    [...panel.querySelectorAll('button,select')].every(node => {
      const rect = node.getBoundingClientRect()
      return !rect.width || (rect.left >= 0 && rect.right <= innerWidth && rect.height >= 36)
    })
}), 'Controls must fit the screen')

for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch(engine === chromium ? {args:['--enable-unsafe-swiftshader']} :
    engine === firefox && process.platform === 'linux' ?
      {headless:false,firefoxUserPrefs:{'webgl.force-enabled':true}} : {})
  const errors = []
  const open = async options => {
    const page = await browser.newPage(options)
    page.setDefaultTimeout(10000)
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',serve)
    return page
  }
  try {
    const p = await open({viewport:{width:980,height:780},reducedMotion:'no-preference'})
    await p.goto(origin+'/examples/')
    await p.locator('a[href="'+demo+'"]').click()
    await state(p,'waiting')
    await fits(p)
    await state(p,'rotating')
    assert.equal(await p.locator('[data-velocity]').innerText(),'+3.00°/s')
    await action(p,'play').press('Enter')
    await state(p,'paused')
    const yaw = await p.locator('[data-yaw]').innerText()
    await p.waitForTimeout(250)
    assert.equal(await p.locator('[data-yaw]').innerText(),yaw)
    await action(p,'play').click()
    await p.locator('summary').click()
    await fits(p)
    for (const key of ['accelerationEasing','decelerationEasing']) {
      const select = p.locator('[name='+key+']')
      assert.equal(await select.locator('option').count(),13)
      await select.selectOption('linear')
    }
    for (const key of ['delay','accelerationDuration','decelerationDuration','resumeDelay']) {
      const field = p.locator('[name='+key+']')
      await field.fill(key === 'delay' ? '1' : '0.3')
      await field.press('Tab')
    }
    await action(p,'replay').click()
    await state(p,'waiting')
    await state(p,'rotating')
    await p.locator('[data-direction=left]').click()
    await p.locator('[name=speed]').press('ArrowRight')
    await p.waitForFunction(()=>document.querySelector('[data-velocity]').textContent === '-3.50°/s')
    await p.locator('summary').click()
    await p.mouse.move(115,164)
    await p.mouse.down()
    await state(p,'waiting')
    await p.mouse.move(182,164,{steps:5})
    await p.mouse.up()
    await state(p,'rotating')
    await p.locator('summary').click()
    await p.locator('input[type=checkbox]').uncheck()
    await p.locator('summary').click()
    await p.locator('canvas').press('ArrowLeft')
    await state(p,'paused')
    await action(p,'play').click()
    await state(p,'rotating')
    await action(p,'scene').click()
    await state(p,'waiting')
    await state(p,'rotating')
    await action(p,'stop').click()
    await state(p,'disabled')
    await p.waitForTimeout(500)
    assert.equal(await action(p,'play').innerText(),'Start')
    await action(p,'play').click()
    await state(p,'rotating')
    await p.getByRole('link',{name:'View documentation'}).click()
    await p.waitForURL('**/documentation/#auto-rotate')
    assert((await p.locator('body').innerText()).includes('viewer.setAutoRotate(true)'))
    await p.close()
    const mobile = await open({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
    await mobile.goto(origin+'/embed')
    const frame = mobile.frameLocator('iframe')
    await state(frame,'paused')
    assert.equal(await frame.locator('[data-phase]').innerText(),'Reduced motion')
    await action(frame,'play').tap()
    await state(frame,'rotating')
    for (const [width,height] of [[390,844],[844,390],[320,640]]) {
      await mobile.setViewportSize({width,height})
      await fits(frame)
      await frame.locator('summary').tap()
      await fits(frame)
      await frame.locator('summary').tap()
    }
    await frame.locator('canvas').tap({position:{x:75,y:112}})
    await state(frame,'waiting')
    await action(frame,'stop').tap()
    await state(frame,'disabled')
    assert.deepEqual(errors,[])
    console.log(engine.name(),browser.version(),'auto-rotate controls, scene, guide, reduced motion and embedded touch passed')
  } finally { await browser.close() }
}
