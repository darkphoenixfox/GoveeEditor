const fs=require('fs')
eval(fs.readFileSync('gif.js','utf8')+';global.encode=encodeGif')
const W=20,H=26,N=48,tau=2*Math.PI
const frames=[],flat=[],blank=()=>Array(W*H).fill(-1)
const happy=[[5,5,5,7,5,5,5],[2,5,5,7,5,5,5],[6,5,5,6,4,4,4],[6,5,5,6,4,4,4],[5,5,5,2,2,2,2]]
const year=[[6,9,1,2,4,8,15],[6,9,9,9,9,9,6],[6,9,1,2,4,8,15],[15,1,1,2,2,4,4]]
const gold=[0xffffde,0xfff393,0xffdf55,0xffca20,0xffb210,0xff9210,0xff7210]
const ice=[0xffffff,0xc0ffff,0x85ffff,0x68faff,0x28ddff,0x19caff,0x10acff]
const dim=(c,a)=>[16,8,0].reduce((v,s)=>v|(Math.round((c>>s&255)*a)<<s),0)
for(let t=0;t<N;t++){
 const fx=blank(),letters=blank(),numbers=blank(),front=blank()
 let foreground=false
 function spark(x,y,c){
  x=Math.round(x);y=Math.round(y)
  if(x<0||x>=W||y<0||y>=H)return
  const i=y*W+x
  if(!foreground){if(y<8||y>16)fx[i]=c;return}
  const peak=v=>Math.max(v>>16,v>>8&255,v&255)
  if(front[i]<0||peak(c)>peak(front[i]))front[i]=c
 }
 for(let j=0;j<20;j++)spark((j*7+1)%20,(j%2?21:0)+(j*3%5),dim(0x958aff,.12+.28*(1+Math.sin(j*23+t*tau/16))))
 function fire(start,x,y,r,c){
  const age=(t-start+N+5)%N-5
  if(age>15)return
  if(age<0){
   for(let j=0;j<3;j++)spark(x,y-age+j,dim(j?c:0xfff6ba,1-j*.32))
   return
  }
  for(let tail=1;tail>=0;tail--)for(let i=0;i<14;i++){
   const u=age-tail
   if(u<0||u>12+i%4)continue
   const a=i*tau/14+start*.12,d=r*(1-Math.exp(-u*.21))*(i%2?.65:1)
   const light=(1-tail*.63)*Math.min(1,(16-age)/8)
   spark(x+d*Math.cos(a),y+d*.72*Math.sin(a)+u*u*.011,dim(!tail&&((i+age)%7===0||age<2)?0xfff9cd:c,light))
  }
  if(age<3)for(let k=-1;k<=1;k++){
   spark(x+k,y,c);spark(x,y+k,c);spark(x,y,0xffffff)
  }
 }
 const top=[0xff2579,0x28ecff,0xffab13,0xae43ff,0x21ffae,0xff3060,0x25bdff,0xffba24]
 for(let j=0;j<4;j++){
  fire(j*12,[4,15,7,16,3,12,5,15][j],3,6,top[j])
  fire(j*12+6,[14,4,13,5,16,6,15,4][j],21,6,top[(j+3)%8])
 }
 function paint(layer,word,width,offset,ramp){
  word.forEach((rows,i)=>rows.forEach((row,y)=>{
   for(let x=0;x<width;x++)if(row&(1<<(width-x-1))){
    const col=(offset+i*(width+1)+x-t+N)%N
    if(col<W)layer[(9+y)*W+col]=ramp[y]
   }
  }))
 }
 paint(letters,happy,3,0,ice)
 paint(numbers,year,4,22,gold)
 foreground=true
 fire(44,6,10,9,0xff2889)
 fire(8,12,16,9,0x33eaff)
 fire(20,14,9,8,0xff8822)
 fire(32,5,14,9,0x9760ff)
 // Brighten strokes where the sparks pass. Keep the gaps dark enough
 // that individual pixels never join two letters or fill a counter.
 front.forEach((c,i)=>{
  if(c<0)return
  const base=Math.max(letters[i],numbers[i]),y=Math.floor(i/W)
  if(base<0){
   if(y>=8&&y<=16)front[i]=dim(c,y===8||y===16?.32:.18)
   return
  }
  const strength=Math.max(c>>16,c>>8&255,c&255)/255
  front[i]=[16,8,0].reduce((v,s)=>{
   const a=base>>s&255,b=c>>s&255
   return v|(Math.round(a+(255-a)*(.38*strength+.62*b/255))<<s)
  },0)
 })
 frames.push([fx,letters,numbers,front])
 flat.push(fx.map((v,i)=>front[i]>=0?front[i]:Math.max(0,v,letters[i],numbers[i])))
}
const name='Happy 2027 - Scrolling'
fs.writeFileSync(name+'.curtain.json',JSON.stringify({name,w:W,fps:6,layers:['Fireworks','HAPPY','2027','Foreground bursts'].map(name=>({name,visible:true})),frames}))
fs.writeFileSync(name+'.gif',encode(W,H,flat,6))
const preview=flat.map(a=>Array.from({length:240*312},(_,i)=>i%12===11||Math.floor(i/240)%12===11?0:a[Math.floor(i/2880)*20+Math.floor(i%240/12)]))
fs.writeFileSync(name+' preview.gif',encode(240,312,preview,6))

