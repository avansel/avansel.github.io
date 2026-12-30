# Avansel Viewer website

[Avansel Viewer](https://avansel.github.io/) · [Documentation](https://avansel.github.io/documentation/) · [Viewer repository](https://github.com/avansel/viewer)

The GitHub Pages site uses Jigsaw, Tailwind CSS, local variable fonts and the versioned Avansel ES module. The first visit follows the operating system theme. The header button stores a light or dark preference in the browser.

## A walk through Poznań

Open [Plac Wolności](https://avansel.com/t/dd1b0fed-297b-5253-b3b4-03cd2fad01ec?scene=01a2b9a8-9f6b-7595-b470-967050b0550a&lang=en) in the published tour. Select **Fontanna Wolności** on the walkway, then turn around to find the return arrow. The demo matches these shots with a 0.9 second walk. The more distant views use a 0.6 second dissolve. See [the runnable code](https://avansel.github.io/documentation/#navigation) or follow the Studio guide in [English](https://avansel.com/en/help) and [Russian](https://avansel.com/ru/help).

Poznań photography © Roman Grinev. The examples use reduced web copies with faces blurred. The Viewer MIT license covers the software. Use your own images or obtain permission before reusing the photographs.

## Guided tours

[Walk with a guide](https://avansel.github.io/examples/guided-tour/) · [Continuous playback](https://avansel.github.io/examples/continuous/) · [Custom controls](https://avansel.github.io/examples/custom-controls/)

Use the [three copyable programs](https://avansel.github.io/documentation/#guided-tours) or see the [example implementation](source/_assets/js/guided.js). The demos combine the existing city panoramas, fountain audio and aurora clips. The media test covers the three routes, including manual waits, subtitles, automatic playback and page controls.

## Multimedia

[Guide and six programs](https://avansel.github.io/documentation/#media) · [Example controls](source/_assets/js/media.js)

The flat and 360° WebM clips are silent views of the same procedural aurora. The tiled photo uses the web copy of Stary Rynek. The fountain ambience and English guide are synthetic audio made for the mixer demo. Press Play to start media. The demos use local files and require no recording permissions.

## Try the examples

- [Mouse hover](https://avansel.github.io/examples/mouse-hover/)
- [Auto-rotate](https://avansel.github.io/examples/auto-rotate/)
- [Tween animations](https://avansel.github.io/examples/tweens/)
- [Four scenes in Poznań](https://avansel.github.io/examples/tour/) · [Walk-in comparison](https://avansel.github.io/examples/navigation/) · [Scene definitions](source/_assets/js/poznan.js)
- [Interactive hotspots](https://avansel.github.io/examples/hotspots/)
- [Selectable polygons](https://avansel.github.io/examples/polygons/)
- [Single sphere](https://avansel.github.io/examples/sphere/)
- [Partial panorama](https://avansel.github.io/examples/partial/)
- [Five-level image](https://avansel.github.io/examples/multires-1/)
- [16-level calibration cube](https://avansel.github.io/examples/multires-2/)

## Build

Use PHP 8.3, Composer and Node.js 22.

```sh
composer install
npm ci
NODE_OPTIONS=--no-experimental-require-module npm run prod
vendor/bin/jigsaw build production
npm run check
npx playwright install chromium firefox webkit
npm run test:tweens
npm run test:auto-rotate
npm run test:explore
npm run test:media
php -S 127.0.0.1:8000 -t build_production
```

On headless Linux, run `LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a npm run test:tweens` and `LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a npm run test:auto-rotate` to provide a virtual display for Firefox. The browser test serves files from the local production build, including the module and photograph used by the standalone sample.

The site is generated in `build_production/`. Edit Blade templates and Markdown in `source/`, client code and Tailwind styles in `source/_assets/`. The build copies the fonts and their licenses to the deployed site. The [tile generator](https://tiles.grinev.studio/) serves the calibration cube. All photographic examples use this repository’s own assets.

Pushing to `main` runs the Pages workflow. It checks local links, documentation anchors, images and the browser bundle before deploying.
