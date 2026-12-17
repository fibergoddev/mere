const weeks = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const months = ['January','February','March','April','May','June','July','August','September','October','November','December']
const ms = 86_400_000
const origin = Date.UTC(2026,11,17)
export function localDay(now = new Date()) {
  return (Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()) - origin) / ms
}

function calendar(day: number) {
  const date = new Date(origin + day * ms)
  const year = date.getUTCFullYear()
  const m = date.getUTCMonth()
  const d = date.getUTCDate()
  const w = date.getUTCDay()
  const month = months[m]
  const weekday = weeks[w]
  const next = months[(m+1)%12]
  const left = (Date.UTC(year,m+1,0) - date.valueOf()) / ms
  const ordinal = (date.valueOf() - Date.UTC(year,0,0)) / ms
  const stamp = weekday + '  ·  ' + d + ' ' + month + ' ' + year
  const iso = date.toISOString().slice(0,10)
  return {day,year,m,d,w,month,weekday,tomorrow:weeks[(w+1)%7],next,left,ordinal,stamp,iso}
}
export type Calendar = ReturnType<typeof calendar>
let lastDate: Calendar | undefined
export function dateFor(day: number) {
  if (lastDate?.day !== day) lastDate = calendar(day)
  return lastDate
}

type Note = [title:string, message:string, layout?:string]

// The lead changes each day. A year on its own uses the large numerals.
const december = [
  'I’m making room for the things I used to only wish for.',
  'I’m going into the new year with a little more faith in me.',
  'This is the year I let my ideas out of my notebook.',
  'I’m ready for slow mornings and big, beautiful plans.',
  'I’m bringing the courage I found this year with me.',
  'I hope we meet in the middle of a really good song.',
  'I can’t wait to see which ordinary days become my favorites.',
  'I’m ready to surprise myself in the best ways.',
  'A fresh page, and I already know the first line. I’ll try.',
  'May this be the year I feel at home in my own life.',
  'I’m looking forward to the places my little steps will take me.',
  'I’m saving a seat for all the good I haven’t imagined yet.',
  'I can almost hear the laughter in the memories ahead.',
  'I’m taking my time, and I’m taking my dreams seriously.',
  'My wish is simple. More of the days that feel like me.',
  'I’m ready for the life I’ve been quietly working toward.',
  'I have a feeling this is going to be my year.',
  'I’ll meet the new year with both feet on the ground and my hopes up.',
  'I have plans, and this time I’m leaving room for magic.',
  'I’m ready to turn a few of my “somedays” into dates.',
  'I’m bringing my favorite parts of this year along.',
  'May I collect more first tries than regrets.',
  'I have a good feeling about the doors I’m about to open.',
  'I’m ready for more evenings surrounded by the people I love.',
  'My wish for the new year is a life with time to share.',
  'The best part of my story might start on the very next page.',
  'I’m bringing the lessons and leaving a little luggage behind.',
  'I’m ready to be a beginner at something I’ll grow to love.',
  'Here’s to the year my quiet work starts to show.',
  'I’m going in with a lighter heart and a little more courage.',
  'We meet tomorrow. I’m ready for all the good coming my way.',
]
const intentions = [
  'I get to begin with hope.',
  'I’ll give my favorite idea ten minutes today.',
  'I’m going to make a memory out of an ordinary afternoon.',
  'This time I’ll be as kind to myself as I am to my friends.',
  'I’ll start with what I have and let it grow.',
  'I want to remember how good it felt to try.',
  'I’ll leave a little room for something wonderful.',
  'I have time to get good at what I love.',
  'I’m closer to something I once only imagined.',
  'Some of the best days of my life could be just ahead.',
  'I’ll take a chance on the idea that keeps coming back.',
  'I’m letting the little wins count.',
  'I’m going to give myself something to look forward to.',
  'Somewhere in this ordinary day is a story I’ll tell twice.',
  'I can be proud of how far I’ve come and excited to keep going.',
  'I’m allowed to start over with everything I’ve learned.',
  'I’ll make a little time for the person I want to become.',
  'I’m ready for the kind of good I never saw coming.',
  'I’ll let myself enjoy the part where I’m still learning.',
  'I might be one good conversation away from a new beginning.',
  'There’s a little more light every time I look for it.',
  'I want to enjoy the days I used to look forward to.',
  'I’ll give the small brave part of me a turn.',
  'I’ve got enough time for one beautiful thing.',
  'I can make an ordinary moment feel like a celebration.',
  'I’ll do something today that tomorrow’s me will smile about.',
  'I’m learning to notice when a wish comes true.',
  'I can see little signs of the life I’ve been hoping for.',
  'There are still so many good surprises ahead.',
  'I’ll take a moment to be glad I kept going.',
  'I can end this chapter feeling proud of the quiet parts, too.',
]

function lead(c:Calendar):Note {
  const {year,m,d,weekday,month,next,left,ordinal} = c
  if (m===11 && d===24) return ['Christmas Eve','Tonight I’m wishing for warm rooms, easy laughter and a place for everyone.']
  if (m===11 && d===25) return ['A Christmas wish','May the best gift today be hearing a voice I’ve missed.']
  if (m===11) return [String(year+1),december[d-1],'year']
  if (m===0 && d===1) return [String(year),'This is my year. I get to write the first line today.','year']
  if (m===0 && d<=7) return [String(year),intentions[d-1],'year']
  if (m===1 && d===14) return ['A little love this February 14','Some of it is for the person I see in the mirror.']
  if (m===1 && d===29) return ['February 29','A whole extra day. I’m spending a little of it on a dream.']
  if (ordinal===100) return ['100 days into '+year,'A hundred mornings, a hundred chances. I’m glad I kept showing up.']
  if (m===3 && d===22) return ['This Earth Day','I hope I find a patch of sky so beautiful I forget to take a photo.']
  if (m===5 && d===30) return ['Six months of '+year,'I’ll remember one good thing from each. Even the small ones count.']
  if (m===6 && d===1) return ['Hello, July','The second half of '+year+' gets to be its own beautiful story.']
  if (d===1) return ['Hello, '+month,intentions[(m*5+year)%31],'book']
  if (left===0) return ['Thank you, '+month,'I’m taking what made me smile into '+next+'.','book']
  if (d===15) return ['Midway through '+month,intentions[(m*7+year)%31]]
  const feel = [
    ['A slower Sunday','A fresh Monday','A Tuesday worth keeping','A midweek wish','A little Thursday hope','A Friday to remember','A Saturday of my own'],
    ['Sunday, softly.','Hello, Monday.','A little Tuesday magic','Halfway to the weekend','Here’s to Thursday','Look how far I got this week.','A small Saturday promise'],
    ['A wish for the week ahead','Monday feels possible.','This Tuesday could be the one.','A beautiful Wednesday thought','Thursday, I’m ready.','Friday feels like a deep breath.','A little weekend joy'],
  ]
  return [feel[(m+d)%3][c.w],intentions[(d-1 + m*3)%31],'book']
}
function milestone(c:Calendar):Note {
  const {month,m,year,left,weekday,d,ordinal,next} = c
  const close = m===11 ? String(year) : month
  const arrive = m===11 ? String(year+1) : next
  if (left===0) return [arrive+' starts tomorrow.','Tonight I’ll give myself credit for all the quiet work I did in '+month+'.']
  if (left===1) return ['One more sunrise in '+close+'.','There’s still time for one lovely first.']
  if (m===11 && d===17) return ['Two weeks left in '+year+'.','Some of this year’s best memories could still be ahead of me.','script']
  if (left===7) return ['One last week of '+month,'I’m saving a little of it for something that makes me happy.']
  if (d===1) return ['The first '+weekday+' of '+month,'A beautiful day to do one thing I’ve been putting off.']
  if (left<7 || m===11) return [left+' more mornings in '+close+'.',intentions[(d+8+m)%31]]
  if (d<=7) return ['Week one of '+month,intentions[(d+9+m)%31]]
  if (d%2===0) return ['Day '+ordinal+' of '+year,intentions[(d+10+m)%31]]
  return ['The '+['first','second','third','fourth','fifth'][Math.floor((d-1)/7)]+' '+weekday+' of '+month,intentions[(d+7+m)%31]]
}
function handoff(c:Calendar):Note {
  const {year,m,d,left,weekday,month,next} = c
  if (m===11 || (m===0 && d<=7)) {
    const y = m===11 ? year+1 : year
    const lessons = ['Thank you for the lessons.','I’m keeping the courage.','I’ll remember the good.','I grew more than I knew.','Thank you for the little wins.','I found my way through.']
    const hopes = ['I’m ready.','I believe in us.','I’m bringing hope.','Here’s to new beginnings.','I’m ready to bloom.','I’ll make you mine.','Let’s do something beautiful.']
    const i = m===11 ? (d-17+42)%42 : d+14
    return [(y-1)+'\n'+lessons[i%6], y+'\n'+hopes[i%7],'transition']
  }
  if (left<5) return [month+' taught me patience.',next+', I’m ready for '+['a fresh start.','a new adventure.','something lovely.','a little magic.','good surprises.'][left]]
  const dayThoughts = [
    'Sunday gives me a moment to look back.',
    'There’s a whole new week in front of me.',
    'Tuesday is a good day for a second try.',
    'It’s Wednesday. I’m still showing up.',
    'There’s still room in this week for a win.',
    'Friday found me a little further along.',
    'This Saturday belongs to me.',
  ]
  const tomorrow = weeks[(c.w+1)%7]
  return [dayThoughts[c.w], [
    'I’ll leave a little joy for '+tomorrow+', too.',
    'I’m proud of what I’m learning this '+month+'.',
    'I’ll give '+tomorrow+' a head start with one kind choice today.',
    'I’m making this '+weekday+' one to remember.',
    'One day I’ll be glad I tried this '+month+'.',
    'A good '+tomorrow+' can start with a little rest today.',
    'I have a good feeling about the rest of '+month+'.',
    'I’m going to remember one kind thing I did this '+month+'.',
    'I can make '+tomorrow+' easier with ten minutes of care.',
    'I’ll keep a little of this '+weekday+' just for me.',
    'There’s something I’m looking forward to in '+next+'.',
  ][Math.floor(c.day/7+700000)%11]]
}

const dec17: Note[] = [
  ['A little Thursday joy.','One good song can still turn this whole week around.'],
  ['Day 351 of 2026.','A few steps a day have carried me further than I thought.'],
  ['My December wish','A morning with soft light, warm sheets and nowhere I need to rush.'],
  ['Before this year ends…','What if a door opens that I thought was closed?'],
  ['This weekend','I hope a quick catch-up turns into hours of laughing.'],
  ['My ticket to 2027','I’m taking the scenic route. I want to remember the ride.'],
  ['Leaving it in 2026','The pressure to get everything right on the first try. I’m free to learn.'],
  ['A tiny December win','I came back to something I almost gave up on.'],
  ['Thursday evening','The week can wait a minute. I’m going to watch the lights come on.'],
  ['More of this in 2027','Slow breakfasts. Fruit in season. A phone left in another room.'],
  ['December 17','Somewhere on this blue dot, somebody just got the good news they hoped for. My turn could be close.'],
  ['Still time this year.','One little step today gives my January self a head start.'],
  ['My Thursday promise','Five minutes on the thing I’ve been avoiding. Then I’ll see how I feel.'],
  ['The last stretch of 2026','I can finish this year at a pace that leaves me happy to start the next.'],
  ['Before Friday comes…','A little rest might be the kindest thing I give myself this week.'],
  ['A wish for 2027','More nights worth staying up for. More mornings I’m glad to see.'],
  ['A turn in December','I’m allowed to take a different road into the new year.'],
  ['Dear future me,','On December 17, I made a start. I hope it made things a little easier for you.'],
  ['A bright spot this Thursday','The sun found a way through. So did I.'],
  ['A note from 2027','Remember that thing we were nervous to try? We got the hang of it.'],
  ['Goodnight, December 17.','I’ll let the day drift away and keep one good moment for tomorrow.'],
]

export function feature(c:Calendar,position:number):Note | undefined {
  if (position===0) return lead(c)
  if (position===1) return milestone(c)
  if (position===2) return handoff(c)
  if (c.day===0 && position<24) return dec17[position-3]
}
