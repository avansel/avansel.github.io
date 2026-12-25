---
extends: _layouts.home
section: body
title: "Avansel Viewer"
description: "An open-source JavaScript viewer for 360° photos, multiresolution panoramas and virtual tours."
author: "Roman Grinev"
---

## Add a panorama

Give the container a height and point the viewer to a 2:1 equirectangular JPEG.

```html
<div id="pano" style="height: 400px"></div>
```

```js
import { Avansel } from "avansel"

new Avansel(document.querySelector('#pano'))
  .sphere('/assets/images/pano.jpg')
  .start()
```

[Install Avansel 0.3.0](/documentation/#install) or [try the interactive tour](/examples/tour/).

Drag to look around. Use the wheel or pinch to zoom.
