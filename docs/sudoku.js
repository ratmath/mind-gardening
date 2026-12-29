let sel=null
const group=i=>Math.floor(i/27)*3+Math.floor(i%9/3)
const peers=range(81).map(i=>range(81).filter(j=>i!==j&&(i%9===j%9||Math.floor(i/9)===Math.floor(j/9)||group(i)===group(j))))
const digits=range(9).map(n=>n+1)
function moves(a,i){let taken=new Set(peers[i].map(j=>a[j]));return digits.filter(n=>!taken.has(n))}
function count(a){
 let k=-1,best
 for(let i=0;i<81;i++)if(!a[i]){
 let m=moves(a,i)
 if(!m.length)return 0
 if(!best||m.length<best.length){k=i;best=m;if(m.length===1)break}
 }
 if(k===-1)return 1
 let total=0
 for(let n of best){a[k]=n;total+=count(a);a[k]=0;if(total>1)break}
 return total
}
function puzzle(blanks){
 const perm=()=>shuffled(range(3)).flatMap(b=>shuffled(range(3)).map(i=>3*b+i))
 let d=shuffled(digits),cols=perm(),solution=perm().flatMap(r=>cols.map(c=>d[(r*3+Math.floor(r/3)+c)%9]))
 let base=solution.slice()
 for(let i of shuffled(range(81))){
 base[i]=0
 if(count(base)!==1)base[i]=solution[i];else if(!--blanks)break
 }
 return {solution,base,a:base.slice(),past:[]}
}
function put(n){
 if(sel===null||state.base[sel])return say('Choose a blank or blue number first.')
 let {a,past,solution}=state
 if(a[sel]!==n)past.push([sel,a[sel]])
 a[sel]=n;render()
 if(a.every((x,i)=>x===solution[i]))win('Every row, column and box is complete.')
}
function render(){
 let {a,base,past,solution}=state
 board.replaceChildren();tools.replaceChildren()
 board.className='grid';board.style.cssText='width:min(94vw,62dvh,670px);grid-template-columns:repeat(9,1fr);gap:0;border:2px solid #204936'
 a.forEach((n,i)=>{
 let clash=n&&peers[i].some(j=>a[j]===n)
 let b=button(n||'',()=>{sel=i;render()},board)
 b.ariaLabel='Row '+(1+Math.floor(i/9))+', column '+(1+i%9)+', '+(n||'blank')
 b.style.cssText='aspect-ratio:1;border-radius:0;font:bold min(6vw,4.6dvh) system-ui;color:'+(clash?'#bc1a22':base[i]?'#173d32':'#1358ae')+';background:'+(sel===i?'#ffda84':n&&a[sel]===n?'#b9dda9':peers[i].includes(sel)?'#e1efdc':'white')+';'+(i%3===2&&i%9!==8?'border-right:3px solid #204936;':'')+(i%27>=18&&i<72?'border-bottom:3px solid #204936':'')
 })
 let row=document.createElement('div');tools.append(row);row.style.cssText='display:flex;justify-content:center;width:100%;gap:3px'
 for(let n of digits)button(n,()=>put(n),row).style.cssText='padding:0;width:min(10vw,64px);font-size:24px'
 button('Erase',()=>put(0));button('Undo',()=>{let [i,n]=past.pop();sel=i;a[i]=n;render()}).disabled=!past.length
 button('Hint',()=>{if(sel===null||solution[sel]===a[sel])sel=a.findIndex((n,i)=>n!==solution[i]);if(sel>=0)put(solution[sel]);else sel=null})
 say(a.every((n,i)=>n===solution[i])?'Puzzle complete!':'Tap a square, then a number. Red shows a repeated number.');save()
}
init('Use 1 through 9 once in every row, column and outlined box. Dark numbers are fixed. Hint fills one square.',[['Gentle',32],['Moderate',42],['More blanks',49]].map(([name,n])=>[name,()=>{sel=null;state=puzzle(n);render()}]))
