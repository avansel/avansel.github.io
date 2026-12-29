<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>API playground · Avansel Viewer 0.11.0</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#0a192b;color:#eef6ff;font:15px system-ui}
header,nav,section{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
header{justify-content:space-between;padding:18px 22px;border-bottom:1px solid #30445d}
a{color:#96eee1;text-decoration:none}a:hover{text-decoration:underline}
h1{font-size:19px;margin:0;letter-spacing:-.5px}
main{display:grid;grid-template-columns:minmax(0,1fr) minmax(310px,360px);height:calc(100dvh - 65px)}
#view{min-height:280px;overflow:hidden;position:relative;background:#102740}
#view canvas{display:block}
aside{overflow:auto;padding:10px 17px 24px}
h2{font-size:13px;color:#abc4de;width:100%;margin:11px 0 3px}
button{padding:8px 11px;min-height:38px;border-radius:10px;cursor:pointer;color:white;background:#183550;border:1px solid #34506b;font:600 13px system-ui}
button:hover{background:#305571}
button[aria-pressed=true],.avansel-hotspot{background:#8af2d7;color:#132630;border-color:#8af2d7}
:focus-visible{outline:3px solid #fbcc81;outline-offset:2px}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.5 monospace;margin:0;padding:9px 0}
#events{max-height:28vh;overflow:auto;color:#aec8e8}
#result{color:#8af2d7;min-height:52px}
#log{border-bottom:1px solid #30445d;padding:6px 0}
small{color:#aac4dc}
@media(max-width:740px){
  main{display:block;height:auto}#view{height:44dvh}header{padding:12px}h1{order:-1;font-size:16px}
  aside{overflow:visible}#events{max-height:135px}
}
</style>
<header><a href="https://avansel.github.io/examples/">‹ Examples</a>
<h1>API playground <small>0.11.0</small></h1>
<a href="https://avansel.github.io/api/#sample">Copy source</a></header>
<main>
  <div id="view"></div>
  <aside>
    <nav aria-label="Event log"><strong>Canvas events</strong><button id="clear">Clear</button></nav>
    <div id="log"><pre id="events" tabindex="0"></pre></div>
    <pre id="result" role="status"></pre>
    <section id="commands"></section>
  </aside>
</main>
<script type="module">
import { Avansel, Tweens, easings, mapHeading, resolveArrival } from 'https://avansel.github.io/assets/build/avansel-0.11.0/avansel.js'

const $ = id => document.getElementById(id)
const host = $('view')
const ui = $('commands')
const images = 'https://avansel.github.io/assets/images/poznan/'
/** @type {import('avansel').SceneSpec[]} */
const scenes = [
    { id:'square', type:'sphere', source:images+'square.jpg', northLng:83.1,
      view:{lat:6,lng:174,fov:70},
      hotspots:[{id:'path', label:'Fontanna Wolności', target:'fountain',
        lat:-2.38, lng:173.12, reverseHotspotId:'return'}] },
    { id:'fountain', type:'sphere', source:images+'fountain.jpg', northLng:123.1,
      view:{lat:9,lng:223,fov:88},
      hotspots:[{id:'return', label:'Plac Wolności', target:'square',
        lat:-5.01, lng:33.08, reverseHotspotId:'path'}] }
]
/** @type {import('avansel').TourOptions} */
const defaults = {navigation:'walkthrough',transition:{type:'walk-in',duration:0.9}}
const target = {}
let viewer, events, job, log = []
function show(value) {
  $('result').textContent = typeof value==='string'?value:JSON.stringify(value)
}
function record(event) {
  const {type,detail:payload}=event
  let detail=payload
  if (type==='panoClick') detail={x:detail.clientX,y:detail.clientY}
  if (type==='panoError') detail={fatal:detail.fatal,requestId:detail.requestId}
  const line = type+' '+(detail?JSON.stringify(detail):'')
  log.unshift(line)
  log.length = Math.min(20,log.length)
  $('events').textContent = log.join('\n')
}
$('clear').onclick = () => {log=[]; $('events').textContent=''}
function mount() {
  events?.abort()
  viewer?.destroy()
  viewer = new Avansel(host)
  events = new AbortController()
  for (const type of ['panoLoad','panoDetail','panoError','panoClick','sceneChanged',
    'viewChanged','cameraMove','fovChanged','dragRelease','hotspotClick','polygonClick',
    'gyroscopeChange','transitionStart','transitionEnd','transitionCancel']) {
    viewer.canvas.addEventListener(type,record,{signal:events.signal})
  }
  viewer.canvas.tabIndex=0
  viewer.canvas.setAttribute('aria-label','Drag or use left and right arrows to turn')
  viewer.canvas.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      viewer.setView({lng:viewer.getView().lng+(e.key==='ArrowLeft'?-10:10)})
    }
  }
  viewer.setScenes(scenes,defaults).start()
  modes('inertia')
  show('Drag, zoom or tap the panorama. Newest events appear first.')
}
function heading(title) {
  const node = document.createElement('h2')
  node.textContent=title
  ui.append(node)
}
function button(label,callback) {
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=async()=>{
    try {
      if(!viewer && label!=='Rebuild') return show('Choose Rebuild to create a new viewer.')
      const result=await callback()
      if(result!==undefined && result!==viewer) show(result)
    } catch(error) { show(error.message) }
  }
  ui.append(b)
  return b
}
function modes(id) {
  viewer.setMouseMode(id)
  for(const button of ui.querySelectorAll('[data-mouse-mode]'))
    button.setAttribute('aria-pressed',String(button.getAttribute('data-mouse-mode')===id))
}
heading('Camera and input')
button('Classic',()=>modes('classic')).dataset.mouseMode='classic'
button('Inertia',()=>modes('inertia')).dataset.mouseMode='inertia'
button('Direct',()=>viewer.withTween(false))
button('Smooth',()=>viewer.withTween(true))
button('Inspect',()=>({scene:viewer.getSceneId(),...viewer.getView(),width:viewer.container.clientWidth}))
button('Reset',()=>viewer.setView({lat:0,lng:90,fov:70}))
button('Project center',()=>{
  const r=viewer.canvas.getBoundingClientRect()
  const d=viewer.screenToView(r.left+r.width/2,r.top+r.height/2)
  return {...d,...viewer.viewToScreen(d)}
})
heading('Scenes and transitions')
button('Walk',()=>viewer.goToScene(viewer.getSceneId()==='square'?'fountain':'square'))
button('Keep heading',()=>viewer.goToScene(viewer.getSceneId()==='square'?'fountain':'square',
  {navigation:'keep-direction',transition:'fly-in'}))
button('Predict',()=>{
  const i=viewer.getSceneId()==='fountain'?1:0
  const view=viewer.getView()
  return {lng:mapHeading(view.lng,scenes[i].northLng,scenes[1-i].northLng),
    walk:resolveArrival(scenes[i],scenes[1-i],view,defaults)}
})
button('Sphere',()=>viewer.sphere(scenes[0].source))
button('Tiles',()=>viewer.multires([{size:128,tileSize:512}],
  ()=>side=>images+'tiles/1/'+side+'0_0.jpg'))
button('Reload tour',()=>viewer.setScenes(scenes,defaults))
heading('Markers and regions')
button('Add',()=>{
  viewer.setView({lng:90,lat:0,fov:75})
    .removeHotspot('pin').removePolygon('area')
    .addHotspot({id:'pin',label:'Pin',lng:90,lat:20})
    .addPolygon({id:'area',label:'Region',vertices:[{lng:82,lat:-6},{lng:98,lat:-6},{lng:90,lat:-24}]})
})
button('Edit',()=>viewer.updateHotspot('pin',{label:'Moved',lng:100})
  .updatePolygon('area',{label:'Updated',vertices:[{lng:89,lat:-10},{lng:103,lat:-10},{lng:96,lat:-26}]}))
button('Remove',()=>viewer.removeHotspot('pin').removePolygon('area'))
heading('Autoplay and sensors')
button('Rotate',()=>viewer.setAutoRotate({speed:6}).startAutoRotate())
button('Pause',()=>viewer.pauseAutoRotate())
button('Resume',()=>viewer.resumeAutoRotate())
button('Brake',()=>viewer.stopAutoRotate())
button('Status',()=>viewer.getAutoRotate())
button('Enable gyro',async()=>await viewer.enableGyroscope())
button('Recenter',()=>viewer.recenterGyroscope())
button('Disable gyro',()=>viewer.disableGyroscope())
button('Gyro state',()=>viewer.getGyroscopeState())
heading('Tweens')
button('Pan',()=>{job=viewer.animateView({lng:viewer.getView().lng+90},{duration:3,easing:'easeInOutSine'})})
button('Counter',()=>{
  job=viewer.animate(target,'counter',{from:0,to:100,duration:4,easing:easings.easeOutQuad,update:n=>show(n.toFixed(1))})
})
button('Hold',()=>job?.pause())
button('Continue',()=>job?.resume())
button('Cancel',()=>{job?.cancel();viewer.cancelAnimations(target);return job?.state})
button('Step clock',()=>{
  const clock=new Tweens()
  clock.start(target,'manual',{from:10,to:50,duration:1,update:show})
  clock.tick(.5)
  clock.cancel(target,'manual')
})
heading('Lifecycle and recovery')
button('Stop',()=>viewer.stop())
button('Render once',()=>viewer.render())
button('Start',()=>viewer.start())
button('Test error',()=>viewer.sphere('data:image/jpeg;base64,AA=='))
button('Retry',()=>viewer.retry())
button('Destroy',()=>{
  events.abort()
  viewer.destroy()
  viewer=null
  show('Disposed. Choose Rebuild to start again.')
})
button('Rebuild',mount)
try {mount()} catch(error) {show('WebGL required. '+error.message)}
</script>
</html>
