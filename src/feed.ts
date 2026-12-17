import { verses } from './words.ts'
import { dateFor, feature, localDay } from './calendar.ts'
import { datedTitle } from './titles.ts'
import { orderAt, surpriseAt, series } from './surprises.ts'
import { compose, dailyCount, normalCount, mix } from './compose.ts'
import { plan } from './plan.ts'
export { dailyCount }
export { localDay }

export const perDay = 24

const collections = ['paper', 'evening', 'coast', 'skies', 'alps', 'dream', 'days', 'home',
  'blue', 'friends', 'garden', 'rain', 'little', 'road', 'bloom', 'cosmos']
const dark = new Set(['meadow', 'evening', 'skies', 'dream', 'blue', 'rain', 'road', 'cosmos', 'summit','orchard','station','engravings','wish','lantern'])
const mod = (n: number, size: number) => ((n % size) + size) % size

function opening(year: number) {
  return [
    ['meadow', String(year), 'I’m ready for all the good\ncoming my way.', 'year'],
    ['coast0', 'Inhale the future.', 'Exhale the past.', 'script'],
    ['evening0', String(year - 1) + ', thank you for the lessons.', String(year) + ', I’m ready.', 'bold'],
    ['paper0', 'A good day can start at 4 pm.', 'Especially with the right song.', 'soft'],
    ['alps4', 'One little step.', 'That’s all a mountain ever asks for at a time.', 'book'],
    ['home1', 'Today, I’ll go easy.', 'The sun came up without my help.', 'script'],
    ['dream1', 'What if it all works out?', 'I’d like to be there to find out.', 'book'],
    ['friends0', 'A simple kind of rich.', 'Good company. Something sweet. All afternoon.', 'soft'],
    ['skies1', 'A window seat, please.', 'I’d like to enjoy the part between here and there.', 'book'],
    ['garden3', 'Letting go', 'makes room for something new.', 'script'],
    ['little0', 'Still going.', 'At the speed of growing things.', 'soft'],
    ['rain3', 'One quiet minute.', 'Even on the busiest day, there’s a place for it.', 'book'],
    ['days5', 'More of this, please.', 'Fruit in season. A slow breakfast. A phone left in another room.', 'soft'],
    ['cosmos6', 'A little perspective.', 'Somewhere on this blue dot, the sun is coming up.', 'book'],
    ['bloom8', 'The dream is still there.', 'I can walk toward it again today.', 'script'],
    ['road0', 'Try it badly.', 'Then try it a little better. That’s how a favorite thing begins.', 'bold'],
    ['blue2', 'No rush.', 'The river knows the way.', 'script'],
    ['paper2', 'A nap is a plan.', 'A very good one, actually.', 'soft'],
    ['evening6', 'My wish for ' + year, 'More nights worth staying up for. More mornings I’m glad to see.', 'book'],
    ['coast2', 'The road is open.', 'I’m allowed to change my mind about where it leads.', 'bold'],
    ['home4', 'Just one sentence.', 'I can write one sentence. Then I’ll see about the next.', 'script'],
    ['skies2', 'Look at all that light.', 'Some of it is falling on me.', 'book'],
    ['friends4', 'Future me called.', 'Apparently we get the hang of it.', 'soft'],
    ['dream4', 'Somewhere between', 'where I started and where I’m going, I found a little peace.', 'book'],
  ]
}

export type Post = {
  id: string
  stamp?: string
  art: string
  first: string
  last: string
  style: string
  lightInk: boolean
  variant: number
}

function make(id: string, art: string, first: string, last: string, style: string, variant: number): Post {
  return { id, art, first, last, style, variant, lightInk: dark.has(art.replace(/\d+$/, '')) }
}

// The welcome collection uses fixed illustrations. Skip those backgrounds
// in the first five following batches, keeping the original permalinks.
let welcome: { day: number, indices: number[] } | undefined
function afterWelcome(day: number, index: number) {
  const windowSize = 5 * perDay
  if (welcome?.day !== day) {
    const reserved = new Set(opening(2027).map(note => note[0]))
    const indices = Array.from({length: windowSize}, (_, i) => i)
      .filter(i => !reserved.has(regular(day,i).post.art))
    welcome = { day, indices }
  }
  return welcome.indices[index] ?? (index + windowSize - welcome.indices.length)
}

// A day gets its own column. Reading more takes the next block in the same
// column. A stride of 70 partitions the 14,210 day cycle into 70 disjoint
// streams, each 203 blocks (4,872 posts) long before the first full cycle.
function regular(day:number,offset:number) {
  const block = day + Math.floor(offset / perDay) * 70
  const slot = offset % perDay
  const n = block * perDay + slot
  // Each 12-post half has one of each theme. Each line moves on a
  // separate permutation of the 14x14 pairs. Same text only after 98 days.
  const turn = mod(block * 2 + Math.floor(slot / 12), 196)
  const topic = mod(slot * 7 + turn * 5, 12)
  const {first, last} = verses[topic]
  const a = mod(turn * 3 + topic * 5 + Math.floor(turn / 14)*5, 14)
  const b = mod(a * 5 + Math.floor(turn / 14) + topic, 14)
  // 145 and 2352 are coprime. All 341,040 art + text pairs are distinct.
  const image = mod(n * 37 + 93, 145)
  const art = image === 144 ? 'meadow' : collections[image % 16] + Math.floor(image / 16)
  const variant = mod(Math.floor(n / 145) * 5 + image, 12)
  const style = ['book','soft','script','bold','book','note'][mod(a + b + topic + variant, 6)]
  return { post:make('p' + n, art, first[a], last[b], style, variant), topic, a }
}

export function postAt(day: number, position: number, intro = false): Post {
  const c = dateFor(day)
  const welcome = intro && position < perDay
  const offset = intro && !welcome ? afterWelcome(day,position - perDay) : position
  // Keep the welcome set's writing separate from the subsequent regular notes.
  const {post,topic,a} = regular(welcome ? day-70 : day,offset)
  if (welcome) {
    const [art,,,style] = opening(c.year)[position]
    post.art = art
    post.lightInk = dark.has(art.replace(/\d+$/, ''))
    post.variant = 0
    post.style = style === 'year' ? 'book' : style
  }
  const note = feature(c,position)
  if (note) {
    post.first = note[0]
    post.last = note[1]
    post.style = note[2] ?? post.style
  } else {
    post.first = datedTitle(c,topic,a)
  }
  post.stamp = c.stamp
  post.id = (intro ? 'w' : 'd') + c.iso + '-' + position
  return post
}

// The first 24 commissioned compositions keep their intended scenes. All
// subsequent editions step through a mixed gallery, without replacement.
const firstRun = opening(2027)
const fixed = firstRun.map(line=>line[0])
const galleries = [...collections,'kin','summit','quiet','orchard','sea','station','sunny','engravings']
const rest = galleries.flatMap(name=>Array.from({length:9},(_,i)=>name+i))
  .filter(name=>!fixed.includes(name))
const gallery = fixed.concat(rest.map((art,i)=>({art,rank:mix(i)})).sort((a,b)=>a.rank-b.rank).map(a=>a.art))
const extra = ['mail','lantern','lucky']
let loaded: {day:number, choices:string} | undefined

export function editionAt(day:number,position:number):Post {
  const c=dateFor(day)
  const page=Math.floor(position/dailyCount)
  const slot=position%dailyCount
  if (loaded?.day!==day) loaded={day,choices:plan[day]?atob(plan[day]):''}
  const attempt=page===0 ? (loaded.choices.charCodeAt(slot)||0) : mix(position+day)%18
  const [first,last,layout]=compose(c,slot,attempt,page)
  const hash=mix(day*997+position)
  let art:string, style:string
  if (slot<normalCount) {
    art=gallery[mod(day*normalCount+page*normalCount+slot,gallery.length)]
    style=layout || (day===0 && page===0 && slot<24 ? firstRun[slot][3] :
      ['script','book','soft','bold','note','book'][hash%6])
  } else {
    const group=slot%3
    const choice=mod(5*(day*6+page*6+Math.floor((slot-normalCount)/3))+group*3,18)
    style=series[group]
    art=(choice<9 ? style : extra[group])+(choice%9)
  }
  const post=make('v'+c.iso+'-'+position,art,first,last,style,day===0 && position<24 ? 0 : hash%12)
  post.stamp=c.stamp
  if(art==='letters8') post.lightInk=true
  return post
}

export function streamAt(day:number, position:number, seed:number) {
  const item = orderAt(seed,day,position)
  const page=Math.floor(position/dailyCount)
  const slot=item.special ? normalCount+item.index%(dailyCount-normalCount) : item.index%normalCount
  return editionAt(day,page*dailyCount+slot)
}

export function findPost(id: string): Post | undefined {
  // Saved and shared notes must retain their original local date in any timezone.
  const dated = /^([wdsv])(\d{4})-(\d\d)-(\d\d)-(\d{1,12})$/.exec(id)
  if (dated) {
    const day = localDay(new Date(+dated[2],+dated[3]-1,+dated[4]))
    const post = dated[1]==='v' ? editionAt(day,+dated[5]) :
      dated[1]==='s' ? surpriseAt(day,+dated[5]) : postAt(day, +dated[5], dated[1]==='w')
    return post.id===id ? post : undefined
  }
  // Original pre-calendar links retain their exact captions.
  const special = /^i(\d{4})-(\d{1,2})$/.exec(id)
  if (special && +special[2] < perDay && +special[1] >= 2026) {
    const [art, first, last, style] = opening(+special[1])[+special[2]]
    return make(id, art, first, last, style, 0)
  }
  if (!/^p-?\d{1,12}$/.test(id)) return
  const n = Number(id.slice(1))
  return regular(Math.floor(n / perDay), mod(n, perDay)).post
}
