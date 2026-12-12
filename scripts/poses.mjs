import { existsSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
const browser = await chromium.launch({
  executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 500, height: 500 } })
page.on('pageerror', console.log)
await page.route('http://localhost:5173/', (r) =>
  r.fulfill({ contentType: 'text/html', body: '<div id="host" style="width:384px;height:384px"></div>' }),
)
await page.goto('http://localhost:5173')
await page.evaluate(async () => {
  let start = 0
  performance.now = () => start
  window.requestAnimationFrame = (cb) => {
    window.tick = cb
  }
  const { setupStage } = await import('/src/stage.ts')
  const stage = setupStage(document.querySelector('#host'))
  const canvas = document.querySelector('canvas')
  window.getFrame = (i, mode, elapsed) => {
    start += 4500
    stage.play(mode, i)
    window.tick(start + elapsed)
    return canvas.toDataURL('image/webp', 0.86).split(',')[1]
  }
})
async function snapshot(i, mode, time, name) {
  const url = await page.evaluate(([i, mode, time]) => getFrame(i, mode, time), [i, mode, time])
  await writeFile(`public/poses/${name}.webp`, Buffer.from(url, 'base64'))
}
for (const [i, style] of ['Ballet', 'Tap', 'Modern'].entries()) {
  await snapshot(i, 'idle', 1100, style)
  await snapshot(i, 'retry', 460, style + '-retry')
}
const times = [
  1600, 530, 850, 1520, 810, 760, 1450, 1260, 810, 1580, 1350, 920, 780, 1200, 1600, 1490, 1340, 1200, 1600,
  1110, 1600, 1600, 1350, 1770, 1400, 1600, 1600, 1760,
]
for (const [i, time] of times.entries()) {
  await snapshot(i, 'dance', time, i)
}
await browser.close()
