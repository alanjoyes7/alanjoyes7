
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {studio} from './studio.mjs'
import {conditions} from './weather.mjs'
import {refresh} from './stats.mjs'
import {charts} from './charts.mjs'

const out=process.argv[2]||'rendered'
mkdirSync(out,{recursive:true})
const save=(name,body)=>writeFileSync(out+'/'+name+'.svg',body)
const weather=await conditions()
console.log('Kochi',weather)
save('studio',studio(weather))
try {
  const data=await refresh()
  const previous=out+'/activity.svg'
  const previousDate=existsSync(previous)&&readFileSync(previous,'utf8').match(/<!-- through (\d{4}-\d{2}-\d{2}) -->/)?.[1]
  if(previousDate&&data.through<previousDate)throw new Error('Refusing to roll back activity data')
  charts(data,save)
} catch(error) {
  if (!['languages','activity','activity-small','languages-small'].every(s=>existsSync(out+'/'+s+'.svg')))throw error
  console.warn('::warning::Keeping the last valid charts. '+error.message)
  process.exitCode=2
}

