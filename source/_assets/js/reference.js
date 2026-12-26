const input = document.getElementById('api-search')
if (input) {
  const groups = [...document.querySelectorAll('[data-api-group]')]
  const entries = [...document.querySelectorAll('.api-entry')].map(node=>[node,node.textContent.toLowerCase()])
  function apply() {
    const text = input.value.trim().toLowerCase()
    let total = 0
    for (const [node,content] of entries) {
      node.hidden = !content.includes(text)
      if (!node.hidden) total++
    }
    for (const group of groups) group.hidden = !group.querySelector('.api-entry:not([hidden])')
    document.getElementById('matches').textContent = !text ? '' : total ? total+' matching entries' : 'No matching entries. Try a shorter search.'
  }
  input.addEventListener('input',apply)
  function reset() { input.value = '';apply() }
  for (const a of document.querySelectorAll('.toc a')) a.addEventListener('click',reset)
  window.addEventListener('hashchange',reset)
}
