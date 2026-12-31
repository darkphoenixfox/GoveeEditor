const fs=require('fs')
eval(fs.readFileSync('gif.js','utf8')+';global.encode=exportLayout;global.layouts=gifLayouts')
const w=30,h=32,fps=12,N=120,tau=Math.PI*2
const blank=()=>Array(w*h).fill(-1),frames=[],flat=[]
let seed=2027
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function mix(a,b,t){
 t=Math.max(0,Math.min(1,t))
 return [16,8,0].reduce((v,s)=>v|(Math.round((a>>s&255)*(1-t)+(b>>s&255)*t)<<s),0)
}
const dim=(c,t)=>mix(0,c,t)
function put(layer,x,y,c){
 x=Math.round(x);y=Math.round(y)
 if(x>=0&&x<w&&y>=0&&y<h)layer[y*w+x]=c
}
const stars=[]
while(stars.length<58){
 const x=Math.floor(rand()*w),y=Math.floor(rand()*h)
 if(stars.some(s=>Math.hypot(s.x-x,s.y-y)<2.3))continue
 stars.push({x,y,phase:rand(),cycles:2+Math.floor(rand()*4),color:[0xb9caff,0x68a6ff,0xffddb8,0xcc99ff][stars.length%4]})
}
function shape(lines){
 const dots=[],scale=n=>Math.round(n*1.4)
 for(const line of lines){
  for(let i=1;i<line.length;i++){
   const [x,y]=line[i-1].map(scale),[u,v]=line[i].map(scale),steps=Math.max(Math.abs(x-u),Math.abs(y-v),1)
   for(let j=0;j<=steps;j++){
    const a=Math.round(x+(u-x)*j/steps),b=Math.round(y+(v-y)*j/steps)
    if(!dots.some(d=>d.x===a&&d.y===b))dots.push({x:a,y:b,k:rand(),drift:rand()-.5})
   }
  }
 }
 return dots
}
const wing=[[0,-1],[3,-4],[6,-5],[7,-5],[7,-2],[6,0],[4,1],[6,3],[6,5],[4,6],[2,5],[0,2]]
const circle=Array.from({length:65},(_,j)=>[7*Math.cos(j*tau/64),7*Math.sin(j*tau/64)])
const shows=[
 [15,14,4,0xff8ca6,0xff095d,shape([[[-1,-4],[-3,-6],[-5,-6],[-7,-4],[-7,-1],[-6,1],[0,7],[6,1],[7,-1],[7,-4],[5,-6],[3,-6],[0,-3],[-1,-4]]])],
 [14,12,25,0xfffc8c,0xff7900,shape([[[0,-7],[2,-2],[8,-2],[3,2],[5,7],[0,4],[-5,7],[-3,2],[-8,-2],[-2,-2],[0,-7]]])],
 [15,15,7,0x39ffed,0x7755ff,shape([wing,wing.map(([x,y])=>[-x,y]),[[0,-2],[0,4]],[[-2,-6],[0,-4],[2,-6]],[[0,-4],[0,-2]],[[-4,-2],[-4,-1]],[[4,-2],[4,-1]]])],
 [14,13,22,0xffed57,0xff8c19,shape([circle,[[-3,-3],[-3,-1]],[[3,-3],[3,-1]],[[-4,1],[-3,3],[-1,4],[1,4],[3,3],[4,1]]])]
]
for(let t=0;t<N;t++){
 const sky=blank(),trail=blank(),sparks=blank(),glitter=blank()
 for(const s of stars){
  const glow=(.5+.5*Math.cos(tau*(s.phase+t*s.cycles/N)))**5
  if(glow>.94&&s.phase<.32)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])put(sky,s.x+dx,s.y+dy,dim(s.color,.28))
  put(sky,s.x,s.y,dim(s.color,.13+.62*glow))
 }
 shows.forEach(([cx,cy,origin,light,dark,dots],idx)=>{
  const age=(t-idx*30+N+8)%N-8
  if(age< -8||age>23)return
  if(age<3)for(let k=5;k>=0;k--){
   const u=(age+8-k)/8
   if(u<0||u>=1)continue
   put(trail,origin+(cx-origin)*u,cy+(h-cy)*(1-u)**1.35,k===0?0xfffee4:dim(light,1-k*.16))
  }
  if(age<0)return
  if(age<4){
   for(let i=0;i<12;i++){
    const a=i*tau/12
    put(glitter,cx+Math.cos(a)*(age+1),cy+Math.sin(a)*(age+1),dim(0xfff6cd,1-age*.22))
   }
   put(glitter,cx,cy,0xffffff)
  }
  for(const d of dots){
   const fall=Math.max(0,age-14)
   if(fall>4+5*d.k)continue
   const r=1-(1-Math.min(1,age/8))**2
   const x=cx+d.x*r+fall*d.drift*.56,y=cy+d.y*r+.066*fall*fall
   const hue=mix(light,dark,(d.y+10)/20)
   if(age>1&&age<8)put(trail,cx+.69*r*d.x,cy+.69*r*d.y,dim(hue,.33))
   const shine=(.5+.5*Math.cos(tau*(d.k+age*.12)))**12
   put(sparks,x,y,dim(mix(hue,0xffffff,.8*shine),1-fall*.1))
   if(age>=6&&age<=15&&d.k<.19){
    const radi=1.2+(age-6)*.07
    put(glitter,cx+d.x*radi,cy+d.y*radi+(age-6)**2*.022,dim(light,(16-age)/13))
   }
  }
 })
 frames.push([sky,trail,sparks,glitter])
 flat.push(sky.map((v,i)=>[glitter[i],sparks[i],trail[i],v,0].find(c=>c>=0)))
}
const name='Starlight Fireworks'
const layers=['Twinkling stars','Rocket trails','Shape bursts','Glitter'].map(name=>({name,visible:true}))
fs.writeFileSync(name+'.curtain.json',JSON.stringify({name,w,h,fps,layers,frames}))
for(const layout of layouts(w,h))if(layout.width===w||process.argv.includes('--scaled'))
 fs.writeFileSync(name+layout.suffix+'.gif',encode(layout,w,h,flat,fps))
