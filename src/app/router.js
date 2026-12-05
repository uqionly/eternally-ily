export function createRouter({ onRoute, isValidRoute }) {
  const readRoute = () => window.location.hash.replace(/^#\/?/, '') || 'observatory'
  const navigate = (roomId) => {
    const next = `#/${roomId}`
    if (window.location.hash === next) onRoute(roomId)
    else window.location.hash = next
  }
  const handleHash = () => {
    const route = readRoute()
    if (route !== 'observatory' && !isValidRoute(route)) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/observatory`)
      onRoute('observatory')
      return
    }
    onRoute(route)
  }
  window.addEventListener('hashchange', handleHash)
  return { navigate, start: handleHash, destroy: () => window.removeEventListener('hashchange', handleHash) }
}
