import * as THREE from 'three'

export function createGardenInteractions({ renderer, camera, targets, onSelect, onHover = () => {}, onPointer = () => {} }) {
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const baseScales = new WeakMap()
  let hovered = null
  let disposed = false
  const pulseTimers = new Set()

  const setPointer = (event) => {
    const rect = renderer.domElement.getBoundingClientRect()
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    onPointer(pointer)
    raycaster.setFromCamera(pointer, camera)
  }
  const hitAt = () => raycaster.intersectObjects(targets, false)[0]?.object || null
  const move = (event) => {
    if (disposed || event.pointerType === 'touch') return
    setPointer(event)
    const next = hitAt()
    if (next === hovered) return
    if (hovered) {
      const scale = baseScales.get(hovered)
      if (scale) hovered.scale.copy(scale)
    }
    hovered = next
    if (hovered) {
      baseScales.set(hovered, hovered.scale.clone())
      hovered.scale.multiplyScalar(1.1)
    }
    renderer.domElement.style.cursor = hovered ? 'pointer' : 'default'
    onHover(hovered?.userData.selection || null)
  }
  const select = (event) => {
    if (disposed) return
    setPointer(event)
    const intersection = raycaster.intersectObjects(targets, false)[0]
    const target = intersection?.object
    if (target?.userData.selection) {
      const originalScale = target.scale.clone()
      target.scale.multiplyScalar(1.13)
      const timer = window.setTimeout(() => {
        pulseTimers.delete(timer)
        if (!disposed) target.scale.copy(originalScale)
      }, 190)
      pulseTimers.add(timer)
      onSelect(target.userData.selection, target, intersection.point.clone())
    }
  }
  const leave = () => {
    if (hovered) {
      const scale = baseScales.get(hovered)
      if (scale) hovered.scale.copy(scale)
      hovered = null
      onHover(null)
    }
    pointer.set(0, 0)
    onPointer(pointer)
    renderer.domElement.style.cursor = 'default'
  }
  renderer.domElement.addEventListener('pointermove', move)
  renderer.domElement.addEventListener('pointerdown', select)
  renderer.domElement.addEventListener('pointerleave', leave)
  return () => {
    disposed = true
    pulseTimers.forEach((timer) => window.clearTimeout(timer))
    pulseTimers.clear()
    renderer.domElement.removeEventListener('pointermove', move)
    renderer.domElement.removeEventListener('pointerdown', select)
    renderer.domElement.removeEventListener('pointerleave', leave)
    renderer.domElement.style.cursor = 'default'
  }
}
