import { avenue, fountain } from './poznan'

const root = '/assets/media/'
const square = '/assets/previews/square.jpg'
const lake = {type:'video',source:root+'lake.webm',options:{poster:root+'lake.jpg',defer:true}}
const overlay = {...lake,label:'Northern lights',placement:'overlay'}
const scenes = {
  photo: {id:'square',type:'image',source:square,options:{fit:'cover'}},
  'large-photo': {
    id:'city', type:'image', options:{fit:'cover'},
    levels:[1024,2048,4096].map(size=>({size,height:size/2,tileSize:1024})),
    source:()=> (face,z,x,y)=>root+'tiles/'+z+'/'+face+'/'+x+'_'+y+'.jpg'
  },
  video: {id:'lake', ...lake, options:{...lake.options,fit:'cover'}},
  video360: {id:'lights',type:'video360',source:root+'aurora.webm',view:{lng:190,lat:12,fov:72},
    options:{poster:root+'aurora.jpg',defer:true,minFov:25}},
  'media-inserts': {...avenue,hotspots:[
    {id:'watch',label:'Northern lights',lng:avenue.view.lng,lat:4,insert:overlay}
  ]},
  audio: fountain
}

const clock = seconds => Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
const toggle = track => track.paused ? (track.ended ? track.replay() : track.play()) : track.pause()
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function mediaDemo(viewer, panel) {
  const demo = panel.dataset.mediaDemo
  const scene = scenes[demo]
  const $ = selector => panel.querySelector(selector)
  const note = $('[data-note]')
  const hint = note.textContent
  const on = (name,fn) => viewer.canvas.addEventListener(name,fn)
  const action = (selector,fn) => {
    panel.querySelectorAll(selector).forEach(button => button.onclick = async () => {
      note.textContent = hint
      try { await fn(button) }
      catch (error) {
        if (error.name !== 'AbortError') note.textContent = 'Playback unavailable. Check media permissions and try again.'
      }
    })
  }
  on('mediaError',()=>{note.textContent='This browser could not play the source. Check the connection and codec.'})
  on('mediaBlocked',()=>{note.textContent='Allow playback in your browser, then try again.'})
  on('sceneChanged',()=>{
    $('fieldset').disabled = false
    if (demo === 'audio') return mixer()
    if (demo === 'media-inserts') return inserts()
    if (viewer.media) playback()
    framing()
  })
  viewer.setScenes([scene])

  function playback() {
    const media = viewer.media
    const play = $('[data-play]')
    const time = $('[data-time]')
    const sync = () => {
      play.textContent = media.ended ? 'Replay' : media.paused ? 'Play' : 'Pause'
      $('[data-loop]').setAttribute('aria-pressed',String(media.loop))
      // A deferred video has no metadata until first play or seek.
      if (Number.isFinite(media.duration)) time.max = media.duration
      time.value = media.currentTime
      $('[data-clock]').textContent = clock(media.currentTime)+' / '+clock(time.max)
    }
    action('[data-play]',()=>toggle(media))
    action('[data-loop]',()=>media.setLoop(!media.loop))
    time.oninput = () => {
      media.seek(time.valueAsNumber)
      sync()
    }
    on('mediaChange',sync)
    on('mediaEnded',sync)
    sync()
  }

  function framing() {
    const scale = $('[data-scale]')
    const sync = () => {
      const frame = viewer.getFraming()
      scale.textContent = frame ? frame.zoom.toFixed(1)+'×' : Math.round(viewer.getView().fov)+'°'
    }
    const zoom = step => {
      const frame = viewer.getFraming()
      const factor = 1.5**step
      if (frame) viewer.setFraming({zoom:Math.min(frame.maxZoom,Math.max(1,frame.zoom*factor))})
      else viewer.setView({fov:viewer.getView().fov/factor},!reduced())
    }
    action('[data-zoom]',button=>zoom(Number(button.dataset.zoom)))
    action('[data-reset]',()=>viewer.getFraming() ? viewer.resetFraming() : viewer.setView(scene.view,!reduced()))
    action('[data-pan]',()=>{
      viewer.setFraming({zoom:1.65,x:0,y:.5})
      viewer.animateFraming({zoom:2,x:1},{duration:reduced()?0:4})
    })
    action('[data-turn]',()=>viewer.animateView({lng:viewer.getView().lng+90},{duration:reduced()?0:1.8}))
    on('framingChanged',sync)
    on('fovChanged',sync)
    sync()
  }

  function inserts() {
    action('[data-insert]',button=>{
      const kind = button.dataset.insert
      if (kind==='photo') return viewer.openMedia({placement:'overlay',type:'image',source:square,label:'Plac Wolności'})
      if (kind==='overlay') return viewer.openMedia(overlay)
      const {lat,lng,fov} = viewer.getView()
      const aspect = viewer.canvas.clientWidth / viewer.canvas.clientHeight
      const horizontal = 360 / Math.PI * Math.atan(Math.tan(fov*Math.PI/360)*aspect)
      viewer.openMedia({...overlay,placement:'world',lat,lng,width:Math.min(46,fov*.65,horizontal*.8)})
    })
    on('insertChanged',({detail})=>{
      const placed = detail.state!=='closed' && detail.placement==='world'
      panel.hidden = placed
      viewer.container.classList.toggle('screen-placed',placed)
    })
  }

  function mixer() {
    const audio = viewer.audio
    const water = audio.addTrack({id:'water',kind:'ambience',source:root+'fountain.wav',loop:true})
    const voice = audio.addTrack({id:'voice',kind:'narration',language:'en',source:root+'guide.wav'})
    const volume = $('#media-volume')
    const sync = () => {
      $('[data-track="water"]').textContent = water.paused ? 'Play fountain' : 'Pause fountain'
      $('[data-track="voice"]').textContent = voice.ended ? 'Replay guide' : voice.paused ? 'Play guide' : 'Pause guide'
      $('[data-mute]').textContent = audio.muted ? 'Unmute' : 'Mute'
      $('[data-gain]').textContent = volume.value+'%'
      const message = audio.muted || !audio.volume ? 'Sound off' : water.paused ?
        voice.paused ? hint : 'Guide only' : audio.ducked ? 'Guide speaking · fountain at 25%' : 'Fountain at full level'
      if (note.textContent!==message) note.textContent=message
    }
    action('[data-track]',async button=>{
      await audio.unlock()
      await toggle(audio.getTrack(button.dataset.track))
      sync()
    })
    action('[data-mute]',()=>{audio.setMuted(!audio.muted);sync()})
    volume.oninput = () => {audio.setVolume(volume.valueAsNumber/100);sync()}
    on('mediaChange',sync)
    on('mediaEnded',sync)
    volume.oninput()
  }
}
