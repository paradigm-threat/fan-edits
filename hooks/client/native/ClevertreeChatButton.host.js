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
    BASE + '/fronts/room/clevertree-room.js?v=anim1',
    BASE + '/fronts/room/chat-launcher.js?v=anim1',
  ]
  var STYLES = [
    BASE + '/fronts/room/tokens.css',
    BASE + '/fronts/room/clevertree-room.css?v=anim1',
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

  var cssId = 'fb-ct-chat-bar-css-zinline'
  if (!document.getElementById(cssId)) {
    var st = document.createElement('style')
    st.id = cssId
    st.textContent =
      '.fb-ct-chat-bar{margin:1.5rem 0;padding:1.25rem 1.5rem;border:1px solid #3B414B;border-radius:14px;background:#1B1E24;color:#F4F0E8}' +
      '.fb-ct-chat-open{appearance:none;border:none;border-radius:10px;background:#E7BC70;color:#21180C;font:inherit;font-weight:600;padding:0.75rem 1.25rem;cursor:pointer;min-height:48px}' +
      '.fb-ct-chat-open:hover{filter:brightness(1.05)}' +
      '.fb-ct-chat-hint{margin:0.75rem 0 0;color:#B9B7B0;font-size:0.9rem}' +
      // Plain in-flow hero inside the article column. Beats clevertree-room.css
      // `.room.ct-room-host{height:100%}`; `contain:paint` keeps the room's fixed
      // overlays/toasts inside the box. Inline z-index stays under .fb-header (200);
      // only .ct-room-maximized / :fullscreen raise above the nav.
      '.fb-room-band{position:relative;z-index:auto}' +
      '.fb-room-band .fb-ct-room-hero{position:relative!important;z-index:auto!important;inset:auto!important;transform:none!important;float:none!important;display:flex!important;box-sizing:border-box;width:100%!important;max-width:100%!important;height:min(80vh,760px)!important;min-height:480px!important;margin:0!important;overflow:hidden!important;contain:layout paint;background:#1B1E24;border:1px solid #3B414B;border-radius:14px}' +
      '.fb-room-band .fb-ct-room-hero[hidden]{display:none!important}' +
      '.fb-room-band .fb-ct-room-hero.ct-room-maximized,.fb-room-band .fb-ct-room-hero:fullscreen{position:fixed!important;inset:0!important;width:100vw!important;max-width:none!important;height:100vh!important;max-height:none!important;min-height:0!important;margin:0!important;border:0;border-radius:0;contain:none;z-index:401!important}' +
      '.fb-room-band .fb-ct-room-hero:-webkit-full-screen{position:fixed!important;inset:0!important;width:100vw!important;max-width:none!important;height:100vh!important;max-height:none!important;min-height:0!important;margin:0!important;border:0;border-radius:0;contain:none;z-index:401!important}' +
      '@media (max-width:640px){.fb-room-band .fb-ct-room-hero{height:min(82vh,700px)!important;min-height:440px!important;border-radius:10px}}'
    document.head.appendChild(st)
  }

  // ---- Header section nav + scrollspy (same approach as myproblem.app SiteHeader) ----
  // Header links are `/#section` anchors. On the front page they smooth-scroll in place and the
  // link for the section under the fixed header gets aria-current="true". On other pages they
  // navigate back to the front-page section.
  var spyLockUntil = 0
  var activeSpyId = ''

  function onHomePage() {
    return location.pathname === '/' || location.pathname === ''
  }

  function headerOffset() {
    var hd = document.querySelector('.fb-header')
    return (hd ? hd.offsetHeight : 64) + 8
  }

  function spyLinks() {
    return document.querySelectorAll('.fb-nav a[data-fb-spy]')
  }

  function spyIds() {
    var ids = []
    var links = spyLinks()
    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute('data-fb-spy')
      if (id && ids.indexOf(id) < 0 && document.getElementById(id)) ids.push(id)
    }
    return ids
  }

  function paintActive(id) {
    var links = spyLinks()
    for (var i = 0; i < links.length; i++) {
      var on = !!id && links[i].getAttribute('data-fb-spy') === id
      if (on) {
        if (links[i].getAttribute('aria-current') !== 'true') links[i].setAttribute('aria-current', 'true')
      } else if (links[i].hasAttribute('aria-current')) {
        links[i].removeAttribute('aria-current')
      }
    }
    var hd = document.querySelector('.fb-header')
    if (hd && id) hd.setAttribute('data-active-section', id)
  }

  function setActive(id, updateHash) {
    activeSpyId = id
    paintActive(id)
    if (updateHash && id && location.hash !== '#' + id) {
      try {
        history.replaceState(null, '', '/#' + id)
      } catch (e) {}
    }
  }

  function scrollToSection(id, smooth) {
    var el = document.getElementById(id)
    if (!el) return false
    spyLockUntil = Date.now() + 700
    setActive(id, true)
    var scroller = document.scrollingElement || document.documentElement
    var top = id === 'room' ? 0 : el.getBoundingClientRect().top + scroller.scrollTop - headerOffset() + 8
    try {
      scroller.scrollTo({ top: Math.max(0, top), behavior: smooth === false ? 'auto' : 'smooth' })
    } catch (e) {
      scroller.scrollTop = Math.max(0, top)
    }
    return true
  }

  function pickActiveFromScroll() {
    if (!onHomePage() || Date.now() < spyLockUntil) return
    var ids = spyIds()
    if (!ids.length) return
    var scroller = document.scrollingElement || document.documentElement
    var last = ids[0]
    var off = headerOffset()
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i])
      if (el && el.getBoundingClientRect().top - off <= 8) last = ids[i]
    }
    // Short final sections never reach the header line — hand over at the page bottom.
    // Only when actually scrolled; a short page that fits the viewport must stay on Lobby.
    if (scroller.scrollTop > 8 && window.innerHeight + scroller.scrollTop >= scroller.scrollHeight - 4) {
      last = ids[ids.length - 1]
    }
    if (last !== activeSpyId || !document.querySelector('.fb-nav a[aria-current="true"]')) {
      setActive(last, last !== activeSpyId)
    }
  }

  document.addEventListener(
    'click',
    function (ev) {
      var t = ev.target
      if (!t || !t.closest) return
      var a = t.closest('a')
      if (!a || ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return
      var href = a.getAttribute('href') || ''
      var id = ''
      if (href.indexOf('/#') === 0) id = href.slice(2)
      else if (href.indexOf('#') === 0) id = href.slice(1)
      else if (a.getAttribute('data-fb-spy-home') === '1' && onHomePage()) id = 'room'
      if (!id || !onHomePage()) return
      if (!document.getElementById(id)) return
      ev.preventDefault()
      ev.stopPropagation()
      scrollToSection(id, true)
    },
    true
  )

  function fromHash() {
    if (!onHomePage()) return
    var id = (location.hash || '').replace('#', '')
    if (id && document.getElementById(id)) scrollToSection(id, false)
    else pickActiveFromScroll()
  }

  var spyTicking = false
  function onScroll() {
    if (spyTicking) return
    spyTicking = true
    window.requestAnimationFrame(function () {
      spyTicking = false
      pickActiveFromScroll()
    })
  }
  document.addEventListener('scroll', onScroll, { passive: true, capture: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('hashchange', fromHash)
  window.addEventListener('load', function () {
    // Room/section heights settle after assets load; re-land on the hash target.
    fromHash()
    setTimeout(fromHash, 800)
  })
  // The client runtime re-renders the header; re-apply aria-current and catch missed scrolls.
  setInterval(pickActiveFromScroll, 250)
})(typeof window !== 'undefined' ? window : globalThis)
