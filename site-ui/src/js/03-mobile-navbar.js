/* eslint-env browser */

;(function () {
  'use strict'
  var toggle = document.querySelector('.toggle')
  toggle.hidden = false
  function setMenu (open) {
    toggle.setAttribute('aria-expanded', open)
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Menu')
    document.querySelector('#sections').classList.toggle('open', open)
  }
  toggle.addEventListener('click', function () {
    return setMenu(toggle.getAttribute('aria-expanded') !== 'true')
  })
  function closeMenus (event) {
    document.querySelectorAll('.nav-group[open]').forEach(function (menu) {
      if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false
    })
    if (!event.target.closest('.bar') || event.target.closest('a')) setMenu(false)
  }
  document.addEventListener('click', closeMenus)
  document.addEventListener('focusin', function (event) {
    if (!event.target.closest('a')) return
    document.querySelectorAll('.nav-group[open]').forEach(function (menu) {
      if (!menu.contains(event.target)) menu.open = false
    })
    if (!event.target.closest('.bar')) setMenu(false)
  })
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || event.target.closest('dialog')) return
    var menu = document.querySelector('.nav-group[open]')
    if (menu) {
      menu.open = false
      menu.querySelector('summary').focus()
    } else if (toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false)
      toggle.focus()
    }
  })
})()
