let apiPromise = null
let apiInstance = null
let apiFailure = null

export function createSpotifyEmbed(container, { onStatus = () => {} } = {}) {
  let controller = null
  let controllerReady = false
  let controllerPlaying = false
  let loadTimer = 0
  let controllerGeneration = 0
  let selectedTrack = null
  let destroyed = false

  const setStatus = (status, detail = '') => {
    if (!destroyed) onStatus({ status, detail, track: selectedTrack })
  }

  const decorateFrame = () => {
    const frame = container.querySelector('iframe')
    if (!frame) return
    frame.title = `Official Spotify player${selectedTrack?.title ? ` — ${selectedTrack.title}` : ''}`
    frame.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture')
    frame.setAttribute('loading', 'lazy')
    frame.style.display = 'block'
    frame.style.width = '100%'
    frame.style.border = '0'
  }

  const mountFallback = (track, reason) => {
    if (destroyed || !track) return
    window.clearTimeout(loadTimer)
    loadTimer = 0
    controllerGeneration += 1
    if (controllerPlaying) pauseController(controller)
    controllerPlaying = false
    controller?.destroy?.()
    controller = null
    controllerReady = false
    const dimensions = getEmbedDimensions(track)
    const frame = document.createElement('iframe')
    frame.src = getEmbedUrl(track.spotifyUrl)
    frame.title = `Official Spotify player — ${track.title}`
    frame.width = '100%'
    frame.height = String(dimensions.height)
    frame.loading = 'lazy'
    frame.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture')
    frame.style.height = `${dimensions.height}px`
    frame.style.border = '0'
    frame.addEventListener('load', () => setStatus('embedded', 'The official player is shown below. Playback availability depends on Spotify and your account.'), { once: true })
    container.replaceChildren(frame)
    setStatus('fallback', reason || 'The official player is loading directly.')
  }

  const load = (track) => {
    if (destroyed || !isSpotifyTrack(track)) return false
    selectedTrack = track
    const generation = ++controllerGeneration
    window.clearTimeout(loadTimer)
    loadTimer = window.setTimeout(() => {
      if (destroyed || generation !== controllerGeneration || controllerReady) return
      apiFailure = true
      mountFallback(selectedTrack, 'Spotify did not finish preparing its interactive player. The official embed is shown instead.')
    }, 8000)
    setStatus('loading', 'Loading Spotify’s official player…')
    if (apiFailure) {
      mountFallback(track, 'The interactive Spotify controls are unavailable here. The official player is shown below.')
      return true
    }
    if (controller) {
      try {
        if (controllerPlaying) pauseController(controller)
        controllerPlaying = false
        const result = controller.loadEntity(track.spotifyUrl)
        result?.catch?.(() => {
          if (!destroyed && selectedTrack?.id === track.id) {
            apiFailure = true
            mountFallback(track, 'Spotify could not switch this selection in its interactive player. The official embed is shown instead.')
          }
        })
        controllerReady = true
        window.clearTimeout(loadTimer)
        loadTimer = 0
        setStatus('embedded', 'Choose Play in the Spotify player. Playback is provided by Spotify.')
        window.requestAnimationFrame(decorateFrame)
        return true
      } catch {
        mountFallback(track, 'The interactive player could not switch tracks. The official embed is shown instead.')
        return false
      }
    }

    const initialTrackId = track.id
    loadIframeApi().then((api) => {
      if (destroyed || generation !== controllerGeneration) return
      if (!selectedTrack) return
      const createTrack = selectedTrack
      const { height } = getEmbedDimensions(createTrack)
      container.replaceChildren()
      const target = document.createElement('div')
      target.className = 'spotify-embed__controller-target'
      container.append(target)
      const requestedTrack = createTrack
      api.createController(target, {
        width: '100%',
        height: String(height),
        url: createTrack.spotifyUrl
      }, (embedController) => {
        if (destroyed || generation !== controllerGeneration || selectedTrack?.id !== requestedTrack.id) {
          embedController.destroy?.()
          return
        }
        controller = embedController
        controllerReady = false
        controller.addListener?.('ready', () => {
          if (generation !== controllerGeneration || destroyed) return
          controllerReady = true
          window.clearTimeout(loadTimer)
          loadTimer = 0
          decorateFrame()
          setStatus('ready', 'The official player is ready. Press Play in the player when you are ready.')
        })
        controller.addListener?.('playback_started', () => {
          controllerPlaying = true
          setStatus('playing', 'Spotify is playing in its embedded player.')
        })
        controller.addListener?.('playback_update', (event) => {
          controllerPlaying = Boolean(event?.data && !event.data.isPaused)
          if (event?.data?.isBuffering) setStatus('buffering', 'Spotify is buffering the selected music.')
          else if (event?.data?.isPaused) setStatus('paused', 'Spotify playback is paused.')
          else setStatus('playing', 'Spotify is playing in its embedded player.')
        })
        window.requestAnimationFrame(decorateFrame)
        if (selectedTrack.id !== initialTrackId) load(selectedTrack)
      })
    }).catch(() => {
      apiFailure = true
      if (!destroyed && selectedTrack) mountFallback(selectedTrack, 'The interactive Spotify controls are unavailable here. The official player is shown below.')
    })
    return true
  }

  return {
    load,
    pause() {
      if (!controllerPlaying) return
      pauseController(controller)
      controllerPlaying = false
    },
    destroy() {
      destroyed = true
      window.clearTimeout(loadTimer)
      loadTimer = 0
      controllerGeneration += 1
      if (controllerPlaying) pauseController(controller)
      controller?.destroy?.()
      controller = null
      controllerReady = false
      controllerPlaying = false
      container.replaceChildren()
    }
  }
}

function pauseController(controller) {
  try {
    controller?.pause?.()?.catch?.(() => {})
  } catch { /* Provider teardown and pause failures must not break room cleanup. */ }
}

function loadIframeApi() {
  if (apiInstance) return Promise.resolve(apiInstance)
  if (apiPromise) return apiPromise

  apiPromise = new Promise((resolve, reject) => {
    let settled = false
    const previousCallback = window.onSpotifyIframeApiReady
    const finish = (callback, value) => {
      if (settled) return
      settled = true
      window.clearTimeout(timeout)
      callback(value)
    }
    const timeout = window.setTimeout(() => finish(reject, new Error('Spotify embed API timed out')), 12000)

    window.onSpotifyIframeApiReady = (api) => {
      apiInstance = api
      apiFailure = null
      try { previousCallback?.(api) } catch { /* Keep this embed independent of other callbacks. */ }
      finish(resolve, api)
    }

    let script = document.querySelector('script[data-eternally-spotify-iframe-api]')
    if (!script) {
      script = document.createElement('script')
      script.src = 'https://open.spotify.com/embed/iframe-api/v1'
      script.async = true
      script.dataset.eternallySpotifyIframeApi = 'true'
      script.addEventListener('error', () => finish(reject, new Error('Spotify embed API could not be loaded')), { once: true })
      document.head.append(script)
    } else {
      script.addEventListener('error', () => finish(reject, new Error('Spotify embed API could not be loaded')), { once: true })
    }
  }).catch((error) => {
    apiPromise = null
    throw error
  })
  return apiPromise
}

function isSpotifyTrack(track) {
  if (!track || track.sourceType !== 'external' || track.provider !== 'spotify') return false
  return Boolean(normalizeSpotifyUrl(track.spotifyUrl))
}

export function normalizeSpotifyUrl(value) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.hostname !== 'open.spotify.com') return null
    const segments = url.pathname.split('/').filter(Boolean)
    if (segments[0] === 'embed') segments.shift()
    if (/^intl-[a-z]{2}(?:-[a-z]{2})?$/i.test(segments[0] || '')) segments.shift()
    const [kind, id, ...extra] = segments
    if (!['playlist', 'track', 'album'].includes(kind) || !id || extra.length || !/^[A-Za-z0-9]+$/.test(id)) return null
    const canonicalPath = `/${kind}/${id}`
    return {
      kind,
      id,
      url: `https://open.spotify.com${canonicalPath}${url.search}`,
      embedUrl: `https://open.spotify.com/embed${canonicalPath}${url.search}`
    }
  } catch {
    return null
  }
}

function getEmbedUrl(value) {
  return normalizeSpotifyUrl(value)?.embedUrl || ''
}

function getEmbedDimensions(track) {
  const isCollection = /\/(playlist|album)\//.test(track.spotifyUrl)
  return { height: isCollection ? 352 : 152 }
}
