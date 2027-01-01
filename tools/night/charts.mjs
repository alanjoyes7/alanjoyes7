export function charts({through,langs,weeks,best},save){
const sum=a=>a.reduce((x,y)=>x+y,0)
const total=sum(Object.values(langs))
const active=sum(weeks)
const date=new Date(through+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
let seed=71328
const rnd=()=> (seed=seed*16807%2147483647)/2147483647
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const R=(x,y,w,h,c,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${a}/>`
const P=(d,c,a='')=>`<path d="${d}" fill="${c}" ${a}/>`
const G=(x,y,s)=>`<g transform="translate(${x} ${y})">${s}</g>`
const label=(x,y,s,z,c,b=500,anchor='start',mono=false)=>`<text x="${x}" y="${y}" fill="${c}" font-weight="${b}" font-size="${z}" text-anchor="${anchor}" ${mono?'font-family="ui-monospace,Consolas,monospace" letter-spacing="1"':''}>${s}</text>`
const white='#fff9fc', lilac='#d3c7ef',pink='#ff88cb',teal='#6bf7ed',orange='#ffbd82',violet='#bc98ff',blue='#7acaff',lemon='#ffe680'
function frame(w,h,title,content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}"><title>${title}</title>
<defs>
<clipPath id="crop"><rect width="${w}" height="${h}" rx="17"/></clipPath>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0c0c21"/><stop offset=".43" stop-color="#211242"/><stop offset=".73" stop-color="#471957"/><stop offset="1" stop-color="#18112d"/></linearGradient>
<linearGradient id="shine" x2="0" y2="1"><stop stop-color="white" stop-opacity=".85"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#f368ca" stop-opacity=".66"/><stop offset="1" stop-color="#f368ca" stop-opacity="0"/></radialGradient></defs>
<style>text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}text[font-family]{font-family:ui-monospace,Consolas,monospace}
@keyframes gleam{0%,100%{opacity:.53}45%{opacity:1}}
@keyframes grow{from{transform:scaleY(.04)}to{transform:scaleY(1)}}
@keyframes pass{from{transform:translateX(-200px)}to{transform:translateX(960px)}}
.light{animation:gleam 4s infinite ease-in-out}.tower{animation:grow 1.2s ease-out both}
.passing{animation:pass 12s linear infinite}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style><g clip-path="url(#crop)">
${R(0,0,w,h,'url(#sky)')}
${many(Math.floor(w/4),i=>R(Math.floor(rnd()*w),Math.floor(rnd()*(h*.72-56)+52),i%10?1:2,i%10?1:2,[lilac,pink,white,blue][i%4],i%10?`opacity="${(.2+.48*rnd()).toFixed(2)}"`:`class="light" style="animation-delay:-${(i*.313%4).toFixed(1)}s"`))}
${content}</g><rect x=".6" y=".6" width="${w-1.2}" height="${h-1.2}" rx="17" fill="none" stroke="#9375d4" stroke-opacity=".32"/></svg>`
}
function farCity(w,y){
 let s=''
 for(let j=0;j<2;j++){
  for(let x=-4;x<w;){
    let width=Math.round(8+rnd()*29),h=Math.round(6+rnd()*(j?32:62))
    let c=j?'#130e29':'#2e174b'
    let top=y-h
    s+=R(x,top,width,h,c)
    if(rnd()>.6)s+=R(x+4,top-6,Math.round(width/3),7,c)+R(x+5,top-14,1,10,c)+R(x+5,top-14,1,2,pink)
    s+=many(Math.max(0,Math.floor((h-6)/6)),i=>many(Math.floor((width-4)/6),k=>rnd()>.64?R(x+3+6*k,top+4+i*6,2,2,[orange,teal,pink,violet][(j+k+i)%4],`opacity="${j?.63:.36}"`):''))
    x+=width+2
  }
 }
 return s
}
function drawTower(x,y,h,c,i) {
 const roof=`M-39 0L0 -15L39 0L0 15Z`
 let floors=''
 for(let j=0;j<Math.floor((h-6)/10);j++){
   const col=()=>many(4,k=>R(k*9+3,j*10+6,4,5,rnd()<.39?'#4a346f':rnd()<.27?lemon:c,(j+k)%3===0?`class="light" style="animation-delay:-${(i+.37*k+j*.567).toFixed(1)}s"`:''))
   floors+=`<g transform="matrix(1 .385 0 1 -39 0)">${col()}</g><g transform="matrix(1 -.385 0 1 0 15)">${col()}</g>`
 }
 const block=`<g class="tower" style="animation-delay:${i*.09}s">
 ${P(`M-39 -${h}l39 15v${h}l-39 -15Z`,'#30215a')}
 ${P(`M0 ${15-h}l39 -15v${h}l-39 15Z`,'#151135')}
 ${G(0,-h,floors+P(roof,c)+P(roof,'url(#shine)','opacity=".47"')+P('M-30 0L0-11L30 0L0 11Z',c,'stroke="#fff" stroke-opacity=".65"'))}</g>`
 return G(x,y,P('M-51 2L0-17L51 2L0 22Z',c,'opacity=".25"')+block)
}
function languages(compact=false){
 let groups=Object.entries(langs).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'en'))
 if(groups.length>5)groups=groups.slice(0,4).concat([['Other',sum(groups.slice(4).map(t=>t[1]))]])
 const w=compact?630:920,h=compact?275:286
 const cityY=200
 let panel=label(26,36,'Language skyline',compact?26:23,white,700)
 +label(w-26,35,`${total} public repos · forks excluded`,compact?18:16,lilac,500,'end')
 +farCity(w,cityY)+R(0,cityY,w,h-cityY,'#0f0c22')+R(0,cityY,w,2,'#6d3475')
 groups.forEach(([name,n],i)=>{
   const x=Math.round((i+.5)*(w-24)/groups.length)+12
   const c=[lemon,teal,violet,orange,pink][i]
   const z=Math.max(16,Math.round(n*117/groups[0][1]))
   panel+=drawTower(x,cityY-2,z,c,i)
   panel+=label(x,compact?237:240,name,compact?18:19,white,650,'middle')+label(x,compact?261:265,`${n} ${n===1?'repo':'repos'}`,compact?17:16,c,600,'middle')
 })
 return frame(w,h,'Public repositories by primary language. '+groups.map(([name,n])=>name+' '+n).join(', ')+'.',panel)
}
function history(compact=false){
 const w=compact?630:920,h=compact?252:238
 const y=174
 let panel=label(25,36,'Weekly activity',compact?26:23,white,700)+label(w-25,35,`${active} active days   ·   ${best}-day best streak`,compact?18:16,lilac,500,'end')
 const moonX=Math.round(w*.727)
 if(weeks.slice(36,41).every(x=>x<3))panel+=G(moonX,84,'<circle r="48" fill="url(#glow)" opacity=".52"/><path d="M-7 -19A20 20 0 1 1 -19 6A18 18 0 0 0 -7 -19Z" fill="#ffe89f"/><path d="M23 -14h2v4h4v2h-4v4h-2v-4h-4v-2h4Z" fill="#ffeffb" class="light"/>')
 const step=(w-42)/weeks.length, bw=Math.floor(step-3)
 const high=Math.max(...weeks,1),unit=Math.floor(100/high)
 for (let i=0;i<weeks.length;i++){
   let n=weeks[i],x=Math.round(22+i*step),c=[null,blue,teal,violet,pink,orange,lemon,white][n]
   panel+=G(x,y,`<g class="tower" style="animation-delay:${(i*.016).toFixed(2)}s">`+(n?R(0,-n*unit-6,bw,n*unit+6,'#161431')+R(0,-n*unit-6,bw,n*unit+6,c,'opacity=".23"')+R(0,-n*unit-6,bw,3,c)+R(0,-n*unit-3,bw,3,c,'opacity=".38"')+many(n,j=>R(2,-(j+1)*unit+1,bw-4,unit-6,c,`opacity=".8" class="light" style="animation-delay:-${(.3*i+.7*j).toFixed(1)}s"`)):R(0,-6,bw,6,'#9c6ac0','opacity=".5"'))+'</g>')
 }
 panel+=R(0,y,w,h-y,'#100d23')+R(0,y,w,2,'#a44e9a')
 const dates=weeks.map((_,i)=>new Date(Date.parse(through+'T12:00:00Z')-7*86400000*(weeks.length-1-i)))
 for(let i=0;i<weeks.length;i++){
   const d=dates[i];if(i>0&&d.getUTCMonth()===dates[i-1].getUTCMonth())continue
   if(i>=weeks.length-2||i===0&&dates[1].getUTCMonth()!==d.getUTCMonth())continue
   panel+=label(22+i*step,y+24,d.toLocaleDateString('en-US',{month:'short',timeZone:'UTC'}),compact?16:14,lilac)
 }
 panel+=label(22,h-14,'One floor per active day',compact?18:15,white)+label(w-22,h-14,`Through ${date}`,compact?18:15,lilac,500,'end')
 return frame(w,h,`Weekly activity through ${date}. ${active} active days, longest streak of ${best} days.`,panel)
}
for(const compact of [false,true]){
 const suffix=compact?'-small':''
 save('languages'+suffix,languages(compact))
 save('activity'+suffix,history(compact)+'\n<!-- through '+through+' -->')
}
console.log({date,total,active,best})
}
