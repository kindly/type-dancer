import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lessons, press, restore, currentLine, fingerFor, rows } from '../src/lessons.ts'

test('every routine can be finished, errors keep the cursor still, repeats do not earn twice', () => {
  const progress = restore()
  const unlocked = new Set()
  for (const [index, lesson] of lessons.entries()) {
    progress.index = index
    progress.position = 0
    for (const [position, key] of [...lesson.text].entries()) {
      const { line, cursor } = currentLine(index, position)
      assert.equal(line[cursor], key)
      assert.equal(press(progress, '!'), 'retry')
      assert.equal(progress.position, position)
      assert.ok(fingerFor(key).finger)
      assert.equal(press(progress, key), position === lesson.text.length - 1 ? 'finish' : 'step')
    }
    unlocked.add(lesson.move)
    assert.equal(progress.earned, unlocked.size)
    progress.position = 0
    for (const key of lesson.text) press(progress, key)
    assert.equal(progress.earned, index + 1)
  }
  assert.equal(unlocked.size, 28)
})

test('keys appear in drills before words and include all letters', () => {
  const taught = [
    'fj',
    'dk',
    'sl',
    'a;',
    'gh',
    'ei',
    'ou',
    '',
    ' ',
    'rty',
    'wqp',
    '',
    'vbnm',
    'zxc',
    '',
    ',./',
  ]
  const known = new Set()
  lessons.forEach(({ lines, text }, i) => {
    if (taught[i]) {
      for (const key of taught[i]) {
        assert.ok(lines[0].includes(key))
        known.add(key)
      }
    }
    for (const key of text) assert.ok(known.has(key), 'untaught ' + key + ' in ' + text)
  })
  assert.deepEqual(known, new Set(rows.join('') + ' '))
})
test('home positions and reaches use the correct hands', () => {
  for (const [key, hand, finger] of [
    ['f', 'Left', 'index'],
    ['j', 'Right', 'index'],
    ['p', 'Right', 'little'],
    ['z', 'Left', 'little'],
    [' ', 'Either', 'thumb'],
  ]) {
    assert.equal(fingerFor(key).finger, finger)
    assert.equal(fingerFor(key).hand, hand)
  }
})
test('resume handles malformed progress and locked lessons', () => {
  assert.deepEqual(restore({ index: 6, position: -8, earned: 1 }), { index: 0, position: 0, earned: 1 })
  assert.deepEqual(restore({ index: 1, position: 2, earned: 1 }), { index: 1, position: 2, earned: 1 })
})

test('each longer routine has equal guided and solo passes on separate screens', () => {
  for (const [index, lesson] of lessons.entries()) {
    const { text, midpoint, lines } = lesson
    assert.ok(text.length >= 32)
    assert.equal(text.slice(0, midpoint), text.slice(midpoint))
    assert.equal(currentLine(index, midpoint).cursor, 0)
    assert.ok(lines.every((line) => line.length > 0 && line.length <= 9))
  }
})
