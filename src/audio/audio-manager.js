const listeners = new Set()
const audio = typeof document !== 'undefined' ? document.createElement('audio') : null

const state = {
  track: null,
  queue: [],
  queueIndex: -1,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.65,
  muted: false,
  repeat: false,
  shuffle: false,
  error: null
}

let audioContext = null
let analyser = null
let sourceNode = null

if (audio) {
  audio.preload = 'metadata'
  audio.volume = state.volume
  audio.addEventListener('timeupdate', () => { state.currentTime = audio.currentTime; emit() })
  audio.addEventListener('durationchange', () => { state.duration = Number.isFinite(audio.duration) ? audio.duration : 0; emit() })
  audio.addEventListener('play', () => { state.isPlaying = true; state.error = null; emit() })
  audio.addEventListener('pause', () => { state.isPlaying = false; emit() })
  audio.addEventListener('ended', handleEnded)
  audio.addEventListener('error', () => { state.isPlaying = false; state.error = 'This audio could not be loaded.'; emit() })
}

function emit() { listeners.forEach((listener) => listener(getState())) }
function getState() { return { ...state, track: state.track ? { ...state.track } : null, queue: [...state.queue] } }

async function loadTrack(track, autoplay = false) {
  if (!audio || !track || track.sourceType !== 'local' || !track.audioUrl) return false
  state.track = track
  state.error = null
  state.currentTime = 0
  state.duration = track.duration || 0
  state.isPlaying = false
  audio.pause()
  audio.src = track.audioUrl
  audio.load()
  emit()
  if (autoplay) return play()
  return true
}

async function play() {
  if (!audio || !state.track) return false
  try {
    if (audioContext?.state === 'suspended') await audioContext.resume()
    await audio.play()
    ensureAnalyser()
    return true
  } catch {
    state.error = 'Playback needs a tap or click to begin.'
    emit()
    return false
  }
}

function pause() { audio?.pause() }
function replay() {
  if (!audio || !state.track) return false
  audio.currentTime = 0
  state.currentTime = 0
  emit()
  return play()
}
function stop() { if (audio) { audio.pause(); audio.currentTime = 0 } state.currentTime = 0; state.isPlaying = false; emit() }
function seek(ratio) { if (audio && Number.isFinite(audio.duration)) audio.currentTime = Math.max(0, Math.min(1, ratio)) * audio.duration }
function setVolume(value) { state.volume = Math.max(0, Math.min(1, Number(value))); state.muted = state.volume === 0; if (audio) { audio.volume = state.volume; audio.muted = state.muted } emit() }
function toggleMute() { state.muted = !state.muted; if (audio) audio.muted = state.muted; emit() }
function setQueue(queue) { state.queue = Array.isArray(queue) ? queue : []; state.queueIndex = state.track ? state.queue.findIndex((track) => track.id === state.track.id) : -1; emit() }
function toggleRepeat() { state.repeat = !state.repeat; emit() }
function toggleShuffle() { state.shuffle = !state.shuffle; emit() }

async function next() {
  if (!state.queue.length) return false
  const index = state.shuffle ? Math.floor(Math.random() * state.queue.length) : (state.queueIndex + 1) % state.queue.length
  state.queueIndex = index
  return loadTrack(state.queue[index], true)
}

async function previous() {
  if (!state.queue.length) return false
  const index = state.queueIndex <= 0 ? state.queue.length - 1 : state.queueIndex - 1
  state.queueIndex = index
  return loadTrack(state.queue[index], true)
}

function handleEnded() { if (state.repeat && state.track) { audio.currentTime = 0; play(); return } next() }

function ensureAnalyser() {
  if (!audio || analyser) return
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    audioContext = new AudioContextClass()
    sourceNode = audioContext.createMediaElementSource(audio)
    analyser = audioContext.createAnalyser()
    analyser.fftSize = 128
    sourceNode.connect(analyser)
    analyser.connect(audioContext.destination)
  } catch { analyser = null }
}

export const audioManager = {
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
  getState,
  loadTrack,
  play,
  pause,
  replay,
  stop,
  seek,
  setVolume,
  toggleMute,
  setQueue,
  next,
  previous,
  toggleRepeat,
  toggleShuffle,
  getAnalyser: () => analyser,
  getAudioElement: () => audio
}
