export function createSceneManager({ mount, rooms, reducedMotion, onPortalSelect }) {
  let scene = null
  let disposed = false
  return {
    async start() {
      const { createObservatoryScene } = await import('./observatory/observatory-scene.js')
      if (disposed) return null
      scene = createObservatoryScene({ mount, rooms, reducedMotion, onPortalSelect })
      return scene
    },
    dispose() { disposed = true; scene?.dispose() }
  }
}
