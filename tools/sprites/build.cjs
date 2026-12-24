const sharp = require('sharp')
process.chdir(__dirname)
const out='../../liminal/', cols=16, cw=80, ch=164, width=cw*cols, height=ch*6
const raw={width,height,channels:4}, buf=Buffer.alloc(width*height*4)
const names=['visitor','elder','younger','watcher','veil']
const {round:R,cos:C,sin:S,PI,abs:A,max:M,min:N}=Math
async function load(file) {
 const {data,info:{width:w,height:h}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 const at=(x,y)=>{let i=(R(y)*w+R(x))*4;return [data[i],data[i+1],data[i+2],data[i+3]]}
 for(let i=0;i<data.length;i+=4){
 let [r,g,b,a]=data.subarray(i,i+4)
 if((g>r*1.24&&g>b*1.12)||a<100) {data.fill(0,i,i+4);continue}
 // cool fluorescent bounce
 data[i]=r*.87;data[i+1]=N(255, g*1.02+2);data[i+2]=N(255,b*.94+g*.10+4)
 }
 return {data,w,h,at}
}
const cast=[]
;(async()=>{
for(let [i,k] of names.entries()) {
 let src=await load((i<3?'bodies/s3-':'ghosts/s4-')+k+'.png')
 cast.push(src)
 let face=i<3?await load('faces/s3-'+k+'.png'):src
 let {data,w,h}=face
 await sharp(data,{raw:{width:w,height:h,channels:4}}).extract({left:0,top:0,width:w,height:i<3?116:64}).png().toFile(out+k+'.png')
}
for(let row=0;row<6;row++)for(let f=0;f<cols;f++){
 const {w,h,at}=cast[row%5], a=f*2*PI/cols
 function put(x,y,color,l=1){
  if(!color||!color[3])return
  x=R(x)+40;y=R(y)+ch-h-4
  if(x<0||x>=cw||y<0||y>=ch)throw Error([row,f,x,y])
  let i=((row*ch+y)*width+f*cw+x)*4
  for(let j=0;j<3;j++)buf[i+j]=N(255,R(color[j]*l))
  buf[i+3]=255
 }
 if(row<5){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let color=at(x,y), dx=0,dy=0, u=x-Math.floor(w/2), v=y/h, edge=A(u)>w*.31
   if(row<3){
    // Move shoulders, loose hair, tie & a slower skirt hem independently.
    dy= v<.46 ? R(-.78*S(a)) : 0
    if(row&&edge&&v<.65)dx=R(S(a-.12*y)*N(1.6,v*3.7))
    if(row&&v>.45&&v<.7&&edge)dx+=R(.65*S(a+y*.21))
    if(v<.2)dx=R(.55*S(a-.3))
    if(row===0&&y===12&&x===10)color=f===14?[138,95,96,255]:[50,41,60,255]
    if(row===1&&y===11&&x>=10&&x<=19)color=[48,39,64,255]
    if(row===1&&y===12&&(x===10||x===14||x===15||x===19))color=[44,37,61,255]
    if(row===2&&y===13&&(x===9||x===13))color=[45,40,60,255]
    if(f===14&&row>0&&y===(row===1?12:13)&&x>8&&x<19&&color[3])color=at(x,y+1)
   }else if(row===3){
    dx=R((1-v)*1.65*S(a+v*4)+(edge?1.4*S(a+v*7):0))
    dy=R((1-v)*1.4*C(a)+(v<.23?(x-15)*.14*S(a):0))
    if(v<.21&&f===11)dx+=y%5===2?4:-1
   }else{
    dx=R(1.5*S(a-v*4)+v*v*4*S(2*a-y*.14))
    dy=R(3*S(a)+v*2*C(a+x*.29))
    if(y<25&&f===8&&color[3]&&color[0]<45&&x>=22&&x<=36&&y===19)color=[224,59,56,255]
   }
   put(u+dx,y+dy,color)
  }
 }else{
  // 2-contact gait. Each planted foot moves linearly backward relative to hips.
  let bob=R(1.1*C(2*a)), swing=C(a)
  function leg(offset){
   let phase=(f+offset)%16, lift=M(0,-S(phase*PI/8)), near=!offset
   let toe=phase<=8?phase*3.5-14:14*C((phase-8)*PI/8)
   let hip=near?3:-3, ankle=toe+hip*.52
   let knee=(hip+ankle)*.5-2-9*lift, footY=94-R(6*lift)
   for(let y=52+bob;y<footY;y++){
    let t=(y-52-bob)/(footY-52-bob), d=t<.5?hip+(knee-hip)*t*2:knee+(ankle-knee)*(2*t-1)
    let wide=5+(t<.23||t>.68&&t<.87?1:0)
    let sy=R(53+t*40)
    for(let i=-wide;i<=wide;i++){
     let c=at(18+R(i*.81),sy)
     if(!c[3]||c[0]>105)c=at(17,68)
     put(d+i,y,A(i)===wide?[18,17,35,255]:c,near?1:.69)
    }
   }
   for(let y=93;y<=100;y++)for(let x=4;x<15;x++){
    let c=at(x,y)
    if(y===93&&!c[3])c=at(18,88)
    put(x-10+ankle,footY+y-94+R((9-x)*lift*.55),c,near?1:.67)
   }
  }
  leg(8);leg(0)
  for(let y=0;y<56;y++)for(let x=0;x<w;x++){
   let c=at(x,y)
   if(y>26&&x>18+(y<32?4:2))continue
   if(x<6&&y>36) continue
   put(x-14-(y<22?1:0),y+bob,c)
  }
  // Far and near sleeves and hands. Elbows trail the shoulder.
  for(let near of [false,true]) for(let y=27;y<60;y++){
   let t=(y-27)/32, end=(near?1:-1)*swing*10, d=(near?7:-7)+t*end+(t>.55?-2*(t-.55):0)
   let lift=R(t*3*swing*swing)
   for(let i=-5;i<=5;i++){
    let c=at(N(27,22+i),y)
    if(y>53&&(i< -3||i>2))continue
    if(y>54)c=at(21+i*.6,y)
    if(!near&&d+i>-6)continue
    put(d+i,y+bob-lift,c,near?1:.79)
   }
  }
 }
}
await sharp(buf,{raw}).png({compressionLevel:9}).toFile(out+'actors.png')
let thumbs=[]
for(let row=0;row<6;row++)for(let k=0;k<(row<5?1:8);k++)
 thumbs.push({input:await sharp(buf,{raw}).extract({left:k*160,top:row*164,width:80,height:164}).png().toBuffer(),left:row<5?row*90:k*65,top:row<5?0:117})
let t=await sharp({create:{width:545,height:284,channels:3,background:'#516569'}}).composite(thumbs).png().toBuffer()
await sharp(t).resize(1090,568,{kernel:'nearest'}).toFile('frames.png')
})()
