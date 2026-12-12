import * as T from 'three'
import { makeDancer } from './model'
import { lessons } from './lessons'
const { sin, cos, PI } = Math
const tau = PI * 2
const clamp = (n: number) => Math.max(0, Math.min(n, 1))
const ease = (n: number) => 0.5 - 0.5 * cos(PI * clamp(n))
const pulse = (n: number) => sin(PI * clamp(n)) ** 2
const hold = (phase: number, ramp: number) => ease(Math.min(phase, 1 - phase) / ramp)
type Mode = 'idle' | 'step' | 'retry' | 'dance'

function lights(scene: T.Scene) {
  scene.add(new T.HemisphereLight(0xfff5f4, 0xffc3ee, 1.64))
  function light(color: number, intensity: number, x: number, y: number, z: number) {
    const l = new T.DirectionalLight(color, intensity)
    l.position.set(x, y, z)
    scene.add(l)
  }
  light(0xfff1dc, 1.91, -3, 5, 4)
  light(0xccdcff, 1.04, 4, 2, 3)
  light(0xffcbed, 3.2, 2, 4, -3)
}
function makeShadow() {
  const image = document.createElement('canvas')
  image.width = image.height = 128
  const c = image.getContext('2d')!
  const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#5346368c')
  grad.addColorStop(0.5, '#7a65474a')
  grad.addColorStop(1, '#7a654700')
  c.fillStyle = grad
  c.fillRect(0, 0, 128, 128)
  return new T.Mesh(
    new T.PlaneGeometry(3.6, 0.39),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(image),
      transparent: true,
      depthWrite: false,
    }),
  )
}

// The same poses double as collection thumbnails on devices without WebGL 2.
function stillStage(host: HTMLElement) {
  let timer = 0
  const frame = new Image()
  frame.className = 'still'
  frame.alt = ''
  host.append(frame)
  function play(action: Mode, index: number, _count = 0) {
    clearTimeout(timer)
    const style = lessons[index].style
    const pose = action === 'idle' ? style : action === 'retry' ? style + '-retry' : index
    frame.src = import.meta.env.BASE_URL + 'poses/' + pose + '.webp'
    if (action === 'step' || action === 'retry') {
      timer = window.setTimeout(() => play('idle', index), action === 'step' ? 650 : 950)
    }
  }
  return { play, reduce: (_on: boolean) => {} }
}

export function setupStage(host: HTMLElement) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return stillStage(host)
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-4, 4, 6.3, -0.7, 0.01, 50)
  camera.position.set(0, 0, 12)
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio * 1.25))
  host.append(renderer.domElement)
  const dancer = makeDancer()
  const { root, head, torso, limbs } = dancer
  const shadow = makeShadow()
  scene.add(root, shadow)
  lights(scene)

  let index = 0,
    mode: Mode = 'idle',
    start = 0,
    beat = 0,
    reduced = false
  function play(action: Mode, i = index, count = 0) {
    index = i
    mode = action
    beat = count
    start = performance.now()
    dancer.costume(lessons[i].style)
    if (reduced) draw(start)
  }
  function draw(now: number) {
    const time = now / 1000
    const elapsed = (now - start) / 1000
    const dance = mode === 'dance'
    const step = mode === 'step'
    const { move, style, group } = lessons[index]
    const encore = group === 'Encore'
    const cycle = reduced ? (move === 'Double Backflip' ? 0.36 : encore ? 0.5 : 0.37) : (elapsed % 3.2) / 3.2
    const phase = dance ? cycle : (((beat - 1) % 4) + clamp(elapsed / 0.78)) * 0.25
    const p = cycle * tau
    // A quick preparation leaves room for a full phrase of footwork or a sustained balance.
    const sustain = encore ? 0.19 : style === 'Tap' ? 0.14 : style === 'Modern' ? 0.24 : 0.36
    const weight = dance ? hold(cycle, sustain) : step ? pulse(elapsed / 0.78) * 0.71 : 0
    // In reduced motion mode the reward is a still pose.
    const w = reduced ? (dance ? 1 : 0) : weight
    const fault = mode === 'retry' && elapsed < 0.92
    const slip = fault && !reduced ? pulse(elapsed / 0.92) : 0
    const bounce = reduced ? 0 : sin(time * 2.35)
    const tap = sin(phase * tau * 3)
    const side = sin(phase * tau)
    const lift = step ? pulse(elapsed / 0.56) * (reduced ? 0 : 0.14) : 0
    // Outward arm and leg angles are mirrored on the two sides of the body.
    let left = 1.46,
      right = 1.97,
      bendL = -0.23,
      bendR = 0.92
    let openL = 0,
      openR = 0.47,
      kneeL = 0,
      kneeR = 0,
      frontL = 0,
      frontR = 0
    let pointL = 0,
      pointR = 1.12,
      turn = 0,
      lean = 0,
      jump = 0,
      shift = 0,
      arch = 0
    let pitch = 0,
      roll = 0,
      tuck = 0,
      crouch = 0,
      height = 0,
      travel = 0,
      flail = 0,
      swing = 0,
      wrist = 0
    switch (move) {
      case 'Plié':
        left = right = 1.4 - 0.38 * w
        bendL = bendR = -0.53
        openL = openR = 0.69
        kneeL = kneeR = 1.32
        pointR = 0
        break
      case 'Toe Tap':
        // Three little toe knocks, hands swinging in opposition.
        const knock = pulse((3 * phase) % 1)
        pointR = 0.92
        frontR = 0.18 + 0.4 * knock
        kneeR = 0.12 + 0.76 * knock
        openR = 0.23 + 0.17 * knock
        left = 0.64 + 0.27 * tap
        right = 0.64 - 0.27 * tap
        bendL = bendR = -1.43
        lean = 0.13
        turn = -0.38 * w
        break
      case 'Side Sway':
        lean = 0.56 * side
        shift = -0.38 * side
        left = 1.82 + 0.84 * side
        right = 1.82 - 0.84 * side
        bendL = bendR = 0.52
        wrist = sin(phase * tau - 0.55) * 0.65
        openR = 0.23
        pointR = 0
        openL = 0.23
        break
      case 'Relevé':
        pointL = pointR = 1.27
        openR = 0
        left = right = 2.08
        bendL = bendR = 0.99
        break
      case 'Heel Dig':
        openR = 0.24 + 0.4 * side
        frontR = 0.82 + 0.5 * side
        kneeR = 0.34 - 0.26 * side
        turn = 0.72 * w
        left = 2.2
        bendL = 0.2
        pointR = -0.52
        lean = -0.22
        right = 1.42
        break
      case 'High Reach':
        left = 1.88 + 0.73 * side
        right = 1.88 - 0.73 * side
        bendL = bendR = 0.16
        lean = -0.39 * side
        pointL = 0.51
        openR = 0.34
        break
      case 'Tendu':
        openR = 0.61
        pointR = 1.28
        left = 2.09
        bendL = 0.95
        right = 1.46
        bendR = -0.23
        break
      case 'Brush':
        frontR = 0.92 * sin(phase * tau * 2)
        kneeR = 0.42
        openR = 0.12
        lean = -0.14
        turn = 1.16 * w
        swing = side * 1.05
        left = right = 0.24
        bendR = bendL = 0.06
        break
      case 'Side Step':
        shift = side * 1.25
        kneeL = 0.75 * Math.max(0, side)
        kneeR = 0.75 * Math.max(0, -side)
        lean = 0.18 * side
        openL = 0.37 - side * 0.25
        openR = 0.37 + side * 0.25
        pointR = 0
        left = right = 1.31
        break
      case 'Passé':
        openR = 1.39
        kneeR = 2.56
        left = right = 2.09
        bendL = bendR = 0.86
        pointL = 0.58
        break
      case 'Shuffle':
        frontR = 0.55 * tap
        frontL = -0.55 * tap
        kneeR = 0.63 + 0.65 * tap
        kneeL = 0.63 - 0.65 * tap
        openR = 0.42 + 0.28 * tap
        openL = 0.42 - 0.28 * tap
        shift = 0.72 * side
        swing = 0.72 * tap
        left = 1.5
        right = 1.23
        bendR = -0.52
        break
      case 'Body Roll':
        arch = side * 0.82
        turn = 0.9 * w
        swing = cos(p) * 1.16
        lean = 0.32 * cos(phase * tau)
        wrist = 0.96 * tap
        kneeL = kneeR = 0.6
        frontL = frontR = 0.3
        left = right = 0.69
        break
      case 'Sauté':
        jump = 0.52 * (dance ? pulse((cycle * 2) % 1) : 1)
        openR = openL = 0.1
        pointR = pointL = 1.28
        left = right = 1.57
        bendR = -0.1
        break
      case 'Flap':
        frontR = 0.7 * side
        kneeR = 1.18 - 0.72 * side
        openR = 0.96
        left = right = 1.44 + 0.45 * tap
        bendL = bendR = -0.8 - 0.36 * tap
        shift = 0.5 * side
        wrist = tap
        lean = 0.3
        break
      case 'Kick':
        openR = 0.24 + 1.91 * (dance ? pulse(cycle) : 1)
        lean = 0.29
        left = 1.95
        right = 1.45
        bendR = -0.17
        break
      case 'Arabesque':
        turn = -0.48 * w
        frontR = -0.94
        openR = 1.24
        lean = 0.67
        left = 1.06
        right = 2.05
        bendR = -0.13
        break
      case 'Ball Change':
        openL = 0.18 + side * 0.51
        openR = 0.18 - side * 0.51
        turn = 0.69 * side * w
        frontR = 0.28 * side
        frontL = -0.28 * side
        bendL = -1.42
        bendR = 0.91
        kneeL = 0.55 + 0.45 * tap
        kneeR = 0.55 - 0.45 * tap
        shift = 0.47 * side
        pointL = 0.62
        pointR = 0.51
        left = right = 1.21
        break
      case 'Spiral':
        turn = 2.58 * side * w
        arch = 0.6 * tap
        wrist = 1.3 * side
        lean = 0.45
        left = 2.45
        right = 1.04
        bendR = -0.3
        kneeR = 1
        break
      case 'Pirouette':
        turn = dance ? tau * 2 * ease((cycle - 0.12) / 0.76) : 0
        openR = 1.35
        kneeR = 2.55
        pointL = 0.87
        left = right = 2.03
        bendL = bendR = 0.94
        break
      case 'Time Step':
        jump = Math.abs(tap) * 0.35
        openL = 0.25
        openR = 0.32
        kneeL = 0.73 + 0.72 * tap
        kneeR = 0.73 - 0.72 * tap
        left = 1.47 + 0.64 * tap
        right = 1.47 - 0.64 * tap
        bendR = 0.12
        break
      case 'Star Jump':
        jump = 1.43 * (dance ? pulse((cycle - 0.21) / 0.58) : 1)
        flail = 0.55 * tap * w
        left = right = 2.31
        bendL = bendR = 0.04
        openL = openR = 1.04
        pointL = pointR = 1.24
        break
      case 'Grand Jeté':
        jump = 1.36 * (dance ? pulse((cycle - 0.16) / 0.68) : 1)
        openL = 1.55
        openR = 1.46
        pointL = pointR = 1.27
        left = 1.68
        right = 1.72
        bendR = 0.15
        shift = 1.2 * sin(p - PI)
        lean = -0.09
        break
      case 'Wings':
        jump = 1.08 * Math.abs(tap)
        openL = openR = 0.51 + 0.61 * Math.abs(tap)
        turn = side * 1.2 * w
        wrist = 1.22 * tap
        pointL = pointR = 0.77
        kneeL = kneeR = 0.45
        left = right = 1.51 + 0.71 * tap
        bendL = bendR = 0.69 * tap
        bendR = 0.04
        break
      case 'Turn & Leap':
        turn = dance ? tau * ease(cycle / 0.45) : 0
        jump = 1.46 * (dance ? pulse((cycle - 0.31) / 0.51) : 1)
        openL = 1.28
        openR = 1.47
        kneeL = 1.57
        pointL = pointR = 1.19
        left = 2.29
        right = 1.69
        bendR = 0.26
        break
      case 'Cartwheel':
      case 'Hand Spin': {
        const spin = move === 'Hand Spin'
        left = right = 2.85
        bendL = bendR = 0.07
        openL = spin ? 0.84 + 0.51 * tap : 1.04
        openR = spin ? 0.84 - 0.51 * tap : 0.92
        pointL = pointR = 1.18
        if (dance) {
          // Roll over the planted hands. In the spin the legs scissor around a vertical axis.
          const entry = ease((cycle - 0.11) / 0.27)
          const exit = ease((cycle - 0.62) / 0.27)
          const cart = ease((cycle - 0.14) / 0.72)
          roll = spin ? -PI * (entry - exit) : -tau * cart
          turn = spin ? tau * 2 * ease((cycle - 0.31) / 0.38) : 0
          travel = spin ? -0.48 * sin(roll) : (cart - 0.5) * 2.55 * w
          if (spin) {
            right -= 1.9 * (entry - exit)
            bendR += 0.8 * (entry - exit)
            lean = 0.16 * (entry - exit)
          }
          kneeR = spin ? 0.87 + 0.71 * tap : 0.12
          height = 2.03 + 0.78 * Math.max(0, -cos(roll))
        } else {
          lean = beat % 2 ? 0.83 : -0.83
          openR = 1.64
        }
        break
      }
      case 'Backflip':
      case 'Double Backflip': {
        const double = move === 'Double Backflip'
        // Load the knees, tuck in flight, then overshoot and wobble on landing.
        const flight = clamp((cycle - 0.21) / 0.57)
        const arc = 4 * flight * (1 - flight)
        const landing = clamp((cycle - 0.78) / 0.22)
        const wobble = sin(landing * PI * 4) * (1 - landing)
        const rotations = double ? 2 : 1
        if (dance) {
          pitch = -tau * rotations * flight
          turn = w * (double ? 0.86 * cos(PI * flight) : 1.16)
          tuck = hold(flight, 0.26)
          crouch = pulse((cycle - 0.055) / 0.17) + pulse((cycle - 0.77) / 0.16)
          flail = wobble + 0.33 * sin(4 * PI * flight) * arc
          travel = w * (0.5 - flight) * (double ? 1.65 : 1)
          height = 2.4 + arc * (double ? 1.13 : 0.95) - 0.61 * crouch
          roll = 0.23 * wobble
        } else {
          crouch = w
          tuck = 0.3 * w
        }
        // Kick out into a split for one beat between the two somersaults.
        const split = double && dance ? pulse((flight - 0.34) / 0.32) : 0
        tuck *= 1 - split
        frontL = frontR = 1.91 * tuck
        openL = 0.1 + 0.23 * tuck + 1.38 * split
        openR = 0.1 + 0.12 * tuck + 1.38 * split
        pointL = pointR = 1.02 * tuck
        left = right = 2.44 - 2.05 * tuck - 1.87 * crouch
        bendL = bendR = 0.19 - 0.54 * tuck
        arch = 0.49 * crouch + 0.56 * tuck
        lean = 0.22 * flail
        break
      }
    }
    const mix = (base: number, goal: number) => base + (goal - base) * w
    const tilt = mix(0.064 + 0.019 * bounce, lean)
    torso.rotation.set(arch * w, 0, tilt + slip * 0.94)
    head.rotation.set(
      -0.048 + slip * 0.3 + 0.31 * tuck - 0.28 * arch * w,
      -0.105 + 0.065 * bounce - 0.24 * lean * w,
      -0.145 - 0.039 * bounce + 0.26 * slip - 0.42 * flail,
    )
    dancer.expression(fault || Math.abs(flail) > 0.52 ? 2 : !reduced && time % 4.5 < 0.135 ? 1 : 0)
    root.rotation.set(pitch, reduced && !encore ? 0 : turn, roll, move === 'Hand Spin' ? 'ZXY' : 'YXZ')
    root.position.set(0.12 + travel + shift * w - 0.44 * slip, 0, 0)
    dancer.ballet.rotation.y = dancer.tap.rotation.y = bounce * 0.052 + lift + sin(turn) * 0.06
    const footPoint = new T.Vector3()
    let floor = Infinity
    for (let i = 0; i < 2; i++) {
      const { arm, elbow, hand, hip, knee, foot } = limbs[i],
        s = i ? 1 : -1
      const armAngle = mix(i ? 1.99 : 1.54, i ? right : left)
      arm.rotation.x = s * swing * w - tuck * 1.13 + 0.72 * crouch
      elbow.rotation.x = -0.78 * tuck
      arm.rotation.z =
        s *
        (armAngle +
          0.54 * flail +
          0.038 * bounce +
          lift * (beat % 2 === i ? 1 : -1) +
          slip * (i ? -0.23 : -0.6))
      elbow.rotation.z =
        s * (mix(i ? 0.87 : -0.252, i ? bendR : bendL) + 0.045 * bounce - slip * 0.67 - 0.53 * flail)
      hand.rotation.z = s * mix(i ? 0.41 : 0.13, 0.25 + wrist) - flail * 0.93
      const plie = move === 'Plié'
      // Bring the free foot in first, then bend both knees over the toes.
      const close = plie ? ease(w * 2.75) : w
      const spread = plie
        ? (i ? 0.435 : 0.025) * (1 - close) + 0.69 * w
        : mix(i ? 0.435 : 0.025, i ? openR : openL)
      hip.rotation.set(
        -(i ? frontR : frontL) * w - slip * 0.66 - crouch * 0.71,
        0,
        s * (spread + slip * (i ? 1.15 : 0.39)),
      )
      knee.rotation.set(slip * 1.36 + 1.48 * crouch + 2.21 * tuck, 0, -s * (i ? kneeR : kneeL) * w)
      foot.rotation.order = 'ZYX'
      foot.rotation.z = plie ? s * 0.63 * w : 0
      foot.rotation.y = s * 1.03
      foot.rotation.x = plie ? (i ? 1.23 : 0.03) * (1 - close) : mix(i ? 1.23 : 0.03, i ? pointR : pointL)
      if (dance && encore) {
        floor = Math.min(floor, hand.localToWorld(footPoint.set(0, -0.3, 0)).y)
      }
      for (const z of [-0.085, 0.355]) {
        const contact = foot.localToWorld(footPoint.set(0, z < 0 ? -0.116 : -0.153, z))
        floor = Math.min(floor, contact.y)
      }
    }
    // The hips follow a jump arc independent of the changing leg span.
    const air = w * Math.min(0.68, jump * 0.56)
    root.position.y = Math.max(-floor, height, jump > 0 ? 2.4 + air : 0)
    camera.zoom = 1 - 0.105 * air - (dance && encore ? 0.18 * w : 0)
    camera.updateProjectionMatrix()
    shadow.position.set(root.position.x - 0.15, -0.035, -1.35)
    shadow.material.opacity = 1 - Math.min(0.7, jump * w * 0.32 + tuck * 0.62)
    renderer.render(scene, camera)
  }
  const resize = new ResizeObserver(() => {
    const aspect = host.clientWidth / host.clientHeight
    camera.left = -3.37 * aspect
    camera.right = 3.37 * aspect
    camera.top = 6.04
    camera.bottom = -0.7
    camera.updateProjectionMatrix()
    renderer.setSize(host.clientWidth, host.clientHeight, false)
    draw(performance.now())
  })
  resize.observe(host)
  let last = 0
  renderer.setAnimationLoop((now) => {
    if (reduced && (mode !== 'retry' || last - start >= 920)) return
    const active = mode === 'dance' || now - start < 1000
    if (now - last < 1000 / (active ? 48 : 24)) return
    last = now
    draw(now)
  })
  return {
    play,
    reduce: (on: boolean) => {
      reduced = on
      draw(performance.now())
    },
  }
}
