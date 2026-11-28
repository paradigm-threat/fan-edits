/**
 * Flashback → Clevertree Chat (House Lights / #flashback).
 * Mirrors PT openPtChat: CDN room + fullscreen launcher.
 */
const BASE = 'https://clevertree.chat'
const API_BASE = 'https://api.clevertree.chat'
const THEME_PATH = '/hooks/client/chat-theme/theme.json'
const CHANNEL = '#flashback'

const SCRIPTS = [
  BASE + '/fronts/room/context-tags.js',
  BASE + '/fronts/room/channel-route.js',
  BASE + '/fronts/room/stream-playback.js',
  BASE + '/fronts/room/clevertree-room.js',
  BASE + '/fronts/room/chat-launcher.js',
  BASE + '/fronts/room/clevertree-ces.js',
]
const STYLES = [
  BASE + '/fronts/room/tokens.css',
  BASE + '/fronts/room/clevertree-room.css',
]

let loadPromise = null
let themeApplied = false

function loadCss(href) {
  try {
    if (document.querySelector('link[data-ct-asset="' + href + '"]')) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.setAttribute('data-ct-asset', href)
    document.head.appendChild(link)
  } catch (e) {}
}

function loadScript(src) {
  return new Promise(function (resolve, reject) {
    try {
      const existing = document.querySelector('script[data-ct-asset="' + src + '"]')
      if (existing) {
        if (existing.getAttribute('data-loaded') === '1') {
          resolve()
          return
        }
        existing.addEventListener('load', function () {
          resolve()
        })
        existing.addEventListener('error', function () {
          // Optional assets (e.g. stream-playback.js) must not block chat.
          resolve()
        })
        return
      }
      const s = document.createElement('script')
      s.src = src
      s.async = false
      s.setAttribute('data-ct-asset', src)
      s.onload = function () {
        s.setAttribute('data-loaded', '1')
        resolve()
      }
      s.onerror = function () {
        resolve()
      }
      document.head.appendChild(s)
    } catch (e) {
      resolve()
    }
  })
}

export function ensureClevertreeAssets() {
  if (typeof document === 'undefined') return Promise.resolve()
  if (loadPromise) return loadPromise
  for (let i = 0; i < STYLES.length; i++) loadCss(STYLES[i])
  loadPromise = Promise.resolve()
  for (let j = 0; j < SCRIPTS.length; j++) {
    ;(function (src) {
      loadPromise = loadPromise.then(function () {
        return loadScript(src)
      })
    })(SCRIPTS[j])
  }
  return loadPromise
}

function resolveThemeMode() {
  try {
    const pref = localStorage.getItem('clevertree.room.theme') || 'system'
    if (pref === 'light' || pref === 'dark') return pref
  } catch (e) {}
  try {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light'
    }
  } catch (e2) {}
  return 'dark'
}

/**
 * Safe House Lights pack: allowlisted CSS variables only (no scripts).
 */
export function applyFlashbackChannelTheme() {
  if (typeof document === 'undefined') return Promise.resolve(null)
  return fetch(THEME_PATH, { credentials: 'same-origin' })
    .then(function (r) {
      if (!r.ok) throw new Error('theme ' + r.status)
      return r.json()
    })
    .then(function (pack) {
      const allow = (pack && pack.allowlistedProperties) || []
      const allowSet = {}
      for (let i = 0; i < allow.length; i++) allowSet[allow[i]] = 1
      const mode = resolveThemeMode()
      const common = (pack && pack.common) || {}
      const variant = (pack && pack.variants && pack.variants[mode]) || {}
      const merged = Object.assign({}, common, variant)
      let root = document.documentElement
      root.setAttribute('data-channel', CHANNEL)
      root.setAttribute('data-resolved-theme', mode)
      const styleId = 'fb-channel-theme-vars'
      let styleEl = document.getElementById(styleId)
      if (!styleEl) {
        styleEl = document.createElement('style')
        styleEl.id = styleId
        document.head.appendChild(styleEl)
      }
      const lines = []
      Object.keys(merged).forEach(function (key) {
        if (!allowSet[key] && allow.length) return
        if (key.indexOf('--') !== 0) return
        const val = String(merged[key] || '').trim()
        if (!val || /[;{}]|url\s*\(|expression/i.test(val)) return
        lines.push(key + ':' + val)
      })
      styleEl.textContent =
        'html[data-channel="#flashback"],.ct-chat-dock[data-channel="#flashback"],.ct-room[data-channel="#flashback"]{' +
        lines.join(';') +
        '}'
      // Optional tokens.css (variables only) — already scoped to #flashback in file
      if (!document.querySelector('link[data-fb-tokens]')) {
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = '/hooks/client/chat-theme/tokens.css'
        link.setAttribute('data-fb-tokens', '1')
        document.head.appendChild(link)
      }
      themeApplied = true
      return pack
    })
    .catch(function (err) {
      console.warn('[flashback] channel theme', err)
      return null
    })
}

export function clearFlashbackChannelTheme() {
  themeApplied = false
  try {
    document.documentElement.removeAttribute('data-channel')
    const el = document.getElementById('fb-channel-theme-vars')
    if (el) el.remove()
  } catch (e) {}
}

function mountLobbyMusicHint() {
  // LobbyAudio park host already injects when registered; no-op if present.
  try {
    if (document.querySelector('[data-fb-lobby-playlist]')) return
    if (window.FlashbackLobbyAudio && typeof window.FlashbackLobbyAudio.ensure === 'function') {
      window.FlashbackLobbyAudio.ensure()
    }
  } catch (e) {}
}

/**
 * @param {{ title?: string, movieSlug?: string, onOpenChange?: function }} opts
 */
export function openFlashbackChat(opts) {
  opts = opts || {}
  return ensureClevertreeAssets()
    .then(function () {
      return applyFlashbackChannelTheme()
    })
    .then(function (pack) {
      const L = window.ClevertreeChatLauncher
      if (!L || typeof L.open !== 'function') {
        throw new Error('ClevertreeChatLauncher missing')
      }
      const placeholder =
        (pack && pack.placeholder) ||
        "Where can I find a movie… · What do you recommend to watch… · I'd like to request a fan edit of a movie…"
      const placeholderCollapsed =
        (pack && pack.placeholder_collapsed) || "Ask for a film…"
      L.open({
        channel: CHANNEL,
        title: opts.title || 'Flashback Repository',
        topicId: 0,
        siteOrigin: location.origin,
        apiBase: API_BASE,
        dock: 'fullscreen',
        noFab: true,
        placeholder: placeholder,
        placeholderCollapsed: placeholderCollapsed,
        starters: [],
        channelThemeUrl: THEME_PATH,
        onOpenChange: function (open) {
          if (!open) {
            // Keep site House Lights; only clear dock-scoped vars if leaving product
          }
          if (typeof opts.onOpenChange === 'function') opts.onOpenChange(open)
        },
      })
      mountLobbyMusicHint()
      try {
        document.dispatchEvent(
          new CustomEvent('flashback-chat:open', {
            detail: { channel: CHANNEL, movieSlug: opts.movieSlug || null },
          })
        )
      } catch (e) {}
    })
}

export function toggleFlashbackChat(opts) {
  return ensureClevertreeAssets().then(function () {
    const L = window.ClevertreeChatLauncher
    if (!L) return openFlashbackChat(opts)
    if (typeof L.toggle === 'function') {
      return applyFlashbackChannelTheme().then(function () {
        L.toggle({
          channel: CHANNEL,
          title: (opts && opts.title) || 'Flashback Repository',
          apiBase: API_BASE,
          dock: 'fullscreen',
          noFab: true,
        })
        mountLobbyMusicHint()
      })
    }
    return openFlashbackChat(opts)
  })
}

export function closeFlashbackChat() {
  try {
    const L = window.ClevertreeChatLauncher
    if (L && typeof L.close === 'function') L.close()
  } catch (e) {}
}

export const FLASHBACK_CHANNEL = CHANNEL
