import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import xml from 'highlight.js/lib/languages/xml'
import bash from 'highlight.js/lib/languages/bash'
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('bash', bash)
document.querySelectorAll('pre code').forEach(code => {
  hljs.highlightElement(code)
  const pre = code.parentElement
  let box = pre.closest('.code-sample')
  if (!box) {
    box = document.createElement('div')
    box.className = 'code-sample'
    pre.before(box)
    const caption = document.createElement('div')
    caption.className = 'code-caption'
    caption.textContent = {javascript:'JavaScript',js:'JavaScript',xml:'HTML',html:'HTML',bash:'Terminal',sh:'Terminal'}[code.result?.language] || 'Code'
    box.append(caption,pre)
  }
  const copy = document.createElement('button')
  copy.setAttribute('type','button')
  copy.className = 'copy-code'
  copy.setAttribute('aria-label','Copy code')
  copy.innerHTML = '<svg class="icon"><use href="#copy"/></svg><span aria-live="polite">Copy</span>'
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent.trimEnd())
      copy.querySelector('span').textContent = 'Copied'
      copy.querySelector('use').setAttribute('href','#check')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(code)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      copy.querySelector('span').textContent = 'Selected'
    }
    setTimeout(()=>{
      copy.querySelector('span').textContent = 'Copy'
      copy.querySelector('use').setAttribute('href','#copy')
    },2000)
  }
  box.querySelector('.code-caption').append(copy)
})
