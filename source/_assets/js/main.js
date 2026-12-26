import './interface'
import './code'
import './reference'
import { Avansel } from 'avansel'
import { bindControls } from './controls'
import { gyroDemo, navigationDemo } from './explore'
import { rotationDemo } from './auto-rotate'
import { tweenDemo } from './tweens'

function mount(id, setup) {
  const host = document.getElementById(id)
  if (!host) return
  host.classList.add('viewer-host')
  const notice = document.createElement('div')
  notice.className = 'viewer-notice'
  notice.setAttribute('role', 'status')
  notice.textContent = 'Loading panorama…'
  host.append(notice)
  let viewer
  try {
    viewer = new Avansel(host)
  } catch (error) {
    notice.textContent = 'This panorama requires WebGL. Check hardware acceleration in your browser.'
    return
  }
  const hide = () => { notice.hidden = true }
  viewer.canvas.addEventListener('panoLoad', hide)
  viewer.canvas.addEventListener('panoDetail', hide)
  viewer.canvas.addEventListener('panoError', ({detail}) => {
    notice.hidden = false
    notice.textContent = detail.fatal ? 'Panorama could not load. ' : 'Some tiles could not load. '
    const retry = document.createElement('button')
    retry.type = 'button'
    retry.textContent = 'Retry'
    retry.onclick = () => {
      notice.textContent = 'Loading panorama…'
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

const levels = [
  {tileSize:374,size:374,fallback:true},
  ...[749,1498,2996,5992].map(size=>({tileSize:512,size}))
]
const source = () => (side,l,x,y) => `/assets/images/multires-1/${l+1}/${side}${y}_${x}.jpg`
const bay = {id:'bay', type:'multires', levels, source}
const canyon = {id:'canyon',type:'sphere',source:'/assets/images/pano.jpg'}
const park = {id:'park',type:'sphere',source:'/assets/images/park.jpg'}
const front = {lat:0,lng:90,fov:70}
const river = [
  {lat:-11,lng:65},{lat:-5,lng:87},{lat:-3.5,lng:101},
  {lat:-6,lng:98},{lat:-8,lng:103},{lat:-11,lng:96}
]
function tour(viewer, scenes) {
  bindControls(viewer, Object.fromEntries(scenes.map(scene=>[scene.id,scene.view || front])))
  viewer.setScenes(scenes)
}

mount('pano-gyroscope', viewer => gyroDemo(viewer, park, canyon))
mount('pano-navigation', viewer => navigationDemo(viewer, bay, canyon))
mount('pano-auto-rotate', viewer => rotationDemo(viewer, canyon, park))
mount('pano-tweens', viewer => tweenDemo(viewer, park, canyon))

mount('pano-home', viewer => {
  const small = viewer.container.clientWidth < 690
  const buttons = document.querySelectorAll('[data-view]')
  buttons.forEach(button => button.addEventListener('click',()=>viewer.goToScene(button.dataset.view)))
  viewer.canvas.addEventListener('sceneChanged',({detail})=>{
    for (const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.view===detail.id))
  })
  tour(viewer, [
    {...bay,view:{lat:-9,lng:small?141:111,fov:small?76:49}},
    {...canyon,view:{lat:-4,lng:105,fov:63}},
    {...park,view:{lat:-6,lng:245,fov:69}}
  ])
})

mount('pano-sphere', viewer => {
  const view = {lat:-9,lng:248,fov:69}
  if (viewer.container.closest('.stage')) bindControls(viewer, {default:view})
  viewer.setView(view).sphere(park.source)
})
mount('pano-multires', viewer => {
  const view = {lat:-14,lng:157,fov:62}
  if (viewer.container.closest('.stage')) bindControls(viewer, {default:view})
  viewer.setView(view).multires(levels,source)
})

mount('pano-tour', viewer => {
  const title = document.getElementById('scene-title')
  const order = ['canyon','park','bay']
  const labels = ['Canyon overlook', 'Park', 'Marina']
  viewer.canvas.addEventListener('sceneChanged', ({detail}) => {
    const i = order.indexOf(detail.id)
    title.textContent = '0' + (i+1) + '   ' + labels[i]
  })
  document.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{
    const index = order.indexOf(viewer.getSceneId())
    if (index>=0) viewer.goToScene(order[(index+Number(button.dataset.step)+order.length)%order.length])
  }))
  tour(viewer, [
    {...canyon,
      hotspots:[{id:'go',label:'Visit the park',lat:9,lng:90,target:'park'}],
      polygons:[{id:'river',label:'Go to the park',target:'park',vertices:river}]},
    {...park, view:{lat:-4,lng:230,fov:74},
      hotspots:[
        {id:'back',label:'Back to the canyon',lat:-13,lng:230,target:'canyon'},
        {id:'next',label:'Visit the marina',lat:6,lng:230,target:'bay'}
      ]},
    {...bay,view:{lat:-10,lng:148,fov:55},
      hotspots:[{id:'restart',label:'Canyon overlook',lat:-5,lng:148,target:'canyon'}]}
  ])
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
    {id:'pond',label:'Pond',lat:-12,lng:347,text:'The water reflects the trees on the opposite bank. Drag left along the shore to find the sculpture.'},
    {id:'flowers',label:'Flower beds',lat:-5,lng:18,text:'A strip of pink flowers separates the pond from the gravel path. Zoom in to see the individual blooms.'},
    {id:'bench',label:'Bench',lat:-27,lng:36,text:'This wooden bench faces the pond. Follow the curve of the path to the next bench on the other side.'}
  ]
  const small = viewer.container.clientWidth < 640
  if (small) {
    markers[0].lng = 353
    markers[1].lng = 12
    markers[2].lng = 30
  }
  details(viewer,'hotspot',markers)
  tour(viewer,[{...park,view:{lat:-12,lng:12,fov:small?89:61},hotspots:markers}])
})

mount('pano-polygons', viewer => {
  const areas = [
    {id:'river', label:'River bend',vertices:river,text:'The river widens as it curves through the canyon. This region uses six points along the waterline.'},
    {id:'ridge', label:'Canyon wall',vertices:[
      {lat:7,lng:55},{lat:6.7,lng:65},{lat:5,lng:75},{lat:4,lng:85},{lat:3,lng:94},
      {lat:0,lng:94},{lat:-2,lng:78},{lat:-2,lng:62},{lat:1,lng:55}
    ],text:'Layers of rock form a long ridge above the river. The region stays attached to the ridge while the view rotates.'}
  ]
  details(viewer,'polygon',areas)
  tour(viewer,[{...canyon,view:{lat:-3,lng:84,fov:viewer.container.clientWidth<640?81:45},polygons:areas}])
})
