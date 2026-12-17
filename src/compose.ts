import { feature, type Calendar } from './calendar.ts'
import { verses } from './words.ts'
import { datedTitle } from './titles.ts'
import { moreLines } from './newlines.ts'
import { headings,notes } from './surprises.ts'

export const dailyCount = 162
export const normalCount = 144
export const mod = (a:number,b:number) => ((a%b)+b)%b
export type Writing = [string,string,string?]

// A repeatable selection for offline use. Changing the retry number changes
// both halves of a note but never its topic or calendar date.
export function mix(x:number) {
  x = Math.imul(x ^ (x>>>16), 0x7feb352d)
  x = Math.imul(x ^ (x>>>15), 0x846ca68b)
  return (x ^ (x>>>16))>>>0
}

const subjects = ['little start','quiet moment','sign of growth','hope','little joy','kind thought',
  'fresh page','brave choice','moment of calm','small promise','daydream','simpler plan']
const starts = ['A first step','Time to rest','Growing slowly','Looking ahead','A pocket of joy','Being kind to myself',
  'A new beginning','Finding courage','Just being here','Making it happen','A wish','Keeping it simple']

function freshTitle(c:Calendar,t:number,choice:number) {
  const item=subjects[t], start=starts[t]
  const when=c.month+' '+c.d
  return [
    start+' on '+c.weekday,
    'My '+item+' for '+when,
    'A '+item+' for '+c.month,
    start+' in '+c.month,
    'A '+c.weekday+' '+item,
    'My '+item+' for day '+c.ordinal,
    start+' on '+when,
    'One '+item+' before '+c.tomorrow,
    'A '+item+' for '+c.weekday,
    start+' in '+c.year,
    'One '+item+' to take into '+c.next,
    'My '+item+' for '+c.weekday,
    'A '+item+' on '+when,
    start+', day '+c.ordinal,
  ][choice]
}

function bonusTitle(c:Calendar,group:number,choice:number) {
  if(choice<17) return headings[group][choice]
  const when = c.month+' '+c.d
  if (choice >= 29) {
    const on = choice<35 ? when : c.weekday
    return [
      ['A few words for '+on+',','Written on '+on+',','A postcard from '+on+',','A keepsake from '+on+',','A thought for '+on+',','A memory of '+on+','],
      ['My '+on+' wish','A light for '+on,'Dreaming on '+on,'Magic on '+on,'A little hope for '+on,'A '+on+' dream'],
      ['Smile of the day, '+on,'Try this on '+on,'A little fun for '+on,'My plan for '+on,'A tiny joy for '+on,'A bright idea for '+on],
    ][group][(choice-29)%6]
  }
  return [
    ['A letter from '+c.month+',','Dear '+c.weekday+',','A note for '+when+',','Postmarked '+when+',',
      'Dear '+c.next+',','A '+c.weekday+' postcard,','From day '+c.ordinal+',','With love from '+c.month+',',
      'For my '+c.month+' self,','A letter from '+when+',','Dear '+c.tomorrow+',','A note from '+c.weekday+','],
    ['A '+c.month+' wish','Under '+c.weekday+' skies','A wish for '+when,'A little '+c.month+' magic',
      'My dream for '+c.next,'A '+c.weekday+' wish','A wish on day '+c.ordinal, 'Dreaming in '+c.month,
      'A star for '+c.weekday,'A dream for '+when,'Wishing on '+c.tomorrow,'The sky on '+when],
    ['A '+c.month+' adventure','My '+c.weekday+' plan','A treat for '+when,'A little '+c.month+' fun',
      'Joy before '+c.tomorrow,'A '+c.weekday+' idea','Fun on day '+c.ordinal,'A game for '+when,
      'A playful '+c.weekday,'My '+when+' mission','Make '+c.weekday+' fun','A '+c.month+' smile'],
  ][group][choice-17]
}

export function compose(c:Calendar,slot:number,attempt:number,page=0):Writing {
  const front=page===0 && slot<24
  if (front && attempt===0) {
    const special=feature(c,slot)
    if(special) return special
  }
  const n=mix((c.day*162+slot) ^ Math.imul(page, 1000003) ^ Math.imul(attempt,0x9e3779b9))
  const pick=mix(n ^ 0xcafebabe)
  if(slot>=normalCount) {
    const g=slot%3
    const choice = attempt<6 ? n%29 : attempt<24 ? 17+n%24 : 29+n%6
    return [bonusTitle(c,g,choice),notes[g][pick%notes[g].length]]
  }
  const t=mod(7*slot+5*c.day+page,12)
  const choice=n%14
  const style=pick%28
  const body=style<14 ? verses[t].last[style] : moreLines[t][style-14]
  // Let a later edition use a particular line as a short diary entry.
  if (attempt>=8) {
    const when=c.month+' '+c.d
    const main=subjects[t]
    const title = [
      'One '+main+' on '+when, starts[t]+' on '+when, 'My '+main+' for day '+c.ordinal,
      'A '+main+' for '+when, 'My '+c.weekday+' '+main, starts[t]+' this '+c.month,
      'A '+main+' to keep', 'My '+main+' for '+c.next, starts[t]+' this '+c.weekday,
      'My '+c.month+' '+main, 'A '+main+' for tomorrow', 'Day '+c.ordinal+' of '+c.year,
      'Dear '+c.weekday+',','A note from '+when,'Something to keep from '+c.month,
      'For my '+c.month+' self','What I’m keeping from '+when,'A thought for '+c.tomorrow,
    ][n%18]
    if(attempt>=20) {
      const diary = [
        'This '+c.weekday,'A note to myself','A thought for '+c.month,'On my mind',
        'A moment for me','A little reminder','Dear '+c.weekday+',','Today’s page',
        'For tomorrow','A line to remember','My '+c.weekday+' note','Dear '+c.month+',',
        'A quiet thought','A page from '+c.month,'For the days ahead','A note for '+when,
      ]
      return [n%5>=2 ? title : diary[n%diary.length],verses[t].first[mix(n+5)%14]+' '+body]
    }
    return [title,body]
  }
  const head=n%3===0 ? datedTitle(c,t,choice)
    : n%3===1 ? verses[t].first[choice] : freshTitle(c,t,choice)
  return [head, body]
}
