import * as THREE from 'three'

export function createLighting(scene) {
  scene.add(new THREE.HemisphereLight(0x253653, 0x080b18, 1.55))
  const moon = new THREE.DirectionalLight(0xdce5f2, 2.1)
  moon.position.set(-4, 13, 6)
  scene.add(moon)
  const lavender = new THREE.PointLight(0xa99acb, 12, 15, 2)
  lavender.position.set(0, 5, -3)
  scene.add(lavender)
  const rose = new THREE.PointLight(0xc98fa5, 8, 10, 2)
  rose.position.set(0, 2, 0)
  scene.add(rose)
  for (const x of [-6.8, 6.8]) {
    for (const z of [1.5, -5, -11]) {
      const portalLight = new THREE.PointLight(0xa99acb, 2.3, 5.5, 2)
      portalLight.position.set(x, 3.4, z + 0.35)
      scene.add(portalLight)
    }
  }
}
