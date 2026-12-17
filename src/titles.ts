import type { Calendar } from './calendar.ts'

// Keep each heading in the same theme as its companion line in words.ts.
// Tokens use the date of the note, including on a later visit via a shared link.
const titles = [
  [
    'A small start this {day}.','Five minutes of {month}.','My first step this {day}','A little braver by {tomorrow}.',
    'Just one line this {day}.','One page of {year}.','A little {day} progress','Starting here, on {date}.',
    'My next move this {month}','{day} feels like a good day to begin.','One easy thing before {tomorrow}.',
    'A rough draft this {month}.','One small move on day {number}.','Here goes something, {day}.',
  ],[
    'A slower {day}.','Leaving some space in {month}.','A quiet corner of {day}.','One pause before {tomorrow}.',
    'A softer {month}.','{day} at my own pace.','The long way home this {day}.','No rush this {month}.',
    'A moment for me on {date}.','A little stillness before {tomorrow}.','I’ll be gentle with this {day}.',
    'A quiet hour in {month}.','A little {day} peace.','I’m letting {month} breathe.',
  ],[
    'What I’m planting this {month}','A quiet change this {day}.','How I’ve grown in {year}.','By next {day}, a little further.',
    'Some wins this {month} are quiet.','The little things this {day} count.','{month} is for growing.',
    'A little patience this {day}.','Patience is my word for {month}.','One {day} at a time.',
    'A promise to my {month} self','My progress on {date}','{day} by {day}, things shift.','Still becoming, here in {month}.',
  ],[
    'Good things ahead this {month}.','I wonder what {tomorrow} will bring.','My {year} story is still open.',
    'Something lovely this {day}?','The best of {month} could be next.','Room for surprise this {day}.',
    'A thought for {tomorrow}','More to come after {date}.','A sweet {day} memory.','There’s life beyond {month}.',
    'My hope for {hope}','Making plans this {day}.','Here’s to {next}.','A wish for next {day}',
  ],[
    'A reason to smile this {day}','One thing to keep from {month}','A good {day} feeling','Small joys of {year}',
    'A little {day} magic','A treasure for {date}','A reason to look up this {day}','A favorite {month} moment',
    'A little {day} luxury','The joy I want more of in {hope}','Something to remember this {month}',
    'Happiness on a {day}','A lovely little thing this {month}','A gift to bring into {tomorrow}',
  ],[
    'On my own side this {day}.','A gentler {month}.','Human, even on a {day}.','The person I’m becoming in {year}',
    'Room for all of me this {month}.','A little care this {day}.','A note to myself on {date}',
    'Kindness looks good on {day}.','At home in myself this {month}.','Listening to myself this {day}.',
    'Taking good care of my {year} self.','This is my best for {day}.','My time matters this {month}.','A little {day} grace.',
  ],[
    'A fresh start this {day}.','There’s more than one start to {month}.','Another try before {tomorrow}.',
    'A blank page for {date}.','A new ending for this {day}.','Another chance in {year}.',
    'A chapter that starts in {month}.','A {day} restart.','{date} is a good place to begin.',
    'The rest of {day} is mine.','A way forward this {month}.','A different plan for {tomorrow}.',
    'Turning a page this {day}.','Starting again in {month}.',
  ],[
    'A little {day} courage.','Taking a chance this {month}.','I’m curious about {tomorrow}.','A {day} surprise.',
    'The brave part of my {year} story','A first time this {day}.','Saying yes this {month}.','My {day} experiment',
    'I’m ready for {tomorrow}.','A beginner on {date}.','Trusting my feet this {month}.','One brave thing this {day}.',
    'Showing up as I am in {year}.','Trying something new this {day}.',
  ],[
    'One minute of {day}.','Here on {date}.','Coming back to this {day}.','A moment in {month}.',
    'A breath of {day} air.','Before I think about {tomorrow}…','A little {day} stillness.','Paying attention this {month}.',
    'A little less hurry this {day}.','Slowing down on day {number}.','Taking {month} in.',
    'A {day} return to myself.','A quiet minute in {month}.','Right here, this {day}.',
  ],[
    'The dream I’m keeping this {month}','My reason to try this {day}','What matters to me in {year}',
    'Making time this {day}.','Building something this {month}.','My {day} promise',
    'The long view from {date}','A spark this {day}.','A step closer this {month}.','My dream for {hope}',
    'Worth showing up for this {day}.','Giving my idea a chance this {month}.','A small gift to {tomorrow}.','Where I’m headed after {month}',
  ],[
    'A wish for {tomorrow}','What I’m hoping for this {month}','A quiet {day} dream','My kind of {day}',
    'More of this in {hope}','A picture to carry into {next}','A daydream for {day}','A happy thought for {date}',
    'Looking forward to next {day}','What would feel like home this {month}','A little more of this by next {month}',
    'My idea of a good {day}','The good stuff in {year}','A small wish for next {day}',
  ],[
    'Leaving a little behind this {day}.','A simpler {month}.','A little room before {tomorrow}.','A lighter {day}.',
    'Less to carry into {next}.','What I’m keeping in {year}','Enough for this {day}.','An easier list for {tomorrow}.',
    'Let {date} be simple.','Some things can wait until {tomorrow}.','A little {month} ease.',
    'A lighter way through {day}.','Letting {month} settle.','A smaller world this {day}.',
  ],
]
export function datedTitle(c:Calendar, theme:number, choice:number) {
  const values: Record<string,string> = {
    day:c.weekday,month:c.month,year:String(c.year),date:c.month+' '+c.d,
    number:String(c.ordinal),hope:String(c.year + Number(c.m===11)),tomorrow:c.tomorrow,next:c.next,
  }
  return titles[theme][choice].replace(/\{(\w+)\}/g,(_,key:string)=>values[key])
}
