import { test as base, expect } from '@playwright/test'
import { es } from '../../src/locales.es.js'
import { en } from '../../src/locales.en.js'

// Intercept in the whole context (including popups and external origins).
// Never forward a contact request, even if a test fails or uses a live baseURL.
const test = base.extend({
  contact: [async ({ context }, use) => {
    const contact = { requests: [], status: 200 }
    await context.route(/\/api\/contact(?:[/?#]|$)/, async route => {
      if (route.request().method() !== 'POST') {
        await route.fulfill({ status: 405, json: { error: 'Blocked by selection test' } })
        return
      }
      contact.requests.push(route.request().postDataJSON())
      await route.fulfill({
        status: contact.status,
        json: contact.status === 200 ? { message: 'Workflow was started' } : { error: 'Blocked by selection test' },
      })
    })
    await use(contact)
  }, { auto: true }],
})

test.use({ serviceWorkers: 'block' })
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('simple-lang', 'es'))
})

const consent = page => page.locator('.contact-selection').getByRole('checkbox')
const home = page => page.locator('header a[href="/"]').click()
const openContact = page => page.locator('.integration-footnote a[href="/contacto"]').click()

async function selectShopify(page) {
  await page.goto('/')
  const button = page.getByRole('button', { name: 'Seleccionar Shopify', exact: true })
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await button.click()
  await expect(page.getByRole('button', { name: 'Quitar Shopify', exact: true })).toHaveAttribute('aria-pressed', 'true')
}

async function submitContact(page) {
  await page.locator('form input[name="name"]').fill('Prueba de selección')
  await page.locator('form input[name="email"]').fill('selection@example.invalid')
  await page.locator('form select').selectOption({ index: 1 })
  await page.locator('form button[type="submit"]').click()
}

for (const optIn of [false, true]) {
  test(`tools enter the POST only with explicit opt-in: ${optIn}`, async ({ page, contact }) => {
    await selectShopify(page)
    await openContact(page)
    await expect(page.locator('.contact-selection')).toContainText('Herramientas: Shopify')
    await expect(consent(page)).not.toBeChecked()
    expect(contact.requests).toHaveLength(0)
    if (optIn) await consent(page).check()
    await submitContact(page)
    await expect(page.getByRole('status')).toContainText('El servicio aceptó tu solicitud')
    expect(contact.requests).toHaveLength(1)
    expect(contact.requests[0].text.includes('Herramientas: Shopify')).toBe(optIn)
    expect(contact.requests[0].text).not.toMatch(/integrationIds|moduleId|planIndex/)
    await home(page)
    await expect(page.getByRole('button', { name: 'Seleccionar Shopify', exact: true })).toHaveAttribute('aria-pressed', 'false')
    await openContact(page)
    await expect(page.locator('.contact-selection')).toHaveCount(0)
  })
}

test('opt-out after opt-in sends no selection', async ({ page, contact }) => {
  await selectShopify(page)
  await openContact(page)
  await consent(page).check()
  await consent(page).uncheck()
  await submitContact(page)
  await expect(page.getByRole('status')).toBeVisible()
  expect(contact.requests).toHaveLength(1)
  expect(contact.requests[0].text).not.toContain('Shopify')
})

for (const demoConsent of [false, true]) {
  test(`demo and selection consents stay independent: demo=${demoConsent}`, async ({ page, contact }) => {
    await selectShopify(page)
    await page.getByRole('button', { name: 'Probar la demo', exact: true }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', { name: 'Cobranzas', exact: true }).click()
    await dialog.getByRole('button', { name: 'Ver el siguiente paso' }).click()
    await dialog.getByRole('button', { name: 'Xubio', exact: true }).click()
    if (demoConsent) await dialog.getByRole('checkbox').check()
    await dialog.getByRole('link', { name: 'Hablar con el equipo' }).click()
    await expect(page.locator('.contact-context')).toHaveCount(demoConsent ? 1 : 0)
    await expect(consent(page)).not.toBeChecked()
    if (!demoConsent) await consent(page).check()
    expect(contact.requests).toHaveLength(0)
    await submitContact(page)
    await expect(page.getByRole('status')).toBeVisible()
    expect(contact.requests).toHaveLength(1)
    expect(contact.requests[0].text.includes('Demo elegida: Cobranzas')).toBe(demoConsent)
    expect(contact.requests[0].text.includes('Herramientas: Shopify')).toBe(!demoConsent)
  })
}

test('remove selection revokes consent and leaves the form usable', async ({ page, contact }) => {
  await selectShopify(page)
  await openContact(page)
  await consent(page).check()
  await page.getByRole('button', { name: 'Quitar selección', exact: true }).click()
  await expect(page.locator('.contact-selection')).toHaveCount(0)
  expect(contact.requests).toHaveLength(0)
  await submitContact(page)
  await expect(page.getByRole('status')).toBeVisible()
  expect(contact.requests).toHaveLength(1)
  expect(contact.requests[0].text).not.toContain('Shopify')
})

test('selection survives category, search, collapsed list and SPA routes', async ({ page, contact }) => {
  await selectShopify(page)
  const categories = page.getByRole('group', { name: 'Categorías de integración' })
  await categories.getByRole('button', { name: 'Pagos', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Quitar Shopify', exact: true })).toHaveCount(0)
  await expect(page.locator('.integration-selected-count')).toContainText('1 herramientas seleccionadas')
  await page.getByRole('button', { name: 'Seleccionar Stripe', exact: true }).click()
  await categories.getByRole('button', { name: 'Todas', exact: true }).click()
  const search = page.getByRole('searchbox', { name: 'Buscar integración' })
  await search.fill('no-existe')
  await expect(page.locator('.integration-empty')).toBeVisible()
  await expect(page.locator('.integration-selected-count')).toContainText('2 herramientas seleccionadas')
  await search.fill('Shopify')
  await expect(page.getByRole('button', { name: 'Quitar Shopify', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await search.fill('')
  await page.locator('.integration-expand').click()
  await page.locator('.integration-expand').click()
  await expect(page.getByRole('button', { name: 'Quitar Stripe', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await openContact(page)
  await expect(page.locator('.contact-selection')).toContainText('Shopify, Stripe')
  await home(page)
  await expect(page.locator('.integration-selected-count')).toContainText('2 herramientas seleccionadas')
  await page.getByRole('button', { name: 'Quitar Shopify', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Seleccionar Shopify', exact: true })).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.integration-selected-count')).toContainText('1 herramientas seleccionadas')
  expect(contact.requests).toHaveLength(0)
})

test('changing selection requires fresh consent on return to contact', async ({ page, contact }) => {
  await selectShopify(page)
  await openContact(page)
  await consent(page).check()
  await home(page)
  await page.getByRole('button', { name: 'Seleccionar Tango', exact: true }).click()
  await openContact(page)
  await expect(page.locator('.contact-selection')).toContainText('Shopify, Tango')
  await expect(consent(page)).not.toBeChecked()
  await submitContact(page)
  await expect(page.getByRole('status')).toBeVisible()
  expect(contact.requests[0].text).not.toMatch(/Shopify|Tango/)
})

test('English controls and language changes reset consent in place', async ({ page, contact }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await page.getByRole('button', { name: 'Select Shopify', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Remove Shopify', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await openContact(page)
  await expect(page.locator('.contact-selection')).toContainText('Tools: Shopify')
  await page.getByRole('checkbox', { name: 'Include my selection in this inquiry' }).check()
  await page.getByRole('button', { name: 'Español', exact: true }).click()
  await expect(consent(page)).not.toBeChecked()
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(consent(page)).not.toBeChecked()
  await consent(page).check()
  await submitContact(page)
  await expect(page.getByRole('status')).toBeVisible()
  expect(contact.requests).toHaveLength(1)
  expect(contact.requests[0].text).toContain('Tools: Shopify')
})

for (const [index, tier] of es.pricing.tiers.entries()) {
  test(`plan index ${index} resolves its catalog label with opt-in`, async ({ page, contact }) => {
    await page.goto('/precios')
    await page.locator('.pricing-tier').nth(index).getByRole('link', { name: 'Consultar este plan' }).click()
    await expect(page.locator('.contact-selection li')).toHaveText([`Plan: ${tier.tag}`])
    await expect(consent(page)).not.toBeChecked()
    expect(contact.requests).toHaveLength(0)
    await page.getByRole('button', { name: 'English', exact: true }).click()
    await expect(page.locator('.contact-selection li')).toHaveText([`Plan: ${en.pricing.tiers[index].tag}`])
    // Cloud/On-Premise have identical ES/EN labels. Wait for the lazy dictionary,
    // otherwise consent is given in ES and correctly revoked when EN arrives.
    await page.getByRole('checkbox', { name: 'Include my selection in this inquiry' }).check()
    await submitContact(page)
    await expect(page.getByRole('status')).toBeVisible()
    expect(contact.requests).toHaveLength(1)
    expect(contact.requests[0].text).toContain(`Plan: ${en.pricing.tiers[index].tag}`)
    expect(contact.requests[0].text).not.toContain('planIndex')
  })
}

test('choosing a plan preserves tools but does not authorize sending them', async ({ page, contact }) => {
  await selectShopify(page)
  await page.locator('footer a[href="/precios"]').click()
  await page.locator('.pricing-tier').first().getByRole('link', { name: 'Consultar este plan' }).click()
  await expect(page.locator('.contact-selection')).toContainText('Herramientas: Shopify')
  await expect(page.locator('.contact-selection')).toContainText(`Plan: ${es.pricing.tiers[0].tag}`)
  await expect(consent(page)).not.toBeChecked()
  await submitContact(page)
  await expect(page.getByRole('status')).toBeVisible()
  expect(contact.requests[0].text).not.toMatch(/Shopify|Plan:/)
  await home(page)
  await openContact(page)
  await expect(page.locator('.contact-selection')).toHaveCount(0)
})

test('contact errors keep selection; retry can opt out', async ({ page, contact }) => {
  contact.status = 500
  await selectShopify(page)
  await openContact(page)
  await consent(page).check()
  await submitContact(page)
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(consent(page)).toBeChecked()
  await expect(page.locator('.contact-selection')).toContainText('Shopify')
  expect(contact.requests[0].text).toContain('Herramientas: Shopify')
  contact.status = 200
  await consent(page).uncheck()
  await submitContact(page)
  await expect(page.getByRole('status')).toBeVisible()
  expect(contact.requests).toHaveLength(2)
  expect(contact.requests[1].text).not.toContain('Shopify')
})

test('mobile Escape closes menu and returns focus; API remains footer-only', async ({ page, contact }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const menu = page.locator('header button[aria-controls="mobile-navigation"]')
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await menu.click()
  await expect(menu).toHaveAttribute('aria-expanded', 'true')
  const navigation = page.locator('#mobile-navigation')
  await expect(navigation).toBeVisible()
  await navigation.getByRole('link').first().focus()
  await page.keyboard.press('Escape')
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await expect(navigation).not.toBeVisible()
  await expect(menu).toBeFocused()
  await menu.click()
  await expect(navigation).toBeVisible()
  await expect(page.locator('header a[href="https://api.cumar.com.ar/docs"]')).toHaveCount(0)
  await expect(page.locator('footer a[href="https://api.cumar.com.ar/docs"]')).toHaveCount(1)
  expect(contact.requests).toHaveLength(0)
})