import 'bootstrap'
import { Avansel } from 'avansel'
import hljs from 'highlight.js'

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
  setup(viewer)
  viewer.start()
}

mount('pano-home', viewer => viewer.sphere('/assets/images/pano.jpg'))
mount('pano-sphere', viewer => viewer.sphere('/assets/images/park.jpg'))
mount('pano-multires', viewer => {
  const levels = [
    { tileSize: 374, size: 374, fallback: true },
    { tileSize: 512, size: 749 },
    { tileSize: 512, size: 1498 },
    { tileSize: 512, size: 2996 },
    { tileSize: 512, size: 5992 },
  ]
  viewer.multires(levels, () => (s,l,x,y) => `/assets/images/multires-1/${l+1}/${s}${y}_${x}.jpg`)
})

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

mount('pano-tour', viewer => {
  const title = document.getElementById('scene-title')
  viewer.canvas.addEventListener('sceneChanged', ({detail}) => {
    title.textContent = detail.id === 'canyon' ? '01   Canyon overlook' : '02   Park'
    title.hidden = false
  })
  viewer.setScenes([
    { id:'canyon', type:'sphere', source:'/assets/images/pano.jpg',
      hotspots:[{id:'go',label:'Visit the park',lat:9,lng:90,target:'park'}],
      polygons:[{id:'river',label:'Go to the park',target:'park',vertices:[
        {lat:-11,lng:65},{lat:-5,lng:87},{lat:-3.5,lng:101},
        {lat:-6,lng:98},{lat:-8,lng:103},{lat:-11,lng:96}
      ]}] },
    { id:'park', type:'sphere', source:'/assets/images/park.jpg',
      hotspots:[{id:'back',label:'Back to the canyon',lat:0,lng:90,target:'canyon'}] }
  ])
})

document.querySelectorAll('pre code').forEach(el => hljs.highlightElement(el))
