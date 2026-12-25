const mix = require('laravel-mix');
require('laravel-mix-jigsaw');

mix.disableSuccessNotifications();
mix.setPublicPath('source/assets/build');

mix.jigsaw()
    .js('source/_assets/js/main.js', 'js')
    .css('source/_assets/css/main.css', 'css', [
        require('postcss-import')
    ])
    .options({
        processCssUrls: false,
    })
    .version();

// Publish the exact same standalone ES module used in the examples.
const viewerPath = 'source/assets/build/avansel-0.3.0/';
mix.copy('node_modules/avansel/build/avansel.js', viewerPath + 'avansel.js');
mix.copy('node_modules/avansel/build/avansel.js.map', viewerPath + 'avansel.js.map');
