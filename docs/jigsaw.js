const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
canvas.setAttribute('aria-label','Jigsaw table. Drag pieces together to join matching edges.')
board.append(canvas)
const sizes=[3,4,5,6,8,10,12,14,16]
const P=Puzzle
let table,tiles=[],picture=new Image(),preview=false,drag=null,frame=0
let width=1,height=1,scale=1,zoom=1,cx=0,cy=0,ratio=1
let view,spread,plus,minus,fit
function persist(){
 if(current)$('#unsaved').hidden=saves.put(current.id,state)
}
function start(n){
 const slots=shuffled(P.layout(n).slots)
 state={n,seed:Math.floor(Math.random()*1e6),groups:P.scatter(range(n*n),n,slots)}
 setup();persist()
}
function setup(){
 drag=null;preview=false;zoom=1;cx=cy=0
 table=P.layout(state.n)
 buildTiles();resize();updateStatus()
}
function buildTiles(){
 const {n,seed}=state
 for(const t of tiles)t.img.width=0
 tiles=[]
 if(!picture.naturalWidth)return
 // Crop once. Cache the individual cutouts so dragging large groups stays smooth.
 const scene=document.createElement('canvas'),s=scene.getContext('2d')
 scene.width=1728;scene.height=1296
 const factor=Math.max(scene.width/picture.naturalWidth,scene.height/picture.naturalHeight)
 const w=picture.naturalWidth*factor,h=picture.naturalHeight*factor
 s.drawImage(picture,(scene.width-w)/2,(scene.height-h)/2,w,h)
 const res=Math.min(4,scene.width/(100*n))
 for(let k=0;k<n*n;k++){
   const paths=P.paths(k,n,seed),outline=new Path2D(paths.outline)
   const img=document.createElement('canvas')
   img.width=Math.ceil(134*res);img.height=Math.ceil(102*res)
   const c=img.getContext('2d')
   c.scale(img.width/134,img.height/102);c.translate(67,51)
   c.clip(outline)
   c.drawImage(scene,-50-(k%n)*100,-37.5-Math.floor(k/n)*75,n*100,n*75)
   tiles.push({img,outline,edges:paths.edges.map(d=>new Path2D(d))})
 }
 scene.width=0
}
function resize(){
 const box=board.getBoundingClientRect()
 width=box.width;height=box.height;ratio=Math.min(devicePixelRatio||1,2)
 canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
 updateCamera();paint()
}
function updateCamera(){
 scale=Math.min(width/table.width,height/table.height)*zoom
 const maxX=Math.max(0,(table.width-width/scale)/2),maxY=Math.max(0,(table.height-height/scale)/2)
 cx=P.clamp(cx,-maxX,maxX);cy=P.clamp(cy,-maxY,maxY)
}
function updateStatus(){
 const {groups,n}=state,done=groups.length===1
 view.textContent=preview?'Back to pieces':'See picture'
 view.disabled=done
 spread.disabled=preview||!groups.some(g=>g.ids.length===1)
 plus.disabled=preview||zoom>=5;minus.disabled=fit.disabled=preview||zoom<=1
 const left=groups.filter(g=>g.ids.length===1).length
 say(current.title+' · '+(done?'Picture complete!':preview?'Tap the picture to return.':n*n+' pieces · '+left+' loose · '+(zoom>1?'Drag the background to pan.':'Drag matching edges together.')))
}
function paint(){
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height)
 if(!tiles.length)return
 if(preview||state.groups.length===1){
   const w=Math.min(width-16,(height-16)*4/3),h=w*.75
   const s=Math.max(w/picture.naturalWidth,h/picture.naturalHeight)
   const sw=w/s,sh=h/s
   ctx.drawImage(picture,(picture.naturalWidth-sw)/2,(picture.naturalHeight-sh)/2,sw,sh,(width-w)/2,(height-h)/2,w,h)
   return
 }
 ctx.translate(width/2,height/2);ctx.scale(scale,scale);ctx.translate(-cx,-cy)
 const {groups,n}=state
 ctx.fillStyle='#e4decb';ctx.fillRect(-50*n,-37.5*n,100*n,75*n)
 ctx.strokeStyle='#b2a68a';ctx.lineWidth=2/scale;ctx.strokeRect(-50*n,-37.5*n,100*n,75*n)
 for(const g of groups){
   for(const k of g.ids){
     const {x,y}=P.position(k,n,g)
     if(Math.abs(x-cx)*scale>width/2+68*scale||Math.abs(y-cy)*scale>height/2+52*scale)continue
     ctx.save();ctx.translate(x,y)
     const t=tiles[k]
     ctx.fillStyle='rgba(7,28,21,.3)'
     ctx.save();ctx.translate(1/scale,2/scale);ctx.fill(t.outline);ctx.restore()
     ctx.drawImage(t.img,-67,-51,134,102)
     ctx.strokeStyle=drag?.group===g?'#fff4bc':g.ids.length>1?'#fff9':'#fffce6'
     ctx.lineWidth=(drag?.group===g?1.65:g.ids.length>1?.5:1)/scale
     ctx.stroke(t.outline);ctx.restore()
   }
 }
 if(drag?.edge){
   const {k,j,side,other}=drag.edge
   for(const [id,group,index] of [[k,drag.group,side],[j,other,(side+2)%4]]){
     let {x,y}=P.position(id,n,group)
     ctx.save();ctx.translate(x,y);ctx.lineCap='round'
     ctx.strokeStyle='#254b3cbb';ctx.lineWidth=6/scale;ctx.stroke(tiles[id].edges[index])
     ctx.strokeStyle='#ffe474';ctx.lineWidth=3.5/scale;ctx.stroke(tiles[id].edges[index]);ctx.restore()
   }
 }
}
function point(e){
 const rect=canvas.getBoundingClientRect()
 return {x:e.clientX-rect.left-width/2,y:e.clientY-rect.top-height/2}
}
function hit(x,y){
 ctx.save();ctx.resetTransform()
 let found=null,best=Infinity
 for(const g of [...state.groups].reverse())for(const k of g.ids){
   const c=P.position(k,state.n,g),dx=x-c.x,dy=y-c.y
   if(Math.abs(dx)>68||Math.abs(dy)>52)continue
   if(ctx.isPointInPath(tiles[k].outline,dx,dy)){ctx.restore();return g}
   const dist=Math.hypot(dx,dy)
   if(dist<best&&dist*scale<20){found=g;best=dist}
 }
 ctx.restore();return found
}
canvas.onpointerdown=e=>{
 if(drag||!tiles.length||state.groups.length===1||e.button!==0)return
 if(preview){showPicture();return}
 const p=point(e),x=p.x/scale+cx,y=p.y/scale+cy
 const group=hit(x,y)
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,p,group,cx,cy}
 if(group){
   const groups=state.groups
   groups.push(groups.splice(groups.indexOf(group),1)[0])
   Object.assign(drag,{dx:x-group.x,dy:y-group.y,origX:group.x,origY:group.y,
     limits:P.limits(group,state.n,table),edges:P.links(group,groups,state.n)})
 }
 paint()
}
function moveDrag(){
 const {group,p}=drag
 P.move(group,p.x/scale+cx-drag.dx,p.y/scale+cy-drag.dy,drag.limits)
 drag.edge=P.target(group,drag.edges)
}
function tick(){
 frame=0
 if(!drag?.group||!drag.moved)return
 const speed=(v,len)=>Math.sign(v)*P.clamp((Math.abs(v)-len/2+36)/36,0,1)*8/scale
 const x=cx,y=cy
 cx+=speed(drag.p.x,width);cy+=speed(drag.p.y,height);updateCamera()
 if(x!==cx||y!==cy){moveDrag();paint();frame=requestAnimationFrame(tick)}
}
canvas.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 const p=point(e)
 if(!drag.group){
   cx=drag.cx+(drag.p.x-p.x)/scale;cy=drag.cy+(drag.p.y-p.y)/scale;updateCamera()
 }else{
   if(!drag.moved&&Math.hypot(p.x-drag.p.x,p.y-drag.p.y)<3)return
   drag.p=p;drag.moved=true;moveDrag()
   if(zoom>1&&!frame)frame=requestAnimationFrame(tick)
 }
 paint()
}
function end(e){
 if(e.pointerId!==drag?.id)return
 const {group,moved}=drag
 let joined=false
 if(group&&moved){
   if(e.type==='pointerup'){
     drag.p=point(e);moveDrag()
     joined=P.join(group,drag.edge,state.groups,state.n,table)
   }else{group.x=drag.origX;group.y=drag.origY}
 }
 drag=null;cancelAnimationFrame(frame);frame=0;paint();updateStatus();persist()
 if(joined){
   if(state.groups.length===1)win('All '+group.ids.length+' pieces fit together!')
   else say('A match! '+group.ids.length+' pieces now move together.')
 }
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
function showPicture(){if(table&&!drag){preview=!preview;paint();updateStatus()}}
function magnify(z){if(table&&!drag){zoom=P.clamp(z,1,5);updateCamera();paint();updateStatus()}}
function spreadLoose(){
 if(drag||!table)return
 const fixed=state.groups.filter(g=>g.ids.length>1)
 const busy=fixed.flatMap(g=>g.ids.map(k=>P.position(k,state.n,g)))
 const ids=state.groups.filter(g=>g.ids.length===1).map(g=>g.ids[0])
 const slots=shuffled(table.slots).sort((a,b)=>cost(a)-cost(b))
 function cost(s){return busy.filter(p=>Math.abs(p.x-s.x)<132&&Math.abs(p.y-s.y)<101).length}
 state.groups=fixed.concat(P.scatter(ids,state.n,slots));magnify(1);persist()
}
const saves=jigsawSaves(()=>localStorage)
const collection=[
 ['fox','Sleeping fox'],['roses','Rose cottage'],['cardinals','Winter cardinals'],
 ['lake','Mountain lake'],['rabbit','Strawberry rabbits'],['pond','Maple bridge'],
 ['hummingbird','Hummingbird'],['coast','Lighthouse cove'],['kitten','Sunny windowsill']
].map(([id,title])=>({id,title,url:id==='fox'?'fox.webp':'pictures/'+id+'.webp',thumb:'pictures/'+id+'-small.webp'}))
const library=$('#library')
let current=null,pending=null,request=0
function openPuzzle(item,n,restart=false){
 const token=++request
 const img=new Image()
 say('Opening '+item.title+'…')
 img.onerror=()=>{
   if(token!==request)return
   if(item.personal&&current!==item)URL.revokeObjectURL(item.url)
   say('Could not open the picture. Choose another from Pictures.')
 }
 img.onload=()=>{
   if(token!==request)return
   if(current?.personal&&current!==item)URL.revokeObjectURL(current.url)
   current=item;picture=img
   const prior=!restart&&saves.load(item.id,n)
   if(prior){state=prior;setup();persist()}else start(n)
 }
 img.src=item.url
}
function el(tag,parent,text,cls){
 const e=document.createElement(tag)
 if(text)e.textContent=text
 if(cls)e.className=cls
 parent.append(e);return e
}
function panel(title,back){
 library.replaceChildren()
 const header=el('div',library,'','chooser-head')
 if(back)button('‹ Pictures',gallery,header)
 el('h2',header,title).id='chooser-title'
 if(!back)button('Use a photo',()=>input.click(),header)
 button('Close',()=>library.close(),header)
 if(!library.open)library.showModal()
 library.scrollTop=0
}
function gallery(){
 if(drag)return
 if(pending){URL.revokeObjectURL(pending.url);pending=null}
 panel('Choose a picture',false)
 const grid=el('div',library,'','gallery')
 for(const item of collection){
   const n=saves.recent(item.id),prior=n&&saves.load(item.id,n)
   const b=button('',()=>choose(item),grid)
   const img=el('img',b);img.alt='';img.src=item.thumb
   el('strong',b,item.title)
   el('small',b,prior?n*n+' pieces · '+(prior.groups.length===1?'Complete':'Resume'):'Choose size')
 }
 el('p',library,'Each picture and size saves separately on this device. To resume a personal photo, choose the same file again.')
}
function choose(item=current){
 if(drag)return
 if(!item)return gallery()
 panel(item.title,true)
 const img=el('img',library,'','sample');img.src=item.url;img.alt=item.title
 const n=saves.recent(item.id)
 const options=el('div',library,'','choices')
 for(const size of sizes){
   const saved=saves.load(item.id,size)
   const b=button('',()=>{
     pending=null;library.close()
     openPuzzle(item,size)
   },options,saved?'resume':'')
   el('strong',b,size*size+' pieces')
   el('small',b,saved?(saved.groups.length===1?'View finished':size===n?'Resume · Latest':'Resume'):'Start')
 }
 if(current?.id===item.id&&state){
   const count=state.n*state.n
   button('Restart '+count+' pieces',()=>{
     popup('Start over?','This replaces only the '+count+'-piece puzzle for '+item.title+'.',[['Start over',()=>{
       pending=null;library.close();openPuzzle(item,state.n,true)
     }],['Cancel']])
   },library,'restart')
 }
}
library.onclose=()=>{
 if(pending&&!library.open){URL.revokeObjectURL(pending.url);pending=null}
}
view=button('See picture',showPicture)
minus=button('−',()=>magnify(zoom/1.45));minus.ariaLabel='Zoom out'
fit=button('Fit',()=>magnify(1))
plus=button('+',()=>magnify(zoom*1.45));plus.ariaLabel='Zoom in'
spread=button('Spread loose',spreadLoose)
const input=document.createElement('input')
input.type='file';input.accept='image/*';input.hidden=true;tools.append(input)
input.onchange=async()=>{
 const file=input.files[0];input.value=''
 if(!file)return
 try{
   // Match a reselected file without storing the photo or its name.
   const bytes=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
   const id='user-'+Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
   const url=URL.createObjectURL(file)
   const test=new Image()
   test.onerror=()=>{URL.revokeObjectURL(url);popup('Cannot open photo','Try a JPEG or PNG.',[['OK']])}
   test.onload=()=>{pending={id,url,personal:true,title:'Your photo'};choose(pending)}
   test.src=url
 }catch{popup('Cannot read photo','Please try a smaller picture in a secure browser window.',[['OK']])}
}
button('Use a photo',()=>input.click())
$('#help').onclick=()=>popup('Jigsaw','Drag matching edges together and release when they glow gold. Use + to zoom and drag empty space to pan. Spread loose returns single pieces to the edges. Pictures opens the gallery. New game lets you change sizes or restart. Progress stays in this browser. For a personal photo, select the same file to resume.',[['Got it']])
$('#pictures').onclick=gallery
$('#fresh').onclick=()=>choose()
menu=gallery
const initial=collection.find(item=>item.id===saves.last())||collection[0]
const previous=saves.recent(initial.id)
openPuzzle(initial,sizes.includes(previous)?previous:4)
new ResizeObserver(()=>{if(table)resize()}).observe(board)
