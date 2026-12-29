(()=>{
 const api=GardenBackup,dialog=document.querySelector('#backup'),fileInput=document.querySelector('#restore-file')
 function add(tag,text){
   const e=document.createElement(tag);e.textContent=text;dialog.append(e);return e
 }
 function action(label,fn,secondary=false){
   const b=add('button',label);b.onclick=fn
   if(secondary)b.className='secondary'
 }
 function page(title){
   dialog.replaceChildren()
   add('h2',title).id='backup-title'
   if(!dialog.open)dialog.showModal()
   dialog.scrollTop=0
   dialog.querySelector('h2').tabIndex=-1
   dialog.querySelector('h2').focus()
 }
 function close(){dialog.close()}
 function message(title,text){
   page(title);add('p',text);action('Done',close)
 }
 function count(n){return n+' saved game'+(n===1?'':'s')}
 function download(file){
   const url=URL.createObjectURL(file),link=document.createElement('a')
   link.href=url;link.download=file.name;link.hidden=true;document.body.append(link);link.click();link.remove()
   setTimeout(()=>URL.revokeObjectURL(url),60000)
   message('Find your backup','Look for '+file.name+' in Files → Downloads or the folder you chose. You can move it to iCloud Drive in Files.')
 }
 function exportFile(){
   try{
     const data=api.encode(localStorage)
     if(!Object.keys(JSON.parse(data).records).length)return message('No saved games here','Open Backups where you played. Safari and the Home Screen app have separate saves.')
     const name='Mind-Gardening-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'Z.json'
     const file=new File([data],name,{type:'application/json'})
     if(file.size>api.max)throw Error('Size')
     if(navigator.share&&navigator.canShare?.({files:[file]})){
       navigator.share({files:[file]}).then(()=>message('Share sheet closed','If you chose Save to Files, look for '+name+' in the folder you selected.')).catch(e=>{
         if(e.name==='AbortError')return
         page('Download instead');add('p','File sharing is unavailable in this browser.')
         action('Download backup',()=>download(file));action('Cancel',close,true)
       })
     }else download(file)
   }catch{message('Could not export','Check that this browser allows website storage. Your games have not been changed.')}
 }
 function preview(data){
   const rows=api.plan(localStorage,data.records)
   const changes=rows.filter(r=>!r.meta&&r.status!=='same')
   const conflicts=changes.filter(r=>r.status==='replace'),fresh=changes.length-conflicts.length
   if(!changes.length)return message('Already up to date','All games in this file match your saved games.')
   page('Review backup')
   add('p','Made '+new Date(data.created).toLocaleString()+'. Games outside this file will stay here.')
   for(const [label,items] of [['New games',changes.filter(r=>r.status==='new')],['Different saves already here',conflicts]]){
     if(!items.length)continue
     const list=add('details',''),summary=document.createElement('summary')
     summary.textContent=label+' ('+items.length+')';list.append(summary)
     const ul=document.createElement('ul');list.append(ul)
     for(const r of items){const li=document.createElement('li');li.textContent=r.label;ul.append(li)}
     list.open=items.length<=6
   }
   function restore(replace){
     try{
       const n=api.apply(localStorage,data.records,rows,replace)
       message('Games restored',count(n)+' imported. Open a game from this homepage to continue.')
     }catch{message('Could not restore','Close other game tabs, check available storage and select the backup again.')}
   }
   if(fresh)action(conflicts.length?'Add only new games ('+fresh+')':'Import '+count(fresh),()=>restore(false))
   if(conflicts.length)action('Review replacements',()=>{
     page('Replace saved games?')
     add('p','The file will replace '+count(conflicts.length)+' here'+(fresh?' and add '+fresh+' new ones':'')+'. Any newer moves in the games being replaced will be lost.')
     action('Cancel',close,true)
     action('Replace and import',()=>restore(true))
   },!!fresh)
   action('Cancel',close,true)
 }
 fileInput.onchange=async()=>{
   const file=fileInput.files[0];fileInput.value=''
   if(!file)return
   try{
     if(file.size>api.max)throw Error('Size')
     preview(api.decode(await file.text()))
   }catch{message('Cannot read backup','Choose a Mind Gardening JSON backup from Files. Nothing has been imported.')}
 }
 document.querySelector('#backups').onclick=()=>{
   page('Game backups')
   add('p','To transfer games, export here and import the file where you want to play. Close other game tabs first.')
   add('p','On iPad, choose Save to Files → iCloud Drive. If the file downloads instead, find it in Files → Downloads.')
   action('Export saved games',exportFile)
   action('Import saved games',()=>fileInput.click(),true)
   add('p','Backups are manual. Personal photo puzzles need the original photo again.').className='note'
   action('Close',close,true)
 }
})()
