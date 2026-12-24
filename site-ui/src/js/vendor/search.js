/* eslint-env browser */

;(function () {
  'use strict'
  var dialog = document.querySelector('#search')
  if (!dialog || !dialog.showModal) return
  var trigger = document.querySelector('.open-search')
  var field = dialog.querySelector('input')
  var results = dialog.querySelector('.results')
  var status = dialog.querySelector('[role=status]')
  var scopes = dialog.querySelector('.scopes')
  var root = new URL(dialog.dataset.root + '/', location.href)
  var sitemap = new URL('_/sitemap.html', root)
  var pages = new Map()
  var indexed = new Set()
  var index
  var scope = 'all'
  var loading
  var limit = 30
  // The publishing script moves the manuals after Antora generates the index.
  function published (url) {
    return url.replace(/^\/Cassandra\//, '/doc/')
  }

  function group (path) {
    var version = /^\/doc\/([^/]+)\//.exec(path)
    return version ? version[1] : 'site'
  }

  function include (path, title) {
    if (!title) return
    var url = published(path)
    if (url.includes('/tools/nodetool/') && !title.toLowerCase().startsWith('nodetool')) {
      title = 'nodetool ' + title
    }
    pages.set(url, { title: title, url: url, group: group(url) })
  }

  function loadIndex () {
    if (!window.lunr) return Promise.resolve()
    return new Promise(function (resolve) {
      window.antoraLunr = {
        init: function (data) {
          index = window.lunr.Index.load(data.index)
          Object.values(data.store).forEach(function (doc) {
            indexed.add(group(published(doc.url)))
            include(doc.url, doc.title)
            doc.titles.forEach(function (section) {
              include(doc.url + '#' + section.id, doc.title + ' · ' + section.text)
            })
          })
        },
      }
      var script = document.createElement('script')
      script.src = document.querySelector('#search-script').dataset.index
      script.onload = script.onerror = resolve
      document.head.append(script)
    })
  }

  // DOCSEARCH_INDEX_VERSION=latest leaves other manuals out of Lunr.
  // Supplement those versions with the page titles Antora lists in the site map.
  function loadTitles (html) {
    var doc = new DOMParser().parseFromString(html, 'text/html')
    doc.querySelectorAll('.directory a').forEach(function (link) {
      var url = new URL(link.getAttribute('href'), sitemap)
      if (!url.href.startsWith(root.href)) return
      var path = '/' + url.href.slice(root.href.length)
      if (!pages.has(path)) include(path, link.textContent)
    })
  }

  function load () {
    status.textContent = 'Loading search…'
    var titles = fetch(sitemap)
      .then(function (response) {
        return response.ok ? response.text() : ''
      })
      .then(loadTitles)
      .catch(function () {}) // A partial build can still use the Lunr index.
    return Promise.all([loadIndex(), titles]).then(ready)
  }

  function ready () {
    if (!pages.size) {
      status.textContent = 'Search is unavailable.'
      var link = document.createElement('a')
      link.href = sitemap.href
      link.textContent = 'Browse the site map'
      results.append(link)
      return
    }
    var groups = ['all', 'site']
    var available = new Set()
    pages.forEach(function (page) { available.add(page.group) })
    available.delete('site')
    groups = groups.concat(Array.from(available).sort(function (a, b) {
      return a.localeCompare(b, 'en', { numeric: true })
    }))
    var version = document.querySelector('meta[name="dcterms.identifier"]')
    if (version && groups.includes(version.content)) scope = version.content
    groups.forEach(function (name) {
      var button = document.createElement('button')
      button.textContent = { all: 'All', site: 'Website' }[name] || name + ' docs'
      button.dataset.scope = name
      button.addEventListener('click', function () {
        scope = name
        limit = 30
        update()
        field.focus()
      })
      scopes.append(button)
    })
    update()
  }

  function update () {
    if (!pages.size) return
    var query = field.value.trim().toLowerCase()
    var terms = query.split(/\s+/)
    var matches = []
    var scores = new Map()
    // CQL frequently contains asterisks. Pass literal words to Lunr so a
    // pasted SELECT statement cannot expand a wildcard across the index.
    var words = query.replace(/[*\s]+/g, ' ').trim()
    if (index && words) {
      // Use the query API so punctuation such as ':' in CQL isn't parsed as a field name.
      var hits = index.query(function (q) {
        window.lunr.tokenizer(words).forEach(function (term) {
          q.term(term.toString(), { presence: window.lunr.Query.presence.REQUIRED })
        })
      })
      hits.forEach(function (hit) {
        scores.set(published(hit.ref), hit.score)
      })
    }
    pages.forEach(function (page) {
      if (scope !== 'all' && page.group !== scope) return
      var title = page.title.toLowerCase()
      var label = title + ' ' + page.url.toLowerCase()
      var score = scores.get(page.url) || 0
      var inTitle = terms.every(function (term) { return label.includes(term) })
      if (query && !score && !inTitle) return
      var priority = title === query ? 3 : title.startsWith(query) ? 2 : title.includes(query) ? 1 : 0
      if (page.url.toLowerCase() === '/_/' + query + '.html') priority = 4
      if (!query) {
        if (page.url.includes('#')) return
        priority = page.url.endsWith('/index.html') ? 1 : 0
        if (/^\/doc\/[^/]+\/index\.html$/.test(page.url)) priority = 2
        if (/^\/(?:_\/(?:quickstart|download|community)|doc\/(?:5|6)\.0\/index)\.html$/.test(page.url)) priority = 3
      }
      matches.push({ page: page, priority: priority, score: score })
    })
    matches.sort(function (a, b) {
      return b.priority - a.priority || b.score - a.score
    })
    Array.from(scopes.children).forEach(function (control) {
      control.setAttribute('aria-pressed', control.dataset.scope === scope)
    })
    results.replaceChildren()
    status.textContent = !query
      ? 'Suggested pages'
      : matches.length
        ? matches.length + ' result' + (matches.length === 1 ? '' : 's')
        : 'No results. Try “CQL” or change the search scope.'
    if (!index || (scope !== 'all' && !indexed.has(scope))) status.textContent += ' · Page titles only'
    matches.slice(0, query ? limit : 6).forEach(function (item) {
      var page = item.page
      var link = document.createElement('a')
      link.href = new URL(page.url.slice(1), root).href
      link.textContent = page.title
      var category = document.createElement('span')
      category.textContent = page.group === 'site' ? 'Website' : page.group + ' docs'
      link.append(category)
      results.append(link)
    })
    if (query && matches.length > limit) {
      var more = document.createElement('button')
      more.textContent = 'Show more results'
      more.addEventListener('click', function () {
        limit += 30
        update()
        results.children[limit - 30].focus()
      })
      results.append(more)
    }
    results.scrollTop = 0
  }

  function open () {
    dialog.showModal()
    field.value = ''
    limit = 30
    if (!loading) loading = load()
    else update()
    field.focus()
  }

  trigger.hidden = false
  trigger.addEventListener('click', open)
  dialog.querySelector('.search-bar button').addEventListener('click', function () {
    return dialog.close()
  })
  dialog.addEventListener('click', function (event) {
    if (event.target === dialog || event.target.closest('a')) dialog.close()
  })
  field.addEventListener('input', function () {
    limit = 30
    update()
  })
  document.addEventListener('keydown', function (event) {
    if (event.isComposing) return
    if (dialog.open) {
      // A search input normally consumes Escape to clear its text first.
      if (event.key === 'Escape') {
        event.preventDefault()
        dialog.close()
        return
      }
      var links = Array.from(results.children)
      if (event.key === 'Enter' && event.target === field && links.length) links[0].click()
      if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault()
        var next = links.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1)
        ;(links[next] || field).focus()
      }
    } else if (
      !event.target.closest('input,textarea,[contenteditable]') &&
      (event.key === '/' || ((event.metaKey || event.ctrlKey) && event.key === 'k'))
    ) {
      event.preventDefault()
      open()
    }
  })
})()
