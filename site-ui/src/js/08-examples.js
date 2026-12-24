/* eslint-env browser */
;(function () {
  'use strict'

  var choices = document.querySelector('.console .choices')
  if (!choices) return
  var buttons = choices.querySelectorAll('button')
  function showExample (selected) {
    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', button === selected)
      document.getElementById(button.getAttribute('aria-controls')).hidden = button !== selected
    })
  }
  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      showExample(button)
    })
  })
  showExample(choices.querySelector('[aria-pressed="true"]'))
  choices.hidden = false
})()
