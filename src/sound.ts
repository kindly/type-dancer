let context: AudioContext | undefined
const notes = [523.25, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 1046.5]
export function chime(action: 'step' | 'finish' | 'retry' | 'on', beat = 1) {
  if (!window.AudioContext) return
  context ??= new AudioContext()
  const ctx = context
  if (ctx.state === 'suspended') void ctx.resume()
  function note(hz: number, delay: number, duration: number) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const time = ctx.currentTime + delay
    osc.frequency.value = hz
    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(0.085, time + 0.014)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration)
    osc.connect(gain).connect(ctx.destination)
    osc.start(time)
    osc.stop(time + duration)
  }
  if (action === 'finish') [523, 659, 784, 1047, 1318].forEach((h, i) => note(h, i * 0.105, 1))
  else if (action === 'retry') {
    note(330, 0, 0.23)
    note(294, 0.09, 0.29)
  } else note(notes[(beat - 1) % 8], 0, 0.46)
}
