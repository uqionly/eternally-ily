import * as THREE from 'three'

export function createFloorDetails(materials) {
  const details = new THREE.Group()
  const aisle = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 23), new THREE.MeshStandardMaterial({ color: 0x11172b, metalness: 0.92, roughness: 0.16, transparent: true, opacity: 0.82 }))
  aisle.rotation.x = -Math.PI / 2
  aisle.position.set(0, 0.008, -1)
  details.add(aisle)
  for (const x of [-4.5, 0, 4.5]) {
    const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.012, 23), materials.silver)
    inlay.position.set(x, 0.012, -1)
    details.add(inlay)
  }
  const axis = new THREE.Mesh(new THREE.BoxGeometry(14, 0.012, 0.025), materials.lavender)
  axis.position.y = 0.014
  details.add(axis)
  for (const z of [5.5, -1, -7.5]) {
    const medallion = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.6, 32), materials.silver)
    medallion.rotation.x = -Math.PI / 2
    medallion.position.set(0, 0.022, z)
    details.add(medallion)
  }
  return details
}
