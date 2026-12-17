import { expect, test } from '@playwright/test'
import { expanded } from '../fullFarm'
import { open, snapshot, trackScene, walk } from './support'

// Observe actual one-shot buffers at the Web Audio boundary, without a game hook.
// Existing farm cues use offsets into the shared 1 s noise buffer.
for (const touch of [false, true]) test.describe(touch ? 'stick' : 'keyboard', () => {
  test.use({ hasTouch: touch, isMobile: touch,
    viewport: touch ? { width: 844, height: 390 } : { width: 1366, height: 768 } })
  test('PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards', async ({ page }) => {
    await trackScene(page)
    await page.addInitScript(() => {
      history.replaceState(null,'','?pb06=rain&env=V2')
      const state = Object.assign(window, { sounds: [] as number[] })
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.buffer && !this.loop && this.buffer.duration < .5)
          state.sounds.push(Math.round(this.buffer.duration*1000))
        return start.apply(this,args)
      }
    })
    const farm = expanded()
    const errors = await open(page,farm)
    const cues = () => page.evaluate(() => (window as Window & { sounds?: number[] }).sounds!.splice(0))
    // Start on a wet path after the local shower has settled, without unlocking audio early.
    await page.waitForTimeout(2500)
    await walk(page,'w',-2.67,touch)
    expect(await cues()).toEqual(expect.arrayContaining([170,230]))
    await walk(page,'d',3.95,touch)
    expect(await cues()).toEqual(expect.arrayContaining([240,390]))
    await page.waitForTimeout(660)
    expect(await cues()).toEqual([])
    await walk(page,'w',-4.92,touch)
    await walk(page,'d',13.94,touch)
    await cues()
    await walk(page,'s',11.6,touch)
    const route = await cues()
    expect(route).toContain(125)
    expect(route.at(-1)).toBe(170)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect.poll(async () => (await snapshot(page))?.data.activeSeconds).toBeGreaterThan(0)
    const after = (await snapshot(page))!.data
    for (const id of ['plot-1','glass-1'])
      expect(after.plots[id]!.moisture).toBe(farm.plots[id]!.moisture)
    expect(errors).toEqual([])
  })
})
