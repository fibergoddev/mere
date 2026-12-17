import { memo, useEffect, useRef } from 'react'
import type { Post } from './feed'

const type = {
  display: '400 SIZEpx "DM Serif Display", Georgia, serif',
  script: '600 SIZEpx Caveat, cursive',
  book: '500 SIZEpx Lora, Georgia, serif',
  italic: 'italic 500 SIZEpx Lora, Georgia, serif',
  strong: '680 SIZEpx "DM Sans Variable", sans-serif',
  warm: '600 SIZEpx "Fraunces Variable", serif',
}
const font = (face: string, size: number) => face.replace('SIZE', String(size))
let loaded: Promise<unknown> | undefined
function ready() {
  return loaded ??= Promise.allSettled(Object.values(type).map(face => document.fonts.load(font(face, 50))))
}

type Ctx = CanvasRenderingContext2D
function star(ctx: Ctx, x: number, y: number, r: number) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(r*.8,r)
  ctx.beginPath()
  ctx.moveTo(0, -1)
  for (let i=0; i<4; i++) {
    ctx.quadraticCurveTo(.1, -.1, 1, 0)
    ctx.rotate(Math.PI / 2)
  }
  ctx.fill()
  ctx.restore()
}

function lines(ctx: Ctx, str: string, width: number) {
  const result: string[] = []
  for (const part of str.split('\n')) {
    const wrap = (max: number) => {
      const list: string[] = []
      let line = ''
      for (const word of part.split(' ')) {
        if (line && ctx.measureText(line + ' ' + word).width > max) {
          list.push(line)
          line = ''
        }
        line += (line ? ' ' : '') + word
      }
      return [...list, line]
    }
    let best = wrap(width)
    for (let w = width - 12; best.length > 1 && w > width*.55; w -= 12) {
      const test = wrap(w)
      if (test.length > best.length) break
      best = test
    }
    result.push(...best)
  }
  return result
}

const crowded = /^(paper5|evening[234]|coast4|days[4678]|home[07]|blue4|garden[37]|rain3|little[38]|bloom6|friends3|dream0|engravings[078]|station[135]|sea4|quiet4|summit8|orchard7|kin8)$/
function lettering(ctx: Ctx, post: Post) {
  const {art, lightInk, style, variant} = post
  ctx.clearRect(0, 0, 1080, 800)
  ctx.save()
  const busy = crowded.test(art)
  if ((style !== 'year' || art !== 'meadow') && style!=='letters' && style!=='play') {
    const glaze = ctx.createLinearGradient(0,0,0,795)
    const color = lightInk ? '8,18,44' : '255,244,225'
    const alpha = busy ? .72 : lightInk ? .22 : art.startsWith('home') ? .3 : .09
    glaze.addColorStop(0, 'rgba('+color+','+alpha+')')
    glaze.addColorStop(.55, 'rgba('+color+','+alpha+')')
    glaze.addColorStop(1, 'rgba('+color+',0)')
    ctx.fillStyle = glaze
    ctx.fillRect(0,0,1080,800)
  }
  ctx.textAlign = 'center'
  ctx.fillStyle = lightInk ? '#fffcef' : ['#382c28','#233e52','#3b3025','#293e33'][variant%4]
  if (lightInk) {
    ctx.shadowColor = 'rgba(0,22,61,.23)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 3
  }
  if (style==='letters') {
    ctx.textAlign='left'
    if (art==='mail3' || art==='mail6') {
      const veil = ctx.createLinearGradient(0,0,0,700)
      veil.addColorStop(0,'#fff3dbce')
      veil.addColorStop(.63,'#fff3dbbd')
      veil.addColorStop(1,'#fff3db00')
      ctx.fillStyle=veil
      ctx.fillRect(0,0,815,700)
    }
    if (!lightInk) ctx.fillStyle = '#543725'
    ctx.font = font(type.strong,30)
    ctx.letterSpacing='2px'
    ctx.fillText((post.stamp || '').toUpperCase(), 82,108,672)
    ctx.letterSpacing='0px'
    ctx.font = font(type.script,82)
    ctx.fillText(post.first,78,248,750)
    let size=58
    ctx.font = font(type.book,size)
    while (lines(ctx,post.last,881).length>4 && size>44) ctx.font=font(type.book,--size)
    lines(ctx,post.last,881).forEach((s,i)=>ctx.fillText(s,85,345+i*size*1.3))
    ctx.restore()
    return
  }
  if (post.stamp) {
    ctx.font = font(type.strong, 32)
    ctx.letterSpacing = '4px'
    ctx.fillText(post.stamp.toUpperCase(),540,92,900)
    ctx.letterSpacing = '0px'
  }
  if (style === 'wish' || style==='play') {
    const wish=style==='wish'
    if (!wish) ctx.fillStyle=['#51221b','#153453','#45301f'][variant%3]
    ctx.font=font(wish?type.italic:type.warm,wish?66:86)
    ctx.fillText(post.first,540,221,906)
    if (wish) {
      star(ctx,540,293,22)
      star(ctx,485,293,8)
      star(ctx,595,293,8)
    } else {
      ctx.beginPath()
      ctx.moveTo(400,265)
      ctx.quadraticCurveTo(526,239,678,261)
      ctx.quadraticCurveTo(514,257,400,265)
      ctx.fill()
    }
    let size=wish?68:78
    const face=wish?type.display:type.script
    ctx.font=font(face,size)
    const start=wish?393:353
    while (lines(ctx,post.last,890).length>3 && size>50) ctx.font=font(face,--size)
    lines(ctx,post.last,890).forEach((s,i)=>ctx.fillText(s,540,start+i*size*1.1))
  } else if (style === 'transition') {
    const [from,lesson] = post.first.split('\n')
    const [to,hope] = post.last.split('\n')
    ctx.font = font(type.display, 119)
    ctx.fillText(from,540,222)
    ctx.font = font(type.book, 54)
    ctx.fillText(lesson,540,293,903)
    ctx.font = font(type.display, 148)
    ctx.fillText(to,540,457)
    star(ctx,326,398,18)
    star(ctx,754,398,18)
    ctx.font = font(type.script, 75)
    ctx.fillText(hope,540,540,900)
  } else if (style === 'year') {
    ctx.font = font(type.display, 240)
    ctx.letterSpacing = '-9px'
    ctx.fillText(post.first, 532, 336)
    ctx.letterSpacing = '0px'
    star(ctx, 227, 247, 28)
    star(ctx, 257, 205, 12)
    star(ctx, 857, 282, 23)
    star(ctx, 826, 320, 10)
    let size = 77
    ctx.font = font(type.script, size)
    while (lines(ctx,post.last,865).length > 2 && size > 57) {
      ctx.font = font(type.script, --size)
    }
    lines(ctx,post.last,865).forEach((line,i) => ctx.fillText(line, 536, 427+i*(size+1)))
  } else {
    const [heading, sub, base, small] = ({
      book: [type.display, type.italic, 95, 56],
      script: [type.script, type.book, 111, 56],
      soft: [type.warm, type.script, 83, 71],
      bold: [type.strong, type.book, 80, 54],
      note: [type.italic, type.italic, 82, 60],
    } satisfies Record<string, [string,string,number,number]>)[style as 'book']
    const maxH = post.stamp ? (busy ? 400 : 462) : (busy ? 408 : 485)
    let scale = 1, title: string[], body: string[], height: number
    do {
      ctx.font = font(heading, base*scale)
      title = lines(ctx,post.first,888)
      ctx.font = font(sub, small*scale)
      body = lines(ctx,post.last,830)
      height = (title.length*base*1.08 + body.length*small*1.2)*scale + 34
      if (height <= maxH || scale < .59) break
      scale -= .035
    } while (true)
    const center = post.stamp ? (busy ? 345 : 386) : (busy ? 300 : 340 + (variant%3)*12)
    let y = center - height/2
    const draw = (face: string, size: number, list: string[], spacing: number) => {
      ctx.font = font(face, size*scale)
      for (const line of list) {
        ctx.fillText(line, 540, y + size*scale*.84)
        y += size*scale*spacing
      }
    }
    draw(heading,base,title,1.08)
    y += 34
    draw(sub,small,body,1.2)
    if (variant%4 === 2 && !busy && y<530) {
      star(ctx,540,y+55,22)
      star(ctx,492,y+55,9)
      star(ctx,588,y+55,9)
    }
  }
  ctx.restore()
}

export function artUrl(post: Post) {
  return '/art/' + post.art + '.webp'
}

export const Poster = memo(function Poster({post, priority = false}:{post: Post, priority?: boolean}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let active = true
    void ready().then(() => {
      const ctx = canvas.current?.getContext('2d')
      if (active && ctx) lettering(ctx, post)
    })
    return () => { active = false }
  },[post])
  return <>
    <img src={artUrl(post)} alt="" fetchPriority={priority ? 'high' : 'low'} draggable={false} />
    <canvas ref={canvas} width={1080} height={800} aria-hidden="true" />
    {post.style==='wish' && <span className="starlight" aria-hidden="true"><i/><i/><i/><i/></span>}
    <span className="sr-only">{post.stamp} {post.first} {post.last}</span>
  </>
})

export async function download(post: Post) {
  const photo = new Image()
  photo.src = artUrl(post)
  await Promise.all([photo.decode(), ready()])
  const poster = document.createElement('canvas')
  poster.width = 1080
  poster.height = 1350
  const ctx = poster.getContext('2d')!
  lettering(ctx,post)
  ctx.globalCompositeOperation = 'destination-over'
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(photo,0,0,1080,1350)
  const blob = await new Promise<Blob | null>(resolve => poster.toBlob(resolve,'image/jpeg',.94))
  if (!blob) throw Error('Export failed')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'mere-' + post.id + '.jpg'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}
