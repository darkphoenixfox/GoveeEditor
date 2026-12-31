const $=id=>document.getElementById(id)
const paths={
pen:'M4 16 17 3l4 4L8 20l-5 1z M14 6l4 4',erase:'M3 14 14 3l7 7-11 11H9z M8 9l7 7 M10 21h11',
fill:'M3 12 13 2l9 9-10 10z M3 12h18 M5 2l8 8 M21 16q-4 5 0 5t0-5',
line:'M4 20 20 4',rect:'M3 5h18v14H3z',circle:'M12 3a9 9 0 1 1-.01 0',
pick:'M4 16 14 6l4 4L8 20H4z M12 4l8 8 M15 7l4-4 2 2-4 4',
plus:'M4 12h16 M12 4v16',minus:'M5 12h14',folder:'M2 5h8l3 3h9v12H2z M2 11h20',
save:'M3 3h14l4 4v14H3z M7 3v7h9V3 M7 21v-7h10v7',
download:'M12 3v12 M6 9l6 6 6-6 M3 15v6h18v-6',
image:'M3 3h18v18H3z M3 17l6-6 5 5 3-3 4 4 M15 7h1v1h-1z',
undo:'M4 11h11a6 6 0 0 1 0 12 M10 5l-6 6 6 6',redo:'M20 11H9a6 6 0 0 0 0 12 M14 5l6 6-6 6',
grid:'M3 3h18v18H3z M9 3v18 M15 3v18 M3 9h18 M3 15h18',
onion:'M9 5a7 7 0 1 0 .01 0 M15 5a7 7 0 1 1-.01 0',
eye:'M1 12Q12 -3 23 12 12 27 1 12z M12 9a3 3 0 1 1-.01 0',hide:'M3 3l18 18 M3 9l-2 3q6 8 14 6 M8 6q9-2 15 6l-3 3',
up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',right:'M9 6l6 6-6 6',
trash:'M3 6h18 M9 3h6 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
snow:'M12 1v22 M2 6l20 12 M2 18 22 6 M9 3l3 3 3-3 M9 21l3-3 3 3 M3 10l4-1-1-4 M18 19l-1-4 4-1 M6 19l1-4-4-1 M18 5l-1 4 4 1',
blink:'M10 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z M19 1v6 M16 4h6 M19 17v4 M17 19h4',
explode:'M12 2v5 M12 17v5 M2 12h5 M17 12h5 M5 5l4 4 M15 15l4 4 M5 19l4-4 M15 9l4-4 M12 12h.1',
prev:'M5 5v14 M19 5 8 12l11 7z',next:'M19 5v14 M5 5l11 7-11 7z',play:'M6 4l13 8-13 8z',pause:'M7 5v14 M17 5v14',
copy:'M8 8h13v13H8z M4 16H3V3h13v1'}
const icon=k=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(e=>{if(!e.textContent)e.classList.add('icon');e.innerHTML=icon(e.dataset.i)+e.innerHTML})
const board=$('board'),dialog=document.querySelector('dialog'),rgb=n=>'#'+n.toString(16).padStart(6,'0')
let p,f=0,l=0,tool='pen',color=0x65efbd,zoom=1,grid=true,onion=false,timer,stroke,historyBack=[],future=[]
const blank=()=>Array(p.w*p.h).fill(-1),layer=name=>({name,visible:true}),current=()=>p.frames[f][l]
function sunset(){
 const w=20,H=26,frames=[]
 for(let t=0;t<12;t++){
  const sky=[],land=Array(w*H).fill(-1),stars=land.slice()
  const bands='181245 211456 311968 47227a 642789 873295 a53697 ca4198 ed4c91 fc6585 ff8177 ff996b ffb967 ffc870 ff975a ff765e e85480 b74099 8539a3 662fa0 4d298e 422780 32206e 291c60 201755 151347'.split(' ').map(x=>parseInt(x,16))
  for(let y=0;y<H;y++)for(let x=0;x<w;x++){
   let c=bands[y],d=x-9.5
   if(d*d+(y-11.5)**2<=20&&y<16)c=y<10?0xfff5ac:y<13?0xffda73:0xffac55
   if(y>=16){
    let a=Math.sin(y*78+t*Math.PI/6)
    if(Math.abs(d+a)<(1+Math.sin(y*45+t*Math.PI/6))*1.6+.6)c=y<19?0xffb965:y<22?0xff776a:0xeb5499
    else if(Math.cos(x*.8+y*21+t*Math.PI/6)>.77)c=bands[y-2]
   }
   sky.push(c)
   let i=y*w+x
   if(y>=Math.min(10+Math.abs(x-3),9+Math.abs(x-17))&&y<=16)land[i]=0x602477
   if(y>=Math.min(12+x*.75,12+(19-x)*.8)&&y<=17)land[i]=0x331963
   if(y>=Math.min(16+x*.6,16+(19-x)*.55)&&y<=19)land[i]=0x211448
   if(y>=Math.min(19+x,18+(19-x)*1.2))land[i]=0x0b0a24
  }
  for(const [x,y,h] of [[1,22,10],[4,24,6],[15,24,7],[18,22,11]]){
   for(let j=0;j<h;j++){
    const r=Math.max(0,Math.floor(j*.26)-(j%3===0?1:0))
    for(let k=-r;k<=r;k++)if(x+k>=0&&x+k<w)land[(y-h+j)*w+x+k]=0x0b0a24
   }
  }
  const points=[[4,2],[13,4],[17,1],[1,5],[8,5],[10,1],[18,6],[6,4]]
  for(const [j,[x,y]] of points.entries()){
   let i=y*w+x
   stars[i]=(t+j)%6<3?0xffebc7:0xaf80e7
   if((t+j)%12===0)for(let k of [-w,w,-1,1])stars[i+k]=0xffbcdb
  }
  frames.push([sky,land,stars])
 }
 return {name:'Sunset Lake',w,h:H,fps:8,layers:['Sunset','Mountains','Starlight'].map(layer),frames}
}
function snapshot(){return {p:structuredClone(p),f,l}}
function record(){stop();historyBack.push(snapshot());if(historyBack.length>32)historyBack.shift();future=[]}
function restore(from,to){if(!from.length)return;stop();to.push(snapshot());({p,f,l}=from.pop());zoom=1;render()}
function bannerPosition(){
 const front=p.layers.findIndex(item=>item.sparks)
 const back=p.layers.findLastIndex(item=>item.fireworks&&!item.sparks)
 return Math.max(back+1,Math.min(l+1,front<0?p.layers.length:front))
}
function composite(index,replacement=-1,preview=null,options=null){
 if(replacement===-1)return Fireworks.compose(p.w,p.layers,p.frames[index])
 const layers=p.layers.slice(),frame=p.frames[index].slice()
 const pos=replacement===-2?bannerPosition():replacement
 layers.splice(pos,replacement===-2?0:1,{visible:true,banner:options})
 frame.splice(pos,replacement===-2?0:1,preview)
 return Fireworks.compose(p.w,layers,frame)
}
function bitmap(canvas,a){
 canvas.width=p.w;canvas.height=p.h
 const ctx=canvas.getContext('2d')
 a.forEach((v,i)=>{if(v>=0){ctx.fillStyle=rgb(v);ctx.fillRect(i%p.w,Math.floor(i/p.w),1,1)}})
}
function draw(){
 const stage=$('stage'),s=Math.max(2,Math.min((stage.clientWidth-48)/p.w,(stage.clientHeight-48)/p.h))*zoom
 const d=devicePixelRatio
 board.width=Math.round(p.w*s*d);board.height=Math.round(p.h*s*d)
 board.style.width=p.w*s+'px';board.style.height=p.h*s+'px'
 const ctx=board.getContext('2d'),a=composite(f),ghost=onion&&!timer&&p.frames.length>1?composite((f+p.frames.length-1)%p.frames.length):null
 ctx.fillStyle='#070810';ctx.fillRect(0,0,board.width,board.height)
 const step=s*d,g=grid?Math.max(1,Math.round(step*.1)):0
 a.forEach((v,i)=>{
  const x=i%p.w,y=Math.floor(i/p.w),X=Math.round(x*step),Y=Math.round(y*step)
  const rect=[X,Y,Math.round((x+1)*step)-X-g,Math.round((y+1)*step)-Y-g]
  ctx.fillStyle=grid&&!v?'#21232c':rgb(v);ctx.fillRect(...rect)
  if(ghost&&ghost[i]!==v){ctx.globalAlpha=.38;ctx.fillStyle=rgb(ghost[i]);ctx.fillRect(...rect);ctx.globalAlpha=1}
 })
 if($('screen'))bitmap($('screen'),a)
 $('zoom').textContent=Math.round(zoom*100)+'%'
}
function button(parent,html,fn,title=''){
 const e=document.createElement('button');e.innerHTML=html;e.onclick=fn;e.title=title;$(parent).append(e);return e
}
function display(){
 draw()
 $('count').textContent=(f+1)+' / '+p.frames.length
 Array.from($('frames').children).forEach((e,i)=>e.classList.toggle('on',i===f))
 $('frames').children[f].scrollIntoView({block:'nearest',inline:'nearest'})
 $('layers').querySelectorAll('canvas').forEach((c,j)=>bitmap(c,p.frames[f].at(-j-1)))
}
function render(){
 updateExportSizes()
 $('name').value=p.name;$('size').value=gridID(p.w,p.h);$('fps').value=p.fps
 $('coords').textContent=p.w+' × '+p.h+'   ·   '+p.w*p.h+' LEDs'
 $('undo').disabled=!historyBack.length;$('redo').disabled=!future.length
 $('up').disabled=l===p.layers.length-1;$('down').disabled=l===0
 $('removeLayer').disabled=p.layers.length===1
 $('layers').replaceChildren()
 p.layers.forEach((item,j)=>{
  let e=document.createElement('div');e.className='layer'+(j===l?' on':'')
  e.innerHTML='<button title="Toggle visibility">'+icon(item.visible?'eye':'hide')+'</button><canvas></canvas><div></div>'
  e.lastChild.textContent=item.name;e.title=item.name
  if(item.banner||item.fireworks){
   const edit=document.createElement('button')
   edit.textContent=item.banner?'T':'✳';edit.title=item.banner?'Edit scrolling text':'Edit fireworks';edit.className='typeEdit'
   edit.onclick=event=>{event.stopPropagation();l=j;render();if(item.banner)textDialog(true);else fireworksDialog(true)}
   e.append(edit)
  }
  e.onclick=()=>{l=j;render()}
  e.firstChild.onclick=event=>{event.stopPropagation();record();item.visible=!item.visible;render()}
  $('layers').prepend(e)
 })
 $('frames').replaceChildren()
 p.frames.forEach((_,i)=>{
  let e=button('frames','<canvas></canvas>'+String(i+1).padStart(2,'0'),()=>{stop();f=i;display()})
  e.className='box';bitmap(e.firstChild,composite(i))
 })
 display()
}
function stop(){clearInterval(timer);timer=null;$('play').innerHTML=icon('play')}
function step(n){f=(f+n+p.frames.length)%p.frames.length;display()}
function toggle(){if(timer){stop();draw()}else{$('play').innerHTML=icon('pause');timer=setInterval(()=>step(1),1000/p.fps);draw()}}
$('play').onclick=toggle
$('prev').onclick=()=>{stop();step(-1)}
$('next').onclick=()=>{stop();step(1)}
$('preview').onclick=()=>{ask('Animation preview','<canvas id="screen"></canvas>',()=>{},'Done');$('cancel').hidden=true;$('cancel').style.display='none';toggle()}
dialog.onclose=()=>{stop();$('settings').replaceChildren();$('cancel').style.display='';$('cancel').hidden=false;draw()}
$('undo').onclick=()=>restore(historyBack,future)
$('redo').onclick=()=>restore(future,historyBack)
for(let id of ['onion','grid'])$(id).onclick=()=>{let on=$(id).classList.toggle('on');if(id==='grid')grid=on;else onion=on;draw()}
for(let id of ['minus','plus','zoom'])$(id).onclick=()=>{zoom=id==='zoom'?1:Math.max(.5,Math.min(5,zoom+(id==='plus'?.25:-.25)));draw()}
function ask(title,content,action,label='Apply'){
 stop();$('heading').textContent=title;$('settings').innerHTML=content;$('ok').textContent=label
 dialog.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  try{action();dialog.close();render()}catch(err){alert(err.message)}
 }
 dialog.showModal()
}
$('cancel').onclick=()=>dialog.close()
const gridID=(w,h)=>w+'x'+h
const sizes=['30x32','60x32','90x32','20x26','40x26','60x26']
const speeds=[1,2,4,5,6,8,10,12,15,20,25,30]
function gridLabel(id){
 const [w,h]=id.split('x')
 return (h==='32'?'Curtain Lights Pro':'Curtain Lights 2')+' · '+w+' × '+h
}
for(const id of sizes)$('size').add(new Option(gridLabel(id),id))
for(let n of speeds)$('fps').add(new Option(n+' FPS',n))
$('fps').onchange=()=>{record();p.fps=+$('fps').value;render()}
$('name').onchange=()=>{record();p.name=$('name').value.trim()||'Untitled';render()}
function resizeGrid(w,h,stretch){
 p.frames=p.frames.map(frame=>frame.map(a=>Array.from({length:w*h},(_,i)=>{
  const x=stretch?Math.floor((i%w+.5)*p.w/w):i%w+(p.w-w)/2
  const y=stretch?Math.floor((Math.floor(i/w)+.5)*p.h/h):Math.floor(i/w)+(p.h-h)/2
  return x<0||x>=p.w||y<0||y>=p.h?-1:a[y*p.w+x]
 })))
 for(const {banner} of p.layers)if(banner){
  const top=stretch?Math.round(banner.top*h/p.h):banner.top+(h-p.h)/2
  banner.height=Math.min(h,stretch?Math.max(7,Math.round(banner.height*h/p.h)):banner.height)
  banner.top=Math.max(0,Math.min(top,h-banner.height))
 }
 p.w=w;p.h=h;zoom=1
}
$('size').onchange=()=>{
 const [w,h]=$('size').value.split('x').map(Number);$('size').value=gridID(p.w,p.h)
 ask('Resize to '+w+' × '+h,'<label>All frames<select id="fit"><option>Center and crop</option><option>Stretch</option></select></label>',()=>{
  record();resizeGrid(w,h,$('fit').selectedIndex===1)
 })
}
const num=(label,id,value,max)=>'<label>'+label+'<input id="'+id+'" type="number" min="1" max="'+max+'" required value="'+value+'"></label>'
$('new').onclick=()=>ask('New animation','<label>Project<input id="title" value="Untitled" maxlength="60"></label><label>Curtain<select id="width">'+sizes.map(w=>'<option value="'+w+'">'+gridLabel(w)+'</option>').join('')+'</select></label>'+num('Frames','length',12,300),()=>{
 record()
 const [w,h]=$('width').value.split('x').map(Number)
 p={name:$('title').value.trim()||'Untitled',w,h,fps:8,layers:[layer('Layer 1')]}
 p.frames=Array.from({length:+$('length').value},()=>[blank()]);l=f=0;zoom=1
},'Create')
function insert(copy){
 record();const frame=copy?structuredClone(p.frames[f]):p.layers.map(blank)
 p.frames.splice(++f,0,frame);render()
}
$('add').onclick=()=>insert(false);$('copy').onclick=()=>insert(true)
$('remove').onclick=()=>{record();if(p.frames.length===1)p.frames[0]=p.layers.map(blank);else p.frames.splice(f,1);f=Math.min(f,p.frames.length-1);render()}
function addLayer(name){p.layers.splice(++l,0,layer(name));for(const frame of p.frames)frame.splice(l,0,blank())}
$('addLayer').onclick=()=>{record();addLayer('Layer '+(p.layers.length+1));render()}
$('removeLayer').onclick=()=>{record();p.layers.splice(l,1);for(const frame of p.frames)frame.splice(l,1);l=Math.max(0,l-1);render()}
$('rename').onclick=()=>{ask('Rename layer','<label>Name<input id="title" required maxlength="40"></label>',()=>{record();p.layers[l].name=$('title').value});$('title').value=p.layers[l].name}
for(let [id,d] of [['up',1],['down',-1]])$(id).onclick=()=>{
 record();for(const a of [p.layers,...p.frames])[a[l],a[l+d]]=[a[l+d],a[l]];l+=d;render()
}
function choose(k){
 tool=k;for(let e of $('tools').children)e.classList.toggle('on',e.dataset.tool===k)
 $('pick').classList.toggle('on',k==='pick')
}
function tint(c){
 color=c;$('color').value=rgb(c);$('hex').value=rgb(c).toUpperCase()
 for(let e of $('palette').children)e.classList.toggle('chosen',e.title===rgb(c))
 if(['pick','erase'].includes(tool))choose('pen')
}
for(let [k,label,key] of [['pen','Pencil','B'],['erase','Eraser','E'],['fill','Fill','F'],['line','Line','L'],['rect','Rectangle','R'],['circle','Ellipse','O']]){
 const e=button('tools',icon(k)+label,()=>choose(k),label+' ('+key+')');e.dataset.tool=k;e.dataset.key=key
}
for(let c of 'ffffff b9c1d4 67728b 30374a 000000 ff5168 ff914c ffd454 fcf795 a4ed66 45d77d 65efbd 3cdbf4 479bff 5654ee 925cf8 c77bff fe67c2 ff96a3 9f523c'.split(' ')){
 button('palette','',()=>tint(parseInt(c,16)),'#'+c).style.background='#'+c
}
$('pick').onclick=()=>choose('pick')
$('color').oninput=e=>tint(parseInt(e.target.value.slice(1),16))
$('hex').onchange=e=>tint(/^#?[a-f0-9]{6}$/i.test(e.target.value)?parseInt(e.target.value.replace('#',''),16):color)
function point(e){
 const r=board.getBoundingClientRect()
 return [Math.max(0,Math.min(p.w-1,Math.floor((e.clientX-r.left)*p.w/r.width))),Math.max(0,Math.min(p.h-1,Math.floor((e.clientY-r.top)*p.h/r.height)))]
}
board.oncontextmenu=e=>e.preventDefault()
board.onpointerdown=e=>{
 if(stroke)return
 stop();const [x,y]=point(e),i=y*p.w+x
 if(tool==='pick'||e.altKey){tint(composite(f)[i]);return}
 record();p.layers[l].visible=true
 const k=e.button===2?'erase':tool
 if(k==='fill'){
  let a=current(),old=a[i],q=[i]
  while(q.length&&old!==color){
   let j=q.pop();if(a[j]!==old)continue;a[j]=color
   if(j%p.w)q.push(j-1);if(j%p.w<p.w-1)q.push(j+1);q.push(j+p.w,j-p.w)
  }
  render();return
 }
 board.setPointerCapture(e.pointerId);stroke={x,y,k,a:current().slice()};board.onpointermove(e)
}
board.onpointermove=e=>{
 const [x,y]=point(e);$('coords').textContent='X '+(x+1)+'   ·   Y '+(y+1)
 if(!stroke)return
 let {x:u,y:v,k,a}=stroke,dx=x-u,dy=y-v,steps=Math.max(1,Math.abs(dx),Math.abs(dy))
 const put=(x,y)=>current()[Math.round(y)*p.w+Math.round(x)]=k==='erase'?-1:color
 if(k==='pen'||k==='erase'){stroke.x=x;stroke.y=y}else p.frames[f][l]=a.slice()
 if(k==='rect'){
  for(let i=Math.min(x,u);i<=Math.max(x,u);i++){put(i,y);put(i,v)}
  for(let i=Math.min(y,v);i<=Math.max(y,v);i++){put(x,i);put(u,i)}
 }else if(k==='circle'){
  for(let t=0;t<6.29;t+=.5/steps)put((x+u+dx*Math.cos(t))/2,(y+v+dy*Math.sin(t))/2)
 }else for(let i=0;i<=steps;i++)put(u+dx*i/steps,v+dy*i/steps)
 draw()
}
board.onlostpointercapture=()=>{stroke=null;render()}
board.onpointerleave=()=>{$('coords').textContent=p.w+' × '+p.h+'   ·   '+p.w*p.h+' LEDs'}
for(const [kind,name] of [['snow','Snow'],['blink','Blink'],['explode','Explode']]){
 button('effects',icon(kind)+name+'<b></b>'+icon('right'),()=>{
  const snow=kind==='snow',blink=kind==='blink'
  ask(name+' pixels',(snow?'Create a falling snow layer in the selected color.':'Animate the current frame’s active layer. A new layer will replace it visually and the original will be hidden.')+' Short timelines will be extended by copying the last frame.'+
   num('Total frames','total',Math.max(12,p.frames.length),Math.max(300,p.frames.length))+
   (snow?num('Flakes','amount',35,500):blink?num('Frames per blink state','amount',3,300):num('Travel (pixels)','amount',12,100)),()=>{
    const n=+$('total').value,m=+$('amount').value,source=current().slice()
    if(n<p.frames.length)throw Error('Choose at least '+p.frames.length+' frames.')
    if(!snow&&source.every(c=>c<0))throw Error('Paint pixels on the active layer first.')
    record()
    while(p.frames.length<n)p.frames.push(structuredClone(p.frames.at(-1)))
    if(!snow)p.layers[l].visible=false
    addLayer(name)
    const flakes=Array.from({length:m},()=>[Math.floor(Math.random()*p.w),Math.random()*p.h])
    const particles=[]
    source.forEach((c,i)=>{if(c>=0)particles.push({x:i%p.w,y:Math.floor(i/p.w),c,s:.5+Math.random()})})
    const mean=k=>particles.reduce((sum,o)=>sum+o[k],0)/particles.length
    const cx=mean('x'),cy=mean('y')
    for(let j=0;j<n;j++){
     const a=p.frames[j][l],t=j/Math.max(1,n-1)
     if(snow)for(let [x,y] of flakes)a[Math.floor((y+p.h*j/n)%p.h)*p.w+x]=color
     else if(blink){if(Math.floor(j/m)%2===0)p.frames[j][l]=source.slice()}
     else for(const o of particles){
      const theta=o.x===cx&&o.y===cy?o.s*9:Math.atan2(o.y-cy,o.x-cx)
      const x=Math.round(o.x+m*t*o.s*Math.cos(theta)),y=Math.round(o.y+m*t*o.s*Math.sin(theta)+4*t*t)
      if(x>=0&&x<p.w&&y>=0&&y<p.h)a[y*p.w+x]=o.c
     }
    }
    f=0
   })
 })
}
// Split color clusters along their widest channel only when needed.
function reduceColors(a,limit){
 const unique=[...new Set(a.filter(c=>c>=0))]
 if(unique.length<=limit)return a
 const channel=(c,s)=>c>>s&255
 function group(values){
  let range=-1,shift
  for(const s of [16,8,0]){
   const vals=values.map(c=>channel(c,s)),delta=Math.max(...vals)-Math.min(...vals)
   if(delta>range){range=delta;shift=s}
  }
  return {values,range,shift}
 }
 const groups=[group(unique)]
 while(groups.length<limit){
  groups.sort((a,b)=>a.range-b.range)
  const {values,shift}=groups.pop(),mid=values.length>>1
  values.sort((a,b)=>channel(a,shift)-channel(b,shift))
  groups.push(group(values.slice(0,mid)),group(values.slice(mid)))
 }
 const map=new Map()
 for(const {values} of groups){
  let avg=0
  for(const s of [16,8,0])avg|=Math.round(values.reduce((sum,c)=>sum+channel(c,s),0)/values.length)<<s
  values.forEach(c=>map.set(c,avg))
 }
 return a.map(c=>map.get(c)??c)
}
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value=''
 let img
 try{img=await createImageBitmap(file)}catch{return alert('Cannot read this image. Try PNG or JPEG.')}
 ask('Import still image','<label>Resize<select id="fit"><option>Fit</option><option>Fill and crop</option><option>Stretch</option></select></label><label>Sampling<select id="sample"><option>Smooth</option><option>Nearest pixel</option></select></label><label>Palette<select id="limit"><option value="240">Up to 240 colors</option><option value="128">Up to 128 colors</option><option value="0">Keep all colors</option></select></label><label>All frames<input type="checkbox" checked id="all"></label>Import adds a new layer. Limiting the palette can change colors.',()=>{
  const canvas=document.createElement('canvas');canvas.width=p.w;canvas.height=p.h
  const ctx=canvas.getContext('2d'),mode=$('fit').selectedIndex
  ctx.imageSmoothingEnabled=!$('sample').selectedIndex;ctx.imageSmoothingQuality='high'
  const scale=(mode===0?Math.min:Math.max)(p.w/img.width,p.h/img.height)
  let w=mode===2?p.w:Math.round(img.width*scale)||1,h=mode===2?p.h:Math.round(img.height*scale)||1
  ctx.drawImage(img,Math.floor((p.w-w)/2),Math.floor((p.h-h)/2),w,h)
  const data=ctx.getImageData(0,0,p.w,p.h).data
  let a=blank().map((_,i)=>data[4*i+3]<128?-1:data[4*i]<<16|data[4*i+1]<<8|data[4*i+2])
  if(+$('limit').value)a=reduceColors(a,+$('limit').value)
  record();addLayer(file.name)
  p.frames.forEach((frame,i)=>{if(i===f||$('all').checked)frame[l]=a.slice()})
 },'Import')
 dialog.addEventListener('close',()=>img.close(),{once:true})
}
function download(data,type,ext){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=p.name+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('save').onclick=()=>download(JSON.stringify(p),'application/json','.curtain.json')
$('open').onclick=()=>$('project').click()
$('project').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value=''
 try{
  const q=JSON.parse(await file.text())
  q.h??=26
  if(!Number.isInteger(q.w)||!Number.isInteger(q.h)||typeof q.name!=='string'||!sizes.includes(gridID(q.w,q.h))||!speeds.includes(q.fps)||!q.layers.length||!q.layers.every(o=>typeof o.name==='string'&&typeof o.visible==='boolean')||!q.frames.length||!q.frames.every(frame=>frame.length===q.layers.length&&frame.every(a=>a.length===q.w*q.h&&a.every(c=>Number.isInteger(c)&&c>=-1&&c<=16777215))))throw Error()
  record();p=q;f=0;l=p.layers.length-1;zoom=1;render()
 }catch{alert('Invalid Curtain Studio project.')}
}
function updateExportSizes(){
 const select=$('layout')
 if(select.dataset.grid===gridID(p.w,p.h))return
 select.dataset.grid=gridID(p.w,p.h)
 const layouts=gifLayouts(p.w,p.h)
 const help={
  'Android crop':'Fits the slightly taller crop box seen in Govee Home. Each LED fills an 11 × 9 block. Leave the image centered at the default zoom.',
  'Govee crop cache':'Matches user_crop_gif.gif. Test input at the size Govee Home saved after cropping.',
  'Govee DIY effect':'Matches diy_effect_gif.gif. Test input at the saved effect size. The app may still resample it.',
  'Square':'For a square crop box. Each LED fills a 13 × 10 block.',
  'Pro native':'One pixel per LED across the selected Pro grid.',
  'Pro 5×':'Each LED fills a 5 × 5 block for an enlarged import.',
  'Native grid':'One pixel per LED. Use when the app accepts the original aspect ratio.'
 }
 select.replaceChildren(...layouts.map(o=>{
  const option=new Option(o.width+' × '+o.height+' · '+o.label,o.label)
  option.title=help[o.label]
  return option
 }))
 select.onchange=()=>select.title=help[select.value]
 select.onchange()
}
$('export').onclick=()=>{
 const frames=p.frames.map((_,i)=>composite(i))
 const layout=gifLayouts(p.w,p.h)[$('layout').selectedIndex]
 const over=frames.findIndex(a=>new Set(a).size>256)
 const save=()=>download(exportLayout(layout,p.w,p.h,over<0?frames:frames.map(a=>reduceColors(a,256)),p.fps),'image/gif',layout.suffix+'.gif')
 if(over<0)return save()
 ask('GIF color limit','Frame '+(over+1)+' exceeds 256 colors. Export will reduce colors only on affected frames. Your project stays unchanged.',save,'Reduce and export')
}
document.onkeydown=e=>{
 if(dialog.open||stroke||['INPUT','SELECT'].includes(e.target.tagName))return
 let k=e.key.toLowerCase(),id
 if(e.ctrlKey||e.metaKey)id=({z:e.shiftKey?'redo':'undo',y:'redo',d:'copy',s:'save'})[k]
 else{
  id=({' ':'play',arrowleft:'prev',arrowright:'next',i:'pick'})[k]
  for(let el of $('tools').children)if(el.dataset.key===k.toUpperCase())el.click()
 }
 if(id){e.preventDefault();$(id).click()}
}
p=sunset();resizeGrid(30,32,true);l=2;choose(tool);tint(color);render()
new ResizeObserver(draw).observe($('stage'))

$("name").nextElementSibling.onclick=()=>$("name").select()
