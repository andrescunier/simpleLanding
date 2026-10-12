import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import sharp from 'sharp'
import { siWhatsapp } from 'simple-icons'

const root = fileURLToPath(new URL('../public/', import.meta.url))
await mkdir(path.join(root, 'brands'), { recursive: true })
const sources = [
  ['tango.svg', 'https://www.axoft.com/img/logos/logo_TangoAISoftware-blanco.svg'],
  ['xubio.svg', 'https://xubio.com/xubio-logo.svg'],
]
for (const [file, url] of sources) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  const svg = await response.text()
  if (!svg.includes('<svg') || /<script|<foreignObject|onload=|javascript:/i.test(svg)) throw new Error(`Unsafe or invalid SVG: ${file}`)
  await writeFile(path.join(root, 'brands', file), svg)
}
await writeFile(path.join(root, 'brands', 'whatsapp.svg'), siWhatsapp.svg.replace('<svg ', '<svg fill="#128C7E" '))
await mkdir(path.join(root, 'portraits'), { recursive: true })
const portraits = (await readdir(root)).filter(file => file.endsWith('.jpg'))
for (const file of portraits) {
  const id = path.basename(file, '.jpg')
  for (const width of [96, 256, 480]) {
    await sharp(path.join(root, file)).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 84 }).toFile(path.join(root, 'portraits', `${id}-${width}.webp`))
  }
}
await mkdir(path.join(root, 'screens'), { recursive: true })
for (const file of await readdir(path.join(root, 'fronts'))) {
  if (!/\.(jpg|png)$/.test(file)) continue
  await sharp(path.join(root, 'fronts', file)).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 86 }).toFile(path.join(root, 'screens', `${path.parse(file).name}.webp`))
}
console.log(`Prepared verified brand assets, ${portraits.length * 3} responsive portraits and optimized product screenshots.`)