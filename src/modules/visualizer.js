export function createVisualizer(canvas, audioManager, reducedMotion = false) {
  const context = canvas.getContext('2d')
  if (!context) return () => {}
  let analyser = audioManager.getAnalyser()
  let data = analyser ? new Uint8Array(analyser.frequencyBinCount) : null
  let drawTimer = 0
  let disposed = false
  let motionReduced = Boolean(reducedMotion)
  const onMotionChange = (event) => { motionReduced = Boolean(event.detail?.reduced) }
  window.addEventListener('eternally-ily:reduced-motion', onMotionChange)
  const draw = (time) => {
    if (disposed) return
    const playback = audioManager.getState()
    const active = Boolean(playback.track && playback.isPlaying)
    const width = canvas.clientWidth || 1
    const height = canvas.clientHeight || 1
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
    if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) { canvas.width = width * ratio; canvas.height = height * ratio; context.setTransform(ratio, 0, 0, ratio, 0, 0) }
    context.clearRect(0, 0, width, height)
    const pulse = motionReduced ? 0.26 : active ? 0.28 + Math.sin(time * 0.0012) * 0.05 : 0.24
    analyser = audioManager.getAnalyser()
    if (analyser && !data) data = new Uint8Array(analyser.frequencyBinCount)
    const bars = data ? data.length : 32
    if (active && data && analyser) analyser.getByteFrequencyData(data)
    context.fillStyle = 'rgba(169,154,203,0.18)'
    for (let index = 0; index < bars; index += 1) {
      const value = active && data && analyser ? data[index] / 255 : 0.45 + (!motionReduced && !active ? Math.sin(time * 0.001 + index * 0.3) * 0.03 : 0)
      const barHeight = Math.max(3, value * height * pulse)
      const x = (index / bars) * width
      context.fillRect(x, (height - barHeight) / 2, Math.max(1, width / bars - 3), barHeight)
    }
    canvas.dataset.visualization = active && analyser ? 'audio-reactive' : active ? 'ambient-fallback' : 'static'
    drawTimer = window.setTimeout(() => draw(performance.now()), active ? 50 : motionReduced ? 900 : 300)
  }
  draw(performance.now())
  return () => { disposed = true; window.clearTimeout(drawTimer); window.removeEventListener('eternally-ily:reduced-motion', onMotionChange) }
}
