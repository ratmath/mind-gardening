const $=s=>document.querySelector(s),board=$('#board'),tools=$('#tools'),dialog=$('dialog'),key='garden-v1-'+document.body.id
const say=t=>$('#msg').textContent=t
function button(label,fn,parent=tools,cls=''){
 let b=document.createElement('button');b.textContent=label;b.onclick=fn;b.className=cls;parent.append(b);return b
}
function shuffled(a){
 a=Array.from(a)
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const range=n=>Array.from({length:n},(_,i)=>i)
let state,helpText,choices
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function popup(title,text,items){
 dialog.innerHTML='<h2></h2><p></p>';dialog.querySelector('h2').textContent=title;dialog.querySelector('p').textContent=text
 for(let [label,fn] of items)button(label,()=>{dialog.close();fn?.()},dialog)
 dialog.showModal()
}
function menu(){popup('New game','Choose an option to replace this game.',[...choices,['Keep playing']])}
function win(message){say(message);popup('Nicely done!',message,[['New game',menu],['Stay here']])}
function init(help,options){
 helpText=help;choices=options
 $('#help').onclick=()=>popup(document.querySelector('h1').textContent,help,[['Got it']])
 $('#fresh').onclick=menu
 try{state=JSON.parse(localStorage.getItem(key))}catch{}
 if(state)render();else choices[0][1]()
}
