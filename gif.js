// The Android crop preset approximates the measured 562 x 599 viewport.
// Enlarge each LED to a solid rectangle without blending neighbouring cells.
function gifLayouts(w,h){
 const options=[{label:'Native grid',width:w,height:h,suffix:''}]
 if(w===20&&h===26)options.unshift(
  {label:'Android crop',width:220,height:234,suffix:' - Android'},
  {label:'Square',width:260,height:260,suffix:' - Square'}
 )
 return options
}
function exportLayout(layout,w,h,frames,fps){
 const {width,height}=layout
 if(width===w&&height===h)return encodeGif(w,h,frames,fps)
 const source=Array.from({length:width*height},(_,i)=>
  Math.floor(Math.floor(i/width)*h/height)*w+Math.floor((i%width)*w/width))
 // Expand just one frame at a time for long animations.
 return encodeGif(width,height,frames,fps,frame=>source.map(i=>frame[i]))
}
// Each frame has its own exact RGB palette. LZW codes grow one
// dictionary entry ahead of the decoder until the final prefix.
function encodeGif(w,h,frames,fps,expand=frame=>frame){
 const out=[],word=n=>out.push(n&255,n>>8),str=s=>out.push(...Array.from(s,c=>c.charCodeAt(0)))
 str('GIF89a');word(w);word(h);out.push(112,0,0,33,255,11);str('NETSCAPE2.0');out.push(3,1,0,0,0)
 frames.forEach((frame,i)=>{
  const palette=new Map(), indices=expand(frame).map(c=>{
   if(!palette.has(c))palette.set(c,palette.size)
   return palette.get(c)
  })
  if(palette.size>256)throw Error('Frame '+(i+1)+' contains '+palette.size+' colors. Reduce the frame to 256 colors or fewer before lossless export.')
  const bits=Math.max(2,Math.ceil(Math.log2(palette.size))),clear=1<<bits
  out.push(33,249,4,4);word(Math.round((i+1)*100/fps)-Math.round(i*100/fps));out.push(0,0,44)
  word(0);word(0);word(w);word(h);out.push(128+bits-1)
  for(const c of palette.keys())out.push(c>>16,c>>8&255,c&255)
  out.push(...Array((clear-palette.size)*3).fill(0),bits)
  let buffer=0,n=0,width=bits+1,next=clear+2,prefix=indices[0]
  const bytes=[],dict=new Map()
  function emit(code){
   buffer|=code<<n;n+=width
   while(n>=8){bytes.push(buffer&255);buffer>>>=8;n-=8}
   if(next===1<<width && width<12)width++
  }
  emit(clear)
  for(const k of indices.slice(1)){
   const key=prefix*256+k
   if(dict.has(key))prefix=dict.get(key)
   else{
    emit(prefix)
    if(next<4096)dict.set(key,next++)
    else{emit(clear);width=bits+1;next=clear+2;dict.clear()}
    prefix=k
   }
  }
  emit(prefix);emit(clear+1)
  if(n)bytes.push(buffer)
  for(let j=0;j<bytes.length;j+=255){
   const block=bytes.slice(j,j+255);out.push(block.length,...block)
  }
  out.push(0)
 })
 return new Uint8Array([...out,59])
}
