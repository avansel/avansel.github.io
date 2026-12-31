---
extends: _layouts.docs
section: body
title: "Avansel Viewer 0.13.1 documentation"
description: "Install the viewer, prepare tiled panoramas and combine photos, 360° video and sound in a tour."
---

# Quick start <a id="start-here"></a>

[Search the 0.13.1 API reference](/api/) · [Run methods and inspect events](/examples/api/) · [Browser testing](/api/#compatibility)

[Take a narrated walk](#guided-tours) or [play a sequence automatically](#continuous). The examples follow a [four-scene walk in Poznań](/examples/tour/). Start with a single photograph, then [connect two views of the fountain](#navigation). To build the same walk in Studio, use the [English guide](https://avansel.com/en/help/walk) or [инструкцию на русском](https://avansel.com/ru/help/walk).

Save the following code as `index.html` and serve it over HTTP or HTTPS. In the full-screen examples, drag to look around and scroll or pinch to zoom. The viewer needs WebGL and a container with a nonzero height.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My first panorama</title>
<style>body { margin: 0 } #pano { height: 100vh }</style>
<div id="pano"></div>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'

  const viewer = new Avansel(document.querySelector('#pano'))
  viewer.sphere('https://avansel.github.io/assets/images/poznan/avenue.jpg', {minFov:12}).start()
</script>
</html>
```

## Installation <a id="install"></a>

### npm <a id="npm"></a>

Install the [0.13.1 release](https://github.com/avansel/viewer/releases/tag/v0.13.1) directly from GitHub. The package includes TypeScript declarations and a local conversion script.

```sh
npm install https://github.com/avansel/viewer/releases/download/v0.13.1/avansel-0.13.1.tgz
```

```js
import { Avansel } from 'avansel'

const viewer = new Avansel(document.querySelector('#pano'))
viewer.start()
```

### Browser module <a id="cdn"></a>

The quick start uses a [standalone ES module](/assets/build/avansel-0.13.1/avansel.js) with Three.js bundled. You can host this file yourself. For images served from another origin, allow your application's origin in the server's CORS response.

## Single panorama <a id="single-panorama"></a>

### Sphere <a id="sphere"></a>

Use a 2:1 equirectangular image. A single photo works well when it fits into one GPU texture. [Open the sphere in full screen](/examples/sphere/).

```js
viewer.setView({lat:5,lng:273.5,fov:71})
viewer.sphere('https://avansel.github.io/assets/images/poznan/avenue.jpg', {minFov:12})
```

<div id="pano-sphere" style="height: 400px;" class="doc-pano"></div>

The default orientation preserves existing tours. Use `viewer.sphere(url, {align:'center'})` to put the center of the JPEG on the front face of a cube created with the converter below. For other converters, add a `yawOffset` in degrees.

### Partial spheres and cylinders <a id="partial"></a>

[Open the partial panorama](/examples/partial/). Drag towards the edge of Plac Wolności. The camera stops while all four corners are still inside the photograph. Zoom in to get closer to the edge. Both the full image and the crop below have a 2∶1 aspect ratio. Only the original wraps all the way around.

<div id="pano-partial" style="height: 400px;" class="doc-pano"></div>

This program takes the central half of the original in each direction. For a JPEG you have already cropped, pass its URL directly to `sphere` with the matching `coverage`.

```html
<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Partial panorama in Poznań</title>
<div id="pano" style="height: 80vh"></div>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.querySelector('#pano'))
  const photo = new Image()
  photo.crossOrigin = 'anonymous'
  photo.src = 'https://avansel.github.io/assets/images/poznan/square.jpg'
  await photo.decode()
  const crop = document.createElement('canvas')
  crop.width = photo.width / 2
  crop.height = photo.height / 2
  crop.getContext('2d').drawImage(photo, -photo.width / 4, -photo.height / 4)
  viewer.setView({ lat: 0, lng: 180, fov: 60 })
    .sphere(crop.toDataURL('image/jpeg', 0.95), {
      coverage: {projection: 'sphere', hfov: 180, center: 180, top: 45, bottom: -45},
      minFov: 12
    }).start()
</script>
```

- Set `hfov` to the actual horizontal angle from 1° to 360°. Only 360° wraps. Set `center` to the longitude of the middle column, from −360° to 360°. For the usual sphere, longitude zero is the seam.
- Set `top` and `bottom` to the edge latitudes in degrees. Keep them at least 1° apart. For a spherical image, the limits are ±90°. A 12,000 × 4,000 spherical crop covering 360° horizontally spans 120° vertically. With only sky missing use `top:30, bottom:-90`.
- For `projection:'cylinder'` use the actual latitudes within ±89.9°. Vertical distances follow the tangent of latitude. With a centred horizon and square pixels, the upper angle in radians is `Math.atan(hfov * Math.PI / 360 * height / width)`. The lower angle is its negative.
- Use the same `options.coverage` on a scene in a tour. With `multires`, supply native rectangular levels with `size` (width), `height` and `tileSize` in pixels. Rows start at the top and columns at the left, both from zero. The only face is `f`. The first level must fit 16 tiles and remains available while detail loads. The cube converter below is for full spheres.

For a small crop the camera may narrow its field of view further to fit the picture and allow zoom. See [the coverage type](/api/#Coverage), [Studio instructions](https://avansel.com/en/help/panorama) and [инструкцию на русском](https://avansel.com/ru/help/panorama).

### Save the direction and zoom <a id="zoom"></a>

[Open the fountain in Poznań](https://avansel.com/t/dd1b0fed-297b-5253-b3b4-03cd2fad01ec?scene=01a2b9a8-9f6b-7595-b470-967050b0550a&lat=6&lng=174&fov=42&lang=en). The camera faces the walkway. A vertical field of view of 42° brings the fountain closer than the standard 70° view.

Save this example as an HTML file and serve it over HTTP or HTTPS. Use the buttons to compare a wider view with the saved framing.

```html
<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Zoom in Poznań</title>
<div id="pano" style="height:70vh"></div>
<button id="wide">Wide view</button>
<button id="saved">Saved view</button>
<output id="angle"></output>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.querySelector('#pano'))
  const photo = 'https://avansel.github.io/assets/images/poznan/square.jpg'
  const view = {lat: 6, lng: 174, fov: 42}
  const showAngle = () => {
    document.getElementById('angle').textContent = viewer.getView().fov.toFixed(1) + '°'
  }
  viewer.canvas.addEventListener('viewChanged', showAngle)
  viewer.setScenes([{
    id: 'square', type: 'sphere', source: photo, view, options: {minFov: 12}
  }]).start()
  document.getElementById('wide').onclick = () => viewer.setView({...view, fov: 70})
  document.getElementById('saved').onclick = () => viewer.setView(view)
</script>
```

Once the image loads, turn and zoom. Read `viewer.getSceneId()` and `viewer.getView()` together. Keep the scene id alongside all three angles. To reopen the same view, pass the saved id as the second argument to `setScenes` and set that scene’s `view` to the saved angles. The angles describe the camera inside the photograph. They do not reveal the camera’s GPS position.

For spheres and tiled scenes, `minFov` sets the closest available zoom. Choose a finite angle from 0.0055° to 130°. The same limit on a phone and a wide monitor keeps the vertical framing consistent. A wider screen shows more at the sides. A smaller angle magnifies the pixels already in the image. For finer detail use a tiled panorama.

On a sphere without `minFov`, the limit is the smaller of 70° and `180 × canvas width in CSS pixels / image width in pixels`. Tiled panoramas use the canvas height and largest face size by default. [Try the sphere](/examples/sphere/) or [share a view from Studio](https://avansel.com/en/help/share).

### Multiresolution <a id="multires"></a>

The [five-level example](/examples/multires-1/) shows Stary Rynek with a maximum face size of 2,048 × 2,048 pixels. Avansel first loads a small complete cube. It then requests the visible tiles for the current field of view. A fallback level has at most 8 × 8 tiles per face.

**Try zooming in on the façades, then back out.** While the next level loads, the viewer keeps the previous tiles in view. An immediate reversal can reuse them. If a replacement fails, the last loaded detail stays visible where it still covers the scene. This works automatically in both standalone panoramas and tours.

```js
const levels = [128, 256, 512, 1024, 2048].map((size, i) => ({
  size, tileSize:512, fallback:i === 0
}))
viewer.multires(levels, () => (face, level, x, y) =>
  `https://avansel.github.io/assets/images/poznan/tiles/${level + 1}/${face}${y}_${x}.jpg`
, {minFov:12})
```

<div id="pano-multires" style="height: 400px;" class="doc-pano"></div>

For a tour, pass `options:{minFov:12}` on each `multires` scene that should allow the same close-up. This value controls the closest zoom. Set `view.fov` to choose the initial zoom. Omit the option to keep automatic zoom limits.

The resolver receives a face, a zero-based level, a column and a row. The top-left tile is (0, 0). Only this example's directory names start at 1. Use up to 16 levels with increasing face sizes.

[Try all 16 levels](/examples/multires-2/) with the [calibration tile generator](https://tiles.grinev.studio/). Each requested image is a 512 × 512 JPEG. At level 16 each cube face spans 16,777,216 pixels per edge.

### Convert a JPEG locally <a id="convert"></a>

Use a 2:1 equirectangular JPEG, Node.js, FFmpeg with the v360 filter and ImageMagick 7. Install the package above. Run the following command from your project directory, choosing an output folder that does not exist yet.

```sh
node node_modules/avansel/examples/convert.mjs panorama.jpg tiles
```

The [conversion script](https://github.com/avansel/viewer/blob/v0.13.1/examples/convert.mjs) runs locally. It writes 30 JPEGs. Serve the resulting directory at `/tiles/`. The six faces are front, right, back, left, up and down. Each face has one base tile and four detail tiles ordered from left to right, then top to bottom.

```js
viewer.multires([
  {tileSize:512, size:512, fallback:true},
  {tileSize:512, size:1024}
], () => (side, level, x, y) => {
  const face = 'frblud'.indexOf(side)
  return level === 0
    ? `/tiles/base-${face}.jpg`
    : `/tiles/level-${face}-${x + 2*y}.jpg`
})
```

## Guided tours <a id="guided-tours"></a>

[Walk through Poznań](/examples/guided-tour/) · [Watch the northern lights](/examples/continuous/) · [Try custom controls](/examples/custom-controls/)

Press **Play** at Freedom Fountain. As the guide speaks, drag to look around. **Return to guide** rejoins the camera at the current word. The first stop waits for **Next step**, so you can explore as long as you like. The final panorama stays open.

A scene describes a place or a clip. Its [timeline](/api/#TimelineSpec) tells the camera, sound and text when to change. A [route](/api/#RouteSpec) sets the order of visits. Use the same scene twice by giving each visit a unique step ID. Ordinary tours can keep using `setScenes`. Add a timeline to just one scene if you only need narration there.

Save this page and serve it over HTTP. The first stop loads paused so the visitor can start sound with a gesture.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>A walk through Poznań</title>
<div id="stage" style="height:85vh"></div>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.getElementById('stage')).start()
  const assets = 'https://avansel.github.io/assets/'
  const city = assets + 'images/poznan/'
  viewer.setRoute([
    {
      id:'water', type:'sphere', source:city+'square.jpg',
      view:{lng:152, lat:5, fov:78},
      timeline:{
        duration:11, captionLanguage:'en',
        camera:{keyframes:[
          {time:0, lng:152, lat:5, fov:78, hold:0.5},
          {time:5.2, lng:174, lat:9, fov:57}
        ]},
        tracks:[
          {id:'water', kind:'ambience', source:assets+'media/fountain.wav',
            volume:0.7, loop:true, continueAfterEnd:true},
          {id:'guide', kind:'narration', source:assets+'media/guide.wav',
            language:'en', start:1}
        ],
        cues:[
          {id:'name', type:'label', lng:174, lat:21, text:'Freedom Fountain',
            start:2, end:8, fadeIn:0.3, fadeOut:0.3},
          {id:'a', type:'caption', language:'en', start:1, end:2.7,
            text:'Listen to the fountain.'},
          {id:'b', type:'caption', language:'en', start:2.8, end:5.2,
            text:'Hear how it gets quieter as I speak.'},
          {id:'c', type:'caption', language:'en', start:5.4, end:10.15,
            text:'When I finish, the water will come back to its usual level.'}
        ]
      }
    },
    {
      id:'street', type:'sphere', source:city+'avenue.jpg',
      timeline:{duration:6, camera:{keyframes:[
        {time:0, lng:241, lat:0, fov:78},
        {time:5, lng:273.5, lat:5, fov:71}
      ]}}
    }
  ], {
    policy:'manual',
    steps:[
      {id:'first', sceneId:'water', title:'Freedom Fountain'},
      {id:'second', sceneId:'street', title:'The avenue'}
    ]
  }, {transition:'crossfade'})
  viewer.mountControls()
</script>
</html>
```

### Camera and captions <a id="scene-timeline"></a>

All times are seconds from the start of the scene. A [camera path](/api/#CameraTrack) begins at time zero. Use longitude, latitude and vertical field of view in degrees for panoramas. For flat scenes, use `{time:0, x:0.25, y:0.5, zoom:1.2}`. Alignment runs from 0 to 1. The next frame can specify an easing function. A hold keeps the view still before the next move.

* In `guided` mode a drag or zoom releases the camera. Call `viewer.timeline?.camera?.returnToGuide(0.8)` to rejoin in 0.8 seconds. With reduced motion the visitor starts in free look and a return centers once.
* In `free` mode the visitor controls the view from the start. Use `scripted` to keep a shot on its path during pointer and wheel input.
* Give each [cue](/api/#TimelineCue) a unique ID. It is visible from `start` up to, but excluding, `end`. Use `title` or `description` for text on screen, `label` for a direction in a panorama, and `caption` for a subtitle with a language code. Text is plain. A `marker` lets the host react through [timelineCues](/api/#timelineCues). An `insert` displays a timed photo or clip.
* `viewer.captions.setEnabled(false)` hides subtitles. `viewer.captions.setLanguage('en')` changes the subtitle preference. Choose the voice separately with `viewer.audio.setLanguage('en')`. Master mute leaves the text visible.

Watch the street name in the [custom controls example](/examples/custom-controls/). Near the left or right edge, the label shifts inward so it stays readable. Long names wrap at 60% of the viewer width. A label disappears when its direction leaves the frame or when it would cover a hotspot, another label or a reserved area.

Read [viewer.timeline](/api/#timeline) again on `sceneChanged`. For a single timed scene, use its `play()`, `pause()`, `seek(seconds)` and `replay()` methods. Listen for [timelineError](/api/#timelineError) to report a failed source. If playback is blocked, offer a Play button that calls `play()` from a gesture.

### Continuous playback <a id="continuous"></a>

In [Northern lights](/examples/continuous/) a five-second excerpt leads into a 360° video. The second scene runs for ten seconds. The clip ends after eight, leaving two seconds to explore the last frame. Both files are silent. The camera keeps its own timing.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Northern lights</title>
<div id="stage" style="height:85vh"></div>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.getElementById('stage')).start()
  const media = 'https://avansel.github.io/assets/media/'
  viewer.setRoute([
    {
      id:'lake', type:'video', source:media+'lake.webm',
      options:{muted:true, fit:'cover', poster:media+'lake.jpg'},
      timeline:{
        duration:5, video:{in:1, out:6},
        camera:{keyframes:[
          {time:0, x:0.25, y:0.5, zoom:1},
          {time:5, x:0.65, y:0.35, zoom:1.35}
        ]},
        cues:[{id:'opening', type:'title', text:'Northern lights',
          start:0.3, end:3.8, fadeIn:0.4, fadeOut:0.7}]
      }
    },
    {
      id:'sky', type:'video360', source:media+'aurora.webm',
      options:{muted:true, poster:media+'aurora.jpg'},
      view:{lng:164, lat:6, fov:79},
      timeline:{
        duration:10,
        camera:{keyframes:[
          {time:0, lng:164, lat:6, fov:79},
          {time:7, lng:202, lat:27, fov:68}
        ]},
        cues:[{id:'look', type:'description', text:'Drag to look around the sky.',
          start:7, end:10, fadeIn:0.3}]
      }
    }
  ], {
    policy:'auto',
    steps:[
      {id:'first', sceneId:'lake', title:'By the lake'},
      {id:'second', sceneId:'sky', title:'Inside the sky'}
    ]
  }, {transition:'crossfade'})
  viewer.mountControls()
</script>
</html>
```

For a video or audio track, `in` and `out` select source seconds. `start` places the excerpt on the scene clock. A short video holds its last selected frame. A short audio track goes quiet unless looped. For sound across scenes, use a separate [tour track](#audio).

Set `policy:'auto'` for continuous playback. Use `advance:'manual'` on an individual stop to invite exploration. Changing policy during a wait leaves the current stop open. On [viewer.route](/api/#route), `seek(3)` moves within the current scene and `seekGlobal(6)` lands one second into the sky. Waiting adds no seconds to the total. Save a [bookmark](/api/#Bookmark) with `save()`, then use `resume(bookmark, false)` to restore it paused.

### Custom controls <a id="custom-controls"></a>

[Use the page’s own buttons](/examples/custom-controls/) or mount the [optional toolbar](/api/#mountControls). The toolbar includes chapter selection, sound, subtitles, guidance and fullscreen where available. Focus the viewer for keyboard shortcuts. Space toggles playback, arrows seek, N and P change stops, G changes guidance, C toggles subtitles, M toggles sound and F requests fullscreen. To keep the toolbar visible use `viewer.mountControls({autoHide:0})`.

For external buttons, omit `mountControls()`. This complete example reads [routeChange](/api/#routeChange) for the buttons and [routeTime](/api/#routeTime) for progress. A manual stop waits until the visitor chooses Next or replays it.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Two stops in Poznań</title>
<div id="stage" style="height:70vh"></div>
<progress aria-label="Tour progress" max="12" value="0"></progress>
<button id="back" disabled>Back</button>
<button id="play" disabled>Play</button>
<button id="next" disabled>Next</button>
<output></output>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.getElementById('stage')).start()
  const city = 'https://avansel.github.io/assets/images/poznan/'
  const back = document.querySelector('button#back')
  const play = document.querySelector('button#play')
  const next = document.querySelector('button#next')
  const bar = document.querySelector('progress')
  const status = document.querySelector('output')
  const running = state => ['playing','buffering','suspended'].includes(state)
  viewer.canvas.addEventListener('routeChange', ({detail:s}) => {
    const busy = s.state === 'loading'
    back.toggleAttribute('disabled', busy || !s.canPrevious)
    next.toggleAttribute('disabled', busy || !s.canNext)
    play.toggleAttribute('disabled', busy)
    const actions = {waiting:'Replay', finished:'Restart', error:'Retry'}
    play.textContent = running(s.state) ? 'Pause' : actions[s.state] || 'Play'
    status.value = (s.step?.title || '') + ' · ' + s.state
  })
  viewer.canvas.addEventListener('routeTime', ({detail:s}) => {
    bar.max = s.globalDuration
    bar.value = s.globalTime
  })
  viewer.setRoute([
    {id:'square', type:'sphere', source:city+'square.jpg',
      view:{lng:174, lat:6, fov:70}, timeline:{duration:6}},
    {id:'street', type:'sphere', source:city+'avenue.jpg',
      view:{lng:273.5, lat:5, fov:71}, timeline:{duration:6}}
  ], {steps:[
    {id:'a', sceneId:'street', title:'The avenue'},
    {id:'b', sceneId:'square', title:'Plac Wolności'}
  ]})
  const route = viewer.route
  back.addEventListener('click', () => route.previous())
  next.addEventListener('click', () => route.next())
  play.addEventListener('click', () => {
    const s = route.snapshot
    if (running(s.state)) return route.pause()
    if (s.state === 'error') return viewer.retry()
    const request = s.waiting ? route.replay() : route.play()
    request.catch(() => { status.value = 'Press Play to try again' })
  })
</script>
</html>
```

If controls overlap the panorama, reserve space for text with `--avansel-safe-top` and `--avansel-safe-bottom` on the viewer container. To embed fullscreen controls, give the iframe a title and fullscreen permission. Calling `setScenes` replaces the route and removes its toolbar. Remove host listeners and call `viewer.destroy()` when leaving the page.

The [release examples](https://github.com/avansel/viewer/tree/v0.13.1/examples) include a local timeline, a JSON file, camera and caption guides, and two ways to control the same route.

## Multimedia <a id="media"></a>

Mix photographs, flat video, 360° video and panoramas in the same `setScenes` list. The host chooses when to call `goToScene(id)`. You can let people explore the last frame of a video or use the [mediaEnded event](/api/#mediaEnded) to reveal a Next button.

Each program below is a complete page. Copy it into an HTML file and serve it over HTTP. The photos come from the Poznań examples. Both silent videos show the same animated sky. The audio example uses separate sound files.

### Flat photographs <a id="photo"></a>

[Open the photograph](/examples/photo/). Scroll or pinch to zoom towards a detail. Drag to move the enlarged picture. With Inertia, a quick release keeps the frame moving until it slows down or hits an edge. Hold still before releasing to stop. Classic uses smooth following. Both modes use the same settings as panoramas.

`type:'image'` preserves the aspect ratio. The default `fit:'contain'` shows the whole image. Use `cover` to fill the stage. Align the image with `x` and `y` from 0 (left or top) to 1 (right or bottom). Both default to 0.5. Zoom stops at 1× on the way out. Larger sources allow a closer look, with a minimum automatic limit of 2×. Set `maxZoom` to choose the limit yourself, including 1 to lock it.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flat photograph</title>
<div id="stage" style="height:70vh"></div>
<button id="pan" disabled>Pan across</button>
<button id="reset" disabled>Reset</button>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.getElementById('stage')).start()
  const assets = 'https://avansel.github.io/assets/'
  const pan = document.getElementById('pan')
  const reset = document.getElementById('reset')
  viewer.canvas.addEventListener('sceneChanged', () => {
    pan.removeAttribute('disabled')
    reset.removeAttribute('disabled')
  })
  viewer.setScenes([{
    id:'square', type:'image', source:assets+'previews/square.jpg',
    options:{fit:'cover'}
  }])
  pan.onclick = () => {
    viewer.setFraming({x:0, zoom:1.6})
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    viewer.animateFraming({x:1, zoom:2}, {duration:reduce ? 0 : 4})
  }
  reset.onclick = () => viewer.resetFraming()
</script>
</html>
```

[animateFraming](/api/#animateFraming) returns a handle with pause, resume and cancel. It uses the viewer render loop, so you can move across a paused video as well. Dragging, zooming, setting a new frame or changing scenes interrupts the move. Read `getFraming()` or listen for [framingChanged](/api/#framingChanged). On panoramic scenes use `getView()` and `animateView()` instead.

### Tiled photographs <a id="large-photo"></a>

[Zoom into the tiled market photograph](/examples/large-photo/). This example displays the unfolded panorama as one rectangular image. It loads the base layer first, then requests higher resolution tiles for visible areas.

Supply a rectangular pyramid in order of increasing width. Each level specifies its width as `size`, its `height` and its tile edge in pixels. Keep the same aspect ratio up to rounding. The resolver receives face `f` and zero-based level, column and row. Crop partial tiles at the right and bottom edges. The cube converter above produces a different layout.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tiled photograph</title>
<div id="stage" style="height:70vh"></div>
<button id="detail" disabled>Look closer</button>
<button id="reset" disabled>Reset</button>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.getElementById('stage')).start()
  const assets = 'https://avansel.github.io/assets/'
  const detail = document.getElementById('detail')
  const reset = document.getElementById('reset')
  viewer.canvas.addEventListener('sceneChanged', () => {
    detail.removeAttribute('disabled')
    reset.removeAttribute('disabled')
  })
  viewer.setScenes([{
    id:'city', type:'image', options:{fit:'cover'},
    levels:[1024,2048,4096].map(size => ({size, height:size/2, tileSize:1024})),
    source:() => (face,z,x,y) => assets+'media/tiles/'+z+'/'+face+'/'+x+'_'+y+'.jpg'
  }])
  detail.onclick = () => viewer.setFraming({x:0.25, y:0.43, zoom:3})
  reset.onclick = () => viewer.resetFraming()
</script>
</html>
```

### Flat video <a id="video"></a>

[Play the flat video](/examples/video/). The same fitting, pan and zoom controls apply while playing and paused. A video starts paused. With `defer:true`, supply a poster so the viewer can show a frame without requesting the clip until the first play or seek.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flat video</title>
<div id="stage" style="height:70vh"></div>
<button id="play" disabled>Play or pause</button>
<button id="seek" disabled>Jump to 4 seconds</button>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.getElementById('stage')).start()
  const assets = 'https://avansel.github.io/assets/'
  const play = document.getElementById('play')
  const seek = document.getElementById('seek')
  viewer.canvas.addEventListener('sceneChanged', () => {
    play.removeAttribute('disabled')
    seek.removeAttribute('disabled')
  })
  viewer.setScenes([{
    id:'lake', type:'video', source:assets+'media/lake.webm',
    options:{fit:'cover', poster:assets+'media/lake.jpg', defer:true}
  }])
  play.onclick = async () => {
    const clip = viewer.media
    if (!clip) return
    if (!clip.paused) return clip.pause()
    try { await (clip.ended ? clip.replay() : clip.play()) }
    catch (error) { console.warn(error) }
  }
  seek.onclick = () => viewer.media?.seek(4)
</script>
</html>
```

Read [viewer.media](/api/#media) again after a scene change. The handle exposes `currentTime`, `duration` (possibly NaN before metadata), `paused`, `ended`, `loop`, `volume` and `muted`. Use `seek(seconds)`, `setLoop(true)`, `setMuted(true)` and `setVolume(0.5)`. The default volume is 1, mute and loop are off. Call `play()` from a user action and handle rejection. `viewer.stop()` stops rendering independently of playback. Use `viewer.destroy()` to release everything on unmount.

### 360° video <a id="video360"></a>

[Look around the northern lights](/examples/video360/). Drag, pinch and zoom during playback, on pause or on the last frame. Use a full mono 2∶1 equirectangular video with a matching poster. The default seam is at longitude 0° and the center is at 180°. As with a sphere, you can configure `align`, `yawOffset`, `minFov`, hotspots and polygons.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>360° video</title>
<div id="stage" style="height:70vh"></div>
<button id="play" disabled>Play or pause</button>
<button id="turn" disabled>Turn right</button>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.getElementById('stage')).start()
  const assets = 'https://avansel.github.io/assets/'
  const play = document.getElementById('play')
  const turn = document.getElementById('turn')
  viewer.canvas.addEventListener('sceneChanged', () => {
    play.removeAttribute('disabled')
    turn.removeAttribute('disabled')
  })
  viewer.setScenes([{
    id:'sky', type:'video360', source:assets+'media/aurora.webm',
    view:{lng:190, lat:12, fov:72},
    options:{poster:assets+'media/aurora.jpg', defer:true, minFov:25}
  }])
  play.onclick = async () => {
    const clip = viewer.media
    if (!clip) return
    if (!clip.paused) return clip.pause()
    try { await (clip.ended ? clip.replay() : clip.play()) }
    catch (error) { console.warn(error) }
  }
  turn.onclick = () => viewer.setView({lng:viewer.getView().lng+90})
</script>
</html>
```

These examples use WebM with VP9. Check codec and resolution support on your target devices. Serve the correct MIME type and HTTP byte ranges for seeking. Cross-origin posters, media and range responses must allow anonymous CORS. For sensors, serve over HTTPS or localhost.

### Media inserts <a id="media-inserts"></a>

[Compare both placements](/examples/media-inserts/). Select the hotspot for an overlay or use Place screen to anchor a clip where you are looking. An overlay pauses the scene video and locks camera input. Close it or press Escape to restore the view and resume a previously playing video. Independent tracks keep playing.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Media inserts</title>
<div id="stage" style="height:70vh"></div>
<button id="place" disabled>Place screen</button>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.getElementById('stage')).start()
  const assets = 'https://avansel.github.io/assets/'
  const place = document.getElementById('place')
  viewer.canvas.addEventListener('sceneChanged', () => {
    place.removeAttribute('disabled')
  })
  viewer.setScenes([{
    id:'street', type:'sphere', source:assets+'images/poznan/avenue.jpg',
    view:{lng:273.5, lat:5, fov:71},
    hotspots:[{id:'watch', lng:273.5, lat:4, label:'Watch', insert:{
      type:'video', placement:'overlay', label:'Northern lights',
      source:assets+'media/lake.webm'
    }}]
  }])
  place.onclick = () => {
    const {lng, lat} = viewer.getView()
    viewer.openMedia({
      type:'video', placement:'world', label:'Northern lights',
      source:assets+'media/lake.webm', lng, lat, width:40,
      labels:{play:'Start', pause:'Pause', close:'Dismiss'}
    })
  }
</script>
</html>
```

A hotspot can have a target or an insert. Cancel `hotspotClick` to handle it yourself. Set `type:'image'` for a still. World width and optional height are angles between 0° and 180°, exclusive. Omit height to preserve aspect ratio. A new insert replaces the previous one. Access the video through `viewer.insertMedia`. Use `closeMedia()` to dismiss it.

### Audio mixer <a id="audio"></a>

[Listen to the audio mixer](/examples/audio/). Play the fountain, then start the guide. The mixer lowers the water to 25% over 0.2 seconds. When the voice pauses or ends, the water returns to its previous level.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Audio mixer</title>
<div id="stage" style="height:70vh"></div>
<button id="water" disabled>Play or pause fountain</button>
<button id="voice" disabled>Play or pause guide</button>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.getElementById('stage')).start()
  const assets = 'https://avansel.github.io/assets/'
  const water = document.getElementById('water')
  const voice = document.getElementById('voice')
  viewer.canvas.addEventListener('sceneChanged', () => {
    water.removeAttribute('disabled')
    voice.removeAttribute('disabled')
  })
  viewer.setScenes([{
    id:'fountain', type:'sphere', source:assets+'images/poznan/fountain.jpg',
    view:{lng:223, lat:9, fov:88}
  }])
  const {audio} = viewer
  audio.setDucking(0.25, 0.2)
  async function toggleTrack(id, kind, file) {
    try {
      await audio.unlock()
      const track = audio.getTrack(id) ?? audio.addTrack({
        id, kind, source:assets+'media/'+file, loop:kind==='ambience'
      })
      if (!track.paused) return track.pause()
      await (track.ended ? track.replay() : track.play())
    } catch (error) { console.warn(error) }
  }
  water.onclick = () => toggleTrack('water', 'ambience', 'fountain.wav')
  voice.onclick = () => toggleTrack('voice', 'narration', 'guide.wav')
</script>
</html>
```

Call `audio.unlock()` directly from a gesture. Add scene tracks after the scene loads. Use unique IDs. Tracks start paused and share the [playback controls](/api/#Playback). Set `scope:'tour'` to keep a track across successful scene changes, or `removeTrack(id)` to release it. The initial `offset` is in seconds. Replay and looping start at zero.

- `audio.setVolume(0.8)` and `audio.setMuted(true)` cover tracks and native video sound. Volume ranges from 0 to 1. Native video volume depends on platform support. Use PCM WAV or another Web Audio compatible source for separate tracks.
- `track.fadeTo(0.4, 1.5)` changes gain over 1.5 seconds. Set `direction:{lng:90,lat:0}` on a track to pan it in stereo relative to the camera heading.
- `narration` lowers `music` and `ambience` until the last audible voice stops. Effects and video retain their levels. Set `language:'en'` on a narration track and call `audio.setLanguage('en')` to pause other tagged voices. Start the chosen track explicitly. Pass null to clear the selection.

### Playback events <a id="media-events"></a>

Subscribe on `viewer.canvas`. For [mediaReady](/api/#mediaReady), [mediaChange](/api/#mediaChange), [mediaEnded](/api/#mediaEnded), [mediaBlocked](/api/#mediaBlocked) and [mediaError](/api/#mediaError), inspect `event.detail.role` for `scene`, `insert` or `track`. A poster and a decoded frame can each signal readiness. [insertChanged](/api/#insertChanged) reports opening, ready and closed. Initial loading failures still use [panoError](/api/#panoError) and `retry()`. A failed replacement leaves the current scene available.

## Camera and clicks <a id="camera"></a>

Angles use degrees. Longitude 90 faces front and 180 faces right. Positive latitude looks up. Field of view is vertical. The optional second argument to `setView` enables a smooth transition while the viewer is running.

```js
viewer.setView({lat:5, lng:90, fov:65})
viewer.setView({lng:160}, true)
const saved = viewer.getView()

viewer.canvas.addEventListener('panoClick', ({detail}) => {
  const direction = viewer.screenToView(detail.clientX, detail.clientY)
  console.log(direction.lat, direction.lng)
  console.log(viewer.viewToScreen(direction)) // x, y and visible
})
```

A click or a tap emits one `panoClick`. Moving the camera emits `cameraMove` and changing zoom emits `fovChanged`. Screen coordinates are in viewport pixels.

### Mouse modes <a id="mouse"></a>

Try **Classic** and **Inertia** at the top of the [virtual tour](/examples/tour/) or the [single panorama](/examples/sphere/) with a mouse. Drag the same distance and release while moving.

* **Inertia** is the default. The grabbed point follows the pointer at 1× sensitivity. Release to coast in the same direction. Speed drops to 10% in 360 ms. Hold still for 300 ms before releasing to stop in place.
* **Classic** uses the 0.3.2 behavior. The camera smoothly approaches the point set by your drag and settles there after release.

Switch modes at any time. The method returns the viewer. The selection stays in effect across scene changes and leaves touch and pen input unchanged.

```js
viewer.setMouseMode('classic')  // Use the original smoothing
viewer.setMouseMode('inertia')  // Restore the default
```

A new drag, wheel zoom, camera animation or `setView` stops the coast. Changing modes also stops any leftover mouse motion.

Call `viewer.withTween(false)` for immediate dragging and zoom in either mode. This also applies `setView(view, true)` immediately. Restore the selected mouse behavior with `viewer.withTween(true)`. Explicit animations work in both settings.

## Mouse hover <a id="mouse-hover"></a>

[Try it on Aleje Marcinkowskiego in Poznań](/examples/mouse-hover/). Move the pointer right without clicking. The camera turns slightly right, so the avenue slides left. Move back to the center or leave the viewer to ease back. Drag to turn normally.

```html
<div id="avenue" style="height: 420px"></div>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.querySelector('#avenue'))
  viewer.setMouseHover({ enabled: true, maxAngle: 2, smoothing: 0.18 })
    .sphere('/assets/images/poznan/avenue.jpg')
    .setView({ lat: 5, lng: 273.5, fov: 71 })
    .start()
</script>
```

Replace the image path with your own 2:1 panorama. Hover starts disabled. Pass `true` or `false` to toggle it. An object changes just the supplied settings. Unknown options or invalid values throw.

- `maxAngle` limits each axis in degrees (0–15, default 2). At high zoom the limit is at most 8% of the vertical field of view.
- `smoothing` is a nonnegative time constant in seconds (default 0.18). Larger values ease more slowly. Zero applies the offset on the next frame.

Touch, gyroscope and reduced motion leave hover inactive. The offset follows auto-rotation, stays aligned with hotspots and clears on a scene change. Use `getView()` to save the underlying view. Projection methods include hover. Hover alone emits `viewChanged` without a `cameraMove` event.

## Auto-rotate <a id="auto-rotate"></a>

[Try autoplay with a panorama](/examples/auto-rotate/). Use **Left** or **Right** to change direction. Drag, pinch or zoom to take control. Open **Timing and easing** and use **Replay start** to try a new delay. **Switch scene** loads another panorama.

Automatic rotation is off by default. Enable it before or after loading an image. Call `start()` to run the viewer.

```js
viewer.setAutoRotate(true)
```

The default camera waits 3 seconds after the first usable panorama appears, then accelerates to the right over 2 seconds. At a steady 3°/s a full turn takes 120 seconds. Pitch and zoom stay unchanged. Motion continues through 360° until interrupted.

### Speed, direction and easing

```js
viewer.setAutoRotate({
  enabled: true,
  direction: 'left',
  speed: 6,
  delay: 1,
  accelerationDuration: 2,
  accelerationEasing: t => t * t,
  resumeAfterInteraction: true,
  resumeDelay: 4,
  decelerationDuration: 1,
  decelerationEasing: 'easeOutSine'
})
```

Pass only the fields you want to change. For example, `viewer.setAutoRotate({speed: 8, direction: 'right'})` eases from the current signed velocity. A settings update preserves the current enabled flag unless you supply `enabled`. All time values use seconds. Speeds and times must be finite and nonnegative. Invalid settings throw before changing the current configuration.

| Option | Default | Behavior |
| --- | --- | --- |
| `enabled` | `false` | Enable with `true` or brake with `false`. |
| `delay` | `3` | Wait after each successful panorama load. |
| `speed` | `3` | Degrees per second. Zero holds the view after the ramp. |
| `direction` | `'right'` | Choose `'left'` or `'right'`. |
| `accelerationDuration` | `2` | Ramp to the requested speed. Zero starts immediately. |
| `accelerationEasing` | `'easeInOutCubic'` | Curve for starting and changing velocity. |
| `resumeAfterInteraction` | `true` | Set to `false` to wait for an explicit resume. |
| `resumeDelay` | `5` | Quiet time after the camera is free. |
| `decelerationDuration` | `1` | Brake after a stop command. Zero stops instantly. |
| `decelerationEasing` | `'easeOutCubic'` | Curve for braking. |
| `allowReducedMotion` | `false` | Override the system preference only after explicit user consent. |

Both easing settings accept any of the 13 [Tween presets](#tweens) or a function that maps progress from 0 to 1 to a finite fraction. Custom results are clamped to that range. The easing controls angular speed. The viewer integrates that speed on its existing frame clock.

### Pause, resume and stop

Provide visible controls that visitors can reach with a keyboard. These buttons work with the `viewer` from [Quick start](#start-here).

```html
<button id="pause">Pause rotation</button>
<button id="resume">Resume rotation</button>
<button id="stop">Stop rotation</button>
<button id="start">Start rotation</button>
```

```js
document.querySelector('#pause').onclick = () => viewer.pauseAutoRotate()
document.querySelector('#resume').onclick = () => viewer.resumeAutoRotate()
document.querySelector('#stop').onclick = () => viewer.stopAutoRotate()
document.querySelector('#start').onclick = () => {
  viewer.setAutoRotate({allowReducedMotion: true}).startAutoRotate()
}
```

* Pause freezes the ramp or countdown. Resume continues it. After manual interruption with idle resume disabled, Resume begins a fresh ramp.
* Stop and `setAutoRotate(false)` brake to zero and stay disabled across scene changes. Start enables rotation and skips the delay on a ready panorama. During loading it waits for the new image and its configured delay.
* Drag, touch, pinch, zoom, hotspot activation, `setView` and `animateView` interrupt motion immediately. Inactivity starts after release, mouse inertia, smoothing and camera animations have finished. A paused camera tween retains camera control. Keyboard controls in the demo call `setView`.
* A new scene cancels the previous motion. The next successful `panoLoad` starts its delay. Detail tiles leave the clock alone. A failed replacement leaves the previous view still until a successful load. Scene navigation stays manual.
* Hidden pages and `viewer.stop()` suspend the clock. Returning to the page or calling `viewer.start()` skips hidden time. `viewer.destroy()` releases the motion and event listeners.
* `prefers-reduced-motion: reduce` suppresses automatic rotation by default. Keep the override in a visitor-initiated Start handler.

Read `viewer.getAutoRotate()` for a snapshot. `state` is `disabled`, `waiting`, `accelerating`, `rotating`, `decelerating` or `paused`. During braking, `enabled` is false and `running` stays true until motion ends. `velocity` is signed in degrees per second, positive to the right. `remainingDelay` is in seconds. `reducedMotion` reports the system preference.

## Tween animations <a id="tweens"></a>

[Open the interactive example](/examples/tweens/). Start with **All channels** to cross the longitude seam while a hotspot moves and a screen label slides. **Retarget** reverses the selected channels from their displayed values. Try **Pause**, **Resume**, **Cancel** and **Switch scene**. Drag or zoom while playing to take control of the camera. The velocity readout and blend bar are independent numbers. For continuous rotation, use the [auto-rotate example](/examples/auto-rotate/).

### Camera motion

`viewer.animateView(view, options)` starts one camera animation and returns a `TweenHandle`. Give it any subset of `lng`, `lat` and `fov` in degrees. Missing fields stay at their displayed values. A new call replaces the entire camera animation, including paused or delayed motion.

* The default `longitude: 'shortest'` crosses 350° → 10° by moving forward 20°. A 180° tie goes in the decreasing direction. Use `longitude: 'direct'` for an unwrapped destination, for example 350° → 730° travels forward 380°. `getView().lng` stays in [0, 360).
* Latitude is clamped to −90° through 90°. Vertical FOV is clamped to the current panorama’s minimum and 130°. The minimum starts at 0.0055° and depends on the viewport and image resolution after loading. Wait for `panoLoad` before choosing a destination.
* Primary pointer down, pinch, wheel and `setView` cancel the camera channel. A call during an active pointer gesture throws. `cameraMove`, `fovChanged` and the detail-free `viewChanged` signal continue to update projections and visible tiles. A resize can also emit `viewChanged`.
* Starting `animateView` stops any remaining mouse inertia, including during the animation delay. Explicit animations use their own duration in both [input modes](#camera). `setView(view)` is immediate in either mode.

### Timing and easing

Supply `duration` in seconds and an optional `delay` in seconds (default 0). Both must be finite and nonnegative. Duration 0 writes the final value synchronously if there is no delay. Otherwise the final value is applied as the delay expires. With a positive duration, call `viewer.start()` to advance the clock. Hidden time is skipped and each visible frame advances at most 0.1 seconds, so stalls extend wall-clock duration.

`easing` defaults to `linear`. The exported `easings` object contains these presets.

* `linear` keeps constant speed.
* `easeInQuad`, `easeInCubic`, `easeInSine`, `easeInExpo` start slowly.
* `easeOutQuad`, `easeOutCubic`, `easeOutSine`, `easeOutExpo` slow down at the end.
* `easeInOutQuad`, `easeInOutCubic`, `easeInOutSine`, `easeInOutExpo` accelerate and then decelerate.

A custom function such as `easing: t => t * t` receives normalized time from 0 to 1. Return a finite progress value in that range unless deliberate overshoot is safe for your target. The exact endpoint bypasses custom easing and interpolation.

### Numeric channels and lifecycle

`viewer.animate(target, channel, options)` schedules a scalar or group of numeric values on the same render loop. The target is an object used for identity. The channel is a nonempty string. Give `from` and `to` finite numbers or matching nonempty records of finite numbers. The viewer snapshots both endpoints. Write the result to the target in `update(value)`. For example, supply `interpolate: (a, b, t) => a * (b / a) ** t` for geometric interpolation between two positive numbers.

A new writer replaces only the matching target and channel. Different channels run together, so give each property one owner. Pass the hotspot button or polygon element as the target for automatic cancellation on removal. Before removing your own label, call `viewer.cancelAnimations(label)`. For a separate clock outside Viewer, create `new Tweens()`, call `start(target, channel, options)`, supply elapsed seconds to `tick(delta)` and use `cancel(target?, channel?)` to cancel matching jobs. Import `Tweens` from the same module as `Avansel`.

* Both viewer methods start immediately. A handle’s `state` is `running`, `paused`, `completed` or `cancelled`. Use `pause()` and `resume()` to freeze and continue the delay or motion. `cancel()` leaves the displayed value in place. Completed and cancelled handles cannot restart.
* Optional `onComplete()` and `onCancel()` are mutually exclusive and run at most once, possibly before the call returns. `viewer.stop()`, `destroy()` and scene replacement cancel viewer jobs. Navigation cancels on request and clears any intervening jobs when the replacement is ready. Failed loads leave the previous image visible without restarting cancelled motion.
* Invalid timing, values, channels or callback types and unknown presets throw before replacing a valid animation. Errors inside an active easing, interpolator or update cancel that channel and are reported to the browser. Starting a viewer animation after destruction throws.

### Copy and run

Save this as `index.html` and serve it over HTTP or HTTPS. The same API is available through `import { Avansel } from 'avansel'` with a bundler. The [full demo source](https://github.com/avansel/avansel.github.io/blob/main/source/_assets/js/tweens.js) also shows separate position and appearance channels.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Animate a camera and a hotspot</title>
<style>#view { height: 65vh } button { padding: 12px }</style>
<div id="view"></div>
<button id="play" disabled>Play</button>
<button id="stop">Cancel</button>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'

  const host = document.querySelector('#view')
  const viewer = new Avansel(host)
  const play = document.getElementById('play')
  if (!(play instanceof HTMLButtonElement)) throw Error('Play button missing')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let jobs = []
  const cancel = () => jobs.forEach(job => job.cancel())
  document.getElementById('stop').onclick = cancel
  viewer.canvas.addEventListener('panoLoad', () => {
    viewer.addHotspot({id:'pin', label:'Play again', lat:0, lng:90})
    const pin = host.querySelector('.avansel-hotspot')
    play.disabled = false
    play.onclick = () => {
      cancel()
      viewer.setView({lng:90, lat:0, fov:80})
      viewer.updateHotspot('pin', {lat:0, lng:90})
      /** @type {import('avansel').TweenTiming} */
      const timing = {duration:reduced.matches ? 0 : 2, easing:'easeInOutCubic'}
      jobs = [
        viewer.animateView({lng:120, lat:5, fov:70}, timing),
        viewer.animate(pin, 'position', {
          ...timing, from:{lat:0, lng:90}, to:{lat:5, lng:120},
          update: position => viewer.updateHotspot('pin', position)
        })
      ]
    }
    viewer.canvas.addEventListener('hotspotClick', () => play.click())
  }, {once:true})
  viewer.sphere('https://avansel.github.io/assets/images/poznan/avenue.jpg', {minFov:12}).start()
</script>
</html>
```

### Input and accessibility

Use a WebGL-capable browser with ES modules and Pointer Events. The demo provides native buttons and selects, keyboard focus and a status message. Focus the panorama to use the arrow keys, +, − and Home. The demo defaults to **Instant** when the operating system requests reduced motion. Selecting a duration opts into movement. The library leaves this choice to your application. Offer a way to stop motion and keep essential information available without animation.

The automated Linux test matrix covers Chromium 141, Firefox 142 and WebKit 26 with software WebGL. Those engine versions describe test coverage. Minimum browser versions have not been established. Touch emulation cannot establish physical device compatibility. Verify the target browser and GPU before deployment, especially Safari on macOS, iPhone and iPad, Chrome on Android, and Edge on Windows.

## Gyroscope <a id="gyroscope"></a>

[Try the gyroscope on a phone](/examples/gyroscope/). Open the page over HTTPS. Hold the phone upright, tap **Enable gyroscope** and allow access if asked. Slowly turn right or look up. Try **Recenter**, rotate the screen and switch scenes. Drag or zoom at any time. A desktop browser may expose an API without providing any readings.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Look around</title>
<div id="pano" style="height:70vh"></div>
<button id="toggle">Enable gyroscope</button>
<button id="center">Recenter</button>
<output id="status" aria-live="polite"></output>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.querySelector('#pano'))
  const status = document.querySelector('#status')
  const toggle = document.querySelector('#toggle')
  const center = document.querySelector('#center')
  if (!(toggle instanceof HTMLButtonElement && center instanceof HTMLButtonElement)) throw Error('Missing buttons')
  const refresh = () => {
    const state = viewer.getGyroscopeState()
    status.textContent = state
    center.disabled = state !== 'active'
    toggle.disabled = state === 'unsupported'
    const on = ['active','requesting','starting','paused'].includes(state)
    toggle.textContent = on ? 'Disable gyroscope' : 'Enable gyroscope'
    toggle.onclick = () => {
      if (on) viewer.disableGyroscope()
      else viewer.enableGyroscope().then(refresh)
      refresh()
    }
  }
  center.onclick = () => viewer.recenterGyroscope()
  viewer.canvas.addEventListener('gyroscopeChange',refresh)
  refresh()
  viewer.sphere('https://avansel.github.io/assets/images/poznan/avenue.jpg', {minFov:12}).start()
</script>
</html>
```

**Access and fallback.** Motion is off initially. Call `enableGyroscope()` directly from the button handler. The result is a promise of a [session state](/api/#GyroscopeState). On gated browsers the state goes from `permission-required` to `requesting`. The viewer waits in `starting` until the first finite reading. Only `active` controls the camera. On `unsupported`, `denied` or `error`, leave drag and zoom available. The viewer never stores sensor readings persistently or transmits them.

**Direct tracking.** Starting in 0.7.0, the first valid reading sets the reference. On each frame the viewer uses the latest reading with no added smoothing. The sensor, operating system, browser and display still affect response time. In the [phone demo](/examples/gyroscope/), turn, stop and compare **Off · Direct** with **Light · 20 ms** and **Smooth · 85 ms**. Larger values reduce jitter and add lag.

```js
// Call one of these from a button handler.
await viewer.enableGyroscope()                       // Direct tracking
// await viewer.enableGyroscope({ smoothing: 0.02 })  // Light filtering
// await viewer.enableGyroscope({ smoothing: 0.085 }) // Previous 0.6.0 default
```

Call `enableGyroscope` again during an active session to change the filter without another permission prompt. Pass `{smoothing: 0}` for direct tracking on 0.6.0 and later.

**Options.** Both options use seconds. `smoothing` is a nonnegative filter time constant, with a default of 0. The initial `timeout` defaults to 3 and must be greater than 0 and at most 60. Missing valid samples for 10 seconds during use ends the session with an error. Use the enable button to retry.

**Camera ownership.** The first sample calibrates to the displayed view, with a level horizon and no absolute compass requirement. Screen rotation, recentering, a new scene or a manual drag rebase the reference. Turning directly through vertical can suppress yaw near the pole. Pinch and wheel still zoom. Enabling cancels a conflicting camera tween when readings begin. Disable before calling `animateView`. Use `setView` to establish a new starting view. Autoplay waits while motion input is active and follows its interaction settings after disable. Stop and hidden pages suspend listening. Start or visibility restores listening and recalibrates.

**Embedding.** Your top-level page must allow both features in its Permissions Policy. For a cross-origin frame delegate them explicitly. A stricter ancestor policy or webview can still block access. [Permission model](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static).

```html
<iframe title="Motion panorama" src="https://avansel.github.io/examples/gyroscope/"
  allow="accelerometer; gyroscope" style="width:100%;height:520px;border:0"></iframe>
```

## Navigation <a id="navigation"></a>

[Start on Plac Wolności](https://avansel.com/t/dd1b0fed-297b-5253-b3b4-03cd2fad01ec?scene=01a2b9a8-9f6b-7595-b470-967050b0550a&lang=en) and select **Fontanna Wolności** on the wooden walkway. After the step, turn around to find **Plac Wolności**. In the [transition demo](/examples/navigation/), compare **Walk forward** with **Scene default**. The former puts the return arrow behind you. The latter uses the starting view saved for the photograph.

The two settings solve different problems. `navigation:'walkthrough'` chooses the facing direction. The return marker at 33.08° gives an arrival longitude of 213.08°. `transition:{type:'walk-in',duration:0.9}` animates the change in 0.9 seconds. Both views show the same path. For the longer jump to Stary Rynek, the tour uses a 0.6 second dissolve.

**Keep direction** uses the two example reference angles below. They differ by 40° and align the walkway approximately. They are illustrative, not surveyed compass readings.

Set `northLng` to the local longitude of a shared reference such as the same hallway direction. Zero is a valid calibration. An omitted value means unknown. It is independent of the initial view, EXIF orientation, sphere alignment and texture yaw offset. Leave all marker coordinates in the local frame. Longitudes increase clockwise, with 90° at the front and 180° to the right. Use `mapHeading(lng, sourceNorth, targetNorth)` for the wrapped sum `lng - sourceNorth + targetNorth`.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Two-way tour</title>
<div id="pano" style="height:70vh"></div>
<button id="walk">Walk forward</button>
<button id="keep">Keep direction</button>
<button id="custom">Custom view</button>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'
  const viewer = new Avansel(document.querySelector('#pano'))
  const images = 'https://avansel.github.io/assets/images/poznan/'
  /** @type {import('avansel').SceneSpec[]} */
  const scenes = [
    { id:'square', type:'sphere', options:{minFov:12}, source:images+'square.jpg', northLng:83.1,
      view:{lat:6,lng:174,fov:70},
      hotspots:[{id:'path', label:'Fontanna Wolności', target:'fountain',
        lat:-2.38, lng:173.12, reverseHotspotId:'return'}] },
    { id:'fountain', type:'sphere', options:{minFov:12}, source:images+'fountain.jpg', northLng:123.1,
      view:{lat:9,lng:223,fov:88},
      hotspots:[{id:'return', label:'Plac Wolności', target:'square',
        lat:-5.01, lng:33.08, reverseHotspotId:'path'}] }
  ]
  viewer.setScenes(scenes, {navigation:'walkthrough', transition:{type:'walk-in',duration:0.9}}).start()
  function go(options) {
    const id = viewer.getSceneId()
    if (id) viewer.goToScene(id === 'square' ? 'fountain' : 'square', options)
  }
  document.getElementById('walk').onclick = () => go({navigation:'walkthrough'})
  document.getElementById('keep').onclick = () => go({navigation:'keep-direction'})
  document.getElementById('custom').onclick = () => go({
    arrival:{lng:120,lat:0,fov:55}, transition:{type:'fly-in',duration:0.9,zoom:1.35}
  })
</script>
</html>
```

* **Default** (`default-view`) uses the destination view. Omitted fields start at longitude 90°, latitude 0°, FOV 70°. New catalogs and direct entry use this rule.
* **Keep direction** (`keep-direction`) uses the actual camera at the instant of navigation, even for an off-center click. Both scenes need calibration. Without it the authored view wins.
* **Walkthrough** (`walkthrough`) uses the destination hotspot pointing back to the source, plus 180°. Supply `reverseHotspotId` when several links return to the same scene. A missing or ambiguous return link falls back to keep-direction if calibrated, otherwise to the destination view. Polygons and programmatic calls use the same rule. The reverse target must be a hotspot.
* **Custom arrival** (`arrival:{lng:120,lat:0,fov:55}`) overrides navigation for this link. Omitted fields use the target view. Use this for stairs or deliberately different compositions.

For keep-direction and walkthrough, pitch and FOV are preserved within destination limits. To use the target pitch and retain zoom, set `navigation:{mode:'walkthrough',keepPitch:false,keepFov:true}`. Programmatic options on `goToScene` apply to that call. A hotspot or polygon supplies its own options on activation. Each supplied navigation or transition setting replaces the corresponding tour default. A custom arrival takes priority. The request captures the source view before loading. Dragging during loading does not change this arrival. Retries reuse it. The latest request wins and failures leave the active scene visible. Use [resolveArrival](/api/#resolveArrival) to preview a choice and [sceneChanged](/api/#sceneChanged) to inspect the resolved mode and fallback.

## Scene transitions <a id="transitions"></a>

[Try all three effects](/examples/navigation/). Change the effect, open **Curve and zoom**, then choose a destination. Use the same options on a tour, hotspot, polygon or navigation call.

```js
viewer.goToScene('fountain', {
  navigation: 'keep-direction',
  transition: {type:'fly-in', duration:0.6, easing:'easeInOutCubic', zoom:1.25, center:{x:0.5,y:0.5}}
})
```

* `none` is the default. The scene switches as soon as the new base image is ready.
* `crossfade` dissolves the old frame into the new one.
* `walk-in` moves both panoramas at the same relative speed around the same point. It ramps up for the first 20% of the duration, dissolves between views at a steady speed over the middle 60%, then eases into the final view.
* `fly-in` reveals the new image radially while magnifying the outgoing one. It falls back to crossfade without CSS mask support.

### Walk-in zoom

Use `transition:'walk-in'` for a synchronized 1.2 second move. In the [interactive tour](/examples/navigation/), adjust **Duration** and **Speed** before switching scenes. Use **Try static** to hold the destination still on the next change, then **Restore motion** to compare. In **Curve and zoom**, uncheck **Match speeds** to set the two magnifications independently.

```js
viewer.goToScene('square', {
  transition: {type:'walk-in', duration:1.2, speed:1}
})
```

The nonnegative speed multiplier defaults to 1. At 1× over 1.2 seconds the outgoing view grows to 1.15× and the destination starts at 1/1.15 (about 0.87×). A longer duration at the same speed increases the distance traveled. The outgoing scale is capped at 2×, and the 130° field-of-view limit can shorten both movements. Speed 0 gives a dissolve without zoom.

Set `zoom` to specify a fixed outgoing scale instead of speed. By default the incoming view starts at its reciprocal. Both projections use the same exponential scale curve and zoom center, including off-center hotspots. A custom easing overrides the default steady walking curve. For independent motion, supply `incomingZoom` (0.5–1). At 1 the destination stays still and the outgoing fade lasts the full duration. The temporary projection keeps `getView()` at the committed scene view. Interrupting the transition restores the exact destination projection. Other effects ignore speed and incoming scale.

Duration is finite nonnegative seconds. Crossfade and fly-in default to 0.6 seconds and `easeInOutCubic`. Zero, reduced motion, a stopped loop or unavailable frame capture switches immediately. Use a [named curve or function](#tweens) with finite output. Explicit zoom ranges from 1 to 2. Fly-in defaults to 1.25. The center uses fractions from 0 to 1 from the top left, defaulting to the clicked visible marker or the middle of the viewport. These are image effects. They do not simulate depth or change final FOV.

One outgoing frame of at most 1,048,576 pixels is kept temporarily. The destination faces its resolved heading from its first frame. The [transitionStart](/api/#transitionStart) event precedes sceneChanged and panoLoad for an animated switch. Wait for transitionEnd for interactive overlays. Drag, wheel, programmatic view changes, another load, a hidden page, stop, destroy or WebGL context loss can trigger transitionCancel. The destination stays committed. Overlays are hidden and automatic motion waits during the effect.

## Virtual tours <a id="tour"></a>

[Open the Poznań tour](/examples/tour/) and follow **Plac Wolności → Fontanna Wolności → Stary Rynek**. Use the previous and next buttons to retrace the route. The [scene definitions](https://github.com/avansel/avansel.github.io/blob/main/source/_assets/js/poznan.js) contain four panoramas and three pairs of arrows. [See the published tour on Avansel](https://avansel.com/t/dd1b0fed-297b-5253-b3b4-03cd2fad01ec?lang=en).

To start with just the square and the fountain, reuse the two scenes from [Navigation](#navigation). Give each arrow a unique ID and set its `reverseHotspotId` to the ID of the arrow pointing back. Here the first scene opens on the square.

```js
viewer.setScenes(scenes, 'square', {
  navigation:'walkthrough',
  transition:{type:'walk-in', duration:0.9}
}).start()
```

A tiled scene uses `type:'multires'`, `levels` and `source`. Call `goToScene(id)` to switch and `getSceneId()` to read the current scene. The viewer keeps the old scene visible until the replacement is ready. Listen for `sceneChanged` to read `detail.previous` and `detail.id`.

### Hotspots <a id="hotspots"></a>

[Explore Plac Wolności with interactive hotspots](/examples/hotspots/). A hotspot can link to a new scene or open information about a point. With the square scene active, add a labeled point and handle its click on the canvas.

```js
viewer.addHotspot({id:'deck', label:'Walkway', lat:-7, lng:175.5})
viewer.canvas.addEventListener('hotspotClick', ({detail}) => {
  if (detail.id === 'deck') console.log('Follow the wooden path into the fountain.')
})
```

Use `addHotspot(marker)`, `updateHotspot(id, changes)` and `removeHotspot(id)` for the active scene. Customize the buttons with `.avansel-hotspot`.

### Polygons <a id="polygons"></a>

[Select either glass wing of the fountain](/examples/polygons/). Add this outline to the square scene after it loads, or include an array of `polygons` in the scene definition. List corners in order within a hemisphere. Edges follow short arcs across longitude zero.

```js
viewer.addPolygon({
  id:'right', label:'Right wing',
  vertices:[
    {lat:13.6,lng:178.7}, {lat:10.4,lng:181.7}, {lat:4,lng:184.3},
    {lat:-1,lng:183}, {lat:-1.9,lng:176.9}, {lat:1.6,lng:179.1}, {lat:5.9,lng:176.9}
  ]
})
```

Use `updatePolygon(id, changes)` and `removePolygon(id)`. Style regions with CSS fill and stroke on `.avansel-polygon`. Hotspots and polygons support Enter and Space. The canvas emits `hotspotClick` and `polygonClick` with the ID, optional target and scene ID. Call `event.preventDefault()` to handle navigation yourself.

## Loading and errors <a id="events"></a>

Subscribe on `viewer.canvas` before loading. Each load event includes a request ID and the scene ID when available.

* `panoLoad` marks the first rendered frame of a sphere or a full fallback cube.
* `panoDetail` signals that visible detail tiles are ready. It can fire again as the camera moves.
* `panoError` provides the URL and a fatal flag. A missing detail tile leaves the base visible. A failed scene change preserves the current scene.

```js
viewer.canvas.addEventListener('panoError', ({detail}) => {
  console.warn(detail.requestId, detail.url, detail.fatal)
})
```

Use `viewer.retry()` to try the most recent load again. Call `viewer.stop()` to pause rendering, `viewer.start()` to resume or `viewer.destroy()` to release resources when leaving the page.
