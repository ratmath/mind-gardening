const palette={'Rose':'#eb6680','Poppy':'#cc3c26','Orange':'#fa9034','Gold':'#ffd453','Mint':'#9acf84','Leaf':'#328052','Sky':'#84cde7','Blue':'#326cb0','Violet':'#8961b6','Brown':'#945b39','Cream':'#fbe7c2','White':'#ffffff'}
function drawing(name){
 let parts=[]
 const oval=(x,y,rx,ry,angle=0)=>parts.push('<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" transform="rotate('+angle+' '+x+' '+y+')"/>')
 const path=d=>parts.push('<path d="'+d+'Z"/>')
 function bloom(x,y,r){
 for(let a=0;a<8;a++){let t=a*Math.PI/4;oval(x+Math.sin(t)*r*.62,y-Math.cos(t)*r*.62,r*.215,r*.39,a*45)}
 oval(x,y,r*.32,r*.32)
 }
 parts.push('<rect width="800" height="550" rx="24"/>')
 oval(695,85,51,51)
 path('M2 421Q208 349 420 420T798 397V530Q798 548 776 548H22Q2 548 2 530')
 if(name==='Butterfly'){
 for(let s of [-1,1]){
 let x=v=>400+s*v
 path('M400 270C'+x(210)+' -65 '+x(391)+' 80 '+x(206)+' 285Q'+x(137)+' 336 400 270')
 path('M400 270Q'+x(306)+' 218 '+x(186)+' 411Q'+x(83)+' 527 400 270')
 oval(x(161),185,50,74,s*45);oval(x(161),185,25,38,s*45)
 oval(x(121),353,45,44);oval(x(121),353,20,20)
 path('M400 201Q'+x(10)+' 110 '+x(70)+' 84Q'+x(12)+' 131 400 212')
 oval(x(70),84,13,13)
 }
 oval(400,306,29,112);oval(400,196,37,36)
 }else if(name==='Bunny'){
 oval(521,404,58,55);oval(400,364,131,137);oval(400,398,83,87)
 for(let s of [-1,1]){
 oval(400+s*66,130,47,118,s*14);oval(400+s*66,129,24,91,s*14)
 oval(400+s*92,469,65,37,s*12)
 }
 oval(400,251,142,110)
 for(let x of [348,452]){oval(x,233,14,20);oval(x-4,227,6,6)}
 oval(373,292,30,25);oval(427,292,30,25);oval(400,270,18,12)
 }else{
 for(let [x,y,r] of [[206,219,102],[596,236,106],[400,154,131]]){
 path('M'+(x-6)+' '+y+'h12V454h-12')
 oval(x-45,351,22,55,-57);oval(x+45,378,22,55,57);bloom(x,y,r)
 }
 }
 bloom(94,386,69);bloom(697,431,76);bloom(197,470,49);bloom(584,493,45)
 return parts
}
function render(){
 let {name,colors,ink,past}=state
 board.style.cssText='width:min(95vw,83dvh,940px)'
 board.innerHTML='<svg viewBox="0 0 800 550" style="display:block;width:100%;touch-action:manipulation" stroke="#344638" stroke-width="4" stroke-linejoin="round" fill="white">'+drawing(name).join('')+'</svg>'
 Array.from(board.firstChild.children).forEach((el,i)=>{
 el.style.cursor='pointer';el.setAttribute('fill',colors[i]||'white')
 el.onclick=()=>{if(colors[i]===ink)return;past.push([i,colors[i]]);colors[i]=ink;el.setAttribute('fill',ink);save()}
 })
 tools.replaceChildren()
 let row=document.createElement('div');row.className='row';row.style.cssText='width:100%;gap:7px';tools.append(row)
 for(let [label,c] of Object.entries(palette)){
 let b=button(c===ink?'✓':'',()=>{state.ink=c;render()},row)
 b.ariaLabel=b.title=label;b.style.cssText='background:'+c+';width:49px;height:49px;border-radius:50%;border:2px solid #29463866;color:'+(c===ink?'#111':'white')+';text-shadow:0 0 4px white;'+(c===ink?'outline:3px solid #223e30':'')
 }
 button('Undo',()=>{if(past.length){let [i,c]=past.pop();colors[i]=c;render()}})
 button('Save picture',()=>{
 let copy=board.firstChild.cloneNode(true);copy.setAttribute('xmlns','http://www.w3.org/2000/svg');copy.setAttribute('width',1600);copy.setAttribute('height',1100)
 let url=URL.createObjectURL(new Blob([copy.outerHTML],{type:'image/svg+xml'})),img=new Image()
 img.onload=()=>{let canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1100;canvas.getContext('2d').drawImage(img,0,0);let a=document.createElement('a');a.download=name+'.png';a.href=canvas.toDataURL();a.click();URL.revokeObjectURL(url)}
 img.src=url
 })
 say(Object.keys(palette).find(k=>palette[k]===ink)+' selected · Tap any area to fill it.');save()
}
init('Choose a color, then tap inside a shape. Use white to erase or Undo to step back. Save picture downloads your work as a PNG.', ['Butterfly','Bunny','Flowers'].map(name=>[name,()=>{state={name,ink:palette.Rose,past:[],colors:[]};render()}]))
