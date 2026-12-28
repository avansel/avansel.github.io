import { easings } from 'avansel'
import { bindControls } from './controls'

export function tweenDemo(viewer, market, avenue) {
  const panel = document.querySelector('.motion-panel')
  const fieldset = panel.querySelector('fieldset')
  const status = panel.querySelector('[role=status]')
  const label = document.querySelector('.motion-label')
  const bar = panel.querySelector('.motion-track div')
  const speed = panel.querySelector('[data-speed]')
  const blend = panel.querySelector('[data-blend]')
  const angles = panel.querySelector('[data-angles]')
  const button = action => panel.querySelector('[data-motion="' + action + '"]')
  const select = name => panel.querySelector('[name="' + name + '"]')
  const duration = select('duration')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  for (const name of Object.keys(easings)) select('easing').add(new Option(name, name))
  select('easing').value = 'easeInOutCubic'
  if (reduce.matches) duration.value = '0'

  const starts = {market:{lat:-12, lng:350, fov:82}, avenue:{lat:-8, lng:78, fov:82}}
  const ends = {market:{lat:2, lng:12, fov:58}, avenue:{lat:6, lng:100, fov:58}}
  const home = () => starts[viewer.getSceneId()]
  const finish = () => ends[viewer.getSceneId()]
  bindControls(viewer, starts)
  let point, marker, badge, velocity, fraction
  const jobs = new Map()
  const reverse = new Set()
  const active = () => [...jobs.values()].filter(h => h.state === 'running' || h.state === 'paused')

  function sync(message) {
    const list = active()
    const paused = list.some(h => h.state === 'paused')
    button('pause').disabled = button('cancel').disabled = !list.length
    button('pause').textContent = paused ? 'Resume' : 'Pause'
    button('play').textContent = list.length ? 'Retarget' : 'Play'
    if (status.textContent !== message) status.textContent = message
  }
  function cancel() {
    for (const handle of jobs.values()) handle.cancel()
    jobs.clear()
    sync('Cancelled at the current values.')
  }
  function movePoint(position) {
    marker = position
    viewer.updateHotspot('pin', position)
  }
  function stylePoint({opacity, scale}) {
    point.style.opacity = opacity
    point.style.transform = 'translate(-50%, -50%) scale(' + scale + ')'
    point.dataset.scale = scale
  }
  function moveLabel(value) {
    badge = value
    label.hidden = false
    label.style.left = value.x + '%'
    label.style.top = value.y + '%'
    label.style.opacity = value.opacity
  }
  function setSpeed(n) {
    velocity = n
    speed.textContent = n.toFixed(2) + '°/s'
  }
  function setBlend(n) {
    fraction = n
    blend.textContent = 'Blend ' + Math.round(n * 100) + '%'
    bar.style.transform = 'scaleX(' + n + ')'
  }
  const pinStart = () => ({lat:home().lat + 4, lng:home().lng + 5})
  const pinEnd = () => ({lat:finish().lat - 3, lng:home().lng + 17})
  const dim = {opacity:.75, scale:1}, bright = {opacity:1, scale:1.2}
  const left = {x:25,y:25,opacity:.7}, right = {x:75,y:32,opacity:1}
  function reset() {
    cancel()
    reverse.clear()
    viewer.setView(home())
    movePoint(pinStart())
    stylePoint(dim)
    moveLabel(left)
    setSpeed(0)
    setBlend(0)
    sync(reduce.matches ? 'Reduced motion · Instant by default.' : 'Play again to reverse. Drag to take over the camera.')
  }
  function play(target) {
    const timing = {duration:Number(duration.value), easing:select('easing').value}
    const selected = name => target === 'all' || target === name
    function destination(key, start, end) {
      if (reverse.delete(key)) return start
      reverse.add(key)
      return end
    }
    // Completion and cancellation may run synchronously, including during replacement.
    const after = () => queueMicrotask(() => {
      if (!jobs.size) return
      const interrupted = jobs.get('camera')?.state === 'cancelled'
      if (!active().length) sync(interrupted ? 'Camera interrupted.' : 'Complete. Play again to reverse.')
      else if (interrupted) sync('Camera interrupted. Other channels stay independent.')
    })
    const options = {...timing, onComplete:after, onCancel:after}
    function tween(owner, key, from, start, end, update) {
      const to = destination(key, start, end)
      jobs.set(key, viewer.animate(owner, key, {...options, from, to, update}))
    }
    // Retargeting starts a new run. Clear finished history from earlier runs.
    for (const [key, h] of jobs) {
      if (h.state === 'paused') h.resume()
      if (h.state !== 'running') jobs.delete(key)
    }
    if (selected('camera')) {
      const to = destination('camera', home(), finish())
      jobs.set('camera', viewer.animateView(to, options))
    }
    if (selected('point')) {
      tween(point, 'position', marker, pinStart(), pinEnd(), movePoint)
      const appearance = {opacity:Number(point.style.opacity), scale:Number(point.dataset.scale)}
      tween(point, 'appearance', appearance, dim, bright, stylePoint)
    }
    if (selected('label')) tween(label, 'label', badge, left, right, moveLabel)
    if (selected('speed')) tween(speed, 'speed', velocity, 0, 3, setSpeed)
    if (selected('blend')) tween(bar, 'blend', fraction, 0, 1, setBlend)
    sync(selected('camera') ? 'Playing · Drag or zoom to interrupt the camera.' : 'Playing')
  }

  button('play').onclick = () => play(select('target').value)
  button('pause').onclick = () => {
    const paused = active().some(h => h.state === 'paused')
    for (const h of active()) paused ? h.resume() : h.pause()
    sync(paused ? 'Playing' : 'Paused')
  }
  button('cancel').onclick = cancel
  button('reset').onclick = reset
  button('scene').onclick = () => {
    cancel()
    fieldset.disabled = true
    sync('Loading panorama…')
    viewer.goToScene(viewer.getSceneId() === 'market' ? 'avenue' : 'market')
  }
  reduce.addEventListener('change', () => {
    if (!reduce.matches) return
    cancel()
    duration.value = '0'
    sync('Reduced motion · Instant by default.')
  })
  viewer.canvas.addEventListener('viewChanged', () => {
    const {lng, lat, fov} = viewer.getView()
    angles.textContent = 'Yaw ' + (Math.round(lng) % 360) + '° · Pitch ' + lat.toFixed(0) + '° · FOV ' + fov.toFixed(0) + '°'
  })
  viewer.canvas.addEventListener('hotspotClick', () => {
    if (!fieldset.disabled) play('point')
  })
  viewer.canvas.addEventListener('panoError', () => {
    fieldset.disabled = !viewer.getSceneId()
    sync('Could not load the scene. Use Retry in the panorama.')
  })
  viewer.canvas.addEventListener('panoLoad', () => {
    viewer.addHotspot({id:'pin', label:'Move me', ...pinStart()})
    point = viewer.container.querySelector('[data-id="pin"]')
    fieldset.disabled = false
    reset()
  })
  viewer.setScenes([{...market,view:starts.market}, {...avenue,view:starts.avenue}])
}
