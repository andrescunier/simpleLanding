import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { es } from '../../src/locales.es.js'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/contact', route => route.fulfill({ status: 500, json: { error: 'blocked by test' } }))
  await page.addInitScript(() => localStorage.setItem('simple-lang', 'es'))
})

const routes = ['/', '/enfoque', '/plataforma', '/staff', '/casos', '/precios', '/contacto', '/privacidad', '/terminos', '/pitch', '/actor/andi', '/casos/hoteleria']
for (const route of routes) {
  test(`visual and accessibility review ${route}`, async ({ page }, testInfo) => {
    test.setTimeout(60000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(route)
    await expect(page.locator('h1')).toBeVisible()
    // Scroll every section into view to exercise lazy images and reveal animations.
    for (const section of await page.locator('main > section, main > div > section, footer').all()) {
      if (await section.isVisible()) await section.scrollIntoViewIfNeeded()
    }
    for (const image of await page.locator('img:visible').all()) {
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true)
    }
    await page.evaluate(() => scrollTo(0, 0))
    await page.screenshot({ path: testInfo.outputPath('full-page.png'), fullPage: true, animations: 'disabled' })
    await page.screenshot({ path: testInfo.outputPath('viewport.png'), animations: 'disabled' })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(errors).toEqual([])
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(audit.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) }))).toEqual([])
  })
}

test('every actor and case renders with valid responsive media', async ({ page }) => {
  test.setTimeout(120000)
  for (const route of [...es.actors.list.map(a => `/actor/${a.id}`), ...es.useCases.stories.map(s => `/casos/${s.id}`)]) {
    await page.goto(route)
    await expect(page.locator('h1')).toBeVisible()
    for (const image of await page.locator('img:visible').all()) {
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true)
  }
})

test('local official logos and staff filters', async ({ page }) => {
  await page.goto('/')
  for (const name of ['Tango', 'Xubio', 'WhatsApp']) {
    const logo = page.locator('.integration-catalog').getByRole('img', { name, exact: true })
    await logo.scrollIntoViewIfNeeded()
    await expect.poll(() => logo.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true)
    await expect(logo).toHaveAttribute('src', /^\/brands\//)
  }
  await page.goto('/staff')
  const filters = page.getByRole('group', { name: 'Filtrar por especialidad' })
  for (const lane of ['sales', 'content', 'eng']) {
    const button = filters.getByRole('button', { name: new RegExp(es.actors.lanes[lane]) })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.staff-editorial-card')).toHaveCount(es.actors.list.filter(a => a.lane === lane).length)
    await expect(page.locator(`.staff-editorial-card:not([data-lane="${lane}"])`)).toHaveCount(0)
  }
})

test('screenshot enlargement supports Escape and restores focus', async ({ page }) => {
  await page.goto('/plataforma')
  const trigger = page.locator('.media-trigger').first()
  await trigger.click()
  const dialog = page.locator('.media-dialog[open]')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Cerrar imagen' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  const captionButton = page.locator('.media-caption button').first()
  await captionButton.click()
  await page.getByRole('button', { name: 'Cerrar imagen' }).click()
  await expect(captionButton).toBeFocused()
})

test('all pitch slides are reachable without horizontal clipping', async ({ page }) => {
  await page.goto('/pitch')
  for (let index = 1; index <= 12; index++) {
    await expect(page.locator('.pitch-controls')).toContainText(`${index} / 12`)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const shell = page.locator('.pitch-shell')
    expect(await shell.evaluate(el => el.scrollHeight <= el.clientHeight + 1)).toBe(true)
    if (index < 12) await page.getByRole('button', { name: 'Siguiente' }).click()
  }
})

test('all gallery views load and expose selected state', async ({ page }) => {
  test.setTimeout(60000)
  await page.goto('/plataforma')
  for (const flow of es.fronts.gallery.filter(item => item.lane === 'flow')) {
    const selector = page.locator('#producto').getByRole('button', { name: flow.tab, exact: true })
    await selector.click()
    await expect(selector).toHaveAttribute('aria-pressed', 'true')
    const image = page.locator('.media-trigger img').first()
    await expect(image).toHaveAttribute('alt', flow.alt)
    await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true)
  }
  for (const lane of ['dash', 'whatsapp']) {
    await page.locator('#producto button:visible').filter({ hasText: es.fronts.ops.find(op => op.id === lane).tag }).first().click()
    await expect(page.locator('#producto button[aria-pressed="true"]:visible').first()).toBeVisible()
    if (lane === 'whatsapp') await expect(page.locator('#producto')).toContainText('Conversación de ejemplo')
  }
})

test('interiors fit 360px and render English', async ({ page }) => {
  test.setTimeout(90000)
  for (const route of ['/enfoque', '/plataforma', '/staff', '/casos', '/precios', '/actor/andi', '/casos/hoteleria', '/privacidad']) {
    await page.setViewportSize({ width: 360, height: 800 })
    await page.goto(route)
    await page.getByRole('button', { name: 'English', exact: true }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('h1')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true)
  }
})