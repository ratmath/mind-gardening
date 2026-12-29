// A single puzzle state per picture and size. Never store image bytes or filenames.
function jigsawSaves(storage){
 const prefix='mind-gardening-jigsaw-3:',old='mind-gardening-jigsaw-2'
 const slot=(id,n)=>prefix+id+':'+n
 function read(key){
   try{return JSON.parse(storage().getItem(key))}catch{return null}
 }
 function valid(s,n){
   if(!s||s.n!==n||!Number.isInteger(s.seed)||!Array.isArray(s.groups)||!s.groups.length)return false
   const ids=new Set()
   for(const g of s.groups){
     if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.y)||!Array.isArray(g.ids)||!g.ids.length)return false
     for(const k of g.ids){
       if(!Number.isInteger(k)||k<0||k>=n*n||ids.has(k))return false
       ids.add(k)
     }
   }
   return ids.size===n*n
 }
 function load(id,n){
   const s=read(slot(id,n))
   if(valid(s,n))return s
   if(id==='fox'){
     const legacy=read(old)
     if(valid(legacy,n))return legacy
   }
   return null
 }
 function recent(id){
   const n=read(slot(id,'recent'))
   return n||(id==='fox'?read(old)?.n:null)
 }
 function put(id,s){
   try{
     const db=storage()
     db.setItem(slot(id,s.n),JSON.stringify(s))
     db.setItem(slot(id,'recent'),JSON.stringify(s.n))
     if(!id.startsWith('user-'))db.setItem(prefix+'last',JSON.stringify(id))
     return true
   }catch{return false}
 }
 return {load,recent,put,last:()=>read(prefix+'last')}
}
if(typeof module!=='undefined')module.exports=jigsawSaves
