(() => {
 const label=document.getElementById('offline')
 const retry=document.getElementById('retry')
 function show(text,failed=false){
   if(!label)return
   label.textContent=text
   retry.hidden=!failed
 }
 if(!('serviceWorker' in navigator)||!window.isSecureContext){
   show('Offline play needs a secure browser connection.')
   return
 }
 let registration,checking
 const problem=()=>show('Offline setup incomplete. Reconnect to finish.',true)
 async function check(){
   if(!registration?.active||checking)return
   checking=true
   try{
     const channel=new MessageChannel()
     const complete=await new Promise(resolve=>{
       const timeout=setTimeout(()=>resolve(false),30000)
       channel.port1.onmessage=e=>{clearTimeout(timeout);resolve(e.data===true)}
       registration.active.postMessage('verify',[channel.port2])
     })
     channel.port1.close()
     if(complete)show('✓ Ready offline')
     else problem()
   }catch{problem()}finally{checking=false}
 }
 async function begin(){
   show('Preparing games for offline play…')
   try{
     registration=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'})
     if(registration.active)check()
     const worker=registration.installing||registration.waiting
     if(worker)worker.addEventListener('statechange',()=>{
       if(worker.state==='activated')check()
       if(worker.state==='redundant'&&!registration.active)problem()
     })
     if(!registration.active&&!worker)problem()
   }catch{problem()}
 }
 navigator.serviceWorker.addEventListener('controllerchange',check)
 window.addEventListener('online',()=>registration?.active?check():begin())
 window.addEventListener('pageshow',e=>{if(e.persisted)check()})
 if(retry)retry.onclick=()=>registration?.active?check():begin()
 begin()
})()
