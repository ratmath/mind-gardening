// Only known game records travel between Safari and standalone installations.
const GardenBackup=(()=>{
 const names={garden2:'Garden Pairs','garden-v1-solitaire':'Solitaire','garden-v1-sudoku':'Sudoku',
   'garden-v1-coloring':'Coloring','garden-v1-words':'Word Search','garden-v1-memory':'Memory'}
 const prefix='mind-gardening-jigsaw-3:',legacy='mind-gardening-jigsaw-2'
 const pictures={fox:'Sleeping fox',roses:'Rose cottage',cardinals:'Winter cardinals',lake:'Mountain lake',rabbit:'Strawberry rabbits',pond:'Maple bridge',hummingbird:'Hummingbird',coast:'Lighthouse cove',kitten:'Sunny windowsill'}
 const sizes=[3,4,5,6,8,10,12,14,16],max=16*1024*1024
 const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
 const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
 const array=(v,len)=>Array.isArray(v)&&(len===undefined||v.length===len)
 const int=(v,hi)=>Number.isInteger(v)&&v>=0&&v<hi
 const pair=(a,n)=>array(a,2)&&a.every(x=>int(x,n))
 const user=id=>/^user-[0-9a-f]{64}$/.test(id)
 const color=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)
 function info(key){
   if(has(names,key))return {label:names[key]}
   if(!key.startsWith(prefix))return
   const tail=key.slice(prefix.length)
   if(tail==='last')return {meta:true}
   const [id,slot,...extra]=tail.split(':')
   if(extra.length||(!has(pictures,id)&&!user(id)))return
   if(slot==='recent')return {id,meta:true}
   const n=Number(slot)
   if(sizes.includes(n)&&String(n)===slot)return {id,n,label:(pictures[id]||'Personal photo')+' · '+n*n+' pieces'}
 }
 function cards(t){
   if(!object(t)||!array(t.cols,7)||!t.cols.every(Array.isArray)||!array(t.down,7)||
      !t.down.every((x,i)=>int(x,Math.max(1,t.cols[i].length)))||!array(t.stock)||!array(t.waste)||
      !array(t.home,4)||!t.home.every((h,i)=>array(h)&&h.every((v,j)=>v===13*i+j)))return false
   const deck=[...t.stock,...t.waste,...t.home.flat(),...t.cols.flat()]
   return deck.length===52&&deck.every(c=>int(c,52))&&new Set(deck).size===52
 }
 function valid(key,v){
   const i=info(key)
   if(!i)return false
   if(i.meta)return i.id?sizes.includes(v):typeof v==='string'&&has(pictures,v)
   if(!object(v))return false
   if(i.n){
     const ids=new Set()
     return v.n===i.n&&Number.isInteger(v.seed)&&array(v.groups)&&v.groups.every(g=>
       object(g)&&Number.isFinite(g.x)&&Number.isFinite(g.y)&&array(g.ids)&&g.ids.length&&
       g.ids.every(k=>int(k,i.n*i.n)&&!ids.has(k)&&ids.add(k)))&&ids.size===i.n*i.n
   }
   switch(key){
   case 'garden2':{
     const layouts={Butterfly:86,Lotus:100,'Twin peaks':124,Turtle:144,Small:16,Garden:28}
     const n=layouts[v.name]
     const turn=t=>object(t)&&array(t.a,n)&&t.a.every(x=>x===null||typeof x==='string'&&/^[A-Z][a-z]+$/.test(x))&&
       array(t.hidden,n)&&t.hidden.every(x=>typeof x==='boolean')&&array(t.order)&&t.order.every(p=>pair(p,n))
     return Number.isInteger(n)&&typeof v.mystery==='boolean'&&turn(v.now)&&array(v.past)&&v.past.every(turn)
   }
   case 'garden-v1-solitaire':return cards(v.table)&&array(v.past)&&v.past.every(t=>typeof t==='string'&&cards(JSON.parse(t)))
   case 'garden-v1-coloring':return ['Butterfly','Bunny','Flowers'].includes(v.name)&&color(v.ink)&&array(v.colors)&&
     v.colors.every(c=>c===null||color(c))&&array(v.past)&&v.past.every(p=>array(p,2)&&int(p[0],500)&&(p[1]===null||color(p[1])))
   case 'garden-v1-words':{
     const path=a=>array(a)&&a.length>0&&a.every(k=>int(k,100))
     return typeof v.theme==='string'&&array(v.cells,100)&&v.cells.every(c=>typeof c==='string'&&/^[A-Z]$/.test(c))&&
       array(v.words,8)&&v.words.every(w=>typeof w==='string'&&/^[A-Z]+$/.test(w))&&array(v.paths,8)&&v.paths.every(path)&&
       object(v.found)&&Object.entries(v.found).every(([w,a])=>v.words.includes(w)&&path(a))
   }
   case 'garden-v1-memory':return array(v.deck)&&[16,24,36].includes(v.deck.length)&&v.deck.every(c=>typeof c==='string'&&c.length<=8)&&
       array(v.found)&&v.found.every(k=>int(k,v.deck.length))&&int(v.turns,Number.MAX_SAFE_INTEGER)
   case 'garden-v1-sudoku':return [v.a,v.base,v.solution].every(a=>array(a,81)&&a.every(x=>int(x,10)))&&
       v.solution.every(x=>x>0)&&array(v.past)&&v.past.every(p=>pair(p,81)&&p[1]<10)
   }
   return false
 }
 function check(records){
   if(!object(records))throw Error('Missing game records')
   for(const [key,v] of Object.entries(records)){
     if(!valid(key,v))throw Error('Invalid game record')
     const item=info(key)
     if(item.meta&&item.id&&!has(records,prefix+item.id+':'+v))throw Error('Missing puzzle')
     if(item.meta&&!item.id&&!has(records,prefix+v+':recent'))throw Error('Missing picture')
   }
 }
 function snapshot(db){
   const records=Object.create(null)
   for(let i=0;i<db.length;i++){
     const key=db.key(i)
     if(info(key))records[key]=JSON.parse(db.getItem(key))
   }
   const old=db.getItem(legacy)
   if(old){
     const v=JSON.parse(old),slot=prefix+'fox:'+v.n
     if(!has(records,slot))records[slot]=v
     records[prefix+'fox:recent']??=v.n
     records[prefix+'last']??='fox'
   }
   check(records)
   return records
 }
 function encode(db){
   return JSON.stringify({app:'Mind Gardening',version:1,created:new Date().toISOString(),records:snapshot(db)})
 }
 function decode(text){
   if(text.length>max)throw Error('Too large')
   const data=JSON.parse(text)
   if(data?.app!=='Mind Gardening'||data.version!==1||typeof data.created!=='string'||!Number.isFinite(Date.parse(data.created)))throw Error('Wrong format')
   check(data.records)
   if(!Object.keys(data.records).some(k=>!info(k).meta))throw Error('Empty backup')
   return data
 }
 function plan(db,records){
   check(records)
   const local=snapshot(db)
   return Object.entries(records).map(([key,v])=>({
     key,value:JSON.stringify(v),previous:JSON.stringify(local[key]),...info(key),
     status:!has(local,key)?'new':JSON.stringify(local[key])===JSON.stringify(v)?'same':'replace'
   }))
 }
 function apply(db,records,preview,replace){
   const now=plan(db,records)
   if(JSON.stringify(now)!==JSON.stringify(preview))throw Error('Changed')
   const changes=now.filter(r=>r.status==='new'||(replace&&r.status==='replace'))
   const writes=changes.map(r=>({...r,old:db.getItem(r.key)}))
   // Shrink first to limit temporary space. Revert completed writes on failure.
   writes.sort((a,b)=>(a.value.length-(a.old?.length||0))-(b.value.length-(b.old?.length||0)))
   const done=[]
   try{
     for(const r of writes){db.setItem(r.key,r.value);done.push(r)}
   }catch(e){
     for(const r of done.reverse())r.old===null?db.removeItem(r.key):db.setItem(r.key,r.old)
     throw e
   }
   return done.filter(r=>!r.meta).length
 }
 return {encode,decode,plan,apply,max}
})()
if(typeof module!=='undefined')module.exports=GardenBackup
