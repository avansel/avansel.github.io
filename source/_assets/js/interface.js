const root = document.documentElement
const theme = document.querySelector('[data-theme]')
const scheme = matchMedia('(prefers-color-scheme: dark)')
function reflectTheme() {
  if (!theme) return
  const action = root.classList.contains('dark') ? 'Switch to light mode' : 'Switch to dark mode'
  theme.setAttribute('aria-label', action)
  theme.title = action
}
reflectTheme()
theme?.addEventListener('click', () => {
  const dark = root.classList.toggle('dark')
  try { localStorage.setItem('avansel-theme', dark ? 'dark' : 'light') } catch {}
  reflectTheme()
})
scheme.addEventListener('change', event => {
  try { if (localStorage.getItem('avansel-theme')) return } catch {}
  root.classList.toggle('dark', event.matches)
  reflectTheme()
})
for (const [id, target] of [['menu-button','navigation'],['toc-toggle','toc']]) {
  const button = document.getElementById(id)
  const panel = document.getElementById(target)
  if (!button || !panel) continue
  const setOpen = open => {
    button.setAttribute('aria-expanded', String(open))
    if (target === 'navigation') {
      panel.dataset.open = String(open)
      button.querySelector('use').setAttribute('href',open?'#close':'#menu')
    } else panel.classList.toggle('hidden', !open)
  }
  button.addEventListener('click',()=>setOpen(button.getAttribute('aria-expanded') !== 'true'))
  panel.addEventListener('click',()=>setOpen(false))
  document.addEventListener('keydown',e=>{
    if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false)
      button.focus()
    }
  })
}
const sections = [...document.querySelectorAll('.toc a[href^="#"]')].map(a=>[a, document.querySelector(a.hash)]).filter(item=>item[1])
if (sections.length) {
  function activateSection() {
    const current = sections.filter(([,el])=>el.getBoundingClientRect().top<110).pop() || sections[0]
    for (const [a] of sections) {
      if (a === current[0]) a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    }
  }
  document.addEventListener('scroll',activateSection,{passive:true})
  activateSection()
}
