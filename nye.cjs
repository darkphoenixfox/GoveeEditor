const fs=require('fs')
eval(fs.readFileSync('gif.js','utf8')+';global.encode=encodeGif')
const W=20,H=26,N=100,tau=2*Math.PI
const frames=[],flat=[],blank=()=>Array(W*H).fill(-1)
const digit={
 3:[30,1,1,14,1,1,30],2:[14,17,1,6,8,16,31],1:[4,12,4,4,4,4,14]
}
const year=[[6,9,1,2,4,8,15],[6,9,9,9,9,9,6],[6,9,1,2,4,8,15],[15,1,1,2,2,4,4]]
const gold=[0xffffde,0xfff393,0xffde55,0xffb620,0xff9010,0xff7510,0xff520c]
const colors=[0xff2579,0x24eeff,0xffb51c,0x9e55ff,0x14ffaa]
const dim=(c,a)=>[16,8,0].reduce((v,s)=>v|(Math.round((c>>s&255)*a)<<s),0)
for(let t=0;t<N;t++){
 const bg=blank(),fx=blank(),text=blank()
 function put(layer,x,y,c){
  x=Math.round(x);y=Math.round(y)
  if(x>=0&&x<W&&y>=0&&y<H)layer[y*W+x]=c
 }
 for(let x=0;x<W;x++){
  const h=[3,3,1,4,4,2,2,5,5,2,1,3,3,2,4,4,1,2,3,3][x]
  for(let j=0;j<h;j++)put(bg,x,25-j,(x*31+j*7+Math.floor(t/12))%9===0?0xffac20:0x101557)
 }
 for(let j=0;j<16;j++){
  const x=(j*7+1)%20,y=(j*13+2)%22
  if(y<8||y>16)put(bg,x,y,dim(0x929aff,.1+.45*(1+Math.sin(j*23+t*.35))))
 }
 if(t<30){
  const n=3-Math.floor(t/10),phase=t%10
  for(let k=0;k<52;k++){
   let a=k*tau/52
   put(fx,9.5+9.3*Math.sin(a),11-10.6*Math.cos(a),k/52>=phase/10?colors[3-n]:0x161131)
  }
  digit[n].forEach((row,y)=>{
   for(let x=0;x<5;x++)if(row&(16>>x))for(let j=0;j<4;j++)put(text,5+x*2+j%2,4+y*2+(j>>1),gold[y])
  })
 }
 function fire(start,x,y,r,c){
  const age=t-start
  if(age< -6||age>16)return
  if(age<0){
   for(let j=0;j<4;j++)put(fx,x,y-age*(24-y)/6+j,dim(j?c:0xfff6ba,1-j*.25))
   return
  }
  if(age<3)for(let k=-2;k<=2;k++){
   put(fx,x+k,y,0xfff6bf);put(fx,x,y+k,0xffffff)
  }
  for(let tail=2;tail>=0;tail--)for(let i=0;i<16;i++){
   const u=age-tail
   if(u<0||u>13+(i%4))continue
   const a=i*tau/16+start*.12,d=r*(1-Math.exp(-u*.21))*(i%2?.68:1)
   const light=(1-tail*.34)*Math.min(1,(17-age)/7)
   put(fx,x+d*Math.cos(a),y+d*Math.sin(a)+u*u*.014,dim(!tail&&((i+age)%5===0||age<3)?0xfff9cd:c,light))
  }
 }
 for(const [s,x,y,r,k] of [[30,9,4,6,0],[32,4,18,5,1],[35,16,18,5,3],[41,3,4,5,4],[46,15,3,6,2],[50,8,18,5,0],[56,7,3,6,1],[61,16,18,5,4],[65,16,4,5,0],[69,3,17,5,2],[73,5,4,6,3],[79,12,18,5,1],[82,14,3,6,4],[85,3,18,4,0],[87,4,4,5,2]])fire(s,x,y,r,colors[k])
 if(t>=30){
  for(let y=8;y<=16;y++)for(let x=0;x<20;x++)put(text,x,y,0)
  year.forEach((rows,i)=>rows.forEach((row,y)=>{
   for(let x=0;x<4;x++)if(row&(8>>x)){
    const col=i*5+x
    put(text,col,y+9,(t-30)%27===col||t<33?0xffffff:gold[y])
   }
  }))
 }
 frames.push([bg,fx,text])
 flat.push(bg.map((v,i)=>text[i]>=0?text[i]:fx[i]>=0?fx[i]:Math.max(v,0)))
}
const name='Midnight 2027'
fs.writeFileSync(name+'.curtain.json',JSON.stringify({name,w:W,fps:10,layers:['City lights','Fireworks','Countdown & year'].map(name=>({name,visible:true})),frames}))
fs.writeFileSync(name+'.gif',encode(W,H,flat,10))
const preview=flat.map(a=>Array.from({length:200*260},(_,i)=>a[Math.floor(i/2000)*20+Math.floor(i%200/10)]))
fs.writeFileSync(name+' preview.gif',encode(200,260,preview,10))
