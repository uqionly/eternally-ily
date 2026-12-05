import * as THREE from 'three'
import { createGardenArchitecture } from './garden-architecture.js'
import { createGardenInteractions } from './garden-interactions.js'
import { createMemoryObjects } from './memory-objects.js'
import { createGardenFallback } from './fallback.js'

export function createGardenScene({ mount, memories, reducedMotion = false, onSelect, onHover }) {
  if (!webGL2Available()) return createGardenFallback(mount)
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
    return createWebGLGarden({ mount, memories, reducedMotion, onSelect, onHover, renderer })
  } catch {
    renderer?.dispose()
    return createGardenFallback(mount)
  }
}

function webGL2Available() {
  try {
    if (!window.WebGL2RenderingContext) return false
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2')
    const available = Boolean(context)
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return available
  } catch {
    return false
  }
}

function createWebGLGarden({ mount, memories, reducedMotion, onSelect, onHover, renderer }) {
  let disposed = false
  let frame = 0
  let previousFrame = 0
  let pointerX = 0
  let pointerY = 0
  let motionReduced = reducedMotion
  let animationRunning = false
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x080b18)
  scene.fog = new THREE.FogExp2(0x080b18, 0.018)
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 90)
  camera.position.set(0, 7.8, 17)
  camera.lookAt(0, 1.2, -4.4)
  const homeFocus = new THREE.Vector3(0, 1.2, -4.4)
  const focusTarget = homeFocus.clone()

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.domElement.className = 'memory-garden-canvas'
  renderer.domElement.setAttribute('aria-hidden', 'true')
  renderer.domElement.tabIndex = -1
  mount.replaceChildren(renderer.domElement)
  mount.dataset.renderer = 'webgl'

  scene.add(new THREE.HemisphereLight(0xc8d4f1, 0x11172b, 1.45))
  const moonLight = new THREE.DirectionalLight(0xdce5f2, 2.15)
  moonLight.position.set(-8, 13, -12)
  scene.add(moonLight)
  const gardenLight = new THREE.PointLight(0xa99acb, 35, 22, 2)
  gardenLight.position.set(0, 4.8, -3.4)
  scene.add(gardenLight)
  const roseLight = new THREE.PointLight(0xc98fa5, 15, 13, 2)
  roseLight.position.set(4, 2.8, 2.3)
  scene.add(roseLight)

  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.05, 24, 18), new THREE.MeshBasicMaterial({ color: 0xdce5f2 }))
  moon.position.set(-8.6, 11.5, -22)
  scene.add(moon)
  const moonHalo = new THREE.Mesh(new THREE.SphereGeometry(1.45, 20, 16), new THREE.MeshBasicMaterial({ color: 0xa99acb, transparent: true, opacity: 0.075, depthWrite: false }))
  moonHalo.position.copy(moon.position)
  scene.add(moonHalo)

  const architecture = createGardenArchitecture()
  scene.add(architecture.group)
  addGardenFoliage(scene)
  const memoryObjects = createMemoryObjects(memories)
  scene.add(memoryObjects.group)
  architecture.surface.userData.selection = memoryObjects.pondMemory ? { type: 'memory', memory: memoryObjects.pondMemory } : { type: memories.length ? 'pond' : 'empty-pond' }
  const targets = [...memoryObjects.targets, architecture.surface]
  const particles = createParticles(window.innerWidth < 700 ? 65 : 150)
  scene.add(particles)

  const activateSelection = (selection, target, point) => {
    const kind = selection?.type === 'memory' ? selection.memory?.discoveryType : selection?.type?.replace(/^empty-/, '')
    if (kind === 'pond') {
      architecture.triggerRipple(point)
      focusTarget.set(point?.x ?? 0, 0.28, point?.z ?? -4.8)
    } else {
      const selectionGroup = target?.userData.actionGroup
      const item = memoryObjects.animated.find((candidate) => candidate.group === selectionGroup || isSameSelection(candidate.selection, selection))
      if (item) {
        item.actionFrom = item.actionProgress
        item.actionTo = kind === 'flower' ? (item.actionProgress > 0.5 ? 0 : 1) : (item.actionProgress > 0.5 ? 0 : 1)
        item.actionStarted = performance.now()
        focusTarget.set(item.group.position.x, item.group.position.y + (kind === 'flower' ? 0.9 : 0.48), item.group.position.z)
      }
    }
    if (motionReduced) {
      for (const item of memoryObjects.animated) {
        if (!item.actionStarted) continue
        item.actionProgress = item.actionTo
        item.actionStarted = 0
        if (item.type === 'flower') item.head.scale.setScalar(1 + item.actionProgress * 0.32)
        else {
          item.group.rotation.z = item.actionProgress * 0.08
          item.cork.position.y = item.cork.userData.baseY + item.actionProgress * 0.34
          item.corkTop.position.y = item.corkTop.userData.baseY + item.actionProgress * 0.34
        }
      }
      for (const ripple of architecture.ripples) {
        if (!ripple.userData.triggeredAt) continue
        ripple.userData.triggeredAt = 0
        ripple.position.set(ripple.userData.originX || 0, 0.055, ripple.userData.originZ || 0)
        ripple.scale.set(2, 1.4, 1)
        ripple.material.opacity = 0.32
      }
      setCameraToFocus()
      renderer.render(scene, camera)
    }
  }

  function advanceObjectActions(time) {
    for (const item of memoryObjects.animated) {
      if (!item.actionStarted) continue
      const progress = Math.min(1, Math.max(0, (time - item.actionStarted) / 520))
      const eased = progress * progress * (3 - 2 * progress)
      item.actionProgress = item.actionFrom + (item.actionTo - item.actionFrom) * eased
      if (progress === 1) item.actionStarted = 0
    }
  }

  function setCameraToFocus() {
    camera.position.set(focusTarget.x, focusTarget.y + 6.6, focusTarget.z + 21.4)
    camera.lookAt(focusTarget)
  }

  const removeInteractions = createGardenInteractions({
    renderer,
    camera,
    targets,
    onSelect: (selection, target, point) => { activateSelection(selection, target, point); onSelect(selection, target, point) },
    onHover,
    onPointer(pointer) { pointerX = pointer.x; pointerY = pointer.y }
  })
  const resize = () => {
    const width = Math.max(1, mount.clientWidth)
    const height = Math.max(1, mount.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    if (motionReduced) renderer.render(scene, camera)
  }
  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null
  resizeObserver?.observe(mount)
  window.addEventListener('resize', resize)
  resize()

  const startedAt = performance.now()
  const animate = (time) => {
    if (disposed || motionReduced) { animationRunning = false; renderer.render(scene, camera); return }
    frame = requestAnimationFrame(animate)
    if (time - previousFrame < 1000 / 28) return
    previousFrame = time
    const elapsed = (time - startedAt) / 1000
    advanceObjectActions(time)
    for (const item of memoryObjects.animated) {
      if (item.type === 'flower') {
        item.head.rotation.y = Math.sin(elapsed * 0.33 + item.phase) * 0.07
        item.group.rotation.z = Math.sin(elapsed * 0.27 + item.phase) * 0.025
        item.head.scale.setScalar(1 + item.actionProgress * 0.32)
      } else {
        item.group.position.y = item.baseY + Math.sin(elapsed * 0.55 + item.phase) * 0.12
        item.group.rotation.z = Math.sin(elapsed * 0.24 + item.phase) * 0.045 + item.actionProgress * 0.08
        item.cork.position.y = item.cork.userData.baseY + item.actionProgress * 0.34
        item.corkTop.position.y = item.corkTop.userData.baseY + item.actionProgress * 0.34
      }
    }
    for (const ripple of architecture.ripples) {
      const start = ripple.userData.triggeredAt
      if (start) {
        const phase = Math.max(0, (time - start) / 980)
        if (phase < 1) {
          const scale = 0.62 + phase * 2.7
          ripple.position.set(ripple.userData.originX || 0, 0.055, ripple.userData.originZ || 0)
          ripple.scale.set(1.15 * scale, 0.72 * scale, 1)
          ripple.material.opacity = 0.48 * (1 - phase)
          continue
        }
        ripple.userData.triggeredAt = 0
      }
      const phase = (elapsed * 0.11 + ripple.userData.phase) % 1
      const scale = 0.8 + phase * 1.45
      ripple.position.set(ripple.userData.baseX, 0.055 + ripple.userData.baseX * 0.002, ripple.userData.baseZ)
      ripple.scale.set(1.15 * scale, 0.72 * scale, 1)
      ripple.material.opacity = 0.22 * (1 - phase)
    }
    particles.rotation.y = elapsed * 0.002
    camera.position.x += (focusTarget.x + pointerX * 0.52 - camera.position.x) * 0.025
    camera.position.y += (focusTarget.y + 6.6 + pointerY * 0.25 - camera.position.y) * 0.025
    camera.position.z += (focusTarget.z + 21.4 - camera.position.z) * 0.025
    camera.lookAt(focusTarget)
    renderer.render(scene, camera)
  }
  const startAnimation = () => {
    if (disposed || motionReduced || animationRunning) return
    animationRunning = true
    frame = requestAnimationFrame(animate)
  }
  if (!motionReduced) startAnimation()
  else renderer.render(scene, camera)

  return {
    isWebGL: true,
    activate: activateSelection,
    focusHome() {
      focusTarget.copy(homeFocus)
      if (motionReduced) { setCameraToFocus(); renderer.render(scene, camera) }
    },
    setReducedMotion(value) {
      motionReduced = Boolean(value)
      if (motionReduced) {
        cancelAnimationFrame(frame)
        animationRunning = false
        renderer.render(scene, camera)
      } else startAnimation()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      resizeObserver?.disconnect()
      window.removeEventListener('resize', resize)
      removeInteractions()
      architecture.dispose()
      scene.traverse((object) => {
        object.geometry?.dispose()
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
        else object.material?.dispose?.()
      })
      renderer.dispose()
      renderer.domElement.remove()
      delete mount.dataset.renderer
    }
  }
}

function isSameSelection(first, second) {
  if (!first || !second || first.type !== second.type) return false
  if (first.type === 'memory') return first.memory?.id === second.memory?.id
  return true
}

function addGardenFoliage(scene) {
  const shrubs = new THREE.Group()
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x182c30, roughness: 0.86, metalness: 0.05 })
  const leafLight = new THREE.MeshStandardMaterial({ color: 0x30433f, roughness: 0.74, metalness: 0.12 })
  for (const side of [-1, 1]) {
    for (let index = 0; index < 7; index += 1) {
      const x = side * (7.4 + (index % 3) * 0.8)
      const z = 9 - index * 3.15
      const height = 1.4 + (index % 4) * 0.42
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, height, 7), leafMaterial)
      trunk.position.set(x, height / 2, z)
      shrubs.add(trunk)
      for (let layer = 0; layer < 3; layer += 1) {
        const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.78 - layer * 0.1, 9, 7), layer % 2 ? leafLight : leafMaterial)
        canopy.scale.set(0.84, 0.7, 0.76)
        canopy.position.set(x + Math.sin(index + layer) * 0.25, height * 0.62 + layer * 0.38, z)
        shrubs.add(canopy)
      }
    }
  }
  scene.add(shrubs)
}

function createParticles(count) {
  const positions = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    positions[index * 3] = (Math.random() - 0.5) * 36
    positions[index * 3 + 1] = Math.random() * 13 + 0.6
    positions[index * 3 + 2] = (Math.random() - 0.5) * 38 - 5
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  return new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xc8c9e2, size: 0.045, transparent: true, opacity: 0.55, sizeAttenuation: true, depthWrite: false }))
}
