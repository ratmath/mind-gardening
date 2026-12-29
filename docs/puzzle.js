// Coordinates are relative to the mat center. Each group is a rigid translation
// of its members' final positions, so matching never accumulates rounding drift.
const Puzzle = (() => {
 const W=100,H=75
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 function layout(n){
   const inner=Math.ceil((n+.55)/1.4)
   let w=inner,h=inner
   while(w*h-inner*inner<n*n){
     if(w/h<1.23)w+=2
     else h+=2
   }
   const slots=[]
   for(let row=0;row<h;row++)for(let col=0;col<w;col++){
     const x=col-(w-1)/2,y=row-(h-1)/2
     if(Math.abs(x)<inner/2&&Math.abs(y)<inner/2)continue
     slots.push({x:x*140,y:y*105})
   }
   return {slots,width:w*140+14,height:h*105+12}
 }
 function center(k,n){return {x:(k%n-(n-1)/2)*W,y:(Math.floor(k/n)-(n-1)/2)*H}}
 function position(k,n,g){const c=center(k,n);return {x:c.x+g.x,y:c.y+g.y}}
 function scatter(ids,n,slots){
   return ids.map((k,i)=>{
     const c=center(k,n)
     return {ids:[k],x:slots[i].x-c.x+(Math.random()-.5)*5,y:slots[i].y-c.y+(Math.random()-.5)*4}
   })
 }
 function limits(g,n,table){
   const points=g.ids.map(k=>center(k,n))
   const xs=points.map(c=>c.x),ys=points.map(c=>c.y)
   return [-table.width/2+67-Math.min(...xs),table.width/2-67-Math.max(...xs),
           -table.height/2+51-Math.min(...ys),table.height/2-51-Math.max(...ys)]
 }
 function move(g,x,y,[xmin,xmax,ymin,ymax]){
   g.x=clamp(x,xmin,xmax);g.y=clamp(y,ymin,ymax)
 }
 // Clockwise sides. Row boundaries never wrap.
 function neighbors(k,n){
   return [k<n?-1:k-n,k%n===n-1?-1:k+1,k>=n*(n-1)?-1:k+n,k%n===0?-1:k-1]
 }
 function links(g,groups,n){
   const owner=[]
   for(const other of groups)if(other!==g)for(const j of other.ids)owner[j]=other
   const edges=[]
   for(const k of g.ids)neighbors(k,n).forEach((j,side)=>{
     if(owner[j])edges.push({k,j,side,other:owner[j]})
   })
   return edges
 }
 function target(g,edges){
   let best=null,distance=1
   for(const e of edges){
     const dx=(g.x-e.other.x)/W,dy=(g.y-e.other.y)/H
     const score=e.side%2?(dx/.35)**2+(dy/.24)**2:(dy/.35)**2+(dx/.24)**2
     if(score<distance){best=e;distance=score}
   }
   return best
 }
 function join(g,edge,groups,n,table){
   if(!edge||!groups.includes(edge.other)||!g.ids.includes(edge.k)||
     neighbors(edge.k,n)[edge.side]!==edge.j||!edge.other.ids.includes(edge.j)||
     !target(g,[edge]))return false
   const other=edge.other
   g.ids.push(...other.ids)
   groups.splice(groups.indexOf(other),1)
   move(g,other.x,other.y,limits(g,n,table))
   if(groups.length===1)g.x=g.y=0
   return true
 }
 // Adjacent sides use the same cut with opposite normal directions.
 function cuts(k,n,seed){
   return neighbors(k,n).map(j=>{
     if(j<0)return 0
     let v=Math.imul(Math.min(j,k)*2+(Math.abs(j-k)===1?1:0)+seed,0x45d9f3b)
     v=Math.imul(v^(v>>>16),0x45d9f3b)
     return (v<0?1:-1)*(j>k?1:-1)
   })
 }
 function paths(k,n,seed){
   const corners=[[-50,-37.5],[50,-37.5],[50,37.5],[-50,37.5]]
   const edges=cuts(k,n,seed).map((d,i)=>{
     const [x,y]=corners[i],[u,v]=corners[(i+1)%4]
     const pt=(a,b=0)=>[x+(u-x)*a+(v-y)*b*d,y+(v-y)*a-(u-x)*b*d].join(' ')
     const tab=i%2?.19:.12
     return 'M'+pt(0)+(d?' L'+pt(.41)+' C'+pt(.47)+' '+pt(.32,tab)+' '+pt(.5,tab)+' C'+pt(.68,tab)+' '+pt(.53)+' '+pt(.59):'')+' L'+pt(1)
   })
   return {edges,outline:edges.map((e,i)=>i?e.replace(/^M[^LC]+/,''):e).join(' ')+' Z'}
 }
 return {layout,position,scatter,limits,move,neighbors,links,target,join,cuts,paths,clamp}
})()
if(typeof module!=='undefined')module.exports=Puzzle
