import * as THREE from 'three'

export function createCeilingGlow() {
  const glow = new THREE.Mesh(new THREE.SphereGeometry(7.8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x172744, transparent: true, opacity: 0.18, side: THREE.BackSide }))
  glow.position.set(0, 8.6, -1)
  return glow
}
