---
extends: _layouts.example
section: body
demo: grid
heading: "16-level zoom"
sectionId: "multires"
hint: ""
title: "16-level zoom · Avansel Viewer"
description: "Interactive 360° panorama example with Avansel Viewer. "
---

<div id="pano-multires-16-levels" class="pano"></div>

<div class="zoom-controls" role="group" aria-label="Zoom controls" hidden>
  <button type="button" data-zoom="out" aria-label="Zoom out">−</button>
  <output aria-live="polite"></output>
  <button type="button" data-zoom="in" aria-label="Zoom in">+</button>
  <button type="button" data-zoom="max" aria-label="Go to level 16">Level 16</button>
  <button type="button" data-zoom="reset" aria-label="Reset view">Reset</button>
</div>
