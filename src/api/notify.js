const listeners = new Set()
let seed = 0

export function subscribeToast(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function push(type, message) {
  const item = { id: ++seed, type, message }
  if (!listeners.size) {
    console.warn(`[toast:${type}] ${message}`)
    return
  }
  listeners.forEach((fn) => fn(item))
}

export const toast = {
  success: (m) => push('success', m),
  warning: (m) => push('warning', m),
  error: (m) => push('error', m),
  info: (m) => push('info', m),
}
//