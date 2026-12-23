// Low-resolution video compositor. Cache the ink pass; only animate the signal.
const feed=(()=>{
 const out=document.getElementById('feed'),ctx=out.getContext('2d',{alpha:false})
 const buffer=()=>document.createElement('canvas')
 const print=buffer(),bad=buffer(),tape=buffer(),grain=buffer()
 const sheets=[0,1,2].map(n=>{const im=new Image();im.src='archive/'+n+'.webp';return im})
 const dither=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
 const scales=[
  ['030605','0e1817','1c302c','355048','698277','b0b7a0','eee6ca'],
  ['070715','1b172d','34284b','66405a','a95c57','f19068','ffe6ae'],
  ['030607','0a1717','132623','2a463f','577863','9ab393','e1e8c9'],
  ['010405','0c1114','1a252a','33434a','637573','a0afa4','e0dfc7'],
  ['170e17','362432','754747','ae7357','dfa370','ffdfa4','fff4da'],
  ['020204','110d10','29151b','482226','7d3b33','b8725e','e7c2a1'],
  ['070711','121628','232a49','434862','827387','c29390','efcfb2'],
  ['040405','0d131b','162437','2d3b50','526275','9ba8a8','e1e1d8']
 ].map(p=>p.map(h=>h.match(/../g).map(n=>parseInt(n,16))))
 let W,H,bg=3,face='',intro=true,quiet=false,ready=false,tear=0,side=0,entered=performance.now(),prior=0,action=null
 let pointer={x:.62,y:.42}
 addEventListener('pointermove',e=>{pointer={x:e.clientX/innerWidth,y:e.clientY/innerHeight}})
 const rnd=Math.random
 function size(){
  H=Math.round(Math.min(620,innerHeight*.67));W=Math.round(H*innerWidth/innerHeight)
  for(const dst of [out,print,bad,tape]){dst.width=W;dst.height=H}
  grain.width=grain.height=192
  const g=grain.getContext('2d'),img=g.createImageData(192,192)
  for(let i=0;i<img.data.length;i+=4){
   img.data[i]=img.data[i+1]=img.data[i+2]=rnd()*255;img.data[i+3]=255
  }
  g.putImageData(img,0,0);bake()
 }
 function drawSheet(c,id,n,x,y,w,h){
  const im=sheets[id],sw=im.width/2,sh=im.height/2
  c.drawImage(im,(n%2)*sw+3,Math.floor(n/2)*sh+3,sw-6,sh-6,x,y,w,h)
 }
 function ink(canvas,corrupt){
  const g=canvas.getContext('2d',{willReadFrequently:true})
  g.fillStyle='#020304';g.fillRect(0,0,W,H)
  const w=Math.max(W,H*1.78),h=w/1.78
  if(bg>=0){
   const focus=intro?.387:bg===4?.67:bg===3?.42:.5
   drawSheet(g,bg<4?0:2,bg%4,(W-w)*focus,(H-h)/2,w,h)
  }
  const has=/^[aAbB]$/.test(face)
  const elder=face.toLowerCase()==='a'
  const size=Math.min(H*.81,W*.92),x=W-size-(W>H?W*.075:0),y=H*.08
  if(has){
   drawSheet(g,1,(elder?0:1)+((face===face.toUpperCase()||corrupt)?2:0),x,y,size,size)
  }
  const img=g.getImageData(0,0,W,H),data=img.data
  const steps=scales[Math.max(0,bg)]
  for(let j=0,i=0;j<H;j++){
   for(let k=0;k<W;k++,i+=4){
    const u=k/W,v=j/H,px=(k-x)/size,py=(j-y)/size
    let l=(data[i]*.27+data[i+1]*.61+data[i+2]*.12)/255
    const portrait=has&&px>=0&&px<1&&py>=0&&py<1
    if(portrait){
     // Intentional hard cut into the negative space of the right wall.
     l*=Math.min(1,px*7,(1-px)*7,py*8,(1-py)*5)
     if(corrupt)l*=py>.46?.36:1.08
    }else{
     l*=bg===3?1.37:bg===0?1.22:1.1
     if(has)l*=.6
     if(intro)l*=W>H?Math.max(0,Math.min(1.2,(u-.28)*3.2)):Math.min(1,.18+Math.abs(v-.61)*1.55)
     if(has)l*=Math.min(1,Math.max(0,Math.abs(px-.5)-.5,Math.abs(py-.5)-.5)*4)
    }
    const light=1-.86*((u-.5)**2+(v-.46)**2)
    const val=Math.max(0,Math.min(6,(l*light-.023)*7.4+(dither[(j%4)*4+k%4]/16-.46)*1.15+(rnd()-.5)*.65))
    const p=(portrait?(corrupt?scales[5]:elder?scales[3]:scales[6]):steps)[Math.floor(val)]
    data[i]=p[0];data[i+1]=p[1];data[i+2]=p[2]
   }
  }
  g.putImageData(img,0,0)
 }
 function bake(){
  if(!ready)return
  ink(print,false)
  if(face)ink(bad,true)
 }
 // An articulated, overlong shape, mostly lost in the black level.
 function shape(c,x,y,height,lean,alpha){
  c.save();c.globalAlpha=alpha;c.translate(x,y);c.scale(height/120,height/120)
  c.strokeStyle='#010202';c.fillStyle='#010202';c.lineCap='round'
  function stroke(w,...points){
   c.lineWidth=w;c.beginPath();c.moveTo(points[0],points[1])
   for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
   c.stroke()
  }
  stroke(11,0,66,lean*.5,36,lean,14)
  stroke(7,lean*.4,30,lean-13,33,lean-21,57,-27,85)
  stroke(6,lean*.4,28,17,36,23,57,13,90)
  for(let i=0;i<5;i++){stroke(1.3,-27,84,-31+i*2,94+i%2*3);stroke(1,13,89,10+i*1.8,99)}
  stroke(6,1,61,-6,93,-6,119);stroke(6,3,64,8,92,12,119)
  c.translate(lean,11);c.rotate(lean*.035)
  c.beginPath();c.ellipse(0,1,7,12,0,0,7);c.fill()
  c.fillStyle='#9eaa93';c.fillRect(-4,0,1.2,1);c.fillRect(2,0,1.1,1)
  c.restore()
 }
 function frame(now){
  requestAnimationFrame(frame)
  if(!ready||document.hidden||now-prior<(tear?16:40))return
  prior=now
  const c=tape.getContext('2d'),time=(now-entered)/1000
  c.drawImage(print,0,0)
  if(!quiet&&bg===-1&&time<7){
   c.save()
   c.translate(W*(pointer.x+.08+Math.sin(time)*.02),H*(pointer.y+.035+Math.min(.3,Math.max(0,time-1)*.12)))
   c.fillStyle='#dfddd0';c.beginPath();c.moveTo(0,0);c.lineTo(1,14);c.lineTo(5,10);c.lineTo(10,10);c.fill();c.restore()
  }
  if(!quiet&&(intro||[0,3,7].includes(bg))&&!face){
   const phase=time%19,breath=Math.sin(time*1.2)
   if(phase>2&&phase<14){
    const opacity=Math.min(1,(phase-2)*.6,(14-phase)*.7)
    const x=intro?.817:bg===3?.415:bg===0?.85:.84
    shape(c,W*x,H*.4,H*(.16+phase*.008),-5+breath*3,opacity)
   }
  }
  if(!quiet&&side){
   const t=(now-side)/1000
   if(t>1.55)side=0
   else if(t>=0)shape(c,W-H*(.03+.06*Math.sin(t*2)),H*.12,H*.87,-17,.9*Math.min(1,t*4))
  }
  if(action)action(c,W,H,now)
  if(!quiet){
   c.globalAlpha=.055
   c.fillStyle=c.createPattern(grain,'repeat')
   c.save();c.translate(-rnd()*190,-rnd()*190);c.fillRect(0,0,W+200,H+200);c.restore()
   c.globalAlpha=1
  }
  ctx.drawImage(tape,0,0)
  const t=now-tear
  if(tear&&t>=0&&t<440&&!quiet){
   const active=t<84||t>124&&t<359
   if(active&&face){
    const top=Math.floor(H*.08+Math.min(H*.81,W*.92)*(.15+rnd()*.03)),height=Math.floor(Math.min(H*.81,W*.92)*.29)
    ctx.globalAlpha=.91;ctx.drawImage(bad,0,top,W,height,0,top,W,height);ctx.globalAlpha=1
   }
   for(let i=0;i<(active?24:4);i++){
    const row=Math.floor(rnd()*H),hh=1+Math.floor(rnd()**3*H*.068)
    const dx=Math.floor((rnd()-.5)*W*(active?.145:.018))
    ctx.drawImage(active&&face&&i%4===0?bad:tape,0,row,W,hh,dx,row,W,hh)
    if(i%5===0){ctx.fillStyle=i%2?'#bb553830':'#5a978724';ctx.fillRect(0,row,W,hh)}
   }
   ctx.globalCompositeOperation='screen';ctx.globalAlpha=.12;ctx.drawImage(tape,-6,1);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  }else if(t>440)tear=0
 }
 addEventListener('resize',size)
 Promise.all(sheets.map(i=>i.decode())).then(()=>{ready=true;size();requestAnimationFrame(frame)})
 return {
  scene(n,s,title=false){
   action=null;tear=side=0
   const p=/^[aAbB]$/.test(s)?s:''
   if(bg!==n||intro!==title)entered=performance.now()
   if(bg===n&&face===p&&intro===title)return
   bg=n;face=p;intro=title;bake()
  },
  glitch(){if(!quiet)tear=performance.now()},
  peek(){if(!quiet)side=performance.now()},
  layer(fn){action=fn},
  monitor(c,t){
   const w=Math.max(W,H*1.78),h=w/1.78
   const closed=t>1190&&t<1410&&!quiet
   c.save()
   c.globalAlpha=.78
   c.filter='grayscale(1) contrast(1.45) brightness(.78)'
   for(const [x,y,a,b] of [[.557,.432,.118,.15],[.18,.462,.074,.127],[.185,.247,.079,.106],[.079,.439,.069,.126]]){
    const left=(W-w)/2+x*w,top=(H-h)/2+y*h
    if(left>W||left+a*w<0)continue
    c.fillStyle='#010504';c.fillRect(left,top,w*a,h*b)
    if(!closed)c.drawImage(sheets[1],799,793,125,89,left,top,w*a,h*b)
   }
   c.restore()
  },
  quiet(v){quiet=v;side=tear=0}
 }
})()
