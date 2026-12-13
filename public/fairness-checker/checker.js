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
 }catch(e){if(action==='send')$('status').textContent=e.message;else message(e.message)}
 finally{locks.forEach(x=>x.disabled=false);$("panel").classList.remove("busy");btn.disabled=false;btn.textContent=old}
}
function row(m={}){
 const box=el('fieldset',$('rows'))
 const name=el('input',el('label',box,'Crew name'))
 name.required=true;name.maxLength=80;name.value=m.name||''
 const dates=el('textarea',box);dates.hidden=true
 const remove=el('button',box,'×');remove.type='button';remove.setAttribute('aria-label','Remove crew member');remove.onclick=()=>box.remove()
 const days=el('div',box);days.className='days'
 const values=Array.isArray(m.dates)?m.dates.map(String):[]
 const picker=el('input',days);picker.type='date';picker.setAttribute('aria-label','Watch date')
 const add=el('button',days,'+ Add watch');add.type='button'
 const chips=el('div',days);chips.className='days'
 function update(){
 dates.value=values.join(', ');chips.replaceChildren()
 values.forEach((date,i)=>{
 const valid=/^\d{4}-\d\d-\d\d$/.test(date)&&Number.isFinite(Date.parse(date))
 const chip=el('button',chips,(valid?new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'2-digit',timeZone:'UTC'}):date)+' ×')
 chip.type='button';chip.setAttribute('aria-label','Remove watch '+date)
 chip.onclick=()=>{values.splice(i,1);update()}
 })
 if(!values.length)el('small',chips,'No watches')
 }
 box.commit=()=>{if(picker.value){values.push(picker.value);picker.value='';update()}}
 add.onclick=()=>{if(picker.value)box.commit();else{picker.focus();message('Select a watch date first.')}}
 update()
}
function review(b){
 id=b.id;$('rows').replaceChildren();$('vessel').value=b.vessel||'';$('notes').textContent=b.notes||''
 b.crew.forEach(row);show('review');track('FairnessReviewed')
}
$('add').onclick=()=>{row();$('rows').lastChild.querySelector('input').focus()}
$('manual').onclick=()=>review({crew:[{},{}]})
$('photo').onclick=()=>$('cam').click()
$('upload').onclick=()=>$('pick').click()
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
 if(picked.some(f=>!['image/png','image/jpeg','image/webp','application/pdf'].includes(f.type)))return message('Please use a JPG, PNG, WebP or PDF. For HEIC, try a screenshot.')
 const next=files.concat(picked)
 if(next.some(f=>f.size>5*1024*1024)||next.length>5||next.some(f=>f.type==='application/pdf'&&next.length>1)||next.reduce((n,f)=>n+f.size,0)>12582912)return message('Choose up to five images or one PDF, 5 MB each, under 12 MB total.')
 files=next;list();if(files.length)$('scan').scrollIntoView({block:'nearest'})
}
$('scan').onclick=()=>{
 const form=new FormData();files.forEach(f=>form.append('file',f))
 request('scan',form,$('scan'),review)
}
$('edit').onsubmit=e=>{
 e.preventDefault()
 for(const box of $('rows').children)box.commit()
 const crew=[...$('rows').children].map(box=>({name:box.querySelector('input').value.trim(),dates:box.querySelector('textarea').value.split(/[,\s]+/).filter(Boolean)}))
 if(crew.length<2)return message('Include at least two eligible crew.')
 request('score',{crew,id,vessel:$('vessel').value},e.submitter||$('edit').querySelector('.gold'),b=>{id=b.id;render(b.report);track("FairnessScored")})
}
const modes=['The Roast','Crew Awards','Investigation','The Mix']
function render(r){
 $('tell').disabled=false;$('status').textContent='';$('address').value=''
 const a=[...r.crewScores].sort((x,y)=>y.weightedLoad-x.weightedLoad)
 const top=a[0],low=a.at(-1),count=a.reduce((s,m)=>s+m.totalWatches,0)
 const score=r.scheduleFairnessScore
 $('boat').textContent=$('vessel').value||'WATCH SCHEDULE'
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
 const sat=weekend?leaders('weekendCount')+' — '+weekend+(weekend===1?' weekend duty':' weekend duties')+', the highest count onboard.':'No ordinary weekend duties on this schedule.'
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
 $('tell').textContent='Send anonymously to the C/O →'
 show('result')
}
$('tell').onclick=()=>{$('modal').showModal();$('address').focus()}
$('cancel').onclick=()=>$('modal').close()
$('mail').onsubmit=e=>{
 e.preventDefault();$('status').textContent=''
 request('send',{id,email:$('address').value.trim()},$('send'),()=>{
 $('modal').close();track('FairnessEmailRequested');$('tell').disabled=true;$('tell').textContent='Request accepted ✓'
 })
}
$('share').onclick=async()=>{
 const text='WatchSchedule · '+$('boat').textContent+' · '+$('dial').textContent+'\n'+$('metrics').innerText+'\n'+$('story').innerText+'\n'+$('stats').parentElement.innerText+'\nhttps://watchschedule.com/fairness-checker'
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
