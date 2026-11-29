let count = 0
let visible = false
let timer = null
const listeners = new Set()

function emit() {
  listeners.forEach((fn) => fn(visible))
}

function show() {
  clearTimeout(timer)
  if (count > 0 && !visible) {
    visible = true
    emit()
  }
}

function hide() {
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (count === 0 && visible) {
      visible = false
      emit()
    }
  }, 300)
}

export function startLoading() {
  count += 1
  show()
}

export function endLoading() {
  count = Math.max(0, count - 1)
  if (count === 0) hide()
}

export function isLoading() {
  return visible
}

export function subscribeLoading(fn) {
  listeners.add(fn)
  fn(visible)
  return () => listeners.delete(fn)
}
//