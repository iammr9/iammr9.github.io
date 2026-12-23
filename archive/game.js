'use strict'
const $=id=>document.getElementById(id)
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('archive.'+k))??d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem('archive.'+k,JSON.stringify(v))}catch{}}
let run=read('save',null), cleared=read('ends',[]), records=read('records',[])
let calm=read('calm',matchMedia('(prefers-reduced-motion: reduce)').matches),sound=read('sound',true)
let ctx,bus,drone,typing,fx,active=false,skip,advance,round,signals,last=-1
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
  if(!active||document.hidden||!sound)return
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
function settings(){
 $('audio').textContent=sound?'เสียง เปิด':'เสียง ปิด'
 $('motion').textContent=calm?'ลดภาพแทรก ✓':'ลดภาพแทรก'
 document.body.classList.toggle('calm',calm)
 $('dust').hidden=calm
 if(calm){clearTimeout(fx);$('portrait').style.backgroundPosition=facePos(currentFace)}
 if(bus)bus.gain.value=sound?.32:0
}
document.onvisibilitychange=()=>{if(ctx)document.hidden?ctx.suspend():ctx.resume()}
$('audio').onclick=()=>{sound=!sound;save('sound',sound);if(active)initSound();settings()}
$('motion').onclick=()=>{calm=!calm;save('calm',calm);settings()}
const facePos=s=>(/[bB]/.test(s)?'99.8%':'0.2%')+' '+(/[AB]/.test(s)?'99.8%':'0.2%')
let currentFace=''
function haunt(bg){
 $('room').classList.toggle('haunt',bg===0||bg===3||bg===7)
 $('room').style.setProperty('--where',bg===0?'87%':bg===3?'43%':'84%')
 $('room').style.setProperty('--height',bg===0?'38%':bg===3?'38%':'43%')
}
haunt(0)
settings()
function reveal(){
 $('black').classList.add('gone');$('black').inert=true
 $('home').inert=false
 removeEventListener('pointermove',reveal)
}
$('home').inert=true
$('black').onclick=reveal
addEventListener('pointermove',reveal)
setTimeout(reveal,4200)
if(run&&story[run.id]){
 $('resume').hidden=false
 $('resume').textContent='เล่นต่อ  /  '+chapters[story[run.id][0]]
 $('resume').onclick=()=>start(run)
}
$('new').onclick=()=>start({id:'wake',flags:{}})
$('logs').onclick=()=>{
 $('entries').textContent='ความทรงจำ  '+records.length+' / 8\n'+Object.entries(memories).map(([k,v])=>records.includes(k)?'◆ '+v:'◇ ———').join('\n')+'\n\nฉากจบ  '+cleared.length+' / 6\n'+endings.map((e,i)=>cleared.includes(i)?'◆ '+e:'◇ ———').join('\n')
 $('journal').showModal()
}
$('close').onclick=()=>$('journal').close()
function start(data){
 run=data;active=true;initSound()
 $('home').hidden=true;$('scene').hidden=false;document.body.classList.add('play')
 go(run.id)
}
function peek(face='B'){
 if(calm)return
 let el=$('watch')
 el.style.backgroundPosition=facePos(face)
 el.classList.remove('peek');void el.offsetWidth;el.classList.add('peek')
 tone(47,.7,.18)
}
function paint(bg,s,effect){
 clearTimeout(fx)
 const room=$('room'),portrait=$('portrait')
 room.hidden=bg<0
 room.style.backgroundImage='url(archive/'+(bg<4?0:2)+'.webp)'
 room.style.backgroundPosition=(bg%2?'99.8%':'0.2%')+' '+(bg%4>1?'99.8%':'0.2%')
 room.style.filter=bg===5?'brightness(.87)':'none'
 if(last!==bg){
  haunt(bg)
  $('watch').classList.remove('peek')
  if(!calm)room.animate([{opacity:.22},{opacity:1}],{duration:700})
  if(drone)drone.frequency.setTargetAtTime([65,73,49,43,131,38,62,55][bg]||45,ctx.currentTime,.35)
  last=bg
 }
 currentFace=s
 portrait.hidden=!/^[aAbB]$/.test(s)
 portrait.style.backgroundPosition=facePos(s)
 if(calm)return
 if(effect==='peek')fx=setTimeout(()=>peek(s==='a'?'A':'B'),920)
 if(effect==='flick')fx=setTimeout(()=>{
  portrait.style.backgroundPosition=facePos(s.toUpperCase());tone(72,.18,.17,0,'triangle')
  fx=setTimeout(()=>portrait.style.backgroundPosition=facePos(s),360)
 },1170)
}
let gateTime=0
function render(ch,bg,s,line,choices,inset='',effect=''){
 clearInterval(typing);skip=null;advance=null
 $('chapter').textContent=String(ch).padStart(2,'0')+' / '+chapters[ch]
 paint(bg,s,effect)
 if(effect==='knock')[0,.22,.9].forEach(t=>tone(98,.22,.36,t,'triangle'))
 $('terminal').textContent=inset
 $('who').textContent=names[s]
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
 if(calm){if(hz)tone(hz);done();return}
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
 const opts=[['บอกเขาว่าทุกคนสบายดี','lie'],['อยู่กับน้องอีกห้านาที','stay'],['ปล่อยให้ทุกอย่างพัง เรียกเขากลับมา','break']]
 if(f.caught||f.erase||f.wrong)opts.push(['ให้ระบบจัดเก็บทุกคน','archive'])
 if(f.honest&&(f.hand||f.glasses||f.aid||f.coffee)&&(f.log||f.copies||f.letter))opts.unshift(['จะเล่าให้เขาฟังทุกอย่าง','truth'])
 if(f.voice&&f.heard&&f.letter)opts.unshift(['เปิดไฟล์คำทักทายที่กู้คืนให้ทั้งคู่ฟัง','secret'])
 return opts
}
function go(id){
 $('rail').hidden=true
 if(id.startsWith('end')){
  const n=Number(id.slice(3))
  if(!cleared.includes(n))cleared.push(n)
  save('ends',cleared);save('save',null)
  const notes=['We lied.','WELCOME BACK, VISITOR_03','0 UNREGISTERED ASSETS REMAINING','BACKUP RESTORED','Two people are still waiting for you.','PLAYING   morning_02.wav    ↻']
  render(10,n===5?4:-1,'',notes[n],[['ไปหน้า Bio  ↗',()=>location.assign('bio.html?ending='+n)],['กลับหน้าหลัก',()=>location.reload()]])
  $('who').textContent='ENDING 0'+(n+1)+'  /  '+endings[n]
  return
 }
 run.id=id;save('save',run)
 const [ch,bg,s,line,next,inset,effect]=story[id]
 if(next==='@walk'){station();return}
 if(next==='@watch'){
  round=0;signals=[0,1,2,Math.floor(Math.random()*3),Math.floor(Math.random()*3)]
  watch();return
 }
 const opts=next==='@end'?finalChoices(run.flags):typeof next==='string'?[['ต่อไป  ▸',next]]:next
 render(ch,bg,s,line,opts.map(choose),inset,effect)
}
function watch(){
 const cue=signals[round],msg=['• •     •','• • • •','◉   ◉'][cue]
 const desc=['สองครั้ง หยุด แล้วอีกหนึ่งครั้ง','เคาะติดกันสี่ครั้ง','มีดวงตาคู่หนึ่งอยู่ในจอ'][cue]
 if(cue!==2)(cue?[0,.19,.38,.57]:[0,.2,.85]).forEach(t=>tone(98,.2,.36,t,'triangle'))
 const hints=run.flags.ticket?['เปิดได้','อย่าเปิด','ตัดภาพ'][cue]:''
 render(7,2,'',desc+(hints?'   /   เสียงจากรถไฟ “'+hints+'”':''),['เปิดประตู','ล็อกประตู','ตัดภาพ'].map((v,i)=>[v,()=>{
  if(i!==cue){go('breach');return}
  tone(430);round++
  if(round===5)go('monster');else watch()
 }]),'CAM 07    '+(round+1)+' / 5\n'+msg,cue===2?'peek':'')
}
// Small station walk with a pixel visitor.
function station(){
 const rail=$('rail'),sprite=$('walker'),c=sprite.getContext('2d')
 let x=47,target=x,tick=0,previous=0
 const pieces=[12,37,83].map(pos=>{
  const el=document.createElement('i')
  el.style.left=pos+'%';rail.append(el)
  return {el,pos}
 })
 rail.hidden=false
 const [ch,bg,s,line]=story.walk
 render(ch,bg,s,line,[['เดินไปยังตั๋วใบถัดไป',()=>{const p=pieces.find(t=>t.el.isConnected);if(p)move(p.pos)}],['ข้ามการเดิน',()=>{pieces.forEach(p=>p.el.remove());go('ticket')}]], '01 / TICKET    0 of 3')
 function move(dest){target=Math.max(4,Math.min(96,dest))}
 rail.onclick=e=>move(e.clientX/innerWidth*100)
 function arrows(e){
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();move(target+(e.key==='ArrowRight'?12:-12))
  }
 }
 addEventListener('keydown',arrows)
 function frame(now){
  if(run.id!=='walk'){removeEventListener('keydown',arrows);return}
  const delta=Math.min(60,now-previous);previous=now
  if(x!==target){
   tick+=delta
   sprite.style.scale=target<x?'-1 1':'1'
   x+=Math.sign(target-x)*Math.min(Math.abs(target-x),delta*.032)
  }
  sprite.style.left=x+'%'
  c.clearRect(0,0,24,36)
  function rect(color,...args){c.fillStyle=color;c.fillRect(...args)}
  const step=x===target?0:Math.round(Math.sin(tick/85)*2)
  const y=calm?0:Math.round(Math.sin(now/360))
  rect('#080710',6+step,27,4,9);rect('#080710',14-step,27,4,9)
  rect('#151426',6,13+y,12,17);rect('#17172b',4,21+y,16,9)
  rect('#373448',5,16+y,2,12);rect('#090818',8,1+y,9,14)
  rect('#0a0916',5,4+y,14,9);rect('#343145',6,3+y,6,2)
  rect('#b6583e',5,14+y,13,2);rect('#813832',1,17+y,7,2)
  rect('#fff3c8',16,8+y,2,2)
  for(const part of pieces)if(part.el.isConnected&&Math.abs(part.pos-x)<3){
   part.el.remove();tone(590,.26)
   const count=pieces.filter(p=>!p.el.isConnected).length
   $('terminal').textContent='01 / TICKET    '+count+' of 3'
   if(count===2)peek()
   if(count===3){skip?.();go('ticket')}
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
$('panel').onclick=e=>{if(!e.target.closest('button'))skip?.()}
document.onkeydown=e=>{
 if(e.repeat||!active||$('journal').open||e.target.closest('header'))return
 if(e.key==='Enter'||e.code==='Space'){
  if(e.target.closest('button')&&!skip)return
  e.preventDefault()
  if(skip)skip();else if(performance.now()>=gateTime)advance?.()
 }
 if(/^[1-6]$/.test(e.key))$('options').children[+e.key-1]?.click()
}
// A movement opposite the cursor at the edge of the surveillance feed.
let nextShadow=0
document.addEventListener('pointermove',e=>{
 if(!active||calm||![2,3,6].includes(last)||performance.now()<nextShadow)return
 if(e.clientX<innerWidth*.25){
  nextShadow=performance.now()+18000
  peek(last===3?'A':'B')
 }
})
const dust=$('dust'),g=dust.getContext('2d')
const motes=Array.from({length:78},()=>[Math.random(),Math.random(),Math.random()*1.4])
function resize(){dust.width=innerWidth;dust.height=innerHeight}
resize();addEventListener('resize',resize)
setInterval(()=>{
 if(calm||document.hidden)return
 g.clearRect(0,0,dust.width,dust.height)
 for(const m of motes){
  m[1]=(m[1]+.0003*m[2])%1
  g.fillStyle='rgba(255,231,196,'+m[2]*.5+')'
  g.fillRect(m[0]*dust.width+Math.sin(m[1]*9)*24,m[1]*dust.height,m[2],m[2])
 }
},50)
