/** Companion lines are written in sets, so any pair in the same set shares a thought. */
function set(first: string, last: string) {
  return { first: first.trim().split('\n'), last: last.trim().split('\n') }
}

export const verses = [
set(`
Begin with a small thing.
Five minutes count.
The first step can be tiny.
Today I’ll just begin.
There’s time for one line.
One page is a place to start.
A little is plenty for now.
I can start from here.
The next step is close.
Here goes something.
I can do the easy part first.
Even a rough start counts.
One small move today.
The hardest part is starting.
`, `
The rest can come into focus as I go.
A whole song starts with a single note.
I’ll let momentum meet me there.
Even a river was a trickle once.
It feels good to get something moving.
A first draft only has to exist.
There’s no need to see the whole road.
I’ll see where a few minutes take me.
The next little bit can wait its turn.
I’m curious what happens if I try.
Something is already changing.
That’s how I’ll find my rhythm.
Every big thing I’ve done began this way.
I can make it beautiful later.
`),
set(`
Rest belongs here.
I can leave some space.
Today has room for quiet.
A little pause feels good.
Some days are for going slow.
A softer pace suits me.
I’m taking the long way home.
There’s no rush right now.
A moment to myself.
I can stop for a while.
A slow day is still a day.
I’ll take the quiet seat.
A little peace, please.
I’m letting the day breathe.
`, `
The world can wait a few minutes.
Even the sea draws back between waves.
There’s nothing I have to prove here.
I can pick up the thread later.
I like hearing my own thoughts again.
Even my shoulders feel a little lighter.
A warm cup and a long sigh will do.
The list will keep until I’m ready.
I’m learning to be good company to myself.
There’s life in the spaces between plans.
My breath can find its own pace.
A little stillness goes a long way.
I can set the heavy things down.
This moment is mine to keep.
`),
set(`
Good things take root slowly.
Change can be quiet.
I’m growing at my own pace.
I’m a little further along.
Some progress is invisible.
The little things add up.
Growth has its own calendar.
I can give it time.
There’s a season for this, too.
One day at a time is working.
I can be patient with myself.
Progress comes in all sizes.
Little by little, things shift.
I’m still becoming.
`, `
A seed spends a long time out of sight.
I can see it when I look back.
Yesterday’s effort is part of today.
There’s more happening than I can see.
I’m in no hurry to rush a good thing.
Small steps have carried me this far.
I’ll notice the difference one morning.
Every season leaves something behind.
I like the person I’m growing into.
Even the tallest trees take their time.
The work is worth doing quietly.
I’ll keep tending what matters to me.
One leaf at a time makes a forest.
I’m glad I stayed for this part.
`),
set(`
There’s good ahead.
I wonder what’s around the bend.
The future feels wide open.
Something lovely is possible.
The best part might be next.
I’m saving room for surprise.
I like thinking about tomorrow.
There’s more to come.
A good day could be close.
So much is still unwritten.
I have a feeling about this.
I’m making plans again.
Here’s to what comes next.
There’s so much I haven’t seen.
`, `
There are songs I’ll love that nobody’s written yet.
Somewhere there’s a new favorite place.
I still have first times ahead of me.
I’ll meet people who feel like old friends.
One day I’ll tell a great story about this chapter.
There are mornings I’ll wish I could bottle.
There are still so many sunsets to see.
I’m looking forward to laughing until it hurts.
A whole world of little joys is waiting.
There’s a book out there I’ll read twice.
I might be closer to a dream than I think.
I’m excited to find out what makes me happy next.
There are still good surprises with my name on them.
Maybe the next turn leads somewhere beautiful.
`),
set(`
A small reason to smile.
Something worth keeping.
Here’s a good little feeling.
One thing I love about life.
An ordinary kind of magic.
Today’s tiny treasure.
A reason to look up.
A perfect little moment.
An everyday luxury.
A little joy I keep coming back to.
Something I’d like to remember.
Happiness, sometimes.
The loveliest little thing.
One of life’s quiet gifts.
`, `
Sunlight finding the exact spot where I’m sitting.
Hearing an old song and knowing every word.
A cup of tea at just the right temperature.
The clean side of a pillow on a warm night.
An unexpected breeze through an open window.
The smell of the earth just after it rains.
A dog in a passing car looking back at me.
Finding a photo of a day I’d almost forgotten.
The first bite of fruit in its best season.
Hearing someone laugh in the next room.
A patch of blue opening in a cloudy sky.
Looking at the moon with somebody far away.
The moment a new place starts to feel familiar.
Fresh sheets and a whole night to sleep.
`),
set(`
I’m on my own side.
I’m learning to be gentle.
I get to be human today.
I like who I’m becoming.
There’s room for all of me.
I’m allowed to need a little care.
I can be a friend to myself.
I’m getting better at kindness.
I want to feel at home in myself.
I’m listening to what I need.
I’ll take good care of me.
My best looks different each day.
I’m worth the time I take.
I’m giving myself a little grace.
`, `
I’m doing what I can with what I have.
I can talk to myself the way I talk to a friend.
I can take a break before I’m worn out.
A difficult hour doesn’t define my day.
I deserve the patience I give everyone else.
I’ll give myself credit for trying.
It’s okay to ask for a hand.
I can make mistakes and still be proud of myself.
I’ll keep a little kindness for the way home.
I don’t have to earn the things that keep me well.
The good in me is still here on quiet days.
I’m allowed to grow in my own direction.
Even the parts I’m figuring out belong.
It feels good to let myself be enough.
`),
set(`
A fresh start can be small.
The day can start again.
I get another try.
There’s a clean page here.
I can choose a different ending.
Here comes another chance.
A new chapter can start quietly.
I’m ready to try again.
This is a good place to restart.
The next hour is still mine.
There’s a way forward.
I can change the plan.
Time to turn a page.
I’m starting where I am.
`, `
I can take what I learned and leave the rest.
One breath makes a little space for change.
I know a few things I didn’t know before.
There’s no rule that says I have to wait for Monday.
I can do the next part differently.
I’m bringing a little more patience this time.
The first version taught me something.
I get to decide what happens next.
Even a small turn changes the view.
I can begin again as often as I need.
I’ll try a gentler way this time.
It’s okay if the path looks different now.
Everything I’ve learned comes with me.
A new direction can feel like a deep breath.
`),
set(`
I’ll make a little room for courage.
I’m allowed to take a chance.
I’m curious enough to try.
I can surprise myself.
There’s a brave part of me.
I can do things for the first time.
Today I’ll say yes to a possibility.
I want to see what I can do.
I might be ready after all.
It’s okay to be a beginner.
I’m learning to trust my feet.
One small act of courage.
I can show up as I am.
Here’s to trying something new.
`, `
A shaky first step is still a step.
I’ve figured out new things before.
I can feel nervous and go anyway.
The unknown has good things in it, too.
There’s no perfect way to learn.
I’ll let the experience teach me.
I can learn the rest along the way.
What if it goes better than I imagined?
One day this might feel like second nature.
I only have to be brave for the next minute.
Some of my favorite memories started this way.
A little practice can open a big door.
Maybe this is how I find something I love.
I’d like to know what’s on the other side.
`),
set(`
Just this moment.
Right here is a good place to be.
I’m coming back to now.
There’s a whole world in a minute.
A breath of fresh air.
For now, I can just be here.
A few seconds of stillness.
I’m paying attention again.
A little less hurry.
I can slow the moment down.
I’m taking it all in.
A small return to myself.
Here, for a little while.
There’s no other place to be.
`, `
I can feel the ground beneath my feet.
I’ll listen for the quietest sound in the room.
There’s a little space at the end of each breath.
I can let my shoulders drop.
I’ll watch the light change for a minute.
I’ll notice one beautiful color near me.
I can let a thought pass without following it.
I can hear the day going on around me.
I’ll follow one breath all the way out.
The next hour can wait outside.
I can loosen my hands and soften my gaze.
I can feel the air move against my skin.
I’ll let the sky hold my attention for a while.
There’s enough time to notice how I feel.
`),
set(`
I still believe in this dream.
I know what I’m working toward.
This matters to me.
I’m making room for what I love.
I’m building something of my own.
It’s a good day to keep going.
I’m choosing the long view.
I can follow this little spark.
I’m getting closer to my goal.
Some dreams stay with us.
This is worth showing up for.
I’m giving my idea a chance.
There’s time for what matters.
I like where I’m headed.
`, `
I’ll give it ten honest minutes today.
A little practice today is a gift to tomorrow.
I get to enjoy the making, too.
The small steps are real parts of the dream.
I’ll do a little more of what lights me up.
I can keep going at a pace I can live with.
I’ll protect a small corner of my day for it.
One ordinary day at a time is how I’ll get there.
A line in a notebook can grow into a whole life.
I can take the long road and still arrive.
What I do often matters more than one perfect day.
I can make a little progress with what’s here.
Every time I come back, it gets a little easier.
I’ll let myself enjoy how far I’ve come.
`),
set(`
I have a little wish.
Here’s what I’m hoping for.
A quiet dream of mine.
My kind of happiness.
One thing I want more of.
A picture I carry with me.
The life I keep imagining.
A thought that makes me smile.
Something to look forward to.
This would feel like home.
I’d love a little more of this.
My idea of a good day.
The good stuff, to me.
A small wish for the future.
`, `
Long dinners with people who forget to check the time.
A window full of plants and music in the kitchen.
Time to finish a book in a single afternoon.
A walk with a friend that gets us both talking again.
A little garden and somebody to share the first tomato with.
A morning with nowhere to be and somewhere beautiful to go.
A table crowded with old friends and new stories.
A sunny floor and a sleepy animal curled up on it.
The kind of laughter that makes everyone else join in.
An open road and a playlist made by a friend.
A long train ride with a window seat and a good book.
Coffee on a balcony as the city wakes up.
Work I care about and time to come home to myself.
A quiet place to make something with my hands.
`),
set(`
I can let a few things go.
I’m making life a little simpler.
I’m clearing a little space.
There’s room for a lighter day.
I can carry a little less.
I’m keeping what feels true.
I’m learning when to say enough.
I can leave a few boxes unchecked.
Today can be simple.
Some things can wait.
I’m choosing a little ease.
A lighter way forward.
I can let the noise settle.
I’m keeping my world small today.
`, `
One thing at a time feels good.
I only need to know the next step.
I’m allowed to change my mind.
There’s space for a good surprise now.
I can put my energy where it counts.
I’m letting tomorrow take care of its part.
One small plan is enough for today.
I can close the extra tabs for a while.
I’ll give my attention to what’s in front of me.
Life feels kinder with a little breathing room.
I can give a few things my whole heart.
It feels good to have a little room to move.
I don’t have to solve everything this minute.
I’ll start with what matters most.
`),
]
