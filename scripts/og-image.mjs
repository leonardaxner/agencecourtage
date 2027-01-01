/* Generates the social sharing image and app icons from the site's own assets.
   Run with: npm run assets */
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const OUT = 'public'

const ogSvg = Buffer.from(`
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="veil" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#171513" stop-opacity="0.62"/>
      <stop offset="55%" stop-color="#171513" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#171513" stop-opacity="0.52"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#veil)"/>
  <rect x="72" y="72" width="56" height="4" fill="#B5522E"/>
  <text x="72" y="330" font-family="DejaVu Serif" font-size="170" font-weight="bold" letter-spacing="10" fill="#F3EEE9">Aurel</text>
  <text x="76" y="410" font-family="DejaVu Sans" font-size="34" font-weight="bold" letter-spacing="1" fill="#F3EEE9">Courtage en crédit &amp; financement</text>
  <text x="76" y="462" font-family="DejaVu Sans" font-size="24" fill="#F3EEE9" fill-opacity="0.82">Vaduz, Liechtenstein · Établissements agréés en Europe</text>
  <text x="76" y="566" font-family="DejaVu Sans" font-size="18" letter-spacing="2" fill="#F3EEE9" fill-opacity="0.65">AUREL-FINANCE.LI</text>
</svg>`)

const iconSvg = (size) => Buffer.from(`
<svg width="${size}" height="${size}" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" rx="112" fill="#F3EEE9"/>
  <circle cx="256" cy="256" r="196" fill="none" stroke="#B5522E" stroke-width="10"/>
  <text x="256" y="352" text-anchor="middle" font-family="DejaVu Serif" font-size="280" font-weight="bold" fill="#1D1B17">A</text>
  <circle cx="366" cy="366" r="16" fill="#B5522E"/>
</svg>`)

await mkdir(`${OUT}/images`, { recursive: true })

await sharp('public/images/hero.jpg')
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .composite([{ input: ogSvg, top: 0, left: 0 }])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(`${OUT}/images/og-aurel.jpg`)

for (const size of [192, 512]) {
  await sharp(iconSvg(size))
    .png()
    .toFile(`${OUT}/favicon-${size}.png`)
}

console.log('Generated og-aurel.jpg and favicon-192/512.png')
