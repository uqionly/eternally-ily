import archiveData from '../data/constellations.json'

const palette = ['#DCE5F2', '#A99ACB', '#C98FA5', '#B8C6DD', '#F4EEDF']
const waitingStarLayout = [[0.27, 0.3], [0.68, 0.27], [0.39, 0.53], [0.76, 0.62], [0.24, 0.77]]

export async function mountConstellationArchive(host, { reducedMotion = false } = {}) {
  const entries = validateEntries(archiveData.entries)
  let activeFilter = 'all'
  let query = ''
  let selectedId = null
  let selectedWaitingId = null
  let hoveredId = null
  let reduced = Boolean(reducedMotion)
  let disposed = false
  let animationFrame = 0
  let drawFrame = 0
  let detailFrame = 0
  let animationRunning = false
  let lastFrame = 0
  let resizeObserver = null
  let canvasContext = null
  let mapCanvas = null
  let mapSize = { width: 1, height: 1, ratio: 1 }
  let nodes = []
  let waitingNodes = []
  let backgroundStars = []
  let renderQueued = false
  let panGesture = null
  const mapTransform = { x: 0, y: 0, zoom: 1 }

  const categories = [...new Set(entries.map((entry) => entry.category).filter(Boolean))]
  host.innerHTML = `<section class="constellation-archive" aria-labelledby="constellation-title">
    <div class="archive-atmosphere" aria-hidden="true"></div>
    <a class="back-link constellation-archive__back" href="#/observatory"><span aria-hidden="true">←</span> <span>Return to the Observatory</span></a>
    <header class="constellation-archive__intro"><p class="kicker">04 <span>/</span> A SKY FULL OF KEPT FRAGMENTS</p><h1 id="constellation-title">The Constellation Archive</h1><p class="constellation-archive__tagline">A few thoughts among the stars.</p><p class="constellation-archive__supporting">Not everything needs a special occasion to be worth remembering. Take your time finding the little things.</p></header>
    <div class="archive-layout">
      <section class="archive-atlas" aria-label="Constellation map">
        <div class="archive-atlas__frame" aria-hidden="true"><span></span><span></span><i></i><i></i></div>
        <canvas class="archive-atlas__canvas" data-archive-map role="application" tabindex="0" aria-label="Interactive star atlas. Drag empty space to pan, use the wheel or zoom controls to zoom. Select a star to inspect it."></canvas>
        <div class="archive-atlas__coordinates" aria-hidden="true"><span>CELESTIAL INDEX</span><span>${String(entries.length).padStart(2, '0')} FRAGMENTS</span></div>
        <p class="archive-atlas__hint" data-map-hint aria-live="off">${entries.length ? 'Select a star or browse the index.' : 'The sky is quiet until something is ready to be filed.'}</p>
        <div class="archive-map-controls liquid-glass" role="group" aria-label="Star map controls"><button type="button" data-map-zoom="out" aria-label="Zoom out">−</button><span data-map-zoom-label>100%</span><button type="button" data-map-zoom="in" aria-label="Zoom in">+</button><button type="button" data-map-reset>Reset map</button></div>
      </section>
      <aside class="archive-index" aria-labelledby="archive-index-title">
        <div class="archive-index__heading"><div><p class="archive-eyebrow">A CAREFULLY KEPT INDEX</p><h2 id="archive-index-title">The Archive</h2></div><span class="archive-index__count" aria-label="${entries.length} entries">${String(entries.length).padStart(2, '0')}</span></div>
        ${entries.length ? `<label class="archive-search"><span>SEARCH THE INDEX</span><input type="search" data-archive-search placeholder="Find a fragment" aria-label="Search archive entries"></label>${categories.length ? `<nav class="archive-filters" aria-label="Filter archive categories"><button type="button" class="archive-filter is-active" data-filter="all" aria-pressed="true">All</button>${categories.map((category) => `<button type="button" class="archive-filter" data-filter="${escapeAttribute(category)}" aria-pressed="false">${escapeHtml(category)}</button>`).join('')}</nav>` : ''}<div class="archive-entry-list" data-entry-list></div><section class="archive-detail liquid-glass" data-archive-detail aria-live="polite"><p class="archive-detail__placeholder"><span aria-hidden="true">✧</span><br>Select a star to open its filed fragment.</p></section>` : `<div class="archive-empty"><span class="archive-empty__seal" aria-hidden="true">✧</span><p class="archive-eyebrow">NO FRAGMENTS FILED</p><h3>The archive is still quiet.</h3><p>When there is something you want to preserve, it can find its place among the stars.</p><small>Only creator-approved entries will appear here.</small><div class="archive-empty__stars" role="group" aria-label="Unfiled stars">${Array.from({ length: 5 }, (_, index) => `<button class="liquid-glass" type="button" data-empty-star="waiting-${index + 1}" aria-pressed="false"><span aria-hidden="true">✦</span><span>Unfiled star 0${index + 1}</span></button>`).join('')}</div><p class="archive-empty__detail" data-empty-detail aria-live="polite">Choose a star to see its empty state. These points do not represent memories or relationships.</p></div>`}
      </aside>
    </div>
    <p class="constellation-archive__colophon">A SKY FOR WHAT WE CHOOSE TO KEEP <span>·</span> ETERNALLY ILY</p>
  </section>`

  mapCanvas = host.querySelector('[data-archive-map]')
  canvasContext = mapCanvas?.getContext('2d')
  if (!canvasContext) {
    mapCanvas?.setAttribute('hidden', '')
    host.querySelector('.archive-atlas')?.classList.add('is-css-fallback')
  }
  const index = host.querySelector('[data-entry-list]')
  const detail = host.querySelector('[data-archive-detail]')
  const mapHint = host.querySelector('[data-map-hint]')
  const zoomLabel = host.querySelector('[data-map-zoom-label]')
  const emptyDetail = host.querySelector('[data-empty-detail]')

  const visibleEntries = () => entries.filter((entry) => {
    const matchesCategory = activeFilter === 'all' || entry.category === activeFilter
    const value = `${entry.title} ${entry.description} ${entry.category || ''}`.toLocaleLowerCase()
    return matchesCategory && value.includes(query)
  })

  const paintIndex = () => {
    if (!index) return
    const filtered = visibleEntries()
    index.innerHTML = filtered.length ? filtered.map((entry) => `<button type="button" class="archive-entry ${entry.id === selectedId ? 'is-selected' : ''}" data-entry-id="${escapeAttribute(entry.id)}" aria-pressed="${entry.id === selectedId}"><span class="archive-entry__star" style="--entry-color:${entryColor(entry)}" aria-hidden="true">✦</span><span class="archive-entry__copy"><small>${entry.category ? escapeHtml(entry.category) : 'UNSORTED FRAGMENT'}${entry.date ? ` <span>·</span> ${formatDate(entry.date)}` : ''}</small><strong>${escapeHtml(entry.title)}</strong></span><span class="archive-entry__arrow" aria-hidden="true">↗</span></button>`).join('') : `<p class="archive-index__empty">No entries match this filter.</p>`
  }

  const selectEntry = (entryId) => {
    const entry = entries.find((item) => item.id === entryId)
    if (!entry) return
    selectedId = entry.id
    selectedWaitingId = null
    mapHint.textContent = entry.constellationId ? `Filed within ${entry.constellationId}.` : `Selected: ${entry.title}.`
    paintIndex()
    if (detail) {
      detail.classList.add('is-changing')
      detail.innerHTML = `<p class="archive-eyebrow">${entry.category ? escapeHtml(entry.category) : 'ARCHIVE FRAGMENT'}</p><h3>${escapeHtml(entry.title)}</h3>${entry.date ? `<time datetime="${entry.date}">${formatDate(entry.date)}</time>` : ''}<p>${escapeHtml(entry.description)}</p>`
      if (!reduced) {
        cancelAnimationFrame(detailFrame)
        detailFrame = requestAnimationFrame(() => detail.classList.remove('is-changing'))
      } else detail.classList.remove('is-changing')
    }
    scheduleDraw()
  }

  const selectWaitingStar = (starId) => {
    if (!waitingNodes.some((node) => node.id === starId)) return
    selectedWaitingId = starId
    selectedId = null
    mapHint.textContent = 'Selected an unfiled star. No entry is attached.'
    if (emptyDetail) emptyDetail.textContent = 'This is an unfiled point. It does not represent a memory or relationship; no fragment has been approved for it.'
    host.querySelectorAll('[data-empty-star]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.emptyStar === starId)))
    scheduleDraw()
  }

  const pointerPosition = (event) => {
    const rect = mapCanvas.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }
  const mapPoint = (point) => ({
    x: mapSize.width / 2 + (point.x - mapSize.width / 2 - mapTransform.x) / mapTransform.zoom,
    y: mapSize.height / 2 + (point.y - mapSize.height / 2 - mapTransform.y) / mapTransform.zoom
  })
  const findNode = (point) => nodes.find((node) => Math.hypot(node.x - point.x, node.y - point.y) < Math.max(14, 18 * mapSize.ratio))
  const findWaitingNode = (point) => waitingNodes.find((node) => Math.hypot(node.x - point.x, node.y - point.y) < Math.max(18, 24 / mapTransform.zoom))
  const onPointerMove = (event) => {
    if (!mapCanvas) return
    if (panGesture?.pointerId === event.pointerId) {
      const deltaX = event.clientX - panGesture.startX
      const deltaY = event.clientY - panGesture.startY
      if (Math.abs(deltaX) + Math.abs(deltaY) > 2) panGesture.moved = true
      mapTransform.x = panGesture.originX + deltaX
      mapTransform.y = panGesture.originY + deltaY
      clampMapPan()
      scheduleDraw()
      mapCanvas.style.cursor = 'grabbing'
      return
    }
    if (reduced) return
    const point = mapPoint(pointerPosition(event))
    const node = entries.length ? findNode(point) : findWaitingNode(point)
    const resolvedId = node?.entry?.id || node?.id || null
    if (resolvedId !== hoveredId) {
      hoveredId = resolvedId
      mapCanvas.style.cursor = hoveredId ? 'pointer' : 'default'
      scheduleDraw()
    }
  }
  const onPointerLeave = () => {
    if (panGesture) return
    hoveredId = null
    if (mapCanvas) mapCanvas.style.cursor = 'default'
    scheduleDraw()
  }
  const onPointerDown = (event) => {
    if (!mapCanvas || (event.button !== 0 && event.pointerType !== 'touch')) return
    const point = mapPoint(pointerPosition(event))
    const node = entries.length ? findNode(point) : findWaitingNode(point)
    if (node?.entry) { selectEntry(node.entry.id); return }
    if (node?.id) { selectWaitingStar(node.id); return }
    panGesture = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, originX: mapTransform.x, originY: mapTransform.y, moved: false }
    mapCanvas.setPointerCapture?.(event.pointerId)
    mapCanvas.style.cursor = 'grabbing'
  }
  const onPointerUp = (event) => {
    if (panGesture?.pointerId !== event.pointerId) return
    panGesture = null
    if (mapCanvas) mapCanvas.style.cursor = hoveredId ? 'pointer' : 'grab'
  }
  const changeZoom = (factor, anchor = { x: mapSize.width / 2, y: mapSize.height / 2 }) => {
    const oldZoom = mapTransform.zoom
    const nextZoom = Math.max(0.72, Math.min(1.85, oldZoom * factor))
    const worldX = mapSize.width / 2 + (anchor.x - mapSize.width / 2 - mapTransform.x) / oldZoom
    const worldY = mapSize.height / 2 + (anchor.y - mapSize.height / 2 - mapTransform.y) / oldZoom
    mapTransform.zoom = nextZoom
    mapTransform.x = anchor.x - mapSize.width / 2 - (worldX - mapSize.width / 2) * nextZoom
    mapTransform.y = anchor.y - mapSize.height / 2 - (worldY - mapSize.height / 2) * nextZoom
    clampMapPan()
    if (zoomLabel) zoomLabel.textContent = `${Math.round(nextZoom * 100)}%`
    scheduleDraw()
  }
  const clampMapPan = () => {
    mapTransform.x = Math.max(-mapSize.width * 0.43, Math.min(mapSize.width * 0.43, mapTransform.x))
    mapTransform.y = Math.max(-mapSize.height * 0.43, Math.min(mapSize.height * 0.43, mapTransform.y))
  }
  const onWheel = (event) => {
    event.preventDefault()
    const rect = mapCanvas.getBoundingClientRect()
    changeZoom(event.deltaY < 0 ? 1.12 : 0.89, { x: event.clientX - rect.left, y: event.clientY - rect.top })
  }
  const onHostClick = (event) => {
    const zoomButton = event.target.closest('[data-map-zoom]')
    if (zoomButton) { changeZoom(zoomButton.dataset.mapZoom === 'in' ? 1.18 : 0.85); return }
    if (event.target.closest('[data-map-reset]')) {
      mapTransform.x = 0
      mapTransform.y = 0
      mapTransform.zoom = 1
      if (zoomLabel) zoomLabel.textContent = '100%'
      scheduleDraw()
      return
    }
    const waitingStar = event.target.closest('[data-empty-star]')
    if (waitingStar) { selectWaitingStar(waitingStar.dataset.emptyStar); return }
    const entryButton = event.target.closest('[data-entry-id]')
    if (entryButton) { selectEntry(entryButton.dataset.entryId); return }
    const filterButton = event.target.closest('[data-filter]')
    if (filterButton) {
      activeFilter = filterButton.dataset.filter
      host.querySelectorAll('[data-filter]').forEach((button) => {
        const active = button === filterButton
        button.classList.toggle('is-active', active)
        button.setAttribute('aria-pressed', String(active))
      })
      paintIndex()
    }
  }
  const onSearch = (event) => { query = event.currentTarget.value.trim().toLocaleLowerCase(); paintIndex() }

  function resize() {
    if (!mapCanvas) return
    const rect = mapCanvas.getBoundingClientRect()
    mapSize.width = Math.max(rect.width, 1)
    mapSize.height = Math.max(rect.height, 1)
    waitingNodes = entries.length ? [] : createWaitingNodes(mapSize.width, mapSize.height)
    nodes = arrangeEntries(entries, mapSize.width, mapSize.height)
    clampMapPan()
    if (!canvasContext) return
    mapSize.ratio = Math.min(window.devicePixelRatio || 1, 1.5)
    mapCanvas.width = Math.round(mapSize.width * mapSize.ratio)
    mapCanvas.height = Math.round(mapSize.height * mapSize.ratio)
    canvasContext.setTransform(mapSize.ratio, 0, 0, mapSize.ratio, 0, 0)
    backgroundStars = createBackgroundStars(mapSize.width, mapSize.height)
    renderAtlas(performance.now())
  }

  function scheduleDraw() {
    if (!canvasContext || renderQueued) return
    renderQueued = true
    drawFrame = requestAnimationFrame((time) => { renderQueued = false; if (!disposed) renderAtlas(time) })
  }

  function renderAtlas(time) {
    if (!canvasContext || !mapSize.width || disposed) return
    const { width, height } = mapSize
    canvasContext.clearRect(0, 0, width, height)
    drawAtlas(canvasContext, width, height, backgroundStars, nodes, waitingNodes, entries, selectedId, selectedWaitingId, hoveredId, mapTransform, time, reduced)
  }

  function animate(time) {
    if (disposed || reduced) { animationRunning = false; return }
    if (time - lastFrame >= 1000 / 24) {
      lastFrame = time
      renderAtlas(time)
    }
    animationFrame = requestAnimationFrame(animate)
  }

  function startAnimation() {
    if (disposed || reduced || animationRunning || !canvasContext) return
    animationRunning = true
    animationFrame = requestAnimationFrame(animate)
  }

  const onMotionChange = (event) => {
    reduced = Boolean(event.detail?.reduced)
    cancelAnimationFrame(animationFrame)
    animationRunning = false
    if (reduced) renderAtlas(performance.now())
    else startAnimation()
    host.classList.toggle('is-reduced-motion', reduced)
  }
  host.classList.toggle('is-reduced-motion', reduced)
  window.addEventListener('eternally-ily:reduced-motion', onMotionChange)
  host.addEventListener('click', onHostClick)
  host.querySelector('[data-archive-search]')?.addEventListener('input', onSearch)
  mapCanvas?.addEventListener('pointermove', onPointerMove)
  mapCanvas?.addEventListener('pointerleave', onPointerLeave)
  mapCanvas?.addEventListener('pointerdown', onPointerDown)
  mapCanvas?.addEventListener('pointerup', onPointerUp)
  mapCanvas?.addEventListener('pointercancel', onPointerUp)
  mapCanvas?.addEventListener('wheel', onWheel, { passive: false })
  if (mapCanvas) mapCanvas.style.cursor = 'grab'
  resizeObserver = typeof ResizeObserver === 'function' && mapCanvas ? new ResizeObserver(resize) : null
  if (mapCanvas) resizeObserver?.observe(mapCanvas)
  window.addEventListener('resize', resize)
  paintIndex()
  resize()
  if (!reduced) startAnimation()

  return () => {
    disposed = true
    cancelAnimationFrame(animationFrame)
    cancelAnimationFrame(drawFrame)
    cancelAnimationFrame(detailFrame)
    resizeObserver?.disconnect()
    window.removeEventListener('resize', resize)
    window.removeEventListener('eternally-ily:reduced-motion', onMotionChange)
    host.removeEventListener('click', onHostClick)
    host.querySelector('[data-archive-search]')?.removeEventListener('input', onSearch)
    mapCanvas?.removeEventListener('pointermove', onPointerMove)
    mapCanvas?.removeEventListener('pointerleave', onPointerLeave)
    mapCanvas?.removeEventListener('pointerdown', onPointerDown)
    mapCanvas?.removeEventListener('pointerup', onPointerUp)
    mapCanvas?.removeEventListener('pointercancel', onPointerUp)
    mapCanvas?.removeEventListener('wheel', onWheel)
    mapCanvas?.replaceWith()
  }
}

function validateEntries(rawEntries) {
  if (!Array.isArray(rawEntries)) return []
  const seen = new Set()
  const valid = rawEntries.flatMap((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return []
    if (typeof entry.id !== 'string' || !entry.id.trim() || seen.has(entry.id)) return []
    if (typeof entry.title !== 'string' || !entry.title.trim() || typeof entry.description !== 'string') return []
    const date = validDate(entry.date) ? entry.date : null
    const category = typeof entry.category === 'string' && entry.category.trim() ? entry.category.trim() : null
    const constellationId = typeof entry.constellationId === 'string' && entry.constellationId.trim() ? entry.constellationId.trim() : null
    seen.add(entry.id)
    return [{ id: entry.id.trim(), title: entry.title.trim(), description: entry.description.trim(), category, date, constellationId, relatedEntryIds: Array.isArray(entry.relatedEntryIds) ? entry.relatedEntryIds.filter((id) => typeof id === 'string') : [] }]
  })
  const ids = new Set(valid.map((entry) => entry.id))
  return valid.map((entry) => ({ ...entry, relatedEntryIds: [...new Set(entry.relatedEntryIds)].filter((id) => ids.has(id) && id !== entry.id) }))
}

function arrangeEntries(entries, width, height) {
  const groups = new Map()
  entries.forEach((entry) => {
    const key = entry.constellationId || `single:${entry.id}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(entry)
  })
  const result = []
  let groupIndex = 0
  for (const group of groups.values()) {
    const angle = -Math.PI / 2 + (Math.PI * 2 * groupIndex) / Math.max(groups.size, 1)
    const clusterRadius = groups.size === 1 ? 0 : Math.min(width, height) * 0.24
    const centerX = width * 0.5 + Math.cos(angle) * clusterRadius
    const centerY = height * 0.5 + Math.sin(angle) * clusterRadius * 0.7
    group.forEach((entry, index) => {
      const localAngle = -Math.PI / 2 + (Math.PI * 2 * index) / Math.max(group.length, 1)
      const spread = group.length === 1 ? 0 : Math.min(width, height) * (group.length > 6 ? 0.13 : 0.09)
      result.push({ entry, x: centerX + Math.cos(localAngle) * spread, y: centerY + Math.sin(localAngle) * spread, color: entryColor(entry) })
    })
    groupIndex += 1
  }
  return result
}

function createWaitingNodes(width, height) {
  return waitingStarLayout.map(([x, y], index) => ({ id: `waiting-${index + 1}`, x: width * x, y: height * y, color: palette[index % palette.length] }))
}

function createBackgroundStars(width, height) {
  const count = Math.min(190, Math.floor((width * height) / 4300))
  return Array.from({ length: count }, (_, index) => {
    const seed = hash(`archive-dust-${index}`)
    return { x: ((seed % 10007) / 10007) * width, y: ((hash(`archive-y-${index}`) % 10009) / 10009) * height, radius: 0.45 + ((seed >>> 5) % 100) / 170, phase: (seed % 628) / 100 }
  })
}

function drawAtlas(context, width, height, stars, nodes, waitingNodes, entries, selectedId, selectedWaitingId, hoveredId, transform, time, reduced) {
  const centerX = width * 0.5
  const centerY = height * 0.5
  const minDimension = Math.min(width, height)
  const pulse = reduced ? 0.18 : 0.12 + Math.sin(time * 0.0006) * 0.025
  const haze = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, minDimension * 0.52)
  haze.addColorStop(0, 'rgba(169,154,203,0.11)')
  haze.addColorStop(0.5, 'rgba(37,54,83,0.09)')
  haze.addColorStop(1, 'rgba(8,11,24,0)')
  context.fillStyle = haze
  context.fillRect(0, 0, width, height)

  stars.forEach((star) => {
    const twinkle = reduced ? 0.45 : 0.28 + (Math.sin(time * 0.0009 + star.phase) + 1) * 0.19
    context.beginPath()
    context.fillStyle = `rgba(220,229,242,${twinkle})`
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
    context.fill()
  })

  context.save()
  context.translate(transform.x, transform.y)
  context.translate(centerX, centerY)
  context.scale(transform.zoom, transform.zoom)
  context.translate(-centerX, -centerY)

  context.save()
  context.translate(centerX, centerY)
  context.strokeStyle = 'rgba(220,229,242,0.09)'
  context.lineWidth = 0.65
  for (const factor of [0.23, 0.36, 0.49]) {
    context.beginPath()
    context.ellipse(0, 0, minDimension * factor, minDimension * factor * 0.68, -0.28, 0, Math.PI * 2)
    context.stroke()
  }
  context.strokeStyle = 'rgba(169,154,203,0.08)'
  context.beginPath()
  context.moveTo(-minDimension * 0.42, 0)
  context.lineTo(minDimension * 0.42, 0)
  context.moveTo(0, -minDimension * 0.37)
  context.lineTo(0, minDimension * 0.37)
  context.stroke()
  context.restore()

  const byId = new Map(nodes.map((node) => [node.entry.id, node]))
  const drawnRelations = new Set()
  context.lineWidth = 1
  nodes.forEach((node) => {
    node.entry.relatedEntryIds.forEach((relatedId) => {
      const related = byId.get(relatedId)
      const relationKey = [node.entry.id, relatedId].sort().join('\u0000')
      if (!related || drawnRelations.has(relationKey)) return
      drawnRelations.add(relationKey)
      const linked = node.entry.id === selectedId || relatedId === selectedId || node.entry.id === hoveredId || relatedId === hoveredId
      context.beginPath()
      context.strokeStyle = linked ? 'rgba(220,229,242,0.6)' : 'rgba(169,154,203,0.25)'
      context.moveTo(node.x, node.y)
      context.lineTo(related.x, related.y)
      context.stroke()
    })
  })
  nodes.forEach((node) => {
    const active = node.entry.id === selectedId || node.entry.id === hoveredId
    const glowRadius = active ? 22 : 13
    const glow = context.createRadialGradient(node.x, node.y, 0, node.x, node.y, glowRadius)
    glow.addColorStop(0, `${node.color}${active ? '66' : '30'}`)
    glow.addColorStop(1, `${node.color}00`)
    context.fillStyle = glow
    context.beginPath()
    context.arc(node.x, node.y, glowRadius, 0, Math.PI * 2)
    context.fill()
    context.beginPath()
    context.fillStyle = node.color
    context.arc(node.x, node.y, active ? 3.5 + pulse : 2.2, 0, Math.PI * 2)
    context.fill()
    if (active) {
      context.beginPath()
      context.strokeStyle = 'rgba(220,229,242,0.7)'
      context.lineWidth = 0.75
      context.arc(node.x, node.y, 8 + pulse * 6, 0, Math.PI * 2)
      context.stroke()
    }
  })

  waitingNodes.forEach((node) => {
    const active = node.id === selectedWaitingId || node.id === hoveredId
    const radius = active ? 5.2 : 3.2
    const glow = context.createRadialGradient(node.x, node.y, 0, node.x, node.y, active ? 25 : 18)
    glow.addColorStop(0, `${node.color}${active ? '77' : '46'}`)
    glow.addColorStop(1, `${node.color}00`)
    context.fillStyle = glow
    context.beginPath()
    context.arc(node.x, node.y, active ? 25 : 18, 0, Math.PI * 2)
    context.fill()
    context.beginPath()
    context.fillStyle = node.color
    context.moveTo(node.x, node.y - radius * 1.65)
    context.lineTo(node.x + radius * 0.44, node.y - radius * 0.44)
    context.lineTo(node.x + radius * 1.65, node.y)
    context.lineTo(node.x + radius * 0.44, node.y + radius * 0.44)
    context.lineTo(node.x, node.y + radius * 1.65)
    context.lineTo(node.x - radius * 0.44, node.y + radius * 0.44)
    context.lineTo(node.x - radius * 1.65, node.y)
    context.lineTo(node.x - radius * 0.44, node.y - radius * 0.44)
    context.closePath()
    context.fill()
    if (active) {
      context.beginPath()
      context.strokeStyle = 'rgba(220,229,242,0.74)'
      context.lineWidth = 0.8
      context.arc(node.x, node.y, 11 + pulse * 5, 0, Math.PI * 2)
      context.stroke()
    }
  })
  context.restore()
}

function entryColor(entry) { return palette[hash(entry.category || entry.id) % palette.length] }
function hash(value) { let result = 2166136261; for (let index = 0; index < value.length; index += 1) result = Math.imul(result ^ value.charCodeAt(index), 16777619); return result >>> 0 }
function validDate(date) { if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false; const parsed = new Date(`${date}T00:00:00Z`); return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date }
function formatDate(date) { return new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`)) }
function escapeHtml(value = '') { return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[character])) }
function escapeAttribute(value = '') { return escapeHtml(value) }
