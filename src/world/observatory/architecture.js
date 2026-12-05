import * as THREE from 'three'

export function createArchitecture(materials) {
  const hall = new THREE.Group()
  const structure = new THREE.Group()
  const { stone, silver, glass } = materials

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 26), materials.floor)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0
  structure.add(floor)

  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(18, 9, 0.35), stone)
  rearWall.position.set(0, 4.5, -12.7)
  structure.add(rearWall)

  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 9, 26), stone)
    sideWall.position.set(side * 9, 4.5, 0)
    structure.add(sideWall)
    for (const z of [8, 3, -2, -7, -12]) structure.add(createColumn(side * 7.2, z, materials))
    for (const z of [5.5, 0.5, -4.5, -9.5]) structure.add(createWallPanel(side, z, materials))
  }

  const ceiling = new THREE.Mesh(new THREE.SphereGeometry(9.15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), glass)
  ceiling.position.set(0, 8.55, -0.5)
  ceiling.scale.set(1, 0.62, 1.48)
  structure.add(ceiling)

  for (const z of [8, 3, -2, -7, -12]) structure.add(createVaultRib(z, silver))
  for (const side of [-1, 1]) for (const z of [8, 3, -2, -7, -12]) structure.add(createWallArch(side, z, silver))

  const backDetail = new THREE.Mesh(new THREE.BoxGeometry(13, 0.06, 0.06), silver)
  backDetail.position.set(0, 7.6, -12.45)
  structure.add(backDetail)
  hall.add(structure)
  return hall
}

function createColumn(x, z, materials) {
  const column = new THREE.Group()
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.5, 8.2, 16), materials.stone)
  shaft.position.y = 4.1
  const shaftTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.1, 16), materials.silver)
  shaftTrim.position.y = 1.05
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.34, 1.3), materials.silver)
  base.position.y = 0.15
  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.92), materials.lavender)
  baseTrim.position.y = 0.38
  const capital = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, 1.5), materials.silver)
  capital.position.y = 8.25
  const capitalTrim = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.14, 1.05), materials.lavender)
  capitalTrim.position.y = 8.52
  column.add(shaft, shaftTrim, base, baseTrim, capital, capitalTrim)
  column.position.set(x, 0, z)
  return column
}

function createVaultRib(z, material) {
  const points = []
  for (let step = 0; step <= 16; step += 1) {
    const angle = Math.PI - (Math.PI * step) / 16
    points.push(new THREE.Vector3(Math.cos(angle) * 8.65, 8.52 + Math.sin(angle) * 4.2, z))
  }
  const curve = new THREE.CatmullRomCurve3(points)
  const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.045, 6, false), material)
  rib.userData.architecturalDetail = true
  return rib
}

function createWallArch(side, z, material) {
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.055, 6, 24, Math.PI), material)
  arch.rotation.z = Math.PI
  arch.rotation.y = side * Math.PI / 2
  arch.position.set(side * 8.52, 6.35, z)
  const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.38, 0.18), material)
  keystone.position.set(side * 8.52, 7.73, z)
  const group = new THREE.Group()
  group.add(arch, keystone)
  return group
}

function createWallPanel(side, z, materials) {
  const panel = new THREE.Group()
  const backing = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.55, 3.45), materials.stone)
  backing.position.set(side * 8.78, 4.65, z)
  panel.add(backing)

  const vertical = new THREE.BoxGeometry(0.06, 2.45, 0.035)
  const horizontal = new THREE.BoxGeometry(0.06, 0.035, 3.25)
  for (const offset of [-1.62, 1.62]) {
    const stile = new THREE.Mesh(vertical, materials.silver)
    stile.position.set(side * 8.73, 4.65, z + offset)
    panel.add(stile)
  }
  for (const y of [3.43, 5.87]) {
    const rail = new THREE.Mesh(horizontal, materials.silver)
    rail.position.set(side * 8.73, y, z)
    panel.add(rail)
  }

  const inset = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.78, 0.028), materials.silver)
  inset.position.set(side * 8.72, 4.65, z)
  panel.add(inset)
  const rosette = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), materials.lavender)
  rosette.position.set(side * 8.69, 5.95, z)
  panel.add(rosette)
  return panel
}
