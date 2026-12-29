const assert=require('node:assert/strict')
const api=require('../docs/backup.js')
const jigsaw=require('../docs/jigsaw-saves.js')
function store(){
 const map=new Map()
 return {get length(){return map.size},key:i=>Array.from(map.keys())[i],getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}
}
const safari=store(),app=store(),src=jigsaw(()=>safari),dest=jigsaw(()=>app)
const puzzle=(n,seed)=>({n,seed,groups:[{ids:Array.from({length:n*n},(_,k)=>k),x:0,y:0}]})
const personal='user-'+'a'.repeat(64)
src.put('fox',puzzle(12,123))
src.put('fox',puzzle(16,333))
src.put(personal,puzzle(3,99))
safari.setItem('unrelated','secret')
const text=api.encode(safari)
assert(!text.includes('secret'))
const {records}=api.decode(text)
const restore=(db,replace=false)=>api.apply(db,records,api.plan(db,records),replace)
assert.equal(restore(app),3)
assert.deepEqual(api.decode(api.encode(app)).records,records)
assert.equal(dest.load(personal,3).seed,99)
dest.put('fox',puzzle(12,88));dest.put('pond',puzzle(6,66))
assert.equal(restore(app),0)
assert.equal(dest.load('fox',12).seed,88)
assert.equal(restore(app,true),1)
assert.equal(dest.load('fox',12).seed,123)
assert.equal(dest.load('pond',6).seed,66)
const stale=api.plan(app,records)
dest.put('fox',puzzle(12,777))
assert.throws(()=>api.apply(app,records,stale,true))
const before=api.encode(app)
const write=app.setItem
let n=0
app.setItem=(k,v)=>{if(++n===2)throw Error('Storage full');write(k,v)}
assert.throws(()=>restore(app,true))
assert.deepEqual(api.decode(api.encode(app)).records,api.decode(before).records)
assert.throws(()=>api.decode('{"records":{}}'))
for(const key of ['garden2','garden-v1-memory','intruder','__proto__','mind-gardening-jigsaw-3:fox:12']){
 const file=JSON.parse(text)
 file.records={...file.records,[key]:{bad:1}}
 assert.throws(()=>api.decode(JSON.stringify(file)))
}
console.log('Backup transfer, merge, conflict check, validation and rollback passed')
