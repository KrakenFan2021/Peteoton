const paths=['M3 10L12 3 21 10V21H15V14H9V21H3Z','M3 12L9 18 21 5','M4 20V13M11 20V4M18 20V9','M3 7H21M3 17H21M8 4V10M16 14V20','M2 9V15M5 6V18M19 6V18M22 9V15M5 12H19','M2 9Q5 6 8 9T14 9T21 9M2 15Q5 12 8 15T14 15T21 15','M2 19L10 5 18 19ZM14 12L17 8 23 19H18','M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15Z','M9 5L16 12 9 19','M15 5L8 12 15 19']
function icon(i){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'}
const classes=[
['strength/20-min-full-body-strength-','Katie Wang bc4e3dc236fe','Ben Alldis c67f697742e7','Robin Arzon fb1898f37bc0','Rad Lopez 38ecf65f543a','Adrian Williams 5caada53deb4','Katie Wang b585e61f0cfc'],
['rowing/20-min-endurance-row-','Ash Pryor af0446bebf9e','Matt Wilpers efdb32813ebb','Alex Karwoski 98d771e58a0b','Ash Pryor 89d47dd3e5f7'],
['walking/30-min-hike-','Emma Lovewell 1f5cb139e4fb','Robin Arzon 87d8ea0738ec','Camila Ramon ae8829aa794a','Rebecca Kennedy 999b223e7c70'],
['running/30-min-walk-run-','Jermaine Johnson bfabd4b0e6b8','Joslyn Thompson Rule f9b550cd340d']]
const moves=[
['Goblet squat','Hold one dumbbell at your chest. Sit back toward the bench, then drive through both feet.'],
['Dumbbell bench press','Lie on a flat bench. Lower the weights beside your chest, keeping wrists over elbows. Press up smoothly.'],
['Chest-supported row','Lie face down on an incline bench. Pull both weights toward your ribs without shrugging.'],
['Romanian deadlift','Soften your knees. Push your hips back, keeping the weights close and your spine neutral. Stand tall.'],
['Dead bug','On your back, extend the opposite arm and leg slowly. Keep your low back steady.','5 per side'],
['Incline dumbbell press','Set a low incline. Keep feet planted and press the dumbbells over your upper chest.'],
['Chair squat','Lower slowly to a stable chair and stand without rocking. Start with body weight.'],
['Hammer curl','Keep palms facing in and elbows close to your sides. Lower slowly.'],
['Glute bridge','Lie on the mat with knees bent. Press through your feet and raise your hips without arching your back.'],
['Suitcase march','Hold a dumbbell at one side. March slowly without leaning. Switch hands halfway.','20 sec per side'],
['Seated shoulder press','Sit tall against the bench. Press light weights overhead without arching your back.']]
const sets=[[0,1,2,3,4],[3,5,2,6,7],[0,10,2,8,9]]
let db=JSON.parse(localStorage.peteoton1||'null')||{prefs:[3,1,1,0],weeks:{},logs:{}}
const save=()=>localStorage.peteoton1=JSON.stringify(db)
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12)
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const fmt=(d,opt={month:'short',day:'numeric'})=>d.toLocaleDateString('en-US',opt)
function monday(d){return add(d,-((d.getDay()+6)%7))}
let base,offset=0,tab=0,week,list,selected,alt=0,timer,previous=''
function refresh(){
 let d=new Date(),m=monday(d),ready=d.getDay()===0&&d.getHours()>=6
 let changed=base&&key(base)!==key(m);base=m
 if(changed)offset=0
 if(!db.start)db.start=key(m)
 for(let date of ready?[m,add(m,7)]:[m]){
 let k=key(date);db.weeks[k]??={prefs:[...db.prefs],mode:1}
 }
 save();return ready
}
function plan(m){
 week=db.weeks[key(m)]
 let [s,r,t,mix]=week.prefs,n=Math.round((Date.parse(key(m))-Date.parse(db.start))/604800000)
 let days=Array(7).fill(3)
 ;[[],[2],[0,3],[0,2,4]][s].forEach(i=>days[i]=0)
 for(let i of [5,2,4,0,3,1,6])if(t&&days[i]===3){days[i]=2;t--}
 for(let i of [1,3,0,4,2,5,6])if(r&&days[i]===3){days[i]=1;r--}
 let counts=[0,0,0,0]
 list=days.map((a,i)=>{
 let j=counts[a]++,b=a===2?(mix===0?(n+j)%2:mix-1):0
 let d=add(m,i),k=key(d),v=(j+n)%3
 return {a,d,k,v,c:a+b,num:n*(a===0?3:Math.max(1,week.prefs[a]))+j,title:[['Full body · Push','Full body · Pull','Legs & core'][v],'Endurance row',b?'Walk + run':'Incline hike','Rest day'][a],min:[20,20,30,0][a],done:db.logs[k]}
 })
}
const btn=(txt,action,cl='wide')=>'<button class="'+cl+'" onclick="'+action+'">'+txt+'</button>'
function screen(html,i=0){
 if(!html.includes('id="phase"'))stop()
 tab=i;app.innerHTML='<header><strong><em></em>PETEOTON</strong>'+btn(icon(3),'settings()','circle" aria-label="Settings')+'</header>'+html
 bar.innerHTML=['Home','Check-in','Progress','Settings'].map((x,j)=>btn(icon(j)+x,['offset=0;home()','check()','historyPage()','settings()'][j],i===j?'active':'')).join('')
 window.scrollTo(0,0)
}
function home(){
 stop();let ready=refresh();previous=key(new Date())+ready;if(offset>0&&!ready)offset=0
 let m=add(base,7*offset);plan(m)
 let active=list.filter(x=>x.min),count=active.filter(x=>x.done).length
 let next=list.find(x=>x.min&&!x.done&&x.k>=key(new Date()))||active.find(x=>!x.done)
 let hero=next?'<div class="tag">'+(next.k===key(new Date())?'Today':fmt(next.d,{weekday:'long'}))+' &nbsp; / &nbsp; '+['Strength','Peloton Row','Peloton Tread'][next.a]+'</div><h1>'+next.title+'</h1><p>'+next.min+' min &nbsp; · &nbsp; '+(next.a?'Peloton class':'Guided or Peloton')+'</p>'+btn('View workout &nbsp; →','detail('+list.indexOf(next)+')','cta'):'<h1>'+(count?'Week complete':'Recovery week')+'</h1>'+btn('Weekly check-in','check()','cta')
 screen('<div class="tag">'+fmt(m)+' – '+fmt(add(m,6))+'</div><div class="line"><h1>'+['Last week','This week','Next week'][offset+1]+'</h1><div>'+ (offset>-1&&db.weeks[key(add(m,-7))]?btn(icon(9),'offset--;home()','circle" aria-label="Previous week'):'')+' '+(offset<0||!offset&&ready?btn(icon(8),'offset++;home()','circle" aria-label="Next week'):'')+'</div></div><div class="hero">'+hero+'</div><div class="line"><b>'+count+' of '+active.length+' workouts</b><small>'+active.reduce((n,x)=>n+x.min,0)+' min planned</small></div><div class="track"><div style="width:'+100*count/(active.length||1)+'%"></div></div><h2>Training schedule</h2>'+list.map((x,i)=>{
 let col=['#ff785d','#72b9ff','#7ad9ba','#999fa6'][x.a]
 return '<button class="day" onclick="detail('+i+')"><div class="date '+(x.k===key(new Date())?'now':'')+'"><small>'+fmt(x.d,{weekday:'short'})+'</small>'+x.d.getDate()+'</div><span class="tile" style="color:'+col+';background:'+col+'19">'+icon(x.a+4)+'</span><div class="grow">'+x.title+'<small>'+['Strength','Peloton Row','Peloton Tread','Recovery'][x.a]+(x.min?' · '+x.min+' min':'')+'</small></div>'+(x.done?'✓ Done':icon(8))+'</button>'
 }).join('')+'<div class="panel"><b>Coach’s note</b><p>'+advice(week.mode)+'</p>'+btn('Weekly check-in','check()')+'</div><small>New plans unlock Sundays at 6 AM local time. Your check-in shapes the following Monday’s plan.</small>')
}
function advice(i){return ['Take one round at an easy pace. Choose a hike over running and lower the incline as needed.','Choose a weight that leaves about three clean reps in reserve. Take extra rest whenever you need it.','If your last sets felt comfortable, try one more rep per set with the same weight. Keep two clean reps in reserve.'][i]}
const back=()=>btn('‹ &nbsp; Schedule','home()','')
function detail(i,z=0){
 stop();selected=i;alt=z
 let x=list[i],h=back()+'<h2>'+fmt(x.d,{weekday:'long',month:'short',day:'numeric'})+'</h2><h1>'+x.title+'</h1>'
 if(!x.min)return screen(h+'<p>Rest today. An easy walk or gentle mobility is optional.</p>')
 let cl=classes[x.c],who=cl[1+(x.num+z)%(cl.length-1)],name=who.slice(0,who.lastIndexOf(' ')),url='https://www.onepeloton.com/classes/'+cl[0]+who.toLowerCase().replaceAll(' ','-')
 h+='<p>'+advice(week.mode)+'</p><small>Check any exercise restrictions before starting. Skip painful movements. Stop if you feel unwell.</small>'
 if(!x.a)h+=liftSummary(x)
 if(!x.a)h+='<div class="panel"><span class="tag">Peteoton guided · 20 min</span><h2>Dumbbells, bench & mat</h2><p>Start with 2 minutes of marching, bodyweight squats and shoulder circles. '+(week.mode?'Do two rounds.':'Do one round with longer rests.')+' Finish each set within 45 seconds, then rest. Use remaining time for easy movement.</p>'+sets[x.v].map(j=>'<div class="row"><b>'+moves[j][0]+'</b> · '+reps(j)+'<small>'+moves[j][1]+'</small></div>').join('')+btn((!db.after&&!x.done&&db.drafts[x.k]?.kind!=='guided'?'Choose weights & start':'Start guided session'),'beginGuided()','wide cta')+'</div>'
 h+='<div class="panel"><span class="tag">'+(x.a?'Peloton class':'Or choose Peloton')+'</span><h2>'+x.min+' min '+['Full Body Strength','Endurance Row','Hike','Walk + Run'][x.c]+'</h2><p>With '+name+'</p><small>Check class equipment and intensity before starting. Peloton access may be required. Return here to log completion.</small><a class="cta" target="_blank" rel="noopener" href="'+url+'">Open Peloton ↗</a><br>'+btn('Another class','detail('+i+','+(z+1)+')')+'</div>'
 screen(h+logButton(x))
}
function reps(j){return moves[j][2]||['6–8 reps','8–10 reps','9–11 reps'][week.mode]}
function logButton(x){return x.k>key(new Date())?'<p>Logging opens on the scheduled date.</p>':btn(x.done?'Undo completion':x.a?'Mark workout complete':'Finish & log weights','logIt()','wide cta')}
function logIt(){let x=list[selected];if(!x.a&&!x.done)return openWeights('after')
 if(x.done){if(x.done.lifts)db.drafts[x.k]={kind:x.done.kind,rows:x.done.lifts,v:x.v};delete db.logs[x.k]}else db.logs[x.k]={title:x.title,min:x.min};save();home()}
let steps,elapsed,anchor,running
function stop(){clearInterval(timer);timer=null;running=false}
function start(){
 let x=list[selected];steps=[[120,'Warm up','March in place, circle your shoulders and practice slow bodyweight squats.']]
 for(let r=1;r<=(week.mode?2:1);r++)for(let j of sets[x.v])steps.push([45,moves[j][0],reps(j)+' · Round '+r+'. '+moves[j][1]+' Rest when you finish the reps.'],[week.mode?55:115,'Recover','Breathe easily and set up for the next movement.'])
 steps.push([80,'Cool down','Walk slowly and let your breathing settle.'])
 elapsed=0;anchor=Date.now();running=true
 screen('<div class="center"><div class="tag">Guided strength</div><div id="phase"></div><div class="line">'+btn('Pause','pauseClock()','grow" id="pause')+btn('Next →','skip()','grow')+'</div><br>'+btn('Exit session','detail(selected,alt)')+'</div>')
 bar.innerHTML='';timer=setInterval(tick,250);tick()
}
function clock(t){return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function seconds(){return elapsed+(running?Math.floor((Date.now()-anchor)/1000):0)}
function pauseClock(){elapsed=seconds();anchor=Date.now();running=!running;document.getElementById('pause').textContent=running?'Pause':'Resume'}
function skip(){let n=seconds(),s=0;for(let [t] of steps){s+=t;if(s>n)break}elapsed=s;anchor=Date.now();tick()}
function tick(){
 let n=seconds(),s=0,i=steps.findIndex(([t])=>(s+=t)>n)
 if(i<0){stop();if(!list[selected].done&&list[selected].k<=key(new Date()))return openWeights('after','guided');return screen('<h1>Session finished</h1>'+logButton(list[selected])+'<br><br>'+back())}
 document.getElementById('phase').innerHTML='<div class="clock">'+clock(s-n)+'</div><h1>'+steps[i][1]+'</h1>'+loadCue(steps[i][1])+'<p>'+steps[i][2]+'</p><div class="panel">Up next · '+(steps[i+1]?.[1]||'Finish')+'</div><small>'+clock(1200-n)+' left in session</small><div class="track"><div style="width:'+n/12+'%"></div></div>'
}
const field=(i,title,values,v)=>'<label for="f'+i+'">'+title+'</label><select id="f'+i+'">'+values.map((x,j)=>'<option value="'+j+'" '+(j===v?'selected':'')+'>'+x+'</option>').join('')+'</select>'
const vals=n=>Array.from({length:n},(_,i)=>+document.getElementById('f'+i).value)
function settings(){
 screen('<h1>Training settings</h1><p>Pete · Muscle, consistency & healthy aging</p>'+field(4,'When to enter weights',['Before training','After training'],db.after||0)+['Strength · 20 min','Row · 20 min','Tread · 30 min','Tread preference'].map((x,i)=>field(i,x,[[0,1,2,3],[0,1,2],[0,1,2],['Alternate hikes and walk/runs','Hikes','Walk + runs']][i],db.prefs[i])).join('')+'<p>Changes apply to the current and upcoming week. Weeks with logged workouts keep their existing schedule.</p>'+btn('Save preferences','applyPrefs()','wide cta')+'<p>Sunday at 6 AM local time, next week becomes available here. Open the app to see it. No reminders are sent.</p><small>Plans and completion history live in this browser only. Clearing site data removes them. Independent of Peloton.</small>',3)
}
function adjust(w){
 if(!w)return
 w.prefs=[...db.prefs]
 if(!w.mode)w.prefs[3]=1
}
function applyPrefs(){
 refresh();db.prefs=vals(4);db.after=+document.getElementById("f4").value
 for(let i of [0,7]){let m=add(base,i);if(!Object.keys(db.logs).some(k=>k>=key(m)&&k<=key(add(m,6))))adjust(db.weeks[key(m)])}
 save();offset=0;home()
}
function check(){
 refresh();let k=key(add(base,7)),v=db.weeks[k]?.answers||[1,1,1]
 screen('<h1>Weekly check-in</h1><p>How did training feel? Your answers guide the week of '+fmt(add(base,7))+'.</p>'+field(0,'Energy',['Low','Steady','High'],v[0])+field(1,'Muscle soreness',['None','Mild','Lingering'],v[1])+field(2,'Strength sessions',['Too demanding','About right','Comfortable with reps left'],v[2])+'<p id="note"></p>'+btn('Save check-in','submitCheck()','wide cta')+'<p>If you skip a check-in, your next week uses standard effort. For pain or an injury, pause affected exercises and get individualized advice.</p>',1)
}
function submitCheck(){
 let answers=vals(3),[a,b,c]=answers,mode=!a||b===2||!c?0:c===2&&b===0?2:1
 let w=db.weeks[key(add(base,7))]={answers,mode};adjust(w);save()
 screen('<h1>Check-in saved</h1><h2>'+['Lighter week','Steady week','Add a rep'][mode]+' · '+fmt(add(base,7))+'</h2><p>'+advice(mode)+'</p>'+back(),1)
}
function historyPage(){
 let entries=Object.entries(db.logs).sort().reverse()
 screen('<h1>Progress</h1><div class="panel"><span class="tag">All time</span><h2>'+entries.length+' workouts · '+entries.reduce((n,[k,x])=>n+x.min,0)+' planned min completed</h2></div>'+(records()||'<p>Mark a session complete to start your history.</p>')+back(),2)
}
home()
function syncDay(){
 let d=new Date()
 if(!timer&&document.querySelector('.hero')&&previous!==key(d)+(d.getDay()===0&&d.getHours()>=6))home()
}
setInterval(syncDay,30000)
document.addEventListener('visibilitychange',syncDay)
