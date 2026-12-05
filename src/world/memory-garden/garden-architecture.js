import * as THREE from 'three'

export function createGardenArchitecture() {
  const group = new THREE.Group()
  const ground = new THREE.Mesh(new THREE.CircleGeometry(27, 64), new THREE.MeshStandardMaterial({ color: 0x0a1020, roughness: 0.9, metalness: 0.08 }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.18
  group.add(ground)

  const stone = new THREE.MeshStandardMaterial({ color: 0x26334b, roughness: 0.7, metalness: 0.22 })
  const silver = new THREE.MeshStandardMaterial({ color: 0x8290a7, roughness: 0.4, metalness: 0.7 })
  const pavers = new THREE.Group()
  for (let index = 0; index < 13; index += 1) {
    const t = index / 12
    const x = Math.sin(t * Math.PI * 2.4) * 1.65
    const z = 9.5 - t * 14
    const tile = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.9, 0.18, 7, 1), stone)
    tile.position.set(x, -0.01 + (index % 2) * 0.012, z)
    tile.rotation.y = (index % 2 ? -1 : 1) * 0.16
    tile.scale.set(1 + (index % 3) * 0.1, 1, 0.74)
    tile.castShadow = false
    tile.receiveShadow = true
    pavers.add(tile)
  }
  group.add(pavers)

  const pond = new THREE.Group()
  pond.position.set(0, -0.035, -4.8)
  const surfaceMaterial = new THREE.MeshPhysicalMaterial({ color: 0x18243b, metalness: 0.86, roughness: 0.17, clearcoat: 0.75, clearcoatRoughness: 0.2, emissive: 0x111a31, emissiveIntensity: 0.12 })
  const surface = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), surfaceMaterial)
  surface.rotation.x = -Math.PI / 2
  surface.scale.set(1.65, 0.86, 1)
  surface.position.y = 0.03
  surface.userData.gardenSelection = { type: 'pond' }
  pond.add(surface)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(4.18, 0.11, 8, 72), silver)
  rim.rotation.x = Math.PI / 2
  rim.scale.set(1.65, 0.86, 1)
  rim.position.y = 0.035
  pond.add(rim)
  const ripples = []
  const rippleMaterial = new THREE.MeshBasicMaterial({ color: 0xa99acb, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
  for (let index = 0; index < 3; index += 1) {
    const ripple = new THREE.Mesh(new THREE.RingGeometry(0.52 + index * 0.12, 0.55 + index * 0.12, 48), rippleMaterial.clone())
    ripple.rotation.x = -Math.PI / 2
    ripple.position.set((index - 1) * 0.5, 0.055 + index * 0.002, (index % 2) * 0.35)
    ripple.scale.set(1.15, 0.72, 1)
    ripple.userData.phase = index * 1.9
    ripple.userData.baseX = (index - 1) * 0.5
    ripple.userData.baseZ = (index % 2) * 0.35
    ripples.push(ripple)
    pond.add(ripple)
  }
  group.add(pond)

  const triggerRipple = (worldPoint) => {
    pond.updateMatrixWorld(true)
    const localPoint = worldPoint ? pond.worldToLocal(worldPoint.clone()) : new THREE.Vector3(0, 0.06, 0)
    ripples.forEach((ripple, index) => {
      ripple.userData.triggeredAt = performance.now() + index * 145
      ripple.userData.originX = localPoint.x
      ripple.userData.originZ = localPoint.z
    })
  }

  const trellises = new THREE.Group()
  const trellisMaterial = new THREE.MeshStandardMaterial({ color: 0x5d6880, metalness: 0.72, roughness: 0.38 })
  for (const z of [-10, -3, 5]) {
    for (const side of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 10.5, 0, z),
        new THREE.Vector3(side * 10, 3.8, z),
        new THREE.Vector3(side * 7, 6.2, z),
        new THREE.Vector3(side * 3.5, 6.8, z)
      ])
      trellises.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.075, 7, false), trellisMaterial))
    }
    const crossbar = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(-3.5, 6.8, z), new THREE.Vector3(3.5, 6.8, z)), 1, 0.065, 6, false), trellisMaterial)
    trellises.add(crossbar)
  }
  group.add(trellises)

  const stones = new THREE.Group()
  const edgeMaterial = new THREE.MeshStandardMaterial({ color: 0x323d54, roughness: 0.76, metalness: 0.18 })
  for (let index = 0; index < 9; index += 1) {
    const side = index % 2 ? 1 : -1
    const x = side * (7 + (index % 3) * 0.55)
    const z = 8 - Math.floor(index / 2) * 3.5
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.3, 0.45, 8), edgeMaterial)
    base.position.set(x, 0.02, z)
    stones.add(base)
    const inlay = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.025, 5, 32), new THREE.MeshBasicMaterial({ color: 0xa99acb, transparent: true, opacity: 0.25 }))
    inlay.rotation.x = Math.PI / 2
    inlay.position.set(x, 0.26, z)
    stones.add(inlay)
  }
  group.add(stones)

  return { group, pond, surface, ripples, triggerRipple, dispose() { surfaceMaterial.dispose(); rippleMaterial.dispose() } }
}
