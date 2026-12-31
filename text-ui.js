$('scrollText').onclick=()=>textDialog(false)
function textDialog(edit){
 const previous=edit?p.layers[l].banner:null
 const defaults={message:'HAPPY 2027',face:'LED',height:12,top:(p.h-12)/2,bold:true,spacing:1,gap:5,first:color,second:0xffae22,mode:'Solid',direction:'Left',speed:p.fps}
 Object.assign(defaults,{axis:'Vertical',third:0xfff897,fourth:0xff4b17})
 const initial={...defaults,...previous}
 const fields=`
 <div id="typePanel">
  <div>
   <label>Message<input id="message" maxlength="80" required></label>
   <label>Font<select id="face"><option value="LED">LED capitals</option><option>Arial</option><option>Georgia</option><option>Verdana</option><option>Courier New</option></select></label>
   <label>Bold<input type="checkbox" id="bold"></label>
   <label>Height (px)<input type="number" id="height" min="7" max="${p.h}" required></label>
   <label>Top row<input type="number" id="top" min="0" required></label>
   <label>Letter spacing (px)<input type="number" id="spacing" min="1" max="8" required></label>
   <label>Repeat gap (px)<input type="number" id="gap" min="0" max="60" required></label>
   <label>Color style<select id="mode"><option>Solid</option><option>Gradient</option><option>Words</option><option>Word gradients</option></select></label>
   <label id="axisRow">Gradient per letter<select id="axis"><option>Vertical</option><option>Horizontal</option><option>Diagonal</option><option>Mirror</option></select></label>
   <div class="row"><label><span id="pairA">Colors</span><input type="color" id="first" aria-label="First color"></label><input type="color" id="second" aria-label="Second color"></div>
   <div id="pairB" class="row"><label>Even words<input type="color" id="third" aria-label="Even word start"></label><input type="color" id="fourth" aria-label="Even word end"></div>
   <label>Direction<select id="direction"><option>Left</option><option>Right</option></select></label>
   <label>Speed (px/sec)<input id="speed" type="number" min="1" max="60" required></label>
  </div>
  <div><canvas id="typePreview"></canvas><p id="timing"></p>
   <small>Speed snaps to complete loops. Extra frames repeat the existing timeline. ${edit?'Updating replaces all pixels on this text layer.':'Adds a layer above the selection. Click T on that layer to edit it.'}</small>
  </div>
 </div>`
 let plan,tick=0,clock
 ask(edit?'Edit scrolling text':'Scrolling text',fields,()=>{
  if(!plan)return
  const {o,total,pixels}=plan
  record()
  const old=p.frames.length
  while(p.frames.length<total)p.frames.push(structuredClone(p.frames[p.frames.length%old]))
  if(!edit){l=bannerPosition()-1;addLayer(o.message)}
  Object.assign(p.layers[l],{name:o.message,visible:true,banner:o})
  p.frames.forEach((frame,i)=>frame[l]=pixels(i))
  f=0
 },edit?'Update text':'Add text')
 const panel=$('typePanel')
 for(const key of Object.keys(defaults)){
  const input=$(key)
  if(input.type==='checkbox')input.checked=initial[key]
  else input.value=input.type==='color'?rgb(initial[key]):initial[key]
 }
 function show(){
  if(!plan||!dialog.open||!$('typePreview'))return
  const i=tick++%plan.total
  bitmap($('typePreview'),composite(i%p.frames.length,edit?l:-2,plan.pixels(i),plan.o))
 }
 function refresh(e){
  plan=null
  $('ok').disabled=true
  const mode=$('mode').value
  $('second').style.display=mode==='Solid'?'none':''
  $('axisRow').style.display=mode==='Gradient'||mode==='Word gradients'?'':'none'
  $('pairB').style.display=mode==='Word gradients'?'':'none'
  $('pairA').textContent=mode==='Word gradients'?'Odd words':mode==='Gradient'?'Start / end':'Colors'
  const max=p.h-Number($('height').value)
  $('top').max=max
  if(e?.target===$('height')&&max>=0)$('top').value=Math.floor(max/2)
  if(!panel.querySelector(':invalid')){
   try{
    const o={}
    for(const key of Object.keys(defaults)){
     const input=$(key)
     o[key]=input.type==='checkbox'?input.checked:input.type==='color'?parseInt(input.value.slice(1),16):input.type==='number'?input.valueAsNumber:input.value
    }
    const strip=Banner.build(o)
    const target=strip.period*p.fps/o.speed
    const cycles=Math.max(1,Math.round(p.frames.length/target))
    const total=Math.max(p.frames.length,Math.round(target))
    if(total>Math.max(600,p.frames.length))throw Error('Over 600 frames. Increase speed or shorten the message.')
    const travel=cycles*strip.period
    if(travel>=total*strip.period)throw Error('Lower the speed or raise the project FPS.')
    const pixels=i=>strip.frame(p.w,Math.floor(i*travel/total)*(o.direction==='Left'?-1:1),p.h)
    plan={o,total,pixels}
    tick=0;show()
    $('timing').textContent=total+' frames · '+(total/p.fps).toFixed(1)+' s · '+(travel*p.fps/total).toFixed(1)+' px/sec'
    $('ok').disabled=false
    return
   }catch(error){$('timing').textContent=error.message}
  }else $('timing').textContent='Check the message and numeric ranges.'
  bitmap($('typePreview'),blank())
 }
 panel.oninput=refresh
 refresh()
 clock=setInterval(show,1000/p.fps)
 dialog.addEventListener('close',()=>{clearInterval(clock);$('ok').disabled=false},{once:true})
}
