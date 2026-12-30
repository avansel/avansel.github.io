import './interface'
import './code'
import './reference'
import { avenue, square, fountain, market, names, route } from './poznan'
import { Avansel } from 'avansel'
import { bindControls } from './controls'
import { gyroDemo, navigationDemo } from './explore'
import { rotationDemo } from './auto-rotate'
import { tweenDemo } from './tweens'
import { mediaDemo } from './media'
import { guidedDemo } from './guided'

function mount(id, setup) {
  const host = document.getElementById(id)
  if (!host) return
  host.classList.add('viewer-host')
  const notice = document.createElement('div')
  notice.className = 'viewer-notice'
  notice.setAttribute('role', 'status')
  notice.textContent = 'Loading scene…'
  host.append(notice)
  let viewer
  try {
    viewer = new Avansel(host)
  } catch (error) {
    notice.textContent = 'This scene requires WebGL. Check hardware acceleration in your browser.'
    return
  }
  const hide = () => { notice.hidden = true }
  viewer.canvas.addEventListener('panoLoad', hide)
  viewer.canvas.addEventListener('panoDetail', hide)
  viewer.canvas.addEventListener('panoError', ({detail}) => {
    notice.hidden = false
    notice.textContent = detail.fatal ? 'Scene could not load. ' : 'Some tiles could not load. '
    const retry = document.createElement('button')
    retry.type = 'button'
    retry.textContent = 'Retry'
    retry.onclick = () => {
      notice.textContent = 'Loading scene…'
      viewer.retry()
    }
    notice.append(retry)
  })
  // Keep embedded examples from trapping page scrolling.
  if (host.classList.contains('doc-pano')) {
    viewer.canvas.addEventListener('wheel', event => {
      if (!event.ctrlKey) event.stopImmediatePropagation()
    },{capture:true,passive:true})
  }
  const modes = host.closest('.fullscreen-example')?.querySelectorAll('[data-mouse-mode]')
  modes?.forEach(button => button.addEventListener('click', () => {
    viewer.setMouseMode(button.dataset.mouseMode)
    modes.forEach(option => option.setAttribute('aria-pressed', String(option === button)))
  }))
  setup(viewer)
  viewer.start()
  if ('IntersectionObserver' in window && !host.closest('.fullscreen-example')) {
    new IntersectionObserver(([entry])=>entry.isIntersecting ? viewer.start() : viewer.stop()).observe(host)
  }
}

for (const demo of ['guided-tour','continuous','custom-controls']) {
  mount('pano-' + demo, viewer => guidedDemo(viewer, demo))
}

const mediaPanel = document.querySelector('[data-media-demo]')
if (mediaPanel) mount('pano-' + mediaPanel.dataset.mediaDemo, viewer => mediaDemo(viewer, mediaPanel))

mount('pano-multires-16-levels', viewer => {
  const levels = Array.from({length:16}, (_,i) => ({ tileSize:512, size:512 * 2**i, fallback:i===0 }))
  const source = () => (s,l,x,y) => `https://tiles.grinev.studio/tile?size=512&total=1024&side=${s}&x=${x}&y=${y}&level=${l}`
  const toolbar = document.querySelector('.zoom-controls')
  const label = toolbar.querySelector('output')
  const scale = () => viewer.canvas.clientHeight * 100 / .9
  const update = () => {
    const target = scale() / viewer.getView().fov
    const index = levels.findIndex(item => item.size >= target)
    const level = index < 0 ? 16 : index + 1
    label.value = 'Level ' + level + ' / 16'
    toolbar.querySelector('[data-zoom="out"]').disabled = viewer.getView().fov >= 130
    toolbar.querySelector('[data-zoom="in"]').disabled = viewer.getView().fov <= scale() / (2 * levels[15].size)
    toolbar.querySelector('[data-zoom="max"]').disabled = level === 16
  }
  toolbar.addEventListener('click', event => {
    const fov = viewer.getView().fov
    switch (event.target.dataset.zoom) {
      case 'in': viewer.setView({fov:fov / 2}); break
      case 'out': viewer.setView({fov:fov * 2}); break
      case 'max': viewer.setView({fov:1.5 * scale() / levels[15].size}); break
      case 'reset': viewer.setView({lat:0,lng:90,fov:70}); break
    }
  })
  viewer.canvas.addEventListener('viewChanged', update)
  viewer.canvas.addEventListener('panoLoad', () => {
    toolbar.hidden = false
    update()
  })
  viewer.multires(levels, source)
})

const levels = [128,256,512,1024,2048].map((size,i)=>({tileSize:512,size,fallback:i===0}))
const source = () => (side,l,x,y) => `/assets/images/poznan/tiles/${l+1}/${side}${y}_${x}.jpg`
function tour(viewer, scenes, options = {}) {
  bindControls(viewer, Object.fromEntries(scenes.map(scene=>[scene.id,scene.view])))
  viewer.setScenes(scenes, options)
}

mount('pano-gyroscope', viewer => gyroDemo(viewer, fountain, avenue))
mount('pano-navigation', viewer => navigationDemo(viewer))
mount('pano-auto-rotate', viewer => rotationDemo(viewer, market, fountain))
mount('pano-tweens', viewer => tweenDemo(viewer, market, avenue))

mount('pano-hover', viewer => {
  const panel = document.querySelector('.hover-panel')
  const toggle = panel.querySelector('[data-hover]')
  const angle = panel.querySelector('[name=angle]')
  const ease = panel.querySelector('[name=smoothing]')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const mouse = matchMedia('(any-hover: hover)')
  let enabled = true
  function update() {
    const active = enabled && !reduced.matches
    toggle.setAttribute('aria-pressed',String(active))
    toggle.disabled = reduced.matches
    angle.disabled = ease.disabled = !active
    panel.querySelector('[data-angle]').textContent = angle.value+'°'
    panel.querySelector('[data-ease]').textContent = ease.value+' s'
    panel.querySelector('[data-hover-hint]').textContent = reduced.matches ?
      'Hover is paused by your reduced motion preference.' : !mouse.matches ?
      'Drag to look around. To try hover, connect a mouse.' : enabled ?
      'Move your mouse without clicking. Drag to look around.' : 'Hover is off. Drag to explore.'
    viewer.setMouseHover({enabled:active,maxAngle:angle.valueAsNumber,smoothing:ease.valueAsNumber})
  }
  toggle.onclick = () => { enabled = !enabled; update() }
  angle.oninput = ease.oninput = update
  reduced.addEventListener('change',update)
  mouse.addEventListener('change',update)
  update()
  tour(viewer, [avenue])
})

mount('pano-home', viewer => {
  viewer.setMouseHover(true)
  const small = viewer.container.clientWidth < 690
  const buttons = document.querySelectorAll('[data-view]')
  buttons.forEach(button => button.addEventListener('click',()=>viewer.goToScene(button.dataset.view)))
  viewer.canvas.addEventListener('sceneChanged',({detail})=>{
    for (const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.view===detail.id))
  })
  tour(viewer, [
    {...square,view:{lat:3,lng:small?171:153,fov:small?66:51}},
    fountain, avenue, {...market,view:{lat:11,lng:115,fov:60}}
  ])
})

mount('pano-sphere', viewer => {
  if (viewer.container.closest('.stage')) bindControls(viewer, {default:avenue.view})
  viewer.setView(avenue.view).sphere(avenue.source,avenue.options)
})
mount('pano-partial', viewer => {
  const draw = async () => {
    const photo = new Image()
    photo.crossOrigin = 'anonymous'
    photo.src = square.source
    await photo.decode()
    const crop = document.createElement('canvas')
    crop.width = photo.width / 2
    crop.height = photo.height / 2
    crop.getContext('2d').drawImage(photo, -photo.width / 4, -photo.height / 4)
    viewer.setView({ lat: 0, lng: 180, fov: 60 })
      .sphere(crop.toDataURL('image/jpeg', 0.95), {
        coverage: {projection: 'sphere', hfov: 180, center: 180, top: 45, bottom: -45},
        minFov: 12
      })
  }
  draw().catch(() => {
    document.querySelector('#pano-partial .viewer-notice').textContent = 'Could not read the sample photograph. Reload to try again.'
  })
})

mount('pano-multires', viewer => {
  const view = {lat:9,lng:28,fov:61}
  if (viewer.container.closest('.stage')) bindControls(viewer, {default:view})
  viewer.setView(view).multires(levels,source,{minFov:12})
})

mount('pano-tour', viewer => {
  const title = document.getElementById('scene-title')
  const order = route.map(scene=>scene.id)
  viewer.canvas.addEventListener('sceneChanged', ({detail}) => {
    title.textContent = (order.indexOf(detail.id)+1) + ' / ' + order.length + '  ' + names[detail.id]
  })
  document.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{
    const index = order.indexOf(viewer.getSceneId())
    if (index<0) return
    const target = order[(index+Number(button.dataset.step)+order.length)%order.length]
    const link = route[index].hotspots.find(h=>h.target===target)
    viewer.goToScene(target,link)
  }))
  tour(viewer, route, {transition:{type:'crossfade',duration:0.6}})
})

function details(viewer, type, items) {
  const panel = document.querySelector('.detail-panel')
  const clear = () => {
    panel.hidden = true
    viewer.container.querySelectorAll('[data-active]').forEach(el=>el.removeAttribute('data-active'))
  }
  panel.querySelector('button').addEventListener('click',clear)
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') clear() })
  viewer.canvas.addEventListener(type+'Click', ({detail})=>{
    const item = items.find(i=>i.id===detail.id)
    if (!item) return
    clear()
    const marker = viewer.container.querySelector('[data-id="'+item.id+'"]')
    marker?.setAttribute('data-active','true')
    panel.querySelector('.detail-index').textContent = type+' 0'+(items.indexOf(item)+1)
    panel.querySelector('h2').textContent = item.label
    panel.querySelector('p').textContent = item.text
    panel.hidden = false
  })
}

mount('pano-hotspots', viewer => {
  const markers = [
    {id:'glass',label:'Glass wing',lat:12,lng:171,text:'Look for the metal grid behind the glass. The two wings frame the entrance to the fountain.'},
    {id:'deck',label:'Walkway',lat:-7,lng:175.5,text:'Follow the wooden boards between the glass wings. The next photograph in the tour was taken on this path.'},
    {id:'pool',label:'Pool',lat:-3,lng:159.5,text:'The low rim curves around the basin. Turn right to follow it to the other side of the walkway.'}
  ]
  details(viewer,'hotspot',markers)
  tour(viewer,[{...square,view:{lat:4,lng:169,fov:viewer.container.clientWidth<640?69:42},hotspots:markers}])
})

mount('pano-polygons', viewer => {
  const areas = [
    {id:'left',label:'Left wing',vertices:[
      {lat:5.4,lng:162.6},{lat:17.6,lng:167.5},{lat:15.9,lng:176.4},{lat:14,lng:178},
      {lat:9.7,lng:178},{lat:1.6,lng:169.1},{lat:-1.8,lng:171.6},{lat:-1.8,lng:170.1}
    ],text:'This outline follows the sloping glass and the narrow support at the base. Drag the view to see the edges stay on the structure.'},
    {id:'right',label:'Right wing',vertices:[
      {lat:13.6,lng:178.7},{lat:10.4,lng:181.7},{lat:4,lng:184.3},
      {lat:-1,lng:183},{lat:-1.9,lng:176.9},{lat:1.6,lng:179.1},{lat:5.9,lng:176.9}
    ],text:'The opposite wing has its own outline and click action. The wooden walkway between the two shapes remains open.'}
  ]
  details(viewer,'polygon',areas)
  tour(viewer,[{...square,view:{lat:7,lng:173.5,fov:viewer.container.clientWidth<640?61:36},polygons:areas}])
})
