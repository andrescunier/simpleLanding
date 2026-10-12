import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { businessModules, moduleCategories } from '../../src/businessModules.js'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('simple-lang', 'es'))
  await page.route('**/api/contact', route => route.fulfill({ status: 500, json: { error: 'blocked by test' } }))
})

test('all modules expose a complete bounded workflow and no dead selections', async ({ page }) => {
  await page.goto('/')
  const list = page.getByRole('group', { name: 'Módulos de negocio', exact: true })
  await expect(list.getByRole('button')).toHaveCount(businessModules.length)
  for (const m of businessModules) {
    const button = list.getByRole('button', { name: m.es.title, exact: false })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#module-title')).toHaveText(m.es.title)
    await expect(page.locator('.module-flow li')).toHaveText(m.es.steps.map((s, i) => `0${i + 1}${s}`))
    await expect(page.locator('.module-scope')).toContainText(m.es.limit)
  }
})

test('categories, accent-insensitive search, empty state and English parity', async ({ page }) => {
  await page.goto('/')
  const categories = page.getByRole('group', { name: 'Áreas de negocio' })
  for (const [id, labels] of Object.entries(moduleCategories)) {
    await categories.getByRole('button', { name: labels[0], exact: true }).click()
    await expect(page.locator('.module-list button')).toHaveCount(businessModules.filter(m => id === 'all' || m.category === id).length)
  }
  await categories.getByRole('button', { name: 'Todos', exact: true }).click()
  const search = page.getByRole('searchbox', { name: 'Buscar módulo' })
  await search.fill('facturacion')
  await expect(page.locator('.module-list')).toContainText('Facturación')
  await search.fill('no-existe-123')
  await expect(page.locator('#module-detail')).toHaveCount(0)
  await page.getByRole('button', { name: 'Ver todos los módulos' }).click()
  await expect(page.locator('.module-list button')).toHaveCount(36)
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await page.getByRole('searchbox', { name: 'Search modules' }).fill('After-sales')
  await expect(page.locator('#module-title')).toHaveText('After-sales & returns (RMA)')
  await expect(page.locator('.module-scope')).toContainText('API / interface operation')
})

for (const consent of [false, true]) test(`module contact selection requires consent: ${consent}`, async ({ page }, info) => {
  let payload
  await page.route('**/api/contact', route => { payload = route.request().postDataJSON(); return route.fulfill({ status: 200, json: { accepted: true } }) })
  await page.goto('/')
  await page.getByRole('searchbox', { name: 'Buscar módulo' }).fill('RMA')
  await page.getByRole('link', { name: 'Consultar este módulo' }).click()
  await expect(page.locator('.contact-selection')).toContainText('Postventa y devoluciones (RMA)')
  const checkbox = page.locator('.contact-selection input[type=checkbox]')
  await expect(checkbox).not.toBeChecked()
  if (consent) await checkbox.check()
  if (consent) {
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(audit.violations.map(v => v.id)).toEqual([])
    await page.locator('.contact-selection').screenshot({ path: info.outputPath('contact-selection.png') })
  }
  await page.locator('input[name=name]').fill('Audit')
  await page.locator('input[name=email]').fill('module@example.invalid')
  await page.locator('form select').selectOption({ index: 1 })
  await page.getByRole('button', { name: 'Enviar solicitud' }).click()
  await expect(page.getByRole('status')).toContainText('aceptó')
  expect(payload.text.includes('Módulo: Postventa y devoluciones (RMA)')).toBe(consent)
})

test('workflow motion is finite, replayable and respects reduced motion', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.locator('.module-flow').scrollIntoViewIfNeeded()
  await expect(page.locator('.module-flow')).toHaveClass(/is-in/)
  await page.getByRole('button', { name: 'Repetir recorrido' }).click()
  await expect(page.locator('.module-flow')).toHaveClass(/is-in/)
  const motion = await page.locator('.module-flow li').last().evaluate(el => { const s = getComputedStyle(el); return [s.animationName, s.animationDuration, s.animationDelay, s.animationIterationCount] })
  expect(motion).toEqual(['module-step', '1s', '1.95s', '1'])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await page.locator('.module-flow li').first().evaluate(el => getComputedStyle(el).animationName)).toBe('none')
  await expect(page.getByRole('button', { name: 'Repetir recorrido' })).toHaveCount(0)
  await page.locator('#modulos').screenshot({ path: info.outputPath('modules.png'), animations: 'disabled' })
  const audit = await new AxeBuilder({ page }).include('#modulos').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(audit.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([])
})

test('keyboard skip link and module selection are usable', async ({ page }) => {
  await page.goto('/')
  expect(await page.locator('.skip-content').evaluate(el => getComputedStyle(el).clipPath)).toBe('inset(100%)')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused()
  expect(await page.locator('.skip-content').evaluate(el => getComputedStyle(el).clipPath)).toBe('none')
  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()
  const module = page.locator('.module-list button').nth(1)
  await module.focus()
  await page.keyboard.press('Enter')
  await expect(module).toHaveAttribute('aria-pressed', 'true')
  await expect(module).toBeFocused()
})

test('design refinement groups the catalog and adapts the operation diagram', async ({ page }, info) => {
  await page.goto('/')
  await expect(page.locator('.module-list-group')).toHaveCount(6)
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const steps = await page.locator('.automation-nodes li').evaluateAll(items => items.map(el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y } }))
    if (width < 768) expect(steps[1].y).toBeGreaterThan(steps[0].y)
    else expect(steps[1].y).toBe(steps[0].y)
    if (width === 360 || width === 1440) await page.locator('#como-funciona').screenshot({ path: info.outputPath(`showcase-${width}.png`), animations: 'disabled' })
  }
})

test('scenario labels remain complete at narrow widths in both languages', async ({ page }, info) => {
  await page.goto('/')
  for (const lang of ['es', 'en']) {
    if (lang === 'en') {
      await page.getByRole('button', { name: 'English', exact: true }).click()
      await expect(page.locator('.scenario-switch')).toContainText('Sales and operations')
    }
    for (const width of [320, 360, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      const layout = await page.locator('.scenario-switch').evaluate(el => {
        const group = el.getBoundingClientRect()
        return {
          left: group.left, right: group.right, width: el.clientWidth, scroll: el.scrollWidth,
          buttons: [...el.querySelectorAll('button')].map(button => {
            const box = button.getBoundingClientRect()
            const range = document.createRange()
            range.selectNodeContents(button)
            return {
              left: box.left, right: box.right, top: box.top, bottom: box.bottom,
              width: button.clientWidth, scroll: button.scrollWidth,
              text: [...range.getClientRects()].map(r => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom })),
            }
          }),
        }
      })
      expect(layout.scroll, `${lang} ${width}px: group overflow`).toBeLessThanOrEqual(layout.width + 1)
      for (const button of layout.buttons) {
        expect(button.left).toBeGreaterThanOrEqual(layout.left - 1)
        expect(button.right).toBeLessThanOrEqual(layout.right + 1)
        expect(button.scroll).toBeLessThanOrEqual(button.width + 1)
        for (const text of button.text) {
          expect(text.left).toBeGreaterThanOrEqual(button.left - 1)
          expect(text.right).toBeLessThanOrEqual(button.right + 1)
          expect(text.top).toBeGreaterThanOrEqual(button.top - 1)
          expect(text.bottom).toBeLessThanOrEqual(button.bottom + 1)
        }
      }
      if (width < 768) {
        expect(layout.buttons[1].top).toBe(layout.buttons[0].top)
        expect(layout.buttons[2].top).toBeGreaterThan(layout.buttons[0].top)
      }
      if (width === 320 || width === 1440) {
        await page.locator('.scenario-switch').screenshot({ path: info.outputPath(`scenario-labels-${lang}-${width}.png`) })
      }
    }
    for (const index of [1, 3]) {
      const option = page.locator('.scenario-switch button').nth(index)
      await option.click()
      await expect(option).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('.showcase-single .automation-nodes li')).toHaveCount(4)
    }
  }
})