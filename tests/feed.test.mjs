import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { localDay, postAt, findPost, perDay } from '../src/feed.ts'
import { verses } from '../src/words.ts'

test('24 distinct illustrated posts each day through July 2028, with stable links',()=>{
  const seen = new Set()
  const written = new Map()
  const assets = new Set()
  for (const v of verses) {
    assert.equal(v.first.length, 14)
    assert.equal(v.last.length, 14)
  }
  const end = localDay(new Date(2028,6,31))
  assert.equal(localDay(new Date(2026,11,17,23,59)),0)
  for(let day=0;day<=end;day++) {
    const today = new Set()
    for(let n=0;n<perDay;n++) {
      const p = postAt(day,n)
      assert.deepEqual(findPost(p.id),p)
      const date = new Date(2026,11,17+day)
      const label = date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})
      assert.ok(p.stamp.endsWith(label))
      assert.doesNotMatch(p.first + p.last,/undefined|\{|\}/)
      const text = p.first + ' ' + p.last
      assert.ok(!seen.has(text+p.art), 'Repeated '+p.id)
      assert.ok(day-(written.get(text) ?? -100) > 62)
      written.set(text,day)
      seen.add(text+p.art)
      today.add(p.art)
      assets.add(p.art)
    }
    assert.equal(today.size,24)
  }
  assert.equal(assets.size,145)
  for (const art of assets) assert.ok(existsSync('public/art/'+art+'.webp'))
  console.log(end + 1,'days,',seen.size,'posts')
})

test('the writing changes with calendar events and the original links are stable',()=>{
  assert.match(postAt(0,1).first,/Two weeks left in 2026/)
  assert.match(postAt(0,2).last,/2027\nI’m ready/)
  assert.match(postAt(14,0).last,/tomorrow/)
  assert.match(postAt(15,0).last,/This is my year/)
  assert.match(postAt(46,0).first,/Hello, February/)
  assert.match(postAt(439,0).first,/February 29/)
  assert.match(postAt(592,0).last,/August/)
  assert.match(findPost('i2027-0').last,/coming my way/)
  assert.equal(findPost('p4').stamp,undefined)
  assert.equal(findPost('d2027-02-29-0'),undefined)
  for(const day of [0,1,15,200,439,592]) {
    for(const intro of [true,false]) {
      const seen=new Set()
      for(let i=0;i<96;i++) {
        const post=postAt(day,i,intro)
        assert.deepEqual(findPost(post.id),post)
        assert.equal(post.stamp,postAt(day,0).stamp)
        seen.add(post.first+post.last)
      }
      assert.equal(seen.size,96)
    }
  }
})
test('deep scroll does not consume upcoming days',()=>{
  const seen = new Set()
  for(let day=0;day<70;day++) for(let i=0;i<4872;i++) {
    const p = postAt(day,i)
    const key = JSON.stringify([p.first,p.last,p.art])
    assert.ok(!seen.has(key),p.id)
    seen.add(key)
    if (i<24) assert.deepEqual(findPost(p.id),p)
  }
})
test('year changes and the calendar rolls over at local midnight',()=>{
  assert.equal(postAt(0,0,true).first,'2027')
  assert.equal(postAt(localDay(new Date(2028,0,1)),0,true).first,'2028')
  assert.equal(localDay(new Date(2028,2,1)) - localDay(new Date(2028,1,28)),2)
  for(const id of ['p7xx','i2027-24','i2027--1','','null']) assert.equal(findPost(id),undefined)
})

test('welcome posters do not reuse artwork in the next three batches',()=>{
  for (let day = 0; day < 145; day++) {
    const seen = new Set()
    for (let i = 0; i < 96; i++) {
      const p = postAt(day,i,true)
      assert.deepEqual(findPost(p.id),p)
      seen.add(p.art)
    }
    assert.equal(seen.size,96)
  }
})

