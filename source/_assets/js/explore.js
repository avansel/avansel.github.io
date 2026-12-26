import { easings, mapHeading } from 'avansel'
import { bindControls } from './controls'

const panel = selector => document.querySelector('.explore '+selector)
const degrees = value => Math.round(value)%360 + '°'

function display(viewer, scenes) {
  bindControls(viewer, Object.fromEntries(scenes.map(scene=>[scene.id,scene.view])))
  const bearing = panel('[data-bearing]')
  const render = () => {
    const scene = scenes.find(s=>s.id===viewer.getSceneId())
    if (!scene) return
    const {lng,lat} = viewer.getView()
    const text = scene.northLng === undefined
      ? 'Yaw '+degrees(lng)+' · Pitch '+Math.round(lat)+'°'
      : 'Local '+degrees(lng)+' · Heading '+degrees(mapHeading(lng,scene.northLng,0))
    if (bearing.textContent !== text) bearing.textContent = text
  }
  viewer.canvas.addEventListener('viewChanged',render)
  viewer.canvas.addEventListener('sceneChanged',()=>{
    const names = {park:'Park',canyon:'Canyon',bay:'Marina'}
    panel('[data-scene]').textContent = names[viewer.getSceneId()]
    render()
  })
}

export function gyroDemo(viewer,park,canyon) {
  const scenes = [{...park,view:{lng:248,lat:-6,fov:70}},{...canyon,view:{lng:90,lat:0,fov:70}}]
  display(viewer,scenes)
  const toggle = panel('[data-sensor]')
  const center = panel('[data-center]')
  const smoothing = panel('[name=smoothing]')
  const settings = () => ({smoothing:Number(smoothing.value)/1000})
  const status = panel('[data-status]')
  const message = {
    unsupported:'No sensor access. Drag or use the arrow keys to explore.',
    'permission-required':'Tap Enable to request access. You can always drag to look around.',
    disabled:'On a phone, enable motion and turn slowly. Dragging works on any device.',
    requesting:'Check the browser permission prompt.',
    starting:'Waiting for a valid reading…',
    paused:'Motion paused while the viewer is inactive.',
    active:'Turn to look around. Recenter holds this view as your new starting point.',
    denied:'Motion access was denied. Drag to explore or check your browser permissions.',
    error:'No motion data received. Drag to explore or try again on a phone.'
  }
  function observe(state) {
    const on = ['active','starting','paused','requesting'].includes(state)
    toggle.textContent = on ? 'Disable gyroscope' : 'Enable gyroscope'
    toggle.setAttribute('aria-pressed',String(on))
    toggle.disabled = state==='unsupported'
    center.disabled = state!=='active'
    smoothing.disabled = state==='unsupported' || (on && state!=='active')
    status.dataset.state = state
    status.textContent = message[state]
  }
  toggle.onclick = async () => {
    if (toggle.getAttribute('aria-pressed')==='true') {
      viewer.disableGyroscope()
      observe(viewer.getGyroscopeState())
    } else {
      await viewer.enableGyroscope(settings())
      observe(viewer.getGyroscopeState())
    }
  }
  smoothing.onchange = () => {
    if (viewer.getGyroscopeState()==='active') viewer.enableGyroscope(settings())
  }
  center.onclick = () => {
    viewer.recenterGyroscope()
    status.textContent = 'Recentered. Turn your phone to continue.'
  }
  viewer.canvas.addEventListener('gyroscopeChange',e=>observe(e.detail.state))
  observe(viewer.getGyroscopeState())
  panel('[data-switch]').onclick = () => {
    const id = viewer.getSceneId()
    if (id) viewer.goToScene(id==='park'?'canyon':'park')
  }
  viewer.setScenes(scenes)
}

export function navigationDemo(viewer,bay,canyon) {
  const scenes = [
    {...bay,northLng:60,view:{lat:-6,lng:150,fov:74},
      hotspots:[{id:'path',target:'canyon',label:'To canyon',lat:5,lng:150,reverseHotspotId:'return'}]},
    {...canyon,northLng:240,view:{lat:-5,lng:95,fov:74},
      hotspots:[{id:'return',target:'bay',label:'To marina',lat:5,lng:270,reverseHotspotId:'path'}]}
  ]
  display(viewer,scenes)
  const status = panel('[data-status]')
  const next = panel('[data-switch]')
  const arrival = panel('[name=arrival]')
  const effect = panel('[name=effect]')
  const easing = panel('[name=easing]')
  const zoom = panel('[name=zoom]')
  const duration = panel('[name=duration]')
  const incoming = panel('[name=incomingZoom]')
  const compare = panel('[data-static]')
  const speed = panel('[name=speed]')
  const matched = panel('[name=matched]')
  let manual = {out:zoom.value,into:incoming.value}
  let previousMode
  for (const key of Object.keys(easings)) easing.add(new Option(key,key))
  easing.value = ''
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const hints = {
    'walkthrough':'The return marker lands behind you. Turn around to find it.',
    'keep-direction':'Compare the heading before and after. Local angles differ by 180°.',
    'default-view':'Each panorama opens at its own starting angle.',
    custom:'Arrive at 120° with a 55° field of view.'
  }
  function sync() {
    const id = viewer.getSceneId()
    if (!id) return
    const target = id==='bay' ? 'canyon' : 'bay'
    const value = arrival.value
    const walk = effect.value==='walk-in'
    const linked = walk && matched.checked
    const seconds = +duration.value
    const transition = {type:effect.value,duration:seconds}
    if (easing.value) transition.easing = easing.value
    if (linked) transition.speed = +speed.value
    else {
      transition.zoom = +manual.out
      if (walk) transition.incomingZoom = +manual.into
    }
    const settings = {
      navigation:value==='custom'?'default-view':value,
      arrival:value==='custom'?{lat:0,lng:120,fov:55}:undefined,
      transition
    }
    viewer.updateHotspot(id==='bay'?'path':'return',settings)
    next.disabled = false
    next.textContent = id==='bay'?'To canyon':'To marina'
    next.onclick = () => viewer.goToScene(target,settings)
    document.querySelectorAll('[data-walk]').forEach(node=>{ node.hidden = !walk })
    easing.options[0].textContent = walk ? 'Steady walk' : 'Default'
    const out = linked ? Math.min(2,1.15**(+speed.value*seconds/1.2)) : +manual.out
    const into = linked ? 1/out : +manual.into
    zoom.value = out.toFixed(2)
    incoming.value = into.toFixed(2)
    zoom.disabled = linked || (!walk && effect.value!=='fly-in')
    incoming.disabled = linked
    duration.disabled = effect.value==='none'
    speed.disabled = !linked
    panel('[data-time]').textContent = seconds.toFixed(1)+' s'
    panel('[data-rate]').textContent = linked ? (+speed.value).toFixed(2)+'×' : 'Manual'
    panel('[data-zoom]').textContent = out.toFixed(2)+'×'
    panel('[data-incoming]').textContent = into.toFixed(2)+'×'
    incoming.setAttribute('aria-valuetext', (into*100).toFixed(0)+'% of final scale')
    duration.setAttribute('aria-valuetext',seconds+' seconds')
    compare.textContent = !linked && into===1 ? 'Restore motion' : 'Try static'
    status.textContent = reduced.matches ? 'Reduced motion is on. Scene changes are instant.' : hints[value]
  }
  compare.onclick = () => {
    if (!matched.checked && +manual.into===1) {
      matched.checked = previousMode?.linked ?? true
      if (previousMode) manual = previousMode.manual
      previousMode = undefined
    } else {
      previousMode = {linked:matched.checked,manual}
      manual = {out:zoom.value,into:'1'}
      matched.checked = false
    }
    sync()
  }
  matched.onchange = () => {
    if (!matched.checked) manual = {out:zoom.value,into:incoming.value}
    previousMode = undefined
    sync()
  }
  zoom.oninput = () => { manual.out = zoom.value; sync() }
  incoming.oninput = () => { manual.into = incoming.value; sync() }
  for (const field of [arrival,effect,easing,speed,duration]) field.oninput = sync
  reduced.addEventListener('change',sync)
  viewer.canvas.addEventListener('transitionStart',()=>{ status.textContent='Changing scenes…' })
  viewer.canvas.addEventListener('sceneChanged',sync)
  viewer.setScenes(scenes,{navigation:'walkthrough'})
}
