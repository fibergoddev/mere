import assert from 'node:assert/strict'
import test from 'node:test'
import {readdirSync} from 'node:fs'
import {dailyCount,editionAt,streamAt,localDay,findPost} from '../src/feed.ts'
import {plan} from '../src/plan.ts'

test('Each published date has 162 different scenes and captions, no full caption repeated through 2029',()=>{
  const end=localDay(new Date(2029,11,31))
  const art=new Set(readdirSync('public/art').map(file=>file.replace('.webp','')))
  const seen=new Set(), usedArt=new Set()
  assert.equal(end+1,plan.length)
  for(let day=0;day<=end;day++){
    const scenes=new Set(), bodies=new Set(), titles=new Set()
    assert.equal(atob(plan[day]).length,dailyCount)
    for(let i=0;i<dailyCount;i++) {
      const post=streamAt(day,i,0xa12f0089)
      const key=(post.first+post.last).toLowerCase().replace(/[^a-z0-9]/g,'')
      assert.ok(!seen.has(key),post.id+' '+key)
      assert.ok(art.has(post.art),post.art)
      assert.doesNotMatch(key,/undefined|null/)
      assert.deepEqual(findPost(post.id),post)
      scenes.add(post.art)
      usedArt.add(post.art)
      titles.add(post.first)
      bodies.add(post.last)
      seen.add(key)
    }
    assert.equal(scenes.size,dailyCount)
    assert.equal(bodies.size,dailyCount)
    assert.equal(titles.size,dailyCount)
  }
  assert.equal(usedArt.size,art.size)
  console.log(seen.size,'distinct captions,',usedArt.size,'illustrations,',end+1,'days')
})
test('reshuffling changes order only, with stable deep links even after the scheduled dates',()=>{
  const batch=seed=>Array.from({length:162},(_,i)=>streamAt(123,i,seed).id)
  const a=batch(126), b=batch(2397)
  assert.notDeepEqual(a,b)
  assert.deepEqual(a.sort(),b.sort())
  for (const day of [0,1,1300,3400]) {
    for (const i of [0,1,162,2000,10020,80000,720000]) {
      const p=editionAt(day,i)
      assert.deepEqual(findPost(p.id),p)
    }
  }
})

