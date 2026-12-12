import * as T from 'three'
import type { Style } from './lessons'

type Parent = T.Object3D
type Point = [number, number, number]
const pi = Math.PI
const mat = (color: string, gloss = 12) =>
  new T.MeshPhongMaterial({
    color,
    shininess: gloss,
    specular: gloss > 20 ? 0x393143 : 0x120b0a,
  })
const skin = mat('#ffbf96')
const hair = mat('#663324', 24)
const gold = mat('#edc590', 42)
const tights = mat('#fff0ec')
const satin = mat('#dd9e99', 35)
const navy = mat('#231d45', 36)
const unit = new T.SphereGeometry(1, 32, 24)
function place<A extends Parent>(parent: Parent, child: A, x = 0, y = 0, z = 0) {
  parent.add(child)
  child.position.set(x, y, z)
  return child
}
function group(parent: Parent, x = 0, y = 0, z = 0) {
  return place(parent, new T.Group(), x, y, z)
}
function ball(
  parent: Parent,
  material: T.Material,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry = rx,
  rz = rx,
) {
  const mesh = place(parent, new T.Mesh(unit, material), x, y, z)
  mesh.scale.set(rx, ry, rz)
  return mesh
}
function tube(parent: Parent, material: T.Material, points: Point[], radius: number, closed = false) {
  const path = new T.CatmullRomCurve3(
    points.map((p) => new T.Vector3(...p)),
    closed,
  )
  return place(
    parent,
    new T.Mesh(new T.TubeGeometry(path, Math.max(24, points.length), radius, 7, closed), material),
  )
}

// A surface made of horizontal rings. Angle zero is the front of the costume.
function surface(
  parent: Parent,
  material: T.Material,
  n: number,
  m: number,
  point: (t: number, angle: number) => Point,
  shade?: (t: number, angle: number) => T.Color,
) {
  const verts: number[] = [],
    indices: number[] = [],
    colors: number[] = []
  for (let i = 0; i <= n; i++)
    for (let j = 0; j < m; j++) {
      const a = (j * 2 * pi) / m
      verts.push(...point(i / n, a))
      if (shade) colors.push(...shade(i / n, a).toArray())
      if (i < n) {
        const k = i * m + j,
          next = i * m + ((j + 1) % m)
        indices.push(k, k + m, next, next, k + m, next + m)
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  if (shade) geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return place(parent, new T.Mesh(geo, material))
}
function profile(parent: Parent, material: T.Material, rings: number[][], depth = 1) {
  return surface(parent, material, rings.length - 1, 32, (t, a) => {
    const [y, r] = rings[Math.round(t * (rings.length - 1))]
    return [Math.sin(a) * r, y, Math.cos(a) * r * depth]
  })
}
// Paint in radians so that the artwork follows the curved face during turns.
function paintFace(blink: boolean, surprised: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const c = canvas.getContext('2d')!
  c.fillStyle = '#ffbf96'
  c.fillRect(0, 0, 2048, 1024)
  c.translate(1024, 512)
  c.scale(1024 / pi, 1024 / pi)
  c.lineCap = 'round'
  function oval(x: number, y: number, w: number, h: number, fill: string | CanvasGradient) {
    c.fillStyle = fill
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, 2 * pi)
    c.fill()
  }
  function path(data: string, fill?: string, line?: string, width = 0.014) {
    const p = new Path2D(data)
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (line) {
      c.strokeStyle = line
      c.lineWidth = width
      c.stroke(p)
    }
  }
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    const blush = c.createRadialGradient(0.62, 0.34, 0.02, 0.62, 0.34, 0.31)
    blush.addColorStop(0, '#f87f7870')
    blush.addColorStop(1, '#ff777700')
    oval(0.62, 0.34, 0.34, 0.32, blush)
    c.translate(0.38, 0.095)
    c.scale(0.86, 0.86)
    path('M-.19 -.275 Q-.025 -.43 .22 -.275 Q0 -.365 -.19 -.275', '#744031', '#733820', 0.025)
    if (blink) {
      path('M-.16 .02 Q.01 .16 .22 -.012', undefined, '#412024', 0.033)
    } else {
      oval(0, 0, 0.208, 0.209, '#fffaf0')
      const iris = c.createLinearGradient(0, -0.15, 0, 0.18)
      iris.addColorStop(0, '#201833')
      iris.addColorStop(0.52, '#304a71')
      iris.addColorStop(1, '#67bfd5')
      oval(-0.013, 0, 0.168, 0.204, '#312434')
      oval(-0.013, 0, 0.15, 0.187, iris)
      oval(-0.014, -0.026, 0.112, 0.151, '#191428')
      path(
        'M-.2 .013 C-.19 -.22 .09 -.32 .206 -.093 L.275 -.125 Q.235 -.042 .198 -.038 Q.118 -.223 -.023 -.186 Q-.154 -.174 -.2 .013',
        '#351b23',
      )
      path('M.162 -.12 Q.215 -.112 .24 -.177 M.135 -.153 Q.175 -.155 .19 -.206', undefined, '#351b23', 0.023)
      c.scale(sign, 1)
      oval(-0.056, -0.089, 0.058, 0.061, 'white')
      oval(0.064, 0.069, 0.026, 0.029, '#fffafa')
      oval(-0.053, 0.14, 0.028, 0.012, '#b3eeff')
    }
    c.restore()
  }
  if (surprised) oval(0, 0.54, 0.095, 0.12, '#8c3c42')
  else {
    path('M-.256 .46 Q-.02 .564 .256 .46 Q.02 .806 -.256 .46', '#832e34', '#b24548', 0.022)
    path('M-.216 .479 Q0 .55 .22 .48 Q.15 .577 .02 .568 Q-.13 .58 -.216 .479', '#fffef6')
    path('M-.112 .596 Q0 .563 .114 .594 Q0 .666 -.112 .596', '#ff7985')
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function makeHead(parent: Parent, fabric: T.Material) {
  const head = group(parent, 0, 1.415, 0.045)
  head.scale.setScalar(0.83)
  const maps = [paintFace(false, false), paintFace(true, false), paintFace(false, true)]
  const faceMat = new T.MeshPhongMaterial({ map: maps[0], specular: 0x090606 })
  const faceGeo = new T.SphereGeometry(1, 80, 56)
  faceGeo.rotateY(-pi / 2)
  const positions = faceGeo.getAttribute('position')
  for (let i = 0; i < positions.count; i++) {
    // Taper the jaw below the cheeks.
    const y = Math.min(0, positions.getY(i) + 0.35)
    positions.setX(i, positions.getX(i) * (1 - 0.32 * y * y))
  }
  faceGeo.computeVertexNormals()
  const face = place(head, new T.Mesh(faceGeo, faceMat), 0, 0.68)
  face.scale.set(0.768, 0.795, 0.721)
  ball(head, skin, 0, 0.465, 0.694, 0.073, 0.052, 0.052)
  const capPoint = (t: number, a: number): Point => {
    const front = Math.max(0, Math.cos(a))
    const end = 1.82 - 1.02 * front ** 2.5 + 0.145 * Math.cos(5 * a) * front ** 4
    const v = t * end
    const rad = 0.825 + 0.007 * Math.sin(a * 34 + t * 2)
    return [
      rad * Math.sin(a) * Math.sin(v),
      0.694 + 0.854 * Math.cos(v),
      rad * Math.sin(v) * Math.cos(a) - 0.043,
    ]
  }
  surface(head, hair, 36, 144, capPoint)
  ball(head, hair, 0, 0.75, -0.24, 0.78, 0.76, 0.627)
  for (const s of [-1, 1]) {
    ball(head, skin, s * 0.744, 0.526, 0, 0.121, 0.151, 0.111)
    ball(head, gold, s * 0.774, 0.427, 0.078, 0.053)
    for (let j = 1; j <= 6; j++) {
      const strand = Array.from({ length: 12 }, (_, i): Point => {
        const t = i / 11,
          a = s * (0.009 * j + t * (1.35 + 0.11 * j))
        return capPoint(0.99 - (1 - t) * j * 0.08 - t * 0.055, a)
      })
      tube(head, j % 3 === 0 ? mat('#7b422d', 24) : hair, strand, 0.019)
    }
    const bun = group(head, s * 0.66, 1.204, -0.25)
    bun.rotation.z = s * -0.49
    ball(bun, hair, 0, 0, 0, 0.364, 0.356, 0.338)
    for (let i = 0; i < 4; i++) {
      const coil = ball(bun, hair, 0, 0.06 * i - 0.08, 0.02, 0.359, 0.234, 0.337)
      coil.rotation.z = 0.26 * s
    }
    const bow = group(head, s * 0.659, 1.196, 0.086)
    bow.scale.setScalar(0.8)
    bow.rotation.z = -s * 0.72
    for (const d of [-1, 1]) {
      ball(bow, fabric, d * 0.117, 0.015, 0, 0.146, 0.112, 0.074).rotation.z = d * 0.39
      ball(bow, fabric, d * 0.085, -0.102, 0, 0.06, 0.132, 0.036).rotation.z = d * 0.43
    }
    ball(bow, gold, 0, 0, 0.06, 0.066)
  }
  return {
    head,
    expression: (index: number) => {
      faceMat.map = maps[index]
    },
  }
}

function makeSkirt(parent: Parent, style: Style, color: string) {
  const skirt = group(parent, 0, 0.24, 0)
  for (let layer = 0; layer < 3; layer++) {
    const satinMat = new T.MeshPhongMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      shininess: 28,
      specular: 0x312239,
    })
    const point = (t: number, a: number): Point => {
      const extent = style === 'Ballet' ? 0.68 : 0.37
      const r = 0.32 + (extent - layer * 0.041) * t ** 1.23 + t * t * 0.052 * Math.cos(18 * a + layer * 2 + t)
      const drop = style === 'Ballet' ? 0.543 : 0.736
      const y =
        -t * (drop - 0.081 * layer) + t * t * (0.035 * Math.sin(9 * a + layer) + 0.019 * Math.cos(18 * a))
      return [r * Math.sin(a), y, r * Math.cos(a) * 0.79]
    }
    surface(skirt, satinMat, 20, 144, point, (t, a) =>
      new T.Color(color)
        .lerp(new T.Color(layer === 2 ? '#a9ceff' : '#e1cdff'), t ** 3 * (layer === 2 ? 0.51 : 0.83))
        .multiplyScalar(0.73 + 0.086 * layer + 0.13 * Math.cos(18 * a + layer * 2 + t)),
    )
    tube(
      skirt,
      mat(layer === 2 ? '#fff0e1' : '#ffe3fd'),
      Array.from({ length: 144 }, (_, i) => point(1, (i * pi) / 72)),
      0.011,
      true,
    )
  }
  return skirt
}

export function makeDancer() {
  const root = new T.Group()
  const torso = group(root)
  const fabric = mat('#3858e9', 34)
  const trim = mat('#d8e2f9', 30)
  const { head, expression } = makeHead(torso, fabric)
  profile(
    torso,
    skin,
    [
      [1.56, 0.15],
      [1.29, 0.146],
      [1.249, 0.168],
      [1.19, 0.345],
      [1.12, 0.426],
      [0.99, 0.389],
      [0.93, 0.34],
    ],
    0.68,
  )
  profile(
    torso,
    fabric,
    [
      [1.087, 0.413],
      [1.041, 0.42],
      [0.91, 0.397],
      [0.7, 0.322],
      [0.5, 0.297],
      [0.34, 0.32],
      [0.23, 0.355],
      [0, 0.398],
      [-0.17, 0.339],
      [-0.25, 0.18],
      [-0.26, 0],
    ],
    0.738,
  )
  profile(
    torso,
    gold,
    [
      [0.361, 0.318],
      [0.31, 0.343],
      [0.265, 0.359],
    ],
    0.744,
  )
  const ballet = makeSkirt(torso, 'Ballet', '#829ae0')
  const tap = makeSkirt(torso, 'Tap', '#cb7f8b')
  const limbs = [-1, 1].map((s) => {
    tube(
      torso,
      fabric,
      [
        [s * 0.292, 1.03, 0.19],
        [s * 0.316, 1.178, 0.139],
        [s * 0.316, 1.205, 0.0],
        [s * 0.316, 1.127, -0.168],
        [s * 0.29, 0.974, -0.19],
      ],
      0.061,
    )
    tube(
      torso,
      trim,
      [
        [0, 0.941, 0.303],
        [s * 0.165, 1.044, 0.285],
        [s * 0.347, 1.074, 0.17],
      ],
      0.022,
    )
    const arm = group(torso, s * 0.386, 1.102)
    ball(arm, skin, 0, 0, 0, 0.133)
    profile(arm, skin, [
      [0.03, 0.124],
      [-0.118, 0.133],
      [-0.45, 0.11],
      [-0.69, 0.091],
      [-0.778, 0.088],
    ])
    const elbow = group(arm, 0, -0.77)
    ball(elbow, skin, 0, 0, 0, 0.092)
    profile(elbow, skin, [
      [0, 0.09],
      [-0.147, 0.103],
      [-0.31, 0.093],
      [-0.662, 0.061],
      [-0.697, 0.065],
    ])
    const hand = group(elbow, 0, -0.68)
    ball(hand, skin, 0, -0.077, 0, 0.091, 0.167, 0.059)
    ball(hand, skin, -s * 0.081, -0.099, 0.01, 0.038, 0.099, 0.041).rotation.z = -s * 0.36
    for (let i = 0; i < 4; i++) {
      ball(
        hand,
        skin,
        (i - 1.5) * 0.042,
        -0.215 + 0.012 * (i - 1) ** 2,
        0.005,
        0.026,
        0.106,
        0.032,
      ).rotation.z = (i - 1.5) * 0.086
    }
    ball(elbow, gold, 0, -0.623, 0, 0.077, 0.033, 0.077)
    const hip = group(root, s * 0.185, 0)
    const leg = profile(hip, tights, [
      [0.09, 0.192],
      [-0.15, 0.209],
      [-0.44, 0.195],
      [-0.81, 0.15],
      [-1.08, 0.13],
      [-1.14, 0.128],
    ])
    const knee = group(hip, 0, -1.14)
    const joint = ball(knee, tights, 0, 0, 0, 0.129)
    const shin = profile(knee, tights, [
      [0, 0.126],
      [-0.094, 0.119],
      [-0.32, 0.146],
      [-0.5, 0.141],
      [-0.94, 0.086],
      [-1.115, 0.082],
    ])
    const foot = group(knee, 0, -1.102)
    const shoes = group(foot)
    ball(shoes, tights, 0, -0.014, 0.089, 0.102, 0.102, 0.19)
    ball(shoes, satin, 0, -0.073, 0.154, 0.123, 0.112, 0.306)
    ball(shoes, satin, 0, -0.048, 0.353, 0.115, 0.094, 0.119)
    const ribbons = group(knee)
    for (const d of [-1, 1]) {
      tube(
        ribbons,
        satin,
        Array.from({ length: 30 }, (_, i): Point => {
          const a = d * i * 0.36,
            r = 0.083 + (0.036 * i) / 30
          return [Math.sin(a) * r, -1.112 + i * 0.015, r * Math.cos(a)]
        }),
        0.023,
      )
    }
    const shoe = group(foot)
    ball(shoe, navy, 0, -0.053, 0.13, 0.147, 0.129, 0.311)
    ball(shoe, navy, 0, -0.074, 0.332, 0.147, 0.103, 0.167)
    ball(shoe, navy, 0, 0.037, 0, 0.124, 0.11, 0.119)
    ball(shoe, gold, 0, -0.165, 0.34, 0.116, 0.024, 0.132)
    return { arm, elbow, hand, hip, knee, foot, leg, joint, shin, shoe, shoes, ribbons }
  })
  function costume(style: Style) {
    ballet.visible = style === 'Ballet'
    tap.visible = style === 'Tap'
    fabric.color.set(ballet.visible ? '#556cb9' : tap.visible ? '#9d4f69' : '#328284')
    for (const l of limbs) {
      l.leg.material = l.joint.material = l.shin.material = style === 'Modern' ? fabric : tights
      l.shoe.visible = tap.visible
      l.shoes.visible = !tap.visible
      l.ribbons.visible = ballet.visible
    }
  }
  return { root, torso, head, expression, limbs, costume, ballet, tap }
}
