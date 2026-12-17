import {dateFor} from './calendar.ts'
import type { Post } from './feed.ts'

export const series = ['letters','wish','play'] as const
export const headings = [
  [
    'Dear future me,','A note to myself,','Dear tomorrow,','From my little corner,',
    'To the me who dreams,','A postcard for later,','Dear heart,','A note for a quiet day,',
    'For my next chapter,','Dear older me,','A note for the road,','For a rainy afternoon,',
    'To my favorite daydream,','Dear little notebook,','A thought worth keeping,','A promise in ink,','For a sunny window,',
  ],
  [
    'One small wish','A sky full of chances','Under the same moon','Imagine this','A wish for tonight',
    'Somewhere ahead','A little starlight','The most beautiful thought','Just over the horizon',
    'A dream to grow into','If a star could hear me','In my favorite future','A little closer',
    'A wish I’d make twice','A quiet kind of magic','Room for wonder','Good things ahead',
  ],
  [
    'Today’s tiny adventure','A very good idea','My plan for joy','Plot twist!','A little experiment',
    'A pocket of fun','A gift to myself','A small celebration','Just for fun','A happy little detour',
    'My next bright idea','A moment of silliness','Today’s secret mission','One for the good days',
    'A perfectly lovely plan','An excellent use of a minute','An invitation to play',
  ],
]
export const notes = [
  [
    'I hope I always remember the first little thing that made me love this dream.',
    'I’m learning to be proud of the parts of my story only I know.',
    'I want to keep making things, even if the only audience is my kitchen wall.',
    'I hope I keep finding reasons to take the long way home.',
    'I’m putting a little faith in the choices I made today.',
    'I hope I never get too busy to look for the moon.',
    'Today I started with one line. Someday I’ll know where it led.',
    'I’m grateful for every ordinary day that brought me here.',
    'I’m saving this moment as proof that starting small can feel wonderful.',
    'I hope there’s music playing in the kitchen when I read this again.',
    'I like my life a little more when I leave room for a surprise.',
    'I’ll remember to thank the people who make ordinary days feel special.',
    'I can think of a hundred little things I still want to learn.',
    'I hope I keep offering myself the patience I give a growing plant.',
    'I’m keeping the good news, the silly photos and the handwritten notes.',
    'The dream has changed a little. I like the person it’s changing with.',
    'I’ll make time to see what happens when I follow my curiosity.',
    'I want to be easy to find whenever an old friend calls.',
    'I’m glad I get to choose what fills the next page.',
    'One day I’ll miss these first tries. I want to enjoy them while I can.',
    'I’m bringing a little more play into the things I take seriously.',
    'I hope the smallest kindness I give today travels further than I can see.',
    'There’s something lovely about being here, right in the middle of becoming.',
  ],
  [
    'May my next brave little yes lead somewhere beautiful.',
    'Somewhere there’s a song that will make this whole year feel like home.',
    'May I find friends who save me a seat and tell me the long version.',
    'One day the view I keep dreaming of will be right outside my window.',
    'May a tiny idea grow into something I love waking up for.',
    'I hope the light stays a little longer on the things I love.',
    'There are whole constellations of people I’ll be glad I met.',
    'May my work make somebody’s day a little brighter, including mine.',
    'I can almost see the moment I realize how far I’ve come.',
    'I hope I find a place so peaceful I can hear my own joy.',
    'May the road ahead have a few beautiful bends I never saw coming.',
    'A little dream is learning how to become a plan.',
    'May tomorrow bring news that makes me call someone smiling.',
    'One day, the thing I practiced today will feel as natural as breathing.',
    'May there be a little more laughter in every room I enter.',
    'I hope the next good thing happens on a perfectly ordinary day.',
    'May I feel at home in more corners of this big, beautiful world.',
    'I hope my life keeps getting bigger in the ways that matter to me.',
    'May I find a little wonder in places I thought I knew by heart.',
    'I hope I grow a life with plenty of time to watch the sky.',
    'May I always have a favorite book waiting for me.',
    'There’s a future memory I’ll want to tell everyone about.',
    'May good company and a clear sky find me at the same time.',
  ],
  [
    'Dance for exactly one chorus. Socks optional.',
    'Find three things in my favorite color.',
    'Draw a tiny face on a sticky note and leave it for tomorrow.',
    'Give the nearest cloud a very fancy name.',
    'Put on the song that makes walking feel like a movie.',
    'Make a toast to one small win. A glass of water counts.',
    'Take a photo of something ordinary that looks lovely today.',
    'Pick a theme song for the next ten minutes.',
    'Find the funniest photo in my camera roll.',
    'Invent a new name for my favorite shade of blue.',
    'Do one tiny task, then take a very dramatic bow.',
    'Choose a different route and spot one thing I’ve never noticed.',
    'Write down the best thing I heard this week.',
    'Make a five-song playlist for a sunny walk.',
    'Draw a cat with my eyes closed. Admire the result.',
    'Leave a kind note in a book for future me.',
    'Take the next sip from my fanciest cup.',
    'Smile at the next dog I see. Even in a picture.',
    'Fold a paper airplane and give it a destination.',
    'Think of a friend who makes me laugh and remember why.',
    'Try a two-minute doodle with my other hand.',
    'Put a star beside something I finished today.',
    'Look out the window like it’s the first scene of a new adventure.',
  ],
]
const mod = (value:number,n:number) => ((value % n) + n) % n

export function surpriseAt(day:number, index:number):Post {
  const date = dateFor(day)
  const group = index%3
  const turn = day + Math.floor(index/3)*70
  const style = series[group]
  // Independent, coprime rotations give each collection 3,519 combinations.
  const art = style + mod(4*turn+group,9)
  const first = headings[group][mod(turn*5+group*7,17)]
  const last = notes[group][mod(turn*11+group*3,23)]
  return {id:'s'+date.iso+'-'+index,stamp:date.stamp,art,style,first,last,
    lightInk:style==='wish'||art==='letters8',variant:mod(turn,12)}
}

// A locally seeded shuffle keeps backscroll stable without a predictable order.
// Each run of 27 includes all 24 dated notes and one of each special format.
function makeBlock(seed:number, day:number, block:number) {
  let state = (seed ^ Math.imul(day,0x45d9f3b) ^ Math.imul(block,0x27d4eb2d))>>>0
  function random(n:number) {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state>>>15),1|state)
    t ^= t + Math.imul(t ^ (t>>>7),61|t)
    return Math.floor(((t ^ (t>>>14))>>>0)*n/4294967296)
  }
  function shuffle(items:number[],fixed=0) {
    for (let i=items.length-1;i>fixed;i--) {
      const j=fixed+random(i-fixed+1)
      ;[items[i],items[j]]=[items[j],items[i]]
    }
    return items
  }
  const order=shuffle(Array.from({length:24},(_,i)=>i),block===0?3:0)
  const specials=shuffle([-1,-2,-3])
  for (let i=0;i<3;i++) order.splice(i*9+3+random(5),0,specials[i])
  return order
}
export function orderAt(seed:number,day:number,position:number) {
  const block=Math.floor(position/27)
  const item=makeBlock(seed,day,block)[position%27]
  return item<0 ? {special:true,index:block*3-item-1} : {special:false,index:block*24+item}
}
