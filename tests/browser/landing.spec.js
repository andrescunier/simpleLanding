import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  // No test can send a production lead, even if it accidentally navigates away.
  await page.route('**/api/contact', route => route.fulfill({ status: 500, json: { error: 'blocked by test' } }))
})

async function fillContact(page) {
  await page.getByRole('textbox', { name: 'Nombre', exact: true }).fill('Prueba de navegador')
  await page.getByRole('textbox', { name: 'Email corporativo' }).fill('audit@example.invalid')
  await page.getByRole('combobox', { name: 'Ámbito de interés' }).selectOption('whatsapp')
}

test('hero, product before staff, and no broken images', async ({ page }) => {
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Conectá tu ecosistema con todos los medios de América.')
  const demo = page.getByRole('button', { name: 'Probar la demo', exact: true })
  await expect(demo).toBeInViewport()
  const headings = await page.locator('main h2').allTextContents()
  expect(headings[0]).toBe('Conectá tu ecosistema con todos los medios de América.')
  await expect(page.locator('#como-se-ve')).toContainText('Tu ecosistema')
  await expect(page.locator('#como-se-ve')).toContainText('Coordina')
  await expect(page.locator('#como-se-ve')).toContainText('Medios de América')
  await expect(page.locator('#como-se-ve')).toContainText('Uno o varios negocios')
  expect(headings).toContain('No solo hacer tareas. Entender qué conviene hacer.')
  expect(headings.indexOf('Conectá el análisis con el trabajo de cada día.')).toBeLessThan(headings.indexOf('Un equipo digital. Tu criterio al frente.'))
  for (const image of await page.locator('.staff-card-v2 img').all()) {
    await image.scrollIntoViewIfNeeded()
    await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true)
  }
  expect(errors).toEqual([])
})

test('all scenarios update product and open matching guided conversation', async ({ page }) => {
  await page.goto('/')
  for (const [label, snippet] of [['Cobranzas', '3 facturas'], ['Reservas', '2 habitaciones'], ['Stock y pedidos', '8 disponibles']]) {
    await page.getByRole('group', { name: 'Escenario de demostración' }).getByRole('button', { name: new RegExp(label) }).click()
    await expect(page.locator('#como-funciona .product-answer')).toContainText(snippet)
    await page.getByRole('button', { name: 'Recorrer este ejemplo' }).click()
    await expect(page.getByRole('dialog')).toContainText(snippet)
    await page.getByRole('button', { name: 'Cerrar demo', exact: true }).click()
  }
})

test('shared conversation, focus restoration and Escape', async ({ page }) => {
  await page.goto('/')
  const trigger = page.getByRole('button', { name: 'Probar la demo', exact: true })
  await trigger.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('no un chat de IA libre')
  await expect(page.getByRole('button', { name: 'Cerrar demo', exact: true })).toBeFocused()
  await page.getByRole('button', { name: 'Stock y pedidos', exact: true }).click()
  await page.getByRole('button', { name: 'Ver el siguiente paso' }).click()
  await page.getByRole('button', { name: 'Tango', exact: true }).click()
  await expect(dialog).toContainText('compatibilidad')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(trigger).toBeFocused()
  await page.getByRole('button', { name: 'Demo guiada', exact: true }).click()
  await expect(dialog).toContainText('Ese es el recorrido')
  await page.getByRole('button', { name: 'Empezar de nuevo' }).click()
  await expect(dialog).not.toContainText('14 unidades')
})

for (const consent of [false, true]) {
  test(`contact carries demo context only with consent: ${consent}`, async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Probar la demo', exact: true }).click()
    await page.getByRole('button', { name: 'Cobranzas', exact: true }).click()
    await page.getByRole('button', { name: 'Ver el siguiente paso' }).click()
    await page.getByRole('button', { name: 'Xubio', exact: true }).click()
    if (consent) await page.getByRole('checkbox').check()
    await page.getByRole('dialog').getByRole('link', { name: 'Hablar con el equipo' }).click()
    await expect(page).toHaveURL(/\/contacto$/)
    await expect(page.getByRole('dialog')).not.toBeVisible()
    await expect(page.locator('.demo-launcher')).toHaveCount(0)
    if (consent) {
      await expect(page.locator('.contact-context')).toContainText('Cobranzas · Xubio')
      await page.getByRole('button', { name: 'Quitar contexto' }).click()
    }
    await expect(page.locator('.contact-context')).toHaveCount(0)
  })
}

test('HTTP 500 preserves fields, retry acknowledges only acceptance', async ({ page }) => {
  await page.goto('/contacto')
  await fillContact(page)
  await page.getByRole('button', { name: 'Enviar solicitud' }).click()
  await expect(page.getByRole('alert')).toContainText('No pudimos confirmar')
  await expect(page.getByRole('textbox', { name: 'Nombre', exact: true })).toHaveValue('Prueba de navegador')
  await expect(page.getByRole('status')).toHaveCount(0)
  await page.route('**/api/contact', route => route.fulfill({ status: 200, json: { message: 'Workflow was started' } }))
  await page.getByRole('button', { name: 'Enviar solicitud' }).click()
  await expect(page.getByRole('status')).toContainText('El servicio aceptó tu solicitud')
  await expect(page.getByRole('status')).toContainText('todavía no está agendada')
  await expect(page.getByRole('status')).toBeFocused()
})

for (const mode of ['offline', 'html', 'rejected']) {
  test(`contact rejects ${mode}`, async ({ page }) => {
    await page.route('**/api/contact', route => mode === 'offline' ? route.abort('failed') : mode === 'html' ? route.fulfill({ status: 200, contentType: 'text/html', body: '<html>fallback</html>' }) : route.fulfill({ status: 200, json: { success: false } }))
    await page.goto('/contacto')
    await fillContact(page)
    await page.getByRole('button', { name: 'Enviar solicitud' }).click()
    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page.getByRole('status')).toHaveCount(0)
  })
}

test('pending disables submission and timeout permits retry', async ({ page }) => {
  let count = 0
  await page.route('**/api/contact', () => { count++ })
  await page.goto('/contacto')
  await fillContact(page)
  await page.clock.install()
  await page.getByRole('button', { name: 'Enviar solicitud' }).click()
  await expect(page.getByRole('button', { name: 'Enviando…' })).toBeDisabled()
  await expect.poll(() => count).toBe(1)
  await page.clock.fastForward(16000)
  await expect(page.getByRole('alert')).toContainText('podría duplicarse')
  await expect(page.getByRole('button', { name: 'Enviar solicitud' })).toBeEnabled()
  await page.unrouteAll({ behavior: 'ignoreErrors' })
})

test('English translation and pricing consistency', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Connect your ecosystem')
  await page.getByRole('button', { name: 'Try the demo', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('not an open-ended AI chat')
  await page.getByRole('button', { name: 'Close demo', exact: true }).click()
  await page.goto('/precios')
  await expect(page.locator('main')).toContainText('not unlimited')
  await expect(page.locator('main')).not.toContainText('ten positions')
})

test('responsive layouts do not overflow at 360, 390, 1024 and 1440', async ({ page }) => {
  for (const width of [360, 390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.getByRole('button', { name: 'Probar la demo', exact: true }).click()
    const bounds = await page.getByRole('dialog').boundingBox()
    expect(bounds.x).toBeGreaterThanOrEqual(0)
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1)
    await page.getByRole('button', { name: 'Cerrar demo', exact: true }).click()
  }
})

test('WCAG AA automated checks: home, demo and contact', async ({ page }) => {
  await page.goto('/')
  const audit = async () => {
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(result.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([])
  }
  await audit()
  await page.getByRole('button', { name: 'Probar la demo', exact: true }).click()
  await audit()
  await page.getByRole('dialog').getByRole('link', { name: 'Hablar con el equipo' }).click()
  await page.getByRole('textbox', { name: 'Nombre', exact: true }).waitFor()
  await audit()
})