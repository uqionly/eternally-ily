import letterData from '../data/letter.json'

const voiceNoteId = 'syauqi-voice-letter-001'
const voiceNoteTrack = {
  id: voiceNoteId,
  title: 'A Little Something From Syauqi',
  artist: 'Syauqi',
  sourceType: 'local',
  audioUrl: '/assets/audio/voice-notes/001-a-little-something-from-syauqi.mp3'
}

export async function mountLastPage(host, { audioManager, reducedMotion = false } = {}) {
  const letter = normalizeLetter(letterData)
  const hasVoice = letter.voiceNoteId === voiceNoteId
  const isApproved = letter.contentStatus === 'approved' && Boolean(letter.opening || letter.paragraphs.length || letter.closing)
  let reduced = Boolean(reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  let opened = false
  let opening = false
  let progressive = false
  let disposed = false
  let openingTimers = new Set()
  let envelopeFocused = false
  let envelopeRotationY = 0
  let envelopeTiltX = 0
  let envelopePointerDrag = null
  let envelopeInertiaVelocity = 0
  let envelopeInertiaFrame = 0

  host.innerHTML = `<section class="last-page-room" aria-labelledby="last-page-title">
    <img class="last-page__background-fill" src="${import.meta.env.BASE_URL}assets/images/last-page-manga.jpeg" alt="" aria-hidden="true" decoding="async">
    <img class="last-page__background" src="${import.meta.env.BASE_URL}assets/images/last-page-manga.jpeg" alt="" aria-hidden="true" decoding="async">
    <a class="back-link last-page__back" href="#/observatory"><span aria-hidden="true">←</span> <span>Return to the Observatory</span></a>
    <header class="last-page__intro"><p class="kicker">06 <span>/</span> THE LAST PAGE</p><h1 id="last-page-title">The Last Page</h1><p class="last-page__description">${escapeHtml(letter.roomDescription)}</p><p class="last-page__supporting">${escapeHtml(letter.supportingCopy)}</p></header>
    <div class="writing-room" role="region" aria-label="The Last Page letter area">
      <section class="envelope-stage" data-envelope-stage aria-label="Letter envelope">
        <div class="envelope" data-envelope role="group" aria-label="Envelope rotation controls. Use arrow keys or drag to turn the envelope." tabindex="-1">
          <div class="envelope__paper" aria-hidden="true"><span></span><i></i><i></i><b></b></div>
          <div class="envelope__back" aria-hidden="true"></div>
          <button class="envelope__open" type="button" data-open-letter aria-expanded="false" aria-controls="envelope-focus-controls" aria-label="Focus on the envelope addressed to ${escapeAttribute(letter.preferredName)}">
            <span class="envelope__address-label">For</span><strong>${escapeHtml(letter.preferredName)}</strong><span class="envelope__sender">from Syauqi</span><span class="envelope__rule"></span><span class="envelope__cta">take a closer look <span aria-hidden="true">↗</span></span><span class="envelope__seal" aria-hidden="true">✦</span>
          </button>
          <div class="envelope__flap" aria-hidden="true"></div>
        </div>
        <div class="envelope-focus-controls" id="envelope-focus-controls" data-envelope-focus-controls hidden>
          <p class="envelope-focus-controls__hint">Drag to turn the envelope · use arrow keys too</p>
          <button class="envelope-focus-controls__view" type="button" data-view-letter aria-controls="letter-reading">View the letter <span aria-hidden="true">↗</span></button>
          <button class="envelope-focus-controls__close" type="button" data-close-envelope>Return to the room</button>
        </div>
      </section>
      <article class="letter-reading" id="letter-reading" data-letter-view aria-labelledby="letter-title" hidden tabindex="-1">
        <div class="letter-paper" data-letter-paper>
          <div class="letter-paper__texture" aria-hidden="true"></div>
          <header class="letter-paper__header"><p class="letter-paper__overline">ETERNALLY ILY <span>·</span> A LETTER KEPT HERE</p><p class="letter-paper__recipient">For ${escapeHtml(letter.preferredName)}</p></header>
          <h2 id="letter-title" tabindex="-1">${escapeHtml(letter.title)}</h2>
          ${isApproved ? `<div class="letter-reading__controls"><button type="button" data-progressive-toggle aria-pressed="false">Read with a gentle reveal</button><button type="button" data-reveal-all>Reveal all now</button></div><div class="letter-paper__body" data-letter-text tabindex="-1">${letter.opening ? `<p class="letter-opening letter-paragraph" style="--line-order:0">${escapeHtml(letter.opening)}</p>` : ''}${letter.paragraphs.map((paragraph, index) => `<p class="letter-paragraph" style="--line-order:${index + (letter.opening ? 1 : 0)}">${escapeHtml(paragraph)}</p>`).join('')}${letter.closing ? `<p class="letter-closing letter-paragraph" style="--line-order:${letter.paragraphs.length + (letter.opening ? 1 : 0)}">${escapeHtml(letter.closing)}</p>` : ''}</div>${letter.signature ? `<p class="letter-paper__signature">${escapeHtml(letter.signature)}</p>` : ''}${letter.finalNote ? `<section class="letter-final"><button type="button" data-final-note aria-expanded="false">A final, quiet note <span aria-hidden="true">↗</span></button><p data-final-copy hidden>${escapeHtml(letter.finalNote)}</p>${letter.finalSignature ? `<p class="letter-final__signature">${escapeHtml(letter.finalSignature)}</p>` : ''}</section>` : ''}` : `<div class="letter-placeholder"><span aria-hidden="true">✧</span><p class="letter-placeholder__label">EDITABLE LETTER PLACEHOLDER</p><p>The approved letter text has not been added yet. This page is ready for it when the words are.</p></div><div class="letter-reading__controls"><button type="button" data-progressive-toggle aria-pressed="false" disabled>Read with a gentle reveal</button><button type="button" data-reveal-all>Reveal all now</button></div><p class="letter-paper__signature">${escapeHtml(letter.signature || 'Syauqi')}</p>`}
          <p class="letter-reveal-status" data-reveal-status role="status" aria-live="polite">${isApproved ? 'All supplied letter text is visible.' : ''}</p>
          ${hasVoice ? `<section class="letter-voice" aria-label="Optional voice recording"><div class="letter-voice__copy"><p class="letter-paper__overline">IF YOU WOULD RATHER LISTEN</p><p>A voice from me</p></div><button class="letter-voice__button" type="button" data-voice-toggle aria-label="Play the voice letter"><span data-voice-label>A voice from me</span><span class="letter-voice__state" data-voice-state>LISTEN</span></button><p class="letter-voice__error" data-voice-error role="status" hidden></p></section>` : '<p class="letter-voice__error" role="status">The voice note is not available right now.</p>'}
          <footer class="letter-paper__footer"><a href="#/observatory">Close the letter and return to the Observatory <span aria-hidden="true">↗</span></a></footer>
        </div>
      </article>
    </div>
    <div class="last-page__status" data-last-page-status aria-live="polite"></div>
  </section>`

  const envelopeStage = host.querySelector('[data-envelope-stage]')
  const envelope = host.querySelector('[data-envelope]')
  const worldShell = host.closest('.world-shell')
  const openButton = host.querySelector('[data-open-letter]')
  const envelopeFocusControls = host.querySelector('[data-envelope-focus-controls]')
  const letterView = host.querySelector('[data-letter-view]')
  const paper = host.querySelector('[data-letter-paper]')
  const voiceButton = host.querySelector('[data-voice-toggle]')
  const voiceLabel = host.querySelector('[data-voice-label]')
  const voiceState = host.querySelector('[data-voice-state]')
  const voiceError = host.querySelector('[data-voice-error]')
  const revealStatus = host.querySelector('[data-reveal-status]')
  const clearOpeningTimers = () => {
    openingTimers.forEach((timer) => window.clearTimeout(timer))
    openingTimers.clear()
  }
  const scheduleOpeningStep = (delay, callback) => {
    const timer = window.setTimeout(() => {
      openingTimers.delete(timer)
      if (!disposed && !opened) callback()
    }, delay)
    openingTimers.add(timer)
  }
  const setEnvelopeTransform = () => {
    envelope?.style.setProperty('--envelope-rotate-y', `${envelopeRotationY}deg`)
    envelope?.style.setProperty('--envelope-tilt-x', `${envelopeTiltX}deg`)
  }
  const resetEnvelopeTransform = () => {
    cancelAnimationFrame(envelopeInertiaFrame)
    envelopeInertiaFrame = 0
    envelopeInertiaVelocity = 0
    envelopeRotationY = 0
    envelopeTiltX = 0
    setEnvelopeTransform()
  }
  const closeEnvelopeFocus = (restoreFocus = true) => {
    if (!envelopeFocused) return
    envelopeFocused = false
    envelopePointerDrag = null
    cancelAnimationFrame(envelopeInertiaFrame)
    envelopeInertiaFrame = 0
    envelopeInertiaVelocity = 0
    envelopeStage.classList.remove('is-focused', 'is-dragging')
    host.querySelector('.last-page-room')?.classList.remove('is-envelope-focused')
    worldShell?.classList.remove('is-envelope-focused')
    envelopeFocusControls.hidden = true
    envelope.tabIndex = -1
    openButton.disabled = false
    openButton.setAttribute('aria-expanded', 'false')
    resetEnvelopeTransform()
    if (restoreFocus) openButton.focus({ preventScroll: true })
  }
  const focusEnvelope = () => {
    if (disposed || opened || opening || envelopeFocused) return
    envelopeFocused = true
    envelopeStage.classList.add('is-focused')
    host.querySelector('.last-page-room')?.classList.add('is-envelope-focused')
    worldShell?.classList.add('is-envelope-focused')
    envelopeFocusControls.hidden = false
    envelope.tabIndex = 0
    openButton.disabled = true
    openButton.setAttribute('aria-expanded', 'true')
    requestAnimationFrame(() => envelope.focus({ preventScroll: true }))
  }

  const revealLetter = () => {
    if (disposed || opened) return
    closeEnvelopeFocus(false)
    opened = true
    opening = false
    clearOpeningTimers()
    envelopeStage.hidden = true
    letterView.hidden = false
    envelope.classList.add('is-revealing')
    paper.classList.add('is-revealed')
    openButton.setAttribute('aria-expanded', 'true')
    letterView.querySelector('#letter-title')?.focus()
  }

  const beginOpening = () => {
    if (opened || opening) return
    closeEnvelopeFocus(false)
    resetEnvelopeTransform()
    opening = true
    envelopeStage.classList.add('is-opening')
    envelope.classList.add('is-opening', 'is-seal-broken')
    if (reduced) {
      clearOpeningTimers()
      envelope.classList.add('is-extracting', 'is-unfolding')
      revealLetter()
      return
    }
    scheduleOpeningStep(330, () => envelope.classList.add('is-extracting'))
    scheduleOpeningStep(790, () => envelope.classList.add('is-unfolding'))
    scheduleOpeningStep(1510, revealLetter)
  }

  const onEnvelopePointerDown = (event) => {
    if (!envelopeFocused || !envelope || event.button !== 0 && event.pointerType !== 'touch') return
    if (event.target.closest('button, a, input')) return
    event.preventDefault()
    cancelAnimationFrame(envelopeInertiaFrame)
    envelopeInertiaFrame = 0
    envelopePointerDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, velocity: 0 }
    envelope.classList.add('is-dragging')
    envelope.setPointerCapture?.(event.pointerId)
  }
  const onEnvelopePointerMove = (event) => {
    if (!envelopePointerDrag || envelopePointerDrag.id !== event.pointerId) return
    const dx = event.clientX - envelopePointerDrag.x
    const dy = event.clientY - envelopePointerDrag.y
    envelopePointerDrag.x = event.clientX
    envelopePointerDrag.y = event.clientY
    envelopePointerDrag.velocity = dx * 0.64
    envelopeRotationY += dx * 0.82
    envelopeTiltX = Math.max(-10, Math.min(10, envelopeTiltX + dy * 0.12))
    setEnvelopeTransform()
  }
  const onEnvelopePointerUp = (event) => {
    if (!envelopePointerDrag || envelopePointerDrag.id !== event.pointerId) return
    envelopeInertiaVelocity = reduced ? 0 : envelopePointerDrag.velocity
    envelopePointerDrag = null
    envelope.classList.remove('is-dragging')
    if (Math.abs(envelopeInertiaVelocity) < 0.25) return
    const coast = () => {
      if (disposed || !envelopeFocused || Math.abs(envelopeInertiaVelocity) < 0.06) { envelopeInertiaFrame = 0; return }
      envelopeRotationY += envelopeInertiaVelocity
      envelopeInertiaVelocity *= 0.94
      setEnvelopeTransform()
      envelopeInertiaFrame = requestAnimationFrame(coast)
    }
    envelopeInertiaFrame = requestAnimationFrame(coast)
  }
  const onEnvelopeKeyDown = (event) => {
    if (!envelopeFocused) return
    if (event.key === 'Escape') { event.preventDefault(); closeEnvelopeFocus(); return }
    if (event.key === 'ArrowLeft') envelopeRotationY -= 15
    else if (event.key === 'ArrowRight') envelopeRotationY += 15
    else if (event.key === 'ArrowUp') envelopeTiltX = Math.max(-10, envelopeTiltX - 3)
    else if (event.key === 'ArrowDown') envelopeTiltX = Math.min(10, envelopeTiltX + 3)
    else return
    event.preventDefault()
    setEnvelopeTransform()
  }

  const updateVoiceState = (state = audioManager?.getState()) => {
    if (!voiceButton || !state) return
    const isVoice = state.track?.id === letter.voiceNoteId
    const playing = Boolean(isVoice && state.isPlaying)
    voiceButton.disabled = !audioManager || !hasVoice
    voiceButton.setAttribute('aria-label', playing ? 'Pause the voice letter' : 'Play a voice from me')
    voiceLabel.textContent = playing ? 'Pause the voice from me' : 'A voice from me'
    voiceState.textContent = playing ? 'PLAYING' : isVoice && state.currentTime > 0 ? 'PAUSED' : 'LISTEN'
    if (voiceError) {
      const message = isVoice && state.error ? state.error : ''
      voiceError.textContent = message
      voiceError.hidden = !message
    }
  }

  const onVoiceClick = async () => {
    if (!audioManager || !hasVoice) {
      if (voiceError) { voiceError.textContent = 'The voice note is not available right now.'; voiceError.hidden = false }
      return
    }
    const state = audioManager.getState()
    if (state.track?.id === letter.voiceNoteId) {
      if (state.isPlaying) audioManager.pause()
      else await audioManager.play()
      return
    }
    await audioManager.loadTrack(voiceNoteTrack, true)
  }

  const onHostClick = (event) => {
    if (event.target.closest('[data-open-letter]')) { focusEnvelope(); return }
    if (event.target.closest('[data-close-envelope]')) { closeEnvelopeFocus(); return }
    if (event.target.closest('[data-view-letter]')) { beginOpening(); return }
    if (event.target.closest('[data-voice-toggle]')) { onVoiceClick(); return }
    const revealToggle = event.target.closest('[data-progressive-toggle]')
    if (revealToggle && isApproved && paper) {
      progressive = !progressive
      paper.classList.toggle('is-progressive', progressive)
      revealToggle.setAttribute('aria-pressed', String(progressive))
      if (revealStatus) revealStatus.textContent = progressive ? 'The words are unfolding gently. Use Reveal all now to show everything.' : 'All supplied letter text is visible.'
      return
    }
    if (event.target.closest('[data-reveal-all]')) {
      progressive = false
      paper?.classList.remove('is-progressive')
      host.querySelector('[data-progressive-toggle]')?.setAttribute('aria-pressed', 'false')
      if (revealStatus) revealStatus.textContent = isApproved ? 'All supplied letter text is visible.' : 'No approved letter text is hidden. The placeholder remains visible until approved words are supplied.'
      return
    }
    if (event.target.closest('[data-final-note]')) {
      const button = event.target.closest('[data-final-note]')
      const copy = host.querySelector('[data-final-copy]')
      const expanded = button.getAttribute('aria-expanded') !== 'true'
      button.setAttribute('aria-expanded', String(expanded))
      copy.hidden = !expanded
      button.querySelector('span').textContent = expanded ? '−' : '↗'
      return
    }
  }

  const onMotionChange = (event) => {
    reduced = Boolean(event.detail?.reduced || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    host.classList.toggle('is-reduced-motion', reduced)
    if (reduced) {
      cancelAnimationFrame(envelopeInertiaFrame)
      envelopeInertiaFrame = 0
      envelopeInertiaVelocity = 0
      if (opening) revealLetter()
      progressive = false
      paper?.classList.remove('is-progressive')
      host.querySelector('[data-progressive-toggle]')?.setAttribute('aria-pressed', 'false')
      if (isApproved && revealStatus) revealStatus.textContent = 'All supplied letter text is visible.'
    }
  }
  const onSystemMotionChange = (event) => {
    reduced = Boolean(event.matches)
    host.classList.toggle('is-reduced-motion', reduced)
    if (reduced) {
      cancelAnimationFrame(envelopeInertiaFrame)
      envelopeInertiaFrame = 0
      envelopeInertiaVelocity = 0
      if (opening) revealLetter()
      progressive = false
      paper?.classList.remove('is-progressive')
      host.querySelector('[data-progressive-toggle]')?.setAttribute('aria-pressed', 'false')
      if (isApproved && revealStatus) revealStatus.textContent = 'All supplied letter text is visible.'
    }
  }
  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const unsubscribeMotion = motionQuery?.addEventListener ? () => motionQuery.removeEventListener('change', onSystemMotionChange) : null
  const unsubscribeAudio = audioManager?.subscribe(updateVoiceState) || (() => {})
  host.classList.toggle('is-reduced-motion', reduced)
  host.addEventListener('click', onHostClick)
  envelope?.addEventListener('pointerdown', onEnvelopePointerDown)
  envelope?.addEventListener('pointermove', onEnvelopePointerMove)
  envelope?.addEventListener('pointerup', onEnvelopePointerUp)
  envelope?.addEventListener('pointercancel', onEnvelopePointerUp)
  envelope?.addEventListener('keydown', onEnvelopeKeyDown)
  window.addEventListener('eternally-ily:reduced-motion', onMotionChange)
  motionQuery?.addEventListener?.('change', onSystemMotionChange)
  updateVoiceState()

  return () => {
    disposed = true
    clearOpeningTimers()
    cancelAnimationFrame(envelopeInertiaFrame)
    unsubscribeAudio()
    unsubscribeMotion?.()
    host.removeEventListener('click', onHostClick)
    envelope?.removeEventListener('pointerdown', onEnvelopePointerDown)
    envelope?.removeEventListener('pointermove', onEnvelopePointerMove)
    envelope?.removeEventListener('pointerup', onEnvelopePointerUp)
    envelope?.removeEventListener('pointercancel', onEnvelopePointerUp)
    envelope?.removeEventListener('keydown', onEnvelopeKeyDown)
    window.removeEventListener('eternally-ily:reduced-motion', onMotionChange)
  }
}

function normalizeLetter(data) {
  const textList = (value) => Array.isArray(value) ? value.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean) : []
  const clean = (value) => typeof value === 'string' ? value.trim() : ''
  return {
    contentStatus: data?.contentStatus === 'approved' ? 'approved' : 'placeholder',
    recipient: clean(data?.recipient) || 'Nindyazasha',
    preferredName: clean(data?.preferredName) || 'Zasha',
    title: clean(data?.title) || "And, if there's one last thing...",
    roomDescription: clean(data?.roomDescription) || 'A little writing room at the quiet end of the universe.',
    supportingCopy: clean(data?.supportingCopy),
    opening: clean(data?.opening),
    paragraphs: textList(data?.paragraphs),
    closing: clean(data?.closing),
    signature: clean(data?.signature) || 'Syauqi',
    voiceNoteId: clean(data?.voiceNoteId),
    finalNote: clean(data?.finalNote),
    finalSignature: clean(data?.finalSignature)
  }
}

function escapeHtml(value = '') { return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[character])) }
function escapeAttribute(value = '') { return escapeHtml(value) }
