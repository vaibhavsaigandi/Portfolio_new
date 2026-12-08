// "Index" in 3D, plus the paper cards around him. Coordinates follow the 220x240
// drawing in Illustration.tsx, so one unit is one drawing unit.
import * as THREE from 'three'

const INK = 3.2 // outline thickness

export type Materials = ReturnType<typeof makeMaterials>

export function makeMaterials() {
  const ramp = new THREE.DataTexture(new Uint8Array([190, 232, 255]), 3, 1, THREE.RedFormat)
  ramp.needsUpdate = true
  return {
    paper: new THREE.MeshToonMaterial({ gradientMap: ramp }),
    ink: new THREE.MeshBasicMaterial(),
    outline: new THREE.MeshBasicMaterial({ side: THREE.BackSide }),
    glass: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.08, depthWrite: false }),
    // The detective's hat keeps the same colours in every theme.
    felt: new THREE.MeshToonMaterial({ color: '#4d4d4d', gradientMap: ramp }),
    band: new THREE.MeshToonMaterial({ color: '#f5f5f5', gradientMap: ramp }),
    ramp,
  }
}

const at = (x: number, y: number, z = 0) => new THREE.Vector3(x - 110, 120 - y, z)

// Move each corner of a polygon outwards by d (for the outline behind a flat shape).
function grow(points: THREE.Vector2[], d: number) {
  const area = THREE.ShapeUtils.area(points)
  return points.map((p, i) => {
    const prev = points[(i + points.length - 1) % points.length]
    const next = points[(i + 1) % points.length]
    const normal = (a: THREE.Vector2, b: THREE.Vector2) => {
      const e = b.clone().sub(a).normalize()
      return area > 0 ? new THREE.Vector2(e.y, -e.x) : new THREE.Vector2(-e.y, e.x)
    }
    const a = normal(prev, p)
    const b = normal(p, next)
    return p.clone().add(a.clone().add(b).multiplyScalar(d / (1 + a.dot(b))))
  })
}

function slab(svg: [number, number][], depth: number, m: Materials) {
  const points = svg.map(([x, y]) => new THREE.Vector2(x - 110, 120 - y))
  const make = (pts: THREE.Vector2[], d: number, mat: THREE.Material) => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: d, bevelEnabled: false })
    geo.translate(0, 0, -d / 2)
    return new THREE.Mesh(geo, mat)
  }
  return new THREE.Group().add(make(points, depth, m.paper), make(grow(points, INK), depth + INK * 2, m.outline))
}

function ball(radius: number, m: Materials) {
  const geo = new THREE.SphereGeometry(radius, 24, 16)
  const hull = new THREE.Mesh(geo, m.outline)
  hull.scale.setScalar((radius + INK) / radius)
  return new THREE.Group().add(new THREE.Mesh(geo, m.paper), hull)
}

function stroke(points: THREE.Vector3[], radius: number, m: Materials) {
  const curve =
    points.length === 4
      ? new THREE.CubicBezierCurve3(points[0], points[1], points[2], points[3])
      : new THREE.LineCurve3(points[0], points[1])
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 32, radius, 8), m.ink)
}

export function makeIndex(m: Materials) {
  const body = new THREE.Group()
  body.add(slab([[54, 34], [144, 30], [170, 56], [166, 170], [56, 174]], 20, m))
  const fold = slab([[144, 31], [143, 57], [169, 56]], 3, m)
  fold.position.z = 13
  body.add(fold)
  body.add(stroke([at(70, 142, 14), at(152, 139, 14)], 1.6, m))
  body.add(stroke([at(70, 156, 14), at(130, 154, 14)], 1.6, m))

  // Eyes: the pupils are returned so they can follow the pointer.
  const pupils = ([[92, 82], [128, 81]] as const).map(([x, y]) => {
    const eye = ball(1, m)
    eye.children[1].scale.set(1.18, 1.14, 1.2)
    eye.scale.set(14, 19, 7)
    eye.position.copy(at(x, y, 13))
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(7, 20, 14), m.ink)
    pupil.position.copy(at(x, y, 21))
    pupil.userData.home = pupil.position.clone()
    body.add(eye, pupil)
    return pupil
  })

  const smile = new THREE.Shape()
  smile.moveTo(86 - 110, 120 - 110)
  smile.quadraticCurveTo(0, 2, 26, 12)
  smile.quadraticCurveTo(18, -16, 1, -16)
  smile.quadraticCurveTo(-18, -15, -24, 10)
  const mouth = new THREE.Mesh(new THREE.ShapeGeometry(smile, 16), m.ink)
  mouth.position.z = 13.5
  body.add(mouth)

  for (const leg of [
    [at(88, 168), at(84, 190), at(66, 192), at(74, 214)],
    [at(132, 168), at(138, 188), at(156, 192), at(146, 214)],
  ]) body.add(stroke(leg, 3, m))
  for (const x of [65, 155]) {
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), m.ink)
    shoe.scale.set(19, 9, 14)
    shoe.position.copy(at(x, 219, 4))
    body.add(shoe)
  }

  // Free arm, hinged at the shoulder so it can wave.
  const shoulder = at(55, 112)
  const wave = new THREE.Group()
  wave.position.copy(shoulder)
  const local = (v: THREE.Vector3) => v.sub(shoulder)
  wave.add(stroke([at(55, 112), at(26, 110), at(20, 140), at(34, 158)].map(local), 3, m))
  const hand = ball(10, m)
  hand.position.copy(local(at(34, 163)))
  wave.add(hand)
  body.add(wave)

  // Arm holding the magnifying glass.
  body.add(stroke([at(166, 122), at(188, 128), at(198, 118), at(192, 104)], 3, m))
  const grip = ball(10, m)
  grip.position.copy(at(192, 101))
  const rim = new THREE.Mesh(new THREE.TorusGeometry(23, 3.4, 12, 48), m.ink)
  rim.position.copy(at(192, 55))
  const lens = new THREE.Mesh(new THREE.CircleGeometry(22, 40), m.glass)
  lens.position.copy(rim.position)
  body.add(grip, rim, lens, stroke([at(192, 79), at(192, 92)], 3.4, m))

  // Detective's hat, shown in the night theme.
  const hat = new THREE.Group()
  const part = (top: number, bottom: number, tall: number, y: number, material: THREE.Material) => {
    const geo = new THREE.CylinderGeometry(top, bottom, tall, 40)
    const mesh = new THREE.Mesh(geo, material)
    const hull = new THREE.Mesh(geo, m.outline)
    hull.scale.set((bottom + 2.4) / bottom, (tall + 4.8) / tall, (bottom + 2.4) / bottom)
    mesh.position.y = hull.position.y = y
    hat.add(mesh, hull)
  }
  part(66, 68, 5, 0, m.felt)
  part(34, 41, 36, 20, m.felt)
  part(39.8, 41.6, 9, 8, m.band)
  hat.scale.z = 0.55
  hat.position.set(-8, 88, 0)
  hat.rotation.z = 0.1
  hat.visible = false
  body.add(hat)

  return { body, pupils, wave, hat }
}

export function makeCard(m: Materials) {
  const card = new THREE.Group()
  const face = new THREE.BoxGeometry(24, 31, 2.5)
  const hull = new THREE.Mesh(new THREE.BoxGeometry(27.6, 34.6, 6), m.outline)
  card.add(new THREE.Mesh(face, m.paper), hull)
  for (const [y, w] of [[6, 15], [0, 15], [-6, 9]]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(w, 1.8, 0.5), m.ink)
    line.position.set((w - 15) / 2, y, 1.6)
    card.add(line)
  }
  return card
}

export type Pose = { x: number; y: number; z: number; tilt: number; size: number }

// Where card i of n should be while a given section is on screen.
export function formation(section: string, i: number, n: number, time: number): Pose {
  const u = i / n
  if (section === 'skills') {
    const col = i % 4
    const row = Math.floor(i / 4)
    return { x: (col - 1.5) * 74, y: (1 - row) * 82 + Math.sin(time * 1.4 + i) * 4, z: -80, tilt: 0, size: 1 }
  }
  if (section === 'projects') {
    const a = (i - (n - 1) / 2) * 0.17
    return { x: Math.sin(a) * 170, y: Math.cos(a) * 170 - 65, z: -50 - i * 3, tilt: -a, size: 1.15 }
  }
  if (section === 'experience') {
    const rise = (u + time * 0.035) % 1
    const a = i * 1.1 + time * 0.35
    return { x: Math.cos(a) * 130, y: rise * 290 - 145, z: Math.sin(a) * 90, tilt: Math.sin(a) * 0.2, size: Math.min(1, Math.sin(rise * Math.PI) * 2.5) }
  }
  if (section === 'work') {
    const side = i % 2 ? 1 : -1
    return { x: side * 135, y: (Math.floor(i / 2) - 2.5) * 44, z: -30, tilt: side * 0.12, size: 1 }
  }
  if (section === 'contact') {
    const p = (u + time * 0.12) % 1
    return { x: Math.sin(i * 2.4) * 125 + Math.sin(time + i) * 8, y: p * 320 - 150, z: -40, tilt: Math.sin(time * 2 + i) * 0.35, size: Math.sin(p * Math.PI) }
  }
  const a = u * Math.PI * 2 + time * 0.35
  return { x: Math.cos(a) * 132, y: -48 - Math.sin(a) * 38, z: Math.sin(a) * 110, tilt: Math.cos(a) * 0.25, size: 0.9 }
}
