import { easings, mapHeading } from 'avansel'
import { bindControls } from './controls'

const panel = selector => document.querySelector('.explore '+selector)
const degrees = value => Math.round(value)%360 + '°'

function display(viewer, scenes) {
  bindControls(viewer, Object.fromEntries(scenes.map(scene=>[scene.id,scene.view])))
  const render = () => {
    const scene = scenes.find(s=>s.id===viewer.getSceneId())
    if (!scene) return
    const {lng,lat} = viewer.getView()
    panel('[data-bearing]').textContent = scene.northLng === undefined
      ? 'Yaw '+degrees(lng)+' · Pitch '+Math.round(lat)+'°'
      : 'Local '+degrees(lng)+' · Heading '+degrees(mapHeading(lng,scene.northLng,0))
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
    status.dataset.state = state
    status.textContent = message[state]
  }
  toggle.onclick = async () => {
    if (toggle.getAttribute('aria-pressed')==='true') {
      viewer.disableGyroscope()
      observe(viewer.getGyroscopeState())
    } else {
      await viewer.enableGyroscope()
      observe(viewer.getGyroscopeState())
    }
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
  for (const key of Object.keys(easings)) easing.add(new Option(key,key))
  easing.value = 'easeInOutCubic'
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
    const settings = {
      navigation:value==='custom'?'default-view':value,
      arrival:value==='custom'?{lat:0,lng:120,fov:55}:undefined,
      transition:{type:effect.value,zoom:+zoom.value,duration:+duration.value,easing:easing.value}
    }
    viewer.updateHotspot(id==='bay'?'path':'return',settings)
    next.disabled = false
    next.textContent = id==='bay'?'To canyon':'To marina'
    next.onclick = () => viewer.goToScene(target,settings)
    panel('[data-time]').textContent = (+duration.value).toFixed(1)+' s'
    panel('[data-zoom]').textContent = (+zoom.value).toFixed(2)+'×'
    zoom.disabled = !['walk-in','fly-in'].includes(effect.value)
    status.textContent = reduced.matches ? 'Reduced motion is on. Scene changes are instant.' : hints[value]
  }
  for (const field of [arrival,effect,easing,zoom,duration]) field.oninput = sync
  reduced.addEventListener('change',sync)
  viewer.canvas.addEventListener('transitionStart',()=>{ status.textContent='Changing scenes…' })
  viewer.canvas.addEventListener('sceneChanged',sync)
  viewer.setScenes(scenes,{navigation:'walkthrough'})
}
