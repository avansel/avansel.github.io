const mix = require('laravel-mix')
require('laravel-mix-jigsaw')
mix.disableSuccessNotifications()
mix.setPublicPath('source/assets/build')
require('node:fs').writeFileSync('source/_reference.json', JSON.stringify(require('./scripts/reference.cjs')))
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
const modules = {
  '0.3.0': 'avansel-previous',
  '0.3.1': 'avansel-previous',
  '0.3.2': 'avansel-032',
  '0.3.3': 'avansel-033',
  '0.4.0': 'avansel-040',
  '0.5.0': 'avansel-050',
  '0.6.0': 'avansel-060',
  '0.7.0': 'avansel-070',
  '0.8.0': 'avansel-080',
  '0.9.0': 'avansel-090',
  '0.10.0': 'avansel-0100',
  '0.10.1': 'avansel-0101',
  '0.11.0': 'avansel-0110',
  '0.12.0': 'avansel-0120',
  '0.13.0': 'avansel-0130',
  '0.13.1': 'avansel'
}
for (const [version, source] of Object.entries(modules)) {
  for (const file of ['avansel.js', 'avansel.js.map']) {
    mix.copy('node_modules/'+source+'/build/'+file,'source/assets/build/avansel-'+version+'/'+file)
  }
}
