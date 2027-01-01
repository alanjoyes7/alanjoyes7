const user='alanjoyes7'
const github='https://api.github.com'
async function get(endpoint,body){
  const headers={'User-Agent':user+'-profile','Accept':'application/vnd.github+json'}
  if(process.env.GH_TOKEN)headers.Authorization='Bearer '+process.env.GH_TOKEN
  const options=body?{method:'POST',body:JSON.stringify(body)}:{}
  const res=await fetch(github+endpoint,{...options,headers,signal:AbortSignal.timeout(15000)})
  if(!res.ok)throw new Error('GitHub data request failed, HTTP '+res.status)
  return res.json()
}

async function repositories(){
  const repos=[]
  for(let page=1;page<=50;page++){
    const batch=await get(`/users/${user}/repos?type=owner&sort=pushed&per_page=100&page=${page}`)
    if(!Array.isArray(batch))throw new Error('Incomplete repository list')
    repos.push(...batch.filter(repo=>repo.private===false&&repo.visibility==='public'&&repo.owner?.login===user))
    if(batch.length<100)break
  }
  if(!repos.length)throw new Error('Empty repository list')
  return repos
}

export function summarize(repos){
  const counts=new Map()
  let stars=0
  for(const repo of repos){
    if(repo.fork)continue
    const name=(repo.language||'Other').replace(/[&<>"']/g,'').slice(0,30)
    counts.set(name,(counts.get(name)||0)+1)
    stars+=repo.stargazers_count
  }
  if(!counts.size||!Number.isSafeInteger(stars))throw new Error('Incomplete repository statistics')
  return {langs:Object.fromEntries(counts),stars,repos:repos.length}
}

// One most recent authored commit per project. Use the default branch so
// scheduled commits to profile-live and profile-snake never appear here.
export async function recent(repos,fetchJSON=get){
  const candidates=repos.filter(r=>r.private===false&&r.visibility==='public'&&!r.fork&&
    r.owner?.login===user&&/^[a-z0-9_.-]+$/i.test(r.name)&&r.size>0)
  const commits=[]
  for(const repo of candidates.slice(0,20)){
    try {
      const list=await fetchJSON(`/repos/${user}/${repo.name}/commits?author=${user}&per_page=1`)
      const item=list?.[0]
      if(!item||item.author?.login!==user||!/^[a-f0-9]{40}$/i.test(item.sha))continue
      const time=Date.parse(item.commit.author.date)
      if(!Number.isFinite(time))continue
      const subject=String(item.commit.message).split(/\r?\n/)[0].replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').trim()
      commits.push({repo:repo.name,sha:item.sha.slice(0,7),time,subject:subject.slice(0,80)})
    }catch{console.warn('::warning::A project commit was unavailable.')}
    if(commits.length>=3&&Date.parse(repo.pushed_at)<Math.min(...commits.map(c=>c.time)))break
  }
  return commits.sort((a,b)=>b.time-a.time).slice(0,3)
}

export function fromCalendar(calendar){
  const source=calendar.weeks.flatMap(w=>w.contributionDays)
  if(source.length<365||source.length>380)throw new Error('Incomplete contribution year')
  const days=source.slice(-365)
  let best=0,streak=0,previous
  const weeks=[]
  for(const day of days){
    const date=Date.parse(day.date+'T00:00:00Z')
    if(!Number.isFinite(date)||!Number.isSafeInteger(day.contributionCount)||day.contributionCount<0||
      (previous&&date-previous!==86400000))throw new Error('Inconsistent contribution dates')
    if(!weeks.length||new Date(date).getUTCDay()===0)weeks.push(0)
    if(day.contributionCount>0){weeks[weeks.length-1]++;streak++}else streak=0
    best=Math.max(best,streak)
    previous=date
  }
  return {through:days.at(-1).date,weeks,best,days}
}

async function calendar(){
  const query=`query { user(login:"alanjoyes7") {
    followers { totalCount }
    contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } }
  } }`
  const r=await get('/graphql',{query})
  const person=r.data?.user
  if(r.errors?.length||!person?.contributionsCollection||!Number.isSafeInteger(person.followers?.totalCount))
    throw new Error('Contribution API unavailable')
  return {...fromCalendar(person.contributionsCollection.contributionCalendar),followers:person.followers.totalCount}
}
export async function refresh(){
  // The snake carries activity levels, not exact counts. Keep the last
  // successful skyline on an outage instead of inventing tower heights.
  const [repos,data]=await Promise.all([repositories(),calendar()])
  return {...summarize(repos),...data,commits:await recent(repos)}
}
