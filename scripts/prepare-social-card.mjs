import sharp from 'sharp'
import { fileURLToPath } from 'node:url'

const source = fileURLToPath(new URL('../public/og-everyday-ai.svg', import.meta.url))
const output = fileURLToPath(new URL('../public/og-everyday-ai.png', import.meta.url))
await sharp(source).png().toFile(output)
console.log(`Social card generated: ${output}`)