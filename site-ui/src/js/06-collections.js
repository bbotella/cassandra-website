/* eslint-env browser */

;(function () {
  'use strict'
  var filter = document.querySelector('.collection .filter')
  if (!filter) return
  var input = filter.querySelector('input')
  var cards = filter.closest('.collection').querySelectorAll('.list .card')
  if (!cards.length) return
  cards.forEach(function (card) {
    var heading = card.querySelector('h2, h3')
    var action = card.querySelector('.card-btn a')
    if (!heading) return
    if (action) action.setAttribute('aria-label', action.textContent.trim() + ' · ' + heading.textContent.trim())
    if (action && action.closest('.card-btn--blog') && !heading.querySelector('a')) {
      var link = document.createElement('a')
      link.href = action.href
      link.textContent = heading.textContent
      heading.replaceChildren(link)
    }
    var level = card.className.match(/level-(\w+)/)
    if (level) {
      var badge = document.createElement('span')
      badge.className = 'level'
      badge.textContent = level[1]
      heading.before(badge)
    }
  })
  function update () {
    var count = 0
    var terms = input.value.trim().toLowerCase().split(/\s+/)
    cards.forEach(function (card) {
      var text = card.textContent.toLowerCase()
      card.hidden = !terms.every(function (word) {
        return text.includes(word)
      })
      if (!card.hidden) count++
    })
    filter.querySelector('[role=status]').textContent = count
      ? count + ' of ' + cards.length
      : 'No matches. Clear the filter to see all.'
  }
  input.addEventListener('input', update)
  filter.hidden = false
  update()
})()
