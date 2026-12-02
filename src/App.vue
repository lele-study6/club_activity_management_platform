<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { isMobileDevice, toMobileRoute } from '@/router/guards'

const route = useRoute()
const router = useRouter()
const FORCE_PC_KEY = 'cap:force-pc'

function isMobilePath(path) {
  return path === '/m' || path.startsWith('/m/')
}

/**
 * 路由守卫只在“发生跳转时”判断设备；如果先在宽屏登录、再把窗口拖窄，
 * 页面会停在 PC 布局（侧边栏被 CSS 隐藏、也没有移动端 Tabbar）。
 * 这里补一个视口变化监听，让窄屏即时切到移动端入口。
 */
function syncViewportRoute() {
  try {
    if (localStorage.getItem(FORCE_PC_KEY) === '1') return
  } catch {
    /* 隐私模式下忽略，继续按视口判断 */
  }
  if (!isMobileDevice() || isMobilePath(route.path)) return
  const target = toMobileRoute(route.path)
  if (target && target !== route.path) {
    router.replace({ path: target, query: route.query })
  }
}

onMounted(() => {
  window.addEventListener('resize', syncViewportRoute)
  syncViewportRoute()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncViewportRoute)
})
</script>

<template>
  <router-view />
</template>

<style>
* { box-sizing: border-box; }
html, body, #app { height: 100%; margin: 0; }
body {
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: var(--bg);
  color: var(--ink);
}
.fade-enter-active, .fade-leave-active { transition: opacity .18s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>