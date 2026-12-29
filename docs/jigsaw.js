let photo=null,sel=null,preview=false
function start(n){
 let a=shuffled(range(n*n))
 if(a.every((v,i)=>v===i))a.reverse()
 state={n,a,past:[]};sel=null;preview=false;render()
}
function piece(k,n){
 let x=k%n,y=Math.floor(k/n)
 function side(ang,sign){
 let coords=sign?[[33,0],[39,0],[33,sign*16],[50,sign*16],[67,sign*16],[61,0],[67,0],[100,0]]:[[100,0]]
 let points=coords.map(([a,b])=>[[a,b],[100-b,a],[100-a,100-b],[b,100-a]][ang].join(' '))
 return 'L'+(sign?points[0]+' C'+points.slice(1,7).join(' ')+' L'+points[7]:points[0])
 }
 return 'M0 0'+side(0,y?-1:0)+side(1,x<n-1?-1:0)+side(2,y<n-1?1:0)+side(3,x?1:0)+'Z'
}
function render(){
 let {a,n,past}=state,done=a.filter((v,i)=>i===v).length,whole=preview||done===a.length,step=whole?100:137
 let img=photo||'fox.webp'
 board.style.cssText='width:min(96vw,87dvh,950px);aspect-ratio:4/3'
 let markup='<svg style="width:100%;height:100%;touch-action:manipulation;overflow:visible" viewBox="0 0 '+n*step+' '+n*step+'" preserveAspectRatio="none"><defs><image id="scene" href="'+img+'" width="'+400*n/3+'" height="'+100*n+'" preserveAspectRatio="xMidYMid slice" transform="scale(0.75 1)" x="0"/></defs>'

 if(whole)markup+='<use href="#scene"/>'
 else a.forEach((k,i)=>{
 let d=piece(k,n),x=i%n*step+18,y=Math.floor(i/n)*step+18
 markup+='<g transform="translate('+x+' '+y+')"><rect x="-17" y="-17" width="135" height="135" rx="9" fill="'+(sel===i?'#ffce62':k===i?'#b4d7ab':'#e5e2cd')+'"/><clipPath id="p'+i+'"><path d="'+d+'"/></clipPath><g clip-path="url(#p'+i+')"><use href="#scene" x="'+(-100*(k%n))+'" y="'+(-100*Math.floor(k/n))+'"/></g><path d="'+d+'" fill="none" stroke="'+(i===k?'#307547':'#423629')+'" stroke-width="1.2"/><rect x="-17" y="-17" width="135" height="135" fill="transparent" data-pos="'+i+'" tabindex="0" role="button" aria-label="Piece '+(i+1)+(i===k?', correct':'')+'" style="cursor:pointer"/></g>'
 })
 board.innerHTML=markup+'</svg>'
 board.querySelectorAll('[data-pos]').forEach(b=>{
 b.onclick=()=>swap(+b.dataset.pos)
 b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();b.onclick()}}
 })
 tools.replaceChildren()
 button(preview?'Show pieces':'See picture',()=>{preview=!preview;render()}).disabled=done===a.length
 button('Undo',()=>{state.a=past.pop();sel=null;preview=false;render()}).disabled=!past.length
 let input=document.createElement('input');input.type='file';input.accept='image/*';input.hidden=true
 input.onchange=()=>{
 let file=input.files[0];if(!file)return
 let url=URL.createObjectURL(file),test=new Image()
 test.onerror=()=>{URL.revokeObjectURL(url);say('Try a JPEG or PNG picture.')}
 test.onload=()=>popup('Use this photo?','A new puzzle will open for this visit only. Your photo stays on this device.',[['Use photo',()=>{if(photo)URL.revokeObjectURL(photo);photo=url;start(n)}],['Cancel',()=>URL.revokeObjectURL(url)]])
 test.src=url
 }
 tools.append(input);button('Use a photo',()=>input.click())
 say(whole?(preview?'Study the picture, then return to the pieces.':'Picture complete!'):done+' of '+a.length+' in place · Tap two pieces to swap them.')
 if(!photo)save()
}
function swap(i){
 let {a,past}=state
 if(sel===null){sel=i;render();return}
 if(i!==sel){past.push(a.slice());[a[i],a[sel]]=[a[sel],a[i]]}
 sel=null;render()
 if(a.every((v,k)=>v===k))win('You put the picture together.')
}
init('Tap any two pieces to swap them. Green means a piece is in place. See picture shows the finished scene. A photo puzzle lasts until you leave this page. Photos are cropped to fit.',[3,4,5,6].map(n=>[n*n+' pieces',()=>start(n)]).concat([['Return to fox picture',()=>{if(photo)URL.revokeObjectURL(photo);photo=null;start(3)}]]))
