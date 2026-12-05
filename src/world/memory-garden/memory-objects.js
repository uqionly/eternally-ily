import * as THREE from 'three'

const flowerColors = [0xa99acb, 0xc98fa5, 0xdce5f2, 0x8d9dbb, 0xb6a8d0]

export function createMemoryObjects(memories = []) {
  const group = new THREE.Group()
  const targets = []
  const animated = []
  const flowers = memories.filter((memory) => memory.discoveryType === 'flower')
  const bottles = memories.filter((memory) => memory.discoveryType === 'bottle')
  const other = memories.filter((memory) => memory.discoveryType === 'pond')
  const useEmptyGarden = memories.length === 0

  if (useEmptyGarden || flowers.length) {
    const count = useEmptyGarden ? 5 : flowers.length
    for (let index = 0; index < count; index += 1) {
      const position = flowerPosition(index, count)
      const memory = flowers[index]
      const selection = memory ? { type: 'memory', memory } : { type: 'empty-flower' }
      addFlower(group, targets, animated, position, selection, flowerColors[index % flowerColors.length], index)
    }
  }

  if (useEmptyGarden || bottles.length) {
    const count = useEmptyGarden ? 3 : bottles.length
    for (let index = 0; index < count; index += 1) {
      const memory = bottles[index]
      const position = bottlePosition(index, count)
      const selection = memory ? { type: 'memory', memory } : { type: 'empty-bottle' }
      addBottle(group, targets, animated, position, selection, index)
    }
  }

  return { group, targets, animated, pondMemory: other[0] || null }
}

function flowerPosition(index, count) {
  if (count === 1) return { x: 0, z: -7, y: 0.04 }
  const side = index % 2 ? 1 : -1
  return { x: side * (4.2 + (Math.floor(index / 2) % 2) * 1.45), z: 5.6 - Math.floor(index / 2) * 4.1, y: 0.04 }
}

function bottlePosition(index, count) {
  const angle = (Math.PI * 2 * index) / Math.max(count, 1) + Math.PI / 3
  return { x: Math.cos(angle) * 4.2, y: 0.9 + (index % 2) * 0.55, z: Math.sin(angle) * 4.2 - 4.8 }
}

function addFlower(parent, targets, animated, position, selection, color, index) {
  const flower = new THREE.Group()
  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x687a76, roughness: 0.74 })
  const petalMaterial = new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: selection.type === 'memory' ? 0.2 : 0.08, roughness: 0.36, metalness: 0.06, clearcoat: 0.44, clearcoatRoughness: 0.28, side: THREE.DoubleSide })
  const centerMaterial = new THREE.MeshStandardMaterial({ color: 0xf4eedf, emissive: 0xa99acb, emissiveIntensity: 0.48, roughness: 0.36 })
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.68, 7), stemMaterial)
  stem.position.y = 0.34
  flower.add(stem)
  const head = new THREE.Group()
  head.position.y = 0.72
  const petalGeometry = createPetalGeometry()
  for (let petal = 0; petal < 6; petal += 1) {
    const angle = (Math.PI * 2 * petal) / 6
    const bloom = new THREE.Mesh(petalGeometry, petalMaterial)
    bloom.position.set(Math.cos(angle) * 0.045, 0, Math.sin(angle) * 0.045)
    bloom.rotation.y = angle
    bloom.userData.selection = selection
    bloom.userData.actionGroup = flower
    targets.push(bloom)
    head.add(bloom)
  }
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), centerMaterial)
  heart.userData.selection = selection
  targets.push(heart)
  head.add(heart)
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), stemMaterial)
  leaf.position.set(index % 2 ? -0.11 : 0.11, 0.32, 0)
  leaf.scale.set(1.45, 0.25, 0.62)
  leaf.rotation.z = index % 2 ? -0.4 : 0.4
  const flowerHit = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 8), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 }))
  flowerHit.position.y = head.position.y + 0.02
  flowerHit.userData.selection = selection
  flowerHit.userData.actionGroup = flower
  targets.push(flowerHit)
  flower.add(leaf, head, flowerHit)
  flower.position.set(position.x, position.y, position.z)
  flower.rotation.y = index * 0.7
  flower.userData.selection = selection
  head.userData.selection = selection
  parent.add(flower)
  animated.push({ group: flower, head, baseY: position.y, phase: index * 1.27, type: 'flower', selection, actionProgress: 0, actionFrom: 0, actionTo: 0, actionStarted: 0 })
}

function addBottle(parent, targets, animated, position, selection, index) {
  const bottle = new THREE.Group()
  const glassMaterial = new THREE.MeshPhysicalMaterial({ color: 0xb9c8e2, transparent: true, opacity: 0.3, metalness: 0.08, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.06, thickness: 0.32, ior: 1.45, side: THREE.DoubleSide, depthWrite: false })
  const rimMaterial = new THREE.MeshStandardMaterial({ color: 0xdce5f2, metalness: 0.82, roughness: 0.26, emissive: 0x253653, emissiveIntensity: 0.14 })
  const profile = [
    new THREE.Vector2(0, 0.02), new THREE.Vector2(0.12, 0.02), new THREE.Vector2(0.2, 0.05),
    new THREE.Vector2(0.245, 0.12), new THREE.Vector2(0.245, 0.37), new THREE.Vector2(0.22, 0.46),
    new THREE.Vector2(0.13, 0.54), new THREE.Vector2(0.105, 0.58), new THREE.Vector2(0.105, 0.76),
    new THREE.Vector2(0.14, 0.76), new THREE.Vector2(0.14, 0.81), new THREE.Vector2(0.078, 0.81),
    new THREE.Vector2(0.078, 0.6), new THREE.Vector2(0.11, 0.55), new THREE.Vector2(0.18, 0.47),
    new THREE.Vector2(0.205, 0.38), new THREE.Vector2(0.205, 0.13), new THREE.Vector2(0.12, 0.08),
    new THREE.Vector2(0, 0.08)
  ]
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 28), glassMaterial)
  body.userData.selection = selection
  body.userData.actionGroup = bottle
  targets.push(body)
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 6, 20), rimMaterial)
  collar.rotation.x = Math.PI / 2
  collar.position.y = 0.765
  collar.userData.selection = selection
  collar.userData.actionGroup = bottle
  targets.push(collar)
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.07, 0.15, 10), new THREE.MeshStandardMaterial({ color: 0x8f7a6e, roughness: 0.83, bumpScale: 0.012 }))
  cork.position.y = 0.86
  cork.userData.selection = selection
  cork.userData.actionGroup = bottle
  cork.userData.baseY = cork.position.y
  targets.push(cork)
  const corkTop = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.006, 4, 12), rimMaterial)
  corkTop.rotation.x = Math.PI / 2
  corkTop.position.y = 0.935
  corkTop.userData.baseY = corkTop.position.y
  corkTop.userData.selection = selection
  corkTop.userData.actionGroup = bottle
  targets.push(corkTop)
  const reflectionCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.16, 0.12, 0.16), new THREE.Vector3(-0.18, 0.23, 0.18),
    new THREE.Vector3(-0.15, 0.36, 0.16), new THREE.Vector3(-0.1, 0.46, 0.12),
    new THREE.Vector3(-0.065, 0.54, 0.095)
  ])
  const reflection = new THREE.Mesh(new THREE.TubeGeometry(reflectionCurve, 18, 0.007, 4, false), new THREE.MeshBasicMaterial({ color: 0xe4eafa, transparent: true, opacity: 0.52, depthWrite: false }))
  bottle.add(body, collar, cork, corkTop, reflection)
  bottle.position.set(position.x, position.y, position.z)
  bottle.userData.selection = selection
  parent.add(bottle)
  animated.push({ group: bottle, cork, corkTop, baseY: position.y, phase: index * 2.1, type: 'bottle', selection, actionProgress: 0, actionFrom: 0, actionTo: 0, actionStarted: 0 })
}

function createPetalGeometry() {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.bezierCurveTo(-0.08, 0.08, -0.17, 0.23, -0.15, 0.36)
  shape.bezierCurveTo(-0.13, 0.51, 0.1, 0.54, 0.15, 0.37)
  shape.bezierCurveTo(0.18, 0.24, 0.07, 0.07, 0, 0)
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 9 })
  geometry.translate(0, 0, -0.0175)
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, 0.035, 0)
  return geometry
}
