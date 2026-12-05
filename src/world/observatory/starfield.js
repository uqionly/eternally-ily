import * as THREE from 'three'

export function createStarfield(count = 480) {
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const color = new THREE.Color()
  for (let index = 0; index < count; index += 1) {
    positions[index * 3] = (Math.random() - 0.5) * 42
    positions[index * 3 + 1] = 7 + Math.random() * 18
    positions[index * 3 + 2] = -18 - Math.random() * 26
    color.setHSL(0.62 + Math.random() * 0.12, 0.25, 0.62 + Math.random() * 0.38)
    colors.set(color.toArray(), index * 3)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const material = new THREE.PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, opacity: 0.82, depthWrite: false })
  return new THREE.Points(geometry, material)
}
