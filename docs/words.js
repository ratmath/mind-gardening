const themes={
 Flowers:'POPPY LILY TULIP DAISY ROSE IRIS ASTER VIOLET',
 Birds:'ROBIN WREN HAWK OWL FINCH HERON SWAN DOVE',
 Harvest:'APPLE LEMON PLUM GRAPE PEAR PEACH MELON FIG',
 Woodland:'ACORN PINE MOSS CEDAR DEER FOX TRAIL FERN'
}
let anchor=null
function line(i,j){
 let x=i%10,y=Math.floor(i/10),dx=j%10-x,dy=Math.floor(j/10)-y
 if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return []
 return range(Math.max(Math.abs(dx),Math.abs(dy))+1).map(n=>i+n*(Math.sign(dx)+10*Math.sign(dy)))
}
function create(theme){
 let words=themes[theme].split(' '),cells=Array(100).fill(''),paths=[]
 for(let word of words){
 let options=[]
 for(let i=0;i<100;i++)for(let step of [1,10,11,9]){
 let j=i+step*(word.length-1),path=line(i,j)
 if(j<100&&path.length===word.length&&path.every((k,n)=>!cells[k]||cells[k]===word[n]))options.push(path)
 }
 if(!options.length)return create(theme)
 let path=shuffled(options)[0];paths.push(path);path.forEach((k,n)=>cells[k]=word[n])
 }
 return {theme,words,paths,cells:cells.map(c=>c||'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random()*26)]),found:{}}
}
function render(){
 let {theme,words,cells,found}=state
 board.replaceChildren();tools.replaceChildren()
 board.className='grid';board.style.cssText='width:min(96vw,65dvh,650px);grid-template-columns:repeat(10,1fr);gap:2px'
 let marked=new Set(Object.values(found).flat())
 cells.forEach((c,i)=>{
 let b=button(c,()=>choose(i),board)
 b.style.cssText='aspect-ratio:1;border-radius:6px;font:bold min(5.7vw,3.9dvh) system-ui;background:'+(i===anchor?'#ffce67':marked.has(i)?'#b9e1ac':'white')
 })
 let list=document.createElement('div');tools.append(list);list.className='row';list.style.cssText='max-width:760px;width:100%;gap:5px 17px'
 for(let word of words){let e=document.createElement(found[word]?'s':'strong');e.textContent=word;list.append(e)}
 button('Hint',()=>{let k=words.findIndex(w=>!found[w]);if(k>=0){anchor=state.paths[k][0];render();say('Find '+words[k]+' from the gold letter.')}})
 say(theme+' · '+(anchor===null?'Tap the first and last letters of a word.':'Now tap the other end.'));save()
}
function choose(i){
 if(anchor===null){anchor=i;render();return}
 let seq=line(anchor,i),w=seq.map(k=>state.cells[k]).join('')
 if(!state.words.includes(w))w=[...w].reverse().join('')
 let valid=state.words.includes(w)
 if(valid)state.found[w]=seq
 anchor=null;render()
 if(!valid)say('Try another word. Look across, down or diagonally.')
 else if(Object.keys(state.found).length===state.words.length)win('You found all eight words.')
}
init('Tap the two ends of each listed word, in either order. Look across, down and diagonally. Words may share letters.',Object.keys(themes).map(t=>[t,()=>{anchor=null;state=create(t);render()}]))
