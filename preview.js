// A perspective view of the hanging strands. Dimensions are in millimetres.
// Panel pitch is estimated from the published envelope, including edge margins.
const drawCurtain=(()=>{
 const canvas=$('curtain'),room=$('room'),panel=$('theatre')
 const ctx=canvas.getContext('2d',{alpha:false})
 const backdrop=document.createElement('canvas'),sprites=new Map()
 const level=id=>Number($(id).value)
 let model,geometry,points=[],drag
 function reset(){
  const pro=p.h===32
  $('pitchX').value=pro?52.7:75
  $('pitchY').value=pro?55:76.9
  for(const slider of panel.querySelectorAll('input[type=range]'))slider.value=slider.defaultValue
 }
 function switchView(preview){
  if(preview===!panel.hidden||stroke)return
  stop()
  panel.hidden=!preview
  $('editor').hidden=preview
  for(const tab of [$('edit'),$('preview')]){
   const active=(tab.id==='preview')===preview
   tab.tabIndex=active?0:-1
   tab.setAttribute('aria-selected',String(active))
  }
  display()
  if(preview&&p.frames.length>1)toggle()
 }
 for(const tab of [$('preview'),$('edit')])tab.onclick=e=>{
  switchView(tab.id==='preview')
  if(e.detail)tab.blur()
 }
 document.querySelector('.viewTabs').onkeydown=e=>{
  if(e.key===' '){e.preventDefault();toggle();return}
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
  e.preventDefault()
  const preview=e.key==='Home'?false:e.key==='End'?true:panel.hidden
  switchView(preview)
  $(preview?'preview':'edit').focus()
 }
 $('resetView').onclick=()=>{reset();draw()}
 panel.oninput=e=>{
  if(e.target.validity.valid&&e.target.value!=='')draw()
 }
 panel.onchange=e=>{
  if(!e.target.validity.valid||e.target.value===''){
   e.target.value=Math.min(150,Math.max(20,level(e.target.id)))
   draw()
  }
 }
 if(!document.fullscreenEnabled)$('expand').hidden=true
 $('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():room.requestFullscreen()
 canvas.onpointerdown=e=>{
  drag={x:e.clientX,angle:level('angle')}
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  $('angle').value=drag.angle+(e.clientX-drag.x)*150/room.clientWidth
  draw()
 }
 canvas.onlostpointercapture=()=>drag=null
 canvas.ondblclick=()=>{$('angle').value=0;draw()}
 new ResizeObserver(()=>{if(!panel.hidden)draw()}).observe(room)

 // Cache the room and unlit fixtures. Only the light field changes per frame.
 function layout(width,height,px,py,angle,ambient){
  canvas.width=backdrop.width=width
  canvas.height=backdrop.height=height
  const g=backdrop.getContext('2d')
  const halfW=p.w*px/2,halfH=p.h*py/2
  const rad=angle*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad)
  const distance=Math.max(3000,halfW*2.7)
  const nearest=distance/(distance-halfW*Math.abs(sin))
  const scale=Math.min(width*.88/(2*halfW*cos),height*.88/(2*halfH))/nearest
  const project=(x,y)=>{
   const k=scale*distance/(distance+x*sin)
   return {x:width/2+x*cos*k,y:height/2+y*k,k}
  }
  const shade=(v,a=1)=>'rgba('+[v,v+2,v+6,a].join(',')+')'
  const wall=g.createRadialGradient(width/2,height*.42,0,width/2,height*.5,Math.hypot(width,height)*.58)
  wall.addColorStop(0,shade(6+ambient*68))
  wall.addColorStop(1,shade(1+ambient*14))
  g.fillStyle=wall;g.fillRect(0,0,width,height)
  function line(a,b,color,thickness){
   g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)
   g.lineWidth=thickness;g.strokeStyle=color;g.stroke()
  }
  const cols=p.h===32?30:20
  for(let start=0;start<p.w;start+=cols){
   const x=start*px-halfW
   const a=project(x+4,-halfH-6),b=project(x+cols*px-4,-halfH-6)
   line(a,b,'#0009',scale*16)
   line(a,b,shade(25+ambient*62),scale*10)
  }
  points=[]
  for(let x=0;x<p.w;x++){
   const mx=(x+.5)*px-halfW
   const top=project(mx,-halfH),end=project(mx,halfH-py*.5)
   line(top,end,shade(68+ambient*94,.32),Math.max(.7,top.k*2.6))
   for(let y=0;y<p.h;y++){
    const dot=project(mx,(y+.5)*py-halfH)
    const radius=Math.max(1.05,dot.k*6)
    points[y*p.w+x]={...dot,radius}
    g.beginPath();g.arc(dot.x,dot.y,radius,0,Math.PI*2)
    g.fillStyle=shade(29+ambient*85);g.fill()
    g.strokeStyle='#0006';g.lineWidth=.6;g.stroke()
   }
  }
 }
 // Additive halos let nearby LEDs illuminate the same patch of wall.
 function halo(color){
  if(sprites.has(color))return sprites.get(color)
  const tile=document.createElement('canvas');tile.width=tile.height=80
  const g=tile.getContext('2d'),glow=g.createRadialGradient(40,40,0,40,40,40)
  const c=rgb(color)
  for(const [r,a] of [[0,'ff'],[.075,'bf'],[.16,'65'],[.33,'2b'],[.6,'0d'],[1,'00']])glow.addColorStop(r,c+a)
  g.fillStyle=glow;g.fillRect(0,0,80,80)
  if(sprites.size>=512)sprites.delete(sprites.keys().next().value)
  sprites.set(color,tile)
  return tile
 }
 return function paint(colors){
  if(model!==p.h){model=p.h;reset()}
  const d=Math.min(2,devicePixelRatio)
  const width=Math.round(room.clientWidth*d),height=Math.round(room.clientHeight*d)
  if(!width||!height)return
  const px=level('pitchX'),py=level('pitchY')
  if(px<20||py<20||px>150||py>150)return
  const key=[width,height,p.w,p.h,px,py,level('angle'),level('ambient')].join('/')
  if(geometry!==key){
   layout(width,height,px,py,level('angle'),level('ambient')/100)
   geometry=key
   $('simModel').textContent=p.h===32?'Curtain Lights Pro':'Curtain Lights 2'
   $('simInfo').textContent=p.w+' × '+p.h+' · '+(p.w*p.h).toLocaleString()+' LEDs'
  }
  for(const out of panel.querySelectorAll('output')){
   const id=out.getAttribute('for'),value=level(id)+(id==='angle'?'°':'%')
   if(out.value!==value)out.value=value
  }
  ctx.drawImage(backdrop,0,0)
  const power=level('intensity')/100,bleed=level('bleed')/100
  if(!power)return
  ctx.save()
  if(bleed){
   ctx.globalCompositeOperation='lighter'
   ctx.globalAlpha=power*bleed
   colors.forEach((c,i)=>{
    if(!c)return
    const {x,y,k}=points[i],r=k*(40+bleed*97)
    ctx.drawImage(halo(c),x-r,y-r,r*2,r*2)
   })
  }
  ctx.globalCompositeOperation='source-over'
  ctx.globalAlpha=power
  colors.forEach((c,i)=>{
   if(!c)return
   const {x,y,radius:r}=points[i]
   ctx.fillStyle=rgb(c)
   ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()
   const highlight=Math.max(c>>16,c>>8&255,c&255)/255
   ctx.fillStyle='rgba(255,255,255,'+highlight*.62+')'
   ctx.beginPath();ctx.arc(x,y,r*.54,0,2*Math.PI);ctx.fill()
  })
  ctx.restore()
 }
})()
