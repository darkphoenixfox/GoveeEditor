const fs=require('fs')
eval(fs.readFileSync('gif.js','utf8')+';global.encode=encodeGif;global.layouts=gifLayouts;global.renderGif=exportLayout')
global.Banner=require('./banner.js')
const Fireworks=require('./fireworks.js')
const w=20,fps=10,name='Happy 2027 - Gradient'
const banner={message:'HAPPY 2027',face:'LED',height:12,top:7,bold:true,spacing:1,gap:5,first:0xcdffff,second:0x1592ff,third:0xfffa91,fourth:0xff5510,mode:'Word gradients',axis:'Vertical',direction:'Left',speed:10}
const strip=Banner.build(banner)
const fireworks={...Fireworks.defaults,rate:2.5,colors:[0xff2472,0x1effcf,0xffac20,0xab52ff]}
const bursts=Fireworks.build(fireworks,w,strip.period,fps)
const layers=[{name:banner.message,visible:true,banner},{name:'Fireworks',visible:true,fireworks,sparks:true}]
const frames=Array.from({length:strip.period},(_,i)=>[strip.frame(w,-i),bursts.frame(i)])
const flat=frames.map(frame=>Fireworks.compose(w,layers,frame))
fs.writeFileSync(name+'.curtain.json',JSON.stringify({name,w,fps,layers,frames}))
for(const layout of layouts(w,26))fs.writeFileSync(name+layout.suffix+'.gif',renderGif(layout,w,26,flat,fps))
const preview=flat.map(a=>Array.from({length:240*312},(_,i)=>i%12===11||Math.floor(i/240)%12===11?0:a[Math.floor(i/2880)*20+Math.floor(i%240/12)]))
fs.writeFileSync(name+' preview.gif',encode(240,312,preview,fps))
