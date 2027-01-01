import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {studio} from './studio.mjs'
import {conditions} from './weather.mjs'
import {refresh} from './stats.mjs'
import {charts} from './charts.mjs'
import {lunarPhase,season} from './sky.mjs'

const out=process.argv[2]||'rendered'
mkdirSync(out,{recursive:true})
const save=(name,body)=>writeFileSync(out+'/'+name+'.svg',body)
const now=new Date()
const sky={lunar:lunarPhase(now),theme:season(now)}
const weather=await conditions()
console.log('Kochi',weather,sky)
let commits=[]
try {
  const data=await refresh()
  const previous=out+'/activity.svg'
  const previousDate=existsSync(previous)&&readFileSync(previous,'utf8').match(/<!-- through (\d{4}-\d{2}-\d{2}) -->/)?.[1]
  if(previousDate&&data.through<previousDate)throw new Error('Refusing to roll back activity data')
  const pending=new Map()
  charts({...data,...sky},(name,svg)=>pending.set(name,svg))
  for(const [name,body] of pending)save(name,body)
  commits=data.commits
  console.log('Published commit count on monitor',commits.length)
} catch(error) {
  if (!['languages','activity','activity-small','languages-small'].every(s=>existsSync(out+'/'+s+'.svg')))throw error
  console.warn('::warning::Keeping the last valid charts. '+error.message)
  process.exitCode=2
}
save('studio',studio({...weather,...sky,commits}))
