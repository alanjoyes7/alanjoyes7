
const user='alanjoyes7'
const github='https://api.github.com'
async function get(url, body){
  const token=process.env.GH_TOKEN
  const headers={'User-Agent':user+'-profile'}
  if (token&&url.startsWith(github+'/')) headers.Authorization='Bearer '+token
  const options=body?{method:'POST',body:JSON.stringify(body)}:{}
  const res=await fetch(url,{...options,headers,signal:AbortSignal.timeout(18000)})
  if(!res.ok)throw new Error('GitHub data request failed, HTTP '+res.status)
  return url.startsWith(github+'/')?res.json():res.text()
}
async function repositoryLanguages(){
  const counts=new Map()
  for(let page=1;page<=50;page++){
    const repos=await get(`${github}/users/${user}/repos?type=owner&per_page=100&page=${page}`)
    if(!Array.isArray(repos))throw new Error('Incomplete repository metadata')
    for(const repo of repos){
      if(repo.private||repo.fork)continue
      const name=(repo.language||'Other').replace(/[&<>"']/g,'').slice(0,30)
      counts.set(name,(counts.get(name)||0)+1)
    }
    if(repos.length<100)break
  }
  if(counts.size===0)throw new Error('Empty language list')
  return Object.fromEntries(counts)
}
export function fromCalendar(calendar){
  const days=calendar.weeks.flatMap(w=>w.contributionDays)
  if(days.length<350||days.length>380)throw new Error('Incomplete contribution year')
  let best=0, streak=0,previous
  const weeks=[]
  for(const day of days){
    const date=Date.parse(day.date+'T00:00:00Z')
    if(!Number.isFinite(date)||!Number.isInteger(day.contributionCount)||day.contributionCount<0||
      (previous&&date-previous!==86400000))throw new Error('Inconsistent contribution dates')
    if(!weeks.length||new Date(date).getUTCDay()===0)weeks.push(0)
    if(day.contributionCount>0){weeks[weeks.length-1]++;streak++}else streak=0
    best=Math.max(best,streak)
    previous=date
  }
  return {through:days.at(-1).date,weeks,best}
}
async function calendar(){
  const q=`query { user(login:"alanjoyes7") { contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`
  const r=await get(github+'/graphql',{query:q})
  if(r.errors||!r.data?.user?.contributionsCollection)throw new Error('Contribution API unavailable')
  return fromCalendar(r.data.user.contributionsCollection.contributionCalendar)
}
// Compatibility with the existing daily snake workflow if GraphQL is temporarily down.
export function fromGrid(grid,through){
  const days=[...grid.matchAll(/<rect class="c( c\w+)?" x="(\d+)" y="(\d+)"/g)]
  const end=Date.parse(through+'T00:00:00Z')
  if(days.length<360||days.length>371||new Date(end).getUTCDay()!==(days.length-1)%7)throw new Error('Unexpected snake grid')
  const contributionDays=days.map(([,on,x,y],i)=>{
    if(Number(x)!==2+16*Math.floor(i/7)||Number(y)!==2+16*(i%7))throw new Error('Unexpected grid coordinates')
    return {date:new Date(end-(days.length-i-1)*86400000).toISOString().slice(0,10),contributionCount:on?1:0}
  })
  return fromCalendar({weeks:[{contributionDays}]})
}
async function snake(){
  const last=await get(`${github}/repos/${user}/${user}/commits/profile-snake`)
  const grid=await get(`https://raw.githubusercontent.com/${user}/${user}/${last.sha}/snake-dark.svg`)
  const stamp=last.commit.author.date
  if(Date.now()-Date.parse(stamp)>72*3600000)throw new Error('Snake grid out of date')
  return fromGrid(grid,stamp.slice(0,10))
}
export async function refresh(){
  const [langs,activity]=await Promise.all([repositoryLanguages(),calendar().catch(async e=>{
    console.log('::warning::'+e.message+'. Checking the contribution snake.')
    return snake()
  })])
  return {langs,...activity}
}

