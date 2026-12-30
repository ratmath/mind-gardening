const $ = (s) => document.querySelector(s)
const main = $('main')
const dialog = $('dialog')
function control(parent, text, fn, style = '') {
  const b = document.createElement('button')
  b.className = style
  b.textContent = text
  b.onclick = fn
  parent.append(b)
  return b
}
function popup(title, text, options = [['Got it']]) {
  dialog.replaceChildren()
  const h = document.createElement('h2'),
    p = document.createElement('p')
  h.textContent = title
  p.textContent = text
  dialog.append(h, p)
  options.forEach(([label, fn], i) =>
    control(
      dialog,
      label,
      () => {
        dialog.close()
        fn?.()
      },
      i ? '' : 'primary',
    ),
  )
  dialog.showModal()
}
function cards(title, intro, items, play) {
  main.innerHTML =
    '<div class="intro"><h2>' + title + '</h2><p>' + intro + '</p></div><div class="cards"></div>'
  items.forEach((item, i) => {
    const b = control($('.cards'), '', () => play(i), 'card')
    b.innerHTML =
      '<img src="' +
      item.img +
      '.webp" alt=""><h2>' +
      item.name +
      '</h2><p>' +
      item.desc +
      '</p><span class="btn gold">' +
      item.action +
      '</span>'
  })
}
