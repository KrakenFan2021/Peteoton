// Drafts are plans. Only confirmed session records inform future suggestions.
db.drafts ??= {}
const labels=['Unrated','Easy','Right','Hard']
const single=[0,4,6,8,9]
const baseLifts=moves.map(([name],i)=>({name,unit:single.includes(i)?'one dumbbell':'per hand'}))
const family=r=>r.name.trim().toLowerCase()+'|'+r.unit
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const weightText=r=>r.lb===0?'Bodyweight':r.lb==null?'No load logged':r.lb+' lb · '+r.unit
let session,rows,stage,sourceType,link,returnToHistory
function recommend(row,date){
 const past=Object.keys(db.logs).filter(k=>k<date).sort().reverse().map(k=>db.logs[k].lifts?.find(r=>family(r)===family(row)&&r.lb!=null)).filter(Boolean)
 const [last,prev]=past
 if(!last)return {why:'First session. Pick a comfortable starting weight.'}
 let lb=last.lb,why='Last time: '+weightText(last)+'. '
 let mode=db.weeks[key(monday(new Date(date+'T12:00:00')))]?.mode
 if(!lb)return {lb,why:why+'Repeat for control.'}
 if(last.rate===3||mode===0){
  why+=last.rate===3?'Rated hard. ':'Lighter week. '
  return {lb:Math.max(0,Math.ceil(lb/5)*5-5),why:why+'Reduce the load if appropriate.'}
 }
 if(last.rate===1&&prev?.rate===1&&prev.lb===lb){
  if(lb>=30)return {lb,why:why+'Two easy sessions. Stay at the 30 lb limit.'}
  const target=Math.min(30,(Math.floor(lb/5)+1)*5)
  if(target>lb*1.2 && (past.length<3||past[2].rate!==1||past[2].lb!==lb))return {lb,why:why+'Two easy sessions. Try one more controlled rep before moving up.'}
  return {lb:target,why:why+'Repeated easy sessions. Try the next size only if form stays steady.'}
 }
 return {lb,why:why+(last.rate===1?'Repeat to confirm it feels easy.':'Keep this load if form stays steady.')}
}
function openWeights(phase,type,oldKey){
 returnToHistory=!!oldKey
 session=oldKey?{k:oldKey,...db.logs[oldKey]}:list[selected]
 stage=phase
 let logged=db.logs[session.k],draft=db.drafts[session.k]
 sourceType=type||logged?.kind||draft?.kind||'guided'
 let saved=logged?.lifts??(draft?.kind===sourceType&&(sourceType==='peloton'||draft.v===session.v)?draft.rows:null)
 let v=session.v??Math.max(0,['Full body · Push','Full body · Pull','Legs & core'].indexOf(session.title))
 rows=saved?structuredClone(saved):sourceType==='guided'?sets[v].map(i=>({...baseLifts[i],lb:null,rate:0})):[]
 renderWeights()
}
function exitWeights(){if(returnToHistory)historyPage();else detail(selected,alt)}
function renderWeights(keep=false){
 const before=stage==='before',editing=!!db.logs[session.k],y=window.scrollY
 let html=btn('‹ Back','exitWeights()','')+'<h2>'+session.k+' · '+(sourceType==='guided'?'Guided':'Peloton')+'</h2><h1>'+(before?'Plan your weights':editing?'Edit weights':'Log your weights')+'</h1><p>'+(before?'Pick a weight for each movement or leave it blank and log later.':'Confirm what you used. Clear skipped movements and optionally rate each lift. Easy means you finished all reps with steady form and plenty left.')+'</p><small>Enter pounds per dumbbell. Use 0 for bodyweight. Suggestions use completed sessions only.</small>'
 if(!editing&&!before)html+='<div class="line modes">'+btn('Guided',"switchKind('guided')",sourceType==='guided'?'grow on':'grow')+btn('Peloton',"switchKind('peloton')",sourceType==='peloton'?'grow on':'grow')+'</div>'
 html+=rows.map((r,i)=>{
 let rec=recommend(r,session.k)
 return '<section class="panel lift"><div class="line"><b>'+escapeText(r.name)+'</b>'+btn('×','removeLift('+i+')','circle" aria-label="Remove exercise')+'</div><div class="line"><label for="lb'+i+'">lb · '+r.unit+'</label><input id="lb'+i+'" type="number" min="0" max="30" step="0.5" inputmode="decimal" placeholder="—" value="'+(r.lb??'')+'" oninput="changeLoad('+i+',this)"></div><div class="picks">'+[0,5,10,15,20,25,30].map(n=>btn(n===0?'BW':n,'pickLoad('+i+','+n+')',r.lb===n?'on':'')).join('')+'</div><small>'+rec.why+'</small>'+(rec.lb!=null?btn('Use suggested '+(rec.lb?rec.lb+' lb':'bodyweight'),'pickLoad('+i+','+rec.lb+')','use'):'')+(before?'':'<div class="ratings">'+labels.map((s,j)=>btn(s,'rateLift('+i+','+j+')',j===r.rate?'on':'')).join('')+'</div>')+'</section>'
 }).join('')
 let library=[...baseLifts]
 for(let l of Object.values(db.logs))for(let r of l.lifts||[])if(!library.some(a=>family(a)===family(r)))library.push({name:r.name,unit:r.unit})
 window.liftLibrary=library
 html+='<div class="panel"><b>Add an exercise</b><select aria-label="Exercise" id="movement" onchange="custom.hidden=this.value!==\'new\'"><option value="">Select movement</option>'+library.map((r,i)=>'<option value="'+i+'">'+escapeText(r.name)+' · '+r.unit+'</option>').join('')+'<option value="new">Other exercise…</option></select><div hidden id="custom"><input id="customName" aria-label="Exercise name" maxlength="55" placeholder="Exercise name"><select id="units" aria-label="Weight type"><option>per hand</option><option>one dumbbell</option></select></div>'+btn('+ Add movement','addLift()')+'</div>'
 html+='<div class="savebox">'+btn(before?(sourceType==='guided'?'Save & start guided session':'Save planned weights'):editing?'Save changes':'Confirm workout & weights','storeRows()','wide cta')+(before&&sourceType==='guided'?'<div class="line">'+btn('Save for later','storeRows(true)','grow')+btn('Log after & start','start()','grow')+'</div>':'')+'</div>'
 screen(html,returnToHistory?2:0)
 if(keep)window.scrollTo(0,y)
}
function switchKind(k){if(k!==sourceType){if(rows.some(r=>r.lb!=null)&&!confirm('Switch exercise lists? Unsaved changes will be lost.'))return;openWeights('after',k)}}
function removeLift(i){rows.splice(i,1);renderWeights(true)}
function changeLoad(i,el){
 rows[i].lb=el.value===''?null:Number(el.value)
 el.closest('section').querySelectorAll('.picks button').forEach((b,j)=>b.classList.toggle('on',rows[i].lb===j*5))
}
function pickLoad(i,n){let el=document.getElementById('lb'+i);el.value=n;changeLoad(i,el)}
function rateLift(i,j){rows[i].rate=j;document.querySelectorAll('.ratings')[i].querySelectorAll('button').forEach((b,n)=>b.classList.toggle('on',n===j))}
function addLift(){
 let val=document.getElementById('movement').value
 let item=val==='new'?{name:document.getElementById('customName').value.trim(),unit:document.getElementById('units').value}:window.liftLibrary[val]
 if(!item?.name)return alert('Choose an exercise or enter a name.')
 if(rows.some(r=>family(r)===family(item)))return alert('That movement is already on your list.')
 rows.push({...item,lb:null,rate:0});renderWeights(true)
 document.querySelectorAll('.lift')[rows.length-1].scrollIntoView({block:'center'})
}
function storeRows(later=false){
 for(let input of document.querySelectorAll('.lift input'))if(!input.reportValidity())return
 let k=session.k
 if(stage==='before'){
  db.drafts[k]={kind:sourceType,rows:structuredClone(rows),v:session.v}
  save();if(sourceType==='guided'&&!later)start();else detail(selected,alt);return
 }
 if(k>key(new Date()))return alert('Log completed lifts on the scheduled day.')
 let existing=db.logs[k]
 db.logs[k]={title:existing?.title??(sourceType==='peloton'?'Peloton strength':session.title),min:session.min,kind:sourceType,v:session.v,lifts:structuredClone(rows)}
 delete db.drafts[k];save()
 if(returnToHistory)historyPage();else home()
}
function loadCue(name){
 let draft=db.drafts[list[selected].k]
 let r=draft?.kind==='guided'&&draft.v===list[selected].v&&draft.rows.find(a=>a.name===name)
 return r&&r.lb!=null?'<b class="now">'+weightText(r)+'</b>':''
}
function beginGuided(){
 let x=list[selected]
 if(db.after||x.done||(db.drafts[x.k]?.kind==='guided'&&db.drafts[x.k]?.v===x.v))start()
 else openWeights('before','guided')
}
function liftSummary(x){
 let d=db.drafts[x.k];if(d?.kind==='guided'&&d.v!==x.v)d=null;let l=x.done?.lifts??d?.rows
 return '<div class="panel"><span class="tag">'+(x.done?'Logged weights':d?'Planned weights':'Weight tracking')+'</span><p>'+(l?.filter(r=>r.lb!=null).map(r=>escapeText(r.name)+' · '+weightText(r)).join('<br>')||(db.after?'Enter weights after training.':'Plan now and confirm after training.'))+'</p>'+(x.done?btn('Edit weights',"openWeights('after')"):btn(db.after?'Enter guided weights early':'Plan guided weights',"openWeights('before','guided')")+'<br><br>'+btn('Plan Peloton weights',"openWeights('before','peloton')"))+'</div>'
}
function records(){
 return Object.entries(db.logs).sort().reverse().map(([k,x])=>'<div class="row"><b>'+x.title+'</b><small>'+k+' · '+x.min+' min</small>'+(x.lifts||[]).filter(r=>r.lb!=null).map(r=>'<small>'+escapeText(r.name)+' · '+weightText(r)+' · '+labels[r.rate]+'</small>').join('')+(x.kind||['Full body · Push','Full body · Pull','Legs & core'].includes(x.title)?btn('Edit weights',"openWeights('after',null,'"+k+"')",'use'):'')+'</div>').join('')
}
