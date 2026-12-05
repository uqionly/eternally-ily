import * as THREE from 'three'

export function createInteractions({ renderer, camera, portals, onSelect }) {
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  let hovered = null
  let locked = false

  const updatePointer = (event) => {
    const rect = renderer.domElement.getBoundingClientRect()
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    camera.userData.parallax.set(pointer.x, pointer.y)
  }
  const move = (event) => {
    updatePointer(event)
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObjects(portals.targets, false)[0]?.object || null
    if (hit !== hovered) {
      hovered = hit
      portals.highlight(hit)
      renderer.domElement.style.cursor = hit ? 'pointer' : 'default'
    }
  }
  const select = (event) => {
    updatePointer(event)
    raycaster.setFromCamera(pointer, camera)
    const target = raycaster.intersectObjects(portals.targets, false)[0]?.object
    if (target && !locked) {
      locked = true
      onSelect(target.userData.roomId, () => { locked = false })
    }
  }
  const keydown = (event) => {
    if (event.key === 'Enter' && hovered && !locked) {
      locked = true
      onSelect(hovered.userData.roomId, () => { locked = false })
    }
  }
  renderer.domElement.addEventListener('pointermove', move)
  renderer.domElement.addEventListener('pointerdown', select)
  renderer.domElement.addEventListener('keydown', keydown)
  renderer.domElement.tabIndex = 0
  return () => {
    renderer.domElement.removeEventListener('pointermove', move)
    renderer.domElement.removeEventListener('pointerdown', select)
    renderer.domElement.removeEventListener('keydown', keydown)
  }
}
