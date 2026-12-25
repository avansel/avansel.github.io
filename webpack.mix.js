const mix = require('laravel-mix')
require('laravel-mix-jigsaw')
mix.disableSuccessNotifications()
mix.setPublicPath('source/assets/build')
mix.jigsaw()
  .js('source/_assets/js/main.js', 'js')
  .postCss('source/_assets/css/main.css', 'css', [require('tailwindcss')])
  .options({processCssUrls:false})
  .version()

for (const font of ['manrope','jetbrains-mono']) {
  const base = 'node_modules/@fontsource-variable/' + font
  mix.copy(base+'/files/'+font+'-latin-wght-normal.woff2','source/assets/build/fonts/'+font+'.woff2')
  mix.copy(base+'/LICENSE','source/assets/build/fonts/'+font+'-license.txt')
}
// 0.3.1 updates metadata only. Keep the published 0.3.0 module URL working.
for (const version of ['0.3.0', '0.3.1', '0.3.2']) {
  const source = version === '0.3.2' ? 'avansel' : 'avansel-previous'
  for (const file of ['avansel.js', 'avansel.js.map']) {
    mix.copy('node_modules/'+source+'/build/'+file,'source/assets/build/avansel-'+version+'/'+file)
  }
}
