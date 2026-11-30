import { onMounted, onUnmounted } from 'vue'

/**
 * 表单键盘响应：
 * - Enter 按 order 顺序聚焦下一个字段，最后一项触发 onSubmit
 * - ESC 触发 onEscape（清空表单 / 关闭弹窗等）
 *
 * @param {Object} options
 * @param {Object} options.refMap  字段名 -> 组件模板 ref（ref 对象）
 * @param {string[]} options.order 字段切换顺序
 * @param {Function} options.onSubmit 末字段回车回调
 * @param {Function} options.onEscape ESC 回调
 */
export function useFormKeys({ refMap, order = [], onSubmit, onEscape } = {}) {
  function handleEnter(field) {
    const index = order.indexOf(field)
    if (index === -1) return
    const next = order[index + 1]
    if (next && refMap[next]?.value?.focus) {
      refMap[next].value.focus()
    } else if (!next) {
      onSubmit?.()
    }
  }

  function onKeydown(event) {
    if (event.key === 'Escape' || event.key === 'Esc') {
      onEscape?.()
    }
  }

  onMounted(() => window.addEventListener('keydown', onKeydown))
  onUnmounted(() => window.removeEventListener('keydown', onKeydown))

  return { handleEnter }
}
