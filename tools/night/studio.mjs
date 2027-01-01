import {moon,lunarPhase,festival,seasonStyle} from './sky.mjs'
import {monitor} from './monitor.mjs'
import {readFileSync} from 'node:fs'
export function studio({scene,rain,cloudy,fog,storm,phase,lunar=lunarPhase(new Date()),theme='',commits=[]}){
if(!['day','golden','overcast','night'].includes(scene))throw new Error('Unknown scene')
const bg='data:image/webp;base64,'+readFileSync(new URL('./scenes/'+scene+'.webp',import.meta.url)).toString('base64')
let seed=1234
const rnd=()=> (seed=seed*16807%2147483647)/2147483647
const array=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const rect=(x,y,w,h,c,s='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${s}/>`
const group=(at,s)=>`<g ${at}>${s}</g>`
function car(i){
 const cab=i===2,tail=i===0
 const edge=tail?19:0
 const width=cab?116:132
 const shell=cab?'M0 2H108L117 7L129 23V32H0Z':tail?'M132 2H21L13 7L0 23V32H132Z':'M0 2H132V32H0Z'
 return group(`transform="translate(${i*136} 0)"`,`
 <path d="${shell}" fill="#defcff" stroke="#23103f" stroke-width="2"/>
 ${rect(edge,3,width-edge,4,'#56eff2')}
 ${rect(edge,9,width-edge,14,'#151038')}
 ${rect(edge,24,width-edge,4,'#09acbe')}
 ${rect(edge,28,width-edge,3,'#194c85')}
 ${rect(29,0,67,3,'#493b72')}
 ${rect(24,33,22,4,'#15102b')}${rect(79,33,22,4,'#15102b')}
 ${array(6,j=>{let x=21+j*16;return (j===0||j===5)?rect(x,7,12,23,'#2676a3')+rect(x+2,10,8,10,'#a5fafd')+rect(x+5,7,2,23,'#11326d'):rect(x,11,13,9,'#ffedb9')+rect(x,11,13,2,'#ffc97c')+rect(x+5,16,3,4,j%2?'#ba739a':'#ffcf88')})}
 ${cab?'<path d="M115 9H118L126 21H115Z" fill="#28224e"/><rect x="122" y="24" width="7" height="4" fill="#fffabd"/><path d="M127 24L191 18V33L127 28Z" fill="url(#beam)"/>':rect(132,14,4,13,'#090620')}
 ${tail?'<path d="M16 9H13L4 21H16Z" fill="#28224e"/><rect x="2" y="24" width="9" height="4" fill="#ff3671"/>':''}`)
}
const train=array(3,car)
const star=(x,y,s,i)=>group(`transform="translate(${x} ${y}) scale(${s})"`,`<path class="blink" style="animation-delay:-${i*.39}s" fill="#fffcdc" d="M-2-12H2V-4H4V-2H11V2H4V4H2V12H-2V4H-4V2H-11V-2H-4V-4H-2Z"/>`)
const stars=[[393,68,1],[456,102,.5],[598,68,.75],[337,99,.45],[697,62,.82],[747,87,.53],[779,120,1],[822,91,.52],[820,249,1.15],[852,205,.71],[857,83,.61],[1014,67,1.1],[1067,121,.97],[1035,178,.56],[1139,234,.62],[975,249,.45],[789,166,.56],[391,291,.46],[291,297,.52]]
const reflections=[284,315,354,525,560,625,647,745,791,829,855,910,935,1007,1075]
const code=['#ff429a','#61fff8','#ffc260','#887bff','#8cfcff','#fb5fa6']
const lines=array(14,i=>{
 const x=1542+11*(i%4),y=321+i*13;let t='',count=1+Math.floor(3*rnd()),left=x;
 for(let j=0;j<count;j++){
 const l=Math.min(1782-left,23+Math.floor(rnd()*67))
 if(l>5)t+=rect(left,y,l,6,code[(j+i)%code.length])
 left+=l+6}
 return t
})
const terminal=`<g font-family="ui-monospace,Consolas,monospace" font-weight="bold" font-size="24">
<text x="1544" y="345" fill="#75fff3">$ projects</text>
<text x="1544" y="383" fill="#ffbc5f">PoultrySense</text>
<text x="1544" y="415" fill="#ec9df9">SmartHospital</text>
<text x="1544" y="447" fill="#7fdcff">EchoMap</text>
<text x="1544" y="481" fill="#75fff3">›</text>
${rect(1565,464,13,20,"#effcff",'class="cursor"')}</g>`

const {slides,keyframes}=monitor(terminal,commits)
const onlyNight=scene==='night'&&!cloudy
const aperture=`<clipPath id="outside"><path clip-rule="evenodd" d="M34 125L116 39H1103L1179 151V465L1133 618H530L517 592L493 608L438 578L394 576L342 590L323 617H228L194 549L145 510L34 498Z M130 134H728V266H130Z M270 36H280V138H270Z M618 36H627V138H618Z"/></clipPath>`
const mist=scene==='night'&&cloudy?`<g clip-path="url(#outside)"><rect width="1190" height="618" fill="url(#veil)"/></g>`:''
const fall=rain?array(3,k=>{
  const drops=array((rain*14+6)*(3-k),i=>{
    const x=Math.round(28+rnd()*1290), y=Math.round(rnd()*760)
    const length=Math.round((6+k*6)*(1+rnd())+(rain-1)*3)
    return `M${x} ${y}l-${Math.round(length*.18)} ${length}`
  })
  const secs=((1.55-k*.35)*(1.25-rain*.14)).toFixed(2)
  return `<g class="rain" style="animation-duration:${secs}s" stroke="#e4f8ff" stroke-width="${1.7+k*.65}" opacity="${[.40,.57,.76][k]}" fill="none"><path d="${drops}"/><path transform="translate(137 -760)" d="${drops}"/></g>`
}):''
const beads=rain?array(48,i=>{
 const x=Math.round(110+rnd()*1040),y=Math.round(55+rnd()*482)
 return `<path d="M${x} ${y}v${5+Math.floor(4*rnd())}" stroke="#e4f8ff" stroke-width="3" opacity=".56" class="bead" style="animation-delay:-${(rnd()*9).toFixed(1)}s"/>`
}):''
const weather=`<g clip-path="url(#outside)">
${fog?'<rect width="1200" height="630" fill="#c3d6f4" opacity=".26"/>':''}
${storm?'<rect width="1200" height="630" fill="#bfcaff" class="stormlight"/>':''}
${fall}${beads}
</g>`
const daytimeBirds=scene==='day'||scene==='golden'?`<g clip-path="url(#outside)"><g class="birds" fill="none" stroke="#38315d" stroke-width="3.5">${array(4,i=>`<path transform="translate(${i*45} ${[22,0,32,55][i]})" d="M0 0l8 1 5 5 5-5 8-1"/>`)}</g></g>`:''


return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1998 787" width="1998" height="787" role="img" aria-labelledby="title desc">
<title id="title">Alan Joyes · Kochi, Kerala · ${phase}</title>
<desc id="desc">${rain?"Rain falls outside. ":""}A train crosses the water outside a neon-lit coding studio. A cat sleeps by the window. ${theme?theme+' decorations. ':''}${onlyNight?lunar.name+'. ':''}${commits.length?'Recent public commits rotate on the monitor.':''}</desc>
<style>
@keyframes pass {from{transform:translateX(-450px)}to{transform:translateX(1240px)}}
@keyframes shine {0%,100%,40%{opacity:.12}58%{opacity:.95}73%{opacity:.1}}
@keyframes ripple {0%,100%{opacity:.05;transform:translateX(-3px)}48%{opacity:.83;transform:translateX(5px)}}
@keyframes rest {0%,100%,85%{opacity:0;transform:translate(0,0)}12%{opacity:.98}68%{opacity:.1;transform:translate(22px,-47px)}}
@keyframes curl {0%{opacity:0;transform:translate(-2px,1px)}35%{opacity:.52}100%{opacity:0;transform:translate(6px,-37px)}}
@keyframes neon {0%,100%,45%{opacity:.04}52%{opacity:.38}58%{opacity:.22}65%{opacity:.5}80%{opacity:.1}}
@keyframes scroll {to{transform:translateY(-182px)}}
${keyframes}
${seasonStyle}
@keyframes flash {0%,48%{opacity:1}50%,100%{opacity:0}}
@keyframes shoot {0%,75%,95%,100%{opacity:0}75%{transform:translate(0,0)}79%{opacity:1}92%,100%{opacity:0;transform:translate(-213px,98px)}}
.train{animation:pass 10.5s linear -4.2s infinite;transform:translateX(387px)}
.blink{animation:shine 4.3s ease-in-out infinite}
.drift{animation:ripple 2.8s ease-in-out infinite}
.zz{animation:rest 3.7s ease-out infinite;opacity:0}
.wisp{animation:curl 3.8s ease-out infinite;opacity:0}
.neon{animation:neon 7s ease-in-out infinite;opacity:.11}
.lines{animation:scroll 7s steps(14) infinite}
.cursor{animation:flash 1.1s steps(1) infinite}
.shoot{animation:shoot 9s linear infinite;opacity:0}
@keyframes rain{to{transform:translate(-137px,760px)}}
@keyframes bead{0%{opacity:0;transform:translateY(0)}15%,48%{opacity:.67;transform:translateY(6px)}80%,100%{opacity:0;transform:translateY(69px)}}
@keyframes stormlight{0%,68%,80%,100%{opacity:.015}73%{opacity:.20}}
@keyframes fly{0%{transform:translate(1210px,296px)}100%{transform:translate(-215px,189px)}}
.rain{animation:rain 1s linear infinite}
.bead{animation:bead 9s ease-in infinite}
.stormlight{animation:stormlight 13s infinite;opacity:.02}
.birds{animation:fly 28s linear -4s infinite}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs><clipPath id="crop"><rect width="1998" height="787" rx="34"/></clipPath>
<clipPath id="rail"><path d="M55 418H125L108 462H59Z M135 418H190L169 466H116Z M204 418H1182V466H180Z"/></clipPath>
<clipPath id="screen"><rect x="1537" y="319" width="254" height="178"/></clipPath>
<linearGradient id="beam"><stop stop-color="#ffffab" stop-opacity=".83"/><stop offset="1" stop-color="#fff6b3" stop-opacity="0"/></linearGradient>
<linearGradient id="streak"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#ff8bfa" stop-opacity="0"/></linearGradient>
${aperture}<linearGradient id="veil" x2="0" y2="1"><stop stop-color="#14152b" stop-opacity=".99"/><stop offset=".33" stop-color="#222344" stop-opacity=".96"/><stop offset=".67" stop-color="#273054" stop-opacity=".45"/><stop offset="1" stop-color="#273054" stop-opacity=".28"/></linearGradient></defs><g clip-path="url(#crop)">
<image width="1998" height="787" xlink:href="${bg}"/>
<rect x="138" y="141" width="583" height="118" fill="none" rx="6" stroke="#fffbff" stroke-width="5" class="neon"/>
${scene==='night'?moon(lunar,936,141,55,true):''}${mist}${daytimeBirds}${festival(theme,scene==='night')}
<g opacity="${onlyNight?1:0}"><path class="shoot" fill="url(#streak)" d="M1038 63L1125 22L1042 66Z"/>
${stars.map(([x,y,s],i)=>star(x,y,s,i)).join('')}
</g><g clip-path="url(#rail)"><g transform="translate(0 421)"><g class="train">${train}</g></g></g>
<path d="M52 458H1183" stroke="${scene==='night'?'#281431':'#354066'}" stroke-width="3"/>
${array(43,i=>rect(reflections[i%reflections.length]-10+Math.round(13*rnd()),536+Math.round(69*rnd()),5+Math.round(17*rnd()),3,(scene==='night'?['#fff9b2','#74f6ff','#ff9bce']:['#fff6e9','#d7edff','#f8eefc'])[i%3],`class="drift" style="animation-delay:-${(3*rnd()).toFixed(1)}s"`))}
${weather}<g clip-path="url(#screen)">${rect(1537,319,254,178,'#14104c')}
<g class="lines">${lines}<g transform="translate(0 182)">${lines}</g></g>
${slides}</g>
${array(3,i=>`<text class="zz" style="animation-delay:-${i*1.23}s" x="531" y="593" font-family="monospace" font-size="${i==1?26:32}" font-weight="bold" fill="#ffeec7">z</text>`)}
${array(2,i=>`<path class="wisp" style="animation-delay:-${i*1.9}s" d="M1372 523q-9-10 2-18t-2-20q-9-7 4-15" stroke="#fff1c7" stroke-width="5" fill="none"/>`)}
</g></svg>`

}
