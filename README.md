# Avansel Viewer website

[Avansel Viewer](https://avansel.github.io/) · [Documentation](https://avansel.github.io/documentation/) · [Viewer repository](https://github.com/avansel/viewer)

The GitHub Pages site uses Jigsaw, Tailwind CSS, local variable fonts and the versioned Avansel ES module. The first visit follows the operating system theme. The header button stores a light or dark preference in the browser.

## Try the examples

- [Auto-rotate](https://avansel.github.io/examples/auto-rotate/)
- [Tween animations](https://avansel.github.io/examples/tweens/)
- [Three-scene tour](https://avansel.github.io/examples/tour/)
- [Interactive hotspots](https://avansel.github.io/examples/hotspots/)
- [Selectable polygons](https://avansel.github.io/examples/polygons/)
- [Single sphere](https://avansel.github.io/examples/sphere/)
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
php -S 127.0.0.1:8000 -t build_production
```

On headless Linux, run `LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a npm run test:tweens` and `LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a npm run test:auto-rotate` to provide a virtual display for Firefox. The browser test serves files from the local production build, including the module and photograph used by the standalone sample.

The site is generated in `build_production/`. Edit Blade templates and Markdown in `source/`, client code and Tailwind styles in `source/_assets/`. The build copies the fonts and their licenses to the deployed site. The [tile generator](https://tiles.grinev.studio/) serves the calibration cube. All photographic examples use this repository’s own assets.

Pushing to `main` runs the Pages workflow. It checks local links, documentation anchors, images and the browser bundle before deploying.
