/**
 * Flashback SI / Play orchestration helpers for Clevertree room host pages.
 * Catalog lookup against /index.json; Play minimizes chat and routes to movie.
 */
(function (global) {
  'use strict'

  var catalogCache = null

  function loadCatalog() {
    if (catalogCache) return Promise.resolve(catalogCache)
    return fetch('/index.json', { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('index')
        return r.json()
      })
      .then(function (j) {
        catalogCache = j
        return j
      })
  }

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
  }

  function findProjects(query) {
    var q = norm(query)
    if (!q) return []
    return loadCatalog().then(function (data) {
      var projects = (data && data.projects) || []
      var now = {}
      ;((data && data.nowShowing) || []).forEach(function (s) {
        now[s] = 1
      })
      var hits = []
      for (var i = 0; i < projects.length; i++) {
        var p = projects[i]
        var hay = norm(p.title + ' ' + p.originalTitle + ' ' + p.slug)
        if (hay.indexOf(q) >= 0 || q.indexOf(norm(p.slug)) >= 0) {
          hits.push({
            slug: p.slug,
            title: p.title,
            originalTitle: p.originalTitle,
            status: p.status,
            playable: !!now[p.slug] || p.status === 'showing',
            project: p,
          })
        }
      }
      return hits
    })
  }

  function availabilityLabel(hit) {
    if (!hit) return 'unknown'
    if (hit.playable) return 'playable'
    if (hit.status === 'coming_soon' || hit.status === 'wip') return 'missing'
    return 'missing'
  }

  function buildSiView(hit) {
    if (!hit) {
      return {
        title: 'Flashback lobby',
        sections: {
          lobby: {
            position:
              'Ask for a film by title. Available titles get Play; others can be requested.',
          },
        },
      }
    }
    var avail = availabilityLabel(hit)
    var position =
      hit.title +
      (hit.originalTitle ? ' (original: ' + hit.originalTitle + ')' : '') +
      '\n\nStatus: ' +
      (avail === 'playable' ? 'Available to play' : 'Not currently available in Flashback') +
      '\n\n' +
      (avail === 'playable'
        ? 'Hit Play to open the auditorium (chat minimizes; playback starts inline).'
        : 'You can request a review — availability is not guaranteed.')
    return {
      title: hit.title,
      sections: {
        film: { position: position },
      },
      flashback: {
        slug: hit.slug,
        availability: avail,
        actions: avail === 'playable' ? ['play'] : ['request'],
      },
    }
  }

  function minimizeChat() {
    try {
      var L = global.ClevertreeChatLauncher
      if (L && typeof L.close === 'function') L.close()
    } catch (e) {}
  }

  function playSlug(slug) {
    if (!slug) return
    minimizeChat()
    // Ownership affirmation still gates on the movie page.
    global.location.href = '/' + encodeURIComponent(slug) + '?autoplay=1'
  }

  function requestSlug(slug, title) {
    var subject = encodeURIComponent('Flashback request: ' + (title || slug))
    global.location.href = '/request?title=' + encodeURIComponent(title || slug) + '&subject=' + subject
  }

  function emitPresence(kind, payload) {
    try {
      global.document.dispatchEvent(
        new CustomEvent('flashback-presence', {
          detail: Object.assign({ kind: kind, at: Date.now() }, payload || {}),
        })
      )
    } catch (e) {}
  }

  global.FlashbackMovieSi = {
    loadCatalog: loadCatalog,
    findProjects: findProjects,
    buildSiView: buildSiView,
    playSlug: playSlug,
    requestSlug: requestSlug,
    minimizeChat: minimizeChat,
    emitPresence: emitPresence,
    availabilityLabel: availabilityLabel,
  }
})(typeof window !== 'undefined' ? window : globalThis)
