const faces=['🐇','🦊','🦋','🐝','🐸','🐢','🐿️','🐞','🐥','🦉','🦔','🐌','🐠','🐭','🦆','🐈','🐦','🐶']
let first=null,timer
function begin(n){
 clearTimeout(timer);first=null
 let a=shuffled(faces).slice(0,n)
 state={deck:shuffled([...a,...a]),found:[],turns:0};render()
}
function render(){
 let {deck,found,turns}=state,cols=deck.length===16?4:6
 board.className='grid';board.style.cssText='grid-template-columns:repeat('+cols+',1fr);width:min(95vw,'+(cols*13)+'dvh,850px)'
 board.replaceChildren()
 deck.forEach((animal,i)=>{
 let up=found.includes(i)||first===i
 let b=button(up?animal:'❀',()=>flip(i),board)
 b.style.cssText='aspect-ratio:1;background:'+(up?'#fff':'#276858')+';color:#ffdf9d;font-size:min('+79/cols+'vw,7dvh);'+(found.includes(i)?'background:#d5ebc4':'')
 b.ariaLabel='Card '+(i+1)+(up?' '+animal:' face down')
 })
 say(found.length/2+' of '+deck.length/2+' pairs · '+turns+' turns');save()
}
function flip(i){
 if(timer||state.found.includes(i)||i===first)return
 if(first===null){first=i;render();return}
 state.turns++
 if(state.deck[first]===state.deck[i]){
 state.found.push(first,i);first=null;render()
 if(state.found.length===state.deck.length)win('All pairs found in '+state.turns+' turns.')
 }else{
 say(state.found.length/2+' of '+state.deck.length/2+' pairs · '+state.turns+' turns');save()
 board.children[i].textContent=state.deck[i];board.children[i].style.background='white'
 timer=setTimeout(()=>{first=null;timer=null;render()},1200)
 }
}
init('Turn over two cards. Matching animals stay visible. Remember where the other animals are hiding.',[8,12,18].map(n=>[n+' pairs',()=>{timer&&clearTimeout(timer);timer=null;begin(n)}]))
