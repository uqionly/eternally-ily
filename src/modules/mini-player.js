export function renderMiniPlayer(audioManager) {
  const state = audioManager.getState()
  if (!state.track) return ''
  return `<div class="mini-player__art" aria-hidden="true">${state.track.artwork ? `<img src="${state.track.artwork}" alt="">` : '✦'}</div><div class="mini-player__copy"><strong>${escapeHtml(state.track.title)}</strong><span>${escapeHtml(state.track.artist)}</span></div><button class="mini-player__toggle" data-mini-action="toggle" aria-label="${state.isPlaying ? 'Pause' : 'Play'} ${escapeHtml(state.track.title)}">${state.isPlaying ? 'Ⅱ' : '▶'}</button>`
}

export function bindMiniPlayer(host, audioManager) {
  host.querySelector('[data-mini-action="toggle"]')?.addEventListener('click', () => {
    if (audioManager.getState().isPlaying) audioManager.pause()
    else audioManager.play()
  })
}

function escapeHtml(value = '') { return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[char])) }
