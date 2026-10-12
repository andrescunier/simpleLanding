import { readdir, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import sharp from 'sharp'

const root = fileURLToPath(new URL('../test-results/', import.meta.url))
await mkdir(path.join(root, 'review'), { recursive: true })
for (const mode of ['desktop', 'mobile']) {
  const folders = (await readdir(root)).filter(name => name.startsWith('visual-pages-visual-and-accessibility-review-') && name.endsWith(`-${mode}`))
  // Keep mobile at native size; desktop at 600px for a legible visual index.
  const width = mode === 'mobile' ? 390 : 600
  const height = mode === 'mobile' ? 844 : 375
  for (let start = 0; start < folders.length; start += 6) {
    const layers = []
    for (const [index, folder] of folders.slice(start, start + 6).entries()) {
      const image = await sharp(path.join(root, folder, 'viewport.png')).resize(width, height).toBuffer()
      layers.push({ input: image, left: (index % 3) * width, top: Math.floor(index / 3) * height })
    }
    await sharp({ create: { width: width * 3, height: height * 2, channels: 3, background: '#ddd' } }).composite(layers).png().toFile(path.join(root, 'review', `${mode}-${start}.png`))
  }
}
console.log('Visual contact sheets saved under test-results/review.')