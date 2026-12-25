---
extends: _layouts.docs
section: body
title: "Avansel Viewer 0.3.1 documentation"
description: "Install the viewer, prepare tiled panoramas locally, control the camera and connect panoramic scenes."
---

# Quick start <a id="start-here"></a>

Save this page as `index.html` and serve it over HTTP or HTTPS. In the full-screen examples, drag to look around and scroll or pinch to zoom. The viewer needs WebGL and a container with a nonzero height.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My first panorama</title>
<style>body { margin: 0 } #pano { height: 100vh }</style>
<div id="pano"></div>
<script type="module">
  import { Avansel } from 'https://avansel.github.io/assets/build/avansel-0.3.1/avansel.js'

  const viewer = new Avansel(document.querySelector('#pano'))
  viewer.sphere('https://avansel.github.io/assets/images/pano.jpg').start()
</script>
</html>
```

## Installation <a id="install"></a>

### npm <a id="npm"></a>

Install the [0.3.1 release](https://github.com/avansel/viewer/releases/tag/v0.3.1) directly from GitHub. The package includes TypeScript declarations and a local conversion script.

```sh
npm install https://github.com/avansel/viewer/releases/download/v0.3.1/avansel-0.3.1.tgz
```

```js
import { Avansel } from 'avansel'

const viewer = new Avansel(document.querySelector('#pano'))
viewer.start()
```

### Browser module <a id="cdn"></a>

The quick start uses a [standalone ES module](/assets/build/avansel-0.3.1/avansel.js) with Three.js bundled. You can host this file yourself. For images served from another origin, allow your application's origin in the server's CORS response.

## Single panorama <a id="single-panorama"></a>

### Sphere <a id="sphere"></a>

Use a 2:1 equirectangular image. A single photo works well when it fits into one GPU texture. [Open the sphere in full screen](/examples/sphere/).

```js
viewer.sphere('/assets/images/park.jpg')
```

<div id="pano-sphere" style="height: 400px;" class="doc-pano"></div>

The default orientation preserves existing tours. Use `viewer.sphere(url, {align:'center'})` to put the center of the JPEG on the front face of a cube created with the converter below. For other converters, add a `yawOffset` in degrees.

### Multiresolution <a id="multires"></a>

The [five-level example](/examples/multires-1/) uses a 5,992 × 5,992 pixel cube face. Avansel first loads a small complete cube. It then requests the visible tiles for the current field of view. A fallback level has at most 8 × 8 tiles per face.

```js
const levels = [
  {tileSize:374, size:374, fallback:true},
  {tileSize:512, size:749},
  {tileSize:512, size:1498},
  {tileSize:512, size:2996},
  {tileSize:512, size:5992}
]
viewer.multires(levels, () => (face, level, x, y) =>
  `/assets/images/multires-1/${level + 1}/${face}${y}_${x}.jpg`
)
```

<div id="pano-multires" style="height: 400px;" class="doc-pano"></div>

The resolver receives a face, a zero-based level, a column and a row. The top-left tile is (0, 0). Only this example's directory names start at 1. Use up to 16 levels with increasing face sizes.

[Try all 16 levels](/examples/multires-2/) with the [calibration tile generator](https://tiles.grinev.studio/). Each requested image is a 512 × 512 JPEG. At level 16 each cube face spans 16,777,216 pixels per edge.

### Convert a JPEG locally <a id="convert"></a>

Use a 2:1 equirectangular JPEG, Node.js, FFmpeg with the v360 filter and ImageMagick 7. Install the package above. Run the following command from your project directory, choosing an output folder that does not exist yet.

```sh
node node_modules/avansel/examples/convert.mjs panorama.jpg tiles
```

The [conversion script](https://github.com/avansel/viewer/blob/v0.3.1/examples/convert.mjs) runs locally. It writes 30 JPEGs. Serve the resulting directory at `/tiles/`. The six faces are front, right, back, left, up and down. Each face has one base tile and four detail tiles ordered from left to right, then top to bottom.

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

## Virtual tours <a id="tour"></a>

[Explore the three-scene tour](/examples/tour/). Click the highlighted river or the button to change scenes. Each scene can specify its own view and navigation targets. Here is a two-scene version to start with.

```js
viewer.setScenes([
  {id:'canyon', type:'sphere', source:'/assets/images/pano.jpg',
   hotspots:[{id:'go', label:'Visit the park', lat:9, lng:90, target:'park'}]},
  {id:'park', type:'sphere', source:'/assets/images/park.jpg',
   view:{lat:0, lng:90, fov:70},
   hotspots:[{id:'back', label:'Back to the canyon', lat:0, lng:90, target:'canyon'}]}
], 'canyon')
```

A tiled scene uses `type:'multires'`, `levels` and `source`. Call `goToScene(id)` to switch and `getSceneId()` to read the current scene. The viewer keeps the old scene visible until the replacement is ready. Listen for `sceneChanged` to read `detail.previous` and `detail.id`.

### Hotspots <a id="hotspots"></a>

[Explore the park with interactive hotspots](/examples/hotspots/). A hotspot can link to a new scene or open information about a point. After a panorama has loaded, add a labeled point and handle its click on the canvas.

```js
viewer.addHotspot({id:'pond', label:'Pond', lat:-13, lng:351})
viewer.canvas.addEventListener('hotspotClick', ({detail}) => {
  if (detail.id === 'pond') console.log('The pond is beside the path.')
})
```

Use `addHotspot(marker)`, `updateHotspot(id, changes)` and `removeHotspot(id)` for the active scene. Customize the buttons with `.avansel-hotspot`.

### Polygons <a id="polygons"></a>

[Select regions in the canyon](/examples/polygons/). Add a region to the active scene after it loads, or include an array of `polygons` in the scene definition. List corners in order within a hemisphere. Edges follow short arcs across longitude zero.

```js
viewer.addPolygon({
  id:'river', label:'Go to the park', target:'park',
  vertices:[
    {lat:-11,lng:65}, {lat:-5,lng:87}, {lat:-3.5,lng:101},
    {lat:-6,lng:98}, {lat:-8,lng:103}, {lat:-11,lng:96}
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
