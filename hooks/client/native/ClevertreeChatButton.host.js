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
    BASE + '/fronts/room/clevertree-room.js?v=chatif1',
    BASE + '/fronts/room/chat-launcher.js?v=chatif1',
  ]
  var STYLES = [
    BASE + '/fronts/room/tokens.css',
    BASE + '/fronts/room/clevertree-room.css?v=chatif1',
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
            (pack && pack.placeholder) ||
            "Where can I find a movie… · What do you recommend to watch… · I'd like to request a fan edit of a movie…",
          placeholderCollapsed:
            (pack && pack.placeholder_collapsed) || "Ask for a film…",
          starters: [],
        })
      })
  }

  function mount(el) {
    if (!el || el.getAttribute('data-fb-ct-mounted') === '1') return
    el.setAttribute('data-fb-ct-mounted', '1')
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
      '.fb-header .fb-link[data-fb-open-chat]{cursor:pointer}'
    document.head.appendChild(st)
  }

  document.addEventListener(
    'click',
    function (ev) {
      var t = ev.target
      if (!t || !t.closest) return
      var a = t.closest('a[data-fb-open-chat],button[data-fb-open-chat]')
      if (!a) return
      ev.preventDefault()
      openChat({})
    },
    true
  )
})(typeof window !== 'undefined' ? window : globalThis)
