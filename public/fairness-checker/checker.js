const $=id=>document.getElementById(id), api='https://gvpyknochnntoqsetomk.supabase.co/functions/v1/fairness-checker'
const sample={"crewScores":[{"crewMemberId":"0","crewName":"James","score":73,"fairnessDebt":2.7,"totalWatches":5,"fridayCount":2,"weekendCount":1,"holidayCount":0,"christmasCount":0,"consecutiveDutyRisk":1,"weightedLoad":6},{"crewMemberId":"1","crewName":"Sarah","score":81,"fairnessDebt":1.7,"totalWatches":4,"fridayCount":0,"weekendCount":2,"holidayCount":0,"christmasCount":0,"consecutiveDutyRisk":1,"weightedLoad":5},{"crewMemberId":"2","crewName":"Oliver","score":100,"fairnessDebt":0,"totalWatches":1,"fridayCount":0,"weekendCount":0,"holidayCount":0,"christmasCount":0,"consecutiveDutyRisk":0,"weightedLoad":1},{"crewMemberId":"3","crewName":"Emma","score":98,"fairnessDebt":0.2,"totalWatches":3,"fridayCount":0,"weekendCount":1,"holidayCount":0,"christmasCount":0,"consecutiveDutyRisk":0,"weightedLoad":3.5},{"crewMemberId":"4","crewName":"Ben","score":100,"fairnessDebt":0,"totalWatches":1,"fridayCount":0,"weekendCount":0,"holidayCount":0,"christmasCount":0,"consecutiveDutyRisk":0,"weightedLoad":1}],"scheduleFairnessScore":83,"averageCrewFairnessScore":90,"highestFairnessDebt":2.7,"lowestFairnessScore":73,"rotationStabilityScore":84,"mostDueToServe":{"crewMemberId":"2","crewName":"Oliver","score":100,"fairnessDebt":0,"totalWatches":1,"fridayCount":0,"weekendCount":0,"holidayCount":0,"christmasCount":0,"consecutiveDutyRisk":0,"weightedLoad":1}}
let files=[],id,report,timer
function message(s){clearTimeout(timer);$('msg').textContent=s;timer=setTimeout(()=>$('msg').textContent='',6500)}
function show(id){for(const x of ['home','review','result'])$(x).hidden=x!==id;scrollTo(0,0)}
function el(tag,parent,str=''){const x=document.createElement(tag);x.textContent=str;parent.append(x);return x}
async function request(action,data,btn,done){
 btn.disabled=true
 const old=btn.textContent
 btn.textContent=action==='scan'?'Reading watches…':'Working…'
 try{
 const res=await fetch(api+'?action='+action,{method:'POST',body:data instanceof FormData?data:JSON.stringify(data)})
 const obj=await res.json()
 if(!res.ok)throw Error(obj.error||'Please try again.')
 done(obj)
 }catch(e){if(action==='send')$('status').textContent=e.message;else message(e.message)}
 finally{btn.disabled=false;btn.textContent=old}
}
function row(m={}){
 const box=el('fieldset',$('rows'))
 const name=el('input',el('label',box,'Crew name'))
 name.required=true;name.maxLength=80;name.value=m.name||''
 const dates=el('textarea',el('label',box,'Watch dates'))
 dates.placeholder='2026-12-01, 2026-12-08';dates.value=Array.isArray(m.dates)?m.dates.join(', '):''
 const remove=el('button',box,'Remove');remove.type='button';remove.onclick=()=>box.remove()
}
function review(b){
 id=b.id;$('rows').replaceChildren();$('vessel').value=b.vessel||'';$('notes').textContent=b.notes||''
 b.crew.forEach(row);show('review');track('FairnessReviewed')
}
$('add').onclick=()=>row()
$('manual').onclick=()=>review({crew:[{},{}]})
$('photo').onclick=()=>$('cam').click()
$('upload').onclick=()=>$('pick').click()
function list(){
 $('files').replaceChildren()
 files.forEach((f,i)=>el('button',$('files'),f.name+' ×').onclick=()=>{files.splice(i,1);list()})
 $('scan').hidden=!files.length
}
for(const x of ['cam','pick'])$(x).onchange=e=>{
 const next=files.concat([...e.target.files]);e.target.value=''
 if(next.some(f=>f.size>5*1024*1024)||next.length>5||next.some(f=>f.type==='application/pdf'&&next.length>1)||next.reduce((n,f)=>n+f.size,0)>12582912)return message('Choose up to five images or one PDF, 5 MB each, under 12 MB total.')
 files=next;list()
}
$('scan').onclick=()=>{
 const form=new FormData();files.forEach(f=>form.append('file',f))
 request('scan',form,$('scan'),review)
}
$('edit').onsubmit=e=>{
 e.preventDefault()
 const crew=[...$('rows').children].map(box=>({name:box.querySelector('input').value.trim(),dates:box.querySelector('textarea').value.split(/[,\s]+/).filter(Boolean)}))
 if(crew.length<2)return message('Include at least two eligible crew.')
 request('score',{crew,id,vessel:$('vessel').value},e.submitter,b=>{id=b.id;render(b.report);track("FairnessScored")})
}
const modes=['The Roast','Crew Awards','Investigation','The Mix']
function render(r){
 report=r
 const a=[...r.crewScores].sort((x,y)=>y.weightedLoad-x.weightedLoad)
 const top=a[0],low=a.at(-1),count=a.reduce((s,m)=>s+m.totalWatches,0)
 const score=r.scheduleFairnessScore
 $('boat').textContent=r===sample?'SAMPLE · M/Y EXAMPLE · 1–14 DEC 2026':$('vessel').value||'WATCH SCHEDULE'
 $('dial').textContent=score;el('span',$('dial'),'/ 100');$('dial').style.setProperty('--arc',score+'%')
 $('headline').textContent=score>=95?'Someone buy the Chief a coffee.':score>=80?'Nearly shipshape.':'Worth a chat in the crew mess.'
 $('metrics').textContent=count+' watches · '+a.length+' crew · Rotation stability '+r.rotationStabilityScore+'/100 · Average crew score '+r.averageCrewFairnessScore+'/100'
 $('stats').replaceChildren()
 for(const m of a){
 const tr=el('tr',$('stats'))
 for(const val of [m.crewName,m.totalWatches,m.weekendCount,m.weightedLoad,m.score])el('td',tr,val)
 }
 const leaders=(key,v=Math.max(...a.map(m=>m[key])))=>a.filter(m=>m[key]===v).map(m=>m.crewName).join(', ')
 const heavy=leaders('weightedLoad'),light=leaders('weightedLoad',low.weightedLoad)
 const weekend=Math.max(...a.map(m=>m.weekendCount)),pairs=Math.max(...a.map(m=>m.consecutiveDutyRisk))
 const fact=heavy+' — '+top.weightedLoad+ ' weighted points, '+top.fairnessDebt+' above the crew average.'
 const rest=pairs?leaders('consecutiveDutyRisk')+' — '+pairs+(pairs===1?' pair of consecutive watch days.':' pairs of consecutive watch days.')+' Try spacing those duties out.':'No back-to-back days. A win for the crew.'
 const sat=weekend?leaders('weekendCount')+' — '+weekend+(weekend===1?' weekend duty':' weekend duties')+', the highest count onboard.':'No ordinary weekend duties in this sample.'
 const equal=top.weightedLoad===low.weightedLoad
 const advice=equal?'Everyone has the same weighted load.': 'Check whether '+light+' ('+low.weightedLoad+' points) could take a future watch for '+heavy+' without creating consecutive watches.'
 function view(i){
 ;[...$('tabs').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 const story=$('story');story.replaceChildren();el('h2',story,modes[i])
 function card(title,body){const c=el('article',story);el('h3',c,title);el('p',c,body)}
 if(i===0){
 card(equal?'The roast has been cancelled.':'Did someone move into the bridge?',equal?advice:fact+' At this rate the bridge needs a forwarding address.')
 card(weekend?'Saturday called. It misses you.':'The weekend is safe.',sat)
 if(!equal)card('Meanwhile, '+light+'…','The lightest load at '+low.weightedLoad+' points. If there’s a secret to this, the crew mess would like a tutorial.')
 card('A quiet word with the calendar',rest)
 }else if(i===1){
 card(equal?'🏆 Shared honours':'🏋 The Heavy Lifter',equal?advice:fact)
 if(weekend)card('📅 Weekend Warrior',sat)
 if(!equal)card('🍹 Best Shore Leave Potential',light+' — lowest weighted load at '+low.weightedLoad+'.')
 card(pairs?'⏱ Due a breather':'⏱ Best spacing',rest)
 }else if(i===2){
 card('01 / Workload',fact+' The gap from highest to lowest is '+(top.weightedLoad-low.weightedLoad).toFixed(2)+' points.')
 card('02 / Weekends',sat)
 const special=a.filter(m=>m.fridayCount||m.christmasCount)
 if(special.length)card('The dates that cost extra',special.map(m=>m.crewName+' — Fridays '+m.fridayCount+', festive duties '+m.christmasCount).join(' · '))
 card('03 / Recovery',rest)
 card('04 / Next rotation',advice)
 }else{
 card(equal?'An even split. The Chief can relax.':'Who needs a break?',fact+' '+rest)
 card('The weekend awards',sat+(weekend?' First dibs on the next Saturday ashore?':''))
 card('Over to the Chief',advice)
 }
 }
 $('tabs').replaceChildren();modes.forEach((s,i)=>el('button',$('tabs'),s).onclick=()=>view(i));view(3)
 $('preview').textContent='Fairness '+score+'/100 · Stability '+r.rotationStabilityScore+'/100 · '+a.length+' crew · '+Math.min(...a.map(m=>m.totalWatches))+'–'+Math.max(...a.map(m=>m.totalWatches))+' watches per person · Peak excess '+r.highestFairnessDebt+' points.'
 $('tell').textContent=r===sample?'Check my own schedule →':'Send anonymously to the C/O →'
 show('result')
}
$('demo').onclick=()=>render(sample)
$('tell').onclick=()=>{if(report===sample)return show('home');$('modal').showModal();$('address').focus()}
$('cancel').onclick=()=>$('modal').close()
$('mail').onsubmit=e=>{
 e.preventDefault();$('status').textContent=''
 request('send',{id,email:$('address').value.trim()},$('send'),()=>{
 $('modal').close();track('FairnessEmailRequested');$('tell').disabled=true;$('tell').textContent='Request accepted ✓'
 })
}
$('share').onclick=async()=>{
 const text='WatchSchedule · '+$('paper').innerText+'\nhttps://watchschedule.com/fairness-checker'
 try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);message('Report copied')}}catch(e){if(e.name!=='AbortError')message('Try Print / Save PDF instead.')}
}
if(location.hash.startsWith('#stop=')){
 $('home').replaceChildren()
 const btn=el('button',$('home'),'Stop future fairness emails')
 btn.onclick=async()=>{const r=await fetch(api+'?stop='+encodeURIComponent(location.hash.slice(6)),{method:'POST'});btn.textContent=await r.text()}
}
function track(event){
 if(!document.cookie.split('; ').includes('ws_marketing=allow')||location.hash)return
 const f=el('iframe',document.body)
 f.hidden=true;f.referrerPolicy='no-referrer';f.src='/fairness-checker/event.html#'+event
 setTimeout(()=>f.remove(),20000)
}
track('PageView')
