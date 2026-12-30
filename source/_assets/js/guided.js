import { avenue, square } from './poznan'

const media = '/assets/media/'
const walk = [
  {
    ...square, id:'fountain', view:{lng:152, lat:5, fov:78},
    timeline:{
      duration:11, captionLanguage:'en',
      camera:{keyframes:[
        {time:0, lng:152, lat:5, fov:78, hold:0.5},
        {time:5.2, lng:174, lat:9, fov:57}
      ]},
      tracks:[
        {id:'water', kind:'ambience', source:media+'fountain.wav', volume:0.7, loop:true, continueAfterEnd:true},
        {id:'voice', kind:'narration', language:'en', source:media+'guide.wav', start:1}
      ],
      cues:[
        {id:'name', type:'label', lng:174, lat:21, text:'Freedom Fountain', start:2, end:8, fadeIn:0.3, fadeOut:0.3},
        {id:'line-1', type:'caption', language:'en', text:'Listen to the fountain.', start:1, end:2.7},
        {id:'line-2', type:'caption', language:'en', text:'Hear how it gets quieter as I speak.', start:2.8, end:5.2},
        {id:'line-3', type:'caption', language:'en', text:'When I finish, the water will come back to its usual level.', start:5.4, end:10.15}
      ]
    }
  },
  {
    ...avenue, view:{lng:241, lat:0, fov:78},
    timeline:{
      duration:6,
      camera:{keyframes:[{time:0, lng:241, lat:0, fov:78}, {time:5, ...avenue.view}]},
      cues:[{id:'name', type:'label', text:'Aleje Marcinkowskiego', lng:273.5, lat:5, start:1, end:5.9}]
    }
  }
]

const sky = [
  {
    id:'lake', type:'video', source:media+'lake.webm', options:{muted:true, fit:'cover', poster:media+'lake.jpg'},
    timeline:{
      duration:5, video:{in:1, out:6},
      camera:{keyframes:[{time:0, x:0.25, y:0.5, zoom:1}, {time:5, x:0.65, y:0.35, zoom:1.35}]},
      cues:[{id:'opening', type:'title', text:'Northern lights', start:0.3, end:3.8, fadeIn:0.4, fadeOut:0.7}]
    }
  },
  {
    id:'sky', type:'video360', source:media+'aurora.webm', options:{muted:true, poster:media+'aurora.jpg'},
    view:{lng:164, lat:6, fov:79},
    timeline:{
      duration:10,
      camera:{keyframes:[{time:0, lng:164, lat:6, fov:79}, {time:7, lng:202, lat:27, fov:68}]},
      cues:[{id:'explore', type:'description', text:'Drag to look around the sky.', start:7, end:10, fadeIn:0.3}]
    }
  }
]

function customControls(viewer) {
  const {route, canvas} = viewer
  const host = document.querySelector('.walk-controls')
  const find = name => host.querySelector('[data-walk="'+name+'"]')
  const back = find('back'), next = find('next'), play = find('play')
  const status = host.querySelector('output')
  const progress = host.querySelector('progress')
  const running = state => ['playing','buffering','suspended'].includes(state)
  function updatePosition(s) {
    progress.max = s.globalDuration || 1
    progress.value = s.globalTime
  }
  function update(s) {
    const busy = s.state === 'loading'
    back.disabled = busy || !s.canPrevious
    next.disabled = busy || !s.canNext
    play.disabled = busy
    const actions = {finished:'Restart', waiting:'Replay', error:'Retry'}
    play.textContent = running(s.state) ? 'Pause' : actions[s.state] || 'Play'
    status.textContent = s.state === 'error' ? 'Could not load stop' : busy ? 'Loading…' :
      (s.index + 1) + ' / ' + s.count + ' · ' + s.step.title
    updatePosition(s)
  }
  canvas.addEventListener('routeChange', e => update(e.detail))
  canvas.addEventListener('routeTime', e => updatePosition(e.detail))
  back.onclick = () => route.previous()
  next.onclick = () => route.next()
  play.onclick = () => {
    const s = route.snapshot
    if (running(s.state)) return route.pause()
    if (s.state === 'error') return viewer.retry()
    const request = s.waiting ? route.replay() : route.play()
    request.catch(() => { status.textContent = 'Press Play to try again' })
  }
  update(route.snapshot)
}

export function guidedDemo(viewer, demo) {
  const continuous = demo === 'continuous'
  const custom = demo === 'custom-controls'
  const scenes = continuous ? sky : custom ? [
    walk[1],
    {...square, timeline:{duration:6, camera:{keyframes:[
      {time:0, ...square.view}, {time:5.5, lng:202, lat:4, fov:58}
    ]}}}
  ] : walk
  const names = {square:'Plac Wolności', fountain:'Freedom Fountain', avenue:'The avenue', lake:'By the lake', sky:'Inside the sky'}
  const steps = scenes.map(({id}) => ({id, sceneId:id, title:names[id]}))
  viewer.setRoute(scenes, {steps, policy:continuous ? 'auto' : 'manual'}, {transition:'crossfade'})
  if (custom) customControls(viewer)
  else viewer.mountControls()
}
