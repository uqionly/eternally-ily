const voiceLetter = {
  id: 'syauqi-voice-letter-001',
  title: 'A Little Something From Syauqi',
  artist: 'Syauqi',
  sourceType: 'local',
  audioUrl: '/assets/audio/voice-notes/001-a-little-something-from-syauqi.mp3'
}

export function mountEchoChamber(host, { audioManager, reducedMotion = false }) {
  let disposed = false
  let drawTimer = 0
  let reduced = Boolean(reducedMotion)
  let canvas = null
  let canvasContext = null
  let analyser = null
  let frequencyData = null
  let lastDraw = -Infinity
  const onMotionChange = (event) => { reduced = Boolean(event.detail?.reduced) }

  host.innerHTML = `<section class="echo-chamber" aria-labelledby="echo-title">
    <div class="echo-architecture" aria-hidden="true"><div class="echo-arch echo-arch--outer"></div><div class="echo-arch echo-arch--inner"></div><div class="echo-window"><span class="echo-moon"></span><i></i><b></b></div><div class="echo-particles"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div></div>
    <a class="back-link echo-back" href="#/observatory"><span aria-hidden="true">←</span> <span>Return to the Observatory</span></a>
    <header class="echo-intro"><p class="kicker">02 <span>/</span> A VOICE, KEPT CLOSE</p><span class="echo-intro__glyph" aria-hidden="true">◌</span><h1 id="echo-title">The Echo Chamber</h1><p>A voice, kept somewhere for you.</p></header>
    <div class="echo-stage" aria-hidden="true"><div class="echo-rings"><i></i><i></i><i></i><i></i><span></span></div><div class="echo-pedestal"></div></div>
    <article class="voice-letter" aria-labelledby="voice-title">
      <p class="voice-letter__eyebrow">YOUR VOICE RECORDING <span>· 01</span></p>
      <div class="voice-letter__heading"><span class="voice-letter__seal" aria-hidden="true">✦</span><div><h2 id="voice-title">A Little Something<br>From Syauqi</h2><p>a voice letter for Zasha.</p></div></div>
      <p class="voice-letter__intro">Just me, leaving a little something here for whenever you feel like listening.</p>
      <div class="voice-waveform"><canvas data-voice-waveform role="img" aria-label="Decorative waveform. It responds to the recording when audio analysis is available."></canvas><span class="voice-waveform__caption" data-waveform-caption>THE ROOM IS QUIET</span></div>
      <div class="voice-player liquid-glass" aria-label="Voice letter player">
        <div class="voice-player__state" data-playback-state role="status" aria-live="polite"><span></span><b>READY WHEN YOU ARE</b></div>
        <div class="voice-timeline"><span data-current-time>0:00</span><input data-voice-seek type="range" min="0" max="0" step="0.1" value="0" aria-label="Seek through the voice letter" disabled><span data-total-time>--:--</span></div>
        <div class="voice-player__controls"><button class="voice-play" type="button" data-voice-play aria-label="Play voice letter" disabled><span aria-hidden="true">▶</span></button><button class="voice-replay" type="button" data-voice-replay aria-label="Replay from the beginning" disabled><span aria-hidden="true">↺</span><span>REPLAY</span></button><label class="voice-volume"><span>VOLUME</span><input data-voice-volume type="range" min="0" max="1" step="0.01" aria-label="Voice letter volume"></label></div>
        <p class="voice-error" data-voice-error role="alert" hidden></p>
      </div>
      <p class="voice-letter__signoff">recorded by syauqi, with love.</p>
      <p class="voice-transcript-note">No transcript yet. This one is meant to be heard.</p>
    </article>
    <p class="echo-footnote">ONE VOICE <span>·</span> ONE RECORDING <span>·</span> KEPT HERE FOR YOU</p>
  </section>`

  const audio = audioManager.getAudioElement()
  const controls = {
    play: host.querySelector('[data-voice-play]'),
    replay: host.querySelector('[data-voice-replay]'),
    seek: host.querySelector('[data-voice-seek]'),
    volume: host.querySelector('[data-voice-volume]'),
    current: host.querySelector('[data-current-time]'),
    duration: host.querySelector('[data-total-time]'),
    status: host.querySelector('[data-playback-state]'),
    error: host.querySelector('[data-voice-error]'),
    caption: host.querySelector('[data-waveform-caption]')
  }
  if (!audio) {
    showError('Audio playback is unavailable in this browser.')
    return () => {}
  }

  const update = (state) => {
    const isVoice = state.track?.id === voiceLetter.id
    const ready = isVoice && state.duration > 0
    controls.play.disabled = false
    controls.replay.disabled = !ready
    controls.seek.disabled = !ready
    controls.seek.max = state.duration || 0
    if (document.activeElement !== controls.seek) controls.seek.value = isVoice ? Math.min(state.currentTime, state.duration || 0) : 0
    controls.current.textContent = isVoice ? formatTime(state.currentTime) : '0:00'
    controls.duration.textContent = ready ? formatTime(state.duration) : '--:--'
    if (document.activeElement !== controls.volume) controls.volume.value = state.volume
    controls.play.setAttribute('aria-label', state.isPlaying && isVoice ? 'Pause voice letter' : 'Play voice letter')
    controls.play.classList.toggle('is-playing', Boolean(state.isPlaying && isVoice))
    controls.play.querySelector('span').textContent = state.isPlaying && isVoice ? 'Ⅱ' : '▶'
    controls.status.classList.toggle('is-active', Boolean(state.isPlaying && isVoice))
    controls.status.querySelector('b').textContent = state.error && isVoice ? 'PLAYBACK NEEDS ATTENTION' : isVoice && !ready ? 'LOADING THE RECORDING' : state.isPlaying && isVoice ? 'PLAYING, JUST FOR YOU' : isVoice && state.currentTime > 0 ? 'PAUSED, READY TO CONTINUE' : 'READY WHEN YOU ARE'
    controls.caption.textContent = state.isPlaying && isVoice ? 'A VOICE, CARRIED THROUGH THE ROOM' : 'THE ROOM IS QUIET'
    if (canvas) canvas.dataset.visualization = audioManager.getAnalyser() ? (state.isPlaying && isVoice ? 'audio-reactive' : 'paused') : (state.isPlaying && isVoice ? 'ambient-fallback' : 'static-waveform')
    if (state.error && isVoice) showError(state.error)
    else hideError()
  }

  const onControlClick = (event) => {
    if (event.target.closest('[data-voice-play]')) {
      const state = audioManager.getState()
      if (state.track?.id === voiceLetter.id) {
        if (state.isPlaying) audioManager.pause()
        else audioManager.play()
      } else {
        audioManager.setQueue([])
        audioManager.loadTrack(voiceLetter, true)
      }
    }
  }
  const onReplay = () => audioManager.replay()
  const onSeek = (event) => audioManager.seek(Number(event.currentTarget.value) / (audio.duration || 1))
  const onVolume = (event) => audioManager.setVolume(event.currentTarget.value)
  host.addEventListener('click', onControlClick)
  controls.replay.addEventListener('click', onReplay)
  controls.seek.addEventListener('input', onSeek)
  controls.volume.addEventListener('input', onVolume)

  const unsubscribe = audioManager.subscribe(update)
  const onMetadata = () => update(audioManager.getState())
  const onLoadError = () => { if (audioManager.getState().track?.id === voiceLetter.id) showError('The voice recording could not be loaded. Please try again in a moment.') }
  audio.addEventListener('loadedmetadata', onMetadata)
  audio.addEventListener('error', onLoadError)
  update(audioManager.getState())
  canvas = host.querySelector('[data-voice-waveform]')
  canvasContext = canvas.getContext('2d')
  const draw = (time) => {
    if (disposed || !canvasContext) return
    const playback = audioManager.getState()
    const active = playback.track?.id === voiceLetter.id && playback.isPlaying
    const interval = reduced ? 220 : active ? 50 : 280
    if (time - lastDraw < interval) { drawTimer = window.setTimeout(() => draw(performance.now()), interval - (time - lastDraw)); return }
    lastDraw = time
    const width = canvas.clientWidth || 1
    const height = canvas.clientHeight || 1
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const pixelWidth = Math.round(width * ratio)
    const pixelHeight = Math.round(height * ratio)
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth
      canvas.height = pixelHeight
    }
    canvasContext.setTransform(ratio, 0, 0, ratio, 0, 0)
    canvasContext.clearRect(0, 0, width, height)
    analyser = audioManager.getAnalyser()
    canvas.dataset.visualization = analyser ? (active ? 'audio-reactive' : 'paused') : 'ambient-fallback'
    if (analyser && !frequencyData) frequencyData = new Uint8Array(analyser.frequencyBinCount)
    if (active && analyser && frequencyData) analyser.getByteFrequencyData(frequencyData)
    const bars = 64
    const gap = 3
    const barWidth = Math.max(1, (width - gap * (bars - 1)) / bars)
    for (let index = 0; index < bars; index += 1) {
      const center = Math.abs((index / (bars - 1)) * 2 - 1)
      const envelope = 0.12 + (1 - center) * 0.32
      const realLevel = active && analyser && frequencyData ? frequencyData[Math.floor(index / bars * frequencyData.length)] / 255 : 0
      const quietVariation = active && !analyser && !reducedMotion ? (Math.sin(time * 0.002 + index * 0.46) + 1) * 0.025 : 0
      const level = active && analyser ? envelope * (0.2 + realLevel * 1.25) : envelope + quietVariation
      const barHeight = Math.max(2, Math.min(height * 0.88, height * level))
      canvasContext.fillStyle = active && analyser ? `rgba(201,143,165,${0.34 + realLevel * 0.56})` : 'rgba(169,154,203,0.58)'
      canvasContext.fillRect(index * (barWidth + gap), (height - barHeight) / 2, barWidth, barHeight)
    }
    drawTimer = window.setTimeout(() => draw(performance.now()), interval)
  }
  window.addEventListener('eternally-ily:reduced-motion', onMotionChange)
  draw(performance.now())
  return () => {
    disposed = true
    window.clearTimeout(drawTimer)
    window.removeEventListener('eternally-ily:reduced-motion', onMotionChange)
    unsubscribe()
    audio.removeEventListener('loadedmetadata', onMetadata)
    audio.removeEventListener('error', onLoadError)
    host.removeEventListener('click', onControlClick)
    controls.replay.removeEventListener('click', onReplay)
    controls.seek.removeEventListener('input', onSeek)
    controls.volume.removeEventListener('input', onVolume)
  }

  function showError(message) { controls.error.textContent = message; controls.error.hidden = false; controls.play.disabled = true; controls.replay.disabled = true }
  function hideError() { controls.error.textContent = ''; controls.error.hidden = true }
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const minutes = Math.floor(seconds / 60)
  const remainder = Math.floor(seconds % 60)
  return `${minutes}:${String(remainder).padStart(2, '0')}`
}
