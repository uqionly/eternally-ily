import trackData from '../data/tracks.json'
import { createSpotifyEmbed, normalizeSpotifyUrl } from './spotify-embed.js'
import { createVisualizer } from './visualizer.js'

const collections = Array.isArray(trackData.collections) ? trackData.collections : []

export function mountListeningRoom(host, { audioManager, reducedMotion = false } = {}) {
  const availableCollections = collections.map(normalizeCollection).filter(Boolean)
  let activeCollection = availableCollections[0] || null
  let selectedSpotifyTrack = activeCollection?.tracks.find((track) => track.sourceType === 'external') || null
  let mode = selectedSpotifyTrack ? 'spotify' : activeCollection?.tracks.length ? 'local' : 'empty'
  let currentPlayerKey = null
  let removeVisualizer = null
  let disposed = false
  let motionReduced = Boolean(reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  host.innerHTML = `<section class="listening-room" aria-labelledby="listening-room-title">
    <a class="back-link listening-room__back" href="#/observatory"><span aria-hidden="true">←</span> <span>Return to the Observatory</span></a>
    <div class="listening-room__windows" aria-hidden="true"><span></span><span></span><span></span></div>
    <div class="listening-room__moon" aria-hidden="true">◔</div>
    <header class="listening-room__intro">
      <p class="kicker">01 <span>/</span> SOUND, SHARED QUIETLY</p>
      <h1 id="listening-room-title">Syauqi &amp; Zasha's Favorite Genres</h1>
      <p class="listening-room__tagline">Somewhere between the music you already love and the sounds I wanted to share with you. A little collection for the hours when the world gets quiet.</p>
    </header>
    <div class="listening-room__installation" aria-hidden="true"><span>♪</span><i></i><b></b></div>
    ${availableCollections.length ? `<nav class="collection-nav" aria-label="Music collections">${availableCollections.map((collection, index) => `<button type="button" class="collection-card liquid-glass ${index === 0 ? 'is-active' : ''}" data-collection="${escapeAttribute(collection.id)}" aria-pressed="${index === 0}"><span class="collection-card__number">0${index + 1}</span><strong>${escapeHtml(collection.title)}</strong><small>${escapeHtml(collection.genre || 'A collection of sounds')}</small><span class="collection-card__count">${collection.tracks.length ? `${collection.tracks.length} ${collection.tracks.length === 1 ? 'selection' : 'selections'}` : 'A quiet place'}</span><span class="collection-card__glint" aria-hidden="true"></span></button>`).join('')}</nav>` : ''}
    <div class="listening-room__content">
      <div class="track-list" data-track-list></div>
      <div class="listening-room__players">
        <aside class="music-player" data-music-player aria-label="Original music player" ${mode === 'local' ? '' : 'hidden'}></aside>
        <section class="spotify-player" data-spotify-player aria-labelledby="spotify-player-title" ${mode === 'spotify' ? '' : 'hidden'}>
          <div class="music-player__eyebrow">OFFICIAL SPOTIFY EMBED <span>· MUSIC STAYS HERE</span></div>
          <div class="spotify-player__heading"><div class="music-player__art" aria-hidden="true">✦</div><div><h2 id="spotify-player-title" data-spotify-title>Choose a track</h2><p data-spotify-artist></p></div></div>
          <div class="spotify-embed" data-spotify-embed aria-label="Spotify embedded music player"></div>
          <p class="spotify-player__status" data-spotify-status role="status" aria-live="polite">Choose a track to load Spotify's official player.</p>
          <a class="spotify-player__external" data-spotify-external href="#" target="_blank" rel="noopener noreferrer" hidden>Open this track on Spotify <span aria-hidden="true">↗</span></a>
          <p class="spotify-player__note">The embed plays through Spotify. Availability and full playback can depend on your browser, account, and Spotify's settings.</p>
        </section>
      </div>
    </div>
  </section>`

  const trackList = host.querySelector('[data-track-list]')
  const localPlayer = host.querySelector('[data-music-player]')
  const spotifyPlayer = host.querySelector('[data-spotify-player]')
  const spotifyTitle = host.querySelector('[data-spotify-title]')
  const spotifyArtist = host.querySelector('[data-spotify-artist]')
  const spotifyStatus = host.querySelector('[data-spotify-status]')
  const spotifyExternal = host.querySelector('[data-spotify-external]')
  const spotifyEmbed = createSpotifyEmbed(host.querySelector('[data-spotify-embed]'), {
    onStatus({ status, detail }) {
      if (disposed) return
      spotifyStatus.textContent = detail || spotifyStatusText(status)
      if (status === 'playing') audioManager?.pause()
    }
  })

  const renderTracks = () => {
    const tracks = activeCollection?.tracks || []
    trackList.innerHTML = tracks.length ? tracks.map((track) => renderTrackCard(track, selectedSpotifyTrack?.id)).join('') : `<div class="music-empty liquid-glass"><span class="music-empty__mark" aria-hidden="true">✧</span><p>Nothing in this collection just yet.</p><small>No tracks have been added here.</small></div>`
    host.querySelectorAll('[data-collection]').forEach((button) => {
      const selected = button.dataset.collection === activeCollection?.id
      button.classList.toggle('is-active', selected)
      button.setAttribute('aria-pressed', String(selected))
    })
  }

  const setSpotifyTrack = (track) => {
    if (!track || !isSpotifyTrack(track)) return
    if (mode !== 'spotify' && audioManager?.getState().isPlaying) audioManager.pause()
    removeVisualizer?.()
    removeVisualizer = null
    currentPlayerKey = null
    mode = 'spotify'
    selectedSpotifyTrack = track
    localPlayer.hidden = true
    spotifyPlayer.hidden = false
    spotifyTitle.textContent = track.title
    spotifyArtist.textContent = track.artist || (track.contentType === 'playlist' ? 'Official playlist' : '')
    spotifyExternal.href = track.spotifyUrl
    spotifyExternal.hidden = false
    spotifyEmbed.load(track)
    renderTracks()
  }

  const localTracks = () => (activeCollection?.tracks || []).filter((track) => track.sourceType === 'local')

  const updateLocalPlayer = (state = audioManager?.getState()) => {
    if (!audioManager || mode !== 'local' || !state) return
    const key = state.track?.id || 'empty'
    if (currentPlayerKey !== key || !localPlayer.querySelector('[data-player-action="play"]')) {
      currentPlayerKey = key
      localPlayer.innerHTML = renderLocalPlayer(state)
      bindLocalControls(localPlayer, audioManager)
      removeVisualizer?.()
      removeVisualizer = createVisualizer(localPlayer.querySelector('[data-visualizer]'), audioManager, reducedMotion)
    }
    syncLocalPlayer(localPlayer, state)
  }

  const onHostClick = (event) => {
    const collectionButton = event.target.closest('[data-collection]')
    if (collectionButton) {
      activeCollection = availableCollections.find((collection) => collection.id === collectionButton.dataset.collection) || activeCollection
      renderTracks()
      if (selectedSpotifyTrack && activeCollection.tracks.some((track) => track.id === selectedSpotifyTrack.id)) setSpotifyTrack(selectedSpotifyTrack)
      else if (activeCollection.tracks.some((track) => track.sourceType === 'external')) setSpotifyTrack(activeCollection.tracks.find((track) => track.sourceType === 'external'))
      else if (localTracks().length) {
        showLocalPlayer()
        audioManager?.setQueue(localTracks())
      } else showEmptyCollection()
      return
    }
    const spotifyButton = event.target.closest('[data-open-spotify]')
    if (spotifyButton) {
      const track = activeCollection?.tracks.find((item) => item.id === spotifyButton.dataset.openSpotify)
      if (track) {
        audioManager?.pause()
        setSpotifyTrack(track)
      }
      return
    }
    const localButton = event.target.closest('[data-play-track]')
    if (localButton) {
      const track = activeCollection?.tracks.find((item) => item.id === localButton.dataset.playTrack && item.sourceType === 'local')
      if (track && audioManager) {
        showLocalPlayer()
        audioManager.setQueue(localTracks())
        audioManager.loadTrack(track, true)
      }
    }
  }

  const onCollectionPointerMove = (event) => {
    if (motionReduced || event.pointerType !== 'mouse') return
    const card = event.target.closest('[data-collection]')
    if (!card) return
    const bounds = card.getBoundingClientRect()
    const tiltX = ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5) * 5
    const tiltY = ((event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5) * 5
    card.style.setProperty('--glass-tilt-x', `${tiltX.toFixed(2)}deg`)
    card.style.setProperty('--glass-tilt-y', `${tiltY.toFixed(2)}deg`)
  }

  const onCollectionPointerOut = (event) => {
    const card = event.target.closest('[data-collection]')
    if (!card || card.contains(event.relatedTarget)) return
    card.style.removeProperty('--glass-tilt-x')
    card.style.removeProperty('--glass-tilt-y')
  }

  const onMotionPreferenceChange = (event) => {
    motionReduced = Boolean(event.detail?.reduced || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  }

  function showLocalPlayer() {
    if (mode === 'spotify') spotifyEmbed.pause()
    mode = 'local'
    currentPlayerKey = null
    spotifyPlayer.hidden = true
    localPlayer.hidden = false
    updateLocalPlayer()
  }

  function showEmptyCollection() {
    if (mode === 'spotify') spotifyEmbed.pause()
    mode = 'empty'
    currentPlayerKey = null
    removeVisualizer?.()
    removeVisualizer = null
    localPlayer.hidden = true
    spotifyPlayer.hidden = true
  }

  host.addEventListener('click', onHostClick)
  host.addEventListener('pointermove', onCollectionPointerMove, { passive: true })
  host.addEventListener('pointerout', onCollectionPointerOut)
  window.addEventListener('eternally-ily:reduced-motion', onMotionPreferenceChange)
  const unsubscribeAudio = audioManager?.subscribe(updateLocalPlayer) || (() => {})
  if (mode === 'local') audioManager?.setQueue(localTracks())
  renderTracks()
  if (selectedSpotifyTrack) setSpotifyTrack(selectedSpotifyTrack)
  else if (localTracks().length) showLocalPlayer()
  else showEmptyCollection()

  return () => {
    disposed = true
    host.removeEventListener('click', onHostClick)
    host.removeEventListener('pointermove', onCollectionPointerMove)
    host.removeEventListener('pointerout', onCollectionPointerOut)
    window.removeEventListener('eternally-ily:reduced-motion', onMotionPreferenceChange)
    unsubscribeAudio()
    removeVisualizer?.()
    spotifyEmbed.destroy()
  }
}

function normalizeCollection(collection) {
  if (!collection || typeof collection.id !== 'string' || typeof collection.title !== 'string' || !Array.isArray(collection.tracks)) return null
  return { ...collection, genre: typeof collection.genre === 'string' ? collection.genre : '', tracks: collection.tracks.map(normalizeTrack).filter(Boolean) }
}

function normalizeTrack(track) {
  if (!track || typeof track.id !== 'string' || !track.id.trim() || typeof track.title !== 'string' || !track.title.trim()) return null
  if (track.sourceType === 'local' && typeof track.audioUrl === 'string' && safeAssetUrl(track.audioUrl)) {
    return { ...track, artist: typeof track.artist === 'string' ? track.artist : '', artwork: typeof track.artwork === 'string' ? track.artwork : '' }
  }
  const spotify = track.sourceType === 'external' && track.provider === 'spotify' ? normalizeSpotifyUrl(track.spotifyUrl) : null
  if (spotify) return { ...track, spotifyUrl: spotify.url, spotifyEmbedUrl: spotify.embedUrl, contentType: spotify.kind, artist: typeof track.artist === 'string' ? track.artist : '', artwork: typeof track.artwork === 'string' ? track.artwork : '' }
  return null
}

function isSpotifyTrack(track) {
  if (!track || track.sourceType !== 'external' || track.provider !== 'spotify') return false
  return Boolean(normalizeSpotifyUrl(track.spotifyUrl))
}

function renderTrackCard(track, selectedTrackId) {
  const isExternal = track.sourceType === 'external'
  const type = isExternal ? `SPOTIFY ${track.contentType === 'playlist' ? 'PLAYLIST' : track.contentType === 'album' ? 'ALBUM' : 'TRACK'}` : 'ORIGINAL COMPOSITION'
  const action = isExternal
    ? `<button type="button" class="track-card__action" data-open-spotify="${escapeAttribute(track.id)}" aria-label="Load ${escapeHtml(track.title)} in the embedded Spotify player">↗</button>`
    : `<button type="button" class="track-card__action" data-play-track="${escapeAttribute(track.id)}" aria-label="Play ${escapeHtml(track.title)}">▶</button>`
  return `<article class="track-card ${isExternal ? 'track-card--external' : 'track-card--local'} ${track.id === selectedTrackId ? 'is-selected' : ''}"><div class="track-card__art">${track.artwork ? `<img loading="lazy" src="${escapeAttribute(track.artwork)}" alt="Artwork for ${escapeHtml(track.title)}">` : '<span aria-hidden="true">✧</span>'}</div><div class="track-card__copy"><span class="track-card__type">${type}</span><h2>${escapeHtml(track.title)}</h2>${track.artist ? `<p>${escapeHtml(track.artist)}</p>` : ''}${track.description ? `<small>${escapeHtml(track.description)}</small>` : ''}</div>${action}</article>`
}

function renderLocalPlayer(state) {
  const track = state.track
  return `<div class="music-player__eyebrow">ORIGINAL MUSIC <span data-local-status>${state.isPlaying ? '· PLAYING' : '· PAUSED'}</span></div><div class="music-player__track">${track ? `<div class="music-player__art">${track.artwork ? `<img src="${escapeAttribute(track.artwork)}" alt="Artwork for ${escapeHtml(track.title)}">` : '✦'}</div><div><h2>${escapeHtml(track.title)}</h2><p>${escapeHtml(track.artist)}</p></div>` : `<div class="music-player__art music-player__art--empty">✧</div><div><h2>Choose an original composition</h2><p>Creator-made audio will stay in the shared player.</p></div>`}</div><canvas class="audio-visualizer" data-visualizer aria-hidden="true"></canvas><div class="player-progress"><span data-local-current>${formatTime(state.currentTime)}</span><input type="range" min="0" max="1" step="0.001" value="${state.duration ? state.currentTime / state.duration : 0}" data-player-action="seek" aria-label="Seek through the current original track" ${track ? '' : 'disabled'}><span>${formatTime(state.duration)}</span></div><div class="player-controls"><button type="button" data-player-action="previous" aria-label="Previous original track" ${state.queue.length ? '' : 'disabled'}>‹‹</button><button type="button" class="player-controls__main" data-player-action="play" aria-label="${state.isPlaying ? 'Pause' : 'Play'} original track" ${track ? '' : 'disabled'}>${state.isPlaying ? 'Ⅱ' : '▶'}</button><button type="button" data-player-action="next" aria-label="Next original track" ${state.queue.length ? '' : 'disabled'}>››</button><button type="button" data-player-action="repeat" aria-label="Toggle repeat" aria-pressed="${state.repeat}">R</button><button type="button" data-player-action="shuffle" aria-label="Toggle shuffle" aria-pressed="${state.shuffle}">S</button></div><div class="player-volume"><button type="button" data-player-action="mute" aria-label="${state.muted ? 'Unmute' : 'Mute'}">${state.muted ? '×' : '◖'}</button><input type="range" min="0" max="1" step="0.01" value="${state.volume}" data-player-action="volume" aria-label="Original music volume"></div><p class="player-error" data-player-error role="status" hidden></p>`
}

function bindLocalControls(player, audioManager) {
  player.querySelector('[data-player-action="play"]')?.addEventListener('click', () => audioManager.getState().isPlaying ? audioManager.pause() : audioManager.play())
  player.querySelector('[data-player-action="previous"]')?.addEventListener('click', () => audioManager.previous())
  player.querySelector('[data-player-action="next"]')?.addEventListener('click', () => audioManager.next())
  player.querySelector('[data-player-action="repeat"]')?.addEventListener('click', () => audioManager.toggleRepeat())
  player.querySelector('[data-player-action="shuffle"]')?.addEventListener('click', () => audioManager.toggleShuffle())
  player.querySelector('[data-player-action="mute"]')?.addEventListener('click', () => audioManager.toggleMute())
  player.querySelector('[data-player-action="seek"]')?.addEventListener('input', (event) => audioManager.seek(Number(event.currentTarget.value)))
  player.querySelector('[data-player-action="volume"]')?.addEventListener('input', (event) => audioManager.setVolume(Number(event.currentTarget.value)))
}

function syncLocalPlayer(player, state) {
  const current = player.querySelector('[data-local-current]')
  const seek = player.querySelector('[data-player-action="seek"]')
  const volume = player.querySelector('[data-player-action="volume"]')
  const play = player.querySelector('[data-player-action="play"]')
  const status = player.querySelector('[data-local-status]')
  const error = player.querySelector('[data-player-error]')
  if (current) current.textContent = formatTime(state.currentTime)
  const durationLabel = player.querySelector('.player-progress span:last-child')
  if (durationLabel) durationLabel.textContent = formatTime(state.duration)
  if (seek && document.activeElement !== seek) seek.value = String(state.duration ? state.currentTime / state.duration : 0)
  if (volume && document.activeElement !== volume) volume.value = String(state.volume)
  if (play) { play.textContent = state.isPlaying ? 'Ⅱ' : '▶'; play.setAttribute('aria-label', `${state.isPlaying ? 'Pause' : 'Play'} original track`) }
  if (status) status.textContent = state.isPlaying ? '· PLAYING' : '· PAUSED'
  for (const action of ['previous', 'next']) {
    const button = player.querySelector(`[data-player-action="${action}"]`)
    if (button) button.disabled = !state.queue.length
  }
  for (const action of ['repeat', 'shuffle']) {
    const button = player.querySelector(`[data-player-action="${action}"]`)
    if (button) { button.classList.toggle('is-active', state[action]); button.setAttribute('aria-pressed', String(state[action])) }
  }
  const mute = player.querySelector('[data-player-action="mute"]')
  if (mute) { mute.textContent = state.muted ? '×' : '◖'; mute.setAttribute('aria-label', state.muted ? 'Unmute' : 'Mute') }
  if (error) { error.textContent = state.error || ''; error.hidden = !state.error }
}

function spotifyStatusText(status) {
  return ({
    loading: 'Loading Spotify’s official player…',
    ready: 'The official player is ready. Press Play in the player when you are ready.',
    playing: 'Spotify is playing in its embedded player.',
    paused: 'Spotify playback is paused.',
    buffering: 'Spotify is buffering the selected music.',
    fallback: 'The official player is shown below. Playback availability depends on Spotify and your account.'
  })[status] || 'Choose Play in Spotify’s embedded player. Playback is provided by Spotify.'
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00'
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
}

function safeAssetUrl(value) { return typeof value === 'string' && (value.startsWith('/') || value.startsWith('./') || value.startsWith('../')) }
function escapeHtml(value = '') { return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[char])) }
function escapeAttribute(value = '') { return escapeHtml(value) }
