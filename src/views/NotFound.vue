<template>
  <div class="not-found">
    <el-result icon="warning" title="404" sub-title="抱歉，你访问的页面不存在">
      <template #extra>
        <!-- 命名路由导航：路径变更只需维护路由表，避免硬编码静默失效 -->
        <el-button type="primary" @click="goHome">返回首页</el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

/** 回到活动列表；未登录时全局守卫会自动携带 redirect 跳转登录页 */
function goHome() {
  router.replace({ name: 'Activities' })
}
</script>

<style scoped>
/* min-height 不依赖父容器高度，顶级路由视图下居中始终生效 */
.not-found {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>