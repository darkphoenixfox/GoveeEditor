const fs=require('fs')
eval(fs.readFileSync('gif.js','utf8')+';global.encode=encodeGif')
const W=20,H=26,N=72,tau=2*Math.PI
const frames=[],flat=[],blank=()=>Array(W*H).fill(-1)
const Banner=require('./banner.js')
const banner={message:'HAPPY 2027',face:'LED',height:12,top:7,bold:true,spacing:1,gap:5,first:0x55eaff,second:0xffbc28,mode:'Words',direction:'Left',speed:10}
const strip=Banner.build(banner)
if(strip.period!==N)throw Error('Incorrect period')
const dim=(c,a)=>[16,8,0].reduce((v,s)=>v|(Math.round((c>>s&255)*a)<<s),0)
for(let t=0;t<N;t++){
 const fx=blank(),letters=strip.frame(W,-t),front=blank()
 let foreground=false
 function spark(x,y,c){
  x=Math.round(x);y=Math.round(y)
  if(x<0||x>=W||y<0||y>=H)return
  const i=y*W+x
  if(!foreground){if(y<6||y>19)fx[i]=c;return}
  const peak=v=>Math.max(v>>16,v>>8&255,v&255)
  if(front[i]<0||peak(c)>peak(front[i]))front[i]=c
 }
 for(let j=0;j<20;j++)spark((j*7+1)%20,(j%2?21:0)+(j*3%5),dim(0x958aff,.12+.28*(1+Math.sin(j*23+t*tau/18))))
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
 for(let j=0;j<6;j++){
  fire(j*12,[4,15,7,16,3,12,5,15][j],3,6,top[j])
  fire(j*12+6,[14,4,13,5,16,6,15,4][j],21,6,top[(j+3)%8])
 }
 foreground=true
 for(let k=0;k<4;k++)fire(k*18+2,[6,13,16,5][k],[10,15,9,16][k],9,top[(k*2+3)%8])
 frames.push([fx,letters,front])
 const pixels=fx.map((v,i)=>Math.max(0,v,letters[i]))
 Banner.overlay(pixels,front,W,[banner])
 flat.push(pixels)
}
const name='Happy 2027 - Bold'
const layers=[{name:'Fireworks',visible:true},{name:banner.message,visible:true,banner},{name:'Foreground bursts',visible:true,sparks:true}]
fs.writeFileSync(name+'.curtain.json',JSON.stringify({name,w:W,fps:10,layers,frames}))
fs.writeFileSync(name+'.gif',encode(W,H,flat,10))
const preview=flat.map(a=>Array.from({length:240*312},(_,i)=>i%12===11||Math.floor(i/240)%12===11?0:a[Math.floor(i/2880)*20+Math.floor(i%240/12)]))
fs.writeFileSync(name+' preview.gif',encode(240,312,preview,10))


