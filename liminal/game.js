'use strict'
const $=s=>document.querySelector(s), D=TRANSFER, canvas=$('#world'), ctx=canvas.getContext('2d',{alpha:false})
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), abs=Math.abs, R=Math.round
let W=480,H=270,cam=0,base=22,mode='load',room=0,x=61,dir=1,distance=0,walking=false,velocity=0
let walkTo=null,queued=null,near=null,popup='',now=0,elapsed=0,roomTime=0
let signal='',phase=0,progress=0,grace=0,failed=0,anchor=507,returned=0
let door=0,jump=null,tear=0,shadow=0,notify=0,tracePin=false,blink=0,lastPaint=0
let keys=new Set(),markerList=[],progressRooms=[0,0,0,0],tracked=new Set([0])
const names=D.people.map(p=>p[0])
const asset=src=>{
  const img=new Image()
  img.src='liminal/'+src+'?v=2'
  return img
}
const rooms=[0,1,2].map(i=>asset(navigator.connection?.saveData?'s'+i+'.png':'room'+i+'.webp'))
const sprites=[...names,'walk'].map(name=>asset(name+'.webp'))
const faces=names.map(name=>asset(name+'.png'))
const assets=[...rooms,...sprites,...faces]
let pixels=1
const pref=(key,val)=>{
  try{
    if(val!==undefined)localStorage.setItem('null-transfer.'+key,val?'1':'0')
    return localStorage.getItem('null-transfer.'+key)
  }catch{return null}
}
let quiet=pref('mute')==='1',reduced=(pref('reduce')??(matchMedia('(prefers-reduced-motion: reduce)').matches?'1':'0'))==='1'
const sounds=['air','key','fault'].map(name=>new Audio('liminal/'+name+'.mp3'))
sounds[0].loop=true
function sound(i,volume=1){
  if(quiet||document.hidden)return
  const a=sounds[i];a.volume=volume
  if(i)a.currentTime=0
  a.play().catch(()=>{})
}
function ambience(){
  if(quiet||document.hidden||mode==='opening'||mode==='load'||mode==='end')sounds[0].pause()
  else sound(0,popup==='pause'?.17:.69)
}
function glitch(time=.28,vol=.23){
  tear=reduced?0:time
  if(vol)sound(2,vol)
}
function resize(){
  const r=canvas.getBoundingClientRect()
  W=R(H*r.width/r.height)
  // Game coordinates stay constant. Only the backing store follows display density.
  const density=Math.min(2160/r.height,3072/r.width,window.devicePixelRatio||1)
  canvas.width=R(r.width*density);canvas.height=R(r.height*density)
  pixels=canvas.height/H
  ctx.setTransform(canvas.width/W,0,0,pixels,0,0)
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='low'
  cam=targetCamera()
  if(mode==='play'){placeUI();render()}
}
function targetCamera(){
  return R(clamp(x-W/2+dir*Math.min(29,W*.12),0,557-W))
}
function stop(){
  keys.clear();walkTo=queued=null;walking=false;velocity=0
}
function message(msg,t=3,err=false){
  const el=$('#toast');el.textContent=msg;el.className=err?'error':''
  notify=t;el.hidden=!msg
}
function showUI(){
  const hide=mode!=='play'||!!popup||!!jump
  for(const id of ['hud','foot','marks'])$('#'+id).hidden=hide
  $('#toast').hidden=hide||notify<=0
  $('#signal').hidden=hide||room!==2
  $('#near').hidden=hide||!near
  $('#film').hidden=mode==='opening'||mode==='load'
  $('#enter').hidden=mode!=='opening'||elapsed<2.45
}
function openCard(kind,meta,title,desc,picture,buttons){
  stop()
  popup=kind;showUI()
  $('#shade').hidden=false
  $('#shade').className=kind==='talk'?'talk':''
  $('#card').className=kind
  $('#meta').textContent=meta
  $('#heading').textContent=title;$('#desc').textContent=desc
  $('#close').hidden=mode==='end'&&kind==='finish'
  $('#face').hidden=picture===null
  if(picture!==null){
    $('#face').src=faces[picture].src
    $('#face').alt=D.people[picture][1]
  }
  const nodes=buttons.map(([label,fn,pic],i)=>{
    const b=document.createElement(typeof fn==='string'?'a':'button')
    if(typeof fn==='string')b.href=fn
    else b.onclick=()=>{sound(1,.28);fn()}
    b.textContent=label
    if(pic!==undefined){
      const img=new Image();img.alt=label;img.src=faces[pic].src
      b.replaceChildren(img);b.title=label
    }
    return b
  })
  $('#buttons').replaceChildren(...nodes)
  nodes[0].focus({preventScroll:true})
  ambience()
}
function closeCard(){
  if(mode==='end'){finish();return}
  popup='';$('#shade').hidden=true;showUI();canvas.focus({preventScroll:true});ambience()
}
function objective(){
  return [
    progress?'Enter the middle passage.':'Match the ticket machine to the sign above the seats.',
    progress===3?'Enter the door on the right.':'Trace the seven screens. Disconnect the odd one out.  '+progress+' / 3',
    'Reach the left exit. Stop before the red light.',
    'Step through the doorway between the sisters.'
  ][room]
}
function pause(){
  openCard('pause','Null Transfer   /   '+D.places[room],'Paused',objective()+'\n\nA / D    Move     ·     E    Use     ·     Space    Trace\nTap a person, object or doorway to walk there.',0,[
    ['Resume',closeCard],['Audio '+(quiet?'off':'on'),()=>{quiet=!quiet;pref('mute',quiet);pause()}],
    ['Effects '+(reduced?'low':'full'),()=>{reduced=!reduced;pref('reduce',reduced);tear=0;pause()}],
    ['Signals ('+tracked.size+')',()=>gallery(0)],['Restart',()=>openCard('check','Null Transfer','Restart from the door?','You’ll lose this run.',null,[['Keep playing',closeCard],['Restart',restart]])],['Bio ↗','bio.html']
  ])
}
function gallery(i){
  let [,name,sig]=D.people[i]
  openCard('gallery','Signal scan   /   '+String(i).padStart(2,'0'),name,sig,i,[...Array.from(tracked).sort().map(j=>[D.people[j][1],()=>gallery(j),j]),['Back',mode==='end'?finish:pause]])
}
function finish(){
  mode='end';stop();ambience()
  tracked=new Set([0,1,2,3,4])
  openCard('finish','Null Transfer    /    03 of 03','Loop closed','Three rooms cleared. Five signals recorded.',0,
    [['View signals',()=>gallery(0)],['Play again',restart],['Open bio ↗','bio.html']])
}
function restart(){
  closeForReset()
  mode='opening';stop();tracePin=false;elapsed=door=tear=notify=0;tracked=new Set([0]);returned=0
  progressRooms.fill(0);room=0;near=jump=null;ambience();showUI()
}
function closeForReset(){popup='';$('#shade').hidden=true;canvas.focus({preventScroll:true})}
function begin(){
  if(mode!=='opening'||elapsed<1.35)return
  mode='entering';stop();door=0;glitch(.26,.35);showUI();ambience();canvas.focus()
}
function travel(to){
  if(jump)return
  stop();jump={to,t:0,loaded:false}
  tracePin=false;glitch(.18,.22);showUI()
}
function arrive(n){
  mode='play';room=n;progress=progressRooms[n];roomTime=phase=failed=grace=shadow=0
  x=anchor=D.start[n];dir=D.facing[n];cam=targetCamera();stop();near=null
  $('#sector').textContent=String(n%3+1).padStart(2,'0')
  $('#room').textContent=D.places[n]
  $('#move').innerHTML='<kbd>A</kbd><kbd>D</kbd> Move'
  $('#act').innerHTML='<kbd>E</kbd> Use'
  if(!n)message('Walk up to a signal or tap it.',4.3)
  if(n===1)message('Trace the screens. Find the one that reads 1.',5)
  if(n===2)message('Head left. Stop moving before the light turns red.',3.2)
  if(n===3){message('return  0x00    /    5 signals',2.45);tracked.add(1);tracked.add(2)}
  if(n===0)tracked.add(1)
  if(n===1)tracked.add(2)
  signal='';if(n===2)updatePool(0,0)
  makeMarkers();placeUI();showUI()
}
function tracing(){return (tracePin||keys.has('Space'))&&mode==='play'&&!popup&&!jump}
function toggleTrace(){
  tracePin=!tracePin
  sound(1,.2)
  if(tracePin&&room===1&&progress<3)message('Disconnect the screen showing 1.',2)
}
function points(){
  const p=D.spots[room].slice()
  if(room===1&&progress<3)D.terminals.forEach((x,i)=>p.push(['pc'+i,x,169,'Disconnect']))
  return p
}
function makeMarkers(){
  markerList=points().map(p=>{
    let b=document.createElement('button');b.innerHTML='<i></i>'
    b.ariaLabel=p[3]+(p[0].startsWith('pc')?' '+(+p[0][2]+1):'')
    b.dataset.spot=p[0];b.onclick=()=>go(p)
    return [b,p]
  })
  $('#marks').replaceChildren(...markerList.map(m=>m[0]))
}
function placeUI(){
  if(mode!=='play'||popup||jump)return
  const trace=tracing(),button=$('#near')
  $('#trace').setAttribute('aria-pressed',String(trace))
  let best=Infinity;near=null
  for(const [,p] of markerList){
    const d=abs(p[1]-x)
    if(p[0]==='younger'&&room===1&&trace&&progress<3)continue
    if(p[0].startsWith('pc')&&!trace&&abs(x-158)<26)continue
    if(d<best&&d<=(p[0].startsWith('pc')?26:31)){best=d;near=p}
  }
  for(const [b,p] of markerList){
    let tx=p[1]-cam
    b.hidden=p===near||tx<0||tx>W||p[0].startsWith('pc')&&!trace||room===2&&x>160||trace&&p[0]==='younger'&&room===1&&progress<3
    if(!b.hidden){
      b.style.left=100*tx/W+'%';b.style.top=100*(p[2]-base)/H+'%'
      b.classList.toggle('target',queued===p||trace&&!p[0].startsWith('pc'))
    }
  }
  button.hidden=!near
  if(near){
    const pad=R(W*Math.min(.4,74/canvas.clientWidth))
    button.style.left=100*clamp(near[1]-cam,pad,W-pad)/W+'%'
    button.style.top=100*(Math.min(near[2],141)-base)/H+'%'
    const pc=near[0].startsWith('pc')
    const label=pc?(trace?'Disconnect · '+(+near[0][2]===D.faults[progress]?1:0):'Trace'):near[3]
    if(button.dataset.spot!==near[0]||button.dataset.label!==label){
      button.innerHTML='<kbd>E</kbd>'+label;button.dataset.spot=near[0];button.dataset.label=label
    }
  }
}
function go(p){
  if(mode!=='play'||popup||jump)return
  canvas.focus({preventScroll:true})
  if(near===p||abs(p[1]-x)<20){activate(p);return}
  queued=p
  walkTo=p[1]+(x<p[1]?-1:1)*(p[0].startsWith('pc')?21:29)
}
function pickGate(id){
  closeCard()
  if(id==='03'){
    progress=progressRooms[0]=1;shadow=2.3;tracked.add(3)
    glitch(.16,.19);message('03   /   Middle passage open.',3.2)
  }else{
    failed++;glitch(.25,.3);shadow=2;tracked.add(3)
    message('Route rejected. Check the sign above the seats.',3.25,true)
  }
}
function activate(p=near){
  if(!p){message(objective(),2.5);return}
  const held=keys.has('Space')
  stop();if(held)keys.add('Space')
  notify=0;$('#toast').hidden=true
  const [id,tx]=p;dir=tx<x?-1:1
  sound(1,.32)
  if(id==='elder'||id==='younger'){
    const who=id==='elder'?1:2
    if(abs(tx-x)<26)x=tx-dir*26
    render()
    return openCard('talk',D.people[who][2],D.people[who][1],D.talk(id,room,progress),who,[['Continue',closeCard]])
  }
  if(id==='board')return message('GATE  03   /   Route via ticket machine →',4)
  if(id==='kiosk'){
    if(progress)return message(objective())
    return openCard('dial','Routing console    /    01','Select a gate','Match the sign above the seats.',null,D.gates.map(n=>[n,()=>pickGate(n)]))
  }
  if(id==='gate')return progress?travel(1):message('No route. Use the machine on the right.',3)
  if(id.startsWith('pc')){
    if(!tracing()){toggleTrace();placeUI();return}
    const ok=+id[2]===D.faults[progress]
    tracked.add(3);shadow=2.25
    if(!ok){failed++;glitch(.25,.31);message('0   /   Wrong terminal. Find the 1.',2.5,true);return}
    progressRooms[1]=++progress;glitch(.14,.17)
    if(progress===3){tracePin=false;near=null;makeMarkers();message('3 / 3    Door unlocked →',3)}
    else message(progress+' / 3    Signal moved.',1.8)
    placeUI();return
  }
  if(id==='exit')return progress===3?travel(2):message(objective())
  if(id==='drain')return travel(3)
  if(id==='return')return travel(4)
}
function updatePool(dt,intent){
  phase+=dt
  const t=(phase+1.1)%5.9
  let next=t<3.42?'clear':t<4.38?'warn':'danger'
  if(next!==signal){
    signal=next
    const el=$('#signal');el.className=signal
    el.querySelector('span').textContent={clear:'Move left',warn:'Stop now',danger:'Stay still'}[signal]
    if(signal==='warn')sound(1,.42)
    if(signal==='danger'){
      shadow=1.52;tracked.add(4);glitch(.09,.12)
      if(walkTo!==null){walkTo=queued=null;velocity=0}
    }
  }
  if(next==='danger'&&t>4.58&&intent&&x>80&&grace<=0){
    failed++;grace=1.38;tear=0;anchor=Math.max(anchor,100)
    stop();x=anchor;cam=targetCamera();blink=.42;glitch(.25,.32)
    message('Motion detected. Wait for the green light.',2.25,true)
    return true
  }
  if(signal!=='danger')for(const col of [428,362,232,103])if(x<=col)anchor=Math.min(anchor,col)
  return false
}
function update(dt){
  if(popup)return
  now+=dt
  tear=Math.max(0,tear-dt);shadow=Math.max(0,shadow-dt);blink=Math.max(0,blink-dt)
  if(mode==='opening'){
    elapsed+=dt
    if(elapsed>=2.45)$('#enter').hidden=false
    return
  }
  if(mode==='entering'){
    door+=dt
    if(door>=.85){arrive(0);blink=.32}
    return
  }
  if(mode!=='play')return
  if(jump){
    jump.t+=dt
    if(jump.t>.35&&!jump.loaded){
      if(jump.to===4){jump=null;finish();return}
      arrive(jump.to);jump.loaded=true
    }
    if(jump.t>.79){jump=null;showUI()}
    return
  }
  roomTime+=dt;notify-=dt;grace-=dt
  $('#toast').hidden=notify<=0
  let dx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
  if(dx!==0)walkTo=queued=null
  if(walkTo!==null)dx=Math.sign(walkTo-x)
  if(room===2){
    if(updatePool(dt,dx))return
    if(signal==='danger'&&grace>0){dx=0;walkTo=queued=null}
  }
  if(!dx)velocity=0
  else{
    if(dir!==dx)velocity=0
    dir=dx
    velocity=Math.min(86,velocity+dt*770)
  }
  let step=velocity*dt
  const before=x
  const done=walkTo!==null&&abs(x-walkTo)<=step+.15
  x=clamp(done?walkTo:x+step*dx,30,525)
  walking=abs(before-x)>.001
  distance+=abs(x-before)
  if(!walking)distance=0
  if(done){
    let hit=queued;walkTo=queued=null;walking=false
    if(hit)activate(hit)
  }
  if(!room&&x>328&&!returned){
    returned=1;shadow=2.6;tracked.add(3)
  }
  cam+=(targetCamera()-cam)*(reduced?1:1-Math.exp(-dt*6.8))
  placeUI()
}
function input(e){
  if(e.metaKey||e.ctrlKey||e.altKey)return
  const k=e.code
  if(!['KeyA','KeyD','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','KeyE','Space','Enter','Escape','Tab','Digit1','Digit2','Digit3'].includes(k))return
  if(popup){
    if(e.repeat)return e.preventDefault()
    let bs=[...$('#buttons').children],cur=bs.indexOf(document.activeElement)
    if(k==='Escape'){e.preventDefault();closeCard()}
    else if(k==='Tab'||k.startsWith('Arrow')||k==='KeyA'||k==='KeyD'){
      e.preventDefault()
      let back=e.shiftKey||['ArrowLeft','ArrowUp','KeyA'].includes(k)
      bs[(cur+(back?-1:1)+bs.length)%bs.length].focus()
    }else if(k==='KeyE'||k==='Space'||k==='Enter'){
      e.preventDefault();(bs[cur]||bs[0]).click()
    }else if(k.startsWith('Digit')){e.preventDefault();bs[+k[5]-1]?.click()}
    return
  }
  if(k==='Tab')return
  if(k==='Enter'&&document.activeElement.tagName==='BUTTON'&&document.activeElement.offsetParent)return
  e.preventDefault()
  if(e.repeat||jump)return
  if(mode==='opening'&&['KeyE','Space','Enter'].includes(k))return begin()
  if(mode!=='play')return
  if(k==='Escape')return pause()
  if(k==='KeyE'||k==='Enter'){placeUI();return activate()}
  keys.add(k)
}
window.addEventListener('keydown',input)
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',stop)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&mode==='play'&&!popup&&!jump)pause()
  ambience()
})
$('#pause').onclick=pause;$('#trace').onclick=()=>{toggleTrace();canvas.focus()}
$('#near').onclick=()=>{activate();if(!popup)canvas.focus()}
$('#close').onclick=closeCard;$('#enter').onclick=begin
for(const b of document.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
  b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}
canvas.onpointerdown=e=>{
  if(mode==='opening')return begin()
  if(mode!=='play'||jump||popup)return
  const b=canvas.getBoundingClientRect(),px=(e.clientX-b.left)/b.width*W+R(cam),py=(e.clientY-b.top)/b.height*H+base
  let hit=markerList.map(([,p])=>[p,abs(p[1]-px)+abs(p[2]+40-py)*.24]).filter(([p])=>
    abs(px-p[1])<(p[0].startsWith('pc')?22:30)&&py>=p[2]-10&&py<=((p[0].startsWith('pc'))?212:264)
  ).sort((a,b)=>a[1]-b[1])[0]
  if(hit)go(hit[0])
  else{queued=null;walkTo=clamp(px,30,525)}
}
window.addEventListener('resize',resize)
function frame(ms){
  const dt=clamp((ms-lastPaint)/1000,0,.05)
  lastPaint=ms
  if(!document.hidden&&!popup){update(dt);render()}
  requestAnimationFrame(frame)
}
Promise.all(assets.map(i=>i.decode())).then(()=>{
  resize();restart()
  requestAnimationFrame(frame)
}).catch(()=>{
  message('A room failed to load. Reload to try again.',999,true)
})
