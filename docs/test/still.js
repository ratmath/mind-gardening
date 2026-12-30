const visitors = [
  ['🐞', 'Ladybird'],
  ['🐛', 'Caterpillar'],
  ['🐝', 'Bee'],
  ['🐌', 'Snail'],
  ['🦋', 'Butterfly'],
  ['🪲', 'Beetle'],
  ['🐜', 'Ant'],
]
$('#help').onclick = () =>
  popup(
    'Out into the garden',
    'Drag a visitor to the open window, or tap it and then tap Outside. Lift the fallen leaves by tapping them. Wiggle a glinting object or tap it twice. Hint shows one place to look.',
  )
function paint() {
  main.innerHTML =
    '<div id="bar" class="row"><strong id="score">0 of 7 outside</strong></div><div id="painting"></div><p id="message" role="status">Lift leaves, tap glints twice and drag bugs to the window.</p>'
  const scene = $('#painting'),
    say = (text) => ($('#message').textContent = text)
  let selected = null,
    count = 0
  const outside = control(scene, '', () =>
    selected ? rescue(selected) : say('Pick a little visitor first.'),
  )
  outside.id = 'outside'
  outside.innerHTML = '<span>Outside</span>'
  function select(b) {
    selected?.classList.remove('chosen')
    selected = b
    b.classList.add('chosen')
    outside.classList.add('ready')
    say('Tap Outside or drag to the window.')
  }
  function rescue(b) {
    b.remove()
    selected = null
    outside.classList.remove('ready')
    $('#score').textContent = ++count + ' of 7 outside'
    say(b.ariaLabel + ' is out in the garden!')
    if (count === 7) {
      control($('#bar'), 'Play again', paint, 'primary')
      popup('A very still life', 'Seven happy visitors outside. The snail has promised to write.', [
        ['Play again', paint],
        ['Enjoy the painting'],
      ])
    }
  }
  const spots = [
    [21, 19],
    [54, 40],
    [70, 63],
    [18, 81],
    [49, 87],
    [13, 49],
    [85, 47],
  ]
  const bugs = [...visitors]
  function place(el, x, y) {
    el.style.left = x + '%'
    el.style.top = y + '%'
  }
  spots.forEach(([x, y], i) => {
    const [icon, name] = bugs.splice(Math.floor(Math.random() * bugs.length), 1)[0]
    const b = control(
      scene,
      '',
      (e) => {
        if (!e.detail) select(b)
      },
      'bug',
    )
    b.innerHTML = '<span>' + icon + '</span>'
    b.ariaLabel = name
    place(b, x, y)
    b.hidden = i >= 3
    let drag = null
    b.onpointerdown = (e) => {
      if (!e.isPrimary) return
      b.setPointerCapture(e.pointerId)
      select(b)
      drag = e.pointerId
    }
    b.onpointermove = (e) => {
      if (drag !== e.pointerId) return
      const r = scene.getBoundingClientRect()
      place(b, ((e.clientX - r.left) * 100) / r.width, ((e.clientY - r.top) * 100) / r.height)
    }
    b.onpointercancel = () => {
      drag = null
      place(b, x, y)
    }
    b.onpointerup = (e) => {
      if (drag !== e.pointerId) return
      b.onpointercancel()
      const r = outside.getBoundingClientRect()
      if (
        e.clientX >= r.left - 12 &&
        e.clientX <= r.right + 12 &&
        e.clientY >= r.top - 12 &&
        e.clientY <= r.bottom + 12
      )
        rescue(b)
    }
    if (!b.hidden) return
    const leaf = i < 5
    let taps = 0,
      start
    const cover = control(
      scene,
      '',
      () => {
        if (!b.hidden) return
        if (!leaf && ++taps < 2) {
          cover.classList.add('shaking')
          say('A faint rustle… tap once more.')
          return
        }
        b.hidden = false
        cover.classList.remove('hint')
        if (leaf) {
          cover.classList.add('lifted')
          cover.disabled = true
        } else cover.remove()
        say('Hello, ' + name.toLowerCase() + '!')
      },
      leaf ? 'cover' : 'jar',
    )
    place(cover, x, y)
    cover.ariaLabel = leaf ? 'Lift fallen leaf' : i === 5 ? 'Shake vase' : 'Shake teapot'
    if (leaf)
      cover.innerHTML =
        '<svg viewBox="0 0 180 100"><defs><linearGradient id="g' +
        i +
        '" x2="0" y2="1"><stop stop-color="#a09636"/><stop offset=".48" stop-color="#55651d"/><stop offset=".51" stop-color="#304012"/><stop offset="1" stop-color="#788028"/></linearGradient></defs><path fill="url(#g' +
        i +
        ')" d="M12 54Q60 -24 177 43Q91 127 12 54"/><path fill="none" stroke="#dfbf57" stroke-width="2" d="M0 56L164 44M43 53L79 24M72 51L111 26M43 54L78 75M82 51L115 67"/></svg>'
    cover.onpointerdown = (e) => {
      start = e.clientX
      cover.setPointerCapture(e.pointerId)
    }
    cover.onpointermove = (e) => {
      if (cover.hasPointerCapture(e.pointerId) && Math.abs(e.clientX - start) > 15) {
        taps = 1
        cover.click()
      }
    }
  })
  control($('#bar'), 'Hint', () => {
    const el = scene.querySelector('.bug:not([hidden]),.jar,.cover:not(:disabled)')
    if (el) {
      el.classList.add('hint')
      setTimeout(() => el.classList.remove('hint'), 3500)
      say(el.ariaLabel)
    }
  })
}
paint()
