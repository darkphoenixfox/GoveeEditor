// A five-column LED alphabet. Each number encodes one row from left to right.
const Banner=(()=>{
 const alphabet={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
 G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
 J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
 P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
 S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
 V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
 Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
 0:[14,17,17,17,17,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
 3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
 6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
 9:[14,17,17,15,1,1,14],'!':[4,4,4,4,4,0,4],'?':[14,17,1,2,4,0,4],
 '.':[0,0,0,0,0,0,4],',':[0,0,0,0,0,4,8],'-':[0,0,0,31,0,0,0],
 ':':[0,4,0,0,0,4,0],'&':[12,18,20,8,21,18,13],"'":[4,4,8,0,0,0,0],
 '+':[0,4,4,31,4,4,0],'♥':[0,10,31,31,14,4,0]
 }
 function glyph(ch,o){
  const h=o.height,points=[]
  if(o.face==='LED'){
   const rows=alphabet[ch.toUpperCase()]
   if(!rows)throw Error('Choose a system font for “'+ch+'”.')
   const w=Math.max(5,Math.round(h*.45))+(o.bold?1:0)
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const row=rows[Math.floor((y+.5)*7/h)]
    const col=Math.floor((x+.5)*5/(w-(o.bold?1:0)))
    if((col<5&&(row&(16>>col)))||(o.bold&&x>0&&(row&(16>>Math.floor((x-.5)*5/(w-1))))))points.push([x,y])
   }
   return {w,points}
  }
  const canvas=document.createElement('canvas')
  canvas.width=100;canvas.height=64
  const ctx=canvas.getContext('2d')
  ctx.font=(o.bold?'900 ':'400 ')+'40px '+o.face
  ctx.fillText(ch,4,45)
  const data=ctx.getImageData(0,0,100,64).data
  let left=100,right=0
  for(let i=0;i<6400;i++)if(data[i*4+3]>90){left=Math.min(left,i%100);right=Math.max(right,i%100)}
  if(left>right)throw Error('Unable to render this character.')
  const w=Math.max(1,Math.round((right-left+1)*h/40))
  canvas.width=w;canvas.height=h
  const source=document.createElement('canvas')
  source.width=100;source.height=64
  source.getContext('2d').putImageData(new ImageData(data,100,64),0,0)
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(source,left,13,right-left+1,40,0,0,w,h)
  const mask=ctx.getImageData(0,0,w,h).data
  for(let i=0;i<w*h;i++)if(mask[4*i+3]>68)points.push([i%w,Math.floor(i/w)])
  return {w,points}
 }
 function mix(a,b,t){
  return [16,8,0].reduce((v,s)=>v|(Math.round((a>>s&255)*(1-t)+(b>>s&255)*t)<<s),0)
 }
 function build(o){
  let x=0,word=0
  const dots=[],cache=new Map()
  for(const ch of o.message.trim()){
   if(/\s/.test(ch)){x+=Math.round(o.height/3);word++;continue}
   if(!cache.has(ch))cache.set(ch,glyph(ch,o))
   const g=cache.get(ch)
   for(const [dx,y] of g.points){
    const v=y/(o.height-1),u=dx/Math.max(1,g.w-1)
    const t=({Horizontal:u,Diagonal:(u+v)/2,Mirror:1-Math.abs(2*v-1)})[o.axis]??v
    let c=o.mode==='Words'&&word%2?o.second:o.first
    if(o.mode==='Gradient'||o.mode==='Word gradients'){
     c=o.mode==='Word gradients'&&word%2?mix(o.third,o.fourth,t):mix(o.first,o.second,t)
    }
    dots.push([x+dx,y+o.top,c])
   }
   x+=g.w+o.spacing
  }
  if(!dots.length)throw Error('Enter a message.')
  const period=x+o.gap
  return {period,frame(w,shift,height=26){
   const pixels=Array(w*height).fill(-1)
   for(const [dx,y,c] of dots){
    for(let i=((dx+shift)%period+period)%period;i<w;i+=period)pixels[y*w+i]=c
   }
   return pixels
  }}
 }
 function highlight(base,c){
  const strength=Math.max(c>>16,c>>8&255,c&255)/255
  return [16,8,0].reduce((v,s)=>{
   const a=base>>s&255,b=c>>s&255
   return v|(Math.round(a+(255-a)*(.38*strength+.62*b/255))<<s)
  },0)
 }
 function overlay(pixels,sparks,w,banners){
  sparks.forEach((c,i)=>{
   if(c<0)return
   const y=Math.floor(i/w)
   if(!banners.some(o=>y>=o.top-1&&y<=o.top+o.height))pixels[i]=c
   else pixels[i]=pixels[i]?highlight(pixels[i],c):mix(0,c,.18)
  })
 }
 return {build,overlay}
})()
if(typeof module!=='undefined')module.exports=Banner
