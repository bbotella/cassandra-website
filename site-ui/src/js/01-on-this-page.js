/* eslint-env browser */

;(function () {
  'use strict'
  document.querySelectorAll('details.contents').forEach(function (contents) {
    var breakpoint = contents.closest('.manual .outline') ? 1190 : 780
    var small = window.matchMedia('(max-width: ' + breakpoint + 'px)')
    var adapt = function () {
      contents.open = !small.matches
    }
    adapt()
    small.addEventListener('change', adapt)
    contents.addEventListener('click', function (event) {
      if (small.matches && event.target.closest('a')) contents.open = false
    })
  })
  var outline = document.querySelector('.outline')
  if (!outline) return
  var container = outline.parentElement
  var article = container.querySelector('.prose')
  var manual = container.classList.contains('manual')
  var menu = outline.querySelector('nav')
  var selector = manual ? 'h2[id], h3[id]' : article.querySelector('h2') ? 'h2' : 'h3'
  if (document.body.classList.contains('downloads')) {
    selector = 'h2, #installation-from-debian-packages, #installation-from-rpm-packages'
  }
  var sections = article.querySelectorAll(selector)
  if (sections.length < 2 || (!manual && sections.length > 30)) return
  sections.forEach(function (section, idx) {
    var link = document.createElement('a')
    if (!section.id) section.id = 'topic-' + (idx + 1)
    link.href = '#' + section.id
    link.textContent = section.textContent.trim()
    if (manual && section.tagName === 'H3') link.className = 'subsection'
    menu.append(link)
  })
  outline.hidden = false
  container.classList.add(manual ? 'with-outline' : 'with-nav')
  function update () {
    menu.querySelectorAll('a').forEach(function (link) {
      if (link.hash === window.location.hash) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }
  window.addEventListener('hashchange', update)
  update()
})()
