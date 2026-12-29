const assert=require('node:assert/strict')
const p=require('../docs/puzzle.js')
for(const n of [3,4,5,6,8,10,12,14,16]){
 const table=p.layout(n)
 const ids=Array.from({length:n*n},(_,k)=>k)
 const groups=p.scatter(ids,n,table.slots)
 for(const k of ids){
  const {x,y}=p.position(k,n,groups[k])
  assert(Math.abs(x)>50*n+65||Math.abs(y)>37.5*n+50)
  assert(Math.abs(x)+65<table.width/2&&Math.abs(y)+50<table.height/2)
  const cuts=p.cuts(k,n,71)
  p.neighbors(k,n).forEach((j,s)=>{
    if(j<0)assert.equal(cuts[s],0)
    else assert.equal(cuts[s],-p.cuts(j,n,71)[(s+2)%4])
  })
  assert.equal(p.paths(k,n,71).edges.length,4)
 }
 assert(!p.neighbors(n-1,n).includes(n))
 const g=groups[0]
 for(const piece of groups)Object.assign(piece,{x:0,y:0})
 assert(!p.join(g,{k:0,j:2,side:1,other:groups[2]},groups,n,table))
 const edges=p.links(g,groups,n)
 g.x=45
 assert(!p.target(g,edges))
 g.x=0;g.y=20
 assert.equal(p.target(g,edges).j,n)
 g.x=30;g.y=0
 assert.equal(p.target(g,edges).j,1)
 while(groups.length>1){
  const target=p.target(g,p.links(g,groups,n))
  assert(target)
  assert(p.join(g,target,groups,n,table))
  const old=g.ids.map(k=>p.position(k,n,g))
  p.move(g,12,10,p.limits(g,n,table))
  g.ids.forEach((k,i)=>assert.deepEqual(p.position(k,n,g),{x:old[i].x+12,y:old[i].y+10}))
  g.x=g.y=0
 }
 assert.equal(new Set(g.ids).size,n*n)
}
console.log('Jigsaw: all nine sizes passed')
