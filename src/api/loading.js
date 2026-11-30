import { ref } from 'vue'

const pending = ref(0)
const visible = ref(false)
let hideTimer = null

export const loadingState = { pending, visible }

export function startLoading() {
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
  pending.value += 1
  visible.value = true
}

export function endLoading() {
  pending.value = Math.max(0, pending.value - 1)
  if (pending.value === 0) {
    hideTimer = setTimeout(() => {
      visible.value = false
      hideTimer = null
    }, 300)
  }
}
