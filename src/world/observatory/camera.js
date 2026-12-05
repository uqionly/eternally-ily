import * as THREE from 'three'

export function createCamera(container) {
  const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 100)
  camera.position.set(0, 4.8, 13.5)
  camera.userData.target = new THREE.Vector3(0, 4.15, -4.5)
  camera.userData.parallax = new THREE.Vector2()
  camera.userData.container = container
  return camera
}

export function updateCamera(camera, reducedMotion) {
  const target = camera.userData.target
  const parallax = camera.userData.parallax
  const amount = reducedMotion ? 0 : 0.16
  const desiredX = parallax.x * amount
  const desiredY = 4.8 + parallax.y * amount * 0.5
  camera.position.x += (desiredX - camera.position.x) * 0.035
  camera.position.y += (desiredY - camera.position.y) * 0.035
  camera.lookAt(target)
}
