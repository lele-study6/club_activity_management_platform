<template>
  <div class="not-found">
    <el-result icon="warning" title="404" sub-title="抱歉，你访问的页面不存在">
      <template #extra>
        <p v-if="badPath" class="path">访问地址：{{ badPath }}</p>
        <!-- 命名路由导航：路径变更只需维护路由表，避免硬编码静默失效 -->
        <div class="actions">
          <el-button type="primary" @click="goHome">返回活动列表</el-button>
          <el-button @click="goBack">返回上一页</el-button>
        </div>
      </template>
    </el-result>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const badPath = computed(() => String(route.fullPath || '').slice(0, 60))

/** 回到活动列表；未登录时全局守卫会自动携带 redirect 跳转登录页 */
function goHome() {
  router.replace({ name: 'Activities' })
}

function goBack() {
  if (window.history.length > 1) router.back()
  else goHome()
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
.path {
  margin-bottom: 14px;
  font-size: 12px;
  color: var(--text-sub);
  word-break: break-all;
}
.actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}
</style>
