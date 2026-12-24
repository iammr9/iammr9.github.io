// Bake full-resolution, foot-anchored pixel sprites from Defauxel outputs.
const sharp=require('sharp')
process.chdir(__dirname)
const out='../../liminal/', names=['visitor','elder','younger','watcher','veil','walk']
const {round:R,cos:C,sin:S,PI,abs:A,max:M,min:N}=Math
const sat=v=>M(0,N(1,v))
const raw=(width,height)=>({raw:{width,height,channels:4}})
async function load(id,portrait=false) {
  const file=(id<3?(portrait?'faces/s3-':'bodies/s3-'):'ghosts/s4-')+names[id]+'.png'
  const {data,info:{width:w,height:h}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  for(let i=0;i<data.length;i+=4){
    let r=data[i],g=data[i+1],b=data[i+2]
    if(data[i+3]<120||(id<3 && g>M(r,b)+40)){
      data.fill(0,i,i+4)
      continue
    }
    if(id<3)g=N(g,(r+b)*.51+7)
    data[i]=R(r*.94);data[i+1]=N(255,R(g*1.02+2));data[i+2]=N(255,R(b*.98+g*.06+4))
  }
  function pixel(x,y){
    x=R(x);y=R(y)
    return x<0||x>=w||y<0||y>=h?0:data.readUInt32LE((y*w+x)*4)
  }
  return {w,h,data,pixel}
}
const lids=[
  [[36,47,2,3],[54,46,6,5]],
  [[46,46,3,3],[63,42,6,4]],
  [[35,53,3,3],[52,50,6,5]]
]
function idle(row,src,put,phase,frame){
  const {w,h,pixel}=src
  // Sample the fully drawn body at each destination row. Shoulder and waist
  // never separate, even at extremes of inhalation.
  for(let y=-5;y<h+3;y++){
    const bob=R(2.1*S(phase)*sat((.54-y/h)/.32)), sy=y+bob
    const t=sy/h
    let loose=row?3.1*S(phase-t*7)*sat((t-.15)*8)*sat((.70-t)*6):0
    const nod=R(S(phase-.54)*1.3*sat((.40-t)*5))
    for(let x=-5;x<w+5;x++){
      const u=x-w/2, sx=R(x-nod-loose*sat((A(u)-w*.21)/15))
      let p=pixel(sx,sy)
      if(!p)continue
      if(frame===14){
        for(const [ex,ey,rx,ry] of lids[row]){
          if(A(sx-ex)>rx||A(sy-ey)>ry||((sx-ex)/rx)**2+((sy-ey)/ry)**2>1.25)continue
          if(row===1 && sy>=46 && sx>55)continue
          const line=ey+2-R(1.5*((sx-ex)/rx)**2)
          p=sy===line?pixel(ex,ey-3):pixel(row===1?55:row===2?45:46,row===1?53:row===2?59:55)
        }
      }
      put(u,y,p)
    }
  }
}
function ghost(row,src,put,a){
  const {w,h,pixel}=src
  for(let y=-15;y<h+16;y++)for(let x=-14;x<w+14;x++){
    const v=y/h, u=x-w/2
    let dx,dy
    if(row===3){
      const outer=sat((A(u)-w*.22)/25)
      dx=(1-v)*5*S(a+v*4)+outer*4*S(a+v*7)
      dy=(1-v)*5*C(a)+sat((.27-v)*12)*(u+18)*.12*S(a)
    }else{
      dx=3*S(a-v*4)+v*v*10*S(2*a-y*.034)
      dy=10*S(a)+v*4*C(a+x*.072)
    }
    const p=pixel(x-dx,y-dy)
    if(p)put(u,y,p)
  }
}
function walk({pixel},put,f){
  const a=f*PI/8,bob=R(3.2*C(2*a))
  // Two 8-frame support phases. The foot travels 112 sprite pixels during
  // contact, matching 28 world units in the controller.
  function leg(near){
    const phase=(f+(near?0:8))%16, lift=M(0,-S(phase*PI/8))
    const x0=near?12:-12, x2=(phase<=8?phase*14-56:56*C((phase-8)*PI/8))+x0*.51
    const x1=(x0+x2)/2-5-31*lift
    const top=205+bob, ankle=372-R(24*lift)
    for(let y=top;y<ankle+4;y++){
      const t=(y-top)/(ankle-top)
      const u=t-.5, bend=(A(u)>.09?A(u):u*u/.18+.045)
      const center=(x0+x2)*.5+(x2-x0)*u+(x1-(x0+x2)*.5)*(1-2*bend)
      const sy=R(211+t*160)
      const radius=R(17+(1-t)*3+2*C(4*PI*t))
      for(let dx=-radius;dx<=radius;dx++){
        let p=pixel((near?77:41)+dx*15/radius,sy)
        if(!p||(p&255)>142)p=pixel(76,281)
        if(A(dx)===radius)p=pixel(56,274)
        put(center+dx,y,p,near?1:.77)
      }
    }
    // Original left sneaker. Rotate about its ball at push-off.
    const angle=lift*.34
    for(let v=-14;v<40;v++)for(let u=-36;u<26;u++){
      let sx=R(44+C(angle)*u-S(angle)*v),sy=R(369+S(angle)*u+C(angle)*v)
      if(sx<15||sx>61||sy<369||sy>397)continue
      if(sy>393&&sx>=58)continue
      let p=pixel(sx,sy)
      if(!p)continue
      put(x2+u,ankle+v,p,near?1:.74)
    }
  }
  function sleeve(near){
    const direction=near?1:-1
    const reach=direction*C(a)*32
    for(let y=99;y<=238;y++){
      const t=(y-99)/139
      const bend=7*S(PI*t),off=reach*t+bend
      const sy=y+bob-R(t*6*C(a)**2)
      const min=near?R(86-9*sat((y-104)/46)):0
      const max=near?113:R(37-15*sat((y-99)/85)+2*sat((y-214)/8))
      for(let sx=min;sx<=max;sx++){
        const p=pixel(sx,y)
        if(!p)continue
        put(sx-57+off,sy,p,near?1:.78)
      }
    }
  }
  sleeve(false)
  leg(false);leg(true)
  // Keep the hood, strap and face in a single cel.
  for(let y=0;y<=216;y++)for(let x=0;x<114;x++){
    if(y>100&&(x<19||x>81+R(21*sat((150-y)/50))))continue
    let p=pixel(x,y)
    if(!p)continue
    if(y>205&&(p&255)>127)continue
    put(x-57-R(3*sat((180-y)/110)),y+bob,p)
  }
  sleeve(true)
}
async function build(){
  const sources=await Promise.all(names.slice(0,5).map((_,i)=>load(i)))
  let contact=[]
  for(let row=0;row<6;row++){
    const src=sources[row%5], tall=row===3||row===4
    if(row<5){
      const {w,h,data}=tall?src:await load(row,true)
      await sharp(data,raw(w,h)).extract({left:0,top:0,width:w,height:tall?258:217})
        .png({palette:true,colours:256,dither:0}).toFile(out+names[row]+'.png')
    }
    const cw=tall?280:192,ch=tall?664:424,foot=tall?642:412
    const width=cw*8,height=ch*2,buf=Buffer.alloc(width*height*4)
    for(let f=0;f<16;f++){
      const ox=(f%8)*cw,oy=(f>>3)*ch
      function put(x,y,p,light=1){
        if(!p)return
        const dx=R(x)+cw/2,dy=R(y)+foot-src.h
        if(dx<0||dx>=cw||dy<0||dy>=ch)throw Error([row,f,dx,dy])
        const i=((oy+dy)*width+ox+dx)*4
        if(light===1)buf.writeUInt32LE(p,i)
        else{
          buf[i]=(p&255)*light;buf[i+1]=(p>>>8&255)*light;buf[i+2]=(p>>>16&255)*light;buf[i+3]=255
        }
      }
      if(row<3)idle(row,src,put,f*PI/8,f)
      else if(tall)ghost(row,src,put,f*PI/8)
      else walk(src,put,f)
      if(row===5&&f%2===0)contact.push({input:await sharp(buf,raw(width,height)).extract({left:ox,top:oy,width:cw,height:ch}).png().toBuffer(),left:(f/2)*cw,top:0})
    }
    let result=await sharp(buf,raw(width,height)).webp({lossless:true,effort:5}).toFile(out+names[row]+'.webp')
    console.log(names[row],result.size)
  }
  await sharp({create:{width:1536,height:424,channels:3,background:'#65797a'}}).composite(contact).png().toFile('frames.png')
}
build().catch(e=>{console.error(e);process.exitCode=1})
