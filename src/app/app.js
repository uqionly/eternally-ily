import { createStore } from './state.js'
import { createRouter } from './router.js'
import { rooms, roomById } from '../data/world.js'
import { createSceneManager } from '../world/scene-manager.js'
import { audioManager } from '../audio/audio-manager.js'
import { bindMiniPlayer, renderMiniPlayer } from '../modules/mini-player.js'
import { landingAmpersandPath } from '../data/landing-title.js'

const escapeHtml = (value) => value.replace(/[&<>\'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[char]))

export function createApp(root) {
  const store = createStore()
  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const getReducedMotion = () => Boolean(store.getState().preferences.reducedMotion || motionQuery?.matches)
  const syncMotionPreference = () => {
    const reduced = getReducedMotion()
    document.documentElement.classList.toggle('reduced-motion', reduced)
    window.dispatchEvent(new CustomEvent('eternally-ily:reduced-motion', { detail: { reduced } }))
  }
  document.documentElement.classList.toggle('reduced-motion', getReducedMotion())
  motionQuery?.addEventListener?.('change', syncMotionPreference)
  audioManager.setVolume(store.getState().audio.volume)
  let observatoryActive = false
  let sceneManager = null
  let roomCleanup = null
  let routeGeneration = 0
  let sceneTransitionTimer = 0
  let headingSettleTimer = 0
  let welcomeCleanup = null
  let miniTrackId = null
  const router = createRouter({ onRoute: renderRoute, isValidRoute: (roomId) => Boolean(roomById(roomId)) })

  function shell(content, roomId = 'observatory', variant = '') {
    const state = store.getState()
    return `<div class="world-shell${variant ? ` world-shell--${variant}` : ''}" data-room="${roomId}">
      <div class="grain" aria-hidden="true"></div><div class="stars stars--one" aria-hidden="true"></div><div class="stars stars--two" aria-hidden="true"></div>
      <header class="topbar"><a class="wordmark" href="#/observatory" aria-label="Return to the Night Observatory"><svg class="wordmark__mark" viewBox="0 0 44 44" aria-hidden="true" focusable="false"><ellipse class="wordmark__orbit wordmark__orbit--one" cx="22" cy="22" rx="18" ry="7"/><ellipse class="wordmark__orbit wordmark__orbit--two" cx="22" cy="22" rx="18" ry="7"/><circle class="wordmark__core" cx="22" cy="22" r="10"/><text class="wordmark__initial" x="22" y="27" text-anchor="middle">S</text><circle class="wordmark__satellite" cx="36" cy="12" r="2"/></svg><span>eternally <em>ily</em></span></a><div class="topbar__meta"><span class="status-dot"></span><span>${state.visitedRooms.length - 1} rooms visited</span>${roomId === 'observatory' && observatoryActive ? '<button class="profile-emblem" type="button" data-action="welcome" aria-label="Return to the opening page"><svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><ellipse class="profile-emblem__orbit profile-emblem__orbit--one" cx="24" cy="24" rx="18" ry="8" transform="rotate(-36 24 24)"/><ellipse class="profile-emblem__orbit profile-emblem__orbit--two" cx="24" cy="24" rx="18" ry="8" transform="rotate(36 24 24)"/><circle class="profile-emblem__core" cx="24" cy="24" r="11"/><text class="profile-emblem__initial" x="24" y="29" text-anchor="middle">S</text><path class="profile-emblem__star" d="M38 8v8m-4-4h8"/><text class="profile-emblem__z" x="7" y="12">Z</text></svg></button>' : ''}<button class="icon-button" data-action="toggle-motion" aria-label="Toggle reduced motion">◌</button></div></header>
      <main>${content}</main><aside class="mini-player" data-mini-player aria-live="polite">${renderMiniPlayer(audioManager)}</aside>
      <footer class="footer"><span>SYAUQI / 2026</span><span class="footer__line"></span><span>a universe, made with love.</span></footer>
    </div>`
  }

  function renderWelcome() {
    return shell(`<section class="welcome" aria-labelledby="welcome-title">
      <img class="welcome__background" src="${import.meta.env.BASE_URL}assets/images/first-page-seaside.jpeg" alt="Illustrated night scene beside the ocean, with one character offering a sparkler to another." fetchpriority="high" decoding="async">
      <div class="welcome-atmosphere" aria-hidden="true">
        <span class="welcome-atmosphere__nebula welcome-atmosphere__nebula--one"></span>
        <span class="welcome-atmosphere__nebula welcome-atmosphere__nebula--two"></span>
        <span class="welcome-atmosphere__nebula welcome-atmosphere__nebula--three"></span>
        <span class="welcome-atmosphere__ray welcome-atmosphere__ray--one"></span>
        <span class="welcome-atmosphere__ray welcome-atmosphere__ray--two"></span>
        <span class="welcome-atmosphere__particles"></span>
        <span class="welcome-atmosphere__dust"></span>
        <span class="welcome-atmosphere__arc"></span>
      </div>
      <div class="welcome__content">
        <div class="welcome__title-wrap">
          <h1 class="welcome__title" id="welcome-title">
            <span class="welcome__name welcome__name--first" data-title-line="first">NINDYAZASHA</span>
            <span class="welcome__ampersand" data-title-ampersand>
              <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
                <defs>
                  <linearGradient id="welcome-ampersand-metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FBFDFF"/><stop offset=".34" stop-color="#CAD9EE"/><stop offset=".68" stop-color="#758BAA"/><stop offset="1" stop-color="#E7F0FC"/></linearGradient>
                  <filter id="welcome-ampersand-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                </defs>
                <ellipse class="welcome__ampersand-orbit" cx="50" cy="50" rx="43" ry="17" transform="rotate(-28 50 50)"/>
                <path class="welcome__ampersand-glyph" d="${landingAmpersandPath}"/>
                <path class="welcome__ampersand-star" d="M83 10v9m-4.5-4.5h9"/>
                <circle class="welcome__ampersand-star-core" cx="83" cy="14.5" r="1.4"/>
              </svg>
              <span class="visually-hidden">&amp;</span>
            </span>
            <span class="welcome__name welcome__name--second" data-title-line="second">SYAUQI ABID</span>
            <span class="welcome__archive" data-title-archive>ARCHIVE</span>
          </h1>
          <div class="welcome-title-stage" data-landing-title aria-hidden="true"></div>
        </div>
        <p class="welcome__copy" data-welcome-copy>A collection of songs, thoughts, and little things I wanted you to have.</p>
        <button class="enter-button" data-action="enter"><span>ENTER THE ARCHIVE</span><span class="enter-button__arrow" aria-hidden="true">↗</span></button>
      </div>
    </section>`, 'observatory', 'welcome')
  }

  function renderObservatory() {
    return shell(`<section class="observatory-3d" aria-labelledby="observatory-title">
      <div class="scene-heading"><p class="kicker">ETERNALLY ILY <span>/</span> THE NIGHT OBSERVATORY</p><h1 id="observatory-title">The Grand Observatory</h1><p class="scene-copy">Take your time here, Zasha. I left a few little places for you to explore.</p></div>
      <div class="scene-location">NIGHT OBSERVATORY <span>/</span> YOU ARE HERE</div><div class="observatory-viewport" data-observatory-canvas><div class="portal-overlay" data-portal-overlay></div><div class="scene-hint">move to look around <span>·</span> select a doorway to enter</div></div>
    </section>`)
  }

  function renderRoom(roomId) {
    const room = roomById(roomId)
    if (!room) return renderObservatory()
    if (roomId === 'listening-room') return shell(`<section class="listening-room-host" data-listening-room aria-busy="true"><div class="listening-room-loading">Opening the listening room…</div></section>`, roomId)
    if (roomId === 'echo-chamber') return shell(`<section class="echo-chamber-host" data-echo-chamber aria-busy="true"><div class="echo-loading">Opening the Echo Chamber…</div></section>`, roomId)
    if (roomId === 'memory-garden') return shell(`<section class="memory-garden-host" data-memory-garden aria-busy="true"><div class="memory-garden-loading">Opening the Memory Garden…</div></section>`, roomId)
    if (roomId === 'constellation-archive') return shell(`<section class="constellation-archive-host" data-constellation-archive aria-busy="true"><div class="constellation-archive-loading">Unfolding the Constellation Archive…</div></section>`, roomId)
    if (roomId === 'little-things') return shell(`<section class="little-things-host" data-little-things aria-busy="true"><div class="little-things-loading">Opening The Little Things…</div></section>`, roomId)
    if (roomId === 'last-page') return shell(`<section class="last-page-host" data-last-page aria-busy="true"><div class="last-page-loading">Preparing your letter…</div></section>`, roomId)
    return shell(`<section class="room-page" aria-labelledby="room-title"><a class="back-link" href="#/observatory">← <span>Return to the Observatory</span></a><div class="room-page__content"><p class="kicker">${room.number} <span>/</span> ${escapeHtml(room.eyebrow)}</p><div class="room-symbol">${room.icon}</div><h1 id="room-title">${escapeHtml(room.title)}</h1><p class="room-page__description">${escapeHtml(room.description)}</p><div class="placeholder-panel"><span class="placeholder-panel__label">PHASE 1 FOUNDATION</span><p>This room is ready for its environment.<br><i>Its real contents will be added next.</i></p></div><a class="text-link" href="#/observatory">Return to the Observatory <span>↗</span></a></div></section>`, roomId)
  }

  function renderRoute(roomId) {
    const generation = ++routeGeneration
    window.clearTimeout(sceneTransitionTimer)
    window.clearTimeout(headingSettleTimer)
    sceneTransitionTimer = 0
    headingSettleTimer = 0
    welcomeCleanup?.()
    welcomeCleanup = null
    const safeRoomId = roomById(roomId)?.id || 'observatory'
    sceneManager?.dispose()
    sceneManager = null
    roomCleanup?.()
    roomCleanup = null
    window.scrollTo(0, 0)
    if (safeRoomId !== 'observatory') {
      observatoryActive = true
      store.enterRoom(safeRoomId)
    }
    const pageLabel = safeRoomId === 'observatory'
      ? observatoryActive ? 'The Grand Observatory' : 'A universe, made with love.'
      : roomById(safeRoomId)?.title || 'The Night Observatory'
    document.title = `eternally ily · ${pageLabel}`
    root.innerHTML = safeRoomId === 'observatory' ? (observatoryActive ? renderObservatory() : renderWelcome()) : renderRoom(safeRoomId)
    bindEvents()
    if (safeRoomId === 'observatory' && !observatoryActive) startWelcome(generation)
    if (safeRoomId === 'observatory' && observatoryActive) startObservatory()
    if (safeRoomId === 'listening-room') loadListeningRoom(generation)
    if (safeRoomId === 'echo-chamber') loadEchoChamber(generation)
    if (safeRoomId === 'memory-garden') loadMemoryGarden(generation)
    if (safeRoomId === 'constellation-archive') loadConstellationArchive(generation)
    if (safeRoomId === 'little-things') loadLittleThings(generation)
    if (safeRoomId === 'last-page') loadLastPage(generation)
  }

  async function loadListeningRoom(generation) {
    const host = root.querySelector('[data-listening-room]')
    if (!host) return
    try {
      const { mountListeningRoom } = await import('../modules/listening-room.js')
      if (!root.contains(host)) return
      const cleanup = await mountListeningRoom(host, { audioManager, reducedMotion: getReducedMotion() })
      if (!root.contains(host) || generation !== routeGeneration) { cleanup?.(); return }
      roomCleanup = cleanup
      host.removeAttribute('aria-busy')
      focusRoomHeading(host)
    } catch {
      if (generation !== routeGeneration || !root.contains(host)) return
      host.innerHTML = '<div class="listening-room-loading" role="alert">The Listening Room could not be opened right now.</div>'
      host.removeAttribute('aria-busy')
    }
  }

  async function loadEchoChamber(generation) {
    const host = root.querySelector('[data-echo-chamber]')
    if (!host) return
    try {
      const { mountEchoChamber } = await import('../modules/echo-chamber.js')
      if (!root.contains(host)) return
      const cleanup = await mountEchoChamber(host, { audioManager, reducedMotion: getReducedMotion() })
      if (!root.contains(host) || generation !== routeGeneration) { cleanup?.(); return }
      roomCleanup = cleanup
      host.removeAttribute('aria-busy')
      focusRoomHeading(host)
    } catch {
      if (generation !== routeGeneration || !root.contains(host)) return
      host.innerHTML = '<div class="echo-loading" role="alert">The Echo Chamber could not be opened right now.</div>'
      host.removeAttribute('aria-busy')
    }
  }

  async function loadMemoryGarden(generation) {
    const host = root.querySelector('[data-memory-garden]')
    if (!host) return
    try {
      const { mountMemoryGarden } = await import('../modules/memory-garden.js')
      if (!root.contains(host)) return
      const cleanup = await mountMemoryGarden(host, { audioManager, reducedMotion: getReducedMotion(), onDiscover: (id) => store.discoverItem(id) })
      if (!root.contains(host) || generation !== routeGeneration) { cleanup?.(); return }
      roomCleanup = cleanup
      host.removeAttribute('aria-busy')
      focusRoomHeading(host)
    } catch {
      if (generation !== routeGeneration || !root.contains(host)) return
      host.innerHTML = '<div class="memory-garden-loading" role="alert">The Memory Garden could not be opened right now.</div>'
      host.removeAttribute('aria-busy')
    }
  }

  async function loadConstellationArchive(generation) {
    const host = root.querySelector('[data-constellation-archive]')
    if (!host) return
    try {
      const { mountConstellationArchive } = await import('../modules/constellation-archive.js')
      if (!root.contains(host)) return
      const cleanup = await mountConstellationArchive(host, { reducedMotion: getReducedMotion() })
      if (!root.contains(host) || generation !== routeGeneration) { cleanup?.(); return }
      roomCleanup = cleanup
      host.removeAttribute('aria-busy')
      focusRoomHeading(host)
    } catch {
      if (generation !== routeGeneration || !root.contains(host)) return
      host.innerHTML = '<div class="constellation-archive-loading" role="alert">The Constellation Archive could not be opened right now.</div>'
      host.removeAttribute('aria-busy')
    }
  }

  async function loadLittleThings(generation) {
    const host = root.querySelector('[data-little-things]')
    if (!host) return
    try {
      const { mountLittleThings } = await import('../modules/little-things.js')
      if (!root.contains(host)) return
      const cleanup = await mountLittleThings(host, { reducedMotion: getReducedMotion() })
      if (!root.contains(host) || generation !== routeGeneration) { cleanup?.(); return }
      roomCleanup = cleanup
      host.removeAttribute('aria-busy')
      focusRoomHeading(host)
    } catch {
      if (generation !== routeGeneration || !root.contains(host)) return
      host.innerHTML = '<div class="little-things-loading" role="alert">The Little Things could not be opened right now.</div>'
      host.removeAttribute('aria-busy')
    }
  }

  async function loadLastPage(generation) {
    const host = root.querySelector('[data-last-page]')
    if (!host) return
    try {
      const { mountLastPage } = await import('../modules/last-page.js')
      if (!root.contains(host)) return
      const cleanup = await mountLastPage(host, { audioManager, reducedMotion: getReducedMotion() })
      if (!root.contains(host) || generation !== routeGeneration) { cleanup?.(); return }
      roomCleanup = cleanup
      host.removeAttribute('aria-busy')
      focusRoomHeading(host)
    } catch {
      if (generation !== routeGeneration || !root.contains(host)) return
      host.innerHTML = '<div class="last-page-loading" role="alert">The Last Page could not be opened right now.</div>'
      host.removeAttribute('aria-busy')
    }
  }

  function startObservatory() {
    const mount = root.querySelector('.observatory-viewport')
    if (!mount) return
    const mobileNav = document.createElement('nav')
    mobileNav.className = 'mobile-destination-nav'
    mobileNav.setAttribute('aria-label', 'Explore the six destinations')
    mobileNav.innerHTML = rooms.map((room) => `<button type="button" data-mobile-room="${room.id}" aria-label="Open ${room.number} ${escapeHtml(room.title)}"><span>${room.number}</span><strong>${escapeHtml(room.title)}</strong></button>`).join('')
    mobileNav.addEventListener('click', (event) => {
      const button = event.target.closest('[data-mobile-room]')
      if (button) selectPortal(button.dataset.mobileRoom)
    })
    mount.appendChild(mobileNav)
    sceneManager = createSceneManager({ mount, rooms, reducedMotion: getReducedMotion(), onPortalSelect: selectPortal })
    const generation = routeGeneration
    sceneManager.start().then(() => {
      if (generation !== routeGeneration || !root.contains(mount)) return
      focusRoomHeading(mount.closest('.observatory-3d'))
      headingSettleTimer = window.setTimeout(() => {
        const heading = mount.closest('.observatory-3d')?.querySelector('.scene-heading')
        heading?.classList.add('scene-heading--settled')
        if (heading) { heading.style.opacity = '0'; heading.style.transform = 'translateY(-9px)' }
      }, 2200)
    }).catch(() => { if (generation === routeGeneration && root.contains(mount)) mount.classList.add('scene-error') })
  }

  function selectPortal(roomId, unlock) {
    root.querySelector('.world-shell')?.classList.add('is-transitioning')
    window.clearTimeout(sceneTransitionTimer)
    sceneTransitionTimer = window.setTimeout(() => { router.navigate(roomId); unlock?.() }, 420)
  }

  function startWelcome(generation) {
    const welcome = root.querySelector('.welcome')
    const titleStage = welcome?.querySelector('[data-landing-title]')
    if (!welcome || !titleStage) return

    let cancelled = false
    let revealFrame = 0
    let importTimer = 0
    let idleHandle = 0
    let titleCleanup = null
    const reducedMotion = getReducedMotion()

    const revealContent = () => {
      if (!cancelled && generation === routeGeneration && root.contains(welcome)) welcome.classList.add('welcome--revealed')
    }
    const updateParallax = (event) => {
      if (getReducedMotion() || event.pointerType === 'touch') return
      const bounds = welcome.getBoundingClientRect()
      const x = (event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5
      const y = (event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5
      welcome.style.setProperty('--landing-shift-x', `${(x * 12).toFixed(1)}px`)
      welcome.style.setProperty('--landing-shift-y', `${(y * 9).toFixed(1)}px`)
    }
    const resetParallax = () => {
      welcome.style.setProperty('--landing-shift-x', '0px')
      welcome.style.setProperty('--landing-shift-y', '0px')
    }
    const mountTitle = async () => {
      idleHandle = 0
      if (cancelled || generation !== routeGeneration || !root.contains(titleStage)) return
      if (!supportsWebGL()) return
      try {
        const { mountLandingTitle } = await import('../world/landing-title.js')
        if (cancelled || generation !== routeGeneration || !root.contains(titleStage)) return
        titleCleanup = mountLandingTitle(titleStage, { reducedMotion: getReducedMotion() })
      } catch {
        titleStage.replaceChildren()
        titleStage.parentElement?.classList.remove('welcome__title-wrap--3d')
        titleStage.dataset.titleFallback = 'true'
      }
    }

    welcome.addEventListener('pointermove', updateParallax, { passive: true })
    welcome.addEventListener('pointerleave', resetParallax, { passive: true })
    if (reducedMotion) revealContent()
    else revealFrame = window.requestAnimationFrame(() => { revealFrame = window.requestAnimationFrame(revealContent) })
    importTimer = window.setTimeout(() => {
      if ('requestIdleCallback' in window) idleHandle = window.requestIdleCallback(mountTitle, { timeout: 800 })
      else mountTitle()
    }, reducedMotion ? 0 : 180)

    welcomeCleanup = () => {
      cancelled = true
      if (revealFrame) window.cancelAnimationFrame(revealFrame)
      window.clearTimeout(importTimer)
      if (idleHandle && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleHandle)
      welcome.removeEventListener('pointermove', updateParallax)
      welcome.removeEventListener('pointerleave', resetParallax)
      titleCleanup?.()
      titleCleanup = null
    }
  }

  function supportsWebGL() {
    try {
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) || canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true })
      if (!context) return false
      context.getExtension('WEBGL_lose_context')?.loseContext()
      return true
    } catch {
      return false
    }
  }

  function enterObservatory() {
    observatoryActive = true
    renderRoute('observatory')
  }

  function returnToWelcome() {
    observatoryActive = false
    renderRoute('observatory')
  }

  function bindEvents() {
    updateMiniPlayer()
    root.querySelector('[data-action="enter"]')?.addEventListener('click', enterObservatory)
    root.querySelector('[data-action="welcome"]')?.addEventListener('click', returnToWelcome)
    root.querySelector('[data-action="toggle-motion"]')?.addEventListener('click', () => {
      const reduced = !store.getState().preferences.reducedMotion
      store.updatePreference('reducedMotion', reduced)
      syncMotionPreference()
      root.querySelector('[data-action="toggle-motion"]')?.setAttribute('aria-pressed', String(getReducedMotion()))
    })
    root.querySelector('[data-action="toggle-motion"]')?.setAttribute('aria-pressed', String(getReducedMotion()))
  }

  function updateMiniPlayer() {
    const mini = root.querySelector('[data-mini-player]')
    if (!mini) return
    const state = audioManager.getState()
    mini.classList.toggle('is-visible', Boolean(state.track))
    if (!state.track) {
      mini.innerHTML = ''
      miniTrackId = null
      return
    }
    if (miniTrackId !== state.track.id || !mini.querySelector('[data-mini-action="toggle"]')) {
      mini.innerHTML = renderMiniPlayer(audioManager)
      bindMiniPlayer(mini, audioManager)
      miniTrackId = state.track.id
      return
    }
    const toggle = mini.querySelector('[data-mini-action="toggle"]')
    toggle.textContent = state.isPlaying ? 'Ⅱ' : '▶'
    toggle.setAttribute('aria-label', `${state.isPlaying ? 'Pause' : 'Play'} ${state.track.title}`)
  }

  function focusRoomHeading(container) {
    if (!container || (root.contains(document.activeElement) && document.activeElement !== document.body)) return
    const heading = container.querySelector('h1')
    if (!heading) return
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
  }

  store.subscribe(() => { if (window.location.hash.replace(/^#\/?/, '') === 'observatory') renderRoute('observatory') })
  audioManager.subscribe(updateMiniPlayer)
  router.start()
}
