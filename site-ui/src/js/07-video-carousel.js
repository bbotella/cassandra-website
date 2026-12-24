/* eslint-env browser */

;(function () {
  'use strict'
  document.querySelectorAll('[data-reel]').forEach(function (reel) {
    var track = reel.querySelector('.track')
    var buttons = reel.querySelectorAll('.pager button')
    var previous = buttons[0]
    var next = buttons[1]
    if (track.children.length < 2) return
    var stride = function () {
      return track.children[1].offsetLeft - track.children[0].offsetLeft
    }
    var update = function () {
      previous.disabled = track.scrollLeft < 1
      next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 2
      var index = Math.round(track.scrollLeft / stride()) + 1
      var status = reel.querySelector('[role=status]')
      var label = index + ' of ' + track.children.length
      if (status.textContent !== label) status.textContent = label
    }
    reel.querySelector('.pager').hidden = false
    var move = function (direction) {
      track.scrollBy({ left: direction * stride() })
    }
    previous.addEventListener('click', function () {
      return move(-1)
    })
    next.addEventListener('click', function () {
      return move(1)
    })
    track.addEventListener('scroll', update)
    new window.ResizeObserver(update).observe(track)
    update()
  })
})()
