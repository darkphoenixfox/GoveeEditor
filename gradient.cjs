const fs=require('fs')
eval(fs.readFileSync('gif.js','utf8')+';global.encode=encodeGif;global.layouts=gifLayouts;global.renderGif=exportLayout')
global.Banner=require('./banner.js')
const Fireworks=require('./fireworks.js')
const w=30,h=32,fps=12,name='Happy 2027 - Gradient'
const banner={message:'HAPPY 2027',face:'LED',height:16,top:8,bold:true,spacing:1,gap:5,first:0xcdffff,second:0x1592ff,third:0xfffa91,fourth:0xff5510,mode:'Word gradients',axis:'Vertical',direction:'Left',speed:fps}
const strip=Banner.build(banner)
const fireworks={...Fireworks.defaults,radius:9,rate:2.5,colors:[0xff2472,0x1effcf,0xffac20,0xab52ff]}
const bursts=Fireworks.build(fireworks,w,strip.period,fps,h)
const layers=[{name:banner.message,visible:true,banner},{name:'Fireworks',visible:true,fireworks,sparks:true}]
const frames=Array.from({length:strip.period},(_,i)=>[strip.frame(w,-i,h),bursts.frame(i)])
const flat=frames.map(frame=>Fireworks.compose(w,layers,frame))
fs.writeFileSync(name+'.curtain.json',JSON.stringify({name,w,h,fps,layers,frames}))
for(const layout of layouts(w,h))if(layout.width===w||process.argv.includes('--scaled'))
 fs.writeFileSync(name+layout.suffix+'.gif',renderGif(layout,w,h,flat,fps))
