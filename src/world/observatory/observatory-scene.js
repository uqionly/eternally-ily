import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { createArchitecture } from './architecture.js'
import { createCeilingGlow } from './ceiling.js'
import { createFloorDetails } from './floor.js'
import { createLighting } from './lighting.js'
import { createOrrery, updateOrrery } from './orrery.js'
import { createPortals } from './portals.js'
import { createStarfield } from './starfield.js'
import { createCamera, updateCamera } from './camera.js'
import { createInteractions } from './interactions.js'

export function createObservatoryScene({ mount, rooms, reducedMotion = false, onPortalSelect }) {
  try {
    return createWebGLScene({ mount, rooms, reducedMotion, onPortalSelect })
  } catch (error) {
    mount.dataset.sceneFallback = error instanceof Error ? error.name : 'unknown'
    if (import.meta.env.DEV) console.warn('The Observatory is using its accessible fallback because WebGL could not start.', error)
    return createFallback(mount, rooms, onPortalSelect)
  }
}

function createWebGLScene({ mount, rooms, reducedMotion = false, onPortalSelect }) {
  const overlay = mount.querySelector('[data-portal-overlay]')
  const canvas = getCanvas(mount)
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x080b18)
  const camera = createCamera(mount)
  const quality = getSceneQuality(reducedMotion)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'high' ? 1.5 : quality === 'medium' ? 1.2 : 1))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.04
  renderer.domElement.className = 'observatory-canvas'
  canvas.appendChild(renderer.domElement)

  const materials = {
    floor: new THREE.MeshStandardMaterial({ color: 0x0b1021, metalness: 0.8, roughness: 0.27 }),
    stone: new THREE.MeshStandardMaterial({ color: 0x11172b, metalness: 0.35, roughness: 0.55 }),
    silver: new THREE.MeshStandardMaterial({ color: 0xdce5f2, metalness: 0.9, roughness: 0.24 }),
    lavender: new THREE.MeshStandardMaterial({ color: 0xa99acb, emissive: 0xa99acb, emissiveIntensity: 0.3, metalness: 0.45, roughness: 0.4 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x253653, transparent: true, opacity: 0.13, metalness: 0.05, roughness: 0.3, side: THREE.DoubleSide })
  }
  scene.add(createArchitecture(materials), createFloorDetails(materials), createCeilingGlow())
  createLighting(scene)
  if (quality !== 'low') scene.add(createAtmosphericRays())
  const stars = createStarfield(quality === 'high' ? 480 : quality === 'medium' ? 300 : 140)
  scene.add(stars)
  const orrery = createOrrery()
  scene.add(orrery)
  const portals = createPortals({ scene, overlay, rooms, onSelect: onPortalSelect })
  const removeInteractions = createInteractions({ renderer, camera, portals, onSelect: onPortalSelect })
  let composer = null
  let bloomPass = null
  if (quality !== 'low') {
    try {
      composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(scene, camera))
      bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), quality === 'high' ? 0.52 : 0.24, 0.28, quality === 'high' ? 0.82 : 0.9)
      composer.addPass(bloomPass)
      composer.addPass(new OutputPass())
    } catch {
      composer?.dispose?.()
      composer = null
      bloomPass = null
    }
  }
  let frame = 0
  let disposed = false
  let motionReduced = Boolean(reducedMotion)
  const startedAt = performance.now()
  const onMotionChange = (event) => { motionReduced = Boolean(event.detail?.reduced) }

  const resize = () => {
    const width = Math.max(1, canvas.clientWidth)
    const height = Math.max(1, canvas.clientHeight)
    renderer.setSize(width, height, false)
    composer?.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  const animate = () => {
    if (disposed) return
    frame = requestAnimationFrame(animate)
    const elapsed = (performance.now() - startedAt) / 1000
    updateOrrery(orrery, elapsed, motionReduced)
    if (!motionReduced) stars.rotation.y = elapsed * 0.002
    updateCamera(camera, motionReduced)
    if (composer) composer.render()
    else renderer.render(scene, camera)
  }
  window.addEventListener('resize', resize)
  window.addEventListener('eternally-ily:reduced-motion', onMotionChange)
  resize()
  animate()

  return {
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('eternally-ily:reduced-motion', onMotionChange)
      removeInteractions()
      portals.dispose()
      bloomPass?.dispose?.()
      composer?.dispose?.()
      scene.traverse((object) => { object.geometry?.dispose(); object.material?.dispose?.() })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}

function getSceneQuality(reducedMotion) {
  if (reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || window.innerWidth < 700) return 'low'
  const cores = navigator.hardwareConcurrency || 4
  const memory = navigator.deviceMemory || 4
  if (window.innerWidth >= 1440 && cores >= 6 && memory >= 4 && (window.devicePixelRatio || 1) <= 1.5) return 'high'
  return 'medium'
}

function createAtmosphericRays() {
  const group = new THREE.Group()
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { rayColor: { value: new THREE.Color(0xa99acb) }, rayOpacity: { value: 0.075 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vUv; uniform vec3 rayColor; uniform float rayOpacity; void main(){ float spread = mix(0.025, 0.2, 1.0 - vUv.y); float beam = 1.0 - smoothstep(spread * 0.32, spread, abs(vUv.x - 0.5)); float fade = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.76, 1.0, vUv.y)); gl_FragColor = vec4(rayColor, beam * fade * rayOpacity); }'
  })
  for (const [x, y, z, rotation] of [[-5.2, 7.5, -9, -0.16], [5.5, 8.1, -10.5, 0.13]]) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(9, 18), material)
    ray.position.set(x, y, z)
    ray.rotation.z = rotation
    group.add(ray)
  }
  return group
}

function createFallback(mount, rooms, onPortalSelect) {
  const canvas = getCanvas(mount)
  canvas.innerHTML = `<div class="observatory-fallback__ceiling" aria-hidden="true"></div><div class="observatory-fallback__orrery" aria-hidden="true">✦</div><p class="observatory-fallback__message">The observatory is resting in its quiet mode.</p><div class="fallback-portals">${rooms.map((room) => `<button class="fallback-portal" data-fallback-room="${room.id}"><span>${room.number}</span><strong>${room.title}</strong><small>${room.description}</small></button>`).join('')}</div>`
  canvas.querySelectorAll('[data-fallback-room]').forEach((button) => button.addEventListener('click', () => onPortalSelect(button.dataset.fallbackRoom, () => {})))
  return { dispose() { canvas.innerHTML = ''; delete mount.dataset.sceneFallback } }
}

function getCanvas(mount) {
  return mount.matches('[data-observatory-canvas]') ? mount : mount.querySelector('[data-observatory-canvas]')
}
