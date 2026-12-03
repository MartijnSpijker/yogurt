import { _electron as electron, expect, test, type ElectronApplication, type Page } from '@playwright/test'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const main = join(import.meta.dirname, '../out/main/index.js')
const zoom = { bundleId: 'us.zoom.xos', name: 'zoom.us' }
const fake = <T>(app: ElectronApplication, fn: string, arg?: unknown): Promise<T> =>
  app.evaluate((_e, [fn, arg]) => (globalThis as unknown as Record<string, Record<string, (a?: unknown) => unknown>>).__fake__[fn as string](arg), [fn, arg] as const) as Promise<T>
const windowOf = async (app: ElectronApplication, hash: string): Promise<Page> => {
  for (let i = 0; i < 100; i++) { const w = app.windows().find(p => p.url().includes(hash)); if (w) return w; await new Promise(r => setTimeout(r, 50)) }
  throw new Error(`no ${hash} window`)
}

test('the mic switch in the widget turns the mic off and on', async () => {
  const userData = mkdtempSync(join(tmpdir(), 'yogurt-e2e-'))
  const app = await electron.launch({ args: [main], env: { ...process.env, YOGURT_BACKGROUND: '1', YOGURT_FAKE: '1', YOGURT_USER_DATA: userData } })
  app.context().setDefaultTimeout(15_000)
  try {
    const page = await app.firstWindow()
    await expect(page.getByTestId('home')).toBeVisible()
    await fake(app, 'signals', { micApps: [zoom], events: [] })
    await (await windowOf(app, '#prompt')).getByTestId('prompt-take-notes').click()
    const w = await windowOf(app, '#widget')
    await expect(w.getByTestId('widget')).toBeVisible()
    const mic = w.getByTestId('widget-mic')
    await expect(mic).toBeVisible()
    await w.waitForTimeout(1500)
    await w.screenshot({ path: '/tmp/mm-rest.png' })
    // like a person: move onto the icon, wait (the hover opens the card), then click where it is
    const rest = (await mic.boundingBox())!
    let b = rest
    await w.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await w.waitForTimeout(1200)
    await w.screenshot({ path: '/tmp/mm-hover.png' })
    b = (await mic.boundingBox())!
    console.log('mic box after hover', JSON.stringify(b))
    await w.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
    await w.waitForTimeout(800)
    await w.screenshot({ path: '/tmp/mm-after.png' })
    console.log('muted attr', await mic.getAttribute('data-muted'), 'pressed', await mic.getAttribute('aria-pressed'))
    await expect(mic).toHaveAttribute('aria-pressed', 'true')
    // the switch stayed where the pointer rested while the card opened
    expect(Math.abs(b.x - rest.x)).toBeLessThan(16)
    await w.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
    await expect(mic).toHaveAttribute('aria-pressed', 'false')
  } finally { await app.close() }
})
