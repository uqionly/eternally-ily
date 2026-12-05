import littleThingsData from '../data/little-things.json'

const supportedForms = new Set(['paper', 'charm', 'token'])

export async function mountLittleThings(host, { reducedMotion = false } = {}) {
  const entries = validateEntries(littleThingsData.entries)
  const categories = [...new Set(entries.map((entry) => entry.category).filter(Boolean))]
  let drawerOpen = false
  let selectedEntryId = null
  let disposed = false
  let reduced = Boolean(reducedMotion)
  let revealFrame = 0

  host.innerHTML = `<section class="little-things" aria-labelledby="little-things-title">
    <div class="little-things__glints" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <a class="back-link little-things__back" href="#/observatory"><span aria-hidden="true">←</span> <span>Return to the Observatory</span></a>
    <header class="little-things__intro"><p class="kicker">05 <span>/</span> SMALL THINGS, SOFTLY KEPT</p><h1 id="little-things-title">The Little Things</h1><p class="little-things__tagline">A drawer full of little reasons to smile.</p><p class="little-things__supporting">Nothing particularly grand, just a few things I thought you'd enjoy finding.</p></header>
    <div class="little-things__room">
      <div class="little-things__shelf" aria-hidden="true"><span></span><span></span><i></i><b></b></div>
      <div class="little-things__cabinet" data-cabinet>
        <div class="little-things__cabinet-top" aria-hidden="true"><span></span><i></i></div>
        <div class="little-drawer" data-drawer>
          <div class="little-drawer__body" aria-hidden="true"></div>
          <button class="little-drawer__front" type="button" data-drawer-toggle aria-expanded="false" aria-controls="little-drawer-content" aria-label="Open the little drawer">
            <span class="little-drawer__label">A LITTLE DRAWER</span><i aria-hidden="true"></i><span class="little-drawer__knob" aria-hidden="true"></span>
          </button>
        </div>
        <div class="little-things__cabinet-base" aria-hidden="true"><i></i><i></i></div>
      </div>
      <div class="little-things__shadow" aria-hidden="true"></div>
      <p class="little-things__caption">${entries.length ? 'A place for the details that make a day feel like itself.' : 'Nothing is tucked away just yet. The drawer is ready when real little details are.'}</p>
    </div>
    <section class="little-drawer-content liquid-glass" id="little-drawer-content" data-drawer-content aria-label="Drawer contents" hidden>
      <header class="little-drawer-content__heading"><div><p class="little-eyebrow">THE LITTLE DRAWER</p><h2>${entries.length ? 'A few things, kept close.' : 'Nothing tucked away just yet.'}</h2></div><button class="little-drawer-content__close" type="button" data-drawer-close aria-label="Close the drawer contents">×</button></header>
      ${entries.length ? `${categories.length ? `<nav class="little-categories" aria-label="Filter small details"><button type="button" data-category="all" class="is-active" aria-pressed="true">All</button>${categories.map((category) => `<button type="button" data-category="${escapeAttribute(category)}" aria-pressed="false">${escapeHtml(category)}</button>`).join('')}</nav>` : ''}<div class="little-object-list" data-object-list>${renderObjectList(entries, 'all')}</div><section class="little-detail liquid-glass" data-little-detail aria-live="polite"><p>Choose one small thing to take a closer look.</p></section>` : `<div class="little-empty"><span aria-hidden="true">✧</span><p>There is room here for the little details, whenever they are ready.</p><small>Only creator-approved things will be placed in this drawer.</small></div>`}
    </section>
    <p class="little-things__footnote">NO RUSH <span>·</span> NOTHING NEEDS TO BE ADDED UNTIL IT IS REAL</p>
  </section>`

  const drawer = host.querySelector('[data-drawer]')
  const drawerButton = host.querySelector('[data-drawer-toggle]')
  const drawerContent = host.querySelector('[data-drawer-content]')
  const objectList = host.querySelector('[data-object-list]')
  const detail = host.querySelector('[data-little-detail]')

  const setDrawerOpen = (open) => {
    drawerOpen = open
    drawer.classList.toggle('is-open', open)
    drawerContent.hidden = !open
    drawerButton.setAttribute('aria-expanded', String(open))
    drawerButton.setAttribute('aria-label', open ? 'Close the little drawer' : 'Open the little drawer')
    if (open) {
      if (entries.length) drawerContent.querySelector('[data-object-id]')?.focus()
      else host.querySelector('[data-drawer-close]')?.focus()
    } else {
      selectedEntryId = null
      if (detail) detail.innerHTML = '<p>Choose one small thing to take a closer look.</p>'
      if (!disposed) drawerButton.focus()
    }
  }

  const selectEntry = (entry) => {
    if (!detail || !entry) return
    selectedEntryId = entry.id
    objectList.querySelectorAll('[data-object-id]').forEach((button) => {
      const selected = button.dataset.objectId === entry.id
      button.classList.toggle('is-selected', selected)
      button.setAttribute('aria-pressed', String(selected))
    })
    detail.classList.add('is-revealing')
    detail.innerHTML = `<p class="little-eyebrow">${entry.category ? escapeHtml(entry.category) : 'A LITTLE THING'}</p><h3>${escapeHtml(entry.title)}</h3><p>${escapeHtml(entry.description)}</p><button class="little-detail__close" type="button" data-close-detail>Close this detail</button>`
    if (!reduced) {
      cancelAnimationFrame(revealFrame)
      revealFrame = requestAnimationFrame(() => { if (!disposed) detail.classList.remove('is-revealing') })
    }
    else detail.classList.remove('is-revealing')
  }

  const onHostClick = (event) => {
    const toggle = event.target.closest('[data-drawer-toggle]')
    if (toggle) { setDrawerOpen(!drawerOpen); return }
    if (event.target.closest('[data-drawer-close]')) { setDrawerOpen(false); return }
    const categoryButton = event.target.closest('[data-category]')
    if (categoryButton) {
      const category = categoryButton.dataset.category
      host.querySelectorAll('[data-category]').forEach((button) => {
        const active = button === categoryButton
        button.classList.toggle('is-active', active)
        button.setAttribute('aria-pressed', String(active))
      })
      objectList.innerHTML = renderObjectList(entries, category)
      selectedEntryId = null
      cancelAnimationFrame(revealFrame)
      detail.innerHTML = '<p>Choose one small thing to take a closer look.</p>'
      return
    }
    const objectButton = event.target.closest('[data-object-id]')
    if (objectButton) {
      const entry = entries.find((item) => item.id === objectButton.dataset.objectId)
      if (entry) selectEntry(entry)
      return
    }
    if (event.target.closest('[data-close-detail]')) {
      const selected = objectList?.querySelector(`[data-object-id="${escapeAttribute(selectedEntryId || '')}"]`)
      selected?.focus()
      cancelAnimationFrame(revealFrame)
      detail.innerHTML = '<p>Choose one small thing to take a closer look.</p>'
      selectedEntryId = null
    }
  }

  const onMotionChange = (event) => {
    reduced = Boolean(event.detail?.reduced)
    host.classList.toggle('is-reduced-motion', reduced)
    if (reduced) {
      cancelAnimationFrame(revealFrame)
      detail?.classList.remove('is-revealing')
    }
  }
  host.classList.toggle('is-reduced-motion', reduced)
  host.addEventListener('click', onHostClick)
  window.addEventListener('eternally-ily:reduced-motion', onMotionChange)

  return () => {
    disposed = true
    cancelAnimationFrame(revealFrame)
    host.removeEventListener('click', onHostClick)
    window.removeEventListener('eternally-ily:reduced-motion', onMotionChange)
  }
}

function validateEntries(rawEntries) {
  if (!Array.isArray(rawEntries)) return []
  const seen = new Set()
  return rawEntries.flatMap((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return []
    if (typeof entry.id !== 'string' || !entry.id.trim() || seen.has(entry.id)) return []
    if (typeof entry.title !== 'string' || !entry.title.trim() || typeof entry.description !== 'string') return []
    if (entry.form != null && !supportedForms.has(entry.form)) return []
    seen.add(entry.id)
    return [{ id: entry.id.trim(), title: entry.title.trim(), description: entry.description.trim(), category: typeof entry.category === 'string' && entry.category.trim() ? entry.category.trim() : null, form: entry.form || 'paper' }]
  })
}

function renderObjectList(entries, category) {
  const filtered = category === 'all' ? entries : entries.filter((entry) => entry.category === category)
  if (!filtered.length) return '<p class="little-empty little-empty--filtered">Nothing has been filed in this section yet.</p>'
  return filtered.map((entry) => `<button type="button" class="little-object little-object--${entry.form}" data-object-id="${escapeAttribute(entry.id)}" aria-pressed="false"><span class="little-object__shape" aria-hidden="true">${formGlyph(entry.form)}</span><span class="little-object__copy"><small>${entry.category ? escapeHtml(entry.category) : 'A LITTLE THING'}</small><strong>${escapeHtml(entry.title)}</strong></span><span class="little-object__arrow" aria-hidden="true">↗</span></button>`).join('')
}

function formGlyph(form) { return form === 'charm' ? '◇' : form === 'token' ? '◉' : '⌁' }
function escapeHtml(value = '') { return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[character])) }
function escapeAttribute(value = '') { return escapeHtml(value) }
