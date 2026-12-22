const $=id=>document.getElementById(id), api='https://gvpyknochnntoqsetomk.supabase.co/functions/v1/fairness-checker'
let files=[],id,timer
function message(s){clearTimeout(timer);$('msg').textContent=s;timer=setTimeout(()=>$('msg').textContent='',6500)}
function show(id){for(const x of ['home','review','result'])$(x).hidden=x!==id;$('restart').hidden=id==='home';$('back').textContent=id==='result'?'← Edit schedule':'← Back to upload'
 document.querySelectorAll('.steps span').forEach((x,i)=>x.style.color=i===['home','review','result'].indexOf(id)?'#fff':'#a0acba')
 scrollTo({top:0,behavior:'instant'})}
function el(tag,parent,str=''){const x=document.createElement(tag);x.textContent=str;parent.append(x);return x}
$('back').onclick=()=>{if(!$('result').hidden)id=undefined;show($('result').hidden?'home':'review')}
async function request(action,data,btn,done){
 const locks=[...document.querySelectorAll('main button,#review button,#review input,#back')].filter(x=>!x.disabled)
 locks.forEach(x=>x.disabled=true)
 $('panel').classList.toggle('busy',action==='scan')
 btn.disabled=true
 const old=btn.textContent
 btn.textContent=action==='scan'?'Reading watches…':'Working…'
 try{
 const res=await fetch(api+'?action='+action,{method:'POST',body:data instanceof FormData?data:JSON.stringify(data)})
 const obj=await res.json()
 if(!res.ok)throw Error(obj.error||'Please try again.')
 done(obj)
 }catch(e){track(({send:'FairnessEmailFailed',scan:'FairnessScanFailed',score:'FairnessScoreFailed'})[action]);if(action==='send')$('status').textContent=e.message;else message(e.message)}
 finally{locks.forEach(x=>x.disabled=false);$("panel").classList.remove("busy");btn.disabled=false;btn.textContent=old}
}
let crew=[],month,selection,mode,serial
const colours=['#edc58a','#9ed9ce','#b4cafa','#e3b4d1','#bfdb9f','#a2daed','#d2bef6']
const tint=(node,m)=>node.style.setProperty('--tint',colours[m.key%colours.length])
const first=m=>m.name.split(/\s+/)[0]
function draw(){
 const year=month.getUTCFullYear(), index=month.getUTCMonth()
 const grid=$('calendar')
 grid.replaceChildren()
 $('month').textContent=month.toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})
 $('roster').textContent='Crew · '+crew.length
 for(const label of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])el('strong',grid,label)
 const offset=(month.getUTCDay()+6)%7
 const length=new Date(Date.UTC(year,index+1,0)).getUTCDate()
 for(let slot=0;slot<Math.ceil((offset+length)/7)*7;slot++){
 const cell=el('div',grid),d=slot-offset+1
 if(d<1||d>length)continue
 const date=new Date(Date.UTC(year,index,d)).toISOString().slice(0,10)
 if(slot%7>=5)cell.className='weekend'
 const day=el('button',cell,d)
 day.className='day';day.setAttribute('aria-label','Add watch '+date)
 day.onclick=()=>choose(date)
 for(const m of crew)m.dates.forEach((value,i)=>{
 if(value!==date)return
 const name=crew.some(other=>other!==m&&first(other)===first(m))?m.name:first(m)
 const w=el('button',cell,name)
 w.className='watch';tint(w,m);w.title=m.name
 w.setAttribute('aria-label',m.name+' on '+date)
 w.onclick=()=>choose(date,m,i)
 })
 }
}
function shift(by){month.setUTCMonth(month.getUTCMonth()+by);draw()}
$('prev').onclick=()=>shift(-1)
$('next').onclick=()=>shift(1)
$('roster').onclick=()=>choose()
function choose(date,member,i){
 mode=date?'assign':'crew';selection={date,member,i}
 $('when').textContent=date?new Date(date).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',timeZone:'UTC'}):'Crew'
 $('question').textContent=member?'Replace '+member.name+' for this watch':date?'Who’s on watch?':'Edit names or add crew with no watches.'
 $('unassign').hidden=!member
 $('newperson').reset()
 $('newperson').querySelector('button').textContent=date?'Add & assign':'Add'
 $('warning').textContent=''
 people()
 $('chooser').showModal()
 if(!crew.length)$('newperson').querySelector('input').focus()
}
function assign(person){
 const {member,i,date}=selection
 if(member!==person){
 if(member)member.dates.splice(i,1)
 if(person)person.dates.push(date)
 }
 $('chooser').close();draw()
}
function people(){
 const list=$('people');list.replaceChildren()
 for(const m of crew){
 if(mode==='assign'){
 const pick=el('button',list,m.name+(selection.member===m?'  ✓':''))
 tint(pick,m);pick.setAttribute('aria-pressed',String(selection.member===m))
 pick.onclick=()=>assign(m)
 }else{
 const row=el('div',list);row.className='person'
 const input=el('input',row);input.value=m.name;input.maxLength=80;input.setAttribute('aria-label','Crew name')
 input.onchange=()=>{
 const name=input.value.trim()
 if(!name||crew.some(x=>x!==m&&x.name.toLowerCase()===name.toLowerCase())){
 input.value=m.name;$('warning').textContent='Use a unique name.';return
 }
 m.name=name;draw();$('warning').textContent=''
 }
 if(!m.dates.length){
 const remove=el('button',row,'Remove')
 remove.onclick=()=>{crew.splice(crew.indexOf(m),1);people();draw()}
 }else el('span',row,m.dates.length+' assigned')
 }
 }
}
$('done').onclick=()=>$('chooser').close()
$('unassign').onclick=()=>assign(null)
$('newperson').onsubmit=e=>{
 e.preventDefault()
 const input=e.currentTarget.querySelector('input'),name=input.value.trim()
 if(!name||crew.some(x=>x.name.toLowerCase()===name.toLowerCase())){$('warning').textContent='Use a unique name.';return}
 const m={name,dates:[],key:serial++};crew.push(m)
 if(mode==='assign')return assign(m)
 input.value='';$('warning').textContent='';people();draw();input.focus()
}
function review(b){
 id=b.id;$('vessel').value=b.vessel||''
 crew=b.crew.map((m,key)=>({key,name:String(m.name||'').trim()||'Crew '+(key+1),dates:Array.isArray(m.dates)?m.dates.map(String):[]}))
 serial=crew.length
 const dates=crew.flatMap(m=>m.dates).sort()
 if(dates.some(d=>!/^\d{4}-\d\d-\d\d$/.test(d)||!Number.isFinite(Date.parse(d))||!new Date(d).toISOString().startsWith(d)))return message('Some dates could not be read. Try a clearer schedule or enter manually.')
 const now=new Date()
 const thisMonth=new Date(Date.UTC(now.getFullYear(),now.getMonth(),1))
 const current=thisMonth.toISOString().slice(0,7)
 const months=dates.map(d=>d.slice(0,7))
 month=!months.length||months.includes(current)?thisMonth:new Date(months[0]+'-01T00:00:00Z')
 draw();show('review');track('FairnessReviewed')
}
$('manual').onclick=()=>{track('FairnessStarted');track('FairnessManual');review({crew:[]})}
$('photo').onclick=()=>{track('FairnessStarted');track('FairnessPhoto');$('cam').click()}
$('upload').onclick=()=>{track('FairnessStarted');track('FairnessUpload');$('pick').click()}
function list(){
 $('files').replaceChildren()
 files.forEach((f,i)=>el('button',$('files'),f.name+' ×').onclick=()=>{files.splice(i,1);list()})
 $('scan').hidden=!files.length
}
for(const x of ['cam','pick'])$(x).onchange=e=>{selectFiles([...e.target.files]);e.target.value=''}
const panel=$('panel')
panel.ondragover=e=>{e.preventDefault();panel.classList.add('over')}
panel.ondragleave=()=>panel.classList.remove('over')
panel.ondrop=e=>{e.preventDefault();panel.classList.remove('over');if(!$('upload').disabled)selectFiles([...e.dataTransfer.files])}
function selectFiles(picked){
 if(!picked.length)return
 track('FairnessStarted')
 const rejectFile=s=>{track('FairnessFileRejected');message(s)}
 if(picked.some(f=>!['image/png','image/jpeg','image/webp','application/pdf'].includes(f.type)))return rejectFile('Please use a JPG, PNG, WebP or PDF. For HEIC, try a screenshot.')
 const next=files.concat(picked)
 if(next.some(f=>f.size>5*1024*1024)||next.length>5||next.some(f=>f.type==='application/pdf'&&next.length>1)||next.reduce((n,f)=>n+f.size,0)>12582912)return rejectFile('Choose up to five images or one PDF, 5 MB each, under 12 MB total.')
 track('FairnessFileSelected');files=next;list();if(files.length)$('scan').scrollIntoView({block:'nearest'})
}
$('scan').onclick=()=>{
 const form=new FormData();files.forEach(f=>form.append('file',f))
 track('FairnessScanStarted');request('scan',form,$('scan'),review)
}
$('edit').onsubmit=e=>{
 e.preventDefault()
 track('FairnessScoreStarted');if(crew.length<2){track('FairnessScoreFailed');return message('Include at least two eligible crew.')}
 request('score',{crew:crew.map(({name,dates})=>({name,dates})),id,vessel:$('vessel').value},e.submitter||$('edit').querySelector('.gold'),b=>{id=b.id;render(b.report);track("FairnessScored")})
}
const modes=['The Roast','Crew Awards','Investigation','The Mix']
function emblem(parent,key){
 const shapes={
 flame:'M12 22C3 22 2 13 7 8q0 4 3 4Q8 6 14 2c0 6 7 7 6 13q-1 7-8 7ZM10 21q-2-3 3-7 3 4 1 7',
 cup:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v6m-5 0h10',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6M7 12V9m3 3V6m3 6v-2',
 mix:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 calendar:'M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4M7 14h2m3 0h2m3 0h1M7 17h2',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l4 2',
 helm:'M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM2 12h20M12 2v20M5 5l14 14M5 19 19 5'
 }
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path')
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v)
 path.setAttribute('d',shapes[key]);svg.append(path);parent.prepend(svg)
}
let shareText=''
function render(r){
 $('tell').disabled=false;$('status').textContent='';$('address').value=''
 const a=[...r.crewScores].sort((x,y)=>x.score-y.score||y.totalWatches-x.totalWatches)
 const rank=m=>'#'+(1+a.findIndex(x=>x.score===m.score))
 const top=a[0],low=a.at(-1),count=a.reduce((s,m)=>s+m.totalWatches,0)
 const score=r.scheduleFairnessScore
 $('boat').textContent=$('vessel').value||'WATCH SCHEDULE'
 $('dial').textContent=score;el('span',$('dial'),'/ 100');$('dial').style.setProperty('--arc',score+'%')
 $('headline').textContent=score>=95?'Someone buy the Chief a coffee.':score>=80?'Nearly shipshape.':'Worth a chat in the crew mess.'
 $('metrics').textContent=count+' watches · '+a.length+' crew'
 $('breakdown').replaceChildren()
 for(const [title,value] of [['Rotation stability',r.rotationStabilityScore],['Average crew score',r.averageCrewFairnessScore]]){
 const axis=el('div',$('breakdown'),title)
 const valueNode=el('b',axis,value);el('span',valueNode,'/100')
 }
 $('stats').replaceChildren()
 for(const m of a){
 const tr=el('tr',$('stats'))
 for(const val of [m.crewName,m.totalWatches,m.weekendCount,rank(m),m.score])el('td',tr,val)
 }
 const leaders=(key,v=Math.max(...a.map(m=>m[key])))=>a.filter(m=>m[key]===v).map(m=>m.crewName).join(', ')
 const high=a.filter(m=>m.heaviest),least=a.filter(m=>m.lightest)
 const named=list=>list.map(m=>m.crewName).join(', ')
 const heavy=named(high.length?high:[top]),light=named(least.length?least:[low])
 const scores=list=>list.map(m=>m.crewName+' '+m.score+'/100').join(' · ')
 const equal=high.length?high.length===a.length:top.score===low.score
 const weekend=Math.max(...a.map(m=>m.weekendCount)),pairs=Math.max(...a.map(m=>m.consecutiveDutyRisk))
 const fact=equal?'Everyone shares the same workload.':heavy+' — '+(high.length>1?'the heaviest workloads on the rota. Fairness scores: '+scores(high):'the heaviest workload on the rota. Fairness score: '+(high[0]||top).score+'/100.')
 const rest=pairs?leaders('consecutiveDutyRisk')+' — '+pairs+(pairs===1?' pair of consecutive watch days.':' pairs of consecutive watch days.')+' Try spacing those duties out.':'No back-to-back days. A win for the crew.'
 const sat=weekend?leaders('weekendCount')+' — '+weekend+(weekend===1?' weekend duty':' weekend duties')+', the highest count onboard.':'No ordinary weekend duties on this schedule.'
 const advice=equal?'Everyone has the same workload.':'Check whether '+light+' could take a future watch for '+heavy+' without creating consecutive watches.'
 function view(i){
 ;[...$('tabs').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 const lines=['WatchSchedule · '+$('boat').textContent,'Fairness score '+score+'/100',$('metrics').textContent,'Rotation stability '+r.rotationStabilityScore+'/100 · Average crew score '+r.averageCrewFairnessScore+'/100','',modes[i]]
 const story=$('story');story.replaceChildren();story.className=['roast','awards','inquiry','mix'][i];el('h2',story,modes[i])
 function card(title,body){
 lines.push('',title,body)
 const c=el('article',story),n=story.children.length-2
 const subject=title.includes('Weekend Warrior')?leaders('weekendCount'):title.includes('Shore Leave')?light:title.includes('Heavy Lifter')?heavy:title.includes('breather')?leaders('consecutiveDutyRisk'):''
 const names=[heavy,light,leaders('weekendCount'),leaders('consecutiveDutyRisk')]
 if(i===3&&n===0){
 c.className='lead'
 const figure=el('div',c,top.score+'/100')
 figure.className='figure';el('span',figure,' lowest crew fairness score')
 }else{
 const mark=el('div',c);mark.className='mark';mark.setAttribute('aria-hidden','true')
 if(i===2){
 const num=title.match(/^(\d+) \/ /)
 mark.textContent=num?num[1]:'+';title=title.replace(/^\d+ \/ /,'')
 }else{
 const symbol=i===1?(title.includes('Weekend')?'calendar':title.includes('Shore')?'sun':title.startsWith('⏱')?'clock':'cup'):i===3?(n===1?'calendar':'helm'):['flame','calendar','sun','clock'][n]
 emblem(mark,symbol)
 }
 }
 if(i===1)title=title.slice(title.indexOf(' ')+1)
 el('h3',c,title)
 if(i===1&&subject){
 el('strong',c,subject).className='winner'
 if(body.startsWith(subject+' — '))body=body.slice(subject.length+3)
 }
 const p=el('p',c)
 const prefix=names.find(name=>body.startsWith(name+' — '))
 if(prefix){el('strong',p,prefix);p.append(body.slice(prefix.length))}else p.textContent=body
 if(i===2&&n===0){
 const chart=el('div',c);chart.className='chart';chart.setAttribute('aria-label','Individual fairness scores out of 100')
 for(const m of a){
 const line=el('div',chart)
 el('span',line,m.crewName)
 const bar=el('i',line)
 bar.style.setProperty('--width',m.score+'%')
 bar.style.setProperty('--fill',m.score<r.averageCrewFairnessScore?'#edc583':'#90cec5')
 el('b',line,m.score+'/100')
 }
 }
 }
 if(i===0){
 card(equal?'The roast has been cancelled.':'Did someone move into the bridge?',equal?advice:fact+' At this rate the bridge needs a forwarding address.')
 card(weekend?'Saturday called. It misses you.':'The weekend is safe.',sat)
 if(!equal)card('Meanwhile, '+light+'…','The lightest workload on the rota. If there’s a secret to this, the crew mess would like a tutorial.')
 card('A quiet word with the calendar',rest)
 }else if(i===1){
 card(equal?'🏆 Shared honours':'🏋 The Heavy Lifter',equal?advice:fact)
 if(weekend)card('📅 Weekend Warrior',sat)
 if(!equal)card('🍹 Best Shore Leave Potential',light+' — Lightest workload on the rota.')
 card(pairs?'⏱ Due a breather':'⏱ Best spacing',rest)
 }else if(i===2){
 card('01 / Workload',fact+' Crew fairness scores range from '+top.score+'/100 to '+low.score+'/100.')
 card('02 / Weekends',sat)
 const special=a.filter(m=>m.fridayCount||m.christmasCount)
 if(special.length)card('The dates that cost extra',special.map(m=>m.crewName+' — Fridays '+m.fridayCount+', festive duties '+m.christmasCount).join(' · '))
 card('03 / Recovery',rest)
 card('04 / Next rotation',advice)
 }else{
 card(equal?'An even split. The Chief can relax.':'Who needs a break?',leaders('score',top.score)+' — '+(top.score===low.score?'everyone has the same fairness score.':'lowest fairness score on the rota.')+' '+rest)
 card('The weekend awards',sat+(weekend?' First dibs on the next Saturday ashore?':''))
 card('Over to the Chief',advice)
 }
 lines.push('','Crew · Watches · Wknd · Place · Score',...a.map(m=>[m.crewName,m.totalWatches,m.weekendCount,rank(m),m.score].join(' · ')),'','Assumes equal eligibility. Leave, rank, shift length and past rotations may change the picture.','https://watchschedule.com/fairness-checker')
 shareText=lines.join('\n')
 }
 $('tabs').replaceChildren();modes.forEach((s,i)=>{const b=el('button',$('tabs'),s);emblem(b,['flame','cup','search','mix'][i]);b.onclick=()=>view(i)});view(1)
 $('preview').textContent='Fairness '+score+'/100 · Stability '+r.rotationStabilityScore+'/100 · '+a.length+' crew · '+Math.min(...a.map(m=>m.totalWatches))+'–'+Math.max(...a.map(m=>m.totalWatches))+' watches per person.'
 $('tell').textContent='Send anonymously to the C/O →'
 show('result')
}
$('tell').onclick=()=>{track('FairnessEmailOpened');$('modal').showModal();$('address').focus()}
$('cancel').onclick=()=>{track('FairnessEmailClosed');$('modal').close()}
$('mail').onsubmit=e=>{
 e.preventDefault();$('status').textContent=''
 track('FairnessEmailEntered');track('FairnessEmailSubmitted')
 let attribution;try{attribution=funnel()}catch{}
 request('send',{id,funnel:attribution,email:$('address').value.trim()},$('send'),()=>{
 $('modal').close();track('FairnessEmailRequested');$('tell').disabled=true;$('tell').textContent='Request accepted ✓'
 })
}
$('share').onclick=async()=>{
 const text=shareText
 try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);message('Report copied')}track('FairnessShare')}catch(e){if(e.name!=='AbortError')message('Try Print / Save PDF instead.')}
}
if(location.hash.startsWith('#stop=')){
 $('home').replaceChildren()
 const btn=el('button',$('home'),'Stop future fairness emails')
 btn.onclick=async()=>{const r=await fetch(api+'?stop='+encodeURIComponent(location.hash.slice(6)),{method:'POST'});btn.textContent=await r.text()}
}
// One random visit per page load. Only allowlisted labels enter the funnel.
const counted=new Set()
let visit
const consentChoice=()=>document.cookie.split('; ').find(c=>c.startsWith('ws_marketing='))?.split('=')[1]
function funnel(){
 if(location.hash||!['watchschedule.com','www.watchschedule.com'].includes(location.hostname)||consentChoice()!=='allow')return
 const q=new URLSearchParams(location.search)
 const paid=q.get('utm_campaign')==='crew_fairness'&&q.get('utm_medium')==='paid_social'
 const creative=paid?(q.get('utm_content')||'').match(/^WS-(?:0[1-9]|1[0-3])(?=-|$)/)?.[0]||'other':'unattributed'
 const src=(q.get('utm_source')||'').toLowerCase()
 visit ||= crypto.randomUUID()
 return {allowed:true,visit,creative,source:paid&&/^(fb|ig|msg|an|threads|facebook|instagram)$/.test(src)?src:'unknown'}
}
function track(event){
 try{
 const context=funnel()
 if(!context||counted.has(event))return
 counted.add(event)
 fetch(api+'?action=funnel',{method:'POST',body:JSON.stringify({...context,step:event}),keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{})
 const f=el('iframe',document.body)
 f.hidden=true;f.referrerPolicy='no-referrer';f.src='/fairness-checker/event.html?v=10#'+event
 setTimeout(()=>f.remove(),20000)
 }catch{/* Measurement must never prevent the checker working. */}
}
if(!location.hash){
 const box=$('consentBox')
 const chooseCookies=allow=>{
 const suffix='; Path=/; Secure; SameSite=Lax'
 document.cookie='ws_marketing='+(allow?'allow':'deny')+'; Max-Age=15552000'+suffix+'; Domain=watchschedule.com'
 box.hidden=true
 if(allow)track('PageView')
 else{
 document.querySelectorAll('iframe[src^="/fairness-checker/event.html"]').forEach(x=>x.remove())
 for(const key of ['_fbp','_fbc','ws_paid_visit'])for(const d of ['','; Domain=watchschedule.com'])document.cookie=key+'=; Max-Age=0'+suffix+d
 counted.clear();visit=undefined
 }
 }
 $('cookieSettings').onclick=()=>{box.hidden=false}
 $('consentNo').onclick=()=>chooseCookies(false)
 $('consentYes').onclick=()=>chooseCookies(true)
 box.hidden=!!consentChoice()
 document.querySelector('header a:last-child').addEventListener('click',()=>track('FairnessLearnMore'))
 $('address').addEventListener('input',()=>{if($('address').validity.valid)track('FairnessEmailEntered')})
 $('modal').addEventListener('cancel',()=>track('FairnessEmailClosed'))
 track('PageView')
}
