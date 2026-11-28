/**
 * Park host: ClevertreeChatLauncher → #flashback + House Lights theme pack.
 */
(function (global) {
  'use strict'

  var BASE = 'https://clevertree.chat'
  var API_BASE = 'https://api.clevertree.chat'
  var THEME_URL = '/hooks/client/chat-theme/theme.json'
  var CHANNEL = '#flashback'
  var loadPromise = null

  var SCRIPTS = [
    BASE + '/fronts/room/context-tags.js',
    BASE + '/fronts/room/channel-route.js',
    BASE + '/fronts/room/stream-playback.js',
    BASE + '/fronts/room/clevertree-room.js',
    BASE + '/fronts/room/chat-launcher.js',
  ]
  var STYLES = [
    BASE + '/fronts/room/tokens.css',
    BASE + '/fronts/room/clevertree-room.css',
  ]

  function loadCss(href) {
    if (document.querySelector('link[data-fb-ct="' + href + '"]')) return
    var link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.setAttribute('data-fb-ct', href)
    document.head.appendChild(link)
  }

  function loadScript(src) {
    return new Promise(function (resolve) {
      var existing = document.querySelector('script[data-fb-ct="' + src + '"]')
      if (existing) {
        if (existing.getAttribute('data-loaded') === '1') return resolve()
        existing.addEventListener('load', function () {
          resolve()
        })
        existing.addEventListener('error', function () {
          resolve()
        })
        return
      }
      var s = document.createElement('script')
      s.src = src
      s.async = false
      s.setAttribute('data-fb-ct', src)
      s.onload = function () {
        s.setAttribute('data-loaded', '1')
        resolve()
      }
      s.onerror = function () {
        resolve()
      }
      document.head.appendChild(s)
    })
  }

  function ensureAssets() {
    if (loadPromise) return loadPromise
    for (var i = 0; i < STYLES.length; i++) loadCss(STYLES[i])
    loadPromise = Promise.resolve()
    for (var j = 0; j < SCRIPTS.length; j++) {
      ;(function (src) {
        loadPromise = loadPromise.then(function () {
          return loadScript(src)
        })
      })(SCRIPTS[j])
    }
    return loadPromise
  }

  function resolveMode() {
    try {
      var pref = localStorage.getItem('clevertree.room.theme') || 'system'
      if (pref === 'light' || pref === 'dark') return pref
    } catch (e) {}
    try {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light'
      }
    } catch (e2) {}
    return 'dark'
  }

  function applyTheme() {
    return fetch(THEME_URL, { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('theme')
        return r.json()
      })
      .then(function (pack) {
        var allow = (pack && pack.allowlistedProperties) || []
        var allowSet = {}
        for (var i = 0; i < allow.length; i++) allowSet[allow[i]] = 1
        var mode = resolveMode()
        var merged = Object.assign({}, (pack && pack.common) || {}, (pack && pack.variants && pack.variants[mode]) || {})
        document.documentElement.setAttribute('data-channel', CHANNEL)
        document.documentElement.setAttribute('data-resolved-theme', mode)
        var styleId = 'fb-channel-theme-vars'
        var styleEl = document.getElementById(styleId)
        if (!styleEl) {
          styleEl = document.createElement('style')
          styleEl.id = styleId
          document.head.appendChild(styleEl)
        }
        var lines = []
        Object.keys(merged).forEach(function (key) {
          if (allow.length && !allowSet[key]) return
          if (key.indexOf('--') !== 0) return
          var val = String(merged[key] || '').trim()
          if (!val || /[;{}]|url\s*\(|expression/i.test(val)) return
          lines.push(key + ':' + val)
        })
        styleEl.textContent =
          'html[data-channel="#flashback"],.ct-chat-dock[data-channel="#flashback"],.ct-room[data-channel="#flashback"]{' +
          lines.join(';') +
          '}'
        if (!document.querySelector('link[data-fb-tokens]')) {
          var link = document.createElement('link')
          link.rel = 'stylesheet'
          link.href = '/hooks/client/chat-theme/tokens.css'
          link.setAttribute('data-fb-tokens', '1')
          document.head.appendChild(link)
        }
        return pack
      })
      .catch(function () {
        return null
      })
  }

  function openChat(opts) {
    opts = opts || {}
    return ensureAssets()
      .then(applyTheme)
      .then(function (pack) {
        var L = global.ClevertreeChatLauncher
        if (!L || typeof L.open !== 'function') {
          console.warn('[fb-ct] ClevertreeChatLauncher missing')
          return
        }
        L.open({
          channel: CHANNEL,
          title: 'Flashback Repository',
          topicId: 0,
          siteOrigin: location.origin,
          apiBase: API_BASE,
          dock: 'fullscreen',
          noFab: true,
          placeholder:
            (pack && pack.placeholder) || PLACEHOLDER_FALLBACK,
          placeholderCollapsed:
            (pack && pack.placeholder_collapsed) || "Ask for a film…",
          starters: [],
        })
      })
  }

  var PLACEHOLDER_FALLBACK =
    "Where can I find a movie… · What do you recommend to watch… · I'd like to request a fan edit of a movie… · I'd like to submit a fan edit I made…"

  /** Lobby + chat as one in-page surface (MyProblem-style #room hero). */
  function mountEmbed(el) {
    el.classList.add('fb-ct-room-hero')
    el.setAttribute('data-channel', CHANNEL)
    el.setAttribute('aria-label', 'Flashback lobby chat')
    return ensureAssets()
      .then(applyTheme)
      .then(function (pack) {
        var R = global.CleverTreeRoom
        if (!R || typeof R.mount !== 'function') {
          console.warn('[fb-ct] CleverTreeRoom missing')
          return
        }
        if (el._fbRoomApi && el._fbRoomApi.destroy) {
          try {
            el._fbRoomApi.destroy()
          } catch (e) {}
        }
        el.innerHTML = ''
        el._fbRoomApi = R.mount(el, {
          mode: 'embed',
          channel: CHANNEL,
          title: 'Flashback Repository',
          topicId: 0,
          aiOpen: true,
          siteOrigin: location.origin,
          apiBase: API_BASE,
          showGather: false,
          placeholder: (pack && pack.placeholder) || PLACEHOLDER_FALLBACK,
          placeholderCollapsed:
            (pack && pack.placeholder_collapsed) || 'Ask for a film…',
          starters: [],
        })
      })
  }

  function mount(el) {
    if (!el || el.getAttribute('data-fb-ct-mounted') === '1') return
    el.setAttribute('data-fb-ct-mounted', '1')
    var redirect = el.getAttribute('data-redirect')
    if (redirect) {
      try {
        location.replace(redirect)
      } catch (e) {}
      return
    }
    if (el.getAttribute('data-embed') === '1') {
      el.hidden = false
      mountEmbed(el)
      return
    }
    var label = el.getAttribute('data-label') || 'Open lobby chat'
    var auto = el.getAttribute('data-auto-open') === '1'
    var wrap = document.createElement('div')
    wrap.className = 'fb-ct-chat-bar'
    var btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'fb-ct-chat-open'
    btn.textContent = label
    btn.addEventListener('click', function () {
      openChat({})
    })
    wrap.appendChild(btn)
    var hint = document.createElement('p')
    hint.className = 'fb-ct-chat-hint'
    hint.textContent = 'One shared lobby · #flashback · Come for the film. Stay for the conversation.'
    wrap.appendChild(hint)
    el.appendChild(wrap)
    if (auto) {
      openChat({})
    }
  }

  function scan(root) {
    var nodes = (root || document).querySelectorAll('[data-relay-park-native="fb-clevertree-chat"]')
    for (var i = 0; i < nodes.length; i++) mount(nodes[i])
  }

  function register() {
    try {
      if (global.relayParkNative && typeof global.relayParkNative.register === 'function') {
        global.relayParkNative.register('fb-clevertree-chat', function (el) {
          mount(el)
        })
      }
    } catch (e) {}
    scan(document)
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', register)
  } else {
    register()
  }

  // Expose for header Chat link
  global.FlashbackClevertreeChat = { open: openChat, ensureAssets: ensureAssets, applyTheme: applyTheme }

  var cssId = 'fb-ct-chat-bar-css'
  if (!document.getElementById(cssId)) {
    var st = document.createElement('style')
    st.id = cssId
    st.textContent =
      '.fb-ct-chat-bar{margin:1.5rem 0;padding:1.25rem 1.5rem;border:1px solid #3B414B;border-radius:14px;background:#1B1E24;color:#F4F0E8}' +
      '.fb-ct-chat-open{appearance:none;border:none;border-radius:10px;background:#E7BC70;color:#21180C;font:inherit;font-weight:600;padding:0.75rem 1.25rem;cursor:pointer;min-height:48px}' +
      '.fb-ct-chat-open:hover{filter:brightness(1.05)}' +
      '.fb-ct-chat-hint{margin:0.75rem 0 0;color:#B9B7B0;font-size:0.9rem}' +
      // In-flow hero: must beat clevertree-room.css `.room.ct-room-host{height:100%}`;
      // `contain:paint` keeps the room's fixed overlays/toasts inside the box.
      '#room.fb-ct-room-hero{position:relative!important;inset:auto!important;transform:none!important;float:none!important;display:flex!important;box-sizing:border-box;width:100%!important;max-width:100%!important;height:min(80vh,760px)!important;min-height:480px!important;max-height:760px!important;margin:0 0 24px!important;overflow:hidden!important;contain:layout paint;isolation:isolate;z-index:1;background:#1B1E24;border:1px solid #3B414B;border-radius:14px;scroll-margin-top:84px}' +
      '#room.fb-ct-room-hero[hidden]{display:none!important}' +
      '@media (max-width:640px){#room.fb-ct-room-hero{height:min(82vh,700px)!important;min-height:440px!important;border-radius:10px}}'
    document.head.appendChild(st)
  }

  // Lobby links scroll to the in-page #room hero (no fullscreen dock overlay).
  document.addEventListener(
    'click',
    function (ev) {
      var t = ev.target
      if (!t || !t.closest) return
      var a = t.closest('a[href="/#room"],a[href="#room"]')
      if (!a) return
      var room = document.getElementById('room')
      if (!room) return
      ev.preventDefault()
      try {
        room.scrollIntoView({ behavior: 'smooth', block: 'start' })
        if (history && history.replaceState) history.replaceState(null, '', '/#room')
      } catch (e) {}
    },
    true
  )

  // Land on /#room after redirects from retired routes.
  function scrollToRoomHash() {
    if (location.hash !== '#room') return
    var room = document.getElementById('room')
    if (room) room.scrollIntoView({ block: 'start' })
  }
  window.addEventListener('hashchange', scrollToRoomHash)
  window.addEventListener('load', scrollToRoomHash)
})(typeof window !== 'undefined' ? window : globalThis)
