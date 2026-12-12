export const rows = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./']
const fingers = ['little', 'ring', 'middle', 'index', 'index']
export function fingerFor(key: string) {
  if (key === ' ') return { hand: 'Either', finger: 'thumb', colour: 'thumb' }
  const col = rows.find((r) => r.includes(key))!.indexOf(key)
  const hand = col < 5 ? 'Left' : 'Right'
  const finger = fingers[hand === 'Left' ? col : 9 - col]
  return { hand, finger, colour: hand + finger }
}

export type Style = 'Ballet' | 'Tap' | 'Modern'
// Rehearse one phrase with guidance, then perform the same phrase unaided.
// The midpoint always falls between screens, including when a word ends in a space.
function lesson(group: string, title: string, style: Style, move: string, ...phrase: string[]) {
  const lines = [...phrase, ...phrase]
  const text = lines.join('')
  return { group, title, style, move, lines, text, midpoint: text.length / 2 }
}
export const lessons = [
  lesson('Home row', 'Home Row', 'Ballet', 'Plié', 'fjfjjfjf', 'ffjjjffj'),
  lesson('Home row', 'Middle Fingers', 'Tap', 'Toe Tap', 'dkdkfjdk', 'fjdkdkjf', 'dfjkkjfd'),
  lesson('Home row', 'Ring Fingers', 'Modern', 'Side Sway', 'slsldkls', 'fjdsjklf', 'sdflkjls'),
  lesson('Home row', 'Little Fingers', 'Ballet', 'Relevé', 'a;a;sl;a', 'asdfjkl;', ';lkjfdsa'),
  lesson('Home row', 'Reach In', 'Tap', 'Heel Dig', 'fghjhgfd', 'glad', 'half', 'flash', 'dash'),
  lesson('Vowels', 'Find E and I', 'Modern', 'High Reach', 'deekijie', 'idea', 'fish', 'silk', 'slide'),
  lesson('Vowels', 'Find O and U', 'Ballet', 'Tendu', 'lojuoluj', 'gold', 'solo', 'house', 'glide'),
  lesson('Vowels', 'Five Vowels', 'Tap', 'Brush', 'aeiouiea', 'audio', 'oil', 'seaside', 'shoes'),
  lesson('Vowels', 'Add Spaces', 'Modern', 'Side Step', 'a kid ', 'a joke ', 'a good ', 'idea ', 'a solo'),
  lesson('Top row', 'Reach Up', 'Ballet', 'Passé', 'frftjyuj', 'try to ', 'fly high ', 'lift ', 'a leg'),
  lesson('Top row', 'Outer Keys', 'Tap', 'Shuffle', 'swqa;plp', 'quiet ', 'step up ', 'we tap ', 'we play'),
  lesson(
    'Top row',
    'Top Row Mix',
    'Modern',
    'Body Roll',
    'we play ',
    'a quiet ',
    'duet ',
    'for you ',
    'a slow ',
    'step',
  ),
  lesson(
    'Bottom row',
    'Step Down',
    'Ballet',
    'Sauté',
    'fvfbjnjm',
    'move my ',
    'feet in ',
    'time ',
    'jump up ',
    'and hop',
  ),
  lesson(
    'Bottom row',
    'Low Reaches',
    'Tap',
    'Flap',
    'azsxdcfv',
    'zig zag ',
    'six cool ',
    'dances ',
    'jazz ',
    'moves',
  ),
  lesson(
    'Bottom row',
    'All Letters',
    'Modern',
    'Kick',
    'jump up ',
    'and down ',
    'to the ',
    'music ',
    'with a ',
    'big kick',
  ),
  lesson(
    'Bottom row',
    'Punctuation',
    'Ballet',
    'Arabesque',
    'k,l.;/ ',
    'one, two',
    ', three.',
    ' go/go.',
    ' tap, ',
    'turn.',
  ),
  lesson(
    'Dance words',
    'At the Barre',
    'Tap',
    'Ball Change',
    'bend ',
    'your ',
    'knees ',
    'and rise.',
    ' step ',
    'back ',
    'and tap.',
  ),
  lesson(
    'Dance words',
    'Find the Beat',
    'Modern',
    'Spiral',
    'feel ',
    'the beat',
    ', clap ',
    'and turn.',
    ' spin ',
    'and stop.',
  ),
  lesson(
    'Dance words',
    'Light Feet',
    'Ballet',
    'Pirouette',
    'i point ',
    'my toes ',
    'and spin ',
    'around.',
    ' i land ',
    'softly.',
  ),
  lesson(
    'Dance words',
    'Tap Shoes',
    'Tap',
    'Time Step',
    'my shoes ',
    'make a ',
    'rhythm ',
    'as i tap.',
    ' i hear ',
    'a beat.',
  ),
  lesson(
    'Showtime',
    'Into the Air',
    'Modern',
    'Star Jump',
    'stretch ',
    'up high ',
    'and jump ',
    'like a ',
    'star.',
    ' reach ',
    'the sky.',
  ),
  lesson(
    'Showtime',
    'Centre Stage',
    'Ballet',
    'Grand Jeté',
    'i leap ',
    'across ',
    'the stage',
    ' like a ',
    'gazelle.',
    ' i float ',
    'on air.',
  ),
  lesson(
    'Showtime',
    'Fast Feet',
    'Tap',
    'Wings',
    'shuffle, ',
    'hop and ',
    'tap to ',
    'the jazz ',
    'music.',
    ' now ',
    'speed up.',
  ),
  lesson(
    'Showtime',
    'Curtain Call',
    'Modern',
    'Turn & Leap',
    'the crowd',
    ' cheers ',
    'as i turn',
    ', leap ',
    'and take ',
    'a bow.',
  ),
  lesson(
    'Encore',
    'Sideways',
    'Modern',
    'Cartwheel',
    'hands ',
    'down, ',
    'legs up.',
    ' the ',
    'whole ',
    'room ',
    'turns on ',
    'its side.',
  ),
  lesson(
    'Encore',
    'In Reverse',
    'Modern',
    'Backflip',
    'i see ',
    'the sky, ',
    'the floor',
    ' and ',
    'the sky ',
    'again.',
    ' what a ',
    'flip.',
  ),
  lesson(
    'Encore',
    'Upside Down',
    'Modern',
    'Hand Spin',
    'my hands ',
    'are feet ',
    'and my ',
    'feet are ',
    'fans.',
    ' i spin ',
    'like a ',
    'top.',
  ),
  lesson(
    'Encore',
    'Grand Finale',
    'Modern',
    'Double Backflip',
    'one flip ',
    'is fun.',
    ' two ',
    'flips ',
    'make my ',
    'hair ',
    'stand up ',
    'and the ',
    'crowd ',
    'go wild.',
  ),
]
export function currentLine(index: number, position: number) {
  for (const line of lessons[index].lines) {
    if (position < line.length) return { line, cursor: position }
    position -= line.length
  }
  return { line: lessons[index].lines.at(-1)!, cursor: lessons[index].lines.at(-1)!.length }
}

export type Progress = { index: number; position: number; earned: number }
export function restore(data?: Partial<Progress>): Progress {
  const valid = (n: unknown, max: number) =>
    typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max ? n : 0
  const earned = valid(data?.earned, lessons.length)
  const index = valid(data?.index, Math.min(earned, lessons.length - 1))
  const position = valid(data?.position, lessons[index].text.length - 1)
  return { index, position, earned }
}
export function press(progress: Progress, key: string) {
  const { index, position } = progress
  const { text } = lessons[index]
  if (key !== text[position]) return 'retry'
  progress.position++
  if (progress.position < text.length) return 'step'
  progress.earned = Math.max(index + 1, progress.earned)
  return 'finish'
}
