import {
  createElement,
  ListMusic,
  Trophy,
  Volume2,
  VolumeX,
  Settings,
  Music2,
  RotateCcw,
  Keyboard,
  X,
  LockKeyhole,
  Check,
  ArrowRight,
  Play,
  Star,
  ChevronRight,
  CircleCheck,
  Space,
  Hand,
} from 'lucide'

const icons = {
  list: ListMusic,
  trophy: Trophy,
  volume: Volume2,
  mute: VolumeX,
  settings: Settings,
  music: Music2,
  restart: RotateCcw,
  keyboard: Keyboard,
  close: X,
  lock: LockKeyhole,
  check: Check,
  next: ArrowRight,
  play: Play,
  star: Star,
  right: ChevronRight,
  done: CircleCheck,
  space: Space,
  hand: Hand,
}
export function icon(key: keyof typeof icons) {
  const svg = createElement(icons[key])
  svg.setAttribute('aria-hidden', 'true')
  return svg.outerHTML
}
export function initIcons() {
  document.querySelectorAll<HTMLElement>('[data-icon]').forEach((el) => {
    el.outerHTML = icon(el.dataset.icon as keyof typeof icons)
  })
}

export function handPicture(hand: string, finger: string) {
  const fill = '#e2efe9',
    edge = '#63958f'
  const selected = (f: string) => (finger === f ? '#287367' : fill)
  return `<svg class="hand" viewBox="0 0 48 48" aria-hidden="true">
    <g transform="${hand === 'Right' ? 'translate(48 0) scale(-1 1)' : ''}" stroke="${edge}" stroke-width="1.8" stroke-linejoin="round">
      ${['little', 'ring', 'middle', 'index']
        .map((f, i) => {
          const y = [14, 7, 3, 6][i]
          return `<rect x="${3 + i * 7.3}" y="${y}" rx="3.6" width="7.3" height="${31 - y}" fill="${selected(f)}"/>`
        })
        .join('')}
      <path d="M31.9 28L38 21Q41 18 44 21Q46 23 43 27L35 39Q31 45 22 45H18Q3 44 3 29V25H31.9Z" fill="${fill}" />
      <path d="M4 25H31V29H4Z" stroke="none" fill="${fill}"/>
      ${finger === 'thumb' ? '<path d="M31.9 28L38 21Q41 18 44 21Q46 23 43 27L35 39Q29 42 31.9 28" fill="#287367"/>' : ''}
    </g></svg>`
}
