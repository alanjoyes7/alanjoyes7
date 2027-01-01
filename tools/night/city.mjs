import {moon,lunarPhase} from './sky.mjs'

const white='#fff8fc',muted='#d4c7f3',mint='#57ffea',aqua='#3cd9ff',gold='#ffe68b',violet='#bb83ff'
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const num=n=>Number(n.toFixed(2))
const g=(x,y,inner,more='')=>`<g transform="translate(${num(x)} ${num(y)})${more}">${inner}</g>`
const p=(d,c,attr='')=>`<path d="${d}" fill="${c}" ${attr}/>`
const label=(x,y,value,size,color=white,weight=500,attrs='')=>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" ${attrs}>${value}</text>`
const mono='class="mono"'
const radial=(id,color,alpha)=>`<radialGradient id="${id}"><stop stop-color="${color}" stop-opacity="${alpha}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
const dot=(x,y,r,c,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`
const format=n=>n.toLocaleString('en-US')

const common=`<defs>
<linearGradient id="dusk" x2=".08" y2="1"><stop stop-color="#08071d"/><stop offset=".47" stop-color="#211245"/><stop offset="1" stop-color="#411453"/></linearGradient>
<linearGradient id="after" x2="0" y2="1"><stop stop-color="#0c0823"/><stop offset="1" stop-color="#291041"/></linearGradient>
<linearGradient id="depth" x2="1" y2="1"><stop stop-color="#50319a"/><stop offset="1" stop-color="#100e34"/></linearGradient>
<linearGradient id="lane"><stop stop-color="#ffd277"/><stop offset=".36" stop-color="#fc66b9"/><stop offset="1" stop-color="#885ae7"/></linearGradient>
${radial('nebula','#8132cc',.39)}${radial('rose','#ff4587',.87)}${radial('light','#ffdf8d',.95)}
${radial('ocean',mint,.79)}${radial('vapor',violet,.75)}
<g id="quiet">
  <path d="M-12 6L2 9 14 3v19L2 28-12 25Z" fill="#0b0926"/>
  <path d="M-12 6L2 9v19l-14-3Z" fill="#23164c"/>
  <path d="M0 0l14 3L2 9-12 6Z" fill="#503b8a" stroke="#9362d1" stroke-width=".65"/>
  <path fill="#392870" d="M0 1.6L9 3.6 2 7.3-7 5.3Z"/>
  <path d="M-8 13h2v3h-2ZM-3 20h2v3h-2ZM8 9h2v3H8Z" fill="#59488c"/>
</g>
<g id="lamp"><circle r="9" fill="url(#rose)"/><circle r="2" fill="#ff7395"/></g>
<g id="car"><path d="M-27-.2L0-1.6V1.6L-27 .2Z" fill="#fff3a1" opacity=".4"/><circle r="11" fill="url(#light)"/><circle r="2.6" fill="#fff7c6"/></g>
<g id="tail"><path d="M25-.2L0-1.5V1.5L25 .2Z" fill="#ff4b9b" opacity=".52"/><circle r="11" fill="url(#rose)"/><circle r="2.5" fill="#ff5377"/></g>
<path id="spark" d="M0-6L1.4-1.4 6 0 1.4 1.4 0 6-1.4 1.4-6 0-1.4-1.4Z" fill="#ffe8fa"/>
</defs>
<style>
text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}
.mono{font-family:ui-monospace,Consolas,monospace;letter-spacing:2.2px}
@keyframes rise{0%{transform:scaleY(.04)}80%{transform:scaleY(1.025)}100%{transform:scaleY(1)}}
@keyframes twinkle{0%,100%{opacity:.31}50%{opacity:1}}
@keyframes traffic{from{transform:translateX(-40px)}to{transform:translateX(875px)}}
@keyframes meteor{0%,78%,100%{opacity:0}78%{transform:translate(0,0)}83%{opacity:.82}96%,100%{transform:translate(-165px,75px);opacity:0}}
.building{animation:rise 1.35s cubic-bezier(.21,.75,.43,1) both}
.twinkle{animation:twinkle 3.4s ease-in-out infinite}
.head,.tail{animation:traffic 16s infinite linear}
.tail{animation-direction:reverse;animation-duration:21s}
.meteor{animation:meteor 12s linear infinite;opacity:0}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.head,.tail{display:none}}
</style>`

// Each column runs Sunday to Saturday. An empty plot has only a foundation.
// A logarithmic scale keeps single contributions visible next to very busy days.
export const heightFor=(n,peak)=>n===0?0:num(40+118*Math.log1p(n)/Math.log1p(peak))
export function city({days,through,best,stars=0,followers=0,repos=0,lunar=lunarPhase(new Date())},compact){
  const W=compact?740:1000,H=compact?540:492,Y=H+14,S=compact?201:184
  const count=days.reduce((s,d)=>s+d.contributionCount,0)
  const peak=Math.max(...days.map(d=>d.contributionCount))
  const active=days.filter(d=>d.contributionCount>0).length
  const offset=new Date(days[0].date+'T00:00Z').getUTCDay()
  let seed=12131
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const scatter=(w,h,n)=>many(n,i=>{
    const x=Math.floor(random()*w),y=Math.floor(random()*h)
    if(i%31===0)return `<use href="#spark" x="${x}" y="${y}" class="twinkle" style="animation-delay:-${num(i*.105%3.4)}s"/>`
    return dot(x,y,i%9?.9:1.5,[gold,white,violet,aqua][i%4],`opacity="${num(.17+.63*random())}"`)
  })
  function tower(n,i){
    if(!n)return '<use href="#quiet" y="-19"/>'
    const h=heightFor(n,peak)
    const level=Math.log1p(n)/Math.log1p(peak)
    const c=level>=.8?mint:level>=.57?aqua:level>=.36?'#ae83ff':'#c075ff'
    const roof='M0 0L14 3 2 9-12 6Z'
    // Batch the two façades' lit windows into three paths.
    const panes=['','','']
    for(let j=0;j<4;j++)for(let v=0;v<h-7;v+=7){
      const x=[-10,-4,4,10][j],y=[10,11,11,8][j]+v
      if(random()>.51)panes[Math.floor(random()*3)]+=`M${x} ${y}h2.4v3.1h-2.4Z`
    }
    const lit=panes.map((d,j)=>d?p(d,[gold,c,'#b99de9'][j],j===1?'class="twinkle"':''):'').join('')
    const facade=p(`M-12 6L2 9v${h}l-14-3Z`,'#241845')+
      p(`M2 9l12-6v${h}l-12 6Z`,'#0d0b27')+p(`M-12 6h1v${h}h-1Z`,c,'opacity=".25"')
    const beacon=level>=.8?`<path d="M1 4V-9" stroke="#d99fdc" stroke-width="1.3"/><use href="#lamp" x="1" y="-10" class="twinkle"/>`:''
    const cap=`<ellipse cx="1" cy="4" rx="27" ry="16" fill="url(#${level>=.57?'ocean':'vapor'})" class="twinkle" style="animation-delay:-${num(i*.29%3)}s"/>`+
      p(roof,c,'stroke="#fff" stroke-opacity=".36" stroke-width="1"')+p('M-10 6L2 8.5 12 3.5 2 7Z',white,'opacity=".55"')+beacon
    return `<g class="building" style="animation-delay:${num(i*.005)}s">${g(0,-h,facade+lit+cap)}</g>`
  }
  const plots=days.map(({date,contributionCount:n},i)=>{
    const index=i+offset,week=Math.floor(index/7),dow=index%7
    const x=132+15.4*week-13.4*dow,y=215+3.08*week+6.7*dow
    return {y,x,i,n,date}
  }).sort((a,b)=>a.y-b.y)
  const blocks=plots.map(({x,y,i,n,date})=>g(x,y,`<title>${date} · ${n} contribution${n===1?'':'s'}</title>${tower(n,i)}`)).join('')
  const road=`<g transform="matrix(1 .2 0 1 36 272)">
    <path d="M0-6H833V12H0Z" fill="#191337"/>
    <path d="M0 0H833" stroke="#69558d" stroke-width="1" stroke-dasharray="6 7"/>
    <path d="M0 10H833" stroke="url(#lane)" stroke-width="1.7"/>
    <clipPath id="street"><rect y="-10" width="833" height="20"/></clipPath>
    <g clip-path="url(#street)">
      ${many(9,i=>`<g class="head" style="animation-delay:-${[.5,1,2.7,3.5,6.5,8.8,9.3,12.2,14.4][i]}s"><use href="#car" y="4"/></g>`)}
      ${many(10,i=>`<g class="tail" style="animation-delay:-${[1.1,3.9,4.3,6,10.2,13,14,15.8,17,19.1][i]}s"><use href="#tail" y="-3"/></g>`)}
    </g></g>`
  const quay=p('M34 263L131 211 963 378 869 428 869 456 34 289Z','url(#depth)')+
    p('M869 428L963 378V405L869 456Z','#130d2f')+
    p('M34 263L131 211 963 378 869 430Z','#110d2a','stroke="#7648b4" stroke-width="1.4"')+
    p('M869 446L963 396','none','stroke="#5d4fad" stroke-width="2"')+
    many(7,i=>`<use href="#lamp" x="${874+14*i}" y="${444-7.5*i}" opacity=".82"/>`)
  const fullDate=new Date(through+'T00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
  const dateLine=`365 days to ${fullDate}`
  const cityName=`${format(count)} contributions over ${active} active days through ${fullDate}. One building per day, tallest day ${peak}. ${stars} stars, ${followers} followers, ${repos} public repositories, longest streak ${best} days.`
  const water=many(135,i=>{
    const x=Math.floor(random()*720)+278,y=306+Math.floor(random()*136)+x*.157
    return p(`M${x} ${num(y)}h${5+Math.floor(random()*41)}v1.3h-${6+Math.floor(random()*30)}Z`,[aqua,violet,'#fe6cb2'][i%3],'opacity=".16"')
  })
  // A distant shoreline behind the calendar gives even a sparse year a horizon.
  const shoreline=many(2,k=>{
    let x=0,skyline='',lit=''
    while(x<1000){
      const w=Math.round(8+random()*28), h=9+Math.round(random()*(k?44:76))
      const y=210+x*.168+k*10, t=Math.round(y-h)
      skyline+='M'+x+' '+t+'h'+w+'v'+h+'h-'+w+'Z'
      if(h>46)skyline+='M'+(x+4)+' '+t+'v-7h'+Math.round(w*.45)+'v7Z'
      for(let row=0;row<h-9;row+=7)for(let col=4;col<w-4;col+=7){
        if(random()<.29)lit+='M'+(x+col)+' '+(t+row+4)+'h2v3h-2Z'
      }
      x+=w+1
    }
    return p(skyline,k?'#1c123e':'#49217c')+p(lit,k?'#ec8bf0':'#c891ff','opacity=".51"')
  })
  const top=`<rect width="${W}" height="${H}" fill="url(#dusk)"/>
    <ellipse cx="${W*.52}" cy="${H*.58}" rx="630" ry="200" fill="url(#nebula)"/>
    ${scatter(W,H*.8,192)}
    <path class="meteor" d="M627 49l49-21-46 24Z" fill="#ffdefa"/>
    ${moon(lunar,W-108,93,compact?33:36)}
    ${label(33,43,'CONTRIBUTION CITY',compact?24:21,white,700,mono)}
    ${label(compact?340:329,43,dateLine,compact?21:18,muted)}
    <g transform="translate(0 ${compact?42:12}) scale(${W/1000} 1)"><g opacity=".58">${shoreline}</g>${water}${quay}${blocks}${road}</g>
    ${label(32,H-71,format(count),compact?64:60,white,750)}
    ${label(34,H-36,'contributions',compact?23:21,white,500)}
    ${label(compact?191:177,H-36,'·  '+active+' active days',compact?23:21,mint,550)}
    </g>`
  const metric=(n,s,c,i)=>{
    const x=Math.floor(32+i*(W-44)/4)
    return g(x,0,p('M0 28h32v4H0Z',c)+label(0,79,format(n),compact?42:40,white,720)+label(0,110,s,compact?21:19,muted,550))
  }
  const district=many(Math.ceil(W/10)+4,i=>{
    const x=i*10-20,y=S-7-Math.round(random()*30+6+8*Math.sin(i*.24))
    const c=[mint,violet,aqua,'#ff80c4'][i%4]
    return g(x,y,p('M-8 0L0 3 8 0V80H-8Z','#1c1248')+p('M0 3L8 0V80H0Z','#090923')+
      p('M-8 0L0-3 8 0 0 3Z',c)+p('M-6 6h2v3h-2ZM3 11h2v3H3ZM-3 17h2v3h-2Z',i%3?c:gold,'opacity=".74"'))
  })
  const stats=`<g transform="translate(0 ${Y})"><g clip-path="url(#stats)">
    <rect width="${W}" height="${S}" fill="url(#after)"/>
    ${scatter(W,S,43)}
    ${metric(stars,'Stars',mint,0)}${metric(followers,'Followers',aqua,1)}
    ${metric(repos,'Public repos',violet,2)}${metric(best+'d','Best streak',gold,3)}
    ${district}
    </g></g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Y+S}" viewBox="0 0 ${W} ${Y+S}" role="img" aria-label="${cityName}">
    <title>${cityName}</title>
    <defs><clipPath id="main"><rect width="${W}" height="${H}" rx="20"/></clipPath><clipPath id="stats"><rect width="${W}" height="${S}" rx="20"/></clipPath></defs>
    ${common}<g clip-path="url(#main)">${top}${stats}</svg>`
}
