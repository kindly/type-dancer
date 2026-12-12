import { test, expect } from '@playwright/test'
import { lessons } from '../src/lessons'

test('typing, recovery, sound, hiding hints, reload and unlocked moves', async ({ page }) => {
  const errors: Error[] = []
  page.on('pageerror', (e) => errors.push(e))
  await page.goto('/')
  await expect(page.locator('#dancer canvas')).toBeVisible()
  await expect(page.locator('#hint')).toHaveText('Left index finger')
  await page.getByRole('button', { name: 'Routines' }).click()
  await expect(page.locator('.lesson:enabled')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await page.locator('[data-key=f]').click()
  await page.keyboard.press('d')
  await expect(page.locator('#count')).toHaveText('1 / 32')
  await expect(page.locator('.key.wrong')).toHaveText('d')
  await expect(page.locator('#hint')).toContainText('Right index finger')
  await page.keyboard.press('j')
  await page.locator('#keyboard-switch').click()
  await expect(page.locator('#keys')).toBeHidden()
  await page.locator('#sound').click()
  await page.reload()
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('#keys')).toBeHidden()
  await expect(page.locator('#count')).toHaveText('2 / 32')
  await page.keyboard.type(lessons[0].text.slice(2))
  await expect(page.locator('#celebrate h2')).toHaveText('Plié')
  await page.locator('#continue').click()
  await page.keyboard.press('D')
  await page.locator('#moves').click()
  await page.locator('.move-card').click()
  await expect(page.locator('#celebrate h2')).toHaveText('Plié')
  await page.locator('#continue').click()
  await expect(page.locator('#count')).toHaveText('1 / 48')
  await page.locator('#restart').click()
  await expect(page.locator('#count')).toHaveText('0 / 48')
  await page.locator('#settings').click()
  await page.locator('[data-setting=capitals]').click()
  await page.locator('[data-setting=reduced]').click()
  await page.locator('#close').click()
  await expect(page.locator('.tile.current')).toHaveText('D')
  expect(errors).toEqual([])
})

test('play through the complete curriculum, including all spaces and punctuation', async ({ page }) => {
  const errors: Error[] = []
  page.on('pageerror', (e) => errors.push(e))
  await page.goto('/')
  await page.locator('#sound').click()
  for (const [index, lesson] of lessons.entries()) {
    await expect(page.locator('#number')).toHaveText('Routine ' + (index + 1))
    await page.evaluate(({ text, midpoint }) => {
      for (const [pos, key] of [...text].entries()) {
        const active = document.querySelector<HTMLElement>('.key.current')?.dataset.key
        if (active !== (pos < midpoint ? key : undefined)) throw Error('Unexpected key hint at ' + pos)
        if (
          document.querySelector('.tile.current')?.getAttribute('aria-label') !==
          (key === ' ' ? 'Space' : key)
        )
          throw Error('Unexpected target at ' + pos)
        document.dispatchEvent(new KeyboardEvent('keydown', { key }))
      }
    }, lesson)
    await expect(page.locator('#celebrate h2')).toHaveText(lesson.move)
    await page.locator('#continue').click()
  }
  await expect(page.locator('.move-card')).toHaveCount(lessons.length)
  expect(errors).toEqual([])
})

test('touch keyboard works in portrait with WebGL unavailable', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args)
    }
  })
  await page.goto('/')
  await expect(page.locator('#dancer .still')).toBeVisible()
  for (const key of lessons[0].text) await page.locator('[data-key=' + key + ']').click()
  await expect(page.locator('#celebrate h2')).toHaveText('Plié')
  await expect(page.locator('#dancer .still')).toHaveAttribute('src', '/poses/0.webp')
  await page.reload()
  await expect(page.locator('#number')).toHaveText('Routine 2')
  for (const target of ['.key[data-key=q]', '.key[data-key="/"]', '#keyboard-switch', '#restart', '#title']) {
    await expect(page.locator(target)).toBeInViewport({ ratio: 1 })
  }
})

test('hints stop exactly halfway, survive reload and return on the next routine', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        cancel() {},
        speak() {
          document.body.dataset.spoken = String(1 + Number(document.body.dataset.spoken || 0))
        },
      },
    })
  })
  await page.goto('/')
  await page.locator('#settings').click()
  await page.locator('[data-setting=voice]').click()
  await page.locator('#close').click()
  const { text, midpoint } = lessons[0]
  await page.keyboard.type(text.slice(0, midpoint - 1))
  await expect(page.locator('#phase')).toHaveText('Guided')
  await expect(page.locator('.key.current')).toHaveCount(1)
  await expect(page.locator('.hand')).toBeVisible()
  const spoken = await page.locator('body').getAttribute('data-spoken')
  expect(Number(spoken)).toBeGreaterThan(0)
  await page.keyboard.type(text[midpoint - 1])
  await expect(page.locator('body')).toHaveAttribute('data-spoken', spoken!)
  await expect(page.locator('#phase')).toHaveText('Solo')
  await expect(page.locator('.key.current,.hand')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('#keys.solo')).toBeVisible()
  await expect(page.locator('.key.current,.hand')).toHaveCount(0)
  await page.keyboard.press('q')
  await expect(page.locator('.tile.error')).toHaveCount(1)
  await expect(page.locator('.key.current,.hand')).toHaveCount(0)
  await page.locator('[data-key=f]').click()
  await page.keyboard.type(text.slice(midpoint + 1))
  await page.locator('#continue').click()
  await expect(page.locator('.key.current')).toHaveText('d')
  await expect(page.locator('#phase')).toHaveText('Guided')
})
