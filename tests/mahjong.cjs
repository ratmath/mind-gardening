const s=require('fs').readFileSync('docs/mahjong.html','utf8').split('<script>')[1].split('</script>')[0]
new Function(s)
eval('let art=Object.fromEntries(Array.from({length:14},(_,i)=>["n"+i,true]));'+s.slice(s.indexOf('function shape'),s.indexOf('let game,'))+`
for(let name of [...layouts,'Small','Garden']){
 let p=shape(name),g=geometry(p),triples=0,stuck=0
 for(let r=0;r<500;r++){
 let d=deal(p.map(()=>true),g,bag(p.length/2),p.length>28)
 if(!d)throw Error(name)
 let a=d.a.slice(),f=openTiles(a,g)
 if(f.some(i=>f.filter(j=>a[i]===a[j]).length>=3))triples++
 for(let [i,j] of d.order){
 let free=openTiles(a,g)
 if(!free.includes(i)||!free.includes(j)||a[i]!==a[j])throw Error('bad solution')
 a[i]=a[j]=null
 }
 if(a.some(Boolean))throw Error('leftovers')
 a=d.a.slice()
 while(a.some(Boolean)){
 let m=matches(a,openTiles(a,g))
 if(!m.length){stuck++;break}
 let [i,j]=take(m);a[i]=a[j]=null
 }
 }
 console.log(name,p.length,"tiles, 500 solutions verified,",triples,"opening choices,",stuck,"random dead ends")
}
`)
