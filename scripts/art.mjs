import sharp from 'sharp'
import { readFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

// Supply the source folder of original ImageGen sheets. The site only needs the finished WebPs.
const source = process.argv[2]
const spec = JSON.parse(readFileSync('scripts/prompts.json', 'utf8'))
mkdirSync('public/art', { recursive: true })
mkdirSync('tmp', { recursive: true })
const sheet = []
for (const [name, {file, trim}] of Object.entries(spec)) {
  if (process.argv[3] && !process.argv.slice(3).includes(name)) continue
  const original = sharp(join(source, file))
  const { width, height } = await original.metadata()
  if (name === 'logo') {
    await original.resize(288, 288, { fit: 'contain', background: '#0000' }).png().toFile('public/sun.png')
    continue
  }
  if (name === 'sky' || name === 'hero') {
    await original.webp({ quality: name === 'hero' ? 89 : 81 }).toFile(name === 'sky' ? 'public/sky.webp' : 'public/art/meadow.webp')
    continue
  }
  const { data, info } = await original.clone().removeAlpha().raw().toBuffer({resolveWithObject: true})
  const score = (axis, at) => {
    const len = axis === 'x' ? height : width
    const step = axis === 'x' ? 1 : width
    let sum = 0
    for (let i = 0; i < len; i++) {
      const pos = (at * step + i * (step === 1 ? width : 1)) * info.channels
      for (let c = 0; c < 3; c++) sum += Math.abs(data[pos + c] - data[pos - step * info.channels + c])
    }
    return sum / (len * 3)
  }
  function cuts(dim, axis) {
    return [0, ...[1,2].map(n => {
      const center = Math.round(dim * n / 3)
      const candidates = Array.from({length: 117}, (_,i) => center + i - 58)
      return candidates.map(at => ({at, value: score(axis, at)})).sort((a,b) => b.value - a.value)[0].at
    }), dim]
  }
  const xs = trim?.x || cuts(width, 'x'), ys = trim?.y || cuts(height, 'y')
  console.log(name, width, height, xs, ys)
  for (let i = 0; i < 9; i++) {
    const x = i % 3, y = Math.floor(i / 3)
    const box = { left: xs[x] + 3, top: ys[y] + 3, width: xs[x+1] - xs[x] - 6, height: ys[y+1] - ys[y] - 6 }
    const tile = original.clone().extract(box)
    await tile.clone().webp({quality: 93}).toFile('public/art/' + name + i + '.webp')
    sheet.push({input: await tile.resize(92,115,{fit:'fill'}).png().toBuffer(), top: Math.floor(sheet.length / 9) * 118, left: x * 94 + y * 282 })
  }
}
await sharp({create:{width:846,height:118*sheet.length/9,channels:3,background:'#fff'}}).composite(sheet).jpeg({quality:89}).toFile('tmp/overview.jpg')
