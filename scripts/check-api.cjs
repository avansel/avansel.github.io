const { readFileSync } = require('node:fs')
const { strict: assert } = require('node:assert')
const ts = require('typescript')
const {version,groups} = require('./reference.cjs')
const html = readFileSync('build_production/api/index.html','utf8')
const sample = readFileSync('build_production/examples/api/index.html','utf8')
const guide = readFileSync('source/documentation.md','utf8')
const release = 'https://avansel.github.io/assets/build/avansel-'+version+'/avansel.js'
const entries = groups.flatMap(g=>g.entries.map(entry=>({...entry,kind:g.id})))
for (const {name,demo,action,kind} of entries) {
  assert(html.includes('id="'+name+'"'), 'Missing reference '+name)
  assert(action && html.includes('href="/examples/'+demo+'/"'), 'Missing demo '+name)
  if (demo === 'api' && kind !== 'types') assert(sample.includes(name.split('.').at(-1)), 'Missing example usage '+name)
}
for (const file of [sample,guide]) assert(file.includes(release),'Pin examples to '+release)
assert(guide.includes('avansel-'+version+'.tgz'))
// Check complete programs against the same release declarations used for signatures.
// Use a virtual entry in the project root so module resolution matches npm users.
const sources = [sample,...[...guide.matchAll(/```html\s+([\s\S]*?)```/g)].map(m=>m[1])]
const modules = sources.map(text=>text.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1]).filter(Boolean)
assert(modules.length >= 5, 'Missing runnable module examples')
const options = {allowJs:true,checkJs:true,noEmit:true,types:[],module:ts.ModuleKind.ESNext,
  moduleResolution:ts.ModuleResolutionKind.Bundler,target:ts.ScriptTarget.ES2022}
const host = ts.createCompilerHost(options)
const original = host.getSourceFile.bind(host)
const virtual = new Map(modules.map((code,i)=>['snippet-'+i+'.js',code.replace(release,'avansel')]))
host.getSourceFile=(name,language,...rest)=>virtual.has(name) ?
  ts.createSourceFile(name,virtual.get(name),language,true) : original(name,language,...rest)
const program=ts.createProgram([...virtual.keys()],options,host)
const errors=ts.getPreEmitDiagnostics(program)
assert.equal(errors.length,0,ts.formatDiagnostics(errors,host))
console.log('Checked',entries.length,'API entries and',modules.length,'programs against Viewer',version)
