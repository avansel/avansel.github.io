export function bindControls(viewer, homes) {
  const stage = viewer.container.closest('.stage')
  const hero = stage.id === 'hero'
  const expanded = () => document.fullscreenElement === stage || stage.classList.contains('expanded')
  const expand = stage.querySelector('[data-action="expand"]')
  const sync = () => {
    const label = expanded() ? 'Exit full screen' : 'Full screen'
    expand.title = label
    expand.setAttribute('aria-label',label)
    expand.querySelector('use').setAttribute('href',expanded() ? '#collapse' : '#expand')
    document.body.classList.toggle('locked',stage.classList.contains('expanded'))
    window.dispatchEvent(new Event('resize'))
  }
  const fullscreen = async () => {
    if (document.fullscreenElement) return document.exitFullscreen()
    if (!expanded() && stage.requestFullscreen) {
      try { await stage.requestFullscreen(); return } catch {}
    }
    stage.classList.toggle('expanded')
    sync()
  }
  document.addEventListener('fullscreenchange',sync)
  document.addEventListener('keydown',event=>{
    if (event.key === 'Escape' && stage.classList.contains('expanded')) fullscreen()
  })
  if (hero) {
    // Ordinary wheel input scrolls the page. Full-screen mode owns the wheel.
    viewer.canvas.addEventListener('wheel',event=>{
      if (!expanded() && !event.ctrlKey) event.stopImmediatePropagation()
    },{capture:true,passive:true})
    viewer.canvas.addEventListener('pointerdown',()=>stage.classList.add('exploring'))
    const restore = () => stage.classList.remove('exploring')
    for (const name of ['pointerup','pointercancel','lostpointercapture']) viewer.canvas.addEventListener(name,restore)
  }
  const reset = () => homes[viewer.getSceneId()] || homes.default
  stage.querySelectorAll('[data-action]').forEach(button=>button.addEventListener('click',()=>{
    const {fov} = viewer.getView()
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
    switch (button.dataset.action) {
      case 'plus': viewer.setView({fov:fov/1.4},smooth); break
      case 'minus': viewer.setView({fov:fov*1.4},smooth); break
      case 'reset': viewer.setView(reset(),smooth); break
      case 'expand': fullscreen(); break
    }
  }))
  viewer.canvas.tabIndex = 0
  viewer.canvas.setAttribute('aria-label','Interactive panorama. Arrow keys to rotate, plus or minus to zoom.')
  viewer.canvas.addEventListener('keydown',e=>{
    const {lat,lng,fov} = viewer.getView()
    const steps = {ArrowLeft:{lng:lng-fov/8},ArrowRight:{lng:lng+fov/8},ArrowUp:{lat:lat+fov/8},ArrowDown:{lat:lat-fov/8},
                   '+':{fov:fov/1.3},'=':{fov:fov/1.3},'-':{fov:fov*1.3},Home:reset()}
    if (Object.hasOwn(steps,e.key)) {
      e.preventDefault()
      viewer.setView(steps[e.key])
    }
  })
}
