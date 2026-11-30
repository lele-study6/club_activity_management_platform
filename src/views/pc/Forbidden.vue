<template>
  <div class="forbidden">
    <el-result icon="warning" title="403" sub-title="暂无权限访问该页面">
      <template #extra>
        <el-button type="primary" round @click="goHome">返回首页</el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ROLE_HOME } from '@/utils/constants'

const router = useRouter()
const userStore = useUserStore()

function goHome() {
  router.replace(userStore.isLogin ? ROLE_HOME[userStore.role] : '/login')
}
</script>

<style scoped>
.forbidden {
  padding-top: 120px;
}
</style>
