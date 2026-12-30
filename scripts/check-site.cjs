const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const root = path.resolve('build_production')
const origin = 'https://avansel.github.io'
const pages = fs.readdirSync(root,{recursive:true}).filter(file=>file.endsWith('.html'))
let count = 0
for (const page of pages) {
  const html = fs.readFileSync(path.join(root,page),'utf8')
  const base = new URL(page.replace(/index\.html$/,''),origin)
  for (const [,value] of html.matchAll(/<(?:a|img|link|script|use)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    const url = new URL(value,base)
    if (url.origin !== origin) continue
    const file = path.join(root,url.pathname,url.pathname.endsWith('/') ? 'index.html' : '')
    assert(fs.existsSync(file),page+' links to a missing file '+value)
    if (url.hash) {
      const id = decodeURIComponent(url.hash.slice(1))
      assert(fs.readFileSync(file,'utf8').includes('id="'+id+'"'),page+' links to a missing anchor '+value)
    }
    count++
  }
}
for (const name of ['guided-tour','continuous','custom-controls','video360','large-photo','audio','photo','video','media-inserts','mouse-hover','gyroscope','navigation','api','auto-rotate','tweens','hotspots','polygons','tour','sphere','partial','multires-1','multires-2']) {
  const page = 'examples/'+name+'/index.html'
  assert(pages.includes(page), 'Missing example '+name)
  const html = fs.readFileSync(path.join(root, page), 'utf8')
  if (name === 'api') {
    assert(html.includes('viewer.setMouseMode(id)') && html.includes("modes('classic')") && html.includes("modes('inertia')"))
    continue
  }
  for (const mode of ['classic', 'inertia'])
    assert(html.includes('data-mouse-mode="'+mode+'"'), 'Missing mouse mode '+mode+' on '+name)
}
console.log('Checked',count,'local references across',pages.length,'pages.')
