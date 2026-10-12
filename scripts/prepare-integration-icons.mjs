import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import * as icons from 'simple-icons'
import sharp from 'sharp'
import { integrations } from '../src/integrations.js'

const dir = new URL('../public/brands/', import.meta.url)
await mkdir(dir, { recursive: true })
const mercadoUrl = 'https://http2.mlstatic.com/frontend-assets/ml-web-navigation/ui-navigation/5.21.22/mercadolibre/favicon.svg'
const mercadoResponse = await fetch(mercadoUrl)
if (!mercadoResponse.ok) throw new Error('Mercado Libre official artwork unavailable')
const mercadoSvg = await mercadoResponse.text()
const tiendaResponse = await fetch('https://www.tiendanube.com')
if (!tiendaResponse.ok) throw new Error('Tiendanube official site unavailable')
const tiendaHtml = await tiendaResponse.text()
const tiendaSvg = tiendaHtml.match(/<div class="footer-brand-logo">\s*(<svg[\s\S]*?<\/svg>)/)?.[1]
for (const [id, svg] of [['mercadolibre', mercadoSvg], ['tiendanube', tiendaSvg]]) {
  if (!svg?.includes('<svg') || /<script|<foreignObject|onload=|javascript:/i.test(svg)) throw new Error(`Invalid artwork: ${id}`)
  await writeFile(new URL(`${id}.svg`, dir), svg.replace('fill="currentColor"', 'fill="#0050c3"'))
}
for (const item of [...integrations.filter(item => item.icon), { id: 'n8n', icon: 'siN8n' }]) {
  const icon = icons[item.icon]
  if (!icon) throw new Error(`Missing icon: ${item.icon}`)
  await writeFile(new URL(`${item.id}.svg`, dir), icon.svg.replace('<svg ', `<svg fill="#${icon.hex}" `))
  if (['woocommerce', 'odoo'].includes(item.id)) {
    await sharp(Buffer.from(icon.svg.replace('<svg ', `<svg fill="#${icon.hex}" `)), { density: 600 }).trim().resize({width:384}).webp({lossless:true}).toFile(fileURLToPath(new URL(`${item.id}-wordmark.webp`, dir)))
  }
}
await writeFile(new URL('catalog-sources.json', dir), JSON.stringify(integrations.map(({id,name,via,source,icon}) => ({id,name,via,source,iconSource: icon ? 'Simple Icons 16.31.0' : undefined})), null, 2) + '\n')
console.log(`Prepared local integration icons in ${fileURLToPath(dir)}`)