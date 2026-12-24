'use strict'
const sin=Math.sin, pi=Math.PI
const font={
 '0':'75557','1':'26227','2':'71747','3':'71717','4':'55711','5':'74717','6':'74757','7':'71111','8':'75757','9':'75717',
 A:'25755',B:'65656',C:'74447',D:'65556',E:'74647',F:'74644',G:'74557',H:'55755',I:'72227',K:'55655',L:'44447',
 M:'57755',N:'57775',O:'75557',P:'75744',R:'75655',S:'74717',T:'72222',U:'55557',V:'55552',X:'55255',
 '?':'71202','/':'11244','-':'00700','+':'02720','.':'00002',':':'02020','>':'42124','<':'12421','=':'07070'
}
function rect(x,y,w,h,c){
  ctx.fillStyle=c;ctx.fillRect(R(x),R(y),R(w),R(h))
}
function glyph(str,x,y,c,scale=1){
  ctx.fillStyle=c
  for(const k of str){
    let d=font[k]
    if(d)for(let j=0;j<5;j++)for(let i=0;i<3;i++)
      if(d[j]&(4>>i))ctx.fillRect(x+i*scale,y+j*scale,scale,scale)
    x+=4*scale
  }
}
function glow(x,y,w,h,c){
  ctx.save()
  ctx.translate(R(x),R(y));ctx.scale(w,h)
  let g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,c);g.addColorStop(1,'transparent')
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2)
  ctx.restore()
}
function seeded(i){
  let f=sin(i*127.19+7.61)*43758.545
  return f-Math.floor(f)
}
const code=['0X0000','NULL','F0/00','ERR','0X0D','404','//','-> 01','0XFA','0/0','NOP','-1','0X04','EOF']
function particles(count,x,y,w,h,red=false){
  if(reduced)return
  for(let i=0;i<count;i++){
    const a=seeded(i+321)
    const t=now*(.008+.031*a)
    rect(x+w*seeded(i)+sin(now*.5+i)*2,y+h*((1+seeded(50+i)-t%1)%1),1,1,
      red?'#fa734a96':a>.6?'#caffd974':'#d8f1fd36')
  }
}
function gate(cx,foot,height,amount,opening=false){
  let w=R(height*.445*amount),h=R(height),x=R(cx-w/2),y=foot-h
  if(amount<=0||w<=0)return
  let beat=reduced?0:Math.floor(now*8),fault=!reduced&&(beat%49===3||beat%49===5||amount<.95)
  ctx.save()
  if(opening){
    glow(cx,foot,2*w,26,'#76e7da30')
    glow(cx,foot-h*.5,2*w,h*.94,'#5bbba22f')
    for(let j=1;j<63;j++){
      const shift=sin(j*34+beat*.4)
      const l=(w+j*.72)*(.59+.33*shift)
      rect(cx-l/2+shift*5,foot+j,l,1,'rgba(114,225,190,'+(.16*(1-j/63)*seeded(j))+')')
    }
  }
  if(!opening){
    glow(cx,foot,w*1.72,21,'#71fbd543')
    glow(cx,foot+20,w*.57,44,'#c3ffe12d')
  }
  rect(x-2,y-2,w+4,h+2,'#01080b')
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
  const plate=rooms[0],rx=plate.naturalWidth/557,ry=plate.naturalHeight/314
  ctx.drawImage(plate,210*rx,118*ry,126*rx,127*ry,x-R((h-w)*.5),y,h,h)
  const shade=ctx.createLinearGradient(0,y,0,foot)
  shade.addColorStop(0,'#000c15a6');shade.addColorStop(.58,'#02101528');shade.addColorStop(1,'#08192567')
  rect(x,y,w,h,shade)
  ctx.fillStyle='#01172274'
  for(let j=0;j<h;j+=2)ctx.fillRect(x,y+j,w,.22)
  if(fault){
    for(let j=0;j<6;j++){
      const line=R(seeded(j+beat)*h),wid=R(w*(.1+.68*seeded(j)))
      rect(x+seeded(j*beat)*w,y+line,wid,1+j%3,j%2?'#82ffeb91':'#ff505158')
    }
  }
  ctx.restore()
  for(let side of [-1,1]){
    const edge=side<0?x:x+w
    glow(edge,y+h*.47,w*.34,h*.91,'#66efdb52')
    glow(edge,y+h*.52,4,h*.81,'#9dffedb2')
    ctx.fillStyle='#caffec';ctx.fillRect(edge,y,.6,h)
    ctx.fillStyle=side<0?'#46dfe29f':'#ff746991';ctx.fillRect(edge+side*1.4,y+2,.3,h-4)
    const count=opening?6:3
    for(let i=0;i<count;i++){
      const dy=h*((i+.32+.21*side)/count+(reduced?0:.022*sin(now*.48+i)))
      let txt=code[(i*3+(side+1)*2+(fault?beat:0))%code.length]
      const unit=opening?1:.65
      glyph(txt,edge+(side<0?-4-4*unit*txt.length:4),y+dy,i===1?'#ff9387c0':'#a7f5dcbb',unit)
    }
    for(let i=0;i<17;i++){
      let dy=((seeded(i*side+39)+(reduced?0:now*.026))%1)*h
      const wide=(1+seeded(i*side+48)*6)*(fault?2:1)
      ctx.fillStyle=i%5?'#a7ffeba0':'#f95251bd'
      ctx.fillRect(edge+(side<0?-wide:0),y+dy,wide,i%4?.25:.7)
    }
    if(fault)rect(edge-8,y+(beat*17)%h,22,3,side===1?'#ff4954cc':'#96ffebaf')
  }
  ctx.fillStyle='#ddffea';ctx.fillRect(x,y,w,.65);ctx.fillRect(x,foot,w,.6)
  rect(x-3,y-3,w*.43,1,'#84ffff80');rect(x+w*.64,y-2,w*.36,1,'#ff697482')
  particles(46,x-w*.72,y,w*2.42,h)
  ctx.restore()
}
function intro(){
  rect(0,0,W,H,'black')
  if(elapsed<1.05)return
  const s=clamp((elapsed-1.05)/1.16)
  const progress=1-Math.pow(1-s,2.4)
  const h=Math.min(154,W*1.39),foot=R(H/2+h*.45)
  if(s<.17&&!reduced){
    rect(W/2,H/2-65*s*5,1,130*s*5,'#b3fff0')
    glyph('0X00',W/2+4,H/2-4,'#fc6e69')
    return
  }
  const a=clamp(door/.85)
  ctx.save()
  if(!reduced&&a){
    ctx.translate(W/2,H/2);let z=1+a*a*6;ctx.scale(z,z);ctx.translate(-W/2,-H/2)
  }
  gate(R(W/2),foot,h,reduced?1:progress,true)
  ctx.restore()
  if(a>.28)rect(0,0,W,H,'rgba(0,0,0,'+clamp((a-.28)*1.62)+')')
}
function snap(v){return Math.round(v*pixels)/pixels}
function drawFrame(row,frame,px,foot,scale=1,flip=false,reflection=true,opacity=1){
  const tall=row===3||row===4, sw=tall?280:192, sh=tall?664:424, pivot=tall?642:412
  const sheet=sprites[row], sx=(frame%8)*sw,sy=(frame>>3)*sh, unit=scale/4
  const w=sw*unit,h=sh*unit,l=-w/2,b=-pivot*unit
  ctx.save();ctx.translate(snap(px),snap(foot));ctx.scale(flip?-1:1,1)
  ctx.globalAlpha=opacity
  if(reflection){
    glow(0,0,27*scale,4.7,'#01040be6')
    glow(0,-.2,15*scale,1.55,'#000411e8')
    if(room!==3||row===0||row===5){
      ctx.save();ctx.scale(1,-1);ctx.globalAlpha=.21*opacity
      for(let j=1;j<Math.min(55,315-foot);j+=2){
        let shift=reduced?0:R(sin(j*1.5+now*2)*j*.042)
        ctx.drawImage(sheet,sx,sy+pivot-j*1.3/unit,sw,2/unit,l+shift,-j,w,2)
        ctx.globalAlpha*=.928
      }
      ctx.restore()
    }
  }
  ctx.imageSmoothingEnabled=pixels*unit<.999
  ctx.drawImage(sheet,sx,sy,sw,sh,l,b,w,h)
  ctx.restore()
}
const idle=(row)=>Math.floor(now*[5,4.6,5.4,7,8][row]+3*row)%16
function actor(row,px){
  let flip=px<x
  drawFrame(row,idle(row),px,251,1,flip)
  if(tracing()){
    glyph('0X0'+row,px-8,262,'#cffff3')
    glow(px,211,32,64,'#a9fee812')
  }
}
function wrongReflection(px,row){
  ctx.save();ctx.translate(px,253);ctx.scale(1,-1)
  ctx.globalAlpha=.38
  const f=idle(row)
  ctx.drawImage(sprites[row],f%8*280,(f>>3)*664,280,296,-27,-38,54,38)
  ctx.restore()
}
function concourse(){
  const echo=room===3,trace=tracing()
  // The signs, console and recursive passage stay in the same coordinates.
  glyph(echo?'GATE 00':'GATE 03',78,143,trace?'#873133':'#253936',2)
  if(trace)glyph('ROUTE / '+(echo?'0X00':'0X03'),83,156,'#446454')
  if(echo){
    gate(274,237,124,1)
    wrongReflection(188,3);wrongReflection(356,4)
    actor(1,188);actor(2,356)
    if(trace){
      drawFrame(3,idle(3),115,237,.74,false,false,.68)
      drawFrame(4,idle(4),436,234,.78,false,false,.77)
    }
  }else{
    if(returned){
      let step=failed?1:0
      let sz=shadow>0?.47+step*.2:.26
      drawFrame(3,idle(3),274,208+sz*26,sz,false,false,trace||shadow?.91:.58)
    }
    if(progress){
      rect(210,126,1,107,'#8bffcd');rect(336,126,1,107,'#8bffcd')
      glow(271,233,70,54,'#a6ffba4a')
      glyph('03',268,136,'#c7ffde',2)
    }
    actor(1,173)
  }
  rect(433,157,26,20,'#05161c')
  glyph(echo?'ERR':progress?'03':'- -',echo?438:437,echo?159:162,echo?'#fc6f6a':'#91fdbb',echo?1.5:2)
  glow(446,168,27,26,echo?'#ff504125':'#9efab62a')
  if(trace||echo)glyph(echo?'NO EXIT':'/ SYS',436,170,'#98fff0',.72)
}
function lab(){
  const trace=tracing()
  const bad=D.faults[progress]
  const ghost=progress>=3?3:shadow>0?2:progress
  if(roomTime>2.4){
    const gx=[376,307,224,498][ghost]
    if(ghost===3)drawFrame(3,idle(3),gx,235,.66,false,false,.63)
    else{
      ctx.save();ctx.beginPath();ctx.rect(25,95,420,78);ctx.clip()
      drawFrame(3,idle(3),gx,183,.45+Math.min(.22,failed*.055),false,false,trace?.98:.62)
      ctx.restore()
    }
  }
  D.terminals.forEach((sx,i)=>{
    rect(sx-9,181,18,14,'#030d16')
    let fault=bad===i
    if(progress===3){
      drawFrame(3,idle(3),sx,195,.09,false,false,.95)
    }else if(trace){
      glow(sx,188,19,17,fault?'#ef554990':'#9bffe963')
      glyph(fault?'1':'0',sx-3,183,fault?'#ff8681':'#b4ffdf',2)
    }else{
      glyph('0',sx-2,185,'#689a93')
      rect(sx-8,183+(i*4+(reduced?0:now*7))%10,16,1,'#90fced28')
    }
  })
  if(progress===3){
    glyph('EXIT',492,115,'#baffdc')
    rect(480,128,1,107,'#99ffee');glow(496,234,42,20,'#a5fdea36')
  }
  actor(2,158)
  if(shadow>0&&failed&&progress<3){
    const edge=x>275?x-83:x+83
    drawFrame(3,idle(3),edge,253,.97,x>edge,true,clamp(shadow*1.8)*.85)
  }
}
function pool(){
  const danger=signal==='danger',warn=signal==='warn'
  if(!reduced){
    for(let i=0;i<86;i++){
      let px=110+seeded(i+40)*405,py=193+seeded(i)*31
      if([223,240,347,376,410,448].some(t=>abs(px-t)<10))continue
      rect(px+sin(now*.9+i)*4,py,2+6*seeded(i+93),1,'rgba(153,252,233,'+(.17+.12*sin(now*2.1+i))+')')
    }
  }
  if(danger){
    const gx=clamp(x-65,49,459)
    drawFrame(4,idle(4),gx,245,.91,x>gx,true,.94)
    glow(gx,167,71,107,'#c7fdf522')
    if(!reduced)glyph('ERR / MOVE',gx-21,95,'#ffaba1')
  }else{
    drawFrame(4,idle(4),x>270?144:390,223,.58,x>270,false,tracing()?.87:.43)
  }
  let col=danger?'#ff493c':warn?'#ffb54d':'#a9ffda'
  rect(70,116,4,7,col);glow(70,120,29,28,col+'59')
  if(warn||danger){
    rect(99,44,366,3,col)
    glow(278,43,335,82,col+'3c')
    rect(0,0,557,314,danger?'#c00c102a':'#f4721120')
  }
  if(tracing())for(let col of [428,362,232,103])glyph('< '+String(col),col-11,235,'#b9ffde')
  glyph('EXIT',45,142,'#bbffe8')
}
function render(){
  if(mode==='opening'||mode==='entering'){intro();return}
  if(mode!=='play')return
  ctx.save();ctx.translate(-snap(cam),-base)
  ctx.drawImage(rooms[room%3],0,0,557,314)
  let lit=reduced?.1:.12+.04*sin(now*2.4)
  for(let px of [[100,278,475],[80,273,512],[155,384]][room%3])
    glow(px,53,104,41,'rgba(179,255,211,'+lit+')')
  if(room===1)lab()
  else if(room===2)pool()
  else concourse()
  particles(76,20,58,512,191)
  if(walkTo!==null&&!reduced){
    let dx=walkTo,dy=262+sin(now*6)*2
    rect(dx-3,dy,7,1,'#cafff6');rect(dx-1,dy+1,3,1,'#cafff6')
  }
  drawFrame(walking?5:0,walking?Math.floor(distance/56*16)%16:idle(0),x,264,1,dir>0)
  if(tracing()){
    rect(0,0,557,314,'#003b4030')
    for(let i=0;i<9;i++){
      let px=R(25+seeded(i+574)*482),py=R(80+seeded(i+49)*38)
      glyph(code[(i+room*3)%code.length],px,py,'#a5ffde8e')
    }
    if(!reduced)rect(0,(now*58)%305,557,1,'#baffed30')
    if(room===1&&progress<3){
      const odd=D.terminals[D.faults[progress]]
      if(odd<cam+10)glyph('< 1',cam+7,185,'#ff9d8c',2)
      if(odd>cam+W-10)glyph('1 >',cam+W-30,185,'#ff9d8c',2)
    }
  }
  ctx.restore()
  if(tear>0&&!reduced){
    const a=Math.floor(tear*32)
    for(let j=0;j<7;j++){
      let y=R(seeded(j+a*4)*(H-8)),z=R(1+seeded(j-a)*5)
      let dx=R(seeded(j+a*2)*28)-14
      ctx.drawImage(canvas,0,y*pixels,canvas.width,z*pixels,dx,y,W,z)
      rect(0,y,W,1,j%2?'#fa48535e':'#55ffee54')
    }
  }
  if(jump||blink>0){
    let alpha=jump?clamp(jump.t<.35?jump.t/.32:1-(jump.t-.35)/.44):clamp(blink/.31)
    rect(0,0,W,H,'rgba(0,0,0,'+alpha+')')
  }
}
