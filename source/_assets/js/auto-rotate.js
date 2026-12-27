import { easings } from 'avansel'
import { bindControls } from './controls'

export function rotationDemo(viewer, market, fountain) {
  const panel = document.querySelector('.rotation-panel')
  const find = selector => panel.querySelector(selector)
  const button = name => find('[data-rotate="' + name + '"]')
  const field = name => find('[name="' + name + '"]')
  const play = button('play'), stop = button('stop')
  const phase = find('[data-phase]'), hint = find('[data-rotate-hint]')
  const yaw = find('[data-yaw]'), velocity = find('[data-velocity]')
  const home = {market:{lat:9,lng:117,fov:68}, fountain:fountain.view}
  const labels = {disabled:'Stopped', waiting:'Waiting', accelerating:'Accelerating',
    rotating:'Rotating', decelerating:'Braking', paused:'Paused'}
  let ready = false, allowed = false
  bindControls(viewer, home)

  function text(element, value) {
    if (element.textContent !== value) element.textContent = value
  }

  function refresh() {
    if (!ready || document.hidden) return
    const {state, enabled, reducedMotion, remainingDelay, velocity: speed} = viewer.getAutoRotate()
    const blocked = reducedMotion && !allowed
    const waiting = state === 'waiting'
    const resume = field('resumeAfterInteraction').checked
    panel.dataset.state = state
    text(phase, blocked && enabled ? 'Reduced motion' : labels[state])
    text(yaw, 'Yaw ' + (Math.round(viewer.getView().lng * 10) % 3600 / 10).toFixed(1) + '°')
    text(velocity, waiting ? remainingDelay.toFixed(1) + ' s' :
      (speed > 0 ? '+' : '') + speed.toFixed(2) + '°/s')
    text(play, blocked || !enabled ? 'Start' : state === 'paused' ? 'Resume' : 'Pause')
    play.disabled = false
    stop.disabled = !enabled
    text(hint, blocked ? 'Reduced motion is on. Choose Start to allow rotation in this demo.' :
      !enabled ? 'Choose Start to rotate again.' :
      state === 'paused' ? 'Choose Resume to continue from this view.' :
      resume ? 'Drag to look around. Rotation resumes after ' + field('resumeDelay').value + ' s of inactivity.' :
        'Drag to take control. Choose Resume when you are ready.')
  }

  play.onclick = () => {
    const {enabled, state, reducedMotion} = viewer.getAutoRotate()
    if (reducedMotion && !allowed) {
      allowed = true
      viewer.setAutoRotate({allowReducedMotion:true}).startAutoRotate()
    } else if (!enabled) viewer.startAutoRotate()
    else if (state === 'paused') viewer.resumeAutoRotate()
    else viewer.pauseAutoRotate()
    refresh()
  }
  stop.onclick = () => { viewer.stopAutoRotate(); refresh() }
  button('scene').onclick = () => {
    ready = false
    play.disabled = stop.disabled = button('scene').disabled = true
    text(phase, 'Loading')
    viewer.goToScene(viewer.getSceneId() === 'market' ? 'fountain' : 'market')
  }
  button('replay').onclick = () => {
    viewer.pauseAutoRotate().stopAutoRotate().setAutoRotate(true)
    refresh()
  }
  const directions = panel.querySelectorAll('[data-direction]')
  directions.forEach(choice => choice.onclick = () => {
    viewer.setAutoRotate({direction:choice.dataset.direction})
    directions.forEach(el => el.setAttribute('aria-pressed',String(el === choice)))
    refresh()
  })
  for (const [key, initial] of [['accelerationEasing','easeInOutCubic'],['decelerationEasing','easeOutCubic']]) {
    for (const name of Object.keys(easings)) field(key).add(new Option(name,name))
    field(key).value = initial
  }
  panel.querySelectorAll('[name]').forEach(input => {
    input.addEventListener(input.type === 'range' ? 'input' : 'change', () => {
      if (input.type === 'number' && (!input.validity.valid || !Number.isFinite(input.valueAsNumber))) {
        input.value = input.defaultValue
      }
      const value = input.type === 'checkbox' ? input.checked :
        input.tagName === 'SELECT' ? input.value : input.valueAsNumber
      viewer.setAutoRotate({[input.name]:value})
      if (input.name === 'speed') text(find('[data-speed-setting]'), value + '°/s')
      if (input.name === 'resumeAfterInteraction') field('resumeDelay').disabled = !value
      if (input.type === 'number') input.defaultValue = input.value
      refresh()
    })
  })
  button('scene').disabled = true
  viewer.canvas.addEventListener('panoLoad', () => {
    ready = true
    button('scene').disabled = false
    refresh()
  })
  viewer.canvas.addEventListener('panoError', ({detail}) => {
    if (!detail.fatal) return
    ready = false
    text(phase, 'Load failed')
    text(hint, 'Use Retry in the panorama to try again.')
  })
  // Sample the readout only. The Viewer owns timing, integration and rendering.
  let meter = setInterval(refresh,100)
  window.addEventListener('pagehide', () => clearInterval(meter))
  window.addEventListener('pageshow', e => { if (e.persisted) meter = setInterval(refresh,100) })
  viewer.setAutoRotate(true).setScenes([market, fountain].map(scene => ({...scene, view:home[scene.id]})))
}
