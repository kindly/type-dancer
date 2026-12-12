import '@fontsource-variable/dm-sans'
import './style.css'
import { setupStage } from './stage'
import { currentLine, fingerFor, lessons, press, restore, rows } from './lessons'
import { icon, handPicture, initIcons } from './art'
import { chime } from './sound'

const el = (id: string) => document.getElementById(id)!
const dialog = document.querySelector('dialog')!
const storageKey = 'type-dancer-v1'
function read() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || '{}') ?? {}
  } catch {
    return {}
  }
}
const saved = read()
const progress = restore(saved.progress)
const options = {
  keyboard: true,
  hints: true,
  sound: true,
  capitals: false,
  voice: false,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
}
type Setting = keyof typeof options
for (const key of Object.keys(options) as Setting[]) {
  if (typeof saved.options?.[key] === 'boolean') options[key] = saved.options[key]
}
let viewing: number | null = null
let finished = false
let isNew = false
let mistake = ''
let retryTimer = 0
const keys = new Map<string, HTMLButtonElement>()
const lesson = () => lessons[progress.index]
const guided = () => progress.position < lesson().midpoint
const nextKey = () => lesson().text[progress.position]
const display = (k: string) => (k === ' ' ? 'Space' : options.capitals ? k.toUpperCase() : k)
function save() {
  const resume =
    finished && isNew && progress.earned < lessons.length ? { ...progress, index: progress.earned } : progress
  try {
    localStorage.setItem(storageKey, JSON.stringify({ progress: resume, options }))
  } catch {
    /* Private browsing */
  }
}
initIcons()
const stage = setupStage(el('dancer'))
function createKeys() {
  for (const row of [...rows, ' ']) {
    const line = document.createElement('div')
    line.className = 'row'
    for (const key of row) {
      const button = document.createElement('button')
      button.className = 'key ' + fingerFor(key).colour
      button.dataset.key = key
      button.setAttribute('aria-label', display(key))
      button.onclick = () => type(key)
      keys.set(key, button)
      line.append(button)
    }
    el('keys').append(line)
  }
}
function showOptions() {
  document.body.classList.toggle('reduced', options.reduced)
  stage.reduce(options.reduced)
  el('sound').innerHTML = icon(options.sound ? 'volume' : 'mute')
  el('sound').setAttribute('aria-pressed', String(options.sound))
  el('sound').title = options.sound ? 'Mute sounds' : 'Turn sounds on'
  el('keyboard-switch').setAttribute('aria-checked', String(options.keyboard))
  el('keys').hidden = !options.keyboard
  el('game').classList.toggle('no-keys', !options.keyboard)
  keys.forEach((button, key) => {
    button.textContent = display(key)
    button.setAttribute('aria-label', display(key))
  })
}
function sayLetter() {
  if (!guided() || !options.voice || !window.speechSynthesis || finished || dialog.open || viewing !== null)
    return
  const k = nextKey()
  const names: Record<string, string> = {
    ';': 'semicolon',
    ',': 'comma',
    '.': 'full stop',
    '/': 'slash',
    ' ': 'space',
  }
  const voice = new SpeechSynthesisUtterance(names[k] || k.toUpperCase())
  voice.lang = 'en-GB'
  voice.rate = 0.84
  speechSynthesis.cancel()
  speechSynthesis.speak(voice)
}
function renderStage() {
  const l = lessons[viewing ?? progress.index]
  el('number').textContent = 'Routine ' + ((viewing ?? progress.index) + 1)
  el('title').textContent = l.title
  el('goal').innerHTML =
    viewing !== null || finished
      ? icon('star') + 'Unlocked'
      : progress.index < progress.earned
        ? icon('check') + 'Learned'
        : icon('lock') + 'Next move'
  const pose = import.meta.env.BASE_URL + 'poses/' + (viewing ?? progress.index) + '.webp'
  if (el('art').getAttribute('src') !== pose) el('art').setAttribute('src', pose)
  el('phase').textContent = viewing !== null || finished ? 'Complete' : guided() ? 'Guided' : 'Solo'
  el('move').textContent = l.move
  el('move').classList.toggle('long', l.move.length > 6)
  el('title').classList.toggle('long', l.title.length > 10)
  el('style').textContent = l.style
  const max = l.text.length
  const pos = viewing !== null || finished ? max : progress.position
  el('count').textContent = pos + ' / ' + max
  el('fill').style.width = (100 * pos) / max + '%'
}
function renderPractice() {
  renderStage()
  const key = nextKey()
  const { line, cursor } = currentLine(progress.index, progress.position)
  const { hand, finger } = fingerFor(key)
  const label = hand + ' ' + finger + (finger === 'thumb' ? '' : ' finger')
  el('tiles').innerHTML = [...line]
    .map((letter, i) => {
      const state = i === cursor ? (mistake ? 'current error' : 'current') : i < cursor ? 'correct' : ''
      return `<div class="tile ${state}" aria-label="${display(letter)}">${letter === ' ' ? icon('space') : display(letter)}</div>`
    })
    .join('')
  el('tiles').style.setProperty('--length', String(line.length))
  const solo = !guided()
  el('keys').classList.toggle('solo', solo)
  keys.forEach((button, k) => {
    button.classList.toggle('current', !solo && key === k)
    button.classList.toggle('wrong', k === mistake)
  })
  const help = !solo && options.hints && options.keyboard
  el('hint').classList.toggle('oops', !!mistake)
  el('hint').innerHTML =
    (mistake ? `<strong>${solo ? 'Try again' : 'Try ' + display(key) + ' again'}</strong>` : '') +
    (help
      ? handPicture(hand, finger) + label
      : mistake
        ? ''
        : solo
          ? 'Solo · Your turn without hints'
          : key === ' '
            ? 'Press Space'
            : 'Type the highlighted key')
  el('announce').textContent =
    (progress.position === lesson().midpoint ? 'Solo. ' : '') +
    (mistake ? 'Try again. ' : '') +
    'Type ' +
    display(key) +
    (help ? ' with ' + label : '')
}
function clearMistake() {
  clearTimeout(retryTimer)
  mistake = ''
}
function type(k: string) {
  if (dialog.open || finished || viewing !== null) return
  clearMistake()
  const earned = progress.earned
  const result = press(progress, k)
  if (options.sound) chime(result, progress.position)
  if (result === 'finish') {
    if (options.voice) window.speechSynthesis?.cancel()
    finished = true
    isNew = progress.earned > earned
    progress.position = 0
    showReward()
  } else {
    if (result === 'retry') {
      mistake = k
      retryTimer = window.setTimeout(() => {
        mistake = ''
        renderPractice()
      }, 1200)
    } else if (progress.position === lesson().midpoint && options.voice) {
      window.speechSynthesis?.cancel()
    }
    stage.play(result, progress.index, progress.position)
    renderPractice()
    sayLetter()
  }
  save()
}
function confetti() {
  if (options.reduced) return
  const effects = el('effects')
  for (let i = 0; i < 32; i++) {
    const part = document.createElement('span')

    part.style.left = 8 + 84 * Math.random() + '%'
    part.style.top = 60 + 38 * Math.random() + '%'
    part.style.background = ['#609a90', '#df906e', '#87a0cc', '#edc266'][i % 4]
    effects.append(part)
    part.animate(
      [
        { opacity: 0, transform: 'scale(.3)' },
        { opacity: 1, offset: 0.25 },
        {
          opacity: 0,
          transform: `translate(${Math.random() * 90 - 45}px,-300px) rotate(280deg)`,
        },
      ],
      { duration: 1900, delay: Math.random() * 850 },
    ).onfinish = () => part.remove()
  }
}
function practice(index = progress.index, position = 0) {
  clearMistake()
  if (dialog.open) dialog.close()
  viewing = null
  finished = false
  progress.index = index
  progress.position = position
  el('game').classList.remove('watching')
  el('practice').hidden = false
  el('celebrate').hidden = true
  stage.play('idle', index)
  showOptions()
  renderPractice()
  save()
  sayLetter()
}
function showReward() {
  const i = viewing ?? progress.index
  const last = i === lessons.length - 1
  const l = lessons[i]
  const replay = viewing !== null
  el('practice').hidden = true
  el('game').classList.add('watching')
  const section = el('celebrate')
  section.hidden = false
  renderStage()
  stage.play('dance', i)
  if (!replay) confetti()
  const heading = replay
    ? 'My moves'
    : last
      ? 'All routines complete!'
      : isNew
        ? 'New move unlocked!'
        : 'Routine complete!'
  section.innerHTML = `<div class="eyebrow">${icon('done')}${heading}</div>
    <h2>${l.move}</h2>
    <div class="actions">
      <button id="repeat">${icon(replay ? 'trophy' : 'restart')}${replay ? 'My moves' : 'Practise again'}</button>
      <button id="continue" class="primary">${replay ? (finished ? 'Back to reward' : 'Back to typing') : last ? 'My moves' : 'Next routine'}${icon('next')}</button>
    </div>`
  el('repeat').onclick = () => (replay ? openMoves() : practice(i))
  el('continue').onclick = () => {
    if (replay) {
      viewing = null
      if (finished) showReward()
      else practice(progress.index, progress.position)
    } else if (last) openMoves()
    else practice(i + 1)
  }
  el('continue').focus({ preventScroll: true })
}
function open(title: string, html: string) {
  el('dialog-name').textContent = title
  el('content').innerHTML = html
  dialog.showModal()
  el('content').scrollTop = 0
}
function openRoutines() {
  let group = ''
  const list = lessons
    .map((l, i) => {
      const heading = group !== l.group ? `<h3>${l.group}</h3>` : ''
      group = l.group
      return (
        heading +
        `<button data-index="${i}" ${i > progress.earned ? 'disabled' : ''} class="lesson ${i === progress.index ? 'active' : ''}">
      <b>${i + 1}</b><span>${l.title}<small>${l.style} · ${l.move}</small></span>
      ${icon(i < progress.earned ? 'done' : i > progress.earned ? 'lock' : 'right')}</button>`
      )
    })
    .join('')
  open('Routines', list)
  el('content')
    .querySelectorAll<HTMLButtonElement>('button')
    .forEach((button) => {
      const i = Number(button.dataset.index)
      button.onclick = () => practice(i, i === progress.index ? progress.position : 0)
    })
  el('content').querySelector('.active')?.scrollIntoView({ block: 'center' })
}
function openMoves() {
  const cards = lessons
    .slice(0, progress.earned)
    .map(
      (l, i) =>
        `<button class="move-card" data-index="${i}"><img src="${import.meta.env.BASE_URL}poses/${i}.webp" alt=""><span>${l.move}<small>${l.style}</small></span>${icon('play')}</button>`,
    )
    .join('')
  open(
    'My moves',
    `<div class="collection">${icon('trophy')} ${progress.earned} of ${lessons.length} moves unlocked</div>` +
      (cards ||
        `<div class="empty"><img src="${import.meta.env.BASE_URL}poses/0.webp" alt=""><h3>${lesson().move}</h3><p>Finish your first routine to earn this move.</p>
    <button class="primary" id="back">Back to typing ${icon('next')}</button></div>`),
  )
  if (!cards) el('back').onclick = () => dialog.close()
  el('content')
    .querySelectorAll<HTMLButtonElement>('.move-card')
    .forEach((button) => {
      button.onclick = () => {
        clearMistake()
        viewing = Number(button.dataset.index)
        dialog.close()
        showReward()
      }
    })
}
function toggle(setting: Setting) {
  options[setting] = !options[setting]
  save()
  showOptions()
  if (!finished && viewing === null) renderPractice()
  if (setting === 'sound' && options.sound) chime('on')
  if (setting === 'voice' && window.speechSynthesis) speechSynthesis.cancel()
}
function openSettings() {
  const settings: [Setting, string][] = [
    ['keyboard', 'Show keyboard'],
    ['hints', 'Guided finger hints'],
    ['capitals', 'Uppercase letters'],
    ['sound', 'Sound effects'],
    ['reduced', 'Reduce motion'],
  ]
  if (window.speechSynthesis) settings.splice(4, 0, ['voice', 'Say letters while guided'])
  open(
    'Settings',
    settings
      .map(
        ([key, title]) =>
          `<button role="switch" class="setting" data-setting="${key}" aria-checked="${options[key]}">${title}<b></b></button>`,
      )
      .join('') +
      `<div class="tip">${icon('hand')}<span>Start with your index fingers on F and J. Each routine has two passes. Follow the hints, then try the same keys solo.</span></div>`,
  )
  el('content')
    .querySelectorAll<HTMLButtonElement>('button')
    .forEach((button) => {
      const setting = button.dataset.setting as Setting
      button.onclick = () => {
        toggle(setting)
        button.setAttribute('aria-checked', String(options[setting]))
      }
    })
}
let tabbing = false
document.addEventListener('pointerdown', () => {
  tabbing = false
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') tabbing = true
  if (dialog.open || e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return
  if (e.key === 'Escape' && viewing !== null) {
    el('continue').click()
    return
  }
  if (e.key.length !== 1 || finished || viewing !== null) return
  if (e.key === ' ' && tabbing && document.activeElement?.matches('button')) return
  tabbing = false
  e.preventDefault()
  if (!e.repeat) type(e.key.toLowerCase())
})
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close()
})
dialog.addEventListener('close', sayLetter)
el('routines').onclick = openRoutines
el('moves').onclick = openMoves
el('settings').onclick = openSettings
el('close').onclick = () => dialog.close()
el('keyboard-switch').onclick = () => toggle('keyboard')
el('sound').onclick = () => toggle('sound')
el('restart').onclick = () => practice()
createKeys()
practice(progress.index, progress.position)
