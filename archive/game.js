'use strict'
const $=id=>document.getElementById(id)
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('archive.'+k))??d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem('archive.'+k,JSON.stringify(v))}catch{}}
let run=read('save',null), cleared=read('ends',[]), records=read('records',[])
let calm=read('calm',matchMedia('(prefers-reduced-motion: reduce)').matches),sound=read('sound',true)
let ctx,bus,drone,typing,fx,active=false,skip,advance,round,signals,cleanup=()=>{},paused=false
const names={a:'CARETAKER',b:'COLLECTOR',A:'C A R E T A K E R',B:'C O L L E C T O R',u:'UMI',p:'IAMMR9  /  LOG',x:'THE UNFINISHED','':'VISITOR  /  000000'}
function initSound(){
 if(!sound||!window.AudioContext)return
 if(ctx){ctx.resume();return}
 ctx=new AudioContext()
 bus=ctx.createGain();bus.gain.value=.32;bus.connect(ctx.destination)
 drone=ctx.createOscillator()
 const gain=ctx.createGain();gain.gain.value=.085
 drone.frequency.value=56;drone.connect(gain).connect(bus);drone.start()
 setInterval(()=>{
  if(!active||paused||document.hidden||!sound)return
  const warm=story[run.id]?.[1]===4
  const notes=warm?[330,392,494,587]:[83,110,116,165]
  tone(notes[Math.floor(Math.random()*4)],2.9,.047)
 },2350)
}
function tone(hz,d=.07,v=.11,delay=0,type='sine'){
 if(!sound||!ctx||document.hidden)return
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
 o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(0,t)
 g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(bus);o.start(t);o.stop(t+d)
}
function hiss(len=.17,vol=.11,pan=0){
 if(!ctx||!sound||document.hidden)return
 const n=ctx.createBuffer(1,Math.floor(ctx.sampleRate*len),ctx.sampleRate)
 const a=n.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*(1-i/a.length)
 const source=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner()
 source.buffer=n;g.gain.value=vol;p.pan.value=pan;source.connect(g).connect(p).connect(bus);source.start()
}
function settings(){
 $('audio').textContent=sound?'Sound on':'Sound off'
 $('motion').textContent=calm?'Effects off':'Effects on'
 document.body.classList.toggle('calm',calm)
 feed.quiet(calm)
 if(bus)bus.gain.value=sound?.32:0
}
function pauseAudio(){
 if(ctx)paused||document.hidden?ctx.suspend():ctx.resume()
}
document.onvisibilitychange=pauseAudio
$('audio').onclick=()=>{sound=!sound;save('sound',sound);if(active)initSound();settings()}
$('motion').onclick=()=>{calm=!calm;save('calm',calm);settings()}
settings()
function reveal(){
 $('black').classList.add('gone');$('black').inert=true
 $('home').inert=false
 removeEventListener('pointermove',reveal)
}
$('home').inert=true
$('black').onclick=reveal
addEventListener('pointermove',reveal)
setTimeout(reveal,2700)
if(run&&story[run.id]){
 $('resume').hidden=false
 $('resume').textContent='Continue · '+chapters[story[run.id][0]]
 $('resume').onclick=()=>start(run)
}
$('new').onclick=()=>start({id:'wake',flags:{}})
$('menu').onclick=$('logs').onclick=()=>{
 paused=true;keys.clear();$('heading').textContent='Memories';pauseAudio()
 $('entries').textContent='MEMORIES   '+records.length+' / 8\n'+Object.entries(memories).map(([k,v])=>records.includes(k)?'◆ '+v:'◇ ———').join('\n')+'\n\nENDINGS   '+cleared.length+' / 6\n'+endings.map((e,i)=>cleared.includes(i)?'◆ '+e:'◇ ———').join('\n')
 $('exit').hidden=!active
 $('journal').showModal()
}
$('close').onclick=()=>$('journal').close()
$('journal').onclose=()=>{paused=false;pauseAudio();autoNext()}
$('exit').onclick=()=>location.reload()
function start(data){
 run=data;active=true;initSound()
 if(run.stage){
  player.x=run.stage.x;player.dir=run.stage.dir;cast(run.stage.npcs)
 }
 $('home').hidden=true;$('menu').hidden=false;$('scene').hidden=false
 go(run.id)
}
function glitch(){
 if(calm||paused||document.hidden)return
 feed.glitch();hiss(.22,.32,-.7);tone(52,.32,.16)
 document.body.classList.add('torn')
 setTimeout(()=>document.body.classList.remove('torn'),165)
}
const footer=document.querySelector('footer')
let auto=false,autotimer,keys=new Set(),interact=null
const player={x:.17,moving:false,phase:0,dir:1,hidden:false}
let people=[]
const cast=(others=[])=>{
 people=others
 feed.cast(player,others.map(([x,i,shadow])=>({x,i,shadow})))
}
const mark=k=>{
 if(!k)return
 run.flags[k]=true
 if(memories[k]&&!records.includes(k)){records.push(k);save('records',records)}
}
function paint(bg,s,effect){
 feed.scene(bg,s,effect)
 if(drone)drone.frequency.setTargetAtTime([65,73,49,43,131,38,62,55][bg]||45,ctx.currentTime,.35)
 if(effect==='rupture')glitch()
 const who=$('face'),show=/^[abAB]$/.test(s)
 who.hidden=!show
 $('panel').classList.toggle('speaking',show)
 if(show){
  const upset=s===s.toUpperCase()||['hope','honest','answer','truth','argument','envy','key2','kind'].includes(run.id)
  who.style.backgroundPosition=(s.toLowerCase()==='b'?'100%':'0%')+' '+(upset?'100%':'0%')
  who.classList.toggle('broken',s===s.toUpperCase())
 }
}
function autoNext(){
 clearTimeout(autotimer)
 if(auto&&advance&&!paused&&!skip&&!document.body.classList.contains('playing'))
  autotimer=setTimeout(()=>{if(!paused&&!document.hidden)advance?.()},Math.max(1650,$('line').textContent.length*43))
}
$('auto').onclick=()=>{auto=!auto;$('auto').setAttribute('aria-pressed',auto);autoNext()}
$('hide').onclick=()=>{document.body.classList.add('away');clearTimeout(autotimer)}
$('backlog').onclick=()=>{
 $('menu').click();$('heading').textContent='History'
 $('entries').textContent=(run.history||[]).join('\n\n')
 $('journal').scrollTop=$('journal').scrollHeight
}
let gateTime=0
function render(ch,bg,s,line,choices,inset='',effect=''){
 clearTimeout(autotimer);clearInterval(typing);skip=null;advance=null
 $('panel').hidden=false
 footer.hidden=document.body.classList.contains('playing')
 if(line&&!document.body.classList.contains('playing')){
  run.history??=[]
  const text=(s?names[s]+'   ':'')+line
  if(run.history.at(-1)!==text)run.history.push(text)
  run.history=run.history.slice(-100)
 }
 $('chapter').textContent=String(ch).padStart(2,'0')+' / '+chapters[ch]
 paint(bg,s,effect)
 if(effect==='knock')[0,.22,.9].forEach(t=>tone(98,.22,.36,t,'triangle'))
 $('terminal').textContent=inset
 $('who').textContent=s?names[s]:''
 $('options').replaceChildren()
 $('panel').scrollTop=0
 const el=$('line');el.textContent=''
 const buttons=choices.map(([label,fn])=>{
  const b=document.createElement('button')
  b.textContent=label==='Continue'?'▾':label;b.setAttribute('aria-label',label)
  if(choices.length===1)b.className='next'
  b.onclick=()=>{if(performance.now()>=gateTime)fn()}
  return b
 })
 $('options').append(...buttons)
 $('options').style.visibility='hidden'
 let i=0
 const hz={a:252,b:386,A:110,B:164,u:520,p:168,x:67}[s]
 function done(){
  clearInterval(typing);skip=null;el.textContent=line
  gateTime=performance.now()+110
  if(choices.length===1&&!document.body.classList.contains('playing'))advance=choices[0][1]
  $('options').style.visibility='visible';autoNext()
 }
 skip=done
 if(calm||document.body.classList.contains('playing')){if(hz)tone(hz);done();return}
 typing=setInterval(()=>{
  if(paused)return;i+=2;el.textContent=line.slice(0,i)
  if(hz&&i%6===2)tone(hz*(.95+Math.random()*.12),.08,.086,0,'triangle')
  if(i>=line.length)done()
 },34)
}
function choose([label,to,flag]){
 return [label,()=>{
  if(flag){
   run.flags[flag]=true
   if(memories[flag]&&!records.includes(flag)){records.push(flag);save('records',records)}
  }
  go(to)
 }]
}
function finalChoices(f){
 const opts=[["I'll tell him you're fine.",'lie'],["I'll stay five more minutes.",'stay'],['Let it break. Bring him back.','break']]
 if(f.caught||f.erase||f.wrong)opts.push(['File everyone away.','archive'])
 if(f.honest&&(f.hand||f.glasses||f.aid||f.coffee)&&(f.log||f.copies||f.letter))opts.unshift(["I'll tell him everything.",'truth'])
 if(f.voice&&f.heard&&f.letter)opts.unshift(['Play the whole greeting.','secret'])
 return opts
}
function go(id){
 cleanup();cleanup=()=>{};clearTimeout(autotimer);interact=null;keys.clear()
 $('spots').replaceChildren();$('guide').hidden=true
 document.body.classList.remove('explore','away')
 player.moving=false;player.hidden=false;player.focus=null
 if(id==='key')cast([[.34,1],[.21,0]])
 if(['aid','history','history2'].includes(id))cast([[.45,1],[.76,0]])
 if(['gift','caught'].includes(id))cast([[Math.min(.96,player.x+.09),0,id==='caught']])
 if(['secret','stay','lie','first'].includes(id)){
  player.x=.29;cast([[.47,0],[.71,1]])
 }
 if(['shift','monster','breach','reset','crack'].includes(id))player.hidden=true
 if(['shift','monster','breach','reset','crack'].includes(id))cast()
 $('field').replaceChildren();$('field').hidden=true;document.body.classList.remove('playing')
 if(id.startsWith('end')){
  const n=Number(id.slice(3))
  if(!cleared.includes(n))cleared.push(n)
  save('ends',cleared);save('save',null)
  const notes=['We lied.','WELCOME BACK, VISITOR_03','0 UNREGISTERED ASSETS REMAINING','BACKUP RESTORED','Two people are still waiting for you.','PLAYING   morning_02.wav    ↻']
  render(10,n===5?4:-1,'',notes[n],[['Go to Bio ↗',()=>location.assign('bio.html?ending='+n)],['Title screen',()=>location.reload()]])
  $('who').textContent='Ending 0'+(n+1)+'  /  '+endings[n]
  return
 }
 run.id=id;run.stage={x:player.x,dir:player.dir,npcs:people};save('save',run)
 const [ch,bg,s,line,next,inset,effect]=story[id]
 if(next==='@explore')return explore(id)
 if(['@walk','@hall','@watch'].includes(next)){
  $('field').hidden=false;document.body.classList.add('playing')
  if(next==='@walk')return station()
  if(next==='@hall')return hall()
  round=0;signals=[0,1,2,Math.floor(Math.random()*3),Math.floor(Math.random()*3)].sort(()=>Math.random()-.5)
  return watch()
 }
 const opts=next==='@end'?finalChoices(run.flags):typeof next==='string'?[['Continue',next]]:next
 render(ch,bg,s,line,opts.map(choose),inset,effect)
}
function loop(draw){
 let last=performance.now()
 feed.layer((c,w,h,now)=>{
  const dt=paused||document.hidden?0:Math.min(80,now-last)
  last=now;draw(c,w,h,dt)
 })
}
function watch(){
 const cue=signals[round],blink=cue===2
 let t=0,hits=0,open=false
 const times=cue===1?[400,690,970,1240]:[400,690,1570]
 function play(){hits=t=0;open=false;$('terminal').textContent='CAM 07   /   0'+(round+1)+'     …'}
 render(7,2,'','Watch the monitor. Listen at the door.', ['Unbolt','Lock','Cut feed','Replay'].map((v,i)=>[v,()=>{
  if(i===3)return play()
  if(!open)return
  if(i!==cue){go('breach');return}
  tone(320);round++
  if(round===5)go('monster');else watch()
 }]))
 play()
 loop((c,w,h,dt)=>{
  t+=dt
  if(hits<times.length&&t>=times[hits]){
   hits++;tone(92,.28,.48,0,'triangle');hiss(.09,.2,-.7)
   $('terminal').textContent='CAM 07   /   0'+(round+1)+'\n'+(hits===3&&cue!==1?'● ●     ●':'● '.repeat(hits))
  }
  if(blink&&t>800)feed.monitor(c,t)
  if(t>1940&&!open){
   open=true
   if(blink)$('terminal').textContent+='\n[ the monitor blinked ]'
   if(run.flags.ticket&&cue===0)$('terminal').textContent+='\n[ a train whistle ]'
  }
  for(const b of $('options').children)b.disabled=!open&&b.textContent!=='Replay'
 })
}
function hall(){
 player.x=.08;player.dir=1;cast();let pos=0,elapsed=0,held=false,hit=0,alarm=false,cycles=0
 render(5,3,'',story.step[3],[],'HALL   /   0%')
 const b=document.createElement('button');b.textContent='Hold to walk · Space'
 $('field').append(b)
 function up(){held=false}
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held=true}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=up
 b.oncontextmenu=e=>e.preventDefault()
 function key(e){if(e.code==='Space'&&!paused&&!e.target.closest('header')){e.preventDefault();held=e.type==='keydown'}}
 addEventListener('keydown',key);addEventListener('keyup',key);addEventListener('blur',up)
 cleanup=()=>{removeEventListener('keydown',key);removeEventListener('keyup',key);removeEventListener('blur',up)}
 loop((c,w,h,dt)=>{
  if(paused||document.hidden)up()
  if(pos>0||held)elapsed+=dt
  const duration=cycles%2?1750:2230
  if(elapsed>duration+1700){cycles++;elapsed=0}
  if(elapsed>=duration&&!alarm){alarm=true;tone(110,.24,.45);tone(96,.24,.42,.42);hiss(.24,.14,.7)}
  if(elapsed<duration)alarm=false
  if(held&&!alarm)pos+=dt/67
  if(held&&alarm&&elapsed>duration+420)hit+=dt
  $('terminal').textContent='STAIRWELL   '+Math.min(100,Math.floor(pos))+'%\n'+(alarm?'[ heels on tile ]':'[ quiet ]')
  b.textContent=held?'Release to stop':'Hold to walk · Space'
  player.x=.08+pos*.0084;player.moving=held&&!alarm
  if(player.moving)player.phase+=dt*.014
  if(alarm){c.fillStyle='#02030566';c.fillRect(0,0,w,h)}
  if(hit>180){run.flags.caught=true;go('caught')}
  else if(pos>=100)go('safe')
 })
}

function explore(id,tickets=false){
 const [ch,bg,entry,npcs,items]=maps[id]
 const start=tickets?'walk':id
 clearInterval(typing);skip=advance=null;clearTimeout(autotimer)
 $('panel').hidden=footer.hidden=true
 document.body.classList.remove('playing')
 document.body.classList.add('explore')
 $('terminal').textContent=''
 $('field').hidden=true
 $('chapter').textContent=String(ch).padStart(2,'0')+' / '+chapters[ch]
 $('guide').hidden=false
 player.x=run.walk?.id===start?run.walk.x:entry
 player.dir=player.x>.7?-1:1;player.hidden=false;player.moving=false
 cast(npcs);paint(bg,'','')
 const spots=tickets?[[.145,'Ticket'],[.475,'Ticket'],[.857,'Ticket'],[.62,'Give her the scraps','>patch']]:items
 let aim=null,pick=null,near=null
 const field=$('spots')
 field.replaceChildren()
 const buttons=spots.map((spot,i)=>{
  const b=document.createElement('button')
  const npc=npcs.some(([x])=>x===spot[0])
  b.className=npc?'person':tickets?'scrap':'object'
  b.textContent=npc?'•••':spot[2]?.startsWith('>')?'➜':'✧'
  b.title=spot[1];b.setAttribute('aria-label',spot[1])
  b.onclick=e=>{
   e.stopPropagation()
   if(near===i)return use(i)
   aim=spot[0]+(player.x>spot[0]?.072:-.072)
   pick=i;keys.clear()
  }
  field.append(b)
  return b
 })
 function count(){return [0,1,2].filter(i=>run.flags['scrap'+i]).length}
 function use(i){
  if(paused||i==null||buttons[i].hidden)return
  const [pos,label,what,flag]=spots[i]
  player.dir=player.x>pos?-1:1;player.moving=false;aim=pick=null
  keys.clear();run.walk={x:player.x,id:start}
  if(tickets&&i<3){
   mark('scrap'+i);save('save',run);buttons[i].hidden=true;near=null;tone(570,.18);return
  }
  mark(flag);save('save',run)
  if(what.startsWith('>')){
   run.walk=null
   let dest=what.slice(1)
   if(dest==='desk'&&run.flags.coffee)dest='sawCup'
   if(dest==='platform'&&run.flags.honesty)dest='blue'
   go(dest);return
  }
  cleanup();cleanup=()=>{};interact=null;field.replaceChildren()
  document.body.classList.remove('explore');$('guide').hidden=true
  render(ch,bg,'',what,[['Continue',()=>go(start)]])
 }
 interact=()=>use(near)
 function click(e){
  if(e.target.closest('button,header')||paused)return
  const dest=feed.worldX(e.clientX/innerWidth)
  const actor=spots.findIndex(([pos],i)=>!buttons[i].hidden&&npcs.some(([x])=>pos===x)&&Math.abs(pos-dest)<.049)
  if(actor!==-1&&e.clientY/innerHeight>feed.position(0,.46)[1]&&e.clientY/innerHeight<feed.position(0,.89)[1]){
   buttons[actor].click();return
  }
  aim=dest;pick=null
 }
 $('scene').addEventListener('click',click)
 cleanup=()=>{$('scene').removeEventListener('click',click);player.moving=false}
 loop((c,w,h,dt)=>{
  const dir=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))
  if(dir){aim=null;pick=null}
  const old=player.x
  if(dt&&dir)player.x+=dir*dt*.000245
  else if(dt&&aim!==null)player.x+=Math.sign(aim-old)*Math.min(Math.abs(aim-old),dt*.00027)
  player.x=Math.max(.052,Math.min(.948,player.x))
  player.moving=player.x!==old
  if(player.moving){player.dir=Math.sign(player.x-old);player.phase+=Math.abs(old-player.x)*30}
  near=null;let best=.109
  let left=0,right=0
  spots.forEach(([pos,label],i)=>{
   const b=buttons[i],npc=npcs.some(([x])=>x===pos)
   const [x,y]=feed.position(pos,npc?.44:tickets?.815:.56)
   const off=x<.035||x>.965
   b.hidden=tickets&&(i===3?count()<3:run.flags['scrap'+i]===true)
   if(b.hidden)return
   const edgeRow=x<.035?left++:x>.965?right++:0
   b.style.left=Math.min(94,Math.max(6,x*100))+'%';b.style.top=(off?32+edgeRow*9:y*100)+'%'
   if(off)b.textContent=x<.035?'‹':'›'
   else b.textContent=npc?'•••':tickets?'◆':spots[i][2]?.startsWith('>')?'➜':'✧'
   const dist=Math.abs(player.x-pos)
   if(dist<best){near=i;best=dist}
  })
  for(let i=0;i<buttons.length;i++)buttons[i].classList.toggle('near',i===near)
  const objective=tickets?(count()<3?'Ticket scraps   '+count()+' / 3':'Bring the ticket back'):directions[id]
  $('guide').textContent=near===null?objective+'    ·    A / D  or tap':('[ E ]   '+spots[near][1])
  if(pick!==null&&Math.abs(aim-player.x)<.004){use(pick);return}
 })
}
function station(){explore('train',true)}
function proceed(){
 if(document.body.classList.contains('away')){document.body.classList.remove('away');autoNext();return}
 if(interact)return interact()
 if(skip)skip()
 else if(performance.now()>=gateTime)advance?.()
}
$('guide').onclick=e=>{e.stopPropagation();interact?.()}
$('scene').onclick=e=>{if(!interact&&!e.target.closest('button,#field'))proceed()}
document.onkeydown=e=>{
 if(!active||paused)return
 if(e.key==='Escape'){e.preventDefault();$('menu').click();return}
 const k=e.key.toLowerCase()
 if(interact&&['a','d','arrowleft','arrowright'].includes(k)){keys.add(k);e.preventDefault();return}
 if(e.target.closest('header,footer,button')&&k!=='e'&&!interact)return
 if(k==='e'||e.key==='Enter'||e.code==='Space'){
  e.preventDefault();if(!e.repeat)proceed()
 }
 if(!e.repeat&&/^[1-6]$/.test(e.key)&&!skip&&!interact)$('options').children[+e.key-1]?.click()
}
document.onkeyup=e=>keys.delete(e.key.toLowerCase())
addEventListener('blur',()=>keys.clear())
const directions={lobby:'Talk to the girl at reception',leaveLobby:'Leave through the right door',train:'Find the girl in the white hat',leaveTrain:'Take the staff passage',booth:'Answer the phone',toScreens:'Check the monitors',toHall:'Find the lit door',toUmi:'Wake the computer',toNight:'Talk to the younger sister',toBed:'Sit with her',toOffice:'Read his computer',toDoor:'Find the way out'}
