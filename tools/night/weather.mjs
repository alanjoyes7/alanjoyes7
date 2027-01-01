
const forecast='https://api.open-meteo.com/v1/forecast?latitude=9.97&longitude=76.28&current=weather_code,is_day,precipitation,cloud_cover&daily=sunrise,sunset&timezone=Asia%2FKolkata&forecast_days=1'
const ist=330*60000
const localMinutes=s=>Number(s?.slice(11,13))*60+Number(s?.slice(14,16))
export function choose(now,data){
  const local=new Date(now.getTime()+ist).toISOString()
  const minutes=localMinutes(local)
  const current=data?.current
  const age=Math.abs(now.getTime()-Date.parse(current?.time+'+05:30'))/60000
  const ok=Number.isFinite(age)&&age<90&&Number.isInteger(current?.weather_code)
  const today=data?.daily?.time?.[0]===local.slice(0,10)
  const sunrise=today?localMinutes(data.daily.sunrise?.[0]):NaN
  const sunset=today?localMinutes(data.daily.sunset?.[0]):NaN
  const rise=Number.isFinite(sunrise)?sunrise:375
  const set=Number.isFinite(sunset)?sunset:1110
  const day=minutes>=rise&&minutes<set
  const golden=day&&(minutes<rise+70||minutes>=set-70)
  const code=ok?current.weather_code:0
  const storm=code>=95
  const wet=storm||[51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)||(ok&&current.precipitation>0)
  const fog=code===45||code===48
  const cloudy=wet||fog||code===3||(ok&&current.cloud_cover>=80)
  const rain=!wet?0:storm||[65,67,82].includes(code)?3:[51,53,56].includes(code)?1:2
  const scene=!day?'night':cloudy?'overcast':golden?'golden':'day'
  const phase=day?minutes<720?'morning':golden?'evening':'afternoon':'night'
  return {scene,rain,cloudy,fog,storm,phase,ok}
}
export async function conditions(){
  for (let i=0;i<3;i++){
    try{
      const result=await fetch(forecast,{signal:AbortSignal.timeout(12000)})
      if(!result.ok)throw new Error('HTTP '+result.status)
      const state=choose(new Date(),await result.json())
      if (state.ok)return state
      throw new Error('No recent observation')
    }catch(err){
      console.warn('Kochi forecast request',i+1,err.message)
      if(i<2)await new Promise(resolve=>setTimeout(resolve,1500*(i+1)))
    }
  }
  console.log('::warning::Weather unavailable. Rendering the time of day in Kerala without rain effects.')
  return choose(new Date())
}

