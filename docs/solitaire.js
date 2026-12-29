const suits='♥♠♦♣',rank=c=>c%13+1,suit=c=>Math.floor(c/13)
const label=c=>['','A',2,3,4,5,6,7,8,9,10,'J','Q','K'][rank(c)]+suits[suit(c)]
let source=null
function fresh(){
 let stock=shuffled(range(52))
 return {cols:range(7).map(i=>stock.splice(0,i+1)),down:range(7),stock,waste:[],home:[[],[],[],[]]}
}
function pile(s){let a=state.table;return s.type==='waste'?a.waste:s.type==='home'?a.home[s.i]:a.cols[s.i]}
function remember(){state.past.push(JSON.stringify(state.table));if(state.past.length>100)state.past.shift()}
function draw(){
 let {stock,waste}=state.table
 if(!stock.length&&!waste.length)return
 remember();source=null
 if(stock.length)waste.push(stock.pop())
 else stock.push(...waste.splice(0).reverse())
 render()
}
function tap(dest){
 let a=state.table,to=pile(dest),last=to.at(-1)
 if(!source){if(to.length){source=dest;render()}return}
 let from=pile(source)
 if(from===to){source=null;render();return}
 let n=from.length-source.j,c=from[source.j]
 let valid=dest.type==='home'?n===1&&dest.i===suit(c)&&rank(c)===to.length+1:
 dest.type==='col'&&(to.length?rank(last)===rank(c)+1&&suit(last)%2!==suit(c)%2:rank(c)===13)
 if(!valid){source=to.length?dest:null;render();say('That move is blocked. Choose another card or destination.');return}
 remember();to.push(...from.splice(source.j))
 if(source.type==='col'&&from.length&&a.down[source.i]===from.length)a.down[source.i]--
 source=null;render()
 if(a.home.every(h=>h.length===13))win('All four suits are complete.')
}
function render(){
 board.replaceChildren();tools.replaceChildren()
 const {cols,stock,waste,home,down}=state.table
 let top=document.createElement('div'),bottom=document.createElement('div');top.className=bottom.className='rack';board.append(top,bottom)
 function slot(parent,type,i,j,c,blank,hidden=false){
 const chosen=source&&source.type===type&&source.i===i&&j>=source.j
 let b=button(hidden?'':c===undefined?blank:label(c),()=>tap({type,i,j}),parent,'card '+(hidden?'down':c===undefined?'empty':suit(c)%2?'':'red')+(chosen?' chosen':''))
 if(hidden){b.onclick=null;b.tabIndex=-1;b.ariaLabel='Face down'}
 else if(c!==undefined){let s=document.createElement('span');s.textContent=suits[suit(c)];b.append(s)}
 return b
 }
 button(stock.length?'❀ '+stock.length:'↻',draw,top,'card '+(stock.length?'down':'empty')).ariaLabel='Draw or recycle stock'
 slot(top,'waste',0,waste.length-1,waste.at(-1),'–')
 top.append(document.createElement('div'))
 home.forEach((h,i)=>slot(top,'home',i,h.length-1,h.at(-1),'A'+suits[i]))
 cols.forEach((col,i)=>{
 let stack=document.createElement('div');stack.className='stack';bottom.append(stack)
 if(!col.length)slot(stack,'col',i,0,undefined,'K')
 let offset=0
 col.forEach((c,j)=>{
 let b=slot(stack,'col',i,j,c,'',j<down[i]);b.style.position='absolute';b.style.left='0';b.style.top=offset+'px'
 if(j<col.length-1)offset+=j<down[i]?Math.min(16,innerWidth*.018):Math.max(23,Math.min(innerWidth*.043,43))
 })
 stack.style.height='calc(var(--h) + '+offset+'px)'
 })
 button('Undo',()=>{source=null;state.table=JSON.parse(state.past.pop());render()}).disabled=!state.past.length
 button('Send to suits',()=>{
 let moved=0
 for(;;){
 let options=[waste,...cols],idx=options.findIndex(p=>p.length&&rank(p.at(-1))===home[suit(p.at(-1))].length+1)
 if(idx<0)break
 if(!moved++)remember()
 let p=options[idx],c=p.pop();home[suit(c)].push(c)
 if(idx&&p.length&&down[idx-1]===p.length)down[idx-1]--
 }
 source=null;render()
 if(home.every(h=>h.length===13))win('All four suits are complete.')
 else if(!moved)say('No cards can move to the suits yet.')
 })
 say(source?'Now tap the destination.':'Tap a card, then its destination. Tap the deck to draw.');save()
}
init('Build down in alternating colors. Tap the first card of a run to move it. Only kings start empty columns. Fill the four suit piles from ace to king. Draw one at a time and recycle the deck as often as you like. Send to suits moves all eligible cards.',[['Deal new cards',()=>{state={table:fresh(),past:[]};source=null;render()}]])
