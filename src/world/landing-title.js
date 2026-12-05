import * as THREE from 'three'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import titleTypeface from './landing-title.typeface.json'
import { landingAmpersandPath } from '../data/landing-title.js'

const TITLE_LINES = [
  { selector: '[data-title-line="first"]', kind: 'text', face: 0xf7faff, side: 0x5d7190, delay: 0 },
  { selector: '[data-title-ampersand]', kind: 'ampersand', face: 0xf7faff, side: 0x8aa3c5, delay: 145 },
  { selector: '[data-title-line="second"]', kind: 'text', face: 0xdce7f7, side: 0x4e6380, delay: 290 },
  { selector: '[data-title-archive]', kind: 'text', face: 0xcbd9ed, side: 0x60748f, delay: 435, italic: true }
]

const mountedTitleHosts = new WeakMap()

export function mountLandingTitle(host, { reducedMotion = false } = {}) {
  if (!host || !host.isConnected) return () => {}
  if (mountedTitleHosts.has(host)) return mountedTitleHosts.get(host)

  let renderer
  let environmentTarget
  let environmentSource
  let resizeObserver
  let frame = 0
  let disposed = false
  let reduced = Boolean(reducedMotion)
  let lastRender = 0
  let startTime = 0
  const frameInterval = window.innerWidth <= 700 ? 1000 / 20 : 1000 / 30
  const geometries = []
  const materials = []
  const titleItems = []
  const titleElement = host.parentElement?.querySelector('.welcome__title')
  const titleWrap = host.parentElement
  const pointerTarget = titleWrap?.parentElement

  if (!titleElement || !titleWrap) return () => {}

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 1800)
  camera.position.set(0, 0, 850)
  camera.lookAt(0, 0, 0)

  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  } catch {
    host.dataset.titleFallback = 'true'
    return () => {}
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.18
  renderer.setClearColor(0x07090d, 0)
  renderer.domElement.setAttribute('aria-hidden', 'true')
  renderer.domElement.setAttribute('tabindex', '-1')

  let font
  try {
    font = new FontLoader().parse(titleTypeface)
    const requiredGlyphs = [...new Set('NINDYAZASHA SYAUQI ABIDARCHIVE')]
    if (!font?.generateShapes || requiredGlyphs.some((glyph) => !font.data.glyphs[glyph])) throw new Error('The landing typeface is incomplete.')
  } catch {
    host.dataset.titleFallback = 'true'
    renderer.dispose()
    renderer.forceContextLoss()
    return () => {}
  }

  const ambientLight = new THREE.HemisphereLight(0xf4f8ff, 0x17243b, 1.6)
  const silverKeyLight = new THREE.DirectionalLight(0xf8fbff, 4.2)
  const graphiteFill = new THREE.DirectionalLight(0xa9c1e3, 3.4)
  const edgeLight = new THREE.PointLight(0xc5daf8, 14, 780, 1.7)
  silverKeyLight.position.set(-190, 220, 320)
  graphiteFill.position.set(250, 55, 210)
  edgeLight.position.set(0, -100, 250)
  scene.add(ambientLight, silverKeyLight, graphiteFill, edgeLight)

  let generatedEnvironment
  try {
    generatedEnvironment = createEnvironment(renderer)
  } catch {
    host.dataset.titleFallback = 'true'
    renderer.dispose()
    renderer.forceContextLoss()
    return () => {}
  }
  environmentTarget = generatedEnvironment.target
  environmentSource = generatedEnvironment.source
  scene.environment = environmentTarget.texture
  const createFaceMaterials = (face, side) => {
    const pair = [
      new THREE.MeshStandardMaterial({
        color: face,
        metalness: 0.88,
        roughness: 0.23,
        envMapIntensity: 1.8,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide
      }),
      new THREE.MeshStandardMaterial({
        color: side,
        metalness: 0.82,
        roughness: 0.3,
        emissive: 0x293951,
        emissiveIntensity: 0.18,
        envMapIntensity: 1.4,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide
      })
    ]
    materials.push(...pair)
    return pair
  }

  const titleGroup = new THREE.Group()
  scene.add(titleGroup)

  TITLE_LINES.forEach(({ selector, kind, face, side, delay, italic = false }) => {
    const element = titleWrap.querySelector(selector)
    if (!element) return
    const geometry = kind === 'ampersand'
      ? createAmpersandGeometry()
      : new TextGeometry(element.textContent.trim(), {
        font,
        size: 120,
        depth: 9,
        curveSegments: 8,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelThickness: 1.65,
        bevelSize: 1.05,
        steps: 1
      })
    if (italic) geometry.applyMatrix4(new THREE.Matrix4().set(
      1, .16, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    ))
    geometry.computeBoundingBox()
    const bounds = geometry.boundingBox
    const width = Math.max(bounds.max.x - bounds.min.x, 1)
    const height = Math.max(bounds.max.y - bounds.min.y, 1)
    geometry.translate(-(bounds.min.x + bounds.max.x) / 2, -(bounds.min.y + bounds.max.y) / 2, -4.5)
    geometries.push(geometry)

    const itemMaterials = kind === 'ampersand'
      ? [new THREE.MeshStandardMaterial({ color: face, metalness: .92, roughness: .19, envMapIntensity: 2, emissive: 0x506a92, emissiveIntensity: .2, transparent: true, opacity: 0 })]
      : createFaceMaterials(face, side)
    if (kind === 'ampersand') materials.push(...itemMaterials)
    const mesh = new THREE.Mesh(geometry, kind === 'ampersand' ? itemMaterials[0] : itemMaterials)
    mesh.rotation.x = 0.08
    mesh.scale.set(.975, .975, 1)
    mesh.userData.introDelay = delay
    mesh.userData.introWidth = width
    mesh.userData.introHeight = height
    titleGroup.add(mesh)
    titleItems.push({ element, mesh, geometry, materials: itemMaterials, kind })
  })

  const orbitMaterial = new THREE.MeshStandardMaterial({ color: 0xc2d2ea, metalness: .92, roughness: .18, envMapIntensity: 1.7 })
  const orbitGeometry = new THREE.TorusGeometry(1, .012, 8, 96)
  const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial)
  orbit.rotation.set(.2, -.12, -.31)
  orbit.position.z = 2.5
  titleGroup.add(orbit)
  geometries.push(orbitGeometry)
  materials.push(orbitMaterial)

  const starGroup = new THREE.Group()
  const starGeometry = new THREE.OctahedronGeometry(2.7, 0)
  const starMaterial = new THREE.MeshStandardMaterial({ color: 0xfafcff, emissive: 0xb5c9e8, emissiveIntensity: 1.2, metalness: .74, roughness: .17 })
  const orbitStar = new THREE.Mesh(starGeometry, starMaterial)
  starGroup.add(orbitStar)
  titleGroup.add(starGroup)
  geometries.push(starGeometry)
  materials.push(starMaterial)

  let stageRect = null
  let ampersandWidth = 0
  let ampersandHeight = 0
  let pointerX = 0
  let pointerY = 0
  let targetX = 0
  let targetY = 0

  const fitTitle = () => {
    if (disposed) return
    const rect = host.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    stageRect = rect
    const pixelRatio = Math.min(window.devicePixelRatio || 1, window.innerWidth <= 700 ? 1 : 1.5)
    if (renderer.getPixelRatio() !== pixelRatio) renderer.setPixelRatio(pixelRatio)
    camera.left = -rect.width / 2
    camera.right = rect.width / 2
    camera.top = rect.height / 2
    camera.bottom = -rect.height / 2
    camera.updateProjectionMatrix()
    renderer.setSize(rect.width, rect.height, false)

    for (const item of titleItems) {
      const lineRect = item.element.getBoundingClientRect()
      const mesh = item.mesh
      mesh.position.x = lineRect.left - rect.left + lineRect.width / 2 - rect.width / 2
      mesh.position.y = rect.height / 2 - (lineRect.top - rect.top + lineRect.height / 2)
      const scaleX = lineRect.width / item.mesh.userData.introWidth
      const scaleY = lineRect.height / item.mesh.userData.introHeight
      if (item.kind === 'ampersand') {
        const scale = Math.min(scaleX, scaleY)
        mesh.scale.set(scale, scale, 1)
      } else mesh.scale.set(scaleX, scaleY, 1)
      if (item.element.matches('[data-title-ampersand]')) {
        ampersandWidth = lineRect.width
        ampersandHeight = lineRect.height
        orbit.position.set(mesh.position.x, mesh.position.y, 2.5)
        orbit.scale.set(Math.max(lineRect.width * .43, 16), Math.max(lineRect.height * .2, 13), 1)
        starGroup.position.set(mesh.position.x, mesh.position.y, 10)
      }
    }

    draw(performance.now())
  }

  const revealItems = (now) => {
    if (!startTime) startTime = now
    const elapsed = now - startTime
    for (const item of titleItems) {
      const progress = THREE.MathUtils.clamp((elapsed - item.mesh.userData.introDelay) / 760, 0, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      item.mesh.rotation.x = .08 * (1 - eased)
      item.mesh.scale.z = .12 + .88 * eased
      for (const material of item.materials) {
        material.opacity = eased
        if (progress >= 1 && material.transparent) {
          material.transparent = false
          material.needsUpdate = true
        }
      }
    }
    return elapsed < 145 + 760
  }

  const draw = (now = performance.now()) => {
    if (disposed || !renderer) return
    if (!reduced) {
      targetX += (pointerY * .028 - targetX) * .07
      targetY += (pointerX * .035 - targetY) * .07
      titleGroup.rotation.x = targetX
      titleGroup.rotation.y = targetY
      if (ampersandWidth && ampersandHeight) {
        const angle = now * .00012 - Math.PI * .42
        orbitStar.position.set(Math.cos(angle) * ampersandWidth * .43, Math.sin(angle) * ampersandHeight * .2, 10)
      }
      silverKeyLight.position.x = -190 + Math.sin(now * .0002) * 58
      silverKeyLight.position.y = 220 + Math.cos(now * .00017) * 24
      const revealing = revealItems(now)
      renderer.render(scene, camera)
      if (revealing) startTime ||= now
      return
    }
    for (const item of titleItems) {
      item.mesh.rotation.x = 0
      item.mesh.scale.z = 1
      for (const material of item.materials) {
        material.opacity = 1
        material.transparent = false
        material.needsUpdate = true
      }
    }
    titleGroup.rotation.set(0, 0, 0)
    renderer.render(scene, camera)
  }

  const animate = (now) => {
    frame = 0
    if (disposed || reduced || document.hidden) return
    if (now - lastRender >= frameInterval) {
      lastRender = now
      draw(now)
    }
    frame = window.requestAnimationFrame(animate)
  }

  const startAnimation = () => {
    if (reduced || disposed || document.hidden || frame) return
    frame = window.requestAnimationFrame(animate)
  }
  const handlePointerMove = (event) => {
    if (reduced || event.pointerType === 'touch' || !stageRect) return
    pointerX = THREE.MathUtils.clamp((event.clientX - stageRect.left) / stageRect.width * 2 - 1, -1, 1)
    pointerY = THREE.MathUtils.clamp((event.clientY - stageRect.top) / stageRect.height * 2 - 1, -1, 1)
    startAnimation()
  }
  const handleMotionPreference = (event) => {
    reduced = Boolean(event.detail?.reduced)
    if (reduced) {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
      draw(performance.now())
    } else startAnimation()
  }
  const handleVisibility = () => {
    if (document.hidden) {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
    } else if (!reduced) startAnimation()
    else draw(performance.now())
  }
  const handleContextLost = (event) => {
    event.preventDefault()
    titleWrap.classList.remove('welcome__title-wrap--3d')
    host.dataset.titleFallback = 'true'
    if (frame) window.cancelAnimationFrame(frame)
    frame = 0
  }

  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false)
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(fitTitle)
    resizeObserver.observe(host)
  } else window.addEventListener('resize', fitTitle, { passive: true })
  pointerTarget?.addEventListener('pointermove', handlePointerMove, { passive: true })
  window.addEventListener('eternally-ily:reduced-motion', handleMotionPreference)
  document.addEventListener('visibilitychange', handleVisibility)

  host.replaceChildren(renderer.domElement)
  host.dataset.titleFallback = 'false'
  titleWrap.classList.add('welcome__title-wrap--3d')
  fitTitle()
  if (reduced) draw(performance.now())
  else startAnimation()

  const cleanup = () => {
    if (disposed) return
    disposed = true
    if (frame) window.cancelAnimationFrame(frame)
    resizeObserver?.disconnect()
    if (!resizeObserver) window.removeEventListener('resize', fitTitle)
    pointerTarget?.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('eternally-ily:reduced-motion', handleMotionPreference)
    document.removeEventListener('visibilitychange', handleVisibility)
    renderer.domElement.removeEventListener('webglcontextlost', handleContextLost, false)
    titleWrap.classList.remove('welcome__title-wrap--3d')
    host.replaceChildren()
    for (const geometry of geometries) geometry.dispose()
    for (const material of materials) material.dispose()
    environmentSource?.dispose()
    environmentTarget?.dispose()
    renderer?.dispose()
    renderer?.forceContextLoss()
    mountedTitleHosts.delete(host)
  }
  mountedTitleHosts.set(host, cleanup)
  return cleanup
}

function createEnvironment(renderer) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const context = canvas.getContext('2d')
  const base = context.createLinearGradient(0, 0, 512, 256)
  base.addColorStop(0, '#263952')
  base.addColorStop(.16, '#7189AA')
  base.addColorStop(.33, '#F4F8FF')
  base.addColorStop(.48, '#607A9C')
  base.addColorStop(.62, '#DAE7F7')
  base.addColorStop(.79, '#344B69')
  base.addColorStop(1, '#0E1728')
  context.fillStyle = base
  context.fillRect(0, 0, canvas.width, canvas.height)

  const platinumGlint = context.createRadialGradient(352, 70, 2, 352, 70, 115)
  platinumGlint.addColorStop(0, 'rgba(246, 250, 255, .76)')
  platinumGlint.addColorStop(.24, 'rgba(205, 221, 245, .34)')
  platinumGlint.addColorStop(1, 'rgba(205, 221, 245, 0)')
  context.fillStyle = platinumGlint
  context.fillRect(220, 0, 264, 210)

  const silverHaze = context.createRadialGradient(130, 170, 1, 130, 170, 148)
  silverHaze.addColorStop(0, 'rgba(204, 222, 250, .55)')
  silverHaze.addColorStop(.3, 'rgba(115, 147, 193, .22)')
  silverHaze.addColorStop(1, 'rgba(115, 147, 193, 0)')
  context.fillStyle = silverHaze
  context.fillRect(0, 30, 305, 226)

  const source = new THREE.CanvasTexture(canvas)
  source.mapping = THREE.EquirectangularReflectionMapping
  source.colorSpace = THREE.SRGBColorSpace
  const generator = new THREE.PMREMGenerator(renderer)
  const target = generator.fromEquirectangular(source)
  generator.dispose()
  return { source, target }
}

function createAmpersandGeometry() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${landingAmpersandPath}"/></svg>`
  const parsed = new SVGLoader().parse(svg)
  const subPath = parsed.paths.flatMap((path) => path.subPaths)[0]
  if (!subPath) throw new Error('The landing ampersand shape is unavailable.')

  const points = subPath.getPoints(180).map((point) => new THREE.Vector3(point.x, 50 - point.y, 0))
  const center = new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3())
  points.forEach((point) => point.sub(center))
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal')
  const geometry = new THREE.TubeGeometry(curve, 240, 1.75, 10, false)
  geometry.computeBoundingBox()
  return geometry
}
