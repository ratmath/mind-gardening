const assert = require('node:assert/strict')
const { eras, fresh, opportunities, advance, prices } = require('../docs/test/trade')
for (const era of eras) {
  let s = fresh()
  const act = (i) => {
    const old = { ...s }
    const result = advance(era, s, i)
    assert.deepEqual(s, old)
    assert(result)
    s = result[0]
    assert(s.raw >= 0 && s.goods >= 0 && s.cash >= 0)
  }
  assert.equal(advance(era, s, 3), undefined)
  act(0)
  act(3)
  act(6)
  assert.equal(s.due, 3 + era.time)
  while (s.due) act(0)
  assert.equal(s.cash, era.pay)
  act(3)
  act(5)
  assert(prices(s).good < prices({ ...s, pressure: 0 }).good)
  while (s.cash < 16) {
    act(0)
    act(1)
  }
  act(7)
  const cash = s.cash
  act(8)
  assert.equal(s.cash, cash + 1)
  while (s.cash < 12) act(0)
  act(4)
  act(0)
  act(3)
  assert.equal(s.goods, 2)
  for (let i = 0; i < 10 && s.cash < 40; i++) {
    act(0)
    act(3)
    act(5)
  }
  assert(s.cash >= 40)
  for (let i = 0; i < 300; i++) {
    const choices = opportunities(era, s).flatMap((o, j) => (o[3] ? [j] : []))
    act(choices[(i * 17) % choices.length])
  }
}
console.log('Trial markets passed')
const [river, road, port] = eras
assert.equal(advance(river, { ...fresh(), goods: 1 }, 9)[0].raw, 5)
assert.equal(advance(road, { ...fresh(), raw: 2, due: 4 }, 9)[0].due, 3)
assert.equal(advance(port, { ...fresh(), goods: 3 }, 9)[0].cash, 23)
