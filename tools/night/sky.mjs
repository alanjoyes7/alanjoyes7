// Sun/Moon elongation from mean elements with the largest periodic terms.
// Artistic phase and illumination, not an ephemeris for rise and set.
const sin=deg=>Math.sin(deg*Math.PI/180)
export function lunarPhase(now){
  const d=(now.getTime()-Date.UTC(2000,0,1,12))/86400000
  const D=297.85019+12.19074912*d
  const m=134.9634+13.06499295*d
  const s=357.5291+.98560028*d
  const F=93.2721+13.22935024*d
  const angle=D+6.289*sin(m)+1.274*sin(2*D-m)+.658*sin(2*D)+.214*sin(2*m)
    -2.1*sin(s)-.114*sin(2*F)+.059*sin(2*D-2*m)+.057*sin(2*D-s-m)+.053*sin(2*D+m)
  const degrees=(angle%360+360)%360
  const light=Math.round(50*(1-Math.cos(degrees*Math.PI/180)))
  const name=['New moon','Waxing crescent','First quarter','Waxing gibbous',
    'Full moon','Waning gibbous','Last quarter','Waning crescent'][Math.floor((degrees+22.5)/45)%8]
  return {name,light,waxing:degrees<=180}
}

export function moon({light,waxing,name},x,y,size,cover=false){
  const shadow=50-light
  const lit=light===0?'':`<path d="M0-50A50 50 0 0 1 0 50${shadow===0?'V-50':`A${Math.abs(shadow)} 50 0 0 ${shadow<0?1:0} 0-50`}Z" fill="url(#moonLight)"/>`
  return `<g transform="translate(${x} ${y}) scale(${size/50})">
    <title>${name} · ${light}% illuminated</title>
    <defs>
      <radialGradient id="nightPatch"><stop offset=".65" stop-color="#150f44"/><stop offset="1" stop-color="#150f44" stop-opacity="0"/></radialGradient>
      <linearGradient id="moonLight" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#ffffed"/><stop offset=".69" stop-color="#ffdf92"/><stop offset="1" stop-color="#ffa868"/></linearGradient>
      <radialGradient id="moonAura"><stop offset=".26" stop-color="#ffbd69" stop-opacity=".68"/><stop offset=".65" stop-color="#ff926a" stop-opacity=".18"/><stop offset="1" stop-color="#ffa567" stop-opacity="0"/></radialGradient>
    </defs>
    ${cover?'<circle r="93" fill="url(#nightPatch)"/>':''}
    <circle r="135" fill="url(#moonAura)" opacity="${(.12+light*.008).toFixed(2)}"/>
    <circle r="50" fill="#251947" stroke="#ecafc2" stroke-opacity=".22" stroke-width="1.5"/>
    <g transform="rotate(-17) scale(${waxing?1:-1} 1)">${lit}</g>
  </g>`
}

// Display windows use Kerala civil dates. Thiruvonam dates through 2030
// https://www.prokerala.com/festivals/onam.html
const onam={2026:'08-26',2027:'09-12',2028:'09-01',2029:'08-22',2030:'09-09'}
export function season(now){
  const local=new Date(now.getTime()+330*60000).toISOString().slice(0,10)
  const year=Number(local.slice(0,4)), day=local.slice(5)
  if(day>='12-30'||day<='01-03')return 'New Year'
  if(day>='12-18'&&day<='12-27')return 'Christmas'
  if(day>='04-12'&&day<='04-16')return 'Vishu'
  if(onam[year]){
    const diff=(Date.parse(local)-Date.parse(year+'-'+onam[year]))/86400000
    if(diff>=-9&&diff<=2)return 'Onam'
  }else if(day>='08-21'&&day<='09-10')return 'Onam'
  return ''
}

const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function burst(x,y,r,color,delay){
  return `<g transform="translate(${x} ${y}) scale(${r/80})"><g class="burst" style="animation-delay:-${delay}s" stroke="${color}" fill="none">
    ${repeat(18,i=>`<path transform="rotate(${i*20})" opacity="${i%3===2?.74:1}" stroke-width="4" d="M0 ${i%2?24:44}v${i%2?20:24}m0 6v6"/>`)}
    ${repeat(9,i=>`<path transform="rotate(${i*40+12})" stroke="#fff1ad" stroke-width="5" d="M0 37v6m0 ${i%2?13:39}v5"/>`)}
  </g></g>`
}

export const seasonStyle=`
@keyframes burst{0%,8%{transform:scale(.06);opacity:0}13%{opacity:.93}24%{opacity:.84;transform:scale(.86)}44%,100%{opacity:0;transform:translateY(28px) scale(1.1)}}
@keyframes flutter{from{transform:translate(0,-95px) rotate(0deg)}to{transform:translate(-54px,360px) rotate(350deg)}}
@keyframes sway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(4deg)}}
.burst{opacity:.8;animation:burst 7.4s ease-out infinite}
.confetti{animation:flutter 6s linear infinite}
.sway{animation:sway 5s ease-in-out infinite}
`
function blossom(x,y,r){
  return `<g transform="translate(${x} ${y}) scale(${r})"><path d="M-4-9H4V-4H9V4H4V9H-4V4H-9V-4H-4Z" fill="#ffbc16"/><path d="M-5-6H4V-2H7V2H-6Z" fill="#ffed63"/><rect x="-2" y="-2" width="5" height="5" fill="#ef6812"/></g>`
}
function decoration(theme,night){
  if(theme==='New Year'){
    if(night)return burst(815,164,69,'#7efff7',.9)+burst(1074,203,76,'#ff87de',3.2)+burst(548,84,38,'#fce58a',5.8)
    return repeat(32,i=>`<g transform="translate(${94+(i*251)%1060} 39)"><path class="confetti" style="animation-delay:-${(i*.937%6).toFixed(2)}s" fill="${['#ffd52c','#f44274','#fff7bf','#4d3ccc','#00adb7'][i%5]}" d="M0-7h6V8H0Z"/></g>`)
  }
  if(theme==='Christmas'){
    return [117,193,115,150,201].map((y,i)=>`<g transform="translate(${[200,780,854,1046,1128][i]} 26)"><g class="sway" style="animation-delay:-${i*.61}s">
    <path d="M0 0V${y-35}" stroke="#fcc775" stroke-width="3"/>
    <g transform="translate(0 ${y-26}) scale(${i%2?1.32:.86})" stroke="#fff1a0" stroke-width="2"><path d="M0-35L8-10 35-10 13 6 22 32 0 16-22 32-13 6-35-10-8-10Z" fill="#ff5939"/><path d="M0 0V-35M0 0L35-10M0 0L22 32M0 0L-22 32M0 0L-35-10"/><circle r="8" fill="#fff8a5" class="blink"/></g></g></g>`).join('')
  }
  return repeat(theme==='Onam'?21:13,i=>{
    const x=theme==='Onam'?115+i*51:[175,203,245,345,455,537,652,773,797,833,1047,1098,1125][i]
    const n=theme==='Onam'?3+Math.round(3*Math.abs(Math.sin(i*Math.PI/5))):3+(i*11)%4+(x>700?4:0)
    return `<g transform="translate(${x} 28)"><g class="sway" style="animation-delay:-${i*.25}s">
      <path d="M0 0v${n*14}" stroke="#829324" stroke-width="4"/>
      ${repeat(n,j=>blossom(j%2?5:-4,9+j*14,j>=n-1?.68:1))}
    </g></g>`
  })
}
function petals(){
  return `<g transform="translate(868 690) scale(1 .29)">
   <circle r="186" fill="#bb185f" stroke="#ffad24" stroke-width="12"/>
   ${[16,12,8].map((n,j)=>repeat(n,i=>`<ellipse transform="rotate(${360*i/n})" cy="${105-30*j}" rx="${31-j*4}" ry="${72-j*14}" fill="${['#ff8923','#ffdf30','#fff3c0'][j]}" stroke="#c52147" stroke-width="4"/>`)).join('')}
   <circle r="35" fill="#c81a49"/><circle r="16" fill="#ffc324"/></g>`
}
export function festival(theme,night){
  return theme?`<g aria-label="${theme}"><g clip-path="url(#outside)">${decoration(theme,night)}</g>${theme==='Onam'?petals():''}</g>`:''
}
