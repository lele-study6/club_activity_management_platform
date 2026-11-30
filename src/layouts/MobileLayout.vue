<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { homeOf } from '@/utils/mobile-helpers'

const route = useRoute()
const router = useRouter()
const user = useUserStore()

const isStudent = computed(() => user.role === 'student')
const activeTab = computed(() => (route.path.startsWith('/m/center') ? 1 : 0))
const consolePath = computed(() => homeOf(user.role))
/** 详情页是下钻页面：隐藏 Tabbar，避免和底部报名操作条叠在一起（移动端路径都带 /m 前缀） */
const isDetailPage = computed(
  () => route.path.startsWith('/m/activity/') || route.path.startsWith('/activity/')
)
const showTabbar = computed(() => isStudent.value && !isDetailPage.value)
const showConsoleLink = computed(() => !isStudent.value && !isDetailPage.value)

function onTabChange(index) {
  router.push(index === 1 ? '/m/center' : '/m/activities')
}
</script>

<template>
  <div class="phone-shell">
    <router-view />

    <div v-if="showTabbar" class="phone-tabbar">
      <van-tabbar
        :model-value="activeTab"
        :border="false"
        active-color="#0f8a6d"
        inactive-color="#93a49f"
        @change="onTabChange"
      >
        <van-tabbar-item icon="apps-o">活动</van-tabbar-item>
        <van-tabbar-item icon="user-o">我的</van-tabbar-item>
      </van-tabbar>
    </div>

    <router-link v-if="showConsoleLink" class="phone-console" :to="consolePath">
      <van-icon name="arrow-left" />
      返回 {{ user.roleText }} 工作台
    </router-link>
  </div>
</template>

<style scoped>
.phone-tabbar {
  position: fixed;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 100%;
  max-width: 520px;
  z-index: 60;
  /* 全面屏底部安全区，避免 Tabbar 压在系统手势条上 */
  padding-bottom: env(safe-area-inset-bottom, 0px);
  background: #fff;
  box-shadow: 0 -6px 18px rgba(19, 36, 32, 0.06);
}

.phone-console {
  position: fixed;
  left: 50%;
  bottom: calc(18px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  z-index: 60;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 16px;
  font-size: 12px;
  color: #fff;
  background: rgba(19, 36, 32, 0.86);
  border-radius: 30px;
  backdrop-filter: blur(6px);
}
</style>
