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
 paused=true;pauseAudio()
 $('entries').textContent='MEMORIES   '+records.length+' / 8\n'+Object.entries(memories).map(([k,v])=>records.includes(k)?'◆ '+v:'◇ ———').join('\n')+'\n\nENDINGS   '+cleared.length+' / 6\n'+endings.map((e,i)=>cleared.includes(i)?'◆ '+e:'◇ ———').join('\n')
 $('exit').hidden=!active
 $('journal').showModal()
}
$('close').onclick=()=>$('journal').close()
$('journal').onclose=()=>{paused=false;pauseAudio()}
$('exit').onclick=()=>location.reload()
function start(data){
 run=data;active=true;initSound()
 $('home').hidden=true;$('menu').hidden=false;$('scene').hidden=false
 go(run.id)
}
function glitch(){
 if(calm||paused||document.hidden)return
 feed.glitch();hiss(.22,.32,-.7);tone(52,.32,.16)
 document.body.classList.add('torn')
 setTimeout(()=>document.body.classList.remove('torn'),165)
}
function peek(){
 if(calm||paused||document.hidden)return
 feed.peek();hiss(.85,.045,.95)
}
function paint(bg,s,effect){
 clearTimeout(fx);feed.scene(bg,s)
 if(drone)drone.frequency.setTargetAtTime([65,73,49,43,131,38,62,55][bg]||45,ctx.currentTime,.35)
 if(effect==='peek')fx=setTimeout(peek,760)
 if(effect==='flick')fx=setTimeout(glitch,580)
}
let gateTime=0
function render(ch,bg,s,line,choices,inset='',effect=''){
 clearInterval(typing);skip=null;advance=null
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
  b.textContent=label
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
  if(choices.length===1)advance=choices[0][1]
  $('options').style.visibility='visible'
 }
 skip=done
 if(calm||document.body.classList.contains('playing')){if(hz)tone(hz);done();return}
 typing=setInterval(()=>{
  i+=2;el.textContent=line.slice(0,i)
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
 cleanup();cleanup=()=>{}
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
 run.id=id;save('save',run)
 const [ch,bg,s,line,next,inset,effect]=story[id]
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
  if(i!==cue){go('breach');setTimeout(glitch,80);return}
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
 let pos=0,elapsed=0,held=false,hit=0,alarm=false,cycles=0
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
  const z=pos*.006
  c.drawImage(c.canvas,-w*.42*z,-h*.48*z,w*(1+z),h*(1+z))
  if(alarm){c.fillStyle='#02030566';c.fillRect(0,0,w,h)}
  if(hit>180){run.flags.caught=true;go('caught');glitch()}
  else if(pos>=100)go('safe')
 })
}
function station(){
 let x=.49,target=x,tick=0,direction=1
 const scraps=new Set([.12,.35,.86])
 render(2,1,'',story.walk[3],[['Skip walk',()=>go('ticket')]],'TICKET   0 / 3')
 const field=$('field')
 field.onpointerdown=e=>target=e.clientX/innerWidth
 const arrows=e=>{
  if(!paused&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();target=Math.max(.02,Math.min(.98,target+(e.key==='ArrowLeft'?-.09:.09)))
  }
 }
 addEventListener('keydown',arrows)
 cleanup=()=>{removeEventListener('keydown',arrows);field.onpointerdown=null}
 loop((c,w,h,dt)=>{
  const m=Math.min(1.8,h/225)
  if(x!==target){
   tick+=dt;direction=Math.sign(target-x)
   x+=direction*Math.min(dt*.00033,Math.abs(target-x))
  }
  for(const p of scraps){
   c.fillStyle='#fff0ae';c.fillRect(w*p-4,h*.626,9,5)
   c.fillStyle='#fff1c4';c.fillText('⌄',w*p-3,h*.59)
   if(Math.abs(p-x)<.027){
    scraps.delete(p);tone(590,.26)
    $('terminal').textContent='TICKET   '+(3-scraps.size)+' / 3'
    if(scraps.size===1)peek()
    if(!scraps.size){go('ticket');return}
   }
  }
  c.save();c.translate(Math.floor(w*x),Math.floor(h*.65));c.scale(direction*m,m);c.translate(-12,-36)
  function rect(color,...args){c.fillStyle=color;c.fillRect(...args)}
  const step=x===target?0:Math.round(Math.sin(tick/85)*2)
  const y=calm?0:Math.round(Math.sin(tick/360))
  rect('#080710',6+step,27,4,9);rect('#080710',14-step,27,4,9)
  rect('#151426',6,13+y,12,17);rect('#17172b',4,21+y,16,9)
  rect('#373448',5,16+y,2,12);rect('#090818',8,1+y,9,14)
  rect('#0a0916',5,4+y,14,9);rect('#343145',6,3+y,6,2)
  rect('#b6583e',5,14+y,13,2);rect('#813832',1,17+y,7,2)
  rect('#fff3c8',16,8+y,2,2);c.restore()
 })
}
function proceed(){
 if(skip)skip()
 else if(performance.now()>=gateTime)advance?.()
}
$('scene').onclick=e=>{if(!e.target.closest('button,#field'))proceed()}
document.onkeydown=e=>{
 if(!active||paused)return
 if(e.key==='Escape'){e.preventDefault();$('menu').click();return}
 if(e.target.closest('header,button'))return
 if(e.key==='Enter'||e.code==='Space'){
  e.preventDefault();if(!e.repeat)proceed()
 }
 if(!e.repeat&&/^[1-6]$/.test(e.key)&&!skip)$('options').children[+e.key-1]?.click()
}
let nextShadow=0
document.addEventListener('pointermove',e=>{
 if(!active||calm||paused||!['history','cup','hall','hats','office','wake'].includes(run.id)||performance.now()<nextShadow)return
 if(e.clientX<innerWidth*.21){
  nextShadow=performance.now()+15000
  peek()
 }
})
