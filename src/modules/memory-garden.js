import memoryData from '../data/memories.json'
import trackData from '../data/tracks.json'

const categoryDefinitions = [
  { id: 'little-moments', title: 'Little Moments' },
  { id: 'things-i-appreciate', title: 'Things I Appreciate' },
  { id: 'somewhere-in-music', title: 'Somewhere in Music' },
  { id: 'little-reminders', title: 'Little Reminders' },
  { id: 'our-story-so-far', title: 'Our Story So Far' }
]
const categoryIds = new Set(categoryDefinitions.map((category) => category.id))
const voiceNoteId = 'syauqi-voice-letter-001'
const voiceLetter = {
  id: voiceNoteId,
  title: 'A Little Something From Syauqi',
  artist: 'Syauqi',
  sourceType: 'local',
  audioUrl: '/assets/audio/voice-notes/001-a-little-something-from-syauqi.mp3'
}

export async function mountMemoryGarden(host, { audioManager, reducedMotion = false, onDiscover = () => {} } = {}) {
  const memories = validateMemories(memoryData.memories)
  const categories = categoryDefinitions.map((category) => ({ ...category, count: memories.filter((memory) => memory.category === category.id).length })).filter((category) => category.count > 0)
  const validTracks = (trackData.collections || []).flatMap((collection) => Array.isArray(collection.tracks) ? collection.tracks : []).filter((track) => track && typeof track.id === 'string')
  let scene = null
  let activeCategory = 'all'
  let previousFocus = null
  let disposed = false
  let activeReducedMotion = reducedMotion
  const onMotionChange = (event) => {
    activeReducedMotion = Boolean(event.detail?.reduced)
    scene?.setReducedMotion?.(activeReducedMotion)
    host.classList.toggle('is-reduced-motion', activeReducedMotion)
  }
  window.addEventListener('eternally-ily:reduced-motion', onMotionChange)
  host.classList.toggle('is-reduced-motion', activeReducedMotion)
  const titleFor = (categoryId) => categoryDefinitions.find((category) => category.id === categoryId)?.title || 'Memory'

  host.innerHTML = `<section class="memory-garden" aria-labelledby="memory-garden-title">
    <div class="memory-garden__backdrop" aria-hidden="true"></div>
    <a class="back-link memory-garden__back" href="#/observatory"><span aria-hidden="true">←</span> <span>Return to the Observatory</span></a>
    <header class="memory-garden__intro"><p class="kicker">03 <span>/</span> A PLACE TO KEEP WHAT MATTERS</p><h1 id="memory-garden-title">The Memory Garden</h1><p class="memory-garden__tagline">The little things I don't want to forget.</p><p class="memory-garden__supporting">Some moments are ordinary while they're happening, but somehow they become the ones you want to keep.</p></header>
    <div class="memory-garden__scene" data-garden-scene>
      <div class="memory-garden__canvas" data-garden-canvas role="img" tabindex="-1" aria-label="Moonlit garden scene. Use the Explore the garden controls to open the flower beds, bottles, and pond."></div>
      <div class="garden-scene-label garden-scene-label--moon">MOON GARDEN <span>·</span> NIGHT IN BLOOM</div>
      <div class="garden-scene-label garden-scene-label--water">THE REFLECTION POND</div>
      <p class="garden-hover-note" data-garden-hover aria-live="polite">A garden is here, whenever you are ready.</p>
    </div>
    <div class="memory-garden__console">
      <section class="garden-keepsakes" aria-labelledby="garden-keepsakes-title">
        <div class="garden-keepsakes__header"><div><p class="garden-eyebrow">A SMALL PLACE TO RETURN TO</p><h2 id="garden-keepsakes-title">Things I'd like to keep close</h2></div><button class="garden-timeline-toggle" type="button" data-show-timeline aria-pressed="false">View timeline <span aria-hidden="true">↗</span></button></div>
        ${categories.length ? `<nav class="garden-categories" aria-label="Memory categories"><button class="garden-category is-active" type="button" data-category="all" aria-pressed="true">All</button>${categories.map((category) => `<button class="garden-category" type="button" data-category="${category.id}" aria-pressed="false">${escapeHtml(category.title)}</button>`).join('')}</nav>` : ''}
        <div class="garden-memory-list" data-memory-list>${renderMemoryList(memories, activeCategory, titleFor)}</div>
        <div class="garden-timeline" data-timeline hidden>${renderTimeline(memories, titleFor)}</div>
      </section>
      <nav class="garden-accessible-objects" aria-label="Explore the garden">
        <span class="garden-eyebrow">EXPLORE THE GARDEN</span>
        ${memories.length ? memories.map((memory) => `<button class="garden-object-link liquid-glass" type="button" data-memory-id="${escapeAttribute(memory.id)}"><span aria-hidden="true">${memory.discoveryType === 'bottle' ? '⌁' : memory.discoveryType === 'pond' ? '◌' : '✿'}</span><span>${escapeHtml(memory.title)}</span><small>${escapeHtml(titleFor(memory.category))}</small></button>`).join('') : `<button class="garden-object-link liquid-glass" type="button" data-empty-object="flower"><span aria-hidden="true">✿</span><span>Visit an empty flower bed</span><small>Waiting for a real moment</small></button><button class="garden-object-link liquid-glass" type="button" data-empty-object="bottle"><span aria-hidden="true">⌁</span><span>Open an empty glass bottle</span><small>Waiting for real words</small></button><button class="garden-object-link liquid-glass" type="button" data-empty-object="pond"><span aria-hidden="true">◌</span><span>Sit beside the reflection pond</span><small>Nothing written here yet</small></button>`}
      </nav>
    </div>
    <dialog class="memory-card liquid-glass" data-memory-card aria-labelledby="memory-card-title"><button class="memory-card__close" type="button" data-close-memory aria-label="Close memory">×</button><div class="memory-card__body" data-memory-card-body></div></dialog>
  </section>`

  const canvasHost = host.querySelector('[data-garden-canvas]')
  const dialog = host.querySelector('[data-memory-card]')
  const cardBody = host.querySelector('[data-memory-card-body]')
  const list = host.querySelector('[data-memory-list]')
  const timeline = host.querySelector('[data-timeline]')
  const timelineToggle = host.querySelector('[data-show-timeline]')
  const hoverNote = host.querySelector('[data-garden-hover]')

  const openMemory = (memory, trigger) => {
    previousFocus = trigger || document.activeElement
    onDiscover(memory.id)
    const linkedTrack = memory.linkedTrackId ? validTracks.find((track) => track.id === memory.linkedTrackId) : null
    const linkedVoice = memory.linkedVoiceNoteId === voiceNoteId
    cardBody.innerHTML = `<p class="garden-eyebrow">${escapeHtml(titleFor(memory.category))}</p><div class="memory-card__mark" aria-hidden="true">${memory.image ? `<img loading="lazy" src="${escapeAttribute(memory.image)}" alt="">` : '<span>✦</span>'}</div><h2 id="memory-card-title">${escapeHtml(memory.title)}</h2>${memory.date ? `<time class="memory-card__date" datetime="${memory.date}">${formatDate(memory.date)}</time>` : ''}<p class="memory-card__description">${escapeHtml(memory.description)}</p>${linkedTrack?.sourceType === 'local' ? `<button class="memory-card__listen" type="button" data-play-linked-track="${escapeAttribute(linkedTrack.id)}">Listen to the linked song <span aria-hidden="true">▶</span></button>` : linkedTrack ? '<a class="memory-card__listen" href="#/listening-room">Find the linked song in the Listening Room <span aria-hidden="true">↗</span></a>' : ''}${linkedVoice ? '<button class="memory-card__listen" type="button" data-play-voice-note>Play the linked voice letter <span aria-hidden="true">▶</span></button>' : ''}`
    cardBody.querySelector('img')?.addEventListener('error', (event) => {
      event.currentTarget.remove()
      const mark = cardBody.querySelector('.memory-card__mark')
      if (mark) mark.innerHTML = '<span aria-hidden="true">✦</span>'
    }, { once: true })
    showDialog(dialog)
    dialog.querySelector('[data-close-memory]')?.focus()
  }

  const openEmptyState = (kind, trigger) => {
    previousFocus = trigger || document.activeElement
    const content = {
      flower: ['A quiet flower bed', 'some little moments are still waiting to find their place here.'],
      bottle: ['An empty glass bottle', 'this bottle is waiting for words the creator chooses to leave here.'],
      pond: ['The reflection pond', 'the water is quiet for now. Real memories can be added whenever they are ready.']
    }[kind] || ['A quiet place', 'some little moments are still waiting to find their place here.']
    cardBody.innerHTML = `<p class="garden-eyebrow">A PLACE, NOT A MEMORY</p><div class="memory-card__mark" aria-hidden="true"><span>${kind === 'bottle' ? '⌁' : kind === 'pond' ? '◌' : '✿'}</span></div><h2 id="memory-card-title">${escapeHtml(content[0])}</h2><p class="memory-card__description">${escapeHtml(content[1])}</p>`
    showDialog(dialog)
    dialog.querySelector('[data-close-memory]')?.focus()
  }

  const choose = (selection, trigger, target, point, activate = true) => {
    if (activate && scene?.activate) scene.activate(selection, target, point)
    else {
      const kind = selection?.type === 'memory' ? selection.memory?.discoveryType : selection?.type?.replace('empty-', '')
      if (kind && ['flower', 'bottle', 'pond'].includes(kind)) {
        canvasHost.classList.remove(`garden-action--${kind}`)
        void canvasHost.offsetWidth
        canvasHost.classList.add(`garden-action--${kind}`)
      }
    }
    if (selection?.type === 'memory' && selection.memory) openMemory(selection.memory, trigger)
    else openEmptyState(selection?.type?.replace('empty-', '') || 'pond', trigger)
  }

  const onHostClick = (event) => {
    const close = event.target.closest('[data-close-memory]')
    if (close) { dialog.close(); return }
    const categoryButton = event.target.closest('[data-category]')
    if (categoryButton) {
      activeCategory = categoryButton.dataset.category
      host.querySelectorAll('[data-category]').forEach((button) => {
        const active = button === categoryButton
        button.classList.toggle('is-active', active)
        button.setAttribute('aria-pressed', String(active))
      })
      list.innerHTML = renderMemoryList(memories, activeCategory, titleFor)
      return
    }
    const timelineButton = event.target.closest('[data-show-timeline]')
    if (timelineButton) {
      const isOpen = timeline.hidden
      timeline.hidden = !isOpen
      list.hidden = isOpen
      timelineButton.setAttribute('aria-pressed', String(isOpen))
      timelineButton.firstChild.textContent = isOpen ? 'Back to memories ' : 'View timeline '
      return
    }
    const linkedTrackButton = event.target.closest('[data-play-linked-track]')
    if (linkedTrackButton) {
      const track = validTracks.find((item) => item.id === linkedTrackButton.dataset.playLinkedTrack && item.sourceType === 'local')
      if (track) audioManager?.loadTrack(track, true)
      return
    }
    if (event.target.closest('[data-play-voice-note]')) {
      const state = audioManager?.getState()
      if (state?.track?.id !== voiceNoteId) audioManager?.loadTrack(voiceLetter, true)
      else if (state.isPlaying) audioManager.pause()
      else audioManager.play()
      return
    }
    const memoryButton = event.target.closest('[data-memory-id]')
    if (memoryButton) {
      const memory = memories.find((item) => item.id === memoryButton.dataset.memoryId)
      if (memory) choose({ type: 'memory', memory }, memoryButton)
      return
    }
    const emptyButton = event.target.closest('[data-empty-object]')
    if (emptyButton) choose({ type: `empty-${emptyButton.dataset.emptyObject}` }, emptyButton)
  }

  const onDialogClose = () => {
    if (disposed) return
    scene?.focusHome?.()
    if (previousFocus?.isConnected) previousFocus.focus()
  }
  host.addEventListener('click', onHostClick)
  dialog.addEventListener('close', onDialogClose)

  try {
    const { createGardenScene } = await import('../world/memory-garden/garden-scene.js')
    if (!host.isConnected || disposed) {
      window.removeEventListener('eternally-ily:reduced-motion', onMotionChange)
      host.removeEventListener('click', onHostClick)
      dialog.removeEventListener('close', onDialogClose)
      return () => {}
    }
    scene = createGardenScene({
      mount: canvasHost,
      memories,
      reducedMotion: activeReducedMotion,
      onSelect: (selection, target, point) => choose(selection, canvasHost, target, point, false),
      onHover: (selection) => { hoverNote.textContent = selection ? hoverText(selection) : 'A garden is here, whenever you are ready.' }
    })
  } catch {
    canvasHost.classList.add('is-css-fallback')
    canvasHost.innerHTML = '<div class="garden-scene-fallback" aria-hidden="true"><span class="garden-scene-fallback__moon"></span><span class="garden-scene-fallback__pond"></span><span class="garden-scene-fallback__path"></span><span class="garden-scene-fallback__flowers"></span></div>'
  }

  return () => {
    disposed = true
    window.removeEventListener('eternally-ily:reduced-motion', onMotionChange)
    host.removeEventListener('click', onHostClick)
    dialog.removeEventListener('close', onDialogClose)
    if (dialog.open && typeof dialog.close === 'function') dialog.close()
    else dialog.removeAttribute('open')
    scene?.dispose()
    canvasHost.replaceChildren()
  }
}

function validateMemories(records) {
  if (!Array.isArray(records)) return []
  const seen = new Set()
  return records.flatMap((record) => {
    if (!record || typeof record !== 'object' || Array.isArray(record)) return []
    if (typeof record.id !== 'string' || !record.id.trim() || seen.has(record.id)) return []
    if (!categoryIds.has(record.category) || typeof record.title !== 'string' || !record.title.trim() || typeof record.description !== 'string') return []
    const date = isValidDate(record.date) ? record.date : null
    const image = typeof record.image === 'string' && safeLocalAsset(record.image) ? record.image : null
    const linkedTrackId = typeof record.linkedTrackId === 'string' ? record.linkedTrackId : null
    const linkedVoiceNoteId = record.linkedVoiceNoteId === voiceNoteId ? voiceNoteId : null
    const discoveryType = ['flower', 'bottle', 'pond'].includes(record.discoveryType) ? record.discoveryType : 'flower'
    seen.add(record.id)
    return [{ ...record, id: record.id.trim(), title: record.title.trim(), description: record.description.trim(), date, image, linkedTrackId, linkedVoiceNoteId, discoveryType }]
  })
}

function renderMemoryList(memories, category, titleFor) {
  const entries = category === 'all' ? memories : memories.filter((memory) => memory.category === category)
  if (!entries.length) return `<div class="garden-empty-state"><span aria-hidden="true">✧</span><p>some little moments are still waiting to find their place here.</p><small>Only creator-supplied memories will grow in this garden.</small></div>`
  return `<div class="garden-memory-entries">${entries.map((memory) => `<button type="button" class="garden-memory-entry" data-memory-id="${escapeAttribute(memory.id)}"><span class="garden-memory-entry__symbol" aria-hidden="true">${memory.discoveryType === 'bottle' ? '⌁' : memory.discoveryType === 'pond' ? '◌' : '✿'}</span><span class="garden-memory-entry__copy"><small>${escapeHtml(titleFor(memory.category))}${memory.date ? ` · ${escapeHtml(memory.date)}` : ''}</small><strong>${escapeHtml(memory.title)}</strong></span><span aria-hidden="true">↗</span></button>`).join('')}</div>`
}

function renderTimeline(memories, titleFor) {
  const dated = memories.filter((memory) => memory.date).sort((first, second) => second.date.localeCompare(first.date))
  const undated = memories.filter((memory) => !memory.date)
  if (!dated.length && !undated.length) return `<div class="garden-empty-state garden-empty-state--timeline"><span aria-hidden="true">◷</span><p>the timeline is waiting for real moments with dates worth keeping.</p><small>No dates or events have been added.</small></div>`
  const row = (memory) => `<button type="button" class="garden-timeline-entry" data-memory-id="${escapeAttribute(memory.id)}"><time>${memory.date ? formatDate(memory.date) : 'Date not provided'}</time><span>${escapeHtml(memory.title)}</span><small>${escapeHtml(titleFor(memory.category))}</small></button>`
  return `${dated.map(row).join('')}${undated.length ? `<p class="garden-timeline__undated-label">DATE NOT PROVIDED</p>${undated.map(row).join('')}` : ''}`
}

function showDialog(dialog) { if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '') }
function hoverText(selection) { return selection.type === 'memory' ? selection.memory.title : selection.type.includes('flower') ? 'A flower bed waiting for a real moment' : selection.type.includes('bottle') ? 'An empty bottle waiting for words' : 'The reflection pond' }
function isValidDate(date) { if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false; const parsed = new Date(`${date}T00:00:00Z`); return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date }
function safeLocalAsset(value) { return typeof value === 'string' && (value.startsWith('/assets/') || value.startsWith('/images/')) }
function formatDate(date) { return new Intl.DateTimeFormat('en', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`)) }
function escapeHtml(value = '') { return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[char])) }
function escapeAttribute(value = '') { return escapeHtml(value) }
