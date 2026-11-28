/**
 * Lobby menu helpers + tip M3U shape.
 * Run: node --test hooks/client/lobby/LobbyPlaylist.test.mjs
 */
import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const dir = path.dirname(fileURLToPath(import.meta.url))
const src = fs.readFileSync(path.join(dir, 'LobbyPlaylist.js'), 'utf8')

function loadLib(localStorage = null) {
  const global = { localStorage }
  vm.runInNewContext(src, { globalThis: global, global, console })
  return global.FlashbackLobbyPlaylist
}

function memoryStorage() {
  const map = new Map()
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => {
      map.set(k, String(v))
    },
    removeItem: (k) => {
      map.delete(k)
    },
  }
}

function d(y, m, day) {
  return new Date(y, m - 1, day, 12, 0, 0)
}

function parseM3uEntries(text) {
  const lines = String(text).replace(/^\uFEFF/, '').split(/\r?\n/)
  const entries = []
  let pendingPlaylist = false
  let random = false
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    if (line.charAt(0) === '#') {
      const upper = line.toUpperCase()
      if (upper === '#EXT-RANDOM' || upper.startsWith('#EXT-RANDOM:')) random = true
      if (upper.startsWith('#EXTINF:')) {
        pendingPlaylist =
          /\btype\s*=\s*["']?playlist["']?/i.test(line) ||
          /\bcontent-type\s*=\s*["']?playlist["']?/i.test(line)
      }
      continue
    }
    entries.push({
      url: line,
      kind: pendingPlaylist || /\.m3u8?(\?|#|$)/i.test(line) ? 'playlist' : 'track',
    })
    pendingPlaylist = false
  }
  return { random, entries }
}

test('christmas window is November through February', () => {
  const L = loadLib()
  assert.equal(L.christmasWindow(d(2026, 11, 1)), true)
  assert.equal(L.christmasWindow(d(2026, 12, 25)), true)
  assert.equal(L.christmasWindow(d(2027, 1, 15)), true)
  assert.equal(L.christmasWindow(d(2027, 2, 28)), true)
  assert.equal(L.christmasWindow(d(2026, 10, 31)), false)
  assert.equal(L.christmasWindow(d(2026, 3, 1)), false)
})

test('evaluate: fadeOut when off or theater', () => {
  const L = loadLib()
  const off = L.evaluate(null, { mode: 'off', theater: false, now: d(2026, 6, 1) })
  assert.equal(off.action, 'fadeOut')
  assert.equal(off.loop, false)

  const theater = L.evaluate(null, {
    mode: 'auto',
    theater: true,
    now: d(2026, 6, 1),
  })
  assert.equal(theater.action, 'fadeOut')
})

test('default roll is stable for a local date and skips Christmas outside Nov–Feb', () => {
  const L = loadLib()
  const morning = new Date(2026, 5, 15, 8, 0, 0)
  const evening = new Date(2026, 5, 15, 20, 0, 0)
  assert.equal(L.resolve('default', morning).id, L.resolve('default', evening).id)
  const june = L.defaultPool(morning).map((s) => s.id)
  assert.deepEqual(Array.from(june), [
    'allYear',
    'deepspaceone',
    'secretagent',
    'illstreet',
    'groovesalad',
    'groovesalad2',
    'gsclassic',
  ])
  for (let day = 1; day <= 30; day++) {
    const id = L.resolve('default', d(2026, 6, day)).id
    assert.notEqual(id, 'winter')
    assert.notEqual(id, 'christmas')
  }
  const decPool = L.defaultPool(d(2026, 12, 1)).map((s) => s.id)
  assert.deepEqual(Array.from(decPool).slice(-2), ['winter', 'christmas'])
})

test('evaluate: classical and winter point at tip M3U paths', () => {
  const L = loadLib()
  const classical = L.evaluate(null, {
    mode: 'allYear',
    theater: false,
    now: d(2026, 12, 20),
  })
  assert.equal(classical.action, 'play')
  assert.equal(classical.song, 'publicDomain')
  assert.equal(classical.playlistUrl, '/hooks/client/lobby/public-domain.m3u')
  assert.equal(classical.loop, false)
  assert.equal(classical.tracks.length, 0)

  const winter = L.evaluate(null, {
    mode: 'winter',
    theater: false,
    now: d(2026, 6, 15),
  })
  assert.equal(winter.action, 'play')
  assert.equal(winter.song, 'winter')
  assert.equal(winter.playlistUrl, '/hooks/client/lobby/christmas.m3u')
})

test('evaluate: Christmas Lounge stays radio in June', () => {
  const L = loadLib()
  const lounge = L.evaluate(null, {
    mode: 'christmas',
    theater: false,
    now: d(2026, 6, 15),
  })
  assert.equal(lounge.action, 'radio')
  assert.equal(lounge.station, 'christmas')
})

test('cycleWebMode: off → default → Classical', () => {
  const store = memoryStorage()
  const L = loadLib(store)
  assert.equal(L.readWebMode(), 'off')
  assert.equal(L.cycleWebMode(), 'default')
  assert.equal(L.cycleWebMode(), 'allYear')
  assert.equal(L.MODES.length, 11)
})

test('shuffleCopy is deterministic for a seed and preserves membership', () => {
  const L = loadLib()
  const tracks = ['a', 'b', 'c', 'd', 'e']
  const a = L.shuffleCopy(tracks, 42)
  const b = L.shuffleCopy(tracks, 42)
  assert.deepEqual(a, b)
  assert.notDeepEqual(a, tracks)
  assert.deepEqual([...a].sort(), [...tracks].sort())
})

test('tip M3U master nests albums with #EXT-RANDOM', () => {
  const master = parseM3uEntries(fs.readFileSync(path.join(dir, 'lobby.m3u'), 'utf8'))
  assert.equal(master.random, true)
  assert.equal(master.entries.length, 3)
  assert.equal(master.entries[0].kind, 'playlist')
  assert.match(master.entries[0].url, /public-domain\.m3u$/)
  assert.equal(master.entries[1].kind, 'playlist')
  assert.match(master.entries[1].url, /christmas\.m3u$/)
  assert.equal(master.entries[2].kind, 'playlist')
  assert.match(master.entries[2].url, /somafm\.m3u$/)

  const pd = parseM3uEntries(
    fs.readFileSync(path.join(dir, 'public-domain.m3u'), 'utf8'),
  )
  assert.equal(pd.random, true)
  assert.ok(pd.entries.length >= 11)
  for (const e of pd.entries) {
    assert.equal(e.kind, 'track')
    assert.match(e.url, /^https:\/\/flashbackrepository\.b-cdn\.net\/lobby\//)
    assert.match(e.url, /\.mp3$/)
    assert.doesNotMatch(e.url, /figaro|magic-flute/)
  }

  const xmas = parseM3uEntries(fs.readFileSync(path.join(dir, 'christmas.m3u'), 'utf8'))
  assert.equal(xmas.random, true)
  assert.ok(xmas.entries.length >= 13)

  const soma = parseM3uEntries(fs.readFileSync(path.join(dir, 'somafm.m3u'), 'utf8'))
  assert.equal(soma.random, true)
  assert.equal(soma.entries.length, 8)
  const urls = soma.entries.map((e) => e.url).join('\n')
  assert.match(urls, /deepspaceone/)
  assert.match(urls, /secretagent/)
  assert.match(urls, /christmas-128/)
  assert.match(urls, /illstreet/)
  assert.match(urls, /groovesalad-128/)
  assert.match(urls, /groovesalad2/)
  assert.match(urls, /gsclassic/)
  assert.match(urls, /suburbsofgoa/)
  for (const e of soma.entries) {
    assert.equal(e.kind, 'track')
    assert.match(e.url, /^https:\/\/ice2\.somafm\.com\//)
  }
})

test('readWebMode migrates legacy enabled flag', () => {
  const store = memoryStorage()
  store.setItem('fb-lobby-music-enabled', '1')
  const L = loadLib(store)
  assert.equal(L.readWebMode(), 'default')
  assert.equal(store.getItem('fb-lobby-music-mode'), 'default')
})

test('readWebVolume defaults to 25% and persists', () => {
  const store = memoryStorage()
  const L = loadLib(store)
  assert.equal(L.readWebVolume(), 0.25)
  L.writeWebVolume(0.4)
  assert.equal(L.readWebVolume(), 0.4)
  L.writeWebVolume(80)
  assert.equal(L.readWebVolume(), 0.8)
})

test('park-host-common loads LobbyPlaylist only (no header LobbyAudio)', () => {
  const common = fs.readFileSync(
    path.join(dir, '../native/park-host-common.js'),
    'utf8',
  )
  assert.match(common, /ensureLobbyHostScripts/)
  assert.match(common, /LobbyPlaylist\.js/)
  assert.match(common, /v=46/)
  assert.doesNotMatch(common, /LobbyAudio\.host\.js/)
})

test('registry lists LobbyPlaylist and omits LobbyAudio', () => {
  const registry = fs.readFileSync(
    path.join(dir, '../native/registry.host.js'),
    'utf8',
  )
  assert.match(registry, /lobby\/LobbyPlaylist\.js/)
  assert.doesNotMatch(registry, /LobbyAudio\.host\.js/)
})
