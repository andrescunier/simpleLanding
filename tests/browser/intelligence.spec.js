import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { decisionExamples } from '../../src/decisionExamples.js'
import { businessModules } from '../../src/businessModules.js'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('simple-lang', 'es'))
  await page.route('**/api/contact', route => route.fulfill({ status: 500, json: { error: 'blocked by test' } }))
})

test('intelligence is prominent and every question explains evidence, suggestion and limits in ES/EN', async ({ page }, info) => {
  await page.goto('/')
  const section = page.locator('#inteligencia')
  await expect(section).toContainText('¿Qué canal conviene impulsar?')
  expect(await section.evaluate(el => Boolean(el.compareDocumentPosition(document.querySelector('#como-funciona')) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true)
  await expect(page.locator('.hero-capabilities a')).toHaveAttribute('href', '#inteligencia')
  for (const lang of ['es', 'en']) {
    if (lang === 'en') {
      await page.getByRole('button', { name: 'English', exact: true }).click()
      await expect(section).toContainText('AI applied to decisions')
    }
    for (const item of decisionExamples) {
      await section.getByRole('button', { name: item[lang].label, exact: false }).click()
      await expect(page.locator('#decision-question')).toHaveText(item[lang].question)
      for (const key of ['finding', 'suggestion', 'review', 'scope', 'unit']) await expect(section).toContainText(item[lang][key])
      await expect(section.locator('tbody tr')).toHaveCount(3)
      await expect(section.locator('.decision-board-header')).toContainText(lang === 'es' ? 'datos simulados · no IA en vivo' : 'simulated data · no live AI')
    }
  }
  await section.getByRole('button', { name: 'Sales channels', exact: false }).click()
  await section.screenshot({ path: info.outputPath('intelligence-en.png'), animations: 'disabled' })
  const audit = await new AxeBuilder({ page }).include('#inteligencia').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(audit.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([])
})

test('intelligence and additional operational examples carry module context without auto consent', async ({ page }) => {
  await page.goto('/')
  await page.locator('.decision-footer a').click()
  await expect(page.locator('.contact-selection')).toContainText(businessModules.find(m => m.id === 'analytics').es.title)
  await expect(page.locator('.contact-selection input')).not.toBeChecked()
  for (const id of ['loans', 'purchases']) {
    await page.goto('/')
    const module = businessModules.find(m => m.id === id)
    await page.locator('.scenario-switch').getByRole('button', { name: module.es.title, exact: false }).click()
    await expect(page.locator('.automation-nodes strong')).toHaveText(module.es.steps)
    await expect(page.locator('.automation-result')).toContainText(module.es.limit)
    await page.getByRole('link', { name: 'Consultar este proceso' }).click()
    await expect(page.locator('.contact-selection')).toContainText(module.es.title)
    await expect(page.locator('.contact-selection input')).not.toBeChecked()
  }
})

test('all decision examples fit narrow screens with readable responsive evidence', async ({ page }, info) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const item of decisionExamples) {
      await page.locator('.decision-options').getByRole('button', { name: item.es.label, exact: false }).click()
      const clipping = await page.locator('#inteligencia').evaluate(root => [...root.querySelectorAll('button,td,th,p,h2,h3,a')].filter(el => {
        if (el.closest('thead') && innerWidth <= 600) return false
        return el.scrollWidth > el.clientWidth + 1
      }).map(el => el.textContent))
      expect(clipping, `${width}px ${item.id}`).toEqual([])
    }
    await page.locator('.decision-options button').first().click()
    if (width === 320 || width === 1440) await page.locator('#inteligencia').screenshot({ path: info.outputPath(`intelligence-es-${width}.png`), animations: 'disabled' })
  }
})

test('public page headings use readable glyphs and text is not clipped by overflow containers', async ({ page }, info) => {
  test.setTimeout(90000)
  for (const path of ['/', '/plataforma', '/staff', '/casos', '/precios', '/contacto']) {
    await page.goto(path)
    await expect(page.locator('h1')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      const issues = await page.evaluate(() => {
        const results = []
        for (const el of document.querySelectorAll('main h1,main h2,main h3,main button,main a,footer a')) {
          if (!el.getClientRects().length || el.closest('[aria-hidden=true]')) continue
          if (/^H[123]$/.test(el.tagName) && !getComputedStyle(el).fontFamily.startsWith('Outfit')) results.push(`font: ${el.textContent}`)
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
          while (walker.nextNode()) {
            const node = walker.currentNode
            if (!/[A-Za-zÀ-ÿ]{2}/.test(node.textContent) || node.parentElement.closest('.sr-only')) continue
            const range = document.createRange()
            range.selectNodeContents(node)
            for (const rect of range.getClientRects()) {
              let parent = node.parentElement
              let scrollableY = false
              while (parent) {
                const style = getComputedStyle(parent)
                const box = parent.getBoundingClientRect()
                const clippedX = /hidden|clip|auto|scroll/.test(style.overflowX) && (rect.left < box.left - 2 || rect.right > box.right + 2)
                // Scrolling module directories intentionally hide off-screen rows vertically.
                scrollableY ||= /auto|scroll/.test(style.overflowY)
                const clippedY = !scrollableY && /hidden|clip/.test(style.overflowY) && (rect.top < box.top - 2 || rect.bottom > box.bottom + 2)
                if (clippedX || clippedY) { results.push(`${node.textContent.trim()} in ${parent.className}`); break }
                parent = parent.parentElement
              }
            }
          }
        }
        return [...new Set(results)]
      })
      expect(issues, `${path} ${width}px`).toEqual([])
    }
  }
  await page.goto('/')
  await page.locator('.showcase-v2 .section-heading-v2').screenshot({ path: info.outputPath('readable-headings.png'), animations: 'disabled' })
})