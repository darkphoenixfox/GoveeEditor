// A periodic particle simulation. Every launch is a function of its frame,
// so scrubbing, previewing and exporting always give the same pixels.
const Fireworks=(()=>{
 const tau=2*Math.PI
 const defaults={colors:[0xff2671,0x24eeff,0xffac20,0xa250ff],radius:7,rate:2,front:true,seed:1}
 const dim=(c,a)=>[16,8,0].reduce((v,s)=>v|(Math.round((c>>s&255)*a)<<s),0)
 const peak=c=>Math.max(c>>16,c>>8&255,c&255)
 function build(o,w,total,fps,height=26){
  const seconds=total/fps
  const count=Math.max(1,Math.round(o.rate*seconds))
  const launches=Array.from({length:count},(_,i)=>{
   const n=i+o.seed
   return {
    start:i*seconds/count,
    x:Math.round(2+((n*.618034)%1)*(w-5)),
    y:Math.round([3,21,10,4,22,15][i%6]*height/26)+Math.round(Math.sin(n*17)),
    color:o.colors[i%o.colors.length],angle:n*2.4
   }
  })
  function frame(t){
   const out=Array(height*w).fill(-1)
   function dot(x,y,c){
    x=Math.round(x);y=Math.round(y)
    if(x<0||x>=w||y<0||y>=height||!c)return
    const j=y*w+x
    if(out[j]<0||peak(c)>peak(out[j]))out[j]=c
   }
   for(const {start,x,y,color,angle} of launches){
    // Include tails from the preceding cycle on short timelines.
    const phase=((t/fps-start+.4)%seconds+seconds)%seconds-.4
    for(let age=phase;age<1.4;age+=seconds){
     if(age<-.00001){
      const h=y-age*(height-y)/.4
      for(let j=0;j<3;j++)dot(x,h+j,dim(j?color:0xfffbc4,1-j*.35))
      continue
     }
     if(age<.16){
      for(let k=-1;k<=1;k++){dot(x+k,y,color);dot(x,y+k,color)}
      dot(x,y,0xffffff)
     }
     const rays=Math.max(10,Math.round(o.radius*2.2))
     for(let tail=0;tail<=1;tail++)for(let j=0;j<rays;j++){
      const u=age-tail*.115
      if(u<0||u>1.24+(j%4)*.05)continue
      const a=angle+j*tau/rays
      const r=o.radius*(1-Math.exp(-u*2.7))*(j%2?.68:1)
      const glow=(1-tail*.69)*Math.min(1,(1.4-age)*1.6)
      const white=!tail&&(u<.12||(j+Math.floor(u*10))%9===0)
      dot(x+Math.cos(a)*r,y+Math.sin(a)*r*.85+u*u*1.65,dim(white?0xfff9d1:color,glow))
     }
    }
   }
   return out
  }
  return {count,frame}
 }
 function compose(w,layers,frame){
  const a=Array(frame[0].length).fill(0)
  const banners=layers.filter(o=>o.visible&&o.banner).map(o=>o.banner)
  const seen=[]
  layers.forEach((item,j)=>{
   if(!item.visible)return
   if(item.banner)seen.push(item.banner)
   if(item.sparks)Banner.overlay(a,frame[j],w,seen)
   else frame[j].forEach((v,i)=>{
    if(v<0)return
    const y=Math.floor(i/w)
    a[i]=item.fireworks&&banners.some(b=>y>=b.top-1&&y<=b.top+b.height)?dim(v,.18):v
   })
  })
  return a
 }
 return {defaults,build,compose}
})()
if(typeof module!=='undefined')module.exports=Fireworks
