const assert=require('node:assert/strict')
const read=file=>require('fs').readFileSync('docs/'+file,'utf8')
const common=read('games.js')
const setup=common.slice(common.indexOf('function shuffled'),common.indexOf('let state'))
for(const game of ['jigsaw','memory','coloring','solitaire','sudoku','words','mahjong']){
 assert(read('index.html').includes(game+'.html'))
 assert(read(game+'.html').includes('index.html'))
 if(game!=='mahjong')new Function(common+'\n'+read(game+'.js'))
}
function test(name,body){
 const script=read(name+'.js').split('\ninit(')[0]
 new Function('assert',setup+script+'\n'+body)(assert)
 console.log(name,'passed')
}
test('words',`
for(let theme of Object.keys(themes))for(let n=0;n<100;n++){
 let {words,cells,paths}=create(theme)
 paths.forEach((p,i)=>{
 assert.equal(p.map(k=>cells[k]).join(''),words[i])
 assert.deepEqual(line(p.at(-1),p[0]),p.slice().reverse())
 })
}`)
test('sudoku',`
for(let n of [32,42,49])for(let t=0;t<10;t++){
 let {base,solution}=puzzle(n)
 assert.equal(count(base),1)
 solution.forEach((x,i)=>assert(peers[i].every(j=>solution[j]!==x)))
}`)
test('solitaire',`
for(let i=0;i<100;i++){
 let {stock,cols,down}=fresh()
 assert.equal(stock.length,24)
 assert.deepEqual(cols.map(c=>c.length),[1,2,3,4,5,6,7])
 assert.equal(new Set([...stock,...cols.flat()]).size,52)
 assert.deepEqual(down,range(7))
}`)
require('./jigsaw.cjs')
test('coloring',`for(let name of ['Bunny','Butterfly','Flowers'])assert(drawing(name).length>30)`)
require('./mahjong.cjs')
require('./jigsaw-saves.cjs')
require('node:child_process').execFileSync(process.execPath,['scripts/offline.cjs','--check'],{stdio:'inherit'})
const manifest=JSON.parse(read('manifest.webmanifest'))
assert.equal(manifest.display,'standalone')
for(const icon of manifest.icons)assert(read(icon.src).length>0)
for(const page of require('node:fs').readdirSync('docs').filter(x=>x.endsWith('.html'))){
 assert(read(page).includes('manifest.webmanifest'))
 assert(read(page).includes('src="offline.js"'))
}
require('./backup.cjs')
require('./trials.cjs')
