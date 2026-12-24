/* eslint-env browser */

;(function () {
  'use strict'
  document.querySelectorAll('pre > code').forEach(function (code) {
    if (code.textContent.startsWith('Connected to ')) return
    var wrapper = document.createElement('div')
    wrapper.className =
      code.textContent.trim().length <= 50 && !code.textContent.trim().includes('\n')
        ? 'snippet compact'
        : 'snippet'
    var pre = code.parentElement
    pre.before(wrapper)
    wrapper.append(pre)
    var button = document.createElement('button')
    button.className = 'copy'
    button.setAttribute('aria-label', 'Copy code')
    button.innerHTML =
      '<svg aria-hidden="true" class="icon"' +
      ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">' +
      '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>' +
      '</svg><span role="status">Copy</span>'
    wrapper.append(button)
    if (pre.closest('.prose')) {
      var wrapButton = document.createElement('button')
      wrapButton.type = 'button'
      wrapButton.textContent = 'Wrap lines'
      wrapButton.className = 'wrap-lines'
      wrapButton.hidden = true
      wrapButton.setAttribute('aria-pressed', 'false')
      wrapButton.addEventListener('click', function () {
        var wrapped = pre.classList.toggle('wrapped')
        wrapButton.setAttribute('aria-pressed', wrapped)
        if (wrapped) pre.scrollLeft = 0
      })
      wrapper.append(wrapButton)
    }
    button.addEventListener('click', function () {
      var status = button.querySelector('span')
      function feedback (label) {
        status.textContent = label
        setTimeout(function () {
          status.textContent = 'Copy'
        }, 1800)
      }
      function select () {
        window.getSelection().selectAllChildren(code)
        feedback(document.execCommand('copy') ? 'Copied' : 'Selected')
      }
      if (!navigator.clipboard) return select()
      navigator.clipboard.writeText(code.textContent.trim()).then(function () {
        return feedback('Copied')
      }, select)
    })
  })
  // Keyboard users can scroll oversized samples without tabbing through short examples.
  var watchOverflow = new window.ResizeObserver(function (entries) {
    entries.forEach(function (item) {
      var target = item.target
      // Some guides remove empty blocks after load.
      if (!target.isConnected) {
        watchOverflow.unobserve(target)
        return
      }
      var wide = target.scrollWidth > target.clientWidth
      if (wide) target.tabIndex = 0
      else target.removeAttribute('tabindex')
      var wrap = target.parentElement.querySelector(':scope > .wrap-lines')
      if (wrap) wrap.hidden = !wide && !target.classList.contains('wrapped')
    })
  })
  document.querySelectorAll('main pre, main table').forEach(function (element) {
    watchOverflow.observe(element)
  })
})()
