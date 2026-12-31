const fireButton=button('effects',icon('explode')+'Fireworks<b></b>'+icon('right'),()=>fireworksDialog(false))
fireButton.id='fireButton'
$('effects').prepend(fireButton)
function fireworksDialog(edit){
 const previous=edit?p.layers[l].fireworks:Fireworks.defaults
 const base=p.layers.slice()
 if(edit)base.splice(l,1)
 let seed=previous.seed,plan,tick=0
 const fields=`
 <div id="typePanel">
  <div>
   <label>Placement<select id="position"><option>In front of text</option><option>Behind text</option></select></label>
   <label>Radius (px)<input id="radius" type="number" min="2" max="18" required></label>
   <label>Bursts per second<input id="rate" type="number" min="0.1" max="8" step="0.1" required></label>
   <label>Colors<select id="swatches"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
   <div id="paints" class="row">${[0,1,2,3].map(i=>'<input type="color" aria-label="Burst color '+(i+1)+'" id="paint'+i+'">').join('')}</div>
   <button type="button" class="box" id="shuffle">Shuffle positions</button>
   <small>Each burst uses the next color. White sparks mark the flash. Foreground sparks brighten text and stay dim between letters.</small>
  </div>
  <div><canvas id="typePreview"></canvas><p id="timing"></p>
  <small id="fireNote"></small></div>
 </div>`
 ask(edit?'Edit fireworks':'Fireworks',fields,()=>{
  if(!plan)return
  const {layers,total,make,pos}=plan
  const frames=Array.from({length:total},(_,i)=>make(i))
  record()
  p.layers=layers;p.frames=frames;l=pos;f=0
 },edit?'Update fireworks':'Add fireworks')
 $('position').selectedIndex=previous.front?0:1
 $('radius').value=previous.radius
 $('rate').value=previous.rate
 $('swatches').value=previous.colors.length
 for(let i=0;i<4;i++)$('paint'+i).value=rgb(previous.colors[i]??Fireworks.defaults.colors[i])
 function show(){
  if(!plan||!dialog.open||!$('typePreview'))return
  const i=tick++%plan.total
  bitmap($('typePreview'),Fireworks.compose(p.w,plan.layers,plan.make(i)))
 }
 function refresh(){
  plan=null
  $('ok').disabled=true
  if($('typePanel').querySelector(':invalid'))return
  const colors=[]
  for(let i=0;i<4;i++){
   const input=$('paint'+i)
   input.style.display=i<+$('swatches').value?'':'none'
   if(i<+$('swatches').value)colors.push(parseInt(input.value.slice(1),16))
  }
  const front=$('position').selectedIndex===0
  const o={front,colors,seed,radius:+$('radius').value,rate:+$('rate').value}
  const layers=base.slice(),first=layers.findIndex(o=>o.banner)
  const pos=front||first<0?layers.length:first
  layers.splice(pos,0,{...layer(edit?p.layers[l].name:'Fireworks'),fireworks:o,sparks:front})
  const n=p.frames.length
  const total=n*Math.max(1,Math.ceil(Math.max(p.fps/o.rate,2)/n))
  const bursts=Fireworks.build(o,p.w,total,p.fps,p.h)
  function make(i){
   const frame=p.frames[i%n].slice()
   if(edit)frame.splice(l,1)
   frame.splice(pos,0,bursts.frame(i))
   return frame
  }
  plan={layers,total,make,pos}
  $('timing').textContent=bursts.count+' bursts · '+(total/p.fps).toFixed(1)+' s · '+total+' frames'
  $('fireNote').textContent=(total>n?'Repeats the timeline to fit a full burst cycle. ':'Frequency rounds to whole bursts per loop. ')+(edit?'Updates replace this effect layer.':'Click ✳ on the layer to edit.')
  $('ok').disabled=false
  tick=0;show()
 }
 $('typePanel').oninput=refresh
 $('shuffle').onclick=()=>{seed++;refresh()}
 refresh()
 const timer=setInterval(show,1000/p.fps)
 dialog.addEventListener('close',()=>{clearInterval(timer);$('ok').disabled=false},{once:true})
}
