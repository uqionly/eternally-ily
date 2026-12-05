import * as THREE from 'three'

const orbitDefinitions = [
  { radius: 1.42, tilt: 0.18, speed: 0.18, precession: 0.018, color: 0xdce5f2, planet: 0xc98fa5, size: 0.12 },
  { radius: 2.08, tilt: -0.31, speed: -0.12, precession: -0.014, color: 0xa99acb, planet: 0xdce5f2, size: 0.145 },
  { radius: 2.78, tilt: 0.11, speed: 0.075, precession: 0.01, color: 0xb6a88c, planet: 0x8fa2c0, size: 0.16 }
]

export function createOrrery() {
  const orrery = new THREE.Group()
  const centerAssembly = new THREE.Group()
  const coreMaterial = new THREE.MeshPhysicalMaterial({ color: 0xdce5f2, emissive: 0x66769b, emissiveIntensity: 0.24, metalness: 0.12, roughness: 0.2, clearcoat: 0.85, clearcoatRoughness: 0.16 })
  const silverMaterial = new THREE.MeshPhysicalMaterial({ color: 0xdce5f2, metalness: 0.94, roughness: 0.22, clearcoat: 0.34 })
  const lavenderMaterial = new THREE.MeshPhysicalMaterial({ color: 0xa99acb, emissive: 0x403850, emissiveIntensity: 0.12, metalness: 0.88, roughness: 0.24 })
  const warmMetalMaterial = new THREE.MeshStandardMaterial({ color: 0xb6a88c, metalness: 0.9, roughness: 0.27 })
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 32), coreMaterial)
  centerAssembly.add(core)

  const latitude = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.018, 8, 72), silverMaterial)
  latitude.rotation.x = 1.02
  const inclinedBand = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.012, 6, 72), lavenderMaterial)
  inclinedBand.rotation.set(0.74, 0.32, -0.42)
  const meridian = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.009, 6, 72), silverMaterial)
  meridian.rotation.y = Math.PI / 2
  centerAssembly.add(latitude, inclinedBand, meridian)
  orrery.add(centerAssembly)
  orrery.add(new THREE.PointLight(0xc2b8e0, 2.2, 5.5, 2))

  const orbitalPlanes = []
  orbitDefinitions.forEach((definition, index) => {
    const plane = new THREE.Group()
    plane.rotation.x = 1.05 + definition.tilt
    plane.userData.precession = definition.precession

    const ringMaterial = index === 0 ? silverMaterial : index === 1 ? lavenderMaterial : warmMetalMaterial
    const primaryRing = new THREE.Mesh(new THREE.TorusGeometry(definition.radius, 0.026, 8, 112), ringMaterial)
    const fineRing = new THREE.Mesh(new THREE.TorusGeometry(definition.radius - 0.075, 0.006, 5, 112), silverMaterial)
    plane.add(primaryRing, fineRing)

    const track = new THREE.Group()
    track.userData.speed = definition.speed
    const planetMaterial = new THREE.MeshPhysicalMaterial({ color: definition.planet, emissive: definition.planet, emissiveIntensity: 0.14, metalness: 0.24, roughness: 0.28, clearcoat: 0.72, clearcoatRoughness: 0.2 })
    const planet = new THREE.Mesh(new THREE.SphereGeometry(definition.size, 20, 16), planetMaterial)
    planet.position.set(definition.radius, 0, 0)
    track.add(planet)

    const satelliteOrbit = new THREE.Group()
    satelliteOrbit.position.copy(planet.position)
    const satelliteTrack = new THREE.Mesh(new THREE.TorusGeometry(definition.size * 1.55, 0.004, 4, 28), silverMaterial)
    satelliteTrack.rotation.x = Math.PI / 2
    const satellite = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), silverMaterial)
    satellite.position.x = definition.size * 1.55
    satelliteOrbit.add(satelliteTrack, satellite)
    track.add(satelliteOrbit)
    track.userData.satelliteOrbit = satelliteOrbit
    plane.add(track)

    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), ringMaterial)
    marker.position.set(-definition.radius, 0, 0)
    plane.add(marker)
    plane.userData.track = track
    orbitalPlanes.push(plane)
    orrery.add(plane)
  })

  orrery.userData.centerAssembly = centerAssembly
  orrery.userData.orbitalPlanes = orbitalPlanes
  orrery.position.set(0, 5.2, -2.5)
  return orrery
}

export function updateOrrery(orrery, elapsed, reducedMotion) {
  if (reducedMotion) return
  if (orrery.userData.centerAssembly) orrery.userData.centerAssembly.rotation.y = elapsed * 0.035
  for (const plane of orrery.userData.orbitalPlanes || []) {
    plane.rotation.y = elapsed * plane.userData.precession
    plane.userData.track.rotation.z = elapsed * plane.userData.track.userData.speed
    plane.userData.track.userData.satelliteOrbit.rotation.z = elapsed * 0.42
  }
}
