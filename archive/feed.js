// All maps share a common walk line and are rendered in whole pixels.
const feed=(()=>{
 const cv=document.getElementById('feed'),ctx=cv.getContext('2d',{alpha:false})
 const sheets=[0,1,2,3].map(n=>{const im=new Image();im.src=n===2?'archive/cast.webp':'archive/p'+n+'.webp';return im})
 const W=828,H=462,world=document.createElement('canvas'),c=world.getContext('2d')
 world.width=W;world.height=H
 const sprites=[]
 let bg=1,actor='',quiet=false,layer=null,loaded=false,last=0,cut=0,tear=0,cam=.5,clock=0
 let origin=0,width=W,top=0,height=H,player=null,npcs=[]
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 function prepare(){
  for(let i=0;i<3;i++){
   const s=document.createElement('canvas')
   s.width=90;s.height=180
   const t=s.getContext('2d')
   t.drawImage(sheets[2],i*90,0,90,180,0,0,90,180)
   sprites.push(s)
  }
 }
 function resize(){
  cv.width=Math.min(1180,Math.round(558*innerWidth/innerHeight))
  cv.height=Math.round(cv.width*innerHeight/innerWidth)
  ctx.imageSmoothingEnabled=false
 }
 function sprite(i,x,y,dir,phase,walking=false,shadow=false){
  const s=sprites[i]
  x=Math.round(x*W);y=Math.round(y*H)
  c.save()
  c.fillStyle='#0a0a1d9c';c.beginPath();c.ellipse(x,y-2,39,6,0,0,Math.PI*2);c.fill()
  c.translate(x,y);c.scale(-dir,1)
  if(shadow)c.filter='brightness(.22) saturate(.6)'
  const bob=walking?Math.round(Math.abs(Math.sin(phase))*4):quiet?0:Math.round(Math.sin(clock/550+i*2))
  if(i===2&&walking){
   // Plant the outside foot before the other knee lifts.
   for(const leg of [0,1]){
    const a=phase+leg*Math.PI,step=Math.sin(a),lift=Math.max(0,-Math.cos(a))
    const hip=leg?2:-13
    c.save();c.translate(hip,-75-bob)
    c.rotate(step*.39-lift*.25)
    c.drawImage(s,leg?43:22,102,24,40,-9,-1,24,40)
    c.translate(0,35);c.rotate(lift*.62)
    c.drawImage(s,leg?43:22,136,24,44,-10,-1,24,44)
    c.restore()
   }
   c.drawImage(s,0,0,90,109,-45,-180-bob,90,109)
  }else{
   c.drawImage(s,0,0,90,105,-45,-180-bob,90,105+bob)
   c.drawImage(s,0,105,90,75,-45,-75,90,75)
  }
  c.restore()
 }
 function weather(){
  if(quiet)return
  if([0,1,2,3,6,7].includes(bg)){
   const windows=[[0,.34],[0,1],[0,.15],[.07,.86],[0,0],[0,0],[.62,.89],[.45,.72]][bg]
   c.strokeStyle='#b2caff4c';c.lineWidth=1;c.beginPath()
   for(let i=0;i<250;i++){
    const x=((i*97)%829)/W,y=(i*163+clock*(.23+(i%9)*.022))%(bg===1?H:225)
    if(x<windows[0]||x>windows[1])continue
    c.moveTo(x*W,y);c.lineTo(x*W-1,y+6+i%5)
   }
   c.stroke()
  }
  if(bg===0||bg===7){
   const x=bg===0?592:408
   c.fillStyle='#fff1cb55'
   for(let i=0;i<22;i++){const t=(clock/64+i*3)%48;c.fillRect(x+Math.sin(t*.16)*4+i%4,239-t,1,1)}
  }
 }
 function draw(now){
  requestAnimationFrame(draw)
  if(!loaded||document.hidden||now-last<16)return
  const delta=Math.min(60,now-last);last=now
  if(!document.getElementById('journal').open)clock+=delta
  c.fillStyle='#060916';c.fillRect(0,0,W,H)
  if(bg>=0){
   c.drawImage(sheets[bg>>2],(bg%2)*836+4,Math.floor(bg%4/2)*470+4,W,H,0,0,W,H)
   weather()
   if(!player&&bg===1){
    sprite(1,.754,.856,-1,0);sprite(0,.877,.861,-1,0)
   }
   if(player){
    for(const npc of npcs){
     sprite(npc.i,npc.x,.863,player.x>npc.x?1:-1,0,false,npc.shadow)
    }
    if(!player.hidden)sprite(2,player.x,.902,player.dir,player.phase,player.moving)
   }
  }
  if(layer)layer(c,W,H,now)
  const aspect=cv.width/cv.height
  width=Math.min(W,Math.max(382,aspect*H))
  height=width/aspect
  const goal=player?player.focus??player.x:.79
  cam+=quiet?goal-cam:(goal-cam)*Math.min(1,delta/160)
  origin=Math.round(clamp(cam*W-width/2,0,W-width))
  top=height>H?Math.round((H-height)*.34):Math.round((H-height)*.73)
  ctx.fillStyle='#0c0e20';ctx.fillRect(0,0,cv.width,cv.height)
  ctx.drawImage(world,origin,top,width,height,0,0,cv.width,cv.height)
  if(tear&&now-tear<245&&!quiet){
   for(let j=0;j<9;j++){
    const y=Math.floor((.22+Math.random()*.42)*cv.height)
    ctx.drawImage(cv,0,y,cv.width,3+j,(Math.random()-.5)*cv.width*.076,y,cv.width,3+j)
   }
  }
  if(cut&&now-cut<430&&!quiet){
   ctx.fillStyle='rgba(6,8,19,'+(1-(now-cut)/430)+')';ctx.fillRect(0,0,cv.width,cv.height)
  }
 }
 Promise.all(sheets.map(s=>s.decode())).then(()=>{prepare();loaded=true;requestAnimationFrame(draw)}).catch(()=>document.getElementById('black').textContent='Open this story through the local preview or GitHub Pages.')
 resize();addEventListener('resize',resize)
 return {
  scene(n,s='',effect=''){
   layer=null
   if(n!==bg){cut=effect==='rupture'?0:performance.now();bg=n}
   actor=s
  },
  cast(p,others){player=p;npcs=others},
  position(x,y){return [(x*W-origin)/width,(y*H-top)/height]},
  worldX(x){return (origin+width*x)/W},
  glitch(){tear=performance.now()},
  quiet(v){quiet=v},
  layer(fn){layer=fn},
  monitor(g,t){
   for(const x of [318,410,505]){
    g.save();g.globalAlpha=.85
    g.fillStyle='#070913';g.fillRect(x,167,67,55)
    if(quiet||t<1230||t>1440)g.drawImage(sheets[3],1150,621,120,89,x,167,67,55)
    g.restore()
   }
  }
 }
})()
