---
extends: _layouts.example
section: body
description: "Explore 16 levels of generated JPEG tiles up to 16,777,216 pixels per cube face."
title: "16-level calibration cube | Avansel Panorama Viewer"
---

<div id="pano-multires-16-levels" class="pano"></div>

<div class="zoom-controls" role="group" aria-label="Zoom controls" hidden>
  <button type="button" data-zoom="out" aria-label="Zoom out">−</button>
  <output aria-live="polite"></output>
  <button type="button" data-zoom="in" aria-label="Zoom in">+</button>
  <button type="button" data-zoom="max" aria-label="Go to level 16">Level 16</button>
  <button type="button" data-zoom="reset" aria-label="Reset view">Reset</button>
</div>
