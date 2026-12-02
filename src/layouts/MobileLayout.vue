<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { homeOf } from '@/utils/mobile-helpers'

const route = useRoute()
const router = useRouter()
const user = useUserStore()

const consolePath = computed(() => homeOf(user.role))
/** 详情页是下钻页面：隐藏 Tabbar，避免和底部报名操作条叠在一起（移动端路径都带 /m 前缀） */
const isDetailPage = computed(
  () => route.path.startsWith('/m/activity/') || route.path.startsWith('/activity/')
)

/** 学生保留“学生活动”入口；社团/管理员用“工作台”替代，保证任何角色都有底部导航 */
const tabs = computed(() => {
  const list = [
    { title: '活动', icon: 'apps-o', path: '/m/activities' },
    { title: '我的', icon: 'user-o', path: '/m/center' },
  ]
  if (user.role === 'student') {
    return [
      list[0],
      { title: '学生活动', icon: 'flag-o', path: '/m/student-activities' },
      list[1],
    ]
  }
  return [...list, { title: '工作台', icon: 'desktop-o', path: consolePath.value }]
})

const activeTab = computed(() => {
  const path = route.path
  if (path.startsWith('/m/student-activities')) {
    return tabs.value.findIndex((tab) => tab.path === '/m/student-activities')
  }
  if (path.startsWith('/m/center')) {
    return tabs.value.findIndex((tab) => tab.path === '/m/center')
  }
  return 0
})

const showTabbar = computed(() => !isDetailPage.value)

function onTabChange(index) {
  const tab = tabs.value[index]
  if (tab) router.push(tab.path)
}

/** 主动切回 PC 版：写标记，之后手机访问 PC 路由不再自动弹回移动端 */
function switchToPc() {
  try {
    localStorage.setItem('cap:force-pc', '1')
  } catch {
    /* 隐私模式下忽略 */
  }
  router.push('/dashboard')
}
</script>

<template>
  <div class="phone-shell" :class="{ 'phone-shell--tabbar': showTabbar }">
    <router-view />

    <div v-if="showTabbar" class="phone-tabbar">
      <van-tabbar
        :model-value="activeTab"
        :border="false"
        active-color="#4f7cff"
        inactive-color="#93a0b8"
        @change="onTabChange"
      >
        <van-tabbar-item
          v-for="tab in tabs"
          :key="tab.path"
          :icon="tab.icon"
        >
          {{ tab.title }}
        </van-tabbar-item>
      </van-tabbar>
    </div>

    <button class="phone-switch-pc" type="button" @click="switchToPc">切换 PC 版</button>
  </div>
</template>

<style scoped>
/* 手机壳容器：桌面端居中呈现一部手机，真机上铺满整屏 */
.phone-shell {
  position: relative;
  width: 100%;
  max-width: var(--cap-phone-w, 480px);
  min-height: 100vh;
  margin: 0 auto;
  background: var(--bg);
  overflow-x: hidden;
}

/* Tabbar 是 fixed 定位，只有壳里真的渲染了 Tabbar 时才给内容留出底部空间；
   详情页隐藏 Tabbar、改用固定报名条，这里不留白，避免底部多出一截空白。 */
.phone-shell--tabbar :deep(.page),
.phone-shell--tabbar :deep(.student-activities) {
  padding-bottom: calc(78px + env(safe-area-inset-bottom, 0px));
}

@media (min-width: 760px) {
  .phone-shell {
    min-height: 100vh;
    box-shadow:
      0 0 0 1px rgba(31, 42, 68, 0.05),
      0 26px 60px rgba(31, 42, 68, 0.14);
  }
}

/* 真机：不要边框和投影，直接铺满 */
@media (max-width: 520px) {
  .phone-shell {
    max-width: 100%;
    box-shadow: none;
  }
}

.phone-tabbar {
  position: fixed;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 100%;
  max-width: var(--cap-phone-w, 480px);
  z-index: 60;
  /* 全面屏底部安全区，避免 Tabbar 压在系统手势条上 */
  padding-bottom: env(safe-area-inset-bottom, 0px);
  background: #fff;
  box-shadow: 0 -6px 18px rgba(31, 42, 68, 0.08);
}

/* 主动切回 PC 版：固定在右上角，不遮挡内容 */
.phone-switch-pc {
  position: fixed;
  top: calc(10px + env(safe-area-inset-top, 0px));
  right: max(10px, calc((100vw - var(--cap-phone-w, 480px)) / 2 + 10px));
  z-index: 80;
  padding: 6px 12px;
  font-size: 12px;
  line-height: 1.4;
  color: #4f7cff;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(79, 124, 255, 0.3);
  border-radius: 20px;
  cursor: pointer;
}
</style>
