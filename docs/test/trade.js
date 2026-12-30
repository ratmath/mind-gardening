const eras = [
  {
    name: 'Reedwater',
    img: 'river',
    desc: 'A riverside barter village. Weave baskets and float them downriver in exchange for berries.',
    unit: 'berries',
    raw: 'reeds',
    good: 'basket',
    make: 'Weave',
    tool: 'loom',
    land: 'berry patch',
    trip: 'Raft',
    time: 2,
    pay: 8,
    goal: 'river picnic',
    season: [
      'Berry picking begins',
      'Families need baskets',
      'The rafts come home',
      'Roof repairs need reeds',
    ],
  },
  {
    name: 'The Saffron Road',
    img: 'trade',
    desc: 'At a mountain caravan stop, dye wool for distant towns or outfit the next caravan.',
    unit: 'silver',
    raw: 'wool',
    good: 'rug',
    make: 'Dye & weave',
    tool: 'dye house',
    land: 'oasis grove',
    trip: 'Caravan',
    time: 4,
    pay: 13,
    goal: 'travellers’ inn',
    season: ['Shearing week', 'Caravans need rugs', 'Dyers close for tea', 'Cold nights call for wool'],
  },
  {
    name: 'Orange Quay',
    img: 'port',
    desc: 'A port in the age of sail. Preserve oranges for long voyages or supply the local stalls.',
    unit: 'coins',
    raw: 'oranges',
    good: 'jam jar',
    make: 'Preserve',
    tool: 'copper stove',
    land: 'orchard',
    trip: 'Clipper',
    time: 6,
    pay: 18,
    goal: 'harbour festival',
    season: ['Oranges ripen', 'Sailors stock up on jam', 'A jam ship docks', 'Fresh fruit is scarce'],
  },
]
const fresh = () => ({
  day: 1,
  cash: 0,
  raw: 0,
  goods: 0,
  tool: false,
  land: false,
  due: 0,
  won: false,
  pressure: 0,
})
function prices(s) {
  const phase = Math.floor((s.day - 1) / 3) % 4
  return { phase, raw: [1, 2, 2, 4][phase], good: Math.max(2, [6, 9, 4, 7][phase] - s.pressure) }
}
function special(e, s) {
  // Workshops offer a different use for stock in each place.
  if (e.img === 'river')
    return [
      1,
      'Fishing party',
      '1 basket → 5 reeds',
      s.goods > 0,
      (t) => {
        t.goods--
        t.raw += 5
      },
    ]
  if (e.img === 'trade')
    return [
      1,
      'Outfit the caravan',
      '2 wool · arrive 1 day sooner',
      s.raw >= 2 && s.due > s.day + 1,
      (t) => {
        t.raw -= 2
        t.due--
      },
    ]
  return [
    1,
    'Fill a ship’s pantry',
    '3 jam jars → 23 coins',
    s.goods >= 3,
    (t) => {
      t.goods -= 3
      t.cash += 23
    },
  ]
}
function opportunities(e, s) {
  const { raw, good } = prices(s),
    n = s.tool ? 2 : 1
  const single = e.raw === 'wool' ? 'bundle of wool' : e.raw.slice(0, -1)
  // Each offer captures today's price. Its effect is applied before the clock advances.
  return [
    [0, 'Gather ' + e.raw, 'Bring home 2 ' + e.raw, true, (t) => (t.raw += 2)],
    [
      0,
      'Give 1 ' + single,
      'Receive ' + raw + ' ' + (raw === 1 ? ['berry', 'silver', 'coin'][eras.indexOf(e)] : e.unit),
      s.raw >= 1,
      (t) => {
        t.raw--
        t.cash += raw
      },
    ],
    [
      0,
      'Get 2 ' + e.raw,
      'Give ' + (2 * raw + 1) + ' ' + e.unit,
      s.cash >= 2 * raw + 1,
      (t) => {
        t.raw += 2
        t.cash -= 2 * raw + 1
      },
    ],
    [
      1,
      e.make,
      '2 ' + e.raw + ' → ' + n + ' ' + e.good + (n > 1 ? 's' : ''),
      s.raw >= 2,
      (t) => {
        t.raw -= 2
        t.goods += n
      },
    ],
    [
      1,
      'Build ' + e.tool,
      s.tool ? 'Built · double output' : '12 ' + e.unit + ' · double output',
      !s.tool && s.cash >= 12,
      (t) => {
        t.tool = true
        t.cash -= 12
      },
    ],
    [
      2,
      'Give 1 ' + e.good,
      'Receive ' + good + ' ' + e.unit,
      s.goods > 0,
      (t) => {
        t.goods--
        t.cash += good
        t.pressure = 4
      },
    ],
    [
      2,
      'Send 1 ' + e.good,
      s.due ? 'Returns day ' + s.due : e.pay + ' ' + e.unit + ' in ' + e.time + ' days',
      s.goods > 0 && !s.due,
      (t) => {
        t.goods--
        t.due = s.day + e.time
      },
    ],
    [
      3,
      'Buy ' + e.land,
      s.land ? 'Leased · +1 per day' : '8 ' + e.unit + ' · earn 1 daily',
      !s.land && s.cash >= 8,
      (t) => {
        t.land = true
        t.cash -= 8
      },
    ],
    [3, 'Visit tomorrow', 'Wait one day', true, () => {}],
    special(e, s),
  ]
}
function advance(e, s, idx) {
  const [, label, detail, ok, apply] = opportunities(e, s)[idx]
  if (!ok) return
  const t = { ...s, day: s.day + 1, pressure: Math.max(0, s.pressure - 2) }
  apply(t)
  let news = label + ' · ' + detail + '.'
  if (idx === 5) news += ' Less demand now. Give the stall time to sell through.'
  if (s.land) t.cash++
  if (t.due === t.day) {
    t.cash += e.pay
    t.due = 0
    news += ' ' + e.trip + ' returned with ' + e.pay + ' ' + e.unit + '!'
  }
  return [t, news]
}
function markets() {
  history.replaceState(null, '', location.pathname)
  cards(
    'Where shall we trade?',
    'Each market remembers your place on this device. Take as many days as you like.',
    eras.map((e) => ({ ...e, action: 'Visit market' })),
    play,
  )
}
function play(index) {
  const e = eras[index],
    key = 'garden-trials-v1-' + e.img
  history.replaceState(null, '', '#' + e.img)
  let s = fresh(),
    previous = null,
    notice = 'Gather ' + e.raw + ' to begin. Sell some or save two to make a ' + e.good + '.',
    local = true
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (data) {
      s = data
      notice = 'Welcome back. Check today’s offers before you trade.'
    }
  } catch {
    local = false
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(s))
    } catch {
      local = false
    }
  }
  function render() {
    const { phase } = prices(s)
    main.innerHTML =
      '<div id="top" class="row"><button id="back">‹ Markets</button><h2>' +
      e.name +
      ' · Day ' +
      s.day +
      '</h2><button id="undo">Undo</button></div><div id="market"><section><div id="land"><span>' +
      e.season[phase] +
      ' · ' +
      (3 - ((s.day - 1) % 3)) +
      ((s.day - 1) % 3 === 2 ? ' day' : ' days') +
      ' left</span></div><div id="stock"><b>' +
      s.cash +
      ' ' +
      e.unit +
      '</b><b>' +
      s.raw +
      ' ' +
      e.raw +
      '</b><b>' +
      s.goods +
      ' ' +
      e.good +
      (s.goods === 1 ? '' : 's') +
      '</b></div><div id="ledger"></div><div id="message" role="status"></div></section><div id="shops"></div></div>'
    $('#land').style.backgroundImage = 'url(' + e.img + '.webp)'
    $('#back').onclick = markets
    $('#undo').disabled = !previous
    $('#undo').onclick = () => {
      s = previous
      previous = null
      notice = 'Undone. Try another offer.'
      save()
      render()
    }
    $('#ledger').textContent = [
      s.due && e.trip + ' due day ' + s.due,
      s.land && 'Rent +1 daily',
      s.tool && 'Double production',
      !local && 'Saving unavailable',
    ]
      .filter(Boolean)
      .join(' · ')
    $('#message').textContent = notice
    const goal = control(
      $('section'),
      s.won ? '✓ ' + e.goal + ' funded' : 'Fund the ' + e.goal + ' · 40 ' + e.unit,
      () => {
        previous = s
        s = { ...s, won: true, cash: s.cash - 40 }
        notice = 'You funded the ' + e.goal + '!'
        save()
        render()
        popup(
          'A prosperous day!',
          'It took ' +
            (s.day - 1) +
            ' days to fund the ' +
            e.goal +
            '. Fern brings cake. Otis brings a ledger, just in case.',
          [['Keep trading'], ['Markets', markets]],
        )
      },
      'gold',
    )
    goal.id = 'goal'
    goal.disabled = s.won || s.cash < 40
    const shops = [
      'Fern|Gather & barter',
      'Bram|Workshop',
      'Clover|Stall & ' + e.trip.toLowerCase(),
      'Otis|Land & rent',
    ].map((pair, i) => {
      const [name, role] = pair.split('|'),
        el = document.createElement('div')
      el.className = 'shop'
      el.innerHTML =
        '<h3><span class="portrait" style="background-position:' +
        (i % 2) * 100 +
        '% ' +
        Math.floor(i / 2) * 100 +
        '%"></span><span>' +
        name +
        '<small>' +
        role +
        '</small></span></h3>'
      $('#shops').append(el)
      return el
    })
    opportunities(e, s).forEach(([who, label, detail, ok], idx) => {
      const btn = control(
        shops[who],
        label,
        () => {
          previous = s
          ;[s, notice] = advance(e, s, idx)
          save()
          render()
        },
        idx === 0 || idx === 3 || idx === 5 ? 'primary' : '',
      )
      const sub = document.createElement('span')
      sub.textContent = detail
      btn.append(sub)
      btn.disabled = !ok
    })
    if (s.day > 1)
      control(main, 'Start over', () =>
        popup('Restart ' + e.name + '?', 'Only this market will reset.', [
          ['Keep playing'],
          [
            'Restart',
            () => {
              previous = null
              s = fresh()
              notice = 'A fresh start.'
              save()
              render()
            },
          ],
        ]),
      ).style.marginTop = '16px'
  }
  render()
}
if (typeof document !== 'undefined') {
  $('#help').onclick = () =>
    popup(
      'One choice per day',
      'Fund a community project with 40 berries, silver or coins. Gather for free, then trade or craft. Prices change every three days. Selling fills the stall and temporarily lowers its offer. A journey pays later. Investing in tools doubles production, while land earns rent each day. Gray offers show what you need. Undo takes back one move.',
    )
  const current = eras.findIndex((e) => '#' + e.img === location.hash)
  if (current < 0) markets()
  else play(current)
}
if (typeof module !== 'undefined') module.exports = { eras, fresh, opportunities, advance, prices }
