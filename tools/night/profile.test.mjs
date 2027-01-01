import test from 'node:test'
import assert from 'node:assert/strict'
import {choose} from './weather.mjs'
import {studio} from './studio.mjs'
import {fromCalendar,recent,summarize} from './stats.mjs'
import {lunarPhase,season} from './sky.mjs'
import {city,heightFor} from './city.mjs'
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


const start=Date.UTC(2026,0,1)
function calendar(size,getCount){
  return {weeks:[{contributionDays:Array.from({length:size},(_,i)=>({
    date:new Date(start+i*86400000).toISOString().slice(0,10),contributionCount:getCount(i)
  }))}]}
}
test('Exactly one plot per day, even across a year boundary',()=>{
  const data=fromCalendar(calendar(368,i=>i===0?500:i===28?4:i===29?49:0))
  assert.equal(data.days.length,365)
  assert.equal(data.days[0].date,'2026-01-04')
  assert.equal(data.best,2)
  assert.ok(heightFor(1,49)<heightFor(4,49)&&heightFor(4,49)<heightFor(49,49))
  for(const compact of [false,true]){
    const svg=city({...data,stars:4,followers:7,repos:16},compact)
    assert.ok(svg.includes('53 contributions over 2 active days')&&svg.includes('4 stars, 7 followers, 16 public'))
    assert.equal(svg.match(/<title>\d{4}-/g).length,365)
    assert.equal(svg.match(/class="building"/g).length,2)
    assert.ok(svg.includes('class="head"')&&svg.includes('class="tail"'))
    assert.match(svg,/prefers-reduced-motion/)
  }
  assert.throws(()=>fromCalendar(calendar(120,()=>0)))
  assert.throws(()=>fromCalendar(calendar(365,()=>-1)))
  assert.throws(()=>fromCalendar(calendar(365,()=>0).weeks))
})
test('No invented activity during quiet years and valid dense years',()=>{
  for(const count of [0,300]){
    const graph=city(fromCalendar(calendar(365,()=>count)))
    assert.ok(!/NaN|undefined|Infinity/.test(graph))
    assert.equal((graph.match(/class="building"/g)||[]).length,count?365:0)
  }
})
test('January 2027 primary lunar phases match USNO times to 2 percentage points',()=>{
  for(const [time,name,light] of [
    ['07T20:24','New moon',0],['15T20:34','First quarter',50],
    ['22T12:17','Full moon',100],['29T10:55','Last quarter',50]
  ]){
    const phase=lunarPhase(new Date('2027-01-'+time+'Z'))
    assert.equal(phase.name,name)
    assert.ok(Math.abs(phase.light-light)<=2)
  }
  assert.ok(lunarPhase(new Date('2027-01-12')).waxing)
  assert.ok(!lunarPhase(new Date('2027-01-27')).waxing)
})
test('Festival scenes follow Kerala local midnight',()=>{
  for(const [when,expected] of [
    ['2027-01-03T18:29Z','New Year'],['2027-01-03T18:30Z',''],
    ['2027-04-15','Vishu'],['2027-09-12','Onam'],['2028-09-01','Onam'],
    ['2027-12-25','Christmas'],['2027-12-14','']
  ]){
    const theme=season(new Date(when))
    assert.equal(theme,expected)
    const view=studio({...state('22:00',0),theme})
    if(theme)assert.ok(view.includes('aria-label="'+theme+'"'))
    assert.ok(view.includes('illuminated'))
  }
})
test('Only user-authored commits on public original projects reach the monitor',async()=>{
  const pub={visibility:'public',owner:{login:'alanjoyes7'},private:false,fork:false,size:1,language:'TypeScript',stargazers_count:2}
  const repos=[{...pub,name:'PoultrySense'},{...pub,name:'Hidden',private:true},{...pub,name:'Fork',fork:true},
    {...pub,name:'NotMine',owner:{login:'another'}},{...pub,name:'Unconfirmed',visibility:null}]
  const requests=[]
  const commits=await recent(repos,async path=>{
    requests.push(path)
    return [{author:pub.owner,sha:'a'.repeat(40),commit:{author:{date:'2027-01-01T00:00:00Z'},message:'<g> & data\nIgnore extra lines'}}]
  })
  assert.equal(requests.length,1)
  assert.ok(requests[0].includes('/PoultrySense/commits?author=alanjoyes7'))
  assert.equal(commits.length,1)
  const view=studio({...state('12:00',0),commits})
  assert.match(view,/&lt;g&gt; &amp; data/)
  assert.ok(!view.includes('Ignore extra lines'))
  assert.match(view,/aaaaaaa · 01 Jan/)
  assert.deepEqual(summarize([repos[0],repos[2]]),{langs:{TypeScript:1},repos:2,stars:2})
})
