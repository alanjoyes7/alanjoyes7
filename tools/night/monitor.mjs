const safe=str=>str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const cut=(text,n)=>text.length>n?text.slice(0,n-1)+'…':text
function wrap(subject){
  const lines=[]
  let rest=subject
  for(let i=0;i<3&&rest;i++){
    const space=rest.lastIndexOf(' ',16)
    const end=rest.length>16&&space>=7?space:16
    lines.push(i===2?cut(rest,16):rest.slice(0,end))
    rest=rest.slice(end).trimStart()
  }
  return lines
}
function entry({repo,sha,time,subject}){
  const date=new Date(time).toLocaleDateString('en-GB',{day:'2-digit',month:'short',timeZone:'Asia/Kolkata'})
  return `<g font-family="ui-monospace,Consolas,monospace" font-weight="bold" font-size="24">
    <text x="1545" y="346" fill="#6af9ed">${safe(cut(repo,16))}</text>
    <text x="1545" y="375" fill="#ffca7f">${safe(sha)} · ${date}</text>
    <path d="M1546 387H1780" stroke="#533f8f" stroke-width="2"/>
    ${wrap(subject).map((line,i)=>`<text x="1545" y="${416+30*i}" fill="#f1dcff">${safe(line)}</text>`).join('')}</g>`
}
export function monitor(terminal,commits){
  const screens=[terminal,...commits.slice(0,3).map(entry)]
  const count=screens.length+1
  const pct=100/count
  const keyframes=`@keyframes channel{0%,${(pct-1.2).toFixed(2)}%{opacity:1}${pct.toFixed(2)}%,98.8%{opacity:0}100%{opacity:1}}`
  const slides=screens.map((s,i)=>`<g opacity="${i===0?1:0}" style="animation:channel ${count*5}s linear -${(count-i)*5+1}s infinite"><rect x="1537" y="319" width="254" height="178" fill="#14104c"/>${s}</g>`).join('')
  return {slides,keyframes}
}
