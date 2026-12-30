const stories = [
  {
    name: 'The Sword in the Scone',
    img: 'tales',
    desc: 'Arthur has pulled for an hour. The stone is beginning to enjoy it.',
    goal: 'Help Arthur free the sword before tea.',
    props: [
      ['Pip', 15, 65, 'Pip has been guarding the royal picnic. Mostly from himself.'],
      ['Arthur', 40, 52, 'Arthur pulls so hard his crown slides over his eyes. “Is it night?”'],
      ['Sword', 68, 56, 'The blade squeaks like a very small door.'],
      ['Bees', 87, 26, '“We have wax,” buzz the royal chandlers. “What have you?”'],
    ],
    steps: [
      [0, 'Scone', 'Pip gives you half a scone. The other half is undergoing a safety inspection.'],
      [3, 'Beeswax', 'The bees gladly swap a dab of wax for crumbs.'],
      [
        2,
        null,
        'A little wax and… squeeeak! The blade slides free, slicing the last scone neatly in two. Arthur is crowned King of Elevenses.',
      ],
    ],
    hints: ['Ask the picnic guard for a snack.', 'Take the scone to the bees.', 'Try the wax on the sword.'],
    misses: {
      '1:2': 'The sword acquires a small hat made of crumbs. It still squeaks.',
      '2:1': 'Arthur now has a very smart waxed moustache.',
    },
    end: '⚔️  Sir Arthur, the Well Fed',
  },
  {
    name: 'A Falling Apple',
    img: 'apple',
    desc: 'Newton needs a discovery. His assistant would prefer a soft landing.',
    goal: 'Catch the falling apple without waking Newton from his thoughts.',
    props: [
      ['Mouse', 15, 77, '“I’ve brought a brolly. The forecast said scattered fruit.”'],
      ['Newton', 32, 53, '“What goes up must… oh bother, I’ve lost my place.”'],
      ['Book', 54, 62, 'A page marked “Experiments in rolling downhill” flutters loose.'],
      ['Apple', 67, 32, 'The apple drops. Bonk! Newton blinks. The mouse puts it back for another try.'],
      ['Basket', 83, 80, 'Full of apples. One more and they’ll all roll down the hill.'],
    ],
    steps: [
      [2, 'Loose page', 'You rescue a page. There’s a tiny drawing of a parachute on the back.'],
      [0, 'Umbrella', 'Mouse folds a paper hat and lends you her umbrella.'],
      [4, 'Catching net', 'You wedge the umbrella handle into the basket and open it upside down.'],
      [
        3,
        null,
        'Plop! The umbrella catches the apple. “Attraction!” cries Newton. Mouse agrees. She has been attracted to apple pie for years.',
      ],
    ],
    hints: [
      'Look in the book.',
      'Show the page to the mouse.',
      'Find a heavy base for the umbrella.',
      'Try the apple now.',
    ],
    misses: {
      '2:3': 'The umbrella turns inside out. Mouse suggests anchoring it first.',
      '1:3': 'The page floats away. The apple demonstrates a rather different technique.',
    },
    end: '🍎  The gravity of pie',
  },
  {
    name: 'The Trojan Hiccups',
    img: 'horse',
    desc: 'A wooden horse is trying to sneak into Troy. Very loudly.',
    goal: 'Cure the horse’s hiccups and get through the gate.',
    props: [
      ['Wheel', 31, 82, 'Squeak! The goose answers in the same key.'],
      ['Rabbit', 55, 71, '“We’ve tried holding our breath. All twelve of us.”'],
      ['Horse', 51, 14, 'HIC! Three pigeons leave Troy a day early.'],
      ['Goose', 85, 22, '“I can do a very frightening impression of a wolf. For a fee.”'],
      ['Gate', 86, 69, 'The gatekeeper sneezes. “No more noisy deliveries!”'],
    ],
    steps: [
      [1, 'Carrot', 'Rabbit hands over the emergency carrot.'],
      [0, 'Carrot whistle', 'A neat hole in the wheel punches a neat hole in the carrot. Toot!'],
      [3, 'Scary goose', 'The goose pockets the whistle and takes an enormous breath.'],
      [
        2,
        null,
        '“HONK!” The horse jumps clean through the gate. No hiccups! The twelve rabbits inside are immediately hired as a travelling orchestra.',
      ],
    ],
    hints: [
      'Ask the passenger for supplies.',
      'Look for something round with a hole.',
      'Who might like a musical instrument?',
      'Give the horse a good scare.',
    ],
    misses: {
      '1:2': 'The horse is made of wood. Rabbit makes chewing noises to be polite.',
      '1:3': '“I’m paid in instruments,” says the goose. “Can you make it toot?”',
      '2:2': 'Toot! Hic! Toot! Hic! A duet is born.',
    },
    end: '🎺  A triumph in Troy',
  },
]
function library() {
  cards(
    'Once upon a time…',
    'Pick any tale. Try a little mischief along the way.',
    stories.map((s) => ({ ...s, action: 'Begin' })),
    play,
  )
}
$('#help').onclick = () =>
  popup(
    'A little mischief',
    'Tap names in the picture to investigate. Anything in your pocket goes with you on your next tap. Try it on different things. You can’t lose anything. Use Hint for a nudge.',
  )
function play(index) {
  const s = stories[index]
  const tokens = [
    ['🥐', '🕯️', '⚔️'],
    ['📜', '☂️', '🥅', '🍎'],
    ['🥕', '🎶', '🪿', '🎺'],
  ][index]
  let step = 0
  main.innerHTML =
    '<div class="row" id="nav"><button id="back">‹ Tales</button><h2>' +
    s.name +
    '</h2><button id="hint">Hint</button></div><div id="book"><div id="plate"></div><div id="page"><strong>' +
    s.goal +
    '</strong><div id="pocket">Empty pocket</div><p id="message" role="status">Tap a name in the picture to investigate.</p><div id="choices" class="row"></div></div></div>'
  $('#plate').style.backgroundImage = 'url(' + s.img + '.webp)'
  $('#back').onclick = library
  $('#hint').onclick = () => ($('#message').textContent = s.hints[step])
  s.props.forEach(([label, x, y, joke], id) => {
    const btn = control($('#plate'), label, () => {
      const [target, item, line] = s.steps[step]
      if (id !== target) {
        btn.animate?.(
          [{ rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '0deg' }],
          matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 330,
        )
        $('#message').textContent = s.misses[step + ':' + id] || joke
        return
      }
      step++
      btn.className = 'used'
      btn.textContent = tokens[step - 1] + ' ' + label
      $('#message').textContent = line
      if (item) {
        $('#pocket').textContent = 'Using · ' + tokens[step - 1] + ' ' + item
        return
      }
      $('#plate').innerHTML = '<div id="stamp">' + s.end + '</div>'
      $('#hint').remove()
      $('#pocket').remove()
      control($('#choices'), 'More tales', library, 'gold')
      control($('#choices'), 'Play again', () => play(index))
    })
    btn.style.left = x + '%'
    btn.style.top = y + '%'
  })
}
library()
