import * as THREE from 'three'
import { gsap } from 'gsap'

const positions = [
  [-6.55, 0, 1.5], [-6.55, 0, -5], [-6.55, 0, -11],
  [6.55, 0, 1.5], [6.55, 0, -5], [6.55, 0, -11]
]

export function createPortals({ scene, overlay, rooms, onSelect }) {
  const group = new THREE.Group()
  const targets = []
  const labels = []
  rooms.forEach((room, index) => {
    const portal = createPortal(room, positions[index])
    group.add(portal.group)
    targets.push(portal.target)
    const label = document.createElement('button')
    const side = index < 3 ? 'left' : 'right'
    const row = index % 3
    label.className = `portal-label portal-label--${side}`
    label.type = 'button'
    label.dataset.side = side
    label.style.gridColumn = side === 'left' ? '1' : '3'
    label.style.gridRow = String(row + 1)
    label.innerHTML = `<span>${room.number}</span><strong>${room.title}</strong><small>${room.description}</small>`
    label.addEventListener('click', () => onSelect(room.id))
    overlay.appendChild(label)
    labels.push(label)
  })
  scene.add(group)

  return {
    group,
    targets,
    labels,
    highlight(target) {
      targets.forEach((candidate) => {
        const active = candidate === target
        gsap.to(candidate.material, { emissiveIntensity: active ? 1.4 : 0.42, duration: 0.45, overwrite: true })
        candidate.parent?.scale.setScalar(active ? 1.035 : 1)
      })
    },
    dispose() {
      labels.forEach((label) => label.remove())
      group.traverse(disposeObject)
    }
  }
}

function createPortal(room, [x, y, z]) {
  const group = new THREE.Group()
  group.userData.roomId = room.id
  group.rotation.y = x < 0 ? -0.14 : 0.14
  const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x253653, metalness: 0.82, roughness: 0.28, emissive: 0x11172b, emissiveIntensity: 0.2 })
  const glowColor = { 'muted-blue': 0x7f9bbd, lavender: 0xa99acb, 'muted-rose': 0xc98fa5, 'moon-silver': 0xdce5f2, 'starlight-cream': 0xf4eedf, 'deep-indigo': 0x6d7fa6 }[room.visualIdentity] || 0xa99acb
  const glowMaterial = new THREE.MeshStandardMaterial({ color: glowColor, emissive: glowColor, emissiveIntensity: 0.42, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.7, 0.42), frameMaterial)
  const right = left.clone()
  left.position.x = -1.18
  right.position.x = 1.18
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.18, 0.42), frameMaterial)
  top.position.y = 2.25
  const cap = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.09, 8, 28, Math.PI), frameMaterial)
  cap.rotation.z = Math.PI
  cap.position.y = 2.15
  const doorway = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 4.2), glowMaterial)
  doorway.position.z = 0.07
  doorway.userData.roomId = room.id
  const step = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.16, 0.72), frameMaterial)
  step.position.set(0, 0.08, 0.08)
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), glowMaterial)
  finial.position.set(0, 2.62, 0)
  group.add(left, right, top, cap, doorway, step, finial)
  group.position.set(x, 2.4, z)
  return { group, target: doorway }
}

function disposeObject(object) {
  object.geometry?.dispose()
  if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
  else object.material?.dispose()
}
