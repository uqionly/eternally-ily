const STORAGE_KEY = 'eternally-ily-state'
const LEGACY_STORAGE_KEY = 'nova-world-state'

const initialState = {
  currentRoom: 'observatory',
  visitedRooms: ['observatory'],
  discoveredItems: [],
  audio: { activeTrackId: null, isPlaying: false, ambientEnabled: false, volume: 0.65 },
  preferences: { reducedMotion: false, soundEnabled: false, textScale: 'normal' },
  letter: { isOpen: false, isRevealed: false }
}

function loadState() {
  try {
    const legacyValue = localStorage.getItem(LEGACY_STORAGE_KEY)
    const storedValue = localStorage.getItem(STORAGE_KEY) ?? legacyValue
    if (!storedValue) return structuredClone(initialState)
    const stored = JSON.parse(storedValue)
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return structuredClone(initialState)
    const next = structuredClone(initialState)
    next.currentRoom = typeof stored.currentRoom === 'string' ? stored.currentRoom : next.currentRoom
    next.visitedRooms = Array.isArray(stored.visitedRooms) ? stored.visitedRooms.filter((roomId) => typeof roomId === 'string') : next.visitedRooms
    next.visitedRooms = [...new Set(['observatory', ...next.visitedRooms])]
    next.discoveredItems = Array.isArray(stored.discoveredItems) ? stored.discoveredItems.filter((itemId) => typeof itemId === 'string') : next.discoveredItems
    if (stored.audio && typeof stored.audio === 'object') next.audio = { ...next.audio, ...stored.audio }
    if (stored.preferences && typeof stored.preferences === 'object') next.preferences = { ...next.preferences, ...stored.preferences }
    if (stored.letter && typeof stored.letter === 'object') next.letter = { ...next.letter, ...stored.letter }
    if (!localStorage.getItem(STORAGE_KEY) && legacyValue) localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    return next
  } catch {
    return structuredClone(initialState)
  }
}

export function createStore() {
  let state = loadState()
  const listeners = new Set()
  const emit = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* storage is optional */ }
    listeners.forEach((listener) => listener(state))
  }
  const update = (changes) => { state = { ...state, ...changes }; emit() }

  return {
    getState: () => state,
    subscribe: (listener) => { listeners.add(listener); return () => listeners.delete(listener) },
    enterRoom: (roomId) => update({ currentRoom: roomId, visitedRooms: [...new Set([...state.visitedRooms, roomId])] }),
    returnToObservatory: () => update({ currentRoom: 'observatory' }),
    discoverItem: (itemId) => update({ discoveredItems: [...new Set([...state.discoveredItems, itemId])] }),
    updatePreference: (key, value) => update({ preferences: { ...state.preferences, [key]: value } })
  }
}
