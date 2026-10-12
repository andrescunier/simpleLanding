import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { integrations } from '../../src/integrations.js'
import { siteMetadata } from '../../src/siteMetadata.js'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('simple-lang', 'es'))
  await page.route('**/api/contact', route => route.fulfill({status:500,json:{error:'blocked by test'}}))
})

test('ecosystem: categories, search, scopes and no repeated pricing', async ({ page }, info) => {
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.locator('main')).not.toContainText('USD 200')
  await expect(page.locator('.integration-catalog li')).toHaveCount(12)
  await expect(page.locator('main')).not.toContainText(/n8n/i)
  await page.getByRole('button',{name:`Ver las ${integrations.length} conexiones`}).click()
  await expect(page.locator('.integration-catalog li')).toHaveCount(integrations.length)
  await page.getByRole('group', {name:'Categorías de integración'}).getByRole('button',{name:'Ecommerce',exact:true}).click()
  await expect(page.locator('.integration-catalog li')).toHaveCount(7)
  await expect(page.locator('#integraciones')).toContainText('Vía API · a implementar')
  await page.getByRole('searchbox',{name:'Buscar integración'}).fill('no-existe')
  await expect(page.locator('.integration-empty')).toBeVisible()
  await page.getByRole('searchbox',{name:'Buscar integración'}).fill('Shopify')
  await expect(page.locator('.integration-catalog li')).toHaveCount(1)
  await page.getByRole('searchbox',{name:'Buscar integración'}).fill('')
  await page.getByRole('group',{name:'Categorías de integración'}).getByRole('button',{name:'Todas',exact:true}).click()
  await expect(page.locator('.scale-section')).toContainText('Multitenant')
  await expect(page.locator('.scale-section')).toContainText('Multimoneda')
  for (const image of await page.locator('.integration-catalog img').all()) {
    await image.scrollIntoViewIfNeeded()
    await expect.poll(()=>image.evaluate(img=>img.complete && img.naturalWidth>0)).toBe(true)
  }
  await page.getByRole('button',{name:'Mostrar selección'}).click()
  await page.locator('.integration-explorer').screenshot({path:info.outputPath('integrations.png')})
  await page.locator('.scale-section').screenshot({path:info.outputPath('scale.png')})
  const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
  expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([])
})

test('animation is finite and reduced motion is honored', async ({page},info) => {
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('/')
  const heroAnimation = await page.locator('.hero-repetitive').evaluate(el=>({name:getComputedStyle(el,'::after').animationName,duration:getComputedStyle(el,'::after').animationDuration,iterations:getComputedStyle(el,'::after').animationIterationCount}))
  expect(heroAnimation).toEqual({name:'simplify-line',duration:'4.5s',iterations:'1'})
  await page.locator('.connection-motion').scrollIntoViewIfNeeded()
  await expect(page.locator('.connection-motion')).toHaveClass(/is-in/)
  expect(await page.locator('.connection-packet').first().evaluate(el=>getComputedStyle(el).animationIterationCount)).toBe('1')
  await page.getByRole('button',{name:'Repetir animación'}).click()
  await expect(page.locator('.automation-nodes li')).toHaveCount(4)
  await page.locator('.automation-board').screenshot({path:info.outputPath('automation.png'),animations:'disabled'})
  await page.emulateMedia({reducedMotion:'reduce'})
  expect(await page.locator('.automation-nodes li').first().evaluate(el=>getComputedStyle(el).animationName)).toBe('none')
  expect(await page.locator('.hero-repetitive').evaluate(el=>getComputedStyle(el,'::after').animationName)).toBe('none')
  expect(await page.locator('.connection-packet').first().evaluate(el=>getComputedStyle(el).animationName)).toBe('none')
  expect(await page.locator('.hero-product-v2').evaluate(el=>getComputedStyle(el).animationName)).toBe('none')
})

test('polish: footer destinations are unique and headline has descender space', async ({page},info) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const footerLinks = await page.locator('footer a').evaluateAll(links=>links.map(a=>a.getAttribute('href')))
  expect(new Set(footerLinks).size).toBe(footerLinks.length)
  await expect(page.locator('footer a[href="https://api.cumar.com.ar/docs"]')).toHaveCount(1)
  await expect(page.locator('.hero-body-v2')).toContainText('desde un solo lugar')
  const title = page.locator('.hero-copy-v2 h1')
  const metrics = await title.evaluate(el=>{const s=getComputedStyle(el);return {font:s.fontFamily,line:parseFloat(s.lineHeight)/parseFloat(s.fontSize),padding:parseFloat(s.paddingBottom)/parseFloat(s.fontSize),overflow:s.overflow}})
  expect(metrics.font).toContain('Outfit')
  expect(metrics.line).toBeGreaterThanOrEqual(1.13)
  expect(metrics.padding).toBeGreaterThanOrEqual(.24)
  expect(metrics.overflow).toBe('visible')
  await title.screenshot({path:info.outputPath('headline.png')})
  await page.locator('footer').screenshot({path:info.outputPath('footer.png')})
})

test('platform links to the integration section after SPA navigation', async ({page}) => {
  await page.goto('/plataforma')
  await page.getByRole('link',{name:'Explorar ecommerce, pagos, CRM y datos'}).click()
  await expect(page).toHaveURL(/\/#integraciones$/)
  await expect(page.locator('#integraciones h2')).toBeInViewport()
})

test('ecosystem copy and page titles stay consistent across language and legal navigation', async ({page, request}) => {
  const html = await (await request.get('/')).text()
  expect(html).toContain(`<title>${siteMetadata.es.title}</title>`)
  expect(html).not.toMatch(/superintelligence/i)
  await page.goto('/')
  await expect(page).toHaveTitle(siteMetadata.es.title)
  for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
    await expect(page.locator(selector)).toHaveAttribute('content', siteMetadata.es.title)
  }
  await expect(page.locator('.hero-body-v2')).toContainText('ecommerce, pagos, conversaciones, datos, ERP y CRM')
  await expect(page.locator('#integraciones h2')).toHaveText('Todo tu ecosistema. Una operación centralizada.')
  await page.locator('footer a[href="/privacidad"]').click()
  await expect(page).toHaveTitle(`Política de privacidad · ${siteMetadata.es.title}`)
  await page.locator('footer a[href="/plataforma"]').click()
  await expect(page).toHaveTitle(siteMetadata.es.title)
  await page.getByRole('button',{name:'English',exact:true}).click()
  await expect(page).toHaveTitle(siteMetadata.en.title)
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content',siteMetadata.en.description)
  await page.locator('header a[href="/"]').click()
  await expect(page.locator('.hero-body-v2')).toContainText('ecommerce, payments, conversations, data, ERP and CRM')
  await expect(page).toHaveTitle(siteMetadata.en.title)
})