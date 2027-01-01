import test from 'node:test'
import assert from 'node:assert/strict'
import {choose} from './weather.mjs'
import {studio} from './studio.mjs'
import {fromCalendar} from './stats.mjs'
import {charts} from './charts.mjs'

function state(time,weather_code,precipitation=0){
  const local='2027-01-01T'+time
  return choose(new Date(local+'+05:30'),{
    daily:{time:['2027-01-01'],sunrise:['2027-01-01T06:41'],sunset:['2027-01-01T18:14']},
    current:{time:local,weather_code,precipitation}
  })
}
test('Kochi local sunrise, day, sunset and night',()=>{
  assert.equal(state('06:39',0).scene,'night')
  assert.equal(state('06:43',1).scene,'golden')
  assert.equal(state('12:00',0).scene,'day')
  assert.equal(state('17:35',1).scene,'golden')
  assert.equal(state('18:15',0).scene,'night')
  assert.equal(choose(new Date('2027-01-01T03:00Z')).scene,'day')
})
test('Rain overrides sunlight, stays visible in the dark and avoids the desk',()=>{
  const a=state('07:11',61),b=state('22:18',95)
  assert.equal(a.scene,'overcast')
  assert.equal(b.scene,'night')
  assert.equal(b.rain,3)
  assert.equal(state('08:01',3).rain,0)
  assert.equal(state('08:10',2,.02).rain,2)
  assert.equal(state('07:58',51).rain,1)
  assert.equal(state('07:58',45).fog,true)
  for(const s of [a,b,state('07:16',0),state('12:44',0)]){
    const svg=studio(s)
    assert.ok(svg.includes('data:image/webp;base64,'))
    assert.equal(svg.includes('class="rain"'),Boolean(s.rain))
    assert.ok(svg.includes('clip-path="url(#outside)"'))
    assert.match(svg,/prefers-reduced-motion/)
    assert.ok(!svg.includes('undefined'))
  }
})
test('A run crossing Sunday counts once per active day',()=>{
  const days=Array.from({length:365},(_,i)=>({date:new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10),contributionCount:i>=1&&i<=4?3:0}))
  const data=fromCalendar({weeks:[{contributionDays:days}]})
  assert.equal(data.best,4)
  assert.deepEqual(data.weeks.slice(0,2),[2,2])
  assert.equal(data.through,'2026-12-31')
  let count=0
  charts({...data,langs:{JavaScript:2,TypeScript:1}},(file,body)=>{
    assert.ok(body.startsWith('<svg')&&!body.includes('NaN'))
    if(file.startsWith('activity'))assert.ok(body.includes('4 active days'))
    count++
  })
  assert.equal(count,4)
})

